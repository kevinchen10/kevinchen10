// The numbers of "More Constructions": the rusted compass and AB (the hook and its resolution), the hunt for points
// equidistant from A and B, the proof figure (C and D on opposite sides, then on the same side), the segment bisection
// with a 4 cm opening on a 6 cm segment, the angle bisection (built for any opening θ), △TUG, and the teaser's line of customers.
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.FIG).
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const polar = (at, r, deg) => [clean(at[0] + r * Math.cos(deg * RAD)), clean(at[1] + r * Math.sin(deg * RAD))];
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  const angleAt = (v, p, q) => {
    const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]];
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  // where the circles (c1, r1) and (c2, r2) cross: [] | [p] | [p, q], the first to the left of c1 -> c2
  const circleX = (c1, r1, c2, r2) => {
    const d = dist(c1, c2);
    if (d < 1e-12 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d], m = [c1[0] + a * u[0], c1[1] + a * u[1]];
    if (h < 1e-9) return [[clean(m[0]), clean(m[1])]];
    return [[clean(m[0] - h * u[1]), clean(m[1] + h * u[0])], [clean(m[0] + h * u[1]), clean(m[1] - h * u[0])]];
  };
  F.RAD = RAD; F.clean = clean; F.dist = dist; F.lerp = lerp; F.polar = polar; F.heading = heading; F.angleAt = angleAt; F.circleX = circleX;
  // points on the arc of center c and radius r from heading a0 to a1 (degrees)
  F.arcPts = (c, r, a0, a1, step = 2) => {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / step)), pts = [];
    for (let i = 0; i <= n; i++) pts.push(polar(c, r, a0 + (a1 - a0) * i / n));
    return pts;
  };

  // ---------------------------------------------------------------- the rusted compass (hook and resolution)
  // AB is 8 long and the compass is stuck at 2.5: arcs from A and B stop 3 short of each other.
  F.HOOK = { A: [-4, 0], B: [4, 0], r: 2.5 };
  F.HOOK.gap = clean(dist(F.HOOK.A, F.HOOK.B) - 2 * F.HOOK.r);   // 3
  F.HOOK.A1 = [F.HOOK.A[0] + F.HOOK.r, 0];                          // A′ (−1.5, 0): one stuck opening in from A
  F.HOOK.B1 = [F.HOOK.B[0] - F.HOOK.r, 0];                          // B′ (1.5, 0)
  F.HOOK.X = circleX(F.HOOK.A1, F.HOOK.r, F.HOOK.B1, F.HOOK.r);     // the arcs from A′ and B′ cross at (0, ±2)
  F.HOOK.M = [0, 0];
  F.HOOK.arcA = [-62, 62];        // the arc about A (and about A′): wide enough to cross the axis above and below
  F.HOOK.arcB = [118, 242];
  F.HOOK.arcA1 = [-72, 72];      // the arcs about A′ and B′ reach the crossings at about ±53° from the axis
  F.HOOK.arcB1 = [108, 252];

  // ---------------------------------------------------------------- equidistant points
  F.EQ = { A: [-3, 0], B: [3, 0], C: [0, 2.6], P0: [2.5, 2.5], bounds: [-5, -4, 5, 4.2] };
  // where P may be dragged: lower than the figure's top, so no mark sits on the arrowhead of the line drawn to y = 4.1
  F.EQ.drag = [-5, -4, 5, 3.4];
  F.EQ_TOL = 0.12;     // PA and PB within this count as equal: P then snaps onto the perpendicular bisector
  F.EQ_GAP = 0.6;      // marks at least this far apart
  F.EQ_NEED = 3;
  F.EQ_DEFAULT = [[0, 2], [0, -1.5], [0, 3.3]];   // the marks a replay uses when the explore was never done
  // the point a release at p snaps to, or null when PA and PB differ by more than the tolerance
  F.eqSnap = (p, A = F.EQ.A, B = F.EQ.B) => (Math.abs(dist(p, A) - dist(p, B)) < F.EQ_TOL ? [0, clean(p[1])] : null);

  // ---------------------------------------------------------------- the proof figure
  F.PF = { A: [-3, 0], B: [3, 0], C: [0, 3.5], D: [0, -2.5], E: [0, 0], Dsame: [0, 1.5] };
  // ∠1 = ∠ACE, ∠2 = ∠BCE (at C); ∠3 = ∠AEC, ∠4 = ∠BEC (at E)

  // ---------------------------------------------------------------- bisecting a segment: AB = 6 cm, opening 4 cm
  F.SEG = { A: [-3, 0], B: [3, 0], cm: 6, r: 4, small: 2.5, M: [0, 0] };
  F.SEG.half = F.SEG.cm / 2;    // 3
  // the crossings of the arcs (radius r) about A and B: C above, D below; [] when r is not more than half of AB
  F.segX = (r = F.SEG.r) => { const x = circleX(F.SEG.A, r, F.SEG.B, r); return x.length === 2 ? { C: x[0], D: x[1] } : x.length === 1 ? { C: x[0], D: x[0] } : null; };
  F.SEG.arcA = [-62, 62];
  F.SEG.arcB = [118, 242];

  // ---------------------------------------------------------------- bisecting an angle: ∠A (sides at headings 0 and θ)
  F.ANG = { A: [-1.5, -1.5], theta: 50, side: 5, r: 2.5, r2: 2.5, range: [50, 120], ray: 5.8 };
  // r2 = r: the arcs about B and C must reach past the middle of BC for every opening up to 120° (BC/2 = 2.17 there),
  // and D stays inside the drawn sides even at 50° (D is 4.53 from A)
  F.angle = (theta = F.ANG.theta) => {
    const g = F.ANG, B = polar(g.A, g.r, 0), C = polar(g.A, g.r, theta);
    const xs = circleX(B, g.r2, C, g.r2);
    // of the two crossings, the one farther from A (inside the angle, past the chord BC)
    const D = xs.length ? xs.reduce((a, b) => (dist(b, g.A) > dist(a, g.A) ? b : a)) : null;
    const hD = theta / 2;
    return {
      A: g.A, B, C, D, theta,
      lowTip: polar(g.A, g.side, 0), upTip: polar(g.A, g.side, theta), rayTip: polar(g.A, g.ray, hD),
      arcA: [-12, theta + 12],                               // the arc about A, crossing both sides
      arcB: [heading(B, D) - 22, heading(B, D) + 22],        // the arcs about B and C, meeting at D
      arcC: [heading(C, D) - 22, heading(C, D) + 22],
      halves: [clean(angleAt(g.A, B, D)), clean(angleAt(g.A, C, D))],
    };
  };

  // ---------------------------------------------------------------- your turn: △TUG
  F.TUG = { G: [-3, 2.5], T: [-4, -1.5], U: [4, -1.5], r: 2, r2: 1.8 };
  (function () {
    const t = F.TUG, hT = heading(t.G, t.T), hU = heading(t.G, t.U);
    t.hT = hT; t.hU = hU; t.hBis = (hT + hU) / 2;
    t.P1 = polar(t.G, t.r, hT); t.P2 = polar(t.G, t.r, hU);
    const xs = circleX(t.P1, t.r2, t.P2, t.r2);
    t.Q = xs.reduce((a, b) => (dist(b, t.G) > dist(a, t.G) ? b : a));
    const k = (t.T[1] - t.G[1]) / Math.sin(t.hBis * RAD);
    t.foot = [clean(t.G[0] + k * Math.cos(t.hBis * RAD)), t.T[1]];         // (−1.293, −1.5)
    t.mid = [clean((t.T[0] + t.U[0]) / 2), t.T[1]];                         // (0, −1.5)
    t.GT = dist(t.G, t.T); t.GU = dist(t.G, t.U);
    t.miss = clean(t.mid[0] - t.foot[0]);                                    // ≈ 1.29
    t.arcG = [hT - 10, hU + 10];
    t.arcP1 = [heading(t.P1, t.Q) - 20, heading(t.P1, t.Q) + 20];
    t.arcP2 = [heading(t.P2, t.Q) - 20, heading(t.P2, t.Q) + 20];
  })();

  // ---------------------------------------------------------------- the teaser: customers along a bar, tallest first, one out of place
  F.HEIGHTS = [6.6, 6.0, 3.9, 5.4, 4.8];
  F.ODD = 2;
  // a standing figure seen from the front: one closed outline (round head, shoulders, arms at the sides, two legs)
  F.personPts = (x, y0, h) => {
    const hr = 0.5, hc = y0 + h - hr, sh = hc - hr - 0.2, w = 0.66, hip = y0 + 0.45 * (sh - y0);
    const head = [];
    for (let i = 0; i <= 20; i++) { const d = (240 - 300 * i / 20) * RAD; head.push([clean(x + hr * Math.cos(d)), clean(hc + hr * Math.sin(d))]); }
    return [
      [x - 0.55, y0], [x - w, sh - 0.6], [x - w + 0.08, sh - 0.08], [x - 0.3, sh + 0.02], ...head, [x + 0.3, sh + 0.02],
      [x + w - 0.08, sh - 0.08], [x + w, sh - 0.6], [x + 0.55, y0], [x + 0.08, y0], [x, hip], [x - 0.08, y0],
    ];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
