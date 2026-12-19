# Semantic guard

Deterministic course correction for the Lattice semantic layer (evolution chapters 11 and 12). One rules file, [`rules.json`](rules.json), feeds every place a correction can land:

| Where | Mode | Effect |
|---|---|---|
| `git commit` | `commit-msg` hook | Prints warnings with the exact fix; blocks only governance breaks |
| `git push` | `pre-push` hook (opt-in) | Blocks a direct push to the default branch (`LATTICE_GUARD_ALLOW_DEFAULT=1` overrides) |
| Claude Code, session start | `claude-session` (SessionStart, also after compaction and resume) | Injects a brief of about 1,100 characters: branch, active capability, each step's commit evidence and the predicate words no commit mentions, unlinked recent commits, last session snapshot, handoff baton, locked paths. It states evidence and doubts, never "done" (research 07). `LATTICE_BRIEF=short` gives the original step list |
| Claude Code, before an action | `claude-pre` (PreToolUse on Bash and file edits) | Denies a push to the default branch and `gh pr merge`; asks the owner before an edit or shell write to a locked file or a GitHub write outside the branch. The reason and fix go to the agent and the owner |
| Claude Code, after a commit | `claude-post` (PostToolUse on Bash) | Hands the agent the commit's warnings and fix inline, once per commit |
| Claude Code, session end | `claude-interrupt` (SessionEnd; `Interrupt` once Claude Code accepts it, 2.1.332 rejects it) | Appends a parked-work snapshot (branch, head, active capability, uncommitted files, state `interrupted`) to `.git/lattice/parked.jsonl`. Local, never committed, no model |
| Claude Code, end of turn | `claude-stop` (Stop) | Notes uncommitted work files to the owner; `uncommitted-at-stop: block` sends the agent back instead. Never loops (`stop_hook_active`) and stays quiet while background work runs |
| Pull request | `range <base> <head>` | Markdown report in the job summary; never fails |
| History | `replay [range] [--all]` | Counts what each rule would have flagged, using the project facts as of each commit |
| Anywhere | `suggest` | The trailer block for the active capability and its step menu |

No model, no network. Levels are `hint`, `warn` and `block`; blocks are reserved for governance (two active capabilities, a dependency cycle in `lattice/map.json`, a push to the default branch).

## Rules

- **subject-format** (hint): Conventional Commit subject.
- **work-link** (warn): a commit that changes files outside governance and docs must name its capability, through a `Capability:` trailer, a `CAP-n` in the message, a decision id, `Refs:` or a pull request number. The fix lists the active capability's steps.
- **trailer-values** (warn): `Capability:` must exist in the map and not be uncommitted; `Step:` must be in range for the active capability.
- **unknown-trailer** (hint): trailers outside the menu (`Capability Step Area Blocked Cleared Variant Assumed Decision Evidence Refs`), with aliases such as `Tested:` → `Evidence:`.
- **locked-paths** (warn): locked files changed without the message recording owner authorization (for example "owner direction 2026-12-19").
- **single-active**, **dependency-cycle** (block): checked on the map the commit would leave behind. GitHub accepts dependency cycles, so Lattice checks them itself (research 04).

## Install

```bash
node tools/semantic-guard/install.mjs <repo>              # commit-msg
node tools/semantic-guard/install.mjs <repo> --pre-push   # also block pushes to the default branch
node tools/semantic-guard/install.mjs <repo> --claude-local   # also the Claude Code hooks, in .claude/settings.local.json
node tools/semantic-guard/install.mjs <repo> --uninstall [--claude-local]
```

Hooks go into the repository's own `.git/hooks`, so nothing is committed. An existing hook the guard did not write is never overwritten, and a repository with `core.hooksPath` is left alone. `--claude-local` writes the Claude Code hooks into the personal, git-ignored `.claude/settings.local.json`, merging with what is there and removing only its own entries on uninstall; the committed `.claude/settings.json` is a locked path. Every hook points at one stable command, so changing `rules.json` never changes the settings (Codex asks to re-trust hooks whenever its hook file changes, research 06). The `pre_tool` block in `rules.json` sets `deny` or `ask` per action.

The Claude Code adapters stay local, finish in well under a second, and fail open: an error means no output. Codex (`.codex/hooks.json`, edits arrive as `apply_patch`) and Antigravity CLI (`.agents/hooks.json`) adapters are not written yet.

Hooks can be bypassed (`--no-verify`, a shell). The guard corrects; it does not enforce. Enforcement needs a boundary outside the agent (research 05a/05b).

## Test

```bash
node --test tools/semantic-guard/guard.test.mjs
```
