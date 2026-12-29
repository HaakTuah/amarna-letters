# Step 832 scope on 29 December 2026

Support for #1040 and #1098. Main `a2a599fd13834691bad610c4e36e6b69e41f92aa`, tree `a3d95deb6f319e48cdc55d184bfca0e054322fb7`, core `c8f22cea`. Step 832 is open. The project has neither `.github/types.json` nor `checks/types-baseline.json`. The core copy's own pair does not activate this project. No config, baseline or checker change here.

## What was measured

On native Node 24.22.3, I called the pinned step's `pathsOf` with `ownFiles(root).listed`, then `lint.mjs`'s `directives(root, {paths}, LANGUAGES.typescript)`. I compared the sorted walk to Git's tracked paths matching `types.mjs`'s `CODE` outside top-level `core/`. I ran no compiler, builds, border regeneration, test suites or baseline writer.

| Main checkout | Input to the walk | Result |
| --- | --- | --- |
| No project installation | Fresh 5 paths, as printed in #1040 | 729 unique files, no suppression hits |
| Locked project installation including ignored `src/web/node_modules/` | Same 5 paths | Walk stopped inside Vite before compiler isolation |
| Installed | Fresh 21 paths | 729 unique files, no suppression hits |
| No project installation | Same 21 paths | 729 unique files, no suppression hits |

All three complete walks exactly matched Git. Zero files in the top-level copy, `node_modules` or `src/web/dist`. The game's `src/engine/src/core/` belongs in scope. Sorted paths with one LF after each have SHA-256 `93656098368d31eb1483977a58da9fa17fbc53535933596849d8d4063cd496db`. This includes 50 TSX files and one declaration file, `scripts/notices.d.mts`. A walk does not establish semantic checking of declarations under `--skipLibCheck`.

The five paths are `eslint.config.js`, `scripts`, `sim`, `src` and `vitest.config.ts`. The walk descended into `src/web/node_modules/vite/dist/node/chunks/node.js` (1,399,328 bytes, over `own-read.mjs`'s default 1 MiB). This vendor file belongs to none of the 729. In `types.mjs`, the install check comes first. With the compiler present, the walk runs before the compiler subprocess and its package hiding. Separately, `pathsOf` subdivides directories using Git's ignored paths and defaults to an empty ignored list if that query throws. The first sandboxed Node invocation failed on a preliminary Git subprocess. The successful generation above had working Git. A five-path result alone cannot distinguish a clean tree from unavailable ignored-path evidence.

### Installed result for this tree only

```text
eslint.config.js
scripts
sim
src/batch
src/engine
src/game
src/llm
src/web/csp.ts
src/web/measure.mjs
src/web/script-game.mjs
src/web/scrub.mjs
src/web/season-shots.mjs
src/web/serve-dist.mjs
src/web/service-worker.template.js
src/web/shots.mjs
src/web/smoke.mjs
src/web/soak.mjs
src/web/src
src/web/test
src/web/vite.config.ts
vitest.config.ts
```

The [26 December measurement](https://github.com/HaakTuah/amarna-letters/issues/1040#issuecomment-8084480747) applies to its named inputs. Applying today's generator to `830fe27f`'s tracked names with today's installed layout gives 726 files and 20 paths. Main added `src/game/test/court-hiring.test.ts`, `src/web/test/pages-workflow.test.ts` and `src/web/script-game.mjs`. The reconstructed 20 paths miss only the last. The old diagnostic totals, timings and baseline size have not been remeasured. The Node pin moved from 26.13.0 to 26.14.0 and the core type tool's Node declarations from 26.6.6 to 26.6.11.

## Projections by path only

I applied each public head's added and deleted names from its merge base to main's tracked names in memory, then recomputed the installed paths. Every refreshed set covered the resulting names once. Unions combine filenames only. These are neither merged trees nor compiler results.

| Head | Files | Paths | Relevant edits |
| --- | ---: | ---: | --- |
| #1098 `b208f8b8` | 730 | 21 | New border input test imports three relative `.ts` modules |
| #1085 `5c0fcda3` | 731 | 22 | Scrub tool and test import `src/web/scrub-season.ts`, the one file missed by today's 21 |
| #1093 `93ccd910` | 730 | 21 | New zoom test imports `zoom.ts` |
| #1084 `33abff34` | 729 | 21 | Existing test changes bindings at the same two relative `.ts` paths |
| #1104 `0746efcb` | 731 | 21 | Two new spy tests and a changed consumer add four relative `.ts` imports |
| #1108 `cc7f4096` | 730 | 21 | New report test imports `stand-in-service.ts` |
| #1110 `14a10f6b` | 731 | 21 | Two JSX components change, new helper and test, dynamic `.ts` and `.tsx` imports |
| #1084, #1104, #1108, #1110 | 734 | 21 | No new direct web path |
| All seven | 738 | 22 | Includes the scrub helper |

## Why the map repair needs its own proof

The two project programs use TypeScript 5.9.3 with strict mode, Bundler resolution, explicit TypeScript extensions and web `react-jsx`. Neither lists `scripts/map-borders.ts` as a root. The unused-code finder loads those same programs. With the proposed scope, step 832 includes the generator and invokes TypeScript 6.0.3 with `--ignoreConfig`, NodeNext, ES2024, JS checking, strict off, no JSX or explicit-extension option and isolated Node types. It discards missing bare-package TS2307 reports. This does not discard missing named exports from a relative source. Importing a missed helper cannot cover it either. `measure` keeps findings only from files the walk supplied.

At `scripts/map-borders.ts:15`, main imports three absent values from `features.ts`. Lines 122, 238 and 268 use them for ridges, unclaimed seeds and roads. I compared declarations after dropping line comments and whitespace. #1098 restores `RangeLines` (12 lines), `Wastes` (35 pairs) and `RoadLands` (7 bands) exactly from `836e123f`, parent of the removal. `RiverCourses` matches on all three trees. The generator and saved data blobs are unchanged between main and #1098. The new test directly consumes all three and the river control. Its file mode is 100644. The annotation on `LL` concerns bundling. The patch leaves compiler settings, module modes and checks unchanged.

## Before adoption, still to verify

1. On the actual candidate with working Git, confirm the ignored paths first. Regenerate scope and compare the walk to the independent tracked list in both clean and installed layouts. Reject omissions, extras and duplicates. Reuse the stale 20 and the broad 5 on the installed layout as negative controls. For #1085 compare with and without the direct helper. The check's write path returns before `unpathed`. On an ordinary run with `TYPES_BASE`, a newly omitted tracked file fails there, while one already on the base merits only a note.
2. With the pinned runtime and a legitimate core remedy, examine the actual isolated diagnostics before recording counts. Use the #1098 test's valid explicit imports and #1110's JSX and TSX imports as positive controls for the earlier TS5097, TS17004 and TS6142 conflicts. Require evidence the files were read. Keep the project's own checks and isolation intact. A missing config or compiler, an empty run or the 180-second timeout can produce a passing exit without a measurement.
3. Compare main's broken generator import with #1098's repair. Require the three missing names to be reported on the broken side, absent as errors on the repaired side, and the river valid on both. Keep the targeted tests and isolated byte-for-byte regeneration against blob `6d088f455dcca3b92ef7019fcff5f5c781ae5907`. Never record the missing exports as existing debt. A count by file and code cannot certify those particular names. On a repaired candidate, removing one export in isolation must fail again.
4. Only after resolving those differences, measure the actual adopted tree and recheck against the real base with the existing gate. Check the report for no omitted paths, no stale allowances and no unread files. Recheck each changed input on its eventual tree. No adoption decision follows from this inventory.
