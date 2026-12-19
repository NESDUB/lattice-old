#!/usr/bin/env node
// Install the semantic guard into a repository's local git hooks.
//
//   install.mjs <repo> [--pre-push] [--claude-local] [--uninstall]
//
// commit-msg is always installed (warnings only; blocks only on governance
// breaks such as two active capabilities or a dependency cycle). --pre-push
// adds the direct-push-to-default-branch block. Hooks live in the repo's
// own .git/hooks, so nothing is committed and a fresh clone is unaffected.
// An existing hook that the guard did not write is never overwritten.
//
// --claude-local adds the Claude Code lifecycle hooks to the repo's personal
// .claude/settings.local.json. Without it they are printed: the committed
// .claude/settings.json is a locked path in Lattice repositories.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const GUARD = join(dirname(fileURLToPath(import.meta.url)), 'guard.mjs');
const MARK = '# lattice-semantic-guard';
const args = process.argv.slice(2);
const repo = resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const node = process.execPath;

const hooksDir = resolve(repo, execFileSync('git', ['rev-parse', '--git-path', 'hooks'], { cwd: repo, encoding: 'utf8' }).trim());
const hooksPath = (() => { try { return execFileSync('git', ['config', 'core.hooksPath'], { cwd: repo, encoding: 'utf8' }).trim(); } catch { return ''; } })();
if (hooksPath) {
  console.error(`core.hooksPath is set to ${hooksPath}; this repository manages its own hooks. Call ${GUARD} from those hooks instead.`);
  process.exit(1);
}

const hooks = {
  'commit-msg': `#!/bin/sh\n${MARK}\nexec "${node}" "${GUARD}" commit-msg "$1"\n`,
  'pre-push': `#!/bin/sh\n${MARK}\nexec "${node}" "${GUARD}" pre-push "$@"\n`,
};
const wanted = ['commit-msg', ...(args.includes('--pre-push') ? ['pre-push'] : [])];

for (const name of args.includes('--uninstall') ? Object.keys(hooks) : wanted) {
  const path = join(hooksDir, name);
  const ours = existsSync(path) && readFileSync(path, 'utf8').includes(MARK);
  if (existsSync(path) && !ours) { console.error(`skip ${name}: an existing hook was not written by the guard (${path})`); continue; }
  if (args.includes('--uninstall')) { if (ours) { rmSync(path); console.log(`removed ${name}`); } continue; }
  writeFileSync(path, hooks[name]);
  chmodSync(path, 0o755);
  console.log(`installed ${name} → ${path}`);
}

// Claude Code: every lifecycle adapter, pointing at one stable command so the
// settings never change when the rules do.
const cmd = (m) => ({ type: 'command', command: `"${node}" "${GUARD}" ${m}`, timeout: 10 });
const claudeHooks = {
  SessionStart: [{ hooks: [cmd('claude-session')] }],
  PreToolUse: [{ matcher: 'Bash|Edit|Write|MultiEdit|NotebookEdit', hooks: [cmd('claude-pre')] }],
  PostToolUse: [{ matcher: 'Bash', hooks: [cmd('claude-post')] }],
  // Interrupt is documented but rejected by Claude Code 2.1.332 ("Unknown hook event"),
  // so the parked snapshot is taken when the session ends instead.
  SessionEnd: [{ hooks: [cmd('claude-interrupt')] }],
  Stop: [{ hooks: [cmd('claude-stop')] }],
};
const ours = (entry) => JSON.stringify(entry).includes(GUARD);

if (args.includes('--claude-local')) {
  // .claude/settings.local.json is personal and normally git-ignored, so this
  // never edits the project's committed (locked) .claude/settings.json.
  const path = join(repo, '.claude', 'settings.local.json');
  const settings = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
  settings.hooks ??= {};
  for (const [event, entries] of Object.entries(settings.hooks)) {
    settings.hooks[event] = entries.filter((e) => !ours(e));
    if (!settings.hooks[event].length) delete settings.hooks[event];
  }
  if (!args.includes('--uninstall')) for (const [event, entries] of Object.entries(claudeHooks)) settings.hooks[event] = [...(settings.hooks[event] ?? []), ...entries];
  if (!Object.keys(settings.hooks).length) delete settings.hooks;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(settings, null, 2) + '\n');
  console.log(`${args.includes('--uninstall') ? 'removed' : 'installed'} Claude Code hooks → ${path}`);
} else if (!args.includes('--uninstall')) {
  console.log(`\nClaude Code hooks (add with --claude-local, or put in .claude/settings.json with owner authorization):\n${JSON.stringify({ hooks: claudeHooks }, null, 2)}`);
}
