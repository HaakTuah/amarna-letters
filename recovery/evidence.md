# Local checks on 27 December 2026

## Results that still need investigation

- On the #1091 head the ladder case in `who-decides.test.ts` timed out at 123.902 seconds against 120. The full file run alone passed 18 of 18, with the same case at 102.106 seconds. The original failure remains in the totals.
- The #1110 integration on main, tree `5d0de861`, failed the five-game replay case in `runner.test.ts` at 607.032 seconds against 600. The other six cases in the file passed. Compared with GitHub's test integration `5619eb95` the only difference was setup text wrapping in `panels.css`. Matching replay inputs also passed elsewhere, including #1084 at 529.289 seconds. These observations do not explain the timeout.
- Preserve all limits. Treat a separate passing control as a new observation. It does not cancel an earlier result.

## Saved inputs

The standalone save tree keeps a spending limit across continuation and records progress around interrupted orders. The combined tree adds the local versions of #1084, #1104, #1108 and #1110. It retains the integration of the Home changes. Both save selections ran all planned files, including replay. Offline checks used simulated replies. Real service receipt and billing are outside their scope.

There are 27 more passes on the combined tree. Four files account for 24 of them. The repeated-report check adds four, the spy exchange adds two, the spy keys add four and the API-key file inherited with #1110 adds fourteen. The decision file has three more. All 234 other test files from the standalone tree are byte-identical. The two trees still differ in production code.

The #1084 test addition covers tied records, sleeping without orders and the two inboxes. The #1104 note explains the filenames used for repeated spy reports. The #1110 change permits wrapping in narrow setup controls. The #1078 integration includes the package changes under test. Its 231 files included the eight cases that had previously timed out. All eight passed in this local selection.

## Two extra observations on the #1084 fixtures

