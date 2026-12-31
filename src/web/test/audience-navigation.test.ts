// The fixed audience controls return to the visitor or start with the first reply choice, never a submission.
import { newAudienceView, newCharacterView, newSeatView, newTabletView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";

const court = newSeatView({ power: "Hatti" });
const proposal = newTabletView({ text: "Peace and return of fugitives.", seals: ["Egypt"] });
const unused = () => { throw new Error("Navigation submitted a decision"); };

test.each([
  { proposal: null, sealCarried: false, proposalSealed: false },
  { proposal: null, sealCarried: true, proposalSealed: false },
  { proposal, sealCarried: false, proposalSealed: false },
  { proposal, sealCarried: true, proposalSealed: true },
])("Show the whole offer before a reply when one is present (case %#)", (terms) => {
  const view = newAudienceView({ ...terms, host: court.power, from: "Egypt", envoy: newCharacterView({ name: "Maya" }) });
  const draft = new AudienceDraft(view.turn);
  const props = { ask: { view, court }, inAudience: true, canSleep: true, jump: unused, submit: unused };
  const bar = renderToStaticMarkup(createElement(SealBar, props));
  const panel = renderToStaticMarkup(createElement(AudiencePanel, { a: view, court, draft, structured: true, onAnswer: unused }));
  const targets = Array.from(bar.matchAll(/aria-controls="([^"]+)"/g), ([, id]) => id);
  expect(targets).toHaveLength(2);
  const [words, reply] = targets;
  expect(bar).toMatch(/Envoy’s words · Maya.*\(N\).*Envoy’s words/);
  expect(bar).toContain(`${terms.proposal ? "Tablet and reply" : "Reply options"} · 1 answer due`);
  expect(bar).not.toMatch(/Return to audience|class="primary"|Seal and sleep/);
  for (const id of targets) expect(panel.split(`id="${id}"`)).toHaveLength(2);
  expect(panel).toContain(`<h3 id="${words}">An envoy of Egypt`);
  if (terms.proposal) {
    expect(panel).toContain(`<h4 id="${reply}">The tablet from Egypt`);
    expect(panel).toMatch(/Peace and return of fugitives.*whole tablet.*Your spoken answer/);
    expect(panel.includes("You chose to seal this whole tablet")).toBe(terms.proposalSealed);
  } else {
    expect(panel).toContain(`<h4 id="${reply}">Your spoken answer`);
  }
  expect(panel.includes("A tablet of your own")).toBe(terms.sealCarried);
});
