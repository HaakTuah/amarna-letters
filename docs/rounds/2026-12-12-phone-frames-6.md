# Phone frames, step six (#666) — fewer boxes to measure

[Step five](2026-11-19-phone-frames-5.md) left the names as the largest single step. Each placement asks
the browser for the size and position of the markers the names must fit around. The opening phone view of
seed 1 asked for 204 boxes under markers already out of the drawing. All 204 were empty. After three zooms
in, 408 were empty. The whole board has none of these, but every city's badge includes concentric circles.

## What the drawing needs

- `rects` and `badgeParts` in `src/web/src/map/names.ts` skip the descendants of a marker flagged `data-out`
  by `InView`. Each marker is checked separately. On that opening board, ten visible candidates belonged
  to cities outside the drawing. They still compete at their city's priority. A collision still uses the
  seal itself to try the smaller badge.
- For an ordinary badge, `cities()` draws the concentric circles outside in. The outermost wall encloses the
  others, the capital ring and seal, strokes included. Without walls the capital ring encloses the seal.
  The first circle among these gives the full box. A besieged city keeps the original measurement of
  every part, including its tents.

## Measurement

The baseline was `main` at a6b2fa54. Each build used Node 26.13.0, Playwright 1.65.0 and Chromium headless shell
158.0.8127.18 on the same four-core VM. The phone profile for timings is a 390×844 desktop browser with
mobile and touch emulation and a fourfold CPU slowdown. No physical phone was available. I set aside the
preliminary timings with other heavy tests running. For the comparisons below I ran one browser at a time
with those jobs stopped. A is the baseline, B the branch. Each pair lists the order run. All differences
are B minus A.

### Repeating the same placement

A settled view reuses name boxes. These are browser reads in one placement, after warming the view.

| View | Before | After |
| --- | ---: | ---: |
| Opening on the Levant, 6.70× | 505 | 233 |
| One step closer, 10.72× | 501 | 169 |
| Whole map, 1× | 357 | 230 |

Time in `map:names` in ms, the 31st of each view's 60 passes sorted by duration, before → after (difference).
The median of the eight readings fell from 14.2 to 10.3 ms at opening, 10.8 to 9.55 ms one step closer and
12.3 to 9.75 ms on the whole map. A single slow run one step closer went the other way by 29.6 ms.
No run of this probe hit the VM's CPU quota.

| Order | Opening | One step closer | Whole map |
| --- | --- | --- | --- |
| AB | 17.3 → 10.9 (-6.4) | 10.2 → 9.3 (-0.9) | 13.6 → 9.9 (-3.7) |
| BA | 11.7 → 9.2 (-2.5) | 18.5 → 9.5 (-9.0) | 12.8 → 9.5 (-3.3) |
| BA | 11.1 → 10.3 (-0.8) | 12.0 → 10.3 (-1.7) | 13.9 → 8.5 (-5.4) |
| AB | 15.2 → 9.0 (-6.2) | 10.9 → 40.5 (+29.6) | 11.3 → 10.1 (-1.2) |
| AB | 18.4 → 10.4 (-8.0) | 9.4 → 8.9 (-0.5) | 12.2 → 9.8 (-2.4) |
| BA | 13.4 → 11.9 (-1.5) | 12.6 → 10.0 (-2.6) | 11.5 → 8.9 (-2.6) |
| BA | 15.0 → 9.6 (-5.4) | 10.7 → 9.6 (-1.1) | 12.4 → 9.8 (-2.6) |
| AB | 12.3 → 10.3 (-2.0) | 10.7 → 8.2 (-2.5) | 11.7 → 9.7 (-2.0) |

The browser reruns the actual placement by the same event
that signals a finished camera glide. Each view gets ten warmups and sixty timed passes, then a separate
pass to count `getBoundingClientRect` calls. Run this with `node --input-type=module` from the project's root
after `npm run build --workspace src/web` on each revision.

