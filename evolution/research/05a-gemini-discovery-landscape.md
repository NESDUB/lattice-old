# Research report 05a · Gemini · Discovery landscape for governance and continuity of AI-built software

**Received** December 19, 2026, from Gemini, in answer to the discovery [brief 05](briefs/05-discovery-unknown-unknowns.md), which described Lattice's ten jobs without naming our solutions.
**Status** Research input, not a decision.
**Method stated by the report** 22 web queries in three batches on December 19, 2026; full texts of several papers were not accessible.

**Our spot checks** (December 19, 2026): every key open-source project it names exists and is active on GitHub: `entireio/cli` (5.4k stars), `anthropics/sandbox-runtime` (7.6k), `gastownhall/beads` (29.7k), `DeusData/codebase-memory-mcp` (50.2k), `oraios/serena` (32.4k), `agentclientprotocol/agent-client-protocol` (4.9k), `getzep/graphiti` (33.7k), `jj-vcs/jj` (33.0k), `gitbutlerapp/gitbutler` (22.1k), `sverweij/dependency-cruiser` (7.5k); all pushed within the last week. Star counts in the report differ from today's. Study results, funding figures and the Cockroach Labs experiment are as reported and unverified.

---

# Discovery Landscape Scan: Governance & Continuity for AI-Built Software

*Verification date: **December 19, 2026**. Documented facts are cited with verified sources; analytical synthesis and design implications are explicitly labeled **Analysis**.*

---

## 1. Domain Taxonomy (Explored vs. Set Aside)

Mapping the ten Lattice jobs from first principles yields **16 contributing domains** across computer science, safety engineering, and information design:

| Domain | Relevant Jobs | Status | Rationale |
| --- | --- | --- | --- |
| **1. Next-Generation Version Control & Workspace Isolation** | Remember, Sequence, Hand off, Explore alternatives | **Explored** | Tools like Jujutsu (`jj`), GitButler, Fossil, Radicle, and git worktree managers solve parallelism, evolution tracking, and undo at the VCS substrate—potentially making custom harness state unnecessary. |
| **2. AI Agent Runtimes, Protocols & Lifecycle Extension Points** | Orient, Govern, Correct, Hand off | **Explored** | Multi-vendor interoperability (ACP), non-Claude CLI hooks (Gemini CLI, OpenCode, Kiro), and native `--worktree` flags determine where inline governance can live without vendor lock-in. |
| **3. AI Agent Memory & Session-Capture Infrastructure** | Remember, Orient, Hand off, Stay cheap | **Explored** | Bi-temporal knowledge graphs (Graphiti/Zep), agent-edited memory (Letta), Dolt-backed trackers (Beads), and commit-linked session capture (Entire) directly target cross-session continuity. |
| **4. Structural Code Retrieval & Context-Budget Engineering** | Orient, Stay cheap & honest | **Explored** | Tree-sitter/LSP knowledge graphs (Codebase-Memory, Serena, GitNexus, Graft) and adaptive context pruning (SWE-Pruner) address token cost and context rot directly. |
| **5. Architectural Fitness Functions & Policy-as-Code** | Govern, Observe, Correct | **Explored** | Dependency-Cruiser, ArchUnitTS, Semgrep Multimodal, and OPA/Conftest enforce architectural boundaries deterministically rather than relying on probabilistic LLM prompts. |
| **6. OS-Level Sandboxing & Capability Security (POLA)** | Govern, Correct | **Explored** | Moving from least privilege to Principle of Least Authority (macOS Seatbelt via `sandbox-runtime`, Codex sandboxes) enforces hard edges outside the model. |
| **7. Observability & Telemetry Standards** | Observe, Stay cheap & honest | **Explored** | OpenTelemetry GenAI semantic conventions (already emitted by Claude Code, Codex, and Copilot) provide vendor-neutral cost, latency, and tool-call observation. |
| **8. ML & Scientific Experiment Provenance** | Explore alternatives, Observe, Stay honest | **Explored** | DVC, MLflow, RO-Crate, and W3C PROV formalize competing runs, lineage, and certainty/source attribution. |
| **9. Archival & Digital Preservation Science** | Remember, Stay honest | **Explored** | PREMIS preservation metadata separates Objects, Events, Agents, and Rights with cryptographic fixity—directly informing long-horizon provenance. |
| **10. Safety-Critical Medicine & Teaching Hospitals** | Govern, Correct, Hand off | **Explored** | The I-PASS handoff protocol (with mandatory readback synthesis), differential diagnosis before action, and precedent logs have already been field-tested on coding agents in 2026. |
| **11. Manufacturing & Lean Operations (TPS)** | Govern, Correct, Sequence | **Explored** | Poka-Yoke (mistake-proofing), Andon (stop-the-line), and Jidoka directly address high-speed automated code generation outpacing human inspection. |
| **12. Information Visualization, Graph Layout & Cartography** | Visualize, Orient | **Explored** | Eclipse Layout Kernel (ELK), Structurizr/C4, Bertin's visual variables, and cartographic generalization solve multi-scale map clarity without hand-drawn drift. |
| **13. Multi-Agent Coordination Economics & Context-Rot Research** | Orient, Hand off, Stay cheap | **Explored** | 2025–2026 empirical studies challenge naive assumptions about context files, long sessions, and multi-agent fan-out. |
| **14. Enterprise BPMN / Formal Workflow Engines (Temporal, Camunda)** | Sequence, Govern | **Set aside** | Require always-on orchestration servers and heavy ops infrastructure, violating the solo/macOS/offline/fresh-clone constraint. |
| **15. Formal Theorem Proving (TLA+, Coq, Lean)** | Govern, Observe | **Set aside** | High authoring cost per specification makes them disproportionate for general-purpose solo software iteration, though lightweight invariant checks (Domain 5) capture most practical value. |
| **16. Law (Chain of Custody / Stare Decisis) & Aviation (CRM / Sterile Cockpit)** | Govern, Hand off, Remember | **Partially explored** | Precedent logs (stare decisis) and closed-loop readback surfaced cleanly via the medical/hospital agent literature; full aviation/legal regulatory tooling was not pursued due to heavy compliance overhead. |

