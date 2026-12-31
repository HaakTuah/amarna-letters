// Sealing must not silently lose a letter or tablet still on the envoy form.
import { clause, dispatch, newCharacterView, newGameState, newSeatView } from "@amarna/engine";
import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { OrdersPanel } from "../src/components/OrdersPanel.tsx";
import { SealBar } from "../src/components/SealBar.tsx";
import { Play } from "../src/pages/Play.tsx";
import type { Session } from "../src/session/client.ts";
import { OrderDraft } from "../src/ui/order-draft.ts";
import { frame } from "./audio-frame.ts";

let session: Session;
vi.mock("../src/ui/use-session.ts", () => ({ useSession: () => session }));
vi.mock("../src/ui/router.ts", () => ({ navigate: vi.fn() }));
vi.mock("../src/audio/player.ts", () => ({ player: { play: vi.fn() } }));
vi.mock("../src/audio/use-game-audio.ts", () => ({ useGameAudio: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); });

function draftForEgypt() {
  const court = [newCharacterView({ id: "first", name: "Mane", ready: true })];
  return new OrderDraft(newSeatView({ power: "Egypt", court }));
}

test("the queue instruction is beside the letter and no expanding authority fields precede the tablet", () => {
  const draft = draftForEgypt();
  Object.assign(draft.fields.form, { envoy: "first", seal: true });
  const page = renderToStaticMarkup(createElement(OrdersPanel, { draft, state: newGameState(), onChanged() {} }));
  const envoy = page.slice(page.indexOf(">Envoys</h3>"));
  expect(envoy).toMatch(/Send this envoy.*?Add clause/s);
  expect(envoy).toMatch(/A tablet for both kings.*?Add clause.*?carries your seal.*?gold he may give/s);
});

async function atSeal() {
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Worker", class {});
  const { Session } = await import("../src/session/client.ts");
  session = new Session();
  session.state = newGameState();
  session.frames = [frame(0)];
  const draft = draftForEgypt();
  session.live.humans = ["Egypt"];
  session.live.hasRunner = true;
  session.asks = [{ power: "Egypt", audience: null, orders: { key: 1, request: 1, view: draft.view, draft } }];
  const sent = vi.spyOn(session, "submitOrders").mockReturnValue(true);
  let seal!: (sleep: boolean) => void;
  function visit(node: ReactNode): void {
    if (Array.isArray(node)) node.forEach(visit);
    else if (isValidElement<{ children?: ReactNode, submit: typeof seal }>(node)) {
      if (node.type === SealBar) seal = node.props.submit;
      visit(node.props.children);
    }
  }
  renderToStaticMarkup(createElement(() => { visit(Play()); return null; }));
  return { draft, seal, sent };
}

test("the seal reads the live form, even after another order claimed the chosen envoy", async () => {
  const { draft, seal, sent } = await atSeal();
  const original = draft.fields.form;
  const queued = dispatch("first", "Hatti", "At dawn");
  draft.other.push(queued);
  for (const edit of [{ clauses: [clause("alliance")] }, { tabletClauses: [clause("peace")] }, { letter: "Dusk" }, { tabletText: "Dawn" }]) {
    draft.fields.form = { ...original, ...edit };
    seal(true);
    expect(sent).not.toHaveBeenCalled();
    expect(draft.fields.form).toMatchObject(edit);
  }
  draft.fields.form = { ...original, letter: " ", tabletText: "\n" };
  draft.fields.tabletClause.kind = "alliance";
  seal(false);
  expect(sent).toHaveBeenCalledExactlyOnceWith(1, expect.objectContaining({ orders: [queued], stayAwake: true }));
});
