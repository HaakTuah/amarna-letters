# A new audience round can open below the tablet

Playability evidence for #1079, 29 December 2026. Tested main `a2a599fd13834691bad610c4e36e6b69e41f92aa` in a disposable offline Chromium profile. No product files changed.

**At 390 × 844, the second round with Carchemish opened on “Your answer” with “Seal the tablet” in view. The entire proposal was already above the panel.** The distinction matters. Yashdata spoke and recited peace. The tablet Carchemish had sealed also called for both sides to return fugitives. In this round, Yashdata said he had sealed Hatti’s separate proposal. His response was above view too. The original checkbox was still empty.

## Steps

1. Choose **The first game**, **Free**, Hatti and seed 1 under **Customize the table**. Begin, take the chief of the bodyguard’s orders and seal the season.
2. On turn 2 read Carchemish’s greeting, words, recited clauses and original tablet. In the second editor, for **a tablet of your own**, add peace, alliance, reciprocal return of runaways, toll-free trade, non-aggression and protection, in order. Leave the original tablet unchecked. Clear **End the audience after this**.
3. As a redraw control, type 7 in **Send gold back**, open and close **Legend**, then restore the amount to zero. Scroll the panel to the bottom and tap **Answer**.
4. Inspect the new round before scrolling. Scroll back up to recover the message and tablet. Put the same six clauses in the answer editor and answer again from the bottom. Inspect Arwad’s arrival before scrolling. Read the offer, then answer without changes. The orders panel returns.

## What opened

Vertical positions in CSS pixels, measured before any action on each new prompt, relative to the top of the scrollable panel. Negative values are above it. The proposal column measures the text block under **A tablet for you to seal**, separate from the greeting.

| Width | Envoy and round | Scroll | Heading | Speech | Recitation | Proposal | Seal checkbox |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 390 | Carchemish 1 | 214 | −203…−180 | 168…233 | 285…350 | 409…536 | 986…1006 |
| 390 | Carchemish 2 | 819 | −808…−785 | −437…−372 | −320…−255 | −142…−15 | 198…217 |
| 390 | Arwad 1 | 657 | −646…−623 | −362…−232 | −180…−50 | 9…71 | 521…541 |
| 1280 | Carchemish 1 | 0 | 11…34 | 338…403 | 455…499 | 558…663 | 1088…1101 |
| 1280 | Carchemish 2 | 369 | −358…−335 | −31…34 | 86…130 | 243…348 | 549…562 |
| 1280 | Arwad 1 | 254 | −243…−220 | 19…149 | 201…310 | 369…431 | 856…869 |

The panel was 351 px high in portrait and 718 px on the 1280 × 800 control. At 390, the original tablet was farther **down** on first arrival but already **above** view in round two. The next visitor, Ahutabu of Arwad, brought his own terms. His tablet was visible. His oral offer and recitation were above the top. Scrolling up recovered the heading and every term. No action was blocked, and no original tablet was sealed by these inputs.

A shorter control without either set of six clauses also lost the speech in Carchemish’s second round at 390. At scroll 459, the tablet remained visible at 218…345. At 1280 the shorter path opened at 0, 9 and 9, with all three headings and terms visible. The longer path changes the story as well as the length of the form. Empty replies produced thanks in round two. Offering Hatti’s own tablet produced a statement about sealing it. Compare like submissions when testing a change.

## Checks and interpretation

- The script reacts to rendered controls, wheels inside the panel and taps or clicks **Answer** at its visible coordinates. It waits for the previous answer button to detach and samples the next prompt after two animation frames. The three taps in portrait were trusted events at offsets 1715, 1497 and 1333. The new offsets differed from the old ones. Focus returned to the document body. The worker reported busy with a pending human prompt, and accepted all three answers.
- On the same first prompt, opening **Legend** moved focus from the number field to a button. The prompt, 7 shekels, continuation choice and portrait scroll position of 1636 survived. Only zero was sent. Free used structured clauses, so this checks typed numeric input.
- In `src/web/src/pages/Play.tsx:259–266,750–752,812–825`, a new audience ID or round selects the tab and keys the form. The surrounding scrollable `.panelbody` survives. See `src/web/src/styles/app.css:328` and `src/web/src/components/AudiencePanel.tsx:45–103,140–162`. The measured behavior is consistent with the container retaining a nonzero scroll position as its content changes.
- The in-memory trial resets that panel to the top once when a heading mounts with a new audience ID or round. It changes no text, focus or game inputs. A candidate product test should check the heading is readable on each new prompt and that ordinary redraws preserve the player’s scroll and draft. Avoid a global reset on redraw. At the top of a short panel, the player still needs to scroll down to read the full offer.

## Repeat offline

Use native Node 24.22.3, locked dependencies and the matching Playwright browser. Run from the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
npm run build --workspace src/web
node --input-type=module < recovery/audience.mjs.txt
```

This uses headless Chromium 158.0.8127.18 with simulated touch at 390 and mouse at 1280. A wheel provided deliberate scrolling at both widths. The script serves local build files by interception and blocks external requests, WebSockets and service workers. These are scripted viewport checks. They establish neither real-device behavior nor timing. No paid models or external services were used in play.

**Result.** Main missed three headings out of three at 390 and two out of three at 1280. On desktop the second speech was partly above view, while both follow-on tablets were visible. The 390 trial missed none. Every heading was at 11…34 and every panel opened at zero. All three runs matched byte for byte on pending audience views, panel text and outgoing orders and replies. The rerender and recovery checks passed. There were zero outside requests and zero page or routing faults.

The probe signals 1 for a heading missed on the base, 0 for all headings readable and 2 for an incomplete or inconsistent comparison. Exact pixel values can vary with the browser and fonts. The script checks heading visibility independently of the exact offset.

---
_Generated by [Codex](https://openai.com/codex/)_
