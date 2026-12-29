# When “to hold” draws a path to an empty province

At `a2a599fd13834691bad610c4e36e6b69e41f92aa`, Hattusa supporting Nesa to hold is legal. Leaving “to hold” alone and returning to it after “into Samuha” yield identical submissions. The second draft throws in the map’s SVG selection code before a player need ever press Seal. A separate submission risk occurs when a player leaves a required choice untouched. Even with Move still displayed, the draft can send Hold without a refusal.

## Where the page can lose a draft

For an independent screen check, use an offline disposable human Hatti seat with the opening troops and default names. Leave the orders pending. Put a marker in Private notes and set a second troop’s order. In Troops, set the Hattusa army to Support, choose the army in Nesa and leave “to hold” as shown. Let the map draw. Change to “into Samuha”, let it draw, then return to “to hold” and wait for the next draw. Check for a page error and, if offered, use Back to the game. Check both the marker and second order. No sealing or season advance is needed. A separate control is Move, a valid destination, then “— where? —”. To avoid the empty arrow while drafting, change the order kind to Hold and reselect Support and Nesa, leaving “to hold” untouched.

The following caller trace is from source in `src/web/src`. The direct exception is reproduced below. A mounted screen, navigation and draft loss were **not observed** in this check.

1. `components/orders/TroopsSection.tsx:27–125` mutates the draft and calls `onChanged`. `pages/Play.tsx:245–258,282,604–606,829–835` bumps the render and sends draft arrows to GameMap when the Orders or Provinces tab has a draft.
2. `components/GameMap.tsx:108–131` mounts SvgMapRenderer and renders on updates. `map/svg-renderer.ts:412–493` schedules the selection step by animation frame. Another render may replace the pending steps. If reached, `map/ways.ts:69–72,207–213` skips equal endpoints only. An empty destination reaches `art.ts` → `features.ts:61` → map lookup. An empty origin fails in `WorldMap.canMove`. Direct result in both cases is “The given key '' was not present in the dictionary.”
3. The frame callback has no catch. `main.tsx:17–21` installs `ui/ErrorScreen.tsx:30–36,125–151`. An uncaught page error with an error object replaces App with CrashScreen, which says “nothing is lost” for a live game. Returning recreates the children. Play keeps its draft in a component ref (line 134) and initializes a fresh draft for a pending ask. This puts **unsealed edits** at risk even if the worker still holds the game.

## What could be sealed

Changing order kind resets both fields to null. The selectors display null as the empty option, but selecting that option writes an empty string. `ui/order-draft.ts:95–128` treats only null as missing for required fields. The table separates direct map and validator results. Validation in a throwing case assumes submission is reached.

| Troop selection | Required field untouched or kind reset | Chosen then cleared | Completed control |
| --- | --- | --- | --- |
| Move or forced march | Hold | Map throws. Move refused for missing province. | Move accepted, forced flag preserved when selected |
| Support | Hold until a troop is named | Clearing whom also resets destination. Map throws. Missing troop refused. | Support Nesa into Samuha accepted |
| Support Nesa to hold | Destination defaults to legal support of the hold | Returning destination to “to hold” still accepted but map throws | Untouched arrow ends at Nesa |
| Convoy at sea | Hold if either field is null, even if the other is filled or cleared | With the other filled, map throws. Missing army or coast refused. Both empty strings skip the equal-endpoint arrow and fail on army. | Kizzuwatna to Ugarit accepted by validator |
| Join troops (fold) | Hold | No arrow. Refused with “there is no province called ''”. | Hattusa into Nesa accepted |

Explicit Hold and the fallback both yield to a queued order naming the same unit. With Give troops to Egypt queued in `TreasurySection.tsx:450–467`, switching back to Hold or leaving Move untouched submits the gift alone for that unit. Clearing a valid Move instead gives a refused Move and an accepted gift. Keeping the valid Move accepts it first and refuses the gift. A second unit’s valid Move survives either empty state. These are validation results, without transfer or battle resolution.

`components/OrdersPanel.tsx:134–170` lists other orders and offers Remove, Seal and optionally sleep. The list does not preview fallback Holds. `pages/Play.tsx:360–373` checks pending ask and draft only. Seal and default Enter both call the awake path. `ui/keys.ts:170–190` excludes typing, including selects, and leaves buttons, links and summaries their native Enter. `session/client.ts:531–533` and `session/core.ts:624–631` transfer the submission by schema to a pending seat.

In `src/engine/src`, `turn/resolve.ts:80–93,469–486` composes orders, validates and reports refusals. `rules/validator-armies.ts:22–64,154–165` checks the fields. Only accepted orders reserve units (`rules/validator.ts:219–223,261–282`). In these nearby cases the refusal helper queued “Orders that could not be carried out” for the next turn. Distant news can travel later. An accepted Hold supplies no rejection explaining the discarded selection.

## Revoke has a different empty value

With Hatti granting Egypt both all-land passage and basing at Hattusa, `components/orders/CourtSection.tsx:165–178` labels each row by right, but Revoke sends grantee and province only and disables both buttons while one is queued. The removable preview explicitly says “revoke the passage and basing you granted Egypt”, adding “in Hattusa” for the named row. The rulebook specifies a province or none for all (`src/llm/src/rules-authority.ts:28`).

Both validate. The all-land row sends null and ends both grants. The basing row ends basing and cuts Hattusa from passage, preserving passage elsewhere. Hatti sees the change, Egypt still sees both rights before the news. The direct check also evaluates rights at the recorded hearing turn. See `rules/validator-people.ts:150–167`, `turn/authority.ts:169–199` and `rules/views.ts:181–195`. This is a scope distinction between the row and the queued order, with a visible preview.

## Reproduction boundary

Run `node --input-type=module < recovery/controls.txt` at the repository root with Node 24.22.3 and the locked workspace packages resolvable. This run resolved the engine to its workspace entry and React 19.3.1 from an existing matching lockfile. The inert text supplies only a URL for the unused relief image. It mirrors the selector patches and uses synthetic key targets. It calls the actual seat view, draft, selection, wire codec, preparation with no standing orders firing, validator, refusal and revocation methods. Four opening Hatti units in a minimal state. All assertions passed across 34 draft rows (seven expected exceptions), two second-unit checks and two revocation scopes. No browser, full game, season or test suite ran.
