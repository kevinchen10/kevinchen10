// The numbers of "Proving Corresponding Parts Equal": the canyon (seen from the side, then from above as a map), the
// riders' path A to B to C to E and the sight line E-B-D, the congruence KOA ≅ AEK, three triangles congruent to one
// another, the triangle split by CA, the lake, and the looking glass of the teaser.
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.FIG).
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const add = (p, q) => [clean(p[0] + q[0]), clean(p[1] + q[1])];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  const rot = (p, c, deg) => {
    const s = Math.sin(deg * RAD), k = Math.cos(deg * RAD), x = p[0] - c[0], y = p[1] - c[1];
    return [clean(c[0] + x * k - y * s), clean(c[1] + x * s + y * k)];
  };
  F.dist = dist; F.angleAt = angleAt; F.lerp = lerp; F.rot = rot;
  F.collinear = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) < 1e-9;

  // ---------------------------------------------------------------- the hook: the canyon from the side (as the last lesson's teaser drew it)
  F.SIDE = {
    near: [[-7, -0.6], [-5.2, -0.4], [-4.4, -0.9], [-3.1, -0.7], [-2.2, -1.3], [-1.6, -1.0]],
    nearDrop: [[-1.6, -1.0], [-1.9, -2.2], [-1.3, -3.0], [-1.7, -4.2]],
    far: [[1.4, 0.6], [2.4, 0.9], [3.3, 0.5], [4.6, 0.8], [5.8, 0.6], [7, 0.9]],
    farDrop: [[1.4, 0.6], [1.8, -0.6], [1.2, -1.8], [1.6, -3.0], [1.2, -4.2]],
    // rock layers in the walls (short gray strokes)
    strata: [
      [[-1.75, -1.7], [-3.0, -1.9], [-4.2, -1.75]], [[-1.5, -2.7], [-2.8, -2.9], [-3.6, -2.8]],
      [[1.55, -0.2], [2.9, -0.05], [4.2, -0.2]], [[1.5, -1.4], [2.6, -1.25], [3.7, -1.4], [4.9, -1.3]], [[1.4, -2.6], [2.5, -2.45], [3.4, -2.6]],
    ],
    riders: [[-5.2, -0.4], [-3.3, -0.73]],
    s: 0.6,
    screen: { x: 4.6, y: 0.8, w: 2.4, h: 1.4, post: 0.9 },
    narrow: {
      halfW: 4.4,
      near: [[-4.4, -0.55], [-3.6, -0.45], [-2.9, -0.65], [-2.2, -0.7], [-1.6, -1.0]],
      far: [[1.4, 0.6], [2.2, 0.85], [3.0, 0.55], [3.8, 0.75], [4.4, 0.6]],
      strata: [
        [[-1.75, -1.7], [-2.9, -1.9], [-3.8, -1.75]], [[-1.5, -2.7], [-2.6, -2.9], [-3.4, -2.8]],
        [[1.55, -0.2], [2.7, -0.05], [3.8, -0.2]], [[1.5, -1.4], [2.6, -1.25], [3.7, -1.4]], [[1.4, -2.6], [2.5, -2.45], [3.4, -2.6]],
      ],
      riders: [[-3.7, -0.5], [-2.35, -0.7]],
      s: 0.5,
      screen: { x: 3.0, y: 0.6, w: 1.8, h: 1.1, post: 0.8 },
    },
  };

  // ---------------------------------------------------------------- the map: the near edge ℓ is y = 0, the canyon above it
  // A where they stand, D the drive-in straight across, B and C along the edge (CB = BA), E straight away from the edge at C,
  // where B lies between E and D.
  F.MAP = {
    A: [0, 0], B: [-3, 0], C: [-6, 0], D: [0, 4.5], E: [-6, -4.5],
    ell: [[-7.6, 0], [2.0, 0]],
    farY: 3.8,
    stride: 0.5,               // one stride, in map units
    region: [-8, -5.5, 2.5, 5.5],
  };
  // the far rim, a little jagged
  F.FAR_RIM = [[-7.6, 3.72], [-6.4, 3.86], [-5.3, 3.7], [-4.1, 3.9], [-2.9, 3.74], [-1.7, 3.88], [-0.6, 3.72], [0.6, 3.86], [1.4, 3.75], [2.0, 3.84]];
  // a river winding along the bottom of the canyon
  F.RIVER = [[-7.6, 1.7], [-6.2, 2.05], [-4.8, 1.8], [-3.4, 2.15], [-2.0, 1.85], [-0.6, 2.1], [0.8, 1.8], [2.0, 2.0]];
  // the centers of the stride marks from p to q (every stride, starting half a stride out)
  F.strides = (p, q, step = F.MAP.stride) => {
    const L = dist(p, q), n = Math.round(L / step), out = [];
    for (let k = 0; k < n; k++) out.push(lerp(p, q, (k + 0.5) / n));
    return out;
  };
  // the sight line from a rider at R through B: where it leaves the map on the far side (y = D's y, or x = 2.5)
  F.sightEnd = (R, B = F.MAP.B, yMax = F.MAP.D[1], xMax = F.MAP.region[2]) => {
    const d = sub(B, R);
    let t = Infinity;
    if (d[1] > 1e-9) t = Math.min(t, (yMax - R[1]) / d[1]);
    if (d[0] > 1e-9) t = Math.min(t, (xMax - R[0]) / d[0]);
    if (!isFinite(t)) t = 1;
    return [R[0] + d[0] * t, R[1] + d[1] * t];
  };

  // ---------------------------------------------------------------- reading parts off a congruence: △KOA ≅ △AEK, sharing KA
  F.KOA = { K: [-2, 0], A: [2, 0], O: [-1, 2.5], E: [1, -2.5] };
  // every pair of equal parts that KOA ≅ AEK gives, read by letter position
  F.pairsOf = (a, b) => {
    const m = {};
    for (let i = 0; i < a.length; i++) m[a[i]] = b[i];
    const sides = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => [a[i] + a[j], m[a[i]] + m[a[j]]]);
    const angles = [0, 1, 2].map((i) => [a[i], m[a[i]]]);
    return { map: m, sides, angles };
  };

  // ---------------------------------------------------------------- three triangles: ABC ≅ GHI and DEF ≅ GHI
  F.GHI = { G: [-1.5, -1], H: [1.5, -1], I: [-0.5, 1.5] };
  const centroid = (o) => { const v = Object.values(o); return [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length]; };
  // ABC: GHI turned 30° and moved left; DEF: GHI turned over (mirrored left to right) and moved right.
  // A narrow stage stacks them: ABC above (to the left, so A's label clears I's), GHI in the middle, DEF below (a little to
  // the left, so F's label clears H's).
  F.THREE = (narrow) => {
    const c = centroid(F.GHI), names = ['G', 'H', 'I'];
    const dx = narrow ? 0 : 5.8, dy = narrow ? 5.3 : 0, ax = narrow ? 1.4 : 0, bx = narrow ? -0.6 : 0;
    const ghi = {}, abc = {}, def = {};
    const L = ['A', 'B', 'C'], R = ['D', 'E', 'F'];
    names.forEach((n, i) => {
      const p = F.GHI[n];
      ghi[n] = [clean(p[0] - c[0]), clean(p[1] - c[1])];
      const t = rot(p, c, 30);
      abc[L[i]] = [clean(t[0] - c[0] - dx - ax), clean(t[1] - c[1] + dy)];
      def[R[i]] = [clean(-(p[0] - c[0]) + dx + bx), clean(p[1] - c[1] - dy)];
    });
    return { ghi, abc, def };
  };

  // ---------------------------------------------------------------- the triangle split by CA: CH = CD, CA bisects ∠HCD
  F.KITE = { C: [0, 3], H: [-2.5, -1], D: [2.5, -1], A: [0, -1] };

  // ---------------------------------------------------------------- the lake: the friends walk from L and K to meet at P
  F.LAKE = { L: [-3, 1], K: [3, 1], P: [0, -2] };
  F.LAKE.L2 = [2 * F.LAKE.P[0] - F.LAKE.L[0], 2 * F.LAKE.P[1] - F.LAKE.L[1]]; // walking on past P as far again
  F.LAKE.K2 = [2 * F.LAKE.P[0] - F.LAKE.K[0], 2 * F.LAKE.P[1] - F.LAKE.K[1]];
  F.LAKE.walk = dist(F.LAKE.L, F.LAKE.P) + dist(F.LAKE.P, F.LAKE.K); // about 8.5
  F.LAKE.lk = dist(F.LAKE.L, F.LAKE.K);                                // 6
  // the shore: a closed, uneven curve with L and K at its two ends
  F.SHORE = [
    [-3, 1], [-2.6, 1.7], [-1.9, 2.2], [-1.0, 2.55], [0.1, 2.8], [1.1, 2.6], [1.9, 2.35], [2.6, 1.8], [3, 1],
    [2.55, 0.55], [1.8, 0.3], [0.9, 0.45], [0.0, 0.2], [-0.9, 0.4], [-1.8, 0.25], [-2.55, 0.5],
  ];
  // a closed curve through the points, smoothed (Catmull-Rom), `k` points per stretch
  F.smooth = (pts, k = 8) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    return out;
  };

  // ---------------------------------------------------------------- the teaser: a looking glass and a triangle in front of it
  F.MIRROR = { x: 0, y0: -2.2, y1: 2.6, w: 0.35 };
  F.TEASE_TRI = { P: [-3.6, -1.2], Q: [-1.2, -0.8], R: [-2.6, 1.6] };
  F.mirrorX = (p, x = F.MIRROR.x) => [clean(2 * x - p[0]), p[1]];

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
