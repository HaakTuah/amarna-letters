/** The log keeps each attempt and the seats' records once across replay, continuation and another save. */
import { expect, test } from "vitest";
import { GameStateSchema, hash, newGame, newTurnSubmission, type GameConfig } from "@amarna/engine";
import { Everything, GameLog, GameRunner, ScriptMind, TemplateNarrator, exportJsonl, newAudit, newKingShadow, newModelCall, newShadowDecision, realNames } from "@amarna/game";
import { LlmLeaderSeat } from "@amarna/llm";
import { Replying } from "./sleep-support.ts";
import { IdleSeat, scriptSeats, seasons } from "./small-world.ts";

const seats = (notes = "") => {
  const seats = scriptSeats(7, []);
  seats.set("Egypt", Object.assign(new IdleSeat(), { label: "Human" }));
  seats.set("Hatti", Object.assign(new IdleSeat(), { mindPages: () => ({ notes }) }));
  return seats;
};

async function saved() {
  const r = new GameRunner(newGame(7, seasons(4)), seats("Hold the pass."), new ScriptMind(), new TemplateNarrator());
  await r.playTurn();
  const key = "t1/orders/Hatti";
  r.log.addCall(newModelCall({ key, turn: 1, prompt: "Hold the pass.", costUsd: 0.25, error: "timed out" }));
  r.log.addCall(newModelCall({ key, turn: 1, attempt: 2, costUsd: 0.5 }));
  r.log.addCall(newModelCall({ key: "t1/plan/Hatti", turn: 1, unpriced: true }));
  r.log.addKingShadow(newKingShadow({ key, turn: 1, power: "Hatti" }));
  r.log.addShadow(newShadowDecision({ key: "t1/mind/c3", turn: 1, known: ["Hold the pass."] }));
  r.log.addAudit(newAudit({ key, turn: 1, kind: "orders", mattered: 0.5 }));
  return GameLog.fromJsonl(r.log.toJsonl());
}

const resume = (log: GameLog) => GameRunner.resume(log, seats(), new ScriptMind(), new TemplateNarrator());

test("A continued log preserves attempts, cost and out-of-play records without replaying them as new decisions", async () => {
  const log = await saved();
  const r = resume(log);
  await r.playTurn();
  expect(r.log.minds.pages).toEqual(log.minds.pages);
  expect(r.log.calls).toEqual(log.calls);
  expect(r.log.costUnknown).toBe(true);
  expect(r.log.totalCost).toBe(0.75);
  await r.playTurn();
  r.log.addCall(newModelCall({ key: "t2/orders/Hatti", turn: 2, costUsd: 1 }));
  expect(log.calls).toHaveLength(3);
  const again = GameLog.fromJsonl(r.log.toJsonl());
  for (const next of [GameRunner.forReplay(again), resume(again)]) {
    await next.playTurn();
    await next.playTurn();
    expect(hash(GameStateSchema, next.state)).toBe(hash(GameStateSchema, r.state));
    expect(next.log.decisions).toEqual(again.decisions);
    expect(next.log.calls).toEqual(r.log.calls);
    expect(next.log.totalCost).toBe(1.75);
    expect(next.log.shadows).toEqual(log.shadows);
    expect(next.log.kingShadows).toEqual(log.kingShadows);
    expect(next.log.audits).toEqual(log.audits);
    expect(next.log.minds.pages).toEqual(again.minds.pages);
  }
});

test("A continued game's export still obeys the table's filters, and an omitted history stays omitted", async () => {
  const r = resume(await saved());
  await r.playTurn();
  const blanked = exportJsonl(r.log, { ...Everything, humanWords: false }, realNames(r.state));
  expect(blanked).not.toContain("Hold the pass.");
  expect(GameLog.fromJsonl(blanked).totalCost).toBe(0.75);
  const partial = GameLog.fromJsonl(exportJsonl(r.log, { ...Everything, calls: false, shadows: false, audits: false }));
  const replay = GameRunner.forReplay(partial);
  await replay.playTurn();
  expect(hash(GameStateSchema, replay.state)).toBe(hash(GameStateSchema, r.state));
  expect([replay.log.calls, replay.log.shadows, replay.log.kingShadows, replay.log.audits, replay.log.minds.pages]).toEqual([[], [], [], [], []]);
});

