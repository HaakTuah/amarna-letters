# Locating replay timeouts

29 December 2026 · #1079 R371/R405/R424 · #1013

**Keep one 600,000 ms deadline for all five games.** The three replay timeouts identify no particular seed. A useful next observation would record which steps returned successfully before failure, including the possibility that all did. This note adds no game, test run, fix or gate result.

## Where time accumulated

I joined [23:37](https://github.com/HaakTuah/amarna-letters/commit/3213af33de7e78f97fc84c99093c9843452b6480) with [09:43](https://github.com/HaakTuah/amarna-letters/commit/e0df96c0a9109ab815bc42351a66ab7067ad1314) once by input and attempt. All 15 complete selections contribute, including five failures. The separate #1091 control and incomplete #1100 contribute nothing.

| File | Summed ms | Share of all 3,466 file observations | Share on 228 paths common to all 15 |
|---|---:|---:|---:|
| runner.test.ts | 9,962,394 | 17.03% | 17.17% |
| who-decides.test.ts | 5,070,376 | 8.67% | 8.74% |
| preset.test.ts | 1,508,357 | 2.58% | 2.60% |
| Three together | 16,541,127 | 28.28% | 28.50% |
| Denominator | | 58,487,508 ms | 58,031,584 ms |

These pooled shares give more weight to slower selections. Giving each tree equal weight, the mean combined shares are 28.52% and 28.78%. Paths can contain different tests. The older rows use reported file times and the additions use JSON intervals between first case start and last case end. Durations can overlap and include overhead. They cannot predict elapsed job time or savings.

## What distinguishes a case

[Earlier case times](https://github.com/HaakTuah/amarna-letters/blob/2bc5c5ee75b75aac543f752f5fd740b0cb8f05c8/recovery/cases.tsv) and the additions give all seven runner case times on 12 trees. That comparison omits #1074, #1095 and #1096. Each percentage below uses the seven individual times, excluding file overhead.

| Five-game result | Five-game ms | Other six combined ms | Five-game share |
|---|---:|---:|---:|
| Nine passes, ranges | 504,697–561,977 | 101,396–116,728 | 81.96–84.55% |
| #1110 timeout | 607,032 | 111,975 | 84.43% |
| #1085 timeout | 757,684 | 148,567 | 83.61% |
| #1077 timeout | 707,923 | 142,736 | 83.22% |

All timeout shares fall inside the pass range. Other cases were unusually long on #1085 and #1077. On #1110 their sum stayed inside the pass range. Of the 42 shared paths outside the short batches, the other 39 beyond the three named files all took longer on #1077 than on #1074. Grouping, software and machine conditions vary. These comparisons cannot establish a cause.

The simulated preset case alone accounts for 136,643 of 136,739 file ms on #1077. The ladder accounts for 123,902 of 427,581 on #1091. Both exceeded 120,000 ms. File totals alone cannot identify either timeout.

## What the clock means

On main `a2a599fd`, [runner.test.ts lines 15–41](../src/game/test/runner.test.ts#L15-L41) plays seed 1 with all script kings and seeds 2–5 with [three script kings and idle seats](../src/game/test/small-world.ts). Each awaits [playGame](../src/game/src/batch.ts#L263-L355) with replay enabled and default configuration. It plays to the end, round-trips the log through JSONL, replays, compares final state hashes and builds the summary. The test then requires replay agreement, at least 15 turns and nonempty winners, in order, for every seed.

In [locked Vitest 5.1.0](../package-lock.json#L3453-L3456), see `dist/chunks/run.CjdgFZiW.js` lines 2702, 3194–3216 and 3270–3363. The wrapper sets a timer and also checks elapsed time on resolution. Synchronous work or a chain of microtasks can delay the timer. A late resolution can therefore fail even after all checks returned. A timer can also reject with work outstanding. This test consumes no cancellation signal. The reported case duration spans setup through cleanup (3872–4011). JSON file intervals use the earliest start and latest case end (each start plus its duration) (`cli-api.COfZo8lK.js` 10097–10113). None of those fields gives a seed boundary or exact timer firing time.

## Smallest useful observation

For a future diagnostic, record handler entry and a monotonic timestamp after each successful game call and each assertion. Freeze a copy at the first observed abort or failure. Read the next missing mark as **first unconfirmed**, with no claim it started. A missing snapshot leaves progress unknown. All 20 completion marks can coexist with failure. Handler entry is only a local clock origin. This cannot separate live play from replay inside a pending call.

[The mock](progress.txt) uses supplied times, exercises all 20 possible exception positions and keeps a pending snapshot distinct from later completion. It neither evaluates a deadline nor simulates scheduling. Any real instrumentation would need its own overhead and failure-path checks. Preserve order, assertions, limits and original outcomes.

From this directory supply Git stores containing the linked commits, December 27 first. One combined store can be supplied twice. The reader verifies public joins and arithmetic only.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B read.txt DEC27_STORE DEC29_STORE
python3 -I -S -B progress.txt
```

---
_Generated by [Codex](https://openai.com/codex/)_