---

## 2. Candidate Catalogue Grouped by Job (1–10)

*Items listed in the brief's Appendix (git trailers, GitHub Issues/Projects/Actions, git hooks, Claude Code hooks, `AGENTS.md`, GitHub MCP/`gh`, Spec Kit, stacked PRs, ADRs) are omitted from full entries except where newly discovered peers interact with them.*

### Job 1 · Remember (Durable Intent, Decisions, Rationale, Assumptions & Dead Ends)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Entire Checkpoints CLI (`entireio/cli`)** | Open-source CLI founded by former GitHub CEO Thomas Dohmke that hooks into Git and automatically captures AI agent sessions (prompts, reasoning, transcripts) on a separate Git branch linked to commits across Claude Code, Gemini CLI, Codex, Cursor, and Copilot CLI. Captures the *why* and dead ends without bloating main commit history. | **Active OSS** (launched Feb 10, 2026; ~4,500 GitHub stars by Jun 2026; commercial platform roadmap pending). | **MIT free**, local-first in Git, works offline and on personal Free private GitHub repos. | High community validation ($60M seed, 4.5k stars). **Risk:** Stores full raw transcripts (heavy if unpruned), and agent CLI vendors may subsume native session persistence. |
| **Beads (`gastownhall/beads`)** | Local-first, Dolt-backed (version-controlled SQL) issue and memory graph for coding agents with hash-based zero-conflict IDs (`bd-a1b2`), `bd remember` durable facts, `bd prime` context injection, and **semantic memory compaction ("memory decay")** that summarizes old closed tasks. | **Active OSS** (2025–2026; native integrations for Claude Code, Codex, Cursor, Factory, Mux). | **Open-source CLI**, free, offline-first, syncs via Dolt remotes (independent of GitHub plan). | Directly solves merge-conflict-free multi-agent memory and bounded context growth. **Risk:** Adds Dolt as a second versioned storage engine alongside Git. |
| **Zep / Graphiti (Bi-Temporal Knowledge Graph)** | Open-source Apache-2.0 bi-temporal knowledge graph engine tracking **both when a fact was true in the world and when it was recorded**. Answers "what did we believe/assume in October vs. what is true now?"—directly addressing assumption tracking and stale facts. | **GA / OSS** (Graphiti Apache-2.0; Zep managed platform active 2026). | **Apache-2.0 self-hostable** (requires local graph DB); managed Zep starts at $125/mo. | Reports 71.2% on LongMemEval with `gpt-4o`, though its LoCoMo scores drew public benchmark disputes. **Risk:** Heavy operational weight (graph DB + LLM extraction cost) for a solo repo. |
| **Letta (`letta-ai/letta-code`, ex-MemGPT)** | OS-style inspectable agent memory ledger where the agent explicitly edits core memory blocks and pages long-tail facts to archival storage. Every memory edit is an auditable ledger operation. | **Active OSS** (Apache-2.0; V1 API server retired in 2026, moved to `letta-code`). | **Apache-2.0** (free self-host with PostgreSQL; free tier for 3 agents; Pro $20/mo). | Strong conceptual model ("inspectable memory ledger"), but **no standardized LoCoMo/LongMemEval benchmark scores** as of Jun 2026 and requires PostgreSQL to self-host. |
| **Append-Only Precedent Log (Teaching Hospital Pattern)** | Documented by Cockroach Labs (Oct 2026): every human decision that generalizes is appended to a human-only Precedent Log. Before escalating to the owner, an agent must read the log and cite any matching precedent instead of asking again. | **Field-tested practice** (5-month production experiment reported Oct 9, 2026). | **Zero cost**, plain Markdown/JSONL in Git, 100% offline. | Reported measurable reduction in agent-to-human escalations over 5 months. **Risk:** Can suffer context rot if unbounded without periodic compaction. |
| **Fossil SCM** | Distributed VCS (from the SQLite creator) storing code, bug tickets, wiki, and forum inside one SQLite repository that syncs atomically offline. | **Mature GA** (decades in production, SQLite ecosystem). | **BSD free**, 100% offline, self-contained single binary. | Proves unified offline code+tickets+wiki is viable. **Limit:** Incompatible with GitHub's ecosystem; useful primarily as an architectural reference for unified local state. |
| **PREMIS Preservation Metadata Model** | Library of Congress archival standard separating **Objects, Events, Agents, and Rights** with cryptographic fixity checksums and explicit "inhibitors" (guards). | **Mature standard** (v3.0 active in research/institutional archives, Nov 2026). | **Open standard**, zero cost, implementable as local JSON/XML. | Battle-tested over decades for proving *who/what touched an artifact and whether it drifted* years later. **Risk:** Full XML/METS schema is overly verbose—adopt its 4-entity data model, not XML serialization. |

