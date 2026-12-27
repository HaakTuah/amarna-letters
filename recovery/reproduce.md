# Reproducing the architecture readings

Use a clean, disposable, offline Git checkout at `a2a599fd13834691bad610c4e36e6b69e41f92aa` with complete history. Verify the existing project install and both installed core reader sets against their locks. The local readings used compatible Node 24.22.3. They give no clearance for the pinned runtime or hosted jobs. Keep extra scripts and results outside the checkout. The installed shape reader can see non-ignored untracked code.

Check the recovery payloads in their own directory with `sha256sum --check --strict SHA256SUMS`. The manifest lists the other three files. Put just the verified example at `recovery/shape-pilot.json` under the disposable checkout. Run from its root. Keep the baseline read-only. Use no write or initialization flags.

```sh
base=a2a599fd13834691bad610c4e36e6b69e41f92aa
test "$(git rev-parse HEAD)" = "$base" || exit 1
git diff --exit-code HEAD -- checks core || exit 1
sha256sum checks/shape.json checks/shape-baseline.json recovery/shape-pilot.json
SHAPE_BASE="$base" node core/scripts/shape.mjs checks/shape.json
SHAPE_BASE="$base" node core/scripts/shape.mjs recovery/shape-pilot.json
node core/scripts/dose.mjs
node core/scripts/code-shape.mjs --history 500
node core/scripts/code-shape.mjs --history 500 --depth 2
node core/scripts/code-shape.mjs --history 500 --depth 4
git diff --exit-code HEAD -- checks core
```

| SHA-256 input | Expected digest |
| --- | --- |
| Main shape configuration | `ddeefbe95bd3e4a72398dd3645ea745c0ea255e101f6906746b45f31d77b5249` |
| Main exception list | `dd4bab8f9e793d2a1c7cafe7592df91ca5a121a941f50d2b6c2f36136cb6e6f0` |
| Example | `af4a9f09a45d793c2daf37208534465dc5cb25c99a0755c4cf5dd9ced4357a4c` |

## Compare real paths

The default command was also tested by temporarily substituting the example text in a disposable checkout, leaving the Git index at main. It returned zero both with and without the main base. With the base set, it identified a pre-existing raw-input finding outside the named entrance at `src/llm/src/node/file-exchange.ts:83` for `fs.readFileSync`. The old baseline lacks the inputs and skips readers. Existing unlisted-reader findings can be advisory. A zero exit does not establish full coverage.

For a short control put this same text in a fresh `src/batch/src/sample-legitimate.ts` and rerun the named example against the base. Then add the same text as `src/web/src/sample-adapter.ts` and rerun it.

```ts
import { FileExchange } from "@amarna/llm/node";
export { FileExchange };
```

The batch source is permitted. The browser source gets a crossing from web to adapter. In the full comparison three allowed examples together passed. With 13 additional prohibited examples the command exited 1. All 13 paths appeared once in the errors.

| Finding | Count | Examples |
| --- | ---: | --- |
| Undeclared direction | 6 | Web to adapter by value and by type, game to adapter via literal dynamic import, game to engine model, web to game internals or engine test code |
| Bypassed entrance | 1 | Batch to `../../llm/src/node/file-exchange.ts` |
| Platform | 2 | `worker_threads` and `node:worker_threads` from game |
| Package owner | 4 | React from rules, React DOM and the SDK from game, Zod from web |

Three more examples used the same reader in memory. A computed import was uncertain with no resolved target. A URL constructor produced no edge. A browser import from `node:fs` passed the narrow platform list. A broader list including `node:fs`, `node:path`, `node:os` and `node:worker_threads` exposed 42 existing platform findings. The browser worker query also remains unresolved. Package ownership checks pool manifest dependencies, exempt test and tool domains from wrapper ownership, and cannot prove independent installability.

## Reconcile the counts

