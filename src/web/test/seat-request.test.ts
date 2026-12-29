// A late click that has already crossed to the worker must not answer the next question (#1079).
import {
  HostReplySchema, TurnSubmissionSchema, newAudienceView, newGameState, newHostReply, newSeatView, newTurnSubmission, serialize,
} from "@amarna/engine";
import { expect, test } from "vitest";
import { SessionCore } from "../src/session/core.ts";
import type { Pending } from "../src/session/protocol.ts";
import { newSettings } from "../src/session/settings.ts";

test("Only the current request can settle the worker's promise, even with identical seat data", async () => {
  let latest: Pending;
  const core = new SessionCore((m) => {
    if (m.type === "update") latest = m.live.pending[0];
  });
  // Issue the requests directly through a real page seat without running a game. Clear asks for an immediate update.
  const settings = newSettings();
  settings.leaders.Hatti = "Human";
  const seat = core["build"](settings, newGameState(), {}).seats.get("Hatti");
  const pending = async () => {
    await core.handle({ type: "clear" });
    return latest;
  };

  const court = newSeatView({ power: "Hatti", turn: 2 });
  const orders = seat.decide(court);
  const request = (await pending()).ordersId!;
  const seal = { type: "orders", power: "Hatti", json: serialize(TurnSubmissionSchema, newTurnSubmission({ notes: "clay" })) } as const;
  await core.handle({ ...seal, request: request + 1 });
  expect((await pending()).ordersId).toBe(request);
  await core.handle({ ...seal, request });
  expect((await pending()).orders).toBeNull();
  expect((await orders).notes).toBe("clay");

  const ask = newAudienceView({ host: "Hatti", audienceId: "a", round: 1 });
  const answer = { type: "answer", power: "Hatti", json: serialize(HostReplySchema, newHostReply({ speech: "cedar" })) } as const;
  let old = request;
  for (const view of [ask, ask, { ...ask, round: 2 }]) {
    const response = seat.hostAudience(view, court);
    const current = (await pending()).answerId!;
    expect(current).not.toBe(old);
    await core.handle({ ...answer, request: old });
    expect((await pending()).answerId).toBe(current);
    await core.handle({ ...answer, request: current });
    expect((await pending()).audience).toBeNull();
    expect((await response).speech).toBe("cedar");
    old = current;
  }
});
