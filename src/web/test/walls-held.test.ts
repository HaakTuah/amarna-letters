// The court can tell that the walls held only from its own account of this assault.
import { TurnEngine, Views, move, newGame, support, type Power, type SeatView } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { smallWorld, subs } from "../../engine/test/support.ts";
import { InboxPanel } from "../src/components/InboxPanel.tsx";
import { setNames } from "../src/ui/names.ts";

function assault(power: "Mitanni" | "Egypt") {
  const egypt = power === "Egypt";
  const state = egypt ? smallWorld(newGame(635), power, "Shasu") : smallWorld(newGame(5), power, "Isuwa");
  const engine = new TurnEngine(state);
  engine.beginTurn();
  engine.resolve(subs(egypt ? {
    Shasu: { orders: [move("shasu", "gaza")] },
    Egypt: { orders: [move("memphis", "sinai")] },
  } : {
    Mitanni: { orders: [move("taidu", "isuwa"), support("washukanni", "taidu", "isuwa"), support("harran", "taidu", "isuwa")] },
  }));
  new TurnEngine(state).beginTurn();
  const view = Views.for(state, power);
  const report = view.inbox.find(i => i.title === "Movements last season")!;
  const entry = view.lastSeason.find(o => o.province === (egypt ? "shasu" : "taidu"))!;
  const inbox = (ask: SeatView | null = view, seat: Power = power) =>
    renderToStaticMarkup(createElement(InboxPanel, { state, power: seat, view: ask }));
  return { view, report, entry, inbox };
}

test("the army was lost at Hazzatu, the city held in that assault, and the entire account follows", () => {
  const { report, inbox } = assault("Egypt");
  expect(report.body).toContain("Your army in Hazzatu was destroyed.");
  expect(report.body).toContain("Hazzatu stays yours");
  expect(report.body).toContain("Your army in Men-nefer");
  expect(inbox()).toMatch(/Movements last season.*You lost your army at Hazzatu but kept the city in that assault\..*Your army in Hazzatu was destroyed/s);
  try {
    setNames({ places: "modern" });
    expect(inbox()).toContain("lost your army at Gaza");
  } finally {
    setNames({ places: "period" });
  }
});

test("arrival at Isuwa and support did not take the city", () => {
  const { report, inbox, view } = assault("Mitanni");
  expect(report.body).toContain("supported the move from Taidu to Isuwa.");
  expect(report.body).toContain("your army stands inside and takes nothing");
  expect(inbox()).toMatch(/Your army reached Isuwa, but its walls held\..*supported the move from Taidu/s);
  const html = inbox({ ...view, inbox: [{ ...report, turn: 1 }, report, { ...report, lag: 1 }] });
  expect(html.split("its walls held")).toHaveLength(2);
  expect(html).toMatch(/waiting-News-1".*its walls held.*waiting-News-2"/s);
});

test("only the current seat's unique, immediate account and matching move qualify", () => {
  const { view, report, inbox, entry } = assault("Mitanni");
  const absent = (html: string) => expect(html).not.toContain("its walls held");
  absent(inbox(null));
  absent(inbox(view, "Isuwa"));
  absent(inbox({ ...view, ended: true }));
  absent(inbox({ ...view, heldAt: "Hatti" }));
  absent(inbox({ ...view, inbox: [] }));
  absent(inbox({ ...view, inbox: [], whileAsleep: [report] }));
  absent(inbox({ ...view, inbox: [report, { ...report }] }));
  for (const change of [{ lag: 1 }, { turn: 1 }, { turn: 3 }, { kind: "Audience" as const }, { title: "Word of your troops" }]) {
    absent(inbox({ ...view, inbox: [{ ...report, ...change }] }));
  }
  for (const change of [{ guest: true }, { succeeded: false }, { targetOwner: null }, { destroyed: true }, { province: "harran" }]) {
    absent(inbox({ ...view, lastSeason: [{ ...entry, ...change }] }));
  }
  absent(inbox({ ...view, far: ["taidu"] }));
  absent(inbox({ ...view, lastSeason: [] }));
  absent(inbox({ ...view, lastSeason: [entry, { ...entry, guest: true }] }));
  const { body } = report;
  for (const text of [body.replace("did not storm", "stormed"), body.replace("takes nothing", "took the city"),
    body + "\n" + body.replace("did not storm", "stormed"), body.replace("Your army in Taidu", "He said Your army in Taidu")]) {
    absent(inbox({ ...view, inbox: [{ ...report, body: text }] }));
  }
});

test("a missing defender, a retreat or a loss elsewhere cannot stand for that army", () => {
  const { view, report, inbox, entry } = assault("Egypt");
  const loss = view.lastSeason.find(o => o.province === "gaza")!;
  const absent = (ask: SeatView) => expect(inbox(ask)).not.toContain("kept the city");
  absent({ ...view, lastSeason: [entry] });
  absent({ ...view, lastSeason: [entry, { ...loss, destroyed: false, fellBack: "sinai" }] });
  absent({ ...view, lastSeason: [loss, { ...entry, guest: true }] });
  const { body } = report;
  for (const text of [body.replace("in Hazzatu was", "in Men-nefer was"), body.replace("destroyed", "beaten back to Sinai"),
    body + "\nYour army in Hazzatu was beaten back to Sinai.",
    body.replace("Hazzatu stays yours", "Hazzatu fell"), body.replace("marched to Hazzatu", "marched to Sinai")]) {
    absent({ ...view, inbox: [{ ...report, body: text }] });
  }
});
