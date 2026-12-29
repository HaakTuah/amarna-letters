// #1079: looking back or leaving Play must neither lose the draft nor give it to another seat or question.
import {
  AllPowers, AudienceViewSchema, HostReplySchema, SeatViewSchema, TurnSubmissionSchema, WorldMap, clause, deserialize, hold, move, newAudienceView,
  expel, govern, newGovernorView, newSiegeView, writeLetter,
  forge, newCharacterView, newGameState, newHeldLetterView, newProvinceEconomyView, newSeatView, newTabletView, newUnitView, sell, serialize, support, type HostReply, type Power, type TurnSubmission,
} from "@amarna/engine";
import { createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { ClauseEditor } from "../src/components/ClauseEditor.tsx";
import { GameMap } from "../src/components/GameMap.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { StandingAnswersPanel } from "../src/components/StandingAnswersPanel.tsx";
import { CommandSection } from "../src/components/orders/CommandSection.tsx";
import { CourtSection } from "../src/components/orders/CourtSection.tsx";
import { EnvoysSection } from "../src/components/orders/EnvoysSection.tsx";
import { LettersSection } from "../src/components/orders/LettersSection.tsx";
import { TreasurySection } from "../src/components/orders/TreasurySection.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { TroopsSection } from "../src/components/orders/TroopsSection.tsx";
import { SeasonPanel } from "../src/components/SeasonPanel.tsx";
import { SeasonBrief } from "../src/components/SeasonBrief.tsx";
import { selection } from "../src/map/ways.ts";
import { Play } from "../src/pages/Play.tsx";
import type { Session } from "../src/session/client.ts";
import type { FromWorker, Pending, ToWorker } from "../src/session/protocol.ts";
import { frame } from "./audio-frame.ts";

let s: Session;
let worker: Worker;
const sent: ToWorker[] = [];
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => s }));
vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));
vi.mock("../src/audio/player.ts", () => ({ player: { play: vi.fn() } }));
vi.mock("../src/audio/use-game-audio.ts", () => ({ useGameAudio: vi.fn() }));

beforeEach(async () => {
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", class {
    constructor() { worker = this as unknown as Worker; }
    postMessage(m: ToWorker) { sent.push(m); }
  });
  const { Session } = await import("../src/session/client.ts");
  s = new Session();
  s.state = newGameState();
  sent.length = 0;
});
afterEach(() => { vi.unstubAllGlobals(); });

const orders = (power: Power, turn = 2, ordersId = 1) => {
  const units = [newUnitView({ province: "hattusa", power, kind: "Army" })];
  return { power, ordersId, orders: serialize(SeatViewSchema, newSeatView({ power, turn, units })), answerId: null, audience: null };
};
const audience = (power: Power, round = 1, answerId = 3) => {
  const a = newAudienceView({ turn: 2, host: power, audienceId: "a", round, maxRounds: 2, sealCarried: true, proposal: newTabletView() });
  const court = serialize(SeatViewSchema, newSeatView({ power, turn: 2 }));
  return { power, ordersId: null, orders: null, answerId, audience: { court, view: serialize(AudienceViewSchema, a) } };
};
function update(pending: Pending[], generation = 1, reset = false) {
  const humans: Power[] = ["Hatti", "Arwad"];
  const live = { ...s.live, hasRunner: true, turn: 2, generation, humans, pending };
  const data: FromWorker = { type: "update", reset, live, frames: [] };
  worker.onmessage!({ data } as MessageEvent);
  s.frames = [frame(0), frame(1)];
}

// A fresh server render for each visit. Keep the real editor props, including callbacks a previous visit left behind.
function elements(tree: ReactNode): ReactElement[] {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  if (!isValidElement<{ children?: ReactNode }>(tree)) return [];
  return [tree, ...elements(tree.props.children)];
}
function visit(render: () => ReactNode = Play) {
  let tree: ReactElement[] = [];
  renderToStaticMarkup(createElement(() => {
    tree = elements(render());
    return null;
  }));
  return tree;
}
function find<P>(tree: ReactElement[], component: (props: P) => ReactNode) {
  const element = tree.find((x) => x.type === component);
  if (!element) throw new Error("Expected " + component.name);
  return element as ReactElement<P>;
}
function editor() {
  const page = visit();
  return { ...find(page, OrdersPanel), submit: find(page, SealBar).props.submit };
}
const court = () => find(visit(), AudiencePanel);

// Before its first request, the worker lists the human seat but has no draft for it.
const idle: Pending = { power: "Hatti", ordersId: null, orders: null, answerId: null, audience: null };
function openingUpdate(pending: Pending[] = [idle], phase = "Ready") {
  Object.assign(s.live, { phase, busy: true, auto: true });
  update(pending);
  s.live.turn = 1;
  s.frames = [frame(0)];
}
function openingText() {
  return renderToStaticMarkup(find(visit(), SeasonPanel));
}

test("the opening tells a human to wait until the worker asks, then changes again at Seal", () => {
  openingUpdate();
  expect(openingText()).toMatch(/role="status"[^>]*>Please wait.*automatically/);
  expect(s.canPlay).toBe(false);
  const ask = orders("Hatti", 1);
  const phase = "Turn 1: orders";
  openingUpdate([ask], phase);
  const first = editor();
  first.submit(false);
  expect(sent).toHaveLength(1);
  expect(openingText()).toContain("Sending your orders");
  for (const step of [phase, "Turn 1: resolution"]) {
    openingUpdate([idle], step);
    expect(openingText()).toContain("The season is in progress");
    expect(openingText()).not.toMatch(/Step forward|Sending|first decision|Your orders/);
  }
  expect(sent).toHaveLength(1);
});

