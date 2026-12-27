# Reconstruct the 16 tested source trees

27 December 2026 · [Test records at 19:14 UTC](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/README.md) · [Current queue and lease](https://github.com/HaakTuah/amarna-letters/issues/1062)

**All 16 source trees matched.** The read-only check reproduced 52,795 path entries across the trees and verified 4,289 distinct file contents totalling 82,669,834 bytes. It needs no temporary test refs or local build commits. It reads existing Git objects and derives two historical files in memory.

This measures source identity. Test results, dependency availability and review status have separate evidence. The 19:14 records contained 3,443 suite file rows and one separate control. Of 3,695 planned file occurrences, 252 were still missing at that snapshot, 42 on each of six inputs. Keep the #1091 and #1110 timeouts. Refer to newer test records for later work.

## Run the check

Use a trusted local Git object store with the source history present. From this snapshot's `recovery/` directory on Linux with Python 3.11 or newer and Git supporting `--no-lazy-fetch`, verify the manifest, then give the reader the Git directory. These commands assume the text files are in a checkout whose object store has the history below. If using a separate object store, set `git_directory` to its absolute path, including `.git` for a normal clone. A bare repository works directly.

```sh
git_directory=$(git rev-parse --absolute-git-dir)
sha256sum --check --strict SHA256SUMS
python3 -I -S -B read-inputs.py "$git_directory"
```

The reader invokes `/usr/bin/git` to read objects. It creates no checkout, index, commit or ref. It does no fetching, installation, game execution or test run. Use the printed tree IDs to compare with the `tested_tree` column of [the totals](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/totals.tsv). A missing object is a gap. Preserve the recorded revision when locating it.

### Which objects are needed

- Read the 13 distinct commits in `foundation` in [inputs.tsv](inputs.tsv) and the six in `source` in [changes.tsv](changes.tsv). Include the totals commit `cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599`. These are the main revision, 13 published PR heads, five saved inputs and one handover. The two older ancestors below must also be available.
- Use the full recorded IDs. A branch may have moved. This snapshot contains the recipe and fingerprints. Retain the original Git history separately.
- Runtime and workflow holds remain in force. Keep the frozen trials, dependency holds, existing checks, exceptions and all required reviews in place. No review, integration or release authority comes with this check.

## Why four inputs need an extra step

Nine rows came from published heads. The combined tree H, the standalone save tree S and #1084 match three saved commits exactly. The four other rows start from main `a2a599fd13834691bad610c4e36e6b69e41f92aa`. For these, the reader checks the recorded prior blob or absence, takes each file from its exact source, and verifies every resulting ID. No working file is edited.

| Input | Paths | Source and exceptions |
| --- | ---: | --- |
| #1078 | 4 | Package files from `6653df78`, retaining six fields from main in the lockfile. The old test ref used an earlier base. |
| #1104 | 10 | Nine paths from `0746efcb` plus the design note from `4a77d928`. |
| #1108 | 4 | Four paths from `cc7f4096`. |
| #1110 | 13 | Files from `14a10f6b` with the recorded security text from main and wrapping in `panels.css` from `24f9f421`. |

### The two historical files

Both reconstructions check all differing line positions between the recorded ancestor and main. They require the older content at each destination and check the full output blob ID. Line numbers below start at one and apply only to these revisions.

- **#1078** retained the version, resolved URL and integrity for semver and Vite from main. Compared with `62d2861980eb9e7a7fc342f0da9438583ff0abf9`, these are main lines 3183–3185 and 3378–3380. In the PR's package lock they occupy 3171–3173 and 3366–3368. The resulting file is 124,272 bytes, Git blob `3b0f2219f9c574c28dd479929ec8f3a568c157c2`.
- **#1110** retained main lines 3 and 42 in `SECURITY.md` against `5045696775ff95a1dc061022d6cb8e504d299e9a`. The PR's lines 25–27 remain. The result is 3,398 bytes, Git blob `097b7d5d0dc5a8f3f3257b621dc0c31ddd600d7d`.

## Cross-checks

Each path fingerprint is SHA-256 of the sorted non-directory entries, one line per path with mode, full Git blob ID and path separated by single spaces and followed by LF. Sort by path bytes. The test fingerprint uses the same format for `src/*/test/**/*.test.ts`. The reader checks the exact Vitest configuration, Git directory ordering, tree IDs, test counts and stored blob contents. Deduplication by blob ID applies only to the content check.

A separate reconstruction using the package records and line changes reached the same two blobs, 16 trees and 32 path fingerprints. The reader also rejected 14 negative controls, including wrong modes, table digests, source and test file inventories, content IDs, a missing object and an incorrect reconstruction method.

---
_Generated by [Codex](https://openai.com/codex/)_
