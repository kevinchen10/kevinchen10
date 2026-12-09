// The numbers of "Constructions": the two tools, the segment copy (AB onto line ℓ from C), the angle copy (∠A onto the
// ray from B, built for any opening θ), the triangle copy (△ABC onto ℓ as △DEF), the difference AR − CO, and the
// quadrilateral PUMA built from four segments (and how it flexes).
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.FIG).
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const polar = (at, r, deg) => [clean(at[0] + r * Math.cos(deg * RAD)), clean(at[1] + r * Math.sin(deg * RAD))];
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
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

  // ---------------------------------------------------------------- the two tools
  F.TOOLS = {
    edge: { at: [-3, 2.5], len: 7 },                 // the straightedge, lying flat at the top left
    two: [[-5.5, -0.4], [-1.5, 0.6]],                // the two points it draws a line through
    compass: { at: [3, -1.5], r: 2, heading: 0, leg: 3.4 },   // the compass standing at the right; its circle
    arc: { at: [-3.5, -2.4], r: 2, from: 25, to: 115 },        // the short arc it swings next
    ruler: { x0: -6.4, x1: -0.4, y: 0.3 }, prot: { at: [-3.4, -3.2], r: 1.7 },   // the two tools that are left out
    box: [-6.8, -3.7, 5.6, 3.0],
  };
  // the same scene stacked for a narrow (phone) screen
  F.TOOLS_NARROW = {
    edge: { at: [0, 4.5], len: 6 },
    two: [[-2.2, 2.5], [1.8, 3.3]],
    compass: { at: [-1, -2.8], r: 2, heading: 0, leg: 3.4 },
    arc: { at: [-1.2, 0.4], r: 2, from: 25, to: 115 },
    ruler: { x0: -3, x1: 3, y: 1.3 }, prot: { at: [1.9, -4.7], r: 1.3 },
    box: [-3.4, -5.5, 3.4, 4.7],
  };

  // ---------------------------------------------------------------- the triangle to copy (the hook and the triangle copy)
  F.ABC = { A: [-7, 0.5], B: [-3, 0.5], C: [-5.5, 3.3] };
  F.TRI_Y = -1.5;                                          // line ℓ of the triangle copy
  F.DEF = { D: [0.5, -1.5], E: [4.5, -1.5], F: [2, 1.3] };
  F.TRI_LINE = [[-0.6, -1.5], [6, -1.5]];
  F.AB_LEN = dist(F.ABC.A, F.ABC.B);   // 4
  F.AC_LEN = dist(F.ABC.A, F.ABC.C);   // ≈ 3.176
  F.BC_LEN = dist(F.ABC.B, F.ABC.C);   // ≈ 3.754
  // the third vertex is where the arc about D (radius AC) meets the arc about E (radius BC), above ℓ
  F.TRI_F = circleX(F.DEF.D, F.AC_LEN, F.DEF.E, F.BC_LEN)[0];
  F.TRI_ARC_D = [40, 85];     // the arc about D (headings); F is at about 61.8°
  F.TRI_ARC_E = [108, 155];   // the arc about E; F is at about 131.8°
  // a narrow (phone) screen puts △ABC above line ℓ: △ABC moves by `abc`, D, E, F and ℓ by `def`
  F.TRI_SHIFT = { wide: { abc: [0, 0], def: [0, 0] }, narrow: { abc: [5, 4.2], def: [-2.5, 0] } };
  const mv = (p, d) => [clean(p[0] + d[0]), clean(p[1] + d[1])];
  // the whole triangle copy, laid out for the screen, with C at `c` (default: where it is drawn): D and E stay put and F is
  // where the arc about D (radius AC) meets the arc about E (radius BC), above ℓ
  F.triAt = (narrow, c) => {
    const s = F.TRI_SHIFT[narrow ? 'narrow' : 'wide'];
    const A = mv(F.ABC.A, s.abc), B = mv(F.ABC.B, s.abc), C = c ? c.slice() : mv(F.ABC.C, s.abc);
    const D = mv(F.DEF.D, s.def), E = mv(F.DEF.E, s.def);
    const Fp = circleX(D, dist(A, C), E, dist(B, C))[0];
    return { A, B, C, D, E, F: Fp };
  };
  // where the white dot at C may be dragged: from above A to near B, never closer than 1.2 to AB, so △ABC stays a real
  // triangle and F stays between ℓ and △ABC
  F.TRI_C_BOX = (narrow) => { const c = F.triAt(narrow).C; return [clean(c[0] - 1.5), clean(c[1] - 1.6), clean(c[0] + 2.2), c[1]]; };

  // ---------------------------------------------------------------- copying a segment: AB onto ℓ, from C
  F.SEG = { A: [-6, 2], B: [-2, 3], C: [-4, -2], line: [[-7, -2], [7, -2]], track: [[-4, -2], [7, -2]] };
  F.SEG.len = dist(F.SEG.A, F.SEG.B);                       // √17 ≈ 4.123
  F.SEG.D = [clean(F.SEG.C[0] + F.SEG.len), F.SEG.C[1]];    // (0.123, −2)
  F.SEG_CLOSE = 0.5;                                        // an eye estimate within half a unit counts as close
  F.SEG_START = 0.6;                                        // the gray marker starts a little right of C, not on its dot
  F.SEG_ARC = [-16, 16];                                    // the arc about C crosses ℓ at heading 0

  // ---------------------------------------------------------------- copying an angle: ∠A (sides at headings 0 and θ) onto the ray from B
  F.ANG = { A: [-6, -1], B: [1, -1], C: [6, -1], side: 4, ray: 5.6, r: 2.5, theta: 50, range: [20, 115], narrow: 35, wide: 90 };
  // every point of the angle copy for an opening of theta degrees
  F.angle = (theta = F.ANG.theta) => {
    const g = F.ANG, r = g.r;
    const E = polar(g.A, r, 0), D = polar(g.A, r, theta), Fp = polar(g.B, r, 0), G = polar(g.B, r, theta);
    const chord = clean(2 * r * Math.sin(theta * RAD / 2));
    return {
      A: g.A, B: g.B, C: g.C, D, E, F: Fp, G, chord,
      lowTip: polar(g.A, g.side, 0), upTip: polar(g.A, g.side, theta),   // the ends of ∠A's two sides
      rayTip: polar(g.B, g.ray, theta),                                   // where the drawn ray BG ends
      arcA: [-12, theta + 12],                                            // the arc about A, crossing both sides
      arcF: [90 + theta / 2 - 24, 90 + theta / 2 + 24],                   // the arc about F, crossing the long arc at G
    };
  };
  F.ARC_B = [-12, 135];   // the long arc about B (wide enough for every opening in range)

  // ---------------------------------------------------------------- the difference AR − CO
  F.DIFF = {
    AR: [[-5.5, 2.2], [-0.5, 2.2]], CO: [[1.5, 2.2], [3.5, 2.2]],     // the two given segments, at the top
    X: [-5, -2], Y: [0, -2], Z: [-2, -2], ON: [2, -2], line: [[-6, -2], [3.4, -2]],
  };
  F.DIFF.ar = dist(...F.DIFF.AR); F.DIFF.co = dist(...F.DIFF.CO);

  // ---------------------------------------------------------------- PUMA: PU 4, UM 3, MA 3.5, AP 2.5; P and U pinned
  F.PUMA = { PU: 4, UM: 3, MA: 3.5, AP: 2.5, P: [-2, -1.5], U: [2, -1.5], angleU: 100, bends: [110, 70] };   // it flexes to 110° at U, then comes to rest at 70°, far from its first shape
  // the quadrilateral PUMA with interior angle t at U (degrees): M is UM from U, A the crossing of the circle about P
  // (radius AP) and the circle about M (radius MA) that keeps PUMA convex; null when the sides can't close
  F.pumaAt = (t = F.PUMA.angleU) => {
    const q = F.PUMA, M = polar(q.U, q.UM, 180 - t);
    const xs = circleX(q.P, q.AP, M, q.MA);
    if (!xs.length) return null;
    return { P: q.P, U: q.U, M, A: xs[0] };
  };
  // the four given segments laid out at the top: two rows of two
  F.PUMA_SEGS = [
    { id: 'PU', a: 'P', b: 'U', p: [-3.8, 4.3] },
    { id: 'UM', a: 'U', b: 'M', p: [1.6, 4.3] },
    { id: 'MA', a: 'M', b: 'A', p: [-3.8, 3.3] },
    { id: 'AP', a: 'A', b: 'P', p: [1.6, 3.3] },
  ].map((s) => Object.assign(s, { q: [clean(s.p[0] + F.PUMA[s.id]), s.p[1]] }));
  // the same four, stacked in one column for a narrow (phone) screen
  F.PUMA_SEGS_NARROW = F.PUMA_SEGS.map((s, i) => {
    const p = [-2, clean(6.6 - 0.7 * i)];
    return Object.assign({}, s, { p, q: [clean(p[0] + F.PUMA[s.id]), p[1]] });
  });
  F.PUMA_ARC_U = [52, 122];   // the arc about U, radius UM: M can be any point of it

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
