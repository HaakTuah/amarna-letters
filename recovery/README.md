# What the two audit steps would change

29 December 2026 · [#1096](https://github.com/HaakTuah/amarna-letters/pull/1096) before [#1071](https://github.com/HaakTuah/amarna-letters/pull/1071) · [#1013](https://github.com/HaakTuah/amarna-letters/issues/1013) · [#1079](https://github.com/HaakTuah/amarna-letters/issues/1079)

**Keep the split.** #1096 is still open in this reading. These are local projections on `a2a599fd` with the installed release 11. [Reproduction and controls](proof.txt) pin both heads and trees. No audit stamp, exception change, map activation or approval is authorized here.

| Tree checked | Base for the diff | Release 11 shape result |
| --- | --- | --- |
| Main | Main | Exit 0, 532 listed in 8,396 |
| #1096 helper | Main | Exit 0, 532 in 8,402 |
| #1071 including helper | Main | Exit 1, the audit changes other files |
| Same final tree | Projected #1096 | Exit 0 with a manual reading required, 532 in 8,402 |

The cached #1096 test merge used `830fe27f`. Rebuilding on current main gives a different tree. Both PRs carry the identical regular script. After #1096 lands, update #1071 from actual main and check the new base again. Expect only [the dated report](https://github.com/HaakTuah/amarna-letters/blob/1175cee3a89956cee354bca325ed437aca023c1a/docs/audits/2026-12-12.md) and the five added lines holding its audit record. The projection retains main's entire list. The four cycle edges removed since `830fe27f` stay absent. The report records **536 in 8,382** on 12 December. **536 in 8,384** was the later helper reading on the old base. Neither measures today’s projection. Read-only dose still says in debt at 6.3% with the helper. It changes from due to no audit due with the historical record.

## What needs a reader

- [Seven questions](https://github.com/HaakTuah/amarna-letters/issues/1013#issuecomment-6885727189) came from the original brief during release 5 (`fcc8753f`, no installed cleaning module). The [core record](../core/archive/instructions/items-218.md#L201) notes the eighth on 15 November. [Descriptions](https://github.com/HaakTuah/amarna-letters/blob/5c4e39a2c93e6f4213f081a0aea0ae509b0275aa/core/archive/instructions/items-244.md#L177) and [maintained alternatives](https://github.com/HaakTuah/amarna-letters/blob/5c4e39a2c93e6f4213f081a0aea0ae509b0275aa/core/archive/instructions/issue-534.12.md#L5) followed on 17 November.
- Ten were installed by release 6 (`5c4e39a2`) and [stood at the reading](https://github.com/HaakTuah/amarna-letters/blob/0520e03d875809c3d4310731d9b0fd1033e59616/core/tasks/cleaning.md). The ten headings give 2, 3, 2, 1, 2, 2, 2, 2, 1, 1 in order. Thirteen challenged sections include three other sections. They do not establish thirteen answers.
- The next commit on main, `a6b2fa54` (release 9), left `src/` unchanged and introduced thirteen questions. Its [transition rule](https://github.com/HaakTuah/amarna-letters/blob/a6b2fa54f54fe0d5a17e088dee46dbe48415fb2b/core/tasks/cleaning.md#L98) leaves process choices, newcomer readability and single-use abstractions for the next audit. Release 11 (`50456967`) retains thirteen and expands [question 8](../core/tasks/cleaning.md#L72).
- The [new parser](../core/scripts/audit-record.mjs#L80) reads current questions. It does not exempt an older date. The day locates the report. Its middle-dot headings produce a manual note. Changing only those headings in memory to recognized Q labels makes the very same dated report fail for 11–13. Thirteen synthetic zero labels pass without evidence. Verify each original answer against its evidence by hand. Preserve the dated text and counts.

## Count the same scope

[Measured by file](measure.txt) on the projected code, attributing each listed ID to its source. The denominator counts non-test functions plus all imports, including unresolved ones. This partitions the installed result without changing its scope.

| Scope | Files | Listed | Functions | Imports |
| --- | ---: | ---: | ---: | ---: |
| Production TS and TSX under `src/*/src` | 444 | 500 | 3,628 | 2,986 |
| Test code under src | 247 | 6 | 0 | 1,252 |
| Other code under src | 11 | 3 | 71 | 44 |
| Other main code outside src | 41 | 23 | 261 | 154 |
| Helper | 1 | 0 | 2 | 4 |
| Total | 744 | 532 | 3,962 | 4,440 |

The helper reads 730 tracked JS and TS files. Shape also reads 14 Python files. The helper counts nine rules-to-turn statements from seven callers, including seven static values. Of 231 test files matching the helper’s pattern, 219 import support and 100 take only Assert. Shape’s 249 test paths include 16 helpers and two fixtures. Both ordered selectors chose the full set. The first took 3,007 ms against a 3,000 ms limit here. The second could not follow the baseline JSON as code. Neither reported a changed test. This does not establish a suite pass.

## What the inactive map would permit

[Candidate 92b02139](https://github.com/HaakTuah/amarna-letters/blob/92b02139da177de5faa57e6eb5f9c7be703dd129/recovery/boundaries.json) groups the new file under tools. Its four imports include a Node built-in and three modules in the excluded core. The latter load but add three unresolved imports and one uncertain file. Installed unresolved imports go from 21 to 24, candidate from 16 to 19. Both uncertain counts go from 443 to 444. Resolved file pairs stay identical within each comparison, 3,827 installed and 3,832 candidate. Findings also match before and after, 532 installed and 552 candidate. The candidate still finds 19 crossings and one direct input call. Its input reader still examines just six files. Tools has no entrance, so it never checks this helper for direct input.

Under [direction and entrance rules](../core/scripts/shape-survey.mjs#L200), allowed ordered file pairs rise from 103,868 to 104,021. The helper may reach 51 other tools and the engine and game entrances. Those 51 tools and 49 web tests may reach it. **None of these 153 new permissions is exercised.** No new direction or exception is needed. Before adopting any map, decide whether web tests should have access to all tools.

Both the 56 declared directions and 62 observed directions between systems are acyclic. The six extra observed directions were already present. The observed graph includes dynamic and type imports, so its static subset also has no inter-system cycle. All 134 static file edges on cycles remain inside one system each, 116 in resolution, 14 in model, two in players and two in web. Grouping rules and turn together conceals their two-way dependency at system level. Unresolved imports and runtime calls remain outside this result.

---
_Generated by [Codex](https://openai.com/codex/)_
