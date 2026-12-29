# The player's screen

Build order item 18b, "The player's screen" under Interface (copy: `docs/intent/interface-and-the-council/the-players-screen.md`),
built in the parts that section gives, each merged playable. This note says what is built, part by part.

## Part 1: the first game and the season brief

### The first game

A setup for an evening, offered first on the start page ("Which game?", `src/web/src/components/GameChoice.tsx`), every
rule as in the full game. Its data is `src/engine/src/rules/first-game.ts`:

- **The powers:** Egypt, Hatti and Mitanni; Isuwa between Hatti and Mitanni; the cities of Syria and Canaan and the coast
  between all three (Carchemish to Gath, Ugarit to Ashkelon, Damascus, Qatna, Qadesh); the Suteans of the steppe and the
  Shasu of Seir. Kaska and Azzi beyond Hatti, western Anatolia (Arzawa, Lukka, Seha, Mira), Alashiya, Libya beyond Egypt,
  and Terqa, Arrapha and Elam towards Babylonia and Assyria are not between them, and are absent with Babylonia and
  Assyria.
- **The ending:** half of all ages over by the 20th season, and a cap drawn in secret from 28 to 32 seasons
  (`firstGameConfig`). First guesses for the balance pass, as the section says.
- **The table setting:** `GameConfig.absent`, the powers left out; empty in the full game. The start page's choice sets it
  and the ending; "Customize the table" may still change the ending.

### Absent powers lie beyond the map's edge

A new game is set up whole, then `leaveOut` takes the absent powers out before the first season: their troops, people,
tablets, debts and claims go, a present court's servant standing at an absent court is at his own instead, and every
loyalty and tie to them goes. They count as out of the game (`eliminated`), but no court hears of a fall, since they were
never in the age.

Their land is then beyond this game's map (`WorldMap.play`): the map in play keeps every province on record, but no road
leads into an absent power's homeland and it is no part of the land in play (`landProvinces`), so nothing moves, travels,
grows or rises there. Unruled land would not do: a walled town without a ruler raises an elder by the full game's rule
("A head rises in time"), and the absent world filled with new small powers within a few seasons. The map in play is set
when a game begins and whenever its engine is built, as the powers risen in play are, and read when used, never kept from
the module's loading (the script kings' `Board.Map`, the orders' `map()`). The doors the newcomers and raiders come
through open only onto the map in play. What a seat is shown leaves the absent powers out: the land standings, the
journeys to every court, the rulebook's opening (which names the three Great Kings and says the others are absent, their
lands beyond the map) and the script kings' list of living powers (`WorldMap.isAbsent`).

### The season brief

The first of the four questions, "What happened to me?": at most six lines, most urgent first, of what this season
brought the seat, from its own view alone (`seasonBrief` in `src/engine/src/rules/brief.ts`). In order:

1. **Threat:** a city of its own under siege; foreign troops in its land, by power; foreign troops that came next to its
   land last season (troops that merely stand at its border, in their own land or another's, are no news).
2. **Battle:** last season's, its own: a unit destroyed or beaten back, its attacks that got in or failed, and attacks
   on its land, held off or not (a move that got in has entered the land, never taken it: land changes hands as the next
   season begins, or by a siege).
3. **Word:** an envoy received at its court, an envoy home with a report, a spy's word ("Your spy Tahmaya at Hatti sent
   word"), a tablet ready.
4. **Promise:** a debt repaid, to it or by it, or past its season unpaid; a servant's fee paid, or fallen due unpaid.
5. **Errand:** a servant home or gone, an envoy let go, gold brought home, a candidate seeking service.
6. **Short:** the treasury below a season's pay of troops, works and servants; its troops hungry or unpaid, and its
   people short of grain, as the court knows them this season (an old report of a far province is not news).

Past six lines, the sixth says how many more wait in this season's news. Each line names its place, for the map (the court's
seat for word and errands), and what
answers it: the troops, the court or the treasury in the orders, or the season's news in the inbox.

**One source for the screen and the request** ("A model seat reads the same"): the screen shows `seasonBrief`'s lines
under the panel's tabs while the seat's orders are open (`SeasonBrief.tsx`, rows by `src/web/src/ui/brief.ts`), each
with its own icon and word as well as its colour; a tap shows its place on the map and opens what answers it. The model's
orders request gives the same lines in the same order under "SEASON BRIEF", right after the season (`briefText` in
`src/llm/src/prompts.ts`). `src/web/test/season-brief.test.ts` fails where the two differ. The page shows the lines in
the player's own names (`shown`), as it does all the engine's text.

