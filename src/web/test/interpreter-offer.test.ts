// Next can suggest a court stay for an unheard visitor without choosing a job or certifying anyone’s languages.
import { newCharacterView, newGameState, newSeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

function offers(draft: OrderDraft) {
  const panel = createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} });
  return renderToStaticMarkup(panel).split('id="orders-hire"')[1].split("Your archive")[0];
}

test("an interpreter is a possible use of stay, while the initial offer still sends an envoy", () => {
  const candidate = newCharacterView({
    id: "candidate", name: "Mane", status: "free", where: "at your court", askingPrice: 16,
    speaks: ["Hittite (halting)", "Hurrian (fluent)"],
  });
  const view = newSeatView({ power: "Hatti", known: [candidate], trust: 80 });
  const draft = new OrderDraft(view);
  expect(offers(draft)).not.toMatch(/interpreter|leave unheard/);
  view.unheardHere = ["private-visitor"];
  const initial = offers(draft);
  expect(initial).toMatch(/interpreter.*choose.*stay at my court/);
  expect(initial).toMatch(/may refuse.*leave unheard/);
  expect(initial).not.toContain("private-visitor");
  expect(initial).toMatch(/value="envoy" selected.*aria-label="Destination court".*value="Egypt" selected/);
  draft.fields.form.errandWhat = "stay";
  const stay = offers(draft);
  expect(stay).not.toContain("Destination court");
  expect(stay).toMatch(/Says they speak.*Hittite \(halting\).*Hurrian \(fluent\)/);
  expect(stay).toMatch(/Total fee for Mane.*value="107".*Offer Mane the job \(to stay at court\), half now/);
  expect(draft.build().orders).toEqual([]);
});

test("a spy keeps the chosen court and a rider gets a separate province for one season", () => {
  const view = newSeatView({ power: "Hatti", turn: 3 });
  view.owner.set("nesa", "Hatti");
  view.ownerAsOf.set("nesa", 1);
  const draft = new OrderDraft(view);
  Object.assign(draft.fields.form, { errandWhat: "spy", errandWhere: "Mitanni" });
  expect(offers(draft)).toMatch(/value="spy" selected.*aria-label="Destination court".*value="Mitanni" selected/);
  draft.fields.form.errandWhat = "ride";
  const ride = offers(draft);
  expect(ride).not.toContain("Destination court");
  expect(ride).toMatch(/aria-label="Province to report on".*value="nesa" selected.*within this season/);
});
