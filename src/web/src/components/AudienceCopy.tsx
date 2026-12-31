import { asSeenBy, renderClauses, type AudienceView, type Power, type SeatView, type TabletView } from "@amarna/engine";
import { powerName } from "../ui/format.ts";

function names(t: TabletView, court: Power) {
  return t.seals.includes(court) || t.proposedBy === court || t.partner === court;
}

// Only paraphrase the opening form when the words the host can read agree with every clause.
function tributeOnCopy(t: TabletView) {
  if (t.source !== "sealed before the age began" || t.sealedTurn !== 0 || t.unread || t.authResult !== null) return null;
  if (t.byHand !== null || t.repudiatedTurn !== null || t.allianceOath || t.vassal !== t.proposedBy) return null;
  if (t.seals.length !== 2 || t.seals[0] !== t.proposedBy || t.seals[1] !== t.partner) return null;
  if (t.clauses.map(c => c.kind).join() !== "tribute,serve,askProtect") return null;
  const amount = t.clauses[0].amount;
  if (amount === null || amount <= 0 || t.text !== renderClauses(t.clauses, t.seals[0], t.seals[1])) return null;
  return amount;
}

export function AudienceCopy({ a, court }: { a: AudienceView; court: SeatView }) {
  if (court.power !== a.host || court.turn !== a.turn || a.host === a.from) return null;
  // A second copy could change the reading. Never choose between them for the player.
  const copies = court.tablets.filter(t => names(t, a.host) && names(t, a.from));
  if (copies.length !== 1) return null;
  const t = copies[0];
  const tribute = tributeOnCopy(t);
  if (tribute === null) return null;
  const [writer, reader] = asSeenBy(a.host, () => t.seals.map(powerName));
  return (
    <details className="item" style={{ overflowWrap: "anywhere" }}>
      <summary style={{ cursor: "pointer" }}>
        <strong>Your earlier copy</strong> · turn {t.sealedTurn}<br />
        Seals of {writer} and {reader}. {writer} promised {reader} {tribute} shekels of gold a year in tribute and military service, and asked for protection.
      </summary>
      <p>{writer} to {reader}, before the age began</p>
      <div className="speech">“{t.text}”</div>
    </details>
  );
}
