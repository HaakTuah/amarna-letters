// A finished age names its winner before the ledger and in the compact header, only on the season shown.
import { newGameState } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Play } from "../src/pages/Play.tsx";
import type { Session } from "../src/session/client.ts";
import { frame } from "./audio-frame.ts";

let game: Session;
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => game }));
vi.mock("../src/audio/AudioSwitches.tsx", () => ({ AudioSwitches: () => null }));
vi.mock("../src/audio/use-game-audio.ts", () => ({ useGameAudio: vi.fn() }));
vi.mock("../src/audio/player.ts", () => ({ player: { play: vi.fn() } }));
vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));

beforeEach(async () => {
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", class {});
  const { Session } = await import("../src/session/client.ts");
  game = new Session();
  game.viewAs = "Arwad";
});
afterEach(() => { vi.unstubAllGlobals(); });

function page(winners: string[] = [], view: "now" | "history" | "played on" = "now") {
  const ended = winners.length > 0 && view !== "played on";
  game.state = newGameState({ ended, winners });
  game.frames = [frame(0), frame(1), frame(2, { ended: winners.length > 0, winners })];
  game.historyTurn = view === "history" ? 1 : null;
  Object.assign(game.live, { hasRunner: true, ended, canPlayOn: ended, humans: ["Arwad"], phase: ended ? "The game has ended" : "Turn 3: orders" });
  return renderToStaticMarkup(createElement(Play));
}

test("the result and where to see the scoreboard precede the last seasons", () => {
  const panel = page(["Damascus"]).split('class="season-panel"')[1];
  expect(panel).toMatch(/Winner: Upe\..*Standings.*The last seasons/);
});

test.each([
  [["Damascus", "Hatti"], "Upe and Hatti"],
  [["Mane of Egypt"], "Mane of Egypt"],
] as const)("the final header makes room for the same winner names as the notice: %s", (winners, names) => {
  const header = page([...winners]).split('class="ending"')[1].split("</div>")[0];
  expect(header).toContain(`Winner: ${names}.`);
  expect(header).toContain(`class="short">Ended · winner ${names}</span>`);
  expect(header).not.toContain("The game has ended");
  expect(header).toContain("Play on into an open age");
});

test("an undecided age keeps the phase and the ending rule", () => {
  const text = page();
  expect(text).toMatch(/Orders being given.*Any season may be the last/);
  expect(text).not.toMatch(/winner/i);
});

test("looking back from the end does not reveal a future winner", () => {
  const text = page(["Damascus"], "history");
  expect(text).toMatch(/History.*Any season may be the last/);
  expect(text).not.toMatch(/winner|Play on into an open age/i);
});

test("playing on restores the live phase and the open age beside the recorded season", () => {
  const header = page(["Hatti"], "played on").split("</header>")[0];
  expect(header).toMatch(/Orders being given.*Hatti won it.*An open age, with no end/);
  expect(header).not.toMatch(/Ended · winner|Play on into an open age/);
});
