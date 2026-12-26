// #1097: scripts/map-borders.ts needs the source features even when the game can draw the saved borders.
import { expect, test } from "vitest";
import { WorldMap } from "@amarna/engine";
import { lengthOf } from "../src/map/art.ts";
import { Isles, RangeLines, RiverCourses, RoadLands, Wastes } from "../src/map/features.ts";
import { BoardHeight, BoardWidth } from "../src/map/projection.ts";

test("The Euphrates has a course the generator can trace as a frontier", () => {
  const river = RiverCourses.find((r) => r.id === "euphrates")!;
  expect(river.pieces.some((line) => lengthOf(line) > 0)).toBe(true);
});

test("Every ridge has a line the generator can stroke", () => {
  expect(RangeLines.length).toBeGreaterThan(0);
  for (const line of RangeLines) expect(lengthOf(line)).toBeGreaterThan(0);
});

test("The seeds of unclaimed land lie on the board", () => {
  expect(Wastes.length).toBeGreaterThan(0);
  for (const { x, y } of Wastes) {
    expect(x >= 0 && x <= BoardWidth).toBe(true);
    expect(y >= 0 && y <= BoardHeight).toBe(true);
  }
});

test("Each road band follows a path and belongs to a province on the land grid", () => {
  expect(RoadLands.length).toBeGreaterThan(0);
  for (const { province, road } of RoadLands) {
    expect(lengthOf(road)).toBeGreaterThan(0);
    expect(WorldMap.default.landProvinces.some((p) => p.id === province)).toBe(true);
    expect(Isles.has(province)).toBe(false);
  }
});
