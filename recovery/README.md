# Free voyages from Ugarit and Arwada

Local browser observations on the web build at `33e1221099ae3ae3c56789da427bf2a53a297c92`. Control is its parent `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

## From the player’s seat

Start **The first game** in **Free** mode. Choose Ugarit or Arwada and set seed 7 under **Customize the table**. Answer audiences with the defaults and leave Troops alone. Under **Treasury and land** switch **Trade abroad by caravan** to **Trade abroad by ship** or **Ship grain to**. Load 10 measures from Ugarit for Arwada or 3 from Arwada for Ugarit. Leave purchase gold blank for trade. Delivery has no gold field. Press **Add** once, check **Troops** and **This season's other orders**, seal once and open **Inbox**. Between reports, return to **Your orders** and seal with no extra orders left in the draft.

The selected fleet option changes from **Hold unless assigned** to **Ship cargo**. With season 2 orders open, **Markets and caravans** confirms loading and the fleet is absent from Troops. It is back in season 3. Check **Earlier seasons** then for the season 2 arrival and again with season 4 orders open for the season 3 homecoming. The default Inbox omitted those reports.

| Sent | Arrival visible in season 3 | Homecoming visible in season 4 |
| --- | --- | --- |
| Ugarit trade, 10 | Arwada took 1 measure at 15%. Sold 8 for 7 shekels. | 7 shekels into the treasury |
| Ugarit delivery, 10 | Same toll. Turned back with 8 measures. | 7 measures into stores |
| Arwada trade, 3 | No toll message. Sold 2 for 7 shekels. | 7 shekels into the treasury |
| Arwada delivery, 3 | No toll message. Turned back with 2 measures. | 1 measure into stores |

**Why the amounts differ.** Delivery supplies your own troops or stores. These foreign destinations took no delivery. The toll and consumption explain the missing grain. Travel used one measure outward and another on each grain-bearing return. The opening quotes of 40 shekels for ten did not determine either sale.

**What the reports leave out.** In the rules, each crossing here fits within one season. A ship reserves pay for both legs, 25 shekels each. The seven shekels reported are gross sale receipts. The 50 shekels of crew pay are separate from the zero purchase gold. This is a reading of the rules and observed travel times. The Inbox did not itemize food or crew pay. In the season 2 Orders panel, Ugarit showed 69 shekels against 94 after the refusal. Arwada showed 23 against 66. These gaps match the 50 reserved less ordinary upkeep for one season. Holding costs 25 for Ugarit’s 2,000 men and 7 for Arwada’s 500, scaled to crew size and rounded up. The next season’s treasury difference alone cannot establish eventual profit.

See `docs/design/17-the-economy-abroad.md` and, under `src/engine/src/`, `turn/caravans.ts` (caravanPay, payLoad, caravansTravel), `turn/trade.ts` (loading and tolls), `model/economy.ts` (boatEatPercent) and `model/config.ts` (fleetUpkeep), plus `turn/economy.ts` and `model/land.ts` for ordinary upkeep.

## Selector text is clipped

At a 1440 × 960 desktop viewport in headless Chromium, Ugarit’s closed fleet selector measured 93 CSS pixels across. Its readable text stopped at “Hold unl” for **Hold unless assigned** and “Ship car” for **Ship cargo**. A deliberate **Hold** was fully legible. The army’s Hold stayed readable throughout. The selected option text was intact in the browser and the sealed orders reflected the actual choice. The preview also showed the complete voyage. A player looking at the closed menu could miss the distinction between the initial and deliberate Hold.

Reproduce by checking Troops on opening, after adding the trade and after tapping the fleet twice as below. See `src/web/src/styles/panels.css` for the 6.2rem action column on wider panels. The observation applies to this viewport and browser. The probe asserts the selected choices and records their appearance when captures are enabled. It does not require the clipping to persist.

## Editing a voyage

Five further fresh Ugarit games used the same 10-measure trade. The army stayed on Hold throughout.

| Player action | Result after sealing |
| --- | --- |
| Add, then Remove. | **Hold unless assigned** returned. The fleet held. |
| Choose **Hold** explicitly, Add, Remove, Add. | The Hold persisted. The preview warned of multiple orders both times. The Inbox refused the voyage. |
| Add, use **Zoom in** three times and tap the fleet twice. Change back to **Ship cargo**, try **Move** to Enkomi waters, then **Ship cargo**, **Hold**, **Ship cargo**. | The second tap selected Hold. Both Hold and Move showed the warning. Each reset cleared it. The single voyage loaded. |
| Press Add twice, remove one, then Add again. | Each duplicate row had a warning, which disappeared with one voyage left. With two sealed, one loaded and one was refused. |
| Add, Remove, then choose **Trade abroad by caravan** on the same route and Add. | The fleet held. The Inbox reported no open road to Arwada. |

The warning is in the preview, in bold, directly following the destination name. It advises choosing **Ship cargo** under Troops and removing the other orders for the fleet. Sealing is still possible.

At the opening zoom the fleet marker was hidden to avoid overlap. The first map check stopped there. Zooming in exposed the marker for ordinary clicks.

## What the worker received

The passive observation confirms both modes in each direction. There was one human submission per first seal. The ship named the fleet in the harbour’s waters, origin, destination, exact quantity and zero gold. Its trade flag was true only for trade. Ugarit’s unrelated army Hold was always first. Arwada had no army order.

- On the parent build the fleet Hold preceded Ship. All four Inbox reports refused the voyage because the fleet already had an order.
- In the four ordinary cases the candidate sent just Ship for the fleet. The explicit Hold case still sent Hold before Ship. Removing the last voyage restored the fleet Hold in the submitted list. With duplicates, two Ship orders reached the worker. The caravan case kept both Holds and sent a land trade.

In both Arwada games the fleet returned inside its harbour. With season 3 orders open, adding a new 3-measure voyage correctly named the fleet in Arwada. Removing it restored the default. The second voyage was never sealed.

## How to repeat

Use Node 24.22.3, the repository’s locked Playwright 1.65.0, its matching Chromium and an existing production build for each revision. Run the commands at the game root, with the probe available as `probe.mjs.txt`. The build path follows the dash. An optional `SCREENS` argument in the environment names an existing, empty output directory for unedited element captures. Leave it unset to check without writing files.

Copy [the probe](probe.mjs.txt) to the root of the checkout being tested. The SHA-256 of the probe is `2f13f95247e3d76238b719ea325319c15b5cbcae2c1f53792417e6965772d033`. Keep each working tree and its compiled assets together.

```sh
# Original build, expecting refusals
CONTROL=1 node --input-type=module - src/web/dist < probe.mjs.txt
# Candidate build, expecting the four voyages and five interaction checks
node --input-type=module - src/web/dist < probe.mjs.txt
```

The candidate run can be split into `GROUP=voyages` and `GROUP=edits`. Use `GROUP=map` for the selector and map check alone. To regenerate the pictures, set `SCREENS` before each command, using a fresh directory for each run. Captures are optional. Filenames reflect the case.

- Compare `before-ugarit-shipTrade-plain-troops.png` with `after-ugarit-shipTrade-plain-troops.png` after one Add. The corresponding `inbox` images show the refusal and loading.
- The `after-ugarit-shipTrade-map-` pictures show the default, cargo and explicit Hold in the closed selector. The `hold` and `duplicate` cases show the warnings.
- The voyage cases capture selected arrival and return reports, and `after-arwad-shipTrade-plain-in-port.png` shows the next draft in Arwada.

Each case starts in a fresh offline headless Chromium context. Playwright uses keyboard controls and clicks. Only local build files are served through interception on a reserved invalid origin. No service worker, live host, account, model game, storage edits, injected orders or gifts. A separate passive message listener in the receiving worker checks the selected human’s first submitted order list, then detaches. It never replaces or edits a message.

The four control cases reproduced the refusals. The four candidate voyages and five edit cases matched the observations above. The map case was repeated with selector captures enabled. No page error, outside request or WebSocket attempt was detected during these completed runs.

These are observations of the stated build and seed. Recheck after any change. Different seats, distances, risks, tolls or market conditions can change the outcome. This exercise does not cover other browsers, the receiving ruler’s view or whether a new player will find the reports.

---
_Generated by [Codex](https://openai.com/codex/)_
