// A fold orders the joining unit alone. The receiver may act before the troops meet after movement.
import { expect, test } from "vitest";
import {
  OrderValidator, PowerValues, TurnEngine, besiege, command, disband, firstGameConfig, fold, giftUnit, hold, inboxOf, move,
  newCourier, newGame, newGameConfig, newPlannedOrder, newSleepState, newStandingBook, newStandingOrder, newTurnSubmission, support, unitAt,
  type GameState, type Order, type Unit,
} from "@amarna/engine";
import { subs } from "./support.ts";

const power = "Assyria";
const join = fold("nineveh", "ashur");
const holdHere = hold("ashur");
const leave = move("ashur", "ekallate");

function board() {
  const s = newGame(1, newGameConfig({ absent: PowerValues.filter((p) => p !== power && p !== "Babylonia") }));
  const e = new TurnEngine(s);
  e.beginTurn();
  return { s, e };
}

function validate(s: GameState, orders: Order[]) {
  return new OrderValidator(s).validate(power, newTurnSubmission({ orders }));
}

function men(s: GameState) {
  return ["nineveh", "ashur", "arbela", "ekallate"].map((at) => unitAt(s, at)?.men ?? 0);
}

const joined = [0, 3000, 1000, 0];
const cases: [string, Order[], number[], string][] = [
  ["no order", [], joined, "Troops joined"],
  ["Hold", [holdHere], joined, "Troops joined"],
  ["support", [support("ashur", "arbela")], joined, "Troops joined"],
  ["besiege", [besiege("ashur")], joined, "Troops joined"],
  ["a blocked move", [move("ashur", "arbela")], joined, "Troops joined"],
  ["a successful move", [leave], [1000, 0, 1000, 2000], "Fold failed"],
  ["a new army arriving", [leave, move("arbela", "ashur")], [0, 2000, 0, 2000], "Troops joined"],
  ["a gift before joining", [giftUnit("ashur", "Babylonia")], [1000, 2000, 1000, 0], "Fold failed"],
  ["disbanding after joining", [disband("ashur")], [0, 0, 1000, 0], "Troops joined"],
  ["two armies joining one", [holdHere, fold("arbela", "ashur")], [0, 4000, 0, 0], "Troops joined"],
];

test.each(cases)("The troops at the destination with %s, in either order", (_, other, expected, title) => {
  for (const orders of other.length ? [[...other, join], [join, ...other]] : [[join]]) {
    const { s, e } = board();
    if (other[0]?.type === "besiege") {
      s.owner.set("ashur", "Babylonia");
      s.walls.set("ashur", 2);
    }
    expect(validate(s, orders)).toMatchObject({ accepted: orders, rejected: [] });
    e.resolve(subs({ Assyria: { orders } }));
    expect(men(s)).toEqual(expected);
    expect(inboxOf(s, power).map((i) => i.title)).toContain(title);
    if (other[0]?.type === "giftUnit") expect(unitAt(s, "ashur")?.power).toBe("Babylonia");
  }
});

test("Hatti can join Nesa to Hattusa among its default Holds in the first game", () => {
  const s = newGame(7, firstGameConfig());
  const orders = s.units.filter((u) => u.power === "Hatti").map((u) => u.province === "nesa" ? fold("nesa", "hattusa") : hold(u.province));
  const e = new TurnEngine(s);
  e.beginTurn();
  e.resolve(subs({ Hatti: { orders } }));
  expect(unitAt(s, "nesa")).toBeNull();
  expect(unitAt(s, "hattusa")?.men).toBe(6500);
});

const conflicts: [string, Order, number[]][] = [
  ["a second order on the source", hold("nineveh"), [1000, 2000, 1000, 0]],
  ["a reciprocal join", fold("ashur", "nineveh"), [3000, 0, 1000, 0]],
  ["a chain of joins", fold("ashur", "arbela"), [1000, 0, 3000, 0]],
];

test.each(conflicts)("Only the first valid order stands with %s", (_, other, expected) => {
  for (const orders of [[other, join], [join, other]]) {
    const { s, e } = board();
    const v = validate(s, orders);
    expect(v.accepted).toEqual([orders[0]]);
    expect(v.rejected.map((r) => r.order)).toEqual([orders[1]]);
    e.resolve(subs({ Assyria: { orders } }));
    expect(men(s)).toEqual(orders[0] === join ? joined : expected);
    expect(inboxOf(s, power).some((i) => i.kind === "Rejected")).toBe(true);
  }
});

