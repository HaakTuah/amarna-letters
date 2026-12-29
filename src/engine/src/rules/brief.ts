/**
 * The season brief ("The player's screen", build order item 18b, "Four questions, in order": what happened to me?): at most
 * six lines, most urgent first, of what this season brought the seat. A foreign army in its land or at its border, a
 * battle of its own, a letter or envoy waiting, a promise kept or broken, an errand done, gold or grain running short; the
 * world's other moves stay in the season's news. Drawn from the seat's own view alone, so it says only what the court
 * knows, and the one source of both the screen's brief and the model's request ("A model seat reads the same"): each line
 * names its place, and what answers it, for the screen to jump to.
 */
import { WorldMap } from "../model/map.ts";
import type { InboxItem } from "../model/records.ts";
import type { OrderOutcome } from "../model/outcomes.ts";
import { asSeenBy, powerName, whose, type Power } from "../model/power.ts";
import type { SeatView, UnitView } from "../model/views.ts";
import { FeeDueTitle } from "../turn/court.ts";
import { formatMoney } from "./calendar.ts";
import { upper } from "./wording.ts";
import { sentToKing } from "./waiting.ts";

/** What a line tells, in the order of urgency the brief keeps. */
export const BriefKindValues = ["Threat", "Battle", "Word", "Promise", "Errand", "Short"] as const;
export type BriefKind = (typeof BriefKindValues)[number];

/** What answers a line: the seat's troops, the season's news, its court and servants, or its treasury. */
export const BriefAnswerValues = ["Troops", "News", "Court", "Treasury"] as const;
export type BriefAnswer = (typeof BriefAnswerValues)[number];

export interface BriefLine {
  kind: BriefKind;
  /** The line as the seat reads it, on the screen and in its request alike: names only, never an id or internal number. */
  text: string;
  /** The province it happened in, for the map to show, or null where it has no one place. */
  at: string | null;
  answer: BriefAnswer;
  /** Position in this view’s inbox, before any sorting on screen. */
  news?: number;
}

/** The most lines a brief holds; past it, the last says how many more wait in this season's news. */
export const MaxBrief = 6;

const name = (id: string): string => WorldMap.default.get(id).name;
const troops = (us: readonly UnitView[]): string => {
  const armies = us.filter((u) => u.kind === "Army").length;
  const fleets = us.length - armies;
  // "army", "2 armies"; mixed, each with its number: "4 armies and 1 fleet".
  const mixed = armies > 0 && fleets > 0;
  const one = (n: number, w: string, ws: string): string => (n === 0 ? "" : n === 1 ? (mixed ? `1 ${w}` : w) : `${n} ${ws}`);
  return [one(armies, "army", "armies"), one(fleets, "fleet", "fleets")].filter((x) => x !== "").join(" and ");
};
const places = (ids: readonly string[]): string => {
  const ns = [...new Set(ids)].map(name);
  return ns.length <= 1 ? (ns[0] ?? "") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;
};
const kind = (o: OrderOutcome): string => (o.unitKind === "Army" ? "army" : "fleet");
/** ", held by Hatti" after a place entered, or nothing where the place bears its holder's name (Halab, of Halab). */
const heldBy = (id: string, p: Power): string => (powerName(p).replace(/^the /u, "") === name(id) ? "" : `, held by ${powerName(p)}`);

/** The season brief of a seat's view: at most {@link MaxBrief} lines, most urgent first. */
export function seasonBrief(v: SeatView): BriefLine[] {
  return asSeenBy(v.power, () => courtBrief(v));
}

function courtBrief(v: SeatView): BriefLine[] {
  const me = v.power;
  const mine = new Set([...v.owner.entries()].filter(([id, o]) => o === me && !v.ownerAsOf.has(id)).map(([id]) => id));
  const lines: BriefLine[] = [];
  const add = (kind: BriefKind, text: string, at: string | null, answer: BriefAnswer, news?: number): void => {
    lines.push({ kind, text, at, answer, news });
  };

  if (v.heldAt === null) {
    const fought = battles(v);
    threats(v, mine, fought, add);
    lines.push(...fought);
  }

  // The season's news that waits on the king: a letter or envoy, a promise kept or broken, an errand done.
  // Word and errands come to the court, where the map shows them; a promise of gold has no one place.
  for (const [index, i] of v.inbox.entries()) {
    const line = newsLine(i, v);
    if (line !== null) {
      const text = i.lag > 0 ? line.text + " (Reached court " + (i.lag === 1 ? "last season" : i.lag + " seasons ago") + ".)" : line.text;
      add(line.kind, text, line.kind === "Promise" || v.courtAt === "" ? null : v.courtAt, line.answer, index);
    }
  }

  // Gold or grain running short.
  if (v.heldAt === null) shortages(v, mine, add);
  return compact(lines);
}

