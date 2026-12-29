# Startup rule evidence for #1076 and #1038

First pass on 2026-12-29 at `a2a599fd13834691bad610c4e36e6b69e41f92aa`.
Node 24.22.3 ran `node core/scripts/holders.mjs --own` read-only. The installed list
reports 43 unheld rules, zero scope answers and no list errors. The other 24 keys
fall outside this startup pass.

Both counts: 19 keys in `ownHolders().start` and 19 distinct rows in [evidence.tsv](evidence.tsv).

Count from the repository root with
`node --input-type=module -e 'import { ownHolders } from "./core/scripts/holders-own.mjs"; console.log(ownHolders().start.size)'`.
Seven keys come from `AGENTS.md` and twelve from `docs/builder-rules.md` via `CLAUDE.md:6`.
All matched the first 19 unheld entries in order after the display conversion at
`core/scripts/holders-own.mjs:29,99`. The table retains the raw keys including backticks.
Each has `none` in `checks/holders.json`.

## Reading the evidence

Each line number refers to the file in its key. The proposed `about` values follow
`core/scripts/holders-own.mjs:32-34`. I classified the main obligation of each lead
separately from nested leads. Three apply across comparable games. The other sixteen
depend on this project's files, duties or milestones.

Two partial checks test request content and save consistency. Both are in the
`vitest.config.ts:5` selection used by `scripts/test.sh:13`. Eight indirect controls
test a different condition. Seven examples show practice or guidance. One related
audit samples test costs and one heading overlaps its children. No whole-rule check
or dedicated scheduled audit was established. The monthly inventory at
`core/scripts/look.mjs:134,259` reports the list. Reviews alone do not count
(`core/scripts/holders-own.mjs:68`). These are static traces, with no suites,
games, builds or hosted runs. No live entries changed.

## Separate ruling on the progress file

O30, O33 and O44 in `docs/audits/2026-12-12-core-reading.md` on `origin/pr/1077`
at `6e89f7b65367eeaca5ca8d838880aa58a577e4ed` overlap this pass.
O30 concerns keeping measurements in the queue (`docs/builder-rules.md:9`).
O33 concerns completed items and decisions there (`docs/builder-rules.md:12`).
O44 links the same reporting instruction across `core-manifest.md:34`,
`AGENTS.md:35` and the empty table at `docs/BUILD-PROGRESS.md:68-75`.
The installed order-only rule is at `core/roles/shared/inbox.md:45-51`.
The location of results and completed work remains unresolved independently of
the evidence for running comparisons.

## Independent challenge

Challenged 2026-12-29 by a fresh Codex session. All 19 keys matched. The first
pass missed tests for identifier substitution, a prior bot repair and two
mechanics replacing temporary behavior. It also left two design questions
implicit and gave the version test more weight than its assertions support.

The preceding findings and first six table columns are the first Codex
session's work. Local commit `11dd9e7fc540f45127faf5b42fb825237d538561` is
provenance only. The last column records this challenge, one result per key.
I verified both original checksums and the cited audit entries at the named
revision. The audit is separate evidence outside the main snapshot.

I repeated the read-only inventory and compared each source line, raw key,
display order, live value and proposed scope format. The source is the set
of startup keys in the count above. The reader takes direct Markdown imports
and excludes the core copy (`core/scripts/holders-own.mjs:42-57`). Only the
unheld line prioritizes startup keys. The unanswered line follows file order
(lines 99-105). The count covers recognized bold leads. Plain instructions
and other files read by reference do not automatically get keys.

### What the evidence warrants

- Keep the three wider scopes as proposals for the principles. The exact
  fixture exceptions, local scripts and player assignments still belong here.
  Scope syntax alone establishes no applicability. The shared rule already
  covers strong players (`core/kinds/game/game-design.md:78-82`). Check for
  prior coverage before any referral under `core/scripts/holders-own.mjs:106`.
- Request tests support a partial check. The carrier and treasury tests also
  support a partial check if the finished behavior counts toward the timing
  rule. The inventory regression protects an earlier remedy. It cannot show
  that each new finding was fixed. For the balance rule I would withhold
  credit for version bumps until a check can distinguish changed rules from
  unchanged ones. No whole rule was shown to be enforced.
- The exported title alone may describe. The parser keeps the full paragraph
  as well, so decide how to treat that overlap before labeling it. Evidence
  categories are judgments. `core/scripts/holder-form.mjs:85-92,195-205`
  checks form, paths and counts, without executing the tests. No proposed
  entry was installed. Any change to generated instructions belongs at source
  (`AGENTS.md:60-61`, `core/scripts/holders-own.mjs:103`).

### Open decisions beyond the queue conflict

`docs/BUILD-PROGRESS.md:64-66` already sends both to design.

- Compare appropriate use with always using and never using a feature, with
  a chance threshold (`core/kinds/game/game-design.md:34-44`). The manifest
  at line 33 explicitly defers always using it. The paired seeds in a solo
  benchmark address a different question.
- Reconcile continuation under new rules and a logged transition
  (`core/kinds/game/game-design.md:148,156-159`) with the rejection cases at
  `src/game/test/save-version.test.ts:49-62`. An explicit analysis replay
  does not prove ordinary continuation.

This was a local inventory challenge. It assessed source and assertions only.
No suites, simulations, builds, hosted checks or implementation changes ran.

_Generated by [Codex](https://openai.com/codex/)_
