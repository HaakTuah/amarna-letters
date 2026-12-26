// #1049: script kings choose whom to trust from known facts and which errands to pay for from the rate and available gold.
import { expect, test } from "vitest";
import { dispatch, HSet, newCharacterView, newSeatView, placeSpy, type Order } from "@amarna/engine";
import { Board } from "../src/bots/board.ts";
import { Brain } from "../src/bots/brain.ts";
import { errandJobs, freeAtCourt } from "../src/bots/errands.ts";
import { Statecraft } from "../src/bots/statecraft.ts";

test("A captive king sends the most reliable servant, counting each adverse report once", () => {
  const servant = (id: string, ...knownFacts: string[]) => newCharacterView({ id, knownFacts, ours: true, status: "employed", ready: true });
  const suspect = servant("c1", "He took gold and was caught", "He FLED", "Carried a mission");
  expect(Statecraft.reliability(suspect)).toBe(-2);
  const v = newSeatView({ power: "Egypt", turn: 4, heldAt: "Hatti", court: [suspect, servant("c3"), servant("c2")] });
  const brain = new Brain("Egypt", 1);
  brain.provenLoyal.add(suspect.id);
  const orders: Order[] = [];
  Statecraft.court(new Board(v), brain, orders, new HSet(), brain.r(v.turn, "court"));
  expect(orders).toContainEqual(placeSpy("c2", "Hatti"));
});

test.each([
  [1, 15],
  [0.4, 30],
  [0, 40],
] as const)("With greed %s the asking price limit for deferred work is %s a season", (greed, limit) => {
  const candidate = (id: string, askingPrice: number, ...knownFacts: string[]) =>
    newCharacterView({ id, askingPrice, knownFacts, status: "free", where: "at your court" });
  const known = [candidate("c3", limit + 1), candidate("c1", 3, "He was dismissed"), candidate("c2", limit)];
  const b = new Board(newSeatView({ power: "Egypt", turn: 4, trust: 80, known }));
  const brain = new Brain("Egypt", 1);
  brain.p = { ...brain.p, greed };
  brain.spareGold = 0;
  expect(freeAtCourt(b, brain).map((c) => c.id)).toEqual(["c3", "c2"]);
  const orders: Order[] = known.map((c) => dispatch(c.id, "Hatti", "Greetings."));
  errandJobs(b, brain, orders);
  expect(orders).toEqual([
    expect.objectContaining({ type: "hire", character: "c2", advance: 0, payOnDone: true }),
    dispatch("c2", "Hatti", "Greetings."),
  ]);
  expect(brain.spareGold).toBe(0);
});
