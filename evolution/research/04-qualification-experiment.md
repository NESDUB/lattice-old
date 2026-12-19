# Research 04 · Qualification experiment: three ways to hold the work graph

**Run** December 19, 2026, by Claude Code on a disposable free private repository under a personal GitHub account. All content is synthetic: an imaginary audio editor.
**Question** From [chapter 12](../project-intelligence/12-github-direction.md) and [report 03b §11.1](03b-chatgpt-github-usage-project-evolution.md): which representation of the work graph covers the 25 map items best, at what cost, and how does each survive common failures?
**Script** [experiments/04-qualification/experiment.mjs](experiments/04-qualification/experiment.mjs) (stages `build`, `probe`, `project`, `inject`).

## Setup

One ground truth, represented three ways in the same repository:

| | Representation | What holds the facts | Read path |
|---|---|---|---|
| **A** | Issue-native | Issue types (Area, Step, Decision, Assumption, Blocker), sub-issue tree for areas and steps, `blocked by` dependencies, `relates to` links, issue fields (Lattice state, Priority, Next actor), a milestone, pull requests that say `Refs #n` | One paginated GraphQL query |
| **B** | Files and git | `.lattice/plan.json` on `main`, Conventional Commits with `Capability:`, `Step:`, `Variant:` and `Assumed:` trailers, branches | Local git only, offline |
| **C** | Federated | Work graph (steps, order, dependencies, blockers, priority, release, parked, next actor) from A; normative facts (area taxonomy, decisions, assumptions, active frontier, settlement) from B; evidence from both | One GraphQL query plus local git |

The ground truth: four product areas (Core engine → Front-end UI → Transport bar / Arrangement view), twelve ordered steps, thirteen prerequisites including one across areas, an external blocker, two priorities, a release milestone covering nine steps, an open owner decision with two options, two competing variant pull requests (one draft), an assumption in force, a parked step with its own branch, and one commit that belongs to no step. Seven steps are settled, one is active, one parked, three uncommitted; the correct "ready now" set is Project save and Loop region.

To support A, seven issue types (Area, Capability, Step, Decision, Variant, Assumption, Blocker) and three single-select fields (Lattice state, Next actor, plus the starter Priority) were created at account level through the GitHub settings UI. Creating them through the API needs the `user` scope, which the existing token lacked.

## Results

Scores per item: 1 correct, 0.5 partial, 0 missing. Items 12 and 13 are properties of the renderer, not of the data, so 23 items are scored.

| Item | A issue-native | B files + git (offline) | C federated |
|---|:-:|:-:|:-:|
| 1 Evolution | 1 | 1 | 1 |
| 2 Product branches | 1 | 1 | 1 |
| 3 Workflow order | 1 | 1 | 1 |
| 4 Blockers | 1 | 1 | 1 |
| 5 Dependency chains | 1 | 1 | 1 |
| 6 Priorities | 1 | 1 | 1 |
| 7 Roadmap | 1 | 1 | 1 |
| 8 Variants | 1 | 1 | 1 |
| 9 Decisions | 1 | 1 | 1 |
| 10 Repository status | 1 | 0.5 (no pull requests or CI offline) | 1 |
| 11 Plan vs reality | 0.5 (cannot see commits outside pull requests) | 1 | 1 |
| 14 You are here | 1 | 1 | 1 |
| 15 Parked work | 0.5 (state known, branch not) | 1 | 1 |
| 16 What changed | 1 | 1 | 1 |
| 17 Ready now | 1 | 1 | 1 |
| 18 Who acts | 1 | 1 | 1 |
| 19 Leverage | 1 | 1 | 1 |
| 20 Release scope | 1 | 1 | 1 |
| 21 Evidence vs completion | 1 | 0.5 (no CI offline) | 1 |
| 22 Unmapped work | 0 | 1 (with false positives, below) | 1 |
| 23 Age and momentum | 1 | 1 | 1 |
| 24 Assumptions | 1 | 1 | 1 |
| 25 Certainty | 1 | 1 | 1 |
| **Total** | **21 / 23** | **22 / 23** | **23 / 23** |

| Cost | A | B | C |
|---|---|---|---|
| Authored characters | 1,000 (titles, bodies, PR links) | 2,166 compact plan file (3,605 pretty-printed) plus trailers | A's work-graph part plus B's normative part |
| GitHub write calls to author | 53 (issues, sub-issues, dependencies, relations, fields, closures, milestone) | 0 | about 45 |
| Read calls to project | 1 GraphQL query, 13 KB | 0 (local git) | 1 GraphQL query plus local git |
| Projection time | 1.6 s | 0.7 s | 2.3 s |
| Works offline | No | Yes | Normative half only |
| Generated agent brief | — | — | 350 characters (active step, ready set, blockers, open decision with next actor, assumptions in force, unmapped work, variants) |

## Probes and failure injection

| Probe | Result | Consequence |
|---|---|---|
| Draft pull request on a free private repository | **Accepted** | Draft is usable for variants and parked work. Corrects report 03a |
| Personal-account issue types and fields | **Work** (created in account settings, set at issue creation) | No organization needed. Corrects reports 01 and 03a |
| `relates to` link between issues | Works | Usable for decision → step and assumption → step |
| Sub-issue order | Returned in creation order (A1 → A2 → A3 → A4) | Usable as workflow order within an area |
| **Dependency cycle** (A4 blocks A1 while A1 reaches A4) | **Accepted by GitHub** | Lattice must detect cycles itself; the platform does not |
| **Squash merge** with default settings | **`Step:` trailer lost** on both squash-merged pull requests; kept with a merge commit | Trailer-based evidence breaks under default squash. B then flagged the two squash commits as unmapped work (false positives). Use merge commits, configure squash to keep commit messages, or read evidence from the merged pull request |
| Deleting a merged branch | Evidence kept: the pull request link survives | PR links are more durable than branch names |
| Pushing a new commit to an open pull request | For a few seconds the API still reported the **previous head and its green check** as current | A projector must compare the pull request head SHA with the pushed SHA before trusting a check |
| Offline rebuild | B rebuilt everything from the local clone with zero API calls; A could not answer at all | Offline use needs the file half |

## What it shows

1. **No single source covers everything.** Issues alone miss work that never went through a pull request, parked branches and unmapped commits. Files and git alone miss live pull request and CI state. The federated combination covered every scorable item.
2. **Issue-native authoring is many small writes; file authoring is one reviewed diff.** A needed 53 API writes to express what B expressed in one 2 KB file and a few trailers. For an AI agent each write is a tool call; for a person they are clicks in GitHub's UI, where issue-native shines.
3. **Three platform behaviours need handling in Lattice itself:** cycles are accepted, default squash drops trailers, and check state can briefly belong to the previous head.
4. **The brief is small.** Everything an agent needs to start (where it is, what is ready, what is blocked, what needs the owner) fit in 350 characters.

## Limits

- One small synthetic project, one run, scored by our own projector. The scoring is binary or half credit per item and checks presence, not every detail (for example, B's unmapped-work score ignores its squash false positives).
- Authored characters are measured; model tokens and agent tool-call overhead are not.
- Account-level types and fields were created through the settings UI by browser automation. The API route needs the `user` scope.
- The sandbox repository was deleted after the run. The account-level issue types and fields were kept for the federated design.
