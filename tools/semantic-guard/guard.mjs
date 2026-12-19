#!/usr/bin/env node
// Lattice semantic guard: deterministic course correction for the semantic
// layer (evolution chapters 11 and 12). One rules file feeds every mode:
//
//   guard.mjs commit-msg <file>     git commit-msg hook (blocks only on governance)
//   guard.mjs pre-push              git pre-push hook (reads refs on stdin)
//   guard.mjs claude-post           Claude Code PostToolUse hook: feedback after a commit
//   guard.mjs claude-pre            Claude Code PreToolUse hook: ask or deny before an action
//   guard.mjs claude-session        Claude Code SessionStart hook: the compact brief
//   guard.mjs claude-interrupt      Claude Code Interrupt hook: local parked-work snapshot
//   guard.mjs claude-stop           Claude Code Stop hook: uncommitted work at the end of a turn
//   guard.mjs range <base> <head>   Markdown report for a pull request (never fails)
//   guard.mjs replay [range]        Statistics over existing history, facts as of each commit
//   guard.mjs suggest               The trailer block for the active capability
//
// Every diagnostic carries a level (hint, warn, block) and, where one is
// known, the exact command that fixes it. No model, no network.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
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
  const gitHook = git(['rev-parse', '--git-path', 'hooks/commit-msg']);
  if (gitHook && existsSync(gitHook) && readFileSync(gitHook, 'utf8').includes('lattice-semantic-guard')) process.exit(0); // the git hook already printed it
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

// --- Claude Code lifecycle adapters ----------------------------------------
// Each reads the hook JSON on stdin, works from the repository root, stays
// local (no network) and fails open: any error exits 0 with no output.
function dirtyFiles() {
  try {
    return execFileSync('git', ['status', '--porcelain=v1', '-z'], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] })
      .split('\0').filter(Boolean).filter((e) => /^[ MADRCU?!]{2} /.test(e)).map((e) => e.slice(3));
  } catch { return []; }
}

