/** The table's settings, chosen on the start page and carried into the engine's worker (plain data, so it crosses over). */
import { FirstGameAbsent, FixedPowers, firstGameConfig, isFirstGame, newGameConfig, type GameConfig, type GameState, type Power } from "@amarna/engine";
import type { LogHeader } from "@amarna/game";
import {
  CostEstimate,
  SeatChoices,
  choicesFromHeader,
  newSpendingSettings,
  type CharacterKind,
  type LeaderKind,
  type NarratorKind,
  type PriceSetting,
  type ProviderSetting,
  type SpendMode,
} from "@amarna/llm";

export interface GameSettings {
  seed: number;
  /**
   * Which game (item 18b): the first game, an evening's, offered first (Egypt, Hatti and Mitanni and the powers between
   * them, on a short curve), or the full game.
   */
  game: GameKind;
  leaders: Record<string, LeaderKind>;
  characters: CharacterKind;
  narrator: NarratorKind;
  leaderEffort: string;
  bridgeAddress: string;
  localAgentMinutes: number;
  /** Characters played by local agents (item 8): the ids the bridge keeps folders for, as its status gave them at the start. */
  bridgeCharacters?: string[];
  chronicles: boolean;
  customsPrimer: boolean;
  sharedVictory: boolean;
  /** Off by default: the kings of 1346 by their traits from the sources; on, rolled for the game (item 18). */
  rolledTraits: boolean;
  /** On by default: a player whose kingdom has fallen watches the rest in god view. */
  fallenSeeAll: boolean;
  /** On by default: a model king sleeps after its orders until something concerns it. */
  sleepingSeats: boolean;
  /** The hidden safety cap on one sleep, in seasons; the kings are never told it. */
  maxSleep: number;
  /**
   * The ending ("Random ending" and "An open age" under Victory): the season by which half of all ages have ended, the hard
   * cap's range (drawn from in secret at the start) or none, and the open age with no end. The kings are told the rule in
   * words only.
   */
  endMedian: number;
  capped: boolean;
  capMin: number;
  capMax: number;
  openAge: boolean;
  /** The game pauses when its model spend reaches this: the spending limit an open age needs, since it makes calls with no end. */
  budgetUsd: number;
  messagesPerTurn: number;
  /** Answer model calls inside the browser with canned replies: for trying the app without a key or cost. */
  simulateApi: boolean;
  /**
   * Play in the background ("Calls that get through, live or in the background"): each phase's Anthropic calls go as one
   * batch to its batch service, at half the price, and the game plays on as the answers come back, minutes or more later.
   */
  background: boolean;
  /** Providers other than Anthropic, each with an OpenAI-compatible endpoint (their keys are held apart, in memory). */
  providers: ProviderSetting[];
  /** Prices the table set, by model, over the defaults. */
  prices: Record<string, PriceSetting>;
  /** The game pauses when more than this share of a season's model calls fell back to scripts (0 never pauses). */
  pauseFallbackShare: number;
  /**
   * Who decides ("Every model is the table's choice", "Minds follow what is at stake"): the kings' small rung and each
   * seat's own, who plays a woken king, the characters' large rung, and planning ("Off" for none).
   */
  small: string;
  smallFor: Record<string, string>;
  plays: "large" | "small";
  charactersUp: string;
  planning: string;
  /** How the ladder spends: off, paced from the limit above, a cost per season, or a target; and the share audited. */
  pace: SpendMode;
  seasonUsd: number;
  target: number;
  auditShare: number;
}

export type GameKind = "first" | "full";

const Ending = newGameConfig();
const FirstEnding = firstGameConfig();
/** The ending each game starts with; the table may change it under "Customize the table". */
export const EndingOf: Record<GameKind, Pick<GameSettings, "endMedian" | "capped" | "capMin" | "capMax" | "openAge">> = {
  first: { endMedian: FirstEnding.endMedian, capped: FirstEnding.capped, capMin: FirstEnding.capMin, capMax: FirstEnding.capMax, openAge: FirstEnding.openAge },
  full: { endMedian: Ending.endMedian, capped: Ending.capped, capMin: Ending.capMin, capMax: Ending.capMax, openAge: Ending.openAge },
};
/** The powers absent from a game. */
export const absentFrom = (g: GameKind): readonly Power[] => (g === "first" ? FirstGameAbsent : []);
const Spend = newSpendingSettings();

