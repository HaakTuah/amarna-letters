// First orders are a route to the existing controls. The quiet seal, names and advice belong to this seat alone.
import {
  dispatch, hold, newCharacterView, newDebtView, newGameState, newSeatView, newUnitView,
} from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { nameSettings, setNames } from "../src/ui/names.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

function panel(draft: OrderDraft) {
  return renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} }));
}

test("a quiet opening can reach the first unit and free envoy without drafting or sealing", () => {
  const power = "Egypt";
  const view = newSeatView({
    turn: 1, power, courtAt: "akhetaten", units: [newUnitView({ power, province: "gaza" })],
    court: [newCharacterView({ id: "scribe", name: "Maya", ready: true, ours: true })],
    debts: [newDebtView({ left: 30, dueTurn: 7 }), newDebtView({ left: 15, dueTurn: 5 })],
  });
  const draft = new OrderDraft(view);
  const opening = () => panel(draft).split("</nav>")[0];
  expect(opening()).toContain("Egypt’s court at Akhetaten");
  expect(opening()).toContain("Order troops");
  expect(opening()).toContain("Send an envoy");
  expect(opening()).toContain("Hold");
  expect(opening()).toContain("15 shekels on a tablet due by Peret, 1345 BCE (turn 5)");
  expect(panel(draft)).toMatch(/<details>.*Accounts and travel times.*debts 45 shekels.*Envoys take/);
  expect(draft.build().orders).toEqual([hold("gaza")]);
  const letter = dispatch("scribe", "Hatti", "");
  draft.other.push(letter);
  expect(opening()).not.toContain("Send an envoy");
  expect(opening()).toContain("queued");
  expect(draft.build().orders).toEqual([hold("gaza"), letter]);
  view.turn++;
  expect(panel(draft)).not.toContain("First orders");
});

test("an open age without troops offers court and treasury, using this player's names", () => {
  const settings = nameSettings();
  try {
    setNames({ places: "modern", realms: "period" });
    const draft = new OrderDraft(newSeatView({ turn: 1, power: "Arwad", courtAt: "arwad", openAge: true }));
    const opening = panel(draft).split("</nav>")[0];
    expect(opening).toContain("Arwada’s court at Arwad</h3>");
    expect(opening).toContain("Treasury");
    expect(opening).toContain("Visit court");
    expect(opening).not.toMatch(/Hold|Order troops|Send an envoy|age ends/);
  } finally {
    setNames(settings);
  }
});
