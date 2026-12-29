# Recover the 29 December 2026 saves

These first 24 saves extend the [previous handover](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md). Check [#1062](https://github.com/HaakTuah/amarna-letters/issues/1062) for later results and current holds. The links below pin the original commits. Keep each save separate because the same filenames recur.

## Decision log and spy reports

Use **[#1084 · 66d04ea2](https://github.com/HaakTuah/amarna-letters/commit/66d04ea29d0c2762e71bce38a596c5b907238e0e) first**, then **[#1104 · c5f1a244](https://github.com/HaakTuah/amarna-letters/commit/c5f1a244c2de2e836a7458954e1ba5318665ce02)**. Each correction changes one file on its own PR head. The [earlier note 4a77d928](https://github.com/HaakTuah/amarna-letters/commit/4a77d928b3ebc4b02fc1aecb8e39615eae164e32) failed the pointer check against corrected #1084 and remains blocked.

The [pair evidence aeac4ac6](https://github.com/HaakTuah/amarna-letters/blob/aeac4ac68f7dc231aaa014f88c45748ec1cc02a1/recovery/README.md) separates the 12 selected test passes on `efa310de` from the static checks on `74dd687f` after the example changed. The revised pair did not get a fresh test run.

## Local test results

The four receipts overlap. Use the new results from [receipt 4](https://github.com/HaakTuah/amarna-letters/blob/1c337b75b8c10d14d0e6e64d0042fa76b9aa88f5/recovery/README.md) once with the previous handover. Keep [1](https://github.com/HaakTuah/amarna-letters/blob/3f90cbf21795996032bdcf2bdec60277a99b6ed7/recovery/README.md), [2](https://github.com/HaakTuah/amarna-letters/blob/7ea4a310a3c8c7fb0c6d88940179ecf3ccf8b5ea/recovery/README.md) and [3](https://github.com/HaakTuah/amarna-letters/blob/420e105ce3af499e09c94632b063860df353e5f0/recovery/README.md) as snapshots. Never add the receipts together.

At **08:05:17 UTC**, 134 of 163 missing file results had been recovered with 1,172 passes, no failures and no skips. Across 16 selections, 3,666 of 3,695 file observations accounted for 30,158 passes, two inherited timeout failures and 16 skips. [29 were missing](https://github.com/HaakTuah/amarna-letters/blob/1c337b75b8c10d14d0e6e64d0042fa76b9aa88f5/recovery/missing.tsv). These counts include repeated observations across trees and exclude the separate #1091 control's 18 passes. Incomplete attempts earn no credit.

**Later, at 08:12:37 UTC**, #1077's preset case timed out at 136.643 seconds against a 120-second limit. At 08:20:25 UTC the same case passed on a different input, #1100, in 97.042 seconds. Both results fall outside receipt 4. Recovery continues.

## Find an observation

| Subject | Original evidence |
| --- | --- |
| Starting and sealing orders | [Free starts and peace tablets](https://github.com/HaakTuah/amarna-letters/blob/b8e897e7de1b19c3489460d000411dbd11a70e0e/recovery/play.md) · [Absent courts](https://github.com/HaakTuah/amarna-letters/blob/32c35dd0e3fcde6d4b5418b7f10390ee5d7ba9f9/recovery/README.md) · [Unsealed orders](https://github.com/HaakTuah/amarna-letters/blob/ff7daf9a161cc316c2dde47e97ef991a0d0372a6/recovery/README.md) · [Joining at Ashur](https://github.com/HaakTuah/amarna-letters/blob/a4d4f797ac75cba15fb464958e70b39598800893/recovery/README.md) |
| Interrupted turns | [Failed seal in First game](https://github.com/HaakTuah/amarna-letters/blob/c82698a7d3c87333ad66d91f316dde4e135b0ef4/recovery/README.md) · [Retries and replay divergence](https://github.com/HaakTuah/amarna-letters/blob/ec723840795b4fc786321c460e80f7696b552f99/recovery/README.md) |
| Reading reports | [Audience visibility](https://github.com/HaakTuah/amarna-letters/blob/83a818da52271f9522aac109f74adab1e2aba0ce/recovery/README.md) · [Inbox timing](https://github.com/HaakTuah/amarna-letters/blob/58c651ca5bee35fa64ace7c3ab9dae14d9a9cd3a/recovery/README.md) · [Byblos report dates](https://github.com/HaakTuah/amarna-letters/blob/964107ba0f516fda060626519ff68330c54bed01/recovery/README.md) |
| Map and playback | [Paused army markers](https://github.com/HaakTuah/amarna-letters/blob/15820a5beed887337a1691adbb5ea86b1a1ce7d8/recovery/20261229-markers/findings.md) · [Zoom and pan](https://github.com/HaakTuah/amarna-letters/blob/1b8b6030d526efac48705bd1426b3556f7dff096/recovery/README.md) · [Borders and season controls](https://github.com/HaakTuah/amarna-letters/blob/cba04c08058c020df467a960e2e4ca9f080ca6e4/recovery/README.md) |
| Measurements | [Capital loss and power wins](https://github.com/HaakTuah/amarna-letters/blob/e5053a818762b7a26ec716c25cba7df9e7eb0cf3/recovery/measurements.md) · [Audit split](https://github.com/HaakTuah/amarna-letters/blob/5a038ca72e79bffa3361d5c14b8ec03b50af3f23/recovery/README.md) |
| Imports | [Package boundaries](https://github.com/HaakTuah/amarna-letters/blob/92b02139da177de5faa57e6eb5f9c7be703dd129/recovery/README.md) · [Test and build resolution](https://github.com/HaakTuah/amarna-letters/blob/cac0caf9c06f257bf2e7b7a1f6d5be560f2f0a7b/recovery/README.md) · [Engine import order](https://github.com/HaakTuah/amarna-letters/blob/14a278b00bf037b9a3951bbdcf92aab352776c41/recovery/README.md) |

## Verify and restore

[The inventory](saves.tsv) gives each branch, commit, sole parent, tree, file count, binary patch SHA-256 and comma-separated paths. The 22 evidence sets descend directly from `a2a599fd`. Start with a trusted copy of this directory. Use Git supporting `--no-lazy-fetch` and Python 3.11 or newer.

From here, check the inventory before using its names. Fetch just the 24 branches with their full histories into a new bare store. Keep the printed path.

```sh
(
  set -euC
  sha256sum --check --strict SHA256SUMS
  store=$(mktemp -d)
  printf 'Store %s\n' "$store"
  git init --bare "$store"
  awk -F '\t' 'NR > 1 {print "refs/heads/" $1 ":refs/heads/" $1}' saves.tsv > "$store/wanted"
  git -C "$store" fetch --no-tags --atomic --stdin https://github.com/HaakTuah/amarna-letters.git < "$store/wanted"
  python3 -I -S -B check.txt "$store"
)
```

The last command works offline. It checks the listed refs and fields, all 22 manifests and both patch directions on temporary files. To recover a single save, substitute the printed store path and the row's full parent and commit IDs. Use a fresh filename and retain the original parent.

```sh
(
  set -eC
  git -C /path/to/store diff --binary --full-index --no-renames --no-ext-diff --no-textconv PARENT COMMIT > save.patch
  sha256sum save.patch
)
```

Match the digest before use. These checks establish the identity of saved evidence only. They give no product assurance, review credit or gate clearance. Keep every runtime, dependency, trial, numbered work, baseline and review hold.

---
_Generated by [Codex](https://openai.com/codex/)_
