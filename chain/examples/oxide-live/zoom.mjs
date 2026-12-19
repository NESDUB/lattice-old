// Zoom transitions. No variant ever changes yaw or roll. With the `centre`
// anchor the camera target stays fixed at the viewport centre, so zooming
// never drifts sideways; the other anchors deliberately move the target in a
// straight line across the plane toward a point picked under the pointer. Magnification is the scale at the target, which is
// `cam.zoom()` in both projections. Motion is interpolated in log space so
// equal ratios take equal time. Camera maths stays in the Rust core; this
// module only chooses parameters over time.

/** How magnification is produced. */
export const ZOOM_MODES = {
  lens: {
    label: 'Lens',
    note: 'Fixed eye, longer or shorter focal length. Perspective stays constant.',
  },
  dolly: {
    label: 'Dolly',
    note: 'Fixed lens, eye moves straight along the view axis. Perspective deepens as you push in.',
  },
  crane: {
    label: 'Crane',
    note: 'Dolly that levels the tilt as you pull out, rising to a straight-down view, and tips back as you return.',
  },
};

/** Where the zoom is aimed. Pointer anchors apply to wheel/trackpad zoom;
 * buttons and keys always zoom about the centre. */
export const ZOOM_ANCHORS = {
  centre: {
    label: 'Centre',
    note: 'Zooms about the middle of the screen; the pointer is ignored.',
  },
  cursor: {
    label: 'Cursor',
    note: 'Zoom to cursor: the point under the pointer stays under the pointer (Figma, Google Maps).',
  },
  recentre: {
    label: 'Recentre',
    note: 'Zoom and recentre: the point under the pointer glides to the centre while you zoom, locked for the whole gesture.',
  },
  recentreIn: {
    label: 'Recentre in',
    note: 'Recentres on the pointer when zooming in; zooming out stays centred, so pulling back never veers.',
  },
};

// A gesture keeps its anchor until the wheel rests or the pointer moves away.
const GESTURE_IDLE_MS = 300;
const GESTURE_MOVE_PX = 24;
// Recentring progress per unit of log zoom: a 2x zoom closes ~78% of the gap.
const RECENTRE_RATE = 2.2;

/** How the change unfolds over time. */
export const ZOOM_MOTIONS = {
  smooth: { label: 'Smooth', note: 'Ease-in-out over 420 ms.' },
  spring: { label: 'Spring', note: 'Damped spring with a light settle.' },
  stepped: { label: 'Stepped', note: 'Snaps between power-of-two levels with a short ease.' },
  instant: { label: 'Instant', note: 'No animation, for comparison.' },
};

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * @param cam      ChainCamera (wasm)
 * @param opts     { min, max, viewPitch: () => degrees, view: () => preset view,
 *                   onChange: () => void }
 */
