# Restored local test results

By 07:22:24 UTC on 2026-12-29, 24 complete reports on the original PR heads recovered **74 of the 163 missing file results** in the [23:37 handover](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md). The new cases gave 658 passes, 0 failures and 0 skips. The [outstanding file table](missing.tsv) lists the other 89 by revision and original group.

| Input | Tree | New files | All observed | Passed | Failed | Skipped | Status |
|---|---|---:|---:|---:|---:|---:|---|
| #1085 | `7b093863` | 37 | 225/230 | 1841 | 0 | 1 | partial |
| #1095 | `fc709dc7` | 37 | 229/229 | 1888 | 0 | 1 | passed |
| #1077 | `7a81016b` | 0 | 186/228 | 1502 | 0 | 1 | partial |
| #1100 | `404ded62` | 0 | 187/229 | 1505 | 0 | 1 | partial |

The [first 24 files](https://github.com/HaakTuah/amarna-letters/blob/3f90cbf21795996032bdcf2bdec60277a99b6ed7/recovery/README.md) and [subsequent total of 60](https://github.com/HaakTuah/amarna-letters/blob/7ea4a310a3c8c7fb0c6d88940179ecf3ccf8b5ea/recovery/README.md) are included here. Add the new counts in this receipt only once to the 23:37 handover. Across all 16 selections the result is 3,606 of 3,695 file observations, 29,644 passes, 2 failures and 16 skips. These are repeated observations on different trees. The 18 passes in the separate #1091 control remain excluded. The [two earlier timeouts and interrupted attempts](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md) stand. An incomplete run earns no coverage.

## Scope and limits

The four head and tree pairs matched the handover. Tracked paths and test blobs matched the [saved inventory](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/inputs.tsv). On each head, Vitest listed precisely those test files. The 37 remaining, four isolated and one replay paths came from #1096, checked against every previously completed corresponding group. #1095 already had its isolated and replay results.

I used separate clean copies, Node 24.22.3 and npm 11.19.1. Each offline install used that head’s lock with install scripts, audit and funding messages disabled. I ran the named files with the installed Vitest, `run --maxWorkers=1`, JSON output and a reporter recording case times and limits. No case was filtered or retried and no limit changed. The first two jobs each began on one CPU and gained a second at 06:20:55 UTC. The [job windows](windows.tsv) record the change. The overlap column names other completed batches in this table whose windows intersect, including startup and finishing work. A dash leaves overlap with unrecorded or unfinished jobs unknown. These windows cannot show whether two particular cases ran together.

I split each 37-file selection into 12 parts. Parts 1–6, 10 and 12 allowed two Vitest jobs, one on each separate CPU pair. Parts 7, 8, 9 and 11 ran singly on CPUs 0–3. They covered the save version and standing orders, presets, repeatability and file seats. No other test job in the receipt overlapped those runs. Other machine activity was possible. “Isolated” in the outstanding list still identifies a separate four-file group.

This is local test evidence only. The [existing main run](https://github.com/HaakTuah/amarna-letters/actions/runs/51959833827) covers the base separately. I did not repeat the full wrapper on this records-only branch. Leave all runtime holds, reviews, preflight and hosted gates in place.

## Read and verify

- [Groups](groups.tsv) and [files](files.tsv) give only completed new batches. Join by ID and attempt. A label such as `remaining-01.1` marks the first completed report for that part. The file time is Vitest’s JSON interval from first case start through last case end, rounded to milliseconds.
- The [case table](cases.tsv) includes the longest case in each batch, every recorded failure or skip, cases taking at least 60 seconds and the ladder and five-game replay cases when observed. Case limits apply individually. A timeout gives elapsed time at failure and leaves completion time unknown.
- The [totals table](totals.tsv) replaces the four affected rows only. Its report digest hashes the concatenated binary SHA-256 digests of each head’s earlier reports in the handover order followed by its new report digests in table order. The snapshot digest similarly combines the binary SHA-256 digests of groups, files, windows, cases and missing in that order. Raw reports and individual timing logs stay private. Their digests identify the records and cannot reproduce them.

From this directory, with Python 3.11 or newer and a Git store containing the pinned handover and all four heads, run the following offline. The reader compares original groups, new files, outstanding files, tracked inventories, counts and digest joins. It cannot verify private output independently.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B check.txt /path/to/git/store
```

---
_Generated by [Codex](https://openai.com/codex/)_