export const randomSeed = (): number => 1 + Math.floor(Math.random() * 999_999);

export function newSettings(): GameSettings {
  return {
    seed: randomSeed(),
    game: "first",
    leaders: Object.fromEntries(FixedPowers.map((p) => [p, "Script" as LeaderKind])),
    characters: "Script",
    narrator: "Template",
    leaderEffort: "medium",
    bridgeAddress: "http://localhost:5190",
    localAgentMinutes: 60,
    chronicles: true,
    customsPrimer: true,
    sharedVictory: false,
    rolledTraits: false,
    fallenSeeAll: true,
    sleepingSeats: true,
    maxSleep: 12,
    ...EndingOf.first,
    budgetUsd: 0,
    messagesPerTurn: 3,
    simulateApi: false,
    background: false,
    providers: [],
    prices: {},
    pauseFallbackShare: 0.5,
    small: "Haiku",
    smallFor: {},
    plays: "large",
    charactersUp: "Sonnet",
    planning: "Off",
    pace: Spend.mode,
    seasonUsd: Spend.seasonUsd,
    target: Spend.target,
    auditShare: Spend.auditShare,
  };
}

export function choicesOf(s: GameSettings): SeatChoices {
  const c = new SeatChoices();
  // An absent power's seat (item 18b) is a script seat that plays nothing: no model, key or bridge is asked for it.
  c.absent = [...absentFrom(s.game)];
  for (const p of FixedPowers) c.leaders.set(p, c.absent.includes(p) ? "Script" : s.leaders[p]);
  c.characters = s.characters;
  c.narrator = s.narrator;
  c.chronicles = s.chronicles;
  c.leaderEffort = s.leaderEffort;
  c.bridgeAddress = s.bridgeAddress;
  c.localAgentMinutes = s.localAgentMinutes;
  c.bridgeCharacters = [...(s.bridgeCharacters ?? [])];
  c.providers = s.providers.map((p) => ({ ...p }));
  c.prices = { ...s.prices };
  c.small = s.small;
  c.smallFor = { ...s.smallFor };
  c.plays = s.plays;
  c.charactersUp = s.charactersUp;
  c.planning = s.planning;
  c.spending = newSpendingSettings({ mode: s.pace, limitUsd: s.budgetUsd, seasonUsd: s.seasonUsd, target: s.target, auditShare: s.auditShare });
  return c;
}

/** Writes seat choices back into settings. */
export function withChoices(s: GameSettings, c: SeatChoices): GameSettings {
  return {
    ...s,
    leaders: Object.fromEntries(FixedPowers.map((p) => [p, c.leaders.get(p)])),
    characters: c.characters,
    narrator: c.narrator,
    chronicles: c.chronicles ?? s.chronicles,
    leaderEffort: c.leaderEffort,
    bridgeAddress: c.bridgeAddress,
    localAgentMinutes: c.localAgentMinutes,
    providers: c.providers.map((p) => ({ ...p })),
    prices: { ...c.prices },
    small: c.small,
    smallFor: Object.fromEntries(Object.entries(c.smallFor).filter((e): e is [string, string] => e[1] !== undefined)),
    plays: c.plays,
    charactersUp: c.charactersUp,
    planning: c.planning,
    pace: c.spending.mode,
    seasonUsd: c.spending.seasonUsd,
    target: c.spending.target,
    auditShare: c.spending.auditShare,
  };
}

export const usesModels = (s: GameSettings): boolean => choicesOf(s).usesModels;
/**
 * Whether opening the age asks for the spending limit by hand ("An open age", decided 27 October 2026, built in item 6b):
 * a game with no end makes model calls with no end, so a table with any model-played seat sets the limit itself, never
 * the default, before it starts or plays on. A simulated API spends nothing.
 */
