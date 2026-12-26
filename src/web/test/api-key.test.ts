// SECURITY.md, rule 7: a player's API keys last only for this page. The worker, route and game resume are independent.
import { afterEach, expect, test, vi } from "vitest";

vi.mock("../src/session/client.ts", () => ({ session: {} }));
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => ({ live: { hasRunner: false } }) }));
vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));
vi.mock("../src/ui/update.ts", () => ({ takeResume: () => null }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.resetModules();
});

function openPage(store: unknown) {
  vi.stubGlobal("location", { hostname: "example.test" });
  vi.stubGlobal("sessionStorage", store);
  return import("../src/pages/Home.tsx");
}

test("Opening the page discards only the old key and never reads or writes a value", async () => {
  const name = "amarna-api-key";
  const values = new Map([["amarna-resume", "game"], [name, ["old", "example"].join("-")]]);
  const store = {
    getItem: vi.fn((id: string) => values.get(id) ?? null),
    setItem: vi.fn(),
    removeItem: vi.fn((id: string) => values.delete(id)),
    clear: vi.fn(() => values.clear()),
  };
  const { keys } = await openPage(store);
  expect(keys.key).toBeFalsy();
  expect(store.getItem).not.toHaveBeenCalled();
  expect(store.setItem).not.toHaveBeenCalled();
  expect(store.removeItem).toHaveBeenCalledExactlyOnceWith(name);
  expect(store.clear).not.toHaveBeenCalled();
  expect([...values]).toEqual([["amarna-resume", "game"]]);
});

test("Each provider's key stays in memory for one page load", async () => {
  const store = { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() };
  const { keys } = await openPage(store);
  const first = ["first", "example"].join("-");
  const other = ["other", "example"].join("-");
  keys.key = first;
  keys.others.other = other;
  const same = await import("../src/pages/Home.tsx");
  expect(same.keys.key).toBe(first);
  expect(same.keys.others.other).toBe(other);
  vi.resetModules();
  const fresh = await openPage(store);
  expect(fresh.keys.key).toBeFalsy();
  expect(fresh.keys.others).toEqual({});
  expect(store.getItem).not.toHaveBeenCalled();
  expect(store.setItem).not.toHaveBeenCalled();
});

test.each([undefined, { removeItem() { throw new Error("blocked"); } }])("Page setup works without storage (case %#)", async (store) => {
  const { keys } = await openPage(store);
  expect(keys.key).toBeFalsy();
});

// Exercise the same edit callbacks the panel receives, with the worker and live game absent.
async function providerForm() {
  const { Home } = await openPage(undefined);
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const panel = vi.spyOn(await import("../src/components/ModelSettings.tsx"), "ProvidersPanel");
  return () => {
    const html = renderToStaticMarkup(createElement(Home));
    return { ...panel.mock.lastCall![0], html };
  };
}

const first = { id: "first", baseUrl: "http://localhost:1001/v1" };
const second = { id: "second", baseUrl: "http://localhost:1002/v1" };

test.each([
  { edit: "reordering", rows: [second, first], keep: true },
  { edit: "removal", rows: [second], keep: false },
  { edit: "renaming", rows: [{ ...first, id: "third" }, second], keep: false },
  { edit: "a new address", rows: [{ ...first, baseUrl: first.baseUrl + "/next" }, second], keep: false },
])("A provider key follows only its exact ID and address after $edit", async ({ rows, keep }) => {
  const form = await providerForm();
  const samples = { first: ["first", "sample"].join("-"), second: ["second", "sample"].join("-") };
  const original = [first, second];
  form().change((c) => (c.providers = original));
  form().onKey(first.id, samples.first);
  form().onKey(second.id, samples.second);
  expect(form().keys).toEqual(samples);
  form().change((c) => (c.providers = rows));
  const expected = keep ? samples : { second: samples.second };
  expect(form().keys).toEqual(expected);
  form().change((c) => (c.providers = original));
  expect(form().keys).toEqual(expected);
});

test("Other providers need a unique ID distinct from the built-in provider to enter a key", async () => {
  const form = await providerForm();
  form().change((c) => (c.providers = [{ ...first, id: "" }, { ...first, id: "anthropic" }, first, { ...second, id: first.id }, second]));
  const fields = form().html.match(/<input\b[^>]*type="password"[^>]*>/g) ?? [];
  expect(fields.map((field) => field.includes("disabled"))).toEqual([true, true, true, true, false]);
});

