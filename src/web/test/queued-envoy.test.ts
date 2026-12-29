// The queue must distinguish a request for gold, gold to carry and permission to offer it.
import {
  Greeting, asSeenBy, clause, dispatch, newAuthority, newCharacterView, newGameState, newGreetingOptions, newSeatView,
  newTabletProposal, newTabletView, newUnitView, renderClause, setNameClaims,
} from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

function queue(draft: OrderDraft) {
  const panel = createElement(OrdersPanel, { draft, state: newGameState(), onChanged: () => {} });
  return renderToStaticMarkup(panel).split('id="orders-other"')[1].split('class="field"')[0];
}

test("a demand in the letter belongs to the sender and carries no gold", () => {
  const draft = new OrderDraft(newSeatView({ power: "Hatti", court: [newCharacterView({ id: "c999", name: "Mane" })] }));
  const ask = clause("askGold", { amount: 17 });
  const greeting = newGreetingOptions({ senderFirst: true, callBrother: true });
  const order = dispatch("c999", "Egypt", "", { greeting, clauses: [ask] });
  draft.other.push(order);
  const html = queue(draft);
  expect(html).toContain("Mane to Egypt");
  expect(html).toContain(renderClause(ask, "Hatti", "Egypt"));
  expect(html).toContain(Greeting.render("Hatti", "Egypt", greeting));
  expect(html).not.toContain("c999");
  expect(html).toContain("No gold to carry");
  expect(html).not.toContain("give or promise up to");
  expect(draft.build().orders).toEqual([order]);
});

test("the saved words, proposed tablet and limits stay distinct when forms clear", () => {
  const draft = new OrderDraft(newSeatView({ power: "Hatti" }));
  const offer = clause("newsTaken", { power: "Egypt", province: "gaza" });
  const order = dispatch("c999", "Egypt", "c999 gaza turn 3\n<letter>", {
    gold: 17, purityPercent: 70, noInventory: true, mandate: "hold gaza for c999",
    authority: newAuthority({ show: true, seal: true, maxGold: 23, cede: ["gaza"], open: ["sippar"] }),
    proposal: newTabletProposal({ text: "c999 gaza <oath>", allianceOath: true, vassal: "Hatti", clauses: [offer] }),
  });
  const before = structuredClone(order);
  draft.other.push(order);
  const html = queue(draft);
  expect(draft.build().orders).toEqual([before]);
  expect(html).toContain("Carry 17 shekels");
  expect(html).toContain("70%");
  expect(html).toContain("no inventory");
  expect(html).toContain("c999 gaza turn 3\n&lt;letter&gt;");
  expect(html).toContain("hold gaza for c999");
  expect(html).toContain("give or promise up to 23 shekels");
  expect(html).toContain("cede Hazzatu");
  expect(html).toContain("open Sippar");
  expect(html).toContain("Proposed tablet");
  expect(html).toContain("c999 gaza &lt;oath&gt;");
  expect(html).toContain(renderClause(offer, "Hatti", "Egypt"));
  expect(html).toContain("Hatti as vassal");
  expect(html).toContain("Sworn alliance");
  draft.other.pop();
  expect(queue(draft)).not.toContain("c999");
});

test("showing credentials without a seal cannot grant spending authority", () => {
  const draft = new OrderDraft(newSeatView({ power: "Egypt" }));
  draft.other.push(dispatch("c42", "Hatti", "A message", {
    authority: newAuthority({ show: true, seal: false, maxGold: 23, cede: ["gaza"] }),
  }));
  const html = queue(draft);
  expect(html).toContain("Show credentials");
  expect(html).toContain("does not carry the seal");
  expect(html).not.toContain("23");
  expect(html).not.toContain("cede");
});

test("removing the last envoy still leaves a count of complete troop orders", () => {
  const power = "Egypt";
  const draft = new OrderDraft(newSeatView({ power, units: [newUnitView({ power, province: "gaza" })] }));
  draft.units.set("gaza", { kind: "move", target: "sippar", to: null });
  draft.other.push(dispatch("c42", "Hatti", "A message"));
  draft.other.pop();
  expect(queue(draft)).toContain("1 unit order queued");
  draft.units.set("gaza", { kind: "move", target: "", to: null });
  expect(queue(draft)).not.toContain("unit order queued");
});

test("only the selected evidence and saved instructions accompany a letter without a greeting", () => {
  const draft = new OrderDraft(newSeatView({
    power: "Hatti",
    tablets: ["Chosen", "Unrelated"].map((text, i) => newTabletView({ copyId: "copy" + i, text })),
  }));
  draft.other.push(dispatch("c42", "Egypt", "A message", {
    greeting: newGreetingOptions({ omit: true }), copies: ["copy0"], checkClaim: "c44", collect: "b8",
  }));
  const html = queue(draft);
  expect(html).toContain("no greeting");
  expect(html).toContain("Chosen");
  expect(html).not.toMatch(/Unrelated|copy0|c44|b8/);
  expect(html).toContain("Check the claim");
  expect(html).toContain("Present the debt tablet");
});

test("the sender names the recipient, even with another viewer, and keeps the draft private", () => {
  const egypt = new OrderDraft(newSeatView({ power: "Egypt" }));
  const hatti = new OrderDraft(newSeatView({ power: "Hatti" }));
  egypt.other.push(dispatch("c42", "Hatti", "Words of Egypt"));
  hatti.other.push(dispatch("c42", "Egypt", "Words of Hatti"));
  setNameClaims([], [], [], [["Egypt", [["Hatti", { name: "Egypt" }]]]]);
  try {
    const first = asSeenBy("Hatti", () => queue(egypt));
    expect(first).toContain("to Bit-Suppiluliuma");
    expect(first).toContain("Words of Egypt");
    expect(first).not.toContain("Words of Hatti");
    const second = asSeenBy("Egypt", () => queue(hatti));
    expect(second).toContain("Words of Hatti");
    expect(second).not.toContain("Words of Egypt");
  } finally {
    setNameClaims([], []);
  }
});
