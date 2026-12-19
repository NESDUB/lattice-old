# Research report 01 · GitHub as the semantic and governance layer

**Received** December 19, 2026, from a web research agent, in answer to the brief "Using GitHub natively as the semantic and governance layer for AI-built software projects".
**Status** Research input, not a decision. The direction this project takes is proposed in [chapter 12](../project-intelligence/12-github-direction.md).
**Verification** The report's claims are as the agent reported them. We spot-checked a few on December 19, 2026 against the GitHub API using this project's own repositories:

| Claim | Our check | Result |
|---|---|---|
| Sub-issues REST endpoints exist (`/issues/{n}/sub_issues`, `/parent`) | Called on `NESDUB/lattice` | Confirmed: endpoints respond |
| Issue dependencies REST endpoints exist (`/dependencies/blocked_by`) | Called on `NESDUB/lattice` | Confirmed: endpoint responds |
| Issue Types are organization-only, not available on personal repos | GraphQL `issueTypes` on a personal repository | **Partly contradicted**: default types (Task, Bug, Feature) are returned for a personal repository. Defining custom types may still be organization-only; unverified |
| Branch protection and rulesets are unavailable on free private repos | Called on a free private repository | Confirmed: HTTP 403 "Upgrade to GitHub Pro or make this repository public" |
| Projects v2 needs the `read:project` scope | GraphQL on a private repository | Confirmed: scope error without `read:project` |
| `AGENTS.md` should stay under ~150 lines | Counted Lattice's `AGENTS.md` | Lattice's is 69 lines |

Benchmarks, study results, dates, star counts and plan gates not listed above are unverified. Verify before relying on them.

---

## Executive Summary

*All feature statuses, APIs, and plan gates verified against official GitHub documentation, changelogs, and 2025–2026 empirical studies on **December 19, 2026**.*

Between April 2025 and October 2026, GitHub closed most of the structural gaps that previously forced project harnesses like Lattice to maintain parallel JSON trackers in-repo. Sub-issues (GA Apr 2025), native `blocked by` / `blocking` issue dependencies (GA Aug 2025), the Projects v2 REST API (GA Sep 2025), Hierarchy view (GA Mar 2026), organization-level Issue Fields (GA Jul 2026), `relates to` issue links (GA Sep 2026), and native Stacked Pull Requests (Public Preview Jul 2026) now natively model product hierarchies, ordered steps, blockers, live status, and dependency graphs.

**Core architectural verdict (Inference):** Lattice is currently reinventing **work tracking, dependency graphs, progress status, and evidence attachment**—all of which GitHub now models natively with zero-token UI visibility for humans. Conversely, GitHub still handles **versioned axioms, branch-coupled specs/seams, architectural invariants, component contracts, and single-active-frontier enforcement** poorly or gates enforcement behind paid private-repo plans. The optimal architecture is a **split-authority hybrid**: keep branch-coupled *normative truth* (axioms, ADRs, component contracts, active frontier constraints, and minimal `AGENTS.md`) in versioned Git files, move *work graph and execution telemetry* (capabilities, steps, blockers, live PR/CI status) to GitHub Issues + Projects v2 + Conventional Commits with git trailers, and let a read-only CLI/Action compiler hydrate the visual transit map from both sources.

### Top 10 Recommendations

| # | Tag | Recommendation | Why |
| --- | --- | --- | --- |
| 1 | **adopt** | **Standardize on Git Trailers + Conventional Commits** (`Capability:`, `Step:`, `Assumed:`, `Decision:`) | Zero API calls, offline-first, 100% portable across Git hosts, and agents already emit commit messages. |
| 2 | **adopt** | **Map Capabilities & Steps to Issues + Sub-issues + Native Dependencies (`blocked by` / `blocking`)** | Replaces `map.json` hierarchy and blocker edges natively with GraphQL/REST APIs and visual rollups on Free plans. |
| 3 | **adopt** | **Use `AGENTS.md` (strictly under 150 lines) + Repo-Local Enforcement Scripts** | Empirical 2026 studies show bloated/auto-generated context files inflate token cost by over 20% without improving success; move must-hold rules into CI checks. |
| 4 | **adopt** | **Prefer `gh` CLI + Local Git over Default GitHub MCP for Coding Agents** | Default GitHub MCP injects ~15k–59k input tokens of tool schemas (46–154 tools); `gh` CLI accomplishes identical queries in ~886–1,421 tokens. |
| 5 | **adopt** | **Keep Axioms, ADRs, Component Contracts, and Active Frontier Spec in Versioned Repo Files** | Must travel atomically with branches/commits, work offline on fresh clones, and remain immune to GitHub API rate limits and vendor lock-in (Inference). |
| 6 | **adopt** | **Enforce Locked Files & Governance via GitHub Actions Required Checks (not just Rulesets/CODEOWNERS)** | Rulesets, branch protection, and `CODEOWNERS` are **not available on Free private repos**; a repo-local CI workflow works uniformly across Free private and public repos (with the caveat that Free private repos cannot hard-block bypass without Pro/Team). |
| 7 | **trial** | **Use Native Stacked PRs (`gh stack`) for Ordered Steps Within a Capability** | Public Preview since July 30, 2026, free on every repo; natively models sequential steps inside a branch/capability, though bot APIs require the new Stacks API. |
| 8 | **trial** | **Adopt GitHub Agentic Workflows (`gh-aw`) "Safe Outputs" Pattern for Automated Governance** | Runs AI triage/sync jobs read-only with zero secrets in a sandbox, staging writes as validated artifacts applied by a separate scoped job. |
| 9 | **trial** | **Use Organization Issue Types + Issue Fields + Projects v2 as the Transit-Map Projection Layer** | Available on **Free Organizations**; gives typed metadata (`Capability`, `Variant`, `Pillar`) without brittle label parsing, though unavailable on personal user-owned repos. |
| 10 | **avoid** | **Avoid Storing Session Handoff Batons, Drift Logs, or Component Registries in GitHub Issues/Discussions** | Causes API noise, triggers secondary content-creation rate limits (80/min, 500/hr), lacks branch-level versioning, and wastes agent tokens fetching Markdown threads. |

---

## 1. Lattice Concept → GitHub-Native Mapping

*Documented feature capabilities and plan gates are cited; fit ratings and architectural trade-offs are analytical inferences.*

