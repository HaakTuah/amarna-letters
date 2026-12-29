# #1079 · Ugarit's fleet gets two orders

Checked at `a2a599fd13834691bad610c4e36e6b69e41f92aa`, rules v96. Local evidence only.

**The ordinary Treasury order never leaves Ugarit.** One Add leads to a fleet Hold and then a conflicting shipment. Even with the Hold removed, **Ship grain to** supplies your own troops or stores. Only **Trade abroad by ship** offers grain to Arwada's market. Neither gives ten measures to its ruler.

## From the player's seat

In a fresh **The first game**, **Free**, select Ugarit. Set seed 7 under **Customize the table**. Answer audiences with the defaults. Leave Troops untouched. Under **Treasury and land** change **Trade abroad by caravan** to **Ship grain to**, select Ugarit (stores about 80) and Arwada (40 shekels for ten, purse 7 minas 25 shekels, seen season 1). Enter 10 measures and press Add once. Repeat in a new game with **Trade abroad by ship**, leaving gold blank.

1. **This season's other orders** previews one voyage to deliver or trade. Troops still shows **Fleet Ugarit waters · 2000 men** on Hold. There is no blank fleet action or separate way to remove this Hold.
2. Seal once. A passive listener inside the receiving worker saw exactly one Ugarit submission in each game. In order it contained Hold `ugarit`, Hold `ugaritwaters`, then Ship with fleet `ugaritwaters`, from `ugarit`, to `arwad`, grain 10, gold 0. Only `trade` differed, false for delivery and true for trade.
3. In the second season the fleet is still available. The brief says “Nothing new concerns you this season.” Open **Inbox**. Under **Orders that could not be carried out**, the voyage ends with “the fleet in Ugarit waters already has an order.” Use **Earlier seasons** if reading later. A movement report saying the fleet stayed also occurs on successful departures. Look for **Markets and caravans** confirming loading.

## When a voyage does sail

**Do not use a fleet gift as a workaround.** A separate throwaway browser control added a **Give troops** order for the fleet after the ship. It also names the fleet, so the worker got army Hold, Ship, Give. The ship sailed and the gift was rejected. In the two-power test, reversing those two orders **transferred the fleet to Arwada**. The next test isolates the real difference with no gift at all.

In the successful browser controls Arwada charged 15%. It took one measure into its stores and travel consumed one. The two voyages diverged at the port.

| Orders open | What Ugarit could read in Free play |
| --- | --- |
| Season 2 | Fleet absent from Troops. Orders treasury 69 shekels versus 94 after the refused voyage. Inbox shows loading and a rejected gift. The foreign quote still dates to season 1. |
| Season 3 | Fleet back. **Inbox → Earlier seasons** now shows the season 2 toll and arrival. Delivery turned back with 8 measures. Trade sold 8 for 7 shekels. The trade quote now reads 7 for ten, seen season 2. The delivery quote stays at season 1. |
| Season 4 | **Earlier seasons** now shows the season 3 homecoming. Delivery deposited 7 measures in Ugarit, after one more was consumed. Trade deposited 7 shekels. |

The default Inbox showed neither arrival nor return in seasons 3 and 4. The engine opens a turn with income and arrivals but saves its snapshot after resolving orders (`src/game/src/runner.ts:405,433–434`). The browser uses the current pending view for Orders and the displayed snapshot for Inbox, which defaults to its latest message season (`src/web/src/pages/Play.tsx:241–255,829–839`, `components/InboxPanel.tsx:18–24`).

## Removing just the fleet Hold

Matched Ugarit and Arwada fixtures, seed 7. Keep the army Hold and the same 10-grain Ship. With the fleet Hold present both modes are rejected. Without it both sail cleanly. At the close of turn 1, 80 measures in Ugarit become 70. The fleet leaves the fighting units carrying 10 measures of grain and 50 shekels of crew pay via Ugarit waters and Ṣumur and Arwada waters. It reaches Arwada as turn 2 opens and returns as turn 3 opens.

**Arwada's unmodified opening script** sells 19 locally and sets a 15% toll. This reproduces the browser's toll, arrival and return amounts. The season 1 quote is no guarantee of the selling price. Arwada's own turn 2 province view shows the following.

| Submission from Ugarit | Arwada stores | Market stock | People's purse in shekels |
| --- | ---: | ---: | ---: |
| Both Holds and either Ship | 32 | 8 | 420 |
| Army Hold and delivery | 33 | 8 | 420 |
| Army Hold and trade | 33 | 16 | 413 |

