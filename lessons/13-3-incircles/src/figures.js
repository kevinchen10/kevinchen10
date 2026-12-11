// "Incircles": colors, the world coordinates every beat shares, the pure geometry the beats and the tests use, and the
// drawings of this lesson alone: our own field of soft dots standing in for the photograph of gold atoms (never a copy),
// the diagram of circles in rhombuses rebuilt from the text, a small gray note under a figure, and a stack of equation
// lines beside the figure whose symbols can fly in from labels on the figure. World units, y up; angles in degrees
// counterclockwise from +x.
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    gold: '#F0AC5F',     // the angle bisectors and the incenter's dot P
    teal: '#5CD0B3',     // the equal distances PD, PE, PF (QD, QE, QF in the explore), the incircle's radii, their readouts
  };
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.heading = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD;
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.rm = (s) => `\\mathrm{${s}}`;
  // the foot of the perpendicular from p to line ab
  F.foot = (p, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [a[0] + t * d[0], a[1] + t * d[1]];
  };
  // the distance from p to line ab
  F.toLine = (p, a, b) => F.dist(p, F.foot(p, a, b));
  // the incenter: the corners weighted by the opposite sides' lengths
  F.incenter = (A, B, C) => {
    const a = F.dist(B, C), b = F.dist(C, A), c = F.dist(A, B), s = a + b + c;
    return [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
  };
  // the interior angle at V, in degrees
  F.angle = (V, P, Q) => {
    const a = [P[0] - V[0], P[1] - V[1]], b = [Q[0] - V[0], Q[1] - V[1]];
    const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  // the unit vector along the bisector of the angle at V between the directions to P and Q
  F.bisDir = (V, P, Q) => {
    const u = [P[0] - V[0], P[1] - V[1]], w = [Q[0] - V[0], Q[1] - V[1]], lu = Math.hypot(u[0], u[1]), lw = Math.hypot(w[0], w[1]);
    const d = [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw], l = Math.hypot(d[0], d[1]);
    return [d[0] / l, d[1] / l];
  };
  // where lines p + s·u and q + t·w cross (null when parallel)
  F.meet = (p, u, q, w) => {
    const den = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(den) < 1e-12) return null;
    const s = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / den;
    return [p[0] + s * u[0], p[1] + s * u[1]];
  };
  // a parallelogram ABCD from A, B, D (C = B + D − A), its four angle bisectors, and where neighboring ones cross
  F.para = (A, B, D) => {
    const C = [B[0] + D[0] - A[0], B[1] + D[1] - A[1]], P = { A, B, C, D }, order = ['A', 'B', 'C', 'D'];
    const dirs = {};
    order.forEach((k, i) => { dirs[k] = F.bisDir(P[k], P[order[(i + 3) % 4]], P[order[(i + 1) % 4]]); });
    const cross = order.map((k, i) => { const n = order[(i + 1) % 4]; return F.meet(P[k], dirs[k], P[n], dirs[n]); });
    let spread = 0;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) spread = Math.max(spread, cross[i] && cross[j] ? F.dist(cross[i], cross[j]) : Infinity);
    // where each bisector, from its corner into the shape, leaves it again
    const exit = (k) => {
      const V = P[k], u = dirs[k];
      let best = null;
      order.forEach((a, i) => {
        const b = order[(i + 1) % 4];
        if (a === k || b === k) return;
        const w = [P[b][0] - P[a][0], P[b][1] - P[a][1]], den = u[0] * w[1] - u[1] * w[0];
        if (Math.abs(den) < 1e-12) return;
        const dx = P[a][0] - V[0], dy = P[a][1] - V[1];
        const s = (dx * w[1] - dy * w[0]) / den, t = (dx * u[1] - dy * u[0]) / den;
        if (s > 1e-9 && t >= -1e-9 && t <= 1 + 1e-9 && (!best || s < best.s)) best = { s, p: [V[0] + s * u[0], V[1] + s * u[1]] };
      });
      return best ? best.p : V.slice();
    };
    return { P, C, dirs, cross, spread, exit };
  };

  // ------------------------------------------------------------ the world
  const S3 = Math.sqrt(3);
  F.W = {
    // our stand-in for the photograph: soft dots 1.2 apart along a row, rows 1.2·√3/2 apart, each row shifted 0.6
    ATOMS: { STEP: 1.2, ROW: 0.6 * S3, SHIFT: 0.6, DOT: 0.22, RING: 0.52, BOX: [-5, -3, 5, 3], PHONE_BOX: [-3, -3.6, 3, 3.6], ZOOM: [-0.75, -0.5, 0.75, 0.5] },
    // the main triangle (angles about 52.3°, 57.5°, 70.2°)
    MAIN: { A: [-3, -1.6], B: [3.2, -1.6], C: [0.4, 2.8], BOX: [-4.0, -2.4, 4.2, 3.4], BUILD_BOX: [-4.0, -2.8, 4.2, 3.4], Q0: [1.6, -0.9] },
    // the drag figure: A and B as in the main triangle, C dragged inside its box
    DRAG: { C_BOX: [-4.0, 0.3, 4.2, 3.2], BOX: [-4.6, -2.4, 4.8, 3.6], RIGHT: [0.1, 1.5], OBTUSE: [0.4, 0.4], OBTUSE_A: [-4.0, 1.0] },
    // the your turn: AI = 5, IO = 7, OA = 8, so AR = AN = 3, IZ = IR = 2, OZ = ON = 5
    YT: { A: [-4, -2], I: [-1.5, -2 + 2.5 * S3], O: [4, -2], BOX: [-5.0, -2.8, 5.0, 3.0] },
    // the parallelogram: A, B fixed, D dragged; a rhombus when AD = AB = 4
    PARA: { A: [-3, -1.5], B: [1, -1.5], D0: [-2, 1.5], D_BOX: [-3.6, 0.8, 0.8, 2.4], RHOMBUS: [-0.6, 1.7], AWAY: [-2.4, 1.2], R: 4, BOX: [-4.2, -2.4, 5.2, 2.9] },
    // the teaser: a triangle and three lines from its corners
    TEASE: { A: [-3, -1.8], B: [3, -1.8], C: [0.4, 2.6], BOX: [-3.8, -2.6, 3.8, 3.2] },
  };
  const M = F.W.MAIN;
  M.P = F.incenter(M.A, M.B, M.C);                // (0.273, 0.007)
  M.r = F.toLine(M.P, M.A, M.B);                  // 1.607
  M.D = F.foot(M.P, M.C, M.A);                    // (−0.999, 0.990) on CA
  M.E = F.foot(M.P, M.A, M.B);                    // (0.273, −1.6) on AB
  M.F = F.foot(M.P, M.B, M.C);                    // (1.628, 0.870) on BC
  const Y = F.W.YT;
  Y.R = F.lerp(Y.A, Y.I, 3 / 5);                  // (−2.5, 0.598) on AI
  Y.Z = F.lerp(Y.I, Y.O, 2 / 7);                  // (0.071, 1.093) on IO
  Y.N = F.lerp(Y.A, Y.O, 3 / 8);                  // (−1, −2) on AO
  Y.c = F.incenter(Y.A, Y.I, Y.O);                // (−1, −0.268), radius √3
  Y.r = F.toLine(Y.c, Y.A, Y.O);
  // the atom centers inside a box (each dot's whole soft edge inside it)
  F.atoms = (box) => {
    const A = F.W.ATOMS, out = [], m = 0.4;
    for (let j = -8; j <= 8; j++) {
      const y = j * A.ROW;
      for (let i = -10; i <= 10; i++) {
        const x = i * A.STEP + j * A.SHIFT; // each row shifted 0.6 from the one below: a slanted grid
        if (x >= box[0] + m && x <= box[2] - m && y >= box[1] + m && y <= box[3] - m) out.push([x, y]);
      }
    }
    return out;
  };
  // the rhombus around an atom at c: side 1.2, angles 60° and 120°, so neighbors tile the plane
  F.rhombus = (c) => {
    const A = F.W.ATOMS, u = [A.STEP, 0], v = [A.SHIFT, A.ROW];
    const h1 = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], h2 = [(u[0] - v[0]) / 2, (u[1] - v[1]) / 2];
    return [[c[0] - h1[0], c[1] - h1[1]], [c[0] + h2[0], c[1] + h2[1]], [c[0] + h1[0], c[1] + h1[1]], [c[0] - h2[0], c[1] - h2[1]]];
  };

  // the rest of the file draws, so it needs the browser engine
  if (typeof window === 'undefined' || !root.E) { if (typeof module !== 'undefined') module.exports = F; return; }
  const { PathMob, Label, Text, Write, FadeIn, LaggedStart, AnimGroup } = E;

  const circlePts = (c, r, n = 48) => { const pts = []; for (let i = 0; i < n; i++) pts.push(F.polar(c, r, (360 * i) / n)); return pts; };
  F.circlePts = circlePts;

  // ------------------------------------------------------------ the stand-in: a field of soft white dots
  // Each atom is three filled disks, brightest in the middle, so its edge looks soft at any zoom.
  F.field = (ctx, box) => {
    const A = F.W.ATOMS, st = { centers: F.atoms(box) };
    const disk = (c, r, op) => new PathMob(circlePts(c, r), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.white, fillOpacity: op } });
    st.atoms = st.centers.map((c) => [disk(c, A.DOT * 1.55, 0.12), disk(c, A.DOT * 1.25, 0.28), disk(c, A.DOT, 0.9)]);
    st.frame = new PathMob([[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]], { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    st.mobs = [st.frame, ...st.atoms.flat()];
    // row by row, from the top
    st.show = () => {
      const rows = new Map();
      st.centers.forEach((c, i) => { const k = c[1].toFixed(2); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(...st.atoms[i]); });
      const keys = [...rows.keys()].sort((a, b) => Number(b) - Number(a));
      return AnimGroup([E.Create(st.frame, { runTime: 0.8 }), LaggedStart(keys.map((k) => FadeIn(rows.get(k), { runTime: 0.5 })), { lagRatio: 0.35 })]);
    };
    return st;
  };

  // ------------------------------------------------------------ the diagram: a circle inside a rhombus for every atom
  F.diagram = (ctx, centers, o = {}) => {
    const A = F.W.ATOMS, st = {};
    st.rhombi = centers.map((c) => new PathMob(F.rhombus(c), { closed: true, stroke: K.muted, width: ctx.narrow ? 1.3 : 1.5, z: 4 }));
    st.circles = centers.map((c) => new PathMob([...circlePts(c, A.RING, 64), circlePts(c, A.RING, 64)[0]], { stroke: K.white, width: ctx.narrow ? 1.6 : 2, z: 5 }));
    st.mobs = [...st.rhombi, ...st.circles];
    st.show = (rt = 2.2) => AnimGroup([
      LaggedStart(st.circles.map((m) => E.Create(m, { runTime: 0.6 })), { lagRatio: Math.min(0.05, 1 / centers.length * 2), runTime: rt }),
      LaggedStart(st.rhombi.map((m) => E.Create(m, { runTime: 0.6 })), { lagRatio: Math.min(0.05, 1 / centers.length * 2), runTime: rt }),
    ]);
    return st;
  };

  // ------------------------------------------------------------ a small gray note on the HUD, under the figure
  F.note = (ctx, s) => {
    const ui = ctx.uiScale, i = ctx.insets, size = ctx.narrow ? 13 : 14;
    const width = Math.min(ctx.size.w - i.left - i.right - 16 * ui, 620 * ui);
    const h = (W.measure(s, { size: size * ui, width }).h || size * ui * 1.3);
    const lab = Text(s, { space: 'hud', at: [ctx.size.w / 2, ctx.size.h - i.bottom - 6 * ui - h / 2], width, size, color: K.muted, z: 30 });
    return { lab, inset: { bottom: Math.ceil(h + 14 * ui) } };
  };

  // ------------------------------------------------------------ equation lines beside the figure
  // A stack of `slots` KaTeX lines: on a wide stage at the right of the figure, on a narrow one under it. Each line is a
  // HUD Label; morph() runs TransformMatchingTex from a line to its new text in place, and `extra` may hold any labels
  // (equation lines or labels on the figure) whose glyphs fly in as copies.
  F.eqs = (ctx, o = {}) => {
    const ui = ctx.uiScale, narrow = ctx.narrow, i = ctx.insets, slots = o.slots || 3;
    const size = narrow ? (o.narrowSize || 16) : 20, rowH = size * ui * 1.75;
    const width = narrow ? ctx.size.w - 48 : (o.width || 260) * ui;
    const x0 = narrow ? 24 : ctx.size.w - i.right - width - 10 * ui;
    const H = slots * rowH;
    const y0 = narrow ? ctx.size.h - i.bottom - H - 8 * ui : (i.top + ctx.size.h - i.bottom) / 2 - H / 2;
    const rows = {};
    const at = (k) => [narrow ? ctx.size.w / 2 : x0, y0 + rowH * (k + 0.5)];
    const mk = (tex, k, color) => new Label(tex, { space: 'hud', at: at(k), size, color: color || K.white, align: narrow ? 'center' : 'left', z: 60 });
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