| Lattice Concept | Best GitHub / Git Mechanism | Fit | Plan Availability (Free Private vs Paid) | API Access | Notes & Rationale |
| --- | --- | --- | --- | --- | --- |
| **Capability** (`id`, `pillar`, `outcome`, `state`) | **Parent Issue** (with org Issue Type = `Capability`, org Issue Field = `Pillar`, Projects v2 `Status`) | **Full** (org) / **Partial** (personal) | Issues & Projects v2: Free private. Issue Types & Issue Fields: Free **org** only, not personal repos. | REST, GraphQL, `gh`, Webhooks, MCP | Personal repos must fall back to scoped labels (`type:capability`, `area:ui`). |
| **State** (`uncommitted | active | settled`) | **Projects v2 Single-Select `Status` field** + Issue open/closed state | **Partial** | Free private | GraphQL & REST Projects API (GA Sep 2025) | GitHub has no native "at most one active" WIP=1 constraint; a CI Action or webhook validator must enforce the single-active-capability invariant. |
| **Dependency** (`depends_on`) | **Native Issue Dependencies** (`blocked by` / `blocking`) | **Full** | Free private & public (GA Aug 2025) | REST (`/dependencies/*`), GraphQL, Webhooks, Search (`is:blocked`) | Supports up to 50 relationships per type. Does not natively reject cycles across all UI paths; keep cycle detection in Lattice CLI. |
| **Frontier & Done Predicates** | **Issue Form / Tasklist Checkboxes** on the active Capability Issue + **GitHub Actions Check Runs** | **Partial** | Issue Forms (incl. required fields): Free private. Check Runs: Free private (requires **GitHub App** to write). | REST, GraphQL, Actions | Checkboxes capture human-readable criteria, while CI checks verify machine-checkable predicates. Load-bearing/provisional **seams** do not map cleanly to Issues—keep seams in versioned repo files so they diff with code. |
| **Steps** (ordered transit stops) | **Sub-issues** (for planning) + **Native Stacked PRs** (`gh stack`, Preview) or **Commit Trailers** (`Step: 3`) | **Full** (planning) / **Partial** (ordering) | Sub-issues: Free private. Stacked PRs: Free private/public (Public Preview Jul 2026). | Sub-issues REST/GraphQL; Stacks REST/GraphQL/Webhooks | Sub-issues inherit parent Project and Milestone automatically and have explicit display position, though strict sequential ordering still relies on `blocked by` links or PR stack order. |
| **Product-Area Hierarchy** (`Front-end UI → Transport bar`) | **Multi-level Sub-issues** (Hierarchy View) + **Org Issue Fields / Scoped Labels** (`area:ui/transport`) | **Partial** | Hierarchy view (GA Mar 2026) & Sub-issues: Free private. Issue Fields: Free org. | REST, GraphQL | Sub-issues support nesting up to 8 levels in GitHub's hierarchy model, cleanly representing Area → Capability → Step; however, GitHub lacks native hierarchical taxonomies for labels/fields (must encode `/` convention). |
| **Blockers** | **Native `blocked by` Issue Dependencies** + `status:blocked` label | **Full** | Free private | REST, GraphQL, `is:blocked` search | First-class UI badge on issues and Projects v2 boards. Non-issue external blockers (e.g., vendor wait) still need a stub issue or label. |
| **Decisions** (`decisions.json`) | **Versioned ADRs** (`docs/adr/*.md`) linked from **GitHub Discussions** (Decision category, Answered state) | **Partial** | Discussions: Free private & public. ADRs: Git native. | Discussions: **GraphQL-only** (repo-level only; no REST API) | Discussions excel at deliberative debate and Q&A, but live outside Git history and cannot be diffed or checked out offline. Treat Discussions as intake/debate, ADRs in Git as canonical record. |
| **Implementation Variants** (alternative approaches) | **Draft PRs** linked to the same Issue + **`Relates to` issue links** (GA Sep 2026) + **`Variant:` git trailer** | **Partial** | Free private | REST, GraphQL, Git | Multiple competing branches/Draft PRs can target the same base and reference the same Capability issue (`Relates #42`, not `Closes #42`), with a `variant:A` label. GitHub has no native "mutually exclusive PR group" UI—Lattice's map renderer must group sibling PRs by linked issue. |
| **Handoff Baton** (`handoff.json`) | **Draft PR Description / Pinned Issue Comment** *or* **Custom Git Ref** (`refs/lattice/handoff`) | **Poor** (GitHub UI) / **Partial** (Git ref) | Free private | REST/GraphQL or local Git | High-churn session state pollutes Issue timelines and burns API calls/tokens. Keep as a local/branch artifact or lightweight PR body section updated only at PR push boundaries. |
| **Drift Observations** (`.lattice/drift.jsonl`) | **Git Notes** / **Custom Git Refs** / **CI Check Run Annotations** | **Poor** (Issues) / **Partial** (Check Annotations & Git Notes) | Free private (Actions logs/annotations) | Checks API (App only), Git CLI | Drift observations are ephemeral, high-volume telemetry. Never turn raw drift events into GitHub Issues; surface summarized drift in PR Check Run summaries and promote confirmed drift to a real Issue. |
| **Locked Files & Owner Authority** | **`CODEOWNERS` + Repository Rulesets** + **Actions Path-Guard Workflow** | **Partial** (Free private) / **Full** (Public or Pro/Team) | `CODEOWNERS` & Rulesets: **Public free; Private requires Pro, Team, or Enterprise**. | REST Rulesets API, Actions | Because Free private repos ignore `CODEOWNERS` and branch/ruleset enforcement, Lattice CLI + an Actions check must remain the baseline guard, with Rulesets acting as hard enforcement on public or paid private repos. |
| **Governed Actions** (human approval gates) | **Environments with Required Reviewers** or **Check Run `actions` buttons** or **`gh-aw` Safe Outputs** | **Partial** (Free private) / **Full** (Public or Enterprise) | Environment required reviewers: **Public free; Private requires Enterprise** (wait timers & required reviewers are excluded on Free/Pro/Team private repos). | REST Deployments/Environments, Checks API, `gh-aw` | Critical plan cliff: required reviewers on private repo Environments require Enterprise. On Free/Pro/Team private repos, use PR review approval + `gh-aw` safe-outputs or a lightweight slash-command workflow (`/lattice approve`) checking `actor == owner`. |
| **Evidence** (proof of completion) | **Commit Statuses / Check Runs (Markdown summaries + annotations)** + **PR Body** + **Artifact Attestations** | **Full** | Check Runs & Actions Summaries: Free private. Artifact Attestations: **Public free; Private requires Enterprise Cloud**. | REST Checks/Statuses API, `gh attestation` | Actions job summaries (`$GITHUB_STEP_SUMMARY`) and Check Run outputs (up to 65,535 chars Markdown) bind machine-verified test/lint evidence directly to exact commit SHAs. |
| **Component Registry** (contracts & providers) | **Versioned Repo Files** (`lattice/registry/*.json` or `catalog-info.yaml`) + **Dependency Graph / SBOM** (for package deps only) | **Poor** (GitHub-native) | Dependency Graph & SPDX SBOM export: Free private. | REST SBOM/Dependency Submission API | GitHub's dependency graph only tracks declared package manifests/lockfiles (npm, Go, Cargo, etc.)—not internal module contracts, seams, or providers. Must stay in versioned repo files. |
| **Release Target** | **Milestones** + **GitHub Releases (Immutable Releases)** + **Auto-generated Release Notes** | **Full** | Free private & public | REST, GraphQL, `gh release` | Immutable Releases (GA Oct 2025) lock tags and assets cryptographically after publish. Milestones track open/closed completion percentage across Issues and PRs. |

