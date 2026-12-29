# Pausing a loss and stepping back can hide an army in the previous season

2026-12-29 · Independent offline reproduction on main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

At Normal speed, a spectator can click **Auto-play**, **Pause** while a destroyed army still stands,
then **One season back**. The earlier season has one army. Its counter disappears and stays
hidden while history is open. Waiting for the loss to land before pausing gives the correct counter.

## Evidence

Actual React Play buttons, Session, GameMap, SVG renderer and styles. A stub worker delivers two
prepared frames through the session's message handler. One Egyptian army in Gaza (Hazzatu) is
destroyed in the second frame. No other units. Same god view, zoom 12, 1280 × 800 throughout.
The page computes a battle and `landAt = 1800` ms. Playwright clicks enabled buttons with the mouse
and advances a controlled clock 128 ms per click. The late control adds 2056 ms before Pause.

| Settled observation | Scene units | Keyed | DOM | .off | data-out | Visible | Pending removals |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Earlier season initially | 1 | 1 | 1 | 0 | 0 | 1 | 0 |
| Loss queued, then early Pause | 0 | 0 | 1 | 0 | 0 | 1 | 1 |
| Early Back | 1 | 1 | 2 | 2 | 0 | 0 | 1 |
| Loss landed, then late Pause | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Late Back | 1 | 1 | 1 | 0 | 0 | 1 | 0 |
| In-memory trial, either Back | 1 | 1 | 1 | 0 | 0 | 1 | 0 |

Both Back readings remained identical 8056 virtual ms later. Each includes a new name placement
and no outstanding renderer steps or placement frame. Visible means a nonempty token background
with computed visibility and opacity and a hit at its centre. Both duplicates carried the original
title. The lone correct counter also matched the renderer's key. No camera movement or culling.

## Cause and narrow comparison

Paths below are under `src/web/src`. `map/tokens.ts` drops the key in `reconcile` while
`map/svg-renderer.ts:325` keeps the old node on a delayed removal. `session/client.ts`
holds live playback across `stepBack`. `pages/Play.tsx:609–610` passes no historical playout
but still passes held. On the season change `playSeason` releases the timers, then
`renderNow:374` immediately holds them again. It only cancels land at 411. The stale removal
stays held. The replacement overlaps the old node, so `map/names.ts:140–146` hides both.

In a disposable bundle, on **season or viewer change only**, cancel and run pending leave callbacks
before releasing the old hold. That alone restored the marker but left the renderer held by the old
land timer. Cancelling land there too restored both the marker and the late control's released
renderer state. The session stayed paused. Ordinary landing still removed the unit. A separate
fix should preserve same-season pauses and check resume, changed viewer and multiple losses.
No product change or broader clearance here.

## Reproduce

From the pinned main checkout with its locked dependencies, Node 24.22.3 and cached Playwright
Chromium (observed 158.0.8127.18), set `PLAYWRIGHT_BROWSERS_PATH` to the cache if needed.
Run `node --input-type=module < recovery/20261229-markers/probe.mjs.txt`. Assertions describe
the observed failure on main and recovery in the trial. Fresh offline contexts block external
requests. The script writes no bundle to disk.

For the two optional early-Back repeats, set `OBJECTS` to a local Git repository with
#1085 `5c0fcda324611040719aaa3d683a8f999317a9d4` and #1093 `93ccd9105079c6b2ddeba180a9ac136109036858`.
Comparing each with main under `src/web/src` gave only `map/zoom.ts` changed. Substituting each
camera blob in memory reproduced the same failure. All used main dependencies and engine.
This establishes control reachability with planned frames. It does not establish frequency
in generated games or cover a real worker, whole PR builds, full suites or performance.
No helpers or simulations. #666 and #1072 remain held.

— Codex
