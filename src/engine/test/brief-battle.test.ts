// One attack must not crowd three other matters out of the six-line brief.
import { expect, test } from "vitest";
import { newOrderOutcome, newSeatView, newUnitView, seasonBrief } from "@amarna/engine";

test("an entry and the loss there go with the threat at that place", () => {
  const v = newSeatView({
    power: "Egypt",
    turn: 3,
    units: [newUnitView({ power: "Hatti", province: "gaza" })],
    lastSeason: [
      newOrderOutcome({ power: "Hatti", order: "move", province: "ashkelon", target: "gaza", targetOwner: "Egypt", succeeded: true }),
      newOrderOutcome({ province: "gaza", destroyed: true }),
    ],
  });
  v.owner.set("gaza", "Egypt");
  const lines = seasonBrief(v);
  expect(lines).toHaveLength(1);
  expect(lines[0]).toMatchObject({ kind: "Threat", at: "gaza", answer: "Troops" });
  expect(lines[0].text).toMatch(/last season.*Hatti.*entered.*destroyed/iu);
  expect(lines[0].text).not.toMatch(/took/iu);
});
