// node --test tools/semantic-guard/guard.test.mjs
// Builds throwaway repositories in a temp directory and drives every mode.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GUARD = join(HERE, 'guard.mjs');

function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'guard-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
  g('init', '-q', '-b', 'main');
  g('config', 'user.email', 'test@example.invalid');
  g('config', 'user.name', 'Test');
  g('config', 'commit.gpgsign', 'false');
  mkdirSync(join(dir, 'lattice'));
  const map = (caps) => writeFileSync(join(dir, 'lattice/map.json'), JSON.stringify({ capabilities: caps }, null, 2));
  map([{ id: 'CAP-1', state: 'settled' }, { id: 'CAP-2', state: 'active', depends_on: ['CAP-1'] }, { id: 'CAP-3', state: 'uncommitted' }]);
  writeFileSync(join(dir, 'lattice/frontier.json'), JSON.stringify({ capability_id: 'CAP-2', done_predicates: ['Loop region drag', 'Snap to bar', 'Undo'] }));
  g('add', '-A');
  g('commit', '-q', '-m', 'chore: initialize');
  const guard = (mode, ...rest) => spawnSync(process.execPath, [GUARD, mode, ...rest], { cwd: dir, encoding: 'utf8', input: rest.input });
  const commitMsg = (message, files = {}) => {
    for (const [p, c] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), c); }
    g('add', '-A');
    const f = join(dir, '.git', 'MSG');
    writeFileSync(f, message);
    return spawnSync(process.execPath, [GUARD, 'commit-msg', f], { cwd: dir, encoding: 'utf8' });
  };
  return { dir, g, map, guard, commitMsg, done: () => rmSync(dir, { recursive: true, force: true }) };
}

test('a linked conventional commit is clean', () => {
  const r = repo();
  const out = r.commitMsg('feat(transport): loop region drag\n\nCapability: CAP-2\nStep: 1\n', { 'src/a.js': '1' });
  assert.equal(out.status, 0);
  assert.equal(out.stderr, '');
  r.done();
});

test('unlinked work warns with the exact fix and the step menu, but does not block', () => {
  const r = repo();
  const out = r.commitMsg('feat(transport): loop region drag\n', { 'src/a.js': '1' });
  assert.equal(out.status, 0);
  assert.match(out.stderr, /WARN work-link/);
  assert.match(out.stderr, /--trailer "Capability: CAP-2"/);
  assert.match(out.stderr, /2 = Snap to bar/);
  r.done();
});

test('governance-only commits need no capability link', () => {
  const r = repo();
  const out = r.commitMsg('docs: readme\n', { 'README.md': 'x' });
  assert.equal(out.stderr, '');
  r.done();
});

test('a capability in the subject, a pull request number or a decision id counts as a link', () => {
  const r = repo();
  for (const m of ['feat(lab): split clips (CAP-2 step 3)\n', 'feat(lab): split clips (#12)\n', 'refactor: JUCE everywhere (DEC-8)\n']) {
    assert.doesNotMatch(r.commitMsg(m, { 'src/a.js': m }).stderr, /work-link/, m);
  }
  r.done();
});

