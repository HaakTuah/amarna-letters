// #1092: a detached camera must not move, settle or end a drag on the map that takes its place.
import { getEventListeners } from "node:events";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { attach, detach, focus, getView, setView, viewArea } from "../src/map/zoom.ts";

// Only the DOM the camera touches. Node supplies the event targets and Vitest advances frames and timers together.
class MapElement extends EventTarget {
  dataset = {};
  style = { setProperty: vi.fn(), getPropertyValue: () => "", willChange: "" };
  classes = new Set<string>();
  classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
    toggle: vi.fn(),
  };
  closest = () => null;
  getAnimations = () => [];
}

beforeEach(() => {
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("Element", MapElement);
  vi.stubGlobal("HTMLElement", MapElement);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", vi.fn());
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function map() {
  let layer: MapElement;
  const view = Object.assign(new MapElement(), {
    clientWidth: 920, clientHeight: 650,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 920, height: 650 }),
    querySelector: (selector: string) => selector === ".mapzoom" ? layer : null,
  }) as unknown as HTMLElement;
  function mount(zoom: number) {
    layer = new MapElement();
    const settled = vi.fn(), moved = vi.fn();
    attach(view, settled, moved);
    setView(view, 500, 450, zoom, false);
    settled.mockClear();
    moved.mockClear();
    return { settled, moved, layer };
  }
  return { view, mount };
}

const pointer = (type: string, clientX: number) => Object.assign(new Event(type, { cancelable: true }), {
  pointerId: 55, pointerType: "mouse", button: 0, clientX, clientY: 300,
});
function drag(view: HTMLElement) {
  view.dispatchEvent(pointer("pointerdown", 350));
  window.dispatchEvent(pointer("pointermove", 370));
}
function release(view: HTMLElement, end = "pointerup") {
  drag(view);
  window.dispatchEvent(pointer(end, 370));
}
function wheel(view: HTMLElement) {
  view.dispatchEvent(Object.assign(pointer("wheel", 350), { deltaMode: 0, deltaY: -12 }));
}
function follow(view: HTMLElement) {
  focus(view, 600, 500, 5, true);
}

test.each([
  ["during a drag", drag],
  ["just after release", release],
  ["after a wheel step", wheel],
  ["during a follow glide", follow],
  ["after settling", (view: HTMLElement) => { release(view); vi.runAllTimers(); }],
] as const)("detaching %s leaves the next map alone", (_, gesture) => {
  const { view, mount } = map();
  const old = mount(4);
  gesture(view);
  old.moved.mockClear();
  old.settled.mockClear();
  detach(view);
  expect(getView(view)).toBeNull();
  expect.soft(vi.getTimerCount()).toBe(0);
  for (const event of ["pointermove", "pointerup", "pointercancel"]) expect.soft(getEventListeners(window, event), event).toHaveLength(0);
  const next = mount(2);
  const dragged = vi.fn();
  view.addEventListener("mapdrag", () => dragged());
  vi.advanceTimersToNextFrame();
  window.dispatchEvent(pointer("pointercancel", 370));
  vi.runAllTimers();
  expect.soft(old.moved).not.toHaveBeenCalled();
  expect.soft(old.settled).not.toHaveBeenCalled();
  expect.soft(dragged).not.toHaveBeenCalled();
  expect.soft(view.dataset.zoom).toBe("2.00");
  expect(getView(view)?.zoom).toBe(2);
  expect(next.moved).not.toHaveBeenCalled();
  expect(next.settled).not.toHaveBeenCalled();
});

test("detaching a layer returns it to rest even when the glide and settle timers are cancelled", () => {
  const { view, mount } = map();
  const { layer } = mount(4);
  follow(view);
  drag(view);
  expect(layer.classes.has("glide")).toBe(true);
  expect(layer.style.willChange).toBe("transform");
  detach(view);
  expect(layer.classes.has("glide")).toBe(false);
  expect(layer.style.willChange).toBe("auto");
});

test("a frame handle of zero is still a pending frame to cancel", () => {
  const request = vi.fn(() => 0), cancel = vi.fn();
  vi.stubGlobal("requestAnimationFrame", request);
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const { view, mount } = map();
  mount(4);
  wheel(view);
  wheel(view);
  detach(view);
  expect(request).toHaveBeenCalledOnce();
  expect(cancel).toHaveBeenCalledWith(0);
});

test.each(["mapdrag", "a glide", "an immediate move"])("detaching inside %s leaves no work for the old camera", (callback) => {
  const { view, mount } = map();
  const old = mount(4);
  const replace = () => { detach(view); mount(2); };
  if (callback === "mapdrag") {
    view.addEventListener("mapdrag", replace);
    release(view);
  } else {
    old.moved.mockImplementationOnce(replace);
    setView(view, 600, 500, 5, callback === "a glide");
  }
  expect(getView(view)?.zoom).toBe(2);
  expect.soft(vi.getTimerCount()).toBe(0);
  vi.runAllTimers();
  expect(old.settled).not.toHaveBeenCalled();
  expect(view.dataset.zoom).toBe("2.00");
});

test.each(["pointerup", "pointercancel"])("a live map pans, ends a drag once on %s, zooms and follows to its exact bounds", (end) => {
  const { view, mount } = map();
  const { moved, settled } = mount(2);
  const dragged = vi.fn();
  view.addEventListener("mapdrag", dragged);
  release(view, end);
  vi.advanceTimersToNextFrame();
  expect(moved).toHaveBeenCalledWith(viewArea(view), false);
  expect(getView(view)?.x).toBeLessThan(500);
  vi.runAllTimers();
  expect(settled).toHaveBeenCalledOnce();
  wheel(view);
  vi.runAllTimers();
  expect(getView(view)?.zoom).toBeGreaterThan(2);
  expect(view.dataset.zoom).toBe(getView(view)?.zoom.toFixed(2));
  follow(view);
  vi.runAllTimers();
  expect(getView(view)?.x).toBeCloseTo(600);
  expect(getView(view)?.zoom).toBe(5);
  expect(moved).toHaveBeenLastCalledWith(viewArea(view), true);
  expect(settled).toHaveBeenCalledTimes(3);
  expect(dragged).toHaveBeenCalledOnce();
});
