/**
 * One contract for every seat: humans, language-model leaders and script bots receive the same view and return the same
 * structured decisions. The engine never knows who sits in a seat.
 */
import type { Thread } from "./threads.ts";
import {
  B,
  I,
  S,
  ClauseSchema,
  list,
  type Clause,
  newGameConfig,
  obj,
  type AudienceView,
  type Character,
  type Dispatch,
  type EnvoyReaction,
  type Exchange,
  type GameEvent,
  type HostReply,
  type MessageTrail,
  type MindReply,
  type MindRequest,
  type ObjSchema,
  type Power,
  type ScoreRow,
  type SeatView,
  type TurnSubmission,
} from "@amarna/engine";

export interface ISeat {
  readonly label: string;
  /**
   * Whether this seat may sleep when the game allows it: model, file and (since item 9+a) human seats, a human ending his
   * turn with a sleep. Script seats cost nothing to wake, so they decide every season.
   */
  readonly canSleep?: boolean;
  /**
   * Item 16, "The royal council": whether a king plays this seat who reads the council (model, file and human seats). The
   * runner puts its counsel in the seat's view while it is on; script seats, which run the same calculations to decide,
   * never hear one.
   */
  readonly hearsCouncil?: boolean;
  /**
   * Item 17+++: a seat with a mind of its own (a model king) gives its own words as they stand after a season, page by page
   * (its notes, summary, plan and ledger), for the record to keep; script, file and human seats have none.
   * On continuation, writtenOnly asks for the pages this seat has written since it took over.
   * Omitted pages still stand. A blank page removes the earlier wording.
   */
  mindPages?(writtenOnly?: boolean): Record<string, string>;
  /**
   * Reads each season's view of a seat that may sleep, asleep or awake, before it decides, changing nothing in the game: a
   * model king's shadow script remembers what the king saw (item 18, "Shadow scripts"). Never called in a replay.
   */
  observe?(view: SeatView): void;
  /** A sleeping seat that wants to act now (a human waking himself): read once a season, before the wake check. */
  wakeRequested?(): boolean;
  decide(view: SeatView, signal?: AbortSignal): Promise<TurnSubmission>;
  hostAudience(view: AudienceView, court: SeatView, signal?: AbortSignal): Promise<HostReply>;
  /**
   * A seat that settles everything waiting at its court in one call ("One call per wake-up" under "Minds follow what is at
   * stake"): one exchange of every audience still open, in the order given. An answer it leaves out (null) is answered by
   * the stand-in. Model and file kings have it; script and human seats answer each audience in turn.
   */
  holdCourt?(views: AudienceView[], court: SeatView, signal?: AbortSignal): Promise<(HostReply | null)[]>;
  /**
   * Words what one of its standing answers decided, in a phrasing call to a small model (in full press words are always a
   * model's): from the clauses decided and the king's voice, without its record. A seat without it, or whose call fails,
   * has the clauses read out as they are.
   */
  phrase?(req: PhraseRequest, signal?: AbortSignal): Promise<string>;
  /**
   * Reads the light alerts that reached it while it sleeps on ("Light alerts go to the cheaper model too"), playing the king
   * from its record, and says whether the king's own mind must give orders this season (true wakes it). A seat without it,
   * or one that leaves them to its digest, is not asked.
   */
  readAlerts?(view: SeatView, alerts: { line: string; text: string; weighty: boolean }[], signal?: AbortSignal): Promise<boolean>;
}

/** What a phrasing call words: a standing answer's clauses, for the envoy of a court. */
export interface PhraseRequest {
  key: string;
  turn: number;
  host: Power;
  from: Power;
  envoy: string;
  clauses: string[];
}

/** A standing answer's words when no phrasing call makes them: the clauses, as the king's scribe records them. */
export function plainWords(clauses: readonly string[]): string {
  const text = clauses.join("; ");
  return text.length === 0 ? "" : text[0].toUpperCase() + text.slice(1) + ".";
}

/** A character's voice: envoys, spies and candidates. The engine keeps the authoritative copy. */
export interface ICharacterMind {
  readonly label: string;
  /** Every character is a script (item 8): the game is then played in structured press. */
  readonly allScript?: boolean;
  /** Who plays this character, as labelled, when the minds leave some characters to another (the script). */
  authorFor?(c: Character): string;
  present(ctx: EnvoyContext, signal?: AbortSignal): Promise<PresentResult>;
  react(ctx: EnvoyContext, host: HostReply, signal?: AbortSignal): Promise<EnvoyReaction>;
  /** Envoy reports, recruitment pitches and spy reports. */
  write(ctx: MindContext, signal?: AbortSignal): Promise<MindReply>;
}

/** The narrator only phrases: it receives facts the engine has already released. */
export interface INarrator {
  readonly label: string;
  persona(c: Character, signal?: AbortSignal): Promise<string>;
  checkReport(ctx: CheckContext, signal?: AbortSignal): Promise<string>;
  chronicle(ctx: ChronicleContext, signal?: AbortSignal): Promise<string>;
  /** Item 17+++: words for the season's threads to watch, one for each, in order ("" leaves one to the template's words). */
  threads(ctx: ThreadContext, signal?: AbortSignal): Promise<string[]>;
}