test("Saved charges are amounts, including zero, and invalid amounts fail cleanly", () => {
  const line = (amount: string) => `{"type":"call","costUsd":${amount}}`;
  expect(GameLog.fromJsonl(line("0")).totalCost).toBe(0);
  expect(GameLog.fromJsonl('{"type":"call","CostUsd":0.25}').totalCost).toBe(0.25);
  expect(GameLog.fromJsonl('{"type":"call"}').costUnknown).toBe(true);
  expect(() => GameLog.fromJsonl('{"type":"call","costUsd":0,"unpriced":"true"}')).toThrow();
  expect(() => GameLog.fromJsonl([line("1e308"), line("1e308")].join("\n"))).toThrow();
  for (const amount of ["-0.01", "1e500", "null", '"0.1"', "[]", '"<a>"', '"../x"', JSON.stringify("x".repeat(4096))]) {
    expect(() => GameLog.fromJsonl(line(amount))).toThrow();
  }
});

test("Only failure kinds are kept when carrying older attempts into a new save", async () => {
  const source = await saved();
  const old = "a message from an earlier provider";
  source.calls[0].error = source.shadows[0].error = source.kingShadows[0].error = old;
  const before = source.toJsonl();
  const back = resume(source).log;
  expect([back.calls[0].error, back.shadows[0].error, back.kingShadows[0].error]).toEqual(["failed", "failed", "failed"]);
  expect(source.toJsonl()).toBe(before);
});

test("A seat completing an interrupted season keeps its new pages beside the earlier ones", async () => {
  const first = resume(await saved());
  await first.playTurn();
  await first.playTurn();
  const key = "t2/orders/Hatti";
  const lines = first.log.toJsonl().trim().split("\n").filter((line) => {
    const row = JSON.parse(line);
    return row.key !== key && !(row.type === "mind" && row.turn === 2);
  });
  const source = GameLog.fromJsonl(lines.join("\n"));
  const before = source.toJsonl();
  const r = GameRunner.resume(source, seats("Guard the river."), new ScriptMind(), new TemplateNarrator());
  await r.playTurn();
  expect(r.log.minds.pages).toEqual(source.minds.pages);
  await r.playTurn();
  expect(r.log.has(key)).toBe(true);
  expect(r.log.minds.at("Hatti", 2)).toEqual([{ turn: 2, who: "Hatti", page: "notes", text: "Guard the river." }]);
  expect(source.toJsonl()).toBe(before);
  const next = resume(GameLog.fromJsonl(r.log.toJsonl()));
  await next.playTurn();
  await next.playTurn();
  expect(next.log.minds.pages).toEqual(r.log.minds.pages);
});

test("Concurrent orders keep their saved order and authors when the seats finish in a different order on replay", async () => {
  const lines = (await saved()).toJsonl().trim().split("\n");
  const a = lines.findIndex((line) => line.startsWith('{"type":"decision","key":"t1/orders/Egypt"'));
  const b = lines.findIndex((line) => line.startsWith('{"type":"decision","key":"t1/orders/Hatti"'));
  expect(Math.min(a, b)).toBeGreaterThanOrEqual(0);
  [lines[a], lines[b]] = [lines[b], lines[a]];
  const source = GameLog.fromJsonl(lines.join("\n"));
  const before = source.toJsonl();
  for (const game of [GameRunner.forReplay(source), resume(source)]) {
    await game.playTurn();
    expect(GameLog.fromJsonl(game.log.toJsonl()).decisions).toEqual(source.decisions);
  }
  expect(source.toJsonl()).toBe(before);
});

/** Compare the same journal uninterrupted and after continuing the saved first season. */
type Update = "thought" | "edit" | "clear";

