// Orders should lead straight to this court's copies without calling them agreements or changing the draft.
import { newGameState, newSeatView, newTablet, newTabletCopy, newTabletView, type TabletView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

const peace = newTabletView({
  copyId: "peace-copy", text: "Let there be peace between us.", seals: ["Hatti", "Carchemish"], sealedTurn: 2,
  byHandOf: "Carchemish", byHand: "Yashdata", source: "sealed at audience",
});

function panel(turn: number, tablets: TabletView[]) {
  const state = newGameState();
  state.tablets.push(newTablet({ id: "foreign", text: "A secret offer." }));
  state.copies.push(newTabletCopy({ holder: "Egypt", tabletId: "foreign" }));
  const draft = new OrderDraft(newSeatView({ power: "Hatti", courtAt: "hattusa", turn, tablets }));
  draft.fields.form.authSpend = 27;
  const html = renderToStaticMarkup(createElement(OrdersPanel, { draft, state, onChanged() {} }));
  expect(html).not.toContain("A secret offer.");
  expect(draft.build().orders).toEqual([]);
  return html;
}

test("neither an empty archive nor first orders adds a shortcut", () => {
  const empty = panel(3, []);
  const opening = panel(1, [newTabletView({ text: "Earlier tribute." })]);
  expect(empty).toContain("You hold no tablets.");
  expect(opening).toMatch(/First orders.*Your archive.*Earlier tribute/);
  for (const html of [empty, opening]) expect(html).not.toMatch(/orders-archive|Back to orders/);
});

test("one shortcut by the date and one way back from the existing archive, before the queue", () => {
  const html = panel(2, [peace]);
  for (const id of ["orders-archive-link", "orders-archive"]) expect(html.split(`id="${id}"`)).toHaveLength(2);
  expect(html).toMatch(/Orders for .*aria-controls="orders-archive"[^>]*>Your archive · 1 tablet copy<\/button>.*Treasury/);
  expect(html).toMatch(/id="orders-court".*Your archive<\/h3>.*Back to orders.*Have it examined.*id="orders-other"/);
  expect(html.split(peace.text)).toHaveLength(2);
  expect(html).toContain("Seals: Hatti, Carchemish · sealed the second season, 1346 BCE (turn 2) · sealed at audience · sealed for Carchemish by the hand of Yashdata");
  expect(html).toMatch(/Have it examined.*spend <input[^>]*value="27"/);
});

test("copies include disputed evidence without implying that the player signed it", () => {
  const disputed = newTabletView({
    copyId: "other", text: "A promise of gold.", seals: ["Mitanni"], authResult: "false", repudiatedTurn: 2,
  });
  const html = panel(3, [disputed, peace]);
  expect(html).toContain("Your archive · 2 tablet copies</button>");
  expect(html).toMatch(/A promise of gold.*Seals: Mitanni.*examined: false · repudiated the second season, 1346 BCE \(turn 2\).*Let there be peace/);
  expect(html.split("Have it examined")).toHaveLength(3);
});
