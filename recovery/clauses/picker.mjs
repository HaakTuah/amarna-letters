// #1079. Compare the displayed answer targets and verify the resulting human orders.
import assert from "node:assert/strict";
import { build } from "vite";
import { chromium } from "playwright";
import {
  ClauseKindValues, ProposalKinds, RequestKinds, clause, clauseError, checkClauses, newHostReply, renderClause,
} from "@amarna/engine";

export async function openPanels() {
  const bundle = await build({
    configFile: false, publicDir: false, logLevel: "error", define: { "process.env.NODE_ENV": '"production"' },
    build: { write: false, lib: { entry: "recovery/clauses/panels.jsx", formats: ["iife"], name: "Panels" } },
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ offline: true, serviceWorkers: "block" });
    page.setDefaultTimeout(3000);
    await page.setContent('<div id="root"></div>');
    await page.addScriptTag({ content: (Array.isArray(bundle) ? bundle[0] : bundle).output.find(x => x.type === "chunk").code });
    assert.equal(await page.evaluate(() => typeof window.ask), "function");
    return page;
  } catch (e) {
    await browser.close();
    throw e;
  }
}

export async function inspect(page, a, court, structured) {
  const show = () => page.evaluate(data => window.ask(data), { a, court, structured });
  const primary = page.locator(".clauses select").first();
  const target = page.getByTitle("What it answers");
  const values = selector => selector.locator("option").evaluateAll(os => os.map(o => o.value));
  const valid = [...ProposalKinds, ...RequestKinds, "gift"];
  const missing = ["protect", "serve", "askProtect", "askServe"];
  const check = c => clauseError(c, a.host, a.from, a.turn);
  await show();
  assert.deepEqual(await page.locator(".notice li").allInnerTexts(), a.clauses.map(c => renderClause(c, a.from, a.host)));
  assert.match(await page.locator("body").innerText(), /inventory lists 20 shekels.*weighers find 18 shekels/);
  assert.equal(await page.getByText("Seal the tablet").count(), 0);
  for (const k of missing) assert.ok((await values(primary)).includes(k));
  for (const kind of ["accept", "refuse", "counter"]) {
    await primary.selectOption(kind);
    const options = await values(target);
    assert.equal(await target.inputValue(), "peace");
    assert.deepEqual(valid.filter(k => !options.includes(k)), missing);
    assert.equal(options.length, valid.length - missing.length);
    assert.ok(options.every(k => valid.includes(k)));
    for (const answers of [...ClauseKindValues, null, "unknown"]) {
      const amount = kind === "counter" && ["askGold", "askTribute", "tribute", "gift"].includes(answers) ? 5 : null;
      const c = clause(kind, { answers, amount });
      assert.equal(check(c) === null, valid.includes(answers));
      assert.deepEqual(checkClauses([c], a.host, a.from, a.turn).kept, valid.includes(answers) ? [c] : []);
    }
  }
  assert.ok(check(clause("counter", { answers: "tribute" })));
  assert.ok(check(clause("counter", { answers: "askProtect", province: "unknown" })));
  assert.ok(check(clause("passage", { turn: a.turn })));
  assert.equal(check(clause("passage", { turn: a.turn + 1 })), null);

  const orders = {};
  for (const [key, c] of [
    ["empty", null], ["offer", clause("protect")], ["tribute", clause("accept", { answers: "tribute" })],
    ["decline", clause("refuse", { answers: "tribute" })], ["default", clause("accept", { answers: "peace" })],
  ]) {
    await show();
    if (c) {
      await primary.selectOption(c.kind);
      if (c.answers && key !== "default") await target.selectOption(c.answers);
      await page.getByRole("button", { name: "Add clause" }).click();
      assert.equal(await page.locator(".clause .tablet").innerText(), renderClause(c, a.host, a.from));
    }
    await page.getByRole("button", { name: "Answer", exact: true }).click();
    orders[key] = await page.evaluate(() => window.reply);
    assert.deepEqual(orders[key], newHostReply({ end: true, clauses: c ? [c] : [] }));
  }
  console.log("UI targets", valid.length - missing.length, "of", valid.length, "for each answer. Missing", missing.join(", "));
  return orders;
}
