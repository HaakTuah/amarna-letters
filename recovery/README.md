# Which checks actually ran

27 December 2026 · [Local observations at 19:14](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/README.md) · [Source recipes](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md)

**Keep the complete checks, the local failures and all review and runtime holds.** The table covers one existing pull request run of *Build, test and publish* for each of 15 selected heads. These records give historical evidence only. Verify the current pair and its required work after the holds lift. No job was started for this study.

| Historical result | Pull requests | What the record shows |
| --- | --- | --- |
| Four shards and browser step passed | #1077, #1078, #1085, #1093 | Browser command completed |
| Four shards passed, browser step failed | [#1098](https://github.com/HaakTuah/amarna-letters/actions/runs/51897868835/job/160454327569) | The local passing file list leaves this failure open |
| Four shards passed, browser command skipped | [#1084](https://github.com/HaakTuah/amarna-letters/actions/runs/51962580124/job/160659084234) | Smoke reported success for a test-only change |
| Four shards passed, smoke job skipped | #1071, #1091, #1095, #1096 | No selected web path |
| Notes only | #1074, #1100 | Selection ran, no shard or browser step |
| Preview only | #1104, #1108, #1110 | No selection, shard or browser step |

The 40 shard logs contained **2,295 file entries** across 234 names, 18,915 passed cases and ten skips. These are repeated observations across revisions. The skipped case in each run belongs to `src/web/test/probe.test.ts`. Each test job reported the same checkout as the selection job in its run.

## What changed between the bases

The [run table](runs.tsv) distinguishes the pull request head, the commit actually checked out, the base named by its merge message and the comparison base printed in the selection step. The PR count measures the PR diff. The selection count measures the paths printed by the job. The web count uses the Pages pattern for relevant application paths. The following three checks used an earlier comparison base than the integration base.

| Selection job | PR paths | Paths printed | Web paths |
| --- | ---: | ---: | ---: |
| [#1077](https://github.com/HaakTuah/amarna-letters/actions/runs/51931565716/job/160561576275) | 1 | 1,425 | 11 |
| [#1078](https://github.com/HaakTuah/amarna-letters/actions/runs/51920563658/job/160526557818) | 4 | 1,420 | 9 |
| [#1085](https://github.com/HaakTuah/amarna-letters/actions/runs/51910691979/job/160495033936) | 3 | 8 | 7 |

For example, #1077 changed one Markdown file. The job compared from `8cd8e945` to `8ad8d39f`, an integration onto `50456967`. Its printed list also includes the game bot files and the map zoom code. Inferring that selection from the single current PR path would miss both the shards and the browser run.

In the three preview rows, the integration contains the later Pages workflow `a197382b`. Reading the PR head by itself gives `832ceafc`. The preview result cannot supply test evidence. A dash in a base, path count or job field means the step was absent. `no-job-step` means the smoke job was skipped entirely. `skipped` records a skipped browser step within a job that did run. `withheld` marks preview-only builds.

## Earlier versions of the same changes

The existing [#1104 preview](https://github.com/HaakTuah/amarna-letters/actions/runs/51960716627) checked out the integration of `0746efcb`. The [1,892 passes, one skip and browser pass](https://github.com/HaakTuah/amarna-letters/actions/runs/51934358052) belong to `4a2621d8`. The [next commit](https://github.com/HaakTuah/amarna-letters/compare/4a2621d80734329e2138c317cf71e997d5a36b25...0746efcb86fcfc6fa40b32551e96a6dccd62dc61) changed eight paths, including the addition of the spy exchange test. Preserve that distinction in review. The [#1108 preview](https://github.com/HaakTuah/amarna-letters/actions/runs/51962864720) used `cc7f4096`, one commit beyond `0cf4d46e`. Both #1108 runs and [#1110](https://github.com/HaakTuah/amarna-letters/actions/runs/51965704347) were previews only.

## Local comparison

The [membership table](membership.tsv) gives one column per historical four-shard run. A cell identifies the shard that reported that file. A dash means absent. [Shard totals](shards.tsv) give GitHub job IDs, counts and SHA-256 digests of the sorted path lists, one ASCII path and line feed per entry. All four shards in each run had disjoint names.

Nine runs had corresponding local plans. For partial local lists, the comparison fills in the common 42 planned long and replay paths from #1093, checked against #1098, for **path comparison only**. The local reports and the [source inventory](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/inputs.tsv) distinguish observation from plan.

- The file names match for #1084, #1085, #1091, #1093, #1095, #1096 and #1098. This says nothing about file contents or results on another tree.
- The historical #1077 integration includes one more file, `src/game/test/clause-report.test.ts`.
- The local #1078 integration includes two more files, `src/game/test/court-hiring.test.ts` and `src/web/test/pages-workflow.test.ts`.
- #1071 lacks a corresponding local plan here. The other five historical runs had no test list.

## How much of the missing list appears in older runs

Each of six local heads still needs the same 42 files. Four earlier checkouts reported all 42 paths. The two others (#1074 and #1100) ran the notes selection only. **All 252 local results stay open.**

| Head compared with earlier checkout | GitHub comparison |
| --- | --- |
| [#1077](https://github.com/HaakTuah/amarna-letters/compare/6e89f7b65367eeaca5ca8d838880aa58a577e4ed...8ad8d39fe2a1f51c81ad1bfd04bb4abe8e22e8bd) | At least 300 files differ. All 42 test object IDs were read individually on both revisions and matched. |
| [#1085](https://github.com/HaakTuah/amarna-letters/compare/5c0fcda324611040719aaa3d683a8f999317a9d4...658cacfd36092d17d4cf8cc8f494c275f69c7e15) | Five web paths differ, the zoom source and four scripts. |
| [#1095](https://github.com/HaakTuah/amarna-letters/compare/5dc0657e1125e6b5375b6cf8d73c3e974aefbe1c...399b60ec2ca291bac7fc7c319300f60833714c32) | No file difference reported. |
| [#1096](https://github.com/HaakTuah/amarna-letters/compare/02dc2afb57a2934db5298385204a4467b95c1ef5...6d56e064f5e99a234569ed8eb6c35b8be2d3060d) | No file difference reported. |

[Long files](long.tsv) joins the 168 historical file observations by path. Each row gives the local grouping from #1093, the test blob on both #1077 revisions, the number passed in **each** of the four earlier runs and the four whole-file times in milliseconds. Look up the shard by path and PR in [membership.tsv](membership.tsv), then the job in [shards.tsv](shards.tsv). Grouping here describes the local plan. The earlier checkouts used their own shard assignments.

The four isolated files accounted for 47 cases, the 37 remaining files for 329 and replay for seven. Those 383 passes per checkout are **already included** in the historical totals above. Matching case counts or test files do not establish the same runtime, game code, test selection or result on a different checkout.

## Timing limits

[Case timings](cases.tsv) distinguish individual cases from whole files. The ladder case is in `src/game/test/who-decides.test.ts`. Replay is the script games case in `src/game/test/runner.test.ts`. The IDs identify those test blobs at the actual checkouts. Every listed case passed in its historical job.

[The earlier #1091 result](https://github.com/HaakTuah/amarna-letters/actions/runs/51875550393) had no file differences from its PR head. The ladder case took 79.900 seconds in that job. The later local case timed out at 123.902 seconds against 120. It took 102.106 seconds in the separate local control. Machines and scheduling differed. The cause remains open.

The #1084 ladder case took 11.060 seconds on a **different test**. Its file has 19 tests, and it runs the ladder through two seasons. The other nine use six seasons and have 18 tests in that file. The corrected local #1084 input has 21. The #1110 preview supplied no replay measurement. Keep the 607.032 second local failure against 600.

## What the #1098 timeout locates

The [job](https://github.com/HaakTuah/amarna-letters/actions/runs/51897868835/job/160454327569) printed both opening desktop zoom reports, including 245 markers at zoom 24. It then reported a 30-second timeout in `page.click`. The four-season report never appeared. In the [actual smoke script](https://github.com/HaakTuah/amarna-letters/blob/7fb9517e78f8f076ecaea081ea12b97cdce976f2/src/web/smoke.mjs#L146-L164), the only direct page click between those reports targets **Play one season**. The following wait for the slider has a separate 60-second limit. The log does not identify which of the four clicks stalled, the seed or the cause.

[Main's script](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/web/smoke.mjs#L152-L189) checks that the opening map has drawn, labels the click and the wait separately, and captures the preceding season number and the phase when available. Keep those diagnostics for the next authorized comparison. The older failure stays open.

## Reading this copy

Use a trusted local copy of the pinned 19:14 recovery directory as `snapshot`. In this directory, verify the manifest first. Use only an already cleared, compatible local Node runtime for the reader. It reads the five adjacent tables and two pinned tables from the supplied directory. It does not run the project or contact a host.

```sh
sha256sum --check --strict SHA256SUMS
node read-history.mjs "$snapshot"
```

The reader checks row counts, job assignments, disjoint path lists, shard digests, case sizes, step outcomes, the long file extract and the nine comparisons. It pins all five tables, checks the 14 shared heads and distinguishes 67 jobs. The manifest also covers the reader and this note. The check cannot authenticate original job logs or re-create expired checkouts. Run links follow `https://github.com/HaakTuah/amarna-letters/actions/runs/RUN/job/JOB` with the numeric IDs in the tables.

---
_Generated by [Codex](https://openai.com/codex/)_
