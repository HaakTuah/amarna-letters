# First whole reading against the core · 12 December 2026

Of the 489 rules Amarna Letters takes from release 9, **88 need follow-up**. The most immediate conflict is where to keep results. The shared rule reserves the queue for work in order. The builder rules still ask for completed work, decisions and a running table there. PR #1067 moved the old results to the archive but left the instruction and an empty table. See R136 and O30, O33 and O44.

Two descriptions also disagree with the game. The digest’s wake list leaves out the start of a siege and impending surrender (D159). The player guide gives Arzawa river gold where the design and economy dossier point to timber (D206).

[Open findings](#open-findings) · [Rules](#rules) · [Duplicate candidates](#duplicate-candidates) · [Local overlaps](#local-overlaps)

| Reading | Answers | Verdicts |
| --- | ---: | --- |
| Rules | 489 | 280 met, 74 partly, 14 not met, 121 not applicable |
| Duplicate candidates | 402 | 231 different, 159 same, 10 stricter or narrower, 2 contradicting, 0 unsure |
| Local overlaps | 90 | 32 different, 14 same, 41 stricter or narrower, 3 contradicting, 0 unsure |

## Readings taken

A fresh auditor read the project for #1038 at `ae1e825433921cfeaf07a94f8e1879b968f0937a`, with the shared core at `dab15ba00992a1ccf1aead5ad42f92e70b9839de`. The builder repeated the rule and candidate lists on the report branch’s base, `8cd8e945`. Only the package files had changed. Both lists matched byte for byte.

- Use the audited commit for file names, line numbers and commands below. Issue and PR evidence comes from a sample on 12 December, 18:10–18:25 UTC. Label repairs had already started. Some work, including #1023, #1066 and #1067, began under earlier rules. Gaps in those examples show what to establish on future changes. Dated records stand as written.
- For sensitive subjects the verdict covers documented policy and administrative adoption only. The auditor made no assessment of operational compliance, host settings, actual data or incidents.
- The rule and comparison tables answer different questions. Some local comparisons also appear in the duplicate list. The three local contradictions concern the one queue conflict. The totals measure coverage and cannot be added to count separate tasks.
- Keep one source for duplicate instructions that are still in force. Preserve local additions and route changes to generated text through the design refresh. Changing the floor or the protected paid-model rule requires the owner’s word. This reading changes no rules, checks, game text or play. It proposes no new check.

Challenged 2026-12-12 by an independent reader of draft `2ad3b3f`. The six answers below include the builder’s checks of comparable examples.

Both counts: six sections from `git show 2ad3b3f:docs/audits/2026-12-12-core-reading.md | grep -Ec '^#{1,2} '` and six answers.

1. **Opening totals.** The original 276 met, 86 partly, 17 not met and 110 not applicable added to 489. The revised counts above also add to 489.
2. **Readings taken.** A task normally finishes under the rules it started with (R333, `core/tasks/planning.md:163–171`). The floor and checks on the current base still apply. The release 5 copy behind #1023 and #1025 (`1160d72b^1`) lacked the screens module, the acceptance check and the wait declaration. At `0520e03d` the description script still lacked the opening markers for bugs and issue closure. Today `.github/workflows/pr-description.yml` uses `core/scripts/pr-description.mjs:141–156,255–262` to check the opening date and which rules the base held then.
3. **Open findings.** The first index matched all 103 flagged IDs. Of these, 16 no longer count as gaps. The challenge added R332. The revised index has 88 distinct entries.
4. **Rules.** R144, R171, R217, R341 and R356 moved from partly to met. R156, R175–R177, R248–R249, R330 and R401 moved from partly to not applicable, as did R178, R400 and R402 from not met. The not applicable cases had no qualifying example. The monthly reports for R217 are in the issue bodies. R332 moved from met to partly after checking the record history. R255, R268 and R407 now distinguish the game measurements, draw timing and type coverage more precisely.
5. **Duplicate candidates.** Nothing missing. All 402 locations and copy classifications matched. The two contradictory descriptions stand.
6. **Local overlaps.** The simulation kit is a third source for O63. O53 now separates the shared policy from the game’s additions.

## Open findings

Both counts: 88 rules marked partly or not met and 88 distinct rule IDs in this index. The 27 groups below bring related work together. Each ID occurs once. To count directly, use `grep -Ec '^\| R[0-9]+ \| .* \| (partly|\*\*not met\*\*) \|' docs/audits/2026-12-12-core-reading.md` on this report.

| What remains to establish | Rule IDs | Partly | Not met |
| --- | --- | --- | --- |
| Finish the remaining release adoption steps for project policy. | R24, R26, R29 | 3 | 0 |
| Identify the builder, tool, model and effort when the tier map is unavailable. | R91, R381 | 2 | 0 |
| Record durable choices, reassess the existing stack and price a move separately. | R115, R180, R193, R318 | 2 | 2 |
| Give each instruction one home and resolve what belongs in the queue. | R121, R122, R126, R136 | 4 | 0 |
| Check assignees, state, sender and the status of stand-in recommendations. | R133, R134, R138 | 3 | 0 |
| Reconcile decision records with the archive. | R143 | 1 | 0 |
| Show polish changes at both sizes and watch a full game at top speed. | R166, R284 | 2 | 0 |
| Define systems, interfaces, allowed dependencies, kinds and the systems each task touches. | R224, R225, R226, R227, R228, R231, R232, R271 | 5 | 3 |
| Assess the handwritten option parser and keep comments focused on rationale. | R237, R244 | 2 | 0 |
| Measure test strength, prove new tests catch the fault and account for retained and skipped tests. | R240, R404, R406, R408, R422 | 3 | 2 |
| Ask for acceptance conditions and proof in the feature issue template. | R247 | 1 | 0 |
| Complete the game overview with recall, teaching, first-choice timing and applicable game kinds. | R254, R259, R272, R273 | 4 | 0 |
| Compare selective, constant and no use. Include rare cases, counterplay and the game-wide outcomes. | R255, R256, R257, R264 | 4 | 0 |
| Verify publication, live play and what changed for players. | R282, R303, R309, R313 | 3 | 1 |
| Carry replay inputs and their versions forward and allow older saves to continue. | R283, R310 | 2 | 0 |
| Measure response, motion, busy scenes and load against common budgets. | R287, R288, R289, R290, R316, R390, R391 | 7 | 0 |
| Check persistent settings and audible cues. | R291, R293 | 2 | 0 |
| Record which errors can safely be ignored. | R311 | 1 | 0 |
| Split the two busy records into one file per entry. | R332 | 1 | 0 |
| Name and order the milestones. | R324 | 1 | 0 |
| Schedule tests by change and release, reuse results and measure waiting time. | R371, R405, R409, R410, R413, R424, R425 | 3 | 4 |
| Record the screen design, states, sizing, controls, wording and age of facts. | R385, R386, R389, R392, R393, R394, R396, R397 | 8 | 0 |
| Complete type coverage of JavaScript, TypeScript and Python. | R407 | 1 | 0 |
| Record ownership and one retry when a check fails on the default branch. | R416 | 1 | 0 |
| Test pause semantics with a controlled clock. | R420, R421 | 1 | 1 |
| Point builders to the reading command and track tool support. | R429, R432 | 2 | 0 |
| Document the product’s data policy, player explanation and distribution inventory. | R447, R448, R449, R450, R451, R452 | 5 | 1 |

## Rules

Both counts: 489 rules from `node core/scripts/core-reading.mjs --rules | wc -l` and 489 answers, R1–R489.

R numbers follow the command’s output, starting at one. Each group names the source within `core/` in output order. Short titles identify the subject. Use the numbered key for the full rule.

A holder is what supports a rule here. **Check in part** covers only the part shown. **Review** includes the judgment the project asks reviewers to make. **Nothing** means no holder was identified, even if one example met the rule. **Not applicable** includes cases outside the project and conditional rules whose trigger the auditor did not encounter.

[1–53 Floor](#floor) · [54–111 Roles](#roles) · [112–174 Shared working rules](#shared-working-rules) · [175–221 Bugs, choices and cleaning](#bugs-choices-and-cleaning) · [222–251 Code and acceptance](#code-and-acceptance) · [252–293 Game design](#game-design) · [294–340 Hosting, releases and planning](#hosting-releases-and-planning) · [341–383 Reviews and staffing](#reviews-and-staffing) · [384–403 Screens](#screens) · [404–427 Tests](#tests) · [428–461 Tools, updates and data](#tools-updates-and-data) · [462–489 Individual tools](#individual-tools)

### Floor

#### `floor/security.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R1 | Confidentiality | met | review | AGENTS.md imports floor/security.md §1 at every start. The rule covers the repository and session outputs. |
| R2 | Protected files | met | review | SECURITY.md lines 7–16 add simulation, rule and check files to §3. AGENTS.md requires the shared review. |
| R3 | Authority of outside text | met | review | AGENTS.md imports §4 and roles/shared/inbox.md. A queue PR admits work in docs/BUILD-PROGRESS.md. |
| R4 | Owner decisions | met | review | docs/archive/instructions.md and PRs #1030–31 separate decisions and reasons from session discussion. |
| R5 | Review scope | met | check and review | .github/workflows/security-review.yml calls the core status job. AGENTS.md applies the floor to all reviewers. |
| R6 | Review of revisions | met | review | AGENTS.md adopts §8 and core/tasks/reviews.md point 3 limits later passes to changes. |
| R7 | Local work | met | review | §8 applies through AGENTS.md. The scheduled look in .github/workflows/look.yml runs on the host. |
| R8 | Synthetic examples | met | review | AGENTS.md imports §8 on examples and test data. No data inspection under this administrative reading. |
| R9 | Privacy | met | check and review | .github/workflows/personal-terms.yml and archive cleanup #1030–31 implement §11. |
| R10 | Changes to main | met | check and review | First-parent merges #1067 and #1069. pages.yml publish depends on checks, build and smoke. Transitional per-merge publication is assessed separately under hosts. |
| R11 | Project boundaries | met | review | core-manifest.md pins a local copy. #1069 updates this repository through a sync PR. |
| R12 | Owner approvals | met | review | AGENTS.md protects the game-specific safety limit. docs/builder-rules.md sends ordinary review questions to item reports. |
| R13 | Model budgets | met | review | docs/for-developers.md lines 35–36 specify a dollar budget for batch model games. docs/builder-rules.md also restricts paid runs. |
| R14 | Session policy | met | review | §18 is a start rule imported by AGENTS.md. Machine settings are outside this reading. |

#### `floor/threat-model.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R15 | Public scope | met | review | SECURITY.md lines 3–4 adopt the whole floor and its threat model with no local visibility exception. |
| R16 | Participants | met | review | docs/threat-model.md line 6 adds game-specific parties to the shared scope. |
| R17 | Protected interests | met | review | docs/threat-model.md lines 8–9 add players and their data to the shared scope. |
| R18 | Exclusions | met | review | docs/threat-model.md line 12 separates game deception from the shared model. |
| R19 | Input categories | met | review | docs/threat-model.md lines 10–11 and SECURITY.md §5 name the game's inputs. |
| R20 | Policy references | met | review | docs/threat-model.md lines 3–4 and 8–11 refer to numbered rules in SECURITY.md. |

#### `floor/topics/accounts.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R21 | Account policy | not applicable | nothing | README.md lines 12 and 26 describe a browser game with browser saves. No game account service is described. |

#### `floor/topics/dependencies.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R22 | Dependencies | met | check and review | SECURITY.md §§15 and 17, .npmrc and package-lock.json define installation policy. scripts/licences.json names the lock. |
| R23 | Package decisions | met | review | AGENTS.md takes floor/topics/dependencies.md §15 through the whole floor. #1022 and #1026 update existing packages. |
| R24 | Registry review | partly | review | The release record in #1069 lists the registry policy among the remaining adoption steps. |
| R25 | Package records | met | check | SECURITY.md §17 and scripts/licences.json name package-lock.json. #1026 changed it with the package versions. |
| R26 | Tool inventory | partly | review | The manifest pins the shared kit. #1069 lists the local tool inventory for follow-up. |
| R27 | Update categories | met | review | SECURITY.md §17 defines the files and .github/dependabot.yml separates npm and Actions. |

#### `floor/topics/input.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R28 | Input policy | met | review | SECURITY.md §5 adds the game-specific input policy to floor/topics/input.md. |
| R29 | Policy adoption evidence | partly | review | SECURITY.md §5 sets the local scope. #1069 lists further adoption work for this policy. |
| R30 | Saved formats | met | test and review | docs/builder-rules.md ties rules to save versions. src/game/test/save-version.test.ts is the corresponding test file. |
| R31 | Failure policy | met | review | The whole floor includes floor/topics/input.md on handling failure. SECURITY.md §5 sets the local scope. |
| R32 | Display policy | met | review | SECURITY.md §§5–6 add local display policy under the common input rule. |

#### `floor/topics/licences.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R33 | Licensing | met | check | .github/workflows/licences.yml uses scripts/licences.json. SECURITY.md §10 names the audit and notice generator. |

#### `floor/topics/protected-files.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R34 | Protected scope | met | review | SECURITY.md §3 adds the project's files to floor/topics/protected-files.md. |
| R35 | Owner approval policy | met | review | AGENTS.md imports §3 and core-manifest.md takes the entire floor. The owner approval policy therefore applies to the local additions too. |

#### `floor/topics/reviews.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R36 | Review exemptions | met | check and review | The shared review exemptions apply via §8. The project carries pr-description.yml and security-review.yml. |

#### `floor/topics/weaknesses.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R37 | Reporting | met | review | SECURITY.md has a reporting section and adopts floor/topics/weaknesses.md via the topics index. |
| R38 | Responsibilities | met | review | The adopted §9 defines the division of responsibilities. No alert or host settings review here. |
| R39 | Review policy | met | review | AGENTS.md requires shared guidelines and the floor on each review. §9 governs this case. |
| R40 | Merged work | met | review | SECURITY.md reporting section and the §9 policy cover merged work. No case files read. |
| R41 | Other merged work | met | review | The §9 policy adopted in SECURITY.md includes the other merged-code category. |
| R42 | Repeated findings | met | review | The repeated-finding rule is in the incorporated floor/topics/weaknesses.md. No incident history assessed. |
| R43 | Root cause | met | review | The shared §9 root-fix standard is in scope through SECURITY.md lines 3–4 and AGENTS.md review guidelines. |
| R44 | Classification | met | review | The shared §9 classification policy applies with docs/threat-model.md. This records policy only. |
| R45 | Host policy | met | review | The §9 host setting policy stands via SECURITY.md. Its actual host state was outside scope. |
| R46 | Escalation | met | review | docs/BUILD-PROGRESS.md names an orchestrator follow-up under §9. No operational case evaluated. |
| R47 | Private records | met | review | The private-record policy in §9 is adopted by SECURITY.md. No private record was accessed. |
| R48 | Filing responsibility | met | review | §9 assigns filing responsibility and SECURITY.md points to the reporting policy. |

#### `floor/topics/what-ships.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R49 | Distribution | met | review | SECURITY.md §7 covers browser delivery and includes the build in scope. |
| R50 | Update policy | met | review | SECURITY.md takes the entire shipping topic. .github/dependabot.yml defines the ordinary update channels. |
| R51 | Model distribution | not applicable | nothing | docs/builder-rules.md allows local models for testing only and leaves an in-game one undecided. |
| R52 | Installed programs | not applicable | nothing | README.md points to the hosted browser game. docs/for-developers.md describes local development. |

#### `floor/topics/workflows.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R53 | Workflow policy | met | review | The workflow policy applies through the whole floor. .github/workflows/core.yml binds the copy to the manifest. |

### Roles

#### `roles/adviser.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R54 | Reads at its start | met | check | core/roles/adviser.md names records, inbox and how-to-work. reading.mjs checks the start declaration. No adviser activity is inferred from the file. |
| R55 | Hands over, gets back | met | review | #1058 attributes the request to the core adviser. The project placed it in the queue through #1067. |
| R56 | It thinks with the owner and binds nothing by itself | met | review | #1058 attributes the request to the owner. #1067 and the queue assign execution to a separate lane. |
| R57 | It is the owner's, across every project | met | review | #1058 identifies a cross-project adviser task while making a local request. docs/BUILD-PROGRESS.md scopes the local follow-up. |
| R58 | It records only what the owner agreed to | met | review | #1058 carries the owner request under the issue headings and identifies its adviser source. |
| R59 | Confirming intent | not applicable | nothing | #1058 is recorded as an owner request. No unsettled adviser choice identified in that sample. |
| R60 | It writes to the owner for three things | not applicable | nothing | #1058 is an issue for a project lane. No separate adviser notification to the owner is in the record. |
| R61 | An order of the ordinary kind passes by message | not applicable | nothing | #1069 mentions resumed development without identifying an adviser relay. |
| R62 | It carries three yeses of the owner's, logged first | not applicable | nothing | #1069 records a pure sync. No extraordinary adviser consent cited for it. |
| R63 | It starts orchestrators, on the owner's word, and nothing else | not applicable | nothing | #1062 provides a lease and no evidence of an adviser starting it. No adviser start assessed. |
| R64 | It is not the way between orchestrators | not applicable | nothing | The project hand-off #1062 names its own PRs. No adviser routing work between orchestrators identified. |
| R65 | It measures before it advises on how work flows | not applicable | nothing | #1067 documents measured queue size, with no adviser recommendation in scope. |
| R66 | Each new priority is placed | not applicable | nothing | #1058 has a When heading. No new priority order by the owner identified there. |
| R67 | What the owner asks to hear of, it tracks | not applicable | nothing | #1058 requests project work. No adviser request to watch for an event identified. |
| R68 | It keeps its cache warm while the owner is likely to return | not applicable | nothing | #1062 is an orchestrator lease. An owner's adviser session timer would belong to that separate role. |
| R69 | Its hand-off stays current | not applicable | nothing | #1062 holds the project queue. The single cross-project adviser hand-off can live elsewhere under roles/adviser.md. |
| R70 | An issue for a choice names no candidate | not applicable | nothing | #1058 asks for record work. It does not ask the adviser to choose a tool or approach. |

#### `roles/auditor.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R71 | Reads at its start | met | check | reading.mjs auditor --tool codex returned the floor, auditor, how-to-work and tool files. This reading used them. |
| R72 | It reads, and changes nothing | met | nothing | Fresh reader on detached ae1e8254. #1038 implementation, publication and follow-ups remain with its builder. |
| R73 | Each answer has its evidence, on a fixed scale | met | review | The 489 keys from core-reading.mjs --rules each have a verdict, holder and evidence on the scale in core/tasks/cleaning.md. |
| R74 | It proposes a check only for a finding seen twice | met | nothing | First whole pass under #1038. No new check proposed by this reading. |
| R75 | Only counts and conclusions leave the project | met | review | core-manifest.md has no sharing slot. This reading stays with the project and treats sensitive rules as policies alone. |
| R76 | It runs on the strongest tier | met | nothing | The caller assigned this independent reader for #1038. The tasks/roles.md fallback allows the available tool's automatic selection. No independent tier telemetry. |
| R77 | Hands over, gets back | met | nothing | The #1038 builder supplied the brief and receives the ordered findings for its record. |

#### `roles/builder.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R78 | Reads at its start | met | check | AGENTS.md imports builder.md, how-to-work.md, inbox.md and work-flow.md. scripts/sizes.json lists each. |
| R79 | A session started in person with no role asks once | not applicable | nothing | #1062 records orchestrated work. #1038 has an assigned auditor. Neither is a roleless in-person start. |
| R80 | Read by task, twice | met | check and review | #1066, #1067 and #1069 list Read for it. The description workflow checks declarations, while actual reading is a session action. |
| R81 | Points of one issue, built together | not applicable | nothing | The #1062 lease covers the sampled lanes. The no-orchestrator fallback did not apply. |
| R82 | Starts the free lines where no orchestrator does | not applicable | nothing | #1062 identifies an orchestrator for the #1067 and #1069 work. |
| R83 | Hands over, gets back | met | review | #1067 records the orchestrator's order and revision reviews. docs/rounds/2026-11-19-players-screen-1.md records design and stand-in responses. |
| R84 | A builder reports its merge when it happens | met | nothing | The #1062 hand-off lists #1066, #1067 and #1069 after merge. Timing of builder messages cannot be recovered from that issue. |

#### `roles/design.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R85 | Reads at its start | met | check | core/roles/design.md names builder.md and shared/records.md. AGENTS.md points design decisions back to the design session. |
| R86 | Hands over, gets back | met | review | #1010 supplied the screen design for #1023. docs/BUILD-PROGRESS.md returns the par decision and design follow-ups. |

#### `roles/orchestrator.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R87 | Reads at its start | met | check | core/roles/orchestrator.md names roles, helpers and three shared files. reading.mjs checks the start declaration. |
| R88 | Hands over, gets back | met | review | #1062 pairs lanes with PRs including #1067. #1067 confirms the orchestrator supplied the queue order. |
| R89 | One project | met | nothing | #1062 tracks this project's queue. #1069 references the upstream trial and moves the local copy. |
| R90 | It reports where it works | met | review | #1062 keeps lane status in the project, and PRs #1066–67 keep their results there. |
| R91 | The builders | partly | nothing | At 0520e03d, core/roles/orchestrator.md:38 already asked for the builder on the first line. #1066, #1067 and #1069 name the builder elsewhere. |
| R92 | Small points of one issue that share a file go in one pull request | met | review | #1067 groups the progress-file trim, its queue links and size mark. #1038 assigns separate scope to labels and the whole reading. |
| R93 | It builds nothing itself | met | nothing | #1067 records the builder receiving the orchestrator's order, and #1069 records the orchestrator's separate verification. |
| R94 | On every wake | met | check in part | #1062 has four lease entries through 17:47 UTC on 12 December. #1069 synced the core. A lease does not evidence every wake action. |
| R95 | The scheduled look | met | check | .github/workflows/look.yml schedules the core look. The by:look issues include #1049 and #1050. |
| R96 | Hand over at once | met | nothing | #1067 released #1058 when #1069 landed. #1074 opened the same day under the #1062 hand-off. |
| R97 | A finished session is archived | not applicable | nothing | The #1062 lease records lanes. No supported session archive action was identified in this tool for this hand-off. |
| R98 | A new lane only where it merges sooner | met | check in part | #1066 and #1069 overlapped pending #1067 and both merged before it. merge-line.mjs supplies timing evidence for later choices. |
| R99 | One queue-only pull request at a time | met | nothing | #1067 gathered changes to docs/BUILD-PROGRESS.md at dd21a969. No competing queue-only PR appears in the #1062 hand-off. |
| R100 | A stalled lane | met | check in part | The lease #1062 carries the earlier #1059 trial alongside current work. core/scripts/stalled.mjs is the shared look's detector. Reassignment timing is not visible. |
| R101 | The pace is the owner's | met | nothing | #1038 records a temporary release hold, #1069 records resumption, and core-manifest.md has no standing Pace replacement. |
| R102 | Never held back in silence | not applicable | check in part | No provider warning is identified in #1062. The shared look uses stalled.mjs for work left idle. |
| R103 | One yes covers a whole job | met | review | #1069 records resumed work and the sync verification. #1067 removed the #1058 hold in the same lane. |
| R104 | Where the agents run side by side | not applicable | nothing | This audit is a delegated cloud reading. The separate side-by-side runner of tasks/ways.md is not the sampled way. |

#### `roles/reviewer.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R105 | Reads at its start | met | review | AGENTS.md and docs/review-guidelines.md require the shared and game-specific guidelines. roles/reviewer.md adds how-to-work. |
| R106 | It judges by what the change calls for | met | review | #1067 has a revision review of dd21a969 specifically against 16b14b04. #1023 adds the design reading for a numbered item. |
| R107 | Hands over, gets back | met | review | #1066 received a posted code review and records the result. #1023's round report traces design and code findings to changes. |

#### `roles/stand-in.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R108 | Reads at its start | met | check | core/roles/stand-in.md names shared/inbox.md and reading.mjs supplies that start. |
| R109 | It searches the owner's reasoning | met | review | #1021 records eleven verdicts and the conditions outstanding for #632 and #620. #1013 has the corresponding dated verdict. |
| R110 | Hands over, gets back | met | review | #1021 handed four sure yeses into the queue. #1023's round report names the stand-in's notes and action taken. |
| R111 | Clear decisions | not applicable | check in part | #1021 uses ordinary verdicts. No Taken as obvious claim in #1066–67 or #1069. pr-obvious.mjs checks a claimed exception. |

### Shared working rules

#### `roles/shared/how-to-work.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R112 | The work never waits | met | review | #1067 puts interpretations under Readings taken. Decisions left to design remain visible in docs/BUILD-PROGRESS.md. |
| R113 | A question from the owner is a question | met | nothing | #1020 labels the proposal as a view. #1021 gave it a later verdict. |
| R114 | Match effort to the task | met | review | docs/rounds/2026-11-12-split-the-big-files.md identifies the routine split lane. The separate 2026-11-12-model-trial-2.md compares item approaches. |
| R115 | A choice that one pull request cannot reverse gets a record | partly | review | docs/intent/engine-and-models/tech-stack.md records the TypeScript decision. #1069 still lists choice records as a difference. |
| R116 | A need is stated in numbers where there is one | met | review | docs/rounds/2026-11-19-phone-frames-5.md lines 16–20 give a 4 ms step budget and measure frames over 50 ms for #666. |
| R117 | Read little, print little | met | review | AGENTS.md sets a report exception and points to quiet runners. scripts/test.sh writes a log and limits terminal output. |
| R118 | No one is asked before a read | met | nothing | #1066 records checking the canonical article and 144 links. No additional project read gate in AGENTS.md. |
| R119 | Edit in place | met | review | #1066 changes the existing Arrapha reference. #1067 edits the queue and moves historical rows into the existing archive. |
| R120 | Don't loop | met | nothing | #1066 reports two stopped local attempts and the successful direct pointer check. |
| R121 | One fact, one place | partly | check and review | scripts/copies.json configures the copy check. docs/PLAY-PROMPT.md and docs/SIMULATION-PROMPT.md repeat operating instructions. See the duplication reading. |
| R122 | No description left untrue | partly | check and review | #1067 changed the queue. AGENTS.md still describes done items there, and core-manifest.md still directs the running table there despite the order-only rule. |
| R123 | Keep it lean | met | check and review | scripts/unused-code.mjs and the type check in scripts/test.sh guard unused code. #1067 removed the old table rows as it archived them. |
| R124 | Split by meaning, from the start | met | review | docs/rounds/2026-11-12-split-the-big-files.md distinguishes unrelated readers of batch.ts and identifies why state.ts stays whole. |
| R125 | Principles over rules | met | review | AGENTS.md explicitly excludes the paid-model limit from discretion. The 2026-11-19 phone report records a size-rule interpretation. |
| R126 | A project's own rules add to the core's | partly | review | docs/builder-rules.md lines 9 and 12 require measurements and completed items in the queue. core-manifest.md contains no Differences declaration for this conflict. |
| R127 | The smallest setup that tests the rule | met | review | AGENTS.md specifies smaller test games, with named replay and smoke exceptions. scripts/sim.sh carries the longer comparisons. |
| R128 | Rule files state rules | met | review | AGENTS.md points to archive items 23, 28 and 175. The original dated records remain in docs/archive/instructions/. |

#### `roles/shared/inbox.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R129 | Nothing goes to the owner to be answered | met | review | #1021 distinguishes confident queue additions from undecided ideas. #1067 returns the unresolved par choice to design. |
| R130 | A correction is marked | not applicable | check in part | #1064 reports a redirect. It identifies no correction to work introduced by a named PR. The correction form is in core/scripts/labels.json. |
| R131 | The stand-in | met | review | #1021 records certainty and decisions. #1023's report records stand-in feedback on the player-facing work. |
| R132 | Its record | not applicable | nothing | #1021 records verdicts. No subsequent owner decision on those examples was identified for matched or missed scoring. |
| R133 | Issues are the way in | partly | review | .github/ISSUE_TEMPLATE and the issue queue exist. #1036, #1037 and #1038 have no assignee in the 12 December open-issue sample. |
| R134 | Labels and openers say who wrote what | partly | check | At 18:11 UTC on 12 December 2026, 20 of 38 open issues lacked state labels and 17 lacked required sender labels. #1042 tracks the ongoing repair. |
| R135 | One current text | met | review | #1038 has a single task description and no comments at the reading. #1067 cites its progress step directly. |
| R136 | The *progress file* holds order only | partly | check and review | #1067 restored 11 issue rows and a 5,120-byte mark. The queue still has an empty results table under the local instructions in O30, O33 and O44. |
| R137 | An obvious improvement is built at once | met | review | #1064 went straight to the focused Arrapha PR #1066, with no design detour. |
| R138 | Other ideas are cheap to file | partly | review | #1021 queued four sure yeses. #1013 and #766 still lacked stand-in-yes in the 12 December sample. #1042 covers labeling. |
| R139 | Bugs don't wait | met | check and review | Commit 2c868adf links the fix for #1064 and #1066 merged it. #666 remains assigned to the phone lane. |
| R140 | The core itself | met | check and review | core-manifest.md reserves changes to the copy for sync. #1069 records the upstream trial and pure-sync verification. |
| R141 | Read every comment from the *owner's account* | met | nothing | #1067 records the owner answer on #403 and the discussion on #927. Completeness of reading is not logged. |
| R142 | Temporary orders | met | review | #1038 records the temporary hold. #1069 records resumption, with no standing Pace clause added to the manifest. |

#### `roles/shared/records.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R143 | The owner's words are kept once | partly | review | #1030 and #1031 shortened records. #1014 and #1058 still track reconciliation. docs/archive/instructions.md sets the one-copy aim. |

#### `roles/shared/review-guidelines.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R144 | Every reviewer | met | review | The first #1067 code review of 16b14b04 gave a score as required by core/roles/shared/review-guidelines.md:8–11 and core/tasks/reviews.md:122–131 at 0520e03d. See R356 for the later trial. |
| R145 | A finding names its rule | not applicable | nothing | #1067's two sampled code reviews reported no blocking finding. No rule-breaking finding identified to label. |
| R146 | A reviewer does four jobs | met | review | #1023's report distinguishes design compliance and unforeseen faults. #1067 supplies a clean review record. The four private checks cannot be inferred from a clean result. |
| R147 | Its stance is its brief's | met | check in part | Both #1067 code reviews declare regular stance. code-review-wait.mjs checks the declaration. |
| R148 | A mechanical move is read by its rule and a sample | not applicable | nothing | #1022 upgrades Vite in place. No repeated mechanical stack migration in the release sample. |
| R149 | A change that keeps the meaning is stated so | not applicable | check in part | #1069 is a pure sync. #1067 changes project progress and size marks. Neither claims the meaning-preserving exception for a local guideline change. |
| R150 | A later round | met | review | The later #1067 code review names dd21a969 against 16b14b04. |
| R151 | For every reviewer | met | review | AGENTS.md mandates both sets of guidelines. docs/review-guidelines.md adds blocking history and seat-information requirements. |
| R152 | Text users read | met | review | docs/review-guidelines.md lines 24–27 adds period voice and repetition to the shared test. The 2026-11-07 slop audits include player text. |
| R153 | A mark on what every session reads | met | check and review | #1067 trimmed the queue from 19,697 to 4,744 bytes before adding its 5,120 byte mark in scripts/sizes.json. |
| R154 | A trim is valid | not applicable | review | #1067 trimmed the queue. The release sample contains no local trim of standing rules to test for preserved meaning. |
| R155 | A brief written in a pull request | not applicable | review | #1067 and #1069 supplied a hand-off and a pure sync respectively. Neither authored a new template for handing out work. |
| R156 | A screen changed | not applicable | review | No screen PR under this requirement in the sample. #1023 predates the screen review rules. The shared guidelines now require a critique, pictures and comparison against the stated aim. |
| R157 | A rule file changed | met | review | docs/review-guidelines.md points to archive item 206 and the shared test. #1069 takes the upstream rules as a unit. |

#### `roles/shared/teams.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R158 | Who is an owner | met | review | core-manifest.md identifies the owner's account. This reading uses the single-account fallback in roles/shared/teams.md. Host write rights were not examined. |
| R159 | The higher right gives the floor's yeses | not applicable | nothing | No separate team consent case identified under the manifest account fallback. |
| R160 | Owners who disagree | not applicable | nothing | #1067 records one confirmed queue order. No disagreement between owners observed in the sample. |
| R161 | The stand-in answers for the team | not applicable | nothing | #1021 uses the owner's verdict process. No team-specific stand-in assignment established. |
| R162 | A person's approval follows the host | not applicable | nothing | #1067 is an ordinary project merge under the manifest account. No separate team approval case assessed. |
| R163 | An employer's rules come first | not applicable | nothing | core-manifest.md and AGENTS.md identify no employer rules for the project. |

#### `roles/shared/work-flow.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R164 | The next task | met | review | #1062 covers concurrent work. #1066, #1067 and #1069 opened against main while earlier work continued. |
| R165 | Lanes beside the main lane | met | review | #1066 and #1067 target main independently. Their distinct scopes are the Arrapha reference and the queue. |
| R166 | The polish lane | partly | review | The phone polish lane records unchanged play and before/after measurements in 2026-11-19-phone-frames-5.md. The per-fix picture pair is not there. |
| R167 | The owner's stop switch | met | nothing | The remote agents-stop ref was checked and absent before this reading. A check at each session's start leaves no tracked record. |
| R168 | Sessions | met | review | #1069 records baseline licence tests before and after sync. #1067 leaves a hand-off with its test status and next review. |
| R169 | A session condenses and goes on | met | nothing | #1067 supplies a Hand-off and dd21a969 a Next line. The actual reread after condensation leaves no trace here. |
| R170 | Work from `main` | met | review | #1066, #1067 and #1069 target main, each on its own branch. All three appear as first-parent merges. |
| R171 | Nothing waits silently | met | check in part | The eligible examples #1067, #1069 and #1074 show their waits. #1025 opened under release 5, before the declaration was required. |
| R172 | A description is written in as few edits as the work allows | met | nothing | #1070 and #1072 show the short draft form. #1067 shows a full hand-off with later status. Edit counts cannot be reconstructed from final bodies. |
| R173 | Push after every commit | met | check in part | The five newest non-merge commits through ae1e8254 each have a Next line. stalled.mjs reads that evidence. Push timing remains unverified. |
| R174 | Updates, Dependabot and CodeQL | met | check | .github/dependabot.yml and .github/workflows/codeql.yml and versions.yml cover all three paths. |

### Bugs, choices and cleaning

#### `tasks/bugs.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R175 | A bug is made to happen before it is mended | not applicable | check in part and review | No eligible bug fix in the sample. For later qualifying fixes pr-bugs.mjs:40–41 checks for a changed test or an explanation. Review assesses reproduction. |
| R176 | A bug is mended at its cause | not applicable | check in part and review | The redirect fix #1066 predates this form. For eligible fixes pr-bugs.mjs:38 checks for a cause and review assesses the diagnosis. |
| R177 | A bug's siblings are looked for | not applicable | check in part and review | #1066 predates the requirement. For eligible fixes pr-bugs.mjs:39 checks the declaration of related cases. Review judges the search. |
| R178 | What let a bug through is named | not applicable | check in part and review | No qualifying example after the sync. For eligible fixes pr-bugs.mjs:42 checks the heading on what let the bug through. Review assesses the three answers. |
| R179 | A bug report says how to make it happen | met | review | #1064 uses the observed, expected, reproduction and environment sections in .github/ISSUE_TEMPLATE/bug_report.md. |

#### `tasks/choices.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R180 | A choice that is hard to undo gets a record | partly | check in part | docs/intent/engine-and-models/tech-stack.md documents the 2026-10-21 engine decision. No project heading beginning `## Choice` exists at ae1e8254. See the standing choices below. |
| R181 | criteria first | not applicable | nothing | #1020 is a view deferred in #1021. No fresh choice of stack in this reading. |
| R182 | a long list before the options | not applicable | nothing | #1020 raises candidates without adopting one. The retrospective record has separate requirements. |
| R183 | a drop says whether it rests on a fact | not applicable | nothing | No new option elimination in #1020 or #1021. The October engine decision predates adoption. |
| R184 | what a standard mechanism gave | not applicable | nothing | #1020 remains deferred. No new hard-to-reverse choice for which to compare a standard mechanism. |
| R185 | the same trial for each option kept | not applicable | nothing | #1024 and #1025 compare balance work in one existing stack. They are not a trial of permanent technology. |
| R186 | popularity only for what it buys | not applicable | nothing | #1020 remains a view. No new stack record weighing popularity. |
| R187 | the blind pick | not applicable | nothing | #1020 deferred by #1021, so no new retained technology options to rank blind. |
| R188 | the case against | not applicable | nothing | #1021 keeps the stack suggestion for later. No fresh choice to argue against. |
| R189 | two providers where two are at hand | not applicable | nothing | #1020 records an idea, with no new hard-to-reverse choice under judgment by providers. |
| R190 | the judgment | not applicable | nothing | #1021 defers #1020. No fresh selection for a separate judge. |
| R191 | the pick | not applicable | nothing | docs/intent/engine-and-models/tech-stack.md records an existing choice. No replacement was adopted in #1020. |
| R192 | A choice of stack ends with what the core cannot read in it | not applicable | check in part | No new stack selection record in the tree. core/scripts/choices.mjs checks the closing disclosure on additions. |
| R193 | The choices a project already made are recorded too | **not met** | check in part | #1069 flags choices. No `## Choice` heading outside core/ for the existing engine, UI, storage or build stack. #1050 is the first audit lane. |
| R194 | What reopens a choice | not applicable | check in part | There is no standing project choice record to reopen. #1020 is an unadopted suggestion. |
| R195 | its sign trips | not applicable | check in part | No project Reopens it or Trips when choice record. look.yml can act on such a sign when recorded. |
| R196 | the pass twice a year | not applicable | check in part | No first project record date from which to time the six-month pass. The scheduled look exists. |
| R197 | When a feature may leave the stack | met | review | #1023's seat and screen work stayed in the TypeScript packages described in docs/for-developers.md. |
| R198 | A split between languages is decided at the start where it can be | not applicable | nothing | This is an existing browser game. The earlier language change is dated in docs/intent/engine-and-models/tech-stack.md. |
| R199 | The session decides, tells the owner, and asks in two cases only | not applicable | nothing | #1021 defers #1020. No new permanent technology choice referred for approval. |

#### `tasks/cleaning.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R200 | The state of a codebase sets the dose | met | check | #1049 reports 540 listed out of 8,364 measured, in debt, and a 30-day share of 0 of 89. The current baseline also has 540 entries. |
| R201 | How cleaning is done | met | check and review | #1065 starts with three tests on the report reader. #1062 records byte-identical replay comparison. The cleanup is still a draft at this reading. |
| R202 | worst first | met | review | #1049 lists brain.ts among the files with high churn and debt. Its learn entry in checks/shape-baseline.json has 128 branches. |
| R203 | where the work is | met | review | #1062 places script-king work beside ongoing item 18 measurements. docs/BUILD-PROGRESS.md also names weaker script use as an item 18 concern. |
| R204 | safe first | met | test | #1065 explicitly starts by pinning how a script king reads reports with three tests. No baseline reduction claimed on main. |
| R205 | in stages, where the refactor is large | not applicable | nothing | #1065 describes a focused split. No temporary bridge introduced there. |
| R206 | Switching platform-specific packages | not applicable | nothing | #1065 concerns bot logic. It proposes no platform package replacement. |
| R207 | The audit's reader has a fixed brief and fixed questions | met | review | #1050 is the scheduled code audit. #1062 links the independent reading to draft #1071. The report is still in flight. |
| R208 | The brief | met | review | #1050 and #1013 are paired in #1062 for the independent reading and its report. The accepted question set is in tasks/cleaning.md. |
| R209 | In the core's own repository | not applicable | nothing | core-manifest.md takes the core as a copy. This is a game project. |
| R210 | A limit on its own proposals | not applicable | review | No new check proposed here. The code audit's separate proposals await the #1071 record. |
| R211 | A project is read against the core once, then for what each release changes | met | check in part | #1038 requests the first reading, core-reading.mjs currently returns 489 rule keys. The builder records this reading with its report. |
| R212 | Its question, for each rule it is given | met | review | Every key from the fixed copy is the subject of a verdict, its holder and evidence in this reading. |
| R213 | The reading asks what a project holds twice | met | check and review | twice.mjs --all returned 402 candidates at ae1e8254. The second part of this reading covers them and project rules and checks by meaning. |
| R214 | Sources of coverage | met | check in part | #1038 specifies core-reading.mjs --rules, a source that follows the pinned manifest and modules. This pass uses its output. |
| R215 | An inventory or an audit is challenged once for what it missed | met | review | The independent reading of the first draft is recorded under Readings taken. #1071 also records its challenge. |
| R216 | A pass is a sweep | met | review | This pass uses the counts from core-reading.mjs --rules and twice.mjs --all. Their two ordered series supply the rows. |
| R217 | The state report leads with the outcomes | met | check in part | The scheduled look published the November and December reports in #1045 and #1054. Both lead with the five outcomes, identify missing measures, give ranges and longer periods for small counts, then show cost. No active stack move was identified. |
| R218 | No process number is a builder's goal | met | review | #666's 4 ms map work targets player-visible delay. #1049 shows the cleaning share as a report. No builder quota on those examples. |
| R219 | When to split | met | check and review | scripts/sizes.json sets the split mark at 51,200 bytes. The 2026-11-12 split report records why state.ts stays whole and batch.ts splits. |
| R220 | A cut or a join lowers the total read | not applicable | nothing | #1069 syncs an upstream copy. This rule covers restructuring the core's own rule files upstream. |
| R221 | A role's start holds what any of its tasks can break | not applicable | nothing | The start files under core/ arrive with #1069. Their upstream allocation is outside a project reading. |

### Code and acceptance

#### `tasks/code-shape.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R222 | Never worse | met | check | copies.yml runs the shared shape check. checks/shape-baseline.json lists 540 entries, including 393 functions and 141 cycle edges. |
| R223 | Only the owner turns the shape check off | met | check | checks/shape.json and the default check are present. core-manifest.md has no opt-out row. |
| R224 | Each project names its systems, under the same domains | **not met** | check in part | checks/shape.json has an empty systems object. docs/for-developers.md describes five packages without the configuration's domains, dependencies or entrances. |
| R225 | Between systems, absolute for new code | partly | check | Engine purity lint and package exports stand. With no systems in checks/shape.json, the check cannot enforce their entrances or allowed dependencies. |
| R226 | Portable by default | partly | check | eslint.config.js keeps platform calls out of engine code. No platform domain or package declarations in checks/shape.json for the web and Node surfaces. |
| R227 | One program by default | partly | review | docs/for-developers.md describes a browser worker and Node workers. Their runtime choices are not yet in standing choice records. |
| R228 | A boundary that crosses a repository or a process has a contract | partly | review | src/web/src/session/protocol.ts defines worker messages. Its ToWorker contract has no visible protocol version and no identified shared version test. |
| R229 | Data is checked once, where it enters the program | met | review | SECURITY.md §5 names entry policies. docs/intent/engine-and-models/tech-stack.md describes one source for schemas. Only policy was assessed for input handling. |
| R230 | The build draws a boundary where it can | met | check | src/engine/package.json exports only its index. src/web/src/session/protocol.ts imports through the workspace package names. |
| R231 | Adding a thing of a known kind touches one place | **not met** | nothing | src/engine/src/model/command.ts has multiple command kinds. checks/shape.json has no system with a kinds entry. |
| R232 | A task names the systems it opens | **not met** | nothing | The idea template .github/ISSUE_TEMPLATE/feature_request.md lacks a Systems line, and no systems are configured for authors to name. |
| R233 | A function is held to three marks | met | check | checks/shape-baseline.json lines 1228–37 list lines, depth and branches separately for brain.ts functions. |
| R234 | No layer without a second use | met | review | src/game/src/human-seat.ts and the baseline and script leaders under bots/ independently implement ISeat. |
| R235 | Calls go one way through a hierarchy, and a generic earns its place | met | review | src/engine/src/core/seq.ts explains port comparison semantics. `Cmp<T>` is used for both number and boolean. Seat classes implement the shared interface directly. |
| R236 | Code is written for a person to read | met | review | src/engine/src/turn/standing.ts opens with responsibility and the distinction from scheduled plans. The split report identifies that distinction for readers. |
| R237 | A job a maintained package does is done by it | partly | review | scripts/unused-code.mjs uses the TypeScript API. src/batch/src/options.ts implements argument parsing by hand. Assess Node util.parseArgs against its game options in the cleaning audit. |
| R238 | A port or a rewrite states what it keeps | met | test and review | docs/for-developers.md records ported tests and replay fixtures. src/engine/src/core/collections.ts explains why enumeration order must survive the port. |
| R239 | A new project starts as rules with no screen | met | review | The first history entry is Milestone 1, deterministic engine, map and adjudicator. Spectator UI enters at milestones 2–3. |
| R240 | How strong the tests are is measured on the lines a pull request changes | **not met** | nothing | core-manifest.md has no mutation tool row. pages.yml runs Vitest directly. #1069 lists the strength work as outstanding. |
| R241 | A test taken out or weakened is said | met | check and review | checks/shape.json declares test globs. The reusable pr-description.yml routes to the core checks including weakened.mjs. Local lint also rejects skipped tests. |
| R242 | Near-copies are reported | met | check | .github/workflows/copies.yml names scripts/copies.json with source globs and a baseline. scripts/test.sh runs the same reader. |
| R243 | A part whose gaps repeat is read for its whole input | not applicable | nothing | The #1064 redirect example is a single defect. No third filed input-kind miss on that part identified in the sample. |
| R244 | A comment says why the code is so, never what changed | partly | check and review | src/engine/src/core/collections.ts explains enumeration order. src/game/src/minds.ts lines 2–3 still include an item and change date alongside rationale. |
| R245 | What has no mark here | met | review | The 2026-11-12 split report considers the shared state.ts lookup functions and declines a split solely because of fan-in. |
| R246 | What the check reads | met | check | checks/shape.json excludes the core. checks/shape-baseline.json records JavaScript, JSX, Python and other reader names and findings. |

#### `tasks/done-when.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R247 | An entry says how done will be judged | partly | check in part | .github/ISSUE_TEMPLATE/feature_request.md asks for a solution and rough cost. It lacks Done when, Proof, Out of scope and a feature-kind prompt. |
| R248 | Where an entry has none, the builder writes them before any code | not applicable | check in part and review | No qualifying feature issue in the sample. #1023 predates the condition on the base at opening in pr-description.mjs:141. The description check reads the criteria and review judges when they were written. |
| R249 | The builder proves the change by using it | not applicable | check in part and review | The same condition as R248 excludes #1023. For eligible features done-when.mjs checks the report of use against each condition. Design review judges the proof. |
| R250 | No more than the change needs | not applicable | check in part | No feature with the formal Done when lines in the recent PR sample. The inherited done-when.mjs limits the count when supplied. |
| R251 | Questions before a larger feature | met | nothing | The design session supplied the multipart screen plan in #1010 before #1023. Private question order is not verifiable in the project. |

### Game design

#### `tasks/game-design.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R252 | The computer players never know who is a person | met | test and review | Design pillar 7 gives every seat the same interface. src/game/test/bot.test.ts line 77 checks that the same view yields the same orders. |
| R253 | The computer players never cheat | met | test and review | docs/review-guidelines.md requires review of each seat's knowledge. src/engine/test/view-timing.test.ts line 123 checks older reports and src/web/test/season-brief.test.ts compares views. |
| R254 | What must be remembered is decided once for each game | partly | test and review | The game in one page discusses character memory. leader-memory.test.ts covers summaries. An explicit decision on whether player recall is a skill is still missing there. |
| R255 | Using a feature must pay, measured three ways | partly | review | docs/rounds/2026-11-12-balance-pass-f3-rest.md:14–18 estimates the effect of chance from matched runs. The queue still calls for always-use scripts and a standing threshold. The comparison also needs rare cases replayed with and without use, and opponents playing each counter (core/tasks/game-design.md:36–37). |
| R256 | Standing measures from the simulations, for every game | partly | review | src/game/src/batch-report.ts counts wins and time to first fall. The F3 reports lack the complete five targets, including idle turns and whether one sensible move remains. |
| R257 | No feature only people use | partly | test and review | src/game/test/vassal-play.test.ts and languages-play.test.ts exercise script play. The F3-rest report still records unpaid features and #980 remains open. |
| R258 | No rule untaught | met | test and review | docs/design/01-rules-as-implemented.md lines 59–84 connect resolution and refusals to the rulebook. README.md directs players there. |
| R259 | Teaching has an order | partly | review | docs/design/62-the-players-screen.md offers a smaller first game and an ordered brief. No target or observed time to the first real choice on the game page. |
| R260 | A loss explains itself | met | test and review | StandingsPanel.tsx gives final scores and history. src/engine/test/battle-reason.test.ts and docs/design/01-rules-as-implemented.md cover explanations of failed moves. |
| R261 | Strong computer players | met | test and review | src/game/test/bot.test.ts covers distinct characters. The 2026-11-12 F3-rest report records trials of changes to play. The first game changes setup, keeping the rules. |
| R262 | A game whose rules are given is built as given | not applicable | nothing | README.md describes an original experiment. docs/intent/overview/design-pillars.md defines the project's design, with no imported traditional ruleset. |
| R263 | Real costs | met | review | The game in one page, Hard acts, allows costly choices. The 22-harvests-and-answers note explains how winter risk depends on supplies. |
| R264 | No solutions, only trade-offs | partly | review | The use-against-ignore archive has wins and reversals, including winter and trade. The missing always-use comparison leaves dominance untested. |
| R265 | Reality first | met | test and review | docs/review-guidelines.md requires dossier support. src/engine/test/history-anchors.test.ts checks the links to that record. |
| R266 | Effects from causes, as deep as pays | met | test and review | docs/design/22-harvests-and-answers.md derives harvest from hands and seasons. src/engine/test/people.test.ts line 93 checks resulting scarcity. |
| R267 | Player choices | met | review | docs/design/22-harvests-and-answers.md:39–44 describes the choice to carry food before variable winter losses. |
| R268 | Chance comes before the choice where it can | met | review | src/engine/src/turn/people.ts:360–385 draws floods before flood season and drought before the next year. Holders hear at the draw, before food and tax choices. See docs/design/19-people-at-home.md:82–87 and docs/design/22-harvests-and-answers.md:26–32. |
| R269 | Different data, same rules | met | test and review | The first game changes absent powers in rules/first-game.ts. docs/design/62-the-players-screen.md retains the full game's rules. first-game-settings.test.ts checks the result. |
| R270 | The order of resolution never decides | met | test | src/engine/test/adjudicator.test.ts lines 22 and 86 resolve tied simultaneous moves symmetrically. season-order.test.ts separately covers a player's listed order. |
| R271 | Everything new belongs | partly | review | #1023 feeds a shared season brief to the model and screen. checks/shape.json still lacks the dedicated computer-players system and entrances. |
| R272 | Every game says what it is for, on one page | partly | review | docs/intent/overview/the-game-in-one-page.md gives orders and worked examples. The victory test, experience targets, recall decision and first-choice timing are not gathered there. |
| R273 | A game takes each kind that is true of it | partly | review | README.md and design-pillars.md establish a designed simulation with model seats. The game page does not list its applicable kinds together. |
| R274 | A game's copy of a rule of its kind goes at the sync that brings it | met | review | The 2026-11-10 shared-core report documents removing shared wording. The design pillars refer to the core for model facts while retaining game-specific seat requirements. |
| R275 | Every stage is a game | met | test and review | #1023's report records eight complete first games and six unchanged full games replayed by seed. |
| R276 | The first stage is the loop alone | met | review | The first two git subjects introduce deterministic resolution, then seats and spectators. Model players followed in milestone 4. |
| R277 | No stopgaps | met | review | docs/builder-rules.md pairs tax with hunger. docs/design/22-harvests-and-answers.md describes the linked food and tax effects. |
| R278 | Numbers are first guesses until play tunes them | met | review | The builder rules reserve tuning for item 18. #1023 reports eight city-state winners and passes the opening to that balance lane. |
| R279 | Facts and wording | met | review | Design pillar 6 and Models only where they matter separate seat decisions from engine facts. docs/design/04-models.md explains the roles and fallback. |
| R280 | Play that is measured and play that entertains are told apart | met | review | core-manifest.md restricts measurement to script kings and characters. docs/builder-rules.md excludes free local model tests from balance measurements. |
| R281 | In a game played online, everything new works online | not applicable | nothing | README.md describes local browser games and docs/for-developers.md the worker architecture. No shared online multiplayer round in scope. |
| R282 | Players always play the newest version | partly | test and review | App.tsx announces new rules and defers them during play. save-version.test.ts line 49 explicitly refuses earlier versions. Progress queues continuation with a log entry. |
| R283 | Same seed, same game | partly | test | #1023's replay trials and save version 96 cover script play. docs/BUILD-PROGRESS.md still queues every input and model answer with model and prompt versions. |
| R284 | The polish lane | partly | review | The phone frames reports measure Fast and unchanged play. The joint whole-game top-speed watch at both sizes is absent from the latest phone report. |
| R285 | Readable by every player | met | test | The 2026-11-19 screen report lines 15–18 and src/web/test/season-brief.test.ts compare the player's and model's ordered brief. |
| R286 | A game's own scene is no desktop program's window | not applicable | nothing | README.md describes a browser game. There is no native desktop window in this sample. |
| R287 | How a game answers a player | partly | review | #1023 and the phone reports address feedback. core-manifest.md has no screen checks row. The following rows distinguish the observed gaps. |
| R288 | Every action is answered within a tenth of a second | partly | review | docs/design/60-the-phones-frames.md measures frame delay. No end-to-end 100 ms input acknowledgement result is reported. |
| R289 | An effect is sized to the event and returns to rest | partly | review | src/web/src/styles/playback.css ends scene effects and handles reduced motion. Timing uses local values without a declared common motion scale. |
| R290 | The display is judged over the busiest scene | partly | review | src/web/shots.mjs:15–50 captures the opening map and later play at two sizes. No fixed busiest scene with a readability comparison was identified. |
| R291 | A player's settings are remembered | partly | test | src/web/src/audio/settings.ts stores separate volumes. audio-settings.test.ts tests defaults. No full remapping, text-size, effect and reopen coverage identified. |
| R292 | Nothing is told by sound alone | met | test and review | docs/design/45-the-music-and-the-sounds.md lines 174–200 derives event sounds from events the seat saw. audio-mix.test.ts checks the seat scope. |
| R293 | Sound has jobs | partly | test and review | audio-mix.test.ts lines 15 and 38 limit simultaneous sounds and put both layers under music. The design note lacks a three-job cue list and audibility check. |

### Hosting, releases and planning

#### `tasks/github-calls.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R294 | What stands in when a part of GitHub cannot be reached | met | nothing | #1066 and #1069 say what could not be read or run and list the alternative checks. The inbox remains on GitHub. |

#### `tasks/helpers.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R295 | Parallel and independent | not applicable | nothing | #1067 reports no helpers. The builders in #1062 run separate lanes. |
| R296 | Competing approaches | met | review | docs/rounds/2026-11-12-model-trial-2.md assigns two independent variants the same brief and matched seeds. #1024 and #1025 are the pair. |
| R297 | Bulk to brief | not applicable | nothing | No bulk lookup helper in #1067 or this reading. The builder assigned a separate auditor. |
| R298 | Fresh eyes | met | review | #1023 records independent design and stand-in readings. This #1038 pass has an independent reader. |
| R299 | A brief is written as a rule is | met | review | The trial-2 brief names the two roles, the numbered item, the common starting point, the measurement and why it is needed. |

#### `tasks/hosts.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R300 | One layer knows no host | met | check | scripts/test.sh invokes the core checks on local files, and .github/workflows/copies.yml supplies host events and inputs. |
| R301 | Each host's part | met | review | core/tasks/github-calls.md gives the GitHub operations. The local .github/workflows/ jobs reference the shared host workflows. |
| R302 | Proven host by host | met | check | The project uses GitHub, the proven host named in tasks/hosts.md. #1069 records four host shards and a completed sync. |
| R303 | What users get is published only from a green default branch | partly | check | pages.yml publish waits for build, checks and smoke. The rest of the project's workflows run separately. site-publish.sh compares published ancestry. No users get slot records a green-only transition. |
| R304 | Ready pull requests merge in a line | met | review | #1067's hand-off records order with the dependency update. Its last queue edit dd21a969 waits for #1069 to merge. |
| R305 | The merge line follows the host | met | review | #1062 and #1067 identify the manual merge order. This reading makes no claim about host queue settings. |
| R306 | Where the front waits behind the cap, runs far from their turn are cancelled | not applicable | nothing | No front job blocked by a host concurrency cap in the #1067 record. pages.yml also replaces superseded runs of one PR. |
| R307 | Where the proof is billed, an owner is told what can be done | not applicable | nothing | The manifest and #1069 supply no billed-proof determination. No billing records were examined. |

#### `tasks/keeps-working.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R308 | Undo first | not applicable | check in part | #1064 was a redirect report. The sampled merges contain no rollback of a failed new release. |
| R309 | The released product is checked where it runs | **not met** | nothing | src/web/smoke.mjs serves local dist before publication. The publish job ends with site-publish.sh, without a live check of the released game or an older save. |
| R310 | Saved data outlives every version | partly | test | src/game/test/save-version.test.ts checks version 96. Its line 49 expects older games to be refused. docs/BUILD-PROGRESS.md queues continuation under newer rules. |
| R311 | An error is mended, passed on or shown, never swallowed | partly | review | src/web/src/ui/ErrorScreen.tsx presents failures with recovery. The project checks directory has no baseline of permitted ignored errors. |
| R312 | A failure can be replayed from what it left | met | review | src/web/src/ui/ErrorScreen.tsx lines 42–55 and 79–102 put the build, rules version, seed and season in a report with a copy button. |
| R313 | The product shows its version, and says what changed | partly | review | ErrorScreen.tsx line 55 includes build and rules numbers. App.tsx announces a new version without explaining the release's user-visible change. |
| R314 | A new version reaches its users, and a step of a release passes or fails | not applicable | nothing | README.md offers a web page, explicitly excepted here. Browser update handling is assessed under game-design. |
| R315 | A save never leaves half a file | met | review | src/web/src/session/storage.ts lines 28–40 writes the game log as a whole in one IndexedDB transaction. |
| R316 | Speed has a budget that never gets worse | partly | review | docs/design/44-the-crash-and-speed.md lines 84–90 set a 50 ms frame threshold and soak method. No project speed budget or complete regression baseline for launch and turn time. |
| R317 | An optimisation shows its numbers, measured first | met | review | 2026-11-19-phone-frames-5.md lines 16–20 and 47–71 reports measured slow steps, comparison runs on the same profile and behaviour tests. |

#### `tasks/moves.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R318 | What the project would be built on today | **not met** | nothing | #1020 records a view. #1069 identifies choices as pending. No standalone present-day judgment and separate migration cost in the project choice records. |
| R319 | Staged moves and exceptions | not applicable | nothing | #1021 defers the #1020 stack suggestion. No adopted new move to split or cap. |
| R320 | Every move passes the same gates | not applicable | nothing | #1022 updates Vite. The switch from C# to TypeScript in item 5+ was already complete before this core rule. |
| R321 | A move has an end and states its cost | not applicable | nothing | No active stack move in docs/BUILD-PROGRESS.md. The old conversion is in design history. |
| R322 | A trial of a maintained tool replays the part's past bugs | not applicable | nothing | #1024 and #1025 compare builders on the same game change. No proposed replacement tool trial in that pair. |

#### `tasks/planning.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R323 | From an outline to a queue, one procedure | not applicable | nothing | The existing game's outline predates the rule. #1067 trims its queue, with no new cross-milestone design handed over. |
| R324 | Milestones, named in order | partly | review | docs/BUILD-PROGRESS.md orders numbered items but lacks Milestone issue headings. core-manifest.md does not designate another milestone unit. |
| R325 | The pull request that takes out a milestone's last line reaches it | not applicable | check in part | #1067 removes no named milestone heading. The shared description check uses milestones.mjs where headings stand. |
| R326 | The owner's notes are gathered at a milestone | not applicable | nothing | #1067 is a queue migration without a milestone close and #1023 ends one part of item 18b. |
| R327 | Choose work before starting builders | met | review | #1062 records work on the failing links job #1052 and the active balance question #1028. #1067 reports the queue's free lines. |
| R328 | Order of merges | met | check in part | docs/BUILD-PROGRESS.md orders item 18 merges and allows 18b alongside. #1024 and #1025 are separate concurrent trials for one merge. |
| R329 | Every merge leaves `main` releasable | not applicable | nothing | core-manifest.md has no releasable main setting of yes. The live publication requirements remain in hosts. |
| R330 | A pull request that completes its line's issue closes it | not applicable | check in part and review | No qualifying case. The base of #1066 and #1067 lacked LINE_SINCE. pr-description.mjs:155–156,262 and pr-line.mjs check later descriptions. Review determines whether the issue is complete. |
| R331 | Finding out is a task of its own | met | review | The queue limits #1028 to measurement and gives the par decision to design. Its investigation is separate in #1063. |
| R332 | Each entry of a busy record stands in a file of its own | partly | review | docs/rounds/ normally separates reports. On 13 November #1004 and #1005 added entries to 2026-10-31-polish-lane.md:112–113. On 14 November #1009 and #1010 added 21 and 34 lines to docs/archive/instructions/2026-11-14.md. Both meet the one-week test within 31 days (core/tasks/planning.md:149–162, sync note 741). |
| R333 | A task finishes under the copy of the core it began with | met | nothing | #1069 records the immediate floor sync. #1062 notes builder notification and #1067 records the release-9 verification of its final revision. |

#### `tasks/repositories.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R334 | The manifest says where the core's copy is | met | check | core-manifest.md pins dab15ba0 under core/. .github/workflows/core.yml checks the copy. |
| R335 | A repository may take the core through a dependency that carries it | not applicable | nothing | core-manifest.md names a direct copy. No carrier library is involved. |
| R336 | Before a split, one repository | met | review | src/engine, game, llm, batch and web share the root package-lock.json and one repository. |
| R337 | The core's files are in the checkout when a session starts | met | check | core/floor/security.md, roles and tasks are tracked at ae1e8254. AGENTS.md points to them directly. |
| R338 | A session that cannot read its floor does nothing else | met | nothing | This reading opened core/floor/security.md before assessing the project. The unavailable-floor contingency did not arise. |
| R339 | Proving tool support | not applicable | nothing | The floor is already in the direct checkout. No tools depend on reading a library-carried copy. |
| R340 | What stays with each repository | met | review | docs/BUILD-PROGRESS.md and issues #1038, #1050 and #1054 keep planning, audit and state work in this repository. |

### Reviews and staffing

#### `tasks/reviews.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R341 | Review types | met | review | #1067 has the relevant code and security verdicts. #1023 had design and stand-in feedback under the earlier rules. The sample contains no screen change subject to the newer critique. |
| R342 | Ask by the first way there is | met | nothing | #1067 records a posted Codex revision review. #1023 used the host request. Available paths at each historical request are not recorded. |
| R343 | One review session a revision, Codex the second | met | review | #1067's dd21a969 revision has separate code and security comments three seconds apart. Session identity cannot be established from the record. |
| R344 | A review's stance follows the kind of change | met | review | #1067's two code reviews say regular for the routine queue trim. No competing-approach claim in that PR. |
| R345 | No sign in about 5 minutes, no finished review in about 20, or an answer that is not a review | not applicable | nothing | The #1067 revision received both answers at 17:19 UTC on 12 December. No unanswered-review fallback claim there. |
| R346 | A review already running is waited for | met | check in part | The #1067 code review and security reply on dd21a969 preceded its 17:39 UTC merge. security-review.yml uses the core status check. |
| R347 | A late review is still read | met | check in part | look.yml runs the core look, whose late-review path is named in roles/orchestrator.md. No unresolved late finding observed on #1067. |
| R348 | A reviewer, the security reviewer too, that gave the last three PRs it was asked on no review | not applicable | nothing | #1066, #1067 and #1069 record received review results. No three-miss bypass was invoked in those descriptions. |
| R349 | Security | met | check and review | AGENTS.md imports §8 and the project uses .github/workflows/security-review.yml. #1069 records the automatic review. Administrative evidence only. |
| R350 | Root cause review | not applicable | review | No root-fix claim was assessed. The §9 policy and shared review brief govern such a case. |
| R351 | What a posted review stands for | met | check and review | The #1067 revision comments both name the whole dd21a969 commit and the earlier base. They cover the last queue edit. |
| R352 | Review of fixes and light changes | met | review | The #1067 follow-up gives both verdicts on the exact revision. #1023 records four code findings checked and fixed. |
| R353 | A fix of a nit gets no new review | not applicable | nothing | The #1067 revision changed the #1058 release hold. It received a fresh reading and did not claim a nit exception. |
| R354 | A pull request of the *progress file* alone needs no review of its own | not applicable | check in part | #1067 also touched the archive table and scripts/sizes.json. The exemption did not apply and the PR received reviews. |
| R355 | What a posted review declares | met | check in part | The 17:19 UTC comments on #1067 name kind and commit and declare no blocking and no other findings. |
| R356 | A routine pull request's reviews leave the score out, on trial | met | review | The later regular review on dd21a969 in #1067 omitted the score under the release 9 trial. The earlier score belonged to the previous rule (R144). |
| R357 | The design check | met | review | #1023 and its linked 2026-11-19 report name a fresh design checker, its findings and disposition. |
| R358 | It goes down the lines | not applicable | nothing | No formal Done when entries in #1023. The line-by-line design check trigger is absent. |
| R359 | It asks whether the approach was known | met | review | The trial-2 brief identifies what the first comparison could not settle and starts a matched comparison in #1024 and #1025. |
| R360 | When a PR passes | met | review | #1023's report records all four code findings fixed with tests. The #1067 final code review declared no blocking point. |
| R361 | A finding that does not block starts no round | met | review | #1023's report leaves future-screen work to the named later part. #1067's second review follows a changed queue hold. |
| R362 | Cleared reviews end the edits | met | check in part | #1066's reviewed 2c868adf is its merged branch head. #1067's last reviewed head dd21a969 also merged without another edit. |
| R363 | Rounds end | met | review | #1067 has two distinct reviewed heads, with one code response for the later change. No draft-reset loop evident. |
| R364 | Loops end by themselves | not applicable | nothing | Only two reviewed heads appear in #1067. The fourth-round rule did not apply. |
| R365 | A pull request's rounds are read while it is reviewed | not applicable | check in part | #1067 does not reach the fourth round. The scheduled look uses stalled.mjs for that case. |
| R366 | The fallback reviewer's brief | met | review | core-manifest.md names The game in one page as the review reference. docs/review-guidelines.md lines 3–8 couples it to both sets of guidelines and the local dossier addition. |
| R367 | One fallback reviewer a pull request | not applicable | nothing | #1069 is a pure sync. #1067's revision comments make no request for repeated fallback sessions. |
| R368 | A finding seen twice becomes a check | not applicable | check in part | The #1067 reviews have zero findings. No second Rule declaration in this sample. review-record.mjs handles a repeat. |
| R369 | A finding named a missing check is filed as one found twice | not applicable | nothing | No Job marked next check in the #1067 review comments. No such filing trigger identified. |
| R370 | The reviewers are tested | not applicable | nothing | The shared staged review case is due in the core repository under roles/orchestrator.md. This game's look tracks its local tasks. |
| R371 | The order follows cost | partly | review | The shared stage-order.mjs is present. pages.yml starts PR work on opened and synchronize, without a `ready_for_review` event or draft guard. |
| R372 | The session's own run comes first | met | review | #1066 records 14 local tests and the links run. #1067 distinguishes its local checks and timeouts from the four host shards. |
| R373 | A check that asks a small model is measured before it binds | not applicable | nothing | The PR checks in .github/workflows/ and scripts/test.sh list no small-model decision gate. |
| R374 | Review in the background | met | review | #1023 records the design-copy reread and review changes. #1069 documents the manual pure-sync route. |
| R375 | Each PR has the headings | met | check | #1066, #1067 and #1069 have both headings, README status and the explicit absence of a cost line. |
| R376 | An exemption leaves a mark | met | check in part | #1069 explains the pure-sync exemption. #1066, #1067 and #1069 each say the cost script printed none. |

#### `tasks/roles.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R377 | The roles, by what they do | met | review | #1062 assigns lanes, #1069 records separate sync proof, #1023 records the design reading and #1038 requests a fresh auditor. |
| R378 | A file for each role | met | check | The role files under core/roles/ each have a start. reading.mjs auditor --tool codex supplied the expected auditor list. |
| R379 | Tools are preferences | met | nothing | core-manifest.md sets no Tools override. #1067 used Codex and #1023 had a design reviewer. Tool availability at the time is not recorded. |
| R380 | No session reviews its own work | met | nothing | #1023 explicitly reports fresh design and stand-in sessions. #1069 names separate orchestrator proof. A shared posting account cannot establish identity. |
| R381 | Tiers and effort | partly | review | core/tasks/roles.md:60–63 already asked for tool, model and effort at 0520e03d where no tier map applies. #1066, #1067 and #1069 identify Codex alone. |
| R382 | Planning design | not applicable | nothing | core-manifest.md names script kings' planning. #1066, #1067 and #1069 affect other work. |
| R383 | Escalation | met | nothing | #1066 changed approach after two stopped local runs. No third pass with the same method or unsupported escalation shown. |

### Screens

#### `tasks/screens.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R384 | Whom it binds, and when | met | review | AGENTS.md directs screen work to polish and review. #1023 documents the screens changed, with later parts listed separately. |
| R385 | A direction, stated once, before any screen | partly | review | app.css opens with the museum-map palette and README.md names phone-first play. No recorded direction choice with one comparison screen identified. |
| R386 | One system | partly | review | app.css centralizes role colours. Lines 177–185 and 207–217 set local type and spacing values, with no unified scales in the manifest. |
| R387 | Hierarchy | met | review | GameChoice.tsx presents the first game first. Home.tsx line 661 marks the start button as primary. #1023 records before and after. |
| R388 | Restraint | met | review | The 19 November screen report, lines 15–18, explains how the brief’s icons and text link to a place and a response. |
| R389 | Real content and every state | partly | review | src/web/shots.mjs:15–50 shows actual play at several zoom levels. The examples lack a common inventory of reachable states and difficult content. |
| R390 | Motion with a purpose | partly | review | playback.css lines 18 and 27 support reduced motion. src/web/shots.mjs:15–17 varies viewport and colour scheme without a reduced-motion comparison. |
| R391 | Speed and waiting | partly | review | The 50 ms frame study in docs/design/44-the-crash-and-speed.md measures a busy game. It does not establish the first response, load, layout shift and long-wait progress limits. |
| R392 | Every control has its states | partly | review | app.css lines 207–218 cover hover, disabled and focus states. GameChoice.tsx has radio state. The sampled smoke and picture runs do not establish keyboard access through an entire task. |
| R393 | An accessibility floor, in numbers | partly | review | app.css lines 167–174 set a 15 px base size below the 16 px threshold. Its opening explains emblems and borders that work without colour. |
| R394 | Each size it is used at | partly | test | src/web/smoke.mjs lines 291–293 and shots.mjs use 390 and 1280 px. No continuous sweep between widths in the sample. |
| R395 | Familiar first | met | review | Home.tsx uses buttons and grouped controls. GameChoice.tsx lines 23–26 identifies a radio group and checked state. |
| R396 | Words | partly | review | Home.tsx lines 701–709 label Replay, Continue and Delete. This flow does not offer confirmation or undo for Delete. |
| R397 | Readable and true | partly | test and review | dated.test.ts and season-brief.test.ts cover dates and equal ordering. The progress file still calls for a pass on the age of displayed facts. |
| R398 | In keeping with the product | met | review | app.css ties ink, clay and emblems to the setting. docs/review-guidelines.md adds voice-of-the-age checks to the screen text. |
| R399 | On a desktop | not applicable | nothing | The product is a site opened on desktop, explicitly excluded under point 15. README.md links the browser build. |
| R400 | Intent before the screen | not applicable | review | No sampled PR creating or repurposing a screen under point 16 of core/tasks/screens.md. #1023 predates the three-line statement. |
| R401 | The builder looks before it asks | not applicable | review | No sampled screen PR reached review under point 17. The earlier 19 November report has 13 pictures and predates the new coverage requirements. |
| R402 | A critique by fixed questions | not applicable | review | No qualifying screen revision under point 18. A future one requires a fresh critic’s fixed questions and the additional game questions. #1023 belonged to the earlier process. |
| R403 | What stays out | met | review | The museum-map palette lives in the game's app.css. core-manifest.md sets no universal named style or mandated design tool. |

### Tests

#### `tasks/tests.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R404 | Each test is measured | partly | review | pages.yml records four Vitest shards. No per-file mutation and failure history on main. The #1050 audit is in progress as of 12 December 2026. |
| R405 | A pull request runs the tests its change can reach | partly | check | pages.yml separates docs, core-copy readers and web changes, then shards Vitest directly. checks/shape.json has no select.proof or select.whole map. |
| R406 | A test is seen to fail first | **not met** | nothing | pages.yml runs Vitest only on the changed tree. No base run of changed Vitest files for the fail-first report appears there. |
| R407 | Types are checked where the language has a checker | partly | check | The two tsc projects in package.json cover the main packages and web source and tests. Their `--listFilesOnly` outputs omit 30 tracked JavaScript files outside core/ and five TypeScript files (three under scripts/ and the Vite and Vitest configs). Neither .github/types.json nor checks/types-baseline.json stands. #1069 also lists Python work. |
| R408 | A test keeps its place by one of three | partly | review | The #552 batch test opens with its regression. No per-file retention decision table on main at ae1e8254. #1050 covers this audit. |
| R409 | A time mark measures and never fails | **not met** | nothing | checks/shape.json names no suites or marks. pages.yml invokes Vitest without code-shape.mjs --suite timing. |
| R410 | No test run on a draft | **not met** | nothing | pages.yml listens on opened and synchronize without a draft exclusion. It omits `ready_for_review` from its PR events. |
| R411 | The default branch is tested at its newest commit | met | check | pages.yml groups main runs by ref, cancels only superseded PR runs, and leaves an active main run to finish. |
| R412 | The slow suites run once per batch, wherever they run | not applicable | nothing | checks/shape.json names no slow suites. pages.yml runs one platform. With publication per merge the exception permits release tests on each PR. |
| R413 | A test that reaches the network runs once per batch | partly | check | The live links check runs weekly in links.yml. #1066 ran it locally. There is no matching pre-merge run for every release on the per-merge path. |
| R414 | A test that guards only what a release brings runs where the release is made | met | check | The game publishes per merge. The built-app smoke job runs on changes that affect the web build before its publication. |
| R415 | A test that fails for no reason is mended or removed, never retried in silence | met | review | vitest.config.ts sets a timeout without retries. #1067 reports local timeouts separately from the passing host results. |
| R416 | A check that fails on the default branch has an owner, and is run again once | partly | check in part | The scheduled look opened #1052. #1062 assigns both failures and #1066 resolves one. The required single retry of each is not documented there. |
| R417 | A check that fires names its rule, and the session it stopped says whether it fired rightly | not applicable | review | #1066 documents a local before-ready invocation issue. No mistaken shared PR check with a Fired wrongly claim in this sample. |
| R418 | A new test says what it guards | met | review | src/web/test/first-game-settings.test.ts line 5 identifies item 18b and the absent-seat behaviour. repeat.test.ts opens with #552. |
| R419 | A test opens a screen only where the screen is what it guards | met | test and review | src/web/test/season-brief.test.ts exercises the data without a browser. smoke.mjs opens Chromium to test layout and interaction. |
| R420 | A test reaches a real clock or another process only where it guards it | partly | check | checks/shape-baseline.json lines 2123–28 list one process edge and five timing entries. repeat.test.ts exercises process concurrency. hold.test.ts uses real elapsed time for session state. |
| R421 | A test asserts no time measured on a real clock | **not met** | nothing | src/web/test/hold.test.ts:32–52 waits 700 ms and asserts a shift of at least 650 ms. The test concerns pause semantics. The speed measurement in long-text.test.ts is separately allowed. |
| R422 | A test that did not run is counted as not run | partly | check | The 2026-11-19 phone report separates 1,877 passes from one skip. probe.test.ts is a conditional manual measurement. The baseline contains no not-run entries. |
| R423 | Tests are asked only where they can run | met | check | No test system override in core-manifest.md. pages.yml and scripts/test.sh run the ordinary Node and Vitest suite. |
| R424 | A tree that passed is not run again | **not met** | nothing | pages.yml triggers testing on PR and push, without passing the gating check to select.mjs --passed for identical trees. |
| R425 | What a push waits on has a time mark | **not met** | nothing | AGENTS.md aims for ten minutes, but checks/shape.json has no wait mark for the median push-to-check duration. |
| R426 | Ready work has a time mark | met | check in part | checks/shape.json does not override the eight-hour merge-wait default. The scheduled look is wired. No ready-wait issue in the 12 December sample. |
| R427 | A long measurement runs outside the session | met | review | AGENTS.md puts long benchmarking outside scripts/test.sh in scripts/sim.sh. The F3-rest report records individual 24 and 26 minute runs below the default one-hour job threshold. |

### Tools, updates and data

#### `tasks/tools.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R428 | Entry point | met | check | AGENTS.md imports the common start. CLAUDE.md imports it, and .agents/rules/core.md and .kiro/steering/core.md include all six imports. |
| R429 | One script says what to read | partly | check in part | reading.mjs auditor --tool codex lists the correct files. AGENTS.md never names this command directly as tasks/tools.md requires. |
| R430 | Each tool loads what a task needs | met | check in part | #1069 generated skills. .agents/skills, .claude/skills and .kiro/skills each contain 36 entries. |
| R431 | Hooks and checks | met | review | scripts/test.sh and the host copies, description and personal-terms workflows provide checks independent of an editor hook. Project-wide guarantees are limited to those checks. |
| R432 | What must hold every time has a hook in each tool that has hooks | partly | review | Local hook files exist for Claude, Codex and Kiro. The tools table in core/tasks/tools.md tracks the remaining support upstream. |
| R433 | A change of tool loses nothing | met | check in part | #1067 and #1074 have Hand-off entries. The #1067 head dd21a969 preserves its Next line for a fresh reader. |
| R434 | Files pass between sessions through a pushed branch, never in a message | met | review | #1023 places its pictures on the PR branch, linked in the report. No transfer of long text in messages was observed in that hand-off. |
| R435 | Each pushed commit names its next step | met | check in part | The five newest non-merge commits at the reading, dd21a969 through 2c868adf, all have a Next line. |
| R436 | One orchestrator works a queue, by a lease, with its hand-off beside it | met | check in part | #1062 was the only orchestrator issue in the 12 December sample, with four lease entries at 16:36, 16:52, 17:12 and 17:47 UTC and current lane references. |
| R437 | Proven by the staged cases, tool by tool | not applicable | nothing | Proof by tool is staged in the core's repository. The project consumes the tools table at #1069 without claiming independent proof. |
| R438 | Each tool's part | met | check | core/tools/ supplies parts for the five tools named in tasks/tools.md. No additional project-specific tool table. |
| R439 | Each tool's part says whether it starts a session of its own | met | check in part | The tools table points to claude-sessions.md and records the other four as pending upstream under #907. No additional start capability claimed here. |
| R440 | What the core offers one tool, it offers each | met | check in part | The five-column table in core/tasks/tools.md identifies pending work by upstream issue. The game has no project-only tool extension. |

#### `tasks/updates.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R441 | A question or difference about a rule of the core starts from its reasons | not applicable | check in part | #1069 changed the pin. core-manifest.md has no Differences entries for which a Reasons read line was required. |
| R442 | The newest stable version, unless there is a reason | met | check and review | .github/dependabot.yml groups weekly npm updates, versions.yml names scripts/versions.json, #1022 takes a major separately and #1073 records a deferral. |
| R443 | A Dependabot pull request that falls behind is brought up to date by a session | not applicable | nothing | The sampled update #1026 is a project branch. No stale Dependabot-authored PR repair assessed. |
| R444 | An alert Dependabot does not mend | met | review | The alert-handling policy is in the adopted updates topic. No alert contents or action history assessed. |
| R445 | Node | met | check | core/.node-version is 26.13.0. pages.yml reads the pin and scripts/cloud-setup.sh references core/scripts/node.sh. |
| R446 | CodeQL | met | check | .github/workflows/codeql.yml declares PRs into main, pushes to main and a weekly schedule. Administrative scope only. |

#### `tasks/users-data.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R447 | A data map for each project | **not met** | nothing | README.md describes browser saves and model seats. The project has no corresponding data map. |
| R448 | Data policy | partly | review | SECURITY.md and README.md describe provider choice and local assets separately. A map of the reasons for each use is outstanding. |
| R449 | Collection policy | partly | review | README.md covers local play and saves. A project statement on retention and host policy is still due. |
| R450 | Storage policy | partly | review | README.md and docs/design/45-the-music-and-the-sounds.md discuss saves and preferences separately. The combined inventory is outstanding. |
| R451 | The map is told to users | partly | review | README.md describes browser storage. The About page still needs the complete player explanation. |
| R452 | A product handed to others says what it is built from | partly | review | README.md and About.tsx link the notices generated by vite.config.ts. The distribution record is incomplete under this rule. |
| R453 | Where a person can meet a language model in a product, the product says so once | met | review | Home.tsx presents preset roles before starting. About.tsx line 11 distinguishes people, language models and scripts. |

#### `tasks/ways.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R454 | A way of running sessions has a part of its own | met | check in part | core/tasks/ways.md gives separate cloud, side-by-side and terminal sections. The game introduces no additional way in its manifest. |
| R455 | A session's state is read where the way gives it | met | check in part | #1062 lists lane states and #1039 is a scheduled idle-PR issue. Whether every local state source was supplied to stalled.mjs is unrecorded. |
| R456 | What a way installs is listed | met | review | The three parts of core/tasks/ways.md list their installs. Project-specific tool inventory remains a separate #1069 follow-up. |
| R457 | The floor, said for each way | met | review | core/tasks/ways.md supplies the floor policy per way. This reading uses a separate working directory. No machine configuration assessed. |
| R458 | An orchestrator's successor is started at the first level | not applicable | nothing | The sample has one live lease #1062. No succession event identified. |
| R459 | A staged run through each way | not applicable | nothing | The shared staged runs are upstream work. No new local way introduced in #1069. |
| R460 | A host the network refuses is read by the adviser | not applicable | nothing | The project reads required by this pass were reachable. #1069 records a temporary fetch issue without a host-refusal claim. |
| R461 | A session the core starts runs under the project's settings | met | check in part | #1066 and #1067 have main as their base and the project carries tool entry files. The private wake records that session-watch reads were outside scope. |

### Individual tools

#### `tools/antigravity.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R462 | What it reads | met | check | .agents/rules/core.md uses always_on and references all shared start files plus the Antigravity part. |
| R463 | Skills | met | check in part | .agents/skills contains 36 entries. .agents/rules/core.md is the common start, with no duplicate conditional rule there. |
| R464 | Handed a task | not applicable | nothing | No Antigravity conversation hand-off identified for the #1062 lanes sampled. |
| R465 | Hooks | not applicable | nothing | The Antigravity part records kit hooks as pending upstream #681. The project has no custom Antigravity role. |
| R466 | Its folders | met | review | The .agents folder is in the protected-file policy imported through AGENTS.md. |

#### `tools/claude-auto-mode.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R467 | Auto mode may refuse | not applicable | nothing | #1066–67 used Codex. No Claude auto-mode refusal identified in the sampled work. |
| R468 | The owner may allow three steps once | not applicable | nothing | No owner exception to Claude auto mode is recorded in the #1069 sync description. |
| R469 | The repository's settings allow the routine host calls | met | review | The project carries .claude/settings.json and the policy in core/tools/claude-auto-mode.md. Runtime permissions were not examined. |
| R470 | A yes the adviser carries meets the tool's limits | not applicable | nothing | No adviser-carried auto-mode consent identified in #1069 or the #1062 hand-off. |

#### `tools/claude.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R471 | Pass both model and effort | met | review | .claude/agents/Explore.md declares a model and effort. The trial-2 brief fixes effort for both Claude builders. |
| R472 | Name models by family alone | met | review | The trial-2 brief uses family names and .claude/agents/Explore.md uses haiku. Player preset versions concern another task. |
| R473 | Fable's usage runs out first | met | review | docs/rounds/2026-11-12-model-trial-2.md assigns the scarce model to a measured numbered-item trial on the owner's word. |
| R474 | Who to call | met | review | .claude/agents/Explore.md defines low-effort search. The 2026-11-10 shared-core report records separate high-effort review and stand-in work. |
| R475 | Who builds | met | review | The routine 2026-11-19 phone-frames-5 report names Sonnet. The numbered trial has its own assignment in the trial-2 brief. |

#### `tools/codex.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R476 | On GitHub | met | review | #1023 has bare host review requests. #1069 records the automatic review. No host-app builder claim. |
| R477 | Through its plug-in in Claude Code | not applicable | nothing | The sampled Codex work #1066–67 records no hand-off via the Claude plug-in. |
| R478 | As a project's own agent | met | check in part | AGENTS.md provides the common start. .agents/skills and .codex/hooks.json stand in the tree. This pass opened the referenced files directly. |

#### `tools/copilot.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R479 | What it reads | met | review | The project provides root AGENTS.md. core/tools/copilot.md says no extra entry is needed. |
| R480 | Skills | met | check in part | The project supplies .claude/skills and .agents/skills, each with 36 entries, both accepted by the Copilot part. |
| R481 | Handed a task | not applicable | nothing | No Copilot-authored task in the #1066–69 merged sample. |
| R482 | Hooks | not applicable | nothing | core/tools/copilot.md identifies kit hook delivery as pending upstream #682. No separate project hook claim. |

#### `tools/kiro.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R483 | What it reads | met | check | .kiro/steering/core.md has inclusion always and the root's six shared imports plus tool references. |
| R484 | Skills | met | check in part | .kiro/skills and .agents/skills each have 36 entries, consistent with the documented shared format. |
| R485 | Handed a task | not applicable | nothing | No Kiro task assignment identified in the recent #1062 hand-off. |
| R486 | Hooks | met | review | .kiro/hooks/work-saved.json is present. The audit records kit delivery without executing editor hooks. |
| R487 | Its includes | met | check | .kiro/steering/core.md lines 9–16 use whole-file includes, including core/tools/other-builders.md. |
| R488 | Its folder | met | review | AGENTS.md takes floor §3 for tool directories. The Kiro part explicitly names .kiro. |

#### `tools/other-builders.md`

| ID | Subject | Verdict | Holder | Evidence |
| --- | --- | --- | --- | --- |
| R489 | The tests you are given are the contract | met | review | #1066 records the unmodified tests passing on the reference fix. #1067 and #1069 document local limits and host results. No test relaxations in these changes. |

## Duplicate candidates

Both counts: 402 candidates from `node core/scripts/twice.mjs --all | tail -n +3 | wc -l` and 402 answers, D1–D402.

D numbers count the complete output after its two headings. D1 and D2 are path questions. The rest compare passages, with **=** for the 108 copies and **≈** for the 292 near matches. One near match involves the core. No whole copied file or repeated workflow call appeared. The historical comparison gave the same list (O86).

The verdict is about what the passages mean and why they are there. A repeated decision can have the same meaning in two historical records. Separate measurements, sources and export headers can serve different purposes despite identical wording. Groups follow the first location. Each location gives a file and line at the audited commit.

[1–11 Pointers and entry points](#pointers-and-entry-points) · [12–153 Archive](#archive) · [154–212 Design and history](#design-and-history) · [213–303 Design exports](#design-exports) · [304–402 Round reports](#round-reports)

### Pointers and entry points

| ID | Locations | Verdict | Evidence |
| --- | --- | --- | --- |
| D1 | `docs/design/44-the-crash-and-speed.md:75` | different | SlotIterator belongs to src/engine/src/core/collections.ts. Qualify the game-relative path to distinguish it from the core copy. |
| D2 | `src/web/test/licences.test.ts:3` | different | The comment refers to upstream tests outside the installed copy. The upstream test inventory is core/inventory/checks/140-licences.md. |
| D3 | `SECURITY.md:42` ≈ `core/SECURITY.md:480` | same | Both point to the same private reporting policy. The local pointer uses the old topic index. Owner approval applies to any change in floor wording. |
| D4 | `README.md:21` ≈ `docs/for-developers.md:15` | different | The player chooses a game at the published site. The developer first starts and opens a local server. The shared preset instruction serves both paths. |
| D5 | `docs/PLAY-PROMPT.md:36` ≈ `docs/SIMULATION-PROMPT.md:39` | same | The two prompts require checking completion without passing a participant's message. Keep the common instruction available to both entry points. |
| D6 | `docs/PLAY-PROMPT.md:44` ≈ `docs/SIMULATION-PROMPT.md:3` | same | Both give the same precondition for starting the session, with different setup context. |
| D7 | `docs/PLAY-PROMPT.md:48` ≈ `docs/SIMULATION-PROMPT.md:50` | same | The same stop-before-start preflight appears in both prompts. |
| D8 | `docs/PLAY-PROMPT.md:66` ≈ `docs/SIMULATION-PROMPT.md:75` | stricter or narrower | The human-play kit checks the seats used for that game. The second simulation checks the complete fixed roster. |
| D9 | `docs/PLAY-PROMPT.md:72` ≈ `docs/SIMULATION-PROMPT.md:84` | stricter or narrower | The same pre-game exercise is applied to different rosters and batch sizes. |
| D10 | `docs/PLAY-PROMPT.md:76` ≈ `docs/SIMULATION-PROMPT.md:91` | stricter or narrower | The local prompt limits this check to the selected seats. The simulation covers both seeded groups. |
| D11 | `docs/SIMULATION-PROMPT.md:67` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:720` | different | The active prompt prescribes the limits. The dated simulation records which limits governed that run. |

### Archive

| ID | Locations | Verdict | Evidence |
| --- | --- | --- | --- |
| D12 | `docs/archive/build-log.md:23` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1496` | different | The build log summarizes request wording. The fix-pass record documents when the work expanded. |
| D13 | `docs/archive/build-log.md:28` ≈ `docs/archive/specs/prompts/DOCS-AND-PREVIEW.md:114` | same | Both quote the one-time preview exception. The dated log additionally records its revision. No standing merge exception follows. |
| D14 | `docs/archive/build-log.md:132` ≈ `docs/archive/build-log.md:165` | different | PRs #8 and #9 were two distinct merges with the same history format. |
| D15 | `docs/archive/build-log.md:157` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1966` | different | One is a simulation summary, the other a particular intermittent-test observation cited in that summary. |
| D16 | `docs/archive/build-log.md:177` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:249` | different | The log summarizes decisions across the item and the report lists the specific standing-order change. |
| D17 | `docs/archive/build-log.md:215` ≈ `docs/archive/instructions/2026-10-17-to-27.md:57` | same | Both record the historical stop before item 6. It was confined to that stage. |
| D18 | `docs/archive/closed-differences.md:6` = `docs/design/03-characters.md:3` | same | The identical note supersedes older wages with fee-based jobs. One copy is the closed-differences record. |
| D19 | `docs/archive/closed-differences.md:18` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:249` | different | A comparison against an obsolete status paragraph and a logged implementation commit answer different questions. |
| D20 | `docs/archive/design-history.md:17` ≈ `docs/intent/engine-and-models/turn-structure-and-the-deterministic-engine.md:44` | same | Both give the seed-7 replay conclusion about court scheduling. One is design history and one the specification. |
| D21 | `docs/archive/design-history.md:43` ≈ `docs/intent/war-travel-and-the-seas/travel-passage-and-distance.md:6` | different | The dated access question and the resulting passage rule identify different decision stages. |
| D22 | `docs/archive/design-history.md:47` ≈ `docs/intent/war-travel-and-the-seas/travel-passage-and-distance.md:8` | same | Both give the historical decision to preserve travel time within a realm. |
| D23 | `docs/archive/design-history.md:53` ≈ `docs/intent/world-and-history/voice-of-the-age-letters-customs-and-vocabulary.md:58` | different | The historical calendar entry and the later dated rule differ in the adopted starting year. |
| D24 | `docs/archive/design-history.md:75` ≈ `docs/archive/rounds/2026-10-19-small-record-items.md:3` | different | The item outline and its round's reference to the specification concern the same work in different records. |
| D25 | `docs/archive/design-history.md:79` ≈ `docs/archive/rounds/2026-10-20-sieges.md:285` | different | The siege scope and a commit recording one fall rule have separate functions. |
| D26 | `docs/archive/instructions/2026-10-17-to-27.md:145` ≈ `docs/archive/instructions/2026-10-28.md:42` | different | The same design-copy mechanism transmitted separate specification and workshop rules. |
| D27 | `docs/archive/instructions/2026-10-28.md:50` ≈ `docs/rounds/2026-10-28-harvests-and-answers.md:7` | same | Both preserve the decision on model envoys changing clauses. |
| D28 | `docs/archive/instructions/2026-10-28.md:63` ≈ `docs/archive/instructions/2026-10-28.md:69` | different | Continuing during review and running several lanes are separate instructions with the same destination. |
| D29 | `docs/archive/instructions/2026-10-29.md:3` ≈ `docs/archive/instructions/2026-10-29.md:80` | different | The headings introduce answers to different review sets, 11b+ and 11+. |
| D30 | `docs/archive/instructions/2026-10-29.md:69` = `docs/archive/instructions/2026-10-29.md:78` | different | Two separate decisions were filed under the same item 19 destination. The repeated line is a filing note. |
| D31 | `docs/archive/instructions/2026-10-29.md:80` ≈ `docs/rounds/2026-10-29-answers-to-11plus.md:8` | same | The round repeats the item 34 answer on what a character would accept. |
| D32 | `docs/archive/instructions/2026-10-29.md:114` ≈ `docs/rounds/2026-10-29-cities-defended.md:8` | same | Both preserve the owner's reason for players maximizing their own standing. |
| D33 | `docs/archive/instructions/2026-10-29.md:156` ≈ `docs/rounds/2026-10-29-map-crossings.md:8` | same | The map report repeats the decision to include actual crossings. |
| D34 | `docs/archive/instructions/2026-10-29.md:202` ≈ `docs/archive/instructions/2026-10-29.md:220` | different | Two filing notes share a caravans destination. One also concerns terrain. |
| D35 | `docs/archive/instructions/2026-10-29.md:209` ≈ `docs/archive/instructions/2026-10-29.md:229` | different | Two separate land-related filings. The earlier one additionally directs a revolt decision. |
| D36 | `docs/archive/instructions/2026-10-29.md:224` ≈ `docs/intent/build-order/item-17.md:2` | same | The generated item embeds the delayed resupply instruction from the archive. |
| D37 | `docs/archive/instructions/2026-10-31.md:100` ≈ `docs/rounds/2026-11-07-small-state-seat.md:3` | same | The longer archive entry includes the small-state seat request used to open the report. |
| D38 | `docs/archive/instructions/2026-10-31.md:200` ≈ `docs/intent/build-order/item-17.md:2` | same | Both preserve the decision on grounding comparative loyalty and resources in history. |
| D39 | `docs/archive/instructions/2026-11-01.md:36` ≈ `docs/intent/build-order/item-19.md:2` | same | The generated living-map brief repeats the seat-relative sound decision. |
| D40 | `docs/archive/instructions/2026-11-02.md:6` ≈ `docs/rounds/2026-11-02-people-in-the-fog.md:5` | same | The multi-question archive entry contains the moving-people question opening the fog report. |
| D41 | `docs/archive/instructions/2026-11-02.md:148` ≈ `docs/rounds/2026-11-02-export-audit.md:8` | same | The 2 November request also opens the export audit. This classifies the recorded brief only. |
| D42 | `docs/archive/instructions/2026-11-02.md:291` ≈ `docs/rounds/2026-11-02-offer-carriers.md:3` | same | The carrier report repeats the reasoning in archive items 157–158 about passing on information. |
| D43 | `docs/archive/instructions/2026-11-02.md:371` ≈ `docs/rounds/2026-11-02-history-owner-answers.md:8` | same | The round explicitly attributes its standard for historical estimates to archive item 170. |
| D44 | `docs/archive/instructions/2026-11-07.md:26` ≈ `docs/rounds/2026-11-09-captive-caretaker.md:14` | same | The caretaker report quotes archive item 234's concern about a captive king. |
| D45 | `docs/archive/instructions/2026-11-09.md:3` ≈ `docs/rounds/2026-11-09-captive-caretaker.md:22` | same | The same agreement in archive item 235 supplies the next part of the caretaker brief. |
| D46 | `docs/archive/instructions/2026-11-09.md:118` ≈ `docs/archive/instructions/2026-11-09.md:129` | different | The filing formula is repeated for separate upstream PRs 9 and 10. |
| D47 | `docs/archive/instructions/2026-11-14.md:26` ≈ `docs/intent/build-order/item-18.md:4` | same | The player-screen brief repeats the November rationale for prioritizing playability. |
| D48 | `docs/archive/instructions/2026-11-14.md:39` ≈ `docs/intent/interface-and-the-council/the-players-screen.md:4` | same | The generated screen design carries forward the desired overview of unfinished actions. |
| D49 | `docs/archive/instructions/2026-11-14.md:50` ≈ `docs/intent/interface-and-the-council/the-players-screen.md:8` | same | The screen design reproduces the requirement for equivalent model-facing playability. |
| D50 | `docs/archive/progress-done/answered-review-points.md:3` = `docs/archive/progress-done/done-items.md:3` | different | The identical split notice identifies the origin of two distinct parts of the progress archive. |
| D51 | `docs/archive/progress-done/done-items.md:3` = `docs/archive/progress-done/side-lanes.md:3` | different | Each archive part separately records where its text came from. |
| D52 | `docs/archive/progress-done/done-items.md:66` ≈ `docs/rounds/2026-10-27-conversion.md:132` | different | The earlier hand-built schema gap and the later report of its repair record separate states. |
| D53 | `docs/archive/progress-done/side-lanes.md:3` = `docs/archive/progress-done/summaries-of-items-not-yet-built.md:3` | different | The index attribution applies independently to each file of past work. |
| D54 | `docs/archive/progress-done/side-lanes.md:16` ≈ `docs/rounds/2026-11-01-sound-lane.md:44` | same | The sound completion entry repeats the design's rule that a seat hears its own map. |
| D55 | `docs/archive/progress-done/summaries-of-items-not-yet-built.md:3` = `docs/archive/progress-done/use-against-ignore.md:3` | different | The shared header identifies a different archive part each time. |
| D56 | `docs/archive/rounds/2026-10-18-sleep-and-simulation-prompt.md:1` ≈ `docs/archive/rounds/ROUND-PROMPT.md:1` | same | Both briefs direct the recipient to preserve a verbatim copy of the round prompt. |
| D57 | `docs/archive/rounds/2026-10-18-sleep-and-simulation-prompt.md:98` ≈ `docs/archive/rounds/ROUND-PROMPT.md:14` | same | The first brief and the additions both require saving the report as work proceeds. |
| D58 | `docs/archive/rounds/2026-10-19-second-simulation.md:46` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:73` | same | The spy visibility statement and quoted rulebook agree on the double-agent exception. |
| D59 | `docs/archive/rounds/2026-10-19-second-simulation.md:169` ≈ `docs/archive/rounds/2026-10-19-small-record-items.md:357` | different | The two October reports record separate replay checks with the same command. |
| D60 | `docs/archive/rounds/2026-10-19-second-simulation.md:306` = `docs/archive/rounds/2026-10-19-simulation-fixes.md:797` | same | Both reports define the same frozen baseline, seat mix and seed range. |
| D61 | `docs/archive/rounds/2026-10-19-second-simulation.md:339` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1199` | different | One reports the distribution of wealth, the other the changes in simulated activity. |
| D62 | `docs/archive/rounds/2026-10-19-second-simulation.md:603` ≈ `docs/design/06-file-seats-and-the-agent-simulation.md:51` | same | The archived simulation and design agree on logging a scripted counterpart to the model's decision. |
| D63 | `docs/archive/rounds/2026-10-19-second-simulation.md:741` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1116` | different | Replay succeeded after different phases of the simulation. The check was run again. |
| D64 | `docs/archive/rounds/2026-10-19-second-simulation.md:892` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1116` | different | The test totals and replay evidence belong to a separate stage from the later replay. |
| D65 | `docs/archive/rounds/2026-10-19-second-simulation.md:983` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1116` | different | The common seed and successful replay formula describe separate runs. |
| D66 | `docs/archive/rounds/2026-10-19-second-simulation.md:1135` ≈ `docs/archive/rounds/2026-10-19-second-simulation.md:1966` | same | The intermittent sleeping-kings test is repeated in the report's summary of concerns. |
| D67 | `docs/archive/rounds/2026-10-19-second-simulation.md:1966` ≈ `docs/archive/rounds/2026-10-20-sieges.md:984` | different | The later siege record follows up on the earlier intermittent result, recording another run. |
| D68 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:103` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1116` | same | The summary repeats the limitation on recognizing coalition proposals by name. |
| D69 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:117` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1113` | same | Both explain how acceptance uses the envoy's gift allowance regardless of available funds. |
| D70 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:121` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1117` | same | Both qualify what a cover story can hide when a spy is caught. |
| D71 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:127` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1119` | same | The summary repeats the effect of removing catastrophe journeys on generated identifiers. |
| D72 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:141` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:959` | same | The quoted full rulebook includes the passage on wages and renewed service. |
| D73 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:155` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1123` | same | The shorter entry repeats how the next season counts in renewals and notice. |
| D74 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:161` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:891` | same | The quoted season order includes when a hire enters service and can travel. |
| D75 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:172` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:949` | same | The travel summary quotes the full envoy rules on journey length. |
| D76 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:174` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1135` | same | The overview and deviations list both report adding the web Rules tab. |
| D77 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:191` ≈ `docs/archive/rounds/2026-10-19-simulation-fixes.md:1146` | same | Both say why the web interface omits scheduled orders for human seats. |
| D78 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:649` ≈ `docs/design/05-pacing/01-an-envoy-at-the-door.md:5` | same | The historical report and design describe the same letters recorded at an audience. |
| D79 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:655` ≈ `docs/archive/rounds/ROUND-PROMPT-ADDITIONS.md:59` | same | The archived requirement to reconsider orders only for changed circumstances is quoted back. |
| D80 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:659` ≈ `docs/design/05-pacing/01-an-envoy-at-the-door.md:5` | same | The design retains the old audience prompt about standing orders and changed plans. |
| D81 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:797` = `docs/archive/rounds/2026-10-19-small-record-items.md:253` | same | Both rounds define the same seed range and current king versus frozen baselines. |
| D82 | `docs/archive/rounds/2026-10-19-simulation-fixes.md:865` ≈ `docs/archive/rounds/ROUND-PROMPT-ADDITIONS.md:59` | same | The complete sleep text quotes the audience exception from the additions. |
| D83 | `docs/archive/rounds/2026-10-19-small-record-items.md:74` ≈ `docs/design/02-communication.md:92` | same | The historical report and design describe the same disclosure on examination of a forged inventory. |
| D84 | `docs/archive/rounds/2026-10-19-small-record-items.md:99` ≈ `docs/design/03-characters.md:144` | same | Both describe what a character sees about its purse and unpaid wages. |
| D85 | `docs/archive/rounds/2026-10-19-visual-overhaul.md:77` ≈ `docs/design/09-the-web-map-and-the-interface.md:42` | same | The Voronoi province construction and shared border treatment are retained in the design. |
| D86 | `docs/archive/rounds/2026-10-19-visual-overhaul.md:135` ≈ `docs/design/09-the-web-map-and-the-interface.md:78` | same | Both describe ownership drawn live above fog. The design separately covers walls. |
| D87 | `docs/archive/rounds/2026-10-19-visual-overhaul.md:207` ≈ `docs/archive/specs/prompts/VISUAL-OVERHAUL.md:84` | same | The archived report repeats the requested source credit and placements. |
| D88 | `docs/archive/rounds/2026-10-20-fix-pass.md:17` ≈ `docs/archive/specs/prompts/FIX-PASS.md:14` | same | The report quotes the archived requirement against kings choosing wake times. |
| D89 | `docs/archive/rounds/2026-10-20-fix-pass.md:31` ≈ `docs/design/05-pacing/02-the-digest-what-kings-are-told-and-the-cap.md:24` | same | The design reproduces the rulebook's explanation of when a king sleeps and wakes. |
| D90 | `docs/archive/rounds/2026-10-20-fix-pass.md:162` ≈ `docs/design/05-pacing/03-scheduled-orders-and-the-march.md:39` | same | Both specify the wake notice for an unraised levy underlying later orders. |
| D91 | `docs/archive/rounds/2026-10-20-fix-pass.md:181` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:619` | different | The two build records have distinct test counts. |
| D92 | `docs/archive/rounds/2026-10-20-fix-pass.md:185` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:436` | different | The same seeded benchmark procedure is used after different parts of the fix pass. |
| D93 | `docs/archive/rounds/2026-10-20-fix-pass.md:242` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:486` | same | Both note the unfixed wording for a living unit's dropped support order. |
| D94 | `docs/archive/rounds/2026-10-20-fix-pass.md:249` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1765` | stricter or narrower | The commit summary concerns reaction timing, while the later passage records extending it to more seats. |
| D95 | `docs/archive/rounds/2026-10-20-fix-pass.md:253` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:505` | different | The two commit entries identify distinct parts of the report. |
| D96 | `docs/archive/rounds/2026-10-20-fix-pass.md:257` ≈ `docs/archive/specs/prompts/FIX-PASS.md:15` | same | The report repeats the owner's archived request for view and text fixes. |
| D97 | `docs/archive/rounds/2026-10-20-fix-pass.md:310` ≈ `docs/design/03-characters.md:9` | same | The design preserves the instruction giving current traits precedence over the old persona. |
| D98 | `docs/archive/rounds/2026-10-20-fix-pass.md:329` ≈ `docs/design/02-communication.md:17` | same | Both specify a tablet copy's mark as a court-local identifier. |
| D99 | `docs/archive/rounds/2026-10-20-fix-pass.md:333` ≈ `docs/design/02-communication.md:17` | same | The rule on writing the scribe's own marks is retained in the design. |
| D100 | `docs/archive/rounds/2026-10-20-fix-pass.md:360` ≈ `docs/design/04-models.md:267` | different | A statistic about kings reporting cut text and the audience contents specify separate facts. |
| D101 | `docs/archive/rounds/2026-10-20-fix-pass.md:435` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1136` | different | Individual and combined replay results are recorded separately. |
| D102 | `docs/archive/rounds/2026-10-20-fix-pass.md:505` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:662` | different | Commit entries identify separate sections on views and isolation. |
| D103 | `docs/archive/rounds/2026-10-20-fix-pass.md:509` ≈ `docs/archive/specs/prompts/FIX-PASS.md:16` | same | The report quotes the archived brief for part three. |
| D104 | `docs/archive/rounds/2026-10-20-fix-pass.md:662` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1275` | different | The part-three commit and merged-branch entry have separate purposes. |
| D105 | `docs/archive/rounds/2026-10-20-fix-pass.md:666` ≈ `docs/archive/specs/prompts/FIX-PASS.md:17` | same | Lane two's report repeats its assigned changes to rounding and shadow claims. |
| D106 | `docs/archive/rounds/2026-10-20-fix-pass.md:786` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1914` | different | The same baseline protocol accompanies different comparison results. |
| D107 | `docs/archive/rounds/2026-10-20-fix-pass.md:791` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1052` | different | The regression qualification applies independently to two sets of changes. |
| D108 | `docs/archive/rounds/2026-10-20-fix-pass.md:836` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1105` | different | The same replay procedure follows separate changes. |
| D109 | `docs/archive/rounds/2026-10-20-fix-pass.md:1027` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1891` | different | The pass and subsequent comparison used matching seeds and replay checks at different stages. |
| D110 | `docs/archive/rounds/2026-10-20-fix-pass.md:1046` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1914` | different | The two frozen benchmark headings accompany results from separate phases of the report. |
| D111 | `docs/archive/rounds/2026-10-20-fix-pass.md:1052` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1188` | different | The regression qualification is repeated for distinct measured effects including the skimmed share. |
| D112 | `docs/archive/rounds/2026-10-20-fix-pass.md:1134` = `docs/archive/rounds/2026-10-20-fix-pass.md:1463` | different | The identical build outcome is reported at two stages to establish each passed. |
| D113 | `docs/archive/rounds/2026-10-20-fix-pass.md:1136` = `docs/archive/rounds/2026-10-20-fix-pass.md:1468` | different | Replay success is independently recorded for those two stages. |
| D114 | `docs/archive/rounds/2026-10-20-fix-pass.md:1159` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1914` | different | The same benchmark legend accompanies the merged and subsequent results. |
| D115 | `docs/archive/rounds/2026-10-20-fix-pass.md:1275` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1492` | different | The two commit descriptions identify the merge record and later review findings. |
| D116 | `docs/archive/rounds/2026-10-20-fix-pass.md:1301` ≈ `docs/design/05-pacing/00-overview-and-what-wakes-a-king.md:37` | same | The design carries forward another power stopping movement as a reason to wake. |
| D117 | `docs/archive/rounds/2026-10-20-fix-pass.md:1307` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1326` | same | The quoted rules include the same wake condition for someone else's change to a person's fate. |
| D118 | `docs/archive/rounds/2026-10-20-fix-pass.md:1308` ≈ `docs/design/05-pacing/00-overview-and-what-wakes-a-king.md:37` | same | Both specify the wake condition for finding gold short. |
| D119 | `docs/archive/rounds/2026-10-20-fix-pass.md:1314` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1326` | same | The rulebook quote retains the exclusions for own troops, walls and missing convoys. |
| D120 | `docs/archive/rounds/2026-10-20-fix-pass.md:1321` ≈ `docs/design/05-pacing/00-overview-and-what-wakes-a-king.md:115` | same | The design repeats the exception for an empty levy and distinguishes outside interference. |
| D121 | `docs/archive/rounds/2026-10-20-fix-pass.md:1463` = `docs/archive/rounds/2026-10-20-fix-pass.md:1726` | different | Both stages have their own successful build evidence. |
| D122 | `docs/archive/rounds/2026-10-20-fix-pass.md:1468` = `docs/archive/rounds/2026-10-20-fix-pass.md:1728` | different | The ten-game replay check was repeated after the next stage. |
| D123 | `docs/archive/rounds/2026-10-20-fix-pass.md:1469` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:1729` | different | The same two seed blocks were checked at successive points in the pass. |
| D124 | `docs/archive/rounds/2026-10-20-fix-pass.md:1492` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:2160` | different | The first review and its follow-up have separate record commits. |
| D125 | `docs/archive/rounds/2026-10-20-fix-pass.md:1496` ≈ `docs/archive/specs/prompts/FIX-PASS.md:24` | same | The historical report quotes the owner's addition on truthful request fields. |
| D126 | `docs/archive/rounds/2026-10-20-fix-pass.md:1519` ≈ `docs/archive/specs/prompts/FIX-PASS.md:24` | stricter or narrower | The checklist asks only the outcomes-versus-speech part of the broader request rule. |
| D127 | `docs/archive/rounds/2026-10-20-fix-pass.md:1631` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:2076` | same | Both notes give the same reason for retaining the reply path convention. |
| D128 | `docs/archive/rounds/2026-10-20-fix-pass.md:1659` ≈ `docs/archive/specs/prompts/FIX-PASS.md:26` | same | The archived debrief question recurs in the account of the owner's additions. |
| D129 | `docs/archive/rounds/2026-10-20-fix-pass.md:1726` = `docs/archive/rounds/2026-10-20-fix-pass.md:1947` | different | Build evidence was recorded separately after work on the kit and on standing orders. |
| D130 | `docs/archive/rounds/2026-10-20-fix-pass.md:1728` = `docs/archive/rounds/2026-10-20-fix-pass.md:1955` | different | Replay evidence was recorded separately after those changes. |
| D131 | `docs/archive/rounds/2026-10-20-fix-pass.md:1729` ≈ `docs/archive/rounds/2026-10-20-fix-pass.md:2117` | different | The shared benchmark procedure checked two versions of the work. |
| D132 | `docs/archive/rounds/2026-10-20-fix-pass.md:1795` ≈ `docs/design/05-pacing/04-standing-orders.md:3` | same | The design and historical rulebook describe the same standing order mechanics. |
| D133 | `docs/archive/rounds/2026-10-20-fix-pass.md:1806` ≈ `docs/design/05-pacing/04-standing-orders.md:3` | same | Both give seats their standing orders in the view and orders request. |
| D134 | `docs/archive/rounds/2026-10-20-fix-pass.md:1947` = `docs/archive/rounds/2026-10-20-fix-pass.md:2113` | different | The follow-up review checked the build again after the standing orders pass. |
| D135 | `docs/archive/rounds/2026-10-20-fix-pass.md:1955` = `docs/archive/rounds/2026-10-20-fix-pass.md:2116` | different | The follow-up review repeated the standing orders replay check. |
| D136 | `docs/archive/rounds/2026-10-20-fix-pass.md:2113` = `docs/archive/rounds/2026-10-20-sieges.md:250` | different | The fix pass and siege item each recorded a clean build. |
| D137 | `docs/archive/rounds/2026-10-20-sieges.md:28` ≈ `docs/design/01-rules-as-implemented.md:93` | same | The design carries forward what walls contribute and what happens on entry. |
| D138 | `docs/archive/rounds/2026-10-20-sieges.md:39` ≈ `docs/design/01-rules-as-implemented.md:5` | same | Both specify what the defending king sees for a battle at its walls. |
| D139 | `docs/archive/rounds/2026-10-20-sieges.md:64` ≈ `docs/archive/rounds/2026-10-20-sieges.md:291` | same | The commit index repeats the fallen-player behavior from commit 57804ef. |
| D140 | `docs/archive/rounds/2026-10-20-sieges.md:232` = `docs/archive/rounds/2026-10-20-sieges.md:468` | different | The same baseline key accompanies results at different stages of the siege work. |
| D141 | `docs/archive/rounds/2026-10-20-sieges.md:250` = `docs/archive/rounds/2026-10-20-sieges.md:485` | different | The build result applies to different stages of the siege work. |
| D142 | `docs/archive/rounds/2026-10-20-sieges.md:468` = `docs/archive/rounds/2026-10-20-sieges.md:756` | different | The baseline legend is repeated for another set of measurements. |
| D143 | `docs/archive/rounds/2026-10-20-sieges.md:485` = `docs/archive/rounds/2026-10-20-sieges.md:776` | different | Successive siege builds have the same warning and error counts. |
| D144 | `docs/archive/rounds/2026-10-20-sieges.md:624` ≈ `docs/archive/rounds/2026-10-20-sieges.md:807` | same | The commit entry identifies the same correction to reading a refused post as the narrative. |
| D145 | `docs/archive/rounds/2026-10-20-sieges.md:668` ≈ `docs/archive/rounds/2026-10-20-sieges.md:940` | same | Both report the same fall and win counts for Mitanni. |
| D146 | `docs/archive/rounds/2026-10-20-sieges.md:714` ≈ `docs/archive/rounds/2026-10-20-sieges.md:1025` | different | The comparison starts at different builds and uses the same replay protocol. |
| D147 | `docs/archive/rounds/2026-10-20-sieges.md:756` ≈ `docs/archive/rounds/2026-10-20-sieges.md:1061` | different | The baseline key introduces results from distinct runs. |
| D148 | `docs/archive/rounds/2026-10-20-sieges.md:776` = `docs/archive/rounds/2026-10-20-sieges.md:1109` | different | Build evidence applies to the pre-review and follow-up versions. |
| D149 | `docs/archive/rounds/2026-10-20-sieges.md:785` ≈ `docs/archive/rounds/2026-10-20-sieges.md:1117` | different | The two replay summaries pertain to different stages of the item. |
| D150 | `docs/archive/rounds/ROUND-PROMPT-ADDITIONS.md:59` ≈ `docs/design/05-pacing/02-the-digest-what-kings-are-told-and-the-cap.md:24` | same | The design includes the archived instruction about reconsidering orders at an audience. |
| D151 | `docs/archive/rounds/ROUND-PROMPT.md:29` ≈ `docs/rounds/2026-10-18-sleep-and-simulation.md:1796` | same | The report repeats the old notice-period plan for changing wages. |
| D152 | `docs/archive/specs/CONVERSION-PLAN.md:11` ≈ `docs/intent/build-order/item-5plus.md:1` | different | The archived conversion sequence and generated history of its completion have different time scopes. |
| D153 | `docs/archive/specs/prompts/DOCS-AND-PREVIEW.md:152` ≈ `docs/rounds/2026-10-26-docs-and-preview.md:102` | same | Both give the same conditional Pages setting for the owner after the source switch. |

### Design and history

| ID | Locations | Verdict | Evidence |
| --- | --- | --- | --- |
| D154 | `docs/builder-rules.md:1` ≈ `docs/intent/build-order/front.md:1` | different | The generated revision notice identifies two separate sections of the same design export. |
| D155 | `docs/design/03-characters.md:3` = `docs/design/05-pacing/01-an-envoy-at-the-door.md:3` | same | Each history notice points to 21-money-and-work.md for the retirement of wages. Its warning applies locally in each chapter. |
| D156 | `docs/design/04-models.md:187` ≈ `docs/rounds/2026-10-27-call-size.md:37` | same | The model notes reuse the round's compaction choices on notes, letters and tablets. |
| D157 | `docs/design/04-models.md:201` ≈ `docs/rounds/2026-10-27-call-size.md:48` | same | The model notes retain the shared answer for all audiences in a wake and its replay handling. |
| D158 | `docs/design/05-pacing/01-an-envoy-at-the-door.md:3` = `docs/design/07-script-kings/13-treasury.md:3` | same | The audience and treasury notes repeat the same warning about pre-11a wages in their respective sections. |
| D159 | `docs/design/05-pacing/02-the-digest-what-kings-are-told-and-the-cap.md:24` ≈ `docs/intent/engine-and-models/turn-structure-and-the-deterministic-engine.md:34` | **contradicting** | The exhaustive wake list at digest lines 24–38 misses siege onset and impending surrender. Its own lines 59–61, intent line 34, src/llm/src/rules-sleeping.ts:15 and src/game/test/wake-trigger.test.ts:253 include both. |
| D160 | `docs/design/07-script-kings/13-treasury.md:3` = `docs/design/07-script-kings/14-court-and-intelligence.md:3` | same | The treasury and court histories repeat the same local warning and pointer about wages. |
| D161 | `docs/design/07-script-kings/19-known-quirks.md:9` ≈ `docs/rounds/2026-10-18-sleep-and-simulation.md:59` | same | Both count a partner's conquest as two broken oaths and a bounced move as one. |
| D162 | `docs/design/13-travel-and-news.md:85` ≈ `docs/rounds/2026-11-02-far-true-state.md:36` | same | The round and travel notes require the same last-known levy check. |
| D163 | `docs/design/15-envoy-authority-and-passage.md:5` ≈ `docs/rounds/2026-10-27-envoy-authority.md:3` | same | Both give item nine the same scope including unfinished review work. |
| D164 | `docs/design/15-envoy-authority-and-passage.md:124` ≈ `docs/rounds/2026-10-27-envoy-authority.md:146` | same | The design and dated record give the same winter travel parameters. |
| D165 | `docs/design/18-characters-who-they-are.md:78` ≈ `docs/rounds/2026-10-28-characters-who-they-are.md:126` | same | The design carries forward the exposure rule for someone seeing a familiar person. |
| D166 | `docs/design/21-money-and-work.md:43` ≈ `docs/rounds/2026-11-03-hired-courier.md:23` | same | The round's one ride per season and offer strategy recur under jobs. |
| D167 | `docs/design/22-harvests-and-answers.md:3` ≈ `docs/rounds/2026-10-28-harvests-and-answers.md:29` | same | Both set the scope from the same previous review answers. |
| D168 | `docs/design/22-harvests-and-answers.md:72` ≈ `docs/rounds/2026-10-28-harvests-and-answers.md:47` | same | Both limit robbery outside a besieged city to its countryside. |
| D169 | `docs/design/25-chiefs-and-spies-choose.md:3` ≈ `docs/intent/build-order/item-11.md:4` | same | The design records the decision on independent chiefs and spies also preserved in item eleven. |
| D170 | `docs/design/26-city-states-as-powers.md:63` ≈ `docs/design/58-the-balance-pass.md:16` | same | The design's short account of the fixed land multiplier cross-references the full balance decision. |
| D171 | `docs/design/26-city-states-as-powers.md:65` ≈ `docs/rounds/2026-10-28-city-states.md:40` | same | Both end the game with one power left and count vassals separately. |
| D172 | `docs/design/28-the-true-map-and-the-red-sea.md:25` ≈ `docs/rounds/2026-10-29-true-map.md:24` | same | The map notes repeat the ten zoom levels and position over the seat's capital. |
| D173 | `docs/design/29-answers-to-11plus.md:3` ≈ `docs/rounds/2026-10-29-answers-to-11plus.md:8` | same | The owner decision on character incentives is quoted in both records. |
| D174 | `docs/design/32-the-map-at-a-glance.md:69` ≈ `docs/rounds/2026-10-29-map-at-a-glance.md:36` | stricter or narrower | The design specifies dimming to 88 percent where the historical wording leaves the amount open. |
| D175 | `docs/design/39-infrastructure-and-policing.md:109` ≈ `docs/rounds/2026-10-29-infrastructure-and-policing.md:59` | same | The arrangement for building halves of a road and transferring gold is recorded twice. |
| D176 | `docs/design/43-the-living-map.md:13` = `docs/rounds/2026-10-29-living-map.md:45` | same | The same remainder of the living map scope is listed in the round and design. |
| D177 | `docs/design/43-the-living-map.md:23` ≈ `docs/rounds/2026-10-29-living-map.md:51` | same | Both describe the same papyrus strips as the base for the map. |
| D178 | `docs/design/43-the-living-map.md:55` ≈ `docs/rounds/2026-10-29-living-map.md:74` | same | Both identify the season shown as the upcoming season. |
| D179 | `docs/design/43-the-living-map.md:173` ≈ `docs/rounds/2026-10-29-living-map.md:203` | same | The design and round explain the same duration of visible ruins from memory of the sack. |
| D180 | `docs/design/45-the-music-and-the-sounds.md:68` ≈ `docs/rounds/2026-11-10-music-follows-the-state.md:70` | same | Both restart musical context from previous seasons on a jump or a change of viewpoint. |
| D181 | `docs/design/45-the-music-and-the-sounds.md:111` ≈ `docs/rounds/2026-11-12-war-music-a-share.md:9` | same | The music mix by mood is preserved in the design and dated report. |
| D182 | `docs/design/45-the-music-and-the-sounds.md:132` ≈ `docs/intent/build-order/item-19.md:2` | same | Both retain the owner's restriction on whose event sounds can be heard. |
| D183 | `docs/design/45-the-music-and-the-sounds.md:252` ≈ `docs/rounds/2026-10-31-music-composing.md:92` | same | Both describe the same changing drum patterns as mood changes. |
| D184 | `docs/design/46-the-opening-as-it-stood.md:42` ≈ `docs/rounds/2026-11-01-opening-as-it-stood.md:55` | same | The design repeats the location and resulting neighbors of the Shasu from the historical map round. |
| D185 | `docs/design/46-the-opening-as-it-stood.md:117` ≈ `docs/rounds/2026-11-01-opening-as-it-stood.md:137` | same | Both record how house names are formed from the first king. |
| D186 | `docs/design/48-what-a-king-can-count.md:76` ≈ `docs/rounds/2026-11-02-what-a-king-can-count.md:65` | same | The history and design use the same levy calculation as counts age. |
| D187 | `docs/design/50-the-export.md:44` ≈ `docs/rounds/2026-11-02-export-audit.md:36` | same | The same policy excludes sensitive material from the game record. This is an administrative comparison only. |
| D188 | `docs/design/52-the-season-plays-out.md:158` ≈ `docs/rounds/2026-11-03-season-plays-out.md:142` | same | The quoted scope of the animated unit work agrees in both records. |
| D189 | `docs/design/52-the-season-plays-out.md:195` ≈ `docs/rounds/2026-11-03-season-plays-out.md:197` | same | The same scale and maximum figure count are recorded as presentation parameters. |
| D190 | `docs/design/55-history-search-names.md:3` ≈ `docs/rounds/2026-11-07-history-search-names.md:12` | same | Both introduce history, search and names with the same item reference. |
| D191 | `docs/design/55-history-search-names.md:16` ≈ `docs/rounds/2026-11-07-history-search-names.md:57` | same | Both describe a title as a claim on a realm and leave who may take it open. |
| D192 | `docs/design/57-every-person.md:3` ≈ `docs/rounds/2026-11-07-every-person.md:5` | same | The design and round cite the same item on scoring every person. |
| D193 | `docs/design/57-every-person.md:25` ≈ `docs/rounds/2026-11-07-every-person.md:29` | same | The model king's request retains the same trait selection from the round. |
| D194 | `docs/design/57-every-person.md:120` ≈ `docs/rounds/2026-11-07-every-person.md:249` | same | The account of fleeing a city by road and ruling while travelling recurs in design. |
| D195 | `docs/design/57-every-person.md:122` ≈ `docs/rounds/2026-11-07-every-person.md:251` | same | The same propagation of news of a king's death is described twice. |
| D196 | `docs/design/57-every-person.md:142` ≈ `docs/rounds/2026-11-07-every-person.md:259` | same | The script's restoration of an heir in exile is documented in the round and design. |
| D197 | `docs/design/58-the-balance-pass.md:26` ≈ `docs/rounds/2026-11-07-balance-pass.md:162` | same | Both record the balance change to six breach steps per wall level. |
| D198 | `docs/design/58-the-balance-pass.md:64` ≈ `docs/rounds/2026-11-07-balance-pass.md:348` | same | The balance record and design give the same fields and intervals for spending reports. |
| D199 | `docs/design/58-the-balance-pass.md:116` ≈ `docs/rounds/2026-11-12-balance-pass-f3-rest.md:56` | same | Both retain the small-king peace rule with the same strength threshold. |
| D200 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:5` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:28` | same | The player's explanation and owner intent agree that position and resources distinguish courts under shared rules. |
| D201 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:9` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:30` | stricter or narrower | The player summary names fewer Egyptian shortages, leaving out copper and other risks named in intent. |
| D202 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:11` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:31` | stricter or narrower | The shorter player account omits specific raiders and the contested copper source. |
| D203 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:13` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:32` | same | Both give Mitanni the same crossing and survival predicament between Hatti and Assyria. |
| D204 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:16` = `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:33` | same | The player and design views give identical accounts of Babylonia's trading position. |
| D205 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:18` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:34` | same | Both link Assyria's bid for recognition to the protest in EA 9. |
| D206 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:21` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:35` | **contradicting** | The player guide says river gold for Arzawa. Intent specifies timber and docs/history/05-economy.md:21 expressly excludes that river gold by the owner's decision. |
| D207 | `docs/design/61-the-rules-a-player-reads/05-the-courts.md:26` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:38` | same | Both introduce the contested Levant through the letters of Rib-Hadda and the same rival powers. |
| D208 | `docs/design/61-the-rules-a-player-reads/07-playing-with-claude.md:5` ≈ `docs/for-developers.md:15` | different | Opening a local server and choosing a seat in an existing game are separate reader tasks. |
| D209 | `docs/history/02-geography.md:103` ≈ `docs/intent/war-travel-and-the-seas/territory-and-military-part1.md:21` | same | The geography source quotes the design's standard for which terrain matters in play. |
| D210 | `docs/history/08-beyond-the-edges.md:99` ≈ `docs/intent/diplomacy-and-intelligence/languages.md:17` | same | The history page cites the same rule assigning languages by reason for arrival. |
| D211 | `docs/history/12-walls-roads-harbours.md:166` ≈ `docs/history/15-pirates-bandits-tolls.md:303` | different | The common Ahhiyawa citation supports different historical entries on fortifications and raiding. |
| D212 | `docs/history/15-pirates-bandits-tolls.md:305` ≈ `docs/history/16-the-kings-who-followed.md:127` | different | RIMA 1 is cited in two separate subject bibliographies. |

### Design exports

| ID | Locations | Verdict | Evidence |
| --- | --- | --- | --- |
| D213 | `docs/intent/build-order/front.md:1` = `docs/intent/build-order/intro.md:1` | different | The revision stamp identifies the front and introduction as separate exported sections. |
| D214 | `docs/intent/build-order/intro.md:1` = `docs/intent/build-order/item-10.md:1` | different | The introduction and item ten have independent provenance notices for revision 381. |
| D215 | `docs/intent/build-order/item-10.md:1` ≈ `docs/intent/build-order/item-10plus.md:1` | different | Item ten and its follow-up are separate cuts of the same build order. |
| D216 | `docs/intent/build-order/item-10plus.md:1` ≈ `docs/intent/build-order/item-11.md:1` | different | The same generation warning identifies different item files, ten plus and eleven. |
| D217 | `docs/intent/build-order/item-10plus.md:4` ≈ `docs/rounds/2026-10-28-people-at-home.md:42` | same | The round repeats the item rule that transferring a captive requires a guarded journey. |
| D218 | `docs/intent/build-order/item-11.md:1` ≈ `docs/intent/build-order/item-11plus.md:1` | different | The two parts of item eleven carry their own build-order revision notices. |
| D219 | `docs/intent/build-order/item-11.md:4` ≈ `docs/rounds/2026-10-29-answers-to-11b-plus.md:44` | same | The report preserves the rule on spies walking to the border and accepting travel risk. |
| D220 | `docs/intent/build-order/item-11plus.md:1` ≈ `docs/intent/build-order/item-12.md:1` | different | The same generation notice applies separately to eleven plus and twelve. |
| D221 | `docs/intent/build-order/item-12.md:1` = `docs/intent/build-order/item-13.md:1` | different | Items twelve and thirteen each require the source notice for their export. |
| D222 | `docs/intent/build-order/item-13.md:1` = `docs/intent/build-order/item-14.md:1` | different | Items thirteen and fourteen are distinct parts of the same generated revision. |
| D223 | `docs/intent/build-order/item-14.md:1` = `docs/intent/build-order/item-15.md:1` | different | Items fourteen and fifteen independently identify their source tab. |
| D224 | `docs/intent/build-order/item-15.md:1` = `docs/intent/build-order/item-16.md:1` | different | Items fifteen and sixteen have separate export notices. |
| D225 | `docs/intent/build-order/item-16.md:1` = `docs/intent/build-order/item-17.md:1` | different | Items sixteen and seventeen are separate exports with the same regeneration instruction. |
| D226 | `docs/intent/build-order/item-17.md:1` = `docs/intent/build-order/item-18.md:1` | different | Items seventeen and eighteen independently state their common source. |
| D227 | `docs/intent/build-order/item-17.md:2` ≈ `docs/rounds/2026-11-03-season-plays-out.md:68` | same | The round quotes the item's specification of seasonal conditions beneath realms. |
| D228 | `docs/intent/build-order/item-18.md:1` = `docs/intent/build-order/item-19.md:1` | different | Items eighteen and nineteen each identify the build-order revision. |
| D229 | `docs/intent/build-order/item-19.md:1` ≈ `docs/intent/build-order/item-5plus.md:1` | different | The living map and conversion items bear the same metadata on unrelated instructions. |
| D230 | `docs/intent/build-order/item-19.md:2` ≈ `docs/rounds/2026-10-31-music.md:189` | same | The music report repeats the owner's role in listening and deciding on recomposition. |
| D231 | `docs/intent/build-order/item-5plus.md:1` ≈ `docs/intent/build-order/item-6.md:1` | different | The conversion and item six carry matching provenance for separate files. |
| D232 | `docs/intent/build-order/item-6.md:1` ≈ `docs/intent/build-order/item-6plus.md:1` | different | The file-level warning applies to six and its follow-up independently. |
| D233 | `docs/intent/build-order/item-6.md:4` ≈ `docs/rounds/2026-10-27-who-decides.md:3` | same | The build split and model-selection remit for item 6c recur in the round. |
| D234 | `docs/intent/build-order/item-6plus.md:1` ≈ `docs/intent/build-order/item-7.md:1` | different | The six plus and seven files each identify their build-order export. |
| D235 | `docs/intent/build-order/item-7.md:1` = `docs/intent/build-order/item-8.md:1` | different | Seven and eight have separate contents under the same source notice. |
| D236 | `docs/intent/build-order/item-8.md:1` = `docs/intent/build-order/item-9.md:1` | different | The revision metadata applies independently to items eight and nine. |
| D237 | `docs/intent/build-order/item-9.md:1` ≈ `docs/intent/build-order/item-9plus.md:1` | different | Nine and nine plus are distinct sections of revision 381. |
| D238 | `docs/intent/build-order/item-9plus.md:1` ≈ `docs/intent/characters/characters-careers.md:1` | different | Build order 381 and Characters 31 identify different source tabs. |
| D239 | `docs/intent/build-order/items-1-to-5-done.md:1` ≈ `docs/intent/characters/characters-careers.md:1` | different | The completed-items record and careers refer to different revisions under the same template. |
| D240 | `docs/intent/build-order/not-yet-in-the-order.md:1` ≈ `docs/intent/characters/characters-careers.md:1` | different | Unscheduled work and careers use a shared export template for different tabs. |
| D241 | `docs/intent/characters/characters-careers.md:1` = `docs/intent/characters/characters-hidden-facts-memory-and-continuity.md:1` | different | Careers and hidden facts identify separate parts of Characters 31. |
| D242 | `docs/intent/characters/characters-hidden-facts-memory-and-continuity.md:1` = `docs/intent/characters/front.md:1` | different | The memory section and the Characters front each need their own source notice. |
| D243 | `docs/intent/characters/front.md:1` = `docs/intent/characters/how-scripts-and-models-play-characters.md:1` | different | The Characters front and play instructions are separate exports of revision 31. |
| D244 | `docs/intent/characters/how-scripts-and-models-play-characters.md:1` = `docs/intent/characters/skills-names-and-knowledge.md:1` | different | Play and skill sections each carry a generation notice for their own content. |
| D245 | `docs/intent/characters/skills-names-and-knowledge.md:1` = `docs/intent/characters/the-pool-of-characters.md:1` | different | Skills and pool sections have distinct targets for the same provenance notice. |
| D246 | `docs/intent/characters/the-pool-of-characters.md:1` ≈ `docs/intent/diplomacy-and-intelligence/catastrophes-and-hidden-information.md:1` | different | Characters 31 and Diplomacy 28 use the same generation template. |
| D247 | `docs/intent/diplomacy-and-intelligence/catastrophes-and-hidden-information.md:1` = `docs/intent/diplomacy-and-intelligence/envoy-authority-and-resident-envoys.md:1` | different | Catastrophes and envoy authority independently identify their source tab. |
| D248 | `docs/intent/diplomacy-and-intelligence/envoy-authority-and-resident-envoys.md:1` = `docs/intent/diplomacy-and-intelligence/envoys-mediated-delayed-agentic-communication.md:1` | different | Authority and communication have separate sections of the diplomacy export. |
| D249 | `docs/intent/diplomacy-and-intelligence/envoys-mediated-delayed-agentic-communication.md:1` = `docs/intent/diplomacy-and-intelligence/front.md:1` | different | The envoy chapter and the tab opening carry the same revision metadata. |
| D250 | `docs/intent/diplomacy-and-intelligence/front.md:1` = `docs/intent/diplomacy-and-intelligence/information-as-an-asset.md:1` | different | The opening and information chapter are independent exports of Diplomacy 28. |
| D251 | `docs/intent/diplomacy-and-intelligence/information-as-an-asset.md:1` = `docs/intent/diplomacy-and-intelligence/languages.md:1` | different | Information and languages each record the revision for their own source. |
| D252 | `docs/intent/diplomacy-and-intelligence/languages.md:1` = `docs/intent/diplomacy-and-intelligence/lies-tablets-and-scribes.md:1` | different | Languages and scribes are distinct sections using the same metadata. |
| D253 | `docs/intent/diplomacy-and-intelligence/lies-tablets-and-scribes.md:1` = `docs/intent/diplomacy-and-intelligence/messengers-and-offers.md:1` | different | The tablet and messenger files have separate export warnings. |
| D254 | `docs/intent/diplomacy-and-intelligence/messengers-and-offers.md:1` = `docs/intent/diplomacy-and-intelligence/spies-and-intelligence.md:1` | different | The messenger and spy chapters both indicate the revision from which each was generated. |
| D255 | `docs/intent/diplomacy-and-intelligence/spies-and-intelligence.md:1` = `docs/intent/diplomacy-and-intelligence/written-agreements-seals-and-forgery.md:1` | different | The spy and agreement chapters have distinct contents under matching revision notices. |
| D256 | `docs/intent/diplomacy-and-intelligence/written-agreements-seals-and-forgery.md:1` ≈ `docs/intent/victory-and-the-ending/front.md:1` | different | Two tabs happen to be at revision 28. The source tab names differ. |
| D257 | `docs/intent/engine-and-models/architecture-seats-engine-characters-narrator.md:1` = `docs/intent/engine-and-models/front.md:1` | different | The architecture chapter and opening have separate notices for Engine and models 68. |
| D258 | `docs/intent/engine-and-models/front.md:1` = `docs/intent/engine-and-models/script-mode-and-press-modes.md:1` | different | The opening and play modes identify two exports of revision 68. |
| D259 | `docs/intent/engine-and-models/script-mode-and-press-modes.md:1` = `docs/intent/engine-and-models/security-prompt-injection-and-information-leakage.md:1` | different | The mode and policy chapters use the same provenance template. |
| D260 | `docs/intent/engine-and-models/security-prompt-injection-and-information-leakage.md:1` = `docs/intent/engine-and-models/tech-stack.md:1` | different | The policy and stack chapters have separate file-level generation notices. |
| D261 | `docs/intent/engine-and-models/tech-stack.md:1` = `docs/intent/engine-and-models/turn-structure-and-the-deterministic-engine.md:1` | different | The stack and turn chapters each identify their source revision. |
| D262 | `docs/intent/engine-and-models/turn-structure-and-the-deterministic-engine.md:1` ≈ `docs/intent/ideas/beyond-the-prototype.md:1` | different | The common notice style records Engine and models 68 and Ideas 22 respectively. |
| D263 | `docs/intent/ideas/beyond-the-prototype.md:1` = `docs/intent/ideas/front.md:1` | different | The future ideas and tab opening independently identify Ideas 22. |
| D264 | `docs/intent/ideas/beyond-the-prototype.md:16` ≈ `docs/intent/victory-and-the-ending/victory-relative-scoring-and-the-random-ending.md:56` | same | Both preserve the October decision to set aside hidden power-specific objectives. |
| D265 | `docs/intent/ideas/front.md:1` = `docs/intent/ideas/other-ideas-under-consideration.md:1` | different | The Ideas opening and other proposals are distinct generated sections. |
| D266 | `docs/intent/ideas/other-ideas-under-consideration.md:1` = `docs/intent/ideas/voice-of-the-age-ideas-for-later.md:1` | different | The language proposals and other ideas each carry their own revision metadata. |
| D267 | `docs/intent/ideas/voice-of-the-age-ideas-for-later.md:1` ≈ `docs/intent/interface-and-the-council/front.md:1` | different | The same template names Ideas 22 and Interface 51. |
| D268 | `docs/intent/interface-and-the-council/front.md:1` = `docs/intent/interface-and-the-council/spectator-mode-and-analysis.md:1` | different | Interface opening and spectator analysis each identify their export. |
| D269 | `docs/intent/interface-and-the-council/spectator-mode-and-analysis.md:1` = `docs/intent/interface-and-the-council/the-players-screen.md:1` | different | Player and spectator sections carry the same warning for different files. |
| D270 | `docs/intent/interface-and-the-council/the-players-screen.md:1` = `docs/intent/interface-and-the-council/the-royal-council.md:1` | different | The player screen and council records are separate parts of revision 51. |
| D271 | `docs/intent/interface-and-the-council/the-royal-council.md:1` ≈ `docs/intent/overview/design-pillars.md:1` | different | Interface 51 and Overview 579 have different source tabs. |
| D272 | `docs/intent/land-people-and-economy/economy-and-resources-part1.md:1` ≈ `docs/intent/land-people-and-economy/economy-and-resources-part2.md:1` | different | The two parts of resources need their own provenance from revision 35. |
| D273 | `docs/intent/land-people-and-economy/economy-and-resources-part1.md:48` ≈ `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:32` | stricter or narrower | The economy list limits the broader account of Mitanni to its horses and tin route. |
| D274 | `docs/intent/land-people-and-economy/economy-and-resources-part2.md:1` ≈ `docs/intent/land-people-and-economy/front.md:1` | different | Resources part two and the opening identify different parts of the export. |
| D275 | `docs/intent/land-people-and-economy/economy-and-resources-part3.md:1` ≈ `docs/intent/land-people-and-economy/front.md:1` | different | Resources part three and the opening each identify their own origin. |
| D276 | `docs/intent/land-people-and-economy/front.md:1` = `docs/intent/land-people-and-economy/gold.md:1` | different | The Land opening and gold section share the source tab and revision only. |
| D277 | `docs/intent/land-people-and-economy/gold.md:1` = `docs/intent/land-people-and-economy/land-climate-and-rivers.md:1` | different | Gold and climate have separate revision 35 notices. |
| D278 | `docs/intent/land-people-and-economy/land-climate-and-rivers.md:1` = `docs/intent/land-people-and-economy/the-people-of-the-land.md:1` | different | Climate and population identify distinct exports of the Land tab. |
| D279 | `docs/intent/land-people-and-economy/the-people-of-the-land.md:1` ≈ `docs/intent/overview/design-pillars.md:1` | different | The template labels Land 35 and Overview 579 separately. |
| D280 | `docs/intent/overview/design-pillars.md:1` = `docs/intent/overview/front.md:1` | different | The design pillars and Overview opening each carry their own source notice. |
| D281 | `docs/intent/overview/front.md:1` = `docs/intent/overview/prototype-scope.md:1` | different | The opening and prototype scope have independent revision notices. |
| D282 | `docs/intent/overview/prototype-scope.md:1` = `docs/intent/overview/the-game-in-one-page.md:1` | different | Prototype scope and short overview identify separate parts of revision 579. |
| D283 | `docs/intent/overview/the-game-in-one-page.md:1` = `docs/intent/overview/vision-and-core-hypothesis.md:1` | different | The one-page description and vision record their own common revision. |
| D284 | `docs/intent/overview/vision-and-core-hypothesis.md:1` ≈ `docs/intent/tests-risks-and-references/front.md:1` | different | Overview 579 and Tests 18 identify different tabs using the same template. |
| D285 | `docs/intent/tests-risks-and-references/front.md:1` = `docs/intent/tests-risks-and-references/known-risks-and-mitigations.md:1` | different | The test tab front and risk chapter are separate exports. |
| D286 | `docs/intent/tests-risks-and-references/known-risks-and-mitigations.md:1` = `docs/intent/tests-risks-and-references/open-questions-and-historical-references.md:1` | different | Risks and questions each need the notice identifying revision 18. |
| D287 | `docs/intent/tests-risks-and-references/open-questions-and-historical-references.md:1` = `docs/intent/tests-risks-and-references/success-criteria-and-test-plan.md:1` | different | The questions section and test plan have matching notices for their own text. |
| D288 | `docs/intent/victory-and-the-ending/front.md:1` = `docs/intent/victory-and-the-ending/the-characters-ranking.md:1` | different | The victory front and character ranking separately identify revision 28. |
| D289 | `docs/intent/victory-and-the-ending/the-characters-ranking.md:1` = `docs/intent/victory-and-the-ending/victory-relative-scoring-and-the-random-ending.md:1` | different | Character ranking and victory scoring are distinct parts of that export. |
| D290 | `docs/intent/war-travel-and-the-seas/bands-pirates-and-outlaws.md:1` = `docs/intent/war-travel-and-the-seas/command-at-a-distance.md:1` | different | The bands and command chapters have separate generation notices for revision 114. |
| D291 | `docs/intent/war-travel-and-the-seas/command-at-a-distance.md:1` = `docs/intent/war-travel-and-the-seas/commanders.md:1` | different | Distance and commanders carry matching revision notices on separate sections. |
| D292 | `docs/intent/war-travel-and-the-seas/commanders.md:1` = `docs/intent/war-travel-and-the-seas/front.md:1` | different | The commander chapter and opening each identify the shared export. |
| D293 | `docs/intent/war-travel-and-the-seas/front.md:1` = `docs/intent/war-travel-and-the-seas/seas-interception-and-outlaws.md:1` | different | The War opening and sea chapter use file-level provenance for separate content. |
| D294 | `docs/intent/war-travel-and-the-seas/seas-interception-and-outlaws.md:1` = `docs/intent/war-travel-and-the-seas/territory-and-military-part1.md:1` | different | The sea and first territory sections are distinct exports from the same tab. |
| D295 | `docs/intent/war-travel-and-the-seas/territory-and-military-part1.md:1` ≈ `docs/intent/war-travel-and-the-seas/territory-and-military-part2.md:1` | different | The two territory parts each identify the source tab and version. |
| D296 | `docs/intent/war-travel-and-the-seas/territory-and-military-part2.md:1` ≈ `docs/intent/war-travel-and-the-seas/travel-passage-and-distance.md:1` | different | The second territory file and travel section independently give the export metadata. |
| D297 | `docs/intent/work-money-and-lending/front.md:1` = `docs/intent/work-money-and-lending/hiring-and-jobs.md:1` | different | The work tab front and hiring section have independent revision 15 notices. |
| D298 | `docs/intent/work-money-and-lending/hiring-and-jobs.md:1` = `docs/intent/work-money-and-lending/purses-and-lending.md:1` | different | Hiring and lending are separate files generated from revision 15. |
| D299 | `docs/intent/work-money-and-lending/purses-and-lending.md:1` = `docs/intent/work-money-and-lending/recruitment-background-checks-and-the-open-market.md:1` | different | Lending and recruitment independently state their common source. |
| D300 | `docs/intent/world-and-history/front.md:1` = `docs/intent/world-and-history/the-map.md:1` | different | The World opening and map each identify the export from revision 85. |
| D301 | `docs/intent/world-and-history/the-map.md:1` = `docs/intent/world-and-history/the-sources.md:1` | different | Map and sources are separate chapters with matching generated metadata. |
| D302 | `docs/intent/world-and-history/the-sources.md:1` = `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:1` | different | Sources and Great Kings identify separate sections of the history tab. |
| D303 | `docs/intent/world-and-history/the-world-seven-asymmetric-great-kings.md:1` = `docs/intent/world-and-history/voice-of-the-age-letters-customs-and-vocabulary.md:1` | different | Great Kings and period language share the same revision notice for different sections. |

### Round reports

| ID | Locations | Verdict | Evidence |
| --- | --- | --- | --- |
| D304 | `docs/rounds/2026-10-18-sleep-and-simulation.md:836` ≈ `docs/rounds/2026-10-18-sleep-and-simulation.md:896` | same | The plan repeats the timing for making news travel after the siege work. |
| D305 | `docs/rounds/2026-10-18-sleep-and-simulation.md:1343` ≈ `docs/rounds/2026-10-18-sleep-and-simulation.md:1552` | same | Both sections identify the same commit and unplayed seat implementations in that working tree. |
| D306 | `docs/rounds/2026-10-27-call-size.md:123` = `docs/rounds/2026-10-27-historical-sources.md:37` | different | The same solo figures were observed following separate historical-source and call-size changes. |
| D307 | `docs/rounds/2026-10-27-call-size.md:142` ≈ `docs/rounds/2026-10-27-ending-and-table.md:107` | different | The reported counts compare use of features at different stages. |
| D308 | `docs/rounds/2026-10-27-conversion.md:3` ≈ `docs/rounds/2026-10-27-fix-pass.md:3` | different | Conversion and follow-up have separate branch and effort disclosures. |
| D309 | `docs/rounds/2026-10-27-conversion.md:17` = `docs/rounds/2026-10-27-fix-pass.md:18` | same | The quoted task briefs both ask for high effort or disclosure of less. |
| D310 | `docs/rounds/2026-10-27-conversion.md:20` = `docs/rounds/2026-10-27-fix-pass.md:21` | same | The quoted historical branch and review rule is identical for both tasks. |
| D311 | `docs/rounds/2026-10-27-conversion.md:23` ≈ `docs/rounds/2026-10-27-fix-pass.md:24` | different | Each archived brief names its own stopping point, before step three or item 6a. |
| D312 | `docs/rounds/2026-10-27-conversion.md:25` = `docs/rounds/2026-10-27-fix-pass.md:26` | different | Each session separately records that no standing instruction was given. |
| D313 | `docs/rounds/2026-10-27-economy-at-home.md:8` ≈ `docs/rounds/2026-10-28-economy-abroad.md:3` | different | The domestic and foreign economy items point to different design notes and usage reports. |
| D314 | `docs/rounds/2026-10-27-economy-at-home.md:23` ≈ `docs/rounds/2026-10-28-economy-abroad.md:19` | different | Separate economy audits agree on spy use. The second miscites reading 7. See 2026-10-27-envoy-authority.md:66, reading 10. |
| D315 | `docs/rounds/2026-10-27-economy-at-home.md:77` = `docs/rounds/2026-10-28-economy-abroad.md:80` | different | The same heading introduces separate tables for the two economies. |
| D316 | `docs/rounds/2026-10-27-economy-at-home.md:105` ≈ `docs/rounds/2026-10-27-envoy-authority.md:83` | different | The same seed and replay procedure measured different changes. |
| D317 | `docs/rounds/2026-10-27-economy-at-home.md:139` ≈ `docs/rounds/2026-10-28-economy-abroad.md:128` | different | The two reports identify separate sets of questions and different counts carried into progress. |
| D318 | `docs/rounds/2026-10-27-ending-and-table.md:3` ≈ `docs/rounds/2026-10-27-remove-csharp.md:3` | different | Ending and removal work report their own usage independently. |
| D319 | `docs/rounds/2026-10-27-ending-and-table.md:107` ≈ `docs/rounds/2026-10-27-historical-sources.md:38` | different | The same counts are used to establish equivalence after separate items. |
| D320 | `docs/rounds/2026-10-27-ending-and-table.md:142` ≈ `docs/rounds/2026-10-27-map-and-seas.md:168` | different | The review accounts concern different diffs and findings. |
| D321 | `docs/rounds/2026-10-27-envoy-authority.md:83` ≈ `docs/rounds/2026-10-27-map-and-seas.md:59` | different | The post-envoy and map records apply the same benchmark to different features. |
| D322 | `docs/rounds/2026-10-27-envoy-authority.md:104` = `docs/rounds/2026-10-27-structured-press.md:87` | same | Both reports quote the same requirement for new rules to be used by script seats. |
| D323 | `docs/rounds/2026-10-27-historical-sources.md:37` = `docs/rounds/2026-10-27-who-decides.md:75` | different | Identical benchmark figures belong to different runs with separate changes. |
| D324 | `docs/rounds/2026-10-27-historical-sources.md:38` ≈ `docs/rounds/2026-10-27-who-decides.md:85` | different | One checks historical-source work against counts at 6c. The other checks the pre-6c state against 6b. |
| D325 | `docs/rounds/2026-10-27-map-and-seas.md:10` ≈ `docs/rounds/2026-10-27-travel-and-news.md:12` | different | These are separate design inquiries at different item boundaries. |
| D326 | `docs/rounds/2026-10-27-map-and-seas.md:90` ≈ `docs/rounds/2026-10-27-travel-and-news.md:92` | same | Both apply the same script-player coverage criterion. The results belong to the respective items. |
| D327 | `docs/rounds/2026-10-27-map-and-seas.md:168` ≈ `docs/rounds/2026-10-27-structured-press.md:151` | different | Map and structured communication records refer to different reviews. |
| D328 | `docs/rounds/2026-10-27-remove-csharp.md:3` ≈ `docs/rounds/2026-10-28-answers-to-11b.md:3` | different | The two sessions document their own effort and usage. |
| D329 | `docs/rounds/2026-10-27-structured-press.md:58` ≈ `docs/rounds/2026-10-27-travel-and-news.md:57` | different | The same comparison method tests communication and travel changes separately. |
| D330 | `docs/rounds/2026-10-27-structured-press.md:87` ≈ `docs/rounds/2026-10-27-travel-and-news.md:92` | same | Both state the script-seat participation requirement for new rules. |
| D331 | `docs/rounds/2026-10-27-structured-press.md:151` = `docs/rounds/2026-10-27-travel-and-news.md:152` | different | The review formula describes separate diffs and their own findings. |
| D332 | `docs/rounds/2026-10-27-travel-and-news.md:152` = `docs/rounds/2026-10-28-money-and-work.md:187` | different | The identical introduction concerns separate travel and employment reviews. |
| D333 | `docs/rounds/2026-10-27-who-decides.md:15` ≈ `docs/rounds/2026-10-28-characters-who-they-are.md:3` | different | The usage disclosures belong to distinct model-control and character sessions. |
| D334 | `docs/rounds/2026-10-28-answers-to-11b.md:73` ≈ `docs/rounds/2026-10-28-characters-who-they-are.md:85` | different | The character and answers rounds use different baselines for the same comparison method. |
| D335 | `docs/rounds/2026-10-28-characters-who-they-are.md:21` ≈ `docs/rounds/2026-10-28-economy-abroad.md:19` | different | The two initial feature counts check changes against separate preceding items. |
| D336 | `docs/rounds/2026-10-28-characters-who-they-are.md:85` ≈ `docs/rounds/2026-10-28-economy-abroad.md:98` | different | The incoming comparisons are against items 9+b and 9+a respectively. |
| D337 | `docs/rounds/2026-10-28-characters-who-they-are.md:111` = `docs/rounds/2026-10-28-people-at-home.md:90` | different | The same reading convention introduces different lists of owner decisions. |
| D338 | `docs/rounds/2026-10-28-characters-who-they-are.md:165` ≈ `docs/rounds/2026-10-28-money-and-work.md:187` | different | The character and employment reviews record their own findings. |
| D339 | `docs/rounds/2026-10-28-city-states.md:10` ≈ `docs/rounds/2026-10-29-answers-to-11plus.md:13` | different | The two design inquiries start from different source revisions, including Build order 81 and 88. |
| D340 | `docs/rounds/2026-10-28-economy-abroad.md:98` ≈ `docs/rounds/2026-10-28-people-across-borders.md:145` | different | Economy and border records measure separate changes against different baselines. |
| D341 | `docs/rounds/2026-10-28-harvests-and-answers.md:7` ≈ `docs/rounds/2026-10-28-money-and-work.md:21` | same | The owner's instruction allowing models to alter clauses is quoted in both. |
| D342 | `docs/rounds/2026-10-28-harvests-and-answers.md:119` ≈ `docs/rounds/2026-10-28-people-at-home.md:153` | different | The common feature-usage legend applies to separate harvest and domestic tables. |
| D343 | `docs/rounds/2026-10-28-harvests-and-answers.md:140` ≈ `docs/rounds/2026-10-28-roads-and-reputations.md:72` | different | Harvest and roads reports compare different changes with the same seeds. |
| D344 | `docs/rounds/2026-10-28-jobs-and-money-answers.md:78` ≈ `docs/rounds/2026-10-28-money-and-work.md:168` | different | The employment revision and original employment change have separate benchmark runs. |
| D345 | `docs/rounds/2026-10-28-money-and-work.md:73` = `docs/rounds/2026-10-28-people-across-borders.md:56` | different | The convention for reading questions introduces independent sets of owner choices. |
| D346 | `docs/rounds/2026-10-28-money-and-work.md:144` ≈ `docs/rounds/2026-10-28-people-at-home.md:153` | different | The usage legend introduces separate records for money and domestic features. |
| D347 | `docs/rounds/2026-10-28-money-and-work.md:168` ≈ `docs/rounds/2026-10-28-people-across-borders.md:145` | different | The comparisons use the same protocol for employment and border work. |
| D348 | `docs/rounds/2026-10-28-money-and-work.md:187` = `docs/rounds/2026-10-28-people-across-borders.md:171` | different | The common review description refers to separate reviewers' findings on two items. |
| D349 | `docs/rounds/2026-10-28-people-across-borders.md:36` ≈ `docs/rounds/2026-10-28-people-at-home.md:41` | same | The earlier decision on a full audience for a false envoy is carried forward explicitly. |
| D350 | `docs/rounds/2026-10-28-people-across-borders.md:56` ≈ `docs/rounds/2026-10-28-people-at-home.md:90` | different | Border and domestic work each introduce their own set of readings and alternatives. |
| D351 | `docs/rounds/2026-10-28-people-across-borders.md:123` ≈ `docs/rounds/2026-10-28-people-at-home.md:153` | different | The same table convention applies to different features across borders and at home. |
| D352 | `docs/rounds/2026-10-28-people-across-borders.md:145` = `docs/rounds/2026-10-28-people-at-home.md:172` | different | The two reports use the same comparison method before and after separate changes. |
| D353 | `docs/rounds/2026-10-28-people-across-borders.md:171` = `docs/rounds/2026-10-28-people-at-home.md:200` | different | The reviewer formula introduces two independent reviews of different diffs. |
| D354 | `docs/rounds/2026-10-29-answers-to-11b-plus.md:101` ≈ `docs/rounds/2026-10-29-legends.md:58` | different | The reports apply common design criteria to different decisions and record different dispositions. |
| D355 | `docs/rounds/2026-10-29-answers-to-11plus.md:13` ≈ `docs/rounds/2026-10-29-languages.md:12` | different | Separate design inquiries used different sets of source tabs. |
| D356 | `docs/rounds/2026-10-29-answers-to-11plus.md:18` ≈ `docs/rounds/2026-10-29-cities-defended.md:25` | different | The same list of deferred coverage accompanies checks against two builds. |
| D357 | `docs/rounds/2026-10-29-answers-to-11plus.md:51` ≈ `docs/rounds/2026-10-29-cities-defended.md:64` | different | The starting points are the merges of 144 and 143 respectively. |
| D358 | `docs/rounds/2026-10-29-answers-to-13.md:35` ≈ `docs/rounds/2026-10-31-music-composing.md:143` | different | The reviewer inputs are similar, but the issues found and examined changes differ. |
| D359 | `docs/rounds/2026-10-29-command-at-a-distance.md:3` ≈ `docs/rounds/2026-10-29-languages.md:8` | different | The command item records carryovers and the languages item reports none. |
| D360 | `docs/rounds/2026-10-29-command-at-a-distance.md:27` ≈ `docs/rounds/2026-10-29-legends.md:17` | different | The pre-item coverage checks start from 11f and 13+ respectively. |
| D361 | `docs/rounds/2026-10-29-command-at-a-distance.md:134` ≈ `docs/rounds/2026-10-29-languages.md:68` | different | Separate command and languages comparisons use 11f and 11e baselines. |
| D362 | `docs/rounds/2026-10-29-map-at-a-glance.md:3` ≈ `docs/rounds/2026-10-29-map-uncluttered.md:10` | different | The shared presentation-only justification applies independently to two map changes. |
| D363 | `docs/rounds/2026-10-29-map-at-a-glance.md:10` ≈ `docs/rounds/2026-10-29-map-uncluttered.md:14` | different | Each map item checked design changes for its own branch and time interval. |
| D364 | `docs/rounds/2026-10-31-crash-and-speed.md:9` = `docs/rounds/2026-10-31-music.md:15` | same | The 31 October instruction on saving unfinished work is quoted in both lane histories. |
| D365 | `docs/rounds/2026-10-31-improvement-audit.md:284` ≈ `docs/rounds/2026-10-31-music.md:15` | same | The improvement audit and music account preserve the same immediate instruction to push existing work. |
| D366 | `docs/rounds/2026-10-31-music-composing.md:33` ≈ `docs/rounds/2026-10-31-music.md:16` | same | Both music records quote the decision to keep that lane running and resume after the audit. |
| D367 | `docs/rounds/2026-10-31-music-composing.md:36` ≈ `docs/rounds/2026-10-31-music.md:18` | same | Both music records relay the same instruction to read the revised music item before composing. |
| D368 | `docs/rounds/2026-10-31-music-composing.md:160` = `docs/rounds/2026-10-31-music.md:101` | different | The same applicability decision was recorded separately for composition and music delivery. |
| D369 | `docs/rounds/2026-11-02-governors-grants-map.md:163` ≈ `docs/rounds/2026-11-02-offer-carriers.md:3` | same | Both cite the owner's decision on passing or selling news as a carrier. |
| D370 | `docs/rounds/2026-11-02-history-unclear-cities.md:3` ≈ `docs/rounds/2026-11-02-history-unclear-land.md:3` | different | The cities and land follow-ups take distinct portions of the historical source check. |
| D371 | `docs/rounds/2026-11-02-history-unclear-cities.md:37` = `docs/rounds/2026-11-02-history-unclear-land.md:38` | different | The same replay command points to separate pull requests and their own evidence. |
| D372 | `docs/rounds/2026-11-02-history-unclear-courts.md:3` ≈ `docs/rounds/2026-11-02-history-unclear-land.md:3` | different | The courts and land follow-ups divide the historical check by subject. |
| D373 | `docs/rounds/2026-11-02-history-unclear-land.md:3` ≈ `docs/rounds/2026-11-02-history-unclear-trade-arms.md:3` | different | The land and trade follow-ups address different parts of the historical review. |
| D374 | `docs/rounds/2026-11-03-grants-heard.md:43` ≈ `docs/rounds/2026-11-03-levy-drop-heard.md:46` | different | The grant and levy records establish replay evidence for separate corrections. |
| D375 | `docs/rounds/2026-11-03-grants-heard.md:65` ≈ `docs/rounds/2026-11-03-narrowed-passage.md:48` | different | The clean follow-up wording belongs to different review cycles. |
| D376 | `docs/rounds/2026-11-03-narrowed-passage.md:9` ≈ `docs/rounds/2026-11-06-people-places.md:9` | different | Two change sets independently recorded file sizes against the same limit. |
| D377 | `docs/rounds/2026-11-03-narrowed-passage.md:55` ≈ `docs/rounds/2026-11-03-one-clock.md:104` | different | The escalation procedure is repeated for reviews with different scores and dispositions. |
| D378 | `docs/rounds/2026-11-03-narrowed-passage.md:76` ≈ `docs/rounds/2026-11-03-repudiation-heard.md:64` | different | The first review counts differ between passage and repudiation. |
| D379 | `docs/rounds/2026-11-03-one-clock.md:12` ≈ `docs/rounds/2026-11-06-people-places.md:9` | different | The time and place reports measured different groups of files. |
| D380 | `docs/rounds/2026-11-03-repudiation-heard.md:10` ≈ `docs/rounds/2026-11-06-people-places.md:9` | different | The largest file overlaps, but the figures certify separate changes. |
| D381 | `docs/rounds/2026-11-06-far-archive-home.md:19` ≈ `docs/rounds/2026-11-06-far-border-word.md:17` | different | Different design chapters changed for the two rules despite the common rulebook reference. |
| D382 | `docs/rounds/2026-11-06-slop-audit-rulebook.md:77` = `docs/rounds/2026-11-06-slop-audit-seat-view.md:76` | different | The rationale introduces separate retained checks for rulebook and seat text. |
| D383 | `docs/rounds/2026-11-07-balance-pass.md:5` ≈ `docs/rounds/2026-11-07-every-person.md:10` | different | The fallback design check was applied separately for balance and person work. |
| D384 | `docs/rounds/2026-11-07-balance-pass.md:26` ≈ `docs/rounds/2026-11-07-balance-pass.md:606` | same | Part F's opening plan and final list preserve the same scope of the remaining audit. |
| D385 | `docs/rounds/2026-11-07-balance-pass.md:85` ≈ `docs/rounds/2026-11-07-balance-pass.md:157` | different | Part A and B merge commits are separate baselines for the design inquiry. |
| D386 | `docs/rounds/2026-11-07-balance-pass.md:148` ≈ `docs/rounds/2026-11-07-every-person.md:387` | different | Counting changes in balance and person work each required a separate feature-use judgment. |
| D387 | `docs/rounds/2026-11-07-balance-pass.md:157` ≈ `docs/rounds/2026-11-07-balance-pass.md:240` | different | Part B and C merge commits are distinct starting points for the check. |
| D388 | `docs/rounds/2026-11-07-balance-pass.md:331` ≈ `docs/rounds/2026-11-07-every-person.md:387` | different | One changes a person's request, the other changes counting. Each gives its own reason. |
| D389 | `docs/rounds/2026-11-07-balance-pass.md:606` = `docs/rounds/2026-11-11-balance-pass-f2.md:195` | same | The balance follow-up carries the same remaining tasks on people, starting positions and commanders. |
| D390 | `docs/rounds/2026-11-07-balance-pass.md:608` ≈ `docs/rounds/2026-11-11-balance-pass-f2.md:197` | stricter or narrower | The first stop includes owner readings as well as questions. The later wording names questions only. |
| D391 | `docs/rounds/2026-11-07-every-person.md:10` ≈ `docs/rounds/2026-11-07-raiders-from-beyond-the-map.md:9` | different | Separate person and raider tasks record their own design access and fallback. |
| D392 | `docs/rounds/2026-11-07-every-person.md:167` ≈ `docs/rounds/2026-11-07-every-person.md:263` | different | The two stages identify different affected rulebook sections and corresponding updates. |
| D393 | `docs/rounds/2026-11-11-phone-frames.md:114` ≈ `docs/rounds/2026-11-12-phone-frames-2.md:139` | same | Both record the same historical interpretation that issue 666 supplies the brief for this work. |
| D394 | `docs/rounds/2026-11-12-phone-frames-2.md:3` ≈ `docs/rounds/2026-11-19-phone-frames-5.md:3` | different | The shared phone brief identifies different passes, contributors and starting conditions. |
| D395 | `docs/rounds/2026-11-12-phone-frames-2.md:121` ≈ `docs/rounds/2026-11-12-phone-frames-3.md:145` | same | Both name a real device as an outstanding measurement beyond desktop simulation. |
| D396 | `docs/rounds/2026-11-12-phone-frames-2.md:139` ≈ `docs/rounds/2026-11-12-phone-frames-3.md:171` | same | The second and third passes repeat the same reason for using issue 666 as the brief. |
| D397 | `docs/rounds/2026-11-12-phone-frames-3.md:8` ≈ `docs/rounds/2026-11-13-phone-frames-4.md:8` | different | The same environment description establishes conditions for two separate measurements. |
| D398 | `docs/rounds/2026-11-12-phone-frames-3.md:103` ≈ `docs/rounds/2026-11-13-phone-frames-4.md:82` | different | The same two-minute phone procedure compares different builds. |
| D399 | `docs/rounds/2026-11-12-phone-frames-3.md:145` = `docs/rounds/2026-11-13-phone-frames-4.md:160` | same | The next two passes still call out the same absence of real-device evidence. |
| D400 | `docs/rounds/2026-11-12-phone-frames-3.md:171` = `docs/rounds/2026-11-13-phone-frames-4.md:188` | same | These passes apply the same recorded design-check interpretation for issue 666. |
| D401 | `docs/rounds/2026-11-13-phone-frames-4.md:157` ≈ `docs/rounds/2026-11-19-phone-frames-5.md:83` | same | The follow-up carries forward the same desktop seasonal raster measurement. |
| D402 | `docs/rounds/2026-11-13-phone-frames-4.md:164` ≈ `docs/rounds/2026-11-19-phone-frames-5.md:69` | different | The reports establish scope separately for two branches that left the engine and worker messages untouched. |

## Local overlaps

Both counts: 43 project rule keys from `node -p 'Object.keys(require("./checks/holders.json").holders).length'` and 43 answers in key order, O1–O43.

The auditor added 47 observations beyond that list. These cover 21 further instructions and descriptions, 22 checks and integrations, and four groups of redirect references. They record a manual comparison, with no claim that a command found every paraphrase. The 90 answers below give the local source and the reason for each comparison.

[1–43 Declared rules](#declared-rules) · [44–64 Instructions and descriptions](#instructions-and-descriptions) · [65–86 Checks and integrations](#checks-and-integrations) · [87–90 Redirects](#redirects)

### Declared rules

| ID | Verdict | Evidence |
| --- | --- | --- |
| O1 | stricter or narrower | AGENTS.md:54–56 directs the shared reading limit (rule R117) to a particular archived specification and the needed numbered question. |
| O2 | stricter or narrower | AGENTS.md:57–59 names the local quiet commands for rule R117 and distinguishes simulation seats from helpers (core/tasks/helpers.md). |
| O3 | different | AGENTS.md:60–61 reserves the generated design and builder files for a design refresh, adding the destination of a reading under rule R112. |
| O4 | stricter or narrower | AGENTS.md:62–65 defines minimal game worlds, three exceptions and the ten-minute goal under rule R127. |
| O5 | different | AGENTS.md:66–67 places standing instructions in the next design export and removes the temporary copy, an application of rule R121. |
| O6 | stricter or narrower | AGENTS.md:68 determines how the review classes of rule R341 apply to historical dossiers and game data. |
| O7 | stricter or narrower | AGENTS.md:69–71 adds permitted side work and a title convention to rules R165–R166 and the independent-lane requirements. |
| O8 | stricter or narrower | SECURITY.md:7 identifies the local scope of the protected-files policy in floor rules R2 and R34. |
| O9 | stricter or narrower | SECURITY.md:8–11 maps that policy to the project's automation category. |
| O10 | stricter or narrower | SECURITY.md:12 maps that policy to the project's rule files. |
| O11 | stricter or narrower | SECURITY.md:13–16 maps that policy to the project's checks. |
| O12 | stricter or narrower | SECURITY.md:17 declares local input classes under floor rule R28. |
| O13 | stricter or narrower | SECURITY.md:18–19 names the model reply category under the input policy. |
| O14 | stricter or narrower | SECURITY.md:20 names the save and link categories under that policy. |
| O15 | stricter or narrower | SECURITY.md:21–22 identifies the game's integration category under that policy. |
| O16 | stricter or narrower | SECURITY.md:23 names the local markup context for floor rule R32. |
| O17 | stricter or narrower | SECURITY.md:24 identifies the game browser setting of floor rule R49. |
| O18 | stricter or narrower | SECURITY.md:25–27 adds a player-specific policy to the browser setting. |
| O19 | stricter or narrower | SECURITY.md:28–29 identifies the site's content policy under the shared browser requirement. |
| O20 | stricter or narrower | SECURITY.md:30–31 declares the scope of the local browser distribution. |
| O21 | stricter or narrower | SECURITY.md:32–36 maps the licence policy of floor rule R33 to the game's distribution. |
| O22 | stricter or narrower | SECURITY.md:37 applies the shared installation restriction through the local .npmrc. Keep the project-specific setting and owner control of floor wording. |
| O23 | stricter or narrower | SECURITY.md:38 identifies the local package file category for floor rule R27. |
| O24 | different | docs/builder-rules.md:2 is an export title. scripts/design-copy.py:66–76 separates the builder section from the order of items. |
| O25 | stricter or narrower | docs/builder-rules.md:4 supplies exact brief sources and rechecks of a changing design under core/tasks/reviews.md, rule R374. |
| O26 | stricter or narrower | docs/builder-rules.md:5 adds model-field relevance and identifiers to rule R279's separation of facts and voice. |
| O27 | stricter or narrower | docs/builder-rules.md:6 sets item 18 as the tuning pass and ties changes to save versions, beyond rule R278. |
| O28 | stricter or narrower | docs/builder-rules.md:7 restricts use of paid models beyond the shared cap (rule R13). AGENTS.md:24–25 explicitly protects this rule. |
| O29 | same | docs/builder-rules.md:8 repeats rule R261's rationale for strong bots. The game-specific assignment of script kings and characters to measurement stands in core-manifest.md:31. |
| O30 | **contradicting** | docs/builder-rules.md:9 requires an ongoing measurement table in the order file contrary to rule R136. The additional checks of bot play in that sentence serve R255 and R257. |
| O31 | stricter or narrower | docs/builder-rules.md:10 requires before-and-after benchmarks and a one-time all-feature audit beyond rule R255's same-change correction. |
| O32 | different | docs/builder-rules.md:11 distinguishes improving the scripts from altering balance and explains the timing in line 6. |
| O33 | **contradicting** | docs/builder-rules.md:12 requires done entries, branch, report and decisions. R136 in core/roles/shared/inbox.md:43–48 limits the queue to order. No Differences entry under rule R126. |
| O34 | stricter or narrower | docs/builder-rules.md:13 applies rule R112 to the game's specific Stop for review label and places the questions in its item report. |
| O35 | stricter or narrower | docs/builder-rules.md:14 adds game-specific timing examples and what to do if a planned split impairs the finished game, applying rule R277. |
| O36 | stricter or narrower | docs/review-guidelines.md:7–8 adds dossier passages to the design brief of rule R357 and specifies the blocking condition. |
| O37 | stricter or narrower | docs/review-guidelines.md:10–16 adds anchored citations, evidence grading and an estimate procedure to rule R265. |
| O38 | stricter or narrower | docs/review-guidelines.md:18–22 extends rule R253 to past views, replays, exports and every reviewer's remit. |
| O39 | stricter or narrower | docs/review-guidelines.md:24–27 explicitly applies rule R152 to period idiom, seasonal repetition and fit in the seat view. |
| O40 | different | docs/threat-model.md:6–7 supplements the shared participants in rule R16 with game-specific parties. |
| O41 | different | docs/threat-model.md:8–9 adds the local player setting to the interests covered by rule R17. |
| O42 | different | docs/threat-model.md:10–11 supplies the game-specific categories called for by rule R19. |
| O43 | different | docs/threat-model.md:12 distinguishes deception in play from the scope of the shared threat model. |

### Instructions and descriptions

| ID | Verdict | Evidence |
| --- | --- | --- |
| O44 | **contradicting** | core-manifest.md:34, AGENTS.md:35 and docs/BUILD-PROGRESS.md:68–75 repeat the running results instruction from docs/builder-rules.md:9 against core/roles/shared/inbox.md:43. The table is empty after PR 1067. The instruction remains. |
| O45 | different | core-manifest.md:33 and docs/BUILD-PROGRESS.md:64 openly queue the always-use arm and threshold. This records incomplete adoption of rule R255. It grants no standing exception. |
| O46 | same | AGENTS.md:46–47 and docs/builder-rules.md:4 give the same twice-per-item design inquiry. docs/intent/INDEX.md:9–15 specifies how. Generated sources belong to the design refresh. |
| O47 | same | AGENTS.md:48–50 and docs/intent/overview/the-game-in-one-page.md:4 repeat the per-item read. core-manifest.md:18,25 names the actual settling and review reference. |
| O48 | same | AGENTS.md:33,60 and docs/intent/INDEX.md:3 repeat the no-edit rule. scripts/design-copy.py:128,207 generates the local warnings. Keep the warning where a reader enters. |
| O49 | same | AGENTS.md:89–90 and docs/review-guidelines.md:3–5 repeat core/roles/shared/review-guidelines.md:3–4. Keep the local path and owner restriction at the entry. |
| O50 | same | AGENTS.md:76–80 and docs/for-developers.md:20–32 give the same setup, test, smoke and replay commands. Keep a single explanation and preserve quick access to commands. |
| O51 | same | .claude/agents/Explore.md:8–9 repeats rule R117 and the manifest's 50 KB mark. Its repository map and output restrictions are specific to the helper. |
| O52 | same | .claude/agents/Explore.md:13–14 repeats core/tasks/helpers.md:11 on reporting file locations and conclusions. Its ban on edits and running tests still adds a local limit. |
| O53 | stricter or narrower | sim/README.md:98–102, docs/PLAY-PROMPT.md:28–33 and docs/SIMULATION-PROMPT.md:30–35 share the general §14 policy and add game-specific stop points. The simulation prompt at lines 11–12 also applies the protected model limit in docs/builder-rules.md:7. |
| O54 | different | docs/PLAY-PROMPT.md:3–12 is addressed to an owner playing locally. It is distinct from the builder's paid-run limit. sim/README.md is its setup reference. |
| O55 | same | docs/review-guidelines.md:7–8 and 10–11 give the same missing-source block. The design brief must additionally include dossier passages. |
| O56 | same | docs/intent/overview/design-pillars.md:11 expressly points to rule R279 by name. That pointer serves the one authoritative statement. |
| O57 | stricter or narrower | docs/intent/overview/design-pillars.md:12,17 extends rules R252, R253 and R257 to the three named kinds of seat, including the common interface. |
| O58 | stricter or narrower | docs/intent/overview/design-pillars.md:15 applies rule R269 to the map, initial holdings and starting temperament. |
| O59 | stricter or narrower | docs/intent/overview/design-pillars.md:19 applies rule R279 to the division between script decisions and standing answers. |
| O60 | stricter or narrower | docs/intent/overview/design-pillars.md:23–31 supplies carriers, skills, evidence, conserved stocks, location and incentives under rules R263–R269. |
| O61 | same | docs/intent/overview/design-pillars.md:32 points to rule R265 by naming the period as the relevant reality. The shared rule is authoritative. |
| O62 | same | docs/intent/overview/the-game-in-one-page.md:9–10 summarizes the location and decision principles also in design-pillars.md:23–24,29. These are sections of an owner-controlled design export. |
| O63 | same | sim/README.md:46–53 provides the common home for the rule on checking completion without relaying messages in docs/PLAY-PROMPT.md:34–38 and docs/SIMULATION-PROMPT.md:37–41 (D5). The prompts also share D6–D7. Their rosters in D8–D10 differ. |
| O64 | different | docs/rounds/2026-11-10-shared-core-step-3.md:57–75 is a dated inventory, as are the archive and round sources in the twice findings. Rule 122 explicitly preserves dated records. |

### Checks and integrations

| ID | Verdict | Evidence |
| --- | --- | --- |
| O65 | different | .github/workflows/{codeql,copies,core,delete-merged-branches,licences,look,personal-terms,pr-description,preview,security-review,signatures,versions}.yml each forwards to its own reusable workflow once. The twice run reports zero duplicate calls. |
| O66 | same | .github/workflows/pages.yml:54–62 normalizes changes only to reusable workflow pins. core/scripts/select-copy.mjs:28–39 already handles those pin moves for test selection. Preserve the site's other change outputs. |
| O67 | stricter or narrower | .github/workflows/pages.yml:56–68,114–137 selects readers by a literal core/scripts/ in test files. core/scripts/select-copy.mjs:10–26 also follows other files naming the copy, imports and whole-suite cases. Keep the separate type check. |
| O68 | different | .github/workflows/pages.yml:66–73,93–112 classifies code broadly and runs four shards. It lacks the reach-based selection and failure history of core/scripts/select.mjs, rule R405. |
| O69 | different | .github/workflows/pages.yml:159–182 builds the app to exercise it with src/web/smoke.mjs, including a human seat and scripted seasons. The capture and release procedures have different purposes. |
| O70 | different | .github/workflows/pages.yml:184–219,246–265 and scripts/site-prepare.sh prepare Vite's site and delegate publication to core/scripts/site-publish.sh. The preview workflow handles a separate destination. |
| O71 | different | .github/workflows/links.yml and scripts/links.mjs:2–8 check the game's external Learn more destinations weekly. core/scripts/links.mjs:1–8 checks local rule-file references offline. |
| O72 | different | scripts/test.sh:13 reuses the shared copies, pointers and reading-size commands as part of a local typecheck, lint and test run. It implements no second version of those checks. |
| O73 | stricter or narrower | scripts/test.sh:13 calls the shared versions.mjs current function and additionally rejects an empty local list. The scheduled versions workflow compares releases against registries. |
| O74 | different | scripts/unused-code.mjs:1–7 checks TypeScript programs, entry paths and unused exceptions. core/scripts/unused.mjs:1–13 targets the core's own scripts, with Knip absent from project copies. |
| O75 | stricter or narrower | eslint.config.js:43–55 enforces skipped and focused test restrictions on the entire Vitest tree, including skipIf and runIf. core/scripts/weakened.mjs:35–47 covers common forms by line and change. |
| O76 | stricter or narrower | eslint.config.js:1–39 enforces the game's deterministic JavaScript subset including locale and numeric restrictions, going beyond rule R283. |
| O77 | different | scripts/notices.mjs:1–7 emits the bundled acknowledgements using shared licences.mjs policy. Licence eligibility and producing the notice text are different jobs. |
| O78 | different | scripts/cloud-setup.sh:8–24 uses the core's node.sh and then installs the game's npm packages and browser. The project's setup contributes additional work. |
| O79 | different | scripts/sim.sh:1–10 starts the game's replay and benchmark runner with isolated logs. It implements game measurements under rules R255–R256. |
| O80 | different | scripts/copies.json, scripts/sizes.json and checks/shape.json supply local scope and limits to the shared checks. Their baselines are data, separate from the checking logic. |
| O81 | different | .codex/hooks.json, .kiro/hooks/work-saved.json and .claude/settings.json invoke the shared work-saved hook for their respective tools, as rules R431–R432 require. The local setup target serves the game. |
| O82 | different | CLAUDE.md, the tool-specific rule and steering entries and the core skill directories provide the shared imports for rules R428–R430. They are current entry points. |
| O83 | different | scripts/design-copy.py:6–7,66–76,128,207 generates the design sections and their provenance. The core sync updates a separate source of project rules. |
| O84 | different | scripts/music/check.py:1–4 checks score and instrument ranges. scripts/map-geography.ts:1–7 generates board data. Neither repeats a general core check. |
| O85 | different | src/web/{measure,scrub,season-shots,shots,soak}.mjs exercise specific display, performance and memory scenarios. Their opening comments describe different samples and goals from smoke.mjs. |
| O86 | different | No older whole core file surfaced outside the copy. Running twice.mjs --all with --since 9f135bebba75738e1d7da4310cecb56e1cef0dc4 (a6b2fa54^1 manifest) returned the same 402 candidates byte for byte. |

### Redirects

| ID | Verdict | Evidence |
| --- | --- | --- |
| O87 | different | AGENTS.md:23 and SECURITY.md:3,42 refer to a live redirect. core/floor/topics.md points to core/floor/topics/. The reporting overlap is twice finding D3. |
| O88 | different | docs/SIMULATION-PROMPT.md:139 and docs/intent/overview/design-pillars.md:21 refer to core/modules/game-design.md, now a redirect to core/tasks/game-design.md. |
| O89 | different | docs/audio/SOURCES.md:34 and scripts/cloud-setup.sh:3 refer to core/modules/updates.md, which redirects to core/tasks/updates.md. |
| O90 | different | src/engine/src/rules/claims.ts:3 cites core/modules/how-to-work.md. The core redirect now names core/roles/shared/how-to-work.md. |
