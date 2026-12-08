// The numbers and shapes of "The A.A. Similarity Theorem" (window.AA; also require('./aa.js') in Node): the redwood and the
// mirror, △ABC and the resizable △DEF of the theorem with the two copies of △ABC that prove it, the three triangles of the
// corollary, and the tree measured by shadows. World units, y up. Pure functions only; the drawings live in figures.js.
(function (root) {
  const R = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const cp = (p) => [clean(p[0]), clean(p[1])];
  const add = (p, v, k = 1) => cp([p[0] + k * v[0], p[1] + k * v[1]]);
  const dir = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  R.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the angle at v between the directions of a and b, in degrees (0 to 180)
  R.angleAt = (v, a, b) => {
    const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    const c = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  R.boxOf = (pts, pad = 0) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad,
    Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];

  // ---------------------------------------------------------------- the redwood (hook): a tall tree and a tiny person by the coast
  R.REDWOOD = { foot: [-4, -2.5], top: [-4, 5.6], person: [2, -2.5], personH: 0.5, ground: -2.5, coast: 4.2 };
  R.REDWOOD_BOX = [-7, -3, 7, 6];

  // ---------------------------------------------------------------- the mirror scene (drawn not to scale)
  // the real lengths in feet: the eyes 6 up, the mirror 2 from the person's feet and 115 from the tree's foot
  R.TREE = { cd: 6, md: 2, mb: 115 };
  R.TREE.ab = R.TREE.cd * R.TREE.mb / R.TREE.md; // 345
  // the three heights offered for the tree: the lengths added, the right one, and 6 · 115 without dividing by 2
  R.HEIGHTS = { h123: R.TREE.cd + R.TREE.md + R.TREE.mb, h345: R.TREE.ab, h690: R.TREE.cd * R.TREE.mb };
  // on screen: MB = 7 and MD = 2 units; C sits where the ray from A, bounced at M, reaches the person (equal angles with the ground)
  const MB = 7, MD = 2, AB = 6.2;
  R.MIRROR = { B: [-5.5, -2], A: [-5.5, -2 + AB], M: [1.5, -2], D: [3.5, -2] };
  R.MIRROR.C = cp([3.5, -2 + AB * MD / MB]);
  R.MIRROR.start = 2.4; // where the person stands before stepping back to D
  R.MIRROR_BOX = [-7.6, -2.8, 4.6, 4.8];

  // ---------------------------------------------------------------- △ABC (50°, 70°, 60°) and △DEF with ∡D = ∡A, ∡E = ∡B
  R.ANG = { A: 50, B: 70, C: 60 };
  // the side opposite angle x, for the side BC opposite A: law of sines in a triangle with angles A, B, C
  const opp = (bc, deg) => bc * Math.sin(deg * RAD) / Math.sin(R.ANG.A * RAD);
  R.BC = 3;
  R.AB = opp(R.BC, R.ANG.C); // ≈ 3.392
  R.AC = opp(R.BC, R.ANG.B); // ≈ 3.680
  const ABC_WIDE = { B: [-7.5, -1.5], C: [-4.5, -1.5] };
  ABC_WIDE.A = add(ABC_WIDE.B, dir(R.ANG.B), R.AB);
  R.NARROW_SHIFT = [5.1, 6.9]; // on a phone △ABC sits above △DEF
  R.abc = (narrow) => {
    if (!narrow) return Object.assign({}, ABC_WIDE);
    const o = {};
    for (const k of ['A', 'B', 'C']) o[k] = add(ABC_WIDE[k], R.NARROW_SHIFT);
    return o;
  };
  R.E = [-2.4, -1.5];
  R.EF_RANGE = [1.5, 4.8];
  R.EF_START = 4.8; // △DEF at 1.6 times △ABC
  R.EF_SNAP = 0.3;
  // △DEF with side EF = ef: F on the line y = −1.5, D where the 70° ray from E meets the 60° ray from F
  R.def = (ef) => {
    const E = R.E, F = cp([E[0] + ef, E[1]]);
    const ed = ef * Math.sin(R.ANG.C * RAD) / Math.sin(R.ANG.A * RAD);
    return { D: add(E, dir(R.ANG.B), ed), E: E.slice(), F };
  };
  R.TRI_BOX = [-8, -2.2, 3, 4.2];
  R.TRI_BOX_NARROW = [-3, -2.2, 3, 9.6]; // room above A for its name when the figure is small
  // the copy of △ABC in the corner at E: G on ED with EG = BA, H on EF with EH = BC (△DEF at its full size)
  R.copyE = () => {
    const { D, E, F } = R.def(R.EF_START);
    const u = (p, q) => { const L = R.dist(p, q); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    return { G: add(E, u(E, D), R.AB), H: add(E, u(E, F), R.BC) };
  };
  // the copy in the corner at D: G₂ on DE with DG₂ = AB, H₂ on DF with DH₂ = AC
  R.copyD = () => {
    const { D, E, F } = R.def(R.EF_START);
    const u = (p, q) => { const L = R.dist(p, q); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    return { G2: add(D, u(D, E), R.AB), H2: add(D, u(D, F), R.AC) };
  };
  // the gray Side-Splitter reminder: a small triangle cut by a line parallel to its base, halfway up. On a laptop it sits above
  // and to the right of △DEF, clear of DF, so the box widens only a little and the triangles keep their size
  R.SKETCH = { top: [2.75, 4], left: [1.55, 1], right: [3.95, 1], t: 0.5 };
  R.SKETCH_NARROW = { top: [2.25, 8.5], left: [1.45, 6.2], right: [3.05, 6.2], t: 0.5 };
  R.SKETCH_BOX = [-8, -2.2, 4.25, 4.3];

  // ---------------------------------------------------------------- three triangles with the same angles (the corollary)
  // a 50°-70°-60° triangle with base BC = 3s, B at `at`
  R.tri = (at, s) => ({ B: cp(at), C: add(at, [3 * s, 0]), A: add(at, dir(R.ANG.B), R.AB * s) });
  R.CORO_SCALES = [0.6, 0.9, 1.2];
  R.coro = (narrow) => (narrow
    ? [R.tri([-0.6, 6.5], 0.6), R.tri([-1.05, 3], 0.9), R.tri([-1.5, -1.5], 1.2)]
    : [R.tri([-7.6, -1.5], 0.6), R.tri([-5, -1.5], 0.9), R.tri([-1.5, -1.5], 1.2)]);
  R.CORO_BOX = [-8.1, -2.1, 2.5, 3.1];
  R.CORO_BOX_NARROW = [-2, -2.1, 2.6, 8.9];

  // ---------------------------------------------------------------- the shadows (1 unit = 5 ft)
  R.SHADOW_FT = 5;
  R.SHADOW = { B: [-4, -2], A: [-4, 1.6], D: [0, -2], C: [0, -0.8], E: [2, -2] };
  R.SHADE = { cd: 6, bd: 20, de: 10 };
  R.SHADE.be = R.SHADE.bd + R.SHADE.de; // 30
  R.SHADE.ab = R.SHADE.cd * R.SHADE.be / R.SHADE.de; // 18
  // the three heights offered: the piece BD used as the tree's shadow, the right one, and the shadow BE itself
  R.SHADE_OPTS = { t12: R.SHADE.cd * R.SHADE.bd / R.SHADE.de, t18: R.SHADE.ab, t30: R.SHADE.be };
  R.SUN = [-5.6, 2.56]; // on the line through E and A, beyond A
  R.SHADOW_BOX = [-6.3, -2.8, 3, 3.1];

  // ---------------------------------------------------------------- the teaser: a box camera with a pinhole
  R.TEASER_BOX = [-4.6, -2, 3.2, 1.9];

  root.AA = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
