// Deterministic reader: Lattice snapshot (+ optional presentation overlay and
// previous snapshot) -> the roadmap's interpretation, following the evolution
// proposal on branch agents/evolution-project-intelligence
// (evolution/project-intelligence/01-product, 02-core, 04-attention, 06-map).
// Pure data: no rendering, no layout, no project writes, no model calls.
//
// Boundaries kept from the proposal:
// - Project state comes only from the snapshot. The overlay carries view
//   facts (route membership, short names), never capability state.
// - An edge A -> B means "B needs A" (A is in B's depends_on). Converted once
//   here.
// - Every derived finding records its basis. Missing data stays "unknown".

/**
 * @param snapshot  lattice-chain-snapshot@0
 * @param overlay   optional { routes: [{id, name, stations: [ids]}], names: {id: name} }
 * @param previous  optional earlier snapshot, for "What changed?"
 */
export function interpret(snapshot, overlay = null, previous = null) {
  const caps = snapshot.capabilities;
  const byId = new Map(caps.map((c) => [c.id, c]));
  const diagnostics = [];

  // ---- Prerequisite graph (B needs A), with structural diagnostics.
  const needs = new Map(caps.map((c) => [c.id, []]));
  const unlocks = new Map(caps.map((c) => [c.id, []]));
  for (const c of caps) {
    for (const a of c.dependsOn) {
      if (!byId.has(a)) {
        diagnostics.push({ kind: 'error', subject: c.id, text: `${c.id} depends on ${a}, which is not in the map.`, basis: 'map.json depends_on' });
        continue;
      }
      needs.get(c.id).push(a);
      unlocks.get(a).push(c.id);
    }
  }
  const rank = new Map();
  const visiting = new Set();
  const rankOf = (id) => {
    if (rank.has(id)) return rank.get(id);
    if (visiting.has(id)) {
      diagnostics.push({ kind: 'error', subject: id, text: `Dependency cycle through ${id}.`, basis: 'map.json depends_on' });
      return 0;
    }
    visiting.add(id);
    const r = Math.max(-1, ...needs.get(id).map(rankOf)) + 1;
    visiting.delete(id);
    rank.set(id, r);
    return r;
  };
  caps.forEach((c) => rankOf(c.id));

  // ---- Stored state plus derived indicators (proposal ch. 3).
  const active = caps.filter((c) => c.state === 'active');
  if (active.length > 1) {
    diagnostics.push({ kind: 'error', subject: active.map((c) => c.id).join(', '), text: 'More than one capability is active.', basis: 'map.json state' });
  }
  const unsettled = (id) => needs.get(id).filter((a) => byId.get(a).state !== 'settled');
  for (const c of caps) {
    if ((c.state === 'active' || c.state === 'settled') && unsettled(c.id).length) {
      diagnostics.push({ kind: 'error', subject: c.id, text: `${c.id} is ${c.state} but needs unsettled ${unsettled(c.id).join(', ')}.`, basis: 'Lattice invariant: active or settled needs settled prerequisites' });
    }
  }
  const pillars = snapshot.pillars ?? [];
  for (const p of pillars) {
    if (!caps.some((c) => c.pillar === p.id)) {
      diagnostics.push({ kind: 'hypothesis', subject: p.id, text: `No mapped outcome covers pillar ${p.id} (${p.name}).`, basis: 'axioms.json pillars vs map.json' });
    }
  }
  const f = snapshot.frontier;
  if (f && active.length === 1 && f.capability !== active[0].id) {
    diagnostics.push({ kind: 'error', subject: f.capability, text: `Frontier names ${f.capability} but ${active[0].id} is active.`, basis: 'frontier.json vs map.json' });
  }
  for (const o of snapshot.observations ?? []) {
    diagnostics.push({ kind: 'observation', subject: o.type, text: o.summary, basis: `local drift log, ${o.timestamp?.slice(0, 10) ?? 'undated'}` });
  }

  // ---- Names and routes (view facts). Fallback: one route per pillar and
  // the outcome's opening words, both marked as derived.
  const names = overlay?.names ?? {};
  const derivedName = (text) => {
    const words = String(text).replace(/[.,;:].*$/, '').split(/\s+/);
    return words.slice(0, 4).join(' ') + (words.length > 4 ? '…' : '');
  };
  let routes;
  let routeSource;
  if (overlay?.routes?.length) {
    routeSource = overlay.proposed ? 'overlay (proposed, not owner-approved)' : 'overlay';
    const assigned = new Set();
    routes = overlay.routes.map((r) => {
      const stations = r.stations.filter((id) => byId.has(id) && !assigned.has(id));
      stations.forEach((id) => assigned.add(id));
      return { id: r.id, name: r.name, stations };
    });
    const loose = caps.filter((c) => !assigned.has(c.id)).map((c) => c.id);
    if (loose.length) routes.push({ id: 'unassigned', name: 'Unassigned', stations: loose });
  } else {
    routeSource = 'derived from pillars (no overlay)';
    routes = pillars.map((p) => ({ id: p.id, name: p.name, stations: caps.filter((c) => c.pillar === p.id).map((c) => c.id) }))
      .filter((r) => r.stations.length);
    const loose = caps.filter((c) => !pillars.some((p) => p.id === c.pillar)).map((c) => c.id);
    if (loose.length) routes.push({ id: 'unassigned', name: 'Unassigned', stations: loose });
  }
  const routeOf = new Map();
  routes.forEach((r) => r.stations.forEach((id) => routeOf.set(id, r.id)));

  // ---- Route tracks: inside a route, a station continues from its latest
  // prerequisite on the same route. Track continuity is always a real
  // prerequisite here; other prerequisites are drawn as transfer links.
  const parent = new Map();
  for (const c of caps) {
    const same = needs.get(c.id).filter((a) => routeOf.get(a) === routeOf.get(c.id));
    same.sort((a, b) => rank.get(b) - rank.get(a) || a.localeCompare(b));
    parent.set(c.id, same[0] ?? '');
  }

  // ---- Readiness, eligibility and leverage (proposal ch. 3, 4.5).
  const stations = caps.map((c) => {
    const missing = unsettled(c.id);
    let indicator;
    if (c.state === 'settled') indicator = 'settled';
    else if (c.state === 'active') indicator = 'in focus';
    else indicator = missing.length ? 'waiting on prerequisites' : 'ready';
    // Immediate unlocks: dependents whose other prerequisites are settled.
    const immediate = unlocks.get(c.id).filter((d) => byId.get(d).state === 'uncommitted'
      && needs.get(d).every((a) => a === c.id || byId.get(a).state === 'settled'));
    const crossIn = needs.get(c.id).filter((a) => a !== parent.get(c.id));
    return {
      id: c.id,
      name: names[c.id] ?? derivedName(c.outcome),
      nameSource: names[c.id] ? 'overlay' : 'derived',
      outcome: c.outcome,
      state: c.state,
      pillar: c.pillar,
      route: routeOf.get(c.id),
      rank: rank.get(c.id),
      needs: needs.get(c.id),
      unlocks: unlocks.get(c.id),
      missing,
      indicator,
      immediate,
      // An interchange is an explicit join: more than one prerequisite, or a
      // prerequisite arriving from another route.
      interchange: needs.get(c.id).length > 1 || crossIn.length > 0,
      joinsFrom: [...new Set(crossIn.map((a) => routeOf.get(a)))],
      frontier: f && f.capability === c.id ? f : null,
    };
  });
  const station = new Map(stations.map((s) => [s.id, s]));

  // ---- Graph facts for the layout solver.
  const nodes = stations.map((s, i) => ({
    id: s.id, parent: parent.get(s.id), order: i,
    planned: s.state === 'uncommitted',
  }));
  const deps = [];
  for (const s of stations) {
    for (const a of s.needs) {
      if (a === parent.get(s.id)) continue;
      deps.push({ from: a, to: s.id, planned: s.state === 'uncommitted' });
    }
  }

  // ---- What changed since the previous snapshot (proposal ch. 1).
  let changes = null;
  if (previous) {
    changes = [];
    const before = new Map(previous.capabilities.map((c) => [c.id, c]));
    for (const c of caps) {
      const b = before.get(c.id);
      if (!b) changes.push({ subject: c.id, text: `${c.id} added (${c.state})` });
      else {
        if (b.state !== c.state) changes.push({ subject: c.id, text: `${c.id} ${b.state} → ${c.state}` });
        if (b.dependsOn.join() !== c.dependsOn.join()) changes.push({ subject: c.id, text: `${c.id} prerequisites changed` });
        if (b.outcome !== c.outcome) changes.push({ subject: c.id, text: `${c.id} outcome reworded` });
      }
    }
    for (const id of before.keys()) if (!byId.has(id)) changes.push({ subject: id, text: `${id} removed` });
    const pf = previous.frontier;
    if ((pf?.capability ?? null) !== (f?.capability ?? null)) {
      changes.push({ subject: f?.capability ?? '-', text: `Frontier ${pf?.capability ?? 'none'} → ${f?.capability ?? 'none'}` });
    } else if (pf && f && pf.donePredicates.join('\n') !== f.donePredicates.join('\n')) {
      changes.push({ subject: f.capability, text: `${f.capability} done predicates changed` });
    }
  }

  // ---- Attention partition (04-attention, step 2). With no release chosen
  // the scope is "All outcomes". Dependency-ready is not "permitted": while a
  // frontier is active, ready outcomes are only candidates to consider next.
  const focus = stations.find((s) => s.state === 'active') ?? null;
  const ready = stations.filter((s) => s.indicator === 'ready')
    .sort((a, b) => b.immediate.length - a.immediate.length || a.id.localeCompare(b.id));
  const partition = {
    continue: focus ? [focus.id] : [],
    returnTo: [], // no checkpoint records exist yet (03-return is a proposal)
    needsDecision: [], // no open owner questions are recorded
    considerNext: ready.map((s) => s.id),
    waitingOn: stations.filter((s) => s.indicator === 'waiting on prerequisites').map((s) => s.id),
  };
  const scope = 'All outcomes'; // the owner has not chosen a release target

  // ---- The return visit: six questions from 01-product.
  const names_ = (ids) => ids.map((id) => station.get(id).name).join(', ');
  const firstMinute = [
    {
      q: 'Where was I?',
      a: focus ? `${focus.name} is the active frontier.` : 'Idle: no capability is active.',
      subject: focus?.id ?? null,
    },
    {
      q: 'What got left behind?',
      a: 'Unknown. No return points are recorded for this project.',
      unknown: true,
    },
    {
      q: 'What matters to this release?',
      a: `No release target chosen; showing ${scope.toLowerCase()}. `
        + (partition.waitingOn.length ? `Waiting on prerequisites: ${names_(partition.waitingOn)}.` : 'Nothing is waiting on an unsettled prerequisite.'),
    },
    {
      q: 'What can proceed?',
      a: (focus ? `Continue ${focus.name}${f?.donePredicates?.length ? ` (${f.donePredicates.length} done predicates)` : ''}. ` : '')
        + (ready.length
          ? `${focus ? 'Consider next' : 'Ready'}: ${ready.map((s) => `${s.name} (unlocks ${s.immediate.length})`).join(', ')}.`
          : 'No other outcome is dependency-ready.'),
      subject: focus?.id ?? ready[0]?.id ?? null,
    },
    {
      q: 'What changed while I was away?',
      a: changes === null ? 'Unknown. There is no earlier snapshot to compare with yet.'
        : changes.length ? `${changes.length} change${changes.length > 1 ? 's' : ''} since the previous snapshot.` : 'Nothing since the previous snapshot.',
      list: changes ?? [],
      unknown: changes === null,
    },
    {
      q: 'What might be missing?',
      a: diagnostics.length ? `${diagnostics.length} finding${diagnostics.length > 1 ? 's' : ''}.` : 'No structural findings.',
      list: diagnostics.map((d) => ({ subject: d.subject, text: `${d.text} (${d.kind}; ${d.basis})` })),
    },
  ];

  return { stations, station, routes, routeSource, nodes, deps, diagnostics, changes, firstMinute, focus, partition, scope };
}
