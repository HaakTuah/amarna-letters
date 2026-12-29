# Batch comparisons can describe a split that never happened

Recovery evidence for #1079 R237/R244 and [#1071, question 10](https://github.com/HaakTuah/amarna-letters/blob/1175cee3a89956cee354bca325ed437aca023c1a/docs/audits/2026-12-12.md#L278-L285).
Source at `a2a599fd13834691bad610c4e36e6b69e41f92aa`. Paths below start in `src/`.
This concerns possible invocations. It establishes nothing about flags used in any past study.

## What the runner would compare

`batch/src/options.ts:34–59,129–132,188–228,473–476,495–498` sets independent switches.
Repeated half flags are idempotent. A global disable and its half flag survive in either order.
The default is 20 games from seed 1, all script leaders, no split, clause play and planning on.
The table assumes those leaders, ordinary mode and at least one completed result.
On/off means the indicated script decision is eligible, subject to its other conditions.

| Arguments | Current / other | Heading in `batch/src/main.ts` |
| --- | --- | --- |
| `--null-half` | Clauses on / on, same script settings | Null, correct |
| `--clause-play-half` | Clauses on / off | Clause, correct |
| Both above in either order | Clauses on / off | Null **and** clause, identical figures. False control |
| `--no-clause-play --clause-play-half` | Clauses off / off | Clause, no contrast |
| `--no-clause-play --inventory-play-half` | Inventory switch on / off, permission to omit inventory off / off | Inventory, no contrast |
| `--no-inventory-play --inventory-play-half` | Inventory switch on / off, clauses on / on | Inventory, split survives |
| `--plan-ahead-half` alone or with `--sleep on` | Scheduling off / off | Planning, no contrast |
| `--sleeping-scripts --plan-ahead-half` | Scheduling on / off | Planning, correct |
| Previous row with `--sleep off` or `--no-plan-ahead` | Scheduling off / off | Planning, no contrast |

**One assignment.** The root `scripts/sim.sh` forwards arguments to `batch/src/main.ts:18`.
For these splits `batch/src/play.ts:284–305,375,459` resets the roster and selects current when
`(index + seed % 2) % 2 === 0`, with seed equal to start plus job index.
Of 47 starting powers (`engine/src/model/power.ts:7–55,97–105`), seed 1 selects 23 including
Hatti, seed 2 selects 24 including Egypt. The same holds for −3 and −2 respectively.
Null requests the partition. It neither resets switches nor produces a second run.
`main.ts:148–184,209–214,265–268` passes the same summaries and sets to each requested heading.
`game/src/batch-report.ts:295–318` groups by membership alone. Two enabled features on this
partition give one joint comparison, even if both headings print.

**Clause and inventory.** In `game/src/bots/`, `script-leader.ts:150,217–223` calls the letter and
audience logic. `statecraft-audiences.ts:176` calls `answerLetter`, gated at `statecraft-clauses.ts:23`
by `statecraft-reading.ts:22–23` (global on AND permitted seat). Scripts still write structured letters when this gate is off. Both uses of `bare` in `statecraft-letters.ts:339,467,549–563` require
clause play and inventory play. The inventory half sets global off and excludes the complement,
so current remains eligible even with its own disable (`play.ts:298,304`). The road gate instead
respects global off (`play.ts:294,305`, `roads.ts:21`). A uniform rule for all negative flags would
change working splits.

**Planning.** `llm/src/seat-setup.ts:288–316` supplies ordinary scripts. Sleep is enabled by default
(`engine/src/model/config.ts:194`), but those seats need the wrapper at `play.ts:390–396`.
`game/src/runner.ts:223–232,816–828` registers live sleepers by seat capability and calls the seat.
`engine/src/rules/views.ts:251–253` sets the sleep bit. `script-leader.ts:213` calls `ahead.ts:25–28`,
which also requires that bit, global planning and seat membership. Eligibility never guarantees an order.

**Mode matters.** `--focus Hatti` fixes current to one seat regardless of parity.
Focus or `--versus baseline` also replaces the wrapped dictionary with original current seats
and frozen opponents (`play.ts:397–400`). Ordinary scripts then lose sleep capability even with
`--sleeping-scripts`, and this is no null comparison. `--versus solo` takes separate jobs and exits
before these headings (`main.ts:119–145`). The last versus mode wins. Mixed, file, fallback and
shadow seats require separate treatment. A membership label alone proves no script acted.

## Ordered token trial and next step

From the checkout root with Node 24.22.3, run `node --input-type=module < recovery/parse.txt`.
All 43 selected comparisons matched the existing parser through a non-strict token adapter.
This isolates argument handling with the real parser, defaults and presets, a leader map for
preset application and stubs for unused setup imports. It reuses the existing switch for semantics
and captures exit, help and errors. It tests neither a replacement parser nor the runtime gates.

- `--plays small --preset free` yields large. Repeat `--plays small` at the end and it yields small,
  with identical Node values objects. Preserve token order, explicit negatives and repeated providers.
- Strict parsing rejects separate signed seeds and preempts early help in `--help --bad`.
  Node also accepts `--seed=2` and bare `--` where this CLI exits 1. Non-strict tokens still need
  raw spelling, positional, first-error and terminator checks. Today `--seed --null-half` consumes
  the flag as a value and yields NaN. Treat malformed-input changes separately.

First pin the table in small parser and seat-selection tests. When changes are authorized, derive
headings from effective seat settings. Suppress misleading comparisons with a reason, identify joint
splits once and preserve valid switches. Keep a parser migration separate. Existing
`batch/test/repeat.test.ts:18` exercises none of these combinations. The run hold limited this check to static tracing and
isolated parsing. No games, build, suite, product changes or helpers.

Generated by Codex
