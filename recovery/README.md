# Troops labels in a Free game

The original build is `33e1221099ae3ae3c56789da427bf2a53a297c92`. The corrected local build is `e59147c84805e6e1a80909e054edb264f713869e`.

Run the diagnostic from the game root with the locked Playwright and Chromium, Node 24.22.3, and the built web app. Redirect [the probe](labels.mjs.txt) to standard input. To save unedited screenshots, set `SCREENS` to an existing empty directory. Omit it to check without saving. Set `WIDTH=320,568` to isolate the smallest portrait and landscape cases.

```sh
node --input-type=module - src/web/dist < labels.mjs.txt
```

Every run uses a fresh offline Chromium context per size, no service workers, muted audio, a local build served only by intercepted GETs under a reserved invalid origin, and no accounts or model play. The local file resolver rejects symlink jumps and traversal, tested at startup. The game launches its own blob worker, which imports the local worker bundle. No other worker or WebSocket is expected. The probe makes no storage edits and sends no game messages. It uses taps, clicks, keys and map pointer gestures, and reads rendered DOM state and geometry. It never seals orders.

Start The first game in Free as Ugarit, seed 7. Answer any audiences with the defaults. At Troops check Army Hold and Fleet Hold unless assigned. Trade 10 grain by ship to Arwada from Ugarit. Check Ship cargo and Remove. Then deliberately choose Hold, add that voyage again, inspect the warning after the destination and remove again. Hold persists until changed back. Choose Move and Support with a recipient and destination for both troops, tabbing into their fields. In the 568 × 320 case also open Inbox and return twice, rotate to portrait with cargo in the draft, enlarge and restore the panel, and return to landscape. Wheel-zoom the map over Ugarit waters, drag to center the marker, then tap the fleet twice. The first tap keeps Ship cargo and the second gives Hold with a conflict. Restore Ship cargo before removing. Re-enter the Treasury fields for the second voyage because these fields reset across tabs, even though the added voyage persists.

## Results

On the original build, 1440 × 960 gave a 93 px action selector, short of the estimated 185 px for Hold unless assigned and 110 px for Ship cargo. Explicit Hold fit. Both Support rows ran over. At 568 × 320, a 219 px panel had 35 px high controls and ran off horizontally. The warning lacked a period after Arwada in both original captures.

| CSS viewport | Input | Action width in CSS pixels |
| --- | --- | ---: |
| 320 × 568 | touch | 293 |
| 390 × 844 | touch | 363 |
| 568 × 320 | touch | 301 |
| 844 × 390 | touch | 339 |
| 1064 × 716 | mouse | 332 |
| 1440 × 960 | mouse | 311 |
| 720 × 480 at DPR 2 | mouse | 302 |

All seven runs passed the selected-label, keyboard, warning and Troops overflow checks. The 720 × 480 case approximates 200% desktop zoom by matching the effective viewport and device scale. It does not change a browser's zoom preference. All Troops selectors reached 44 px in touch contexts. The 568 × 320 case gave the active draft 301 × 128 px inside the panel, leaving 238.6 px for the map. The map's dimensions and transform stayed the same when changing tabs. Other tabs also reserve that space until the draft closes. The smallest viewports still need vertical scrolling, and the portrait handle can enlarge the panel.

A width estimate compares each label measured in the rendered select font with the control width, including horizontal padding and 22 px for borders and the native arrow. The screenshots show actual closed controls. The first seven runs also measured the longest unselected options. One Support recipient at 320 needed about 300 px. Only target selectors within 20rem panels changed after this run. Selecting “Arwad F Ṣumur and Arwada waters” by native type-ahead in both small contexts confirmed the full recipient is legible. The probe now also checks the longest available option in every visible Troops select.

The checks cover this opening only. Different reporters, locations, fonts and browsers may have different content and native control sizes. No purchase, submission, game result, playback or other seat is tested here.

## Reproduction notes

The original browser checks ran before the application change at widths 1440 and 568. Compare those sizes on each build. Screenshots can be generated locally and are omitted from this record. The final diagnostic is a test of the correction and expects a stable map during tab switches. Intermediate browser attempts exposed a hidden marker at low zoom, a reset Treasury entry after changing tabs, and a timeout traversing Support recipients with repeated arrow keys. The final walk uses visible zoomed and centered map markers, re-enters the Treasury form after changing tabs, and uses the native recipient type-ahead for the longest option. No forced clicks or changes to the game were needed.

The local production build passed with the existing warning about chunks above 2000 kB. The focused Vitest run passed 14 tests in `ship-controls`, `ship-draft` and `order-draft`. The additional punctuation assertion failed before correction. Web TypeScript and ESLint passed, as did the whitespace check and code shape comparison with the original build. Shape reported 532 existing entries and no new debt. Sandbox restrictions initially blocked launching Chromium and blocked Git's batch read in the shape check. Both checks passed after an approved rerun.

The final captures used for the measurements were unedited originals from the corrected postcommit build. A 720 × 480 capture has 1440 × 960 physical pixels at DPR 2. The pictures are named for CSS viewport and state. The sheet is vertically scrollable, so a capture of one control can show part of the control above. Use the 568 × 320 rotation check to see the full portrait panel in the expanded state.

---
_Generated by [Codex](https://openai.com/codex/)_
