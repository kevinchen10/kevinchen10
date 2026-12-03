// The numbers of "Polygons": the 33-gon, the hexagon, the four points and the pure maths on them.
// Also loads in Node (module.exports) so the tests can check the shapes without a browser.
(function (root) {
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const G_ = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('../../shared/src/geom.js') : root.G;

  // 33 vertices, counterclockwise from the bottom of the neck: a round head on the right with a small notch in its right side,
  // two long lobes pointing left with a narrow slit between them (a duck's bill, or a rabbit's ears), a short neck below.
  const RABBIT_DUCK = [
    [1.4, -5.0], [3.8, -5.0], [3.9, -3.8], [5.5, -3.3], [6.9, -2.4], [7.8, -1.1], [6.9, 0.0], [8.2, 0.9],
    [8.1, 2.5], [7.2, 3.9], [5.6, 4.9], [3.6, 5.3], [1.4, 5.0], [-1.0, 4.5], [-3.6, 4.2], [-6.2, 3.8],
    [-8.3, 3.1], [-9.0, 2.3], [-8.4, 1.6], [-6.0, 1.9], [-3.6, 1.8], [-1.2, 1.3], [-3.6, 0.9], [-6.0, 0.8],
    [-8.3, 0.4], [-9.0, -0.4], [-8.4, -1.2], [-6.0, -1.2], [-3.6, -1.7], [-1.6, -2.4], [-0.2, -3.2], [1.0, -3.7],
    [1.3, -4.4],
  ];
  const EYE = [3.6, 1.9];

  // the hexagon ABCDEF (convex, perimeter about 23.96)
  const HEX = { A: [-3, -2.6], B: [1.5, -3.2], C: [4.2, -0.2], D: [3.0, 3.0], E: [-1.2, 3.4], F: [-4.4, 0.6] };
  // four points, K inside the triangle of the others
  const FOUR = { M: [-4, -2.5], O: [4, -2.5], N: [0, 4], K: [0.4, -0.3] };
  // the three quadrilaterals they make, as vertex orders
  const QUADS = ['MONK', 'MOKN', 'MKON'];

  const shift = (pts, d) => pts.map((p) => [p[0] + d[0], p[1] + d[1]]);
  // n points on a circle of radius r about c, the first at `deg` degrees (default straight up), going clockwise like a clock face
  const regular = (n, r, c = [0, 0], deg = 90) => Array.from({ length: n }, (_, k) => {
    const a = (deg - 360 * k / n) * Math.PI / 180;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
  const perimeter = (pts) => pts.reduce((s, p, k) => s + dist(p, pts[(k + 1) % pts.length]), 0);
  const sidesOf = (pts) => pts.map((p, k) => [p, pts[(k + 1) % pts.length]]);
  // true when no two non-adjacent sides meet (adjacent sides share only their common vertex)
  function isSimple(pts) {
    const n = pts.length, S = sidesOf(pts);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const adjacent = j === i + 1 || (i === 0 && j === n - 1);
      if (adjacent) {
        // neighbors must not fold back along each other
        const a = S[i], b = S[j];
        const shared = j === i + 1 ? a[1] : a[0];
        const pa = j === i + 1 ? a[0] : a[1], pb = j === i + 1 ? b[1] : b[0];
        if (Math.abs(cross(shared, pa, pb)) < 1e-9 && ((pa[0] - shared[0]) * (pb[0] - shared[0]) + (pa[1] - shared[1]) * (pb[1] - shared[1])) > 0) return false;
        continue;
      }
      if (G_.segmentsCross(S[i][0], S[i][1], S[j][0], S[j][1])) return false;
    }
    return true;
  }
  // convex: every turn goes the same way
  function isConvex(pts) {
    let sign = 0;
    for (let k = 0; k < pts.length; k++) {
      const c = cross(pts[k], pts[(k + 1) % pts.length], pts[(k + 2) % pts.length]);
      if (Math.abs(c) < 1e-9) continue;
      if (sign === 0) sign = Math.sign(c); else if (Math.sign(c) !== sign) return false;
    }
    return true;
  }
  // an n-gon has n(n-3)/2 diagonals in all, n-3 from one vertex, which cut it into n-2 triangles
  const diagonalsTotal = (n) => n * (n - 3) / 2;
  const diagonalsFrom = (n) => n - 3;
  const trianglesFrom = (n) => n - 2;
  const NAMES = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 10: 'decagon', 12: 'dodecagon' };
  // the two sides' line through p and q cuts the polygon in two parts when some vertices lie strictly on both sides of it
  function lineCuts(pts, p, q) {
    let pos = false, neg = false;
    for (const v of pts) { const c = cross(p, q, v); if (c > 1e-9) pos = true; else if (c < -1e-9) neg = true; }
    return pos && neg;
  }
  // the 4-letter orders of FOUR as vertex lists
  const quad = (name, pts = FOUR) => [...name].map((ch) => pts[ch]);

  // where two sides of a closed point list cross although neither has an endpoint there (a star's inner points)
  function crossings(pts) {
    const S = sidesOf(pts), out = [];
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      if (j === i + 1 || (i === 0 && j === S.length - 1)) continue;
      const [a, b] = S[i], [c, d] = S[j];
      const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
      const den = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(den) < 1e-12) continue;
      const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
      if (t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9) out.push([a[0] + t * r[0], a[1] + t * r[1]]);
    }
    return out;
  }
  // the star: the five ring points joined in the order 1, 3, 5, 2, 4 (indices of the ring)
  const STAR_ORDER = [0, 2, 4, 1, 3];

  const POLY = { crossings, STAR_ORDER, RABBIT_DUCK, EYE, HEX, FOUR, QUADS, shift, regular, perimeter, sidesOf, isSimple, isConvex, diagonalsTotal, diagonalsFrom, trianglesFrom, NAMES, lineCuts, quad };
  if (typeof module !== 'undefined' && module.exports) module.exports = POLY;
  else root.POLY = POLY;
})(typeof window !== 'undefined' ? window : globalThis);
