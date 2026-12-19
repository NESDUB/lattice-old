# Research report 06a · Gemini · Agent runtime hooks across Claude Code, Codex and Antigravity CLI

**Received** December 19, 2026, from Gemini (prompt not saved in this repo).
**Status** Research input, not a decision.

**Our spot check** (December 19, 2026, Claude Code hooks reference via Context7): the Claude Code events it relies on exist, including `SessionStart`, `PreToolUse`, `PermissionRequest`, `PostToolUseFailure`, `Stop`, `Interrupt`, `PreCompact`/`PostCompact`, `FileChanged`, `WorktreeCreate`/`WorktreeRemove`, `SubagentStart`/`SubagentStop` and `SessionEnd`. `PostCompact` has no decision control and discards `systemMessage`, so re-orientation after compaction goes through `SessionStart` (which fires on resume and compaction) rather than `PostCompact`. `WorktreeCreate` replaces the default git behaviour when hooked. Codex and Antigravity details are as reported and unverified.

---

All three CLIs—**Claude Code**, **Codex CLI**, and **Antigravity CLI (`agy`)**—share a deterministic four-event common denominator (**`SessionStart`**, **`PreToolUse`**, **`PostToolUse`**, and **`Stop`**). For Lattice, this solves the core enforcement gap identified in the research briefs: `AGENTS.md` instructions are advisory and degrade under context pressure, whereas hooks fire unconditionally outside the model's vote.

By routing all three CLIs into a single fast `lattice hook` subcommand, Lattice can enforce locked files, trailer conventions, frontier orientation, drift capture, and parked-work snapshots inline—even on a personal Free private GitHub repo where server-side Rulesets do not enforce.

---

## 1. Hook Surface Comparison Across the Three CLIs

