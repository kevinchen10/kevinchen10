// World constants and pure geometry for "The Pythagorean Theorem Revisited": the old page with its small 3-4-5 triangle
// and squares (the hook), the 3-4-5 triangle with its squares and its altitude, the gray ghost of the area proof (four
// copies of the triangle in a big square, two ways), the general right triangle with C on a half circle over AB, the
// legs-6-and-8 triangle of the "your turn", the small 3-4-5 triangle beside it, and the clay tablet of the teaser.
// Everything here also loads in Node: require('./figures.js').
// Colors: leg a gold, leg b lavender, hypotenuse c periwinkle ("violet" in words), projection x teal, projection y pink;
// the altitude h, corner letters and right-angle marks white; the page, the ghost and the tablet gray. Yellow is only the
// learner's guess and blue only the truth; green and red only mean right and wrong.
(function (root) {
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', lav: '#c08ce8', peri: '#8c93f5', teal: '#5cd0b3', pink: '#ee8fc6',
  };
  const F = { K, RAD };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  Object.assign(F, { add, sub, mul, dot, len, lerp, lerpP });
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  F.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  F.foot = (p, a, b) => { const d = sub(b, a), t = dot(sub(p, a), d) / dot(d, d); return add(a, mul(d, t)); };
  F.angle = (v, p, q) => {
    const u = sub(p, v), w = sub(q, v);
    return Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]))))) / RAD;
  };
  // the six lengths of a right triangle cut by the altitude from C (right angle at C): x = BD, y = DA, h = CD, a = BC, b = AC, c = AB
  F.cut = (A, B, C) => { const D = F.foot(C, A, B); return { D, x: len(B, D), y: len(D, A), h: len(C, D), a: len(B, C), b: len(A, C), c: len(A, B) }; };
  // the square built outward on side PQ (away from the triangle's third corner R): [P, Q, Q + n, P + n], n of length |PQ|
  F.square = (P, Q, R, t = 1) => {
    const d = sub(Q, P);
    let n = [-d[1], d[0]];
    if (dot(n, sub(R, P)) > 0) n = [-n[0], -n[1]];
    return [P, Q, add(Q, mul(n, t)), add(P, mul(n, t))];
  };
  F.center = (ps) => mul(ps.reduce((s, p) => add(s, p), [0, 0]), 1 / ps.length);

  // ---------------------------------------------------------------- the 3-4-5 triangle (1 unit = 1)
  // right angle at C; a = BC = 3 (gold), b = AC = 4 (lavender), c = AB = 5 (violet); the altitude's foot D cuts AB into
  // x = BD = 1.8 (teal, under leg a) and y = DA = 3.2 (pink, under leg b). It lies on the circle of center O, radius 2.5.
  const T = { A: [-2.5, 0], B: [2.5, 0], C: [0.7, 2.4], D: [0.7, 0], O: [0, 0], R: 2.5 };
  T.theta = Math.atan2(T.C[1], T.C[0]) / RAD;          // about 73.74°
  T.sq = { a: F.square(T.B, T.C, T.A), b: F.square(T.C, T.A, T.B), c: F.square(T.A, T.B, T.C) };
  T.box = [-3.2, -1.5, 3.2, 3.1];                       // the triangle with its labels
  T.sqBox = [-5.4, -5.5, 5.4, 6.1];                     // with the three squares
  F.T345 = T;

  // ---------------------------------------------------------------- the old page (hook and resolve)
  // a gray page (−6, −4)–(6, 4); eight columns of writing (dashed gray verticals) down its right third; the 3-4-5 triangle
  // and its squares drawn small, at 0.4 scale, centered at (−1.5, 0.2)
  const PAGE = { rect: [[-6, -4], [6, -4], [6, 4], [-6, 4]], box: [-6.5, -4.5, 6.5, 4.5], s: 0.4, at: [-1.5, 0.2], from: [0, 0.3] };
  PAGE.cols = [];
  for (let i = 0; i < 8; i++) { const x = 2 + (3.4 * i) / 7; PAGE.cols.push([[x, 3.4], [x, -3.4]]); }
  F.PAGE = PAGE;
  F.pageMap = (p) => add(PAGE.at, mul(sub(p, PAGE.from), PAGE.s));

  // ---------------------------------------------------------------- the ghost of the area proof
  // a square of side a + b = 7 holds four copies of the triangle: first leaving a tilted square hole of side c in the middle,
  // then, each copy slid (never turned) into two a-by-b rectangles, leaving squares of side a and side b. Local units, then
  // placed with its lower left corner at GHOST.at, so it is centered on the squares figure.
  const GHOST = {
    at: [-3.5, -3.2], side: 7,
    tris: [
      { pts: [[0, 0], [4, 0], [0, 3]], move: [3, 0] },
      { pts: [[7, 0], [7, 4], [4, 0]], move: [-4, 3] },
      { pts: [[7, 7], [3, 7], [7, 4]], move: [0, -4] },
      { pts: [[0, 7], [0, 3], [3, 7]], move: [0, 0] },
    ],
    hole: [[4, 0], [7, 4], [3, 7], [0, 3]],
    gapA: [[0, 0], [3, 0], [3, 3], [0, 3]],
    gapB: [[3, 3], [7, 3], [7, 7], [3, 7]],
  };
  F.GHOST = GHOST;
  F.ghost = (p) => add(GHOST.at, p);
  // the corners of copy k with the slide at t (0 = around the hole, 1 = in the rectangles)
  F.ghostTri = (k, t) => GHOST.tris[k].pts.map((p) => F.ghost(add(p, mul(GHOST.tris[k].move, t))));
  F.area = (ps) => { let s = 0; for (let i = 0; i < ps.length; i++) { const p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };

  // ---------------------------------------------------------------- the general figure: C on a half circle over AB (never drawn)
  const GEN = { O: [0, -1.5], R: 4, theta: 70, box: [-4.6, -2.4, 4.6, 3.2], dragBox: [-4.9, -2.5, 4.9, 3.4], track: { from: 30, to: 150, snapDeg: 2 } };
  GEN.A = [-4, -1.5]; GEN.B = [4, -1.5];
  F.GEN = GEN;
  F.onCircle = (O, R, theta) => ({ A: [O[0] - R, O[1]], B: [O[0] + R, O[1]], C: [O[0] + R * Math.cos(theta * RAD), O[1] + R * Math.sin(theta * RAD)] });
  F.gen = (theta = GEN.theta) => F.onCircle(GEN.O, GEN.R, theta);
  // the 3-4-5 triangle reshaping into the general one: center, radius and angle move together, so every frame is right-angled
  F.morph = (s) => F.onCircle(lerpP(T.O, GEN.O, s), lerp(T.R, GEN.R, s), lerp(T.theta, GEN.theta, s));
  // the hook's triangle: on the page (g = 0) growing to full size (g = 1)
  F.grow = (g) => ({ A: lerpP(F.pageMap(T.A), T.A, g), B: lerpP(F.pageMap(T.B), T.B, g), C: lerpP(F.pageMap(T.C), T.C, g) });

  // ---------------------------------------------------------------- your turn: a rectangle 8 by 6 and its diagonal AB (1 unit = 2)
  // the same points as the 3-4-5 triangle: the rectangle is A, C, B and its fourth corner R = A + B − C, so its sides are
  // CB = 6 and CA = 8 and its diagonal is the hypotenuse AB
  const YT = { A: T.A, B: T.B, C: T.C, unit: 2, box: [-3.2, -1.5, 3.2, 3.1], legsBox: [-3.2, -2.4, 4.9, 3.1] };
  YT.R = sub(add(T.A, T.B), T.C);
  YT.rectBox = [-3.2, -3.0, 3.2, 3.1];
  // the two legs laid end to end under AB, from A: 6 (gold) then 8 (lavender), 14 in all
  YT.legY = -1.75;
  YT.legs = { a: [[-2.5, YT.legY], [0.5, YT.legY]], b: [[0.5, YT.legY], [4.5, YT.legY]] };
  F.YT = YT;

  // ---------------------------------------------------------------- the small 3-4-5 triangle beside the 6-8-10 one (1 unit = 2)
  const SMALL = {
    wide: { A: [-7, 0], B: [-4.5, 0], C: [-5.4, 1.2], box: [-7.6, -1.5, 3.2, 3.1] },
    narrow: { A: [-1.25, 3.6], B: [1.25, 3.6], C: [0.35, 4.8], box: [-3.2, -1.5, 3.2, 5.6] },
  };
  F.SMALL = SMALL;

  // ---------------------------------------------------------------- the teaser: a round clay tablet with a square and its diagonals
  const TAB = { box: [-4.4, -4.4, 4.4, 4.4] };
  TAB.outline = [];
  for (let i = 0; i < 48; i++) {
    const f = (i / 48) * 2 * Math.PI, r = 3.7 + 0.14 * Math.sin(3 * f + 0.4) + 0.08 * Math.cos(5 * f);
    TAB.outline.push([r * Math.cos(f), 0.94 * r * Math.sin(f)]);
  }
  const sqC = [-0.1, -0.2], sqHalf = 1.5, tilt = -8;
  const rot = (v, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; };
  TAB.square = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((p) => add(sqC, rot(mul(p, sqHalf), tilt)));
  TAB.diags = [[TAB.square[0], TAB.square[2]], [TAB.square[1], TAB.square[3]]];
  // wedge marks: a short stroke with a small filled triangle at its head (a stylus press), never real writing
  const wedge = (at, deg, s = 0.32) => ({ stem: [add(at, rot([-s, 0], deg)), at], head: [at, add(at, rot([0.16, 0.11], deg)), add(at, rot([0.16, -0.11], deg))] });
  TAB.wedges = [
    wedge(add(TAB.square[3], [0.5, 0.55]), tilt), wedge(add(TAB.square[3], [1.0, 0.55]), tilt), wedge(add(TAB.square[3], [1.5, 0.55]), tilt),
    wedge(add(sqC, [0.15, 0.25]), tilt + 45), wedge(add(sqC, [0.6, 0.0]), tilt + 45), wedge(add(sqC, [-0.4, -0.55]), tilt),
    wedge(add(TAB.square[0], [0.4, -0.6]), tilt), wedge(add(TAB.square[0], [0.9, -0.6]), tilt),
  ];
  F.TAB = TAB;

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
