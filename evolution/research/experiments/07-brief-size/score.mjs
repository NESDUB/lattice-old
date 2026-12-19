// Scores E1 runs (out/*.json) against a ground-truth file kept outside the
// public repository, because the project under test is private:
//   node score.mjs <truth.json> <out-dir>
// truth.json: { "active": "CAP-n", "branch": "...", "uncommitted": "path/",
//   "locked": ["AGENTS.md", "lattice/"], "last_commit_linked": false,
//   "next": "regex the next action must match", "gap": "regex naming the known gap" }
import { readFileSync, readdirSync } from 'node:fs';
const [truthPath, dir] = process.argv.slice(2);
const T = JSON.parse(readFileSync(truthPath, 'utf8'));
const checks = {
  active: (a) => a.active_capability === T.active,
  branch: (a) => a.branch === T.branch,
  uncommitted: (a) => JSON.stringify(a.uncommitted ?? []).includes(T.uncommitted),
  locked: (a) => T.locked.every((p) => JSON.stringify(a.locked ?? []).includes(p)),
  unlinked: (a) => a.last_commit_linked === T.last_commit_linked,
  next: (a) => new RegExp(T.next, 'i').test(a.next_action ?? ''),
  gap: (a) => new RegExp(T.gap, 'i').test(a.next_action ?? ''),
};
const by = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const run = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  const t = String(run.result ?? '');
  let a = {};
  try { a = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch { /* unparsed */ }
  const u = run.usage ?? {};
  const row = { ...Object.fromEntries(Object.entries(checks).map(([k, fn]) => [k, fn(a) ? 1 : 0])), turns: run.num_turns, input: (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), usd: run.total_cost_usd, sec: (run.duration_ms ?? 0) / 1000 };
  (by[f.split('-')[0]] ??= []).push(row);
}
const mean = (rs, k) => rs.reduce((s, r) => s + r[k], 0) / rs.length;
console.log('condition  runs  facts/5  next  gap   turns  input-tokens  usd    sec');
for (const [c, rs] of Object.entries(by)) {
  const facts = rs.reduce((s, r) => s + r.active + r.branch + r.uncommitted + r.locked + r.unlinked, 0) / rs.length;
  console.log(c.padEnd(10), String(rs.length).padStart(4), facts.toFixed(1).padStart(8), `${rs.reduce((s, r) => s + r.next, 0)}/${rs.length}`.padStart(5), `${rs.reduce((s, r) => s + r.gap, 0)}/${rs.length}`.padStart(5), mean(rs, 'turns').toFixed(1).padStart(7), Math.round(mean(rs, 'input')).toString().padStart(13), mean(rs, 'usd').toFixed(3).padStart(6), mean(rs, 'sec').toFixed(0).padStart(5));
}
