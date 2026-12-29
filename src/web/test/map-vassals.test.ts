// A second vassal tablet must not replace the first on the map or in a province card.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { newGame, newTablet, newTabletCopy, reportsTo, type GameState, type Power } from "@amarna/engine";
import { smallWorld } from "../../engine/test/support.ts";
import { ProvinceInfo } from "../src/components/ProvinceInfo.tsx";
import { tintClass } from "../src/map/holding.ts";
import { buildScene, type MapScene } from "../src/map/scene.ts";
import { frameFrom, fromWire, toWire, type SeasonFrame } from "../src/session/frames.ts";

function world() {
  const s = smallWorld(newGame(1), "Arwad", "Egypt", "Hatti", "Mitanni", "Assyria");
  s.tablets = [];
  s.copies = [];
  return s;
}

function treaty(s: GameState, lord: Power, ...holders: Power[]) {
  const t = newTablet({
    id: `t${s.tablets.length}`, proposedBy: lord, partner: "Arwad", byHandOf: lord,
    vassal: "Arwad", seals: [lord, "Arwad"], sealedTurn: s.turn,
  });
  s.tablets.push(t);
  for (const holder of holders) s.copies.push(newTabletCopy({ id: `k${s.copies.length}`, tabletId: t.id, holder, acquiredTurn: s.turn }));
  return t;
}

const scene = (s: GameState, viewer: Power | null) => buildScene([frameFrom(s, 0, null)], 0, viewer);
const tint = (m: MapScene) => tintClass(m, "arwad", m.owner.get("arwad") ?? null);
const card = (state: GameState, scene: MapScene) => renderToStaticMarkup(createElement(ProvinceInfo, {
  state, id: "arwad", scene, onClose: () => {}, onHistory: () => {}, onPerson: () => {},
}));

test.each([false, true])("The province names both overlords (reversed copies: %s)", (reverse) => {
  const s = world();
  treaty(s, "Egypt", "Arwad", "Egypt");
  treaty(s, "Hatti", "Arwad", "Hatti");
  expect(reportsTo(s, "Arwad").overlords).toEqual(["Egypt", "Hatti"]);
  if (reverse) s.copies.reverse();
  expect(card(s, scene(s, "Arwad"))).toContain("Your archive names Arwad as a vassal of Egypt and Hatti.");
  if (reverse) s.tablets.reverse();
  expect(card(s, scene(s, null))).toContain("Sealed tablets name Arwad as a vassal of Egypt and Hatti.");
});

test("Only one distinct overlord lends its colour, even with two treaties", () => {
  const s = world();
  treaty(s, "Egypt", "Egypt", "Arwad");
  treaty(s, "Egypt", "Egypt", "Arwad");
  expect(tint(scene(s, null))).toBe("tint t-egypt h-vassal");
  expect(tint(scene(s, "Arwad"))).toBe("tint t-egypt h-vassal");
  expect(card(s, scene(s, null))).toContain("A sealed tablet names Arwad as a vassal of Egypt.");
});

test("No wash, one overlord's wash or the holder's own wash depends on the viewer's copies", () => {
  const s = world();
  treaty(s, "Hatti", "Hatti", "Arwad");
  treaty(s, "Egypt", "Egypt", "Arwad");
  treaty(s, "Egypt", "Egypt", "Arwad");
  const f = frameFrom(s, 0, null);
  const view = (p: Power | null) => buildScene([f], 0, p);
  expect(tint(view("Mitanni"))).toBe("tint t-arwad");
  expect(card(s, view("Mitanni"))).not.toContain("vassal");
  expect(tint(view("Egypt"))).toBe("tint t-egypt h-vassal");
  expect(tint(view("Hatti"))).toBe("tint t-hatti h-vassal");
  expect(card(s, view("Hatti"))).toContain("Your archive names Arwad as a vassal of Hatti.");
  expect(card(s, view("Egypt"))).toContain("Your archive names Arwad as a vassal of Egypt.");
  expect(tint(view("Arwad"))).toBe("tint t-arwad h-vassal");
  expect(tint(view(null))).toBe("tint t-arwad h-vassal");
  expect(card(s, view("Arwad"))).toContain("as a vassal of Egypt and Hatti.");
});

test("A copy shows a claim even when forged, but never an unsealed proposal", () => {
  const s = world();
  treaty(s, "Egypt", "Arwad");
  treaty(s, "Hatti", "Arwad").forged = true;
  treaty(s, "Assyria", "Arwad").sealedTurn = null;
  expect(tint(scene(s, null))).toBe("tint t-egypt h-vassal");
  expect(card(s, scene(s, "Arwad"))).toContain("as a vassal of Egypt and Hatti.");
});

test("Playback after a repudiation keeps the other bond and waits for word at the other court", () => {
  const s = world();
  treaty(s, "Egypt", "Arwad", "Mitanni");
  const hatti = treaty(s, "Hatti", "Arwad", "Mitanni", "Hatti");
  const frames: SeasonFrame[] = [];
  function record() {
    const prev = frames.at(-1) ?? null;
    const next = frameFrom(s, frames.length, prev);
    frames.push(fromWire(structuredClone(toWire(next, prev)), prev));
  }
  record();
  s.turn++;
  hatti.repudiatedTurn = s.turn;
  hatti.repudiatedHeard = s.turn + 1;
  record();
  s.turn++;
  record();
  const view = (i: number, p: Power | null) => buildScene(frames, i, p);
  expect(tint(view(2, "Arwad"))).toBe("tint t-egypt h-vassal");
  expect(tint(view(1, null))).toBe("tint t-egypt h-vassal");
  expect(tint(view(1, "Hatti"))).toBe("tint t-arwad");
  expect(card(s, view(1, "Arwad"))).toContain("as a vassal of Egypt and Hatti.");
  expect(card(s, view(2, "Mitanni"))).toContain("as a vassal of Egypt and Hatti.");
  expect(tint(view(0, null))).toBe("tint t-arwad h-vassal");
});
