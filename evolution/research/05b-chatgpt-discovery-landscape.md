# Research report 05b · ChatGPT · Discovery landscape for governance and continuity of AI-built software

**Received** December 19, 2026, from ChatGPT, in answer to the discovery [brief 05](briefs/05-discovery-unknown-unknowns.md). Companion to [05a (Gemini)](05a-gemini-discovery-landscape.md).
**Status** Research input, not a decision.
**Method stated by the report** taxonomy written before searching; over 240 searches; two small local checks (git ref compare-and-swap, SQLite full-text search) in disposable repositories.

**Our spot checks** (December 19, 2026): `MrLesk/Backlog.md` (7.8k stars), `git-bug/git-bug` (10.9k), `doorstop-dev/doorstop` (0.7k), `pm4py/pm4py-core` (1.1k) and `in-toto/in-toto` (1.1k) exist and are maintained. Beads, Serena, dependency-cruiser and others were checked for 05a. Study results (VibeMemBench, context-file studies, METR) are as reported and unverified.

---

# Research 05 · Discovery landscape: governance and continuity for AI-built software

**Research date:** December 19, 2026  
**Scope:** Lattice; local-first, multi-agent, macOS, personal GitHub Free private, no mandatory paid service; fresh clone and offline continuity.  
**Status:** Discovery, not an implementation directive. Candidate names below are not endorsements or proposed dependencies.

## 1. Territory map — constructed before source searches

First-principles decomposition: continuity is preservation of **identity, state, intent, evidence, authority, causality and recovery**. The ten jobs cover storing, retrieving, making decisions, scheduling, observing, controlling, handing off, experimenting, presenting and economizing. A domain belongs if it solves at least one of these independently of a specific Lattice design. This taxonomy was written before targeted source retrieval.

| Domain | Subdomains / analogous problem | Jobs | Search choice |
|---|---|---|---|
| Agent runtime and extensibility | Lifecycle interception, context injection, sessions, sandboxes, approval, delegation, scheduling and state | 1,2,3,6,7,10 | Deep breadth: different vendors and open runtimes, not just known Claude hooks. |
| Human developer workflows | Handover, patch series, task/branch identities, review, worktrees, ephemeral dev envs | 1,4,7,8 | Explore portable tools and low-ceremony approaches. |
| Knowledge and information retrieval | Hypertext, structured memory, personal knowledge bases, full text, RAG, non-LLM indexes, temporal facts | 1,2,7,10 | Explore local-first search and memory; avoid defaulting to vector DB. |
| Build and reproducibility | Content-addressable build, dependency DAG, reproducible environment, cache, attestations | 4,5,10 | Explore reuse of deterministic artifacts. |
| Product/project and requirements engineering | Traceability, issue governance, backlog, critical path, constraints, roadmapping and systems engineering | 2,3,4,8,9 | Explore standards and open local tools; hosted trackers are secondary. |
| Formal methods and executable specification | State machines, temporal logic, invariants, property testing, contracts, architecture fitness | 3,4,5,6,10 | Seek narrow, cheap mechanically checkable claims, not blanket formal verification. |
| Security and access control | Capabilities, delegated authority, reference monitors, policy engines, sandbox, secrets, least privilege | 3,6,7 | Deep breadth; distinguish advisory rules from actual enforcement. |
| Distributed systems and coordination | Optimistic CAS, leases/fencing, operation logs, conflict-free merge, durable execution, transactions | 1,3,4,7 | Explore safe concurrent agents and restart semantics. |
| Event/data engineering and provenance | Event sourcing, append-only journals, lineage, causal objects, schemas, extraction | 1,5,9,10 | Explore source identity, replay, evidence and integrity. |
| Observability and audit | Traces, logs, structured events, agent telemetry, process mining | 5,6,10 | Search local instrumentation and privacy boundaries. |
| Human factors, cognitive science | Prospective memory, resumption lag, shared situation awareness, information foraging | 1,2,7,9 | Research evidence and transfer limits. |
| Organizational science and lean/manufacturing | Kanban, WIP, pull, andon, stop-the-line, constraint theory, decision rights | 3,4,6,7,9 | Explore practices without expensive tools. |
| Aviation, medicine, safety-critical engineering | Checklists, structured handoff, STPA, safety case, near misses, incident debriefs | 3,5,6,7,10 | Explore primary standards/studies; analogies only, no claim of certification. |
| Law, records management and archives | Audit, provenance, record custody, supersession, disposition, evidentiary scope | 1,3,5,8,10 | Explore durable evidence/record identity, not legal compliance advice. |
| Science and experimentation | Experiment tracking, preregistration, negative results, lab notebooks, reproducibility, workflows | 1,5,8,10 | Explore reproducible alternatives and decision capture. |
| HCI, information visualization and cartography | Mental maps, semantic zoom, time/spatial layout, uncertainty, visual provenance | 2,9,10 | Explore layout and interaction; don't equate pretty graph with correctness. |
| Economics and decision science | Value of information, cost of delay, real options, expected value, prioritization | 4,8,10 | Explore qualitative and quantitative frameworks; avoid invented precision. |
| Databases and local-first collaboration | Embedded SQL/full text, append log, CRDT, file sync and conflict | 1,2,7,10 | Explore low-operational-footprint infrastructure. |
| Standards/interoperability | Protocol schemas, portable context, agent/task discovery, identity and trust | 2,3,7,10 | Explore cross-agent interface, distinguish transport from semantic governance. |

**Set aside** broad macroeconomic forecasting, enterprise-only process certification/ERP, medical/aviation operational procedures themselves, general-purpose productivity SaaS catalogs, fully autonomous agent marketplaces, cryptocurrency ledgers and cloud-only LLM-memory products unless they offer a concrete transferable mechanism. These could inspire ideas but do not satisfy local, no-paid-service or owner-authority constraints. Search will still include adjacent primary sources where they solve a sharply analogous problem.

## 2. Research method and evaluation notation

Source check date for all entries: **2026-12-19**. Search territory first, then targeted primary source queries for each branch, using official project repositories/docs, specifications, primary papers or institutional publications. An “established” listing means available in documented released software or published practice, not a claim of market share; a dated release/paper or concrete implementation is cited where found. “Active/early” does not imply GA; explicit beta/preview, archived/deprecated or unverified behavior is flagged. If plan or adoption statistics aren't published, state that rather than guess.

- **L** = usable locally/offline after obtaining dependencies (some models/tools still require network). **H** = hybrid: local base feasible, remote/live/hosted integration not offline. **R** = remote/service required for that feature; F = free/open/local mechanism, not necessarily free hosting/model inference. **$** optional paid service or commercial terms, never mandatory for candidate's local analogue. “Free private” refers to owner operating on GitHub Free private; local tools can be Git-host independent. Remote credentials, storage/compute, and vendor agent subscriptions are separate.
- Candidate benefits and recommended reuse are **analysis**, while feature behavior and published findings are cited claims. No downloads/execution of third-party agents or writes to owner's repositories; no assertion of current runtime availability on the user's actual machine. Prior briefs' known items abbreviated (not eliminated from taxonomy).
- Evidence strength: **D** primary docs/code describe capability; **P** primary research or documented empirical study; **S** specification/standard/practice (not measured Lattice benefit). Criteria: cost, offline/fresh clone, interoperability, owner authority, freshness and failure modes.

## 3. Summary: the strongest discoveries

This is not a search for one monolithic replacement. The most useful result is a division of responsibility: **what happened** can be captured by tools, **what should happen** requires an explicit intent source, **what may happen** needs an authority boundary, and **what is known** needs provenance and freshness. Several mature domains already separate these.

- **Closest direct substitutes for the work graph:** Beads, Backlog.md, git-bug, Taskwarrior, OpenSpec, Fossil and Dolt. Several solve durable dependency-aware work, task identity, or offline issue tracking without a custom board. Beads is especially important: its current documentation uses embedded Dolt as the source of truth, optional concurrent server mode, explicit Git-ref sync, and agent prime/ready/claim commands—not the older JSONL-only architecture. [beads-main][beads-main] [beads-real][beads-real] [taskgithub][taskgithub] [gitbug][gitbug] [dolt2][dolt2]
- **Closest direct substitutes for continuity machinery:** native session resume/checkpoints, OpenHands event/persistence services, LangGraph checkpointers and agent runtime protocols. They preserve session or workflow state, but do not automatically preserve owner-authorized cross-vendor project state. [gemini-save][gemini-save] [gemini-policy][gemini-policy] [claude-perm][claude-perm] [openhands][openhands] [langgraph][langgraph] [acp][acp]
- **Largest conceptual discovery:** process mining compares actual event traces with intended process models; supply-chain attestations, scientific experiment tracking and archive manifests provide specialized models for evidence, not just “done” status. [procm][procm] [in-toto][in-toto] [dvc][dvc] [bagit][bagit]
- **Governance should move below the model when feasible:** policy engines, guarded transitions, checked Git ref updates, tool interceptors, sandboxes and static architecture rules all provide narrower mechanical controls. A prompt alone is not an authorization boundary. No new agent write permissions are required for local-only observer/checker experiments. [cedar][cedar] [opa][opa] [cas][cas] [gitprotect][gitprotect]
- **The cheapest memory may be structured, indexed repository facts rather than LLM-generated summaries or embedding databases.** Short authoritative facts and selected evidence reduce rereading; sophisticated semantic memory can be useful for retrieval but should not silently create decisions. Research on repository context files actually disagrees. [sqlite][sqlite] [tree][tree] [context][context] [context2][context2] [longmem][longmem]
- **The visual map is not a status tracker:** the useful map is a projection of typed relationships, including observed-vs-intended paths, uncertainty, alternate routes, claims, evidentiary anchors and next-action cues. Provenance, process mining, cartography and situation awareness each offer a different part. [prov][prov] [pm4py][pm4py] [carto][carto] [situational][situational]

**Highest-value experiments (not predetermined recommendations):** compare actual Beads and Backlog.md work records with Lattice state; build one read-only deterministic query/inspection envelope; prototype a minimal transition validator plus run receipts; use runtime hooks as adapters rather than as the source of truth; trial I-PASS-like handoff plus successor acknowledgement; test whether a first-class experiment record (DVC-like) answers variant/decision questions; feed a process-conformance overlay into the evolution map. Do this on a disposable Free private repo and offline clone before changing governance.

## 4. Candidate catalogue grouped by primary job

Rows list primary job plus secondary jobs in parentheses. A tool may appear once even if useful elsewhere; see cross-job synthesis. Every row includes primary-source links and availability/maturity. Dates are source dates or named release/spec dates—not assumed first releases. Unless otherwise stated, checked December 19, 2026; adoption count absent means not established, not zero adoption. **Plan shorthand:** L/F = local, free mechanism (download/install dependencies beforehand); H/F = local with optional remote, model/service may cost; R/$ = hosted/account or service cost; S = standard/practice, no purchase implied. No local software requires a paid GitHub repo merely to be run. Any GitHub writes or agent tool rights beyond established branch/PR authority must be explicitly approved.

### Job 1 — Remember: durable intent, decisions, assumptions, attempts, dead ends

| Candidate (secondary jobs) | Documented mechanism and maturity | Availability / costs | Lattice reuse, risk and evidence |
|---|---|---|---|
| **Beads (bd)** (2,4,7,10) | Persistent dependency-aware work records; ready, atomically claim within current database, history, remember/prime. Current main README specifies embedded Dolt default single writer; server multi-writer; ref-based sync; JSONL export not source of truth or backup. Mar 3 2026 v0.58.0 release added memory commands; current docs describe 1.4.0 HTTP backend **experimental**. [beads-main][beads-main] [beads-real][beads-real] | H/F, no paid GitHub plan; explicit remote sync, installed DB/tool; offline core; fresh clone needs documented restore/fetch, not ordinary checkout. | **Prototype directly:** may obviate own graph/task state and agent context commands. Atomic claim in one DB does not prove cross-replica exclusive authority during partitions. Source version churn, migration, credential and custom ref risks. D; no personal-scale performance benchmark. |
| **Backlog.md** (2,4,7,9) | Markdown-native Git task manager for AI/humans; manifest emphasizes planning, acceptance criteria and history. Active OSS as checked. [backlogmd][backlogmd] [taskgithub][taskgithub] | L/F, files in clone; local CLI, optional integrations. | Comparator for map/frontier schema with human-readable state. File concurrency conflicts/semantic authority still need policy; validate dependencies and schema. D. |
| **git-bug** (4,7) | Distributed bug tracker storing work in Git, not ordinary source-tree files; README describes offline edit, push/pull to Git remote. Public project snapshot ~10.8k stars (visibility signal, not install count). [gitbug][gitbug] | H/F, local offline, explicit sync required; Free private Git remote subject to ref permissions. | Could remove custom tracking storage while retaining host independence. Test backup and new clone, merging edits, compatibility and owner restrictions; current maintenance status/metadata not independently qualified. D. |
| **Fossil SCM** (2,4,7,9) | Long-established distributed SCM integrates tickets, wiki, forum, technotes and web interface. [fossil][fossil] | L/F self-contained; would be a VCS change, not a GitHub extension. | Profound precedent: project knowledge and code can travel together. Do not migrate from Git merely to get ticket+wiki integration; borrow data model/history design. D. |
| **Radicle** (3,7) | Open source peer-to-peer Git collaboration forge; current site lists version 1.10.3. [radicle2][radicle2] | H/F own peer infrastructure, can work with local Git state; remote peers needed for fresh shared sync. | A discovery about offline/private ownership, not a requirement to leave GitHub. Peer replication is not owner-only authority; verify private visibility/access and migration if ever considered. D. |
| **Dolt** (4,5,7) | SQL database with Git-like versioning/branching and merges. Current official repository. [dolt2][dolt2] | L/H F local DB; remote replication optional, integration and storage overhead. | Structured query + history could remove several bespoke JSON merge operations. Need explicit clone/import and concurrency semantics, not magic co-versioning with code. D. |
| **SQLite FTS5** (2,5,10) | Established embedded full-text virtual table extension. [sqlite][sqlite] | L/F, no server/model; database may be rebuilt from tracked files/Git. | Use as disposable index of decisions, assumptions, variants, issue snapshot. Can avoid LLM retrieval/extraction for exact identifiers. Text search misses paraphrases; use source IDs, timestamps. Do not silently make generated index canonical. D. |
| **Tantivy** (2,10) | Rust full-text search engine library (inspired by Lucene) with configurable tokenizer. [tantivy][tantivy] | L/F, local library/index; no model. | For larger collections when SQLite insufficient; language/tokenization and binary maintenance costs. No evidence needed to infer project-specific performance. D. |
| **Logseq** (2,9) | Linked local graph/notes; Dec 3 2026 desktop 2.0.3 explicitly beta testing, import previews for DB graphs. [logseq][logseq] | L/H, local file/DB modes, optional sync; distinguish beta DB from plain Markdown. | Human-friendly exploration notes and cross-links. Do not bind authority to an unstable storage mode or carry private agent chats into graph. D. |
| **Org-mode capture/refile** (2,7,10) | Established Emacs plain-text organizer; templated interruptible capture preserves prior window and refiles to durable heading. [org][org] | L/F, text portable; editor optional. | Capture new assumption/idea in one tiny operation, later classify; no full planning interruption. No need to require Emacs. D. |
| **Zettelkasten/atomic linked notes** (2,8) | Documented note-taking practice based on durable links and small concept-bearing records. [zettel][zettel] | S/L, plain text. | Single durable decision ID, separate rationale and supersession rather than repeating summaries. Too many atomic notes can fragment authority; explicit indexes and links. S. |
| **Mem0 OSS** (2,7) | Docs describe self-hosted memory with Ollama models and embeddings; 2026 local-companion cookbook. [mem0][mem0] | L/H F local model/resources/vector store; optional hosted costs, local hardware and model downloads. | Good candidate for inferred recollection of conversations; not a source of project authority or factual truth. Test extraction/supersession and leakage. D. |
| **Letta / MemGPT** (2,7,10) | 2023 MemGPT paper tiers memory and interrupts; current Letta API documents persistent core memory blocks included in context. [memgpt][memgpt] [letta][letta] | H/F or hosted service; local deployment/model requirement should be qualified; persistent blocks spend context each call. | Distinguish always-loaded policy/active context from archival search. Give memory read/write boundaries. No universal truth guarantee. P/D. |
| **Graphiti (Zep)** (2,5,9) | Temporal context graph framework tracks evolving facts, source provenance and specified/learned ontology. [zep][zep] | H/F OSS; graph backend + embedding/model costs; offline feasible only with qualified local stack. | Highly relevant to temporal validity and contradictions/assumption history. Can borrow bitemporal shape without full semantic graph infrastructure. Generated facts inferred and may be wrong; authority must be external. D. |
| **Event sourcing** (5,7) | Append changes as events; materialize current view by replay/snapshot. Microsoft describes benefits plus significant migration/design constraints. [eventstore][eventstore] | S/L, JSONL or local DB; no paid service. | Keep just durable semantic transitions and corrections with schema/version; compare state snapshots vs event log. Avoid logging every token/tool as canonical. Replay order, idempotency, migration and privacy. D/S. |
| **JSON Lines** (5,7,10) | Published newline-delimited structured text format; parse one JSON record at a time. [jsonl][jsonl] | L/F stdlib; ordinary file can travel Git; concurrent append coordination needed. | Existing drift log style can be useful for observations. Append-only by convention not tamper-proof; avoid accidental partial lines/concurrent merges, retention. D/S. |
| **W3C PROV / archival records principles** (3,5,10) | PROV-O 2013 Recommendation relates entities, activities and agents; NARA guidance emphasizes authenticity, reliability, integrity and usability. [prov][prov] [w3cprov][w3cprov] [nara][nara] | S/L, concepts/tools unlicensed as a design pattern; RDF stack optional. | Save exactly who/what derived a statement, source version and supersession. More useful than trust in all memory. No claim of legal compliance or epistemic truth. S. |
| **BagIt / RO-Crate** (5,7,8) | RFC 8493 (2018) payload+manifest for reliable file transfer. RO-Crate 1.2 published June 4 2025; 1.3 Recommendation June 22 2026. [bagit][bagit] [rocrate2][rocrate2] [rocrate-current][rocrate-current] | S/L, local manifests/JSON-LD; durable archive requires storing payload or resolvable source. | Package handoff/experiment/evidence portable, verify checksums without reading via model. Schema heavyweight if all needed is revision+links. Integrity not truth/authorization. S. |
| **Known: ADR, Git history/trailers, Spec Kit** (3,8) | Versioned decision/intent/commit links already researched in brief 03 (not re-explained). | L/F. | Keep candidate comparison fair; none alone tracks all active state or actual observed reality. |

