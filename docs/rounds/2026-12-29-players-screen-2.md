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

## Still to check

Collect the full suite, benchmarks, the screen-only game and before and after pictures for the reviewed build.
The free local model trial of the changed request remains open. The next screen part is orders on the thing.
Absent land on the map, the long lists for Records and the first game's winners remain with their existing parts.
