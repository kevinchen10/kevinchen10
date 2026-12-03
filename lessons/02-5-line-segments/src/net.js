// The net of the hook: rows of straight pieces that zigzag where the picture is dark, so the subject shows in the
// changing spacing. The subject is the desert bird, drawn as a handful of fat capsules in a 10 x 9.4 box, y up.
// Every row is a list of points; the piece between two neighbours is one straight segment. rows(...) returns them top row first.
(function (root) {
  // [from, to, radius]: a body, a neck, a head, a beak, a crest, a tail, two legs with feet
  const CAPS = [
    [[3.6, 4.4], [5.9, 4.5], 1.5],
    [[6.1, 5.3], [7.4, 6.6], 0.75],
    [[7.7, 7.0], [7.7, 7.0], 0.95],
    [[8.5, 7.0], [9.8, 6.6], 0.2],
    [[7.3, 7.8], [6.7, 8.8], 0.2],
    [[2.9, 5.0], [0.3, 6.9], 0.5],
    [[4.6, 3.0], [4.2, 0.9], 0.17],
    [[5.4, 3.0], [5.9, 0.9], 0.17],
    [[3.8, 0.9], [4.7, 0.9], 0.14],
    [[5.6, 0.9], [6.5, 0.9], 0.14],
  ];
  const near = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };
  // signed distance to the bird: negative inside
  const sdf = (x, y) => Math.min(...CAPS.map(([a, b, r]) => near([x, y], a, b) - r));
  // 1 inside the bird, 0 outside, a soft edge between
  const ink = (x, y) => { const t = Math.max(0, Math.min(1, (0.22 - sdf(x, y)) / 0.44)); return t * t * (3 - 2 * t); };

  // o: rows (36), top, bottom (y of the first and last row), x0, x1 (the row's ends), tooth (0.25: x step of the zigzag), amp (0.55: zigzag height as a share of the gap)
  function rows(o = {}) {
    const n = o.rows ?? 36, top = o.top ?? 9.4, bottom = o.bottom ?? 0.1, x0 = o.x0 ?? -0.6, x1 = o.x1 ?? 10.6, tooth = o.tooth ?? 0.25;
    const gap = (top - bottom) / (n - 1), amp = (o.amp ?? 0.55) * gap;
    const out = [];
    for (let i = 0; i < n; i++) {
      const y = top - i * gap;
      const xs = [];
      for (let x = x0; x < x1 - 1e-9; x += tooth) xs.push(Math.round(x * 1e6) / 1e6);
      xs.push(x1);
      const raw = xs.map((x, k) => [x, y + (k % 2 ? 1 : -1) * amp * ink(x, y), ink(x, y)]);
      // outside the bird the row is one straight run: drop a vertex whose neighbours and itself carry no ink
      const keep = raw.filter((p, k) => k === 0 || k === raw.length - 1 || p[2] > 0.005 || raw[k - 1][2] > 0.005 || raw[k + 1][2] > 0.005);
      out.push(keep.map((p) => [p[0], p[1]]));
    }
    return out;
  }
  const midpoint = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // every straight piece of a row set, as [p, q], row by row from the top, left to right
  const pieces = (rs) => rs.flatMap((r) => r.slice(1).map((q, k) => [r[k], q]));
  const api = { rows, pieces, midpoint, ink, sdf, CAPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NET = api;
})(typeof window !== 'undefined' ? window : globalThis);
