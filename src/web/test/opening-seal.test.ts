// The ruler needs the effect of sealing beside the opening choices, before the account runs below the fold.
import { hold, move, newGameState, newSeatView, newUnitView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

function opening(draft: OrderDraft, sleepingSeats: boolean) {
  const state = newGameState();
  state.config.sleepingSeats = sleepingSeats;
  const panel = renderToStaticMarkup(createElement(OrdersPanel, { state, draft, onChanged() {} }));
  return panel.match(/<nav aria-label="First orders"[^>]*>(.*?)<\/nav>/s)?.[1].replace(/<[^>]+>/g, " ");
}

test("sealing now sends Hold until a real order replaces it, and undo restores the explanation", () => {
  const power = "Egypt";
  const units = [newUnitView({ power, province: "akhetaten" })];
  const draft = new OrderDraft(newSeatView({ power, turn: 1, courtAt: "akhetaten", units }));
  const quiet = opening(draft, true);
  expect(quiet).toMatch(/Order troops.*Seal now sends Hold to your troops\..*sleep until needed or use Wake now.*wealth/s);
  expect(draft.build().orders).toEqual([hold("akhetaten")]);
  expect(opening(draft, false)).not.toMatch(/sleep|Wake now/);
  const march = move("akhetaten", "memphis");
  draft.take([march]);
  expect(draft.build().orders).toEqual([march]);
  const queued = opening(draft, true);
  expect(queued).toContain("Seal includes your queued orders.");
  expect(queued).toContain("sleep until needed or use Wake now");
  expect(queued).not.toContain("Hold");
  draft.take([hold("akhetaten")]);
  expect(opening(draft, true)).toBe(quiet);
});

test("a court without troops can still sleep, a captive or absent court gets no opening shortcuts", () => {
  const view = newSeatView({ power: "Egypt", turn: 1, courtAt: "gaza" });
  const draft = new OrderDraft(view);
  expect(opening(draft, true)).toMatch(/seal without giving orders.*sleep until needed or use Wake now/s);
  expect(opening(draft, false)).not.toMatch(/Hold|sleep|Wake now/);
  view.heldAt = "Hatti";
  expect(opening(draft, true)).toBeUndefined();
  view.heldAt = null;
  view.courtAt = "";
  expect(opening(draft, true)).toBeUndefined();
});
