// Item 18b, "The seal button knows what waits". Play the first game through the screen alone.
// After building src/web, run node src/web/first-game.mjs [dist directory] [picture directory].
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, relative, resolve, sep } from "node:path";
import { dist } from "./serve-dist.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const site = resolve(process.argv[2] ?? dist);
const pictures = process.argv[3];
const origin = "https://offline.invalid";
const files = new Map();
for (const entry of await readdir(site, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  files.set("/" + relative(site, path).split(sep).join("/"), path);
}

async function offline(route) {
  const request = route.request();
  const url = new URL(request.url());
  const path = files.get(url.pathname === "/" ? "/index.html" : url.pathname);
  if (url.origin !== origin || request.method() !== "GET" || !path || request.resourceType() === "media" || url.pathname.startsWith("/audio/"))
    return route.abort();
  await route.fulfill({ path });
}

const button = (scope, name) => scope.getByRole("button", { name, exact: true });
const seal = (page) => button(page, "Seal the orders for this season");
const bar = (page) => page.locator(".seal-bar");

async function open(page, seat, seed) {
  await page.goto(origin);
  await page.getByLabel("Your seat").selectOption(seat);
  const customize = page.getByText("Customize the table", { exact: true });
  await customize.click();
  await page.getByLabel("Seed", { exact: true }).fill(String(seed));
  await customize.click();
  assert(await page.getByRole("radio", { name: /^The first game/, checked: true }).isVisible(), "Expected the first game");
  assert(await page.getByRole("radio", { name: /^Free:/, checked: true }).isVisible(), "Expected Free");
  await button(page, "Begin the age").click();
  await page.locator(".orders").waitFor();
  await page.keyboard.press("3"); // Fast, while still stopping for every decision.
}

async function shot(page, name) {
  if (pictures) await page.screenshot({ path: join(pictures, name + ".png") });
}

// Playwright would scroll an offscreen button into view before clicking it. Test its actual position first.
async function reachable(control) {
  assert(await control.isVisible(), `Missing ${control}`);
  const issue = await control.evaluate((el) => {
    const { top, bottom, left, right, width, height } = el.getBoundingClientRect();
    if (top < 0 || left < 0 || bottom > innerHeight || right > innerWidth)
      return `outside the viewport at (${Math.round(left)}, ${Math.round(top)})`;
    const size = matchMedia("(pointer: coarse)").matches ? 44 : 24;
    if (width < size || height < size) return `smaller than ${size}px`;
    for (const x of [left + 3, left + width / 2, right - 3])
      for (const y of [top + 3, top + height / 2, bottom - 3])
        if (!el.contains(document.elementFromPoint(x, y))) return "covered or clipped";
    return "";
  });
  assert(!issue, `${control} ${issue}`);
}

const next = (page) => bar(page).getByRole("button", { name: /^(Next · |0 new matters since the last seal$)/ });
const date = (page) => page.locator(".when .date");
const tab = (page, name) => button(page.locator(".tabs"), name);
const winner = (page) => page.locator(".ending .long:visible, .ending .short:visible").filter({ hasText: /winner:? .+/i });

async function checkBar(page) {
  await reachable(seal(page));
  assert(await seal(page).isEnabled());
  await reachable(button(bar(page), "Seal and sleep until something concerns me"));
  await reachable(next(page));
}

// The worker can bring another envoy before returning to orders. Wait for a fresh decision or the actual ending.
async function submit(page, control) {
  const old = await bar(page).elementHandle();
  await control.click();
  await page.waitForFunction((previous) => !previous.isConnected, old);
  await old.dispose();
  await bar(page).or(winner(page)).waitFor();
}

async function audience(page) {
  const heading = page.getByRole("heading", { name: /^An envoy of .+ before your throne/ });
  const title = await heading.innerText();
  const court = title.match(/^An envoy of (.+) before your throne/)[1];
  const line = bar(page).locator("p");
  const before = await line.innerText();
  assert(before.startsWith("This audience · "));
  assert.equal(await tab(page, "Audience!").count(), 0);
  await tab(page, "Season").click();
  assert(!(await heading.isVisible()));
  assert.equal(await seal(page).count(), 0);
  const action = "Return to audience · 1 answer due";
  const label = action + before.slice("This audience".length);
  const back = button(bar(page), label);
  await reachable(back);
  assert.equal(await back.innerText(), action);
  assert((await back.getAttribute("aria-label")).includes(`envoy of ${court}`));
  assert.equal(await back.getAttribute("title"), label + " (N)");
  const old = await bar(page).elementHandle();
  await back.click();
  await heading.and(page.locator(":focus")).waitFor();
  assert.equal(await heading.innerText(), title);
  assert.equal(await line.innerText(), before);
  assert(await old.evaluate(el => el.isConnected), "The return changed the audience request");
  await old.dispose();
  assert.equal(await seal(page).count(), 0);
}

async function quiet(page, ruler) {
  const count = button(bar(page), "0 new matters since the last seal");
  assert(await count.isDisabled());
  assert.equal(await count.innerText(), "0 new matters");
  const line = bar(page).locator("p");
  assert.equal(await line.innerText(), `Seal sends ${ruler}’s orders and ends your turn.`);
  assert(await line.getAttribute("id"));
  assert(await line.evaluate(el => el.scrollHeight <= el.clientHeight), "The seal explanation is clipped");
  assert.equal(await seal(page).getAttribute("aria-describedby"), await line.getAttribute("id"));
}

// Only Add puts the toll in the queue. Reach it from another tab, then remove it before sealing.
async function checkQueue(page) {
  const row = page.locator(".orders .row").filter({ has: page.getByText("Toll", { exact: true }) });
  const queued = button(bar(page), "Show 1 queued order");
  await row.locator("input").fill("5");
  assert.equal(await queued.count(), 0);
  await button(row, "Add").click();
  assert(await page.locator(".panelbody").evaluate(el => el.scrollTop > 0));
  await reachable(queued);
  await quiet(page, "Egypt");
  await tab(page, "Inbox").click();
  await reachable(queued);
  await queued.press("Enter");
  const section = page.locator("#orders-other:focus");
  await section.waitFor();
  assert((await section.innerText()).includes("toll of 5%"));
  const remove = button(section, "Remove");
  await reachable(remove);
  assert(await section.locator("small").evaluate(el => {
    const panel = el.closest(".panelbody").getBoundingClientRect();
    const text = el.getBoundingClientRect();
    return text.top >= panel.top && text.bottom <= panel.bottom && text.left >= panel.left && text.right <= panel.right;
  }), "The toll is clipped on arrival");
  assert(await page.evaluate(() => scrollX === 0 && scrollY === 0), "The queue scrolled the page");
  await checkBar(page);
  await page.keyboard.press("Tab");
  await button(page.locator("#orders-other"), "Remove").and(page.locator(":focus")).waitFor();
  await page.keyboard.press("Enter");
  assert.equal(await queued.count(), 0);
  await quiet(page, "Egypt");
}

// Egypt faces an envoy and a border incursion. Add two orders whose expiry should also be shown.
async function orders(page, name) {
  await checkBar(page);
  await quiet(page, "Egypt");
  if (name === "phone") {
    const original = page.viewportSize();
    for (const size of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
      await page.setViewportSize(size);
      await checkQueue(page);
    }
    await page.setViewportSize(original);
  }
  await checkQueue(page);
  for (const [from, to] of [["Akhetaten", "Men-nefer"], ["Men-nefer", "Akhetaten"]]) {
    const unit = page.locator("#orders-troops .unitrow").filter({ hasText: "Army " + from }).locator("select");
    await unit.first().selectOption({ label: "Support" });
    await unit.nth(1).selectOption({ label: "Egypt A " + to });
  }
  await quiet(page, "Egypt");
  const body = page.locator(".panelbody");
  await body.locator(".orders button").last().scrollIntoViewIfNeeded();
  assert(await body.evaluate((el) => el.scrollTop > 0));
  await reachable(button(bar(page), "Show 2 queued unit orders"));
  await checkBar(page);
  await tab(page, "Season").click();
  const opening = await page.locator(".season-panel p").first().innerText();
  assert(opening.startsWith("Open Your orders to make changes. Seal ends your turn. "));
  assert.doesNotMatch(opening, /Step forward/);
  assert(await button(page, "Play one season").isDisabled());
  await checkBar(page);
  await submit(page, seal(page));
  await audience(page);
  await answerEnvoys(page);
  await checkBar(page);
  await shot(page, name + "-waiting");
  await cycle(page, name);
}

// End each audience with the form's default answer.
async function answerEnvoys(page) {
  for (let n = 0; !await winner(page).isVisible() && !await seal(page).isVisible(); n++) {
    assert(n < 100, "No return from audiences");
    await submit(page, button(page, "Answer"));
  }
}

// A long waiting line, the brief and a draft used to leave less room than one control.
async function waitingDraft(page) {
  const original = page.viewportSize();
  const fields = page.locator("#orders-troops .unitrow").filter({ hasText: "Army Men-nefer" }).locator("select");
  await fields.first().selectOption("support");
  await fields.nth(1).selectOption({ label: "Egypt A Akhetaten" });
  const queued = button(bar(page), "Show 1 queued unit order");
  for (const size of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
    await page.setViewportSize(size);
    if (size.width < size.height) await reachable(button(page, "Enlarge the panel"));
    await reachable(queued);
    await queued.tap();
    await page.locator("#orders-troops .unitrow:focus").waitFor();
    await reachable(fields.first());
    await checkBar(page);
    assert(await page.locator(".timebar").evaluate(el => el.scrollWidth <= el.clientWidth), "The timeline is clipped");
  }
  await fields.first().selectOption("hold");
  await page.setViewportSize(original);
}

async function cycle(page, name) {
  const before = await date(page).innerText();
  const threat = "This season · Army of Seir seen at Hazzatu.";
  const orders = ["Men-nefer", "Akhetaten"].map((place) => `Last season · Your army at ${place} finished its support order.`);
  await tab(page, "Inbox").click();
  for (const [i, text] of [threat, ...orders, threat].entries()) {
    await checkBar(page);
    const n = next(page);
    assert.equal(await n.getAttribute("aria-label"), "Next · 3 new matters since the last seal · " + text);
    await n.click();
    const target = page.locator(".panelbody :focus");
    await target.waitFor();
    assert.equal(await bar(page).locator("p").innerText(), `${1 + i % 3} of 3 · ${text}`);
    assert.equal(await date(page).innerText(), before);
    if (text === threat) {
      assert.equal(await target.locator("h3").first().innerText(), "Troops");
      const town = page.locator(".mapview .plabel:not(.off)").filter({ hasText: /^Hazzatu$/ });
      await town.waitFor();
    } else {
      const place = text.match(/army at (.+) finished/)[1];
      assert((await target.locator("span").first().innerText()).includes("Army " + place));
    }
    const order = target.locator("select").first();
    await order.waitFor();
    assert(await order.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    }), "The next order is out of reach");
    if (i === 1) await shot(page, name + "-next");
    if (i === 1 && name === "phone") await waitingDraft(page);
  }
  await checkBar(page);
  await seal(page).click();
  await date(page).filter({ hasNotText: before }).waitFor();
}

