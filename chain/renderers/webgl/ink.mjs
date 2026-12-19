// Map ink: paints a solved Chain layout onto a transparent Canvas 2D layer in
// world units, following the visual grammar in the evolution proposal
// (evolution/project-intelligence/06-map.md):
// - labelled route tracks whose colour carries meaning: each segment takes
//   the semantic role of the work it leads into (owner directive, extending
//   06-map's "completed segments use the settled token"), drawn SEPTA-style
//   with a lighter centre stripe from the same colour family;
// - stations: the centre shows stored state (hollow / dot + "Active" /
//   filled + check), a ring shows attention, a separate outline shows focus;
// - interchanges are labelled joins; crossings keep a gap and imply nothing;
// - direction markers point from prerequisite to dependent;
// - detail depends on the readable scale (network, route, station, detail).
// Positions, segments, station parts and colours all come from the Rust core
// through the wasm package; this module only paints. Provisional (Phase 6).

const ROLE_NAMES = ['canvas', 'text', 'route', 'uncommitted', 'active', 'settled', 'decision', 'blocked', 'review', 'focus'];

/** Readable-scale levels (06-map "How much to reveal"), by camera zoom. */
export const LEVELS = [
  { id: 'network', label: 'Network', min: 0 },
  { id: 'route', label: 'Route', min: 0.42 },
  { id: 'station', label: 'Station', min: 0.85 },
  { id: 'detail', label: 'Work detail', min: 1.45 },
];
export function levelFor(zoom) {
  let level = LEVELS[0];
  for (const l of LEVELS) if (zoom >= l.min) level = l;
  return level.id;
}

/** Convert a core palette (RGBA8 × 10) into colours by role name. */
export function paletteFromCore(rgba) {
  const out = {};
  ROLE_NAMES.forEach((name, i) => {
    out[name] = [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]];
  });
  const rgb = (role) => (typeof role === 'number' ? out[ROLE_NAMES[role]] : out[role]);
  out.css = (role, alpha = 1) => {
    const c = rgb(role);
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
  };
  /** Same-family tint toward white (the printed map's centre stripe). */
  out.tint = (role, amount) => {
    const c = rgb(role).map((v) => Math.round(v + (255 - v) * amount));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  return out;
}

/** World rectangle covering the map, plus room on the right for the work-detail card. */
export function inkRect(bounds, pad, cardWidth = 0) {
  const [x0, y0, x1, y1] = bounds;
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad + cardWidth, h: y1 - y0 + 2 * pad };
}

const SANS = 'Roboto, Inter, system-ui, sans-serif';
const STATE_WORD = { settled: 'Settled', active: 'Active', uncommitted: 'Uncommitted' };

/**
 * Paint the map. `scene` fields:
 *  rect, scale, palette, level, line {track, link, casing}, dash,
 *  ids, placements (stride 10), endpoints, routeMeta (stride 5),
 *  segments (stride 6), sample(routeIndex, distance) -> [x, y, tx, ty, d],
 *  routeRole(index) -> semantic role name for that segment,
 *  stations Map(id -> interpreted station), routes [{id, name}],
 *  partsFor(station, focused) -> Float64Array (stride 6),
 *  labelOffset [x, y], labelWidth, selected id, card {x, width}.
 */
