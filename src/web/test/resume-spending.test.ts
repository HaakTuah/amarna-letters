/** A saved game's meter and the pause before the next season keep the table's spending choice. */
import { expect, test, vi } from "vitest";
import { Everything, GameLog, newModelCall } from "@amarna/game";
import { AnthropicId, SdkTransport, SimulatedApi, choicesFromHeader, type SeatChoices } from "@amarna/llm";
import { SessionBudget, checkedBudget, editedLimit, retainedLimit } from "../src/session/budget.ts";
import { SessionCore } from "../src/session/core.ts";
import type { Live } from "../src/session/protocol.ts";
import { newSettings, settingsFromHeader } from "../src/session/settings.ts";
import { saveLog } from "../src/session/storage.ts";

type ModelLibrary = typeof import("@amarna/llm");

vi.mock("@amarna/llm", async (load) => {
  const llm = await load<ModelLibrary>();
  return { ...llm, SdkTransport: vi.fn(), providersFor: (c: SeatChoices) => llm.providersFor(c, null, {}, undefined, new llm.SimulatedApi()) };
});
vi.mock("../src/session/storage.ts", () => ({ saveLog: vi.fn(async () => true), savedBatches: {} }));

const table = { savedHere: true, providers: [], prices: {}, pauseFallbackShare: 0.5 };

function monitor() {
  let live: Live;
  let text = "";
  const session = new SessionCore((m) => {
    if (m.type === "update") live = m.live;
    if (m.type === "export") text = m.text;
  });
  return {
    session,
    live: () => live,
    async log() {
      await session.handle({ type: "export", id: 1, parts: Everything });
      return GameLog.fromJsonl(text);
    },
  };
}

async function opening() {
  const settings = newSettings();
  settings.seed = 7;
  settings.leaders.Egypt = "Sonnet";
  settings.budgetUsd = 0.75;
  settings.capMin = settings.capMax = 1;
  const game = monitor();
  await game.session.start(settings, {});
  const log = await game.log();
  log.addCall(newModelCall({ key: "setup/entry", costUsd: 0.75 }));
  return log;
}

test("A reload keeps the chosen cap, the current table's prices and the spending of the original attempts", async () => {
  const log = await opening();
  const prices = { "local:model": [0, 0, 0] as [number, number, number] };
  const settings = settingsFromHeader(log.header, { ...table, prices });
  expect(settings.budgetUsd).toBe(0.75);
  expect(settings.prices).toEqual(prices);
  const game = monitor();
  await game.session.load(log.toJsonl(), false, {});
  await game.session.handle({ type: "clear" });
  expect(game.live().readOnly).toBe(true);
  expect(game.live().cost).toBe(0.75);
  expect(game.live().settings.budgetUsd).toBe(0.75);
});

test("Both ways to advance pause at the saved limit, and a raise and an open age each survive the next save", async () => {
  const game = monitor();
  await game.session.load((await opening()).toJsonl(), true, {}, table);
  await game.session.step();
  expect(game.live().notice).toBeTypeOf("string");
  expect(game.live().notice).toMatch(/budget/);
  expect((await game.log()).calls).toHaveLength(1);
  game.session.setAuto(true);
  expect(game.live().auto).toBe(false);
  expect(game.live().cost).toBe(0.75);
  await game.session.handle({ type: "budget", by: 5 });
  const lastSave = () => GameLog.fromJsonl(vi.mocked(saveLog).mock.calls.at(-1)![2]);
  expect(choicesFromHeader(lastSave().header).spending.limitUsd).toBe(5.75);
  await game.session.step();
  const after = lastSave();
  expect(after.totalCost).toBeGreaterThan(0.75);
  expect(choicesFromHeader(after.header).spending.limitUsd).toBe(5.75);
  await game.session.playOn(93);
  const open = lastSave();
  expect(open.has("t1/play-on")).toBe(true);
  expect(settingsFromHeader(open.header, table).budgetUsd).toBe(93);
  const again = monitor();
  await again.session.load(open.toJsonl(), true, {}, table);
  expect((await again.log()).calls).toEqual(open.calls);
  expect(choicesFromHeader((await again.log()).header).spending.limitUsd).toBe(93);
});