### Job 2 — Orient: relevant current context in seconds/minimal tokens

| Candidate | Documented mechanism and maturity | Availability / costs | Lattice reuse, risk and evidence |
|---|---|---|---|
| **ripgrep, Universal Ctags** (5,10) | Fast local regex search respecting gitignore by default; Ctags creates symbol index. Active mature tools; ripgrep documents macOS support. [ripgrep][ripgrep] [ctags][ctags] | L/F, minimal setup. | Exact IDs/paths/symbols first; can avoid embeddings and expensive repository summaries. Hidden/ignored data may be omitted; symbols not semantics. D. |
| **Tree-sitter** (5,6,10) | Incremental syntax parser; designed to produce trees even with syntax errors. [tree][tree] | L/F, grammar builds/install; macOS. | Derive code structure and semantic changed symbol candidates deterministically. Language grammar limitations; doesn't infer owner intent. D. |
| **SCIP** (5,9) | Language-agnostic code navigation index introduced June 2022; March 25 2026 Sourcegraph announced transition to community governance. [lsif][lsif] | L/H F for format/indexers; per-language prerequisites; hosted Sourcegraph optional. | Use index/definition/reference links in component registry inspector; can avoid inventing cross-reference extraction. Sourcegraph docs robots-blocked; no endpoint/plan claims beyond announcement. D. |
| **Aider repo map** (5,10) | Concise ranked code symbols and call signatures instead of full tree. [aider][aider] | H/F code; LLM provider separate. | Reuse relevance ranking/compact representation; distinguish code map from intention. Tailor to active capability and inspect failure. D. |
| **Serena** (5,6,10) | MCP-based semantic code retrieval/editing via language servers, memory and project tools; current repository documents modules. [serena][serena] | L/H F; language servers and model client dependencies. | A candidate for less grep/file dumping and accurate symbol operations. Prefer read-only symbol tools at first; edit access not automatic; no common benchmark for Lattice savings. D. |
| **Agent Skills open format** (6,10) | SKILL.md + metadata/scripts/resources, progressive disclosure: discover name/description, load detail when needed. [agentskills][agentskills] | L/F portable files in clone; runtime support varies. | Reuse instead of giant instruction file or bespoke skill system; narrow entrypoints, not whole manual every turn. A skill is untrusted code unless vetted; not automatic governance. D/S. |
| **Get Things Done next-action framing** (4,7) | Documented GTD practice separates actionable next step from projects; current example organizer 2025. [gtd][gtd] | S/L, no app required. | View active capability as one recoverable next action plus blocker and context rather than long status. Cannot derive next actor from task title. S. |
| **Endsley situation awareness** (7,9) | 1995 theoretical model connecting situation awareness with dynamic decision-making. [situational][situational] | P/S conceptual. | Design orientation at three levels: perceive facts, understand significance, project next consequence. Show current SHA, readiness, constraints and unknowns, not a wall of dashboard metrics. Transfer untested. |
| **Information foraging** (9,10) | Pirolli & Card (1999), formal human information-seeking framework; primary paper mirror retrieved. [foraging2][foraging2] | P/S conceptual. | Strong cues/links and low retrieval cost improve opportunity to locate needed evidence; compare search hits and time-to-correct orientation. Don't claim human results directly translate to LLMs. |
| **Lost in the Middle** (10) | TACL 2024 study finds retrieval performance can vary markedly depending on position within long context. [lost][lost] | P, no dependency. | Put authority and current task in short recognizable envelope; retrieve details on demand. Not all newer models behave identically. |
| **RepoCoder** (10) | 2023 primary paper: iterative retrieval/generation improved in-file completion baseline by over 10% in studied settings. [rags][rags] | P, proposed method, local retrieval possible, model separate. | Targeted code context matters; not a result about governance files or project-state tokens. |
| **LongMemEval** (1,10) | 2024 benchmark 500 questions, extraction, cross-session/temporal reasoning, updates and abstention; reported 30% accuracy drop in evaluated sustained-interaction memory settings. [longmem][longmem] | P, benchmark harness, model costs if run. | Use these five failure classes for Lattice orientation tests. Avoid fabricating answers in old/ambiguous facts. |
| **LLMLingua** (10) | EMNLP 2023 prompt compression research with budget control and token-level selection. [llmlingua][llmlingua] | H/F research toolkit/machine/model cost. | Try only lossy narrative or history; never compress owner rules, IDs or exact predicates without preserving them verbatim. Deterministic projection may make unnecessary. P. |
| **Anthropic advanced tool use** (10) | 2025 vendor engineering notes tool schemas/results can dominate context and recommends on-demand discovery and executing tool aggregation in code. [mcp-toolcost][mcp-toolcost] | H/P product specifics vary; idea L/F with local deterministic CLI. | Return compact facts instead of dozens of raw API outputs; benchmark end-to-end, not vendor claim as guarantee. |
| **AGENTS.md studies (contrast)** (6,10) | Gloaguen et al Feb 12 2026 and Lulla et al Jan 28 2026 report conflicting outcomes; see §7. [context][context] [context2][context2] | P, actual model study costs separate. | Strong reason to cap context and test minimal owner-authored constraints versus generated broad instructions. |
| **Claude auto-memory / native context** (1,7) | Current memory docs describe model-managed memory and scoped project/user instructions; managed CLAUDE.md itself is guidance, deny settings enforce. [claude-mem2][claude-mem2] | H, vendor entitlement + local storage; machine-specific memory not fresh-clone. | Reuse for convenience; never treat self-learned memory as owner decision or cross-vendor canonical. D. |

### Job 3 — Govern: owner authority, constraints and freedom inside bounds

| Candidate | Documented mechanism / maturity | Availability | Lattice reuse and caveats |
|---|---|---|---|
| **OPA / Rego** (6,10) | Mature general policy engine evaluates declarative rules over structured data. [opa][opa] | L/F CLI/library; no paid Git plan. | Evaluate typed proposed operation with actor/ref/scope; separate decision from enforcement. Avoid heavyweight runtime if simple predicates suffice; no protection when not called. D. |
| **Cedar** (6,7) | Authorization language/engine decouples principal/action/resource/context and decision from business operations; current reference v4.6. [cedar][cedar] | L/F policy engine; hosted authorization optional. | Explicit permit/deny semantics for delegated agent operations, schema-aware policies. Requires application mediation and authenticated principals. D. |
| **Casbin** (6) | Open-source authorization library using access models and policies across languages. [casbin][casbin] | L/F. | Candidate for role/attribute-based checks without custom RBAC evaluator; no security boundary unless enforcement point trusted. D. |
| **Macaroons / capability-style delegation** (7) | 2014 primary security paper describes chained MAC caveats enabling attenuation. [macaroon][macaroon] | P/S; local cryptographic implementation possible, no GitHub plan; don't mint pretend GitHub-scoped tokens. | Conceptual scoped permission receipt (repo, path/action, frontier, expiry); underlying credential broker must actually enforce; revocation/clock/replay/key handling. P. |
| **CUE + JSON Schema** (4,6,10) | CUE constraints combine validation/data/config; JSON Schema 2020-12 published schema/validation. [cuelang][cuelang] [jsonschema][jsonschema] | L/F local CLI/libs. | Replace manual field checkers with schema plus semantic checks; schema alone cannot ensure authorization or acyclicity. Need explicit version migration. D/S. |
| **SHACL** (4,6) | W3C graph-shape validation with conformance reports. [shacl][shacl] | S/L open RDF validators, overhead. | Graph-specific invariants and diagnostic reports if choosing RDF-like graph. Lightweight JSON graph validator may be cheaper; constraint shape vs authorization separate. S. |
| **XState / SCXML** (4,6,7,9) | Statecharts support hierarchical/parallel/history states; XState v6 docs explicitly beta, stable v5 separate; SCXML W3C Recommendation Sep 1 2015. [stately][stately] [scxml2][scxml2] | L/F execution library; optional commercial modeling service. | Encode transition/guard invariants once and generate current visual/diagnostics. Human “settled” gate requires explicit owner rule, no implicit new gate. Statechart can overcomplicate simple workflow. D/S. |
| **TLA+ / TLC, Alloy** (4,7,10) | 1999 TLC paper checks model invariants; Alloy finds satisfying models/counterexamples of relational specs. [tla][tla] [alloy][alloy] | L/F model tools, Java/runtime install; labor dominates. | Model tiny single-frontier/claim/merge/supersession protocol; exhaustively explore finite scenarios (stale handoff, two agents, lost event). Model coverage not implementation correctness; don't formally verify every coding task. P/D. |
| **Hypothesis stateful testing** (6,7) | RuleBasedStateMachine chooses operations/validates properties; current 6.173.0 docs. [hypothesis][hypothesis] | L/F Python. | Cheap randomized sequences: claim→park→resume; lock changes; prerequisite correction; compare projector with canonical fold. Unlike proof, samples finite tested cases. D. |
| **In-toto** (5,7,10) | Signed layout specifies supply-chain steps and authorized functionaries, signed link metadata records commands/files; can validate chain. [in-toto][in-toto] | L/F open framework, key/provenance management; hosted CI optional. | **High novelty:** model owner policy and agent-produced evidence as separate roles; a run attests what was observed, not whether intent is satisfied. Use only when necessary; key burdens. D/S. |
| **SLSA 1.2** (5,10) | Approved build track levels distinguish existence of provenance, signed hosted build, hardened build; 1.2 Source track reintroduced. [slsa][slsa] | S/L for concepts; higher levels may require hosted/hardened infra, not implied by Free private. | Avoid binary “verified” badge; make assurance scope and mechanisms explicit. Not a capability acceptance proof. S. |
| **Sigstore/Cosign / W3C VC** (5,7) | Keyless signing binds short-lived cert to OIDC identity and transparency log; VC Data Model v2.0 W3C Recommendation May 15 2025. [sigstore][sigstore] [cap][cap] | H/F open tooling, online OIDC/transparency for keyless; offline key/local verification separate. | Evidence/issuer receipt tamper detection; key/signature ≠ consent. Excessive for solo unless transfer/trust boundary demands. D/S. |
| **STPA / system-theoretic safety** (5,6) | Leveson & Thomas 2018 handbook analyzes unsafe control actions and feedback relationships. [safety][safety] | S/L conceptual, analyst labor. | Instead of just prohibited files, enumerate unsafe actions (incorrect owner role, act before consent, stale feedback, missing action). Use feedback-oriented hazard analysis; no safety certification claim. S. |
| **Structured assurance case (OMG SACM)** (5,9,10) | v2.1 metamodel for auditable claims, arguments and evidence. [assurance][assurance] | S/L, editor optional. | Separate "claim accepted", "evidence supports claim" and "evidence contradicts"; trace not boolean. Keep small subset instead of full assurance database. S. |
| **Native sandboxes/approval policy; containers** (6,7) | Codex implementation has macOS Seatbelt backend; Docker rootless mode uses user namespaces on suitable hosts; Bubblewrap builds isolated Linux namespaces. [seatbelt][seatbelt] [sandbox][sandbox] [bubblewrap][bubblewrap] | L/H F base; macOS container Linux VM costs; Bubblewrap Linux not native macOS; actual tool model subscription separate. | Filesystem/network controls can enforce more than prompt; allow normal branch work only. Test cross-platform support, mounted credentials and escape paths; containers alone not proof of safe actions. D. |
| **GitHub least-privilege Apps, protected branches** (5,6) | App permissions opt-in; protected branch enforcement and CODEOWNERS unavailable on Free private per official plan docs; paid/public eligibility. [githubapp][githubapp] [ghplans][ghplans] [gitprotect][gitprotect] [codeowners][codeowners] | H, Free private App read plausible with admin approval; native policy gate paid or public. | For observation use read-only auth; cannot guarantee remote compliance if AI holds broad write/owner PAT; no auto merge. Do not hand out extra credentials. D. |
| **AgentSH execution-layer security** (6,5) | Active emerging policy-enforced shell/audit project; repo describes filesystem/network controls and macOS system extension bundle. [agentsh][agentsh] | H/F core license/actual OS features to validate, install privileged system extension only with owner approval; do not assume Linux/mac parity. | Candidate true reference monitor vs local advisory hooks. Review source, privilege escalation surface, install and bypass coverage; only trial isolated environment. D (vendor claim, no independent benchmark). |

