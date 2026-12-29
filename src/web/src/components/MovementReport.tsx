import { WorldMap, type SeatView, type UnitView } from "@amarna/engine";
import type { SceneMove } from "../map/scene.ts";
import { arrivalId, type Destination } from "../ui/waiting.ts";

type Row = SceneMove | UnitView;

/** A move visible on the map can still be beyond the reach of this season's couriers. */
function failedRoute(view: SeatView, row: Row) {
  if (row.power !== view.power) return;
  return view.lastSeason.find(o => o.power === row.power && o.unitKind === row.kind &&
    o.order === "move" && !o.succeeded && o.target !== null && !view.far.includes(o.province) &&
    ("style" in row
      ? o.province === row.from && o.target === row.to
      : row.reported === 0 && !o.destroyed && (o.fellBack ?? o.province) === row.province));
}

/** The notice covers many moves. Require both places together, but never infer a reason from the words. */
export function MovementReport({ view, row, jump }: {
  view: SeatView;
  row: Row;
  jump?: (to: Destination) => void;
}) {
  if (!jump) return null;
  const move = failedRoute(view, row);
  if (!move?.target) return null;
  const from = WorldMap.default.get(move.province).name;
  const to = WorldMap.default.get(move.target).name;
  const index = view.inbox.findIndex(i => i.turn === view.turn && i.lag === 0 &&
    i.kind === "Battle" && i.title === "Movements last season" &&
    i.body.split("\n").some(line => line.includes(from) && line.includes(to)));
  if (index < 0) return null;
  return (
    <button type="button" className="movement-report" onClick={event => {
      event.stopPropagation();
      jump({ tab: "inbox", at: null, section: arrivalId("News", index) });
    }}>Read last season’s movement report</button>
  );
}
