// "The Centroid of a Triangle": colors, the world coordinates every beat shares, the pure geometry the beats and the
// tests use, and a stack of equation lines beside the figure whose symbols can fly in from labels. World units, y up.
(function (root) {
  const F = {};
  const K = F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    pink: '#EE8FC6',     // medians and the centroid's dot
    violet: '#8C93F5',   // altitudes (their lines dashed beyond the segments) and the orthocenter's dot
    lav: '#C08CE8',      // the circumcenter's dot and the sides' perpendicular bisectors
    gold: '#F0AC5F',     // the incenter's dot and the angle bisectors
    teal: '#5CD0B3',     // live readouts
  };
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  F.heading = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  F.rm = (s) => `\\mathrm{${s}}`;
  // where line pq meets line rs (null when parallel)
  F.meet = (p, q, r, s) => {
    const u = [q[0] - p[0], q[1] - p[1]], w = [s[0] - r[0], s[1] - r[1]], den = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((r[0] - p[0]) * w[1] - (r[1] - p[1]) * w[0]) / den;
    return [p[0] + t * u[0], p[1] + t * u[1]];
  };
  // the foot of the perpendicular from p to line ab
  F.foot = (p, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [a[0] + t * d[0], a[1] + t * d[1]];
  };
  F.centroid = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  F.circumcenter = (A, B, C) => {
    const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    if (Math.abs(d) < 1e-12) return null;
    const a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
  };
  F.incenter = (A, B, C) => {
    const a = F.dist(B, C), b = F.dist(C, A), c = F.dist(A, B), s = a + b + c;
    return [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
  };
  // where the lines of the altitudes meet: A + B + C − 2 · circumcenter
  F.orthocenter = (A, B, C) => {
    const O = F.circumcenter(A, B, C);
    return O ? [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]] : null;
  };
  // the interior angles in degrees, in the order A, B, C
  F.angles = (A, B, C) => {
    const ang = (v, p, q) => {
      const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]];
      return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180 / Math.PI;
    };
    return [ang(A, B, C), ang(B, C, A), ang(C, A, B)];
  };
  // the third corner of the equilateral triangle on pq, to the left of p → q
  F.apex = (p, q) => {
    const m = F.mid(p, q), d = [q[0] - p[0], q[1] - p[1]], h = Math.sqrt(3) / 2;
    return [m[0] - d[1] * h, m[1] + d[0] * h];
  };

  // ------------------------------------------------------------ the world
  // the stick resting on a small support at its midpoint M
  const STICK = { L: [-4, 0], R: [4, 0], M: [0, 0], T: 0.24, BOX: [-5, -2, 5, 2] };
  // the triangular board: scalene and acute (angles 36.3°, 77.2°, 66.6°)
  const A = [-4, -2], B = [3, -2], C = [2, 2.4];
  const BOARD = { A, B, C, BOX: [-5, -2.8, 4, 3.4] };
  BOARD.X = F.mid(A, B);                          // (−0.5, −2): the midpoint of AB
  BOARD.Y = F.mid(B, C);                          // (2.5, 0.2): of BC
  BOARD.Z = F.mid(C, A);                          // (−1, 0.2): of CA
  BOARD.CEN = F.centroid(A, B, C);                // (0.333, −0.533)
  BOARD.CIRC = F.circumcenter(A, B, C);           // (−0.5, −0.482)
  BOARD.INC = F.incenter(A, B, C);                // (0.964, −0.375)
  BOARD.D = F.foot(A, B, C);                      // (2.656, −0.487): the foot of the altitude from A
  BOARD.E = F.foot(B, C, A);                      // (0.552, 1.338): from B
  BOARD.F = F.foot(C, A, B);                      // (2, −2): from C
  BOARD.O = F.orthocenter(A, B, C);               // (2, −0.636)
  BOARD.TOL = 0.4;                                // the held tap counts within this distance of the centroid
  // the big triangle: through each corner, the line parallel to the side across
  const BIG = { G: [A[0] + B[0] - C[0], A[1] + B[1] - C[1]], H: [B[0] + C[0] - A[0], B[1] + C[1] - A[1]], I: [A[0] + C[0] - B[0], A[1] + C[1] - B[1]] };
  BIG.BOX = [-6, -7.2, 10, 3.2];                  // G (−3, −6.4), H (9, 2.4), I (−5, 2.4)
  // the drag figures: A and B fixed, C the handle
  const DRAG = {
    START: C.slice(), RIGHT: [3, 1.5], OBTUSE: [3.8, 1.6],
    BOX: [-5, -2.8, 5, 4.0],                      // the centroid drag
    OBOX: [-5, -4.6, 5, 4.0],                     // the orthocenter drag: room for O below AB
    C_BOX: [-4.6, 0.6, 4.6, 3.6],                 // where C may go
  };
  // the equilateral drag
  const EQ = { APEX: F.apex(A, B), BOX: [-5, -2.8, 4, 4.6], C_BOX: [-3.8, 0.6, 3.6, 4.4], SNAP: 0.15 };
  EQ.CENTER = F.centroid(A, B, EQ.APEX);          // (−0.5, 0.021): all four centers
  // the your turn: right △PQR, the right angle at Q
  const YT = { P: [-3, 2.4], Q: [-3, -2], R: [3.4, -2], BOX: [-4.4, -2.8, 4.4, 3.2] };
  YT.M = F.mid(YT.P, YT.R);                       // (0.2, 0.2): the circumcenter
  // four small copies of the board, one family each
  const GRID = { DX: 9, DY: 7.2, ORDER: ['perpBisector', 'angleBisector', 'median', 'altitude'] };
  GRID.at = (i) => [(i % 2) * GRID.DX, -Math.floor(i / 2) * GRID.DY];
  GRID.BOX = [-4.6, -2 - GRID.DY - 1.6, 3.6 + GRID.DX, 2.9];
  GRID.NARROW = [-4.4, -2 - 3 * GRID.DY - 1.6, 3.4, 2.9];
  // the teaser: Euclid's first construction, the equilateral triangle on a segment
  const TEASE = { P: [-1.6, -1.2], Q: [1.6, -1.2], BOX: [-3.6, -2.4, 3.6, 2.6] };
  F.W = { STICK, BOARD, BIG, DRAG, EQ, YT, GRID, TEASE };

  // the rest of the file draws, so it needs the browser engine
  if (typeof window === 'undefined' || !root.E) { if (typeof module !== 'undefined') module.exports = F; return; }
  const { Label, Write } = E;

  // ------------------------------------------------------------ equation lines beside the figure
  // A stack of `slots` KaTeX lines: on a wide stage at the right of the figure, on a narrow one under it. Each line is a
  // HUD Label, set smaller when it would not fit the width; morph() runs TransformMatchingTex from a line to its new
  // text in place, and `extra` may hold any labels whose glyphs fly in as copies.
  F.eqs = (ctx, o = {}) => {
    const ui = ctx.uiScale, narrow = ctx.narrow, i = ctx.insets, slots = o.slots || 3;
    const size = narrow ? (o.narrowSize || 15) : (o.size || 19), rowH = size * ui * (o.rowFactor || 2.6);
    const width = narrow ? ctx.size.w - 40 : (o.width || 300) * ui;
    const x0 = narrow ? 20 : ctx.size.w - i.right - width - 10 * ui;
    const H = slots * rowH;
    const y0 = narrow ? ctx.size.h - i.bottom - H - 8 * ui : (i.top + ctx.size.h - i.bottom) / 2 - H / 2;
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
    Q.inset = () => (narrow ? { bottom: Math.ceil(H + 16 * ui) } : { right: Math.ceil(width + 24 * ui) });
    return Q;
  };

  root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