1. Use `parseConfig`, `standing` and `survey` from [shape.mjs](../core/scripts/shape.mjs) with each configuration, keeping the original tests and code paths. Count `found.reach` as distinct ordered file pairs. Use `systemOf` from [shape-survey.mjs](../core/scripts/shape-survey.mjs) on each end. Count package crossings only for two production paths in different packages. Inspect unresolved imports as well as the pairs. The 743 code files comprise 729 JavaScript and TypeScript files and 14 Python files. The shape reader counts 3,960 functions and 4,436 imports. The exception list contains 392 function findings, 134 cycle edges, five timed tests and one process test. Dose reports 6.3% and no recorded audit.
2. To reproduce the strict comparison in memory, start with the main configuration plus the example alias. Use the six production roots in the table below. Group the four test trees together, the other tools together and the service worker template with web. Longest matching paths win. Filter the survey keys to `inside: `. The SHA-256 of the 297 sorted UTF-8 keys, one LF after each, is `73ed14879245f152df3031c86f255db559442101e687232eea7a71f206f967ef`.
3. For the statement count use the unmodified #1071 / #1096 `scripts/audit.mjs` blob `d007fe358c5678ab25c952821de9b30c2fb8aec4`, available at `02dc2afb57a2934db5298385204a4467b95c1ef5`. In a separate disposable checkout at the same main revision, verify the blob, place it untracked at that path and run `node scripts/audit.mjs`. It reads tracked paths. Compare statement, static value and caller columns separately. For example rules to turn has nine statements, seven static values and seven callers. Count source and resolved target once each for the eight file pairs. The table collapses three repeated sites in batch `measure.ts`, game `rides.ts` and game `tidings.ts`.
4. The installed [folder reader](../core/scripts/code-shape.mjs) is independent of the system map. It reads 4,359 JS/TS import statements and 6,339 functions with tests included. An independent syntax walk found 4,372 statements. The exact difference by source and specifier was eight Playwright loads using `createRequire` and five aliased requires of core tools. The folder reader counts the five Node subpath imports as external. It finds six static file components with cycles, seven including type edges. It reports five folder components at default depth, three at depth two and two at depth four. Neither folder cycles nor file components are counts of production workspace cycles. The 500-commit history retained 497 after the 30-file limit.

| Strict system | Path relative to `src/` | Hypothesized entrance inside that path | Allowed uses |
| --- | --- | --- | --- |
| engine | `engine/src/` | `index.ts` | None |
| game | `game/src/` | `index.ts` | engine |
| llm | `llm/src/` | `index.ts` | engine, game |
| node | `llm/src/node/` | `index.ts` | engine, game, llm |
| web | `web/src/` | `main.tsx` | engine, game, llm |
| batch | `batch/src/` | `main.ts` | engine, game, llm, node |

Use domains rules, computer-players, network, platform, display and platform respectively. Include `src/web/service-worker.template.js` in web. Give tools the engine, game, llm and web directions. Give tests these four plus node and tools. Keep tests and tools without entrances. The web and batch entrances are starting files for this comparison. Neither is a package export. The stricter map and the example answer different questions.

## Selection

The 249 test-path reach digests agreed across main, the example and three variants. Of those paths, 244 had matching digests for sets of 722 files. The installed selector also considers filenames, uncertainty, changed tests and time limits. The [project workflow](../.github/workflows/pages.yml) uses its own path filter and four shards. Never treat these digests as executed tests or permission to omit a shard.

The named example returned zero with the main base. The sole difference in its output from the temporary default substitution was the configuration path shown in the baseline advice. Leave the baseline unchanged.

For a timed check, pass each single path below as `changed` to the installed [selection function](../core/scripts/select-reach.mjs) with the current texts, tests and configuration. Use a fresh process, the standard `hurry` watch for the changed set, current texts as the before images and the `core/` copy. Supply no reach graph, failed paths or pins. These are simulated file changes. They run no tests.

| File treated as changed | Main, selected paths | Example, selected paths |
| --- | ---: | ---: |
| `checks/shape.json` | All 249 | All 249 |
| `src/batch/src/main.ts` | 244 | Time limit |
| `src/game/test/court-hiring.test.ts` | Time limit | 244 |
| `src/llm/src/node/index.ts` | 244 | Time limit |
| `src/llm/src/node/file-exchange.ts` | 244 | 244 |
| `src/web/src/map/zoom.ts` | 244 | 244 |
| `src/batch/test/repeat.test.ts` | 245 | 245 |
| `src/llm/src/index.ts` | 244 | 244 |

All five comparisons that completed on both sides returned identical lists. Three comparisons hit the 3,000 ms budget on one side. The command falls back to all tests when that happens. Those comparisons are inconclusive. For actual Git controls use `SELECT_BASE` set to the first and then second parent of main with `node core/scripts/select.mjs <config> --first off` for each configuration. The first-parent diff included the baseline and selected all 249 paths. The second parent had the identical tree and selected zero.

**Keep the batch replay check.** The 244-path set contains 229 Vitest files. It leaves out `repeat.test.ts` and `pages-workflow.test.ts`. The batch test invokes `scripts/sim.sh`, which starts the batch main module. This indirect link matters even though the main-file example omitted the test. The 245-path set includes the batch test itself when changed. The current project workflow uses a separate filter. These results give no reason to cut its coverage.

---
_Generated by [Codex](https://openai.com/codex/)_
