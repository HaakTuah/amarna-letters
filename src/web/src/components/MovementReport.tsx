import { WorldMap, asSeenBy, namedFor, whose, type OrderOutcome, type SeatView, type UnitView } from "@amarna/engine";
import type { SceneMove } from "../map/scene.ts";
import { cap } from "../ui/format.ts";
import { arrivalId, type Destination } from "../ui/waiting.ts";

type Row = SceneMove | UnitView;

/** Only a surviving unit with a current position can carry the link into orders. */
function route(view: SeatView, row: Row) {
  if (!("style" in row) && (row.power !== view.power || row.reported !== 0)) return;
  const matches = view.lastSeason.filter(o => o.power === row.power && o.unitKind === row.kind &&
    o.order === "move" && o.target !== null && ("style" in row
      ? o.province === row.from && o.target === row.to && o.succeeded === (row.style === "Attack")
      : !o.destroyed && (o.fellBack ?? (o.succeeded ? o.target : o.province)) === row.province));
  return matches.length === 1 ? matches[0] : undefined;
}

/** The frame lacks the terms of entry. Use the current court's record where it has them. */
export function seasonMove(row: SceneMove, view: SeatView): SceneMove {
  return row.style === "Attack" && route(view, row)?.guest ? { ...row, style: "Move" } : row;
}

/** Match the route heading in movement-news, never its explanation. Only an assault adds an account to a successful move. */
function covers(lines: string[], move: OrderOutcome, view: SeatView): boolean {
  const own = move.power === view.power;
  if (!move.target || (move.succeeded && move.guest) || (!own && (!move.succeeded || move.targetOwner !== view.power))) return false;
  if (view.far.includes(own ? move.province : move.target)) return false;
  const from = WorldMap.default.get(move.province).name;
  const to = WorldMap.default.get(move.target).name;
  const kind = move.unitKind.toLowerCase();
  const side = own ? "Your" : asSeenBy(null, () => whose(move.power));
  const unit = `${cap(side)} ${kind} in ${from}`;
  const verbs = move.unitKind === "Fleet" ? ["sailed"] : ["marched", "crossed by sea"];
  const routes = move.succeeded ? verbs.map(v => `${unit} ${v} to ${to}`) :
    [`${unit} did not reach ${to}`, `${unit} did not reach ${to} by sea`];
  const headings = routes.map(r => namedFor(view.power, r + (own ? ": " : ".")));
  if (own) return lines.some(l => headings.some(h => l.startsWith(h)));
  const city = namedFor(view.power, `Your walled city of ${to}: ${side} ${kind} `);
  return lines.some(l => l.startsWith(city)) && headings.some(h => lines.includes(h));
}

export function MovementReport({ view, row, jump }: {
  view: SeatView;
  row: Row;
  jump?: (to: Destination) => void;
}) {
  if (!jump) return null;
  const move = route(view, row);
  if (!move) return null;
  const reports = view.inbox.filter(i => i.turn === view.turn && i.lag === 0 &&
    i.kind === "Battle" && i.title === "Movements last season");
  if (reports.length !== 1 || !covers(reports[0].body.split("\n"), move, view)) return null;
  const index = view.inbox.indexOf(reports[0]);
  return (
    <button type="button" className="movement-report" onClick={event => {
      event.stopPropagation();
      jump({ tab: "inbox", at: null, section: arrivalId("News", index) });
    }}>Read last season’s movement report</button>
  );
}