```js
import { chromium } from "playwright";
import { serveDist } from "./src/web/serve-dist.mjs";
const { server, root } = await serveDist();
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  serviceWorkers: "block", reducedMotion: "reduce" });
await p.goto(root + "play?watch=1");
await p.waitForFunction(() => performance.getEntriesByName("map:names").length > 0);
await p.waitForTimeout(1000);
await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
for (const label of [null, "Zoom in", "Show the whole map"]) {
  if (label) await p.locator('[aria-label="' + label + '"]').first().evaluate(b => b.click());
  await p.waitForTimeout(750);
  console.log(await p.evaluate(async () => {
    const map = document.querySelector(".mapzoom");
    async function place() {
      map.dispatchEvent(new TransitionEvent("transitionend", { propertyName: "transform" }));
      await new Promise(r => requestAnimationFrame(r));
    }
    for (let i = 0; i < 10; i++) await place();
    performance.clearMeasures();
    for (let i = 0; i < 60; i++) await place();
    const times = performance.getEntriesByName("map:names").map(e => e.duration).sort((a, b) => a - b);
    const rect = Element.prototype.getBoundingClientRect;
    let reads = 0;
    Element.prototype.getBoundingClientRect = function () { reads++; return rect.call(this); };
    await place();
    Element.prototype.getBoundingClientRect = rect;
    return { reads, passes: times.length, middle: times[30] };
  }));
}
await browser.close();
server.close();
```

### Fast through a whole game

`node src/web/soak.mjs --phone --speed fast --seed 1 --minutes 2 --trace`, then desktop at 1280×800 without
`--phone` and `--trace`. Every game ended in season 29 before the two minutes elapsed. The table counts
frames over 50 ms out of all frames the soak measured, including opening. The last column is in percentage
points. The VM hit its CPU quota during 1–6% of scheduling periods in the phone runs.

| Profile | Order | Before | After | Difference |
| --- | --- | ---: | ---: | ---: |
| Phone | AB | 61 / 1637 | 89 / 1775 | +1.29 |
| Phone | BA | 97 / 1805 | 98 / 1686 | +0.44 |
| Phone | BA | 73 / 1927 | 72 / 1961 | -0.12 |
| Phone | AB | 86 / 1699 | 101 / 1688 | +0.92 |
| Desktop | AB | 13 / 2332 | 29 / 2204 | +0.76 |
| Desktop | BA | 25 / 2261 | 15 / 2303 | -0.45 |

On this seed, the phone's pooled share rose from 317 / 7,068 (4.49%) to 360 / 7,110 (5.06%), worse in
three pairs of four. Long tasks also rose from 232 to 269. The recorded names steps averaged 17.3 ms
before (847 ms in 49 passes) and 16.0 ms after (817 in 51). Desktop went in opposite directions across
its two pairs. The repeated placement gains alone cannot establish smoother play.

I then ran four more seeds with the same phone command and `--minutes 1.75`. All eight games ended first,
in seasons 30, 9, 18 and 19 respectively. The VM hit its quota in 0–0.8% of periods. The last two columns
show the browser's long task count and the average time in `map:names` (total ms divided by passes, from
the soak's rounded totals).