test("manual stepping and recorded seasons keep their own opening, without a live wait", () => {
  openingUpdate();
  Object.assign(s.live, { auto: false, busy: false });
  expect(openingText()).toContain("Step forward");
  openingUpdate([]);
  Object.assign(s.live, { humans: [], auto: false, busy: false });
  expect(openingText()).toContain("Step forward");
  openingUpdate();
  s.frames.push(frame(1));
  s.showTurn(0);
  expect(openingText()).toContain("Step forward");
  s.replaying = true;
  expect(openingText()).not.toMatch(/Step forward|Please wait|in progress/);
});

test("the opening never asks someone to wait through an error, seat switch or replaced game", () => {
  for (const change of [{ error: "Stopped" }, { readOnly: true }, { ended: true }, { notice: "Replaying the saved seasons…" }]) {
    openingUpdate();
    const previous = s.live;
    s.live = { ...previous, ...change };
    expect(openingText()).not.toMatch(/Please wait|in progress/);
    s.live = previous;
  }
  openingUpdate([idle, orders("Arwad", 1)]);
  expect(s.waitingFor).toBe("Arwad");
  expect(openingText()).not.toMatch(/Please wait|in progress/);
  s.load("", true, {});
  expect(openingText()).not.toMatch(/Please wait|in progress/);
});

test("A pending move, added sale, selection and note survive a fresh page and a trip to history", () => {
  const ask = orders("Hatti");
  update([ask]);
  const first = editor();
  const draft = first.props.draft;
  draft.click("hattusa");
  draft.click("nesa");
  draft.click("hattusa");
  draft.notes = "cedar";
  draft.other.push(sell("hattusa", 1));
  expect(draft.build().orders).toEqual([move("hattusa", "nesa"), sell("hattusa", 1)]);
  s.showTurn(0);
  update([ask]);
  const past = visit();
  expect(past.some((e) => [OrdersPanel, AudiencePanel, SeasonBrief, SealBar].some((x) => x === e.type))).toBe(false);
  expect(s.pendingOrders).toBeNull();
  expect(find(past, GameMap).props.input).toMatchObject({ arrows: null, targets: null, selected: null });
  s.showTurn(null);
  const now = visit();
  expect(find(now, GameMap).props.input).toMatchObject({ selected: "hattusa", arrows: draft.arrows(), targets: draft.targets() });
  const restored = find(now, OrdersPanel);
  expect(restored.props.draft.notes).toBe("cedar");
  const bar = find(now, SealBar);
  expect(renderToStaticMarkup(createElement(SealBar, bar.props))).toContain("Show 2 queued orders · 1 unit · 1 other");
  bar.props.submit(false);
  expect(sent).toHaveLength(1);
  const message = sent[0];
  if (message.type !== "orders") throw new Error("Expected orders");
  expect(message.power).toBe("Hatti");
  expect(deserialize<TurnSubmission>(TurnSubmissionSchema, message.json)).toMatchObject({
    notes: "cedar", orders: draft.build().orders, stayAwake: true,
  });
});

test("Two humans on the same turn see their own editor, brief and map, and can return to each", () => {
  update([orders("Hatti"), orders("Arwad", 2, 2)]);
  const hatti = editor();
  hatti.props.draft.notes = "cedar";
  hatti.props.draft.click("hattusa");
  s.setViewAs("Arwad");
  const page = visit();
  const arwad = find(page, OrdersPanel);
  expect(s.pendingOrders).toBe(s.asks[1].orders);
  const bar = find(page, SealBar);
  expect(bar.props.ask).toBe(s.pendingOrders);
  expect(bar.props.draft).toBe(arwad.props.draft);
  expect(bar.key).not.toBe(find(page, SeasonBrief).key);
  expect(renderToStaticMarkup(createElement(SealBar, bar.props))).toContain("Seal sends Arwad’s orders and ends your turn.");
  expect(arwad.props.draft.view.power).toBe("Arwad");
  expect(arwad.props.draft.notes).toBe("");
  expect(find(page, SeasonBrief).props.view.power).toBe("Arwad");
  expect(find(page, GameMap).props.input.selected).toBeNull();
  arwad.props.draft.notes = "stone";
  hatti.submit(false);
  expect(sent).toEqual([]);
  s.setViewAs("Hatti");
  expect(editor().props.draft.notes).toBe("cedar");
  s.setViewAs("Arwad");
  expect(editor().props.draft.notes).toBe("stone");
});

test("A stale click cannot seal in history or send twice before a redraw", () => {
  const ask = orders("Hatti");
  update([ask]);
  const { submit } = editor();
  s.showTurn(0);
  submit(false);
  expect(sent).toEqual([]);
  s.showTurn(null);
  submit(true);
  submit(false);
  update([ask]);
  expect(sent).toHaveLength(1);
  expect(visit().some((e) => e.type === OrdersPanel || e.type === SealBar)).toBe(false);
});

test("A withdrawal and reissue before one redraw invalidate a stale click and the old notes field", () => {
  const ask = orders("Hatti");
  update([ask]);
  const old = editor();
  old.props.draft.notes = "cedar";
  update([]);
  update([ask]);
  old.submit(false);
  expect(sent).toEqual([]);
  expect(editor().key).not.toBe(old.key);
  expect(editor().props.draft.notes).toBe("");
});


