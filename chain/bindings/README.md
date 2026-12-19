# lattice-chain-wasm (Phase 6, provisional)

A thin `wasm-bindgen` layer over `lattice-chain-core`. It translates only:
layout, routing, projection, picking and optical focus all run in the core.
The API is unadopted and may change; no registry entry or contract exists yet.

| Export | Wraps |
|---|---|
| `GraphSession` | `layout::solve` / `solve_with_hints`, lane hints, `LayoutDelta`, route segments, `Path::sample` and `Path::project` (route picking), station picking by occupied footprint |
| `ChainCamera` | `Viewport`, `Camera` (pan about the grabbed point, zoom about the cursor, plan fit, project, `screen_to_plane`), `Focus` |
| `ChainCamera.ray_basis()` | The camera basis a shader needs to reproduce `screen_to_plane` per pixel |
| `ChainCamera.blur_table()` | `Focus::blur_at_depth` sampled for a shader lookup table, so the curve is not re-implemented in GLSL |
| `station_parts()` | `Station::visual` parts (radius, fill/stroke roles, width, opacity) |
| `palette()` | `ColorRole::rgba`, the single colour source |

Bulk results are flat `Float64Array`s; strides are documented on each method.
Angles are degrees at this boundary (as in `presets/spatial-canvas-v1.json`).

## Build and check

Needs the `wasm32-unknown-unknown` target and `wasm-bindgen-cli` **0.2.130**
(must match the crate: `cargo install wasm-bindgen-cli --version 0.2.130 --locked`).

```sh
bun bindings/build.mjs                 # -> bindings/pkg/ (generated, gitignored)
bun bindings/tests/parity.test.mjs     # node works too
```

The parity test drives the built package through the same four layout cases
as `examples/spatial-layout/generate-fixture.py`, a lane-hint restore, and the
three camera views of `examples/spatial-canvas/camera-fixture.json`, and checks
that the shader ray formula lands on the same plane point and depth as
`screen_to_plane`. All values must match the native fixtures (1e-6).
