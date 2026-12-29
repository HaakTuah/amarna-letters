/** The messages between the page and the engine's worker. The engine is the only state: the page shows what it is sent. */
import type { Crowned, GameConfig, Power, RisenPower } from "@amarna/engine";
import type { ExportParts, MindPage, SeasonFallbacks, SnapshotDelta, Thread, TrailAuthors } from "@amarna/game";
import type { WireFrame } from "./frames.ts";
import type { GameSettings, TableSettings } from "./settings.ts";

/** API keys by provider id ("anthropic", or a provider the table set up), held in memory only. */
export type Keys = Record<string, string>;

export type ToWorker =
  | { type: "start"; settings: GameSettings; keys: Keys }
  | { type: "load"; text: string; continuePlay: boolean; keys: Keys; table: TableSettings | null; id?: string | null }
  | { type: "step" }
  | { type: "auto"; on: boolean }
  /** Item 17+++: the page has played out the season of this frame index, of this game (Live.generation). */
  | { type: "played"; generation: number; index: number }
  /** Item 17+++: Simulate, the worker playing on as fast as it can without waiting for the page. */
  | { type: "simulate"; on: boolean }
  | { type: "budget"; by: number }
  /** With the spending limit the table set by hand for the open age, where one is needed (handLimitNeeded). */
  | { type: "playOn"; budgetUsd: number | null }
  | { type: "stop" }
  | { type: "clear" }
  | { type: "orders"; power: Power; request: number; json: string }
  | { type: "answer"; power: Power; request: number; json: string }
  /** A sleeping human seat wakes itself next season (item 9+a). */
  | { type: "wake"; power: Power }
  | { type: "export"; id: number; parts: ExportParts }
  /** Item 17+++: a mind's own words as they stood at the end of a season (asked only when the record is open to the page). */
  | { type: "mind"; id: number; who: Power; turn: number }
  /**
   * Item 17+++: a season's threads to watch for one pair of eyes (a seat's, or god view's: null), as first told and as told
   * anew; with `anew`, the game's owner asks the narrator to tell them anew first, keeping the first telling.
   */
  | { type: "threads"; id: number; turn: number; viewer: Power | null; anew: boolean }
  /** Item 17+++: the game's owner asks for the annals to be told anew, beside the first telling. */
  | { type: "chroniclesAnew" };

/** A human seat's question, as JSON the page reads with the engine's schemas. */
export interface Pending {
  power: Power;
  /** One number per decision in this worker, even if a replacement arrives before the page sees a withdrawal. */
  ordersId: number | null;
  answerId: number | null;
  /** The seat view it gives orders from (SeatView JSON), or null. */
  orders: string | null;
  /** The audience it holds (AudienceView JSON) and its court as it stands (SeatView JSON), or null. */
  audience: { view: string; court: string } | null;
}

/** The game as the page shows it, after every change. */
export interface Live {
  hasRunner: boolean;
  /** Bumped when a new game starts: frames and states before it are gone. */
  generation: number;
  /**
   * The stream of the state (item 17a): each season's snapshot as the pieces new since the last update and the season's list
   * of pieces, from which the page keeps its own history and reads back what changed (session/incremental.ts). Empty when
   * no season ended since the last update.
   */
  states: SnapshotDelta[];
  phase: string;
  busy: boolean;
  auto: boolean;
  readOnly: boolean;
  ended: boolean;
  /** Whether the table may play on into an open age: the age ended by its last season, and this game is not a replay. */
  canPlayOn: boolean;
  turn: number;
  /** The turn the game stood at when its log was last saved to this browser (-1: not yet): a reload resumes from there. */
  savedTurn: number;
  /** The last few fallback errors, and how many there were. */
  errors: string[];
  errorCount: number;
  error: string | null;
  notice: string | null;
  cost: number;
  /** A call went to a model with no price: the meter shows its spend as unknown beside what it counts. */
  costUnknown: boolean;
  settings: GameSettings;
  config: GameConfig | null;
  /** The powers risen in play (item 13+), as the engine registers them: sent with every update, so the map knows a new power the season it rises, before the state is read. */
  risen: RisenPower[];
  /** The heirs reigning (item 17b), by their own names: [power, name, what the record shows of him], sent likewise. */
  crowned: Crowned[];
  /** The names claimed and given (item 17+, "A power's name is a claim"), and the fallen, who claim nothing: sent likewise. */
  names: { claims: [string, string][]; given: [string, [string, string][]][]; heard: [string, [string, { name: string }][]][]; fallen: string[]; falls: [string, string[]][] };
  seats: Record<string, string>;
  snapshots: number;
  chronicles: Record<string, string>;
  /** Each court's annals told anew at the game's owner's asking, oldest first (item 17+++). */
  chroniclesAnew: Record<string, string[]>;
  humans: Power[];
  /** The human seats asleep now: seasons pass without asking them until something concerns them or they wake. */
  humansAsleep: Power[];
  pending: Pending[];
  gameId: string;
  /** Set once every human seat has fallen and the table lets the players watch in god view. */
  fallenToGod: boolean;
  /** Who wrote each part of each message trail, by trail id ("Who wrote it"). */
  trailAuthors: Record<string, TrailAuthors>;
  /** Each season played: how many decisions models and file seats were asked for, and those scripts made in their place. */
  fallbacks: ({ turn: number } & SeasonFallbacks)[];
}

export type FromWorker =
  | { type: "update"; live: Live; frames: WireFrame[]; reset: boolean }
  | { type: "export"; id: number; name: string; text: string }
  | { type: "mind"; id: number; pages: MindPage[] }
  | { type: "threads"; id: number; tellings: Thread[][] };
