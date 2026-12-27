/**
 * Drives the seasons: asks seats and characters for decisions, records every decision in the log under a deterministic
 * key, and hands the results to the engine. Given a log, the same runner replays a game exactly without calling any seat
 * or model.
 */
import {
  AllPowers,
  canPlayOn,
  playOn,
  CURRENT_VERSION,
  Dict,
  GameStateSchema,
  HostReplySchema,
  EnvoyReactionSchema,
  MindReplySchema,
  newMindReply,
  TurnEngine,
  TurnSubmissionSchema,
  B,
  S,
  Views,
  WorldMap,
  addLetters,
  asHeard,
  basePrice,
  char,
  clamp,
  clause,
  checkClauses,
  isNews,
  isProposal,
  renderClauses,
  cmpNum,
  cmpPower,
  deserialize,
  groupBy,
  idNumber,
  isBlank,
  max,
  newAudienceRecord,
  newAudienceRound,
  newExchange,
  newGame,
  newSleepState,
  requestFor,
  alive,
  heldKing,
  heldLagOf,
  findCharacter,
  newTurnSubmission,
  serialize,
  sortBy,
  type AudienceRecord,
  type Character,
  type EnvoyReaction,
  type Exchange,
  type GameState,
  type HostReply,
  type MindReply,
  type MessageTrail,
  type MindRequest,
  type Order,
  type PendingAudience,
  type Power,
  type Schema,
  type SeatView,
  type TurnSubmission,
  type AudienceView,
  ownedBy,
  newMindRequest,
  MaxSpeech,
} from "@amarna/engine";
import {
  PresentResultSchema,
  newEnvoyContext,
  newMindContext,
  plainWords,
  spyObservation,
  type ChronicleContext,
  type EnvoyContext,
  type ICharacterMind,
  type INarrator,
  type ISeat,
  type MindContext,
  type PresentResult,
} from "./contracts.ts";
import { GameLog, authorKind, newAuthorship, newLogHeader, seasonFallbacks, type Authorship, type LogHeader, type SeasonFallbacks, type TrailAuthors } from "./log.ts";
import { failureOf } from "./failure.ts";
import { SnapshotStore } from "./snapshots.ts";
import { Council } from "./bots/council.ts";
import { ScriptLeader } from "./bots/script-leader.ts";
import { ScriptMind } from "./bots/script-mind.ts";
import { TemplateNarrator } from "./bots/template-narrator.ts";
import { threadNames, threadWords } from "./bots/thread-words.ts";
import { ThreadsSchema, findThreads, threadsKey, type Thread } from "./threads.ts";

/** A log saved under another version of the rules: it can be neither replayed nor continued. */
export class SaveVersionError extends Error {}

export class ReplayExhaustedError extends Error {
  readonly key: string;
  constructor(key: string) {
    super(`The log has no decision for '${key}'.`);
    this.key = key;
  }
}

/** What a host holding court asleep has chosen so far this season: the letters it sent, and whether it reopens its orders. */
class Court {
  readonly letters: Order[] = [];
  reopen = false;
}

/** One audience as the runner holds it: the envoy, its presentation, the exchanges so far, and whether it has ended. */
interface AudienceRun {
  a: PendingAudience;
  key: string;
  envoy: Character;
  ctx: (soFar: Exchange[], round: number, delivered: string, skim: number, giftTaken?: boolean) => EnvoyContext;
  present: PresentResult;
  record: AudienceRecord;
  soFar: Exchange[];
  done: boolean;
}

export interface RunnerOptions {
  log?: GameLog | null;
  replay?: GameLog | null;
  strictReplay?: boolean;
  /** Replay a log saved under another rules version anyway (for analysis only: it may diverge). */
  anyVersion?: boolean;
  /** The table's choices beyond the seats, for the log header (LogHeader.jobs); a replay or a continued game keeps its log's. */
  jobs?: string;
}

export class GameRunner {
  private readonly replay: GameLog | null;
  private readonly strict: boolean;
  /** The script king that stands in when a seat's call fails. It keeps up with every model and file seat (see orders). */
  private readonly fallbackSeat: ScriptLeader;
  /** #806: the script that holds a realm while its king is held, a mind of its own (`turn/held-king.ts`). */
  private readonly caretaker: ScriptLeader;
  /** #806: each realm's view, season by season, since its king was taken: what word from his court can bring him. */
  private readonly courtViews = new Dict<Power, SeatView[]>();

  /**
   * #806: what a held king knows: his court's view as it stood when its word could last reach him at his captor's court,
   * with what befell him there himself; null for a king who is not held.
   */
  private captiveView(p: Power, now: SeatView): SeatView | null {
    const S_ = this.state;
    const king = heldKing(S_, p);
    if (king === null) return null;
    const seen = this.courtViews.tryGet(p) ?? [now];
    const lag = Math.min(heldLagOf(S_, WorldMap.default, p), seen.length - 1);
    const then = seen[Math.max(0, seen.length - 1 - lag)];
    // His inbox is the court's, every word from it late by the courier (`notify`), what befell him himself at once.
    return { ...then, turn: now.turn, season: now.season, heldAt: now.heldAt, heldOnRoad: now.heldOnRoad, inbox: now.inbox };
  }
  /** Item 16: the royal council of the seats played by a model or a human. */
  private readonly council: Council;
  private readonly fallbackMind: ICharacterMind = new ScriptMind();

  state: GameState;
  readonly log: GameLog;
  readonly seats: Dict<Power, ISeat>;
  readonly minds: ICharacterMind;
  readonly narrator: INarrator;
  writeChronicles = true;
  /** Item 17+++: whether to tell each season's threads to watch (the batch runner, which shows nothing, turns this off). */
  tellThreads = true;
  prepared = false;

  /** Serialized states: [0] at the start, [k] after turn k, sharing what did not change between seasons (snapshots.ts). */
  readonly snapshots = new SnapshotStore();
  /**
   * Whether to keep the state at the end of every turn (the web app's history). The batch runner, which never reads them,
   * turns this off.
   */
  keepSnapshots = true;
  readonly chronicles = new Dict<Power, string>();
  /** The annals told anew at the game's owner's asking, each power's in the order told, the first telling kept in `chronicles`. */
  readonly chroniclesAnew = new Dict<Power, string[]>();
  private tellingAnew: Promise<unknown> = Promise.resolve();
  phase = "Ready";
  readonly errors: string[] = [];
  /** Called whenever the phase changes. */
  readonly changed: (() => void)[] = [];