type Control = ReactElement<{ type?: string; value?: string; onChange: (e: unknown) => void }>;
const fields = (tree: ReactElement[], tag: string) => tree.filter((e) => e.type === tag) as Control[];
const change = (control: Control, value: string | boolean) => control.props.onChange({ target: { value, checked: value } });
const clauses = (tree: ReactElement[]) => tree.filter((x) => x.type === ClauseEditor) as ReactElement<Parameters<typeof ClauseEditor>[0]>[];
const answer = (tree: ReactElement[]) => (tree.find((e) => e.type === "button") as ReactElement<{ onClick: () => void }>).props.onClick();
const reply = () => {
  const panel = court();
  return visit(() => AudiencePanel(panel.props));
};

test("A gift, tablet, free words and all the envoy's terms return with the answer", () => {
  const ask = audience("Hatti");
  update([ask]);
  const form = reply();
  clauses(form)[0].props.onChange([clause("peace")]);
  clauses(form)[1].props.onChange([clause("alliance")]);
  change(fields(form, "textarea")[0], " sent at dawn ");
  const [seal, gift, askFor, job, gold, purity, detain, end] = fields(form, "input");
  change(seal, true);
  change(gift, "7");
  change(askFor, " a report ");
  change(job, "8");
  change(gold, "9");
  change(purity, "73");
  change(detain, false);
  change(end, false);
  s.showTurn(0);
  expect(visit().some((e) => e.type === AudiencePanel || e.type === SealBar)).toBe(false);
  answer(form);
  update([ask]);
  s.showTurn(null);
  expect(sent).toEqual([]);
  const back = reply();
  expect(fields(back, "textarea")[0].props.value).toBe(" sent at dawn ");
  answer(back);
  answer(back);
  expect(sent).toHaveLength(1);
  const message = sent[0];
  if (message.type !== "answer") throw new Error("Expected answer");
  expect(message).toMatchObject({ power: "Hatti", request: 3 });
  expect(deserialize<HostReply>(HostReplySchema, message.json)).toMatchObject({
    speech: "sent at dawn", clauses: [clause("peace")], counter: { clauses: [clause("alliance")] },
    bribe: 7, bribeAsk: "a report", bribeClauses: [], sealProposal: true, jobOffer: 8, goldBack: 9,
    goldBackPurity: 73, detain: false, end: false,
  });
  update([ask]);
  expect(visit().some((e) => e.type === AudiencePanel || e.type === SealBar)).toBe(false);
  update([audience("Hatti", 2, 7)]);
  expect(fields(reply(), "textarea")[0].props.value).toBe("");
});

test("Only added clauses go into structured press, including the news asked for with a gift", () => {
  s.state!.config.pressMode = "structured";
  const ask = audience("Hatti");
  update([ask]);
  const [seal, gift, , , , detain, end] = fields(reply(), "input");
  change(gift, "6");
  change(seal, false);
  change(end, false);
  change(detain, true);
  const [offer, , news] = clauses(reply());
  const line = clause("newsStrength", { amount: 1 });
  news.props.onChange([line]);
  const picker = () => visit(() => ClauseEditor(offer.props));
  change(fields(picker(), "select")[0], "gift");
  change(fields(picker(), "input")[0], "14");
  update([ask]);
  const form = reply();
  expect(fields(form, "textarea")).toEqual([]);
  const [returned, tablet] = clauses(form);
  const draft = visit(() => ClauseEditor(returned.props));
  expect(fields(draft, "select")[0].props.value).toBe("gift");
  expect(fields(draft, "input")[0].props.value).toBe(14);
  expect(fields(visit(() => ClauseEditor(tablet.props)), "select")[0].props.value).toBe("wellWishes");
  answer(form);
  const message = sent[0];
  if (message.type !== "answer") throw new Error("Expected answer");
  expect(deserialize<HostReply>(HostReplySchema, message.json)).toMatchObject({
    speech: "", clauses: [], bribe: 6, bribeAsk: "", bribeClauses: [line], end: true, detain: true,
  });
});

test("A fresh request starts with untouched orders, and Seal and sleep sends a direct edit", () => {
  update([orders("Hatti")]);
  const { props: { draft }, submit } = editor();
  expect(draft.notes).toBe("");
  expect(draft.other).toEqual([]);
  draft.notes = "cedar";
  submit(true);
  expect(sent).toHaveLength(1);
  const message = sent[0];
  if (message.type !== "orders") throw new Error("Expected orders");
  expect(deserialize<TurnSubmission>(TurnSubmissionSchema, message.json)).toMatchObject({ notes: "cedar", stayAwake: false });
});

test("Repeated updates keep the same editor, while another turn, game, reset or replacement starts clean", () => {
  const ask = orders("Hatti");
  update([ask]);
  const before = editor();
  before.props.draft.notes = "reed";
  update([ask]);
  expect(editor().key).toBe(before.key);
  expect(editor().props.draft.notes).toBe("reed");
  for (const replace of [
    () => update([orders("Hatti", 3)]),
    () => update([orders("Hatti", 3)], 2),
    () => update([orders("Hatti", 3)], 2, true),
    () => update([orders("Hatti", 3, 10)], 2),
  ]) {
    const old = editor();
    old.props.draft.notes = "clay";
    replace();
    old.submit(false);
    expect(sent).toEqual([]);
    expect(editor().key).not.toBe(old.key);
    expect(editor().props.draft.notes).toBe("");
  }
});

