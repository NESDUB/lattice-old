//! Provisional browser surface over `lattice-chain-core` (Phase 6).
//!
//! This crate only translates. Layout, routing, projection, picking and
//! optical focus are computed by the core; nothing here re-derives geometry.
//! Bulk results cross the boundary as flat `Float64Array`s with documented
//! strides so a renderer can upload them without per-object allocation.
//! Angles are degrees at this boundary and radians inside the core, matching
//! `presets/spatial-canvas-v1.json`. The API is unadopted and may change.
#![forbid(unsafe_code)]
// wasm-bindgen takes typed arrays as owned `Box<[T]>` parameters.
#![allow(clippy::boxed_local)]

use lattice_chain_core::{
    camera::{Camera, Clip, Projection},
    composition::{Continuity, Station, StationMeasures},
    focus::Focus,
    geometry::{Point, Vector},
    intent::GraphId,
    layout::{
        solve_growing, solve_with_hints_growing, Dependency, EdgeKind, Footprint, Growth, LaneHint,
        LaneHints, Layout, LayoutConfig, LayoutDelta, LayoutNode,
    },
    path::Segment,
    primitive::Geometry,
    semantic::{CapabilityState, ColorRole, Status, Theme},
    spatial::{Orientation, Point3, Vector3},
    viewport::Viewport,
};
use wasm_bindgen::prelude::*;

/// Stride of [`GraphSession::placements`].
pub const PLACEMENT_STRIDE: usize = 10;
/// Stride of [`GraphSession::route_meta`].
pub const ROUTE_META_STRIDE: usize = 5;
/// Stride of [`GraphSession::route_segments`].
pub const SEGMENT_STRIDE: usize = 6;

/// Semantic roles in the order of [`palette`].
const ROLES: [ColorRole; 10] = [
    ColorRole::Canvas,
    ColorRole::Text,
    ColorRole::Route,
    ColorRole::Uncommitted,
    ColorRole::Active,
    ColorRole::Settled,
    ColorRole::Decision,
    ColorRole::Blocked,
    ColorRole::Review,
    ColorRole::Focus,
];
fn role_index(role: ColorRole) -> f64 {
    ROLES.iter().position(|r| *r == role).expect("listed role") as f64
}

fn err(context: &str, detail: impl std::fmt::Debug) -> JsError {
    JsError::new(&format!("{context}: {detail:?}"))
}
fn gid(value: &str) -> Result<GraphId, JsError> {
    GraphId::new(value).ok_or_else(|| err("invalid graph id", value))
}