export function createZoom(cam, opts) {
  let mode = 'lens';
  let anchorMode = 'cursor';
  let anchor = null; // { screen: [x, y], world: [x, y], at: ms }
  let direction = 0; // sign of the requested change: +1 in, -1 out
  let motion = 'instant';
  let target = Math.log(cam.zoom());
  let tween = null;   // { from, to, start, duration, ease }
  let velocity = 0;   // spring, in log-zoom per second
  let focal = null;   // dolly/crane: fixed focal length (distance * zoom)
  let craneRef = null; // crane: log zoom at which the view's full tilt applies
  let last = null;

  const lo = Math.log(opts.min);
  const hi = Math.log(opts.max);
  const clamp = (x) => Math.min(hi, Math.max(lo, x));

  function apply(logZoom) {
    const before = Math.log(cam.zoom());
    const z = Math.exp(logZoom);
    const persp = cam.perspective();
    if (mode === 'lens' || !persp) {
      cam.set_zoom(z);
    } else {
      // Keep focal length: the eye moves along the view axis.
      focal ??= cam.distance() * cam.zoom();
      // Order matters: never pass through an invalid distance * zoom.
      cam.set_zoom(z);
      cam.set_distance(focal / z);
      if (mode === 'crane') {
        const v = opts.view();
        const base = opts.viewPitch();
        // Fully level at the minimum zoom, the view's full tilt at the zoom the
        // crane started from (and above), so engaging it never jumps.
        craneRef ??= Math.max(before, lo + 1e-6);
        const k = Math.min(1, Math.max(0, (logZoom - lo) / (craneRef - lo)));
        const s = k * k * (3 - 2 * k);
        cam.set_view(true, base * s, v.yawDegrees, v.rollDegrees);
      }
    }
    steer(logZoom - before);
    opts.onChange();
  }

  // Move the camera target straight across the plane after a zoom step.
  function steer(dLog) {
    if (!anchor || anchorMode === 'centre') return;
    const t = cam.target();
    if (anchorMode === 'cursor') {
      // Keep the anchored world point under the pointer (rays must hit the plane).
      const now = cam.screen_to_plane(anchor.screen[0], anchor.screen[1]);
      if (now) cam.look_at(t[0] + anchor.world[0] - now[0], t[1] + anchor.world[1] - now[1]);
      return;
    }
    // Judge by the requested direction, so a spring's settle cannot steer.
    if (anchorMode === 'recentreIn' && direction <= 0) return;
    if (dLog === 0) return;
    const k = 1 - Math.exp(-RECENTRE_RATE * Math.abs(dLog));
    cam.look_at(t[0] + (anchor.world[0] - t[0]) * k, t[1] + (anchor.world[1] - t[1]) * k);
  }

  function current() {
    return Math.log(cam.zoom());
  }

  // Capture (or keep) the gesture's anchor. A new anchor is taken when the
  // previous gesture has rested or the pointer has moved away from it.
  function aim(pointer) {
    if (!pointer || anchorMode === 'centre') { anchor = null; return; }
    const now = performance.now();
    if (anchor && now - anchor.at < GESTURE_IDLE_MS
      && Math.hypot(pointer[0] - anchor.screen[0], pointer[1] - anchor.screen[1]) < GESTURE_MOVE_PX) {
      anchor.at = now;
      return;
    }
    const world = cam.screen_to_plane(pointer[0], pointer[1]);
    anchor = world ? { screen: [...pointer], world: [world[0], world[1]], at: now } : null;
  }

  return {
    get mode() { return mode; },
    get motion() { return motion; },
    get anchor() { return anchorMode; },
    setAnchor(a) { anchorMode = a; anchor = null; },
    setMode(m) { mode = m; focal = null; craneRef = null; },
    setMotion(m) { motion = m; tween = null; velocity = 0; },
    /** Call when the view or camera changes outside this module. */
    reset() { target = current(); tween = null; velocity = 0; focal = null; craneRef = null; anchor = null; },
    /**
     * Zoom by a factor (>1 in, <1 out). `pointer` ([x, y] logical px) aims
     * the zoom for pointer anchors; omit it to zoom about the centre.
     */
    by(factor, pointer) {
      aim(pointer);
      if (motion === 'stepped') {
        // Next power-of-two level in the requested direction.
        const step = Math.log(2);
        const base = tween ? target : current();
        const level = factor > 1 ? Math.floor(base / step + 1e-6) + 1 : Math.ceil(base / step - 1e-6) - 1;
        this.to(Math.exp(level * step));
        return;
      }
      this.to(Math.exp((tween || motion === 'spring' ? target : current()) + Math.log(factor)));
    },
    /** Zoom to an absolute magnification (about the centre unless aimed). */
    to(zoom, pointer) {
      if (pointer !== undefined) aim(pointer);
      target = clamp(Math.log(zoom));
      const from = current();
      direction = Math.sign(target - from);
      if (motion === 'instant') {
        tween = null;
        apply(target);
      } else if (motion === 'smooth' || motion === 'stepped') {
        tween = {
          from, to: target, start: performance.now(),
          duration: motion === 'smooth' ? 420 : 220,
          ease: motion === 'smooth' ? easeInOut : easeOut,
        };
      }
      // spring: the frame loop chases `target`.
    },
    /** Advance one frame. Returns true while moving. */
    tick(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (motion === 'spring') {
        const x = current();
        if (Math.abs(target - x) < 1e-4 && Math.abs(velocity) < 1e-3) { velocity = 0; return false; }
        const k = 170;
        const c = 2 * 0.72 * Math.sqrt(k); // damping ratio 0.72: one soft settle
        velocity += (-k * (x - target) - c * velocity) * dt;
        apply(clamp(x + velocity * dt));
        return true;
      }
      if (!tween) return false;
      const t = Math.min(1, (now - tween.start) / tween.duration);
      apply(tween.from + (tween.to - tween.from) * tween.ease(t));
      if (t >= 1) tween = null;
      return true;
    },
  };
}
