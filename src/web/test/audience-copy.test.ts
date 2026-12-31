// At an audience the host can consult the same earlier words as the leader request without agreeing to anything.
import {
  Views, clause, newAudienceView, newCharacterView, newGame, newHostReply, newTabletView, single,
  type AudienceView, type SeatView, type TabletView,
} from "@amarna/engine";
import { LlmLeaderSeat } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { smallWorld } from "../../engine/test/support.ts";
import { ModelRecorder, Quiet } from "../../game/test/sleep-support.ts";
import { AudiencePanel } from "../src/components/AudiencePanel.tsx";
import { AudienceDraft } from "../src/ui/audience-draft.ts";
import { nameSettings, setNames } from "../src/ui/names.ts";

const state = smallWorld(newGame(635), "Egypt", "Ugarit", "Qadesh");
const host = Views.for(state, "Egypt");
const copy = single(host.tablets, t => t.proposedBy === "Ugarit");
const visit = newAudienceView({
  turn: host.turn, host: host.power, from: "Ugarit", round: 1, maxRounds: 2,
  envoy: newCharacterView({ id: "c1", name: "Ilimilku" }),
  clauses: [clause("tribute", { amount: 31 })], inventory: true, goldStated: 31, goldWeighed: 17,
});

function panel(court: SeatView, a: AudienceView = visit) {
  const draft = new AudienceDraft(a.turn);
  const html = renderToStaticMarkup(createElement(AudiencePanel, {
    a, court, draft, structured: true, onAnswer: () => { throw new Error("No answer chosen"); },
  }));
  expect(draft.build(true, a)).toEqual(newHostReply({ end: true }));
  return html;
}

test("the leader and the human host see the same dated opening copy apart from speech, weight and proposal", async () => {
  const a = { ...visit, proposal: newTabletView({ seals: [visit.from], text: "Proposed peace." }) };
  const recorder = new ModelRecorder();
  const leader = new LlmLeaderSeat(host.power, recorder, "m", "medium", true, Quiet);
  await leader.hostAudience(a, host);
  expect(copy.name).toBe("the tablet sealed by Ugarit and Egypt, dated turn 0");
  for (const request of [single(recorder.specs), leader.courtCall([a], host)]) {
    expect(request.user).toContain(`${copy.name} [your copy ${copy.copyId}]: "${copy.text}"`);
  }
  const html = panel(host, a);
  expect(html).toMatch(/31 shekels of gold each year.*weighers find 17 shekels.*Your earlier copy.*turn 0/);
  expect(html).toMatch(/Seals of Ugarit and Egypt.*Ugarit promised Egypt 20 shekels of gold.*military service.*asked for protection.*<\/summary>/);
  expect(html).toContain(`“${copy.text}”`);
  expect(html).toMatch(/my troops will come when you call them.*Proposed peace.*Seal Ugarit’s whole tablet.*Your spoken answer/);
  expect(html).not.toContain(copy.copyId);
  expect(html).not.toContain("Kadesh");
});

test("only this visitor’s copy, with the writer and addressee in the player's names, on either side", () => {
  const settings = nameSettings();
  try {
    setNames({ realms: "known" });
    const next = panel(host, { ...visit, from: "Qadesh" });
    expect(next).toContain("Kadesh promised Egypt 15 shekels");
    expect(next).not.toContain("Ugarit");
    setNames({ realms: "period" });
    const city = Views.for(state, "Qadesh");
    const reverse = panel(city, { ...visit, host: city.power, from: host.power });
    expect(reverse).toMatch(/Seals of Qadesh and .*Qadesh promised .* 15 shekels/);
    expect(reverse).not.toContain("Kadesh");
  } finally {
    setNames(settings);
  }
});

test("no conclusion from a similar visitor, an ambiguous archive or a copy the court cannot quote safely", () => {
  const read = (...tablets: TabletView[]) => panel({ ...host, tablets });
  expect(read(copy)).toContain("Your earlier copy");
  expect(read()).not.toMatch(/Your earlier copy|no agreement/i);
  expect(panel(host, { ...visit, host: "Hatti" })).not.toContain("Your earlier copy");
  expect(panel(host, { ...visit, turn: host.turn + 1 })).not.toContain("Your earlier copy");
  expect(panel(host, { ...visit, from: "Hatti" })).not.toContain("Your earlier copy");
  const later = { ...copy, sealedTurn: 1, copyId: "other", text: "Different terms." };
  for (const pair of [[copy, later], [later, copy], [copy, copy]]) expect(read(...pair)).not.toContain("Your earlier copy");
  const unsafe: Partial<TabletView>[] = [
    { unread: true }, { sealedTurn: null }, { sealedTurn: 1 }, { repudiatedTurn: 1 }, { authResult: "false" },
    { source: "taken from another court" }, { seals: ["Ugarit"] }, { seals: ["Ugarit", "Egypt", "Hatti"] },
    { partner: "Hatti" }, { proposedBy: "Egypt" }, { byHand: "Someone" }, { text: "Other words." }, { clauses: [] },
  ];
  for (const change of unsafe) expect(read({ ...copy, ...change })).not.toContain("Your earlier copy");
});