| Seed | Order | Before | After | Difference | Long tasks | Names (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2 | AB | 88 / 2095 | 66 / 2233 | -1.24 | 62 → 49 | 28.9 → 15.9 |
| 3 | BA | 34 / 802 | 37 / 802 | +0.37 | 28 → 29 | 19.4 → 13.4 |
| 4 | BA | 63 / 1488 | 71 / 1456 | +0.64 | 47 → 50 | 16.3 → 14.3 |
| 5 | AB | 45 / 1509 | 58 / 1458 | +1.00 | 35 → 47 | 17.2 → 16.9 |

The pooled rate for these four new seeds was 3.90% on both builds (230 / 5,894 before, 232 / 5,949 after).
Across all eight phone pairs, with seed 1 counted four times, the rate rose from 4.22% (547 / 12,962)
to 4.53% (592 / 13,059). Six pairs got worse. Long tasks rose from 404 to 444, while the 101 recorded
placements on each build took a total of 1,974 and 1,583 ms respectively, averaging 19.5 and 15.7 ms.
The reduction in placement work is repeatable. The evidence on frames gives reason to hold the change.

### Where the time went

- All sixteen phone runs had their longest frame before the season number appeared (2.5 to 4.4 seconds).
  The first reading of each soak takes in startup and the first five seconds after Play. The number of
  long frames there rose from 144 to 157. In the remaining readings it rose from 403 to 435.
- The browser timeline captures cover only a later part of play, from the first reading at or after
  season 15 (never reached on seed 3). Across 107 seconds before and 108 after, the trace found 92 and
  72 main-thread tasks over 50 ms. Of those, 27 and 25 spent their largest share in an animation-frame
  callback, 17 and 12 in layout and 13 and 3 in timers. These samples cannot explain the increase across
  whole games.
- `map:inview` spent 743 ms more in total, but a single 799 ms pass in the second seed 1 run on B
  exceeds that increase. The read of the state's fields (`reader:fields`) ran in 2,973 and 3,131
  slices averaging 10.4 ms each. Individual `reader:field:…` entries report kilobytes.

In a separate diagnostic I recorded Chromium's `long-animation-frame` entries and the page's measures
in seed 1 at Fast. Each run shared one CPU at low priority during other jobs. This changed the pace of
play considerably, including how often names were placed, so I excluded these two runs from the comparison.

The longest animation frame on each build was spent mostly running the page's entry script at startup.
Of 443 and 455 long animation frames beginning after Play, 49 and 45 overlapped `map:names`, 339 and 311
overlapped `reader:fields`, and 279 and 282 overlapped `map:inview`. One frame can include several steps.
Overlap alone cannot assign the delay to one of them.

## Behaviour

I compared seed 1 at Fast in 60 before-and-after pairs. Each of 390×844 and 1280×800 ran in light with
reduced motion and dark with ordinary motion. Each pass covered the opening, two zooms, panning away and
back, the whole board and back, four seasons, stepping back and forward, and another whole board.

- In the baseline, across 100 placements, all 7,673 inner circles with their strokes lay inside the outer
  circle's box. I checked the circles after the small badges opened for measurement. All 14,635 box reads
  beneath markers outside the drawing had zero width and height. Besieged cities were set aside for the
  full measurement (50 instances).
- The 5,596 visible marker and label records intersecting the viewport matched exactly by class, province
  or label where present and screen rectangle, compared without regard to order. The moving build could
  differ in the order of units and in markers left outside the screen. I saw no change to placement.
  Of the 60 screenshot pairs, 39 matched pixel for pixel. Across all 40,594,800 pixels, 4,669 differed,
  146 by more than five levels in a colour channel.
- `node src/web/smoke.mjs` passed on both sizes, checking name and marker collisions at each zoom in
  the opening, in play with slow transitions and from Hatti's seat.
- `node src/web/scrub.mjs --holes --season 4` and `--season 28`, each repeated with `--desktop`, found no
  missing marker in 104 checks per run (416 in all) during drag, zoom, glide, season changes and rest.
  The default run had timed out waiting for season 30, beyond the end of this seed's game.
- The independent critique on #1072 found placement unchanged. The season summary covering part of the
  coast, the phone's partly clipped Provinces tab and +1 being less prominent than Play all predate this work.

### Local checks

The two map test files (`map-boxes` and `map-in-view`) passed all eight tests. The full
`scripts/test.sh --maxWorkers=1` passed type-checking, lint and the repository checks. Vitest finished
with 1,870 tests passed, one skipped and these four timeouts. I reran each case separately, still on the
shared VM, with the same limits and one worker.

| Game test | Limit | First run | Isolated retry |
| --- | ---: | ---: | ---: |
| `runner`, script games finish and replay | 600 s | 651.3 s | 676.6 s, timed out |
| `who-decides`, replay with the ladder | 120 s | 183.7 s | 127.1 s, timed out |
| `sleep-reading`, replay with sleeping seats | 120 s | 151.5 s | 80.4 s, passed |
| `model-layer`, request headers and fallbacks | 120 s | 126.1 s | 88.3 s, passed |

The suite was paused between files for the browser measurements. Vitest warned while terminating the
`model-layer` worker after the pause. That file had already reported its timeout. The following
`archive` file passed all six tests in the suite and again in isolation. Two timeouts remain unresolved.

## What to try next

Keep this change in draft. Recheck the frame budget during ordinary play with the timestamps of the
individual steps and the browser's long animation frames on a quiet machine. Measure the state reader
separately. Its large-object path searches all the schema's fields up to the name of each member. An index
of exact names could reduce that search, with the same fallback for names in a different case. Verify
state equality, how soon the panels catch up and the full frame count before considering such a change.

## Readings taken

- The 50 ms bar applies to complete frames, so this step leaves #666 open.
- Keeping one layout avoids combining boxes from different camera positions. Measuring fewer boxes needs
  no cache to invalidate when a wall, siege, view or scale changes.
- Only the web renderer changes. The built game worker was byte-identical. The rules, orders and saves
  are untouched.
