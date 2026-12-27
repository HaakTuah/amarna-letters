# Amarna Letters recovery handover

27 December 2026, 21:48 UTC · Main `a2a599fd13834691bad610c4e36e6b69e41f92aa` · [Queue and current lease](https://github.com/HaakTuah/amarna-letters/issues/1062)

This snapshot covers 42 reconciled group reports for 16 code trees. 8 passed their complete local selections, 2 recorded failures and 6 still lack groups. See [evidence and limitations](evidence.md) for the original timeouts and controls. [Earlier snapshot](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/README.md).

## Before continuing

Confirm fresh authority, actual sessions, the newest lease, stop switches and exact revisions. Use one holder. Keep the frozen trials, numbered work, baseline, runtime, dependency and review holds in place. Recovery alone gives no authority for PRs, merges, hosted runs, workflow changes or paid work.

The 16 selections account for 3,443 file results, 28,166 passes, two failures and 16 skips. The separate #1091 control adds one file and 18 passes. Six inputs still need 252 file results. Two attempts at the paired 37-file groups for #1085 and #1095 and one attempt at the four isolated files for #1085 were interrupted. None produced a complete report. Preserve the two earlier timeouts, all missing groups and the original limits.

After runtime clearance, start with #1084 and its test correction. Refresh the preflight, independent code and security reviews and any required hosted checks under separate authorization. #1104 follows #1084. Keep the architecture experiments separate. Main still names no systems. Preserve all 532 baseline entries.

The [recovery readers](https://github.com/HaakTuah/amarna-letters/blob/fc588b294952041c29a5c2c0c0968d00c370796b/recovery/README.md) cover an earlier set of 11 branches. Verify the 20:09 inventory against SHA-256 `e05830f920d06274557e991269a8278badf4a74fcb34e317c3a9d916bb7f7085` from this handover after verifying this commit independently. To reconstruct all 16 inputs, retain the histories of the [11 additional PR heads](https://github.com/HaakTuah/amarna-letters/blob/fc588b294952041c29a5c2c0c0968d00c370796b/recovery/input-refs-2125.tsv) too. The saved history, individual case times and module observations below are separate evidence.

## Recovery commits

[#1084 checks](https://github.com/HaakTuah/amarna-letters/commit/26bc8d9a3ed35c06321d37690be68a5fea33b046) · [#1104 note](https://github.com/HaakTuah/amarna-letters/commit/4a77d928b3ebc4b02fc1aecb8e39615eae164e32) · [#1110 wrapping](https://github.com/HaakTuah/amarna-letters/commit/24f9f42147ee6e0962727edcca11bc8d03b48141) · [Save changes](https://github.com/HaakTuah/amarna-letters/commit/3293fe6cb5b70f9ccd09e64307911528a44bb178) · [Combined input](https://github.com/HaakTuah/amarna-letters/commit/770c073527fd1fd3f216c8015e2d356ea2cae7b2) · [Court prices experiment](https://github.com/HaakTuah/amarna-letters/commit/bb814c3bd94bfd3db1f8a0f6f35078efb7676502) · [Architecture example](https://github.com/HaakTuah/amarna-letters/blob/570e26238135e14eaab7ca54b083d663d4996510/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/570e26238135e14eaab7ca54b083d663d4996510)) · [Flight measurement](https://github.com/HaakTuah/amarna-letters/commit/da4aafc392dd65b9a703f0c6e6e14dea050481be) · [Tested source reconstruction](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/8c27d3f59f6d1769d2d0411998a757e47c88a617)) · [Earlier checks by file](https://github.com/HaakTuah/amarna-letters/blob/d24c1d0e622c07bd45b920ca397949a7c92cbc55/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/d24c1d0e622c07bd45b920ca397949a7c92cbc55)) · [Independent recovery checks](https://github.com/HaakTuah/amarna-letters/blob/fc588b294952041c29a5c2c0c0968d00c370796b/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/fc588b294952041c29a5c2c0c0968d00c370796b)) · [Case and file timings](https://github.com/HaakTuah/amarna-letters/blob/2bc5c5ee75b75aac543f752f5fd740b0cb8f05c8/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/2bc5c5ee75b75aac543f752f5fd740b0cb8f05c8)) · [Import and test selection checks](https://github.com/HaakTuah/amarna-letters/blob/8cdb824a66ed6ab199350e4674d3aa7d0a28e24e/recovery/README.md) ([commit](https://github.com/HaakTuah/amarna-letters/commit/8cdb824a66ed6ab199350e4674d3aa7d0a28e24e))

The combined input changes 29 paths from `5619eb95`, the published test integration of main and #1110. It differs in 37 paths from main itself. It already includes the three single-file results. Of the 18 save-only paths, 11 match the combined tree and seven differ. Keep the inputs separate. The independent measurements start from main.

## Local test coverage

| Input | Tree | Files | Passed | Failed | Skipped | Result and missing groups |
|---|---|---:|---:|---:|---:|---|
| H · Combined saves | `41132a31` | 239/239 | 1981 | 0 | 1 | passed |
| S · Standalone saves | `1b7d0727` | 235/235 | 1954 | 0 | 1 | passed |
| #1084 · Decision records | `4fea15c0` | 231/231 | 1902 | 0 | 1 | passed |
| #1091 · Season comparison | `8ad914c5` | 229/229 | 1887 | 1 | 1 | failed |
| #1078 · Package update | `2bef7f58` | 231/231 | 1899 | 0 | 1 | passed |
| #1108 · Repeated inquiries | `5f565213` | 232/232 | 1903 | 0 | 1 | passed |
| #1104 · Spy reports | `be19b1d8` | 233/233 | 1905 | 0 | 1 | passed |
| #1110 · Setup controls | `5d0de861` | 232/232 | 1912 | 1 | 1 | failed |
| #1093 · Map camera | `478e0eb2` | 230/230 | 1900 | 0 | 1 | passed |
| #1098 · Border generator | `a0de5e2e` | 230/230 | 1892 | 0 | 1 | passed |
| #1085 · Replay controls | `7b093863` | 188/230 | 1512 | 0 | 1 | partial · isolated, remaining, replay |
| #1095 · Package waiting period | `fc709dc7` | 187/229 | 1505 | 0 | 1 | partial · isolated, remaining, replay |
| #1096 · Measurement helper | `88ea5650` | 187/229 | 1505 | 0 | 1 | partial · isolated, remaining, replay |
| #1074 · Earlier archive | `2a9ebe37` | 186/228 | 1502 | 0 | 1 | partial · isolated, remaining, replay |
| #1077 · Duplicate report | `7a81016b` | 186/228 | 1502 | 0 | 1 | partial · isolated, remaining, replay |
| #1100 · October archive | `404ded62` | 187/229 | 1505 | 0 | 1 | partial · isolated, remaining, replay |

## What the tables cover

The checks used Node 24.22.3 offline. The original test selections and time limits stayed in force. Each row describes one tree. The same tests occur on many trees, so totals across rows would count them repeatedly.

- [Revisions](revisions.tsv) gives the recovery branches, full commit and parent IDs, Git trees, number of changed paths and SHA-256 of each patch. Each has a single parent. The combined input uses the published test integration for #1110 as its parent. It is for reproducing an experiment. Treat each change separately for review.
- [Totals](totals.tsv) identifies nine original pull request heads, five integrations on main and two save trees. The published columns refer to the original PR, while the tested columns identify the exact local input. A local build commit can be absent on the host. Compare tree IDs. The #1084 recovery tree matches its test input. The #1104 note and #1110 wrapping branches are based directly on their PR heads. The corresponding test rows also include main.
- [Groups](groups.tsv) gives one record per completed test group. The last complete attempt per group supplies the row totals. The attempt fields in the totals table give files, passes, failures and skips in that order. A dash indicates no entry. The initial short launch for S did not supply a reconciled report. Only the second counts. The #1091 control stays separate.
- [Files](files.tsv) lists the path, pass, failure and skip counts and reported duration per file in milliseconds. Join on ID and attempt. The duration is for the file. Case limits apply to individual tests. Each selection includes one opt-in measurement left off. The long group of 41 files also runs as four isolated files and 37 others. Replay is one additional file. Missing groups receive no credit.

The report column in the groups table hashes the corresponding local report. For each row the reports digest in the totals table hashes the concatenated binary digests in group order, controls last. The snapshot digest similarly uses the suite, schedule and timing receipts. Those hashes identify retained evidence. This public copy contains only selected fields.

## Verify a copy

Check out this handover at its exact commit. From the recovery directory run `sha256sum --check SHA256SUMS`. To check a fetched code branch, take the full commit and parent from the revisions table and compare the following output with its tree, parent, path count and patch digest.

```sh
git show -s --format='%T %P' "$commit"
git diff --name-only --no-renames "$parent" "$commit" | wc -l
git diff --binary --full-index --no-textconv --no-ext-diff --no-renames "$parent" "$commit" | sha256sum
```

---
_Generated by [Codex](https://openai.com/codex/)_