export function drawInk(canvas, scene) {
  const { rect, scale, palette: pal, line, level } = scene;
  canvas.width = Math.ceil(rect.w * scale);
  canvas.height = Math.ceil(rect.h * scale);
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.setTransform(scale, 0, 0, scale, -rect.x * scale, -rect.y * scale);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  const routes = scene.routeMeta.length / 5;
  const isTrack = (r) => scene.routeMeta[r * 5] === 0; // ownership = route track
  const planned = (r) => scene.routeMeta[r * 5 + 1] === 1;
  const width = (r) => (isTrack(r) ? line.track : line.link);

  // 1. Void casing for every path, so crossings show a gap (no relationship).
  for (let r = 0; r < routes; r++) {
    tracePath(c, scene.segments, scene.routeMeta[r * 5 + 2], scene.routeMeta[r * 5 + 3]);
    c.setLineDash([]);
    c.strokeStyle = pal.css('canvas');
    c.lineWidth = width(r) + 2 * line.casing;
    c.stroke();
  }
  // 2. Transfer links (prerequisites across routes), then route tracks on top.
  for (const pass of [false, true]) {
    for (let r = 0; r < routes; r++) {
      if (isTrack(r) !== pass) continue;
      tracePath(c, scene.segments, scene.routeMeta[r * 5 + 2], scene.routeMeta[r * 5 + 3]);
      const role = scene.routeRole(r);
      c.strokeStyle = pal.css(role);
      c.lineWidth = planned(r) ? width(r) * 0.6 : width(r);
      c.setLineDash(planned(r) ? scene.dash : []);
      c.stroke();
      c.setLineDash([]);
      if (isTrack(r) && !planned(r)) {
        c.strokeStyle = pal.tint(role, 0.45);
        c.lineWidth = width(r) * 0.3;
        c.stroke();
      }
    }
  }
  // 3. Direction markers: chevrons from prerequisite toward dependent.
  for (let r = 0; r < routes; r++) {
    const len = scene.routeMeta[r * 5 + 4];
    const count = Math.max(1, Math.floor(len / 260));
    for (let k = 1; k <= count; k++) {
      const s = scene.sample(r, (len * k) / (count + 1));
      chevron(c, s[0], s[1], s[2], s[3], isTrack(r) ? 5 : 4, pal.css('canvas'), isTrack(r) ? 2.4 : 1.8);
    }
  }
  // 4. Route names printed along their tracks (network and route levels).
  if (level === 'network' || level === 'route') drawRouteNames(c, scene);

  // 5. Stations.
  const n = scene.ids.length;
  for (let i = 0; i < n; i++) {
    const row = scene.placements.subarray(i * 10, i * 10 + 10);
    if (!row[8]) continue;
    const id = scene.ids[i];
    const st = scene.stations.get(id);
    drawStation(c, scene, st, row[2], row[3], id === scene.selected);
  }

  // 6. Work detail card for the frontier.
  if (level === 'detail') {
    for (let i = 0; i < n; i++) {
      const st = scene.stations.get(scene.ids[i]);
      if (!st.frontier) continue;
      const row = scene.placements.subarray(i * 10, i * 10 + 10);
      drawWorkCard(c, scene, st, row[2], row[3]);
    }
  }
}

function drawStation(c, scene, st, cx, cy, focused) {
  const { palette: pal, level } = scene;
  const parts = scene.partsFor(st, focused);
  const ring = parts[2] >= 0 ? parts[0] + parts[3] / 2 : parts[0];

  // Interchange: an explicit, labelled join, drawn as a larger ink-ringed plate.
  const plate = ring + (st.interchange ? 8 : 3.5);
  c.beginPath();
  c.arc(cx, cy, plate, 0, Math.PI * 2);
  c.fillStyle = pal.css('canvas');
  c.fill();
  c.lineWidth = st.interchange ? 4 : 3;
  c.strokeStyle = pal.css('text');
  c.stroke();

  for (let p = 0; p < parts.length; p += 6) {
    const [radius, fill, stroke, width, alpha] = parts.subarray(p, p + 5);
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    if (fill >= 0) { c.fillStyle = pal.css(fill, alpha); c.fill(); }
    if (stroke >= 0) { c.strokeStyle = pal.css(stroke, alpha); c.lineWidth = width; c.stroke(); }
  }
  // Non-colour cue for settled: a check in the filled centre.
  if (st.state === 'settled') {
    c.beginPath();
    c.moveTo(cx - 4.5, cy + 0.5);
    c.lineTo(cx - 1.2, cy + 3.8);
    c.lineTo(cx + 5, cy - 3.6);
    c.strokeStyle = pal.css('canvas');
    c.lineWidth = 2.4;
    c.stroke();
  }

  const lx = cx + scene.labelOffset[0];
  const ly = cy + scene.labelOffset[1];
  c.textBaseline = 'alphabetic';
  if (level === 'network') {
    // Only the reader's position is named at network scale.
    if (st.state === 'active') {
      c.fillStyle = pal.css('text');
      c.font = `900 72px ${SANS}`;
      c.fillText(st.name, lx, ly + 50);
      c.font = `700 40px ${SANS}`;
      c.fillStyle = pal.css('active');
      c.fillText('ACTIVE · YOU ARE HERE', lx, ly + 100);
    }
    return;
  }
  c.fillStyle = pal.css('text');
  c.font = `700 19px ${SANS}`;
  c.fillText(st.name, lx, ly + 16);
  // State word in its colour (text, not just hue).
  c.font = `700 12px ${SANS}`;
  c.fillStyle = pal.css(st.state);
  const word = STATE_WORD[st.state].toUpperCase();
  let y = ly + 34;
  c.fillText(word, lx, y);
  let x = lx + c.measureText(word).width + 8;
  c.fillStyle = pal.css('text', 0.6);
  if (st.interchange) {
    // Name the join; the joining routes are listed when the station is inspected.
    const t = st.joinsFrom.length ? `INTERCHANGE · ${st.joinsFrom.length + 1} ROUTES` : 'JOIN';
    c.fillText(t, x, y);
  } else if (st.indicator === 'ready' || st.indicator === 'waiting on prerequisites') {
    c.fillText(st.indicator.toUpperCase(), x, y);
  }
  if (level === 'station' || level === 'detail') {
    c.font = `500 11px "JetBrains Mono", ui-monospace, monospace`;
    c.fillStyle = pal.css('text', 0.5);
    y += 15;
    c.fillText(st.id, lx, y);
    c.font = `400 12.5px ${SANS}`;
    c.fillStyle = pal.css('text', 0.82);
    wrap(c, st.outcome, scene.labelWidth, 2).forEach((t) => { y += 15; c.fillText(t, lx, y); });
  }
}

