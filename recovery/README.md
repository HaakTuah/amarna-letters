# #1079 · A retry can save a turn that replays differently

Local browser experiment on `a2a599fd13834691bad610c4e36e6b69e41f92aa`, rules v96. A single injected failure after a valid dispatch isolates the effect of retrying. The guard also covers a real route error below.

## Reproduce

Choose **First game**, **Free**, **Egypt**, seed 1. Send the first ready envoy to Hatti with the default clause, 17 gold and an inventory. Seal. The control finishes normally.

In the interrupted game, throw immediately after court business in `src/engine/src/turn/resolve.ts` (`this.resolveCourt(all(any))`). The first dispatch has already run. Dismiss the error, choose **+1**, and when orders return send the next ready envoy to Mitanni with the default clause, 13 gold and an inventory. Seal.

| Egypt | Turn | Treasury | Income since orders | Pay | Snapshots |
| --- | ---: | ---: | ---: | ---: | ---: |
| Opening orders | 1 | 914 | 90 | 76 | 1 |
| Interruption | 1 | 877 | 0 | 75 | 1 |
| Orders reopened | 1 | 892 | 90 | 75 | 1 |

The worker reports a 37-shekel charge including the 20-shekel inventory fee. Reopening adds 15 net. The first envoy is unavailable. The browser sends the replacement order and its submission passes standalone validation against the reopened state.

The saved text survives the throw and reopened prompt. The next seal **overwrites the same game ID**. The new log keeps only the original dispatch under the single `t1/orders/Egypt` key. Egypt has one Hatti trail and no Mitanni trail. The save has 16 extra decision keys compared with the control, starting at `t1/mind/r35`. Strict replay completes.

| Completed turn 1 | Worker snapshot gold | Gold replayed from IndexedDB | Whole snapshot matches replay |
| --- | ---: | ---: | --- |
| Control | 877 | 877 | Yes |
| Interrupted then retried | 892 | 877 | No |

All four retries gave the same result. **+1** and Q sent Step, while **Auto-play** and Space sent Auto. Step has no default key, so the disposable profile assigned Q. The retried log replays to the exact control state. Turn numbers, snapshot counts and replay success all miss this discrepancy.

## Why it happens

- `src/web/src/session/core.ts:463–490,620–630` has consumed the prompt. The catch stops Auto-play and skips saving, but the runner remains playable. Dismiss clears the error.
- `src/game/src/runner.ts:392–434,818–834` runs income and arrivals again before asking the human for new orders. In live play `recorded` at lines 342–370 asks the producer, records and reads back the key. `src/game/src/log.ts:394–405` keeps the first value. The second prompt can therefore accept an order that never runs.

## A reversible boundary

In the step catch, set the existing `readOnly` flag when `!signal.aborted && this.runner === r`. Refuse `setAuto(true)` while read-only. Dismiss leaves this guard in place. The worker already checks this flag before stepping, playing on or saving. The page checks it in `session/client.ts` and `pages/Play.tsx`.

With the guard, **+1** is disabled and Auto-play is absent. The page offers replay of the available history. Q, Space and Enter send no step, auto or orders message. Calling Step, Auto-play, Play on and save directly in the worker leaves the serialized state, JSONL, latest snapshot, snapshot count and automatic save text unchanged.

- **Mid-turn.** For the real route error, include the next envoy to absent Babylonia with 13 gold on the first seal. The error leaves 844 in the treasury. After either this failure or the injected one, reload and choose **open a saved game → Continue**. The exact opening prompt and state return. Resubmitting only Hatti saves under a **new game ID**. The snapshot and JSONL match the control byte for byte. Strict replay matches and the original save text survives.
- **Late error.** Throw once immediately after `await r.playTurn(signal)`, before `played = true`. The worker already has the control’s completed snapshot and matching JSONL, yet only the opening save is durable. The same guard prevents retries and saves here too. Checking for no turn advance would miss this case.
- **Replacement.** In a separate all-script session the probe starts a new game while a step is pending. It rejects that old step after its signal is aborted. The replacement stays playable and steps to saved turn 2.

The player must re-enter unsaved orders. A product fix should explain recovery, distinguish saved turns from replayable frames and release the guard only after successful replacement. Currently `start` clears `readOnly` before building the replacement. Failed replacement, other pending seats, exports and exceptions outside the step catch are untested. Pre-submission validation remains separate.

## Repeat offline

Use Node 24.22.3 with locked dependencies and the matching Playwright Chromium already installed. From the repository root run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm run build --workspace src/web -- --minify=false
node --input-type=module < recovery/retry.mjs.txt
```

A successful run confirms both the original failure and the guarded cases. Only the unminified worker response is instrumented, in memory. The probe reads the worker snapshots and disposable IndexedDB records and uses the original Node replay path. Chromium serves intercepted local build files with external requests and service workers blocked. No live site, existing saves, models or product changes. Base checks are coordinated separately.

---
_Generated by [Codex](https://openai.com/codex/)_
