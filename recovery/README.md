# #1079 · A default Hold blocks joining the troops at Ashur

Checked on `a2a599fd13834691bad610c4e36e6b69e41f92aa`, rules v96. Evidence only.

## Free play in Chromium

Choose **The full game**, **Free**, **Assyria**, then **Customize the table** and seed **1**. Begin the age and answer any audiences. In Troops, leave Ashur on Hold. Give Ninua **Join the troops next to it** and choose Ashur. Seal once. At the second season inspect Troops and open **Inbox** with **Earlier seasons** checked.

- The client sent Hold Ashur, Join Ninua into Ashur, Hold Arbail. Ashur still had 2,000 men and Ninua 1,000. The visible refusal read “Fold the troops in Ninua into those in Ashur: the troops in Ashur already have an order.”
- In a fresh game, **reverse the direction**. Join Ashur into Ninua preceded Hold Ninua and Hold Arbail. Ashur disappeared from Troops. The Inbox confirmed the join and Ninua had 3,000 men.

The browser probe used the controls and observed worker messages without changing them. No external request or page exception was observed. This changes which army joins. The UI offers no list reordering in these rows.

## Same direction, controlled order

Separate two-power fixture, Assyria and Babylonia, seed 1. Direct validation and one season of resolution. The join is always Ninua (`nineveh`) into Ashur. Orders from court reach both in the same season. The first column names the other order.

| Other order | Other order first | Join first |
| --- | --- | --- |
| Hold Ashur | Join refused as duplicate | 3,000 at Ashur |
| Move Ashur to empty Ekallate | Join refused as duplicate | Both accepted, then “Fold failed” because Ashur emptied |
| Move Ashur to occupied Arbail | Join refused as duplicate | Move blocked, 3,000 at Ashur |
| Hold Ninua | Join refused, 1,000 at Ninua | Hold refused, 3,000 at Ashur |

With no receiver order, Ashur ended with 3,000. A second order **on Ninua** correctly lost either way. Separate validator controls rejected a source with a commander or a hired band, foreign source or destination, wrong kind, empty destination, self and nonadjacent destination. No synthetic position was used in the browser.

## Reading taken and limits

- `docs/design/47-whom-a-province-obeys.md:88–92` distinguishes script remnant tactics from the order for every seat. Joining depends on troops present after movement. A stationary receiver with an explicit Hold should work in either list position.
- Under `src/web/src`, `components/orders/TroopsSection.tsx` sorts rows by name. `ui/order-draft.ts` builds in seat unit order and supplies default Holds. Under `src/engine/src`, `model/order-reading.ts:225–238` assigns a fold to its source. `turn/couriers.ts:139–148,213–252` routes it accordingly before validation. Only the source is marked ordered in `rules/validator.ts:260–265`, yet `rules/validator-armies.ts:154–164` uses the same duplicate check for both lookups (`validator.ts:218–224`). This makes an earlier receiver order a veto. `turn/resolve.ts:124–149,365–393` already checks ownership and kind at both places after movement.
- A narrow client change could emit Join before its receiver’s default Hold for new submissions, keeping the Hold. Deleting it can free a scheduled order or commander’s mandate (`turn/plans.ts:221–231`). Reordering new drafts leaves recorded inputs intact but cannot correct other seats or orders reordered by delivery.
- For a shared correction, separate destination lookup from the source duplicate check. Retain the province, ownership, sight-sensitive refusal and army and fleet restrictions, plus post-movement checks. Assess chains, reciprocal joins, transfers and delayed orders separately before widening acceptance. These probes establish no general rule for simultaneous commands. They do not test distant visibility or bot decisions.
- Two scripted one-turn logs, one per Hold Ashur ordering, each replayed to byte-identical serialized state **within its own run**, preserving their different outcomes. `src/game/src/runner.ts:251–268,429–433,819–825` replays logged submissions through resolution. Changing validation would change existing v96 outcomes. Apply the builder rules’ version boundary and test replay under the new rules. Exact playback of affected old logs needs the old behavior. No schema change is implied or tested.

## Repeat offline

Use native Node 24.22.3, locked dependencies and matching Playwright Chromium. Run each from the repository root. The browser uses isolated profiles and serves the build by interception. No listener, keys, model play or saved games are needed.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm run build --workspace src/web
node --input-type=module < recovery/free.mjs.txt
node --input-type=module < recovery/engine.mjs.txt
```

Both probes returned **1** on this base. Free play passed one direction and failed one. The engine passed 16 checks and failed three expectations, the receiver-first rows for Hold and both moves. The move expectations follow the post-movement reading above. A browser run reporting “Incomplete” or a page or network fault is inconclusive.

---
_Generated by [Codex](https://openai.com/codex/)_
