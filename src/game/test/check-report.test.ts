// Each background inquiry owns all its narrator attempts, even with the same subject and findings (#1105).
import { expect, test } from "vitest";
import { Dict, MindReplySchema, TurnEngine, check, inboxOf, newCharacter, newGameState, newTreasury } from "@amarna/engine";
import { GameLog, GameRunner, ScriptMind, exportJsonl } from "@amarna/game";
import { AnthropicProvider, LlmNarrator, ModelClient, PriceTable, SimulatedApi } from "@amarna/llm";
import { TestClock } from "./stand-in-service.ts";

test.each([
  { subjects: ["c1"], retry: false },
  { subjects: ["c1", "c2"], retry: false },
  { subjects: ["c1", "c1"], retry: false },
  { subjects: ["c1", "c1"], retry: true },
])("Inquiries into $subjects keep their calls after save and export (retry $retry)", async ({ subjects, retry }) => {
  const characters = [...new Set(subjects)].map((id) => newCharacter({ id, name: id === "c1" ? "Karu" : "Mara" }));
  const state = newGameState({ characters });
  state.treasuries.set("Egypt", newTreasury({ gold: 30 }));
  new TurnEngine(state).resolveCourt(subjects.map((id, i) => ["Egypt", check(id, 10 * (i + 1))]));
  expect(state.treasuries.get("Egypt").gold).toBe(subjects.length === 1 ? 20 : 0);
  state.turn++;
  const due = new TurnEngine(state);
  due.tasksDue();

  const log = new GameLog();
  const api = new SimulatedApi();
  api.override = () => retry && api.requests.length === 1 ? "?" : '{"report":"Nothing of note."}';
  const client = new ModelClient(new AnthropicProvider(api), (call) => log.addCall(call), new PriceTable(), new TestClock());
  const runner = new GameRunner(state, new Dict(), new ScriptMind(), new LlmNarrator(client), { log });
  await runner["fulfil"](due, state.turn);

  expect(due.mindRequests.map((r) => r.characterId)).toEqual(subjects);
  expect(inboxOf(state, "Egypt").filter((n) => n.kind === "CheckResult").map((n) => n.subject)).toEqual(subjects);
  expect(new Set(log.calls.filter((c) => c.attempt === 1).map((c) => c.prompt)).size).toBe(characters.length);
  for (const saved of [GameLog.fromJsonl(log.toJsonl()), GameLog.fromJsonl(exportJsonl(log))]) {
    expect(saved.calls).toHaveLength(subjects.length + Number(retry));
    expect(new Set(saved.calls.map((c) => c.key)).size).toBe(subjects.length);
    for (const call of saved.calls) {
      expect(call.role).toBe("narrator:check");
      expect(call.key.split("/").at(-1)).toBe("Egypt");
    }
    for (const [i, req] of due.mindRequests.entries()) {
      expect(saved.tryGet(`t${state.turn}/mind/${req.id}`, MindReplySchema)).toMatchObject({ text: "Nothing of note." });
      const calls = saved.calls.filter((c) => c.key === `t${state.turn}/check/${req.characterId}/${req.id}/Egypt`);
      expect(calls.map((c) => c.attempt)).toEqual(retry && i === 0 ? [1, 2] : [1]);
      for (const c of calls) expect(c.costUsd).toBeGreaterThan(0);
    }
  }
});
