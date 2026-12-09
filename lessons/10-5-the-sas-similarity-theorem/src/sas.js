// The numbers and shapes of "The S.A.S. Similarity Theorem" (window.SAS; also require('./sas.js') in Node): the box camera, the
// candle, card and wall (1 unit = 1 inch), the two triangles the learner resizes, the triangles of the proof and of the altitude
// proof, the obtuse pair whose altitudes fall outside, the crossing segments of the your-turn problem and the teaser's lopsided
// paper airplane. World units, y up. Pure functions only; the drawings live in figures.js.
(function (root) {
  const R = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const cp = (p) => [clean(p[0]), clean(p[1])];
  const add = (p, v, k = 1) => cp([p[0] + k * v[0], p[1] + k * v[1]]);
  const dir = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  R.dir = dir;
  R.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the angle at v between the directions of a and b, in degrees (0 to 180)
  R.angleAt = (v, a, b) => {
    const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    const c = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  // the foot of the perpendicular from p to line ab
  R.foot = (p, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return cp([a[0] + t * d[0], a[1] + t * d[1]]);
  };
  const shift = (o, v) => { const r = {}; for (const k of Object.keys(o)) r[k] = add(o[k], v); return r; };

  // ---------------------------------------------------------------- the box camera (hook): a closed box, a pinhole in the center
  // of its left wall, a candle outside; the flame lands upside down on the back wall, twice as tall (the wall is twice as far in
  // as the candle is out)
  R.BOX = { x0: 1, y0: -1.5, x1: 7, y1: 3.5, hole: [1, 1], candleX: -2, flame: [0.5, 1.5], candleBase: -1.5 };
  // where the ray from the candle's flame at height y lands on the back wall
  R.boxLand = (y) => { const B = R.BOX, k = (B.x1 - B.hole[0]) / (B.hole[0] - B.candleX); return clean(B.hole[1] - (y - B.hole[1]) * k); };
  R.BOX_VIEW = [-3.5, -2, 7.5, 4];

  // ---------------------------------------------------------------- the candle, the card and the wall (1 unit = 1 inch)
  R.WALL = 6; // the wall is 6 inches from the candle
  R.FLAME = { A: [0, 1.5], B: [0, 0.5] }; // the flame is 1 inch tall (our choice): the image equals it with the card halfway
  R.AXIS = 1; // the pinhole's height, level with the middle of the flame
  R.CANDLE = [-0.3, -1, 0.3, 0.5];
  R.WALL_Y = [-1, 3];
  R.CARD_Y = [-0.8, 2.8];
  R.P_START = 3;
  R.P_GUESS = 4.5;
  R.P_RANGE = [1.5, 5];
  R.P_SNAP = 0.25;
  R.P_NEAR = 2; // a release at p <= 2 counts as "near the candle"
  R.P_FAR = 4; // and at p >= 4 as "near the wall"
  // everything that depends on the card's distance p from the candle: the pinhole P, the image (C the image of A, low; D the image
  // of B, high), the feet X and Y of the altitudes from P, and PX, PY, CD/AB
  R.cam = (p) => {
    const s = (R.WALL - p) / p, y = R.AXIS;
    return {
      p, s, P: [p, y], A: R.FLAME.A.slice(), B: R.FLAME.B.slice(),
      C: cp([R.WALL, y - 0.5 * s]), D: cp([R.WALL, y + 0.5 * s]), X: [0, y], Y: [R.WALL, y],
      px: p, py: R.WALL - p, ratio: s,
    };
  };
  R.CARD_VIEW = [-1, -2, 7, 3.2]; // room under the floor for the 6-inch dimension line and its label

  // ---------------------------------------------------------------- the explore: △ABC with ∡B = 70°, BA = 2, BC = 3, and △DEF with
  // the same 70° at E, its sides ED and EF set by the learner
  R.EX_B = 70;
  R.EX_BA = 2;
  R.EX_BC = 3;
  const EXW = { B: [-8.4, -1.5], C: [-5.4, -1.5] }; // C stays well clear of E, so the names C and E never run together
  EXW.A = add(EXW.B, dir(R.EX_B), R.EX_BA);
  R.EX_SHIFT = [5.9, 7]; // on a phone △ABC sits above △DEF
  R.exABC = (narrow) => (narrow ? shift(EXW, R.EX_SHIFT) : Object.assign({}, EXW));
  R.EX_E = [-2.5, -1.5];
  R.ED_RANGE = [1, 6];
  R.ED_SNAP = 0.5;
  R.ED_START = 4;
  R.EF_RANGE = [1.5, 9];
  R.EF_RANGE_NARROW = [1.5, 6]; // a phone is narrow: F stops at 6, which still reaches the equal ratios (4.5) and an unequal one
  R.EF_SNAP = 0.75;
  R.EF_START = 4.5;
  R.exDEF = (ed, ef) => ({ D: add(R.EX_E, dir(R.EX_B), ed), E: R.EX_E.slice(), F: add(R.EX_E, [1, 0], ef) });
  // the two ratios and the four angles the readout and the arcs show
  R.exState = (ed, ef) => {
    const A = EXW, T = R.exDEF(ed, ef);
    return {
      rBA: ed / R.EX_BA, rBC: ef / R.EX_BC,
      A: R.angleAt(A.A, A.B, A.C), C: R.angleAt(A.C, A.A, A.B), D: R.angleAt(T.D, T.E, T.F), F: R.angleAt(T.F, T.D, T.E),
    };
  };
  R.equalRatios = (ed, ef) => Math.abs(ed / R.EX_BA - ef / R.EX_BC) < 1e-9;
  R.EX_VIEW = [-8.9, -2.2, 7, 4.6];
  R.EX_VIEW_NARROW = [-3.6, -2.2, 4.5, 8.2];

  // ---------------------------------------------------------------- the proof: the last lesson's triangles, ∡B = ∡E = 70° (and 50°
  // at A and D), △DEF 1.6 times △ABC
  R.ANG = { A: 50, B: 70, C: 60 };
  R.BC = 3;
  R.AB = R.BC * Math.sin(R.ANG.C * RAD) / Math.sin(R.ANG.A * RAD); // ≈ 3.392
  R.K = 1.6;
  const PRW = { B: [-7.5, -1.5], C: [-4.5, -1.5] };
  PRW.A = add(PRW.B, dir(R.ANG.B), R.AB);
  R.PR_SHIFT = [5.1, 8];
  R.abc = (narrow) => (narrow ? shift(PRW, R.PR_SHIFT) : Object.assign({}, PRW));
  R.E = [-2.4, -1.5];
  R.def = () => ({ D: add(R.E, dir(R.ANG.B), R.AB * R.K), E: R.E.slice(), F: add(R.E, [1, 0], R.BC * R.K) });
  // G on ED with EG = BA; H where the parallel to DF through G meets EF (so EH = BC, as the proof shows)
  R.gh = () => {
    const T = R.def(), t = R.AB / R.dist(T.E, T.D);
    return { G: add(T.E, [T.D[0] - T.E[0], T.D[1] - T.E[1]], t), H: add(T.E, [T.F[0] - T.E[0], T.F[1] - T.E[1]], t) };
  };
  // the altitudes from B and from E: K on AC, L on DF
  R.alt = (narrow) => {
    const A = R.abc(narrow), T = R.def();
    return { K: R.foot(A.B, A.A, A.C), L: R.foot(T.E, T.D, T.F) };
  };
  R.TRI_BOX = [-8, -2.2, 3, 4.2];
  R.TRI_BOX_NARROW = [-3, -2.2, 3, 10.7];

  // ---------------------------------------------------------------- the confession: an obtuse △ABC (∡A ≈ 132°) and △DEF at 1.6 times;
  // the altitude from B meets line AC at K outside the triangle, beyond A (and L beyond D)
  const OB = { A: [-5, -1], C: [-3, -1], B: [-7, 1.2] };
  const obCopy = (o, D) => ({ D, F: add(D, [o.C[0] - o.A[0], o.C[1] - o.A[1]], 1.6), E: add(D, [o.B[0] - o.A[0], o.B[1] - o.A[1]], 1.6) });
  R.obtuse = (narrow) => {
    const o = narrow ? shift(OB, [4, 5.6]) : Object.assign({}, OB);
    const c = obCopy(OB, narrow ? [0.2, -1] : [1.5, -1]);
    return Object.assign(o, c, { K: R.foot(o.B, o.A, o.C), L: R.foot(c.E, c.D, c.F) });
  };
  R.OB_VIEW = [-7.6, -1.8, 5.3, 3.3];
  R.OB_VIEW_NARROW = [-3.6, -1.8, 4, 7.5];

  // ---------------------------------------------------------------- your turn: TN and UI cross at R, RT/RI = RU/RN = 1.5
  R.YT = { R: [0, 0], T: [-3.6, 1.2], U: [-3.2, -1.6] };
  // I on ray UR past R with RI = RT/1.5; N on ray TR past R with RN = RU/1.5
  const away = (p, len) => { const L = Math.hypot(p[0], p[1]); return cp([-p[0] * len / L, -p[1] * len / L]); };
  R.YT.I = away(R.YT.U, R.dist(R.YT.R, R.YT.T) / 1.5);
  R.YT.N = away(R.YT.T, R.dist(R.YT.R, R.YT.U) / 1.5);
  R.YT_VIEW = [-4.2, -2.2, 3, 1.8];

  // ---------------------------------------------------------------- the teaser: a lopsided paper airplane seen from above
  // (nose B, front edges BA = 7 and BC = 8, the center line BD halving the angle at the nose)
  R.PLANE = { B: [-4, 0], A: [2.344, 2.958], C: [3.25, -3.381], D: [2.767, 0] };
  R.PLANE_VIEW = [-5, -4, 4, 3.6];

  root.SAS = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
