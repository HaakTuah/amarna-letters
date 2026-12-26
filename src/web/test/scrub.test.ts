// #1082: the benchmark must hold the requested season or report the end of the game.
import { afterEach, expect, test, vi } from "vitest";
import { pauseForScrub, scrubPaused, scrubSeason } from "../scrub-season.ts";

function timebar(last: number, control: string, disabled = false) {
  const click = vi.fn();
  const elements = new Map<string, object>([
    [".slider", { max: String(last) }],
    [`button[aria-label="${control}"]`, { click, disabled }],
  ]);
  vi.stubGlobal("document", { querySelector: (selector: string) => elements.get(selector) ?? null });
  return click;
}

afterEach(() => vi.unstubAllGlobals());

test("timing and hole checks use the same reachable default, and explicit comparisons keep their own season", () => {
  expect(scrubSeason(null, 10)).toBe(28);
  expect(scrubSeason(null, 2)).toBe(28);
  expect(scrubSeason("30", 10)).toBe(30);
  expect(scrubSeason("10", 10)).toBe(10);
  expect(() => scrubSeason("9", 10)).toThrow(/10 seasons back/);
  expect(() => scrubSeason("28.5", 2)).toThrow(/--season/);
  expect(() => scrubSeason("28", 0)).toThrow(/--steps/);
});

test("waits until the target is recorded and pauses in the same page update", () => {
  const playing = timebar(27, "Pause");
  expect(pauseForScrub(28)).toBe(false);
  expect(playing).not.toHaveBeenCalled();
  const pause = timebar(28, "Pause");
  expect(pauseForScrub(28)).toBe(true);
  expect(pause).toHaveBeenCalledOnce();
});

test("a pause between seasons waits for the worker's last step before reading the slider", () => {
  const pause = timebar(28, "Pause");
  expect(pauseForScrub(28)).toBe(true);
  expect(scrubPaused()).toBe(false);
  expect(pause).toHaveBeenCalledOnce();
  timebar(28, "Auto-play", true);
  expect(scrubPaused()).toBe(false);
  const replay = timebar(29, "Replay the seasons");
  expect(scrubPaused()).toBe(true);
  expect(replay).not.toHaveBeenCalled();
});

test("a season held still can be scrubbed as soon as Auto-play is enabled", () => {
  const play = timebar(28, "Auto-play");
  expect(scrubPaused()).toBe(true);
  expect(play).not.toHaveBeenCalled();
});

test("the last and earlier seasons are available without starting a replay", () => {
  const replay = timebar(29, "Replay the seasons");
  expect(pauseForScrub(28)).toBe(true);
  expect(pauseForScrub(29)).toBe(true);
  expect(replay).not.toHaveBeenCalled();
});

test("the final frame can still be pending after Pause disappears", () => {
  timebar(28, "Auto-play");
  expect(pauseForScrub(29)).toBe(false);
  timebar(29, "Replay the seasons");
  expect(pauseForScrub(29)).toBe(true);
});

test("an unreachable season reports both limits without shortening the comparison", () => {
  timebar(29, "Replay the seasons");
  expect(() => pauseForScrub(30)).toThrow(/season 30.*ended at season 29/);
  expect(() => pauseForScrub(31)).toThrow(/season 31.*ended at season 29/);
  timebar(27, "Replay the seasons");
  expect(() => pauseForScrub(scrubSeason(null, 10))).toThrow(/season 28.*ended at season 27/);
});
