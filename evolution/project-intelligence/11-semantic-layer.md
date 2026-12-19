# The semantic layer

**Owner direction · December 19, 2026.** The evolution map of [chapter 10](10-evolution-map.md) is only as good as the data it hooks onto. This chapter defines that data, the semantic layer, and the mechanism by which Lattice asks an AI to add it while the AI builds the project.

**The semantic layer is the set of facts the visuals can hook onto**: which product area a piece of work belongs to, the ordered steps that move it forward, what blocks it, which choices are open, what the repository shows and how the plan compares with reality. A rich picture needs rich facts. The design question is how to get them without making the AI write more.

## The principle: derive, capture, ask

Every fact is obtained in the cheapest way that can be trusted, in this order:

1. **Derive** it from what already exists: Lattice files and their git history, the commit graph, GitHub. Code computes it. No model and no tokens.
2. **Capture** it as a by-product of something the AI already writes: a commit message, a frontier, a handoff, an `ASSUMED:` line. A few tokens, at a moment the AI is writing anyway.
3. **Ask** for it only when it is a genuine judgment nobody can compute: which area a new capability belongs to, why something is blocked, which options a choice had.

The AI never maintains a map, a status file or a summary. A person enters a fact once, where it originates (chapter 01, "The maintenance budget"). The reader rebuilds every view from the sources.

## What the AI contributes

Five kinds of judgment, each at a natural moment:

| Judgment | When | Typical size |
|---|---|---|
| The product area of a capability | When the capability is crystallized | One line |
| A short name for the capability | When it is crystallized | Two to four words |
| Step identities for the done predicates | When the frontier is written | An index per predicate |
| A blocker: what it blocks, why, what clears it | When the blocker is discovered | One line |
| A choice: the options and the one taken | When the AI makes an implementation choice | One line, extending `ASSUMED:` |

Everything else in the layer is derived.

## Where each fact comes from

| Fact | Source | Cost |
|---|---|---|
| Capabilities, prerequisites, state, frontier, predicates, seams | `lattice/*.json` | Free |
| Capability state timeline (when each became active, when it settled) | Git history of `lattice/map.json` | Free |
| Frontier timeline (predicates and seams over time) | Git history of `lattice/frontier.json` | Free |
| Decision timeline | Git history of `lattice/decisions.json` | Free |
| Commits: author, dates, parents, files, churn | Git | Free |
| Conventional type and scopes | Commit subject | By-product |
| Capability and step references | Commit message (`CAP-5`, `CAP-5 step 3`) or trailer | By-product |
| Implementation choices | `ASSUMED:` lines, `Variant:` and `Assumed:` trailers | By-product |
| Local observations | `.lattice/drift.jsonl` | By-product |
| Branches, ahead/behind, merged and stale branches | Git and GitHub | Free |
| Pull requests: state, reviews, comments, files, linked issues, checklists | GitHub | Free |
| Issues: labels, milestones, assignees, blocked label, references | GitHub | Free |
| Workflows, runs, check runs, statuses | GitHub Actions | Free |
| Releases, tags, milestones, deployments, environments | GitHub | Free |
| Discussions, projects, traffic, security alerts, protection rules | GitHub, where the plan and token scopes allow | Free when available |
| Product-area suggestions | Path clusters × commit scopes × capabilities | Free (derived) |
| Co-change coupling and hotspots | Commit file lists | Free (derived) |
| Plan-vs-reality findings | Comparisons of the above | Free (derived) |
| Area, short name, step ids, blockers, choice options | The AI or the owner | Judgment |

## The capture vocabulary

Lattice reads existing conventions first and adds a small set of standard git trailers. Trailers are `Key: value` lines at the end of a commit message, parsed by `git interpret-trailers`, so no new file format is needed. The names follow the plain style recommended in [research 01](../research/01-github-native-semantics.md) and proposed in [chapter 12](12-github-direction.md).

| Trailer | Meaning | Example |
|---|---|---|
| `Capability:` | The capability this commit serves | `Capability: CAP-5` |
| `Step:` | The step of that capability it advances | `Step: 3` |
| `Area:` | The product area of a newly crystallized capability | `Area: ui/arrangement` |
| `Blocked:` | A step cannot proceed, and why | `Blocked: 4 no audio device API on Linux` |
| `Cleared:` | A blocker no longer applies | `Cleared: 4` |
| `Variant:` | A choice point: the option taken and the alternatives | `Variant: render=all-at-once; alt=per-clip-in-mixer` |
| `Assumed:` | An assumption made without owner confirmation | `Assumed: notes crossing the split are cut` |
| `Decision:` | A reference to the decision this commit applies | `Decision: DEC-008` |
| `Refs:` | Linked issue or pull request | `Refs: #42` |

```text
feat(lanes,lab): split the selected clip at the playhead, Cmd+E

Capability: CAP-5
Step: 5
Variant: split-notes=cut; alt=keep-whole-in-left
Assumed: notes crossing the split are cut, both halves keep their content
```

The reader also accepts the forms projects already use, such as `(CAP-5 step 3)` in the subject and `ASSUMED:` lines in the body, so existing history becomes evidence without rewriting it.

## When Lattice asks