test("Reversing the march still leaves the receiver exactly one order", () => {
  const { s } = board();
  const reverse = fold("ashur", "nineveh");
  const stay = hold("nineveh");
  const second = move("nineveh", "ashur");
  for (const orders of [[reverse, stay], [stay, reverse]]) {
    const result = validate(s, [...orders, second]);
    expect(result.accepted).toEqual(orders);
    expect(result.rejected).toEqual([{ order: second, reason: "the troops in Ninua already have an order" }]);
  }
});

test("A refused fold reserves neither end", () => {
  const { s } = board();
  const invalid = fold("ashur", "ashur");
  expect(validate(s, [invalid, holdHere, join])).toMatchObject({ accepted: [holdHere, join], rejected: [{ order: invalid }] });
});

test("A receiver may have a commander and hired men, the joining army may have neither", () => {
  const { s } = board();
  Object.assign(unitAt(s, "ashur")!, { commander: "captain", hiredMen: 50 });
  expect(validate(s, [holdHere, join]).accepted).toEqual([holdHere, join]);
  expect(validate(s, [fold("ashur", "nineveh")]).rejected[0].reason).toContain("commander");
  unitAt(s, "ashur")!.commander = null;
  expect(validate(s, [fold("ashur", "nineveh")]).rejected[0].reason).toContain("hired");
});

test("A command actually granted before the march keeps the joining unit in place", () => {
  for (const first of [true, false]) {
    const { s, e } = board();
    const officer = s.characters.find((c) => c.at === power && c.employer === power && c.duty === "None")!;
    const grant = command("nineveh", officer.id);
    e.resolve(subs({ Assyria: { orders: first ? [grant, join] : [join, grant] } }));
    expect(unitAt(s, "nineveh")?.commander).toBe(officer.id);
    expect(men(s)).toEqual([1000, 2000, 1000, 0]);
    expect(inboxOf(s, power).find((i) => i.title === "Fold failed")?.body).toContain("commander");
  }
});

test("Both units must be ours, present, of the same kind and one march apart", () => {
  const { s } = board();
  const source = unitAt(s, "nineveh")!;
  const target = unitAt(s, "ashur")!;
  const refusal = (order = join) => validate(s, [order]).rejected[0].reason;
  expect(refusal(fold("nineveh", "nowhere"))).toContain("no province");
  expect(refusal(fold("nineveh", "nineveh"))).toContain("itself");
  for (const u of [source, target]) {
    u.power = "Babylonia";
    expect(refusal()).toMatch(/not yours|no unit/);
    u.power = power;
  }
  target.kind = "Fleet";
  expect(refusal()).toContain("only into another army");
  target.kind = "Army";
  target.province = "ekallate";
  expect(refusal()).toContain("no unit");
  expect(refusal(fold("nineveh", "ekallate"))).toContain("not a march");
});

test("A Hold brought by courier still prevents a scheduled move, and leaves the join free", () => {
  const { s, e } = board();
  const unitId = unitAt(s, "ashur")!.id;
  const plan = newPlannedOrder({ unitId, order: holdHere });
  s.couriers.push(newCourier({ power, plan, arrives: s.turn }));
  s.sleep.set(power, newSleepState({ scheduled: [newPlannedOrder({ unitId, turn: s.turn, order: leave })] }));
  e.resolve(subs({ Assyria: { orders: [join] } }));
  expect(men(s)).toEqual(joined);
  expect(s.couriers).toEqual([]);
});

test("A standing join replaces the source order alone", () => {
  const { s, e } = board();
  const st = newStandingOrder({ orders: [newPlannedOrder({ unitId: unitAt(s, "nineveh")!.id, order: join })] });
  s.standing.set(power, newStandingBook({ orders: [st] }));
  const plan = e.planSeason(power, newTurnSubmission({ orders: [holdHere, hold("nineveh")] }));
  const sub = e.compose(power, plan, [[st, "the enemy moves"]]);
  expect(validate(s, sub.orders).accepted).toEqual([holdHere, join]);
});

test("Men, food, savings and chest join in full, and the ledger follows the men", () => {
  const { s, e } = board();
  const from = unitAt(s, "nineveh")!;
  const to = unitAt(s, "ashur")!;
  const stock = (u: Unit) => [u.men, u.food, u.savings, u.chest];
  Object.assign(from, { food: 7, savings: 11, chest: 13 });
  const total = stock(to).map((n, i) => n + stock(from)[i]);
  e.armyEntry(from, "officer", 12);
  e.armyEntry(to, "officer", 3);
  e.foldUnit(power, join);
  expect(stock(to)).toEqual(total);
  expect(s.armies.has(from.id)).toBe(false);
  expect(s.armies.get(to.id).get("officer")).toBe(6);
});
