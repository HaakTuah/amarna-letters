// The worker round trip, the seal’s destinations and the actual model requests must agree, including their order.
import {
  SeatViewSchema, SealRecord, UnheardTitle, asSeenBy, setNameClaims, deserialize, inboxOf, newAudienceView, newCharacterView, newGame,
  newHeldLetterView, newInboxItem, newOrderOutcome, newSeatView, newUnitView, serialize, type SeatView,
} from "@amarna/engine";
import { LlmLeaderSeat } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ModelRecorder, Quiet } from "../../game/test/sleep-support.ts";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { SealBar } from "../src/components/SealBar.tsx";
import { atSeat, destination, requestView, waitingRows } from "../src/ui/waiting.ts";
import { nameSettings, setNames } from "../src/ui/names.ts";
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
  expect(html).toContain("Seal sends Egypt’s orders and ends your turn.");
  expect(html).toMatch(/disabled="" aria-label="0 to review"[^>]*>0 to review/);
  const explanation = html.match(/<p id="([^"]+)"/)?.[1];
  expect(explanation).toBeTruthy();
  expect(html).toContain(`aria-describedby="${explanation}"`);
  expect(html).toContain('class="primary" aria-label="Seal the orders for this season"');
  expect(html).not.toContain("Seal and sleep");
});

test("a quiet turn names the active seat at a shared table, including its chosen realm name", () => {
  const settings = nameSettings();
  const asks = [power, "Arwad"].map(seat => ({ power: seat, orders: newSeatView({ power: seat }), audience: null }));
  const ask = atSeat(asks, "Arwad", false).pendingOrders!;
  const render = () => renderToStaticMarkup(createElement(SealBar, { ask, canSleep: true, jump: empty, submit: empty }));
  try {
    expect(render()).toContain("Seal sends Arwad’s orders and ends your turn.");
    setNames({ realms: "period" });
    expect(render()).toContain("Seal sends Arwada’s orders and ends your turn.");
    setNameClaims([["Arwad", "Tunip"]], []);
    expect(asSeenBy(null, render)).toContain("Seal sends Tunip’s orders and ends your turn.");
  } finally {
    setNameClaims([], []);
    setNames(settings);
  }
});

