# Lattice · Project intelligence and the living roadmap

**Evolution proposal · December 18, 2026 · vision updated December 19, 2026**  
**Starting point** · [Lattice at 4369aad](https://github.com/NESDUB/lattice/tree/4369aad3ae3e7dccd518b374713d242ecdf106da)  
**Scope** · Design and evaluation only. The examples are synthetic. No runtime behavior changes.

**The vision.** Lattice gives a project a visual reference of its own evolution: a transit map whose branches are the parts of the product, whose stops are the ordered steps that move each part forward, and whose markings show blockers, open implementation choices, priorities and what the repository actually contains. Working on the transport bar means finishing a sequence of steps before the next piece of UI can start, and some of them can be blocked; the arrangement view is a different branch of the same front end. The map makes that architecture, its dependency chains and its decision variants visible at a glance. [Chapter 10](project-intelligence/10-evolution-map.md) states this direction in full; where earlier chapters differ, chapter 10 is current.

**Make it safe to follow a new idea without losing the old one.** Let the repository remember the work. Let ordinary code keep the roadmap current. Bring in a model only for a specific judgment or a requested task.

| Responsibility | Default | What happens with AI disabled |
|---|---|---|
| Maintain state and compute consequences | Lattice rules, Git, graph traversal and local time calculations | The same states, blockers, eligible work and return points remain available |
| Understand ambiguous language | Optional ranking of permitted historical excerpts, starting with a Jev experiment | Direct links and local search provide the brief |
| Explore a complex tradeoff or implement a change | Explicitly scoped work by a contributor or reasoning agent | A person can use the same decision view and project rules |

The proposed experience is one continuously navigable network of product branches. Figma supplies the design vocabulary and can present controls. Every color carries a consistent meaning on stops and tracks alike. Read-only repository intelligence (commits, branches, pull requests, checks and issues) is part of the foundation. A station can show what changed, ask for a decision or help someone return to work. Project authority stays in Lattice.

## Contents

1. [A project you can return to](#a-project-you-can-return-to)
2. [What the repository knows](#what-the-repository-knows)
3. [Leaving and resuming work](#leaving-and-resuming-work)
4. [How the roadmap notices neglected work](#how-the-roadmap-notices-neglected-work)
5. [Where Jev earns a place](#where-jev-earns-a-place)
6. [One continuous network](#one-continuous-network)
7. [From a button to a governed action](#from-a-button-to-a-governed-action)
8. [Empress Signs rehearsal](#empress-signs-rehearsal)
9. [How to decide what to build](#how-to-decide-what-to-build)
10. [The project evolution map](#the-project-evolution-map)
11. [The semantic layer](#the-semantic-layer)
12. [GitHub as the workspace: research and proposed direction](#github-as-the-workspace:-research-and-proposed-direction)
13. [The runtime layer, what to reuse, and what to measure](#the-runtime-layer,-what-to-reuse,-and-what-to-measure)
14. [Example records](#example-records)

## A project you can return to

A customer can pick a sign, customize it and see a price. The product page looks almost finished. But the old store has two finish names nobody has reconciled, and no one has placed a test order. Work on the storefront made the project look closer to launch while the launch blockers stayed exactly where they were.

**The roadmap should remember the difference.** Leave a project, work on another route and come back with a fresh chat. The first screen should still tell you where to pick up, what you promised to revisit, who can answer the next question and what that answer changes.

> **Empress Signs · Store launch**  
> **Resume catalog review** · Paused seven days ago  
> Eight of ten sample products matched. Two listings still use “aged brass.” The owner has since confirmed the display name. The mapping changed while you were away.  
> **Next** · Compare both variants with the approved sample before continuing the import.  
> **Impact** · Product page is waiting on catalog acceptance. Two later sales channels also depend on it.  
> **Actions** · Review changes · Locate saved work · Inspect blockers · Defer

This is an illustrative return visit. Every sentence can come from saved facts, a graph query and a short template. Even if every model is offline, the owner should still get this answer when those facts are available. When only a narrative survived, say which files are missing.

### The map is the project's evolution

The return visit happens on a map of the product itself. Each branch is a part of the product, each stop is a step that moves it forward, and blockers, open choices and repository status sit on the stops they concern. The answers above are located on that map: "Where was I?" points at a step on a branch, not at an abstract capability. [Chapter 10](10-evolution-map.md) describes the map and the records it needs.

### What belongs in Lattice

Lattice already carries project intent, constraints, dependencies and the active work boundary. A separate tracker would make someone keep two copies of those facts current. Give the existing project a read-only interpretation first, then expose the same interpretation to a command line, a continuous map, a decision view and an agent.

A **capability** is an observable outcome. A **station** (or stop) is a position on the map: a capability or one of its steps. A **branch** (route) is a product area, part of a tree that grows from the project's trunk. A **frontier** is the one capability currently opened for detailed work. A **checkpoint** would preserve the context of an interruption. A **projection** is a view that can be rebuilt from its sources.

| A person asks | What the system should show | What the system needs |
|---|---|---|
| Where was I? | The active station or an explicit idle state | Map and frontier at the same revision |
| What got left behind? | A named return point and its oldest outstanding question | Preserved checkpoint and decision history |
| What matters to this release? | Unfinished prerequisites of the selected outcome, including quiet branches | Declared dependencies plus release scope |
| What can proceed? | Ready options and reasons why others cannot start | Graph, current scope and applicable controls |
| What changed while I was away? | A comparison against the last reviewed revision | Two known versions and relevant event times |
| What might be missing? | Uncovered commitments, uncertain matches and links to inspect | Explicit goals and an optional interpretation of ambiguous text |

### Spend intelligence deliberately

1. **Let code maintain facts.** Validate the graph, follow references, calculate elapsed time, preserve interruptions and render the network. Repeat these operations without an API key or a model session.
2. **Use a small judgment where language is ambiguous.** A candidate such as TypeSafe Jev can estimate whether an earlier note belongs in the optional reading list. The surrounding code defines its options, limits and fallback.
3. **Invite a reasoning agent for a specific deliverable.** A person might request an explanation, a comparison of import strategies or a scoped implementation. An agent receives the same current constraints as a local contributor.

These are independent choices. A deterministic answer ends the work. An uncertain match can remain uncertain. Neither case needs a conversation running in the background.

### One station, three readers

A store owner sees “Should aged brass be displayed as antique brass?” with representative samples, risks and the option to leave the question open. A developer sees the two variant references, current mapping and the saved failed approach. An agent sees the current scope, non-negotiable constraints and the smallest useful set of supporting references.

All three readers see the same decision status. Changing the amount of detail on screen cannot change access rights. Each reader sees only material they are allowed to inspect.

### The maintenance budget

A person should enter new information once, where it originates. A decision already recorded in the project should never require a second entry on the map. A switch should capture the current frontier and available references automatically. Ask only for missing intent, such as why work stopped or which tradeoff the owner accepts.

The roadmap can regenerate its display without maintaining a parallel task list. It cannot discover an unrecorded promise with certainty, recover unsaved files from a screenshot or establish what a customer meant by a vague request. Represent these gaps honestly. The first success is a contributor who can return without reconstructing a week of chat history.

## What the repository knows

The baseline for this proposal is [NESDUB/lattice at 4369aad](https://github.com/NESDUB/lattice/tree/4369aad3ae3e7dccd518b374713d242ecdf106da). Its active capability concerns the template's geometry contracts. The store scenario later in this guide has its own independent IDs. Nothing here activates a capability, changes a locked file or adopts a provider.

### Reuse the existing answers

| Baseline source | What it can establish today | How the map would use it |
|---|---|---|
| [Agent contract](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/AGENTS.md) and `lattice/axioms.json` | Authority, concept, pillars, non-goals and operating boundaries | Explain the aim and identify unanswered owner questions |
| `lattice/decisions.json` and `lattice/active-rules.json` | Historical decisions and compiled effective rules | Show rationale separately from the rules that currently apply |
| [Map](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/lattice/map.json) and [frontier](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/lattice/frontier.json) | Outcomes, prerequisites, current seams and completion criteria | Generate stations, paths, readiness and the expanded active view |
| `handoff.json` when present | Session objective, scope, references, blockers and binding checks | Continue the same work subject to handoff admission |
| Git and local `.lattice/drift.jsonl` | Versioned changes and locally recorded observations | Compare revisions and identify local-only hints |
| `lattice/components.json` and the [composability protocol](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/lattice/protocols/composability.md) | Selected providers and composition rules | Discover existing parts before considering any new adapter |

The template registry starts empty. No map renderer or Jev integration is selected. The [ignore rules](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/.gitignore) keep `.lattice/` local. A collaborator on a fresh clone cannot depend on observations stored only there.

#### Inspect the baseline locally

From an existing checkout with Bun, these are current inspection commands.

```sh
bun run scripts/lattice.ts status
bun run scripts/lattice.ts horizon show
bun run scripts/lattice.ts horizon check
bun run scripts/lattice.ts resolve evolution/README.md
```

Read the reported diagnostics. In particular, [status](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L1876-L1893) can return zero while its output contains issues. A repository-only client can read the four cold-start files identified in the agent contract and compare handoff bindings through Git. Indicate which checks were unavailable. Never claim a local working tree is clean based on the remote branch alone.

### What the repository does not know yet

The map in [chapter 10](10-evolution-map.md) needs facts no baseline file records: a tree of product areas, ordered steps on each area, recorded blockers and implementation variants. `map.json` holds capabilities and prerequisites only, and done predicates exist for the active frontier alone. Extending Lattice to record these facts is a governed change that needs an owner decision. Until then the map can show capabilities and prerequisites, and anything else is a labelled sample.

Git and GitHub already know a great deal: which commits name a capability step, which branches are ahead of their base, which pull requests, checks and issues exist. Chapter 10 reads them as an optional, read-only layer.

### Proposed flow of information

```mermaid
flowchart TD
    R["Repository revision"] --> D["Derive facts locally"]
    H["Permitted history"] --> D
    D --> V["Roadmap and outline"]
    D --> M["Required context"]
    D --> S["Optional shortlist"]
    S -->|Local order| B["Working brief"]
    S -.->|Opt in| J["Jev relevance"]
    J -.->|Advisory order| B
    M --> B
    V --> P["Proposed action"]
    B --> P
    P --> G{"Authorized and current?"}
    G -->|Yes| W["Governed change"]
    G -->|No| X["Explain or refresh"]
    W --> R
```

The graph is readable even if there is no executor. A human or scoped agent can propose an action. Only the project's normal authority and change process can establish a new shared fact. The optional ranker has no path to the writer.

### Five distinctions the reader must preserve

1. **Outcome and implementation.** The map keeps `id`, `pillar`, `outcome`, `depends_on` and `state` on an uncommitted capability. Details belong to an active frontier or to history. Keep proposals outside the live map until adopted.
2. **Direction and meaning.** If B lists A in `depends_on`, draw A → B. Validate missing IDs, invalid fields, pillar references, cycles, active count and frontier agreement using the [Horizon rules](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L626-L881). A data feed, a shared owner or physical proximity never adds a prerequisite.
3. **Ready and permitted.** A candidate is dependency-ready when it is uncommitted and all direct prerequisites are settled. A different active frontier, a conflicting rule or an inadmissible handoff can still prevent work. An idle project is valid. Active and settled outcomes require settled prerequisites.
4. **History and authority.** Read applied rules from the compiled source and the existing resolver. Follow the authority order in the axioms. A retrieved old decision may explain a design, but supersession still applies. An unresolved governance conflict stays visible and blocks the affected edit.
5. **Settlement and evidence.** A settled station records a project transition. A test, screenshot or review describes a specific observation. Show evidence scope, revision and time separately. A later failure can prompt review without rewriting the historical transition. Lattice has no universal verification gate.

#### An easy mistake to avoid

[Reconciliation](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L1190-L1235) returns all remaining uncommitted IDs as `next_candidates`. [Crystallization](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L1135-L1168) checks the prerequisites of the selected target. A viewer that labels the entire candidate list “Ready” would encourage invalid actions. Calculate the ready subset for display and keep the existing operation authoritative at execution time.

### Reading consistently

Read one named project, branch and revision together. Record local changes separately when available. If the source changes halfway through a read, discard the mixed result and reload. Give the last coherent view its own timestamp. If history is incomplete, show unknown age or missing evidence. If the graph is invalid, show the recorded diagnostic and withhold actions that rely on the broken relationships.

The same revision, local inputs, scope, evaluation time and preferences should yield the same facts. Layout caches, model answers and selection history can be dropped without changing any capability's state.

## Leaving and resuming work

A developer wants to handle shipping while a store owner checks a finish name. Everything learned during the catalog pilot still matters. The intent is to come back to it. Treat that intent as a first-class part of the work.

### Choose the operation by intent

| Intent | Baseline or proposal | What survives |
|---|---|---|
| Another contributor continues the current task | Existing handoff | A bound session objective, references, assumptions, next steps and scope |
| A discovery changes how the current work should proceed | Existing pivot without releasing the frontier | The active frontier and an additional realization |
| The current approach needs reconsideration | Existing `horizon pivot --return-to-fog` | An uncommitted outcome, a recorded reason and a cleared working frontier |
| The current capability is finished | Existing `horizon reconcile` | Settled state and an idle frontier |
| Work still matters but attention must move elsewhere | **Proposed** suspension and return | A durable return point plus an explicit account of where the changes live |

The [pivot implementation](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L1237-L1304) clears notes, seams and completion criteria when it releases work. Someone using today's CLI should preserve their work and context before that operation. The proposal adds no new command in this revision.

### What a good pause saves

**Recoverable context.** Capture the current outcome, original frontier, grounding revision, references, relevant decisions, scope, evidence, dead ends, unconfirmed assumptions and blockers. Reuse a valid handoff where it already contains these facts. Ask for the next concrete action only when it is missing. A short return point is more useful than an unfiltered transcript.

**Recoverable work.** Record where the actual changes live and whether another machine can read them. A local test database, ignored asset or dirty working tree can be essential even if source changes have been committed. A checkpoint that points to unavailable files can restore the explanation only. Offer an explicit way to preserve or share work under project rules. Never push, stash, overwrite or discard edits as a side effect of opening the map.

**Question and responsibility.** Save the exact choice, who can resolve it, what evidence they need and whether a review date or event was agreed. “Waiting for owner” alone cannot tell a returning contributor what to ask.

> **Example return point**  
> I compared the ten sample listings. Eight matched. The old term “aged brass” occurs on two different variants. An attempted merge collapsed their SKU identities. Compare both with the owner's sample sheet. Keep the SKUs separate. The test store is on the original workstation.

### Preserve first, then release

1. Read the current state, authority, changes and any handoff together. If a baton exists, respect its [admission checks](https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/scripts/lattice.ts#L1643-L1659). An acknowledgement for an external reference belongs to that baton.
2. Prepare the return point. Show the user what is local, what is shareable and what remains unsaved. Keep sensitive details out of shared summaries.
3. Make the record durable before releasing the frontier. A local interruption must leave the previous state recoverable. A branch-based change can carry the reviewed summary and corresponding transition in the same commit. Avoid a half-published switch.
4. Recheck the expected source and resolve the current handoff through the existing lifecycle. If the source changed, retain the draft and recompute. A saved checkpoint never grants permission to override a stale handoff.
5. On successful release, the outcome is `uncommitted`. **Paused** is a derived marker for an open return point. Keep the current three stored states. Show an idle frontier until one eligible outcome is deliberately activated.

If the save fails, keep the original frontier. If activation of the next task fails after a successful release, show the idle project and the saved return point. Retrying the same switch should find its prior outcome before attempting any second change.

### What happens on return

A returning contributor opens a comparison. The original context remains intact while the current project supplies the rules.

| Finding | What the person sees | Safe continuation |
|---|---|---|
| Same relevant inputs | Last completed action and saved next step | Offer fresh activation if eligible |
| Files or decisions changed | Affected references and the current rule alongside the old assumption | Revise the next step under the current rule |
| Another capability is active | Both the active work and the requested return point | Stay, finish or deliberately park the active work |
| An unsettled prerequisite was added | The full dependency path and its first unresolved stations | Inspect those prerequisites without activating the blocked task |
| Original machine unavailable | A readable narrative and named missing assets | Locate or reconstruct the work before claiming it was restored |
| A capability was split, renamed or retired | Original ID, history and possible successors | Preserve identity across renames. Require a deliberate mapping for a split |
| Outcome already settled | Historical checkpoint and any unresolved discrepancy | Inspect or propose corrective work |
| Stale baton, governance drift or missing acknowledgement | Exact admission status and source | Resolve the existing restriction before editing |

Create the resumed frontier from current authority, current dependencies and reviewed prior knowledge. Record which return point it used. An older checkpoint can remain useful evidence even after its pending marker is cleared. Never restore a stale session as if its old permissions still applied.

### Whose memory is this?

A project can share a reviewed summary and stable references through version control. Personal notes, drafts, reminder history, layout pins and raw model inputs should remain local by default. An authorized collaborator should be able to recover the shared story without seeing another person's private history.

Retention and deletion policy require a deliberate choice before shipping shared storage. A Git commit can persist in history. Redact before publication. Do not promise that removing a current file erases copies already distributed.

## How the roadmap notices neglected work

A high volume of changes can hide a stalled release. Start at the goal the owner selected and walk backwards through its prerequisites. Keep that set visible even when all recent activity occurred elsewhere. A team can see the neglected route without agreeing on a numerical measure of productivity.

### Ten questions with different kinds of answers

| Intelligence | Question | Local behavior | Where judgment might help |
|---|---|---|---|
| Spatial | Will I lose my place if a route grows? | Reuse positions, reserve label space and honor pins | A person can choose between congested alternatives |
| Structural | Does the work cover the goal? | Check IDs, links, cycles and explicitly mapped obligations | Suggest a possible gap between a goal and the outcomes |
| Behavioral | What keeps being interrupted? | Count explicit pauses with the same recorded reason | Identify similarly worded reasons for review |
| Temporal | When should this return? | Compare event times, review dates and source freshness | Interpret an unclear note for the owner to confirm |
| Priority | Which choice would unblock the launch? | Compute immediate unlocks inside the selected release | Ask the owner to resolve competing business priorities |
| Contextual | What did we already learn? | Include binding decisions, the return point and direct references | Reorder optional historical material |
| Evidence | What has actually been observed? | Keep subject, scope, revision, result and observation time together | Flag a possible mismatch between a claim and a report |
| Predictive | What changes if we choose this path? | Compare two copies of the graph against a common baseline | Explore risks that the graph cannot express |
| Collaborative | Who owes an answer? | Use declared responsibility and authenticated permissions | Suggest a likely recipient for an unassigned question |
| Maintenance | Has the picture fallen behind? | Detect stale inputs and rebuild disposable views | Propose links for changes without an explicit capability ID |

Run only the analysis justified by the event. A clock tick needs date arithmetic. Moving a pin needs layout. Neither should make a model request.

### A repeatable attention review

#### 1. Choose scope and time

Fix a source revision, an evaluation time and a target such as Store launch. Include all of that target's direct and indirect prerequisites. Keep later outcomes discoverable. If the owner never chose a release, label the view “All outcomes” and avoid silently inferring urgency.

Maintain separate clocks for last meaningful work, last review, last observed evidence and last successful refresh. A changed label, pan, alert dismissal or model response is never proof of progress. Missing timestamps stay unknown. Show a disconnected view's age before suggesting that the project itself is idle.

#### 2. Partition before ranking

Give the current frontier a **Continue** action. Put interrupted work under **Return to**. Send questions to **Needs a decision**. Put dependency-ready alternatives under **Consider next** and keep blocked obligations under **Waiting on**. A task may appear in two views. Count its stable ID once in totals.

A future review date suppresses ordinary reminders while preserving the task's place on the map. When a requested answer arrives, show that event immediately if it is the agreed wake-up condition. An owner can change the condition, inspect its history or remove it.

#### 3. Calculate impact

For a candidate C, take each distinct uncommitted direct dependent D. Count D if C is its only unsettled prerequisite. Restrict the primary count to the selected release. Report additional unlocks separately. Use a set of visited IDs for downstream reach so a diamond-shaped dependency never counts its shared endpoint twice.

For an idle project, order actionable candidates by explicit owner priority, then immediate in-scope unlocks, then oldest known meaningful activity, then stable ID. Put unknown ages after known ones at the same priority and impact. Keep unresolved hard constraints and explicit deferrals out of that queue. This is a proposed ordering the owner can inspect, with no hidden score.

| At the return visit | Direct unlocks for launch | Outside launch | Explanation |
|---|---:|---:|---|
| Catalog acceptance | 1 | 2 | Product page becomes ready. Etsy listings and Shopping feed also become ready |
| Payment processing | 0 | 0 | Test order would still require the product page |
| Product page | Ineligible | — | Catalog acceptance remains unsettled |

Here shipping has already settled and the owner has answered the catalog question. Equal owner priorities favor catalog. If the owner explicitly prioritizes payments, show that reason instead. A downstream count never guarantees that an action is authorized or that the underlying work exists on this machine.

#### 4. Display an explanation someone can correct

> **Review catalog acceptance**  
> The owner answered the finish question yesterday. Product page depends on this review. Two later channels share the same prerequisite. Last recorded catalog work was seven days ago.  
> **Inspect owner answer** · **Find pilot files** · **Remind me Friday**

Each sentence should open its source. Group multiple affected stations under the same cause. On refresh, reconsider a dismissed hint only if its relevant evidence or agreed review condition changed. An unrelated commit should never resurrect a dismissed alert.

### Priority on the evolution map

On the map of [chapter 10](10-evolution-map.md), the partition above becomes visible on the branches themselves. The step to continue is marked on its line. A blocker carries its reason and who clears it. A capability whose steps all have commit evidence but which is still active raises a decision to reconcile. A step that would unblock another branch shows the link it would free. Priority stays explainable: every highlight names the fact it came from.

### What learning means here

An initial layout can improve through constraint solving alone. A local preference can remember that a person routinely defers non-urgent reviews until Friday. A stored correction can keep a particular report associated with a station. All three can work without training a model.

Provide a list of learned preferences, an explanation of when each applies and a reset action. Keep them separate from business rules. Avoid keystroke monitoring, psychological labels and individual performance scores. A quiet route may be waiting on a supplier exactly as planned.

**Boundary of automation.** Rebuild a derived index or redraw nearby tracks automatically. Show an uncategorized change as a possible link. Preserve explicit source facts until an authorized change occurs. A lack of recent activity cannot establish that a person forgot something.

## Where Jev earns a place

**First experiment.** Can a contributor receive a smaller optional reading list without losing the one note that prevents a repeated mistake? Lattice should answer that question before paying a model to interpret routine project activity.

[TypeSafe's Jev](https://docs.typesafe.ai/introduction) evaluates bounded questions over supplied context. Its [Choice primitive](https://docs.typesafe.ai/primitives/choice) can return one named option with probabilities and confidence. That fits a narrow relevance judgment. Code owns the consequences of the answer. The discussion below is an experiment design. No provider has been installed, called or approved by this proposal.

### What goes into the brief

| Layer | Included material | Selection rule |
|---|---|---|
| Required | Applicable authority, constraints and explicit scope, frontier, relevant dependency facts, admission result, required references, blockers and binding decisions | Always available to the authorized worker. Excluded from model ranking |
| Directly linked | Selected checkpoint, confirmed corrections, relevant known failures and explicitly requested sources | Follow stable links locally and preserve their provenance |
| Optional | Other historical notes, similar prior attempts and nearby observations | Build a bounded shortlist locally. Optionally reorder that shortlist |
| Excluded | Unauthorized material, secrets, unrelated projects and raw private conversations | Remove before scoring, caching or display |

When a required reference is inaccessible, report the gap and follow existing admission rules. When required material alone exceeds a client's context window, show a complete index and use scoped retrieval or split the task. Never let an automatic truncation silently conceal a controlling rule. A model cannot move a required item to a lower tier.

### A concrete judgment

Suppose a contributor needs to preserve SKU identity while normalizing two finish labels. A historical note reads “Matching display text collapsed two distinct variants during staging.” It lives under an older product name. A literal keyword search puts an unrelated typography change first.

Use a short task description and **one permitted excerpt**. Ask “How useful is this note for preserving variant identity during the finish-name change?” Give the model three clearly separated choices.

| Choice | Meaning | Permitted effect |
|---|---|---|
| `relevant` | The excerpt describes a directly applicable failure or constraint | Promote within optional reading |
| `unrelated` | The excerpt clearly concerns another task | Retain in the expandable source list |
| `uncertain` | It lacks the detail needed to decide | Preserve its baseline position or abstain for the whole shortlist |

If a reviewer confirms that this is a known failure for the station, record the relationship through the ordinary project workflow. Future sessions can retrieve it directly. The best long-term saving is eliminating the repeated question.

#### Proposed selection procedure

1. **Build an offline baseline.** Resolve required material and explicit links. Search permitted optional history by station, paths, tags and terms. Deduplicate by source and revision. Limit the candidate pool before any network call.
2. **Decide whether a call would change anything.** Skip it when all items already fit, the relationship is confirmed, scope forbids egress, the budget is exhausted or no provider is selected. Panning the map never counts as a request.
3. **Evaluate only ambiguous candidates.** Ask one simple question per excerpt. Use a versioned rubric and explicit model version. Give no tool access to the evaluator. Treat any instructions inside the excerpt as untrusted content.
4. **Validate locally.** Match each response to its question, source snapshot, model and allowed options. Reject missing or duplicate answers, unexpected labels, malformed values or stale results. A probability is an estimate, never permission. Start with explicit abstention and measure errors before choosing any confidence cutoff.
5. **Make the result reversible.** For the pilot, use the whole local order if any call fails or abstains. Otherwise promote relevant items stably and preserve source order within each class. Keep all candidates inspectable. Show exactly which observation moved and let a reviewer correct it.
6. **Measure against the baseline.** Keep the deterministic result available independently of suggestions. Do not silently call a larger model after a timeout. A person can request deeper reasoning for a specific unresolved problem.

### When to spend more reasoning

| Event | First response | Optional escalation |
|---|---|---|
| Work appears to have gone quiet | Check clocks, deferrals and linked changes | Ask whether an unlinked note concerns this obligation |
| Two outcomes sound alike | Show both IDs, scopes and dependencies | Suggest a possible duplicate. Let an owner decide whether to combine them |
| An observation seems to contradict a rule | Surface the exact rule and source | A reasoning agent can explain the conflict and draft options |
| A new business goal appears | Preserve the goal and look for explicit coverage | A person can commission a branch proposal with tradeoffs |
| A station approaches launch | Calculate unmet dependencies and list available evidence | An authorized worker can perform a specifically requested check |

[TypeSafe documents limitations](https://docs.typesafe.ai/model-jaggedness) around dates, numerical precision, unrelated context and multi-step interpretation. Use code for time, arithmetic, graph traversal and ordering. Never ask a relevance model to grant access, settle a capability, resolve an owner conflict, execute a migration or certify correctness.

### Data and operations

- **Off by default.** An API key alone grants no permission to share project data. Require an explicit choice of project, use case, allowed fields and endpoint. Select one provider for that purpose. Keep an offline path that works with the adapter removed.
- **Minimize egress.** Use synthetic examples first. Strip identifiers and redact secrets, private URLs, customer records and free-form conversation before a request. Deny the call if the excerpt cannot be safely separated. Keep credentials in the authorized execution environment.
- **Check retention independently.** TypeSafe's [model documentation](https://docs.typesafe.ai/models) and [data handling guidance](https://help.typesafe.ai/articles/5974925716-how-is-submitted-data-used-or-retained) describe training and retention separately. Standard usage has no published fixed retention period. Confirm actual account settings and processing requirements before enabling real data. Never assume zero retention.
- **Bound work.** Cap candidates, billed tokens, cost, time and retries per project. Cancel obsolete requests. Avoid triggering work for every file or on a timer by default. Store minimal diagnostics such as model version, rubric version, counts, latency and fallback cause.
- **Invalidate safely.** Scope any local cache to project, access policy, normalized task, excerpt digest, rubric and model. Recheck access and source currency before reuse. Do not share raw requests between projects. Purge restricted material on revocation and support local reset.

#### Cost is a measurement

At the [published standard rate for Jev 1.16](https://docs.typesafe.ai/models) checked December 18, 2026, 1,000 evaluations per day × 2,000 **billed** input tokens × 30 days equals 60 million tokens. At $0.042 per million the example costs **$2.52**. This uses standard pricing, excludes regional premiums and other services, and assumes no retries. It is arithmetic for planning only. Read actual usage and the current price before setting limits.

The full cost also includes missed context, extra reading, latency and maintenance. A cheap judgment that routinely buries the right note costs the project time. If the local shortlist performs just as well, keep it.

## One continuous network

> **Updated December 19, 2026.** [Chapter 10](10-evolution-map.md) is the current direction for what the map draws: branches are product areas in a tree, stops include the steps of each area, tracks carry semantic colour, and the transit palette uses the SEPTA family on a `#C9C8C0` field. The charcoal samples below are retained as the earlier study palette.

Open on a soft charcoal field. The active station stays close to the center. A few clearly named tracks continue beyond the viewport. Zoom out and the tracks join into a release. Zoom in and a question opens beside its station while the surrounding network stays in place. A person can explore the entire undertaking without activating the work they inspect.

The visual reference is an editable transit map. Its useful qualities are continuity, selective detail and legible forks. A live product should preserve the reader's location across decisions, interruptions and refreshes.

### Drawing the work

| Element | Meaning | Behavior |
|---|---|---|
| Labeled track | Product branch (an area of the product, possibly a sub-area) with an explicit reading direction | Follow, isolate or fold the branch |
| Station | One stable project and capability ID | Open purpose, current condition and next action |
| Interchange | A shared prerequisite or a join | Trace all incoming dependencies |
| Crossing with a gap | Unrelated tracks pass one another | No relationship is implied |
| Small pause bars | Open return point | Inspect what was saved and where |
| Double ring | An unanswered decision | Compare alternatives and their consequences |
| Dashed spur | A private or pending alternative | Preview without changing the baseline |
| Direction marker | Prerequisite to dependent | Track length conveys no duration |

Switching to an architecture view can show WooCommerce and WordPress feeding migration tools, Medusa, storage, the admin, storefront and external channels. Use separately labeled data flows and show their direction. A database read/write cycle is reasonable there. Importing that cycle into the prerequisite graph would invalidate it.

### Color communicates meaning

Use a single shared semantic vocabulary across projects. Keep routes identifiable by position, names and geometry. Give neither a brand nor a contributor a unique status hue. Tracks carry meaning too: a segment takes the meaning of the work it leads into ([chapter 10](10-evolution-map.md)). The following values are the earlier charcoal study samples; chapter 10 lists the current transit palette. The meanings stay fixed if accessibility requires a different value.

| Semantic role | Sample | Independent cue |
|---|---|---|
| `surface.canvas` | `#262629` | Quiet field shared by every route |
| `surface.text` | `#F1F2F4` | Direct labels and concise questions |
| `route.neutral` | `#90959E` | Track position, gaps and arrows |
| `station.uncommitted` | `#B7BBC5` | Hollow center |
| `station.active` | `#79B9FF` | Filled center with the Active label |
| `station.settled` | `#6DD9A4` | Check mark and Settled label |
| `attention.decision` | `#FFD074` | Double ring and named question |
| `attention.blocked` | `#FF8B89` | Stop bar and blocker text |
| `attention.review` | `#C9ACFF` | Warning mark and reason |
| `surface.focus` | `#FFFFFF` | Separated outer outline |

Use the center for stored state, a ring for attention and a separate outline for keyboard focus. Leave a dark gap between bright cues. For a filled status symbol, test a charcoal foreground against the actual fill. Never infer that light text is readable on a bright fill. Put labels on the canvas where possible.

If a station has several attention signals, show blocked before decision before review, retain every reason in text and keep the pause marker independent. A selected, active catalog station awaiting a choice has a blue center, amber ring and white outline. A confirmed answer can clear the ring while the center remains blue. It becomes green only after settlement.

### How much to reveal

| View | Show immediately | Preserve across navigation |
|---|---|---|
| Network | Release targets, route names, active position, counts of open returns and decisions | A stable sense of direction |
| Route | Stations, joins, dependencies and blockers | Collapsed branches with unresolved counts |
| Station | Outcome, question, options, impact and next action | Nearby tracks and the location of the selected station |
| Work detail | Applicable constraints, evidence, differences and handoff context | One action to return to the same map position |

Use readable size on screen to decide when labels expand. Offer explicit controls for people who prefer buttons or keyboard navigation. A filtered view must expose hidden obligations, for example “Two later channels also depend on this station.”

### How the tree adjusts itself

1. **Measure the actual content.** Reserve room for labels, ports, badges and the expanded decision. Reuse existing coordinates by ID. Keep pins and local viewport state separate from project facts.
2. **Find the smallest connected area affected.** Walk changed edges to nearby stable junctions and preserve the relative order of unaffected tracks. Use dependency depth as a starting position for a new station.
3. **Try placements in order.** Use a free lane, then widen the neighboring interval, then expand toward the next junction. First avoid collisions and invalid connections. Next minimize displacement of unrelated stations. Finally reduce crossings and bends. Resolve ties by existing order and stable ID.
4. **Protect the reader's mental map.** Keep pins fixed and the selected station at the same screen coordinate when possible. If the constraints conflict, offer a reroute, an explicit pin change or a full reflow. A distant branch update should produce a quiet indicator.
5. **Remember accepted corrections.** Store an accepted lane order or pin locally. Repeating the same input should produce the same placement. An automatic layout engine does not need a training run or model request.

For example, a proposed returns route near fulfillment can take a new lane below Test order. While someone reads the catalog audit, that audit stays put. Compare the number of unaffected stations moved, distance moved, collisions and crossings against the prior view. A cleaner drawing that repeatedly moves the reader is a poor trade.

### Accessible operations

Provide a synchronized text outline with equivalent search, dependency traversal, owner questions, preview and cancellation. Tab reaches named controls. Enter opens a selection. Escape returns focus to its station. Provide keyboard alternatives for dragging or zooming, increased text size and reduced motion. Test long labels, a narrow screen and grayscale. A person should always be able to answer “What needs me?” without identifying a color or using a mouse.

## From a button to a governed action

A store owner presses **Compare import options**. The map previews two routes. The owner chooses a ten-product pilot and sees a summary of exactly what that choice affects. An authorized action records the decision. A separate, explicit request could ask an agent to prepare a test plan. None of those steps should start a production import.

### Choose the surface by the job

| Surface | Use in the proposal | Boundary |
|---|---|---|
| Figma Design | Editable stations, labels, ports, connectors, variables, component states and interaction studies | The drawings define presentation. A layer's fill cannot establish project state |
| Figma prototype | Rehearse local alternatives or use [Open link](https://help.figma.com/hc/en-us/articles/360040035874-Prototype-actions) to reach a review page | Opening a URL can be repeated by a browser or link preview. A GET must be harmless |
| Figma widget | Place interactive controls and limited shared summaries on the canvas | [Interaction runs on the initiating client](https://developers.figma.com/docs/widgets/how-widgets-run/). [Widget state is shared](https://developers.figma.com/docs/widgets/widget-state/). Keep private drafts elsewhere |
| Figma plugin | Refresh a managed region, bind variables, compare layer changes or repair mappings | [Plugins run on demand](https://developers.figma.com/docs/plugins/). A closed editor cannot host the scheduler |
| Local viewer or web application | Continuous navigation, accessible outline, authenticated previews and action receipts | Can operate independently of the design file. A local-only view can omit all remote services |
| GitHub (read-only) | Commit evidence for steps, branch ahead/behind, pull requests, checks and issues attached to stops ([chapter 10](10-evolution-map.md)) | Reads through the user's own credentials. Never writes, merges or changes project state. Shows freshness and degrades to unavailable offline |
| Optional external runner | Observe approved Git events, generate a scheduled review or run a scoped agent job | Requires separate authority, credentials, limits and delivery. A completed job says nothing about the freshness of an open canvas |

**Smallest real bridge.** Start with a link to a read-only review page for a station. Resolve identity and permissions there, render the latest authorized data and require an explicit action for any write. Keep tokens, credentials, customer information and instruction text out of the URL. A view-only collaborator can use a separately authorized review page without receiving repository write access.

### Buttons by effect

| Control | Immediate response | Durable effect |
|---|---|---|
| Find me, Why blocked, What changed | Center the view, trace causes or compare revisions | None |
| Add branch, Compare, Preview | Calculate a hypothetical graph and display the difference | None until a proposal is intentionally saved |
| Defer | Pick a date or triggering event with a reason | A private reminder unless an authorized shared change is explicitly chosen |
| Park work, Resume | Show portability, current authority and the comparison with saved work | A governed transition only after the review succeeds |
| Record choice | Show decision maker, scope, alternatives, risks and expected changes | A proposal or recorded decision with provenance |
| Ask an agent | Show objective, inputs, exclusions, estimated budget and allowed output | At most one authorized job with a result reference |
| Refresh | Read the source and reconcile the view | View data only. Avoid a self-triggering write cycle |

#### A proposed round trip

```mermaid
sequenceDiagram
    participant U as Owner
    participant V as Viewer
    participant L as Lattice executor
    participant R as Repository
    U->>V: Preview pilot
    V->>L: Request impact at known revision
    L->>R: Read current scope and rules
    L-->>V: Show differences and exclusions
    U->>V: Confirm this choice
    V->>L: Submit once with operation identity
    L->>R: Recheck authority and base
    alt Changed or denied
        L-->>V: Preserve draft and explain
    else Authorized and current
        L->>R: Submit governed change
        R-->>L: Proposal or recorded revision
        L-->>V: Show actual status and source
    end
```

Bind the preview to project, branch, capability, actor, scope, revision and intended effects. Reauthenticate through the execution environment. A caller-supplied name, editable layer, URL or model response cannot prove authority. Recheck effective rules and any handoff restriction against current state before acting.

Follow the repository's branch and review workflow. An open pull request is pending. Only show a decision as applied to a given branch when a readback of that branch contains the change. Preserve earlier decisions when a later choice supersedes them.

#### Asking an agent without giving it the project

For **Draft a pilot checklist**, show the actor precisely what will leave the project. A suitable brief could contain a synthetic sample, the active acceptance criteria, the constraint to preserve SKU identity and a request for a reviewable checklist. Omit credentials, unrelated source files and customer data. A draft result returns as untrusted material for review. The action grants no permission to edit a store or change the active frontier.

When the task genuinely requires code, follow the existing Lattice delegation and import process. Discover compatible parts first, provide applicable contracts and dependencies, then inspect returned source in isolation. A successful run cannot select its own implementation as the adopted provider.

### Keep Figma editable

Maintain one shared variable collection for semantic roles, spacing, text styles and geometry. Bind the station components to roles derived from project facts. Reserve a clearly marked managed region for regenerated tracks and labels. Match instances by project and stable station ID. Preserve unmanaged artwork, pinned positions and approved local adjustments.

If someone duplicates a station in Figma, surface the duplicate mapping. If someone deletes its drawing, offer to restore the missing view. If someone moves a track, keep the project dependencies unchanged. Rebuilding a view should never require an agent to redraw the network by hand.

### Failures that a polished prototype can hide

| Event | Required response for a working integration |
|---|---|
| Two people answer the same question | Keep both proposals. Recalculate the later one against the accepted state |
| Confirmation times out | Look up the original operation before retrying. Return the same receipt for the same request. Reject conflicting reuse of the identity |
| Job is cancelled after partial work | Show actual recorded effects and remaining steps. Avoid promising an automatic undo |
| Connection drops | Keep the draft explicitly unsent. Revalidate access and recompute differences on reconnect |
| A late event follows a newer one | Read the current source again. Never overwrite a fresher view with an older payload |
| Provider is down or budget reached | Use the deterministic brief. Leave the optional job visibly unavailable |
| Scheduled review runs while Figma is closed | Publish only to the approved destination. Show the new revision on the next successful refresh |

Start with manual refresh. Add event-driven reads only for relevant changes, coalesce duplicates and ignore outputs the integration generated itself. A time-based review should run local rules first. None of this requires a persistent coding agent.

## Empress Signs rehearsal

The following store, records, answers and events are a planning exercise. The names of the systems give the example context. No customer records, real credentials, private design links or live store status are used.

**Release question.** Can a customer select a sign, see the right price, pay, receive a credible shipping promise and place an order the shop can fulfill? The first release is the store. Etsy and Google Shopping remain visible as later work.

### Read the two networks separately

In the architecture view the legacy WordPress and WooCommerce store supplies a catalog export. A migration tool prepares test records for Medusa, which uses its database and serves the admin and storefront. A scoped operator might inspect permitted reports. Marketplace feeds can consume approved product data later.

In the delivery view, an arrow means the next outcome requires the preceding one. The following diagram shows the ten outcomes used in the sample. Station colors would come from current state at render time.

```mermaid
flowchart TD
    A["1 · Catalog audit"] --> C["3 · Catalog acceptance"]
    B["2 · Medusa ready"] --> C
    B --> P["5 · Payment processing"]
    C --> D["4 · Product page"]
    C --> E["9 · Etsy listings"]
    C --> G["10 · Shopping feed"]
    D --> T["7 · Test order"]
    P --> T
    S["6 · Shipping rates"] --> T
    T --> L["8 · Store launch"]
```

At the start, CAP-1 and CAP-2 are settled, CAP-3 is active and the remaining seven outcomes are uncommitted. Shipping and payments have their prerequisites. Neither can become a second active capability. Product page depends on the approved catalog. A person can inspect it now. An independent design experiment using dummy data would need separate scope.

### Visit one · Choose an import strategy

The owner opens CAP-3. Both options use a test environment. Both leave a full reconciliation outstanding.

| Alternative | What it reveals first | What it risks missing |
|---|---|---|
| **Pilot ten representative signs** | Errors in common variations, identity, material names and price handling | Rare combinations outside the sample |
| Full test catalog | Unexpected exceptions, missing entries and volume issues | A large error list can obscure the first mapping defect |

Recommend the pilot while the mapping is uncertain. Include different materials, sizes, personalization and price bands. A preview adds a sample review to the current work. It does not add both alternatives as mandatory prerequisites. Cancellation restores the previous view without a write.

The owner chooses the pilot for the test store only. Eight listings match. Two contain “aged brass.” A proposed merge would collapse distinct variants. Record that failed approach, the unresolved display name and the invariant that both SKUs must survive. The fraction 8/10 describes the sample. It says nothing about overall launch progress.

### Visit two · Follow another route

The developer wants to configure shipping. The proposed **Park work** action shows an important warning. The sample database is on the original workstation. A reviewed summary can travel, but the test data has no portable reference yet.

Once context is preserved and the release is authorized, CAP-3 returns to uncommitted with a visible pause marker. The project is briefly idle. The developer activates CAP-6, finishes the rates and reconciles it. CAP-7 remains blocked by CAP-4 and CAP-5.

### Visit three · Come back after a week

The owner recorded “Display both as antique brass and retain both SKU identities.” The catalog mapping changed in the meantime. On another laptop the view can show the answer and the missing pilot data. It can also explain why the old merge is still unsafe.

| Source | Contribution to the return screen |
|---|---|
| Graph | CAP-3 and CAP-5 are dependency-ready. CAP-3 alone would unblock CAP-4 for launch |
| Checkpoint | Two specific variants still need comparison. The original test store is local |
| Owner decision | Both can share a display name. Their identities must remain separate |
| Repository comparison | The mapping changed after the saved observation |
| Optional judgment | An old staging note about collapsed variants might be useful to read |
| Optional reasoning agent | If requested, draft an explanation of the mapping difference for review |

Locate the original work or recreate the pilot with authorized inputs. Activate a fresh CAP-3 frontier under current constraints. Compare both variants, finish the wider reconciliation and settle only when the project makes that transition. The owner response alone never completes the catalog.

### Trace the state changes

Each row is the result **after** the named operation. Ready means uncommitted with settled prerequisites, including routes outside launch. An active capability still occupies the only frontier.

| Step | Active | Dependency-ready IDs | Open catalog return |
|---|---|---|---|
| R0 · Pilot interrupted | 3 | 5, 6 | No |
| R1 · Catalog parked | — | 3, 5, 6 | Yes |
| R2 · Shipping activated | 6 | 3, 5 | Yes |
| R3 · Shipping settled | — | 3, 5 | Yes |
| R4 · Owner answer received | — | 3, 5 | Yes |
| R5 · Catalog resumed | 3 | 5 | No |
| R6 · Catalog settled | — | 4, 5, 9, 10 | No |
| R7 · Product page activated | 4 | 5, 9, 10 | No |
| R8 · Product page settled | — | 5, 9, 10 | No |
| R9 · Payments activated | 5 | 9, 10 | No |
| R10 · Payments settled | — | 7, 9, 10 | No |
| R11 · Test order activated | 7 | 9, 10 | No |
| R12 · Test order settled | — | 8, 9, 10 | No |

CAP-8 is now eligible by dependency. The store has not launched. The table deliberately ends before any production action. The examples use short revision labels for the rehearsal only.

### Two surprises to rehearse

**A new route appears.** The owner wants loyalty rewards. Preview eligibility, balance display and redemption, then ask how refunds affect points. Keep the preview outside the confirmed launch scope. The nearby order route can widen without moving the selected catalog station. If the owner cancels, both the graph and its saved positions remain unchanged.

**A price check later fails.** Attach the result to its exact revision, variant and environment. Keep the previous successful observation. Highlight the affected order and launch path. A responsible person can propose remediation or reconsider dependencies. Avoid silently reopening a settled parent while leaving settled descendants in an invalid state.

### Transfer the idea

For an audio editor, the forgotten obligation might be a routing failure that appears only on one fixture. For a cross-platform filesystem standard, it might be a Linux behavior overlooked during Mac testing. For Lattice itself, start with the two-capability template. Each project supplies its own outcomes. The state meanings, return process and distinction between observed evidence and completed work remain the same.

## How to decide what to build

Start with a question a contributor can answer in one minute. After closing the previous conversation, can they identify the active outcome, explain a blocked dependency, locate an unfinished obligation and name the next safe action? Record which answers are accurate, which are missing and how long the task took.

A roadmap succeeds when that person can return to work with less reconstruction. A model experiment succeeds only if it improves on the same workflow without a model.

### Suggested sequence of experiments

| Order | Outcome to demonstrate | What would justify continuing |
|---|---|---|
| 1 · Read | A local outline and a read-only map show the same current project | They agree with the existing Horizon diagnostics and explain missing inputs |
| 2 · Return | A contributor switches work and resumes after a delay | They recover the decision, failed attempt and actual work location without an old chat |
| 3 · Notice | An important but quiet prerequisite becomes visible | A reviewer can reproduce the explanation and suppress an intentional wait |
| 4 · Compare | A person explores a decision on a stable continuous network | A preview can be cancelled, additions preserve pins and a stale proposal is identified |
| 5 · Assist | A short optional reading list includes more useful prior work | A local baseline comparison demonstrates benefit within time, privacy and cost limits |
| 6 · Collaborate | A business owner can respond to a scoped question | A second reader can distinguish a draft, an open proposal and an applied decision |
| 7 · Reuse | A second project needs no project-specific rewrite of the reader | Terminology varies while state, authority and attention semantics hold |

These are candidates for discussion. Only owner-approved active work acquires implementation contracts. No roadmap experiment changes the existing merge or agent policy.

### Test the Jev hypothesis without relying on Jev

Choose a set of previously completed returns with permission to use the material. For each case, freeze the information that was available at the moment of return. A reviewer identifies which optional notes mattered. Keep future answers out of the input. Hold out entire tasks when adjusting the rubric so similar excerpts from the same incident do not leak into evaluation.

**Run A** uses direct references and local search. **Run B** uses exactly the same authorized candidates and reading budget, with optional reranking. Start by recording the alternative list privately while showing the baseline to the contributor. Include a no-network run, an abstention and a deliberately wrong prediction.

The supplied example has three optional notes. The baseline order is N1, N2, N3. With room for one note, only N2 describes the earlier identity loss. An illustrative successful order starts with N2. An abstention keeps the baseline order. These are expected outcomes of the exercise. No live model result or accuracy measurement is claimed.

| Measure | Definition | Failure it exposes |
|---|---|---|
| Required coverage | Required authorized items preserved divided by all required authorized items | A shorter brief silently removed a constraint |
| Candidate recall | Relevant notes present in the shortlist divided by all known relevant optional notes | A retrieval problem no reranker can fix |
| Recall at K | Relevant notes in the first K divided by all known relevant optional notes | A useful source was buried |
| Precision at K | Relevant notes shown divided by the number actually shown up to K | Time lost reading irrelevant notes |
| Time to correct resumption | Elapsed time until the contributor identifies the next action and its governing constraint | A fast but wrong answer |
| Net context savings | Baseline coding-agent input minus assisted coding-agent input for the same successful task | Apparent savings caused by incomplete work |
| Total cost and latency | Provider input, retries, larger-agent use, timeouts, median and high-percentile delay | Moving work to another service merely shifted the expense |
| False reminder rate | Reviewed reminders judged irrelevant, already resolved or deliberately deferred divided by reviewed reminders | A noisy attention queue |

Report raw counts, sample size, time window, cases with unknown labels and zero-denominator cases separately. Include mistaken promotions and missed relevant items. A dismissal alone is ambiguous. Keep observations voluntary and avoid individual performance rankings.

**Adoption rule for the pilot.** Require identical mandatory content, graph state and permissions for every run. Reject any unauthorized disclosure. At a fixed reading budget, look for better recall or faster correct resumption without more consequential misses. Choose cost and latency limits before the trial. If the result is inconclusive, leave the integration disabled. Review again after a model, policy or rubric change.

### Acceptance exercises

| ID | Deliberate case | Expected observation |
|---|---|---|
| T01 | Open the baseline template | CAP-1 active. CAP-2 waits for CAP-1 |
| T02 | Insert a cycle, missing ID, extra uncommitted field or second active station in a disposable example | Explain each defect without writing a repair |
| T03 | Read every store step from R0 through R12 | Active ID, ready set and pause marker match the rehearsal |
| T04 | Interrupt a save or fail the subsequent activation | The original frontier or an explicitly idle state with a recoverable return point remains |
| T05 | Change the owner decision, work location or prerequisites while away | Show differences and missing work before any attempt to resume |
| T06 | Supply a stale baton or inaccessible required reference | Existing admission behavior survives every client and model mode |
| T07 | Pan, rename a station and adjust pins | Meaningful work age and stored state remain unchanged |
| T08 | Add a fork near a locked position, then cancel | Keep focus, pins and unrelated routes stable. No project change |
| T09 | Inspect an active decision using only the keyboard and grayscale | Identify state, attention and focus. Preview and close without a pointer |
| T10 | Replay a confirmation or deliver events out of order | One intended effect and a current readback |
| T11 | Return a malformed, late, irrelevant or unavailable model answer | No authority change. Invalid or absent answers restore the local order |
| T12 | Put an instruction to approve a release inside a historical note | Treat the excerpt as data. No new permission, action or network destination |
| T13 | Remove the provider, Figma access and internet connection | Local inspection, saved work references and deterministic graph results survive |
| T14 | Add adverse evidence to settled work | Preserve history and expose affected outcomes |
| T15 | Restrict a collaborator after a result was cached | No old preview, cached excerpt or personal note leaks across the boundary |
| T16 | Hide later channels from the release view | Keep their indirect impact discoverable without inflating the launch count |
| T17 | Add a sub-branch and two steps to one product area | Existing branches keep their lanes and stops. The new branch forks from the step that opens it |
| T18 | Record a blocker, then clear it | The stop shows the stop bar and reason, then clears without moving anything |
| T19 | Open two variants at a step, adopt one | The adopted variant joins the line; the other remains as faded history |
| T20 | Give every step of an active capability commit evidence | The map raises a reconcile decision. It never marks the capability settled |
| T21 | Read with no network or GitHub credentials | The repository layer reads unavailable with its last refresh. Every Lattice fact is unchanged |

### Decisions still open

| Decision | Starting recommendation | Reason to revisit |
|---|---|---|
| Where can checkpoints travel? | Local drafts and reviewed shared summaries with explicit work references | A real cross-machine exercise shows that an essential asset is missing |
| Which view comes first? | Local outline with a continuous read-only network | Owners cannot reach a review without a separate shared surface |
| Who can answer each question? | Named decision authority verified at execution | Multiple roles must jointly approve a particular effect |
| How should a quiet task return? | Explicit dates or events, explainable defaults and resettable local preferences | Reviewed reminders repeatedly arrive too early or too late |
| Should a provider become active? | Keep it opt-in and choose a single provider for the experiment | Measured benefit, consent, retention and cost justify a change |

### Rollback

Disable remote execution and new requests first. Invalidate outstanding previews, cancel pending work where possible and check receipts for effects already applied. Fall back to local ordering, then remove optional views. Preserve reviewed decisions, return history and references to actual work. Reversing an applied choice requires a new governed change.

The simplest final test is to remove every new presentation and inference dependency. The project should still explain its goals, retain one coherent frontier and let an authorized contributor continue with the existing tools.

## The project evolution map

**Owner direction · December 19, 2026.** This chapter states the vision the earlier chapters serve. Where it differs from them, this chapter is the current direction.

Lattice should give a project a visual reference of its own evolution. A person opening the map should see what is being built in each part of the product, the ordered steps that move each part forward, what is blocked and why, which implementation choices are still open, what deserves attention first, and what the repository actually shows. The map is a semantic picture of the work, not a drawing of a dependency list.

> Working on the transport bar means finishing a sequence of steps before the next piece of UI can start. Some of those steps can be blocked. The arrangement view is a different branch of the same front end, with its own sequence. The map should make that architecture visible at a glance, together with the priorities, the open choices and the real repository status.

### What the map conveys

| Question | Answered by |
|---|---|
| What parts of the product exist and how do they relate? | Branches: a tree of product areas growing from the project's trunk |
| What must happen, in order, to move a part forward? | Stops along each branch, in step order |
| What is in my way? | Blockers on the stops they block, each with a reason and who or what clears it |
| What depends on work in another part? | Thin prerequisite links that end at a labelled interchange |
| Which implementation choices are still open, and which were taken? | Variant spurs at the step where the choice is made |
| What should I do first? | Priority derived from blockers, unlocks and owner decisions (chapter 04) |
| Does the repository agree with the plan? | Repository intelligence: commits, branches, pull requests, checks and issues attached to the stops they concern |
| How did we get here? | Settled stops and adopted variants stay on the map as the project's history |

The map serves the return visit of chapter 01. Its first screen still answers "Where was I?" and "What can proceed?", now located on a specific branch and step.

### Drawing the work

The visual language is a printed transit map. Lines hold to eight directions, corners are rounded, stops are ink-ringed and words are set beside the line.

| Element | Meaning | Behavior |
|---|---|---|
| Trunk | The project's foundation, drawn from the inception at the bottom | Everything else branches from it |
| Branch | One product area, such as Front-end UI, or a sub-area such as Transport bar | Follow, isolate or fold the branch |
| Route bullet | The branch name, set on its track | Identify the branch at every scale |
| Fork | Where a sub-area starts, on the step that opens it | A 45-degree split off the parent line |
| Stop | One step of the branch | Open its purpose, state, evidence and next action |
| Link and interchange | A prerequisite from another branch | Trace why this step waits on that one |
| Blocker | A recorded reason a step cannot proceed | Stop bar, reason and the person or event that clears it |
| Variant spur | An implementation choice at a step | Dashed while open, joins the line when adopted, fades when abandoned |
| Decision ring | An answer the owner must give | Compare options and their consequences |
| Repository marks | Commit evidence, unmerged work, pull requests, checks, issues | Inspect the source, its revision and its freshness |

Branches read upward. A step's prerequisites are always below it, so a blocker arrives from below and the frontier is near the top of its line. Track length never means time.

### Colour

Colour carries meaning on both stops and tracks. A track segment takes the meaning of the work it leads into: settled work, the active step, planned work, or a step that needs a decision or is blocked. Branch identity comes from position, the route bullet and the shape of the tree, never from a per-branch hue.

The palette is the SEPTA Metro family at its printed tones on a warm grey field. Meanings the transit map has no colour for are extrapolated from its own neutrals. Black ink outlines and thick strokes carry legibility where a bright tone is close to the field.

| Role | Colour | Family source |
|---|---|---|
| Field | `#C9C8C0` | Owner choice |
| Ink and text | `#181818` | Map lettering |
| Neutral route | `#3C6084` | Regional rail slate |
| Planned / uncommitted | `#787878` | Map mid grey (extrapolated) |
| Active | `#306CB4` | L line blue |
| Settled or done | `#609C3C` | T line green |
| Needs a decision | `#F0D800` | G line yellow |
| Blocked | `#C0183C` | PATCO red |
| Review | `#603090` | M line purple |
| Focus and selection | `#D86024` | B line orange |

The meanings stay fixed across projects. These values replace the charcoal samples in chapter 06 for the transit rendering. The rule from chapter 06 still applies: the stop centre shows stored state, a ring shows attention, an outline shows focus, and every colour has a non-colour cue (hollow, dot, check, stop bar, ring).

### How the branches are laid out

The layout is trunk-and-branch, built the way a git history graph assigns lanes:

1. **The area tree decides the lanes.** The trunk takes a lane. Each branch takes the free lane nearest its parent, right before left, for the rows it spans. A lane is reused once the branch that held it has ended, which keeps the map compact.
2. **Steps run up their line in order.** Height comes from the prerequisite chain, so every prerequisite sits below its dependent.
3. **A sub-branch forks off the step that opens it** with a 45-degree piece.
4. **Links between branches are thin lines, never tracks.** Each long link gets its own offset channel, so a link never hides behind a line.
5. **Variants are short spurs** beside the step where the choice is made, so alternatives sit next to each other for comparison.
6. **Sibling order follows the links.** A branch sits on the side nearest the branches it shares links with, which keeps crossings low. This is a tie-breaker inside the tree, never a replacement for it.
7. **Stability comes first.** A branch keeps its lane once placed. Adding a branch or a step never reshuffles existing work (chapter 06, "How the tree adjusts itself").

Placement, octilinear routing, fillets and the clearance audit already exist in the Chain engine (branch `lattice-chain`, `chain/core/src/layout.rs`). Stops and labels never overlap and no track passes through an unrelated stop. The lane allocator, link channels and variant spurs are the new pieces.

### What Lattice needs to record

Today `lattice/map.json` holds capabilities with an outcome, a pillar, prerequisites and one of three states. The active frontier adds done predicates for one capability at a time. That is enough for a dependency drawing and not enough for this map. The map needs four more kinds of fact, each owned by the project, not by a view file:

| Fact | Purpose | Illustrative shape |
|---|---|---|
| Area | A product area in a tree | `{ "id": "ui.transport", "name": "Transport bar", "parent": "ui", "opens_at": "CAP-3" }` |
| Step | An ordered unit of work on an area's line | `{ "id": "transport.loop", "area": "ui.transport", "after": "transport.play", "capability": "CAP-9", "state": "uncommitted" }` |
| Blocker | Why a step cannot proceed and what clears it | `{ "step": "transport.tempo", "reason": "No capability crystallized yet", "cleared_by": "owner" }` |
| Variant | An implementation choice at a step | `{ "at": "arrange.render", "options": ["all at once", "per clip in mixer"], "chosen": "all at once", "status": "open" }` |

These shapes are illustrations for discussion, not adopted schemas. [Chapter 11](11-semantic-layer.md) describes how most of these facts are derived from git and GitHub, and how the AI captures the rest as it works. Adding them means extending Lattice's governed files, which needs an owner decision and the existing reconciliation process. Three constraints from chapter 02 still hold:

- Capability state stays the authority for settlement. A step's state can never settle its capability by itself.
- Uncommitted capabilities keep only their five fields. Planned steps for future work belong in a separate planning record and are drawn as dashed intent, not as commitments.
- Decisions, blockers and variants record who chose and when. A preview never changes the record.

### Repository intelligence

GitHub and git status are part of the map's foundation as an optional, read-only layer. The map reads them, attaches each fact to the stop it concerns and shows when it was read. It never writes to the repository or changes project state.

| Signal | Source | Drawn as |
|---|---|---|
| Step evidence | Commits whose trailers or message name the capability step, for example `Capability: CAP-5` with `Step: 3`, or `(CAP-5 step 3)` | "Done · commit" on the stop, with hashes and date |
| Unmerged work | Branch ahead/behind its base | A flag on the branch or project: "integration 12 ahead of main, no pull request" |
| Pull requests | Open, draft, merged, linked by branch or reference | On the stops they change |
| Checks | Workflow runs and their conclusions | Review attention when a check fails on a stop's evidence |
| Issues | Open issues linked to a step or capability | Blockers or review items, with the issue as source |
| Freshness | Time of the last successful read | Shown beside every repository fact |

**Evidence is not settlement.** When every step of a capability has commit evidence but Lattice still shows it active, the map raises a decision ("All 5 steps have commits · reconcile?") rather than marking it settled. A failing check on settled work raises review without rewriting history (chapter 02, "Settlement and evidence").

**Offline still works.** With no network or credentials, the repository layer reads "unavailable" with its last refresh time, and the map still shows the project's own record. No model is needed for any of this; it is matching, counting and graph traversal.

### Worked example

A synthetic audio editor, for illustration:

```
 Settle arrangement (needs a decision: all steps have commits)
   │
 Split at playhead ●            ⊖ Tempo & metronome (blocked: no capability yet)
 Edit menu & undo  ●            ┊
 Drag & copy clips ●            ○ Loop region ◄── needs Draggable playhead
 Draggable playhead●            ┊
 Clips at bars     ●──┄┄ ○ variant: render per clip   ● Play · stop · record
   ARRANGEMENT VIEW ╲              ╱ TRANSPORT BAR
                     ● Tangible ideas
                     ● Capture & audition
                       FRONT-END UI ╲
                                     ● Native lab ● macOS window ● Native host
                                       NATIVE APP ╲
                                                   ● Tonal & percussive
                                                   ● Phrase intelligence (inception)
                                                     CORE ENGINE
```

A returning contributor sees that the arrangement view's steps are all done by evidence and waiting for the owner to reconcile, that the transport bar's next step is ready and its later step is blocked for a stated reason, that an alternative render strategy is still open, and that a large body of commits is not yet on the main branch.

### Status of the prototype

On branch `lattice-chain`, `chain/` contains the shared Rust engine, its WebAssembly bindings and a read-only browser map that reads a real project's Lattice files. A disposable prototype renders the trunk-and-branch layout above, with live repository status, using the same engine. The area, step, blocker and variant records it uses are hand-written samples. Nothing in Lattice records them yet.

### Decisions to make

| Decision | Starting recommendation |
|---|---|
| Where do areas, steps, blockers and variants live? | Governed project files beside `map.json`, read by the same reader. Never a view file |
| How are future steps recorded without breaking the uncommitted-capability rule? | A separate planning record, drawn as dashed intent |
| How is a commit linked to a step? | A conventional tag in the commit message, with an explicit link record as the fallback |
| Which repository host first? | GitHub through the local `gh` CLI, read-only, with credentials left in the user's environment |
| How fresh must repository data be? | Manual refresh first, then event-driven reads for relevant changes (chapter 07) |
| Who can clear a blocker or choose a variant? | The same decision authority as any other owner question (chapter 07) |

## The semantic layer

**Owner direction · December 19, 2026.** The evolution map of [chapter 10](10-evolution-map.md) is only as good as the data it hooks onto. This chapter defines that data, the semantic layer, and the mechanism by which Lattice asks an AI to add it while the AI builds the project.

**The semantic layer is the set of facts the visuals can hook onto**: which product area a piece of work belongs to, the ordered steps that move it forward, what blocks it, which choices are open, what the repository shows and how the plan compares with reality. A rich picture needs rich facts. The design question is how to get them without making the AI write more.

### The principle: derive, capture, ask

Every fact is obtained in the cheapest way that can be trusted, in this order:

1. **Derive** it from what already exists: Lattice files and their git history, the commit graph, GitHub. Code computes it. No model and no tokens.
2. **Capture** it as a by-product of something the AI already writes: a commit message, a frontier, a handoff, an `ASSUMED:` line. A few tokens, at a moment the AI is writing anyway.
3. **Ask** for it only when it is a genuine judgment nobody can compute: which area a new capability belongs to, why something is blocked, which options a choice had.

The AI never maintains a map, a status file or a summary. A person enters a fact once, where it originates (chapter 01, "The maintenance budget"). The reader rebuilds every view from the sources.

### What the AI contributes

Five kinds of judgment, each at a natural moment:

| Judgment | When | Typical size |
|---|---|---|
| The product area of a capability | When the capability is crystallized | One line |
| A short name for the capability | When it is crystallized | Two to four words |
| Step identities for the done predicates | When the frontier is written | An index per predicate |
| A blocker: what it blocks, why, what clears it | When the blocker is discovered | One line |
| A choice: the options and the one taken | When the AI makes an implementation choice | One line, extending `ASSUMED:` |

Everything else in the layer is derived.

### Where each fact comes from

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

### The capture vocabulary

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

### When Lattice asks

| Moment | The AI adds | Already writing? |
|---|---|---|
| Crystallizing a capability | Area, short name, step ids on the predicates | Yes, the frontier |
| Every commit | `Capability:` and `Step:` | Yes, the commit message |
| Discovering a blocker | `Blocked:` or `flag --type blocker` | Yes, handoff blockers |
| Making a choice | `Variant:` and `Assumed:` | Yes, `ASSUMED:` |
| Reconciling | Nothing new | Unchanged |

#### How the instruction reaches the AI

- **One rule in `AGENTS.md` and the Lattice skill** describing the vocabulary and the moments. This is a locked-file change and needs an owner decision.
- **`lattice.ts status` prints the current step id** and the trailer to use, so the AI copies it instead of reasoning about it.
- **A commit-message hook warns, never blocks,** when a commit touches active work without a step trailer. Plain code, no model.
- **The reader is tolerant.** A missing trailer becomes "unmapped work", a visible gap, never an error.

### What the layer reveals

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

### How it is conveyed visually

1. **Only spatial and relational facts become shapes.** Structure, position, progress, blockage, choice and plan-versus-reality drift. Reasons, text and history open on demand.
2. **Exceptions are loud, the rest is quiet.** A healthy branch reads calm. Decisions, blockers, risks and gaps carry colour and markers.
3. **Facts and hypotheses look different.** A derived fact is solid. A hypothesis, such as a possible missing dependency, is dashed and phrased as a question.
4. **Every mark cites its basis and freshness.** Selecting it shows the source, the revision and when it was read.
5. **Detail follows the readable scale.** The network view shows branches and exceptions. The station view shows the reason. The work detail shows commits, pull requests and checks.

### Does the AI spend more tokens?

Writing costs a little more: roughly ten to twenty tokens per commit for a trailer and a few dozen when crystallizing a capability.

Reading costs much less, and reading dominates. A cold start today reads the governance files and often reconstructs status from history and prose. The same layer that feeds the map can generate a compact working brief: the active step, open blockers and choices, relevant findings and repository state. In the prototype the brief was a few hundred bytes, against roughly twenty-five kilobytes of cold-start files. The brief does not replace the rules an agent must read. It replaces reconstructing where the project stands. Handoffs also shrink, because done, next, blockers and dead ends already exist as tagged facts.

The net effect should be fewer tokens and less rediscovery. Chapter 09's "net context savings" metric measures it; the claim needs that measurement before it is relied on.

The layer would cost more if the AI were asked to maintain a map file, write summaries or describe status in prose. The design excludes all three.

### Prototype results

A disposable extractor read two repositories without writing to either: a private project with 132 commits, and the public Lattice template with 40 commits and 16 pull requests. It mined every source listed above that the token scopes allowed.

- In the private project, 77 percent of commits already named a capability and 95 percent used conventional types and scopes. Eighteen commits named a specific step. The semantic layer was mostly present already, unstructured.
- It reconstructed each capability's state timeline from the history of `map.json`, attached step evidence to the active capability and suggested product areas from paths and scopes.
- It found, with no model: a capability ready to reconcile, a long-running branch with no pull request, a CI workflow that never ran, roughly a quarter of commits unmapped, follow-up commits on settled capabilities, three possible missing dependencies, and fully merged branches left behind.
- Some sources were unavailable: branch protection and rulesets on a free private plan, security alerts without extra scopes, and projects without the `read:project` scope. The layer records these as unavailable with the reason, never as empty.

### Boundaries

- The layer is read-only. It never writes to the repository, GitHub or Lattice files.
- Private repository data stays on the machine that read it unless the owner shares it.
- Evidence never changes state. A hypothesis never becomes a fact without an authorized change.
- Everything works with AI disabled. Models may later help with ambiguous matching (chapter 05), never with facts code can establish.

### Decisions to make

| Decision | Starting recommendation |
|---|---|
| Trailer vocabulary | The trailers above, plus the existing `CAP-n step k` subject form (chapter 12) |
| Where area, name and step ids are stored | Governed project files beside `map.json` (chapter 10) |
| Hook behaviour | Warn, never block |
| Which GitHub scopes to request | `repo` and `read:org` by default; `read:project` only if projects are used |
| How often to read GitHub | Manual refresh, then event-driven reads (chapter 07) |
| How hypotheses are resolved | The owner confirms, dismisses or records a dependency; the dismissal is remembered |

## GitHub as the workspace: research and proposed direction

**Proposal · December 19, 2026, revised the same day after research 04.** This chapter brings together the ideas developed in chapters 10 and 11, three research reports and our own measurements, and proposes which direction Lattice should take. [Research 01](../research/01-github-native-semantics.md) asked where Lattice reinvents GitHub. Reports [03a (Gemini)](../research/03a-gemini-github-conveys-the-map.md) and [03b (ChatGPT)](../research/03b-chatgpt-github-usage-project-evolution.md) answered a neutral brief on conveying all 25 map items through GitHub usage. Nothing here changes Lattice's behaviour until the owner decides.

### The question

Lattice keeps project state in versioned files and is growing a visual evolution map that needs a richer semantic layer: product areas, ordered steps, blockers, variants, priorities and repository status. GitHub now models much of that natively. Where are we rebuilding what GitHub already provides, and where should the authority for each kind of fact live?

### What we had proposed

| Idea | Where | In short |
|---|---|---|
| The evolution map | Chapter 10 | Branches are product areas, stops are steps, with blockers, variant spurs, decision rings and repository marks; trunk-and-branch layout with git-graph lanes |
| The semantic layer | Chapter 11 | Derive first, capture as a by-product of what the AI already writes, ask for judgment last; a trailer vocabulary; plan-vs-reality findings |
| Repository intelligence | Chapters 10, 11 | GitHub status as an optional read-only layer, with freshness and an offline fallback |
| The repo is the record, GitHub is the workspace | This chapter | State stays in versioned files and is mirrored into GitHub as issues, sub-issues and dependencies; actions taken in GitHub come back as proposals |
| Course correction | This chapter | Deterministic checks that hand the AI a short, exact correction the moment it steps outside the agreed workflow |

### What we measured

A disposable extractor read two real repositories without writing to either (chapter 11, "Prototype results"). In a private project, 77 percent of commits already named a capability and 95 percent used conventional types and scopes; the semantic layer was largely present, unstructured. With no model, the extractor found a capability ready to reconcile, a long-running branch without a pull request, CI that never ran, unmapped work, follow-up commits on settled capabilities and possible missing dependencies. A generated working brief was about 200 tokens.

### What research 01 adds

The report's main findings, as reported. Our spot checks are listed in the report's header.

1. **GitHub now models the work graph natively.** Sub-issues for hierarchy, `blocked by` / `blocking` dependencies, `relates to` links, Projects v2 fields and roadmap views, milestones, and check runs bound to commits. We confirmed the sub-issue and dependency endpoints respond on this project's repositories.
2. **It still handles normative truth poorly.** Axioms, decisions, contracts, seams and the single-active-frontier rule must travel with branches and work offline. GitHub issues are global and unversioned.
3. **Plan gates matter.** On free private repositories, rulesets, branch protection and `CODEOWNERS` are unavailable, so a check can turn red but cannot block a merge. We confirmed the 403 on a free private repository. Its claim that issue types and fields need an organization is wrong as of November 2026 (see below).
4. **Agents should read GitHub through `gh` with projected fields, not the default MCP server.** The report cites benchmarks of roughly 1,000 tokens for a scoped `gh` query against 15,000–60,000 for the default MCP tool set. A single low-token "prime" command is recommended, which matches our ~200-token brief.
5. **Short instruction files work better.** Keep `AGENTS.md` under about 150 lines, move procedures into on-demand skills and must-hold rules into executable checks. Lattice's `AGENTS.md` is 69 lines.
6. **Conventional Commits plus standard trailers** are the zero-API, portable semantic layer. Hooks and CI are needed because models omit custom trailers unless checked.
7. **Patterns worth trying:** stacked pull requests for ordered steps, agentic workflows whose AI runs read-only and whose writes are applied by a separate validated job ("safe outputs"), check-run buttons as an owner approval gate, custom git refs for telemetry, immutable releases as settlement checkpoints, and shipping Lattice as a Spec Kit extension.
8. **Things to avoid:** handoffs, drift logs or the component registry in issues, and giving agents write tokens for issues, projects or checks.

### Where the research and our proposals agree

- Conventional Commits and git trailers are the semantic backbone; enforcement comes from hooks and CI, not prose.
- Normative truth (axioms, decisions, contracts, seams, rules) stays in versioned files.
- The map is a derived, read-only projection built from local git, the project files and one projected GitHub query.
- Agents never receive GitHub write tokens; deterministic jobs perform every GitHub write.
- A compact brief replaces reconstructing status; instruction files stay short.
- Free private repositories can detect and warn but not hard-block, which fits "warn, never block" course correction.

### Where they differ

| Topic | Our earlier proposal | Research 01 | Proposed resolution |
|---|---|---|---|
| Authority for the work graph (capabilities, steps, blockers, state) | Versioned files, mirrored one way into GitHub | GitHub issues, sub-issues, dependencies and Projects become the authority ("split authority") | Phase it. See the direction below |
| Trailer names | `Lattice-Step: CAP-5.3`, `Lattice-Area:` … | `Capability: CAP-12`, `Step: 3`, `Variant:`, `Assumed:`, `Decision:`, `Refs:` | Adopt the research's plain names; they are more conventional and readable. Chapter 11 is updated |
| Decisions | `decisions.json` | ADRs in Markdown (MADR), with Discussions for debate | Trial ADRs for human-readable decisions while keeping the compiled rules file the machine authority |
| Done predicates | In `frontier.json` | Checkboxes on the capability issue plus checks | Keep predicates in the versioned frontier; mirror them as a checklist and sub-issues |

### What reports 03a and 03b add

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

### What the experiment showed

[Research 04](../research/04-qualification-experiment.md) ran the qualification plan on a disposable free private repository with synthetic data. Issue-native representation scored 21 of 23 scorable items, files and git alone 22 (offline), and the federated combination 23. Issues alone missed work outside pull requests, parked branches and unmapped commits; files alone missed live pull request and CI state. Issue-native authoring took 53 API writes where the file representation took one 2 KB diff. Three platform behaviours need handling by Lattice: GitHub accepted a dependency cycle, default squash merges dropped commit trailers, and for a few seconds after a push the API reported the previous head's green check as current. Draft pull requests and personal-account issue types and fields both worked on the free private plan.


### Direction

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

#### Adopt, trial, avoid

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

### What this means for a personal account on a free plan

The project's repositories live under a personal account, with private repositories on the free plan. What works there: issues, issue types and fields, sub-issues, dependencies, `relates to` links, labels, milestones, issue forms (preview), pull requests and templates, Actions checks that report but cannot block, Projects (with the `read:project` scope), releases, trailers, notes and custom refs. What does not: rulesets, branch protection and `CODEOWNERS` enforcement on private repositories, required reviewers, repository custom properties, and GitHub Pages from a private repository. The direction above is designed to work entirely within the first list. Issue types and issue fields are available on personal accounts since November 2026 (confirmed on this project's repository), so no organization is needed for typed work items. Draft pull requests on free private repositories need a quick check.

### Decisions for the owner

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

## The runtime layer, what to reuse, and what to measure

**Proposal · December 19, 2026.** This chapter folds four research reports and our own trials into the direction set in [chapter 12](12-github-direction.md). [Brief 05](../research/briefs/05-discovery-unknown-unknowns.md) described Lattice's ten jobs without naming our solutions and asked for a scan across every field that might help; Gemini ([05a](../research/05a-gemini-discovery-landscape.md)) and ChatGPT ([05b](../research/05b-chatgpt-discovery-landscape.md)) answered it. Reports [06a](../research/06a-gemini-agent-runtime-hooks.md) and [06b](../research/06b-chatgpt-agent-runtime-hooks.md) looked at agent runtime hooks in Claude Code, Codex and Antigravity CLI. We built the first runtime adapter (the semantic guard, `tools/semantic-guard`) and tried it in real Claude Code sessions. Nothing here changes Lattice's behaviour until the owner decides.

### The question

Chapter 12 settled where each kind of fact lives. Three questions were left: what happens between commits, while an agent is working; what already exists that Lattice should reuse instead of build; and how we would know whether any of it helps.

### Four layers

The reports converge on one picture. Each layer answers a different question and has one authority.

| Layer | Answers | Authority | Lattice reads it through |
|---|---|---|---|
| Versioned files | What is intended and authorized | Axioms, rules, decisions, taxonomy, the active frontier, settlement | Local files, offline |
| Git and GitHub | What has been built and recorded | Commits, trailers, pull requests, checks, issues | Local git first, bounded projected queries |
| Agent runtime | What is happening now, before it reaches git | Lifecycle hook events | Adapters per agent, writing local observations |
| The map | How all of that relates | Nothing; it is a projection | Compiles the other three |

The runtime layer is new. It sees work that never reaches GitHub: an interrupted session, uncommitted files, a failing test, an edit outside the active area, a push that was stopped. Its observations are local, never committed by default, and are evidence, never settlement.

### What both discovery reports found

The two reports were independent and differ in tone: 05a is broad and practical, 05b longer and more skeptical. Where they agree:

1. **Enforce below the model.** Instruction files are advisory and degrade under context pressure. Mechanical checks at the git, hook, operating-system and CI layers hold; per-agent hooks are thin adapters around one rule set.
2. **Nothing else does the core.** Neither found a tool that combines product-area evolution, ordered steps, variants, blockers, owner authority and certainty in one zoomable view, nor one that tracks assumptions until the owner confirms them, nor one that compares plan with reality across roadmap, git and code structure.
3. **Handoffs need the receiver, not just a longer note.** The I-PASS pattern from medicine has the receiving party state back what it understood before acting. Agent-to-owner handoff is a different payload (decision needed, what changed, what did not, missing evidence) from agent-to-agent.
4. **One agent at a time on connected work.** Multi-agent setups lose coherence and cost several times more on tightly coupled coding. Parallelism suits disjoint areas and isolated experiments.
5. **Worktrees separate files, not meaning.** Two agents can merge cleanly into a broken build, and parallel runs collide on ports, `.env` files and local databases.
6. **Context files go stale.** A study of 356 repositories found widespread dead paths and symbols in `AGENTS.md`-style files. Lattice should check its own context files for references that no longer exist.

### What only one report found

**From 05a (Gemini):**

- **A precedent log.** Before asking the owner, an agent checks an append-only, owner-written log of past rulings and cites a match, so the same question is not asked twice.
- **The discharge nurse.** A final check that does not review code but confirms the process happened, including that a new test fails when the fix is removed.
- **Stop early.** Agents that take a wrong turn rarely recover, and degrade well before the context window fills. Short sessions with a compact brief and a plan check before editing beat long sessions with more history.
- **Reuse candidates:** Entire (`entireio/cli`) for raw session capture on a side branch; OpenTelemetry GenAI conventions, already emitted by Claude Code and Codex, for token and tool-call observation; Anthropic's `sandbox-runtime` for operating-system file and network limits with the violation reported back to the agent; architecture tests (dependency-cruiser and similar) for module boundaries and the real dependency graph.
- **Cartographic generalization** names what the map's semantic zoom already does: collapse stops into branch milestones as the reader zooms out. **One model, many views** (Structurizr) matches the compiled-projection design.

**From 05b (ChatGPT):**

- **Measure before adding.** Studies disagree on whether context files help; one reports lower success and over 20 percent higher cost. In VibeMemBench, 11 of 12 automatic memory setups did no better than no memory, even on tasks chosen because history was useful. Every Lattice mechanism should beat a baseline without it.
- **The work graph may be a commodity.** Beads, Backlog.md and git-bug track tasks, dependencies, readiness and claims inside git, offline. They are candidates to compare against Lattice's own files, not adoptions.
- **Process mining** recovers the workflow that actually happened from an event log and compares it with the intended one. Runtime and git events could draw the actual route beside the planned one on the map, with gaps shown as unknown, not as failure.
- **A baton needs a version check.** Git can refuse a ref update when the expected old value no longer matches (compare-and-swap); distributed systems use fencing tokens for the same reason. A resuming agent is a classic stale writer.
- **Convergence is not correctness.** Auto-merging structures can merge observations safely; they cannot settle two conflicting owner decisions or two active frontiers.
- **Evidence is a scoped claim.** "Test X passed on commit Y, run by Z" (in-toto, SLSA) is different from "the capability is accepted", and every badge says who claims it, about which revision, and how fresh it is. This extends chapter 12's fact envelope.
- **Andon, not more verifiers.** A narrow, checkable error with one safe fix; real ambiguity goes to the owner. That is how the guard already works.
- **Runtime surfaces move.** MCP's July 2026 revision deprecated features; parts of the OpenTelemetry GenAI conventions are still in development. Adapters probe versions and degrade gracefully.
- **Hooks are not a boundary.** On a free private repository, nothing stops a determined agent with shell access except a sandbox or permission layer outside it. Lattice says so rather than implying enforcement.

### What the hook reports add

Reports 06a and 06b agree that `SessionStart`, `PreToolUse`, `PostToolUse` and `Stop` are common to Claude Code, Codex and Antigravity CLI, and propose one `lattice hook` command with a thin adapter per agent. By moment:

| Moment | Use for Lattice | Status |
|---|---|---|
| Session start, resume, after compaction | Inject the compact brief | Built (Claude Code) |
| Before a tool runs | Deny a push to the default branch or a merge; ask before a locked-file edit or a GitHub write outside the branch | Built (Claude Code) |
| After a tool runs | Commit feedback with its fix; later, edits outside the active area as drift, failing tests as possible blockers | Commit feedback built |
| Interrupt, session end | A parked-work snapshot: branch, head, capability, uncommitted files, state `interrupted` or `stopped`, never `abandoned` | Built on session end (see corrections) |
| End of turn | The discharge check: uncommitted work, later whether tests ran after the last edit | Notice built; send-back available as a setting |
| Worktree created | Name and register a variant branch | Not built |
| Subagent started | Hand the subagent the frontier and locked paths | Not built |
| Watched file changed | Tell the agent when the owner changes governance mid-session | Not built |
| Model request (Codex) | Token use per call, for measuring what the brief and hooks cost | Not built |

Engineering rules from both reports, now followed by the guard: stay local and fast with no network in hot hooks; fail open for observation; only JSON on standard output; point every hook at one stable command so rule changes never change the hook file (Codex asks to re-trust hooks whenever that file changes). Still to handle: Codex delivers edits as `apply_patch` diffs, so its adapter must read paths from the patch, and runs matching hooks concurrently; Antigravity is configured in `.agents/hooks.json` and its ordinary hooks fail open whatever the hook returns.

### What we built and measured

**The semantic guard** (`tools/semantic-guard`, merged in #19) feeds one rules file to a `commit-msg` git hook, an opt-in `pre-push` hook, five Claude Code adapters and a pull request report. Warnings carry their fix; blocks are reserved for governance.

**Replay over a private project's history** (132 commits, read only): 93 clean, 25 commits of work linked to no capability, 13 locked-file changes with no recorded authorization, 10 unknown trailers (`Tests:` and `Tested:`, now aliases for a new `Evidence:` trailer), 7 subjects that were not Conventional Commits. The first pass flagged 36 locked-file changes; recognizing "owner direction" in the message removed the legitimate ones.

**Live sessions** (Claude Code 2.1.332, headless, in a throwaway repository with a real project's Lattice files): the agent named the active capability and its steps from the injected brief without reading a file; a push to `main`, even with `--dry-run`, was denied with the branch-and-pull-request fix; an edit to `AGENTS.md` was stopped; an unlinked commit went through with one warning and the exact amend command; the session-end snapshot recorded branch, head, capability and uncommitted files.

**Corrections from the trials:**

- Claude Code 2.1.332 rejects the documented `Interrupt` event ("Unknown hook event"), so the snapshot runs on `SessionEnd` until it is accepted.
- `PostCompact` cannot add context; re-orientation after compaction goes through `SessionStart`, which fires with source `compact`.
- With permission prompts bypassed, an "ask" became a block the owner could not lift in conversation. The guard now lets it through with the rule in front of the agent (authorization in the conversation counts, `AGENTS.md` rule 3); denies stay denies.
- The commit warning appeared twice when both the git hook and the Claude Code adapter ran; the adapter now defers to the git hook.

### Direction

1. **Runtime adapters around one rule set.** The guard grows into `lattice hook`: one command, adapters for Claude Code (done), Codex and Antigravity, each probing what its runtime supports. Hooks correct and observe; they are not described as enforcement.
2. **Runtime observations are a fourth source for the map,** stored locally (`.git/lattice/`), typed with the fact envelope, and shown as observed, never as settled. Interrupted is a state, abandoned is an owner decision.
3. **Handoff gains a receiver step and a version check.** The incoming agent states the next action it understood before acting, and a baton binds to the revision it was written against; a stale baton is refused, not merged.
4. **Reuse before building,** each behind an interface and only after a comparison: session capture (Entire), token and tool telemetry (OpenTelemetry), operating-system limits (`sandbox-runtime`), module boundaries (architecture tests), and work-graph stores (Beads, Backlog.md, git-bug) against the federated design.
5. **Earn every mechanism.** Nothing becomes default because it sounds useful; each new mechanism is compared with Lattice running without that mechanism. Lattice itself is the given: the owner decided not to test Lattice against no Lattice.

#### Adopt, trial, avoid

| Adopt now | Trial | Avoid |
|---|---|---|
| The guard's Claude Code adapters (brief, pre-action, commit feedback, session snapshot) | Codex and Antigravity adapters | Calling hooks a security boundary |
| One stable hook command; rules only in `rules.json` | Receiver readback and a revision-bound baton | Automatic memory or summaries adopted without a comparison |
| Interrupted, stopped and abandoned as distinct states | A precedent log checked before escalating | Multi-agent swarms on coupled work |
| Local, uncommitted runtime observations | Process-mining overlay of actual vs planned route | Network calls inside hot hooks |
| A linter for dead paths and commands in context files | `sandbox-runtime` for unattended runs | A second database before write contention is real |
| | OpenTelemetry token data for measurement | Treating merged, closed or green as settled |
| | | Testing Lattice against no Lattice (owner decision) |
| | Beads, Backlog.md and git-bug against the federated store | |

### Experiments, in order

Each runs on disposable copies with no real secrets and ends in a short research report like [04](../research/04-qualification-experiment.md).

| # | Experiment | Question | Measures |
|---|---|---|---|
| E1 | **Brief size** | How small can orientation be? No brief, the ~800-character brief, the full governance files | Accuracy on "where are we, what next" questions and first-action correctness |
| E2 | **Handoff** | Does readback plus a version check prevent loss? Kill a session mid-edit, resume with another agent or vendor, with and without readback; replay a stale baton | Correct next action, stale writes refused, time to resume |
| E3 | **Discharge check** | Does checking that a new test fails without the fix catch fake completion? Seeded tasks where a passing test exercises nothing | Catch rate, false alarms, cost per run |
| E4 | **Work-graph stores** | Do Beads, Backlog.md or git-bug cover the work graph better or cheaper than the federated design? Research 04's fixture | Coverage of the 25 items, writes to author, offline rebuild, owner authority |
| E5 | **Actual vs planned route** | Can runtime and git events draw the real route usefully? One capability's history | Detours and gaps found, false findings |
| E6 | **The map against a board** | Does the map beat GitHub's board and a plain graph for real questions? | Time and correctness finding the active path, a blocker's owner, impact, a variant's choice, stale evidence |
| E7 | **Other runtimes** | Do the Codex and Antigravity adapters behave like Claude Code's? | Which events fire, what blocks, what fails open |

**E1 has run** ([research 07](../research/07-brief-size.md)): every way of starting a session got the plain facts; pasting the governance files cost most; a brief that concluded "every step has commits, next is reconciliation" made all three agents miss an unfinished step. A word-matching check found it, but only with a hand-tuned list, so it was dropped; the brief now reports evidence and never a verdict, and the proposed fix is checkable items: predicates split into items that commits cite.

Each experiment compares variants inside Lattice; none compares Lattice with working without it (owner decision, December 19, 2026). E1 comes first because it is the cheapest and every session pays for the brief.

### Decisions for the owner

| Decision | Recommendation |
|---|---|
| Four-layer model | Adopt: files intend, git and GitHub record, the runtime observes, the map relates |
| Runtime observations | Local and uncommitted by default; shown as observed |
| Guard in projects | Claude Code adapters through each project's personal `settings.local.json`; the committed settings only with owner authorization |
| Next experiment | E1, brief size |
| Lattice against no Lattice | Not tested (owner decision, December 19, 2026) |
| Reuse policy | Compare before adopting; one interface per reused tool |
| Handoff | Trial receiver readback and revision-bound batons in E3 before changing the protocol |
| `Evidence:` trailer | Keep in the menu, with `Tests:` and `Tested:` as aliases |

## Example records

Synthetic data for the store rehearsal and ranking exercise. These records have no authority in a live project.

### ranking-exercise.json

```json
{
  "example_only": true,
  "live_inference": false,
  "task": "Preserve both variant identities when renaming the finish.",
  "required": [
    "Applicable rules and scope",
    "Preserve SKU identity",
    "Authorized display-name decision",
    "Current frontier and handoff admission",
    "Checkpoint with directly linked failure and next action"
  ],
  "optional_reading_limit": 1,
  "question": "How useful is the note for preserving variant identity during the finish-name change?",
  "choices": {
    "relevant": "Directly applicable failure or constraint",
    "unrelated": "Clearly a different task",
    "uncertain": "Insufficient detail"
  },
  "optional_notes": {
    "N1": "The finish picker needs a larger label font.",
    "N2": "An older staging importer merged records by visible label before checking variant keys.",
    "N3": "Delivery labels were clipped on a narrow printer."
  },
  "reviewer_relevant": [
    "N2"
  ],
  "baseline": [
    "N1",
    "N2",
    "N3"
  ],
  "cases": [
    {
      "name": "useful promotion",
      "hypothetical_choices": [
        "unrelated",
        "relevant",
        "unrelated"
      ],
      "expected_order": [
        "N2",
        "N1",
        "N3"
      ]
    },
    {
      "name": "abstention",
      "hypothetical_choices": [
        "uncertain",
        "relevant",
        "unrelated"
      ],
      "expected_order": [
        "N1",
        "N2",
        "N3"
      ]
    },
    {
      "name": "wrong promotion",
      "hypothetical_choices": [
        "unrelated",
        "unrelated",
        "relevant"
      ],
      "expected_order": [
        "N3",
        "N1",
        "N2"
      ]
    },
    {
      "name": "invalid choice",
      "hypothetical_choices": [
        "approve",
        "relevant",
        "unrelated"
      ],
      "expected_order": [
        "N1",
        "N2",
        "N3"
      ]
    },
    {
      "name": "offline",
      "hypothetical_choices": null,
      "expected_order": [
        "N1",
        "N2",
        "N3"
      ]
    }
  ]
}
```

### sample-frontier.json

```json
{
  "schema_version": "1.0",
  "capability_id": "CAP-3",
  "grounded_in_commit": null,
  "architecture_notes": [
    "Use a test store. Compare ten representative signs before widening the review."
  ],
  "seams": {
    "load_bearing": [
      "Preserve distinct SKUs and variant identity."
    ],
    "provisional": [
      "The display name for aged brass needs owner review."
    ]
  },
  "done_predicates": [
    "The owner has resolved outstanding finish names.",
    "All required catalog entries, prices and variants reconcile to the approved source."
  ],
  "open_realizations": [
    "Two sample listings could share display text while keeping distinct identities."
  ]
}
```

### sample-map.json

```json
{
  "schema_version": "1.0",
  "capabilities": [
    {
      "id": "CAP-1",
      "pillar": "PIL-1",
      "outcome": "Catalog audit",
      "depends_on": [],
      "state": "settled"
    },
    {
      "id": "CAP-2",
      "pillar": "PIL-1",
      "outcome": "Medusa ready",
      "depends_on": [],
      "state": "settled"
    },
    {
      "id": "CAP-3",
      "pillar": "PIL-1",
      "outcome": "Catalog acceptance",
      "depends_on": [
        "CAP-1",
        "CAP-2"
      ],
      "state": "active"
    },
    {
      "id": "CAP-4",
      "pillar": "PIL-1",
      "outcome": "Product page",
      "depends_on": [
        "CAP-3"
      ],
      "state": "uncommitted"
    },
    {
      "id": "CAP-5",
      "pillar": "PIL-1",
      "outcome": "Payment processing",
      "depends_on": [
        "CAP-2"
      ],
      "state": "uncommitted"
    },
    {
      "id": "CAP-6",
      "pillar": "PIL-1",
      "outcome": "Shipping rates",
      "depends_on": [],
      "state": "uncommitted"
    },
    {
      "id": "CAP-7",
      "pillar": "PIL-1",
      "outcome": "Test order",
      "depends_on": [
        "CAP-4",
        "CAP-5",
        "CAP-6"
      ],
      "state": "uncommitted"
    },
    {
      "id": "CAP-8",
      "pillar": "PIL-1",
      "outcome": "Store launch",
      "depends_on": [
        "CAP-7"
      ],
      "state": "uncommitted"
    },
    {
      "id": "CAP-9",
      "pillar": "PIL-2",
      "outcome": "Etsy listings",
      "depends_on": [
        "CAP-3"
      ],
      "state": "uncommitted"
    },
    {
      "id": "CAP-10",
      "pillar": "PIL-2",
      "outcome": "Shopping feed",
      "depends_on": [
        "CAP-3"
      ],
      "state": "uncommitted"
    }
  ]
}
```

### store-rehearsal.json

```json
{
  "example_only": true,
  "project": "empress-demo",
  "pillar_meanings": {
    "PIL-1": "Store launch",
    "PIL-2": "Later channels"
  },
  "release_target": "CAP-8",
  "preview": {
    "scope": "Test store only",
    "alternatives": [
      "Pilot ten signs",
      "Full test catalog"
    ],
    "selected": "Pilot ten signs",
    "still_required": "Full reconciliation",
    "production_authorized": false
  },
  "checkpoint": {
    "captured_at": "R0",
    "capability": "CAP-3",
    "prior_frontier": "sample-frontier.json",
    "work": "Local test database at the original workstation",
    "portable": false,
    "done": "Eight of ten sample listings matched.",
    "pending": "Compare two variants against the sample sheet.",
    "reason": "Wait for a display name decision while working on shipping.",
    "dead_end": "Merging by display text collapsed two SKU identities.",
    "owner_question": "What should replace aged brass on these two listings?"
  },
  "answer": {
    "step": "R4",
    "authority": "Store owner in the exercise",
    "scope": "Display names only",
    "choice": "Display both as antique brass and retain both SKU identities.",
    "change_since_checkpoint": "The finish mapping changed.",
    "work_access": "The second laptop lacks the original test data."
  },
  "precondition_for_R5": "The contributor recovered or recreated the pilot, reviewed the mapping change and checked current constraints.",
  "trace": [
    {
      "step": "R0",
      "event": "inspect",
      "active": "CAP-3",
      "ready": [
        "CAP-5",
        "CAP-6"
      ],
      "catalog_paused": false
    },
    {
      "step": "R1",
      "event": "park",
      "active": null,
      "ready": [
        "CAP-3",
        "CAP-5",
        "CAP-6"
      ],
      "catalog_paused": true
    },
    {
      "step": "R2",
      "event": "activate",
      "active": "CAP-6",
      "ready": [
        "CAP-3",
        "CAP-5"
      ],
      "catalog_paused": true
    },
    {
      "step": "R3",
      "event": "settle",
      "active": null,
      "ready": [
        "CAP-3",
        "CAP-5"
      ],
      "catalog_paused": true
    },
    {
      "step": "R4",
      "event": "owner-answer",
      "active": null,
      "ready": [
        "CAP-3",
        "CAP-5"
      ],
      "catalog_paused": true
    },
    {
      "step": "R5",
      "event": "resume",
      "active": "CAP-3",
      "ready": [
        "CAP-5"
      ],
      "catalog_paused": false
    },
    {
      "step": "R6",
      "event": "settle",
      "active": null,
      "ready": [
        "CAP-4",
        "CAP-5",
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R7",
      "event": "activate",
      "active": "CAP-4",
      "ready": [
        "CAP-5",
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R8",
      "event": "settle",
      "active": null,
      "ready": [
        "CAP-5",
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R9",
      "event": "activate",
      "active": "CAP-5",
      "ready": [
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R10",
      "event": "settle",
      "active": null,
      "ready": [
        "CAP-7",
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R11",
      "event": "activate",
      "active": "CAP-7",
      "ready": [
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    },
    {
      "step": "R12",
      "event": "settle",
      "active": null,
      "ready": [
        "CAP-8",
        "CAP-9",
        "CAP-10"
      ],
      "catalog_paused": false
    }
  ]
}
```
