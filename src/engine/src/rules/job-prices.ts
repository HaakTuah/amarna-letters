import { roundEven, toInt } from "../core/num.ts";
import { MoneyData } from "../model/money.ts";
import { lossesHeardOf, reputationAt, type Character } from "../model/people.ts";
import type { Power } from "../model/power.ts";

/** The title of the notice that a servant's job is done. */
export const NoticeTitle = "A job done";
/** The title of the notice that a fee fell due unpaid: it wakes a sleeping seat, which has a season to pay it. */
export const FeeDueTitle = "A fee due";

/** What a character asks a court a season of a job's term. Set by the character's own pitch when it gave one. */
export function askingPrice(c: Character, court: Power): number {
  const price = c.askingPrice.tryGet(court);
  if (price !== undefined) return price;
  return basePrice(c, court);
}

/**
 * Item 11b (first guesses, doubled in item 18 part D): what a person asks more of a court for each of its people it heard
 * were lost abroad, and each it put to death, in percent, at most `WaryMost`; the timid ask up to twice it and the
 * bravest nothing, so dangerous service pays and goes to the bold ("Bold or careful, one goal": "well-paid errands into danger").
 */
export const WaryLost = 20;
export const WaryKilled = 30;
/** The owner's answers to item 11a (a first guess): what a person asks more of a court it heard seized a hoard, in percent, each, at most `WarySeizedMost`. */
export const WarySeized = 15;
export const WarySeizedMost = 60;
export const WaryMost = 120;

/**
 * What a person asks a court a season of a job's term (item 10): by what it believes it can do, never its true skill
 * ("Seeing oneself"), by its greed, by its name at that court ("A name has a price"), and by the debts that press on its
 * purse; less at the court it favours, or where its lover or family is. Then it bargains from what it has heard a job pays
 * (the owner's answers to item 11a: no going rate, no floor set by the engine; "what others were paid is only what a
 * character has heard, and he bargains from it"), asks more of a court it heard loses its people or seizes hoards, and
 * less the longer it has waited for work.
 */
export function basePrice(c: Character, court: Power): number {
  const rep = reputationAt(c, court);
  const belief = (c.belief.gather + c.belief.stealth + c.belief.forge) / 3;
  const debt = c.ties.filter((t) => t.kind === "Debt").reduce((a, t) => a + t.amount, 0);
  let price = 6 + Math.trunc(belief / 8) + Math.trunc(c.traits.greed / 8) + Math.trunc(rep / 5) + Math.min(9, Math.trunc(debt / 30));
  if (c.traits.sympathy === court) price -= 4;
  if (c.ties.some((t) => t.kind !== "Debt" && t.court === court)) price -= 3;
  price = Math.max(1, price);
  if (c.heardRate !== null) price = Math.max(1, toInt(roundEven((price * (100 - MoneyData.heardWeight) + c.heardRate * MoneyData.heardWeight) / 100)));
  // Item 11b, reputation from losses abroad: a court it heard loses its people abroad, or puts others to death, it serves
  // only for more, the timid most and the bravest for nothing more ("Jobs, not wages"); and one it heard seizes hoards,
  // a threat to its gold, not its life, the timid somewhat more.
  const heard = lossesHeardOf(c, court);
  const danger = Math.trunc((Math.min(WaryMost, WaryLost * heard.lost + WaryKilled * heard.killed) * 2 * (100 - c.traits.courage)) / 100);
  const seized = Math.trunc((Math.min(WarySeizedMost, WarySeized * heard.seized) * (100 - Math.trunc(c.traits.courage / 2))) / 100);
  const wary = danger + seized;
  price += Math.trunc((price * wary) / 100);
  // Item 18 (#837, "when supply is greater, they fall"): one who has sought service unhired past its patience, wherever it
  // went, asks less for each season more it seeks, to at most `waitFallMost` percent less.
  const fall = c.status === "Free" && c.seeking ? Math.min(MoneyData.waitFallMost, MoneyData.waitFall * Math.max(0, c.idle - MoneyData.patience)) : 0;
  return Math.max(1, price - Math.trunc((price * fall) / 100));
}