### Job 4 — Sequence: dependencies, readiness, blockers and order

| Candidate | Documented mechanism and maturity | Availability | Reuse / limits |
|---|---|---|---|
| **Beads ready/claim**, **Taskwarrior** (1,7,10) | Beads native graph/claim; Taskwarrior urgency/next with dependency and date/priority factors, current sync mechanics use TaskChampion; 3.0 sync rewrite release note warns old taskd unsupported. [beads-main][beads-main] [taskdep][taskdep] [taskwarrior][taskwarrior] [taskwarrior2][taskwarrior2] | L/H F, sync optional; qualify clone/bootstrap. | Cheap deterministic ready set. Urgency score is chosen heuristic, not authority. Ready ≠ authorized. Use as comparison to custom scheduler. D. |
| **Claude Task Master** (1,2) | OSS task schema includes IDs/dependencies; project documentation for AI-assisted task breakdown. [taskmaster][taskmaster] | H/F project, LLM API costs where used; local JSON state. | Already implements task dependencies and structured plans; assess manual vs model decomposition and owner-approval. Avoid agent auto-expanding scope. D. |
| **OpenSpec** (1,8) | Active OSS delta specs distinguish added/modified/removed behavior, archive completed change artifacts. [sdd][sdd] | L/H F Git files and agent tool, model optional for authored specs. | Delta-first change capture reduces restating whole spec and preserves why alternatives ended. Verify current commands and schema; archive isn't equivalent to owner acceptance. D. |
| **NetworkX DAG algorithms** (9,10) | Current docs topological generations stratify ancestors before descendants and fail on cycles. [graph][graph] | L/F library. | Reuse traversal, cycle detection, downstream cone and ready computation; avoids LLM reasoning over obvious graph. Input edges must be trustworthy and cross-visibility complete. D. |
| **Mise tasks / Just** (2,5,10) | Named tasks reuse project commands; mise integrates tools/env; Just popular public command runner (~36.6k stars in observed snapshot). [mise][mise] [just][just] | L/F; tools/cache needed for fresh offline clone. | Standard shared vocabulary `project status`, `test relevant`, `prep handoff`; fewer agent choices. Simple command aliases may eliminate custom orchestrator. D. |
| **Snakemake** (5,8,9) | Rule-based scientific pipeline derives DAG from targets/dependencies, can visualize and omit up-to-date outputs; current v9.27.2 docs. [snakemake][snakemake] | L/H F, local jobs possible; binary/tool dependencies. | **Surprising analogue:** plan desired outcome and let rule dependencies derive ready work, cached evidence. Unlike software development, many steps require creative judgment and can't be declared deterministic commands. D. |
| **Nextflow cache/resume** (5,7,8) | Documented scientific workflow engine caches/resumes tasks with matching inputs/work outputs. [nextflow2][nextflow2] | L/H F core, optional cloud platform; JVM/environment. | Key off actual inputs (tree, deps, settings, test version), not subjective progress; use principle for resumable evidence generation. Avoid stale caches. D. |
| **Temporal / LangGraph** (7,5) | Durable execution history/replay and checkpoints/interrupts, respectively. [temporal][temporal] [langgraph][langgraph] | H/F self-hostable components, model/service costs; local runtime/storage required. | Model long job with wait-for-owner and resume; preserve idempotent side effects. Heavy for solo finite state graph, compare small CLI transitions. D. |
| **Kanban WIP / pull / workflow policies** (3,6,9) | May 2025 Kanban Guide specifies minimal flow definitions and WIP principles. [kanban2][kanban2] | S/L no paid tooling. | One active work item is a WIP policy, readiness separate; don't enforce simultaneous human work limits accidentally. Aging/stall and pull constraints useful. S. |
| **Theory of Constraints** (9,10) | TOCICO materials document identifying and exploiting limiting constraint, subordinate other actions. [toc][toc] | S/L. | Highlight a bottleneck by downstream blocked nodes; actual business bottleneck requires evidence of limited flow, not highest graph degree. S. |
| **Critical path / PERT** (9) | Long-established duration-based schedule model; ACM oral history describes CPM evaluating time to deliver given step lengths. [critical][critical] | S/L graph algorithm. | Optional longest dependency path only with meaningful duration assumptions, distinguish structural leverage. Don't fabricate estimates. S. |
| **GTD / value of information** (2,8,10) | Next-action practice plus decision analysis identifies research by decision relevance. [gtd][gtd] [valueinfo][valueinfo] | S/L. | Pick unblock/clarify action when waiting on unknown instead of brute force implementation. Cost estimate vs certainty and scope; no fake probability. S. |
| **Known: GitHub issue dependencies and Projects** | Native relationships already analyzed; no duplicate tracking if enough. | H/F Free private core, remote state unavailable offline. | Compare GitHub native plan against local candidates rather than implementing all. |

### Job 5 — Observe: actual changes, evidence, tests, reviews, releases

| Candidate | Documented mechanism and maturity | Availability | Reuse / limits |
|---|---|---|---|
| **OpenTelemetry / GenAI conventions** (6,9,10) | OTel current general semantic conventions 1.46.0; GenAI agent docs moved to separate repository; dynamic/version-selection marked Development. [otel][otel] [otelgen][otelgen] [otelagent][otelagent] | L/H F SDK/collector; no backend required for local traces; optional service. | Normalize session/operation/model spans and correlate repo ref/capability. Do not depend on unstable GenAI attribute names without pinned schema; redact content. D/S. |
| **OpenLLMetry / Arize Phoenix** (6,8,10) | OSS instrumentation library (content logging opt-out example); Phoenix documents self-host tracing/evaluation, coding-agent tracing hooks. [openllmetry][openllmetry] [phoenix][phoenix] | L/H F local tracing, model calls separate; optional SaaS. | Record tool call/latency/token cost and failing traces for experiments. Logs are sensitive, do not commit full prompt/code or export without opt-in. D. |
| **Langfuse / AgentOps** (8,10) | Langfuse current disclosure describes MIT self-hosted product and integrated traces/evals; AgentOps SDK repo describes session monitoring/LLM costs. [langfuse][langfuse] [agentops2][agentops2] | H/F self-host Langfuse infrastructure; AgentOps hosted/credential requirements need actual plan check; avoid as core. | Useful optional eval dashboards; an embedded local log may be enough for small user. Telemetry cannot prove intent; verify privacy defaults and content truncation. D. |
| **CloudEvents / OpenLineage** (7,9) | CloudEvents event envelope source/id/type; uniqueness by source+id. OpenLineage facets attach run/job/dataset metadata. [cloudevents][cloudevents] [cloudevents2][cloudevents2] [openlineage][openlineage] | S/L local JSON/SDK. | Correlate actor/input SHA/output pointers and dedupe across runtime APIs. No requirement to implement entire event protocol. D/S. |
| **Process mining (PM4Py)** (6,9,10) | Open-source Python process mining includes discovery, conformance checking and performance analysis; established methodological reference compares actual event log against process model. [pm4py][pm4py] [procm][procm] | L/F core, check current license/dependencies if embedding; local logs. | **Strong candidate:** feed append-only operation events, find skipped transitions, loops, wait time and actual paths; conformance/variance is derived. Requires adequate event identity/order, not mere Git commits alone; no automatic blame. D/S. |
| **CycloneDX attestations** (3,9) | Published machine-readable claims/evidence/testimony including counter-evidence/nonconformance. [evidence][evidence] | S/L standards; optional tool/attestation ecosystem. | Borrow explicit claim–evidence–counter-evidence structure for map; avoid turning SBOM standard into project-intent layer. D/S. |
| **Nix / reproducible builds** (7,8,10) | NixOS reproducibility initiative emphasizes deterministic references and sandbox build; independent bit-for-bit equivalence a distinct claim. [nix][nix] | L/H F, packages/cache may need network; macOS qualification. | Pin toolchains and capture verifiable run environments, cache useful results. Not all builds reproducible; environment pinning doesn't prove code correctness. D. |
| **Bazel cache** (4,8,10) | Documented action inputs/outputs and remote cache reuse when reproducible. [bazel-current][bazel-current] | L/H F CLI/cache; remote cache optional. | Model evidence cache by tool version/inputs/output hashes. Do not re-run all checks blindly or treat a previous pass as current when inputs changed. D. |
| **Pact contract tests** (3,6) | Provider tests ensure observed behavior aligns with documented contract; consumer/provider contract ecosystem. [pact][pact] | L/H F libraries; broker optional/hosting. | Reuse component registry contracts and executable evidence where already warranted. Test not approval/semantic intent; language-specific. D. |
| **Dependency Cruiser / ArchUnit** (3,6,9) | Dependency-cruiser validates and draws source relationships; ArchUnit checks Java layering/cycles. [depcruiser][depcruiser] [archunit][archunit] | L/F language-specific. | Derive architecture reality and compare with intended seams; no separate manual component map for known imports. Dynamic/runtime relationships may be missed. D. |
| **Git bisect / rerere** (6,8) | Bisect searches history for regression; rerere records repeated merge-conflict resolution. [gitbis][gitbis] [gitrr][gitrr] | L/F Git; history available, test predicate meaningful. | Existing Git mechanisms reduce repeated investigative work; report known first failing commit and reused conflict resolution. Bisect requires reliable criterion/history and rerere does not prove semantic correctness. D. |
| **SRE incident management / blameless postmortem** (1,6,8) | Google SRE published incident learning practice. [sre][sre] | S/L. | Preserve concise observation/cause/remediation with evidence rather than generating blame or silently fixing owner rules. Not every ordinary failure needs ceremony. S. |
| **GH webhooks / issue artifacts / IssueOps** (1,6,9) | GitHub webhooks redelivery last 3 days, issue artifacts GA Dec 10 2026, IssueOps 2025 engineering describes issues/Actions as workflow interface. [githubwebhook][githubwebhook] [artifact][artifact] [issueops][issueops] | H Free private core, no live offline, artifact entitlement/permission qualify; remote mutations require consent. | Use existing CI/PR events, link artifact as exploration/evidence; capture gaps, reconcile. Could remove custom webhook polling or status handoff writing. D. |
| **Immudb** (1,3) | Public project describes cryptographically verifiable database history. [immudb][immudb] | L/H F local deployment, storage/operational burden. | If adversarial evidence ledger needed, test verifiable append receipts; unnecessary if Git hashes and trusted owner model suffice. Integrity against tampering not truth. D. |

### Job 6 — Correct: inline detection and steering

| Candidate | Documented mechanism / maturity | Availability | Reuse / limits |
|---|---|---|---|
| **Codex lifecycle hooks** (2,5,7,10) | Current official docs support pre/post tool use, permission request, compaction, stop and more; non-managed hooks require trust. [codex][codex] | H, repo/local hook scripts; Codex access/model cost independent; local validator runs offline. | Adapt `PreToolUse` to pure deterministic check; inject minimal next action on failure, observe `PostToolUse`. Don't assume every action/tool is intercepted on every version or web agent. Deny rules vs guidance distinct. D. |
| **Gemini CLI hooks/session/checkpointing** (1,2,7,8) | Current official hooks run synchronously and can inject context, validate tool arguments, log and filter; checkpointing saves snapshot in shadow Git before approved file modification; session management auto-saves. [gemini][gemini] [gemini-policy][gemini-policy] [gemini-save][gemini-save] | H, local project/user setup; model tariff/online dependent, local checkpoints. | One adapter with pre/post event data, no bespoke session replay needed; precisely qualify what modifications/checkpoints cover, hook trust and no auto execution of repo scripts. D. |
| **OpenCode plugins/permission assertions** (3,5,7) | Current plugin docs expose permission checks against session rules and resource/action context, ask/deny behavior. [opencode][opencode] | H/F code/client, provider cost separate; local plugin execution. | Standardize adapter’s proposed action diagnostic, not hardcode all vendor APIs. Validate plugin trust and bypass. D. |
| **Pi agent toolkit** (2,5,7) | Current official repo redirected from badlogic/pi-mono to earendil-works/pi; extensible SDK, extensions and skills. [pi-main][pi-main] [pi-ext][pi-ext] | H/F local SDK, provider costs; evolving project. | Lightweight harness for custom validator/projection, good experimental adapter. Current docs changed; do not assume legacy TUI lifecycle API parity. D. |
| **OpenHands Agent SDK** (1,5,7,9) | Current conversation architecture has append-only event log, auto-save/resume, stuck detection, visualization, secret registry; auxiliary subscribers read rather than mutate state. [openhands][openhands] | H/F OSS local/service deployment, model/sandbox resources separate. | Concrete implementation precedent for Lattice observer as passive subscriber; consider reuse not building all plumbing. Different SDK/runtime from terminal vendor agents. D. |
| **Continue rules** (2,3) | Current docs define repository/custom rules guiding agent behavior. [continue][continue] | H, local rule files, provider integration. | Soft context interface; avoid claiming preventive control without actual tool permission checks. D. |
| **Claude hooks/checkpoints/permissions** (1,3,5,7) | Already known; current docs include session start/resume/compact and permissions and checkpointing of Claude edits. [claude][claude] [claude-perm][claude-perm] | H vendor, local scripts/checkpoints. | Reuse as one adapter test, not unique canonical control plane. Hooks/rewind not comprehensive OS transaction. D. |
| **pre-commit framework** (3,5) | Established multilingual hook management; community maintained hooks. [precommit][precommit] | L/F after dependency install; hook installation required and normal clone doesn't mean hooks execute. | Shared lint/check entrypoint when owner adopts convention; advisory/bypassable local checks, not prevention by remote. D. |
| **Semgrep Community Edition** (3,5) | Official CE page documents local macOS CLI and community custom rules without login. [semgrep][semgrep] | L/F local rules, paid enhanced feature separate. | Detect architecture-invalid call, unsafe dependency/signature or forbidden pattern without model; static analysis false positives/misses. No blanket claim of security. D. |
| **ast-grep / Comby** (2,3,5) | AST-based structural search/lint/rewrite vs lightweight syntax-aware structural match. [astgrep][astgrep] [comby][comby] | L/F CLI/libraries; grammar coverage varies, verify active maintenance. | Deterministic inline suggestions with exact patch preview; do not autoapply semantic or owner-locked changes. Structural match stronger than regex for code but not intent. D. |
| **Conftest / Checkov** (3,5) | Conftest validates structured config with Rego; Checkov scans IaC against predefined/custom policies. [conftest][conftest] [policy][policy] | L/F core; paid extras optional. | Reuse policy evaluation/diagnostic format; for Lattice JSON, Conftest or CUE may replace custom validators, Checkov only relevant to infrastructure. D. |
| **OPA/Cedar + reference monitor** (3,7) | See §4.3 engines; decision separate from actual execution. [opa][opa] [cedar][cedar] | L/F; broker/integration required. | Tool wrapper alone doesn't stop alternate CLI or direct file edit; true enforcement requires scoped credentials and sandbox mediation. Prefer deny with clear reason, no autonomous escalation. D. |
| **Jidoka and Andon** (3,4,9) | Toyota production system describes detection of abnormality and worker signal to leader via Andon; built-in quality stoppage. [andon][andon] | S/L. | **Distinct from universal verification gate:** stop only at explicit abnormality, escalate to authorized owner with repair options; routine work flows. Do not automate judgment or freeze whole project on every observation. S. |
| **Narrow sterile-cockpit principle** (2,3,10) | FAA advisory circular describes restricting communication to operationally essential matters during critical periods. [sterile][sterile] | S/L conceptual analogy. | During high-risk owner-authorized change, narrow agent tools/context and avoid side quests; outside this mode, ordinary autonomy. Not an aviation compliance claim. S. |
| **NASA ASRS voluntary near-miss reports** (1,5) | NASA ASRS confidentiality guidance explains voluntary safety reports and qualifying incentive to report. [aviation][aviation] | S/L. | Separate drift observations from punitive failure/settlement; report near misses and recurring causes even when corrected. Protect privacy; no promise of legal immunity. S. |
| **PM4Py conformance / model-based test** (5,9) | Compare traces with process model; Hypothesis stateful operation sequences. [procm][procm] [pm4py][pm4py] [hypothesis][hypothesis] | L/F. | Post-action detection for patterns not enforceable inline; use observed traces to update validator tests. Distinguish observable nonconformance from uncertain missing data. D. |

