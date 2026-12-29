# Finding an unsealed order

**The follow-up exposes Remove immediately at all six sizes.** The first queue build clipped the button at two sizes after a successful jump. On 320×568 the toll was legible, but only the top edge of its button was visible. On 568×320 the panel clipped the description and hid the button entirely. Tab and a short manual scroll both recovered a usable button.

## Reproduce locally

Use the checkout's locked Playwright and installed Chromium. Build each revision with `npm run build --workspace src/web`. Run the corresponding command from that checkout's root. Use a new picture directory each time. Use the candidate command for any later combined build as well.

The commands assume a copy of [the probe](probe.mjs.txt) beside the checkout directories. Its SHA-256 is `86a9872afbdf2cf5e6c2ed53c1e123a7f44d406537d7a1273fce7df85096e3fd`. Keep each working tree and its compiled assets together.

```sh
node --input-type=module - src/web/dist ../earlier before < ../probe.mjs.txt
node --input-type=module - src/web/dist ../candidate < ../probe.mjs.txt
node --input-type=module - src/web/dist ../followup < ../probe.mjs.txt
```

The probe uses a fresh muted Chromium profile, offline. Only local GETs for files within the supplied trusted build are fulfilled. WebSockets, service workers and media are blocked. No server is needed. The probe records visibility misses and returns a nonzero status after the other checks. A failed assertion or interaction stops the probe at that step.

Choose The first game, Free, Egypt, seed 76546, one human with script opponents. Enter 5 in Toll, press Add, then choose Inbox. Reflow the same decision across all six sizes. On the candidate click “Show 1 queued order”. Measure Remove before any attempt to click it. A pass requires at least 44×44 CSS px and nine hits at the centre and 3 px inside the edges. A full layout box alone can overstate the usable area.

## Results on 29 December 2026, UTC

### Earlier build

On `ec695e3295308b35f296c377f18bbac1a3e46985` from 15:56:30 to 15:58:09 the three usual controls passed at all sizes. Inbox had no draft shortcut. The document stayed within the viewport. The final probe in before mode reproduced this at 16:05:28–16:07:47 with exit status 0 and no unexpected requests or page errors.

### First queue build

On `de4afd3420d06890ae076d5329ef7d5a0452ac8f` the shortcut appeared beside the separate disabled “0 to review”. All 24 seal bar targets passed. The document stayed within the viewport. The list gained focus at `#orders-other` on all six jumps. The same button and seal bar stayed mounted. The first run began at 15:58:21. The two misses were captured at 15:59:42 and 15:59:48.

| Viewport | Panel height | Remove x, y, w, h | Direct hits | Wheel scroll | Tab scroll |
| --- | ---: | --- | ---: | ---: | ---: |
| 390×844 | 241 | 14, 620, 65, 44 | 9/9 | — | 0 |
| 320×568 | 102 | 14, 503, 65, 44 | 3/9 | 63 | 34 |
| 568×320 | 59 | 336, 297, 65, 44 | 0/9 | 84 | 84 |
| 844×390 | 138 | 492, 270, 65, 44 | 9/9 | — | 0 |
| 1064×716 | 506 | 719, 541, 65, 44 | 9/9 | — | 0 |
| 1280×800 | 590 | 872, 625, 65, 44 | 9/9 | — | 0 |

The repeat from 16:02:25 to 16:05:01 reproduced both misses at 16:03:28 and 16:03:33. A wheel movement aimed at centring Remove restored 9/9 hits in both cases. Repeating the jump restored each miss. Tab then focused Remove with 9/9 hits at all six sizes. At 568×320 the description had scrolled out by the time the button was centred. This run exited with status 1 for the two immediate misses, with no unexpected requests or page errors and 18 media requests refused.

Further checks at 390×844 passed.

- At 16:00:13 and 16:03:54 a same-tab repeat kept the list mounted and focused. Two identical tolls gave two entries. Tab and Enter removed one. Removing the other cleared the shortcut.
- At 16:03:57 the envoy counted only after Send this envoy and cleared on Remove.
- At 16:04:02 incomplete Support stayed out. Two armies supporting each other opened a unit row. A toll changed the count to “2 units · 1 other” and opened the other-orders list. Removing it restored the unit-only count.
- At 16:05:00 after sealing and answering audiences the draft was clear. Adding a new toll and visiting the queue preserved Next's first of three reports. Next focused Troops and advanced to a support report. Visiting the queue and removing the toll preserved that report.

### Follow-up

The unchanged probe on `b31ee6b0a5adf72db3e2a90092095b928bb39665` began at 16:08:03. At 16:10:35 and 16:10:47 the two short screens both showed the full toll text and its Remove button. The 65×44 button began at (241, 416) on 320×568 and (489, 210) on 568×320. The panel heights were unchanged. By 16:11:45 all 24 seal bar targets and all six first Remove buttons had passed. All six jumps focused the list. Tab then focused Remove with 9/9 hits and zero additional scroll in every case. No recovery movement was needed.

The repeat toll check passed at 16:11:53, the envoy at 16:11:56 and the unit and mixed checks at 16:12:02. With two tolls at 390×844 both descriptions and both Remove buttons were fully visible while the section heading sat partly above the panel. The six-size reach checks concern the first toll only. They do not promise that every row of a longer queue fits at once.

The same new-season and Next checks passed at 16:12:49. The follow-up exited with status 0, no unexpected requests or page errors and 18 blocked media requests.

## Limits and failed attempts

Node 24.22.3 and headless Chromium 158.0.8127.18 used mobile touch emulation even at laptop widths. Wheel and keyboard tests do not cover physical swipes, virtual keyboards, screen readers or a desktop pointer. Focus and DOM identity were sampled after rendering. Internal event counts and transient focus changes were not measured.

At 15:55:29 the sandbox refused Chromium startup. At 15:55:40–15:56:16 an early run rejected one local image and reached its 24 s wait limit. Later runs admitted JPEG and waited for the seal control. At 16:02:13 the first candidate probe timed out looking for an optional free-text message field. The repeat used Add clause. These attempts give no evidence of a game defect.

---
_Generated by [Codex](https://openai.com/codex/)_
