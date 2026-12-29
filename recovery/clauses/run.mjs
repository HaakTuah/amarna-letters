// #1079. Branch from the same opening before any turn-two reply, ending at Egypt's orders.
import assert from "node:assert/strict";
import { AllPowers, Dict, Views, HostReplySchema, firstGameConfig, newGame, newHostReply, newTurnSubmission, clause, renderClauses } from "@amarna/engine";
import { GameRunner, HumanSeat, ScriptLeader, ScriptMind, TemplateNarrator } from "@amarna/game";
import { inspect, openPanels } from "./picker.mjs";

const seats = human => new Dict(AllPowers.map(p => [p, p === "Egypt" ? human : new ScriptLeader(1)]));
const blank = () => newHostReply({ end: true });
const direct = (kind, answers) => newHostReply({ end: true, clauses: [clause(kind, { answers })] });

async function opening(structured) {
  const human = new HumanSeat("Egypt");
  const config = structured ? firstGameConfig({ pressMode: "structured" }) : firstGameConfig();
  human.changed.push(() => {
    if (human.pendingOrders) human.submitOrders(newTurnSubmission());
    else if (human.pendingAudience) human.answer(blank());
  });
  const runner = new GameRunner(newGame(1, config), seats(human), new ScriptMind(), new TemplateNarrator());
  await runner.playTurn();
  assert.deepEqual(runner.errors, []);
  return runner.log;
}

async function branch(page, log, replyFor, expected) {
  const structured = log.header.config.pressMode === "structured";
  const human = new HumanSeat("Egypt");
  const sent = [], heard = [];
  const mind = new ScriptMind();
  const react = mind.react.bind(mind);
  mind.react = (ctx, order, signal) => {
    if (ctx.host === "Egypt" && ctx.sender === "Ugarit" && ctx.turn === 2) heard.push(structuredClone(order));
    return react(ctx, order, signal);
  };
  const runner = GameRunner.resume(log, seats(human), mind, new TemplateNarrator());
  await runner.playTurn(); // Replay only the common first turn.
  let seen = 0, key;
  const host = human.hostAudience.bind(human);
  human.hostAudience = async (a, court, signal) => {
    const pending = host(a, court, signal);
    let reply = blank();
    if (seen++ === 0) {
      assert.deepEqual([a.host, a.from, a.turn, a.round, a.proposal, a.sealCarried], ["Egypt", "Ugarit", 2, 1, null, false]);
      assert.deepEqual([a.inventory, a.goldStated, a.goldWeighed], [true, 20, 18]);
      assert.deepEqual(a.clauses, [clause("tribute", { amount: 20 }), clause("askProtect")]);
      const { power, gold, answers } = court;
      reply = await replyFor(a, { power, gold, answers }, structured);
      key = `t${a.turn}/aud/${a.audienceId}/host/${a.round}`;
      sent.push(reply);
    }
    human.answer(reply);
    return pending;
  };
  const stop = new Error("Reached turn-two orders");
  runner.changed.push(() => { if (runner.phase === "Turn 2: orders") throw stop; });
  await assert.rejects(runner.playTurn(), e => e === stop);
  assert.deepEqual(runner.errors, []);
  assert.equal(sent.length, 1);
  assert.deepEqual(runner.log.tryGet(key, HostReplySchema), sent[0]);
  const clauses = expected ?? sent[0].clauses;
  const speech = structured ? renderClauses(clauses, "Egypt", "Ugarit") : "";
  assert.deepEqual(heard, [newHostReply({ end: true, clauses, speech })]);

  const { power, gold, inbox } = Views.for(runner.state, "Egypt");
  const items = inbox.filter(i => i.turn === 2 && i.kind === "Audience" && i.title.endsWith("envoy of Ugarit"));
  assert.equal(items.length, 1);
  assert.deepEqual(items[0].clauses, []);
  await page.evaluate(data => window.showInbox(data), { power, gold, inbox: items });
  const text = await page.locator(".item .body").innerText();
  assert.ok(text.includes('You said: "' + speech + '"'), text);
  console.log(log.header.config.pressMode, JSON.stringify(sent[0].clauses.map(c => [c.kind, c.answers])),
    "heard", heard[0].clauses.length, "inbox speech", JSON.stringify(speech));
}

const page = await openPanels();
try {
  for (const structured of [false, true]) {
    const log = await opening(structured);
    let ui;
    await branch(page, log, async (...args) => {
      ui = await inspect(page, ...args);
      return ui.empty;
    });
    for (const key of ["offer", "tribute", "decline", "default"]) await branch(page, log, () => ui[key]);
    for (const kind of ["accept", "refuse", "counter"]) await branch(page, log, () => direct(kind, "askProtect"));
    await branch(page, log, () => direct("accept", "wellWishes"), []);
  }
} finally {
  await page.context().browser().close();
}
