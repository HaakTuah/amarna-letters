# A court taken on the road

**Both runs reached the same result from a default start.** On 27 December 2026 the observer passed once per tree with seed 8. Its two `NATURAL_FLIGHT` lines match exactly. They record no skipped games, the convoy stops `nineveh → ashur`, the planned flight route `taidu → ashur → arbela` and four SHA-256 state digests.

## How two accepted orders failed

The observer called `newGame(seed)`, then used `beginTurn()` and `resolve()` on the same state for three turns. It submitted orders directly. Other seats supplied none. No state edits placed troops, added money, moved characters or created a prisoner.

1. Both kingdoms closed their roads to each other. Mitanni used its court view to identify its king, gave him 17 shekels and sent him alone toward Nineveh.
2. Assyria ordered its court to Taidu. Mitanni’s king was captured at Nineveh. His convoy set out for Ashur.
3. The convoy arrived. Assyria saw the captive and purse in its own view. Its orders to move the court to Nineveh, take the purse and hand the prisoner to Egypt were all accepted. The earlier journey reached Taidu, the new move was announced, and Assyria’s king and court were taken. Court loss freed the prisoner before either captive order ran. Both failed and he kept the purse. Four holdings tied at one travel turn, so province ID chose `arbela`.

These details follow from the passing assertions and engine source. The observer checks four selected signals in order. The output line omits the event log.

## Source checks

Paths below are relative to `src/engine/src/` on main.

- `rules/factory.ts:39–59`, `model/config.ts:152–169` and `model/start-positions.ts:177–182` establish the default game and garrisons. `rules/court.ts:136–150` permits a foreign destination. `rules/validator-people.ts:208–249` checks gifts and captive orders.
- `turn/core.ts:129–148` handles arrivals. `turn/resolve.ts:83–93,132–137,192–198` validates before travel, departures and losses. See `turn/kings.ts:102–116,162–168` for road stops.
- `turn/falls.ts:121–126` processes kings before courts. `turn/kings-fate.ts:201–233` releases captives out of transit and chooses the refuge. The branch extracts the choice into `rules/court-flight.ts`. `turn/intel.ts:59–62` and `turn/captives.ts:71–78` recheck possession for each order.

## Read the historical record

Both runs used HEAD `a2a599fd13834691bad610c4e36e6b69e41f92aa`. The base used the original tree. The cut staged three files matching the tree and patch of `recovery/20261227-flight` at `da4aafc392dd65b9a703f0c6e6e14dea050481be`. Each added the same untracked observer. [flight.json](flight.json) gives the full pins and selected results.

From a trusted copy with Python 3.11 or newer, use [the original observer](natural-flight.txt) as the first argument. Its text is unchanged. Its test filename in the isolated game copy was `src/engine/test/natural-flight.test.ts`.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -S -B read-flight.py natural-flight.txt --controls
```

The reader checks the observer bytes, extract and paired lines and rejects 25 deliberate alterations. Add `--git-dir "$gitdir"` to verify the commits, trees, parent, changed paths, blobs and patch from trusted local Git objects. This option uses Linux Git at `/usr/bin/git` with `--no-lazy-fetch`. It reads fixed IDs without a checkout. Holders of the original Vitest stdout files can add `--reports "$base" "$cut"` for exact byte checks and three more controls.

## Limits

The observer screened seeds 1–128 with separate keyed draws for road stops, ending and catastrophes. It considered at most four qualifying seeds. Only a named escape before the third submission allowed another candidate. This demonstrates engine reachability under chosen orders. It gives no frequency estimate or evidence about bot choices or interface access.

The digests cover serialized `GameStateSchema` after turns one and two, at the third opening and after turn three. They exclude transient state and later travel. Matching one case gives no general equivalence or performance guarantee. This reader does not run the game, authenticate execution or regenerate state hashes. All review and runtime holds remain.
