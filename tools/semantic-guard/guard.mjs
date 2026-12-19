#!/usr/bin/env node
// Lattice semantic guard: deterministic course correction for the semantic
// layer (evolution chapters 11 and 12). One rules file feeds every mode:
//
//   guard.mjs commit-msg <file>     git commit-msg hook (blocks only on governance)
//   guard.mjs pre-push              git pre-push hook (reads refs on stdin)
//   guard.mjs claude-post           Claude Code PostToolUse hook (stdin JSON)
//   guard.mjs range <base> <head>   Markdown report for a pull request (never fails)
//   guard.mjs replay [range]        Statistics over existing history, facts as of each commit
//   guard.mjs suggest               The trailer block for the active capability
//
// Every diagnostic carries a level (hint, warn, block) and, where one is
// known, the exact command that fixes it. No model, no network.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const RULES = JSON.parse(readFileSync(join(HERE, 'rules.json'), 'utf8'));
const level = (rule) => RULES.rules[rule]?.level ?? 'warn';

function git(args, opts = {}) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 64 << 20, ...opts }).trim();
  } catch { return null; }
}
const json = (text) => { try { return text ? JSON.parse(text) : null; } catch { return null; } };

// Project facts at a revision (null = working tree, ':' = index).
function facts(rev = null) {
  const read = (path) => (rev === null ? (existsSync(path) ? readFileSync(path, 'utf8') : null) : git(['show', `${rev}:${path}`]));
  const map = json(read('lattice/map.json'));
  const frontier = json(read('lattice/frontier.json'));
  const caps = new Map((map?.capabilities ?? []).map((c) => [c.id, c]));
  const activeId = frontier?.capability_id && caps.get(frontier.capability_id)?.state === 'active' ? frontier.capability_id : [...caps.values()].find((c) => c.state === 'active')?.id ?? null;
  return { caps, activeId, predicates: activeId && frontier?.capability_id === activeId ? frontier.done_predicates ?? [] : [] };
}

function parse(message) {
  const lines = message.replace(/\r/g, '').split('\n').filter((l) => !l.startsWith('#'));
  const subject = (lines[0] ?? '').trim();
  const raw = git(['interpret-trailers', '--parse'], { input: lines.join('\n') + '\n' }) ?? '';
  const trailers = raw.split('\n').filter(Boolean).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
  return { subject, body: lines.slice(1).join('\n'), trailers };
}

const isShared = (f) => RULES.shared_paths.some((p) => (p.endsWith('/') ? f.startsWith(p) : f === p));
const isLocked = (f) => RULES.locked_paths.some((p) => (p.endsWith('/') ? f.startsWith(p) : f === p || f.startsWith(p)));

function cycle(capabilities) {
  const deps = new Map(capabilities.map((c) => [c.id, c.depends_on ?? []]));
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 1) return [...path, id];
    if (state.get(id) === 2) return null;
    state.set(id, 1);
    for (const d of deps.get(id) ?? []) { const c = visit(d, [...path, id]); if (c) return c; }
    state.set(id, 2);
    return null;
  };
  for (const id of deps.keys()) { const c = visit(id, []); if (c) return c; }
  return null;
}

function stepMenu(f) {
  return f.predicates.map((p, i) => `    ${i + 1} = ${p.replace(/\s+/g, ' ').slice(0, 70)}${p.length > 70 ? '…' : ''}`).join('\n');
}

// Core check. `files` are paths changed by the commit; `mapAfter` is the
// map.json the commit would leave behind (if it changes it).
const OWNER_AUTH = new RegExp(RULES.owner_authorization_pattern ?? '$^', 'i');

