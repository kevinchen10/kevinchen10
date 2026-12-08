// The numbers and shapes of "Similar Polygons" (window.SIM; also require('./similar.js') in Node): the photo and its poster,
// the two rhombuses PICK and FORD, the similar triangles ABC and EFD, the two pentagons, the two equilateral triangles and two
// squares, and the framed photo. World units, y up. Pure functions only; the drawings live in figures.js.
(function (root) {
  const R = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const cp = (p) => [clean(p[0]), clean(p[1])];
  R.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the angle at v between the directions of a and b, in degrees (0 to 180)
  R.angleAt = (v, a, b) => {
    const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    const c = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  // the similarity: scale k, turn deg about p0, then move p0 to q0
  R.simMap = (p0, q0, k, deg) => {
    const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
    return (p) => { const w = [p[0] - p0[0], p[1] - p0[1]]; return cp([q0[0] + k * (c * w[0] - s * w[1]), q0[1] + k * (s * w[0] + c * w[1])]); };
  };
  const shift = (d) => (p) => cp([p[0] + d[0], p[1] + d[1]]);
  const boxOf = (pts, pad = 0) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad,
    Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  R.boxOf = boxOf;

  // ---------------------------------------------------------------- the photo and the poster (1 unit = 1 inch)
  R.PHOTO = { w: 3, h: 4, k: 9 };
  R.POSTER = { w: 27, h: 36 };
  // the three poster sizes offered in the guess, as width and height in inches
  R.SIZES = { p2736: [27, 36], p1213: [12, 13], p274: [27, 4] };
  R.PHOTO_BOX = [-1.4, -1.3, 4.6, 5.0];
  R.POSTER_BOX = [-5, -3.5, 31, 38.5];

  // ---------------------------------------------------------------- the rhombuses PICK (side 2, ∡P = 60°) and FORD (side 3)
  // (on a laptop PICK stands well left of FORD, so that at ∡F = 135° FORD's D stays clear of PICK's C)
  R.PICK = { P: [-7.3, -1], I: [-5.3, -1], C: [-4.3, -1 + Math.sqrt(3)], K: [-6.3, -1 + Math.sqrt(3)] };
  R.FORD_F = [0.5, -1];
  R.FORD_O = [3.5, -1];
  R.FORD_SIDE = 3;
  R.FORD_RANGE = [30, 135];
  R.FORD_START = 90;
  R.ford = (a) => {
    const F = R.FORD_F, O = R.FORD_O, d = [3 * Math.cos(a * RAD), 3 * Math.sin(a * RAD)];
    return { F, O, R: cp([O[0] + d[0], O[1] + d[1]]), D: cp([F[0] + d[0], F[1] + d[1]]) };
  };
  R.RHOMBUS_BOX = [-7.8, -1.6, 6.5, 2.4];
  // on a phone PICK sits above FORD
  R.PICK_SHIFT_NARROW = [7.8, 5.4];
  R.RHOMBUS_BOX_NARROW = [-2, -1.6, 6.5, 6.6];
  R.pick = (narrow) => { const f = narrow ? shift(R.PICK_SHIFT_NARROW) : cp; const o = {}; for (const k of 'PICK') o[k] = f(R.PICK[k]); return o; };

  // ---------------------------------------------------------------- △ABC ∼ △EFD: ∡A 50°, ∡B 70°, ∡C 60°, scale 1.5
  const AB = 2.4 * Math.sin(60 * RAD) / Math.sin(50 * RAD);
  const B0 = [-6, -1];
  R.ABC = { A: cp([B0[0] + AB * Math.cos(70 * RAD), B0[1] + AB * Math.sin(70 * RAD)]), B: B0, C: [-3.6, -1] };
  R.TRI_K = 1.5;
  const toEFD = R.simMap(B0, [4.2, 1.8], R.TRI_K, 200);
  R.EFD = { E: toEFD(R.ABC.A), F: toEFD(R.ABC.B), D: toEFD(R.ABC.C) };
  R.TRI_BOX = [-6.6, -2.8, 4.8, 2.3];
  R.ABC_SHIFT_NARROW = [6, 3.6];
  R.TRI_BOX_NARROW = [-0.5, -2.8, 4.8, 5.8];
  R.abc = (narrow) => { const f = narrow ? shift(R.ABC_SHIFT_NARROW) : cp; return { A: f(R.ABC.A), B: f(R.ABC.B), C: f(R.ABC.C) }; };
  // △EFD shrunk by 1/1.5 about its own centroid: a copy of △ABC, turned
  const cen = (ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  R.centroid = cen;
  R.shrunk = () => {
    const c = cen([R.EFD.E, R.EFD.F, R.EFD.D]), k = 1 / R.TRI_K;
    const f = (p) => cp([c[0] + k * (p[0] - c[0]), c[1] + k * (p[1] - c[1])]);
    return { E: f(R.EFD.E), F: f(R.EFD.F), D: f(R.EFD.D) };
  };
  R.sides = () => {
    const { A, B, C } = R.ABC, { E, F, D } = R.EFD, d = R.dist;
    return { AB: d(A, B), BC: d(B, C), AC: d(A, C), EF: d(E, F), FD: d(F, D), ED: d(E, D) };
  };

  // ---------------------------------------------------------------- the pentagons ABCDE ∼ HIJFG (scale 1.5, turned 160°)
  R.PENT_IDS = ['A', 'B', 'C', 'D', 'E'];
  R.BIG_IDS = ['H', 'I', 'J', 'F', 'G'];
  R.PENT = { A: [0, 0], B: [3.0, 0.9], C: [2.9, 2.3], D: [1.6, 3.0], E: [0.5, 2.2] };
  R.PENT_K = 1.5;
  const toBig = R.simMap([0, 0], [9.6, 3.2], R.PENT_K, 160);
  R.BIG = {};
  R.PENT_IDS.forEach((id, i) => { R.BIG[R.BIG_IDS[i]] = toBig(R.PENT[id]); });
  R.PENT_BOX = [-0.5, -0.8, 10.2, 3.9];
  R.PENT_SHIFT_NARROW = [4.6, 5.9];
  R.PENT_BOX_NARROW = [3.7, -0.8, 10.2, 9.5];
  R.pent = (narrow) => { const f = narrow ? shift(R.PENT_SHIFT_NARROW) : cp; const o = {}; for (const k of R.PENT_IDS) o[k] = f(R.PENT[k]); return o; };
  R.pentAngles = (P, ids) => { const o = {}; ids.forEach((id, i) => { o[id] = R.angleAt(P[id], P[ids[(i + ids.length - 1) % ids.length]], P[ids[(i + 1) % ids.length]]); }); return o; };

  // ---------------------------------------------------------------- equilateral △CAG and △NEY, and two squares
  R.CAG = { C: [-5, -1], A: [-3, -1], G: [-4, -1 + Math.sqrt(3)] };
  R.CAG_SHIFT_NARROW = [5, 5];
  R.NE_RANGE = [1, 5];
  R.NE_START = 3;
  R.ney = (s) => ({ N: [0, -1], E: [s, -1], Y: cp([s / 2, -1 + s * Math.sqrt(3) / 2]) });
  R.cag = (narrow) => { const f = narrow ? shift(R.CAG_SHIFT_NARROW) : cp; return { C: f(R.CAG.C), A: f(R.CAG.A), G: f(R.CAG.G) }; };
  R.EQUI_BOX = [-5.5, -1.6, 5.5, 3.6];
  R.EQUI_BOX_NARROW = [-0.6, -1.6, 5.6, 6.3];
  // squares of sides 1.5 and 3 under the triangles
  R.SQUARES = { small: { at: [-4.75, -4.6], s: 1.5 }, big: { at: [0.8, -5.6], s: 3 } };
  R.SQUARES_NARROW = { small: { at: [0, -4.4], s: 1.5 }, big: { at: [2.3, -5.6], s: 3 } };
  R.SQ_BOX = [-5.5, -6.2, 5.5, 3.6];
  R.SQ_BOX_NARROW = [-0.6, -6.2, 5.6, 6.3];
  R.square = (sq) => { const [x, y] = sq.at, s = sq.s; return [[x, y], [x + s, y], [x + s, y + s], [x, y + s]]; };

  // ---------------------------------------------------------------- the framed photo (1 unit = 4 mm)
  R.MM = 4;
  R.FRAME = { photo: [0, 0, 9, 7], outside: [-1.5, -1.5, 10.5, 8.5], border: 6 };
  R.FRAME_MM = { pw: 36, ph: 28, ow: 48, oh: 40 };
  // the photo grown evenly from the outside's corner until it is as wide as the outside
  R.GROWN = { k: 48 / 36, w: 48, h: 28 * 48 / 36 };
  R.FRAME_BOX = [-2.2, -2.2, 11.2, 9.2];
  // on a phone the box hugs the frame sideways (the side labels sit in the camera's side insets), so the figure is larger
  R.FRAME_BOX_NARROW = [-1.6, -2.2, 10.6, 9.0];
  // the diagonal hatching of the border: lines x − y = c clipped to the ring between the two rectangles
  R.hatch = (outer, inner, step = 0.75) => {
    const segs = [];
    const span = (box, c) => { // x range of y = x − c inside box
      const lo = Math.max(box[0], box[1] + c), hi = Math.min(box[2], box[3] + c);
      return lo < hi ? [lo, hi] : null;
    };
    for (let c = outer[0] - outer[3] + step / 2; c < outer[2] - outer[1]; c += step) {
      const o = span(outer, c);
      if (!o) continue;
      const i = span(inner, c);
      const parts = !i ? [o] : [[o[0], i[0]], [i[1], o[1]]].filter(([a, b]) => b - a > 1e-6);
      for (const [a, b] of parts) segs.push([cp([a, a - c]), cp([b, b - c])]);
    }
    return segs;
  };

  root.SIM = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