export const handLimitNeeded = (s: GameSettings): boolean => usesModels(s) && !s.simulateApi;
/** The estimate for a game of median length; an open age has no end, so it is the spend of the same span, before the limit. */
export const estimate = (s: GameSettings): number => CostEstimate.perGame(choicesOf(s), s.endMedian, s.background);

export function toConfig(s: GameSettings): GameConfig {
  return newGameConfig({
    absent: [...absentFrom(s.game)],
    customsPrimer: s.customsPrimer,
    sharedVictory: s.sharedVictory,
    rolledTraits: s.rolledTraits,
    fallenSeeAll: s.fallenSeeAll,
    sleepingSeats: s.sleepingSeats,
    maxSleep: Math.min(Math.max(s.maxSleep, 1), 30),
    maxDispatchesPerTurn: s.messagesPerTurn,
    endMedian: Number.isFinite(s.endMedian) ? Math.min(Math.max(Math.round(s.endMedian), 3), 150) : Ending.endMedian,
    capped: s.capped,
    capMin: Math.max(1, Math.round(Math.min(s.capMin, s.capMax)) || Ending.capMin),
    capMax: Math.max(1, Math.round(Math.max(s.capMin, s.capMax)) || Ending.capMax),
    openAge: s.openAge,
  });
}

/** Only the page knows where a game came from and whether the table entered a limit for this continuation. */
export type TableSettings = Pick<GameSettings, "providers" | "prices" | "pauseFallbackShare" | "bridgeCharacters"> &
  Partial<Pick<GameSettings, "background" | "budgetUsd" | "simulateApi">> & { savedHere?: boolean };

export function settingsFromHeader(header: LogHeader, table: TableSettings | null = null, continuing = false): GameSettings {
  const choices = choicesFromHeader(header, table?.providers ?? []);
  choices.prices = { ...table?.prices };
  const s = withChoices(
    {
      ...newSettings(),
      // A missing choice in a saved game gives no reason to request new histories.
      chronicles: false,
      seed: header.seed,
      game: isFirstGame(header.config) ? "first" : "full",
      customsPrimer: header.config.customsPrimer,
      sharedVictory: header.config.sharedVictory,
      rolledTraits: header.config.rolledTraits,
      fallenSeeAll: header.config.fallenSeeAll,
      sleepingSeats: header.config.sleepingSeats,
      maxSleep: header.config.maxSleep,
      messagesPerTurn: header.config.maxDispatchesPerTurn,
      endMedian: header.config.endMedian,
      capped: header.config.capped,
      capMin: header.config.capMin,
      capMax: header.config.capMax,
      openAge: header.config.openAge,
      ...(table !== null ? { pauseFallbackShare: table.pauseFallbackShare, bridgeCharacters: [...(table.bridgeCharacters ?? [])], background: table.background ?? false } : {}),
    },
    choices,
  );
  const saved = choices.spending.limitUsd;
  if (Number.isFinite(saved) && saved > 0) s.budgetUsd = saved;
  // A suggestion for an old record is never the table's authorization to spend.
  else if (!continuing && !s.openAge) s.budgetUsd = CostEstimate.suggestedBudget(estimate(s));
  return s;
}

/**
 * A fallen player's game is over, and so is one whose king has died (item 17b): once every human seat at the table is out, and the table's setting allows it (on by
 * default), the players watch the rest in god view. While one of them still plays, a fallen player on the same screen
 * would see what the other cannot, so nobody does. With the setting off, a fallen player keeps his own view.
 */
export function fallenSeesAll(s: GameState, humans: readonly Power[]): boolean {
  return s.config.fallenSeeAll && humans.length > 0 && humans.every((p) => playerOut(s, p));
}

/** Item 17b: a player is out when his kingdom has fallen or his king has died, his heir's seat played by a script. */
export function playerOut(s: GameState, p: Power): boolean {
  return s.eliminated.includes(p) || s.reignsEnded.some((x) => x.power === p);
}
