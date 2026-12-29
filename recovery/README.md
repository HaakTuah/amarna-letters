# The report is missing when orders are due

#1079 · R311 · Main `a2a599fd13834691bad610c4e36e6b69e41f92aa` · 29 December 2026

Egypt must seal another season before the Inbox will show the report its brief just announced. **Earlier seasons** cannot recover it while those orders are open. This can change the next decision. Mane reports “I accept your words. I refuse your offer of alliance.” Both Mitanni reports carried two clauses. These runs check the words and count the clauses. They leave individual clause rendering and an accepted alliance untested.

## Repeat in Free

Choose **The first game**, Free, Egypt and the seed under **Customize the table**. On turn 1 send the envoy below. Leave other orders empty, seal each season and use **Answer** at default settings for each audience.

| Seed | Dispatch | Report due | Items dated then in displayed snapshot / pending orders | Archive tablets |
| --- | --- | --- | --- | --- |
| 27 | Mane to Mitanni, alliance letter and 50 shekels with inventory | 4 | 3 / 11 | 38 |
| 8 | Nakhtmin to Hatti, peace in letter and tablet, seal, credentials and “peace only” mandate | 6 | 2 / 16 | 43 |
| 1 | Tehip-tilla to Mitanni, same terms as Mane | 4 | 3 / 11 | 42 |

Seed 1 offers no Mane. The first ready envoy there provides a control. Seed 8 repeats the dispatch from [the earlier walk](https://github.com/HaakTuah/amarna-letters/blob/b8e897e7de1b19c3489460d000411dbd11a70e0e/recovery/play.md) with simpler audience choices.

1. At orders on the due turn T, click **Mane returns with his report** or its counterpart. Inbox already has the correct date, Akhet 1345 BCE for T4 or Shemu 1345 BCE for T6. Both the newest group and the full list lack the report. People shows the road home. **Your archive** lists the tablets in the orders view and lacks the report body.
2. At T+1 check **Earlier seasons**. The body now matches the pending T report, under its original date. People says the envoy “came home with the answer”. For Nakhtmin the report says “his answer will come in its time” with zero clauses. The People line tracks reception at court, without checking for an answer or consent ([envoys-home](../src/engine/src/turn/envoys-home.ts)).
3. At T+2 step back to the board after T. Inbox defaults to T+1. Earlier seasons reveals the T report exactly once. One step further back removes it. The newest timeline position returns to live play, so testing history requires another completed turn.

## Why the views disagree

- [GameRunner](../src/game/src/runner.ts) takes the snapshot after resolution. At T orders, index T−1 already has state turn T. It predates T arrivals, reports and audiences. [Resolution](../src/engine/src/turn/resolve.ts) dates notices one season ahead. This explains how Inbox can have some T entries and still omit the report.
- [Play](../src/web/src/pages/Play.tsx) feeds the brief and orders from the first pending orders prompt. [Inbox](../src/web/src/components/InboxPanel.tsx) groups the displayed snapshot’s entire court list by descending delivery turn. People rebuilds a view from that same snapshot. The map shows completed moves. The ledger and map need no replacement to read an arrival.
- [The seat view](../src/engine/src/rules/views.ts) filters for the delivery turn. [A notice](../src/engine/src/model/state.ts) can already exist with a later date while the king is away. The caretaker reads it at turn minus lag. The king gets it on the stamped turn. A report belongs to its recipient even if the envoy has left service. Looking it up by current employer, using the foreign host’s records or exposing the whole court queue would give the wrong evidence.

## Offline check

With Node 24.22.3, locked dependencies and Playwright Chromium installed, run from the root.

```sh
(cd recovery && sha256sum --check --strict SHA256SUMS)
npm run build --workspace src/web
node --input-type=module < recovery/inbox.mjs.txt
scripts/test.sh src/web/test/season-brief.test.ts src/engine/test/king-afield.test.ts src/engine/test/held-king.test.ts
```

The probe expects the defect. It serves local build files by interception, blocks service workers and external requests, and observes worker messages in disposable Chromium profiles. All three reproductions and the data checks passed on Playwright 1.65.0 and Chromium 158.0.8127.18, with zero off-origin attempts or page errors. The focused wrapper passed 30 tests. Earlier untargeted checks stopped before Vitest, once on a blocked Git pipe and once to limit test scope. No full suite or product changes here.

The separate list experiment uses decoded copies. Keep the viewer’s rows through the board index. At live orders only, show the matching power’s pending Inbox as the whole current group. Appending it to the raw list would duplicate existing rows. [The viewer](../src/web/src/session/client.ts) can differ from the first prompt. Check both the prompt owner and enclosed seat, and check the brief’s owner separately in any eventual multi-seat fix. In history use the selected index as the cutoff. That cutoff is a proposed reading of “after T”, separate from the live defect.

The [brief test](../src/web/test/season-brief.test.ts) compares two readings of a single view. The [canary](../src/web/test/canary.test.ts) renders Inbox from one state. Neither follows a live brief into an older snapshot. A regression check should click that line before sealing and compare the dated body and clauses, then check the earlier board.

A synthetic three-season delay on a copy of the opening state checks court receipt now, king receipt only at delivery and one copy thereafter. Wrong owner, wrong enclosed seat, stale turn, audience alone and no prompt supply no live report. These are data checks, without changing the app, browser state or engine. They do not test a live captive, seat switching, replay, the opening frame’s special date, asynchronous panel refresh or a rendered fix.

---
_Generated by [Codex](https://openai.com/codex/)_
