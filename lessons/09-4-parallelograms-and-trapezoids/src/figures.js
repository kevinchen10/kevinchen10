// "Parallelograms and Trapezoids": the world coordinates of every figure (world units, y up) and the small sums the lesson shows.
// Also loads in Node (module.exports) for test/figures.test.mjs.
(function (root) {
  // KaTeX has no font metrics for the parallelogram sign ▱, so every formula with \text{▱} logs two console warnings. The
  // browser draws the sign from a system font (Segoe UI Symbol on Windows, the system symbol fonts on phones), which is
  // what we want, so those two warnings, and only those, are dropped.
  if (typeof window !== 'undefined' && window.console && !console.__pgQuiet) {
    const warn = console.warn.bind(console);
    console.warn = (...a) => { const m = String(a[0]); if (m.includes('▱') && /No character metrics|Unrecognized Unicode character/.test(m)) return; warn(...a); };
    console.__pgQuiet = true;
  }
  const F = {};
  const hyp = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  F.hyp = hyp; F.area = area;
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  F.join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  F.pad = (b, p) => [b[0] - p, b[1] - p, b[2] + p, b[3] + p];

  // ---------------------------------------------------------------- the fish on its grid
  // 6 by 4 cells of 1.5 by 1.2. The slant is a shear: the grid's upward step [0, 1.2] becomes [0.72, 1.2], so a point moves
  // right by 0.6 times its height above the grid's bottom, and every cell keeps its base 1.5 and its altitude 1.2.
  // The fish is the one the triangles lesson's teaser showed (scaled onto this grid), in grid coordinates (s, t).
  F.FISH = {
    nu: 6, nv: 4, u: [1.5, 0], v: [0, 1.2], lean: [0.72, 1.2], k: 0.6,
    body: [[0.6, 2], [1.2, 2.8], [2.25, 3.28], [3.45, 3.12], [4.35, 2.48], [5.4, 3.28], [5.4, 0.72], [4.35, 1.52], [3.45, 0.88], [2.25, 0.72], [1.2, 1.2]],
    eye: [1.425, 2.24],
    cell: [2, 1], // the cell that stands for all of them in `depends`
    pairs: [[0, 3], [2, 1], [4, 2], [5, 0]], // the cells that pulse together in `resolve`
  };
  // the two grids' origins: side by side on a wide stage, stacked on a narrow one
  F.fishAt = (narrow) => (narrow ? { first: [-4.5, 0.6], second: [-5.94, -5.4] } : { first: [-12, -2.4], second: [0, -2.4] });
  const gridCorners = (o, v) => [o, [o[0] + 9, o[1]], [o[0] + 9 + v[0] * 4, o[1] + v[1] * 4], [o[0] + v[0] * 4, o[1] + v[1] * 4]];
  F.fishBox = (narrow, which = 'both') => {
    const at = F.fishAt(narrow);
    const one = F.box(gridCorners(at.first, F.FISH.v)), two = F.box(gridCorners(at.second, F.FISH.lean));
    return F.pad(which === 'first' ? one : F.join(one, two), 0.4);
  };
  // the world point of grid coordinates (s, t) on a grid with this origin and upward step
  F.gridAt = (o, v, s, t) => [o[0] + s * 1.5 + t * v[0], o[1] + t * v[1]];
  F.cellPts = (o, v, i, j) => [F.gridAt(o, v, i, j), F.gridAt(o, v, i + 1, j), F.gridAt(o, v, i + 1, j + 1), F.gridAt(o, v, i, j + 1)];

  // ---------------------------------------------------------------- parallelogram ABCD (base AD, altitude BE)
  F.PG = { A: [-4, -2], D: [2, -2], B: [-2, 1.5], E: [-2, -2], y: 1.5, xMin: -7, xMax: 1, box: [-7.5, -2.6, 7.5, 2.2] };
  F.PG.C = [F.PG.B[0] + 6, F.PG.B[1]];
  F.PG.AD = hyp(F.PG.A, F.PG.D); // 6
  F.PG.BE = hyp(F.PG.B, F.PG.E); // 3.5
  F.PG.area = F.PG.AD * F.PG.BE; // 21
  F.pgPts = (bx) => { const B = [bx, F.PG.y]; return { A: F.PG.A, B, C: [bx + 6, F.PG.y], D: F.PG.D }; };
  F.pgArea = (bx) => { const p = F.pgPts(bx); return area([p.A, p.B, p.C, p.D]); }; // always 21
  F.pgPerim = (bx) => 2 * F.PG.AD + 2 * hyp(F.PG.A, [bx, F.PG.y]); // 19 upright (bx = -4), more when it leans
  // the figure's own box for the steps that show it still (the drag uses PG.box)
  F.PG.still = [-4.9, -2.75, 4.7, 2.3];
  // altitudes dropped from points of BC in `alt-def` (the last one lands past D, on line AD extended)
  F.PG.drops = [0, 1.6, 3.2];
  // `any-base`: the altitude to base AB, from D (its foot lands inside AB); AB times it is 21 too
  F.PG.footAB = (() => { const { A, B, D } = F.PG, d = [B[0] - A[0], B[1] - A[1]], t = ((D[0] - A[0]) * d[0] + (D[1] - A[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [A[0] + t * d[0], A[1] + t * d[1]]; })();
  // where the altitudes stand side by side in `same-height`
  F.PG.row = [5.2, 5.6, 6.0, 6.4];

  // ---------------------------------------------------------------- trapezoid ABCD (bases AD = b and BC = a, altitude BE = h)
  F.TZ = { A: [-4, -2], D: [4, -2], B: [-2, 1.5], C: [1, 1.5], E: [-2, -2], F: [4, 1.5], y: 1.5, cMin: -2, cMax: 6, box: [-4.9, -2.75, 6.6, 2.3] };
  F.TZ.b = hyp(F.TZ.A, F.TZ.D); // 8
  F.TZ.a = hyp(F.TZ.B, F.TZ.C); // 3
  F.TZ.h = hyp(F.TZ.B, F.TZ.E); // 3.5
  F.trapArea = (a, b, h) => 0.5 * h * (a + b);
  F.TZ.area = F.trapArea(F.TZ.a, F.TZ.b, F.TZ.h); // 19.25
  F.tzA = (cx) => cx - F.TZ.B[0]; // the top base a for C at x = cx (0 at cx = -2, 8 at cx = 6)
  // the figure's own box for the steps that show it still (F at x = 4 and its name); the drag of C uses TZ.box
  F.TZ.still = [-4.9, -2.75, 4.9, 2.3];

  // ---------------------------------------------------------------- your turn: parallelograms RAVE, HOLS and VERD
  // each leans right: the bottom side is the base, the top side sits off = sqrt(side² − alt²) along. RAVE and HOLS share a
  // perimeter (20) but not an area (18 and 14); RAVE and VERD share an area (18) but not a perimeter (20 and 23).
  F.PGS = { RAVE: { base: 6, side: 4, alt: 3 }, HOLS: { base: 7, side: 3, alt: 2 }, VERD: { base: 9, side: 2.5, alt: 2 } };
  for (const sp of Object.values(F.PGS)) Object.assign(sp, { off: Math.sqrt(sp.side * sp.side - sp.alt * sp.alt), perim: 2 * (sp.base + sp.side), area: sp.base * sp.alt });
  // its corners in order (bottom-left, bottom-right, top-right, top-left) from the bottom-left corner o
  F.cornersOf = (sp, o) => [o, [o[0] + sp.base, o[1]], [o[0] + sp.base + sp.off, o[1] + sp.alt], [o[0] + sp.off, o[1] + sp.alt]];
  // bottom-left corners: side by side on a wide stage (HOLS and VERD take turns on the right), stacked on a narrow one
  F.pgsAt = (narrow) => (narrow
    ? { RAVE: [-4.6, 1.6], HOLS: [-4.6, -3.2], VERD: [-5.2, -3.2] }
    : { RAVE: [-9.6, -1.5], HOLS: [1, -1.5], VERD: [0.6, -1.5] });
  F.pgsBox = (narrow) => (narrow ? [-6.1, -4.4, 6.1, 5.9] : [-10.8, -2.7, 11.9, 2.9]);

  // ---------------------------------------------------------------- the hinged 6-by-4 frame, pushed over to angle phi
  // it leans until its altitude is 3: then it is a copy of RAVE (sides 6 and 4, altitude 3)
  F.FRAME = { A: [-3, -2], D: [3, -2], side: 4, base: 6, phi0: 90, box: [-3.9, -2.8, 4.9, 2.7], leanBox: [-3.7, -2.8, 6.3, 2.7] }; // leanBox: upright through phi1 (C reaches x = 5.65)
  const RAD = Math.PI / 180;
  F.FRAME.phi1 = Math.asin(3 / 4) / RAD; // about 48.6°
  F.framePts = (phi) => {
    const A = F.FRAME.A, B = [A[0] + F.FRAME.side * Math.cos(phi * RAD), A[1] + F.FRAME.side * Math.sin(phi * RAD)];
    return { A, B, C: [B[0] + F.FRAME.base, B[1]], D: F.FRAME.D };
  };
  F.frameAlt = (phi) => F.FRAME.side * Math.sin(phi * RAD); // 4 upright, 3 at phi1
  F.frameArea = (phi) => F.FRAME.base * F.frameAlt(phi); // 24 upright, 18 at phi1
  F.framePerim = () => 2 * (F.FRAME.base + F.FRAME.side); // 20, whatever the lean

  // ---------------------------------------------------------------- the teaser: a right triangle with a square on each side
  F.TEASE = { P: [-1.5, -1.2], Q: [1.5, -1.2], R: [-1.5, 2.8] }; // legs 3 and 4, hypotenuse 5
  // the square standing outward on side pq (outward: away from the third point r)
  F.squareOn = (p, q, r) => {
    const d = [q[0] - p[0], q[1] - p[1]];
    let n = [-d[1], d[0]];
    const toR = [r[0] - p[0], r[1] - p[1]];
    if (n[0] * toR[0] + n[1] * toR[1] > 0) n = [-n[0], -n[1]];
    return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]];
  };
  F.TEASE.box = [-6, -4.7, 6, 6.3];

  root.PT = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
