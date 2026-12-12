/** What a script king learns from tablets, letters and the reports of its own envoys. */
import { GivingKinds, isNews, type Clause, type InboxItem, type Power } from "@amarna/engine";
import { Board } from "./board.ts";
import type { Brain } from "./brain.ts";
import { Names } from "./names.ts";

/** A promise of support for a move: in `turn`, the troops of `by` support the move of `of`'s troops from `from` into `to`. */
export interface SupportPromise {
  turn: number;
  by: Power;
  of: Power;
  from: string;
  to: string;
}

/**
 * Script kings acting on the clauses they read (item 8): answering requests with deeds, promising and keeping supports,
 * telling a king his messenger lied, reading their envoys' reports of answers and the news passed on, and sending gold
 * without an inventory by an envoy they trust. Off (`--no-clause-play`), or for half the kings (`--clause-play-half`), only
 * to measure it: they still write their letters in clauses, which structured press requires.
 */
export const ClausePlay: { on: boolean; only: ReadonlySet<string> | null } = { on: true, only: null };
export const clausePlays = (p: Power): boolean => ClausePlay.on && (ClausePlay.only === null || ClausePlay.only.has(p));

/** The king a tablet binds its sealers against: its `against` clause, or, in words alone, any name of him after "against". */
export function againstIn(t: { clauses: readonly Clause[]; text: string }, except: readonly Power[]): Power | null {
  const c = t.clauses.find((x) => x.kind === "against" && x.power !== null && !except.includes(x.power));
  if (c !== undefined) return c.power;
  return t.clauses.length > 0 ? null : Names.swornAgainstAny(t.text, except);
}

/** Whether clauses would make the one who agrees to them give something away: gold, tribute, land or a withdrawal. */
export function givesAwayIn(cs: readonly Clause[]): boolean {
  // Free passage for goods asked in return for the same (item 9+b) gives nothing away.
  return cs.some((x) => GivingKinds.includes(x.kind) && !(x.kind === "askTollFree" && cs.some((y) => y.kind === "tollFree")));
}

/**
 * What our envoy reports of the host's answer (item 8): refusals and acceptances of what we asked move our trust in him a
 * little, and his complaint that our gold weighed light tells us our envoy kept some.
 */
export function readReport(item: InboxItem, brain: Brain, b: Board, turn: number): void {
  if (!clausePlays(b.me) || item.subject === null) return;
  // The court the envoy reporting was sent to, as we sent him; a report in someone else's words is not searched for it.
  const host = brain.sentTo.tryGet(item.subject);
  if (host === undefined) return;
  const r = brain.rel.tryGet(host);
  if (r === undefined) return;
  for (const c of item.clauses) {
    if (c.kind === "refuse" && c.answers !== null && ["askHelp", "askGold", "askSupport", "askOath"].includes(c.answers)) r.trust -= 0.05;
    else if ((c.kind === "accept" || c.kind === "counter") && c.answers !== null && ["askHelp", "askSupport"].includes(c.answers)) r.trust += 0.05;
    else if (c.kind === "lightGift") brain.thieves.add(item.subject);
    else if (c.kind === "threat") r.grudge += 0.5 * brain.p.pride;
    else if (isNews(c)) hearNews(c, b, brain, turn);
  }
}

/** News passed on in a letter or a report: troops seen are remembered where we cannot see, and conquests raise a king's menace. */
export function hearNews(c: Clause, b: Board, brain: Brain, turn: number): void {
  if (c.power === null || c.power === b.me) return;
  if (c.kind === "newsTroops" && c.province !== null && !b.v.visible.includes(c.province) && Board.Map.exists(c.province))
    brain.sightings.set(c.province, [c.power, Board.Map.get(c.province).isSea ? "Fleet" : "Army", turn]);
  else if (c.kind === "newsTaken" || c.kind === "newsSiege") brain.belligerence.set(c.power, brain.belligerence.getOrDefault(c.power, 0) + (c.kind === "newsTaken" ? 0.5 : 0.3));
}
