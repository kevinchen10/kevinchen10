// World constants and small drawings for "The Parallel Postulate": the puzzle (line ℓ, point P, the perpendicular PD, the parallel m
// and the tipping line n), the construction of the parallel by a copied corresponding angle, the three lines a, b, c, the
// your-turn figure, the history timeline and the teaser's Earth with two parallel rays of sunlight.
// Everything is stroke-only and new: white 2 px line art, muted gray for compass marks and idle marks.
// Colors: n pink, PD periwinkle, distances teal, line PA lavender, the angle and its copy gold.
(function (root) {
  const { PathMob, Dot } = E;
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    lav: '#c08ce8', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3',
  };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;

  // ---------------------------------------------------------------- the puzzle
  // ℓ is y = 0; P is 2 units above it; D, the foot of the perpendicular, is the origin; m is y = 2.
  F.P = [0, 2];
  F.D = [0, 0];
  F.TILT0 = 12;               // n starts tipped 12 degrees from m
  F.puzzleBox = (narrow) => (narrow ? [-3.6, -1, 3.6, 3.6] : [-6.5, -1, 6.5, 3.6]);
  // how far from D the line through P at `deg` degrees to m meets ℓ (2 / tan)
  F.reach = (deg) => 2 / Math.tan(Math.abs(deg) * RAD);
  // the readout's number: units, to one decimal, with a thousands comma
  F.units = (u) => CH6.fmt(Math.round(u * 10) / 10);
  // the far view of "tiny-tilt": n at 0.1 degrees meets ℓ about 1,146 units left of D
  F.FAR = { tilt: 0.1, span: [-1290, 170], region: [-1300, -30, 180, 30] };

  // ---------------------------------------------------------------- the construction (copying a corresponding angle)
  F.CON = (() => {
    const P = [0.8, 2.2], A = [-1.2, 0], r = 1;
    const ang = Math.atan2(P[1] - A[1], P[0] - A[0]) / RAD;               // 47.73 degrees: line PA, and angle 1
    const B1 = polar(A, r, 0), C1 = polar(A, r, ang);                       // where the arc around A crosses ℓ and line AP
    const C2 = polar(P, r, ang), B2 = polar(P, r, 0);                       // the same arc around P: on line PA beyond P, and the new point
    const chord = Math.hypot(C1[0] - B1[0], C1[1] - B1[1]);                 // 2 sin(ang / 2)
    const toB2 = Math.atan2(B2[1] - C2[1], B2[0] - C2[0]) / RAD;           // heading from C2 to B2 (-66.1)
    return { P, A, r, ang, B1, C1, C2, B2, chord, toB2, box: [-6, -1.2, 6, 4.2], narrowBox: [-3.2, -1.2, 3.9, 4.2] };
  })();

  // ---------------------------------------------------------------- a, b and c
  // c at the bottom; a and b above it. The supposed picture tips a and b about points near their left ends until they meet at X.
  F.THIRD = {
    a: 1.6, b: 0.2, c: -1.4,
    box: [-6, -2.4, 6, 2.6], narrowBox: [-3.6, -2.4, 3.6, 2.6],
    X: (narrow) => (narrow ? [0.4, 0.9] : [4.2, 0.9]),
    pivotX: (narrow) => (narrow ? -3.1 : -5.5),
  };
  // the heading of the supposed line that keeps its point at pivotX and passes through X
  F.tipTo = (y, narrow) => { const X = F.THIRD.X(narrow), x0 = F.THIRD.pivotX(narrow); return Math.atan2(X[1] - y, X[0] - x0) / RAD; };

  // ---------------------------------------------------------------- your turn: a ∥ b, c crosses a at P
  F.YT = (() => {
    const a = 1.4, b = -1.4, P = [-1.2, 1.4], h = -62;
    const Q = [P[0] + (b - a) / Math.tan(h * RAD), b];                     // (0.289, -1.4)
    return { a, b, P, h, Q, box: [-6, -2.6, 6, 2.6], narrowBox: [-3.6, -2.6, 3.6, 2.6] };
  })();

  // ---------------------------------------------------------------- the history timeline
  F.TIME = { box: [-6, -1.6, 6, 1.8], narrowBox: [-3.4, -1.6, 3.4, 1.8], x0: (n) => (n ? -3 : -5), x1: (n) => (n ? 3 : 5) };

  // ---------------------------------------------------------------- the teaser: the Earth and two parallel rays of sunlight
  F.EARTH = { O: [0, -0.6], R: 2, S: 70, A: 92, box: [-4.5, -3.3, 4.5, 4.6], narrowBox: [-3, -3.3, 3, 4.6] };
  F.circle = (c, r, o = {}) => new PathMob(Array.from({ length: 73 }, (_, i) => polar(c, r, i * 5)), Object.assign({ stroke: K.white, width: 2, z: 6, closed: true }, o));
  // a ray of light that ends at point `to`, arriving along heading `h` (it comes from far away, `len` units back)
  F.sunRay = (to, h, len) => {
    const from = polar(to, len, h + 180);
    const path = new PathMob([from, to], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    const head = W.chevron(to, [Math.cos(h * RAD), Math.sin(h * RAD)], { stroke: K.white, width: 2, z: 6 });
    return { path, head, from, to, mobs: [path, head] };
  };

  // a right-angle square at corner V between directions d1 and d2 (degrees), k world units on a side
  F.square = (V, d1, d2, k, o = {}) => {
    const u = [Math.cos(d1 * RAD), Math.sin(d1 * RAD)], v = [Math.cos(d2 * RAD), Math.sin(d2 * RAD)];
    const A = [V[0] + k * u[0], V[1] + k * u[1]], C = [V[0] + k * v[0], V[1] + k * v[1]];
    return new PathMob([A, [A[0] + k * v[0], A[1] + k * v[1]], C], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
  };

  // ---------------------------------------------------------------- the takeaway icons (hud px, inside box [x, y, w, h])
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, s = { space: 'hud', width: 1.6, z: 31 };
    const L = (a, b, o = {}) => new PathMob([a, b], Object.assign({ stroke: K.white }, s, o));
    const dot = (px, py) => new Dot([px, py], { space: 'hud', r: 2.6, z: 32 });
    const gy = y + h - 4, ty = y + 6, cx = x + w / 2;
    if (kind === 'perp') {
      return [L([x, gy], [x + w, gy]), L([x, ty], [x + w, ty]), L([cx, ty - 3], [cx, gy + 3], { stroke: K.peri }), dot(cx, ty)];
    }
    if (kind === 'one') {
      return [L([x, gy], [x + w, gy]), L([x, ty], [x + w, ty]), L([x + 4, ty + 9], [x + w - 4, ty - 5], { stroke: K.muted, dash: '3 3' }), dot(cx, ty)];
    }
    if (kind === 'copy') {
      return [L([x, gy], [x + w, gy]), L([x, ty], [x + w, ty]), L([x + 8, gy + 3], [x + w - 10, ty - 4], { stroke: K.lav })];
    }
    if (kind === 'three') {
      return [L([x, y + 3], [x + w, y + 3]), L([x, y + h / 2], [x + w, y + h / 2]), L([x, y + h - 3], [x + w, y + h - 3])];
    }
    return [];
  };

  root.FIG = F;
})(window);
