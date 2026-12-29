// Exercise the human Treasury and Troops handlers, including choosing Hold from the fleet's initial state.
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrderValidator, TurnEngine, Views, giftUnit, hold, newGame, ship, unitReport, type GameState } from "@amarna/engine";
import { smallWorld } from "../../engine/test/support.ts";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { TreasurySection } from "../src/components/orders/TreasurySection.tsx";
import { TroopsSection } from "../src/components/orders/TroopsSection.tsx";
import { useOrders, type OrdersContext } from "../src/components/orders/use-orders.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

type Control = {
  children?: ReactNode;
  className?: string;
  value?: string;
  disabled?: boolean;
  onChange?: (event: { target: { value: string } }) => void;
  onClick?: () => void;
};

function elements(node: ReactNode, type: string): Control[] {
  return Children.toArray(node).flatMap((child): Control[] => {
    if (!isValidElement<Control>(child)) return [];
    return child.type === type ? [child.props] : elements(child.props.children, type);
  });
}

// Use the real form defaults and Add action. Apply each form patch before asking the section for the next controls.
function controls(draft: OrderDraft, state: GameState) {
  let c!: OrdersContext;
  const props = { draft, state, onChanged() {}, onSubmit() {} };
  function Form() {
    c = useOrders(draft, state, props.onChanged, props.onSubmit);
    return null;
  }
  renderToStaticMarkup(createElement(Form));
  c.set = (patch) => Object.assign(c.f, patch);
  const trade = () => {
    const section = elements(TreasurySection({ c }), "div").find((p) => p.className === "section")!;
    const row = elements(section.children, "div").find((p) => elements(p.children, "option").some((o) => o.value === "shipTrade"))!;
    const [mode, from, to] = elements(row.children, "select");
    return { mode, from, to, grain: elements(row.children, "input")[0], add: elements(row.children, "button")[0] };
  };
  const fleet = () => elements(TroopsSection({ c }), "select").find((s) => elements(s.children, "option").some((o) => o.value === "convoy"))!;
  return { trade, fleet, preview: () => renderToStaticMarkup(createElement(OrdersPanel, props)) };
}

const choose = (field: Control, value: string) => field.onChange!({ target: { value } });
const opening = () => smallWorld(newGame(7), "Arwad", "Ugarit");

for (const inPort of [false, true]) {
  test(`Treasury selects the fleet in ${inPort ? "port" : "its waters"} for both voyages`, () => {
    const state = opening();
    const unit = state.units.find((u) => u.power === "Arwad" && u.kind === "Fleet")!;
    if (inPort) unit.province = "arwad";
    for (const mode of ["shipTrade", "shipDeliver"]) {
      const draft = new OrderDraft(Views.for(state, "Arwad"));
      const { trade } = controls(draft, state);
      choose(trade().mode, mode);
      expect(elements(trade().from.children, "option").map((p) => p.value)).toContain("arwad");
      choose(trade().from, "arwad");
      choose(trade().to, "ugarit");
      choose(trade().grain, "3");
      expect(trade().add.disabled).toBe(false);
      trade().add.onClick!();
      const sub = draft.build();
      expect(sub.orders).toEqual([ship(unit.province, "arwad", "ugarit", 3, 0, mode === "shipTrade")]);
      expect(new OrderValidator(state).validate("Arwad", sub).rejected).toEqual([]);
      draft.other.splice(0, 1);
      expect(draft.build().orders).toEqual([hold(unit.province)]);
      trade().add.onClick!();
      expect(draft.build()).toEqual(sub);
    }
  });
}

test("An explicit Hold competes with a voyage until the player clears it", () => {
  const state = opening();
  const draft = new OrderDraft(Views.for(state, "Arwad"));
  const { fleet, preview } = controls(draft, state);
  const initial = fleet().value!;
  const voyage = ship("sumurwaters", "arwad", "ugarit", 3, 0);
  expect(preview()).toContain("Hold unless assigned");
  draft.other.push(voyage);
  expect(preview()).toContain("Ship cargo");
  expect(initial).not.toBe("hold");
  expect(OrderDraft.unitOrder("sumurwaters", initial, "", "")).toBeNull();
  expect(preview().match(/<option value="default"/g)).toHaveLength(1);
  choose(fleet(), "hold");
  expect(draft.build().orders).toEqual([hold("sumurwaters"), voyage]);
  expect(preview()).toContain("more than one order");
  expect(preview()).toContain("trade at Ugarit. <strong>The fleet");
  choose(fleet(), initial);
  expect(draft.build().orders).toEqual([voyage]);
  expect(preview()).not.toContain("more than one order");
  draft.other.push(voyage);
  expect(preview()).toContain("more than one order");
  draft.other[1] = giftUnit("sumurwaters", "Ugarit");
  expect(preview()).toContain("remove the other orders using this fleet");
  choose(fleet(), "hold");
  draft.other.splice(0, 1);
  expect(draft.build().orders).toEqual([hold("sumurwaters"), giftUnit("sumurwaters", "Ugarit")]);
  draft.other.splice(0);
  expect(preview()).not.toContain("Ship cargo");

  // A choice in one draft cannot reserve a fleet in a new draft, even on the same view.
  const fresh = new OrderDraft(draft.view);
  expect(fresh.build().orders).toEqual([hold("sumurwaters")]);
  fresh.other.push(voyage);
  expect(fresh.build().orders).toEqual([voyage]);
});

test("A distant court chooses by the latest report, even if the fleet has since moved", () => {
  const state = smallWorld(newGame(7), "Arwad", "Ugarit", "Elam");
  state.court.set("Arwad", "susa");
  state.turn = 4;
  const unit = state.units.find((u) => u.power === "Arwad" && u.kind === "Fleet")!;
  expect(new TurnEngine(state).wordFrom("Arwad", unit.province)).toBeGreaterThan(0);
  for (const at of ["sumurwaters", "arwad"]) {
    unit.province = at;
    unit.trail.push(unitReport(unit));
    const view = Views.for(state, "Arwad");
    expect(view.units.find((u) => u.power === "Arwad")).toMatchObject({ province: "sumurwaters", reported: 3 });
    const draft = new OrderDraft(view);
    const { trade } = controls(draft, state);
    choose(trade().mode, "shipTrade");
    choose(trade().from, "arwad");
    choose(trade().to, "ugarit");
    choose(trade().grain, "3");
    trade().add.onClick!();
    const sub = draft.build();
    expect(sub.orders).toEqual([ship("sumurwaters", "arwad", "ugarit", 3, 0)]);
    const checked = new OrderValidator(state).validate("Arwad", sub);
    expect(checked.rejected.map((r) => r.order)).toEqual(at === "arwad" ? sub.orders : []);
  }
});

test("A redacted fleet, a foreign fleet and an army leave no ship to select", () => {
  const state = opening();
  const view = Views.for(state, "Arwad");
  const fleet = view.units.find((u) => u.power === "Arwad")!;
  for (const units of [[], [{ ...fleet, power: "Ugarit" as const }], [{ ...fleet, kind: "Army" as const }]]) {
    const hidden = controls(new OrderDraft({ ...view, units }), state);
    choose(hidden.trade().mode, "shipTrade");
    expect(elements(hidden.trade().from.children, "option").map((o) => o.value)).not.toContain("arwad");
    choose(hidden.trade().from, "arwad");
    choose(hidden.trade().to, "ugarit");
    choose(hidden.trade().grain, "3");
    expect(hidden.trade().add.disabled).toBe(true);
  }
});
