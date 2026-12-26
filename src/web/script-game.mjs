// A repeatable spectator game for browser checks and map pictures. A random age can end in the very first
// season, disabling "Play one season". Seed 1 lasts 29 seasons in the first game.
export async function beginScriptGame(page, { openAge = false, name = "opening" } = {}) {
  const customize = page.getByText("Customize the table", { exact: true });
  await browserStep(`${name}, open Customize the table`, () => customize.click());
  await browserStep(`${name}, fill Seed with 1`, () => page.getByLabel("Seed", { exact: true }).fill("1"));
  if (openAge) await browserStep(`${name}, check An open age, with no end`, () => page.getByLabel("An open age, with no end").check());
  await browserStep(`${name}, close Customize the table`, () => customize.click());
  await browserStep(`${name}, wait for The first game to be checked`, () => page.getByRole("radio", { name: /^The first game/, checked: true }).waitFor());
  await browserStep(`${name}, wait for Free to be checked`, () => page.getByRole("radio", { name: /^Free:/, checked: true }).waitFor());
  await browserStep(`${name}, click Begin the age`, () => page.getByRole("button", { name: "Begin the age" }).click());
}

// Playwright often puts the control on a later line. Keep the smoke log's first line independent of page content.
export async function browserStep(label, run) {
  try {
    return await run();
  } catch (cause) {
    throw new Error(`${label}: ${cause?.name === "TimeoutError" ? "timed out" : "failed"}`, { cause });
  }
}
