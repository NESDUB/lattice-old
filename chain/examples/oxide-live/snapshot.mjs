// Read a Lattice project's governance files (read-only) into one snapshot
// for the live canvas. Usage: bun snapshot.mjs <path-to-project>/lattice
// Writes snapshot.json beside this script. The output is generated and
// gitignored: it may contain a private project's plans.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: snapshot.mjs <project>/lattice');
  process.exit(2);
}
const root = resolve(dir);
const read = (name) => JSON.parse(readFileSync(join(root, name), 'utf8'));
const axioms = read('axioms.json');
const map = read('map.json');
const frontier = read('frontier.json');
let decisions = [];
try { decisions = read('decisions.json').decisions ?? []; } catch { /* optional */ }

// Local-only observations (.lattice/drift.jsonl beside lattice/). Hints, not facts.
let observations = [];
try {
  observations = readFileSync(join(root, '..', '.lattice', 'drift.jsonl'), 'utf8')
    .split('\n').filter(Boolean).map((l) => JSON.parse(l))
    .map((o) => ({ type: o.type, summary: o.summary, timestamp: o.timestamp ?? null, files: o.files ?? [] }));
} catch { /* none recorded */ }

let commit = null;
try {
  commit = execFileSync('git', ['-C', root, 'log', '-1', '--format=%h %cI', '--', '.'], { encoding: 'utf8' }).trim() || null;
} catch { /* not a git checkout */ }

const STATES = new Set(['uncommitted', 'active', 'settled']);
const capabilities = map.capabilities.map((c) => {
  if (!STATES.has(c.state)) throw new Error(`${c.id}: unknown state ${c.state}`);
  return { id: c.id, pillar: c.pillar, outcome: c.outcome, state: c.state, dependsOn: c.depends_on ?? [] };
});
const snapshot = {
  schema: 'lattice-chain-snapshot@0',
  project: axioms.project,
  concept: axioms.concept,
  source: { commit, readAt: new Date().toISOString() },
  pillars: (axioms.pillars ?? []).map((p) => ({ id: p.id, name: p.name })),
  capabilities,
  frontier: frontier.capability_id ? {
    capability: frontier.capability_id,
    groundedInCommit: frontier.grounded_in_commit ?? null,
    donePredicates: frontier.done_predicates ?? [],
    loadBearing: frontier.seams?.load_bearing ?? [],
    provisional: frontier.seams?.provisional ?? [],
    openRealizations: (frontier.open_realizations ?? []).length,
  } : null,
  activeDecisions: decisions.filter((d) => d.status === 'active').length,
  observations,
};
const out = join(dirname(fileURLToPath(import.meta.url)), 'snapshot.json');
// Keep the previous read so the page can answer "What changed while I was away?"
if (existsSync(out)) {
  const prev = JSON.parse(readFileSync(out, 'utf8'));
  const same = (a, b) => JSON.stringify({ ...a, source: null }) === JSON.stringify({ ...b, source: null });
  if (!same(prev, snapshot)) copyFileSync(out, join(dirname(out), 'snapshot.prev.json'));
}
writeFileSync(out, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`snapshot: ${snapshot.project}, ${capabilities.length} capabilities, ` +
  `${snapshot.frontier?.donePredicates.length ?? 0} frontier predicates, ${snapshot.activeDecisions} active decisions`);