test("An old audience callback cannot answer for a different viewer or a new round before redraw", () => {
  update([audience("Hatti"), audience("Arwad", 1, 4)]);
  const first = court();
  change(fields(reply(), "textarea")[0], "cedar");
  s.setViewAs("Arwad");
  answer(visit(() => AudiencePanel(first.props)));
  expect(sent).toEqual([]);
  expect(fields(reply(), "textarea")[0].props.value).toBe("");
  const other = court();
  expect(other.props.a.host).toBe("Arwad");
  expect(other.key).not.toBe(first.key);
  s.setViewAs("Hatti");
  expect(fields(reply(), "textarea")[0].props.value).toBe("cedar");
  update([audience("Hatti", 2)]);
  expect(fields(reply(), "textarea")[0].props.value).toBe("");
  answer(visit(() => AudiencePanel(first.props)));
  expect(sent).toEqual([]);
  expect(court().key).not.toBe(first.key);
});

test("God view and a different court see the way to the waiting seat without seeing its draft", () => {
  update([orders("Hatti")]);
  const { props: { draft }, submit } = editor();
  draft.notes = "cedar";
  s.setReveal(true);
  for (const viewer of [null, "Egypt", "Arwad"] as const) {
    s.setViewAs(viewer);
    const page = visit();
    expect(page.some((e) => e.type === OrdersPanel || e.type === SeasonBrief || e.type === SealBar)).toBe(false);
    expect(s.pendingOrders).toBeNull();
    expect(s.waitingFor).toBe("Hatti");
    submit(false);
    expect(sent).toEqual([]);
  }
  const button = visit().find((e) => e.type === "button" && (e.props as { children: string[] }).children?.includes("Play as "));
  (button!.props as { onClick: () => void }).onClick();
  expect(s.viewer).toBe("Hatti");
  expect(editor().props.draft.notes).toBe("cedar");
});

test("Starting or loading a game immediately retires the old editor and ignores updates in flight", () => {
  const ask = orders("Hatti");
  update([ask]);
  for (const begin of [() => s.start(s.live.settings, {}), () => s.load("", true, {})]) {
    const old = editor();
    old.props.draft.notes = "cedar";
    begin();
    old.submit(false);
    update([ask], s.live.generation);
    expect(visit().some((e) => e.type === OrdersPanel || e.type === SealBar)).toBe(false);
    update([ask], s.live.generation + 1, true);
    expect(editor().props.draft.notes).toBe("");
    expect(sent.some((m) => m.type === "orders")).toBe(false);
  }
});

test("An audience withdrawn and reissued between redraws cannot inherit the old response", () => {
  const ask = audience("Hatti");
  update([ask]);
  const old = reply();
  change(fields(old, "textarea")[0], "cedar");
  update([]);
  update([ask]);
  answer(old);
  expect(sent).toEqual([]);
  expect(fields(reply(), "textarea")[0].props.value).toBe("");
});

test("Removing the gift hides the news without losing it or sending it", () => {
  s.state!.config.pressMode = "structured";
  const ask = audience("Hatti");
  update([ask]);
  const gift = () => fields(reply(), "input")[1];
  change(gift(), "4");
  const line = clause("newsStrength", { amount: 1 });
  clauses(reply())[2].props.onChange([line]);
  change(gift(), "0");
  update([ask]);
  expect(clauses(reply())).toHaveLength(2);
  change(gift(), "2");
  expect(clauses(reply())[2].props.clauses).toEqual([line]);
  change(gift(), "0");
  answer(reply());
  expect(sent[0]).toMatchObject({ type: "answer" });
  if (sent[0].type === "answer") expect(deserialize<HostReply>(HostReplySchema, sent[0].json).bribeClauses).toEqual([]);
});

test("Detention shows the compulsory end, releasing restores the choice", () => {
  update([audience("Hatti")]);
  const boxes = () => fields(reply(), "input").slice(-2);
  change(boxes()[1], false);
  change(boxes()[0], true);
  expect(boxes()[1].props).toMatchObject({ checked: true, disabled: true });
  change(boxes()[0], false);
  expect(boxes()[1].props).toMatchObject({ checked: false, disabled: false });
});

test("The amounts on returning are the amounts Answer sends", () => {
  update([audience("Hatti")]);
  const amounts = () => fields(reply(), "input").filter((x) => x.props.type === "number");
  for (const field of amounts()) change(field, "-1");
  const purity = () => amounts()[3];
  for (const [value, expected] of [["5", 10], ["54", 54], ["100", 100], ["101", 100]] as const) {
    change(purity(), value);
    expect(purity().props.value).toBe(expected);
  }
  expect(amounts().map((x) => x.props.value)).toEqual([0, 0, 0, 100]);
  answer(reply());
  const m = sent[0];
  if (m.type !== "answer") throw new Error("Expected answer");
  expect(deserialize<HostReply>(HostReplySchema, m.json)).toMatchObject({ bribe: 0, jobOffer: 0, goldBack: 0, goldBackPurity: 100 });
});

test("Changing a clause's source or kind keeps only locations still in the picker", () => {
  update([audience("Hatti")]);
  const picker = () => {
    const props = clauses(reply())[0].props;
    return visit(() => ClauseEditor(props));
  };
  const select = (i: number, value: string) => change(fields(picker(), "select")[i], value);
  const add = () => answer(picker().filter((e) => e.type === "button").slice(-1));
  const added = () => clauses(reply())[0].props.clauses.at(-1);
  select(0, "support");
  select(1, "hattusa");
  select(2, "nesa");
  select(1, "tuwanuwa");
  add();
  expect(added()).toMatchObject({ province: "tuwanuwa", to: "nesa" });
  select(1, "ugarit");
  add();
  expect.soft(added()).toMatchObject({ province: "ugarit", to: null });
  select(1, WorldMap.default.provinces.find((p) => p.isSea)!.id);
  select(0, "cede");
  add();
  expect(added()).toMatchObject({ province: null, to: null });
});

