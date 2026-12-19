// Browser-boundary parity: the wasm package must reproduce the Rust-native
// fixtures exactly, and the shader ray formula documented on
// `ChainCamera.ray_basis` must agree with `screen_to_plane`.
// Run after `bun bindings/build.mjs` (or node): `bun bindings/tests/parity.test.mjs`.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const chain = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => JSON.parse(readFileSync(join(chain, p), 'utf8'));
const wasm = await import(join(chain, 'bindings/pkg/lattice_chain_wasm.js'));
wasm.initSync({ module: readFileSync(join(chain, 'bindings/pkg/lattice_chain_wasm_bg.wasm')) });

let checks = 0;
const fail = (msg) => { console.error('FAIL', msg); process.exit(1); };
const eq = (a, b, msg) => { checks++; if (a !== b) fail(`${msg}: ${a} !== ${b}`); };
const near = (a, b, msg, tol = 1e-6) => { checks++; if (!(Math.abs(a - b) <= tol)) fail(`${msg}: ${a} vs ${b}`); };

// ---- Layout: replay generate-fixture.py's four cases through one session.
const preset = read('presets/spatial-layout-v1.json');
const specimen = read('examples/spatial-layout/specimen.json');
const fixture = read('examples/spatial-layout/layout-fixture.json');
const f = preset.footprint;
const session = new wasm.GraphSession(Float64Array.from([
  f.left, f.right, f.top, f.bottom, preset.lanePitch, preset.rankPitch,
  preset.clearance, preset.routeStroke, preset.filletRadius,
]));
const expandedNodes = [...specimen.nodes, ...specimen.addition.nodes];
const expandedDeps = [...specimen.dependencies, ...specimen.addition.dependencies];
const cases = [
  ['before', specimen.nodes, specimen.dependencies, null],
  ['expanded', expandedNodes, expandedDeps, null],
  ['collapsed', expandedNodes, expandedDeps, specimen.collapse],
  ['restored', expandedNodes, expandedDeps, null],
];
for (const [name, nodes, deps, collapsed] of cases) {
  session.set_graph(
    nodes.map((n) => n.id), nodes.map((n) => n.parent ?? ''),
    Int32Array.from(nodes.map((n) => n.order)),
    Uint8Array.from(nodes.map((n) => +(n.id === collapsed))),
    Uint8Array.from(nodes.map((n) => +!!n.parentPlanned)),
    deps.map((d) => d.from), deps.map((d) => d.to), Uint8Array.from(deps.map((d) => +d.planned)),
  );
  session.solve();
  const want = fixture.cases[name];
  const ids = session.placement_ids();
  const rows = session.placements();
  eq(ids.length, want.nodes.length, `${name} node count`);
  for (const w of want.nodes) {
    const i = ids.indexOf(w.id);
    const r = rows.subarray(i * 10, i * 10 + 10);
    eq(r[0], w.rank, `${name}/${w.id} rank`);
    eq(r[1], w.lane, `${name}/${w.id} lane`);
    near(r[2], w.center[0], `${name}/${w.id} x`);
    near(r[3], w.center[1], `${name}/${w.id} y`);
    eq(!!r[8], w.visible, `${name}/${w.id} visible`);
    eq(r[9], w.hiddenDescendants, `${name}/${w.id} hidden`);
  }
  const ends = session.route_endpoints();
  const meta = session.route_meta();
  eq(ends.length / 2, want.routes.length, `${name} route count`);
  want.routes.forEach((w, i) => {
    eq(ends[2 * i], w.from, `${name} route ${i} from`);
    eq(ends[2 * i + 1], w.to, `${name} route ${i} to`);
    eq(meta[i * 5] === 0 ? 'ownership' : 'dependency', w.kind, `${name} route ${i} kind`);
    eq(meta[i * 5 + 1] === 0 ? 'solid' : 'planned', w.continuity, `${name} route ${i} continuity`);
    near(meta[i * 5 + 4], w.length, `${name} route ${i} length`);
  });
  const b = session.bounds();
  want.bounds.forEach((v, i) => near(b[i], v, `${name} bounds ${i}`));
  if (want.delta) {
    const d = session.delta();
    ['added', 'removed', 'moved', 'unchanged', 'visibilityChanged']
      .forEach((k, i) => eq(d[i], want.delta[k], `${name} delta ${k}`));
  }
}
// Hint round trip restores identical placements without a prior layout.
const hintIds = session.placement_ids();
const hints = session.lane_hints();
const restoredRows = Array.from(session.placements());
const fresh = new wasm.GraphSession(Float64Array.from([
  f.left, f.right, f.top, f.bottom, preset.lanePitch, preset.rankPitch,
  preset.clearance, preset.routeStroke, preset.filletRadius,
]));
fresh.set_graph(
  expandedNodes.map((n) => n.id), expandedNodes.map((n) => n.parent ?? ''),
  Int32Array.from(expandedNodes.map((n) => n.order)), new Uint8Array(expandedNodes.length),
  new Uint8Array(expandedNodes.length), expandedDeps.map((d) => d.from), expandedDeps.map((d) => d.to),
  Uint8Array.from(expandedDeps.map((d) => +d.planned)),
);
fresh.solve_with_hints(hintIds, hints);
Array.from(fresh.placements()).forEach((v, i) => near(v, restoredRows[i], `hint restore ${i}`));