test("A supplied record cannot set a live table's allowance, and an open age needs a hand-set limit", async () => {
  const log = await opening();
  const file = { ...table, savedHere: false };
  const game = monitor();
  await game.session.load(log.toJsonl(), true, {}, file);
  expect(game.session.canPlay).toBe(false);
  const chosen = { ...file, budgetUsd: 0.5 };
  await game.session.load(log.toJsonl(), true, {}, chosen);
  expect(choicesFromHeader((await game.log()).header).spending.limitUsd).toBe(0.5);
  log.header.jobs = "";
  log.header.config.openAge = true;
  const old = monitor();
  await old.session.load(log.toJsonl(), true, {}, table);
  expect(old.session.canPlay).toBe(false);
  const manual = { ...table, budgetUsd: 7 };
  await old.session.load(log.toJsonl(), true, {}, manual);
  expect(old.session.canPlay).toBe(true);
  expect(choicesFromHeader((await old.log()).header).spending.limitUsd).toBe(7);
});

test("A missing answer at the limit waits for the table, with no request, fallback or replacement of the save", async () => {
  const log = await opening();
  log.header.narrator = "Sonnet 5.5 narrator";
  const first = log.decisions.find((d) => d.key.startsWith("setup/persona/"))!;
  const text = log.toJsonl().split("\n").filter((line) => !line.includes(JSON.stringify(first.key))).join("\n");
  const send = vi.spyOn(SimulatedApi.prototype, "send");
  try {
    const game = monitor();
    vi.mocked(saveLog).mockClear();
    await game.session.load(text, true, {}, table, "in-progress");
    await game.session.save();
    expect(send).not.toHaveBeenCalled();
    expect(saveLog).not.toHaveBeenCalled();
    expect(game.session.canPlay).toBe(false);
    const approved = { ...table, budgetUsd: 2 };
    await game.session.load(text, true, {}, approved, "in-progress");
    const back = await game.log();
    expect(send).toHaveBeenCalledTimes(1);
    expect(back.authorOf(first.key)?.kind).toBe("model");
    expect(back.calls[0]).toEqual(log.calls[0]);
    expect(back.totalCost).toBeGreaterThan(log.totalCost);
  } finally {
    send.mockRestore();
  }
});

test("A local model priced at zero can continue for free, a model with no price cannot spend", async () => {
  const log = await opening();
  log.header.seats.set("Egypt", "local:example leader");
  log.header.jobs = "";
  const local = { ...table, providers: [{ id: "local", baseUrl: "http://localhost" }], savedHere: false };
  const game = monitor();
  await game.session.load(log.toJsonl(), true, {}, { ...local, budgetUsd: 1 });
  expect(game.session.canPlay).toBe(false);
  await game.session.load(log.toJsonl(), true, {}, { ...local, prices: { "local:example": [0, 0, 0] } });
  expect(game.session.canPlay).toBe(true);
  await game.session.step();
  const back = await game.log();
  expect(back.has("t1/orders/Egypt")).toBe(true);
  expect(back.totalCost).toBe(log.totalCost);
  expect(choicesFromHeader(back.header).spending.limitUsd).toBe(0);
});

async function observeSends(run: (sent: () => number) => Promise<void>) {
  const send = vi.spyOn(SimulatedApi.prototype, "send");
  vi.mocked(saveLog).mockClear();
  try {
    await run(() => send.mock.calls.length);
  } finally {
    send.mockRestore();
  }
}

function missing(log: GameLog, key: string) {
  const absent = JSON.stringify(key);
  return log.toJsonl().split("\n").filter((line) => !line.startsWith('{"type":"decision","key":' + absent + ",")).join("\n");
}

async function ended(chronicles: boolean) {
  const game = monitor();
  await game.session.start({ ...newSettings(), seed: 7, capMin: 1, capMax: 1, narrator: "Sonnet", chronicles, budgetUsd: 20 }, {});
  await game.session.step();
  const log = await game.log();
  expect(log.decisions.some((d) => d.key.startsWith("end/chronicle/"))).toBe(chronicles);
  return log;
}

test("A completed age with chronicles switched off stays complete without new paid calls", async () => {
  const log = await ended(false);
  await observeSends(async (sent) => {
    const game = monitor();
    await game.session.load(log.toJsonl(), true, {}, table);
    expect(sent()).toBe(0);
    expect((await game.log()).calls).toEqual(log.calls);
  });
});

