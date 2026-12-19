# Research brief 05 · Discovery: what exists that we have not thought to ask about

**Written** December 19, 2026. A discovery brief, framed to avoid anchoring the researcher on our current ideas. It describes the problems and constraints, not our solutions, and asks the researcher to map the territory before searching it. Paste everything below the line into a web research agent. The report it returns is saved as `research/05-…md`.

---

# Research brief: a landscape scan for tools, mechanisms and practices relevant to a governance and continuity harness for AI-built software

## Why this brief is shaped this way

We do not know what we do not know. If we ask about the tools we already know, we only get answers about those tools. So this brief describes the **jobs** our system must do and the **problems** it must solve, and asks you to discover, from first principles and from the wider world, everything that could help — including things from fields we would not think to look in. Please treat any idea that occurs to you as a candidate, then let evidence decide.

## What the system is for

Lattice is an open-source harness that sits inside a software repository and governs how AI coding agents (and the humans who own the project) build that project over months. It exists because:

- AI agents start every session without memory, and reconstructing where a project stands is slow, expensive and error-prone.
- Projects are interrupted constantly; ideas get abandoned half-done, and nobody remembers what was promised, tried, decided or assumed.
- Agents act quickly and confidently, and can drift from the owner's intent, rules and architecture without anyone noticing until later.
- The owner needs to see, at a glance, how the project is evolving: its parts, the ordered steps of each, what is blocked, what is undecided, what to do next, and whether reality matches the plan.
- Several agents (and tools from different vendors) may work on the same project, sometimes in parallel, and must hand work to one another safely.

## The jobs it must do

1. **Remember**: keep the project's intent, decisions, rationale, assumptions, attempts and dead ends durable across sessions, machines and agents.
2. **Orient**: give an agent or person, in seconds and in very few tokens, an accurate picture of where things stand and what matters now.
3. **Govern**: hold owner authority, rules and boundaries; let agents act freely inside them and stop or correct them at the edges.
4. **Sequence**: know what depends on what, what is ready, what is blocked, and what should come next.
5. **Observe**: notice what actually happened (code, tests, reviews, builds, releases) and compare it with what was intended.
6. **Correct**: detect when an agent deviates from the agreed way of working and steer it back, inline, while it works.
7. **Hand off**: let one agent or person stop and another continue without loss.
8. **Explore alternatives**: let the project try competing approaches, compare them and record which was chosen and why.
9. **Visualize**: turn all of the above into a picture of the project's evolution that adds insight.
10. **Stay cheap and honest**: do all of this with minimal model tokens and human effort, and be explicit about what is known, inferred or unknown.

## Constraints

- The owner works solo or with a few agents, on a personal GitHub account with free private repositories, on macOS, using AI coding agents in the terminal (for example Claude Code, Codex, Gemini CLI) and occasionally web-based agents.
- The system must keep working offline and in a fresh clone, and must not depend on any single paid service.
- Agents should not receive more authority than they need.

## What to do

**Step 1 · Map the territory before searching it.** Build a taxonomy of every domain that could contribute to the jobs above. Think broadly and across disciplines: software engineering, developer tooling, AI agent infrastructure, version control, project and product management, knowledge management, documentation, formal methods and verification, observability and telemetry, security and access control, distributed systems, data engineering and provenance, human–computer interaction, information visualization and cartography, cognitive science and memory, organizational science, safety-critical engineering, scientific research workflows, and any other field you find relevant. Show the taxonomy, and say which branches you chose to explore and why.

**Step 2 · Search each branch.** For each branch, find concrete tools, platforms, protocols, standards, open-source projects, research papers, products, features of existing platforms, and established practices that could serve one or more of the ten jobs. Include mature and emerging items. Include things built for humans that could be repurposed for AI agents, and things built for AI agents that we might adopt.

**Step 3 · Look for the unexpected.** Explicitly hunt for:
- mechanisms in AI agent runtimes and coding tools that projects can hook into (lifecycle events, extension points, memory systems, context files, permission systems, sandboxes, sub-agents, scheduling);
- capabilities of the platforms where code already lives that are underused for this purpose;
- ideas from outside software (aviation, medicine, law, manufacturing, science, archives, cartography) that solve analogous problems of continuity, handoff, authority, verification or orientation;
- research results that contradict common assumptions about how agents should be given context or governed;
- approaches that would make a part of this system unnecessary.

**Step 4 · Evaluate.** For each candidate: which jobs it serves, how it works, maturity and adoption (with dates), cost and plan requirements, whether it works offline and on a free personal account, its risks and limits, and the evidence behind any claimed benefit.

## Deliverables

1. The taxonomy of domains, with the branches explored and the ones set aside.
2. A catalogue of candidates grouped by job (1–10), each with: what it is, how it would help, maturity, availability, evidence and source links.
3. **The ten most surprising or non-obvious findings**, with why they matter.
4. **Gaps**: jobs for which you found nothing good, and what that suggests.
5. **Contradictions**: places where sources or evidence disagree.
6. Your search method: what you searched, what you could not access, and how confident you are in coverage.

## Rules

- Verify facts against primary sources (official documentation, release notes, papers, repositories) and give the date checked. Flag anything in preview, deprecated or unverified.
- Cite sources for factual claims. Keep facts separate from your own analysis.
- Breadth first: do not stop at the first good answer for a job. Prefer surfacing many relevant candidates over deeply analyzing a few.
- Do not limit yourself to tools or ideas mentioned in this brief; they are examples of the problem space, not the answer space.

## Appendix · Already known (for de-duplication only)

To save effort, items we have already researched can be mentioned briefly rather than explained: git commit trailers and Conventional Commits; GitHub issues, sub-issues, issue dependencies, issue types and fields, Projects, milestones, pull requests, checks and Actions; git hooks; Claude Code lifecycle hooks; `AGENTS.md`-style context files; GitHub's MCP server and `gh` CLI; GitHub Spec Kit; stacked pull requests; architecture decision records. Do not let this list narrow your search.
