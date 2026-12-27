/**
 * The one game this tab is playing or watching, held in the engine's worker: the runner, the human seats (answered from the
 * page), autoplay and autosave to IndexedDB. The page's own choices (whose eyes, which season) stay in the page.
 */
import {

  AudienceViewSchema,
  canPlayOn,
  crownedIn,
  Dict,
  HostReplySchema,
  SeatViewSchema,
  TurnSubmissionSchema,
  dateLabel,
  deserialize,
  fmt,
  groupBy,
  land,
  newGame,
  serialize,
  type AudienceView,
  type GameState,
  type HostReply,
  type Power,
  type SeatView,
  type TurnSubmission,
  type GameConfig,
  ownLand,
} from "@amarna/engine";
import { GameLog, GameRunner, ReplayExhaustedError, ScriptLeader, exportJsonl, pressFor, realNames, threadsFor, type ISeat, type SeasonFallbacks, type SnapshotDelta } from "@amarna/game";
import { AnthropicId, BatchTransport, SdkBatchService, SdkTransport, SimulatedApi, UnsentCallError, buildSeats, checkJobs, providersFor, type Provider } from "@amarna/llm";
import { framesSince, toWire, type SeasonFrame, type WireFrame } from "./frames.ts";
import { SessionBudget } from "./budget.ts";
import { PageGate } from "./page-gate.ts";
import type { FromWorker, Keys, Live, Pending, ToWorker } from "./protocol.ts";
import { choicesOf, fallenSeesAll, playerOut, handLimitNeeded, newSettings, settingsFromHeader, toConfig, type GameSettings, type TableSettings } from "./settings.ts";
import { saveLog, savedBatches } from "./storage.ts";

/** A human seat whose decisions the page makes: the worker asks, the page answers by message. */
class PageSeat implements ISeat {
  readonly label = "Human";
  /**
   * Item 17b: the player's king is dead, and his game with him; his heir's seat is played by a script from then on, as any
   * seat the player did not take.
   */
  out = false;
  /** A human may sleep too (item 9+a): ending a turn with a sleep, he is woken by the same triggers as any seat, or by himself. */
  get canSleep(): boolean {
    return !this.out;
  }
  /** Item 16: a human hears the royal council, on by default; he may turn it off. */
  get hearsCouncil(): boolean {
    return !this.out;
  }
  /** Set when the player asks to wake: read once, by the runner's next season. */
  wakeNow = false;
  orders: { view: SeatView; resolve: (s: TurnSubmission) => void } | null = null;
  audience: { view: AudienceView; court: SeatView; resolve: (r: HostReply) => void } | null = null;
  private readonly changed: () => void;
  private readonly heir: ISeat;
  constructor(changed: () => void, heir: ISeat) {
    this.changed = changed;
    this.heir = heir;
  }
  decide(view: SeatView): Promise<TurnSubmission> {
    // Played by a script from now, every season: it never sleeps (item 17b).
    if (this.out) return this.heir.decide(view).then((s) => ({ ...s, stayAwake: true }));
    // Asked for orders, it is awake: a wish to wake made in the same season is spent.
    this.wakeNow = false;
    return new Promise((resolve) => {
      this.orders = { view, resolve };
      this.changed();
    });
  }
  hostAudience(view: AudienceView, court: SeatView): Promise<HostReply> {
    if (this.out) return this.heir.hostAudience(view, court);
    return new Promise((resolve) => {
      this.audience = { view, court, resolve };
      this.changed();
    });
  }
  wakeRequested(): boolean {
    const w = this.wakeNow;
    this.wakeNow = false;
    return w;
  }
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** "3 of 12 model decisions fell back to scripts this season: Hatti's orders (Anthropic API 400: ...); ..." */
export function fallbackLine(f: SeasonFallbacks): string {
  const cut = (x: string): string => (x.length > 160 ? x.slice(0, 157) + "..." : x);
  const why = f.fallen.slice(0, 3).map((x) => `${x.key} (${cut(x.reason)})`);
  return `${f.fallen.length} of ${f.asked} model decisions fell back to scripts this season: ${why.join("; ")}${f.fallen.length > 3 ? "; and more" : ""}.`;
}

/**
 * The state as the page gets it: without the drawn last season, which nothing shown may read (build order item 6a). The two
 * members are redacted from the stream's pieces, their closing bracket and comma kept so the JSON stands.
 */
export function redactForPage(piece: string): string | null {
  const m = /^([\]}]?,?)"final(?:Season|ByCap)":[^,]*,?$/u.exec(piece);
  return m === null ? null : m[1];
}

