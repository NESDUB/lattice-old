# Research report 03b · ChatGPT · GitHub usage that conveys the project evolution map

**Received** December 19, 2026, from a ChatGPT research agent, in answer to the neutral [brief 03](briefs/03-github-conveys-the-map.md). The same brief was answered by Gemini as [03a](03a-gemini-github-conveys-the-map.md). The agent saved the report in its own ChatGPT library, not in GitHub; it was downloaded and added here.
**Status** Research input, not a decision. Synthesized with 01 and 03a in [chapter 12](../project-intelligence/12-github-direction.md).
**Method stated by the report** Same-day checks of official GitHub and Git documentation and changelogs (date checked 2026-12-19 for every inventory row), about 206 cited sources, and a local synthetic experiment measuring characters, not model tokens. No live qualification against the owner's private repositories.

**Our spot checks** (December 19, 2026, against the GitHub API and local Git):

| Claim | Our check | Result |
|---|---|---|
| Issue types and issue fields are available on personal accounts (GA November 2026) | GraphQL on a personal repository: `issueTypes`, `issueFields`, `viewerCanSeeIssueFields` | **Confirmed**: the fields exist and Task, Bug and Feature are enabled. This corrects reports 01 and 03a, which said organization-only |
| `relates to`, `blocking`, duplicates and issue-linked branches exist on issues | GraphQL schema introspection of `Issue` | Confirmed: `relatesTo`, `blocking`, `duplicateOf`, `linkedBranches` |
| A branch named `area/ui` prevents creating `area/ui/transport` | Reproduced locally with Git | Confirmed: "cannot lock ref … 'refs/heads/area/ui' exists" |
| Draft pull requests are free on private repositories since May 2025 | Not checked (would require creating a pull request) | Unverified; contradicts 03a, which said Pro-gated |
| Issue artifacts are GA (December 10, 2026) | No `artifact` field found on `Issue` in GraphQL introspection | Unverified; may be REST or CLI only |
| Issue forms are still public preview | Not checked | Unverified; reports 01 and 03a describe them as GA |

Everything else is as the report states it. Its source list is included at the end.

---

# Research 03 · GitHub usage that conveys the project evolution map

**Research date:** December 19, 2026  
**Decision context:** Lattice; personal GitHub Free, private repositories; agent-produced semantics; neutral alternatives analysis.  
**Status:** Research and candidate conventions, not an adopted Lattice governing contract.

## 1. Summary of findings

The key opportunity is to treat ordinary development operations as **structured observations of intentional work**, rather than to create another manually maintained status tracker. GitHub already provides first-class work objects, typed relationships, priorities, release scope, integration evidence and discussion history; Git supplies an independently versioned record of code. Neither automatically understands why a product area exists, the intended order of work, what qualifies as accepted, or whether an assumption is still authorized.

| Finding | Consequence for the evolution map |
|---|---|
| GitHub Issues now go well beyond a flat backlog. Personal issue types and fields became GA Nov 11, 2026; sub-issues and dependency relationships are GA; issue artifacts were announced GA Dec 10, 2026. [personal-fields] [types-ga] [deps-ga] [artifact-ga] | On the owner's Free private repos, try native issue graphs before inventing hierarchy/dependency/priority tables. Qualify actual field visibility, APIs and permissions first. |
| Issue-linked branches (public preview), linked PRs, commit SHAs, reviews and checks are data, not prose. [linked-branch] [link-pr] [checks] | A step can acquire its live evidence automatically. An issue link is not an owner settlement, dependency permission or proof of completeness. |
| Product areas and implementation branches are distinct graphs. Git refs are mutable and may be deleted/rebased. [git-refs] [git-fetch] | Display durable product lanes separately from ephemeral Git branches. Native parent issues, a versioned taxonomy or a convention are all viable lane sources. |
| Operational history, intended roadmap and governance history have different clocks. GitHub state is not part of the Git commit tree. [git] [issuesapi] [project-api] | Store each observation with identity, source revision/time and freshness; display divergence rather than silently reconciling disagreement. |
| GitHub Free private gives basic Git, issues, Projects, PRs, Actions and APIs, but not the same protected-branch/CODEOWNERS/ruleset enforcement as public or paid private repos. [plans] [owners] [rules] [codeowners] | Read/write conventions can be cheap; **enforcement** is a different question. Local hooks and wrappers can stop mistakes before mutation; CI can detect afterward. They do not guarantee compliance by a credentialed actor. |
| Preview repository boards/statuses and native stacked PRs may reduce ceremony, but are not reliable requirements today. [status-preview] [status-update] [stack-preview] | Keep adapters optional and feature-discovered. Use issue/PR state independently of preview status. |
| Derived data is effectively zero *additional authored model tokens*; it is not zero computation, API calls, or reasoning cost. | Retrieve the one active path plus relevant edges from a deterministic projector. Test whether actual agent input/output tokens fall; synthetic estimates in §6 are not benchmark results. |
| A single graph can support views of history, dependency order, priorities and bottlenecks without equating them. | Use distinct rails/overlays, evidence and confidence glyphs, and stable IDs. Never turn presentation geometry into authorization or dependency truth. |
| There is no general reason to store all 25 semantics in one place. | Compare native issue-first, Git-convention-only, versioned desired-state and federated variants (§9); select source of truth **per claim** and boundary. |

**Central conclusion:** GitHub is capable of expressing most planning and operational relationships natively, especially after the 2025–26 Issues changes. The user's objective is not achieved by replacing a few JSON files with a board: the value lies in an identity/linkage contract that lets one action produce multiple trustworthy observations. An explicit plan or initial declaration is still needed for future work, order, alternatives and authority; no reliable parser can recover all these from a diff or timestamp.

For the first experiment, compare three equally scoped map prototypes on a Free private sandbox: (A) issues/sub-issues/dependencies + linked PRs, (B) Git trailers + versioned state or event stream, (C) a hybrid reading both. No new agent-side GitHub mutation permission is necessary for read-only comparison; deliberately test missing and conflicting data. The recommendation is conditional on measured coverage, cost and recoverability, not on an assumption that one architecture must win.

### 1.1 Definitions, baseline and research method

- The brief defines exactly 25 visual requirements. This report evaluates all of them; it does not assume that labels, issues, commit conventions or files are required choices. “Native” means documented GitHub-owned or Git-owned data; “convention” means an agreed interpretation of an otherwise general field; “derived” means deterministic computation, not another authored state copy.
- Repository context: the publicly observed Lattice snapshot was pinned to [4369aad3ae3e7dccd518b374713d242ecdf106da][lat-baseline]. Its [AGENTS.md][lat-contract] and [README][lat-readme] govern the owner boundary and single frontier and explicitly do **not** mandate a universal verification step. This report treats evidence, checks and completion as separate; a detection/approval gate is a candidate requiring owner authorization, not silently restored policy. The user's Free private setup is the deployment target, regardless of the public upstream repo.
- Feature inventory uses same-day primary-source inventory from the preceding research, and targeted same-day checks of current GitHub/Git docs and dated changelogs (notably the newer issue and PR capabilities, APIs, authentication, event retention and hooks). **Date checked for every inventory row: 2026-12-19.** “Established” means documented released behavior, exact original GA date not independently established; “inferred” is a plan inference rather than a tested entitlement; “?” means qualify. Release announcements may be ahead of docs; discrepancies are identified. No actual private-account qualification or remote write occurred.
- Scope: all meaningful native feature families for this semantic layer, not thousands of individual unrelated API fields. Distinguish primary source facts (linked inline) from our candidate interpretations, cost estimates and design proposals.
- Plan shorthand: **FP** = Free public (personal or organization, unless indicated); **FV** = Free private (personal or organization unless indicated); **P** = Pro personal private; **T** = Team organization private; **E** = Enterprise Cloud organization private/internal where supported. Paid public usually inherits public offering. Pro is not an organization plan; GHES is separate. “All” covers FP/FV/P/T/E with stated limitations. [plans] [pricing]
- Access: **R/G/W** = REST/GraphQL/webhooks; **CLI** = gh or Git; **MCP** = documented tool(s) as available for server version/auth/toolset. Reading with gh/MCP still uses APIs; an absent MCP tool does not imply no API. [gh-api] [mcp-config] [webhooks]

## 2. Feature inventory

All rows checked December 19, 2026. The next four tables enumerate the native objects and semantics, access and plan maturity; §2.5 expands writing permissions and operation patterns. FP/FV/P/T/E as above. “Read” is not authorization to write.

### 2.1 Planning, work relationships and project views

