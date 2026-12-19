# Research report 06b · ChatGPT · Agent runtime hooks across Claude Code, Codex and Antigravity CLI

**Received** December 19, 2026, from ChatGPT (prompt not saved in this repo).
**Status** Research input, not a decision.

**Our spot check** (December 19, 2026, Claude Code hooks reference via Context7): the Claude Code events it relies on exist, including `SessionStart`, `PreToolUse`, `PermissionRequest`, `PostToolUseFailure`, `Stop`, `Interrupt`, `PreCompact`/`PostCompact`, `FileChanged`, `WorktreeCreate`/`WorktreeRemove`, `SubagentStart`/`SubagentStop` and `SessionEnd`. `PostCompact` has no decision control and discards `systemMessage`, so re-orientation after compaction goes through `SessionStart` (which fires on resume and compaction) rather than `PostCompact`. `WorktreeCreate` replaces the default git behaviour when hooked. Codex and Antigravity details are as reported and unverified.

---

CLI hooks could fundamentally change how Lattice works. They would allow Lattice to move beyond being a governance framework that agents are instructed to follow and become a runtime-aware governance framework that participates in the agent's execution lifecycle.

Instead of relying on Claude, Codex or Antigravity to remember when to consult Lattice, their runtimes could invoke Lattice automatically.

All three currently support native lifecycle hooks, including Antigravity CLI itself—not just Gemini CLI. I verified their official documentation on December 19, 2026. 

Claude Code Docs+2

1. Where hooks fit into Lattice
Claude Code · Codex · Antigravity CLI
Agent execution runtimes
Lattice runtime adapters
Claude


Codex


Antigravity




Lattice Core
Session orientation


Policy enforcement


Drift detection


Evidence collection


State reconciliation


Continuity management




Repository
Intent, rules, decisions, git history, project state

GitHub
PRs, issues, CI, reviews, releases


Project evolution map
Intent + observed reality + governance events

The important architectural decision I would recommend is to maintain one Lattice governance engine with three thin runtime adapters, rather than implementing Lattice independently for each agent.
2. Hook availability across the three agents
Lifecycle event	Claude Code	Codex	Antigravity CLI
Session start	SessionStart	SessionStart	SessionStart
User prompt submitted	UserPromptSubmit	UserPromptSubmit	—
Before tool execution	PreToolUse	PreToolUse	PreToolUse
After tool execution	PostToolUse	PostToolUse	PostToolUse
Tool failure	PostToolUseFailure	—	—
Permission request	PermissionRequest	PermissionRequest	—
Before model request	—	PreModelRequest	PreInvocation
After model request	—	PostModelRequest	PostInvocation
Before context compaction	PreCompact	PreCompact	—
After context compaction	PostCompact	PostCompact	—
Subagent lifecycle	Supported	Supported	—
Working directory change	CwdChanged	—	—
Watched file change	FileChanged	—	—
Worktree lifecycle	Supported	—	—
Execution stops	Stop	Stop	Stop
Session ends	SessionEnd	SessionEnd	—
Interrupt	Interrupt	Interrupt	—
Sources: Claude Code hook reference, Codex hook reference, Antigravity CLI hook reference. A dash means no equivalent dedicated native event was identified in those references, not necessarily that the behavior is impossible.

The four common hooks—SessionStart, PreToolUse, PostToolUse, and Stop—are sufficient to build a substantial vendor-independent Lattice integration.
3. Ten specific applications for Lattice
01. Automatic agent orientation
Hook: SessionStart

When an agent enters a Lattice-governed repository, Lattice could determine its current state and automatically inject a compact orientation packet.

For example:
project: MORPHO
branch: feat/catalog-filtering
active_capability: CAP-12
current_step: 3/5
outcome: searchable technique library
blockers: none
pending_owner_decisions: D-07
locked_files:
  - lattice/axioms.json
  - lattice/decisions.json
next_action: implement category filtering


The agent no longer needs to independently discover, read and reconcile every governance file before starting meaningful work.

Lattice would gather the information deterministically; the model would receive only the relevant result.
02. Governance enforcement before actions
Hook: PreToolUse

This is arguably the most valuable hook for Lattice.
Attempted agent commandgit push origin main
Blocked
Lattice policy