function check({ message, files, f, mapAfter, root = false }) {
  const d = [];
  const add = (rule, message, fix) => d.push({ rule, level: level(rule), message, fix });
  const m = parse(message);
  const t = (k) => m.trailers.filter(([key]) => key.toLowerCase() === k.toLowerCase()).map(([, v]) => v);

  if (/^(Merge|Revert|fixup!|squash!)/.test(m.subject)) return d;
  if (!/^[a-z]+(\([^)]+\))?!?: \S/.test(m.subject)) {
    add('subject-format', 'Subject is not a Conventional Commit.', 'Use `type(scope): summary`, for example `feat(transport): loop region drag handles`.');
  }

  const known = new Set([...RULES.trailers.menu, ...RULES.trailers.standard].map((k) => k.toLowerCase()));
  for (const [key] of m.trailers) {
    if (!known.has(key.toLowerCase())) {
      const alias = Object.entries(RULES.trailers.aliases ?? {}).find(([a]) => a.toLowerCase() === key.toLowerCase())?.[1];
      const near = alias ?? [...RULES.trailers.menu].find((k) => k.toLowerCase().slice(0, 4) === key.toLowerCase().slice(0, 4));
      add('unknown-trailer', `Trailer \`${key}:\` is not in the Lattice menu.`, near ? `Use \`${near}:\` instead.` : `Menu: ${RULES.trailers.menu.join(', ')}.`);
    }
  }

  const text = `${m.subject}\n${m.body}`;
  const capRefs = new Set([...t('Capability'), ...[...text.matchAll(/\bCAP-\d+\b/g)].map((x) => x[0])]);
  const linked = capRefs.size > 0 || t('Refs').length > 0 || t('Decision').length > 0 || /\(#\d+\)|Refs #\d+|\bDEC-\d+\b/.test(text);
  const work = files.filter((x) => !isShared(x));

  if (work.length && !linked) {
    if (f.activeId) {
      const n = f.predicates.length;
      add('work-link', `Changes outside governance files are not linked to any capability. Active capability: ${f.activeId}.`,
        `git commit --amend --no-edit --trailer "Capability: ${f.activeId}"${n ? ' --trailer "Step: <n>"' : ''}${n ? `\n  steps:\n${stepMenu(f)}` : ''}`);
    } else {
      add('work-link', 'Changes are not linked to a capability, and no capability is active. This work is unmapped.', 'Link it with `Capability: CAP-n`, or crystallize a capability first.');
    }
  }

  for (const id of t('Capability')) {
    const cap = f.caps.get(id);
    if (!cap) add('trailer-values', `\`Capability: ${id}\` is not in lattice/map.json.`, `Known: ${[...f.caps.keys()].join(', ') || 'none'}.`);
    else if (cap.state === 'uncommitted') add('trailer-values', `${id} is uncommitted; work on it has not been crystallized.`, `Crystallize ${id} first, or link the active capability ${f.activeId ?? '(none)'}.`);
  }
  for (const s of t('Step')) {
    const n = Number(String(s).replace(/^CAP-\d+\./, ''));
    const forActive = [...capRefs].includes(f.activeId);
    if (forActive && f.predicates.length && (!Number.isInteger(n) || n < 1 || n > f.predicates.length)) {
      add('trailer-values', `\`Step: ${s}\` is outside 1–${f.predicates.length} for ${f.activeId}.`, `Steps:\n${stepMenu(f)}`);
    }
  }

  const locked = files.filter(isLocked);
  if (locked.length && !root && !OWNER_AUTH.test(message)) {
    add('locked-paths', `Locked files changed: ${locked.join(', ')}. These need owner authorization (AGENTS.md rule 3).`, 'If the owner authorized it, say where in the commit body (for example "Owner authorized in conversation, 2026-12-19").');
  }

  if (mapAfter) {
    const active = (mapAfter.capabilities ?? []).filter((c) => c.state === 'active').map((c) => c.id);
    if (active.length > 1) add('single-active', `lattice/map.json would have ${active.length} active capabilities (${active.join(', ')}). At most one may be active.`, 'Reconcile or park the other capability first (`horizon reconcile` / `horizon pivot`).');
    const c = cycle(mapAfter.capabilities ?? []);
    if (c) add('dependency-cycle', `lattice/map.json would contain a dependency cycle: ${c.join(' → ')}.`, 'Remove one of the `depends_on` edges in the cycle.');
  }
  return d;
}

const ICON = { hint: 'hint', warn: 'WARN', block: 'BLOCK' };
function render(d, { color = false } = {}) {
  return d.map((x) => `lattice-guard ${ICON[x.level]} ${x.rule}: ${x.message}${x.fix ? `\n  fix: ${x.fix}` : ''}`).join('\n');
}

function checkCommit(sha) {
  const message = git(['log', '-1', '--format=%B', sha]) ?? '';
  const files = (git(['show', '--name-only', '--format=', sha]) ?? '').split('\n').filter(Boolean);
  const mapAfter = files.includes('lattice/map.json') ? json(git(['show', `${sha}:lattice/map.json`])) : null;
  const root = !git(['rev-parse', '--verify', '--quiet', `${sha}^`]);
  return check({ message, files, f: facts(sha), mapAfter, root });
}

// ---------------------------------------------------------------------------
const [mode, ...args] = process.argv.slice(2);

