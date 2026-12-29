# Does returning gold count as tribute?

Technical evidence for #1079 at `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

**Sending 30 back with Egypt’s envoy can make Egypt 30 richer while script Egypt still considers Byblos late.** The sealed tablet names 15 shekels a year. The engine moves the gold and holds the terms. It keeps no balance of unpaid or prepaid years. The script king separately remembers the turn it last received gold from a known vassal in an audience it hosted. Even on that route, 30 gives the same date as 15.

## What the ruler can tell

* **Send gold back** puts return cargo on a departing envoy if the treasury pays. **Gift to the envoy** is a personal payment if accepted and paid. Check the host’s **Inbox** (including **Earlier seasons**) for the audience outcome and the treasury for the deduction. “Sent back” establishes departure. On return the envoy can keep some. The home court gets the inventory and weighing with its envoy report. Byblos receives no matching receipt from this operation. A gift label or weighing cannot establish the script king’s judgment.
* In **Envoys**, choose a free envoy, Egypt, a letter and **Gold** of 15, then **Send this envoy** and submit orders. The script vassal’s corresponding letter offers annual tribute and requests protection. The offer and its acceptance are words. In particular, accepting an offer (`tribute`) and answering a demand (`askTribute`) refer to opposite directions. Neither moves gold.
* Allow travel time. For an ordinary first exchange with the script king, positive weight from a known vassal records the **audience turn**. With the opening seal at turn 0 and no receipt, arrears first hold on turn 6 (three seasons plus two of grace, then one more). Receipt on turn 5 keeps the test clear through 10, late again at 11 without another. A new receipt can end the current arrears judgment. It does not rescind a demand already sent. A demand is an eligible letter subject to its own spacing and selection, never a live balance display.

## Controlled observations

Nine trials start afresh at the specified turns. In the **guard** pair Byblos replies to the Egyptian envoy with a request for protection (`askProtect`) alone. It sends 0 or 30 back at 100% purity. The original **return** pair instead accepts an offer of tribute (`accept` answering `tribute`), a separate control. Egypt’s demand is `askTribute`. In the outgoing offer trials, Byblos offers the same 15 per year regardless of cargo.

| Carrier and direction | Gold | Egypt gains | Egypt’s last receipt for tribute | Arrears then |
| --- | ---: | --- | --- | --- |
| Egypt’s envoy returns after guard reply on turn 7 | 0 | 0 on turn 8 | none | yes |
| Egypt’s envoy returns after guard reply on turn 7 | 30 | 30 on turn 8 | none | yes |
| Egypt’s envoy returns after acceptance control on turn 7 | 0 | 0 on turn 8 | none | yes |
| Egypt’s envoy returns after acceptance control on turn 7 | 30 | 30 on turn 8 | none | yes |
| Byblos sends offer on turn 4 | 15 | 15 on turn 5 | 5 | no |
| Byblos sends offer on turn 7 | 0 | 0 on turn 8 | none | yes |
| Byblos sends offer on turn 7 | 15 / 30 | 15 / 30 on turn 8 | 8 in both | no |
| Byblos sends greeting gift alone on turn 7 | 15 | 15 on turn 8 | 8 | no |

Egypt accepted the offer even at zero, and acknowledged the gift whenever gold arrived in its audience. Both return pairs delivered their respective reply clauses unchanged. With 30 in either pair, the host saw the dispatch outcome and lost 30 on turn 7. Egypt alone saw 30 weighed on turn 8. The script king’s memory and arrears flag in the table are test observations inaccessible to the acting ruler.

## Readings taken

