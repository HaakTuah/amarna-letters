# Egypt's first orders · #1079

**“None yet” can send seven troop orders.** In both Free openings the new draft already holds six armies and a fleet. Taking the unanimous advice rewrites just Ṣumur's Hold. On a fresh draft the submissions match byte for byte. Try moving Ṣumur towards Tunip first and that same button cancels the march.

**Before sealing**, Troops shows the draft. The map draws movement and support arrows. “This season's other orders” counts only the separate list below the archive. Seal builds the troop orders too and the ordinary button keeps the king awake. Neither opening included a levy or another extra order.

## What goes out and what happens

Each row begins fresh. All troops omitted here receive Hold. The two walkthrough rows reconstruct the recorded choices. Other rows are controlled comparisons with the same opponents' orders within each seed.

| Choice | Orders beyond Hold | First resolution |
| --- | --- | --- |
| Untouched or unanimous, both seeds | None | On 10103 the army at Hazzatu is destroyed. On 514394 all seven stay. |
| Phone walkthrough, 10103 | After unanimous advice, Waset → Akhetaten | Accepted. Egypt's own army blocks it. The same loss at Hazzatu occurs. |
| Army, 10103 | Men-nefer → Ways of Horus | Arrives. Hazzatu's army is still lost. This adviser leaves Akhetaten holding. |
| Army, 514394 | Men-nefer → Ways of Horus, Akhetaten → Men-nefer, Ta-Mehu fleet → Ta-Mehu waters | All three arrive. |
| Treasury, both seeds | Hazzatu → Ways of Horus with Men-nefer supporting, Akhetaten → Men-nefer | The supported march succeeds. Men-nefer stays to support, blocking Akhetaten. |
| Desktop walkthrough, 514394 | Take treasury, tap Akhetaten twice | Only that march becomes Hold. The other two arrows remain. Season reports the move and support. |

## Why the advisers disagree

On 514394 **8 of 8** and **0 of 8** count arrivals from Akhetaten at Men-nefer *within different plans*. Each adviser pictures eight seasons using Egypt's information and guesses about opponents. The army expects Men-nefer to leave. The treasury itself orders Men-nefer to stay, yet offers the blocked march as “marches on” with zero arrivals. The number anticipates the failure. The line leaves the reason implicit.

- Take army and cancel only Men-nefer's march. Akhetaten's order is unchanged. The panel still quotes eight successes for the original plan. Re-running the General's picture calculation with that one edit gives zero. Actual resolution also stops Akhetaten.
- Take treasury and cancel Hazzatu instead. The support arrow remains in the draft. Season shows no support line for Men-nefer. Inbox explains the void support with “no unit moved from Hazzatu to the Ways of Horus”.
- Order Waset → Akhetaten **before** taking advice. Each adviser button applies the visible agreement plus its own displayed rows. All four proposals include idle holds in Waset and Kush, also Ta-Mehu on 10103. The compact list omits these. Taking army then treasury preserves Waset's existing march, so now two armies run into their own troops. An added tablet examination, notes and the council toggle also survive taking advice in a draft control.

One independent wording error on 514394 affects the fleet. The army predicts reaching “the walls” eight times and needing a siege. Ta-Mehu waters is a sea zone without walls. The pictures count eight arrivals and zero changes to Egyptian ownership. The wording treats the difference as walls. The fleet actually sails there with no siege.

## Where the phone player can learn why

**Inbox → Movements last season**, under turn 2. Enable **Earlier seasons** if newer messages have arrived. Egypt's report says “your own army in Akhetaten did not leave, and you cannot dislodge your own unit”. Season's **BOUNCED** gives the endpoints. Tapping that row opens the destination.

- With just those two units and Men-nefer empty, leave Akhetaten holding and Waset stops. Send Akhetaten to Men-nefer and Waset enters. In the intact opening that extra order alone fails because Men-nefer also holds. Send Men-nefer onwards to the Ways of Horus and all three moves succeed.
- From Waset choose the Ways of Horus instead. Season again shows a bounce. Inbox gives a different cause, the missing convoy.
- **Join the troops next to it** is separate. As at Ashur, the draft puts the receiving army's default Hold first. Waset joining Akhetaten is refused as a duplicate order. Reversing those two entries only in the engine accepts both and leaves 6,200 at Akhetaten.

## Repeat offline

Base `a2a599fd13834691bad610c4e36e6b69e41f92aa`, Node 24.22.3 and the existing locked workspaces. From the root run

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.txt
```

The probe reconstructs The first game, Free, human Egypt with the page's sleep capability, script opponents and characters, template narrator. It runs one opening turn per seed, reuses the serialized order-phase state and submissions for controls, and checks each reconstructed choice reproduces its runner's entire serialized result. The two-unit test isolates movement. The diagnostic forecast reads the council's internal General to reuse his picture stream. No new UI run, capture-state extraction, human testing, balance inference or product edits.

Trace from `src/web/src` through `components/orders/CouncilSection.tsx`, `ui/order-draft.ts`, `components/OrdersPanel.tsx` and `pages/Play.tsx`. Compare `src/game/src/bots/{council,search}.ts` with `src/engine/src/rules/adjudicator.ts` and `turn/movement-news.ts`. The display paths are `map/scene.ts` and `components/{SeasonPanel,InboxPanel}.tsx` under the web source.

_Generated by [Codex](https://openai.com/codex/)_
