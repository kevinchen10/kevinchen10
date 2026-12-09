// The numbers and the little bits of maths behind "Rays and Angles" (pure: loads in the browser and in Node).
// Angles are degrees, headings run counterclockwise from +x, y up.
(function (root) {
  const RAD = Math.PI / 180;
  const norm = (d) => ((d % 360) + 360) % 360;
  const gap = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };
  const r3 = (v) => Math.round(v * 1000) / 1000;

  // The laser scene: Earth at the left, Moon at the right, the mirror C on the Moon's near edge, the laser A on the Earth's edge.
  const EARTH = { c: [-7, 0], r: 2 };
  const MOON = { c: [3, 0], r: 2 };
  const A = [-5, 0], C = [1, 0];
  // The beam that just misses the Moon touches its top edge at B: the tangent from A to the Moon's circle.
  const tangent = (from, circle) => {
    const dx = circle.c[0] - from[0], dy = circle.c[1] - from[1], d = Math.hypot(dx, dy);
    const toward = Math.atan2(dy, dx) / RAD, off = Math.asin(circle.r / d) / RAD, len = Math.sqrt(d * d - circle.r * circle.r);
    const deg = toward + off;
    return { deg, len, point: [from[0] + len * Math.cos(deg * RAD), from[1] + len * Math.sin(deg * RAD)] };
  };
  const TAN = tangent(A, MOON);

  // Two crossing lines at A: the four rays, by heading.
  const CROSS = { C: 200, E: 20, T: 75, R: 255 };
  const crossPoint = (id, r) => [r * Math.cos(CROSS[id] * RAD), r * Math.sin(CROSS[id] * RAD)];
  const opposite = (h1, h2) => Math.abs(gap(h1, h2) - 180) < 1e-9;
  // every pair of rays with one endpoint is an angle (opposite rays included): n rays make n(n-1)/2 angles
  const pairs = (ids) => { const out = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]); return out; };
  const countAngles = (n) => n * (n - 1) / 2;
  // an angle is two rays; each pair of rays is named by the headings of its sides
  const sidesOf = (angle) => angle.map((id) => CROSS[id]);
  // linear pair: a common side, and the other two sides are opposite rays
  const linearPair = (a1, a2) => {
    const common = a1.filter((x) => a2.includes(x));
    if (common.length !== 1) return false;
    const o1 = a1.find((x) => x !== common[0]), o2 = a2.find((x) => x !== common[0]);
    return opposite(CROSS[o1], CROSS[o2]);
  };
  // vertical angles: the sides of one are opposite rays to the sides of the other
  const vertical = (a1, a2) => {
    if (a1.some((x) => a2.includes(x))) return false;
    const [p, q] = a1;
    return (opposite(CROSS[p], CROSS[a2[0]]) && opposite(CROSS[q], CROSS[a2[1]])) || (opposite(CROSS[p], CROSS[a2[1]]) && opposite(CROSS[q], CROSS[a2[0]]));
  };

  // Where a point at x sits on line AB (A at a, B at b, read along the line): at A or at B (within tol), between them,
  // beyond B (A-B-X), or on the far side of A (X-A-B). Only the last is off ray AB.
  const place = (x, a, b, tol = 0) => {
    if (Math.abs(x - a) <= tol) return 'A';
    if (Math.abs(x - b) <= tol) return 'B';
    const t = (x - a) / (b - a);
    return t < 0 ? 'before' : t < 1 ? 'between' : 'beyond';
  };
  const onRay = (where) => where !== 'before';

  const RAYS = { EARTH, MOON, A, C, tangent, TAN, CROSS, crossPoint, opposite, pairs, countAngles, sidesOf, linearPair, vertical, place, onRay, gap, norm, r3 };
  if (typeof module !== 'undefined' && module.exports) module.exports = RAYS;
  else root.RAYS = RAYS;
})(typeof window !== 'undefined' ? window : globalThis);