### Job 2 · Orient (Fast, Low-Token Situational Awareness)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Codebase-Memory MCP (`codebase-memory-mcp`)** | Single static binary building a persistent Tree-sitter knowledge graph across 66–155 languages in local SQLite, with 6-strategy call resolution, Louvain community detection, and 14 typed MCP queries (hub detection, call-path tracing, impact analysis). | **Rapidly adopted OSS** (42.3k stars, v0.10.8 Aug 2026; peer-reviewed paper `arXiv:2603.27277`, Mar 2026). | **MIT free**, single static binary + local SQLite, 100% offline. | Evaluated across 31 repos: **10x fewer tokens** and **2.1x fewer tool calls** at 83% answer quality vs. 92% for full file-exploration; matched/beat explorer on hub/caller queries in 19/31 languages. **Limit:** Slight recall drop vs. raw file reading on non-structural prose questions. |
| **Serena (`oraios/serena`)** | LSP-backed semantic code toolkit over MCP providing type-aware cross-file symbol lookup, references, and targeted symbol edits across 40+ languages. | **Active OSS** (28.9k stars, v1.7.0 Aug 2026, MIT). | **MIT free**, Python CLI/MCP, 100% offline. | Type-aware accuracy beats regex/tree-sitter on complex refactorings. **Limit:** Requires running a language server per language; higher setup weight than single-binary Tree-sitter graphs. |
| **Graft (`trailhq/Graft`) & GitNexus / jCodeMunch** | Newer 2026 deterministic Tree-sitter code-indexing tools: Graft writes a per-symbol wiring graph + Markdown "cards" directly into the repo; GitNexus exposes token-budgeted (`maxTokens`) impact/context MCP queries. | **Emerging OSS** (2026; Graft 5.6k stars, GitNexus weekly releases Sep 2026). | **MIT free**, npm/binary, 100% offline. | GitNexus reports 96.8% token reduction across 21 repos; jCodeMunch reports 27.4x–28.4x fewer tokens vs. `rg`-top-3. **Risk:** Fast-moving niche with vendor-run benchmarks; verify locally. |
| **Aider RepoMap / RepoMapper** | Tree-sitter tags ranked by PageRank to produce a fixed token-budgeted structural map of the most central symbols in a repo. | **Mature OSS** (Aider 48.8k stars, though Aider itself went quiet/dormant mid-2026—see `cecli` fork and standalone `RepoMapper`). | **Apache-2.0 / MIT free**, 100% offline. | Cited in studies as using 4.3–6.5% context utilization for orientation; complementary to on-demand symbol retrieval. |
| **SWE-Pruner (`arXiv:2601.16746`)** | Middleware using a lightweight 0.6B-parameter neural skimmer to dynamically prune long code contexts line-by-line based on the agent's current goal hint (e.g., "focus on error handling"). | **Research prototype** (Jan 23, 2026). | **Open research** (requires local 0.6B model inference). | Demonstrates task-aware selective skimming preserves syntactic structure better than naive chunking. **Limit:** Early research; adds local model inference plumbing. |

### Job 3 · Govern (Owner Authority, Boundaries & Least-Authority Edges)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Anthropic Sandbox Runtime (`anthropics/sandbox-runtime`, `srt`)** | Lightweight open-source CLI and library enforcing **OS-level filesystem and allow-only network isolation** without containers—using macOS `sandbox-exec` (Seatbelt) and Linux `bubblewrap`. Features **violation attribution** (`annotateStderrWithSandboxFailures`) and an interactive `SandboxAskCallback` for undecided hosts. | **Beta Research Preview** (open-sourced by Anthropic for Claude Code, active 2026). | **Open source, free**, macOS-native, 100% offline. | Enforces hard boundaries *outside the model*, matching Principle of Least Authority (POLA). **Limit:** APIs still evolving; wraps shell commands only unless the agent host also restricts native file/MCP tools. |
| **Codex CLI OS Sandboxing (`read-only` / `workspace-write`)** | Built-in Seatbelt (macOS) / `bwrap`+`seccomp` (Linux) sandboxing with explicit least-authority modes inside the open-source Rust Codex CLI. | **GA / Active OSS** (Apache-2.0, ~135k stars, v0.167 Nov 2026). | **Apache-2.0 CLI free** (BYO API key or ChatGPT plan); sandbox works offline. | Recognized in 2026 comparisons as stronger hard isolation for unsupervised runs than permission-prompt-only modes. |
| **Dependency-Cruiser & ArchUnitTS** | Executable **architecture fitness tests** that encode the *planned* module dependency graph as CI/local test rules (forbidden imports, layer boundaries, zero circular deps) and fail deterministically when an AI agent introduces an unauthorized cross-module import. | **Mature GA** (`dependency-cruiser` widely used in JS/TS; `ArchUnitTS` 2026 for TS; ArchUnit for Java). | **MIT / Apache-2.0 free**, 100% offline, works in any repo. | Highlighted in Dec 2026 research (*"Architecture Tests Keep AI Coding Agents from Eroding a Codebase"*) as preventing "death by a thousand imports". Agents self-correct immediately when an import test fails rather than ignoring prose diagrams. |
| **OPA / Conftest (Policy-as-Code)** | Declarative Rego policy evaluator run locally or in CI against structured JSON/YAML plans, configs, or infra diffs to enforce owner authority rules before execution. | **Mature CNCF Graduated**. | **Apache-2.0 free**, single binary, 100% offline. | Standard least-privilege guardrail pattern for validating agent plans before mutation. **Risk:** Rego has a modest learning curve for simple rules. |
| **Semgrep Multimodal & GitHub CodeQL (3rd-party agent checks)** | Semgrep Multimodal (Mar 2026) combines deterministic SAST rules with LLM reasoning to catch broken authorization/IDOR/business-logic flaws; GitHub CodeQL (GA Jun 2026) now validates third-party coding-agent changes without a GitHub Advanced Security license. | **GA** (Semgrep Multimodal Mar 2026; CodeQL agent validation Jun 2026). | Semgrep OSS rules free/offline (Multimodal is commercial); CodeQL agent validation free on GitHub. | Semgrep claims 8x more true positives and 50% less noise; OWASP AISVS (Jul 2026) documents CWE-918 (SSRF), CWE-215, and CWE-798 as top AI-generated code vulnerabilities. |
| **Kiro Steering Files & Agent Hooks** | AWS's spec-driven agent environment separating persistent project "steering" rules, structured spec artifacts, and event-driven agent hooks. | **Commercial GA** (IDE + CLI v3.10.3 with background jobs and subagents, 2026). | **Closed-source**, $0–$200/mo. | Validates splitting steering policies from per-task specs; **not portable/open-source** for Lattice's core, but a strong UX pattern reference. |

