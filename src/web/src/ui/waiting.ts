/** One destination for a report whether opened from the brief or from the seal. */
import { audienceWaits, whatWaits, type AudienceView, type SeatView, type WaitLine } from "@amarna/engine";

export interface Destination {
  tab: "orders" | "inbox" | "audience";
  section: string | null;
  at: string | null;
}

export function arrivalId(kind: WaitLine["kind"], index: number): string {
  return `waiting-${kind}-${index}`;
}

/** Only current notices, never an order's result or a report retained through sleep. */
export function peopleNotices(view: SeatView) {
  if (view.ended || view.heldAt !== null) return [];
  return view.inbox.filter(item => item.turn === view.turn && item.lag === 0 &&
    item.kind === "Notice" && item.title === "People");
}

export function destination(line: WaitLine): Destination {
  const { kind, index, at } = line;
  const tab = kind === "News" ? "inbox" : kind === "Audience" ? "audience" : "orders";
  if (kind === "Unheard") return { tab, at, section: "orders-hire" };
  return { tab, at, section: kind === "Threat" ? "orders-troops" : arrivalId(kind, index) };
}

/** Only the views from the current decision determine what waits. The draft has its own count. */
export type WaitingView = { view: SeatView } | { view: AudienceView; court: SeatView };

/** Both kinds of request have their own up-to-date inbox for the ruler. */
export function requestView(ask: WaitingView): SeatView;
export function requestView(ask: WaitingView | null): SeatView | null;
export function requestView(ask: WaitingView | null): SeatView | null {
  if (ask === null) return null;
  return "court" in ask ? ask.court : ask.view;
}

export function waitingRows(ask: WaitingView): WaitLine[] {
  return "court" in ask ? audienceWaits(ask.court, [ask.view]) : whatWaits(ask.view);
}

/** After React opens the tab, put the named row at the top and Tab at its first control. */
export function showDestination(section: string | null): void {
  requestAnimationFrame(() => {
    const body = document.querySelector<HTMLElement>(".panelbody");
    if (!body) return;
    const target = section === null ? null : document.getElementById(section);
    if (target === null) {
      body.scrollTop = 0;
      return;
    }
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", inline: "nearest" });
  });
}
