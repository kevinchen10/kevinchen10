// "Concyclic Points": colors, the world coordinates every beat shares, and the drawings of this lesson alone: our own
// top-view plan of the standing stones (rebuilt from the text: 17 stones on 30 evenly spaced places of one ring), a small
// gray note under a figure, and a stack of equation lines beside the figure whose symbols can fly in from labels on the
// figure. World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const { PathMob, Dot, Label, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Write } = E;
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    lav: '#C08CE8',      // the perpendicular bisectors l1, l2, l3 (OE in the your turn) and the circumcenter's dot
    teal: '#5CD0B3',     // the equal distances PA, PB, PC from the center (OK in the your turn) and their readouts
  };
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.rm = (s) => `\\mathrm{${s}}`;

  // ------------------------------------------------------------ the world
  const ring = (k) => 90 + 12 * k;
  F.W = {
    // the plan: ring center (0, 0), radius 3.6; 30 places at 90° + 12°·k; stones stand at 17 of them
    PLAN: { R: 3.6, STONES: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 21, 22, 27, 29], NAMED: { A: 4, B: 15, C: 27 }, BOX: [-4.4, -4.3, 4.4, 4.3] },
    // one stone and four circles through it, each with its own center
    ONE: { A: [-2.4, -1.0], CENTERS: [[-0.5, 0.7], [-0.6, -2.2], [-3.9, 0.6], [-4.2, -2.0]], BOX: [-6.4, -4.5, 2.2, 3.4] },
    // the proof triangle: P (−0.5, 0.7) is equally far from all three corners, PA = PB = PC = √6.5
    TRI: { A: [-2.4, -1.0], B: [2.0, 0.2], C: [0.6, 3.0], P: [-0.5, 0.7], BOX: [-4.4, -2.6, 3.4, 4.0], P0: [-1.6, 1.0] },
    // the circumcircle's every-triangle morph (acute shapes only) and the confession's obtuse shape
    MORPH: [[-1.6, 3.2], [0.0, 3.4]], OBTUSE: [-4.0, 1.2], CONFESS_BOX: [-4.6, -2.6, 3.4, 4.0],
    // the eyeballed circle: through A and C, its center off side CA on CA's perpendicular bisector (away from B),
    // missing B by about 0.85
    EYE: { c: [-1.22, 1.24], r: 2.53 },
    // the drag figure: A and B fixed, C dragged; acute at the start
    DRAG: { A: [-2.5, -1.5], B: [2.5, -1.5], C: [0.8, 2.0], BOX: [-4.8, -4.8, 4.8, 4.6], RIGHT: [1.2, 0.69], OBT: [-3.4, 1.2] },
    // the right triangle doubled into a rectangle: the right angle at B, M the midpoint of AC
    RECT: { A: [-2, 1.8], B: [-2, -1.6], C: [2.4, -1.6], M: [0.2, 0.1], D: [2.4, 1.8], BOX: [-3.6, -2.6, 4.0, 2.8] },
    // the your turn, 1 unit = 1 of the problem's units: KR = 8, OE = 3, OK = 5
    YT: { K: [-4, 0], R: [4, 0], E: [0, 0], O: [0, 3], P: [-1.4, 7.8], BOX: [-5.8, -2.6, 5.8, 8.6] },
    // the teaser: three points on a circle, and a fourth that slides off it
    TEASE: { c: [0, 0], r: 2.6, pts: [130, 230, 340], fourth: [40, 2.6, 3.6], BOX: [-3.8, -3.4, 4.2, 3.4] },
  };
  F.stoneHeading = (k) => ring(k);
  F.stonePt = (k) => F.polar([0, 0], F.W.PLAN.R, ring(k));

  // ------------------------------------------------------------ the plan of the stones
  // Each stone is a gray block 0.7 long (along the ring) and 0.32 deep, standing at its place on the ring.
  F.plan = (ctx) => {
    const P = F.W.PLAN, st = {};
    st.stones = P.STONES.map((k) => {
      const h = ring(k) * RAD, c = F.stonePt(k), t = [-Math.sin(h), Math.cos(h)], n = [Math.cos(h), Math.sin(h)];
      const corner = (a, b) => [c[0] + 0.35 * a * t[0] + 0.16 * b * n[0], c[1] + 0.35 * a * t[1] + 0.16 * b * n[1]];
      return new PathMob([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], {
        closed: true, stroke: K.muted, width: ctx.narrow ? 1.4 : 1.6, z: 3, join: 'miter', style: { fill: K.muted, fillOpacity: 0.3 },
      });
    });
    st.dots = P.STONES.map((k) => new Dot(F.stonePt(k), { r: ctx.narrow ? 3.2 : 3.8, style: { fill: K.white, stroke: 'none' }, z: 6 }));
    st.mobs = [...st.stones, ...st.dots];
    st.show = () => LaggedStart(st.stones.map((m) => FadeIn(m, { runTime: 0.35 })), { lagRatio: 0.18 });
    st.showDots = () => LaggedStart(st.dots.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.1 });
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
    const size = narrow ? 17 : 20, rowH = size * ui * 1.75;
    const width = narrow ? ctx.size.w - 48 : (o.width || 240) * ui;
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
})(window);
