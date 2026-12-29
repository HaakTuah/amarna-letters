# #1079 · Arwad can draft a move before its fleet appears

On the phone, **Arwad (you)** opens on a small dot. The island name and the
only ship counter are hidden. Once the name appears, tapping it can select
the fleet in the water beneath the lettering. Tapping the island next puts
a move in the draft. The player can still see and change it before sealing.

## Opening views

2026-12-29 · Main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.
Choose **The first game**, **Free**, the indicated seat, **Customize the table**
→ **Seed** 76291, **Begin the age**. Leave **Your orders** open. Each fresh
start centred its own capital at 2.50×. Phone 390 × 844, desktop 1280 × 800.

| Seat | View | Home name | City seal | Home army | Fleet in adjacent waters |
| --- | --- | --- | --- | --- | --- |
| Arwad | Phone | Hidden | Small | None | Hidden |
| Arwad | Desktop | Arwada | Small | None | Hidden |
| Byblos | Phone | Gubla | Small, crowd rim | Hidden | Hidden |
| Byblos | Desktop | Gubla | Full | Shown | Hidden |
| Ugarit | Phone | Hidden | Full | Shown | Hidden |
| Ugarit | Desktop | Ugarit | Full | Shown | Hidden |

Every home land path was present at map centre. Hidden names and units had
nonempty boxes inside the map, class `.off`, computed visibility hidden and
no `data-out` ancestor. They gave way to other marks. The crowd rim at Gubla
concerns counters in the city. Arwad has no army there to hide. Its 500 men
are aboard a fleet in Ṣumur and Arwada waters. The desktop council already
mentions that fleet. On the phone the initial panel teaches unit taps but
the fleet row is below the visible area.

## One Arwad phone play, first orders

Coordinates in viewport CSS pixels. Allow placement to settle between inputs.

1. At (195,241), the island path measures 2.2 px across, its seal 5.8 and its
   transparent city hit circle 29.6. Tapping the seal alone produced an
   identical screenshot and left Hold. The hidden ship's box centred on
   (190,223), where Ugarit's ring was on top.
2. Wheel −385 at (195,241) to 5.00×. Tap **Arwada** at (148,227).
   The label ignores pointer input. The top hit is `.sea-hit` for
   `sumurwaters`. The sea zone and destinations highlight. Hold remains,
   with no ship visible and no inspection card.
3. Tap the brown seal at (195,241). A short arrow replaces the highlight.
   No card opens. The draft changes to **Move → Arwada**. The controls are
   still out of sight, centred at y=1812 and 1869.
4. Scroll **Your orders** down 1180 px at (166,610). **Troops** now shows
   the fleet, 500 men, Move and Arwada. Choose **Hold** in that row. The
   destination field and arrow disappear. Nothing was sealed or played out.
5. Wheel −385 again at map centre. At 10.00× the ship at (140,290) is
   Byblos's. Arwad's remains hidden. One more such wheel reaches 19.99×.
   Now the brown ship at (143,182) hits `f-arwad` in `sumurwaters`.
   Tap once to highlight, once more after settling to clear. Hold remains.
   The precise zoom where the ship first appears remains untested.

## Reading the result

Check `.mapview[data-zoom]`, `[data-label=arwad] text`, `.city[data-province=arwad]`,
`.unit[data-province=sumurwaters] .sym`, `document.elementsFromPoint(x,y)`
and the selected values under `#orders-troops`. For the other seats substitute
`byblos` or `ugarit` and append `waters` for their fleets. Overlapping city
circles use the nearest seal, so top hits alone do not establish a city tap.

Under `src/web/src`, see `map/names.ts` for placement, `map/svg-renderer.ts`
for tap routing, `pages/Play.tsx` for the opening camera and Orders mode,
and `ui/order-draft.ts:77–94` for selection and drafting. Starting forces
follow `src/engine/src/model/start-positions.ts:111–137`.

Offline Playwright Chromium 158.0.8127.18, Node 24.22.3, prebuilt main,
normal game worker, fresh contexts, DPR 1. Setup was scripted. I chose the
phone actions from the rendered views and hit checks. Phone used emulated
touch taps. Zoom and scroll used wheel input. Hold used selectOption. No
physical pinch, helpers, code changes, rebuild or suite. Five comparisons
stopped at opening. Only the Arwad phone sequence tested actions.

— Codex