test("A paid retelling waits at the saved limit even after the age has ended", async () => {
  const log = await ended(true);
  await observeSends(async (sent) => {
    const game = monitor();
    await game.session.load(log.toJsonl(), true, {}, { ...table, budgetUsd: log.totalCost });
    await game.session.handle({ type: "chroniclesAnew" });
    expect(sent()).toBe(0);
    expect((await game.log()).calls).toEqual(log.calls);
    await game.session.handle({ type: "budget", by: 5 });
    await game.session.handle({ type: "chroniclesAnew" });
    expect(sent()).toBeGreaterThan(0);
  });
});

test("An interrupted season keeps its charges, waits over the cap, and recovers only the absent order", async () => {
  const first = monitor();
  await first.session.load((await opening()).toJsonl(), true, {}, { ...table, budgetUsd: 5 });
  await first.session.step();
  const whole = await first.log();
  const key = "t1/orders/Egypt";
  expect(whole.authorOf(key)?.kind).toBe("model");
  const text = missing(whole, key);
  await observeSends(async (sent) => {
    const game = monitor();
    await game.session.load(text, true, {}, { ...table, budgetUsd: 0.5 }, "interrupted");
    await game.session.save();
    expect(sent()).toBe(0);
    expect(saveLog).not.toHaveBeenCalled();
    expect(game.session.canPlay).toBe(false);
    await game.session.load(text, true, {}, table);
    const completed = await game.log();
    expect(sent()).toBe(1);
    expect(completed.calls.slice(0, -1)).toEqual(whole.calls);
    expect(completed.calls.at(-1)?.key).toBe(key);
    expect(completed.authorOf(key)?.kind).toBe("model");
    expect(completed.totalCost).toBeGreaterThan(whole.totalCost);
  });
});

test("When the first recovery attempt uses the balance, its bill survives and a blocked retry is never counted", async () => {
  const log = await opening();
  log.header.narrator = "Sonnet 5.5 narrator";
  const key = log.decisions.find((d) => d.key.startsWith("setup/persona/"))!.key;
  const text = missing(log, key);
  const reply = await new SimulatedApi().send({});
  await observeSends(async (sent) => {
    vi.mocked(SimulatedApi.prototype.send).mockResolvedValueOnce({ ...reply, text: '{"persona":123}' });
    const game = monitor();
    const limit = log.totalCost + 0.001;
    await game.session.load(text, true, {}, { ...table, budgetUsd: limit }, "interrupted");
    expect(sent()).toBe(1);
    expect(game.session.canPlay).toBe(false);
    await game.session.save();
    const saved = vi.mocked(saveLog).mock.calls.at(-1)?.[2];
    const back = saved === undefined ? await game.log() : GameLog.fromJsonl(saved);
    expect(back.totalCost).toBeGreaterThanOrEqual(limit);
    expect(back.calls.slice(0, -1)).toEqual(log.calls);
    expect(back.calls.at(-1)).toMatchObject({ key, attempt: 1 });
    expect(back.calls.at(-1)?.error).toMatch(/did not fit/);
    expect(back.decisions).toEqual(GameLog.fromJsonl(text).decisions);
    expect(choicesFromHeader(back.header).spending.limitUsd).toBe(limit);
    const check = vi.spyOn(SimulatedApi.prototype, "count");
    try {
      await monitor().session.load(back.toJsonl(), true, {}, table);
      expect(check).not.toHaveBeenCalled();
      expect(sent()).toBe(1);
      expect(saveLog).toHaveBeenCalledTimes(1);
      const approved = monitor();
      await approved.session.load(back.toJsonl(), true, {}, { ...table, budgetUsd: 5 });
      expect(check).toHaveBeenCalled();
      expect(sent()).toBe(2);
      await approved.session.save();
      const second = GameLog.fromJsonl(vi.mocked(saveLog).mock.calls.at(-1)![2]);
      expect(second.calls.slice(0, -1)).toEqual(back.calls);
      expect(second.calls.at(-1)).toMatchObject({ key, error: null });
      expect(second.authorOf(key)?.kind).toBe("model");
      const again = monitor();
      await again.session.load(second.toJsonl(), true, {}, table);
      expect((await again.log()).calls).toEqual(second.calls);
      expect(sent()).toBe(2);
    } finally {
      check.mockRestore();
    }
  });
});

