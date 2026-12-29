// The worker round trip, the seal’s destinations and the actual model requests must agree, including their order.
import {
  SeatViewSchema, SealRecord, deserialize, inboxOf, newAudienceView, newCharacterView, newGame,
  newHeldLetterView, newInboxItem, newOrderOutcome, newSeatView, newUnitView, serialize, type SeatView,
} from "@amarna/engine";
import { LlmLeaderSeat } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ModelRecorder, Quiet } from "../../game/test/sleep-support.ts";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { atSeat, destination, waitingRows } from "../src/ui/waiting.ts";
import { briefRows } from "../src/ui/brief.ts";

function requested(text: string) {
  return text.match(/WHAT WAITS \(\d+\).*?\n(?:  - .*\n)*/u)?.[0].trimEnd().split("\n").slice(1).map(l => l.slice(4));
}

const power = "Egypt";
const model = () => new LlmLeaderSeat(power, new ModelRecorder(), "m", "medium", true, Quiet);
const empty = () => {};

test("an empty seal is always available. Changing eyes or going back cannot seal for another seat", () => {
  const ask = { power, orders: newSeatView({ power }), audience: null };
  const other = { power: "Hatti", orders: newSeatView({ power: "Hatti" }), audience: null };
  expect(atSeat([other, ask], power, false).pendingOrders).toBe(ask);
  for (const view of [atSeat([ask], power, true), atSeat([ask], "Hatti", false), atSeat([ask], null, false)])
    expect(view.pendingOrders).toBeNull();
  const html = renderToStaticMarkup(createElement(SealBar, { ask, canSleep: false, jump: empty, submit: empty }));
  expect(html).toContain("Seal to send orders and end your turn.");
  expect(html).toMatch(/disabled=""[^>]*>0 waiting/);
  expect(html).toContain('class="primary" aria-label="Seal the orders for this season"');
  expect(html).not.toContain("Seal and sleep");
});

test("the audience queue belongs to the still-open exchanges only", () => {
  const court = newSeatView({ power, turn: 4, courtAt: "gaza" });
  const view = newAudienceView({ turn: 4, host: power, from: "Hatti", envoy: newCharacterView({ name: "Maya", id: "hidden-envoy" }) });
  const rows = waitingRows({ power, orders: null, audience: { view, court } });
  expect(rows.map(l => l.text)).toEqual(requested(model().audienceCall(view, court).user));
  expect(rows[0].text).not.toContain("hidden-envoy");
  expect(destination(rows[0])).toMatchObject({ tab: "audience", at: "gaza" });
  const html = renderToStaticMarkup(createElement(SealBar, { ask: { power, orders: null, audience: { view, court } }, canSleep: true, jump: empty, submit: empty }));
  expect(html).toContain("Maya");
  expect(html).not.toContain("Seal");
  court.inbox = [newInboxItem({ kind: "Audience", title: "Audience with Maya" })];
  expect(waitingRows({ power, orders: court, audience: null })).toEqual([]);
});

test("screen and order request name the same people, places and ages, without repeating private identifiers", () => {
  const v = newSeatView({ power, turn: 5, courtAt: "gaza", visible: ["gaza"] });
  v.owner.set("gaza", power);
  const log = new SealRecord();
  log.read(v);
  log.seal();
  v.turn++;
  v.units.push(newUnitView({ power: "Hatti", province: "gaza" }), newUnitView({ power, province: "sippar" }));
  v.court = [newCharacterView({ id: "secret-7", name: "Maya", ours: true, ready: true })];
  v.lastSeason = [newOrderOutcome({ power, order: "move", province: "suhu", target: "sippar", succeeded: true })];
  v.lettersHeld = [newHeldLetterView({ province: "gaza", written: 2 })];
  v.inbox = [newInboxItem({ kind: "Notice", title: "A letter from your captive", turn: v.turn, body: "His letter." })];
  v.waiting = log.read(v);
  const orders = deserialize<SeatView>(SeatViewSchema, serialize(SeatViewSchema, v));
  const rows = waitingRows({ power, orders, audience: null });
  expect(rows.map(x => x.kind)).toEqual(["Threat", "Servant", "Held", "Unit", "News"]);
  expect(rows.map(x => x.text)).toEqual(requested(model().ordersCall(v).user));
  expect(rows.map(x => x.text).join(" ")).not.toMatch(/secret-7|gaza|sippar/u);
  expect(rows[3].text).toContain("Last season");
  expect(new Set(rows.map(x => destination(x).section)).size).toBe(rows.length);
});

test("the word in the brief opens its own fresh notice, even if the page's last snapshot lacks it", () => {
  const state = newGame(4);
  const v = newSeatView({ power, turn: 2 });
  inboxOf(state, power).push(newInboxItem({ turn: 3, body: "Undelivered" }));
  v.inbox.push(newInboxItem({ turn: 2, kind: "Notice", body: "Other business" }),
    newInboxItem({ turn: 2, kind: "SpyReport", title: "Word from Maya", body: "My report" }));
  const [line] = briefRows(v);
  const html = renderToStaticMarkup(createElement(InboxPanel, { state, power, view: v }));
  expect(line.section).not.toBeNull();
  expect(html.split('id="' + line.section + '"')[1].split("</div>")[0]).toContain("My report");
  expect(html).not.toContain("Undelivered");
});
