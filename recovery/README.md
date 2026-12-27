# Which dependencies can the installed checks see?

[Main a2a599fd](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa) · 27 December 2026 · [Installed core c8f22cea](../core-manifest.md) · #1079, #1071, #1049

**Main declares no systems.** The installed shape check counts imports and existing problems, but it cannot reject a browser dependency on the Node adapter by system direction. The [inactive example](shape-pilot.json) catches that dependency while accepting the same import from batch. Both results were measured in an isolated copy on compatible Node 24.22.3. The configuration in `checks/`, all 532 listed exceptions and the source tree are unchanged.

## Package boundaries

There are five workspaces. The production count below uses only TS and TSX under `src/<package>/src/`. Each link is a distinct directed pair of files, including type imports. Repeated imports of the same file count once.

| Package | Files | Entry in the package manifest | Resolved links out to other production packages with the example |
| --- | ---: | --- | --- |
| engine | 172 | Root export to `src/index.ts` | None |
| game | 80 | Root export to `src/index.ts` | 76 to engine |
| llm | 59 | Root to `src/index.ts`, `./node` to `src/node/index.ts` | 47 to engine, 12 to game |
| web | 127 | Application with no package export | 79 to engine, 14 to game, 7 to llm |
| batch | 6 | Main module `src/main.ts`, no exports map | 4 to engine, 3 to game, 4 to llm root and 2 to its Node entry |

These 444 files contain 251 cross-package statements from 212 callers, or **248 distinct pairs**. The production package graph is acyclic. The counts describe imports in the files, not the dependency fields in the manifests. For example, game and batch import other workspaces even though they have no dependency lists. Tests and tools have their own directions.

On the same main tree the stock map resolves 246 of these pairs. The reader does not follow the LLM exports table to `@amarna/llm/node`. A file-targeted prefix alias adds just five links, from batch `main.ts` and `play.ts` and the three game tests `file-character`, `file-seat` and `local-play`. Those callers also import workspace roots with exports maps, so all five still have uncertain resolution elsewhere. The alias cannot validate package exports or the legality of suffixes.

## What the example measures

| Installed shape reader | Main | Inactive example |
| --- | ---: | ---: |
| Supported code files | 743 | 743 |
| Files without a system | 743 | 0 |
| Systems with a declared entrance / all systems | 0 / 0 | 9 / 21 |
| Distinct resolved links across all files | 3,827 | 3,832 |
| Imports that lead nowhere the reader can tell | 21 | 16 |
| Files marked uncertain | 443 | 443 |
| Files checked for known raw input calls outside entrances | 0 | 6 |
| Listed cycle edges | 134 | 134 |
| Listed exceptions / functions and imports read | 532 / 8,396 | 532 / 8,396 |

- **Engine.** The public index uses primitives, the saved model and resolution. Resolution groups rules and turn together. At a finer cut there are nine statements from rules back to turn, eight file pairs, versus 195 statements in the other direction. Splitting turn away and allowing only turn to use rules exposed the eight reverse pairs.
- **Game.** The public index uses play, computer players, seats and threads. The two single-file contracts let both play and the players use them. Grouping only by folder hides this distinction. The top-level game folder and bots directory import each other 58 and five times.
- **LLM and applications.** The root, provider list, models and Node adapter are separate. Batch can use the adapter. Web can use the root and has a distinct IndexedDB storage file. Local storage elsewhere remains outside that small boundary. Models own the SDK and Zod. Web owns React and React DOM. Both worker-thread spellings are platform-bound. Other built-ins remain largely unchecked.
- **Supporting files.** Four groups cover 247 test code files. Tools cover 51 files including ten web tools. The service worker template belongs to web. The selector also sees two non-code fixtures, for 249 test paths in total. Vitest discovers 231 test files here.

The example observes 2,112 cross-system pairs in 62 directions. Every declared direction has a caller. These permissions apply to future callers too. In particular, allowing the adapter to use models and allowing two tests to cross into other packages' internals is too broad to treat as settled policy. The twelve systems without entrances leave internal imports and raw input outside that part of enforcement. All three kind locations are advisory. A change spanning players, providers and web with only providers and web named in the issue exposed the missing players declaration in the installed systems report.

## Where to look first

A **separate stricter comparison** with one entrance for each production area and a separate Node entry found 297 links past an entrance.

| Source | Pairs | Meaning |
| --- | ---: | --- |
| Tests inspecting their own package | 278 | 14 engine, 130 game, 134 web |
| Tests inspecting another package | 2 | Engine `press.test.ts` reaches game `script-mind.ts`. Game `people-play.test.ts` reaches LLM `prompt-economy.ts`. |
| Tools | 13 | Five callers, including the browser policy tool and the links script |
| Node adapter | 4 | Two type and two value imports from `file-exchange.ts` into the ordinary LLM implementation |

The test rows cover 102 distinct callers together. Three pairs come from import expressions in the browser tests. The type lookup and dynamic load in `hold.test.ts` share one pair. A reconstruction from `830fe27f` matches the earlier #1079 count of 276 test pairs. All four additional pairs come from `court-hiring.test.ts`. The adapter links stay inside one workspace. They do not inflate the 248 production package pairs.

**Next step for #1079.** Review the two cross-package tests and the four adapter imports individually. Combining models with the LLM root in a second variant raised raw-input coverage from six to 61 files and exposed five existing bypasses, including the game test. Check the effect on module loading before redirecting value imports through the root. For #1049 use the eight rules-to-turn pairs to choose a small behavior comparison. The [court experiment](https://github.com/HaakTuah/amarna-letters/commit/bb814c3bd94bfd3db1f8a0f6f35078efb7676502) removed four measured cycle edges but moved two registrations and changed which internal import could initialize first. Preserve those observations when comparing behavior. No baseline refresh, audit credit or activation follows from these measurements.

[Reproduce the readings and see the limits](reproduce.md) · [File hashes](SHA256SUMS)

---
_Generated by [Codex](https://openai.com/codex/)_
