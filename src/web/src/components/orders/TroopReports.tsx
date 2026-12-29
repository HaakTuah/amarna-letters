import { asSeenBy, type SeatView, type UnitView } from "@amarna/engine";
import { dated, provinceName, when } from "../../ui/format.ts";
import { Emblem } from "../Emblem.tsx";

/** A dispatch names places as the court knew them then. It cannot identify a row in today's draft. */
export function DispatchReports({ view }: { view: SeatView }) {
  const notes = view.inbox.filter(i => i.turn === view.turn && i.kind === "Resolution" && i.title === "Orders on the road");
  if (!notes.length) return null;
  return (
    <div className="item">
      <h4>{notes[0].title} · Received turn {notes[0].turn}</h4>
      {notes.map((note, i) => (
        <div key={i} className="body">{asSeenBy(view.power, () => dated(note.body, view.power))}</div>
      ))}
      <div>Troops may have moved. An order arriving this season can block a new one.</div>
    </div>
  );
}

export function TroopLabel({ unit, holds, children }: { unit: UnitView; holds: boolean; children: React.ReactNode }) {
  return (
    <span className="unit-report">
      <Emblem power={unit.power} /> {unit.kind} {provinceName(unit.province)}
      {unit.men > 0 && <span className="muted"> · {unit.men} men</span>}
      <span className="muted"> · {unit.reported ? `last reported in ${when(unit.reported, unit.power)}` : "this season"}</span>
      {holds && <> · Seal sends Hold</>}
      {children}
      {unit.march !== null && unit.reported === 0 && (
        <span className="march">
          Still on the road · {unit.marchDays} {unit.marchDays === 1 ? "day" : "days"} left by this season’s estimate.
          Only another move to {provinceName(unit.march)} keeps progress. Hold loses it.
        </span>
      )}
    </span>
  );
}
