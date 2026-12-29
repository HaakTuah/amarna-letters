# What Hatti can tell about a landing at Arwada

Hatti reads “Ugarit's fleet in Ugarit waters carried the army from Ugarit to Arwada.”
That sentence arrives even when the army never leaves Ugarit. Hatti cannot check it against
an army report. Its entire “Movements last season” notice and list of map moves are identical
in the failed and successful crossings. Byblos (Gubla) has the same problem at the other end.

## Turn 1, seed 76291

North is Ugarit's fleet in `ugaritwaters`. South is Arwada's fleet in `sumurwaters`.
Each assigned fleet names Ugarit → Arwada. The first three rows order that army move.
All submitted orders pass validation. Arwada (`Arwad`) retains the city throughout.

| Fleet orders | Army after resolution | Ugarit and Arwada, each | Hatti | Byblos |
|---|---|---|---|---|
| North only | Ugarit | Failed move, north “carried” | North “carried” | South stayed |
| South only | Ugarit | Failed move, south “carried” | North stayed | South “carried” |
| Both | Arwada | Crossed, walls held, both “carried” | North “carried” | South “carried” |
| Both, army holds | Ugarit | Both “in vain” | North “in vain” | South “in vain” |

Among those four places, Ugarit sees its origin and both seas before movement. Arwada
sees its destination and both seas. In either partial case Ugarit also reads “no convoy
carried it across the sea” and “it stays in Ugarit.” Arwada gets the foreign army's
“did not reach” without that reason or a current view of the army at home.

**The army lands, the storm fails and Arwada keeps control.** With both fleets,
the army is in province `arwad`, walls remain at level 2 and Ugarit has no breach.
[Ownership](../../src/engine/src/turn/resolve.ts#L344) and [force](../../src/engine/src/turn/unrest.ts#L220)
treat these troops as standing at the gates. The [notices](../../src/engine/src/turn/sieges.ts#L375)
claim otherwise.

- Ugarit reads “your army stands inside and takes nothing” and gets advice to besiege.
- Arwada sees “Ugarit's army in Ugarit crossed by sea to Arwada.” Its own walls
  notice says “Ugarit's army got within the walls but did not storm them”, gives the
  strengths, then says “it stands inside, and Arwada stays yours unless a siege wears it down.”
- Niya's foreign army line says “it stands within the walls of Arwada and does not
  take it.” Neither Hatti nor Byblos gets this line or the storm result in that notice.

Hatti sees north alone and Byblos south alone. Neither receives the army move in prose,
structured outcomes or map moves, or sees the army in the next unit list. This compares
specific channels, without claiming that no other news can ever reach them.

## Where the accounts diverge

- [Order validation](../../src/engine/src/rules/validator-armies.ts#L51) allows an unseen
  origin. Even a south order naming empty `sinai` passes. [Matching](../../src/engine/src/rules/adjudicator.ts#L251)
  requires a fleet at sea and an actual army move by sea between the named places. A
  mismatch resolves as a hold with “in vain”, a reason for the fleet owner alone and no
  convoy map line. The [existing different-destination test](../../src/engine/test/battle-reason.test.ts#L94)
  protects that distinction. A partial route still matches.
- [Fleet success](../../src/engine/src/rules/adjudicator.ts#L370) checks whether a move
  displaced that fleet. The army separately needs a surviving connected path and must
  win entry. [The fleet sentence](../../src/engine/src/rules/adjudicator.ts#L565) uses
  only the fleet result. Add Tyre's disconnected fleet to both orders and Tyre also
  reads “carried”, even though it borders neither sea nor endpoint.
- [Movement news](../../src/engine/src/turn/movement-news.ts#L30) uses pre-move sight.
  A foreign convoy's prose line has no target, so its sea matters. The structured
  outcome retains the army origin as `target` and destination as `to`. Seeing the origin
  alone therefore suffices for the structured convoy. Niya sees Ugarit alone and reads
  the army line without fleet prose, yet sees both fleets' assignments on the map when
  both convoy. This visibility difference warrants a separate check against the
  [battle report rule](../../docs/design/01-rules-as-implemented.md#L5).
- [Frames](../../src/web/src/session/frames.ts#L317) carry those outcomes by viewer.
  [Scene text](../../src/web/src/map/scene.ts#L457) says “convoyed” regardless of fleet
  success. [Moves and battles](../../src/web/src/components/SeasonPanel.tsx#L108) and
  [the dotted path's title](../../src/web/src/map/ways.ts#L102) use that text. The north
  path runs through south to Arwada even when south holds. It follows geography.
- **Attack control.** With both assignments, Byblos orders its fleet into south. Its
  ordinary 250-man attack fails and the army lands. Change only that fleet to 2,000 men
  before turn 1 and repeat. Byblos takes south. North still says “carried”, south says
  “but could not”, the army stays home and both map lines say “convoyed”.

## Readings taken and proposed check

Describe the fleet's own action in both surfaces, e.g. “stood ready to carry the army
from Ugarit to Arwada” on success and “was to carry … but could not” on failure. Keep
the existing void distinction. Let the visible army line establish arrival or failure,
and the walls report establish possession. Preserve the fleet result, recipients,
courier timing and movement rules. Changing a hidden army result must never change the
limited observer's fleet wording. A check of army success alone would also credit Tyre.

Repeat the table after a wording change. Require identical neutral fleet accounts for
each observer's paired cases, the explicit failed move or landing for those seeing it,
unchanged city ownership, no claim of transport by Tyre and a failed assignment on
south's map line in the controlled break. Keep the unmatched reason private.

## Reproduction

From revision `a2a599fd13834691bad610c4e36e6b69e41f92aa` with this directory and locked
dependencies, run under Node 24.22.3 from the repository root.

```sh
node --experimental-transform-types recovery/20261229-convoys/probe.mjs
```

[Probe](probe.mjs) asserts the observed wording, including the defect. Eight fresh
`firstGameConfig()` games each run `beginTurn()` and `resolve()` once, with other orders
empty. It checks `Views.for`, `frameFrom`, `buildScene` and `unitWay` in memory.
SVG and panel use were traced in source only. No browser, models, full suite or product
changes. No helpers.

— Codex
