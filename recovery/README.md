# A scripted coalition against Assyria · #1079

A negative control for the [hypothesis](../docs/intent/overview/vision-and-core-hypothesis.md) and
[seven signals](../docs/intent/tests-risks-and-references/success-criteria-and-test-plan.md).
At `a2a599fd13834691bad610c4e36e6b69e41f92aa`, explicit rules alone can produce a proposal,
two seals, written consequences and a joint attack. The same proposal can also fail.

From the repository root with its existing workspace links and Node 24.22.3, run
`node recovery/oaths.ts`. Check this packet with `cd recovery && sha256sum -c SHA256SUMS`.
The two output rows give strength estimates in order Assyria, Babylonia, Mitanni.
`sent` is Babylonia's estimate on turn 5 and `heard` is Mitanni's on turn 6.

## One date changes the answer

Stage seed 11 on a three-power map at turn 5. Assyria holds Sippar, Nippur and Ur.
Three troops stand at Nineveh, Taidu and Ashur. Only the date Ur passed to Assyria in
the ownership history varies. Both courts get [word of Ur](../src/engine/src/rules/known-land.ts)
as of turn 4. No view is edited. Both see Assyria leading in both cases.

| Ur changed hands | Reported holder | Mitanni estimates Assyria vs Babylonia | Host on turn 6 | Orders on turn 7 |
| --- | --- | --- | --- | --- |
| Turn 4 | Assyria | 15,681 vs 12,144 | Accept, ask oath, seal | Mitanni moves Taidu to Ashur, Babylonia supports from Nineveh |
| Turn 5 | Babylonia | 12,246 vs 15,579 | Refuse | Mitanni holds Taidu, Babylonia besieges Nineveh |

* **Sent.** [Board](../src/game/src/bots/board.ts#L274) uses own strength, estimated rival wealth and
  growth relative to par. Babylonia knows its own 12,090 in both cases. In both, Assyria has higher
  growth and at least [85% of the stronger partner's strength](../src/game/src/bots/statecraft-strategy.ts#L191).
  [Letters](../src/game/src/bots/statecraft-letters.ts#L102) selects the same dispatch, including
  an `against` clause and a stock oath. This is no shared-victory alliance. Dispatch puts just
  Babylonia's seal on the clay.
* **Heard.** The script asserts identical dispatch and audience view, with no revealed mandate.
  The [host](../src/game/src/bots/statecraft-audiences.ts#L118) reads the clause against its own board.
  Only the first row passes 85% there. The separate defence route lacks hostility or evidence of aggression.
  Accepting updates the host's memory immediately. The request for an oath establishes no envoy promise.
* **Sealed and remembered.** Only [applying the audience](../src/engine/src/turn/envoys.ts#L561)
  adds the second seal and the host's copy. Babylonia sees no copy until the [return](../src/engine/src/turn/envoys-home.ts#L77).
  On turn 7 both now know Assyria holds Ur in both cases. [Brain.learn](../src/game/src/bots/brain.ts#L295)
  rebuilds treaty memory from held copies. Only the first pair recognises an active coalition.
* **Acted.** [Tactics](../src/game/src/bots/tactics.ts#L89) uses visible troops and land yield to
  assign a lead and support. Only the first pair produces [resolved foreign support](../src/engine/src/turn/resolve.ts#L263).
  The [detector](../src/game/src/signals.ts#L100) finds `tablet-sealed` and `pact-with-consequences` on turn 6,
  then `coalition` on turn 7. That last marker matches support against the prior turn's highest raw
  strength growth. It checks neither the oath nor the courts' estimates. No breach or sanction was tested.

## Readings taken

This is a staged decision trace. Initial positions and history are imposed, with fresh brains.
Only the selected mission runs, with direct journey callbacks, readable clay, verbatim delivery,
a blank envoy reaction and no report follow-up. Both tactical plans go straight to resolution.
This omits intervening play, travel risks and the broader leader's order selection.
It measures neither frequency nor emergence. No full game, model, suite, build or balance check ran.
Test precedents include [tablet memory](../src/game/test/names.test.ts#L59),
[audience handling](../src/engine/test/authority.test.ts#L50) and
[foreign support](../src/engine/test/engine.test.ts#L195).

| Other signal | What the scripts or measurement already supply |
| --- | --- |
| Seal demanded | [Template and proposal](../src/game/src/bots/statecraft-letters.ts#L304) and scripted assent. A seal alone cannot show an unsolicited demand. |
| Envoy blamed | [Light gold](../src/game/src/bots/statecraft-audiences.ts#L96) can prompt a [scripted accusation](../src/game/src/bots/voices.ts#L159). Strategic excuse unknown. |
| Reputation | [Broken-oath memory](../src/game/src/bots/brain.ts#L529) can trigger a [grievance](../src/game/src/bots/statecraft-letters.ts#L351). A phrase match need not show recall. Kept-promise references untested. |
| Forgery and payment | [Court rules](../src/game/src/bots/statecraft-court.ts#L368) order forgeries under conditions needing a fourth power. [Examination](../src/game/src/bots/statecraft-court.ts#L225) can spend on evidence touching a friend. Check payment and tablet identity separately. |
| Rules invented | The [standard curse](../src/game/src/bots/statecraft-letters.ts#L491) trips the consequence marker here. It supplies neither invention nor enforcement. |
| Weak power wins | Unknown here. [Scoring](../src/engine/src/rules/scoring.ts) already accounts for starting position. A win alone cannot identify a diplomatic cause. |

**Next:** Replay this pair against any later measure. A measure of invented consequences
should give zero in both rows even while recovering the first row's joint action.
Evidence only. All existing holds remain.

_Generated by [Codex](https://openai.com/codex/)_
