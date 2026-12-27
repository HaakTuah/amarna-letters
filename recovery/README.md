# Verifying saved work without starting the game

27 December 2026 · [19:14 handover](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/README.md) · [Source recipes](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md)

The [20:09 inventory](saved-2009.tsv) covers 11 recovery refs, 82 changed path occurrences and two handover snapshots. Its SHA-256 is `e05830f920d06274557e991269a8278badf4a74fcb34e317c3a9d916bb7f7085`. Later branches are separate evidence. Check the latest handover and [current lease](https://github.com/HaakTuah/amarna-letters/issues/1062) before any work. Keep all freezes, baseline entries, runtime and review holds. No integration or release clearance is implied.

## Verify Git receipts

Use a separate, trusted bare Git repository containing the eleven named refs and their full histories. Populate it by exact branch name with each local ref under `refs/heads/` exactly as listed. Check the commit IDs against the table before proceeding. A normal detached checkout or remote-tracking namespace will fail this check. Use an independently trusted receipt. The script checks the exact set of refs beginning with `refs/heads/recovery/20261227-`. Keep newer refs in another store or supply a full table with the additional rows.

From the directory containing these files, use Linux, Python 3.11 or newer and recent Git at `/usr/bin/git`. Set `bare` to the absolute path to the bare repository. Verify the manifest first.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B verify-saved-v5.py "$bare" saved-2009.tsv
```

For each row the script checks the ref, commit, parent, file modes, all changed blobs, workflow identity and patch digest. It applies the binary diff to the parent in a temporary index, checks the exact result, and reverses it to recover the parent tree. Evidence branches have their payload checksums verified. Git writes temporary objects and an index only inside a fresh temporary directory. The reader runs no project scripts and makes no network requests. It rejects extra or missing recovery refs in the dated namespace.

The combined tree differs from the published integration `5619eb95` at 29 paths and from main at 37 paths. The three individual corrections are present. Eleven of the 18 standalone save changes have identical resulting files in the combined tree. The reader checks which seven differ and confirms four additional test files, one changed test file and 234 identical test files. Do not sum the branch counts as separate code changes.

## Independent file comparison

[The file list](objects-2009.tsv) gives the old and new Git blob identifiers and the SHA-256 of each new file. The [earlier result](verified-2009.json) records the eleven original Git reconstructions. Its SHA-256 is `36b512ecceefb99dc5cffe13f2d340375972d29e70b99b78c93b4bca375808ba`. It can be compared with the `results` field from the current reader run on the same eleven refs.

A second reading through GitHub returned 100 distinct file contents, including the earlier versions of modified files. Rebuilding the earlier report from the newly read file hashes reproduced the full 12,025 bytes. Each of 82 single-field substitutions was detected. GitHub's patch view omitted the two large `files.tsv` additions. Each was read as a complete file. The displayed changes applied and reversed to the same contents. In both save variants, Git showed one hunk where GitHub split it in two in `Home.tsx` and again in `session/core.ts`. All 11 native patch hashes and all file contents matched. Use Git with the recorded options for patch digests. Use the file identifiers for checking an individual file.

## Which extra commits restore the inputs

Fetching the eleven recovery refs with history yields 4,066 distinct commits. That inventory contains 11 of the 22 named commits needed by the input reader. The other 11 are listed in [input-refs-2125.tsv](input-refs-2125.tsv). Nine are direct test foundations and two supply paths for #1078 and #1108. Keeping all 11 additional heads with their histories brings another 19 distinct commits into reach. No one of those heads supplies another. The source reader also needs its own recipe files from the inputs branch.

At 21:25 UTC on 27 December both the original branch and the displayed pull ref resolved to the recorded commit in all eleven cases. These refs can change. Use the full commit IDs as the check. Keep the source history alongside the saved work, including main and the two historical ancestors in the input recipe. A missing commit blocks reconstruction of the affected selection. Keep it marked missing until verified. No checkout, installation or new branch is needed to inspect the recovered objects.

The eleven-ref reconstruction above verifies the saved changes. To restore all sixteen inputs, use a trusted local store with the extra commits available and follow [the separate input check](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md). It verifies the complete file and test inventories for all 16 trees against the pinned tables. Object reachability alone cannot verify the files or any test result.

## Verify the recorded test results

The [earlier handover](https://github.com/HaakTuah/amarna-letters/blob/c9a8fc676b968e529b186be99f5625c9637094c6/recovery/README.md) and the 19:14 handover share 16 input trees. The later one preserves every earlier branch record, group and file observation. Its four added groups supply ten more file results, 108 additional passes and no additional failures. The control remains separate.

| UTC | Reports | Suite file results | Cases passed | Failed | Skipped | Files outstanding |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 18:10 | 38 | 3,433 | 28,058 | 2 | 16 | 262 |
| 19:14 | 42 | 3,443 | 28,166 | 2 | 16 | 252 |

These totals sum the observations on 16 trees. They repeat many tests. There are 242 distinct planned test names across 3,695 planned file runs and 12 different test inventory digests. Neither row counts the separate 18-case control for #1091. The timing and schedule receipts stay local.

Use trusted copies of the two handovers and the input recipe. Set `first`, `second` and `inputs` to their respective `recovery` directories. With a cleared compatible local Node release, run the following command from this directory.

```sh
node read-tables.mjs "$first" "$second" "$inputs"
```

This reads the fixed files, verifies their pinned manifests, checks per-file counts against groups, and recomputes each sequence of binary report digests. It matches the source labels, trees and plan sizes, separates missing groups and controls, and checks that the later record includes each earlier observation. It cannot verify the underlying local test reports from a digest alone or prove that a planned file ran. The input recipe verifies the underlying Git trees separately.

A successful audit means the records agree. Both timeouts count as failures. Six of those 16 selections were incomplete at 19:14. A later handover may have additional groups. Use the source recipe to verify the actual object inventory. Keep the original Git objects, including both comparison bases.

---
_Generated by [Codex](https://openai.com/codex/)_