### Cross-runtime extension point matrix

This is **documented candidate surface**, not an installation or proof of exact compatibility. A vendor release, model/tool configuration or web sandbox may omit a hook. Local policy evaluation can work offline even when an LLM session cannot. All check dates Dec 19, 2026.

| Runtime/protocol | Startup/orient | Inline / permission | Handoff/recovery | Telemetry | Maturity / caveat |
|---|---|---|---|---|---|
| Claude Code | SessionStart, scoped memory/instructions | Pre/post hooks and permission/checkpoint features | Resume/fork/compact hooks and rewind | Hook event payloads | Current docs; trusted config, vendor access; known [claude][claude] [claude-mem2][claude-mem2] [claude-perm][claude-perm] |
| Codex | Session/turn event hooks; repo context | PreToolUse/PermissionRequest/PostToolUse | PreCompact/PostCompact/Stop | Hook output, tool event | Current docs; non-managed hooks trust; verify exact version/coverage [codex][codex] |
| Gemini CLI | Session/context hooks and saved conversation | Synchronous hooks validate/filter tool calls | Checkpoints before approved file operations, resume sessions | Hook/log interactions | Current 2026 docs; exact hook event/filter support qualify [gemini][gemini] [gemini-policy][gemini-policy] [gemini-save][gemini-save] |
| OpenCode | Plugin/session context | Permission assert evaluates rules | Session-specific plugin APIs; persistence to qualify | Plugin events | Current docs, evolving [opencode][opencode] |
| Pi | Extensions/skills/templates | Extension-defined policy/tool controls (verify exact current events) | Custom extension compaction/persistence qualify | SDK, JSON/RPC surfaces as documented in repo | Current relocated repo; no claim of stable old plugin compatibility [pi-main][pi-main] [pi-ext][pi-ext] |
| OpenHands SDK | Conversation state, skills | SDK policy/sandbox integration | Debounced incremental event persistence/resume | Append-only event log, subscriber services, stuck detection | Current architecture docs [openhands][openhands] |
| MCP | Resource/prompt/tool listing | Tool invocation/auth within protocol, not OS sandbox | Stateless core 2026-07-28; external state necessary | Protocol and adapter events | Released Jul 28 2026; sampling, roots, logging deprecated in current spec; negotiate versions [mcp][mcp] [mcp-changelog][mcp-changelog] |
| ACP | Agent-editor session protocol | Interop for client approval/session actions as implemented | Client/session integration, inspect exact capabilities | Session updates | Emerging open protocol local/remote; transport not governance [acp][acp] |
| A2A | Agent Cards and skill discovery | Messages/tasks/auth scheme | Task lifecycle and artifacts | Task updates | Linux Foundation project launched Jun 23 2025; current spec; not ordinary Git transaction [a2a][a2a] [a2a-news][a2a-news] |
| LangGraph | Thread/context checkpoints | Interrupts and human-in-loop | Checkpointer/store separation, resume | State history | Local library/runtime + storage, not identical to vendor terminal adapter [langgraph][langgraph] |

**Research inference:** implement one vendor-neutral decision/observation contract and adapter translations. Candidate adapter actions: `session.start`, `action.proposed`, `action.result`, `session.suspend`, `session.resume`, `context.compacted`; not claims these exact names exist natively. Ignore unavailable events transparently. Keep governing validator outside untrusted repo/session changes, owner version-pinned; capability discovery before activation. If shell, file-edit or remote API credentials bypass adapter, report coverage as partial. No global write lock/messages/CI gate imposed without owner authorization.

### Job 7 — Hand off: interruption, safe resumption and parallel agents

| Candidate | Documented mechanism and maturity | Availability | Reuse / limits |
|---|---|---|---|
| **I-PASS structured handoff** (1,2,3,10) | Primary multicenter 2014 study of a handoff intervention bundle observed 23% fewer medical errors and 30% fewer preventable adverse events across 10,740 admissions; not an AI experiment. [ipass][ipass] | P/S/L no paid software; adaptation only. | **Most important external analogy:** concise assessment/current state, action list, situation awareness/contingencies, and receiver synthesis. Baton should require recipient confirm understood state only when policy calls for it, not a mandatory universal verification gate. Avoid importing clinical procedure or claiming same gains. |
| **SBAR / TeamSTEPPS** (2,3) | AHRQ structured communication framework: situation/background/assessment/recommendation. [sbar][sbar] | S/L. | Minimal four fields for escalation: what happened, relevant context, assessed impact, requested owner action; can be generated from facts plus short judgement. |
| **Incident Commander transfer** (3,5) | PagerDuty documentation describes explicit transfer of command for fatigue/complexity/team changes. [incident][incident] | S/L practice no product dependency. | Distinguish baton document and actual authority transfer; prior worker no longer acts for same claim; explicit identity/transition pointer. No need full incident org. |
| **Git worktree** (8,5) | Git supports multiple working trees, per-worktree refs/index and command output; established. [gitwork][gitwork] | L/F normal repo, local worktrees not automatically portable. | Each agent isolated worktree/branch with shared read-only metadata; avoids stash juggling and path wars. Ordinary checkout is not isolation from other worktrees or credentials. |
| **Git compare-and-swap** (3,4,5) | `git update-ref <ref> <new> <old>` only updates if old matches; documented safe update. [cas][cas] | L/F Git. | **Unexpected primitive:** bind baton to expected ref/state version; if stale, return conflict and reorient, don't overwrite. Local ref atomicity not remote issue consistency or owner consent. No direct main writes. |
| **Fencing tokens** (3,4) | Distributed systems explanation: monotonically increasing token with each lease acquisition, storage rejects old writes. Kleppmann 2016 (author article). [lease][lease] | S/L concept; enforcement requires shared monotonic allocator/store. | Old agent may resume after lease expiry; expired timestamp lock alone cannot assure exclusive state. Include generation and require receiving mutator reject stale epoch. Partition offline: no global single writer guarantee; choose fail-closed authoritative settlement or independent provisional branches. |
| **Automerge/Yjs CRDTs** (1,4,9) | Concurrent shared data types merge without central server; Automerge/Yjs official docs, 2019 local-first essay. [crdt][crdt] [yjs][yjs] [localfirst][localfirst] | L/H F local copy, explicit sync/retention; no GitHub paid. | Useful for observations/notes or editable canvas where independent edits commute. **Do not CRDT-merge exclusive owner decisions/frontier blindly**: convergence != invariant. Distinguish provisional local work from authoritative transition. |
| **LangGraph durable state** (1,3,4) | Checkpointers persist per-thread state; separate long-term store. [langgraph][langgraph] | H/F framework local storage, provider cost; external dependencies. | Recover a suspended agent workflow; separate thread transcript from portable repo authority. Idempotent side effects, checkpoint schema/API changes. |
| **Temporal durable execution** (1,4,5) | Recorded history replay preserves application workflow progress through outages/restarts. [temporal][temporal] | H/F self-host/local dev, optional cloud; server operational overhead. | Borrow event replay/idempotency and durable waits, not necessarily run whole Lattice on Temporal. Workflow code determinism and upgrades needed. |
| **SWE-agent trajectory replay** (5,8) | CLI run-replay executes recorded actions again; separate inspector. [sweagent][sweagent] | H/F tooling/sandbox; data/models depend on runner. | Preserve trajectory pointers for reproducing debugging, but do not replay side effects blindly (network/credentials/mutations). Use recorded event data as evidence; safe dry run. |
| **Jujutsu (jj) operation log** (1,5,8) | Current official docs v0.47.1; operation log records repo operations, ability to inspect/recover previous operation. [jj][jj] [jj-op][jj-op] | L/F Git-compatible workflow option; user may retain Git. | Audit/undo inspiration for abandoned routes and worktree actions beyond commit history. It is not a cross-agent authorization ledger; don't change VCS unless justified. |
| **Pijul patch theory/conflict resolution** (1,8) | Distributed VCS manual models conflicts between changes, resolving as a change. [pijul][pijul] | L/F, different VCS/interop cost. | Useful conceptual alternative to state delta and explicit conflict record rather than overwrite; not recommend migration. |
| **Litestream** (1,5) | SQLite WAL streaming asynchronous backup/replication, recovery. [litestream][litestream] | H/F local process and replica destination storage; not normal fresh clone, no paid GitHub plan. | Useful if authoritative local DB needs disaster recovery; not concurrent collaborative merge, can lag, backup only after explicit setup. For derived index unnecessary. |
| **Dev Container spec / environment reproducibility** (2,5,8) | Open devcontainer.json format standardizes dev env configuration. [devcontainer][devcontainer] | L/H F supported runtime/image; macOS VM overhead and initial image downloads. | Rehydrate common toolchain and contract tests across agents/machines; preserve external secrets and dependencies separately, don't equate container to exact state. |
| **Amp thread mentions** (2,8) | Jan 13 2026 provider post says fork removed; update states handoff also removed, recommends referencing existing thread by ID/URL. Its update date is internally inconsistent with narrative. [amp][amp] | H/R vendor service, not offline/fresh clone. | A lesson rather than dependency: vendor-specific fork/handoff primitives can disappear quickly; use canonical portable artifact, optional provider session pointer. Flag date ambiguity not invent current operation. |
| **Gas Town / Gas City** (1,4,6,9) | Current Gas Town repo describes multi-agent workspace manager and recommends Gas City pack, multiple agents/tmux/subprocess/ACP/Kubernetes. [swarm][swarm] | H/F OSS, model costs, multiple processes; current integration complexity. | Direct competitor/precedent for persistent coordination. Inspect claim ownership, concurrency, cleanup, failure and cost on isolated sandbox. Do not adopt orchestration that grants agent autonomy to merge or expands WIP without approval. D. |
| **ACP and A2A** (2,3,5) | Cross-vendor editor-agent and agent-agent protocols. [acp][acp] [a2a][a2a] [a2a-news][a2a-news] | H/F specs, local ACP possible; A2A endpoint/auth may require network. | Transport handoff and task artifact references across vendors; neither grants owner authority or persistent repository state. Test adapter feature discovery. S/D. |
| **Resumption cue research** (2,9,10) | Parnin/Rugaber 2011 exploratory analysis of 10,000 programming sessions, and Trafton/Altmann/Brock 2005 experiment on environmental cues after interruption. [parnin][parnin] [cognitive][cognitive] | P conceptual. | Preserve exact next action, interrupted file/symbol, hypothesis, run/artifact pointer rather than full transcript. Measure time-to-resume and false assumptions with AI/humans. P. |
| **Distributed cognition** (2,9) | Hutchins' ship-navigation study grounds cognition in shared artifacts, computation and social organization. [distributedcog][distributedcog] | P/S methodology. | Make repository state itself the shared cognitive artifact; don't depend on per-agent personal memory. Different setting, not a direct causal AI benchmark. |

### Job 8 — Explore alternatives: experiments, comparisons, decision variants