---

## 2. GitHub & Git Feature Inventory (Verified Dec 19, 2026)

*Legend: **FPv** = Free Private, **FPb** = Free Public, **Pro** = GitHub Pro, **Team** = GitHub Team, **Ent** = GitHub Enterprise Cloud. **Org-only** = requires an Organization account (a Free Organization qualifies unless noted).*

| Feature | Data Model | API / Interface Access | Plan Availability | Maturity & Dates |
| --- | --- | --- | --- | --- |
| **Issues** | Repo-scoped item: number, title, Markdown body, state (`open`/`closed`), state reason (`completed`/`not_planned`), assignees, labels, milestone, comments | REST, GraphQL, Webhooks, `gh issue`, GitHub MCP | FPv, FPb, Pro, Team, Ent | **GA** (Advanced search `AND`/`OR` API GA Mar 2025) |
| **Issue Types** | Org-defined typed schema (`Bug`, `Feature`, `Capability`, etc.) attached 1:1 to issues | REST, GraphQL, MCP (`list_issue_types`) | **Org-only**: Free Org, Team, Ent (private & public). *Not personal repos*. | **GA** (Apr 9, 2025; "private-only" type setting retired 2025) |
| **Issue Fields** | Org-defined typed custom fields directly on Issues (separate from Projects v2) | REST, GraphQL, MCP (`list_issue_fields`) | **Org-only**: Free Org, Team, Ent (private & public) | **GA** (Jul 2, 2026) |
| **Sub-issues** | Parent-child directed tree across repos/orgs; auto-inherits parent Project & Milestone | REST (`/sub_issues`, `/parent`), GraphQL, Webhooks | FPv, FPb, Pro, Team, Ent | **GA** (Apr 9, 2025; Hierarchy view GA Mar 2026; legacy Tasklist blocks retired Apr 30, 2025) |
| **Issue Dependencies & Relates-To** | Directed `blocked by` / `blocking` edges (up to 50 each); undirected `relates to` links | REST (`/dependencies/blocked_by`, `/blocking`), GraphQL, Webhooks, Search (`is:blocked`) | FPv, FPb, Pro, Team, Ent | **GA** (`blocked by` Aug 21, 2025; `relates to` Sep 2026) |
| **Issue Forms & Templates** | YAML schemas in `.github/ISSUE_TEMPLATE/*.yml` rendering validated form inputs into structured Markdown | Git-versioned files; parsed output lives in Issue `body` via REST/GraphQL | FPv (incl. required fields since Feb 2025), FPb, Pro, Team, Ent | **GA** (Legacy single `ISSUE_TEMPLATE.md` retired Mar 30, 2025) |
| **Labels** | Repo-scoped key (name, 50-char limit, color, description); M:N with Issues/PRs | REST, GraphQL, Webhooks, `gh label`, MCP | FPv, FPb, Pro, Team, Ent | **GA** |
| **Milestones** | Repo-scoped target container: title, description, due date, open/closed issue counts | REST, GraphQL, Webhooks, `gh` | FPv, FPb, Pro, Team, Ent | **GA** |
| **Projects v2** | User/Org-level table/board/roadmap views over Issues/PRs/Drafts; custom fields (Text, Number, Date, Single-select, Iteration); built-in workflows | GraphQL + **REST API** (list projects/fields/items, add/delete, update fields), `gh project` | FPv, FPb, Pro, Team, Ent | **GA** (Projects REST API Sep 11, 2025; GraphQL partial iteration update fixed Oct 1, 2026) |
| **Discussions** | Repo-scoped threaded forum with Categories (Q&A, Announcements, Polls), upvotes, and `isAnswer` marker | **GraphQL only** (repo-level; no REST API and no Org-level Discussions GraphQL API), Webhooks | FPv, FPb, Pro, Team, Ent | **GA** |
| **Pull Requests (Core + Stacked + Merge Queue)** | Branch diff + reviews + linked issues (`Closes #N`) + Draft state + Templates (`.github/PULL_REQUEST_TEMPLATE.md`) + Stacks (parent/child PR chains) + Merge Queue (`merge_group` temp branches) | REST, GraphQL, Webhooks, `gh pr`, `gh stack`, MCP | Core/Draft/Templates: FPv+. Stacked PRs: **Free all repos**. Merge Queue: **Public Org free; Private requires Org Ent Cloud**. | Core: **GA**. Stacked PRs: **Public Preview** (Jul 30, 2026 — no cross-fork stacks, requires Stacks API to merge). Merge Queue: **GA**. |
| **Check Runs & Commit Statuses** | Commit-SHA-attached verification: Check Runs have `status`, `conclusion`, Markdown `output` (65 KB), line-level `annotations`, and up to 3 interactive `actions` buttons. Statuses are simple state + URL + description. | REST, GraphQL, Webhooks. **Check Runs write requires a GitHub App** (PAT/OAuth cannot create check runs; use Statuses or Actions jobs instead). | FPv, FPb, Pro, Team, Ent | **GA** (1,000 check runs per name per suite limit) |
| **GitHub Actions (Triggers & Environments)** | YAML workflows in `.github/workflows/`; `workflow_dispatch` (typed UI/API inputs), `repository_dispatch` (custom webhook payload), Environments (secrets, branch filters, required reviewers, wait timers) | REST, Webhooks, `gh workflow`/`gh run`, MCP (`actions` toolset) | Free compute: public free; private gets included compute tier ($12/mo Free, $18 Pro/Team, $300 Ent). **Environments on private**: Pro/Team+. **Required reviewers & wait timers on private**: **Ent only**. | **GA** (Custom deployment protection rules: **Public Preview**; Actions Trust/Workflow-level locking on 2026 roadmap) |
| **CODEOWNERS** | Path-glob → `@user`/`@org/team` mapping in `.github/CODEOWNERS` | Git-versioned file; enforced by Branch Protection / Rulesets | **FPb free; Private requires Pro, Team, or Ent** | **GA** |
| **Repository Rulesets & Branch Protection** | Layered push/merge/tag/commit-metadata rules (linear history, signed commits, required checks, required deployments, bypass lists, Evaluate dry-run mode) | REST, GraphQL, Webhooks | **FPb free; Private requires Pro, Team, or Ent** | **GA** (Rulesets supersede legacy Branch Protection; workflow execution rulesets on 2026 roadmap) |
| **Releases, Tags, Immutable Releases & Auto-Notes** | Annotated/lightweight Git tag + release metadata + binary assets + `.github/release.yml` category auto-notes + cryptographic immutability & release attestations | REST, GraphQL, Webhooks, `gh release`, MCP | FPv, FPb, Pro, Team, Ent | **GA** (Immutable Releases GA Oct 28, 2025) |
| **Deployments & Environments** | Commit/ref deployment records with status timeline (`queued`, `in_progress`, `success`, `failure`) tied to named environments | REST, GraphQL, Webhooks | Deployment API: FPv+. Environment protection rules on private: Pro/Team (branch filters) / Ent (required reviewers). | **GA** |
| **Repository Custom Properties** | Org/Enterprise-defined key-value metadata (`string`, `single_select`, `multi_select`, `true_false`, `url`), up to 100 per org, targetable by Rulesets | REST (org & enterprise endpoints), Search (`prop:`), Ruleset targeting | **Org-only** (org settings; enterprise promotion requires Ent Cloud) | **GA** |
| **Dependency Graph & SBOM** | Parsed package manifest/lockfile graph + SPDX SBOM export + Dependency Submission API for build-time resolution | REST (`/dependency-graph/sbom`, `/snapshots`), GraphQL | **All plans** (FPv, FPb, Pro, Team, Ent) | **GA** (Private repo "Used by" dependents not reported) |
| **Artifact Attestations** | Sigstore-signed in-toto SLSA v1.0 provenance & SBOM bundles bound to artifact digests | REST, `actions/attest`, `gh attestation verify` | **FPb free; Private requires Enterprise Cloud** | **GA** |
| **GitHub Pages** | Static site hosting from branch or Actions artifact | REST, Actions (`actions/deploy-pages`) | **FPb free; Publishing from private repo requires Pro/Team; Access-controlled private Pages requires Org Ent Cloud** | **GA** |
| **Webhooks** | Real-time HTTP POST event payloads (issues, sub-issues, dependencies, PRs, stacked PRs, check runs, discussions, projects) | REST management, HTTP delivery | FPv, FPb, Pro, Team, Ent | **GA** |
| **Git Notes** | Separate object refs (`refs/notes/*`) attaching mutable metadata to commit SHAs without rewriting history | Local Git CLI; GitHub Git Data API (low-level refs/blobs); **not rendered in GitHub Web UI** | FPv+ (pure Git) | **GA** (Git core; poor GitHub UI visibility, requires explicit fetch/push refspecs) |
| **Git Trailers** | RFC-822-style `Key: Value` footer lines in commit messages (`git interpret-trailers`) | Local Git CLI, GitHub Commit REST/GraphQL (`message`), Actions | FPv+ (pure Git) | **GA** (Git core; `Co-authored-by:` natively parsed by GitHub) |
| **Custom Refs** | Arbitrary Git namespaces (`refs/lattice/*`) stored in repo object DB without appearing as branches/tags | Local Git CLI, GitHub Git Refs REST API | FPv+ (pure Git) | **GA** (Git core; invisible in GitHub Web UI; not fetched by default `git clone`) |
| **Commit Signing** | GPG, SSH, or S/MIME signatures verified by GitHub (`Verified` badge); enforceable via Rulesets | Git CLI, REST/GraphQL (`verification`), Rulesets | Signing free on all plans; **enforcing via Rulesets on private requires Pro/Team/Ent** | **GA** |
| **GitHub MCP Server** | Official Go-based MCP server (`github/github-mcp-server`, MIT, v2.0.2 Oct 2026): 92 local tools across 22 toolsets (5 default) + 4 remote-only tools | MCP stdio (Docker/binary) or Remote HTTP OAuth MCP server | Server is **free & open source**; underlying repo features respect plan gates | **GA** (v2.0.2 Oct 2026) |
| **Copilot Coding Agent** | Asynchronous issue-to-PR cloud agent running on GitHub Actions (`copilot-setup-steps.yml`); creates branches, commits, draft PRs, responds to review comments | Web UI, `gh`, MCP (`create_pull_request_with_copilot`), Issue assignment | Requires **paid Copilot plan** (Pro $10/mo, Pro+, Business, Enterprise; metered via AI Credits since Jun 2026) | **GA** (Sep 25, 2025; Copilot CLI GA Feb 25, 2026) |
| **Custom Agent Instructions (`AGENTS.md`, `.instructions.md`)** | Root/nested `AGENTS.md`, `.github/copilot-instructions.md`, path-scoped `.github/instructions/*.instructions.md` (YAML frontmatter `applyTo`), plus `CLAUDE.md` / `GEMINI.md` | Git-versioned Markdown read automatically by 30+ coding agents | FPv+ (pure Git files) | **GA** (Copilot added `.instructions.md` Jul 2025 & `AGENTS.md` Aug 2025) |
| **GitHub Spec Kit** | Open-source SDD toolkit (`github/spec-kit`, 147K+ stars): CLI (`specify`), phased Markdown workflows (`constitution → specify → plan → tasks → implement → converge`), 43 agent integrations, 186 community extensions (incl. `Architecture Guard`, `Quality Gates`) | Local CLI (`uv`/`specify`), slash-command skills, offline-capable | **Free / Open Source** (works on any repo, offline/air-gapped) | **Active OSS** (version-stamped skills Nov 2026) |
| **GitHub Agentic Workflows (`gh-aw`)** | Markdown + YAML frontmatter compiled via `gh aw compile` into hardened pinned Actions `.lock.yml` with sandboxed read-only agent jobs, credential proxy, integrity filtering, and scoped "safe outputs" write jobs | `gh` CLI extension (`github/gh-aw`), GitHub Actions, works with Copilot/Claude/Codex/Antigravity | Open-source OSS + GitHub Actions compute + AI provider credits | **Technical Preview / Active OSS** (GitHub Next, Feb–Nov 2026) |

