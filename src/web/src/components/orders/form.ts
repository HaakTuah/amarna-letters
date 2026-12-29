import {
  type AnswerBrings,
  type Clause,
  type Engage,
  type MandateTask,
  type SeatView,
  type Withdraw,
  AllPowers,
  WorldMap,
  newGreetingOptions,
  type GreetingOptions,
  type Order,
  type Power,
  type UnitKind,
} from "@amarna/engine";
import { clauseDraft } from "../../ui/audience-draft.ts";

/** The map of the game in play, read when used (item 18b: a setup plays on part of it). */
export const map = (): WorldMap => WorldMap.default;
export const clamp = (x: number, lo: number, hi: number): number => Math.min(Math.max(x, lo), hi);
export const num = (s: string): number => (s.trim() === "" || !Number.isFinite(Number(s)) ? 0 : Math.trunc(Number(s)));
export const unitLetter = (k: UnitKind): string => (k === "Army" ? "A" : "F");

export interface Form {
  raiseAt: string;
  raiseKind: string;
  /** Item 17++: the levy as a share of the men of fighting age at home, in percent; empty for a full unit. */
  raiseShare: string;
  buildAt: string;
  buildKind: string;
  buildLevel: number;
  buildLabour: boolean;
  /** Item 17++: a corvée as a share of the men at home, in percent; empty: the men the work needs. */
  buildShare: string;
  grainAt: string;
  grainAction: string;
  grainAmount: string;
  grainTo: string;
  peopleAction: string;
  peopleAt: string;
  peopleTo: string;
  peopleAmount: string;
  grantTo: string;
  grantAt: string;
  grantKind: string;
  grantSeasons: string;
  tradeAction: string;
  tradeFrom: string;
  tradeTo: string;
  tradeGrain: string;
  tradeGold: string;
  tollPercent: string;
  tollPartner: string;
  tollAt: string;
  sallyCity: string;
  sallyFrom: string;
  cedeWhat: string;
  cedeTo: string;
  giftUnit: string;
  giftTo: string;
  envoy: string;
  sendTo: string;
  letter: string;
  /** The letter's clauses, and its tablet's (item 8): beside the words in full press, the whole letter in structured press. */
  clauses: Clause[];
  tabletClauses: Clause[];
  noInventory: boolean;
  /** The envoy's seal and its limits, and whether he shows them (item 9). */
  seal: boolean;
  showCredentials: boolean;
  sealGold: number;
  sealCede: string[];
  sealOpen: string[];
  mandate: string;
  tabletText: string;
  gold: number;
  purity: number;
  watch: number;
  checkSpend: number;
  authSpend: number;
  ransom: number;
  term: number;
  /** The owner's answers to item 11a: the errand of a job offered (envoy or spy, and where), and the standing order to pay the rest when it is done. */
  errandWhat: "envoy" | "spy" | "stay" | "ride";
  errandWhere: string;
  rideTo: string;
  payOnDone: boolean;
  oath: boolean;
  /** The tablet marked as a vassal treaty (item 11+): who it names the vassal, the writer or the reader; "" for none. */
  vassal: "" | "me" | "them";
  g: GreetingOptions;
  copies: string[];
  wages: Record<string, number>;
  checkWho: string;
  spyWho: string;
  spyAt: string;
  poisonText: string;
  /** Item 10: what a questioning costs, a gift to a person at court, and the king a captive is handed over to. */
  questionSpend: number;
  giftGold: number;
  handTo: Power;
  /** #806: a held king's letter from captivity, and the court it goes to. */
  writeTo: Power;
  writeText: string;
  releaseWords: string;
  forgeWho: string;
  forgeText: string;
  forgeSeals: Power[];
  // The standing order being written: what it waits for, and its orders so far.
  stWhen: string;
  stPlace: string;
  stPower: string;
  stUnit: string;
  stKind: string;
  stTarget: string;
  stTo: string;
  stOrders: Order[];
}

function jobFields(court: Power) {
  // A ride names a province. Changing jobs must never put that province in the court menu.
  return { term: 6, errandWhat: "envoy" as const, errandWhere: court, rideTo: "", payOnDone: true };
}