| Candidate | Documented mechanism / maturity | Availability | Reuse / limits |
|---|---|---|---|
| **DVC experiments** (1,4,5,7,9) | Current docs: experiment runs execute pipelines, track code/parameter/artifact changes; `exp apply` restores chosen experiment before committing. [dvc][dvc] [dvc2][dvc2] | L/H F open tooling and local cache, remote storage optional; may require explicit experiment refs/data. | **Closest existing variant lifecycle:** define variant ID, parent state, hypothesis, metric, output, chosen/rejected status; compare results, apply chosen variant into ordinary PR. Do not assume DVC declares owner winner. |
| **MLflow tracking** (1,5,9,10) | Current official tutorial documents local file/SQLite tracking of run metadata. [mlflow][mlflow] | L/F local DB; hosted/CI optional; model training not required to use run idea. | Reuse concept of experiments and runs with parameters/metrics/artifact pointers for prototypes even non-ML. For small Lattice, a compact run manifest might suffice. D. |
| **Sacred** (1,5) | OSS experiment config/parameter recording and reproduction tooling, project repository. [sacred][sacred] | L/F local Python; maintenance/current compatibility qualify. | Automatically capture settings, seed, outputs rather than narrative; useful design for reproducible prototype experiments. Not all UI/architecture choices reducible to metrics. |
| **OSF preregistration and registered reports** (3,5,10) | Center for Open Science distinguishes predeclared vs exploratory work, registered reports reviewed before results. [osf][osf] [osf2][osf2] | S/L adaptation; OSF registration hosted, don't require it for private work. | Declare what success would mean before trying alternatives, preserve falsifying evidence and negative results, mark exploratory vs confirmatory. Avoid elaborate protocol for routine changes. |
| **RO-Crate metadata / BagIt package** (1,7) | Specs for packaging research materials and metadata/checksums; RO-Crate 1.2 dated 2025. [rocrate2][rocrate2] [bagit][bagit] | S/L. | Preserve a portable experiment artifact directory with machine-readable manifest, code snapshot, decision link and test output. Keep large files outside code if necessary with digest/retention. |
| **Jupyter / Quarto** (1,5,9) | Interactive code/data/narrative documents; Quarto execution freeze and incremental render. [jupyter][jupyter] [quarto][quarto] | L/F local notebooks/toolchain, optional publishing. | Human-readable experiment report and reproducible evaluation. Notebook execution order hidden state; freeze stale results must be revision-bound. Not primary governance. |
| **Git worktrees + branch alternatives / Gerrit Change-Id** (1,5,7) | Git worktrees isolate checkout; Gerrit Change-Id persists across amended/cherry-picked/rebased review revisions. [gitwork][gitwork] [gerrit][gerrit] | L/F Git; Gerrit server optional, not needed to borrow identity. | Stable logical choice ID distinct from SHA; attach attempts/patches and preserve selection rationale. Unpushed branch/worktree local only, squash may remove links. D. |
| **OpenSpec delta/archive** (1,4) | Delta specification and archived change artifacts. [sdd][sdd] | L/F. | Future and obsolete plans don't need full duplicate versions; capture scope change as delta, archive rejected hypotheses. Quality of actual adjudication still owner. |
| **Premortem** (3,6) | Gary Klein 2007 described imagining failure before project to generate risks. [premortem][premortem] | S/L, no tool. | Before irreversible decision, ask one concrete “what would make option fail?” then record test or contingency; do not manufacture risks for straightforward tasks. |
| **Cynefin framework** (4,10) | Originator organization describes different domains requiring different decision approaches. [cynefin][cynefin] | S/L conceptual. | For uncertain implementation choose bounded probe instead of claiming full spec; for straightforward tasks reuse deterministic procedure. Not a definitive classifier. |
| **Value of information** (4,10) | Published decision-analysis paper describes worth of obtaining information that changes decision. [valueinfo][valueinfo] | P/S/L conceptual; estimates human/model judgment. | Choose experiment that can resolve consequential uncertainty rather than largest variant queue. No fabricated numeric expected value. |
| **DSPy** (5,10) | Current framework teaches structured programs, metrics, automatic prompt optimization. [dspy][dspy] | H/F library; model run costs can be substantial. | If experimenting with agent context protocol, optimize against measurable correctness and cost—not only prompt length. Use small eval fixture first. |
| **Known: ADR, Spec Kit, issue artifacts, stacked PRs** | Already covered, issue artifact GA Dec 10 2026 [artifact][artifact] and linked branch remains preview [ghbranches][ghbranches]. | H/L as appropriate. | Reuse existing decision entries and normal draft PRs; native PR status not chosen/rejected variant by itself. |

### Job 9 — Visualize: evolution with insight, not decorative graph

| Candidate | Documented mechanism / maturity | Availability | Reuse / limits |
|---|---|---|---|
| **Graphviz dot / ELK layered** (2,4) | Graphviz directed layered layout; ELK handles orthogonal routing and compound graphs/cross-hierarchy edges. [graphviz][graphviz] [elk][elk] | L/F CLI/JS/library depending on implementation. | Generate topology-first route/station positions and explicit dependency transfers; support stable pinned layout. Neither understands task meaning or true dates. |
| **Cytoscape.js** (2,4,5) | Graph visualization/analysis with layouts on subgraphs/collections (official 2020 blog). [cytoscape][cytoscape] | L/F JS bundled client. | Interactive focus cones, blocked-by, variants, confidence overlays; label/performance testing for larger graphs. |
| **React Flow** (2,8) | MIT open node UI library, optional Pro; vendor homepage reports ~39.4k GitHub stars and ~29.5M weekly installs at retrieved snapshot (not direct user count). [reactflow][reactflow] | L/F core, optional paid resources. | Fast interactive canvas and keyboard navigation with custom stations; needs chosen layout algorithm, no authoritative data source. |
| **D3 hierarchy** (2,4) | Tidy tree/dendrogram and other hierarchy layouts. [d3][d3] | L/F web library. | Separate product containment tree from dependency DAG; hierarchical semantic zoom. Cross-dependency/variants require explicit overlay rather than forcing tree. |
| **Mermaid / PlantUML** (1,2,3) | Text-based state/chart rendering. [mermaid][mermaid] [plantuml][plantuml] | L/F local rendering, remote service optional; GitHub render optional. | Generate simple architecture/state diagrams in README as cheap accessible fallback; compare whether custom infinite canvas needed. Never execute untrusted diagram references. |
| **C4 / Structurizr** (2,3,5) | C4 hierarchy context/container/component/code, Structurizr model-as-code creates views from one DSL. [c4][c4] [structurizr][structurizr] | L/F conceptual/DSL tooling; paid hosted features optional. | Strong "one model, multiple views": product evolution lane vs actual architecture vs runtime evidence. Keep registry/contracts separate from roadmap steps. |
| **Backstage catalog** (2,3,5) | Well-known relations: dependsOn, partOf/hasPart, domain/system/component/API. [backstage][backstage] | H/F OSS, service/DB operational cost; borrow vocabulary rather than deploy portal. | Component/provider semantics distinct from capability/step relation; impact path queries. Not a task workflow engine. |
| **MetroViz / Transitive.js** (2,8) | MetroViz public repo technology roadmap subway metaphor (~111 stars retrieved; not adoption proof); Transitive.js draws stylized transit routes and journeys. [metroviz][metroviz] [transitive][transitive] | L/F client libraries, initial tool/assets; hosted demos optional. | Direct prior art for lines, stations, zoom/forks, styles. Test data interchange and update semantics, don't confuse physical transit routes with dependencies. |
| **Metro map layout optimization** (4,10) | Nöllenburg & Wolff 2011 research formulates combined layout/labeling with mixed-integer constraints, distinguishes hard/soft constraints. [carto][carto] | P/S algorithm, solver cost/permissions optional. | Treat hard semantic relations as inviolable, crossings/line bend length/stability as soft aesthetics. Don't sacrifice correct edge identity to pretty geometry. |
| **Mental map research** (2,10) | 2013 study experimentally investigates dynamic graph mental-map preservation. [mental][mental] | P conceptual. | Anchor nodes/lane positions between updates, avoid wholesale relayout; test finding active path before/after data changes. Paper does not justify universal benefit in every task. |
| **Overview/zoom/filter/details (Shneiderman)** (2,10) | 1996 task/data-type visualization taxonomy. [shneid][shneid] | S/P conceptual. | Overview shows position, selected lane expands ordered steps, inspector gives source/reference on demand. Render rich details without burdening default view. |
| **Uncertainty visualization (Hullman)** (5,10) | 2020 primary research argues uncertainty is often omitted and studies authors' reasons. [uncertainty][uncertainty] | P conceptual. | Show stale/inferred/unknown orthogonally to completion; a solid edge means observed relationship, not guarantee of accepted outcome. Offer source time and rationale. |
| **UpSet** (4,8) | 2014 published intersection visualization matrix instead of complex Venn sets. [upset][upset] | L/F implementations, conceptual. | Show overlapping release scope, blocked-by groups, shared affected components, variants' touched areas without unreadable crossing spaghetti. Doesn't replace transit overview. |
| **Git of Theseus / Gource** (1,5,10) | Git-of-Theseus analyzes growth/survival; Gource animates source tree and contributions. [gitoftheseus][gitoftheseus] [gource][gource] | L/F local Git logs. | Time layer showing activity and code survival, not owner intent or accomplishment; use alongside plan overlay. |
| **Process mining actual-vs-planned overlay** (5,6) | PM4Py actual trace discovery + conformance/performance. [pm4py][pm4py] [procm][procm] | L/F. | Render observed transitions, skipped station, detour, unexpected retries/time, missing log. More insight than desired DAG alone; avoid penalizing legitimate exploratory variation. |
| **GitHub public roadmap** (1,4) | Public repository illustrates semantic labels in actual use. [githubroadmap][githubroadmap] | H/F read; private GitHub data needs auth and cannot be published publicly. | Native milestone/status/issue view is baseline comparator: custom transit map must add clarity, not copy board. |

### Job 10 — Stay cheap and honest: minimize work, tokens and false confidence

| Candidate | Documented evidence/mechanism | Availability | Reuse / limits |
|---|---|---|---|
| **Progressive disclosure (Agent Skills), bounded index/query** | Skills metadata then on-demand content; SQLite text index. [agentskills][agentskills] [sqlite][sqlite] | L/F, model separate. | Return `orientation`, `next`, `why blocked`, `evidence` small views; no whole transcript or full repo graph sent to agent. Count actual token/API cost. |
| **MCP 2026-07-28 revision** | Official release made protocol core stateless, multi-round-trip requests, cacheable list results, routing/extensions/auth changes; current basic spec deprecates sampling/roots/logging. [mcp-changelog][mcp-changelog] [mcp][mcp] | H/F local/remote as supported, model/server separate. | Caution: don't build durable state around protocol session or obsolete feature. Minimal read tools and explicit source snapshots. Compatibility probes. |
| **Anthropic tool discovery/code execution** | Engineering post documents context overhead and on-demand tool loading. [mcp-toolcost][mcp-toolcost] | H/F concept local; product-specific cost/availability separate. | Run deterministic API joins/filters outside model. Use code only trusted operations; avoid arbitrary untrusted actions. |
| **Agentless & SWE-agent** | 2024 research distinguishes structured localization/repair from autonomous tool loop; Agentless demonstrates simple approach competitive on its benchmark, SWE-agent shows interfaces matter. [agentless][agentless] [swe-agent-paper][swe-agent-paper] | P, model costs to replicate. | Make a few narrow retrieval/validation operations; avoid another LLM planner where a graph algorithm suffices. Results task/model-specific. |
| **SWE-bench** | Original 2023 paper/2024 benchmark real issue/fix tasks; official FAQ 2,294 full instances. [swebenchpaper][swebenchpaper] [swebench][swebench] | P/F benchmark dataset, model costs. | Baseline coding tasks; augment with governance continuity/recovery and plan drift—not just tests passing. |
| **Outlines / BAML** | Outlines constrained generation ensures selected output grammar, BAML typed LLM functions/tooling; current projects. [outlines][outlines] [baml][baml] | H/F library, local/API model support varies. | Typed extraction of missing semantic judgment or proposal; grammar prevents malformed output, **not false content or unauthorized decision**. Avoid model when parser suffices. |
| **LLMLingua** | 2023 paper prompt compression with budget control. [llmlingua][llmlingua] | P/H model inference cost; not guaranteed all model. | Use selectively for long nonauthoritative discussion, never silently drop policy. |
| **LongMemEval** | 2024 benchmark explicitly tests updates, abstention, temporal reasoning. [longmem][longmem] | P/F benchmark, inference separate. | Test correct "unknown/superseded/stale" response in addition to recall precision. |
| **OpenTelemetry/local redacted events** | General observation spec + moved GenAI conventions; open tooling. [otel][otel] [otelgen][otelgen] | L/F local log, hosted optional. | Capture model/tool counts/tokens only as reported; do not store secret prompts by default. Measure marginal overhead. |
| **METR experienced-developer RCT** | Early 2025 study 16 devs/246 tasks; observed AI use 19% slower in this setting; Feb 24 2026 update changed experiment design and discussed follow-up limitations. [metre][metre] [metr2][metr2] | P, no tool dependency. | Fast-seeming agent workflows can cost more human review/recovery. Include wall time, interventions, rework, quality and authority violations in evaluation. Not a 2026 universal slowdown. |
| **Anthropic learning RCT** | Jan 29 2026 study reported AI-assisted participants scored 17% lower on mastery quiz; speed gain did not reach significance. [anthropic-learning][anthropic-learning] | P. | Map should show rationale and source evidence for owner understanding; don't remove all cognitive engagement. Context-specific vendor research. |
| **I-PASS vs surgical checklist evidence** | 2014 structured handoff positive multi-site intervention; 2009 checklist before/after study and 2014 Ontario study differ; see §7. [ipass][ipass] [checklist][checklist] [checklist2][checklist2] | P/S. | Few high-signal fields/receiver synthesis rather than lengthy compliance ritual; evaluate effect not number of boxes checked. |
| **Ralph Loop** | Originator describes iterative error feedback technique. [ralph][ralph] | H/F simple loop variant; model consumption, budget control. | An agent loop can continue from filesystem/tests rather than full memory, but unbounded retries can waste tokens or drift; owner limits and deterministic stop conditions mandatory if trial adopted. Originator marketing claims not independent evidence. |
| **Local-first principles and CAS/CRDT separation** | 2019 design essay; Git compare-and-swap and replicated data type docs. [localfirst][localfirst] [cas][cas] [crdt][crdt] | S/L. | Narrow authoritative state and derive cache; allow observations to sync independently. Cheap does not mean silent conflict resolution. |
| **Kanban / TOC / Value of information** | WIP/pull and bottleneck practices, decision relevance. [kanban2][kanban2] [toc][toc] [valueinfo][valueinfo] | S/L. | Don't send model unnecessary blocked tasks; surface what can be done/what owner clarification unlocks. Readiness not permission, estimates conditional. |

## 5. Ten most surprising or non-obvious findings

These are ranked by **potential design leverage for the brief**, not popularity or verified performance. Each proposes a question or trial, not unilateral architecture change.

