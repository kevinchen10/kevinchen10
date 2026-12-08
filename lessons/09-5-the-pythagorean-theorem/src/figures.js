// "The Pythagorean Theorem": the world coordinates of every figure (world units, y up) and the small sums the lesson shows.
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
  F.join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  F.pad = (b, p) => [b[0] - p, b[1] - p, b[2] + p, b[3] + p];
  F.shift = (pts, v) => pts.map((p) => add(p, v));
  // the angle at vertex v of triangle v, p, q, in degrees
  F.angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
    return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))))) / RAD;
  };
  // the square standing outward on side pq (outward: away from the third point r), as [p, q, q + n, p + n]
  F.squareOn = (p, q, r) => {
    const d = sub(q, p);
    let n = [-d[1], d[0]];
    const toR = sub(r, p);
    if (n[0] * toR[0] + n[1] * toR[1] > 0) n = [-n[0], -n[1]];
    return [p, q, add(q, n), add(p, n)];
  };

  // ---------------------------------------------------------------- Mars and the Earth (hook), circles of radius 2.5
  // Mars beside the Earth on a wide stage, above it on a narrow one. Shapes are given relative to each planet's center.
  F.PLANET_R = 2.5;
  F.planets = (narrow) => (narrow ? { mars: [0, 3.1], earth: [0, -3.1] } : { mars: [-4, 0.5], earth: [4.5, -0.5] });
  F.marsBox = (narrow) => { const m = F.planets(narrow).mars; return [m[0] - 3, m[1] - 3, m[0] + 3, m[1] + 3]; };
  F.bothBox = (narrow) => (narrow ? [-3, -6, 3, 6.2] : [-7, -3.2, 7.5, 3.2]);
  F.MARS = {
    // dark patches (gray fills)
    patches: [
      [[-1.9, 0.5], [-1.1, 0.9], [-0.2, 0.6], [0.3, 0.1], [-0.4, -0.2], [-1.3, -0.1]],
      [[0.6, -0.4], [1.5, -0.2], [2.1, -0.7], [1.6, -1.3], [0.9, -1.1]],
      [[-1.2, -1.2], [-0.4, -1.0], [0.0, -1.6], [-0.7, -1.9], [-1.4, -1.7]],
    ],
    // the north polar cap: a lens under the top of the circle
    cap: [[-0.9, 2.33], [-0.45, 2.46], [0, 2.5], [0.45, 2.46], [0.9, 2.33], [0.5, 2.12], [0, 2.05], [-0.5, 2.12]],
    // canals: thin lines that start near the poles and run across the planet
    canals: [
      [[-0.6, 2.05], [-0.9, 1.0], [-1.6, 0.1], [-2.0, -0.6]],
      [[0.3, 2.05], [0.5, 0.9], [1.2, -0.2], [1.7, -1.3]],
      [[-0.2, -2.3], [-0.5, -1.1], [0.1, 0.2], [1.1, 1.4]],
      [[-2.1, 1.0], [-0.4, 0.4], [1.0, 0.8], [2.1, 1.2]],
      [[0.9, -2.2], [0.3, -0.8], [-1.0, -0.6], [-2.2, -1.0]],
    ],
  };
  // the Earth, turned to show Europe, Africa and Asia (coarse coastlines, all inside the circle)
  F.EARTH = {
    africa: [[-1.6, 0.6], [-0.9, 0.9], [-0.1, 0.8], [0.5, 0.55], [0.9, 0.05], [1.25, -0.2], [0.8, -0.9], [0.55, -1.5], [0.1, -2.1], [-0.35, -2.25], [-0.6, -1.6], [-0.75, -1.0], [-1.0, -0.55], [-1.65, -0.3], [-1.95, 0.15]],
    europe: [[-1.7, 0.98], [-1.0, 1.02], [-0.4, 1.2], [0.2, 1.02], [0.62, 1.3], [0.3, 1.72], [-0.3, 1.95], [-0.95, 1.75], [-1.5, 1.42]],
    asia: [[0.62, 1.3], [1.0, 0.92], [1.3, 0.25], [1.75, 0.55], [2.2, 0.38], [2.2, 1.1], [1.8, 1.6], [1.2, 2.12], [0.4, 2.4], [0.2, 2.02], [0.3, 1.72]],
    // the tree lanes in Siberia: a right triangle with its right angle at the first point
    trees: [[0.65, 1.45], [1.9, 1.45], [0.65, 2.2]],
    // the kerosene canals in the Sahara: the same figure, smaller
    sahara: [[-1.15, 0.12], [0.05, 0.12], [-1.15, 0.62]],
  };

  // ---------------------------------------------------------------- the hook triangle (right angle at C) and its squares
  // a = CB along the bottom, b = CA straight up, c = AB. 3, 4, 5 to start; the drag changes a and b, keeping the right angle.
  F.HOOK = { C: [-1.5, -1], a: 3, b: 4, aMin: 2, aMax: 4, bMin: 2, bMax: 4, snap: 0.5 };
  F.hookPts = (a = F.HOOK.a, b = F.HOOK.b) => { const C = F.HOOK.C; return { C, B: [C[0] + a, C[1]], A: [C[0], C[1] + b] }; };
  F.hookSquares = (a, b) => {
    const { A, B, C } = F.hookPts(a, b);
    return { a: F.squareOn(C, B, A), b: F.squareOn(A, C, B), c: F.squareOn(A, B, C) };
  };
  // the figure with its three squares (3, 4, 5): (-5.5, -4)-(5.5, 6), plus room for labels
  F.HOOK.box = [-6, -4.6, 6, 6.5];
  // with the bars of the resolve beside it, at the lower right
  F.HOOK.resolveBox = [-6, -4.6, 9, 6.5];
  F.HOOK.resolveBoxNarrow = [-6, -5.2, 7.6, 6.5];
  // the drag reaches a, b = 4: (-5.5, -5)-(6.5, 7)
  F.HOOK.dragBox = [-6, -5.6, 7, 7.5];
  // the mirror image of the 3, 4 triangle across leg CA: with it, the 5, 5, 6 triangle (base 6 from B' to B, altitude CA = 4)
  F.HOOK.mirrorB = [F.HOOK.C[0] - F.HOOK.a, F.HOOK.C[1]];
  // the bars of the resolve: lengths 9, 16 and 25 at 0.2 world units per square unit
  F.BARS = { x0: 2.2, k: 0.2, y: { a: -1.8, b: -2.5, top: -3.25, c: -3.9 }, h: 0.38 };

  // ---------------------------------------------------------------- the proof: two squares of side a + b, legs a = 2, b = 3.5
  // Square 1 holds four copies in its corners around a tilted hole; square 2 holds the same four as two a-by-b rectangles.
  // A triangle is [R, Pa, Pb]: R its right angle, Pa the end of leg a, Pb the end of leg b (all four turn the same way,
  // so every move between the arrangements is a slide).
  F.PR = { a: 2, b: 3.5 };
  F.PR.s = F.PR.a + F.PR.b; // 5.5
  F.PR.T = F.PR.a * F.PR.b / 2; // 3.5: one triangle's area
  F.PR.c = Math.hypot(F.PR.a, F.PR.b);
  // the low corners of the two squares: side by side on a wide stage, stacked on a narrow one
  F.proofAt = (narrow) => (narrow ? { o1: [-2.75, 0.6], o2: [-2.75, -6.1] } : { o1: [-6, -2.75], o2: [0.5, -2.75] });
  F.proofBox = (narrow, which = 'both') => {
    const at = F.proofAt(narrow), s = F.PR.s;
    const b1 = [at.o1[0], at.o1[1], at.o1[0] + s, at.o1[1] + s], b2 = [at.o2[0], at.o2[1], at.o2[0] + s, at.o2[1] + s];
    return F.pad(which === 1 ? b1 : which === 2 ? b2 : F.join(b1, b2), 0.6);
  };
  // the four copies in the corners of square 1 (relative to its low corner)
  F.pinwheel = () => {
    const { a, b, s } = F.PR;
    return [
      [[0, 0], [a, 0], [0, b]], // a along the bottom
      [[s, 0], [s, a], [s - b, 0]], // a up the right side
      [[s, s], [s - a, s], [s, s - b]], // a along the top
      [[0, s], [0, s - a], [b, s]], // a down the left side
    ];
  };
  // the same four in square 2: two rectangles, a-by-b at the lower left and b-by-a at the upper right
  F.rects = () => {
    const { a, b, s } = F.PR;
    return [
      [[0, 0], [a, 0], [0, b]],
      [[s, b], [s, s], [a, b]],
      [[a, b], [0, b], [a, 0]],
      [[a, s], [a, b], [s, s]],
    ];
  };
  // what square 2 leaves uncovered: the square on a (upper left) and the square on b (lower right)
  F.leftovers = () => { const { a, b, s } = F.PR; return { a: [[0, b], [a, b], [a, s], [0, s]], b: [[a, 0], [s, 0], [s, b], [a, b]] }; };
  // the hole in square 1: the four hypotenuses' ends
  F.hole = () => F.pinwheel().map((t) => t[1]);
  // the copies before they're placed: the pinwheel pulled apart, standing in square 2's place
  F.explode = 0.6;
  F.spread = () => {
    const c = [F.PR.s / 2, F.PR.s / 2];
    return F.pinwheel().map((t) => {
      const g = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3], d = sub(g, c), n = Math.hypot(...d);
      return t.map((p) => add(p, [d[0] / n * F.explode, d[1] / n * F.explode]));
    });
  };

  // ---------------------------------------------------------------- the hinge: sides 3 (gold, CB) and 4 (lavender, CA) at C, angle theta
  // It opens at 120° (c² = 37), so nothing matches until the learner finds 90°.
  F.ANG = { C: [-1.5, -1.5], a: 3, b: 4, min: 50, max: 130, start: 120 };
  F.ANG.B = [F.ANG.C[0] + F.ANG.a, F.ANG.C[1]];
  F.angA = (deg) => [F.ANG.C[0] + F.ANG.b * Math.cos(deg * RAD), F.ANG.C[1] + F.ANG.b * Math.sin(deg * RAD)];
  F.angC2 = (deg) => { const A = F.angA(deg); return hyp(A, F.ANG.B) ** 2; }; // 25 at 90°, more when wider, less when narrower
  F.ANG.box = [-4.7, -2.4, 2.3, 3.1];

  // ---------------------------------------------------------------- the converse: a triangle with c² = a² + b², and a right one built with sides a, b
  // Sides 3 (a) and 4 (b) meet at the vertex G (the angle we ask about); the given triangle is turned by -18° so nothing marks it as right.
  F.CV = { a: 3, b: 4, turn: -18 };
  F.cvPts = (narrow) => {
    const t = F.CV.turn * RAD, rot = (v) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
    const g0 = narrow ? [-1.6, 1.5] : [-5.9, -1.4], r0 = narrow ? [-1.6, -5] : [1.4, -1.6];
    return {
      given: { G: g0, P: add(g0, rot([F.CV.a, 0])), Q: add(g0, rot([0, F.CV.b])) },
      built: { G: r0, P: add(r0, [F.CV.a, 0]), Q: add(r0, [0, F.CV.b]) },
    };
  };
  F.cvBox = (narrow) => (narrow ? [-2.6, -5.9, 2.6, 6.1] : [-6.6, -3, 5.1, 3.1]);

  // ---------------------------------------------------------------- 7, 24, 25 (△LOT of the triangle-area lesson), 0.16 of a unit per unit, turned 25°
  F.T7 = (() => {
    const k = 0.16, t = 25 * RAD, P = [-1.9, -1.4];
    const Q = add(P, [24 * k * Math.cos(t), 24 * k * Math.sin(t)]); // the side of 24
    const R = add(P, [7 * k * Math.cos(t + Math.PI / 2), 7 * k * Math.sin(t + Math.PI / 2)]); // the side of 7
    return { P, Q, R, k, box: [-3.1, -2.2, 2.3, 0.9] };
  })();

  // ---------------------------------------------------------------- your turn: squares 225 (on CA) and 289 (on the hypotenuse); CB = x = 8
  F.YT = { C: [-1, -1], B: [1, -1], A: [-1, 2.75], k: 0.25, box: [-5.2, -3.5, 5.2, 5.2] };
  F.YT.sq = { x: F.squareOn(F.YT.C, F.YT.B, F.YT.A), b: F.squareOn(F.YT.A, F.YT.C, F.YT.B), c: F.squareOn(F.YT.A, F.YT.B, F.YT.C) };
  F.YT.x = hyp(F.YT.C, F.YT.B) / F.YT.k; // 8
  F.YT.side15 = hyp(F.YT.C, F.YT.A) / F.YT.k; // 15
  F.YT.side17 = hyp(F.YT.A, F.YT.B) / F.YT.k; // 17
  F.YT.wrong = Math.sqrt(225 + 289); // about 22.7, the tempting answer

  // ---------------------------------------------------------------- the teaser: Florida, Cuba, Hispaniola, Puerto Rico and Bermuda (coarse)
  // longitude and latitude to world units
  const ll = (lon, lat) => [Math.round((lon + 73) * 0.55 * 100) / 100, Math.round((lat - 25.5) * 0.6 * 100) / 100];
  F.TEASE = {
    florida: [[-83, 29], [-82.6, 27.5], [-81.8, 26], [-80.9, 25.2], [-80.1, 25.8], [-80, 26.7], [-80.6, 28.5], [-81.4, 30.7], [-81.1, 31.8], [-79.2, 33.2], [-77.5, 34.2], [-76.4, 35]].map((p) => ll(...p)),
    cuba: [[-83, 22.5], [-81, 23.1], [-79, 22.5], [-77, 21.8], [-75, 20.2], [-74.2, 20.1], [-75.5, 19.9], [-77.5, 20], [-78.5, 21.4], [-80.5, 22], [-82.5, 21.8]].map((p) => ll(...p)),
    hispaniola: [[-74.4, 19.8], [-72.8, 19.9], [-71.5, 19.9], [-68.4, 18.6], [-70, 18.2], [-71.4, 17.7], [-72.8, 18.2], [-74.4, 18.4]].map((p) => ll(...p)),
    puertoRico: [[-67.2, 18.5], [-65.6, 18.4], [-65.7, 18], [-67.2, 18]].map((p) => ll(...p)),
    bermuda: ll(-64.8, 32.3), miami: ll(-80.2, 25.8), sanJuan: ll(-66.1, 18.47),
    box: [-6, -5.4, 6, 6],
  };
  F.ll = ll;

  root.PT = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
