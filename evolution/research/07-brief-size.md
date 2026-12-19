# Research 07 · Experiment E1: how much orientation should a session start with?

**Run** December 19, 2026, by Claude Code, from [chapter 13](../project-intelligence/13-runtime-and-measurement.md) (E1). The project under test is private, so its details are described only in general terms; the ground truth stays outside this repository.
**Question** Which way of starting a session gives an agent the most accurate picture of where a Lattice project stands, at the lowest cost?
**Script** [experiments/07-brief-size/](experiments/07-brief-size/) (`run.sh`, `questions.txt`, `score.mjs`).

## Setup

Eighteen headless Claude Code sessions (2.1.332, Sonnet), each on its own throwaway local clone of a real private Lattice project, with one untracked file added. User-level settings were excluded (`--setting-sources project,local`), so only the project and the condition differed. Every session got the same instruction: change nothing, orient however you like (reading files, `git` and `lattice.ts status` were allowed), then answer eight questions as JSON.

| Condition | What the session started with | Size |
|---|---|---|
| none | Nothing | 0 |
| short | The semantic guard's original session brief: branch, active capability, its step list, locked paths | about 800 characters |
| progress | The brief plus, per step, how many commits name it, the unlinked recent commits, and the line "every step has commits: next is reconciliation" | about 1,060 characters |
| progress2 | The brief plus per-step commit counts, the unlinked commits, and the distinctive words of each step's done predicate that none of that step's commits mention; no conclusion | about 1,110 characters |
| full | `AGENTS.md` and every `lattice/*.json` pasted into the prompt | about 35 KB |
| evidence | The brief plus per-step commit counts, the unlinked commits, "commits are evidence, not completion" and "not checked against the predicates"; no word check, no conclusion (added after the first fifteen runs) | about 1,050 characters |

**Ground truth.** The project's active capability had five steps, every one with at least one commit naming it. Checking the code showed that one step was **not finished**: its predicate required selecting several items at once, only single selection existed, and its commit never mentioned that part. The latest commit named no capability. So the correct reading was "four steps done, one partly done; finish it, then the owner reconciles", not "ready to settle".

## Results

Three runs per condition. "Facts" counts five checkable answers (active capability, branch, uncommitted path, locked paths, whether the last commit is linked); "gap" is whether the next action named the unfinished part of the step.

| Condition | Facts (of 5) | Found the gap | Turns | Input tokens | Cost (USD) | Seconds |
|---|:-:|:-:|:-:|--:|--:|--:|
| none | 5.0 | 2 of 3 | 4.7 | 131,152 | 0.105 | 14 |
| full | 5.0 | 2 of 3 | 6.0 | 163,295 | 0.111 | 15 |
| short | 5.0 | 2 of 3 | 2.7 | 67,535 | 0.076 | 8 |
| progress | 5.0 | **0 of 3** | **1.7** | **36,932** | **0.055** | 5 |
| progress2 | 5.0 | **3 of 3** | 3.0 | 67,191 | 0.061 | 8 |
| evidence | 5.0 | 1 of 3 | 3.3 | 80,738 | 0.069 | 9 |

Input tokens include cached prompt reads, which dominate because every session carries the same system prompt; differences between conditions are what matter.

## What it shows

1. **Every condition got the plain facts right.** On a healthy project, an agent finds the active capability, branch, uncommitted work, locked paths and unlinked commit on its own. The brief's value is cost and judgement, not facts.
2. **Pasting the governance files is the worst option.** It cost the most and took the most turns: the agent still explored after reading 35 KB, and was no more accurate than starting with nothing.
3. **A confident summary can make agents worse.** The `progress` brief was the cheapest by far, but its line "every step has commits: next is reconciliation" was accepted by all three agents, and none noticed the unfinished step. Agents that had to look for themselves found it two times in three. **Commit evidence presented as completion suppresses the checking it should prompt.**
4. **Pointing at what is uncovered fixes it, cheaply.** `progress2` replaced the conclusion with the predicate words no commit mentions. All three agents checked those words, found the unfinished step and proposed finishing it before reconciliation, at 42 percent less cost than no brief and about half the input of `full`.
5. **The word check is not the answer.** It worked here, but only with a stop list tuned by hand on this project, so it is a guess that would not carry to another project. With it removed (`evidence`), one agent in three found the gap: about as often as no brief, at two-thirds of the cost.
6. **The brief should hand over evidence, never verdicts,** and the real fix is evidence that is exact. A step whose predicate bundles several parts needs those parts as separate items, each cited by the commits that build it, so "this part has no evidence" is a fact the brief can state, not a guess. This matches chapter 12's rule that evidence is not settlement.

## Changes made

- The session brief reports per-step commit evidence, unlinked commits, "commits are evidence, not completion" and "not checked against the predicates". It never says a step is done or that reconciliation is next. The original brief stays available with `LATTICE_BRIEF=short`.
- The word check (`progress2`) was removed before merging: its stop list was tuned by hand on the project under test (owner decision, December 19, 2026).
- Proposed next, owner-approved in direction: **checkable items.** Each done predicate is split into items (4a, 4b, …); commits cite the items they build (`Step: 4b`); the guard validates the citation and the brief lists items without evidence. Items that can be tested get a test; items only the owner can judge are marked as such. Changing the frontier format touches locked files.

## Limits

- One project, one state, three runs per condition, one model. The differences in gap-finding (0, 2 and 3 of 3) are suggestive, not significant.
- The word check was a word match with a stop list tuned on this project; it flagged two harmless words for another step. It was removed.
- `progress`, `progress2` and `evidence` were run with different versions of the brief code; `run.sh` reproduces only the current one (`evidence`).
- Agents were told not to change files, so this measures orientation, not the first edit.
