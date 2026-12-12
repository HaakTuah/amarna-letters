// #1028. Rescore a local script run without feeding a different par back into the players.
// See docs/rounds/2026-12-12-age-par.md for the run and interpretation.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CURRENT_VERSION, FixedPowers, GameStateSchema, GreatKings, Rng, TurnEngine, deserialize, drawFinalSeason, endChanceAt, finalScore,
  fmt, idNumber, nameFrom, newGameConfig, rankAmong, roundTo, standingOf,
} from "@amarna/engine";

const powers = f => Object.fromEntries(FixedPowers.map(p => [p, f(p)]));
const numeric = (x, y) => x - y;
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const band = t => t < 60 ? 0 : t < 100 ? 1 : 2;
const weight = newGameConfig().sizeWeight;

// Use only the local batch's own --out files. Keep all living rows, including ex-kings,
// characters and new powers. Only starting powers have a reference sample to change.
function gameOf(path) {
  const state = deserialize(GameStateSchema, readFileSync(path, "utf8"));
  assert.equal(state.version, CURRENT_VERSION);
  assert.equal(state.ended, true);
  const capped = state.config.capMax === 7;
  const cap = capped ? { capMin: 7, capMax: 7 } : {};
  assert.deepEqual(state.config, newGameConfig({ pressMode: "structured", ...cap }));
  const engine = new TurnEngine(state);
  const living = engine.scoreboard().filter(x => !x.dead);
  assert.deepEqual(state.winners, [living[0].power ?? nameFrom(living[0].character)]);
  const rows = living.map(({ character, power, performance, size }) =>
    ({ id: idNumber(character.id), power, performance, size }));
  const growth = powers(p => engine.growth(p));
  const history = Array.from({ length: state.turn + 1 }, () => ({}));
  for (const x of state.scores) if (Object.hasOwn(growth, x.power)) history[x.turn][x.power] = x.growth;
  assert.deepEqual(history[state.turn], powers(p => roundTo(growth[p], 4)));
  const firstSeven = state.scores.filter(x => x.turn <= 7);
  const game = { seed: state.seed, turn: state.turn, growth, history, rows, capped, firstSeven };
  const board = score(game, ranks(game));
  assert.deepEqual(board.map(x => [x.id, x.score]), living.map(x => [idNumber(x.character.id), x.score]));
  return game;
}

// Training endpoints follow batch.ts and parResultsSource. Test growth stays unrounded.
export function recorded(x) {
  const summary = roundTo(x, 3);
  return summary > 0 ? Number(fmt(Math.max(0.01, summary), "0.00")) : 0;
}

// A draw can be reused on many boards. Round a training endpoint once.
const rounded = new WeakMap();
function endpoints(values) {
  if (!rounded.has(values)) rounded.set(values, powers(p => recorded(values[p])));
  return rounded.get(values);
}

export function reference(games, turn, exact = false) {
  assert(games.length, "empty reference");
  const values = games.map(g => turn === undefined || turn === g.turn ? g.growth : g.history[turn]);
  const samples = exact ? values : values.map(endpoints);
  return powers(p => samples.map(v => v[p]).sort(numeric));
}

function ranks(game, par) {
  return powers(p => par ? rankAmong(par[p], game.growth[p]) : standingOf(p, game.growth[p]) / 2);
}

export function score(game, performance, sizeWeight = weight) {
  return game.rows.map(x => {
    const rank = performance[x.power] ?? x.performance;
    return { ...x, rank, score: finalScore(sizeWeight, x.size, rank) };
  }).sort((a, b) => b.score - a.score || a.id - b.id);
}

export function nearest(games, turn, count, order = 1) {
  const distance = g => Math.abs(g.turn - turn);
  return games.toSorted((a, b) => distance(a) - distance(b) || order * (a.seed - b.seed)).slice(0, count);
}

export function checks(game, fresh) {
  const pool = fresh.filter(g => g.seed !== game.seed);
  const byBand = pool.filter(g => band(g.turn) === band(game.turn));
  const reached = pool.filter(g => g.turn >= game.turn);
  const near = nearest(pool, game.turn, 30);
  const random = Rng.for(1028, game.seed, "control").shuffle(pool);
  return {
    shipped: undefined,
    pooled: reference(pool),
    raw: reference(pool, undefined, true),
    band: reference(byBand),
    randomBand: reference(random.slice(0, byBand.length)),
    near: reference(near),
    reverse: reference(nearest(pool, game.turn, 30, -1)),
    random30: reference(random.slice(0, 30)),
    season: reached.length ? reference(reached, game.turn) : null,
    randomSeason: reached.length ? reference(random.slice(0, reached.length)) : null,
  };
}

