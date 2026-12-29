// Run from the repository root with Node 24.22.3. No saved game, network or model.
import assert from "node:assert/strict";
import { Dict, PowerValues, alive, dispatch, firstGameConfig, newAuthority, newClause,
  newGame, newGreetingOptions, newHostReply, newTurnSubmission, payFee } from "@amarna/engine";
import { GameRunner, ScriptMind, TemplateNarrator } from "@amarna/game";

const home = "Egypt", host = "Byblos", absent = PowerValues.filter(p => p !== home && p !== host);

async function run(name, last, { gold = 10, noInventory = false, payAt } = {}) {
  const s = newGame(1, firstGameConfig({ absent }));
  assert.deepEqual(alive(s), [home, host]);
  const c = s.characters.find(x => x.name === name && x.employer === home);
  const { fee, advance, untilTurn } = c.contract;
  const treasury = p => s.treasuries.get(p).gold;
  assert.deepEqual([treasury(home), c.earned.fees, c.contract.errand, c.contract.payOnDone], [900, advance, null, true]);
  const rows = {};
  const tehip = s.characters.find(x => x.name === "Tehip-tilla" && x.employer === home);
  let audience;
  const seat = {
    label: "Orders",
    async hostAudience(a) {
      audience = [s.turn, a.inventory, a.goldStated, a.goldWeighed];
      return newHostReply({ end: true });
    },
    async decide(v) {
      if (v.power !== home) return newTurnSubmission();
      const t = v.turn, person = [...v.court, ...v.known].find(x => x.id === c.id);
      const sent = v.letters.find(x => x.envoyId === c.id);
      const k = c.contract;
      assert.equal(v.gold, treasury(home));
      assert.equal(person.owed, c.owed.tryGet(home) ?? null);
      if (k) {
        assert.deepEqual([k.fee, k.advance, k.untilTurn], [fee, advance, untilTurn]);
        assert.deepEqual([person.fee, person.advance, person.contractUntil, person.payOnDone, person.errandWhere],
          [fee, advance, untilTurn, k.payOnDone, k.errand?.where ?? null]);
      }
      rows[t] = { gold: v.gold, job: person.term, duty: c.duty, done: k?.errand?.done,
        visibleDone: person.errandDone, fees: c.earned.fees, owed: person.owed, due: c.owedDue.tryGet(home),
        court: [v.fees, v.feesDue, v.feesOwed], broken: v.broken, tehipFees: tehip.earned.fees,
        notices: v.inbox.filter(i => i.subject === c.id).map(i => i.title),
        sent: sent?.gold, reported: sent?.reportedTurn };
      const orders = [];
      if (t === 1 && gold !== null) {
        assert.equal(v.prices.get("inventoryFee"), 20);
        if (payAt) orders.push(payFee(c.id, false));
        orders.push(dispatch(c.id, host, "", { gold, noInventory, purityPercent: 100,
          clauses: [newClause({ kind: "wellWishes" })], greeting: newGreetingOptions(),
          authority: newAuthority({ show: true, seal: false }) }));
      }
      if (t === payAt) orders.push(payFee(c.id));
      return newTurnSubmission({ orders });
    },
  };
  const game = new GameRunner(s, new Dict(alive(s).map(p => [p, seat])), new ScriptMind(), new TemplateNarrator());
  for (let t = 1; t <= last; t++) {
    await game.playTurn();
    Object.assign(rows[t], { after: treasury(home), host: treasury(host), earned: c.earned.fees, motion: c.duty });
  }
  const trail = s.trails.find(x => x.envoyId === c.id);
  return { rows, audience, delivered: trail?.goldDelivered, fine: trail?.goldFine, fee };
}

const idle = (await run("Ramose", 14, { gold: null })).rows;
assert.deepEqual([idle[13].fees, idle[14].fees, idle[14].job], [72, 144, ""]);
assert.deepEqual([idle[7].tehipFees, idle[8].tehipFees], [39, 78]);
console.log("Idle T1,2,3,7,8,13,14", [1, 2, 3, 7, 8, 13, 14].map(t => idle[t].gold), idle[1].court);
console.log("Envoy, options, after T1, T2, T3, last close, T3 [rate, future, unpaid], host [turn, inventory, stated, weighed]");
for (const [name, last, advance, debit, received, opts] of [
  ["Ramose", 14, 72, 30, 10, {}], ["Tehip-tilla", 8, 39, 30, 10, {}],
  ["Ramose", 3, 72, 0, 0, { gold: 0 }], ["Ramose", 3, 72, 10, 10, { noInventory: true }],
  ["Hatip", 3, 58, 30, 9, {}], ["Ramose", 3, 72, 30, 10, { payAt: 3 }],
  ["Ramose", 4, 72, 30, 10, { payAt: 4 }],
]) {
  const { rows, audience, delivered, fine, fee } = await run(name, last, opts);
  const { 1: a, 2: b, 3: c } = rows;
  assert.deepEqual([a.gold, a.after, b.gold], [914, 914 - debit, idle[2].gold - debit]);
  assert.deepEqual([a.motion, b.duty, b.done, b.visibleDone, b.fees, b.owed, c.job],
    ["EnvoyOutbound", "EnvoyHomebound", true, false, advance, null, ""]);
  assert.deepEqual([b.sent, b.reported, c.sent, c.reported], [opts.gold ?? 10, null, opts.gold ?? 10, 3]);
  assert.deepEqual([audience, delivered, fine, b.host - idle[2].host],
    [[2, debit === 30, received, received], received, received, received]);
  assert.ok(c.notices.includes("A job done"));
  if (opts.payAt) {
    assert.deepEqual([c.gold, c.fees, c.owed, c.due, c.broken], [912, 72, 72, 3, 0]);
    assert.deepEqual([rows[last].earned, rows[last].broken], [144, last === 4 ? 1 : 0]);
    if (last === 4) assert.deepEqual([rows[4].owed, rows[4].due], [72, -1]);
  } else {
    assert.deepEqual([c.gold, c.fees, c.owed], [idle[3].gold - debit - (fee - advance), fee, null]);
    if (last > 3) assert.equal(idle[last].gold - rows[last].gold, debit);
  }
  console.log(name, opts, a.after, b.gold, c.gold, rows[last].after, c.court, audience);
  if (last > 4) console.log(a.job, "→", b.job, "· last term turn", rows[last - 1].gold);
}
