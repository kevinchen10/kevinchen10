// "Heron's Theorem": the world coordinates of every figure (world units, y up) and the small sums the lesson shows.
// Also loads in Node (module.exports) for test/figures.test.mjs.
(function (root) {
  const F = {};
  const RAD = Math.PI / 180;
  const hyp = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  F.hyp = hyp; F.area = area; F.add = add; F.sub = sub;
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  F.pad = (b, p) => [b[0] - p, b[1] - p, b[2] + p, b[3] + p];
  F.join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  F.rot = (p, c, deg) => { const t = deg * RAD, d = sub(p, c); return [c[0] + d[0] * Math.cos(t) - d[1] * Math.sin(t), c[1] + d[0] * Math.sin(t) + d[1] * Math.cos(t)]; };
  F.centroid = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  // Heron's value from three lengths: { s, gaps [s - a, s - b, s - c], prod, area (NaN when prod < 0) }
  F.heron = (a, b, c) => {
    const s = (a + b + c) / 2, gaps = [s - a, s - b, s - c], prod = s * gaps[0] * gaps[1] * gaps[2];
    return { s, gaps, prod, area: prod >= -1e-9 ? Math.sqrt(Math.max(0, prod)) : NaN };
  };
  // the apex of a triangle on base p -> q (to the left of p -> q) with sides rp from p and rq from q, or null when none
  F.apex = (p, q, rp, rq) => {
    const d = hyp(p, q), x = (rp * rp - rq * rq + d * d) / (2 * d), h2 = rp * rp - x * x;
    if (h2 < -1e-12) return null;
    const u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], h = Math.sqrt(Math.max(0, h2));
    return [p[0] + u[0] * x - u[1] * h, p[1] + u[1] * x + u[0] * h];
  };

  // ---------------------------------------------------------------- the Bermuda map: 1 unit = 100 miles
  // F southern Florida, B Bermuda, P Puerto Rico; FB = 1,100 (c, violet), FP = 1,000 (b, lavender), PB = 1,000 (a, gold).
  // The coast is a coarse outline in longitude and latitude, carried onto the map by the one affine map that takes
  // Miami, Bermuda and San Juan to F, B and P (the corners are close to, not exactly at, the real places).
  F.MAP = { F: [-6.16, 0.2], B: [3.81, 4.85], P: [2.36, -5.04], box: [-8, -5.8, 5.5, 5.6], miles: 100 };
  const LL = { F: [-80.2, 25.8], B: [-64.8, 32.3], P: [-66.1, 18.47] };
  const affine = (() => {
    // solve [x y 1] M = [X Y] for the 3 x 2 matrix M
    const src = [LL.F, LL.B, LL.P], dst = [F.MAP.F, F.MAP.B, F.MAP.P];
    const A = src.map((p) => [p[0], p[1], 1]);
    const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det3(A);
    const solve = (rhs) => [0, 1, 2].map((k) => det3(A.map((row, i) => row.map((v, j) => (j === k ? rhs[i] : v)))) / D);
    const mx = solve(dst.map((p) => p[0])), my = solve(dst.map((p) => p[1]));
    return (lon, lat) => [Math.round((mx[0] * lon + mx[1] * lat + mx[2]) * 100) / 100, Math.round((my[0] * lon + my[1] * lat + my[2]) * 100) / 100];
  })();
  F.ll = affine;
  F.COAST = {
    florida: [[-85.5, 30], [-84, 30.1], [-83, 29], [-82.6, 27.5], [-81.8, 26], [-80.9, 25.2], [-80.1, 25.8], [-80, 26.7], [-80.6, 28.5], [-81.4, 30.7], [-81.1, 31.8], [-79.2, 33.2]].map((p) => affine(...p)),
    cuba: [[-84.5, 21.9], [-83, 22.6], [-81, 23.1], [-79, 22.5], [-77, 21.8], [-75, 20.2], [-74.2, 20.1], [-75.5, 19.9], [-77.5, 20], [-78.5, 21.4], [-80.5, 22], [-82.5, 21.8]].map((p) => affine(...p)),
    hispaniola: [[-74.4, 19.8], [-72.8, 19.9], [-71.5, 19.9], [-68.4, 18.6], [-70, 18.2], [-71.4, 17.7], [-72.8, 18.2], [-74.4, 18.4]].map((p) => affine(...p)),
    puertoRico: [[-67.2, 18.5], [-65.6, 18.4], [-65.7, 18], [-67.2, 18]].map((p) => affine(...p)),
    bermuda: [[-64.95, 32.25], [-64.7, 32.4], [-64.65, 32.3], [-64.85, 32.2]].map((p) => affine(...p)),
  };
  // the sides, in hundreds of miles, and Heron's value in square miles
  F.MAP.sides = { a: hyp(F.MAP.P, F.MAP.B), b: hyp(F.MAP.F, F.MAP.P), c: hyp(F.MAP.F, F.MAP.B) };
  F.BERMUDA = { a: 1000, b: 1000, c: 1100 };
  F.BERMUDA.h = F.heron(F.BERMUDA.a, F.BERMUDA.b, F.BERMUDA.c); // s 1,550, gaps 550, 550, 450, area about 459,341
  // a small ship and a small plane that cross the triangle (outlines relative to their own center)
  F.SHIP = {
    hull: [[-0.75, 0], [0.75, 0], [0.5, -0.32], [-0.5, -0.32]],
    mast: [[0, 0], [0, 0.95]],
    sail: [[0.06, 0.88], [0.06, 0.12], [0.62, 0.12]],
    path: [[-5.2, -0.9], [0.6, -1.9]],
  };
  F.PLANE = {
    body: [[-0.7, 0.04], [0.55, 0.06], [0.72, 0], [0.55, -0.06], [-0.7, -0.04]],
    wings: [[0.15, 0.04], [-0.18, 0.62], [-0.32, 0.62], [-0.12, 0.04], [-0.12, -0.04], [-0.32, -0.62], [-0.18, -0.62], [0.15, -0.04]],
    tail: [[-0.58, 0.04], [-0.72, 0.3], [-0.8, 0.3], [-0.72, 0.04]],
    path: [[-1.2, 3.4], [3.4, 0.3]],
  };

  // ---------------------------------------------------------------- two triangles with the same three sides (sss-guess)
  // a scalene triangle and a copy turned 150°, beside it on a wide stage, below it on a narrow one
  F.SSS = { t1: [[-6.2, -1.2], [-1.9, -1.2], [-4.9, 1.8]], turn: 150 };
  F.sssCopy = (narrow) => {
    const c = F.centroid(F.SSS.t1), to = narrow ? [c[0], c[1] - 4.6] : [c[0] + 7.6, c[1]];
    return F.SSS.t1.map((p) => add(F.rot(p, c, F.SSS.turn), sub(to, c)));
  };
  F.sssShift = (narrow) => sub(F.centroid(F.sssCopy(narrow)), F.centroid(F.SSS.t1));
  F.sssBox = (narrow) => F.pad(F.box([...F.SSS.t1, ...F.sssCopy(narrow)]), 0.8);

  // ---------------------------------------------------------------- the example triangle 17, 10, 9 (0.4 of a unit per unit)
  // a = 17 along the bottom (gold), b = 10 on the right (lavender), c = 9 on the left (violet); altitude 4.235, area 36
  F.EX = { k: 0.4, a: 17, b: 10, c: 9, L: [-3.4, -1.5], R: [3.4, -1.5] };
  F.EX.T = F.apex(F.EX.L, F.EX.R, F.EX.c * F.EX.k, F.EX.b * F.EX.k); // (-0.224, 0.194)
  F.EX.h = F.heron(17, 10, 9); // s 18, gaps 1, 8, 9, product 1,296, area 36
  // the bars: the perimeter row, the semiperimeter row and the three gap rows, all starting at x0
  F.BAR = { x0: -7.2, y36: -2.75, ys: -3.75, rows: [-4.65, -5.45, -6.25] };
  F.BAR.ends = (() => { const k = F.EX.k, x0 = F.BAR.x0; return { a: [x0, x0 + 17 * k], b: [x0 + 17 * k, x0 + 27 * k], c: [x0 + 27 * k, x0 + 36 * k], s: [x0, x0 + 18 * k] }; })();
  F.EX.box = [-7.6, -2.2, 7.6, 0.8];
  F.EX.barBox = [-7.6, -7, 7.9, 0.8];
  F.EX.rowBox = (narrow) => (narrow ? [-8.6, -6.9, 3.6, -2.3] : [-7.6, -6.9, 7.9, -2.3]);

  // ---------------------------------------------------------------- the right triangle 9, 12, 15 (0.3 of a unit per unit)
  F.RT = { k: 0.3, C: [-1.8, -1.8], B: [0.9, -1.8], A: [-1.8, 1.8], box: [-3.2, -2.8, 2.4, 2.6] };
  F.RT.h = F.heron(9, 12, 15); // s 18, gaps 9, 6, 3, product 2,916, area 54

  // ---------------------------------------------------------------- the live triangle and the proof triangle
  // B and A fixed (c = 6, violet); C is the handle. The proof uses C at its start: h = 4.2, x = BD = 2.2, c - x = 3.8.
  F.LIVE = { B: [-3, -2], A: [3, -2], C0: [-0.8, 2.2], bounds: [-5, 0.3, 5, 3.5], box: [-5.5, -2.7, 5.5, 4], spread: 1 };
  F.liveVals = (C) => {
    const a = hyp(F.LIVE.B, C), b = hyp(C, F.LIVE.A), c = hyp(F.LIVE.B, F.LIVE.A), h = C[1] - F.LIVE.B[1], H = F.heron(a, b, c);
    return { a, b, c, h, s: H.s, gaps: H.gaps, heron: H.area, half: c * h / 2 };
  };
  // where C goes while the Triangle Inequality bars are shown: right and low (close to the base), up on the left, back
  F.LIVE.ineqPath = [[3.2, 0.35], [-1.5, 3.2], F.LIVE.C0];
  F.PROOF = { D: [F.LIVE.C0[0], F.LIVE.B[1]] };
  F.PROOF.x = hyp(F.LIVE.B, F.PROOF.D); // 2.2
  F.PROOF.h = hyp(F.LIVE.C0, F.PROOF.D); // 4.2
  // the difference of squares: a square of side a with a square of side x cut from its corner (sizes chosen for the picture)
  // the picture sits under the proof triangle at every size, so it can be drawn large: its square is 3.6 on a side
  F.DIFF = { a: 3.6, x: 1.5 };
  F.diffAt = () => [-2.55, -7.6];
  F.diffBox = () => [-5.5, -8.7, 5.5, 4];
  // the L-shape as two rectangles: the bottom strip (a by a - x) stays; the top-left piece (a - x by x) turns a quarter
  // turn and lands on the right, so the whole becomes a rectangle a + x wide and a - x tall
  F.diffPieces = (o) => {
    const { a, x } = F.DIFF, m = a - x;
    return {
      square: [o, [o[0] + a, o[1]], [o[0] + a, o[1] + a], [o[0], o[1] + a]],
      corner: [[o[0] + m, o[1] + m], [o[0] + a, o[1] + m], [o[0] + a, o[1] + a], [o[0] + m, o[1] + a]],
      bottom: [o, [o[0] + a, o[1]], [o[0] + a, o[1] + m], [o[0], o[1] + m]],
      top: [[o[0], o[1] + m], [o[0] + m, o[1] + m], [o[0] + m, o[1] + a], [o[0], o[1] + a]],
      // where the top piece lands: x wide, a - x tall, to the right of the bottom strip (same corner order, turned -90°)
      moved: [[o[0] + a, o[1] + m], [o[0] + a, o[1]], [o[0] + a + x, o[1]], [o[0] + a + x, o[1] + m]],
    };
  };
  // the point a quarter turn clockwise about which carries the top piece onto `moved`: mid + (a quarter turn of q' - q) / 2
  F.diffPivot = (o) => { const P = F.diffPieces(o), q = P.top[0], q2 = P.moved[0], m = F.mid(q, q2), d = sub(q2, q); return [m[0] + d[1] / 2, m[1] - d[0] / 2]; };

  // ---------------------------------------------------------------- your turn: an isosceles triangle with sides 4 and 10 (0.3 per unit)
  F.YT = { k: 0.3 };
  F.ytAt = (narrow) => (narrow ? { bars: [-1.5, 3.2], fail: [-1.5, 0], good: [-0.6, -4.5] } : { bars: [-5.6, 2.6], fail: [-5.6, -1.6], good: [1.6, -1.6] });
  F.ytBox = (narrow) => (narrow ? [-2.4, -5.2, 2.4, 4.2] : [-6.4, -2.4, 3.6, 3.4]);
  F.YT.fail = F.heron(4, 4, 10); // s 9, gaps 5, 5, -1, product -225
  F.YT.good = F.heron(4, 10, 10); // s 12, gaps 8, 2, 2, product 384, area about 19.6

  // ---------------------------------------------------------------- the equilateral triangle: side 12 at 0.35 of a unit per unit
  F.EQ = { k: 0.35, side: 12 };
  F.EQ.pts = (() => { const L = F.EQ.side * F.EQ.k, h = L * Math.sqrt(3) / 2; return [[-L / 2, -h / 3 - 0.3], [L / 2, -h / 3 - 0.3], [0, 2 * h / 3 - 0.3]]; })();
  F.EQ.box = F.pad(F.box(F.EQ.pts), 0.9);
  F.EQ.area = (a) => a * a / 4 * Math.sqrt(3); // 36√3 ≈ 62.35 for a = 12

  // ---------------------------------------------------------------- the hinged 6-by-4 frame (as in the parallelograms lesson)
  F.FRAME = { A: [-3, -2], D: [3, -2], side: 4, base: 6, phi0: 90, phi1: 30, box: [-3.9, -2.8, 7.1, 2.7] };
  F.framePts = (phi) => {
    const A = F.FRAME.A, B = [A[0] + F.FRAME.side * Math.cos(phi * RAD), A[1] + F.FRAME.side * Math.sin(phi * RAD)];
    return { A, B, C: [B[0] + F.FRAME.base, B[1]], D: F.FRAME.D };
  };
  F.frameArea = (phi) => F.FRAME.base * F.FRAME.side * Math.sin(phi * RAD); // 24 upright, 12 at 30°

  // ---------------------------------------------------------------- the teaser: a car and its model, seen from above
  // the outline of a car 5.6 long and 2 wide (centered at the origin); the model is the same outline, smaller
  F.CAR = [[-2.8, -0.7], [-2.65, -0.95], [-2.2, -1], [2.2, -1], [2.65, -0.92], [2.8, -0.6], [2.8, 0.6], [2.65, 0.92], [2.2, 1], [-2.2, 1], [-2.65, 0.95], [-2.8, 0.7]];
  F.CAR_GLASS = { front: [[0.9, -0.78], [1.45, -0.62], [1.45, 0.62], [0.9, 0.78]], back: [[-1.55, -0.72], [-1.85, -0.6], [-1.85, 0.6], [-1.55, 0.72]] };
  F.carAt = (narrow) => (narrow ? { big: [0, 1.6], small: [0, -1.9], k: 0.4 } : { big: [-2.4, 0], small: [3.6, 0], k: 0.4 });
  F.carBox = (narrow) => (narrow ? [-3.2, -3.2, 5, 3.4] : [-5.8, -2, 5.2, 2]);

  root.HT = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
