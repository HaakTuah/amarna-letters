# Seven kings give orders together

**One simulated provider peaked at four active sends and finished in six virtual seconds.
Two providers peaked at five and finished in four.** Delaying the second group by four seconds
lowered the combined peak to three and stretched the wait to eight. The seven successful orders
cost the same in all three cases. Actual model spend was zero. Only in-memory doubles answered.
No model, provider SDK, transport or key was used.

| Orders via client | Calls | Sends | Peak A / B / combined | Seconds | Synthetic in / out | Simulated USD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed scripts only | 0 | 0 | 0 / 0 / 0 | 0 | 0 / 0 | 0 |
| Egypt on A | 1 | 1 | 1 / 0 / 1 | 2 | 55,879 / 70 | 0.056229 |
| Seven on A | 7 | 7 | 4 / 0 / 4 | 6 | 378,222 / 490 | 0.380672 |
| Two model names on A, 4 + 3 | 7 | 7 | 4 / 0 / 4 | 6 | 378,222 / 490 | 0.380672 |
| Four on A, three on B | 7 | 7 | 3 / 2 / 5 | 4 | 378,222 / 490 | 0.380672 |
| Same split, B admitted at 4 s | 7 | 7 | 3 / 2 / 3 | 8 | 378,222 / 490 | 0.380672 |
| Seven on A, first send gets 429 | 7 | 8 | 3 / 0 / 3 | 12 | 378,222 / 490 | 0.380672 |
| Seven on A, Alashiya invalid twice | 7 | 8 | 4 / 0 / 4 | 8 | 431,702 / 422 | 0.433812 |

## What can overlap

[GameRunner](../src/game/src/runner.ts) finishes audiences before orders and waits for every
order before resolution. The selected kings all requested orders at time zero. Each
[leader](../src/llm/src/leader-seat.ts) called `askJson` once. Each send occupied two seconds,
counted from start up to but excluding finish. A shared event queue advances to the next deadline
after runnable promises drain. Concurrent waits overlap. Seven successful sends took fourteen
send-seconds in total. The table measures elapsed virtual time from the first request to the last
reply, counting admission and backoff but assigning no time to local computation.

- One fresh [client](../src/llm/src/client.ts) per case. At the [cache gate](../src/llm/src/cache-gate.ts),
  one request per distinct model, schema and shared system text goes first. The double reports zero
  cache usage, so that opening becomes uncacheable and the rest may proceed.
- One opening on A yielded waves of 1, 4 and 2 sends. Two model names gave two openings and waves
  of 2, 4 and 1 under the **same** [limiter](../src/llm/src/limiter.ts). Splitting the openings
  across two provider IDs gave two independent limits starting at four, with waves of 2 and 5.
  Seven orders are the minimum to exceed four in this second wave with two cold openings.
- The delay is a fixture control before client admission. Each provider reached its original peak
  at a different time. Adding those peaks would overstate the combined peak by two.
- A 429 on Egypt held up the opening through a two-second backoff and resend. Both sends logged
  attempt 1. The refusal counted zero tokens and halved the starting limit. Subsequent successes
  let it grow again. Sends began at 0, 4, 6, 8 and 10 seconds in groups of 1, 1, 2, 3 and 1.
- Two invalid arrays for Alashiya logged attempts 1 and 2, including a correction prompt.
  The runner recorded one script fallback. Only this case changed the final state.

## Scope and reproduction

Seed 31, first season, full press, sleep disabled. Each Great King orders a 50% return for
gold gifts with at least ten shekels on the inventory and no tablet. This tests setting the policy.
No visitor or wording call is needed. The first group is Egypt, Hatti, Babylonia and Mitanni.
Assyria, Arzawa and Alashiya form the second. Fixed scripts give the same orders where the client
is absent. Other powers are idle. The probe uses `ScriptMind` and template narration, delegating
only the selected seats’ `decide` to `LlmLeaderSeat`. Council, optional seat functions, planning,
ladders, threads and chronicles are outside the comparison. All eight JSONL logs replayed strictly
with zero calls and identical initial and final snapshots against their own runs. The seven cases
without fallback also matched the fixed scripts’ final snapshot exactly.

A uses the Anthropic Sonnet label, with Haiku for the second group in the two-name control.
B uses the OpenAI GPT-4.1 label. These are routing labels. To isolate routing, both doubles use
the same artificial rate through [PriceTable](../src/llm/src/models.ts), $1 per million input
and $5 per million output. Divide the combined shared system, seat, user and serialized schema
length by four and round up, then do likewise separately for each reply. No framing, cache,
reasoning tokens or discounts. The results say nothing about live prices, throughput, limits,
answer quality or which decisions merit calls.

At `a2a599fd13834691bad610c4e36e6b69e41f92aa` with locked dependencies and Node 24.22.3, inspect
the inert [probe](overlap.txt) and run from the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module - < recovery/overlap.txt
```

The focused check used 18,937 ms of process CPU after imports on one run, including replays.
CPU varies independently of the virtual clock. No product changes or full suite run.

---
_Generated by [Codex](https://openai.com/codex/)_