function hookInput() {
  const hook = json(readFileSync(0, 'utf8')) ?? {};
  if (hook.cwd) { try { process.chdir(hook.cwd); } catch { /* keep cwd */ } }
  const top = git(['rev-parse', '--show-toplevel']);
  if (top) process.chdir(top);
  return { hook, top };
}
const say = (obj) => { process.stdout.write(JSON.stringify(obj)); process.exit(0); };
const preLevel = (k) => RULES.pre_tool?.[k] ?? 'ask';
const defaultBranch = () => (git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']) ?? 'origin/main').replace(/^origin\//, '');

// What a Bash command would do, as far as a cheap reading can tell.
function shellIntent(cmd) {
  const def = defaultBranch();
  const branch = git(['branch', '--show-current']);
  const out = [];
  for (const part of cmd.split(/&&|\|\||;|\n/)) {
    const c = part.trim();
    if (/^git\s+push\b/.test(c)) {
      const words = c.split(/\s+/).slice(2).filter((w) => !w.startsWith('-'));
      const refs = words.slice(1);
      const hitsDefault = refs.some((r) => r.replace(/^\+/, '').split(':').pop().replace(/^refs\/heads\//, '') === def)
        || (refs.length === 0 && branch === def);
      if (hitsDefault && process.env.LATTICE_GUARD_ALLOW_DEFAULT !== '1') out.push({ key: 'push-to-default-branch', message: `This pushes to ${def}. Agents work on a branch and open a pull request.`, fix: 'git push -u origin HEAD:refs/heads/<branch> && gh pr create' });
    }
    if (/^gh\s+pr\s+merge\b/.test(c)) out.push({ key: 'merge-pull-request', message: 'Merging a pull request is the owner\'s call.', fix: 'Leave the pull request open and ask the owner to merge it.' });
    if (/^gh\s+(issue\s+(close|delete|transfer)|project\s+item-(edit|delete|archive)|repo\s+(delete|edit))\b/.test(c)) out.push({ key: 'github-write', message: 'This changes GitHub state outside your branch and pull request.', fix: 'Describe the change in the pull request or ask the owner.' });
    const targets = [
      ...[...c.matchAll(/>>?\s*([^\s|;&>]+)/g)].map((m) => m[1]),
      ...(/^(tee|sed\s+-i|rm|mv|cp|truncate|perl\s+-[a-z]*i)\b/.test(c) ? c.split(/\s+/).slice(1).filter((w) => !w.startsWith('-') && !/^['"]/.test(w)) : []),
    ].map((t) => t.replace(/^['"]|['"]$/g, '').replace(/^\.\//, ''));
    const locked = targets.filter(isLocked);
    if (locked.length) out.push({ key: 'locked-paths', message: `This shell command writes locked files: ${locked.join(', ')}. They need owner authorization (AGENTS.md rule 3).`, fix: 'Ask the owner first, or work outside the locked paths.' });
  }
  return out;
}

if (mode === 'claude-pre') {
  try {
    const { hook, top } = hookInput();
    if (!top) process.exit(0);
    const input = hook.tool_input ?? {};
    let found = [];
    if (hook.tool_name === 'Bash') found = shellIntent(String(input.command ?? ''));
    else {
      const path = String(input.file_path ?? input.notebook_path ?? '');
      let abs = path;
      try { abs = realpathSync(resolve(path)); } catch { try { abs = join(realpathSync(dirname(resolve(path))), basename(path)); } catch { /* new path */ } }
      const rel = abs.startsWith(top + '/') ? abs.slice(top.length + 1) : path.startsWith(top + '/') ? path.slice(top.length + 1) : '';
      if (rel && isLocked(rel)) found.push({ key: 'locked-paths', message: `${rel} is a locked file. Changes need owner authorization (AGENTS.md rule 3).`, fix: 'The owner approves this prompt to authorize it, or you work outside the locked paths.' });
    }
    if (!found.length) process.exit(0);
    const decision = found.some((x) => preLevel(x.key) === 'deny') ? 'deny' : 'ask';
    const reason = found.map((x) => `Lattice guard: ${x.message} Fix: ${x.fix}`).join('\n');
    // In bypass mode there is no prompt to approve, so an "ask" would become a
    // block the owner cannot lift. Let it through with the rule in front of the
    // agent: authorization in the conversation counts (AGENTS.md rule 3).
    if (decision === 'ask' && hook.permission_mode === 'bypassPermissions') {
      say({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: `${reason}\nPermission prompts are bypassed in this session, so the action was not stopped. Proceed only if the owner authorized it in this conversation; otherwise undo it.` } });
    }
    say({ systemMessage: reason, hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } });
  } catch { process.exit(0); }
}

function parkedLog() {
  const dir = git(['rev-parse', '--git-path', 'lattice']);
  return dir ? join(dir, 'parked.jsonl') : null;
}

if (mode === 'claude-interrupt') {
  try {
    const { hook, top } = hookInput();
    const log = top && parkedLog();
    if (!log) process.exit(0);
    const f = facts();
    const dirty = dirtyFiles();
    const entry = { at: new Date().toISOString(), event: hook.hook_event_name ?? 'Interrupt', session: hook.session_id ?? null, branch: git(['branch', '--show-current']), head: git(['rev-parse', 'HEAD']), capability: f.activeId, dirty, state: hook.hook_event_name === 'Interrupt' ? 'interrupted' : 'stopped' };
    mkdirSync(dirname(log), { recursive: true });
    appendFileSync(log, JSON.stringify(entry) + '\n');
  } catch { /* fail open */ }
  process.exit(0);
}

// Which of the active capability's steps have commits, read from git with
// no model: a "Step: n" trailer or "<CAP> step n" / "predicate n" in a commit
// that names the capability, since the frontier was grounded. Evidence only;
// settlement stays the owner's.
const STOP = new Set(['where', 'their', 'there', 'which', 'every', 'other', 'tracks', 'track', 'clips', 'clip', 'older', 'places', 'headless', 'within', 'before', 'after', 'along', 'beside', 'returns', 'through', 'keeping', 'content', 'commands', 'shortcuts', 'arrangement', 'several', 'selected', 'start', 'saving', 'sessions', 'render', 'sound', 'their', 'while', 'about', 'should', 'would', 'could', 'being', 'point', 'halves', 'undone', 'frees', 'drops', 'kept', 'quick', 'looping', 'placed', 'click', 'ruler', 'plays', 'snapped', 'dragging', 'moved', 'models', 'model', 'lanes', 'menu']);

function stepProgress(f) {
  const frontier = json(existsSync('lattice/frontier.json') ? readFileSync('lattice/frontier.json', 'utf8') : null) ?? {};
  const base = frontier.grounded_in_commit && git(['merge-base', '--is-ancestor', frontier.grounded_in_commit, 'HEAD']) !== null ? frontier.grounded_in_commit : null;
  const range = base ? `${base}..HEAD` : 'HEAD';
  const log = git(['log', '--no-merges', '-n', '200', '--format=%h%x1f%B%x1e', range]) ?? '';
  const counts = new Map();
  const texts = new Map();
  const unlinked = [];
  for (const rec of log.split('\x1e').map((r) => r.trim()).filter(Boolean)) {
    const [sha, msg = ''] = rec.split('\x1f');
    const m = parse(msg);
    const names = msg.includes(f.activeId) || m.trailers.some(([k, v]) => k.toLowerCase() === 'capability' && v === f.activeId);
    if (!names) {
      if (!/\bCAP-\d+\b|\bDEC-\d+\b|^(docs|chore)(\(|:)/.test(msg)) unlinked.push(`${sha} ${m.subject.slice(0, 60)}`);
      continue;
    }
    const steps = new Set([
      ...m.trailers.filter(([k]) => k.toLowerCase() === 'step').map(([, v]) => Number(String(v).replace(/^CAP-\d+\./, ''))),
      ...[...msg.matchAll(new RegExp(`${f.activeId}[^\\n]*?\\b(?:step|predicate|goal)s? (\\d+)`, 'gi'))].map((x) => Number(x[1])),
    ]);
    for (const n of steps) if (n >= 1 && n <= f.predicates.length) { counts.set(n, (counts.get(n) ?? 0) + 1); texts.set(n, `${texts.get(n) ?? ''}\n${msg}`); }
  }
  const lines = f.predicates.map((p, i) => {
    const c = counts.get(i + 1) ?? 0;
    return `    ${i + 1} ${c ? `[${c} commit${c > 1 ? 's' : ''}]` : '[no commits]'} ${p.replace(/\s+/g, ' ').slice(0, 64)}${p.length > 64 ? '…' : ''}`;
  });
  const done = f.predicates.filter((_, i) => counts.get(i + 1)).length;
  lines.unshift(`Steps with commit evidence: ${done} of ${f.predicates.length}${base ? ` since ${base.slice(0, 7)}` : ''}. Commits are evidence, not completion.`);
  // Distinctive terms of a step's predicate that none of its commits mention:
  // a cheap pointer to parts that may not be built (E1 found one this way).
  const gaps = [];
  f.predicates.forEach((p, i) => {
    const text = (texts.get(i + 1) ?? '').toLowerCase();
    if (!text) return;
    const mentioned = (w) => {
      const parts = w.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[\s-]+/).map((x) => x.replace(/(ing|ed|es|s)$/, '')).filter((x) => x.length >= 3);
      return parts.every((x) => text.includes(x));
    };
    const terms = [...new Set(p.match(/[A-Za-z][A-Za-z+-]{4,}/g) ?? [])].filter((w) => !STOP.has(w.toLowerCase()) && !mentioned(w));
    if (terms.length) gaps.push(`step ${i + 1}: ${terms.slice(0, 4).join(', ')}`);
  });
  if (gaps.length) lines.push(`Predicate terms no commit for that step mentions (check before calling it done): ${gaps.join('; ')}.`);
  if (done === f.predicates.length && !gaps.length) lines.push('Every step has commits that cover its predicate terms: next is reconciliation, where the owner accepts or rejects the evidence.');
  if (unlinked.length) lines.push(`Recent commits linked to no capability: ${unlinked.slice(0, 3).join('; ')}.`);
  return lines;
}

if (mode === 'claude-session') {
  try {
    const { hook, top } = hookInput();
    if (!top || !existsSync('lattice/map.json')) process.exit(0);
    const f = facts();
    const cap = f.activeId ? f.caps.get(f.activeId) : null;
    const branch = git(['branch', '--show-current']);
    const dirty = dirtyFiles().length;
    const lines = [`Lattice brief (${hook.source ?? 'start'}): branch ${branch || '(detached)'} at ${git(['rev-parse', '--short', 'HEAD'])}${dirty ? `, ${dirty} uncommitted file${dirty > 1 ? 's' : ''}` : ''}.`];
    if (cap) {
      const title = cap.title ?? cap.name ?? cap.outcome ?? '';
      lines.push(`Active: ${f.activeId}${title ? ` ${String(title).replace(/\.+$/, "").slice(0, 80)}` : ''}. Link commits with "Capability: ${f.activeId}" and "Step: <n>".`);
      if (f.predicates.length) {
        if (process.env.LATTICE_BRIEF === 'short') lines.push(stepMenu(f));
        else lines.push(...stepProgress(f));
      }
    } else lines.push('No active capability.');
    const log = parkedLog();
    if (log && existsSync(log)) {
      const last = readFileSync(log, 'utf8').trim().split('\n').slice(-1).map(json)[0];
      if (last) lines.push(`Last session ${last.state} ${last.at.slice(0, 16)}: ${last.branch} at ${String(last.head).slice(0, 7)}, ${last.capability ?? 'no capability'}, ${last.dirty.length} uncommitted file(s).`);
    }
    if (existsSync('lattice/handoff.json')) lines.push('A handoff baton exists: run `bun run scripts/lattice.ts handoff check` first.');
    lines.push('Locked without owner authorization: ' + RULES.locked_paths.join(' ') + '.');
    say({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } });
  } catch { process.exit(0); }
}

if (mode === 'claude-stop') {
  try {
    const { hook, top } = hookInput();
    if (!top || hook.stop_hook_active || (hook.background_tasks ?? []).length) process.exit(0);
    const dirty = dirtyFiles().filter((x) => !isShared(x));
    if (!dirty.length) process.exit(0);
    const note = `Lattice guard: ${dirty.length} changed work file(s) are not committed (${dirty.slice(0, 4).join(', ')}${dirty.length > 4 ? ', …' : ''}). Commit them with "Capability:" and "Step:" trailers, or say why they stay uncommitted.`;
    if (level('uncommitted-at-stop') === 'block') say({ decision: 'block', reason: note });
    say({ systemMessage: note });
  } catch { process.exit(0); }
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

process.stderr.write('usage: guard.mjs commit-msg <file> | pre-push | claude-post | claude-pre | claude-session | claude-interrupt | claude-stop | range <base> <head> | replay [range] | suggest\n');
process.exit(2);