type AddLine = (kind: BriefKind, text: string, at: string | null, answer: BriefAnswer) => void;

function threats(v: SeatView, mine: Set<string>, fought: BriefLine[], add: AddLine): void {
  const me = v.power;
  const entered = new Set(fought.filter(l => l.kind === "Threat").map(l => l.at));
  // A foreign army in its land, or at its border: its own cities under siege first, then troops in its land, then troops
  // that came next to it last season (those that merely stand there, in their own land or another's, are no news).
  for (const x of v.sieges.filter((x) => x.holder === me && x.besieger !== me)) {
    const entry = fought.find(l => l.kind === "Threat" && l.at === x.province);
    if (entry) entry.text += " Your city is under siege.";
    else add("Threat", `${name(x.province)}, your city, is under siege by ${whose(x.besieger)} army.`, x.province, "Troops");
  }
  const besieged = new Set(v.sieges.filter((x) => x.holder === me).map((x) => x.province));
  const foreign = v.units.filter((u) => u.power !== me && !besieged.has(u.province) && !entered.has(u.province));
  foreignTroops(v, mine, foreign, add);
}

function foreignTroops(v: SeatView, mine: Set<string>, foreign: UnitView[], add: AddLine): void {
  const me = v.power;
  const map = WorldMap.default;
  const byPower = (us: readonly UnitView[]): Map<Power, UnitView[]> => {
    const out = new Map<Power, UnitView[]>();
    for (const u of us) out.set(u.power, [...(out.get(u.power) ?? []), u]);
    return out;
  };
  for (const [p, us] of byPower(foreign.filter((u) => mine.has(u.province))))
    add("Threat", `${upper(whose(p))} ${troops(us)} ${us.length === 1 ? "stands" : "stand"} in your land, in ${places(us.map((u) => u.province))}.`, us[0].province, "Troops");
  const arrived = new Set(v.lastSeason.filter((o) => o.power !== me && o.order === "move" && o.succeeded && o.target !== null).map((o) => `${o.power}|${o.target}`));
  const border = (u: UnitView): boolean => !mine.has(u.province) && arrived.has(`${u.power}|${u.province}`) && map.neighbors(u.province).some((n) => mine.has(n));
  for (const [p, us] of byPower(foreign.filter(border)))
    add("Threat", `${upper(whose(p))} ${troops(us)} came to your border last season, to ${places(us.map((u) => u.province))}.`, us[0].province, "Troops");
}

function shortages(v: SeatView, mine: Set<string>, add: AddLine): void {
  const me = v.power;
  const due = v.upkeep + v.worksUpkeep + v.fees;
  if (due > 0 && v.gold < due) add("Short", `Your treasury holds ${formatMoney(v.gold)}, less than a season's pay of your troops, works and servants (${formatMoney(due)}).`, null, "Treasury");
  // As the court knows them now: an old report of a far troop or province is not this season's news.
  const hungry = v.units.filter((u) => u.power === me && u.reported === 0 && (u.hungry > 0 || u.unpaid > 0));
  if (hungry.length > 0) add("Short", `Your ${troops(hungry)} in ${places(hungry.map((u) => u.province))} went ${hungry.every((u) => u.unpaid > 0 && u.hungry === 0) ? "unpaid" : "hungry"} last season.`, hungry[0].province, "Troops");
  const unfed = v.provinces.filter((x) => mine.has(x.province) && x.reported === null && x.fed < 1000);
  if (unfed.length > 0) add("Short", `Your people went short of grain last season in ${places(unfed.map((x) => x.province))}.`, unfed[0].province, "Treasury");
}

function compact(lines: BriefLine[]): BriefLine[] {
  // The same line twice is one line, with how many times ("Word from Haya, a spy's report (twice).").
  const merged: BriefLine[] = [];
  const times = new Map<string, number>();
  for (const l of lines) {
    const n = times.get(l.text) ?? 0;
    times.set(l.text, n + 1);
    if (n === 0) merged.push(l);
  }
  for (const l of merged) {
    const n = times.get(l.text)!;
    if (n > 1) l.text = `${l.text.replace(/\.$/u, "")} (${n === 2 ? "twice" : `${n} times`}).`;
  }
  const order = (k: BriefKind): number => BriefKindValues.indexOf(k);
  const sorted = merged.map((l, i) => [l, i] as const).sort((a, b) => order(a[0].kind) - order(b[0].kind) || a[1] - b[1]).map(([l]) => l);
  if (sorted.length <= MaxBrief) return sorted;
  const rest = sorted.length - (MaxBrief - 1);
  return [...sorted.slice(0, MaxBrief - 1), { kind: sorted[MaxBrief - 1].kind, text: `And ${rest} more in this season's news.`, at: null, answer: "News" }];
}

