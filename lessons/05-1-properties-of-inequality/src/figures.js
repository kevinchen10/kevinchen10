// Line art for "Properties of Inequality": the bar and its customers, three-men pictures, number bars and blocks,
// and the two watchers of the teaser. Everything is stroke-only and new; shapes read their position from a small
// state object every frame, so a beat can move or stretch them with a plain Anim.
// Colors by letter, for the whole lesson: a gold, b pink, c periwinkle, d lavender. Line art white, muted grey.
(function (root) {
  const { PathMob, Dot, Label, Line, Create, Write, FadeIn, AnimGroup, LaggedStart, Anim } = E;
  const K = {
    text: '#ffffff', muted: '#888888', a: '#f0ac5f', b: '#ee8fc6', c: '#8c93f5', d: '#c08ce8',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;
  F.A = (s = 'a') => tc(K.a, s);
  F.B = (s = 'b') => tc(K.b, s);
  F.C = (s = 'c') => tc(K.c, s);
  F.D = (s = 'd') => tc(K.d, s);
  const lerp = (a, b, t) => a + (b - a) * t;
  F.lerp = lerp;

  // ---------------------------------------------------------------- a standing man: one closed outline, head and body together
  const HR = 0.55;
  F.personPts = (x, y0, h) => {
    const hc = y0 + h - HR, sh = y0 + h - 2 * HR - 0.15, nh = 0.17;
    const a0 = Math.atan2(-Math.sqrt(HR * HR - nh * nh), -nh) * 180 / Math.PI + 360;   // bottom-left of the head
    const a1 = Math.atan2(-Math.sqrt(HR * HR - nh * nh), nh) * 180 / Math.PI;          // bottom-right
    const head = [];
    for (let i = 0; i <= 24; i++) { const d = (a0 + (a1 - a0) * i / 24) * Math.PI / 180; head.push([x + HR * Math.cos(d), hc + HR * Math.sin(d)]); }
    const crotch = y0 + 0.42 * (sh - y0);
    return [
      [x - 0.62, y0], [x - 0.72, sh - 0.55], [x - 0.62, sh - 0.1], [x - 0.42, sh], [x - nh, sh + 0.03],
      ...head,
      [x + nh, sh + 0.03], [x + 0.42, sh], [x + 0.62, sh - 0.1], [x + 0.72, sh - 0.55], [x + 0.62, y0],
      [x + 0.1, y0], [x, crotch], [x - 0.1, y0],
    ];
  };
  // st = { x, y0, h } (live). opts: { id (data-cust on the hit box), color, dash, fill (black, hides what is behind) }
  F.person = (ctx, st, o = {}) => {
    const w = ctx.narrow ? 1.7 : 2;
    const body = new PathMob(F.personPts(st.x, st.y0 || 0, st.h), {
      closed: true, stroke: o.color || K.text, width: w, z: o.z ?? 8, dash: o.dash || null,
      style: o.dash ? {} : { fill: '#000000', fillOpacity: 1 },
    });
    body.addUpdater((m) => { m.pts = F.personPts(st.x, st.y0 || 0, st.h); });
    const p = { st, body, mobs: [body] };
    if (o.id) {
      const hit = new PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { closed: true, stroke: 'none', width: 0, z: 30, style: { fill: '#000000', fillOpacity: 0 }, attrs: { 'data-cust': o.id } });
      hit.addUpdater((m) => { const x = st.x, y = st.y0 || 0; m.pts = [[x - 0.95, y], [x + 0.95, y], [x + 0.95, y + st.h + 0.1], [x - 0.95, y + st.h + 0.1]]; });
      p.hit = hit;
    }
    p.head = () => [st.x, (st.y0 || 0) + st.h - HR];
    p.top = () => [st.x, (st.y0 || 0) + st.h];
    return p;
  };
  // a gray dashed outline of a man whose height is not known, a "?" in his head
  F.ghost = (ctx, st) => {
    const p = F.person(ctx, st, { color: K.muted, dash: '6 5', z: 7 });
    const q = new Label('?', { at: () => p.head(), size: ctx.narrow ? 16 : 19, color: K.muted, z: 20 });
    p.q = q; p.mobs.push(q);
    return p;
  };
  // a man's letter under his feet, in its color
  F.footLetter = (ctx, st, letter, color) => new Label(`\\mathit{${letter}}`, { at: () => [st.x, st.y0 || 0], dy: (ctx.narrow ? 16 : 19) * ctx.uiScale, size: ctx.narrow ? 19 : 22, color, z: 20 });

  // a height mark: a vertical line with end caps beside the man (dx world units to his right), his letter on top
  F.hmark = (ctx, st, letter, color, dx = 1.1) => {
    const cap = ctx.narrow ? 0.16 : 0.24, w = ctx.narrow ? 2 : 2.4;
    const x = () => st.x + dx, y = () => st.y0 || 0;
    const stem = new PathMob([[0, 0], [0, 1]], { stroke: color, width: w, z: 12 });
    stem.addUpdater((m) => { m.pts = [[x(), y()], [x(), y() + st.h]]; });
    const c0 = new PathMob([[0, 0], [0, 1]], { stroke: color, width: w, z: 12 });
    c0.addUpdater((m) => { m.pts = [[x() - cap, y()], [x() + cap, y()]]; });
    const c1 = new PathMob([[0, 0], [0, 1]], { stroke: color, width: w, z: 12 });
    c1.addUpdater((m) => { m.pts = [[x() - cap, y() + st.h], [x() + cap, y() + st.h]]; });
    const lab = new Label(`\\mathit{${letter}}`, { at: () => [x(), y() + st.h], dy: -15 * ctx.uiScale, size: ctx.narrow ? 18 : 21, color, z: 20 });
    const show = () => LaggedStart([AnimGroup([Create(c0, { runTime: 0.2 }), Create(stem, { runTime: 0.8 })]), Create(c1, { runTime: 0.2 }), Write(lab, { runTime: 0.4 })], { lagRatio: 0.8 });
    return { stem, lab, mobs: [stem, c0, c1, lab], show };
  };

  // ---------------------------------------------------------------- the bar
  F.barScene = (ctx) => {
    const n = ctx.narrow, ui = ctx.uiScale, [c0, c1] = ORD.counter(n), bx = ORD.bartender(n), [X0, , X1] = ORD.box(n);
    const g = { stroke: K.muted, width: n ? 1.4 : 1.6 };
    const floor = Line([X0 + 0.1, 0], [X1 - 0.1, 0], Object.assign({ z: 3 }, g));
    const top = Line([c0 - 0.3, 4.2], [c1 + 0.3, 4.2], Object.assign({ z: 3 }, g, { width: n ? 2.2 : 2.6 }));
    const panel = new PathMob([[c0, 4.2], [c0, 0], [c1, 0], [c1, 4.2]], Object.assign({ z: 2, join: 'miter' }, g));
    const rail = Line([c0, 0.9], [c1, 0.9], Object.assign({ z: 2 }, g, { width: 1 }));
    // the bartender, behind the counter: head, shoulders, a bow tie
    const w = n ? 1.7 : 2;
    const head = new PathMob(Array.from({ length: 28 }, (_, i) => [bx + HR * Math.cos(2 * Math.PI * i / 28), 6.1 + HR * Math.sin(2 * Math.PI * i / 28)]), { closed: true, stroke: K.text, width: w, z: 5 });
    const body = new PathMob([[bx - 1.0, 4.2], [bx - 0.95, 5.0], [bx - 0.6, 5.32], [bx - 0.17, 5.4], [bx - 0.17, 5.56]], { stroke: K.text, width: w, z: 5 });
    const body2 = new PathMob([[bx + 1.0, 4.2], [bx + 0.95, 5.0], [bx + 0.6, 5.32], [bx + 0.17, 5.4], [bx + 0.17, 5.56]], { stroke: K.text, width: w, z: 5 });
    const tie = new PathMob([[bx, 5.18], [bx - 0.34, 5.36], [bx - 0.34, 5.0], [bx, 5.18], [bx + 0.34, 5.36], [bx + 0.34, 5.0]], { closed: true, stroke: K.text, width: w * 0.8, z: 5, join: 'miter' });
    const hair = new PathMob([[bx - 0.42, 6.42], [bx - 0.12, 6.52], [bx + 0.1, 6.48], [bx + 0.44, 6.38]], { stroke: K.text, width: w * 0.8, z: 5 });
    // a glass at the far end of the counter
    const gx = c1 - 0.55;
    const glass = new PathMob([[gx - 0.22, 4.22], [gx - 0.3, 4.95], [gx + 0.3, 4.95], [gx + 0.22, 4.22]], { stroke: K.text, width: w * 0.8, z: 3 });
    const bartender = [head, hair, body, body2, tie];
    void ui;
    return { floor, counter: [top, panel, rail], bartender, glass, mobs: [floor, top, panel, rail, ...bartender, glass] };
  };
  F.drawBar = (scene) => LaggedStart([
    AnimGroup([Create(scene.floor, { runTime: 1 }), LaggedStart(scene.counter.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.2 })]),
    LaggedStart([...scene.bartender, scene.glass].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }),
  ], { lagRatio: 0.5 });

  // the five customers; slot i stands at xs[i]
  F.customers = (ctx) => {
    const xs = ORD.xs(ctx.narrow);
    return ORD.HEIGHTS.map((h, i) => F.person(ctx, { x: xs[i], y0: 0, h }, { id: ORD.IDS[i] }));
  };

  // ---------------------------------------------------------------- bars and blocks
  // st = { x, y0, h, w }: an outlined rectangle with a light fill in its color; label (KaTeX) on top, or none
  F.bar = (ctx, st, color, label, o = {}) => {
    const r = new PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { closed: true, stroke: color, width: ctx.narrow ? 2 : 2.4, z: o.z ?? 8, join: 'miter', dash: o.dash || null,
      style: { fill: color, fillOpacity: o.fill ?? 0.25 } });
    r.addUpdater((m) => { const x0 = st.x - st.w / 2, x1 = st.x + st.w / 2, y0 = st.y0 || 0, y1 = y0 + Math.max(0, st.h); m.pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; });
    const b = { st, rect: r, mobs: [r] };
    if (label) {
      const side = o.side || 'top';
      const at = side === 'top' ? () => [st.x, (st.y0 || 0) + st.h] : side === 'right' ? () => [st.x + st.w / 2, (st.y0 || 0) + st.h / 2] : side === 'left' ? () => [st.x - st.w / 2, (st.y0 || 0) + st.h / 2] : () => [st.x, (st.y0 || 0) + st.h / 2];
      const ui = ctx.uiScale;
      b.lab = new Label(label, { at, dy: side === 'top' ? -15 * ui : 0, dx: side === 'right' ? 16 * ui : side === 'left' ? -16 * ui : 0, align: side === 'right' ? 'left' : side === 'left' ? 'right' : 'center',
        size: o.size ?? (ctx.narrow ? 18 : 21), color: o.labelColor || color, z: 20 });
      b.mobs.push(b.lab);
    }
    b.show = (runTime = 0.8) => AnimGroup([Create(r, { runTime }), b.lab ? Write(b.lab, { runTime: 0.5 }) : null]);
    b.top = () => (st.y0 || 0) + st.h;
    return b;
  };
  // animate any numeric fields of a state object
  F.tweenSt = (st, to, o = {}) => {
    let from = null;
    return new Anim(Object.assign({ runTime: 1 }, o), {
      begin: () => { from = {}; for (const k in to) from[k] = st[k]; },
      update: (a) => { for (const k in to) st[k] = lerp(from[k], to[k], a); },
      finish: () => { for (const k in to) st[k] = to[k]; },
    });
  };
  // a dashed white level line at height y() between x0() and x1()
  F.level = (ctx, x0, x1, y, o = {}) => {
    const m = new PathMob([[0, 0], [1, 0]], { stroke: o.color || K.text, width: ctx.narrow ? 1.4 : 1.6, dash: '6 5', z: o.z ?? 11 });
    m.addUpdater((mm) => { mm.pts = [[x0(), y()], [x1(), y()]]; });
    return m;
  };
  // a white bracket from y0() to y1() at x(): the gap between two tops
  F.gapMark = (ctx, x, y0, y1, o = {}) => {
    const cap = 0.18, w = ctx.narrow ? 2 : 2.4, color = o.color || K.text;
    const mk = (fn) => { const m = new PathMob([[0, 0], [1, 0]], { stroke: color, width: w, z: 13 }); m.addUpdater((mm) => { mm.pts = fn(); }); return m; };
    const stem = mk(() => [[x(), y0()], [x(), y1()]]);
    const a = mk(() => [[x() - cap, y0()], [x() + cap, y0()]]);
    const b = mk(() => [[x() - cap, y1()], [x() + cap, y1()]]);
    return { stem, mobs: [stem, a, b], show: () => AnimGroup([Create(stem, { runTime: 0.6 }), Create(a, { runTime: 0.3 }), Create(b, { runTime: 0.3 })]) };
  };

  // ---------------------------------------------------------------- the teaser: two watchers and a flying saucer
  F.watcher = (ctx, x, s = 0.5) => {
    const pts = F.personPts(0, 0, 3.6).map((p) => [x + p[0] * s, p[1] * s]);
    return new PathMob(pts, { closed: true, stroke: K.text, width: ctx.narrow ? 1.5 : 1.8, z: 8 });
  };
  F.saucerPts = (cx, cy) => {
    const pts = [];
    for (let i = 0; i <= 32; i++) { const t = Math.PI * 2 * i / 32; pts.push([cx + 1.3 * Math.cos(t), cy + 0.32 * Math.sin(t)]); }
    return pts;
  };
  F.domePts = (cx, cy) => {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI * i / 16; pts.push([cx + 0.62 * Math.cos(t), cy + 0.2 + 0.5 * Math.sin(t)]); }
    return pts;
  };

  root.FIG = F;
})(window);
