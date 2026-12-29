import { NewsKinds, WorldMap, authorityText, nameFrom, newHostReply, newTabletProposal, renderClause, type AudienceView, type Clause, type HostReply, type SeatView } from "@amarna/engine";
import { useState } from "react";
import { powerName, shekels, when } from "../ui/format.ts";
import { ClauseEditor } from "./ClauseEditor.tsx";
import { num } from "./orders/form.ts";


/** A foreign envoy stands before you. You hear the envoy, never the king who sent it. The form is new for every round (keyed by the caller). */
export function AudiencePanel({ a, court, structured, onAnswer }: { a: AudienceView; court: SeatView; structured: boolean; onAnswer: (r: HostReply) => void }) {
  const [speech, setSpeech] = useState("");
  // The answer in clauses (item 8), and in structured press what a bribed envoy is to tell his lord, as news.
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [bribeNews, setBribeNews] = useState<Clause[]>([]);
  const [bribeAsk, setBribeAsk] = useState("");
  const [bribe, setBribe] = useState(0);
  const [job, setJob] = useState(0);
  const [goldBack, setGoldBack] = useState(0);
  const [goldPurity, setGoldPurity] = useState(100);
  const [seal, setSeal] = useState(false);
  const [detain, setDetain] = useState(false);
  const [end, setEnd] = useState(true);
  // A tablet of our own for an envoy that carries his king's seal (item 9).
  const [counter, setCounter] = useState<Clause[]>([]);
  const sender = powerName(a.from);
  const sealProposal = a.proposal !== null && !a.proposalSealed && seal;
  const offer = a.sealCarried && counter.length > 0;
  const hasTablets = a.proposal !== null || a.sealCarried;
  const incoming = a.proposalSealed
    ? `You chose to seal ${sender}’s tablet earlier.`
    : sealProposal
      ? `You choose to seal ${sender}’s whole tablet.`
      : `No seal of yours on ${sender}’s tablet this round.`;

  const answer = (): void =>
    onAnswer(
      newHostReply({
        speech: structured ? "" : speech.trim(),
        clauses,
        bribe: Math.max(0, bribe),
        bribeAsk: structured ? "" : bribeAsk.trim(),
        bribeClauses: structured ? bribeNews : [],
        jobOffer: Math.max(0, job),
        sealProposal,
        detain,
        goldBack: Math.max(0, goldBack),
        goldBackPurity: Math.min(Math.max(goldPurity, 10), 100),
        end: end || detain,
        counter: offer ? newTabletProposal({ clauses: [...counter] }) : null,
      }),
    );

  return (
    <>
      <h3>An envoy of {sender} before your throne</h3>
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

      <h4 style={{ marginTop: ".7rem" }}>{a.envoy.name} says</h4>
      <div className="speech">{a.spoken}</div>
      {a.clauses.length > 0 && (
        <div className="notice">
          <small className="muted">The clauses {a.envoy.name} recited:</small>
          <ul>
            {a.clauses.map((c, i) => (
              <li key={i}>{renderClause(c, a.from, a.host)}</li>
            ))}
          </ul>
        </div>
      )}
      {a.soFar.map((x, i) => (
        <div key={i}>
          <p style={{ marginTop: ".5rem" }}>
            <small className="muted">You said:</small> {x.host}
          </p>
          <div className="speech"><small>{a.envoy.name} replied:</small> {x.envoy}</div>
        </div>
      ))}

      {a.goldWeighed > 0 && !a.inventory && (
        <p className="notice">The gold came with no inventory: nobody can say what was sent. Your weighers find {shekels(a.goldWeighed)}.</p>
      )}
      {a.goldStated > 0 && a.inventory && (
        <p className="notice">
          The tablet's inventory lists {shekels(a.goldStated)} of gold. Your weighers find {shekels(a.goldWeighed)}
          {a.goldWeighed < a.goldStated ? ": less than promised." : "."} Its purity you will only know if you pay for an assay.
        </p>
      )}
      {a.proposal !== null && (
        <>
          <h4>The tablet from {sender}</h4>
          <div className="tablet">{a.proposal.text}</div>
          <small>
            Already sealed by {a.proposal.seals.map(powerName).join(", ")}
            {a.proposal.allianceOath ? " · a sworn alliance" : ""}
            {a.proposal.vassal ? ` · a vassal treaty: ${powerName(a.proposal.vassal)} the vassal` : ""}.
          </small>
          <div className="notice">
            {a.proposalSealed ? (
              <strong>You chose to seal this whole tablet in an earlier round.</strong>
            ) : (
              <label style={{ minHeight: "44px" }}>
                <input type="checkbox" checked={sealProposal} onChange={(e) => setSeal(e.target.checked)} /> Seal {sender}’s whole tablet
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
        <h4>Your spoken answer</h4>
        {!structured && (
          <textarea maxLength={1500} value={speech} onChange={(e) => setSpeech(e.target.value)} placeholder="Speak to the envoy; they will carry it home (in their own words)." />
        )}
        <div>
          {structured ? "Choose a reply" : "For kings who read only clauses, choose a reply"}, then press <strong>Add clause</strong> to include it.
          {" "}Spoken words alone seal nothing.
        </div>
        <ClauseEditor clauses={clauses} onChange={setClauses} from={a.host} to={a.from} turn={a.turn} />
        {a.sealCarried && (
          <div className="section">
            <h4>A tablet of your own (optional)</h4>
            Add clauses here to offer a separate tablet. {a.envoy.name} decides whether to seal it for {sender}.
            <ClauseEditor clauses={counter} onChange={setCounter} from={a.host} to={a.from} turn={a.turn} />
          </div>
        )}
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            Gift to the envoy <input type="number" min="0" value={bribe} onChange={(e) => setBribe(num(e.target.value))} /> shekels
          </label>
          {!structured && <input value={bribeAsk} onChange={(e) => setBribeAsk(e.target.value)} placeholder="…in return for" style={{ flex: 1 }} />}
        </div>
        {structured && bribe > 0 && (
          <>
            <small className="muted">In return for the gift, news the envoy is to tell his lord as what he saw:</small>
            <ClauseEditor clauses={bribeNews} onChange={setBribeNews} from={a.host} to={a.from} turn={a.turn} only={NewsKinds} />
          </>
        )}
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            Offer them service at <input type="number" min="0" value={job} onChange={(e) => setJob(num(e.target.value))} /> shekels a season
          </label>
          <label>
            Send gold back <input type="number" min="0" value={goldBack} onChange={(e) => setGoldBack(num(e.target.value))} /> shekels
          </label>
          <label>
            of purity <input type="number" min="10" max="100" value={goldPurity} onChange={(e) => setGoldPurity(num(e.target.value))} /> %
          </label>
        </div>
        <div className="row" style={{ marginTop: ".4rem" }}>
          <label>
            <input type="checkbox" checked={detain} onChange={(e) => setDetain(e.target.checked)} /> Detain the envoy
          </label>
          {a.round < a.maxRounds && (
            <label>
              <input type="checkbox" checked={end} onChange={(e) => setEnd(e.target.checked)} /> End the audience after this
            </label>
          )}
        </div>
        <p className="muted">
          <small>Treasury: {shekels(court.gold)}. Gifts and gold sent back are paid at once; service the envoy accepts is paid three seasons ahead at once, as far as the treasury goes.</small>
        </p>
        {hasTablets && (
          <div className="notice" role="status" id="answer-tablets">
            {structured && <div>{clauses.length ? `Spoken clauses: ${clauses.length}.` : "No spoken reply."}</div>}
            {a.proposal !== null && <div>{incoming}</div>}
            {a.sealCarried && <div>{offer ? `You offer your tablet to ${a.envoy.name}.` : "No tablet of your own this round."}</div>}
          </div>
        )}
        <button className="primary" aria-describedby={hasTablets ? "answer-tablets" : undefined} onClick={answer}>
          Answer
        </button>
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