Direct writes to main violate owner governance. Continue on the isolated feature branch and create a pull request.
The prohibited command is not executed.
Other potential enforcement targets:
- Modifying owner-locked governance files.
- Attempting autonomous PR merges.
- Working on an unrelated capability.
- Introducing unauthorized dependencies.
- Modifying protected component contracts.
- Attempting to settle a capability without owner authority.
- Performing destructive Git operations.
Claude and Codex support returning structured blocking decisions before supported tools execute. Antigravity provides its own denial mechanism. 

Claude Code Docs+2

03. Inline course correction
Hooks: PreToolUse, PostToolUse

Rather than simply rejecting a deviation, Lattice could provide a precise correction.
LATTICE: SCOPE_DEVIATION

Attempted: Modify transport/audio-engine.ts
Active capability: CAP-12 — Catalog filtering

This component is outside the current scope.

Action: Return to CAP-12 or request an owner
decision permitting the scope expansion.


This means governance becomes an interaction during development, not merely an audit after development.

It also makes HALT_SPEC_GAP and UNSAT_CONFLICT more actionable when the underlying conflict is deterministically identifiable.
04. Passive production of the semantic layer
Hook: PostToolUse

This is particularly relevant to your project evolution map.

Lattice could automatically observe meaningful changes without asking the agent to write another status file.
Observed activity	Derived map information
New branch	Work initiated or a variant created
Commit	Implementation progress
Modified component	Affected product area
Created draft PR	Work in progress
Failed test	Potential implementation blocker
Passing test	Supporting evidence
Reverted commit	Reversal or abandoned attempt
Protected-file modification	Governance deviation
Uncommitted changes	Incomplete local work
Some of these are established facts; others are inferences. For example, a failed test is an observed fact, but whether it constitutes a project blocker requires additional context.

Lattice could record both the observation and its certainty.
05. Automatic cross-agent handoff
Hooks: Stop, SessionEnd, Interrupt

Imagine you exhaust your Claude allowance and switch to Codex using your agent rotator.
Claude Code
Session ending

Lattice handoff
- Current capability and step
- Branch and commit SHA
- Files changed
- Pending work
- Known observations
- Outstanding decisions and assumptions

Codex
Session starting · orientation restored


The handoff should contain essential working state, not an entire conversation transcript.

Because a runtime can crash without executing its final hooks, Lattice should also reconcile state at the next session start.
06. Protection against context compaction
Hooks: PreCompact, PostCompact

Claude and Codex expose context-compaction events. 

Claude Code Docs+1

Lattice could preserve critical context before compaction and restore a fresh governance packet afterward.

This is especially useful during long-running sessions when the agent may lose important details about:
- Owner decisions.
- Non-goals.
- Architectural constraints.
- Current implementation choices.
- Assumptions still awaiting confirmation.
Governance would no longer depend entirely on what survives conversational summarization.
07. Capturing abandoned and unfinished work
Hooks: Stop, Interrupt, PostToolUse

Lattice could track activity that started but never reached its intended outcome.

For example:
capability: CAP-18
variant: WebGL renderer
status: interrupted
branch: experiment/webgl-renderer
last_commit: a8f03e2
uncommitted_changes: true
last_activity: 2026-12-19


This would provide the underlying data for parked work, alternative routes and unfinished stations in your visual map.

It should not automatically classify interrupted work as abandoned. That distinction requires intent.
08. Multi-agent coordination
Hooks: SubagentStart, SubagentStop, SessionStart

Lattice could track which agent is working on which component, capability or experimental variant.

It could detect competing work assignments, overlapping file modifications and incompatible ownership claims.

Claude also exposes native worktree lifecycle hooks, creating additional opportunities for registering isolated development environments. 

Claude Code Docs

This could become particularly useful if you decide to move beyond the current single-active-capability model.
09. Token expenditure measurement
Hook: PostModelRequest in Codex

Codex's model-request hooks expose token usage when available. 

ChatGPT Learn

This creates an opportunity to measure whether Lattice actually reduces agent overhead, rather than assuming that it does.
Illustrative orientation cost
Hypothetical comparison, not measured resultsAgent reconstructs project state manually

6,000 tokens


Lattice-generated orientation packet

500 tokens