  /**
   * Every decision a character was asked for, by character id, as the seasons it was asked in ("Characters sleep like
   * kings", item 8): a character played by an agent is woken for each, so these are its calls and its wake-ups.
   */
  readonly characterAsks = new Map<string, number[]>();

  private asked(characterId: string, turn: number): void {
    const list = this.characterAsks.get(characterId) ?? [];
    list.push(turn);
    this.characterAsks.set(characterId, list);
  }

  /**
   * A power's seat. A power risen in play (item 13+) has none of the table's: a script seat plays it, or on replay the
   * log's decisions.
   */
  seatOf(p: Power): ISeat {
    let seat = this.seats.tryGet(p);
    if (seat === undefined) this.seats.set(p, (seat = this.isReplay ? new ReplaySeat("risen") : this.fallbackSeat));
    return seat;
  }

  constructor(state: GameState, seats: Dict<Power, ISeat>, minds: ICharacterMind, narrator: INarrator, options: RunnerOptions = {}) {
    const replay = options.replay ?? null;
    if (replay !== null && !options.anyVersion) ensureVersion(replay.header);
    this.state = state;
    this.strict = options.strictReplay ?? true;
    this.seats = seats;
    this.minds = minds;
    this.narrator = narrator;
    this.replay = replay;
    this.fallbackSeat = new ScriptLeader(state.seed);
    this.caretaker = new ScriptLeader(state.seed);
    this.council = new Council(state.seed);
    // Who may sleep: on replay, whoever could in the recorded game; live, the seats that can.
    const sleepers = !state.config.sleepingSeats
      ? []
      : replay !== null
        ? [...replay.header.sleepers]
        : sortBy(
            [...seats.entries()].filter(([, s]) => s.canSleep === true).map(([p]) => p),
            [(p: Power) => p, cmpPower],
          );
    for (const p of sleepers) state.sleep.tryAdd(p, newSleepState());
    this.log = options.log ?? new GameLog();
    if (replay !== null) this.log.keepHistory(replay);
    this.log.header = newLogHeader({
      seed: state.seed,
      config: state.config,
      seats: new Dict([...seats.entries()].map(([p, s]) => [p, s.label] as const)),
      sleepers,
      minds: minds.label,
      narrator: narrator.label,
      jobs: options.jobs ?? replay?.header.jobs ?? "",
    });
  }

  /**
   * Why a log cannot be replayed or continued by this version of the rules, or null when it can. Its decisions were made
   * under other rules, so they would not play out to the same game.
   */
  static versionProblem(header: LogHeader): string | null {
    return header.version === CURRENT_VERSION
      ? null
      : `This game was saved under ${header.version < CURRENT_VERSION ? "an earlier" : "a later"} version of the rules (version ${header.version}) and cannot be replayed by this version.`;
  }

  static forReplay(log: GameLog, anyVersion = false): GameRunner {
    if (!anyVersion) ensureVersion(log.header);
    const state = newGame(log.header.seed, log.header.config);
    const seats = new Dict(AllPowers.map((p) => [p, new ReplaySeat(log.header.seats.tryGet(p) ?? "?") as ISeat] as const));
    return new GameRunner(state, seats, new ReplayMind(log.header.minds), new ReplayNarrator(log.header.narrator), { replay: log, anyVersion });
  }

  /** Continues a saved game: decisions in the log are replayed, then live seats take over. */
  static resume(log: GameLog, seats: Dict<Power, ISeat>, minds: ICharacterMind, narrator: INarrator, destination?: GameLog): GameRunner {
    ensureVersion(log.header);
    // Who may sleep is part of the game: the seats that take over must be the ones that could sleep before.
    if (log.header.config.sleepingSeats) {
      const could = sortBy(log.header.sleepers, [(p: Power) => p, cmpPower]);
      const can = sortBy(
        [...seats.entries()].filter(([, s]) => s.canSleep === true).map(([p]) => p),
        [(p: Power) => p, cmpPower],
      );
      if (could.length !== can.length || could.some((p, i) => p !== can[i]))
        throw new Error(
          `This game was played with sleeping seats for ${could.length === 0 ? "nobody" : could.join(", ")}; ` +
            `continue it with seats that can sleep for exactly those kings (now: ${can.length === 0 ? "none" : can.join(", ")}).`,
        );
    }
    const state = newGame(log.header.seed, log.header.config);
    return new GameRunner(state, seats, minds, narrator, { log: destination, replay: log, strictReplay: false });
  }

  get isReplay(): boolean {
    return this.replay !== null && this.strict;
  }

  /** The stand-in script king, for tests. */
  get standIn(): ScriptLeader {
    return this.fallbackSeat;
  }

  /** The log keys of each message trail's audience and report, as the runner meets them (live and on replay alike). */
  private readonly trailKeys = new Map<string, { audience: string | null; report: string | null }>();

  /**
   * Who wrote each of a message's four parts ("Who wrote it" under Spectator mode): the king's letter (the orders that
   * sent it, or the seat itself for a letter sent from an audience, which only the seat's own reply can send), what the
   * envoy said at the foreign court, what the host answered at each exchange, the envoy's answers, and its report home.
   */
  trailAuthors(t: MessageTrail): TrailAuthors {
    const keys = this.trailKeys.get(t.id) ?? { audience: null, report: null };
    const seat = this.log.header.seats.tryGet(t.from) ?? "";
    const letter = this.log.authorOf(`t${t.turn}/orders/${t.from}`) ?? (seat.length > 0 ? newAuthorship({ kind: authorKind(seat), name: seat }) : null);
    const rounds = t.exchanges.map((_, i) => i + 1);
    return {
      letter,
      said: keys.audience !== null ? this.log.authorOf(`${keys.audience}/present`) : null,
      answered: keys.audience !== null ? rounds.map((r) => this.log.authorOf(`${keys.audience}/host/${r}`)) : [],
      replied: keys.audience !== null ? rounds.map((r) => this.log.authorOf(`${keys.audience}/envoy/${r}`)) : [],
      report: keys.report !== null ? this.log.authorOf(keys.report) : null,
    };
  }

