/* src/geom.js */
// Geometry helpers and the lesson's fixed world. World units are meters, y up.
(function (root) {
  const RAD = Math.PI / 180;
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const scale = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (p, q) => len(sub(p, q));
  const taxi = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

  // Angle at vertex v between rays v->p and v->q, in degrees (0..180).
  function angleAt(v, p, q) {
    const a = sub(p, v), b = sub(q, v);
    const c = Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))));
    return Math.acos(c) / RAD;
  }
  // Direction of p from v in degrees, counterclockwise from +x.
  const heading = (v, p) => Math.atan2(p[1] - v[1], p[0] - v[0]) / RAD;

  function pathLength(pts) {
    let s = 0;
    for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
    return s;
  }
  function alongPath(pts, s) {
    if (s <= 0) return pts[0].slice();
    for (let i = 1; i < pts.length; i++) {
      const d = dist(pts[i - 1], pts[i]);
      if (s <= d) return lerpPt(pts[i - 1], pts[i], d === 0 ? 0 : s / d);
      s -= d;
    }
    return pts[pts.length - 1].slice();
  }
  // Sub-polyline between arc lengths s0 and s1.
  function slicePath(pts, s0, s1) {
    const out = [alongPath(pts, s0)];
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      acc += dist(pts[i - 1], pts[i]);
      if (acc > s0 && acc < s1) out.push(pts[i].slice());
    }
    out.push(alongPath(pts, s1));
    return out;
  }
  function projectToPath(pts, p) {
    let best = { s: 0, point: pts[0].slice(), d: Infinity };
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], ab = sub(b, a), L = len(ab);
      const t = L === 0 ? 0 : Math.max(0, Math.min(1, dot(sub(p, a), ab) / (L * L)));
      const q = lerpPt(a, b, t), d = dist(p, q);
      if (d < best.d) best = { s: acc + t * L, point: q, d };
      acc += L;
    }
    return { s: best.s, point: best.point };
  }
  function rotate(p, c, deg) {
    const r = deg * RAD, cs = Math.cos(r), sn = Math.sin(r), v = sub(p, c);
    return [c[0] + v[0] * cs - v[1] * sn, c[1] + v[0] * sn + v[1] * cs];
  }
  const reflectAcrossY = (p, y0) => [p[0], 2 * y0 - p[1]];
  // Reflect a point across the line through a and b.
  function reflectAcrossLine(p, a, b) {
    const ab = sub(b, a), t = dot(sub(p, a), ab) / dot(ab, ab);
    const foot = add(a, scale(ab, t));
    return sub(scale(foot, 2), p);
  }
  function heronPoint(house, barn, bankY) {
    const r = reflectAcrossY(barn, bankY);
    const t = (house[1] - bankY) / (house[1] - r[1]);
    return [lerp(house[0], r[0], t), bankY];
  }

  // True when p, q, r lie on one line: twice the triangle's area is at most eps times the longest side.
  function collinear(p, q, r, eps = 1e-9) {
    const area2 = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return area2 <= eps * Math.max(dist(p, q), dist(q, r), dist(p, r));
  }
  // True when the closed segments p1p2 and q1q2 share a point other than a shared endpoint.
  function segmentsCross(p1, p2, q1, q2) {
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const on = (a, b, c) => Math.min(a[0], b[0]) <= c[0] && c[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= c[1] && c[1] <= Math.max(a[1], b[1]);
    const shared = [[p1, q1], [p1, q2], [p2, q1], [p2, q2]].filter(([a, b]) => same(a, b)).length;
    const d1 = cross(q1, q2, p1), d2 = cross(q1, q2, p2), d3 = cross(p1, p2, q1), d4 = cross(p1, p2, q2);
    const allCollinear = d1 === 0 && d2 === 0 && d3 === 0 && d4 === 0;
    if (allCollinear) {
      // overlap along the common line: project on the dominant axis
      const k = Math.abs(p2[0] - p1[0]) >= Math.abs(p2[1] - p1[1]) ? 0 : 1;
      const [a0, a1] = [p1[k], p2[k]].sort((x, y) => x - y), [b0, b1] = [q1[k], q2[k]].sort((x, y) => x - y);
      const lo = Math.max(a0, b0), hi = Math.min(a1, b1);
      return hi > lo || (hi === lo && shared === 0);
    }
    if (shared) return false; // distinct directions meeting only at the shared endpoint
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    return (d1 === 0 && on(q1, q2, p1)) || (d2 === 0 && on(q1, q2, p2)) || (d3 === 0 && on(p1, p2, q1)) || (d4 === 0 && on(p1, p2, q2));
  }
  // Where the line through p and q leaves box [x0, y0, x1, y1]: [a, b] ordered from the p side to the q side; null when the line misses the box.
  function clipLine(p, q, box) {
    const [x0, y0, x1, y1] = box, d = [q[0] - p[0], q[1] - p[1]];
    if (d[0] === 0 && d[1] === 0) return null;
    let t0 = -Infinity, t1 = Infinity;
    for (const [pk, dk, lo, hi] of [[p[0], d[0], x0, x1], [p[1], d[1], y0, y1]]) {
      if (dk === 0) { if (pk < lo || pk > hi) return null; continue; }
      let a = (lo - pk) / dk, b = (hi - pk) / dk;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    if (t0 > t1) return null;
    return [[p[0] + d[0] * t0, p[1] + d[1] * t0], [p[0] + d[0] * t1, p[1] + d[1] * t1]];
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const G = {
    RAD, sub, add, scale, dot, len, dist, taxi, lerp, lerpPt, angleAt, heading,
    pathLength, alongPath, slicePath, projectToPath, rotate, reflectAcrossY, reflectAcrossLine,
    heronPoint, mulberry32, collinear, segmentsCross, clipLine,
    LAWN: { A: [0, 0], C: [40, 0], B: [40, 30], D: [70, 0] },
    HERON: { bankY: 0, house: [120, 20], barn: [210, 40], bankX0: 110, bankX1: 230 },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
  else root.G = G;
})(typeof window !== 'undefined' ? window : globalThis);

