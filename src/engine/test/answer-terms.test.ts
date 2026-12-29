// An answer identifies the original term without assuming how its price, land or season compares.
import { expect, test } from "vitest";
import { checkClauses, clause, renderClause, type Clause } from "@amarna/engine";

function spoken(c: Clause): string {
  const checked = checkClauses([c], "Egypt", "Ugarit", 1);
  expect(checked.kept).toEqual([c]);
  return renderClause(checked.kept[0], "Egypt", "Ugarit");
}

test("A counter to tribute differs from one to a demand for tribute, even at the same price", () => {
  expect(spoken(clause("tribute", { amount: 20 }))).toBe("I will send you 20 shekels of gold each year as tribute.");
  expect(spoken(clause("counter", { answers: "tribute", amount: 60 }))).toBe("I propose instead that you send me 60 shekels of gold each year as tribute.");
  expect(spoken(clause("counter", { answers: "askTribute", amount: 60 }))).toBe("I propose instead that I send you 60 shekels of gold each year as tribute.");
});

test("A greeting-gift is named and distinct from a request even for a zero counter", () => {
  expect(spoken(clause("refuse", { answers: "askGold" }))).toBe("I refuse your request for gold.");
  expect(spoken(clause("accept", { answers: "gift" }))).toBe("I accept your greeting-gift of gold.");
  expect(spoken(clause("counter", { answers: "gift", amount: 0 }))).toBe("I propose instead that you send me 0 shekels of gold as a greeting-gift.");
});

test("A partial counter fills in neither a season nor land the speaker did not name", () => {
  expect(spoken(clause("counter", { answers: "support" }))).toBe("I propose instead that your troops support my move.");
  expect(spoken(clause("counter", { answers: "askSupport", province: "byblos", turn: 0 }))).toBe("I propose instead that my troops support your move from Gubla.");
  expect(spoken(clause("counter", { answers: "support", turn: 6 }))).toBe("I propose instead that your troops support my move in the third season of year 2.");
  expect(spoken(clause("counter", { answers: "cede" }))).toBe("Let us speak again of your offer of land.");
  expect(spoken(clause("counter", { answers: "askCede" }))).toBe("Let us speak again of your demand for land.");
});
