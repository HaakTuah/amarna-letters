// A long road and the actual result of sealing a default draft.
import {
  SealRecord, TurnEngine, Views, move, newGame, newGameConfig, newId, newMandate, newPlannedOrder,
  newSleepState, newStandingBook, newStandingOrder, newUnit, unitAt,
} from "@amarna/engine";
import { LlmLeaderSeat } from "@amarna/llm";
import { expect, test } from "vitest";
import { commanded, removeAll, smallWorld, subs } from "../../engine/test/support.ts";
import { ModelRecorder, Quiet } from "../../game/test/sleep-support.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { destination, waitingRows } from "../src/ui/waiting.ts";

const power = "Hatti";
const at = "tuwanuwa";
const march = move(at, "mira");

function road(source: "manual" | "scheduled" | "standing" | "recalled") {
  const state = smallWorld(newGame(1, newGameConfig({ peopleDefence: 0, catastropheChance: 0 })), power, "Lukka");
  removeAll(state.units, u => ["mira", at, "lukka"].includes(u.province));
  state.owner.set("mira", power);
  state.walls.delete("mira");
  const army = newUnit({ id: newId(state, "u"), power, province: at, home: at, men: 10000 });
  state.units.push(army);
  const plan = newPlannedOrder({ unitId: army.id, order: march, turn: state.turn });
  if (source === "scheduled") state.sleep.set(power, newSleepState({ scheduled: [plan] }));
  if (source === "standing") {
    commanded(state, power);
    state.court.set(power, at);
    state.units.push(newUnit({ id: newId(state, "u"), power: "Lukka", province: "lukka", home: "lukka", men: 2000 }));
    state.standing.set(power, newStandingBook({ orders: [newStandingOrder({ id: "one", province: at, orders: [plan] })] }));
  }
  if (source === "recalled") {
    commanded(state, power);
    army.mandate = newMandate({ task: "hold" });
    army.relieveAt = state.turn + 1;
  }
  const memory = new SealRecord();
  const e = new TurnEngine(state);
  e.beginTurn();
  memory.read(Views.for(state, power));
  memory.seal();
  e.resolve(subs({
    Hatti: { orders: source === "manual" ? [march] : [], stayAwake: true },
    Lukka: { orders: source === "standing" ? [move("lukka", at)] : [] },
  }));
  const next = new TurnEngine(state);
  next.beginTurn();
  const view = Views.for(state, power);
  view.waiting = memory.read(view);
  const rows = waitingRows({ power, orders: view, audience: null }).filter(row => row.kind === "Unit" && row.at === at);
  return { state, next, view, rows, unit: view.units.find(u => u.province === at)! };
}

test.each(["manual", "standing"] as const)("a %s march has spent its order and Hold loses the distance", source => {
  const { state, next, view, rows, unit } = road(source);
  expect(unit.march).toBe("mira");
  expect(unit.marchDays).toBeGreaterThan(0);
  expect(view.standing).toEqual([]);
  next.resolve(subs({ Hatti: new OrderDraft(view).build() }));
  expect(unitAt(state, at)?.march).toBeNull();
  expect(unitAt(state, at)?.along).toBe(0);
  expect(rows).toHaveLength(1);
  expect(rows[0].text).toMatch(/Last season.*Tuwanuwa.*Mira.*Hold.*progress/);
  expect(destination(rows[0]).section).toBe("waiting-Unit-" + view.units.indexOf(unit));
  const model = new LlmLeaderSeat(power, new ModelRecorder(), "m", "medium", true, Quiet);
  expect(model.ordersCall(view).user).toContain(rows[0].text);
});

test.each([true, false])("a scheduled continuation needs no new order, explicit Hold overrides it (%s)", hold => {
  const { state, next, view, rows, unit } = road("scheduled");
  expect(unit.march).toBe("mira");
  expect(view.scheduled).toMatchObject([{ turn: view.turn, orders: [{ type: "move", to: "mira" }] }]);
  expect(rows).toEqual([]);
  const draft = new OrderDraft(view).build();
  next.resolve(subs({ Hatti: hold ? draft : {} }));
  expect(unitAt(state, hold ? at : "mira")?.power).toBe(power);
  expect(unitAt(state, at)?.march ?? null).toBeNull();
});

test("a recalled commander leaves a mandate on paper that nobody can carry out", () => {
  const { unit, rows } = road("recalled");
  expect(unit.commander).toBeNull();
  expect(unit.mandate).not.toBeNull();
  expect(rows).toHaveLength(1);
  expect(rows[0].text).toMatch(/This season.*Tuwanuwa.*commander/);
});
