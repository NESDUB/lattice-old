# Research brief 03 · GitHub usage that conveys the project evolution map

**Written** December 19, 2026. **Neutral revision**: the first draft carried our own design preferences and seeded example answers; this version gives only the objective, the facts and the owner's stated requirements, so the research is not steered. Paste everything below the line into a web research agent. The report it returns is saved as `research/03-…md`.

---

# Research brief: how a project can use GitHub so that its usage conveys the project's evolution

## Context

Lattice (github.com/NESDUB/lattice) is an open-source governance harness for AI coding agents. Today it keeps a project's intent and state in small versioned files in the repository: a concept and pillars, owner decisions, compiled rules, a map of capabilities (each with an id, a pillar, an observable outcome, prerequisites and one of three states: uncommitted, active, settled), and a "frontier" holding the one active capability with its completion criteria and design seams. AI agents read these files and do the work.

The owner wants Lattice to provide a **visual reference of a project's evolution**: an interactive, transit-map-style picture in which branches are parts of the product (for example "Front-end UI" splitting into "Transport bar" and "Arrangement view"), stops along a branch are the steps that move it forward, the project's inception is at the bottom and work grows upward, and colour and shape carry meaning. The data such a visual hooks onto is called the **semantic layer**.

The owner's observation is that much of this semantic layer could be defined by **how a project uses GitHub**, and that GitHub's building blocks are open-ended: they do not have to be used only for their typical purpose, and a consistent way of using them can itself produce semantics.

## Objective

Determine how GitHub (and git) can be used so that the 25 things below can be conveyed, and what data and features GitHub offers to do it. Consider all approaches, conventional and unconventional, including approaches that would replace Lattice's current files, keep them, or combine both. Report what is possible, what each approach costs, and what the trade-offs are. Where you recommend, state your reasoning so it can be evaluated.

## The 25 things the visual must convey

1. **The project's evolution.** How the project grows over time, from inception upward.
2. **The architecture of the work, as product branches.** Parts of the product that split into sub-parts; work on one branch is visibly separate from another.
3. **The workflow process inside each branch.** The ordered steps that must be done before moving to the next part.
4. **Blockers.** What stops a step from moving forward, and why.
5. **Dependency chains.** What has to come before what, including across branches.
6. **Priorities.** What should be worked on first.
7. **The roadmap.** Where each branch is heading, not only what has been done.
8. **Prototyping and implementation choices.** Alternative approaches, which was chosen, which are open or abandoned.
9. **Decision variants.** Where a decision is needed or was made, and the options considered.
10. **Real project status from GitHub.** Commits, branches, unmerged work, pull requests, CI and issues.
11. **Plan vs reality.** Where the recorded plan and the repository disagree.
12. **Meaning carried by the visuals themselves.** Colour and shape as a semantic layer.
13. **An enriched experience of data conveyance.** Visuals that add insight rather than a plain dependency list.
14. **You are here.** Where active work currently sits.
15. **Parked and unfinished work.** Work someone stepped away from and intends to return to, and where it lives.
16. **What changed since you last looked.**
17. **What can proceed right now.** Steps whose prerequisites are all done.
18. **Who needs to act.** Whether the next move belongs to the owner or to an AI agent.
19. **Impact and leverage.** What finishing or unblocking a step would unlock.
20. **Release scope.** What matters for the next milestone, and what sits outside it.
21. **Evidence vs completion.** Code with commits, tests passing, and accepted-and-done as distinct states.
22. **Unmapped work and scope drift.** Work in the repository that is not on the map.
23. **Age and momentum.** What is moving, what went quiet, how old a blocker or open choice is.
24. **Assumptions in force.** Choices made without confirmation that still stand.
25. **Certainty of what is shown.** Whether each fact is established, inferred or unknown, and how fresh it is.

## The owner's requirements

- The semantic layer should be produced as much as possible by how GitHub and git are used, and AI agents building the project are the main producers of that usage.
- Find out whether this can **reduce** the work and tokens an AI agent spends, compared with writing status prose or maintaining a tracker, and quantify where possible.
- When an AI agent acts outside the agreed way of using GitHub, the system should be able to detect it and correct course inline.
- The owner currently uses a personal GitHub account with free private repositories. Report how availability differs across account and plan types.

## What to research

1. **Inventory.** Every data point and feature GitHub and git currently offer that could carry project semantics: repository settings and metadata, git objects (commits, messages, trailers, branches, tags, notes, refs, history), issues and everything attached to them, Projects, pull requests, reviews, checks, statuses, Actions, deployments, environments, releases, discussions, security and dependency data, webhooks and events, and every way to read them (REST, GraphQL, CLI, MCP, local git). For each: its data model, how to read and write it, plan and account availability, maturity, and the date verified.
2. **Mapping.** For each of the 25 items, the possible ways GitHub and git usage could convey it, with the trade-offs of each.
3. **Unconventional uses.** Ways GitHub's building blocks could carry meaning beyond their typical purpose. Assess each on consistency, machine-readability, robustness to normal use, and the burden it places on people and agents.
4. **Production cost.** For each approach, what must be written by an AI agent or a person, when, and at what approximate token cost, versus what code can derive with no model.
5. **Reading cost.** How the data can be read for a visual and for an AI agent, in how many calls, at what token cost, and within which rate limits.
6. **Deviation detection.** How deviations from a chosen usage convention could be detected and fed back to an agent, and the options for doing so.
7. **Visual encoding.** Options for showing each item on a transit-map-style visual.
8. **Portability and limits.** Behaviour across personal and organization accounts, free and paid plans, public and private repositories, offline use, and other git hosts.
9. **Prior art.** Existing tools, projects and published methodologies that derive project semantics from GitHub or git usage, and what can be learned from them.

## Deliverables

- A summary of findings.
- The feature inventory as a table.
- A table with one row per item (1–25) listing the candidate approaches and their trade-offs.
- A catalogue of unconventional uses with assessments.
- Production and reading cost comparisons.
- Deviation-detection options.
- An availability matrix across account types, plans, visibility and offline use.
- Any recommendations, each with its reasoning.
- Open risks and unknowns.

## Rules

- Verify every feature against current official GitHub documentation or changelog entries and give the date checked. Flag anything in preview or not generally available.
- Cite sources for factual claims. Keep documented facts separate from your own analysis and recommendations.
- Present alternatives even where you recommend one.
