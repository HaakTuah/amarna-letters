// A dispatch shows only the chosen envoy’s claims and identifies held copies without reading through a seal.
import { dispatch, newCharacterView, newGameState, newSeatView, newTabletView } from "@amarna/engine";
import { leaderRules, situation } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { OrderDraft } from "../src/ui/order-draft.ts";

function render(draft: OrderDraft) {
  const html = renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} }));
  return {
    form: html.split('id="orders-envoys"')[1].split('id="orders-court"')[0],
    queue: html.split('id="orders-other"')[1].split('class="field"')[0],
  };
}

const envoy = newCharacterView({ id: "scribe", name: "Mane", ready: true, speaks: ["Akkadian (good)", "Egyptian (fluent)"] });

test("the chosen servant’s claims and the court’s tongue agree with the king’s request and rules", () => {
  const quiet = newCharacterView({ id: "quiet", name: "Hani", ready: true });
  const draft = new OrderDraft(newSeatView({ power: "Egypt", court: [envoy, quiet] }));
  expect(render(draft).form).not.toContain("Akkadian (good)");
  const claim = "Mane says they speak Akkadian (good), Egyptian (fluent)";
  expect(situation(draft.view)).toContain("says they speak Akkadian (good), Egyptian (fluent)");
  expect(leaderRules(false, newGameState().config)).toContain("Hatti speaks Hittite");
  Object.assign(draft.fields.form, { envoy: envoy.id, sendTo: "Hatti" });
  const { form } = render(draft);
  expect(form).toContain(claim);
  expect(form).toContain("The court speaks Hittite");
  expect(form).toContain("understood");
  expect(form).not.toContain("as evidence");
  Object.assign(draft.fields.form, { envoy: quiet.id, sendTo: "Mitanni" });
  const next = render(draft).form;
  expect(next).toContain("Hani has named no languages");
  expect(next).not.toMatch(/Akkadian \(good\)|speaks Hittite/);
  expect(next).toContain("The court speaks Hurrian");
  expect(draft.build().orders).toEqual([]);
});

test("the same seals and date identify a selected copy among equal texts on the form and in the queue", () => {
  const tablets = ["Hatti", "Mitanni"].map(p => newTabletView({
    name: `the tablet sealed by ${p} and Egypt, dated turn 0`, seals: [p, "Egypt"], sealedTurn: 0,
    copyId: "private-" + p, text: "I promise five shekels.",
  }));
  const draft = new OrderDraft(newSeatView({ power: "Egypt", court: [envoy], tablets }));
  draft.fields.form.envoy = envoy.id;
  expect(render(draft).form).toContain("0 selected");
  draft.fields.form.copies = [tablets[1].copyId];
  const { form } = render(draft);
  expect(situation(draft.view)).toContain(tablets[1].name);
  expect(form).toMatch(/<details[^>]*><summary[^>]*>[^<]*evidence[^<]*1 selected<\/summary>/);
  const boxes = form.split("<summary")[1].split("</details>")[0].split("<label").slice(1);
  expect(boxes).toHaveLength(2);
  expect(boxes[0]).toContain("Seals of Hatti, Egypt · turn 0");
  expect(boxes[0]).not.toContain("checked");
  expect(boxes[1]).toContain("checked");
  expect(boxes[1]).toContain("Seals of Mitanni, Egypt · turn 0");
  expect(form).toMatch(/<\/details>.*Send this envoy/s);
  expect(form).not.toContain("private-");
  const order = dispatch(envoy.id, "Hatti", "Peace", { copies: [tablets[1].copyId] });
  draft.other.push(order);
  const { queue } = render(draft);
  expect(queue).toContain("Seals of Mitanni, Egypt · turn 0");
  expect(queue).toContain(tablets[1].text);
  expect(queue).not.toMatch(/Seals of Hatti|private-/);
  expect(draft.build().orders).toEqual([order]);
});

test("an unread twin’s name can include opening words, so only its seals and known date are shown", () => {
  const copy = newTabletView({
    name: 'the tablet sealed by Hatti, dated turn 4, beginning "hidden opening"',
    copyId: "private-copy", seals: ["Hatti"], sealedTurn: 4, text: "hidden words", unread: true,
  });
  const draft = new OrderDraft(newSeatView({ power: "Egypt", court: [envoy], tablets: [copy] }));
  draft.fields.form.envoy = envoy.id;
  const { form } = render(draft);
  draft.other.push(dispatch(envoy.id, "Hatti", "Peace", { copies: [copy.copyId] }));
  for (const html of [form, render(draft).queue]) {
    expect(html).toContain("Seals of Hatti · turn 4");
    expect(html).toContain("Unread");
    expect(html).not.toMatch(/hidden|private-copy/);
  }
});