1. **The “missing” project graph might already be a commodity.** Beads supplies ready/claim/history/prime and durable memory, Backlog.md supplies human-readable versioned tasks, and git-bug actually distributes tickets through Git. Beads' present storage changed substantially from older descriptions: embedded Dolt is authoritative and JSONL is export only. [beads-main][beads-main] [beads-real][beads-real] [backlogmd][backlogmd] [gitbug][gitbug] **Why:** before extending Lattice's map/frontier database, qualify these with a clone/offline replay and owner-authority corpus. Treat any tracking replacement as a candidate, not automatically compatible.
2. **A workflow map can be discovered, not drawn or narrated.** Process mining was built to recover actual workflows and compare traces with a declared model (conformance checking). [pm4py][pm4py] [procm][procm] **Why:** generate a transit route overlay of actual agent transitions, detours and missing events rather than ask agents to write “what happened.” Requires sufficiently complete event trace; absence cannot prove deviation.
3. **A baton needs an expected version/fencing, not just a timestamp or file.** Git already has compare-and-swap ref updates; distributed systems use fencing tokens to stop a stale lease holder mutating after another owner. [cas][cas] [lease][lease] **Why:** an agent coming back from suspension is a classic stale writer. Bind claim to state revision and validate at mutation point; any exclusive cross-device claim during partition is not guaranteed without authority/coordination. Ordinary work may remain provisional offline.
4. **Medical handoff evidence emphasizes the receiving party, not just the outgoing note.** I-PASS bundle had measured improvement in its original clinical setting; SBAR provides compressed escalation framing. [ipass][ipass] [sbar][sbar] **Why:** handoff can be one reviewable structure plus receiving agent's concise synthesis/check of intended next action (only if needed/authorized), instead of increasingly long summaries. The clinical effect size cannot be extrapolated to AI.
5. **Scientific workflows distinguish a desire, a reproducible run and the chosen result.** DVC experiments, Nextflow resume and RO-Crate show that alternatives can have parents, parameters, code/output hashes and evidence without tracker prose. [dvc][dvc] [nextflow2][nextflow2] [rocrate2][rocrate2] **Why:** variant alternatives and parked attempts can be independently materialized, inspected and compared. Some alternatives have qualitative trade-offs rather than metrics, and owner selection remains explicit.
6. **Supply-chain security already separates owner layout and agent attestations.** In-toto signed layout/links and SACM claims/arguments/evidence give two mature models for role-separated, scoped statements. [in-toto][in-toto] [assurance][assurance] **Why:** “I ran test X on SHA Y” and “capability accepted” are different claims. Evidence badges should be scoped to issuer, input, outcome and freshness; no universal mandatory proof gate.
7. **The best inline correction may be a manufacturing Andon, not another verifier.** Jidoka signals meaningful abnormality and calls the right authority instead of stopping on every ordinary action. [andon][andon] [safety][safety] **Why:** give agent a narrow machine-checkable error plus one safe fix; send ambiguity to owner, allow routine work in bounds, preserve drift observations separately. Strong controls require reference monitor, not just warnings.
8. **Cross-vendor runtime standards grew beyond generic MCP, and some formerly assumed MCP features are deprecated.** ACP connects editors/agents; A2A has agent discovery/task/artifact lifecycle; MCP July 2026 made core stateless and deprecated several older mechanisms. [acp][acp] [a2a][a2a] [mcp-changelog][mcp-changelog] [mcp][mcp] **Why:** choose adapter boundary based on transport, not vendor session IDs. Project authority/continuity must be persisted independently; don't build against features no longer current.
9. **Convergence is not correctness.** Local-first CRDT libraries guarantee compatible data types merge; event sourcing and SQL versioning provide replay/history. [crdt][crdt] [yjs][yjs] [eventstore][eventstore] [dolt2][dolt2] **Why:** observations and annotations can merge, but conflicting owner decisions or two active frontiers cannot be settled by last writer wins or CRDT alone. That distinction saves both complexity and governance risk.
10. **More context and more AI can make work worse.** AGENTS.md studies disagree; VibeMemBench found most automatic memory combinations did not beat baseline on selected memory-relevant coding tasks; long-context retrieval can degrade by position; experienced-developer RCT in early 2025 found slowdowns and modern follow-up has design challenges. [context][context] [context2][context2] [lost][lost] [metre][metre] [metr2][metr2] [memento][memento] **Why:** measure task success, real token/tool overhead and owner understanding, not count of context files or “auto” steps. An indexed fact query and small instruction file may beat broad summaries. This is the strongest reason to run a baseline rather than assume more harness is better.

## 6. Approaches that could make parts of Lattice unnecessary

This section is analytical; alternatives deliberately include ones that replace declared files or keep them.

| Job/component under examination | Candidate replacement/no-build path | What does NOT disappear | Cheap qualification |
|---|---|---|---|
| Task graph, ready/blocked priorities, task identity | Beads, Backlog.md, Taskwarrior, git-bug, native Issues | Owner policy/decision authority, intent mapping, offline and cross-agent concurrency semantics | Two areas, 12 steps, two blockers, parked variant, conflicting claim, fresh clone; compare query/round-trip and schema. |
| Context loading and orientation | Repo file search/SQLite FTS + selected native issue/commit facts, Aider/Serena for code symbols, Agent Skills progressive loading | Exact governing rules and source freshness; AI judgment only where irreducible | Same task: broad context vs 8–12 fact retrieval vs native tool outputs; compare accuracy and model costs. |
| Handoff continuity | Existing vendor resume/checkpoints/OpenHands or LangGraph persistence, Git worktree + direct next-action record; optional portable manifest | Cross-vendor durable decision/authorized identity and stopped/unpushed work | Kill session after editing, compact, restart with another vendor and machine; measure time/accuracy and stale lease behavior. |
| Drift and progress tracking | Git/CI/PR events + passive event subscriber; process mining/conformance | Desired rules, coverage limits, authorization and manual judgment | Run deliberate missing/stale events and allowed detours, measure false positives. |
| Rule language or schema | CUE/JSON Schema/Conftest, OPA/Cedar when complex | Enforcement point and trust boundary, semantic tests, authority design | One locked path, unique active constraint, actor capability; run pure tests and bypass attempt offline. |
| Component graph | Tree-sitter, SCIP, dependency-cruiser, Pact/ArchUnit, Backstage/C4 vocabulary | Observable outcome/intended component seam, runtime/dynamic components, actual provider decisions | Compare extracted graph against registry truth; classify unknown, not automatic rewrites. |
| Evidence ledger | Normal existing test run metadata, Git pointers, in-toto-style links, PROV/CloudEvents | Actual evidence generation when useful and accepted/decision meaning; not universal verification | Resolve artifact/SHA/issuer; check counterexample and stale evidence. |
| Visual roadmap | Existing GitHub roadmap/MetroViz, Graphviz/ELK, Cytoscape + read model | Domain-specific semantics and experience, stable positions, source/freshness | Render same fixture in native board, plain generated DAG and transit map. Score find path/blocker/choice/authority speed. |
| Experiment/variants | DVC-like experiments, worktrees and compact parameter manifest, MLflow-local | Qualitative choices/rationale, security, explicit owner selection | Trial two variants with identical criteria and artifact references. Avoid agent selecting based on cherry-picked metric. |
| Cross-agent orchestration | Gas Town/Gas City, ACP/A2A, user selecting runtime, ordinary git branches | Scope, permission, owner authority, safe cancellation, costs, cross-host trust | Single WIP test, then independent nonconflicting provisional experiments; track failure recovery and cost. |

The minimal architecture may be **only a trusted rule/owner-authority layer plus a deterministic projection/interface** if existing tools cover memory, task graph, session recovery and observation well. Conversely, using many services can cost more than a few versioned files. Do not optimize for number of components adopted.


### 6.1 Additional late-pass discoveries by job

After the broad search, targeted follow-up found several especially close analogues not anchored to GitHub. These round out the catalogue and should be considered with the primary tables.

| Primary job | Candidate / verified behavior and maturity | Availability | Use / limits |
|---|---|---|---|
| 1 Remember / 3 Govern | **Doorstop** requirements in version control, linkable YAML objects/tree/traceability validation and publication; current primary repository [doorstop][doorstop]. **StrictDoc** OSS requirements/technical docs with Python installation [strictdoc][strictdoc]. | L/F, local files/CLI; no paid GitHub. | Probably more direct than general knowledge graph for capability predicates and requirement→test/implementation trace. Test trace links, reviewed changes, migration and author burden. Not an ownership/firewall mechanism. |
| 1, 2, 7 | **Anthropic effective harnesses for long-running agents** (2025 official engineering case report) used separate setup and incremental coding agents, init script, progress file, feature list and Git history. [claude-long][claude-long] | H/F pattern, provider model costs separate. | Strong direct prior art to Lattice—but primarily vendor case study, not proof of general method, and not a request to copy its particular app. It reported preferring JSON to Markdown for its experiment because of model editing behavior, not an invariant of all agents. |
| 3, 4, 9 | **ReqIF / SysML v2** (OMG requirements interchange and systems-modeling specifications, current official pages). [reqif][reqif] [sysml][sysml] | S/L concepts, software/export implementations vary, many commercial. | Reuse unique requirement/trace IDs; distinguish structural/behavior/requirements/evidence graphs. Full systems model likely disproportionate for solo owner. ReqIF support adoption described by standards body, not independently audited. |
| 4, 9 | **Design Structure Matrix (DSM)** documented cross-disciplinary dependency representation/analysis. [dsm][dsm] | S/L matrix and graph algorithm. | Companion view to transit map for strongly coupled components: sort/cluster matrix to reveal dependency cycles or coupling; display rows/columns as typed task or component, no mix. |
| 5, 6 | **Schemathesis** generates property tests from OpenAPI/GraphQL or gRPC and can chain requests, official docs. [schemat][schemat] | L/F engine, API environment required, no paid repo. | Reuse executable evidence for provider contracts, only on isolated test environment; generated tests don't prove general product correctness. |
| 5, 10 | **dbt state selection/deferral** uses manifest/local state to focus changed nodes, idempotency required. [dbt][dbt] | L/H F local dbt core pattern, managed State separate paid/entitlement. | Powerful incremental observation analogy: compare prior/current manifest by content and select affected downstream nodes; no model needed. Not relevant to every codebase, reuse principle not dbt. |
| 5, 8 | **Reproducible Builds definition** source+environment+instructions define specified identical artifacts. [repro][repro] | S/L, dependencies available. | Explicit run fingerprint: source, runner, config, toolchain and artifact digest. Only matching defined evidence supports comparison. |
| 6, 3 | **FMEA** ASQ systematic failure-mode analysis origin dates to 1940s; **FRACAS** documented defense supportability practice connects failure reporting/analysis/corrective action. [fmea][fmea] [fracas][fracas] | S/L. | Build a small failure-mode registry (stale claim, unknown blocker, unauthorized write, ambiguous assumption), prevention/detection/diagnosis/action. No industry safety claim or need for formal matrix on every task. |
| 6, 2 | **OODA** Air University educational material describes observing/orienting/deciding/acting loop. [ooda][ooda] | S/L conceptual. | Feedback cycle in map orientation with explicit owner-vs-agent action. Unlike adversarial or military context, apply only to bounded software operations. |
| 5, 6, 7 | **OpenAI Agents SDK** current tracing docs show generations/tool calls/handoffs/guardrails/custom events and ability to disable tracing. [openai-agents][openai-agents] | H/F SDK, model/trace services separate; local redaction/export qualify. | Instrument custom adapter research instead of writing trace format from scratch, but vendor SDK doesn't make terminal agent state portable or guarantee remote policy. |
| 10 | **Promptfoo / OpenAI Evals** OSS evaluation frameworks, current repos/docs; Evals public snapshot ~19.9k stars. Promptfoo docs support caching, metrics and testing. [promptfoo][promptfoo] [schemaeval][schemaeval] | L/H F local evaluators, model/optional services cost. | Use small Lattice truth fixtures and reasoned paired measurements—especially missing/ambiguous evidence and injection—not massive agent runs by default. |
| 10, 1, 2 | **VibeMemBench** Sept 20 2026 preprint of 111 coding targets across 90 repositories with 3,634 historical trajectories. Direct tested history injection helped four of five transferred solvers and reduced steps for all; 11/12 retrieval-system/solver combinations did not exceed matched no-memory baseline. [memento][memento] | P, benchmark code/data and inference resources separate; not local measured Lattice tokens. | Critical evidence against installing semantic memory as default. Selection deliberately included tasks with useful history in reference setting, so even here retrieval could fail. Compare exact source/known-relevant facts to learned memory. |
| 10, 1, 7 | **SWE-Bench-CL** Jun 13 2025 preprint chronologically orders related repo issues for continual learning evaluation, proposes memory-enabled and disabled runs. [metatest][metatest] | P, dataset/code and model resources. | Better template for multi-session continuity benchmark than isolated issue tasks. Proposed evaluation protocol isn't proof of memory benefit. |
| 8, 5 | **Strangler Fig incremental modernization** 2024 updated essay describes gradual migration. [fowler][fowler] | S/L. | If another tracker or projector wins, replace one read surface/field at a time while preserving stable IDs and fallback; avoid big-bang authoritative migration. |

The late-pass VibeMemBench result is particularly noteworthy: existing memory extraction and retrieval tools often failed **even on a selected set enriched for useful prior experience**. That changes the discovery priority: a memory subsystem should earn adoption by improving actual task outcomes against a no-memory/control condition, rather than by accumulating more notes.

## 7. Contradictions and tension in the evidence

| Apparent assumption | Primary evidence and contradiction | Interpretation / experiment |
|---|---|---|
| More repository instructions always help. | Gloaguen et al (Feb 2026) report context files often reduced task success and increased inference costs by over 20%; Lulla et al (Jan 2026, 10 repos/124 PRs) report median runtime -28.64%, output tokens -16.58%, comparable completion. [context][context] [context2][context2] | Different tasks, authorship/instruction quality, measurements; don't average numbers. Test owner-authored short rules, generated broad context, and sparse active view separately. |
| Persistent learned memory necessarily helps coding. | VibeMemBench (Sept 2026) direct verified history injection ~1.1–4.5 percentage points gains on 4/5 transfer solvers, all fewer steps; but 11/12 automatic systems/solver pairings failed to beat matched baseline. [memento][memento] | Selected tasks not representative of all repos; CIs/solver interactions matter. Anchor retrieved memory to current repo/task and explicit scope; compare retrieval to clean authoritative facts. |
| Agents have no way to remember old work. | Native Claude/Gemini sessions/checkpoints, Letta, OpenHands and LangGraph document durable memory or thread state. [gemini-save][gemini-save] [claude-mem2][claude-mem2] [letta][letta] [openhands][openhands] [langgraph][langgraph] | Session continuation can obviate same-vendor context reconstruction, but does not solve fresh clone/cross-vendor authority; don't overstate statelessness. |
| Longer context equals better orientation. | Lost in the Middle (2024) positional effects in retrieval tasks; Agent Skills and tool discovery favor progressive loading; LLMLingua shows possible compression. [lost][lost] [agentskills][agentskills] [mcp-toolcost][mcp-toolcost] [llmlingua][llmlingua] | Important to measure actual model/retrieval, keep authority exact and short. Compression can remove critical qualifiers. |
| Always more agent autonomy makes work faster. | Agentless 2024 structured non-agent pipeline vs interface-focused SWE-agent 2024; METR early 2025 RCT -19% productivity timing, 2026 changed experiment model; Anthropic 2026 mastery RCT. [agentless][agentless] [swe-agent-paper][swe-agent-paper] [metre][metre] [metr2][metr2] [anthropic-learning][anthropic-learning] | Neither invalidates automation; evaluate realistic task, human review, risk/skill, rework and cost. Benchmark gains on repair ≠ project governance benefit. |
| A checklist necessarily improves outcomes. | Haynes et al 2009 surgical checklist before-after study reported improvements; Urbach et al 2014 Ontario natural experiment found no statistically significant improvement in mortality/complications post checklist adoption; I-PASS 2014 intervention bundle positive. [checklist][checklist] [checklist-ontario][checklist-ontario] [ipass][ipass] | Different settings and implementation, not contradiction of all checklists. Don't import clinical effects. A focused decision/action checkpoint and real adoption quality matter; compare burden/benefit. |
| Distributed data merging solves coordination. | CRDTs merge edits automatically, but fencing discussion demonstrates stale lease holders may write after expiration. [crdt][crdt] [yjs][yjs] [lease][lease] | Convergence of data structure not same as one globally authorized active claim. Explicit conflict/authority or resource enforcement needed. |
| More provenance = more trust. | PROV models provenance; in-toto attests designated steps, SLSA distinguishes assurance levels, archives stress authenticity/reliability/integrity. [prov][prov] [in-toto][in-toto] [slsa][slsa] [nara][nara] | Signed event not automatically true or accepted; evidence may be stale/partial. State what claim actually supported and issuer authority. |
| A vendor/runtime surface is stable forever. | MCP July 2026 revision deprecates old roots/sampling/logging; Amp thread feature removal post; OpenTelemetry GenAI conventions moved and agent invocation spans marked Development; Beads storage/commands evolve. [mcp][mcp] [mcp-changelog][mcp-changelog] [amp][amp] [otelgen][otelgen] [otel-dev][otel-dev] [beads-main][beads-main] | Version-probe and pin adapter contract; no invariant depends on optional preview/experimental feature. |
| Native GitHub collaboration means native enforcement on all plans. | Protected branches/CODEOWNERS public/paid-private; Free personal private limited; linked issue branch preview; Apps separate permissions. [gitprotect][gitprotect] [codeowners][codeowners] [ghplans][ghplans] [ghbranches][ghbranches] [githubapp][githubapp] | Keep offline checking useful but honest about bypass. No extra write authority automatically granted. |