function troops() {
  const panel = editor();
  const section = find(visit(() => OrdersPanel(panel.props)), TroopsSection);
  return fields(visit(() => TroopsSection(section.props)), "select");
}

test("Returning Move to its placeholder withdraws its arrow and the order", () => {
  update([orders("Hatti")]);
  const { draft } = editor().props;
  change(troops()[0], "move");
  change(troops()[1], "nesa");
  expect(draft.build().orders).toEqual([move("hattusa", "nesa")]);
  change(troops()[1], "");
  expect.soft(() => selection(find(visit(), GameMap).props.input)).not.toThrow();
  expect.soft(draft.arrows()).toEqual([]);
  expect(draft.build().orders).toEqual([hold("hattusa")]);
});

test("Support to hold points to the supported troop, clearing that troop withdraws support", () => {
  const units = [newUnitView({ province: "hattusa", power: "Hatti" }), newUnitView({ province: "nesa", power: "Egypt" })];
  const view = newSeatView({ power: "Hatti", turn: 2, units });
  update([{ ...orders("Hatti"), orders: serialize(SeatViewSchema, view) }]);
  const { draft } = editor().props;
  change(troops()[0], "support");
  change(troops()[1], "nesa");
  change(troops()[2], "tuwanuwa");
  expect(draft.arrows()[0].to).toBe("tuwanuwa");
  change(troops()[2], "");
  expect.soft(draft.arrows()[0].to).toBe("nesa");
  expect(draft.build().orders).toEqual([support("hattusa", "nesa")]);
  change(troops()[1], "");
  expect.soft(() => selection(find(visit(), GameMap).props.input)).not.toThrow();
  expect.soft(draft.arrows()).toEqual([]);
  expect(draft.build().orders).toEqual([hold("hattusa")]);
});

test.each([1, 2])("Clearing convoy field %i leaves the fleet holding", (blank) => {
  const at = WorldMap.default.provinces.find((p) => p.isSea)!.id;
  const units = [newUnitView({ province: at, kind: "Fleet", power: "Hatti" }), newUnitView({ province: "ugarit", power: "Egypt" })];
  const view = newSeatView({ power: "Hatti", turn: 2, units });
  update([{ ...orders("Hatti"), orders: serialize(SeatViewSchema, view) }]);
  const { draft } = editor().props;
  change(troops()[0], "convoy");
  change(troops()[1], "ugarit");
  change(troops()[2], "tyre");
  expect(draft.arrows()[0]).toMatchObject({ from: "ugarit", to: "tyre" });
  change(troops()[blank], "");
  expect(draft.arrows()).toEqual([]);
  expect(draft.build().orders).toEqual([hold(at)]);
});

// The DOM element that owns the scroll offset is the panel body, outside the editor. React reuses it for the same key.
function scrollBody(open?: string) {
  const tree = visit(() => {
    const page = Play();
    if (open !== undefined) {
      const button = elements(page).find((e) => e.type === "button" && (e.props as { children: string }).children === open);
      open = undefined;
      (button!.props as { onClick: () => void }).onClick();
    }
    return page;
  });
  const body = tree.find((e) => e.type === "div" && (e.props as { className: string }).className === "panelbody");
  if (!body) throw new Error("Expected the scrollable panel");
  return body.key;
}

test("New visitors, rounds and seats get fresh scroll containers. Edits and repeated updates keep the reader's place", () => {
  const seal = orders("Hatti");
  update([seal]);
  const original = scrollBody();
  editor().props.draft.click("hattusa");
  update([seal]);
  expect(scrollBody()).toBe(original);

  const visitor = audience("Hatti");
  update([visitor]);
  const first = scrollBody();
  expect.soft(first).not.toBe(original);
  change(fields(reply(), "textarea")[0], "cedar");
  update([visitor]);
  expect(scrollBody()).toBe(first);

  update([audience("Hatti", 2, 4)]);
  const second = scrollBody();
  expect.soft(second).not.toBe(first);
  update([audience("Hatti", 1, 5), audience("Arwad", 1, 6)]);
  const next = scrollBody();
  expect.soft(next).not.toBe(second);
  s.setViewAs("Arwad");
  expect(scrollBody()).not.toBe(next);
});

test("The season and inbox start at their own headings even when no decision is open", () => {
  update([]);
  const season = scrollBody();
  const inbox = scrollBody("Inbox");
  expect(inbox).not.toBe(season);
  expect(scrollBody("Inbox")).toBe(inbox);
});

function unfinished() {
  const view = newSeatView({
    power: "Hatti", turn: 2, courtAt: "hattusa",
    provinces: ["hattusa", "nesa", "tuwanuwa"].map((province) => newProvinceEconomyView({ province })),
    court: ["first", "second"].map((id) => newCharacterView({ id, name: id, ready: true })),
    lettersHeld: [newHeldLetterView({ province: "nesa", claimant: "Egypt", written: 1 })],
  });
  for (const id of ["nesa", "tuwanuwa"]) {
    view.owner.set(id, "Hatti");
    view.ownerAsOf.set(id, 0);
  }
  const ask = { ...orders("Hatti"), orders: serialize(SeatViewSchema, view) };
  update([ask]);
  return ask;
}
function controls() {
  const { props } = editor();
  return find(visit(() => OrdersPanel(props)), TreasurySection).props.c;
}

