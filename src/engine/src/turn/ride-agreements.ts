import { toInt } from "../core/num.ts";
import { MoneyData } from "../model/money.ts";
import type { GameState } from "../model/state.ts";

// Keep the engine as the key. Only its characters are needed here.
type RideCourt = { readonly s: Pick<GameState, "characters"> };

/**
 * What each rider asks, by court and person (`${court}|${id}`), reckoned for all the season's ride offers at once before
 * any is settled (`resolveCourt`), so the order they are settled in changes no price.
 */
export const rideQuotes = new WeakMap<RideCourt, Map<string, { ask: number; least: number }>>();

/** The rides agreed this season, by the place they were agreed at: heard all together once the season's hiring is done. */
const ridesAgreed = new WeakMap<RideCourt, Map<string, number[]>>();

/** A ride agreed at a place this season, for those standing there to hear of (`hearRides`). */
export function hearRide(e: RideCourt, at: string | null, fee: number): void {
  if (at === null) return;
  let by = ridesAgreed.get(e);
  if (by === undefined) ridesAgreed.set(e, (by = new Map()));
  by.set(at, [...(by.get(at) ?? []), fee]);
}

/**
 * Those standing where rides were agreed this season hear what they paid, all at once (so the order they were agreed in
 * changes nothing): what each would ask for a ride moves part of the way to their mean.
 */
export function hearRides(e: RideCourt): void {
  const by = ridesAgreed.get(e);
  if (by === undefined) return;
  ridesAgreed.delete(e);
  for (const [at, fees] of by) {
    const fee = Math.round(fees.reduce((a, x) => a + x, 0) / fees.length);
    for (const x of e.s.characters)
      if (x.status !== "Dead" && x.at === at && x.heldBy === null) x.heardRide = x.heardRide === null ? fee : toInt(Math.round((x.heardRide * (100 - MoneyData.heardWeight) + fee * MoneyData.heardWeight) / 100));
  }
}
