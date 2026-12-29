# Four changes together · Local browser smoke

**Passed once** on tree `54972f21b9c1346f19787c8e0e571097be7c3c26` (TR). The unchanged smoke ran on 29 December 2026 from 12:56:16.326 to 12:59:44.487 UTC and exited 0. Both the page and its worker reported the required `connect-src` violation for the unlisted address. Network isolation alone could not satisfy that assertion.

## Playing through the season

On desktop (1280 × 800) and phone (390 × 844), the trace shows “Customize the table”, Seed filled with 1, successful waits for “The first game” and “Free” to be checked, then “Begin the age”. The helper keeps the normal ending. Home passes the chosen settings to the session before the worker uses `newGame(settings.seed, toConfig(settings))`. The new random seed Home prepares is for the next game.

All eight “Play one season” clicks succeeded. Each wait that followed saw the Season slider maximum increase. The smoke timed four seasons at 33.6 seconds on desktop and 32.2 seconds on phone. Below, click and wait durations come from each Playwright API call’s own start and success times. The click limit was 30 seconds and the advance limit was 60 seconds.

| View | Click start UTC | Click ms | Wait ms | Advance observed UTC |
|---|---|---:|---:|---|
| Desktop | 12:56:36.273 | 59 | 8,212 | 12:56:44.544 |
| Desktop | 12:56:44.726 | 719 | 7,343 | 12:56:52.789 |
| Desktop | 12:56:52.902 | 573 | 8,438 | 12:57:01.913 |
| Desktop | 12:57:02.076 | 604 | 7,127 | 12:57:09.809 |
| Phone | 12:58:13.152 | 74 | 8,077 | 12:58:21.303 |
| Phone | 12:58:21.575 | 395 | 7,347 | 12:58:29.317 |
| Phone | 12:58:29.449 | 211 | 7,635 | 12:58:37.295 |
| Phone | 12:58:37.465 | 199 | 7,652 | 12:58:45.316 |

Both games closed the fourth season with the same events, including battle at Alalakh and word of an earthquake in Sidon. Each showed four threads to watch. The separate automated desktop check selected Egypt, kept its random seed, sealed orders and completed a season. No person played.

The smoke detected no overlap at any of eight zoom steps in the opening, midgame or Hatti’s view on either screen. Opening markers rose from 104 to 245 on desktop and 66 to 219 on phone as small seals fell from 19 to zero. Layer order, tab navigation, camera controls, history, horizontal fit and recovery from the deliberately planted error passed. The game pages reported no unexpected console or page errors.

## What this exercised

The changes combine #1084, #1104, #1108 and the #1110 correction in the [recorded order](https://github.com/HaakTuah/amarna-letters/blob/cf5ba74dd91440e7fcfce590b5311d23b8584082/recovery/trees.txt). TR differs in 26 paths from main `a2a599fd13834691bad610c4e36e6b69e41f92aa`. The smoke, script-game helper and package lock match main. The free setup uses the changed Home screen and game start path without entering any keys. This does not establish how provider settings handle keys, whether a legacy stored entry is cleared, or whether each check and spy report keeps its own identity in a model or file exchange. No live models, bridge or external services were used.

I checked the [prior local record](https://github.com/HaakTuah/amarna-letters/blob/ff339cb84a6967996f3871c00a903f385c90dceb/recovery/README.md) against its checksums and matched all 235 listed test blobs to the archive. The five changed files accounted for 45 passes across check-report (4), spy-report-exchange (2), spy-report-keys (4), who-decides (21) and api-key (14). Six static steps succeeded. The full Vitest count remains **1,920 passed, 6 failed, 1 skipped**. The five Pages setup failures and one runner timeout stand. The separate Pages control stays outside these totals. I repeated no static or Vitest checks.

## Reproduction and limits

[Local steps](repeat.txt) require an existing copy of the tree and its offline dependencies. I verified every tracked blob and mode in a fresh archive, all 3,403 paths. I copied the existing root and web workspace installs without test or build caches. The hidden install lock matched the project lock on versions, sources, integrity fields and links for all 167 entries. Five workspace links resolved locally and 78 absent entries were optional. I checked installed package versions without independently authenticating package contents.

Native Node 24.22.3, npm 11.19.1 and Vite 8.3.8 built 146 files offline with the TR tree ID as `GITHUB_SHA`. Vite warned of a 2,172.26 kB minified chunk. The smoke used Playwright 1.65.0 and Chromium headless shell revision 1254, with a fresh profile, cleared environment, API logging and the built-in screenshot option. A disposable network namespace held only loopback. The browser and server ran inside it after setup capabilities were dropped. CPUs 0–1 and nice 10 describe this run. Times are single observations.

The project's Node pin is 26.14.0. These results leave the runtime constraint, hosted checks, review, merge and release decisions open.

## Private evidence

These SHA-256 values identify the local originals. The logs and five images remain private. Their hashes alone cannot verify the outcomes.

| Record | SHA-256 |
|---|---|
| Sorted build file checksums | `0394ddc2df27c8f737da70c86e5e7c3a21ae50581b33518c7d69eaba9b73cd26` |
| Build output | `7e71f4864f15e62003a8b896410367ec4bdf5949327cedcb3b7f8e8f7a5dda4e` |
| Smoke output | `5420d966f33335c247c71655be16b27293a6ac863caaadd215c6ba66bd1b43ca` |
| Playwright trace text | `3f46bc1e0489c66ba1d666b972efc5d7cd434142466819d933cc6bb31871d1c5` |
| Sorted screenshot checksums | `b582f4a2ec817b932c1e9fdce5844d5470cdce1244780aa79cbf32b2cc885d9d` |

---
_Generated by [Codex](https://openai.com/codex/)_