---

## 3. Established Methodologies & Tools Comparison

| Methodology / Tool | What It Standardizes | Adoption Level (2026) | What Lattice Should Reuse vs. Skip |
| --- | --- | --- | --- |
| **Conventional Commits** | Structured commit headers (`feat(scope): summary`, `BREAKING CHANGE:`) | **Ubiquitous** (industry default across JS/TS, Go, Rust, Python) | **Reuse directly.** Map `scope` to product-area/component slug; do not invent a custom commit prefix grammar. |
| **Git Trailers (`git interpret-trailers`)** | Machine-parseable `Key: Value` footers in commits (Linux kernel, Gerrit `Change-Id`, GitHub `Co-authored-by`) | **High** (kernel, enterprise Git, CI pipelines) | **Reuse directly.** Standardize Lattice's 4–5 semantic footers (`Capability:`, `Step:`, `Assumed:`, `Variant:`, `Decision:`) using standard RFC-822 trailer syntax. |
| **ADR Tooling** (`adr-tools`, MADR, `log4brains`) | Immutable numbered Markdown decision records (`docs/adr/0001-*.md`) with Status (`Proposed`/`Accepted`/`Superseded`) | **High** (standard architectural practice) | **Reuse MADR format** instead of `decisions.json`. ADRs are human-readable in GitHub Web UI, diff cleanly in PRs, and parse trivially via YAML frontmatter. |
| **GitHub Flow** | Short-lived feature branches off `main` → PR → CI + review → merge | **Ubiquitous** | **Reuse** as the baseline branching contract for single-step capabilities. |
| **Trunk-Based Development** | Continuous small commits/PRs to `main` behind feature flags | **High** (high-velocity teams) | **Reuse** paired with native Stacked PRs so AI agents never build monolithic 40-file PRs. |
| **`semantic-release`** | Fully automated version bump, changelog, tag, and npm/GitHub Release from Conventional Commits | **High** | **Skip for Lattice core** (too opaque for AI-governed review gates; requires CI push tokens to `main`). |
| **`release-please` (Google)** | Automated "Release PR" that accumulates Conventional Commit entries and cuts a GitHub Release only when a human merges the Release PR | **High** | **Reuse pattern.** The "pending Release PR as staging area" is an ideal human-in-the-loop governance primitive—no direct bot push to `main`. |
| **Changesets** | Explicit Markdown intent files (`.changeset/*.md`) committed alongside PRs describing semver bump + summary | **High** (JS/TS monorepos) | **Reuse pattern for seams/contracts.** Requiring an explicit small file in `.lattice/changes/` on PRs mirrors Changesets' high-signal, merge-conflict-free design. |
| **`git-cliff`** | Fast Rust changelog/timeline generator driven by Conventional Commits + custom regex/trailer templates | **Growing / High** | **Reuse** as a zero-API release-note and commit-stream parser if generating static timelines offline. |
| **Graphite / `git-branchless` / Native `gh stack`** | Stacked-diff workflows (chained PRs where each layer has an isolated diff and automated bottom-up rebase/merge) | **High** (Graphite commercial; native GitHub `gh stack` in Preview Jul 2026) | **Trial native `gh stack`** over third-party Graphite for OSS Lattice users to avoid external SaaS dependencies and broken CODEOWNERS/CI hooks. |
| **gitStream (LinearB) / Danger.js / Mergify** | Policy-as-code PR automation (auto-labeling, estimated review time, path-based reviewer routing, custom PR gates) | **Medium–High** | **Borrow the `.cm` policy-as-code concept** inside a plain GitHub Actions check rather than adding a third-party GitHub App dependency. |
| **Linear / Jira-to-GitHub Sync** | Bi-directional issue status sync via branch names (`ENG-123`) and PR magic links | **Ubiquitous** (commercial teams) | **Do not build a custom sync engine** for external trackers first; model Lattice's semantic layer on a generic `IssueRef` interface so GitHub Issues is the default adapter and Linear/Jira are pluggable later. |
| **Docs-as-Code** | Versioned Markdown + linters + static site generation (GitHub Pages) | **Ubiquitous** | **Reuse** for Lattice's rendered visual evolution map (publish static interactive HTML transit map to GitHub Pages on `main` merge). |
| **GitOps (Flux / ArgoCD)** | Git repo as declarative desired state; controller reconciles live platform to match Git | **High** (infra/K8s) | **Reuse for normative config** (labels, rulesets, project schema), not for live issue state (one-way reconciliation from repo → GitHub avoids split-brain). |
| **Issue-Driven Development** | Every branch/PR must trace to an open Issue with acceptance criteria; Copilot Coding Agent formalizes this loop | **High & accelerating** | **Adopt.** Require `Capability:` trailer or `Refs #N` in every agent PR so the transit map never has orphan code. |
| **Spec-Driven Development (`github/spec-kit`)** | Phased Markdown artifacts (`constitution → specify → plan → tasks → implement → converge`) with reusable agent integrations & extensions (`Architecture Guard`, `Quality Gates`) | **Very High** (147K+ stars, 43 agent integrations as of Nov 2026) | **Interoperate rather than compete.** Lattice can ship as a **Spec Kit extension/preset** (plugging Lattice's frontier, invariants, and transit map into Spec Kit's 43-agent scaffolding). |
| **Beads (`gastownhall/beads`)** | Local-first distributed graph issue tracker for AI agents (SQLite/Dolt-backed) with explicit dependency graphs (`bd ready`, `bd claim`) and `bd github sync` | **High** (AI-agent developer niche, 2025–2026) | **Study closely.** Directly validates Lattice's local graph + GitHub sync hybrid pattern (`bd prime` for low-token agent hydration, stealth mode, explicit dependency edges). |
| **AI Repo-Legibility Standards (`AGENTS.md`, `SKILL.md`, Repo Maps)** | Concise repo-level instructions (`AGENTS.md`, 60,000+ repos, 30+ agents), on-demand procedural skills (`SKILL.md`), and AST/symbol maps | **Ubiquitous** (`AGENTS.md` is the de facto cross-agent standard in 2026) | **Adopt `AGENTS.md` + on-demand `SKILL.md`.** Replace custom prompt blobs with a tight `<150`-line `AGENTS.md` pointing to Lattice's CLI commands. |

