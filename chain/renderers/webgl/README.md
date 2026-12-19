# WebGL2 endless-canvas renderer (Phase 6, provisional)

Two dependency-free modules driven entirely by `lattice-chain-wasm`:

- `ink.mjs` paints a solved layout onto a transparent Canvas 2D layer in world
  units, in a printed transit-map style: Rust's analytic route lines and arcs
  with a void-coloured casing so crossings read as overpasses (dashed when
  planned), ink-ringed station plates under the core's `Station::visual`
  parts, bold station names with a state badge, and a black disc counting
  hidden stations on a collapsed branch. It computes no geometry.
- `paper.mjs` renders an unbounded plane. Pass 1 casts one ray per pixel from
  `ChainCamera.ray_basis()` (the formula is checked against `screen_to_plane`
  in the parity test): a flat void in the theme's canvas colour, a procedural
  world-aligned dot grid that fades before it can alias, and the map ink
  composited on top (premultiplied). There is no sheet, edge or table. Pass 2
  applies depth of field from a lookup table sampled from
  `Focus::blur_at_depth`. Depth of field needs `EXT_color_buffer_float`;
  without it the canvas renders sharp.

Colours come from `ColorRole::rgba_in(theme)`. The `transit` theme (void
`#C9C8C0`) follows SEPTA Metro line colours, deepened so every state and
attention role keeps 3:1 contrast on the void; the `slate` theme is the
palette the Figma studies use. Hit testing goes through Rust
(`screen_to_plane`, then `pick_station`).

## Limits

- The ink layer is re-drawn on selection, collapse and reload (cheap at this
  graph size; not designed for thousands of stations).
- Line colour follows the state of the station a route leads to. That is a
  presentation choice in the host, not a core rule (the core's track role is
  `Route`).
- Lines are painted 10 units wide while the layout audits clearance for the
  preset's 6-unit stroke, leaving 6 of the 8 units of clearance.
- Text is wrapped and truncated to three lines inside the preset label width.
