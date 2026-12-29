/** A human seat's orders as they are being written, before submission. */
import {
  WorldMap,
  unitOf,
  besiege,
  convoy,
  disband,
  fold,
  entersText,
  harbourOf,
  hold,
  move,
  newTurnSubmission,
  support,
  type Order,
  type Power,
  type SeatView,
  type StandingRequest,
  type StandingAnswerRequest,
  type StandingWhen,
  type TurnSubmission,
  type UnitKind,
  type UnitView,
} from "@amarna/engine";
import { orderFields } from "../components/orders/form.ts";
import { provinceName } from "./format.ts";

export interface UnitDraft {
  kind: string;
  target: string | null;
  to: string | null;
}

const newUnitDraft = (kind = "hold"): UnitDraft => ({ kind, target: null, to: null });

/** Names in the order a reader looks for them. */
export const byName = (a: string, b: string): number => provinceName(a).localeCompare(provinceName(b));

// A cleared selector can leave a blank place in the submission. Support of a hold needs no destination.
function completeUnitOrder(order: Order): boolean {
  switch (order.type) {
    case "move": return !!order.to;
    case "support": return !!order.supported;
    case "convoy": return !!order.army && !!order.to;
    case "fold": return !!order.into;
    case "besiege":
    case "disband": return true;
    default: return false;
  }
}

export class OrderDraft {
  readonly view: SeatView;
  /** Unfinished controls never participate in build(). */
  readonly fields;
  readonly units = new Map<string, UnitDraft>();
  readonly other: Order[] = [];
  /** New standing orders, which every seat may give (since the additions to the fix pass after item 4). */
  readonly standing: StandingRequest[] = [];
  /** The ids of standing orders kept so far that are to be cancelled with these orders. */
  readonly cancelStanding = new Set<string>();
  /** New standing answers for envoys at court, which a human seat may set too (item 8), and the ids of kept ones to cancel. */
  readonly answers: StandingAnswerRequest[] = [];
  readonly cancelAnswers = new Set<string>();
  selected: string | null = null;
  notes = "";
  /** Item 16: "on" or "off" to turn the royal council on or off from next season; "" leaves it as it is. */
  council = "";

  constructor(view: SeatView) {
    this.view = view;
    this.fields = orderFields(view);
    // A map tap, council order or selection of Hold is deliberate. Only an untouched fleet yields to a voyage.
    for (const u of view.units.filter((u) => u.power === view.power)) this.units.set(u.province, newUnitDraft(u.kind === "Fleet" ? "default" : "hold"));
  }

  unitAt(province: string): UnitView | null {
    return this.view.units.find((u) => u.province === province) ?? null;
  }

  /** Like shipFleet, but only from the court's reports. Naming the harbour allows a fleet in its waters. */
  fleetFor(from: string, named = from): string | null {
    const map = WorldMap.default;
    if (!map.exists(from)) return null;
    const port = map.get(from);
    if (!harbourOf(port) || (named !== from && named !== port.waters)) return null;
    const ours = (at: string) => this.view.units.some((u) => u.power === this.view.power && u.kind === "Fleet" && u.province === at);
    if (ours(named)) return named;
    return named === from && port.waters !== null && ours(port.waters) ? port.waters : null;
  }

  /** Shipping uses the fleet for the season without being a troop order carried by courier. */
  otherFor(at: string): Order[] {
    return this.other.filter((o) => (o.type === "ship" ? this.fleetFor(o.from, o.fleet) : unitOf(o)) === at);
  }

  private shouldHold(at: string, d: UnitDraft): boolean {
    // Removing a shipment must not turn an explicit Hold into a gift of the fleet.
    if (d.kind !== "default" && this.unitAt(at)?.kind === "Fleet") return true;
    return this.otherFor(at).length === 0;
  }

  movesFor(province: string): string[] {
    // Winter closes nothing (item 9): a crossing it makes dangerous is offered, and may cost the troop.
    const map = WorldMap.default;
    const u = this.unitAt(province);
    if (u === null) return [];
    let direct = map.movesFrom(u.kind, province);
    if (u.kind === "Army" && map.get(province).isCoastal)
      direct = direct.concat(map.landProvinces.filter((p) => p.isCoastal && p.id !== province && map.seaRouteExists(province, p.id)).map((p) => p.id));
    return [...new Set(direct)].sort(byName);
  }

  targets(): Set<string> {
    return this.selected === null ? new Set() : new Set(this.movesFor(this.selected));
  }