The public head `33abff34` and the [saved correction](https://github.com/HaakTuah/amarna-letters/blob/26bc8d9a3ed35c06321d37690be68a5fea33b046/src/game/test/who-decides.test.ts) differ in one test file. Its production sources, helpers, dependency manifests and lockfile match main `a2a599fd`. I checked the two positive fixtures against that file and reran copies with extra observations, outside the suite. The disposable main checkout used Node 24.22.3, a simulated service and no network. The checks recorded zero fetch attempts.

- For the [sleeping king](https://github.com/HaakTuah/amarna-letters/blob/26bc8d9a3ed35c06321d37690be68a5fea33b046/src/game/test/who-decides.test.ts#L462-L497), the alert author's name equalled the header's seat label, `Sonnet 5.5 leader`, on live, reloaded and replay records. Haiku handled the small decision. Comparing only the three authors with each other would miss a name that was consistently wrong.
- For the [two reports](https://github.com/HaakTuah/amarna-letters/blob/26bc8d9a3ed35c06321d37690be68a5fea33b046/src/game/test/who-decides.test.ts#L500-L562), the envoy and spy messages each arrived on turn 1 with zero lag on both live and replay. This describes the king at home in this fixture. Other situations can legitimately involve delay.

The corrected suite ran the whole 21-case file in 326.784 seconds. Eight unchanged cases using the full set of Great Kings accounted for 309.723 seconds of individually printed times. The ladder took 16.221 seconds and the new sleeping-alert case 0.337 seconds. Preserve sequential execution within the file. A [prior case](https://github.com/HaakTuah/amarna-letters/blob/26bc8d9a3ed35c06321d37690be68a5fea33b046/src/game/test/who-decides.test.ts#L324-L334) changes how light alerts are treated and restores the method afterward. Overlapping that case with the sleeping-king fixture could change the answer. No overlap was observed.

The two additional observations do not increase suite totals. The correction still needs its own preflight, independent code and security reviews and the authorized hosted checks after runtime clearance.

## Measurement work

The approved [#1049 cleanup](https://github.com/HaakTuah/amarna-letters/issues/1049#issuecomment-8095327431) landed in [#1094](https://github.com/HaakTuah/amarna-letters/pull/1094). The four obsolete game-bot cycle entries took the list from 536 to 532. The script game at seed 1006 replayed on both sides and its logs and final states matched. The reviewed head and main have the same four change results. Removing just those lines from the previous baseline reproduced the current file byte for byte. Keep the remaining baseline intact.

For #1013, three offline observations of the same ten bot tests compared the original search with two experiments that avoided recalculating scores within one search. Each observed 378 searches, 21,056 logical scores and 94 submissions. The recorded results agreed. A separate timing comparison ran the original (A), opponent reuse (F) and candidate reuse (C) in two orders.

| Order | A, seconds | F, seconds | C, seconds |
|---|---:|---:|---:|
| A F C | 66.417 | 61.007 | 75.066 |
| C F A | 77.385 | 68.642 | 59.393 |

These are elapsed times including startup. Most of the advantage for F came from one treaty-heavy case. In the ordinary opening the direction changed between blocks. C also changed direction in the full file. The controls differed by 10.968 seconds. This sample cannot establish a gain for ordinary play. Neither experiment is part of the saved game code.

## Court prices and character views

The six-file court prices experiment from main, tree `50e400ee`, moves fee titles and pricing rules out of the turn code. Both inputs passed type checks and 87 checks in 14 files, including seven local diagnostics. With seed 9 and three neighboring script kings, 20 seasons, the start and final states, three players' observed views, logs and 2,526 ordered decisions matched. A focused follow-up found the same behavior on both inputs. Explicit payment clears the debt. The original fee-due notice still supplies a reason during the same turn. It leaves the scan after the turn changes.

The installed survey saw 130 cycle edges instead of 134, with 528 findings in this experiment. The exception file still lists 532. The missing pairs are court with jobs and court with rides in both directions. These are separate from #1094. Preserve the exception list.

The public engine exported the same 1,062 names, but two ride registrations moved from positions 38 and 39 to 24 and 25. Importing the internal brief first failed on main and succeeded on this tree. A separate character-view experiment with both price and letter data isolated loaded 63 files instead of 158 from that internal entry, one turn file instead of 68. Its full public entry loaded 173 instead of 171. In 15 fresh processes across five layouts, the ten view observations agreed on all five layouts. This evidence does not establish unchanged import behavior or a faster public start.

## What the installed architecture tools can see

The separate architecture example covers 743 supported files on main. The stock configuration still names no systems. With one alias the installed checker resolves five more links, including two from batch into the Node adapter. It accepted three allowed imports and rejected 13 prohibited ones. Twelve systems lack a named entrance and only six files qualify for the raw-input check. Four imports within the LLM workspace and two tests across workspaces deserve individual inspection. No operating setting or exception changed.

The timed test selector gave identical lists on the five paired cases where both sides completed. Three comparisons hit the original time budget on one side. A shell invocation can hide the batch replay dependency. Preserve all workflow shards and the existing test selection. The linked architecture snapshot includes the example, commands and coverage limits.

## Two individual test callers

The [inactive example](https://github.com/HaakTuah/amarna-letters/blob/570e26238135e14eaab7ca54b083d663d4996510/recovery/shape-pilot.json) allows engine tests to use computer players and game tests to use model code. Each of those permissions has one recorded pair. I tested a second map in memory on main `a2a599fd`, using the installed `parseConfig` and `survey` with Node 24.22.3. The standing configuration and the 532 listed exceptions stayed unchanged.

| Direction | Caller files × target files in the example | With individual callers | Actual pair |
|---|---:|---:|---|
| Engine tests to players | 90 × 60 | 1 × 60 | `press.test.ts` to `script-mind.ts` |
| Game tests to models | 107 × 55 | 1 × 55 | `people-play.test.ts` to `prompt-economy.ts` |

These products describe the scope of two permissions. Narrowing them takes the total from 11,285 possible file pairs to 115. Of those, 113 have no observed link. The numbers count code paths, including support files. They do not say which imports would type-check or run.

For the second map remove `players` from the uses of `engine-tests` and `models` from the uses of `game-tests`. Add two systems in the `tests` domain. The longest matching path selects the exact file before its enclosing directory.

- `press-check` covers `src/engine/test/press.test.ts`. It uses `engine`, `engine-tests` and `players`. Its three existing targets remain.
- `people-check` covers `src/game/test/people-play.test.ts`. It uses `engine`, `engine-tests`, `players`, `llm` and `models`. Its seven existing targets remain.

Both maps read 743 files, 4,436 imports and the same 3,832 distinct directed links. Both reported 533 findings, including the same extra file-reader finding at `file-exchange.ts`. No exception was added. I then introduced four type-only imports together in memory. Both maps saw all four. The example added no finding. The second map added exactly two.

| Additional caller | Target | Imported name | New finding on second map |
|---|---|---|---|
| `engine.test.ts` | `script-mind.ts` | `ScriptMind` | Crossing |
| `court-hiring.test.ts` | `prompt-economy.ts` | `peopleLines` | Crossing |
| `press.test.ts` | `board.ts` | `Board` | None |
| `people-play.test.ts` | `text.ts` | `Sb` | None |

A named caller can still reach other files in the target system. The last two controls show why the distinction matters. These were parser observations only. The controls did not enter the test suite.

### What else the narrower map changes

I checked all ordered pairs of distinct paths in the 743-file inventory against the installed rule for imports between systems. A link passes this rule inside one system. Across systems it needs a declared direction and the target's entrance where one exists. The counts exclude other checks.

The two intended restrictions removed 11,170 potential pairs. The map also removed **689 other potential pairs**, with no additions. Counting each once, 163 depart from the press test and 127 from the people test. Of the rest, 244 arrive at press and 155 at people. For example, the people test importing `IdleSeat` from its sibling `small-world.ts` would now need a direction to `game-tests`. None of the 11,859 removed possibilities is an observed link.

The number of actual links crossing a system boundary rose from 2,112 to 2,113. Press now reaches its existing engine test support across a boundary. Distinct directed system pairs with callers rose from 62 to 68. Reporting the two tests under their original systems would miss the new names.

The prior example's saved reach sets put both named tests and both support files in the same 244 of 249 test paths. Those paths contain 229 of 231 Vitest files. With unchanged links, no previous failures and no fallback, that predicts the same reach-based set for an edit to any of the four files. This is an inference from saved links. The selector was not run on the second map. A change of configuration itself may select all tests. Keep explicit checks for `repeat.test.ts` and `pages-workflow.test.ts`, the two outside this set.

## A quoted phrase in the wrong section

The [earlier prompt comparison](https://github.com/HaakTuah/amarna-letters/blob/8cdb824a66ed6ab199350e4674d3aa7d0a28e24e/recovery/README.md#what-the-two-tests-assert) covered 141 starting views. A separate offline check used the Egypt view from the [people test](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/game/test/people-play.test.ts#L57-L67), seed 1 with catastrophe chance zero. Each row checks the same three phrases in test order. The middle phrase is `What you ask: 33% of the harvest in`.

| View | People helper | Full situation | Tax line begins with the 33% phrase |
|---|---|---|---|
| Original | All three | All three | Yes |
| Every province set to a 32% share with no fixed amount, no court letters | First and third | First and third | No |
| Same edited view with a court letter quoting the missing phrase | First and third | All three | No |

In the last row the only added letter was `dispatch("c9", "Mitanni", "What you ask: 33% of the harvest in delta.")`. The contiguous helper block still appeared in every situation. The quote made the whole-prompt search pass while the people section still said 32%. Keep the assertion tied to that section. A line prefix caught this example. Multiline quotations would need a separate check. This synthetic seat view establishes a test weakness if the assertion moves. It makes no claim about a reachable game state.

## Camera and border-generator checks

The #1093 head completed all 230 selected files with 1,900 passes and one opt-in skip. The #1098 head also completed 230 files with 1,892 passes and one opt-in skip. Their five-game replay cases took 561.977 and 537.752 seconds respectively against 600. These local results cannot resolve the earlier #1098 browser smoke timeout.

## Independent recovery check

I fetched the nine recovery refs available through the 19:14 handover into a separate bare repository. For each one I loaded its own parent into an empty temporary Git index, applied the exact binary patch, compared the resulting tree, reversed the patch and checked that the parent tree returned. All nine matched. I also compared the complete changed paths, blob modes and workflow directory to each original parent. #1104 and #1110 inherit an older version of the Pages workflow. Neither recovery branch changes it.

Eleven deliberately incorrect receipts were rejected, including wrong parent, tip, tree, path count and patch digest. This check concerns recovery. It cannot establish play behavior, compatibility with a later main or review completion.

At 22:20 UTC I repeated the restore from the [22:15 handover](https://github.com/HaakTuah/amarna-letters/blob/b46aa0206ee563a32fdf1018aa90e6596ba43f99/recovery/README.md) in an empty bare Git store. The 20 saved tips supplied 11 of the 22 required source commits through ancestry. Adding the 11 pinned pull histories gave 4,094 commits and 50,021 reachable objects. Git found no missing objects. Comparing the two fully enumerated sets showed that the additional histories contributed 136 objects beyond the 49,885 in the saved histories. These were 19 commits, 75 trees and 42 blobs. Counting a negative revision walk alone overstates the difference by two blobs. The SHA-256 of all 50,021 unique object IDs, sorted as lowercase hex with one LF each, was `a2395f1a4e0fa9c3bee5837409d33440538ce0358b9fb449f6232c0f45d250e9`. The copy used no shared object directory, partial clone or shallow history. All 167 changed file occurrences matched. The reader reconstructed 16 tested trees and verified 4,289 distinct blobs totaling 82,669,834 bytes. This check applies to the 22:15 snapshot. Each subsequent handover has a separate inventory.

## Finding the tested source

The [source recipe](https://github.com/HaakTuah/amarna-letters/blob/8c27d3f59f6d1769d2d0411998a757e47c88a617/recovery/README.md) identifies the original history needed to reproduce each tested tree. It includes the two historical file combinations for #1078 and #1110. Running the reader from a freshly fetched branch reproduced 52,795 path entries on the 16 trees, with 4,289 distinct file contents and 82,669,834 bytes across those distinct files. A separate reading matched all 16 whole-tree fingerprints and all 16 test inventories. Keep the source history. The tables supply IDs and reconstruction steps. They rely on the recorded objects remaining available.

## A smaller decision in the engine

The [flight experiment](https://github.com/HaakTuah/amarna-letters/commit/da4aafc392dd65b9a703f0c6e6e14dea050481be) separates two decisions from the captured court’s turn. A fresh load of that rule read only `court-flight.ts`, `seq.ts` and `text.ts`. Eight original test files with 70 tests and two additional observers passed on both main and the experiment. Four direct cases also passed on the experiment, giving 72 and 76 observations. Nine before-and-after state comparisons and the arranged handover at Taidu agreed. That setup supplied earlier travel and a captive. It cannot establish that normal play takes the same route.

Both trees passed the engine and game type checks and the regular shape check. Both had 134 cycle edges and 532 findings. The existing baseline stayed at 532. This is a focused measurement of load scope and observed behavior. The test counts are separate from the 16 selections.

## Additional offline observations

A third-turn example on the full starting map with default rules and seed 8 reached the captive and court sequence using orders. Main and the flight experiment agreed at all four recorded state checkpoints. Both followed the convoy from Nineveh to Ashur, chose the road from Taidu through Ashur to Arbela and rejected the two captive orders. One example establishes reachability under those orders. It gives no estimate of frequency.

A separate diagnostic on main supplied invented spy reports. Three controls passed. Five of eight examples kept the text but associated it with a different observation turn or court. Check how the frame selects a journey when reports share a writer and recipient. The invented arrivals do not establish how often a real game reaches that state. Keep this result separate from the #1104 exchange tests and the suite totals.

## A report date on the map

An ordinary game with scripted responses reached the [paired report failure](https://github.com/HaakTuah/amarna-letters/blob/5f0eea2a196d2a06a44258378ef99d8b517c4b9f/recovery/README.md#paired-reports-from-byblos) on main. Egypt recalled its commissioners on turn 3. Two reports from Byblos reached Egypt together on turn 4 with the correct text for turns 1 and 2. The frame used turn 1 twice. It did so in live, reconstructed and wire-format observations. The map kept the later body with the earlier date. The observer checked the scene data. It did not exercise a browser or a model service. The failure is outside the 16 planned selections. Investigate separately from #1104.

## Registration order and baseline

The [four-tree comparison](https://github.com/HaakTuah/amarna-letters/blob/5f0eea2a196d2a06a44258378ef99d8b517c4b9f/recovery/README.md#public-entry-and-internal-imports) matches the same script game and 87 cases on each input. The two character-view changes reduced the internal entry from 158 engine files to 63. Only the last preserved the full final order of the prototype keys. It increased the public entry from 171 files to 174. No speed improvement is inferred. Both still list all 532 exceptions. The earlier [four removals on main](https://github.com/HaakTuah/amarna-letters/blob/5f0eea2a196d2a06a44258378ef99d8b517c4b9f/recovery/README.md#four-cycle-exceptions-on-main) are complete and no additional changes are authorized.

## Interrupted attempts

Two attempts at the pair of 37-file groups for #1085 and #1095 and the first attempt at the four isolated files for #1085 ended without usable reports. None count toward coverage. The successful four-file #1095 group has its own source and report. It covers model-layer, sleep-reading, who-decides and canary. No timeout was increased.

## Interpreting the outstanding files

At [19:14 UTC](https://github.com/HaakTuah/amarna-letters/blob/cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599/recovery/README.md) six inputs each lacked the same 42 files. On the ten inputs where all planned files ran, those 42 accounted for 33,229,980 of 36,709,676 summed file milliseconds, or 90.5%. The runner and decision files alone accounted for 9,913,150 milliseconds, or 27.0%. These are sums of file durations, including the failures and excluding the separate control. They do not predict elapsed time or transfer results between revisions.

The #1091 ladder case was 21.796 seconds slower in its first run than in the separate control. Eight other cases with durations printed on both runs took 50.336 seconds longer in total on the first run. Only nine of the 18 cases can be paired. Group size and overlap differed. The #1110 runner failure had no recorded concurrent test job. Preserve both outcomes, all time limits and the unresolved causes.

## Which hosted steps ran on these heads

The existing [#1104 preview](https://github.com/HaakTuah/amarna-letters/actions/runs/51960716627) checked out the integration of `0746efcb`. The [1,892 passes, one skip and browser pass](https://github.com/HaakTuah/amarna-letters/actions/runs/51934358052) belong to `4a2621d8`. The [next commit](https://github.com/HaakTuah/amarna-letters/compare/4a2621d80734329e2138c317cf71e997d5a36b25...0746efcb86fcfc6fa40b32551e96a6dccd62dc61) changed eight paths, including the addition of the spy exchange test. Preserve that distinction in review. The [#1108 preview](https://github.com/HaakTuah/amarna-letters/actions/runs/51962864720) used `cc7f4096`, one commit beyond `0cf4d46e`. Both #1108 runs and [#1110](https://github.com/HaakTuah/amarna-letters/actions/runs/51965704347) were previews only. The [#1084 smoke job](https://github.com/HaakTuah/amarna-letters/actions/runs/51962580124/job/160659084234) succeeded with its browser step skipped.

[The #1091 test run](https://github.com/HaakTuah/amarna-letters/actions/runs/51875550393/job/160382699923) records 79.900 seconds for the ladder case at the same file tree. Preserve both local observations and the timeout. No current readiness or review conclusion follows from the earlier jobs.

## Restore a dated copy

An empty repository needs 23 dated heads and 11 additional source histories to reproduce this check. Pull heads can move. Back up an exact match before the names change. The commands below make a new bare store. They do not check out or execute game code.

Use a clean Linux environment, Python 3.11 or later and recent Git. Confirm authorization and stop switches first. Start in a fresh directory with `prior.tsv` from [the preceding inventory](README.md#verify-the-preceding-22-branches) and the [pinned list of extra sources](https://github.com/HaakTuah/amarna-letters/blob/fc588b294952041c29a5c2c0c0968d00c370796b/recovery/input-refs-2125.tsv) saved as `input-refs-2125.tsv`. Set `trusted` to this handover's independently supplied full commit ID. The first step is offline.

```sh
python3 -I -S -B - "$trusted" <<'PY'
from pathlib import Path
from hashlib import sha256
import csv, re, sys


def table(name, digest):
    b = Path(name).read_bytes()
    if sha256(b).hexdigest() != digest:
        raise SystemExit("Check " + name)
    return list(csv.DictReader(b.decode("ascii").splitlines(), delimiter="\t"))


previous = table("prior.tsv", "6b1eab9a26c541e1a5037a2d4e7d7109eae17e8d853356755030a42788ee0f19")
sources = table("input-refs-2125.tsv", "8813610a62b084af2382cfd797a9daec68e2aab3b3da3f1ab6a947e28d96cff8")
tips = {"refs/heads/" + row["branch"]: row["commit"] for row in previous}
tips.update({row["ref"]: row["commit"] for row in sources})
tips["refs/heads/recovery/20261227-handover-2337"] = sys.argv[1]
if len(tips) != 34 or any(not re.fullmatch("[0-9a-f]{40}", x) for x in tips.values()):
    raise SystemExit("Check the expected tips")
with open("expected.refs", "x", encoding="ascii") as out:
    for ref in sorted(tips):
        print(tips[ref], ref, file=out)
with open("fetch.refs", "x", encoding="ascii") as out:
    for ref in sorted(tips):
        print(ref + ":" + ref, file=out)
PY
```

Proceed only if both files were created successfully. This step reads GitHub and writes the local copy.

```sh
bare="$PWD/snapshot.git"
(
  set -eC
  umask 077
  mkdir "$bare"
  git init --quiet --bare --template= --initial-branch=unborn "$bare"
  git -C "$bare" -c core.hooksPath=/dev/null -c fetch.fsckObjects=true fetch \
    --atomic --no-tags --no-recurse-submodules --no-auto-maintenance \
    --no-write-fetch-head --stdin https://github.com/HaakTuah/amarna-letters.git < fetch.refs
  git -C "$bare" for-each-ref --sort=refname --format='%(objectname) %(refname)' > actual.refs
  cmp expected.refs actual.refs
  git -C "$bare" fsck --connectivity-only --no-reflogs --no-dangling
)
```

Stop on any error. If a name has moved, locate the recorded revision in a trusted archive. Never substitute a newer head. The unborn default branch is intentional. Once the names and connectivity match, [include this handover](README.md#include-this-handover) and check the full receipt. Use the same bare directory as both stores for the [history check](https://github.com/HaakTuah/amarna-letters/blob/5f0eea2a196d2a06a44258378ef99d8b517c4b9f/recovery/histories.md#local-preflight). Verify each reader against its own manifest. Retain the verified Git store, the inventory and the independently supplied digest together.

## Run the three readers

A bare Git store has no working directory. Each of these commits has its own `recovery/` directory. Export all three separately. Use a clean working directory with the verified `through.tsv` from the handover and a fresh location for these three subdirectories. Keep `bare` set to the absolute path to the verified Git store, without a colon. Use the independently supplied SHA-256 of `through.tsv` as `expected_sha256`. The commands here run offline.

```sh
python3 -I -S -B - "$bare" <<'PY'
from pathlib import Path
import hashlib, re, subprocess, sys

repo = Path(sys.argv[1]).resolve(strict=True)
pins = [
    ("readers", "fc588b294952041c29a5c2c0c0968d00c370796b", "a6e6ab23cc8c09ea1d6d3d62a3d161340176e5dec314c00b70edaa642d919eea"),
    ("measures", "5f0eea2a196d2a06a44258378ef99d8b517c4b9f", "af7fe670471b819e8817406ff1074aa0c1c8eabc143a082080920ed9990b76a7"),
    ("inputs", "8c27d3f59f6d1769d2d0411998a757e47c88a617", "45e688fe8f4af5233cb87cd1ddab6388aca233d27cc5062bab0323d1e61852af"),
]
for name, commit, checksum in pins:
    def blob(key):
        return subprocess.check_output(
            ["/usr/bin/git", "--no-replace-objects", "--no-lazy-fetch",
             "cat-file", "blob", commit + ":recovery/" + key], cwd=repo)
    manifest = blob("SHA256SUMS")
    if hashlib.sha256(manifest).hexdigest() != checksum:
        raise SystemExit("Check manifest for " + name)
    path = Path(name)
    path.mkdir(mode=0o700)
    files = {"SHA256SUMS": manifest}
    for line in manifest.decode("ascii").splitlines():
        digest, key = line.split("  ", 1)
        if key in files or not re.fullmatch("[A-Za-z0-9][A-Za-z0-9_.-]*", key):
            raise SystemExit("Unexpected name in " + name)
        files[key] = blob(key)
        if hashlib.sha256(files[key]).hexdigest() != digest:
            raise SystemExit("Check " + key)
    for key, data in files.items():
        with (path / key).open("xb") as out:
            out.write(data)
    print(name, len(files), "files checked")
PY
```

Only after all three exports succeed, inspect the programs and run the checks in that same clean environment. Stop on any error.

```sh
(
  set -e
  receipt="$PWD/through.tsv"
  printf '%s  through.tsv\n' "$expected_sha256" | sha256sum --strict --check -
  for d in readers measures inputs
  do
    (cd "$d" && sha256sum --check --strict --quiet SHA256SUMS)
  done
  (cd measures && python3 -I -S -B prerequisites.py "$receipt" "$expected_sha256" "$bare")
  (cd readers && python3 -I -S -B verify-saved-v5.py "$bare" "$receipt")
  (cd inputs && python3 -I -S -B read-inputs.py "$bare")
)
```

The input reader uses the 19:14 tables internally. Compare all 16 printed tree IDs and planned file counts against `tested_tree` and `planned_files` in this handover’s [totals](totals.tsv). Seven rows represent locally assembled inputs. For those rows the tree is the comparison target. The original example with 11 dated branches covers an earlier inventory.

---
_Generated by [Codex](https://openai.com/codex/)_
