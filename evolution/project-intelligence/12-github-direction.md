# GitHub as the workspace: research and proposed direction

**Proposal · December 19, 2026, revised the same day after research 04.** This chapter brings together the ideas developed in chapters 10 and 11, three research reports and our own measurements, and proposes which direction Lattice should take. [Research 01](../research/01-github-native-semantics.md) asked where Lattice reinvents GitHub. Reports [03a (Gemini)](../research/03a-gemini-github-conveys-the-map.md) and [03b (ChatGPT)](../research/03b-chatgpt-github-usage-project-evolution.md) answered a neutral brief on conveying all 25 map items through GitHub usage. Nothing here changes Lattice's behaviour until the owner decides.

## The question

Lattice keeps project state in versioned files and is growing a visual evolution map that needs a richer semantic layer: product areas, ordered steps, blockers, variants, priorities and repository status. GitHub now models much of that natively. Where are we rebuilding what GitHub already provides, and where should the authority for each kind of fact live?

## What we had proposed

| Idea | Where | In short |
|---|---|---|
| The evolution map | Chapter 10 | Branches are product areas, stops are steps, with blockers, variant spurs, decision rings and repository marks; trunk-and-branch layout with git-graph lanes |
| The semantic layer | Chapter 11 | Derive first, capture as a by-product of what the AI already writes, ask for judgment last; a trailer vocabulary; plan-vs-reality findings |
| Repository intelligence | Chapters 10, 11 | GitHub status as an optional read-only layer, with freshness and an offline fallback |
| The repo is the record, GitHub is the workspace | This chapter | State stays in versioned files and is mirrored into GitHub as issues, sub-issues and dependencies; actions taken in GitHub come back as proposals |
| Course correction | This chapter | Deterministic checks that hand the AI a short, exact correction the moment it steps outside the agreed workflow |

## What we measured

A disposable extractor read two real repositories without writing to either (chapter 11, "Prototype results"). In a private project, 77 percent of commits already named a capability and 95 percent used conventional types and scopes; the semantic layer was largely present, unstructured. With no model, the extractor found a capability ready to reconcile, a long-running branch without a pull request, CI that never ran, unmapped work, follow-up commits on settled capabilities and possible missing dependencies. A generated working brief was about 200 tokens.

## What research 01 adds

The report's main findings, as reported. Our spot checks are listed in the report's header.

1. **GitHub now models the work graph natively.** Sub-issues for hierarchy, `blocked by` / `blocking` dependencies, `relates to` links, Projects v2 fields and roadmap views, milestones, and check runs bound to commits. We confirmed the sub-issue and dependency endpoints respond on this project's repositories.
2. **It still handles normative truth poorly.** Axioms, decisions, contracts, seams and the single-active-frontier rule must travel with branches and work offline. GitHub issues are global and unversioned.
3. **Plan gates matter.** On free private repositories, rulesets, branch protection and `CODEOWNERS` are unavailable, so a check can turn red but cannot block a merge. We confirmed the 403 on a free private repository. Its claim that issue types and fields need an organization is wrong as of November 2026 (see below).
4. **Agents should read GitHub through `gh` with projected fields, not the default MCP server.** The report cites benchmarks of roughly 1,000 tokens for a scoped `gh` query against 15,000–60,000 for the default MCP tool set. A single low-token "prime" command is recommended, which matches our ~200-token brief.
5. **Short instruction files work better.** Keep `AGENTS.md` under about 150 lines, move procedures into on-demand skills and must-hold rules into executable checks. Lattice's `AGENTS.md` is 69 lines.
6. **Conventional Commits plus standard trailers** are the zero-API, portable semantic layer. Hooks and CI are needed because models omit custom trailers unless checked.
7. **Patterns worth trying:** stacked pull requests for ordered steps, agentic workflows whose AI runs read-only and whose writes are applied by a separate validated job ("safe outputs"), check-run buttons as an owner approval gate, custom git refs for telemetry, immutable releases as settlement checkpoints, and shipping Lattice as a Spec Kit extension.
8. **Things to avoid:** handoffs, drift logs or the component registry in issues, and giving agents write tokens for issues, projects or checks.

