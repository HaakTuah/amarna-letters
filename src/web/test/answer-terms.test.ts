// Structured replies name the term from the answering court's side, all the way from the controls to the engine.
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  ClauseKindValues, NewsKinds, ProposalKinds, RequestKinds, checkClauses, clause, newAudienceView, newHostReply,
  newSeatView, newTabletView, renderClause, type ClauseKind, type HostReply,
} from "@amarna/engine";
import { AudienceDraft } from "../src/ui/audience-draft.ts";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { ClauseEditor } from "../src/components/ClauseEditor.tsx";

const terms: Partial<Record<ClauseKind, string>> = {
  peace: "your offer of peace",
  noAttack: "your vow to keep troops off my land",
  alliance: "your offer of alliance",
  against: "your call to stand together",
  support: "your offer to support my move",
  tribute: "your offer of yearly tribute",
  cede: "your offer of land",
  passage: "your offer of troop passage",
  basing: "your offer to host my troops",
  tollFree: "your offer to waive tolls",
  fugitives: "your call to return runaways",
  protect: "your offer to protect my land",
  serve: "your offer to serve me",
  askGold: "your request for gold",
  askSupport: "your plea for my support",
  askWithdraw: "your call for my troops to leave",
  askCede: "your demand for land",
  askTribute: "your demand for yearly tribute",
  askHelp: "your plea for siege relief",
  askOath: "your call for an oath",
  askPassage: "your request for troop passage",
  askBasing: "your request to base troops here",
  askTollFree: "your plea for toll-free trade",
  askProtect: "your plea for my protection",
  askServe: "your demand that I serve you",
  gift: "your greeting-gift of gold",
};

const counters: Partial<Record<ClauseKind, string>> = {
  gift: "I propose instead that you send me 60 shekels of gold as a greeting-gift.",
  askGold: "I propose instead that I send you 60 shekels of gold.",
  tribute: "I propose instead that you send me 60 shekels of gold each year as tribute.",
  askTribute: "I propose instead that I send you 60 shekels of gold each year as tribute.",
  cede: "I propose instead that you give me the land of Gubla.",
  askCede: "I propose instead that I give you the land of Gubla.",
  support: "I propose instead that your troops support my move from Gubla into Biruta in the third season of year 2.",
  askSupport: "I propose instead that my troops support your move from Gubla into Biruta in the third season of year 2.",
};

const subjects: ClauseKind[] = [...ProposalKinds, ...RequestKinds, "gift"];
const incoming = [clause("tribute", { amount: 20 }), clause("askProtect")];
const a = newAudienceView({ from: "Ugarit", host: "Egypt", turn: 4, clauses: incoming, proposal: newTabletView(), sealCarried: true });
const court = newSeatView({ power: a.host });
const actions = ["accept", "refuse", "counter"] as const;

interface Control {
  title?: string;
  children?: ReactNode;
  value?: string;
  onChange: (event: { target: { value: string } }) => void;
  onClick: () => void;
}

// Drive the controls on successive React server renders. Read only elements the component exposes.
function controls(tree: ReactNode, tag: string): Control[] {
  const found: Control[] = [];
  Children.forEach(tree, (child) => {
    if (!isValidElement<Control>(child)) return;
    if (child.type === tag) found.push(child.props);
    else found.push(...controls(child.props.children, tag));
  });
  return found;
}

function answer(kind: typeof actions[number], answers: ClauseKind, structured: boolean) {
  const amount = kind === "counter" && ["tribute", "askTribute", "gift", "askGold"].includes(answers) ? 60 : null;
  const move = kind === "counter" && ["support", "askSupport"].includes(answers);
  const province = move || (kind === "counter" && ["cede", "askCede"].includes(answers)) ? "byblos" : null;
  const expected = clause(kind, { answers, amount, province, to: move ? "beirut" : null, turn: move ? 6 : null });
  let reply: HostReply | undefined;
  const draft = new AudienceDraft(a.turn);
  let step = 0;
  function Respond() {
    const panel = AudiencePanel({ a, court, draft, structured, onAnswer: (r) => { reply = r; } });
    const section = controls(panel, "div").find((div) => Children.toArray(div.children).some((child) => isValidElement(child) && child.type === ClauseEditor))!;
    const editor = Children.toArray(section.children).find((child) => isValidElement(child) && child.type === ClauseEditor);
    if (!isValidElement<Parameters<typeof ClauseEditor>[0]>(editor)) throw new Error("Missing reply controls");
    const tree = ClauseEditor(editor.props);
    const [pick, target, from, into] = controls(tree, "select");
    const change = (control: Control, value: string) => control.onChange({ target: { value } });
    switch (step++) {
      case 0:
        change(pick, kind);
        if (!structured) change(controls(panel, "textarea")[0], "My own words.");
        break;
      case 1: {
        expect(target.title).toBe("What it answers");
        const options = controls(target.children, "option");
        expect(options.map((x) => x.value)).toEqual(subjects);
        expect(options.map((x) => x.children)).toEqual(subjects.map((x) => terms[x]));
        change(target, answers);
        if (amount !== null) change(controls(tree, "input")[1], String(amount));
        if (province !== null) change(from, province);
        if (!move) step++;
        break;
      }
      case 2:
        expect(controls(into.children, "option").map((o) => o.value)).toContain("beirut");
        change(into, "beirut");
        break;
      case 3:
        controls(tree, "button").find((b) => b.children === "Add clause")!.onClick();
        break;
      case 4:
        controls(panel, "button").find((b) => b.children === "Answer")!.onClick();
        break;
    }
    return tree;
  }
  const html = renderToStaticMarkup(createElement(Respond));
  expect(reply).toEqual(newHostReply({ end: true, clauses: [expected], speech: structured ? "" : "My own words." }));
  const checked = checkClauses(reply!.clauses, a.host, a.from, a.turn);
  expect(checked).toEqual({ kept: [expected], dropped: [] });
  const text = kind === "counter" ? counters[answers] ?? `Let us speak again of ${terms[answers]}.` : `I ${kind} ${terms[answers]}.`;
  expect(html).toContain(text);
  expect(renderClause(checked.kept[0], a.host, a.from)).toBe(text);
}

test.each(actions)("%s offers precisely the legal targets and sends the chosen term", (kind) => {
  expect(Object.keys(terms)).toEqual(subjects);
  for (const answers of subjects) answer(kind, answers, true);
  for (const answers of ClauseKindValues.filter((k) => !subjects.includes(k))) {
    const result = checkClauses([clause(kind, { answers, amount: 60 })], a.host, a.from, a.turn);
    expect(result.kept).toEqual([]);
  }
});

test("Full press keeps the speaker's words and leaves signing and separate proposals alone", () => {
  answer("accept", "askProtect", false);
  answer("refuse", "gift", false);
  answer("counter", "askTribute", false);
});

test("The news-only picker still offers just news", () => {
  const html = renderToStaticMarkup(createElement(ClauseEditor, { clauses: [], onChange: () => {}, from: a.host, to: a.from, turn: 4, only: NewsKinds }));
  const picker = html.split("</select>")[0];
  expect([...picker.matchAll(/<option[^>]*value="([^"]+)"/g)].map((m) => m[1])).toEqual(NewsKinds);
  expect(html).not.toContain("What it answers");
});
