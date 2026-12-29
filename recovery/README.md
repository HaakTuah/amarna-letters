# Enter from Inbox with a pending Hatti draft

On `a2a599fd13834691bad610c4e36e6b69e41f92aa`, **one Enter with page focus in Inbox sent the same seven orders as clicking Seal**. The next screen was an audience on turn 2. A player waiting there has already sent turn 1. Enter with focus still on the Your orders button instead took the player back to the editable turn 1 draft.

## Reproduce from the screen

1. In a fresh desktop session choose The first game, Free and Hatti. Under Customize the table set seed 1. Keep sleeping seats enabled and the default names. Begin the age.
2. In Troops, give Army Hattusa the order Support, Hatti A Nesa. Leave “to hold” untouched. Leave all other units holding. In Private notes type `Cedar gate 731`.
3. Click the date in the header so focus leaves the text area. Press F6. Check for Inbox underlined, Hatti's court and The state of the realm. Press Enter once.

Before Enter the header read “Orders being given”, the Your orders tab was highlighted in orange, and the brief said “Nothing new concerns you this season.” No order preview, Seal control or Enter warning was visible on Inbox. The Orders button for sealing has the tooltip “Seal the orders for this season (Enter)”. The Keys page describes the shortcut as available when it is your turn.

There was no confirmation step. The date advanced to the second season of 1346 BCE, the timeline showed “after season 1”, and Audience! replaced Your orders. “An envoy of Carchemish before your throne” showed round 1 of 2. A repeated keydown there followed by release and a fresh Enter left the same audience and the same single order message. No answer was clicked. This checks repetition at the audience, not rapid separate presses while the first season is resolving.

## Matched controls

| Action with the same draft | Result |
| --- | --- |
| Enter while typing Private notes | Inserted a newline. Restored the marker for the next control. |
| Click Your orders, press F6, then Enter | Inbox was active with a focus outline around Your orders. Enter reopened Your orders. |
| On Inbox, click Earlier seasons, then Enter | Checkbox retained focus. Inbox stayed open. |
| Remap Seal to Q on Keys before starting. On Inbox with page focus press Enter | Inbox stayed open. Returning to Your orders showed the same draft. |
| Enter with page focus on Orders, click Seal, or use Q after returning to Inbox with Seal remapped | Each sent one matching order set with `stayAwake=true` and reached the same audience as Enter from Inbox. |
| Click Seal and sleep | One matching order set with `stayAwake=false`. The turn 2 screen briefly reported “Hatti sleeps” with “Wake now” before the audience appeared. |

In the focus controls the worker received zero orders messages before the deliberate Orders submission. On return the season, three troop selectors and marker matched. In each of the five submitting cases the worker received the exact marker, six Holds and `{"type":"support","unit":"hattusa","supported":"nesa"}`. SHA-256 of the parsed orders array re-encoded by `JSON.stringify` was `dc9dc68ca0a3511d012ccaa9b2612df44c10703f76ff1d784ba663700f8b9ddd` in every case. This measures receipt and the visible season transition. It does not judge combat resolution.

## Why focus matters

- `src/web/src/ui/keys.ts` maps Enter to endSeason and F6 to winInbox. Lines 170–205 exclude typing, native button activation and repeated endSeason keydowns.
- `src/web/src/pages/Play.tsx:245–269,360–394` keeps the draft for the pending seat and turn. F6 changes tabs. The seal handler checks the pending ask and draft, with no current-tab check. The keyboard calls `seal(false)` just like the awake button in `components/OrdersPanel.tsx`.
- `src/web/src/session/client.ts:531–533` serializes the submission. `session/core.ts:624–631` clears the pending order ask and resolves it. The new audience is a separate ask. See also `docs/design/54-keys.md` for the shortcut's intent.

## Offline proof

From the root, with the matching trusted build and locked Playwright already present, run `node --input-type=module - src/web/dist . < recovery/hotkey.txt`. The two arguments are the distribution and the workspace resolving Playwright. Optionally append an existing empty scratch directory as the third argument before the redirection to capture screens. The probe pins the index digest. It only reads build assets, uses disposable contexts and observes incoming synthetic Hatti orders at the worker. It reads no saved games.

Node 24.22.3, Playwright 1.65.0, Chromium 158.0.8127.18 headless, 1064 × 716. Five fresh contexts. External requests, sockets, service workers and audio blocked. Zero observed external requests, WebSockets, page errors or browser dialogs. Screens stayed local. No product change or suite run.