export const spyProvinces = () => [...map().landProvinces].sort((a, b) => a.name.localeCompare(b.name));

// Use the same list as the menu. A missing select value would show the first option but send a different court.
function recipients(others: readonly Power[], first: Power, heldAt: Power | null) {
  const prefer = (p: Power): string => others.includes(p) ? p : others[0] ?? "";
  const sendTo = prefer("Hatti");
  return {
    cedeTo: prefer("Egypt"),
    giftTo: prefer("Egypt"),
    sendTo,
    spyAt: sendTo || "@" + spyProvinces()[0].id,
    writeTo: first === heldAt ? AllPowers.find((p) => p !== heldAt)! : first,
  };
}

export function newForm(me: Power, others = AllPowers.filter((p) => p !== me), heldAt: Power | null = null): Form {
  const first = AllPowers.find((p) => p !== me)!;
  const other = (p: Power): Power => (p === me ? first : p);
  return {
    raiseAt: "",
    raiseKind: "Army",
    raiseShare: "",
    buildAt: "",
    buildKind: "Roads",
    buildLevel: 2,
    buildLabour: false,
    buildShare: "",
    grainAt: "",
    grainAction: "sell",
    grainAmount: "",
    grainTo: "",
    peopleAction: "welcome",
    peopleAt: "",
    peopleTo: "",
    peopleAmount: "",
    grantTo: "",
    grantAt: "",
    grantKind: "passage",
    grantSeasons: "",
    tradeAction: "trade",
    tradeFrom: "",
    tradeTo: "",
    tradeGrain: "",
    tradeGold: "",
    tollPercent: "",
    tollPartner: "",
    tollAt: "",
    sallyCity: "",
    sallyFrom: "",
    cedeWhat: "",
    ...recipients(others, first, heldAt),
    giftUnit: "",
    envoy: "",
    letter: "",
    clauses: [],
    tabletClauses: [],
    noInventory: false,
    seal: false,
    showCredentials: false,
    sealGold: 0,
    sealCede: [],
    sealOpen: [],
    mandate: "",
    tabletText: "",
    gold: 0,
    purity: 100,
    watch: 0,
    checkSpend: 30,
    authSpend: 40,
    ransom: 80,
    ...jobFields(other("Hatti")),
    oath: false,
    vassal: "",
    g: newGreetingOptions(),
    copies: [],
    wages: {},
    checkWho: "",
    spyWho: "",
    poisonText: "",
    questionSpend: 40,
    giftGold: 20,
    handTo: first,
    writeText: "",
    releaseWords: "",
    forgeWho: "",
    forgeText: "",
    forgeSeals: [],
    stWhen: "enters",
    stPlace: "",
    stPower: "",
    stUnit: "",
    stKind: "support",
    stTarget: "",
    stTo: "",
    stOrders: [],
  };
}

/** Unfinished inputs for a single orders request. Only the player’s explicit actions create orders. */
export function orderFields(view: SeatView) {
  const others = AllPowers.filter((p) => p !== view.power && !view.fallen.includes(p));
  return {
    others,
    form: newForm(view.power, others, view.heldAt),
    letterClause: clauseDraft(view.turn),
    tabletClause: clauseDraft(view.turn),
    price: {} as Record<string, string>,
    answer: {
      from: "" as Power | "", brings: "Words" as AnswerBrings, minGold: 20, seal: false, goldBack: 0, say: "",
    },
    command: {
      courtTo: "",
      grant: {} as Record<string, string>,
      m: {
        unit: "", task: "guard" as MandateTask, target: "", power: "",
        engage: "advantage" as Engage, withdraw: "outnumbered" as Withdraw, until: 0,
      },
      gov: { province: "", person: "", levies: 1 },
      king: { person: "", tribute: "", price: "", land: "" },
      food: {} as Record<string, number>,
      // A player may enter a fee to hire the band or pay it to leave.
      bandFee: {} as Record<string, number>,
    },
  };
}
