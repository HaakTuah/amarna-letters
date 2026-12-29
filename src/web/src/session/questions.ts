/** A decision outlives its editor. Keep it only while the same seat is continuously asked, including updates between
 * redraws. The worker's request number guards delivery. The page's key also changes on withdrawal or reset, so even
 * an identical reissue gets a fresh form. A null draft means the answer is on its way to the worker. */
import {
  AudienceViewSchema, SeatViewSchema, deserialize, type AudienceView, type Power, type SeatView,
} from "@amarna/engine";
import { AudienceDraft } from "../ui/audience-draft.ts";
import { OrderDraft } from "../ui/order-draft.ts";
import type { Pending } from "./protocol.ts";

interface Orders {
  key: number;
  request: number;
  view: SeatView;
  draft: OrderDraft | null;
}

interface Audience {
  key: number;
  request: number;
  view: AudienceView;
  court: SeatView;
  draft: AudienceDraft | null;
}

export interface HumanAsk {
  power: Power;
  orders: Orders | null;
  audience: Audience | null;
}

function orders(p: Pending, old: Orders | null, nextKey: () => number): Orders | null {
  if (p.orders === null || p.ordersId === null) return null;
  const view = deserialize<SeatView>(SeatViewSchema, p.orders);
  if (view.power !== p.power) return null;
  if (old?.request === p.ordersId && old.view.turn === view.turn) return old;
  return { key: nextKey(), request: p.ordersId, view, draft: new OrderDraft(view) };
}

function audience(p: Pending, old: Audience | null, nextKey: () => number): Audience | null {
  if (p.audience === null || p.answerId === null) return null;
  const view = deserialize<AudienceView>(AudienceViewSchema, p.audience.view);
  const court = deserialize<SeatView>(SeatViewSchema, p.audience.court);
  if (view.host !== p.power || court.power !== p.power) return null;
  if (old?.request === p.answerId && old.view.audienceId === view.audienceId && old.view.round === view.round && old.view.turn === view.turn) return old;
  return { key: nextKey(), request: p.answerId, view, court, draft: new AudienceDraft(view.turn) };
}

export function questions(pending: Pending[], previous: HumanAsk[], nextKey: () => number): HumanAsk[] {
  return pending.map((p) => {
    const old = previous.find((q) => q.power === p.power);
    return { power: p.power, orders: orders(p, old?.orders ?? null, nextKey), audience: audience(p, old?.audience ?? null, nextKey) };
  });
}
