// Pinch-zoom and pan for the map (from the C# app's mapzoom.js): the gesture moves one transformed
// layer on the GPU, and only when it settles are the map's symbol and label sizes recomputed (CSS variables).

import type { Pt } from "./features.ts";
import type { Area } from "./in-view.ts";
import { BoardHeight, BoardWidth } from "./projection.ts";
import { ReliefFrame } from "./relief-frame.ts";
import { washAt } from "./wash.ts";

interface ZoomState extends Pt {
  readonly view: HTMLElement;
  readonly layer: HTMLElement;
  readonly onSettle: (scale: number) => void;
  readonly onView: (area: Area, exact: boolean) => void;
  s: number;
  size?: { w: number; h: number } | null;
  sweep?: Area | null;
  readonly pointers: Map<number, Pt>;
  start: (Pt & { s: number; pts: Pt[] }) | null;
  moved: boolean;
  downPos?: Pt;
  lastTap: (Pt & { t: number }) | null;
  swallow?: number;
  frame?: number;
  settle: ReturnType<typeof setTimeout> | 0;
  glideTimer?: ReturnType<typeof setTimeout>;
  readonly detach: () => void;
}

const MAP_W = BoardWidth, MAP_H = BoardHeight, MAX_ZOOM = 24;
const states = new WeakMap<HTMLElement, ZoomState>();
// A mapdrag listener or onView can replace the camera on the same element before the gesture handler returns.
const current = (st: ZoomState) => states.get(st.view) === st;
// The drawn world around the board (the relief and the lands beyond the game), as far as it reaches on every side of the
// board alike: the view never shows past it, so the map never ends at a bare edge (the owner, 31 October 2026).
const WORLD_W = MAP_W + 2 * Math.min(-ReliefFrame.x, ReliefFrame.x + ReliefFrame.width - MAP_W);
const WORLD_H = MAP_H + 2 * Math.min(-ReliefFrame.y, ReliefFrame.y + ReliefFrame.height - MAP_H);
const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/// `onSettle(scale)`: called when a gesture settles, with the screen pixels a map unit now takes (item 11c+: names and
/// counters are laid out again for it). `onView(area, exact)`: called each time the view moves, with the part of the board
/// it shows (`viewArea`), and with `exact` once a glide has ended (#666: what is drawn follows the view, map/in-view.ts).
export function attach(view: HTMLElement, onSettle: ZoomState["onSettle"], onView: ZoomState["onView"]): void {
  const layer = view?.querySelector(".mapzoom");
  if (!(layer instanceof HTMLElement) || states.has(view)) return;
  const st: ZoomState = { onSettle, onView, view, layer, x: 0, y: 0, s: 1, pointers: new Map(), start: null, moved: false, settle: 0, lastTap: null, detach: unbind };
  states.set(view, st);

  const onDown = (e: PointerEvent) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target instanceof Element && e.target.closest(".map-ui")) return; // buttons and cards over the map
    st.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin(st);
    if (st.pointers.size === 1) { st.moved = false; st.downPos = { x: e.clientX, y: e.clientY }; }
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };
  const onMove = (e: PointerEvent) => {
    if (!st.pointers.has(e.pointerId)) return;
    st.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (st.downPos && Math.hypot(e.clientX - st.downPos.x, e.clientY - st.downPos.y) > 7) st.moved = true;
    if (st.moved || st.pointers.size > 1) { e.preventDefault(); track(st); }
  };
  const onUp = (e: PointerEvent) => {
    if (!st.pointers.has(e.pointerId)) return;
    st.pointers.delete(e.pointerId);
    if (st.pointers.size > 0) { begin(st); return; }
    stopTracking(onMove, onUp);
    // A drag of the player's own: the camera is theirs now, so a follow stops keeping it on its person ("mapdrag").
    if (st.moved) { st.swallow = performance.now(); view.dispatchEvent(new CustomEvent("mapdrag")); }
    else if (e.pointerType === "touch") {
      // A double tap zooms in where it falls.
      const now = performance.now();
      if (st.lastTap && now - st.lastTap.t < 320 && Math.hypot(e.clientX - st.lastTap.x, e.clientY - st.lastTap.y) < 30) {
        zoomAt(st, 2, e.clientX, e.clientY, true);
        st.lastTap = null;
      } else st.lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
    st.start = null;
    settle(st);
  };
  const onClick = (e: MouseEvent) => {
    if (st.swallow && performance.now() - st.swallow < 400) { e.stopPropagation(); e.preventDefault(); st.swallow = 0; }
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
    zoomAt(st, factor, e.clientX, e.clientY, false);
  };
  const onDbl = (e: MouseEvent) => { if (!(e.target instanceof Element && e.target.closest(".map-ui"))) zoomAt(st, 2, e.clientX, e.clientY, true); };

  view.addEventListener("pointerdown", onDown);
  view.addEventListener("click", onClick, true);
  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("dblclick", onDbl);
  const onGlided = (e: TransitionEvent) => { if (e.target === layer && e.propertyName === "transform") narrow(st); };
  layer.addEventListener("transitionend", onGlided);
  layer.addEventListener("transitioncancel", onGlided);
  // The view's size, kept as it changes (#666: read at each ask, it forced a style and layout of whatever the page had just
  // written, 20 to 40 ms on a slow phone, from the sounds' look at the camera after each redraw).
  const ro = new ResizeObserver(() => { st.size = { w: view.clientWidth, h: view.clientHeight }; clamp(st); apply(st); settle(st, true); });
  ro.observe(view);
  function unbind() {
    view.removeEventListener("pointerdown", onDown);
    view.removeEventListener("click", onClick, true);
    view.removeEventListener("wheel", onWheel);
    view.removeEventListener("dblclick", onDbl);
    st.layer.removeEventListener("transitionend", onGlided);
    st.layer.removeEventListener("transitioncancel", onGlided);
    stopTracking(onMove, onUp);
    ro.disconnect();
  }
  settle(st, true);
}

