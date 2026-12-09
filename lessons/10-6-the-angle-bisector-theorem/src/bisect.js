// The numbers and shapes of "The Angle Bisector Theorem" (window.BIS; also require('./bisect.js') in Node): the contest's gliding
// paper airplanes, the symmetric plane, the lopsided plane (1 unit = 1 inch) and the triangle the learner reshapes, the proof's
// extra point E, and the triangles AON and OER of the problems (1 unit = 5 mm). World units, y up. Pure functions only; the
// drawings live in figures.js and lesson.js.
// Narrow stages (under 700 px) turn every plane figure a quarter turn clockwise, so the nose points up: (x, y) -> (y, -x).
(function (root) {
  const R = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const cp = (p) => [clean(p[0]), clean(p[1])];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, v, k = 1) => [a[0] + k * v[0], a[1] + k * v[1]];
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  R.sub = sub; R.add = add; R.unit = unit;
  R.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  R.lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // the angle at v between the directions of a and b, in degrees (0 to 180)
  R.angleAt = (v, a, b) => {
    const u = sub(a, v), w = sub(b, v);
    const c = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  // where line pq meets line rs (null when parallel)
  R.meet = (p, q, r, s) => {
    const d1 = sub(q, p), d2 = sub(s, r), den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den;
    return add(p, d1, t);
  };

  // ---------------------------------------------------------------- the quarter turn for narrow stages
  R.rot = (p, narrow) => (narrow ? [p[1], -p[0]] : [p[0], p[1]]);
  R.unrot = (p, narrow) => (narrow ? [-p[1], p[0]] : [p[0], p[1]]);
  R.rotBox = (b, narrow) => {
    if (!narrow) return b.slice();
    const pts = [[b[0], b[1]], [b[2], b[3]]].map((p) => R.rot(p, true));
    return [Math.min(pts[0][0], pts[1][0]), Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][0], pts[1][0]), Math.max(pts[0][1], pts[1][1])];
  };
  // a heading in degrees turned with the figure
  R.rotDeg = (deg, narrow) => (narrow ? deg - 90 : deg);

  // ---------------------------------------------------------------- the bisector, found from the angle (not from the theorem)
  // D: where the bisector of the angle at B meets line AC
  R.bisectFoot = (B, A, C) => {
    const u = unit(sub(A, B)), w = unit(sub(C, B));
    return R.meet(B, add(B, [u[0] + w[0], u[1] + w[1]]), A, C);
  };
  // E: on ray AB past B, with BE = len
  R.beyond = (A, B, len) => add(B, unit(sub(B, A)), len);
  // everything the readout and the labels show for a nose at B (A and C fixed)
  R.state = (B, A = R.PLANE.A, C = R.PLANE.C) => {
    const D = R.bisectFoot(B, A, C);
    const AB = R.dist(A, B), BC = R.dist(B, C), AD = R.dist(A, D), DC = R.dist(D, C);
    return { B, A, C, D, AB, BC, AD, DC, sides: AB / BC, pieces: AD / DC, half1: R.angleAt(B, A, D), half2: R.angleAt(B, D, C) };
  };

  // ---------------------------------------------------------------- the lopsided plane (1 unit = 1 inch): nose B, front edges
  // BA = 7 and BC = 8 at 25 degrees on each side of the center line BD (the x-axis), back edge AC
  R.HALF = 25;
  R.BA = 7;
  R.BC = 8;
  const B0 = [-4, 0];
  const A0 = cp(add(B0, [Math.cos(R.HALF * RAD), Math.sin(R.HALF * RAD)], R.BA)); // (2.344, 2.958)
  const C0 = cp(add(B0, [Math.cos(R.HALF * RAD), -Math.sin(R.HALF * RAD)], R.BC)); // (3.250, -3.381)
  R.PLANE = { B: B0, A: A0, C: C0, D: cp(R.bisectFoot(B0, A0, C0)), E: cp(R.beyond(A0, B0, R.BC)) };
  R.PLANE_BOX = [-5, -4, 4, 3.6];

  // the symmetric plane: wingtips (3, 3) and (3, -3), so both wings are about 7.6 long at 23.2 degrees to the center line
  R.SYM = { B: [-4, 0], A: [3, 3], C: [3, -3], D: [3, 0] };
  R.SYM_BOX = [-5, -4, 4, 4];

  // ---------------------------------------------------------------- the reshaping: B moves, A and C stay
  R.B_BOUNDS = [-8, -2.5, -1, 2.5];
  R.DRAG_BOX = [-8.6, -4, 4, 3.6];
  R.SPREAD = 0.5; // a release counts as a new place when it is at least this far from every earlier one
  // where AB = BC: B on the perpendicular bisector of AC, at x = -4
  R.equalAt = (x) => {
    const M = R.lerp(A0, C0, 0.5), d = sub(C0, A0), n = [-d[1], d[0]];
    return cp(add(M, n, (x - M[0]) / n[0]));
  };
  R.EQUAL_B = R.equalAt(-4); // (-4, -1.183)

  // ---------------------------------------------------------------- the proof: CE parallel to DB through C, meeting line AB at E
  R.PROOF_BOX = [-11.8, -4, 4, 3.6];
  // the gray Side-Splitter sketch and the note about the earlier theorem sit where E will be (left of the plane)
  R.SKETCH = { P: [-11, -3.2], Q: [-6.6, -3.2], T: [-9.6, 2.6], t: 0.55 };
  R.NOTE_ANGLE = { O: [-10.6, -2.2], a: 0, b: 64, len: 3.2 };

  // ---------------------------------------------------------------- the contest: five small planes glide across on gray dashed
  // paths, each a gentle curve from off the stage at the left (start, bend, end) to a stop inside it, their noses along the path
  R.CONTEST_BOX = [-7, -4, 7, 4];
  R.PATHS = [
    [[-8, 2.4], [-2, 4.2], [5.6, 2.6]],
    [[-8.5, 0.4], [-2, 1.9], [2.6, 0.9]],
    [[-8, -1.2], [-1, -2.6], [5.4, -0.6]],
    [[-8.5, -2.9], [-3, -1.8], [1.2, -3]],
    [[-8, 3.6], [-4, 2.4], [-1.6, 3.2]],
  ];
  // the point and the heading (degrees) at t on a quadratic curve
  R.along = (path, t) => {
    const [p, q, r] = path, s = 1 - t;
    const P = [s * s * p[0] + 2 * s * t * q[0] + t * t * r[0], s * s * p[1] + 2 * s * t * q[1] + t * t * r[1]];
    const d = [2 * s * (q[0] - p[0]) + 2 * t * (r[0] - q[0]), 2 * s * (q[1] - p[1]) + 2 * t * (r[1] - q[1])];
    return { p: P, deg: Math.atan2(d[1], d[0]) / RAD };
  };

  // ---------------------------------------------------------------- the problems (1 unit = 5 mm)
  R.MM = 5;
  // △AON: NR bisects ∠ONA (OR = 15, RA = 20, ON = 30, so NA = 40); then AU bisects ∠OAN (OU = 14, UN = 16)
  const O1 = [0, 0], N1 = [6, 0];
  const A1 = cp([(36 + 49 - 64) / 12, Math.sqrt(49 - ((36 + 49 - 64) / 12) ** 2)]); // OA = 7, AN = 8, ON = 6 units
  R.AON = { O: O1, N: N1, A: A1, R: cp(R.lerp(O1, A1, 3 / 7)), U: cp(R.lerp(O1, N1, 14 / 30)) };
  R.AON_BOX = [-0.6, -0.6, 6.6, 7.4];
  // △OER: RV bisects ∠ORE; OV = 18, VE = 27, perimeter 120, so RO = 30 and RE = 45
  const O2 = [0, 0], E2 = [9, 0];
  const R2 = cp([(81 + 36 - 81) / 18, Math.sqrt(36 - ((81 + 36 - 81) / 18) ** 2)]); // RO = 6, RE = 9, OE = 9 units
  R.OER = { O: O2, E: E2, R: R2, V: cp(R.lerp(O2, E2, 18 / 45)) };
  R.OER_BOX = [-0.6, -0.6, 9.6, 6.3];
  R.OER_BOX_UNDER = [-0.6, -2.6, 9.6, 6.3]; // with room under OE for the bracket that marks its whole length
  R.OER_PERIM = 120;

  root.BIS = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
