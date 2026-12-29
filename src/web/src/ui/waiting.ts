/** One destination for a report whether opened from the brief or from the seal. */
import { audienceWaits, whatWaits, type Power, type WaitLine } from "@amarna/engine";
import type { HumanAsk } from "../session/client.ts";

export interface Destination {
  tab: "orders" | "inbox" | "audience";
  section: string | null;
  at: string | null;
}

export function arrivalId(kind: WaitLine["kind"], index: number): string {
  return `waiting-${kind}-${index}`;
}

export function destination(line: WaitLine): Destination {
  const { kind, index, at } = line;
  const tab = kind === "News" ? "inbox" : kind === "Audience" ? "audience" : "orders";
  if (kind === "Unheard") return { tab, at, section: "orders-hire" };
  return { tab, at, section: kind === "Threat" ? "orders-troops" : arrivalId(kind, index) };
}

/** Only the live request of the seat in front. Switch seats explicitly at a shared table. */
export function atSeat(asks: HumanAsk[], viewer: Power | null, history: boolean) {
  const open = history ? [] : asks.filter(a => a.orders !== null || a.audience !== null);
  const mine = open.find(a => a.power === viewer);
  return {
    pendingOrders: mine?.orders ? mine : null,
    pendingAudience: mine?.audience ? mine : null,
    other: mine === undefined ? open[0]?.power ?? null : null,
  };
}

/** Both kinds of request have their own up-to-date inbox for the ruler. */
export function requestView(ask: HumanAsk | null) {
  return ask?.orders ?? ask?.audience?.court ?? null;
}

export function waitingRows(ask: HumanAsk): WaitLine[] {
  if (ask.audience) return audienceWaits(ask.audience.court, [ask.audience.view]);
  return ask.orders === null ? [] : whatWaits(ask.orders);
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
