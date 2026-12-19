#!/usr/bin/env node
// Install the semantic guard into a repository's local git hooks.
//
//   install.mjs <repo> [--pre-push] [--uninstall]
//
// commit-msg is always installed (warnings only; blocks only on governance
// breaks such as two active capabilities or a dependency cycle). --pre-push
// adds the direct-push-to-default-branch block. Hooks live in the repo's
// own .git/hooks, so nothing is committed and a fresh clone is unaffected.
// An existing hook that the guard did not write is never overwritten.
//
// The Claude Code hook is printed, not written: .claude/ is a locked path in
// Lattice repositories, so adding it is the owner's call.
import { chmodSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

if (!args.includes('--uninstall')) {
  console.log(`\nOptional Claude Code hook (owner adds it to the project's .claude/settings.json):\n${JSON.stringify({
    hooks: { PostToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: `"${node}" "${GUARD}" claude-post` }] }] },
  }, null, 2)}`);
}