  click(province: string): void {
    if (this.selected === null) {
      if (this.units.has(province)) this.selected = province;
      return;
    }
    if (province === this.selected) {
      this.units.set(province, newUnitDraft());
      this.selected = null;
      return;
    }
    if (this.movesFor(this.selected).includes(province)) {
      this.units.set(this.selected, { kind: "move", target: province, to: null });
      this.selected = null;
      return;
    }
    this.selected = this.units.has(province) ? province : null;
  }

  arrows(): { from: string; to: string; support: boolean; kind: UnitKind }[] {
    const list: { from: string; to: string; support: boolean; kind: UnitKind }[] = [];
    const kindAt = (p: string): UnitKind => this.unitAt(p)?.kind ?? "Army";
    for (const [at, d] of this.units) {
      if ((d.kind === "move" || d.kind === "force") && d.target !== null) list.push({ from: at, to: d.target, support: false, kind: kindAt(at) });
      if (d.kind === "support" && d.target !== null) list.push({ from: at, to: d.to ?? d.target, support: true, kind: kindAt(at) });
      if (d.kind === "convoy" && d.target !== null && d.to !== null) list.push({ from: d.target, to: d.to, support: true, kind: "Army" });
    }
    return list;
  }

  queuedUnits(): Order[] {
    return this.build().orders.filter(completeUnitOrder);
  }

  build(): TurnSubmission {
    const orders: Order[] = [];
    for (const [at, d] of this.units) {
      if (d.kind === "move" && d.target !== null) orders.push(move(at, d.target));
      else if (d.kind === "force" && d.target !== null) orders.push(move(at, d.target, true));
      else if (d.kind === "support" && d.target !== null) orders.push(support(at, d.target, d.to === null || d.to === "" ? null : d.to));
      else if (d.kind === "convoy" && d.target !== null && d.to !== null) orders.push(convoy(at, d.target, d.to));
      else if (d.kind === "disband") orders.push(disband(at));
      else if (d.kind === "settle") orders.push(disband(at, true));
      else if (d.kind === "fold" && d.target !== null) orders.push(fold(at, d.target));
      else if (d.kind === "besiege") orders.push(besiege(at));
      else if (this.shouldHold(at, d)) orders.push(hold(at));
    }
    orders.push(...this.other);
    return newTurnSubmission({
      orders,
      notes: this.notes,
      standing: [...this.standing],
      cancelStanding: this.view.standing.map((s) => s.id).filter((id) => this.cancelStanding.has(id)),
      answers: [...this.answers],
      cancelAnswers: this.view.answers.map((a) => a.id).filter((id) => this.cancelAnswers.has(id)),
      council: this.council,
    });
  }

  /** Item 16: takes an advisor's troop orders and levies into the draft, in place of the units' orders written so far. */
  take(orders: readonly Order[]): void {
    for (const o of orders) {
      if (o.type === "raise" || o.type === "sally") {
        if (!this.other.some((x) => JSON.stringify(x) === JSON.stringify(o))) this.other.push(o);
        continue;
      }
      if (!("unit" in o) || !this.units.has(o.unit)) continue;
      const d: UnitDraft =
        o.type === "move"
          ? { kind: o.forced === true ? "force" : "move", target: o.to, to: null }
          : o.type === "support"
            ? { kind: "support", target: o.supported, to: o.to ?? null }
            : o.type === "convoy"
              ? { kind: "convoy", target: o.army, to: o.to }
              : o.type === "disband"
                ? { kind: o.settle === true ? "settle" : "disband", target: null, to: null }
                : o.type === "fold"
                  ? { kind: "fold", target: o.into, to: null }
                : o.type === "besiege"
                  ? { kind: "besiege", target: null, to: null }
                  : newUnitDraft();
      this.units.set(o.unit, d);
    }
  }

  /** A unit order as the form for standing orders builds it, or null while it lacks what it needs. */
  static unitOrder(unit: string, kind: string, target: string, to: string): Order | null {
    if (kind === "hold") return hold(unit);
    if (kind === "move" && target !== "") return move(unit, target);
    if (kind === "support" && target !== "") return support(unit, target, to === "" ? null : to);
    return null;
  }

  /** What a standing order waits for, in the words the seat's view uses ("when Hatti's troops enter mira"). */
  static when(when: StandingWhen, power: Power | null, province: string, viewer: Power): string {
    return when === "UnitAttacked" ? `when your troop in ${provinceName(province)} is attacked` : entersText(viewer, power, provinceName(province));
  }
}