// A card can scroll even when its heading covers every line. Hit-test the words before any action could reveal them.
async function checkMapCard(page) {
  const original = page.viewportSize();
  await tab(page, "Search").tap();
  await page.getByRole("searchbox", { name: "Search" }).fill("Arwada");
  await page.getByLabel("Kind", { exact: true }).selectOption("province");
  const result = page.locator(".prow").filter({ has: page.getByText("Arwada", { exact: true }) });
  const card = page.getByRole("dialog", { name: "Arwada", exact: true });
  const close = button(card, "Close");
  for (const size of [{ width: 320, height: 568 }, { width: 568, height: 320 }, original]) {
    await page.setViewportSize(size);
    await button(result, "On the map").tap();
    await card.waitFor();
    assert(await card.evaluate(el => !el.scrollLeft && !el.scrollTop && el.scrollWidth === el.clientWidth), "Map card overflows");
    await reachable(close);
    await reachable(button(card, "History"));
    await reachable(card.getByRole("link", { name: /^Learn more/ }));
    assert(await card.locator(":scope > p").first().evaluate(p => {
      const range = document.createRange();
      range.selectNodeContents(p.firstChild);
      const line = range.getBoundingClientRect();
      const box = p.parentElement.getBoundingClientRect();
      return line.bottom <= box.bottom && p.contains(document.elementFromPoint(line.x + line.width / 2, line.y + line.height / 2));
    }), "The province holder is hidden");
    await checkBar(page);
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 15);
    await page.mouse.wheel(0, await card.evaluate(el => el.scrollHeight));
    await page.waitForFunction(el => {
      const end = el.lastElementChild;
      const line = [...end.getClientRects()].at(-1);
      return el.scrollTop > 0 && end.contains(document.elementFromPoint(line.x + line.width / 2, line.y + line.height / 2));
    }, await card.elementHandle());
    await reachable(close);
    await close.tap();
    await card.waitFor({ state: "hidden" });
    assert(await page.evaluate(() => !scrollX && !scrollY), "The card scrolled the page");
  }
  await tab(page, "Your orders").tap();
}