// The rank of a fallen result is useful for comparisons across games. It does not
// put a fallen king on the board as a reigning king.
function result(game, par) {
  const rank = ranks(game, par);
  const board = score(game, rank);
  const first = board[0];
  const pure = score(game, rank, 0);
  const placed = board.filter(x => x.power !== null);
  return {
    rank, first, n: par ? par[FixedPowers[0]].length : undefined,
    tied: first.score === board[1]?.score,
    rounded: fmt(first.score, "0.00") === fmt(board[1].score, "0.00"),
    equalRank: pure[0].score === pure[1]?.score,
    sizeDecides: pure[0].id !== first.id,
    extrapolated: par && par[first.power] && game.growth[first.power] > par[first.power].at(-1),
    perfect: first.rank === 1,
    missing: par && par[first.power]?.at(-1) === 0,
    places: Object.fromEntries(placed.map(x => [x.power, board.indexOf(x) + 1])),
  };
}

const count = (xs, f) => xs.filter(f).length;
const display = x => Number.isFinite(x) ? x.toFixed(3) : "-";
const groups = games => [0, 1, 2].map(b => games.filter(g => band(g.turn) === b));
const who = x => x.power ?? "character";
const wins = (games, method, p) => count(games, g => who(g[method].first) === p);

function summary(games, method) {
  const rows = games.map(g => g[method]);
  if (!rows.length) return;
  const n = rows.map(x => x.n);
  const frequencies = ["tied", "rounded", "equalRank", "sizeDecides", "extrapolated", "perfect", "missing"]
    .map(k => method === "shipped" && ["extrapolated", "missing"].includes(k) ? "-" : count(rows, x => x[k]));
  const changed = count(games, g => g[method].first.id !== g.pooled.first.id);
  const kings = count(rows, x => GreatKings.includes(x.first.power));
  const other = count(rows, x => x.first.power && !FixedPowers.includes(x.first.power));
  const range = method === "shipped" ? "-" : [Math.min(...n), Math.max(...n)].join("-");
  console.log(method, rows.length, range, changed, kings, other, wins(games, method, "character"), ...frequencies);
}

function gaps(games, method) {
  const [early, , late] = groups(games);
  const means = rows => powers(p => mean(rows.map(g => g[method].rank[p])));
  const a = means(early), b = means(late);
  return FixedPowers.map(p => b[p] - a[p]);
}

const rms = values => Math.sqrt(mean(values.map(x => x * x)));

// Shuffle the age labels on the shipped boards together for all 47 powers.
// Do not use this null for estimators trained on the age labels.
function chance(games) {
  const random = Rng.for(1028, 0, "age labels");
  const observed = rms(gaps(games, "shipped"));
  const nulls = Array.from({ length: 999 }, () => {
    const draw = random.shuffle(games).map((g, i) => ({ turn: games[i].turn, shipped: g.shipped }));
    return rms(gaps(draw, "shipped"));
  }).sort(numeric);
  console.log("Age RMS, null p95, p", display(observed), display(nulls[949]),
    (1 + count(nulls, x => x >= observed)) / (nulls.length + 1));
}

function tables(games) {
  console.log("games by age", ...groups(games).map(xs => xs.length));
  console.log("method games n vs-pool great risen character tied rounded pureTie size above perfect noSurvivors");
  for (const key of ["shipped", "pooled", "raw", "band", "randomBand", "near", "random30", "season", "randomSeason"]) {
    summary(games.filter(g => g[key]), key);
  }
  const bins = groups(games);
  const methods = ["shipped", "pooled", "band", "near"];
  console.log("power falls, shipped/pooled/band/near ranks & wins by age, top ten in each method");
  for (const p of FixedPowers) {
    const line = bins.map(xs => count(xs, g => !g.growth[p]));
    for (const m of methods) line.push(...bins.map(xs => display(mean(xs.map(g => g[m].rank[p])))),
      ...bins.map(xs => wins(xs, m, p)));
    console.log(p, ...line, ...methods.map(m => count(games, g => g[m].places[p] <= 10)));
  }
  for (const m of [...methods, "randomBand", "random30"]) {
    console.log(m, "RMS", display(rms(gaps(games, m))));
  }
  chance(games);
}

