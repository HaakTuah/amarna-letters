# When Hold reaches a marching army

**The same Besiege order worked in one game and failed in another, despite identical screens before sealing.** An earlier default Hold decided the difference. A separate winter march tests the advice Hatti gets when a unit really is still on the road.

Four offline Hatti games at `bfc7eed279d620ec06cfaf5ff10df48b1b5aedf1`. Each used The first game, Free, seed 7. Click Answer with the original reply at each audience, leave other controls alone and seal each turn through turn 3. The repeated orders isolate the effects of an earlier decision. Use the Karkamish repeat solely as a control.

## A · From Samuha to Karkamish

1. On turn 1 select Move to Karkamish for Samuha. Set both Nesa and Kizzuwatna to Support → Hatti A Samuha → into Karkamish.
2. On turn 2 leave the draft alone in **hold**. In **repeat**, change only Samuha to Move → Karkamish again.
3. On turn 3 choose Besiege the city at Karkamish in both. Read turn 4 without sealing.

Turn 2 shows **“Your army entered Karkamish last season.”** beside a map arrow and **“Army Samuha · 3000 men”** still set to Hold. The Inbox’s Battle reports 92 lost. Movements last season names both supports, says the army did not storm the walls, and ends the first line with “besiege the city to wear it down.” The order row still offers a march from Samuha. Leaving Hold untouched (`A-hold-t2-orders.png`) gives no queued unit count. Repeating Move (`A-repeat-t2-orders.png`) shows “1 queued unit order”. Both show “Next · 3 waiting”.

The two turn 3 screenshots after Hold (`A-hold-t3-orders.png`) and after the repeated Move (`A-repeat-t3-orders.png`) are byte-for-byte identical. The visible text includes these lines.

- “Artatama, envoy of Arwad, was received at your court.”
- “Seal sends Hatti’s orders and ends your turn.” beside “1 queued unit order”
- “0 to review”, “Seal and sleep”, “Seal”
- “Army Karkamish · 2908 men” with “Besiege the city”

The top of Inbox after Hold (`A-hold-t3-inbox.png`) and after the repeated Move (`A-repeat-t3-inbox.png`) also match. Scroll down in the ordinary Inbox for **Orders on the road**. It differs even though both first viewports match.

| Turn 2 choice | Dispatch read at turn 3 |
| --- | --- |
| Hold | “Your couriers carry these orders to places beyond reach this season: the troops in Samuha hold (arrives in the third season, 1346 BCE (turn 3)).” |
| Repeat Move | “Your couriers carry these orders to places beyond reach this season: the troops in Samuha march to Karkamish (arrives in the third season, 1346 BCE (turn 3)).” |

Checking **Earlier seasons** restores the battle and movement reports from turn 2. The dispatch is evidence of an order sent, with an arrival turn. It does not confirm delivery or say whether the new siege can take effect. A player can connect the old name to the battle by reading the earlier movement report. The dispatch itself makes no link between Samuha and the new row at Karkamish.

On turn 4 **Word of your troops** reports in both runs that “Your army held its ground in Karkamish.” It is explicitly dated **turn 2**. Use **Movements last season** for turn 3.

| Turn 2 choice | Turn 4 reports about turn 3 |
| --- | --- |
| Hold | Movements lists Karkamish among armies that held. Orders that could not be carried out says “The troops in Karkamish besiege the city: the troops in Karkamish already have an order.” |
| Repeat Move | Movements says “Your army in Karkamish besieged the city.” The refusal instead reads “The troops in Karkamish march to Karkamish: a unit cannot move to where it stands.” Sieges says “Your siege of Karkamish (walls 2, held by Karkamish) has begun and wore the city down a step. It stands at 1 of the 12 steps to a breach. Its water never fails.” |

Both turn 4 rows list 2908 men in Karkamish. In the first map (`A-hold-t4-inbox.png`) the caption says “The siege of Isuwa pressed on.” In the second (`A-repeat-t4-inbox.png`) the caption says “Two sieges pressed on.” The Sieges report clarifies that the Karkamish siege has just begun.

| Turn 3 viewport | SHA-256 shared by both A runs |
| --- | --- |
| Orders | `c2cfa2ee8c5813f67b564e1528c06e01742a11f949adbe543e4a1e079217deeb` |
| Top of Inbox | `811ffa22abff2db137398e717bea449247a2b327aa1c40c9c1c627d7edccb8cb` |

## B · From Kizzuwatna to Nesa

1. On turn 1 choose Disband and settle its men here (`B-hold-t1-orders.png`) at Nesa. On turn 2 Disbanded confirms 1,000 settled there. Nesa has no army row.
2. On turn 2 march from Kizzuwatna to Nesa (`B-hold-t2-orders.png`) using Move at normal speed.
3. On turn 3 leave **hold** alone. In **repeat** order the same normal Move again. Read turn 4 without sealing.

