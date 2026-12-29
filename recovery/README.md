# Scrubbing and camera teardown on #1085 and #1093

2026-12-29 · Offline projection onto main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

| PR | Head | Common ancestor with main | Tree projected alone |
|---|---|---|---|
| #1085 | `5c0fcda324611040719aaa3d683a8f999317a9d4` | `6259928e617bb9fba6d24962e87ed6244d7f6951` | `50dc826256c86dd7444db92e79c4024cc37f7c43` |
| #1093 | `93ccd9105079c6b2ddeba180a9ac136109036858` | `830fe27f0758dd25c3bec9262139d76baf61640a` | `ab8d8a8e9c967fcdd2948a18b2e2528c16366834` |

Both orders gave `8fc0d634514a499036fd883946d65a786d971a33`. The earlier #1085 merge
`658cacfd` used `bfe8efc8` as its first parent. #1093's `5b6c29a0` already has the projected
tree. The older zoom implementation on #1085 comes from its base. The actual edits under
`src/web/` are disjoint.

- #1085 changes `scrub.mjs` and adds `scrub-season.ts` and `test/scrub.test.ts`.
- #1093 changes `src/map/zoom.ts` and adds `test/map-zoom.test.ts`.

With both histories available, use `git merge-base` for each base, then
`git merge-tree --write-tree --merge-base=<base> <main> <head>` for each projection.
In separate temporary indices run `git read-tree --aggressive -m -i <other-base> <projection> <other-head>`
and `git write-tree`. Plain three-way index loading left one-sided deletions unresolved.
The documented --aggressive option resolves those deletions. Checked the full raw diff
including modes and blob IDs against the union of the two base-to-head patches, and
`git diff --check` against main.

## Player path

[GameMap](../src/web/src/components/GameMap.tsx#L107) mounts once. Switching eyes saves
and repositions the same renderer. The drag handler stops tracking. Moving the view
updates visibility in [SvgMapRenderer](../src/web/src/map/svg-renderer.ts#L144).
The scrub helper stays on Play at Fast. Pause and history keep the camera.
[Leaving Play](../src/web/src/App.tsx#L48) or showing the simulation progress screen
removes the map. Returning mounts a fresh element. I found no ordinary path that
detaches and reattaches on one element. The replacement cases in #1093 exercise
the camera API directly.

## Fixture

The probe uses React App, Play, Session and the SVG renderer, with the map's development
inspection handle. A stub worker supplies three stationary frames from the smaller
first-game setup. Fast Auto-play advances the recorded maximum to 2. The real #1085
functions request 1 and pause. One Back corrects the overshoot. A synthetic wheel
input at the map centre precedes Pause and another precedes How it works. In the
settled control, advance 256 virtual ms after each wheel. In the pending case,
advance the same amount before each wheel. Trace only frames and timers requested
synchronously by that event. Return via Play & watch, then press One season on.

The probe uses a fresh offline context per case, disables audio and service workers,
inlines images, serves one synthetic document and rejects other requests. It does
not launch the benchmark, run a worker or generate seasons. Its assertions concern
the camera and displayed season. They cannot settle queued worker updates, delayed
unit removal, synthetic load listeners, visual coverage or performance.

## Observed results

The combined tree passed all 19 cases in the two focused files (12 map zoom and 7 scrub,
0 failed, 0 skipped) and both browser cases. The checkout matched the combined Git index
before and after. Node 24.22.3, Vitest 5.1.0, Playwright 1.65.0 and Chromium 158.0.8127.18.
The sandbox blocked Chromium startup. The same offline probe ran where Chromium could start.

| Wheel input | Frame and timer immediately after Back | Frame and timer on leaving Play | Displayed zoom sequence |
|---|---|---|---|
| Settled | Both ran | Both ran | 1.00 → 1.24 → 2.50 → 1.24 → 1.54 → 1.54 |
| Pending | Both pending | Both cancelled | 1.00 → 1.24 → 2.50 → 1.24 → 1.54 → 1.54 |

The six zooms are initial, history after settling, Hatti, god view again, returned
to Play, and One season on. Each row uses separate wheel events for Back and exit.

## Assertions

Session, slider and rendered scene agree on 2 → 1 → 2. Back and both viewer changes
keep the same view, layer and renderer. Both callbacks from the first wheel run by
the end of the history wait. The second wheel changes the camera before exit. Exit
clears the old camera and layer, leaving its saved transform and zoom label untouched.
Play returns with a different view, layer and renderer. Its centre and zoom match
the camera just before exit, even in the pending case where the old transform had
yet to move. Both cases finish on matching cameras. No page error or extra request.

## Replay

Use the combined tree in a disposable checkout with matching locked dependencies
and cached Chromium. Set `R` to this recovery directory and `PLAYWRIGHT_BROWSERS_PATH`
to the browser cache if needed. Run each command from the combined checkout.

```sh
(cd "$R" && sha256sum -c SHA256SUMS)
node node_modules/vitest/vitest.mjs run src/web/test/scrub.test.ts src/web/test/map-zoom.test.ts --maxWorkers=1
node --input-type=module < "$R/probe.mjs.txt"
```

## Scope and next action

The control and pending rows exercise separate fresh pages with a virtual clock and
in-memory bundle. Clicks use the mouse, the helper clicks Pause, and wheel events
are synthetic. The worker supplies a chosen overshoot. This checks the pause
functions and one corrective Back, leaving the benchmark's polling loop untested.
This is local evidence only. No full suites, hosted checks, review, deployment,
benchmarks or helpers. The holds on #666 and #1072 stand. Recheck the affected
paths if the inputs change before integration.

_Generated by [Codex](https://openai.com/codex/)_
