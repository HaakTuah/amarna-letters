# Engine observations and sources

27 December 2026 · [Earlier handover](https://github.com/HaakTuah/amarna-letters/blob/bfabd5ca1ecc26997b9a87eab552454cfbd182e5/recovery/README.md) · [Current queue and lease](https://github.com/HaakTuah/amarna-letters/issues/1062)

**The fourth tree preserved the order of the engine methods and reduced what an internal character view loads.** It also loaded three more engine files through the public entry than main. All four trees agreed in one 20-season script game. Each experiment starts separately from main. Keep the release, runtime, dependency, trial and review holds. No authority to change checks, integrate work or start a hosted run follows from these results.

## What to recover

- [The Byblos date error](#paired-reports-from-byblos) records a failed diagnostic on main. The second of two spy reports carries the first report’s date in the map data.
- [Source prerequisites](histories.md) explains why a handover alone cannot reconstruct the 16 inputs. It covers the [16-branch](saved-2150.tsv) and [18-branch](saved-2156.tsv) inventories. Neither includes this branch or later snapshots. Trust the expected digest from an independent record.
- [Court taken on the road](flight.md) follows a captive, two accepted orders and a forced flight from an ordinary start. The paired observer reached the same outcome and four matching state hashes on main and the flight experiment. It establishes one reachable sequence.
- [Recorded comparisons](order.json) contains the test selection, state and view digests, import counts and registration order for the four trees below.
- [The four exceptions](#four-cycle-exceptions-on-main) records the completed #1049 change and its independent reviews.

## Paired reports from Byblos

**One additional diagnostic failed on unchanged main.** Egypt recalled its commissioners on turn 3 of an offline game with seed 3. Two reports from Byblos arrived together on turn 4. The text correctly named observation turns 1 and 2. The live frame, a reconstruction from saved turns and the frame sent through the wire format all attached turn 1 to both reports. The map scene kept the second body with the first date.

The [frame builder](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/web/src/session/frames.ts#L361-L371) selects the first earlier journey matching the recipient, report kind and character. The [map scene](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/web/src/map/scene.ts#L743-L753) keeps the last report per place and kind. The [label code](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/web/src/map/tokens.ts#L134-L142) uses the frame’s observation turn. At the Egyptian court that gives Akhet instead of Peret for the second report. This last consequence follows from source inspection. The observer stopped at the scene, before browser display.

[The observer](arrival-path.txt) used ordinary orders, the game runner, script minds and a template narrator. It selected the first delivered pair from engine records before reading the result in the frame. Types passed. The assertion comparing the report dates with the frames and marker failed at line 87. See [the recorded result](arrival.json). This is a same-author, same-place example. It does not establish a frequency, an incorrect province during ordinary play or any behavior of a model service. The key handling in #1104 is a separate question. Keep this diagnostic outside the suite totals.

## Public entry and internal imports

Each load count shows distinct engine files followed by the number under `turn/`. A fresh process imported the indicated entry first. The ride positions are one-based indexes for `rideAsk` and `ridersBack` in the enumerable keys of the turn engine prototype after assembly. Findings and cycle edges are measured by the original shape reader. Every tree kept the same 532 listed exceptions.

| Tree | Character view | Public entry | Ride positions | Findings | Cycle edges |
|---|---:|---:|---:|---:|---:|
| [Main](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa) | 158 / 68 | 171 / 68 | 38, 39 | 532 | 134 |
| [Court prices](https://github.com/HaakTuah/amarna-letters/commit/bb814c3bd94bfd3db1f8a0f6f35078efb7676502) | 159 / 68 | 172 / 68 | 24, 25 | 528 | 130 |
| [Narrow view](https://github.com/HaakTuah/amarna-letters/commit/04bdaa6f3d59ace895402cd33b7054cb7343f0e8) | 63 / 1 | 173 / 68 | 24, 25 | 526 | 128 |
| [Ride agreements](https://github.com/HaakTuah/amarna-letters/commit/63339d339f74f284a0b3cb19323b12d4534e7083) | 63 / 1 | 174 / 69 | 38, 39 | 526 | 128 |

All four public imports exposed the same 1,062 names. After assembly each had 510 enumerable keys on the turn engine prototype. The summaries of the sorted names, property flags and string representations of the values agreed. These comparisons do not prove function identity or equal initialization behavior. The ten character-view examples also matched, including a price quoted to one court and hidden from another. Only the first and last trees shared the same final key sequence. Loading the internal brief first on main failed because `OrderSchema` was unavailable during initialization. That import on each of the three experiments reached 50 files and no turn files. File counts alone cannot establish startup speed. In the JSON, `initial_keys` refers to the pre-assembly snapshot after loading the engine core and, on the view path, exercising the fixture. Only the file counts refer to the instant just after the first import.

The narrow view separates the job prices and letter data read by the view. The last experiment additionally moves shared ride agreements and their per-engine quote cache. Its patch differs from the narrow tree in four files. The two extra agreement checks, one on each of the last two trees, show that two engines over the same state keep separate agreement data. No exception was deleted from either input.

## What was tested

The same 14 files passed on all four trees, 87 cases per tree. Ten tracked files supplied 80 cases. The four additional files supplied seven. These counts stay outside the 16 selections in the handover. Both type checks and the ordinary shape command also passed on each tree. The offline runtime was Node 24.22.3.

The game used seed 9 with Mitanni, Assyria and Babylonia initially scripted and the remaining kings initially idle. The observer compared 21 checkpoints covering the prepared start, 19 continuing turns and the terminal state, which still had turn number 20. The digests cover serialized state and selected fields for the three players, including prices, the inbox and the season brief. Each tree replayed its own recorded game. All four runs produced 2,526 decisions, 102 final inbox items titled “A job done” and zero logged model calls. The digest of each complete observation line, excluding the label and newline, is SHA-256 `79af81c616360296954bbf23a5fef0db7ac6eaa258726c065cc05f9439021e2e`. The example does not cover every order combination, other seeds or external services.

The following files preserve the observer source as plain text. They are outside the test collections. Any later execution requires a permitted disposable environment with the original tree, dependencies, runtime rules and unchanged time limits.

| Source | Position in the disposable input |
|---|---|
| [Court notices](court-notices-sample.txt) | `src/engine/test/court-notices-sample.test.ts` |
| [Rides](court-rides-sample.txt) | `src/engine/test/court-rides-sample.test.ts` |
| [Character views](court-view-sample.txt) | `src/engine/test/court-view-sample.test.ts` |
| [Game and replay](court-trajectory.txt) | `src/game/test/court-trajectory.test.ts` |
| [Two engines](ride-interop.txt) | Separate `src/engine/test/ride-interop.test.ts` |
| [Cold imports](people-load.txt) | External observer with the disposable tree at `/work`. Its three entry arguments are `view`, `public` and `brief`. |
| [Report arrival](arrival-path.txt) | Separate `src/web/test/arrival-path.test.ts` |
| [Court flight](natural-flight.txt) | Separate `src/engine/test/natural-flight.test.ts` |

## Verify without running the game

Start with the exact trusted recovery commit. The local readers use Linux, Python 3.11 or newer and recent Git at `/usr/bin/git`. Set `git_directory` to a trusted local Git directory holding the commits linked above and the flight commit. Run these commands from this recovery directory.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B read-order.py "$git_directory" --controls
python3 -I -S -B read-flight.py natural-flight.txt --git-dir "$git_directory" --controls
python3 -I -S -B read-arrival.py "$git_directory" --controls
```

The first reader checks the four trees, parent revisions, patch and baseline identities, all 14 source digests, two more observers, counts, order and replay record. It rejects 16 deliberate inconsistencies. The flight reader checks 25 altered examples. The arrival reader checks eight source files and 11 altered results. Its successful exit confirms the failure record. It gives no passing credit to that test. Source and record checks can establish consistency. To reproduce the observations themselves would require fresh execution.

## Shared files on nine heads

[Compare the files](compare-files.py) against the fixed [19:14 tables](https://github.com/HaakTuah/amarna-letters/tree/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery) and [input recipe](https://github.com/HaakTuah/amarna-letters/tree/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery). Give `tables` and `inputs` the paths to those two recovery directories. This check also needs the nine original PR heads in the Git directory.

```sh
python3 -I -S -B compare-files.py "$tables" "$inputs" "$git_directory"
```

All 42 test paths outside the short group on #1093 had the same contents on those nine heads. The production source inventories agree in the engine, batch and model interface packages. The game has two distinct inventories and the web package has four. Matching test files cannot replace a missing run on another head. At 19:14, those 42 files accounted for 33,229,980 of 36,709,676 summed file milliseconds on the ten inputs that ran all planned files, including two failed selections. Read the latest handover for subsequent coverage.

## Four cycle exceptions on main

[PR #1094](https://github.com/HaakTuah/amarna-letters/pull/1094) merged on 26 December 2026 at 14:16:13 UTC. The approved change for [#1049](https://github.com/HaakTuah/amarna-letters/issues/1049#issuecomment-8095327431) is complete. It removed four obsolete cycle entries from the script kings’ game code. Leave every current exception and check in place.

| Revision | Git commit |
|---|---|
| Before | [`d3596ef68e157175c82c9474a7e9e1df36cd09f9`](https://github.com/HaakTuah/amarna-letters/commit/d3596ef68e157175c82c9474a7e9e1df36cd09f9) |
| Reviewed head | [`23de61dc750205727a6680463a1b69a0fa5a54b6`](https://github.com/HaakTuah/amarna-letters/commit/23de61dc750205727a6680463a1b69a0fa5a54b6) |
| Merge on main | [`a2a599fd13834691bad610c4e36e6b69e41f92aa`](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa) |

The exception list went from 536 to 532, including a change from 138 to 134 cycle entries. The same 12 readers remain. Deleting the following four lines from the earlier list reproduces the checked-in file byte for byte. All paths below are relative to `src/game/src/bots/`.

| Importer | Target |
|---|---|
| errands.ts | statecraft-court.ts |
| rides.ts | errands.ts |
| statecraft-court.ts | errands.ts |
| statecraft-court.ts | rides.ts |

A listed cycle entry means that an edge participates in a cycle. Only one back import had to go. Moving the reliability and hiring calculations into errands broke the two loops that shared that import. Other imports can remain without being part of a cycle. The court module still exports the same reliability binding. The maximum price test is unchanged and now local to errands.

[verify-four.py](verify-four.py) independently checks the exact change scope, merge parents and final tree. It reads Git objects without a checkout and reconstructs both changed source files byte for byte from the prior versions. It also verifies the new test file and the exact four-line deletion with no additional change. It does not run the game. On Linux with Python 3.11 or newer and recent Git, give the script the absolute path to an existing trusted Git directory holding the three revisions.

```sh
python3 -I -S -B verify-four.py "$git_directory"
```

### Behavior and reviews

The [recorded comparison](https://github.com/HaakTuah/amarna-letters/issues/1049#issuecomment-8095327431) reports that the shape check with the old list found exactly those four obsolete entries. The check with the corrected list read the same 3,960 functions and 4,436 imports with none obsolete. All 198 behavior comparisons matched. Two scripted game replays matched logs and final states. The [updated pair](https://github.com/HaakTuah/amarna-letters/actions/runs/51957549492) and [main](https://github.com/HaakTuah/amarna-letters/actions/runs/51959833827) each recorded 1,899 passes, one optional skip and a successful browser smoke check. Keep the [earlier limitations](https://github.com/HaakTuah/amarna-letters/issues/1062#issuecomment-8094802407).

[First code reading](https://github.com/HaakTuah/amarna-letters/pull/1094#issuecomment-8095047403) · [Second code reading](https://github.com/HaakTuah/amarna-letters/pull/1094#issuecomment-8095054592) · [First security reading](https://github.com/HaakTuah/amarna-letters/pull/1094#issuecomment-8095050002) · [Second security reading](https://github.com/HaakTuah/amarna-letters/pull/1094#issuecomment-8095056415)

All four name the reviewed pair above. They are recorded in PR comments, each with a score of 10 of 10. They cover that pair alone. They give no clearance to any recovery experiment. No additional removal is authorized.

---
_Generated by [Codex](https://openai.com/codex/)_