// A small seat and a short age exercise every turn without changing the ending settings.
async function finish(page, name) {
  await open(page, "Arwad", 3);
  await quiet(page, "Arwad");
  if (name === "phone") await checkMapCard(page);
  let sealed = 0;
  while (!await winner(page).isVisible()) {
    await checkBar(page);
    const before = await date(page).innerText();
    await submit(page, seal(page));
    ++sealed;
    await answerEnvoys(page);
    if (!await winner(page).isVisible()) assert.notEqual(await date(page).innerText(), before);
    assert(sealed <= 32, "The first game went past its cap");
  }
  assert.equal(await bar(page).count(), 0);
  await shot(page, name + "-ending");
  console.log(`${name}: first game ended after ${sealed} seals`);
}

const browser = await chromium.launch({ args: ["--mute-audio"] });
try {
  for (const [name, viewport, colorScheme] of [
    ["desktop", { width: 1366, height: 921 }, "light"],
    ["phone", { width: 390, height: 844 }, "dark"],
  ]) {
    const phone = name === "phone";
    const context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, colorScheme, serviceWorkers: "block" });
    try {
      await context.route("**/*", offline);
      await context.routeWebSocket("**/*", (socket) => socket.close());
      const page = await context.newPage();
      page.setDefaultTimeout(120000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.name));
      await open(page, "Egypt", 76546);
      await shot(page, name + "-opening");
      await orders(page, name);
      await finish(page, name);
      assert.deepEqual(errors, []);
    } catch (error) {
      process.exitCode = 1;
      console.error(`${name}: ${error.message.split("\n").slice(0, 3).join(" ")}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