function drawRouteNames(c, scene) {
  const { palette: pal, level } = scene;
  const routes = scene.routeMeta.length / 5;
  const done = new Set();
  // Longest track segment of each route carries its name, set along the line.
  const best = new Map();
  for (let r = 0; r < routes; r++) {
    if (scene.routeMeta[r * 5] !== 0) continue;
    const to = scene.stations.get(scene.endpoints[2 * r + 1]);
    const len = scene.routeMeta[r * 5 + 4];
    if (!best.has(to.route) || len > best.get(to.route).len) best.set(to.route, { r, len });
  }
  // Routes with a single station still get a name beside that station.
  const size = level === 'network' ? 64 : 15;
  c.font = `900 ${size}px ${SANS}`;
  c.textBaseline = 'middle';
  for (const [route, { r, len }] of best) {
    const s = scene.sample(r, len / 2);
    const name = scene.routeName(route).toUpperCase();
    c.save();
    c.translate(s[0], s[1]);
    let a = Math.atan2(s[3], s[2]);
    if (a > Math.PI / 2 || a < -Math.PI / 2) a += Math.PI; // keep text upright
    c.rotate(a);
    const w = c.measureText(name).width;
    const offset = -(scene.line.track / 2 + size * 0.75 + 6);
    c.fillStyle = pal.css('canvas');
    c.fillRect(-w / 2 - 6, offset - size * 0.65, w + 12, size * 1.3);
    c.fillStyle = pal.css('route');
    c.fillText(name, -w / 2, offset);
    c.restore();
    done.add(route);
  }
  for (const route of scene.routes) {
    if (done.has(route.id)) continue;
    const first = route.stations.map((id) => scene.ids.indexOf(id)).find((i) => i >= 0);
    if (first === undefined) continue;
    const row = scene.placements.subarray(first * 10, first * 10 + 10);
    c.fillStyle = pal.css('route');
    c.fillText(route.name.toUpperCase(), row[2] - 24 - c.measureText(route.name.toUpperCase()).width, row[3]);
  }
  c.textBaseline = 'alphabetic';
}