test("An unknown part of a saved bill stays visible in replay and prevents more paid requests", async () => {
  const log = await opening();
  const old = log.toJsonl() + '{"type":"call","key":"setup/earlier"}\n';
  log.addCall(newModelCall({ key: "setup/earlier", unpriced: true }));
  await observeSends(async (sent) => {
    for (const text of [old, log.toJsonl()]) {
      const game = monitor();
      await game.session.load(text, false, {});
      await game.session.handle({ type: "clear" });
      expect(game.live()).toMatchObject({ readOnly: true, cost: 0.75, costUnknown: true });
      await game.session.load(text, true, {}, { ...table, budgetUsd: 5 });
      await game.session.step();
      expect(sent()).toBe(0);
      expect(saveLog).not.toHaveBeenCalled();
      expect(game.session.canPlay).toBe(false);
    }
  });
});

test("An unknown past bill does not stop scripts or a table that prices all its local calls at zero", async () => {
  const log = await opening();
  log.addCall(newModelCall({ unpriced: true }));
  log.header.jobs = "";
  log.header.seats.set("Egypt", "local:example leader");
  const free = monitor();
  await free.session.load(log.toJsonl(), true, {}, {
    ...table, savedHere: false, providers: [{ id: "local", baseUrl: "http://localhost" }], prices: { "local:example": [0, 0, 0] },
  });
  log.header.seats.set("Egypt", "Script");
  log.header.sleepers = [];
  const scripts = monitor();
  await scripts.session.load(log.toJsonl(), true, {});
  for (const game of [free, scripts]) {
    await game.session.step();
    const next = await game.log();
    expect(next.has("t1/orders/Egypt")).toBe(true);
    expect(next.totalCost).toBe(log.totalCost);
    expect(next.costUnknown).toBe(true);
  }
});

test("A zero estimate for an unpriced narrator cannot authorize setup calls in a fresh game", async () => {
  const { header } = await opening();
  header.seats.set("Egypt", "Script");
  header.jobs = "";
  header.narrator = "local:example narrator";
  const settings = settingsFromHeader(header, { ...table, providers: [{ id: "local", baseUrl: "http://localhost" }] });
  expect(settings.budgetUsd).toBe(0);
  await observeSends(async (sent) => {
    const game = monitor();
    await game.session.start(settings, {});
    expect(sent()).toBe(0);
    expect(saveLog).not.toHaveBeenCalled();
    expect(game.session.canPlay).toBe(false);
  });
});

test("Simulating a model with no price needs no spending allowance and grants none to a later continuation", async () => {
  const settings = newSettings();
  settings.seed = 7;
  settings.simulateApi = true;
  settings.budgetUsd = 5;
  settings.leaders.Egypt = "local:example";
  settings.small = "Off";
  const game = monitor();
  await game.session.start(settings, {});
  await game.session.step();
  const log = await game.log();
  expect(log.has("t1/orders/Egypt")).toBe(true);
  expect(choicesFromHeader(log.header).spending.limitUsd).toBe(0);
});

test("Loading at the cap defers even the provider checks until a raise, then checks before the next paid turn", async () => {
  const log = await opening();
  const check = vi.spyOn(SimulatedApi.prototype, "count");
  try {
    await observeSends(async (sent) => {
      const game = monitor();
      await game.session.load(log.toJsonl(), true, {}, table, "spent");
      await game.session.step();
      expect(check).not.toHaveBeenCalled();
      expect(sent()).toBe(0);
      await game.session.handle({ type: "budget", by: 5 });
      await game.session.step();
      expect(check).toHaveBeenCalled();
      expect(sent()).toBeGreaterThan(0);
      expect(check.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(SimulatedApi.prototype.send).mock.invocationCallOrder[0]);
    });
  } finally {
    check.mockRestore();
  }
});

test.each([true, false])("Recovery keeps the original save id only for a browser save (saved here %s)", async (savedHere) => {
  const log = await opening();
  log.header.narrator = "Sonnet 5.5 narrator";
  const key = log.decisions.find((d) => d.key.startsWith("setup/persona/"))!.key;
  const text = missing(log, key);
  const reply = await new SimulatedApi().send({});
  const id = "existing-game";
  await observeSends(async (sent) => {
    vi.mocked(SimulatedApi.prototype.send).mockResolvedValueOnce({ ...reply, text: '{"persona":123}' });
    const game = monitor();
    await game.session.load(text, true, {}, { ...table, savedHere, budgetUsd: log.totalCost + 0.001 }, id);
    expect(sent()).toBe(1);
    expect(saveLog).toHaveBeenCalledTimes(1);
    const [savedId, , record] = vi.mocked(saveLog).mock.calls[0];
    expect(savedId.length).toBeGreaterThan(0);
    expect(savedId === id).toBe(savedHere);
    expect(GameLog.fromJsonl(record).calls.at(-1)).toMatchObject({ key, attempt: 1 });
  });
});

