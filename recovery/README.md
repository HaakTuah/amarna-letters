# Test selection for four proposed changes

29 December 2026 · [Inventory and fingerprints](inventory.tsv) · [Reproduction and controls](witness.txt) · [#1079](https://github.com/HaakTuah/amarna-letters/issues/1079)

**Each ready step would request all four Vitest shards. Only the first would report smoke as unaffected.** This prediction uses the [installed project workflow](../.github/workflows/pages.yml#L31-L223) and consecutive projected trees, starting at main `a2a599fd`. None of these four trees has an exact run in the [27 December totals](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/totals.tsv).

| Added in order | Resulting tree | Changed / code / web paths | Vitest files | Core test paths | Changed test files under src/ |
|---|---|---|---:|---:|---|
| #1084 | `7a65c404` | 1 / 1 / 0 | 231 | 249 | Modify game/test/who-decides.test.ts |
| #1104 | `74dd687f` | 10 / 9 / 7 | 233 | 251 | Add game/test/spy-report-exchange.test.ts and game/test/spy-report-keys.test.ts |
| #1108 | `827d3a65` | 4 / 4 / 3 | 234 | 252 | Add game/test/check-report.test.ts |
| #1110 | `54972f21` | 13 / 6 / 5 | 235 | 253 | Add web/test/api-key.test.ts |

## Ready checks and smoke

The project compares the event base with the checkout. Here Markdown contributes zero code paths. Tests count for code and are excluded from web. For #1104 the seven web paths are game contracts and runner plus bridge, character mind, client, exchange and file exchange in llm. #1108 touches those same two game files and the narrator. #1110 touches ModelSettings, Home, setup-keys, storage and panels.css. The web test count increases only at #1110. A change in a bundled package can require smoke without adding any web test.

All four require successful detection, lint and types, the test matrix, site build and browser job. The copy job must be skipped. A change confined to core scripts or their runtime lock would instead type-check and select the two literal core script readers `licences.test.ts` and `pages-workflow.test.ts`. The gate requires the browser job's matching proof, `unaffected` at #1084 and `tested` thereafter. A missing proof, cancellation or skipped required work cannot satisfy it. The [browser script](../src/web/smoke.mjs#L294-L320) checks page and worker policy, desktop and phone play and a desktop human turn. It cannot establish all provider editing, reload, continuation or text enlargement cases. The added key tests mock the session and use static rendering.

For [R371 and R405](https://github.com/HaakTuah/amarna-letters/blob/6e89f7b65367eeaca5ca8d838880aa58a577e4ed/docs/audits/2026-12-12-core-reading.md#L61) keep the dated audit separate from today's source. Draft previews withhold the verification names. Verify the latest eligible run after readiness even on an unchanged head. In the [earlier record](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md#L152), #1084's smoke succeeded with the browser step skipped. #1104's browser pass was on `4a2621d8`, before the exchange test. The later #1104, #1108 and #1110 previews give no such proof.

## Where local selection differs

- These counts apply the [Vitest include](../vitest.config.ts) to tracked test files in clean trees. The [shape configuration](../checks/shape.json) also matches 16 support files and two fixtures. Neither count tells how many cases execute. [Probe](../src/web/test/probe.test.ts#L10-L17) is present in every inventory. Its single measurement skips with AMARNA_PROBE unset or empty. Even a nonempty “0” enables it. All five compared historical inputs recorded this skip.
- [Core reach](../core/scripts/select-reach.mjs#L96-L147) has no configured proof, whole or ignored paths here. At #1104 the design note and at #1110 README.md already force a whole selection because the reader cannot follow Markdown. At #1084 and #1108 the changed tests qualify directly. Other paths depend on links, uncertainty, supplied failures and time limits. A test-only edit can reach more than its own file. The [small control](witness.txt) shows how the local-play test reaches every source test through a message mentioning setup.js. Conversely the repeat test invokes the game runner through a shell script the reader misses. Keep that replay check.
- The ready workflow uses a fail-fast matrix and installs the core runtime before Vitest. Local `scripts/test.sh` also checks types, lint, copies, pointers, reading size and versions. Extra arguments can narrow Vitest. The recorded local groups differ from host shards. Neither pages.yml nor scripts/test.sh invokes the core selector, supplies its `--failed` list or requests reuse with `--passed`. Even a separate selector run would leave these changed TypeScript tests unrun on the base under the [Node-only rule](../core/scripts/bug-fails-first.mjs#L103-L109). No fail-first result follows.

## Historical evidence by file

The [inventory](inventory.tsv) joins previous results only where path, mode and blob match. #1084 and #1104 differ from their own prior inputs only in the decision test and, for #1104, a design note. Their unchanged files are candidates for local reuse after checking inputs and conditions. The earlier 21 decision passes on #1084 used weaker assertions. The three additions to main cover tied audits, a sleeping king and delivery to a king at home. The correction checks authorship against the seat and delivery turn and lag in live play and replay. At #1108 and #1110 the former individual inputs also lack earlier code in this sequence.

The older combined tree H, `41132a31`, matches 234 of the final 235 test files, including the two spy files (2 and 4 passes), inquiry (4) and keys (14). It has four extra save tests, a different decision test and different production code. The same runner test blob passed all seven on H and recorded six passes and a failure on `5d0de861`. Keep the [607.032 s replay failure against 600 s and separate #1091 ladder timeout](https://github.com/HaakTuah/amarna-letters/blob/3213af33de7e78f97fc84c99093c9843452b6480/recovery/evidence.md#L3-L7). Neither file duration nor summed case counts measure host waiting time.

Static preparation only. The reading guide succeeded with Git subprocess access after a sandboxed failure. No quick check, selector run, test, build, browser, host verification or review here. Keep all holds. After clearance use the actual base and head, compare the selection as described in the control, retain broader local checks and verify affected cases at unchanged limits. Preflight, reviews and required host proof remain due.

---
_Generated by [Codex](https://openai.com/codex/)_
