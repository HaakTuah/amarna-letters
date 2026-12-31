// At Answer, peace alone must look different from peace with the return of fugitives.
import {
  clause, newAudienceView, newCharacterView, newSeatView, newTabletProposal, newTabletView, renderClauses,
  type AudienceView, type HostReply,
} from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";
import { nameSettings, setNames } from "../src/ui/names.ts";

const peace = clause("peace");
const clauses = [peace, clause("fugitives")];
const proposal = newTabletView({ clauses, text: renderClauses(clauses, "Egypt", "Hatti") });

function read(reply: Partial<HostReply>, view: Partial<AudienceView> = {}, structured = true) {
  const a = newAudienceView({ host: "Hatti", from: "Egypt", envoy: newCharacterView({ name: "Keliya" }), sealCarried: true, proposal, ...view });
  const draft = new AudienceDraft(a.turn);
  Object.assign(draft.reply, reply);
  const court = newSeatView({ power: a.host });
  const html = renderToStaticMarkup(createElement(AudiencePanel, { a, court, draft, structured, onAnswer: () => {} }));
  const full = html.split('id="answer-tablets"')[1].split(">Answer</button>")[0];
  return { full, brief: full.split("</summary>")[0].replace(/<[^>]+>/g, "") };
}

test("a greeting with either tablet leaves the incoming terms unsigned", () => {
  const offer = (terms: typeof clauses) => read({ clauses: [clause("wellWishes")], counter: newTabletProposal({ clauses: terms }) });
  const one = offer([peace]);
  const both = offer(clauses);
  expect(one.brief).not.toBe(both.brief);
  for (const { brief, full } of [one, both]) {
    expect(brief).toContain("Full wording Say a greeting");
    expect(brief).toMatch(/greeting.*No seal of yours on Egypt’s tablet.*peace and return of fugitives/i);
    expect(full).toContain(proposal.text);
    expect(full).toContain("May it be well with you");
  }
  expect(one.brief).toMatch(/Offer Keliya a tablet.*peace only/i);
  expect(both.brief).toMatch(/Offer Keliya a tablet.*peace and return of fugitives/i);
  expect(both.full.split(proposal.text)).toHaveLength(3);
});

test("each speaker keeps their own side of a promise, its price, places and date", () => {
  const settings = nameSettings();
  try {
    setNames({ places: "modern", realms: "period" });
    const news = clause("newsTaken", { power: "Hatti", province: "byblos" });
    const move = clause("support", { province: "byblos", to: "beirut", turn: 6 });
    const counter = newTabletProposal({ clauses: [news, move, clause("tribute", { amount: 12007 })] });
    const incoming = newTabletView({ clauses: [news, clause("askTribute", { amount: 12008 })] });
    const { brief } = read({ counter, sealProposal: true }, { from: "Arwad", proposal: incoming });
    expect(brief).toContain("Full wording No spoken reply.");
    expect(brief).toMatch(/No spoken reply.*Seal Arwada’s whole tablet.*You have taken Byblos.*12008 shekels/);
    expect(brief).toMatch(/Offer Keliya a tablet.*I have taken Byblos.*third season of year 2.*from Byblos into Beirut.*12007 shekels/);
  } finally {
    setNames(settings);
  }
});

test("an unread tablet and oral claims give no terms, even after an earlier choice", () => {
  const { brief, full } = read({ speech: "Unused words." }, {
    proposal: newTabletView({ ...proposal, unread: true }), proposalSealed: true, sealCarried: false,
    clauses, spoken: "I agreed.", secretLetter: "Private instructions.",
  });
  expect(brief).toMatch(/earlier.*unread/i);
  expect(full).not.toMatch(/peace|Unused words|I agreed|Private instructions|Offer Keliya/i);
});

test("a mark on the original and a fresh offer belong to different tablets", () => {
  const oath = newTabletView({ clauses: [peace], allianceOath: true, vassal: "Hatti" });
  const counter = newTabletProposal({ clauses: [clause("askGold", { amount: 17 })] });
  const { brief } = read({ counter }, { proposal: oath, proposalSealed: true });
  expect(brief).toMatch(/chose to seal Egypt’s tablet earlier.*peace · sworn alliance · Hatti as vassal.*Offer Keliya a tablet.*Send me 17 shekels/);
  const newOnly = read({ counter }, { proposal: null });
  expect(newOnly.brief).toContain("Send me 17 shekels");
  expect(newOnly.full).not.toContain("Egypt’s tablet");
  expect(read({}, { proposal: newTabletView() }).brief).toContain("Terms unknown.");
});

test("full press preserves independent prose and clauses without treating a quotation as a seal", () => {
  const text = "I decline. ".repeat(80) + "<peace>";
  const { full } = read({ speech: text, clauses: [clause("refuse", { answers: "peace" })] }, {
    proposal: newTabletView({ clauses: [peace], text: "No such promise." }),
  }, false);
  expect(full).toContain(text.replace("<peace>", "&lt;peace&gt;"));
  expect(full).toContain("I refuse your offer of peace.");
  expect(full).toContain("No such promise.");
  expect(full).toContain("Let there be peace");
  expect(full).not.toContain("peace only");
});
