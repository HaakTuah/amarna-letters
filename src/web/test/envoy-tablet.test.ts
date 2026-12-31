// The reminder, dispatch and confirmation must agree even when a letter already asks for an alliance.
import { clause, newCharacterView, newGameState, newSeatView, newTabletView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { useOrders } from "../src/components/orders/use-orders.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";

function mission() {
  const court = ["Mane", "Hani"].map(name => newCharacterView({ id: name, name, ready: true }));
  const tablets = [newTabletView({ copyId: "secret", unread: true, name: "secret name", text: "secret words", seals: ["Hatti"] })];
  const draft = new OrderDraft(newSeatView({ power: "Egypt", court, tablets }));
  const state = newGameState();
  Object.assign(draft.fields.form, { envoy: "Mane", sendTo: "Hatti", clauses: [clause("alliance")] });
  function read() {
    let send!: () => void;
    const html = renderToStaticMarkup(createElement(() => {
      send = useOrders(draft, state, () => {}).addDispatch;
      return createElement(OrdersPanel, { draft, state, onChanged() {} });
    }));
    const form = html.split('id="orders-envoys"')[1].split('id="orders-court"')[0];
    const queue = html.split('id="orders-other"')[1].split('class="field"')[0];
    return { form, queue, send };
  }
  return { draft, state, read };
}

test("in structured press the oath needs an added tablet clause, even with a letter, a menu choice and evidence", () => {
  const { draft, state, read } = mission();
  state.config.pressMode = "structured";
  const f = draft.fields.form;
  draft.fields.tabletClause.kind = "alliance";
  Object.assign(f, { oath: true, tabletText: "ignored", copies: ["secret"] });
  f.tabletClauses.push(clause("peace"));
  expect(read().form).not.toContain("will be left out");
  f.tabletClauses.pop();
  const { form, send } = read();
  expect(form).toMatch(/A vassal treaty.*sworn alliance will be left out.*Add clause.*Authority/s);
  expect(form).not.toMatch(/write on the tablet|secret/);
  expect(form).toMatch(/<button[^>]*aria-describedby="blank-tablet"[^>]*>Send this envoy/);
  send();
  expect(draft.other[0]).toMatchObject({ proposal: null, copies: ["secret"] });
  const { queue } = read();
  expect(queue).toContain("No proposed tablet, oath or vassal treaty");
  expect(queue).toContain("Letter clauses");
  expect(queue).toContain("Unread");
  expect(queue).not.toContain("secret");
});

test("a vassal treaty in either direction needs tablet words or clauses in full press", () => {
  const { draft, state, read } = mission();
  state.config.pressMode = "full";
  const f = draft.fields.form;
  expect(read().form).not.toContain("will be left out");
  f.vassal = "me";
  expect(read().form).toMatch(/vassal treaty will be left out.*Add clause.*write on the tablet/s);
  f.tabletText = "Peace";
  expect(read().form).not.toContain("will be left out");
  f.tabletText = " \n";
  f.vassal = "them";
  expect(read().form).toContain("vassal treaty will be left out");
  f.oath = true;
  expect(read().form).toContain("sworn alliance and vassal treaty will be left out");
  f.tabletClauses.push(clause("peace"));
  const { form, send } = read();
  expect(form).not.toContain("will be left out");
  send();
  expect(read().queue).toContain("Hatti as vassal");
  expect(read().queue).toContain("Sworn alliance");
  expect(read().queue).not.toContain("No proposed tablet");
});

test("the confirmation tracks only a queued dispatch, including after removal and a second choice", () => {
  const { draft, read } = mission();
  expect(read().form).toContain("queue");
  read().send();
  expect(read().form).toMatch(/Queued for Seal.*Mane to Hatti.*queued order count/s);
  Object.assign(draft.fields.form, { envoy: "Hani", sendTo: "Mitanni", clauses: [clause("peace")] });
  const next = read();
  expect(next.form).not.toContain("Queued for Seal");
  next.send();
  expect(read().form).toContain("Hani to Mitanni");
  expect(read().form).not.toContain("Mane to Hatti");
  draft.other.pop();
  expect(read().form).toContain("Mane to Hatti");
  draft.other.pop();
  expect(read().form).not.toContain("Queued for Seal");
});