export interface PresentResult {
  speech: string;
  /** The clauses the envoy recites (item 8): a script envoy may drop, soften or change some; a model envoy recites them as written. */
  clauses: Clause[];
  skim: number;
  /** With gold kept: replace the inventory tablet with one the envoy forges, stating only what the host's weighers find. */
  swapInventory: boolean;
}

export function newPresentResult(init: Partial<PresentResult> = {}): PresentResult {
  return { speech: "", clauses: [], skim: 0, swapInventory: false, ...init };
}

export const PresentResultSchema: ObjSchema<PresentResult> = obj("PresentResult", newPresentResult, { speech: S, clauses: list(() => ClauseSchema), skim: I, swapInventory: B });

/** What an envoy has in front of it at a foreign court. */
export interface EnvoyContext {
  self: Character;
  sender: Power;
  host: Power;
  dispatch: Dispatch;
  turn: number;
  seed: number;
  round: number;
  maxRounds: number;
  soFar: Exchange[];
  /**
   * It accepted the host's gift at an earlier exchange of this audience: an envoy takes one gift per audience, so a later
   * gift is not given, and a model envoy is not asked whether to take it.
   */
  giftTaken: boolean;
  delivered: string;
  skim: number;
  /** Item 11a: the rest of its fee, due when its job is done; forfeit if it goes over to another. */
  restDue: number;
  /** Whether its employer looks doomed, from public facts (Views.looksDoomed): a fee owed by a doomed court may never be paid. */
  employerDoomed: boolean;
  /** The skill it takes to fake a seal (GameConfig.forgeMinCompetence): a script envoy weighs its own against it. */
  forgeMinCompetence: number;
  /** The audience's key in the log ("t3/aud/a12"): its decisions are logged under it, with the rung that took each. */
  audienceKey: string;
  /** The game is in structured press (item 8): the envoy recites the letter's clauses, in the templates' words. */
  structured: boolean;
  /** The provinces its lord holds (item 9): an envoy with his seal judges by them whether a tablet lies within its authority. */
  senderHolds: string[];
}

export function newEnvoyContext(init: Pick<EnvoyContext, "self" | "sender" | "host" | "dispatch" | "turn" | "seed"> & Partial<EnvoyContext>): EnvoyContext {
  return {
    round: 0,
    maxRounds: 0,
    soFar: [],
    giftTaken: false,
    delivered: "",
    skim: 0,
    restDue: 0,
    employerDoomed: false,
    forgeMinCompetence: newGameConfig().forgeMinCompetence,
    audienceKey: "",
    structured: false,
    senderHolds: [],
    ...init,
  };
}

export interface MindContext {
  request: MindRequest;
  self: Character;
  turn: number;
  seed: number;
  trail: MessageTrail | null;
  /** For pitches: what the character asks by default (the engine's base price). */
  basePrice: number;
  /** For pitches: how many courts are looking for people right now. */
  demand: number;
  /** Position among this spy's reports for the same observation season arriving together. */
  reportNumber?: number;
  /** For an envoy's report with gold: the skill it takes to fake a seal (see EnvoyContext.forgeMinCompetence). */
  forgeMinCompetence: number;
  /** The game is in structured press (item 8): the report is set out in clauses, and its words are theirs. */
  structured: boolean;
  /** For a captive questioned (item 10+b): the texts of the tablets it gave way on, by tablet id. */
  tablets: Map<string, string>;
  /** The kings still on their thrones. */
  alive: Power[];
}

export function newMindContext(init: Pick<MindContext, "request" | "self" | "turn" | "seed"> & Partial<MindContext>): MindContext {
  return { trail: null, basePrice: 0, demand: 0, forgeMinCompetence: newGameConfig().forgeMinCompetence, structured: false, tablets: new Map(), alive: [], ...init };
}

/** An undated report uses the writer's present season. Keep malformed positive dates apart without exposing delivery time. */
export function spyObservation(request: MindRequest): number | null {
  const when = request.report?.observedTurn ?? 0;
  if (!(when > 0)) return null;
  return Number.isSafeInteger(when) ? when : 0;
}

export interface CheckContext {
  /** For the call log. A court may ask about the same subject twice in one season. */
  requestId: string;
  subject: Character;
  court: Power;
  facts: string[];
  turn: number;
}

/**
 * The season's threads to watch for the narrator to word (threads.ts): each found for one pair of eyes (`Thread.court`),
 * to be worded from its own facts alone, with the names of the people they follow, each as its thread's court knows him
 * (keyed by `nameKey`).
 */
export interface ThreadContext {
  turn: number;
  threads: Thread[];
  names: Record<string, string>;
}

export interface ChronicleContext {
  power: Power;
  known: GameEvent[];
  scores: ScoreRow[];
  winners: string[];
  lastTurn: number;
  /** The court's annals as told before, oldest first, when they are told anew at the game's owner's asking; empty the first time. */
  earlier: string[];
}