function table(config: GameConfig, update: Update) {
  const seats = scriptSeats(7, []);
  const answers = new Replying((turn) => JSON.stringify(turn === 1 ? {
    notes: "Hold the pass.",
    summary: "The northern road is open.",
    ledger: [{ court: "Egypt", entry: "One gift." }, { court: "Mitanni", entry: "No reply yet." }],
  } : {
    notes: update === "clear" ? "" : "Send a messenger.",
    summary: "",
    ledger: [{ court: "Egypt", entry: update === "clear" ? "" : "Two gifts." }],
  }));
  const seat = new LlmLeaderSeat("Hatti", answers, "offline", "medium", false, config);
  const orders = seat.decide.bind(seat);
  seat.decide = async (view, signal) => {
    if (view.turn === 1) seat.journal.setPlan(1, "Stay above the river.");
    // Same visible journal state as a light-alert reply. A thought writes no notes, summary, plan or ledger.
    if (view.turn === 2 && update === "thought") {
      seat.journal.thought(view.turn, "The river is low.");
      return newTurnSubmission({ fromFallback: true });
    }
    return orders(view, signal);
  };
  seats.set("Hatti", seat);
  return { seats, answers };
}

const pages = (log: GameLog, turn: number) =>
  Object.fromEntries(log.minds.at("Hatti", turn).map((p) => [p.page, p.text]));

const opening = {
  notes: "Hold the pass.",
  summary: "The northern road is open.",
  plan: "Stay above the river.",
  "ledger:Egypt": "One gift.",
  "ledger:Mitanni": "No reply yet.",
};

async function pair(update: Update) {
  const config = seasons(5, { sleepingSeats: false });
  const original = new GameRunner(newGame(7, config), table(config, update).seats, new ScriptMind(), new TemplateNarrator());
  await original.playTurn();
  expect(pages(original.log, 1)).toEqual(opening);
  const saved = GameLog.fromJsonl(original.log.toJsonl());
  const before = saved.toJsonl();
  const live = table(config, update);
  const resumed = GameRunner.resume(saved, live.seats, new ScriptMind(), new TemplateNarrator());
  await resumed.playTurn();
  expect(live.answers.specs).toHaveLength(0);
  await original.playTurn();
  await resumed.playTurn();
  expect(saved.toJsonl()).toBe(before);
  return { original: original.log, resumed: GameLog.fromJsonl(resumed.log.toJsonl()), answers: live.answers };
}

test("A thought alone leaves every earlier journal page standing", async () => {
  const { original, resumed, answers } = await pair("thought");
  expect(answers.specs).toHaveLength(0);
  expect(pages(original, 2)).toEqual(opening);
  expect(pages(resumed, 2)).toEqual(opening);
  expect(GameLog.fromJsonl(exportJsonl(resumed, { ...Everything, calls: false })).minds.pages).toEqual([]);
  expect(resumed.minds.pages).toEqual(original.minds.pages);
});

test("Editing the notes and one ledger entry leaves the plan, summary and other court unchanged", async () => {
  const { original, resumed, answers } = await pair("edit");
  expect(answers.specs).toHaveLength(1);
  expect(answers.specs[0].user).not.toContain(opening.plan);
  expect(answers.specs[0].user).not.toContain(opening["ledger:Mitanni"]);
  expect(pages(original, 2)).toEqual({ ...opening, notes: "Send a messenger.", "ledger:Egypt": "Two gifts." });
  expect(pages(resumed, 2)).toEqual(pages(original, 2));
  expect(resumed.minds.pages).toEqual(original.minds.pages);
});

test("A deliberate clear still removes the notes and the selected ledger entry", async () => {
  const { original, resumed } = await pair("clear");
  for (const log of [original, resumed]) {
    expect(pages(log, 2)).not.toHaveProperty("notes");
    expect(pages(log, 2)).not.toHaveProperty("ledger:Egypt");
  }
});

test("Clearing one court does not silently remove another court's entry", async () => {
  const { original, resumed } = await pair("clear");
  expect(pages(original, 2)).toEqual({
    summary: opening.summary,
    plan: opening.plan,
    "ledger:Mitanni": opening["ledger:Mitanni"],
  });
  expect(pages(resumed, 2)).toEqual(pages(original, 2));
});
