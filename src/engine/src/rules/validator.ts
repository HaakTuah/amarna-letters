/**
 * The only door into the game state: every order must be legal, affordable (by the seat's own ledger) and permitted for
 * that seat. Persuading a model is never enough by itself.
 */
import { HSet } from "../core/collections.ts";
import { isBlank } from "../core/text.ts";
import { WorldMap } from "../model/map.ts";
import { characterOf, unitOf } from "../model/order-reading.ts";
import { type CaptiveFate, type HireOrder, type Order } from "../model/orders.ts";
import { type RejectedOrder, type TurnSubmission } from "../model/submission.ts";
import { coverOf, type Character } from "../model/people.ts";
import { AllPowers, type Power } from "../model/power.ts";
import type { PendingTask } from "../model/records.ts";
import { findCharacter, isAlive, ledger, unitAt, type GameState } from "../model/state.ts";
import { type Unit } from "../model/units.ts";
import { Views } from "./views.ts";
import { formatMoney } from "./calendar.ts";

import { checkArmyOrder } from "./validator-armies.ts";
import { checkCommandOrder } from "./validator-command.ts";
import type { Checking } from "./validator-context.ts";
import { checkEconomyOrder } from "./validator-economy.ts";
import { checkPeopleOrder } from "./validator-people.ts";
import { checkLetterOrder } from "./validator-letters.ts";
import { knownLevel, ownWorks } from "./province-reports.ts";
import { courierSeasons, courtOf, realmOfKing, seatOf, wordHomeAt } from "./court.ts";
import type { WorkKind } from "../model/works.ts";

export class ValidationResult {
  readonly accepted: Order[] = [];
  readonly rejected: RejectedOrder[] = [];
}

export class OrderValidator {
  private readonly s: GameState;
  private readonly map: WorldMap;
  /** Bug #600: the unit gone, whose end the court has not heard of, that an order of this season names (`Checking.gone`). */
  private readonly gone: (o: Order) => Unit | null;

  constructor(state: GameState, map: WorldMap | null = null, gone: (o: Order) => Unit | null = () => null) {
    this.s = state;
    this.map = map ?? WorldMap.default;
    this.gone = gone;
  }

  static readonly MaxOrders = 80;

  /**
   * Why an order for a unit in `province` is refused when no unit of the seat's stands there: a foreign unit is named as
   * such only where the seat can see it, so that the refusal says nothing of troops out of its sight.
   */
  static notYours(unit: Unit | null, province: string, sight: HSet<string>): string {
    return unit !== null && sight.has(province) ? `the unit in ${province} is not yours` : `you have no unit in ${province}`;
  }

