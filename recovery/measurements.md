# What the batch and #1091 count

Measured on main `a2a599fd13834691bad610c4e36e6b69e41f92aa` using synthetic controls.
The age study for #1028 is PR #1091 at `563d89cb589df2cba38f87be2eef30fd176ec9df`.
These are separate questions. The age study does not use the batch war indicator.

## The first capital

The “capital” branch counts a Great King's **realm falling** before or in the same season as
the earliest qualifying vassal tablet. Without either event the result is null. A captured
court can escape that count. Compare design 41 lines 85–86 with 57 on flight and 58 on falls.

Three controls ran for three seasons each using setups from `src/engine/test/kingdom-fall.test.ts`,
seed 1, with no vassal terms. The runner took fixed orders. The engine resolved each season
and `playGame` produced the summaries for `batchReport`.

| Control | Change of control | Court taken | Realm fell | greatWar |
| --- | --- | --- | --- | --- |
| Quiet | Apasa stays Arzawa's | No | No | null |
| Flight | Hatti takes Apasa | Season 2, court flees toward Seha | No | null |
| Last city | Babylonia takes Ashur | Season 1 | Assyria, season 1 | capital |

Two courts were taken. The age line reported **1 of 3** decided, **1** capital first and
**0** vassal first. The separate Wars line also reported 1 of 3. In two further controls
excluded from that total, the same attack on Apasa gave “capital” when Hatti already held
Seha and Arzawa fell in season 2, and null with no court taken when the court already sat
at Seha. The map's original capital alone cannot identify the current court.

`src/game/src/batch.ts` (`greatWarOf`) compares the earliest turns across all such events,
without matching opponents. It checks the fallen power alone for Great King status. A whole
realm ceded by agreement also enters `falls` (`turn/cession.ts`, `turn/falls.ts`).
`batch-report.ts` labels this age result. Its separate `warReport` first counts games with
any fall, then, when there are falls, games with a Great King fallen regardless of bond timing.

For the ordering check only, I supplied a synthetic Egypt–Hatti tablet to `greatWarOf` on
the finished Apasa states. Seal seasons 1, 2, 3 gave vassal / vassal / vassal after flight
and vassal / capital / capital with elimination. A missing seal date or a city vassal left
the original classifications intact. Both parties must be Great Kings. A dated tablet read
by `model/vassals.ts` (`vassalTerms`) still counted with a repudiation or forgery flag.
This classifier reads terms and dates without checking the standing bond or counting seals.
These input probes establish no frequency or reachability of fabricated records in play.

## Power wins and the person who started

The PR report `docs/rounds/2026-12-12-age-par.md` reports 94 Elam wins in 100 seven-season
games on shipped par. Its `scripts/age-par.mjs` checks the living board and named winner
(`gameOf`), retains the person's ID and ranks by full score then ID (`score`, `result`).
`wins` groups first place by the row's current power, grouping non-rulers as “character”.
It never compares that ID with the opening reign. The engine measures a successor from
accession (`turn/kings-fate.ts`, `turn/scoreboard.ts`). The batch counts each listed power
in `winners`, including both partners if shared. The PR's study requires a single winner.

Two separate small seven-season boards kept the shipped par and size weight, with empty
orders and seed 1. In the second I invoked the engine's death routine at Elam's court in
season 3. The pinned PR's own `gameOf` accepted each final state.

| Elam opening ID | Reign ended | Winning ID | Engine winner | PR Elam wins | Growth |
| --- | --- | --- | --- | ---: | ---: |
| c169 | No | c169 | Elam | 1 | 1.031144 |
| c169 | Season 3 | c179 | Elam | 1 | 1.038881 |

The same power label can go to a successor while the opening ruler is dead. Counting wins
by eligible opening rulers would require linking the opening IDs to the living final rows
and checking the winner's ID in each game. Neither these controls nor the published totals
show how often that distinction mattered in the study. No cohort was rerun or reclassified.

## Reproduction

Use Bash from the main checkout with this recovery directory, Node 24.22.3 and the locked
dependencies installed offline with install scripts disabled. Set PR_OBJECTS to a local
repository holding the pinned PR object if it is absent here. The probe checks the source
digest and exposes three functions in a temporary copy under recovery. It removes that
copy and its synthetic states when finished.

```bash
(cd recovery && sha256sum -c SHA256SUMS)
pr=563d89cb589df2cba38f87be2eef30fd176ec9df
node --input-type=module < recovery/controls.mjs.txt 3< <(git -C "${PR_OBJECTS:-.}" show "$pr:scripts/age-par.mjs")
```

Codex
