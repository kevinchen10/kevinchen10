// The island: an equilateral triangle, 12 km on a side. World units are kilometers, y up.
// Every number the lesson shows comes from here.
(function (root) {
  const H = 6 * Math.sqrt(3);
  const A = [0, 0], B = [12, 0], C = [6, H];
  const ENDS = { AB: [A, B], BC: [B, C], CA: [C, A] };
  const center = [6, H / 3];
  // The measured points: D (spotter and surfer) and E (spotter only).
  const D = [3.356, 2.845], E = [9.552, 4.36];

  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const sideEnds = (side) => ENDS[side];
  // Foot of the perpendicular from p to the (infinite) line through a side.
  function perpFoot(p, side) {
    const [u, v] = ENDS[side], d = sub(v, u), t = ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [u[0] + d[0] * t, u[1] + d[1] * t];
  }
  const distToSide = (p, side) => dist(p, perpFoot(p, side));
  const spotterTotal = (p) => dist(p, A) + dist(p, B) + dist(p, C);
  const surferTotal = (p) => distToSide(p, 'AB') + distToSide(p, 'BC') + distToSide(p, 'CA');
  function inside(p, eps = 0) {
    const [x, y] = p, s3 = Math.sqrt(3);
    return y >= -eps && s3 * x - y >= -eps * 2 && s3 * (12 - x) - y >= -eps * 2;
  }
  // Nearest point of the triangle (a point inside stays where it is).
  function clampInside(p) {
    if (inside(p)) return p.slice();
    let best = null, bd = Infinity;
    for (const side of ['AB', 'BC', 'CA']) {
      const [u, v] = ENDS[side], d = sub(v, u);
      const t = Math.max(0, Math.min(1, ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])));
      const q = [u[0] + d[0] * t, u[1] + d[1] * t], dd = dist(p, q);
      if (dd < bd) { bd = dd; best = q; }
    }
    return best;
  }
  // About n sample spots on a square grid inside the island: [{p, v}], spacing h.
  function heat(fn, n = 2000) {
    const h = Math.sqrt((36 * Math.sqrt(3)) / n), out = [];
    for (let j = 0; ; j++) {
      const y = (j + 0.5) * h;
      if (y > H) break;
      for (let i = 0; ; i++) {
        const x = (i + 0.5) * h;
        if (x > 12) break;
        const p = [x, y];
        if (inside(p)) out.push({ p, v: fn(p) });
      }
    }
    out.h = h;
    return out;
  }
  function lowest(samples) {
    let best = samples[0];
    for (const s of samples) if (s.v < best.v) best = s;
    return best;
  }
  const highest = (samples) => { let b = samples[0]; for (const s of samples) if (s.v > b.v) b = s; return b; };

  const ISLAND = { A, B, C, H, center, D, E, sideEnds, perpFoot, distToSide, spotterTotal, surferTotal, inside, clampInside, heat, lowest, highest, dist };
  if (typeof module !== 'undefined' && module.exports) module.exports = ISLAND;
  else root.ISLAND = ISLAND;
})(typeof window !== 'undefined' ? window : globalThis);