  validate(power: Power, submission: TurnSubmission): ValidationResult {
    const S = this.s;
    // Winter closes nothing (item 9): a move over a pass or the open sea in winter is dangerous, not refused.
    const Map = this.map;
    const result = new ValidationResult();
    const ledgerGold = ledger(S.treasuries.get(power));
    let budget = ledgerGold;
    const orders = submission.orders.slice(0, OrderValidator.MaxOrders);
    const assayed = new HSet<string>();
    const roadsSet = new HSet<string>();
    // A court it has not heard has fallen is, for its orders, still there (item 7b: word of a fall travels); an envoy or a
    // spy sent to it finds out on arrival.
    const heardFallen = (x: Power): boolean => !isAlive(S, x) && (S.fallsHeard.tryGet(power) ?? []).includes(x);
    const ceded = new HSet<string>();
    const fortified = new HSet<string>();
    const sallied = new HSet<string>();
    const orderedUnits = new HSet<string>();
    const raisedIn = new HSet<string>();
    const busyCharacters = new HSet<string>();
    const ransomed = new HSet<string>();
    const renewed = new HSet<string>();
    const hiredNow = new HSet<string>();
    const tollsSet = new HSet<string>();
    const taxesSet = new HSet<string>();
    const peopleSet = new HSet<string>();
    let dispatches = 0;
    let seekCount = 0;
    let counterIntel = false;
    let sight: HSet<string> | null = null;

    // What this seat can see: a refusal says nothing of troops out of its sight.
    const Sight = (): HSet<string> => (sight ??= Views.sight(S, Map, power));
    // Who holds each province as this court knows it: a refusal says nothing of a loss whose word has not come.
    let holders: ReturnType<typeof Views.knownHolders> | null = null;
    // Bug #467: every check of who holds a province reads it so; the engine answers by the true state, by the road.
    const knownOwner = (province: string): Power | null => (holders ??= Views.knownHolders(S, Map, power, Sight())).tryGet(province)?.owner ?? null;
    // Bug #517: the sieges and walls as this court knows them, as its view shows them.
    let besieged: HSet<string> | null = null;
    const knownSiege = (province: string): boolean => (besieged ??= new HSet(Views.siegesKnown(S, Map, power, Sight()).map((x) => x.province))).has(province);
    let walls: ReturnType<typeof Views.wallsKnown> | null = null;
    const knownWalls = (province: string): number => (walls ??= Views.wallsKnown(S, Map, power, Sight())).getOrDefault(province, 0);
    // Bug #540: its own works as it knows them, as its view shows them.
    let works: ReturnType<typeof ownWorks> | null = null;
    const knownWork = (kind: WorkKind, province: string): number => knownLevel((works ??= ownWorks(S, Map, power, Sight(), (holders ??= Views.knownHolders(S, Map, power, Sight())))), kind, province);

    const nobody = (id: string): string => (isBlank(id) ? "you named nobody" : `there is nobody called '${id}'`);

    // A servant abroad whose fate this court has not heard of is, for its orders, a servant who is away:
    // nothing the validator says may betray what happened to it.
    const covered = (c: Character): boolean => coverOf(c, power) !== null;

    // Whether a hire can stand, apart from the person being given another task by an earlier order.
    const hireRefusal = (h: HireOrder): [string | null, Character | null] => {
      const c = findCharacter(S, h.character);
      if (c === null) return [nobody(h.character), null];
      // One of yours away, as far as you know (it went over to another court, or was let go there), reads as any servant of yours.
      if (covered(c) || (c.employer === power && (c.status === "Employed" || c.status === "Captured")))
        return [`${c.name} is already in your service; to keep them on, order renew`, c];
      // Item 11a, "Hiring as a negotiation", with the owner's answers: offered where it stands, at your court or by an envoy
      // you send this season to the court where it is. Of a person abroad the court knows only what it heard: whether it is
      // still there and free is settled when the envoy comes (the engine), never told now.
      const via = h.via ?? null;
      if (via === null && (c.status !== "Free" || c.errand !== null)) return [`${c.name} is not available for hire`, c];
      if (via === null && c.heldBy !== null && c.heldBy !== power) return [`${c.name} is held at the court of ${c.heldBy} and cannot come to yours`, c];
      if (via === null && c.at !== power && c.heldBy !== power)
        return [`${c.name} is not at your court; an offer to a person elsewhere goes with an envoy you send this season to where they are (via)`, c];
      if (via !== null && h.what === "ride") return ["a ride is offered at your court, where the rider sets out from: name no envoy (via)", c];
      if (h.what === "ride" && h.term !== 1) return ["a ride is there and back within the season: its term is 1", c];
      if (h.what === "ride" && h.offerAgain === true) return ["a ride is offered for one season's report: offer each ride anew (no offer_again)", c];
      if (via !== null) {
        const d = orders.find((o) => o.type === "dispatch" && o.envoy === via) ?? null;
        if (d === null || d.type !== "dispatch") return [`you send no envoy '${via}' this season to carry the offer`, c];
      }
      if (h.fee <= 0 || h.term <= 0) return ["fee and term must be positive", c];
      if (h.advance < 0 || h.advance > h.fee) return ["the advance must be between nothing and the whole fee", c];
      const e = errandRefusal(h);
      if (e !== null) return [e, c];
      return [null, c];
    };

    // A job's errand as an order names it: an envoy to a living court not one's own, or a spy on such a court or a province.
    const errandRefusal = (o: { what?: string | null; where?: string | null; frees?: string | null }): string | null => {
      const what = o.what ?? null;
      if (what === null) return "name the job's errand, what (envoy, spy, stay or ride) and where";
      const where = o.where ?? "";
      // #806: a job to free your king, given by his word home, is a spy's at the court that holds him.
      if ((o.frees ?? "") !== "") {
        const k = findCharacter(S, o.frees!);
        if (what !== "spy" || k === null || S.reigns.tryGet(power)?.character !== k.id || k.status !== "Captured" || k.heldBy !== where) return "a job to free your king is a spy's, at the court that holds him captive";
      }
      if (what === "envoy") return AllPowers.includes(where as Power) && where !== power && !heardFallen(where as Power) ? null : `an envoy's errand is to a court other than your own; '${where}' is not one`;
      if (what === "spy") {
        if (AllPowers.includes(where as Power)) return where !== power && !heardFallen(where as Power) ? null : `you cannot spy on ${where}`;
        return Map.exists(where) && !Map.get(where).isSea ? null : `there is no court or province called '${where}'`;
      }
      // The owner's answers to item 11b+: staying at your court until a deadline is an errand like any other.
      if (what === "stay") return where === power ? null : `a stay is at your own court: name ${power}`;
      // #601: a ride brings home the report of a province of yours beyond the season's reach.
      if (what === "ride") {
        if (!Map.exists(where) || Map.get(where).isSea) return `there is no province called '${where}'`;
        if (knownOwner(where) !== power) return `a ride brings the report of a province of yours: you do not hold ${Map.get(where).name}`;
        // By the road home, which the report comes by (#616).
        const home = courierSeasons(S, Map, where, seatOf(S, Map, power));
        if (!Number.isFinite(home)) return `no road brings word from ${Map.get(where).name} to your court`;
        return home === 0 ? `${Map.get(where).name}'s report reaches you this season without a rider` : null;
      }
      return `a job's errand is "envoy", "spy", "stay" or "ride", not '${what}'`;
    };

    // A job's errand in the words of a refusal.
    const jobIs = (what: string | null, where: string): string =>
      what === "envoy" ? `as envoy to ${where}` : what === "stay" ? "to stay at your court" : what === "ride" ? `to ride to ${where}` : `to watch ${where}`;

    // Whether a person may be sent on an errand by this submission: its job's errand is this one (or not yet named), or an
    // order earlier in the list offers it a job for this one.
    const errandFits = (id: string, what: string, where: string): string | null => {
      const c = findCharacter(S, id);
      if (c === null) return null;
      const offered = orders.some((o) => (o.type === "hire" || o.type === "renew") && o.character === id && o.what === what && o.where === where);
      if (offered) return null;
      const cover = coverOf(c, power);
      // One not in your service is sent only on the errand of the job offered it now.
      if (cover === null && c.employer !== power) {
        const job = orders.find((o) => o.type === "hire" && o.character === id);
        return job !== undefined && job.type === "hire"
          ? `the job offered ${c.name} is ${jobIs(job.what ?? null, job.where ?? "")}: another errand is a new job`
          : null;
      }
      const e = cover !== null ? null : (c.contract?.errand ?? null);
      if (e === null) return null;
      if (e.what === what && e.where === where && !e.done) return null;
      const job = e.done ? `${c.name}'s job's errand is done` : `${c.name}'s job is ${jobIs(e.what, e.where)}`;
      return `${job}: another errand is a new job, offered with order renew (what, where), which they may take or not`;
    };

    // People this season's orders offer a job at court: they may be sent on its errand at once, if they take it. Only a hire
    // that stands counts, wherever it is listed.
    const hiring = new HSet(orders.filter((o): o is HireOrder => o.type === "hire" && (o.via ?? null) === null && hireRefusal(o)[0] === null).map((h) => h.character));

    if (!isAlive(S, power)) {
      for (const o of submission.orders) result.rejected.push({ order: o, reason: "your realm has fallen" });
      return result;
    }

    // Gold is reserved in the order the orders are listed, as each is accepted (the rulebook's "HOW A SEASON RESOLVES").
    const spend = (cost: number): string | null => {
      if (cost < 0) return "a cost cannot be negative";
      if (cost > budget) {
        return ledgerGold > budget
          ? `not enough gold, for it needs ${formatMoney(cost)} and the orders listed before it left only ${formatMoney(budget)}`
          : `not enough gold, for it needs ${formatMoney(cost)} and your treasury held ${formatMoney(budget)} by your ledger`;
      }
      budget -= cost;
      return null;
    };

    // #587: far as the court knows it, by the one clock of the road home (word home within the season, #616) to the court
    // itself, where the treasury is, wherever the king stands (item 17b, part C, as `TurnEngine.isFar`), never by roads it
    // has not heard of (Codex, #635); where the road out differs, the engine pays as it finds it.
    const far = (province: string): boolean => wordHomeAt(S, this.map, courtOf(S, this.map, power), province, S.turn) !== S.turn;
    const spendAt = (province: string, cost: number): string | null => (far(province) ? (cost < 0 ? "a cost cannot be negative" : null) : spend(cost));

    const ownUnit = (province: string, role?: "receiver"): [string | null, Unit | null] => {
      const unit = unitAt(S, province);
      if (!Map.exists(province)) return [`there is no province called '${province}'`, unit];
      if (unit === null || unit.power !== power) return [OrderValidator.notYours(unit, province, Sight()), unit];
      if (role !== "receiver" && orderedUnits.has(province)) return [`the troops in ${Map.get(province).name} already have an order`, unit];
      return [null, unit];
    };

    const ownCharacter = (id: string, mustBeHome = true): string | null => {
      const c = findCharacter(S, id);
      if (c === null) return nobody(id);
      // The owner's answers to item 11a: one offered a job at your court by an earlier order may be sent on its errand at once
      // (if it takes the job).
      if (hiring.has(c.id) && c.at === power) return busyCharacters.has(c.id) ? `${c.name} was already given a task by an earlier order` : null;
      // Item 17b: the king is no servant of his own court.
      if (realmOfKing(S, c.id) === power) return `${c.name} is your king, no servant`;
      const away = covered(c) || (c.employer === power && c.status === "Captured");
      if (!away && (c.employer !== power || c.status !== "Employed")) return `${c.name} is not in your service`;
      if (mustBeHome && (away || c.duty !== "None" || c.at !== power)) return `${c.name} is not at your court`;
      if (busyCharacters.has(c.id)) return `${c.name} was already given a task by an earlier order`;
      return null;
    };

    // The checks, by kind of order, live in validator-armies.ts, validator-economy.ts, validator-people.ts and validator-letters.ts.
    const v: Checking = {
      S, Map, power, orders, accepted: result.accepted,
      assayed, roadsSet, ceded, fortified, sallied, orderedUnits, raisedIn, busyCharacters, ransomed, renewed, hiredNow, tollsSet, taxesSet, peopleSet,
      get dispatches() { return dispatches; },
      get seekCount() { return seekCount; },
      get counterIntel() { return counterIntel; },
      gone: this.gone,
      heardFallen, Sight, knownOwner, knownSiege, knownWalls, knownWork, nobody, covered, hireRefusal, errandRefusal, errandFits, spend, spendAt, far, ownUnit, ownCharacter,
    };
    const check = (order: Order): string | null => {
      for (const group of [checkCommandOrder, checkArmyOrder, checkEconomyOrder, checkPeopleOrder, checkLetterOrder]) {
        const why = group(v, order);
        if (why !== undefined) return why;
      }
      return "unknown order";
    };

    for (const order of orders) {
      const budgetBefore = budget;
      const error = check(order);
      if (error === null) {
        result.accepted.push(order);
        const u = unitOf(order);
        if (u !== null) orderedUnits.add(u);
        const c = characterOf(order);
        if (c !== null) busyCharacters.add(c);
        if (order.type === "dispatch") dispatches++;
        if (order.type === "seekCandidates") seekCount++;
        if (order.type === "counterIntel") counterIntel = true;
        if (order.type === "roads") roadsSet.add(order.court);
        if (order.type === "raise") raisedIn.add(order.province);
        if (order.type === "renew") renewed.add(order.character);
        if (order.type === "hire") hiredNow.add(order.character);
        if (order.type === "assay") assayed.add(order.lot);
        if (order.type === "cede") ceded.add(order.province);
        if (order.type === "build") fortified.add(`${order.kind}:${order.province}`);
        if (order.type === "sally") sallied.add(order.city);
      } else {
        budget = budgetBefore;
        result.rejected.push({ order, reason: error });
      }
    }
    for (const o of submission.orders.slice(OrderValidator.MaxOrders))
      result.rejected.push({ order: o, reason: `too many orders: only the first ${OrderValidator.MaxOrders} of a season are read` });
    return result;
  }

