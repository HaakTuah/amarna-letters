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
158.0.8127.18 on the same four-core VM. The phone profile is a 390×844 desktop browser with mobile and touch
emulation and a fourfold CPU slowdown. No physical phone was available. I discarded preliminary timings
with other heavy tests running. Counts are independent of those timings.

### Repeating the same placement

A settled view reuses name boxes. These are browser reads in one placement, after warming the view.

| View | Before | After |
| --- | ---: | ---: |
| Opening on the Levant, 6.70× | 505 | 233 |
| One step closer, 10.72× | 501 | 169 |
| Whole map, 1× | 357 | 230 |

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

## Readings taken

- The 50 ms bar applies to complete frames, so this step leaves #666 open.
- Keeping one layout avoids combining boxes from different camera positions. Measuring fewer boxes needs
  no cache to invalidate when a wall, siege, view or scale changes.
- Only the web renderer changes. The rules, engine, worker, orders and saves are untouched.