function drawWorkCard(c, scene, st, cx, cy) {
  const { palette: pal, card } = scene;
  const f = st.frontier;
  const x = card.x;
  const w = card.width;
  const pad = 22;
  // Measure first so the card is drawn once at its real height.
  const lines = [];
  c.font = `400 14px ${SANS}`;
  f.donePredicates.forEach((t, i) => lines.push({ kind: 'item', n: i + 1, text: wrap(c, t, w - pad * 2 - 34, 4) }));
  const seams = [...f.loadBearing.map((t) => ({ t, k: 'Load-bearing' })), ...f.provisional.map((t) => ({ t, k: 'Provisional' }))];
  const seamLines = seams.map((s) => ({ k: s.k, text: wrap(c, s.t, w - pad * 2, 3) }));
  let h = pad + 22 + 34 + 26;
  for (const l of lines) h += l.text.length * 19 + 12;
  h += seamLines.length ? 34 : 0;
  for (const s of seamLines) h += 16 + s.text.length * 19 + 10;
  h += pad;
  const y = cy - Math.min(h / 2, 160);

  // Leader from the station to the card.
  c.strokeStyle = pal.css('text', 0.5);
  c.lineWidth = 2;
  c.setLineDash([6, 6]);
  c.beginPath();
  c.moveTo(cx + scene.labelOffset[0] + scene.labelWidth + 10, cy);
  c.lineTo(x, cy);
  c.stroke();
  c.setLineDash([]);

  c.fillStyle = 'rgba(244,243,238,0.96)';
  c.strokeStyle = pal.css('text');
  c.lineWidth = 2.5;
  c.beginPath();
  c.rect(x, y, w, h);
  c.fill();
  c.stroke();
  c.fillStyle = pal.css('text');
  c.fillRect(x, y, w, 34);
  c.fillStyle = pal.css('canvas');
  c.font = `700 13px ${SANS}`;
  c.textBaseline = 'middle';
  c.fillText(`WORK DETAIL · ${st.id} · ACTIVE FRONTIER`, x + pad, y + 17);
  c.textBaseline = 'alphabetic';
  let ty = y + 34 + 30;
  c.fillStyle = pal.css('text');
  c.font = `900 22px ${SANS}`;
  c.fillText(`${st.name}: done when`, x + pad, ty);
  ty += 22;
  c.font = `400 14px ${SANS}`;
  for (const l of lines) {
    c.beginPath();
    c.arc(x + pad + 11, ty + 8, 11, 0, Math.PI * 2);
    c.fillStyle = pal.css('canvas');
    c.fill();
    c.strokeStyle = pal.css('active');
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = pal.css('text');
    c.font = `700 11px ${SANS}`;
    c.textAlign = 'center';
    c.fillText(String(l.n), x + pad + 11, ty + 12);
    c.textAlign = 'left';
    c.font = `400 14px ${SANS}`;
    l.text.forEach((t, k) => c.fillText(t, x + pad + 34, ty + 14 + k * 19));
    ty += l.text.length * 19 + 12;
  }
  if (seamLines.length) {
    ty += 14;
    c.font = `700 11px ${SANS}`;
    c.fillStyle = pal.css('text', 0.55);
    c.fillText('SEAMS', x + pad, ty);
    ty += 8;
  }
  for (const s of seamLines) {
    ty += 16;
    c.font = `700 12px ${SANS}`;
    c.fillStyle = pal.css('text', 0.7);
    c.fillText(s.k, x + pad, ty);
    c.font = `400 14px ${SANS}`;
    c.fillStyle = pal.css('text');
    s.text.forEach((t, k) => c.fillText(t, x + pad, ty + 19 * (k + 1)));
    ty += s.text.length * 19 + 10;
  }
}

function chevron(c, x, y, tx, ty, size, color, width) {
  const nx = -ty;
  const ny = tx;
  c.beginPath();
  c.moveTo(x - tx * size + nx * size, y - ty * size + ny * size);
  c.lineTo(x + tx * size * 0.6, y + ty * size * 0.6);
  c.lineTo(x - tx * size - nx * size, y - ty * size - ny * size);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function tracePath(c, seg, first, count) {
  c.beginPath();
  for (let k = 0; k < count; k++) {
    const s = seg.subarray((first + k) * 6, (first + k) * 6 + 6);
    if (s[0] === 0) {
      if (k === 0) c.moveTo(s[1], s[2]);
      c.lineTo(s[3], s[4]);
    } else {
      const [, cx, cy, r, a0, sweep] = s;
      if (k === 0) c.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
      c.arc(cx, cy, r, a0, a0 + sweep, sweep < 0);
    }
  }
}

function wrap(c, text, width, maxLines) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width <= width || !line) { line = next; continue; }
    lines.push(line);
    line = w;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  const consumed = lines.join(' ').split(/\s+/).length;
  if (consumed < words.length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && c.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    lines[lines.length - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}
