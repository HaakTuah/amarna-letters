# When a joining army finds its destination

This is an offline verification of the join order. The control is `a2a599fd13834691bad610c4e36e6b69e41f92aa` (save 96). The candidate is `90f834c831ce87aa3fafa6ff9fbb7b1f0414a969` (save 99).

## Free play

Choose **The full game**, **Free**, **Assyria**, **Customize the table**, seed **1**. In a separate set of games choose **The first game**, **Free**, **Hatti** and the seeds below. Begin the age. Under **Troops**, give only the source army **Join the troops next to it**, selecting the named destination. Leave the receiver on **Hold**. Seal once and answer any audiences with the default reply. Read the next season’s Troops and compare Inbox with and without **Earlier seasons**. Check the timeline by going one season back and returning to the current season.

| Case | Join | Save 96 | Save 99 |
| --- | --- | --- | --- |
| 1 | Assyria 1, Ninua → Ashur | Refused, 1,000 and 2,000 | 3,000 at Ashur |
| 2 | Assyria 1, Ashur → Ninua | 3,000 at Ninua | 3,000 at Ninua |
| 3 | Hatti 7, Nesa → Hattusa | Refused, 1,000 and 5,500 | 6,500 at Hattusa |
| 4 | Hatti 14402, Nesa → Hattusa | Refused, 1,000 and 5,500 | 6,500 at Hattusa |

A refusal left both rows visible. The Inbox named the receiving army as already having an order. A success removed the source row and reported the destination’s new total. All eight showed one relevant receipt in the current Inbox and the same receipt with Earlier seasons checked. It matched again after **One season back** followed by **One season on**. This checks the live timeline. Strict replay is covered separately below. To capture Troops and Inbox from cases 1 and 4 locally, set `JOIN_SCREENS` as described below.

The complete browser runs gave one pass and three failures on 96 (exit 1) and four passes on 99 (exit 0). Neither had an incomplete case, outside request, missing local file or page exception. Two preliminary control attempts were inconclusive. One timed out on an audience transition, the other while navigating history. The final probe allows time for the transition and uses the forward control offered on the live timeline.

## Tiny controls

The second probe uses seed 1 with Assyria and Babylonia only. All three Assyrian armies are within the season’s reach. For ordinary orders the probe compares direct validation with the orders accepted and refused by the actual turn engine. It checks the resulting men and notices. Counts are against the candidate’s stated rules, so differences on the older build are expected.

| Checks | Save 96 | Save 99 |
| --- | ---: | ---: |
| Passed | 36 | 64 |
| Failed | 28 | 0 |
| Not run | 0 | 0 |

- One source order wins. Two orders on the same receiver also leave it only the first valid one. The winning join, where any, still has to find troops there. Invalid self-joins reserve nothing. Every expected refusal was visible in the candidate’s Inbox.
- All six permutations of two joins and a Hold put 4,000 men at Ashur on 99. The two receipts describe 3,000 and 4,000. On 96 only the two lists ending in Hold got all 4,000 there.
- With Ninua joining Ashur and Ashur joining Arbail, 96 accepted both in that order. Arbail got 4,000 men and the first 1,000 marched twice. On 99 only the first join ran in either order. Reciprocal joins likewise kept only the first.
- Ashur supporting Arbail succeeded while Ashur received Ninua, checked on the adjudicated outcome. A move blocked by Arbail retained the march destination and allowed the join. A successful move to Ekallate left 1,000 at Ninua with a failed join notice. In all six replacement permutations the 2,000 from Ashur reached Ekallate and Arbail’s original unit received Ninua at Ashur, leaving it with 2,000.
- A gift before the join left Babylonian troops in Ashur and prevented the join. A disband at Ashur followed a successful join and produced its own receipt. Command granted to the source blocked the march with an explicit reason, even if the grant was listed last. On 96 the newly commanded army joined anyway. Command granted to the receiver allowed the join.
- A Hold delivered by courier displaced a scheduled departure while allowing the join on 99. The converse courier and direct-order allocation also worked. The transfer alone, isolated from later pay and feeding, conserved total men, food, savings and chest in both orders with nonzero test balances. The chest is contained within savings.
- Five separate scripted logs per build replayed to byte-identical serialized game state against their own version. The log kept each submitted list. This covers Hold both ways, two incoming joins with Hold, a reciprocal pair, and replacement.

## Separate observation

Both builds round the army ledger after each join. In a controlled fixture, a pay-sized entry of 3 for Ninua and a plunder-sized entry of 5 for Arbail left starting king entries of 39, 42 and 44 at Ashur, Ninua and Arbail. The same two accepted joins without a Hold finished with 4,000 men and a king entry of 41 if Ninua joined first, 40 if Arbail joined first. The difference follows integer division at each merge in `src/engine/src/turn/resolve.ts`. It predates the candidate. No rule found here specifies whether to round once for the group, so the probe prints the observation separately. The ledger influences how many men follow a leader in `src/engine/src/turn/army-ledger.ts`.

## Reading and limits

The candidate’s `docs/design/47-whom-a-province-obeys.md` lines 73–96 describe the ledger and the source and receiver rules. See also `docs/design/35-command-at-a-distance.md` on movement and delivery. In `src/engine/src`, `rules/validator-armies.ts` checks previously accepted joins, `rules/validator.ts` reserves the source, and `turn/resolve.ts` checks the destination after movement and gifts, before disbanding. The browser shows the human’s controls and receipts only. No worker messages, storage, other seat or hidden game state were inspected there. The separate engine runs use generated fixtures. They do not establish the result for every distant order, fleet, battle or cross-version replay.

## Repeat

Use native Node 24.22.3 and the checkout’s locked dependencies, matching Playwright Chromium and already built web files. These runs used Playwright 1.65.0 and Chromium 158.0.8127.18. Place the [browser](probe.mjs.txt) and [engine](engine.mjs.txt) probes in a directory called `evidence`. From each game root run the following commands.

```sh
node --input-type=module - src/web/dist < evidence/probe.mjs.txt
node --input-type=module - < evidence/engine.mjs.txt
```

The first probe intercepts local build requests in isolated offline contexts with service workers, external requests, sockets and audio blocked. It opens no server. Set `JOIN_SCREENS` to a fresh output directory for the selected small, original Troops and Inbox images. The browser cases can be selected by appending numbers 1 through 4 after `src/web/dist` in table order. A failed expectation returns 1. Incomplete browser evidence or a page or route fault returns 2.

---
_Generated by [Codex](https://openai.com/codex/)_
