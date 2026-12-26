import { expect, test } from "vitest";
import { MindReplySchema, TurnEngine, newCharacter, newGame, newGameState, newId, newJourney, newMindReply, newPendingTask, newSpyReport, type GameState, type MindReply } from "@amarna/engine";
import { GameLog, GameRunner, TemplateNarrator, newAuthorship, newMindContext } from "@amarna/game";
import { BridgeExchange, CharacterActor, LlmCharacterMind, LocalAgentCharactersLabel, LocalBridge, converse, requestText } from "@amarna/llm";
import { FileExchange } from "@amarna/llm/node";
import { scriptSeats, seasons } from "./small-world.ts";

const news = ["A ship has come.", "The gates are closed."];

function letters(state: GameState, id: string, ...seasons: (number | undefined)[]) {
  seasons.forEach((observedTurn, i) => {
    const report = newSpyReport({ spyId: id, court: "Hatti", observations: [news[i % 2]], ...(observedTurn === undefined ? {} : { observedTurn }) });
    state.journeys.unshift(newJourney({ id: newId(state, "j"), kind: "SpyReport", from: "Hatti", to: "Egypt", departTurn: i % 2 + 1, arriveTurn: state.turn, characterId: id, report }));
  });
}

// Keep both transports in memory. Render the final path an agent sees, after the bridge substitutes it.
function agent(id: string, file = false) {
  const log = new GameLog();
  const seen: { stem: string; text: string }[] = [];
  const bridge = new LocalBridge("", 0);
  bridge.askOnce = async (seat, spec, stem, error, _signal, actor) => {
    const text = requestText(spec, `/agents/${seat}/${stem}.reply.json`, error, actor);
    seen.push({ stem, text });
    const report = news.find((line) => spec.user.includes(line));
    if (report === news[0]) await Promise.resolve(); // Finish the second report first.
    return [error ? JSON.stringify({ report }) : "unreadable", text.length];
  };
  const files = new FileExchange(".", 0);
  files.askJson = (spec) => converse(spec, "file seat", (stem, error) => bridge.askOnce(id, spec, stem, error, undefined, CharacterActor), (c) => log.addCall(c));
  const mind = new LlmCharacterMind((c) => c.id !== id ? null : file ? files : new BridgeExchange(bridge, id, (x) => log.addCall(x), CharacterActor), "local", LocalAgentCharactersLabel);
  mind.shadow = (s) => log.addShadow(s);
  return { mind, log, seen };
}

async function reports({ turn = 3, checked = false, file = false } = {}) {
  const self = newCharacter({ id: "c5", name: "Apu", employer: "Egypt", status: "Employed", duty: "Travelling" });
  const state = newGameState({ turn: 2, characters: [self, newCharacter({ id: "c6" })] });
  state.idCounters.set("r", 8);
  // An inquiry at another court consumes one request number before the reports arrive.
  if (checked) state.tasks.push(newPendingTask({ id: "q1", kind: "BackgroundCheck", requester: "Mitanni", characterId: "c6", spend: 10, dueTurn: 2 }));
  new TurnEngine(state).tasksDue();
  state.turn = turn;
  letters(state, self.id, 1, 2);
  const engine = new TurnEngine(state);
  engine.arrivals();
  const { mind, log, seen } = agent(self.id, file);
  const replies = await Promise.all(engine.mindRequests.map((request) => mind.write(newMindContext({ request, self, turn, seed: state.seed }))));
  return { seen, replies, saved: GameLog.fromJsonl(log.toJsonl()) };
}

test("Neither an unrelated inquiry nor time on the road changes a spy's files, including retries", async () => {
  const { seen, replies, saved } = await reports();
  const checked = await reports({ checked: true });
  const late = await reports({ turn: 4, file: true });
  expect(saved.calls.length).toBe(2);
  expect(checked.saved.calls.map((c) => c.key.split("/")[3])).toEqual(["r11", "r10"]);
  for (const other of [checked, late]) {
    expect(other.seen.map((x) => x.stem)).toEqual(seen.map((x) => x.stem));
    expect(other.seen.every((x, i) => x.text === seen[i].text)).toBe(true);
  }
  expect(seen.length).toBe(4);
  expect(seen.every((x) => x.text.includes(`/${x.stem}.reply.json`))).toBe(true);
  expect(replies.map((r) => r.text)).toEqual(news);
  news.forEach((line, i) => {
    const stem = `t${i + 1}_spy_c5_1`;
    const key = `t3/spy/c5/r${9 + i}/file/${stem}`;
    expect(seen.filter((x) => x.text.includes(line)).map((x) => x.stem)).toEqual([stem, `${stem}.retry`]);
    expect(saved.calls.find((c) => c.key === key)?.output).toBe(JSON.stringify({ report: line }));
    expect(saved.shadows.find((s) => s.key === key)?.model?.text).toBe(line);
  });
});

test("A saved answer keeps its place among the same spy's reports for the same season, even without a date", async () => {
  const state = newGame(3, seasons(6, { characterPoolSize: 2, catastropheChance: 0 }));
  state.turn = 3;
  state.idCounters.set("r", 8);
  const id = newId(state, "c");
  state.characters.push(newCharacter({ id, name: "Apu", employer: "Egypt", status: "Employed", duty: "Travelling" }));
  letters(state, state.characters[0].id, 1); // Another writer's report takes r9.
  letters(state, id, 1, 1, undefined, -1);
  const replay = new GameLog();
  for (const key of ["t3/mind/r10", "t3/mind/r12"]) replay.record(key, MindReplySchema, newMindReply({ text: "Already written." }), newAuthorship({ kind: "file", name: "Earlier writer" }));
  const { mind, log, seen } = agent(id);
  const runner = new GameRunner(state, scriptSeats(3, []), mind, new TemplateNarrator(), { log, replay, strictReplay: false });
  await runner.playTurn();
  const saved = GameLog.fromJsonl(log.toJsonl());
  const stems = [`t1_spy_${id}_2`, `t3_spy_${id}_u2`];
  expect(seen.map((x) => x.stem)).toEqual([...stems, ...stems.map((s) => `${s}.retry`)]);
  expect(saved.calls.map((c) => c.key)).toEqual(stems.map((s, i) => `t3/spy/${id}/r${11 + 2 * i}/file/${s}`));
  expect(saved.authorOf("t3/mind/r10")?.name).toBe("Earlier writer");
  expect(saved.tryGet<MindReply>("t3/mind/r10", MindReplySchema)?.text).toBe("Already written.");
  expect(saved.tryGet<MindReply>("t3/mind/r11", MindReplySchema)?.text).toBe(news[1]);
});
