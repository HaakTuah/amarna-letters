/** A paid order must survive an unaffordable out-of-play audit, even after the next reload. */
import { afterEach, expect, test, vi } from "vitest";
import { B, newAudienceView, newCharacterView, newGameConfig, newSeatView } from "@amarna/engine";
import { GameLog, newModelCall } from "@amarna/game";
import { AnthropicProvider, Ladder, LlmLeaderSeat, ModelClient, ModelIds, SimulatedApi, Spending, UnsentCallError } from "@amarna/llm";
import { SessionBudget } from "../src/session/budget.ts";
import { SessionCore } from "../src/session/core.ts";
import { newSettings } from "../src/session/settings.ts";
import { saveLog } from "../src/session/storage.ts";

type ModelLibrary = typeof import("@amarna/llm");

vi.mock("@amarna/llm", async (load) => {
  const llm = await load<ModelLibrary>();
  return { ...llm, providersFor: () => [new llm.AnthropicProvider(new llm.SimulatedApi())] };
});
vi.mock("../src/session/storage.ts", () => ({ saveLog: vi.fn(async () => true), savedBatches: {} }));
afterEach(() => vi.restoreAllMocks());

const order = "t1/orders/Egypt";
const table = { savedHere: true, providers: [], prices: {}, pauseFallbackShare: 0.5 };

function saved() {
  const text = vi.mocked(saveLog).mock.lastCall?.[2];
  if (!text) throw new Error("No game was saved.");
  return GameLog.fromJsonl(text);
}

async function recover(log: GameLog, budgetUsd: number) {
  vi.mocked(saveLog).mockClear();
  const session = new SessionCore(() => {});
  await session.load(log.toJsonl(), true, {}, { ...table, budgetUsd }, "interrupted");
  // A successful load can be saved explicitly. A stopped load already saved the interrupted record.
  await session.save();
  return saved();
}

test.each([0, 1])("The table buys Egypt's order only once across a raise (audit share %i)", async (auditShare) => {
  const settings = newSettings();
  settings.leaders.Egypt = "Sonnet";
  Object.assign(settings, { seed: 7, capMin: 1, capMax: 1, budgetUsd: 0.75, plays: "small", small: "Haiku", pace: "off", auditShare });
  vi.mocked(saveLog).mockClear();
  await new SessionCore(() => {}).start(settings, {});
  const opening = saved();
  // Stopped just after the season marker. The stand-in's valid Haiku order costs $0.0003.
  opening.record("t1/season", B, true);
  opening.addCall(newModelCall({ key: "setup/entry", costUsd: 0.7499 }));
  const sent = vi.spyOn(AnthropicProvider.prototype, "send");
  const first = await recover(opening, 0.75);
  expect(sent.mock.calls.map(([spec]) => spec.key)).toEqual([order]);
  expect(first.calls.slice(1).map((c) => [c.key, c.model, c.error])).toEqual([[order, ModelIds.Haiku, null]]);
  expect(first.totalCost).toBeGreaterThanOrEqual(0.75);
  expect(first.audits).toHaveLength(0);

  sent.mockClear();
  const raised = await recover(first, 5);
  const bills = (log: GameLog) => log.calls.filter((c) => c.key === order && c.costUsd > 0).length;
  expect({
    firstAuthor: first.authorOf(order)?.kind,
    paidOrders: bills(raised),
    repeatedRequests: sent.mock.calls.filter(([spec]) => spec.key === order).length,
    finalAuthor: raised.authorOf(order)?.kind,
  }).toEqual({ firstAuthor: "model", paidOrders: 1, repeatedRequests: 0, finalAuthor: "model" });
});

function court(prior: number) {
  const settings = newSettings();
  settings.leaders.Egypt = "Sonnet";
  settings.auditShare = 1;
  const budget = new SessionBudget(settings, { ...table, budgetUsd: 0.75 }, new GameLog());
  const { log } = budget;
  log.addCall(newModelCall({ key: "setup/entry", costUsd: prior }));
  const api = new SimulatedApi();
  const client = new ModelClient(budget.guard(new AnthropicProvider(api)), (call) => log.addCall(call));
  const config = newGameConfig();
  const spending = new Spending(budget.choices.spending, config, 7, () => log.totalCost);
  const ladder = new Ladder(client, spending, client.prices, { route: (key, r) => log.route(key, r), audit: (a) => log.addAudit(a) });
  const seat = new LlmLeaderSeat("Egypt", client, ModelIds.Sonnet, "medium", false, config, null, null, { ladder, small: ModelIds.Haiku, plays: "small", planning: null });
  const envoy = newCharacterView({ id: "c1", name: "Mane" });
  const view = newAudienceView({ audienceId: "a1", from: "Hatti", host: "Egypt", turn: 1, round: 1, maxRounds: 2, envoy });
  const play = (signal?: AbortSignal) => seat.holdCourt([view], newSeatView({ power: "Egypt", turn: 1 }), signal);
  return { api, log, play };
}

test.each([
  { prior: 0.7499, malformed: false, attempts: [], audits: 0 },
  { prior: 0.749, malformed: true, attempts: [1], audits: 0 },
  { prior: 0.5, malformed: true, attempts: [1, 2], audits: 0 },
  { prior: 0.5, malformed: false, attempts: [1], audits: 1 },
])("A routine court keeps its reply and only bills sent audits (prior $prior, malformed $malformed)", async ({ prior, malformed, attempts, audits }) => {
  const { api, log, play } = court(prior);
  if (malformed) api.override = (body) => body.model === ModelIds.Sonnet ? "?" : null;
  const [answer] = await play();
  expect(answer?.speech).toBeTruthy();
  expect(api.requests).toHaveLength(1 + attempts.length);
  const [routine, ...sent] = log.calls.slice(1);
  expect(routine.key).toBe("t1/court/Egypt/1/routine");
  expect(sent.map((c) => [c.key, c.attempt, !!c.error])).toEqual(attempts.map((n) => ["t1/court/Egypt/1/audit", n, malformed]));
  expect(log.calls.every((c) => c.costUsd > 0)).toBe(true);
  expect(log.audits).toHaveLength(audits);
});

test("The required court call still waits when no balance remains", async () => {
  const { api, log, play } = court(0.75);
  await expect(play()).rejects.toBeInstanceOf(UnsentCallError);
  expect(api.requests).toHaveLength(0);
  expect(log.calls).toHaveLength(1);
});

test.each(["before dispatch", "at the provider"])("Cancelling a court audit still stops play %s", async (when) => {
  const { api, play } = court(0.5);
  const stop = new AbortController();
  api.override = (body) => {
    if (when === "before dispatch") stop.abort();
    if (body.model === ModelIds.Sonnet) throw Object.assign(new Error("Cancelled"), { name: "AbortError" });
    return null;
  };
  await expect(play(stop.signal)).rejects.toMatchObject({ name: "AbortError" });
  expect(api.requests).toHaveLength(when === "before dispatch" ? 1 : 2);
});
