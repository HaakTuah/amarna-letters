# #1079 · A court outside First game can enter a sealed order

On `a2a599fd13834691bad610c4e36e6b69e41f92aa` Egypt can send an envoy or spy to all 13 absent kingdoms. The validator also accepts spy orders for all 23 excluded land provinces, even though the province picker hides them. Sending a spy directly to the province of Babylon reproduces the same route failure. This probe changes no product files.

## Results on seed 1

| Intervention in memory | Observation |
| --- | --- |
| None | Both rendered court selectors list 46 destinations against 33 in the seat's travel times. The validator accepts all 26 absent court orders and 23 off-map province spy orders. |
| Filter the two menus | Both lists match the seat. A stale value can still enter a draft. After Egypt learns of Hatti's fall, neither select marks an option selected, yet both actions put Hatti in the draft. |
| Also align defaults and check both add actions | Egypt defaults to Hatti while eligible and to Mitanni after the report. Injected Babylonia selections add nothing. Hatti defaults to Egypt, or Mitanni in a synthetic setup omitting Egypt. |
| Send the mixed submission directly through the client despite the UI checks | The first Egypt decision contains a Hatti dispatch and both Babylonia orders. The season fails with an empty route to Babylon after the dispatches, before the spy runs. The opening save stands. |
| Also reject outside targets in OrderValidator | Turn 2 and the Hatti trail survive. The saved JSONL still contains both absent orders. |
| Refuse the mixed submission before consuming the pending prompt | The same prompt stays available. Serialized engine state, decision log, snapshot count and number of save writes stay unchanged across 53 refused submissions. The first accepted Hatti-only seal yields the same state and save bytes as the untouched control. Strict v96 replay of that control matches. |

The 53 submissions cover the 26 court orders, 23 province orders, one mixed list and one each nested in scheduled, standing and caretaker data. The nested cases test what can be recorded, without presuming the UI offers each shape or the engine executes every nested order. An isolated call for a spy after successful validation shows both routes to Babylon change duty, increment the sent count and leave an empty journey before throwing.

## Where to intervene

- `src/engine/src/rules/first-game.ts:73–88` separates absence from a reported fall. Use the current scenario and the seat's own known falls, as journey times do in `rules/views.ts:321`. Testing every eliminated power would reveal hidden news. The probe switches First → full → First via `WorldMap.play`. Full-game dispatch and spy journeys to Babylonia have actual routes. Egypt can target Hatti after `TurnEngine.fall` until its actual KingdomFalls message goes through `wordArrives`. No knowledge arrays are manufactured.
- `src/web/src/components/orders/use-orders.ts:37,70–94` and `form.ts` provide the list, defaults and add actions. Keep Envoys and Court spy targets separate from the other consumers of `others` (roads, passage and basing, tolls, cessions, unit gifts and standing triggers). Job errands, captive handover and letters from captivity have separate lists in `CourtSection.tsx:73,213,526`. Roads, passage grants and both job renewals to Babylonia also pass standalone validation. Their effects were outside this trial.
- Guard live human submissions in `src/web/src/session/core.ts:624–630` before clearing the pending request. The order button and Enter share `Play.tsx`'s seal function. Check actual **scenario membership**, including a spy's province. `WorldMap.exists` includes the outside land. A refusal here precedes this submission's effects and log entry. The season, income and other seats' decisions can already exist.
- `src/game/src/runner.ts:342–370,818–836` records live decisions before resolution. Even a working worker guard leaves direct producers able to log absent targets. A second experiment stops live TurnSubmission values immediately before recording, after fallback, including caretaker decisions. It leaves the replay path and first-record-wins semantics intact. The simulated stop is an assertion boundary only. Choosing how a nonhuman seat corrects its order, without dropping valid orders or stranding other seats, remains implementation work.
- `src/engine/src/rules/validator-people.ts:20–26,103–115` and `validator.ts:68` check falls heard, with no absence check. Route planning in `turn/travel.ts:108–113` comes after changes in `turn/envoys.ts` and `turn/intel.ts`. The validator experiment is switched off for the final live guard and replay comparison. Historical decisions still use the original resolver. Do not reinterpret old logs or overwrite their first records.

## Repeat

From the repository root with Node 24.22.3 and locked packages available offline, run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.mjs.txt
```

A zero exit confirms both reproduction and the intervention controls. Module hooks switch only the tested lines in memory. The locked TypeScript package loads TSX for React server rendering. The probe supplies form inputs and calls the actual add handlers and draft builder. It runs Session.submitOrders and SessionCore.handle in process with a message capture, silent audio and a memory stand-in for IndexedDB observing saveLog payloads. No browser persistence claim, live service, models, full suite, retry, save repair or migration. The orchestrator covers the unchanged base checks separately. The next step is a scoped live-order fix with regression tests for the two independent boundaries.

---
_Generated by [Codex](https://openai.com/codex/)_