Only a real arrival adds the receipt “Your tolls at Arwada brought 1 measure of grain into its stores.” It names no seller. Arwada sees no foreign caravan among its own. On delivery there are no Ugarit troops to feed, and Ugarit does not own the stores. The one measure gained by Arwada is the toll. Trade also adds eight to its market. In this precise fixture, loading 12 for trade instead allows 10 to be sold. Ports, tolls, time, risk, supply and demand can change that result. A land caravan cannot reach this island in the tested opening.

**With Arwada idle**, a separate control removes both the toll and the local sale. Stores are 47 either way. Delivery brings nine back from port and deposits eight at home. Trade sells nine for 22, leaving stock 9 and purse 428 against 0 and 450 after delivery. Ugarit's turn 2 seat knows the arrival while still quoting turn 1. The returning trade vessel's 47 shekels include 25 for crew pay. Only 22 reach the treasury. By turn 3 Ugarit's new trade quote still shows the turn 2 stock of nine, already zero in Arwada's own view. With no toll, loading 11 allows ten to be sold.

## Why the list matters

- Under `src/web/src`, `components/orders/TreasurySection.tsx:288–339` picks the fleet in port or its waters and creates an extra order. `ui/order-draft.ts:106–120` emits unit orders first, skipping a fallback Hold when an extra order names that unit through `unitOf`. `pages/Play.tsx:364`, `session/client.ts:532` and `session/core.ts:624–630` take the built list to the worker.
- Under `src/engine/src`, `model/order-reading.ts:225–238` returns null for Ship. The fleet's Hold remains. `rules/validator.ts:218–224,260–265` reserves accepted units in order. `rules/validator-economy.ts:66–85` resolves the ship's fleet separately, checks that reservation and reserves it on success. With the fleet in reach, the Hold wins. This differs from the Ashur join issue, where another unit's order blocks the receiving army.
- For both modes, reversing Hold and Ship sails once but rejects Hold. Two Ships launch only one. Move to Enkomi waters first moves the fleet and rejects Ship. Ship first rejects Move. A deliberate Hold has the same representation as the default. The engine cannot infer intent from that list.
- A different two-power script control, Alashiya and Ugarit, seed 7, lets the unmodified Alashiya ScriptLeader decide. Its 44 measures from Enkomi sail with no competing fleet order. See `src/game/src/bots/trade.ts:132–141,186–191,271–280` for how an idle fleet's planned order gives way.
- The cargo rules are in `docs/design/17-the-economy-abroad.md:33–45`. Follow `turn/resolve.ts:185–186`, `turn/trade.ts:413–475` for loading, `turn/core.ts:189–219` and `turn/caravans.ts:192–196,285–327` for travel and unloading, `turn/trade.ts:230–277,306–382` for sale and return and `rules/caravans-known.ts:31–50` for the owner's view.
- See also `turn/trade.ts:197–212,615–620` for the toll and its receipt, `model/trade.ts:87,96–102` for rounding and harbour fallback, and `src/web/src/components/orders/TreasurySection.tsx:450–468` for the fleet gift.

## Regression checks to consider

For each mode check that a new human draft reserves the actual fleet exactly once, keeps the unrelated army Hold and restores the fleet Hold if the shipment is removed. Cover a fleet in port and one in its waters. Surface explicit conflicts before sealing. Preserve deliberate moves, gifts and duplicate checks. Reordering alone still leaves a rejection. A blanket change to `unitOf` could also affect couriers and scheduled or mandated orders (`turn/couriers.ts:143–178`, `turn/plans.ts:221–231,306–322`). Separately check when a human can read a report already in the current seat view.

## Repeat offline

Use Node 24.22.3 with the locked packages, matching Playwright Chromium and an existing same-revision web build. From the repository root run the following. The browser command accepts the build directory after the dash, defaulting to `src/web/dist`. It uses fresh contexts and local interception only.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/engine.mjs.txt
node --input-type=module - < recovery/browser.mjs.txt
```

These are assertions about the observed base, including its refusals. The browser checks four fresh games. On this build all four reproduced the observations with no page error, outside request or WebSocket attempt. The engine checks two-power fixtures directly, including the destination's view. No claim about other seeds, distant orders, human comprehension or a fix. No product edits, build or suite run.

---
_Generated by [Codex](https://openai.com/codex/)_
