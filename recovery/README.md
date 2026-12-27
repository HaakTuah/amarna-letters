# File exchange imports and test scope

27 December 2026 · [Main a2a599fd](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa) · [Earlier architecture comparison](https://github.com/HaakTuah/amarna-letters/blob/570e26238135e14eaab7ca54b083d663d4996510/recovery/README.md) · #1079

**Keep the standalone file adapter small.** Sending value imports through the root module exposes a caller loading only `@amarna/llm/node` to another 329 file URLs, including 241 SDK URLs. An internal module that reexports just the requested names adds one file to that entry. The experiment leaves the project code, active settings and all 532 listed exceptions unchanged.

## What loaded

| Import route used in file-exchange.ts | Node entry alone | SDK URLs there | Root then Node entry |
| --- | ---: | ---: | ---: |
| Existing direct imports | 372 | 0 | 701 |
| Types through the root | 372 | 0 | 701 |
| Types and values through the root | 701 | 241 | 701 |
| Types and values through a small internal module | 373 | 0 | 702 |

[Measurements](loads.tsv) count distinct file URLs observed by a module loading hook in a fresh Node 24.22.3 process. The hook records the first load request for each file. SHA-256 is over the relative names in first-request order or sorted order, joined by LF with no terminal LF. Built-in modules are excluded. The observations measure neither initialization order nor time. Loading an SDK does not establish a network call. All observations were local, with networking unavailable.

In the two-step check, the root alone reached 699 URLs. A separate dynamic import then added two files with each of the first three layouts. In the fourth it added three. The first three joined checks had identical sets and request orders. The standalone value route reached the same files as the first joined check, in a different order.

The [five measured callers](imports.json) include two batch modules and three test files. All import the root and the Node entry in adjacent statements. Sequential dynamic imports do not reproduce the entire static graph of any individual caller. The Node entry also remains separately available. Both type-only targets are still used as values elsewhere in the exchange. Changing a type import does not remove those indirect dependencies.

## What the installed checks can see

The two-file experiment redirects the adapter's four local imports to `src/llm/src/file-protocol.ts`. The new module forwards two groups of values and two groups of types. It is an internal file. The package exports remain unchanged. The existing shape check passed with the same 532 exceptions, 3,960 functions and 4,437 imports read. The LLM TypeScript check passed on every layout.

The [separate boundary study](boundaries.tsv) starts from the inactive example's 533 entries, including the file reader finding. For these inputs a new protocol system covers that one file, uses models and names its own file as its entrance. The adapter in the example may use engine, game and protocol. All ten comparisons include the extra file. Only the import statements change in memory. No settings were installed.

- The four current internal targets add four crossing findings. With types coming from the root, three remain. Going through the full root leaves one. The internal module produces no additional finding.
- The six additional probes start from the internal route. Direct imports of exchange, a schema type, the root and the bridge each add a crossing. A direct SDK import adds a package finding. A second reference to the same permitted file adds nothing.
- This checks paths. It does not constrain the set of exported symbols. The forwarding module could grow. All four model dependencies remain behind it. Check the actual exports, entry behavior and current callers before considering any proposal.

## What the two tests assert

The original pair passed 16 cases. The two copies with alternate imports also passed 16. Only one case in each file exercises the helper in question.

- [Press](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/engine/test/press.test.ts#L129-L139) uses `recite` and `reportClauses`. The game package reexports the same functions. Loading the internal module on its own reached 182 URLs, compared with 251 for `@amarna/game`. Either path retains the dependency from an engine test to game code.
- [People](https://github.com/HaakTuah/amarna-letters/blob/a2a599fd13834691bad610c4e36e6b69e41f92aa/src/game/test/people-play.test.ts#L57-L67) checks three phrases within the people section. The package exports `situation`, which supplies a whole prompt. The isolated section occurred as a contiguous block in all 141 starting views across seeds 1, 9 and 81. No section was empty. Checking only for the phrases anywhere in the full prompt could miss a misplaced section. Retain that distinction. There is no later-turn coverage in this sample.

Three paired file and in-memory reply checks passed on each layout. They cover a malformed reply then success, two malformed replies, and a schema mismatch then a malformed reply. They compare request text, retry explanation, final result and the recorded call with the transport's model label. Only synthetic data and simulated transport were used. They do not measure real service behavior.

## Test selection

The [selection examples](selection.tsv) exercise the current selector with local fixture changes. Of 25 examples, 15 selected code and web, eight selected code alone, one selected copies alone, and one selected none. The additional assertion checked the four shard commands and test file pattern. Changing either of the two tests alone selected code. Changing the production helpers selected code and web. The move to documentation still selected both because the old code path disappeared. These flags describe the selector. They neither schedule a job nor verify what any host actually ran. See the [historical comparison](https://github.com/HaakTuah/amarna-letters/blob/d24c1d0e622c07bd45b920ca397949a7c92cbc55/recovery/README.md).

## Verify the records

From this directory use an unchanged, trusted source copy at the main commit above. Set `source` to its root. The reader needs Python 3.11 or newer and the standard library only.

```sh
sha256sum --check --strict SHA256SUMS
python3 -I -B -S read-modules.py "$source"
```

The reader checks the five data files, five caller hashes and the original adapter, reconstructs the four versions of that file in memory, and checks the counts and comparisons. It does not load the project or execute the observations. The [results](results.json) identify local trees and evidence digests. The extra trees can be absent from a separate clone. The four source blocks and the small module are in [imports.json](imports.json). No delivery, review, architecture or runtime hold changes here.

---
_Generated by [Codex](https://openai.com/codex/)_
