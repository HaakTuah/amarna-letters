import { clauseTag, inboxOf, ledger, missingNews, waitingNews, type SeatView, type GameState, type InboxKind, type Power } from "@amarna/engine";
import { arrivalId, peopleNotices, type Destination } from "../ui/waiting.ts";
import { useState } from "react";
import { dated, powerName, shekels, whenCap } from "../ui/format.ts";
import { assaultResult } from "./MovementReport.tsx";

const order = (k: InboxKind): number =>
  ({ Catastrophe: 0, EnvoyReport: 1, Audience: 2, SpyReport: 3, Rumor: 4, Battle: 5, Rejected: 6, Notice: 9 })[k as string] ?? 7;

const kindName = (k: InboxKind): string =>
  k === "EnvoyReport" ? "envoy report" : k === "SpyReport" ? "spy" : k === "CheckResult" ? "inquiry" : k === "Rejected" ? "rejected" : k === "Notice" ? "" : k.toLowerCase();

/** An item's kind as a pill, unless its title already says it ("Battle", a plain notice). */
const pill = (title: string, k: InboxKind): string => {
  const n = kindName(k);
  return n === "" || title.toLowerCase().startsWith(n) ? "" : n;
};

/** What has reached a court, the newest season first. */
export function InboxPanel({ state, power, view = null, jump }: {
  state: GameState;
  power: Power;
  view?: SeatView | null;
  jump?: (to: Destination) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  // The page's last closed season can lack today's reports and include future deliveries.
  // Keep the request's own objects so each report has the same index here and at its link.
  const fresh = view ? waitingNews(view) : [];
  const people = jump && view?.power === power ? peopleNotices(view) : [];
  const result = view?.power === power ? assaultResult(view) : undefined;
  const past = inboxOf(state, power).filter(i => view === null ? i.turn <= state.turn : i.turn < view.turn);
  const older = view ? missingNews(past, fresh.slice(view.inbox.length)) : past;
  const items = [...fresh, ...older];
  const turns = [...new Set(items.map((i) => i.turn))].sort((a, b) => b - a);
  const shown = showAll ? turns : turns.filter((turn, i) => !i || fresh.some(x => x.turn === turn));
  const t = state.treasuries.get(power);
  const lots = view?.unassayedGold.length ?? t.lots.length;
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: ".5rem" }}>
        <h3 style={{ margin: 0 }}>{powerName(power)}'s court</h3>
        <label>
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Earlier seasons
        </label>
      </div>
      <p className="muted">
        Treasury (by your ledger): {shekels(view?.gold ?? ledger(t))}
        {lots > 0 ? `, including ${lots} unassayed shipment${lots === 1 ? "" : "s"}` : ""}.
      </p>
      {items.length === 0 && <p className="muted">Nothing has arrived yet.</p>}
      {shown.map((turn) => (
        <div key={turn}>
          <h4 className="muted" style={{ margin: ".8rem 0 .3rem" }}>
            {whenCap(turn, power)}
          </h4>
          {items
            .filter((i) => i.turn === turn)
            .sort((a, b) => order(a.kind) - order(b.kind))
            .map((item, i) => (
              <div className="item" key={i} id={fresh.includes(item) ? arrivalId("News", fresh.indexOf(item)) : undefined}>
                <h4>
                  {item.title} {pill(item.title, item.kind) !== "" && <span className="pill">{pill(item.title, item.kind)}</span>}
                </h4>
                {result?.report === item && <strong>{result.text}</strong>}
                <div className="body">{dated(item.body, power)}</div>
                {item.clauses.length > 0 && <small className="muted">The answer in clauses, as reported: {item.clauses.map(clauseTag).join("; ")}.</small>}
                {jump && people.includes(item) && (
                  <button type="button" className="movement-report" onClick={() =>
                    jump({ tab: "orders", at: null, section: "orders-people" })}>
                    Open People orders
                  </button>
                )}
              </div>
            ))}
        </div>
      ))}
    </>
  );
}
