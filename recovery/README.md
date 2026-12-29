# Who holds Karkamish?

Offline evidence for #1079 on main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

**Carchemish can lose its field army and keep the city, even after Hatti storms the walls.** The map puts the right seal and army in the same province. Its arrow, clash and season text all say Hatti got inside even when the walls held. The notices can reverse that error when the city finally changes hands.

## One change at a time

Seed 1, structured press. Hatti, Carchemish and Mitanni give no orders for two turns. On turn 3 Samuha and Nesa support the march from Kizzuwatna to Karkamish. No other orders unless stated. This isolates the attack without the separate envoy and treaty story.

| Run | One change from the named run | After turn 3 movement and storm | After turn 4 |
| --- | --- | --- | --- |
| Stay | Baseline. Kizzuwatna holds | 3,000 stay home. Carchemish keeps 1,750 in Karkamish. Both supports in vain | Carchemish, walls 2 |
| March | Stay → change Hold to Move | 2,908 Hittites reach the gates. Carchemish keeps the city | Carchemish, walls 2. Hatti orders Hold. No siege |
| Siege | March → replace turn 4 Hold with Besiege | Identical to March | Carchemish, walls 2. Hatti begins a siege, one step |
| Tie | March → change Samuha’s men from 3,000 to 61,189 before turn 3¹ | 2,961 reach the gates. Walls 2 | Carchemish, full obedience |
| Storm | Tie → add one man to Samuha | 2,961 break in. Walls 1 | Carchemish, obedience 333/1,000 |
| Transfer | Storm → lower Carchemish’s local standing from 100 to 80 after turn 3 | Identical to Storm | Hatti, walls 1, full obedience |

¹ Tie, Storm and Transfer use **synthetic** support to reach the threshold. Transfer also changes one ledger entry before the new season. The large army is a test input with no claim that it could be raised or fed. In all three Hatti orders Hold at Karkamish on turn 4 as in March. The extra men stay in Samuha. Only Siege has an active siege.

**Battle.** March wins 1.400 against 1.350, including 1 for the Amanus crossing. Hatti hears it lost 92 men, Carchemish 192. The latter’s army is destroyed, a separate outcome. In each synthetic march Hatti loses 39 men and Carchemish 787. In every march the Kizzuwatna army ends in Karkamish and Kizzuwatna is empty.

**Storm.** The same move needs strength strictly greater than 2 + (1.350 garrison + 2.329 townsmen) × 3 = 13.037. Tie equals it. Storm reaches 13.038. Both rulers read “strength 13” against walls 2 and defenders 11.1 in both cases. The report rounds each component before totaling. The printed numbers cannot explain the difference. See `src/engine/src/model/outcomes.ts:179–200`, `turn/sieges.ts:376–412` and `turn/resolve.ts:345–362` under the same engine root.

**Obedience.** The [intent](../docs/intent/war-travel-and-the-seas/territory-and-military-part2.md) asks who has enough force and standing each season. The [implemented rule](../docs/design/47-whom-a-province-obeys.md) distinguishes the province from its walls. A hostile army before unstormed walls counts with nearby troops at quarter weight, together capped at 25. In Tie Hatti reaches that cap. In Storm the breach lowers the walls and gives full weight to the men inside, with nearby help still discounted. Here Hatti reaches 100. At this court city a rival army must be within to take it by this reckoning. A standing siege leaves the outcome to the siege.

At turn 4 orders, Carchemish’s ledger entry is 92 in Storm and 74 in Transfer. Against a rival power the comparison restores the holder’s weakness deduction. Hatti’s 100 clears 74 by more than 20 but falls short against 92. Exactly 20 would use a seeded draw. On transfer the engine clears the breach marker and reckons obedience anew. These are internal quantities. See `turn/unrest.ts:210–235,270–274,313–390,479–492`, `turn/core.ts:294–318` and `model/unrest.ts:59–67`.

## What reaches both rulers

- **Turn 3 frame.** Every march displays Carchemish’s seal, an army token titled “An army of Hatti in Karkamish”, a destroyed Carchemish unit and a clash won by Hatti. No tents or change of hands. Two wall rings for a failed storm, one for a success. Both the arrow and Moves and battles say “Hatti's army in Kizzuwatna got within the walls of Karkamish” in either case. The SVG clash title adds “beating Carchemish”. The scene chooses the verb from prior walls and current owner, without consulting the storm result (`src/web/src/map/scene.ts:421–440`, `ways.ts:110–119`, `moments.ts:103–111`).
- **Turn 4 orders.** Both Movements notices put the army “inside” even on failure. Success correctly reports a storm to both, with an extra Walls stormed notice for Hatti. In Transfer both also hear “Hatti's men stand at its gates” in A province won or lost. That phrase comes from a force versus favour comparison, independent of wall position. Both seats now know Hatti holds the city.
- **Turn 4 frame in Transfer.** Both seals switch and the tooltip says “passed to Hatti from Carchemish”. Hatti sees walls 1. Carchemish has lost sight. Its seat now gives walls 2, with no current unit there. Its map dates the army as last seen and shows two rings. Its card says “as your court last saw them” despite the previous frame having shown one. The engine saves known walls before movement (`turn/resolve.ts:78–81`, `rules/known-land.ts:31–52`). Preserve the distinction between current and dated reports.
- **Siege control.** Turn 4 adds six tents and a siege moment to both maps, without another battle. Both Sieges notices at turn 5 orders say “1 of the 12 steps to a breach”. With no new orders the siege presses on to 2 steps. Both cards say “worn down 1 of 2”, then “2 of 2”. The city still stands. The denominator is the wall level in `src/web/src/components/ProvinceInfo.tsx:198–201`. A breach needs six steps per level here, and hunger or thirst can end a siege separately (`model/economy.ts:169`, `turn/sieges.ts:139–216,340–368`). Through turn 5 March has no siege, full obedience. Siege has 833/1,000.

## Suggested words for these cases

- **Field win, walls hold.** “Hatti won the battle in Karkamish province. Its army stands at the gates. Carchemish still holds the city.” Hatti can order **Besiege the city**. Say “begin” until a siege exists.
- **Storm.** “Hatti broke through the walls. Its men stand inside. Carchemish still holds Karkamish this season.” Explain the next reckoning in the province card in place of “takes it at once” (`ProvinceInfo.tsx:148–151`). Show enough precision to resolve a close call, or say “equal strength falls short” when exact.
- **Transfer.** “Karkamish now answers to Hatti. Hatti’s army broke through and Carchemish’s hold was weak.” If only the transfer and force are known, “Hatti has troops in the province” avoids guessing wall position.
- **Siege.** “Hatti besieges Karkamish. Carchemish holds the city. Two of twelve steps to a breach.” A step count gives no fixed surrender date.

Use each fact only where the seat knows it. A safe arrow shared by both storm outcomes here is “Hatti’s army entered Karkamish province from Kizzuwatna.”

## Repeat

With Node 24.22.3 and the locked dependencies, run these commands from the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.txt
```

The probe uses GameRunner, HumanSeat submissions, ScriptMind and TemplateNarrator. It checks matching serialized starts and shared turn 3 outcomes before the turn 4 forks. A separate TurnEngine resolves a copy at each Hatti order prompt from turn 3 to expose exact fights and assaults. Its city state is checked against the runner. It renders InboxPanel, ProvinceInfo and SeasonPanel (no closing ledger), checks the seat frames, SVG titles and playback data in memory, and substitutes an empty JPEG URL. No browser, hover interaction, worker, model games, product changes or suites. This tests the wording and state of these cases only.

---
_Generated by [Codex](https://openai.com/codex/)_