92% potential reduction
Under these hypothetical input sizes, excluding caching, tool-call overhead and subsequent turns.
I would compare real sessions with and without Lattice across orientation cost, model calls, governance deviations and handoff quality.
10. Live policy updates
Hooks: Claude FileChanged, Antigravity PreInvocation

If the owner makes a governance decision while an agent is working, Lattice could detect that its current orientation packet is outdated and supply the changed information.

Claude can watch specified files for changes. Antigravity can inject context immediately before a model invocation. These are different mechanisms that could serve a similar Lattice objective. 

Claude Code Docs+1

I would inject updates only when relevant state changes, rather than repeatedly sending the entire governance configuration.
4. How this translates into your visual map
Completed
Active
Blocked
Variant
Planned

Hooks provide the live observations. Versioned project intent supplies the planned structure. Git and GitHub supply historical and implementation evidence.
Hooks effectively give Lattice a way to observe project evolution while it happens, including activity that hasn't yet reached GitHub.

That's something GitHub alone cannot provide.
5. Recommended implementation
I would introduce a vendor-neutral runtime interface into Lattice.
lattice/
├── core/
├── runtime/
│   ├── adapter-claude
│   ├── adapter-codex
│   ├── adapter-antigravity
│   ├── event-schema.json
│   └── policy-engine
├── axioms.json
├── decisions.json
├── active-rules.json
├── map.json
├── frontier.json
└── handoff.json


Each adapter would normalize the runtime's specific event format into a shared Lattice event.
{
  "agent": "codex",
  "event": "before_tool",
  "capability": "CAP-12",
  "tool": "shell",
  "branch": "feat/catalog-filtering",
  "action": "git push origin main"
}


Lattice could respond internally with:
{
  "decision": "deny",
  "rule": "NO_DIRECT_MAIN_WRITE",
  "correction": "Push to the feature branch instead."
}


The adapter would translate this response into the appropriate runtime-specific format.
Configuration locations
Agent	Repository-local configuration
Claude Code	.claude/settings.json
Codex	.codex/hooks.json
Antigravity CLI	.agents/hooks.json
Codex additionally requires review and trust of new or modified non-managed hook definitions. Antigravity also supports global and plugin-level hook configurations. 

ChatGPT Learn+1

Lattice's init.sh could install the appropriate integrations without making the underlying project governance dependent on a particular vendor.
6. What hooks cannot reliably guarantee
There is an important distinction between governance instrumentation and a security boundary.
- Hooks cannot necessarily intercept every operation performed inside an arbitrary shell script.
- Post-execution hooks cannot prevent something that has already happened.
- Agents with unrestricted filesystem access may bypass or modify repository-local hook configurations.
- Hooks may not execute during crashes or abrupt termination.
- GitHub-side operations require separate authorization controls.
Antigravity has a particularly important limitation: its ordinary user and workspace hooks fail open if the hook crashes, times out or returns invalid output. Enterprise-required pre-tool hooks have different failure behavior. 

Google Antigravity Docs

Therefore, I would preserve native runtime permissions, sandboxing and GitHub access boundaries alongside Lattice hooks. The integration should not require additional GitHub write privileges.
7. What I would prioritize
Priority	Integration	Recommendation
1	Automatic session orientation	Adopt
2	Pre-tool governance enforcement	Adopt
3	Passive semantic event collection	Adopt
4	Automatic handoff snapshots	Adopt
5	Inline course correction	Adopt
6	Context-compaction recovery	Trial
7	Multi-agent coordination	Trial
8	Token-cost telemetry	Trial
9	Continuous context injection	Trial
10	Autonomous owner-decision resolution	Avoid
The architectural significance
I see four complementary layers emerging for Lattice:
Layer	Responsibility
Versioned files	What is intended and authorized
Git and GitHub	What has actually been built and recorded
Runtime hooks	What is happening right now
Evolution map	How all of that relates
The runtime hook layer is the missing connection between the agent's behavior and the project's semantic layer.

It could substantially reduce the need for agents to intentionally maintain Lattice while developing software. Their ordinary actions would produce much of the information Lattice needs as a by-product.

These are proposed integrations, not capabilities I have tested against your installed CLI versions. I would qualify each adapter before relying on it for enforcement.

Separately, your supplied architectural memory instruction is understood, but the persistent-memory update was unavailable in this conversation. I can't confirm a new memory write.
