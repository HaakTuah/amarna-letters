/** What waits at the seal, from this ruler's successive views alone. Nothing here orders, wakes or binds a seat. */
import type { AudienceView } from "../model/exchanges.ts";
import { WorldMap } from "../model/map.ts";
import { unitOf } from "../model/order-reading.ts";
import { powerNameFor } from "../model/power.ts";
import type { InboxItem } from "../model/records.ts";
import type { SeatView, UnitView, WaitLine } from "../model/views.ts";
import { shortDate } from "./calendar.ts";

const name = (at: string): string => WorldMap.default.get(at).name;
function age(v: SeatView, turn: number): string {
  const n = v.turn - turn;
  return n === 0 ? "This season" : n === 1 ? "Last season" : `${n} seasons ago`;
}

/** A standing answer or a completed audience leaves no request. A human hears one envoy at a time. */
export function audienceWaits(v: SeatView, open: readonly AudienceView[]): WaitLine[] {
  return open.map((a, index) => ({
    kind: "Audience", index, at: v.courtAt || null,
    text: `${a.envoy.name}, envoy of ${powerNameFor(v.power, a.from)}, awaits your answer.`,
  }));
}

export function waitingNews(v: SeatView): InboxItem[] {
  return [...v.inbox, ...v.whileAsleep];
}

type Entry = { since: number; text: string };
type Entries = Map<string, Entry>;
type Reading = { before?: Set<string>; seen: Set<string>; pending: Entries; rows: WaitLine[] };

/** Remember only things still in this view. The opening positions are no change. */
function record(r: Reading, key: string, row: WaitLine, v: SeatView, fresh: boolean, since = v.turn): void {
  r.seen.add(key);
  if (fresh) r.pending.set(key, { since, text: row.text });
  const item = r.pending.get(key);
  if (item !== undefined) r.rows.push({ ...row, text: `${age(v, item.since)} · ${item.text}` });
}

function threats(r: Reading, v: SeatView): void {
  const mine = (at: string): boolean => v.owner.tryGet(at) === v.power && !v.ownerAsOf.has(at);
  const key = (p: string, at: string) => `army|${p}|${at}`;
  for (const u of v.units) {
    if (u.power === v.power || u.kind !== "Army" || !v.visible.includes(u.province)) continue;
    const at = u.province;
    const entered = v.lastSeason.find(o => o.power === u.power && o.unitKind === u.kind && o.order === "move" && o.succeeded && o.target === at);
    if (!mine(at) && !WorldMap.default.neighbors(at).some(mine) && entered?.targetOwner !== v.power) continue;
    // Moving along the same border in plain sight is not a new sighting. Crossing into our land is news.
    const from = entered?.province ?? at;
    // An unsealed sighting that moved while the king slept gives its latest place and the date it was seen there.
    const fresh = r.before === undefined ? entered !== undefined :
      !r.before.has(key(u.power, from)) || (entered?.targetOwner === v.power && !mine(from)) ||
      (at !== from && r.pending.has(key(u.power, from)));
    const text = `Army of ${powerNameFor(v.power, u.power)} seen at ${name(at)}.`;
    record(r, key(u.power, at), { kind: "Threat", index: 0, at, text }, v, fresh);
  }
}

const expires = (kind: string, at: string, turn: number) => `expires|${kind}|${at}|${turn}`;

function unitResult(r: Reading, v: SeatView, u: UnitView): string | null {
  const at = u.province;
  const outcome = v.lastSeason.find(o => o.power === v.power && o.unitKind === u.kind && !o.destroyed &&
    (o.fellBack ?? (o.order === "move" && o.succeeded ? o.target : o.province)) === at);
  if (!outcome) return null;
  const your = `Your ${u.kind.toLowerCase()}`;
  if (r.before?.has(expires(u.kind, outcome.province, v.turn - 1))) return `${your} at ${name(at)} came to the end of its mandate.`;
  if (outcome.order === "move" && outcome.target !== null)
    return outcome.succeeded ? `${your} reached ${name(at)}.` : `${your} at ${name(at)} failed to reach ${name(outcome.target)}.`;
  if (outcome.order === "support" || outcome.order === "convoy") return `${your} at ${name(at)} finished its ${outcome.order} order.`;
  return null;
}

