# Which engine imports depend on loading the index first?

29 December 2026 · #1071 · #1013 · #1079 · [main a2a599fd](https://github.com/HaakTuah/amarna-letters/commit/a2a599fd13834691bad610c4e36e6b69e41f92aa)

**Inactive experiment.** Eight of the 55 model modules fail as the first source import in a clean Node 24.22.3 process with `--experimental-transform-types`. The engine index loads first successfully, followed by both schemas. The package [exports only the root](../src/engine/package.json). These results establish a source isolation problem. They say nothing about failures in the shipped game or Vite.

| First import in its own process | Main | Candidate |
| --- | ---: | ---: |
| Engine index | Loads | Loads |
| Model command, exchanges, held-king, order-schema, sleep, submission, travel, units | 8 fail | 8 load |
| Remaining model files including views, works and model index | 47 load | 47 load |

All eight hit `ReferenceError: Cannot access 'OrderSchema' before initialization` at [views.ts:802:10](../src/engine/src/model/views.ts#L802). Starting at order-schema, the path runs through records, word, trade and works to views, which reads OrderSchema immediately. [The candidate](source.txt) changes only [the import](../src/engine/src/model/works.ts#L20) and the [complete row](../src/engine/src/model/works.ts#L383) in memory. The existing 14 assignments in their original order initialize a typed WorkView. Views keeps its partial factory and schema. **Restoring just the value import** while keeping that row reproduces the same error in another fresh process. Both schema-first outcomes also repeated in the full matrix.

## What drops out of the cycle

[The graph probe](graph.txt) uses TypeScript syntax and workspace resolution across 444 production TS and TSX files. It counts distinct directed file pairs in static imports and re-exports, excluding assets, worker URLs, dynamic loads and outside packages. For each edge it looks for a path back to the source and compares those IDs with edges inside strongly connected components.

| Imports followed | Main pairs | Candidate pairs | Main cycle edges | Candidate cycle edges |
| --- | ---: | ---: | ---: | ---: |
| Value bindings and side effects | 2,436 | 2,435 | 134 | 123 |
| Also declarations with only inline type specifiers | 2,473 | 2,472 | 136 | 125 |
| All including whole type declarations | 2,853 | 2,853 | 334 | 334 |

Only works → views loses a value dependency. Ten other pairs remain imports but cease to be cyclic. The eight-file model component contracts to command → sleep → order-schema → command. In a [direct transform](retained.txt), Node removes the candidate's declaration-level type import but keeps the inline type in [caravans](../src/engine/src/model/caravans.ts#L10) as a side effect. That explains the extra two edges between caravans and state in the second row.

The [installed survey and verdict](shape.txt) agree with every cycle ID in the first row. Both verdicts have zero failures against main. **The list stays at 532.** Findings fall from 532 to 521. The probe prints all 11 absent IDs. Of the survivors, only worksOfPower changes, from 33 to 32 lines at depth 1 and 17 branches. On both sides watch in web smoke already measures 94 lines against 96 listed. The installed reader counts 743 files, 3,960 functions, 4,436 imports and 249 test paths. All 3,827 resolved pairs, 443 uncertain files and 21 unresolved imports remain. Type imports still count for [test reach](../core/scripts/shape-survey.mjs#L218).

## What the court receives

[Seed 17](views.txt) keeps Egypt and Hatti. The fixture sets levels and plans in Sinai and Akhetaten, calls recordReports, then changes the road level and wall neglect. Explicit sight and known-holder inputs exercise both current and delayed readings. Mutating the court's copy leaves the recorded row intact. [Nine expected rows](compare.txt) cover all six kinds, absent and zero plans, gold and labour, null, zero and 13% shares, progress, neglect, decay, policing increments and arid water costs.

Both processes loaded the engine first for this comparison. The original and candidate produced identical bytes before hashing, including ordered rows, current and delayed works, schema strings for each work, the province report (1,452 bytes), both seat views (27,585 and 27,582) and the save (168,610). All schema strings round-tripped exactly. The complete JSON capture including framing was 266,486 bytes, SHA-256 `275014799f219a9f2494655202188807f035c97cada4f2399a8d6f649a2c5866`. Forcing progress to zero still round-tripped but changed every comparison category.

The [engine project](types.txt) type-checks on both sides with TypeScript 5.9.3 and 262 root files. Deleting neglect triggers TS2741. The typed literal catches missing required fields. Maintaining two constructors still risks drift if defaults, ordering or factory behaviour change.

## What remains

#1094 used the whole #1049 scope. Keep this out of #1071. A separate authorization for engine cleanup and any change to the protected list is still needed. No stamp, baseline, checks, code or selection changed. Before adoption preserve a fresh-process failing regression, verify the actual candidate with full project checks and replay on the required runtime, and obtain the required reviews. These probes confer no approval or suite result.

## Reproduce offline

From this clean recovery checkout with parent `a2a599fd13834691bad610c4e36e6b69e41f92aa`, use Node 24.22.3, the locked root install and both locked core installs including the parser, all offline without install scripts. Inspect the text first. The probes load only local sources and never write a project file. Node may print experimental warnings.

```bash
set -eo pipefail
export npm_config_offline=true
git diff --exit-code a2a599fd13834691bad610c4e36e6b69e41f92aa -- src checks core
(cd recovery && sha256sum --check --strict SHA256SUMS)
cat recovery/{source,imports}.txt | node --input-type=module -
cat recovery/{source,compare}.txt | node --input-type=module -
cat recovery/{source,types}.txt | node --input-type=module -
cat recovery/{source,retained}.txt | node --input-type=module -
cat recovery/{source,graph,shape}.txt | node --input-type=module -
```

---
_Generated by [Codex](https://openai.com/codex/)_