function examples(games) {
  for (const game of games) {
    console.log("seed", game.seed, "season", game.turn);
    const board = score(game, ranks(game));
    for (const [i, x] of board.entries()) if (i < 2 || ["Egypt", "Babylonia", "Assyria"].includes(x.power)) {
      console.log(i + 1, x.power, game.growth[x.power], x.rank, x.size, x.score);
    }
    for (const method of ["shipped", "pooled", "raw", "band", "near", "reverse", "season"]) {
      const x = game[method];
      if (x) console.log(method, x.n ?? "-", x.rank.Elam, x.places.Elam, who(x.first), x.first.score, x.sizeDecides);
    }
    // Change only the number of Elam's reference games in which it held its ground.
    const n = 100;
    assert.equal(standingOf("Elam", 0) / 2, 0.5, "stress case assumes no Elam survivors");
    for (let k = 1; k <= n; k++) {
      const values = Array(n).fill(0).fill(1, n - k);
      const rank = rankAmong(values, game.growth.Elam);
      const winner = score(game, { Elam: rank })[0];
      if (winner.power !== "Elam") {
        console.log("Elam displaced after", k, "survivors by", who(winner));
        break;
      }
    }
  }
}

// Split by game. A draw holds the same training seeds across all powers and test
// boards, skipping each board's own seed. Repeatability compares independent draws.
function drawNoise(games, n) {
  const random = Rng.for(1028, n, "par draw");
  const changes = [], firsts = powers(() => []);
  const winners = draw => games.map(g => {
    const pool = draw.filter(x => x.seed !== g.seed).slice(0, n);
    const rank = ranks(g, reference(pool));
    return score(g, rank)[0];
  });
  for (let i = 0; i < 100; i++) {
    const a = winners(random.shuffle(games)), b = winners(random.shuffle(games));
    changes.push(count(a, (x, j) => x.id !== b[j].id) / games.length);
    for (const p of FixedPowers) firsts[p].push(count(a, x => x.power === p), count(b, x => x.power === p));
  }
  console.log("reference draw", n, "mean disagreement", display(mean(changes)));
  for (const p of FixedPowers) {
    const xs = firsts[p].sort(numeric);
    console.log(p, "p05-95", xs[9], xs[189], "mean", display(mean(xs)));
  }
}

function edges(games) {
  const ties = games.filter(g => {
    const near = nearest(games.filter(x => x !== g), g.turn, 31);
    return near.length === 31 && Math.abs(g.turn - near[29].turn) === Math.abs(g.turn - near[30].turn);
  });
  console.log("nearest ties, changes", ties.length, count(ties, g => g.near.first.id !== g.reverse.first.id));
  for (const t of [60, 100]) {
    const close = games.filter(g => g.turn >= t - 5 && g.turn < t + 5);
    const changed = (g, select) => {
      const pool = games.filter(x => x.seed !== g.seed);
      const win = age => score(g, ranks(g, reference(select(pool, age))))[0].id;
      return win(t - 1) !== win(t);
    };
    console.log("at", t, "boards, changes by band and nearest", close.length,
      count(close, g => changed(g, (pool, age) => pool.filter(x => band(x.turn) === band(age)))),
      count(close, g => changed(g, (pool, age) => nearest(pool, age, 30))));
  }
}

// No earlier winners are inferred. A season's stored growth says nothing about
// which person reigned then, who else was alive or how much they held.
function trajectories(games) {
  const matched = games.filter(g => g.turn >= 100);
  console.log("same games at successive seasons", matched.length);
  for (const turn of [6, 7, 30, 60, 100]) {
    const cohort = matched.map(g => g.history[turn]);
    const ranksAt = powers(p => cohort.map(x => standingOf(p, x[p]) / 2));
    console.log(turn, "mean shipped ranks", ...FixedPowers.map(p => display(mean(ranksAt[p]))));
    console.log(turn, "positive Elam", count(cohort, x => x.Elam > 0));
  }
  for (const turn of [6, 7]) {
    const reached = games.filter(g => g.turn >= turn);
    const values = reached.map(g => g.history[turn].Elam);
    console.log(turn, "reached, Elam survived, shrank", reached.length, count(values, x => x > 0),
      count(values, x => x > 0 && x < 1));
  }
}

function analyse(paths) {
  const games = paths.map(gameOf).sort((a, b) => a.seed - b.seed);
  assert.equal(games.length, new Set(games.map(g => [g.seed, g.capped].join("-"))).size, "duplicate seed");
  const isExample = g => [509, 574].includes(g.seed);
  const fresh = games.filter(g => !isExample(g) && !g.capped);
  const seven = games.filter(g => g.capped);
  if (seven.length) early(seven, fresh, games.filter(isExample));
  ages();
  if (!fresh.length) {
    const cases = games.filter(isExample);
    for (const g of cases) g.shipped = result(g);
    examples(cases);
    return;
  }
  assert(fresh.length >= 6 && fresh.every((g, i) => g.seed === 1001 + i), "use consecutive seeds from 1001");
  assert(groups(fresh).every(xs => xs.length >= 2), "each age band needs held-out games");
  for (const g of games.filter(x => !x.capped)) {
    for (const [k, par] of Object.entries(checks(g, fresh))) if (par !== null) g[k] = result(g, par);
  }
  examples(games.filter(isExample));
  tables(fresh);
  trajectories(fresh);
  edges(fresh);
  const k = Math.min(30, Math.floor((fresh.length - 1) / 3));
  drawNoise(fresh, k);
  drawNoise(fresh, 2 * k);
}