test('bad trailer values and unknown trailers are named, with aliases', () => {
  const r = repo();
  const out = r.commitMsg('feat: x\n\nCapability: CAP-3\nCapability: CAP-9\nStep: 7\nTested: unit\n', { 'src/a.js': '2' });
  assert.match(out.stderr, /CAP-3 is uncommitted/);
  assert.match(out.stderr, /CAP-9` is not in lattice\/map.json/);
  assert.match(out.stderr, /Use `Evidence:` instead/);
  r.done();
});

test('a step outside the active capability range is flagged', () => {
  const r = repo();
  assert.match(r.commitMsg('feat: x\n\nCapability: CAP-2\nStep: 7\n', { 'src/a.js': '3' }).stderr, /outside 1–3/);
  r.done();
});

test('locked paths warn unless the message records owner authorization', () => {
  const r = repo();
  const f = { 'AGENTS.md': 'x' };
  assert.match(r.commitMsg('docs: rules\n', f).stderr, /WARN locked-paths/);
  assert.doesNotMatch(r.commitMsg('docs: rules (owner direction 2026-12-19)\n', { 'AGENTS.md': 'y' }).stderr, /locked-paths/);
  r.done();
});

test('two active capabilities or a dependency cycle block the commit', () => {
  const r = repo();
  r.map([{ id: 'CAP-1', state: 'active' }, { id: 'CAP-2', state: 'active' }]);
  let out = r.commitMsg('chore(lattice): two actives (owner direction)\n');
  assert.equal(out.status, 1);
  assert.match(out.stderr, /BLOCK single-active/);
  r.map([{ id: 'CAP-1', state: 'active', depends_on: ['CAP-2'] }, { id: 'CAP-2', state: 'settled', depends_on: ['CAP-1'] }]);
  out = r.commitMsg('chore(lattice): cycle (owner direction)\n');
  assert.equal(out.status, 1);
  assert.match(out.stderr, /CAP-1 → CAP-2 → CAP-1/);
  r.done();
});

test('pre-push blocks the default branch only', () => {
  const r = repo();
  const run = (ref, env = {}) => spawnSync(process.execPath, [GUARD, 'pre-push', 'origin', 'x'], { cwd: r.dir, encoding: 'utf8', input: `refs/heads/a abc ${ref} def\n`, env: { ...process.env, ...env } });
  assert.equal(run('refs/heads/main').status, 1);
  assert.equal(run('refs/heads/agents/x').status, 0);
  assert.equal(run('refs/heads/main', { LATTICE_GUARD_ALLOW_DEFAULT: '1' }).status, 0);
  r.done();
});

test('the Claude Code hook reports a commit once, as additional context', () => {
  const r = repo();
  writeFileSync(join(r.dir, 'b.js'), '1');
  r.g('add', '-A');
  r.g('commit', '-q', '-m', 'feat: unlinked');
  const hook = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git commit -m "feat: unlinked"' }, cwd: r.dir });
  const call = () => spawnSync(process.execPath, [GUARD, 'claude-post'], { cwd: tmpdir(), encoding: 'utf8', input: hook });
  const first = JSON.parse(call().stdout);
  assert.equal(first.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(first.hookSpecificOutput.additionalContext, /work-link/);
  assert.equal(call().stdout, '');
  const other = spawnSync(process.execPath, [GUARD, 'claude-post'], { encoding: 'utf8', input: JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'ls' }, cwd: r.dir }) });
  assert.equal(other.stdout, '');
  r.done();
});

test('range writes a markdown report and replay counts rules over history', () => {
  const r = repo();
  const base = r.g('rev-parse', 'HEAD');
  writeFileSync(join(r.dir, 'c.js'), '1');
  r.g('add', '-A');
  r.g('commit', '-q', '-m', 'unlinked change');
  const md = r.guard('range', base, 'HEAD').stdout;
  assert.match(md, /## Lattice semantic guard/);
  assert.match(md, /`work-link`/);
  const stats = JSON.parse(r.guard('replay').stdout);
  assert.equal(stats.commits, 2);
  assert.equal(stats.counts['work-link'], 1);
  r.done();
});

test('install writes marked hooks, refuses foreign ones and uninstalls cleanly', () => {
  const r = repo();
  const inst = (...a) => spawnSync(process.execPath, [join(HERE, 'install.mjs'), r.dir, ...a], { encoding: 'utf8' });
  writeFileSync(join(r.dir, '.git/hooks/pre-push'), '#!/bin/sh\necho mine\n');
  const out = inst('--pre-push');
  assert.match(out.stdout, /installed commit-msg/);
  assert.match(out.stderr, /skip pre-push/);
  assert.equal(readFileSync(join(r.dir, '.git/hooks/pre-push'), 'utf8'), '#!/bin/sh\necho mine\n');
  // Hook runs for a real commit.
  writeFileSync(join(r.dir, 'd.js'), '1');
  r.g('add', '-A');
  const res = spawnSync('git', ['commit', '-q', '-m', 'feat: hooked'], { cwd: r.dir, encoding: 'utf8' });
  assert.equal(res.status, 0);
  assert.match(res.stderr, /work-link/);
  inst('--uninstall');
  assert.equal(existsSync(join(r.dir, '.git/hooks/commit-msg')), false);
  assert.equal(existsSync(join(r.dir, '.git/hooks/pre-push')), true);
  r.done();
});

// --- Claude Code lifecycle adapters ----------------------------------------
const hookRun = (mode, payload) => {
  const r = spawnSync(process.execPath, [GUARD, mode], { cwd: tmpdir(), encoding: 'utf8', input: JSON.stringify(payload) });
  return r.stdout ? JSON.parse(r.stdout) : null;
};

test('claude-pre denies pushes to the default branch and merges, asks for locked files, allows the rest', () => {
  const r = repo();
  const bash = (command) => hookRun('claude-pre', { tool_name: 'Bash', tool_input: { command }, cwd: r.dir });
  r.g('checkout', '-q', '-b', 'agents/x');
  assert.equal(bash('git push origin main').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git add -A && git push origin HEAD:main').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git push -u origin agents/x'), null);
  assert.equal(bash('git push'), null);
  r.g('checkout', '-q', 'main');
  assert.equal(bash('git push').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('gh pr merge 3 --merge').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('gh issue close 4').hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(bash('echo x > AGENTS.md').hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(bash("sed -i '' 's/a/b/' lattice/map.json").hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(bash('echo x > src/a.js'), null);
  assert.equal(bash('cat AGENTS.md'), null);
  const bypass = hookRun('claude-pre', { tool_name: 'Bash', tool_input: { command: 'echo x > AGENTS.md' }, cwd: r.dir, permission_mode: 'bypassPermissions' });
  assert.equal(bypass.hookSpecificOutput.permissionDecision, undefined);
  assert.match(bypass.hookSpecificOutput.additionalContext, /authorized it in this conversation/);
  assert.equal(hookRun('claude-pre', { tool_name: 'Bash', tool_input: { command: 'git push' }, cwd: r.dir, permission_mode: 'bypassPermissions' }).hookSpecificOutput.permissionDecision, 'deny');
  const edit = (file_path) => hookRun('claude-pre', { tool_name: 'Edit', tool_input: { file_path }, cwd: r.dir });
  const locked = edit(join(r.dir, 'lattice/frontier.json'));
  assert.equal(locked.hookSpecificOutput.permissionDecision, 'ask');
  assert.match(locked.hookSpecificOutput.permissionDecisionReason, /owner authorization/);
  assert.equal(edit(join(r.dir, 'src/a.js')), null);
  r.done();
});

test('claude-session injects a short brief with the active step menu and the last interruption', () => {
  const r = repo();
  writeFileSync(join(r.dir, 'wip.js'), '1');
  writeFileSync(join(r.dir, 'lattice/frontier.json'), readFileSync(join(r.dir, 'lattice/frontier.json'), 'utf8') + ' ');
  assert.equal(hookRun('claude-interrupt', { hook_event_name: 'Interrupt', session_id: 's1', cwd: r.dir }), null);
  const parked = readFileSync(join(r.dir, '.git/lattice/parked.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(parked.length, 1);
  assert.equal(parked[0].capability, 'CAP-2');
  assert.deepEqual(parked[0].dirty.sort(), ['lattice/frontier.json', 'wip.js']);
  const brief = hookRun('claude-session', { source: 'startup', cwd: r.dir }).hookSpecificOutput.additionalContext;
  assert.match(brief, /Active: CAP-2/);
  assert.match(brief, /Steps with commit evidence: 0 of 3/);
  assert.match(brief, /2 \[no commits\] Snap to bar/);
  assert.match(brief, /Last session interrupted/);
  assert.ok(brief.length < 1200, `brief is ${brief.length} characters`);
  r.done();
});

test('claude-stop notes uncommitted work once, and never loops', () => {
  const r = repo();
  assert.equal(hookRun('claude-stop', { cwd: r.dir }), null);
  writeFileSync(join(r.dir, 'wip.js'), '1');
  assert.match(hookRun('claude-stop', { cwd: r.dir }).systemMessage, /not committed/);
  assert.equal(hookRun('claude-stop', { cwd: r.dir, stop_hook_active: true }), null);
  assert.equal(hookRun('claude-stop', { cwd: r.dir, background_tasks: [{ id: 'x' }] }), null);
  r.done();
});

test('hooks outside a git repository stay silent', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nogit-'));
  for (const m of ['claude-pre', 'claude-session', 'claude-interrupt', 'claude-stop']) assert.equal(hookRun(m, { tool_name: 'Bash', tool_input: { command: 'git push origin main' }, cwd: dir }), null, m);
  rmSync(dir, { recursive: true, force: true });
});

test('install --claude-local merges the lifecycle hooks into settings.local.json and removes only its own', () => {
  const r = repo();
  const path = join(r.dir, '.claude/settings.local.json');
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify({ permissions: { allow: ['Bash(ls)'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'say done' }] }] } }));
  const inst = (...a) => spawnSync(process.execPath, [join(HERE, 'install.mjs'), r.dir, '--claude-local', ...a], { encoding: 'utf8' });
  inst(); inst();
  let s = JSON.parse(readFileSync(path, 'utf8'));
  assert.deepEqual(Object.keys(s.hooks).sort(), ['PostToolUse', 'PreToolUse', 'SessionEnd', 'SessionStart', 'Stop']);
  assert.equal(s.hooks.Stop.length, 2);
  assert.equal(s.hooks.PreToolUse.length, 1);
  inst('--uninstall');
  s = JSON.parse(readFileSync(path, 'utf8'));
  assert.deepEqual(s, { permissions: { allow: ['Bash(ls)'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'say done' }] }] } });
  r.done();
});

test('the brief counts step evidence from commits and names unlinked work', () => {
  const r = repo();
  const commit = (msg, file) => { writeFileSync(join(r.dir, file), msg); r.g('add', '-A'); r.g('commit', '-q', '-m', msg); };
  commit('feat(transport): loop drag (CAP-2 step 1)', 'a.js');
  commit('feat(transport): snap\n\nCapability: CAP-2\nStep: 2', 'b.js');
  commit('feat: undo', 'c.js');
  const brief = hookRun('claude-session', { source: 'startup', cwd: r.dir }).hookSpecificOutput.additionalContext;
  assert.match(brief, /2 of 3/);
  assert.match(brief, /1 \[1 commit\] Loop region drag/);
  assert.match(brief, /3 \[no commits\] Undo/);
  assert.match(brief, /linked to no capability: \w+ feat: undo/);
  assert.doesNotMatch(brief, /next is reconciliation/);
  commit('feat: undo (CAP-2 step 3)', 'd.js');
  const full = hookRun('claude-session', { source: 'startup', cwd: r.dir }).hookSpecificOutput.additionalContext;
  assert.match(full, /no commit for that step mentions .*step 1: region/);
  assert.doesNotMatch(full, /next is reconciliation/);
  commit('feat(transport): drag the region edges (CAP-2 step 1)', 'e.js');
  assert.match(hookRun('claude-session', { source: 'startup', cwd: r.dir }).hookSpecificOutput.additionalContext, /next is reconciliation/);
  const short = spawnSync(process.execPath, [GUARD, 'claude-session'], { cwd: tmpdir(), encoding: 'utf8', input: JSON.stringify({ cwd: r.dir }), env: { ...process.env, LATTICE_BRIEF: 'short' } });
  assert.match(JSON.parse(short.stdout).hookSpecificOutput.additionalContext, /2 = Snap to bar/);
  r.done();
});
