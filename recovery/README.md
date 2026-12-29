# Restored local test results

By 10:12:41 UTC on 2026-12-29, 63 complete reports on the original PR heads recovered **all 163 missing file results** in the [23:37 handover](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md). The new reports contain 1,474 passes, 4 failures and 0 skips. The [outstanding file table](missing.tsv) now contains only its header. All planned files now have a result.

| Input | Tree | New files | All observed | Passed | Failed | Skipped | Status |
|---|---|---:|---:|---:|---:|---:|---|
| #1085 | `7b093863` | 42 | 230/230 | 1894 | 1 | 1 | failed |
| #1095 | `fc709dc7` | 37 | 229/229 | 1888 | 0 | 1 | passed |
| #1077 | `7a81016b` | 42 | 228/228 | 1883 | 2 | 1 | failed |
| #1100 | `404ded62` | 42 | 229/229 | 1887 | 1 | 1 | failed |

This receipt includes all 158 files in [the preceding cumulative result](https://github.com/HaakTuah/amarna-letters/blob/e0df96c0a9109ab815bc42351a66ab7067ad1314/recovery/README.md). Add the new counts in this receipt only once to the 23:37 handover. Across all 16 selections the result is 3,695 of 3,695 file observations, 30,460 passes, 6 failures and 16 skips. These are repeated observations on different trees. The 18 passes in the separate #1091 control remain excluded. Eleven selections passed their full local lists and five have failures. #1077 has two failures. The [two earlier timeouts and interrupted attempts](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md) stand. An incomplete run earns no coverage.

## New local failures

- **#1085 · `src/game/test/runner.test.ts`** recorded 6 passes and 1 failure. “Script games finish and replay exactly” timed out at 757,684 ms against 600,000 ms. Vitest reported `Error: Test timed out in 600000ms.`
- **#1077 · `src/game/test/preset.test.ts`** recorded 4 passes and 1 failure. “Haiku kings play through the simulated api” timed out at 136,643 ms against 120,000 ms. Vitest reported `Error: Test timed out in 120000ms.`
- **#1077 · `src/game/test/runner.test.ts`** recorded 6 passes and 1 failure. “Script games finish and replay exactly” timed out at 707,923 ms against 600,000 ms. Vitest reported `Error: Test timed out in 600000ms.`
- **#1100 · `src/game/test/runner.test.ts`** recorded 6 passes and 1 failure. “Script games finish and replay exactly” timed out at 691,474 ms against 600,000 ms. Vitest reported `Error: Test timed out in 600000ms.`

The totals retain every failure. A timeout does not identify the cause or show how long the case would have taken to complete. The preset test uses a simulated service.

The same preset test file ran on all four heads. The case passed in 97.042 seconds on #1100, 105.451 on #1095 and 110.119 on #1085. Each ran without another recorded Vitest job in this receipt. #1077 and #1100 differ in bot code and dependency locks. Other machine activity could also differ. These are separate observations and cannot resolve the #1077 timeout.

## Replay and decision timings

I compared the [recorded inputs](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/inputs.tsv), checking the path, mode and blob fingerprints after applying the listed changes to each foundation. All 16 have the same `runner.test.ts`, `small-world.ts`, game test `io.ts`, engine test `support.ts` and Vitest configuration. I also compared every tracked file under the engine, game and LLM packages’ `src/` directories and the root lockfile.

- Those three directories and the lockfile match #1085 on #1091, #1093, #1098, #1095, #1096 and #1100. This comparison excludes unrelated scripts, web sources and npm settings.
- The #1110 integration differs in `claims.ts`, `bots/errands.ts` and `bots/statecraft-court.ts`. Its lockfile changes semver and Vite. #1077 differs from #1085 in five bot files and the cross-spawn lock entry.

These are milliseconds from the [earlier timing record](https://github.com/HaakTuah/amarna-letters/blob/2bc5c5ee75b75aac543f752f5fd740b0cb8f05c8/recovery/cases.tsv), the [23:37 handover](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md) and this receipt. The five-game case has a 600,000 ms limit. The other six cases passed on every input shown. The [23:13 handover](https://github.com/HaakTuah/amarna-letters/blob/a4c6786b6b93167262ef2d56b1b61dd9d3dd0683/recovery/README.md) gives the #1096 case time.

| Input | Runner file | Five-game case | Result |
|---|---:|---:|---|
| #1085 | 906253 | 757684 | Timeout |
| #1077 | 850662 | 707923 | Timeout |
| #1100 | 837326 | 691474 | Timeout |
| #1091 | 657202 | 554673 | Passed |
| #1093 | 676852 | 561977 | Passed |
| #1098 | 654486 | 537752 | Passed |
| #1095 | 585538 | 467889 | Passed |
| #1096 | 572366 | 471660 | Passed |
| #1074 | 573262 | 477227 | Passed |
| #1084 | 634155 | 529289 | Passed |
| #1110 | 719011 | 607032 | Timeout |

Each of the six other #1085 cases took longer than its counterpart on both #1091 and #1110. Their individual times sum to 148,567 ms on #1085, 102,525 on #1091 and 111,975 on #1110. The separate ladder case in `who-decides.test.ts` passed on #1085 at 112,887 ms. It timed out at 123,902 on #1091, passed at 102,106 in the separate #1091 control and passed at 100,552 on #1110. The runs used different batches and machine conditions. These observations do not establish a cause.

The next table compares whole files in milliseconds. #1091 ran them in a larger group. Its separate 355,549 ms control covered only the decision file. The new file intervals use JSON case start and end times. The earlier reports recorded whole file durations, so the measures may differ slightly in what they include.

| Input | Model layer | Sleep reading | Who decides | Canary |
|---|---:|---:|---:|---:|
| #1085 | 321498 | 140648 | 435445 | 57965 |
| #1077 | 316020 | 129453 | 412196 | 50355 |
| #1100 | 313257 | 128914 | 394883 | 49813 |
| #1091 | 320880 | 128437 | 427581 | 47937 |
| #1110 | 258357 | 131334 | 357128 | 38647 |
| #1095 | 197495 | 78155 | 269516 | 50934 |
| #1096 | 189330 | 77875 | 259996 | 30923 |

On #1077 the ladder passed at 108,767 ms under 120,000. All four isolated files passed 47 cases. The two failures on this head were in different files and separate launches. Its engine, game and model source directories match #1074, but their root manifest and lockfile differ. The #1074 five-game pass does not replace the #1077 timeout.

On #1100 the ladder passed at 104,331 ms under 120,000. All 47 isolated cases passed. The #1100 and #1085 five-game cases both timed out while #1095 passed on matching engine, game and model sources and lockfile. The separate passing results remain evidence only for their own inputs.

## Scope and limits

The four head and tree pairs matched the handover. Tracked paths and test blobs matched the [saved inventory](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/inputs.tsv). On each head, Vitest listed precisely those test files. The 37 remaining, four isolated and one replay paths came from #1096, checked against every previously completed corresponding group. #1095 already had its isolated and replay results.

I used separate clean copies, Node 24.22.3 and npm 11.19.1. Each offline install used that head’s lock with install scripts, audit and funding messages disabled. I ran the named files with the installed Vitest, `run --maxWorkers=1`, JSON output and a reporter recording case times and limits. No case was filtered or retried and no limit changed. The first two jobs each began on one CPU and gained a second at 06:20:55 UTC. The [job windows](windows.tsv) record the change. The overlap column names other completed batches in this table whose windows intersect, including startup and finishing work. A dash leaves overlap with unrecorded or unfinished jobs unknown. These windows cannot show whether two particular cases ran together.

I split each 37-file selection into 12 parts. Parts 1–6, 10 and 12 allowed two Vitest jobs, one on each separate CPU pair. Parts 7, 8, 9 and 11 ran singly on CPUs 0–3. They covered the save version and standing orders, presets, repeatability and file seats. No other test job in the receipt overlapped those runs. Other machine activity was possible. Each newly reported isolated or replay file ran alone on CPUs 0–3 with one Vitest worker. The four isolated files are separate from the 37-file selection. Starting with the #1077 isolated runs, a local supervisor collected any remaining child processes on exit. It left the Vitest command, case limits and report format unchanged.

This is local test evidence only. The [existing main run](https://github.com/HaakTuah/amarna-letters/actions/runs/51959833827) covers the base separately. I did not repeat the full wrapper on this records-only branch. Leave all runtime holds, reviews, preflight and hosted gates in place.

## Read and verify

- [Groups](groups.tsv) and [files](files.tsv) give only completed new batches. Join by ID and attempt. A label such as `remaining-01.1` marks the first completed report for that part. The file time is Vitest’s JSON interval from first case start through last case end, rounded to milliseconds.
- The [case table](cases.tsv) includes the longest case in each batch, all cases from a failed batch, every recorded skip, cases taking at least 60 seconds and the ladder and five-game replay cases when observed. Case limits apply individually. A timeout gives elapsed time at failure and leaves completion time unknown.
- The [totals table](totals.tsv) replaces the four affected rows only. Its report digest hashes the concatenated binary SHA-256 digests of each head’s earlier reports in the handover order followed by its new report digests in table order. The snapshot digest similarly combines the binary SHA-256 digests of groups, files, windows, cases and missing in that order. Raw reports and individual timing logs stay private. Their digests identify the records and cannot reproduce them.

From this directory, with Python 3.11 or newer and a Git store containing the pinned handover and all four heads, run the following offline. The reader compares original groups, new files, outstanding files, tracked inventories, counts and digest joins. It cannot verify private output independently.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B check.txt /path/to/git/store
```

---
_Generated by [Codex](https://openai.com/codex/)_
