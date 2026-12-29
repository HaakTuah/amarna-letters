// A voyage uses a fleet's default Hold. A Hold the player ordered still competes with the voyage.
import { expect, test } from "vitest";
import {
  Dict, OrderValidator, TurnEngine, Views, firstGameConfig, giftUnit, hold, move,
  newGame, newStandingRequest, relieve, ship,
} from "@amarna/engine";
import { smallWorld } from "../../engine/test/support.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

const harbour = "ugarit";
const waters = "ugaritwaters";
const army = hold(harbour);
const voyage = ship(waters, harbour, "arwad", 10, 0, false);
const small = () => smallWorld(newGame(7), "Ugarit", "Arwad");

for (const mode of ["First", "full"]) {
  test(`Delivery and trade each take just the carrier's place in the ${mode} game`, () => {
    const state = newGame(7, mode === "First" ? firstGameConfig() : null);
    new TurnEngine(state).beginTurn();
    for (const trade of [false, true]) {
      for (const [seat, order, rest] of [
        ["Ugarit", { ...voyage, trade }, [army]],
        ["Arwad", ship("sumurwaters", "arwad", harbour, 3, 0, trade), []],
      ] as const) {
        const draft = new OrderDraft(Views.for(state, seat));
        const idle = [...rest, hold(order.fleet)];
        expect(draft.build().orders).toEqual(idle);
        draft.other.push(order);
        const sub = draft.build();
        const checked = new OrderValidator(state).validate(seat, sub);
        expect(checked.rejected).toEqual([]);
        expect(checked.accepted).toEqual([...rest, order]);
        draft.other.splice(0, 1);
        expect(draft.build().orders).toEqual(idle);
      }
    }
  });
}

test("The fleet really leaves with its cargo and the army stays", () => {
  const state = small();
  const engine = new TurnEngine(state);
  engine.beginTurn();
  const draft = new OrderDraft(Views.for(state, "Ugarit"));
  draft.other.push(voyage);
  engine.resolve(new Dict([["Ugarit", draft.build()]]));
  expect(state.caravans).toMatchObject([{ grain: voyage.grain, ship: { province: waters } }]);
  expect(state.units.filter((u) => u.power === "Ugarit").map((u) => u.province)).toEqual([harbour]);
});

test("A competing order stays in place and the validator still refuses the second order", () => {
  const state = small();
  const draft = new OrderDraft(Views.for(state, "Ugarit"));
  const another = { ...voyage, trade: true };
  const gift = giftUnit(waters, "Arwad");
  for (const [first, second] of [[voyage, another], [voyage, gift], [gift, voyage]]) {
    draft.other.splice(0, draft.other.length, first, second);
    const sub = draft.build();
    expect(sub.orders).toEqual([army, first, second]);
    const checked = new OrderValidator(state).validate("Ugarit", sub);
    expect(checked.accepted).toEqual([army, first]);
    expect(checked.rejected).toMatchObject([{ order: second, reason: expect.stringContaining("already") }]);
  }
  draft.other.splice(0, draft.other.length, voyage);
  draft.click(waters);
  draft.click("sumurwaters");
  expect(draft.build().orders).toEqual([army, move(waters, "sumurwaters"), voyage]);
  draft.click(waters);
  draft.click(waters);
  expect(draft.build().orders).toEqual([army, hold(waters), voyage]);
  const council = new OrderDraft(draft.view);
  council.take([hold(waters)]);
  council.other.push(voyage);
  expect(council.build().orders).toEqual([army, hold(waters), voyage]);
  expect(new OrderValidator(state).validate("Ugarit", council.build()).rejected).toMatchObject([{ order: voyage, reason: expect.stringContaining("already") }]);
});

test("Only the named fleet in this port or its waters can stand down, even when both are present", () => {
  const view = Views.for(small(), "Ugarit");
  const fleet = view.units.find((u) => u.province === waters)!;
  const inPort = { ...fleet, province: harbour };
  const draft = new OrderDraft({ ...view, units: [inPort, fleet] });
  draft.other.push(voyage);
  expect(draft.build().orders).toEqual([hold(harbour), voyage]);
  const portOrder = { ...voyage, fleet: harbour };
  draft.other[0] = portOrder;
  expect(draft.build().orders).toEqual([hold(waters), portOrder]);
  const fallback = new OrderDraft(view);
  fallback.other.push(portOrder);
  expect(fallback.build().orders).toEqual([army, portOrder]);
  const elsewhere = { ...voyage, from: "arwad", to: harbour };
  fallback.other[0] = elsewhere;
  expect(fallback.build().orders).toEqual([army, hold(waters), elsewhere]);
});

test("Command and standing instructions do not occupy a fleet for the season", () => {
  const draft = new OrderDraft(Views.for(small(), "Ugarit"));
  const recall = relieve(waters);
  const standing = newStandingRequest({ when: "UnitAttacked", province: waters, orders: [hold(waters)] });
  draft.standing.push(standing);
  draft.other.push(recall);
  expect(draft.build().orders).toEqual([army, hold(waters), recall]);
  draft.other.push(voyage);
  expect(draft.build()).toMatchObject({ orders: [army, recall, voyage], standing: [standing] });
});
