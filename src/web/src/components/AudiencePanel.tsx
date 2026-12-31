import { NewsKinds, WorldMap, authorityText, nameFrom, newTabletProposal, renderClause, renderClauses, type AudienceView, type HostReply, type SeatView } from "@amarna/engine";
import { useState } from "react";
import type { AudienceDraft } from "../ui/audience-draft.ts";
import { useDraftEdit } from "./use-draft-edit.ts";
import { powerName, shekels, when } from "../ui/format.ts";
import { arrivalId } from "../ui/waiting.ts";
import { AnswerTablets } from "./AnswerTablets.tsx";
import { ClauseEditor } from "./ClauseEditor.tsx";
import { clamp, num } from "./orders/form.ts";
import { AudienceCopy } from "./AudienceCopy.tsx";

const amount = (text: string): number => Math.max(0, num(text));

const archiveHint = <small>When you next give orders, check the tablets and seals near the bottom of Your orders. Jump there with Your archive at the top if shown.</small>;

/** A foreign envoy stands before you. You hear the envoy, never the king who sent it. The form is new for every round (keyed by the caller). */
export function AudiencePanel({ a, court, draft, structured, onAnswer }: {
  a: AudienceView;
  court: SeatView;
  draft: AudienceDraft;
  structured: boolean;
  onAnswer: (r: HostReply) => void;
}) {
  const edit = useDraftEdit(draft.reply);
  const { speech, clauses, bribe, bribeAsk, bribeClauses, jobOffer, detain, goldBack, goldBackPurity } = draft.reply;
  // A leading digit may still become e.g. 50%. Keep it in the input until blur, and only the effective value in the draft.
  const [prefix, setPrefix] = useState<string | null>(null);
  const purity = (text: string): void => {
    const n = num(text);
    setPrefix(n >= 0 && n < 10 ? text : null);
    edit({ goldBackPurity: clamp(n, 10, 100) });
  };
  const sender = powerName(a.from);
  const { sealProposal, counter } = draft.tablets(a);
  const hasTablets = a.proposal !== null || a.sealCarried;
  const incoming = a.proposalSealed
    ? `You chose to seal ${sender}’s tablet earlier.`
    : sealProposal
      ? `You choose to seal ${sender}’s whole tablet.`
      : `No seal of yours on ${sender}’s tablet this round.`;

  const answer = (): void => onAnswer(draft.build(structured, a));

  return (
    <>
      <h3 id={arrivalId("Audience", 0)}>An envoy of {sender} before your throne</h3>
      <p className="muted">
        Round {a.round} of {a.maxRounds} · {nameFrom(a.envoy)} {a.envoy.knownFacts.length > 0 ? "· " + a.envoy.knownFacts.join(" ") : ""}
      </p>
      {a.heardThrough !== null && <p className="muted">Nobody else here speaks with {a.envoy.name}: {a.heardThrough} carries his words to you, and yours to him.</p>}
      {a.presented > 0 && <p className="muted">While nobody at your court understood him, he presented gifts weighing {a.presented} shekels, now in your treasury.</p>}
      {a.greeting.length > 0 ? (
        <div className="tablet">{a.greeting}</div>
      ) : (
        <div className="tablet">
          <em>The tablet bears no greeting at all.</em>
        </div>
      )}
      {a.greetingDeviations.length > 0 && (
        <p>
          <small>Departs from the custom: {a.greetingDeviations.join("; ")}.</small>
        </p>
      )}

      <h4 id="audience-words" style={{ marginTop: ".7rem" }}>{a.envoy.name} says</h4>
      <div className="speech">{a.spoken}</div>
      {a.clauses.length > 0 && (
        <div className="notice">
          <small id="audience-clauses" className="muted">The clauses {a.envoy.name} recited:</small>
          <ul>
            {a.clauses.map((c, i) => (
              <li key={i}>{renderClause(c, a.from, a.host)}</li>
            ))}
          </ul>
        </div>
      )}
      {a.soFar.map((x, i) => {
        // In structured press the host's words already contain the spoken clauses.
        const words = x.host.trim();
        const spoken = structured && words ? "" : renderClauses(x.clauses, a.host, a.from);
        return (
          <div key={i}>
            <p style={{ marginTop: ".5rem", whiteSpace: "pre-wrap" }}>
              <small>Round {i + 1} · </small>
              {words ? <><small>You said:</small> {x.host}</> : !spoken && <small>You were silent.</small>}
              {spoken && spoken !== words && <>{words && <br />}<small>Your spoken clauses:</small> {spoken}</>}
            </p>
            <div className="speech">
              {x.envoy.trim() ? <><small>{a.envoy.name} replied:</small> {x.envoy}</> : <small>{a.envoy.name} was silent.</small>}
            </div>
          </div>
        );
      })}
      {a.soFar.length > 0 && (
        <p>{archiveHint}</p>
      )}

      {a.goldWeighed > 0 && !a.inventory && (
        <p className="notice">The gold came with no inventory: nobody can say what was sent. Your weighers find {shekels(a.goldWeighed)}.</p>
      )}
      {a.goldStated > 0 && a.inventory && (
        <p className="notice">
          The tablet's inventory lists {shekels(a.goldStated)} of gold. Your weighers find {shekels(a.goldWeighed)}
          {a.goldWeighed < a.goldStated ? ": less than promised." : "."} Its purity you will only know if you pay for an assay.
        </p>
      )}
      <AudienceCopy a={a} court={court} />
      {a.proposal !== null && (
        <>
          <h4 id="audience-tablet">The tablet from {sender}</h4>
          <div className="tablet">{a.proposal.text}</div>
          <small>
            Already sealed by {a.proposal.seals.map(powerName).join(", ")}
            {a.proposal.allianceOath ? " · a sworn alliance" : ""}
            {a.proposal.vassal ? ` · a vassal treaty: ${powerName(a.proposal.vassal)} the vassal` : ""}.
            {a.soFar.length > 0 && !a.proposalSealed && " You did not choose to seal this tablet earlier."}
          </small>
          <div className="notice">
            {a.proposalSealed ? (
              <strong>You chose to seal this whole tablet in an earlier round.</strong>
            ) : (
              <label style={{ minHeight: "44px" }}>
                <input type="checkbox" checked={sealProposal} onChange={(e) => edit({ sealProposal: e.target.checked })} /> Seal {sender}’s whole tablet
              </label>
            )}
            <div>{!a.proposalSealed && "If checked, your choice to seal stands once you answer. "}Sealing takes place when the audience ends.</div>
          </div>
        </>
      )}
      {a.copiesShown.map((t) => (
        <div key={t.copyId}>
          <h4>Shown to you as evidence</h4>
          <div className="tablet">{t.text}</div>
          <small>
            Bearing the seals of {t.seals.map(powerName).join(", ")}
            {t.sealedTurn !== null ? `, dated ${when(t.sealedTurn, court.power)}` : ""}.
          </small>
        </div>
      ))}
      {a.sealCarried && (
        <p className="notice">
          {a.envoy.name} carries the seal of {sender}. His king may repudiate a tablet the envoy seals by claiming he exceeded his authority.
        </p>
      )}
      {a.credentials !== null && (
        <div className="notice">
          {a.envoy.name} shows his credentials. Mandate: “{a.shownMandate ?? ""}”. {authorityText(a.credentials, (x) => WorldMap.default.get(x).name)}
        </div>
      )}
      {a.secretMandate !== null && (
        <div className="notice">
          <strong>This envoy secretly serves you.</strong> Their real instructions: “{a.secretLetter}” Mandate:{" "}
          {a.secretMandate.length > 0 ? a.secretMandate : "none given"}.
        </div>
      )}
      {a.goldBackNamed > 0 && (
        <p className="notice">You have already named {shekels(a.goldBackNamed)} to send home with the envoy; a new amount replaces it, 0 keeps it.</p>
      )}
      {a.giftAccepted > 0 && (
        <p className="notice">
          {a.envoy.name} has already accepted your gift of {shekels(a.giftAccepted)}. An envoy takes one gift per audience: another gift would not be given.
        </p>
      )}

      <div className="section">
        <h4 id="audience-reply">Your spoken answer</h4>
        {!structured && (
          <textarea maxLength={1500} value={speech} onChange={(e) => edit({ speech: e.target.value })} placeholder="Speak to the envoy; they will carry it home (in their own words)." />
        )}
        <div>
          {structured ? "Choose a reply" : "For kings who read only clauses, choose a reply"}, then press <strong>Add clause</strong> to include it.
          {" "}Spoken words alone seal nothing.
        </div>
        <ClauseEditor draft={draft.answer} clauses={clauses} onChange={(clauses) => edit({ clauses })} from={a.host} to={a.from} turn={a.turn} />
        {a.sealCarried && (
          <div className="section">
            <h4>A tablet of your own (optional)</h4>
            Add clauses here to offer a separate tablet. {a.envoy.name} decides whether to seal it for {sender}.
            <ClauseEditor
              draft={draft.tablet}
              clauses={counter?.clauses ?? []}
              onChange={(clauses) => edit({ counter: clauses.length ? newTabletProposal({ clauses }) : null })}
              from={a.host}
              to={a.from}
              turn={a.turn}
            />
          </div>
        )}
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            Gift to the envoy <input type="number" min="0" value={bribe} onChange={(e) => edit({ bribe: amount(e.target.value) })} /> shekels
          </label>
          {!structured && <input value={bribeAsk} onChange={(e) => edit({ bribeAsk: e.target.value })} placeholder="…in return for" style={{ flex: 1 }} />}
        </div>
        {draft.asksForNews(structured) && (
          <>
            <small className="muted">In return for the gift, news the envoy is to tell his lord as what he saw:</small>
            <ClauseEditor draft={draft.news} clauses={bribeClauses} onChange={(bribeClauses) => edit({ bribeClauses })} from={a.host} to={a.from} turn={a.turn} only={NewsKinds} />
          </>
        )}
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            Offer them service at <input type="number" min="0" value={jobOffer} onChange={(e) => edit({ jobOffer: amount(e.target.value) })} /> shekels a season
          </label>
          <label>
            Send gold back <input type="number" min="0" value={goldBack} onChange={(e) => edit({ goldBack: amount(e.target.value) })} /> shekels
          </label>
          <label>
            of purity <input type="number" min="10" max="100" value={prefix ?? goldBackPurity} onChange={(e) => purity(e.target.value)} onBlur={() => setPrefix(null)} /> %
          </label>
        </div>
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            <input type="checkbox" checked={detain} onChange={(e) => edit({ detain: e.target.checked })} /> Detain the envoy
          </label>
          {a.round < a.maxRounds && (
            <label>
              <input type="checkbox" aria-describedby="audience-end" checked={draft.endsAudience} disabled={detain} onChange={(e) => edit({ end: e.target.checked })} /> End the audience after this
            </label>
          )}
        </div>
        <p id="audience-end">The audience is with this envoy only. Another envoy may follow.</p>
        <p className="muted">
          <small>Treasury: {shekels(court.gold)}. Gifts and gold sent back are paid at once; service the envoy accepts is paid three seasons ahead at once, as far as the treasury goes.</small>
        </p>
        <div className="answer-choice">
          {hasTablets && (
            <div className="notice" role="status" id="answer-tablets">
              {a.soFar.length === 0 && draft.endsAudience && archiveHint}
              <AnswerTablets a={a} reply={draft.build(structured, a)} incoming={incoming} />
            </div>
          )}
          <button className="primary" aria-describedby={hasTablets ? "audience-end answer-tablets" : "audience-end"} onClick={answer}>
            Answer
          </button>
        </div>
        {court.answers.length === 0 && (
          // A court with no standing answers meets every envoy in person, however routine (improvement audit 15).
          <p className="muted">
            <small>
              Envoys you need not see yourself, such as a vassal's tribute bearer, can be received by a standing answer: the next time you give orders,
              under Your orders, Standing answers. The game then does not stop for them.
            </small>
          </p>
        )}
      </div>
    </>
  );
}