* [Design note 26](../docs/design/26-city-states-as-powers.md) and [opening tablet](../src/engine/src/rules/factory.ts#L245) distinguish wealth and terms. [Clause wording](../src/engine/src/rules/clauses.ts#L37), [audience inputs](../src/web/src/components/AudiencePanel.tsx#L165), [dispatch](../src/web/src/components/orders/EnvoysSection.tsx#L99) and [Inbox](../src/web/src/components/InboxPanel.tsx#L20) are source readings.
* [Settlement and transcript](../src/engine/src/turn/envoys.ts#L521) and [home report](../src/engine/src/turn/envoys-home.ts#L163) separate departure and receipt. [Host](../src/game/src/bots/statecraft-audiences.ts#L96) calls [noteGold](../src/game/src/bots/vassals.ts#L113) on positive weight. [Demand selection](../src/game/src/bots/vassals.ts#L157) and [outgoing letters](../src/game/src/bots/statecraft-letters.ts#L424) use separate records. [Batch classification](../src/game/src/bonds-report.ts#L34) also requires a tribute clause for its statistic. It does not direct the script host.
* Limited to a known opening bond and a [direct script audience](../src/game/src/runner.ts#L558). Other rulers can judge differently. No campaign replay, screen test, standing answer, prediction of a letter or assurance of safe delivery. No product changes.

## Reproduction

From the checkout root with workspace links installed and Node 24.22.3, run the block on standard input with `node --input-type=module`. Two powers, seed 5, synthetic starting turn, one season per leg. The probe uses engine orders, audiences, views and the script’s host and memory functions. It supplies faithful speech clauses, no skimming and no unrelated decisions. Boundary checks vary only the turn on a view. Output columns are route, amount, observation turn, receipt (0 for none) and arrears.

```js
import assert from "node:assert/strict";
import * as E from "@amarna/engine";
import { Board } from "./src/game/src/bots/board.ts";
import { Brain } from "./src/game/src/bots/brain.ts";
import { host } from "./src/game/src/bots/statecraft-audiences.ts";
import { inArrears, vassalSeason } from "./src/game/src/bots/vassals.ts";

const B = "Byblos", P = "Egypt", seed = 5;
const absent = E.PowerValues.filter(x => x !== B && x !== P);
function check(route, turn, amount) {
  const guard = route === "guard";
  const back = route === "return" || guard, from = back ? P : B, to = back ? B : P;
  const s = E.newGame(seed, E.newGameConfig({ absent, catastropheChance: 0, pressMode: "structured" }));
  s.turn = turn;
  const begin = () => { const e = new E.TurnEngine(s); e.beginTurn(); return e; };
  const view = x => E.Views.for(s, x);
  const brain = new Brain(P, seed);
  function read() {
    const board = new Board(view(P));
    brain.learn(board.v, board);
    vassalSeason(board, brain);
    return board;
  }
  let e = begin();
  read();
  const bond = E.single(brain.bonds, x => x.vassal === B && x.overlord === P);
  assert.deepEqual([bond.tribute, bond.sealedTurn], [15, 0]);
  const late = t => inArrears(new Board({ ...view(P), turn: t }), brain, bond);
  assert.deepEqual([late(5), late(6)], [false, true]);
  const envoy = s.characters.find(x => x.employer === from && x.at === from && x.duty === "None");
  const clauses = back ? [E.clause("askTribute", {amount: 15}), E.clause("brokenOath")]
    : route === "gift" ? [E.clause("gift", {amount})]
    : [E.clause("tribute", {amount: 15}), E.clause("askProtect")];
  const order = E.dispatch(envoy.id, to, "", {clauses, gold: back ? 0 : amount});
  e.resolve(new E.Dict([[from, E.newTurnSubmission({orders: [order]})]]));
  e = begin();
  const a = E.single(s.audiences);
  assert.deepEqual([a.host, a.from, a.answer, s.turn], [to, from, null, turn + 1]);
  const delivered = E.renderClauses(clauses, from, to);
  const seen = e.buildAudienceView(a, delivered, 0, [], 1, [], false, clauses);
  const before = view(to).gold;
  const reply = back
    ? E.newHostReply({goldBack: amount, goldBackPurity: 100, end: true,
      clauses: guard ? [E.clause("askProtect")] : [E.clause("accept", {answers: "tribute"})]})
    : host(seen, new Board(view(P)), brain, E.Rng.for(seed, s.turn, "bot:host", "Egypt"));
  reply.speech = E.renderClauses(reply.clauses, to, from);
  const round = E.newAudienceRound({host: reply, envoy: E.newEnvoyReaction()});
  e.applyAudience(E.newAudienceRecord({audienceId: a.id, delivered, clauses, rounds: [round]}));
  assert.equal(view(to).gold - before, back ? 0 - amount : amount);
  if (back) {
    assert.equal(reply.goldBackPurity, 100);
    if (guard) assert.deepEqual(reply.clauses, [E.clause("askProtect")]);
    const notice = E.single(view(B).inbox, x => x.kind === "Audience");
    assert.equal(notice.body.includes("sent back 30 shekels"), amount === 30);
    assert.equal(E.single(s.journeys, x => x.kind === "EnvoyHomebound").cargo.gold, amount);
    read();
    e.resolve(new E.Dict());
    e = begin();
    const prior = view(P).gold;
    e.fulfil(E.single(e.mindRequests, x => x.task === "EnvoyReport"), E.newMindReply({clauses: reply.clauses}));
    assert.equal(view(P).gold - prior, amount);
    assert.deepEqual(E.single(view(P).inbox, x => x.kind === "EnvoyReport").clauses, reply.clauses);
    assert.equal(view(P).inbox.some(x => x.kind === "EnvoyReport" && x.body.includes("weighers found 30")), amount === 30);
    assert(!view(B).inbox.some(x => x.kind === "EnvoyReport"));
  }
  const board = read();
  const last = brain.tributeIn.tryGet(B) ?? 0;
  assert.equal(last, back || !amount ? 0 : turn + 1);
  assert.equal(inArrears(board, brain, bond), s.turn - last > 5);
  assert.deepEqual([late(last + 5), late(last + 6)], [false, true]);
  assert.equal(reply.clauses.some(x => x.kind === "accept" && x.answers === "tribute"), route !== "gift" && !guard);
  assert.equal(reply.clauses.some(x => x.kind === "accept" && x.answers === "gift"), !back && amount > 0);
  console.log(route, amount, s.turn, last, late(s.turn));
}
check("return", 6, 0);
check("return", 6, 30);
check("offer", 4, 15);
check("offer", 7, 0);
check("offer", 7, 15);
check("offer", 7, 30);
check("gift", 7, 15);
check("guard", 6, 0);
check("guard", 6, 30);
```

_Generated by [Codex](https://openai.com/codex/)_
