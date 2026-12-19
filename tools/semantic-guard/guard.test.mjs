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
