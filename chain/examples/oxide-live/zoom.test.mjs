// Every zoom variant must be straight: the world point under the viewport
// centre never moves, yaw and roll never change, and the requested
// magnification is reached. Runs against the real wasm camera.
// bun examples/oxide-live/zoom.test.mjs (after bindings/build.mjs)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createZoom, ZOOM_ANCHORS, ZOOM_MODES, ZOOM_MOTIONS } from './zoom.mjs';

const chain = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const wasm = await import(join(chain, 'bindings/pkg/lattice_chain_wasm.js'));
wasm.initSync({ module: readFileSync(join(chain, 'bindings/pkg/lattice_chain_wasm_bg.wasm')) });

const W = 1400, H = 900;
let checks = 0;
const fail = (m) => { console.error('FAIL', m); process.exit(1); };
const near = (a, b, m, tol = 1e-6) => { checks++; if (!(Math.abs(a - b) <= tol)) fail(`${m}: ${a} vs ${b}`); };
const view = { yawDegrees: 0, rollDegrees: 0 };

for (const perspective of [false, true]) {
  for (const mode of Object.keys(ZOOM_MODES)) {
    for (const motion of Object.keys(ZOOM_MOTIONS)) {
      const cam = new wasm.ChainCamera(W, H, 2, 1220, 1, 1, 100000);
      cam.look_at(155, 1344);
      cam.set_view(perspective, perspective ? 48 : 0, 0, 0);
      const pitch = perspective ? 48 : 0;
      const zoom = createZoom(cam, { min: 0.125, max: 8, viewPitch: () => pitch, view: () => view, onChange() {} });
      zoom.setMode(mode);
      zoom.setMotion(motion);
      const name = `${perspective ? 'persp' : 'plan'}/${mode}/${motion}`;
      const focal = cam.distance() * cam.zoom();
      for (const goal of [0.25, 0.125, 1, 4, 1]) {
        zoom.to(goal);
        let t = performance.now();
        for (let f = 0; f < 600 && zoom.tick(t); f++) {
          t += 1000 / 60;
          const c = cam.screen_to_plane(W / 2, H / 2);
          near(c[0], 155, `${name} centre x during zoom to ${goal}`, 1e-6);
          near(c[1], 1344, `${name} centre y during zoom to ${goal}`, 1e-6);
          const b = cam.ray_basis();
          near(b[4], 0, `${name} no roll/yaw: right vector stays horizontal`, 1e-12);
          near(b[5], 0, `${name} right vector has no depth component`, 1e-12);
        }
        near(cam.zoom(), goal, `${name} reaches ${goal}`, motion === 'spring' ? 2e-3 : 1e-9);
        if (perspective && mode !== 'lens') near(cam.distance() * cam.zoom(), focal, `${name} keeps focal length`, 1e-6);
      }
      if (perspective && mode === 'crane') {
        zoom.setMotion('instant');
        zoom.to(0.125);
        near(cam.ray_basis()[8], 0, 'crane is straight down at minimum zoom (down vector flat)', 1e-9);
      }
    }
  }
}
// ---- Pointer anchors (wheel/trackpad).
// Below the horizon in every tested pose, so the pointer ray always meets the plane.
const P = [1100, 650];
for (const perspective of [false, true]) {
  for (const mode of Object.keys(ZOOM_MODES)) {
    for (const motion of ['smooth', 'spring', 'instant']) {
      const setup = (anchor) => {
        const cam = new wasm.ChainCamera(W, H, 2, 1220, 0.5, 1, 100000);
        cam.look_at(155, -1344);
        cam.set_view(perspective, perspective ? 48 : 0, 0, 0);
        const zoom = createZoom(cam, { min: 0.125, max: 8, viewPitch: () => (perspective ? 48 : 0), view: () => view, onChange() {} });
        zoom.setMode(mode);
        zoom.setMotion(motion);
        zoom.setAnchor(anchor);
        return { cam, zoom };
      };
      const run = (cam, zoom, goal, each) => {
        zoom.to(goal, P);
        let t = performance.now();
        if (motion === 'instant') { each(); return; }
        for (let f = 0; f < 600 && zoom.tick(t); f++) { t += 1000 / 60; each(); }
      };
      const name = `${perspective ? 'persp' : 'plan'}/${mode}/${motion}`;
      const noTwist = (cam, m) => { const b = cam.ray_basis(); near(b[4], 0, m, 1e-12); near(b[5], 0, m, 1e-12); };

      // Cursor: the world point under the pointer never moves.
      {
        const { cam, zoom } = setup('cursor');
        const w0 = cam.screen_to_plane(P[0], P[1]);
        for (const goal of [2, 0.25, 1]) {
          run(cam, zoom, goal, () => {
            const w = cam.screen_to_plane(P[0], P[1]);
            near(w[0], w0[0], `${name} cursor x pinned`, 1e-5);
            near(w[1], w0[1], `${name} cursor y pinned`, 1e-5);
            noTwist(cam, `${name} cursor no twist`);
          });
        }
      }
      // Recentre: the target travels in a straight line toward the anchored point.
      {
        const { cam, zoom } = setup('recentre');
        const a = cam.screen_to_plane(P[0], P[1]);
        const t0 = cam.target();
        let last = Math.hypot(a[0] - t0[0], a[1] - t0[1]);
        run(cam, zoom, 4, () => {
          const t = cam.target();
          const cross = (a[0] - t0[0]) * (t[1] - t0[1]) - (a[1] - t0[1]) * (t[0] - t0[0]);
          near(cross / last, 0, `${name} recentre path is straight`, 1e-6);
          const dist = Math.hypot(a[0] - t[0], a[1] - t[1]);
          checks++; if (dist > last + 1e-6) fail(`${name} recentre moves away from anchor`);
          last = dist;
          noTwist(cam, `${name} recentre no twist`);
        });
        const left = Math.hypot(a[0] - cam.target()[0], a[1] - cam.target()[1]) / Math.hypot(a[0] - t0[0], a[1] - t0[1]);
        checks++; if (motion !== 'spring' && Math.abs(left - (4 / 0.5) ** -2.2) > 1e-6) fail(`${name} recentre closes the expected share (${left})`);
      }
      // Recentre in: zooming out stays centred.
      {
        const { cam, zoom } = setup('recentreIn');
        const c0 = cam.screen_to_plane(W / 2, H / 2);
        run(cam, zoom, 0.25, () => {
          const c = cam.screen_to_plane(W / 2, H / 2);
          near(c[0], c0[0], `${name} recentreIn out keeps centre x`, 1e-6);
          near(c[1], c0[1], `${name} recentreIn out keeps centre y`, 1e-6);
        });
      }
    }
  }
}
console.log(`PASS: ${checks} zoom checks (${Object.keys(ZOOM_MODES).length} modes × ${Object.keys(ZOOM_MOTIONS).length} motions × plan/perspective, ${Object.keys(ZOOM_ANCHORS).length} anchors)`);

// Engaging crane never jumps the tilt: the first frame keeps the view's pose.
{
  const cam = new wasm.ChainCamera(W, H, 2, 1220, 0.5, 1, 100000);
  cam.set_view(true, 48, 0, 0);
  const before = Array.from(cam.ray_basis());
  const zoom = createZoom(cam, { min: 0.125, max: 8, viewPitch: () => 48, view: () => view, onChange() {} });
  zoom.setMode('crane');
  zoom.to(0.5 * 1.0001);
  zoom.tick(performance.now());
  const after = cam.ray_basis();
  for (const i of [6, 7, 8]) near(after[i], before[i], `crane engages without a tilt jump (${i})`, 1e-3);
  console.log('PASS: crane engages without a tilt jump');
}
