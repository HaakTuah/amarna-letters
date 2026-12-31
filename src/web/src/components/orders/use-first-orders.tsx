import { asSeenBy, type SeatView } from "@amarna/engine";
import { useLayoutEffect, useRef, useState } from "react";
import { powerName, provinceName, shekels, when } from "../../ui/format.ts";
import { Emblem } from "../Emblem.tsx";
import type { OrdersContext } from "./use-orders.ts";

type Section = "Council" | "Troops" | "Treasury" | "Envoys" | "Court";
const target = { minHeight: "max(44px, 2.75rem)", scrollMargin: ".35rem" };

function accounts(v: SeatView): string {
  const debt = [...v.debts].sort((a, b) => a.dueTurn - b.dueTurn)[0];
  if (debt) return `You owe ${shekels(debt.left)} on a tablet due by ${when(debt.dueTurn, v.power)}.`;
  if (v.upkeep) return `Your troops’ pay comes to ${shekels(v.upkeep)} a season.`;
  return `Your treasury holds ${shekels(v.gold)} by your ledger.`;
}

// Leave Tab at the first field. In a panel too short to show both, focus that field directly.
function arrive(back: HTMLButtonElement) {
  back.focus({ preventScroll: true });
  back.scrollIntoView({ block: "start" });
  const body = back.closest(".panelbody");
  const field = back.nextElementSibling?.querySelector<HTMLElement>(":is(input, select, button):enabled");
  if (body && field && field.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom) {
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: "end" });
    body.scrollTop += 4; // Leave room for the focus outline.
  }
}

/** One way back, beside the section just opened. Keep the forms mounted and the map where the player left it. */
export function useFirstOrders({ draft, state, v, me, ready, reserved, others }: OrdersContext, queued: boolean) {
  const [visit, setVisit] = useState<{ section: Section; from: HTMLButtonElement } | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (back.current) arrive(back.current);
  }, [visit]);
  const before = (section: Section) => visit?.section === section && (
    <button className="link" ref={back} style={target} onClick={() => {
      visit.from.focus({ preventScroll: true });
      visit.from.closest("nav")?.scrollIntoView({ block: "start" });
      setVisit(null);
    }}>Back to first orders</button>
  );
  if (v.turn !== 1 || !v.courtAt || v.heldAt !== null) return { before, heading: <h3>Orders for {when(v.turn, me)}</h3> };

  const go = (section: Section, label: string) => (
    <button style={{ ...target, flex: "1 1 0", whiteSpace: "normal", padding: ".15rem", lineHeight: 1.15 }}
      onClick={e => setVisit({ section, from: e.currentTarget })}>{label}</button>
  );
  const troops = draft.units.size > 0;
  const envoy = others.length > 0 && ready.some(person => !reserved.has(person.id));
  const heading = (
    <nav aria-label="First orders" style={{ overflowWrap: "anywhere", scrollMargin: ".35rem", lineHeight: 1.3 }}>
      <h3><Emblem power={me} /> {asSeenBy(me, () => powerName(me))}’s court at {provinceName(v.courtAt)}</h3>
      <div className="row">
        {go("Council", v.council ? "Consult council" : "Council settings")}
        {troops ? go("Troops", "Order troops") : go("Treasury", "Treasury")}
        {envoy ? go("Envoys", "Send an envoy") : go("Court", "Visit court")}
      </div>
      <p>
        {queued ? "Seal includes your queued orders." : troops ? "Seal now sends Hold to your troops." : "You can seal without giving orders."}
        {state.config.sleepingSeats && " You can sleep until needed or use Wake now."}
      </p>
      <p>{v.openAge ? "Build your realm’s wealth in an age without end." : "Build wealth. Top the scoreboard at age’s end."} {accounts(v)}</p>
    </nav>
  );
  const summary = <summary style={{ ...target, cursor: "pointer", alignContent: "center" }}>Accounts and travel times</summary>;
  return { heading, before, summary };
}
