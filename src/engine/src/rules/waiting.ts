/** What waits at the seal, from this ruler's successive views alone. Nothing here orders, wakes or binds a seat. */
import type { AudienceView } from "../model/exchanges.ts";
import { WorldMap } from "../model/map.ts";
import { unitOf } from "../model/order-reading.ts";
import { asSeenBy, powerNameFor } from "../model/power.ts";
import type { InboxItem } from "../model/records.ts";
import type { SeatView, UnitView, WaitLine } from "../model/views.ts";
import { UnheardTitle } from "../turn/languages.ts";
import { conditionsMet } from "./conditions.ts";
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

export function earlierLetters(v: SeatView): InboxItem[] {
  return v.waiting?.flatMap(row => row.report ? [row.report] : []) ?? [];
}

export function waitingNews(v: SeatView): InboxItem[] {
  return [...v.inbox, ...v.whileAsleep, ...earlierLetters(v)];
}

/** Compare copies across snapshots one for one. Two identical letters in the same season still count twice. */
export function missingNews(items: InboxItem[], present: InboxItem[]): InboxItem[] {
  const copies = [...present];
  return items.filter(i => {
    const at = copies.findIndex(x => x.turn === i.turn && x.kind === i.kind && x.title === i.title &&
      x.body === i.body && x.subject === i.subject && x.lag === i.lag);
    if (at < 0) return true;
    copies.splice(at, 1);
    return false;
  });
}

type Entry = { since: number; text: string };
type Entries = Map<string, Entry>;
type Reading = { before?: Set<string>; seen: Set<string>; pending: Entries; rows: WaitLine[] };

/** Remember only things still in this view. The opening positions are no change. */
function record(r: Reading, key: string, row: WaitLine, v: SeatView, fresh: boolean, since = v.turn): void {
  r.seen.add(key);
  if (fresh) r.pending.set(key, { since, text: row.text });
  const item = r.pending.get(key);
  if (item !== undefined) r.rows.push({ ...row, text: `${age(v, item.since)} · ${row.text || item.text}` });
}

function enteringMove(v: SeatView, u: UnitView) {
  return v.lastSeason.find(o => o.power === u.power && o.unitKind === u.kind &&
    o.order === "move" && o.succeeded && o.target === u.province);
}

