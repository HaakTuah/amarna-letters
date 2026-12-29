// #1079: looking back or leaving Play must neither lose the draft nor give it to another seat or question.
import {
  AudienceViewSchema, HostReplySchema, SeatViewSchema, TurnSubmissionSchema, WorldMap, clause, deserialize, hold, move, newAudienceView,
  newGameState, newSeatView, newTabletView, newUnitView, sell, serialize, support, type HostReply, type Power, type TurnSubmission,
} from "@amarna/engine";
import { createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { ClauseEditor } from "../src/components/ClauseEditor.tsx";
import { GameMap } from "../src/components/GameMap.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { TroopsSection } from "../src/components/orders/TroopsSection.tsx";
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
  find(now, SealBar).props.submit(false);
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