  /**
   * Why a court cannot pay a ransom for one of its people, in the rulebook's words, or null if it can; with the demand. A
   * demand can be paid once its rumour has reached the court, while the captive is held by the court that asked (as far
   * as the payer knows: a captive put to death unknown to it still seems held), and once only.
   */
  static ransomRefusal(s: GameState, payer: Power, c: Character): [string | null, PendingTask | null] {
    let demand: PendingTask | null = null;
    for (const t of s.tasks) if (t.kind === "RansomDemand" && t.announced && t.characterId === c.id && t.requester === payer) demand = t;
    if (s.journeys.some((j) => j.kind === "Ransom" && j.characterId === c.id && j.from === payer)) return [`a ransom for ${c.name} is already on its way`, demand];
    const captor = demand?.other ?? null;
    if (captor === null) return [`no ransom demand for ${c.name} has reached you`, demand];
    const k = coverOf(c, payer);
    const held = k !== null ? k.heldAt === captor : c.status === "Captured" && c.heldBy === captor;
    return [held ? null : `${c.name} is no longer held by ${captor}`, demand];
  }

  /**
   * The court a ransom demand for a captive goes to: its king, or the king who dismissed it (so that a captor learns
   * nothing of another court's dismissal), or nobody once that kingdom has fallen.
   */
  static ransomPayer(s: GameState, c: Character): Power | null {
    if (c.employer !== null && isAlive(s, c.employer)) return c.employer;
    if (c.employer === null && c.formerEmployer !== null && isAlive(s, c.formerEmployer)) return c.formerEmployer;
    return null;
  }

  /**
   * Why a captor's ransom or turning cannot be carried out, in the rulebook's words, or null. A ransom needs a court to
   * pay it; a turning needs a king to deceive, which a captive whose king dismissed it no longer has.
   */
  static captiveRefusal(s: GameState, c: Character, fate: CaptiveFate): string | null {
    // An envoy caught at a besieged city was no spy at a post: there is nowhere to send it back to deceive from.
    if (fate === "Turn" && c.intercepted) return `${c.name} is an envoy your besiegers caught, not a spy at a post, and cannot be turned. ${c.name} remains your captive`;
    const possible = fate === "Ransom" ? OrderValidator.ransomPayer(s, c) !== null : fate === "Turn" ? c.employer !== null && isAlive(s, c.employer) : true;
    if (possible) return null;
    const nobody = `nobody is left to ${fate === "Ransom" ? "pay" : "deceive"}. ${c.name} remains your captive`;
    return c.formerEmployer !== null && isAlive(s, c.formerEmployer) ? `${c.name} serves no king now: ${nobody}` : `${c.name}'s kingdom has fallen: ${nobody}`;
  }
}
