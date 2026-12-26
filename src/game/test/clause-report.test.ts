// #1049: a script king reads the host's answers from the report of the envoy it sent.
import { describe, test } from "vitest";
import { clause, newInboxItem, newSeatView, type Clause } from "@amarna/engine";
import { ClausePlay } from "@amarna/game";
import { Board } from "../src/bots/board.ts";
import { Brain } from "../src/bots/brain.ts";
import { Assert } from "../../engine/test/support.ts";

function reported(clauses: Clause[], subject = "envoy"): Brain {
  const brain = new Brain("Egypt", 1);
  brain.sentTo.set("envoy", "Hatti");
  const report = newInboxItem({ kind: "EnvoyReport", subject, clauses });
  const v = newSeatView({ power: "Egypt", turn: 2, inbox: [report] });
  brain.learn(v, new Board(v));
  return brain;
}

describe("A script king reads his envoy's report", () => {
  test("Trust in the host depends on what was asked and how he answered", () => {
    const trust = (answer: Clause) => reported([answer]).rel.get("Hatti").trust;
    Assert.equal(-0.05, trust(clause("refuse", { answers: "askGold" })));
    Assert.equal(0, trust(clause("accept", { answers: "askGold" })));
    Assert.equal(0.05, trust(clause("accept", { answers: "askHelp" })));
    Assert.equal(0.05, trust(clause("counter", { answers: "askSupport" })));
    Assert.equal(0, trust(clause("refuse", { answers: "askCede" })));
  });

  test("Only a known trip brings word of light gold, a threat and news from abroad", () => {
    const clauses = [clause("lightGift"), clause("threat"), clause("newsTaken", { power: "Assyria" })];
    const brain = reported(clauses);
    Assert.true(brain.thieves.has("envoy"));
    Assert.equal(0.5 * brain.p.pride, brain.rel.get("Hatti").grudge);
    Assert.equal(0.5, brain.belligerence.get("Assyria"));
    Assert.false(reported(clauses, "other").belligerence.has("Assyria"));
  });

  test("Only the kings playing by clauses act on a report of light gold", () => {
    const saved = { ...ClausePlay };
    const players = new Set(["Hatti"]);
    try {
      Object.assign(ClausePlay, { only: players });
      Assert.false(reported([clause("lightGift")]).thieves.has("envoy"));
      players.add("Egypt");
      Assert.true(reported([clause("lightGift")]).thieves.has("envoy"));
    } finally {
      Object.assign(ClausePlay, saved);
    }
  });
});