| Moment | The AI adds | Already writing? |
|---|---|---|
| Crystallizing a capability | Area, short name, step ids on the predicates | Yes, the frontier |
| Every commit | `Capability:` and `Step:` | Yes, the commit message |
| Discovering a blocker | `Blocked:` or `flag --type blocker` | Yes, handoff blockers |
| Making a choice | `Variant:` and `Assumed:` | Yes, `ASSUMED:` |
| Reconciling | Nothing new | Unchanged |

### How the instruction reaches the AI

- **One rule in `AGENTS.md` and the Lattice skill** describing the vocabulary and the moments. This is a locked-file change and needs an owner decision.
- **`lattice.ts status` prints the current step id** and the trailer to use, so the AI copies it instead of reasoning about it.
- **A commit-message hook warns, never blocks,** when a commit touches active work without a step trailer. Plain code, no model.
- **The reader is tolerant.** A missing trailer becomes "unmapped work", a visible gap, never an error.

## What the layer reveals

Deterministic comparisons of plan and reality produce most of the insight. Each finding records its basis and is classified as a fact, a risk, a gap or a hypothesis.

| Finding | Basis | Drawn as |
|---|---|---|
| Every step has commit evidence but the capability is still active | Frontier predicates vs step tags | A reconcile decision ring. Never automatic settlement |
| Work on a branch is not on the base branch and no pull request covers it | Ahead/behind vs open pull requests | A risk flag on the branch |
| CI is defined but never ran, or is absent | Workflows vs runs | A gap marker on evidence |
| Commits that name no capability | Commit tags | Unmapped work, grouped by area |
| Commits that name a capability after it settled | State timeline vs commit dates | Follow-up or rework, for review |
| Two capabilities change the same product area but neither depends on the other | Co-change vs `depends_on` | A dashed hypothesis link: missing dependency or shared component? |
| A branch is fully merged but still exists | Ahead/behind | Housekeeping hint |
| Area suggestions for unassigned capabilities | Paths × scopes × capabilities | A proposed grouping for the AI or owner to confirm |

## How it is conveyed visually

1. **Only spatial and relational facts become shapes.** Structure, position, progress, blockage, choice and plan-versus-reality drift. Reasons, text and history open on demand.
2. **Exceptions are loud, the rest is quiet.** A healthy branch reads calm. Decisions, blockers, risks and gaps carry colour and markers.
3. **Facts and hypotheses look different.** A derived fact is solid. A hypothesis, such as a possible missing dependency, is dashed and phrased as a question.
4. **Every mark cites its basis and freshness.** Selecting it shows the source, the revision and when it was read.
5. **Detail follows the readable scale.** The network view shows branches and exceptions. The station view shows the reason. The work detail shows commits, pull requests and checks.

## Does the AI spend more tokens?

Writing costs a little more: roughly ten to twenty tokens per commit for a trailer and a few dozen when crystallizing a capability.

Reading costs much less, and reading dominates. A cold start today reads the governance files and often reconstructs status from history and prose. The same layer that feeds the map can generate a compact working brief: the active step, open blockers and choices, relevant findings and repository state. In the prototype the brief was a few hundred bytes, against roughly twenty-five kilobytes of cold-start files. The brief does not replace the rules an agent must read. It replaces reconstructing where the project stands. Handoffs also shrink, because done, next, blockers and dead ends already exist as tagged facts.

The net effect should be fewer tokens and less rediscovery. Chapter 09's "net context savings" metric measures it; the claim needs that measurement before it is relied on.

The layer would cost more if the AI were asked to maintain a map file, write summaries or describe status in prose. The design excludes all three.

## Prototype results

A disposable extractor read two repositories without writing to either: a private project with 132 commits, and the public Lattice template with 40 commits and 16 pull requests. It mined every source listed above that the token scopes allowed.

- In the private project, 77 percent of commits already named a capability and 95 percent used conventional types and scopes. Eighteen commits named a specific step. The semantic layer was mostly present already, unstructured.
- It reconstructed each capability's state timeline from the history of `map.json`, attached step evidence to the active capability and suggested product areas from paths and scopes.
- It found, with no model: a capability ready to reconcile, a long-running branch with no pull request, a CI workflow that never ran, roughly a quarter of commits unmapped, follow-up commits on settled capabilities, three possible missing dependencies, and fully merged branches left behind.
- Some sources were unavailable: branch protection and rulesets on a free private plan, security alerts without extra scopes, and projects without the `read:project` scope. The layer records these as unavailable with the reason, never as empty.

## Boundaries

- The layer is read-only. It never writes to the repository, GitHub or Lattice files.
- Private repository data stays on the machine that read it unless the owner shares it.
- Evidence never changes state. A hypothesis never becomes a fact without an authorized change.
- Everything works with AI disabled. Models may later help with ambiguous matching (chapter 05), never with facts code can establish.

## Decisions to make

| Decision | Starting recommendation |
|---|---|
| Trailer vocabulary | The trailers above, plus the existing `CAP-n step k` subject form (chapter 12) |
| Where area, name and step ids are stored | Governed project files beside `map.json` (chapter 10) |
| Hook behaviour | Warn, never block |
| Which GitHub scopes to request | `repo` and `read:org` by default; `read:project` only if projects are used |
| How often to read GitHub | Manual refresh, then event-driven reads (chapter 07) |
| How hypotheses are resolved | The owner confirms, dismisses or records a dependency; the dismissal is remembered |
