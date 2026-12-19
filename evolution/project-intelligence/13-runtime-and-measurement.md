# The runtime layer, what to reuse, and what to measure

**Proposal · December 19, 2026.** This chapter folds four research reports and our own trials into the direction set in [chapter 12](12-github-direction.md). [Brief 05](../research/briefs/05-discovery-unknown-unknowns.md) described Lattice's ten jobs without naming our solutions and asked for a scan across every field that might help; Gemini ([05a](../research/05a-gemini-discovery-landscape.md)) and ChatGPT ([05b](../research/05b-chatgpt-discovery-landscape.md)) answered it. Reports [06a](../research/06a-gemini-agent-runtime-hooks.md) and [06b](../research/06b-chatgpt-agent-runtime-hooks.md) looked at agent runtime hooks in Claude Code, Codex and Antigravity CLI. We built the first runtime adapter (the semantic guard, `tools/semantic-guard`) and tried it in real Claude Code sessions. Nothing here changes Lattice's behaviour until the owner decides.

## The question

Chapter 12 settled where each kind of fact lives. Three questions were left: what happens between commits, while an agent is working; what already exists that Lattice should reuse instead of build; and how we would know whether any of it helps.

## Four layers

The reports converge on one picture. Each layer answers a different question and has one authority.

| Layer | Answers | Authority | Lattice reads it through |
|---|---|---|---|
| Versioned files | What is intended and authorized | Axioms, rules, decisions, taxonomy, the active frontier, settlement | Local files, offline |
| Git and GitHub | What has been built and recorded | Commits, trailers, pull requests, checks, issues | Local git first, bounded projected queries |
| Agent runtime | What is happening now, before it reaches git | Lifecycle hook events | Adapters per agent, writing local observations |
| The map | How all of that relates | Nothing; it is a projection | Compiles the other three |

The runtime layer is new. It sees work that never reaches GitHub: an interrupted session, uncommitted files, a failing test, an edit outside the active area, a push that was stopped. Its observations are local, never committed by default, and are evidence, never settlement.

## What both discovery reports found

The two reports were independent and differ in tone: 05a is broad and practical, 05b longer and more skeptical. Where they agree:

1. **Enforce below the model.** Instruction files are advisory and degrade under context pressure. Mechanical checks at the git, hook, operating-system and CI layers hold; per-agent hooks are thin adapters around one rule set.
2. **Nothing else does the core.** Neither found a tool that combines product-area evolution, ordered steps, variants, blockers, owner authority and certainty in one zoomable view, nor one that tracks assumptions until the owner confirms them, nor one that compares plan with reality across roadmap, git and code structure.
3. **Handoffs need the receiver, not just a longer note.** The I-PASS pattern from medicine has the receiving party state back what it understood before acting. Agent-to-owner handoff is a different payload (decision needed, what changed, what did not, missing evidence) from agent-to-agent.
4. **One agent at a time on connected work.** Multi-agent setups lose coherence and cost several times more on tightly coupled coding. Parallelism suits disjoint areas and isolated experiments.
5. **Worktrees separate files, not meaning.** Two agents can merge cleanly into a broken build, and parallel runs collide on ports, `.env` files and local databases.
6. **Context files go stale.** A study of 356 repositories found widespread dead paths and symbols in `AGENTS.md`-style files. Lattice should check its own context files for references that no longer exist.

## What only one report found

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

## What the hook reports add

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

## What we built and measured

**The semantic guard** (`tools/semantic-guard`, merged in #19) feeds one rules file to a `commit-msg` git hook, an opt-in `pre-push` hook, five Claude Code adapters and a pull request report. Warnings carry their fix; blocks are reserved for governance.

**Replay over a private project's history** (132 commits, read only): 93 clean, 25 commits of work linked to no capability, 13 locked-file changes with no recorded authorization, 10 unknown trailers (`Tests:` and `Tested:`, now aliases for a new `Evidence:` trailer), 7 subjects that were not Conventional Commits. The first pass flagged 36 locked-file changes; recognizing "owner direction" in the message removed the legitimate ones.

**Live sessions** (Claude Code 2.1.332, headless, in a throwaway repository with a real project's Lattice files): the agent named the active capability and its steps from the injected brief without reading a file; a push to `main`, even with `--dry-run`, was denied with the branch-and-pull-request fix; an edit to `AGENTS.md` was stopped; an unlinked commit went through with one warning and the exact amend command; the session-end snapshot recorded branch, head, capability and uncommitted files.

**Corrections from the trials:**

- Claude Code 2.1.332 rejects the documented `Interrupt` event ("Unknown hook event"), so the snapshot runs on `SessionEnd` until it is accepted.
- `PostCompact` cannot add context; re-orientation after compaction goes through `SessionStart`, which fires with source `compact`.
- With permission prompts bypassed, an "ask" became a block the owner could not lift in conversation. The guard now lets it through with the rule in front of the agent (authorization in the conversation counts, `AGENTS.md` rule 3); denies stay denies.
- The commit warning appeared twice when both the git hook and the Claude Code adapter ran; the adapter now defers to the git hook.

## Direction

1. **Runtime adapters around one rule set.** The guard grows into `lattice hook`: one command, adapters for Claude Code (done), Codex and Antigravity, each probing what its runtime supports. Hooks correct and observe; they are not described as enforcement.
2. **Runtime observations are a fourth source for the map,** stored locally (`.git/lattice/`), typed with the fact envelope, and shown as observed, never as settled. Interrupted is a state, abandoned is an owner decision.
3. **Handoff gains a receiver step and a version check.** The incoming agent states the next action it understood before acting, and a baton binds to the revision it was written against; a stale baton is refused, not merged.
4. **Reuse before building,** each behind an interface and only after a comparison: session capture (Entire), token and tool telemetry (OpenTelemetry), operating-system limits (`sandbox-runtime`), module boundaries (architecture tests), and work-graph stores (Beads, Backlog.md, git-bug) against the federated design.
5. **Earn every mechanism.** Nothing becomes default because it sounds useful; each new mechanism is compared with Lattice running without that mechanism. Lattice itself is the given: the owner decided not to test Lattice against no Lattice.

### Adopt, trial, avoid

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

## Experiments, in order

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

## Decisions for the owner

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