function units(r: Reading, v: SeatView): void {
  const planned = new Set(v.scheduled.flatMap(s => s.orders.map(unitOf)));
  v.units.forEach((u, index) => {
    if (u.power !== v.power || u.reported !== 0) return;
    const at = u.province;
    if (u.mandate?.until === v.turn && u.mandateFrom <= v.turn) r.seen.add(expires(u.kind, at, v.turn));
    if (u.march !== null || u.mandate !== null || planned.has(at)) return;
    const result = unitResult(r, v, u);
    record(r, `unit|${u.kind}|${at}`, { kind: "Unit", at, index, text: result ?? "" }, v, result !== null, v.turn - 1);
  });
}

function court(r: Reading, v: SeatView): void {
  const changed = (key: string, row: WaitLine, also = false) =>
    record(r, key, row, v, also || (r.before !== undefined && !r.before.has(key)));
  const at = v.courtAt || null;
  v.court.forEach((c, index) => {
    if (!c.ours || !c.ready || (c.errandWhat !== null && !c.errandDone)) return;
    const returned = v.inbox.some(i => i.subject === c.id && (i.kind === "EnvoyReport" || (i.kind === "Notice" && i.title === "Agent returns")));
    changed(`ready|${c.id}`, { kind: "Servant", index, at, text: `${c.name} is free at court.` }, returned);
  });
  v.declared.forEach((d, index) => {
    if (!d.takenUp && d.from === null)
      changed(`offer|${d.province}`, { kind: "Declaration", index, at: d.province, text: `The people of ${name(d.province)} declared for you.` });
  });
  for (const kind of ["Held", "Offered"] as const) {
    const letters = kind === "Held" ? v.lettersHeld : v.lettersOffered;
    letters.forEach((h, index) => {
      const how = kind === "Held" ? "You hold" : `${powerNameFor(v.power, h.heldBy)} offers you`;
      const text = `${how} a letter from ${name(h.province)}, written in ${shortDate(h.written, v.power)}.`;
      changed(`${kind}|${h.province}|${h.written}|${h.heldBy}`, { kind, at: h.province, index, text });
    });
  }
}

/** The letters addressed to the ruler that arrive without an audience or a separate order form. */
export function sentToKing(i: InboxItem): boolean {
  return i.kind === "Notice" && ["A letter from your captive", "A letter from a captive king"].includes(i.title);
}

function letters(r: Reading, v: SeatView): void {
  waitingNews(v).forEach((i, index) => {
    if (!sentToKing(i) || i.turn > v.turn || (v.lastCalled > 0 && i.turn <= v.lastCalled)) return;
    const delay = i.lag > 0 ? ` (at court ${age(v, i.turn - i.lag).toLowerCase()})` : "";
    r.rows.push({ kind: "News", index, at: v.courtAt || null, text: `${age(v, i.turn)} · ${i.title}${delay}.` });
  });
}

/** Rebuilt on continuation as the runner reads back the seals. Retains no view, hidden unit identity or undelivered news. */
export class SealRecord {
  private before?: Set<string>;
  private pending: Entries = new Map();

  read(v: SeatView): WaitLine[] {
    const r: Reading = { before: this.before, seen: new Set(), pending: this.pending, rows: [] };
    if (v.heldAt === null) {
      threats(r, v);
      court(r, v);
      units(r, v);
      this.before = r.seen;
      for (const key of r.pending.keys()) if (!r.seen.has(key)) r.pending.delete(key);
    }
    // A captive has a delayed copy of the court. It cannot establish a change at home.
    letters(r, v);
    return r.rows;
  }

  seal(): void {
    this.pending.clear();
  }
}

/** A single view on its own can still tell what finished last season. */
export function whatWaits(v: SeatView): WaitLine[] {
  return v.waiting ?? new SealRecord().read(v);
}
