// World constants and pure geometry for "Isosceles and 30-60 Right Triangles": the two rivers and the round clay tablet
// with its square, diagonals and wedge marks (the hook), the isosceles right triangle that lifts out of the tablet's
// square, the 30°-60° right triangle and its flipped copy, the "your turn" triangle and the two trains of the teaser.
// Everything here also loads in Node: require('./figures.js').
// Colors: a leg a gold (both legs of the isosceles triangle; the shorter leg of the 30°-60° one), the longer leg b
// lavender, the hypotenuse c periwinkle ("violet" in words), the 45° and 30° angles teal, the 60° angles pink; corner
// letters, right-angle marks and tick marks white; the rivers, the tablet, its wedges and the trains gray. Yellow is only
// the learner's guess and blue only the truth; green and red only mean right and wrong.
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
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const rot = (v, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; };
  Object.assign(F, { add, sub, mul, len, lerp, lerpP, rot });
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  // the interior angle at V of the triangle V, P, Q, in degrees
  F.angle = (V, P, Q) => {
    const u = sub(P, V), w = sub(Q, V);
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) / RAD;
  };

  // ---------------------------------------------------------------- the lesson's numbers
  // the tablet: side 30, the number along the diagonal 1.41421, the diagonal 42.4263 (= 30 · 1.41421)
  // the your turn: shorter leg 4, longer leg 4√3 (about 6.9), hypotenuse 8, perimeter 12 + 4√3 (about 18.9)
  F.N = { side: 30, root2: 1.41421, diag: 42.4263, yt: { a: 4, b: 4 * Math.sqrt(3), c: 8, P: 12 + 4 * Math.sqrt(3) } };

  // ---------------------------------------------------------------- the two rivers (the first scene)
  // gray wavy lines down the stage, the Euphrates on the left (west) and the Tigris on the right; closer together on a phone
  F.river = (side, narrow) => {
    const pts = [];
    const x0 = (narrow ? 5.7 : 7.6) * side;
    for (let i = 0; i <= 40; i++) {
      const y = 5.4 - (10.8 * i) / 40;
      const x = x0 + (side < 0 ? 0.55 * Math.sin(1.1 * y) + 0.1 * y : 0.5 * Math.sin(1.3 * y + 1) - 0.1 * y);
      pts.push([x, y]);
    }
    return pts;
  };
  F.CLAY = { box: [-9.4, -5.6, 9.4, 5.6], narrowBox: [-6.7, -5.6, 6.7, 5.6], rise: 2.2 };

  // ---------------------------------------------------------------- the clay tablet
  // a round gray tablet centered at (0, 0.15); on it the square (−2.6, −2.6)–(2.6, 2.6) with both diagonals. Wedge marks:
  // three above the top side's left end (the side, 30), a row just above the falling diagonal (the number 1.41421) and a
  // row below it (the diagonal, 42.4263). Our labels: "30" under the bottom side, "?" beside the rising diagonal.
  const TAB = { c: [0, 0.15], half: 2.6, box: [-5.2, -4.9, 5.2, 5.2] };
  TAB.outline = [];
  for (let i = 0; i < 60; i++) {
    const f = (i / 60) * 2 * Math.PI, r = 4.55 + 0.08 * Math.sin(3 * f + 0.4) + 0.05 * Math.cos(5 * f);
    TAB.outline.push([TAB.c[0] + r * Math.cos(f), TAB.c[1] + 0.95 * r * Math.sin(f)]);
  }
  const h = TAB.half;
  TAB.square = [[-h, -h], [h, -h], [h, h], [-h, h]];
  TAB.rising = [[-h, -h], [h, h]];      // the diagonal the lesson measures
  TAB.falling = [[-h, h], [h, -h]];
  // a wedge: a short stroke ending in a small filled triangle (a stylus press), never real writing
  const wedge = (at, deg, s = 0.3) => ({ stem: [add(at, rot([-s, 0], deg)), at], head: [at, add(at, rot([0.15, 0.1], deg)), add(at, rot([0.15, -0.1], deg))] });
  TAB.sideWedges = [-2.25, -1.85, -1.45].map((x) => wedge([x, 3.3], -90, 0.28));
  TAB.rowWedges = [-1.75, -1.4, -1.05, -0.7, -0.35, 0].map((x) => wedge([x, -x + 0.75], -45, 0.22));
  TAB.lowWedges = [0.25, 0.65, 1.05, 1.45].map((x) => wedge([x, -x - 0.95], -45, 0.22));
  TAB.lab30 = [0, -h];                  // under the bottom side
  TAB.labQ = [0.75, 1.65];              // beside the rising diagonal, in the upper half
  TAB.rowNum = [0.4, 1.95];             // "1.41421", right of the row along the diagonal (the resolve)
  TAB.lowNum = [-0.3, -1.95];           // "42.4263", left of the row under it (the resolve)
  F.TAB = TAB;

  // ---------------------------------------------------------------- the isosceles right triangle
  // right angle at C (0, 0), B (a, 0), A (0, a); it starts as the tablet square's lower right half (C (2.6, −2.6), A (−2.6, −2.6),
  // B (2.6, 2.6)) and lifts out (lift 0 → 1): it turns 90° clockwise about its corner, shrinks to legs a and slides to the origin.
  F.iso = (lift, a) => {
    const s = Math.max(0, Math.min(1, lift));
    const C = lerpP([h, -h], [0, 0], s), k = lerp(1, a / (2 * h), s), turn = -90 * s;
    return { C, A: add(C, rot([-2 * h * k, 0], turn)), B: add(C, rot([0, 2 * h * k], turn)) };
  };
  F.ISO = { a: 3, box: [-0.8, -0.8, 3.8, 3.8], one: [-0.3, -0.3, 1.3, 1.25], dragBox: [-0.8, -0.8, 5.8, 5.8], track: [[1, 0], [5, 0]], snapT: 0.125 };
  // the square the triangle came from: C, B, E (a, a), A
  F.isoSquare = (a) => [[0, 0], [a, 0], [a, a], [0, a]];

  // ---------------------------------------------------------------- the 30°-60° right triangle and its flip
  // right angle at C (0, 0); the shorter leg a = BC along the ground to B (a, 0); A (0, a√3) straight up; ∡A = 30°, ∡B = 60°.
  // The flip: D (−a, 0) on BC extended past C, with CD = BC; △ABD is equilateral with side 2a.
  F.t3060 = (a) => ({ A: [0, a * Math.sqrt(3)], B: [a, 0], C: [0, 0], D: [-a, 0] });
  F.T3 = { a: 2, box: [-2.8, -0.8, 2.8, 4.2], dragBox: [-0.8, -0.8, 3.8, 5.6], track: [[1, 0], [3, 0]], snapT: 0.125 };
  // the copy folding across AC: x shrinks through 0 to −x (fold 0 → 1), so it lands on △ADC
  F.fold = (a, t) => { const P = F.t3060(a), k = Math.cos(Math.PI * t); return { A: P.A, B: [P.B[0] * k, 0], C: P.C }; };

  // ---------------------------------------------------------------- your turn: shorter leg 4 (1 unit = 5/3, scale 0.6)
  F.YT = { s: 0.6, A: [0, 4 * 0.6 * Math.sqrt(3)], B: [2.4, 0], C: [0, 0], box: [-0.8, -0.8, 3.4, 4.8] };

  // ---------------------------------------------------------------- the teaser: two trains on one track
  // a gray track along y = −1.6; the left train (engine and two boxcars) and the right train (two boxcars and an end car
  // whose top slopes down toward the left train). On a phone each train keeps two cars (narrowBox). Each car is 2.4 × 1.2; the trains start 3.2 farther apart than they stop.
  const TRAIN = { y: -1.6, track: [[-9.6, -1.6], [9.6, -1.6]], box: [-9.8, -2.6, 9.8, 2.2], narrowBox: [-6.3, -2.6, 6.9, 2.2], gap: 1.6 };
  const car = (x0) => [[x0, -1.35], [x0 + 2.4, -1.35], [x0 + 2.4, -0.15], [x0, -0.15]];
  TRAIN.left = [
    car(-8.4), car(-5.9),
    [[-3.4, -1.35], [-1.6, -1.35], [-1.6, -0.55], [-2.2, -0.55], [-2.2, 0.25], [-3.4, 0.25]],   // the engine, cab at the back
  ];
  TRAIN.right = [
    [[1.6, -1.35], [4.0, -1.35], [4.0, -0.15]],                                                 // the end car: a ramp up to the roofs
    car(4.1), car(6.6),
  ];
  TRAIN.wheels = (cars) => cars.flatMap((c) => { const xs = c.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs); return [[x0 + 0.5, -1.45], [x1 - 0.5, -1.45]]; });
  F.TRAIN = TRAIN;

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
