// The seal must distinguish a reported position, a dispatch and a march still in progress.
import {
  giftUnit, hold, inboxOf, move, newGame, newInboxItem, newOrderOutcome, newSeatView, newUnitView, ship, type SeatView,
} from "@amarna/engine";
import { LlmLeaderSeat } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { ModelRecorder, Quiet } from "../../game/test/sleep-support.ts";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { nameSettings, setNames } from "../src/ui/names.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { waitingRows } from "../src/ui/waiting.ts";

const power = "Hatti";
const turn = 3;
const empty = () => {};
const model = (v: SeatView) => new LlmLeaderSeat(v.power, new ModelRecorder(), "m", "medium", true, Quiet).ordersCall(v).user;
const troops = (draft: OrderDraft, state = newGame(1)) =>
  renderToStaticMarkup(createElement(OrdersPanel, { draft, state, onChanged: empty })).split('id="orders-troops"')[1].split('class="section')[0];
const notice = newInboxItem({ turn, kind: "Resolution", title: "Orders on the road",
  body: "Your couriers carry these orders to places beyond reach this season: the troops in Samuha march to Nesa (arrives in turn 3)." });

test("a courier report appears once for the court, in its Inbox names and dates, never assigned to a unit", () => {
  const state = newGame(1);
  inboxOf(state, power).push({ ...notice, turn: 4, body: "Undelivered" });
  const view = newSeatView({ power, turn, inbox: [notice], units: [newUnitView({ power, province: "carchemish" })] });
  const settings = nameSettings();
  try {
    setNames({ places: "modern" });
    const inbox = renderToStaticMarkup(createElement(InboxPanel, { state, power, view }));
    const report = inbox.split('class="body">')[1].split("</div>")[0];
    expect(report).toContain("Kanesh (arrives in the third season, 1346 BCE (turn 3))");
    expect(model(view)).toContain(notice.body);
    const panel = troops(new OrderDraft(view), state);
    expect(panel.split(report)).toHaveLength(2);
    const [court, rows] = panel.split('class="unitrow"');
    expect(court).toMatch(/Orders on the road.*Received.*turn 3/);
    expect(court).toMatch(/may.*this season/);
    expect(rows).not.toContain("Samuha");
    expect(panel).not.toContain("Undelivered");
  } finally {
    setNames(settings);
  }
});

test("only this ruler's delivered dispatches appear, never other prose, stale reports or future word", async () => {
  const view = newSeatView({ power, turn, inbox: [notice] });
  const other = newSeatView({ power: "Egypt", turn, inbox: [
    { ...notice, kind: "SpyReport" }, { ...notice, title: "Another matter" }, { ...notice, turn: 4 }, { ...notice, turn: 2 },
  ] });
  vi.stubGlobal("Worker", class {});
  try {
    const { Session } = await import("../src/session/client.ts");
    const session = new Session();
    session.asks = [view, other].map((v, key) => ({
      power: v.power, orders: { key, request: key, view: v, draft: new OrderDraft(v) }, audience: null,
    }));
    const read = (who: SeatView, history = false) => {
      session.viewAs = who.power;
      session.historyTurn = history ? turn - 1 : null;
      const draft = session.pendingOrders?.draft;
      return draft ? troops(draft) : "";
    };
    expect(read(view)).toContain("Orders on the road");
    expect(read(other)).not.toMatch(/Orders on the road|Samuha/);
    expect(read(view, true)).toBe("");
  } finally {
    vi.unstubAllGlobals();
  }
});

test("the last reported place has a date and only a Hold the seal actually sends is named", () => {
  const view = newSeatView({ power, turn, units: [
    newUnitView({ power, province: "samuha", men: 3000, reported: 1 }),
    newUnitView({ power, province: "kizzuwatnawaters", kind: "Fleet" }),
  ] });
  view.owner.set("samuha", power);
  const draft = new OrderDraft(view);
  const panel = troops(draft);
  expect(panel).toMatch(/Army Samuha.*last reported.*the first season, 1346 BCE \(turn 1\)/);
  expect(panel).toMatch(/Fleet Kizzuwatna waters.*this season/);
  expect(panel.match(/Seal sends Hold/g)).toHaveLength(2);
  expect(model(view)).toContain("as reported in turn 1");
  const gift = giftUnit("samuha", "Egypt");
  const sail = move("kizzuwatnawaters", "ugaritwaters");
  draft.other.push(gift);
  draft.take([sail]);
  expect(troops(draft)).not.toContain("Seal sends Hold");
  expect(draft.build().orders).toEqual([sail, gift]);
});

test("zero days at this season's pace still needs the same move and never adds a second wait", () => {
  const province = "kizzuwatna";
  const view = newSeatView({ power, turn, units: [newUnitView({ power, province, march: "nesa", marchDays: 0 })],
    lastSeason: [newOrderOutcome({ power, province, order: "hold" })],
    inbox: [newInboxItem({ turn, kind: "Resolution", title: "On the march", body: "About 18 days of road left." })] });
  view.owner.set(province, power);
  const ask = { view };
  const draft = new OrderDraft(view);
  const request = model(view);
  expect(request).toContain("18 days");
  expect(request).toContain("0 days");
  expect(request).toContain(waitingRows(ask)[0].text);
  for (const repeat of [false, true]) {
    if (repeat) draft.take([move(province, "nesa")]);
    const row = troops(draft).split('class="unitrow"')[1];
    expect(row).toMatch(/Still on the road.*0 days.*this season.*Nesa.*Hold loses/);
    expect(row).not.toMatch(/18 days|arrived|reached/i);
    expect(row.includes("Seal sends Hold")).toBe(!repeat);
    const seal = renderToStaticMarkup(createElement(SealBar, { draft, ask, jump: empty, submit: empty, canSleep: true }));
    expect(seal).toContain("Next · 1 new matter");
    expect(seal).toContain('aria-label="Next · 1 new matter since the last seal · ');
    expect(seal.includes("1 queued unit order")).toBe(repeat);
    expect(draft.build().orders).toEqual([repeat ? move(province, "nesa") : hold(province)]);
  }
});

test("a fleet reports Hold only while idle or deliberately ordered to hold against a shipment", () => {
  const province = "sumurwaters";
  const view = newSeatView({ power: "Arwad", turn, units: [newUnitView({ power: "Arwad", province, kind: "Fleet" })] });
  const draft = new OrderDraft(view);
  const state = newGame(1);
  const panel = () => renderToStaticMarkup(createElement(OrdersPanel, { draft, state, onChanged: empty }));
  expect(panel()).toMatch(/Seal sends Hold.*Hold unless assigned/);
  draft.other.push(ship(province, "arwad", "ugarit", 3, 0));
  const assigned = panel();
  expect(assigned).toContain("Ship cargo");
  expect(assigned).not.toContain("Seal sends Hold");
  draft.take([hold(province)]);
  expect(panel()).toMatch(/Seal sends Hold.*more than one order/);
});