  /** Who plays a character: the minds' label, or the script's for a character they leave to it. */
  private mindOf(c: Character): string {
    return this.minds.authorFor?.(c) ?? this.minds.label;
  }

  /**
   * A season's fallbacks, as the viewer counts them aloud: of the decisions models and file seats were asked for in the
   * season, how many a script made in their place, and why.
   */
  fallbacksIn(turn: number): SeasonFallbacks {
    return seasonFallbacks(this.log, turn);
  }

  private setPhase(phase: string): void {
    this.phase = phase;
    for (const f of this.changed) f();
  }

  /** A request can finish before its answer is parsed and recorded. A stopped continuation needs both. */
  private readonly pendingAnswers = new Set<Promise<void>>();

  private trackAnswer(): () => void {
    let finish!: () => void;
    const done = new Promise<void>((resolve) => { finish = resolve; });
    this.pendingAnswers.add(done);
    return () => {
      this.pendingAnswers.delete(done);
      finish();
    };
  }

  /** The first refusal still stops play. Wait for sibling model answers, never for a player or a file. */
  async settleAnswers(): Promise<void> {
    await Promise.all(this.pendingAnswers);
  }

  /**
   * Returns the logged decision when replaying; otherwise produces, records and returns it (as read back from the log).
   * `who`: the label of whoever produces it, logged as its author; when its call fails and the fallback stands in, the
   * decision is logged as a fallback for it, with the reason, so no fallback is silent.
   */
  /**
   * `told`: the narrator's telling for a viewer (item 17+++), which plays no part in the game: on replay one the record
   * lacks (a game saved before it was told) is told now, rather than ending the replay.
   */
  private async recorded<T>(key: string, schema: Schema, produce: () => Promise<T>, fallback: (() => Promise<T>) | null = null, who: string | null = null, told = false): Promise<T> {
    if (this.replay !== null) {
      const logged = this.replay.tryGet<T>(key, schema);
      if (logged !== undefined) {
        this.log.record(key, schema, logged, this.replay.authorOf(key));
        return logged;
      }
      if (this.strict && !told) throw new ReplayExhaustedError(key);
    }

    let by: Authorship | null = who !== null ? newAuthorship({ kind: authorKind(who), name: who }) : null;
    const finish = this.replay !== null && !this.strict && by?.kind === "model" ? this.trackAnswer() : null;
    try {
      let value: T;
      try {
        value = await produce();
      } catch (ex) {
        if (fallback === null || (ex instanceof Error && ex.name === "AbortError")) throw ex;
        // The player's own list of what failed keeps the message; the log, and so every export, keeps only its kind.
        this.errors.push(`${key}: ${ex instanceof Error ? ex.message : String(ex)}`);
        const reason = failureOf(ex);
        by = newAuthorship({ kind: "fallback", name: who ?? "", reason });
        value = await fallback();
      }
      this.log.record(key, schema, value, by);
      // Use the round-tripped value so live play and replay match exactly.
      return this.log.tryGet<T>(key, schema)!;
    } finally {
      finish?.();
    }
  }

  async prepare(signal?: AbortSignal): Promise<void> {
    if (this.prepared) return;
    this.setPhase("The narrator meets the characters");
    // The kings (item 17b) speak through their seats while they reign: their persons keep the template's persona.
    const results = await Promise.all(
      this.state.characters.filter((c) => c.duty !== "Ruling").map(async (c) => {
        const persona = await this.recorded<string>(
          `setup/persona/${c.id}`,
          S,
          () => this.narrator.persona(c, signal),
          () => Promise.resolve(c.persona),
          this.narrator.label,
        );
        return [c, persona] as const;
      }),
    );
    for (const [c, persona] of results) if (!isBlank(persona)) c.persona = persona;
    if (this.keepSnapshots) this.snapshots.push(serialize(GameStateSchema, this.state));
    this.prepared = true;
    this.setPhase("Ready");
  }

  /** Plays one season. Returns false once the game has ended (and, on replay, the recorded table did not play on). */
  async playTurn(signal?: AbortSignal): Promise<boolean> {
    if (!this.prepared) await this.prepare(signal);
    const S_ = this.state;
    // A replay or a continued game plays on where the recorded table chose to ("An open age").
    if (S_.ended && !(this.replay?.has(`t${S_.turn}/play-on`) === true && (await this.playOn()))) return false;
    const turn = S_.turn;
    const engine = new TurnEngine(S_);

    // With sleeping seats a season can pass with no seat asked at all; mark every season so a replay or a continued game
    // knows how far the log goes.
    if (S_.config.sleepingSeats) await this.recorded<boolean>(`t${turn}/season`, B, () => Promise.resolve(true));

    this.setPhase(`Turn ${turn}: income and arrivals`);
    engine.beginTurn();

    // Item 11a: a newcomer through the doors has its persona written by the narrator, as the starting cast had at setup.
    for (const c of S_.characters.filter((c) => c.arrived === turn)) {
      const persona = await this.recorded<string>(`t${turn}/persona/${c.id}`, S, () => this.narrator.persona(c, signal), () => Promise.resolve(c.persona), this.narrator.label);
      if (!isBlank(persona)) c.persona = persona;
    }

    this.setPhase(`Turn ${turn}: reports and pitches`);
    await this.fulfil(engine, turn, signal);
    // A sleeping seat may wake itself (a human who wants to act): a decision in the log, kept only when it happens.
    for (const p of alive(S_).filter((p) => engine.isAsleep(p))) {
      const key = `t${turn}/wake/${p}`;
      if (this.replay?.has(key) === true || this.seatOf(p).wakeRequested?.() === true) {
        await this.recorded<boolean>(key, B, () => Promise.resolve(true));
        engine.wakeSelf(p);
      }
    }
    engine.wakeCheck();
    await this.alerts(engine, turn, signal);

    this.setPhase(`Turn ${turn}: audiences`);
    await this.audiences(engine, turn, signal);

    this.setPhase(`Turn ${turn}: orders`);
    const subs = await this.orders(turn, signal);

    this.setPhase(`Turn ${turn}: resolution`);
    engine.resolve(subs);
    if (this.keepSnapshots) this.snapshots.push(serialize(GameStateSchema, S_));
    this.keepMinds(turn);
    if (this.tellThreads) await this.threads(turn, signal);

    // The chronicles are of the age: written when it ends, and not again if the table plays on into an open age.
    if (S_.ended && this.writeChronicles && this.chronicles.size === 0) await this.chronicleAll(signal);
    this.setPhase(S_.ended ? "The game has ended" : "Ready");
    // On replay, a game the recorded table played on past the age's end goes on.
    return !S_.ended || this.replay?.has(`t${turn}/play-on`) === true;
  }

