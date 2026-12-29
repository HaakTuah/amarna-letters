# Local checks for the four changes together

**Failed** · 235 of 235 files have reports from 20 batches as of 2026-12-29 11:40:22 UTC. Of those files, 232 passed, two failed and one was skipped. Vitest reported **1,920 passes, 6 failures and 1 skip**. The web memory probe requires `AMARNA_PROBE`, which was unset. This includes the [previous result](https://github.com/HaakTuah/amarna-letters/blob/66aae4d03fa66d33e489f0aa19a28d485b65009a/recovery/README.md). Count each file once.

## Failures

- **Five setup failures** in `src/web/test/pages-workflow.test.ts`. Two other cases in that file passed. Each failure reported `Error: spawnSync git EPERM` at line 72, where the test starts `git init` in a temporary directory. The five cases stopped after 30–74 ms, before the workflow selection assertions. The separate control below reached those assertions.
- `src/game/test/runner.test.ts` had 6 passes and 1 failure. “Script games finish and replay exactly” timed out at 654,879 ms against a 600,000 ms limit. Vitest reported `Error: Test timed out in 600000ms.`

The timeout records elapsed time at failure. It leaves completion time and cause unknown.

## Separate workflow control

All seven cases in the unchanged Pages file passed in a [separate control](control.tsv) on TR outside the sandbox, where Git could create the temporary fixture. Vitest started at 10:36:34 UTC between long-01 and long-02, using CPUs 0–3 and one worker. The file took 955 ms. No workflow was dispatched. These seven results are excluded from every suite total above and leave the original five failures intact. The control’s private JSON report has SHA-256 `0a0a4f0035a8fa7f51d708dd9e1b48d933330a690f8694641e15d85638b58c63`.

## Which source ran

The local projection combines #1084, #1104, #1108 and the #1110 correction in that order. Its tree `54972f21b9c1346f19787c8e0e571097be7c3c26` differs from `a2a599fd13834691bad610c4e36e6b69e41f92aa` at 26 paths. I reconstructed TR using the [input commits and merge bases](https://github.com/HaakTuah/amarna-letters/blob/cf5ba74dd91440e7fcfce590b5311d23b8584082/recovery/trees.txt) with Git 2.56.1. In a clean clone I put TR in the index and working tree, leaving HEAD at the main commit M. I checked both against TR before and after each batch.

Vitest listed the [235 tracked test files](files.tsv) selected by the unchanged configuration. One is in batch, 86 in engine, 100 in game and 48 in web. Their modes, blob IDs and paths match the [recorded inventory](https://github.com/HaakTuah/amarna-letters/blob/dc81ad0f514689f3943e1b505a520991da3d318b/recovery/inventory.tsv). This selection is separate from all 16 earlier inputs. No earlier test result contributes to these counts.

## Local procedure

- Native Node 24.22.3, npm 11.19.1 and Vitest 5.1.0. Root install via `npm ci --offline --ignore-scripts --no-audit --no-fund`. The core install lacked marked 18.4.1 in the offline cache. I reused a local installation with the identical core lock and checked all eight production packages against its versions, URLs and integrity metadata.
- All [six static steps](static.tsv) from `scripts/test.sh` returned 0 when run individually. The first copies attempt stalled on Git’s empty standard input in the sandbox. I stopped that attempt with no result and completed the same check outside the sandbox. Pointers and reading size also ran outside it. The local reader counted 131 pointers and 867 names, with 12 forms it could not read. No Lychee or heading checks ran. `POINTERS_BASE` was unset.
- For each completed [batch](batches.tsv), pass its file paths in table order to `node node_modules/vitest/vitest.mjs run --maxWorkers=1 --reporter=json --outputFile=REPORT`. Use a fresh report path each time. I also recorded durations from Vitest’s case and module callbacks and limits from the case options. Each listed result comes from one run of the complete file, without case filters or changes to the limits. The default case limit is 120,000 ms. Individual overrides remain in effect.
- One Vitest worker at a time. The short batches used CPUs 0–1. The pointer, reading and version checks overlapped the first on CPUs 2–3. Browser work could also use those CPUs during short batches. Batch long-01 used CPUs 0–2 while a separate browser study could use CPU 3. I used CPUs 0–3 for the subsequent batches. A package inventory could run on CPU 4 during model-layer. A supervisor collected leftover children. These windows establish no overlap between the reported Vitest batches. They cannot rule out other machine activity.

These local results leave hosted checks, browser work, reviews and merge decisions separate. I requested no hosted run, live model call or paid game.

## Check the tables

File times are module durations. [Selected cases](cases.tsv) include each batch’s longest case, cases lasting at least 60 seconds, skips, every case in a failed file, the light alerts case, the ladder replay and every runner case when observed. Durations are rounded milliseconds. A dash marks an unavailable value. Private report and log hashes identify the originals. They cannot authenticate the test outcomes without the originals.

From this directory, check the public files and recompute membership, totals, windows and the test inventory with Python 3.11 or newer. Add the optional path only for a Git store containing the projected tree.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B check.txt
python3 -I -S -B check.txt /path/to/store
```

---
_Generated by [Codex](https://openai.com/codex/)_
