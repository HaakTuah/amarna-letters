// Human audiences must distinguish the king's earlier seal choice, spoken assent and a separate tablet.
import {
  clause, newAudienceView, newAuthority, newCharacterView, newExchange, newHostReply, newSeatView, newTabletProposal,
  newTabletView, renderClauses, single, type AudienceView, type HostReply,
} from "@amarna/engine";
import { createElement, isValidElement, type ChangeEvent, type ComponentProps, type ElementType, type MouseEvent, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { ClauseEditor } from "../src/components/ClauseEditor.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";

function controls<T extends ElementType>(node: ReactNode, type: T): ComponentProps<T>[] {
  if (Array.isArray(node)) return node.flatMap((child) => controls(child, type));
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  const below = controls(node.props.children, type);
  return node.type === type ? [node.props as ComponentProps<T>, ...below] : below;
}

const click = (node: ReactNode, name: string) =>
  single(controls(node, "button"), (b) => b.children === name).onClick!({} as MouseEvent<HTMLButtonElement>);
const tick = (node: ReactNode, label: string, checked: boolean) => {
  const box = single(controls(node, "label"), (l) => renderToStaticMarkup(l.children).includes(label));
  single(controls(box.children, "input")).onChange!({ target: { checked } } as ChangeEvent<HTMLInputElement>);
};
const select = (node: ReactNode, value: string) =>
  controls(node, "select")[0].onChange!({ target: { value } } as ChangeEvent<HTMLSelectElement>);

const proposal = newTabletView({ text: "Peace and return of fugitives.", seals: ["Egypt"] });
const court = newSeatView({ power: "Hatti" });
type Edit = (panel: ReactNode, editors: ReactNode[]) => void;

// One fresh server render per round. Run the actual panel and editor handlers as render-phase updates,
// one edit per render. This exercises the state behind the controls without a DOM or a worker.
function answer(view: Partial<AudienceView>, edits: Edit[] = [], structured = true) {
  const a = newAudienceView({ from: "Egypt", host: court.power, envoy: newCharacterView({ name: "Keliya" }), round: 1, maxRounds: 2, proposal, ...view });
  const sent: HostReply[] = [];
  const draft = new AudienceDraft(a.turn);
  let step = 0;
  function Form() {
    const panel = AudiencePanel({ a, court, draft, structured, onAnswer: (r) => sent.push(r) });
    const editors = controls(panel, ClauseEditor).map((props) => ClauseEditor(props));
    expect(editors).toHaveLength(a.sealCarried ? 2 : 1);
    if (step < edits.length) edits[step++](panel, editors);
    else click(panel, "Answer");
    return panel;
  }
  const html = renderToStaticMarkup(createElement(Form));
  const summary = html.slice(html.indexOf('role="status"'), html.indexOf(">Answer</button>"));
  return { html, summary, reply: single(sent) };
}

test("ending an audience concerns this envoy alone, even on the last round", () => {
  const first = answer({ proposal: null });
  expect(first.html).toMatch(/aria-describedby="audience-end"[^>]*> End the audience after this/);
  for (const { html, reply } of [first, answer({ round: 2 })]) {
    expect(html).toMatch(/id="audience-end">[^<]*this envoy only\. Another envoy may follow\./);
    expect(reply.end).toBe(true);
  }
});

test("Only a host still deciding is asked to seal the original, beside its terms and before evidence", () => {
  const copiesShown = [newTabletView({ text: "Older agreement.", seals: ["Hatti", "Egypt"] })];
  const later = answer({ round: 2, proposalSealed: true, copiesShown });
  expect(later.html).not.toContain("Seal the tablet");
  expect(later.html.match(/type="checkbox"/g)).toHaveLength(1); // Detain alone
  expect(later.html).toContain("You chose to seal this whole tablet");
  expect(later.html).toContain("when the audience ends");
  expect(later.summary).toContain("You chose to seal Egypt’s tablet earlier.");
  expect(later.reply).toEqual(newHostReply({ end: true }));

  const open = answer({ round: 2, copiesShown });
  expect(open.html).toMatch(/Peace and return of fugitives\..*Seal Egypt’s whole tablet.*Older agreement\./);
  expect(open.html).toContain("If checked");
  expect(open.summary).toContain("No seal of yours on Egypt’s tablet");
  expect(open.reply).toEqual(later.reply);
  const signed = answer({ round: 2, copiesShown }, [(panel) => tick(panel, "Seal Egypt’s whole tablet", true)]);
  expect(signed.summary).toContain("You choose to seal Egypt’s whole tablet.");
  expect(signed.reply).toEqual(newHostReply({ end: true, sealProposal: true }));
});

test("Choosing a phrase alone says nothing. Adding spoken assent still seals nothing", () => {
  const choose: Edit = (_, [words]) => select(words, "accept");
  const picked = answer({ sealCarried: true }, [choose]);
  expect(picked.reply).toEqual(newHostReply({ end: true }));
  expect(picked.html).toContain("then press <strong>Add clause</strong>");
  expect(picked.summary).toContain("No spoken reply.");
  const spoken = answer({ sealCarried: true }, [choose, (_, [words]) => click(words, "Add clause")]);
  expect(spoken.reply).toEqual(newHostReply({ end: true, clauses: [clause("accept", { answers: "peace" })] }));
  expect(spoken.summary).toContain("Spoken clauses: 1.");
  expect(spoken.summary).toContain("No seal of yours on Egypt’s tablet");
  expect(spoken.summary).toContain("No tablet of your own");
});

test("A separate offer can accompany either decision on the original, even with different spoken terms", () => {
  for (const seal of [false, true]) {
    const { reply, summary } = answer({ sealCarried: true }, [
      (panel, [words, tablet]) => {
        tick(panel, "End the audience after this", false);
        if (seal) tick(panel, "Seal Egypt’s whole tablet", true);
        select(words, "refuse");
        select(tablet, "peace");
      },
      (_, [words, tablet]) => {
        click(words, "Add clause");
        click(tablet, "Add clause");
      },
    ]);
    expect(reply).toEqual(newHostReply({
      sealProposal: seal, clauses: [clause("refuse", { answers: "peace" })], counter: newTabletProposal({ clauses: [clause("peace")] }),
    }));
    expect(summary).toContain(seal ? "You choose to seal Egypt’s whole tablet." : "No seal of yours on Egypt’s tablet");
    expect(summary).toContain("You offer your tablet to Keliya.");
  }
});

test("The envoy's reported words and credentials cannot reopen his editor or decide the host's seal", () => {
  const { html, reply } = answer({
    round: 2, heardThrough: "Ammistamru", soFar: [newExchange({ envoy: "I seal it." })],
    credentials: newAuthority({ seal: true, show: true }), shownMandate: "Seek peace.",
    proposal: newTabletView({ text: "It waits for a reader.", unread: true, seals: ["Egypt"] }),
  });
  expect(html).toContain("Ammistamru carries his words");
  expect(html).toContain("Keliya replied");
  expect(html).toContain("Seek peace.");
  expect(html).toContain("It waits for a reader.");
  expect(html).toContain("Seal Egypt’s whole tablet");
  expect(html).not.toContain("A tablet of your own");
  expect(reply).toEqual(newHostReply({ end: true }));
});

test("No incoming tablet leaves only the available actions, including free speech and detention", () => {
  for (const sealCarried of [false, true]) {
    const { html, reply } = answer({ proposal: null, sealCarried }, [(panel) => {
      single(controls(panel, "textarea")).onChange!({ target: { value: " Peace. " } } as ChangeEvent<HTMLTextAreaElement>);
      tick(panel, "End the audience after this", false);
      tick(panel, "Detain the envoy", true);
    }], false);
    expect(html).not.toContain("Egypt’s tablet");
    expect(html).not.toContain("Seal Egypt");
    expect(reply).toEqual(newHostReply({ speech: "Peace.", end: true, detain: true }));
  }
});

test("The envoy can still consider a separate tablet after the host chose to seal the original", () => {
  const { summary, reply } = answer({ round: 2, proposalSealed: true, sealCarried: true }, [
    (_, [, tablet]) => select(tablet, "peace"),
    (_, [, tablet]) => click(tablet, "Add clause"),
  ]);
  expect(summary).toContain("You chose to seal Egypt’s tablet earlier.");
  expect(summary).toContain("You offer your tablet to Keliya.");
  expect(reply).toEqual(newHostReply({ end: true, counter: newTabletProposal({ clauses: [clause("peace")] }) }));
});

test("Unchecking the original and removing the last separate clause clears both decisions", () => {
  const { summary, reply } = answer({ sealCarried: true }, [
    (panel, [, tablet]) => {
      tick(panel, "Seal Egypt’s whole tablet", true);
      select(tablet, "peace");
    },
    (_, [, tablet]) => click(tablet, "Add clause"),
    (panel, [, tablet]) => {
      tick(panel, "Seal Egypt’s whole tablet", false);
      click(tablet, "×");
    },
  ]);
  expect(summary).toContain("No seal of yours on Egypt’s tablet");
  expect(summary).toContain("No tablet of your own");
  expect(reply).toEqual(newHostReply({ end: true }));
});

test("Unavailable tablet choices stay out of a reply even if the draft contains them", () => {
  const draft = new AudienceDraft(1);
  draft.reply.sealProposal = true;
  draft.reply.counter = newTabletProposal({ clauses: [clause("peace")] });
  const empty = newHostReply({ end: true });
  expect(draft.build(false, newAudienceView({ proposal: null }))).toEqual(empty);
  expect(draft.build(false, newAudienceView({ proposal, proposalSealed: true }))).toEqual(empty);
  draft.reply.counter = newTabletProposal({ clauses: [] });
  expect(draft.build(false, newAudienceView({ sealCarried: true }))).toEqual(empty);
});

test("An envoy’s claim after silence leaves the earlier choice clear, even while a new choice is pending", () => {
  for (const earlier of [false, true]) {
    const view = {
      round: 2, proposalSealed: earlier, soFar: [newExchange({ envoy: "I seal it." })],
      shownMandate: "Keep this private.",
    };
    const { html, reply } = answer(view);
    expect(html).toMatch(/Round 1.*You were silent\..*Keliya replied:.*I seal it\./);
    expect(html).not.toMatch(/You said:|Keep this private|You offered|Your tablet was sealed/);
    expect(html).toMatch(/I seal it\..*next give orders.*Your orders.*Your archive.*The tablet from Egypt/);
    expect(html.includes("You chose to seal this whole tablet")).toBe(earlier);
    expect(html.includes("You did not choose to seal this tablet earlier.")).toBe(!earlier);
    expect(reply).toEqual(newHostReply({ end: true }));
    if (!earlier) {
      const now = answer(view, [(panel) => tick(panel, "Seal Egypt’s whole tablet", true)]);
      expect(now.html).toContain("You did not choose to seal this tablet earlier.");
      expect(now.summary).toContain("You choose to seal Egypt’s whole tablet.");
      expect(now.reply).toEqual(newHostReply({ sealProposal: true, end: true }));
    }
  }
});

test("Free speech and added clauses survive each exchange once, even if only one was used", () => {
  const clauses = [clause("peace")];
  const words = renderClauses(clauses, court.power, "Egypt");
  for (const [host, added, structured] of [
    ["Speak plainly.", false, false], ["", true, false], ["Speak plainly.", true, false], [words, true, false], [words, true, true],
  ] as const) {
    const edits: Edit[] = [(panel, [editor]) => {
      if (!structured) single(controls(panel, "textarea")).onChange!({ target: { value: ` ${host} ` } } as ChangeEvent<HTMLTextAreaElement>);
      tick(panel, "End the audience after this", false);
      select(editor, "peace");
    }];
    if (added) edits.push((_, [editor]) => click(editor, "Add clause"));
    const first = answer({ proposal: null }, edits, structured);
    expect(first.reply).toEqual(newHostReply({ speech: structured ? "" : host, clauses: added ? clauses : [] }));
    const { html, reply } = answer({
      round: 3, maxRounds: 3, proposal: null,
      soFar: [newExchange({ host, clauses: first.reply.clauses }), newExchange({ host: "Your answer?", envoy: "  " })],
    }, [], structured);
    expect(html.split(words)).toHaveLength(added ? 2 : 1);
    expect(html.split("Speak plainly.")).toHaveLength(host === "Speak plainly." ? 2 : 1);
    expect(html).toMatch(/Round 1.*Keliya was silent\..*Round 2.*Your answer\?.*Keliya was silent\./);
    expect(html).not.toMatch(/You were silent|Keliya replied:|Egypt’s tablet/);
    expect(html.split("Your archive")).toHaveLength(2);
    expect(reply).toEqual(newHostReply({ end: true }));
  }
});

test("A silent separate offer is independent of the longer tablet and carries no spoken clauses", () => {
  for (const sealProposal of [false, true]) {
    const sent = answer({ sealCarried: true }, [
      (panel, [, tablet]) => {
        tick(panel, "End the audience after this", false);
        if (sealProposal) tick(panel, "Seal Egypt’s whole tablet", true);
        select(tablet, "peace");
      },
      (_, [, tablet]) => click(tablet, "Add clause"),
    ]);
    expect(sent.html).not.toContain("Your archive");
    expect(sent.summary).toContain("No spoken reply.");
    expect(sent.reply).toEqual(newHostReply({ sealProposal, counter: newTabletProposal({ clauses: [clause("peace")] }) }));
  }
});

test("The first answer points to the archive once before leaving a tablet choice", () => {
  const peace = newTabletProposal({ clauses: [clause("peace")] });
  const offer: Edit[] = [
    (_, [, tablet]) => select(tablet, "peace"),
    (_, [, tablet]) => click(tablet, "Add clause"),
  ];
  const greeting: Edit = (panel) => {
    single(controls(panel, "textarea")).onChange!({ target: { value: "Welcome." } } as ChangeEvent<HTMLTextAreaElement>);
  };
  const counter = answer({ sealCarried: true }, [greeting, ...offer], false);
  expect(counter.reply).toEqual(newHostReply({ speech: "Welcome.", counter: peace, end: true }));
  expect(counter.summary).toMatch(/No seal of yours on Egypt’s tablet.*You offer your tablet to Keliya\./);

  const separate = answer({ proposal: null, sealCarried: true }, offer);
  expect(separate.reply).toEqual(newHostReply({ counter: peace, end: true }));
  const signed = answer({}, [(panel) => tick(panel, "Seal Egypt’s whole tablet", true)]);
  expect(signed.reply).toEqual(newHostReply({ sealProposal: true, end: true }));
  const declined = answer({});
  expect(declined.reply).toEqual(newHostReply({ end: true }));
  for (const { html, summary } of [counter, separate, signed, declined, answer({ proposal: null, sealCarried: true })]) {
    expect(html.split("Your archive")).toHaveLength(2);
    expect(summary).toMatch(/next give orders.*tablets and seals.*bottom of Your orders.*Your archive/);
    expect(summary).toContain('aria-describedby="audience-end answer-tablets"');
  }
});

test("Speech and silence alone give no reason to look for a seal", () => {
  const view = { proposal: null, shownMandate: "Hidden.", copiesShown: [proposal] };
  for (const { html } of [answer(view), answer(view, [(_, [words]) => click(words, "Add clause")])]) {
    expect(html).not.toMatch(/Your archive|Hidden\.|answer-tablets/);
  }
});