test("An invalid provider ID has a correction beside it before the next field", async () => {
  const form = await providerForm();
  form().change((c) => (c.providers = [{ ...first, id: "anthropic" }]));
  const invalid = form().html;
  const input = invalid.indexOf('aria-describedby="provider-id-0"');
  const hint = invalid.indexOf('id="provider-id-0"');
  expect(input).toBeGreaterThan(0);
  expect(hint).toBeGreaterThan(input);
  expect(hint).toBeLessThan(invalid.indexOf("<select", input));
  form().change((c) => (c.providers = [first]));
  expect(form().html.includes("provider-id-0")).toBe(false);
});

test("Standard names the required key and explains it before submission, while Free needs no key", async () => {
  const form = await providerForm();
  const { Presets } = await import("@amarna/llm");
  expect(form().html.includes("anthropic-key-title")).toBe(false);
  form().change((c) => Presets.Standard.applyTo(c));
  const field = form().html.match(/<input\b[^>]*aria-labelledby="anthropic-key-title"[^>]*>/)?.[0];
  expect(field).toContain('aria-describedby="anthropic-key-help"');
  expect(field).toContain('aria-required="true"');
  expect(field).toContain('aria-invalid="false"');
});

test("The rejected key field is linked to the alert that explains the correction", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { AnthropicKeyField } = await import("../src/components/ModelSettings.tsx");
  const { MissingKey } = await import("../src/session/setup-keys.ts");
  const html = renderToStaticMarkup(createElement(AnthropicKeyField, { inputRef: null, value: "", invalid: true, onChange: vi.fn() }));
  const input = html.match(/<input\b[^>]*>/)?.[0];
  expect(input).toContain('aria-invalid="true"');
  expect(input).toContain('aria-describedby="anthropic-key-error anthropic-key-help"');
  const alert = html.match(/<div\b[^>]*role="alert"[^>]*>[^<]*<\/div>/)?.[0];
  expect(alert).toContain('id="anthropic-key-error"');
  expect(alert).toContain(MissingKey);
});

test("The game takes only its own provider keys, keeping the built-in key separate", async () => {
  const { keysForGame } = await import("../src/session/setup-keys.ts");
  const page = { key: ["built", "in"].join("-"), others: { first: "one", second: "two", anthropic: "other" } };
  const current = [first, second];
  const inUse = { providers: current, providersInUse: ["first", "anthropic"] };
  expect(keysForGame(page, current, inUse)).toEqual({ first: "one", anthropic: page.key });
  const moved = { ...first, baseUrl: first.baseUrl + "/next" };
  expect(keysForGame(page, current, { ...inUse, providers: [moved, second] })).toEqual({ first: "", anthropic: page.key });
  expect(keysForGame(page, current, { ...inUse, providers: [first, moved] })).toEqual({ first: "", anthropic: page.key });
  expect(keysForGame({ ...page, others: {} }, current, { providers: current, providersInUse: ["first"] })).toEqual({ first: "" });
  expect(keysForGame(page, current, { providers: current, providersInUse: [] })).toEqual({});
});

test("A missing-key hint clears on Free, simulation or key entry, leaving unrelated advice alone", async () => {
  const { Presets } = await import("@amarna/llm");
  const { choicesOf, newSettings, withChoices } = await import("../src/session/settings.ts");
  const { MissingKey, setupNotice } = await import("../src/session/setup-keys.ts");
  const settings = newSettings();
  const choices = choicesOf(settings);
  Presets.Standard.applyTo(choices);
  const paid = withChoices(settings, choices);
  expect(setupNotice(MissingKey, paid, " ")).toBe(MissingKey);
  expect(setupNotice(MissingKey, paid, "sample")).toBeNull();
  expect(setupNotice(MissingKey, { ...paid, simulateApi: true }, "")).toBeNull();
  Presets.Free.applyTo(choices);
  const free = withChoices(settings, choices);
  expect(setupNotice(MissingKey, free, "")).toBeNull();
  expect(setupNotice("Set a limit", free, "")).toBe("Set a limit");
});
