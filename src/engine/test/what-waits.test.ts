// A seal counts changes in the ruler’s knowledge. Static obligations, secrets and continuing orders must stay out.
import { expect, test } from "vitest";
import {
  SealRecord, move, newCharacterView, newCondition, newHeldLetterView, newInboxItem, newMandate,
  newOrderOutcome, newScheduledOrders, newSeatView, newStandingOrderView, newUnitView,
} from "@amarna/engine";

const court = () => {
  const v = newSeatView({ power: "Egypt", turn: 5, courtAt: "gaza", visible: ["gaza", "ashkelon"] });
  v.owner.set("gaza", v.power);
  return v;
};

test("the first game’s opening guard and idle servants stay quiet until something changes", () => {
  const r = new SealRecord();
  const v = court();
  const person = newCharacterView({ id: "private", name: "Maya", ours: true, ready: true });
  const guard = newUnitView({ power: "Hatti", province: "ashkelon" });
  v.court = [person];
  v.units = [guard];
  expect(r.read(v)).toEqual([]);
  r.seal();
  v.turn++;
  person.ready = false;
  v.units = [];
  expect(r.read(v)).toEqual([]);
  v.turn++;
  v.units = [guard, newUnitView({ power: "Mitanni", province: "suhu" })];
  person.ready = true;
  person.errandWhat = "stay";
  expect(r.read(v).map(l => l.kind)).toEqual(["Threat"]);
  r.seal();
  person.errandDone = true;
  v.turn++;
  v.inbox = [newInboxItem({ kind: "EnvoyReport", subject: person.id, title: "Maya returns", turn: v.turn })];
  expect(r.read(v).map(l => l.kind)).toEqual(["Servant"]);
  r.seal();
  v.turn++;
  v.inbox = [];
  expect(r.read(v)).toEqual([]);
});

test("one sighting survives sleep only while still in view. Entering the realm is news even from a known border", () => {
  const r = new SealRecord();
  const v = court();
  r.read(v);
  r.seal();
  v.turn++;
  const unit = newUnitView({ power: "Hatti", province: "ashkelon" });
  v.units = [unit];
  expect(r.read(v)[0].at).toBe("ashkelon");
  v.turn++;
  expect(r.read(v)[0].text).toContain("Last season");
  r.seal();
  unit.province = "gaza";
  v.turn++;
  v.lastSeason = [newOrderOutcome({ power: unit.power, province: "ashkelon", order: "move", succeeded: true, target: "gaza", targetOwner: v.power })];
  expect(r.read(v)[0].at).toBe("gaza");
  v.visible = [];
  v.turn++;
  expect(r.read(v)).toEqual([]);
});

test("no repeat of old letters, and an outgoing letter, standing answer or finished audience is no request", () => {
  const r = new SealRecord();
  const v = court();
  v.lettersHeld = [newHeldLetterView({ province: "gaza", written: 1 })];
  r.read(v);
  r.seal();
  v.turn++;
  v.lastCalled = 5;
  v.lettersHeld.push(newHeldLetterView({ province: "gaza", written: 2 }));
  v.lettersOffered.push(newHeldLetterView({ province: "ashkelon", written: 3, heldBy: "Hatti" }));
  v.inbox = [newInboxItem({ kind: "Audience", turn: v.turn }), newInboxItem({ kind: "Tablet", turn: v.turn })];
  v.whileAsleep = [newInboxItem({ kind: "Notice", title: "A letter from your captive", turn: 4 })];
  expect(r.read(v).map(l => [l.kind, l.index])).toEqual([["Held", 1], ["Offered", 0]]);
  r.seal();
  v.turn++;
  expect(r.read(v)).toEqual([]);
});

