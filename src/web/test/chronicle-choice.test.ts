/** Continuing an unfinished age must keep the table's choice of whether to write chronicles. */
import { expect, test, vi } from "vitest";
import { Everything, GameLog, ScriptLeader, newLogHeader } from "@amarna/game";
import { SeatChoices } from "@amarna/llm";
import { IdleSeat } from "../../game/test/small-world.ts";
import { SessionBudget } from "../src/session/budget.ts";
import { SessionCore } from "../src/session/core.ts";
import { choicesOf, newSettings, settingsFromHeader, withChoices } from "../src/session/settings.ts";

function table() {
  let text = "";
  const session = new SessionCore((message) => {
    if (message.type === "export") text = message.text;
  });
  return {
    session,
    async record() {
      await session.handle({ type: "export", id: 1, parts: Everything });
      return GameLog.fromJsonl(text);
    },
  };
}

test.each([false, true])("Continue before the last season with chronicles %s", async (chronicles) => {
  // The kings need no orders to reach the cap.
  const idle = vi.spyOn(ScriptLeader.prototype, "decide").mockImplementation(new IdleSeat().decide);
  try {
    const first = table();
    await first.session.start({ ...newSettings(), seed: 3, capMin: 1, capMax: 1, chronicles }, {});
    const start = await first.record();
    const next = table();
    await next.session.load(start.toJsonl(), true, {});
    expect(next.session.canPlay).toBe(true);
    await next.session.step();
    const end = await next.record();
    expect(end.has("t1/season")).toBe(true);
    expect(end.hasChronicles).toBe(chronicles);
    expect(JSON.parse(start.header.jobs)).toEqual({ chronicles });
    expect(end.header.jobs).toBe(start.header.jobs);
  } finally {
    idle.mockRestore();
  }
});

test.each([false, true])("Changing the limit and copying the table preserve chronicles %s", (chronicles) => {
  const settings = { ...newSettings(), narrator: "Sonnet", budgetUsd: 4, chronicles };
  const budget = new SessionBudget(settings);
  budget.setLimit(7);
  const restored = settingsFromHeader(budget.log.header, null, true);
  expect(restored.budgetUsd).toBe(7);
  expect(restored.chronicles).toBe(chronicles);
  const copy = choicesOf(settings).copy();
  expect(withChoices({ ...settings, chronicles: !chronicles }, copy).chronicles).toBe(chronicles);
  expect(settingsFromHeader(newLogHeader({ jobs: copy.jobs })).chronicles).toBe(chronicles);
});

test("Only a saved boolean enables new chronicles, including in logs with other jobs", () => {
  expect(newSettings().chronicles).toBe(true);
  expect(new SeatChoices().jobs).toBe("");
  const invalid = [null, 1, "true", "false", {}, [true], "<b>true</b>", "a/file", "x".repeat(256)];
  for (const jobs of ["", '{"planning":"Off"}', ...invalid.map((chronicles) => JSON.stringify({ chronicles }))]) {
    expect(settingsFromHeader(newLogHeader({ jobs }), null, true).chronicles).toBe(false);
  }
});