/// Role names in palette order: canvas, text, route, uncommitted, active,
/// settled, decision, blocked, review, focus.
#[wasm_bindgen]
pub fn palette_roles() -> Vec<String> {
    [
        "canvas",
        "text",
        "route",
        "uncommitted",
        "active",
        "settled",
        "decision",
        "blocked",
        "review",
        "focus",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect()
}
/// RGBA8 quadruples from `ColorRole::rgba_in`, the single colour source.
/// `theme` is "slate" (default Figma studies) or "transit".
#[wasm_bindgen]
pub fn palette(theme: &str) -> Result<Box<[u8]>, JsError> {
    let theme = match theme {
        "slate" => Theme::Slate,
        "transit" => Theme::Transit,
        other => return Err(err("theme", other)),
    };
    Ok(ROLES
        .iter()
        .flat_map(|r| {
            let c = r.rgba_in(theme);
            [c.0, c.1, c.2, c.3]
        })
        .collect())
}

/// Station parts from `Station::visual`, back to front, relative to the
/// marker centre. Stride 6: `[radius, fill_role, stroke_role, stroke_width,
/// opacity, kind]`; absent roles are -1. Measures are the ten values of
/// `StationMeasures` in declaration order (label offset as x, y).
#[wasm_bindgen]
pub fn station_parts(
    state: &str,
    decision: bool,
    blocked: bool,
    review: bool,
    focused: bool,
    measures: Box<[f64]>,
) -> Result<Box<[f64]>, JsError> {
    let m = match measures[..] {
        [a, b, c, d, e, f, g, h, x, y] => StationMeasures {
            ring_radius: a,
            ring_stroke: b,
            active_dot_radius: c,
            pulse_inner_radius: d,
            pulse_outer_radius: e,
            pulse_stroke: f,
            outer_opacity: g,
            focus_scale: h,
            label_offset: Vector::new(x, y),
        },
        _ => return Err(err("station measures", measures.len())),
    };
    let state = match state {
        "uncommitted" => CapabilityState::Uncommitted,
        "active" => CapabilityState::Active,
        "settled" => CapabilityState::Settled,
        other => return Err(err("capability state", other)),
    };
    let station = Station::new(
        gid("station")?,
        "station",
        None,
        Status {
            state,
            decision,
            blocked,
            review,
            focused,
            paused: false,
        },
    )
    .map_err(|e| err("station", e))?;
    let visual = station.visual(m).map_err(|e| err("station visual", e))?;
    let mut out = Vec::with_capacity(visual.parts.len() * 6);
    for part in visual.parts {
        let Geometry::Circle { radius, .. } = *part.primitive.geometry() else {
            return Err(err("station part", "non-circular primitive"));
        };
        out.extend([
            radius,
            part.fill.map_or(-1., role_index),
            part.stroke.map_or(-1., |s| role_index(s.role)),
            part.stroke.map_or(0., |s| s.width),
            part.opacity,
            part.kind as u8 as f64,
        ]);
    }
    Ok(out.into_boxed_slice())
}

/// Graph facts plus the most recent deterministic layout.
#[wasm_bindgen]
pub struct GraphSession {
    config: LayoutConfig,
    nodes: Vec<LayoutNode>,
    dependencies: Vec<Dependency>,
    layout: Option<Layout>,
    delta: Option<LayoutDelta>,
    ids: Vec<GraphId>,
    growth: Growth,
}

#[wasm_bindgen]
impl GraphSession {
    /// `config`: footprint left, right, top, bottom, lane pitch, rank pitch,
    /// clearance, route stroke, fillet radius (the preset's order).
    #[wasm_bindgen(constructor)]
    pub fn new(config: Box<[f64]>) -> Result<GraphSession, JsError> {
        let [left, right, top, bottom, lane_pitch, rank_pitch, clearance, route_stroke, fillet_radius] =
            config[..]
        else {
            return Err(err("layout config length", config.len()));
        };
        let config = LayoutConfig {
            footprint: Footprint {
                left,
                right,
                top,
                bottom,
            },
            lane_pitch,
            rank_pitch,
            clearance,
            route_stroke,
            fillet_radius,
        }
        .validate()
        .map_err(|e| err("layout config", e))?;
        Ok(Self {
            config,
            nodes: Vec::new(),
            dependencies: Vec::new(),
            layout: None,
            delta: None,
            ids: Vec::new(),
            growth: Growth::Down,
        })
    }

    /// Replace the graph facts. Parents use "" for none. Flags are 0/1.
    /// The previous layout is kept as the stable-lane preference.
    #[allow(clippy::too_many_arguments)]
    pub fn set_graph(
        &mut self,
        ids: Vec<String>,
        parents: Vec<String>,
        orders: Box<[i32]>,
        collapsed: Box<[u8]>,
        parent_planned: Box<[u8]>,
        dep_from: Vec<String>,
        dep_to: Vec<String>,
        dep_planned: Box<[u8]>,
    ) -> Result<(), JsError> {
        let n = ids.len();
        if [
            parents.len(),
            orders.len(),
            collapsed.len(),
            parent_planned.len(),
        ] != [n; 4]
            || dep_to.len() != dep_from.len()
            || dep_planned.len() != dep_from.len()
        {
            return Err(err("graph column lengths", n));
        }
        let mut nodes = Vec::with_capacity(n);
        for i in 0..n {
            nodes.push(LayoutNode {
                id: gid(&ids[i])?,
                parent: if parents[i].is_empty() {
                    None
                } else {
                    Some(gid(&parents[i])?)
                },
                parent_continuity: if parent_planned[i] != 0 {
                    Continuity::Planned
                } else {
                    Continuity::Solid
                },
                order: orders[i],
                collapsed: collapsed[i] != 0,
            });
        }
        let mut dependencies = Vec::with_capacity(dep_from.len());
        for i in 0..dep_from.len() {
            dependencies.push(Dependency {
                from: gid(&dep_from[i])?,
                to: gid(&dep_to[i])?,
                planned: dep_planned[i] != 0,
            });
        }
        self.nodes = nodes;
        self.dependencies = dependencies;
        Ok(())
    }

    /// Toggle presentation collapse of one node; call `solve` afterwards.
    pub fn set_collapsed(&mut self, id: &str, collapsed: bool) -> Result<(), JsError> {
        let node = self
            .nodes
            .iter_mut()
            .find(|n| n.id.as_str() == id)
            .ok_or_else(|| err("unknown node", id))?;
        node.collapsed = collapsed;
        Ok(())
    }

    /// Growth direction for subsequent solves: false = roots at the top
    /// (default), true = roots at the bottom with branches growing upward.
    pub fn set_growth(&mut self, up: bool) {
        self.growth = if up { Growth::Up } else { Growth::Down };
    }

    /// Solve against the previous in-memory layout (stable lanes).
    pub fn solve(&mut self) -> Result<(), JsError> {
        let next = solve_growing(
            &self.nodes,
            &self.dependencies,
            self.config,
            self.layout.as_ref(),
            self.growth,
        )
        .map_err(|e| err("layout", e))?;
        self.accept(next);
        Ok(())
    }

    /// Solve from a host checkpoint: ids with `[rank, lane]` pairs.
    pub fn solve_with_hints(
        &mut self,
        ids: Vec<String>,
        rank_lane: Box<[i32]>,
    ) -> Result<(), JsError> {
        if rank_lane.len() != ids.len() * 2 {
            return Err(err("hint lengths", ids.len()));
        }
        let mut hints = LaneHints::new();
        for (i, id) in ids.iter().enumerate() {
            let rank = usize::try_from(rank_lane[i * 2]).map_err(|_| err("hint rank", id))?;
            hints.insert(
                gid(id)?,
                LaneHint {
                    rank,
                    lane: rank_lane[i * 2 + 1],
                },
            );
        }
        let next = solve_with_hints_growing(
            &self.nodes,
            &self.dependencies,
            self.config,
            &hints,
            self.growth,
        )
        .map_err(|e| err("layout", e))?;
        self.accept(next);
        Ok(())
    }

    fn accept(&mut self, next: Layout) {
        self.delta = self.layout.as_ref().map(|old| next.delta_from(old));
        self.ids = next.placements().keys().cloned().collect();
        self.layout = Some(next);
    }

    fn current(&self) -> Result<&Layout, JsError> {
        self.layout
            .as_ref()
            .ok_or_else(|| err("layout", "not solved"))
    }

    /// Placement ids, sorted; index i matches row i of `placements`.
    pub fn placement_ids(&self) -> Vec<String> {
        self.ids.iter().map(|id| id.as_str().to_owned()).collect()
    }
    /// Stride 10: rank, lane, centre x, y, occupied min x, y, max x, y,
    /// visible (0/1), hidden descendant count. Hidden slots are included.
    pub fn placements(&self) -> Result<Box<[f64]>, JsError> {
        let layout = self.current()?;
        let mut out = Vec::with_capacity(self.ids.len() * PLACEMENT_STRIDE);
        for p in layout.placements().values() {
            let (lo, hi) = (p.occupied.min(), p.occupied.max());
            out.extend([
                p.rank as f64,
                p.lane as f64,
                p.center.x,
                p.center.y,
                lo.x,
                lo.y,
                hi.x,
                hi.y,
                f64::from(u8::from(p.visible)),
                p.hidden_descendants as f64,
            ]);
        }
        Ok(out.into_boxed_slice())
    }
    /// `[rank, lane]` pairs aligned with `placement_ids`, to persist and
    /// later pass to `solve_with_hints`.
    pub fn lane_hints(&self) -> Result<Box<[i32]>, JsError> {
        let hints = self.current()?.lane_hints();
        Ok(hints
            .values()
            .flat_map(|h| [h.rank as i32, h.lane])
            .collect())
    }
    /// Visible painted bounds `[min x, min y, max x, max y]`, if any.
    pub fn bounds(&self) -> Result<Option<Box<[f64]>>, JsError> {
        Ok(self.current()?.bounds().map(|b| {
            let (lo, hi) = (b.min(), b.max());
            vec![lo.x, lo.y, hi.x, hi.y].into_boxed_slice()
        }))
    }
    /// `[added, removed, moved, unchanged, visibility_changed]` relative to
    /// the layout before the last solve, or None on the first solve.
    pub fn delta(&self) -> Option<Box<[f64]>> {
        self.delta.map(|d| {
            vec![
                d.added as f64,
                d.removed as f64,
                d.moved as f64,
                d.unchanged as f64,
                d.visibility_changed as f64,
            ]
            .into_boxed_slice()
        })
    }

    /// Route endpoints, interleaved `[from0, to0, from1, to1, …]`.
    pub fn route_endpoints(&self) -> Result<Vec<String>, JsError> {
        Ok(self
            .current()?
            .routes()
            .iter()
            .flat_map(|r| [r.from.as_str().to_owned(), r.to.as_str().to_owned()])
            .collect())
    }
    /// Stride 5: kind (0 ownership, 1 dependency), continuity (0 solid,
    /// 1 planned), first segment row, segment count, arc length.
    pub fn route_meta(&self) -> Result<Box<[f64]>, JsError> {
        let mut out = Vec::new();
        let mut first = 0usize;
        for r in self.current()?.routes() {
            let count = r.path.segments().len();
            out.extend([
                match r.kind {
                    EdgeKind::Ownership => 0.,
                    EdgeKind::Dependency => 1.,
                },
                match r.continuity {
                    Continuity::Solid => 0.,
                    Continuity::Planned => 1.,
                },
                first as f64,
                count as f64,
                r.path.length(),
            ]);
            first += count;
        }
        Ok(out.into_boxed_slice())
    }
    /// Analytic segments, stride 6. Line: `[0, x0, y0, x1, y1, 0]`.
    /// Arc: `[1, cx, cy, radius, start angle, sweep]` in radians, y down,
    /// clockwise positive — the same convention as Canvas 2D `arc`.
    pub fn route_segments(&self) -> Result<Box<[f64]>, JsError> {
        let mut out = Vec::new();
        for r in self.current()?.routes() {
            for s in r.path.segments() {
                match *s {
                    Segment::Line { start, end } => {
                        out.extend([0., start.x, start.y, end.x, end.y, 0.])
                    }
                    Segment::Arc {
                        center,
                        radius,
                        start_angle,
                        sweep,
                    } => out.extend([1., center.x, center.y, radius, start_angle, sweep]),
                }
            }
        }
        Ok(out.into_boxed_slice())
    }
    /// Arc-length sample `[x, y, tangent x, tangent y, distance]` on route `index`.
    pub fn route_sample(&self, index: usize, distance: f64) -> Result<Box<[f64]>, JsError> {
        let route = self
            .current()?
            .routes()
            .get(index)
            .ok_or_else(|| err("route index", index))?;
        let s = route
            .path
            .sample(distance)
            .ok_or_else(|| err("route sample", distance))?;
        Ok(vec![s.point.x, s.point.y, s.tangent.x, s.tangent.y, s.distance].into_boxed_slice())
    }

    /// Visible station whose occupied footprint contains the world point,
    /// nearest centre first. The footprint includes the printed label.
    pub fn pick_station(&self, x: f64, y: f64) -> Result<Option<String>, JsError> {
        let q = Point::new(x, y);
        Ok(self
            .current()?
            .placements()
            .values()
            .filter(|p| p.visible && p.occupied.contains(q))
            .min_by(|a, b| a.center.distance(q).total_cmp(&b.center.distance(q)))
            .map(|p| p.id.as_str().to_owned()))
    }
    /// Nearest route within `max_separation` world units, as
    /// `[index, distance along, separation]`, using `Path::project`.
    pub fn pick_route(
        &self,
        x: f64,
        y: f64,
        max_separation: f64,
    ) -> Result<Option<Box<[f64]>>, JsError> {
        let q = Point::new(x, y);
        let mut best: Option<(usize, f64, f64)> = None;
        for (i, r) in self.current()?.routes().iter().enumerate() {
            if let Some(p) = r.path.project(q) {
                if p.separation <= max_separation && best.is_none_or(|b| p.separation < b.2) {
                    best = Some((i, p.sample.distance, p.separation));
                }
            }
        }
        Ok(best.map(|(i, d, s)| vec![i as f64, d, s].into_boxed_slice()))
    }
}

/// Camera, viewport and optical focus for one canvas, in logical pixels.
#[wasm_bindgen]
pub struct ChainCamera {
    camera: Camera,
    viewport: Viewport,
    focus: Focus,
    plane_z: f64,
}

fn viewport(width: f64, height: f64, dpr: f64) -> Result<Viewport, JsError> {
    Viewport::new(width, height, dpr).ok_or_else(|| err("viewport", (width, height, dpr)))
}
fn orientation(pitch: f64, yaw: f64, roll: f64) -> Result<Orientation, JsError> {
    Orientation::new(pitch.to_radians(), yaw.to_radians(), roll.to_radians())
        .ok_or_else(|| err("orientation", (pitch, yaw, roll)))
}

#[wasm_bindgen]
impl ChainCamera {
    /// Plan view (orthographic, identity orientation) targeting the origin.
    /// Focus starts disabled at the camera distance.
    #[wasm_bindgen(constructor)]
    pub fn new(
        width: f64,
        height: f64,
        dpr: f64,
        distance: f64,
        zoom: f64,
        near: f64,
        far: f64,
    ) -> Result<ChainCamera, JsError> {
        let clip = Clip::new(near, far).ok_or_else(|| err("clip", (near, far)))?;
        let camera = Camera::new(
            Point3::ORIGIN,
            Orientation::IDENTITY,
            Projection::Orthographic,
            distance,
            zoom,
            clip,
        )
        .ok_or_else(|| err("camera", (distance, zoom)))?;
        let focus =
            Focus::new(false, distance, 35., 145., 4.).ok_or_else(|| err("focus", distance))?;
        Ok(Self {
            camera,
            viewport: viewport(width, height, dpr)?,
            focus,
            plane_z: 0.,
        })
    }

    pub fn set_viewport(&mut self, width: f64, height: f64, dpr: f64) -> Result<(), JsError> {
        self.viewport = viewport(width, height, dpr)?;
        Ok(())
    }
    /// Projection and pose in degrees. Target, zoom and distance are kept.
    pub fn set_view(
        &mut self,
        perspective: bool,
        pitch: f64,
        yaw: f64,
        roll: f64,
    ) -> Result<(), JsError> {
        self.camera = self
            .camera
            .with_orientation(orientation(pitch, yaw, roll)?)
            .with_projection(if perspective {
                Projection::Perspective
            } else {
                Projection::Orthographic
            });
        Ok(())
    }
    /// Keep the grabbed world point under the cursor. False when either ray
    /// misses the plane (the camera is unchanged).
    pub fn pan_by(&mut self, from_x: f64, from_y: f64, to_x: f64, to_y: f64) -> bool {
        self.apply(self.camera.pan_by(
            self.viewport,
            Point::new(from_x, from_y),
            Point::new(to_x, to_y),
            self.plane_z,
        ))
    }
    /// Multiply zoom by `factor`, clamped to `[min, max]`, about the cursor.
    pub fn zoom_about(&mut self, x: f64, y: f64, factor: f64, min: f64, max: f64) -> bool {
        let zoom = (self.camera.zoom() * factor).clamp(min, max);
        self.apply(
            self.camera
                .zoom_about(self.viewport, Point::new(x, y), zoom, self.plane_z),
        )
    }
    /// Orthographic plan fit of world bounds; resets pose (see `Camera::fit_plan`).
    pub fn fit_plan(
        &mut self,
        min_x: f64,
        min_y: f64,
        max_x: f64,
        max_y: f64,
        padding: f64,
    ) -> bool {
        let Some(bounds) = lattice_chain_core::geometry::Bounds::from_corners(
            Point::new(min_x, min_y),
            Point::new(max_x, max_y),
        ) else {
            return false;
        };
        self.apply(
            self.camera
                .fit_plan(self.viewport, bounds, self.plane_z, padding),
        )
    }
    /// Move the camera target to a world point on the plane.
    pub fn look_at(&mut self, x: f64, y: f64) -> bool {
        self.apply(self.camera.with_target(Point3::new(x, y, self.plane_z)))
    }
    /// Set magnification about the camera target, which is always the
    /// viewport centre: a straight zoom with no lateral drift.
    pub fn set_zoom(&mut self, zoom: f64) -> bool {
        self.apply(self.camera.with_zoom(zoom))
    }
    /// Change the eye distance; perspective scale at the target is unchanged.
    pub fn set_distance(&mut self, distance: f64) -> bool {
        self.apply(self.camera.with_distance(distance))
    }
    pub fn distance(&self) -> f64 {
        self.camera.distance()
    }
    /// Camera target `[x, y]` on the plane.
    pub fn target(&self) -> Box<[f64]> {
        let t = self.camera.target();
        vec![t.x, t.y].into_boxed_slice()
    }
    fn apply(&mut self, next: Option<Camera>) -> bool {
        match next {
            Some(c) => {
                self.camera = c;
                true
            }
            None => false,
        }
    }

    pub fn zoom(&self) -> f64 {
        self.camera.zoom()
    }
    pub fn perspective(&self) -> bool {
        self.camera.projection() == Projection::Perspective
    }
    /// `[x, y]` on the canvas plane under a logical screen point.
    pub fn screen_to_plane(&self, x: f64, y: f64) -> Option<Box<[f64]>> {
        self.camera
            .screen_to_plane(self.viewport, Point::new(x, y), self.plane_z)
            .map(|p| vec![p.x, p.y].into_boxed_slice())
    }
    /// `[screen x, screen y, depth, scale]` for a world point on the plane.
    pub fn project(&self, x: f64, y: f64) -> Option<Box<[f64]>> {
        self.camera
            .project(self.viewport, Point3::new(x, y, self.plane_z))
            .map(|p| vec![p.screen.x, p.screen.y, p.depth, p.scale].into_boxed_slice())
    }
    /// Visible plane rectangle `[min x, min y, max x, max y]`, None at a horizon.
    pub fn visible_bounds(&self) -> Option<Box<[f64]>> {
        self.camera
            .visible_plane_bounds(self.viewport, self.plane_z)
            .map(|b| vec![b.min().x, b.min().y, b.max().x, b.max().y].into_boxed_slice())
    }
    /// Ray basis for a shader that reproduces `Camera::screen_to_plane`:
    /// `[target xyz, right xyz, down xyz, back xyz, distance, zoom,
    /// perspective 0/1, plane z]`. For a pixel offset p from the viewport
    /// centre: perspective origin = target + back·distance, direction =
    /// right·p.x/f + down·p.y/f − back with f = distance·zoom; orthographic
    /// origin adds right·p.x/zoom + down·p.y/zoom and direction is −back.
    /// The ray parameter at the plane is the optical depth.
    pub fn ray_basis(&self) -> Box<[f64]> {
        let o = self.camera.orientation();
        let t = self.camera.target();
        let r = o.inverse_rotate(Vector3::new(1., 0., 0.));
        let d = o.inverse_rotate(Vector3::new(0., 1., 0.));
        let b = o.inverse_rotate(Vector3::new(0., 0., 1.));
        vec![
            t.x,
            t.y,
            t.z,
            r.x,
            r.y,
            r.z,
            d.x,
            d.y,
            d.z,
            b.x,
            b.y,
            b.z,
            self.camera.distance(),
            self.camera.zoom(),
            f64::from(u8::from(self.perspective())),
            self.plane_z,
        ]
        .into_boxed_slice()
    }

    /// Configure optical focus; depth is retained.
    pub fn set_focus(
        &mut self,
        enabled: bool,
        sharp_half_width: f64,
        falloff: f64,
        max_blur_px: f64,
    ) -> Result<(), JsError> {
        self.focus = Focus::new(
            enabled,
            self.focus.depth(),
            sharp_half_width,
            falloff,
            max_blur_px,
        )
        .ok_or_else(|| err("focus", (sharp_half_width, falloff, max_blur_px)))?;
        Ok(())
    }
    /// Refocus on a world point of the plane. False if it is outside the clip.
    pub fn focus_at(&mut self, x: f64, y: f64) -> bool {
        match self
            .focus
            .at_point(self.camera, Point3::new(x, y, self.plane_z))
        {
            Some(f) => {
                self.focus = f;
                true
            }
            None => false,
        }
    }
    pub fn focus_enabled(&self) -> bool {
        self.focus.enabled()
    }
    pub fn focus_depth(&self) -> f64 {
        self.focus.depth()
    }
    /// Logical-pixel blur radius at an optical depth (`Focus::blur_at_depth`).
    pub fn blur_at_depth(&self, depth: f64) -> Option<f64> {
        self.focus.blur_at_depth(depth)
    }
    /// Blur radii sampled at `count` depths evenly spaced over `[near, far]`,
    /// for a shader lookup table that stays identical to the core curve.
    pub fn blur_table(&self, near: f64, far: f64, count: usize) -> Box<[f64]> {
        let n = count.max(2);
        (0..n)
            .map(|i| {
                let d = near + (far - near) * i as f64 / (n - 1) as f64;
                self.focus.blur_at_depth(d).unwrap_or(0.)
            })
            .collect()
    }
}
