// Shapes and numbers for "The Coordinate Plane; Graphs of Equations; Circles" (window.FIG): the colors, the city of the hook
// (a street grid one block apart, the café and the two homes, the twelve corners 5 blocks from the café), distances and
// midpoints, the curves the lesson draws (with the bases AP.curve builds them from), the circles and their completed squares,
// the teaser's pool, our cup and house glyphs, and every world box the lesson frames. World units are city blocks, the same as
// plane units, y up. The quantity colors: white the first point and settled results; lavender the second point; gold across
// (x-gaps, the across leg, h); pink up (y-gaps, the up leg, k); violet (periwinkle) every exponent; blue the truth at its
// reveal; gray the grid, numbers and notes.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- points
  F.dist2 = (p, q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
  F.dist = (p, q) => Math.sqrt(F.dist2(p, q));
  F.walk = (p, q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); // along the streets
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const r2 = (v) => Math.round(v * 100) / 100;
  // the explore's distance for gaps a and b: '\sqrt{25} = 5' when exact, else '\sqrt{5} \approx 2.24'
  F.distTex = (a, b) => {
    const n = a * a + b * b, r = Math.round(Math.sqrt(n));
    if (n === 0) return '0';
    return r * r === n ? `\\sqrt{${n}} = ${r}` : `\\sqrt{${n}} \\approx ${r2(Math.sqrt(n))}`;
  };

  // ---------------------------------------------------------------- the city: streets x = 1…11, avenues y = 1…11
  F.city = { lo: 1, hi: 11, cafe: [6, 6], mia: [2, 3], leo: [10, 9], r: 5 };
  // the corners exactly 5 from the café: the four straight along the streets first (right, up, left, down), then the eight
  // with gaps 3 and 4, counterclockwise from the right
  F.corners5 = () => {
    const [cx, cy] = F.city.cafe, out = [];
    for (let x = F.city.lo; x <= F.city.hi; x++) for (let y = F.city.lo; y <= F.city.hi; y++) if (F.dist2([x, y], F.city.cafe) === 25) out.push([x, y]);
    const ang = (p) => { const a = Math.atan2(p[1] - cy, p[0] - cx); return a < -1e-9 ? a + 2 * Math.PI : a; };
    const st = (p) => p[0] === cx || p[1] === cy;
    return [...out.filter(st).sort((p, q) => ang(p) - ang(q)), ...out.filter((p) => !st(p)).sort((p, q) => ang(p) - ang(q))];
  };
  F.straight = () => F.corners5().slice(0, 4);
  // our glyphs: a cup 0.7 tall (an open body and a handle) and a house 0.7 wide, centered on their corner
  F.cup = (p) => ({ body: [[p[0] - 0.3, p[1] + 0.3], [p[0] - 0.22, p[1] - 0.32], [p[0] + 0.22, p[1] - 0.32], [p[0] + 0.3, p[1] + 0.3]], handle: { c: [p[0] + 0.3, p[1] + 0.03], r: 0.14 } });
  F.house = (p) => [[p[0] - 0.35, p[1] - 0.3], [p[0] + 0.35, p[1] - 0.3], [p[0] + 0.35, p[1] + 0.1], [p[0], p[1] + 0.42], [p[0] - 0.35, p[1] + 0.1]];

  // ---------------------------------------------------------------- the other examples
  F.closer = { A: [4, 3], P: [-1, 1], Q: [7, 8] };
  F.diam = { P: [1, 7], Q: [5, -1] };
  // the curves, as bases for AP.curve: y = a·base(b(x − h)) + k
  F.lin = (x) => x;
  F.sq = (x) => x * x;
  F.rt = (x) => Math.sqrt(x);
  F.cubic = (x) => x * x * x - 4 * x;
  F.par = (x) => x * x - 3;
  F.parRows = [-3, -2, -1, 0, 1, 2, 3].map((x) => [x, F.par(x)]);
  F.lineRows = [-1, 0, 1, 2, 3].map((x) => [x, 3 * x - 2]);
  F.symPts = [0, 1, 2, 3].map((y) => [y * y - 2, y]); // x = y² − 2 for y = 0…3
  // x² + y² + ax + by + c = 0 has center (h, k) = (−a/2, −b/2) and r² = a²/4 + b²/4 − c; and back again
  const z = (v) => (Object.is(v, -0) ? 0 : v);
  F.complete = (a, b, c) => ({ h: z(-a / 2), k: z(-b / 2), r2: (a * a) / 4 + (b * b) / 4 - c });
  F.expand = (h, k, rr) => ({ a: z(-2 * h), b: z(-2 * k), c: h * h + k * k - rr });
  // the circles the lesson draws: center and radius
  F.circles = {
    city: { c: [6, 6], r: 5 },
    graph: { c: [3, -2], r: 4 },
    diam: { c: [3, 3], r: Math.sqrt(20) },
    comp: { c: [-4, 1], r: 3 },
    yt: { c: [-2, 5], r: 6 },
  };
  // the right half of y = x³ − 4x, sampled, up to where it leaves the box (y = 6.5)
  F.cubicHalf = () => {
    const pts = [];
    for (let x = 0; x <= 2.6; x += 0.02) { const y = F.cubic(x); if (y > 6.5) break; pts.push([x, y]); }
    return pts;
  };

  // ---------------------------------------------------------------- the teaser's pool (feet): 16 wide, 8 deep, filled steadily
  // (8 wide on a phone held upright, so the depths it teaches read at a useful size; its width is never a number of the lesson)
  F.pool = { w: 16, wNarrow: 8, h: 8, t0: 2, t1: 6 };
  F.depth = (t) => 1.5 + 0.75 * t; // 3 ft at 2 h, 6 ft at 6 h

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    city: [-0.9, -1.1, 12, 12],
    plane: [-7, -6, 7, 7],
    addr: [-6, -5, 6, 5],
    regions: [-5, -4, 5, 4],
    dist: [-1, -1, 8.5, 7.5],
    closer: [-2.5, -0.5, 9, 9.5],
    mid: [0, 0, 12, 11],
    par: [-4, -4, 4, 7],
    line: [-2.5, -6, 4, 8],
    circ: [-2.5, -7, 8.5, 3],
    diam: [-2.5, -2.5, 8.5, 8.5],
    area: [-2, -2, 10.5, 10.5],
    comp: [-8.5, -3, 0.5, 5],
    sym: [-3, -4, 8, 4],
    origin: [-3.5, -6, 3.5, 6],
    yt: [-9, -2, 5, 12],
    pool: [-2, -1.5, 20, 10],
  };
  // under 700 px (a phone held upright) about 212 px are left for a figure across, so these boxes are narrower there: x is
  // trimmed to what the beat draws, y stays the same (the height is free there), so the figure gets about 16 px per unit or more
  F.WN = {
    plane: [-5, -6, 5, 7],
    addr: [-6, -5, 3.5, 5],
    closer: [-3.2, -0.5, 8.3, 9.5], // as wide as W.closer, moved left: room for the name P(−1, 1) left of the y-axis
    yt: [-8.5, -2, 4.3, 12],
    pool: [-2, -1.5, 10.5, 10],
  };

  // ---------------------------------------------------------------- drawing helpers (browser)
  // a dot at a world point
  F.dot = (p, color = K.text, r = 5, z0 = 12) => new E.Dot(p, { r, style: { fill: color, stroke: 'none', width: 0 }, z: z0 });
  // an arrow from world point p to q, in a quantity's color
  F.arrow = (p, q, o = {}) => {
    const color = o.color || K.muted, width = o.width ?? 2.2;
    const line = E.Line(p, q, { stroke: color, width, z: o.z ?? 8 });
    const head = root.W.chevron(() => q, () => [q[0] - p[0], q[1] - p[1]], { stroke: color, width, z: o.z ?? 8, len: 9 });
    const R = { line, head, mobs: [line, head] };
    R.show = (runTime = 0.6) => E.Succession([E.Create(line, { runTime }), E.FadeIn(head, { runTime: 0.2 })]);
    return R;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