test("Only an added sale goes with the note when a second amount is left in the form", () => {
  const ask = unfinished();
  const c = controls();
  c.add(sell("nesa", 1));
  c.draft.notes = "cedar";
  c.set({ grainAt: "nesa", grainAmount: "3" });
  s.showTurn(0);
  update([ask]);
  expect(visit().some((x) => x.type === OrdersPanel)).toBe(false);
  s.showTurn(null);
  const back = controls();
  expect.soft(back.f).toMatchObject({ grainAt: "nesa", grainAmount: "3" });
  expect(sent).toEqual([]);
  editor().submit(false);
  const m = sent[0];
  if (m.type !== "orders") throw new Error("Expected orders");
  expect(deserialize<TurnSubmission>(TurnSubmissionSchema, m.json)).toMatchObject({ notes: "cedar", orders: [sell("nesa", 1)] });
});

test("A command, held letter price and standing answer stay with this seat and this request only", () => {
  const ask = unfinished();
  const both = [ask, orders("Arwad", 2, 2)];
  update(both);
  function inputs() {
    const c = controls();
    const command = visit(() => CommandSection({ c }));
    const letters = visit(() => LettersSection({ c }));
    const standing = visit(() => StandingAnswersPanel(c));
    return [fields(command, "select")[0], fields(letters, "input")[0], fields(standing, "input").at(-1)!];
  }
  const [to, price, words] = inputs();
  change(to, "nesa");
  change(price, "77");
  change(words, "Dawn");
  s.setViewAs("Arwad");
  expect(controls().draft.build()).toMatchObject({ orders: [hold("hattusa")], answers: [] });
  s.setViewAs("Hatti");
  expect(controls().draft.build()).toMatchObject({ orders: [], answers: [] });
  expect.soft(inputs().map((x) => x.props.value)).toEqual(["nesa", "77", "Dawn"]);
  update([]);
  update(both);
  expect(inputs().map((x) => x.props.value)).toEqual(["", "60", ""]);
});

function envoyForm() {
  const c = controls();
  return visit(() => EnvoysSection({ c }));
}

test("An unsent letter and tablet retain both clause pickers independently, with only added clauses dispatched", () => {
  unfinished();
  change(fields(envoyForm(), "select")[0], "first");
  const form = envoyForm();
  const picker = (i: number) => {
    const props = clauses(envoyForm())[i].props;
    return fields(visit(() => ClauseEditor(props)), "select")[0];
  };
  expect(fields(form, "select")[0].props.value).toBe("first");
  const [letter, tablet] = fields(form, "textarea");
  change(letter, " At dawn ");
  change(tablet, " At dusk ");
  clauses(form)[0].props.onChange([clause("peace")]);
  clauses(form)[1].props.onChange([clause("alliance")]);
  change(picker(0), "askGold");
  change(picker(1), "tribute");
  expect(fields(envoyForm(), "textarea").map((x) => x.props.value)).toEqual([" At dawn ", " At dusk "]);
  expect([picker(0).props.value, picker(1).props.value]).toEqual(["askGold", "tribute"]);
  const c = controls();
  expect(c.draft.build().orders).toEqual([]);
  c.addDispatch();
  expect(controls().draft.build().orders).toMatchObject([{
    type: "dispatch", envoy: "first", letter: "At dawn", clauses: [clause("peace")],
    proposal: { text: "At dusk", clauses: [clause("alliance")] },
  }]);
  change(fields(envoyForm(), "select")[0], "second");
  expect(fields(envoyForm(), "textarea").map((x) => x.props.value)).toEqual(["", ""]);
  expect([picker(0).props.value, picker(1).props.value]).toEqual(["wellWishes", "wellWishes"]);
  expect(c.draft.build().orders).toHaveLength(1);
});

test("Reserving a forger clears that choice in all three menus without losing the unfinished letter", () => {
  unfinished();
  const c = controls();
  c.set({ envoy: "first", spyWho: "first", forgeWho: "first", letter: "At dusk" });
  const order = forge("first", "seal", ["Egypt"]);
  c.add(order);
  const back = controls();
  expect.soft(back.f).toMatchObject({ envoy: "", spyWho: "", forgeWho: "", letter: "At dusk" });
  expect(fields(envoyForm(), "textarea")).toHaveLength(0);
  c.add(order);
  expect(back.draft.build().orders).toEqual([order]);
});

test("A destination survives a valid change of caravan origin but cannot become its own origin", () => {
  unfinished();
  controls().set({ grainAction: "caravan", grainTo: "nesa", grainAmount: "3" });
  function origin(value: string) {
    const c = controls();
    const tree = visit(() => TreasurySection({ c }));
    const menus = fields(tree, "select");
    const i = menus.findIndex((e) => e.props.value === "caravan");
    expect(i).toBeGreaterThanOrEqual(0);
    change(menus[i + 1], value);
    return controls().f.grainTo;
  }
  expect.soft(origin("hattusa")).toBe("nesa");
  expect(origin("nesa")).toBe("");
  expect(controls().draft.build().orders).toEqual([]);
});

test("Showing credentials without the seal leaves hidden grant limits out of the letter", () => {
  unfinished();
  controls().set({ envoy: "first", letter: "Dawn", showCredentials: true, seal: true, sealGold: 8, sealCede: ["nesa"], sealOpen: ["nesa"] });
  controls().set({ seal: false });
  const c = controls();
  expect(c.f.sealGold).toBe(8);
  c.addDispatch();
  expect(c.draft.build().orders).toMatchObject([{ authority: { show: true, seal: false, maxGold: 0, cede: [], open: [] } }]);
  controls().set({ envoy: "second", letter: "Dusk", seal: true, sealGold: 8, sealOpen: ["nesa"] });
  controls().addDispatch();
  expect(c.draft.build().orders[1]).toMatchObject({ authority: { seal: true, maxGold: 8, open: ["nesa"] } });
});

