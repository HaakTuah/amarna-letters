// Standalone, staged decision probe. No seats, communication services or full games.
import assert from "node:assert/strict";
import * as E from "@amarna/engine";
import { Board } from "../src/game/src/bots/board.ts";
import { Brain } from "../src/game/src/bots/brain.ts";
import { Statecraft } from "../src/game/src/bots/statecraft.ts";
import { outweighs } from "../src/game/src/bots/statecraft-strategy.ts";
import { Tactics } from "../src/game/src/bots/tactics.ts";
import { detectSignals } from "../src/game/src/signals.ts";

const from = "Babylonia", to = "Mitanni", foe = "Assyria", seed = 11;
function probe(urTurn: 4 | 5) {
  const seats: E.Power[] = [from, to, foe];
  const s = E.newGame(seed, E.newGameConfig({ absent: E.AllPowers.filter(p => !seats.includes(p)) }));
  s.turn = 5;
  for (const province of ["nippur", "sippar", "ur"]) {
    s.owner.set(province, foe);
    s.ownerLog.push(E.newOwnerChange({ province, turn: province === "ur" ? urTurn : 4, owner: foe }));
  }
  s.units = s.units.filter(u => ["taidu", "ashur", "sippar"].includes(u.province));
  s.units.find(u => u.power === from)!.province = "nineveh";
  const engine = new E.TurnEngine(s);
  const sender = new Brain(from, seed), host = new Brain(to, seed);
  function read(brain: Brain) {
    const v = E.Views.for(s, brain.me);
    brain.learn(v, new Board(v));
    return new Board(v, brain.remembered(v), brain.treasury);
  }
  const yes = urTurn === 4;
  function estimate(b: Board) {
    assert.equal(b.leader(), foe);
    assert.equal(b.v.ownerFrom.get("ur"), "word from abroad");
    assert.equal(b.v.ownerAsOf.get("ur"), 4);
    assert.equal(b.v.owner.get("ur"), yes ? foe : from);
    return [b.strength(foe), b.strength(from), b.strength(to)];
  }
  const start = read(sender), orders: E.Order[] = [];
  const sent = estimate(start);
  assert(outweighs(start, foe, from, to));
  Statecraft.letters(start, sender, orders, new E.HSet(), E.Rng.for(seed, s.turn, "oaths", from));
  const d = orders.find((o): o is E.DispatchOrder => o.type === "dispatch" && o.to === to);
  assert(d && d.proposal && !d.proposal.allianceOath);
  assert.deepEqual(d.proposal.clauses.map(c => [c.kind, c.power]), [["against", foe]]);
  assert.equal(sender.rel.get(to).proposedTurn, 5);
  engine.dispatch(from, d);
  const tablet = E.single(s.tablets);
  assert.deepEqual(tablet.seals, [from]);
  // Advance only the named steps. Assume safe travel, readable tablet and verbatim delivery.
  function arrive() {
    const j = E.single(s.journeys, j => j.characterId === d!.envoy);
    s.journeys.splice(s.journeys.indexOf(j), 1);
    engine.endOfTurn();
    assert.equal(s.turn, j.arriveTurn);
    return j;
  }
  engine.envoyArrivesAbroad(arrive());
  const a = E.single(s.audiences), delivered = a.dispatch.letter;
  const view = engine.buildAudienceView(a, delivered, 0, [], 1);
  assert.equal(view.secretMandate, null);
  assert.equal(view.shownMandate, null);
  assert.equal(view.proposal?.clauses[0].power, foe);
  const b = read(host), heard = estimate(b);
  assert.equal(outweighs(b, foe, from, to), yes);
  assert.equal(host.belligerence.getOrDefault(foe, 0), 0);
  assert(!host.rel.get(foe).hostile && host.rel.get(foe).trust >= 0 && host.warTarget !== foe);
  const reply = Statecraft.host(view, b, host, E.Rng.for(seed, s.turn, "oaths", to));
  const answer = reply.clauses.find(c => c.answers === "against")?.kind;
  assert.equal(answer, yes ? "accept" : "refuse");
  assert.equal(reply.sealProposal, yes);
  assert.equal(reply.clauses.some(c => c.kind === "askOath"), yes);
  assert.equal(host.rel.get(from).against, yes ? foe : null);
  assert.equal(tablet.sealedTurn, null);
  engine.applyAudience(E.newAudienceRecord({ audienceId: a.id, delivered,
    rounds: [E.newAudienceRound({ host: reply, envoy: E.newEnvoyReaction() })] }));
  assert.equal(tablet.sealedTurn, yes ? 6 : null);
  assert.deepEqual(tablet.seals, yes ? [from, to] : [from]);
  const copies = () => [from, to].map(p => E.Views.for(s, p).tablets.length);
  assert.deepEqual(copies(), yes ? [0, 1] : [0, 0]);
  const marks = () => detectSignals(s).filter(x => ["coalition", "tablet-sealed", "pact-with-consequences"].includes(x.kind)).map(x => x.kind);
  assert.deepEqual(marks(), yes ? ["pact-with-consequences", "tablet-sealed"] : []);
  engine.envoyArrivesHome(arrive());
  assert.deepEqual(copies(), yes ? [1, 1] : [0, 0]);
  const submissions = new E.Dict<E.Power, E.TurnSubmission>();
  const actions = [host, sender].map(brain => {
    const board = read(brain);
    assert.equal(board.v.owner.get("ur"), foe);
    assert.equal(brain.coalitions(board).length, Number(yes));
    assert.deepEqual(Tactics.joints(board, brain).map(j => j.target), yes ? ["ashur"] : []);
    const order = E.single(Tactics.make(board, brain).orders.values());
    submissions.set(brain.me, E.newTurnSubmission({ orders: [order] }));
    return order;
  });
  assert.deepEqual(actions, yes ? [E.move("taidu", "ashur"), E.support("nineveh", "taidu", "ashur")]
    : [E.hold("taidu"), E.besiege("nineveh")]);
  const leader = s.scores.filter(r => r.turn === 6).sort((a, b) => b.growth - a.growth)[0];
  assert.equal(leader.power, foe);
  new E.TurnEngine(s).resolve(submissions);
  assert.deepEqual(s.events.filter(e => e.kind === "support").map(e => e.signal), yes ? ["foreign-support:Assyria"] : []);
  assert.deepEqual(marks(), yes ? ["pact-with-consequences", "tablet-sealed", "coalition"] : []);
  console.log(JSON.stringify({ urTurn, sent, heard, answer, actions: actions.map(o => o.type), signals: marks() }));
  return { d, view };
}
assert.deepEqual(probe(4), probe(5));