test("the audience queue belongs to the still-open exchanges only", () => {
  const court = newSeatView({ power, turn: 4, courtAt: "gaza" });
  const view = newAudienceView({ turn: 4, host: power, from: "Hatti", envoy: newCharacterView({ name: "Maya", id: "hidden-envoy" }) });
  const ask = { power, orders: null, audience: { view, court } };
  expect(requestView(ask)).toBe(court);
  const rows = waitingRows(ask);
  expect(rows.map(l => l.text)).toEqual(requested(model().audienceCall(view, court).user));
  expect(rows[0].text).not.toContain("hidden-envoy");
  expect(destination(rows[0])).toMatchObject({ tab: "audience", at: "gaza" });
  const html = renderToStaticMarkup(createElement(SealBar, { ask: { power, orders: null, audience: { view, court } }, canSleep: true, jump: empty, submit: empty }));
  expect(html).toContain("This audience");
  expect(html).toContain("Maya");
  expect(html).not.toMatch(/First|1 of 1/);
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

test("the disputed name in an entry, the seal and both requests belongs to the ruler", () => {
  const v = newSeatView({ power, turn: 2, visible: ["gaza"] });
  v.owner.set("gaza", power);
  v.units = [newUnitView({ power: "Hatti", province: "gaza" })];
  v.lastSeason = [newOrderOutcome({ power: "Hatti", order: "move", province: "ashkelon", target: "gaza", targetOwner: power, succeeded: true })];
  const reader = model();
  const memory = new SealRecord();
  memory.read(v);
  setNameClaims([], [], [], [["Egypt", [["Hatti", { name: "Egypt" }]]]]);
  try {
    const brief = asSeenBy(null, () => briefRows(v));
    expect(brief).toEqual(asSeenBy(power, () => briefRows(v)));
    expect(brief[0].text).toContain("Bit-Suppiluliuma");
    const [stop] = waitingRows({ power, orders: v, audience: null });
    expect(stop.text).toContain("Bit-Suppiluliuma");
    const request = asSeenBy("Hatti", () => reader.ordersCall(v).user);
    expect(request).toContain(brief[0].text);
    expect(request).toContain(stop.text);
    v.turn++;
    v.lastSeason = [];
    expect(memory.read(v)[0].text).toMatch(/Last season.*Bit-Suppiluliuma/);
  } finally {
    setNameClaims([], []);
  }
});

test("a delivered letter outlasts the digest and remains reachable once, with its age, for both readers", () => {
  const state = newGame(4);
  const book = new SealRecord();
  const v = newSeatView({ power, turn: 2 });
  book.read(v);
  book.seal();
  const note = newInboxItem({ turn: 3, kind: "Notice", title: "A letter from a captive king", body: "Let my sons come home." });
  inboxOf(state, power).push(note);
  v.turn++;
  v.inbox = [note];
  book.read(v);
  v.inbox = [];
  v.whileAsleep = [{ ...note }];
  for (const age of ["Last season", "2 seasons ago"]) {
    v.turn++;
    v.waiting = book.read(v);
    const copy = deserialize<SeatView>(SeatViewSchema, serialize(SeatViewSchema, v));
    const ask = { power, orders: copy, audience: null };
    expect(requestView(ask)).toBe(copy);
    const rows = waitingRows(ask);
    expect(rows).toHaveLength(1);
    expect(rows[0].text).toContain(age);
    const request = model().ordersCall(copy).user;
    expect(requested(request)).toEqual([rows[0].text]);
    expect(request.split(note.body)).toHaveLength(2);
    const html = renderToStaticMarkup(createElement(InboxPanel, { state, power, view: copy }));
    expect(html.split(note.body)).toHaveLength(2);
    expect(html.split('id="' + destination(rows[0]).section + '"')[1].split("</div>")[0]).toContain(note.body);
    v.whileAsleep = Array.from({ length: 40 }, () => newInboxItem({ turn: 4, kind: "Notice", body: "Other news." }));
    v.whileAsleepLeftOut = 1;
  }
  book.seal();
  v.turn++;
  expect(book.read(v)).toEqual([]);
});

test("an unheard visitor needs word of arrival, never an answer or a second count", () => {
  const id = "secret-unheard-id";
  const v = newSeatView({ power, turn: 3, courtAt: "gaza", unheardHere: [id] });
  const note = newInboxItem({ kind: "Notice", turn: 4, lag: 1, title: UnheardTitle, subject: id });
  const memory = new SealRecord();
  expect(memory.read(v)).toEqual([]);
  memory.seal();
  v.inbox = [{ ...note, turn: 3, subject: "other" }, { ...note, turn: 3, title: "Other business" }, note];
  expect(new SealRecord().read(v)).toEqual([]);
  v.turn++;
  v.inbox = [note];
  v.waiting = memory.read(v);
  const orders = deserialize<SeatView>(SeatViewSchema, serialize(SeatViewSchema, v));
  const rows = waitingRows({ power, orders, audience: null });
  const request = model().ordersCall(orders).user;
  expect(request).not.toContain(id);
  expect(rows).toHaveLength(1);
  expect(rows[0].text).toMatch(/This season.*[Ee]nvoy.*interpreter/);
  expect(rows[0].text).not.toMatch(/answer|secret-unheard-id/i);
  expect(requested(request)).toEqual([rows[0].text]);
  const stop = destination(rows[0]);
  expect(stop).toMatchObject({ tab: "orders", at: "gaza" });
  const html = renderToStaticMarkup(createElement(OrdersPanel, { draft: new OrderDraft(orders), state: newGame(1), onChanged: empty }));
  expect(html.split('id="' + stop.section + '"')[1].split("</select>")[0]).toMatch(/A job offered.*stay at my court/);
  const view = newAudienceView({ turn: 4, host: power, from: "Hatti", envoy: newCharacterView({ name: "Maya" }) });
  expect(waitingRows({ power, orders: null, audience: { view, court: v } }).map(x => x.kind)).toEqual(["Audience"]);
  v.inbox = [];
  v.whileAsleep = [note];
  v.turn++;
  expect(new SealRecord().read(v)).toMatchObject([{ kind: "Unheard", text: expect.stringMatching(/^Last season/) }]);
  expect(memory.read(v).map(x => x.text)).toEqual([expect.stringMatching(/^Last season/)]);
  v.whileAsleep = [];
  v.turn++;
  expect(memory.read(v).map(x => x.text)).toEqual([expect.stringMatching(/^2 seasons ago/)]);
  memory.seal();
  v.turn++;
  v.whileAsleep = [note];
  expect(memory.read(v)).toEqual([]);
  v.lastCalled = 6;
  expect(new SealRecord().read(v)).toEqual([]);
});

test("one stop per visitor, even with duplicate notices, and no old news when the same person comes back", () => {
  const known = ["Maya", "Hori"].map(name => newCharacterView({ name, id: "private-" + name }));
  const unheardHere = known.map(c => c.id);
  const v = newSeatView({ power, turn: 4, known, unheardHere });
  const notice = (subject: string) => newInboxItem({ kind: "Notice", turn: v.turn, title: UnheardTitle, subject });
  v.inbox = [...unheardHere, unheardHere[0]].map(notice);
  const memory = new SealRecord();
  v.waiting = memory.read(v);
  expect(v.waiting.map(row => row.text)).toEqual([expect.stringMatching(/Maya/), expect.stringMatching(/Hori/)]);
  expect(v.waiting.map(row => row.text)).toEqual(requested(model().ordersCall(v).user));
  v.turn++;
  v.whileAsleep = v.inbox;
  v.inbox = [];
  v.unheardHere = [];
  expect(memory.read(v)).toEqual([]);
  v.turn++;
  v.unheardHere = unheardHere;
  expect(memory.read(v)).toEqual([]);
  v.turn++;
  v.inbox = [notice(unheardHere[1])];
  expect(memory.read(v).map(row => row.text)).toEqual([expect.stringMatching(/^This season.*Hori/)]);
});
