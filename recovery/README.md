# Isuwa · a rout without entry (#1079, R311)

**Hatti won the battle. Rough ground stopped its march. Mitanni's army ceased to exist.**
Both participants' movement reports say that Mitanni held its ground.

## Reproduction

Base `a2a599fd13834691bad610c4e36e6b69e41f92aa`. Full world, seed 1, `newGameConfig({catastropheChance: 0})`.
Replace only the units in Isuwa and Samuha. Put 1,918 Mitanni troops from Washukanni in Isuwa and
6,500 Hatti troops from Hattusa in Samuha, both without commanders. Vary only Mitanni's strength. Mitanni besieges on turn 1 and holds on turn 2 against Samuha → Isuwa. All other
orders default. The engine accepts these orders. This fixture establishes no frequency or route to
the starting forces in ordinary play.

| Mitanni start | Own + ground | Entry / dislodgement | Mitanni left in an army | Hatti left | Siege progress |
|---:|---:|---|---:|---:|---:|
| 1,499 | 299 + 1,000 | Yes | 0 | 6,427 | Lifted |
| 1,500 | 300 + 1,000 | No | 0 | 6,434 | Lifted |
| **1,918** | 383 + 1,000 | No | **0** | **6,399** | Lifted |
| 2,149 | 429 + 1,000 | No | 0 | 6,377 | Lifted |
| 2,150 | 430 + 1,000 | No | 1,770 | 5,655 | 2 |
| 2,200 | 440 + 1,000 | No | 1,820 | 5,655 | 2 |

In thousandths of a full army, Hatti attacks at 1,300. At 1,918 the margin against the unit alone is 70%. The battle costs Mitanni
728 men. Its remaining 1,190 scatter or die when the engine removes the unit. Hatti loses 101 and stays in Samuha.
No fallback. At 2,149 and 2,150 the margin crosses from 67% to 66% despite identical displayed
strengths (1.3 against 1.4). The rule is intentional ([design](../docs/design/47-whom-a-province-obeys.md#L84)).

## What reaches the player at 1,918

* Turn 2 records Hatti's victory, Mitanni’s destruction and a conflicting `terrain-held` event. The
  Isuwa History panel shows all three to both sides. In both seat views and frame orders selected by
  `seenBy`, the hold has `succeeded=true, destroyed=false`, the march `false, false`. The same flags
  accurately describe the surviving hold at 2,200. The raw frame contains other seats’ information.
* The turn 3 Inbox gives each side its own battle losses. Hatti also reads “kept its place”.
  Mitanni sees Isuwa grouped with successful holds alongside “the besieging army is gone”.
  Its brief omits the destruction. Its map remembers 6,500 Hatti in Samuha after losing sight.
  Hatti sees its current 6,399.
* Season shows the bounce and terrain claim but omits the destruction. The map credits Mitanni
  (“held off by Mitanni”, clash colour and playback seal). The battlefield memorial remains.
  The destruction cross is missing. At 1,499 the cross appears and the clash credits Hatti.
* Kaska sees Samuha alone before movement. It gets the march and battle account without the
  defender's order, destruction or clash marker. Egypt sees none of this encounter.

**Separate timing finding.** Replace Mitanni with Egypt from Thebes and use default holds
throughout against the same turn 2 attack, without a siege. Egypt has no direct sight of either
province. At both 1,918 and 2,200 its turn 3 map retains the old count and its filtered orders
omit the encounter. Season and Isuwa History already name Hatti, Samuha and the strengths.
The terrain event includes both participants unconditionally (`resolve.ts:332`). The courier
delivers battle and movement reports on turn 4. The false hold arrives alongside the rout only
at 1,918. A wording change to that early event could disclose the loss prematurely.

## Where to look next

In `src/engine/src`, `rules/adjudicator.ts:526–527` initializes the hold from dislodgement.
`turn/battles.ts:144` includes in-place routs among the destroyed. `turn/resolve.ts:288–305`
amends only dislodgements before removing all destroyed units. Lines 324–333 credit terrain
to the defending army. `turn/movement-news.ts` then incorrectly reports a surviving hold.
In `src/web/src`, `components/SeasonPanel.tsx:50,118` excludes battle events and relies on
`map/scene.ts:419`. `map/ways.ts:134` and `map/moments.ts:76` assume a bounce means the defender won.

A future reporting fix should carry the actual battle winner and unit fate separately from entry.
Keep movement, terrain, support, siege and fallback rules intact. Respect sight and courier delivery time
before showing a terrain result or reporting a loss. Avoid inferring the winner from missing tokens,
exposing hidden losses or rewriting old reports, frames or saves.

## Offline check

With native Node 24.22.3, cached locked npm packages and the matching Playwright Chromium installed,
run from the repository root. Set `PLAYWRIGHT_BROWSERS_PATH` if using a shared cache.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm ci --offline --ignore-scripts --no-audit --no-fund
node --input-type=module < recovery/rout.mjs.txt
```

The check reproduces the defect on this base. It observes battle results, round-trips frame data,
checks earlier reports and renders isolated React panels and SVG in offline Chromium. This was an isolated
fixture with no full app, saved games, model calls or suite run. [Observed output](observed.txt).

---
_Generated by [Codex](https://openai.com/codex/)_