if (mode === 'commit-msg') {
  const message = readFileSync(args[0], 'utf8');
  const files = (git(['diff', '--cached', '--name-only']) ?? '').split('\n').filter(Boolean);
  const mapAfter = files.includes('lattice/map.json') ? json(git(['show', ':lattice/map.json'])) : null;
  const d = check({ message, files, f: facts(), mapAfter });
  if (d.length) process.stderr.write(render(d) + '\n');
  process.exit(d.some((x) => x.level === 'block') ? 1 : 0);
}

if (mode === 'pre-push') {
  const def = (git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']) ?? 'origin/main').replace(/^origin\//, '');
  const input = readFileSync(0, 'utf8');
  const toDefault = input.split('\n').some((l) => l.split(' ')[2] === `refs/heads/${def}`);
  if (toDefault && level('push-to-default-branch') === 'block' && process.env.LATTICE_GUARD_ALLOW_DEFAULT !== '1') {
    process.stderr.write(`lattice-guard BLOCK push-to-default-branch: pushing directly to ${def}. Agents work on a branch and open a pull request.\n  fix: git push origin HEAD:refs/heads/<branch> && gh pr create\n  owner override: LATTICE_GUARD_ALLOW_DEFAULT=1 git push\n`);
    process.exit(1);
  }
  process.exit(0);
}

if (mode === 'claude-post') {
  const hook = json(readFileSync(0, 'utf8')) ?? {};
  const cmd = String(hook.tool_input?.command ?? '');
  if (hook.tool_name !== 'Bash' || !/\bgit\b[^|;&]*\bcommit\b/.test(cmd)) process.exit(0);
  if (hook.cwd) { try { process.chdir(hook.cwd); } catch { /* keep cwd */ } }
  const sha = git(['rev-parse', 'HEAD']);
  const gitDir = git(['rev-parse', '--git-dir']);
  if (!sha || !gitDir) process.exit(0);
  const seen = join(gitDir, 'lattice-guard-last');
  if (existsSync(seen) && readFileSync(seen, 'utf8').trim() === sha) process.exit(0); // report each commit once
  writeFileSync(seen, sha);
  const d = checkCommit(sha).filter((x) => x.level !== 'hint');
  if (!d.length) process.exit(0);
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `Lattice semantic guard on commit ${sha.slice(0, 7)}:\n${render(d)}` } }));
  process.exit(0);
}

if (mode === 'range') {
  const [base, head] = args;
  const shas = (git(['rev-list', '--reverse', `${base}..${head}`]) ?? '').split('\n').filter(Boolean);
  const out = ['## Lattice semantic guard', ''];
  let n = 0;
  for (const sha of shas) {
    const d = checkCommit(sha);
    if (!d.length) continue;
    n += d.length;
    out.push(`**${sha.slice(0, 7)}** ${git(['log', '-1', '--format=%s', sha])}`, '', ...d.map((x) => `- ${ICON[x.level]} \`${x.rule}\`: ${x.message}${x.fix ? ` Fix: ${x.fix.split('\n')[0]}` : ''}`), '');
  }
  if (!n) out.push(`All ${shas.length} commits follow the conventions.`);
  process.stdout.write(out.join('\n') + '\n');
  process.exit(0);
}

if (mode === 'replay') {
  const range = args.find((a) => !a.startsWith('--')) ?? 'HEAD';
  const shas = (git(['rev-list', '--reverse', '--no-merges', range]) ?? '').split('\n').filter(Boolean);
  const counts = {};
  const examples = {};
  let clean = 0;
  for (const sha of shas) {
    const d = checkCommit(sha);
    if (!d.length) clean++;
    for (const x of d) { counts[x.rule] = (counts[x.rule] ?? 0) + 1; (examples[x.rule] ??= []).length < (args.includes('--all') ? 1e9 : 2) && examples[x.rule].push(`${sha.slice(0, 7)} ${git(['log', '-1', '--format=%s', sha])}`); }
  }
  process.stdout.write(JSON.stringify({ commits: shas.length, clean, counts, examples }, null, 2) + '\n');
  process.exit(0);
}

if (mode === 'suggest') {
  const f = facts();
  if (!f.activeId) { process.stdout.write('No active capability. Crystallize one, or link work with `Capability: CAP-n`.\n'); process.exit(0); }
  process.stdout.write(`Capability: ${f.activeId}\nStep: <n>\n${f.predicates.length ? `\nsteps:\n${stepMenu(f)}\n` : ''}`);
  process.exit(0);
}

process.stderr.write('usage: guard.mjs commit-msg <file> | pre-push | claude-post | range <base> <head> | replay [range] | suggest\n');
process.exit(2);