test("A delayed model check cannot replace the game or save id of a newer start", async () => {
  const old = await opening();
  const game = monitor();
  let entered!: () => void;
  let finish!: () => void;
  const started = new Promise<void>((resolve) => { entered = resolve; });
  const delayed = new Promise<void>((resolve) => { finish = resolve; });
  const check = vi.spyOn(SimulatedApi.prototype, "count").mockImplementationOnce(() => {
    entered();
    return delayed;
  });
  try {
    const earlier = game.session.load(old.toJsonl(), true, {}, { ...table, budgetUsd: 5 }, "old-game");
    await started;
    await game.session.start({ ...newSettings(), seed: 19 }, {});
    const id = vi.mocked(saveLog).mock.calls.at(-1)![0];
    expect(id).not.toBe("old-game");
    finish();
    await earlier;
    await game.session.save();
    const [after, , saved] = vi.mocked(saveLog).mock.calls.at(-1)!;
    expect(after).toBe(id);
    expect(GameLog.fromJsonl(saved).header.seed).toBe(19);
    expect((await game.log()).header.seed).toBe(19);
  } finally {
    finish();
    check.mockRestore();
  }
});

test("A continuation takes only the limit the player still shows and has entered by hand", () => {
  const paid = { ...newSettings(), narrator: "Sonnet", budgetUsd: 3.75 };
  const amount = editedLimit("3.75");
  expect(amount).toBe(3.75);
  expect(editedLimit("0.1")).toBe(0.5);
  expect(retainedLimit(paid, amount)).toBe(3.75);
  expect(retainedLimit(paid)).toBeUndefined();
  for (const text of ["", "  ", "0", "-1", "Infinity", "1e999", "NaN"]) {
    const edit = editedLimit(text);
    expect(edit).toBeUndefined();
    expect(retainedLimit(paid, edit)).toBeUndefined();
  }
  const local = { ...paid, narrator: "local:example" };
  const prices = { "local:example": [0, 0, 0] as [number, number, number] };
  for (const next of [
    { ...paid, budgetUsd: 8 },
    { ...newSettings(), budgetUsd: 3.75 },
    { ...paid, simulateApi: true },
    local,
    { ...local, prices },
  ]) {
    const cancelled = retainedLimit(next, amount);
    expect(cancelled).toBeUndefined();
    expect(retainedLimit(paid, cancelled)).toBeUndefined();
  }
});

test.each([true, false])("A stored cap without a bill cannot authorize paid play (zero-cost receipt %s)", async (receipt) => {
  const log = await opening();
  log.calls.length = 0;
  if (receipt) log.addCall(newModelCall({ key: "setup/earlier", costUsd: 0 }));
  const check = vi.spyOn(SimulatedApi.prototype, "count");
  try {
    await observeSends(async (sent) => {
      const game = monitor();
      await game.session.load(log.toJsonl(), true, {}, table, "unbilled");
      expect(game.session.canPlay).toBe(false);
      await game.session.step();
      await game.session.save();
      expect(check).not.toHaveBeenCalled();
      expect(sent()).toBe(0);
      expect(saveLog).not.toHaveBeenCalled();
    });
  } finally {
    check.mockRestore();
  }
});

test("A manual limit lets a previously unbilled game continue and its first bill carries forward", async () => {
  const log = await opening();
  log.calls.length = 0;
  log.addCall(newModelCall({ key: "setup/earlier", costUsd: 0 }));
  await observeSends(async (sent) => {
    const approved = monitor();
    await approved.session.load(log.toJsonl(), true, {}, { ...table, budgetUsd: 1.5 });
    expect(approved.session.canPlay).toBe(true);
    await approved.session.step();
    const next = await approved.log();
    expect(next.calls[0]).toEqual(log.calls[0]);
    expect(next.totalCost).toBeGreaterThan(0);
    expect(choicesFromHeader(next.header).spending.limitUsd).toBe(1.5);
    const paid = monitor();
    const before = sent();
    await paid.session.load(next.toJsonl(), true, {}, table);
    expect((await paid.log()).calls).toEqual(next.calls);
    expect(sent()).toBe(before);
  });
});