test("A ship cannot keep the hidden destination when its origin changes to that port", () => {
  const view = newSeatView({
    power: "Hatti", turn: 2,
    provinces: [newProvinceEconomyView({ province: "ugarit" })],
    units: [newUnitView({ province: "ugaritwaters", kind: "Fleet", power: "Hatti" })],
  });
  update([{ ...orders("Hatti"), orders: serialize(SeatViewSchema, view) }]);
  controls().set({ tradeAction: "shipDeliver", tradeTo: "ugarit", tradeGrain: "3" });
  const c = controls();
  const menus = fields(visit(() => TreasurySection({ c })), "select");
  const i = menus.findIndex((e) => e.props.value === "shipDeliver");
  expect(i).toBeGreaterThanOrEqual(0);
  expect(menus[i + 2].props.value).toBe("ugarit");
  change(menus[i + 1], "ugarit");
  expect(controls().f).toMatchObject({ tradeFrom: "ugarit", tradeTo: "", tradeGrain: "3" });
});

test("A rider's province cannot replace the court of an envoy or spy", () => {
  unfinished();
  controls().set({ errandWhat: "ride", errandWhere: "Egypt" });
  const c = controls();
  const menus = fields(visit(() => CourtSection({ c })), "select");
  const i = menus.findIndex((e) => e.props.value === "ride");
  expect(i).toBeGreaterThanOrEqual(0);
  change(menus[i + 1], "tuwanuwa");
  change(menus[i], "spy");
  expect(controls().f).toMatchObject({ errandWhat: "spy", errandWhere: "Egypt" });
  controls().set({ errandWhat: "ride" });
  const back = controls();
  expect(fields(visit(() => CourtSection({ c: back })), "select")[i + 1].props.value).toBe("tuwanuwa");
});

test("The season brief keeps its place only for the same seat's continuous request", () => {
  const brief = () => find(visit(), SeasonBrief).key;
  const both = [orders("Hatti"), orders("Arwad", 2, 2)];
  update(both);
  const first = brief();
  controls().set({ grainAmount: "3" });
  update(both);
  expect(brief()).toBe(first);
  s.setViewAs("Arwad");
  const second = brief();
  expect.soft(second).not.toBe(first);
  s.setViewAs("Hatti");
  expect(brief()).toBe(first);
  update([orders("Hatti", 2, 3)]);
  expect(brief()).not.toBe(first);
});

function orderRow(section: typeof TreasurySection, label: string) {
  const c = controls();
  const tree = visit(() => section({ c }));
  const row = tree.find((e) => e.type === "div" && (e.props as { className?: string }).className === "row" &&
    elements(e).some((x) => (x.type === "option" || x.type === "button") && (x.props as { children: string }).children === label));
  if (!row) throw new Error("No order row for " + label);
  const children = elements(row);
  const button = children.find((e) => e.type === "button") as ReactElement<{ disabled?: boolean; onClick: () => void }>;
  return {
    menus: fields(children, "select"), inputs: fields(children, "input"),
    disabled: button.props.disabled,
    click: () => { if (!button.props.disabled) button.props.onClick(); },
  };
}

test("Changing the people order keeps a valid place but clears one missing from the new menu", () => {
  const view = newSeatView({
    power: "Hatti", turn: 2, sieges: [newSiegeView({ province: "nesa" })],
    provinces: ["nesa", "hattusa"].map((province) => newProvinceEconomyView({ province, loose: 30 })),
  });
  update([{ ...orders("Hatti"), orders: serialize(SeatViewSchema, view) }]);
  const people = () => orderRow(TreasurySection, "Settle the loose men");
  change(people().menus[1], "hattusa");
  change(people().menus[0], "expel");
  change(people().inputs[0], "5");
  s.showTurn(0);
  s.showTurn(null);
  expect.soft(people().menus[1].props.value).toBe("");
  expect.soft(people().disabled).toBe(true);
  people().click();
  expect.soft(controls().draft.other).toEqual([]);
  change(people().menus[0], "welcome");
  change(people().menus[1], "nesa");
  change(people().menus[0], "expel");
  expect(people().menus[1].props.value).toBe("nesa");
  expect(people().inputs[0].props.value).toBe("5");
  people().click();
  expect(controls().draft.other).toEqual([expel("nesa", 5)]);
});

test("A governor from his seat remains eligible only next to a holding, unlike a court appointee", () => {
  const view = newSeatView({
    power: "Hatti", turn: 2, courtAt: "hattusa",
    governors: [newGovernorView({ province: "hattusa", seat: "hattusa", character: "governor" })],
    court: [newCharacterView({ id: "ready", ready: true })],
  });
  for (const id of ["hattusa", "nesa", "ugarit"]) view.owner.set(id, "Hatti");
  update([{ ...orders("Hatti"), orders: serialize(SeatViewSchema, view) }]);
  const governorship = () => orderRow(CommandSection, "Grant the governorship");
  change(governorship().menus[1], "governor");
  change(governorship().menus[0], "nesa");
  expect(governorship().menus[1].props.value).toBe("governor");
  change(governorship().menus[0], "ugarit");
  expect.soft(governorship().menus[1].props.value).toBe("");
  expect.soft(governorship().disabled).toBe(true);
  governorship().click();
  expect.soft(controls().draft.other).toEqual([]);
  change(governorship().menus[1], "ready");
  change(governorship().menus[0], "nesa");
  change(governorship().menus[0], "ugarit");
  governorship().click();
  expect(controls().draft.other).toEqual([govern("ugarit", "ready", 1)]);
});

