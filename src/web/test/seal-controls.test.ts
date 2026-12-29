// The seal shortcuts must not steal activation from the focused control or act while editing.
import { afterEach, expect, test } from "vitest";
import { actionOf, resetKeys, setKey } from "../src/ui/keys.ts";

const key = (code: string, on = "", repeat = false) => actionOf({
  code, repeat, target: { closest: (s: string) => s.split(", ").includes(on) ? {} : null },
} as unknown as KeyboardEvent);

afterEach(resetKeys);

test("Enter and Space on the waiting button belong to that button, even after remapping", () => {
  expect(key("Space", "button")).toBeNull();
  expect(key("NumpadEnter", "summary")).toBeNull();
  setKey("endSeason", "KeyJ");
  setKey("winSeat", "Enter");
  expect(key("Enter", "button")).toBeNull();
  expect(key("KeyJ", "button")).toBe("endSeason");
  expect(key("KeyJ", "textarea")).toBeNull();
  expect(key("KeyJ", "", true)).toBeNull();
});

test("the next key can move or yield to a player's older binding", () => {
  expect(key("KeyN")).toBe("nextWaiting");
  setKey("endSeason", "KeyN");
  expect(key("KeyN")).toBe("endSeason");
  setKey("nextWaiting", "KeyJ");
  expect(key("KeyJ")).toBe("nextWaiting");
  expect(key("KeyJ", "select")).toBeNull();
});
