# Whose seal did Yashdata use?

Offline audience check for #1079 on main `a2a599fd13834691bad610c4e36e6b69e41f92aa`.

**Hatti can seal peace alone.** Leave the original unchecked, put peace in **A tablet of your own**, and clear **End the audience after this**. In this fixture Yashdata accepts. Answer round two untouched. Hatti’s archive now holds one new tablet, peace alone, sealed by Hatti and Carchemish. The longer original still bears only Carchemish’s seal.

## What the host hears

On turn 1 Tulpi-Teshup of Karkamish, king of Carchemish, sends Yashdata to Suppiluliuma, king of Hatti. The kings are identified in their own courts. The sealed greeting addresses Suppiluliuma and calls the sender “the Great King of Karkamish”. That title is the sender’s claim. The panel calls the realm Carchemish.

On turn 2 Ammistamru carries words both ways. The panel names him. The engine’s best shared languages for Yashdata ↔ Ammistamru ↔ Suppiluliuma are Hurrian then Hittite. Both tablets use Akkadian. Those language labels are fixture checks. The panel gives no language-by-language transcript.

Yashdata says “I come from the king of Karkamish” and quotes his lord proposing peace, neither side sending troops into the other’s land. His recited clauses show only peace. Under **A tablet for you to seal**, Carchemish’s proposal adds reciprocal return of fugitives. The letter and the tablet were sent with those different terms.

Hatti gives no spoken answer in either round. Round two repeats the opening speech. The earlier exchange shows **You said:** followed by empty host speech. “I seal it with my lord’s seal, in his name.” is Yashdata’s separate, unlabelled response. His lord is Tulpi-Teshup. The second tablet editor disappears after this use of his seal. The longer original stays on offer. The inbox names Yashdata as speaker of that reply and his final “I am grateful, Great King.”

## What an empty second checkbox can mean

All five runs reproduced the observations below. Every second reply was untouched. Each host choice below was made in round one and continued.

| Hatti’s first action | What the parties have sealed together | What Yashdata reports at home |
| --- | --- | --- |
| Peace in the second editor, credentials withheld or shown | Hatti’s peace, Yashdata applying Carchemish’s seal | Announces his return. Omits the sealing. |
| **Seal the tablet** | Carchemish’s peace and return of fugitives | “He sealed the tablet, and I bring your copy.” |
| **I accept** targeting peace in the first editor | Nothing | Quotes Hatti’s “I accept your offer of peace.” |
| Blank | Nothing | Announces his return. |

**Sealing the original and leaving it blank produced byte-identical round-two form markup.** Both show “Already sealed by Carchemish.” and an unchecked box. The host’s earlier choice survives in `proposalSealed`. Hatti cannot undo it by leaving the fresh box empty. Both rounds are applied together after the audience.

In the spoken case Yashdata replies “The king who sent me will hear your answer.” Personal assent here is speech. Neither that reply nor the reported acceptance makes a sealed agreement. In both signed cases the script reading of each court’s copy recognizes a treaty without a sworn alliance. Only the signed original records a mutual promise to return fugitives. The seals evidence promises. Keeping them still takes action.

## Where to verify it

- **Hatti, turn 2.** The countertablet outcome says “sealed a tablet of Hatti’s in your name, by his own hand, within his authority.” Here “your” addresses the wrong king. **Your archive** attributes the act to Yashdata for Carchemish. With credentials withheld, the archive leaves authority unspecified, yet the inbox declares it within his authority. Showing credentials makes the archive confirm it too.
- **Carchemish, turns 2–4.** The outgoing record still lists the longer proposal, with no report through turn 3. Turn 4 brings the signed copy in either signed case and a separate report. Neither report says “in your name”. That phrase would fit this sender’s perspective. The sender can repudiate the tablet its envoy sealed. No repudiation was attempted.

Regression checks should distinguish the two original-seal histories, attribute each answer to its speaker and preserve the host’s uncertainty when credentials stay unshown. Compare `src/web/src/components/AudiencePanel.tsx`, `OrdersPanel.tsx:76–86`, `src/engine/src/turn/envoys.ts:380–401,561–571,678–685`, `authority.ts:76–93`, `src/engine/src/rules/views.ts:535` and `docs/design/15-envoy-authority-and-passage.md:45–58`.

## Repeat

Use Node 24.22.3 with locked workspace dependencies at the repository root.

```sh
(cd recovery && sha256sum -c SHA256SUMS)
node --input-type=module < recovery/probe.txt
```

Seed 1, structured press, four turns. Mitanni gives empty orders. The probe supplies the three seats directly, a setup outside the single-seat screen. It uses legal dispatch orders, GameRunner, ScriptMind and TemplateNarrator. React server rendering exercises the actual audience and clause handlers with a fresh form each round and checks both inboxes. Archive checks use seat views and the archive component’s source. No browser, app build, suites, models or service play. No product changes.

---
_Generated by [Codex](https://openai.com/codex/)_
