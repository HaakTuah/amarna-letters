// A cleared form can leave a real order to seal. The seal must distinguish it from news and default Holds.
import {
  dispatch, hold, move, newAudienceView, newGame, newSeatView, newStandingAnswerRequest, newUnitView,
  sell, support, toll,
} from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import type { HumanAsk } from "../src/session/client.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

const power = "Egypt";
const empty = () => {};
const render = (draft: OrderDraft, ask: HumanAsk = { power, orders: draft.view, audience: null }) =>
  renderToStaticMarkup(createElement(SealBar, { draft, ask, canSleep: true, jump: empty, submit: empty }));

test("a dispatch, a toll and equal sales each have a removable entry and never change the review count", () => {
  const draft = new OrderDraft(newSeatView({ power }));
  const orders = [dispatch("envoy", "Hatti", "Private words"), toll(5), sell("gaza", 20), sell("gaza", 20)];
  for (const order of orders) {
    draft.other.push(order);
    const html = render(draft);
    expect(html).toContain("Seal sends Egypt’s orders and ends your turn.");
    expect(html).toContain("0 to review");
    expect(html).toContain(`Show ${draft.other.length} queued order`);
    expect(html).not.toContain("Private words");
  }
  const panel = renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGame(1), onChanged: empty }));
  const list = panel.split('id="orders-other"')[1];
  // The focused queue starts with an order even where the panel holds just one row.
  const heading = panel.match(/<h3 id="([^"]+)">This season&#x27;s other orders<\/h3>/)?.[1];
  expect(heading).toBeTruthy();
  expect(list).toContain(`aria-labelledby="${heading}"`);
  expect(list.split("<button")[0]).not.toContain("<h3");
  expect(list).toContain("5%");
  expect(list.match(/sell 20 measures/g)).toHaveLength(2);
  expect(list.match(/>Remove</g)).toHaveLength(4);
  expect(draft.build().orders).toEqual(orders);
  for (let left = 3; left >= 0; --left) {
    draft.other.splice(left, 1);
    expect(draft.build().orders).toEqual(orders.slice(0, left));
    if (left) expect(render(draft)).toContain(`Show ${left} queued order`);
    else expect(render(draft)).not.toContain("queued");
  }
});

test("only complete unit orders beyond Hold join the season's queue", () => {
  const view = newSeatView({ power, units: ["gaza", "sippar"].map(province => newUnitView({ power, province })) });
  const draft = new OrderDraft(view);
  draft.notes = "Private";
  draft.answers.push(newStandingAnswerRequest());
  draft.council = "on";
  expect(draft.build().orders).toEqual([hold("gaza"), hold("sippar")]);
  expect(render(draft)).not.toContain("queued");
  for (const kind of ["move", "force", "fold", "support", "convoy"]) {
    for (const target of [null, ""]) {
      draft.units.set("gaza", { kind, target, to: null });
      expect(render(draft)).not.toContain("queued");
      draft.units.set("gaza", { kind: "convoy", target: "sippar", to: target });
      expect(render(draft)).not.toContain("queued");
    }
  }
  draft.units.set("gaza", { kind: "support", target: "sippar", to: "" });
  expect(render(draft)).toContain("Show 1 queued unit order");
  draft.units.set("sippar", { kind: "move", target: "suhu", to: null });
  expect(render(draft)).toContain("Show 2 queued unit orders");
  draft.other.push(toll(5));
  expect(render(draft)).toContain("2 units · 1 other");
  expect(draft.build().orders).toEqual([support("gaza", "sippar", null), move("sippar", "suhu"), toll(5)]);
});

test("the draft belongs to the current orders request alone", () => {
  const draft = new OrderDraft(newSeatView({ power }));
  draft.other.push(toll(5));
  const view = newAudienceView({ host: power, from: "Hatti" });
  expect(render(draft, { power, orders: null, audience: { view, court: draft.view } })).not.toContain("queued");
  expect(render(draft, { power, orders: newSeatView({ power, turn: draft.view.turn + 1 }), audience: null })).not.toContain("queued");
  expect(render(draft, { power: "Hatti", orders: newSeatView({ power: "Hatti" }), audience: null })).not.toContain("queued");
  expect(render(draft, { power, orders: { ...draft.view }, audience: null })).toContain("1 queued order");
});