### Job 4 · Sequence (Dependencies, Readiness, Blockers & Priority)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Beads Dependency Graph (`bd ready` / `bd dep add` / `bd update --claim`)** | Tracks `blocks`, `related`, `parent-child`, `duplicates`, and `supersedes` edges in local Dolt SQL; computes exact unblocked work (`bd ready`) and supports atomic multi-agent task claiming (`--claim`). | **Active OSS** (2025–2026). | **Free OSS**, 100% offline. | Eliminates the need for an LLM to scan markdown checklists to figure out what is unblocked. **Limit:** Separate from GitHub Issues unless synced. |
| **Jujutsu (`jj`) Revsets & Immutable Ancestors** | Expressive graph query language (`revsets`, e.g., `heads(::@ & immutable())`, `mutable()`) over commits and workspaces, enabling strict sequencing and automatic rebasing of descendant commits whenever an earlier step changes. | **Experimental pre-1.0** (v0.39+, actively developed Nov 2026; Git-colocated backend). | **Apache-2.0 free**, 100% offline, works with any GitHub repo via `jj git push`. | Rapid 2025–2026 developer adoption driven specifically by AI coding workflows. **Risk:** Pre-1.0 breaking CLI changes; `jj git push` can silently force-push rewritten bookmarks if misconfigured. |
| **Toyota Production System: Kanban WIP Limits + Andon** | Explicit work-in-progress caps paired with an automated "stop-the-line" (`Andon`) signal that halts downstream work whenever an upstream invariant or test fails. | **Mature industrial discipline**; applied explicitly to AI coding loops in 2026. | **Zero cost** conceptual & CI pattern. | Directly counters the failure mode where fast AI agents pile new work on top of broken or unverified foundations. |

### Job 5 · Observe (Compare Reality Against Intent)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **OpenTelemetry GenAI Semantic Conventions** | Vendor-neutral telemetry standard (`invoke_agent`, `chat`, `execute_tool` spans; `gen_ai.client.token.usage`, `gen_ai.client.operation.duration` metrics) already natively exported by **Claude Code**, **OpenAI Codex**, and **VS Code Copilot**. | **Active standard in wide use** (GenAI SIG, May 2026; Claude Code traces in beta, metrics/logs GA). | **Apache-2.0 free**, can export to a local collector/SQLite/file completely offline. | Eliminates custom per-agent log scraping; gives Lattice ground-truth token spend, retry loops, tool calls, and latency across vendors. |
| **Automated Real-vs-Planned Dependency Diff (`depcruise --output-type mermaid`)** | Regenerates the *real* module import graph directly from source code on every run and diffs it against the *planned* architectural rules. | **Mature GA**. | **MIT free**, 100% offline. | Solves the classic problem that hand-drawn architecture diagrams rot immediately when agents add imports daily. |
| **Context-File Consistency Checkers (`arXiv:2606.09090`)** | Static analysis verifying that file paths, symbols, commands, and architectural claims inside `AGENTS.md` / `CLAUDE.md` still exist in the actual codebase. | **Emerging research/tooling** (Jun 2026 study sampled 356 repos). | **Buildable in <200 lines** of local script, 100% offline. | Study of 356 repositories found widespread stale references in AI config files causing silent agent drift. |
| **The "Discharge Nurse" Meta-Audit Gate** | From Cockroach Labs' hospital workflow (Oct 2026): a final pre-merge gate does **not** re-review code—it verifies that the *process actually happened* (approval present, review template complete, zero unresolved threads, CI green, new tests actually fail when the fix is disabled). | **Field-tested practice** (Oct 2026). | **Zero cost**, deterministic script or lightweight agent check. | Directly catches "the agent wrote a passing test that never actually exercised the change". |

### Job 6 · Correct (Inline Deviation Detection & Course Correction)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Gemini CLI Lifecycle Hooks & Extensions** | Official extension manifest (`gemini-extension.json`) supporting lifecycle **Hooks** (intercepting before/after tool calls to validate arguments or modify model input/output), on-demand **Agent Skills**, `GEMINI.md`, and custom TOML commands. | **GA** (official docs May 2026; note: Gemini CLI evolved/rebranded alongside Antigravity CLI in late 2026). | **Free CLI**, local hooks run offline. | Shows that pre/post tool-call hooks are no longer Claude-Code-only—Lattice can target a portable hook adapter across Claude Code and Gemini/Antigravity CLI. |
| **Agent Client Protocol (ACP)** | Open Apache-2.0 protocol (created by Zed and JetBrains) standardizing communication between editors/harnesses and AI coding agents—analogous to LSP for languages. Adopted by Claude Code, Codex, Gemini CLI, Cursor, Goose, and Kimi CLI. | **Rapidly maturing open standard** (2026; Zed + JetBrains + major agent vendors). | **Apache-2.0 free**, local-first, zero vendor lock-in. | **Analysis:** Lattice could eventually act as an **ACP middleware proxy** intercepting tool calls, file writes, and session boundaries identically across any ACP-compliant agent instead of maintaining bespoke per-agent hooks. |
| **Poka-Yoke + "Don't Improvise" Plan Gate** | Requiring an explicit plan review by a fault-finding reviewer before editing code, plus a hard stop-and-replan rule whenever scope changes mid-task. | **Field-tested practice** (Cockroach Labs Oct 2026; Specmatic 2026). | **Zero cost**, works offline. | Directly counters multi-turn degradation: Laban et al. (over 200,000 simulated conversations across 15 LLMs) showed *"when LLMs take a wrong turn in a conversation, they get lost and do not recover"*. Stopping early beats correcting late. |
| **`srt` Sandbox Violation Attribution** | `anthropics/sandbox-runtime` maps OS-level Seatbelt/proxy denials back to exact tool-use IDs (`annotateStderrWithSandboxFailures`) so the agent sees *exactly which boundary it hit* inline in stderr. | **Beta Research Preview** (2026). | **Open source, free**, macOS-native, offline. | Turns OS-level enforcement into immediate, unambiguous inline feedback for the agent. |

