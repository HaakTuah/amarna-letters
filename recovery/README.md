# Border generator and season controls · #1098

29 December 2026 UTC · [PR hand-off](https://github.com/HaakTuah/amarna-letters/pull/1098) · [Local repeat instructions](repeat.txt)

**The full browser smoke passed once on the local merge projection.** The four scripted seasons took 30.8 seconds on desktop and 36.4 seconds on phone in total. Both views showed the same closing events, including a battle at Alalakh and news of an earthquake in Sidon, plus four threads to watch. Egypt’s human seat sealed orders and completed a season.

The opening map showed 19 small seals in each view at whole-board zoom and none at maximum zoom. Visible markers rose from 104 to 245 on desktop and 66 to 219 on phone. The smoke found no overlaps at the eight zoom steps in the opening, midgame or Hatti’s view. Layer order, tabs, camera controls, history, recovery from a planted error and horizontal fit passed on both screens.

## What the season clicks measured

On both spectator pages the API log records a fill of `1` in Seed and successful waits for “The first game” and “Free” to be checked. The helper leaves the normal age ending in place. The start handler passes the chosen settings to the worker and keeps the next game’s random seed separate. The worker calls `newGame(settings.seed, toConfig(settings))`. The separate human-seat check selects Egypt and leaves its own seed random.

Each of the eight “Play one season” clicks succeeded after maximum opening zoom, followed by an increase in the Season slider maximum. Both the 30-second click limit and the separate 60-second slider limit stayed in force. These are wall times in milliseconds between Playwright API start and success messages, in order of play.

| View | Clicks | Waits for slider advance |
|---|---|---|
| Desktop, 1280 × 800 | 84, 437, 504, 590 | 6,659 · 7,434 · 7,385 · 7,149 |
| Phone, 390 × 844 | 77, 280, 362, 251 | 12,405 · 7,346 · 7,321 · 7,533 |

## Isolation

The smoke and setup files match #1083 byte for byte. The unchanged test ran once with Playwright 1.65.0 and Chromium headless shell build 1254. The sandbox refused the first Git read and namespace setup. The permitted Git read worked. An isolated network namespace required retaining its setup capabilities just long enough to enable loopback, then dropping them before launching Node. Neither preparation error ran a smoke test.

Only loopback existed in that namespace. The server and Chromium ran inside it. The page and worker each reported the required `connect-src` policy violation for `https://example.com/`. A disconnected network alone could not produce that pass. The private profile, CPU affinity, low scheduling priority, cleared environment and API logging describe this local run. Timings are observations, with no change to the test’s limits.

## What went into the build

The remote test merge `7fb9517e78f8f076ecaea081ea12b97cdce976f2` still joins `830fe27f0758dd25c3bec9262139d76baf61640a` and the PR head in that order. Its tree is identical to the head. That first parent is also the PR head’s sole parent and its merge base with current main. Main has since advanced six first-parent merges, starting with [#1083](https://github.com/HaakTuah/amarna-letters/pull/1083) at `bfe8efc8615abbe98aa4b9e01f2a87c6e5478603`.

| Input in merge order | Commit | Tree |
|---|---|---|
| Current main | `a2a599fd13834691bad610c4e36e6b69e41f92aa` | `a3d95deb6f319e48cdc55d184bfca0e054322fb7` |
| PR head | `b208f8b8961bfc6d01c5da821752b8011876de45` | `a0de5e2eb190ca4b04b109d5eda19995120e1e5a` |
| Clean local projection | No commit created | `a38f121abe00cbdae1eb007daec96515528e2007` |

Git’s merge tree and the materialized index agreed. Relative to main, only `src/web/src/map/features.ts` changed and `src/web/test/map-border-inputs.test.ts` was added. Both matched the PR head. The full binary patch against main had the same SHA-256 as the original patch against the merge base, `d79d9a8d3805bc4beb4293ec6e395d676c3bea5de18ebad4fce1ae5bbde0b6f9`. The projection differs from the head in 1,430 paths with renames disabled, including the lockfile and smoke setup.

## Reading the evidence

The [older hosted run](https://github.com/HaakTuah/amarna-letters/actions/runs/51897868835/job/160454327569) passed both policy checks and reached maximum desktop zoom. A “Play one season” click then timed out at 30 seconds. The record lacks the seed and click number. A finished game can disable that control, as can a busy worker. The prior cause remains unknown.

I verified the checksums and recounted the [saved head results](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/files.tsv) for #1098. The 230 distinct files recorded 1,892 passes, zero failures and one opt-in skip, including four passes each for the source geometry and realm borders. The earlier isolated regeneration reported 280 borders, 188 roads, 41 crossings and no disagreements. The generator, map sources and saved 48,686-byte output (blob `6d088f455dcca3b92ef7019fcff5f5c781ae5907`) still match that head. I reused those results. No Vitest suite or regeneration ran in this smoke check.

The [repeat instructions](repeat.txt) use a standalone checkout and the projected tree as the build ID source. Native Node 24.22.3, npm 11.19.1 and locked offline dependencies built 146 files. Vite warned that a minified chunk exceeded 2,000 kB. The sorted file checksum list hashed to `8cc4cb3d478cb61c1d4d19eb1b2decacd57c3384bea0fb1ab39c9334b80f519a`. Main’s runtime pin is 26.14.0. This local observation leaves the runtime hold, current full selection, final preflight, independent code and security reviews and required hosted checks outstanding.

---
_Generated by [Codex](https://openai.com/codex/)_
