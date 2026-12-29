# A sleeping court can give one envoy another’s reason

The large seat can answer both envoys in **one call**. The reason for choosing that seat belongs to
each host decision. These are separate promises in
`docs/intent/engine-and-models/architecture-seats-engine-characters-narrator.md:74–75`, echoed by
`docs/design/04-models.md:313–320,386–389` and `src/game/src/log.ts:278–284`. A list of reasons
describes the call accurately. On each individual answer it can imply gold or a tablet that the
envoy never brought. This concerns `by.why` alone, independent of how the author’s label is classified.

## First exchange

A small, in-memory control on main `a2a599fd` used Node 24.22.3. [Control text](court.txt) records
the source slices and fixtures. It runs the actual `holdCourt`, engine predicates and route fan-out
with successful answers supplied locally. It omits requests, parsing, budgets, shadows and game
execution. Persistence and display below are traced in source only.

Each row starts fresh, with orders standing, distinct rungs, treasury 100, no troops, copies or
secret service. T has only an unsealed proposal. G has only gold, stated and weighed at 26.
L and E have 24 and 25 respectively. R has neither. The backstop is 25, with a strict greater-than
test on the larger visible amount (`src/engine/src/model/answers.ts:103`,
`src/llm/src/king-ladder.ts:71–87`).

| Input order | Large calls | Reason recorded at **each** large key | Small keys |
| --- | ---: | --- | --- |
| T alone | 1 | tablet | none |
| G alone | 1 | gold | none |
| T G or T R G | 1 | tablet then gold | R if present |
| G T or G R T | 1 | gold then tablet | R if present |
| L, E or R alone | 0 | — | that envoy |
| T L or T E | 1 | tablet | L or E |

Here tablet means `passed up by the engine: a tablet offered for sealing`, gold means
`passed up by the engine: gold above the backstop`, joined with a semicolon and a space. Small keys say
`routine`. In both mixed orders T should retain its solo reason and G its own. Reversing fixed
IDs exercises the seat directly. In the runner, swap which arrival receives the earlier ID,
since it sorts audiences.

## Where the association is lost

- `src/engine/src/turn/envoys.ts:351–385` builds each visible offer. In `src/game/src/runner.ts`
  lines 548–582 and 712–735, a sleeping host with open audiences gets one shared batch per
  exchange. Each reply still has its own key, such as `t1/aud/a1/host/1`.
- `src/llm/src/leader-seat.ts:501–512,526–531` collects causes by audience ID, removes answered
  routine cases, then joins the distinct causes in encounter order. Lines 409–432 and 703–707
  use a single court request and pass that scalar reason to **every** large host key.
  `src/llm/src/ladder.ts:110–112` and `seat-setup.ts:280` forward each route to the log.
- For successful, attributed replies `src/game/src/log.ts:394–410,458,488–493` stores that string
  and restores it from JSONL. A fallback does not take this route. On strict replay
  `runner.ts:257–261,342–349` copies the saved author without asking the seat.
  `runner.ts:301–311,604–607` resolves each trail exchange separately. The spectator sees
  `by.why` on that answer’s tooltip (`src/web/src/components/TrailPanel.tsx:42,243`).
  A false individual implication can therefore survive exact replay.

## What #1084 checks

Relative to main, both `33abff34` and its proposed correction `66d04ea2` change only
`src/game/test/who-decides.test.ts`. The gap predates both. The routine and explicit pass-up
cases strip proposals, gold and copies from courteous dispatches and use one common pass-up
reason (main lines 258,273, corrected lines 89–94,267–300). The stronger checks at
`33abff34:434–447` and `66d04ea2:436–449` tie an audit to a trail and compare authors across
live, saved and replayed decisions. Identical wrong reasons pass. Tied audits, light alerts
and report delivery supply no independent expected host reason.

Next, when cleared, keep one large call and check each key against its own visible cause
before saving, after loading and on the replayed trail, in both orders. Keep the routine
control. A narrow fix can carry the existing ID map through the large call and route each
key separately, retaining the default for a missing cause.

## Snapshot bound, unrelated to routing

At `66d04ea2`, `play` (105–108) has 15 calls. Lines 271–398 request 8, 8, 10, 6, 8, 2, 1, 4
and 3 seasons. Three live/replay pairs request 2, 1 and 1 each (415–537). That bounds
history at 15 initial plus at most 58 post-turn snapshots across the file. Early endings
can reduce it. No caller reads history. See `runner.ts:173–179,369–396,434,935–939`.

A future A/B could vary only `keepSnapshots` before preparation on both live and replay runners.
Compare turn counts, decision keys, values and complete authors, ordered audits including ties,
fallbacks, strict replay hashes and the existing trail, alert and delivery assertions. State
alone cannot detect incorrect attribution. No timing, memory saving or A/B result is claimed.
