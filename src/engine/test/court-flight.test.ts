// A captured court seeks the nearest holding. Staying put and finding no road there have different outcomes.
import { expect, test } from "vitest";
import { courtFlight, courtRefuge } from "../src/rules/court-flight.ts";

test("A realm with no holdings has no refuge and asks for no travel times", () => {
  expect(courtRefuge([], () => { throw new Error("unexpected travel lookup"); })).toBeNull();
});

test("Travel time wins before ordinal id, with one reading per holding in map order", () => {
  const held = Object.freeze(["a", "A", "Z", "b"]);
  const reads: string[] = [];
  const to = courtRefuge(held, (id) => {
    reads.push(id);
    return id === "A" ? 2 : 1;
  });
  expect(to).toBe("Z");
  expect(reads).toEqual(held);
});

test("Even a sole holding is measured, but staying there needs no route", () => {
  const reads: string[] = [];
  const to = courtRefuge(["seat"], (id) => {
    reads.push(id);
    return 1;
  });
  expect(reads).toEqual(["seat"]);
  expect(to).toBe("seat");
  const flight = courtFlight("seat", to!, () => { throw new Error("unexpected route lookup"); });
  expect(flight).toEqual({ shelter: true, path: null });
});

test("Another holding needs one route inquiry and never counts as shelter, even without a road", () => {
  for (const path of [null, { route: ["seat", "gate", "city"] }]) {
    const reads: string[] = [];
    const flight = courtFlight("seat", "city", (id) => {
      reads.push(id);
      return path;
    });
    expect(reads).toEqual(["city"]);
    expect(flight.shelter).toBe(false);
    expect(flight.path).toBe(path);
  }
});