export class SessionCore {
  private runner: GameRunner | null = null;
  private budget: SessionBudget | null = null;
  private deferredCheck: (() => Promise<boolean>) | null = null;
  private settings: GameSettings = newSettings();
  private humans = new Map<Power, PageSeat>();
  private busy = false;
  private auto = false;
  private readOnly = false;
  /** The turn the game stood at when its log was last saved (Live.savedTurn): a reload resumes from there. */
  private savedTurn = -1;
  /** Item 17+++: auto-play runs one season ahead of what the page shows, and no further. */
  private readonly page = new PageGate();
  private error: string | null = null;
  private notice: string | null = null;
  private gameId = "";
  private generation = 0;
  private stateVersion = 0;
  /** The stream of the state not yet sent to the page (protocol.ts, Live.states). */
  private states: SnapshotDelta[] = [];
  /** The frames not yet sent to the page, and how many were taken in all with the last of them: the page keeps the history. */
  private frames: SeasonFrame[] = [];
  private framesTaken = 0;
  private lastFrame: SeasonFrame | null = null;
  /** The last frame sent to the page, which the next is sent as a difference from. */
  private sentFrame: SeasonFrame | null = null;
  private resetPending = false;
  private fallTold = false;
  private fallenToGod = false;
  private abort = new AbortController();
  private queued = false;

  private readonly post: (m: FromWorker) => void;
  constructor(post: (m: FromWorker) => void) {
    this.post = post;
  }

  // ---------------------------------------------------------------- updates to the page

  private catchUp(): void {
    if (this.runner === null) return;
    this.states.push(...this.runner.snapshots.takeDeltas());
    const fresh = framesSince(this.framesTaken, this.lastFrame, this.runner);
    if (fresh.length === 0) return;
    this.frames.push(...fresh);
    this.framesTaken += fresh.length;
    this.lastFrame = fresh[fresh.length - 1];
  }

  private changed = (): void => {
    this.stateVersion++;
    this.catchUp();
    this.tellFall();
    this.notifySoon();
  };

  /** Sends one update for every change made in the stretch of work before it. */
  private notifySoon(): void {
    if (this.queued) return;
    this.queued = true;
    setTimeout(() => {
      this.queued = false;
      this.notify();
    }, 0);
  }