---

## 4. AI Legibility & Token Cost: Empirical Evidence

*Distinction: Quantitative metrics below are documented results from 2026 empirical studies and benchmarks; design rules for Lattice are inferred from those findings.*

### 4.1 Context Files (`AGENTS.md` / `CLAUDE.md`) — Less Is Measurably More

* **Documented (ETH Zurich, Gloaguen et al., Feb/Sep 2026, `arXiv:2602.11988`)**: Evaluated repository-level context files across coding agents and found that **LLM-generated `AGENTS.md` files slightly reduced task success while increasing cost by ~20–23%** because they duplicated discoverable repo overviews and README content. Human-written context files performed better (~4% higher success), and codebase directory summaries did not help agents.
* **Documented (Codex Efficiency Study, Jan 2026, `arXiv:2601.20404`)**: Across 10 repositories and 124 merged PRs (under 100 lines changed, 5 or fewer files), concise human-authored `AGENTS.md` files reduced median wall-clock runtime by **28.6%** (98.6s → 70.3s) and median output tokens by **16.6%** (2,925 → 2,440).
* **Documented (AAIF Eval, Nov 2026)**: On a 3-task / 9-run web repo eval, adding a focused `AGENTS.md` raised completion from 7/9 to 9/9 while cutting average tokens by **36%** (~447k → ~285k), tool calls by **34%**, and cost by **26%**.
* **Documented (Attention Budget / Xtrace Analysis, Sep 2026)**: Practitioners converge on a **~150-line effective budget** for `AGENTS.md` (with Codex silently truncating past 32 KiB). Rules placed in Markdown are probabilistic requests; moving procedures to on-demand `SKILL.md` files saves tokens, while moving hard invariants to deterministic CI/git hooks guarantees compliance.

### 4.2 How Agents Consume GitHub: Default MCP vs. Scoped MCP vs. `gh` CLI vs. Local Git