| Feature | Native data model / semantic payload | FP / FV / P / T / E | API / access (read; supported mutations via §2.5) | Maturity (as checked) and source |
|---|---|---|---|---|
| Issues | Number + global/node ID, title/body, state and closure reason, author, assignees, labels, milestone, comments | All | R/G/W, `gh issue`, MCP Issues | Established; multiple assignees on all repos since 2025-09-11. [issues] [issuesapi] [multi-assignee] |
| Issue types | Owner-level typed classification (default Task/Bug/Feature; up to 25; color/description) | All (account-level settings/permissions) | R/G/W, `gh api`; MCP varies | GA 2025-04-09; personal-account support GA 2026-11-11. [types-ga] [personal-fields] [types-api] |
| Issue fields (different from Projects fields) | Owner-level field schema + issue value, pinned-by-type; priority/effort/start/target defaults; text, number, date, single/multi-select | All inferred from personal/org release; check owner policy | R/G/W, `gh api`; MCP version-dependent | Personal GA 2026-11-11; multi-select GA 2026-08-07. Up to 25 fields; visibility may be restricted on public issues. [fields] [personal-fields] [multiselect-ga] [issue-fields-api] |
| Sub-issues | Ordered parent-child relationship; one parent per child; issue hierarchy; 100 per parent, depth 8 | All | R/G/W; CLI documented (or `gh api`); MCP toolset/version | GA 2025-04-09; 2025-09-11 parent API, cross-org and project/milestone inheritance. [subissues] [sub-api] [types-ga] [projects-rest-ga] |
| Issue dependencies | Directed blocked-by / blocking edge; blocked badge & filters; up to 50 each as launched | All explicitly | R/G/W; `gh api`; MCP status varies | GA 2025-08-21; not a transactional workflow gate. [depdocs] [deps-ga] [dep-api] |
| Relates-to issue relationships | Non-blocking related issue edge, without containment or closure | GitHub.com; Free inferred | R/G/W, timeline, search; CLI API | Preview 2026-08-07; GA 2026-09-25. [multiselect-ga] [related-ga] |
| Duplicates / references / issue timeline | State reason, duplicate/mention/cross-reference events, timestamps and actors | All | R timeline/events/G/W, `gh api` | Established; focused timeline preview 2026-12-03 (all GitHub.com plans). [timeline-api] [issue-events] [focused-timeline] |
| Markdown issue templates | Versioned .github/ISSUE_TEMPLATE/*.md; pre-filled body / label / assignee | All inferred | Git/R contents/G; create issue with CLI/MCP/R/G | Established. [forms] [issues] |
| YAML issue forms | Typed inputs, textarea, dropdown, checkboxes, required validations, output rendered into issue body | All inferred | Git/R contents; resulting issue R/G/W/CLI | **Public preview** per current docs. Not durable typed API values; API-created issues can bypass UI required inputs. [forms] |
| Labels | Repo-level named color/descriptions, N:M to issue/PR | All | R/G/W, `gh label`, MCP | Established; improved management/archiving GA 2026-08-27. [labels] [labels-ga] |
| Milestones | Repo-level title/description, due date, open/closed issue count; attached issue/PR | All | R/G/W, `gh api` or issue edit, MCP | Established. [milestones] [issuesapi] |
| Project v2 | User/org-level project, item = issue/PR/draft, custom fields (text/date/number/select/iteration/multi-select), board/table/roadmap | All (Free includes Issues & Projects) | G projectV2, R Projects, W project events; `gh project`, MCP support varies | Projects GA 2022-07-27; classic sunset announced 2024-05-23; REST added 2025-09-11. Up to 50 fields; 50,000 items incl. archive. [projects-ga] [projects] [projects-rest-ga] [project-limits] [project-api] |
| Projects hierarchy | Parent issue and sub-issue progress, hierarchical table view | All Projects (check view restrictions) | G/R underlying fields; CLI items | Hierarchy view GA documented in GHES 3.21 (2026-06-11); underlying parent/progress official docs. [project-parent] [hierarchy] |
| Project iterations and roadmap | Date range, target date, numbered or named iteration, vertical milestones, timeline positions | All Projects | G/R field values; `gh project` | Roadmaps GA 2023-03-23; iterations established. [roadmap-ga] [roadmap] [iterations] |
| Projects workflow automation | Auto-add/archive, set Status on item events; webhook/Actions or API for custom reconciliation | All; auto-add limits FP/FV 1, P 5, T 5, E 20 per project | UI built-in; R/G items; W; CLI API | Established. Auto-add not retroactive; existing matched items need backfill. [project-auto] [projects] |
| Project insights and status updates | Charts of item fields; project-level status, date range, commentary | Projects available; chart/history entitlement verify | UI; project APIs where exposed | Established. [projects] [project-update] |
| Issue status, repository boards and saved views | Repository issues board/table layout; named status incl. backlog/in progress/in review/done; automatic changes from assignment/link/PR readiness | Public preview GitHub.com; verify tenant eligibility; saved views available | R/G/MCP status; W/automation; UI boards | **Public preview 2026-11-23**, Dec 10 changes: Project status sync opt-in/off by default. Saved views and relations improvements 2026-09-25. [status-preview] [status-update] [related-ga] |
| Issue artifacts | Issue-scoped named Markdown/plan/link/embedded HTML, URL, edit version history | FP/FV/T/E named; P inferred from GitHub.com docs, confirm | R, `gh issue artifact` (CLI ≥ 2.103.0), MCP | **GA 2026-12-10** per newer changelog (docs still label preview). GHES 3.25 and data residency early 2027 are announced, not current. [artifact-ga] [artifact-docs] |
| Discussions | Repo/org forum, category format (Q&A, open-ended, announcement, poll), comments/answers | All GitHub.com where enabled (inferred; access follows repo) | G Discussions, W; `gh api graphql`; MCP if supported | Established; answer state only Q&A. [discussions] [discussion-api] |
| Repository topics / description / README | Repo taxonomy, human entry point, README versioned | All | R/G/CLI; Git for README; MCP repos | Established. Repo topics classify whole repos, not components. [topics] [repo-api] |
| Wiki / Pages | Separate wiki history, static published site from repo/build | Wiki/Pages FP/P/T/E; not FV; privately published Pages E org | Git/wiki, Pages build/deploy API/CLI | Established. Public website can expose private-repo contents unless access controlled. [plans] [pages] [private-pages] |

### 2.2 Pull requests, code integration and enforcement

| Feature | Native data model / semantic payload | FP / FV / P / T / E | API / access (read; supported mutations via §2.5) | Maturity/source |
|---|---|---|---|---|
| Pull requests | Number/node ID, head/base ref and SHA, commits, diff, description, author, open/merged/closed, merge commit, linked issues | All | R/G/W, `gh pr`, MCP Pull requests | Established. [pr] [pull-api] |
| Draft PR | Draft flag distinct from open/merge-ready, visible early work | All per 2025-05-01 changelog; some REST docs/pricing still stale | R/G/W, `gh pr create --draft`, MCP if tool provided | Free private and public from 2025-05-01. [draft-ga] [pull-api] |
| PR template | Versioned .github/pull_request_template.md or named templates | All inferred | Git/R contents; create body via R/G/CLI/MCP | Established. [pr-template] |
| Markdown task lists | Checklist in issue/PR text/comment; references unfurl to state | All | R/G comment/body; CLI/MCP reads | Established. Distinguish basic GFM checkbox list from dedicated sub-issue relationship. [tasks] [subissues] |
| Reviews and requests | Review submission with reviewer identity, commit context, approve/request changes/comment; review comments/threads | Basic PR reviewing All; multiple/required reviewer enforcement public + paid private | R/G/W, `gh pr review`, MCP | Established; latest approval may be dismissed by rule. [review] [owners] [plans] |
| Linked issues | Manual linking, closing keywords in PR body (or commit); linked issue may close on default-branch merge | All | G closingIssuesReferences, R issue timeline/PR links, W, CLI | Established; up to 10 manual links each side per docs. Closure is not Lattice settlement. [link-pr] [gql-pr] |
| Merge queue | Queue candidates evaluated with base and queued changes, merge-group CI | FP only **organization public**; E organization private; no FV/P/T private | R/G where supported, W `merge_group`, UI/CLI API | Established; async merge API GA 2026-10-01. [merge-queue] [async-merge] |
| Stacked PRs | Ordered same-repo PRs targeting prior branch; stack trunk, stack metadata; underlying Git commits | GitHub.com preview; verify plan/ownership and account; no cross-fork stacks | `gh stack` extension, UI, G read-only stack fields, async merge R | **Public preview 2026-07-30**; async merge API GA is not stack feature GA. Stack-level checks evaluated against trunk by current docs. [stack-preview] [stack-docs] [async-merge] |
| Commit statuses | State/error/failure/pending/success, context, description, target URL bound to commit | All basic | R/G/W, `gh api` | Established. Status is a claim with an issuer, not a test oracle. [status-api] |
| Checks API | Check suite/check run tied to SHA and App, conclusion, title/summary, annotations, actions/details URL | All basic checks; enforcement gated | R/G read/W; write requires GitHub App; CLI `gh pr checks`, MCP actions | Established. Custom write is extra permission. [checks] [check-runs] |
| GitHub Actions workflow/job/run | Versioned YAML, triggers, run SHA/event, job conclusion/logs, job summary, artifacts | All incl Free private with plan-specific compute/storage; standard hosted public free subject to terms | R/G for related checks, W, `gh run/workflow`, MCP Actions | Established. [actions-events] [actions-billing] [workflow-summary] |
| Dispatch events | `workflow_dispatch` typed inputs and ref; `repository_dispatch` event_type/client_payload; workflows on default branch | All where Actions enabled | R, `gh workflow run` / `gh api`, W/events | Established. Dispatch is invocation, not authorization. [actions-events] |
| Environments and deployment reviewer gate | Named environment, secrets, branch restrictions, required reviewers/wait timer, deployment rules | FP all relevant controls; FV no private env; P/T private env but not required reviewers/timers; E private env/approvals | R environments/deployments, G, W, CLI API | Established; custom protection-rule rollout verify separately. [env] [env-api] |
| CODEOWNERS | Versioned path patterns → user/team; requests review; approval requirement separately | FP/P/T/E; no FV native protection | Git/R contents, PR reviewer API | Established. Owners must have write access; match base-branch file, protect CODEOWNERS itself. [codeowners] |
| Branch protection | Required status/reviews, stale approval dismissal, linear history, restriction on force push/deletion | FP/P/T/E; no FV | R/G, CLI API, UI/admin | Established. [owners] |
| Rulesets (branch/tag) | Target refs, enforcement mode, rule parameters, bypass actors, ruleset layering/evaluation | FP/P/T/E; no FV | R/G/CLI API, W/settings, admin | Established. Rulesets can enforce eligible policies when owner configures them. [rules] |
| Push rulesets | Push restrictions on paths/extensions/length/size, inherited fork-network rules | T/E private/internal (docs specify Team plan and private/internal); no FV/P | R/UI/CLI API; admin | Established; blanket path deny affects legitimate owner changes; not equivalent to owner-specific permission unless designed with bypass policy. [push-rules] |
| Signed commits/tags | Signed Git object, verification state and key/signing identity | All for sign/verify; require on refs FP/P/T/E via rules | Git, R commit verification, G, UI | Established; cryptographic identity/integrity not semantic correctness or consent to policy changes. [signed] [git-verify] [rules] |
| GitHub App permissions / fine-grained credentials | Installation scoped to repos, separate permissions e.g. Contents/PR/Issues/Checks; user or app identity | All subject to admin installation/org policy | R/G/W, app token; CLI/MCP consume creds | Established. Explicitly owner-approved app write permissions outside normal PR required for mirror/dispatch. [app-perms] [app-diff] |
| Webhooks | Typed event payload incl actor/action/resource, delivery ID; app subscriptions depend on permission | All for supported repository events; org/project subscriptions differ | W, R deliveries; CLI API | Established. Handle delivery gaps and validate signatures. [webhooks] [webhook-best] [webhook-sign] |

### 2.3 Delivery, provenance, repository metadata and integrations

| Feature | Native data model / semantic payload | FP / FV / P / T / E | API / access (read; supported mutations via §2.5) | Maturity/source |
|---|---|---|---|---|
| Git tags / GitHub releases | Tag ref (lightweight/annotated; commit), release title/body, draft/prerelease, assets, target ref | All | Git, R/G/W, `gh release`, MCP repo tools | Established. A draft release is planning, not shipped. [git-tag] [releases] [release-api] |
| Auto-generated release notes | PR changes and contributors grouped by label; config in .github/release.yml; previous tag | All | UI, R generate notes, release CLI | Established. Useful curated change ledger; not a capability proof. [auto-release] [release-api] |
| Immutable releases | Enabled repository/org policy locks released tag and assets; provenance | All GitHub.com repositories per launch/community announcement; qualify settings access | UI, release/attestation API where exposed | GA 2025-10-28; public announcement says all repositories/organizations; exact tenant settings qualification recommended. [immutable] [immutable-ga] [immutable-community] |
| Deployment + statuses | Deployment ID/ref/SHA/environment, task, payload; queued/pending/in_progress/success/failure/etc. | Basic deployments All inferred; environment configuration gated separately | R/G/W, `gh api` | Established. Deployment success refers to a deployment record, not issue completion. [deployments] [deploy-status] [env] |
| Repository custom properties | Org-scoped schema (text/select/multi-select/boolean/URL), values per repo; target rulesets, filter repos | Organization repos only; base property docs do not provide full plan matrix; FP/FV org & T/E qualify before reliance; no personal P | R/G (GraphQL/URL feature in preview-announcement, confirm current), CLI API/W as exposed | Core GA 2024-02-14; GraphQL/URL extension announced 2025-12-09 in public preview. Useful fleet metadata, not per-capability metadata. [customprop] [customprop-ga] [customprop-gql] |
| Dependency graph | Manifests/lockfiles and dependency submissions by ecosystem, dependency/dependent relations, versions/license | All public/private when enabled and supported | R dependency submission/SBOM, UI; G where exposed; `gh api` | Established; defaults vary in docs, enable/check explicitly. [dep-graph] |
| SBOM | SPDX-compatible dependency inventory export | All where graph available | REST export endpoints, CLI API | Established; current API docs support generation/fetch. [sbom] |
| Dependabot/security alerts | Dependency risk/upgrade signals; code scanning alerts by rule/location/severity | Dependabot alerts basic Free; code scanning public, eligible org T/E private with Code Security add-on | R/G/W, CLI API; MCP Code Security | Established; separate security layer, not capability dependency. [plans] [security] |
| Artifact attestations | Signed provenance statement tied to artifact digest, workflow/commit/repo identity; optional SBOM | FP/public; P/T public only; E private/internal | Actions attest, R/CLI `gh attestation verify` | Established. Never equate build provenance with correctness or owner approval. [attest] [attest-concept] |
| Actions artifacts / caches | Workflow-produced file bundles and expiry; cache for builds | All Actions, quota/retention limits | R, `gh run download`, W run events, MCP Actions | Established. Artifact links may expire; store durable references/digests if important. [actions-billing] [workflow-summary] |
| GitHub Pages | Static HTML/CSS/JS site sourced from repo/build, optional deploy | FP; P/T/E private-repo source; private site only E organization; FV no Pages | Pages REST/UI/Actions deployment | Established. Candidate for a redacted public map; not a private-data workaround. [pages] [private-pages] |
| Repository insights/activity | Pulse/commits/network/forks; activities with actor, timestamps, ref changes, commit identity | Activity API/basic events inferred All; insights graphs FP/P/T/E | R stats/activity, git, W, CLI API | Established. [repo-api] [pulse] |
| Organization/enterprise audit log | Actor/action/time/repo security/admin events, plan-dependent access/retention/streaming | Organization UI depends tier; audit log API E; Free/Team lack API/Git activity details | R audit API E; admin UI; streaming where licensed | Established. Not complete immutable record of every issue-field change; don't assume paid audit substitutes for Git history. [audit] [audit-limits] |
| Autolinks | Prefix→external URL template (e.g. CAP-123 into external map) | Public; paid private per plans; not FV advanced autolinks | R autolinks/admin UI, `gh api` | Established. Good for cross-system stable IDs where eligible. [autolinks] [plans] |
| GitHub MCP server | Local OSS / remote toolsets mapped to GitHub APIs; tool selection, read-only mode and tools filters | Not a repository plan feature; credentials/endpoint capability/host subscription | MCP, underlying R/G; local binary/remote service | Official local server public preview announced 2025-04-04; remote server GA 2025-09-04. [mcp-launch] [mcp-ga] [mcp-config] [mcp-tools] |
| Copilot coding / cloud agent | Issue assignment → session → PR, review requests; prompts, branch identity, custom agent | Copilot entitlement and policy independent of repo plan; docs differ on Free vs all paid for cloud agent, test current account; third-party agents paid | UI/CLI/API where enabled; MCP; PR/events observable | Pro preview 2025-06-26 (URL dated June 25); GA for paid subscribers 2025-09-25. Current docs differ on Free entitlement; separate from paid third-party/Enterprise transition. [copilot-preview] [copilot-ga] [copilot] [copilot-review] [copilot-security] |
| Custom agent instructions | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` scoped to paths, `AGENTS.md`, custom `.github/agents/*.md` | Git versioning All; Copilot ingestion dependent on client/plan/support | Git/R contents/G/MCP; agent reads context | Current official docs; specific instruction support varies IDE, cloud agent, code review. [instructions] [customization] [agentsmd] |
| GitHub Spec Kit | Open-source CLI/skills; constitution, feature spec, plan, tasks/checklists, clarification/convergence | Local OSS, All repos; agent separate | Git files and CLI; GitHub API not required | Active OSS project, documented SDD workflow; GitHub blog 2025-09-30. Not a hosted authority or issue schema. [speckit] [specblog] |

### 2.4 Git-native semantic carriers (independent of GitHub plans)

| Git feature | Data model and access | Maturity / relevant limitation |
|---|---|---|
| Commit graph and trees | Content-addressed commits record tree, parent(s), author/committer, dates, message; `git rev-parse`, `log`, `show`, `diff`, `merge-base`; GitHub raw Git API | Established; branch heads move, commits immutable by object ID but history can be rewritten or become unreachable. Use code/state from a single selected ref; not dates alone. [git] [git-api] |
| Commit messages, Conventional Commits, Git trailers | Subject/body + structured terminal `Key: value` metadata; `git interpret-trailers`, `git log --format`, GitHub commit API; native Git format separate from Conventional Commits convention | Established; trailers portable and machine-readable. A trailer is authored metadata, not verified authority; squash/rebase may change SHAs or discard messages. [trailers] [git-format] [conv] |
| Git notes | Separate tree ref, normally `refs/notes/commits`, annotates an object without changing original commit; `git notes show/add`, explicit push/fetch refspec; historical GitHub commit-page support | Established; separate mutability/history, not automatically carried by ordinary clone/fetch configuration. Current UI/API semantics for custom notes refs need testing. Notes can host optional observer annotations or canonical metadata only with an explicit notes-fetch contract. [git-notes] [git-fetch] [notes-gh] |
| Branches/refs, worktrees and refspecs | Named pointers to commits, remote tracking refs, explicit custom refnames, working trees; `git branch`, `for-each-ref`, `update-ref`, `worktree`, `fetch`; R Git refs | Established. Branches are mutable ref pointers; using them as product-area taxonomy is a convention with maintenance costs. Custom refs require explicit fetch/push and may not have native UI, rules or webhook parity. [git] [git-refs] [git-fetch] |
| Annotated tags | Tag object with tagger/message, optional signature, pointed object; `git tag -a/-s`, `git verify-tag`, GitHub release/tag API | Established. Tags by convention are release anchors, but mutable unless protected/immutable; use recorded SHA and verify. [git-tag] [immutable] |
| Commit/tag signature and attribution | GPG/SSH/S/MIME verification (GitHub support), author/committer, co-author and sign-off trailers; `verify-commit` and GitHub verification metadata | Established. Authorship text/sign-off alone is not signature; valid signature alone is not evidence of authority or correctness. [signed] [git-verify] [trailers] |
| Tracked manifests/config/README/ADR/test files | File content in tree at specific commit; path + blob hash + history; `git show SHA:path`, `log -- path`, diff/blame | Established. Reviewed changes can co-version with code; explicit file-presence and schema validation. [git] [git-api] |
| Submodules | .gitmodules + gitlink points to exact external commit, separate checkout | Established. Represents source dependency/provider pin, not Lattice semantic component contract. [gitmodules] |
| Local-only state: reflog/stash/worktree, .git metadata, ignored drift logs | Machine-local transient state, not normally shared by clone | Established; local convenience only; do not use as cross-agent truth. [git] [git-format] |
| Raw patch/diff, paths, blame/history | Actual changes against base, tree ancestry and path-level history via Git/GitHub PR API | Established. Strong evidence for files changed, approximate affected areas via contract index; not proof of intent. [git] [pr] |


### 2.5 Additional surfaces and exact read/write boundaries

| Surface / data point | Read and write mechanism | Availability and maturity (check 2026-12-19) | Semantic use / caution |
|---|---|---|---|
| Repository identity, visibility, default branch, archived/fork/template flags, merge configuration, created/updated/pushed timestamps, feature toggles, language/topics, collaborators | REST repos and collaborators; GraphQL Repository; gh repo view/edit, API; authorized repo administrators change settings; actual Git language/path analysis local | All basic; advanced toggles gated by feature, established [repo-api] [gql-repo] [plans] | Repository identity and display context; timestamps are not project inception or acceptance. Changing settings exceeds routine PR authorization. |
| Issue-linked branch | Read issue-linked branch relationship (GraphQL Issue.linkedBranches); UI Development section; `gh issue develop` creates/links, or supported mutation/API. Creation is Contents/issue-link mutation, not just opening a PR. | **Public preview** per official docs; no separate paid restriction identified; check write permission/private sandbox [linked-branch] [gql-issue] [gh-develop] | Preview native connection; when a PR is created the sidebar branch relationship is replaced by linked PR. Do not rely on persistent branch links; existing names alone do not prove link. |
| Issue comments/reactions, pins/locks, assignee and closure reason | R/G timeline and comments/reaction/issue methods; authorized update, comment, pin/lock/assign; `gh issue comment/edit/close/reopen`; events selectively W | All basic established; advanced moderation actors permissions [issuesapi] [timeline-api] | Conversation, user sentiment, triage and milestones in time. Lock can limit comments, not make a record immutable. |
| PR ready-for-review, requested reviewers, assignees, review dismissal/thread resolution, close/reopen, mergeability and base/head changes | R/G/CLI `gh pr ready/edit/review/close`; W pull_request/review; merge separate endpoint and authorization | All basic, protected required review and queue gated; established [pull-api] [gql-pr] [owners] | Operational state; do not infer acceptance from resolution or number of approvals. |
| Branch comparison, tree/blob, diff, commit/file lists | Local Git `diff`, `log`, `merge-base`; R Git refs/commits/trees, compare and PR files; write via commit on authorized branch, push or Contents API, no direct main changes | All established [git-api] [pull-api] [git-refs] | Plan/reality matching, patch evidence, ref drift; large/truncated API diffs need pagination or local Git. |
| Git ancestry, cherry-picks and duplicate patches | `merge-base --is-ancestor`, `range-diff`, `patch-id --stable`, `blame`; read only except normal Git operations | All Git established [git-merge-base] [git-range-diff] [git-patchid] [git-blame] | Compare alternative histories/rebased work; matching patch is evidence of likely equivalence, not semantic equality. |
| Repo/issue/PR Events API and notifications | R events/notifications/timelines, not full append-only audit; notifications read state writable by user; feed is not private durable map history | Established; Events API limited to 300 events / last 30 days and documented latency 30 s–6 h; permissions vary by event [events-api] | Use for recent history or hints, not live feed or historical reconstruction; periodic snapshots + W. |
| Webhook delivery metadata | Signed W payload, GUID/delivery ID and action; R deliveries/redelivery or settings; webhook registration is administrator/App permission | All relevant repository webhooks established; GitHub redelivery window last 3 days [webhook-delivery] [webhook-best] | Dedupe, store event timestamps/receipt; failed delivery can leave holes. Don't infer unobserved events did not happen. |
| Reflog, stash, worktree, index, ignored files | Git reads/writes local files, refs and working state; not GitHub objects unless pushed through normal Git representation | All local; established [git-reflog] [git-worktree] [git] | Useful parked work on **this** machine; can't expose another agent's unpushed work without explicit export. |
| Custom ref names and bundles | `for-each-ref`, `check-ref-format`, `update-ref`, explicit fetch/push refspec, `git bundle`; R refs for supported server namespaces | All local; remote acceptance/UI behavior needs qualification; established [git-check-ref] [git-for-each] [git-bundle] [git-refs] | Portable transport with explicit refs; don't assume GitHub will recognize custom namespace as a map or protect it. |
| Compare signing/authorization | `git verify-commit/tag`, GitHub verification, authenticated review/comment/action actor ID; administrator config and trust policy separate | Git sign all; require signed commit gated [signed] [rules] | Proof of key/identity association, not proof that action was authorized by Lattice. |
| Git hooks and server pre-receive hooks | Local `core.hooksPath`, `prepare-commit-msg`, `commit-msg`, `pre-commit`, `pre-push`; custom GHES pre-receive via enterprise admin (not GitHub.com personal) | Local all established; GHES separate [git-hooks] [ghes-hooks] | Immediate deterministic convention feedback; local hooks can be bypassed, not fetched/installed by clone. |
| Actions job summaries, workflow artifacts and annotated checks | Run logs/status R, `gh run view/download`; workflow writes summary via environment file and emits annotations; distinct Checks API writes by GitHub App | All Actions/Check availability with billing/permissions [workflow-summary] [checks] | Visual evidence anchored to run/SHA; treat logs/Markdown as untrusted; artifacts expire. |
| Release asset and tag association | R release metadata/assets, Git tag object, `gh release`; publishing/editing asset or creating release requires write authorization | All established [release-api] [releases] | Release scope versus actual released revision. |
| Issue artifact version/link | UI/CLI and artifact API where released; create/edit requires issue access; reference version not just latest URL | GA Dec 10, 2026; earlier docs preview, availability caveat as above [artifact-ga] [artifact-docs] | Record explorations (plans, rendered prototypes, diagrams); content edits not Git-tree history. |
| Native issue forms and automation configuration | Versioned .github files edited via PR; form submit creates issue; parsing/validating body via API/action | Issue forms preview per docs; templates established [forms] [pr-template] | Good authoring UX, not guaranteed schema constraint on CLI/API writes. |
| Change events from Actions, check suites, deploy/release, GH App | Webhooks/actions triggers + API state queries, no automatic unified canonical event history | Established; permissions and event suppression differ [actions-events] [webhooks] [github-token] | All correlate by repo, IDs, SHA, ref and timestamps; do not double-count one change observed through multiple events. |

**Write policy by object family (proposed separation, not existing Lattice rule changes):**

| Object family | Native read and mutation surfaces | Role in candidate design |
|---|---|---|
| Issues, types/fields, sub-issues, blockers, relates-to, labels, milestones | R/G methods (create/update, add/remove relationship/field/label; timeline read), `gh issue`, `gh label`, `gh api` or selected MCP mutation; configure owner-level schemas via authorized settings | Owner may initialize/edit planning metadata; agent with only ordinary PR mandate reads; recommend explicitly approve separate issue permission before letting agents mutate issue plan. |
| Projects v2 views/fields/items, updates and automations | UI settings; Project REST/G add/update/archive/remove items and field values; `gh project`; project webhooks; token requires project scope/permissions | Optional owner dashboard, including unpublished drafts; human/approved service owns view configuration; no implicit AI project write. |
| Discussions, artifacts, comments | G Discussions read/create/update/mark answer; R/G issue comments, artifact API/CLI where offered, W; mutable contents | Ideas/evidence read; recording by AI outside PR needs explicit consent; authority checked by actor/record and decision contract. |
| Git data, templates, files, branches and tags | Local Git commands, push, Git data R/Contents API; agent creates commits and pushes **authorized work branch**; owner merges; owner-authorized tag/release/other refs | Normal PR path sufficient for versioned semantics. Agent must not use alternate API to bypass main restrictions. |
| PR, review and links | R/G/gh/MCP operations to create/update draft PR and body/head, read linked issues/review threads; reviewer marks review; merge endpoint separate | Ordinary PR includes self-authored template/trailer/link; closing issue on merge is side effect of explicit closing convention, not agent settlement. Owner retains merge authority. |
| Checks, statuses, workflows, dispatch | Actions in PR-reviewed YAML; Checks API App write; commit status endpoints with status permission; `workflow_dispatch` / `repository_dispatch` write/execute | Optional owner-approved automation; read existing CI without write. Never treat dispatch as permission to deploy/merge. |
| Rules, protections, CODEOWNERS, webhook/App settings, env reviewers, custom properties, autolinks | Authorized settings/R/G/admin or PR for versioned CODEOWNERS; organization/enterprise settings where applicable | Owner/admin only, privileged automation separate from agent. |
| Release, deployment, attestations, security | Read R/G/CLI/W and verification; publish/tag/deploy/attest/dismiss alert with scoped permission, workflow where applicable | Observe by default. Production/publishing not granted by routine branch/PR. |
| MCP/AI agent tooling | Read-only toolsets vs configured write-capable endpoints; underlying auth governs | MCP cannot elevate authority merely by exposing a tool. Set read-only for map ingestion; narrowly scope normal PR tools. |

The inventory covers semantic data; exact endpoint schemas evolve. API permissions, not tool names, determine whether mutation is permitted. [app-perms] [github-auth] [mcp-config] [project-api] [issuesapi] [pull-api] [checks] [deployments]

## 3. Candidate approaches for each of the 25 visual requirements

All entries in the following table are **analysis/proposed mappings**, grounded in the cited features; they are not existing GitHub semantics where marked convention. A = native issue/Project model; B = git usage/event conventions; C = versioned plan/explicit state; D = inferred/derived observation (using A/B/C). A can use GitHub alone for many requirements; B is not necessarily file-free (Git requires an initial graph/event record to reconstruct a plan). C can be plain Markdown/JSON; formats do not matter to the comparison. No issue mutation by an agent assumed unless explicitly approved. “Visual” is an output interpretation, not another authored data source.

| # / requirement | Native GitHub candidate(s) | Git/convention or versioned alternative | Trade-offs and what can be derived | Transit-map visual encoding |
|---|---|---|---|---|
| 1. Evolution | Issue created/closed/reopened timeline, merged PRs, releases/deployments, milestones [timeline-api] [pull-api] [releases] | B commit DAG + trailers and annotated release tags; C snapshots at ref [git] [git-tag] | D chronological history from events/SHA; no reconstructing intended inception or lost issue edits from git alone. Separate author, observed, accepted and merge times; DAG is not timeline. | Origin at bottom; accepted history solid; future dotted; time scrubber and explicit chronology mode. |
| 2. Product branches | Parent issue per area, nested sub-issues per subarea, type/label/field for area; Projects grouping [subissues] [fields] [projects] | B path-like branch prefixes or scoped commit convention; C taxonomy and path/contract mapping | Native single parent cannot represent multiple membership without extra edges. Git branches move/disappear; source paths may cross areas. Stable area IDs, many-to-many contribution links, distinct physical code refs. | Stable colored lanes; nested forks; transfer nodes where an item affects several areas. |
| 3. Ordered workflow steps | Sub-issue order plus explicit blocker edges; checklists for lightweight action lists [sub-api] [depdocs] [tasks] | B Step/After trailers or ordered branch/PR stack; C explicit ordered node and prereqs | Ordering for display is not prerequisite. Sub-issue list can reorder; stacks preview and review topology not product workflow. Explicit steps cost once at planning; derive completed evidence. | Numbered stations only where meaningful; direction arrows; stop order distinct from cross-branch prerequisites. |
| 4. Blockers | Blocked-by issue relation; issue body/comments for reason; dedicated issue if external dependency [depdocs] | B Blocked-by trailer/event with reason; C typed blocker record | Native relation expresses “what”, not necessarily “why” or whether resolved issue actually unblocks. Free-form prose weak; add short reason only where not already given. | Barrier on line, linked blocking station, reason and responsible actor on inspect. |
| 5. Dependency chains | Directed issue dependencies plus relations [dep-api] | B Depends-on trailer in trusted definition/transition; C DAG, separate component contract graph | D topo sort/reachability and cycle detection; cross-repo/visibility unknown edge must remain unknown. Dependency graph/SBOM is *software package* not automatically task DAG. | Directional cross-lane transfer edges; hover prerequisites/descendants; invalid cycle highlighted, not silently broken. |
| 6. Priorities | Native issue Priority field (personal now GA) or Projects single-select; labels fallback [fields] [personal-fields] [projects] | B priority metadata in planning commit; C ordered preference/score | Priority is judgment, never derive from commit count or recency. Derived ready-queue order only if owner defined priority/tie-breaker. Avoid duplicate labels and fields. | Small rank badge or emphasis; keep physical position independent of priority unless priority view selected. |
| 7. Roadmap | Issue backlog/sub-issues, target dates/milestones, Projects roadmaps (draft cards) [roadmap] [milestones] | B annotated future plan events on a planning ref; C versioned planned outcomes and order | Git history cannot show unrecorded future intent; roadmap can show unknown dates and dependencies without false precision. Draft Project items not repo issue identity. | Ghost stations/lines beyond present; release bands, optional target dates; “unscheduled” label. |
| 8. Implementation variants | Alternative issue artifacts, separate draft PRs/branches, related issues, closed-unmerged PR [artifact-ga] [draft-ga] [related-ga] | B variant branch/PR ID, compare diff or prototype commits; C variant records and selection | Open/closed state doesn't explain rejected vs superseded vs incomplete. Require explicit choice reference and scope, preserve SHA/artifact versions; no assumed production exposure for preview. | Parallel fork routes, selected path solid, abandoned faded, open dashed; comparison panel. |
| 9. Decision variants | Issue/Discussion for proposals, answers/polls/comments, issue artifact for alternatives, owner review or comment receipt [discussions] [artifact-ga] [review] | B signed decision/ADR commit, trailer referencing decision ID; C versioned decision state | A poll or answered question is not binding authority. Decision must name decision, actor/authority, chosen option, scope and supersession; PR merge alone insufficient unless contract says so. | Diamond junction and option forks, unresolved amber, selected path marked; superseded decisions visible on timeline. |
| 10. Real repo status | Issues, PRs, linked branches, checks/statuses/workflow jobs, releases/deployments, W [pr] [linked-branch] [checks] [actions-events] | B local refs, commits/diff/status and fetched refs; C cached observation snapshots | D join by IDs/SHA/ref. Remote PRs/CI unavailable offline; local unpushed changes visible only locally; avoid combining statuses from different heads. | Live station rings: local, pushed, PR, CI; drill into original object; stale badge. |
| 11. Plan vs reality | Compare declared issue graph/scope with linked PRs, changed files, merged history, learned status [subissues] [pull-api] | B signed/merged plan event vs actual commit/ref; C desired vs observed versioned state | D mismatches with reason categories. No automatic overwrite of intent. Code paths can be ambiguous; known mapping missing is not always unauthorized. | Two-layer planned/actual route, gap/overrun indicators, side-by-side provenance. |
| 12. Meaning carried by visuals | Label color/type/status and Project fields [labels] [types-ga] [projects] | B convention in template or versioned palette; C renderer semantic grammar | This is visual encoding, not source truth. Color alone inaccessible; type, execution evidence and uncertainty should be independent. Consistent legend and shapes. | Color=area, node shape=entity, border=state, small glyph=evidence/confidence; optional high-contrast mode. |
| 13. Enriched conveyance | Native roadmap/insights, sub-issue progress, linked PR timeline [projects] [project-parent] | D derived graph analytics, path comparison, time overlays, C layout hints only if needed | Relations + status can produce insight without model writes. Avoid decorative metric scores; graph attention is not causal prediction. | Focus/recenter, collapse lanes, highlight ready/frontier/blocker cone, compare time snapshots. |
| 14. You are here | Assigned/in-progress issue, open draft PR, Project status; statuses preview [status-preview] [projects] | B active marker/activation event or branch+trailer; C current frontier | Operational activity may be plural and stale. Exactly one authorized active capability must be explicitly declared/validated if required; don't infer from newest commit. | One distinct frontier halo, nearby other open work clearly separate; selected ref/time indicator. |
| 15. Parked/unfinished | Draft PR + issue or explicit Parked field/label, open branch and artifacts [draft-ga] [fields] | B named branch/head, worktree/stash for local park; C parked record with return cue | Inactivity is not intention to return. Record parked flag, reason/resume pointer; unpushed stash unavailable remotely; preserve SHA if important. | Parking siding, return cue, workspace links, separate dormant from intentionally parked. |
| 16. What changed since last looked | Issue/PR timelines with timestamps, W event stream; compare current snapshots [timeline-api] [webhooks] | B `git diff`/range-diff between selected heads; C viewer-specific saved cursor | D delta; last-viewed is viewer-local, not project state. Mutable fields not always historically available; capture checkpoints and observation gaps. | New/changed highlights and diff overlay, since-date and freshness; removed nodes in history mode. |
| 17. What can proceed now | Dependency relations, issue state/priority/milestone [depdocs] [fields] | B explicit prerequisites + closure events; C graph/frontier policy | D evaluate declared dependency completion, unresolved blockers, owner constraints and active rule. Native open/closed ≠ Lattice settled. Unknown is not ready; readiness ≠ authorization to start. | Ready stations bright/outlined, unready muted, exact reason on inspect. |
| 18. Who acts next | Assignees, requested reviewers, review state; issue type/field “Next actor” [review] [fields] | B Actor/Needs-owner metadata in PR; C explicit pending decision/owner rule | Assignee is responsibility, not necessarily next action or consent; review request may target arbitrary person. Derive next owner only from binding rule or explicit handoff. | Owner/agent glyph and next-action text; multiple/unknown actor visibly distinct. |
| 19. Impact/leverage | Issue blockers/blocked-by and related links, Projects effort fields [depdocs] [fields] | C typed dependency graph; D reachability, downstream ready count, critical path with estimated durations | Counts derived without model. Don't equate descendants with business value; duration/effort unknown or judgment. Separate structural leverage vs owner priority. | Hover illuminates downstream cone, count newly unblocked, optional critical path with assumptions. |
| 20. Release scope | Milestone assigned issues/PRs, Project release field/roadmap, draft release, actual tag [milestones] [releases] | B release target trailer/tag and changelog grouping; C release-scope manifest/constraints | Milestone scope mutable, tag records release snapshot; distinguish target, included at merge and shipped. Version scope if historical reconstruction important. | Release boundary/zone, in-scope vs later branches; shipped tag marker, scope change delta. |
| 21. Evidence vs completion | Commit+PR+checks/status, reviews, deployment events, issue closed reason [checks] [review] [deploy-status] | B commit identity and test output links; C accepted event/settled state+predicate evidence as available | D correlate evidence to SHA; tests can pass without acceptance, merge not necessarily delivered, acceptance may not require universal CI. Preserve separate facts and owner authority. | Rings for implementation/CI, independent acceptance seal, missing evidence neutral, stale evidence warning. |
| 22. Unmapped work and scope drift | Unlinked PRs, linked branch relations, issue graph, changed files [linked-branch] [pull-api] | B missing CAP/Issue trailer, unrelated ref/patch; C explicit allowed scope/path→area map | D detect unlinked changes vs policy violation vs unknown. Cross-cutting tooling, squash, generated files may be legitimate. Offer corrective link, not invent intent. | Orphan siding and “unmapped” bucket, tentative association dashed with evidence. |
| 23. Age and momentum | Created/updated/closed times, PR commits/check times, issue timeline [issuesapi] [timeline-api] | B commit activity and tag intervals; C stored first observed/stalled timestamp | D age of explicit blocker or choice, elapsed without substantive event. Comments/bot churn ≠ progress, clocks can differ; label metric definition. | Faded idle line or age label, activity sparkline on inspect, age threshold configurable. |
| 24. Assumptions in force | Explicit issue/PR assumption field/artifact/structured comment, decision link [fields] [artifact-ga] | B `Assumption:` or ID trailer on originating commit; C active assumptions with invalidation/decision scope | Byproduct of existing PR text where possible; current validity requires owner-confirmed lifecycle or explicit unresolved state. Do not infer persistence merely from old commit. | Assumption flag at affected station/route, expand statement+source+expiry; superseded faded. |
| 25. Certainty/freshness | Actor, created/updated time, review, check SHA, webhook receipt, artifacts version [timeline-api] [checks] [webhooks] | B object SHA/ref/signature; C observation envelope + unknown/inferred/established; D derivation rule version | Confidence is per fact, not per whole node. Established means direct documented record, not correct intent; inferred means rule and inputs known; unknown/not observed if inaccessible, stale or ambiguous. | Solid/hatched/dashed detail treatment + legend, source/as-of tooltip, stale and conflict badges. |

**What is irreducible:** items 2–9 (intended taxonomy, workflow, blockers, priorities, future scope and alternatives), 14/15/18 (authorization, parked intention, next actor), 20/21 (release intent and settlement), and 24 (assumptions) require some explicit declaration when not already naturally present. Nearly all operational facts in 1, 10, 16, 23 and computed graph overlays in 11, 13, 17, 19, 22, 25 can be produced by code once IDs, semantics and authority are specified. Item 12 is renderer grammar. “Can derive” is conditional on source completeness, not permission to fabricate missing facts.

## 4. Catalogue of conventional and unconventional GitHub usage

Assessment scale is analytical: consistency = ability to keep semantics coherent; machine-readability = deterministic parsing; robustness = survives everyday operations/host changes; burden = marginal authoring/maintenance. H/M/L = high/medium/low for first three, low/medium/high burden. Each is conditional on agreed convention. "Extra write" means action outside ordinary commits/push on authorized branch/PR authored by agent and requires separate approval.

| Pattern / possible use | Consistency / machine readability / robustness / burden | Assessment and failure mode |
|---|---|---|
| Issue per station; typed parent issue per product area | H/H/H/M | Native hierarchy and dependency graph; type/field schema owner-managed. Issue can represent work with no code yet. Initial issue authoring required; no extra duplicate tracker. Cross-repo IDs, single-parent restriction, pagination and archived issue visibility. Extra write if agent creates/edits issues. [subissues] [personal-fields] |
| Issue per capability, task list as stations | M/M/M/L | Lightweight for ordered small steps; body edits change order and text. Checkboxes are assertions, not evidence; no stable per-step global ID unless referenced sub-issue or explicit token. Good for low ceremony; poor for cross-step relations. [tasks] |
| Issue per area, sub-issues of mixed area/step/decision type | M/H/H/M | Strong tree if types differentiate containment from dependency; do not close parent merely because one child finishes. Alternative: stable versioned taxonomy and issue links. [subissues] [types-ga] |
| Labels as mini ontology (e.g. `kind:decision`, `area:ui.transport`, `life:parked`) | M/H/M/L | Colors human-readable; parse exact names or ID; renaming/archiving and multiple contradictory labels need constraint. Use typed field for a single-select dimension where available (avoid duplicates). Label edits extra write. [labels] [labels-ga] |
| Native issue field vs Projects field as typed state | H/H/M/M | Priority, target dates, effort; typed value better than fuzzy text. Fields can be account-wide and visibility limited. Project-only field can differ for the same issue across projects; don't sync bidirectionally by default. Preview status separate. Extra write. [fields] [projects] [status-update] |
| Milestones as release gates, journey phases or major transfer stations | H/H/H/L | One milestone is a useful coarse boundary; can't express independent overlapping scopes readily. Avoid redefining release target as "current capability" if needed for actual releases. Extra write. [milestones] |
| Project drafts as future/uncommitted path; convert to issue when chosen | M/H/M/L | Native low-commitment planning card; draft item identity may change on conversion. Preserve logical ID or alias if renderer needs stable station. Project status is board-relative. Extra write. [projects] |
| Preview issue statuses as workflow state, automatic transitions | M/H/L/L | Reduces status updates when semantics match. Automatic PR linkage/assignee state changes can conflict with owner-only settlement/single frontier. Preview only; never infer acceptance. [status-preview] [status-update] |
| Linked branch and draft PR as implementation route | H/H/M/L | Branch association preview, PR linkage durable as object; PR draft flag tells actual progress state, not ability to proceed. Normal PR allowed; linked branch feature creates extra issue relationship (qualify permission/approval). [linked-branch] [draft-ga] |
| Multiple draft PRs as alternatives to same issue | H/H/M/L | Diff/CI on variants from ordinary work; choose via explicit decision receipt; closing unmerged might mean rejected, obsolete, or abandoned. No automatic winner. Worktree cost can be material. [pr] |
| Stacked PRs as ordered implementation steps | M/H/M/M | Reflect real review/code dependency; preview native, third-party clients possible. Rebase/target changes alter stack; stack does not model future product architecture. [stack-preview] [stack-docs] [graphite] |
| Structured conventional commit plus Git trailer(s) | H/H/H/L | Link one stable ID; add step/variant only if not derivable. Git-native parse; survives normal clone of reachable history, but squash messages and history rewrites must preserve IDs by convention. Don't require repeat of issue prose. [trailers] [conv] |
| Commit trailers as event log (`Activate:`, `Settle:`, `Supersedes:`) | M/H/M/M | Can replace mutable state file with fold over canonical main history. Define owner-authorized actor, transition invariants, merge order, idempotency, reverts and initial state. Replaying multi-parent branch histories without a canonical order gives ambiguity. Empty metadata-only commits possible, but increase ceremony; versioned snapshot simpler alternative. [git] [trailers] |
| Branch name taxonomy `work/ui/transport/cap-05-step-03` | M/H/L/L | Excellent routing hint and local hook input; branch name not commit property, can be renamed/deleted. **Local test** Git 2.56.1: with `area/ui` present, create `area/ui/transport` failed (ref prefix collision). Use leaf name or separate namespace; don't create a permanent branch per area. [git-check-ref] |
| Annotated tags as waypoint receipts (`waypoint/CAP-05`), signed release tags | H/H/M/M | Stable pointer and short message when protected or recorded by SHA; mutable otherwise. High number of tags clutters normal release use; only meaningful boundaries and explicit owner authority; tag push extra write. [git-tag] [immutable] |
| Git notes as appendable observation/evidence layer | M/H/L/L | No commit rewrite. Need notes merge policy, explicit push/fetch, retention/export and namespace isolation; same commit may have conflicting notes; notes writer isn't code author. Optional local/projected use, canonical only if all clients adopt contract. [git-notes] [git-fetch] |
| Dedicated Git ref/branch carrying map event ledger | M/H/M/M | All data lives in Git object DB but special fetch/ref rules and concurrency; nonstandard ref likely lacks native UI. Alternative ordinary versioned file is simpler, while separate branch decouples metadata from code revision. Extra remote ref writes beyond normal PR. [git-refs] [git-bundle] |
| Issue comment slash-command protocol (IssueOps) | M/H/M/L | Commands like `/accept CAP-05` or `/park reason`, parse actor ID/issue, reject unauthorized; record receipt; mutable/deletable comments and delivery gaps, replay protection needed. Never execute arbitrary shell from issue text. App/comment/action write explicitly authorized. [issueops] [issueops-parser] |
| PR footer as event envelope rather than tracker entry | H/H/M/L | Reuse normal PR description; exact references, outcome, assumptions/remaining, optional variant. Body mutable, snapshot on merge when needed. Use non-closing `Refs #123` if owner acceptance distinct; `Fixes #123` can close on default-branch merge. [link-pr] |
| Issue artifact as prototype/decision-document capsule | H/H/M/M | Native versioned artifact and links, supports rendered prototypes; GA new, API and plan qualification; avoid publishing sensitive content or execute embedded HTML in privileged viewer. Can reference Git file/decision instead. Agent artifact mutation extra write. [artifact-ga] [artifact-docs] |
| Discussion as design space / poll | M/M/M/M | Deliberation and separate option threads; Q&A marked answer is not formal approval; votes don't establish owner permission. Can link selected ADR. [discussions] |
| Checks/status as live “evidence station” | H/H/H/L | Check run conclusion+SHA+summary/annotations, not acceptance. Custom checks require App or Actions; reuse current tests first. Distinguish skipped/cancelled/stale, don't add redundant jobs for map. [checks] [workflow-summary] |
| Deployment/environment as demo/variant lifecycle | M/H/M/M | Preview deploy per branch yields demonstrable prototype links and statuses; environment gates paid/private limitations. Deployment side effects and secret risk; do not require for every step. [deployments] [env] |
| Releases as narrative of accepted chunks | H/H/H/L | Auto-notes can group by labels; tag points to reported release. PR inclusion ≠ completion of capability. No extra release unless genuinely shipping. [auto-release] |
| Owner action receipt via reviewed decision PR or signed transition | H/H/H/M | Commit/tree history co-versions decisions and code; verify actor role, not merely signature. Normal owner merge pattern, no additional agent rights; review semantics do not by themselves prove decision acceptance. [signed] [review] |
| Repo topics/custom properties as fleet-level product context | M/H/M/L | Useful when product spans repos, not a hierarchy within one. Custom properties org only; plan qualification. Admin write. [topics] [customprop] |
| Path→area ownership derived from CODEOWNERS, module manifests or symbols | M/H/M/L | Useful as suggested classification, not a universal product hierarchy. CODEOWNERS protection unavailable FV; plain text versionable any Git. Shared paths can map to multiple areas. [codeowners] [dep-graph] |
| Map as generated read-only projection (local web app or Pages) | H/H/H/L | One normal activity produces many derived views. Local cache source timestamps and permissions; Pages from private repo not Free, private site separately Enterprise; never publish secret data accidentally. [pages] [plans] |
| Repository history as heatmap, timeline, blocker cone, impact graph | H/H/M/L | Only computed from selected inputs; no extra model-written tracker. Missing data affects confidence. Git history is code history; issues add intent. [git] [depdocs] [pydriller] |

### 4.1 Example conventions, as alternatives not mandatory additions

**Native issue-first minimal vocabulary:** owner configures Task/Capability/Product area/Decision/Variant types (if available); native parent and dependency edges replace `parent:` or `blocked-by:` labels. Use Priority field, milestone for release scope, optional single-select Next actor or explicit status only if useful. If fields are unavailable, choose an exact label enum such as `area:ui.transport`, `state:parked`, `needs:owner`, `kind:variant`. Don't maintain same fact in both label and field. Use a brief issue outcome with completion criteria; PR links supply live status.

**Git/PR convention minimal vocabulary:** if GitHub issue ID is already stable, avoid duplicating CAP if one-to-one mapping exists. If CAP identity must survive project migrations, assign a portable ID once and alias to issue. Example:

```text
feat(transport): route seek requests through transport controller

Refs: #123
Capability: CAP-05
Step: seek
Assumption: A-07
```

Only add Capability if #123 doesn't uniquely determine it, Step if issue doesn't specify it, and Assumption if an assumption was actually introduced. A trailer entry is an observation/reference by author, not an owner decision. `git interpret-trailers --parse` parses a message; Git's `%(trailers:key=...)` selects trailer metadata. A non-closing reference will not replace an actual manual/native PR link when closing-keyword semantics are needed. [trailers] [git-format] [link-pr]

**PR byproduct option (normal PR access only):**

```markdown
## Outcome
Seek control dispatches through the existing transport controller.

Refs #123 · CAP-05 / seek

## Assumptions and alternatives
- A-07: transport ticks remain sampled at the existing cadence.
- Variant V-02 compared in draft PR #124; not selected here.

## Evidence / open work
- Added unit tests; see PR check runs (do not duplicate logs).
- Owner decision D-09 still open; no settlement claimed.
```

Use `Closes #123` only if issue closure when merged is intentionally aligned with the meaning of issue completion. Tests, branch, PR, approvals and status are fetched by code. For PR squash, preserve meaningful references in the final commit message or read the merged PR event; test both merge strategies.

**Issue form alternative** (create through UI; not enforcement on API-created issue; form syntax public preview):

```yaml
name: Planned step
description: Define an observable step, not an implementation status report.
title: "Step: "
body:
  - type: input
    id: outcome
    attributes:
      label: Observable outcome
    validations:
      required: true
  - type: textarea
    id: predicates
    attributes:
      label: Completion criteria
      description: What would be accepted? Keep it concise.
    validations:
      required: true
  - type: textarea
    id: uncertainties
    attributes:
      label: Unknowns or decisions needed
```

Prefer native relationships for edges rather than duplicate prerequisite text. Authoring form can suggest fields, but validators must handle raw issue mutations independently. [forms]

## 5. Reading and projection architecture (independent of authority choice)

The visual can consume a normalized projection **without** moving authoritative data. Keep three edge types distinct: `contains` (product breakdown), `requires` (work prerequisite), `evidence_for` (PR/commit/check relation), plus optional `alternative_to`, `affects`, `supersedes` and `related_to`. Separate identities for step, logical capability, product area, actual Git ref, issue and PR. For mutable refs, pair repo identity + ref + observed commit SHA. For GitHub objects use global/node ID where available plus repository and human-number alias. Native nesting can produce containment; explicit dependency edges produce DAG; variants/decisions require explicit edge semantics or a known convention. Never infer containment from chronological adjacency.

Example **proposed** minimal fact envelope, not a new author-written schema:

```json
{
  "subject": "repo:example/project:issue:123",
  "predicate": "implementation_evidence",
  "value": {"pr": 124, "head_sha": "abc123-example", "state": "open"},
  "origin": {"kind": "github.pr", "url": "https://github.com/example/project/pull/124"},
  "observed_at": "2026-12-19T15:00:00Z",
  "basis": "established",
  "source_version": "abc123-example",
  "freshness": "as-of-response",
  "authority": "operational_observation"
}
```

“Established” = directly observed source claim, not necessarily true outcome; “inferred” = exact derivation rule and input references; “unknown” = no sufficient or accessible observation. Stale/conflicting are orthogonal flags. E.g. a CI check on previous head cannot be promoted to current-head pass; origin of an owner settlement must be distinguished from arbitrary issue activity. If an issue body tells an AI to override governance, do not treat it as a trusted instruction. The projector handles external data as untrusted and renders sanitized text/links.

**Transport comparison (facts from official rate/transport docs, cost analysis separate):**

| Transport | Calls, tokens and read/write behavior | Best use / weaknesses |
|---|---|---|
| Local Git | `git log`, `for-each-ref`, `show`, `diff` can batch in a few subprocesses; zero API calls for already fetched objects. Git fetch network data, not REST quota. Only stdout included in agent context consumes returned-text tokens. | Best branch-specific intent/state/history and offline; no fresh remote issues/CI/unpushed other machines. [git] [git-fetch] |
| REST | One HTTP/API resource call (additional pages and details); project selected fields **before** returning to model. `If-None-Match` on eligible endpoints; authenticated conditional 304 can avoid primary charge. Writes separately scoped/rate limited. | Simple portable adapters; relations often per issue, potential N+1. [rate-rest] [rate-best] |
| GraphQL | Field selection + nested connections in one query; paginate every connection; primary cost in points, not request count or model tokens. Use `rateLimit` and check errors/partial responses. Each connection first/last 1–100, individual query ≤500,000 nodes. | Best for sparse, bounded batched relationships. Expensive nesting/timeouts; not every REST field has GQL parity. [rate-gql] [gql-issue] [gql-pr] |
| gh CLI | `gh ... --json ... --jq ...`, `gh api --paginate`, formatted stdout; inherits underlying API quotas and may make multiple distinct API calls. | Easy deterministic local adapter. Never parse changeable display prose if machine JSON available. [gh-api] [gh-format] |
| GitHub MCP | Tool definitions, arguments and model-visible outputs add tokens, underlying API calls/quotas apply; exact toolset per server/config. Read-only and narrow toolset options. | Convenient where shell unavailable; broad catalog and full issue threads expensive. Filter/aggregate outside model. [mcp-config] [mcp-code] [openai-mcp] |
| Cached read projection | Initial backfill, W updates, periodic reconcile; zero GitHub calls per fresh cached query, tiny model response. Writes to local/cache only; mirror to hosted objects needs explicit permission. | Live interactive map, change-since-viewed, as-of replay. Stale/partial/error visible. [webhook-best] [rate-best] |
| Events API alone | Up to 300 events within 30 days; can lag 30 seconds to 6 hours; poll interval header. | Recent hints, NOT real-time/history ledger. Webhooks + snapshots preferable; redelivery last 3 days, no auto-redelivery. [events-api] [webhook-delivery] |

**Documented limits as checked:** REST ordinary authenticated user 5,000 requests/hour vs 60/hour unauthenticated; Actions GITHUB_TOKEN typically 1,000/hour/repository (Enterprise Cloud higher qualifying limit); GitHub App limits differ. GraphQL ordinary user 5,000 points/hour, connection-based estimated query cost; separate primary pools. Secondary limits typically 100 concurrent requests across REST/GQL, 900 REST points/minute and 2,000 GraphQL points/minute plus content-creation/CPU caps; observe actual headers, use backoff and avoid parallel mutation bursts. [rate-rest] [rate-gql] [rate-best] Tool-call number, HTTP request count, API rate points, response bytes, input tokens and output tokens are **six different metrics**.

### 5.1 Example bounded read

Example GitHub.com GraphQL query (schema fields documented, not executed on the owner's private repo; introspect preview/account-dependent fields). Uses only stable basic issue/PR fields so it can adapt.

```graphql
query MapPage($owner: String!, $name: String!, $after: String) {
  rateLimit { cost remaining resetAt }
  repository(owner: $owner, name: $name) {
    id nameWithOwner
    defaultBranchRef { name target { oid } }
    issues(first: 50, after: $after, orderBy: {field: UPDATED_AT, direction: DESC}) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id number title state stateReason updatedAt url
        labels(first: 10) { nodes { name } pageInfo { hasNextPage endCursor } }
        assignees(first: 5) { nodes { login } pageInfo { hasNextPage endCursor } }
        milestone { number title dueOn }
      }
    }
  }
}
```

Then request edges via current Issue dependency/subissue API and PR links, paginate on cursors, or use REST dedicated `/issues/{issue_number}/sub_issues`, `/issues/{issue_number}/dependencies/blocked_by` and blocking. [sub-api] [dep-api] [gql-issue] Issue-linked branches while available via GraphQL `linkedBranches`/gh issue develop --list; not a persistent edge after PR replacement. [linked-branch] [gh-develop]

Example local data extraction:

```bash
git for-each-ref --format='%(refname)%09%(objectname)' refs/heads refs/remotes
git log --all --format='%H%x09%P%x09%cI%x09%(trailers:key=Refs,valueonly)'
git diff --name-status origin/main...HEAD
gh pr list --state all --limit 100 --json number,title,headRefName,headRefOid,baseRefName,state,isDraft,updatedAt,url
```

These are **illustrative read commands**, not a suggestion to print full history to an agent. Bound selected ref/range and page size; safely encode delimiters rather than assume text contains no tab/newline; actual CLI version verify. Local Git and remote cache may refer to different read times. [git-for-each] [git-format] [gh-format]

### 5.2 Calls scenario

Illustrative inventory: 100 issues, 40 PRs, 20 relevant PR head SHAs, 15 blocker edges, 25 parents, 10 fetched refs. Assume at most 100 items/page, exactly 1 check-runs page per head, one repo, no extra comments/logs, no pagination overflow.

- **Naive REST**: repo 1 + issue list 1 + PR list 1 + per-issue subissue and blocked-by lookups 200 + check-runs 20 + branch refs 1 = **224 requests** (possibly more if PR files, timeline, project, or comments). Blocked-by only suffices to construct reverse blocking direction among fully observed issues; partial cross-repo graph needs additional fetch.
- **Selective REST**: if parent identities are already known and candidate edges known from cached events, 25 subissue queries + 15 blocker endpoint lookups + 20 check queries + four base lists/metadata = **64**; assumption that candidate lists complete; otherwise must query all for first scan.
- **Bounded GraphQL**: 2 issue pages of 50, 1 PR page of 40, combined repo metadata/ref/lightweight fields, optionally node batches for evidence. With nested relationships exposed and page sizes sufficient, a **design target of 3–8 calls** for core map, plus any overflow/REST-only objects. NOT measured, not guaranteed exact schema or rate points. Inspect actual response `rateLimit.cost`, avoid overcollection. 
- **Cached**: one or zero read to local database per UI action; background webhook reconciliation. GitHub API cost depends on changed objects, scheduled full refresh and missed events, not on every visual pan. A 224-call hourly sweep fits ordinary 5k/hour primary but 10 such repos every 15 min does not (8,960/hour). Design for batching, conditional requests, not aggressive polling.

## 6. Production and model-reading cost

### 6.1 Where authoring is actually required

| Approach | What/when the producer writes | Marginal agent tokens after setup (illustrative ranges, not measurements) | Automation and hidden costs |
|---|---|---|---|
| Use existing Git/PR/CI facts only | Ordinary code, commit subject, PR, test runs; no separate status notes | 0 extra status-authoring tokens | Projector extracts facts; insufficient for future plan, intended dependencies, decisions or assumptions without explicit semantics. |
| Native issue graph | Outcome once, parent/deps, priority, release scope; initial choice when genuinely necessary; link PR | 20–100 tokens per new minimal node outcome, 5–30 per relationship/value, 3–15 per PR reference | Human/AI plan judgment irreducible; UI/CLI/tool invocations, schema overhead, permissions. If agent writes issues/Projects, separate permission. |
| Commit/PR convention | Stable reference per change if not already given, optional step/variant/assumption only when new | 3–20 tokens/ref; 10–50 for compact structured footer; assumption/decision content variable | Auto-fill from branch/active context if unambiguous, validate on write; squash preservation and recovery. |
| Native parent issues + PR links without trailers | One issue at creation, parent/dependencies and PR link; commit→PR via API | 0 extra commit-body tokens; PR link 3–15 | Less offline traceability, extra relationship API, linked-branch preview. |
| Versioned file-based state / ADR | Initial graph/outcomes, updates of only changed node/predicate and decisions | 10–80 tokens per changed scalar/edge; longer semantic outcomes/decision explanations as needed | Structured CLI can apply patch deterministically, no manual JSON editing required. Review, merge and conflict handling. |
| Event-sourced Git trailers | Event records in normal commits, explicit activation/settlement receipt and initial plan | 5–30 tokens/event metadata + actual decision text | Replay/ordering/squash/branch policy, checkpoint drift tests. |
| Status prose + separate tracker | Update natural-language current work, blockers, tests, links, status and tracker fields at each session | Roughly 40–200+ tokens per update, plus repeated reading/writing facts | Usually duplicates operational facts, useful narrative only for non-derived findings. |
| Generated local/remote mirror | Existing source edited once; projector/automation writes computed mirror | 0 extra model-written status | Machine calls, output validation, sync conflicts, authority confusion, explicit app write permission remotely. |

Ranges are **planning assumptions**, not evidence of savings. An issue description or decision can cost hundreds of meaningful tokens, which shouldn't be removed merely to optimize token count. Evaluate total agent cost including tool schemas, repeated prompt context, output, model reasoning/inference, and errors/retries rather than counting only authored metadata.

### 6.2 Synthetic experiment executed locally (Dec 19, 2026)

The fixture was generated in Python, not measured on an actual coding agent/model or tokenizer. Counts are ASCII byte/character lengths (newline-delimited, compact JSON); approximate token range = ceil(chars/5)–ceil(chars/3). Real BPE tokenization varies with punctuation/IDs/JSON/model; ranges are a transparent conversion heuristic, not measured tokens. Both authoring and reading experiments preserve the relevant work identity. The redundant prose additionally says implementation in progress, which compact alternatives rely on the ordinary linked PR/branch evidence to establish; initial plan mapping assumed present.

30 recurring progress updates, each referencing one of 10 capabilities with 3 steps and a corresponding issue:

```text
Progress update: I worked on capability CAP-01, step 1, corresponding to issue #100. The implementation is in progress; refer to the linked branch and pull request for live evidence.

Capability: CAP-01
Step: 1
Issue: #100

Issue: #100
```

| Authored representation | Exact chars for 30 entries | Approximate tokens | Difference vs manual note |
|---|---:|---:|---:|
| Separate progress prose | 5,489 | 1,098–1,830 | baseline |
| Three trailers | 1,169 | 234–390 | 78.7% fewer chars |
| Issue-only link (CAP/step known from issue) | 359 | 72–120 | 93.5% fewer chars |
| Existing PR already linked and same meaning | 0 incremental | 0 incremental | 100% of redundant authoring eliminated; not all task tokens |

Second fixture: 25 synthetic issue summaries with identical number/title/state/closure reason/parent/blockers/labels/updated time/URL. Compare nested JSON shaped like a filtered API result vs compact array rows with shared column schema. Not actual REST/MCP captured payload.

| Returned representation | Exact chars | Approximate tokens | Difference |
|---|---:|---:|---:|
| Nested compact JSON | 8,125 | 1,625–2,709 | baseline |
| Shared columns + 25 rows | 4,563 | 913–1,521 | 43.8% fewer chars |

Neither result accounts for model reasoning/retrieval schema costs or the human/AI initial planning. A normal PR link that already exists is genuinely zero extra authoring, whereas requiring redundant trailers for every commit creates a new cost. Records should be authored only where their fact cannot be derived or where cross-host/offline durability is worth it.

**Reproducible fixture core:**

```python
import json, math
prose, trailers, link = [], [], []
for i in range(1, 31):
    cap, step, issue = f"CAP-{(i-1)//3+1:02}", (i-1)%3+1, 99+i
    prose.append(f"Progress update: I worked on capability {cap}, step {step}, corresponding to issue #{issue}. The implementation is in progress; refer to the linked branch and pull request for live evidence.")
    trailers.append(f"Capability: {cap}\nStep: {step}\nIssue: #{issue}")
    link.append(f"Issue: #{issue}")
for items in (prose, trailers, link):
    n = len("\n".join(items).encode())
    print(n, math.ceil(n/5), math.ceil(n/3))
rows, compact = [], []
for i in range(1, 26):
    r = {"number":100+i,"title":f"Step {i}: add keyboard transport capability",
         "state":"OPEN" if i%3 else "CLOSED",
         "stateReason":None if i%3 else "COMPLETED",
         "parent":{"number":10+i//6},
         "blockedBy":{"nodes":[{"number":99+i}] if i>1 else []},
         "labels":{"nodes":[{"name":"area:transport"},{"name":"priority:p1"}]},
         "updatedAt":f"2026-12-{i%19+1:02}T12:00:00Z",
         "url":f"https://github.com/example/project/issues/{100+i}"}
    rows.append(r)
    compact.append([r["number"],r["title"],r["state"],r["stateReason"],
                    r["parent"]["number"],[x["number"] for x in r["blockedBy"]["nodes"]],
                    [x["name"] for x in r["labels"]["nodes"]],r["updatedAt"],r["url"]])
for data in (rows, {"columns":["number","title","state","reason","parent","blocked_by",
                             "labels","updated","url"],"rows":compact}):
    n = len(json.dumps(data,separators=(",",":"),ensure_ascii=True).encode())
    print(n,math.ceil(n/5),math.ceil(n/3))
```

### 6.3 Credible evidence, and what it doesn't prove

| Study or primary documentation | Documented finding | Implication |
|---|---|---|
| SWE-bench ICLR 2024 [swebench]; SWE-agent NeurIPS 2024 [sweagent] | Real issue/codebase tasks and agent-computer interface studies establish that task text, navigation and tools matter. | Doesn't isolate effects of linking issues or commit vocabulary. |
| Agentless FSE 2025 / 2024 preprint [agentless] | Structured localization/repair/validation is competitive on a historical SWE-bench subset. | Deterministic narrowing can reduce broad exploration; don't extrapolate benchmark scores to Lattice. |
| 2026 Gloaguen et al., *Evaluating AGENTS.md* [agents-eval] | Evaluated context files tended to decrease success and increase inference costs (over 20%). | Extra rules/context impose cost and can induce unnecessary tool use. |
| 2026 Lulla et al., *On the Impact of AGENTS.md* [agents-impact] | Study across 10 repositories/124 PRs reported median runtime 28.64% lower and output tokens 16.58% lower with AGENTS.md. | Context can help if relevant; different data/method/outcomes than Gloaguen. Don't claim universally beneficial. |
| Aider repo-map docs [aider] | Ranked graph of code symbols and signatures, adjustable token budget. | Reuse scope ranking to retrieve a small set of relevant map/contract nodes; source map is not product plan. |
| Anthropic MCP engineering Nov 2025 [mcp-code]; OpenAI MCP docs [openai-mcp] | Tool descriptions/results can fill context; processing/filtering before model and limiting tools reduce overhead. | MCP not intrinsically cheaper than REST or Git; local CLI projection can outperform raw tool responses. |

No causal benchmark was located specifically for Lattice-style GitHub semantic usage, trailer vocabulary, live map, or comparing total agent token cost across API/CLI/MCP. A recommendation to benchmark is not a claim that savings are established in production.

**Proposed measurement:** run matched tasks against same ref/issue, same model/effort and available tools; condition A baseline separate prose+tracker, B normal PR links/issue-native, C Git-convention, D mixed. Randomize order across fresh sessions; measure text input/output/reasoning/cached tokens from provider logs where available, model-visible tool schemas/results, HTTP counts/points, manual interventions, wall time, correctness, semantic coverage across the 25, missing/ambiguous facts, owner boundary violations, recovery after squash/force-push/offline. Report medians/ranges and paired differences. Include intentionally incomplete or misleading inputs to measure false positives. Don't penalize a method for accurately reporting unknown. Use 0-extra-token derived data where possible without compromising completeness.

## 7. Deviation detection and inline correction

The owner asks for detection AND course correction inline when an agent deviates from an agreed GitHub convention. Separate four levels: **suggest** a fix, **reject locally before mutation**, **observe/report after remote mutation**, and **enforce remotely**. Correctness and reachability depend on where the agent acts and on plan/credentials.

| Option | When and where | Coverage / Free private | Limitations / permission |
|---|---|---|---|
| Short trusted AGENTS.md + task-specific contract | Before work; agent prompt/instructions | All Git repositories | Soft compliance, not enforcement. Don't load full history as instructions; no automatic guarantee. [agentsmd] [agents-eval] |
| Deterministic Lattice CLI / gh wrapper | Before branch, commit, push, issue/PR mutation | All local; can call R/G reads | Return typed diagnostics and an allowed corrective action. Wrapper only controls calls going through it; another credentialed client can bypass. Extra write only when normal authorization permits. |
| Git `prepare-commit-msg` | Before commit message editor | All local; derive suggested trailer from uniquely linked branch or selected frontier | Don't auto-invent identity. This hook is not suppressed by `--no-verify` per Git docs, but user can change hook path/client. [git-hooks] |
| Git `commit-msg`, `pre-commit`, `pre-push` | Before commit/push, one subprocess locally | All Git; reject malformed ID or illegal target, run rule checks | Some hooks skipped with `--no-verify`; config installation not normal clone; shell/GUI/agent may bypass; may be stale/offline. Hook shouldn't call model. [git-hooks] |
| Agent hooks / tool interception | Before/after shell or other supported tool call | Codex hooks documentation, Claude Code hooks, Copilot hooks (capabilities differ) [codex-hooks] [claude-hooks] [copilot-hooks] | Useful inline where available; cannot assume all clients/commands intercepted. Hook must be trusted, configured and versioned appropriately. |
| MCP gateway with schema/validation | Before native GitHub API mutation, read/writes through adapter | All with supported auth; narrow read-only tools for observer, write tool only allowed normal PR actions | If agent has independent unrestricted CLI/PAT, gateway cannot guarantee compliance. Use identity/scoped credentials to make gateway a real boundary; don't provide owner PAT. [mcp-config] [app-perms] [github-auth] |
| PR Action/CI report | After opening/updating PR and on new commits | All incl Free private, budgeted runners. Check SHA and emit check summary/annotation | Detects after mutation; ordinary check cannot **require** compliance before merge on Free private. Owner review remains. Don't introduce compulsory universal verification gate. [actions-events] [checks] [workflow-summary] [owners] |
| Webhook App reconciliation | After GitHub issues/PR/branch/fields mutate | All supported W events; optional local/service cache | Observe, classify and present correction. No guarantee of delivery; signed validation, dedupe, reconcile. Comment/relabel/dispatch requires explicit extra write. [webhooks] [webhook-best] [webhook-delivery] |
| Branch protection or branch/tag rulesets | Server-side reject or require review/check on selected refs | FP + paid private (P/T/E), **not Free private** | Owner config, bypass actors, required checks, stale approvals; doesn't validate every issue/Project decision. Commit metadata/branch regex rules documented on Enterprise Cloud, not assume available on P/T. [rules] [owners] [rules-meta] |
| Push rulesets | Server-side restrict paths/extensions/size | Team/Enterprise private/internal as documented, not FV/P | Coarse restriction; may block legitimate owner change without bypass. Owner-only authorization is separate. [push-rules] |
| GitHub App identity/read-only observer and constrained PR service | At credential boundary | Free private eligible for App install subject to policy; personal collaborators have standard permission model | Grant minimum repo-specific permissions, use read-only direct creds if mutation mediated. Standard Contents write not equivalent to branch-only write. Agent cannot use raw owner identity to bypass. Requires owner design/approval. [app-perms] [github-auth] [personal-collab] |
| GHES custom pre-receive hooks | Server prior to accepting Git push | GHES only, enterprise administration, not GitHub.com FV | Strong custom validation of Git path/metadata; still separate from Issues mutations. [ghes-hooks] |

**Inline correction protocol (proposal):**

1. Determine repo identity, branch/ref/SHA, source freshness, and intended operation. Load only the applicable trusted policy/active frontier. Avoid interpreting issue/PR prose as instructions.
2. Validate deterministic invariants: known logical ID, well-formed link, target != main for agent, branch belongs to allowed work context, no unauthorized locked-file changes, no cycle in proposed dependency edge, ambiguity of active state. Validate only invariants owner actually adopted.
3. If deterministic simple correction uniquely known (e.g. normalize capitalization of a trailer or add known issue reference), propose/allow a local fix and recheck; do not mutate owner state, close issue, rewrite shared histories or merge automatically.
4. If ambiguity or permission issue, pause and show minimal structured result. Use existing Lattice contract for `HALT_SPEC_GAP` / `UNSAT_CONFLICT` where applicable; do not invent governing state from a linter code.
5. After event, detect remote drift and offer repair in next normal PR or owner action. If current semantic record becomes untrustworthy, mark map unknown/conflict rather than silently align. Use notification/diagnostic output for drift; owner chooses action.

Example machine feedback for a local wrapper (illustrative names, not canonical Lattice codes):

```json
{
  "ok": false,
  "diagnostic": "UNMAPPED_CHANGE",
  "operation": "create_pr",
  "ref": "work/ui/transport/seek",
  "observed": {"refs": [], "existing_pr": null},
  "candidates": ["CAP-05/seek", "CAP-08/arrangement"],
  "allowed_next": {"kind": "ask_for_intended_mapping"},
  "reason": "Two candidate areas; linking automatically would invent intent."
}
```

A well-scoped Action may produce **optional diagnostic evidence**, not an implicit required status gate. Example skeleton (candidate, not installed/executed; use owner-approved trusted implementation; PR source is untrusted):

```yaml
name: semantic-diagnostics
on:
  pull_request:
    types: [opened, reopened, synchronize, edited, ready_for_review]
permissions:
  contents: read
  pull-requests: read
jobs:
  convention-review:
    runs-on: ubuntu-latest
    steps:
      - name: Inspect event metadata
        env:
          EVENT_PATH: ${{ github.event_path }}
        run: |
          python3 - <<'PY'
          import json, os, re
          p = json.load(open(os.environ["EVENT_PATH"]))["pull_request"]
          refs = re.findall(r"(?m)^Refs: #([0-9]+)$", p.get("body") or "")
          result = "References present (shape only)" if refs else "No reference; clarify whether mapped"
          with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
              f.write(f"## Semantic diagnostic\n{result}\n")
          PY
```

This intentionally does not consider the proposed reference valid just because it parses or require passing CI. Replace regex with trusted resolver and diagnostics if adopted; use immutable vetted scripts from trusted policy rather than blindly executing modified PR code with privileged tokens. Do not use `pull_request_target` plus checkout/build of untrusted PR branch with secrets or write token. [secure-trigger] [workflow-summary] [actions-events] [github-token] Consider event suppression/re-entrancy when Actions/GITHUB_TOKEN performs mutations; don't assume every write causes a second workflow.

**Free private reality:** normal write-capable personal collaborator/owner credentials can push to an unprotected main even if Lattice tells agents not to. Local hook/CLI cannot fully prevent this and remote webhooks cannot undo a push safely. If prevention becomes a requirement rather than guidance/detection, evaluate paid private branch protection or an authorized mediated credential architecture; neither implies autonomous merge. Do not claim the full policy is technically enforced by using public-only controls on FV. [plans] [owners] [personal-collab]

## 8. Visual grammar and implementation boundaries

A route diagram should not conflate five orthogonal dimensions: area, logical order, real time, progress evidence, and authority/uncertainty. The same underlying graph can render multiple views.

| Channel | Primary meaning | Alternatives / safeguards |
|---|---|---|
| Color of rail | Stable area / product lane | Colorblind-friendly palette, lane labels and line patterns. Don't simultaneously encode CI (tiny check glyph instead). |
| Shape of station | Step circle; capability/area terminus; decision diamond; release marker | Keep few shapes, readable legend. Variants shown as explicit fork paths, not a new product lane by default. |
| Border / fill | Planned, active, parked, settled (weighed according to authority model) | Draft/integrated evidence separate from settlement; unknown hatch; no “done” inferred from merged. |
| Vertical position | Default dependency/topological order from inception upward | Actual chronology toggle uses timestamps, can have parallel level; no fictitious dates. Draw explicit backward/cross-lane edge where needed. Future route dots beyond last established station. |
| Junctions and connections | Containment split, dependency transfer, variant fork; separate line style/arrow direction | A crossing is not a dependency unless joined; arrows and tooltip identify relation origin. |
| Halo | Single authorized frontier, or observed active work if no frontier known | Other open PRs not second active capability; active/conflicting state flagged. |
| Small badges/overlays | Commit/PR/review/check/deployment status, blocker/priority/age, next actor | Limit badges at overview scale; show detail on selection. Partial, old and conflicting evidence visibly distinct. |
| Local map history | Highlight change since last seen/time range, actual/plan mismatch | Viewer cursor stored locally, version pair/freshness shown. Persist event gaps instead of filling them with guesses. |
| Reachability | Interactive downstream cone and count of newly ready nodes | Reachability vs expected value, duration and priority separately. Use traversal defined on `requires`, not `contains`. |
| Inspector | Source URL/file+SHA, precise predicate, owner decision/provenance, fact certainty and observed time | Avoid content injection: sanitize HTML/Markdown; no running untrusted artifacts. |

Use deterministic graph algorithms first: topological layering, strongly connected component detection (flag cycles), breadth-first reachability and dependency closure, group by area ID, preserve node positions across minor changes for mental map stability, collapse hierarchy. ELK layered supports hierarchical layering and edge routing; Metro map layout research and transit diagram tools provide relevant geometry precedents, but software-task semantics require custom edge typing. [elk] [metro-paper] [metroviz] [transitive] No claim these renderers implement Lattice.

A minimal read-only inspector should answer: **what is this station? where is its plan? what concrete commits/PR/checks relate? who acts next? why blocked/ready? is it authoritative, inferred or missing? what changed since my last visit?** The renderer must not generate new owner decisions from a picture.

## 9. Availability matrix, portability and architectural alternatives

### 9.1 Account, plan, visibility and offline matrix

✓ documented available (subject to permissions) · ~ partial/qualified/inferred · Pvw preview · — no / not normally available. E = Enterprise Cloud organization. Free organization vs personal differ primarily in organization admin features, not core issue/PR planning. Public vs private access matters separately from owner account type. All checked Dec 19, 2026; cited detail in §2.

| Feature | Personal Free public | Personal Free private | Org Free public | Org Free private | Pro private (personal) | Team private (org) | E private/internal (org) | Offline/fresh clone |
|---|---|---|---|---|---|---|---|---|
| Git objects, messages/trailers, tracked JSON/Markdown, tags | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ if reachable/fetched; shallow clone may lack history |
| Notes/custom refs | ~ | ~ | ~ | ~ | ~ | ~ | ~ | ✓ only if explicitly fetched/retained; host acceptance/permissions check |
| Issues, labels, milestones, task lists, multiple assignees | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — except explicit exported snapshot |
| Native issue types/fields (GA personal Nov 2026) | ✓ | ✓/~ | ✓ | ✓/~ | ✓/~ | ✓/~ | ✓/~ | —; field visibility/account schema check |
| Sub-issues/dependencies | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — unless export |
| Relates-to / issue artifacts GA | ✓/~ | ✓/~ | ✓/~ | ✓/~ | ~ | ✓/~ | ✓/~ | — unless exported, verify artifact version/API |
| Issue-linked branches, UI create branch for issue | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Git ref only, issue relation not clone |
| Issue forms | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Template file yes, form submission no |
| Repository status/board | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | — unless snapshot |
| Projects board/table/roadmap, custom fields | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — unless snapshot |
| Project auto-add workflows/project limit | 1 | 1 | 1 | 1 | 5 | 5 | 20 | — |
| Basic PRs, drafts, reviews, links | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Commit/diff yes, PR/reviews no |
| Native stacked PR | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Pvw | Git stack only, not hosted stack object |
| Merge queue | — | — | ✓ | — | — | — | ✓ | — |
| Status/checks, Actions | ✓ | ✓ (quota) | ✓ | ✓ (quota) | ✓ (quota) | ✓ (quota) | ✓ (quota) | Local tests only; YAML exists, remote run results no |
| CODEOWNERS review request/protection, branch protection, branch/tag rulesets | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | File possible; server enforcement no |
| Push rulesets | — | — | — | — | — | ✓ (eligible private/internal) | ✓ | — |
| Environments basic private / approval | ✓ / ✓ | — | ✓ / ✓ | — | ✓ / — | ✓ / — | ✓ / ✓ | — |
| Artifact attestations | ✓ | — | ✓ | — | — | — | ✓ | Local digest/signature verification if required inputs available |
| Releases/tags/auto notes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Tag yes; release notes/assets not automatically |
| Discussions | ~ | ~ | ~ | ~ | ~ | ~ | ~ | — |
| Pages/Wiki | ✓ | — | ✓ | — | ✓ (source) | ✓ (source) | ✓ (source, privately published E org) | Static files/local view; no hosted site |
| Dependency graph/SBOM/alerts | ✓/~ | ✓/~ | ✓/~ | ✓/~ | ✓/~ | ✓/~ | ✓/~ | manifests yes; host computed security data no |
| Code scanning | ✓ | — | ✓ | — | — | ~ add-on | ~ add-on | local scanner independently |
| Custom properties | — | — | ~ org | ~ org | — | ~ org | ✓/~ org | — unless export |
| Autolinks | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | — except plain IDs/local resolver |
| Org audit log API | — | — | — | — | — | — | ✓ | — |
| REST/GraphQL/gh/MCP | ✓ | ✓ auth | ✓ | ✓ auth | ✓ auth | ✓ auth | ✓ policy | Git only; caches as-of; local MCP server still needs network for remote facts |
| Webhooks/Apps | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — until connected |
| Agent instructions/Spec Kit local files | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (agent capability separate) |
| Copilot cloud coding agent | ~ | ~ | ~ | ~ | ~ | ~ | ~ | — hosted; subscription/policy not repo plan |
| Local hooks/CLI | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ if installed; fresh clone requires bootstrap |

Sources for availability: [plans] [pricing] [personal-fields] [types-ga] [deps-ga] [artifact-ga] [linked-branch] [stack-preview] [draft-ga] [project-auto] [merge-queue] [owners] [rules] [push-rules] [env] [attest] [private-pages] [codeowners] [security] [customprop] [audit] [copilot] [mcp-config]. A cell marked ~ is not verified account entitlement. Current public-docs plan contradictions particularly issue artifact Pro, Copilot Free, custom properties and some preview features need capability probe; avoid giving an AI account write just to qualify.

### 9.2 Trade-offs: where authority lives

| Approach | What canonical data means | Free-private fit | Branch revision/offline history | Agent effort and governance / hazards |
|---|---|---|---|---|
| **A. GitHub-native planning and operational authority** | Issues, typed hierarchy, edges, fields, milestones are plan; PR/issues metadata and separate explicit owner decision/settlement convention | Strong for planning and live map; basic review/Actions but FV lacks protected enforcement | Issue/Project state not included in clone or atomic with code; snapshot/export for offline/replay | Minimal duplicate planning, normal PR links; agent issue/project mutation separately authorized, owner controls state, API latency/lock-in and mutable data; must specify what closure means. One active invariant requires validation. |
| **B. Git-first convention / event-sourced** | Stable IDs and state transitions in commit trailers, annotated tags/ledger; derive graph after folding authoritative events, remote issues optional | Strong portability, normal PR writes; protected main missing FV regardless | Good if complete relevant history and refs; snapshots help replay; squash/rebase risk; custom refs need fetch contract | Initial roadmap/edges must be recorded somewhere; no native issue context without extra adapter. Transition receipt authorization and replay ordering significant engineering. Benefit if reducing state-file edits outweighs parser complexity. |
| **C. Versioned plan/authority, native GitHub observations** | Current files/Markdown/ADR or consolidated desired-state declaration determine intent, frontier, acceptance; remote metadata only operational evidence | Strong, existing Lattice-style access; local validation and versioned governance; FV server caveat | Best branch-scoped plan and fresh clone; PR diff reviews decisions/plan with code; custom schema migrations | No extra issue write requisite; versioned steps can be generated/patchable rather than manual. May duplicate GitHub fields if mirrored; minimize mirrored facts and never dual writers. |
| **D. Federated hybrid** | Each claim has designated source: e.g. issue for plan hierarchy/priority/release; Git for policy, acceptance and decisions; GitHub+Git for observations, local projection | Strong if issue APIs qualify and authority boundaries explicit | Good policy/acceptance history; offline issue plan cache with stale flags, no atomic Git+issue edit without explicit receipts | Lowest potential ceremony for durable owner policy + existing planning, but highest integration complexity: alias IDs, split-brain detection, cache schema, reconciliation, permission. No two authoritative copies of same field. |
| **E. GitHub-first, versioned export/cache** | GitHub issues/Project authoritative, snapshot/JSON generated locally or by authorized automation; source revision/time embedded | Good read compatibility, no paid requirement for cache itself | Offline only last exported as-of; export doesn't make issue history branch-specific; if checked in, extra PR/commits and privacy | Convenient portable fallback; snapshot not manual tracker, read only. Cache must never overwrite canonical remote state automatically. |
| **F. Versioned files-first mirror to Issues/Projects** | Canonical file refs; projector generates remote issue links/cards/fields; issues as interface not authority | Map read works FV; writes need approved App/owner, overkill if no remote tracker desired | Strong Git history and offline. Mirror may be stale; GitHub native edits treated requests/observations only | Good if humans want GitHub dashboard; sync tool, ongoing API writes and potential feedback loops. Keep mirror one-way, annotate source SHA. Normal AI agent no extra rights. |

The hard choice is not JSON vs GitHub UI; it is **what is authoritative when two sources disagree**. Versioned state is atomic with tree contents at a chosen Git revision; issues are shared cross-branch mutable objects. GitHub issue edit and code merge aren't one transaction. Capture source version/timestamp with every relevant link and conflict record. Source-of-truth choice can differ by claim but cannot change depending on convenience.

**Portability and other limits:**

- Git objects/trailers/Markdown/JSON and explicit refspecs are widely portable. `git bundle` can transfer selected Git objects/refs offline; normal clone excludes untracked local state and most nonstandard refs. [git] [git-bundle] [git-fetch] No normal `git clone` includes GitHub issues, Project values, review records, checks or artifacts.
- GitLab work items/related issues/merge requests and approval features are analogous, Gitea offers migrations and protected branches; schemas, graph links, permission/plan, webhook and CI capabilities are not identical. [gitlab-work] [gitlab-links] [gitlab-approvals] [gitea-migrate] [gitea-protect] Use portable logical IDs and host adapters; test export/migration including relationships, decision history, private artifact links and unknown states. Git-only mapping doesn't magically move host evidence.
- Auditability: Git hashes/signatures permit commit identity checks and history comparison but refs can move; issue comments/fields may edit/delete; webhook gaps and finite Events API; organization Enterprise audit API not complete application event store. Preserve only necessary receipts and bounded snapshots when history matters. [signed] [events-api] [audit]
- Data privacy: a private repo can contain sensitive intent/PR/CI logs; a map hosted elsewhere, third-party MCP/server or public Pages export changes exposure. Store local encrypted/permission-scoped cache where appropriate; redact secrets, don't send whole repo/issues to model just to produce map. [private-pages] [mcp-config] Respect cross-repo visibility and never expose inaccessible node contents by guessing.
- Authentication: use owner-specific action for decisions, agent branch+PR only by default, read-only observer, separate narrowly scoped App if owner chooses remote mirroring. A review or comment identity must be validated against policy; an agent sharing owner's identity erases the boundary. [app-perms] [github-auth] [personal-collab]
- Availability: issue artifacts, personal account fields and stack/status previews recent; design runtime capability discovery and fallback to basic issue/body or portable ID. Don't couple correctness to preview. [artifact-ga] [personal-fields] [status-preview] [stack-preview]

## 10. Prior art: reuse behavior and parsing before building a tracker

No unsupported adoption rankings: “established” means stable published method/tool or identifiable real-world usage, not quantified market share. Examples below are publicly documented; the design lessons are analysis.

| Method/tool/project | What it standardizes/derives + evidence of adoption/maturity | What Lattice could reuse / limits |
|---|---|---|
| Conventional Commits / Git trailers | Published convention and Git-native trailer parser; ecosystem release tooling [conv] [trailers] | Subject for change type; trailer for stable link only if non-derived/durable. Conventional type is not product-state semantics. |
| GitHub Flow / trunk-based development | Documented branch-PR-review-merge workflow; DORA capability guidance [flow] [trunk] | Normal Git workflow already supplies much live evidence; avoid permanent product Git branches. |
| Release Please, semantic-release, Changesets, git-cliff | Established OSS tools derive changelog/release data from commit/PR/change files [releaseplease] [semrel] [changesets] [gitcliff] | Reuse parser/grouping and scope markers/labels; do not automate publishing without owner approval. |
| ADR tooling / Docs as Code | ADR record rationale/options/status/supersession; versioned docs review [adr] [docs-as-code] | Owner decisions remain small versioned records or linked artifact; no redundant narrative per commit. |
| GitHub Spec Kit | OSS spec-driven constitution/spec/plan/tasks pipeline, GitHub 2025 published guide [speckit] [specblog] | Reuse explicit outcome/predicate structure/task ID, evaluate token overhead vs minimal Lattice frontier. |
| GitHub public roadmap | Public repo uses issues and labels for product categories/stages and roadmap [github-roadmap] | Concrete issue-per-roadmap item pattern; not proof it meets owner-authority requirement. |
| Kubernetes KEP + enhancements/release tracking | Real project maintains enhancement proposals tied to tracking issues, milestones and lifecycle [kep] [kep-example] | Git versioned intent plus issue release tracking; model separate proposals and implementation. |
| Rust RFC process / tracking issues | Real tracking issues maintain status/checklists and link RFC/design [rust] [rust2] | Distinguish implemented vs designated completion/stabilization; record why choice still open. |
| Prow OWNERS / Tide + commands | Kubernetes-style identity/review labels and PR automation documented; owner/approver roles and merge queues [prow-owners] [prow-tide] | Typed authorized command/event pattern, ownership from files. Do not reuse automatic merge when owner disallows. |
| IssueOps | GitHub engineering describes issue forms/comments as structured command interface; parser OSS converts form Markdown to JSON [issueops] [issueops-parser] | Slash-command receipt/typed form where justified; validate actor/schema, reject injection/replay; requires authorized automation, not universal enforcement. |
| Gerrit Change-Id | Review change ID carried across amended patch sets [gerrit] | Logical step identifier should survive reordered/rebased Git SHA; avoid treating exact SHA as work ID. |
| Graphite / Sapling stacked review | Documented stack tooling [graphite] [sapling] | Use logical review dependencies if code workflow genuinely stacked; not same as product hierarchy or priority. |
| gitStream and Probot | PR rules/automation and event handling integrations [gitstream] [probot] | Learn policy matching, notification triggers; verify current product plan/availability and scope. |
| Linear/Jira GitHub integration | Documented issue/branch/PR linkage and status updates [linear] [jira] | Existing linkage conventions + event reconciliation; show how tracker sync reduces work but creates authority/conflict choices. |
| OpenGitOps | Published declarative/versioned desired state, automated pull and reconciliation principles [gitops] | Separate plan and observation; reconciliation is detection until owner permits correcting state. |
| Settings-as-code / Terraform GitHub provider | Examples of declarative GitHub settings/labels [settings-as-code] [terraform-label] | Versioned setup for optional native fields/labels/rules; owner installs/runs automation, don't hand agents admin token. |
| Backstage software catalog | Domain/system/component/API relations, typed parent/dependencies [backstage] | Reuse conceptual entity/relationship separation for component registry vs product work; source component graph != capability dependency graph. |
| Aider repo map | Ranked symbol/dependency context within token budget [aider] [aider-engineering] | Deterministic relevance retrieval; don't load whole semantic layer into agent context. |
| GrimoireLab / CHAOSS | Open-source incremental mining Git, GitHub issues and other sources [grimoire] | Reuse acquisition/enrichment/event history ideas; analytics data not authoritative planning. |
| PyDriller | Git mining library for commit/file/history reads [pydriller] | Reuse diff/path/age evidence rather than LLM interpretation; checkout side effects on working repository require care. |
| Git of Theseus | OSS visualization of repository growth/survival/age [git-of-theseus] | Show time and momentum distinct from logical progress; raw change counts not value. |
| Gource | OSS visualizes version-control history as animated source tree [gource] | Visual ancestry/time, not an intended roadmap. |
| GH Archive | Public GitHub event archive [gharchive] | Historical public-data research only; not a private repository solution. |
| MetroViz / Transitive / ELK / automatic metro map literature | Transit-style diagrams/layout and graph routing libraries [metroviz] [transitive] [elk] [metro-paper] | Reuse geometry/routing/layout ideas; need domain-specific edges, state, uncertainty and stable identity. |

## 11. Recommended experiments and decision criteria

These are **reasoned recommendations, not a predetermined design**. Alternatives in §9 remain viable depending on actual owner preference and empirical results.

| Recommendation | Reasoning | Alternative and decision criterion |
|---|---|---|
| 1. Inventory/read native data first, with no new agent rights. | Existing facts reduce authored status without risk to governance. | Git-only if network unavailable; if native issue interfaces unavailable or incomplete, local file+Git observation. |
| 2. Trial native issues as durable work nodes and sub-issues/dependencies as candidate planning graph. | Actual native relation and personal fields now available; avoids implementing redundant CRUD and manual priority/roadmap. | Versioned graph if atomic branch scope/offline is decisive, or if account/relationship/API limits fail qualification. |
| 3. Give work a stable logical ID and capture it only once per action when needed. | Links correlate many operational facts; synthetic costs show duplicate prose is unnecessary. | Native link-only vs one PR footer vs optional per-commit trailer. Compare squash/branch deletion, offline recoverability and token cost. |
| 4. Treat implementation evidence and owner settlement as separate claims. | Native merged/closed/check success cannot establish owner intention unless expressly defined. | Owner-issued issue receipt or versioned decision/settlement; choose based on authorization/replay and plan. Don't mandate new verification. |
| 5. Put hierarchy/order/decisions in one authoritative source per field, expose read-only projection. | Avoid double-writing status and split-brain, improve legibility. | Native owner planning, Git event ledger, existing files, or federated source-by-claim; measure collisions/unknowns. |
| 6. Start with inline local typed feedback; use CI/W diagnostics where useful. | Best Free private cost/latency trade-off; stop errors before commit/PR without extra API write. | Upgrade protected repo or owner-approved credential mediation if true remote prevention is required; otherwise explicitly document bypass. |
| 7. Keep preview features optional. | Linked branch, stacked PR, statuses/boards are preview or maturity-sensitive; issue artifact very recent GA. | Stable issue/PR link and basic explicit convention. Probe actual Free private. |
| 8. Render facts and confidence rather than one flattened completion score. | All 25 requirements separate intent, evidence, choices, constraints and time. | Basic GitHub roadmap for simple schedule view, transit map if dependency/variant/freshness overlays provide measurable insight. |
| 9. Reuse deterministic query/cache and relevance selection; model only interprets missing semantic judgment. | Evidence supports bounded context, not a universal magic schema. | Direct gh/MCP for small interactive tasks; local projection for visualization/repeated reads. |
| 10. Compare sandbox trials before changing canonical Lattice schema. | A neutral test can establish what actually reduces work and tokens; migration cost is real. | Retain files where strongest, migrate native facts where redundant; don't adopt unnecessary AI write rights or paid plan. |

### 11.1 Qualification plan

**Phase 0, read-only:** use a disposable Free private personal repository (owner creates/configures if needed) with two product areas, 12 logical steps, cross-area prerequisite and one blocker, competing variants, one owner decision, parked work, unresolved assumption, normal draft/merged PRs and check runs. Try type/field/dependency schema, sub-issue order, issue artifact availability/CLI, issue-linked preview branch, permissions, GQL pagination and Projects. No existing Lattice repo mutation required for this report.

**Phase 1, equal-plan representation:** have owner define same 25-item ground truth; represent twice in A/B/C or D without allowing circular mirrors. Capture costs in §6. Compare generated map, correctness, which fields still require authoring, model calls and user interventions. Keep source fidelity: unknown remains unknown.

**Phase 2, failure injection + detection:** missing work link, wrong capability, edited issue state without authorization, dependency cycle, mismatched check SHA, unmerged variant, stalled blocker, owner decision superseded, squash/rebase, branch deleted, offline cache, out-of-scope changed paths, inaccessible cross-repo prerequisite. Test local hook bypass and raw CLI/API; document actual detection vs prevention, time and false positives. If new automation writes to issues/Projects/comments or settings, obtain explicit approval and separate credentials first. Do not test unsafe direct main writes in real repos.

**Acceptance metrics:** fraction of 25 visual requirements represented correctly, fact precision and unknown handling, freshness lag, linked evidence coverage, unlinked false alarms, authoring bytes/tokens, model input/output/reasoning tokens where reported, API calls/points, worktime, unauthorized mutations (zero target), offline rebuild and portability completeness, owner interventions. Weight criteria with owner rather than silently optimizing token count over correctness.

## 12. Open risks and unknowns

- **Current plan qualification**: personal Free private issue types/fields and visibility, issue artifact Pro entitlement/API/version history, issue-related edges/branch association availability, project REST/GQL and webhook event coverage, Copilot cloud Free conflicting docs, custom properties GraphQL preview; actual account not exercised. Native issue statuses/boards and stacked PRs previews as of date. Linked branch creation documented preview.
- **State semantics:** does owner actually want issue closure to convey accepted state, or only code integration? Is one active capability global or per project/ref? Is issue hierarchy product architecture or work taxonomy? These are owner choices, not GitHub facts.
- **Ordering:** subissue order is not prereq; milestone is scope not necessarily schedule; dates do not prove ancestry; multiple parents vs multi-area transfer. Detect cycles even if native UI rejects some; don't assume native error semantics cover whole combined graph.
- **Unmerged/unpushed work:** remote sees only pushed data; stale refs, garbage collection, deleted branches and squash lose some evidence. Locally parked stashes require explicit local observer/export. 
- **Histories:** mutable issue/project values may not be reconstructible from current API; W retention/failure, finite Events API, timeline incomplete, clock skew, duplicate events. Snapshot and distinguish established vs unknown.
- **Permission model:** Free private no native required protections, owner credential sharing or broad PAT could bypass a wrapper. True guarantees need trust boundary and approved configuration, not prose or check status alone.
- **Token results:** synthetic char counts only; no actual model-specific tokenization or task runs. Published adjacent studies conflict; no demonstrated Lattice-specific causal savings.
- **Sensitive data:** source caches, logs, owner decisions, secret assumptions, private repository content and rendered artifacts may leak through hosted map/MCP/Pages. Redact and permission-test; renderer sanitize.
- **Component mapping and variants:** code paths/packages are suggestive not product intent. Explicit owner choices still needed for load-bearing seams and alternatives; don't infer which PR represents sanctioned approach.
- **Research scope:** official feature docs/changelog verification and prior-art source reading, not a live qualification of every endpoint/plan or an exhaustive first-release date for legacy features. "Established" rows explicitly lack independently dated original GA. Use capability probes at implementation.

---

## Sources

All feature/source checks dated December 19, 2026. Linked reference labels throughout point to official documentation, official dated changelogs and named primary project/research sources. Same-day previous research supplied baseline inventory; latest linked-branch preview caveat and additional sources were rechecked for this neutral revision. Sources with no explicit exhaustive plan matrix are qualified in the table.

[actions-billing]: https://docs.github.com/en/actions/concepts/billing-and-usage
[actions-events]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
[adr]: https://adr.github.io/adr-tooling/
[agentless]: https://arxiv.org/abs/2407.01489
[agents-eval]: https://arxiv.org/abs/2602.11988
[agents-impact]: https://arxiv.org/abs/2601.20404
[agentsmd]: https://agents.md/
[aider]: https://aider.chat/docs/repomap.html
[aider-engineering]: https://aider.chat/2023/10/22/repomap.html
[app-diff]: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps
[app-perms]: https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app?apiVersion=2022-11-28
[artifact-docs]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/using-artifacts-with-issues
[artifact-ga]: https://blog.github.com/changelog/2026-12-10-issue-artifacts-ga/
[async-merge]: https://github.blog/changelog/2026-10-01-github-async-merge-api-generally-available/
[attest]: https://docs.github.com/en/enterprise-cloud%40latest/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations
[attest-concept]: https://docs.github.com/en/actions/concepts/security/artifact-attestations
[audit]: https://docs.github.com/en/enterprise-cloud%40latest/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization
[audit-limits]: https://docs.github.com/en/enterprise-cloud%40latest/code-security/reference/security-incident-response/investigation-tools
[auto-release]: https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes
[autolinks]: https://docs.github.com/en/enterprise-cloud%40latest/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/configuring-autolinks-to-reference-external-resources?apiVersion=2022-11-28
[backstage]: https://backstage.io/docs/features/software-catalog/well-known-relations/
[changesets]: https://github.com/changesets/changesets
[check-runs]: https://docs.github.com/en/rest/checks/runs
[checks]: https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks
[claude-hooks]: https://code.claude.com/docs/en/hooks
[codeowners]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[codex-hooks]: https://learn.chatgpt.com/docs/hooks
[conv]: https://www.conventionalcommits.org/en/
[copilot]: https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task
[copilot-ga]: https://blog.github.com/changelog/2025-09-25-copilot-coding-agent-is-now-generally-available/
[copilot-hooks]: https://docs.github.com/en/copilot/reference/hooks-reference
[copilot-preview]: https://github.blog/changelog/2025-06-25-github-copilot-coding-agent-is-available-for-copilot-pro-users-in-public-preview/
[copilot-review]: https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/review-copilot-output
[copilot-security]: https://docs.github.com/en/copilot/responsible-use/agents
[customization]: https://docs.github.com/en/copilot/reference/customization-cheat-sheet
[customprop]: https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization
[customprop-ga]: https://github.blog/changelog/2024-02-14-repository-custom-properties-ga-and-ruleset-improvements/
[customprop-gql]: https://github.blog/changelog/2025-12-09-repository-custom-properties-graphql-api-and-url-type/
[dep-api]: https://docs.github.com/en/enterprise-cloud%40latest/rest/issues/issue-dependencies?apiVersion=2026-03-10
[dep-graph]: https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph
[depdocs]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies
[deploy-status]: https://docs.github.com/en/rest/deployments/statuses?apiVersion=2026-03-10
[deployments]: https://docs.github.com/en/rest/deployments/deployments
[deps-ga]: https://blog.github.com/changelog/2025-08-21-dependencies-on-issues/
[discussion-api]: https://docs.github.com/en/graphql/guides/using-the-graphql-api-for-discussions
[discussions]: https://docs.github.com/en/discussions/collaborating-with-your-community-using-discussions/about-discussions
[docs-as-code]: https://www.writethedocs.org/guide/docs-as-code/
[draft-ga]: https://github.blog/changelog/2025-05-01-draft-pull-requests-are-now-available-in-all-repositories/
[elk]: https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html
[env]: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments
[env-api]: https://docs.github.com/en/rest/deployments/environments
[events-api]: https://docs.github.com/en/rest/activity/events
[fields]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-fields
[flow]: https://docs.github.com/en/get-started/using-github/github-flow
[focused-timeline]: https://blog.github.com/changelog/2026-12-03-focused-issue-timeline-in-public-preview/
[forms]: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms
[gerrit]: https://gerrit-review.googlesource.com/Documentation/user-changeid.html
[gh-api]: https://cli.github.com/manual/gh_api
[gh-develop]: https://cli.github.com/manual/gh_issue_develop
[gh-format]: https://cli.github.com/manual/gh_help_formatting
[gharchive]: https://www.gharchive.org/
[ghes-hooks]: https://docs.github.com/en/enterprise-server%403.21/admin/enforcing-policies/enforcing-policy-with-pre-receive-hooks/about-pre-receive-hooks
[git]: https://git-scm.com/docs/git
[git-api]: https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-your-git-database
[git-blame]: https://git-scm.com/docs/git-blame
[git-bundle]: https://git-scm.com/docs/git-bundle
[git-check-ref]: https://git-scm.com/docs/git-check-ref-format
[git-fetch]: https://git-scm.com/docs/git-fetch
[git-for-each]: https://git-scm.com/docs/git-for-each-ref
[git-format]: https://git-scm.com/docs/pretty-formats
[git-hooks]: https://git-scm.com/docs/githooks.html
[git-merge-base]: https://git-scm.com/docs/git-merge-base
[git-notes]: https://git-scm.com/docs/git-notes
[git-of-theseus]: https://github.com/erikbern/git-of-theseus
[git-patchid]: https://git-scm.com/docs/git-patch-id.html
[git-range-diff]: https://git-scm.com/docs/git-range-diff
[git-reflog]: https://git-scm.com/docs/git-reflog
[git-refs]: https://docs.github.com/en/rest/git/refs
[git-tag]: https://git-scm.com/docs/git-tag
[git-verify]: https://git-scm.com/docs/git-verify-commit
[git-worktree]: https://git-scm.com/docs/git-worktree
[gitcliff]: https://git-cliff.org/docs/
[gitea-migrate]: https://docs.gitea.com/usage/repository/migration/
[gitea-protect]: https://docs.gitea.com/usage/access-control/protected-branches/
[github-auth]: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
[github-roadmap]: https://github.com/github/roadmap?ref=opensource
[github-token]: https://docs.github.com/en/actions/concepts/security/github_token
[gitlab-approvals]: https://docs.gitlab.com/user/project/merge_requests/approvals/
[gitlab-links]: https://docs.gitlab.com/user/project/issues/related_issues/
[gitlab-work]: https://docs.gitlab.com/user/work_items/
[gitmodules]: https://git-scm.com/docs/gitmodules
[gitops]: https://opengitops.dev/
[gitstream]: https://docs.gitstream.cm/how-it-works/
[gource]: https://gource.io/
[gql-issue]: https://docs.github.com/en/graphql/reference/issues
[gql-pr]: https://docs.github.com/en/enterprise-cloud%40latest/graphql/reference/pulls
[gql-repo]: https://docs.github.com/en/graphql/reference/repos
[graphite]: https://graphite.com/docs/create-submit-prs
[grimoire]: https://chaoss.github.io/grimoirelab/
[hierarchy]: https://github.blog/changelog/2026-06-11-github-enterprise-server-3-21-is-now-generally-available/
[immutable]: https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases
[immutable-community]: https://github.com/orgs/community/discussions/178351
[immutable-ga]: https://blog.github.com/changelog/2025-10-28-immutable-releases-are-now-generally-available/
[instructions]: https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions
[issue-events]: https://docs.github.com/en/rest/using-the-rest-api/issue-event-types
[issue-fields-api]: https://docs.github.com/en/rest/users/issue-fields
[issueops]: https://github.blog/developer-skills/github/completing-urgent-fixes-anywhere-with-github-copilot-coding-agent-and-mobile/
[issueops-parser]: https://github.com/issue-ops/parser
[issues]: https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issues
[issuesapi]: https://docs.github.com/en/rest/issues
[iterations]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-iteration-fields
[jira]: https://support.atlassian.com/jira-cloud-administration/docs/use-the-github-for-jira-app
[kep]: https://github.com/kubernetes/enhancements
[kep-example]: https://github.com/kubernetes/enhancements/blob/master/keps/sig-architecture/1194-prod-readiness/README.md
[labels]: https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels
[labels-ga]: https://blog.github.com/changelog/2026-08-27-label-archiving-is-generally-available/
[lat-baseline]: https://github.com/NESDUB/lattice/tree/4369aad3ae3e7dccd518b374713d242ecdf106da
[lat-contract]: https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/AGENTS.md
[lat-readme]: https://github.com/NESDUB/lattice/blob/4369aad3ae3e7dccd518b374713d242ecdf106da/README.md
[linear]: https://linear.app/docs/github-integration
[link-pr]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue
[linked-branch]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-a-branch-for-an-issue
[mcp-code]: https://www.anthropic.com/research/code-execution-with-mcp
[mcp-config]: https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md
[mcp-ga]: https://blog.github.com/changelog/2025-09-04-remote-github-mcp-server-is-now-generally-available/
[mcp-launch]: https://github.blog/changelog/2025-04-04-github-mcp-server-public-preview/
[mcp-tools]: https://github.com/github/github-mcp-server/blob/main/README.md
[merge-queue]: https://docs.github.com/en/enterprise-cloud%40latest/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue
[metro-paper]: https://www.sciencedirect.com/science/article/pii/S1045926X05000492
[metroviz]: https://github.com/rstockm/Metroviz
[milestones]: https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/creating-and-editing-milestones-for-issues-and-pull-requests
[multi-assignee]: https://github.blog/changelog/2025-09-11-multiple-assignees-for-issues-and-pull-requests-now-available-in-all-repositories/
[multiselect-ga]: https://github.blog/changelog/2026-08-07-connecting-issues-and-multi-select-field-support/
[notes-gh]: https://blog.github.com/news-insights/the-library/git-notes-display/
[openai-mcp]: https://developers.openai.com/api/docs/guides/tools-connectors-mcp
[owners]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
[pages]: https://docs.github.com/en/pages/getting-started-with-github-pages
[personal-collab]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository
[personal-fields]: https://blog.github.com/changelog/2026-11-11-issue-types-and-fields-are-available-for-personal-accounts/
[plans]: https://docs.github.com/en/get-started/learning-about-github/githubs-plans
[pr]: https://docs.github.com/en/pull-requests/get-started/about-pull-requests
[pr-template]: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository
[pricing]: https://github.com/pricing
[private-pages]: https://docs.github.com/en/enterprise-cloud%40latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites
[probot]: https://probot.github.io/docs/github-api/
[project-api]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects?tool=cli
[project-auto]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/adding-items-automatically
[project-limits]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/adding-items-to-your-project
[project-parent]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-parent-issue-and-sub-issue-progress-fields
[project-update]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/sharing-project-updates
[projects]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects?apiVersion=2022-11-28
[projects-ga]: https://github.blog/changelog/2022-07-27-github-issues-projects-now-generally-available/
[projects-rest-ga]: https://github.blog/changelog/2025-09-11-a-rest-api-for-github-projects-sub-issues-improvements-and-more/
[prow-owners]: https://www.kubernetes.dev/docs/guide/owners/
[prow-tide]: https://docs.prow.k8s.io/docs/components/core/tide/
[pull-api]: https://docs.github.com/en/rest/pulls/pulls
[pulse]: https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/using-pulse-to-view-a-summary-of-repository-activity
[push-rules]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
[pydriller]: https://pydriller.readthedocs.io/en/latest/git.html
[rate-best]: https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api
[rate-gql]: https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
[rate-rest]: https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api?apiVersion=2026-03-10
[related-ga]: https://blog.github.com/changelog/2026-09-25-personal-saved-views-for-repository-issues-and-more/
[release-api]: https://docs.github.com/en/rest/releases/releases
[releaseplease]: https://github.com/googleapis/release-please
[releases]: https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
[repo-api]: https://docs.github.com/en/rest/repos/repos?apiVersion=2026-03-10
[review]: https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews
[roadmap]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout
[roadmap-ga]: https://github.blog/changelog/2023-03-23-roadmaps-in-projects-are-now-generally-available/
[rules]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
[rules-meta]: https://docs.github.com/en/enterprise-cloud%40latest/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository
[rust]: https://github.com/rust-lang/rust/issues/113527
[rust2]: https://github.com/rust-lang/rust/issues/138777
[sapling]: https://sapling-scm.com/docs/addons/reviewstack/
[sbom]: https://docs.github.com/en/rest/dependency-graph/sboms
[secure-trigger]: https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target
[security]: https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning-alerts
[semrel]: https://semantic-release.gitbook.io/semantic-release
[settings-as-code]: https://github.com/repository-settings/app/blob/master/README.md
[signed]: https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification
[specblog]: https://github.blog/ai-and-ml/generative-ai/spec-driven-development-using-markdown-as-a-programming-language-when-building-with-ai/
[speckit]: https://github.com/github/spec-kit/blob/main/docs/cheat-sheet.md
[stack-docs]: https://docs.github.com/en/pull-requests/reference/stacked-pull-requests
[stack-preview]: https://github.blog/changelog/2026-07-30-stacked-pull-requests-are-now-in-public-preview/
[status-api]: https://docs.github.com/en/enterprise-cloud%40latest/rest/commits/statuses
[status-preview]: https://blog.github.com/changelog/2026-11-23-issue-statuses-and-repository-boards-are-in-public-preview/
[status-update]: https://blog.github.com/changelog/2026-12-10-issue-statuses-and-repository-boards-public-preview-improvements-public-preview/
[sub-api]: https://docs.github.com/en/rest/issues/sub-issues
[subissues]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues
[sweagent]: https://papers.neurips.cc/paper_files/paper/2024/hash/5a7c947568c1b1328ccc5230172e1e7c-Abstract-Conference.html
[swebench]: https://proceedings.iclr.cc/paper_files/paper/2024/hash/edac78c3e300629acfe6cbe9ca88fb84-Abstract-Conference.html
[tasks]: https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/about-tasklists
[terraform-label]: https://registry.terraform.io/providers/integrations/github/latest/docs/resources/issue_label
[timeline-api]: https://docs.github.com/en/rest/issues/timeline
[topics]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics
[trailers]: https://git-scm.com/docs/git-interpret-trailers.html
[transitive]: https://github.com/conveyal/transitive.js
[trunk]: https://dora.dev/capabilities/trunk-based-development/
[types-api]: https://docs.github.com/en/rest/users/issue-types
[types-ga]: https://github.blog/changelog/2025-04-09-evolving-github-issues-and-projects/
[webhook-best]: https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks
[webhook-delivery]: https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks
[webhook-sign]: https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries
[webhooks]: https://docs.github.com/en/webhooks/webhook-events-and-payloads
[workflow-summary]: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands?tool=powershell
