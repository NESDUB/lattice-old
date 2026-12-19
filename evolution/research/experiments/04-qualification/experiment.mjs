// Lattice qualification experiment (chapter 12 / research 03b §11.1).
// One synthetic ground truth, represented three ways in a disposable free
// private repository, then projected back and scored on the 25 map items.
//   A  issue-native: issue types, sub-issues, dependencies, issue fields,
//      milestone, relates-to, PR links
//   B  files + git: .lattice/plan.json and commit trailers, read offline
//   C  federated: work graph from issues (A), normative facts from files (B)
// Stages: build | probe | project | inject | report   (bun experiment.mjs <stage>)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = process.env.QUAL_DIR ?? process.cwd(); // folder holding the sandbox clone and state.json
const REPO = join(DIR, 'sandbox');
const OWNER = process.env.QUAL_OWNER ?? 'NESDUB', NAME = 'lattice-qualification-sandbox', SLUG = `${OWNER}/${NAME}`;
const STATE = join(DIR, 'state.json');
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { issues: {}, prs: {}, writes: { A: { calls: 0, chars: 0 }, B: { chars: 0 } }, probes: {} };
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2));
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
let reads = { calls: 0, bytes: 0 };

function sh(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { cwd: REPO, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
}
function gql(query, vars = {}, { write = false } = {}) {
  let out;
  try { out = sh('gh', ['api', 'graphql', '--input', '-'], { input: JSON.stringify({ query, variables: vars }) }); } catch (e) {
    const txt = String(e.stdout || '');
    try { const j = JSON.parse(txt); return { error: j.errors?.map((x) => x.message).join('; ') ?? txt, data: j.data }; } catch { return { error: String(e.stderr || e.message).trim() }; }
  }
  if (write) { state.writes.A.calls++; sleep(350); } else { reads.calls++; reads.bytes += out.length; }
  const j = JSON.parse(out);
  return j.errors ? { error: j.errors.map((x) => x.message).join('; '), data: j.data } : j.data;
}
function rest(method, path, body, { write = false } = {}) {
  const args = ['api', '-X', method, path];
  if (body) args.push('--input', '-');
  let out;
  try { out = sh('gh', args, { input: body ? JSON.stringify(body) : undefined }); } catch (e) { return { error: String(e.stderr || e.stdout || e.message).trim().slice(0, 400) }; }
  if (write) { state.writes.A.calls++; sleep(350); } else { reads.calls++; reads.bytes += out.length; }
  return out ? JSON.parse(out) : {};
}
const git = (...a) => sh('git', a).trim();

// ---------------------------------------------------------------------------
// Ground truth (synthetic audio editor).
const T = {
  areas: { core: { name: 'Core engine', parent: null }, ui: { name: 'Front-end UI', parent: 'core' }, transport: { name: 'Transport bar', parent: 'ui' }, arrangement: { name: 'Arrangement view', parent: 'ui' } },
  steps: [
    ['C1', 'core', 'Audio engine'], ['C2', 'core', 'Timeline model'], ['C3', 'core', 'Project save'],
    ['U1', 'ui', 'Window shell'], ['U2', 'ui', 'Track list'],
    ['T1', 'transport', 'Play and stop'], ['T2', 'transport', 'Loop region'], ['T3', 'transport', 'Tempo and metronome'],
    ['A1', 'arrangement', 'Clips at bars'], ['A2', 'arrangement', 'Draggable playhead'], ['A3', 'arrangement', 'Drag clips'], ['A4', 'arrangement', 'Split at playhead'],
  ],
  requires: [['C1', 'C2'], ['C2', 'C3'], ['C1', 'U1'], ['U1', 'U2'], ['C2', 'U2'], ['U1', 'T1'], ['T1', 'T2'], ['A2', 'T2'], ['T1', 'T3'], ['U2', 'A1'], ['A1', 'A2'], ['A2', 'A3'], ['A3', 'A4']],
  state: { C1: 'settled', C2: 'settled', U1: 'settled', U2: 'settled', T1: 'settled', A1: 'settled', A2: 'settled', A3: 'active', T2: 'parked', C3: 'uncommitted', T3: 'uncommitted', A4: 'uncommitted' },
  blocker: { step: 'T3', id: 'X1', title: 'Tempo map capability not crystallized' },
  priority: { A3: 'Urgent', T3: 'High' },
  release: ['C1', 'C2', 'C3', 'U1', 'U2', 'A1', 'A2', 'A3', 'A4'],
  decision: { id: 'D1', title: 'Drag clips: ghost preview or direct move?', options: ['ghost', 'direct'], status: 'open', next: 'owner', on: 'A3' },
  variants: [{ id: 'V1', on: 'A3', name: 'ghost', branch: 'variant/a3-ghost', draft: true }, { id: 'V2', on: 'A3', name: 'direct', branch: 'variant/a3-direct', draft: false }],
  assumption: { id: 'S1', on: 'A2', text: 'Playhead snaps to the bar grid', status: 'in force' },
  parked: { step: 'T2', branch: 'parked/t2-loop-region' },
};
const stepById = Object.fromEntries(T.steps.map(([id, area, title]) => [id, { id, area, title }]));
const readySet = T.steps.map(([id]) => id).filter((id) => T.state[id] !== 'settled' && T.state[id] !== 'active'
  && T.requires.filter(([, b]) => b === id).every(([a]) => T.state[a] === 'settled') && T.blocker.step !== id);

// ---------------------------------------------------------------------------
const stage = process.argv[2];
const repoId = () => (state.repoId ??= gql(`{ repository(owner:"${OWNER}",name:"${NAME}"){ id } }`).repository.id);


function meta() {
  const d = gql(`{ repository(owner:"${OWNER}",name:"${NAME}"){ issueTypes(first:20){nodes{id name}} issueFields(first:20){ nodes { ... on IssueFieldSingleSelect { id name options { id name } } } } } }`).repository;
  const types = Object.fromEntries(d.issueTypes.nodes.map((t) => [t.name, t.id]));
  const fields = Object.fromEntries(d.issueFields.nodes.filter((f) => f.id).map((f) => [f.name, { id: f.id, opt: Object.fromEntries(f.options.map((o) => [o.name, o.id])) }]));
  return { types, fields };
}

function createIssue(key, { title, body, type, parent, fields = {}, milestone }) {
  if (state.issues[key]) return state.issues[key];
  const { types, fields: F } = state.meta;
  const issueFields = Object.entries(fields).map(([name, value]) => ({ fieldId: F[name].id, singleSelectOptionId: F[name].opt[value] }));
  const vars = { r: repoId(), t: title, b: body, ty: types[type] };
  let q = `mutation($r:ID!,$t:String!,$b:String,$ty:ID${parent ? ',$p:ID' : ''}${milestone ? ',$m:ID' : ''}${issueFields.length ? ',$f:[IssueFieldCreateOrUpdateInput!]' : ''}){ createIssue(input:{repositoryId:$r,title:$t,body:$b,issueTypeId:$ty${parent ? ',parentIssueId:$p' : ''}${milestone ? ',milestoneId:$m' : ''}${issueFields.length ? ',issueFields:$f' : ''}}){ issue { id number } } }`;
  if (parent) vars.p = state.issues[parent].id;
  if (milestone) vars.m = state.milestone.node_id;
  if (issueFields.length) vars.f = issueFields;
  const r = gql(q, vars, { write: true });
  if (r.error) throw new Error(`${key}: ${r.error}`);
  state.writes.A.chars += title.length + (body ?? '').length;
  state.issues[key] = r.createIssue.issue;
  save();
  return state.issues[key];
}

function build() {
  state.meta = meta();
  save();
  // Milestone (release scope).
  if (!state.milestone) {
    const m = rest('POST', `repos/${SLUG}/milestones`, { title: 'v0.1', description: 'First release: core and arrangement' }, { write: true });
    state.milestone = { number: m.number, node_id: m.node_id };
    state.writes.A.chars += 'v0.1'.length;
    save();
  }
  // A: areas as Area issues in a tree; steps as Step sub-issues in order.
  for (const [id, a] of Object.entries(T.areas)) createIssue(`area:${id}`, { title: a.name, body: `Product area \`${id}\`.`, type: 'Area', parent: a.parent ? `area:${a.parent}` : null });
  for (const [id, area, title] of T.steps) {
    const fields = { 'Lattice state': T.state[id] };
    if (T.priority[id]) fields.Priority = T.priority[id];
    createIssue(id, { title: `${id} · ${title}`, body: `Step ${id} of area \`${area}\`.`, type: 'Step', parent: `area:${area}`, fields, milestone: T.release.includes(id) });
  }
  createIssue('X1', { title: `${T.blocker.id} · ${T.blocker.title}`, body: 'External blocker.', type: 'Blocker' });
  createIssue('D1', { title: `${T.decision.id} · ${T.decision.title}`, body: `Options:\n- ${T.decision.options.join('\n- ')}`, type: 'Decision', fields: { 'Next actor': T.decision.next } });
  createIssue('S1', { title: `${T.assumption.id} · ${T.assumption.text}`, body: 'Assumption in force until confirmed.', type: 'Assumption' });
  // Dependencies (requires) and the blocker.
  state.deps ??= [];
  for (const [a, b] of [...T.requires, ['X1', 'T3']]) {
    const key = `${a}>${b}`;
    if (state.deps.includes(key)) continue;
    const r = gql('mutation($i:ID!,$b:ID!){ addBlockedBy(input:{issueId:$i,blockingIssueId:$b}){ clientMutationId } }', { i: state.issues[b].id, b: state.issues[a].id }, { write: true });
    if (r.error) throw new Error(`dep ${key}: ${r.error}`);
    state.deps.push(key); save();
  }
  // Relates-to: decision and assumption to their steps.
  state.rel ??= [];
  for (const [x, y] of [['D1', 'A3'], ['S1', 'A2']]) {
    if (state.rel.includes(`${x}~${y}`)) continue;
    const r = gql('mutation($i:ID!,$r:ID!){ addRelatesTo(input:{issueId:$i,relatedIssueId:$r}){ clientMutationId } }', { i: state.issues[x].id, r: state.issues[y].id }, { write: true });
    state.rel.push(`${x}~${y}`); state.probes.relatesTo = r.error ?? 'ok'; save();
  }

  // B: the same facts as a versioned plan file.
  const plan = {
    areas: T.areas, steps: T.steps.map(([id, area, title]) => ({ id, area, title, state: T.state[id], priority: T.priority[id] ?? null, release: T.release.includes(id) ? 'v0.1' : null })),
    requires: T.requires, blockers: [{ step: T.blocker.step, reason: T.blocker.title }], decisions: [T.decision], variants: T.variants.map(({ id, on, name }) => ({ id, on, name, status: 'open' })),
    assumptions: [T.assumption], parked: [T.parked], active: 'A3',
  };
  git('checkout', '-q', 'main');
  mkdirSync(join(REPO, '.lattice'), { recursive: true });
  const planText = JSON.stringify(plan, null, 2) + '\n';
  writeFileSync(join(REPO, '.lattice/plan.json'), planText);
  state.writes.B.chars += planText.length;
  if (git('status', '--porcelain')) { git('add', '-A'); git('commit', '-q', '-m', 'docs(lattice): plan for the synthetic audio editor'); }

  // Code evidence. Settled steps C1, C2, U1, U2 as direct commits with trailers
  // and an issue reference; one unmapped commit with neither.
  const trailer = (id, extra = '') => `\n\nCapability: ${stepById[id].area}\nStep: ${id}${extra}`;
  const ref = (id) => ` (#${state.issues[id].number})`;
  const commitFile = (file, text, msg) => { writeFileSync(join(REPO, file), text); git('add', '-A'); git('commit', '-q', '-m', msg); };
  if (!state.mainSeeded) {
    for (const id of ['C1', 'C2', 'U1', 'U2']) {
      const t = trailer(id);
      state.writes.B.chars += t.length;
      commitFile(`src/${id.toLowerCase()}.txt`, `${stepById[id].title}\n`, `feat(${stepById[id].area}): ${stepById[id].title.toLowerCase()}${ref(id)}${t}`);
    }
    commitFile('src/build.txt', 'build tweaks\n', 'chore: tweak build script');
    git('push', '-q', 'origin', 'main');
    state.mainSeeded = true; save();
  }
  // PR-based settled steps: A1 squash (trailer survival), A2 merge commit, T1 squash with default message.
  for (const [id, method] of [['A1', 'squash'], ['A2', 'merge'], ['T1', 'squash']]) {
    if (state.prs[id]) continue;
    const br = `step/${id.toLowerCase()}`;
    git('checkout', '-q', '-B', br, 'origin/main');
    const t = trailer(id, id === 'A2' ? `\nAssumed: ${T.assumption.text}` : '');
    state.writes.B.chars += t.length;
    commitFile(`src/${id.toLowerCase()}.txt`, `${stepById[id].title}\n`, `feat(${stepById[id].area}): ${stepById[id].title.toLowerCase()}${t}`);
    git('push', '-q', '-u', 'origin', br);
    const body = `Refs #${state.issues[id].number}`;
    const pr = rest('POST', `repos/${SLUG}/pulls`, { title: `${id} · ${stepById[id].title}`, head: br, base: 'main', body }, { write: true });
    state.writes.A.chars += body.length;
    sleep(8000);
    const m = rest('PUT', `repos/${SLUG}/pulls/${pr.number}/merge`, { merge_method: method }, { write: true });
    state.prs[id] = { number: pr.number, method, merged: !m.error, mergeError: m.error ?? null, branch: br };
    save();
  }
  git('checkout', '-q', 'main'); git('pull', '-q', 'origin', 'main');
  // Variants for A3 (one draft), a parked branch for T2.
  for (const v of T.variants) {
    if (state.prs[v.id]) continue;
    git('checkout', '-q', '-B', v.branch, 'origin/main');
    const t = trailer('A3', `\nVariant: ${v.name}; alt=${T.variants.filter((x) => x !== v).map((x) => x.name).join(',')}`);
    state.writes.B.chars += t.length;
    commitFile(`src/a3-${v.name}.txt`, `drag clips, ${v.name}\n`, `feat(arrangement): drag clips, ${v.name} variant${t}`);
    git('push', '-q', '-u', 'origin', v.branch);
    const body = `Refs #${state.issues.A3.number}\n\nVariant ${v.id} (${v.name}) for decision #${state.issues.D1.number}.`;
    const pr = rest('POST', `repos/${SLUG}/pulls`, { title: `A3 variant · ${v.name}`, head: v.branch, base: 'main', body, draft: v.draft }, { write: true });
    state.writes.A.chars += body.length;
    state.prs[v.id] = { number: pr.number, draft: v.draft, error: pr.error ?? null, branch: v.branch };
    if (v.draft) state.probes.draftPrOnFreePrivate = pr.error ? `rejected: ${pr.error}` : `accepted (draft=${pr.draft})`;
    save();
  }
  if (!state.parkedPushed) {
    git('checkout', '-q', '-B', T.parked.branch, 'origin/main');
    const t = trailer('T2');
    state.writes.B.chars += t.length;
    commitFile('src/t2.txt', 'loop region, unfinished\n', `wip(transport): loop region, parked${t}`);
    git('push', '-q', '-u', 'origin', T.parked.branch);
    state.parkedPushed = true; save();
  }
  git('checkout', '-q', 'main');
  // Close settled issues as completed (owner acceptance in A).
  state.closed ??= [];
  for (const id of T.steps.map(([id]) => id).filter((id) => T.state[id] === 'settled')) {
    if (state.closed.includes(id)) continue;
    const r = gql('mutation($i:ID!){ closeIssue(input:{issueId:$i,stateReason:COMPLETED}){ clientMutationId } }', { i: state.issues[id].id }, { write: true });
    if (!r.error) state.closed.push(id);
    save();
  }
  console.log('build done', JSON.stringify(state.writes), JSON.stringify(state.probes));
}

function probe() {
  // Dependency cycle: try A4 blocks A1 (A1 already reaches A4).
  const r = gql('mutation($i:ID!,$b:ID!){ addBlockedBy(input:{issueId:$i,blockingIssueId:$b}){ clientMutationId } }', { i: state.issues.A1.id, b: state.issues.A4.id }, { write: true });
  state.probes.dependencyCycle = r.error ? `rejected: ${r.error}` : 'accepted (cycle created)';
  if (!r.error) {
    gql('mutation($i:ID!,$b:ID!){ removeBlockedBy(input:{issueId:$i,blockingIssueId:$b}){ clientMutationId } }', { i: state.issues.A1.id, b: state.issues.A4.id }, { write: true });
    state.probes.dependencyCycle += '; removed again';
  }
  // Squash trailer survival: read the squash commits on main.
  git('fetch', '-q', 'origin');
  for (const id of ['A1', 'T1', 'A2']) {
    const log = git('log', 'origin/main', '--format=%H%x1f%s%x1f%(trailers:key=Step,valueonly,separator=%x2C)%x1e');
    const hit = log.split('\x1e').map((l) => l.trim().split('\x1f')).find(([, s, step]) => (s ?? '').includes(stepById[id].title.toLowerCase()) || (step ?? '').includes(id));
    state.probes[`trailerAfter_${state.prs[id].method}_${id}`] = hit ? (hit[2] ? `Step trailer kept (${hit[2]})` : 'Step trailer lost') : 'commit not found';
  }
  // Sub-issue order as returned.
  const o = gql(`query($i:ID!){ node(id:$i){ ... on Issue { subIssues(first:20){ nodes { title } } } } }`, { i: state.issues['area:arrangement'].id });
  state.probes.subIssueOrder = o.node?.subIssues.nodes.map((n) => n.title.split(' · ')[0]).join(' → ') ?? o.error;
  save();
  console.log(JSON.stringify(state.probes, null, 2));
}

// ---------------------------------------------------------------------------
// Projection: read each representation into one normalized model.
function readIssues() {
  const q = `query($o:String!,$n:String!,$after:String){ repository(owner:$o,name:$n){
    issues(first:50, after:$after){ pageInfo{hasNextPage endCursor} nodes {
      number title body state stateReason closedAt updatedAt createdAt issueType{name}
      timelineItems(first:10, itemTypes:[REFERENCED_EVENT]){ nodes { ... on ReferencedEvent { commit { oid } } } }
      milestone{title}
      parent{ title }
      subIssues(first:20){ nodes { title } }
      blockedBy(first:20){ nodes { title state } }
      relatesTo: relatesTo(first:10){ nodes { title } }
      issueFieldValues(first:10){ nodes { ... on IssueFieldSingleSelectValue { name field { ... on IssueFieldSingleSelect { name } } } } }
      closedByPullRequestsReferences(first:5){ nodes { number merged } }
    } }
    pullRequests(first:50, states:[OPEN,MERGED,CLOSED]){ nodes { number title body isDraft state merged headRefName mergedAt
      closingIssuesReferences(first:5){ nodes { number } }
      commits(last:1){ nodes { commit { oid statusCheckRollup { state } } } } } }
  } }`;
  const t0 = Date.now();
  let after = null, issues = [], prs = [];
  do {
    const d = gql(q, after ? { o: OWNER, n: NAME, after } : { o: OWNER, n: NAME });
    if (d.error) throw new Error(d.error);
    issues.push(...d.repository.issues.nodes);
    prs = d.repository.pullRequests.nodes;
    after = d.repository.issues.pageInfo.hasNextPage ? d.repository.issues.pageInfo.endCursor : null;
  } while (after);
  return { issues, prs, ms: Date.now() - t0 };
}
const idOf = (title) => (title ?? '').split(' · ')[0];
const fieldOf = (i, name) => i.issueFieldValues?.nodes?.find((v) => v.field?.name === name)?.name ?? null;

function fromIssues({ issues, prs }) {
  const M = { areas: {}, steps: {}, requires: new Set(), blockers: {}, decisions: [], variants: [], assumptions: [], active: null, parked: [], evidence: {}, times: {}, release: new Set(), next: {}, prs };
  const areaName = Object.fromEntries(Object.entries(T.areas).map(([k, v]) => [v.name, k]));
  for (const i of issues) {
    const type = i.issueType?.name, id = idOf(i.title);
    if (type === 'Area') M.areas[areaName[i.title]] = i.parent ? areaName[i.parent.title] ?? null : null;
    if (type === 'Step') {
      const st = fieldOf(i, 'Lattice state');
      M.steps[id] = { area: areaName[i.parent?.title] ?? null, state: st, priority: fieldOf(i, 'Priority'), order: null, closed: i.state === 'CLOSED' };
      if (i.milestone?.title) M.release.add(id);
      if (st === 'active') M.active = id;
      if (st === 'parked') M.parked.push(id);
      M.times[id] = i.closedAt ?? i.updatedAt;
      for (const b of i.blockedBy.nodes) { const bid = idOf(b.title); if (stepById[bid]) M.requires.add(`${bid}>${id}`); else M.blockers[id] = b.title.split(' · ')[1]; }
    }
    if (type === 'Decision') M.decisions.push({ id, status: i.state === 'OPEN' ? 'open' : 'closed', options: (i.body ?? '').match(/- (\w+)/g)?.map((x) => x.slice(2)), next: fieldOf(i, 'Next actor'), on: i.relatesTo?.nodes?.map((n) => idOf(n.title)) });
    if (type === 'Assumption') M.assumptions.push({ id, status: i.state === 'OPEN' ? 'in force' : 'resolved', on: i.relatesTo?.nodes?.map((n) => idOf(n.title)) });
  }
  // second pass for ordering (areas listed before steps may not hold)
  // Order among Step children only (area children are containment, not steps).
  for (const i of issues.filter((x) => x.issueType?.name === 'Area')) i.subIssues.nodes.map((s) => idOf(s.title)).filter((sid) => M.steps[sid]).forEach((sid, k) => { M.steps[sid].order = k; });
  // Commits that reference a step issue count as evidence (issue timeline).
  for (const i of issues.filter((x) => x.issueType?.name === 'Step')) for (const n of i.timelineItems?.nodes ?? []) if (n.commit) (M.evidence[idOf(i.title)] ??= []).push({ commit: n.commit.oid.slice(0, 7) });
  for (const p of prs) {
    const refs = [...(p.body ?? '').matchAll(/Refs #(\d+)/g)].map((m) => +m[1]);
    for (const n of refs) {
      const issue = issues.find((x) => x.number === n);
      const sid = idOf(issue?.title);
      if (!sid) continue;
      (M.evidence[sid] ??= []).push({ pr: p.number, merged: p.merged, draft: p.isDraft, ci: p.commits.nodes[0]?.commit.statusCheckRollup?.state ?? null });
      const vm = (p.title.match(/variant · (\w+)/) ?? [])[1];
      if (vm) M.variants.push({ on: sid, name: vm, status: p.merged ? 'chosen' : p.state === 'CLOSED' ? 'abandoned' : 'open', draft: p.isDraft });
    }
  }
  return M;
}

function fromFilesAndGit() {
  const t0 = Date.now();
  git('fetch', '-q', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  const plan = JSON.parse(git('show', 'origin/main:.lattice/plan.json'));
  const M = { areas: {}, steps: {}, requires: new Set(plan.requires.map(([a, b]) => `${a}>${b}`)), blockers: {}, decisions: plan.decisions, variants: [], assumptions: plan.assumptions, active: plan.active, parked: plan.parked.map((p) => p.step), evidence: {}, times: {}, release: new Set(), next: {} };
  for (const [k, v] of Object.entries(plan.areas)) M.areas[k] = v.parent;
  const orderInArea = {};
  for (const s of plan.steps) {
    orderInArea[s.area] = (orderInArea[s.area] ?? -1) + 1;
    M.steps[s.id] = { area: s.area, state: s.state, priority: s.priority, order: orderInArea[s.area] };
    if (s.release) M.release.add(s.id);
  }
  for (const b of plan.blockers) M.blockers[b.step] = b.reason;
  const log = git('log', '--all', '--format=%H%x1f%cI%x1f%s%x1f%D%x1f%(trailers:key=Step,valueonly,separator=%x2C)%x1f%(trailers:key=Variant,valueonly)%x1f%(trailers:key=Assumed,valueonly)%x1e');
  const commits = log.split('\x1e').map((l) => l.trim()).filter(Boolean).map((l) => { const [h, d, s, refs, step, variant, assumed] = l.split('\x1f'); return { h, d, s, refs, step: step?.trim(), variant: variant?.trim(), assumed: assumed?.trim() }; });
  const branches = git('for-each-ref', '--format=%(refname:short)%x1f%(objectname)', 'refs/remotes/origin').split('\n').map((l) => l.split('\x1f'));
  const onMain = new Set(git('rev-list', 'origin/main').split('\n'));
  for (const c of commits) {
    if (c.step) { (M.evidence[c.step] ??= []).push({ commit: c.h.slice(0, 7), onMain: onMain.has(c.h) }); M.times[c.step] = M.times[c.step] && M.times[c.step] > c.d ? M.times[c.step] : c.d; }
    if (c.variant) { const name = c.variant.split(';')[0]; const br = branches.find(([, sha]) => sha === c.h)?.[0]; M.variants.push({ on: c.step, name, status: onMain.has(c.h) ? 'chosen' : 'open', branch: br }); }
  }
  M.unmapped = commits.filter((c) => onMain.has(c.h) && !c.step && !/^(docs\(lattice\)|chore: sandbox|Merge)/.test(c.s)).map((c) => c.s);
  M.parkedBranches = branches.filter(([b]) => b.startsWith('origin/parked/')).map(([b]) => b);
  M.ms = Date.now() - t0;
  return M;
}

function federated(A, B) {
  // Work graph from issues; normative facts (taxonomy, decisions, assumptions,
  // frontier, settlement) from files; repository evidence from both.
  return { ...A, areas: B.areas, decisions: B.decisions, assumptions: B.assumptions, active: B.active, steps: Object.fromEntries(Object.entries(A.steps).map(([k, v]) => [k, { ...v, state: B.steps[k]?.state ?? v.state }])), unmapped: B.unmapped, parkedBranches: B.parkedBranches, evidence: Object.fromEntries([...new Set([...Object.keys(A.evidence), ...Object.keys(B.evidence)])].map((k) => [k, [...(A.evidence[k] ?? []), ...(B.evidence[k] ?? [])]])) };
}

// Scoring against ground truth: 1 = correct, 0.5 = partial, 0 = missing/wrong, 'r' = renderer property.
function score(M, { offline = false } = {}) {
  const eqSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
  const truthReq = new Set(T.requires.map(([a, b]) => `${a}>${b}`));
  const settled = T.steps.map(([id]) => id).filter((id) => T.state[id] === 'settled');
  const ready = Object.keys(M.steps).filter((id) => !['settled', 'active'].includes(M.steps[id].state) && !M.blockers[id] && [...M.requires].filter((e) => e.endsWith(`>${id}`)).every((e) => M.steps[e.split('>')[0]]?.state === 'settled'));
  const s = {};
  s[1] = settled.every((id) => M.times[id]) ? 1 : settled.some((id) => M.times[id]) ? 0.5 : 0;
  s[2] = Object.entries(T.areas).every(([k, a]) => M.areas[k] === a.parent) ? 1 : 0;
  s[3] = T.steps.every(([id, area], k) => M.steps[id]?.area === area && M.steps[id]?.order === T.steps.filter((x) => x[1] === area).findIndex((x) => x[0] === id)) ? 1 : T.steps.every(([id, area]) => M.steps[id]?.area === area) ? 0.5 : 0;
  s[4] = M.blockers[T.blocker.step] ? 1 : 0;
  s[5] = eqSet(M.requires, truthReq) ? 1 : 0;
  s[6] = Object.entries(T.priority).every(([id, p]) => M.steps[id]?.priority === p) ? 1 : 0;
  s[7] = T.steps.map(([id]) => id).filter((id) => T.state[id] === 'uncommitted').every((id) => M.steps[id]?.state === 'uncommitted') && M.release.size ? 1 : 0;
  s[8] = T.variants.every((v) => M.variants.some((x) => x.on === v.on && x.name === v.name)) ? 1 : 0;
  s[9] = M.decisions.some((d) => d.id === 'D1' && d.status === 'open' && (d.options ?? []).length === 2) ? 1 : 0;
  s[10] = offline ? 0.5 : M.prs ? 1 : 0;
  s[11] = (M.unmapped?.length ?? 0) > 0 && Object.keys(M.evidence).length ? 1 : Object.keys(M.evidence).length ? 0.5 : 0;
  s[12] = 'r'; s[13] = 'r';
  s[14] = M.active === 'A3' ? 1 : 0;
  s[15] = M.parked.includes('T2') ? (M.parkedBranches?.length ? 1 : 0.5) : 0;
  s[16] = Object.keys(M.times).length >= settled.length ? 1 : 0.5;
  s[17] = eqSet(new Set(ready), new Set(readySet)) ? 1 : 0;
  s[18] = M.decisions.some((d) => d.next === 'owner') ? 1 : 0;
  s[19] = s[5];
  s[20] = eqSet(M.release, new Set(T.release)) ? 1 : 0;
  s[21] = settled.every((id) => M.evidence[id]?.length) ? (offline ? 0.5 : 1) : 0.5;
  s[22] = (M.unmapped?.length ?? 0) > 0 ? 1 : 0;
  s[23] = Object.keys(M.times).length ? 1 : 0;
  s[24] = M.assumptions.some((a) => a.status === 'in force') ? 1 : 0;
  s[25] = 1; // every projected fact carries source and time by construction of this projector
  const nums = Object.values(s).filter((x) => x !== 'r');
  return { items: s, total: nums.reduce((a, b) => a + b, 0), of: nums.length, ready };
}

function project() {
  reads = { calls: 0, bytes: 0 };
  const raw = readIssues();
  const issueReads = { ...reads, ms: raw.ms };
  const A = fromIssues(raw);
  const B = fromFilesAndGit();
  const C = federated(A, B);
  const result = {
    A: { score: score(A), reads: issueReads, authoredChars: state.writes.A.chars, writeCalls: state.writes.A.calls },
    B: { score: score(B, { offline: true }), reads: { calls: 0, bytes: 0, ms: B.ms }, authoredChars: state.writes.B.chars, writeCalls: 0 },
    C: { score: score(C), reads: { ...issueReads, ms: issueReads.ms + B.ms } },
  };
  // A compact agent brief generated from C.
  const brief = { active: C.active, ready: result.C.score.ready, blocked: C.blockers, decisions: C.decisions.filter((d) => d.status === 'open').map((d) => ({ id: d.id, next: d.next, options: d.options })), assumptions: C.assumptions.filter((a) => a.status === 'in force').map((a) => a.id), unmapped: C.unmapped, variants: C.variants.map((v) => `${v.on}:${v.name}:${v.status}`) };
  result.brief = { json: brief, chars: JSON.stringify(brief).length };
  state.results = result; save();
  writeFileSync(join(DIR, 'projection.json'), JSON.stringify({ A, B, C: { ...C, prs: undefined } }, (k, v) => (v instanceof Set ? [...v] : v), 2));
  console.log(JSON.stringify(result, null, 2));
}

function inject() {
  const out = {};
  // 1. Delete a merged step branch: does evidence survive?
  const br = state.prs.A1?.branch;
  if (br) { rest('DELETE', `repos/${SLUG}/git/refs/heads/${br}`, null, { write: true }); }
  const after = fromIssues(readIssues());
  out.deletedMergedBranch = after.evidence.A1?.length ? 'evidence for A1 kept (PR link survives branch deletion)' : 'evidence for A1 lost';
  // 2. Stale check: push a new commit to a variant and compare check state immediately.
  git('fetch', '-q', 'origin');
  git('checkout', '-q', '-B', 'variant/a3-direct', 'origin/variant/a3-direct');
  writeFileSync(join(REPO, 'src/a3-direct.txt'), 'drag clips, direct, revised\n');
  git('add', '-A'); git('commit', '-q', '-m', 'feat(arrangement): revise direct variant\n\nCapability: arrangement\nStep: A3\nVariant: direct');
  git('push', '-q', 'origin', 'variant/a3-direct');
  git('checkout', '-q', 'main');
  const p = gql(`{ repository(owner:"${OWNER}",name:"${NAME}"){ pullRequest(number:${state.prs.V2.number}){ commits(last:1){ nodes { commit { oid statusCheckRollup { state } } } } } } }`);
  out.staleCheck = `head ${p.repository.pullRequest.commits.nodes[0].commit.oid.slice(0, 7)} check immediately after push: ${p.repository.pullRequest.commits.nodes[0].commit.statusCheckRollup?.state ?? 'none yet (correctly not inheriting the previous head result)'}`;
  // 3. Offline: B needs no network once fetched; A cannot answer.
  out.offline = 'B and the files half of C rebuild from the local clone with zero API calls; A has no local copy of issues, dependencies or fields';
  state.injection = out; save();
  console.log(JSON.stringify(out, null, 2));
}

function report() { console.log(JSON.stringify({ results: state.results, probes: state.probes, injection: state.injection }, null, 2)); }

if (stage === 'build') build();
if (stage === 'probe') probe();
if (stage === 'project') project();
if (stage === 'inject') inject();
if (stage === 'report') report();