| Dimension | Claude Code | Codex CLI | Antigravity CLI (`agy`) |
| --- | --- | --- | --- |
| **Repo Config Path** | `.claude/settings.json` (plus `SKILL.md` frontmatter) | `.codex/hooks.json` or `.codex/config.toml` | `.agents/hooks.json` (note: hooks in `settings.json` are ignored) |
| **Global Config Path** | `~/.claude/settings.json` | `~/.codex/hooks.json` / `config.toml` | `~/.gemini/config/hooks.json` |
| **Project Trust Model** | Project settings approval | Skipped until trusted via `/hooks`; **re-trust required on any file hash change** | Blocked in Restricted Mode until workspace folders are trusted |
| **Common 4 Events** | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` |
| **Extra High-Value Events for Lattice** | `PreCompact` / `PostCompact`, `Interrupt`, `WorktreeCreate` / `WorktreeRemove`, `SubagentStart` / `SubagentStop`, `PermissionRequest`, `PostToolUseFailure`, `FileChanged`, `SessionEnd` | `PreCompact` / `PostCompact`, `Interrupt`, `PreModelRequest` / `PostModelRequest`, `PermissionRequest`, `SubagentStart` / `SubagentStop`, `SessionEnd` | `PreInvocation`, `PostInvocation` (fire before/after every model call; no separate compaction/interrupt events) |
| **File-Edit Payload Gotcha** | Discrete file tools (`Edit`, `Write`, `Bash`) with explicit path arguments | **Edits arrive via `apply_patch`** containing multi-file unified diffs—hook must parse paths out of the patch text | Uses regex matchers on tool names like `run_command` and `call_mcp_tool|mcp_.*` |
| **Output / Execution Quirks** | Supports command, HTTP, prompt, and subagent handlers | Matching command hooks run **concurrently**; supports async hooks, MCP tool invocation, result rewriting, and `output_token_limit` | Synchronous loop; `PostToolUse` can replace tool output before the model sees it |

---

## 2. How Each Hook Moment Maps to Lattice's Jobs

### 1. Zero-Drift Orientation & Compaction Recovery (`SessionStart`, `PostCompact`, `PreInvocation`)

* **Cold start (`SessionStart` — all 3 CLIs):** Run `lattice prime --compact` and inject its ~400–700 token output (active capability, current step, done predicates, locked globs, open assumptions, and current branch status). The agent starts oriented without reading `map.json` or calling GitHub MCP.
* **Surviving long sessions (`PostCompact` in Claude & Codex; `PreInvocation` in Antigravity):** Compaction is where agents silently drop project rules and drift off-frontier.
* In **Claude Code** and **Codex CLI**, wire `PostCompact` to re-inject the short frontier + locked-file summary immediately after every compaction event.
* In **Antigravity CLI**, which does not have a dedicated `PostCompact` event, use `PreInvocation` to check a lightweight hash/turn counter and inject a compact reminder only when the frontier changed or every *N* turns.



### 2. Inline Boundary & Convention Enforcement (`PreToolUse` + `PermissionRequest`)

`PreToolUse` is Lattice's deterministic guardrail across all three CLIs. Instead of relying on GitHub Rulesets (unavailable on Free private repos) or hoping the agent remembers `AGENTS.md`:

* **Locked files & owner authority:** Intercept file-edit tools (`Edit`/`Write` in Claude, `apply_patch` in Codex, write tools/shell redirects in Antigravity). Compare target paths against `.lattice/rules.json`. If locked, exit with a deny decision and a one-line inline message: `BLOCKED: src/core/contract.ts is locked by owner authority. Ask owner for override or work within active seam.`
* **Commit trailer & branch hygiene:** Match shell execution (`Bash` / shell / `run_command`). Before any `git commit` runs, verify the command includes `Capability:` and `Step:` trailers (or that the repo's `.githooks/commit-msg` is active). Before `git push`, block direct pushes to `main` or branches outside the declared naming convention.
* **Least-authority GitHub boundaries:** Block `gh issue close`, `gh pr merge`, or `gh project item-edit` calls from coding agents so agents stay strictly inside PR-branch scope.
* **Smart permission routing (`PermissionRequest` in Claude & Codex):** Auto-approve safe read-only Lattice/git lookups (`lattice status`, `git log`, `gh pr view --json ...`) while escalating locked-file or external-action requests to you.

### 3. Live Reality Observation & Token Control (`PostToolUse`, `PostToolUseFailure`)

* **Drift telemetry without polluting commits:** After any file write, `lattice hook post-edit` checks whether the modified path falls inside the active capability's product-area globs (`.lattice/areas.json`). If it touches another product branch, append a structured entry to `.lattice/drift.jsonl` (or `refs/lattice/drift`) and optionally inject a soft warning into context: `NOTE: You edited packages/audio (outside active area ui/transport). Tag why or revert before PR.`
* **Immediate architecture fitness checks:** After edits to structural files, trigger a sub-second check (e.g., forbidden import boundary or broken reference in `AGENTS.md` / `frontier.md`) so the agent fixes drift on the very next turn rather than 20 commits later.
* **Tool-output trimming to save tokens:** Use Codex's MCP result rewriting / `output_token_limit` and Antigravity's `PostToolUse` output replacement to strip bloated JSON fields or redact accidental secrets before verbose tool output bloats the model's context window.
* **Failure tracking (`PostToolUseFailure` in Claude):** Log repeated test/build failures automatically so the evolution map's **Evidence vs. Completion** and **Blocker** signals reflect real failing checks without asking the agent to write status prose.

### 4. "Discharge Nurse" Verification & Parked-Work Capture (`Stop`, `Interrupt`, `SessionEnd`)

* **Pre-completion audit (`Stop` — all 3 CLIs):** When an agent finishes its turn and tries to declare victory, run a fast deterministic check:
* Are there uncommitted changes without a commit/WIP tag?
* Did the relevant test suite actually run after the last edit?
* Do recent commits mention unverified guesses that should be recorded via an `Assumed:` trailer?
* If a hard gate fails, `Stop` can block completion and bounce a terse fix list back into the agent loop (available in Claude and Codex).


* **Lossless interruption capture (`Interrupt` in Claude & Codex):** Directly solves Lattice's **parked and unfinished work** problem. When you hit Ctrl+C mid-task to pivot, the `Interrupt` hook fires deterministically and records `{branch, head_sha, dirty_files, active_capability, step, timestamp}` into `.lattice/parked.json` (or a local ref) with **zero LLM tokens**, so the transit map immediately shows a parked siding with an exact resume pointer.

### 5. Parallel Variants & Subagent Containment (`WorktreeCreate`, `SubagentStart`, `SubagentStop`)

* **Variant worktrees (`WorktreeCreate` / `WorktreeRemove` in Claude):** When spawning an isolated worktree for an alternative implementation, automatically name the branch using Lattice's variant convention (`exp/<cap>/<variant>`), register the variant in local state so the transit map draws the diverging siding track immediately, and clean up metadata on removal.
* **Subagent inheritance (`SubagentStart` / `SubagentStop` in Claude & Codex):** Inject the active frontier and locked-path list into every spawned subagent so helper agents don't violate top-level rules, and audit subagent outputs before they merge back into the main thread.

---

## 3. Recommended Implementation Pattern: One Binary, Three Thin Adapters

Do not maintain separate shell scripts for Claude, Codex, and Antigravity. Implement **one single entry point** inside the Lattice CLI that normalizes each vendor's stdin JSON into a canonical internal event (`SessionStart`, `PreEdit`, `PreShell`, `PostEdit`, `PostCompact`, `Stop`, `Interrupt`), evaluates `.lattice/rules.json`, and emits the exact stdout JSON schema + exit code that caller expects.

```bash
lattice hook --agent=claude --event=PreToolUse
lattice hook --agent=codex --event=PreToolUse
lattice hook --agent=antigravity --event=PreToolUse