function recipientMenus(fallen: Power[], heldAt: Power | null = null) {
  const view = newSeatView({
    power: "Arwad", turn: 2, fallen, heldAt, courtAt: "ugarit",
    units: [newUnitView({ province: "ugarit", power: "Arwad" })],
    court: ["envoy", "spy"].map((id) => newCharacterView({ id, name: id, ready: true })),
  });
  view.owner.set("ugarit", "Arwad");
  update([{ ...orders("Arwad"), orders: serialize(SeatViewSchema, view) }]);
  s.setViewAs("Arwad");
  return {
    cede: () => orderRow(TreasurySection, "Cede a province…"),
    gift: () => orderRow(TreasurySection, "Give troops…"),
    spy: () => orderRow(CourtSection, "Send a spy…"),
  };
}

test.each([
  { fallen: [] as Power[], envoy: "Hatti", gift: "Egypt" },
  { fallen: ["Hatti", "Egypt"] as Power[], envoy: "Babylonia", gift: "Babylonia" },
])("Orders go to the court shown when these powers have fallen: $fallen", ({ fallen, envoy, gift }) => {
  const menu = recipientMenus(fallen);
  change(fields(envoyForm(), "select")[0], "envoy");
  change(fields(envoyForm(), "textarea")[0], "Dawn");
  expect.soft(fields(envoyForm(), "select")[1].props.value).toBe(envoy);
  controls().addDispatch();
  change(menu.spy().menus[0], "spy");
  expect.soft(menu.spy().menus[1].props.value).toBe(envoy);
  menu.spy().click();
  change(menu.cede().menus[0], "ugarit");
  expect.soft(menu.cede().menus[1].props.value).toBe(gift);
  menu.cede().click();
  change(menu.gift().menus[0], "ugarit");
  expect.soft(menu.gift().menus[1].props.value).toBe(gift);
  menu.gift().click();
  expect(controls().draft.other).toMatchObject([
    { type: "dispatch", to: envoy }, { type: "spy", court: envoy }, { type: "cede", to: gift }, { type: "giftUnit", to: gift },
  ]);
});

test("With no other court, only a visible province can receive the spy", () => {
  const menu = recipientMenus(AllPowers.filter((p) => p !== "Arwad"));
  change(menu.cede().menus[0], "ugarit");
  change(menu.gift().menus[0], "ugarit");
  expect.soft(menu.cede().disabled).toBe(true);
  expect.soft(menu.gift().disabled).toBe(true);
  const choice = fields(envoyForm(), "select")[0].props as { disabled?: boolean };
  expect.soft(choice.disabled).toBe(true);
  change(menu.spy().menus[0], "spy");
  const place = fields(elements(menu.spy().menus[1]), "option")[0].props.value!;
  expect.soft(menu.spy().menus[1].props.value).toBe(place);
  menu.spy().click();
  expect(controls().draft.other).toMatchObject([{ type: "spy", court: null, province: place.slice(1) }]);
});

test("A captive's letter defaults to a visible court other than his captor", () => {
  recipientMenus([], "Egypt");
  const write = () => orderRow(CourtSection, "Write to");
  controls().set({ writeText: "Dawn" });
  expect.soft(write().menus[0].props.value).toBe("Hatti");
  write().click();
  expect(controls().draft.other).toEqual([writeLetter("Hatti", "Dawn")]);
});

const numberFields = (tree: ReactElement[]) => fields(tree, "input").filter((x) => x.props.type === "number");

test.each([
  { typed: ["12", "57", "13"], shown: [12, 57, 13] },
  { typed: ["10", "5", "-3"], shown: [10, 10, 0] },
  { typed: ["-8", "110", "0"], shown: [0, 100, 0] },
  { typed: ["", "", ""], shown: [0, 10, 0] },
])("Envoy amounts $typed agree with the dispatch after leaving the form", ({ typed, shown }) => {
  unfinished();
  controls().set({ envoy: "first", letter: "Dawn", seal: true });
  const amounts = numberFields(envoyForm());
  typed.forEach((value, i) => change(amounts[i], value));
  const visible = numberFields(envoyForm()).map((x) => x.props.value);
  expect.soft(visible).toEqual(shown);
  const c = controls();
  expect(c.draft.other).toEqual([]);
  c.addDispatch();
  expect(c.draft.other).toMatchObject([{ gold: visible[0], purityPercent: visible[1], authority: { maxGold: visible[2] } }]);
});

test.each([
  { typed: ["23", "45"], shown: [23, 45] },
  { typed: ["0", "110"], shown: [1, 100] },
  { typed: ["-3", "-3"], shown: [1, 0] },
  { typed: ["", ""], shown: [1, 0] },
])("Standing answer amounts $typed agree with the added answer after leaving the form", ({ typed, shown }) => {
  unfinished();
  const standing = () => {
    const c = controls();
    return visit(() => StandingAnswersPanel(c));
  };
  change(fields(standing(), "select")[1], "Gold");
  const amounts = numberFields(standing());
  typed.forEach((value, i) => change(amounts[i], value));
  const visible = numberFields(standing()).map((x) => x.props.value);
  expect.soft(visible).toEqual(shown);
  expect(controls().draft.answers).toEqual([]);
  answer(standing());
  expect(controls().draft.answers).toMatchObject([{ minGold: visible[0], goldBack: visible[1] }]);
});
