// A returning envoy can leave service before the next decision. People must agree with that seat's current court.
import { newAudienceView, newCharacter, newCharacterView, newGame, newSeatView, type Power } from "@amarna/engine";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { smallWorld } from "../../engine/test/support.ts";
import { PeoplePanel } from "../src/components/PeoplePanel.tsx";
import { requestView, type WaitingView } from "../src/ui/waiting.ts";

function homecoming() {
  const state = smallWorld(newGame(1), "Egypt", "Hatti");
  const envoy = { id: "courier", name: "Seneb" };
  state.characters = [newCharacter({ ...envoy, status: "Employed", employer: "Egypt", duty: "EnvoyHomebound", at: null })];
  const court = newSeatView({
    power: "Egypt", turn: state.turn + 1,
    known: [newCharacterView({ ...envoy, status: "free", where: "at your court", ready: false })],
  });
  function people(viewer: Power | null, ask: WaitingView | null) {
    const props = { state, viewer, view: requestView(ask), onPerson() {}, onHistory() {} };
    return renderToStaticMarkup(createElement(PeoplePanel, props));
  }
  return { court, people };
}

test("orders and audiences both show the returned envoy among those the ruler knows, no longer in service", () => {
  const { court, people } = homecoming();
  const audience = newAudienceView({ host: court.power, turn: court.turn });
  for (const ask of [{ view: court }, { view: audience, court }]) {
    const html = people("Egypt", ask);
    expect(html).toContain("Nobody serves you");
    expect(html).toMatch(/Others you know of.*Seneb.*>free<.*at your court/);
    expect(html).not.toMatch(/travelling|ready for a mission/);
  }
  court.known = [];
  expect(people("Egypt", { view: court })).not.toContain("Seneb");
});

test("history, another seat and god view retain their own record of the journey", () => {
  const { court, people } = homecoming();
  expect(people("Egypt", null)).toMatch(/Seneb.*on the road home.*travelling/);
  expect(people("Hatti", { view: court })).not.toContain("Seneb");
  expect(people(null, { view: court })).toMatch(/Every character .*Seneb.*on the road home/);
});
