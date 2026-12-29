# One judgment at Alashiya’s court

**Egypt gained a right of passage through Enkomi and Tamassos only when the king changed the
terms of his counteroffer.** Repeating the script’s decision through a simulated call changed
nothing in play. The same spoken refusal reached Egypt in every case.

## What reached the player

1. **Turn 1.** Egypt sent Zitanza with its seal and displayed limits on what he could give.
   Egypt’s proposal promised its troops would stay out of Alashiya and asked for 50 shekels.
2. **Turn 2.** Alashiya declined. Egypt’s original tablet kept only Egypt’s seal. The gold
   request and Egypt’s promise remained an unaccepted offer. The [script king](../src/game/src/bots/statecraft-audiences.ts)
   offered a tablet of his own reading “My troops will not enter your land.” **Alashiya** made
   that promise. The alternative added leave for **Egypt’s** troops to pass through Alashiya
   until turn 6 inclusive. [Zitanza](../src/game/src/bots/script-mind.ts) sealed the counter
   within his authority in either case. Both kings’ seals stood on it. Alashiya saw its copy
   at once. Egypt’s entire orders view still matched the script case.
3. **Turn 3.** The envoy returned. His report quoted “I refuse your word that your troops will
   not enter my land.” A player reading just that report would miss the difference. Egypt’s
   [archive](../src/web/src/components/OrdersPanel.tsx) now held the counter, identifying its
   seals, terms and who acted for Egypt. Only the added clause put a grant in
   [Passage and basing](../src/web/src/components/orders/CourtSection.tsx). It stood from turn 2.
   The [view](../src/engine/src/rules/views.ts) needed the copy to show it.

The [engine](../src/engine/src/turn/authority.ts) confirmed passage in both provinces, in one
direction only. Passage allows moving through without taking the land. A unit that stays
can take the land. Alashiya can break its non-entry promise. After the three measured turns, a separate
direct check of Egypt’s **Repudiate** order on its returned copy ended the grant in both places.
The probe checked the underlying views and rules. It moved no army and opened no screen.

## What the call cost

One host judgment in each case. One logical call means one `askJson`. Sends count actual
invocations of the in-memory double. A fresh client served each case. Actual model spend was $0.

| Host answer | Calls | Sends | Peak active | Virtual seconds | Synthetic in / out | Simulated USD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Script king | 0 | 0 | 0 | 0 | 0 / 0 | 0 |
| Same counter | 1 | 1 | 1 | 2 | 47,692 / 115 | 0.096534 |
| Add passage | 1 | 1 | 1 | 2 | 47,692 / 136 | 0.096744 |
| Invalid twice, script stands in | 1 | 2 | 1 | 4 | 95,405 / 2 | 0.190830 |

The extra clause added 21 synthetic output tokens ($0.000210) once the call was made.
Two invalid arrays triggered one correction (47,713 input on the retry) and one runner fallback.
Each send advanced an artificial clock two seconds. For each send, add the lengths of shared
system, seat system, user text and serialized schema, divide by four and round up. Count the
reply JSON separately the same way. The [default Sonnet 5.5 table](../src/llm/src/models.ts)
uses $2 per million input and $10 per million output. No framing, extra reasoning, cache or
discount. No model, SDK request, credentials or transport. These are assumptions for comparing
paths. They tell us nothing about live cost, speed, judgment quality, enjoyment or value for money.

## Readings taken

The [runner](../src/game/src/runner.ts) accepts a seat wrapper. [Seat settings](../src/llm/src/seat-setup.ts)
assign a king’s whole seat, including orders. There is no setting for just this one intervention.
The [Standard preset](../src/llm/src/seat-presets.ts) keeps human seats, sets other kings and
narration to Sonnet, and uses Haiku for characters and the kings’ smaller calls, with Sonnet
above the characters and planning off. The probe measured none of those other jobs.

Seed 31, two active powers, others idle. Structured press made the engine render the spoken
answer from clauses. Sleep, chronicles and threads were off. Egypt sent one fixed order.
Alashiya gave no orders. Only its court used the script or delegated to
[`LlmLeaderSeat.holdCourt`](../src/llm/src/leader-seat.ts) and [ModelClient](../src/llm/src/client.ts)
with hand-written responses. ScriptMind and TemplateNarrator ran throughout. The probe compared
the full audience and court inputs across cases, the first requests across doubles, and the
host decisions separately from the rendered words. The script, matching reply and fallback
had identical game snapshots. Adding passage changed state from turn 2 and Egypt’s view from
turn 3. All four strict replays matched all four snapshots each and made zero calls.

## Reproduce

At `a2a599fd13834691bad610c4e36e6b69e41f92aa` with locked dependencies and Node 24.22.3,
inspect the inert [proof](proof.txt) and run from the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module - < recovery/proof.txt
```

One run used 14,606 ms process CPU after imports, including replays. Only the focused check ran.
No game files or presets changed. No suite ran.

---
_Generated by [Codex](https://openai.com/codex/)_
