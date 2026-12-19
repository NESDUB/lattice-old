// Live roadmap host: Lattice snapshot -> interpretation (interpret.mjs) ->
// Rust layout (wasm) -> map ink -> WebGL2 endless canvas. Follows the
// evolution proposal (evolution/project-intelligence, branch
// agents/evolution-project-intelligence). Read-only: nothing here writes to
// the project. Layout, routing, projection, picking and focus run in
// lattice-chain-core.
import init, * as chain from 'chain-wasm';
import { createPaper } from 'chain/paper';
import { drawInk, inkRect, levelFor, LEVELS, paletteFromCore } from 'chain/ink';
import { interpret } from 'chain/interpret';
import { createZoom, ZOOM_ANCHORS, ZOOM_MODES, ZOOM_MOTIONS } from 'chain/zoom';

const $ = (id) => document.getElementById(id);
const embedded = (name) => document.getElementById(`data-${name}`);
async function data(name, url) {
  const el = embedded(name);
  if (el) return JSON.parse(el.textContent);
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}
function fromBase64(text) {
  const bin = atob(text.trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

try {
  await start();
} catch (e) {
  console.error(e);
  const box = document.createElement('div');
  box.className = 'error';
  box.textContent = /snapshot/.test(String(e.message))
    ? 'No snapshot yet. Run: bun examples/oxide-live/snapshot.mjs <project>/lattice'
    : `Could not start: ${e.message}`;
  document.body.append(box);
}

async function start() {
  const wasmEl = embedded('wasm');
  await init(wasmEl ? { module_or_path: fromBase64(wasmEl.textContent) } : undefined);
  const [layoutPreset, canvasPreset, primitives, graphSpec] = await Promise.all([
    data('layout', '../../presets/spatial-layout-v1.json'),
    data('canvas', '../../presets/spatial-canvas-v1.json'),
    data('primitives', '../../components/figma/primitives.json'),
    data('graphspec', '../../components/graph/graph-spec.json'),
  ]);
  let snapshot = await data('snapshot', './snapshot.json').catch((e) => {
    throw new Error(`snapshot: ${e.message}`);
  });
  if (embedded('snapshot')) $('reload').hidden = true;
  // Optional view overlay (routes, short names) and the previous snapshot.
  const optional = (name, url) => data(name, url).catch(() => null);
  let overlay = await optional('presentation', './presentation.json');
  let previous = await optional('previous', './snapshot.prev.json');
  await document.fonts?.ready;

  // ---- Shared tuning, read from the same JSON the Figma studies use.
  const g = primitives.geometryDefaults;
  const s = primitives.shapeDefaults;
  const st = graphSpec.station;
  const measures = Float64Array.from([
    s.ringRadius, g['ring-stroke'], s.activeDotRadius, s.pulseInnerRadius, s.pulseOuterRadius,
    g['detail-stroke'], g['pulse-opacity'], st.focusScale,
    st.anchors.label[0] - st.anchors.center[0], st.anchors.label[1] - st.anchors.center[1],
  ]);
  const fp = layoutPreset.footprint;
  const THEME = 'transit';
  const palette = paletteFromCore(chain.palette(THEME));
  const partsCache = new Map();
  const partsFor = (station, focused) => {
    const key = `${station.state}:${focused}`;
    if (!partsCache.has(key)) {
      partsCache.set(key, chain.station_parts(station.state, false, false, false, focused, measures));
    }
    return partsCache.get(key);
  };

  // ---- Layout session.
  const session = new chain.GraphSession(Float64Array.from([
    fp.left, fp.right, fp.top, fp.bottom, layoutPreset.lanePitch, layoutPreset.rankPitch,
    layoutPreset.clearance, layoutPreset.routeStroke, layoutPreset.filletRadius,
  ]));
  // Inception at the bottom, branches growing upward (?growth=down restores
  // the original top-down reading).
  const growUp = new URLSearchParams(location.search).get('growth') !== 'down';
  session.set_growth(growUp);
  let model;
  let stations;
  let layout;
  let selected = null;
  let lastDelta = null;
  let firstSolve = true;

  function loadGraph() {
    model = interpret(snapshot, overlay, previous);
    stations = model.station;
    if (selected && !stations.has(selected)) selected = null;
    session.set_graph(
      model.nodes.map((n) => n.id), model.nodes.map((n) => n.parent),
      Int32Array.from(model.nodes.map((n) => n.order)),
      new Uint8Array(model.nodes.length),
      Uint8Array.from(model.nodes.map((n) => +n.planned)),
      model.deps.map((d) => d.from), model.deps.map((d) => d.to),
      Uint8Array.from(model.deps.map((d) => +d.planned)),
    );
    if (firstSolve) {
      // First placement: one lane per route, in route order. Later solves
      // keep prior lanes so the reader's map stays familiar.
      const lane = new Map(model.routes.map((r, i) => [r.id, i]));
      session.solve_with_hints(model.stations.map((x) => x.id),
        Int32Array.from(model.stations.flatMap((x) => [x.rank, lane.get(x.route) ?? 0])));
      firstSolve = false;
    } else {
      session.solve();
    }
    capture();
  }
  function capture() {
    const ids = session.placement_ids();
    layout = {
      ids,
      index: new Map(ids.map((id, i) => [id, i])),
      placements: session.placements(),
      endpoints: session.route_endpoints(),
      routeMeta: session.route_meta(),
      segments: session.route_segments(),
      bounds: session.bounds(),
    };
    lastDelta = session.delta();
  }
  const placement = (id) => {
    const i = layout.index.get(id);
    return i === undefined ? null : layout.placements.subarray(i * 10, i * 10 + 10);
  };

  // ---- Rendering targets.
  const gl = $('gl');
  const fx = $('fx');
  const fxc = fx.getContext('2d');
  const paper = createPaper(gl);
  const inkCanvas = document.createElement('canvas');
  let rect = null;

  function sheetBounds() {
    // Include hidden slots so collapsing never shifts the ink layer.
    let [x0, y0, x1, y1] = layout.bounds ?? [0, 0, 0, 0];
    for (let i = 0; i < layout.ids.length; i++) {
      const r = layout.placements.subarray(i * 10, i * 10 + 10);
      x0 = Math.min(x0, r[4]); y0 = Math.min(y0, r[5]);
      x1 = Math.max(x1, r[6]); y1 = Math.max(y1, r[7]);
    }
    return [x0, y0, x1, y1];
  }
  const CARD_W = 560;
  const routeName = (id) => model.routes.find((r) => r.id === id)?.name ?? id;
  let level = 'route';
  function reprint() {
    const b = sheetBounds();
    rect = inkRect(b, 140, CARD_W + 120);
    // Keep the ink texture within a fixed pixel budget (about 24 MP).
    const budget = Math.sqrt(24e6 / (rect.w * rect.h));
    const scale = Math.max(0.5, Math.min(2.5, budget, (paper.maxTextureSize - 2) / Math.max(rect.w, rect.h)));
    drawInk(inkCanvas, {
      rect, scale, palette, level,
      line: { track: 10, link: 4, casing: 3 },
      dash: s.dashPattern,
      ids: layout.ids, placements: layout.placements,
      endpoints: layout.endpoints, routeMeta: layout.routeMeta, segments: layout.segments,
      sample: (r, d) => session.route_sample(r, d),
      // A segment means what it leads into: attention first (blocked,
      // decision, review), else the destination's stored state.
      routeRole: (r) => {
        const st = stations.get(layout.endpoints[2 * r + 1]);
        return st?.attention ?? st?.state ?? 'route';
      },
      stations, routes: model.routes, routeName, partsFor,
      labelOffset: [measures[8], measures[9]],
      labelWidth: fp.right - measures[8] - 8,
      selected,
      card: { x: b[2] + 120, width: CARD_W },
    });
    paper.setInk(inkCanvas, rect);
    dirty = true;
  }

  // ---- Camera.
  const pr = canvasPreset.projection;
  const tune = canvasPreset.tuning;
  const distanceRatio = pr.distance / canvasPreset.viewport.height;
  let view = canvasPreset.views[0];
  let pitch = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let size = [gl.clientWidth || innerWidth, gl.clientHeight || innerHeight];
  const cam = new chain.ChainCamera(size[0], size[1], dpr, pr.distance, pr.zoom, pr.near, pr.far);
  let lutRange = [1, 2];
  let dirty = true;

  function refreshFocus() {
    cam.set_focus(!!view.focusEnabled, tune.focus.sharpHalfWidth, tune.focus.falloff, tune.focus.maxBlurPx);
    if (view.focusEnabled) {
      const p = selected && placement(selected);
      const t = cam.target();
      cam.focus_at(p ? p[2] : t[0], p ? p[3] : t[1]);
    }
    const d = cam.distance();
    lutRange = [Math.max(pr.near, d * 0.15), Math.min(pr.far, d * 6)];
    paper.setBlurTable(cam.blur_table(lutRange[0], lutRange[1], 256));
    dirty = true;
  }
  let zoom = null;
  function applyView(next) {
    view = next;
    if (view.projection === 'perspective') {
      // Preset ratio of eye distance to viewport height, scaled to the
      // current magnification so perspective strength stays consistent.
      cam.set_distance(distanceRatio * size[1] / cam.zoom());
      pitch = view.pitchDegrees;
      cam.set_view(true, pitch, view.yawDegrees, view.rollDegrees);
    } else {
      pitch = 0;
      cam.set_view(false, 0, 0, 0);
    }
    refreshFocus();
    zoom?.reset();
    for (const b of $('views').children) b.setAttribute('aria-pressed', String(b.dataset.id === view.id));
  }
  function fit(whole = false) {
    // Frame the map on the endless canvas: all of it, or its width starting
    // from the project's inception (the bottom when growing upward).
    const pad = 72;
    const [x0, y0, x1, y1] = sheetBounds();
    if (whole) {
      cam.fit_plan(x0, y0, x1, y1, pad);
    } else {
      const zoom = Math.min(1, (size[0] - 2 * pad - 380) / (x1 - x0));
      const h = (size[1] - 2 * pad) / zoom;
      if (growUp) cam.fit_plan(x0, Math.max(y0, y1 - h), x1, y1, pad);
      else cam.fit_plan(x0, y0, x1, Math.min(y1, y0 + h), pad);
    }
    applyView(view);
  }

  function openView() {
    fit(true);
    const p = model.focus && placement(model.focus.id);
    if (p) {
      // Active station in the upper third: earlier work reads upward into it.
      cam.set_zoom(0.9);
      cam.look_at(p[2] + 150, p[3] + 0.18 * size[1] / 0.9);
      zoom.reset();
      applyView(view);
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = [gl.clientWidth, gl.clientHeight];
    for (const c of [gl, fx]) {
      c.width = Math.round(size[0] * dpr);
      c.height = Math.round(size[1] * dpr);
    }
    cam.set_viewport(size[0], size[1], dpr);
    dirty = true;
  }

  // ---- UI.
  for (const v of canvasPreset.views) {
    const b = document.createElement('button');
    b.textContent = v.label;
    b.dataset.id = v.id;
    b.addEventListener('click', () => applyView(v));
    $('views').append(b);
  }
  $('fit').addEventListener('click', () => fit(true));
  $('findme').addEventListener('click', findMe);
  // "Find me": centre the active frontier (or the last selection).
  function findMe() {
    const id = model.focus?.id ?? selected;
    if (id) select(id, true);
  }
  $('reload').addEventListener('click', reload);

  function toast(text) {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  const deltaText = (d) => d
    ? `+${d[0]} added · −${d[1]} removed · ${d[2]} moved · ${d[3]} unchanged · ${d[4]} visibility`
    : 'first solve';

  async function reload() {
    try {
      const next = await data('snapshot', './snapshot.json');
      previous = await optional('previous', './snapshot.prev.json');
      overlay = await optional('presentation', './presentation.json');
      snapshot = next;
      loadGraph();
      reprint();
      renderSlip();
      toast(`Re-solved: ${deltaText(lastDelta)}`);
    } catch (e) {
      toast(`Reload failed: ${e.message}`);
    }
  }
  function select(id, glide = false) {
    selected = id;
    reprint();
    if (id && glide) {
      const p = placement(id);
      if (p) {
        // Centre the station, then zoom straight in to reading scale.
        cam.look_at(p[2] + 80, p[3]);
        zoom.reset();
        if (cam.zoom() < 0.85) zoom.to(0.85);
      }
    }
    refreshFocus();
    renderSlip();
  }

  function el(tag, props = {}, ...kids) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids.filter((k) => k != null));
    return e;
  }
  const STATE_WORD = { settled: 'Settled', active: 'Active', uncommitted: 'Uncommitted' };
  const stationButton = (id) => el('button', {
    textContent: stations.get(id)?.name ?? id, title: id, onclick: () => select(id, true),
  });
  function renderSlip() {
    const slip = $('slip');
    slip.replaceChildren();
    if (!selected) {
      // The return visit (01-product) and a synchronized text outline (06-map).
      slip.append(
        el('div', { className: 'kicker', textContent: `Return visit · ${snapshot.project} · ${model.scope}` }),
        el('h2', { textContent: model.focus ? model.focus.name : 'Idle' }),
      );
      const qa = el('dl', { className: 'qa' });
      for (const item of model.firstMinute) {
        const dd = el('dd', { className: item.unknown ? 'unknown' : '' }, item.a);
        if (item.subject && stations.has(item.subject)) dd.append(' ', stationButton(item.subject));
        if (item.list?.length) dd.append(el('ul', {}, ...item.list.map((x) => el('li', { textContent: x.text }))));
        qa.append(el('dt', { textContent: item.q }), dd);
      }
      slip.append(qa);
      const outline = el('div', { className: 'outline' });
      for (const r of model.routes) {
        outline.append(el('div', { className: 'kicker', textContent: `Route · ${r.name}` }),
          el('ul', {}, ...r.stations.map((id) => {
            const st = stations.get(id);
            return el('li', {}, el('span', { className: `dot ${st.state}`, ariaHidden: 'true' }), stationButton(id),
              el('span', { className: 'muted', textContent: ` ${STATE_WORD[st.state]}${st.indicator === 'ready' ? ' · ready' : ''}${st.interchange ? ' · interchange' : ''}` }));
          })));
      }
      slip.append(el('div', { className: 'kicker sep', textContent: 'Outline' }), outline);
    } else {
      const st = stations.get(selected);
      slip.append(
        el('div', { className: 'kicker', textContent: `Station · ${routeName(st.route)} · ${st.id}` }),
        el('h2', { textContent: st.name }, ' ', el('span', { className: `chip ${st.state}`, textContent: STATE_WORD[st.state] })),
        el('p', { textContent: st.outcome }),
        el('div', { className: 'kicker', textContent: 'Condition' }),
        el('p', { textContent: st.state === 'uncommitted'
          ? (st.missing.length ? `Waiting on ${st.missing.map((id) => stations.get(id).name).join(', ')}.` : 'Dependency-ready. Starting it still needs the project\'s normal activation.')
          : st.state === 'active' ? 'Active frontier: the one capability open for detailed work.'
            : 'Settled: Lattice records this transition. Evidence is shown separately and is not recorded here.' }),
      );
      if (st.interchange) {
        slip.append(el('p', { textContent: `Interchange: joins ${st.needs.length} prerequisites${st.joinsFrom.length ? `, including from ${st.joinsFrom.map(routeName).join(', ')}` : ''}.` }));
      }
      if (st.needs.length) {
        slip.append(el('div', { className: 'kicker', textContent: 'Needs' }), el('div', { className: 'links' }, ...st.needs.map(stationButton)));
      }
      if (st.unlocks.length) {
        slip.append(el('div', { className: 'kicker', textContent: `Unlocks${st.immediate.length ? ` · ${st.immediate.length} immediately` : ''}` }),
          el('div', { className: 'links' }, ...st.unlocks.map(stationButton)));
      }
      if (st.frontier) {
        const f = st.frontier;
        slip.append(el('div', { className: 'kicker', textContent: `Done when · ${f.donePredicates.length} predicates` }),
          el('ol', {}, ...f.donePredicates.map((t) => el('li', { textContent: t }))));
        if (f.loadBearing.length) slip.append(el('div', { className: 'kicker', textContent: 'Load-bearing seams' }), el('ul', {}, ...f.loadBearing.map((t) => el('li', { textContent: t }))));
        if (f.provisional.length) slip.append(el('div', { className: 'kicker', textContent: 'Provisional seams' }), el('ul', {}, ...f.provisional.map((t) => el('li', { textContent: t }))));
        slip.append(el('p', { className: 'muted', textContent: 'Zoom in to Work detail to see this printed beside the station.' }));
      }
      slip.append(el('div', { className: 'meta' },
        el('div', { textContent: `Name source: ${st.nameSource === 'overlay' ? 'presentation overlay' : 'derived from the outcome'}` }),
        el('div', { textContent: `Route source: ${model.routeSource}` })));
      slip.append(el('div', { className: 'row' }, el('button', { textContent: 'Back to return visit', onclick: () => select(null) })));
    }
    slip.append(el('div', { className: 'meta' },
      el('div', { textContent: `Snapshot ${snapshot.source.commit ?? 'unversioned'} · read ${snapshot.source.readAt.slice(0, 16).replace('T', ' ')}` }),
      el('div', { textContent: `Detail level: ${LEVELS.find((l) => l.id === level).label}` }),
      el('div', { textContent: `Last solve: ${deltaText(lastDelta)}` })));
  }

  // ---- Pointer and keyboard.
  let drag = null;
  const local = (e) => {
    const r = gl.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  gl.addEventListener('contextmenu', (e) => e.preventDefault());
  gl.addEventListener('pointerdown', (e) => {
    gl.setPointerCapture(e.pointerId);
    const [x, y] = local(e);
    drag = { x, y, x0: x, y0: y, tilt: e.shiftKey || e.button === 2, moved: false };
    gl.classList.add('dragging');
  });
  gl.addEventListener('pointermove', (e) => {
    const [x, y] = local(e);
    if (!drag) {
      const p = cam.screen_to_plane(x, y);
      gl.classList.toggle('over', !!(p && session.pick_station(p[0], p[1])));
      return;
    }
    if (Math.hypot(x - drag.x0, y - drag.y0) > 4) drag.moved = true;
    if (drag.tilt) {
      if (view.projection !== 'perspective') applyView(canvasPreset.views.find((v) => v.projection === 'perspective'));
      const [lo, hi] = tune.pitchRangeDegrees;
      pitch = Math.max(lo, Math.min(hi, pitch + (y - drag.y) * 0.25));
      cam.set_view(true, pitch, view.yawDegrees, view.rollDegrees);
      refreshFocus();
    } else {
      cam.pan_by(drag.x, drag.y, x, y);
    }
    drag.x = x;
    drag.y = y;
    dirty = true;
  });
  const endDrag = (e) => {
    if (!drag) return;
    gl.classList.remove('dragging');
    if (!drag.moved && e.type === 'pointerup') {
      const p = cam.screen_to_plane(drag.x, drag.y);
      select(p ? session.pick_station(p[0], p[1]) ?? null : null);
    }
    drag = null;
  };
  gl.addEventListener('pointerup', endDrag);
  gl.addEventListener('pointercancel', endDrag);
  let wheelAcc = 0;
  gl.addEventListener('wheel', (e) => {
    e.preventDefault();
    // The pointer aims the zoom for the Cursor / Recentre anchors; with the
    // Centre anchor it is ignored and the zoom stays straight.
    const pointer = local(e);
    const k = e.deltaMode === 1 ? 0.05 : 0.0015;
    if (zoom.motion === 'stepped') {
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) < 40) return;
      zoom.by(wheelAcc < 0 ? 2 : 0.5, pointer);
      wheelAcc = 0;
    } else {
      zoom.by(Math.exp(-e.deltaY * k), pointer);
    }
  }, { passive: false });
  gl.addEventListener('dblclick', () => fit(true));
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return;
    const v = canvasPreset.views[Number(e.key) - 1];
    if (v) applyView(v);
    else if (e.key === 'f' || e.key === 'F') fit(true);
    else if ((e.key === 'r' || e.key === 'R') && !$('reload').hidden) reload();
    else if (e.key === 'Escape') select(null);
    else if (e.key === 'h' || e.key === 'H') findMe();
    else if (e.key === '=' || e.key === '+') zoom.by(1.6);
    else if (e.key === '-' || e.key === '_') zoom.by(1 / 1.6);
  });
  new ResizeObserver(resize).observe(gl);

  // ---- Frame loop: the canvas redraws when the camera changes; trains move
  // along active routes every frame using the core's arc-length sampling.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    zoom.tick(now);
    // Readable-scale detail (06-map): re-print the ink when the level changes.
    const nextLevel = levelFor(cam.zoom());
    if (nextLevel !== level) {
      level = nextLevel;
      reprint();
      renderSlip();
    }
    if (dirty) {
      paper.render({
        basis: cam.ray_basis(), dpr, voidColor: palette.canvas,
        grid: { ...canvasPreset.canvas.grid, color: palette.route },
        focusEnabled: cam.focus_enabled(), lutRange,
      });
      dirty = false;
    }
    fxc.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxc.clearRect(0, 0, size[0], size[1]);
    if (!reduceMotion) drawTrains(now / 1000);
    requestAnimationFrame(frame);
  }
  function drawTrains(t) {
    const routes = layout.routeMeta.length / 5;
    for (let r = 0; r < routes; r++) {
      const to = stations.get(layout.endpoints[2 * r + 1]);
      if (!to || to.state !== 'active') continue;
      const len = layout.routeMeta[r * 5 + 4];
      const d = (t * 70 + r * 97) % (len + 120) - 60;
      if (d < 0 || d > len) continue;
      const smp = session.route_sample(r, d);
      const pj = cam.project(smp[0], smp[1]);
      if (!pj) continue;
      const blur = cam.focus_enabled() ? cam.blur_at_depth(pj[2]) ?? 0 : 0;
      fxc.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none';
      const rad = Math.max(1.5, 6 * pj[3]);
      // A vehicle: void-filled dot ringed in map ink, like a local stop.
      fxc.beginPath();
      fxc.arc(pj[0], pj[1], rad, 0, Math.PI * 2);
      fxc.fillStyle = palette.css('canvas');
      fxc.fill();
      fxc.lineWidth = Math.max(1, 2.5 * pj[3]);
      fxc.strokeStyle = palette.css('text');
      fxc.stroke();
    }
    fxc.filter = 'none';
  }

  // ---- Zoom styles: every variant is straight (target fixed at centre).
  zoom = createZoom(cam, {
    min: tune.zoomRange[0], max: tune.zoomRange[1],
    viewPitch: () => pitch, view: () => view,
    onChange: () => { if (view.focusEnabled) refreshFocus(); dirty = true; },
  });
  function segmented(container, options, current, onPick) {
    container.replaceChildren();
    for (const [id, o] of Object.entries(options)) {
      const b = document.createElement('button');
      b.textContent = o.label;
      b.title = o.note;
      b.setAttribute('aria-pressed', String(id === current));
      b.addEventListener('click', () => {
        onPick(id);
        for (const x of container.children) x.setAttribute('aria-pressed', String(x === b));
        describeZoom();
      });
      container.append(b);
    }
  }
  function describeZoom() {
    $('zoom-note').textContent = `${ZOOM_ANCHORS[zoom.anchor].note} ${ZOOM_MODES[zoom.mode].note} ${ZOOM_MOTIONS[zoom.motion].note}`
      + (cam.perspective() || zoom.mode === 'lens' ? '' : ' (In plan view all modes magnify the same way.)');
  }
  const zq = new URLSearchParams(location.search);
  if (ZOOM_MODES[zq.get('zoom')]) zoom.setMode(zq.get('zoom'));
  if (ZOOM_MOTIONS[zq.get('motion')]) zoom.setMotion(zq.get('motion'));
  if (ZOOM_ANCHORS[zq.get('anchor')]) zoom.setAnchor(zq.get('anchor'));
  segmented($('zoom-anchors'), ZOOM_ANCHORS, zoom.anchor, (id) => zoom.setAnchor(id));
  segmented($('zoom-modes'), ZOOM_MODES, zoom.mode, (id) => { zoom.setMode(id); zoom.reset(); });
  segmented($('zoom-motions'), ZOOM_MOTIONS, zoom.motion, (id) => zoom.setMotion(id));
  $('zoom-in').addEventListener('click', () => zoom.by(1.6));
  $('zoom-out').addEventListener('click', () => zoom.by(1 / 1.6));
  $('zoom-demo').addEventListener('click', () => {
    // Pull out four times, hold, then return: compare variants side by side.
    zoom.reset();
    const start = cam.zoom();
    zoom.to(start / 4);
    setTimeout(() => zoom.to(start), 1300);
  });
  for (const b of $('views').children) b.addEventListener('click', describeZoom);
  describeZoom();

  $('project').textContent = snapshot.project;
  document.title = `${snapshot.project} · Lattice Chain`;
  resize();
  loadGraph();
  reprint();
  // Open with the active station near the centre at route scale (06-map).
  openView();
  // Deep links: ?view=perspective|focus&select=<id>&zoomto=<n>
  const q = new URLSearchParams(location.search);
  if (q.get('select') && stations.has(q.get('select'))) select(q.get('select'), true);
  const linked = canvasPreset.views.find((v) => v.id === q.get('view'));
  if (linked) applyView(linked);
  if (Number(q.get('zoomto')) > 0) { const m = zoom.motion; zoom.setMotion('instant'); zoom.to(Number(q.get('zoomto'))); zoom.setMotion(m); }
  level = levelFor(cam.zoom());
  reprint();
  describeZoom();
  renderSlip();
  requestAnimationFrame(frame);
  window.chainDebug = { session, cam, model: () => model };
}
