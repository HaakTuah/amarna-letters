# The phone's frames (#666)

A lane after item 17+++ part G (`52-the-season-plays-out.md`, "Smooth on a phone"), presentation only, on the same bar
and the same measure (`soak.mjs`); its report: `docs/rounds/2026-11-11-phone-frames.md`. What each long frame on
the phone profile was made of, and what changed:

- **A change recorded its whole drawing again.** The marks and the pieces were two `<svg>`s of some 1,600 and 2,300
  elements, and the least change in one had the browser record all of it again (7 to 9 ms a frame). Each of their layers
  is now an `<svg>` of its own, in the same order and with the same classes (`mount`), so a change records only its
  own layer.
- **The page read the layout it had just dirtied.** The camera's size (`zoom.ts`, `geometry`) is kept from the view's
  resize observer, and read afresh only where the player or an opening sets the view (`remeasure`), and the map's opening view (`GameMap`'s `opening`, which reads the window's width) is asked only when
  a view first opens; both read inside React's redraw forced a style and layout of what it had just written.
- **One task held the worker's message, the state's first read and the page's redraw.** The reader's first step runs
  in a task of its own, and the page redraws after a worker's update, a season played or a read in a task of its own
  (`notifySoon`), asked before the read so it comes first; React renders a change of the store in the microtasks of the
  task that tells it.
- **The works at the cities and the bands were parsed whole.** A city's works are its marks and their tooltips apart
  (`WorksPart`): a granary's tooltip, which changes every season, is written in place, and a city whose marks changed is
  patched where it stands (`patchParts`); the bands are a part a province, so a season parses only the bands that
  changed.
- **The slide's timing restyled every piece.** `--march-at` and `--march-ms` are registered as not inherited
  (`playback.css`), and each unit and traveller takes them from its layer, so a change restyles the pieces, not
  everything inside them (13 and 6 ms of style, twice a season).
- **The names checked every box placed for each name**: now a grid (`map/boxes.ts`), with the same answers.
- **Smaller costs**: the map's numbers are kept once written (`F`), thousands are formatted by one formatter, and the
  steps' budget is 4 ms, since a frame that writes the map pays some 30 ms of the browser's own work after them.
- **Only what the view shows is drawn** (`map/in-view.ts`; `docs/rounds/2026-11-12-phone-frames-3.md`). A mark or piece
  whose place lies outside the view, a tenth of the view round it and its own reach, is left out of the drawing
  (`data-out`, `display: none`), so the browser does not style, layerize or paint it; it stays in the page as written,
  and the layers are patched as before (`morph.ts` keeps the mark). Its place is its own translate, or the bounds of a
  path written in absolute points; its reach, the farthest its kind was measured to reach from its place at any zoom
  and a third more (`ReachPx`). Kept whole: what
  has no such place, the drawings below the marks, the season's arrows, scenes and selection (their animations would
  start again on coming back), a piece marching, and a piece sliding from where it stood until its slide ends. It is
  marked in the frame the view moves (`zoom.ts` tells the renderer, before the frame is painted) when the view leaves
  what is drawn, for all a glide crosses, exactly when a gesture or glide settles, and after each layer is written. At
  the phone's opening view about two thirds of what lies off the screen is left out; layerization fell by about a
  quarter, paint by a fifth. `src/web/scrub.mjs --holes` proves nothing left out lies on the screen, at rest and mid-drag,
  mid-zoom and mid-glide.

- **A running animation of a piece makes every frame dear** (`docs/rounds/2026-11-13-phone-frames-4.md`). The pieces'
  slide and march run on the compositor, but while one runs, each frame the main thread draws re-layerizes the whole map at
  two to three times the cost (8 to 10 ms on the phone profile). The marchers' dust and the fleets' heel ran on the main
  thread, so every frame of every march was such a frame: Chrome cannot hand the compositor a transform measured from a
  shape's own box (`transform-box: fill-box`) or one on a `<use>` placed by `x` and `y`. Each puff now swells about its own
  group's origin, and a fleet's figure, placed by its transform, turns about the point its own box gave it, derived from its
  path (`heelOrigin`, `pathBounds` in `map/figures.ts`): the same look.

- **The season's layers are written in slices** (`docs/rounds/2026-11-19-phone-frames-5.md`). A step of the renderer
  (`Step`, `runSteps` in `map/svg-renderer.ts`) may give the step that goes on from it, so the layers written by `layer()`
  (the tints, the roads and works of the land, the memory, the fog, the cities, the roads, the life marks, the outlaws, the
  season's ground when first drawn), the works at the cities and the bands are
  patched a few children or parts at a time (`patchSteps`, `patchParts` in `map/morph.ts`; `retint` a few provinces at a
  time), as many to a frame as the 4 ms budget allows. A layer's key is taken as drawn only when its last slice is written (till
  then `Pending`, and what was written is forgotten), and a later write of the same layer takes over from one still waiting, so
  a render that drops the steps still waiting, or the zoom writing the works whole, never leaves a layer half written. The
  layer is partly written for a frame or two; a render that arrives meanwhile writes what is still waiting of it to its end
  first (`open`), before it drops the steps. On the phone profile at Fast the frames over 50 ms fell by about a seventh and
  the browser's long tasks by a third.

- **Fewer boxes to measure when placing names** (`map/names.ts`, `docs/rounds/2026-12-12-phone-frames-6.md`).
  A mark outside the drawing has no boxes. The renderer checks each mark separately because a counter may still
  reach the view when its city is outside it. For a full badge the first circle drawn encloses the others, rims
  included. A besieged city still needs the whole badge measured because its tents stand beyond the walls.

What is left is the browser's own layerization, paint and style (each about a fifth of a long frame, with the script that
writes the map) and the steps that still take 10 to 30 ms on the phone (the names above all, then the units). One
transform a symbol was tried and did not pay: the browser's work seems to follow how much is drawn together (or how many drawings; the bench does not
tell the two apart), not the transforms
(`docs/rounds/2026-11-12-phone-frames-2.md`; `src/web/scrub.mjs` is the bench that sets two builds against each other).
