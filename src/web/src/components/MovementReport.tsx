import { WorldMap, asSeenBy, namedFor, whose, type OrderOutcome, type SeatView, type UnitView } from "@amarna/engine";
import type { SceneMove } from "../map/scene.ts";
import { cap, provinceName } from "../ui/format.ts";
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

function movementReport(view: SeatView) {
  const reports = view.inbox.filter(i => i.turn === view.turn && i.lag === 0 &&
    i.kind === "Battle" && i.title === "Movements last season");
  return reports.length === 1 ? reports[0] : undefined;
}

/** Match by route alone for the link. Keep the account after its heading for the reader. */
function accounts(lines: string[], move: OrderOutcome, view: SeatView): string[] {
  const own = move.power === view.power;
  if (!move.target || (move.succeeded && move.guest) || (!own && (!move.succeeded || move.targetOwner !== view.power))) return [];
  if (view.far.includes(own ? move.province : move.target)) return [];
  const from = WorldMap.default.get(move.province).name;
  const to = WorldMap.default.get(move.target).name;
  const kind = move.unitKind.toLowerCase();
  const side = own ? "Your" : asSeenBy(null, () => whose(move.power));
  const unit = `${cap(side)} ${kind} in ${from}`;
  const verbs = move.unitKind === "Fleet" ? ["sailed"] : ["marched", "crossed by sea"];
  const routes = move.succeeded ? verbs.map(v => `${unit} ${v} to ${to}`) :
    [`${unit} did not reach ${to}`, `${unit} did not reach ${to} by sea`];
  const headings = routes.map(r => namedFor(view.power, r + (own ? ": " : ".")));
  const account = (heading: string) => lines.filter(l => l.startsWith(heading)).map(l => l.slice(heading.length));
  if (own) return headings.flatMap(account);
  if (!lines.some(l => headings.includes(l))) return [];
  return account(namedFor(view.power, `Your walled city of ${to}: ${side} ${kind} `));
}

function armyLost(view: SeatView, lines: string[], at: string, city: string) {
  const defenders = view.lastSeason.filter(o => o.province === at && o.power === view.power);
  const army = lines.filter(l => l.startsWith(`Your army in ${city} `));
  return defenders.length === 1 && defenders[0].unitKind === "Army" && defenders[0].destroyed &&
    defenders[0].fellBack === null && army.length === 1 && army[0] === `Your army in ${city} was destroyed.`;
}

/** Only the two explicit failed-storm accounts in sieges.ts. Leave the arithmetic to the original. */
function wallsHeld(view: SeatView, lines: string[], move: OrderOutcome) {
  if (!move.target || !move.targetOwner || move.targetOwner === move.power || move.destroyed || move.fellBack !== null) return;
  if (!WorldMap.default.exists(move.target) || !WorldMap.default.exists(move.province)) return;
  const details = accounts(lines, move, view);
  if (details.length !== 1) return;
  const account = details[0];
  const city = WorldMap.default.get(move.target).name;
  const place = provinceName(move.target);
  if (move.power === view.power) {
    if (account.startsWith(`it got within the walls of ${city} but did not storm them (strength `) &&
      account.endsWith("): your army stands inside and takes nothing; besiege the city to wear it down.")) {
      return `Your army reached ${place}, but its walls held.`;
    }
    return;
  }
  const from = WorldMap.default.get(move.province).name;
  const assault = "got within the walls but did not storm them (its strength ";
  if (armyLost(view, lines, move.target, city) &&
    (account.startsWith(assault) || account.startsWith(`from ${from} ${assault}`)) &&
    account.endsWith(`): it stands inside, and ${city} stays yours unless a siege wears it down.`)) {
    return `You lost your army at ${place} but kept the city in that assault.`;
  }
}

export function assaultResult(view: SeatView) {
  const report = movementReport(view);
  if (!report || view.ended || view.heldAt !== null || view.turn < 2) return;
  const lines = report.body.split("\n");
  const arrivals = view.lastSeason.filter(o => o.order === "move" && o.succeeded);
  const entries = arrivals.filter(o => o.unitKind === "Army" &&
    arrivals.filter(a => a.target === o.target).length === 1 &&
    view.lastSeason.filter(a => a.province === o.province).length === 1);
  const results = entries.map(move => wallsHeld(view, lines, move)).filter(Boolean);
  if (results.length === 1) return { report, text: results[0] };
}

export function MovementReport({ view, row, jump }: {
  view: SeatView;
  row: Row;
  jump?: (to: Destination) => void;
}) {
  if (!jump) return null;
  const move = route(view, row);
  if (!move) return null;
  const report = movementReport(view);
  if (!report || !accounts(report.body.split("\n"), move, view).length) return null;
  const index = view.inbox.indexOf(report);
  return (
    <button type="button" className="movement-report" onClick={event => {
      event.stopPropagation();
      jump({ tab: "inbox", at: null, section: arrivalId("News", index) });
    }}>Read last season’s movement report</button>
  );
}
