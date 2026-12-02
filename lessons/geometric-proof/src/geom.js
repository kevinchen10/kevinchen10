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
    heronPoint, mulberry32,
    LAWN: { A: [0, 0], C: [40, 0], B: [40, 30], D: [70, 0] },
    HERON: { bankY: 0, house: [120, 20], barn: [210, 40], bankX0: 110, bankX1: 230 },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
  else root.G = G;
})(typeof window !== 'undefined' ? window : globalThis);