function threats(r: Reading, v: SeatView): void {
  const mine = (at: string): boolean => v.owner.tryGet(at) === v.power && !v.ownerAsOf.has(at);
  const key = (p: string, at: string) => `army|${p}|${at}`;
  for (const u of v.units) {
    if (u.power === v.power || u.kind !== "Army" || !v.visible.includes(u.province)) continue;
    const at = u.province;
    const entered = enteringMove(v, u);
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

function commanded(v: SeatView, u: UnitView): boolean {
  return u.commander !== null && u.commandFrom <= v.turn && u.mandate !== null && u.mandateFrom <= v.turn &&
    (u.mandate.until === null || u.mandate.until >= v.turn);
}

function outcomeAt(v: SeatView, u: UnitView) {
  return v.lastSeason.find(o => o.power === v.power && o.unitKind === u.kind && !o.destroyed &&
    (o.fellBack ?? (o.order === "move" && o.succeeded ? o.target : o.province)) === u.province);
}

const command = (kind: string, at: string) => `command|${kind}|${at}`;

function unitResult(r: Reading, v: SeatView, u: UnitView): Entry | null {
  const at = u.province;
  const outcome = outcomeAt(v, u);
  const your = `Your ${u.kind.toLowerCase()}`;
  const since = v.turn - 1;
  // A move stopped at the end of the road adjudicates as a move. A partial march holds for battle.
  if (outcome?.order === "move" && outcome.target !== null) {
    const text = outcome.succeeded ? `${your} reached ${name(at)}.` : `${your} at ${name(at)} failed to reach ${name(outcome.target)}.`;
    return { since, text };
  }
  if (outcome?.order === "hold" && u.march !== null) {
    const text = `${your} at ${name(at)} marched partway to ${name(u.march)}. Repeat the move to continue. Hold loses that progress.`;
    return { since, text };
  }
  if (r.before?.has(command(u.kind, outcome?.province ?? at))) {
    if (u.commander === null && u.mandate !== null)
      return { since: v.turn, text: `${your} at ${name(at)} has no commander to carry out its mandate.` };
    return { since, text: `${your} at ${name(at)} came to the end of its mandate.` };
  }
  if (outcome?.order === "support" || outcome?.order === "convoy")
    return { since, text: `${your} at ${name(at)} finished its ${outcome.order} order.` };
  return null;
}

function units(r: Reading, v: SeatView): void {
  // Only an order due now can continue a march or retry an attack. Standing orders that fired are spent.
  const due = v.scheduled.filter(s => s.turn === v.turn && conditionsMet(s.conditions, v));
  const planned = new Set(due.flatMap(s => s.orders.map(unitOf)));
  v.units.forEach((u, index) => {
    if (u.power !== v.power || u.reported !== 0) return;
    const at = u.province;
    if (commanded(v, u)) {
      r.seen.add(command(u.kind, at));
      return;
    }
    if (planned.has(at)) return;
    const result = unitResult(r, v, u);
    // Once a road is abandoned, a warning about preserving its progress no longer applies.
    const key = `unit|${u.kind}|${at}|${u.march ?? ""}`;
    record(r, key, { kind: "Unit", at, index, text: result?.text ?? "" }, v, result !== null, result?.since);
  });
}

export function unheardName(v: SeatView, id: string): string | null {
  return v.known.find(c => c.id === id)?.name || v.court.find(c => c.id === id)?.name || null;
}

/** Date the news by delivery. Presence alone cannot tell the ruler when someone came or start another wait. */
function unheard(r: Reading, v: SeatView, previous: number): void {
  if (v.unheardHere.length === 0) return;
  const arrivals = new Map<string, number>();
  for (const i of [...v.whileAsleep, ...v.inbox]) {
    if (i.kind !== "Notice" || i.title !== UnheardTitle || i.subject === null) continue;
    if (i.turn > Math.max(previous, v.lastCalled) && i.turn <= v.turn) arrivals.set(i.subject, i.turn);
  }
  v.unheardHere.forEach((id, index) => {
    const key = `unheard|${id}`;
    if (r.seen.has(key)) return;
    const who = unheardName(v, id);
    const envoy = who === null ? "the envoy" : `the envoy ${who}`;
    const text = `Nobody understands ${envoy}. Look for an interpreter to stay at court.`;
    record(r, key, { kind: "Unheard", index, at: v.courtAt || null, text }, v, arrivals.has(id), arrivals.get(id));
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

/** Keep the actual delivery, including its age and words, until the ruler seals.
 * The sleep digest can omit older deliveries or be absent altogether after a stand-in. */
function letters(r: Reading, v: SeatView, retained: InboxItem[], sealed: number): InboxItem[] {
  const news = [...v.inbox, ...v.whileAsleep];
  const delivered: InboxItem[] = [];
  const absent = missingNews(retained, news);
  [...news, ...absent].forEach((i, index) => {
    if (!sentToKing(i) || i.turn > v.turn || i.turn <= Math.max(sealed, v.lastCalled)) return;
    delivered.push(i);
    const delay = i.lag > 0 ? ` (at court ${age(v, i.turn - i.lag).toLowerCase()})` : "";
    const text = `${age(v, i.turn)} · ${i.title}${delay}.`;
    r.rows.push({ kind: "News", index, at: v.courtAt || null, text, ...(index < news.length ? {} : { report: i }) });
  });
  return delivered;
}

/** Rebuilt on continuation as the runner reads back the seals. Retains no view, hidden unit identity or undelivered news. */
export class SealRecord {
  private before?: Set<string>;
  private pending: Entries = new Map();
  private delivered: InboxItem[] = [];
  private turn = 0;
  private sealed = 0;

  read(v: SeatView): WaitLine[] {
    return asSeenBy(v.power, () => this.observe(v));
  }

  private observe(v: SeatView): WaitLine[] {
    const r: Reading = { before: this.before, seen: new Set(), pending: this.pending, rows: [] };
    if (v.heldAt === null) {
      threats(r, v);
      unheard(r, v, this.turn);
      court(r, v);
      units(r, v);
      this.before = r.seen;
      for (const key of r.pending.keys()) if (!r.seen.has(key)) r.pending.delete(key);
    }
    // A captive has a delayed copy of the court. It cannot establish a change at home.
    this.turn = v.turn;
    this.delivered = letters(r, v, this.delivered, this.sealed);
    return r.rows;
  }

  seal(): void {
    this.pending.clear();
    this.delivered = [];
    this.sealed = this.turn;
  }
}

/** A single view on its own can still tell what finished last season. */
export function whatWaits(v: SeatView): WaitLine[] {
  return v.waiting ?? new SealRecord().read(v);
}
