import {
  AllPowers,
  Greeting,
  dispatch,
  newGreetingOptions,
  newStandingRequest,
  newTabletProposal,
  placeSpy,
  newAuthority,
  type GameState,
  type Order,
  type Power,
  feeFor,
} from "@amarna/engine";
import { OrderDraft, byName } from "../../ui/order-draft.ts";
import { clauseDraft } from "../../ui/audience-draft.ts";
import { useDraftEdit } from "../use-draft-edit.ts";
import { type Form, clamp } from "./form.ts";

function reservedPerson(o: Order): string | null {
  return o.type === "dispatch" ? o.envoy : o.type === "spy" || o.type === "forge" ? o.character : null;
}

function useOrderForm(draft: OrderDraft, onChanged: () => void) {
  const { fields, other } = draft;
  const edit = useDraftEdit(fields);
  const set = (patch: Partial<Form>): void => edit({ form: { ...fields.form, ...patch } });
  const reserved = new Set(other.map(reservedPerson).filter((id) => id !== null));
  const add = (o: Order): boolean => {
    const id = reservedPerson(o);
    if (id !== null) {
      // Another editor may still name this person. Preserve the text, but require a fresh choice.
      if (id === "" || other.some((earlier) => reservedPerson(earlier) === id)) return false;
      const { envoy, spyWho, forgeWho } = fields.form;
      set({ envoy: envoy === id ? "" : envoy, spyWho: spyWho === id ? "" : spyWho, forgeWho: forgeWho === id ? "" : forgeWho });
    }
    other.push(o);
    onChanged();
    return true;
  };
  return { f: fields.form, set, reserved, add };
}

function authority(f: Form) {
  if (!f.seal) return f.showCredentials ? newAuthority({ show: true }) : null;
  return newAuthority({ seal: true, show: f.showCredentials, maxGold: Math.max(0, f.sealGold), cede: [...f.sealCede], open: [...f.sealOpen] });
}

/** The orders panel's state and actions, shared by its sections. */
export function useOrders(draft: OrderDraft, state: GameState, onChanged: () => void, onSubmit: (sleep: boolean) => void) {
  const v = draft.view;
  const me = v.power;
  const { f, set, reserved, add } = useOrderForm(draft, onChanged);
  // Structured press (item 8): letters and tablets are clauses only.
  const structured = state.config.pressMode === "structured";
  // Item 11a: a job's whole fee, as typed, else what the person would take for the term with half handed over now.
  // A ride is one season (#601): its fee and term are a season's.
  const jobTerm = f.errandWhat === "ride" ? 1 : clamp(f.term, 1, 30);
  const wage = (id: string, ask: number): number => f.wages[id] ?? feeFor(ask, jobTerm, 50, v.trust);

  const visibleUnits = [...v.units].sort((a, b) => AllPowers.indexOf(a.power) - AllPowers.indexOf(b.power) || byName(a.province, b.province));
  const ready = v.court.filter((c) => c.ready);
  const { others } = draft.fields;
  // The provinces we hold, which an envoy with our seal may cede or open (item 9).
  const mine = [...v.owner.entries()].filter(([, o]) => o === me).map(([k]) => k);
  const price = (k: string): number => v.prices.getOrDefault(k, 0);
  const sallyMin = v.prices.getOrDefault("sallyMinWalls", 2);
  const sallying = [...v.owner]
    .filter(([id, o]) => o === me && v.walls.getOrDefault(id, 0) >= sallyMin && sallyMin > 0 && v.units.some((u) => u.province === id && u.power !== me))
    .map(([id]) => id)
    .sort(byName);

  const addStandingOrder = (): void => {
    const order = f.stUnit === "" ? null : OrderDraft.unitOrder(f.stUnit, f.stKind, f.stTarget, f.stTo);
    if (order === null) return;
    set({ stOrders: [...f.stOrders, order], stUnit: "", stTarget: "", stTo: "" });
  };
  const addStanding = (): void => {
    if (f.stPlace === "" || f.stOrders.length === 0) return;
    const whose = (AllPowers as readonly string[]).includes(f.stPower) ? (f.stPower as Power) : null;
    draft.standing.push(
      newStandingRequest({
        when: f.stWhen === "attacked" ? "UnitAttacked" : "UnitEnters",
        province: f.stPlace,
        power: f.stWhen === "enters" ? whose : null,
        orders: [...f.stOrders],
      }),
    );
    set({ stOrders: [], stPlace: "", stPower: "" });
    onChanged();
  };
  const addDispatch = (): void => {
    if (f.sendTo === "") return;
    const words = structured ? "" : f.tabletText.trim();
    const proposal = words === "" && f.tabletClauses.length === 0 ? null : newTabletProposal({ text: words, allianceOath: f.oath, vassal: f.vassal === "me" ? v.power : f.vassal === "them" ? (f.sendTo as Power) : null, clauses: [...f.tabletClauses] });
    const added = add(
      dispatch(f.envoy, f.sendTo as Power, structured ? "" : f.letter.trim(), {
        clauses: [...f.clauses],
        noInventory: f.gold > 0 && f.noInventory,
        // Item 10: an envoy to a king asks there about anyone at your court who says they are his envoy.
        checkClaim: v.known.find((c) => c.claimsToServe === f.sendTo)?.id ?? null,
        // The owner's answers to item 11a: a tablet in your archive owed by that king goes with the envoy, to be presented.
        collect: v.debtsHeld.find((d) => d.holderId === f.sendTo)?.id ?? null,
        authority: authority(f),
        mandate: f.mandate.trim(),
        greeting: { ...f.g },
        gold: Math.max(0, f.gold),
        purityPercent: clamp(f.purity, 10, 100),
        proposal,
        copies: f.copies.length > 0 ? [...f.copies] : null,
      }),
    );
    if (!added) return;
    draft.fields.letterClause = clauseDraft(v.turn);
    draft.fields.tabletClause = clauseDraft(v.turn);
    set({ envoy: "", letter: "", clauses: [], tabletClauses: [], noInventory: false, seal: false, showCredentials: false, sealGold: 0, sealCede: [], sealOpen: [], mandate: "", tabletText: "", gold: 0, purity: 100, oath: false, vassal: "", copies: [], g: newGreetingOptions() });
  };
  const addSpy = (): void => {
    add(f.spyAt.startsWith("@") ? placeSpy(f.spyWho, null, f.spyAt.slice(1)) : placeSpy(f.spyWho, f.spyAt as Power));
  };
  const toggle = <T,>(list: T[], item: T, on: boolean): T[] => (on ? (list.includes(item) ? list : [...list, item]) : list.filter((x) => x !== item));
  const g = f.g;
  const greetingText = f.sendTo === "" ? "" : Greeting.render(me, f.sendTo as Power, g);
  return { draft, state, onChanged, onSubmit, v, me, f, set, structured, wage, jobTerm, visibleUnits, ready, reserved, others, mine, add, price, sallyMin, sallying, addStandingOrder, addStanding, addDispatch, addSpy, toggle, g, greetingText };
}

export type OrdersContext = ReturnType<typeof useOrders>;