  private readonly answeredLive = new Set<Power>();

  /** A season may have stopped partway through the court or the orders. Only a seat actually asked can add pages. */
  private liveReply<T>(p: Power, reply: Promise<T>): Promise<T> {
    if (this.replay === null) return reply;
    return reply.then((answer) => {
      this.answeredLive.add(p);
      return answer;
    });
  }

  /** Only the record reads earlier pages. The new seat supplies what it has written or struck out since it took over. */
  private keepMinds(turn: number): void {
    if (this.isReplay) return;
    for (const [p, seat] of this.seats) {
      if (seat.mindPages === undefined) continue;
      if (this.replay === null) {
        this.log.minds.keep(turn, p, seat.mindPages());
        continue;
      }
      if (!this.answeredLive.has(p) || this.replay.minds.pages.some((page) => page.who === p && page.turn >= turn)) continue;
      const standing = this.replay.minds.at(p, turn).map(({ page, text }) => [page, text] as const);
      this.log.minds.keep(turn, p, { ...Object.fromEntries(standing), ...seat.mindPages(true) });
    }
    this.answeredLive.clear();
  }

  /**
   * Plays on after the age has ended, into an open age with no end ("An open age" under Victory): the winners stay
   * recorded, and the choice goes into the log so a replay plays on too. False when the age cannot be played on (it has
   * not ended, or only one kingdom is left).
   */
  async playOn(): Promise<boolean> {
    const S_ = this.state;
    if (!canPlayOn(S_)) return false;
    await this.recorded<boolean>(`t${S_.turn}/play-on`, B, () => Promise.resolve(true));
    playOn(S_);
    // The season's snapshot stands amended: whoever follows the snapshots sees the open age (item 17a).
    if (this.keepSnapshots) this.snapshots.replaceLast(serialize(GameStateSchema, S_));
    this.setPhase("Ready");
    return true;
  }

  private async fulfil(engine: TurnEngine, turn: number, signal?: AbortSignal): Promise<void> {
    const requests = [...engine.mindRequests];
    for (const req of requests)
      if (req.trailId !== null && req.task !== "CheckReport") {
        const k = this.trailKeys.get(req.trailId) ?? { audience: null, report: null };
        k.report = `t${turn}/mind/${req.id}`;
        this.trailKeys.set(req.trailId, k);
      }
    const checkContext = (req: MindRequest) => ({
      requestId: req.id, subject: char(this.state, req.characterId), court: requestFor(req), facts: req.facts, turn,
    });
    const produce = async (req: MindRequest): Promise<MindReply> => {
      if (req.task === "CheckReport") return newMindReply({ text: await this.narrator.checkReport(checkContext(req), signal) });
      return await this.minds.write(this.context(req, engine, turn), signal);
    };
    const fallback = async (req: MindRequest): Promise<MindReply> => {
      if (req.task === "CheckReport") return newMindReply({ text: await new TemplateNarrator().checkReport(checkContext(req), signal) });
      return await this.fallbackMind.write(this.context(req, engine, turn), signal);
    };
    for (const req of requests) if (req.task !== "CheckReport") this.asked(req.characterId, turn);
    const replies = await Promise.all(
      requests.map((req) =>
        this.recorded<MindReply>(
          `t${turn}/mind/${req.id}`,
          MindReplySchema,
          () => produce(req),
          () => fallback(req),
          req.task === "CheckReport" ? this.narrator.label : this.mindOf(char(this.state, req.characterId)),
        ),
      ),
    );
    for (let i = 0; i < requests.length; i++) engine.fulfil(requests[i], replies[i]);
  }

  /**
   * Light alerts ("Light alerts go to the cheaper model too"): each king that sleeps on with news in its digest this season
   * has it read, if its seat reads alerts, and is woken for orders if its reader judges the news needs its own mind. The
   * choice is a decision in the log, so a replay wakes the same kings; a seat that reads none is never asked.
   */
  private async alerts(engine: TurnEngine, turn: number, signal?: AbortSignal): Promise<void> {
    const S_ = this.state;
    const asked = alive(S_).filter((p) => {
      if (engine.lightAlerts(p).length === 0) return false;
      const key = `t${turn}/alerts/${p}`;
      return this.replay !== null && this.replay.has(key) ? true : !this.isReplay && this.seatOf(p).readAlerts !== undefined;
    });
    const woken = await Promise.all(
      asked.map((p) => {
        const seat = this.seatOf(p);
        const alerts = engine.lightAlerts(p);
        // What goes straight to the king's own mind wakes him without a reader's call; only light news is read for him.
        if (alerts.some((a) => a.weighty)) return this.recorded<boolean>(`t${turn}/alerts/${p}`, B, () => Promise.resolve(true));
        // A failed call wakes nobody: the news waits in the digest, as it did before anyone read it.
        return this.recorded<boolean>(`t${turn}/alerts/${p}`, B, () => this.liveReply(p, seat.readAlerts!(Views.for(S_, p), alerts, signal)), () => Promise.resolve(false), seat.label);
      }),
    );
    for (let i = 0; i < asked.length; i++)
      if (woken[i]) {
        const alerts = engine.lightAlerts(asked[i]);
        engine.wakeOnWord(asked[i], (alerts.find((a) => a.weighty) ?? alerts[0]).line);
      }
  }

