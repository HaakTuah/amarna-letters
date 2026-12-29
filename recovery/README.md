# #1079 · Unsealed orders while the same request waits

Base `a2a599fd13834691bad610c4e36e6b69e41f92aa`. Offline diagnostic only. Run from the repository root with Node 24.22.3, locked dependencies and Playwright's matching Chromium installed.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm run build --workspace src/web
node --input-type=module < recovery/probe.mjs.txt
```

The probe serves files from the build through request interception in an isolated browser. No listener, real keys, model play, external requests, exports or existing games are needed. Exit 1 means at least one expectation failed. Exit 2 means an incomplete run. The installed suites are unchanged.

## What failed first

Chromium on that base returned 1 with 12 passing and 8 failing assertions. No unexpected seal, page exception or outbound request was observed.

- **Real Free play, first game, seed 1.** Egypt's replacement game opened clean at the same seed, power and turn. One seal carried the test note. The next orders request, in season 2, started clean. A move, destination, private note and arrow survived a pause and a replayed copy of the waiting ask. Selecting a unit in Provinces added its ring and targets without dropping the move.
- **Same live question.** Move the Season slider to the start with Home. After the map's final render slice, the order controls, brief and draft overlays were absent. Another copy of the ask kept them hidden. Choosing a province opened its card. Enter sent no orders and F1 exposed no editor. End returned to live play with the move back on Hold, destination gone, note empty and draft overlays lost. A new edit followed by Keys, a repeated update while away and Play & watch also lost all three checked groups. These are six failures across two paths. A probe that read the map immediately when Now appeared caught a transitional render.
- **Synthetic controls.** The probe sends copies of real seat requests through the worker callback. A different orders turn, a different power, and a withdrawal rendered before reissue each cleared the draft. A withdrawal then reissue in one task and a changed generation with the same game ID and seat request each retained stale state. These last two failures isolate lifecycle gaps. They do not establish that the engine naturally produces those sequences. A normal restart also resets the display.
- **Separate question.** A levy share typed before Add disappeared on the trip through Provinces. The unadded form in `components/orders/use-orders.ts` and an audience reply in `components/AudiencePanel.tsx` have separate component state. Whether to keep those in-progress fields is open. Audience text was not tested.

## Reading taken

Keep a draft in memory for one continuously pending orders decision. Looking at history or visiting a page leaves that decision pending. A fresh start or load, even with the same seed, begins a different game generation. Nothing here calls for saving drafts on reload, exporting them, changing game rules or revising submitted orders.

## Why it happens

- `src/game/src/runner.ts` records one orders decision per turn and power. In `src/web/src/session/core.ts`, `PageSeat.decide` opens it, `notify` serializes it repeatedly and the orders handler clears it on submission. `fresh` increments generation on start or load.
- In `session/client.ts`, `Session.apply` deserializes new ask and view objects on each applied update. `notifySoon` can combine updates into one render. Object identity and the set of requests seen by React are both unreliable.
- `pages/Play.tsx` lines 245–258 turn history's intentionally hidden prompt into an absent request, clearing the draft ref. Routing away unmounts the component owning that ref. Its power/turn key also cannot distinguish a hidden withdrawal or replacement game. The notes field in `components/OrdersPanel.tsx` uses `defaultValue`, so reusing that component for a new request can retain stale text even after replacing the draft.

## Recommended regression and fix

Keep one pending draft and a request serial on the page-side Session. Reconcile at each applied update, even off-route. Reuse it for a continuous generation, power and orders turn. Clear on withdrawal, reset, game change or submission, guarding against a repeated stale update before acknowledgement. Use the serial for the form key and one-time tab opening. Expose the draft to Play only for a live editable request. Preserve the history guards on brief, panel, tap handlers, selection, arrows, targets and Enter. Treat ordinary province inspection separately.

Test this with a fake worker like `src/web/test/hold.test.ts`. Feed successive updates, including null followed by reissue before a redraw. Check the built submission and fresh form identity, then keep the browser path for the visible effects. Existing `order-draft.test.ts` checks draft construction and `smoke.mjs` seals a season. Neither protects the draft's lifetime. If an identical replacement can occur with no intervening clear at the client, only the worker can distinguish it. That would require a request ID assigned at decision creation. No such real transition was demonstrated here.

---
_Generated by [Codex](https://openai.com/codex/)_