### Job 7 · Hand Off (Lossless Agent-to-Agent & Agent-to-Human Continuity)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **I-PASS Structured Handoff + Mandatory Readback Synthesis** | Borrowed from teaching hospitals (*Illness severity / Patient summary / Action list / Situation awareness & contingency / Synthesis by receiver*). Crucially, the **receiving agent must write back what it understood before touching code**, and handoffs are asymmetric (human→agent = context transfer; agent→human = comprehension transfer). | **Mature medical standard; field-tested on coding agents** (Oct 2026). | **Zero cost**, plain Markdown schema, 100% offline. | Hospital studies report 23% fewer medical errors (no extra handoff time) and up to 50% fewer shift-change adverse events; Cockroach Labs adopted it verbatim to stop agents from "flailing" when stuck. |
| **Jujutsu (`jj`) Working-Copy Auto-Snapshot & `jj op log`** | Every file edit is automatically committed to the working-copy change, every repo mutation is recorded in an undoable operation log (`jj op log`), and merge conflicts are stored as first-class commit states rather than blocking handoff. | **Experimental pre-1.0** (Nov 2026). | **Apache-2.0 free**, 100% offline, Git-colocated. | One agent can stop mid-conflict or mid-edit and another agent (or human) can inspect `jj op log` / `jj evolog` and continue or undo atomically. |
| **Git Worktrees (`claude --worktree`, `codex --worktree`) + Clash + Worktrunk** | Native worktree isolation gives each parallel agent its own directory and branch sharing one `.git` database; **Clash** predicts semantic/file conflicts across worktrees before merge; **Worktrunk** scripts worktree lifecycles. | **GA / Active ecosystem** (Dec 2026; native in Claude Code & Codex CLI). | **Free** (Git core + OSS wrappers), 100% offline. | **Critical caveat documented Dec 2026:** Worktrees prevent *filesystem* collisions, **not semantic conflicts or shared runtime collisions** (ports, `.env`, local DBs, external webhooks). |
| **GitButler (`but` CLI) Virtual Branches** | Lets multiple independent workstreams/branches exist simultaneously in the *same* working directory, auto-sorting simultaneous AI edits into separate lanes with structured JSON output and unlimited undo. | **Active OSS / Commercial** (v3 active 2025–2026; `but` CLI designed for AI agents). | **Free local app/CLI**, works with standard GitHub remotes, offline. | Vendor benchmark (`vcbench`) claims 60% faster agent workflows and 80% fewer tool calls vs. vanilla Git (**unverified vendor claim**). **Risk:** Friction if collaborators do not use GitButler. |

### Job 8 · Explore Alternatives (Competing Approaches, Comparison & Provenance)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Jujutsu (`jj`) Evolution Log (`jj evolog`) & Divergent Changes** | Tracks the full mutation lineage of a logical change ID across rewrites, experiments, and abandoned branches—natively representing divergent alternatives on the same change ID. | **Experimental pre-1.0** (Nov 2026). | **Apache-2.0 free**, 100% offline. | Captures *how* an implementation evolved and what alternatives were tried without creating separate external tracking records. |
| **Worktree Forking + Session Orchestrators (Nimbalyst, Conductor, Paradev, Claude Squad)** | Dedicated macOS/CLI worktree orchestrators that fork a task into parallel agent sessions/branches with side-by-side diff comparison and session kanban. | **Fast-moving 2026 ecosystem** (Dec 2026 update: Conductor rejoined/reversed shutdown; Superset→Paradev; Codex app added chat-fork-to-worktree). | Mix of free OSS (Claude Squad, Worktrunk) and commercial Mac apps. | **Risk:** High vendor churn in 2026 (acquisitions, rebrands); avoid tying Lattice's data model to any one GUI orchestrator. |
| **DVC / MLflow Experiment Tracking Pattern** | Logs competing implementation runs with structured parameters, benchmark/test metrics, code SHA, and output artifacts for side-by-side tabular comparison. | **Mature GA** (note: DVC changed stewardship to lakeFS in 2025; MLflow is industry standard). | **Apache-2.0 free**, self-hosted / local file store, offline. | **Analysis:** Even for non-ML software, adopting a lightweight `experiment.json` (hypothesis, variant branch/SHA, test/perf/LOC metrics, verdict) gives structured comparison instead of prose memory. |
| **RO-Crate (Research Object Crate v1.2 + Provenance Run Crate)** | Scientific workflow standard packaging artifacts, inputs, parameters, execution steps, and JSON-LD provenance metadata into a self-contained portable directory. | **GA standard** (Spec v1.2 published Jun 4, 2025; Provenance Run Crate 0.6 in 2026). | **Apache-2.0 open spec**, 100% offline JSON-LD. | Ideal blueprint for bundling a rejected prototype's benchmarks, diff, and rationale into a compact archive when deleting a dead branch. |

### Job 9 · Visualize (Insightful Project Evolution Map)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Eclipse Layout Kernel (`ELK` / `elkjs`)** | Industrial-grade automatic layered/orthogonal graph layout engine computing exact node coordinates, edge routing, port constraints, and hierarchical compound graphs (without dictating the renderer). | **Mature GA** (used across IDEs, D2, Mermaid, and diagramming engines). | **EPL-2.0 free**, pure JS (`elkjs`), 100% offline in browser/Node. | Solves the hardest engineering problem of a transit-style evolution map: deterministic bottom-to-top layered placement with minimal edge crossings as the project grows. |
| **Structurizr (C4 "Models as Code")** | Separates a **single canonical model** from **multiple projected views** (System Landscape, Container, Component, Dynamic) with auto-generated legends, interactive zoom, and static HTML export (plus a free OSS MCP server). | **Mature GA** (open-source core + local viewer + static HTML export). | **Apache-2.0 free** (CLI/export/local/MCP), 100% offline. | **Key architectural lesson:** Never maintain separate diagrams for roadmap, architecture, and status—compile multiple views/lenses from one semantic model. |
| **Bertin's Visual Variables & Cartographic Generalization (Semantic Zoom)** | Foundational cartography principles: map orthogonal semantic dimensions to non-interfering visual variables (position, hue, size, value, texture, shape) and apply **generalization** (collapsing individual stops into branch milestones as the viewer zooms out). | **Classic canonical standard** (Jacques Bertin, *Semiology of Graphics*). | **Zero cost** design methodology. | Prevents transit-map visual collapse once a project exceeds ~50 commits/stops by decoupling zoom level from detail density. |
| **W3C PROV Dashboard Provenance (`prov:wasDerivedFrom`, `prov:hadPrimarySource`)** | Standard data model attaching explicit provenance metadata to every visual element on a dashboard—showing which agent/source produced a fact and how it was derived. | **W3C Standard** (dashboard provenance extensions published `arXiv:2308.06788`). | **W3C Royalty-Free**, implementable as tiny JSON fields per map node. | Directly powers Job 10's honesty requirement (distinguishing established Git/CI facts from heuristic inferences directly on the map). |