/** A line of the season's news for the brief, by its kind and title, or null for what stays in the news alone. */
function newsLine(i: InboxItem, v: SeatView): { kind: BriefKind; text: string; answer: BriefAnswer } | null {
  switch (i.kind) {
    case "Audience":
      return { kind: "Word", text: `${i.title.replace(/^Audience with /u, "")}, was received at your court.`, answer: "News" };
    case "EnvoyReport":
      return { kind: "Word", text: `${i.title} with his report.`, answer: "News" };
    case "SpyReport":
      return { kind: "Word", text: spyReport(i, v), answer: "News" };
    case "Tablet":
      return { kind: "Word", text: "A tablet you ordered is ready.", answer: "News" };
    case "Candidates":
      return i.title === "No candidates" ? null : { kind: "Errand", text: `${i.title}.`, answer: "Court" };
    case "Notice":
      if (sentToKing(i)) return { kind: "Word", text: i.title + ".", answer: "News" };
      if (PromiseTitles.has(i.title)) return { kind: "Promise", text: firstSentence(i.body), answer: i.title === FeeDueTitle ? "Court" : "Treasury" };
      if (ErrandTitles.has(i.title) || i.title.endsWith(" returns")) return { kind: "Errand", text: firstSentence(i.body), answer: "Court" };
      return null;
    default:
      return null;
  }
}

/** Name the spy and posting from the court's own servants' list. */
function spyReport(i: InboxItem, v: SeatView): string {
  if (!i.title.startsWith("Word from ")) return i.title + ".";
  const spy = [...v.court, ...v.known].find(c => c.id === i.subject);
  if (!spy) return `${i.title}, a spy's report.`;
  const post = spy.errandWhere;
  const at = post === null ? "" : WorldMap.default.exists(post) ? ` in ${name(post)}` : ` at ${powerName(post)}`;
  return `Your spy ${spy.name}${at} sent word.`;
}

/** The notices of a promise kept or broken, the seat's own or another's to it: a debt repaid or past its season, a fee paid or due. */
const PromiseTitles: ReadonlySet<string> = new Set(["A debt repaid to you", "A debt repaid", "A debt past its season", FeeDueTitle, "A fee paid"]);

/** The notices of an errand done or ended: a servant home or gone, an envoy let go, and gold brought home. */
const ErrandTitles: ReadonlySet<string> = new Set(["Agent returns", "Gold brought home", "A servant leaves", "Envoy released"]);

/** A notice's first sentence, which names who and what: the rest stays in the season's news. */
function firstSentence(body: string): string {
  const end = body.search(/[.!?](\s|$)/u);
  return end < 0 ? `${body.trim()}.` : body.slice(0, end + 1).trim();
}

/** Entry, destruction or retreat and the force still there belong to the same fight. Distinct failed attacks stay distinct. */
function battles(v: SeatView): BriefLine[] {
  const me = v.power;
  const lines: BriefLine[] = [];
  const beaten = new Map(v.lastSeason.filter(o => o.power === me && (o.destroyed || o.fellBack !== null)).map(o => [o.province, o]));
  const loss = (o: OrderOutcome): string => o.destroyed
    ? `Your ${kind(o)} in ${name(o.province)} was destroyed last season.`
    : `Your ${kind(o)} was beaten from ${name(o.province)} last season and fell back to ${name(o.fellBack!)}.`;
  for (const o of v.lastSeason) {
    const at = o.target;
    if (o.order !== "move" || at === null || o.guest) continue;
    if (o.power === me) {
      if (o.targetOwner === null || o.targetOwner === me || beaten.has(o.province)) continue;
      const text = o.succeeded ? `Your ${kind(o)} entered ${name(at)}${heldBy(at, o.targetOwner)} last season.` : `Your ${kind(o)}'s attack from ${name(o.province)} on ${name(at)} failed last season.`;
      lines.push({ kind: "Battle", text, at, answer: "Troops" });
    } else if (o.targetOwner === me) {
      lines.push(attackOnUs(v, o, at, beaten));
    }
  }
  for (const o of beaten.values()) lines.push({ kind: "Battle", text: loss(o), at: o.fellBack ?? o.province, answer: "Troops" });
  return lines;
}

function attackOnUs(v: SeatView, o: OrderOutcome, at: string, beaten: Map<string, OrderOutcome>): BriefLine {
  const who = `${whose(o.power)} ${kind(o)}`;
  const there = o.succeeded && v.units.some(u => u.power === o.power && u.province === at);
  let text = o.succeeded ? `Last season ${who} entered ${name(at)}, your land.` : `Last season ${who} attacked ${name(at)} and was held off.`;
  const lost = beaten.get(at);
  if (o.succeeded && lost !== undefined) {
    text += lost.destroyed ? ` Your ${kind(lost)} was destroyed.` : ` Your ${kind(lost)} fell back to ${name(lost.fellBack!)}.`;
    beaten.delete(at);
  }
  return { kind: there ? "Threat" : "Battle", text, at, answer: "Troops" };
}
