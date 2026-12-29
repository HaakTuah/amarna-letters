# #1079 · A failed seal spends Egypt’s gold and repeats a dropped order

Local evidence on `a2a599fd13834691bad610c4e36e6b69e41f92aa`, rules v96. No product changes.

## Reproduce in a disposable browser profile

1. Start **First game**, **Free**, **Egypt**. Under **Customize the table**, set seed 1. Begin the age. At turn 1, Envoys offers 46 courts, including all 13 absent powers. Egypt has 33 other active courts. Babylonia is absent and Hatti active.
2. Choose Tehip-tilla to Hatti. **Add clause** on the default “may it be well with you”, set Gold to 17, leave the inventory on and **Send this envoy**. Repeat with Pirissi to Babylonia and 13 gold. Leave other orders alone. Seal.
3. “No road from akhetaten to babylon in any season.” Orders disappear. **Dismiss** then **+1** gives the reverse error, “No road from babylon to akhetaten in any season.” **Dismiss** then **Auto-play** reopens turn 1 orders. Seal again without adding either envoy.
4. Reload the page. Choose **open a saved game**, then **Continue** on this game's original automatic save. Repeat only the Hatti dispatch.

## Measured effects

Amounts in shekels. Each inventory costs 20. The treasury is actual fine gold and agrees with the seat ledger. Egypt has no province coffers in these observations. Income is the counter since last orders. Pay is the seat's troop upkeep. A dash means the worker sent no order prompt at that point.

| Checkpoint | Turn | Treasury | Income | Pay | Rendered treasury | Pirissi |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| First orders | 1 | 914 | 90 | 76 | 15 minas 14 | At court |
| Seal fails | 1 | 844 | 0 | 75 | — | At court, sent once, outbound journey carrying 13 |
| +1 fails | 1 | 859 | 90 | 75 | — | Homebound, carrying 0 |
| Auto-play | 1 | 874 | 180 | 75 | 14 minas 34 | Back at court, “Pirissi returns” |
| Second seal | 1 | 841 | 0 | 75 | — | At court, sent twice, new outbound journey carrying 13 |

The first failure leaves both dispatch trails. Tehip-tilla is traveling with 17, due on turn 2. Pirissi's outbound and reverse trips have empty routes and arrival turn 0. The 13 never comes back to Egypt in this sequence. Both retries run income and upkeep again, each adding 15 net. Egypt's opening 100-man force at Hazzatu is already gone after the first error. When turn 1 orders return, the seat shows 2,500 Shasu troops there. The three treasury notices and return report do not represent three completed seasons.

The returned orders screen lists Pirissi but no longer Tehip-tilla. Its pending inbox says “My lord, I have returned from the court of Karduniash.” There was no audience there. The second seal submitted **zero dispatches**. The log still held both first orders. The Hatti trip remained single and the failed Babylonia order charged another 33 and left a second trail for that destination.

**Control.** The worker's turn, saved turn and snapshot count each stayed at 1 through both failed seals. The IndexedDB log text stayed byte-identical. Reloading `/play` showed no game running. **Open a saved game → Continue** restored the opening seat byte for byte, including 914 gold and both available envoys. The continued game has a new ID and reports saved turn −1 before its first successful seal. With only the Hatti dispatch it reached turn 2 audiences, with 892 treasury, 90 income and 75 pay in the audience court view, two snapshots and saved turn 2. The Hatti trail shows a turn 2 audience, with Pirissi still unsent. The serialized engine state at the resumed first orders matched the original before sealing. Reloading discards the draft, the partial resolution and the two retries. A later-season save and any later retry that might finish a season are untested.

## Where to look

- `src/web/src/components/orders/use-orders.ts:37` excludes self and known falls. Compare `src/engine/src/rules/views.ts:321` which also excludes absent powers from journey times.
- Under `src/engine/src/turn`, `envoys.ts:121–128,198–243` pays, records the trail, pushes the journey and increments sent before `travel.ts:108–113` throws. `core.ts:126–132,375–400` runs the economy and takes due journeys. The missing host triggers `envoys.ts:303–306,324–342`, sending the envoy home with only the trail ID passed into a fresh cargo. The second empty route fails in the reverse direction.
- `src/web/src/session/core.ts:463–490,620–630` consumes the prompt, catches the exception and skips saving. Dismiss clears the message. `src/game/src/runner.ts:342–370,392–434,819–832` starts the same turn again and reads submissions back after recording. `src/game/src/log.ts:394–405` keeps the first value for the same key, here `t1/orders/Egypt`.

## Repeat offline

From the repository root with Node 24.22.3, the locked dependencies and matching Playwright Chromium available, run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm run build --workspace src/web
node --input-type=module < recovery/first.mjs.txt
```

The probe expects this specific failure on this revision. The combined probe exited zero, confirming reproduction at all seven checkpoints. Chromium uses a fresh profile, intercepted local build files including the app's play route, blocked service workers and no external requests. Only the game writes to its disposable save. No live site, models or existing saves were used.

The browser observer copies messages without altering play, including the page’s frame acknowledgments. An earlier probe omitted those and could leave the Node worker waiting after the control seal. A separate Node run of the original `SessionCore` consumes those inputs to inspect engine internals. It compares turn, phase, error, snapshot count and full pending prompts against the browser at each checkpoint. At errors there is no browser seat prompt, so the interim treasury and journey details come from this second run. Persistence checks use Chromium alone. Scope is one seed, one order sequence and its Hatti-only control.

---
_Generated by [Codex](https://openai.com/codex/)_
