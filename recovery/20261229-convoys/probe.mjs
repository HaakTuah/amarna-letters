// Characterization of a2a599f, including its misleading claims. See README.md.
import assert from "node:assert/strict";
import { convoy, Dict, firstGameConfig, move, newGame, newTurnSubmission, TurnEngine, Views, WorldMap } from "@amarna/engine";
import { frameFrom } from "../../src/web/src/session/frames.ts";
import { buildScene } from "../../src/web/src/map/scene.ts";
import { unitWay } from "../../src/web/src/map/art.ts";

const home = "ugarit", island = "arwad", north = "ugaritwaters", south = "sumurwaters";
const map = WorldMap.default;
const sight = {
  Ugarit: [home, north, south], Arwad: [island, north, south],
  Hatti: [north], Byblos: [south], Niya: [home],
};
const observe = (s, frames, p) => {
  const v = Views.for(s, p);
  const body = v.inbox.find(i => i.title === "Movements last season").body;
  const army = v.units.find(u => u.power === "Ugarit" && u.kind === "Army")?.province;
  const outcomes = v.lastSeason.filter(o => [home, north, south, "tyrewaters"].includes(o.province));
  const moves = buildScene(frames, 1, p).moves;
  return { body, army, outcomes, moves };
};
function run(label, march, fleets, origin = home) {
  const s = newGame(76291, firstGameConfig());
  const fleet = at => s.units.find(u => u.province === at && u.kind === "Fleet");
  const army = s.units.find(u => u.province === home && u.kind === "Army");
  const broken = label === "dislodged";
  const attack = broken || label === "repelled";
  if (attack) assert.equal(fleet("bybloswaters").men, 250);
  if (broken) {
    fleet("bybloswaters").men = 2000; // Only controlled change, before season 1.
  }
  const engine = new TurnEngine(s);
  engine.beginTurn();
  for (const [p, expected] of Object.entries(sight))
    assert.deepEqual([home, island, north, south].filter(id => Views.sight(s, map, p).has(id)), expected);
  if (origin !== home) {
    assert(!Views.sight(s, map, "Arwad").has(origin));
    assert(!s.units.some(u => u.province === origin));
  }
  const before = frameFrom(s, 0, null);
  const submissions = new Dict();
  function submit(p, order) {
    if (!submissions.has(p)) submissions.set(p, newTurnSubmission());
    submissions.get(p).orders.push(order);
  }
  if (march) submit(army.power, move(home, island));
  for (const at of fleets) submit(fleet(at).power, convoy(at, origin, island));
  if (attack) submit("Byblos", move("bybloswaters", south));
  const results = engine.resolve(submissions);
  for (const [p, sub] of submissions) {
    assert.deepEqual(results.get(p).rejected, []);
    assert.equal(results.get(p).accepted.length, sub.orders.length);
  }
  assert.equal(s.turn, 2);
  const landed = march && fleets.includes(north) && fleets.includes(south) && !broken;
  const where = s.units.find(u => u.id === army.id).province;
  assert.equal(where, landed ? island : home);
  assert.equal(s.owner.get(island), "Arwad");
  assert.notEqual(s.breached.tryGet(island), "Ugarit");
  assert.equal(s.walls.get(island), 2);
  const after = frameFrom(s, 1, before);
  const seats = Object.fromEntries([...Object.keys(sight), "Tyre"].map(p => [p, observe(s, [before, after], p)]));
  const { Ugarit: u, Arwad: a, Hatti: h, Byblos: b, Niya: n } = seats;
  assert.equal(u.army, where);
  assert.equal(a.army, landed ? island : undefined);
  for (const observer of [h, b]) {
    assert.equal(observer.army, undefined);
    assert(!observer.outcomes.some(o => o.province === home));
    assert(!observer.moves.some(m => m.from === home));
    assert.doesNotMatch(observer.body, /army in Ugarit /);
  }
  if (march) {
    for (const seat of [u, a, n]) {
      assert.match(seat.body, landed ? /crossed by sea to Arwada/ : /did not reach Arwada by sea/);
      assert.equal(seat.moves.find(m => m.from === home).style, landed ? "Attack" : "Bounce");
    }
    assert.match(u.body, landed ? /did not storm them/ : /no convoy carried it across the sea.*stays in Ugarit/);
    assert.doesNotMatch(a.body, /no convoy carried it across the sea/);
    if (landed) {
      // The notices' "inside" language disagrees with forceIn's treatment of an unbreached city.
      assert.match(u.body, /your army stands inside and takes nothing; besiege the city to wear it down/);
      assert.match(a.body, /Your walled city of Arwada: Ugarit's army got within the walls but did not storm them .*it stands inside, and Arwada stays yours unless a siege wears it down/);
      assert.match(a.body, /Ugarit's army in Ugarit crossed by sea to Arwada[.]/);
      assert.match(n.body, /it stands within the walls of Arwada and does not take it/);
      for (const seat of [h, b]) assert.doesNotMatch(seat.body, /walls of Arwada|did not storm/);
    }
    assert.doesNotMatch(n.body, /carried the army/);
    const fleetReports = (body) => (body.match(/carried the army from Ugarit to Arwada/g) ?? []).length;
    for (const seat of [u, a]) {
      const visibleFleets = fleets.filter(at => at === north || at === south);
      assert.equal(fleetReports(seat.body), visibleFleets.length - Number(broken));
      for (const at of visibleFleets) assert.equal(seat.moves.find(m => m.from === at).style, "Convoy");
    }
    for (const at of fleets) {
      const success = !(broken && at === south);
      for (const seat of [n, u, at === north ? h : at === south ? b : seats.Tyre]) {
        const outcome = seat.outcomes.find(o => o.province === at);
        assert.deepEqual([outcome.order, outcome.target, outcome.to, outcome.succeeded], ["convoy", home, island, success]);
        const m = seat.moves.find(m => m.from === at);
        assert.equal(m.style, "Convoy");
        assert.match(m.text, /convoyed the army in Ugarit to Arwada/);
      }
      const observed = at === north ? h : at === south ? b : seats.Tyre;
      assert.match(observed.body, success ? /carried the army from Ugarit to Arwada/ : /was to carry.*but could not/);
    }
    if (attack) {
      assert.equal(fleet(south).power, broken ? "Byblos" : "Arwad");
      assert.equal(b.moves.find(m => m.from === "bybloswaters").style, broken ? "Attack" : "Bounce");
    }
    if (broken) {
      assert.match(a.body, /was to carry.*but could not/);
    }
  } else {
    assert.match(a.body, /in vain: no army moved from/);
    assert.match(b.body, /was to carry.*in vain\./);
    assert.doesNotMatch(b.body, /no army moved from/);
    assert.equal(b.outcomes.find(o => o.province === south).order, "hold");
    assert(!a.moves.some(m => m.style === "Convoy"));
  }
  console.log(label, "army", where, "holder", s.owner.get(island), "convoy lines on map for Hatti, Byblos, Niya",
    ...[h, b, n].map(x => x.moves.filter(m => m.style === "Convoy").length));
  return seats;
}

assert.deepEqual(unitWay("Fleet", north, island), [north, south, island]);
assert.deepEqual(unitWay("Fleet", south, island), [south, island]);
const first = run("north only", true, [north]);
const last = run("south only", true, [south]);
const both = run("both", true, [north, south]);
for (const [p, partial] of [["Hatti", first], ["Byblos", last]]) {
  assert.equal(partial[p].moves.length, 1);
  assert.deepEqual(partial[p].moves, both[p].moves);
  assert.equal(partial[p].body, both[p].body);
}
assert.equal(first.Byblos.moves.length + last.Hatti.moves.length, 0);
run("army holds", false, [north, south]);
run("empty origin", false, [south], "sinai");
for (const at of [home, north, south, island]) assert(!map.areAdjacent("tyrewaters", at));
run("spare", true, [north, south, "tyrewaters"]);
run("repelled", true, [north, south]);
run("dislodged", true, [north, south]);
