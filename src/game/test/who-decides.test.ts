import { describe, test } from "vitest";
import {
  AllPowers,
  B,
  Dict,
  GameStateSchema,
  GreatKings,
  MindReplySchema,
  TurnEngine,
  Views,
  cmpStr,
  hash,
  newExchange,
  newGame,
  newGameConfig,
  newHomeCargo,
  newId,
  newJourney,
  newMessageTrail,
  newSpyReport,
  notify,
  type GameState,
  type MindReply,
  type Power,
} from "@amarna/engine";
import { GameLog, GameRunner, newAudit, newLogHeader, type ISeat } from "@amarna/game";
import {
  CostEstimate,
  Ladder,
  ModelIds,
  Presets,
  PriceTable,
  SeatChoices,
  SimulatedApi,
  Spending,
  buildSeats,
  choicesFromHeader,
  expectedSeasonsLeft,
  leaderRules,
  newSpendingSettings,
  ordersStakes,
  planRules,
  providersFor,
  startProblem,
  type CallSpec,
  type JsonAsker,
  type JsonObject,
  type Rung,
} from "@amarna/llm";
import { z } from "zod";
import { Assert, at, smallWorld, str } from "../../engine/test/support.ts";
import { IdleSeat, Near } from "./small-world.ts";

const has = (o: unknown, k: string): boolean => typeof o === "object" && o !== null && k in o;
const props = (body: JsonObject): JsonObject => (at(body, "tools", 0, "input_schema", "properties") as JsonObject | undefined) ?? {};
const userOf = (body: JsonObject): string => str(body, "messages", 0, "content");

/**
 * A game whose kings are Sonnet (Hatti and Babylonia script, so envoys are on the road), with the table's other choices.
 * Courteous: the script kings' envoys bring words only, no tablet and no gold, so their audiences are routine. `only`
 * (the smallest game that tests the rule, 29 October 2026): just these powers are played, the rest idle and their kings
 * scripts that are never asked, so no model call is made for them.
 */
function build(
  f: (c: SeatChoices) => void = () => {},
  seed = 3,
  api = new SimulatedApi(),
  courteous = false,
  only: readonly Power[] = Near,
): [GameRunner, SimulatedApi, SeatChoices] {
  const c = new SeatChoices();
  const idle = (p: Power): boolean => !only.includes(p);
  for (const p of AllPowers) c.leaders.set(p, p === "Hatti" || p === "Babylonia" || idle(p) ? "Script" : "Sonnet");
  f(c);
  const state = newGame(seed, newGameConfig({ capMin: 12, capMax: 12, endMedian: 10000 }));
  let runner: GameRunner | null = null;
  const set = buildSeats(c, state, providersFor(c, api, {}), () => runner!.log);
  const seats = new Dict<Power, ISeat>(
    [...set.seats].map(([p, seat]) => [
      p,
      idle(p)
        ? new IdleSeat()
        : !courteous || c.leaders.get(p) !== "Script"
        ? seat
        : ({
            label: seat.label,
            decide: async (v, sg) => {
              const sub = await seat.decide(v, sg);
              for (const o of sub.orders)
                if (o.type === "dispatch") {
                  o.proposal = null;
                  o.gold = 0;
                  o.copies = null;
                }
              return sub;
            },
            hostAudience: (v, court, sg) => seat.hostAudience(v, court, sg),
          } as ISeat),
    ]),
  );
  runner = new GameRunner(state, seats, set.minds, set.narrator, { jobs: c.jobs });
  return [runner, api, c];
}

async function play(runner: GameRunner, seasons: number): Promise<void> {
  await runner.prepare();
  for (let i = 0; i < seasons && (await runner.playTurn()); i++) {}
}

/** A stand-in replier for the ladder alone: answers by model, and keeps what it was asked. */
class Asker implements JsonAsker {
  readonly asked: CallSpec[] = [];
  readonly answer: (spec: CallSpec) => JsonObject;
  constructor(answer: (spec: CallSpec) => JsonObject) {
    this.answer = answer;
  }
  askJson(spec: CallSpec): Promise<JsonObject> {
    this.asked.push(spec);
    return Promise.resolve(this.answer(spec));
  }
}

