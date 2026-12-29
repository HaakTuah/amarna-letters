import { unitOf, type Order } from "@amarna/engine";
import type { HumanAsk } from "../session/client.ts";
import type { OrderDraft } from "../ui/order-draft.ts";
import { arrivalId, type Destination } from "../ui/waiting.ts";

// A cleared selector can leave a blank place in the submission. Support of a hold needs no destination.
function completeUnitOrder(order: Order): boolean {
  switch (order.type) {
    case "move": return !!order.to;
    case "support": return !!order.supported;
    case "convoy": return !!order.army && !!order.to;
    case "fold": return !!order.into;
    case "besiege":
    case "disband": return true;
    default: return false;
  }
}

/** This season's draft only. Standing instructions and the council have their own controls. */
export function QueuedOrders({ ask, draft, jump }: {
  ask: HumanAsk;
  draft: OrderDraft | null | undefined;
  jump: (to: Destination) => void;
}) {
  if (!draft || ask.power !== draft.view.power || ask.orders?.turn !== draft.view.turn) return null;
  const units = draft.build().orders.filter(completeUnitOrder);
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
