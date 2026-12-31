# Build progress

## Items

The [build order](intent/build-order/) gives each brief. [Earlier progress](archive/progress-done.md),
[build log](archive/build-log.md), [archive items](archive/instructions.md) and
[the handoff before the trim](https://github.com/HaakTuah/amarna-letters/blob/9ab75c87fca06d527ddcdcaa63ea97e50e29edbf/docs/BUILD-PROGRESS.md)
keep the decisions and reports.

- **18, the balance pass.** Finish F4 (the bold road from `f2e973c` and Arzawa). Follow
  [trial 2](rounds/2026-11-12-model-trial-2.md) for #1024 and #1025. Only one merges before the next numbered part.
  Then F5 (17+'s people, positions, banditry and commanders) and review. See
  [the split](rounds/2026-11-11-balance-pass-f3.md) in [PR 899](https://github.com/HaakTuah/amarna-letters/pull/899) and
  [the remaining measurements](rounds/2026-11-12-balance-pass-f3-rest.md) in
  [PR 961](https://github.com/HaakTuah/amarna-letters/pull/961), including patched play,
  vassalage and the coffer. Check why city-states won all eight runs of 18b’s first game.
- **18a, the world in graphs.** After 18.
- **18b, the player's screen.** Beside 18. [Part 2, the seal](rounds/2026-12-29-players-screen-2.md)
  is in progress on `recovery/20261231-annals` with the screen at `2eea02e9`.
  Resolve the replay test timeout and finish the full suite, benchmarks and picture comparison. Revising
  [diplomatic offers](design/14-structured-press.md#diplomatic-turns) term by term remains open.
  Next comes orders on the thing in
  [screen order](intent/interface-and-the-council/the-players-screen.md). Carry forward
  [part one's open finds](rounds/2026-11-19-players-screen-1.md) from
  [PR 1023](https://github.com/HaakTuah/amarna-letters/pull/1023), including drawing absent land
  beyond the map. Try the changed request with the free local model.
- **19+** answers the review of 19
  ([PR 201](https://github.com/HaakTuah/amarna-letters/pull/201) and
  [PR 202](https://github.com/HaakTuah/amarna-letters/pull/202)). **19++** is the visual pass.

## Issue queue

| Issue | Who builds it | Waits on |
| --- | --- | --- |
| #666 | Phone performance lane | |
| #681 | Polish lane | #666 |
| #1013 | Workshop lane | |
| #1014 | Orchestrator, reconciliation only | #1058 |
| #1036 | Trusted builder | |
| #1037 | Trusted builder | |
| #1038 | Trusted builder and auditor | |
| #1058 | Workshop lane | |
| #1028 | Balance investigator, measurement only | |
| #672 | Item lane | Item 18's current parts |
| #766 | Item lane | #672 |

## Follow-ups

- **Orchestrator.** Check archive item 189's private follow-up under floor rule 9. Report any missing completed
  Security Review row in Codex's review summary. Reconcile #1014 against #1030, #1031 and #1058 without editing
  GitHub records. The design session decides any change to par from #1028's investigation (#1091).
- **Polish.** Resume [the remaining frame work](rounds/2026-11-19-phone-frames-5.md) from
  [PR 1027](https://github.com/HaakTuah/amarna-letters/pull/1027), then
  [finds and fixes](rounds/2026-10-31-polish-lane.md), including both themes and rulebook wording. Keep play,
  replays and benchmarks unchanged. Carry the report's request and save changes to the items, and its
  question about automatic troop pay and food to design.
- **Workshop.** Continue the file review (archive item 134) and [splits](rounds/2026-11-12-split-the-big-files.md)
  outside open lanes, one split per PR. Keep the file decisions in each PR and send design-copy changes to design.
- **Item 18.** Check archive items 234–237 against the design for size weighting, residents hiring carriers,
  repaid favour, distinct openings and local defence. Resolve every feature still behind in use against ignore.
- **After 18.** Compare a preset with only letters, envoys and treaties to the full game on the same script seeds.
  Measure promises kept and broken, trust and avoidance in each (#927).
- **First errands affected.** Add endurance and robustness together, with visible build, fees and route choice
  by risk appetite (archive items 187–188, new save version).
- **Held letters.** Expire abandoned offers without revealing unseen events to a court (#733, archive item 185).
- **Slop audit.** Settle duplicate place names, season versus turn, notice units and internal order names.
  Check shares in `rules-command.ts` and `rules-freedom.ts` against archive items 178, 230 and 232.
- **Design session.** Add always-use scripts and a first estimate of the chance threshold. Check seat timing,
  the age of displayed facts, replay of all inputs and model answers with versioned models and prompts, and
  saves continued under newer rules with the change logged (core report of 10 November, step 3).

## Use against ignore

Add new measurements here under [the builder rules](builder-rules.md). Start from
[the results through F3's rest](archive/progress-done/use-against-ignore.md). Keep the item name first
so the queue reader sees issue numbers only in the issue queue.

| Item | Feature | Users against ignorers (same seeds) | Verdict |
|---|---|---|---|