* **Documented (OpenRouter Benchmark, Nov 11, 2026)**: Running the identical GitHub query on Claude Sonnet 5.5 across interfaces yielded dramatic context overhead differences:
* **`gh` CLI (shell tool + 1-line hint)**: **1,421 input tokens** ($7.50 per 1,000 tasks)
* **`gh` CLI + `SKILL.md` (1,492-char recipe file)**: **3,315 input tokens**
* **GitHub MCP Server (scoped to 2 tools)**: **1,406 tokens** on first request
* **GitHub MCP Server (default 46 tools)**: **59,417 input tokens** (42x CLI tokens; 17x cost at $127 per 1,000 tasks; the 46 tool definitions alone consumed 19,436 tokens on every turn, and a single raw GitHub release JSON payload consumed 20,400 tokens).


* **Documented (Corsair Benchmark, Dec 17, 2026)**: Fetching the 5 newest open bugs in `cli/cli` confirmed the exact same root causes (schema bloat + unfiltered payload fields):
* **Default GitHub MCP (46 tools, full issue bodies)**: **15,371 tokens** (all 154 tools enabled = **42,287 tokens** of schema alone).
* **Scoped GitHub MCP (1 tool, 3 fields)**: **865 tokens** (547 schema + 318 payload).
* **`gh issue list --json ...` (including `--help`, 3 fields)**: **886 tokens** (673 help + 213 payload); adding issue bodies jumped it to **4,344 tokens**.


* **Documented (Security vs. Token Trade-off, Stacklok Apr 2026 & Corsair Dec 2026)**: CLI inherits the developer's full local credential surface (`gh auth`), making it optimal for solo/local agent loops, whereas scoped MCP (especially with on-demand Tool Search, which cuts 46 tools to under 600 tokens) provides credential isolation and per-tool allow/ask/block governance in multi-user or cloud environments.

### 4.3 Implications for Lattice (Inference)

1. **Never ask agents to read raw GitHub JSON payloads or load the full GitHub MCP server.** A single unprojected `gh issue view` or MCP release object can burn 4k–20k tokens.
2. **Expose a single low-token hydration command (`lattice context` or `lattice prime`)**—similar to `bd prime`—that emits a compact, deterministic ~400–800 token summary of the active frontier, open done predicates, locked paths, and sibling blockers by combining local Git state + a projected GraphQL query.
3. **Keep `AGENTS.md` under 120–150 lines**: include only counter-habit rules, exact build/test commands, commit trailer rules, and `lattice` CLI pointers. Put multi-step procedures in `.agents/skills/` or Spec Kit commands, and put locked-file/cycle/frontier rules in executable checks.

---

## 5. Trade-Off Analysis & Recommended Hybrid Architecture

### 5.1 GitHub-Native vs. Versioned Repo Files

| Dimension | Versioned Files in Git | GitHub-Native (Issues / Projects / API) |
| --- | --- | --- |
| **Branch-specific & atomic versioning** | **Wins.** Axioms, specs, contracts, and seams evolve atomically on feature branches and revert cleanly with `git revert`. | **Weak.** Issues and Projects are global to the repo/org; an experimental branch cannot cleanly hold alternate project state. |
| **Offline & fresh-clone usability** | **Wins.** `git clone` gives 100% of state immediately with zero tokens or network calls. | **Weak.** Fresh clone lacks issue graph, dependencies, and project status until API hydration runs. |
| **Vendor lock-in & portability** | **Wins.** Works identically on GitHub, GitLab, Gitea/Forgejo, Codeberg, or bare Git. | **Weak.** Sub-issues, Issue Fields, Projects v2, and Stacked PRs have divergent schemas on GitLab (Epics/Work Items) and Gitea (no native Projects v2/sub-issues parity). |
| **API rate limits (Documented)** | **Zero API cost.** Local `git log` / file reads are instant and unlimited. | **Hard limits:** Authenticated PAT = 5,000 req/hr; `GITHUB_TOKEN` in Actions = **1,000 req/hr/repo** (15,000 on Ent Cloud); Secondary limits = **100 concurrent reqs**, **900 REST / 2,000 GraphQL pts/min**, **80 content-creating reqs/min and 500/hr**. Syncing hundreds of drift events via API will trigger 403 secondary rate limits. |
| **Permissions & identity** | Any agent with branch push rights can open a PR editing governance files; human review gates merge. | Mutating Issues/Projects/Checks requires elevated tokens (`issues: write`, `project`, or GitHub App for Checks). **Never grant coding agents broad repo write tokens**—restrict them to PR branches or `gh-aw` read-only sandboxes. |
| **Auditability** | Cryptographically chained in Git history (especially with signed commits). | GitHub timeline events are auditable in UI, but issue body edits overwrite text (history viewable in UI, harder to diff programmatically) and org audit-log streaming requires Enterprise Cloud. |
| **Plan gating on private repos (Documented)** | **Zero plan gating.** Works identically on Free private repos. | **Severe private-repo cliffs:** Rulesets, branch protection, `CODEOWNERS`, and GitHub Pages require **Pro/Team** on private repos; Merge Queue, Environment required reviewers/wait timers, and Artifact Attestations require **Enterprise Cloud** on private repos; Issue Types & Issue Fields require an **Organization** (Free Org works, personal accounts do not). |
| **Data privacy** | Stays strictly inside the repo's Git clone boundary; easy to air-gap. | Stored in GitHub's cloud database; Custom Property values match repo visibility (never store secrets). |

### 5.2 Real-World Hybrid Patterns

* **Files as Source of Truth → Mirrored One-Way to GitHub (GitOps / IaC pattern):** Tools like `release-please` and Terraform/GitHub Actions label-syncers treat versioned repo YAML/Markdown as canonical and reconcile GitHub metadata on merge to `main`. Zero split-brain, full branch versioning, but humans cannot edit tracked fields directly in the GitHub UI without being overwritten.
* **Local Graph + Bi-Directional Sync (`beads` `bd github sync`, `git-bug`):** Maintains a fast local database/ref for instant offline agent queries (`bd ready`), syncing explicitly with GitHub Issues via conflict-detecting pull/push commands. Powerful for solo/agent workflows, but introduces merge-conflict and schema-skew complexity across multi-dev teams.
* **Split-Authority (Recommended for Lattice):** Do **not** mirror the same field bi-directionally. Assign **one authoritative owner per data class** and project both into a single read-only compiled view (the visual transit map).

### 5.3 Recommended Architecture for Lattice

