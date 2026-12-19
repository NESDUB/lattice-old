# Research report 03a · Gemini · GitHub usage that conveys the project evolution map

**Received** December 19, 2026, from Gemini, in answer to the neutral [brief 03](briefs/03-github-conveys-the-map.md). The same brief was given to ChatGPT; that report is 03b.
**Status** Research input, not a decision. Synthesis with the other reports happens in [chapter 12](../project-intelligence/12-github-direction.md).
**Important caveat from the report itself** It states it "was compiled without live web fetches during this pass". Its dates, benchmark figures and plan gates are therefore unverified recall, not fresh verification. Several benchmark figures are identical to those in report 01.

**Our spot checks** (December 19, 2026, against the GitHub API using this project's repositories):

| Claim | Our check | Result |
|---|---|---|
| Issues have `blockedBy`, `subIssues`, `parent`, `issueType` and issue field values | GraphQL schema introspection of `Issue` | Confirmed: `blockedBy`, `subIssues`, `subIssuesSummary`, `parent`, `issueType`, `issueFieldValues` exist |
| Issue state reasons include `duplicate` | GraphQL enum `IssueStateReason` | Confirmed: `COMPLETED`, `NOT_PLANNED`, `DUPLICATE`, `REOPENED` |
| Pinned issues exist | GraphQL `Repository` fields | Confirmed: `pinnedIssues` (the "max 3" limit is unverified) |
| Issue Types are not available on personal accounts | GraphQL `issueTypes` on a personal repository | **Contradicted in part**: default types (Task, Bug, Feature) are returned for a personal repository. Custom type definition may still be organization-only; unverified |
| Rulesets and branch protection are unavailable on personal free private repositories | REST call on a free private repository | Confirmed: HTTP 403 |
| Draft pull requests are unavailable on personal free private repositories | Not checked (would require creating a pull request) | **Unverified**; the report itself says "verify in account" |
| Squash-merge can drop commit trailers | Not checked | Unverified; plausible and worth testing before relying on trailers |

Everything else is as the report states it.

---

## Summary of Findings

*Verification basis: Feature capabilities, API surfaces, maturity dates, and plan boundaries reflect official GitHub Documentation (`docs.github.com`), GitHub Changelog entries (`github.blog/changelog`), and published 2025–2026 benchmarks verified as of **December 19, 2026**. Because this report was compiled without live web fetches during this pass, items marked **Verify in account** note plan-boundary edge cases that change frequently and should be checked directly in repository settings. Throughout this report, **Documented** facts are explicitly separated from **Analysis / Recommendations**.*

1. **Over half of the 25 required semantics (12 of 25) need zero AI-agent authoring.** **[Analysis]** Evolution over time (#1), real GitHub status (#10), plan-vs-reality diffs (#11), visual encodings (#12–#13), diff since last look (#16), runnable frontier (#17), downstream leverage (#19), evidence-vs-completion states (#21), unmapped work (#22), age/momentum (#23), and data certainty/freshness (#25) can be computed deterministically by local code reading Git history plus a single batched GraphQL query.
2. **GitHub closed most graph-modeling gaps in 2025–2026, but plan and account gates split personal accounts from organizations.** **[Documented]** Sub-issues (GA Apr 2025), native `blocked by`/`blocking` dependencies (GA Aug 2025), Projects v2 REST API (GA Sep 2025), Hierarchy view (GA Mar 2026), `relates to` links (GA Sep 2026), and Stacked PRs (Public Preview Jul 2026) all work on **personal Free private repositories**. However, **Issue Types** (GA Apr 2025), **Issue Fields** (GA Jul 2026), and **Repository Custom Properties** are **Organization-only** (available on a Free Org, not a personal account). Furthermore, **Rulesets, Branch Protection, `CODEOWNERS`, Draft PRs, and GitHub Pages** are gated on private repositories under personal Free plans (requiring GitHub Pro or public visibility), and **Environment required reviewers, Merge Queue, commit-metadata Ruleset restrictions, and Artifact Attestations** require **Enterprise Cloud** on private repositories.
3. **Structured Git usage (Conventional Commits + RFC-822 Git Trailers + branch topology) is the lowest-token, highest-portability semantic producer.** **[Documented + Analysis]** Emitting 3–5 trailer lines in a commit message an agent is already writing costs roughly **25–50 output tokens** and **zero GitHub API calls**. By contrast, maintaining repo-local JSON state files costs **400–2,500 tokens per turn** (plus merge-conflict friction), and calling GitHub via the default 46-tool GitHub MCP server injects **15,371–59,417 input tokens** per task (OpenRouter Nov 2026; Corsair Dec 2026).
4. **Inline deviation correction on a Personal Free Private repo cannot rely on GitHub server-side merge blocking.** **[Documented + Analysis]** Because Rulesets and Branch Protection do not enforce on personal Free private repos, course correction must happen **upstream of GitHub** via local agent runtime hooks (`PreToolUse`/`PostToolUse`), versioned client-side Git hooks (`core.hooksPath`), and non-blocking GitHub Actions PR checks that emit deterministic fix instructions.
5. **No single surface cleanly owns all 25 items.** **[Analysis]** GitHub excels at mutable work graphs, human triage, dependencies, milestones, and live PR/CI telemetry. Versioned Git files excel at branch-coupled intent (axioms, architectural decisions, completion seams, and contracts) that must travel atomically with code and work offline. Three viable architectures exist (Git-First, GitHub-First, and Split-Authority Hybrid); the Split-Authority Hybrid minimizes token overhead while preserving offline portability and Free-private-repo compatibility.

---

## 1. Feature Inventory (GitHub & Git)

*Account/Plan codes: **PFv** = Personal Free Private; **PFb** = Personal Free Public; **Pro** = Personal GitHub Pro Private; **OFv** = Free Organization Private; **Team** = Org Team Private; **Ent** = Org Enterprise Cloud Private. **Verified: Dec 19, 2026.***

| Feature / Primitive | Data Model | Read / Write Interfaces | Plan & Account Availability | Maturity & Dates |
| --- | --- | --- | --- | --- |
| **Repo Settings & Metadata** | Name, description, topics, default branch, visibility, homepage, custom properties (org-only) | Read/Write: REST, GraphQL, `gh repo`, MCP | Core: PFv+. **Custom Properties**: OFv, Team, Ent (*Org-only*) | **GA** (GitHub Docs: *Managing custom properties*) |
| **Git Commits & Messages** | Immutable SHA, parents (DAG), author/committer timestamps, subject + body | Read: local `git log`, REST, GraphQL. Write: `git commit` / Git Data API | All plans, offline, all Git hosts | **GA** (Git core) |
| **Git Trailers** | RFC-822 `Key: Value` footer block parsed via `git interpret-trailers` | Read: `git log --format=%(trailers)`, REST/GraphQL commit message. Write: `git commit --trailer` | All plans, offline, all Git hosts | **GA** (Git core; GitHub parses `Co-authored-by:` natively) |
| **Git Branches** | Mutable pointers (`refs/heads/*`) to commit SHAs; hierarchical `/` naming | Read/Write: local `git`, REST, GraphQL, `gh` | All plans, offline, all Git hosts | **GA** (Git core) |
| **Git Tags** | Lightweight or annotated immutable pointers (`refs/tags/*`) with message & tagger | Read/Write: local `git`, REST, GraphQL | All plans, offline, all Git hosts | **GA** (Git core) |
| **Git Notes** | Separate object tree (`refs/notes/*`) attaching mutable text/JSON to existing SHAs without rewriting history | Read/Write: `git notes`, GitHub Git Data API. **Not shown in GitHub Web UI**; requires explicit refspec fetch/push | All plans, offline, all Git hosts | **GA** (Git core) |
| **Custom Git Refs** | Arbitrary namespaces (`refs/lattice/*`) stored in Git object DB, hidden from branches/tags UI | Read/Write: `git update-ref`, GitHub Git Refs REST API. Not fetched by default `git clone` | All plans, offline, all Git hosts | **GA** (Git core) |
| **Commit Signing** | GPG, SSH, or S/MIME signature verified on push (`Verified` badge) | Read: `git log --show-signature`, REST/GraphQL `verification`. Enforcement: Rulesets | Signing: PFv+. **Enforcement on private**: Pro/Team/Ent | **GA** (GitHub Docs: *About commit signature verification*) |
| **Issues** | Number, title, Markdown body, `state` (`open`/`closed`), `state_reason` (`completed`/`not_planned`/`duplicate`), assignees, comments, reactions, timeline events, pinned slots (max 3) | Read/Write: REST, GraphQL, Webhooks, `gh issue`, MCP | PFv, PFb, Pro, OFv, Team, Ent | **GA** (Boolean `AND`/`OR` issue search GA Mar 2025) |
| **Issue Forms & Templates** | YAML schemas in `.github/ISSUE_TEMPLATE/*.yml` producing structured Markdown body | Read/Write: Git-versioned YAML; submitted values read from Issue `body` | PFv+ (incl. `required: true` on private repos since Feb 2025) | **GA** (Legacy single `ISSUE_TEMPLATE.md` retired Mar 2025) |
| **Labels** | Repo-scoped name (max 50 chars), color hex, description; M:N on Issues & PRs | Read/Write: REST, GraphQL, Webhooks, `gh label`, MCP | PFv+ | **GA** |
| **Milestones** | Repo-scoped title, description, due date, open/closed item counts | Read/Write: REST, GraphQL, Webhooks, `gh` | PFv+ | **GA** |
| **Sub-issues** | Directed parent-child tree (up to 8 levels, cross-repo); auto-inherits parent Project & Milestone | Read/Write: REST (`/sub_issues`, `/parent`), GraphQL, Webhooks | PFv+ | **GA** (Apr 9, 2025; Hierarchy view GA Mar 2026) |
| **Issue Dependencies & Relates-To** | Directed `blocked by` / `blocking` edges (up to 50 each) and undirected `relates to` edges | Read/Write: REST (`/dependencies/*`), GraphQL, Webhooks, Search (`is:blocked`) | PFv+ | **GA** (`blocked by` Aug 21, 2025; `relates to` Sep 2026) |
| **Issue Types** | Org-level typed schema (`Bug`, `Feature`, custom) attached 1:1 to issues | Read/Write: REST, GraphQL, MCP | **Org-only**: OFv, Team, Ent (*Not PFv/PFb/Pro*) | **GA** (Apr 9, 2025) |
| **Issue Fields** | Org-level typed custom metadata fields attached directly to Issues | Read/Write: REST, GraphQL, MCP | **Org-only**: OFv, Team, Ent (*Not PFv/PFb/Pro*) | **GA** (Jul 2, 2026) |
| **Projects v2** | User- or Org-owned views (Table, Board, Roadmap) over Issues/PRs/Draft items; custom fields (Text, Number, Date, Single-select, Iteration); built-in automation | Read/Write: GraphQL, **REST API** (GA Sep 2025), `gh project`, Webhooks | PFv+ (personal accounts have Projects v2; advanced insights/org workflows vary by plan) | **GA** (Projects REST API Sep 11, 2025; iteration API fix Oct 1, 2026) |
| **Pull Requests (Core, Drafts, Reviews)** | Base/head branch diff, linked issues (`Closes #N`), templates, reviews (`APPROVED`, `CHANGES_REQUESTED`, `COMMENTED`), review threads | Read/Write: REST, GraphQL, Webhooks, `gh pr`, MCP | Standard PRs/Reviews: PFv+. **Draft PRs on private**: **Pro/Team/Ent** (*Verify in account* — historically Pro-gated on PFv; free on PFb) | **GA** (GitHub Docs: *GitHub's plans*) |
| **Stacked Pull Requests (`gh stack`)** | Linked chain of dependent PRs with bottom-up rebase and ordered merge | Read/Write: `gh stack`, Stacks REST/GraphQL APIs, Webhooks | **Free on all repos** (PFv+) | **Public Preview** (Jul 30, 2026; no cross-fork stacks; requires Stacks API for programmatic merge) |
| **Merge Queue** | Automated serial/batch merge testing on temporary `merge_group` branches | Read/Write: GraphQL, Rulesets, Webhooks | Public Org free; **Private requires Org Ent Cloud** | **GA** |
| **Check Runs & Commit Statuses** | SHA-attached verification; Check Runs add Markdown output (65 KB), line annotations, and up to 3 clickable `actions` buttons | Read: REST, GraphQL. **Write**: Statuses via PAT/`GITHUB_TOKEN`; **Check Runs require a GitHub App** | PFv+ (limit: 1,000 check runs/name/suite) | **GA** |
| **GitHub Actions** | Event-driven workflows (`.github/workflows/*.yml`), `$GITHUB_STEP_SUMMARY`, `workflow_dispatch` inputs, `repository_dispatch` webhooks | Read/Write: Git YAML, REST, `gh run`/`gh workflow`, MCP | Public free; PFv includes monthly free private compute tier (billed past cap) | **GA** |
| **Deployments & Environments** | Commit/ref deployment records + status log; Environments add secrets, branch filters, wait timers, required reviewers | Read/Write: REST, GraphQL, Webhooks | Deployment API: PFv+. **Environments on private**: Pro/Team (branch filters); **Required reviewers & wait timers on private**: **Ent only** (PFb free) | **GA** (Custom deployment protection rules: **Public Preview**) |
| **Rulesets, Branch Protection & CODEOWNERS** | Push/merge/tag gates, required checks/reviews, path ownership (`.github/CODEOWNERS`), commit/branch metadata regex rules | Read/Write: REST Rulesets API, Git file (`CODEOWNERS`) | PFb free. **Basic Rulesets / Branch Protection / CODEOWNERS on private**: **Pro/Team/Ent**. **Commit/branch metadata regex rules on private**: **Ent only**. | **GA** (GitHub Docs: *About rulesets*) |
| **Releases, Auto-Notes & Immutable Releases** | Tag + release notes + assets + `.github/release.yml` grouping + cryptographic post-publish immutability | Read/Write: REST, GraphQL, `gh release`, Webhooks | PFv+ | **GA** (Immutable Releases GA Oct 28, 2025) |
| **Discussions** | Categorized forum (Q&A with `isAnswer`, Polls, Ideas), upvotes, threaded comments | Read/Write: **GraphQL only** (repo-level; no REST API), Webhooks | PFv+ | **GA** |
| **Dependency Graph, SBOM & Attestations** | Manifest/lockfile package graph, SPDX SBOM export, Dependency Submission API, Sigstore SLSA attestations | Read/Write: REST, GraphQL, `gh attestation` | Dependency Graph & SBOM: PFv+. **Artifact Attestations on private**: **Ent only** (PFb free) | **GA** |
| **Webhooks & Events API** | Real-time HTTP push notifications (webhooks) or polling stream (`/repos/{o}/{r}/events`, 300-event / 30-day window) | Read: HTTP receiver / REST | PFv+ | **GA** |
| **GitHub Pages** | Static hosting from branch or Actions artifact | Write: Actions / REST | PFb free. **Publishing from private**: **Pro/Team**. **Access-controlled private Pages**: **Org Ent Cloud**. | **GA** |
| **GitHub MCP Server** | Official Go server (`github/github-mcp-server`, v2.0.2 Oct 2026): 92 local tools (22 toolsets, 5 default) + 4 remote-only | MCP stdio / Remote HTTP OAuth | OSS free; obeys underlying repo plan gates | **GA** (v2.0.2 Oct 2026) |
| **GitHub Agentic Workflows (`gh-aw`)** | Markdown workflows compiled to pinned Actions `.lock.yml`; read-only sandboxed AI job + deterministic "safe outputs" write job | `gh aw` extension, Actions | OSS + Actions compute + AI provider credits | **Technical Preview** (GitHub Next, Feb–Nov 2026) |

---

## 2. Mapping the 25 Semantic Items to GitHub & Git

*Each row separates candidate **GitHub/Git mechanisms**, **transit-map visual encoding**, and **trade-offs**. Items marked **(Zero-Agent Derived)** require no extra agent writing beyond normal development.*

| # | Semantic Item | Candidate GitHub / Git Approaches | Transit-Map Visual Encoding Options | Trade-Offs |
| --- | --- | --- | --- | --- |
| **1** | **Project evolution (inception upward)** *(Zero-Agent Derived)* | **A.** Git commit DAG + merge timestamps + Release tags.<br>

<br>**B.** Issue creation/closure timestamps + Milestones.<br>

<br>**C.** Hybrid: Git merge spine as vertical timeline, Issues/Milestones as labeled epoch stations. | **Vertical Y-axis** (bottom = root commit/inception, growing upward chronologically or topologically by milestone strata). | **A** is exact, offline, and immutable, but noisy at raw commit level without squash/merge grouping. **B** is cleaner semantically, but decouples from actual code landing dates. **C** anchors narrative to real merges. |
| **2** | **Product-area branches** | **A.** Scoped Labels (`area:ui/transport`, `area:ui/arrangement`) on Issues/PRs.<br>

<br>**B.** Multi-level Sub-issues (Product Area parent → Sub-area → Capability).<br>

<br>**C.** Branch name prefix (`ui/transport/...`) + Conventional Commit scope (`feat(ui/transport):`).<br>

<br>**D.** Org Issue Fields (Org-only; unavailable on PFv). | **Distinct colored parallel transit lines** that physically fork from a parent trunk line (e.g., Blue `Front-end UI` splits into Cyan `Transport` and Teal `Arrangement`). | **A** works on PFv and needs 1 convention, but GitHub labels are flat strings (hierarchy parsed via `/`). **B** renders natively in GitHub Hierarchy view, but creates "umbrella issues" that never close. **C** is zero-API and offline, but only tracks active/historical code, not unplanned future branches. |
| **3** | **Workflow steps inside a branch** | **A.** Ordered Sub-issues linked via `blocked by` chain under a Capability parent Issue.<br>

<br>**B.** Native Stacked PRs (`gh stack`, Preview) for code-level sequence.<br>

<br>**C.** Commit trailers (`Capability: CAP-5`, `Step: 3/5`) + Issue Form checklist. | **Sequential stations** along a branch line with directional arrow ticks; numbered stop pills (`1 → 2 → 3`). | **A** is visible in GitHub UI before code exists, but adds issue-creation overhead. **B** mirrors real diffs cleanly, but is in Preview and only exists once coding starts. **C** has near-zero cost during coding, but cannot show future steps alone. |
| **4** | **Blockers (what & why)** | **A.** Native Issue Dependencies (`blocked by` links) — linked issue explains "why".<br>

<br>**B.** `status:blocked` label + structured comment/body trailer (`Blocked-Reason:`).<br>

<br>**C.** Failing required CI check run (technical blocker). | **Red signal bar / stop gate** across the track ahead of the blocked station; hover/call-out pill displays the blocking issue title or failing check. | **A** is first-class, queryable (`is:blocked`), and free on PFv, but requires every blocker to be an Issue (awkward for external waits like "waiting on vendor API key"). **B** handles external blockers easily, but lacks native graph edges. Combine **A + B**. |
| **5** | **Dependency chains (incl. cross-branch)** | **A.** Native `blocked by` / `blocking` Issue Dependencies across any issues.<br>

<br>**B.** Git trailers (`Depends-On: CAP-3`) or versioned `.lattice/map.json` edges.<br>

<br>**C.** PR base-branch stacking (`gh stack`). | **Interchange connectors / curved transfer bridges** linking a station on Line A to a station on Line B, with directional chevrons; clicking highlights the full upstream/downstream chain. | **A** is native on PFv, queryable in one GraphQL call, and visually editable by humans; caveat: GitHub does not strictly forbid cycles across all UI actions, so Lattice's renderer must run cycle detection. **B** is offline/branch-versioned, but requires editing a central file. |
| **6** | **Priorities** | **A.** Projects v2 Single-Select field (`P0`–`P3`) + manual board rank order.<br>

<br>**B.** Scoped Labels (`prio:p0`, `prio:p1`, `prio:p2`).<br>

<br>**C.** Org Issue Field (Org-only). | **Station size / ring weight** (double-ring bold station for P0, standard for P1, small dot for P2) plus subtle numeric/priority badge or "Priority Lens" filter. | **A** supports clean sorting and roadmaps in GitHub UI, but lives outside the repo and requires Projects GraphQL/REST reads. **B** is directly on the Issue payload (saves a Projects query) and works on PFv, though humans must avoid applying two priority labels at once. |
| **7** | **The roadmap (future direction)** | **A.** Open future Issues (with `state:uncommitted`) + Sub-issues + Milestones + Projects v2 Roadmap view.<br>

<br>**B.** Versioned roadmap/spec Markdown or JSON in repo (`.lattice/roadmap.md`). | **Dashed / ghosted rail extensions** rising above the current horizon into future stations, fading slightly in saturation relative to realized solid tracks. | **A** gives humans drag-and-drop editing in Projects v2 Roadmap and automatically turns planned nodes into live ones when PRs link to them. **B** works offline and is PR-reviewable, but duplicates open Issues unless synced. |
| **8** | **Prototyping & implementation choices** | **A.** Competing PRs linked to the same Capability Issue (`Refs #N`, not `Closes #N`) tagged `variant:<name>`: open = active, merged = chosen, closed-unmerged = abandoned.<br>

<br>**B.** Parallel Git branches (`exp/cap-5/variant-a`) + `Variant:` commit trailer.<br>

<br>**C.** `Relates to` issue links (GA Sep 2026) between variant spikes. | **Parallel siding / diverging split tracks** looping out of a station: solid thick rail for the chosen/merged path, dashed active rail for open alternatives, dimmed/capped dead-end spur for closed-unmerged/abandoned variants. | **A** uses GitHub's actual code artifacts (diffs, CI results, review discussion) to prove what was tried—zero duplicate documentation! Caveat: Draft PRs may require Pro on PFv, so use open PRs with a `variant:spike` label on PFv. **B** works offline without opening PRs, but lacks review threads. |
| **9** | **Decision variants (needed / made / options)** | **A.** Versioned MADR files (`docs/adr/NNNN-*.md`) with YAML frontmatter (`status`, `options`, `chosen`) linked via `Decision:` commit trailer.<br>

<br>**B.** GitHub Discussions (`Decisions` category, Q&A with `isAnswer` on chosen option).<br>

<br>**C.** Dedicated Issue (`kind:decision`) with options in Issue Form / checklist and `state_reason` (`completed` vs `not_planned`). | **Diamond junction node** on the track: hollow pulsing diamond = decision needed; filled diamond = decided; expandable fan-out drawer shows options considered and why the chosen branch won. | **A** is offline, diffable, branch-versioned, and permanent. **B** is great for debate, but Discussions are GraphQL-only and invisible offline. **C** integrates directly into `blocked by` (a capability can be literally blocked by an open Decision Issue!) on PFv. Combining **C** (for open decisions blocking work) → **A** (for settled permanent ADRs) is strongest. |
| **10** | **Real project status from GitHub** *(Zero-Agent Derived)* | Direct read of Git branches, unmerged commits ahead of `main`, open/merged PRs, review states, Check Runs / Commit Statuses, and Issue open/closed state. | **Live telemetry badges on stations & track tips:** PR pill (`#48`), CI dot (green/red/amber), unmerged-commit pip count (`+4`), and branch head indicator. | 100% factual, zero agent tokens to produce. Main cost is API freshness/polling rate limits (mitigated by single GraphQL batch + ETag caching). |
| **11** | **Plan vs reality** *(Zero-Agent Derived)* | Cross-check planned graph (Issues / Milestones / `.lattice/frontier.md`) against actual Git/PR activity: e.g., code merged on an "uncommitted" capability, open PR touching paths outside active capability, or closed Issue with zero linked commits/PRs. | **Split / offset ghost overlay or amber divergence halo:** shows planned rail vs actual realized rail, flagging mismatches (e.g., "Settled without linked PR" or "Active code on uncommitted branch"). | Zero authoring burden. Requires deterministic matching rules (commit trailers, PR `Refs #N`, or path-to-branch mapping in `.lattice/areas.json`); otherwise false positives erode trust. |
| **12** | **Meaning carried by visuals (color & shape)** | Formalized design grammar mapping semantic primitives to non-overlapping visual channels (Hue = product area; Line stroke = certainty/realization; Shape = node type; Fill = completion stage; Halo = attention/turn). | Dedicated **Semantic Grammar Legend** + toggleable **Analytical Lenses** (Default Map, Blockers & Leverage, Plan vs Reality, Momentum/Age) so the base map stays legible. | Encoding all 25 items simultaneously causes visual overload. Assigning 6–7 core dimensions to permanent geometry/color and routing secondary analytics (#16, #19, #23, #25) to lenses/badges preserves instant readability. |
| **13** | **Enriched data conveyance** | Graph computation layer atop raw GitHub/Git data: critical-path highlighting, transitive unlock counts, velocity sparklines, and interactive drill-down from any station directly to its diff/PR/ADR. | **Interactive spatial storytelling:** zoomable transit map where clicking a station reveals its diff, done predicates, assumptions, and blast radius—turning a flat tracker into an executive & engineering control room. | Requires a lightweight client-side compiler + interactive canvas/SVG renderer (e.g., static HTML generated by `lattice build-map`), rather than raw GitHub Projects UI alone. |
| **14** | **"You are here" (active work)** | **A.** Active Capability Issue (`state:active` label or Projects v2 `Status = Active`, WIP=1 enforced) + current local Git `HEAD` branch / most recent active PR.<br>

<br>**B.** Versioned `.lattice/frontier.md` pointing to active capability + step. | **High-contrast pulsing train/locator beacon** ("YOU ARE HERE") anchored to the active station, with subtle spotlight on its branch and immediate next stop. | **A** tracks real-time repo activity and works for remote viewers; **B** guarantees unambiguous single-active-frontier state offline on a fresh clone. Combining both lets #11 detect when local `HEAD` drifts from the declared frontier! |
| **15** | **Parked & unfinished work** | **A.** Open Issue with `state:parked` label + optional `Parked-Reason:` comment/trailer + linked stale branch or PR (`parked/` branch prefix).<br>

<br>**B.** Git tag or custom ref (`refs/lattice/parked/<slug>`) preserving exact commit SHA even if the working branch is deleted.<br>

<br>**C.** Closed Issue with `state_reason: not_planned` + `parked` label. | **Siding / pocket track** off the main branch ending in a bumper stop, showing branch/ref location, last commit age, and a "resume" pointer. | **A** is visible in GitHub Issues and preserves PR diffs, but unmerged branches accumulate clutter. **B** keeps branch list clean while never losing commits, though invisible in GitHub Web UI. **A** with explicit branch pointer is easiest for humans and agents. |
| **16** | **What changed since you last looked** *(Zero-Agent Derived)* | **A.** Client-side / local watermark (stored in browser `localStorage` or `.git/lattice-last-seen` / `refs/lattice/seen/<user>`) recording last-viewed timestamp + `main` SHA; diff current graph snapshot against watermark.<br>

<br>**B.** GitHub Events API / Issue `updatedAt` + `git log <last_sha>..HEAD`. | **Bright "NEW / CHANGED" delta rings & timeline scrubber:** newly landed stations glow, state transitions show old→new micro-pills, and a top banner summarizes `+3 stops, 1 new blocker, 2 assumptions`. | **A** is private, per-viewer, zero GitHub write cost, and works completely offline for Git deltas. No need to pollute GitHub with "read receipts." |
| **17** | **What can proceed right now** *(Zero-Agent Derived)* | Topological query over Issue Dependencies: open Issues/Sub-issues where `state != blocked`, `state != parked`, and **100% of `blockedBy` nodes are `CLOSED` (`completed`)**. | **Green "READY / GO" signal halo** on unlocked stations (mirrors `beads`'s `bd ready` concept), with a one-click filter showing only actionable next stops. | Completely derived once dependencies (#5) are accurate. Zero AI tokens to maintain. |
| **18** | **Who needs to act (Owner vs AI Agent)** | **A.** Scoped turn labels (`turn:owner`, `turn:agent`) on Issues and PRs.<br>

<br>**B.** PR Review Requests + Issue Assignees (e.g., review requested from owner = owner turn; `CHANGES_REQUESTED` or unassigned ready sub-issue = agent turn).<br>

<br>**C.** Combined inference rule: open Decision Issue, PR awaiting review, or unconfirmed `Assumed:` item → Owner; ready Sub-issue or red CI on agent PR → Agent. | **Distinct actor glyph badge** on each actionable station (e.g., solid human silhouette / gold border for Owner; geometric circuit/diamond glyph / cyan border for AI Agent) + split "Owner Queue vs Agent Queue" tray. | **C** minimizes manual labeling by deriving ~80% of turns from PR/CI/Decision states, while allowing explicit **A** (`turn:owner`) override when an agent hits an ambiguous human judgment call. |
| **19** | **Impact and leverage** *(Zero-Agent Derived)* | Directed graph traversal over `blocking` edges: compute **direct fan-out** (immediately unblocked steps), **transitive downstream count** (total future stops unlocked), and **cross-branch reach** (number of other product branches unlocked). | **Station diameter / aura glow + numeric unlock chip** (e.g., `⚡ unlocks 6 stops across 2 branches`); "Leverage Lens" dims leaf nodes and illuminates bottlenecks. | Pure graph math (zero LLM cost). Accuracy scales directly with how faithfully `blocked by` edges are recorded. |
| **20** | **Release scope** | **A.** GitHub **Milestones** (assign in-scope Issues/PRs to Milestone `v0.4`; unassigned = out of scope).<br>

<br>**B.** Projects v2 `Release` / `Iteration` field.<br>

<br>**C.** Git tag + GitHub Release (Immutable Release) once cut. | **Horizontal translucent fare-zone band / cut-line** spanning across all product branches labeled with the Milestone name and completion bar (`7/10 settled`); out-of-scope stations sit above the cut-line. | **A** is native on PFv, appears directly on Issues/PRs, auto-calculates completion %, and maps cleanly to a single GitHub Release. Only limitation: an Issue can belong to at most one Milestone (actually a benefit for crisp scope boundaries). |
| **21** | **Evidence vs completion** *(Zero-Agent Derived)* | Three distinct native signals per capability/step:<br>

<br>1. **Code exists:** commits/PR linked (`Refs #N`).<br>

<br>2. **Evidence verified:** latest PR head `statusCheckRollup == SUCCESS` (green CI/tests) + done-predicate checkboxes checked.<br>

<br>3. **Accepted & done:** PR merged to `main` AND Issue closed as `completed` (by owner approval). | **Progressive station fill:**<br>

<br>• Hollow outline = Planned<br>

<br>• Quarter/hatched fill = Code committed<br>

<br>• Half-fill + green ring = Tests/CI passing (Evidence)<br>

<br>• Solid filled + checkmark = Merged & Accepted (Settled). | Eliminates the classic AI coding failure mode ("agent wrote code, called it done"). Completely derivable from Git + CI + Issue state without extra manual status prose. |
| **22** | **Unmapped work & scope drift** *(Zero-Agent Derived)* | **A.** Commits on `main` or open PRs lacking a valid `Capability:` trailer or `#issue` reference.<br>

<br>**B.** Branches not linked to any open PR or Capability.<br>

<br>**C.** Files modified outside the declared path globs of the active capability (`.lattice/areas.json`). | **Unattached "off-grid" grey rail / floating drift tray** beside the map showing orphan branches, untagged commits, and out-of-scope file touches with a one-click "Attach to station" prompt. | Purely derived via Git + GraphQL diff. Creates immediate visual pressure against stealth scope creep without blocking experimentation. |
| **23** | **Age and momentum** *(Zero-Agent Derived)* | Timestamps from Git commits (`authorDate`), PR `createdAt`/`updatedAt`, Issue `createdAt`/`updatedAt`, and `blockedBy` link creation events (timeline API). Compute days-in-state, commit frequency (7d/30d), and staleness thresholds. | **Motion & patina cues:** crisp high-saturation rail + subtle velocity chevron for active branches; desaturated/cool tint + age pill (`18d blocked`, `34d idle`) for stagnant work. | Zero authoring cost. Timeline event pagination can cost extra API calls if computed per-issue; approximate blocker age cheaply from blocking issue's `createdAt` or `updatedAt` in the single GraphQL batch. |
| **24** | **Assumptions in force** | **A.** Event-sourced Git Trailers (`Assumed: <claim>` in commits; cleared by `Confirmed-Assumption: <id>` or `Revised-Assumption: <id>` in later commit/PR).<br>

<br>**B.** Standardized checkbox block in PR/Issue body (`- [ ] ASSUMED: ...`; checking the box confirms it).<br>

<br>**C.** Dedicated `kind:assumption` sub-issue (open = in force, closed = confirmed/invalidated). | **Amber warning flag / pinned post-it tag** attached to the station or track segment where the assumption entered; fades/clears once confirmed, glows red if aged past threshold. | **A** is frictionless for AI agents during coding (~15 tokens/trailer) and fully versioned in Git, though resolving an assumption requires a clean ID or exact-string match (e.g., `Assumed: [A-14] ...`). **B** lets the owner confirm with a single checkbox click in GitHub Web UI. **A + auto-rollup into PR checklist (B)** gives the best of both worlds. |
| **25** | **Certainty & freshness of shown facts** *(Zero-Agent Derived)* | Every datum in the compiled semantic JSON carries metadata: `{ source: "git" | "github_api" | "inferred" | "manual_file", certainty: "established" | "inferred" | "unknown", observed_at: ISO8601 }`. | **Border style & provenance tooltip:** solid border = established (Git SHA / CI / explicit link); dotted border = inferred (e.g., path-heuristic area match or stale cache); `?` hollow badge = unknown; map header shows cache freshness (`synced 2m ago` / `offline git-only`). | Costs zero agent tokens; built entirely into the Lattice compiler schema. Prevents the visual from falsely presenting heuristic guesses with the same visual weight as verified Git/CI facts. |

---

## 3. Catalogue of Unconventional Uses & Assessments

*Ratings: **High / Medium / Low**. Burden assesses ongoing effort for both humans and AI agents.*

| Unconventional Pattern | Mechanism | What Semantics It Carries | Consistency | Machine-Readability | Robustness to Normal Use | Human / Agent Burden |
| --- | --- | --- | --- | --- | --- | --- |
| **1. Event-Sourced Git Trailers as a Semantic Ledger** | Commits include structured footers (`Capability:`, `Step:`, `Variant:`, `Assumed:`, `Resolves-Assumption:`, `Decision:`); compiler replays `git log` to fold current state. | Capabilities, steps, variants, assumptions in force (#24), and decision links without any external database. | **High** (with `commit-msg` hook) | **High** (`git interpret-trailers` / `%trailers`) | **High** (survives rebases; caution: GitHub squash-merge concatenates or drops commit bodies unless configured to keep commit messages!) | **Very Low** for agents (~30 tokens); **Low** for humans if assisted by git hook/template. |
| **2. Competing PRs (`Refs #N`) as a Prototype/Variant Arena** | Instead of 1 PR = 1 mergeable task, multiple PRs reference the same Capability Issue with `variant:<slug>` labels. Merged = chosen; closed-unmerged = abandoned experiment with rationale. | Prototyping choices, rejected alternatives, live diff comparisons (#8). | **High** | **High** (standard PR API + linked issue edges) | **High** (idiomatic GitHub, zero fragile hacks; just avoid `Closes #N` on non-chosen variants so GitHub doesn't auto-close the issue prematurely). | **Low** (agents already open PRs). |
| **3. Custom Git Refs (`refs/lattice/*`) for Hidden Machine State** | Store drift logs, parked pointers, compiled map snapshots, or per-user last-seen watermarks in dedicated refs outside `refs/heads/*` and `refs/tags/*`. | Parked work (#15), drift logs (#22), last-looked watermarks (#16) without polluting `main` commit history. | **High** | **High** (direct Git object/ref reads) | **Medium–Low** (standard `git clone` and `git pull` do **not** fetch custom refs unless configured in `.git/config`; invisible in GitHub Web UI; shallow clones drop them). | **Zero** for humans/agents once wrapped in CLI; **Medium** tooling complexity. |
| **4. Git Notes (`refs/notes/lattice`) for Post-Hoc Annotations** | Attach certainty tags, retrospective capability links, or assumption resolutions to already-immutable commits without rewriting history. | Fixing unmapped commits (#22) or resolving assumptions (#24) retroactively. | **Medium** | **High** (`git notes show`) | **Low** (GitHub Web UI does not display Git Notes; `git rebase` can orphan notes; requires explicit refspec fetch/push). | **Medium** (poor developer familiarity; agents frequently forget `--ref` push syntax). |
| **5. Hidden HTML Comment Payloads (`<!-- lattice: {...} -->`) in Issue/PR Bodies** | Embed strict machine-readable JSON/YAML inside HTML comments at the bottom of Issue or PR descriptions (pattern used by `release-please` and Terraform bots). | Typed metadata on Personal Free Private repos (substituting for Org-only Issue Fields), assumption lists, and bot-managed state. | **High** (when bot-written) | **High** (deterministic regex/JSON parse) | **Medium** (humans editing the Markdown body in Web UI can accidentally delete or corrupt the hidden block; invisible in rendered view). | **Zero** if Actions writes it; **Medium** if agents must edit it without clobbering prose. |
| **6. Empty Anchor Commits & Namespace Tags (`refs/tags/lattice/...`)** | Create `git commit --allow-empty` or annotated tags to record parked checkpoints, decision milestones, or phase boundaries right inside the DAG. | Evolution anchors (#1), parked snapshots (#15), decision sign-offs (#9). | **Medium** | **High** | **Medium** (empty commits clutter `git log` for humans and get stripped by default during squash-merge or `git rebase` unless `--keep-empty` is passed). | **Low–Medium** (feels unnatural to human contributors). |
| **7. GitHub Check Run `actions` Buttons as Owner Governance Gates** | A lightweight GitHub App posts a Check Run with up to 3 buttons (e.g., *Approve Override*, *Confirm Assumptions*, *Park*) firing `check_run.requested_action` webhooks with authenticated actor identity. | Owner authority, governed actions, assumption sign-off (#18, #21, #24) on **Personal Free Private repos** without Enterprise Environments. | **High** | **High** (typed webhook payload) | **High** (native GitHub UI, cryptographically verified actor). | **Very Low** for owner (1 click); **High** initial setup (requires hosting a tiny webhook handler + GitHub App). |
| **8. GitHub Reactions (`👍`, `👀`, `🚀`) as Zero-Comment Semantic Signals** | Owner reacts `👍` on an assumption comment to confirm it, or `👀` on an issue to mark "reviewed/seen". | Assumption confirmation (#24), "last looked" (#16), quick owner approval (#18). | **Low** | **Medium** (requires extra REST/GraphQL reaction fetches) | **Low** (accidental clicks, zero audit trail of *why*, ambiguous if collaborators ever join). | **Very Low** for humans; **Poor** reliability for governance. |
| **9. Branch Naming Path as Architectural Taxonomy** | Enforce `area/subarea/cap-id/step-N` or `parked/area/slug` branch naming conventions. | Product branches (#2), active work (#14), parked work (#15), unmapped work (#22) with zero GitHub API calls. | **Medium–High** (with `pre-push` hook) | **High** (pure string split) | **Medium** (branch names disappear after branch deletion on merge unless preserved in merge commit message or PR `headRefName`). | **Low** (agents follow branch templates reliably if given a `lattice start` command). |
| **10. GitHub Discussions Q&A (`isAnswer`) as Decision Registry** | Each architectural choice is a Discussion in category `Decisions`; candidate options are top-level comments; chosen option is marked as the Accepted Answer. | Decision variants (#9) with structured option threading and human readability. | **Medium** | **Medium** (**GraphQL-only**, no REST API, no offline clone) | **High** in GitHub Web UI, **Poor** offline/portability (cannot be linked in native Issue `blocked by` dependencies!). | **Medium** (forces agents to invoke GraphQL mutations to read/write decisions). |
| **11. Sentinel / Pinned Issues as Living State Beacons** | Pin up to 3 special issues: e.g., `#1 [FRONTIER]` (active capability), `#2 [ASSUMPTIONS]` (open assumptions rollup), `#3 [MAP]` (rendered Mermaid/link). | Instant human visibility of "You are here" (#14) and assumptions (#24) on the repo's Issues tab. | **High** (if auto-updated by Actions) | **High** | **High** (native UI prominence; caution: concurrent edits create noise if edited on every commit rather than PR events). | **Zero** if Actions updates them as read-only mirrors. |
| **12. Deployment Environments as Evidence-vs-Completion Stages** | Emit Deployment API events for `evidence-passed` and `accepted-settled` against commit SHAs. | Distinguishing CI-verified vs owner-accepted states (#21). | **Medium** | **High** | **Medium** (misleads developers who expect Deployments to mean production hosting; Environment protection rules gated on PFv). | **Medium** (adds confusion vs using standard Checks + PR Merge + Issue Close). |

---

## 4. Production and Reading Cost Comparisons

*Documented benchmark figures are cited explicitly; token estimates for file/trailer operations are calculated from standard ~4 chars/token BPE tokenization.*

### 4.1 Production Cost (AI Agent & Human Authoring vs. Deterministic Code)

| Semantic Task | Approach A: Repo JSON/MD Files (Current Lattice) | Approach B: GitHub UI / API Mutations via Agent | Approach C: Git Conventions (Trailers + Branch + PR Template) | Zero-Model Deterministic Code Derivation |
| --- | --- | --- | --- | --- |
| **Record step progress & capability link** | Read `map.json` + `frontier.json` + edit + commit: **~800–2,500 tokens**, 2–4 tool calls, merge conflict risk on parallel branches. | Call MCP / `gh issue comment` + update Project field: **~1,400–19,000+ tokens** (depends on MCP vs `gh`), 1–3 API calls. | Append 3 lines (`Capability:`, `Step:`, `Refs:`) to commit message agent already writes: **~25–40 output tokens**, **0 extra calls**. | Compiler parses `git log` + PR `closingIssuesReferences`. |
| **Record an assumption made during coding** | Edit `frontier.json` or `drift.jsonl`: **~300–900 tokens**, extra file diff. | Open Issue comment via API: **~1,000+ tokens**, triggers secondary rate limits at scale. | Append `Assumed: [A-14] ...` trailer in commit: **~15–25 output tokens**, **0 extra calls**. | Compiler aggregates unresolved `Assumed:` trailers; Actions mirrors summary into PR body checklist. |
| **Track status, CI, blockers, readiness, leverage, age, drift, certainty (#1, #10, #11, #16, #17, #19, #21, #22, #23, #25)** | Agent manually writes status prose / updates `handoff.json`: **~1,000–3,000 tokens/session**, high hallucination/staleness risk. | Agent polls & summarizes GitHub state into comments: **~5,000–20,000 tokens/session**. | **0 agent tokens.** | **100% derived by Lattice CLI/Action** from Git DAG + 1 GraphQL query. |
| **Define a new capability, prerequisites, or product branch (#2, #3, #5, #6, #7)** | Edit `map.json`: **~500–1,500 tokens**, offline, PR-reviewed. | Owner fills Issue Form in Web UI (**0 agent tokens**) or agent runs `gh issue create`: **~300–900 tokens**. | Owner creates Issue + Sub-issues + `blocked by` in GitHub UI (**0 agent tokens**). | Compiler reads Issue graph directly. |
| **Record a settled architectural decision (#9)** | Edit `decisions.json`: **~400–1,000 tokens**. | Create Discussion via GraphQL: **~1,000–2,500 tokens** (no offline record). | Write concise MADR file `docs/adr/NNNN.md` + `Decision:` trailer: **~250–600 tokens**, permanent & offline. | Compiler parses YAML frontmatter in `docs/adr/*.md`. |

**Answer to the owner's core cost question (Analysis + Documented Evidence):** Yes—deriving state from Git/GitHub usage **substantially reduces AI agent work and token spend**, for two compounding reasons:

1. **Eliminating redundant status maintenance:** At least 12 of the 25 items drop to **0 agent tokens** because code computes them directly from commits, branches, PRs, CI, and issue edges.
2. **Piggybacking on mandatory writes:** Encoding the remaining active-work semantics (`Capability:`, `Step:`, `Variant:`, `Assumed:`) as Git trailers inside commits the agent already produces reduces per-step bookkeeping from **~800–2,500 tokens** (editing JSON trackers) to **~25–50 tokens** (a **~95% reduction** in bookkeeping tokens) and eliminates JSON merge conflicts across parallel agent branches.

### 4.2 Reading Cost (Visual Builder vs. AI Agent Consumption)

**Documented Benchmarks (2026):**

* **OpenRouter Benchmark (Nov 11, 2026, Claude Sonnet 5.5):** Identical GitHub read task consumed **1,421 input tokens** via `gh` CLI (shell tool + 1-line hint), **1,406 tokens** via a 2-tool scoped GitHub MCP server, **3,315 tokens** via `gh` + a `SKILL.md` recipe, and **59,417 input tokens** via the default 46-tool GitHub MCP server (19,436 tokens of tool definitions per turn + 20,400 tokens for an unprojected JSON payload—42x the tokens and 17x the cost of `gh`).
* **Corsair Benchmark (Dec 17, 2026, fetching 5 newest issues in `cli/cli`):** Default GitHub MCP (46 tools, full issue bodies) consumed **15,371 tokens** (all 154 tools = **42,287 tokens** of schema alone); scoped MCP (1 tool, 3 projected fields) consumed **865 tokens**; `gh issue list --json` (including `--help`, 3 fields) consumed **886 tokens** (rising to **4,344 tokens** if full Markdown bodies were included).
* **Context File Studies (ETH Zurich `arXiv:2602.11988` Feb/Sep 2026; Codex Efficiency Study `arXiv:2601.20404` Jan 2026):** Concise human-authored `AGENTS.md` files (under ~150 lines) cut median agent runtime by **28.6%** and output tokens by **16.6%**, whereas bloated or auto-generated repo overview files increased token cost by **~20–23%** with zero or negative success gain.

**Documented GitHub Rate Limits (Verified Dec 19, 2026):**

* **Primary limits:** Authenticated user PAT = **5,000 REST req/hr** and **5,000 GraphQL points/hr**; `GITHUB_TOKEN` inside GitHub Actions = **1,000 req/hr per repository** (15,000 on Enterprise Cloud).
* **Secondary limits:** Max **100 concurrent requests**; max **900 REST points/min** or **2,000 GraphQL points/min**; max **80 content-creating requests/min** and **500/hr**; max **60s CPU time per 60s window**.

**Practical Reading Budgets:**

| Consumer | Recommended Read Mechanism | Calls per Refresh | Token / Rate-Limit Cost |
| --- | --- | --- | --- |
| **Visual Transit-Map Renderer** | 1 local `git log` + 1 batched GraphQL query (Issues, Sub-issues, `blockedBy`, PRs, `statusCheckRollup`, Milestones) + optional 1 Projects v2 query. Cache with `ETag` / `If-None-Match` (304 responses cost **0** REST limit) or rebuild on GitHub Actions webhook. | **1–2 GraphQL calls** (or **0** in offline Git-only mode) | **0 LLM tokens**; ~1–5 GraphQL points (supports 1,000+ refreshes/hr under PAT). |
| **AI Coding Agent (Session Start)** | Single local hydration command (`lattice prime --compact`) reading cached map snapshot + `.lattice/frontier.md` + `git status`. | **1 local shell call** (**0** GitHub API calls if cache fresh) | **~350–750 input tokens** (projected plain text/JSON, no raw GitHub issue bodies). |
| **AI Coding Agent (Ad-Hoc GitHub Lookup)** | `gh` CLI with strict `--json` field projection *or* scoped GitHub MCP (≤3 read-only tools) with field filtering. | 1 targeted call | **~865–1,420 input tokens** (vs 15k–59k for default GitHub MCP). |

---

## 5. Deviation-Detection & Inline Course-Correction Options

Because the owner uses a **personal GitHub account with Free private repositories**, server-side hard-blocking via Rulesets/Branch Protection is **not available** unless upgrading to Pro ($4/mo) or making a repo public. Inline agent correction should therefore be layered from fastest/local to slowest/remote:

| Layer | Mechanism | What Deviations It Catches | How Feedback Reaches the AI Agent Inline | Works on PFv? |
| --- | --- | --- | --- | --- |
| **1. Agent Runtime Hooks (Fastest — Pre-Action)** | Native harness hooks (e.g., Claude Code `PreToolUse` / `PostToolUse`, Cursor/Codex rules, or a `lattice` wrapper command) inspecting shell commands and edited file paths before/after execution. | Editing locked files, committing without `Capability:` trailer, switching branches off-frontier, touching files outside active product area, running unapproved `gh` mutations. | **Immediate inline stdout/stderr injection** directly into the agent's current turn—blocks or corrects the tool call *before* bad state hits Git or GitHub. | **Yes** (100% local) |
| **2. Versioned Client-Side Git Hooks (`core.hooksPath`)** | Repo ships `.githooks/commit-msg`, `.githooks/pre-commit`, `.githooks/pre-push` activated via `git config core.hooksPath .githooks` (run by `lattice init`). | Malformed Conventional Commit / missing trailers (`Capability:`, `Step:`), direct commits to `main`, bad branch naming, edits to locked paths, syntax errors in `.lattice/*` or ADRs. | `git commit` / `git push` exits non-zero with a **compact, machine-actionable fix recipe** (e.g., `ERR_MISSING_TRAILER: Re-run with --trailer "Capability: CAP-12"`). Coding agents self-correct on the next turn with ~150 tokens. | **Yes** (100% local, portable across Git hosts) |
| **3. GitHub Actions Validator Workflow (`pull_request`)** | `.github/workflows/lattice-guard.yml` running with **read-only** `contents`/`issues`/`pull-requests` permissions (or `pull-requests: write` solely for its own sticky comment). | Everything in Layer 2 (in case an agent bypassed local hooks with `--no-verify`), plus **cross-repo/GitHub invariants**: WIP=1 active capability violation, PR missing `Refs #N`, unresolved `Assumed:` items, plan-vs-reality drift. | Posts a red check status + `$GITHUB_STEP_SUMMARY` + single auto-updating PR comment (`<!-- lattice:guard -->`). Cloud agents (like Copilot/CI-polling agents) read the comment and push a fix commit. *Note: Cannot hard-block Merge button on PFv, only turns check red.* | **Yes** (detection & feedback yes; hard merge-block requires Pro/Public) |
| **4. Lightweight GitHub App Check Run** | Custom App receiving PR webhooks, running Lattice checks, posting line-level Check Run annotations + interactive owner override buttons. | Same as Layer 3, plus exact line-pinned annotations on offending files and 1-click owner overrides. | Visible inline on the PR "Files changed" diff and Checks tab; readable via `gh pr checks`. | **Yes** (requires hosting a tiny serverless webhook receiver) |
| **5. GitHub Agentic Workflows (`gh-aw`, Technical Preview)** | Scheduled or event-triggered read-only AI workflow that audits recent PRs/commits for semantic drift (e.g., implicit architectural assumptions not tagged with `Assumed:`) and stages fixes via deterministic "safe outputs". | Subtle semantic deviations that regex/AST hooks cannot catch (e.g., silently violating a non-goal in `axioms.json` or introducing an undocumented assumption). | Opens a scoped review comment or Draft/labeled Issue for owner triage; AI job has **zero repo write secrets**. | **Yes** (uses Actions compute + AI credits) |
| **6. GitHub Repository Rulesets (Server-Side Hard Enforcement)** | Native branch/tag rules + required status checks + commit/branch metadata regex rules. | Hard-blocks pushes to `main`, bypassing CI checks, unsigned commits, or bad branch/commit regexes. | Git push or merge API returns explicit server rejection message. | **No on PFv.** Basic rulesets/required checks require **Pro/Team** on private (or PFb); **commit/branch regex restrictions require Ent Cloud** on private. |

**Key security rule (Analysis):** Regardless of layer, **do not grant coding agents direct write tokens to mutate GitHub Issues, Projects, or `main`**. Restrict coding agents to feature branches and PRs; let deterministic GitHub Actions workflows (or `gh-aw` safe outputs) perform any automated label, check, or mirror updates.

---

## 6. Availability & Portability Matrix

*Verified Dec 19, 2026 against GitHub Docs (`GitHub's plans`, `About rulesets`, `About issue types`, `About sub-issues`, `About projects`, `Managing environments for deployment`).*

| Capability / Feature | Personal Free Private (**PFv**) | Personal Pro Private (**Pro**) | Personal Free Public (**PFb**) | Org Free Private (**OFv**) | Org Team Private (**Team**) | Org Enterprise Private (**Ent**) | Offline / Fresh Clone | GitLab / Gitea-Forgejo Portability |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Git Core (Commits, Trailers, Branches, Tags, Notes, Custom Refs)** | Yes | Yes | Yes | Yes | Yes | Yes | **100%** (Notes/Custom refs need refspec) | **100%** identical |
| **Issues, Labels, Milestones, Issue Forms (incl. `required`)** | Yes | Yes | Yes | Yes | Yes | Yes | No (API cache needed) | High (GitLab/Gitea have Issues, Labels, Milestones, Templates) |
| **Sub-issues & Hierarchy View** | Yes | Yes | Yes | Yes | Yes | Yes | No | Partial (GitLab Work Items/Tasks; Gitea lacks native sub-issues) |
| **Native `blocked by` / `relates to` Dependencies** | Yes | Yes | Yes | Yes | Yes | Yes | No | Partial (GitLab has linked/blocking issues—blocking is Premium+; Gitea has basic dependencies) |
| **Projects v2 (Custom Fields, Roadmap, REST & GraphQL)** | Yes | Yes | Yes | Yes | Yes | Yes | No | Low (GitLab Boards/Roadmaps differ significantly; Gitea Projects are basic kanban) |
| **Issue Types & Issue Fields** | **No** | **No** | **No** | **Yes** | **Yes** | **Yes** | No | Low (GitLab Custom Fields / Work Item Types differ) |
| **Repository Custom Properties** | **No** | **No** | **No** | **Yes** | **Yes** | **Yes** | No | Low |
| **Standard Pull Requests & Reviews** | Yes | Yes | Yes | Yes | Yes | Yes | Local diff only | High (MRs / PRs) |
| **Draft Pull Requests** | **No** *(Verify in account)* | Yes | Yes | **No** *(Verify)* | Yes | Yes | No | High (GitLab/Gitea Draft MRs/PRs are free) |
| **Stacked Pull Requests (`gh stack`, Preview)** | Yes *(Preview)* | Yes *(Preview)* | Yes *(Preview)* | Yes *(Preview)* | Yes *(Preview)* | Yes *(Preview)* | Local stacked branches work | Low (GitHub-specific API; GitLab stacked diffs via CLI) |
| **Rulesets, Branch Protection & `CODEOWNERS` Enforcement** | **No** | **Yes** | **Yes** | **No** | **Yes** | **Yes** | No (enforced via local hooks instead) | High (GitLab Protected Branches free; CODEOWNERS Premium+; Gitea Protected Branches free) |
| **Ruleset Commit/Branch Regex Restrictions** | **No** | **No** | **Yes** | **No** | **No** | **Yes** | Via local Git hooks | GitLab Push Rules (Premium+) |
| **GitHub Actions (CI Validator Checks & Summaries)** | Yes *(quota)* | Yes *(quota)* | Yes *(free)* | Yes *(quota)* | Yes *(quota)* | Yes *(quota)* | Partial (`act` / local CLI) | High (GitLab CI / Forgejo Actions) |
| **Environment Required Reviewers & Wait Timers** | **No** | **No** | **Yes** | **No** | **No** | **Yes** | No | GitLab Deployment Approvals (Premium+) |
| **Merge Queue** | **No** | **No** | **No** (Org Pub only) | **No** | **No** | **Yes** | No | GitLab Merge Trains (Premium+) |
| **Discussions (GraphQL-only)** | Yes | Yes | Yes | Yes | Yes | Yes | No | Low (no direct equivalent on Gitea; GitLab uses Issues) |
| **Releases, Auto-Notes & Immutable Releases** | Yes | Yes | Yes | Yes | Yes | Yes | Tags offline | High (Releases standard; immutability varies) |
| **Artifact Attestations (SLSA/Sigstore)** | **No** | **No** | **Yes** | **No** | **No** | **Yes** | No | Partial (Sigstore cosign works anywhere) |
| **GitHub Pages** | **No** | **Yes** (public site from private repo) | **Yes** | **No** | **Yes** | **Yes** (incl. private access control) | Local static HTML | GitLab Pages is free on private repos |

**Notable Strategic Option for the Owner (Analysis):** Moving a project from a **Personal Free account** (`[github.com/NESDUB/](https://github.com/NESDUB/)...`) to a **Free GitHub Organization** (`[github.com/](https://github.com/)<org>/...`) costs **$0** and immediately unlocks **Issue Types, Issue Fields, and Repository Custom Properties** on private repositories—while keeping everything else identical. Upgrading the personal account to **GitHub Pro ($4/mo)** instead unlocks **Branch Protection/Rulesets, `CODEOWNERS`, Draft PRs, and GitHub Pages** on private repos, but *not* Org-only Issue Types/Fields.

---

## 7. Prior Art: Tools & Methodologies Deriving Semantics from Git / GitHub

| Project / Methodology | How It Derives Semantics | Key Lesson for Lattice |
| --- | --- | --- |
| **Beads (`gastownhall/beads`)** | Local-first graph issue tracker for AI agents (SQLite/Dolt-backed) with explicit `blocks`/`discovered-from` dependency edges, `bd ready` (unblocked frontier), `bd prime` (low-token context dump), and `bd github sync`. | Directly validates separating a **fast, low-token local hydration command** (`prime`) and computed readiness (`ready`) from raw GitHub API calls. Also illustrates the complexity cost of bi-directional sync vs. split-authority. |
| **GitHub Spec Kit (`github/spec-kit`, 147K+ stars)** | Phased Markdown workflow (`constitution → specify → plan → tasks → implement → converge`) with 43 agent adapters and an extension ecosystem (`Architecture Guard`, `Quality Gates`). | Demonstrates that high-level intent/constitution belongs in versioned Markdown files, and shows the value of interoperating via standard `AGENTS.md` / extension points rather than inventing proprietary agent prompt loaders. |
| **`git-bug` (`git-bug/git-bug`)** | Distributed issue tracker storing all bug/issue state as immutable DAG objects inside custom Git refs (`refs/bugs/*`), with bridges to GitHub/GitLab/Jira. | Proves custom Git refs can hold a full offline-first issue graph, **and** reveals its biggest UX limitation: custom refs are invisible in GitHub Web UI and require non-standard `git` push/fetch workflows. |
| **Conventional Commits + `git-cliff` + `release-please`** | Extracts structured history, changelogs, and semver scopes from commit headers/footers; `release-please` stages releases as a persistent human-reviewed PR + hidden HTML metadata comments. | Proves two durable patterns: (1) commit conventions are the highest-leverage zero-API event stream, and (2) **staging bot-computed state into a PR** keeps humans in authority without giving bots direct pushes to `main`. |
| **Changesets (`changesets/changesets`)** | Requires each PR to drop a tiny unique Markdown file (`.changeset/<random-name>.md`) declaring intent/impact rather than editing a single shared changelog file. | Solves parallel-branch merge conflicts completely. If Lattice keeps branch-coupled intent files (e.g., seam changes or provisional notes), **one small file per PR/ADR** beats a single shared `map.json` or `decisions.json`. |
| **MADR / `log4brains`** | Numbered Markdown Architecture Decision Records (`docs/adr/NNNN-*.md`) with structured status/options frontmatter, compiled into an interactive timeline web UI. | Ready-made, human-readable replacement for `decisions.json` that renders cleanly in GitHub Web UI and compiles cleanly into visual decision nodes (#9). |
| **GitButler / Graphite / `git-branchless` / Jujutsu (`jj`)** | Models stacked diffs, virtual branches, and commit-evolution graphs natively rather than treating Git as linear commits. | Highlights how stacked PRs / branch topologies map naturally onto ordered steps (#3) and competing prototypes (#8). |
| **CodeScene / Gource / `git-of-theseus`** | Derives software evolution, architectural hotspots, momentum, staleness, and drift strictly from Git commit metadata and file churn. | Confirms that age, momentum (#23), evolution (#1), and unmapped file drift (#22) are best computed mathematically from Git history—never hand-authored. |
| **GitHub Agentic Workflows (`github/gh-aw`)** | Separates untrusted AI reasoning (read-only sandbox, zero secrets) from deterministic mutations ("safe outputs" job). | Gold-standard security model for automated GitHub governance when AI agents participate in triage or drift detection. |
| **`AGENTS.md` & `SKILL.md` Conventions** | Under-150-line repo instruction file + lazy-loaded procedural skills, backed by 2026 ETH Zurich and Codex efficiency studies. | Keeps coding-agent context lean: put conventions and CLI pointers in `AGENTS.md`, procedures in skills, and enforcement in executable hooks/CI. |

---

## 8. Architectural Alternatives & Recommendations

*In accordance with the brief, three coherent architectures are presented below before stating the recommended choice and its reasoning.*

### Three Candidate Architectures

| Option | Where Semantic Truth Lives | Strengths | Weaknesses |
| --- | --- | --- | --- |
| **Option A: Pure Git-First (Zero GitHub State)** | 100% in Git: `.lattice/` files + ADRs + Conventional Commits + Git trailers + branch naming + `refs/lattice/*`. GitHub is only a dumb Git host + PR viewer. | 100% offline, zero vendor lock-in, zero API rate limits, zero plan gating, atomic branch versioning for all 25 items. | Humans cannot edit priorities, blockers, or roadmaps in GitHub's UI; loses native Sub-issues, `blocked by`, Milestones, and Projects v2 roadmaps; parallel agents hit merge conflicts on shared state files unless using one-file-per-item patterns. |
| **Option B: Pure GitHub-First (Replace Repo Files)** | Everything moves to GitHub Issues, Sub-issues, Dependencies, Projects v2, Discussions, Milestones, and PRs. Only `AGENTS.md` stays in repo. | Zero JSON/tracker files in repo; rich GitHub UI for humans; zero file merge conflicts. | Breaks offline/fresh-clone usage; axioms, seams, and decisions cannot version atomically with feature branches; heavy reliance on API/tokens; Discussions are GraphQL-only; vulnerable to GitHub lock-in and PFv plan limits (no Issue Types/Fields, no Rulesets). |
| **Option C: Split-Authority Hybrid (Recommended)** | **Single owner per data class (no bi-directional mirroring):**<br>

<br>• **Git-versioned files** own branch-coupled *normative truth*: `AGENTS.md`, `.lattice/axioms.json`, `.lattice/areas.json` (product branches + path globs + locked globs), `.lattice/frontier.md` (active capability seams), and `docs/adr/NNNN-*.md`.<br>

<br>• **Git commits & PRs** own *execution events*: Conventional Commits + RFC-822 trailers (`Capability:`, `Step:`, `Variant:`, `Assumed:`, `Decision:`) + competing `Refs #N` PRs.<br>

<br>• **GitHub Issues / Sub-issues / Dependencies / Milestones** own the *mutable work graph*: capabilities, steps, blockers, priorities, release scope, and parked status.<br>

<br>• **Compiled projection (`lattice build-map`)** merges all three deterministically into `transit-map.json` + interactive visual (with explicit certainty/freshness tags). | Best of both worlds: zero JSON merge conflicts on work tracking; 100% offline degradation (Git-only mode still renders realized evolution, branches, variants, assumptions, and ADRs with `certainty: "offline_git_only"`); works cleanly on **Personal Free Private repos**; cuts agent bookkeeping tokens by ~90%+. | Requires a small compiler (`lattice build-map`) that joins two sources (Git + 1 GraphQL query) and surfaces disagreements explicitly as Plan-vs-Reality (#11). |

### Concrete Recommendations (with Reasoning)

1. **Adopt Option C (Split-Authority Hybrid) — replace `map.json`, `decisions.json`, and `handoff.json`, keep `axioms.json`, `areas/rules`, and `frontier.md`.**
* *Reasoning:* `map.json` duplicates GitHub Issues + Sub-issues + native `blocked by` dependencies (all GA and free on PFv) and causes constant edit overhead and merge conflicts. `decisions.json` is strictly worse than MADR files (`docs/adr/NNNN-*.md`) for human readability and diffing. `handoff.json` should be eliminated in favor of a deterministic `lattice prime` command that synthesizes current branch, active frontier, open assumptions, and failing checks on demand (~400–700 tokens). Conversely, axioms, locked-path rules, product-area-to-path mappings, and active design seams *must* stay versioned in Git so they diff with code and work offline.


2. **Standardize a 5-trailer Git vocabulary + scoped labels (with automatic upgrade to Issue Types/Fields if hosted in a Free Org).**
* *Trailers:* `Capability: CAP-N`, `Step: M`, `Variant: <slug>`, `Assumed: [A-N] <claim>`, `Resolves-Assumption: A-N`, `Decision: ADR-NNNN`.
* *Labels (PFv-compatible):* `kind:{capability,step,decision}`, `area:<branch/subbranch>`, `state:{uncommitted,active,settled,parked}`, `prio:{p0,p1,p2}`, `turn:{owner,agent}`, `variant:<slug>`.
* *Reasoning:* Works identically on Personal Free Private repos today, costs ~25–50 agent tokens per commit, and requires zero GitHub write permissions for coding agents.
* *Alternative:* Move Lattice-governed repos into a **Free GitHub Organization** to replace `kind:*` and `area:*` labels with native Issue Types and Issue Fields at $0 cost.


3. **Model prototyping variants (#8) as competing PRs linked via `Refs #N` (never `Closes #N`) and `variant:<slug>` labels.**
* *Reasoning:* Avoids creating fake tracker entries for spikes—the actual branch diff, CI status, and review comments *are* the variant record, and GitHub's native PR states (`open` / `merged` / `closed`) map 1:1 to `active` / `chosen` / `abandoned`. (Avoid relying on Draft PR state on PFv due to Pro plan gating.)


4. **Compute 12+ semantics deterministically in `lattice build-map` and expose `lattice prime` for agents instead of default GitHub MCP.**
* *Reasoning:* Grounded in the Nov–Dec 2026 OpenRouter and Corsair benchmarks (15k–59k tokens for default GitHub MCP vs ~350–1,400 tokens for local CLI/`gh` projection) and the Jan–Sep 2026 `AGENTS.md` efficiency studies.


5. **Enforce conventions inline with Layer 1 (agent hooks) + Layer 2 (`.githooks/`) + Layer 3 (Actions PR check), rather than waiting on GitHub Rulesets.**
* *Reasoning:* Gives immediate inline course correction on Personal Free Private repos today with zero paid plan requirements, and naturally upgrades to hard merge blocking if a user enables Pro/Team Rulesets or makes a repo public.


6. **Separate the visual transit map into a Core Layer (6–7 permanent encodings) + Toggleable Lenses.**
* *Reasoning:* Permanent encodings handle Evolution (Y-axis), Product Branches (color lines), Workflow Steps (ordered stations), Evidence-vs-Completion (fill stage), Blockers (red gate), Active Work (beacon), and Release Scope (fare zone). Secondary analytics—Age/Momentum (#23), Leverage (#19), Changed-Since-Last-Look (#16), Plan-vs-Reality (#11), and Certainty (#25)—appear via toggleable lenses and station drawers so the map stays readable at a glance.



---

## 9. Open Risks and Unknowns

1. **Squash-Merge Trailer Loss:** GitHub's default Squash-and-Merge UI replaces individual commit bodies with the PR title/description unless repository settings are explicitly set to *"Default to pull request title and commit details"* (or merge commits / rebase-and-merge are used). If an agent writes `Assumed:` or `Step:` trailers across 4 commits and the owner squash-merges with a generic message, those trailers vanish from `main`. **Mitigation:** Configure squash-merge commit defaults and have the `lattice-guard` PR Action roll up all commit trailers into a canonical block in the PR body before merge.
2. **Draft PR Plan Gating on Personal Free Private Repos (Verify in Account):** GitHub's plan documentation has historically gated Draft Pull Requests on private personal repositories behind GitHub Pro. Verify whether Draft PRs are enabled on your current personal private repos before designing any workflow around `isDraft`; using `variant:*` / `state:wip` labels on standard PRs avoids this risk entirely.
3. **Free Private Repo Hard-Enforcement Ceiling:** Without GitHub Pro ($4/mo) or public visibility, an owner or a misconfigured token with push access can still bypass a red Actions check or push directly to `main`. Local hooks (`--no-verify` bypassable) and Actions checks provide *high-visibility detection and agent correction*, not cryptographic server-side prevention.
4. **GitHub Actions Private Compute Billing Changes:** Private repository Actions usage draws from a monthly included compute allowance before incurring per-minute charges. Keep `lattice-guard` and `lattice build-map` fast (sub-15s shell/Go/Node jobs without heavy Docker builds) and avoid running full map rebuilds on every single push to feature branches.
5. **Stacked PRs Preview Churn:** Native Stacked PRs (`gh stack`) entered Public Preview in July 2026 and still lack cross-fork support and legacy merge-endpoint compatibility. Treat Stacked PRs as an optional enhancement for ordered steps (#3), not a required primitive, until GA.
6. **Personal-to-Org Migration Friction:** If Lattice eventually relies heavily on Org-only features (Issue Types, Issue Fields, Custom Properties), personal-account adopters will experience a degraded schema unless Lattice treats Labels as a first-class schema backend rather than an afterthought.
7. **Assumption Resolution Ergonomics:** Event-sourced `Assumed: [A-N]` trailers are nearly free to *emit*, but humans rarely remember to type `Resolves-Assumption: A-14` in a commit message. Pairing commit-emitted assumptions with an Actions-synced checkbox list on the PR/sentinel issue (so the owner can confirm an assumption with one click in GitHub Web UI) needs prototyping to confirm low friction without split-brain conflicts.
8. **Multi-Repo GraphQL Scale Limits:** A single-repo transit map fits comfortably inside 1 GraphQL query (1–5 points). Expanding Lattice to multi-repo systems (e.g., separate frontend, engine, and CLI repos) will hit GraphQL node-count and 60-second CPU secondary rate limits unless backed by an incremental webhook/event cache.
