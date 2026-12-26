// #1028. A comparison must never train on its test game or quietly give tied firsts to the first power.
import assert from "node:assert/strict";
import test from "node:test";
import { FixedPowers, rankAmong } from "@amarna/engine";
import { checks, cohort, nearest, recorded, score } from "./age-par.mjs";

const vector = value => Object.fromEntries(FixedPowers.map(p => [p, value]));

test("endpoints, season and same-size controls leave the target seed out", () => {
  const held = { seed: 1, turn: 7, growth: vector(9), history: { 7: vector(9) } };
  const early = { seed: 2, turn: 6, growth: vector(0), history: {} };
  const late = { seed: 3, turn: 60, growth: vector(2), history: { 7: vector(1.2346) } };
  const par = checks(held, [{ ...held }, early, late]);
  assert.deepEqual(par.pooled.Elam, [0, 2]);
  assert.deepEqual(par.band.Elam, [0]);
  assert.deepEqual(par.season.Elam, [1.24]);
  assert.equal(par.randomBand.Elam.length, par.band.Elam.length);
  assert.equal(par.randomSeason.Elam.length, par.season.Elam.length);
  assert.equal(recorded(0.001), 0.01);
  assert.equal(recorded(0), 0);
});

test("equal distances use seed order at the cutoff, reversed in the sensitivity check", () => {
  const pool = [{ seed: 2, turn: 6 }, { seed: 1, turn: 8 }];
  assert.equal(nearest(pool, 7, 1)[0].seed, 1);
  assert.equal(nearest(pool, 7, 1, -1)[0].seed, 2);
});

test("a rising power or a character can beat a king, size and numeric id can each decide a tie", () => {
  const game = { rows: [
    { id: 10, power: "Elam", size: 1, performance: 1 },
    { id: 2, power: null, size: 0.1, performance: 1 },
    { id: 3, power: "risen", size: 0.2, performance: 1 },
  ] };
  const perfect = { Elam: rankAmong([0, 0], 0.01) };
  assert.equal(score(game, perfect)[0].power, "Elam");
  assert.equal(score(game, perfect, 0)[0].power, null);
  assert.equal(score(game, { Elam: rankAmong([0, 1], 0.01) })[0].power, "risen");
});

test("the same complete seed block is used regardless of file order", () => {
  const games = [{ seed: 10 }, { seed: 9 }];
  assert.deepEqual(cohort(games, 9, 2), [games[1], games[0]]);
  assert.throws(() => cohort(games, 9, 3));
  assert.throws(() => cohort([games[1], games[1]], 9, 2));
});