test("A table set to simulate cannot resume paid play, even with a genuine earlier bill and limit", async () => {
  const log = await opening();
  const simulated = { ...table, simulateApi: true, budgetUsd: 5 };
  const check = vi.spyOn(SimulatedApi.prototype, "count");
  try {
    await observeSends(async (sent) => {
      const game = monitor();
      await game.session.load(log.toJsonl(), false, {}, simulated);
      expect((await game.log()).calls).toEqual(log.calls);
      await game.session.load(log.toJsonl(), true, {}, simulated, "earlier");
      expect(game.session.canPlay).toBe(false);
      await game.session.step();
      expect(check).not.toHaveBeenCalled();
      expect(sent()).toBe(0);
      expect(saveLog).not.toHaveBeenCalled();
    });
  } finally {
    check.mockRestore();
  }
});

test("A zero stored limit, an invalid override or a file cannot silently supply a paid budget", async () => {
  const log = await opening();
  const saved = settingsFromHeader(log.header, table, true);
  for (const budgetUsd of [0, -1, NaN, Infinity]) {
    expect(() => checkedBudget(saved, { ...table, budgetUsd }, log)).toThrow(/positive spending limit/);
  }
  expect(() => checkedBudget(saved, { ...table, savedHere: false }, log)).toThrow(/positive spending limit/);
  const seats = choicesFromHeader(log.header);
  seats.spending.limitUsd = 0;
  log.header.jobs = seats.jobs;
  const zero = settingsFromHeader(log.header, table, true);
  expect(() => checkedBudget(zero, table, log)).toThrow(/positive spending limit/);
  expect(checkedBudget(zero, { ...table, budgetUsd: 2 }, log).choices.spending.limitUsd).toBe(2);
});

test("A key already on the page cannot turn an older simulation's suggested limit into consent", async () => {
  const log = await opening();
  log.calls[0].costUsd = 0;
  log.header.narrator = "Sonnet 5.5 narrator";
  const key = log.decisions.find((d) => d.key.startsWith("setup/persona/"))!.key;
  const text = missing(log, key);
  const check = vi.spyOn(SimulatedApi.prototype, "count");
  try {
    await observeSends(async (sent) => {
      for (const budgetUsd of [editedLimit(""), retainedLimit({ ...newSettings(), budgetUsd: 3 }, 3)]) {
        const game = monitor();
        await game.session.load(text, true, { [AnthropicId]: "offline fixture only" }, { ...table, budgetUsd }, "legacy");
        expect(game.session.canPlay).toBe(false);
      }
      expect(SdkTransport).not.toHaveBeenCalled();
      expect(check).not.toHaveBeenCalled();
      expect(sent()).toBe(0);
      expect(saveLog).not.toHaveBeenCalled();
    });
  } finally {
    check.mockRestore();
  }
});

test("A late valid answer survives a blocked retry for another character and is never bought twice", async () => {
  const log = await opening();
  log.calls[0].costUsd = 0.5;
  log.header.narrator = "Sonnet 5.5 narrator";
  const keys = log.decisions.filter((d) => d.key.startsWith("setup/persona/")).slice(0, 3).map((d) => d.key);
  expect(keys).toHaveLength(3);
  const text = keys.reduce((source, key) => missing(GameLog.fromJsonl(source), key), log.toJsonl());
  const valid = await new SimulatedApi().send({});
  const reply = { ...valid, input: 60000, output: 500, cacheRead: 0, text: '{"persona":"Remember the river."}' };
  let finish!: () => void;
  const late = new Promise<typeof reply>((resolve) => { finish = () => resolve(reply); });
  // Return the second answer only once the failed third reply has spent the balance and its retry was stopped.
  const settle = SessionBudget.prototype.settle;
  const stopped = vi.spyOn(SessionBudget.prototype, "settle").mockImplementationOnce(function (this: SessionBudget) {
    const pending = settle.call(this);
    finish();
    return pending;
  });
  try {
    await observeSends(async (sent) => {
      vi.mocked(SimulatedApi.prototype.send)
        .mockResolvedValueOnce(reply)
        .mockImplementationOnce(() => late)
        .mockResolvedValueOnce({ ...reply, text: "?" })
        .mockResolvedValueOnce(reply);
      const interrupted = monitor();
      await interrupted.session.load(text, true, {}, table, "pending");
      expect(stopped).toHaveBeenCalledTimes(1);
      expect(sent()).toBe(3);
      expect(saveLog).toHaveBeenCalledTimes(1);
      const [id, , saved] = vi.mocked(saveLog).mock.calls[0];
      expect(id).toBe("pending");
      const back = GameLog.fromJsonl(saved);
      expect(back.calls.slice(1).map((c) => c.key)).toEqual([keys[0], keys[2], keys[1]]);
      expect(back.totalCost).toBe(0.875);
      expect(keys.map((key) => back.has(key))).toEqual([true, true, false]);
      expect(back.authorOf(keys[1])?.kind).toBe("model");
      const again = monitor();
      await again.session.load(saved, true, {}, { ...table, budgetUsd: 2 }, id);
      const complete = await again.log();
      expect(sent()).toBe(4);
      expect(complete.calls.slice(0, -1)).toEqual(back.calls);
      expect(complete.calls.at(-1)?.key).toBe(keys[2]);
      expect(complete.totalCost).toBe(1);
      expect(keys.every((key) => complete.authorOf(key)?.kind === "model")).toBe(true);
    });
  } finally {
    finish();
    stopped.mockRestore();
  }
});