  private context(req: MindRequest, engine: TurnEngine, turn: number): MindContext {
    const S_ = this.state;
    const c = char(S_, req.characterId);
    return newMindContext({
      request: req,
      self: c,
      turn,
      seed: S_.seed,
      trail: engine.trail(req.trailId),
      // Only a pitch names a price, to the court it is made to (a memory summary may be for no court at all).
      basePrice: req.task === "Pitch" ? basePrice(c, requestFor(req)) : 0,
      demand: S_.tasks.filter((t) => t.kind === "Candidates").length + engine.mindRequests.filter((r) => r.task === "Pitch" && r.characterId === c.id).length,
      // Count the entire batch, including any earlier answers already in a continued game's log.
      ...(req.task === "SpyReport"
        ? { reportNumber: engine.mindRequests.filter((r) => r.task === "SpyReport" && r.characterId === c.id && spyObservation(r) === spyObservation(req)).indexOf(req) + 1 }
        : {}),
      forgeMinCompetence: S_.config.forgeMinCompetence,
      structured: S_.config.pressMode === "structured",
      tablets: new Map(req.task === "Questioned" ? S_.tablets.filter((t) => req.copyIds.includes(t.id)).map((t) => [t.id, t.text] as const) : []),
      alive: alive(S_),
    });
  }

  private async audiences(engine: TurnEngine, turn: number, signal?: AbortSignal): Promise<void> {
    const byHost = sortBy(
      groupBy([...this.state.audiences], (a) => a.host),
      [([k]: [Power, PendingAudience[]]) => k, cmpPower],
    );
    const hostTasks = byHost.map(async ([host, group]) => {
      // A sleeping host was woken for its audiences only: its orders stand unless it reopens them, and it may send letters.
      // What it chose so far this season, in its earlier audiences and exchanges, is shown to it at each later one.
      const court = engine.isAsleep(host) ? new Court() : null;
      const runs: AudienceRun[] = [];
      for (const a of sortBy(group, [(a: PendingAudience) => idNumber(a.id), cmpNum])) runs.push(await this.openAudience(engine, a, turn, signal));
      // #806: a held king's court receives envoys by its caretaker.
      const seat: ISeat = heldKing(this.state, host) !== null ? this.caretaker : this.seatOf(host);
      // Envoys the king's standing answers cover are answered first, for it, in one exchange each.
      for (const r of runs) if (r.a.answer !== null) await this.answered(engine, r, turn, court, signal);
      // A seat that answers its whole court in one call ("One call per wake-up") is asked once for each exchange, every
      // envoy still before it together; any other answers each audience in turn, both its exchanges before the next.
      if (seat.holdCourt !== undefined) {
        for (let round = 1; round <= this.state.config.audienceRounds; round++) {
          const open = runs.filter((r) => !r.done);
          if (open.length === 0) break;
          const views = open.map((r) => this.audienceView(engine, r, round, court));
          const seen = Views.for(this.state, host);
          let batch: Promise<(HostReply | null)[]> | null = null;
          const replies: HostReply[] = [];
          for (let i = 0; i < open.length; i++)
            replies.push(
              await this.hostReply(open[i], round, views[i], seen, signal, async () => {
                batch ??= seat.holdCourt!(views, seen, signal);
                const reply = (await batch!)[i] ?? null;
                if (reply === null) throw new Error(`the reply to the court left out the envoy ${views[i].envoy.id}`);
                return reply;
              }),
            );
          for (let i = 0; i < open.length; i++) await this.exchange(engine, open[i], round, replies[i], court, signal);
        }
      } else
        for (const r of runs)
          for (let round = 1; round <= this.state.config.audienceRounds && !r.done; round++) {
            const view = this.audienceView(engine, r, round, court);
            const seen = Views.for(this.state, host);
            const reply = await this.hostReply(r, round, view, seen, signal, () => seat.hostAudience(view, seen, signal));
            await this.exchange(engine, r, round, reply, court, signal);
          }
      return runs.map((r) => r.record);
    });
    const all = sortBy((await Promise.all(hostTasks)).flat(), [(r: AudienceRecord) => idNumber(r.audienceId), cmpNum]);
    for (const record of all) engine.applyAudience(record);
    // A host that held court asleep reopens its orders now if it chose to (it is then asked for orders), or sleeps on.
    engine.courtsHeld();
  }

  /** An audience begins: the envoy presents its lord's message. */
  private async openAudience(engine: TurnEngine, a: PendingAudience, turn: number, signal?: AbortSignal): Promise<AudienceRun> {
    const S_ = this.state;
    const envoy = char(S_, a.envoyId);
    const key = `t${turn}/aud/${a.id}`;
    const keys = this.trailKeys.get(a.dispatch.trailId) ?? { audience: null, report: null };
    keys.audience = key;
    this.trailKeys.set(a.dispatch.trailId, keys);
    // What its own lord owes it, and whether he looks doomed, by what is known at the court it stands at (item 7b: news of
    // distant land travels): a motive it may weigh against an offer.
    const lord = envoy.employer;
    // Item 11a: the rest of its fee, which it forfeits if it breaks its job.
    const restDue = lord !== null && envoy.contract !== null ? Math.max(0, envoy.contract.fee - envoy.contract.advance) : 0;
    const knownHere = new Dict([...Views.knownHolders(S_, WorldMap.default, a.host).entries()].map(([k, x]) => [k, x.owner] as const));
    const doomed = lord !== null && Views.looksDoomed(knownHere, S_.eliminated.filter((x) => x === a.host || (S_.fallsHeard.tryGet(a.host) ?? []).includes(x)), lord);
    const ctx = (soFar: Exchange[], round: number, delivered: string, skim: number, giftTaken = false): EnvoyContext =>
      newEnvoyContext({
        self: envoy,
        sender: a.from,
        host: a.host,
        dispatch: a.dispatch,
        turn,
        seed: S_.seed,
        round,
        maxRounds: S_.config.audienceRounds,
        soFar,
        giftTaken,
        delivered,
        skim,
        restDue,
        employerDoomed: doomed,
        forgeMinCompetence: S_.config.forgeMinCompetence,
        audienceKey: key,
        structured: S_.config.pressMode === "structured",
        senderHolds: ownedBy(S_, a.from),
      });

    this.asked(envoy.id, turn);
    const present = await this.recorded<PresentResult>(
      `${key}/present`,
      PresentResultSchema,
      () => this.minds.present(ctx([], 0, "", 0), signal),
      () => this.fallbackMind.present(ctx([], 0, "", 0), signal),
      this.mindOf(envoy),
    );
    present.skim = clamp(present.skim, 0, a.dispatch.gold);
    // What the envoy recites, in clauses (item 8): a script envoy may have changed some; they stand only as the templates allow.
    present.clauses = checkClauses(present.clauses, a.from, a.host, turn).kept;
    // Item 12, "A go-between for hire": whoever carries the envoy's words hears them all; one in someone else's pay may
    // bend them, and only then is his mind asked (honesty costs nothing).
    const bender = engine.benderOf(a);
    if (bender !== null) {
      const req = newMindRequest({ id: `${a.id}-bridge`, task: "Bridge", characterId: bender.id, court: a.host, bridge: engine.bridgeView(a, bender, present.speech, present.clauses) });
      const bctx = this.context(req, engine, turn);
      this.asked(bender.id, turn);
      const bent = await this.recorded<MindReply>(
        `${key}/bridge`,
        MindReplySchema,
        () => this.minds.write(bctx, signal),
        () => this.fallbackMind.write(bctx, signal),
        this.mindOf(bender),
      );
      const words = bent.text.trim() !== "" ? bent.text.slice(0, MaxSpeech) : present.speech;
      const clauses = checkClauses(bent.clauses, a.from, a.host, turn).kept;
      const changed = words !== present.speech || JSON.stringify(clauses) !== JSON.stringify(present.clauses);
      present.speech = words;
      present.clauses = clauses;
      engine.bridged(a, changed);
    } else if (a.through !== null) engine.bridged(a, false);
    const record = newAudienceRecord({ audienceId: a.id, delivered: present.speech, skim: present.skim, swapInventory: present.swapInventory, clauses: [...present.clauses] });
    return { a, key, envoy, ctx, present, record, soFar: [], done: false };
  }

