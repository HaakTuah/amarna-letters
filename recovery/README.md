# #1079 · A failed start can reopen an interrupted turn

Node worker experiment on `a2a599fd13834691bad610c4e36e6b69e41f92aa`, rules v96. The starting control is the earlier retry experiment (`ec723840`), applied in memory. It makes a failed step read-only if the runner is current and its signal was not aborted, and refuses to start Auto-play in read-only mode.

## Reproduction

Use First game, seed 1, Egypt human, other seats scripted. The worker automatically starts turn 1 and asks Egypt for orders at 914 gold. Each dispatch uses the first envoy, 17 gold and the 20-gold inventory fee. In each replacement attempt, start seed 2 and inject a throw at the entry to `SessionCore.build`, before it can replace the human seats or runner. The worker has already aborted seed 1's signal. Clear the error.

| Before starting seed 2 | Subsequent worker input | Result under the earlier guard |
| --- | --- | --- |
| Send to absent Babylonia. The real route exception leaves 877 gold. Step and Auto-play are blocked. | Step | The old turn runs again. Gold rises to 892 and the reverse route throws. No new save. |
| Leave Egypt's orders pending. | Send to Hatti after the abort | The old turn finishes with 877 gold and **automatically overwrites the original save under its existing ID**. The late choice is in it and strict v96 replay matches the completed state. |
| Leave Egypt's orders pending. | Send to Babylonia after the abort | The turn fails silently at 877. The worker is playable. Auto-play runs income and upkeep again, reaches 892 and reports the reverse route error. |

**Worker reachability.** These are direct worker messages. No browser action after the failed start is demonstrated. The worker reports the new generation and seed 2 settings, the old runner and game ID, and saved turn −1. The reset carries zero frames. The page drops its history on reset (`src/web/src/session/client.ts:210–224`). With no frames and a runner it shows “Preparing the game…” (`src/web/src/pages/Play.tsx:207–230`), so these results do not imply visible Step or Seal buttons there.

**Cause.** In `src/web/src/session/core.ts:312–369,551–556`, `fresh` stops the old loop and replaces the controller, but retains the old runner, human prompts, busy state and ID. `start` resets `readOnly` before the replacement exists. The old pending seat still accepts orders at lines 624–630. In `step` (463–490), the captured aborted signal suppresses the exception path. A successful turn still saves if its runner is current, which it is when the replacement failed.

## Parallel decisions

In a separate run, Hatti’s script seat rejects its order request with a synthetic `AbortError` while the worker signal is still live. Ordinary errors fall back to scripts. Here one rejection ends the parallel wait (`src/game/src/runner.ts:342–370,817–831`). Egypt’s prompt survives the read-only guard. After Clear, a late dispatch from Egypt to Hatti enters the decision log without changing serialized game state. The worker’s save method refuses to write while read-only.

After the failed start clears that flag, an **explicit call to the worker’s save method** writes this partial log under the old ID. This call is diagnostic. No automatic write or page control is claimed for this case. Strict replay stops at missing `t1/orders/Hatti`. Continue in a fresh worker supplies Hatti’s missing scripted decision and executes Egypt’s late dispatch. The completed snapshot shows turn 2, 877 gold and an Egypt-to-Hatti trail.

## Reversible control

In memory only, detach the runner, clear the human seats, clear the game ID and reset busy when `fresh` stops the previous game. Also clear pending orders and audience references in the non-aborted step catch. Preserve the earlier guard and the runner’s first-decision rule.

With these changes the failed replacement reports no runner. Step and Auto-play leave the original failed state at 877. Both late responses leave the cancelled runner at 914. The original runner’s serialized state, log and save count stay unchanged. A late answer after the parallel rejection adds no decision. Continue from the original opening text in the same worker asks Egypt again. The valid choice is recorded once, under a new save ID, and the turn 2 state matches strict replay.

Clearing references prevents these replies from reaching the old seat. It does not settle pending promises. Untested cases include an audience response, a stale message delivered after a successful replacement has prompted the same power, background continuations and failures after a replacement runner has been installed.

## Repeat

From the repository root with Node 24.22.3 and the locked packages already installed, run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/replacement.mjs.txt
```

The probe loads the worker class in process, intercepts the TypeScript source in memory and counts writes via a memory stand-in for IndexedDB. Only generated game records, no real storage, live services or models. No product change. The orchestrator covers base checks separately.

---
_Generated by [Codex](https://openai.com/codex/)_
