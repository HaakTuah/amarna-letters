# Which histories the recovery readers need

27 December 2026 · The 21:48 handover is `bfabd5ca1ecc26997b9a87eab552454cfbd182e5`. A copy of its `recovery/` files supplies no Git objects. The handover commit and its ancestry supply just **three of the 22 commits** used by the source reader. These are main and the two historical comparison bases.

## Choose the inventory

The 21:48 `revisions.tsv` lists 13 branches and omits the handovers by design. The 21:50 independent receipt includes those 13 plus `handover-1810`, `handover-1914` and `handover-2148`. The 21:56 receipt adds `narrow` and `order` before the handovers. Match records by branch name. A prefix comparison of the files fails.

| Saved inventory | Dated heads | Distinct commits in their histories | Heads including source extras | Distinct commits including extras |
|---|---:|---:|---:|---:|
| 20:09 | 11 | 4066 | 22 | 4085 |
| 21:50 | 16 | 4071 | 27 | 4090 |
| 21:56 | 18 | 4073 | 29 | 4092 |

The dated heads alone cover the same 11 of 22 source commits in all three inventories. The other 11 are nine foundations (#1074, #1077, #1085, #1091, #1093, #1095, #1096, #1098, #1100) and two sources of individual files (#1078, #1108). Their full histories add 19 distinct commits. The [pinned list](https://github.com/HaakTuah/amarna-letters/blob/fc588b294952041c29a5c2c0c0968d00c370796b/recovery/input-refs-2125.tsv) gives the exact IDs. The `refs/pull/…/head` labels can move. The source reader uses the IDs.

**The smallest set of named histories covering the source reader has 17 tips** and 4080 distinct commits. This assumes the [recipe files](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md) are already available. Take the 11 extra histories and six receipt entries with suffixes `1084-checks`, `1104-note`, `1110-wrap`, `save`, `combined` and `handover-1914`. None of the 17 tips is an ancestor of another. They include the other five named IDs through ancestry, namely main, the two comparison bases and the original #1104 and #1110 heads. The recipe itself lives on the separate `inputs` branch.

The reader accesses 13 foundations, six file sources, two older bases and the 19:14 totals commit. It needs those commit objects and the trees and blobs it actually reads. Full ancestry is an additional check for a history archive. Seven `tested_commit` values lie outside those histories. For H, S, #1084, #1078, #1108, #1104 and #1110 compare the reconstructed `tested_tree`. The first three match saved trees. Four require the recipe's file combinations.

## Local preflight

Use Linux, Python 3.11 or newer and recent `/usr/bin/git` with `--no-lazy-fetch`. Start with trusted existing stores. Verify this directory's manifest and use the complete independent receipt with its trusted SHA-256. The following digests identify the two supported examples.

| Receipt | SHA-256 |
|---|---|
| `saved-2150.tsv` | `cc3aec48c10cf115bfd57ef36dda0a289e8e124f5a0a27e01401b5a74ee8e39c` |
| `saved-2156.tsv` | `3f9f1f06a85d9f27edfbcf19b5a49f09b9813eebc23f64ddb7a5054c15b929fa` |

Set `receipt` to the receipt file and `expected_sha256` from independent evidence. Set `bare` to the saved bare Git directory. Set `source_git` to the Git directory holding the 22 source commits. If both stores are the same, omit the final argument or set `source_git` equal to `bare`.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B prerequisites.py "$receipt" "$expected_sha256" "$bare" "$source_git"
```

This preflight starts with the 21:50 receipt. It permits independently pinned extensions that preserve every original row and add direct children of main. It compares dated local heads and tips, then reads the input tables from the `readers` and `inputs` commits in the bare store. The source check distinguishes missing commits or root trees from changed optional pull labels. A commit may be visible through shared storage without being retained by the saved histories.

The graph check compares SHA-256 over sorted full commit IDs, each followed by LF. The script makes no network requests, runs no project code and writes no Git data. Nonzero means a prerequisite is missing, inconsistent or unsupported. A match covers names, recorded tables and ancestry. The original readers still check patches, file contents and coverage. Existing holds remain in force.

## Which command takes which input

- `verify-saved-v5.py` requires the exact set under `refs/heads/recovery/20261227-` in a bare repository. Remote-tracking names and a detached checkout do not satisfy it. Its example `saved-2009.tsv` fits only the original 11. Each additional dated head needs a matching row. Its temporary index and object writes are separate from this preflight. Lines 87 and 112 recognize only specific evidence suffixes and `handover-*`. A new evidence branch with an arbitrary suffix can fail even with an updated receipt.
- `read-inputs.py` takes the directory containing `objects`. In a linked worktree, use `git rev-parse --path-format=absolute --git-common-dir` inside the source repository. The published `--absolute-git-dir` example can return a worktree-specific directory instead. The reader supplies its own environment, so shell-only alternate object settings do not carry over.
- `read-tables.mjs` pins the 18:10, 19:14 and inputs directories in that order. Its `complete` field counts only passed selections. At 19:14 eight passed and two more ran every planned file but failed. Six selections still lack 252 file results at 21:48. The #1091 control stays separate.
- `read-history.mjs` pins the 19:14 files and totals. The 21:48 files and groups match 19:14. The totals differ in `tag` and `snapshot_sha256`. The case packet's `verify.py` accepts 21:48 as compatible for its ten selections. Neither fixed-snapshot reader accepts that substitution.
- `read-modules.py` requires a source directory at main `a2a599fd13834691bad610c4e36e6b69e41f92aa`. A Git object directory alone cannot serve as that source directory.