test.each([
  { path: "Continue", openAge: false, id: null },
  { path: "reload in place", openAge: true, id: "earlier-game" },
  { path: "file", openAge: true, id: null },
])("A recovered order and bill survive reopening before the next turn ($path)", async ({ path, openAge, id }) => {
  const setup = await opening();
  setup.header.config.openAge = openAge;
  const load = { type: "load" as const, continuePlay: true, keys: {}, table, id: null };
  const first = monitor();
  await first.session.handle({ ...load, text: setup.toJsonl(), table: { ...table, budgetUsd: 5 } });
  await first.session.handle({ type: "step" });
  expect(vi.mocked(saveLog).mock.lastCall![1]).not.toContain("recovered at ");
  const whole = await first.log();
  const key = "t1/orders/Egypt";
  expect(whole.authorOf(key)?.kind).toBe("model");
  const text = missing(whole, key);
  const approved = path === "file" ? { ...table, savedHere: false, budgetUsd: 3 } : table;
  await observeSends(async (sent) => {
    const recovered = monitor();
    await recovered.session.handle({ ...load, text, table: approved, id });
    const saved = vi.mocked(saveLog).mock.calls.at(-1);
    expect(saved?.[1]).toMatch(/^Seed 7, recovered at /);
    await recovered.session.handle({ type: "clear" }); // Flush the worker's update.
    const live = recovered.live();
    expect(live).toMatchObject({ hasRunner: true, readOnly: false, ended: !openAge });
    expect(live.gameId).not.toBe("");
    expect(live.gameId === "earlier-game").toBe(id !== null);
    const back = await recovered.log();
    expect(sent()).toBe(1);
    expect(back.authorOf(key)?.kind).toBe("model");
    expect(back.calls.at(-1)).toMatchObject({ key, error: null });
    expect(back.totalCost).toBeGreaterThan(whole.totalCost);

    // Reopen the newest save. Without a write, only the interrupted record or original file remains.
    const again = monitor();
    await again.session.handle({ ...load, text: saved?.[2] ?? text, table: saved ? table : approved });
    expect({ persisted: saved?.[0] === live.gameId, sends: sent(), savedTurn: live.savedTurn })
      .toEqual({ persisted: true, sends: 1, savedTurn: live.turn });
    const restored = await again.log();
    expect(restored.calls).toEqual(back.calls);
    expect(restored.decisions.find((d) => d.key === key)).toEqual(back.decisions.find((d) => d.key === key));
    expect(choicesFromHeader(restored.header).spending.limitUsd).toBe(path === "file" ? 3 : 5);
  });
});

test("Replaying or continuing a complete record leaves the saved games untouched", async () => {
  const source = await opening();
  const text = source.toJsonl();
  await observeSends(async (sent) => {
    for (const request of [
      { continuePlay: false, table, id: "original" },
      { continuePlay: true, table, id: "original" },
      { continuePlay: true, table, id: null },
      { continuePlay: true, table: { ...table, savedHere: false, budgetUsd: 3 }, id: null },
    ]) {
      const game = monitor();
      await game.session.handle({ type: "load", text, keys: {}, ...request });
      expect((await game.log()).calls).toEqual(source.calls);
    }
    expect(sent()).toBe(0);
    expect(saveLog).not.toHaveBeenCalled();
  });
});

function withoutPersona(log: GameLog) {
  const key = log.decisions.find((d) => d.key.startsWith("setup/persona/"))!.key;
  return { key, text: missing(log, key) };
}

