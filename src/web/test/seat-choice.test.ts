// The start screen offers a seat before the presets and confirms who will give orders at Begin.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import * as settings from "../src/session/settings.ts";

// Render the real setup without a worker, browser history or a running game.
vi.mock("../src/session/client.ts", () => ({ session: {} }));
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => ({ live: { hasRunner: false } }) }));
vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function startScreen(...players: string[]) {
  vi.stubGlobal("location", new URL("https://game.invalid/"));
  const { Home } = await import("../src/pages/Home.tsx");
  if (players.length) {
    const table = settings.newSettings();
    for (const power of players) table.leaders[power] = "Human";
    vi.spyOn(settings, "newSettings").mockReturnValue(table);
  }
  return renderToStaticMarkup(createElement(Home));
}

test("watching is the default, with a choice to play before the first preset", async () => {
  const html = await startScreen();
  const seat = html.indexOf("Your seat");
  const presets = html.indexOf('aria-label="Game presets"');
  expect(seat).toBeGreaterThan(-1);
  expect(seat).toBeLessThan(presets);
  expect(html.slice(seat, presets)).toMatch(/selected=""[^>]*>Watch the kings .*Play as Hatti/);
  expect(html.slice(seat, presets)).not.toContain("Play as Babylonia");
});

test.each([
  { players: [], line: "You’ll watch the kings." },
  { players: ["Hatti"], line: "You’ll play as Hatti." },
  { players: ["Hatti", "Arwad"], line: "Human players at 2 courts." },
])("Begin confirms the choice for $players", async ({ players, line }) => {
  const html = await startScreen(...players);
  const end = html.slice(html.indexOf("Customize the table"), html.indexOf("Begin the age"));
  const description = end.match(/<button[^>]*aria-describedby="([^"]+)"[^>]*>$/)?.[1];
  expect(description).toBeTruthy();
  expect(end.includes(`id="${description}">${line}</`)).toBe(true);
});
