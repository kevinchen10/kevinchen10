// "Cyclic Quadrilaterals": colors, the world coordinates every beat shares, the pure geometry the beats and the tests
// use, and the drawings of this lesson alone: our own gray stick figure (a stand-in, never a copy of the famous notebook
// drawing), a small gray note under a figure, a live arc of a circle, and a stack of equation lines beside the figure
// whose symbols can fly in from labels on the figure. World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    gold: '#F0AC5F',     // the first angle of the opposite pair in focus: ∠A, ∠B (converse), ∠Z, ∠M, ∠E
    pink: '#EE8FC6',     // the angle opposite it: ∠C, ∠D, ∠U, ∠R, ∠H
    teal: '#5CD0B3',     // the arc the gold angle intercepts: arc DCB, arc EUS
    lav: '#C08CE8',      // the arc the pink angle intercepts: arc BAD
    peri: '#8C93F5',     // ∠AEC in the indirect proof (captions say "violet")
  };
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.heading = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD;
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.rm = (s) => `\\mathrm{${s}}`;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  // the angle at V between the directions to P and Q, in degrees (0 to 180)
  F.angle = (V, P, Q) => {
    const a = [P[0] - V[0], P[1] - V[1]], b = [Q[0] - V[0], Q[1] - V[1]];
    const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]));
    return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  };
  // the four interior angles of a convex quadrilateral given in order
  F.quadAngles = (P) => P.map((V, i) => F.angle(V, P[(i + 3) % 4], P[(i + 1) % 4]));
  // a quadrilateral is convex (counterclockwise, every turn to the left) with every angle at least `min` degrees
  F.convexOk = (P, min = 0) => P.every((V, i) => cross(P[(i + 3) % 4], V, P[(i + 1) % 4]) > 1e-9) && F.quadAngles(P).every((a) => a >= min - 1e-9);
  // where line AD meets the circle (center c, radius r) again, A being on the circle
  F.secondCross = (A, D, c = [0, 0], r = 3) => {
    const d = [D[0] - A[0], D[1] - A[1]], a = [A[0] - c[0], A[1] - c[1]], dd = d[0] * d[0] + d[1] * d[1];
    if (dd < 1e-12) return A.slice();
    const t = -2 * (a[0] * d[0] + a[1] * d[1]) / dd;
    return [A[0] + t * d[0], A[1] + t * d[1]];
  };
  // where D is: inside, on or outside the circle
  F.place = (D, c = [0, 0], r = 3) => { const s = F.dist(D, c); return Math.abs(s - r) < 1e-6 ? 'on' : s < r ? 'inside' : 'outside'; };

  // ------------------------------------------------------------ the world
  F.W = {
    // our stick figure: head, spine, arm length 3.3 from the shoulders, leg length 3.41 from the hip
    STICK: {
      head: [0, 2.6], headR: 0.4, neck: [0, 2.2], shoulder: [0, 1.6], hip: [0, -0.2],
      ONE: { hl: [-3.3, 1.6], hr: [3.3, 1.6], fl: [-0.3, -3.6], fr: [0.3, -3.6] },          // arms level, feet together
      TWO: { hl: [-2.991, 2.995], hr: [2.991, 2.995], fl: [-1.6, -3.215], fr: [1.6, -3.215] }, // arms up 25°, feet apart
      THREE: { hl: [-2.121, 4.128], hr: [2.121, 4.128], fl: [-0.9, -3.492], fr: [0.9, -3.492] }, // another even stance
      SQUARE: [[-3.3, -3.6], [3.3, -3.6], [3.3, 3.0], [-3.3, 3.0]],
      BOX: [-5.4, -4.4, 5.4, 5.2],
    },
    // circle O, radius 3; A, B, C fixed; D at 120° when it sits on the circle
    MAIN: {
      O: [0, 0], R: 3, deg: { A: 200, B: 290, C: 10, D: 120 },
      OUT: [-2.2, 3.4], IN: [-1.0, 1.2], MIN_ANGLE: 20, SNAP: 0.15,
      SLIDE: { from: 25, to: 185, snapDeg: 5, gap: 20 },
      BOX: [-4.4, -4.0, 4.4, 4.4],
    },
    // ZEUS on the same circle: arc EU 60°, arc US 130°
    ZEUS: { deg: { Z: 200, E: 280, U: 340, S: 110 }, BOX: [-4.4, -4.0, 4.4, 4.4] },
    // MARS: an isosceles trapezoid with bases MA and SR, on the circle centered (0, −0.86)
    MARS: { M: [-3, -1.4], A: [3, -1.4], R: [1.8, 1.6], S: [-1.8, 1.6], BOX: [-4.4, -4.2, 4.4, 2.6] },
    // the your turn: rhombus ECHO with sides 3 and ∡E = 112°; on a phone a tighter frame (the circle through E, C, H reaches y −2.0)
    ECHO: { E: [-2.2, -1.2], C: [0.8, -1.2], H: [-0.324, 1.582], O: [-3.324, 1.582], BOX: [-4.4, -2.4, 2.0, 2.6], PHONE_BOX: [-3.9, -2.15, 1.35, 2.2] },
    // the teaser: a triangle and the circle inside it
    TEASE: { A: [-3, -1.8], B: [3, -1.8], C: [0.6, 2.6], BOX: [-3.8, -2.6, 3.8, 3.2] },
  };
  const M = F.W.MAIN;
  F.onMain = (deg) => F.polar(M.O, M.R, deg);
  for (const k of ['A', 'B', 'C', 'D']) M[k] = F.onMain(M.deg[k]); // A (−2.819, −1.026), B (1.026, −2.819), C (2.954, 0.521), D (−1.5, 2.598)
  F.ZEUS = Object.fromEntries(Object.entries(F.W.ZEUS.deg).map(([k, d]) => [k, F.onMain(d)]));

  // the rest of the file draws, so it needs the browser engine
  if (typeof window === 'undefined' || !root.E) { if (typeof module !== 'undefined') module.exports = F; return; }
  const { PathMob, Dot, Label, Text, Create, FadeIn, Write } = E;

  // ------------------------------------------------------------ the stick figure (our own stand-in)
  // st.pose holds the four ends { hl, hr, fl, fr }; every limb follows it, so tweening the pose moves the figure.
  F.stick = (ctx, pose) => {
    const T = F.W.STICK, st = { pose: { hl: pose.hl.slice(), hr: pose.hr.slice(), fl: pose.fl.slice(), fr: pose.fr.slice() } };
    const w = ctx.narrow ? 2 : 2.5;
    const seg = (a, b) => {
      const m = new PathMob([a(), b()], { stroke: K.muted, width: w, z: 6, cap: 'round' });
      m.addUpdater(() => { m.pts = [a(), b()]; });
      return m;
    };
    const c = (p) => () => p, e = (k) => () => st.pose[k];
    const headPts = []; for (let i = 0; i <= 48; i++) headPts.push(F.polar(T.head, T.headR, 90 + 7.5 * i));
    st.head = new PathMob(headPts, { stroke: K.muted, width: w, z: 6 });
    st.spine = seg(c(T.neck), c(T.hip));
    st.limbs = [seg(c(T.shoulder), e('hl')), seg(c(T.shoulder), e('hr')), seg(c(T.hip), e('fl')), seg(c(T.hip), e('fr'))];
    st.mobs = [st.head, st.spine, ...st.limbs];
    st.show = (rt = 1.2) => E.LaggedStart([Create(st.head, { runTime: rt * 0.5 }), Create(st.spine, { runTime: rt * 0.4 }), ...st.limbs.map((m) => Create(m, { runTime: rt * 0.4 }))], { lagRatio: 0.25 });
    st.p = (k) => () => st.pose[k];
    // move the four ends to a new pose
    st.to = (target, runTime = 1.6) => {
      let from = null;
      return new E.Anim({ runTime }, {
        begin: () => { from = JSON.parse(JSON.stringify(st.pose)); },
        update: (a) => { for (const k in target) st.pose[k] = F.lerp(from[k], target[k], a); },
        finish: () => { for (const k in target) st.pose[k] = target[k].slice(); },
      });
    };
    return st;
  };

  // ------------------------------------------------------------ a live arc of a circle
  // counterclockwise from heading a() to heading b() (functions), on the circle centered c with radius r
  F.arc = (c, r, a, b, o = {}) => {
    const m = new PathMob([[0, 0], [0, 0]], { stroke: o.color || K.white, width: o.width ?? 4, z: o.z ?? 6, cap: 'round' });
    m.addUpdater(() => {
      const h0 = a(); let sw = ((b() - h0) % 360 + 360) % 360; if (sw < 0.01) sw = 360;
      const n = Math.max(4, Math.ceil(sw / 3)), pts = [];
      for (let i = 0; i <= n; i++) pts.push(F.polar(c, r, h0 + sw * i / n));
      m.pts = pts;
    });
    return m;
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
    const width = narrow ? ctx.size.w - 48 : (o.width || 300) * ui;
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

  F.Dot = Dot; F.Label = Label;
  root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