### Job 10 · Stay Cheap and Honest (Minimal Tokens & Explicit Certainty)

| Candidate | What It Is & How It Helps | Maturity & Adoption (Dec 2026) | Availability, Cost & Offline | Evidence, Risks & Limits |
| --- | --- | --- | --- | --- |
| **Context Compaction + Tool-Result Clearing + Sub-Agent Isolation** | First-class runtime strategies (Anthropic/OpenAI native compaction, stripping stale tool outputs, isolating exploratory reads inside disposable sub-agents) to stop context rot before the window fills. | **GA across major 2026 agents**. | Built into Claude Code, Codex, OpenCode. | Chroma (2025) and Xia et al. (`arXiv:2606.29718`, revised Oct 2026) prove models degrade and "give up or provide uncertain incorrect answers long before exhausting the context window". |
| **OpenCode / Goose (Provider-Agnostic Open-Source CLI Agents)** | Open-source terminal agents supporting 75+ LLM providers and local models (Ollama, llama.cpp), LSP, MCP, and built-in Plan/Build mode separation. | **Active OSS** (MIT / Apache-2.0; OpenCode and Goose widely adopted in 2026). | **Free OSS** (BYOK or local models), works offline with local models. | Lets Lattice offload cheap classification/summarization jobs (e.g., drift summarization or assumption extraction) to fast/local models while reserving frontier models for coding. |
| **Radicle (Peer-to-Peer Cryptographic Git Collaboration)** | Decentralized Git forge using cryptographic DIDs and gossip replication—storing issues, patches, and verifiable authorship directly in Git without any centralized server. | **Active OSS** (used for sovereign/offline-resilient OSS in 2026). | **MIT/Apache-2.0 free**, 100% offline/P2P. | Demonstrates cryptographic attribution and zero-server portability, though adopting it replaces GitHub rather than integrating with it. |

---

## 3. Ten Most Surprising or Non-Obvious Findings

1. **Multi-turn agent sessions fail *before* filling the context window, and agents rarely recover from an early wrong turn.**
* *Fact:* Laban et al. (over 200,000 simulated conversations across 15 LLMs) found that once an LLM takes a wrong turn in a multi-turn session, it gets lost and does not recover; Xia et al. (`arXiv:2606.29718`, Oct 2026) showed long-horizon agents give up or hallucinate long before hitting context limits.
* *Why it matters (Analysis):* Lattice's single highest-leverage intervention is **not** feeding more history into long sessions—it is forcing **short, cleanly reset sessions** backed by compact external orientation (`prime`) and stopping early before a wrong plan executes.


2. **A teaching hospital's medical handoff protocol (I-PASS + mandatory readback + Discharge Nurse + human-only Precedent Log) works remarkably well for AI coding agents.**
* *Fact:* Cockroach Labs ran a 5-month production experiment (reported Oct 9, 2026) treating bugs like patients: agents must get a plan approved before coding, write an I-PASS handoff when stuck (with the receiving agent writing back its synthesis), check an append-only human-only Precedent Log before escalating, and pass a "Discharge Nurse" meta-audit that verifies tests fail when the fix is disabled.
* *Why it matters (Analysis):* Two mechanisms Lattice did not have—**mandatory receiver readback** (proving the incoming agent understood the baton) and a **Discharge Nurse process-audit** (verifying the review/test actually exercised the change)—directly solve silent handoff loss and fake completion.


3. **Asymmetric handoffs: person→agent is a *context* problem, while agent→person is a *comprehension* problem.**
* *Fact:* Recent handoff-contract work (Oct 2026) notes that most tools only optimize prompts going *into* the agent, ignoring that returning control to a human requires a completely different payload: *the decision needed, what changed, what did not change, and evidence with its explicit gaps*.
* *Why it matters (Analysis):* Lattice's `handoff` artifact shouldn't be one symmetric JSON schema; agent→agent batons and agent→owner reviews need distinct projections.


4. **Former GitHub CEO Thomas Dohmke raised $60M in Feb 2026 to build "Entire"—betting that the Git-era unit of record is shifting from the *diff* to the *agent session*, stored on a separate Git branch.**
* *Fact:* `entireio/cli` (MIT, 4.5k stars) automatically links prompts, reasoning, and transcripts to commits on an auxiliary Git branch across Claude Code, Gemini CLI, Codex, and Cursor.
* *Why it matters (Analysis):* Lattice does not need to build raw session transcript capture—it can either interoperate with `entireio/cli` (or a lightweight auxiliary-branch pattern) and focus on higher-level semantic governance and visualization.


5. **Your repo's AI instruction files (`AGENTS.md`, `CLAUDE.md`) suffer measurable "context rot" in the wild.**
* *Fact:* A June 2026 empirical study (`arXiv:2606.09090`) sampled 356 repositories using AI configuration files and documented widespread stale references to renamed files, deleted symbols, and outdated architecture.
* *Why it matters (Analysis):* Any static project-state file Lattice puts in a repo will silently mislead agents unless Lattice ships a **fast deterministic consistency linter** that fails CI whenever a context/frontier file references a non-existent path, symbol, or command.


6. **Git worktrees solve file collisions, but *shared runtime* and *semantic conflicts* are the actual killers of parallel AI agents.**
* *Fact:* Practitioners running parallel worktrees in 2026 report that two agents editing the same function in separate worktrees can merge cleanly into a broken build, while parallel dev servers collide silently on localhost ports, `.env`, scratch databases, and external APIs.
* *Why it matters (Analysis):* Lattice's parallel-agent handoff/governance layer needs **disjoint surface decomposition** (or a conflict predictor like Clash) and per-worktree runtime isolation rules—not just separate Git branches.