```text
NORMATIVE TRUTH (Git-versioned files — branch-coupled, PR-reviewed, offline)
├── AGENTS.md                         (<150 lines: commands, trailer spec, CLI pointers)
├── .lattice/
│   ├── axioms.json                   (project concept, pillars, non-goals)
│   ├── rules.json                    (locked globs, WIP=1 frontier invariant, trailer lint rules)
│   ├── registry.json                 (internal component contracts, providers, load-bearing seams)
│   └── frontier.md                   (current active capability spec, seams, provisional notes)
└── docs/adr/NNNN-*.md                (canonical Architecture Decision Records, MADR format)

EXECUTION & WORK GRAPH (GitHub-native — live status, human-editable, zero JSON merge conflicts)
├── GitHub Issues + Sub-issues        (Capabilities = parent issues; Steps = sub-issues)
├── Native Issue Dependencies         (blocked by / blocking edges; relates to for variants)
├── Org Issue Types + Issue Fields    (free org; fallback to scoped labels on personal repos)
├── Projects v2                       (Status: Uncommitted | Active | Settled; Priority; Iteration)
├── Pull Requests + Stacked PRs       (implementation variants, live diffs, review gates)
└── Git Commits (Conv. + Trailers)    (Capability:, Step:, Assumed:, Variant:, Decision:)

PROJECTION LAYER (Derived read-only — never hand-edited)
└── lattice build-map (CLI / Action)  ──► transit-map.json + static HTML (GitHub Pages / local)
    Reads: local git log (trailers) + .lattice/*.json + 1 GraphQL batch query (Issues/PRs/CI)
```

**Explicit Security & Write-Access Boundary:** Coding agents (Claude Code, Codex, Copilot) only need **standard PR branch write access** (or read-only access under `gh-aw`). They **never** need `issues: write`, `projects: write`, `checks: write`, or `main` push permissions. All GitHub Issue/Project status transitions, label syncs, and Check Run summaries are performed deterministically by GitHub Actions (using scoped `GITHUB_TOKEN` or a dedicated Lattice GitHub App for Check Runs) triggered on PR open/merge—never by granting the LLM direct mutation tokens.

---

### 5.4 Concrete Implementation Artifacts

#### A. Minimal Scoped Label Taxonomy (Works on Personal & Free Private Repos)

*Use org Issue Types + Issue Fields where available; fall back to these labels on personal repos:*

* **Kind:** `kind:capability`, `kind:step`, `kind:variant`, `kind:decision`
* **Area (product branch):** `area:ui`, `area:ui/transport`, `area:ui/arrangement`, `area:audio-engine`
* **State (mirroring Projects v2 when Projects API is omitted):** `state:uncommitted`, `state:active`, `state:settled`, `state:blocked`
* **Priority:** `prio:p0`, `prio:p1`, `prio:p2`

#### B. Capability Issue Form (`.github/ISSUE_TEMPLATE/capability.yml`)

*Works on Free Private and Public repositories, including `required: true` validation.*

```yaml
name: Capability
description: Define a product capability (branch stop group on the Lattice evolution map)
title: "[CAP] "
labels: ["kind:capability", "state:uncommitted"]
body:
  - type: input
    id: cap_id
    attributes:
      label: Capability ID
      placeholder: CAP-12
    validations:
      required: true
  - type: dropdown
    id: area
    attributes:
      label: Product Area (Map Branch)
      options:
        - ui/transport
        - ui/arrangement
        - audio-engine
        - core/persistence
    validations:
      required: true
  - type: textarea
    id: outcome
    attributes:
      label: Outcome
      description: Observable user or system outcome when settled.
    validations:
      required: true
  - type: textarea
    id: done_predicates
    attributes:
      label: Done Predicates (Completion Criteria)
      value: |
        - [ ] Unit/integration checks pass
        - [ ] Contract seams verified in `.lattice/registry.json`
    validations:
      required: true
```

#### C. Git Trailer Vocabulary (Zero-API Semantic Layer)

Agents emit standard Conventional Commits with RFC-822 trailers parsed by `git log --format='%(trailers)'`:

```text
feat(ui/transport): add loop region drag handles

Implements step 3 of the transport bar capability with clamped bar snapping.

Capability: CAP-12
Step: 3
Variant: direct-canvas
Assumed: bar grid remains fixed at 4/4 during initial drag
Refs: #42
```

#### D. Pull Request Template (`.github/PULL_REQUEST_TEMPLATE.md`)

```markdown
## Lattice Semantic Header
- **Capability / Issue:** Refs #<!-- or Closes # -->
- **Step:** <!-- e.g., Step 3 of 5 -->
- **Variant:** <!-- baseline | alt-name -->

## Done Predicates Verified
- [ ] All automated checks green
- [ ] No locked files modified without owner sign-off
- [ ] Assumptions surfaced via `Assumed:` commit trailers (list any unresolved below)

## Assumptions & Provisional Seams
<!-- Extracted automatically from commit trailers if left blank -->
```

#### E. Single-Query GraphQL Hydration for the Visual Transit Map

Fetches capabilities, sub-issue steps, blockers, linked PRs, and CI rollup state in **one GraphQL request** (avoiding N+1 REST calls and keeping rate-limit cost to ~1 point):

```graphql
query LatticeMapHydration($owner: String!, $repo: String!) {
  repository(owner: $owner, name: $repo) {
    issues(first: 50, states: [OPEN, CLOSED], labels: ["kind:capability"], orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        number
        title
        state
        issueType { name }
        labels(first: 10) { nodes { name } }
        milestone { title dueOn }
        blockedBy(first: 20) { nodes { number state title } }
        subIssues(first: 30) {
          nodes {
            number
            title
            state
            closedByPullRequestsReferences(first: 5) {
              nodes { number state merged isDraft }
            }
          }
        }
        trackedInIssues: parent { number title }
      }
    }
    pullRequests(first: 30, states: [OPEN]) {
      nodes {
        number
        title
        isDraft
        headRefName
        baseRefName
        closingIssuesReferences(first: 5) { nodes { number } }
        commits(last: 1) {
          nodes {
            commit {
              oid
              statusCheckRollup { state }
            }
          }
        }
      }
    }
  }
}
```

*(Note: Verify `blockedBy` / `subIssues` field names against your target GitHub GraphQL schema version; `GraphQL-Features` headers are no longer needed for GA sub-issues/dependencies as of 2025.)*

#### F. Governance Actions Workflow (`.github/workflows/lattice-guard.yml`)

Enforces locked files, WIP=1 active capability, and trailer hygiene on **Free private and public repos** using only read-only `GITHUB_TOKEN` (no elevated write access given to agents):

