# #1079 · Which human question owns the draft?

At `a2a599fd13834691bad610c4e36e6b69e41f92aa`, **changing Whose eyes to Arwad left Hatti’s draft in both editors.** Seal and Answer still built messages for Hatti. This is a shared-screen mismatch. The probe found no delivery of Hatti’s orders to Arwad’s seat.

## First game, seed 76291

Under Customize the table, make both Hatti and Arwad human. Leave the other seats and characters scripted. The main Your seat picker replaces the previous human. The individual Played by rows allow both (`src/web/src/pages/Home.tsx:81–86,154–159,181–186,409–423`). The setup passes startProblem. The worker asked both for orders, then both for audiences after default orders.

| Check while Hatti is first | Sale at Hattusa for 1 and note clay-174 | Answer peace, own tablet alliance, gift 7 and End off |
| --- | --- | --- |
| Another worker update for the same questions | Kept | Kept |
| Change Whose eyes to Arwad | Kept for Hatti | Kept for Hatti |
| One season back, repeat the update, then Now | Lost | Lost |

The history checks used turn 2. In the past there was no editor, brief, draft arrow or target input, and page Enter sent nothing before or after the repeat. Now restored the identical pending data but a fresh submission omitted the sale and note, or sent no clauses, gift 0 and End on. Actually answering Hatti’s first round with the edits opened a clean second round. Turn 2 orders also started clean.

## Controlled transitions

These isolate what Play can distinguish. No normal browser path producing these schedules is claimed.

- Clear the pending fields, redraw, then reissue. Both editors start fresh. Apply both updates before one store notification instead, and both stale drafts survive.
- Select the other real pending question by removing the first from a copy of the update. Both start fresh. Give Arwad’s audience Hatti’s ID at the same round and both clauses, gift and End now carry over into an answer addressed to Arwad. This collision is artificial.
- Start the same seed again through Session while keeping Play mounted and deliver the real reset through the next orders ask before a redraw. Generation increased, yet the sale and note survived. Ordinarily starting from Home unmounts Play (`App.tsx:48`, `pages/Home.tsx:256–261`).

## Reading taken and next check

Identify the decision by generation, kind, power and orders turn, or generation, kind, power, audience ID and round. Require uninterrupted pending status at each applied update. Keep the draft while simply hiding it in history. Check the viewer separately, including the brief and map. Test switching back to each human while both decisions are still open. Do not transfer drafts on a change of owner.

- `pages/Play.tsx:244–268,465–495,811–835` takes the first ask of each kind regardless of viewer. The orders ref uses power and turn. The audience panel uses ID and round. History clears the ref and removes the panel. `App` owns neither draft.
- `session/client.ts:171–173,194–224,256–274` replaces the ask and view objects even on the continuous control. React can miss an intermediate withdrawal. `session/core.ts:64–80,161–178,312–333,624–643` can also combine changes before posting. Generation advances on fresh start or load. Game IDs use seed and whole seconds on start. A new object, a render or a game ID alone cannot establish a new decision.
- In ordinary play `src/game/src/runner.ts:580–605,722–732,817–831` asks once per orders key and serially per host and round. `src/engine/src/turn/envoys.ts:314` allocates each arriving audience a counter ID (`model/state.ts:944–948`). No ordinary identical replacement within a generation was demonstrated. If the worker replaces a promise without sending any distinguishing change, the client cannot infer it. That would need an identifier assigned when opening the question. `session/protocol.ts` carries no such serial in pending data or submissions.
- Existing `src/web/test/hold.test.ts` checks coalescing, `pacing.test.ts` checks the human wait and `order-draft.test.ts` checks order construction. Those checks do not mount both editors across viewer and history changes.

## Reproduce offline

From the repository root with Node 24.22.3 and the locked packages already present, run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.mjs.txt
```

The probe runs SessionCore in process, acknowledges frames immediately, and delivers cloned updates through Session’s Worker callback. React DOM reconciles App, Play and the keyed panels. In-memory TypeScript wrappers return just those children and expose leaf JSX callbacks. It uses the order Add function and note handler, clause editor callbacks, gift and End controls, then decodes outgoing messages. Only deliberate advances go to the worker. No browser DOM fields, focus, actual map painting, storage, model calls, old-message replay, product edits, build or suite run. The orchestrator covers base checks separately.

Exit 1 on this base with 10 named passes and 8 failed expectations. Unexpected exceptions or missing completion indicate an incomplete run.

---
_Generated by [Codex](https://openai.com/codex/)_