## 8. Gaps and unresolved research questions

No candidate meets all constraints and all ten jobs simultaneously out of the box. That negative finding is based on sampled primary docs and comparison, not proof such a product does not exist.

| Gap | Strongest partial solutions | What appears missing |
|---|---|---|
| Cross-agent portable canonical project memory with owner-locked intent and state/history in fresh ordinary clone | Beads, Backlog.md, Doorstop, Git/ADR, LangGraph/Graphiti | Portable typed facts plus explicit owner authority, scope and freshness, and independent runtime adapters. Many task stores require explicit DB/ref sync or models. |
| Low-token *truthful* orientation across vendors | FTS/symbol map, agent skills, selected context, memory benchmarks | No universally proven optimal representation. Need retrieval for current scope/ref and formal abstention when state incomplete. |
| Inline **guaranteed** prevention on GitHub Free private by an agent allowed unrestricted shell/owner credentials | Sandbox/hook/policy engine, token mediation, optional remote protections | Need actual trusted execution boundary. Hooks and normal CI are bypassable; free private native protections absent. This is not a problem a prompt can fix. |
| Exactly one globally active authoritative session during offline concurrency | CAS/fencing, single writer or server claim, CRDT merge for observations | Can't promise shared exclusivity without shared current authority or explicit offline restrictions. Test provisional branches vs blocking authoritative transitions. |
| Semantic detection of code that subtly conflicts with owner concept or non-goals | ArchUnit/Semgrep/predicate/evidence/STPA, human review, model-assisted critique | Inherently interpretive questions need an owner decision; path/symbol mapping only signals. Deterministic rule guard at known boundary, not complete intent understanding. |
| Complete reconstructible history of private issue/project state and offline test/PR data | Explicit snapshots/events Git notes/caches, git-bug/Fossil | Normal clone excludes remote metadata; webhook gaps, mutable records and unpushed work. Need deliberate export/observation envelopes and unknown state. |
| Objective evaluation of visual project evolution and certainty | Metro layout tools, process mining, uncertainty/HCI, native Projects | No verified end-to-end interactive map combining product hierarchy, ordered logical work, real status, variants, authority and uncertainty from multiple agents; layout tools don't carry needed semantics. |
| Reliable recording of negative attempts without busywork | DVC/MLflow/RO-Crate, old PR/diffs, preregistration | Agent must indicate hypothesis/why rejected when not derivable; no silent inference from closed branch. Need lightweight archive/receipt. |
| Minimal truthful provenance with privacy | PROV, CloudEvents, SLSA/in-toto, local logs | Deciding exactly what to preserve in repo vs local/private cache, redaction and retention. Full traces can leak secret code and prompts. |
| Actual Lattice-specific benefits | Adjacent empirical studies, synthetic fixture, benchmark methods | No direct independent controlled benchmark of Lattice on sequential real tasks/multiple agent vendors, owner intervention, drift, continuity and tokens. Establish paired baselines. |

## 9. Evaluation strategy, risks, and small local checks

### Proposed neutral qualification (owner-controlled)

1. **Select a fixed truth fixture**: two product areas; 12 tasks; two cross-area edges; a current active capability; one ambiguous decision, one known locked record, competing prototypes with one discarded; paused branch; tests on old/new SHA, conflict; one unknown private-repo relationship. Use real ordinary PRs only in disposable repo after owner authorization.
2. **Compare work store alternatives**: native GitHub plan vs current versioned Lattice files vs Beads vs Backlog.md vs git-bug/Doorstop/StrictDoc where sensible. Test initialization, offline cold boot, explicit data restore after fresh clone, dependency ready calculation, owner-authority conflict, migration/backup and visible unknowns. Don't install a candidate solely by popularity; inspect license/version and actual macOS compatibility.
3. **Compare agent contexts**: no learned memory, minimal deterministic fact query, existing native session resume, broader context files, optionally retrieval memory. Use paired same model/effort/task order randomized over sequential tasks; copied disposable state, no real secrets. Track total input/output/reasoning/cached tokens as provider reports, tool descriptions/output and API calls, wall time and human interventions, task correctness, drift, abandoned branches and source trace accuracy. Use LongMemEval and VibeMemBench/SWE-Bench-CL as design inspiration: test time, updates, abstention and real downstream results. [longmem][longmem] [memento][memento] [metatest][metatest]
4. **Permission tests independent of model quality**: for each runtime check startup, pre-tool, post-tool, stop, compact, crash and resume where implemented. Try unauthorized locked file edit, stale claim, direct-main attempt only dry-run/local mock, missing issue link, path escape, shell/API bypass in disposable environment. Distinguish rejection, detection, suggested correction and missed event. Existing normal PR mandates remain unchanged; never grant broad GitHub writes to improve a trial.
5. **Compare instrumentation**: minimal source/ID/time events vs full OTel/trace SDK, derive model-visible summary in code. Verify redaction, event dedupe, causal links, stale intervals, event gaps, no automated external export. Process mining trial: intentionally read a prior-SHA test result and skip agreed transition; actual vs planned route should reflect uncertainty/correction.
6. **Variant and handoff trials**: DVC/worktree experiment record, one portable manifest handoff, one receiver synthesis. Kill process, simulate offline, resume on second agent/vendor from fetched state. Check exact next task, owner decision open, choice reason and evidence without requiring logs to be copied verbatim.
7. **Visual test**: native GitHub board, generated simple graph, transit map and DSM companion. Ask real user/agent to find the active path, blocker owner, dependency impact, changes since prior view, variant choice, stale evidence. Record time, correctness, unknown handling and whether insight exceeds board; avoid decorative status counting.
8. **Adopt only earned mechanisms**: choose the simplest approach that covers actual jobs while respecting governance; owner decides any authority/storage migration.

### Local checks run during this research (not a prototype or production test)

- **Git ref CAS**: in a disposable temporary repo with Git 2.56.1, created two empty commits and a non-main custom trial ref; updated from expected old to new; attempted another update using stale old expected OID. Git rejected it (exit 128) and new ref remained unchanged. This verifies the documented local primitive in this environment, not distributed locking or owner authorization.
- **SQLite FTS5**: in-memory SQLite 3.55.0, three synthetic records (decision about seek controller, assumed seek cadence, unrelated arrangement editor). Query "seek" returned first two IDs, no model, no remote API. This tests availability of FTS5 in this environment, not relevance on real projects or macOS support in user's installed SQLite.
- All repositories/objects used for these checks were disposable; no writes to owner's GitHub repository or governance.

### Proposal for a tiny interoperability envelope

A **proposal** (illustrative JSON, not a required schema): keep an observation's original source, version and authority so a deterministic projector can serve both agents and visual. No model should produce what existing source supplies.

```json
{
  "event_id": "local:session-abc:12",
  "project": "repo-id",
  "subject": "CAP-05",
  "type": "test_observed",
  "actor": "agent-session-abc",
  "input_revision": "commit-sha",
  "authority_basis": "observation-only",
  "as_of": "2026-12-19T15:00:00Z",
  "value": {"result": "pass", "artifact_ref": "local://runs/run-42"},
  "confidence": "observed",
  "freshness": "sha-bound",
  "policy_version": "trusted-policy-sha"
}
```

Observe event (made cheaply from normal work), derive concise fact, advise if conflicting, independently validate current authority before mutation. An acceptance receipt is different event with appropriate owner role and explicit scope. An unknown/missing event is not “fail” or “pass.” Neither this formula nor clinical/supply-chain practice creates a mandatory verification or universal human gate.

## 10. Search method and coverage assessment

The taxonomy in §1 was constructed before targeted sources. Over 240 targeted search/open requests were issued across the branches, followed by source-specific checks. The scan used several rounds of independent web queries, following redirects and checking critical primary source details (current repo README, tool documentation, standards, paper abstract/results and official release dates). Broad search terms organized by domain:

| Branch | Exemplary search concepts | Coverage estimate / set-aside |
|---|---|---|
| Agent infrastructure | runtime hooks/pre-tool/session, checkpoint/compaction, ACP/A2A/MCP, stateful agent SDKs, portable skills, workspace managers | High breadth for major CLI ecosystems; actual plugin code and browser-agent runtime not tested, no absolute coverage of all agents. |
| Developer workflows and PM | distributed task graph/atomic claim, Markdown task manager, Git-integrated tracker, worktree, operation histories, requirements traceability | High candidate coverage; local installed Docker/agents/paid tools not tested; no claim of adoption ranking. |
| Memory/retrieval | indexed full-text and symbols, temporal graphs, local agent memory, context research, retrieval benchmarks | High variety; no vector DB benchmark or repeated task trials. Avoided vendor-specific cloud memory as core. |
| Build/repro science | reproducible build cache, experiment runs, preregistration, pipeline DAG, notebook/metadata manifests | High primary docs; no actual data science workload, no production build inputs. |
| Formal methods/security | policy decision engine, schema/graph validation, model checker, executable contract, authority, safety case, sandbox | High pattern coverage; no whole proof, complete threat model or actual macOS privilege qualification. |
| Distributed/data coordination | compare-and-swap, lease/fence, CRDT, event sourcing, durable workflows, offline replication | High principles; cross-machine failure injection not performed. |
| Observability/provenance | OpenTelemetry, GenAI conventions, tracing self host, event envelope, archival provenance, lineage, process mining | High vocabulary/tool breadth; no end-to-end actual telemetry data; pricing/host plans qualified only where documented. |
| Human factors/org/safety | I-PASS, SBAR, interruption resume cues, situation awareness, Toyota stop signals, WIP, constraints, checklist studies, incident review | Medium-high; sampled primary empirical/official sources; cross-discipline effects not generalized. Not legal/clinical/aviation advice. |
| Archives/law | BagIt, PROV, records management trustworthiness, evidence, identity/signatures | Medium; legal standards full text/case law compliance out of scope; no claim of admissibility. |
| HCI/cartography | metro map visualization, dynamic graph mental map, uncertainty, graph layout, model multiple views, matrix intersections | High breadth; no task/user validation or visual implementation. |
| Decision science | premortem, Cynefin, value of information, critical path, constraints | Medium; qualitative rather than financial optimization; no unsupported ROI. |
| Standards/interop | schema, events, task/tool protocols, requirements exchange, systems model | Medium-high; no full conformance test against exact SDK version. |
| Set aside | enterprise certification/ERP, general productivity SaaS, paid-only trackers, hosted private-agent marketplaces, broad medical/aviation protocols and blockchain | No strong reason to expand unless owner defines a new constraint or use case. |

**Access limitations:** Some search queries yielded no useful result (e.g., Oso, Dagster, Prefect, Renku in first pass, selected dbt/requirements and LlamaIndex query), so not presented as verified products. Some results were misleading mirrors/forks (Pi, Beads, BAML, AgentOps, Doorstop); followed official upstream/redirect and used official primary links for retained candidates. Sourcegraph docs robots exclusion was handled using its own dated SCIP governance announcement. The PARC domain lookup led to unrelated content; excluded and used the authors' 1999 paper mirror. The NEJM Ontario abstract retrieval was inaccessible through one route; PubMed primary abstract used instead. Some publisher full texts/figures/license/plan matrices couldn't be verified; cite accessible abstract/docs, do not pretend to read entire paper or test plan. No private account state, credentials, unpushed branches or owner files accessed. No external paid services required for the research. No full source audit/security approval of tools.

**Confidence:** High that candidate classes and cited documented mechanisms exist as checked; medium that the catalogue covers most useful domains for a solo developer; low for universal token savings, real personal repo entitlements for emerging features, current runtime hooks across installed versions/platforms and causal transfer from non-software domains. The purpose is discovery, not an exhaustive systematic review or final architecture. No independent adoption/usage counts where not explicitly cited. Some sources are 2026 preprints, product marketing or vendor reports, not validated intervention studies. A candidate may be mature as a mechanism but not mature as a particular implementation.

---

## Sources

All checked 2026-12-19. References are primary documentation/repositories, specifications, primary research (including preprints), author papers or institutional guidance. Dates shown in the report are paper/release/spec dates when verified, not guesses at original tool launch. Project star/install counts are visible retrieval-time signals, not independent evaluation of adoption. Links below are tied to factual claims in the catalogue and discussion. 


