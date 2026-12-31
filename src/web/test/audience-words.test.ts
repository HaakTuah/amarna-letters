// Envoy’s words goes straight to what was said, with the greeting as a fallback for a silent envoy.
import { clause, newAudienceView, newCharacterView, newSeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";
import { destination, waitingRows } from "../src/ui/waiting.ts";

const speech = /<h4 [^>]*id="([^"]+)"[^>]*>Maya says<\/h4><div class="speech">I bring peace\.<\/div>/;
const recital = /<small [^>]*id="([^"]+)"[^>]*>The clauses Maya recited:<\/small><ul><li>Let there be peace/;
const visitor = /<h3 id="([^"]+)">An envoy of Egypt/;
const peace = clause("peace");

test.each([
  { spoken: "I bring peace.", clauses: [], target: speech },
  { spoken: "I bring peace.", clauses: [peace], target: speech },
  { spoken: "", clauses: [peace], target: recital },
  { spoken: "  ", clauses: [peace], target: recital },
  { spoken: "  ", clauses: [], target: visitor },
])("Envoy’s words leads to the first available message (case %#)", ({ spoken, clauses, target }) => {
  const court = newSeatView({ power: "Hatti" });
  const envoy = newCharacterView({ name: "Maya" });
  const view = newAudienceView({ host: court.power, from: "Egypt", envoy, greeting: "All goes well.", spoken, clauses });
  const ask = { view, court };
  const draft = new AudienceDraft(view.turn);
  const unused = () => { throw new Error("Unexpected navigation or reply"); };
  const bar = renderToStaticMarkup(createElement(SealBar, { ask, inAudience: true, canSleep: false, jump: unused, submit: unused }));
  const panel = renderToStaticMarkup(createElement(AudiencePanel, { a: view, court, draft, structured: true, onAnswer: unused }));
  const arrival = destination(waitingRows(ask)[0]).section;
  expect(arrival).toBe("waiting-Audience-0");
  expect(panel.match(visitor)?.[1]).toBe(arrival);
  expect(panel).toMatch(/An envoy of Egypt.*All goes well\..*Maya says/);
  const words = bar.match(/aria-controls="([^"]+)"[^>]*>Envoy’s words<\/button>/)?.[1];
  expect(words).toBeTruthy();
  expect(panel.split(`id="${words}"`)).toHaveLength(2);
  expect(panel.match(target)?.[1]).toBe(words);
});
