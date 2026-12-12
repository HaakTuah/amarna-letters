// A repeatable spectator game for browser checks and map pictures. A random age can end in the very first
// season, disabling "Play one season". Seed 1 lasts 29 seasons in the first game.
export async function beginScriptGame(page, { openAge = false } = {}) {
  const customize = page.getByText("Customize the table", { exact: true });
  await customize.click();
  await page.getByLabel("Seed", { exact: true }).fill("1");
  if (openAge) await page.getByLabel("An open age, with no end").check();
  await customize.click();
  await page.getByRole("radio", { name: /^The first game/, checked: true }).waitFor();
  await page.getByRole("radio", { name: /^Free:/, checked: true }).waitFor();
  await page.getByRole("button", { name: "Begin the age" }).click();
}