function stopTracking(onMove: (e: PointerEvent) => void, onUp: (e: PointerEvent) => void) {
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerup", onUp);
  window.removeEventListener("pointercancel", onUp);
}

export function detach(view: HTMLElement): void {
  const st = states.get(view);
  if (!st) return;
  states.delete(view);
  st.detach();
  if (st.frame !== undefined) cancelAnimationFrame(st.frame);
  clearTimeout(st.settle);
  clearTimeout(st.glideTimer);
  // A layer kept for another camera would otherwise keep the styles those timers release.
  st.layer.style.willChange = "auto";
  st.layer.classList.remove("glide");
}

export function zoomBy(view: HTMLElement, factor: number): void {
  const st = states.get(view);
  if (!st) return;
  const r = view.getBoundingClientRect();
  zoomAt(st, factor, r.left + r.width / 2, r.top + r.height / 2, true);
}

export function reset(view: HTMLElement): void {
  const st = states.get(view);
  if (!st) return;
  remeasure(st);
  animate(st, () => {
    // As far out as the view may go, centred on the board (where that is past the whole board, clamp alone would pin
    // the board's corner).
    const g = geometry(st);
    st.s = lowest(st);
    st.x = g.w / 2 - st.s * (g.ox + MAP_W * g.b / 2);
    st.y = g.h / 2 - st.s * (g.oy + MAP_H * g.b / 2);
    clamp(st);
  });
}

/// Where the view is: the map point at its centre and its zoom (1 shows the whole board where the screen's shape allows;
/// `whole` when it is as far out as it may go).
export function getView(view: HTMLElement) {
  const st = states.get(view);
  if (!st) return null;
  const g = geometry(st);
  return { x: ((g.w / 2 - st.x) / st.s - g.ox) / g.b, y: ((g.h / 2 - st.y) / st.s - g.oy) / g.b, zoom: st.s, whole: st.s <= lowest(st) * 1.01 };
}

/// The part of the board the view shows, in the board's units, with the screen pixels a unit takes (`k`); while a glide
/// runs, all it crosses (from where it began to where it ends). Null before the view is attached.
export function viewArea(view: HTMLElement): Area | null {
  const st = states.get(view);
  return st ? st.sweep ?? area(st) : null;
}

function area(st: ZoomState): Area {
  const g = geometry(st);
  const at = (px: number, py: number) => ({ x: ((px - st.x) / st.s - g.ox) / g.b, y: ((py - st.y) / st.s - g.oy) / g.b });
  const a = at(0, 0), b = at(g.w, g.h);
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y, k: g.b * st.s };
}

const union = (a: Area, b: Area): Area => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), k: Math.min(a.k, b.k) });

/// Centres the view on a map point at a zoom (a view kept from before, or a view's opening).
export function setView(view: HTMLElement, mx: number, my: number, zoom: number, animated: boolean): void {
  const st = states.get(view);
  if (!st) return;
  remeasure(st);
  const change = () => {
    const g = geometry(st);
    st.s = Math.min(MAX_ZOOM, Math.max(lowest(st), zoom));
    st.x = g.w / 2 - st.s * (g.ox + mx * g.b);
    st.y = g.h / 2 - st.s * (g.oy + my * g.b);
    clamp(st);
  };
  if (animated) animate(st, change);
  else { change(); apply(st); settle(st, true); }
}

