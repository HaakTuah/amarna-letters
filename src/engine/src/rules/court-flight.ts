import { cmpNum, cmpStr, sortBy } from "../core/seq.ts";

/** The nearest remaining holding, breaking equal travel times by province id. */
export function courtRefuge(held: readonly string[], turnsTo: (to: string) => number): string | null {
  if (held.length === 0) return null;
  return sortBy(held, [turnsTo, cmpNum], [(x: string) => x, cmpStr])[0];
}

/** A court without a road to another city settles there. Only a court staying put shelters. */
export function courtFlight(where: string, to: string, pathTo: (to: string) => { readonly route: string[] } | null) {
  const shelter = to === where;
  return { shelter, path: shelter ? null : pathTo(to) };
}
