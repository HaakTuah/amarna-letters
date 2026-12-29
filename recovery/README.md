# Can Hatti feed Kizzuwatna now and still pay its men?

**Yes.** On turn 4, use **Treasury and land → Feed the town → Kizzuwatna → 30 → Add**. At the next orders, **Sell grain → Hattusa → 30 → Add**. Hatti pays all six units on turn 6 with **80 shekels left**. The first gift covers Kizzuwatna’s turn 5 market need, but only two measures remain for turn 6. To cover both meals, repeat the gift on turn 5 and add the sale in the same draft. That costs another 30 from Kizzuwatna’s stores and leaves the same 80 shekels.

## What Hatti knows before sealing

- **Turn 4.** The drought notice names three seasons at half harvest in Kizzuwatna. The Inbox ledger still reads 144. Orders shows 96 after 10 from the mines and 58 in troop pay. The province cards and the pending seat view give the town needs, Hattusa 44 and Kizzuwatna 27. Both markets are empty. The grain selector shows stores of about 140 of 162 and 99 of 111 respectively.
- **Turn 5 after the gift.** Inbox shows 96 and the gift receipt. Orders shows **48** and troop pay of 58. Kizzuwatna has about 87 in stores and two on the market. Another 10 from the mines would cover the next payroll exactly, as it does here. The brief compares cash with 107, including estimated servants’ fees of 49. That warning alone cannot tell you who will miss pay.
- **Pricing.** At Hattusa the selector shows 40 shekels per ten measures, market stock and the people’s purse. The rulebook explains a 10% cut and repricing after each measure. With need 44, zero stock and ample purse, the engine’s `sellAlongCurve` gives 80 for 30. The draft lists the quantity without a guaranteed total. Resolution takes 30 from the stores and 80 from the purse. The turn 6 Inbox shows the sale and 128 on the ledger. Orders shows 80 after the mines and wages.

## Two meals and a payday

All orders use 30 measures unless marked. H and K stand for Hattusa and Kizzuwatna. Each meal is the amount the town takes from its own market, after spoilage. Cash is in shekels at Orders. Hold all six units. The first five rows repeat the controls.

| T4 | T5 | T5 cash | T5 H / 44 | T5 K / 27 | T6 H / 44 | T6 K / 27 | T6 paid / 58 | Cash left |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hold | Hold | 48 | 0 | 0 | 0 | 0 | 58 | 0 |
| Sell H | Hold | 128 | 29 | 0 | 0 | 0 | 58 | 80 |
| Feed K | Hold | 48 | 0 | 27 | 0 | 2 | 58 | 0 |
| Sell K | Hold | 109 | 0 | 27 | 0 | 2 | 58 | 61 |
| Caravan H to K | Hold | 45 | 0 | 0 | 0 | 0 | 46 | 9 |
| Feed K | Sell H | 48 | 0 | 27 | 29 | 2 | 58 | 80 |
| Feed K | Feed K and sell H | 48 | 0 | 27 | 29 | 27 | 58 | 80 |
| Caravan H to K | Sell H | 45 | 0 | 0 | 29 | 0 | 58 | 77 |
| Caravan H to K | Feed K | 45 | 0 | 0 | 0 | 27 | 46 | 9 |
| Caravan H to K | Feed K and sell H | 45 | 0 | 0 | 29 | 27 | 58 | 77 |
| Caravan **15** H to K | Feed K and sell H | 46 | 0 | 0 | 29 | 27 | 58 | 78 |

A repeat gift brings K’s market to 32. One spoils, 27 go to the meal and four remain. The countryside’s separate feeding measure stays at 1,000 of 1,000 in both provinces. This test measures market withdrawals and wages only. It gives no household welfare estimate.

## Can the return load be saved?

**Before departure**, the rulebook gives one shekel per ten measures each season for porters, outward pay for a domestic delivery, road food and the order of unloading. The draft names the load and endpoints. The one-season route via Tuwanuwa, cost of three and exact losses here come from the engine. The player can estimate room for 12 from about 99 of 111. New grain and troop supplies can change that before arrival.

**At turn 5**, Inbox reports departure and 93. Orders shows 45. The caravan arrived after the meal. Five went to road food, 12 filled the store to 111 and 13 turned back. Orders shows about 110 in stores and zero on the market. A local gift now draws from the full store and reaches the next meal. It cannot unload the return cargo. The current seat request includes the arrival and a returning caravan with 13 grain and zero gold. The snapshot Inbox and the season brief omit the arrival at this point.

**On turn 6**, the porters need two from the caravan’s own pay or gold. The order set has no way to add either to this load. Sending gold funds a far coffer, and the validator rejects K as within reach. In all four 30-measure delivery cases the porters desert with 13, even with 77 in the treasury. Without a sale, 45 plus 10 pays 46 and leaves nine, three short for K’s army of 3,000. It records one missed wage and zero hunger. The brief names that army. The current seat receives the desertion notice, which the brief omits. Inbox shows the prior resolution with the arrival under **Earlier seasons**. After holding through turn 6 the desertion notice is also in that history.

**Prevention in this case.** Sending 15 instead costs two, feeds the road party three and delivers the same 12. No load turns back. The exact fit depends on this journey and the room at arrival.

## Repeat

For #1079 on `a2a599fd13834691bad610c4e36e6b69e41f92aa` with Node 24.22.3 and locked dependencies, run from the root

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.txt
```

The [control](https://github.com/HaakTuah/amarna-letters/blob/de6401ebdc2d763b24f45f262bd05638fde33211/recovery/README.md) supplies the seed 1 three-court setup. Hatti seals peace with Carchemish and settles 1,000 at Sapinuwa on turn 3. The probe checks the control’s turn 3 and 4 state digests and equal turn 5 states for matching openings. It renders React components, supplies form values and invokes Add, submits OrderDraft through HumanSeat, and checks town withdrawals on detached snapshots. It plays six turns. No browser interactions, broader suites or model games.

See `src/web/src/components/{ProvinceInfo,InboxPanel,orders/TreasurySection}.tsx`, `src/llm/src/rules-economy.ts` and `src/engine/src/{model/economy,rules/validator-economy,turn/core,turn/economy,turn/caravans}.ts`.

---
_Generated by [Codex](https://openai.com/codex/)_