  /**
   * An envoy a standing answer of the host covers: the engine answers him as the answer decided, and the host's phrasing
   * call words it (the plain clauses if it has none, or the call fails). The king is not asked, and the audience ends.
   */
  private async answered(engine: TurnEngine, r: AudienceRun, turn: number, court: Court | null, signal?: AbortSignal): Promise<void> {
    const a = r.a;
    const seat: ISeat = heldKing(this.state, a.host) !== null ? this.caretaker : this.seatOf(a.host);
    const view = this.audienceView(engine, r, 1, court);
    const reply = await this.recorded<HostReply>(
      `${r.key}/host/1`,
      HostReplySchema,
      async () => {
        const x = engine.answerReply(a, view.goldWeighed);
        const clauses = engine.answerClauses(a, view.goldWeighed);
        x.speech = plainWords(clauses);
        // What it decided, in clauses, in either press (item 8): a courtesy, thanks for gold, and the tablet sealed or not.
        // In structured press they are its words, and no phrasing call is made.
        x.clauses = [clause("wellWishes")];
        if (view.goldWeighed > 0) x.clauses.push(clause("accept", { answers: "gift" }));
        if (a.dispatch.proposal !== null)
          x.clauses.push(clause(x.sealProposal ? "accept" : "refuse", { answers: a.dispatch.proposal.clauses.find(isProposal)?.kind ?? "peace" }));
        if (this.state.config.pressMode === "structured") return x;
        if (seat.phrase !== undefined)
          try {
            const words = await seat.phrase({ key: r.key, turn, host: a.host, from: a.from, envoy: r.envoy.name, clauses }, signal);
            if (words.trim().length > 0) x.speech = words;
          } catch (ex) {
            if (ex instanceof Error && ex.name === "AbortError") throw ex;
            this.errors.push(`${r.key}/phrase: ${ex instanceof Error ? ex.message : String(ex)}`);
          }
        return x;
      },
      null,
      `${seat.label}, standing answer`,
    );
    await this.exchange(engine, r, 1, reply, court, signal);
  }

  /** What the host has before it at one exchange of an audience. */
  private audienceView(engine: TurnEngine, r: AudienceRun, round: number, court: Court | null): AudienceView {
    const view: AudienceView = engine.buildAudienceView(r.a, r.present.speech, r.present.skim, r.soFar, round, r.record.rounds, r.present.swapInventory, r.present.clauses);
    if (court !== null) {
      view.ordersStand = true;
      view.reopenChosen = court.reopen;
      view.lettersSent = [...court.letters];
    }
    return view;
  }

  /** The host's answer at one exchange, recorded under its own key, or the script king's if the seat's call fails. */
  private hostReply(r: AudienceRun, round: number, view: AudienceView, seen: SeatView, signal: AbortSignal | undefined, produce: () => Promise<HostReply>): Promise<HostReply> {
    return this.recorded<HostReply>(
      `${r.key}/host/${round}`,
      HostReplySchema,
      () => this.liveReply(r.a.host, produce()),
      async () => {
        // The script king answers the envoy; marked (and logged) so that, at a court held while the seat's orders stand,
        // it decides nothing for the seat, which is then asked for orders (TurnEngine.courtsHeld).
        const stand = await this.fallbackSeat.hostAudience(view, seen, signal);
        stand.fromFallback = true;
        return stand;
      },
      this.seatOf(r.a.host).label,
    );
  }

