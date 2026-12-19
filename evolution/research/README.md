# Research

Inputs gathered while shaping the evolution of Lattice. Each report is kept as received, with a header stating where it came from, when, and which of its claims we checked ourselves. Reports inform decisions; they are not decisions. The direction taken from them lives in the numbered chapters, starting with [chapter 12](../project-intelligence/12-github-direction.md).

| # | Report | Received | Question | Status |
|---|---|---|---|---|
| 01 | [GitHub as the semantic and governance layer](01-github-native-semantics.md) | December 19, 2026 | Where is Lattice reinventing what GitHub and git already provide, and how should a project use GitHub so humans and AI agents understand it cheaply? | Received, spot-checked, synthesized in chapter 12 |
| 03a | [Gemini: GitHub usage that conveys the map](03a-gemini-github-conveys-the-map.md) · [brief](briefs/03-github-conveys-the-map.md) | December 19, 2026 | How GitHub and git usage can convey all 25 things the evolution map must show (neutral brief) | Received, spot-checked; compiled without live web access per its own note. Synthesized in chapter 12 |
| 03b | [ChatGPT: GitHub usage that conveys the map](03b-chatgpt-github-usage-project-evolution.md) · [brief](briefs/03-github-conveys-the-map.md) | December 19, 2026 | Same question as 03a | Received, spot-checked (corrects 01 and 03a on personal issue types and fields), synthesized in chapter 12 |
| 04 | [Qualification experiment](04-qualification-experiment.md) · [script](experiments/04-qualification/experiment.mjs) | December 19, 2026 | Which representation of the work graph covers the 25 items best, at what cost, and how does it survive failures? | Run on a disposable private repository with synthetic data; synthesized in chapter 12 |
| 05a | [Gemini: discovery landscape](05a-gemini-discovery-landscape.md) · [brief](briefs/05-discovery-unknown-unknowns.md) | December 19, 2026 | Discovery scan: what tools, mechanisms and practices exist for the ten jobs Lattice must do, including ones we have not thought to ask about? | Received, projects spot-checked |
| 05b | [ChatGPT: discovery landscape](05b-chatgpt-discovery-landscape.md) · [brief](briefs/05-discovery-unknown-unknowns.md) | December 19, 2026 | Same question | Received, projects spot-checked |
| 06a | [Gemini: agent runtime hooks](06a-gemini-agent-runtime-hooks.md) | December 19, 2026 | How can Claude Code, Codex and Antigravity CLI lifecycle hooks serve Lattice? | Received, Claude Code events spot-checked |
| 06b | [ChatGPT: agent runtime hooks](06b-chatgpt-agent-runtime-hooks.md) | December 19, 2026 | Same question | Received, Claude Code events spot-checked |
| 07 | [Experiment E1: brief size](07-brief-size.md) | December 19, 2026 | How much orientation should a session start with? | Run; brief changed to show evidence and doubts, not verdicts |

## Briefs

The prompts given to research agents are kept in [briefs/](briefs/), so each report can be read against the question it answered.

## Adding a report

1. Save it as `NN-short-title.md` with the provenance header: source, date received, the brief it answers, and a verification table.
2. Spot-check the claims the direction depends on, using the project's own repositories where possible. Mark each confirmed, contradicted or unverified.
3. Update the synthesis chapter: what the report adds, where it agrees or conflicts with earlier reports and proposals, and whether the proposed direction changes.
