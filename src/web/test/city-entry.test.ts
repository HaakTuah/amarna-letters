// Reaching a city says nothing about taking it. The court's own delivered account explains the walls.
import { SealRecord, TurnEngine, Views, move, newGame, newSiegeView, support, type SeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { heldBy, smallWorld, subs } from "../../engine/test/support.ts";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SeasonPanel } from "../src/components/SeasonPanel.tsx";
import { buildScene, type MapScene } from "../src/map/scene.ts";
import { frameFrom } from "../src/session/frames.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { destination, waitingRows } from "../src/ui/waiting.ts";

const empty = () => {};
const link = "Read last season’s movement report";

function arrival(power: "Mitanni" | "Isuwa" = "Mitanni") {
  const state = smallWorld(newGame(5), "Mitanni", "Isuwa");
  // Removing the other powers would leave the defenders an empty province to retreat to.
  for (const at of ["samuha", "azzi", "carchemish"]) heldBy(state, at, "Mitanni");
  const before = frameFrom(state, 0, null);
  const engine = new TurnEngine(state);
  const memory = new SealRecord();
  engine.beginTurn();
  memory.read(Views.for(state, power));
  memory.seal();
  const orders = [move("taidu", "isuwa"), support("washukanni", "taidu", "isuwa"), support("harran", "taidu", "isuwa")];
  engine.resolve(subs({ Mitanni: { orders } }));
  const after = frameFrom(state, 1, before);
  const scene = () => buildScene([before, after], 1, power);
  new TurnEngine(state).beginTurn();
  const view = Views.for(state, power);
  view.waiting = memory.read(view);
  const report = view.inbox.find(i => i.title === "Movements last season")!;
  const movement = view.lastSeason.find(o => o.province === "taidu")!;
  const troops = () => renderToStaticMarkup(createElement(OrdersPanel, {
    draft: new OrderDraft(view), state, onChanged: empty, jump: empty,
  })).split('id="orders-troops"')[1].split('class="section')[0];
  return { before, after, scene, view, report, movement, troops };
}

function season(scene: MapScene, view: SeatView | null) {
  return renderToStaticMarkup(createElement(SeasonPanel, { scene, view, ledger: [], jump: empty, onProvince: empty, onPerson: empty }));
}

test("an attack and the arriving army reached by Next open their account, the supports do not", () => {
  const { scene, view, report, troops } = arrival();
  expect(report.body).toMatch(/Your army in Taidu marched to Isuwa: .*did not storm/);
  const entry = waitingRows({ view }).find(w => w.kind === "Unit" && w.at === "isuwa")!;
  expect(entry.text).toContain("reached Isuwa");
  const rows = troops();
  const army = rows.split('id="' + destination(entry).section + '"')[1].split("</div>")[0];
  expect(army).toContain(link);
  expect(rows.split(link)).toHaveLength(2);
  const panel = season(scene(), view);
  expect(panel.split('class="ms-attack"')[1].split("</li>")[0]).toContain(link);
  expect(panel.split(link)).toHaveLength(2);
});

test("the holder can read its own account even after losing the defending army", () => {
  const { scene, view, report } = arrival("Isuwa");
  expect(report.body).toMatch(/Your walled city of Isuwa: .*stays yours/);
  expect(scene().destroyed.some(u => u.power === "Isuwa")).toBe(true);
  expect(season(scene(), view)).toContain(link);
  const body = report.body;
  report.body = body.split("\n").filter(l => !l.startsWith("Your walled city")).join("\n");
  expect(season(scene(), view)).not.toContain(link);
  report.body = body.replace("in Taidu marched", "in Harran marched");
  expect(season(scene(), view)).not.toContain(link);
});

test("entry never claims conquest from a hidden owner or open ground, known transfers stay separate", () => {
  const { before, after, scene, view } = arrival();
  const text = () => scene().moves.find(m => m.from === "taidu")!.text;
  expect(text()).toContain("reached Isuwa");
  after.owner.set("isuwa", "Mitanni");
  expect(text()).toContain("reached Isuwa");
  expect(scene().captures.some(c => c.province === "isuwa")).toBe(false);
  before.knownWalls.get("Mitanni")!.delete("isuwa");
  expect(text()).toContain("reached Isuwa");
  after.knownOwner.get("Mitanni")!.set("isuwa", { owner: "Mitanni", turn: 1 });
  expect(season(scene(), view)).toMatch(/Changed hands.*Isuwa.*taken by Mitanni/);
});

test("a stale, ambiguous or unrelated report cannot explain an arrival", () => {
  const { scene, view, report, troops, movement } = arrival();
  const now = scene();
  expect(season(now, null)).not.toContain(link);
  expect(season({ ...now, latest: false }, view)).not.toContain(link);
  expect(season({ ...now, viewer: null }, view)).not.toContain(link);
  const body = report.body.split("\n").filter(l => !l.startsWith("Your army in Taidu")).join("\n");
  expect(body).toContain("supported the move from Taidu to Isuwa");
  view.inbox = [{ ...report, body }, { ...report, lag: 1 }, { ...report, turn: 1 }, { ...report, turn: 3 }];
  expect(season(now, view)).not.toContain(link);
  expect(troops()).not.toContain(link);
  view.inbox = [report, { ...report }];
  expect(season(now, view)).not.toContain(link);
  view.inbox = [report];
  view.far = ["taidu"];
  expect(season(now, view)).not.toContain(link);
  view.far = [];
  movement.destroyed = true;
  expect(troops()).not.toContain(link);
  movement.destroyed = false;
  movement.guest = true;
  expect(season(now, view)).not.toContain(link);
  expect(season(now, view)).not.toContain('class="ms-attack"');
  expect(troops()).not.toContain(link);
});

test("Besiege starts a siege, Hold continues it even at zero wear", () => {
  const { view, troops } = arrival();
  expect(troops()).toContain("To start a siege, choose Besiege the city.");
  view.sieges = [newSiegeView({ province: "isuwa", besieger: "Mitanni", holder: "Isuwa", progress: 0, walls: 1 })];
  expect(troops()).toContain("Hold continues your siege.");
  expect(troops()).not.toContain("To start a siege");
  view.units.find(u => u.province === "isuwa")!.reported = 1;
  expect(troops()).not.toContain(link);
  expect(troops()).not.toContain("Hold continues your siege.");
});
