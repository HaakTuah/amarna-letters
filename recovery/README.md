# Technical records from 29 December 2026

[The inventory](saves.tsv) identifies 90 saved revisions and 362 occurrences of changed paths.
Filenames repeat across revisions. Each link below opens the report or change at its own commit.

[Local test results](#local-test-results) · [Playing a turn](#playing-a-turn) · [Technical comparisons](#technical-comparisons) · [Offline verification](#offline-verification)

## Did Hatti get inside Karkamish?

The [Hatti walkthrough](https://github.com/HaakTuah/amarna-letters/blob/d2c613c3046b6f50996b4be2cb26a3ba52916e16/recovery/README.md) says “entered the city” when describing the turn 4 movement notice.
[The wall and army records](https://github.com/HaakTuah/amarna-letters/blob/cada5dff0e0c462900c50bb7fe2bb88622f65608/recovery/README.md) show what happened in the matching march.
Hatti lost 92 men. Its 2,908 survivors reached the gates. Both wall rings remained and Carchemish kept the city.
Winning the field battle, breaching the walls and taking control are separate outcomes.

Compare [Yashdata’s seal](https://github.com/HaakTuah/amarna-letters/blob/8f383b36f298fa38e78fb4c3fd733f004f9220cd/recovery/README.md), [the order to march despite the peace](https://github.com/HaakTuah/amarna-letters/blob/05cadcfe099520c597cf9995960aeb5abc32b496/recovery/README.md)
and [the Carchemish player’s account](https://github.com/HaakTuah/amarna-letters/blob/dcde298c2f1de2dffdcc35e21c06abbbd8bd5ae4/recovery/README.md). These show what each player could infer from the words on screen.

## Local test results

| Evidence to count once | File observations | Cases passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| [Original record](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/README.md) plus [receipt 8](https://github.com/HaakTuah/amarna-letters/blob/79da6201e6ad7fff671b55211688cf192f28674d/recovery/README.md) across 16 selections | 3,695 / 3,695 | 30,460 | 6 | 16 |
| [Combined tree, checkpoint 4](https://github.com/HaakTuah/amarna-letters/blob/ff339cb84a6967996f3871c00a903f385c90dceb/recovery/README.md) alone | 235 / 235 | 1,920 | 6 | 1 |

**Original selections.** Receipt 8 (`79da6201`) adds 163 missing file results to `3213af33`, which is outside this inventory.
Those 1,474 passes and four failures already include receipts 1–7.
Replay timed out on #1085, #1077 and #1100. The simulated preset also timed out on #1077.
The two earlier timeouts still count, the ladder on #1091 and replay on #1110.
The isolated #1091 control’s 18 passes stay separate. Interrupted attempts contribute no results.

**Combined tree.** Checkpoint 4 (`ff339cb8`) covers `54972f21b9c1346f19787c8e0e571097be7c3c26`
and includes checkpoints 1–3. Five Pages cases stopped at `spawnSync git EPERM` before their assertions.
All seven cases passed in an [isolated control](https://github.com/HaakTuah/amarna-letters/blob/ff339cb84a6967996f3871c00a903f385c90dceb/recovery/control.tsv), which leaves those five failures in place.
Replay timed out at 654,879 ms against 600,000 ms. The opt-in web memory probe was skipped.
[Test selection](https://github.com/HaakTuah/amarna-letters/blob/dc81ad0f514689f3943e1b505a520991da3d318b/recovery/README.md) and [replay timings](https://github.com/HaakTuah/amarna-letters/blob/8c014b79e74d5c18999d3e423384e6c7b8791dd0/recovery/README.md) explain the comparisons and their limits.

## Playing a turn

| Question | Reports |
| --- | --- |
| How does Egypt start? | [Free setup](https://github.com/HaakTuah/amarna-letters/blob/b8e897e7de1b19c3489460d000411dbd11a70e0e/recovery/play.md) · [Tap targets](https://github.com/HaakTuah/amarna-letters/blob/8325e8e3f7f408fcb1118b8d864027c5b4c3f7a6/recovery/README.md) · [Desktop](https://github.com/HaakTuah/amarna-letters/blob/d109bbd82af992c57426b4147ecc2a8c0936394d/recovery/README.md) · [Phone](https://github.com/HaakTuah/amarna-letters/blob/7656b1b5171b7bb8af47097b45a3b7b5756e40d3/recovery/README.md) · [Seven troop orders](https://github.com/HaakTuah/amarna-letters/blob/9e3c107054ac0245dc52173c1a6309926de9e8da/recovery/README.md) |
| Where did the screen leave me? | [First report](https://github.com/HaakTuah/amarna-letters/blob/3f12af1af4b593b86c94b4110e0a74399cdd73f7/recovery/README.md) · [Hatti’s second audience](https://github.com/HaakTuah/amarna-letters/blob/83a818da52271f9522aac109f74adab1e2aba0ce/recovery/README.md) · [From a phone report to the next envoy](https://github.com/HaakTuah/amarna-letters/blob/3484dc57d96fca395571224fcadbde6e8863eea1/recovery/README.md) |
| Which orders can I send? | [Opening troops](https://github.com/HaakTuah/amarna-letters/blob/35ffa682904fac5c3298c4ffb88ee29b5d9299ac/recovery/README.md) · [An absent court](https://github.com/HaakTuah/amarna-letters/blob/32c35dd0e3fcde6d4b5418b7f10390ee5d7ba9f9/recovery/README.md) · [Five orders to Babylonia](https://github.com/HaakTuah/amarna-letters/blob/48d4121a4cbb8af53f2d00d22cf30f0b51b2f97b/recovery/README.md) · [Two orders for Ugarit’s fleet](https://github.com/HaakTuah/amarna-letters/blob/0f953c807f9e4b10d339e26de97d30c87a1828c3/recovery/README.md) |
| What happens when I seal? | [Enter in Inbox](https://github.com/HaakTuah/amarna-letters/blob/8d028091c0133e8e5f7dea3ee50af1713beebd32/recovery/README.md) · [Unsealed orders](https://github.com/HaakTuah/amarna-letters/blob/ff7daf9a161cc316c2dde47e97ef991a0d0372a6/recovery/README.md) · [Gold spent on failure](https://github.com/HaakTuah/amarna-letters/blob/c82698a7d3c87333ad66d91f316dde4e135b0ef4/recovery/README.md) · [Retry and replay](https://github.com/HaakTuah/amarna-letters/blob/ec723840795b4fc786321c460e80f7696b552f99/recovery/README.md) · [Interrupted turn](https://github.com/HaakTuah/amarna-letters/blob/5f8e4636f49741470a9c6433d104b451dca9bb16/recovery/README.md) |
| How do troop commands differ? | [Joining at Ashur](https://github.com/HaakTuah/amarna-letters/blob/a4d4f797ac75cba15fb464958e70b39598800893/recovery/README.md) · [Supporting a hold](https://github.com/HaakTuah/amarna-letters/blob/34f4124711e1aaa18d585c0a3e1a4fb6cc20de11/recovery/README.md) · [Clearing a destination](https://github.com/HaakTuah/amarna-letters/blob/946de08df7429248cf3b39905f82d637b0271a76/recovery/README.md) · [Disbanding from afar](https://github.com/HaakTuah/amarna-letters/blob/f9ca1817dd0e2fc30efa18d3d61b01053d998c8f/recovery/README.md) |
| What does an envoy promise? | [Standing answers](https://github.com/HaakTuah/amarna-letters/blob/0f48a1659ba06b0199470d01a604669b084fdb48/recovery/README.md) · [Ugarit’s plea](https://github.com/HaakTuah/amarna-letters/blob/731db1a8047a4e3c47f7ad2af959f413856252aa/recovery/clauses/README.md) · [Reasons for decisions](https://github.com/HaakTuah/amarna-letters/blob/5fdc3484b8c885301d61fdc3619c7c9cc46cf410/recovery/README.md) · [Examining a treaty twice](https://github.com/HaakTuah/amarna-letters/blob/0efd3869fdfe187d4232299c08b55e0cb2f196dd/recovery/README.md) |
| Who gets paid? | [Cancelling a fee](https://github.com/HaakTuah/amarna-letters/blob/a197c9abf3d57ddb4e4624e94c58433ba6bd73f6/recovery/README.md) · [Two envoys sharing a treasury](https://github.com/HaakTuah/amarna-letters/blob/a0e175638739f80c0b640e5e4b096d3230e5174f/recovery/README.md) · [Tribute, inventory and scales](https://github.com/HaakTuah/amarna-letters/blob/9a1f7ea963ce9689035b9a1309a8c4e496b0dc69/recovery/README.md) |
| What survives capture or a restart? | [Death and captivity](https://github.com/HaakTuah/amarna-letters/blob/852661e9f1a394c945eb398fdd59d951c1779843/recovery/README.md) · [A captive’s letter home](https://github.com/HaakTuah/amarna-letters/blob/cef2eb87d4d0a0549e65c536a20fd291f6896846/recovery/README.md) · [Orders after reload](https://github.com/HaakTuah/amarna-letters/blob/0d544a6d5d732e651f8763a788bce12dd02f7078/recovery/README.md) · [King lists and maps](https://github.com/HaakTuah/amarna-letters/blob/6c18dba83a2febbfc4cb40cd0baf39f1a5c5000b/recovery/README.md) · [Switching courts](https://github.com/HaakTuah/amarna-letters/blob/f9791f2e8e9080ad361796aa4a509934d47eabdb/recovery/README.md) |
| When do reports arrive? | [At order time](https://github.com/HaakTuah/amarna-letters/blob/58c651ca5bee35fa64ace7c3ab9dae14d9a9cd3a/recovery/README.md) · [Calendar dates](https://github.com/HaakTuah/amarna-letters/blob/4f347cdd0b4d7a0561290668d2e39409a7bb4395/recovery/README.md) · [Refused posts](https://github.com/HaakTuah/amarna-letters/blob/562494f636b06bdfb3cd2065c285fc9b4d09aa18/recovery/README.md) · [Repeat journeys to Kush](https://github.com/HaakTuah/amarna-letters/blob/f0460dc47439e4ec7e751a0ea71036162643c643/recovery/README.md) |
| Whose information is it? | [Two messages from Maya](https://github.com/HaakTuah/amarna-letters/blob/6db4bf2f61f7115a6b4cd22bec6c1a4bba538471/recovery/README.md) · [Names before inquiries](https://github.com/HaakTuah/amarna-letters/blob/6e5dbc3b3f713f156b106885083a569716f2d512/recovery/README.md) · [Two courts and one traveller](https://github.com/HaakTuah/amarna-letters/blob/f9fd08b1c8e27d5022a381fe6fed16709041c540/recovery/README.md) |
| What does each court see? | [A siege wakes the holder](https://github.com/HaakTuah/amarna-letters/blob/3e365132477e7bcba4468282de0ab14010e89b80/recovery/README.md) · [Warnings in Arzawa](https://github.com/HaakTuah/amarna-letters/blob/f458685a99bb9a8c375b2af5c6685cf37caf5637/recovery/20261229-digest.md) · [Accounts of Nesa](https://github.com/HaakTuah/amarna-letters/blob/57fec3eae2ab97e643cdb6a2252315b5ce207e36/recovery/README.md) · [Two dates at Byblos](https://github.com/HaakTuah/amarna-letters/blob/964107ba0f516fda060626519ff68330c54bed01/recovery/README.md) |
| What does the map remember? | [The ruin at Terqa](https://github.com/HaakTuah/amarna-letters/blob/4452b26396a4fc2cf8610b3a59552cf46b1f974f/recovery/README.md) · [A rout at Isuwa](https://github.com/HaakTuah/amarna-letters/blob/528725e171ab13f5343849a6a67ddf0666b2a159/recovery/README.md) · [Army visibility after stepping back](https://github.com/HaakTuah/amarna-letters/blob/15820a5beed887337a1691adbb5ea86b1a1ce7d8/recovery/20261229-markers/findings.md) |
| How does the map respond? | [Borders](https://github.com/HaakTuah/amarna-letters/blob/cba04c08058c020df467a960e2e4ca9f080ca6e4/recovery/README.md) · [Pausing a season](https://github.com/HaakTuah/amarna-letters/blob/92bc282e6587cf5cf952642b3c190759b1c516b5/recovery/README.md) · [Zoom and pan](https://github.com/HaakTuah/amarna-letters/blob/1b8b6030d526efac48705bd1426b3556f7dff096/recovery/README.md) · [Scrubbing and camera teardown](https://github.com/HaakTuah/amarna-letters/blob/80e2d08439e63cd2ecca2864b4ef148dbc1e2ead/recovery/README.md) |

## Technical comparisons

- [Replay test correction](https://github.com/HaakTuah/amarna-letters/commit/66d04ea29d0c2762e71bce38a596c5b907238e0e) and [spy filename correction](https://github.com/HaakTuah/amarna-letters/commit/c5f1a244c2de2e836a7458954e1ba5318665ce02) are the two single-file changes.
  Compare [paired spy checks](https://github.com/HaakTuah/amarna-letters/blob/aeac4ac68f7dc231aaa014f88c45748ec1cc02a1/recovery/README.md) and [three decision log changes](https://github.com/HaakTuah/amarna-letters/blob/882821d483c58ac373ca958d9f0e15a7d05661e4/recovery/README.md).
- [Setup help](https://github.com/HaakTuah/amarna-letters/blob/cf5ba74dd91440e7fcfce590b5311d23b8584082/recovery/README.md) · [Audit steps](https://github.com/HaakTuah/amarna-letters/blob/5a038ca72e79bffa3361d5c14b8ec03b50af3f23/recovery/README.md) · [Type coverage](https://github.com/HaakTuah/amarna-letters/blob/71702b60d599561a84bbfe6fda279a964ea1aeb2/recovery/README.md) · [Startup rules](https://github.com/HaakTuah/amarna-letters/blob/25cf85984191291f23f73a73a4964870ed08a093/recovery/README.md)
- [Package boundaries](https://github.com/HaakTuah/amarna-letters/blob/92b02139da177de5faa57e6eb5f9c7be703dd129/recovery/README.md) · [Test and build resolution](https://github.com/HaakTuah/amarna-letters/blob/cac0caf9c06f257bf2e7b7a1f6d5be560f2f0a7b/recovery/README.md) · [Engine import order](https://github.com/HaakTuah/amarna-letters/blob/14a278b00bf037b9a3951bbdcf92aab352776c41/recovery/README.md) · [Map imports](https://github.com/HaakTuah/amarna-letters/blob/096aa06a15c05ece6dfaef7f80f1e56d9b376272/recovery/README.md)
- [War and capital counts](https://github.com/HaakTuah/amarna-letters/blob/e5053a818762b7a26ec716c25cba7df9e7eb0cf3/recovery/measurements.md) · [Batch comparison options](https://github.com/HaakTuah/amarna-letters/blob/787a009fb35538671579a7656f1f477ae63a0463/recovery/README.md) · [Rulebook percentages](https://github.com/HaakTuah/amarna-letters/blob/e7287d23f3dfb57bb5a43237b89f08a0cba2e5d3/recovery/README.md)
- [Rephrasing a standing answer](https://github.com/HaakTuah/amarna-letters/blob/e50d9e9f8d632751b30604e3b0cacacc4c440160/recovery/README.md) and [seven simultaneous orders](https://github.com/HaakTuah/amarna-letters/blob/35488e7d43bf5b9cfe59030edb63bb42e96d8220/recovery/README.md) use simulated replies and clocks.
- Earlier indexes cover [24](https://github.com/HaakTuah/amarna-letters/blob/8ee21042dda7b035caf4bd77b46420b072f8f1ce/recovery/README.md), [41](https://github.com/HaakTuah/amarna-letters/blob/8275d235c2843ebb8dbb0804ecedf01eb789de4b/recovery/README.md) and [66](https://github.com/HaakTuah/amarna-letters/blob/4760c72b9a19188d0c6a9eb766c6d234d612a5b8/recovery/README.md) records.
  Cumulative receipts [1](https://github.com/HaakTuah/amarna-letters/blob/3f90cbf21795996032bdcf2bdec60277a99b6ed7/recovery/README.md), [2](https://github.com/HaakTuah/amarna-letters/blob/7ea4a310a3c8c7fb0c6d88940179ecf3ccf8b5ea/recovery/README.md), [3](https://github.com/HaakTuah/amarna-letters/blob/420e105ce3af499e09c94632b063860df353e5f0/recovery/README.md), [4](https://github.com/HaakTuah/amarna-letters/blob/1c337b75b8c10d14d0e6e64d0042fa76b9aa88f5/recovery/README.md), [5](https://github.com/HaakTuah/amarna-letters/blob/6717b3a6c7f141558a006380d1bca211634bdca4/recovery/README.md), [6](https://github.com/HaakTuah/amarna-letters/blob/8cf4db18e34152fd534a3ed8e3d6337654ae62ee/recovery/README.md), [7](https://github.com/HaakTuah/amarna-letters/blob/e0df96c0a9109ab815bc42351a66ab7067ad1314/recovery/README.md)
  and combined checkpoints [1](https://github.com/HaakTuah/amarna-letters/blob/2b651a0a45fa42fd1af347432b9734d30dbc12b0/recovery/README.md), [2](https://github.com/HaakTuah/amarna-letters/blob/195724bf32af78ed76a4ef4182022b86cf8a1449/recovery/README.md), [3](https://github.com/HaakTuah/amarna-letters/blob/66aae4d03fa66d33e489f0aa19a28d485b65009a/recovery/README.md) document partial results.

## Offline verification

From this directory, use a trusted copy of [SHA256SUMS](SHA256SUMS), Python 3.9+ and Git 2.56.1.
[The checker](check.txt) expects a trusted, self-contained bare repository with full history and the 90 indexed branch refs.

```sh
sha256sum -c SHA256SUMS
python3 -I -S -B check.txt /path/to/store.git
```

The first six tab-separated fields preserve the LF-terminated source inventory. The last two list the changed paths
in Git order and the SHA-256 of each manifest or sole corrected file.
Each of the 88 manifests covers every other added file in its revision. Paths in `clauses`, `digest` and `shares`
start at the repository root. The rest start beside the manifest.

The checker compares refs, parents, trees, paths and binary patch digests. It applies each patch to its own parent
and reverses it using a temporary copy of the objects. This verifies the saved files without rerunning their experiments.
To read a file offline, use the full commit and path from one row with `git --git-dir=/path/to/store.git show COMMIT:PATH`.

_Generated by [Codex](https://openai.com/codex/)_