  private notify(): void {
    const r = this.runner;
    const pending: Pending[] = [];
    for (const [power, seat] of this.humans)
      pending.push({
        power,
        orders: seat.orders !== null ? serialize(SeatViewSchema, seat.orders.view) : null,
        audience: seat.audience !== null ? { view: serialize(AudienceViewSchema, seat.audience.view), court: serialize(SeatViewSchema, seat.audience.court) } : null,
      });
    const live: Live = {
      hasRunner: r !== null,
      generation: this.generation,
      states: this.states,
      phase: r?.phase ?? "",
      busy: this.busy,
      auto: this.auto,
      readOnly: this.readOnly,
      ended: r?.state.ended ?? false,
      canPlayOn: r !== null && !this.readOnly && canPlayOn(r.state),
      turn: r?.state.turn ?? 0,
      savedTurn: this.savedTurn,
      errors: r === null ? [] : r.errors.slice(-8),
      errorCount: r?.errors.length ?? 0,
      error: this.error,
      notice: this.notice,
      cost: r?.log.totalCost ?? 0,
      costUnknown: r?.log.costUnknown ?? false,
      settings: this.settings,
      config: r?.state.config ?? null,
      risen: r === null ? [] : r.state.risen,
      crowned: r === null ? [] : crownedIn(r.state),
      names:
        r === null
          ? { claims: [], given: [], heard: [], fallen: [], falls: [] }
          : {
              claims: [...r.state.names],
              given: [...r.state.nameGiven].map(([k, m]) => [k, [...m]] as [string, [string, string][]]),
              // The registry needs only the claims heard: a claimant known by his own land's name needs no entry.
              heard: [...r.state.namesHeard]
                .map(([k, m]) => [k, [...m].filter(([q, h]) => h.name !== ownLand(q)).map(([q, h]) => [q, { name: h.name }])] as [string, [string, { name: string }][]])
                .filter(([, m]) => m.length > 0),
              // The falls the page's seat has heard of: the one human seat's, whose court the page names things as.
              falls: this.humans.size === 1 ? [...this.humans.keys()].map((h) => [h, r.state.fallsHeard.tryGet(h) ?? []] as [string, string[]]) : [],
              fallen: [...r.state.eliminated],
            },
      seats: r === null ? {} : Object.fromEntries([...r.log.header.seats]),
      snapshots: r?.snapshots.length ?? 0,
      chronicles: r === null ? {} : Object.fromEntries([...r.chronicles]),
      chroniclesAnew: r === null ? {} : Object.fromEntries([...r.chroniclesAnew]),
      humans: [...this.humans.keys()],
      humansAsleep: r === null ? [] : [...this.humans.keys()].filter((p) => r.state.sleep.tryGet(p)?.asleep === true),
      pending,
      gameId: this.gameId,
      fallenToGod: this.fallenToGod,
      trailAuthors: r === null ? {} : Object.fromEntries(r.state.trails.map((t) => [t.id, r.trailAuthors(t)] as const)),
      fallbacks: r === null ? [] : this.fallbacksUpTo(r),
    };
    // Each frame as sent leaves out what equals the frame sent before it (toWire).
    const frames: WireFrame[] = [];
    let before = this.resetPending ? null : this.sentFrame;
    for (const f of this.frames) {
      frames.push(toWire(f, before));
      before = f;
    }
    if (this.frames.length > 0) this.sentFrame = this.frames[this.frames.length - 1];
    this.post({ type: "update", live, frames, reset: this.resetPending });
    this.frames = [];
    this.states = [];
    this.resetPending = false;
  }

  /**
   * Each season played, with its fallbacks: a played season's are final, so they are counted once and kept (item 17a: counting
   * every season again at every update scanned the whole log many times a season).
   */
  private fallbacksKept: ({ turn: number } & SeasonFallbacks)[] = [];
  private fallbacksFor: GameRunner | null = null;
  private fallbacksUpTo(r: GameRunner): ({ turn: number } & SeasonFallbacks)[] {
    if (this.fallbacksFor !== r) {
      this.fallbacksFor = r;
      this.fallbacksKept = [];
    }
    const played = Math.max(0, r.state.turn - 1);
    if (this.fallbacksKept.length > played) this.fallbacksKept = this.fallbacksKept.slice(0, played);
    while (this.fallbacksKept.length < played) {
      const turn = this.fallbacksKept.length + 1;
      this.fallbacksKept.push({ turn, ...r.fallbacksIn(turn) });
    }
    return this.fallbacksKept;
  }

  // ---------------------------------------------------------------- the fall of the human seats

  /** Once every human seat has fallen, the players are told their game is over (in god view if the table allows it). */
  private tellFall(): void {
    const r = this.runner;
    if (this.fallTold || r === null || this.humans.size === 0) return;
    const humans = [...this.humans.keys()];
    // Item 17b: a player whose king has died is out, his heir's seat played by a script.
    for (const [p, seat] of this.humans) if (!seat.out && playerOut(r.state, p) && !r.state.eliminated.includes(p)) seat.out = true;
    if (!humans.every((p) => playerOut(r.state, p))) return;
    this.fallTold = true;
    const who = humans.map(land).join(" and ");
    const how = humans.every((p) => r.state.eliminated.includes(p)) ? `The kingdom of ${who} has fallen` : `The king of ${who} is dead`;
    if (fallenSeesAll(r.state, humans)) {
      this.fallenToGod = true;
      this.notice = `${how}: your game is over. You watch the rest of the game in god view, seeing everything.`;
    } else this.notice = `${how}: your game is over. You watch the rest of the game with what your court knew when it ended.`;
  }