  /** The host's answer reaches the envoy, and the envoy answers it; the audience ends when either ends it. */
  private async exchange(engine: TurnEngine, r: AudienceRun, round: number, host: HostReply, court: Court | null, signal?: AbortSignal): Promise<void> {
    const a = r.a;
    // What the host says reaches the envoy as any court could read it: its own marks for its copies of tablets, and
    // person ids, become the tablets' and the people's names (as in its letters).
    host.speech = engine.scribe(a.host, host.speech);
    host.bribeAsk = engine.scribe(a.host, host.bribeAsk);
    // The host's answer in clauses (item 8); what it asks a bribed envoy to tell its lord can only be news. In structured
    // press its clauses are its words.
    host.clauses = checkClauses(host.clauses, a.host, a.from, this.state.turn).kept;
    host.bribeClauses = checkClauses(host.bribeClauses, a.host, a.from, this.state.turn).kept.filter(isNews);
    if (this.state.config.pressMode === "structured") {
      host.speech = renderClauses(host.clauses, a.host, a.from);
      host.bribeAsk = host.bribe > 0 && host.bribeClauses.length > 0 ? `Tell your lord: ${renderClauses(host.bribeClauses, a.host, a.from)}` : "";
    }
    // Only the seat's own replies send letters or choose about its orders.
    if (court !== null && !host.fromFallback) {
      addLetters(court.letters, host.letters);
      court.reopen = court.reopen || host.reopenOrders;
    }
    // A gift it took at an earlier exchange, as the engine counts one (the first accepted): no later gift is given.
    const giftTaken = r.record.rounds.some((x) => x.host !== null && x.host.bribe > 0 && x.envoy !== null && x.envoy.acceptBribe);
    const context = r.ctx([...r.soFar], round, r.present.speech, r.present.skim, giftTaken);
    // The envoy meets only what is said and done to it: the host's letters and its choice about its orders are its own.
    const heard = asHeard(host);
    this.asked(r.envoy.id, this.state.turn);
    const reaction = await this.recorded<EnvoyReaction>(
      `${r.key}/envoy/${round}`,
      EnvoyReactionSchema,
      () => this.minds.react(context, heard, signal),
      () => this.fallbackMind.react(context, heard, signal),
      this.mindOf(r.envoy),
    );
    r.record.rounds.push(newAudienceRound({ host, envoy: reaction }));
    r.soFar.push(newExchange({ host: host.speech, envoy: reaction.speech, clauses: [...host.clauses], bribeClauses: [...host.bribeClauses] }));
    if (host.end || host.detain || reaction.acceptJob) r.done = true;
  }

  private async orders(turn: number, signal?: AbortSignal): Promise<Dict<Power, TurnSubmission>> {
    // A sleeping seat is not asked: its units hold and its scheduled orders run (the engine folds them in).
    const S_ = this.state;
    const engine = new TurnEngine(S_);
    const living = alive(S_).filter((p) => !engine.isAsleep(p));
    const views = new Dict(living.map((p) => [p, Views.for(S_, p)] as const));
    // #806: a realm's views are kept from its king's capture until he is free, for what word brings him (`captiveView`).
    for (const p of alive(S_)) {
      const k = findCharacter(S_, S_.reigns.get(p).character);
      if (k === null || k.status !== "Captured") {
        this.courtViews.delete(p);
        continue;
      }
      const kept = this.courtViews.tryGet(p) ?? [];
      kept.push(views.tryGet(p) ?? Views.for(S_, p));
      if (kept.length > 12) kept.shift();
      this.courtViews.set(p, kept);
    }
    // The seat of a held king sees what he knows; the caretaker, the court's own view.
    const seatView = (p: Power): SeatView => this.captiveView(p, views.get(p)) ?? views.get(p);
    // A shadow brain: the stand-in reads every model or file seat's view each season, asleep or awake, so that when a call
    // fails it plays a king who remembers. Its reading changes nothing in the game, so replays stay exact; a strict replay
    // asks no seat and skips it.
    // The seat's own shadow script reads it too (item 18, "Shadow scripts").
    if (!this.isReplay)
      for (const p of alive(S_).filter((p) => this.seatOf(p).canSleep === true)) {
        const view = views.tryGet(p) ?? Views.for(S_, p);
        this.fallbackSeat.observe(view);
        this.seatOf(p).observe?.(view);
      }
    // Item 16, "The royal council": every model, file or human seat whose council is on hears it in its view; asleep, its
    // advisors still read what it sees. Analysis on the seat's own view, with seeds of its own: it changes nothing in the
    // game, so a strict replay skips it.
    if (!this.isReplay)
      for (const p of alive(S_).filter((p) => this.seatOf(p).hearsCouncil === true && !S_.councilOff.includes(p))) {
        const view = views.tryGet(p);
        if (view === undefined) this.council.observe(Views.for(S_, p));
        else view.council = this.council.advise(view);
      }
    const results = await Promise.all(
      living.map((p) =>
        this.recorded<TurnSubmission>(
          `t${turn}/orders/${p}`,
          TurnSubmissionSchema,
          () => this.liveReply(p, this.seatOf(p).decide(seatView(p), signal)),
          async () => {
            // The script king stands in; the seat itself has not seen this season (its digest is kept for it).
            const stand = await this.fallbackSeat.decide(seatView(p), signal);
            stand.fromFallback = true;
            return stand;
          },
          this.seatOf(p).label,
        ),
      ),
    );
    const out = new Dict(living.map((p, i) => [p, results[i]] as const));
    // #806: a realm whose king is held is kept by the caretaker, asked whether its seat sleeps or not; the seat's own
    // orders are the captive's.
    const held = alive(S_).filter((p) => heldKing(S_, p) !== null);
    const cares = await Promise.all(held.map((p) => this.recorded<TurnSubmission>(`t${turn}/caretaker/${p}`, TurnSubmissionSchema, () => this.caretaker.decide(Views.court(S_, p), signal), null, this.caretaker.label)));
    held.forEach((p, i) => out.set(p, newTurnSubmission({ ...(out.tryGet(p) ?? newTurnSubmission()), caretaker: cares[i] })));
    return out;
  }

  /**
   * Item 17+++: the season's threads to watch, told once and kept (threads.ts): on replay read back from the record with
   * every telling anew, never told again; a record without them (an older game) has them told now.
   */
  private async threads(turn: number, signal?: AbortSignal): Promise<void> {
    let kept: Thread[] | undefined; // found only if told now: a season read back from the record finds nothing
    const found = (): Thread[] => (kept ??= findThreads(this.state, turn));
    await this.recorded<Thread[]>(threadsKey(turn), ThreadsSchema, () => this.wordThreads(found(), turn, this.state, this.narrator, signal), () => this.wordThreads(found(), turn, this.state, new TemplateNarrator()), this.narrator.label, true);
    for (let n = 1; this.replay?.has(threadsKey(turn, n)) === true; n++) await this.recorded<Thread[]>(threadsKey(turn, n), ThreadsSchema, () => Promise.resolve([]));
  }

