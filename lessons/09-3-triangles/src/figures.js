// "Triangles": the world coordinates of every figure (world units, y up) and the small sums the lesson shows.
// Also loads in Node (module.exports) for test/figures.test.mjs.
(function (root) {
  const F = {};
  const hyp = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  const foot = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
    return [a[0] + t * dx, a[1] + t * dy];
  };
  F.hyp = hyp; F.area = area; F.foot = foot;
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  F.join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  // a copy of points scaled by k about the origin, then moved by off
  F.place = (pts, k, off) => pts.map((p) => [p[0] * k + off[0], p[1] * k + off[1]]);

  // ---------------------------------------------------------------- the yacht (bow on the left, so it sails in from the right)
  // the hull: a deck line, a rounded bow, a flat bottom and a short keel; the mast at x = -1; the mainsail behind the mast
  // (a right triangle: mast edge up, boom edge back); the jib in front of the mast
  const bow = [];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; bow.push([-2.9 - 1.5 * Math.sin(a), -3.45 + 0.75 * (1 - Math.cos(a))]); }
  F.YACHT = {
    hull: [[4.1, -2.7], [3.6, -3.45], ...bow], // closed: the deck runs from the bow's top back to the stern
    keel: [[0.4, -3.45], [0.75, -4.1], [1.5, -4.1], [1.75, -3.45]],
    mast: [[-1, -2.7], [-1, 3.6]],
    boom: [[-1, -2.2], [3.05, -2.2]],
    sail: [[-1, 3.5], [-1, -2.2], [2.8, -2.2]],
    jib: [[-1.18, 3.0], [-3.9, -2.45], [-1.3, -2.05]],
    sea: [-6.5, -3.15, 6.5], // a gray line y = -3.15 from x -6.5 to 6.5
    box: [-5, -4.4, 5, 4.2],
    from: 12, // the yacht starts 12 units to the right and sails in to x offset 0
  };

  // ---------------------------------------------------------------- the right triangle (the sail as triangle ABC), and D
  F.RT = { A: [-3, 2.5], B: [-3, -2], C: [2, -2], D: [2, 2.5] };
  F.RT.AB = hyp(F.RT.A, F.RT.B); // 4.5
  F.RT.BC = hyp(F.RT.B, F.RT.C); // 5
  F.RT.area = area([F.RT.A, F.RT.B, F.RT.C]); // 11.25
  F.RT.box = [-4.2, -3.1, 3.2, 3.6];

  // ---------------------------------------------------------------- the general (acute) triangle: base AC, apex B, foot D
  F.GT = { A: [-3.5, -2], C: [3.5, -2], B: [-0.8, 2.5], D: [-0.8, -2] };
  F.GT.AC = hyp(F.GT.A, F.GT.C); // 7
  F.GT.BD = hyp(F.GT.B, F.GT.D); // 4.5
  F.GT.AD = hyp(F.GT.A, F.GT.D); // 2.7
  F.GT.DC = hyp(F.GT.D, F.GT.C); // 4.3
  F.GT.area = area([F.GT.A, F.GT.B, F.GT.C]); // 15.75
  F.GT.box = [-4.6, -3.1, 4.6, 3.4];

  // ---------------------------------------------------------------- the obtuse triangle: the foot of the altitude from B lies past C
  F.OT = { A: [-3, -2], C: [1.5, -2], B: [3.5, 2], E: [3.5, -2] };
  F.OT.box = [-4.1, -3.1, 4.6, 2.9];

  // ---------------------------------------------------------------- three altitudes: inside, a side, outside (scale 0.5)
  F.CASES = (narrow) => {
    const k = 0.5;
    const offs = narrow ? [[0, 5.2], [0, 0.6], [-0.4, -3.8]] : [[-6.2, 0], [0.4, 0], [5.8, 0]];
    const inside = F.place([F.GT.A, F.GT.B, F.GT.C], k, offs[0]);
    const side = F.place([F.RT.A, F.RT.B, F.RT.C], k, [offs[1][0] + 0.25, offs[1][1] + 0.25]);
    const outside = F.place([F.OT.A, F.OT.B, F.OT.C], k, offs[2]);
    return [
      { pts: inside, apex: inside[1], a: inside[0], b: inside[2] },
      { pts: side, apex: side[0], a: side[1], b: side[2] },
      { pts: outside, apex: outside[1], a: outside[0], b: outside[2] },
    ];
  };

  // ---------------------------------------------------------------- B slides along a line parallel to AC
  F.LIVE = { y: 2.5, x0: -6.5, x1: 6.5, box: [-7, -2.9, 7, 3.3] };
  F.liveArea = (bx) => area([F.GT.A, [bx, F.LIVE.y], F.GT.C]); // always 15.75

  // ---------------------------------------------------------------- triangle LOU (1 world unit = 4)
  F.LOU = { k: 4, O: [-4.25, -3], T: [-2.5, -3], U: [2, -3], L: [-2.5, 3] };
  F.LOU.S = foot(F.LOU.O, F.LOU.L, F.LOU.U);
  const lk = (p, q) => hyp(p, q) * F.LOU.k;
  Object.assign(F.LOU, {
    OT: lk(F.LOU.O, F.LOU.T), TU: lk(F.LOU.T, F.LOU.U), OU: lk(F.LOU.O, F.LOU.U), LT: lk(F.LOU.L, F.LOU.T),
    LU: lk(F.LOU.L, F.LOU.U), LO: lk(F.LOU.L, F.LOU.O), OS: lk(F.LOU.O, F.LOU.S),
  });
  F.LOU.area = area([F.LOU.L, F.LOU.O, F.LOU.U]) * F.LOU.k * F.LOU.k; // 300
  F.LOU.box = [-5.4, -4.1, 3.4, 4];

  // ---------------------------------------------------------------- rhombus GERA, diagonals crossing at N
  F.RH = { G: [-3.5, 0], E: [0, 2], R: [3.5, 0], A: [0, -2], N: [0, 0] };
  F.RH.EA = hyp(F.RH.E, F.RH.A); // 4
  F.RH.GR = hyp(F.RH.G, F.RH.R); // 7
  F.RH.GN = hyp(F.RH.G, F.RH.N); // 3.5
  F.RH.NR = hyp(F.RH.N, F.RH.R); // 3.5
  F.RH.area = area([F.RH.G, F.RH.E, F.RH.R, F.RH.A]); // 14
  F.RH.box = [-4.6, -2.9, 4.6, 2.9];

  // ---------------------------------------------------------------- your turn: 5, 5, 6; 5, 5, 8; 5, 5, 10 (1 world unit = 1 cm)
  F.TRIO = [6, 8, 10];
  // each base: its ends P, Q (the base runs left to right on a level line)
  F.trio = (narrow) => {
    const at = narrow ? [[0, 13.6], [0, 5.4], [0, -1.6]] : [[-11.6, 0], [0, 0], [12.4, 0]];
    return F.TRIO.map((b, i) => ({ base: b, P: [at[i][0] - b / 2, at[i][1]], Q: [at[i][0] + b / 2, at[i][1]] }));
  };
  // the altitude to the base of an isosceles triangle with equal sides s and base b (0 when it lies flat)
  F.isoAlt = (s, b) => Math.sqrt(Math.max(0, s * s - (b / 2) * (b / 2)));
  F.isoArea = (s, b) => 0.5 * b * F.isoAlt(s, b);

  // ---------------------------------------------------------------- the hinge: two 5 cm sides from V, half-angle th (degrees)
  F.HINGE = { V: [0, 3], s: 5, th0: 30, thMin: 20, thMax: 89, box: [-5.6, -2.7, 5.6, 3.7] };
  const RAD = Math.PI / 180;
  F.hingePts = (th) => {
    const V = F.HINGE.V, s = F.HINGE.s, a = th * RAD;
    return { V, P: [V[0] - s * Math.sin(a), V[1] - s * Math.cos(a)], Q: [V[0] + s * Math.sin(a), V[1] - s * Math.cos(a)] };
  };
  F.hingeOf = (q) => { const V = F.HINGE.V; return Math.atan2(q[0] - V[0], V[1] - q[1]) / RAD; }; // Q -> th
  F.hingeBase = (th) => 2 * F.HINGE.s * Math.sin(th * RAD);
  F.hingeAlt = (th) => F.HINGE.s * Math.cos(th * RAD);
  F.hingeArea = (th) => 0.5 * F.hingeBase(th) * F.hingeAlt(th);

  // ---------------------------------------------------------------- the teaser's fish, in grid coordinates (s, t) on an 8-by-5 grid
  F.FISH = {
    origin: [-4, -2.5], nu: 8, nv: 5, lean: 0.6,
    body: [[0.8, 2.5], [1.6, 3.5], [3, 4.1], [4.6, 3.9], [5.8, 3.1], [7.2, 4.1], [7.2, 0.9], [5.8, 1.9], [4.6, 1.1], [3, 0.9], [1.6, 1.5]],
    eye: [1.9, 2.8],
    box: [-4.6, -3.2, 7.6, 3.2],
  };

  root.TRI = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