Save version 96: the request changed.

## Part 2. The seal button that knows what waits

The count beside **Seal** answers the second question, “What waits for my answer?” **Next** or N goes through the
list, one entry per tap, and wraps. The first line names the first stop, then shows the stop reached. It opens the
action or the report, gives it keyboard focus, and shows the place on the map when there is one. Reading a line
changes neither the count nor an order. Seal sends the orders even if the player has visited nothing and added
nothing. Seal and sleep is available at tables with sleeping seats. An open audience comes before orders.
**Return to audience** or N goes back to the same envoy without answering, as does F1. The tabs keep their places.
“1 answer due” counts the current exchange. Ending the audience applies only to this envoy. Another may follow.

On the opening board a human sees that the first decision opens automatically. Season distinguishes an
available manual step, an open decision and a season in progress. It says orders are being sent only while
the submitted request remains with the page. The phase alone cannot tell whether a player has acted.

The controls stay between the brief and the scrolling panel on every tab while the request is open. A quiet season
leaves out the empty brief. “0 new matters” counts changes since the last seal, even with orders queued. The line above
names whose orders the seal will send, using the active seat's display name. On short upright phones the map
leaves room for the panel. Looking back, watching or reading a finished game gives no power to seal. At a shared
table the player switches to the seat whose answer is wanted before seeing its list.

On short upright phones, a [map card](32-the-map-at-a-glance.md) can use the full height left to the map.
On a phone the name and Close stay pinned while the other names, History and Learn more scroll with the facts.
A swipe or wheel over the card scrolls it independently of the map and orders.

The separate **queued orders** button shows this season's complete unit orders beyond Hold and each entry in
“This season's other orders”, including repeated entries. It opens that list for removal, or goes straight to a
unit when only unit orders are queued. It disappears when the last one goes. A queued envoy still awaits the
seal. The count leaves out standing orders, standing answers, council settings and private notes. This is the
ruler's own draft, written after the request, so it adds nothing to what a seat is told.

A queued envoy opens in place. The first line names the envoy and court. Gold to carry stands apart from
the letter's words, so “Send me 17 shekels of gold” can sit beside “No gold to carry”. Opening the order
shows the greeting, letter, mandate, credentials and limits, proposed tablet and evidence where chosen.
The text comes from the draft and the ruler's own view, including the names in a claim or debt instruction.
Remove stays beside the order and returns focus to the group. When only unit orders remain, the group
shows their count.

### What counts

`SealRecord` in `src/engine/src/rules/waiting.ts` compares the ruler's successive views. The opening positions
establish what is already there. At orders the list runs in this order.

1. Foreign armies newly seen in or next to the ruler's land, including entry from a known border.
2. Envoys reported at court whom nobody understands yet. Next opens the job offers so a ruler can look for
   an interpreter to stay at court. There is no audience to answer until someone understands the envoy.
3. The ruler's own servants newly free at court, including returning envoys.
4. New letters of declaration, letters held or offered.
5. A unit's arrival, failed move, spent order on a long road, ended command, support or convoy. A move that
   made it partway must be repeated to keep its progress. A commander carrying out a mandate or a scheduled
   order due now whose conditions hold keeps that unit off the list. The usual hold adds nothing.
6. A letter delivered directly to the king in the inbox.

A failed move in **Season** or at the unit reached by **Next** can open **Movements last season** in
the Inbox. The button opens the whole report. The ruler must have received it for those moves, with
both places named together. A delayed message from distant troops stays in the Inbox on its own date.
The movement line itself still selects the destination on the map.

The runner keeps track through sleep and rebuilds it by reading the recorded seasons when a saved game continues.
The entry keeps the age of the change until the next seal, while the person, unit or letter still waits. A stand-in
decision leaves the list for the ruler. A captive's old court reports cannot establish a new sighting at home.
During audiences only the exchanges the host is asked to answer count. A completed audience in the inbox adds
nothing to the orders count.

The same ordered lines reach the screen and the model's **WHAT WAITS** section. The worker carries the request's
list with the view. A link uses a position in the view, so names can change on screen without changing which
control opens. The brief also links word to the exact inbox report, and combines an entry into the realm with the
loss or retreat there. A delayed notice says when it reached court.

Save version 98 introduced these requests after version 96 and the separate use of 97. Version 99 covered
[joining troops](47-whom-a-province-obeys.md) without the new requests. Version 100 combined both changes.
Version 101 covered the [recorded wording of replies](14-structured-press.md#clauses) alone. Version 102
combines that wording with version 100. Replay and Continue require the same version as the saved game.
