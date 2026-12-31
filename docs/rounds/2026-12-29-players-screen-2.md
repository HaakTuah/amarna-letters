# Item 18b, part 2. The seal button that knows what waits

A ruler can now seal from any panel while orders are open. Next visits the new business one item at a time.
[The design note](../design/62-the-players-screen.md) describes the order of the list and what clears it.

## Readings taken

- A letter waiting can be a declaration from a province, a letter the king holds or is offered, or a letter
  addressed to the king directly. A king's own outgoing letter stays in the correspondence. A report about an
  audience already held belongs in the brief. During the audience the button returns to the same envoy.
- “Since the last seal” needs a memory of the ruler's own view. Opening positions, including free servants and
  border guards, establish that memory. A sighting must still be visible. A normal hold continues quietly.
  Sleep can outlast a finished order, so the list remembers the date of a finished move through the skipped seasons.
- The count records news. Reading a report or drafting an order leaves the count alone. The seal clears it.
  An empty set of orders is valid, and standing orders and waking conditions keep their existing meaning.
- Part one's three lines for a single fight now combine entry, retreat or destruction and the threat there.
  Tapping word opens the actual report even when the previous season's snapshot lacks it.
- The changed request first used version 98, distinct from versions 96 and 97. Version 99 fixed
  [joining troops](../design/47-whom-a-province-obeys.md) separately. Version 100 included both changes.
  Version 101 corrected [the words recorded for replies](../design/14-structured-press.md#clauses) separately.
  Version 102 combines those replies with version 100. Earlier saves do not migrate.
- The live design document was unavailable. Following [the index](../intent/INDEX.md), I used the copy on
  main at `a2a599fd` and checked again against main. The intent files and builder rules had no changes.

## Checks during the build

- The focused tests exercise actual orders, a move from Nippur to Ur during sleep, a wake three seasons later,
  continuation from the saved log, and the next seal. They compare the worker's list and audience to requests
  made with a stand-in, including names, dates and order. They also check a delayed or absent report, a
  standing answer, a continuing march, shared seats, history and remapped controls.
- In the first phone preview, at 320 × 568 only 35 pixels remained for orders. Leaving out the empty brief and
  reserving panel space below the map raised that to 141 pixels in the second preview. The quiet opening for
  Egypt, seed 76546, had reachable controls at least 44 pixels high at 12 sizes. The next audience could be
  reached from its button on a phone held sideways at 568 × 320. A long first battle line on desktop exposed
  the button's default single-line style, so brief lines now wrap.
- The seal alone changed no rule or script strategy. There is no new use-against-ignore comparison. No live model ran.

## Joining troops at the seal

A default Hold on the receiving army could cause the validator to refuse a later Join. Only the joining army
spends its order on the march. A saved Hold followed by Join can therefore give a different result. The replay
test checks the joined army and the full state on replay and continuation. Both refuse versions 96 to 101.

## Spoken answers

The same 60 shekels can mean either court pays. When an envoy offers 20 in yearly tribute, a counter to that
offer asks his king to send 60. A counter to a demand for tribute proposes to pay 60 instead. The reply
picker names both and includes protection and service in either direction. The test saves the first counter
and spoken acceptance of a plea for protection, then checks the reply and game state on replay and Continue.
Neither clause signs a tablet.

## Follow-up on the seal

- Babylonia's army trying to enter occupied Babylon from Nippur kept its road progress after the failed move.
  It now appears at the seal. An active mandate and a scheduled retry due this season stay quiet.
- On the road from Tuwanuwa to Mira, a Hittite army of 10,000 needs a second season. Its manual or fired
  standing move was spent even though the battle report recorded a hold. Next now leads to that army and
  explains how to keep the distance made. A later plan cannot move it this season. A mandate needs a commander.
- The same march begun on a schedule continues automatically unless overridden. An explicit Hold submitted
  for that unit overrides even this continuation and erases its progress. The test exercises both outcomes.
  The web draft submits Hold by default and has no control to create a schedule. A continued game keeps its
  original seats. The rules for composing and carrying out orders are unchanged.
- Hatti received word of an Egyptian envoy whom nobody understood, yet the seal counted nothing. The notice
  now dates one stop while the envoy still waits. Next opens the job offers, where the ruler might find an
  interpreter. In one test the visitor went home and in another a servant carried his words. Both cleared
  the stop. Only an actual audience can ask for an answer.
- The ruler keeps a delivered letter until sealing, even when a stand-in answers or the sleep digest has dropped
  it. The inbox and the model receive the earlier report once, with its delivery date.
- The brief and seal use the ruler's own names even when another court is reading the map. In a test where
  Egypt knew Hatti by its house, both the entry and the sighting named Bit-Suppiluliuma.

## Reading the controls

At a shared table a player read “0 waiting” as zero orders to send. “0 to review” stays at zero when the player
drafts orders. The quiet line names the seat whose orders will be sent. The current envoy now has “This audience”
in place of a position that could suggest how many more visitors will come. Next still returns to that envoy.

After a web build, `node src/web/first-game.mjs` checks the first game through the controls at both sizes.
It checks the quiet line for Egypt before and after two orders are drafted, the return to the same audience,
and the turn of Arwad before playing to the end.

After adding an envoy or a toll, players looked to the seal for confirmation. The draft now has its
[own count](../design/62-the-players-screen.md#part-2-the-seal-button-that-knows-what-waits) beside the news.
The tests compare the count with the orders to submit, including two equal sales and removal down to zero.
The screen check adds a toll, opens it from Inbox and removes it by keyboard before sealing.

On a 320 × 568 phone, the heading and toll left only the top of Remove visible. At 568 × 320 they hid
it completely. The jump now starts at the first order, with Remove beside its text. The heading still
names the group for a screen reader. The screen check tries both sizes before restoring the larger phone.

Hatti's envoy to Karkamish, sent to ask for 17 shekels, showed only the envoy and destination in the
queue. An order to carry 17 already showed the amount. Neither showed the greeting. Both drafts now
open in place before the seal. The queue reads what the ruler drafted after the request, so nothing
changes for another seat, the model or the save version.

The first five regression tests failed on the earlier screen and passed with the change. A scripted check in the first
game as Hatti (seed 76546) followed both drafts from Inbox at 390 × 844. At 568 × 320 the bottom of
Remove was clipped under the three-line status. Tighter spacing left the whole button in reach.
The same walk checked the jump and keyboard access to Remove at 320 × 568, 568 × 320, 390 × 844 and 1280 × 800.
A long mandate, a separate limit of 23, a proposed alliance and a remaining unit order were checked by touch
and keyboard on the larger upright phone.

In the opening, “0 to review” still looked like an empty queue beside a drafted toll. The count now names
new matters since the last seal. Season used to suggest stepping forward while +1 was disabled, even with
orders open. It now points to the open decision and suggests stepping only when available. “Return to
audience” takes the ruler back to the same visitor, leaving the answer open. Five focused tests failed
before the wording changed.

The opening now tells a human when to wait for the first decision. “1 answer due” counts this exchange.
Ending it leaves another envoy free to appear. On short phones the map card keeps its name and Close
in view while the facts scroll. The first-game check reaches the first and last lines as well as the links.

## Reading a failed move

In Hatti’s first game on a phone, an army sent from Nesa to Tuwanuwa bounced. The destination card
showed the troops there, and Next showed two days of road left. Only the Inbox explained that the
ruler could not dislodge the army already there. Both rows now open the same dated movement report.
The notice groups several moves, so the button names the report and leaves the explanation to its text.

Three regression tests failed on the earlier screen. The checks include two armies trying to exchange
places, the move into an empty Tuwanuwa, a distant army and the same report viewed from another season.

## 31 December 2026

At `1a62c632` the build still uses format 102. Since `a9ac046f` the simulation and script sources are
unchanged, including `src/engine/src`, `src/game/src/bots` and the requests in `src/llm/src`. The built worker
matched byte for byte. These screen changes leave rules and balance alone. The earlier changes to joining
troops and recording replies are part of 102.

**Reading the reports.** In `src/web/test/walls-held.test.ts`, Egypt lost its army at Hazzatu and kept
the city in that assault. Mitanni reached Isuwa with two supports and the walls held. In the coastal
case in `src/engine/test/map-and-seas.test.ts`, the siege of Gaza made no progress until Egypt’s fleet
held its waters. The [player’s guide](../design/61-the-rules-a-player-reads/02-walls-sieges-and-terrain.md)
now distinguishes starting a siege, holding and making progress.

**Two journeys to Hatti.** In two Free first games as Egypt, seed 635, the other kings and envoys followed
scripts and the narrator used templates. Both letters proposed alliance. Each had a separate alliance
clause on a tablet marked as sworn, with no gold, added authority or evidence. On the enlarged phone
panel the unfinished letter stopped the seal. After **Send this envoy**, the queue showed the terms.
There were no other new opening orders. Each of 17 visits ended on the first answer. Only Arwad’s peace
tablet was signed at Egypt’s court. On turn four, if still waiting, Egypt set a standing answer for an
inventory of at least one shekel with no tablet to seal.

- Pihhuniya returned on turn four with a copy sealed by Egypt and Hatti on turn two.
- Haamashshi returned on turn six reporting that nobody understood him. Egypt had no Hatti tablet.

Both were back and free under **Others you know of**, outside the envoy chooser. Language claims in the
chooser can differ from later reports. Travellers can [learn languages on the road](../design/30-languages.md).
The terms, audience summaries, reports, archive and turn-two history matched `e6dd2d1b`, where People
still showed travel.
An audience can be recorded before anyone understands the envoy. His past can then say “came home
with the answer”. An envoy never received has a separate entry. Check the dated Inbox report and both
seals on a copy. Neither proves a promise was kept.

**Screen checks at `1a62c632`.** The first 66 web files had 334 passes and one opt-in skip. Including
the four longer files checked separately brought that to 407 passes and one opt-in skip in 70 files.
The production build passed with a chunk size warning. At `e6dd2d1b`,
`src/web/first-game.mjs` passed on desktop and failed at the edge of the queued toll at 568 × 320.
Removing the exception to the queue’s scroll margin let the same check pass at `1a62c632` on desktop
and phone sizes in Chromium. It used only visible controls on the static copy without audio, with
media blocked. Egypt, seed 76546, exercised orders, the audience and Next. A separate game as Arwad,
seed 3, ended on the ninth seal. No physical phone was tested.

### First orders and audiences at `2eea02e9`

The Vite 8.3.8 production build passed with a large chunk warning. The save format remains 102.
The worker matched `a9ac046f` byte for byte. Engine, game, script and model sources were unchanged
since that point. A selection of 29 related web files passed all 155 tests.

In the Free first game as Egypt, seed 76546, at 360 × 740 on main (`a2a599fd`), scrolling Seal into
view left the panel at a scroll offset of 19,225 CSS pixels. At `2eea02e9`, Seal was in reach at the
opening, after ordering the army at Akhetaten to help Men-nefer hold and after switching back to Hold.
Offline Chromium checks covered 360 × 740, 768 × 1024 and 1280 × 800 with normal and reduced motion.
**Reply options** took the ruler
to **Your spoken answer** and **Envoy’s words** back to Ilimilku of Ugarit. Only **Answer** advanced
to Shum-Hadda of Kadesh. Reaching Answer still took scrolling on the small phone.

The unmodified `src/web/first-game.mjs` passed in Chromium on desktop and phone with sound and music
files absent and external requests blocked. It checked Egypt on the same seed and a separate Arwad
game on seed 3 that ended after nine seals. An earlier attempt left both ending pictures but no exit
status. The repeat kept the log and exited zero. These were scripted checks.

### Two tablets and the road home at `4b0573a4`

Six scripted Free games as Hatti (seed 1, script kings and characters, template narrator) reached
turn four in a 360 × 740 touch browser. On turn two Yashdata of Carchemish spoke of peace alone.
His tablet also promised that each ruler would return the other’s runaways. Hatti sealed either that
tablet or a separate offer of peace alone. **Your archive** showed both seals on the agreed copy.

On turn three the People notice reported 89 arrivals in Nesa from Karkamish. The return form listed
19 still loose. With either tablet the next reports depended on the order.

- A welcome settled about 2,400 across Nesa.
- A return sent 19 on the road. The reports neither trace the 89 nor establish safe arrival.
- With no People order, none of six current reports recorded either result.

The checks included removing and replacing an order, removing one without replacing it and selecting
Nesa without adding an order. A keyboard run at 1280 pixels covered the original tablet and a welcome. On a small
screen, reaching the buttons can take scrolling or enlarging the panel.

Six setup views at widths of 320, 360 and 1280 pixels checked the confirmation above **Begin the age**,
including a table with two human seats. No paid game began. The muted Free first game reached the
ending after nine seals at both desktop and phone sizes. The Vite 8.3.8 build passed with a main
chunk size warning. At this revision 236 focused tests passed in 47 web files. Checks on 34 other
web files were on earlier builds only. Save format 102 and the simulation were unchanged.

### Replay and script play

At `a9ac046f`, taking the latest completed result for each of 251 files across runs gave 2,074 passes,
one timeout and one opt-in memory probe skipped. Eight earlier timeouts passed in isolation, including
`canary`, `standing-for-every-seat`, `preset`, `save-version`, `sleep-reading` and `model-layer`.

In isolated runs of `src/game/test/runner.test.ts`, the full-press case “Script games finish and replay
exactly” exceeded the unchanged 600,000 ms limit on both `a9ac046f` (637,635 ms) and `a2a599fd`
(662,738 ms). The other six cases passed on both. A separate Node diagnostic replayed the five inputs
exactly. The Vitest timeout remains open.

With structured press, `scripts/sim.sh --games 50 --seed 1 --verify-replay` reported 50 successful
replays and 4,187 seasons at each of `a2a599fd` and `a9ac046f`. The latter log was complete but the
shell exit status was lost. Winners differed on 41 seeds. Successful joins rose from 186 to 297 and
city-state wins fell from 41 to 39. The comparison includes changes to Join and recorded replies.
In a separate check, the same terms in different words could change script trust through tone.
These runs isolate no single cause.

With `scripts/sim.sh --versus solo --games 1 --seed 1`, each run covered 48 games including the
baseline. Solo wins went from 8 to 7 in 47 and reported mean growth from 3.08 to 2.70.
One seed gives no basis for changing balance or script play.

## Still to check

- The full format 102 suite has yet to pass in one run. The remaining timeout occurred on both versions.
- Wider benchmarks, a complete comparison of pictures and independent review remain open.
  The Chromium checks included no physical device or live player trial.
- The changed request still needs a trial with an eligible free local model running in the browser.
  No such model ran and there were no paid calls.

The next screen part is orders on the thing. Absent land on the map, the long lists for Records and
the first game’s winners remain with their existing parts.