  // ---------------------------------------------------------------- building a game

  /** The providers of the models in use, each with its own key (held here, in memory, by provider id). */
  private providers(settings: GameSettings, keys: Keys): Provider[] | null {
    const choices = choicesOf(settings);
    if (!choices.usesModels) return null;
    if (settings.simulateApi) {
      const api = new SimulatedApi();
      api.reportUsage = false;
      return providersFor(choices, null, {}, undefined, api);
    }
    const anthropic = (keys[AnthropicId] ?? "").trim();
    const live = anthropic.length > 0 ? new SdkTransport(anthropic) : null;
    // In the background, Anthropic's calls go by its batch service; other providers' stay live.
    const transport = live !== null && settings.background ? new BatchTransport(new SdkBatchService(live), live, savedBatches) : live;
    return providersFor(choices, transport, keys);
  }

  private build(settings: GameSettings, state: GameState, keys: Keys, table?: TableSettings | null, history?: GameLog) {
    const budget = new SessionBudget(settings, table, history);
    const providers = this.providers(settings, keys)?.map((p) => budget.guard(p)) ?? null;
    const set = buildSeats(budget.choices, state, providers, () => budget.log);
    this.humans.clear();
    const seats = new Dict<Power, ISeat>();
    for (const [p, seat] of set.seats) {
      if (seat.label === "Human") {
        const h = new PageSeat(() => this.changed(), new ScriptLeader(state.seed));
        this.humans.set(p, h);
        seats.set(p, h);
      } else seats.set(p, seat);
    }
    return { ...set, seats, budget };
  }

  private fresh(): void {
    this.stop();
    this.runner = null;
    this.budget = null;
    this.deferredCheck = null;
    this.gameId = "";
    this.humans.clear();
    this.busy = false;
    this.readOnly = true;
    this.error = null;
    this.notice = null;
    this.frames = [];
    this.states = [];
    this.savedTurn = -1;
    this.framesTaken = 0;
    this.lastFrame = null;
    this.sentFrame = null;
    this.page.reset();
    this.resetPending = true;
    this.generation++;
    this.fallTold = false;
    this.fallenToGod = false;
  }

  private stamp(): string {
    const d = new Date();
    const pad = (n: number): string => String(n).padStart(2, "0");
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
  }

  /** The check at setup: each model's schemas compiled once against its provider, before the game begins. */
  private async check(built: ReturnType<typeof buildSeats>, settings: GameSettings, config: GameConfig): Promise<boolean> {
    if (built.client === null) return true;
    const signal = this.abort.signal;
    this.notice = "Checking the models with their providers…";
    this.notify();
    try {
      await built.client.check(checkJobs(choicesOf(settings), config), signal);
      if (signal.aborted) return false;
      this.notice = null;
      return true;
    } catch (e) {
      if (signal.aborted) return false;
      this.notice = null;
      this.error = e instanceof Error ? e.message : String(e);
      this.notify();
      return false;
    }
  }

  async start(settings: GameSettings, keys: Keys): Promise<void> {
    this.fresh();
    const signal = this.abort.signal;
    this.settings = settings;
    this.readOnly = false;
    const state = newGame(settings.seed, toConfig(settings));
    let built;
    try {
      built = this.build(settings, state, keys);
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      this.notify();
      return;
    }
    // The press first (item 8), so that the check at setup sends the schemas the game will use.
    pressFor(state, built.minds);
    if (!(await this.check(built, settings, state.config)) || signal.aborted) return;
    this.budget = built.budget;
    const r = new GameRunner(state, built.seats, built.minds, built.narrator, { log: this.budget.log, jobs: this.budget.jobs });
    this.runner = r;
    r.snapshots.redact = redactForPage;
    r.writeChronicles = settings.chronicles;
    r.changed.push(this.changed);
    this.gameId = `game-${settings.seed}-${this.stamp()}`;
    this.busy = true;
    this.notify();
    try {
      await r.prepare(signal);
    } catch (e) {
      if (!signal.aborted) this.error = e instanceof Error ? e.message : String(e);
    } finally {
      if (this.runner === r) this.busy = false;
    }
    if (signal.aborted) return;
    await this.save();
    if (signal.aborted) return;
    this.changed();
    if (this.humans.size > 0) this.setAuto(true);
  }

