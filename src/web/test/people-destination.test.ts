// People orders must separate the dated census, land capacity and reports of runaways in the ruler's view.
import { newGameState, newProvinceEconomyView, newSeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

function people(counted: number | null, reported: number | null, loose = 0, turn = 6) {
  const place = newProvinceEconomyView({ province: "nesa", counted, reported, loose, settled: counted === null ? 0 : 172154, room: 173154 });
  place.runaways.set("Mitanni", 5);
  place.runaways.set("Carchemish", 19);
  const draft = new OrderDraft(newSeatView({ turn, power: "Hatti", courtAt: "hattusa", provinces: [place] }));
  Object.assign(draft.fields.form, { peopleAt: "nesa", peopleAction: loose ? "welcome" : "returnRunaways", peopleTo: loose ? "" : "Carchemish" });
  const html = renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} }));
  expect(draft.other).toEqual([]);
  return html.split('value="welcome"')[1].split('value="trade"')[0];
}

test("Welcome shows a dated estimate outside the province menu and gives the total capacity separately", () => {
  const html = people(1, null, 3533);
  expect(html).toContain(">Nesa</option>");
  expect(html).not.toMatch(/172,154|3,533/);
  expect(html).toContain("the first season, 1346 BCE (turn 1)");
  expect(html).toContain("some 4,000 loose");
  expect(html).toContain("some 200,000 settled");
  expect(html).toContain("173,154 in all");
  expect(html).toContain("across the province");
  expect(html).toContain("Add welcome");
});

test("a return follows the selected ruler's report even where nobody has taken a census", () => {
  const html = people(null, 4);
  expect(html).toContain("never counted");
  expect(html).not.toMatch(/0 (loose|settled)/);
  expect(html).toContain("19 runaways from Carchemish (Karkamish)");
  expect(html).toContain("reported in Nesa in the first season, 1345 BCE (turn 4)");
  expect(html).toContain("by road");
  expect(html).toContain("Add return");
});

test("a fresh count of zero loose is distinct from this season's report of runaways", () => {
  const html = people(5, null);
  expect(html).toContain("0 loose");
  expect(html).toContain("about 170,000 settled");
  expect(html).toContain("the second season, 1345 BCE (turn 5)");
  expect(html).toContain("reported in Nesa this season");
});

test("Hatti’s opening census predates the age and cannot establish how much space is free", () => {
  for (const turn of [1, 3]) {
    const html = people(-7, null, 3533, turn);
    expect(html).toContain(`counted ${turn + 7} seasons ago, before the age began`);
    expect(html).not.toMatch(/turn -|BCE/);
    expect(html).toContain("Free space now is unknown");
  }
  expect(people(0, null, 3533, 1)).toContain("counted 1 season ago, before the age began");
});
