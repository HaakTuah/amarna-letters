// Only People notices in this court’s open orders link the report and the form, without changing the seal.
import {
  inboxOf, newAudienceView, newGameState, newInboxItem, newSeatView, newTabletView, newTreasury, welcome, type SeatView,
} from "@amarna/engine";
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import type { Destination } from "../src/ui/waiting.ts";

const power = "Hatti";
const notice = newInboxItem({ turn: 3, kind: "Notice", title: "People", body: "From Nesa, people fled." });
const orders = (fields: Partial<SeatView> = {}) =>
  newSeatView({ power, turn: 3, courtAt: "hattusa", inbox: [notice], ...fields });
const reports = "People reports in Inbox";
const form = "Open People orders";

// Keep the actual handlers from the server render, including separate buttons with the same label.
function visit(panel: () => ReactNode, label: string) {
  const clicks: (() => void)[] = [];
  function read(nodes: ReactNode) {
    Children.forEach(nodes, child => {
      if (!isValidElement<{ children?: ReactNode; type?: string; onClick?: () => void }>(child)) return;
      if (child.type === "button" && child.props.children === label) {
        expect(child.props.type).toBe("button");
        clicks.push(child.props.onClick!);
      } else read(child.props.children);
    });
  }
  const html = renderToStaticMarkup(createElement(() => {
    const tree = panel();
    read(tree);
    return tree;
  }));
  return { html, clicks };
}

function table(view: SeatView) {
  const state = newGameState({ turn: 3 });
  state.treasuries.set(power, newTreasury());
  inboxOf(state, power).push({ ...notice, body: "From the closed season." });
  const draft = new OrderDraft(view);
  const jump = vi.fn<(to: Destination) => void>();
  const onChanged = vi.fn();
  const top = () => visit(() => OrdersPanel({ draft, state, onChanged, jump }), reports);
  const inbox = (current: SeatView | null = view) => {
    const props = { state, power, view: current, jump };
    return visit(() => InboxPanel(props), form);
  };
  return { draft, state, jump, onChanged, top, inbox };
}

test("the first notice keeps its index through sorting and identical copies each lead to the same untouched form", () => {
  const view = orders({ inbox: [
    newInboxItem({ turn: 3, kind: "Resolution", title: "People", body: "Settled." }),
    notice, newInboxItem({ turn: 3, kind: "Battle", title: "Earlier in the list" }), { ...notice },
  ] });
  const { draft, top, inbox, jump, onChanged } = table(view);
  draft.other.push(welcome("samuha"));
  const fields = { peopleAction: "returnRunaways", peopleAt: "nesa", peopleTo: "Carchemish" };
  Object.assign(draft.fields.form, fields);
  const seal = () => renderToStaticMarkup(createElement(SealBar, { draft, ask: { view }, canSleep: true, jump, submit() {} }));
  const before = seal();
  expect(before).toContain(">0 new matters</button>");
  expect(before).toContain("Show 1 queued order");
  const start = top();
  expect(start.html).toMatch(/Orders for .*People reports in Inbox.*Treasury.*id="orders-people" tabindex="-1"/s);
  expect(start.clicks).toHaveLength(1);
  start.clicks[0]();
  expect(jump).toHaveBeenCalledWith({ tab: "inbox", at: null, section: "waiting-News-1" });
  const news = inbox();
  expect(news.html).toMatch(/Earlier in the list.*Settled\..*waiting-News-1.*From Nesa.*Open People orders.*waiting-News-3.*From Nesa.*Open People orders/s);
  expect(news.clicks).toHaveLength(2);
  for (const click of news.clicks) {
    click();
    expect(jump).toHaveBeenLastCalledWith({ tab: "orders", at: null, section: "orders-people" });
  }
  expect(jump).toHaveBeenCalledTimes(3);
  expect(onChanged).not.toHaveBeenCalled();
  expect(draft.fields.form).toMatchObject(fields);
  expect(draft.other).toEqual([welcome("samuha")]);
  expect(seal()).toBe(before);
});

test("closed, delayed, sleeping and retained reports never stand in for a current notice", () => {
  const { inbox, top } = table(orders({
    inbox: [{ ...notice, turn: 2 }, { ...notice, turn: 4 }, { ...notice, lag: 1 },
      { ...notice, title: "People abroad" }, { ...notice, kind: "Resolution" }],
    whileAsleep: [{ ...notice }],
    waiting: [{ kind: "News", index: 6, at: null, text: "Earlier letter", report: { ...notice } }],
  }));
  expect(top().html).not.toContain(reports);
  expect(inbox().html).not.toContain(form);
  expect(inbox(null).html).toContain("From the closed season.");
  expect(inbox(null).html).not.toContain(form);
});

test("no shortcut at first orders, without navigation, or for a hidden or finished decision", () => {
  expect(table(orders({ turn: 1, inbox: [{ ...notice, turn: 1 }] })).top().html).not.toContain(reports);
  const view = orders();
  const { state, draft, inbox } = table(view);
  expect(inbox({ ...view, power: "Egypt" }).html).not.toContain(form);
  expect(renderToStaticMarkup(createElement(InboxPanel, { state, power, view }))).not.toContain(form);
  expect(renderToStaticMarkup(createElement(OrdersPanel, { state, draft, onChanged() {} }))).not.toContain(reports);
  for (const hidden of [orders({ inbox: [] }), orders({ ended: true }), orders({ heldAt: "Egypt" })]) {
    const page = table(hidden);
    expect(page.top().html).not.toContain(reports);
    expect(page.inbox().html).not.toContain(form);
  }
});

test("the tablet hint keeps the location and gives a conditional shortcut", () => {
  const a = newAudienceView({ turn: 3, host: power, from: "Egypt", proposal: newTabletView() });
  const html = renderToStaticMarkup(createElement(AudiencePanel, {
    a, court: orders(), draft: new AudienceDraft(a.turn), structured: false, onAnswer() {},
  }));
  expect(html).toMatch(/tablets and seals near the bottom of Your orders.*Your archive.*top.*if shown/);
  expect(html.split("Your archive")).toHaveLength(2);
});