  /** Loads a log: replays it fully for the timeline; optionally continues it with live seats. */
  async load(text: string, continuePlay: boolean, keys: Keys, table: TableSettings | null = null, id: string | null = null): Promise<void> {
    this.fresh();
    const signal = this.abort.signal;
    const generation = this.generation;
    let log: GameLog;
    try {
      log = GameLog.fromJsonl(text);
    } catch (e) {
      this.error = `That file is not a game log: ${e instanceof Error ? e.message : String(e)}`;
      this.notify();
      return;
    }
    // A game saved under other rules would not play out the same: say so plainly instead of failing midway.
    const problem = GameRunner.versionProblem(log.header);
    if (problem !== null) {
      this.error = problem;
      this.notify();
      return;
    }
    this.busy = true;
    this.notify();
    // Only the page's own update can resume over an existing browser save. A file gets a new game of its own.
    const target = table?.savedHere === true ? id : null;
    const gameId = target || `game-${log.header.seed}-loaded-${this.stamp()}-${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
    try {
      if (continuePlay) {
        if (!(await this.resume(log, keys, table, gameId))) return;
      } else await this.replay(log, table, signal);
      if (signal.aborted) return;
      this.gameId = gameId;
    } catch (e) {
      if (signal.aborted) return;
      if (continuePlay) {
        this.runner = null;
        this.budget = null;
        this.deferredCheck = null;
        this.humans.clear();
        this.notice = null;
      }
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      if (this.generation === generation) {
        this.busy = false;
        this.changed();
      }
    }
    if (continuePlay && this.humans.size > 0) this.setAuto(true);
  }

  private async replay(log: GameLog, table: TableSettings | null, signal: AbortSignal): Promise<void> {
    this.settings = settingsFromHeader(log.header, table);
    const r = GameRunner.forReplay(log);
    this.runner = r;
    r.snapshots.redact = redactForPage;
    r.changed.push(this.changed);
    r.writeChronicles = log.hasChronicles;
    await r.prepare(signal);
    try {
      while (!signal.aborted && (await r.playTurn(signal))) {
        /* the whole log */
      }
    } catch (e) {
      if (!(e instanceof ReplayExhaustedError)) throw e;
      if (!signal.aborted) this.notice = `The log ends during ${dateLabel(r.state.turn)}; showing the game up to there.`;
    }
  }

  /** Restore the timeline before live play or a save may replace anything. */
  private async resume(log: GameLog, keys: Keys, table: TableSettings | null, id: string): Promise<boolean> {
    const signal = this.abort.signal;
    const { header } = log;
    const settings = settingsFromHeader(header, table, true);
    const built = this.build(settings, newGame(header.seed, header.config), keys, table, log);
    const r = GameRunner.resume(log, built.seats, built.minds, built.narrator, built.budget.log);
    const check = () => this.check(built, settings, header.config);
    if (built.budget.reached) this.deferredCheck = check;
    else if (!(await check()) || signal.aborted) return false;
    this.runner = r;
    this.settings = settings;
    this.budget = built.budget;
    this.readOnly = true;
    if (table?.savedHere !== true || settings.budgetUsd !== built.budget.choices.spending.limitUsd) this.setLimit(built.budget.choices.spending.limitUsd);
    r.snapshots.redact = redactForPage;
    r.changed.push(this.changed);
    // A completed age without annals was saved with them switched off. Only fill in missing parts of an existing set.
    r.writeChronicles = log.hasChronicles;
    try {
      await this.restoreTurns(r, log, signal);
    } catch (e) {
      await this.keepAttempts(r, log, built.budget, id);
      throw e;
    }
    if (signal.aborted) return false;
    r.log.keepRemaining(log);
    // There may be no next season. Keep a recovered answer and its bill before enabling any more play.
    if (r.log.calls.length > log.calls.length || r.log.decisions.some(({ key }) => !log.has(key))) {
      const saved = await this.writeGame(r, id, "recovered");
      if (signal.aborted) return false;
      if (!saved) {
        // Keep this record available for export under the usual rules, without letting it spend again.
        this.gameId = id;
        this.notice = null;
        const risk = r.log.totalCost > log.totalCost ? " Reopening the old record may repeat charges." : "";
        this.error = `This browser could not save the recovered game. It is now read-only.${risk} If available, use Export log with calls before leaving.`;
        return false;
      }
      this.savedTurn = r.state.turn;
    }
    if (!r.state.ended && r.state.ageEndedTurn === null) r.writeChronicles = settings.chronicles;
    built.budget.restoring = false;
    this.readOnly = false;
    this.notice = null;
    return true;
  }

  private async restoreTurns(r: GameRunner, log: GameLog, signal: AbortSignal): Promise<void> {
    await r.prepare(signal);
    signal.throwIfAborted();
    this.notice = "Replaying the saved seasons…";
    for (;;) {
      if (r.state.ended && log.has(`t${r.state.turn}/play-on`)) await r.playOn();
      if (r.state.ended || !log.hasSeason(r.state.turn)) break;
      await r.playTurn(signal);
      signal.throwIfAborted();
    }
  }

  /** A retry may be the first call that cannot start. Keep what was already paid for without losing later saved answers. */
  private async keepAttempts(r: GameRunner, source: GameLog, budget: SessionBudget, id: string): Promise<void> {
    await budget.settle();
    await r.settleAnswers();
    if (r.log.calls.length === source.calls.length) return;
    r.log.keepRemaining(source);
    const spent = fmt(r.log.totalCost, "0.00");
    const meta = `Seed ${r.state.seed}, interrupted at ${dateLabel(r.state.turn)}, $${spent} spent`;
    if (!(await saveLog(id, meta, exportJsonl(r.log)))) throw new Error(`Restoration stopped after $${spent} in spending. This browser could not save the new charges.`);
    const advice = budget.reached ? "Set a higher limit before continuing." : "Check the game before continuing.";
    throw new Error(`Restoration stopped after $${spent} in spending. Find the interrupted game under Saved games and replays. ${advice}`);
  }

  /** No provider sees a game that is already at its cap. Before spending again, run the usual setup checks once. */
  private async checkedForRaise(r: GameRunner, amount: number): Promise<boolean> {
    if (this.deferredCheck === null || amount <= r.log.totalCost) return true;
    this.busy = true;
    const ok = await this.deferredCheck();
    if (this.runner !== r) return false;
    this.busy = false;
    if (ok) this.deferredCheck = null;
    else this.notify();
    return ok;
  }

  // ---------------------------------------------------------------- playing

  get canPlay(): boolean {
    return this.runner !== null && !this.busy && !this.readOnly && !this.runner.state.ended && !this.auto;
  }

  async step(): Promise<void> {
    const r = this.runner;
    if (r === null || this.busy || this.readOnly || r.state.ended) return;
    if (this.pauseAtLimit(r)) return;
    this.busy = true;
    this.notify();
    let played = false;
    // Kept now: a new or loaded game replaces the controller (stop), and this step's game is then not the current one.
    const signal = this.abort.signal;
    try {
      await r.playTurn(signal);
      played = true;
    } catch (e) {
      if (!signal.aborted) {
        this.error = e instanceof Error ? e.message : String(e);
        this.auto = false;
      }
    } finally {
      if (this.runner === r) {
        this.busy = false;
        this.changed();
      }
    }
    // The season is shown first; the save (the whole log, to IndexedDB) follows.
    if (played && this.runner === r) {
      await sleep(1);
      if (this.runner === r) await this.save();
    }
  }

  private pauseAtLimit(r: GameRunner): boolean {
    if (!this.budget?.reached) return false;
    this.notice = `Paused: this game has spent $${fmt(r.log.totalCost, "0.00")}, reaching its budget of $${fmt(this.settings.budgetUsd, "0.00")}. Raise the budget to continue.`;
    this.auto = false;
    this.notify();
    return true;
  }

  /** Plays on into an open age after the age has ended ("An open age"); the game then never ends by itself. */
  async playOn(budgetUsd: number | null = null): Promise<void> {
    const r = this.runner;
    if (r === null || this.busy || this.readOnly) return;
    // An open age with model-played seats plays on only once the table has set its spending limit by hand, above what
    // the game has spent so far ("An open age").
    if (handLimitNeeded(this.settings)) {
      if (budgetUsd === null || !Number.isFinite(budgetUsd) || budgetUsd <= r.log.totalCost) {
        this.notice = `To play on into an open age, set by hand the spending limit at which the game pauses, above the $${fmt(r.log.totalCost, "0.00")} it has spent.`;
        this.notify();
        return;
      }
    }
    if (!canPlayOn(r.state)) return;
    if (budgetUsd !== null && (!(await this.checkedForRaise(r, budgetUsd)) || this.runner !== r)) return;
    if (!(await r.playOn()) || this.runner !== r) return;
    if (budgetUsd !== null && handLimitNeeded(this.settings)) this.setLimit(budgetUsd);
    this.changed();
    await this.save();
  }

  private setLimit(budgetUsd: number): void {
    this.settings = { ...this.settings, budgetUsd };
    this.budget?.setLimit(budgetUsd);
  }

  private async raiseBudget(by: number): Promise<void> {
    const r = this.runner;
    const amount = this.settings.budgetUsd + by;
    if (this.readOnly || this.busy || r === null || !Number.isFinite(amount) || by <= 0) return;
    if (!(await this.checkedForRaise(r, amount)) || this.runner !== r) return;
    this.setLimit(amount);
    this.notice = null;
    this.notify();
    await this.save();
  }

  setAuto(on: boolean): void {
    if (this.auto === on) return;
    this.auto = on;
    this.notify();
    this.page.wake();
    if (on) void this.loop();
  }

  private humanAwake(): boolean {
    const r = this.runner;
    return r !== null && [...this.humans.keys()].some((p) => r.state.sleep.tryGet(p)?.asleep !== true);
  }

  private async loop(): Promise<void> {
    while (this.auto && this.runner !== null && !this.runner.state.ended && !this.readOnly) {
      const turn = this.runner.state.turn;
      await this.step();
      if (!this.auto) break;
      // Fallbacks are never silent: past the table's share, the game pauses and says why.
      const f = this.runner?.fallbacksIn(turn);
      const share = this.settings.pauseFallbackShare ?? 0.5;
      if (f !== undefined && share > 0 && f.asked > 0 && f.fallen.length / f.asked > share) {
        this.notice = `Paused: ${fallbackLine(f)} That is more than the ${Math.round(share * 100)}% this table allows, so the game waits for you. Play on with the next season, or change the setup.`;
        this.auto = false;
        break;
      }
      await this.page.wait(
        () => this.auto,
        () => this.page.ready(this.framesTaken, !this.humanAwake()),
      );
    }
    this.auto = false;
    this.notify();
  }

  stop(): void {
    this.auto = false;
    this.page.wake();
    this.abort.abort();
    this.abort = new AbortController();
  }

  /**
   * Item 17+++: a season's threads for one pair of eyes, as first told and as told anew. Telling anew is the game's owner's:
   * a replay of a loaded record is read only, so it only reads.
   */
  private async threads(id: number, turn: number, viewer: Power | null, anew: boolean): Promise<void> {
    const r = this.runner;
    if (r === null) return this.post({ type: "threads", id, tellings: [] });
    const tellings = anew && !this.readOnly ? await r.tellThreadsAnew(turn, this.abort.signal) : r.tellings(turn);
    this.post({ type: "threads", id, tellings: tellings.map((told) => threadsFor(told, viewer)) });
    if (anew && !this.readOnly && this.runner === r) await this.save();
  }

  /** Item 17+++: the annals told anew at the game's owner's asking, beside the first telling. */
  private async chroniclesAnew(): Promise<void> {
    const r = this.runner;
    const budget = this.budget;
    if (r === null || this.readOnly || r.chronicles.size === 0 || budget === null) return;
    if (budget.paidNarrator && this.pauseAtLimit(r)) return;
    budget.retellings++;
    try {
      await r.tellChroniclesAnew(this.abort.signal);
    } catch (e) {
      if (this.runner !== r) return;
      if (!(e instanceof UnsentCallError) || !this.pauseAtLimit(r)) throw e;
    } finally {
      budget.retellings--;
    }
    if (this.runner !== r) return;
    this.notify();
    await this.save();
  }

  private writeGame(r: GameRunner, id: string, kind: "ordinary" | "recovered" = "ordinary"): Promise<boolean> {
    const seats = groupBy([...r.log.header.seats.values()], (x) => x)
      // "Script bot for 47 seats, Human (you) for 1 seat": who plays, then how many seats, never "47 Script bot".
      .map(([k, g]) => `${k} for ${g.length} ${g.length === 1 ? "seat" : "seats"}`)
      .join(", ");
    const recovery = kind === "recovered" ? "recovered at " : "";
    const meta = `Seed ${r.state.seed}, ${recovery}${dateLabel(r.state.turn)}${r.state.ended ? " (ended)" : ""}, ${seats}`;
    return saveLog(id, meta, r.log.toJsonl());
  }

  async save(): Promise<void> {
    const r = this.runner;
    if (r === null || this.readOnly) return;
    const turn = r.state.turn;
    if ((await this.writeGame(r, this.gameId)) && this.runner === r) {
      this.savedTurn = turn;
      this.notifySoon();
    }
  }

  // ---------------------------------------------------------------- messages

  async handle(m: ToWorker): Promise<void> {
    switch (m.type) {
      case "start":
        return this.start(m.settings, m.keys);
      case "load":
        return this.load(m.text, m.continuePlay, m.keys, m.table, m.id ?? null);
      case "step":
        return this.step();
      case "auto":
        return this.setAuto(m.on);
      case "simulate":
        this.page.free = m.on;
        return this.page.wake();
      case "played":
        if (m.generation === this.generation) this.page.told(m.index);
        return;
      case "budget":
        return this.raiseBudget(m.by);
      case "playOn":
        return this.playOn(m.budgetUsd);
      case "stop":
        return this.stop();
      case "clear":
        this.error = null;
        this.notice = null;
        return this.notify();
      case "orders": {
        const seat = this.humans.get(m.power);
        const pending = seat?.orders;
        if (seat === undefined || pending === null || pending === undefined) return;
        seat.orders = null;
        pending.resolve(deserialize<TurnSubmission>(TurnSubmissionSchema, m.json));
        return this.changed();
      }
      case "wake": {
        const seat = this.humans.get(m.power);
        if (seat !== undefined) seat.wakeNow = true;
        return this.changed();
      }
      case "answer": {
        const seat = this.humans.get(m.power);
        const pending = seat?.audience;
        if (seat === undefined || pending === null || pending === undefined) return;
        seat.audience = null;
        pending.resolve(deserialize<HostReply>(HostReplySchema, m.json));
        return this.changed();
      }
      case "export":
        return this.post({ type: "export", id: m.id, name: `${this.gameId}.jsonl`, text: this.runner !== null ? exportJsonl(this.runner.log, m.parts, realNames(this.runner.state)) : "" });
      case "mind":
        return this.post({ type: "mind", id: m.id, pages: this.runner?.log.minds.at(m.who, m.turn) ?? [] });
      case "threads":
        return this.threads(m.id, m.turn, m.viewer, m.anew);
      case "chroniclesAnew":
        return this.chroniclesAnew();
    }
  }
}

