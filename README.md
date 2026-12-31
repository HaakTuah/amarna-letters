# Amarna Letters

A strategy game with no diplomacy rules, set among the seven Great Kings of the Late Bronze Age
(c. 1360–1330 BCE) and the city-states between them. The rules cover movement, combat, production and payment.
Every treaty, alliance and betrayal is invented by the players. Kings never speak to each other
directly: every word travels with an envoy who has motives of his own.

The game is a prototype, built to test one hypothesis: if communication is delayed, mediated by people with their own
motives, and impossible to verify fully, then norms of trust, reputation and enforcement emerge
on their own.

**Play it in your browser:** <https://haaktuah.github.io/amarna-letters/>

![The message trail: what Alashiya's king wrote, beside what his envoy said abroad and reported home](docs/archive/rounds/2026-10-19-visual-overhaul/desktop-dark-trail.jpg)

*The message trail. Every message exists in three versions: what the king wrote, what the envoy
said at the foreign court, and what the envoy reported home. The gaps between them are the game.*

## How to start

Choose **The first game**. Under **Your seat**, change **Watch the kings** (the spectator default)
to **Play as Egypt** or another court. Then pick **Free**. Scripts play the other kings and the envoys.

Just above **Begin the age**, check your court, **The first game** and **Free · no key**.
The nearest price may belong to another preset. Tap **Begin the age** when the summary looks right.

Your first decision opens by itself. At the top of **Your orders**, find your court and your aim.
As Egypt, you can **Seal** straight away to send **Hold** to your troops and end your turn.
Or try **Order troops**, choose **Move** beside an army and pick a destination. Check the queued
order before you seal. To cancel that move, choose **Hold** for the army.

On an upright phone, tap **Enlarge the panel** for more room and **Show the map** to return.
Open **Accounts and travel times** for the figures. In later seasons they appear above the council.

The first game is meant for an evening, with Egypt, Hatti, Mitanni and the cities and chiefs between them.
**The full game** adds Babylonia, Assyria, Arzawa, Alashiya and the rest of the map over a few evenings.
Both use the same rules. Games save in your browser.
For optional model seats, use a dedicated key with a spending limit. See
[Playing with Claude](docs/design/61-the-rules-a-player-reads/07-playing-with-claude.md).

## How a season goes

Three seasons make a year. You see what your court knows. Letters, reports and rumours can be late, shaded or false.

1. **The land and its upkeep.** Harvests are reaped and taxed, mines and markets bring in gold, people eat, and your
   troops are paid and fed as your standing orders say.
2. **Arrivals.** Envoys, gold, spy reports and rumours that were on the road arrive.
3. **Audiences.** Foreign envoys deliver their message in their own words. The host answers, and may bribe the envoy,
   seal his tablet, detain him or send gold back.
4. **Orders.** Every king gives secret, simultaneous orders.
5. **Resolution.** Movement and battles, then sieges, then the rest of the orders, and any disaster.
6. **Reports.** Look for news next season. Word from far away may take longer.

At an audience, compare what the envoy promises with what your weighers found. Use **Envoy’s words**
to return to the visitor and **Reply options** to reach **Your spoken answer**. If the envoy brings
a proposal, **Tablet and reply** takes you to its terms first. These jumps leave your answer open.

To speak, choose a reply and tap **Add clause** to include it. Agreeing aloud seals nothing. You can
check the box to seal the whole incoming tablet. If **A tablet of your own** appears, you can offer
separate terms there. The envoy may decline. Check **Full wording** if shown, then scroll to **Answer**
to submit. Even after you seal a promise to pay, you decide whether to send the gold.

Once orders open, tap a line of the season brief to see what happened and where. **Next** (N) visits
new matters since your last seal. Reading the news leaves the count alone.
If an army was stopped or reached a city, follow **Read last season’s movement report** when offered.
The dated **Inbox** report explains the fight. An army can get inside the walls and still leave the city
in its ruler’s hands.

To write, choose an envoy and a court under **Envoys**. Use **Add clause** for the letter and again for
any terms you want on a tablet. **Send this envoy** queues the order. Tap the queued count to read it
or **Remove** it before you seal. A letter still on the form stays out of the queue.

You can **Seal** (Enter) from any panel with orders open, even with no new orders. On a long march,
repeat the move to keep your progress. Where available, **Seal and sleep** lets standing orders run
until something wakes you or you choose **Wake now**.

Kings and characters share one scoreboard. The highest score wins. As a ruler, your score depends
chiefly on how much your realm grows compared with realms that started in a similar position.
Even a small city can win. The end grows likelier every year. Nobody knows which season will be the last.

## The rules in full

The game's **Rulebook** tab holds the rules in full: the text a king played by a model reads. For a player, the same
ground is in [`docs/design/61-the-rules-a-player-reads/`](docs/design/61-the-rules-a-player-reads/):

- [What a king can do](docs/design/61-the-rules-a-player-reads/01-what-a-king-can-do.md): armies, land and gold,
  envoys, tablets, spies, command at a distance, the people.
- [Walls, sieges and terrain](docs/design/61-the-rules-a-player-reads/02-walls-sieges-and-terrain.md).
- [Winning and the end of the game](docs/design/61-the-rules-a-player-reads/03-winning-and-the-end.md).
- [The seven Great Kings](docs/design/61-the-rules-a-player-reads/04-the-seven-great-kings.md),
  [the courts](docs/design/61-the-rules-a-player-reads/05-the-courts.md) and
  [envoys and other servants](docs/design/61-the-rules-a-player-reads/06-envoys-and-other-servants.md).
- [Playing with Claude](docs/design/61-the-rules-a-player-reads/07-playing-with-claude.md): presets, costs, sleeping
  seats, a first live game.
- [Watching a game](docs/design/61-the-rules-a-player-reads/08-watching-a-game.md) and
  [music and sound](docs/design/61-the-rules-a-player-reads/09-music-and-sound.md).

## For developers

Running it locally, the tests and the batch runner, publishing, and how it is put together:
[`docs/for-developers.md`](docs/for-developers.md).

## Credits

The music and sounds are rendered from two CC0 sample libraries, VS Chamber Orchestra: Community Edition and the
Versilian Community Sample Library (Versilian Studios; `docs/audio/SOURCES.md`).

The game was inspired by Irving Finkel's *Curator's Corner* episode 100, "Reading the Pharaoh's
private mail with Irving Finkel" (The British Museum,
<https://www.youtube.com/watch?v=3MZq_ZQDhJA>), and leans on William L. Moran's *The Amarna
Letters* for the translations of the letters themselves.

The libraries, samples and map data the game ships, with their licences, are listed in its third-party notices
(`third-party-notices.txt` beside the game, linked from the About page's Credits; written by the web build from
`scripts/notices.mjs`). The game's own code carries no licence: all rights reserved.
