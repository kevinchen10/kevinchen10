// The numbers and shapes of "Perimeters and Areas of Similar Polygons" (window.PA; also require()-able in Node for the tests).
// World units, y up. Every coordinate the lesson draws lives here, with the small geometry it needs: polygon areas and
// perimeters, the ball diamonds (1 unit = 15 ft), the tiling of a triangle grown k times by k² copies, the proof triangles and
// their altitudes, the trapezoids (perimeter 46, area 108, then 2.5 times as long), the rectangles HURD and LING, and the shapes
// on the sides of the 3-4-5 right triangle (equilateral triangle, square, regular pentagon, morphing into one another).
(function (root) {
  const PA = {};
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  PA.sub = sub; PA.add = add; PA.mul = mul; PA.lerp = lerp; PA.dist = dist;

  // the shoelace area (always positive) and the perimeter of a closed polygon
  PA.area = (pts) => {
    let s = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }
    return Math.abs(s) / 2;
  };
  PA.perim = (pts) => pts.reduce((s, p, i) => s + dist(p, pts[(i + 1) % pts.length]), 0);
  PA.centroid = (pts) => mul(pts.reduce((s, p) => add(s, p), [0, 0]), 1 / pts.length);
  PA.box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  PA.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  PA.shift = (pts, d) => pts.map((p) => add(p, d));
  // the point at fraction t of the way round a closed polygon, starting at its first corner
  PA.around = (pts, t) => {
    const n = pts.length, L = PA.perim(pts);
    let s = ((t % 1) + 1) % 1 * L;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], d = dist(p, q);
      if (s <= d || i === n - 1) return lerp(p, q, Math.min(1, s / d));
      s -= d;
    }
    return pts[0].slice();
  };
  // the foot of the perpendicular from p to line ab
  PA.foot = (p, a, b) => {
    const ab = sub(b, a), t = ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1]);
    return add(a, mul(ab, t));
  };

  // ---------------------------------------------------------------- the ball diamonds: squares turned 45°, 1 unit = 15 ft
  PA.FT = 15;
  PA.BALL = { side: 90, run: 360, area: 8100 };
  PA.SOFT = { side: 60, run: 240, area: 3600 };
  // the corners, home plate first, then first, second and third base (counterclockwise, as a runner goes)
  PA.diamond = (c, s) => { const h = s / Math.SQRT2; return [[c[0], c[1] - h], [c[0] + h, c[1]], [c[0], c[1] + h], [c[0] - h, c[1]]]; };
  PA.DIAMONDS = {
    wide: { ball: [-4.5, 0], soft: [4.5, 0], box: [-9.3, -4.8, 7.9, 4.8] },
    narrow: { ball: [0, 3.2], soft: [0, -5.0], box: [-4.8, -8.2, 4.8, 7.8] },
  };

  // ---------------------------------------------------------------- the simplest case: a square and one with sides twice as long
  PA.SQ = {
    small: [[0, 0], [1.5, 0], [1.5, 1.5], [0, 1.5]],
    big: [[3, 0], [6, 0], [6, 3], [3, 3]],
    slots: [[3, 0], [4.5, 0], [3, 1.5], [4.5, 1.5]],          // where the four copies' lower-left corners land
    box: [-0.5, -0.5, 6.5, 3.5],
  };

  // ---------------------------------------------------------------- the explore: △DEF grown k times from D into △ABC (A = D)
  PA.EXP = {
    D: [0, 0], E: [2, 0], F0: [0.6, 1.2], Fbounds: [-0.4, 0.6, 2.4, 1.6],
    kMin: 1, kMax: 3, k0: 1.5, kStep: 0.25,
    track: [[2, 0], [6, 0]],                                     // B rides here: k = B's x / 2
    box: [-1.6, -0.7, 6.6, 5.2],
  };
  PA.kOf = (B) => B[0] / 2;
  PA.grown = (F, k) => ({ A: [0, 0], B: [2 * k, 0], C: mul(F, k) });
  // k² copies of the triangle (0, e, f) that tile it grown k times from 0 (k a whole number): k(k + 1)/2 upright, k(k − 1)/2 turned
  PA.tiles = (e, f, k) => {
    const up = [], down = [];
    for (let i = 0; i < k; i++) for (let j = 0; i + j < k; j++) {
      const o = add(mul(e, i), mul(f, j));
      up.push([o, add(o, e), add(o, f)]);
      if (i + j < k - 1) down.push([add(o, e), add(o, add(e, f)), add(o, f)]);
    }
    return { up, down };
  };

  // ---------------------------------------------------------------- the proof triangles: △ABC ∼ △DEF with r = 1.6
  PA.R = 1.6;
  PA.PROOF = {
    D: [-6.34, 1.687], E: [-7.5, -1.5], F: [-4.5, -1.5],
    A: [-0.544, 3.599], B: [-2.4, -1.5], C: [2.4, -1.5],
    box: [-8, -2.2, 3, 4.2],
    narrowShift: [5.1, 6.9], narrowBox: [-3, -2.2, 3, 9.2],
  };
  PA.PROOF.G = PA.foot(PA.PROOF.C, PA.PROOF.A, PA.PROOF.B);
  PA.PROOF.H = PA.foot(PA.PROOF.F, PA.PROOF.D, PA.PROOF.E);

  // ---------------------------------------------------------------- the confession's pentagons (the similar-polygons lesson's shape)
  PA.PENT = [[0, 0], [3.0, 0.9], [2.9, 2.3], [1.6, 3.0], [0.5, 2.2]];

  // ---------------------------------------------------------------- the trapezoids: isosceles, height 9, legs 11, perimeter 46, area 108
  PA.trapezoid = (h, leg, perimeter) => {
    const off = Math.sqrt(leg * leg - h * h), sum = perimeter - 2 * leg;
    return { long: sum / 2 + off, short: sum / 2 - off, h, leg, off };
  };
  PA.TRAP = { perim: 46, area: 108, k: 2.5, unit: 5 };
  {
    const t = PA.trapezoid(9, 11, 46), u = PA.TRAP.unit;
    const shape = (o, s) => [[o[0], o[1]], [o[0] + s * t.long / u, o[1]], [o[0] + s * (t.off + t.short) / u, o[1] + s * t.h / u], [o[0] + s * t.off / u, o[1] + s * t.h / u]];
    PA.TRAP.dims = t;
    PA.TRAP.small = shape([-7, -2], 1);
    PA.TRAP.big = shape([-1.5, -2], PA.TRAP.k);
    PA.TRAP.box = [-7.5, -2.6, 8.2, 3.1];
    PA.TRAP.narrowShift = [7.2, 5.6];                             // on a phone the small one sits above the big one's left half, its labels at its right
    PA.TRAP.narrowBox = [-2, -2.6, 8.2, 6.0];
    // the stretch: across about the big one's lower left corner, then up
    PA.TRAP.across = (pts, s) => pts.map((p) => [PA.TRAP.big[0][0] + (p[0] - pts[0][0]) * s, PA.TRAP.big[0][1] + (p[1] - pts[0][1])]);
  }

  // ---------------------------------------------------------------- the rectangles: LING 2 by 1, HURD √2 by √2/2 (half LING's area)
  {
    const w = Math.SQRT2, h = Math.SQRT2 / 2;
    PA.HURD = { H: [-4, -1 + h], U: [-4 + w, -1 + h], R: [-4 + w, -1], D: [-4, -1] };
    PA.LING = { L: [0, 0], I: [2, 0], N: [2, -1], G: [0, -1] };
    PA.RECT_BOX = [-4.5, -1.5, 2.5, 0.5];
    // on a phone the two stack: HURD moves up and to the right, above LING's left half
    PA.RECT_NARROW = { HURD: Object.fromEntries(Object.entries(PA.HURD).map(([k, p]) => [k, add(p, [2.3, 1.6])])), box: [-2, -1.6, 2.6, 1.4] };
  }

  // ---------------------------------------------------------------- the 3-4-5 right triangle and the similar shapes on its sides
  PA.TRI = { P: [0, 0], Q: [4, 0], R: [0, 3] };
  PA.SIDES = [['P', 'Q', 4], ['R', 'P', 3], ['Q', 'R', 5]];          // each directed so its shape lies on its right, outside
  // a regular n-gon on the unit base (0, 0)–(1, 0), lying below it: its corners after the base, from (1, 0) round to (0, 0)
  PA.ngon = (n) => {
    const out = [];
    let p = [1, 0], d = [1, 0];
    for (let i = 0; i < n - 1; i++) {
      const a = -2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a);
      d = [d[0] * c - d[1] * s, d[0] * s + d[1] * c];
      p = add(p, d);
      out.push(i === n - 2 ? [0, 0] : p);
    }
    return [[1, 0], ...out];
  };
  // the same path resampled at m + 1 points evenly spaced along it (the base stays fixed, so a morph never leaves it)
  PA.resample = (path, m = 60) => {
    const L = path.slice(1).reduce((s, p, i) => s + dist(path[i], p), 0), out = [];
    let i = 0, acc = 0;
    for (let k = 0; k <= m; k++) {
      const s = L * k / m;
      while (i < path.length - 2 && acc + dist(path[i], path[i + 1]) < s) { acc += dist(path[i], path[i + 1]); i++; }
      const d = dist(path[i], path[i + 1]);
      out.push(lerp(path[i], path[i + 1], d ? Math.min(1, (s - acc) / d) : 0));
    }
    return out;
  };
  PA.TEMPLATES = { tri: PA.resample(PA.ngon(3)), sq: PA.resample(PA.ngon(4)), pent: PA.resample(PA.ngon(5)) };
  // the template at stage s: 0 triangle, 1 square, 2 pentagon, in between a blend; a closed outline starting at (0, 0)
  PA.template = (s) => {
    const T = PA.TEMPLATES, a = s <= 1 ? T.tri : T.sq, b = s <= 1 ? T.sq : T.pent, t = s <= 1 ? s : s - 1;
    return [[0, 0], ...a.map((p, i) => lerp(p, b[i], Math.max(0, Math.min(1, t))))];
  };
  // a template laid on the side from p to q (a similarity: scale |pq|, turned to pq), below the base = right of p→q
  PA.onSide = (tpl, p, q) => {
    const u = sub(q, p);
    return tpl.map(([x, y]) => [p[0] + x * u[0] - y * u[1], p[1] + x * u[1] + y * u[0]]);
  };
  PA.shapes = (s) => PA.SIDES.map(([a, b]) => PA.onSide(PA.template(s), PA.TRI[a], PA.TRI[b]));
  PA.TRI_BOX = [-3.6, -4.4, 6.2, 6.2];
  PA.triBox = (s) => PA.union(PA.box([PA.TRI.P, PA.TRI.Q, PA.TRI.R]), ...PA.shapes(s).map((p) => PA.box(p)));

  // ---------------------------------------------------------------- the teaser: a right triangle and the altitude to its hypotenuse
  PA.TEASE = { A: [0, 3], B: [4, 0], C: [0, 0] };
  PA.TEASE.D = PA.foot(PA.TEASE.C, PA.TEASE.A, PA.TEASE.B);

  if (typeof module !== 'undefined' && module.exports) module.exports = PA;
  else root.PA = PA;
})(typeof window !== 'undefined' ? window : globalThis);
