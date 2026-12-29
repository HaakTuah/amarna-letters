// A court's actual words survive saving, replay and Continue, with a distinct version when templates change.
import { expect, test } from "vitest";
import {
  GameStateSchema, HostReplySchema, clause, dispatch, first, hash, newGame, newHostReply, newTurnSubmission, type HostReply,
} from "@amarna/engine";
import { GameLog, GameRunner, ScriptMind, TemplateNarrator } from "@amarna/game";
import { Host } from "./audience-support.ts";
import { scriptSeats, seasons, smallSeats } from "./small-world.ts";

test.each([96, 97, 98, 99, 100, 101])("Earlier rules version %i is refused for replay and Continue", (version) => {
  const saved = new GameLog();
  saved.header.version = version;
  const log = GameLog.fromJsonl(saved.toJsonl());
  expect(() => GameRunner.forReplay(log)).toThrow("an earlier version of the rules");
  expect(() => GameRunner.resume(log, scriptSeats(1, []), new ScriptMind(), new TemplateNarrator())).toThrow("an earlier version of the rules");
});

test.each(["structured", "full"] as const)("An answer in %s press keeps the same terms and speech on replay", async (pressMode) => {
  const state = newGame(5, seasons(6, { catastropheChance: 0, pressMode }));
  const envoy = first(state.characters, (c) => c.employer === "Egypt");
  const terms = [clause("tribute", { amount: 20 }), clause("askProtect")];
  const reply = [clause("counter", { answers: "tribute", amount: 60 }), clause("accept", { answers: "askProtect" })];
  const host = new Host(() => newHostReply({ clauses: reply, speech: "My own words.", end: true }));
  const seats = smallSeats(() => host, ["Alashiya"]);
  seats.set("Egypt", {
    label: "Sender",
    decide: async (v) => newTurnSubmission({ orders: v.turn === 1 ? [dispatch(envoy.id, "Alashiya", "", { clauses: terms })] : [] }),
    hostAudience: async () => newHostReply({ end: true }),
  });
  const runner = new GameRunner(state, seats, new ScriptMind(), new TemplateNarrator());
  await runner.prepare();
  for (let i = 0; i < 5 && host.views.length === 0; i++) await runner.playTurn();
  expect(host.views[0].clauses).toEqual(expect.arrayContaining(terms));
  const speech = pressMode === "structured"
    ? "I propose instead that you send me 60 shekels of gold each year as tribute. I accept your plea for my protection."
    : "My own words.";
  const exchange = state.trails.find((t) => t.envoyId === envoy.id)!.exchanges[0];
  expect(exchange).toMatchObject({ host: speech, clauses: reply });
  const log = GameLog.fromJsonl(runner.log.toJsonl());
  expect(log.header.version).toBe(102);
  const key = log.decisions.find((d) => d.key.endsWith("/host/1"))!.key;
  expect(log.tryGet<HostReply>(key, HostReplySchema)).toMatchObject({ clauses: reply, sealProposal: false, counter: null });
  for (const saved of [GameRunner.forReplay(log), GameRunner.resume(log, seats, new ScriptMind(), new TemplateNarrator())]) {
    await saved.prepare();
    while (saved.state.turn < state.turn) await saved.playTurn();
    expect(hash(GameStateSchema, saved.state)).toBe(hash(GameStateSchema, state));
    expect(saved.log.tryGet<HostReply>(key, HostReplySchema)).toEqual(log.tryGet(key, HostReplySchema));
  }
});
