# What Hatti can pay without marching

Offline comparison for #1079 on main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

**A general 5% toll brings Hatti no grain or gold here.** The first missed wage is on turn 6. Settling Sapinuwa saves exactly enough to pay the remaining six units. Selling 30 measures at Hattusa once keeps all seven paid and leaves 68 shekels.

## What the king can see

At turn 3 orders (third season of 1346 BCE) **Inbox** shows 196 shekels. **Your orders** shows 144. The Inbox ledger comes from the snapshot after turn 2. Since then the mines have brought in 10 and the troops have taken 62. The current request includes this payday. Its treasury notice is dated turn 3 and absent from that snapshot. The same timing applies after the next orders (`src/web/src/pages/Play.tsx` and `src/game/src/runner.ts`).

Change only the turn 3 draft. Hold every surviving unit on turns 4 and 5. All amounts are shekels. Each orders balance is **after** pay. The last column stops at the next season’s opening, before orders.

| Turn 3 draft | Turn 4 Inbox | Turn 4 orders | Turn 5 orders | Turn 6 paid / payroll | Left |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hold seven | 144 | 92 | 40 | 50 / 62 | 0 |
| Hold seven and set 5% on everyone in all your land | 144 | 92 | 40 | 50 / 62 | 0 |
| Settle 1,000 at Sapinuwa and hold six | 144 | 96 | 48 | 58 / 58 | 0 |
| Hold seven and sell 30 at Hattusa | 224 | 172 | 120 | 62 / 62 | 68 |

**Running short** first appears at turn 4 on the first three routes. The season brief compares the balance with troop pay, works (0) and *estimated* fees (49). It points to Treasury. Thus 92 falls short of 111, and 96 falls short of 107. Both still cover the following payroll. On the sale route the warning first occurs in the turn 6 engine view.

The 49 is the sum of four contracts’ rates, 12 + 12 + 13 + 12. Orders separately shows 238 to fall due as errands finish. That is the unpaid balance of those contracts, outside the warning. No Hatti job falls due in this interval. No 49 is deducted each payday (`src/engine/src/rules/brief.ts`, `turn/core.ts` and `turn/jobs.ts`). The mines yield 10 each time. On turn 6, 40 + 10 leaves Kizzuwatna’s 12 unpaid on the first two routes. The treasury notice says “Not paid this season” while the brief says “went unpaid last season”. That unit remains in place with one missed payment.

## Turn 4 notices and their consequences

- **Tolls** says “Everyone's goods entering your land now pay 5%.” Orders then shows “Known: Hatti 5%”. These runs have no caravans on the road. No payment event or collection notice follows in this window. An entering cargo can owe grain or gold in kind (`turn/trade.ts`). This table says nothing about a busy border.
- **Disbanded** reports 1,000 colonists and three shekels spent in Sapinuwa. Its settled population rises by 1,000 at resolution and its people's purse goes from 400 to 403. The treasury stays at 144. The saving starts on turn 4 at four per season.
- **Markets and caravans** reports “Sold grain: 30 measures at Hattusa for 1 mina 20 shekels.” At turn 3, **Sell grain** shows about 140 of 162 in store, zero in the market, 40 shekels per ten and a purse of 944. The bid falls as the market fills and includes the merchant cut. The sale yields 80. That is already in the Inbox balance of 224. The 90 income in orders includes this same 80 and the mines’ 10.

## Where the grain went

Engine checks separate the receipt from the meal. At resolution Hattusa’s exact stores go from 135 to 105, its market from 0 to 30 and its purse from 944 to 864. On a copy of that snapshot, turn 4 spoilage leaves 29 in the market. The town takes those 29 against need of 44. Holding leaves zero there to take. This measures one market withdrawal. It establishes neither the whole population’s diet nor a welfare gain.

On turn 3 the treasury notice already records 105 measures of grain tax stored and 34 lost for lack of space. On turns 4–6 Hatti collects 136, 135 and 105 before storage losses on each route. Holding loses 60, 72 and 58 to capacity. Selling loses 53, 57 and 53, saving 27 measures across those collections. Rot and troop food also change stores. Hattusa ends at 143 on both routes (`turn/economy.ts`).

**Catastrophe: drought** is dated turn 4, after the decision. The rains cut Kizzuwatna’s seasonal crop growth by 50% on turns 4–6. Its recorded harvest is 313 on turn 3 and 156 on turn 6 on every route. Weather cannot explain the differences between these balances. No fair-weather comparison was run.

## Repeat

Use Node 24.22.3 and the locked dependencies at the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.txt
```

The probe repeats the three-seat HumanSeat fixture with GameRunner, ScriptMind and TemplateNarrator, seed 1, structured press. Carchemish sends Yashdata on turn 1. Hatti counters with peace alone on turn 2. Otherwise Carchemish and Mitanni submit empty orders throughout. Hatti gives no turn 1 orders. Both empty and explicit hold drafts on turn 2 give identical serialized game states before turn 3 orders and identical hold results. Every route checks the same turn 3 bytes. The probe renders Orders, the brief and Inbox from requests and snapshots through turn 5, submits OrderDraft directly and checks turn 6 with TurnEngine.beginTurn and Views. One table, no browser, model game, build, suite or product change.

---
_Generated by [Codex](https://openai.com/codex/)_