## Where the research and our proposals agree

- Conventional Commits and git trailers are the semantic backbone; enforcement comes from hooks and CI, not prose.
- Normative truth (axioms, decisions, contracts, seams, rules) stays in versioned files.
- The map is a derived, read-only projection built from local git, the project files and one projected GitHub query.
- Agents never receive GitHub write tokens; deterministic jobs perform every GitHub write.
- A compact brief replaces reconstructing status; instruction files stay short.
- Free private repositories can detect and warn but not hard-block, which fits "warn, never block" course correction.

## Where they differ

| Topic | Our earlier proposal | Research 01 | Proposed resolution |
|---|---|---|---|
| Authority for the work graph (capabilities, steps, blockers, state) | Versioned files, mirrored one way into GitHub | GitHub issues, sub-issues, dependencies and Projects become the authority ("split authority") | Phase it. See the direction below |
| Trailer names | `Lattice-Step: CAP-5.3`, `Lattice-Area:` … | `Capability: CAP-12`, `Step: 3`, `Variant:`, `Assumed:`, `Decision:`, `Refs:` | Adopt the research's plain names; they are more conventional and readable. Chapter 11 is updated |
| Decisions | `decisions.json` | ADRs in Markdown (MADR), with Discussions for debate | Trial ADRs for human-readable decisions while keeping the compiled rules file the machine authority |
| Done predicates | In `frontier.json` | Checkboxes on the capability issue plus checks | Keep predicates in the versioned frontier; mirror them as a checklist and sub-issues |

## What reports 03a and 03b add

Both answered the same neutral brief. 03b states it checked official documentation the same day with about 206 sources; 03a states it was written without live web access. Where they disagree, our own checks side with 03b.