  /** `at` is the state the season ended in, so each court's names are those it knew then (a false name exposed since stays unspoken). */
  private async wordThreads(found: readonly Thread[], turn: number, at: GameState, narrator: INarrator, signal?: AbortSignal): Promise<Thread[]> {
    const threads = found.map((t) => ({ ...t, text: "" }));
    const names = threadNames(at, threads);
    const words = await narrator.threads({ turn, threads, names }, signal);
    return threads.map((t, i) => ({ ...t, text: (words[i] ?? "").trim() || threadWords(t, names) }));
  }

  /** A season's threads as told: the first telling, then each telling anew, oldest first. */
  tellings(turn: number): Thread[][] {
    const out: Thread[][] = [];
    for (let n = 0; this.log.has(threadsKey(turn, n)); n++) out.push(this.log.tryGet<Thread[]>(threadsKey(turn, n), ThreadsSchema)!);
    return out;
  }

  /**
   * The game's owner asks for a season's threads to be told anew ("which keeps the first telling beside the new"): the
   * narrator words the same threads again, kept under a key of their own; the first telling stands.
   */
  tellThreadsAnew(turn: number, signal?: AbortSignal): Promise<Thread[][]> {
    return this.oneAtATime(async () => {
      const told = this.tellings(turn);
      if (told.length === 0) return told;
      const at = this.stateAt(turn) ?? this.state;
      await this.recorded<Thread[]>(threadsKey(turn, told.length), ThreadsSchema, () => this.wordThreads(told[0], turn, at, this.narrator, signal), () => this.wordThreads(told[0], turn, at, new TemplateNarrator()), this.narrator.label, true);
      return this.tellings(turn);
    });
  }

  /** Tellings anew run one after another in the order asked, so each takes the next key only once the one before is kept. */
  private oneAtATime<T>(tell: () => Promise<T>): Promise<T> {
    const next = this.tellingAnew.then(tell, tell);
    this.tellingAnew = next.catch(() => undefined);
    return next;
  }

  private chronicleContext(p: Power, earlier: string[] = []): ChronicleContext {
    const S_ = this.state;
    return {
      power: p,
      known: S_.events.filter((e) => e.visibleTo.includes(p)),
      scores: S_.scores.filter((s) => s.power === p),
      winners: [...S_.winners],
      lastTurn: S_.scores.length === 0 ? S_.turn : max(S_.scores, (s) => s.turn),
      earlier,
    };
  }

  private async chronicleAll(signal?: AbortSignal): Promise<void> {
    const S_ = this.state;
    this.setPhase("The scribes write the annals");
    const powers = sortBy(
      [...new Set([...alive(S_), ...S_.eliminated])],
      [(p: Power) => p, cmpPower],
    );
    const results = await Promise.all(
      powers.map(async (p) => {
        const ctx = this.chronicleContext(p);
        const text = await this.recorded<string>(chronicleKey(p), S, () => this.narrator.chronicle(ctx, signal), () => new TemplateNarrator().chronicle(ctx, signal), this.narrator.label);
        // Each telling anew the record holds, read back with the first.
        for (let n = 1; this.replay?.has(chronicleKey(p, n)) === true; n++) this.anew(p, await this.recorded<string>(chronicleKey(p, n), S, () => Promise.resolve("")));
        return [p, text] as const;
      }),
    );
    for (const [p, text] of results) this.chronicles.set(p, text);
  }

  private anew(p: Power, text: string): void {
    this.chroniclesAnew.set(p, [...(this.chroniclesAnew.tryGet(p) ?? []), text]);
  }

  /** The game's owner asks for the annals to be told anew: each court's written again beside its first telling, which stands. */
  tellChroniclesAnew(signal?: AbortSignal): Promise<void> {
    return this.oneAtATime(async () => {
      for (const p of [...this.chronicles.keys()]) {
        const earlier = [this.chronicles.get(p), ...(this.chroniclesAnew.tryGet(p) ?? [])];
        const ctx = this.chronicleContext(p, earlier);
        const key = chronicleKey(p, earlier.length);
        this.anew(p, await this.recorded<string>(key, S, () => this.narrator.chronicle(ctx, signal), () => new TemplateNarrator().chronicle(ctx, signal), this.narrator.label, true));
      }
    });
  }

  /** The state at the end of a given turn (0 = start), from the snapshots. */
  stateAt(turn: number): GameState | null {
    const json = this.snapshots.get(turn);
    return json === null ? null : deserialize<GameState>(GameStateSchema, json);
  }
}

/**
 * Structured press is required whenever the characters are script (item 8, "Two press modes"): every king writes in
 * clauses, and script envoys carry them. Each table sets it up so before its game's first season; a replay keeps the
 * press its game was played under (it is in the config the log keeps).
 */
export function pressFor(state: GameState, minds: ICharacterMind): GameState {
  if (minds.allScript === true) state.config.pressMode = "structured";
  return state;
}

function ensureVersion(header: LogHeader): void {
  const problem = GameRunner.versionProblem(header);
  if (problem !== null) throw new SaveVersionError(problem);
}

/** The record's key for a court's annals as first written, and as told anew the n-th time (from 1). */
const chronicleKey = (p: Power, anew = 0): string => (anew === 0 ? `end/chronicle/${p}` : `end/chronicle/${p}/anew${anew}`);

export class ReplaySeat implements ISeat {
  readonly label: string;
  constructor(label: string) {
    this.label = label;
  }
  decide(): Promise<TurnSubmission> {
    throw new Error("replay seat");
  }
  hostAudience(): Promise<HostReply> {
    throw new Error("replay seat");
  }
}

export class ReplayMind implements ICharacterMind {
  readonly label: string;
  constructor(label: string) {
    this.label = label;
  }
  present(): Promise<PresentResult> {
    throw new Error("replay mind");
  }
  react(): Promise<EnvoyReaction> {
    throw new Error("replay mind");
  }
  write(): Promise<MindReply> {
    throw new Error("replay mind");
  }
}

export class ReplayNarrator implements INarrator {
  readonly label: string;
  constructor(label: string) {
    this.label = label;
  }
  persona(): Promise<string> {
    throw new Error("replay narrator");
  }
  checkReport(): Promise<string> {
    throw new Error("replay narrator");
  }
  chronicle(): Promise<string> {
    throw new Error("replay narrator");
  }
  threads(): Promise<string[]> {
    throw new Error("replay narrator");
  }
}