test("A file's missing template answer gets a new save even without a new charge", async () => {
  const log = await opening();
  log.header.jobs = "";
  log.header.seats.set("Egypt", "Script");
  log.header.sleepers = [];
  log.addCall(newModelCall({ key: "setup/old", unpriced: true, error: "old provider detail" }));
  const { key, text } = withoutPersona(log);
  await observeSends(async (sent) => {
    const game = monitor();
    await game.session.handle({ type: "load", text, keys: {}, continuePlay: true, table: { ...table, savedHere: false }, id: "original" });
    expect(sent()).toBe(0);
    expect(saveLog).toHaveBeenCalledTimes(1);
    const [id, , saved] = vi.mocked(saveLog).mock.calls[0];
    expect(id).not.toBe("original");
    expect(id.length).toBeGreaterThan(0);
    const back = GameLog.fromJsonl(saved);
    expect(back.has(key)).toBe(true);
    expect(back.costUnknown).toBe(true);
    expect(back.calls.at(-1)).toMatchObject({ key: "setup/old", error: "failed" });
    expect(choicesFromHeader(back.header).spending.limitUsd).toBe(0);
  });
});

test.each([true, false])("If the recovery cannot be saved it stays readable but cannot spend (paid answer %s)", async (paid) => {
  const log = await opening();
  if (paid) log.header.narrator = "Sonnet 5.5 narrator";
  const { key, text } = withoutPersona(log);
  const check = vi.spyOn(SimulatedApi.prototype, "count");
  try {
    await observeSends(async (sent) => {
      const game = monitor();
      const budgetUsd = paid ? 2 : log.totalCost;
      vi.mocked(saveLog).mockResolvedValueOnce(false);
      await game.session.handle({ type: "load", text, keys: {}, continuePlay: true, table: { ...table, budgetUsd }, id: "original" });
      const checks = check.mock.calls.length;
      expect(checks > 0).toBe(paid);
      await game.session.handle({ type: "budget", by: 5 });
      await game.session.handle({ type: "step" });
      await game.session.handle({ type: "auto", on: true });
      expect(game.live()).toMatchObject({ readOnly: true, busy: false, auto: false, savedTurn: -1, settings: { budgetUsd } });
      expect(game.live().error).toMatch(/could not save/);
      if (paid) expect(game.live().error).toMatch(/repeat charges/);
      expect(check).toHaveBeenCalledTimes(checks);
      expect(sent()).toBe(paid ? 1 : 0);
      expect(saveLog).toHaveBeenCalledTimes(1);
      const back = await game.log();
      expect(back.has(key)).toBe(true);
      expect(back.calls).toEqual(GameLog.fromJsonl(vi.mocked(saveLog).mock.calls[0][2]).calls);
    });
  } finally {
    check.mockRestore();
  }
});

test.each([true, false])("A delayed recovery write holds play and cannot change a newer replay (saved %s)", async (saved) => {
  const log = await opening();
  log.header.narrator = "Sonnet 5.5 narrator";
  const { text } = withoutPersona(log);
  await observeSends(async (sent) => {
    let entered!: () => void;
    let finish!: () => void;
    const writing = new Promise<void>((resolve) => { entered = resolve; });
    const pending = new Promise<boolean>((resolve) => { finish = () => resolve(saved); });
    vi.mocked(saveLog).mockImplementationOnce(() => {
      entered();
      return pending;
    });
    const game = monitor();
    const old = game.session.handle({ type: "load", text, keys: {}, continuePlay: true, table: { ...table, budgetUsd: 2 }, id: "old" });
    try {
      await Promise.race([writing, old]);
      await game.session.handle({ type: "clear" });
      expect(game.live()).toMatchObject({ busy: true, readOnly: true, savedTurn: -1 });
      await game.session.handle({ type: "step" });
      await game.session.handle({ type: "budget", by: 5 });
      expect(vi.mocked(saveLog).mock.calls[0][0]).toBe("old");
      await game.session.handle({ type: "load", text: log.toJsonl(), keys: {}, continuePlay: false, table, id: "new" });
    } finally {
      finish();
      await old;
    }
    await game.session.handle({ type: "auto", on: true });
    expect(game.live()).toMatchObject({ gameId: "new", busy: false, auto: false, readOnly: true, savedTurn: -1, error: null });
    expect((await game.log()).calls).toEqual(log.calls);
    expect(sent()).toBe(1);
    expect(saveLog).toHaveBeenCalledTimes(1);
  });
});
