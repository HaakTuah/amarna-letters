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

Both were back and free under **Others you know of**, outside the envoy chooser. Language claims in
the chooser can differ from what the court learns later. The terms, audience summaries, reports and
archive results matched `e6dd2d1b`, where People still showed travel. The separate turn-two history check
also matched. A servant’s past can say “came home with the answer” even when nobody understood him.
The journey records arrival before understanding. Check the dated Inbox report and both seals on a copy.
Neither proves a promise was kept.

**Screen checks.** The web checks counted 334 passes and one opt-in skip across 66 files. Four longer
files were separate. The production build passed with a chunk size warning. At `e6dd2d1b`,
`src/web/first-game.mjs` passed on desktop and failed at the edge of the queued toll at 568 × 320.
Removing the exception to the queue’s scroll margin let the same check pass at `1a62c632` on desktop
and phone sizes in Chromium. It used only visible controls on the static copy without audio, with
media blocked. Egypt, seed 76546, exercised orders, the audience and Next. A separate game as Arwad,
seed 3, ended on the ninth seal. No physical phone was tested.

## Still to check

- The full format 102 suite has yet to pass. At `a9ac046f`, `canary`, `standing-for-every-seat`, `preset`,
  `save-version`, `sleep-reading` and `model-layer` timed out at unchanged limits. These timeouts alone
  establish no cause. Other files remain to be checked.
- The 50-game replay run, benchmarks and comparison of before and after pictures remain open.
- The free local model trial of the changed request remains open. No live model ran in these checks.

The next screen part is orders on the thing. Absent land on the map, the long lists for Records and
the first game’s winners remain with their existing parts.
