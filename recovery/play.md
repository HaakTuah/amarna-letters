# A first game as Egypt, 29 December 2026

**Free started on both builds.** Main still asked for a key after I chose Free. The candidate cleared the warning. In play I secured peace with Arwad. Hatti’s answer remained uncertain.

## Reproduce the warning

In a fresh profile choose **The first game**, **Play as Egypt (strong)** and seed **8** under **Customize the table**. Close that section, choose **Standard**, focus **Begin the age** and press Enter with the key empty. Choose **Free**. Scroll to show its card and Begin together.

| Main | #1110 with wrapping |
| --- | --- |
| [![Free says no key needed but a warning below asks for one](free-main.png)](free-main.png) | [![Free selected and the warning has gone](free-1110.png)](free-1110.png) |

I repeated this scripted sequence at 1280 × 800 (dark, reduced motion, pictured) and 390 × 844 (light, normal motion). On both, main kept focus on Begin after Enter and the warning after Free. The candidate focused the empty field and cleared the warning on Free. On the phone the gap from field to warning fell from 409 to 8 CSS pixels. Pressing Begin on Free reached turn 1 orders in all four combinations.

For wrapping alone, **Add a provider** in the expanded table. At 280 × 780 in dark mode with reduced motion the local address moved under its label and became fully readable. Input width rose from 149 to 210 CSS pixels. Help overflow fell from 35 pixels to zero. Neither version overflowed that help box at widths 320, 360, 390, 600 and 768.

## Decisions from live cues

I played a separate candidate session at phone size using the same Free start. I read screenshots and rendered words, including controls below the fold.

- **Turn 1.** Selecting Nakhtmin under Envoys revealed the letter controls. I sent Hatti peace clauses in both letter and tablet, with seal, credentials and a “peace only” mandate. I checked the queued order, then sealed the season.
- **Turn 2.** I accepted Ugarit’s and Tunip’s tribute for protection. The acceptance menu defaulted to peace. I needed the preview to interpret `askHelp`. I scripted default replies for subsequent routine tribute visits. Arwad’s envoy Puzru independently offered peace. His words matched the tablet already sealed by Arwad. I replied with peace, checked **Seal the tablet** and answered. The archive showed both seals dated turn 2. The next season confirmed the agreement.
- **Turn 3.** I left Edom’s tablet unsigned because its spoken peace omitted the duty to return fugitives. At orders, **New game → Return to the current game** restored my place. Closing the tab and choosing **Continue** in a new tab repeated that audience. I answered again. The Arwad treaty, Dark theme and disabled Music and Sound switches survived.
- **Turns 4–7.** I sealed ordinary orders through turn 6. Its brief announced Nakhtmin’s return. Even with **Earlier seasons** checked I found no report in Inbox then. At turn 7 that option revealed his turn 6 report. It said “his answer will come in its time”. People said he “came home with the answer”. **Check when Inbox exposes the report and whether People can distinguish returning from securing consent.**

## Separate scripted checks

A disposable marker in Standard survived **How it works → New game** and **Free → Standard** on the candidate. Free hid it. Manual clearing and reload each removed it. Neither Web Storage area contained it at sampled points. Reloading with a synthetic legacy session entry restored it on main and discarded it on the candidate. Changing a provider’s address, ID or endpoint cleared its field. Keyboard removal focused Add a provider. A new row started blank.

## Inputs and limits

Main `a2a599fd13834691bad610c4e36e6b69e41f92aa`. Taking only `src/web/src/styles/panels.css` from [the wrapping change](https://github.com/HaakTuah/amarna-letters/commit/24f9f42147ee6e0962727edcca11bc8d03b48141) over [the integration](https://github.com/HaakTuah/amarna-letters/commit/5619eb9521b3ab35320e0119522d8343ea639469) gave verified tree `5d0de8612833c7730e533aa58692ae61b15010c8`.

Offline production builds, Node 24.22.3, Playwright 1.65.0 and headless Chromium 158.0.8127.18. Loopback only, service workers blocked. I corrected a local asset path before the walks and restarted the failure count. No off-origin attempts or page errors observed. The request failure count was zero after all four Free starts and two at the end. The intervening checks included setup, later play and reopening pages. Only the count was recorded, so the affected requests and cause are unknown. Repeated Answer inputs saw the same audience during the last turn 2 transition.

Targeted #1110 and #1079 evidence only. No real keys, service calls, billing, audio judgment, physical phone, complete game or speed test. No test suite ran on this recovery branch. All review and release checks remain separate, including the earlier replay timeout.

From this commit’s `recovery/` directory run `sha256sum --check --strict SHA256SUMS` to verify the report and both screenshots.

---
_Generated by [Codex](https://openai.com/codex/)_
