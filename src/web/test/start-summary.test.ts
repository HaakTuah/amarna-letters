// Begin must confirm the selected game and cost context, even when the last visible preset is Showcase.
import { Presets } from "@amarna/llm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import * as settings from "../src/session/settings.ts";

vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));
vi.mock("../src/session/client.ts", () => ({ session: {} }));
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => ({ live: { hasRunner: false } }) }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test.each([
  [Presets.Free, {}, "Free · no key"],
  [Presets.Budget, {}, "Budget · see cost above"],
  [Presets.Standard, { simulateApi: true }, "Standard · simulated API"],
  [Presets.Showcase, { background: true, openAge: true }, "Showcase · open age · background · see cost above"],
  [Presets.Local, {}, "Local agents · your Claude subscription"],
  [Presets.Free, { narrator: "other:unknown" }, "Custom setup · see cost above"],
  [Presets.Local, { narrator: "Haiku", simulateApi: true }, "Custom setup · your Claude subscription · simulated API"],
] as const)("Begin confirms $2", async (preset, options, mode) => {
  vi.stubGlobal("location", new URL("http://localhost/"));
  const { Home } = await import("../src/pages/Home.tsx");
  const table = settings.newSettings();
  const watch = preset === Presets.Free;
  if (!watch) {
    Object.assign(table, { game: "full" }, settings.EndingOf.full);
    table.leaders.Hatti = "Human";
  }
  const choices = settings.choicesOf(table);
  preset.applyTo(choices);
  // Supply the configured table at the end of Home's initial setup. No worker, effects or launch.
  const configured = { ...settings.withChoices(table, choices), ...options };
  vi.spyOn(settings, "withChoices").mockReturnValueOnce(configured);
  const html = renderToStaticMarkup(createElement(Home));
  const start = html.slice(0, html.indexOf("Begin the age"));
  const confirmation = start.slice(start.lastIndexOf("<p>"), start.lastIndexOf("</p>")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  expect(confirmation).toBe(`${watch ? "You’ll watch the kings. The first game" : "You’ll play as Hatti. The full game"} · ${mode}`);
  expect(html).not.toContain("a whole game takes seconds");
});