test("only a finished order counts, never an ordinary hold, an active plan, a scheduled march, a lost unit or a stale report", () => {
  const r = new SealRecord();
  const v = court();
  v.units = ["gaza", "sippar", "babylon", "ur", "suhu", "ashkelon"].map(province => newUnitView({ province }));
  v.units[0].commander = "officer";
  v.units[0].mandate = newMandate({ until: v.turn });
  v.units[2].march = "nippur";
  v.units[3].reported = 2;
  v.scheduled = [newScheduledOrders({ turn: 6, orders: [move("suhu", "sippar"), move("babylon", "nippur")] })];
  v.standing = [newStandingOrderView({ orders: [move("sippar", "babylon")] })];
  r.read(v);
  r.seal();
  v.turn++;
  v.units[0].mandate = null;
  v.lastSeason = v.units.map(({ province }, i) => newOrderOutcome({ province, order: i < 3 ? "hold" : "support", destroyed: i === 5 }));
  const [row] = r.read(v);
  expect(row.text).toMatch(/mandate/);
  expect(r.read(v)).toEqual([row]);
  r.seal();
  v.turn++;
  v.lastSeason = [newOrderOutcome({ province: "sippar", order: "convoy" })];
  expect(r.read(v)[0].text).toContain("convoy");
  v.turn++;
  v.lastSeason = [];
  v.units = [];
  expect(r.read(v)).toEqual([]);
});

test("captivity does not renew old errands or turn stale territory into a fresh border", () => {
  const r = new SealRecord();
  const v = court();
  v.court = [newCharacterView({ ours: true, ready: true })];
  r.read(v);
  r.seal();
  v.turn++;
  v.heldAt = "Hatti";
  expect(r.read(v)).toEqual([]);
  r.seal();
  v.turn++;
  v.heldAt = null;
  v.ownerAsOf.set("gaza", 5);
  v.units = [newUnitView({ power: "Hatti", province: "ashkelon" })];
  expect(r.read(v)).toEqual([]);
});

test("a continuing road, a scheduled retry and an active mandate keep a stopped army out of the count", () => {
  const v = court();
  const unit = newUnitView({ power: v.power, province: "nippur", march: "babylon" });
  v.units = [unit];
  v.lastSeason = [newOrderOutcome({ power: v.power, province: "nippur", order: "hold" })];
  v.scheduled = [newScheduledOrders({ turn: v.turn, orders: [move("nippur", "babylon")] })];
  expect(new SealRecord().read(v)).toEqual([]);
  v.lastSeason = [newOrderOutcome({ power: v.power, province: "nippur", order: "move", target: "babylon", succeeded: false })];
  expect(new SealRecord().read(v)).toEqual([]);
  v.scheduled[0].turn++;
  expect(new SealRecord().read(v)[0].text).toContain("failed to reach");
  v.scheduled[0].turn--;
  v.scheduled[0].conditions = [newCondition({ kind: "TreasuryAtLeast", amount: 1 })];
  expect(new SealRecord().read(v)[0].text).toContain("failed to reach");
  v.scheduled[0].conditions = [];
  expect(new SealRecord().read(v)).toEqual([]);
  v.scheduled = [];
  unit.mandate = newMandate({ until: v.turn + 1 });
  expect(new SealRecord().read(v)[0].text).toContain("failed to reach");
  unit.commander = "officer";
  expect(new SealRecord().read(v)).toEqual([]);
});

test("a later instruction cannot continue a march now, and stale progress promises nothing", () => {
  const v = court();
  const unit = newUnitView({ province: "tuwanuwa", march: "mira", marchDays: 12 });
  v.units = [unit];
  v.lastSeason = [newOrderOutcome({ province: unit.province, order: "hold" })];
  v.scheduled = [newScheduledOrders({ turn: v.turn + 1, orders: [move(unit.province, "nesa")] })];
  expect(new SealRecord().read(v)).toMatchObject([{ kind: "Unit", at: unit.province }]);
  unit.reported = v.turn - 1;
  expect(new SealRecord().read(v)).toEqual([]);
});
