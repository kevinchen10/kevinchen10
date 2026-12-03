// Line art for "Properties of Equality": two students at a desk, a snail, a stick figure, and an upside-down map.
// Every picture is strokes in world coordinates, so it zooms with the camera. The desk top is the line y = 1.
(function (root) {
  const { Poly, Dot } = E;
  const WHITE = '#ffffff';

  // a smooth curve through the points (Catmull-Rom), open or closed
  function smooth(pts, closed = false, n = 8) {
    const N = pts.length, out = [];
    const at = (i) => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    const segs = closed ? N : N - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    if (!closed) out.push(pts[N - 1]);
    return out;
  }
  const circle = (c, r, n = 36) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1] + r * Math.sin((i / n) * 2 * Math.PI)]);
  const ink = (pts, o = {}) => Poly(pts, Object.assign({ stroke: WHITE, width: 2, z: 5 }, o));
  const curve = (pts, o = {}) => ink(smooth(pts, !!o.closed), o);
  const dot = (p, r = 4) => new Dot(p, { r, style: { fill: WHITE, stroke: 'none' }, z: 6 });
  const mirror = (cx, dir) => (x) => cx + dir * (x - cx);

  // a student seen from the side, sitting at the desk and facing `dir` (1 = to the right, -1 = to the left)
  function student(cx, dir, o = {}) {
    const X = mirror(cx, dir), hy = 3.3;
    const P = (pts) => pts.map(([x, y]) => [X(x), y]);
    const out = [
      ink(circle([cx, hy], 0.62, 32), { closed: true }),                                      // head
      ink(P([[cx + 0.62, hy + 0.05], [cx + 0.82, hy - 0.12], [cx + 0.6, hy - 0.2]]), { width: 1.8 }), // nose
      dot([X(cx + 0.3), hy + 0.14], 3.2),                                                      // eye
      ink(P([[cx + 0.22, hy - 0.34], [cx + 0.44, hy - 0.38]]), { width: 1.6 }),                // mouth
      ink(P([[cx - 0.2, hy - 0.58], [cx - 0.22, hy - 0.85], [cx + 0.1, hy - 0.9]])),            // neck
      curve(P([[cx - 0.2, hy - 0.8], [cx - 0.75, 2.3], [cx - 1.0, 1.0]])),                     // back
      curve(P([[cx + 0.25, hy - 0.85], [cx + 0.5, 2.2], [cx + 0.6, 1.0]])),                    // chest
      curve(P([[cx + 0.2, 2.3], [cx + 0.7, 1.55], [cx + 1.3, 1.1]])),                          // arm resting on the desk
    ];
    out.push(o.hair === 'bun'
      ? curve(P([[cx - 0.55, hy + 0.3], [cx - 0.5, hy + 0.62], [cx - 0.1, hy + 0.7], [cx + 0.35, hy + 0.55]]))
      : curve(P([[cx - 0.6, hy - 0.2], [cx - 0.7, hy + 0.35], [cx - 0.3, hy + 0.65], [cx + 0.25, hy + 0.6], [cx + 0.5, hy + 0.35]])));
    if (o.hair === 'bun') out.push(ink(circle([X(cx - 0.52), hy + 0.78], 0.2, 14), { closed: true, width: 1.8 }));
    if (o.speaks) out.push(ink(circle([X(cx + 0.55), hy - 0.35], 0.07, 10), { closed: true, width: 1.5 }));
    return out;
  }
  // the desk the two students share, with its legs
  function desk(x0, x1) {
    return [ink([[x0, 1.0], [x1, 1.0]], { width: 3 }), ink([[x0 + 0.5, 1.0], [x0 + 0.5, 0]]), ink([[x1 - 0.5, 1.0], [x1 - 0.5, 0]]), ink([[x0, 0], [x1, 0]], { width: 1.6 })];
  }
  // a sheet of paper lying on the desk: its outline and `n` lines of "writing"; returns { sheet, lines }
  function paper(x0, x1, y0, y1, n = 6) {
    const sheet = ink([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, width: 2 });
    const lines = [];
    for (let k = 0; k < n; k++) {
      const y = y1 - ((k + 1) / (n + 2)) * (y1 - y0);
      const len = (0.35 + 0.45 * ((k * 37) % 5) / 4) * (x1 - x0);
      lines.push(ink([[x0 + 0.12 * (x1 - x0), y], [x0 + 0.12 * (x1 - x0) + len * 0.8, y]], { width: 1.6, stroke: '#888888' }));
    }
    return { sheet, lines };
  }

  // a snail facing right, its body on y = y0 from x0 to x0 + 1.9; shell is a spiral
  function snail(x0, y0, s = 1) {
    const P = (x, y) => [x0 + s * x, y0 + s * y];
    const spiral = [];
    for (let k = 0; k <= 60; k++) {
      const t = k / 60, a = 2.6 * 2 * Math.PI * t, r = 0.06 + 0.52 * t;
      spiral.push(P(0.75 + r * Math.cos(a + 0.4), 0.62 + r * Math.sin(a + 0.4)));
    }
    return [
      ink(spiral, { width: 1.8 }),                                                                                  // shell
      curve([P(0.2, 0.02), P(-0.15, 0.05), P(-0.1, 0.0)], { width: 1.8 }),                                           // tail tip
      curve([P(-0.1, 0.0), P(0.9, 0.0), P(1.7, 0.0), P(1.9, 0.18), P(1.75, 0.5), P(1.7, 0.7)], { width: 2 }),        // belly, up the neck
      curve([P(0.5, 0.18), P(1.1, 0.12), P(1.45, 0.4), P(1.6, 0.62)], { width: 1.8 }),                              // top of the body, behind the shell
      ink([P(1.7, 0.7), P(1.62, 1.05)], { width: 1.6 }), ink([P(1.78, 0.62), P(1.95, 0.98)], { width: 1.6 }),        // two feelers
      dot(P(1.62, 1.08), 2.8), dot(P(1.97, 1.01), 2.8),
    ];
  }

  // a stick figure with its feet at (x, y), height h
  function person(x, y, h = 1.6) {
    const r = h * 0.14, hy = y + h - r;
    return [
      ink(circle([x, hy], r, 20), { closed: true, width: 1.8 }),
      ink([[x, hy - r], [x, y + h * 0.42]], { width: 1.8 }),
      ink([[x - h * 0.22, y + h * 0.5], [x, y + h * 0.7], [x + h * 0.22, y + h * 0.5]], { width: 1.8 }),
      ink([[x - h * 0.2, y], [x, y + h * 0.42], [x + h * 0.2, y]], { width: 1.8 }),
    ];
  }

  // the United States, roughly, as [longitude, latitude] corners (a new, simplified outline)
  const US = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-95.2, 49.4], [-94.6, 48.7], [-89.6, 48], [-84.5, 46.5], [-82.4, 43], [-79, 42.8], [-76.5, 43.6],
    [-74.7, 45], [-71.5, 45], [-70.3, 46.5], [-67.8, 47.1], [-67, 44.8], [-70.2, 43.6], [-70.8, 42.5], [-70, 41.8], [-72, 41.2], [-74, 40.6], [-74, 39.7],
    [-75.5, 38.4], [-76, 37], [-75.7, 35.2], [-77.9, 33.9], [-79.5, 33], [-81, 32], [-81.3, 30.4], [-80, 27], [-80.4, 25.2], [-81.8, 26.1], [-82.8, 28],
    [-83.5, 29.7], [-85.3, 29.7], [-88, 30.3], [-89.5, 30.2], [-89.2, 29], [-91, 29.2], [-94, 29.6], [-97.3, 27.5], [-97.2, 25.9], [-99.5, 27.5],
    [-100.9, 29.4], [-102.5, 29.8], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.4, 34],
    [-120.6, 34.5], [-121.9, 36.6], [-122.5, 37.8], [-123.8, 39.5], [-124.4, 40.4], [-124.1, 43], [-124, 46.2]];
  // drawn upside down: the whole map turned half a turn about its middle, scaled so one degree of latitude is `k` world units
  const CITY = { sf: [-122.4, 37.8], lv: [-115.1, 36.2], sfe: [-106, 35.7] };
  const flip = (lon, lat, k = 0.3) => [-(lon + 96) * 0.8 * k, -(lat - 38) * k];
  const usUpsideDown = (k = 0.3) => US.map(([lo, la]) => flip(lo, la, k));

  root.EQF = { smooth, circle, ink, curve, dot, student, desk, paper, snail, person, US, CITY, flip, usUpsideDown };
})(window);
