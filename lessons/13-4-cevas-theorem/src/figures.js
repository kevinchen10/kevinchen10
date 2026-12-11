// "Ceva's Theorem": colors, the world coordinates every beat shares, the pure geometry the beats and the tests use,
// and two drawings of this lesson alone: a stack of equation lines beside the figure whose symbols can fly in from
// labels on the figure, and the length labels set beside the pieces of a side. World units, y up.
(function (root) {
  const F = {};
  const K = F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    gold: '#F0AC5F',     // side AB: its pieces AX, XB and the ratio AX/XB (PE/EO in the your turn)
    pink: '#EE8FC6',     // side BC: BY, YC and BY/YC (OR/RI)
    lav: '#C08CE8',      // side CA: CZ, ZA and CZ/ZA (IA/AP)
    teal: '#5CD0B3',     // live readouts: the product of the three ratios
  };
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.heading = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.rm = (s) => `\\mathrm{${s}}`;
  // where line pq meets line rs (null when parallel)
  F.meet = (p, q, r, s) => {
    const u = [q[0] - p[0], q[1] - p[1]], w = [s[0] - r[0], s[1] - r[1]], den = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((r[0] - p[0]) * w[1] - (r[1] - p[1]) * w[0]) / den;
    return [p[0] + t * u[0], p[1] + t * u[1]];
  };
  // the point that cuts segment pq so that (piece at p) / (piece at q) = r
  F.cut = (p, q, r) => F.lerp(p, q, r / (1 + r));
  // a side's ratio for a point on it: (piece at p) / (piece at q)
  F.ratioOf = (p, q, x) => F.dist(p, x) / F.dist(x, q);
  // the three cevians' feet from the three ratios, read going around: AX/XB, BY/YC, CZ/ZA
  F.feet = (T, r) => ({ X: F.cut(T.A, T.B, r[0]), Y: F.cut(T.B, T.C, r[1]), Z: F.cut(T.C, T.A, r[2]) });
  F.product = (T, X, Y, Z) => F.ratioOf(T.A, T.B, X) * F.ratioOf(T.B, T.C, Y) * F.ratioOf(T.C, T.A, Z);
  // where the three cevians AY, BZ, CX cross in pairs; spread = the longest side of that small triangle (0 when they meet)
  F.gapOf = (T, X, Y, Z) => {
    const p1 = F.meet(T.A, Y, T.B, Z), p2 = F.meet(T.B, Z, T.C, X), p3 = F.meet(T.C, X, T.A, Y);
    const pts = [p1, p2, p3];
    const spread = pts.every(Boolean) ? Math.max(F.dist(p1, p2), F.dist(p2, p3), F.dist(p3, p1)) : Infinity;
    return { pts, spread };
  };

  // ------------------------------------------------------------ the world
  const B = [-2.5, -2], C = [2.5, -2];
  const ax = -1.3, ah = Math.sqrt(36 - 1.2 * 1.2);       // AB = 6, BC = 5, CA = 7
  const A = [ax, -2 + ah];                                // (−1.3, 3.879)
  const MAIN = { A, B, C, BOX: [-3.8, -2.8, 3.6, 4.4] };
  MAIN.HOOK = [2, 2 / 3, 3 / 4];  // AX = 4, XB = 2; BY = 2, YC = 3; CZ = 3, ZA = 4: product 1, the cevians meet at P
  MAIN.MISS = [2, 1, 3 / 4];      // Y at the middle of BC: product 1.5, they miss
  MAIN.MEET2 = [2, 1, 1 / 2];     // and Z moved to CZ = 7/3: product 1 again, they meet
  Object.assign(MAIN, F.feet(MAIN, MAIN.HOOK));           // X (−2.1, −0.040), Y (−0.5, −2), Z (0.871, 0.520)
  MAIN.P = F.meet(A, MAIN.Y, C, MAIN.X);                  // (−0.685, −0.643)
  const u = [MAIN.Y[0] - A[0], MAIN.Y[1] - A[1]];         // the direction of AY
  MAIN.D = F.meet(C, MAIN.X, B, [B[0] + u[0], B[1] + u[1]]);   // (−2.808, 0.261): line CX meets the parallel through B
  MAIN.E = F.meet(B, MAIN.Z, C, [C[0] + u[0], C[1] + u[1]]);   // (2.038, 1.392): line BZ meets the parallel through C
  MAIN.GHOST = [0.3, -2];                                 // the gray stand-in for Y in the converse
  MAIN.T = [0.12, 0.88];                                  // the drags keep each foot this far from the corners
  const mm = F.feet(MAIN, MAIN.MEET2);
  MAIN.P2 = F.meet(A, mm.Y, C, mm.X);                     // (−0.260, −0.824)

  F.W = {
    // three earlier figures, all theorems Euclid knew: a circumcircle, a cyclic quadrilateral, an incircle
    EUCLID: {
      WIDE: { centers: [[-4, 10], [0, 10], [4, 10]], BOX: [-5.8, 7.8, 5.8, 11.6] },
      NARROW: { centers: [[0, 17], [0, 13], [0, 9]], BOX: [-1.9, 6.8, 1.9, 18.6] },
      R: 1.25, NOTES: ['circumcircle', 'cyclic quadrilateral', 'incircle'],
    },
    MAIN,
    // △NWR: NY an altitude, WK a bisector of ∠W, OE the perpendicular bisector of WN (E its midpoint, O on WR, not a corner)
    NWR: { N: [-0.5, 3], W: [-3.5, -2], R: [3.5, -2], Y: [-0.5, -2], E: [-2, 0.5], O: [13 / 6, -2], BOX: [-4.4, -2.8, 4.4, 3.6] },
    // the your turn: PE = 2, EO = 4 (EO = 2·PE); OR : RI = 1 : 3; then IA = 6·AP
    YT: { P: [-3, -2], O: [3, -2], I: [0.5, 3], BOX: [-4.0, -2.8, 4.0, 3.6] },
    // the teaser: a stick resting on a support at its midpoint, and a triangle cut from a board
    TEASE: { STICK: [[-2.6, 2.2], [2.6, 2.2]], A: [-2.3, -1.3], B: [2.5, -0.9], C: [-0.4, 1.0], BOX: [-3.4, -2.8, 3.4, 3.0] },
  };
  const N = F.W.NWR;
  const wn = F.dist(N.W, N.N), wr = F.dist(N.W, N.R);
  N.K = F.lerp(N.N, N.R, wn / (wn + wr));                 // (1.318, 0.728): the bisector of ∠W cuts NR in the ratio WN : WR
  const Y = F.W.YT;
  Y.E = F.lerp(Y.P, Y.O, 1 / 3);                          // (−1, −2)
  Y.R = F.lerp(Y.O, Y.I, 1 / 4);                          // (2.375, −0.75)
  Y.A = F.lerp(Y.I, Y.P, 6 / 7);                          // (−2.5, −1.286)
  Y.M = F.meet(Y.P, Y.R, Y.O, Y.A);                       // (−0.85, −1.5): where the three cevians meet

  // the rest of the file draws, so it needs the browser engine
  if (typeof window === 'undefined' || !root.E) { if (typeof module !== 'undefined') module.exports = F; return; }
  const { Label, Write } = E;

  // ------------------------------------------------------------ equation lines beside the figure
  // A stack of `slots` KaTeX lines: on a wide stage at the right of the figure, on a narrow one under it (or above it with
  // place: 'top'). Each line is a HUD Label, set smaller when it would not fit the width; morph() runs
  // TransformMatchingTex from a line to its new text in place, and `extra` may hold any labels (equation lines or labels
  // on the figure) whose glyphs fly in as copies.
  F.eqs = (ctx, o = {}) => {
    const ui = ctx.uiScale, narrow = ctx.narrow, i = ctx.insets, slots = o.slots || 3;
    const size = narrow ? (o.narrowSize || 15) : (o.size || 19), rowH = size * ui * (o.rowFactor || 2.6);
    const width = narrow ? ctx.size.w - 40 : (o.width || 300) * ui;
    const x0 = narrow ? 20 : ctx.size.w - i.right - width - 10 * ui;
    const H = slots * rowH;
    const top = narrow && o.place === 'top';
    const y0 = narrow ? (top ? i.top + 6 * ui : ctx.size.h - i.bottom - H - 8 * ui) : (i.top + ctx.size.h - i.bottom) / 2 - H / 2;
    const rows = {};
    const at = (k) => [narrow ? ctx.size.w / 2 : x0, y0 + rowH * (k + 0.5)];
    const fit = (tex) => {
      const w = W.measure(tex, { tex: true, size: size * ui }).w;
      return w > width ? Math.max(size * 0.6, size * width / w) : size;
    };
    const mk = (tex, k, color) => new Label(tex, { space: 'hud', at: at(k), size: fit(tex), color: color || K.white, align: narrow ? 'center' : 'left', z: 60 });
    const Q = {};
    Q.add = (id, tex, k, color) => { const lab = mk(tex, k, color); rows[id] = { lab, k, color }; return lab; };
    Q.write = (id, tex, k, color) => Write(Q.add(id, tex, k, color), { runTime: 0.9 });
    Q.line = (id) => rows[id] && rows[id].lab;
    Q.morph = (id, tex, mo = {}) => {
      const r = rows[id], from = r.lab, to = mk(tex, mo.slot ?? r.k, r.color);
      r.lab = to; if (mo.slot !== undefined) r.k = mo.slot;
      return E.TransformMatchingTex(from, to, { extra: mo.extra || [], key: mo.key || [], runTime: mo.runTime ?? 1.2 });
    };
    Q.drop = (id) => { const r = rows[id]; delete rows[id]; return r ? r.lab : null; };
    Object.defineProperty(Q, 'mobs', { get: () => Object.values(rows).map((r) => r.lab) });
    Q.inset = () => (narrow ? (top ? { top: Math.ceil(H + 14 * ui) } : { bottom: Math.ceil(H + 16 * ui) }) : { right: Math.ceil(width + 24 * ui) });
    return Q;
  };

  root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
