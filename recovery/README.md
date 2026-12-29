# Restored local test results

By 08:38:34 UTC on 2026-12-29, 48 complete reports on the original PR heads recovered **148 of the 163 missing file results** in the [23:37 handover](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md). The new reports contain 1,315 passes, 1 failure and 0 skips. The [outstanding file table](missing.tsv) lists the other 15 by revision and original group.

| Input | Tree | New files | All observed | Passed | Failed | Skipped | Status |
|---|---|---:|---:|---:|---:|---:|---|
| #1085 | `7b093863` | 37 | 225/230 | 1841 | 0 | 1 | partial |
| #1095 | `fc709dc7` | 37 | 229/229 | 1888 | 0 | 1 | passed |
| #1077 | `7a81016b` | 37 | 223/228 | 1830 | 1 | 1 | failed |
| #1100 | `404ded62` | 37 | 224/229 | 1834 | 0 | 1 | partial |

This receipt includes all 134 files in [the preceding cumulative result](https://github.com/HaakTuah/amarna-letters/blob/1c337b75b8c10d14d0e6e64d0042fa76b9aa88f5/recovery/README.md). Add the new counts in this receipt only once to the 23:37 handover. Across all 16 selections the result is 3,680 of 3,695 file observations, 30,301 passes, 3 failures and 16 skips. These are repeated observations on different trees. The 18 passes in the separate #1091 control remain excluded. The [two earlier timeouts and interrupted attempts](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md) stand. An incomplete run earns no coverage.

## New local failures

- **#1077 · `src/game/test/preset.test.ts`** recorded 4 passes and 1 failure. “Haiku kings play through the simulated api” timed out at 136643 ms against 120000 ms. Vitest reported `Error: Test timed out in 120000ms.`

The totals retain every failure. A timeout does not identify the cause or show how long the case would have taken to complete. The preset test uses a simulated service.

The same preset test file ran on all four heads. The case passed in 97.042 seconds on #1100, 105.451 on #1095 and 110.119 on #1085. Each ran without another recorded Vitest job in this receipt. #1077 and #1100 differ in bot code and dependency locks. Other machine activity could also differ. These are separate observations and cannot resolve the #1077 timeout.

## Scope and limits

The four head and tree pairs matched the handover. Tracked paths and test blobs matched the [saved inventory](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/inputs.tsv). On each head, Vitest listed precisely those test files. The 37 remaining, four isolated and one replay paths came from #1096, checked against every previously completed corresponding group. #1095 already had its isolated and replay results.

I used separate clean copies, Node 24.22.3 and npm 11.19.1. Each offline install used that head’s lock with install scripts, audit and funding messages disabled. I ran the named files with the installed Vitest, `run --maxWorkers=1`, JSON output and a reporter recording case times and limits. No case was filtered or retried and no limit changed. The first two jobs each began on one CPU and gained a second at 06:20:55 UTC. The [job windows](windows.tsv) record the change. The overlap column names other completed batches in this table whose windows intersect, including startup and finishing work. A dash leaves overlap with unrecorded or unfinished jobs unknown. These windows cannot show whether two particular cases ran together.

I split each 37-file selection into 12 parts. Parts 1–6, 10 and 12 allowed two Vitest jobs, one on each separate CPU pair. Parts 7, 8, 9 and 11 ran singly on CPUs 0–3. They covered the save version and standing orders, presets, repeatability and file seats. No other test job in the receipt overlapped those runs. Other machine activity was possible. The four-file isolated group is tracked separately from the 37-file selection.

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
