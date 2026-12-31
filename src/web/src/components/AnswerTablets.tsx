import { asSeenBy, renderClauses, type AudienceView, type Clause, type ClauseKind, type HostReply, type Power, type TabletProposal } from "@amarna/engine";
import { powerName } from "../ui/format.ts";
import { shown } from "../ui/names.ts";
import "../styles/answer-tablets.css";

// Only shorten terms with no variable fields. Keep amounts, conditions, places and dates in the king's own words.
const short: Partial<Record<ClauseKind, string>> = {
  wellWishes: "a greeting", peace: "peace", fugitives: "return of fugitives", alliance: "an alliance",
};

function wording(from: Power, to: Power, clauses: Clause[], text: string, tablet?: TabletProposal) {
  const words = renderClauses(clauses, from, to);
  const marks = [
    tablet?.allianceOath && "sworn alliance",
    tablet?.vassal && `${powerName(tablet.vassal)} as vassal`,
  ].filter(Boolean);
  const names = clauses.map(c => short[c.kind]);
  const concise = names.length && names.every(Boolean) ? names.join(" and ") : "";
  // Free wording and clauses may disagree in full press. Never infer a clause from the text.
  const prose = text.trim() !== "" && text !== words;
  const lines = (body: string) => [
    prose && `“${body}”`, words && (prose ? "Clauses: " : "") + shown(words), ...marks,
  ].filter(Boolean).join(" · ") || "Terms unknown.";
  const full = lines(text);
  const only = tablet && names.length === 1 && !marks.length ? " only" : "";
  const brief = concise && !prose ? [concise + only, ...marks].join(" · ")
    : prose && text.length > 120 ? lines(text.slice(0, 120) + "…") : full;
  return { brief, full };
}

/** The draft at Answer. Opening the wording changes neither the draft nor the decision on the original. */
export function AnswerTablets({ a, reply, incoming }: { a: AudienceView; reply: HostReply; incoming: string }) {
  return asSeenBy(a.host, () => {
    const { host, from, proposal } = a;
    const { clauses, speech, counter } = reply;
    const spoken = clauses.length || speech ? wording(host, from, clauses, speech) : null;
    const original = proposal && (proposal.unread
      ? { brief: "unread", full: "Unread." }
      : wording(from, host, proposal.clauses, proposal.text, proposal));
    const offered = counter && wording(host, from, counter.clauses, counter.text, counter);
    const sender = powerName(from);
    const decision = a.proposalSealed ? `You chose to seal ${sender}’s tablet earlier`
      : reply.sealProposal ? `Seal ${sender}’s whole tablet` : `No seal of yours on ${sender}’s tablet`;
    return (
      <details>
        <summary>
          <span className="wording">Full wording</span>{" "}
          <span>{spoken ? <><strong>Say</strong> {spoken.brief}</> : "No spoken reply."}</span>
          {original && <span><strong>{decision}</strong> · {original.brief}</span>}
          {a.sealCarried && <span>{offered ? <><strong>Offer {a.envoy.name} a tablet</strong> · {offered.brief}</> : "No tablet of your own this round."}</span>}
        </summary>
        <p>{spoken ? <><strong>Your words</strong> {spoken.full} {clauses.length > 0 && <small>Spoken clauses: {clauses.length}.</small>}</> : "No spoken reply."}</p>
        {original && <p><strong>{incoming}</strong> {original.full}</p>}
        {a.sealCarried && <p>{offered ? <><strong>You offer your tablet to {a.envoy.name}.</strong> {offered.full}</> : "No tablet of your own this round."}</p>}
      </details>
    );
  });
}