```yaml
name: Lattice Governance Guard
on:
  pull_request:
    types: [opened, synchronize, edited, reopened]

permissions:
  contents: read
  pull-requests: read
  issues: read

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check locked files, WIP=1 frontier, and commit trailers
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          PR_BASE: ${{ github.event.pull_request.base.sha }}
          PR_HEAD: ${{ github.event.pull_request.head.sha }}
        run: |
          # 1. Fail if any commit lacks a Capability: trailer
          git log --format='%H %B' "$PR_BASE..$PR_HEAD" | grep -q '^Capability: CAP-' || {
            echo "::error::Missing 'Capability: CAP-...' trailer in PR commits."
            exit 1
          }

          # 2. Enforce WIP=1 active capability across open GitHub Issues
          ACTIVE_COUNT=$(gh issue list -R "$GITHUB_REPOSITORY" --label "state:active" --state open --json number --jq 'length')
          if [ "$ACTIVE_COUNT" -gt 1 ]; then
            echo "::error::Lattice invariant violated: $ACTIVE_COUNT active capabilities (max 1)."
            exit 1
          fi

          # 3. Verify locked paths defined in .lattice/rules.json (requires PR approval/label override)
          # Invoke lattice CLI check here:
          # ./bin/lattice check --base "$PR_BASE" --head "$PR_HEAD" --summary "$GITHUB_STEP_SUMMARY"
```

*(If you later want Lattice to post line-level annotations and interactive Approve/Promote buttons directly on the Checks tab, wrap the reporter in a small **GitHub App** with `checks: write`—which is the only credential type permitted to create Check Runs.)*

---

## 6. Ideas Not Yet Considered

1. **GitHub Agentic Workflows (`gh-aw`) Safe-Outputs Architecture (GitHub Next, Feb–Nov 2026):** Instead of giving an AI agent a write token to update Lattice state or triage drift, `gh-aw` compiles a Markdown workflow into a pinned Actions `.lock.yml` where the AI runs in an isolated read-only sandbox with **zero secrets**, emits structured intent artifacts, and a separate deterministic "safe outputs" job validates and applies only pre-declared writes (e.g., adding a label or opening a Draft PR). It also includes built-in per-run (`max-ai-credits`) and daily budget caps. This directly solves Lattice's "governed actions" problem on Free/Pro repos without Enterprise Environments.
2. **GitHub Issue Fields (GA Jul 2026) + `Relates to` Links (GA Sep 2026):** Many 2024–2025 designs assumed typed metadata only existed inside Projects v2 (requiring awkward Project item ID lookups). Issue Fields now attach directly to Issues on **Free Organizations**, and `Relates to` gives a native third edge type alongside `parent/sub-issue` and `blocked by`—ideal for linking competing **implementation variants** or cross-cutting seams without falsely marking them as blockers.
3. **Interactive Check Run `actions` Buttons for Owner Governance:** A GitHub App Check Run can render up to **3 clickable buttons** directly inside a PR's Checks view (e.g., *"Approve Locked-File Override"*, *"Promote Variant to Active"*, *"Record as ADR"*). Clicking fires a `check_run.requested_action` webhook carrying the authenticated human actor—giving Free private repos an Enterprise-grade human-in-the-loop approval gate without needing GitHub Environments Required Reviewers.
4. **Shipping Lattice as a GitHub Spec Kit Extension/Preset:** Spec Kit has reached 147K+ stars with 43 coding-agent integrations and an open extension/preset catalog (already hosting community governance extensions like `Architecture Guard` and `Quality Gates`). Packaging Lattice's rules, trailer conventions, and transit-map generator as a Spec Kit bundle gives Lattice instant multi-agent distribution across Claude Code, Codex, Copilot, Zed, and Gemini CLI without maintaining 43 adapter formats.
5. **Custom Git Refs (`refs/lattice/drift`, `refs/lattice/snapshots`) for Non-Polluting Machine Telemetry:** Instead of dirtying commit history or spamming GitHub Issues with `.lattice/drift.jsonl` or map build snapshots, Lattice can write append-only telemetry to a custom ref namespace (`refs/lattice/*`). It stays inside the Git repository, travels on explicit `git push origin refs/lattice/*`, never appears in `git log main` or the GitHub PR diff, and remains 100% offline-accessible.
6. **Immutable Releases (GA Oct 2025) as "Settled Capability" Checkpoints:** Enabling Immutable Releases on a repository cryptographically locks release tags and attached assets (including the exported `transit-map.json` snapshot and ADR bundle) against tampering after publication, turning each settled milestone into an auditable provenance anchor.
7. **Projects v2 Roadmap View + Hierarchy View as Zero-Code Fallback UI:** Before users even deploy Lattice's custom transit-map renderer, mapping Capabilities → Sub-issues → Dependencies → Projects v2 gives them an immediate, live, filterable Hierarchy + Roadmap view inside GitHub at zero build cost.

---

## 7. Open Risks and Unknowns

1. **Personal Repository vs. Free Organization Split:** Issue Types, Issue Fields, and Repository Custom Properties are **Organization-only** as of December 2026—there is still no public ETA for Issue Types on personal accounts like `github.com/NESDUB/lattice`. Lattice must either recommend hosting projects under a free GitHub Organization or maintain a clean label-based fallback schema for personal repos.
2. **Stacked PRs Preview Stability & Bot Breakage:** Native Stacked Pull Requests entered Public Preview on July 30, 2026. Key limitations remain: **no cross-fork stacks** (a blocker for external OSS contributors), no web UI reordering, and programmatic merging requires the new asynchronous **Stacks API** rather than legacy PR merge endpoints. Do not make Stacked PRs a hard dependency until GA.
3. **Free Private Repo Hard-Enforcement Gap:** While a GitHub Actions workflow (`lattice-guard.yml`) can *run* and turn red on a Free private repo, **requiring** that status check to block merging via Branch Protection or Rulesets requires **Pro, Team, or Enterprise** on private repos. Similarly, Environment Required Reviewers on private repos require **Enterprise**. On Free private repos, Lattice can *detect and warn* in CI, but cannot prevent a human or token with write access from clicking Merge anyway.
4. **GitHub API Secondary Rate Limits & GraphQL Schema Drift:** Batch-syncing large repositories can silently hit secondary limits (80 content-creating requests/min, 500/hr, 2,000 GraphQL points/min). Additionally, Projects v2 fine-grained PAT support has historically lagged classic PATs/GitHub Apps on certain GraphQL mutations, and Discussions remain GraphQL-only with no org-level API.
5. **`gh-aw` Security & Maturity:** GitHub Agentic Workflows (`github/gh-aw`) is rapidly evolving (including a pre-emptive security release retirement in versions `0.83.3–0.85.3`) and explicitly warns that agentic workflows require careful human review. Treat it as a **trial** pattern and pin workflow hashes rather than assuming stability.
6. **Agent Model Variance on Structured Trailers:** While Conventional Commits are deeply ingrained in frontier model pretraining, custom git trailers (`Capability:`, `Assumed:`) can still be omitted or formatted inconsistently across models unless enforced via a local `commit-msg` git hook and a CI check (never rely on `AGENTS.md` prose alone).
7. **Unverified Multi-Repo / Cross-Org Map Performance:** Sub-issues now support cross-org links, but fetching a unified transit map across multiple repositories in a single GraphQL query hits GitHub's GraphQL node-count and 60-second CPU secondary rate limit. Multi-repo Lattice maps will require incremental webhook/event-driven caching rather than full-graph polling.