```

### Example Adapter Configs (`lattice init --hooks` can generate all three)

**Claude Code (`.claude/settings.json`):**

```json
{
  "hooks": {
    "SessionStart": [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=SessionStart" }] }],
    "PostCompact":  [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=PostCompact" }] }],
    "PreToolUse":   [{ "matcher": "Edit|Write|Bash", "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=PreToolUse" }] }],
    "PostToolUse":  [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=PostToolUse" }] }],
    "Interrupt":    [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=Interrupt" }] }],
    "Stop":         [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=claude --event=Stop" }] }]
  }
}

```

**Codex CLI (`.codex/hooks.json`):**

```json
{
  "SessionStart": [{ "command": "lattice hook --agent=codex --event=SessionStart" }],
  "PostCompact":  [{ "command": "lattice hook --agent=codex --event=PostCompact" }],
  "PreToolUse":   [{ "matcher": "apply_patch|shell", "command": "lattice hook --agent=codex --event=PreToolUse" }],
  "PostToolUse":  [{ "matcher": "apply_patch", "command": "lattice hook --agent=codex --event=PostToolUse" }],
  "Interrupt":    [{ "command": "lattice hook --agent=codex --event=Interrupt" }],
  "Stop":         [{ "command": "lattice hook --agent=codex --event=Stop" }]
}

```

*(In Codex, `lattice hook --agent=codex` specifically parses `*** Update File:` / `*** Add File:` headers inside `apply_patch` payloads to extract edited paths.)*

**Antigravity CLI (`.agents/hooks.json`):**

```json
{
  "lattice-governance": {
    "SessionStart":  [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=antigravity --event=SessionStart", "timeout": 5 }] }],
    "PreInvocation": [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=antigravity --event=PreInvocation", "timeout": 5 }] }],
    "PreToolUse":    [{ "matcher": "run_command|write_.*|edit_.*|call_mcp_tool|mcp_.*", "hooks": [{ "type": "command", "command": "lattice hook --agent=antigravity --event=PreToolUse", "timeout": 5 }] }],
    "PostToolUse":   [{ "matcher": "write_.*|edit_.*", "hooks": [{ "type": "command", "command": "lattice hook --agent=antigravity --event=PostToolUse", "timeout": 10 }] }],
    "Stop":          [{ "hooks": [{ "type": "command", "command": "lattice hook --agent=antigravity --event=Stop", "timeout": 10 }] }]
  }
}

```

---

## 4. Critical Engineering Constraints & Pitfalls

1. **Zero network/GitHub API calls inside hot hooks:** `PreToolUse`, `PostToolUse`, and `PreInvocation` execute synchronously inside the agent's inner loop—a slow hook makes the entire agent feel sluggish. Keep `lattice hook` strictly local (reading `.lattice/*`, local `.git`, and a cached map JSON) under **50 ms**. Refresh GitHub API state asynchronously in the background or on explicit `lattice sync`.
2. **Fail-closed for authority, fail-open for telemetry:** Locked-file checks and `main`-branch protection (`PreToolUse`) should **fail closed** (block if rules can't be verified). Drift logging and parked snapshots (`PostToolUse`, `Interrupt`) should **fail open** (exit 0 on timeout/error) so a minor telemetry hiccup never wedges your coding session.
3. **Strict stdout hygiene:** CLI hook parsers expect pure JSON on `stdout`—a single stray log line or warning breaks JSON parsing and can cause the CLI to silently default to "Allow". Route all debug output to `stderr` or a log file.
4. **Concurrency & idempotency:** Codex launches all matching command hooks concurrently. Use atomic file appends or SQLite WAL mode when writing `.lattice/drift.jsonl` or cache files from `PostToolUse`.
5. **Re-trust friction on config updates:** Codex invalidates project hook trust whenever the hook file hash changes (requiring `/hooks` re-approval), and Antigravity blocks workspace hooks in Restricted Mode until trusted. Point the static JSON files at a stable `lattice hook ...` command and keep all changing rules inside `.lattice/rules.json` so you don't constantly trigger re-trust prompts when updating project policies.
6. **Hooks are guardrails, not a security boundary:** Hooks execute with your own local user privileges and can be bypassed if an agent runs outside the CLI or if workspace hooks aren't trusted. Always keep Lattice's **3-layer defense**: CLI hooks (fast inline steering) + `.githooks/` (Git-level enforcement across every tool) + OS sandboxing (`sandbox-exec` on macOS via Codex/Antigravity/`srt`) + GitHub Actions `lattice-guard` (repo-level verification).
