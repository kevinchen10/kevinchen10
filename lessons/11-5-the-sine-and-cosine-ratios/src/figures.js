// World constants and pure geometry for "The Sine and Cosine Ratios": the kite on 500 ft of string at 35° (its string let out
// and reeled in along the 35° line), the side-roles triangle (the kite's triangle with its letters), the new triangle GAM, the
// string turned about A, the two special triangles, the totem pole, the crow and its tree, and the ants of the teaser.
// Everything here also loads in Node: require('./figures.js').
// Colors (one per quantity, for the whole lesson): the leg opposite the angle at A, BC, gold (the kite's height, the totem pole,
// the crow's 25 ft); the leg adjacent to it, AC, lavender (the kite's ground distance, the 100 ft to the pole, the crow's ground
// run); the hypotenuse AB violet (the string, the line of sight, the crow's flight); the angle at A teal; the angle at B pink
// when it is the focus. Letters, right-angle marks and the words opposite, adjacent and hypotenuse white; the flier, the kite,
// the ground, the pole's carvings, the tree, the crow and the ants gray. Yellow is only the learner's guess and blue only the
// truth; green and red only mean right and wrong.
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
  const sin = (deg) => Math.sin(deg * RAD), cos = (deg) => Math.cos(deg * RAD), tan = (deg) => Math.tan(deg * RAD);
  Object.assign(F, { add, sub, mul, len, lerp, lerpP, sin, cos, tan });
  F.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  // the interior angle at V of the triangle V, P, Q, in degrees
  F.angle = (V, P, Q) => {
    const u = sub(P, V), w = sub(Q, V);
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) / RAD;
  };
  // a table value: the ratio rounded to three places (the same rounding as CH11.ratio)
  F.r3 = (v) => Math.round(v * 1000) / 1000;

  // ---------------------------------------------------------------- the lesson's numbers
  // the kite: 500 ft of string at 35°: height 500 · 0.574 = 287 ft, ground 500 · 0.819 ≈ 410 ft;
  // the totem pole: 100 ft away, 39°: 100 · 0.810 = 81 ft; the crow: 25 ft up, 20°: flight 25 ÷ 0.342 ≈ 73 ft
  // (multiplying gives 25 · 0.342 ≈ 9 ft; the tangent gives the ground run 25 ÷ 0.364 ≈ 69 ft);
  // the table backward: sin A = 0.755 at 49°, cos A = 0.927 at 22° (0.927 is also sin 68°)
  F.N = {
    kite: { string: 500, deg: 35, h: 500 * 0.574, d: 500 * 0.819 },
    totem: { run: 100, deg: 39, h: 100 * 0.810 },
    crow: { h: 25, deg: 20, flight: 25 / 0.342, times: 25 * 0.342, run: 25 / 0.364 },
    back: { sin: 0.755, sinDeg: 49, cos: 0.927, cosDeg: 22 },
  };

  // ---------------------------------------------------------------- the kite (1 unit = 50 ft)
  // A (0, 0), where the string leaves the flier's reel on the ground; the string runs at 35° to the kite B; C is straight
  // under the kite. At 500 ft: AB = 10, BC = 5.74 (287 ft), AC = 8.19 (410 ft). The flier stands just left of A.
  const KITE = { ft: 50, deg: 35, L: 10, A: [0, 0] };
  KITE.at = (L) => { const B = [L * cos(35), L * sin(35)]; return { A: [0, 0], B, C: [B[0], 0] }; };
  KITE.B = KITE.at(10).B;
  KITE.C = KITE.at(10).C;
  KITE.flier = [-0.75, 0];
  KITE.flierH = 1.15;
  KITE.box = [-1.6, -0.9, 9.6, 7];
  // the string let out and reeled in: B rides the 35° line from 2 units (100 ft) to 12 units (600 ft), in steps of 50 ft
  KITE.track = [KITE.at(2).B, KITE.at(12).B];
  KITE.snapT = 0.1;
  KITE.dragStart = 0.8;                                // t = 0.8 is 10 units, 500 ft
  KITE.dragBox = [-1.6, -0.9, 10.6, 7.8];
  KITE.Lof = (t) => 2 + 10 * t;                        // string length in units for the track's t
  F.KITE = KITE;
  // the kite's diamond, its tail, and the reel at A
  F.kiteShape = (at, s = 1) => { const [x, y] = at; return [[x, y + 0.5 * s], [x + 0.34 * s, y + 0.05 * s], [x, y - 0.62 * s], [x - 0.34 * s, y + 0.05 * s]]; };
  F.kiteTail = (at, s = 1) => [[0, -0.62], [0.22, -0.86], [0.14, -1.1], [0.36, -1.36]].map((d) => add(at, mul(d, s)));

  // ---------------------------------------------------------------- the side-roles triangle: the kite's own triangle at 500 ft
  F.ROLE = { A: KITE.A, B: KITE.B, C: KITE.C, box: [-0.8, -0.9, 9.0, 6.4] };

  // ---------------------------------------------------------------- △GAM: a new right triangle, the right angle at G
  F.GAM = { A: [-3, -1.5], G: [2, -1.5], M: [2, 1.8], box: [-3.8, -2.3, 3, 2.6] };

  // ---------------------------------------------------------------- the string turned about A: AB = 6 ("500 ft"), ∡A from 5° to 85°
  F.TURN = { A: [-4, -2], r: 6, from: 5, to: 85, start: 35, box: [-4.6, -2.8, 2.6, 4.6] };
  F.turnAt = (deg) => { const A = F.TURN.A, B = [A[0] + 6 * cos(deg), A[1] + 6 * sin(deg)]; return { A, B, C: [B[0], A[1]] }; };

  // ---------------------------------------------------------------- the two special triangles
  // the isosceles right triangle: legs 1 and 1, hypotenuse √2; the 30°-60° one: BC = 1, AC = √3, AB = 2 (drawn 2 units per 1)
  F.S45 = { A: [-1, -1], C: [1, -1], B: [1, 1], box: [-1.8, -1.7, 2.1, 1.7] };
  F.S30 = { A: [-1.732, -1], C: [1.732, -1], B: [1.732, 1], box: [-2.6, -1.7, 2.7, 1.7] };

  // ---------------------------------------------------------------- the totem pole (1 unit = 10 ft)
  // A (0, 0) the viewer's point on the ground, C (10, 0) the pole's base, B (10, 8.10) its top: 100 ft away, 39°
  const TOTEM = { A: [0, 0], C: [10, 0], B: [10, 10 * tan(39)], w: 0.9, box: [-1, -1, 11.5, 9] };
  // the pole's outline (just right of BC) and its carvings: a face every 2 units (two eyes and a mouth) and gray bands
  TOTEM.outline = [[10, 0], [10 + TOTEM.w, 0], [10 + TOTEM.w, TOTEM.B[1]], [10, TOTEM.B[1]]];
  TOTEM.faces = [1.2, 3.2, 5.2, 7.0].map((y) => ({
    eyes: [[10.28, y + 0.42], [10.62, y + 0.42]],
    mouth: [[10.25, y], [10.45, y - 0.12], [10.65, y]],
    band: [[10, y - 0.48], [10 + TOTEM.w, y - 0.48]],
  }));
  TOTEM.wings = [[10, 7.6], [9.4, 7.9], [10, 8.0], [10 + TOTEM.w, 8.0], [11.5, 7.9], [10 + TOTEM.w, 7.6]];
  F.TOTEM = TOTEM;

  // ---------------------------------------------------------------- the crow (1 unit = 5 ft)
  // C (0, 0) the foot of the tree, B (0, 5) the branch, 25 ft up; A (13.74, 0) where the crow lands: ∡A = 20°
  const CROW = { C: [0, 0], B: [0, 5], A: [5 / tan(20), 0], ft: 5, box: [-1.6, -1, 14.5, 6.2] };
  CROW.trunk = [[[-0.25, 0], [-0.25, 6.2]], [[0.25, 0], [0.25, 5.4]]];
  CROW.branch = [[0.25, 5.4], [1.6, 5.9]];
  CROW.twig = [[-0.25, 5.0], [-1.3, 5.6]];
  CROW.tight = [-1.4, -0.3, 14.2, 6.3];                // a tighter frame for a phone: the twig, the trunk's top, the landed crow
  CROW.nine = 9 / 5;                                   // a 9-ft bar beside the 25-ft leg, in world units
  F.CROW = CROW;
  // a small gray bird at p, facing left (dir -1) or right
  F.bird = (p, s = 1, dir = -1) => {
    const [x, y] = p, k = (dx, dy) => [x + dir * dx * s, y + dy * s];
    return {
      body: [k(-0.32, 0.12), k(-0.1, 0.22), k(0.25, 0.12), k(0.42, 0.18), k(0.25, 0.0), k(-0.1, -0.02), k(-0.32, 0.12)],
      wing: [k(-0.05, 0.16), k(0.1, 0.4), k(0.2, 0.14)],
      beak: [k(-0.32, 0.12), k(-0.45, 0.08), k(-0.3, 0.06)],
    };
  };

  // ---------------------------------------------------------------- the teaser: ants marching into a circle
  // a straight trail from the left that runs into a circle about (2, 0) of radius 2, counterclockwise from its bottom point
  const ANTS = { n: 22, gap: 0.55, line: [[-9, -2], [2, -2]], c: [2, 0], r: 2, box: [-4.5, -3, 5, 2.8] };
  ANTS.lineLen = ANTS.line[1][0] - ANTS.line[0][0];
  // the point at arc length s along the trail (the straight part, then round and round the circle) and its heading
  ANTS.at = (s) => {
    if (s <= ANTS.lineLen) return { p: [ANTS.line[0][0] + s, -2], h: 0 };
    const f = (s - ANTS.lineLen) / ANTS.r - Math.PI / 2;
    return { p: [ANTS.c[0] + ANTS.r * Math.cos(f), ANTS.c[1] + ANTS.r * Math.sin(f)], h: f + Math.PI / 2 };
  };
  F.ANTS = ANTS;

  // ---------------------------------------------------------------- stick figures (gray): feet at `foot`, `h` tall
  F.stick = (foot, h) => {
    const [x, y] = foot, r = 0.09 * h, neck = y + h - 2 * r, hip = y + 0.48 * h, sh = y + 0.8 * h;
    const head = [];
    for (let i = 0; i <= 24; i++) { const f = (i / 24) * 2 * Math.PI; head.push([x + r * Math.cos(f), y + h - r + r * Math.sin(f)]); }
    return {
      head,
      body: [[x, neck], [x, hip]],
      arms: [[x - 0.18 * h, y + 0.66 * h], [x, sh], [x + 0.3 * h, y + 0.5 * h]],
      legs: [[x - 0.14 * h, y], [x, hip], [x + 0.14 * h, y]],
    };
  };
  F.circle = (c, r, n = 40) => { const pts = []; for (let i = 0; i < n; i++) { const f = (i / n) * 2 * Math.PI; pts.push([c[0] + r * Math.cos(f), c[1] + r * Math.sin(f)]); } return pts; };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