// The cap changes the last omen. Check the earlier score rows, including the
// last one, against uncapped-by-us play before using these boards.
function validateCaps(capped, fresh) {
  for (const g of capped) {
    const original = fresh.find(x => x.seed === g.seed);
    assert(original && original.turn >= 7);
    assert.deepEqual(g.firstSeven, original.firstSeven);
  }
  console.log("matched seven-season histories", capped.length);
}

function ages() {
  const config = newGameConfig();
  const ages = Array.from({ length: 100 }, (_, i) => drawFinalSeason(i + 101, config).season).sort(numeric);
  console.log("par seed ending draws, earliest and 30th", ages[0], ages[29]);
  let past = 1;
  for (let t = 1; t <= config.capMax; t++) {
    const cap = Math.min(1, (config.capMax - t + 1) / (config.capMax - config.capMin + 1));
    if ([6, 7, 60, 100, 140, 150, 160].includes(t)) console.log(t, "chance to reach", past * cap);
    past *= 1 - endChanceAt(t, config.endMedian);
    if (t === 7) console.log("none end by 7 among 100, 200, 500", ...[100, 200, 500].map(n => past ** n));
  }
}

function earlyResult(games, method) {
  summary(games, method);
  const winner = g => who(g[method].first);
  const shrank = g => g.growth[winner(g)] < 1;
  console.log(method, "shrinking winners, different from shipped, different from season",
    count(games, shrank), ...["shipped", "pooled"].map(m => count(games, g => g[m].first.id !== g[method].first.id)));
}

function early(seven, fresh, cases) {
  const cohort = seven.filter(g => g.seed >= 2001);
  validateCaps(seven.filter(g => g.seed < 2001), fresh);
  assert(cohort.length >= 2 && cohort.every((g, i) => g.seed === 2001 + i && g.turn === 7));
  console.log("seven-season games", cohort.length);
  for (const t of [6, 7]) {
    const elam = cohort.map(g => g.history[t].Elam).sort(numeric);
    console.log(t, "Elam survived, shrank, range", count(elam, x => x > 0), count(elam, x => x > 0 && x < 1),
      elam[0], elam.at(-1));
  }
  for (const g of cases) {
    const par = reference(cohort, g.turn);
    const x = result(g, par);
    console.log(g.seed, "early reference", x.n, "Elam survivors, rank, place, winner, score",
      count(par.Elam, y => y > 0), x.rank.Elam, x.places.Elam, who(x.first), x.first.score);
  }
  const paired = fresh.filter(g => g.turn >= 7);
  const common = paired.length ? { end: reference(paired), same: reference(paired, 7) } : {};
  const half = Math.floor(cohort.length / 2);
  const training = reference(cohort.slice(0, half));
  for (const g of cohort) {
    const others = cohort.filter(x => x !== g);
    const methods = { shipped: undefined, pooled: reference(others), raw: reference(others, undefined, true), ...common };
    for (const [m, par] of Object.entries(methods)) g[m] = result(g, par);
  }
  const methods = ["shipped", "pooled", "raw", ...Object.keys(common)];
  console.log("method games n vs-pool great risen character tied rounded pureTie size above perfect noSurvivors");
  for (const m of methods) earlyResult(cohort, m);
  console.log("power, wins by method", ...methods);
  for (const p of FixedPowers) console.log(p, ...methods.map(m => wins(cohort, m, p)));
  const holdout = cohort.slice(half);
  for (const g of holdout) g.split = result(g, training);
  for (const m of ["shipped", "split"]) earlyResult(holdout, m);
  const dropped = (xs, a, b) => count(xs, g =>
    g.growth[g[a].first.power] < 1 && !(g.growth[g[b].first.power] < 1));
  console.log("split shrink flips down/up", dropped(holdout, "shipped", "split"), dropped(holdout, "split", "shipped"));
  if (paired.length) console.log("paired shrink flips down/up", dropped(cohort, "end", "same"), dropped(cohort, "same", "end"));
}

if (import.meta.main) analyse(process.argv.slice(2));
