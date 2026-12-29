// A seal, including one reconstructed from a saved game, clears old business. Sleep alone does not.
import { expect, test } from "vitest";
import { inboxOf, newInboxItem, move, newTurnSubmission, whatWaits, type SeatView } from "@amarna/engine";
import { GameLog, GameRunner, ScriptMind, TemplateNarrator } from "@amarna/game";
import { Quiet, Sleeper, play } from "./sleep-support.ts";

function king() {
  return new Sleeper((v: SeatView) => newTurnSubmission({
    orders: v.turn === 1 ? [move("nippur", "ur")] : [],
    stayAwake: v.turn !== 1,
  }));
}

test("an army arriving during sleep shows once, with its age, also after resuming", async () => {
  const human = king();
  const r = await play("Babylonia", human, 3, { ...Quiet, maxSleep: 2 }, null, null, false);
  expect(human.calls).toEqual([1]);
  const saved = GameLog.fromJsonl(r.log.toJsonl());
  await r.playTurn();
  const reached = whatWaits(human.views[1]).filter(x => x.kind === "Unit");
  expect(reached).toMatchObject([{ at: "ur", text: expect.stringMatching(/3 seasons ago.*reached/i) }]);
  await r.playTurn();
  expect(whatWaits(human.views[2]).some(x => x.kind === "Unit")).toBe(false);

  const resumed = king();
  r.seats.set("Babylonia", resumed);
  const again = GameRunner.resume(saved, r.seats, new ScriptMind(), new TemplateNarrator());
  await again.prepare();
  for (let i = 0; i < 4; ++i) await again.playTurn();
  expect(resumed.calls).toEqual([4]);
  expect(whatWaits(resumed.views[0])).toEqual(whatWaits(human.views[1]));
});

test("a move stopped at the end of its road needs new orders, even with its march saved", async () => {
  const human = new Sleeper(v => newTurnSubmission({
    orders: v.turn === 1 ? [move("nippur", "babylon")] : [], stayAwake: true,
  }));
  await play("Babylonia", human, 2, null, null, null, false);
  const view = human.views[1];
  expect(view.units.find(u => u.province === "nippur")?.march).toBe("babylon");
  expect(whatWaits(view).filter(x => x.kind === "Unit")).toMatchObject([
    { at: "nippur", text: expect.stringMatching(/Last season.*failed to reach/i) },
  ]);
});

test("a stand-in without sleeping seats leaves a delivered letter for the next real seal", async () => {
  const human = new Sleeper(v => newTurnSubmission({ fromFallback: v.turn === 1, stayAwake: true }));
  await play("Egypt", human, 3, { ...Quiet, sleepingSeats: false }, null, state => {
    inboxOf(state, "Egypt").push(newInboxItem({ turn: 1, kind: "Notice", title: "A letter from a captive king", body: "Here is a letter." }));
  }, false);
  const letters = human.views.map(v => whatWaits(v).filter(x => x.kind === "News"));
  expect(letters.map(items => items.length)).toEqual([1, 1, 0]);
  expect(letters[1][0].text).toContain("Last season");
});
