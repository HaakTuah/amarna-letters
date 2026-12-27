/**
 * The table's limit, shared by the meter, the pacing of model decisions and the saved game.
 * Last line: yes
 * Done: an imported game cannot authorize spending, and a missing answer cannot start a paid call at the limit during restoration.
 */
import { GameLog } from "@amarna/game";
import { PriceTable, UnsentCallError, narratorModel, startProblem, type ApiResult, type Provider, type SeatChoices } from "@amarna/llm";
import { choicesOf, type GameSettings, type TableSettings } from "./settings.ts";

const positive = (v: number | undefined): v is number => v !== undefined && Number.isFinite(v) && v > 0;

function free(prices: PriceTable, model: string): boolean {
  const p = prices.for(model);
  return p !== null && p.input === 0 && p.output === 0 && p.cacheRead === 0;
}

/** An empty field cancels the entry. A positive amount is in dollars, with the start page's usual minimum. */
export function editedLimit(text: string): number | undefined {
  const amount = Number(text);
  return positive(amount) ? Math.max(0.5, amount) : undefined;
}

/** Only a still-visible, hand-entered limit for priced play can authorize continuing a file. */
export function retainedLimit(settings: GameSettings, entered?: number): number | undefined {
  if (!positive(entered) || settings.budgetUsd !== entered || settings.simulateApi) return undefined;
  const choices = choicesOf(settings);
  const prices = new PriceTable(choices.prices);
  if (choices.models.every((m) => free(prices, m)) || startProblem(choices, entered) !== null) return undefined;
  return entered;
}

/** An estimate of zero may mean there is no price to estimate from. Every paid web game needs a limit. */
export function budgetProblem(choices: SeatChoices, simulated: boolean): string | null {
  if (simulated) return null;
  const limit = choices.spending.limitUsd;
  if (positive(limit)) return startProblem(choices, limit);
  const prices = new PriceTable(choices.prices);
  if (choices.models.every((model) => free(prices, model))) return null;
  return "Set a price for each model and a spending limit before playing. Set the price to zero for a free local model.";
}

/** Earlier simulations could store a positive cap. With no recorded spend, that cap is only a suggestion. */
function continuedLimit(history: GameLog, settings: GameSettings, table?: TableSettings | null): number {
  if (history.costUnknown) throw new Error("Part of this game's spending is unknown. Watch the replay or use a save with all the charges.");
  const entered = table?.budgetUsd;
  if (positive(entered)) return entered;
  if (entered === undefined && table?.savedHere === true && positive(settings.budgetUsd)) {
    if (history.totalCost > 0) return settings.budgetUsd;
    throw new Error(`This game has no recorded spending. It may have been simulated. Its earlier limit was $${settings.budgetUsd}. Choose a paid preset and enter a limit by hand to continue, or watch the replay for free.`);
  }
  throw new Error("Choose a paid preset and enter a positive spending limit on the start page before continuing. Only costs recorded in the game count towards it.");
}

/** Both page and worker check the same choices before looking for a key or contacting a provider. */
export function checkedBudget(settings: GameSettings, table?: TableSettings | null, history?: GameLog) {
  const choices = choicesOf(settings);
  if (history !== undefined && table?.simulateApi && choices.usesModels)
    throw new Error("Simulate the API is on. Turn it off to continue with this game's models, or watch the replay for free.");
  const prices = new PriceTable(choices.prices);
  const paid = !settings.simulateApi && choices.models.some((m) => !free(prices, m));
  if (history !== undefined) choices.spending.limitUsd = paid ? continuedLimit(history, settings, table) : 0;
  const problem = budgetProblem(choices, settings.simulateApi);
  if (problem !== null) throw new Error(problem);
  return { choices, prices, paid };
}

export class SessionBudget {
  readonly choices: SeatChoices;
  readonly log = new GameLog();
  private readonly prices: PriceTable;
  private readonly paid: boolean;
  private readonly pending = new Set<Promise<ApiResult>>();
  private stopped = false;
  restoring: boolean;
  retellings = 0;

  constructor(settings: GameSettings, table?: TableSettings | null, history?: GameLog) {
    const { choices, prices, paid } = checkedBudget(settings, table, history);
    this.choices = choices;
    this.prices = prices;
    this.paid = paid;
    this.restoring = history !== undefined;
  }

  get reached(): boolean {
    return this.paid && (this.log.costUnknown || this.log.totalCost >= this.choices.spending.limitUsd);
  }

  get paidNarrator(): boolean {
    const model = narratorModel(this.choices.narrator);
    return this.paid && model !== null && !free(this.prices, model);
  }

  /** A free or simulated game does not authorize a later switch to paid calls. */
  get jobs(): string {
    if (this.paid || this.choices.spending.limitUsd === 0) return this.choices.jobs;
    const copy = this.choices.copy();
    copy.spending.limitUsd = 0;
    return copy.jobs;
  }

  setLimit(amount: number): void {
    this.choices.spending.limitUsd = amount;
    this.log.header.jobs = this.jobs;
  }

  /** Other answers may already be in flight when one hits the limit. Include their bills in the recovery record. */
  async settle(): Promise<void> {
    this.stopped = true;
    await Promise.allSettled(this.pending);
  }

  /** A refusal before dispatch must neither charge an attempt nor let the script take the missing decision. */
  guard(provider: Provider): Provider {
    if (!this.paid) return provider;
    return {
      id: provider.id,
      background: provider.background,
      check: (model, schema, strict, signal) => {
        signal?.throwIfAborted();
        return provider.check(model, schema, strict, signal);
      },
      send: (spec, model, user, signal) => {
        if (this.stopped || signal?.aborted) throw new UnsentCallError("The game was stopped.");
        if ((this.restoring || this.retellings > 0) && this.reached && !free(this.prices, spec.model))
          throw new UnsentCallError("A model answer is missing. Set a higher spending limit on the start page to continue, or watch the replay.");
        const reply = provider.send(spec, model, user, signal);
        if (this.restoring) {
          this.pending.add(reply);
          const done = () => this.pending.delete(reply);
          void reply.then(done, done);
        }
        return reply;
      },
    };
  }
}
