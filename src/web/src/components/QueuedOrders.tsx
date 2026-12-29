import { unitOf } from "@amarna/engine";
import type { OrderDraft } from "../ui/order-draft.ts";
import { arrivalId, type Destination, type WaitingView } from "../ui/waiting.ts";

/** This season's draft only. Standing instructions and the council have their own controls. */
export function QueuedOrders({ ask, draft, jump }: {
  ask: WaitingView;
  draft: OrderDraft | null | undefined;
  jump: (to: Destination) => void;
}) {
  if (!draft || "court" in ask || ask.view.power !== draft.view.power || ask.view.turn !== draft.view.turn) return null;
  const units = draft.queuedUnits();
  const other = draft.other.length;
  const total = units.length + other;
  if (!total) return null;
  const label = `${total} queued ${other ? "" : "unit "}${total === 1 ? "order" : "orders"}`;
  const parts = units.length && other ? `${units.length} ${units.length === 1 ? "unit" : "units"} · ${other} other` : "";
  const show = () => {
    const section = other ? "orders-other" : arrivalId("Unit", draft.view.units.findIndex(u => u.province === unitOf(units[0])));
    jump({ tab: "orders", section, at: null });
  };
  return (
    <button onClick={show} aria-label={`Show ${label}${parts ? " · " + parts : ""}`}>
      {label}{parts && <small>{parts}</small>}
    </button>
  );
}
