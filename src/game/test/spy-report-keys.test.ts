// One spy's reports may reach court together. Each needs its own call, shadow and audit (#1102).
import { expect, test } from "vitest";
import { GameStateSchema, MindReplySchema, TurnEngine, char, clone, newCharacter, newGameState, newJourney, newSpyReport, type MindReply } from "@amarna/engine";
import { GameLog, newAuthorship, newMindContext } from "@amarna/game";
import { AnthropicProvider, Ladder, LlmCharacterMind, ModelClient, ModelIds, SimulatedApi, Spending, newSpendingSettings } from "@amarna/llm";
import { str } from "../../engine/test/support.ts";
import { TestClock } from "./stand-in-service.ts";

const sightings = ["The granary opened.", "The army departed."];
async function reports(...spies: string[]): Promise<GameLog> {
  const state = newGameState({ turn: 3, characters: [...new Set(spies)].map((id) => newCharacter({ id, at: "Egypt", employer: "Egypt", status: "Employed" })) });
  state.idCounters.set("r", 8); // r9 arrives before r10, but sorts after it in saved audits.
  spies.forEach((characterId, i) => {
    const report = newSpyReport({ spyId: characterId, court: "Hatti", observedTurn: i + 1, observations: [sightings[i]] });
    state.journeys.unshift(newJourney({ id: `j${i + 1}`, kind: "SpyReport", from: "Hatti", to: "Egypt", departTurn: i + 1, arriveTurn: 3, characterId, report }));
  });
  const engine = new TurnEngine(clone(GameStateSchema, state));
  engine.arrivals();

  const log = new GameLog();
  const api = new SimulatedApi();
  api.override = (body) => {
    const report = sightings.find((text) => str(body, "messages", 0, "content").includes(text));
    return JSON.stringify(body.model === ModelIds.Haiku ? { report, pass_up: "", ask_counsel: "" } : { report: "Audit only." });
  };
  const client = new ModelClient(new AnthropicProvider(api), (c) => log.addCall(c), undefined, new TestClock());
  const spending = new Spending(newSpendingSettings({ auditShare: 1 }), state.config, state.seed, () => 0);
  const ladder = new Ladder(client, spending, client.prices, { route: (key, r) => log.route(key, r), audit: (a) => log.addAudit(a) });
  const mind = new LlmCharacterMind(client, ModelIds.Haiku, null, { ladder, up: ModelIds.Sonnet });
  mind.shadow = (s) => log.addShadow(s);
  await Promise.all(engine.mindRequests.map(async (request) => {
    const reply = await mind.write(newMindContext({ request, self: char(engine.s, request.characterId), turn: state.turn, seed: state.seed }));
    log.record(`t3/mind/${request.id}`, MindReplySchema, reply, newAuthorship({ kind: "model" }));
  }));
  return log;
}

test.each([{ spies: ["c5"] }, { spies: ["c5", "c6"] }, { spies: ["c5", "c5"] }])("Reports arriving together from $spies", async ({ spies }) => {
  const log = GameLog.fromJsonl((await reports(...spies)).toJsonl());
  const calls = log.calls.filter((c) => c.model === ModelIds.Haiku);
  expect(new Set(calls.map((c) => c.key)).size).toBe(spies.length);
  expect(log.calls.length).toBe(2 * spies.length);
  spies.forEach((spy, i) => {
    const id = `r${9 + i}`;
    const key = calls.find((c) => c.role === `spy:${spy}` && c.prompt.includes(sightings[i]))?.key;
    expect(key?.split("/").slice(0, 3)).toEqual(["t3", "spy", spy]);
    if (spies[0] === spies[1]) expect(key).toBe(`t3/spy/${spy}/${id}`);
    expect(log.calls.find((c) => c.model === ModelIds.Sonnet && c.prompt.includes(sightings[i]))?.key).toBe(`${key}/audit`);
    expect(log.audits.filter((a) => a.key === key)).toHaveLength(1);
    expect(log.shadows.find((s) => s.key === key)?.model?.text).toBe(sightings[i]);
    expect(log.authorOf(`t3/mind/${id}`)?.rung).toBe("small");
    expect(log.tryGet<MindReply>(`t3/mind/${id}`, MindReplySchema)?.text).toBe(sightings[i]);
  });
});

test("Older logs keep both records and both replay answers under repeated spy call keys", async () => {
  const log = await reports("c5", "c5");
  for (const row of [...log.calls, ...log.shadows, ...log.audits]) row.key = row.key.endsWith("/audit") ? "t3/spy/c5/audit" : "t3/spy/c5";
  const roundTrip = () => GameLog.fromJsonl(log.toJsonl());
  const saved = roundTrip();
  expect(saved.calls.map((c) => [c.key, c.output])).toEqual(log.calls.map((c) => [c.key, c.output]));
  expect(saved.shadows).toEqual(log.shadows);
  expect(saved.audits).toEqual(log.audits);
  expect(["r9", "r10"].map((id) => saved.tryGet<MindReply>(`t3/mind/${id}`, MindReplySchema)?.text)).toEqual(sightings);

  // Spy audits compare no fields. A synthetic score makes the order of the tied rows observable.
  log.audits[0] = { ...log.audits[0], differ: 1, mattered: 0.2 };
  expect(roundTrip().audits.map((a) => a.differ)).toEqual([1, 0]);
  log.audits.reverse();
  expect(roundTrip().audits.map((a) => a.differ)).toEqual([0, 1]);
});