const spec = (): CallSpec => ({
  key: "t1/orders/Egypt",
  turn: 1,
  role: "leader:Egypt",
  model: ModelIds.Sonnet,
  sharedSystem: "rules ".repeat(2000),
  user: "situation ".repeat(800),
  schema: z.object({ choice: z.string() }),
  maxTokens: 4000,
});

function ladder(asker: Asker, settings = newSpendingSettings(), spent = () => 0): [Ladder, { routes: [string, Rung, string][]; audits: number }] {
  const seen = { routes: [] as [string, Rung, string][], audits: 0 };
  const l = new Ladder(asker, new Spending(settings, newGameConfig(), 7, spent), new PriceTable(), {
    route: (key, r) => seen.routes.push([key, r.rung, r.why]),
    audit: () => seen.audits++,
  });
  return [l, seen];
}

const climb = (small: string | null = ModelIds.Haiku, start: Rung = "small") => ({
  spec: spec(),
  small,
  large: ModelIds.Sonnet,
  start,
  scriptMay: true,
  stakes: { kind: "orders", moved: 0.3 },
  keys: ["t1/orders/Egypt"],
  differ: () => 1,
});

describe("Who decides (item 6c)", () => {
  test("With nothing set to spend by, a decision goes where it starts, and the log says which rung took it", async () => {
    const asker = new Asker(() => ({ choice: "x", pass_up: "", ask_counsel: "" }));
    const [l, seen] = ladder(asker, newSpendingSettings({ auditShare: 0 }));
    const small = await l.climb(climb());
    Assert.equal("small", small.rung);
    Assert.equal(ModelIds.Haiku, asker.asked[0].model);
    // The small rung reads what it may do, and answers with its own fields; they are taken off the reply.
    Assert.contains("fuller deliberation", asker.asked[0].user);
    Assert.true(has(asker.asked[0].schema.shape, "pass_up"));
    Assert.false(has(small.json, "pass_up"));
    const large = await l.climb(climb(ModelIds.Haiku, "large"));
    Assert.equal("large", large.rung);
    Assert.equal(ModelIds.Sonnet, asker.asked[1].model);
    Assert.equal("routine", seen.routes[0][2]);
    Assert.equal("large", seen.routes[1][1]);
  });

  test("The small rung passes a matter up whole, or asks counsel from a brief and decides", async () => {
    let passes = true;
    const asker = new Asker((s) =>
      s.model === ModelIds.Sonnet
        ? s.role.startsWith("counsel:")
          ? { counsel: "Hold the passes." }
          : { choice: "large" }
        : passes
          ? { choice: "small", pass_up: "a war may follow", ask_counsel: "" }
          : s.user.includes("THE COUNSEL YOU ASKED FOR")
            ? { choice: "small", pass_up: "" }
            : { choice: "small", pass_up: "", ask_counsel: "Hatti masses troops; should I strike first or wait?" },
    );
    const [l, seen] = ladder(asker, newSpendingSettings({ auditShare: 0 }));
    const up = await l.climb(climb());
    Assert.equal("large", up.rung);
    Assert.equal("large", up.json!.choice);
    Assert.equal("passed up: a war may follow", seen.routes[0][2]);

    passes = false;
    asker.asked.length = 0;
    const kept = await l.climb(climb());
    Assert.equal("small", kept.rung);
    Assert.equal("Hold the passes.", kept.counsel);
    // The counsel call reads the brief alone, never the whole request; the small rung is then asked again with it.
    const counsel = asker.asked.find((s) => s.role.startsWith("counsel:"))!;
    Assert.equal("Hatti masses troops; should I strike first or wait?", counsel.user);
    Assert.contains("THE COUNSEL YOU ASKED FOR: Hold the passes.", asker.asked[2].user);
    Assert.false(has(asker.asked[2].schema.shape, "ask_counsel"));
  });

  test("A small rung's reply that commits its mind goes up; an audit asks the rung above and is never used", async () => {
    const asker = new Asker((s) => (s.model === ModelIds.Sonnet ? { choice: "large" } : { choice: "seal", pass_up: "", ask_counsel: "" }));
    const [l, seen] = ladder(asker, newSpendingSettings({ auditShare: 1 }));
    const committed = await l.climb({ ...climb(), commits: (j) => (j.choice === "seal" ? "a tablet to seal" : null) });
    Assert.equal("large", committed.rung);
    Assert.equal("passed up: it commits (a tablet to seal)", seen.routes[0][2]);
    Assert.equal(0, seen.audits);

    const audited = await l.climb(climb());
    Assert.equal("small", audited.rung);
    Assert.equal("seal", audited.json!.choice);
    Assert.equal(1, seen.audits);
    Assert.equal("t1/orders/Egypt/audit", asker.asked[asker.asked.length - 1].key);
    // What the audit found moves the small rung's rate for the kind: it differed, on a decision that moved something.
    Assert.true(l.spending.quality("orders", "small") < 0.75);
  });

  test("A budget spends where a call buys the most: a limit nearly spent leaves decisions to the script, a free model is always taken", async () => {
    const asker = new Asker(() => ({ choice: "x", pass_up: "", ask_counsel: "" }));
    let spent = 0;
    const [l] = ladder(asker, newSpendingSettings({ mode: "limit", limitUsd: 1, auditShare: 0 }), () => spent);
    Assert.true((await l.climb(climb(ModelIds.Haiku, "large"))).rung !== "script");
    spent = 1;
    const out = await l.climb(climb(ModelIds.Haiku, "large"));
    Assert.equal("script", out.rung);
    Assert.null(out.json);
    // A model the table prices at nothing (a local one) makes its rung free.
    const free = new Ladder(asker, new Spending(newSpendingSettings({ mode: "limit", limitUsd: 1, auditShare: 0 }), newGameConfig(), 7, () => 1), new PriceTable({ "local:llama": [0, 0, 0] }), {
      route: () => {},
      audit: () => {},
    });
    Assert.equal("small", (await free.climb({ ...climb("local:llama", "large") })).rung);
  });

  test("A threat to a king's capital is always paid, from the reserve the budget keeps", async () => {
    // The owner, answering item 6c's review (built in item 7a): with the limit spent but for its reserve, an ordinary decision
    // is left to the script; one on a threat to the capital is still paid, until the whole limit is spent.
    const asker = new Asker(() => ({ choice: "x", pass_up: "", ask_counsel: "" }));
    let spent = 0.95;
    const [l] = ladder(asker, newSpendingSettings({ mode: "limit", limitUsd: 1, auditShare: 0 }), () => spent);
    Assert.equal("script", (await l.climb(climb(ModelIds.Haiku, "large"))).rung);
    const threat = { ...climb(ModelIds.Haiku, "large"), stakes: { kind: "orders", moved: 0.3, capital: true } };
    Assert.true((await l.climb(threat)).rung !== "script");
    spent = 1;
    Assert.equal("script", (await l.climb(threat)).rung);
    // Read from what the king sees: foreign troops within its capital, or beside it when they woke him; not a neighbour's
    // army that has stood beside it since the start (Mitanni's in Terqa, beside Ashur).
    const s = newGame(1);
    s.units.find((u) => u.province === "babylon")!.power = "Assyria";
    Assert.true(ordersStakes(Views.for(s, "Babylonia"), 0).capital);
    Assert.false(ordersStakes(Views.for(newGame(1), "Assyria"), 0).capital);
    const woken = { ...Views.for(newGame(1), "Assyria"), wokenBecause: ["foreign troops came next to your homeland"] };
    Assert.true(ordersStakes(woken, 0).capital);
  });

  test("The pace follows the table's ending settings, never the drawn last season; an open age has no expected end", () => {
    const usual = expectedSeasonsLeft(1, newGameConfig());
    Assert.true(usual! > 65 && usual! < 95);
    Assert.true(expectedSeasonsLeft(40, newGameConfig())! < usual!);
    Assert.null(expectedSeasonsLeft(1, newGameConfig({ openAge: true })));
    const s = new Spending(newSpendingSettings({ mode: "season", seasonUsd: 0.5 }), newGameConfig(), 1, () => 0);
    Assert.equal(0.5, s.paceFor(10));
  });

  test("Routine audiences go to the small rung while a king sleeps; what the engine sees matters goes to his own model", async () => {
    // The seven Great Kings only (five on the model, Hatti and Babylonia scripts sending envoys), the city-states idle.
    // (This game has few routine audiences, one at least; a seed with more would make the check sturdier.)
    const [runner, api] = build(() => {}, 3, new SimulatedApi(), true, GreatKings); // seed 3 since item 17+ moved the opening (seed 2 from item 9+b to 17a): on it a routine audience comes within eight seasons
    await play(runner, 8);
    const routine = api.requests.filter((r) => str(r, "messages", 0, "content").includes("THESE ARE ROUTINE AUDIENCES"));
    Assert.notEmpty(routine);
    Assert.all(routine, (r) => Assert.equal(ModelIds.Haiku, str(r, "model")));
    // A routine answer may not seal, detain or take an envoy into service, and may leave him to fuller deliberation.
    const answer = at(routine[0], "tools", 0, "input_schema", "properties", "answers", "items", "properties") as JsonObject;
    Assert.true(has(answer, "pass_up"));
    Assert.false(has(answer, "seal_tablet"));
    const small = runner.log.decisions.filter((d) => d.by?.rung === "small" && d.key.includes("/host/"));
    Assert.notEmpty(small);
    Assert.all(small, (d) => Assert.equal("routine", d.by!.why));
    // Whatever rung took it, the audience is recorded as the king's own, by his seat.
    Assert.all(small, (d) => Assert.equal("Sonnet 5.5 leader", d.by!.name));
  });

  test("An envoy the small rung passes up is answered by the king's own model, and the log says why", async () => {
    const api = new SimulatedApi();
    api.override = (body) => {
      if (!userOf(body).includes("THESE ARE ROUTINE AUDIENCES")) return null;
      const ids = [...userOf(body).matchAll(/\((c\d+)\), envoy of /g)].map((m) => m[1]);
      const answers = ids.map((envoy) => ({ envoy, speech: "", clauses: [], gift_to_envoy: 0, gift_request: "", send_gold_back: 0, gold_back_purity: 100, end_audience: true, pass_up: "he hints at war" }));
      return JSON.stringify({ answers, ledger: [], ask_counsel: "" });
    };
    const [runner] = build(() => {}, 3, api, true, GreatKings); // seed 3 since item 17+ (see above)
    await play(runner, 8);
    const up = runner.log.decisions.filter((d) => d.by?.why === "passed up: he hints at war");
    Assert.notEmpty(up);
    Assert.all(up, (d) => Assert.equal("large", d.by!.rung));
    Assert.all(up, (d) => Assert.equal(ModelIds.Sonnet, d.by!.model));
  });

  test("Light alerts: the small rung reads a sleeping king's news, notes it in his record, and wakes him when it judges so", async () => {
    const api = new SimulatedApi();
    api.override = (body) => (has(props(body), "wake") ? JSON.stringify({ notes: "My envoy is home; the plan holds.", wake: true, pass_up: "", ask_counsel: "" }) : null);
    // Seed 2 since item 10+a: on seed 3 the model kings no longer sleep through these seasons.
    const [runner] = build(() => {}, 2, api, false, GreatKings);
    await play(runner, 10);
    // News that goes straight to his own mind (a refused order, a check, an authentication) wakes him with no reader.
    const read = runner.log.decisions.filter((d) => /^t\d+\/alerts\//.test(d.key) && d.by !== null);
    Assert.notEmpty(read);
    Assert.all(read, (d) => Assert.equal("small", d.by!.rung));
    // Woken by what came: the king gives orders that season, told what came and never why it woke him.
    const k = read[0].key.split("/");
    Assert.true(runner.log.has(`${k[0]}/orders/${k[2]}`));
    // (Other news, such as a spy caught, wakes him with no reader: the orders of a season the reader woke him.)
    const orders = api.requests.find((r) => has(props(r), "units") && userOf(r).includes("word came:") && userOf(r).includes("you noted:"));
    Assert.true(orders !== undefined);
    Assert.contains("you noted: My envoy is home; the plan holds.", userOf(orders!));
    Assert.doesNotContain("small", userOf(orders!).split("word came:")[1].split("\n")[0]);
  });

  test("News that goes straight to the king's own mind wakes him with no reader's call", async () => {
    const [runner, api] = build(() => {}, 1, new SimulatedApi(), false, GreatKings); // seed 1 since item 10+a: on seed 3 the model kings no longer sleep through these seasons
    const engine = Object.getPrototypeOf(new TurnEngine(newGame(1, newGameConfig()))) as TurnEngine;
    const orig = engine.lightAlerts;
    // Every alert made weighty: an authentication report, say, that a sealed tablet is forged.
    engine.lightAlerts = function (this: TurnEngine, p: Power) {
      return orig.call(this, p).map((a) => ({ ...a, weighty: true }));
    };
    try {
      await play(runner, 6);
    } finally {
      engine.lightAlerts = orig;
    }
    const woken = runner.log.decisions.filter((d) => /^t\d+\/alerts\//.test(d.key));
    Assert.notEmpty(woken);
    Assert.all(woken, (d) => Assert.null(d.by));
    Assert.empty(api.requests.filter((r) => has(props(r), "wake")));
  });

  test("With the small rung off, the king's own model answers every envoy and reads no alerts, as before", async () => {
    // Seed 2 with courteous envoys on the Great Kings: with the small rung on, this same game has a routine audience, a light
    // alert and a reader's wake, so each emptiness below is the rung being off, not a quiet game.
    const [runner, api] = build((c) => (c.small = "Off"), 2, new SimulatedApi(), true, GreatKings);
    await play(runner, 8);
    Assert.empty(api.requests.filter((r) => userOf(r).includes("THESE ARE ROUTINE AUDIENCES") || has(props(r), "wake")));
    Assert.empty(runner.log.decisions.filter((d) => d.key.includes("/alerts/")));
  });

  test("Planning: a strong model writes the plan into the king's record from a digest, and he may ask for a new one", async () => {
    const api = new SimulatedApi();
    api.override = (body) => (has(props(body), "plan") ? JSON.stringify({ plan: "Befriend Hatti; take Byblos by year three.", standing_answers: [], cancel_answers: [] }) : null);
    // The seven Great Kings only: five model kings write plans, the city-states idle.
    const [runner] = build((c) => (c.planning = "Opus"), 3, api, false, GreatKings);
    await play(runner, 2);
    const plans = api.requests.filter((r) => has(props(r), "plan"));
    Assert.true(plans.length >= 5);
    Assert.all(plans, (r) => Assert.equal(ModelIds.Opus, str(r, "model")));
    // From a digest: its own short opening (how a power wins, the plan, standing answers and their conditions), never the
    // kings' whole rulebook, and the king's realm in brief and his record.
    Assert.all(plans, (r) => {
      const system = JSON.stringify(r.system);
      Assert.contains("YOUR PLAN", system);
      Assert.contains("STANDING ANSWERS (standing_answers, in your orders, at your court or with your plan)", system);
      Assert.doesNotContain("HOW A SEASON RESOLVES", system);
      Assert.contains("YOUR REALM IN BRIEF (enough to plan by; you see the full map when you give your orders)", userOf(r));
    });
    const orders = api.requests.filter((r) => has(props(r), "units"));
    Assert.true(has(props(orders[0]), "new_plan"));
    Assert.contains("YOUR PLAN FOR THE SEASONS AHEAD (set down in turn 1): Befriend Hatti", userOf(orders[0]));
    // Off by default: no plan, and the orders ask nothing of one.
    const [plain, plainApi] = build(() => {}, 3, new SimulatedApi(), false, GreatKings);
    await play(plain, 1);
    Assert.empty(plainApi.requests.filter((r) => has(props(r), "plan") || has(props(r), "new_plan")));
  });

  test("Characters climb too: what their own model passes up, the rung above answers", async () => {
    const api = new SimulatedApi();
    api.override = (body) => (str(body, "model") === ModelIds.Haiku && has(props(body), "pass_up") && has(props(body), "speech") ? JSON.stringify({ speech: "", keep_gold: 0, swap_inventory: false, as_written: false, leave_out: [], add_courtesy: false, gift_stated: 0, pass_up: "too much gold", ask_counsel: "" }) : null);
    const [runner] = build((c) => (c.characters = "Haiku"), 3, api, false, GreatKings);
    await play(runner, 4);
    const up = runner.log.decisions.filter((d) => d.key.endsWith("/present") && d.by?.rung === "large");
    Assert.notEmpty(up);
    Assert.all(up, (d) => Assert.equal("passed up: too much gold", d.by!.why));
  });

  test("A king the budget cannot pay for waits: his units hold, the script's turn is no fallback, and he is asked again", async () => {
    const [runner] = build(
      (c) => {
        c.small = "Off";
        c.spending = newSpendingSettings({ mode: "limit", limitUsd: 0.000001, auditShare: 0 });
      },
      3,
      new SimulatedApi(),
      false,
      GreatKings,
    );
    await play(runner, 3);
    const waited = runner.log.decisions.filter((d) => d.key.includes("/orders/") && d.by?.rung === "script");
    Assert.notEmpty(waited);
    Assert.all(waited, (d) => Assert.equal("script", d.by!.kind));
    Assert.equal(0, runner.fallbacksIn(2).fallen.length);
    // He has not seen the season, so he does not sleep: he is asked again the next one.
    const p = waited[0].key.split("/")[2] as Power;
    Assert.true(runner.log.has(`t${Number(waited[0].key.split("/")[0].slice(1)) + 1}/orders/${p}`));
  });

  test("A game with the ladder replays exactly, rungs and audits in its log", async () => {
    // Two seasons with the neighbouring kings cover orders and an envoy's audience without planning shadow orders for every power.
    const [runner] = build((c) => {
      c.characters = "Haiku";
      c.spending = newSpendingSettings({ auditShare: 0.5 });
    });
    const turns = 2;
    await play(runner, turns);
    Assert.notEmpty(runner.log.audits);
    Assert.doesNotContain(runner.log.decisions, (d) => d.by?.kind === "fallback");
    const text = runner.log.toJsonl();
    const log = GameLog.fromJsonl(text);
    Assert.equal(runner.log.audits.length, log.audits.length);
    // Two reports from one spy can share a key. Compare every audit in the log's stable turn and key order.
    const audits = [...runner.log.audits].sort((a, b) => a.turn - b.turn || cmpStr(a.key, b.key));
    Assert.equal(audits, log.audits);
    Assert.contains(log.audits, (a) => a.kind === "life");
    Assert.all(log.audits, (a) => {
      Assert.equal("small", a.rung);
      Assert.equal(ModelIds.Haiku, a.model);
      Assert.equal(ModelIds.Sonnet, a.above);
    });
    const replay = GameRunner.forReplay(log);
    await play(replay, turns);
    Assert.equal(hash(GameStateSchema, runner.state), hash(GameStateSchema, replay.state));
    Assert.equal(runner.log.authorOf(log.decisions.find((d) => d.by?.rung === "small")!.key)!.rung, "small");
    Assert.contains(log.decisions, (d) => d.by?.rung === "large");
    Assert.contains(log.decisions, ({ key, by }) => key.includes("/orders/") && by?.kind === "model" && by.rung === "large" && by.model === ModelIds.Sonnet);
    // Audits name the envoy, decisions the audience. The trail ties the audited presentation to its speaker and host.
    Assert.contains(replay.state.trails, (trail) => {
      const key = `t${trail.audienceTurn}/aud/present/${trail.envoyId}`;
      const audit = log.audits.find((a) => a.key === key && a.kind === "present" && a.turn === trail.audienceTurn);
      if (audit === undefined) return false;
      const { said, answered } = replay.trailAuthors(trail);
      return said?.kind === "model" && said.rung === audit.rung && said.model === audit.model &&
        answered.some((by) => by?.kind === "model" && by.rung === "large" && by.model === audit.above);
    });
    for (const { key, by } of runner.log.decisions) {
      if (by?.rung) Assert.equal(by.rung, replay.log.authorOf(key)?.rung);
      Assert.equal(by, log.authorOf(key));
      Assert.equal(by, replay.log.authorOf(key));
    }
  });

  test("A save keeps every audit of the same spy in a season, in the order recorded", () => {
    const agreed = newAudit({ key: "t1/spy/c1", turn: 1, kind: "spy", rung: "small", model: ModelIds.Haiku, above: ModelIds.Sonnet });
    const differed = { ...agreed, differ: 1, mattered: 0.2 };
    for (const rows of [[agreed, agreed], [agreed, differed], [differed, agreed]]) {
      const log = new GameLog();
      for (const row of rows) log.addAudit({ ...row });
      Assert.equal(rows, GameLog.fromJsonl(log.toJsonl()).audits);
    }
  });

  test("A light alert the small rung reads without waking the king leaves him asleep on strict replay", async () => {
    const king = "Assyria";
    const news = "The walls of Babylon stand.";
    function asleep(s: GameState) {
      smallWorld(s, king, "Babylonia");
      const sleep = s.sleep.get(king);
      sleep.asleep = true;
      sleep.wakeAt = s.turn + 2;
      notify(s, king, "SpyReport", "A spy's report", news);
    }

    const [runner] = build((c) => {
      c.spending = newSpendingSettings({ auditShare: 1 });
    }, 3, new SimulatedApi(), false, [king]);
    asleep(runner.state);
    await play(runner, 1);
    const log = GameLog.fromJsonl(runner.log.toJsonl());
    const replay = GameRunner.forReplay(log);
    asleep(replay.state);
    Assert.true(replay.isReplay);
    await play(replay, 1);
    Assert.equal(hash(GameStateSchema, runner.state), hash(GameStateSchema, replay.state));
    Assert.true(runner.state.sleep.get(king).asleep);
    Assert.true(replay.state.sleep.get(king).asleep);

    const key = `t1/alerts/${king}`;
    Assert.contains(log.calls, (c) => c.key === key && c.role === `alerts:${king}` && c.model === ModelIds.Haiku && c.prompt.includes(news));
    const audit = Assert.single(log.audits, (a) => a.key === key && a.turn === 1 && a.kind === "alerts");
    Assert.equal(["small", ModelIds.Haiku, ModelIds.Sonnet], [audit.rung, audit.model, audit.above]);
    const by = runner.log.authorOf(key);
    Assert.equal(["model", audit.rung, audit.model], [by?.kind, by?.rung, by?.model]);
    Assert.equal(runner.log.header.seats.get(king), by?.name);
    for (const record of [runner.log, log, replay.log]) {
      Assert.false(record.tryGet<boolean>(key, B));
      Assert.equal(by, record.authorOf(key));
      Assert.false(record.has(`t1/orders/${king}`));
    }
  });

  test("The envoy's and the spy's audited reports reach their king on strict replay", async () => {
    // Both reports are due when play starts. A save records the seed, so put the same arrivals on the road again for replay.
    const home = "Babylonia";
    const host = "Assyria";
    function arriving(s: GameState) {
      smallWorld(s, home, host);
      const [envoy, spy] = s.characters.filter((c) => c.status === "Employed" && c.employer === home && c.at === home && c.duty === "None");
      const trail = newMessageTrail({
        id: newId(s, "m"), from: home, to: host, envoyId: envoy.id, envoyName: envoy.name, audienceTurn: 0,
        exchanges: [newExchange({ host: "Go in peace." })],
      });
      s.trails.push(trail);
      envoy.currentTrail = trail.id;
      envoy.duty = "EnvoyHomebound";
      envoy.at = null;
      const road = { from: host, to: home, departTurn: 0, arriveTurn: 1 } as const;
      const report = newSpyReport({ spyId: spy.id, lord: home, court: host, observations: ["The city walls stand."] });
      s.journeys.push(
        newJourney({ ...road, id: newId(s, "j"), kind: "EnvoyHomebound", characterId: envoy.id, cargo: newHomeCargo({ trailId: trail.id }) }),
        newJourney({ ...road, id: newId(s, "j"), kind: "SpyReport", characterId: spy.id, report }),
      );
      return { trail, spy };
    }

    const [runner] = build((c) => {
      c.characters = "Haiku";
      c.spending = newSpendingSettings({ auditShare: 1 });
    }, 3, new SimulatedApi(), false, []);
    arriving(runner.state);
    await play(runner, 1);
    const log = GameLog.fromJsonl(runner.log.toJsonl());
    Assert.doesNotContain(runner.log.decisions, (d) => d.by?.kind === "fallback");
    Assert.equal([...runner.log.audits].sort((a, b) => a.turn - b.turn || cmpStr(a.key, b.key)), log.audits);
    const replay = GameRunner.forReplay(log);
    const { trail, spy } = arriving(replay.state);
    Assert.true(replay.isReplay);
    await play(replay, 1);
    Assert.equal(hash(GameStateSchema, runner.state), hash(GameStateSchema, replay.state));

    // The shadow names the writer and call. The two different answers identify the decisions that put their words in play.
    function written(kind: string, who: string, text: string) {
      Assert.notEmpty(text);
      const shadow = Assert.single(log.shadows, (s) => s.turn === 1 && s.kind === kind && s.character === who);
      Assert.equal(shadow.model?.text, text);
      const audit = Assert.single(log.audits, (a) => a.turn === 1 && a.kind === kind && a.key === shadow.key);
      Assert.equal(["small", ModelIds.Haiku, ModelIds.Sonnet], [audit.rung, audit.model, audit.above]);
      const d = Assert.single(log.decisions, ({ key }) => key.startsWith("t1/mind/") && log.tryGet<MindReply>(key, MindReplySchema)?.text === text);
      Assert.equal(["model", audit.rung, audit.model], [d.by?.kind, d.by?.rung, d.by?.model]);
      Assert.equal(runner.log.authorOf(d.key), d.by);
      Assert.equal(d.by, replay.log.authorOf(d.key));
      return d;
    }
    const spyReport = (game: GameRunner) => Assert.single(game.state.inbox.get(home), (i) => i.kind === "SpyReport" && i.subject === spy.id);
    const letter = spyReport(replay);
    Assert.equal(1, trail.reportTurn);
    Assert.notEqual(trail.report, letter.body);
    const envoyReport = written("report", trail.envoyId, trail.report);
    Assert.equal(envoyReport.by, replay.trailAuthors(trail).report);
    for (const game of [runner, replay]) {
      const report = Assert.single(game.state.inbox.get(home), (i) => i.kind === "EnvoyReport" && i.subject === trail.envoyId);
      Assert.equal(trail.report, report.body);
      // Their king is at court, so both reports reach him when the journeys end.
      for (const item of [report, spyReport(game)]) Assert.equal([1, 0], [item.turn, item.lag]);
    }
    written("spy", spy.id, letter.body);
  });

  test("The table's choices go into the log header and come back with a continued game", () => {
    const c = new SeatChoices();
    c.leaders.set("Egypt", "Sonnet");
    c.small = "Sonnet";
    c.smallFor = { Egypt: "Haiku" };
    c.planning = "Opus";
    c.plays = "small";
    c.spending = newSpendingSettings({ mode: "season", seasonUsd: 0.4 });
    const header = newLogHeader({ seats: new Dict<Power, string>([["Egypt", "Sonnet 5.5 leader"]]), jobs: c.jobs });
    const back = choicesFromHeader(header);
    Assert.equal("Sonnet", back.small);
    Assert.equal("Haiku", back.smallFor.Egypt);
    Assert.equal("Opus", back.planning);
    Assert.equal("small", back.plays);
    Assert.equal(0.4, back.spending.seasonUsd);
    // A game saved before item 6c had no small rung: it goes on as it was played.
    Assert.equal("Off", choicesFromHeader(newLogHeader()).small);
  });

  test("An unpriced model's cost is unknown, never free, and a game with a spending limit does not start until it has a price", () => {
    const c = new SeatChoices();
    c.leaders.set("Egypt", "local:llama3.1");
    c.providers = [{ id: "local", baseUrl: "http://localhost:11434/v1" }];
    Assert.contains("unknown", CostEstimate.describeFor(c));
    Assert.contains("local:llama3.1", startProblem(c, 5) ?? "");
    Assert.null(startProblem(c, 5, true));
    c.prices["local:llama3.1"] = [0, 0, 0];
    Assert.null(startProblem(c, 5));
    Assert.doesNotContain("unknown", CostEstimate.describeFor(c));
  });

  test("The Counsel preset: small models play every mind, large ones plan, advise and take what is passed up", () => {
    const c = new SeatChoices();
    Presets.Counsel.applyTo(c);
    Assert.true(Presets.Counsel.matches(c));
    Assert.equal("small", c.plays);
    Assert.equal("Sonnet", c.planning);
    Assert.false(Presets.Standard.matches(c));
    Presets.Standard.applyTo(c);
    Assert.true(Presets.Standard.matches(c));
    Assert.equal("Off", c.planning);
    // Its estimate is below Standard's, which plays every king on Sonnet: its plans read their own short opening, not the
    // kings' whole rulebook. The estimate's size of that opening follows its text, scaled as the rulebook's was recorded.
    const counsel = new SeatChoices();
    Presets.Counsel.applyTo(counsel);
    Assert.true(CostEstimate.perGame(counsel) < CostEstimate.perGame(c));
    const config = newGameConfig();
    const opening = (CostEstimate.Recorded.orders.opening * planRules(config).length) / leaderRules(true, config).length;
    Assert.inRange(CostEstimate.Recorded.plan.opening / opening, 0.9, 1.1);
  });
});
