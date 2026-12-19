# Live canvas: a real Lattice project

The first browser composition of Chain: a project's Lattice governance files
are read into a snapshot, laid out live by the Rust solver (via wasm) and
drawn by the WebGL2 renderer on an endless warm grey void (`#C9C8C0`) in
the `transit` theme.

## What the map conveys

The map follows the evolution proposal on branch
`agents/evolution-project-intelligence`, especially
`evolution/project-intelligence/01-product.md` (the return visit),
`02-core.md` (what the repository already knows), `04-attention.md` and
`06-map.md` (visual grammar and readable-scale detail). `interpret.mjs` is
the deterministic reader; it never writes to the project or calls a model.

- **Stations** are capabilities with short names. **Routes** are labelled
  workstreams drawn as neutral tracks with direction chevrons (prerequisite
  toward dependent). Thinner neutral links are prerequisites from another
  route. **Interchanges** are labelled joins; a crossing with a gap means no
  relationship. Colour is reserved for meaning: the station centre shows
  stored state (hollow, Active dot, settled fill with a check).
- **Return visit panel**: the six questions from 01-product, answered from
  the snapshot. Missing data is shown as unknown (no return points, no
  earlier snapshot) rather than guessed. A synchronized text outline lists
  every route and station.
- **Readable scale** (06-map): Network shows route names and where you are;
  Route adds station names and conditions; Station adds IDs and outcomes;
  Work detail prints the active frontier's done predicates and seams beside it.
- **Scope**: Oxide has not chosen a release target, so the view is "All
  outcomes". Dependency-ready outcomes are "consider next", never "ready to
  start", while a frontier is active.

### Routes and short names: `presentation.json`

Lattice records no workstreams or short names, so they come from a local
presentation overlay (gitignored, because it describes a private project):

```json
{ "proposed": true,
  "routes": [{ "id": "engine", "name": "Audio engine", "stations": ["CAP-1", "CAP-2"] }],
  "names": { "CAP-1": "Sound engine" } }
```

It carries view facts only; capability state always comes from Lattice.
Without it, routes fall back to pillars and names to the outcome's opening
words, and the station panel says which source was used. The Oxide overlay
in this folder is a draft written from the outcomes: edit it to taste.
`snapshot.mjs` keeps the previous read as `snapshot.prev.json` (gitignored)
to answer "What changed while I was away?"

## Growth

The map grows upward: the project's first capability sits at the bottom and
later work climbs toward the top (`Growth::Up` in the core). The page opens
framed on the inception; `?growth=down` restores the top-down reading.

## Zoom styles

No zoom transition ever yaws or rolls the camera. With the Centre anchor the
target stays at the viewport centre, so nothing drifts sideways. The default
is Cursor anchor with Instant motion. Pick a combination in the Zoom
style card, or link one with `?zoom=<mode>&motion=<motion>`:

| Mode | What moves |
|---|---|
| `lens` | Fixed eye, focal length changes. Perspective stays constant. |
| `dolly` | Fixed focal length, eye moves along the view axis. Perspective deepens as you push in. |
| `crane` | Dolly that levels the tilt toward straight-down as you pull out and tips back as you return. |

| Anchor (wheel/trackpad only) | Behaviour |
|---|---|
| `centre` | About the viewport centre; the pointer is ignored |
| `cursor` | Zoom to cursor: the point under the pointer stays under it (default) |
| `recentre` | Zoom and recentre: the point under the pointer glides straight to the centre (≈78% of the way per 2× zoom) |
| `recentreIn` | Recentres when zooming in; zooming out stays centred |

Pointer anchors are gesture-locked: the point is picked when a scroll
gesture starts and kept until the wheel rests for 300 ms or the pointer moves
24 px. Buttons and keys always zoom about the centre. In a tilted view, a
pointer above the horizon has no plane point, so cursor pinning is skipped
there. Link with `?anchor=cursor` etc.

| Motion | Feel |
|---|---|
| `smooth` | Ease-out, 280 ms: full speed on the first frame |
| `spring` | Damped spring (ratio 0.72), one soft settle |
| `stepped` | Power-of-two levels, 200 ms ease-out |
| `instant` | No animation (default) |

In plan view (orthographic) the three modes magnify identically. `interpret.test.mjs` checks the reader against the proposal's sample data
(R0 ready set, idle ranking, overlay rules, deliberate defects). `zoom.test.mjs`
drives every mode × motion, in plan and perspective, through the real wasm
camera and checks on every frame that the centre point does not move and the
camera does not yaw or roll, that each zoom lands on its target, that dolly
and crane keep focal length, and that crane is straight down at minimum zoom.

Input follows design-canvas conventions: a trackpad two-finger scroll pans
1:1 with no animation, a pinch zooms immediately, and only a notched mouse
wheel (or the buttons and −/+ keys) uses the selected zoom motion. All zooms
stay straight about the centre.

Controls: drag to pan, scroll to zoom about the cursor, Shift-drag (or
right-drag) to tilt, click a station to inspect it, 1/2/3 for the preset
views, F to fit, −/+ to zoom, Esc to clear. Deep links:
`?view=perspective|focus&select=CAP-5&collapse=CAP-5`.

Perspective eye distance follows the canvas preset's distance-to-viewport
ratio at the current zoom (ASSUMED: the 760-unit preset distance was sized
for a 560-pixel specimen and would put a tall sheet behind the eye).