/// Moves the view a step, as the keys W, A, S, D and the arrows do (item 17+++a): `dx`, `dy` in fractions of the view's
/// width and height, the map gliding there.
export function panBy(view: HTMLElement, dx: number, dy: number): void {
  const st = states.get(view);
  if (!st) return;
  const r = view.getBoundingClientRect();
  animate(st, () => {
    st.x -= dx * r.width;
    st.y -= dy * r.height;
    clamp(st);
  });
}

/// Brings a map point into view, zooming in to at least the given zoom (used to follow a character or a province);
/// `centre`, to put it in the middle of the view however far in it already is (a follow keeping its person in view).
export function focus(view: HTMLElement, mx: number, my: number, minZoom: number, centre: boolean): void {
  const st = states.get(view);
  if (!st) return;
  remeasure(st);
  const r = view.getBoundingClientRect();
  const g = geometry(st);
  animate(st, () => {
    st.s = Math.max(st.s, minZoom || 1);
    const px = g.ox + mx * g.b, py = g.oy + my * g.b;
    const sx = st.x + st.s * px, sy = st.y + st.s * py;
    // Only move if the point is out of view or near an edge.
    if (centre || sx < r.width * 0.15 || sx > r.width * 0.85 || sy < r.height * 0.15 || sy > r.height * 0.85) {
      st.x = r.width / 2 - st.s * px;
      st.y = r.height / 2 - st.s * py;
    }
    clamp(st);
  });
}

/// The farthest out the view may go: the whole board where the screen's shape allows, and never past the drawn world, so
/// on a screen wider or taller than the board the view stops where the map fills it.
function lowest(st: ZoomState) {
  const g = geometry(st);
  if (!g.w || !g.h) return 1;
  return Math.max(1, g.w / (g.b * WORLD_W), g.h / (g.b * WORLD_H));
}

/// The view's size read afresh where the player or an opening sets the view, which is rare: a layout changed in the same
/// task (a column shown, say) is not yet in what the resize observer kept.
function remeasure(st: ZoomState) {
  st.size = null;
}

function geometry(st: ZoomState) {
  st.size ??= { w: st.view.clientWidth, h: st.view.clientHeight };
  const { w, h } = st.size;
  const b = Math.min(w / MAP_W, h / MAP_H);
  return { w, h, b, ox: (w - MAP_W * b) / 2, oy: (h - MAP_H * b) / 2 };
}

function begin(st: ZoomState) {
  const pts = [...st.pointers.values()];
  st.start = { x: st.x, y: st.y, s: st.s, pts: pts.map(p => ({ ...p })) };
  st.layer.style.willChange = "transform";
}

function track(st: ZoomState) {
  const s0 = st.start;
  if (!s0) return;
  const r = st.view.getBoundingClientRect();
  const pts = [...st.pointers.values()];
  if (pts.length >= 2 && s0.pts.length >= 2) {
    const d0 = Math.hypot(s0.pts[0].x - s0.pts[1].x, s0.pts[0].y - s0.pts[1].y) || 1;
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
    const m0 = { x: (s0.pts[0].x + s0.pts[1].x) / 2 - r.left, y: (s0.pts[0].y + s0.pts[1].y) / 2 - r.top };
    const m = { x: (pts[0].x + pts[1].x) / 2 - r.left, y: (pts[0].y + pts[1].y) / 2 - r.top };
    const s = Math.min(MAX_ZOOM, Math.max(lowest(st), s0.s * d / d0));
    const cx = (m0.x - s0.x) / s0.s, cy = (m0.y - s0.y) / s0.s;
    st.s = s; st.x = m.x - cx * s; st.y = m.y - cy * s;
  } else if (pts.length === 1 && s0.pts.length >= 1) {
    st.x = s0.x + (pts[0].x - s0.pts[0].x);
    st.y = s0.y + (pts[0].y - s0.pts[0].y);
  }
  clamp(st);
  schedule(st);
}

function zoomAt(st: ZoomState, factor: number, clientX: number, clientY: number, animated: boolean) {
  const r = st.view.getBoundingClientRect();
  const px = clientX - r.left, py = clientY - r.top;
  const change = () => {
    const s = Math.min(MAX_ZOOM, Math.max(lowest(st), st.s * factor));
    const cx = (px - st.x) / st.s, cy = (py - st.y) / st.s;
    st.s = s; st.x = px - cx * s; st.y = py - cy * s;
    clamp(st);
  };
  if (animated) animate(st, change);
  else { st.layer.style.willChange = "transform"; change(); schedule(st); settle(st); }
}

