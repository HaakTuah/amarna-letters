import type { Power } from "@amarna/engine";
import { when } from "./format.ts";

/** The opening counts predate turn one. Only a date on the court’s calendar takes “in” in running text. */
export function censusDate(counted: number, now: number, court: Power | null, preposition: "" | "in " = ""): string {
  if (counted > 0) return preposition + when(counted, court);
  const age = now - counted;
  return `${age} season${age === 1 ? "" : "s"} ago, before the age began`;
}