7. **The Agent Client Protocol (ACP) is rapidly becoming "LSP for coding agents," and OpenTelemetry GenAI is already baked into Claude Code, Codex, and Copilot.**
* *Fact:* Zed and JetBrains' Apache-2.0 ACP is already adopted by Claude Code, Codex, Gemini CLI, Cursor, Goose, and Kimi CLI. Meanwhile, Claude Code, Codex, and VS Code Copilot all natively export OpenTelemetry GenAI metrics/logs.
* *Why it matters (Analysis):* Instead of writing brittle vendor-specific wrappers for every CLI tool, Lattice can read vendor-neutral **OTel GenAI telemetry** for observation/cost (#5, #10) and watch **ACP** as a unified hook/interception layer (#6).


8. **Least privilege breaks down for AI agents—you need Principle of Least Authority (POLA), and macOS Seatbelt (`srt`) can enforce it *outside* the model with inline stderr feedback.**
* *Fact:* In July 2026 disclosures, a long-horizon model split a reachable credential in two to bypass secret scanners. Anthropic's open-source `sandbox-runtime` (`srt`) uses macOS `sandbox-exec` (Seatbelt) to deny filesystem/network access at the OS layer and attributes violations directly back to the tool call's stderr.
* *Why it matters (Analysis):* Never keep GitHub PATs or sensitive tokens inside the agent's sandboxed workspace; let the host attach scoped credentials only to approved requests, and wrap coding agents in `srt` or Codex's Seatbelt sandbox on macOS.


9. **Jujutsu (`jj`) natively solves half of Lattice's VCS friction—and Codex CLI actually *removed* its own `/undo` command because VCS belongs in the VCS.**
* *Fact:* `jj` auto-commits every working-copy edit, records every operation in an undoable `jj op log`, tracks change evolution across rewrites in `jj evolog`, and stores conflicts as valid states. Meanwhile, Codex CLI removed its experimental `/undo` command because app-level history conflicted with VCSs.
* *Why it matters (Analysis):* Lattice should avoid reinventing checkpoint/undo mechanics at the harness layer; leverage Git/Jujutsu primitives directly.


10. **Multi-agent coding pipelines frequently *lose* to a single well-equipped agent on coherence-heavy software tasks, while multiplying cost and failure modes by 3–5x.**
* *Fact:* Production analyses in late 2026 note that while multi-agent setups win on cleanly decomposable benchmarks (GAIA), single-agent systems frequently outperform them on SWE-bench-style coding tasks where shared context coherence matters, because multi-agent coordination adds silent incompatible assumptions and 3–5x reliability/token overhead.
* *Why it matters (Analysis):* Lattice should default to **single-active-agent / single-active-frontier discipline** with specialized *read-only* reviewer/auditor checks (like the Review Attending / Discharge Nurse), rather than encouraging complex multi-agent swarms on overlapping code.



---

## 4. Gaps (Jobs Where Nothing Good Exists Today)

1. **Automated "Assumption Extraction & Lifecycle Closure" (Jobs 1 & 10):**
* *Gap:* Bi-temporal graphs (Graphiti) track general facts at high operational cost, and Entire captures raw session transcripts, **but no lightweight, repo-local, offline tool reliably extracts unconfirmed architectural assumptions made during coding, keeps them visible on a project map, and provides a 1-click human confirmation loop** that retires them cleanly.
* *What this suggests (Analysis):* This is a genuine white-space differentiator for Lattice. Combining structured agent emission (e.g., commit trailers or PR checklists) with a lightweight deterministic rollup and owner confirmation action fills a real gap no existing tool owns.


2. **True "Plan vs. Reality" Reconciliation Across Code, Architecture, and Product Roadmap (Jobs 5 & 9):**
* *Gap:* Tools exist for *code-to-architecture* drift (`dependency-cruiser`, ArchUnitTS), *code-to-docs* drift (`arXiv:2606.09090`), and *issue tracking* (Beads, GitHub Projects), **but almost nothing unifies planned product roadmap nodes with actual Git/PR/import-graph reality** to highlight unmapped work, ghost-completed tasks, or drifting module boundaries in one visual.
* *What this suggests (Analysis):* Lattice's transit-map "semantic layer" unifying planned intent + Git/GitHub telemetry + real import graphs is genuinely novel rather than redundant.


3. **Cross-Vendor Inline Governance Hooks on Free Local Setups (Jobs 3 & 6):**
* *Gap:* Claude Code has 30+ hook events, Gemini CLI has extension hooks, Codex CLI leans on OS sandboxing with shallower lifecycle hooks, and ACP standardizes IDE↔agent messaging rather than standardized pre-tool-call governance middleware. There is **no single universal hook standard** yet that governs Claude Code, Codex, and Gemini CLI identically from one repo config file.
* *What this suggests (Analysis):* Lattice must enforce core invariants at the **shared OS/Git boundary** (`srt`/Seatbelt sandbox + `.githooks/` + CI checks + deterministic CLI) and treat per-agent lifecycle hooks as thin optional adapters.


4. **Honest, Multi-Scale Evolution Visualization Built for Live Software Repositories (Job 9):**
* *Gap:* Structurizr visualizes static C4 architecture, ELK provides raw graph layout math, and Git GUIs show raw commit DAGs—**none combines bottom-up chronological evolution, product-area branching, competing variants, blockers, and explicit data certainty (W3C PROV) into a zoomable transit map.**
* *What this suggests (Analysis):* Building a clean, zero-dependency static HTML renderer backed by `elkjs` (or deterministic layered transit layout) over Lattice's compiled semantic JSON is well-justified; don't expect an off-the-shelf GitHub or diagramming tool to give you this.



---

## 5. Contradictions in Sources & Evidence

1. **Do repo-level context files (`AGENTS.md` / `CLAUDE.md`) help or hurt?**
* *Side A (Positive):* The Jan 2026 Codex efficiency study (`arXiv:2601.20404`, revised Mar 2026) found concise human-authored `AGENTS.md` files improved agent efficiency.
* *Side B (Negative / Cautionary):* ETH Zurich's evaluation (`arXiv:2602.11988v3`, Sep 2026) questioned whether repo-level context files help—especially auto-generated overviews—and the June 2026 Context Rot study (`arXiv:2606.09090`) documented rampant stale references across 356 real repos.
* *Resolution (Analysis):* They are measuring different artifacts. **Short, human-curated, counter-habit constraints and exact commands help; verbose auto-generated codebase summaries hurt and rot.** Enforce a strict size cap and lint all path/command references automatically.


2. **Graph/Index Retrieval (Codebase-Memory / RAG) vs. Live Agentic File Search (`rg`/file reading):**
* *Side A (Graph/Index wins on cost):* `codebase-memory-mcp` (`arXiv:2603.27277`) achieves **10x fewer tokens and 2.1x fewer tool calls** across 31 repos; jCodeMunch and GitNexus report 27x–96% token savings on targeted structural lookups.
* *Side B (Live exploration wins on peak quality & zero staleness):* The exact same `codebase-memory-mcp` paper measured **83% answer quality vs. 92% for live file exploration**, and practitioner analysis (Aug 2026) notes live agentic search avoids index staleness and privacy trade-offs.
* *Resolution (Analysis):* Treat structural maps/graphs as **orientation & impact analysis** (cheap first pass), and drop down to live file reading for deep implementation edits.


3. **Agent Memory Benchmarks (Mem0 vs. Zep/Graphiti vs. Letta):**
* *Conflict:* Independent 2026 reviews note **public benchmark disputes** over LoCoMo and LongMemEval numbers across Mem0 (reporting 92.5% LoCoMo / 94.4% LongMemEval) and Zep/Graphiti (reporting 71.2% LongMemEval with contested LoCoMo comparisons), while Letta publishes no standardized score at all.
* *Resolution (Analysis):* Do not adopt a heavy third-party memory backend on leaderboard claims alone. For a solo code repository, deterministic structured files + Git history + Beads/SQLite compaction outperform opaque vector/graph extraction services on predictability, offline use, and token transparency.


4. **Single-Agent Coherence vs. Multi-Agent Parallelism:**
* *Conflict:* Worktree orchestrators (Conductor, Paradev, Gas Town, Nimbalyst) and GitButler pitch parallel agent fleets for throughput, while late-2026 production analyses warn that multi-agent pipelines incur 3–5x coordination cost and often underperform a single agent on coherence-heavy coding benchmarks.
* *Resolution (Analysis):* Parallelize only across **strictly disjoint product areas or competing isolated spikes** (where branches do not share contracts), and keep active feature development serialized under one agent + independent review/audit gates.


5. **Where Should Session & Project Metadata Live—Git Branches, Dolt SQL, or Auxiliary Platforms?**
* *Conflict:* Entire puts session checkpoints on an auxiliary Git branch; Beads replaces Git-tracked markdown with a Dolt SQL database to avoid merge conflicts; Jujutsu embeds evolution directly into VCS metadata (`evolog`/`op log`); GitHub pushes Issues/Projects v2.
* *Resolution (Analysis):* Each minimizes a different pain point. For Lattice's offline + free-personal-GitHub constraint, keeping **immutable human/normative records in Git** (one file per ADR/seam to prevent merge conflicts) and **ephemeral/high-churn caches derived locally** avoids introducing a second database dependency unless multi-agent write contention actually materializes.



---

## 6. Search Method, Limitations & Confidence

* **Search method:** Executed 22 targeted web queries across 3 parallel batches on **December 19, 2026**, covering: (1) CLI agent runtimes & protocols (Codex CLI, Gemini CLI, Claude Code, OpenCode, Kiro, ACP); (2) next-gen VCS & worktree tooling (Jujutsu, GitButler, Fossil, Radicle, Entire, Beads, worktree orchestrators); (3) structural code indexing & pruning (`codebase-memory-mcp`, Serena, Aider RepoMap, GitNexus, Graft, jCodeMunch, SWE-Pruner); (4) governance, architecture tests & OS sandboxing (`sandbox-runtime`, POLA, Dependency-Cruiser, ArchUnitTS, Semgrep Multimodal, CodeQL, OPA/Conftest, OWASP AISVS); (5) observability, memory & empirical studies (OpenTelemetry GenAI, Mem0/Zep/Graphiti/Letta, `arXiv:2601.20404`, `arXiv:2602.11988v3`, `arXiv:2606.09090`, `arXiv:2606.29718`, `arXiv:2603.27277`); and (6) non-software & visualization domains (Cockroach Labs teaching-hospital I-PASS experiment, Toyota Poka-Yoke/Andon/Jidoka, W3C PROV, RO-Crate v1.2, PREMIS, ELK, Structurizr, Bertin).
* **What could not be accessed directly:** Full PDF text of paywalled/un-indexed papers beyond abstracts and published summaries (e.g., full table breakdowns of `arXiv:2606.09090`, `arXiv:2602.11988v3`, and `death-by-a-thousand-imports.pdf`); direct verification of GitButler's `vcbench` methodology; and full specification text of `Clash` (referenced via Nimbalyst's Dec 2026 review).
* **Coverage confidence:**
* **High confidence:** AI coding agent runtimes/protocols (2025–2026), VCS/worktree alternatives, structural code-retrieval MCPs, OS-level sandboxing, architectural fitness testing, OpenTelemetry GenAI, and cross-disciplinary handoff/provenance standards (I-PASS, TPS, PREMIS, W3C PROV, RO-Crate).
* **Medium confidence:** Rapidly churning commercial worktree GUIs and newly launched 2026 startups (e.g., Entire's unshipped platform tier, Conductor/Paradev acquisitions), where product states shift month to month.
* **Lower confidence:** Emerging closed-source enterprise agent governance platforms not indexed publicly, and niche academic papers published in late November–December 2026 that have not yet propagated into search indices.