[a2a]: https://a2a-protocol.org/latest/topics/key-concepts/
[a2a-news]: https://www.linuxfoundation.org/press/linux-foundation-launches-the-agent2agent-protocol-project-to-enable-secure-intelligent-communication-between-ai-agents?trk=article-ssr-frontend-pulse_little-text-block
[acp]: https://agentclientprotocol.com/get-started/introduction
[agentless]: https://arxiv.org/abs/2407.01489
[agentops2]: https://github.com/AgentOps-AI/agentops
[agentsh]: https://github.com/canyonroad/agentsh
[agentskills]: https://agentskills.io/home
[aider]: https://aider.chat/docs/repomap.html
[alloy]: https://alloytools.org/faq/what_kind_of_analysis_does_the_alloy_analyzer_do.html
[amp]: https://ampcode.com/news/stick-a-fork-in-it
[andon]: https://global.toyota/en/company/plant-tours/production-system/
[anthropic-learning]: https://www.anthropic.com/research/AI-assistance-coding-skills?s=prompt+injection
[archunit]: https://www.archunit.org/userguide/html/000_Index.html?trk=public_post_comment-text
[artifact]: https://blog.github.com/changelog/2026-12-10-issue-artifacts-ga/
[assurance]: https://www.omg.org/spec/SACM/2.1/PDF#page=12
[astgrep]: https://ast-grep.github.io/
[aviation]: https://asrs.arc.nasa.gov/overview/confidentiality.html
[backlogmd]: https://github.com/MrLesk/Backlog.md/blob/main/MANIFESTO.md
[backstage]: https://backstage.io/docs/features/software-catalog/well-known-relations/
[bagit]: https://www.rfc-editor.org/rfc/rfc8493.html
[baml]: https://github.com/BoundaryML/baml
[bazel-current]: https://bazel.build/remote/caching
[beads-main]: https://github.com/gastownhall/beads
[beads-real]: https://github.com/gastownhall/beads/discussions/2301
[bubblewrap]: https://github.com/containers/bubblewrap/blob/main/README.md
[c4]: https://c4model.com/
[cap]: https://www.w3.org/TR/vc-data-model/
[carto]: https://pubmed.ncbi.nlm.nih.gov/20498505/
[cas]: https://git-scm.com/docs/git-update-ref.html
[casbin]: https://v3.casbin.org/docs/overview
[cedar]: https://docs.cedarpolicy.com/
[checklist]: https://www.nejm.org/doi/full/10.1056/NEJMsa0810119
[checklist-ontario]: https://pubmed.ncbi.nlm.nih.gov/24620866/
[checklist2]: https://www.nejm.org/doi/abstract/10.1056/NEJMsa1308261
[claude]: https://code.claude.com/docs/en/hooks
[claude-long]: https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
[claude-mem2]: https://code.claude.com/docs/en/memory
[claude-perm]: https://code.claude.com/docs/en/how-claude-code-works?_rsc=1tg4o
[cloudevents]: https://cloudevents.io/?trk=public_post_comment-text
[cloudevents2]: https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md
[codeowners]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners?source=post_page-----3d2e7fe76f57---------------------------------------
[codex]: https://learn.chatgpt.com/docs/hooks
[cognitive]: https://www.interruptions.net/literature/Trafton-HFES05.pdf#page=1
[comby]: https://comby.dev/docs/overview
[conftest]: https://www.conftest.dev/documentation/
[context]: https://arxiv.org/abs/2602.11988
[context2]: https://arxiv.org/abs/2601.20404
[continue]: https://docs.continue.dev/customize/rules
[crdt]: https://automerge.org/automerge-classic/
[critical]: https://amturing.acm.org/pdf/BachmanTuringTranscript.pdf#page=13
[ctags]: https://docs.ctags.io/en/stable/index.html
[cuelang]: https://cuelang.org/docs/
[cynefin]: https://thecynefin.co/about-us/about-cynefin-framework/
[cytoscape]: https://blog.js.cytoscape.org/2020/05/11/layouts/
[d3]: https://d3js.org/d3-hierarchy
[dbt]: https://docs.getdbt.com/reference/node-selection/state-selection?version=1.12
[depcruiser]: https://github.com/sverweij/dependency-cruiser
[devcontainer]: https://containers.dev/overview
[distributedcog]: https://mitpress.mit.edu/9780262581462/cognition-in-the-wild/
[dolt2]: https://github.com/dolthub/dolt
[doorstop]: https://github.com/doorstop-dev/doorstop
[dsm]: https://dsmweb.org/introduction-to-dsm/
[dspy]: https://dspy.ai/current/getting-started/program-dont-prompt/
[dvc]: https://doc.dvc.org/start/experiments/experiment-pipelines
[dvc2]: https://doc.dvc.org/command-reference/exp/apply
[elk]: https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html
[eventstore]: https://learn.microsoft.com/azure/architecture/patterns/event-sourcing
[evidence]: https://cyclonedx.org/capabilities/attestations/
[fmea]: https://asq.org/quality-resources/fmea
[foraging2]: https://attachments.are.na/29042871/7fad202b560b6594a885b275aded29f9.pdf?1719413654=#page=2
[fossil]: https://fossil-scm.org/home/doc/fossil-as-blockchain/www/index.wiki
[fowler]: https://martinfowler.com/bliki/StranglerFigApplication.html
[fracas]: https://www.acq.osd.mil/asds/ps/docs/lclwd/Technical_Report_for_Tier_2_LCL_Competency_Model.pdf#page=16
[gemini]: https://geminicli.com/docs/hooks/?trk=article-ssr-frontend-pulse_x-social-details_comments-action_comment-text
[gemini-policy]: https://geminicli.com/docs/cli/checkpointing/
[gemini-save]: https://geminicli.com/docs/cli/session-management/
[gerrit]: https://gerrit-review.googlesource.com/Documentation/user-changeid.html
[ghbranches]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-a-branch-for-an-issue
[ghplans]: https://docs.github.com/en/get-started/learning-about-github/githubs-plans
[gitbis]: https://git-scm.com/docs/git-bisect.html
[gitbug]: https://github.com/git-bug/git-bug
[githubapp]: https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app
[githubroadmap]: https://github.com/github/roadmap/labels
[githubwebhook]: https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks
[gitoftheseus]: https://github.com/erikbern/git-of-theseus
[gitprotect]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
[gitrr]: https://git-scm.com/docs/git-rerere
[gitwork]: https://git-scm.com/docs/git-worktree
[gource]: https://gource.io/
[graph]: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.topological_generations.html
[graphviz]: https://graphviz.org/docs/layouts/dot/
[gtd]: https://store.gettingthingsdone.com/wp-content/uploads/2025/04/GTD_Paper_Organizers_SAMPLE.pdf#page=7
[hypothesis]: https://hypothesis.readthedocs.io/en/latest/healthchecks.html
[immudb]: https://github.com/codenotary/immudb/blob/master/README.md
[in-toto]: https://in-toto.io//docs/getting-started/
[incident]: https://response.pagerduty.com/training/incident_commander/
[ipass]: https://www.nejm.org/doi/abs/10.1056/NEJMsa1405556
[issueops]: https://github.blog/engineering/issueops-automate-ci-cd-and-more-with-github-issues-and-actions/
[jj]: https://jj-vcs.github.io/
[jj-op]: https://docs.jj-vcs.dev/latest/operation-log/
[jsonl]: https://jsonlines.org/?trk=cndc-detail
[jsonschema]: https://json-schema.org/specification?session_ref=direct
[jupyter]: https://jupyter.org/
[just]: https://github.com/casey/just
[kanban2]: https://kanbanguides.org/the-kanban-guide/
[langfuse]: https://langfuse.com/resources/engineering/clarifications
[langgraph]: https://docs.langchain.com/oss/python/langgraph/persistence
[lease]: https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
[letta]: https://docs.letta.com/v1-sdk/memory/memory-blocks?trk=article-ssr-frontend-pulse_little-text-block
[litestream]: https://litestream.io/how-it-works/
[llmlingua]: https://aclanthology.org/2023.emnlp-main.825/
[localfirst]: https://www.inkandswitch.com/essay/local-first/
[logseq]: https://github.com/logseq/logseq/releases?ref=its-foss
[longmem]: https://arxiv.org/abs/2410.10813
[lost]: https://aclanthology.org/2024.tacl-1.9/
[lsif]: https://sourcegraph.com/blog/the-future-of-scip
[macaroon]: https://research.google/pubs/macaroons-cookies-with-contextual-caveats-for-decentralized-authorization-in-the-cloud/
[mcp]: https://modelcontextprotocol.io/specification/2026-07-28/basic
[mcp-changelog]: https://blog.modelcontextprotocol.io/posts/2026-07-28/
[mcp-toolcost]: https://www.anthropic.com/research/advanced-tool-use
[mem0]: https://github.com/mem0ai/mem0/blob/main/docs/cookbooks/companions/local-companion-ollama.mdx
[memento]: https://arxiv.org/abs/2609.23570
[memgpt]: https://arxiv.org/abs/2310.08560
[mental]: https://www.sciencedirect.com/science/article/pii/S107158191300102X
[mermaid]: https://mermaid.js.org/syntax/stateDiagram.html
[metatest]: https://arxiv.org/abs/2507.00014
[metr2]: https://metr.org/blog/2026-02-24-uplift-update/?trk=public_post_comment-text
[metre]: https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf#page=1
[metroviz]: https://github.com/rstockm/Metroviz
[mise]: https://mise.jdx.dev/tasks/
[mlflow]: https://www.mlflow.org/docs/latest/ml/tracking/tutorials/local-database/
[nara]: https://www.archives.gov/files/records-mgmt/training/ka1-guide.pdf#page=92
[nextflow2]: https://docs.seqera.io/nextflow/cache-and-resume
[nix]: https://reproducible.nixos.org/
[ooda]: https://www.airuniversity.af.edu/LinkClick.aspx?fileticket=9GFnC0rLAt8%3D#page=2
[opa]: https://www.openpolicyagent.org/docs/philosophy
[openai-agents]: https://openai.github.io/openai-agents-python/tracing/?trk=public_post_comment-text
[opencode]: https://opencode.ai/docs/build/plugins/server
[openhands]: https://docs.openhands.dev/sdk/arch/conversation
[openlineage]: https://openlineage.io/docs/spec/facets/
[openllmetry]: https://github.com/traceloop/openllmetry/blob/main/packages/opentelemetry-instrumentation-langchain/README.md
[org]: https://orgmode.org/manual/Using-capture.html
[osf]: https://www.cos.io/initiatives/prereg
[osf2]: https://www.cos.io/initiatives/registered-reports
[otel]: https://opentelemetry.io/docs/specs/semconv/
[otel-dev]: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-invoke-agent.md
[otelagent]: https://opentelemetry.io/docs/specs/semconv/configuration/version-selection/
[otelgen]: https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans/
[outlines]: https://github.com/dottxt-ai/outlines/blob/main/llm.txt
[pact]: https://docs.pact.io/?trk=public_profile__reactions-text
[parnin]: https://chrisparnin.me/pdf/parnin-sqj11.pdf#page=1
[phoenix]: https://arize.com/docs/phoenix
[pi-ext]: https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/extensions.md
[pi-main]: https://github.com/earendil-works/pi
[pijul]: https://pijul.org/manual/conflicts.html
[plantuml]: https://plantuml.com/en/state-diagram
[pm4py]: https://processintelligence.solutions/pm4py?trk=article-ssr-frontend-pulse_little-text-block
[policy]: https://github.com/bridgecrewio/checkov/blob/main/docs/1.Welcome/What%20is%20Checkov.md
[precommit]: https://pre-commit.com/hooks.html?trk=public_post_comment-text
[premortem]: https://hbr.org/2007/09/performing-a-project-premortem
[procm]: https://www.processmining.org/conformance.html
[promptfoo]: https://www.promptfoo.dev/docs/intro/
[prov]: https://www.w3.org/TR/prov-o/
[quarto]: https://quarto.org/docs/projects/code-execution.html
[radicle2]: https://radicle.dev/
[rags]: https://arxiv.org/abs/2303.12570
[ralph]: https://ghuntley.com/bio/
[reactflow]: https://reactflow.dev/
[repro]: https://reproducible-builds.org/docs/definition/
[reqif]: https://www.omg.org/reqif/
[ripgrep]: https://github.com/BurntSushi/ripgrep/blob/master/README.md?plain=1
[rocrate-current]: https://www.researchobject.org/ro-crate/specification/1.3/index.html
[rocrate2]: https://www.researchobject.org/ro-crate/specification/1.2/index.html
[sacred]: https://github.com/IDSIA/sacred
[safety]: https://psas.scripts.mit.edu/home/get_file1.php?name=STPA_Handbook.pdf#page=1
[sandbox]: https://docs.docker.com/engine/security/rootless?trk=public_post_comment-text
[sbar]: https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/sbar.html
[schemaeval]: https://github.com/openai/evals
[schemat]: https://schemathesis.readthedocs.io/en/stable/
[scxml2]: https://www.w3.org/TR/scxml/
[sdd]: https://github.com/Fission-AI/OpenSpec/blob/main/docs/faq.md?plain=1
[seatbelt]: https://github.com/openai/codex/blob/main/codex-rs/sandboxing/src/manager.rs
[semgrep]: https://semgrep.dev/products/community-edition/
[serena]: https://github.com/oraios/serena/blob/main/.serena/memories/project_structure.md
[shacl]: https://www.w3.org/TR/shacl/
[shneid]: https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Shneiderman-TheEyesHaveIt.pdf#page=1
[sigstore]: https://docs.sigstore.dev/cosign/signing/overview/
[situational]: https://journals.sagepub.com/doi/epdf/10.1518/001872095779049543
[slsa]: https://slsa.dev/spec/v1.2/build-track-basics
[snakemake]: https://snakemake.readthedocs.io/en/stable/tutorial/basics.html
[sqlite]: https://www.sqlite.org/fts5.html
[sre]: https://sre.google/resources/practices-and-processes/incident-management-guide/
[stately]: https://prod.stately.ai/docs/xstate/v6/statecharts
[sterile]: https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_125-1A.pdf#page=47
[strictdoc]: https://github.com/strictdoc-project/strictdoc/blob/main/README.md
[structurizr]: https://docs.structurizr.com/
[swarm]: https://github.com/gastownhall/gastown
[swe-agent-paper]: https://arxiv.org/abs/2405.15793
[sweagent]: https://swe-agent.com/latest/usage/cli/
[swebench]: https://www.swebench.com/SWE-bench/faq/
[swebenchpaper]: https://arxiv.org/abs/2310.06770
[sysml]: https://www.omg.org/sysml/SysML-2.htm?template=optics
[tantivy]: https://github.com/quickwit-oss/tantivy
[taskdep]: https://taskwarrior.org/docs/urgency/
[taskgithub]: https://github.com/MrLesk/Backlog.md
[taskmaster]: https://github.com/eyaltoledano/claude-task-master/blob/main/docs/task-structure.md
[taskwarrior]: https://taskwarrior.org/docs/sync/
[taskwarrior2]: https://github.com/GothenburgBitFactory/taskwarrior/releases
[temporal]: https://docs.temporal.io/temporal
[tla]: https://lamport.azurewebsites.net/pubs/yuanyu-model-checking.pdf#page=3
[toc]: https://www.tocico.org/resource/collection/A777520B-23CC-4655-82DA-CC8FD5D7BCAC/Schragenheim%2C_Eli_Basic_Supply_Chain_TOCICO_v1-FINAL2.pdf#page=8
[transitive]: https://github.com/conveyal/transitive.js/
[tree]: https://tree-sitter.github.io/tree-sitter/
[uncertainty]: https://pubmed.ncbi.nlm.nih.gov/31425093/
[upset]: https://upset.app/
[valueinfo]: https://pmc.ncbi.nlm.nih.gov/articles/PMC4578443/
[w3cprov]: https://www.w3.org/TR/prov-dm/diff.html
[yjs]: https://docs.yjs.dev/
[zep]: https://github.com/getzep/graphiti/blob/main/README.md
[zettel]: https://zettelkasten.de/atomicity/guide/
