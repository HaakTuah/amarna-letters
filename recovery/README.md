# The envoy opens where the report stopped

**Yes, the previous reading position carries over.** In the enlarged phone panel, sealing Egypt’s orders at the bottom opened Season at six spies. Both the failed march from Waset and the loss of the army in Hazzatu were above view. Pressing +1 there opened the audience at the end of Ilimilku’s speech. The tribute and protection clauses were readable. His introduction, interpreter and greeting were gone from view.

**One swipe changes the next opening.** After the same Seal tap, swiping down to the top of Season before +1 restored both battle outcomes and opened the same audience at “An envoy of Ugarit before your throne”. Round 1 of 2 and the explanation that Ashur-nadin carries the words between them were visible. This isolates the effect of where the report was left.

Offline evidence for #1079 on `a2a599fd13834691bad610c4e36e6b69e41f92aa`. The first game, Free, Egypt awake. One new context per case. No reply to the envoy.

## Phone · 390 × 844 · seed 10103

Take the unanimous advice. Tap the Waset army then the Akhetaten marker. Enlarge the panel and pause. Tap the date to leave focus on the page. The first pair differs only in where the orders were scrolled before Enter. The second pair uses the visible Seal button and varies only the swipe on Season.

| Action | Orders before sealing | Season opened | Season at +1 | Audience opened | Season → Audience again |
| --- | ---: | ---: | ---: | ---: | ---: |
| Enter at top | 0 | 0 | 0 | 0 | 0 → 0 |
| Enter at bottom | 17434 | 392 | 392 | 392 | 392 → 392 |
| Tap Seal | 17434 | 392 | 392 | 392 | 392 → 392 |
| Tap Seal, swipe on Season | 17434 | 392 | 0 | 0 | 0 → 0 |

These are CSS pixels of `.panelbody.scrollTop`. Its maximum fell from 17434 to **392**, then rose to **662**. The new audience opened partway down, exactly where the shorter report had stopped. Its answer form was already visible. Neither reselecting Season nor returning to the pending audience recovered the introduction by itself.

Offsets of whole boxes from the panel’s upper edge, rounded to hundredths. The visible height after sealing was 677. Negative endpoints put the entire box above view.

| Box | Reading at 0 | Reading at 392 |
| --- | ---: | ---: |
| Season heading | 10.5 to 34.42 | −381.5 to −357.58 |
| Waset bounced | 255.2 to 302.45 | −136.8 to −89.55 |
| Army in Hazzatu destroyed | 349.7 to 389.7 | −42.3 to −2.3 |
| Round and envoy | 41.92 to 85.42 | −350.08 to −306.58 |
| Interpreter | 95.92 to 139.42 | −296.08 to −252.58 |
| Greeting | 149.92 to 233.67 | −242.08 to −158.33 |

## Desktop · 1280 × 800 · seed 514394

Take the treasury advice, click Akhetaten’s army twice to hold and seal at the bottom. Hazzatu marched to the Ways of Horus with support from Men-nefer. With auto-play left on and with Pause before Seal, the scroll sequence was **15235 → 136 → 136**. Season had only 136 pixels of travel. The recap was cut off but MOVE and SUPPORT were visible. The audience had 512 pixels of travel. The round and the interpreter Pirissi ended 72 and 18 pixels above view. The greeting’s box began 8 pixels above view and the salutation was readable.

Auto-play replaced Season without another input. Pausing then left the audience where it was. Pausing before Seal kept Season available until +1. The report and audience stayed at 136 on revisiting them in both runs. Different seeds and orders preclude attributing the difference between 392 and 136 to screen size.

## What the checks establish

- The same DOM node owned the scroll position in each run. The first sampled Season and audience already had the offsets above, with focus on BODY. Button activation could briefly focus Seal. Enter left focus on BODY. With reduced motion, tapping Seal on the phone again gave 392 and 392.
- The panel is a scrolling container in `src/web/src/styles/app.css:328`. In `src/web/src/pages/Play.tsx:245–269,744–752,810–839`, the pending request selects a tab and can replace the keyed form inside it. The observed sequence fits an offset retained up to the new scroll limit. The probe identifies requests by the pending tab, visible season, envoy, round and panel text. It does not inspect engine IDs.
- When testing a change, check that a fresh report opens at its date and a new audience introduces its speaker. Track a reader’s chosen place separately when consulting an existing report and returning to the same audience. Pausing alone left the introductions above view.

## Reproduce offline

Use the [probe](probe.txt) with the trusted matching production distribution, locked Playwright workspace and an empty local capture directory outside the repository. From the repository root, set `captures` to that directory. The arguments are the build, workspace, capture directory and cases.

```sh
node --input-type=module - src/web/dist . "${captures:?}" top bottom seal recover seal-reduce desk-auto desk-pause < recovery/probe.txt
node --input-type=module - src/web/dist . "${captures:?}" film < recovery/probe.txt
```

Node 24.22.3, Playwright 1.65.0, Chromium 158.0.8127.18 headless, scale 1. The mobile context emulates touch. The probe uses the native seat selector, game controls and Playwright scrolling to bring the orders heading or Seal into view. It blocks external requests, sockets, service workers, downloads and media, and mutes the browser. No observed external requests, sockets, page errors or dialogs.

The probe compares the panel node at each animation callback, records changes and marks later checks. A callback samples layout before paint. Intermediate renders could go unsampled. Unrecorded paused report checks wait for an enabled +1 and another 700 ms, audience checks another 800 ms after the heading appears. In auto-play, compare the initial report to its later revisit. These intervals are scripted observation points. There was no human timing study, physical device, product edit or suite run.

The worker received one awake Egypt submission per case. For each seed all three SHA-256 digests matched across cases. The probe prints them in full. These prefixes identify `JSON.stringify({orders,stayAwake})` in receipt order and the UTF-8 `innerText` of each panel, including text outside the visible area.

| Seed | Submission | Season | Audience |
| --- | --- | --- | --- |
| 10103 | ee352b12bca2082d | e754294412b223ef | 39fbec23e742fa47 |
| 514394 | 0ef284671340a755 | 1b2aa49b9d39f32c | 725f5f81a3ff8cad |

Examples of first and later callback counts from the start of observation, with unchanged geometry within each pair. For the phone Seal tap, Season 68 and 94, audience 116 and 145. For desktop auto, Season 79 and 402 on revisit, audience 227 and 293. Counts vary with load.

## Separate local recording

The `film` case repeats the phone Seal tap, leaves Season at 392, taps +1 and swipes down in the audience. It holds the report and audience for observation. For this recording only, a stream copy from the 15.36 s keyframe of the 29.04 s original yielded 13.68 s at 390 × 844. Verified one VP9 stream at 25 fps, no audio and all 342 packet hashes identical to the original from packet 384 onward, counting from zero. Sample positions in that clip follow.

| Seconds | In view |
| ---: | --- |
| 0.00 | Map and unanimous advice |
| 2.72 | Seal at the end of orders |
| 5.20 | Season at the spies |
| 8.56 | Audience at the clauses |
| 10.88 | Swipe restoring the speech |
| 13.32 | Round, interpreter and greeting |

Media and raw observations stayed outside Git.

_Generated by [Codex](https://openai.com/codex/)_
