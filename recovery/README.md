# Which package boundaries can the installed reader hold?

29 December 2026 · #1013 · #1071 · #1079 · [main a2a599fd](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa)

**Keep the map inactive.** The [candidate](boundaries.json) retains the [pilot's 21 systems](https://github.com/HaakTuah/amarna-letters/blob/570e26238135e14eaab7ca54b083d663d4996510/recovery/shape-pilot.json). It takes six directions out of `uses` and names the two shared test helpers as entrances. The purpose is to expose implementation imports that need a decision without granting every caller access to an entire folder. Nothing here changes the installed configuration, its 532 listed exceptions, test selection or the historical audit.

## What actually crosses

| Installed survey on the same files | Main | Pilot | Candidate |
| --- | ---: | ---: | ---: |
| Systems with entrances / systems | 0 / 0 | 9 / 21 | 11 / 21 |
| Files outside a system | 743 | 0 | 0 |
| Resolved source and target pairs | 3,827 | 3,832 | 3,832 |
| Unresolved imports / uncertain files | 21 / 443 | 16 / 443 | 16 / 443 |
| Files checked for direct input calls | 0 | 6 | 6 |
| Findings | 532 | 533 | 552 |

All runs read 743 code files, 3,960 functions and 4,436 imports, with 249 test paths. [The comparison](observe.txt) retained every main and pilot finding by ID and full measured value in the candidate. Comparing main against the saved list required the installed `numbersOf` projection because live function results include a line location. Even then one value differed. [watch](../src/web/smoke.mjs#L175) measured 94 lines against 96 listed, with depth 1 and 12 branches in both. Equal counts alone miss that change.

The pilot adds exactly one finding. The [file adapter reads a reply](../src/llm/src/node/file-exchange.ts#L83) with `fs.readFileSync` outside its [named entrance](../src/llm/src/node/index.ts). The candidate retains it. The old list does not name the inputs reader. The survey reports a call site, without judging validation or a check verdict.

The candidate adds 19 crossing findings over the pilot. These imports already exist. All **248 resolved production pairs between workspaces** and **278 test pairs into their own package implementation** remain permitted. The latter still couple tests to implementation. Of the [297 pairs from the stricter package comparison](https://github.com/HaakTuah/amarna-letters/blob/570e26238135e14eaab7ca54b083d663d4996510/recovery/README.md#where-to-look-first), those 278 explain the difference. The other 19 are visible as undeclared directions here.

| Access removed from the pilot | Possible pairs removed | Observed pairs | What needs a decision |
| --- | ---: | ---: | --- |
| Engine tests to players | 5,400 | 1 | [Press](../src/engine/test/press.test.ts#L2) uses script-mind. The public game export would still leave an engine test dependent on game. |
| Game tests to models | 5,885 | 1 | [People](../src/game/test/people-play.test.ts#L7) uses prompt-economy. Preserve its check of one section. [A quoted phrase can fool a whole-prompt search](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md#a-quoted-phrase-in-the-wrong-section). |
| Adapter to models within LLM | 110 | 4 | [Two types and two value imports](../src/llm/src/node/file-exchange.ts#L10). Routing values through the root [also loaded the SDK](https://github.com/HaakTuah/amarna-letters/blob/8cdb824a66ed6ab199350e4674d3aa7d0a28e24e/recovery/README.md#what-loaded). |
| Tools to model, providers and web | 2,805 + 51 + 6,477 | 1 + 1 + 11 | Links reads learn-more. Browser policy reads the provider entrance directly. Map and mood tools use implementation files. Review actual uses before granting all 51 tools access. |
| Game and web tests to engine tests beyond [support](../src/engine/test/support.ts) | 9,523 + 4,361 | 0 | Keep the common fixtures accessible. |
| Web tests to game tests beyond [small-world](../src/game/test/small-world.ts) | 5,194 | 0 | Keep this helper accessible too. |

Across 743 × 742 ordered pairs of distinct files, the [direction and entrance rule](../core/scripts/shape-survey.mjs#L200) permits 143,674 in the pilot and 103,868 here. It removes 39,806 and adds zero. This calculation excludes other rules, module validity and execution. The comparison is with the pilot. Unlike the [two separate caller systems](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md#two-individual-test-callers), the candidate leaves press and people in their original groups. Their other permissions within those groups remain. The two cross-package implementation directions have zero permitted pairs, down from 115 in that alternative.

## What the controls show

[Ten isolated one-import readings](probes.txt) used real source paths, workspace manifests and empty target modules in memory. The first three take actual statements from main. Assertions check the target and finding kind. No game or test code ran.

- Web frames to the game root, batch main to the Node adapter and the people test to engine support all resolved without findings.
- The reverse type import from game contracts to web frames was a crossing. So was web importing the same adapter as batch.
- Batch reaching file-exchange directly and the people test reaching the press test both resolved and bypassed an entrance (`inside`).
- Bare `@amarna/web` and `@amarna/llm/node-extra` stayed unresolved and uncertain. Web has no package main or root export. `@amarna/game/src/index.ts` reached the permitted entrance with uncertainty despite being absent from the exports map.

The pilot and candidate have identical resolved pairs and uncertain sets. Their file-targeted prefix alias for `@amarna/llm/node` adds exactly five links over main, from batch main and play plus file-character, file-seat and local-play in game tests. The isolated adapter import resolved without uncertainty because alias expansion made it relative. The five full callers still import other package roots. An alias cannot enforce the package exports table. Ten systems still have no entrance. Computed paths, worker URLs, indirect shell calls, runtime ownership and whether tests run independently remain outside this proof.

**Smallest next step.** Review the two helper entrances first. Together they exclude 19,078 possible pairs without blocking an observed link. Verify representative imports in the build as well as the reader before considering adoption. Keep the two cross-package tests and their assertions, examine the adapter read and imports separately, and retain the full test selection. No approval or activation follows.

## Reproduce

Use a clean offline checkout of this recovery commit with parent `a2a599fd13834691bad610c4e36e6b69e41f92aa`, the pilot Git object, Bash, Node 24.22.3 and both locked core reader installs. This is a local reading on a compatible runtime. The project runtime and hosted checks were outside the experiment. Inspect the text before running. Keep the readers as text so the installed survey does not count them as project JavaScript.

```bash
git diff --exit-code a2a599fd13834691bad610c4e36e6b69e41f92aa -- checks core src
(cd recovery && sha256sum --check --strict SHA256SUMS)
pilot=570e26238135e14eaab7ca54b083d663d4996510:recovery/shape-pilot.json
git show "$pilot" | sha256sum
node - < recovery/observe.txt 3< <(git show "$pilot")
node - < recovery/probes.txt
```

Expect pilot SHA-256 `af4a9f09a45d793c2daf37208534465dc5cb25c99a0755c4cf5dd9ced4357a4c`. Stop on mismatch or error. The first reading prints all added IDs, changed measurements and pair counts. The second prints the ten controls. Neither requests a baseline write.

---
_Generated by [Codex](https://openai.com/codex/)_
