// An own bounce should lead to the delivered movement report from both the Season row and the unit reached by Next.
import { SealRecord, TurnEngine, Views, hold, move, newGame, newInboxItem, type SeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { smallWorld, subs } from "../../engine/test/support.ts";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SeasonPanel } from "../src/components/SeasonPanel.tsx";
import { buildScene, type MapScene } from "../src/map/scene.ts";
import { frameFrom } from "../src/session/frames.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { destination, waitingRows } from "../src/ui/waiting.ts";

const power = "Hatti";
const link = "Read last season’s movement report";
const empty = () => {};

function march(target: "hold" | "reverse" | "empty" = "hold") {
  const state = smallWorld(newGame(14402), power, "Mitanni");
  if (target === "empty") state.units = state.units.filter(u => u.province !== "tuwanuwa");
  const memory = new SealRecord();
  const engine = new TurnEngine(state);
  const opening = frameFrom(state, 0, null);
  engine.beginTurn();
  const first = Views.for(state, power);
  memory.read(first);
  memory.seal();
  const orders = first.units.filter(u => u.power === power).map(({ province }) => {
    if (province === "nesa") return move(province, "tuwanuwa");
    if (target === "reverse" && province === "tuwanuwa") return move(province, "nesa");
    return hold(province);
  });
  engine.resolve(subs({ Hatti: { orders } }));
  const scene = buildScene([opening, frameFrom(state, 1, opening)], 1, power);
  new TurnEngine(state).beginTurn();
  const view = Views.for(state, power);
  view.waiting = memory.read(view);
  const draft = new OrderDraft(view);
  const troops = () => renderToStaticMarkup(createElement(OrdersPanel, { draft, state, onChanged: empty, jump: empty }));
  return { state, scene, view, troops };
}

function season(scene: MapScene, view: SeatView | null) {
  const props = { scene, ledger: [], onProvince: empty, onPerson: empty, view, jump: empty };
  return renderToStaticMarkup(createElement(SeasonPanel, props));
}

test("Season keeps the destination and offers the report containing the reason", () => {
  const { scene, state, view } = march();
  const inbox = renderToStaticMarkup(createElement(InboxPanel, { state, power, view }));
  expect(inbox).toMatch(/Movements last season.*your own army in Tuwanuwa did not leave, and you cannot dislodge your own unit/s);
  const row = season(scene, view).split('class="ms-bounce"')[1].split("</li>")[0];
  expect(row).toMatch(/Nesa.*stopped short of Tuwanuwa/);
  expect(row).toContain(link);
});

test("Next reaches the army that failed, not the army holding its destination", () => {
  const { view, troops } = march();
  const unit = waitingRows({ view }).find(x => x.kind === "Unit")!;
  expect(unit.text).toMatch(/Last season.*Nesa.*failed.*Tuwanuwa/);
  const html = troops();
  expect(html.split('id="' + destination(unit).section + '"')[1].split("</div>")[0]).toContain(link);
  expect(html.split(link)).toHaveLength(2);
});

test("Sealing closes the movement link before the map or ledger changes", () => {
  const { scene, view } = march();
  const open = { scene, ledger: [], view, jump: empty, onProvince: empty, onPerson: empty };
  const closed = { ...open, view: null };
  expect(season(scene, view)).toContain(link);
  expect(season(scene, null)).not.toContain(link);
  // A fresh static render alone cannot catch React reusing the open panel after submission.
  if (!("compare" in SeasonPanel) || typeof SeasonPanel.compare !== "function") throw Error("Missing Season panel comparison");
  const same = SeasonPanel.compare;
  expect(same(open, { ...open, ledger: [] })).toBe(true);
  expect(same(open, closed)).toBe(false);
  expect(same(closed, open)).toBe(false);
  expect(same(open, { ...open, view: { ...view, inbox: [] } })).toBe(false);
  expect(same(open, { ...open, jump: () => {} })).toBe(false);
});

test("two opposite moves can both fail and share one report", () => {
  const { scene, view, troops } = march("reverse");
  expect(view.inbox.find(x => x.title === "Movements last season")!.body).toContain("was moving the other way");
  expect(season(scene, view).split(link)).toHaveLength(3);
  expect(troops().split(link)).toHaveLength(3);
});

test("an open road to an empty Tuwanuwa needs no failure report", () => {
  const { scene, view, troops } = march("empty");
  expect(scene.moves).toContainEqual(expect.objectContaining({ from: "nesa", to: "tuwanuwa", style: "Move" }));
  expect(season(scene, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
});

test("another seat, history, an observer, a different target and a successful move cannot borrow a report", () => {
  const { scene, view, troops } = march();
  expect(season(scene, null)).not.toContain(link);
  expect(season({ ...scene, latest: false }, view)).not.toContain(link);
  expect(season({ ...scene, viewer: null }, view)).not.toContain(link);
  expect(season({ ...scene, viewer: "Egypt" }, view)).not.toContain(link);
  expect(season({ ...scene, index: 2 }, view)).not.toContain(link);
  const bounce = scene.moves.find(m => m.style === "Bounce")!;
  expect(season({ ...scene, moves: [{ ...bounce, style: "Move" }, { ...bounce, power: "Egypt" }, { ...bounce, to: "samuha" }] }, view)).not.toContain(link);
  view.lastSeason.find(o => o.province === "nesa")!.succeeded = true;
  expect(season(scene, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
});

test("no report from a previous seal, a delayed message or an unseen future delivery", () => {
  const { scene, view, troops } = march();
  const report = view.inbox.find(x => x.title === "Movements last season")!;
  view.whileAsleep = [{ ...report, turn: 1 }];
  view.inbox = [newInboxItem({ ...report, lag: 1 }), { ...report, title: "Word of your troops" },
    { ...report, kind: "Notice" }, { ...report, turn: 3 }];
  expect(season(scene, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
  view.inbox = [{ ...report, body: "Your army held its ground in Hattusa." }];
  expect(season(scene, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
  view.inbox = [report];
  view.units.find(u => u.province === "nesa")!.reported = 1;
  expect(troops()).not.toContain(link);
  view.far = ["nesa"];
  expect(season(scene, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
});