The turn 3 Inbox says “Your army in Kizzuwatna is on the march to Nesa.” The separate **On the march** report says “Your army in Kizzuwatna is on the road to Nesa, with about 18 days of road left: it gets there next season.” Checking Earlier seasons brings back the Disbanded report. At turn 4 the 18-day estimate can still be read under Earlier seasons.

The turn 3 untouched row (`B-hold-t3-orders.png`) reads “Army Kizzuwatna · 3000 men · on the road to Nesa, about 0 days left” and shows Hold. Above it is an explicit warning with “Next · 1 waiting”.

> First · Last season · Your army at Kizzuwatna marched partway to Nesa. Repeat the move to continue. Hold loses that progress.

After Move → Nesa is selected (`B-repeat-t3-orders.png`), the same zero-day estimate is visible. The “1 queued unit order” count appears. The warning visible without scrolling ends at “Repeat the” on this screen size. The paragraph uses three lines with scrollable overflow (`src/web/src/styles/seal.css:8–15`). The probe did not scroll that paragraph.

| Turn 3 choice | Turn 4 evidence |
| --- | --- |
| Hold (`B-hold-t4-inbox.png`) | Movements lists Kizzuwatna among the armies that held. “Army Kizzuwatna · 3000 men” has lost its march qualification. No army row at Nesa. |
| Repeat Move (`B-repeat-t4-inbox.png`) | The map shows the arrow to Nesa. Movements says “Your army in Kizzuwatna marched to Nesa.” The army row is now “Army Nesa · 3000 men”. |

The warning describes the choice accurately here. The two time estimates alone cannot tell the player what to seal. In A the first move was already reported as successful. In B the first move had covered only part of the road.

| Turn 3 orders | SHA-256 in B |
| --- | --- |
| Hold | `91c526114b87b6e1db43f48d35852ba8224d387b0db4bedeec62a83535da6eb9` |
| Repeat Move | `a37302b9c9b17b26f20bcfd519d1c3431db40e4d8d6447d0cb9bfe83abab114e` |

## What explains it in the build

The following is an implementation trace, separate from what Hatti could read. File references are relative to `src/`.

- `web/src/ui/order-draft.ts:33,111–124` starts a fresh row at Hold and submits Hold even untouched in these cases. `web/src/components/QueuedOrders.tsx:6–31` counts complete non-Hold unit orders in the current draft plus other orders. `web/src/components/SealBar.tsx:14–28` counts news for review.
- `engine/src/turn/couriers.ts:136–147,180–250` finds the intended unit from the reported place and binds the delayed order to the unit. The dispatch notice retains the place as given. The arriving order uses the unit’s position then, and precedes new orders. See also `engine/src/turn/resolve.ts:81–90` and `engine/src/rules/validator.ts:222`.
- `engine/src/rules/validator-armies.ts:22–30` accepts Hold for one's own available unit and refuses a move to its current location. `engine/src/rules/validator.ts:259–265` marks only accepted orders against the unit. The arriving Hold therefore takes the turn 3 slot before Besiege. The arriving Move fails, leaving the slot free.
- `engine/src/model/map.ts:55–59` assigns winter to turn 2. The player's Hatti turn heading just says “the second season”. `engine/src/turn/marching.ts:37–81` estimates remaining days during that season and clears progress if the unit stops moving or changes destination. `engine/src/rules/views.ts:578–582` recalculates with the new season's pace, bounded below by zero. `web/src/components/orders/TroopsSection.tsx:41–42` displays that estimate when the unit has a march. Reaching zero alone does not complete the move.

## Repeating the comparison

From a matching game root with Node 24.22.3, locked dependencies, a ready web build and existing Playwright Chromium, set `probe` to the path of [the comparison probe](probe.mjs.txt). Give a fresh output directory outside the game tree. The probe writes all 24 screenshots and refuses to overwrite any. The files are named here so that a reader can make the comparison locally. This record includes the probe and text, without the images.

```sh
node --input-type=module - src/web/dist ../marchpair-rerun < "$probe"
```

The probe runs four isolated headless contexts at 1064 × 716, Chromium 158.0.8127.18, scale 1, reduced motion. Each starts with a fresh profile, muted audio, blocked service workers, offline routing and no external server. Only local build files at the synthetic HTTPS origin are served. It uses normal clicks and keys, reads the rendered text and selected options, and never inspects worker messages, hidden game state or storage.

The screenshots produced by this probe show the viewport only. Inbox screenshots start at the top. Reports below the fold are quoted from the same panel’s rendered text, with Earlier seasons checked separately. Turn 4 shows Inbox at the next order prompt. The two A turn 2 Inbox hashes differ even before the choice, with different shading on the moving arrow. Exact image hashes describe these captures and can change with the rendering environment or map playback. These cases cover one seat, one seed and three submissions per run. No page faults or unexpected routing attempts were counted. No suite, model play, engine overrides or product changes.

---
_Generated by [Codex](https://openai.com/codex/)_