**Corrections to earlier claims (checked against this project's repositories):**

| Earlier claim | Correction | Basis |
|---|---|---|
| Issue types and issue fields are organization-only (01, 03a) | Available on personal accounts since November 2026 | 03b; our GraphQL check shows `issueTypes` and `issueFields` on a personal repository, with Task, Bug and Feature enabled |
| Draft pull requests need Pro on free private repositories (03a) | Free on private repositories since May 2025, per 03b | Not yet checked by us |
| Issue forms are generally available (01, 03a) | Still public preview per current documentation, per 03b | Not yet checked by us |
| — | A branch named `area/ui` blocks creating `area/ui/transport` | Reproduced locally; branch-name taxonomies must use leaf names or separate namespaces |

**Where all three reports agree:**

- GitHub's issues, sub-issues, dependencies, `relates to`, milestones and Projects can express most planning relationships; pull requests, commits and checks express operational evidence.
- Operational facts (status, history, evidence, readiness, leverage, age, drift, freshness) should be derived by code, not written by agents. 03a counts 12 of the 25 items as fully derivable; 03b lists which items are irreducible judgment: taxonomy, workflow order, blockers, priorities, future scope, alternatives, the active frontier, parked intention, next actor, release intent, settlement and assumptions.
- One authoritative source per field, a read-only compiled projection, and no bidirectional sync of the same field.
- Inline correction on a free private repository comes from agent hooks, git hooks and a wrapper command before an action, with CI reporting after; server-side enforcement needs a paid plan or a public repository.
- Agents keep ordinary commit and pull request access only.
- Preview features (stacked pull requests, issue-linked branches, repository status boards) stay optional.

**What is new:**

- **Evidence is not settlement** (03b, matching chapter 11). Merged, closed or green is evidence; owner acceptance is a separate, explicit claim.
- **Typed edges** (03b): keep `contains` (product breakdown), `requires` (prerequisite), `evidence_for` (commit, pull request, check), `alternative_to`, `supersedes` and `related_to` distinct, and never infer containment from timing.
- **A fact envelope** (03b): every fact carries its subject, source, observation time, source revision and certainty (established, inferred, unknown), with stale and conflicting as separate flags. This is item 25 made concrete.
- **Write metadata only where it is not derivable** (03b). If a pull request already links issue #123, a per-commit trailer repeating it is redundant cost. Its local experiment measured 79 percent fewer authored characters for trailers and 94 percent for a bare issue reference compared with status prose; characters, not model tokens.
- **Variants as competing pull requests** against the same issue (03a, 03b): merged is chosen, closed-unmerged is abandoned, open is under consideration, with an explicit decision record because closure alone does not say why.
- **Who acts next** derived from review requests, open decisions and failing checks, with an explicit override (03a).
- **Squash-merge can drop commit trailers from `main`** (03a, 03b). Any trailer-based design must preserve them through the chosen merge method or read them from the merged pull request.
- **IssueOps** (03b): typed slash commands in issue comments, such as `/park`, as an owner action channel, with actor validation and replay protection.
- **Six architectures** (03b): GitHub-native authority, Git-first event sourcing, versioned plan with GitHub observations, federated per-claim authority, GitHub-first with a versioned cache, and files-first with a GitHub mirror. Our earlier "phase 1" is the last of these.
- **A qualification plan** (03b): a disposable free private repository with two product areas, twelve steps, a cross-area prerequisite, a blocker, competing variants, a decision, parked work and an assumption, represented under each candidate architecture against the same ground truth, then failure injection (squash, deleted branch, cycle, stale check, offline).

**Where the reports depart from the owner's direction:** both default to colouring lines by product area. The owner's decision stands: colour carries meaning on tracks and stops; branch identity comes from position, route bullets and the tree's shape (chapter 10).

## What the experiment showed

[Research 04](../research/04-qualification-experiment.md) ran the qualification plan on a disposable free private repository with synthetic data. Issue-native representation scored 21 of 23 scorable items, files and git alone 22 (offline), and the federated combination 23. Issues alone missed work outside pull requests, parked branches and unmapped commits; files alone missed live pull request and CI state. Issue-native authoring took 53 API writes where the file representation took one 2 KB diff. Three platform behaviours need handling by Lattice: GitHub accepted a dependency cycle, default squash merges dropped commit trailers, and for a few seconds after a push the API reported the previous head's green check as current. Draft pull requests and personal-account issue types and fields both worked on the free private plan.


## Direction

[Chapter 13](13-runtime-and-measurement.md) adds a fourth layer, the agent runtime, and the experiments that decide what Lattice keeps.

**One authority per kind of fact, one compiled view of all of them.** Never let two places edit the same field.

1. **Normative truth stays in versioned files.** Axioms, rules (locked paths, one active capability, trailer rules), decisions, component contracts and the active frontier's seams and predicates. They change through pull requests and travel with branches.
2. **The semantic layer is captured where it originates, and only when not derivable.** Conventional Commits, a stable link from each pull request to its work item, and trailers only for facts nothing else carries (a new assumption, a variant, a step when the link does not imply it). The trailer vocabulary in chapter 11 is the menu, not a per-commit obligation. Trailers must survive the chosen merge method.
3. **The work graph is federated, one source per claim** (chosen by experiment, research 04). Normative facts stay in versioned files: product-area taxonomy, decisions, assumptions, the active frontier and settlement. The day-to-day work graph lives in GitHub issues: steps as Step issues under Area issues, order as sub-issue order, prerequisites and external blockers as `blocked by`, priority, Lattice state and next actor as issue fields, release scope as a milestone, decisions and assumptions linked by `relates to`. Evidence comes from both pull requests and local git. Lattice itself detects cycles, preserves trailers through the chosen merge method, and checks that a pull request's head SHA matches before trusting its checks. The reader talks to a generic work-item interface, so another host can plug in later.
4. **Repository intelligence is read-only and projected.** The map and the working brief read local git first and make a few bounded GraphQL queries for pull requests, checks, issues and dependencies. Every fact carries the 03b fact envelope: source, time, revision and certainty. Offline it reads "unavailable". Edges are typed (`contains`, `requires`, `evidence_for`, `alternative_to`, `supersedes`, `related_to`), and evidence is never shown as settlement.
5. **Agents get a brief, not raw GitHub.** A single command emits a few hundred tokens: active step, open blockers and choices, findings, repository state. Agents use `gh` with selected fields when they need more, never the default MCP tool set.
6. **Course correction closes the loop.** One versioned rules file feeds the agent hook, the git hook, `lattice.ts status` and the guard workflow. Every warning carries its fix. Hints and warnings for missing semantics; blocks only for governance; repeated misses become findings on the map, not nagging.
7. **Governed actions run through deterministic jobs.** Owner approvals use pull request review, and later check-run buttons or a safe-outputs workflow. Agents never hold write tokens for issues, projects or checks.
8. **The map is published as a static build** from `main`, locally for private projects and on GitHub Pages where the plan allows.

### Adopt, trial, avoid

| Adopt now | Trial | Avoid |
|---|---|---|
| Conventional Commits and the trailer vocabulary | Stacked pull requests for ordered steps (preview) | Handoffs, drift logs or the registry in issues or discussions |
| Hooks and a guard workflow that warn | Agentic workflows with safe outputs for governed writes (preview) | Agent write tokens for issues, projects or checks |
| Typed edges and the fact envelope in the reader | A second qualification run on a real project's history | The default GitHub MCP tool set as an agent's way of reading status |
| A compact brief command | ADRs for human-readable decisions | Bidirectional sync of the same field |
| Short `AGENTS.md`, procedures in skills | Custom refs for telemetry; git notes for late tags | Hard dependence on paid-plan or organization-only features |
| Read-only projected GitHub queries for the map | Shipping Lattice as a Spec Kit extension | Trailers that repeat what a pull request link already says |
| Evidence and settlement as separate claims | Check-run buttons via a small GitHub App; IssueOps commands | Branch-name taxonomies with nested prefixes (`area/ui` vs `area/ui/transport`) |
| | Competing pull requests as implementation variants | Colouring lines by product area (owner decision) |

## What this means for a personal account on a free plan

The project's repositories live under a personal account, with private repositories on the free plan. What works there: issues, issue types and fields, sub-issues, dependencies, `relates to` links, labels, milestones, issue forms (preview), pull requests and templates, Actions checks that report but cannot block, Projects (with the `read:project` scope), releases, trailers, notes and custom refs. What does not: rulesets, branch protection and `CODEOWNERS` enforcement on private repositories, required reviewers, repository custom properties, and GitHub Pages from a private repository. The direction above is designed to work entirely within the first list. Issue types and issue fields are available on personal accounts since November 2026 (confirmed on this project's repository), so no organization is needed for typed work items. Draft pull requests on free private repositories need a quick check.

## Decisions for the owner

| Decision | Recommendation |
|---|---|
| Trailer vocabulary | Adopt `Capability:`, `Step:`, `Area:`, `Blocked:`, `Cleared:`, `Variant:`, `Assumed:`, `Decision:`, `Refs:` as a menu, written only when not derivable |
| Work-graph authority | Federated (research 04): work graph in GitHub issues, normative facts and settlement in versioned files |
| Decisions format | Trial ADRs alongside the compiled rules |
| Agent access to GitHub | `gh` with projected fields and the brief command; no default MCP tool set |
| Organization account | Not needed; typed issue fields work on personal accounts |
| Course-correction severity | Warn for semantics, block only for governance |
| Settlement | Owner acceptance is an explicit claim, never inferred from merge, closure or green checks |
| Merge method | Choose one that preserves trailers, or read them from the merged pull request |
| Next step | Build the federated reader behind a work-item interface; set the merge method; add cycle and head-SHA checks |
| Account issue types and fields | Kept for the federated design; the sandbox was deleted after the run |