// Upward growth is the exact mirror of a downward solve with the footprint's
// top and bottom exchanged.
const upward = new wasm.GraphSession(Float64Array.from([
  f.left, f.right, f.top, f.bottom, preset.lanePitch, preset.rankPitch,
  preset.clearance, preset.routeStroke, preset.filletRadius,
]));
const swapped = new wasm.GraphSession(Float64Array.from([
  f.left, f.right, f.bottom, f.top, preset.lanePitch, preset.rankPitch,
  preset.clearance, preset.routeStroke, preset.filletRadius,
]));
upward.set_growth(true);
for (const s of [upward, swapped]) {
  s.set_graph(
    expandedNodes.map((n) => n.id), expandedNodes.map((n) => n.parent ?? ''),
    Int32Array.from(expandedNodes.map((n) => n.order)), new Uint8Array(expandedNodes.length),
    new Uint8Array(expandedNodes.length), expandedDeps.map((d) => d.from), expandedDeps.map((d) => d.to),
    Uint8Array.from(expandedDeps.map((d) => +d.planned)),
  );
  s.solve();
}
const ur = upward.placements();
const sr = swapped.placements();
for (let i = 0; i < ur.length / 10; i++) {
  near(ur[i * 10 + 2], sr[i * 10 + 2], `upward ${i} x`);
  near(ur[i * 10 + 3], -sr[i * 10 + 3], `upward ${i} y mirrored`);
}
const um = upward.route_meta();
const sm = swapped.route_meta();
for (let i = 0; i < um.length / 5; i++) near(um[i * 5 + 4], sm[i * 5 + 4], `upward route ${i} length`);

// ---- Camera: the three preset views against camera-fixture.json.
const canvas = read('presets/spatial-canvas-v1.json');
const cspec = read('examples/spatial-canvas/specimen.json');
const cfix = read('examples/spatial-canvas/camera-fixture.json');
const { viewport: vp, projection: pr } = canvas;
const fo = canvas.tuning.focus;
const points = [
  ...cspec.routes.map((r) => [`route/${r.id}`, r.sample]),
  ...cspec.markers.map((m) => [`marker/${m.id}`, m.at]),
];
for (const view of canvas.views) {
  const cam = new wasm.ChainCamera(vp.width, vp.height, vp.devicePixelRatio, pr.distance, pr.zoom, pr.near, pr.far);
  if (!cam.look_at(pr.target[0], pr.target[1])) fail('look_at');
  cam.set_view(view.projection === 'perspective', view.pitchDegrees, view.yawDegrees, view.rollDegrees);
  cam.set_focus(view.focusEnabled, fo.sharpHalfWidth, fo.falloff, fo.maxBlurPx);
  if (!cam.focus_at(cspec.focusPoint[0], cspec.focusPoint[1])) fail('focus_at');
  const rb = cam.ray_basis();
  for (const [key, [x, y]] of points) {
    const want = cfix[view.id][key];
    const [sx, sy, depth, scale] = cam.project(x, y);
    near(sx, want.screen[0], `${view.id} ${key} sx`);
    near(sy, want.screen[1], `${view.id} ${key} sy`);
    near(depth, want.depth, `${view.id} ${key} depth`);
    near(scale, want.scale, `${view.id} ${key} scale`);
    near(cam.blur_at_depth(depth), want.blurPx, `${view.id} ${key} blur`);
    // Shader formula from ray_basis must land on the same plane point and depth.
    const hit = shaderRay(rb, sx - vp.width / 2, sy - vp.height / 2);
    near(hit.x, x, `${view.id} ${key} shader ray x`, 1e-6);
    near(hit.y, y, `${view.id} ${key} shader ray y`, 1e-6);
    near(hit.t, depth, `${view.id} ${key} shader ray depth`, 1e-6);
  }
}

// Same arithmetic as the WebGL fragment shader (renderers/webgl/paper.mjs).
function shaderRay(b, px, py) {
  const [tx, ty, tz, rx, ry, rz, dx, dy, dz, bx, by, bz, dist, zoom, persp, planeZ] = b;
  let o, d;
  if (persp) {
    const f = dist * zoom;
    o = [tx + bx * dist, ty + by * dist, tz + bz * dist];
    d = [rx * px / f + dx * py / f - bx, ry * px / f + dy * py / f - by, rz * px / f + dz * py / f - bz];
  } else {
    o = [tx + rx * px / zoom + dx * py / zoom + bx * dist,
      ty + ry * px / zoom + dy * py / zoom + by * dist,
      tz + rz * px / zoom + dz * py / zoom + bz * dist];
    d = [-bx, -by, -bz];
  }
  const t = (planeZ - o[2]) / d[2];
  return { x: o[0] + d[0] * t, y: o[1] + d[1] * t, t };
}

// ---- Station parts and palette come straight from the core.
const parts = wasm.station_parts('active', true, false, false, true,
  Float64Array.from([10, 3, 3, 14, 19, 2, 0.4, 1.6, 42, -18]));
eq(parts.length / 6, 6, 'active+decision+focus station has 6 parts');
eq(wasm.palette('slate').length, 40, 'palette has 10 RGBA roles');
eq(Array.from(wasm.palette('transit').subarray(0, 3)).join(','), '201,200,192', 'transit void is #C9C8C0');

console.log(`PASS: ${checks} parity checks (4 layout cases, hint restore, 3 camera views, shader ray formula, station parts)`);
