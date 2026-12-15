/* ../shared/src/ch16.js */
// Chapter 16 figures: window.CH16. Each Chapter 16 lesson lists "../shared/src/ch16.js" first in its lesson.config.json
// ("scripts" and "guide.scripts"); the shared build does not load it. It uses E, W, KEY (loaded by the build) and reads AN, CH5
// and CH10 only when a figure is made, never at load. The pure helpers (v3, ll, toLL, arc, slerp, mid, pole, meet, turn,
// circleBasis, greatPt, smallPt, angle, sum, excess, view, bowPts, bowAt, bowTangent, bowTurn, bowLen) also load in Node
// (module.exports), for unit tests.
//
// FINAL API
//   A 3D point is [x, y, z] on or about the unit sphere: z up; at yaw 0, x to the right and y away from the viewer. A world point
//   is [x, y], y up. Angles are degrees. A point argument may be an array or a function returning one; mobs built from function
//   points re-read them every frame. Every method that animates returns an engine Anim whose finish() sets the exact final
//   state, even on an Anim that was never played (instant replay, rebuilds); a hide() looks at the stage when it begins.
//   Colors: strokes and points default to white #FFFFFF; planes, axes and far runs to gray #888888. The lesson passes every
//   quantity color. Nothing here picks yellow, blue, green or red, except table.mark (the truth-blue #58C4DD frame).
//   Point names are white (gray on the far half). Labels and HUD text take $KaTeX$ and go through the lesson's tint list.
//   Drawing order (z): planes 1; far runs 2; the sphere's outline 3; fills 4; near runs and flat strokes 6 (quad and midfig
//   sides 5); angle marks 7; points 8; names and labels 9. Sizes in px are CSS px x scene.uiScale.
//   Every object has mobs, show({ runTime 1, lag 0.08 }) -> Anim (strokes drawn on, fills faded in after them, then dots and
//   words, staggered), hide({ runTime 0.5 }) -> Anim, set(style) (instant), flash() -> Anim, region(pad) -> [x0, y0, x1, y1]
//   (world units) and destroy(). The table, a HUD object, has inset() -> { top | bottom } px instead of a region.
//
//   Pure helpers (plain arrays in and out; results on the sphere are unit length)
//   CH16.v3.{add, sub, scale, dot, cross, len, norm}
//   CH16.ll(lat, lon) = [cos lat sin lon, −cos lat cos lon, sin lat]   CH16.toLL(p) -> [lat, lon] (lon 0 at the poles)
//   CH16.arc(a, b) -> radians between a and b      CH16.slerp(a, b, t) (throws for polar points)
//   CH16.mid(a, b) = norm(a + b) (throws for polar points)      CH16.pole(a, b) = norm(a × b) (throws when equal or polar)
//   CH16.meet(n1, n2) -> [p, −p], where the great circles with poles n1, n2 cross (throws for one circle)
//   CH16.turn(p, axis, deg) (right-hand rule)       CH16.circleBasis(n) -> { u, w }, u = norm(n × z) (or x when n ∥ z), w = n × u
//   CH16.greatPt(n, deg, zero) = cos deg · zero + sin deg · (n × zero); zero defaults to [0, −1, 0] projected into the circle
//   CH16.smallPt(c, rad, deg, zero) -> the point rad degrees from c in direction deg (0 toward zero, default the top [0, 0, 1];
//                                    90 to its right as seen from outside)
//   CH16.angle(v, a, b) -> degrees between the arcs v->a and v->b    CH16.sum(pts), CH16.excess(pts) = sum − 180(n − 2)
//   CH16.view({ yaw 0, pitch 20, R 3, at [0, 0] }) -> { project(p3) -> [x, y], depth(p3), front(p3), unproject([x, y]) -> p3 | null }
//                                    yaw is the longitude facing the viewer; a positive pitch looks from above
//   CH16.bowPts(p, q, b, n = 48), bowAt(p, q, b, t), bowTangent(p, q, b, 'p' | 'q') (unit, into the arc), bowTurn(b) = 2 atan(2b)
//                                    in degrees, bowLen(p, q, b): the circular arc from p to q whose middle sits b·|pq| left of p->q
//
//   CH16.sphere(scene, { at [0, 0], R 3, yaw 0, pitch 20, outline true, color '#FFFFFF' }) -> sp
//     sp.view(), sp.at(p3) -> function point (world), sp.front(p3), sp.setView({ yaw, pitch }) (instant),
//     sp.turnTo({ yaw, pitch }, { runTime 1.2 }) -> Anim, sp.region(pad = 0.4) (the same in every view), sp.outline, sp.get(id)
//     Curves are sampled every 2° (16 samples at least); near runs in their color, far runs gray, 1.5 wide, dashed '6 5'.
//     sp.point(id, p3, { name, color, labelDir 'auto' | deg, dot true }) -> + p3(), set(p3 | style), moveTo(p3, { runTime 1 }) -> Anim
//       (along the great-circle arc). On the far half the point is a gray ring and its name is gray.
//     sp.great(id, n | [a, b], { color, width 2, zero, from −180, to 180 }) -> + pole(), setPole(n), setRange(from, to), p3(deg),
//       sweep({ runTime 1, from }) -> Anim (drawn on in the order of its parameter, outward from `from`)
//     sp.small(id, c, rad, { color, width 2 }) -> + set(c, rad), to(rad, { runTime 1 }) -> Anim
//     sp.arc(id, a, b, { color, width 2, long false }) -> + set(a, b), len() (world units: R · arc)
//     sp.poly(id, pts, { color, fill null, fillOpacity 0.15, names null }) -> + set(pts), angle(i), sum(),
//       mark(i, { color, label, right 'auto', radius 0.35 }) -> sp.angle mark at vertex i (made once; later calls restyle it)
//     sp.angle(id, v, a, b, { color, label ('' | KaTeX | 'measure' | (deg) => KaTeX), right 'auto', radius 0.35 (world units) })
//       -> + value(), set(v, a, b) | set(style): drawn in the tangent plane at v; a square when |value − 90| < 0.5; label on the
//       bisector; hidden while v is on the far half
//     sp.cap(id, n, { color '#888888', opacity 0.15 }) -> + pole(), set(n | style): a fill (no stroke) of the visible part of the
//       hemisphere p·n >= 0: the near run of the great circle with pole n, closed by the rim arc on n's side (the whole disk when
//       n points straight at the viewer, nothing when straight away); flash() raises its opacity there and back
//     sp.plane(id, n, d, { color '#888888', opacity 0.1, size 4.2, cut true, cutColor }) -> + d(), set(d), to(d, { runTime 1 }),
//       cutRadius() (R·√(1 − d²), 0 when |d| ≥ 1): the plane ⊥ n at d·n, a square of half-size `size`, with its cut circle
//     sp.axis(id, n, { color '#888888', dash true, extend 1.15 }): the diameter through ±n (the inside half behind O dashed)
//     sp.seg3(id, a, b, { color, dash }): a straight 3D segment      sp.label(id, p3, tex, { dir 'auto' | deg, size 20, color })
//     sp.onGreat(n, { zero, from −180, to 180, snapDeg }), sp.onSmall(c, rad, { zero, from −180, to 180, snapDeg }) -> proj
//       for CH10.handle (the CH10 projection contract): proj(p) -> the nearest point of the track on screen (near half first);
//       param(p) (degrees, as greatPt / smallPt), at(param), tangent(p), away(p), snapWorld(), p3(param). A handle keeps its
//       param through turnTo.
//     sp.spot(id, p3): an invisible 8 px marker, data-spot="<id>", aria-hidden, kept at the projected point (for h.dragSel).
//     sp.show(), sp.hide(), sp.destroy() act on everything the sphere made.
//
//   CH16.bow(scene, p, q, { bow 0, color, width 2, dash, label '', ticks 0, z 6, side 'auto' (away from the bulge) | 1 | −1,
//              size 17 }) -> { line, label, mobs, pts(), len(), at(t) -> fn point, mid() -> fn point, tangent(end), tip(end,
//              d = 0.4) -> fn point d world units along the arc from that end, turn(), setBow(b), toBow(b, { runTime 1.2 }) -> Anim,
//              show, hide, flash, set({ color, width, dash, label, ticks, size }), region(pad = 0.3), destroy }
//
//   CH16.quad(scene, { A, B, hA 3, hB 3, bow 0, names { A, B, C, D }, colors { base, summit, legA, legB, angleD, angleC },
//              rights true, legTicks 'auto' | n | 0, measures null | 'measure' | 'kind', z 5 })
//     The base runs from role A to role B; the legs AD and BC rise on its left; the summit DC is a CH16.bow, a positive bow bending
//     toward the base. A, B may be points or functions; hA, hB, bow numbers or functions. Names take KaTeX ('' hides one).
//     -> { mobs, p(id) -> fn point ('A' … 'D'), angle(id) (interior, degrees; 90 at A and B), baseLen(), legLen(id), summitLen(),
//          set({ hA, hB, bow }) (instant), to({ hA, hB, bow }, { runTime 1.2 }) -> Anim, mid() -> { M, N } (fn points),
//          midline({ color, rights true }) -> { seg (CH5.seg), line, marks, mobs, show, hide, flash, set, len, region },
//          mark(id, { color, label, right 'auto', radius 34 (px) }) -> AN.arc (made once; later calls restyle it; with rights on,
//            'A' and 'B' return the built-in right-angle marks, restyled), legTicks -> { mob, mobs, show, flash } (the leg ticks),
//          point(id, p, { name, labelDir 'auto' | deg, color }) -> { p(), mobs, show, hide, flash },
//          seg(id, p, q, { color, dash, ticks, label }) -> CH5.seg (p, q: points, functions, roles or point ids),
//          ticks(sideId, n) ('AB', 'BC', 'CD', 'DA', either order; instant, with show() -> Anim), shade(color | null,
//          { opacity 0.15, half null | 'left' (the A side of MN) | 'right' }) -> Anim (nothing changes until it plays: then any
//            earlier shade goes and this one fades in; shade(null) clears at once),
//          side(id) -> mob, show({ runTime 1, lag 0.15 }), hide, flash, region(pad = 0.6), destroy }
//
//   CH16.midfig(scene, { A, B, C, bow 0, names true, colors { de, bc, fh, ag, legs }, ticks { AD 1, AE 2, DF 3, EH 4 }, z 5 })
//     D, E the midpoints of AB, AC; G the foot of the perpendicular from A to line DE; F = 2D − G; H = 2E − G. BC is a CH16.bow
//     bent toward A by `bow`. Stages: 'tri', 'mid', 'foot', 'ends', 'legs', 'quad'.
//     -> { mobs, p(id) -> fn point, stage(name, { runTime 0.8 }) -> Anim, setStage(name) (instant: every stage up to it),
//          stages() -> names on stage, angle(n, { color, label (n), right 'auto', radius 34 }) -> AN.arc (1 ∠FBD, 2 ∠ABC, 3 ∠ACB,
//          4 ∠ECH, 5 ∠GAD, 6 ∠GAE), summitAngle('B' | 'C', o) -> AN.arc (∠FBC, ∠HCB), tri(ids, { fill, opacity 0.15 }) -> { mobs,
//          show, hide, flash, destroy }, seg(id) -> mob ('FH' a VGroup), ticks(id, n) (instant, with show()), flash(ids) -> Anim
//          (ids: points 'A' … 'H' and pairs of them; a drawn segment flashes in its stroke, 'FH' as its parts DF, DE, EH in
//          colors.fh, any other pair as a straight flash in the stroke of the drawn segment it lies on, e.g. DE for DG, AB for
//          AD; an unknown letter throws),
//          show({ upTo 'tri' }) -> Anim (the stages not yet on stage, through upTo), hide, region(pad = 0.6), destroy }
//
//   CH16.table(scene, { cols [2 or 3 strings], rows [{ id, label, cells: [tex | null] }], place 'auto' | 'bottom' | 'top' | 'full',
//              size 18, width null (px), offset { top, bottom, x } (stage px, numbers or functions) })
//     'auto': under the figure (bottom, above the caption) on stages >= 700 px wide, 'full' (centered in the free area, in place of
//     the figure) on narrower ones; under 500 px each row's label sits on its own line above its cells
//     (cells padded 4 px a side, not 10; 4 px clear of the free area's sides, not 8). A null cell is a gray "?".
//     Cells <= 24 characters, row labels <= 44 (as shown). Gray frame and column rules, white headers and cells, gray row labels.
//     -> { show({ runTime 0.8, lag 0.1 }) -> Anim, hide(), addRow(row, { after, runTime 0.6 }) -> Anim, fill(rowId, col, tex,
//          { color, runTime 0.6 }) -> Anim, setCell(rowId, col, tex, { color }) (instant), cell(rowId, col) -> { tex, color, x, y,
//          w, h }, mark(rowId, col) / unmark(rowId, col) (truth-blue frame, instant; kept through hide() and back with show()),
//          strike(rowId, col, { runTime 0.6 }) -> Anim,
//          flash(rowId) -> Anim, shrink() / grow() -> Anim (small and gray in the top-left corner, and back), rows(), inset(),
//          rect(), region(pad), mobs, destroy() }      col is a column index (0-based) or a column's header text.
(function (root) {
  const CH16 = {};

  // ------------------------------------------------------------ pure helpers: 3D vectors and the sphere
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const cleanV = (p) => p.map(clean);
  const val = (x) => (typeof x === 'function' ? x() : x);
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const L = Math.hypot(a[0], a[1], a[2]); return L < 1e-300 ? [0, 0, 0] : [a[0] / L, a[1] / L, a[2] / L]; },
  };
  const { add, sub, scale, dot, cross, len, norm } = v3;
  const lin = (a, ka, b, kb) => [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
  CH16.v3 = v3;
  CH16.ll = (lat, lon) => {
    const a = lat * RAD, o = lon * RAD;
    return cleanV([Math.cos(a) * Math.sin(o), -Math.cos(a) * Math.cos(o), Math.sin(a)]);
  };
  CH16.toLL = (p) => {
    const q = norm(val(p));
    const lat = Math.asin(Math.max(-1, Math.min(1, q[2]))) / RAD;
    const lon = Math.hypot(q[0], q[1]) < 1e-12 ? 0 : Math.atan2(q[0], -q[1]) / RAD;
    return [clean(lat), clean(lon)];
  };
  // the angle between a and b in radians (the arc length between them on the unit sphere)
  CH16.arc = (a, b) => { a = val(a); b = val(b); return Math.atan2(len(cross(a, b)), dot(a, b)); };
  CH16.slerp = (a, b, t) => {
    a = norm(val(a)); b = norm(val(b));
    const th = CH16.arc(a, b);
    if (th < 1e-12) return cleanV(a);
    if (Math.PI - th < 1e-9) throw new Error('CH16.slerp: the points are polar (no one shortest arc)');
    const s = Math.sin(th);
    return cleanV(norm(lin(a, Math.sin((1 - t) * th) / s, b, Math.sin(t * th) / s)));
  };
  CH16.mid = (a, b) => {
    const m = add(norm(val(a)), norm(val(b)));
    if (len(m) < 1e-9) throw new Error('CH16.mid: the points are polar (no one midpoint)');
    return cleanV(norm(m));
  };
  CH16.pole = (a, b) => {
    const c = cross(norm(val(a)), norm(val(b)));
    if (len(c) < 1e-9) throw new Error('CH16.pole: the points are equal or polar (no one great circle through them)');
    return cleanV(norm(c));
  };
  CH16.meet = (n1, n2) => {
    const c = cross(norm(val(n1)), norm(val(n2)));
    if (len(c) < 1e-9) throw new Error('CH16.meet: the poles name one great circle');
    const p = cleanV(norm(c));
    return [p, cleanV(scale(p, -1))];
  };
  CH16.turn = (p, axis, deg) => {
    p = val(p); const k = norm(val(axis)), a = deg * RAD, c = Math.cos(a), s = Math.sin(a);
    return cleanV(add(add(scale(p, c), scale(cross(k, p), s)), scale(k, dot(k, p) * (1 - c))));
  };
  CH16.circleBasis = (n) => {
    n = norm(val(n));
    let u = cross(n, [0, 0, 1]);
    u = len(u) < 1e-9 ? [1, 0, 0] : norm(u);
    return { u: cleanV(u), w: cleanV(cross(n, u)) };
  };
  // the point at `deg` on the great circle with pole n, counted from `zero` (a point on the circle)
  const zeroOn = (n, zero) => {
    const z = zero ? val(zero) : [0, -1, 0];
    const v = sub(z, scale(n, dot(n, z)));
    return len(v) < 1e-9 ? CH16.circleBasis(n).u : norm(v);
  };
  CH16.greatPt = (n, deg, zero) => {
    n = norm(val(n));
    const z = zeroOn(n, zero), a = deg * RAD;
    return cleanV(lin(z, Math.cos(a), cross(n, z), Math.sin(a)));
  };
  // the point at angular distance rad from c, in direction deg (0 toward `zero`, 90 to its right as seen from outside)
  const tangentAt = (c, zero) => {
    const z = zero ? val(zero) : [0, 0, 1];
    let u = sub(z, scale(c, dot(c, z)));
    if (len(u) < 1e-9) { const q = CH16.ll(0, 0); u = sub(q, scale(c, dot(c, q))); }
    if (len(u) < 1e-9) u = sub([1, 0, 0], scale(c, c[0]));
    return norm(u);
  };
  CH16.smallPt = (c, rad, deg, zero) => {
    c = norm(val(c));
    const u = tangentAt(c, zero), r = rad * RAD, a = deg * RAD;
    const dir = lin(u, Math.cos(a), cross(u, c), Math.sin(a));
    return cleanV(norm(lin(c, Math.cos(r), dir, Math.sin(r))));
  };
  // the unit tangent at v toward p (null when p is v or its polar point)
  const tangentTo = (v, p) => { const t = sub(p, scale(v, dot(v, p))); return len(t) < 1e-12 ? null : norm(t); };
  CH16.angle = (v, a, b) => {
    v = norm(val(v));
    const ta = tangentTo(v, norm(val(a))), tb = tangentTo(v, norm(val(b)));
    if (!ta || !tb) return NaN;
    return clean(Math.atan2(len(cross(ta, tb)), dot(ta, tb)) / RAD);
  };
  CH16.sum = (pts) => {
    const P = pts.map(val), n = P.length;
    let s = 0;
    for (let i = 0; i < n; i++) s += CH16.angle(P[i], P[(i + n - 1) % n], P[(i + 1) % n]);
    return clean(s);
  };
  CH16.excess = (pts) => clean(CH16.sum(pts) - 180 * (pts.length - 2));
  // the parallel (orthographic) view: yaw is the longitude that faces the viewer, a positive pitch looks from above
  CH16.view = (o = {}) => {
    const yaw = o.yaw ?? 0, pitch = o.pitch ?? 20, R = o.R ?? 3, at = o.at ? val(o.at) : [0, 0];
    const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
    const rot = (p) => { const x1 = c * p[0] + s * p[1], y1 = -s * p[0] + c * p[1]; return [x1, y1, p[2]]; };
    const V = { yaw, pitch, R, at };
    V.screen = (p) => { const q = rot(p); return [q[0], sp * q[1] + cp * q[2]]; };
    V.depth = (p) => { const q = rot(val(p)); return clean(cp * q[1] - sp * q[2]); };
    V.front = (p) => { const q = rot(val(p)); return cp * q[1] - sp * q[2] < 1e-9; };
    V.project = (p) => { const q = V.screen(val(p)); return [clean(at[0] + R * q[0]), clean(at[1] + R * q[1])]; };
    V.unproject = (w) => {
      const sx = (w[0] - at[0]) / R, sy = (w[1] - at[1]) / R, r2 = sx * sx + sy * sy;
      if (r2 > 1 + 1e-12) return null;
      const depth = -Math.sqrt(Math.max(0, 1 - r2));
      const x1 = sx, y1 = sp * sy + cp * depth, z1 = cp * sy - sp * depth;
      return cleanV([c * x1 - s * y1, s * x1 + c * y1, z1]);
    };
    return V;
  };

  // ------------------------------------------------------------ pure helpers: bowed segments
  // A circular arc from p to q whose middle sits b·|pq| to the left of p->q. phi (radians) is the angle between the chord
  // and the tangent at either end; beta runs from -phi to phi along the arc, in proportion to arc length.
  const turnRad = (b) => 2 * Math.atan(2 * b);
  const bowPoint = (p, q, b, t) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    if (L < 1e-15) return [p[0], p[1]];
    const ux = dx / L, uy = dy / L, c = L / 2, phi = turnRad(b), beta = phi * (2 * t - 1);
    let x, y;
    if (Math.abs(phi) < 1e-9) { x = L * t; y = 0; }
    else { x = c + c * Math.sin(beta) / Math.sin(phi); y = c * (Math.cos(beta) - Math.cos(phi)) / Math.sin(phi); }
    return [clean(p[0] + ux * x - uy * y), clean(p[1] + uy * x + ux * y)];
  };
  CH16.bowPts = (p, q, b, n = 48) => {
    p = val(p); q = val(q); b = val(b);
    const out = [];
    for (let i = 0; i <= n; i++) out.push(bowPoint(p, q, b, i / n));
    return out;
  };
  CH16.bowAt = (p, q, b, t) => bowPoint(val(p), val(q), val(b), t);
  CH16.bowTurn = (b) => clean(turnRad(val(b)) / RAD);
  CH16.bowTangent = (p, q, b, end = 'p') => {
    p = val(p); q = val(q); b = val(b);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, phi = turnRad(b);
    const d = end === 'q' ? [(p[0] - q[0]) / L, (p[1] - q[1]) / L] : [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const a = end === 'q' ? -phi : phi, c = Math.cos(a), s = Math.sin(a);
    return [clean(c * d[0] - s * d[1]), clean(s * d[0] + c * d[1])];
  };
  CH16.bowLen = (p, q, b) => {
    p = val(p); q = val(q); b = val(b);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), phi = Math.abs(turnRad(b));
    return phi < 1e-12 ? L : L * phi / Math.sin(phi);
  };

  const PURE = ['v3', 'll', 'toLL', 'arc', 'slerp', 'mid', 'pole', 'meet', 'turn', 'circleBasis', 'greatPt', 'smallPt', 'angle', 'sum', 'excess', 'view', 'bowPts', 'bowAt', 'bowTangent', 'bowTurn', 'bowLen'];
  if (typeof window === 'undefined') {
    // Node: the pure helpers only
    if (typeof module !== 'undefined' && module.exports) { const out = {}; for (const k of PURE) out[k] = CH16[k]; module.exports = out; }
    return;
  }

  // ------------------------------------------------------------ browser parts: shared bits
  const WHITE = '#FFFFFF', GRAY = '#888888', TRUTH = '#58C4DD', BLACK = '#000000';
  const pt = val;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const unit2 = (v) => { const L = Math.hypot(v[0], v[1]); return L < 1e-15 ? [1, 0] : [v[0] / L, v[1] / L]; };
  const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ang2 = (u, v) => Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / RAD;
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  const isStyle = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const boxOf = (pts, pad) => {
    const P = pts.filter((p) => p && Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (!P.length) return [-pad, -pad, pad, pad];
    return [Math.min(...P.map((p) => p[0])) - pad, Math.min(...P.map((p) => p[1])) - pad, Math.max(...P.map((p) => p[0])) + pad, Math.max(...P.map((p) => p[1])) + pad];
  };
  // an Anim made when it begins: hide and fill look at the stage as it is then
  function lazy(scene, runTime, make) {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { inner = make() || null; if (inner) { inner.scene = inner.scene || sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  }
  // fade out whatever of ms() is on stage when the Anim begins (an AN.arc fades with its wedge and label)
  const fadeOnStage = (scene, ms, runTime = 0.5) => lazy(scene, runTime, () => {
    const on = [...new Set(ms().filter((m) => m && m.scene))];
    return on.length ? E.AnimGroup(on.map((m) => (m.hide && m.parts ? m.hide() : E.FadeOut(m, { runTime })))) : null;
  });
  const sizeCache = new Map();
  const measureTex = (content, px) => {
    const key = px + '|' + content;
    if (!sizeCache.has(key)) {
      if (sizeCache.size > 800) sizeCache.clear();
      sizeCache.set(key, W.measure(content, { tex: true, size: px }));
    }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2; // how far a box reaches along a direction
  const nameTex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const plain = (s) => String(s).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_]/g, '').replace(/\s+/g, ' ').trim();
  const area = (scene) => { const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, S = scene.size; return { left: b.left, right: S.w - b.right, top: b.top, bottom: S.h - b.bottom, w: S.w - b.left - b.right }; };
  const offsetOf = (o) => (k) => { const v = o && o[k]; return (typeof v === 'function' ? v() : v) || 0; };
  const hudRegion = (scene, r, pad = 0) => {
    const a = scene.cam.toWorld([r.x, r.y + r.h]), b = scene.cam.toWorld([r.x + r.w, r.y]);
    return [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad];
  };
  // the lesson's tint list (empty outside a lesson page)
  const tints = () => { try { return (root.player && root.player.tintList && root.player.tintList()) || []; } catch (e) { return []; } };
  const tintTex = (tex) => {
    const list = tints();
    if (!list.length || !root.P || !root.P.tint) return tex;
    try { const t = root.P.tint.tex(tex, list); if (t === tex) return t; katex.renderToString(t, { throwOnError: true }); return t; } catch (e) { return tex; }
  };
  // plain words with $KaTeX$ between dollar signs, through the tint list; every word in its own span, so Write reveals it
  function renderRich(el, s) {
    el.innerHTML = '';
    const list = tints();
    if (list.length && root.P && root.P.tint) {
      try {
        el.innerHTML = root.P.tint.captionHTML(String(s), list);
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
        for (let n; (n = walk.nextNode());) if (!(n.parentElement && n.parentElement.closest('.katex'))) nodes.push(n);
        for (const n of nodes) {
          const frag = document.createDocumentFragment();
          for (const w of n.data.split(/(\s+)/)) { if (!w) continue; const sp = document.createElement('span'); sp.textContent = w; frag.appendChild(sp); }
          n.parentNode.replaceChild(frag, n);
        }
        return;
      } catch (e) { el.innerHTML = ''; }
    }
    for (const part of String(s).split(/(\$[^$]+\$)/)) {
      if (!part) continue;
      if (part.length > 2 && part[0] === '$' && part[part.length - 1] === '$') {
        const sp = document.createElement('span');
        try { katex.render(part.slice(1, -1), sp, { throwOnError: false, output: 'html' }); } catch (e) { sp.textContent = part; }
        el.appendChild(sp);
      } else {
        for (const w of part.split(/(\s+)/)) { if (!w) continue; const sp = document.createElement('span'); sp.textContent = w; el.appendChild(sp); }
      }
    }
  }
  const richCache = new Map();
  function measureRich(s, px) {
    const key = px + '|' + s + '|' + tints().length;
    if (richCache.has(key)) return richCache.get(key);
    if (richCache.size > 400) richCache.clear();
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;line-height:1.25;font-size:${px}px`;
    renderRich(el, s);
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    const out = { w: Math.ceil(r.width), h: Math.ceil(r.height) };
    if (!document.fonts || document.fonts.status === 'loaded') richCache.set(key, out);
    return out;
  }

  let classes = null;
  const cls = () => classes || (classes = (() => {
    // a path whose opacity is multiplied by `vis` (0 hides it without touching style.opacity, which the fades use)
    class VPath extends E.PathMob {
      constructor(pts, o) { super(pts, o); this.vis = 1; }
      draw(sc) { super.draw(sc); if (this.vis !== 1) this.el.setAttribute('opacity', (+this.el.getAttribute('opacity') || 0) * this.vis); }
    }
    // several polylines in one path; a draw-on reveals them in order (`lines` is set by an updater, or by `sample` for Runs)
    class Segs extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.lines = []; this.vis = 1; }
      worldPts() { const p = this.lines.flat(); return p.length ? p : [[0, 0]]; }
      drawLines(lines, t0, t1) {
        const el = this.el, L = lines.filter((l) => l.length > 1), n = L.length;
        let d = '';
        for (let i = 0; i < n; i++) {
          const a = i / n, b = (i + 1) / n, lo = Math.max(a, t0), hi = Math.min(b, t1);
          if (hi <= lo) continue;
          let sp = L[i].map((p) => this.toScreen(p));
          if (lo > a + 1e-12 || hi < b - 1e-12) { const len = G.pathLength(sp); sp = G.slicePath(sp, (lo - a) / (b - a) * len, (hi - a) / (b - a) * len); }
          sp.forEach((p, k) => { d += (k ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]); });
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        el.setAttribute('opacity', d ? this.style.opacity * this.vis : 0);
      }
      draw() { this.drawLines(this.lines, this.partial[0], this.partial[1]); }
    }
    // one side (near or far) of a curve on the sphere; partial is a window on the curve's parameter, so the near and far runs
    // of one curve draw on together, in the order of the parameter
    class Runs extends Segs {
      constructor(sp, sample, side, o) { super(o); this.sp = sp; this.sample = sample; this.side = side; }
      draw() {
        let P = [];
        try { P = this.sample() || []; } catch (e) { P = []; }
        this.lines = splitRuns(P, this.partial[0], this.partial[1], this.sp.view(), this.side);
        this.drawLines(this.lines, 0, 1);
      }
    }
    class VDot extends E.Dot {
      constructor(p, o) { super(p, o); this.vis = 1; }
      draw(sc) { super.draw(sc); this.el.setAttribute('opacity', this.style.opacity * this.vis); }
    }
    class VLabel extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; }
      draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    }
    class Rich extends E.Label {
      constructor(c, o) { super(c, Object.assign({}, o, { text: true })); }
      createEl() { const el = super.createEl(); el.style.whiteSpace = 'nowrap'; if (this.align === 'left') el.style.transformOrigin = '0 50%'; return el; }
      render(el) { el = el || this.el; renderRich(el, this.content); this.leaves = null; }
    }
    return { VPath, Segs, Runs, VDot, VLabel, Rich };
  })());

  // The runs of a sampled curve on one side of the sphere, as world polylines. t0, t1: the window drawn (fractions of the
  // parameter). Where the curve crosses the rim, both sides get the crossing point, so the near and far runs meet.
  function splitRuns(P, t0, t1, V, side) {
    const n = P.length;
    if (n < 2 || t1 <= t0) return [];
    const at = (u) => { const i = Math.min(n - 2, Math.max(0, Math.floor(u))), f = u - i; return f <= 0 ? P[i] : f >= 1 ? P[i + 1] : norm(lin(P[i], 1 - f, P[i + 1], f)); };
    const u0 = t0 * (n - 1), u1 = t1 * (n - 1);
    const W = [at(u0)];
    for (let i = Math.floor(u0) + 1; i < u1; i++) if (i > u0) W.push(P[i]);
    W.push(at(u1));
    const near = side === 'near', runs = [];
    let cur = null;
    const dep = (p) => V.depth(p), isFront = (d) => d < 1e-9;
    let dPrev = dep(W[0]);
    if (isFront(dPrev) === near) cur = [W[0]];
    for (let i = 1; i < W.length; i++) {
      const d = dep(W[i]), a = isFront(dPrev), b = isFront(d);
      if (a !== b) {
        const s = Math.abs(dPrev - d) < 1e-15 ? 0.5 : dPrev / (dPrev - d), c = norm(lin(W[i - 1], 1 - s, W[i], s));
        if (cur) { cur.push(c); runs.push(cur); cur = null; } else cur = [c];
      }
      if (cur) cur.push(W[i]);
      dPrev = d;
    }
    if (cur && cur.length > 1) runs.push(cur);
    return runs.map((r) => r.map((p) => V.project(p)));
  }
  const samples = (fn, from, to) => {
    const n = Math.max(16, Math.ceil(Math.abs(to - from) / 2)), out = [];
    for (let i = 0; i <= n; i++) out.push(fn(from + (to - from) * i / n));
    return out;
  };
  // the nearest multiple of step, kept inside [lo, hi]
  const snapIn = (v, step, lo, hi) => {
    let r = Math.round(v / step) * step;
    if (r > hi + 1e-9) r -= step;
    if (r < lo - 1e-9) r += step;
    r = Math.round(clamp(r, lo, hi) * 1e12) / 1e12;
    return Object.is(r, -0) ? 0 : r;
  };

  // a name or label beside a world point: `gap` px plus the half-size of its box, along a screen heading (degrees)
  function besideUpdater(scene, lab, heading, gap) {
    lab.addUpdater(() => {
      const h = heading() * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = lab.content ? measureTex(lab.content, lab.size * ui(scene)) : { w: 0, h: 0 }, off = gap * ui(scene) + half(m, ux, uy);
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  }
  // a there-and-back pulse of a stroke: wider and lighter
  function pulse(scene, ms) {
    let base = null;
    return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
      begin: () => { base = ms.map((m) => ({ stroke: m.style.stroke, width: m.style.width })); },
      update: (a) => { ms.forEach((m, i) => { m.style.stroke = E.lerpColor(base[i].stroke, '#ffffff', 0.5 * a); m.style.width = base[i].width + 2 * a; }); },
      finish: () => { ms.forEach((m, i) => { m.style.stroke = base[i].stroke; m.style.width = base[i].width; }); },
    }));
  }
  // strokes (single mobs, or groups drawn on together) are drawn on, staggered; fills fade in after them; dots and words last
  function showParts(parts, so = {}) {
    const rt = so.runTime ?? 1, lag = so.lag ?? 0.08, steps = [];
    const strokes = parts.strokes.map((g) => E.AnimGroup([].concat(g).map((m) => (m.show && m.parts ? m.show({ runTime: rt }) : E.Create(m, { runTime: rt })))));
    if (strokes.length) steps.push(E.LaggedStart(strokes, { lagRatio: lag }));
    if (parts.fills.length) steps.push(E.AnimGroup(parts.fills.map((m) => E.FadeIn(m, { runTime: 0.5 }))));
    const last = [...parts.dots.map((m) => E.Create(m, { runTime: 0.4 })), ...parts.words.filter((w) => w.content).map((m) => E.Write(m, { runTime: 0.6 }))];
    if (last.length) steps.push(E.AnimGroup(last));
    return E.Succession(steps);
  }
  // the common methods of an object made of parts
  function piece(scene, parts, regionPts) {
    const O = {};
    const all = () => [...new Set([...parts.strokes.flat(), ...parts.fills, ...parts.dots, ...parts.words, ...(parts.more ? parts.more() : [])])].filter(Boolean);
    Object.defineProperty(O, 'mobs', { get: all, enumerable: true });
    O.show = (so = {}) => own(scene, showParts(parts, so));
    O.hide = (ho = {}) => fadeOnStage(scene, all, ho.runTime ?? 0.5);
    O.flash = () => {
      const lines = parts.strokes.map((g) => [].concat(g)[0]).filter((m) => !(m.parts));
      const marks = parts.strokes.flat().filter((m) => m.parts && m.flash);
      return own(scene, E.AnimGroup([lines.length && pulse(scene, lines), ...marks.map((m) => m.flash()), ...[...parts.dots, ...parts.words].map((m) => E.Indicate(m, { scale: 1.3, runTime: 0.9 }))].filter(Boolean)));
    };
    O.region = (pad = 0.3) => boxOf(regionPts(), pad);
    O.destroy = () => { scene.remove(...all()); };
    return O;
  }
  // a fill that fades with its outline: if it is not on stage yet, it is added (faded in)
  const addIfOn = (scene, ref, ms) => { if (ref && ref.scene) for (const m of ms) if (m && !m.scene) scene.add(m); };

  // ------------------------------------------------------------ CH16.sphere
  function sphere(scene, o = {}) {
    const st = Object.assign({ at: [0, 0], R: 3, yaw: 0, pitch: 20, outline: true, color: WHITE }, o);
    const R = st.R, C0 = st.at.slice();
    const SP = { R, center: C0 };
    const cam = { yaw: st.yaw, pitch: st.pitch };
    let V = null, vkey = '';
    const view = () => { const k = cam.yaw + '|' + cam.pitch; if (k !== vkey) { vkey = k; V = CH16.view({ yaw: cam.yaw, pitch: cam.pitch, R, at: C0 }); } return V; };
    const proj = (p) => view().project(p);
    SP.view = view;
    SP.at = (p3) => () => view().project(pt(p3));
    SP.front = (p3) => view().front(pt(p3));
    SP.setView = (v = {}) => { if (v.yaw !== undefined) cam.yaw = v.yaw; if (v.pitch !== undefined) cam.pitch = v.pitch; scene.requestRender(); return SP; };
    SP.turnTo = (v = {}, to = {}) => {
      let from = null;
      const goal = () => ({ yaw: v.yaw ?? from.yaw, pitch: v.pitch ?? from.pitch });
      return own(scene, new E.Anim({ runTime: to.runTime ?? 1.2 }, {
        begin: () => { from = { yaw: cam.yaw, pitch: cam.pitch }; },
        update: (a) => { const g = goal(); cam.yaw = lerp(from.yaw, g.yaw, a); cam.pitch = lerp(from.pitch, g.pitch, a); },
        finish: () => { const g = goal(); cam.yaw = g.yaw; cam.pitch = g.pitch; scene.requestRender(); },
      }));
    };
    SP.region = (pad = 0.4) => [C0[0] - R - pad, C0[1] - R - pad, C0[0] + R + pad, C0[1] + R + pad];
    // on the far half a point's screen position is pushed out onto the rim (for fills)
    const rimOrProj = (p) => {
      const w = proj(p);
      if (view().front(p)) return w;
      const d = sub2(w, C0), L = Math.hypot(d[0], d[1]);
      return L < 1e-9 ? w : [C0[0] + d[0] * R / L, C0[1] + d[1] * R / L];
    };
    const objs = new Map(), order = [], spots = [];
    const reg = (id, O) => { if (objs.has(id)) throw new Error(`CH16.sphere: "${id}" exists`); objs.set(id, O); order.push(O); O.id = id; return O; };
    SP.get = (id) => objs.get(id);
    const curvePair = (sample, so) => {
      const { Runs } = cls();
      const near = new Runs(SP, sample, 'near', { stroke: so.color || WHITE, width: so.width ?? 2, z: 6 });
      const far = new Runs(SP, sample, 'far', { stroke: GRAY, width: 1.5, z: 2, dash: '6 5' });
      return { near, far };
    };
    const styleCurve = (pair, s) => {
      if (s.color !== undefined) pair.near.style.stroke = s.color;
      if (s.width !== undefined) pair.near.style.width = s.width;
      if (s.opacity !== undefined) { pair.near.style.opacity = s.opacity; pair.far.style.opacity = s.opacity; }
      scene.requestRender();
    };
    const runsOf = (pair) => () => ({ near: pair.near.lines.map((l) => l.map((p) => p.slice())), far: pair.far.lines.map((l) => l.map((p) => p.slice())) });
    const curveRegion = (sample) => () => { try { return (sample() || []).map(proj); } catch (e) { return []; } };
    // a name beside a point on the sphere: 'auto' points away from the sphere's center on screen
    const nameFor = (p3, content, dirSpec, so = {}) => {
      const { VLabel } = cls();
      const lab = new VLabel(content, { at: () => proj(norm(pt(p3))), size: so.size ?? 20, color: so.color || WHITE, z: 9 });
      const heading = () => {
        if (dirSpec !== undefined && dirSpec !== 'auto') return pt(dirSpec);
        const w = proj(norm(pt(p3))), d = sub2(w, C0);
        return Math.hypot(d[0], d[1]) < 1e-6 * R ? 45 : Math.atan2(d[1], d[0]) / RAD;
      };
      besideUpdater(scene, lab, heading, so.gap ?? 12);
      const base = so.color || WHITE;
      lab.baseColor = base;
      lab.addUpdater(() => { lab.color = view().front(norm(pt(p3))) ? lab.baseColor : GRAY; });
      return lab;
    };

    // the outline
    const { VPath, Segs, VDot, VLabel } = cls();
    const ring = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * 2 * Math.PI; ring.push([C0[0] + R * Math.cos(a), C0[1] + R * Math.sin(a)]); }
    const outlineMob = new VPath(ring, { stroke: st.color, width: 2, z: 3 });
    const outParts = { strokes: st.outline ? [outlineMob] : [], fills: [], dots: [], words: [] };
    SP.outline = Object.assign(piece(scene, outParts, () => ring), { mob: outlineMob, set: (s = {}) => { if (s.color !== undefined) outlineMob.style.stroke = s.color; if (s.width !== undefined) outlineMob.style.width = s.width; scene.requestRender(); return SP.outline; } });

    // ---------------------------------------------------------- points
    SP.point = (id, p3, so = {}) => {
      const s = Object.assign({ name: '', color: WHITE, labelDir: 'auto', dot: true }, so);
      let P = p3;
      const cur = () => norm(pt(P));
      const nearDot = new VDot(proj(cur()), { r: 4, style: { fill: s.color, stroke: 'none', width: 0 }, z: 8 });
      const farDot = new VDot(proj(cur()), { r: 3, style: { fill: 'none', stroke: GRAY, width: 1.5 }, z: 8 });
      nearDot.addUpdater(() => { const q = cur(); nearDot.p = proj(q); nearDot.vis = view().front(q) ? 1 : 0; });
      farDot.addUpdater(() => { const q = cur(); farDot.p = proj(q); farDot.vis = view().front(q) ? 0 : 1; });
      const name = s.name ? nameFor(cur, tintTex(nameTex(String(s.name))), s.labelDir, { color: WHITE }) : null;
      const parts = { strokes: [], fills: [], dots: s.dot ? [nearDot, farDot] : [], words: name ? [name] : [] };
      const O = piece(scene, parts, () => [proj(cur())]);
      O.p3 = () => cleanV(cur());
      O.set = (x) => {
        if (isStyle(x)) {
          if (x.color !== undefined) nearDot.style.fill = x.color;
          if (x.name !== undefined && name) name.setContent(tintTex(nameTex(String(x.name))));
        } else P = x;
        scene.requestRender();
        return O;
      };
      O.moveTo = (target, mo = {}) => {
        let from = null, to = null;
        return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
          begin: () => { from = cur(); to = norm(pt(target)); },
          update: (a) => {
            let q;
            try { q = CH16.slerp(from, to, a); } catch (e) { q = CH16.turn(from, CH16.circleBasis(from).u, 180 * a); }
            P = q;
          },
          finish: () => { P = target; scene.requestRender(); },
        }));
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- great circles
    const isPair = (x) => Array.isArray(x) && x.length === 2 && (Array.isArray(x[0]) || typeof x[0] === 'function');
    SP.great = (id, spec, so = {}) => {
      const s = Object.assign({ color: WHITE, width: 2, zero: null, from: -180, to: 180 }, so);
      let poleSpec = spec;
      const range = { from: s.from, to: s.to };
      const poleNow = () => (isPair(poleSpec) ? CH16.pole(pt(poleSpec[0]), pt(poleSpec[1])) : norm(pt(poleSpec)));
      const zero = () => (s.zero ? pt(s.zero) : undefined);
      const P3 = (deg) => CH16.greatPt(poleNow(), deg, zero());
      const sample = () => { const n = poleNow(), z = zero(); return samples((d) => CH16.greatPt(n, d, z), range.from, range.to); };
      const pair = curvePair(sample, s);
      const O = piece(scene, { strokes: [[pair.near, pair.far]], fills: [], dots: [], words: [] }, curveRegion(sample));
      O.near = pair.near; O.far = pair.far; O.runs = runsOf(pair);
      O.pole = () => cleanV(poleNow());
      O.p3 = (deg) => P3(deg);
      O.setPole = (n) => { poleSpec = n; scene.requestRender(); return O; };
      O.setRange = (from, to) => { range.from = from; range.to = to; scene.requestRender(); return O; };
      O.set = (x) => { styleCurve(pair, x || {}); return O; };
      O.sweep = (wo = {}) => {
        const f = clamp(((wo.from ?? range.from) - range.from) / ((range.to - range.from) || 1), 0, 1);
        return own(scene, new E.Anim({ runTime: wo.runTime ?? 1 }, {
          begin: (sc) => { for (const m of [pair.near, pair.far]) { m.partial = [f, f]; if (!m.scene) (sc || scene).add(m); } },
          update: (a) => { for (const m of [pair.near, pair.far]) m.partial = [f * (1 - a), f + (1 - f) * a]; },
          finish: () => { for (const m of [pair.near, pair.far]) m.partial = [0, 1]; },
        }));
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- small circles
    SP.small = (id, c, rad, so = {}) => {
      const s = Object.assign({ color: WHITE, width: 2 }, so);
      let C = c, Rd = rad;
      const sample = () => { const cc = norm(pt(C)), r = pt(Rd); return samples((d) => CH16.smallPt(cc, r, d), -180, 180); };
      const pair = curvePair(sample, s);
      const O = piece(scene, { strokes: [[pair.near, pair.far]], fills: [], dots: [], words: [] }, curveRegion(sample));
      O.near = pair.near; O.far = pair.far; O.runs = runsOf(pair);
      O.set = (x, r2) => { if (isStyle(x)) styleCurve(pair, x); else { C = x; if (r2 !== undefined) Rd = r2; scene.requestRender(); } return O; };
      O.rad = () => pt(Rd);
      O.to = (r2, to = {}) => {
        let from = 0;
        return own(scene, new E.Anim({ runTime: to.runTime ?? 1 }, {
          begin: () => { from = pt(Rd); },
          update: (a) => { Rd = lerp(from, r2, a); },
          finish: () => { Rd = r2; scene.requestRender(); },
        }));
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- arcs of great circles
    const arcSample = (A, B, long) => {
      A = norm(A); B = norm(B);
      const th = CH16.arc(A, B) / RAD;
      if (th < 1e-9) return [A, A];
      const n = CH16.pole(A, B);
      return samples((d) => CH16.greatPt(n, d, A), 0, long ? th - 360 : th);
    };
    SP.arc = (id, a, b, so = {}) => {
      const s = Object.assign({ color: WHITE, width: 2, long: false }, so);
      let A = a, B = b;
      const sample = () => arcSample(pt(A), pt(B), s.long);
      const pair = curvePair(sample, s);
      const O = piece(scene, { strokes: [[pair.near, pair.far]], fills: [], dots: [], words: [] }, curveRegion(sample));
      O.near = pair.near; O.far = pair.far; O.runs = runsOf(pair);
      O.set = (x, y) => { if (isStyle(x)) styleCurve(pair, x); else { A = x; B = y; scene.requestRender(); } return O; };
      O.len = () => { const th = CH16.arc(norm(pt(A)), norm(pt(B))); return R * (s.long ? 2 * Math.PI - th : th); };
      return reg(id, O);
    };

    // ---------------------------------------------------------- angle marks
    const markLabel = (L, m) => (L === 'measure' ? `${Math.round(m * 10) / 10}^{\\circ}` : typeof L === 'function' ? L(m) : (L || ''));
    SP.angle = (id, v, a, b, so = {}) => {
      const s = Object.assign({ color: WHITE, label: '', right: 'auto', radius: 0.35, width: 2.5, labelGap: 8, size: 18 }, so);
      let Vs = v, As = a, Bs = b;
      const geo = () => {
        const Vp = norm(pt(Vs)), ta = tangentTo(Vp, norm(pt(As))), tb = tangentTo(Vp, norm(pt(Bs)));
        if (!ta || !tb) return null;
        const m = Math.atan2(len(cross(ta, tb)), dot(ta, tb)) / RAD;
        return { Vp, ta, tb, m };
      };
      const isRight = (m) => s.right === true || (s.right === 'auto' && Math.abs(m - 90) < 0.5);
      const path = new VPath([[0, 0], [0, 0]], { stroke: s.color, width: s.width, z: 7, cap: 'butt' });
      path.addUpdater(() => {
        const g = geo();
        if (!g) { path.vis = 0; return; }
        const r3 = s.radius / R;
        let pts;
        if (isRight(g.m)) {
          const k = 0.7 * r3, e2 = norm(sub(g.tb, scale(g.ta, dot(g.ta, g.tb))));
          pts = [add(g.Vp, scale(g.ta, k)), add(add(g.Vp, scale(g.ta, k)), scale(e2, k)), add(g.Vp, scale(e2, k))];
        } else {
          const e2 = len(sub(g.tb, scale(g.ta, dot(g.ta, g.tb)))) < 1e-12 ? cross(g.Vp, g.ta) : norm(sub(g.tb, scale(g.ta, dot(g.ta, g.tb))));
          const n = Math.max(6, Math.ceil(g.m / 4));
          pts = [];
          for (let i = 0; i <= n; i++) { const al = g.m * RAD * i / n; pts.push(add(g.Vp, scale(lin(g.ta, Math.cos(al), e2, Math.sin(al)), r3))); }
        }
        path.pts = pts.map((p) => view().project(p));
        path.vis = view().front(g.Vp) ? 1 : 0;
      });
      const lab = new VLabel('', { at: () => { const g = geo(); if (!g) return proj(norm(pt(Vs))); const bis = norm(add(g.ta, g.tb)); return view().project(add(g.Vp, scale(len(bis) < 1e-9 ? cross(g.Vp, g.ta) : bis, s.radius / R))); }, size: s.size, color: s.color, z: 9 });
      let shown = null;
      try { const g0 = geo(); if (g0) { shown = tintTex(markLabel(s.label, g0.m)); lab.setContent(shown); } } catch (e) { /* drawn on the next frame */ }
      lab.addUpdater(() => {
        const g = geo();
        const content = g ? tintTex(markLabel(s.label, g.m)) : '';
        if (content !== shown) { shown = content; lab.setContent(content); }
        const V0 = g ? proj(g.Vp) : [0, 0], A0 = lab.at();
        const dir = unit2(sub2(A0, V0)), m = content ? measureTex(content, lab.size * ui(scene)) : { w: 0, h: 0 }, off = s.labelGap * ui(scene) + half(m, dir[0], dir[1]);
        lab.dx = dir[0] * off; lab.dy = -dir[1] * off;
        lab.color = s.color;
        lab.vis = g && view().front(g.Vp) && path.partial[1] > 0.999 ? 1 : 0;
      });
      const parts = { strokes: [path], fills: [], dots: [], words: [lab] };
      const O = piece(scene, parts, () => path.pts);
      O.path = path; O.label = lab;
      O.value = () => { const g = geo(); return g ? clean(g.m) : NaN; };
      O.set = (x, y, z) => {
        if (isStyle(x)) {
          for (const k of ['color', 'label', 'right', 'radius', 'width']) if (x[k] !== undefined) s[k] = x[k];
          path.style.stroke = s.color; path.style.width = s.width;
          if (x.label !== undefined && path.scene && !lab.scene) scene.add(lab);
        } else { Vs = x; As = y; Bs = z; }
        scene.requestRender();
        return O;
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- spherical polygons
    SP.poly = (id, pts, so = {}) => {
      const s = Object.assign({ color: WHITE, fill: null, fillOpacity: 0.15, names: null, width: 2 }, so);
      let Ps = pts.slice();
      const cur = () => Ps.map((p) => norm(pt(p)));
      const sample = () => {
        const P = cur(), n = P.length, out = [];
        for (let i = 0; i < n; i++) { const seg = arcSample(P[i], P[(i + 1) % n], false); out.push(...(i ? seg.slice(1) : seg)); }
        return out;
      };
      const pair = curvePair(sample, s);
      const fill = new VPath([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: 4, style: { fill: s.fill || s.color, fillOpacity: s.fillOpacity } });
      fill.addUpdater(() => { const S = sample(); fill.pts = S.map(rimOrProj); fill.vis = S.some((p) => view().front(p)) ? 1 : 0; });
      const centroid2 = () => { const w = cur().map(proj); return [w.reduce((t, p) => t + p[0], 0) / w.length, w.reduce((t, p) => t + p[1], 0) / w.length]; };
      const names = (s.names || []).map((nm, i) => {
        if (!nm) return null;
        const heading = () => { const w = proj(cur()[i]), d = sub2(w, centroid2()); return Math.hypot(d[0], d[1]) < 1e-9 ? 90 : Math.atan2(d[1], d[0]) / RAD; };
        return nameFor(() => cur()[i], tintTex(nameTex(String(nm))), heading, { color: WHITE });
      }).filter(Boolean);
      const marks = new Map();
      const parts = { strokes: [[pair.near, pair.far]], fills: s.fill ? [fill] : [], dots: [], words: names, more: () => [...marks.values()].flatMap((m) => m.mobs) };
      const O = piece(scene, parts, curveRegion(sample));
      O.near = pair.near; O.far = pair.far; O.fillMob = fill; O.runs = runsOf(pair);
      O.angle = (i) => { const P = cur(), n = P.length; return CH16.angle(P[i], P[(i + n - 1) % n], P[(i + 1) % n]); };
      O.sum = () => CH16.sum(cur());
      O.set = (x) => {
        if (isStyle(x)) {
          styleCurve(pair, x);
          if (x.fill !== undefined) {
            if (x.fill) { fill.style.fill = x.fill; if (!parts.fills.includes(fill)) parts.fills.push(fill); addIfOn(scene, pair.near, [fill]); }
            else { parts.fills.length = 0; if (fill.scene) scene.remove(fill); }
          }
          if (x.fillOpacity !== undefined) fill.style.fillOpacity = x.fillOpacity;
        } else Ps = x.slice();
        scene.requestRender();
        return O;
      };
      O.mark = (i, mo = {}) => {
        if (marks.has(i)) return marks.get(i).set(mo);
        const n = Ps.length;
        const m = SP.angle(`${id}:${i}`, () => cur()[i], () => cur()[(i + n - 1) % n], () => cur()[(i + 1) % n], Object.assign({ color: s.color }, mo));
        marks.set(i, m);
        return m;
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- hemispheres
    // The visible part of the hemisphere p·n >= 0: the near run of the great circle with pole n (from e to -e through its
    // front-most point f), closed by the rim arc on n's side (from -e to e through s, the rim point along n's on-screen
    // direction). With n straight at the viewer it is the whole disk; straight away from the viewer, nothing.
    const capPts = (n) => {
      const Vw = view(), d = [Vw.depth([1, 0, 0]), Vw.depth([0, 1, 0]), Vw.depth([0, 0, 1])]; // into the screen
      const e0 = cross(n, d);
      if (len(e0) < 1e-9) return dot(n, d) < 0 ? ring.slice(0, -1) : [];
      const e = norm(e0), f = norm(lin(d, -1, n, dot(d, n))), s = norm(lin(n, 1, d, -dot(n, d)));
      const out = [];
      for (let i = 0; i <= 90; i++) { const a = (90 - 2 * i) * RAD; out.push(proj(lin(f, Math.cos(a), e, Math.sin(a)))); }
      for (let i = 1; i < 90; i++) { const a = (-90 + 2 * i) * RAD; out.push(proj(lin(s, Math.cos(a), e, Math.sin(a)))); }
      return out;
    };
    SP.cap = (id, n, so = {}) => {
      const s = Object.assign({ color: GRAY, opacity: 0.15 }, so);
      let Ns = n;
      const N = () => norm(pt(Ns));
      const fill = new VPath([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: 4, style: { fill: s.color, fillOpacity: s.opacity } });
      fill.addUpdater(() => { const P = capPts(N()); fill.pts = P.length ? P : [C0, C0, C0]; fill.vis = P.length ? 1 : 0; });
      const O = piece(scene, { strokes: [], fills: [fill], dots: [], words: [] }, () => capPts(N()));
      O.fillMob = fill;
      O.pole = () => cleanV(N());
      O.set = (x) => {
        if (isStyle(x)) { if (x.color !== undefined) fill.style.fill = x.color; if (x.opacity !== undefined) fill.style.fillOpacity = x.opacity; }
        else Ns = x;
        scene.requestRender();
        return O;
      };
      O.flash = () => {
        let fo = 0;
        return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
          begin: () => { fo = fill.style.fillOpacity; },
          update: (a) => { fill.style.fillOpacity = Math.min(1, fo * (1 + 1.5 * a)); },
          finish: () => { fill.style.fillOpacity = fo; scene.requestRender(); },
        }));
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- planes, axes, straight segments, labels
    SP.plane = (id, n, d, so = {}) => {
      const s = Object.assign({ color: GRAY, opacity: 0.1, size: 4.2, cut: true, cutColor: null }, so);
      let Ns = n, Ds = d;
      const N = () => norm(pt(Ns)), Dv = () => pt(Ds);
      const sq = new VPath([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: GRAY, width: 1, z: 1, style: { fill: s.color, fillOpacity: s.opacity }, join: 'miter' });
      sq.addUpdater(() => {
        const nn = N(), { u, w } = CH16.circleBasis(nn), c = scale(nn, Dv()), k = s.size / R;
        sq.pts = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => proj(add(c, lin(u, a * k, w, b * k))));
      });
      const sample = () => { const dd = Dv(); if (Math.abs(dd) >= 1) return []; const r = Math.acos(dd) / RAD, nn = N(); return samples((deg) => CH16.smallPt(nn, r, deg), -180, 180); };
      const pair = curvePair(sample, { color: s.cutColor || s.color });
      const parts = { strokes: s.cut ? [sq, [pair.near, pair.far]] : [sq], fills: [], dots: [], words: [] };
      const O = piece(scene, parts, () => sq.pts);
      O.near = pair.near; O.far = pair.far; O.square = sq; O.runs = runsOf(pair);
      O.d = () => Dv();
      O.cutRadius = () => { const dd = Dv(); return Math.abs(dd) >= 1 ? 0 : clean(R * Math.sqrt(1 - dd * dd)); };
      O.set = (x) => {
        if (isStyle(x)) {
          if (x.color !== undefined) sq.style.fill = x.color;
          if (x.opacity !== undefined) sq.style.fillOpacity = x.opacity;
          if (x.cutColor !== undefined) pair.near.style.stroke = x.cutColor;
        } else Ds = x;
        scene.requestRender();
        return O;
      };
      O.to = (d2, to = {}) => {
        let from = 0;
        return own(scene, new E.Anim({ runTime: to.runTime ?? 1 }, {
          begin: () => { from = Dv(); },
          update: (a) => { Ds = lerp(from, d2, a); },
          finish: () => { Ds = d2; scene.requestRender(); },
        }));
      };
      return reg(id, O);
    };
    SP.axis = (id, n, so = {}) => {
      const s = Object.assign({ color: GRAY, dash: true, extend: 1.15, width: 1.5 }, so);
      const N = () => norm(pt(n));
      const solid = new Segs({ stroke: s.color, width: s.width, z: 6 });
      const dashed = new Segs({ stroke: s.color, width: s.width, z: 2, dash: '6 5' });
      const pieces = () => {
        const nn = N(), e = s.extend, O3 = [0, 0, 0];
        const out = [[nn, scale(nn, e)], [scale(nn, -1), scale(nn, -e)]];
        const back = view().depth(nn) > 0 ? nn : scale(nn, -1), front = scale(back, -1);
        return { solid: [...out, [O3, front], ...(s.dash ? [] : [[O3, back]])], dashed: s.dash ? [[O3, back]] : [] };
      };
      solid.addUpdater(() => { solid.lines = pieces().solid.map((l) => l.map(proj)); });
      dashed.addUpdater(() => { dashed.lines = pieces().dashed.map((l) => l.map(proj)); });
      const O = piece(scene, { strokes: [[solid, dashed]], fills: [], dots: [], words: [] }, () => [proj(scale(N(), s.extend)), proj(scale(N(), -s.extend))]);
      O.set = (x = {}) => { for (const m of [solid, dashed]) { if (x.color !== undefined) m.style.stroke = x.color; if (x.width !== undefined) m.style.width = x.width; } scene.requestRender(); return O; };
      return reg(id, O);
    };
    SP.seg3 = (id, a, b, so = {}) => {
      const s = Object.assign({ color: WHITE, dash: null, width: 2 }, so);
      let A = a, B = b;
      const line = new VPath([[0, 0], [0, 0]], { stroke: s.color, width: s.width, z: 6, dash: s.dash === true ? '6 5' : s.dash || null });
      line.addUpdater(() => { line.pts = [proj(pt(A)), proj(pt(B))]; });
      const O = piece(scene, { strokes: [line], fills: [], dots: [], words: [] }, () => line.pts);
      O.line = line;
      O.set = (x, y) => {
        if (isStyle(x)) { if (x.color !== undefined) line.style.stroke = x.color; if (x.dash !== undefined) line.style.dash = x.dash === true ? '6 5' : x.dash || null; if (x.width !== undefined) line.style.width = x.width; }
        else { A = x; B = y; }
        scene.requestRender();
        return O;
      };
      return reg(id, O);
    };
    SP.label = (id, p3, tex, so = {}) => {
      const s = Object.assign({ dir: 'auto', size: 20, color: WHITE }, so);
      let P = p3;
      const lab = nameFor(() => pt(P), tintTex(String(tex)), s.dir, { size: s.size, color: s.color, gap: 10 });
      const O = piece(scene, { strokes: [], fills: [], dots: [], words: [lab] }, () => [proj(norm(pt(P)))]);
      O.label = lab;
      O.set = (x) => {
        if (isStyle(x)) { if (x.color !== undefined) lab.baseColor = x.color; if (x.tex !== undefined) lab.setContent(tintTex(String(x.tex))); }
        else P = x;
        scene.requestRender();
        return O;
      };
      return reg(id, O);
    };

    // ---------------------------------------------------------- tracks for CH10.handle
    const track = (P3, so, kind) => {
      const from = so.from ?? -180, to = so.to ?? 180, snapDeg = so.snapDeg || null;
      const at = (deg) => view().project(P3(deg));
      const d2 = (deg, q) => { const w = at(deg); return (w[0] - q[0]) ** 2 + (w[1] - q[1]) ** 2; };
      const param = (p) => {
        const q = pt(p), Vw = view();
        const n = Math.max(1, Math.ceil(to - from));
        let best = null, bd = Infinity;
        for (const nearOnly of [true, false]) {
          for (let i = 0; i <= n; i++) {
            const deg = from + (to - from) * i / n;
            if (nearOnly && !Vw.front(P3(deg))) continue;
            const dd = d2(deg, q);
            if (dd < bd) { bd = dd; best = deg; }
          }
          if (best !== null) break;
        }
        // refine: a finer search around the best sample, then Newton steps on the screen distance
        let step = (to - from) / n;
        for (let k = 0; k < 3; k++) {
          step /= 10;
          const c0 = best;
          for (let j = -10; j <= 10; j++) { const deg = clamp(c0 + j * step, from, to), dd = d2(deg, q); if (dd < bd) { bd = dd; best = deg; } }
        }
        const h = 1e-4;
        for (let k = 0; k < 8; k++) {
          const w = at(best), a1 = at(best + h), a0 = at(best - h), T = [(a1[0] - a0[0]) / (2 * h), (a1[1] - a0[1]) / (2 * h)], TT = T[0] * T[0] + T[1] * T[1];
          if (TT < 1e-18) break;
          const stp = clamp(((q[0] - w[0]) * T[0] + (q[1] - w[1]) * T[1]) / TT, -step * 10, step * 10), next = clamp(best + stp, from, to);
          if (d2(next, q) > d2(best, q) + 1e-18) break;
          const moved = Math.abs(next - best);
          best = next;
          if (moved < 1e-12) break;
        }
        const dv = clamp(best, from, to);
        return snapDeg ? snapIn(dv, snapDeg, from, to) : clean(dv);
      };
      const proj2 = (p) => at(param(p));
      Object.assign(proj2, {
        kind, param, at, p3: (deg) => cleanV(P3(deg)),
        tangent: (p) => { const d = param(p), a1 = at(Math.min(to, d + 0.5)), a0 = at(Math.max(from, d - 0.5)); return unit2(sub2(a1, a0)); },
        away: (p) => { const w = pt(p), d = sub2(w, C0); return Math.hypot(d[0], d[1]) < 1e-9 ? 90 : Math.atan2(d[1], d[0]) / RAD; },
        snapWorld: () => (snapDeg ? R * snapDeg * RAD * (kind === 'small' ? Math.sin(pt(so.rad) * RAD) : 1) : 0),
      });
      return proj2;
    };
    SP.onGreat = (n, so = {}) => track((deg) => CH16.greatPt(norm(pt(n)), deg, so.zero ? pt(so.zero) : undefined), so, 'great');
    SP.onSmall = (c, rad, so = {}) => track((deg) => CH16.smallPt(norm(pt(c)), pt(rad), deg, so.zero ? pt(so.zero) : undefined), Object.assign({}, so, { rad }), 'small');

    SP.spot = (id, p3) => {
      const m = new VDot(proj(norm(pt(p3))), { r: 4, style: { fill: BLACK, fillOpacity: 0, stroke: 'none', width: 0 }, z: 30, attrs: { 'data-spot': id, 'aria-hidden': 'true' } });
      m.addUpdater(() => { m.p = proj(norm(pt(p3))); });
      scene.add(m);
      spots.push(m);
      return m;
    };

    const everything = () => [...SP.outline.mobs, ...order.flatMap((O) => O.mobs)];
    SP.show = (so = {}) => own(scene, E.LaggedStart([SP.outline.show(so), ...order.map((O) => O.show(so))], { lagRatio: so.lag ?? 0.08 }));
    SP.hide = (ho = {}) => fadeOnStage(scene, everything, ho.runTime ?? 0.5);
    SP.destroy = () => { scene.remove(...everything(), ...spots); };
    Object.defineProperty(SP, 'mobs', { get: () => [...everything(), ...spots], enumerable: true });
    return SP;
  }
  CH16.sphere = sphere;

  // ------------------------------------------------------------ CH16.bow
  // short strokes square to a direction, at a point (n of them, 5 px apart), as Segs lines
  const tickLines = (scene, c, u, n, lenPx = 12, gapPx = 5) => {
    const k = ui(scene) / scene.cam.s, nn = [-u[1], u[0]], hl = lenPx / 2 * k, out = [];
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * gapPx * k, m = [c[0] + u[0] * s, c[1] + u[1] * s];
      out.push([[m[0] - nn[0] * hl, m[1] - nn[1] * hl], [m[0] + nn[0] * hl, m[1] + nn[1] * hl]]);
    }
    return out;
  };
  function bow(scene, p, q, o = {}) {
    const st = Object.assign({ bow: 0, color: WHITE, width: 2, dash: null, label: '', ticks: 0, z: 6, side: 'auto', size: 17, labelGap: 10 }, o);
    const { Segs } = cls();
    const P = () => pt(p), Q = () => pt(q);
    let bSpec = st.bow;
    const B = () => pt(bSpec);
    const T = {};
    T.pts = () => CH16.bowPts(P(), Q(), B());
    const line = new E.PathMob(T.pts(), { stroke: st.color, width: st.width, z: st.z, cap: 'round', dash: st.dash || null });
    line.addUpdater(() => { line.pts = T.pts(); });
    T.line = line;
    T.len = () => CH16.bowLen(P(), Q(), B());
    T.at = (t) => () => CH16.bowAt(P(), Q(), B(), t);
    T.mid = () => T.at(0.5);
    T.tangent = (end = 'p') => CH16.bowTangent(P(), Q(), B(), end);
    T.tip = (end = 'p', d = 0.4) => () => { const L = T.len(), t = L > 1e-12 ? Math.min(1, d / L) : 0; return CH16.bowAt(P(), Q(), B(), end === 'q' ? 1 - t : t); };
    T.turn = () => CH16.bowTurn(B());
    T.bow = () => B();
    T.setBow = (b) => { bSpec = b; scene.requestRender(); return T; };
    T.toBow = (b, to = {}) => {
      let from = 0;
      return own(scene, new E.Anim({ runTime: to.runTime ?? 1.2 }, {
        begin: () => { from = B(); },
        update: (a) => { bSpec = lerp(from, b, a); },
        finish: () => { bSpec = b; scene.requestRender(); },
      }));
    };
    const label = new E.Label(tintTex(String(st.label || '')), { at: () => CH16.bowAt(P(), Q(), B(), 0.5), size: st.size, color: st.color, z: st.z + 3 });
    label.addUpdater(() => {
      const d = unit2(sub2(Q(), P())), nl = [-d[1], d[0]];
      const sgn = st.side === 'auto' ? (B() < 0 ? 1 : -1) : st.side;
      const ux = nl[0] * sgn, uy = nl[1] * sgn, m = label.content ? measureTex(label.content, st.size * ui(scene)) : { w: 0, h: 0 }, off = st.labelGap * ui(scene) + half(m, ux, uy);
      label.dx = ux * off; label.dy = -uy * off; label.color = st.color;
    });
    T.label = label;
    const ticks = new Segs({ stroke: st.color, width: 2, z: st.z + 2, cap: 'butt' });
    ticks.addUpdater(() => { ticks.lines = st.ticks > 0 ? tickLines(scene, CH16.bowAt(P(), Q(), B(), 0.5), unit2(sub2(Q(), P())), st.ticks) : []; ticks.style.stroke = st.color; });
    T.tickMob = ticks;
    Object.defineProperty(T, 'mobs', { get: () => [line, label, ticks], enumerable: true });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const first = [E.Create(line, { runTime: rt }), st.ticks > 0 && E.Create(ticks, { runTime: 0.4 })].filter(Boolean);
      return own(scene, E.Succession([E.AnimGroup(first), ...(label.content ? [E.Write(label, { runTime: 0.6 })] : [])]));
    };
    T.hide = (ho = {}) => fadeOnStage(scene, () => T.mobs, ho.runTime ?? 0.5);
    T.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(line, { color: st.color, runTime: 1 }), label.content && label.scene && E.Indicate(label, { scale: 1.2, runTime: 1 })].filter(Boolean)));
    T.set = (so = {}) => {
      for (const k of ['color', 'width', 'dash', 'label', 'ticks', 'size']) if (so[k] !== undefined) st[k] = so[k];
      line.style.stroke = st.color; line.style.width = st.width; line.style.dash = st.dash || null;
      label.size = st.size;
      if (so.label !== undefined) { label.setContent(tintTex(String(st.label || ''))); if (st.label && line.scene && line.partial[1] >= 1 && !label.scene) scene.add(label); }
      if (so.ticks !== undefined && st.ticks > 0 && line.scene && line.partial[1] >= 1 && !ticks.scene) scene.add(ticks);
      scene.requestRender();
      return T;
    };
    T.region = (pad = 0.3) => boxOf(T.pts(), pad);
    T.destroy = () => { scene.remove(...T.mobs); };
    return T;
  }
  CH16.bow = bow;

  // an AN.arc whose Anims know their scene, so finish() works on an Anim that was never played
  const ownedArc = (scene, v, p, q, o) => {
    const m = AN.arc(scene, v, p, q, o);
    for (const k of ['show', 'hide', 'flash']) { const f = m[k]; m[k] = (...a) => own(scene, f(...a)); }
    return m;
  };
  const arcOpts = (mo = {}, base = {}) => {
    const out = Object.assign({}, base);
    for (const k of ['color', 'label', 'right', 'labelColor', 'fill', 'width', 'size']) if (mo[k] !== undefined) out[k] = mo[k];
    if (mo.radius !== undefined) out.rpx = mo.radius;
    if (typeof out.label === 'string' && out.label && out.label !== 'measure') out.label = tintTex(out.label);
    return out;
  };
  const restyleArc = (m, mo) => { const set = arcOpts(mo); if (Object.keys(set).length) m.set(set); return m; };
  // a dot and a name for a flat point
  const flatPoint = (scene, P, name, heading, o = {}) => {
    const dot = new E.Dot(P(), { r: 4, style: { fill: o.color || WHITE, stroke: 'none', width: 0 }, z: o.z ?? 8 });
    dot.addUpdater(() => { dot.p = P(); });
    const lab = name ? besideUpdater(scene, new E.Label(tintTex(nameTex(String(name))), { at: P, size: o.size ?? 19, color: WHITE, z: (o.z ?? 8) + 1 }), heading, 14) : null;
    return { dot, lab };
  };
  // a color change of mobs to `to`, set exactly at the end
  const recolor = (scene, ms, to, runTime = 0.6) => {
    let from = null;
    return own(scene, new E.Anim({ runTime }, {
      begin: () => { from = ms.map((m) => m.style.stroke); },
      update: (a) => { ms.forEach((m, i) => { m.style.stroke = E.lerpColor(from[i], to, a); }); },
      finish: () => { for (const m of ms) m.style.stroke = to; scene.requestRender(); },
    }));
  };

  // ------------------------------------------------------------ CH16.quad
  function quad(scene, o = {}) {
    const st = Object.assign({ A: [-3, -1.5], B: [3, -1.5], hA: 3, hB: 3, bow: 0, rights: true, legTicks: 'auto', measures: null, z: 5 }, o);
    const names = Object.assign({ A: 'A', B: 'B', C: 'C', D: 'D' }, o.names || {});
    const colors = Object.assign({ base: WHITE, summit: WHITE, legA: WHITE, legB: WHITE, angleD: WHITE, angleC: WHITE }, o.colors || {});
    const { Segs } = cls();
    const S = { hA: st.hA, hB: st.hB, bow: st.bow };
    const num = (k) => pt(S[k]);
    const pA = () => pt(st.A), pB = () => pt(st.B);
    const nl = () => { const d = unit2(sub2(pB(), pA())); return [-d[1], d[0]]; };
    const pD = () => { const a = pA(), n = nl(), h = num('hA'); return [a[0] + n[0] * h, a[1] + n[1] * h]; };
    const pC = () => { const b = pB(), n = nl(), h = num('hB'); return [b[0] + n[0] * h, b[1] + n[1] * h]; };
    const P = { A: pA, B: pB, C: pC, D: pD };
    const sb = () => -num('bow'); // the summit D->C as a CH16.bow: a positive quad bow bends to the right of D->C, toward the base
    const Q = {};
    const role = (id) => { const f = P[id]; if (!f) throw new Error(`CH16.quad: no vertex "${id}" (roles are A, B, C, D)`); return f; };
    Q.p = (id) => role(id);
    const line = (a, b, color) => { const m = new E.PathMob([a(), b()], { stroke: color, width: 2, z: st.z, cap: 'round' }); m.addUpdater(() => { m.pts = [a(), b()]; }); return m; };
    const base = line(pA, pB, colors.base), legA = line(pA, pD, colors.legA), legB = line(pB, pC, colors.legB);
    const summit = bow(scene, pD, pC, { bow: sb, color: colors.summit, z: st.z });
    const sides = { AB: base, BC: legB, CD: summit.line, DA: legA };
    const sideKey = (id) => { const k = ['AB', 'BC', 'CD', 'DA'].find((x) => x === id || x === id.split('').reverse().join('')); if (!k) throw new Error(`CH16.quad: no side "${id}"`); return k; };
    Q.side = (id) => sides[sideKey(id)];
    Q.summit = summit;
    Q.angle = (id) => {
      role(id);
      if (id === 'A' || id === 'B') return 90;
      const D = pD(), C = pC();
      if (id === 'D') return clean(ang2(sub2(pA(), D), CH16.bowTangent(D, C, sb(), 'p')));
      return clean(ang2(sub2(pB(), C), CH16.bowTangent(D, C, sb(), 'q')));
    };
    Q.baseLen = () => dist2(pA(), pB());
    Q.legLen = (id) => (/^(A|D|AD|DA)$/.test(id) ? num('hA') : num('hB'));
    Q.summitLen = () => CH16.bowLen(pD(), pC(), sb());
    const tipOf = (id) => () => { const D = pD(), C = pC(), V = id === 'D' ? D : C, t = CH16.bowTangent(D, C, sb(), id === 'D' ? 'p' : 'q'); return [V[0] + t[0], V[1] + t[1]]; };
    const rights = st.rights ? [ownedArc(scene, pA, pB, pD, { right: true, color: WHITE, z: st.z + 2 }), ownedArc(scene, pB, pA, pC, { right: true, color: WHITE, z: st.z + 2 })] : [];
    const legTicks = new Segs({ stroke: WHITE, width: 2, z: st.z + 2, cap: 'butt' });
    legTicks.addUpdater(() => {
      const n = st.legTicks === 'auto' ? (Math.abs(num('hA') - num('hB')) < 1e-9 ? 1 : 0) : (+st.legTicks || 0);
      legTicks.lines = n ? [...tickLines(scene, mid2(pA(), pD()), unit2(sub2(pD(), pA())), n), ...tickLines(scene, mid2(pB(), pC()), unit2(sub2(pC(), pB())), n)] : [];
    });
    Q.legTicks = { mob: legTicks, mobs: [legTicks], show: () => own(scene, E.Create(legTicks, { runTime: 0.4 })), flash: () => pulse(scene, [legTicks]) };
    const centroid = () => { const v = [pA(), pB(), pC(), pD()]; return [v.reduce((t, p) => t + p[0], 0) / 4, v.reduce((t, p) => t + p[1], 0) / 4]; };
    const away = (f) => () => { const d = sub2(f(), centroid()); return Math.atan2(d[1], d[0]) / RAD; };
    const nameMobs = ['A', 'B', 'C', 'D'].filter((r) => names[r]).map((r) => besideUpdater(scene, new E.Label(tintTex(nameTex(String(names[r]))), { at: P[r], size: 19, color: WHITE, z: st.z + 4 }), away(P[r]), 14));
    const marks = new Map(), points = new Map(), segs = new Map(), sideTicks = new Map();
    let shadeMob = null;
    Q.mark = (id, mo = {}) => {
      role(id);
      // with rights on, A and B already have their right-angle marks: those are restyled, not drawn again
      if (rights.length && (id === 'A' || id === 'B')) return restyleArc(rights[id === 'A' ? 0 : 1], mo);
      if (marks.has(id)) return restyleArc(marks.get(id), mo);
      const geo = { A: [pA, pB, pD], B: [pB, pA, pC], C: [pC, pB, tipOf('C')], D: [pD, pA, tipOf('D')] }[id];
      const m = ownedArc(scene, ...geo, arcOpts(mo, { color: WHITE, right: 'auto', z: st.z + 2 }));
      marks.set(id, m);
      return m;
    };
    if (st.measures) {
      const fn = st.measures === 'kind' ? (m) => (Math.abs(m - 90) < 0.5 ? '\\text{right}' : m < 90 ? '\\text{acute}' : '\\text{obtuse}') : (m) => `${Math.round(m)}^{\\circ}`;
      Q.mark('D', { color: colors.angleD, label: fn });
      Q.mark('C', { color: colors.angleC, label: fn });
    }
    Q.set = (so = {}) => { for (const k of ['hA', 'hB', 'bow']) if (so[k] !== undefined) S[k] = so[k]; scene.requestRender(); return Q; };
    Q.to = (so = {}, to = {}) => {
      let from = null;
      const keys = ['hA', 'hB', 'bow'].filter((k) => so[k] !== undefined);
      return own(scene, new E.Anim({ runTime: to.runTime ?? 1.2 }, {
        begin: () => { from = {}; for (const k of keys) from[k] = num(k); },
        update: (a) => { for (const k of keys) S[k] = lerp(from[k], so[k], a); },
        finish: () => { for (const k of keys) S[k] = so[k]; scene.requestRender(); },
      }));
    };
    const pM = () => mid2(pA(), pB()), pN = () => CH16.bowAt(pD(), pC(), sb(), 0.5);
    Q.mid = () => ({ M: pM, N: pN });
    Q.midline = (mo = {}) => {
      const seg = CH5.seg(scene, pM, pN, { color: mo.color || WHITE, z: st.z + 1 });
      const along = () => { const n = pN(), d = unit2(sub2(pC(), pD())); return [n[0] + d[0], n[1] + d[1]]; };
      const mk = mo.rights === false ? [] : [ownedArc(scene, pM, pB, pN, { right: true, color: WHITE, z: st.z + 2 }), ownedArc(scene, pN, along, pM, { right: true, color: WHITE, z: st.z + 2 })];
      const L = { seg, line: seg.line, label: seg.label, marks: mk, len: seg.len, mid: seg.mid, ends: seg.ends };
      Object.defineProperty(L, 'mobs', { get: () => [...seg.mobs, ...mk], enumerable: true });
      L.show = (so = {}) => own(scene, E.Succession([seg.show(so), ...(mk.length ? [E.AnimGroup(mk.map((m) => m.show()))] : [])]));
      L.hide = () => fadeOnStage(scene, () => L.mobs);
      L.flash = () => seg.flash();
      L.set = (so) => { seg.set(so); return L; };
      L.region = (pad = 0.3) => seg.region(pad);
      segs.set('MN', L);
      return L;
    };
    const resolve = (x) => (typeof x === 'string' ? (P[x] || (points.has(x) && points.get(x).p) || (x === 'M' ? pM : x === 'N' ? pN : null)) : () => pt(x));
    Q.point = (id, p, po = {}) => {
      const f = () => pt(p);
      const heading = () => (po.labelDir !== undefined && po.labelDir !== 'auto' ? pt(po.labelDir) : away(f)());
      const { dot, lab } = flatPoint(scene, f, po.name === undefined ? id : po.name, heading, { color: po.color, z: st.z + 3 });
      const Pt = { id, p: f, dot, label: lab, mobs: [dot, lab].filter(Boolean) };
      Pt.show = () => own(scene, E.AnimGroup([E.Create(dot, { runTime: 0.4 }), lab && E.Write(lab, { runTime: 0.6 })].filter(Boolean)));
      Pt.hide = () => fadeOnStage(scene, () => Pt.mobs, 0.4);
      Pt.flash = () => own(scene, E.Indicate(Pt.mobs, { scale: 1.4, runTime: 0.8 }));
      points.set(id, Pt);
      return Pt;
    };
    Q.seg = (id, p, q, so = {}) => {
      const a = resolve(p), b = resolve(q);
      if (!a || !b) throw new Error(`CH16.quad: seg "${id}" names an unknown point`);
      const s = CH5.seg(scene, a, b, { id, color: so.color || WHITE, dash: so.dash === true ? '6 5' : so.dash || null, ticks: so.ticks || 0, label: so.label || '', z: st.z });
      segs.set(id, s);
      return s;
    };
    Q.ticks = (sideId, n) => {
      const k = sideKey(sideId);
      if (k === 'CD') { summit.set({ ticks: n }); return { mobs: [summit.tickMob], show: () => own(scene, E.Create(summit.tickMob, { runTime: 0.4 })) }; }
      const [a, b] = { AB: [pA, pB], BC: [pB, pC], DA: [pD, pA] }[k];
      let m = sideTicks.get(k);
      if (!m) { m = new Segs({ stroke: WHITE, width: 2, z: st.z + 2, cap: 'butt' }); sideTicks.set(k, m); }
      m.n = n;
      m.clearUpdaters().addUpdater(() => { m.lines = m.n > 0 ? tickLines(scene, mid2(a(), b()), unit2(sub2(b(), a())), m.n) : []; });
      if (sides[k].scene && sides[k].partial[1] >= 1 && !m.scene) scene.add(m);
      scene.requestRender();
      return { mob: m, mobs: [m], show: () => own(scene, E.Create(m, { runTime: 0.4 })) };
    };
    Q.shade = (color, so = {}) => {
      if (!color) { if (shadeMob && shadeMob.scene) scene.remove(shadeMob); shadeMob = null; return own(scene, E.Wait(0)); }
      const halfSide = so.half || null, rt = so.runTime ?? 0.6;
      const m = new E.PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: color, fillOpacity: so.opacity ?? 0.15 } });
      m.addUpdater(() => {
        const arcPts = CH16.bowPts(pD(), pC(), sb());
        if (halfSide === 'left') m.pts = [pA(), pM(), ...arcPts.slice(0, 25).reverse()];
        else if (halfSide === 'right') m.pts = [pM(), pB(), ...arcPts.slice(24).reverse()];
        else m.pts = [pA(), pB(), ...arcPts.slice().reverse()];
      });
      // nothing changes on stage until the Anim begins: then the earlier shade goes and this one fades in
      return lazy(scene, rt, () => {
        if (shadeMob && shadeMob !== m && shadeMob.scene) scene.remove(shadeMob);
        shadeMob = m;
        return E.FadeIn(m, { runTime: rt });
      });
    };
    Object.defineProperty(Q, 'mobs', {
      get: () => [...new Set([base, legA, legB, ...summit.mobs, ...rights, legTicks, ...nameMobs, ...marks.values(), ...[...points.values()].flatMap((x) => x.mobs),
        ...[...segs.values()].flatMap((x) => x.mobs), ...sideTicks.values(), shadeMob].filter(Boolean))],
      enumerable: true,
    });
    Q.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const draw = E.LaggedStart([E.Create(base, { runTime: rt }), E.Create(legA, { runTime: rt }), E.Create(legB, { runTime: rt }), summit.show({ runTime: rt })], { lagRatio: so.lag ?? 0.15 });
      const then = [...rights.map((m) => m.show()), E.Create(legTicks, { runTime: 0.4 }), ...[...sideTicks.values()].map((m) => E.Create(m, { runTime: 0.4 })),
        ...nameMobs.map((l) => E.Write(l, { runTime: 0.6 })), ...[...marks.values()].map((m) => m.show())];
      return own(scene, E.Succession([draw, E.AnimGroup(then)]));
    };
    Q.hide = (ho = {}) => fadeOnStage(scene, () => Q.mobs, ho.runTime ?? 0.5);
    Q.flash = () => own(scene, E.AnimGroup([pulse(scene, [base, legA, legB, summit.line]), ...nameMobs.map((l) => E.Indicate(l, { scale: 1.25, runTime: 0.9 }))]));
    Q.region = (pad = 0.6) => boxOf([pA(), pB(), pC(), pD(), ...CH16.bowPts(pD(), pC(), sb(), 16)], pad);
    Q.destroy = () => { scene.remove(...Q.mobs); };
    return Q;
  }
  CH16.quad = quad;

  // ------------------------------------------------------------ CH16.midfig
  const STAGES = ['tri', 'mid', 'foot', 'ends', 'legs', 'quad'];
  function midfig(scene, o = {}) {
    const st = Object.assign({ A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0, names: true, z: 5 }, o);
    const col = Object.assign({ de: WHITE, bc: WHITE, fh: WHITE, ag: WHITE, legs: WHITE }, o.colors || {});
    const tk = Object.assign({ AD: 1, AE: 2, DF: 3, EH: 4 }, o.ticks || {});
    const { Segs } = cls();
    const pA = () => pt(st.A), pB = () => pt(st.B), pC = () => pt(st.C);
    const pD = () => mid2(pA(), pB()), pE = () => mid2(pA(), pC());
    const pG = () => { const a = pA(), d = pD(), e = pE(), u = unit2(sub2(e, d)), s = (a[0] - d[0]) * u[0] + (a[1] - d[1]) * u[1]; return [clean(d[0] + s * u[0]), clean(d[1] + s * u[1])]; };
    const pF = () => { const d = pD(), g = pG(); return [clean(2 * d[0] - g[0]), clean(2 * d[1] - g[1])]; };
    const pH = () => { const e = pE(), g = pG(); return [clean(2 * e[0] - g[0]), clean(2 * e[1] - g[1])]; };
    const P = { A: pA, B: pB, C: pC, D: pD, E: pE, F: pF, G: pG, H: pH };
    const M = {};
    const get = (id) => { const f = P[id]; if (!f) throw new Error(`CH16.midfig: no point "${id}"`); return f; };
    M.p = (id) => get(id);
    // BC bends toward A: A on the left of B->C means a positive CH16.bow
    const towardA = () => { const b = pB(), c = pC(), a = pA(); return (c[0] - b[0]) * (a[1] - b[1]) - (c[1] - b[1]) * (a[0] - b[0]) >= 0 ? 1 : -1; };
    const bc = bow(scene, pB, pC, { bow: () => towardA() * pt(st.bow), color: col.bc, z: st.z });
    const line = (a, b, color, z = st.z) => { const m = new E.PathMob([a(), b()], { stroke: color, width: 2, z, cap: 'round' }); m.addUpdater(() => { m.pts = [a(), b()]; }); m.base = color; return m; };
    const L = {
      AB: line(pA, pB, WHITE), AC: line(pA, pC, WHITE), BC: bc.line, DE: line(pD, pE, col.de), AG: line(pA, pG, col.ag),
      DF: line(pF, pD, GRAY), EH: line(pE, pH, GRAY), BF: line(pB, pF, col.legs), CH: line(pC, pH, col.legs),
    };
    bc.line.base = col.bc;
    const segKey = (id) => { const k = Object.keys(L).find((x) => x === id || x === id.split('').reverse().join('')); return k || null; };
    // where each name goes: away from the triangle (D, E square off their sides; F, H along the outer bisector; G down and to the right)
    const cen = () => { const a = pA(), b = pB(), c = pC(); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
    const hd = (v) => Math.atan2(v[1], v[0]) / RAD;
    const outward = (p, q, away) => () => { const u = unit2(sub2(q(), p())); let n = [-u[1], u[0]]; const w = sub2(away(), p()); if (n[0] * w[0] + n[1] * w[1] > 0) n = [-n[0], -n[1]]; return hd(n); };
    const heading = {
      A: () => hd(sub2(pA(), cen())), B: () => hd(sub2(pB(), cen())), C: () => hd(sub2(pC(), cen())),
      D: outward(pA, pB, pC), E: outward(pA, pC, pB),
      G: () => { const v = unit2(sub2(pG(), pA())), c = Math.cos(-45 * RAD), s = Math.sin(-45 * RAD); return hd([c * v[0] - s * v[1], s * v[0] + c * v[1]]); },
      F: () => { const a = unit2(sub2(pF(), pG())), b = unit2(sub2(pF(), pB())); return hd([a[0] + b[0], a[1] + b[1]]); },
      H: () => { const a = unit2(sub2(pH(), pG())), b = unit2(sub2(pH(), pC())); return hd([a[0] + b[0], a[1] + b[1]]); },
    };
    const names = {}, dots = {};
    for (const id of Object.keys(P)) {
      const hasDot = !'ABC'.includes(id);
      const fp = flatPoint(scene, P[id], st.names ? id : '', heading[id], { z: st.z + 3 });
      if (hasDot) dots[id] = fp.dot;
      if (fp.lab) names[id] = fp.lab;
    }
    const tickMob = (pairs) => {
      const m = new Segs({ stroke: WHITE, width: 2, z: st.z + 2, cap: 'butt' });
      m.addUpdater(() => { m.lines = pairs.flatMap(([a, b, n]) => (n > 0 ? tickLines(scene, mid2(a(), b()), unit2(sub2(b(), a())), n) : [])); });
      return m;
    };
    const tMid = tickMob([[pA, pD, tk.AD], [pD, pB, tk.AD], [pA, pE, tk.AE], [pE, pC, tk.AE]]);
    const tEnds = tickMob([[pF, pD, tk.DF], [pD, pG, tk.DF], [pE, pH, tk.EH], [pG, pE, tk.EH]]);
    const rG = ownedArc(scene, pG, pA, () => (dist2(pG(), pE()) > 1e-6 ? pE() : pD()), { right: true, color: WHITE, z: st.z + 2 });
    const rF = ownedArc(scene, pF, pB, pD, { right: true, color: WHITE, z: st.z + 2 });
    const rH = ownedArc(scene, pH, pC, pE, { right: true, color: WHITE, z: st.z + 2 });
    const word = (ids) => ids.filter((i) => names[i]).map((i) => names[i]);
    // each stage: what it draws, and what it recolors
    const STAGE = {
      tri: { strokes: [L.AB, L.AC, L.BC], dots: [], words: word(['A', 'B', 'C']) },
      mid: { strokes: [L.DE, tMid], dots: [dots.D, dots.E], words: word(['D', 'E']) },
      foot: { strokes: [L.AG, rG], dots: [dots.G], words: word(['G']) },
      ends: { strokes: [L.DF, L.EH, tEnds], dots: [dots.F, dots.H], words: word(['F', 'H']) },
      legs: { strokes: [L.BF, L.CH], dots: [], words: [] },
      quad: { strokes: [rF, rH], dots: [], words: [], recolor: [[[L.DF, L.DE, L.EH], () => col.fh], [[L.BC], () => col.bc]] },
    };
    const stageMobs = (name) => { const s = STAGE[name]; return [...s.strokes, ...s.dots, ...s.words]; };
    const shown = new Set();
    M.stage = (name, so = {}) => {
      const s = STAGE[name];
      if (!s) throw new Error(`CH16.midfig: no stage "${name}" (${STAGES.join(', ')})`);
      const rt = so.runTime ?? 0.8;
      const draws = s.strokes.map((m) => (m.parts && m.show ? m.show({ runTime: rt }) : E.Create(m, { runTime: rt })));
      const last = [...s.dots.map((m) => E.Create(m, { runTime: Math.min(0.4, rt) })), ...s.words.map((m) => E.Write(m, { runTime: Math.min(0.6, rt) })),
        ...(s.recolor || []).map(([ms, c]) => recolor(scene, ms, c(), rt))];
      const a = E.Succession([E.LaggedStart(draws, { lagRatio: 0.2 }), ...(last.length ? [E.AnimGroup(last)] : [])]);
      const done = a.hooks.finish;
      a.hooks.begin = () => { shown.add(name); };
      a.hooks.finish = () => { shown.add(name); if (done) done(); };
      return own(scene, a);
    };
    M.stages = () => STAGES.filter((n) => shown.has(n));
    M.setStage = (name) => {
      const k = STAGES.indexOf(name);
      if (k < 0) throw new Error(`CH16.midfig: no stage "${name}"`);
      scene.remove(...STAGES.flatMap(stageMobs));
      for (const m of Object.values(L)) m.style.stroke = m.base;
      shown.clear();
      for (let i = 0; i <= k; i++) M.stage(STAGES[i]).finish();
      scene.requestRender();
      return M;
    };
    const tangentPt = (end) => () => { const V = end === 'p' ? pB() : pC(), t = bc.tangent(end); return [V[0] + t[0], V[1] + t[1]]; };
    const ANG = {
      1: [pB, pF, pD], 2: [pB, pA, tangentPt('p')], 3: [pC, pA, tangentPt('q')], 4: [pC, pE, pH], 5: [pA, pG, pD], 6: [pA, pG, pE],
      sB: [pB, pF, tangentPt('p')], sC: [pC, pH, tangentPt('q')],
    };
    const marks = new Map();
    const markOf = (key, mo, label) => {
      if (marks.has(key)) return restyleArc(marks.get(key), mo);
      const m = ownedArc(scene, ...ANG[key], arcOpts(mo, { color: WHITE, right: 'auto', z: st.z + 2, label }));
      marks.set(key, m);
      return m;
    };
    M.angle = (n, mo = {}) => { if (!ANG[n] || typeof n !== 'number') throw new Error(`CH16.midfig: no angle ${n} (1 to 6)`); return markOf(n, mo, String(n)); };
    M.summitAngle = (id, mo = {}) => { if (id !== 'B' && id !== 'C') throw new Error('CH16.midfig: summitAngle takes "B" or "C"'); return markOf('s' + id, mo, ''); };
    const extras = [];
    M.tri = (ids, so = {}) => {
      const fs = ids.map(get);
      const m = new E.PathMob(fs.map((f) => f()), { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: so.fill || WHITE, fillOpacity: so.opacity ?? 0.15 } });
      m.addUpdater(() => { m.pts = fs.map((f) => f()); });
      extras.push(m);
      const Tr = { mob: m, mobs: [m] };
      Tr.show = (to = {}) => own(scene, E.FadeIn(m, { runTime: to.runTime ?? 0.5 }));
      Tr.hide = () => fadeOnStage(scene, () => [m], 0.5);
      Tr.flash = () => {
        let fo = 0;
        return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
          begin: (sc) => { fo = m.style.fillOpacity; if (!m.scene) (sc || scene).add(m); },
          update: (a) => { m.style.fillOpacity = Math.min(1, fo * (1 + 1.5 * a)); },
          finish: () => { m.style.fillOpacity = fo; },
        }));
      };
      Tr.destroy = () => scene.remove(m);
      return Tr;
    };
    M.seg = (id) => {
      if (id === 'FH' || id === 'HF') return E.VGroup([L.DF, L.DE, L.EH]);
      const k = segKey(id);
      if (!k) throw new Error(`CH16.midfig: no drawn segment "${id}"`);
      return L[k];
    };
    M.bc = bc;
    M.ticks = (id, n) => {
      const a = get(id[0]), b = get(id[1]);
      const m = tickMob([[a, b, n]]);
      extras.push(m);
      if (L.AB.scene && L.AB.partial[1] >= 1) scene.add(m);
      return { mob: m, mobs: [m], show: () => own(scene, E.Create(m, { runTime: 0.4 })), hide: () => fadeOnStage(scene, () => [m], 0.4) };
    };
    // the straight drawn segments (BC only while it is straight), in the order a piece of one is matched to its color
    const ENDS = { DE: [pD, pE], AB: [pA, pB], AC: [pA, pC], DF: [pF, pD], EH: [pE, pH], AG: [pA, pG], BF: [pB, pF], CH: [pC, pH], BC: [pB, pC] };
    const straight = (k) => k !== 'BC' || Math.abs(pt(st.bow)) < 1e-9;
    // where p sits on the line a->b: t (0 at a, 1 at b) and its distance off the line, as a fraction of |ab|
    const along = (p, a, b) => { const d = sub2(b, a), L2 = d[0] * d[0] + d[1] * d[1]; if (L2 < 1e-18) return null; const w = sub2(p, a); return { t: (w[0] * d[0] + w[1] * d[1]) / L2, off: Math.abs(d[0] * w[1] - d[1] * w[0]) / L2 }; };
    // the color of a two-letter piece: the stroke of the drawn segment it lies on (FH in colors.fh), else of the drawn line it
    // lies on, else white
    const pieceColor = (a, b) => {
      const lines = [...Object.keys(ENDS).filter(straight).map((k) => [ENDS[k], () => L[k].style.stroke]), [[pF, pH], () => col.fh]];
      for (const within of [true, false]) {
        for (const [[e0, e1], color] of lines) {
          const s = [a(), b()].map((p) => along(p, e0(), e1()));
          if (s.every((x) => x && x.off < 1e-6 && (!within || (x.t > -1e-6 && x.t < 1 + 1e-6)))) return color();
        }
      }
      return WHITE;
    };
    const passing = (path, color, runTime = 1) => E.ShowPassingFlash(path, { color, runTime });
    M.flash = (ids) => {
      const anims = [].concat(ids).map((id) => {
        if (typeof id !== 'string' || id.length < 1 || id.length > 2) throw new Error(`CH16.midfig: flash takes a point (A … H) or two of them, not ${JSON.stringify(id)}`);
        if (id.length === 1) { get(id); return E.Indicate([dots[id], names[id]].filter((m) => m && m.scene), { scale: 1.4, runTime: 0.8 }); }
        const a = get(id[0]), b = get(id[1]);
        if (id === 'FH' || id === 'HF') {
          // its three drawn parts, one after another from F to H, in colors.fh
          const parts = [[L.DF, pF, pD], [L.DE, pD, pE], [L.EH, pE, pH]], lens = parts.map(([, p, q]) => dist2(p(), q())), tot = lens.reduce((t, x) => t + x, 0) || 1;
          const seq = parts.map(([m], i) => passing(m, col.fh, Math.max(0.05, lens[i] / tot)));
          return E.Succession(seq);
        }
        const k = segKey(id);
        if (k) return passing(L[k], L[k].style.stroke);
        // a piece of a drawn segment (DG, AD, ...) or an undrawn pair: a straight path from the first point to the second,
        // made when the flash begins
        return lazy(scene, 1, () => passing(new E.PathMob([a(), b()], { stroke: WHITE, width: 2, z: st.z, cap: 'round' }), pieceColor(a, b)));
      });
      return own(scene, E.AnimGroup(anims));
    };
    M.show = (so = {}) => {
      const upTo = STAGES.indexOf(so.upTo || 'tri');
      return own(scene, E.Succession(STAGES.slice(0, upTo + 1).filter((n) => !shown.has(n)).map((n) => M.stage(n, so))));
    };
    Object.defineProperty(M, 'mobs', { get: () => [...new Set([...STAGES.flatMap(stageMobs), bc.label, bc.tickMob, ...marks.values(), ...extras])].filter(Boolean), enumerable: true });
    M.hide = (ho = {}) => fadeOnStage(scene, () => M.mobs, ho.runTime ?? 0.5);
    M.region = (pad = 0.6) => boxOf([...Object.values(P).map((f) => f()), ...bc.pts()], pad);
    M.destroy = () => { scene.remove(...M.mobs); };
    return M;
  }
  CH16.midfig = midfig;

  // ------------------------------------------------------------ CH16.table
  function table(scene, o = {}) {
    const st = Object.assign({ cols: [], rows: [], place: 'auto', size: 18, width: null, offset: null }, o);
    const ncol = st.cols.length;
    if (ncol < 2 || ncol > 3) throw new Error(`CH16.table: two or three columns, not ${ncol}`);
    const { Segs, Rich } = cls();
    const T = {};
    const off = offsetOf(st.offset);
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'bottom' : 'full') : st.place);
    const stacked = () => scene.size.w < 500;
    const state = { corner: 0 };
    const SMALL = 0.5;
    const fade = (c) => E.lerpColor(c, GRAY, state.corner);
    // every text sits at the center of its box (row labels at its left middle); the table is scaled about its top-left corner
    const at = (key) => () => { const g = layout(); const b = g.boxes.get(key); if (!b) return [g.x, g.y]; return key.startsWith('L|') ? [g.x + b.x * g.s, g.y + (b.y + b.h / 2) * g.s] : [g.x + (b.x + b.w / 2) * g.s, g.y + (b.y + b.h / 2) * g.s]; };
    const scaleUp = (lab) => lab.addUpdater(() => { lab.scale = layout().s * (lab.boost || 1); lab.color = fade(lab.baseColor); });
    const TEX = (c, op) => new E.Label(c, op), TXT = (c, op) => new E.Label(c, Object.assign({}, op, { text: true })), RICH = (c, op) => new Rich(c, op);
    const mkText = (make, content, key, color, align) => {
      const lab = make(content, { space: 'hud', at: at(key), size: st.size, color, z: 46, align: align || 'center' });
      lab.baseColor = color;
      scaleUp(lab);
      return lab;
    };
    const checkCell = (tex) => { if (tex != null && plain(tex).length > 24) throw new Error(`CH16.table: the cell "${tex}" is ${plain(tex).length} characters (max 24)`); };
    const colIndex = (c) => { const j = typeof c === 'number' ? c : st.cols.indexOf(c); if (j < 0 || j >= ncol) throw new Error(`CH16.table: no column ${JSON.stringify(c)}`); return j; };
    const mkCellLab = (rid, j, tex, color) => {
      checkCell(tex);
      const empty = tex == null || tex === '';
      return empty ? mkText(TXT, '?', `C|${rid}|${j}`, GRAY) : mkText(TEX, tintTex(String(tex)), `C|${rid}|${j}`, color || WHITE);
    };
    const recs = [];
    const mkRow = (r) => {
      if (!r || r.id == null) throw new Error('CH16.table: a row needs an id');
      if (recs.some((x) => x.id === r.id)) throw new Error(`CH16.table: row "${r.id}" exists`);
      if (plain(r.label || '').length > 44) throw new Error(`CH16.table: the row label "${r.label}" is ${plain(r.label).length} characters (max 44)`);
      const cells = r.cells || [];
      if (cells.length !== ncol) throw new Error(`CH16.table: row "${r.id}" has ${cells.length} cells for ${ncol} columns`);
      const rec = { id: r.id, label: r.label || '', k: 1, cells: [] };
      rec.lab = mkText(RICH, rec.label, `L|${r.id}`, GRAY, 'left');
      rec.cells = cells.map((tex, j) => ({ tex: tex == null || tex === '' ? null : tex, color: tex == null || tex === '' ? GRAY : WHITE, lab: mkCellLab(r.id, j, tex) }));
      return rec;
    };
    for (const r of st.rows) recs.push(mkRow(r));
    const getRow = (id) => { const r = recs.find((x) => x.id === id); if (!r) throw new Error(`CH16.table: no row "${id}"`); return r; };
    const headers = st.cols.map((c, j) => mkText(RICH, String(c), `H|${j}`, WHITE));
    const frame = new E.PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { space: 'hud', closed: true, stroke: GRAY, width: 1.5, z: 44, join: 'miter', cap: 'butt', style: { fill: BLACK, fillOpacity: 1 } });
    const rules = new Segs({ space: 'hud', stroke: GRAY, width: 1, z: 45, cap: 'butt' });

    const layout = () => {
      // stacked (narrow stages): the cells are centered and parted by rules, so little side padding is needed
      const u = ui(scene), A = area(scene), fs = st.size * u, padX = (stacked() ? 4 : 10) * u, padY = 6 * u;
      const tm = (c) => measureTex(c, fs), rm = (c) => measureRich(c, fs);
      const hm = st.cols.map((c) => rm(String(c)));
      const lm = recs.map((r) => (r.label ? rm(r.label) : { w: 0, h: 0 }));
      const cm = recs.map((r) => r.cells.map((c) => (c.tex == null ? W.measure('?', { size: fs }) : tm(c.lab.content))));
      const stk = stacked(), boxes = new Map(), lines = [];
      let cw = st.cols.map((_, j) => Math.max(hm[j].w, ...cm.map((row) => row[j].w)) + 2 * padX);
      const hh = Math.max(...hm.map((m) => m.h)) + 2 * padY;
      let Wd, Ht, lw = 0;
      if (!stk) {
        lw = Math.max(0, ...lm.map((m) => m.w)) + 2 * padX;
        Wd = lw + cw.reduce((t, w) => t + w, 0);
        let y = 0;
        let x = lw;
        st.cols.forEach((_, j) => { boxes.set(`H|${j}`, { x, y, w: cw[j], h: hh }); x += cw[j]; });
        y = hh;
        lines.push([[0, hh], [Wd, hh]]);
        recs.forEach((r, i) => {
          const rh = (Math.max(lm[i].h, ...cm[i].map((m) => m.h)) + 2 * padY) * r.k;
          boxes.set(`L|${r.id}`, { x: padX, y, w: lw - 2 * padX, h: rh });
          let xx = lw;
          r.cells.forEach((_, j) => { boxes.set(`C|${r.id}|${j}`, { x: xx, y, w: cw[j], h: rh }); xx += cw[j]; });
          y += rh;
        });
        Ht = y;
        let xr = lw;
        for (let j = 0; j < ncol; j++) { lines.push([[xr, 0], [xr, Ht]]); xr += cw[j]; }
      } else {
        const cTot = cw.reduce((t, w) => t + w, 0), lTot = Math.max(0, ...lm.map((m) => m.w)) + 2 * padX;
        Wd = Math.max(cTot, lTot);
        if (cTot < Wd) cw = cw.map((w) => w * Wd / cTot);
        let x = 0;
        st.cols.forEach((_, j) => { boxes.set(`H|${j}`, { x, y: 0, w: cw[j], h: hh }); x += cw[j]; });
        let y = hh;
        lines.push([[0, hh], [Wd, hh]]);
        let xr = 0;
        for (let j = 1; j < ncol; j++) { xr += cw[j - 1]; lines.push([[xr, 0], [xr, hh]]); }
        recs.forEach((r, i) => {
          const lh = (lm[i].h + padY) * r.k, ch = (Math.max(...cm[i].map((m) => m.h)) + 2 * padY) * r.k;
          boxes.set(`L|${r.id}`, { x: padX, y: y + padY * 0.5 * r.k, w: Wd - 2 * padX, h: lh });
          let xx = 0;
          r.cells.forEach((_, j) => { boxes.set(`C|${r.id}|${j}`, { x: xx, y: y + lh, w: cw[j], h: ch }); xx += cw[j]; });
          let xc = 0;
          for (let j = 1; j < ncol; j++) { xc += cw[j - 1]; lines.push([[xc, y + lh], [xc, y + lh + ch]]); }
          if (i < recs.length - 1 && r.k > 0) lines.push([[0, y + lh + ch], [Wd, y + lh + ch]]);
          y += lh + ch;
        });
        Ht = y;
      }
      const avail = Math.max(60, Math.min(st.width ? st.width * u : Infinity, A.w - (stk ? 8 : 16) * u));
      const f = Math.min(1, avail / Wd);
      const w = Wd * f, h = Ht * f, pl = where();
      const home = { x: A.left + (A.w - w) / 2 + off('x'), y: 0 };
      if (pl === 'bottom') home.y = A.bottom - 8 * u - h - off('bottom');
      else if (pl === 'top') home.y = A.top + 8 * u + off('top');
      else { const t0 = A.top + off('top'), b0 = A.bottom - off('bottom'); home.y = t0 + Math.max(8 * u, (b0 - t0 - h) / 2); }
      const corner = { x: A.left + (stk ? 4 : 8) * u, y: A.top + 8 * u }, c = state.corner, k = lerp(1, SMALL, c);
      return { x: lerp(home.x, corner.x, c), y: lerp(home.y, corner.y, c), s: f * k, w: w * k, h: h * k, Wd, Ht, boxes, lines, pl };
    };
    const toStage = (g, b) => ({ x: g.x + b.x * g.s, y: g.y + b.y * g.s, w: b.w * g.s, h: b.h * g.s });
    frame.addUpdater(() => {
      const g = layout();
      frame.pts = [[g.x, g.y], [g.x + g.Wd * g.s, g.y], [g.x + g.Wd * g.s, g.y + g.Ht * g.s], [g.x, g.y + g.Ht * g.s]];
      frame.style.stroke = GRAY;
    });
    rules.addUpdater(() => { const g = layout(); rules.lines = g.lines.map((l) => l.map((p) => [g.x + p[0] * g.s, g.y + p[1] * g.s])); });
    const marks = new Map(), strikes = new Map();
    const cellRect = (rid, j) => { const g = layout(); const b = g.boxes.get(`C|${rid}|${j}`); return b ? toStage(g, b) : { x: g.x, y: g.y, w: 0, h: 0 }; };
    const rowMobs = (r) => [r.lab, ...r.cells.map((c) => c.lab)];
    Object.defineProperty(T, 'mobs', { get: () => [frame, rules, ...headers, ...recs.flatMap(rowMobs), ...marks.values(), ...strikes.values()], enumerable: true });
    const onStage = () => !!frame.scene;
    const rowShow = (r, lag) => E.LaggedStart([r.label ? E.Write(r.lab, { runTime: 0.6 }) : null, ...r.cells.map((c) => E.Write(c.lab, { runTime: 0.6 }))].filter(Boolean), { lagRatio: lag });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 0.8, lag = so.lag ?? 0.1;
      return own(scene, E.Succession([
        E.Create(frame, { runTime: rt }),
        E.AnimGroup([E.Create(rules, { runTime: 0.5 }), ...headers.map((h) => E.Write(h, { runTime: 0.5 }))]),
        ...(recs.length ? [E.LaggedStart(recs.map((r) => rowShow(r, lag)), { lagRatio: 0.6 })] : []),
        // marks and strikes made earlier (kept through a hide) come back with the table
        ...(marks.size || strikes.size ? [E.AnimGroup([...marks.values(), ...strikes.values()].map((m) => E.Create(m, { runTime: 0.4 })))] : []),
      ]));
    };
    T.hide = (ho = {}) => fadeOnStage(scene, () => T.mobs, ho.runTime ?? 0.5);
    T.rows = () => recs.map((r) => r.id);
    T.addRow = (row, ao = {}) => {
      const r = mkRow(row);
      const i = ao.after != null ? recs.indexOf(getRow(ao.after)) + 1 : recs.length;
      recs.splice(i, 0, r);
      const live = onStage();
      if (live) r.k = 0;
      const rt = ao.runTime ?? 0.6;
      return own(scene, new E.Anim({ runTime: rt * 2, rateFunc: E.rate.linear }, {
        begin: (sc) => { r.live = onStage(); if (r.live) { r.k = 0; r.write = rowShow(r, 0.1); r.write.scene = sc || scene; } else r.k = 1; },
        update: (a) => {
          if (!r.live) return;
          r.k = E.rate.smooth(Math.min(1, 2 * a));
          if (a >= 0.5) { if (!r.write.begun) r.write.begin(scene); r.write.update(2 * a - 1); }
        },
        finish: () => { r.k = 1; if (r.live) { if (!r.write.begun) r.write.begin(scene); r.write.finish(); } scene.requestRender(); },
      }));
    };
    const swapCell = (rid, col, tex, co = {}) => {
      const r = getRow(rid), j = colIndex(col), c = r.cells[j];
      const empty = tex == null || tex === '';
      const next = { tex: empty ? null : tex, color: empty ? GRAY : co.color || WHITE };
      next.lab = mkCellLab(r.id, j, tex, next.color);
      const old = c.lab;
      r.cells[j] = next;
      return { old, next };
    };
    T.setCell = (rid, col, tex, co = {}) => {
      const { old, next } = swapCell(rid, col, tex, co);
      const was = !!old.scene;
      if (was) scene.remove(old);
      if (was) scene.add(next.lab);
      scene.requestRender();
      return T;
    };
    T.fill = (rid, col, tex, fo = {}) => {
      const rt = fo.runTime ?? 0.6;
      return lazy(scene, rt, () => {
        const { old, next } = swapCell(rid, col, tex, fo);
        if (!old.scene) return null;
        return E.Succession([E.FadeOut(old, { runTime: 0.4 * rt }), E.Write(next.lab, { runTime: 0.6 * rt })]);
      });
    };
    T.cell = (rid, col) => { const r = getRow(rid), j = colIndex(col), c = r.cells[j]; return Object.assign({ tex: c.tex, color: c.color }, cellRect(r.id, j)); };
    T.mark = (rid, col) => {
      const r = getRow(rid), j = colIndex(col), key = `${r.id}|${j}`;
      if (marks.has(key)) { const m0 = marks.get(key); if (!m0.scene) scene.add(m0); return T; }
      const m = new E.PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { space: 'hud', closed: true, stroke: TRUTH, width: 2.5, z: 47, join: 'miter', cap: 'butt' });
      m.addUpdater(() => { const b = cellRect(r.id, j), p = 2 * ui(scene); m.pts = [[b.x + p, b.y + p], [b.x + b.w - p, b.y + p], [b.x + b.w - p, b.y + b.h - p], [b.x + p, b.y + b.h - p]]; });
      marks.set(key, m);
      scene.add(m);
      return T;
    };
    T.unmark = (rid, col) => { const key = `${getRow(rid).id}|${colIndex(col)}`, m = marks.get(key); if (m) { scene.remove(m); marks.delete(key); } return T; };
    T.strike = (rid, col, so = {}) => {
      const r = getRow(rid), j = colIndex(col), key = `${r.id}|${j}`;
      let m = strikes.get(key);
      if (!m) {
        m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: GRAY, width: 2.5, z: 47 });
        m.addUpdater(() => { const b = cellRect(r.id, j), p = 6 * ui(scene); m.pts = [[b.x + p, b.y + b.h * 0.68], [b.x + b.w - p, b.y + b.h * 0.32]]; });
        strikes.set(key, m);
      }
      return own(scene, E.Create(m, { runTime: so.runTime ?? 0.6 }));
    };
    // the labels' scale follows the layout every frame, so a flash raises a boost the scale is multiplied by
    T.flash = (rid) => {
      const ms = () => rowMobs(getRow(rid));
      return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
        update: (a) => { for (const m of ms()) m.boost = 1 + 0.12 * a; },
        finish: () => { for (const m of ms()) m.boost = 1; scene.requestRender(); },
      }));
    };
    const toCorner = (to, so = {}) => {
      let from = 0;
      return own(scene, new E.Anim({ runTime: so.runTime ?? 1 }, {
        begin: () => { from = state.corner; },
        update: (a) => { state.corner = lerp(from, to, a); },
        finish: () => { state.corner = to; scene.requestRender(); },
      }));
    };
    T.shrink = (so) => toCorner(1, so);
    T.grow = (so) => toCorner(0, so);
    T.rect = () => { const g = layout(); return { x: g.x, y: g.y, w: g.Wd * g.s, h: g.Ht * g.s }; };
    T.inset = () => {
      const r = T.rect(), A = area(scene), u = ui(scene);
      if (state.corner === 0 && where() === 'bottom') return { bottom: Math.ceil(A.bottom - r.y + 8 * u) };
      return { top: Math.ceil(r.y + r.h - A.top + 8 * u) };
    };
    T.region = (pad = 0) => hudRegion(scene, T.rect(), pad);
    T.destroy = () => { scene.remove(...T.mobs); };
    T.cols = st.cols.slice();
    return T;
  }
  CH16.table = table;

  root.CH16 = CH16;
})(typeof window !== 'undefined' ? window : globalThis);