function animate(st: ZoomState, change: () => void) {
  const smooth = !reduced();
  // A glide passes over everything between where it starts and where it ends: a transition of the translate and the scale
  // moves each edge of the view one way only, so the two views' bounds hold every view between.
  if (smooth) {
    st.layer.classList.add("glide");
    st.sweep ??= area(st);
  }
  change();
  apply(st);
  if (!current(st)) return;
  clearTimeout(st.glideTimer);
  st.glideTimer = setTimeout(() => {
    st.layer.classList.remove("glide");
    narrow(st);
  }, 260);
  settle(st);
}

/// A glide has ended: what is drawn follows the view where it stopped. Only once the camera's transition has really ended
/// (`transitionend`, or the timer if none is left running): on a busy phone it starts late, and a timer alone would narrow
/// what is drawn while the camera is still on its way.
function narrow(st: ZoomState) {
  if (!st.sweep || st.layer.getAnimations().some((a) => "transitionProperty" in a && a.transitionProperty === "transform")) return;
  st.sweep = null;
  if (st.onView) st.onView(area(st), true);
}

// The camera stops at the board's edges, so an edge province can be centred, and never shows past the drawn world
// around the board (the relief and the lands beyond the game), so the map never ends at a bare edge (the owner,
// 31 October and 2 November 2026). Where the drawn world beyond the board is too narrow to centre an edge at this zoom,
// the world's edge wins.
function clamp(st: ZoomState) {
  const g = geometry(st);
  st.s = Math.max(st.s, lowest(st));
  const k = g.b * st.s; // screen pixels per map unit
  const mw = MAP_W * k, mh = MAP_H * k;
  const fx = (WORLD_W - MAP_W) / 2 * k, fy = (WORLD_H - MAP_H) / 2 * k; // the drawn world beyond each edge
  // The board's left (top) edge on screen, between the bounds that keep the centre on the board and the world on screen.
  const pin = (at: number, view: number, board: number, frame: number) => Math.min(Math.min(frame, view / 2), Math.max(Math.max(view - board - frame, view / 2 - board), at));
  st.x = pin(st.x + st.s * g.ox, g.w, mw, fx) - st.s * g.ox;
  st.y = pin(st.y + st.s * g.oy, g.h, mh, fy) - st.s * g.oy;
}

function schedule(st: ZoomState) {
  if (st.frame !== undefined) return;
  st.frame = requestAnimationFrame(() => { st.frame = undefined; apply(st); });
}

function apply(st: ZoomState) {
  st.layer.style.transform = `translate3d(${st.x}px, ${st.y}px, 0) scale(${st.s})`;
  if (st.sweep) st.sweep = union(st.sweep, area(st));
  if (st.onView) st.onView(st.sweep ?? area(st), false);
}

// When the gesture settles: let the browser redraw the map crisply, and size symbols and labels for the new scale.
function settle(st: ZoomState, now?: boolean) {
  if (!current(st)) return;
  clearTimeout(st.settle);
  const run = () => {
    if (st.pointers.size > 0) return;
    st.layer.style.willChange = "auto";
    const g = geometry(st);
    const s = g.b * st.s; // screen pixels per map unit
    const v = st.view.style;
    // On screen, tokens are about 14 pixels on a phone showing the whole board, 22 on a desktop, and grow gently to 40
    // when zoomed in; cities 7 to 22 pixels across; names 10 to 19 pixels; lines 2 to 8. Enough to read at a glance,
    // little enough to leave the board in view, and never ballooning with the zoom.
    const clampTo = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    v.setProperty("--sym", (clampTo(9 + 12 * s, 14, 40) / (22 * s)).toFixed(3));
    v.setProperty("--cs", (clampTo(4 + 9 * s, 7, 22) / (15 * s)).toFixed(3));
    v.setProperty("--lab", (clampTo(7.5 + 6 * s, 10, 19) / (12.5 * s)).toFixed(3));
    v.setProperty("--k", (clampTo(1.6 + 1.6 * s, 2, 8) / (3 * s)).toFixed(3));
    // Item 17+++: the realms' colours full when zoomed out, thinning to a wash and then to their borders when zoomed in.
    const wash = washAt(s).toFixed(3);
    if (v.getPropertyValue("--wash") !== wash) v.setProperty("--wash", wash);
    const lod = s < 0.55 ? 0 : s < 1.35 ? 1 : 2;
    st.view.classList.toggle("lod0", lod === 0);
    st.view.classList.toggle("lod1", lod === 1);
    st.view.classList.toggle("lod2", lod === 2);
    st.view.dataset.zoom = st.s.toFixed(2);
    // Names give way to each other and to the pieces, and counters gather or open, for the new scale (the renderer).
    if (st.onSettle) st.onSettle(s);
  };
  if (now) run(); else st.settle = setTimeout(run, 140);
}
