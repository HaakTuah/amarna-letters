// The same census must have the same age in orders and on the map, distinct from the court’s report of runaways.
import { newGame, newGameState, newProvinceEconomyView, newSeatView, type Power } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { smallWorld } from "../../engine/test/support.ts";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { ProvinceInfo } from "../src/components/ProvinceInfo.tsx";
import { buildScene } from "../src/map/scene.ts";
import { frameFrom } from "../src/session/frames.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

function orders(grainAction: string, counted: number | null, turn = 3, power: Power = "Hatti") {
  const nesa = newProvinceEconomyView({ province: "nesa", counted, harvest: 73, loose: 3533 });
  nesa.runaways.set("Carchemish", 19);
  const draft = new OrderDraft(newSeatView({ power, turn, courtAt: "hattusa", provinces: [nesa] }));
  Object.assign(draft.fields.form, { grainAction, grainAt: "nesa", peopleAction: "returnRunaways", peopleAt: "nesa", peopleTo: "Carchemish" });
  return renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} }));
}

test.each(["census", "share", "amount"])("%s dates the count in the province option from the deciding season", (action) => {
  const prefix = action === "census" ? "Nesa (counted" : "harvest some 70 as counted";
  const html = orders(action, -7);
  expect(html).toContain(`${prefix} 10 seasons ago, before the age began`);
  expect(html).not.toContain("turn -7");
});

test("the census menu separates a count before turn one, a dated census and no count", () => {
  expect(orders("census", 0, 1)).toContain("Nesa (counted 1 season ago, before the age began)");
  expect(orders("census", 1)).toContain("Nesa (counted the first season, 1346 BCE (turn 1))");
  expect(orders("amount", 2, 3, "Egypt")).toContain("harvest about 73 as counted Peret, 1346 BCE (turn 2)");
  expect(orders("census", null)).toContain("Nesa (never counted)");
});

test("a return concerns those still loose when the order arrives, separately from crossings and the old census", () => {
  const text = orders("census", -7).replace(/<[^>]+>/g, "");
  expect(text).toContain("19 runaways from Carchemish (Karkamish) reported in Nesa this season as still loose");
  expect(text).toContain("Crossings are counted separately. This count sets no limit.");
  expect(text).toContain("A treaty alone sends no one back.");
  expect(text).toContain("all this ruler’s runaways still loose here when it arrives");
  expect(text).toContain("sent by road, fewer may reach home");
  expect(text).toContain("very rough estimate · some 4,000 loose");
});

test("only the live court card dates its census, keeping earlier records and the observer’s figures distinct", () => {
  const state = smallWorld(newGame(1), "Hatti", "Egypt");
  state.turn = 3;
  const frames = [frameFrom(state, 0, null)];
  const card = (viewer: Power | null, index = frames.length - 1) => renderToStaticMarkup(createElement(ProvinceInfo, {
    state, id: "nesa", scene: buildScene(frames, index, viewer), onClose() {}, onHistory() {}, onPerson() {},
  }));
  const count = state.counts.get("Hatti").get("nesa");
  expect(card("Hatti")).toContain("As your scribes counted it 10 seasons ago, before the age began");
  expect(card(null)).toContain(`${state.people.get("nesa").settled.toLocaleString("en")} on its land`);
  expect(card(null)).not.toContain("before the age began");
  state.turn++;
  count.turn = 1;
  frames.push(frameFrom(state, 1, frames[0]));
  expect(card("Hatti")).toContain("As your scribes counted it in the first season, 1346 BCE (turn 1)");
  expect(card("Hatti", 0)).toContain("as last counted");
  expect(card("Hatti", 0)).not.toContain("As your scribes counted it");
  state.counts.delete("Hatti");
  expect(card("Hatti")).toContain("Your scribes have never counted it");
});
