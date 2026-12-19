// Checks interpret.mjs against the evolution proposal's synthetic store
// sample (evolution/project-intelligence/examples/sample-map.json, R0) and
// deliberately broken copies (09-evaluation T02). bun examples/oxide-live/interpret.test.mjs
import { interpret } from './interpret.mjs';

let checks = 0;
const fail = (m) => { console.error('FAIL', m); process.exit(1); };
const eq = (a, b, m) => { checks++; if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${m}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`); };

const cap = (id, outcome, depends, state, pillar = 'PIL-1') => ({ id, pillar, outcome, dependsOn: depends, state });
// sample-map.json at R0, in snapshot form.
const base = () => ({
  project: 'empress-demo',
  pillars: [{ id: 'PIL-1', name: 'Store launch' }, { id: 'PIL-2', name: 'Marketplace expansion' }],
  capabilities: [
    cap('CAP-1', 'Catalog audit', [], 'settled'),
    cap('CAP-2', 'Medusa ready', [], 'settled'),
    cap('CAP-3', 'Catalog accepted', ['CAP-1', 'CAP-2'], 'active'),
    cap('CAP-4', 'Product page', ['CAP-3'], 'uncommitted'),
    cap('CAP-5', 'Payment processing', ['CAP-2'], 'uncommitted'),
    cap('CAP-6', 'Shipping rates', [], 'uncommitted'),
    cap('CAP-7', 'Test order', ['CAP-4', 'CAP-5', 'CAP-6'], 'uncommitted'),
    cap('CAP-8', 'Store launch', ['CAP-7'], 'uncommitted'),
    cap('CAP-9', 'Etsy listings', ['CAP-3'], 'uncommitted', 'PIL-2'),
    cap('CAP-10', 'Shopping feed', ['CAP-3'], 'uncommitted', 'PIL-2'),
  ],
  frontier: { capability: 'CAP-3', donePredicates: ['Catalog exceptions are reconciled with the owner'], loadBearing: [], provisional: [], openRealizations: 1 },
});

// R0: CAP-3 active; dependency-ready = CAP-5, CAP-6 (08-store trace table).
let m = interpret(base());
eq(m.focus.id, 'CAP-3', 'R0 active');
eq([...m.partition.considerNext].sort(), ['CAP-5', 'CAP-6'], 'R0 ready set (consider next, not "ready to start")');
eq(m.partition.continue, ['CAP-3'], 'R0 continue');
eq(m.diagnostics.length, 0, 'R0 has no structural findings');
eq(m.station.get('CAP-7').needs, ['CAP-4', 'CAP-5', 'CAP-6'], 'edge direction: CAP-7 needs its depends_on');
eq(m.station.get('CAP-3').unlocks.sort(), ['CAP-10', 'CAP-4', 'CAP-9'], 'CAP-3 unlocks its dependents');
eq(m.station.get('CAP-7').interchange, true, 'a join is an interchange');
eq(m.routeSource, 'derived from pillars (no overlay)', 'routes fall back to pillars');
eq(m.station.get('CAP-1').nameSource, 'derived', 'names marked as derived without an overlay');

// R6: catalog settled -> ready 4, 5, 6, 9, 10 (shipping still uncommitted here);
// catalog would immediately unlock product page and both channels.
const r1 = base();
r1.capabilities.find((c) => c.id === 'CAP-3').state = 'uncommitted';
r1.frontier = null;
m = interpret(r1);
eq(m.focus, null, 'idle project');
eq(m.station.get('CAP-3').immediate.sort(), ['CAP-10', 'CAP-4', 'CAP-9'], 'immediate unlocks of CAP-3 (04-attention)');
eq(m.partition.considerNext[0], 'CAP-3', 'idle ranking puts the biggest immediate unlock first');

// Overlay: route membership and names are view facts and never change state.
m = interpret(base(), { proposed: true, routes: [{ id: 'cat', name: 'Catalog', stations: ['CAP-1', 'CAP-3', 'CAP-4'] }], names: { 'CAP-3': 'Catalog acceptance' } });
eq(m.station.get('CAP-3').name, 'Catalog acceptance', 'overlay name');
eq(m.station.get('CAP-3').state, 'active', 'overlay cannot change state');
eq(m.nodes.find((n) => n.id === 'CAP-3').parent, 'CAP-1', 'route track follows a real prerequisite');
eq(m.nodes.find((n) => n.id === 'CAP-4').parent, 'CAP-3', 'route track continues');
eq(m.routes.at(-1).id, 'unassigned', 'stations outside the overlay stay visible');
eq(m.deps.some((d) => d.from === 'CAP-1' && d.to === 'CAP-3'), false, 'a track edge is not duplicated as a link');

// T02: defects are explained, never repaired.
const broken = base();
broken.capabilities.push(cap('CAP-11', 'Loop A', ['CAP-12'], 'uncommitted'), cap('CAP-12', 'Loop B', ['CAP-11'], 'uncommitted'));
broken.capabilities.find((c) => c.id === 'CAP-8').dependsOn.push('CAP-99');
broken.capabilities.find((c) => c.id === 'CAP-6').state = 'active';
m = interpret(broken);
const kinds = m.diagnostics.map((d) => d.text);
eq(kinds.some((t) => /CAP-99/.test(t)), true, 'missing reference is reported');
eq(kinds.some((t) => /cycle/i.test(t)), true, 'cycle is reported');
eq(kinds.some((t) => /More than one capability is active/.test(t)), true, 'second active is reported');
eq(m.station.has('CAP-99'), false, 'missing station is not invented');

// What changed (01-product).
const later = base();
later.capabilities.find((c) => c.id === 'CAP-3').state = 'settled';
later.frontier = null;
m = interpret(later, null, base());
eq(m.changes.map((c) => c.text), ['CAP-3 active → settled', 'Frontier CAP-3 → none'], 'changes since the previous snapshot');
eq(interpret(base()).firstMinute[4].unknown, true, 'no previous snapshot is "unknown", not "nothing"');

console.log(`PASS: ${checks} interpretation checks (proposal sample R0, idle ranking, overlay, T02 defects, changes)`);
