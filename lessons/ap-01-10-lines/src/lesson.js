// "Lines": the opening quote, then the beats, written for someone meeting the ideas for the first time: a pool filling at a
// steady rate draws a straight line, slope is rise over run and the same between any two points, a point and a slope pin a
// line down (point-slope, slope-intercept and general forms say the same thing), and slopes tell parallel and perpendicular
// lines apart. One idea per beat, a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (pool) resets it, so replaying the
// beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white the first line, its points and settled results; gold the run and everything across
// (x − x₁, the x-intercept, a in x = a, the time t); pink the rise and everything up (y − y₁, the y-intercept b, b in y = b, the
// depth); a slope read off a triangle has a pink top and a gold bottom, a slope given as one number is white; lavender a second
// line on the same plane; gray copies, the tempting wrong line, notes and the grid. In perp-turn the turned triangle keeps its
// side colors on purpose: the old gold run stands up and the old pink rise lies down. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate, Transform } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W, X = FIG.ex, PL = FIG.pool;
  const S = {};
  const beats = [];
  // a caption never starts a line with "=": the space before each " = " outside $…$ is a no-break space
  const nb = (t) => (typeof t === 'string' ? t.split('$').map((x, i) => (i % 2 ? x : x.replace(/ = /g, '\u00a0= '))).join('$') : t);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: nb(guide.learn) }), run });
  const say = (ctx, text, short) => ctx.say(nb(text), short);
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  // fade out everything on stage except `keep` (the plane)
  async function wipeBut(ctx, keep = [], runTime = 0.5) {
    const k = new Set([keep].flat(Infinity).filter(Boolean));
    const list = ctx.scene.mobs.filter((m) => !k.has(m));
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) ctx.scene.remove(m);
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  // every exponent violet: ^{…} and ^n become ^{\textcolor{violet}{…}}
  const ex = (t) => t.replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  // a slope read off a triangle: pink rise over gold run
  const rr = (rise, run, f = '\\dfrac') => `${f}{${pink(rise)}}{${gold(run)}}`;
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const wt = (text, at, size, color = K.text, o = {}) => Text(text, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['rise', 'run', 'b', 'x − x₁', 'y − y₁', '1.5', '−1', 't', 'y'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // equation lines; every line (a replace's new one too) goes on a black ground (class ap-eq), so the plane's grid lines and
  // numbers never run through it, and carries ap-eqline (tests count the lines on screen). CH10.eqs takes no class, so a hidden
  // HUD mob gives each line the classes as it comes on stage.
  const classed = (ctx, q) => {
    const g = E.Poly([[0, 0], [0, 0]], { space: 'hud', stroke: 'none', opacity: 0 });
    g.addUpdater(() => {
      for (const id of q.rows()) {
        const l = q.line(id);
        if (!l || l.cls) continue;
        l.cls = 'ap-eq ap-eqline';
        if (l.el) l.el.classList.add('ap-eq', 'ap-eqline');
      }
    });
    ctx.scene.add(g);
    return q;
  };
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => classed(ctx, CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o)));
  const topEqs = (ctx, o = {}) => classed(ctx, CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, maxNarrow: 3, offset: { top: () => 0.22 * ctx.size.h } }, o)));
  // a new line written from other lines or labels: its glyphs fly in from them (the sources stay)
  const fromLine = (eq, id, tex, extra, o = {}) => Succession([
    eq.add('\\,', { id, runTime: 0.01 }).anim,
    eq.replace(id, tex, { extra: [extra].flat(), key: o.key || [], runTime: o.runTime ?? 1.2 }),
  ]);
  // a readout whose rows sit on a black ground too (on a phone the plane's y-axis runs up behind it)
  const readoutOf = (ctx, rows, o = {}) => {
    const R = CH10.readout(ctx.scene, rows, Object.assign({ size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' }, o));
    const g = E.Poly([[0, 0], [0, 0]], { space: 'hud', stroke: 'none', opacity: 0 });
    g.addUpdater(() => {
      for (const l of R.mobs) {
        if (!(l instanceof E.Label) || l.cls) continue;
        l.cls = 'ap-eq';
        if (l.el) l.el.classList.add('ap-eq');
      }
    });
    ctx.scene.add(g);
    return R;
  };
  // a card at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => tagCard(CH10.card(ctx.scene, { name: c.name, text: c.text }, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }));
  // A card's frame and words carry data-card: the tests hold the card's place clear of the Back and Continue zones, while how its
  // words fit inside it (a long name, a formula wider than the card) is the kit's to settle
  const tagCard = (card) => { for (const m of card.mobs) m.attrs = Object.assign({}, m.attrs, { 'data-card': m === card.mobs[0] ? 'frame' : 'text' }); return card; };
  // beside a figure: on a wide stage the card sits bottom right, under the equation column and as wide as it, so the figure keeps
  // its size; on a phone it goes under the figure (the equation lines hold the top). cardIns is what the figure must keep clear.
  const sideCard = (ctx, c) => (ctx.narrow ? cardOf(ctx, c, true)
    : tagCard(CH10.card(ctx.scene, c, { place: 'bottom', width: 300, offset: { x: () => (ctx.size.w - ctx.insets.left - ctx.insets.right - 300 * ctx.uiScale) / 2 - 8 * ctx.uiScale } })));
  const cardIns = (ctx, card) => (ctx.narrow ? card.inset() : {});
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30, cls: 'ap-eq' });
  const anim = (runTime, update, rateFunc = E.rate.smooth) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // a guess's boxes
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }
  // an equation written top left of the plane, on a black ground (class ap-eq), for a beat whose figure needs the width
  const eqSize = (ctx) => (ctx.narrow ? 20 : 26);
  const eqTopIns = (ctx) => ({ top: Math.round(eqSize(ctx) * 1.9 * ctx.uiScale) });
  const eqTop = (ctx, tex) => new Label(tex, { space: 'hud', at: [ctx.insets.left + 14, ctx.insets.top + 6], align: 'left', valign: 'top', size: eqSize(ctx), color: K.text, z: 30, cls: 'ap-eq' });
  // the world rectangle the stage shows now
  const view = (ctx) => {
    const c = ctx.scene.cam, a = c.toWorld([0, 0]), b = c.toWorld([ctx.size.w, ctx.size.h]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  const fig = (m, name) => { m.attrs = Object.assign({}, m.attrs || {}, { 'data-fig': name }); if (m.el) m.el.setAttribute('data-fig', name); return m; };

  // ---------------------------------------------------------------- figure parts
  const dot = (p, color = K.text, r = 5) => FIG_dot(p, color, r);
  const FIG_dot = (p, color, r) => new E.Dot(typeof p === 'function' ? p() : p, { r, style: { fill: color, stroke: 'none', width: 0 }, z: 12 });
  const liveDot = (p, color = K.text, r = 6) => { const d = FIG_dot(p(), color, r); d.addUpdater((m) => { m.p = p(); }); return d; };
  const seg = (p, q, color = K.text, o = {}) => E.Line(p, q, Object.assign({ stroke: color, width: 2.5, z: 8 }, o));
  // a point's name, on a black ground: dir 'ul' | 'ur' | 'dl' | 'dr' | 'l' | 'r' (screen side of the dot)
  const name = (ctx, tex, p, dir = 'ul', color = K.text, size) => {
    const u = ctx.uiScale, s = size || sz(ctx, 18, 15);
    const dx = { ul: -8, dl: -8, l: -10, ur: 8, dr: 8, r: 10, u: 0 }[dir] * u, dy = { ul: -13, ur: -13, dl: 13, dr: 13, l: 0, r: 0, u: -16 }[dir] * u;
    return wl(tex, p, s, color, { align: dir === 'u' ? 'center' : dir.includes('l') ? 'right' : 'left', dx, dy, cls: 'ap-eq' });
  };
  // On an upright phone a point's name near the side of a figure can run under the Back or Continue zone (most of all in teaching
  // mode, where the type is a quarter larger). roomFor(ctx, box, extra, names) -> the insets to frame box with: extra, plus as
  // much on the left or right as it takes for each name ([tex, p, dir, size?], placed as name() places it) to end 4 px clear of
  // the zones once the box is framed. Off a phone it is extra.
  const DX = { ul: -8, dl: -8, l: -10, ur: 8, dr: 8, r: 10, u: 0 };
  const roomFor = (ctx, box, extra, names) => {
    if (!ctx.narrow) return extra;
    const u = ctx.uiScale, sc = ctx.scene, lo = ctx.insets.left + 4, hi = ctx.size.w - ctx.insets.right - 4;
    const ws = names.map(([tex, , , size]) => W.measure(tex, { tex: true, size: (size || sz(ctx, 18, 15)) * u }).w);
    let add = { left: 0, right: 0 };
    for (let it = 0; it < 8; it++) {
      const f = sc.cam.fit(box, sc.size, sc.fitOpts({ insets: side(ctx, ins(extra, add)), pad: pad(ctx) }));
      let needL = 0, needR = 0;
      names.forEach(([, p, dir], k) => {
        const x = f.ox + (p[0] - f.cx) * f.s + DX[dir] * u, w = ws[k];
        // the text of a name on its black ground (ap-eq: 8 px padding and -8 px margin a side) sits 8 px left of where it would
        // be centered, and 16 px left of its anchor when right-aligned
        const [a, b] = dir === 'u' ? [x - w / 2 - 8, x + w / 2 - 8] : dir.includes('l') ? [x - w - 16, x - 16] : [x, x + w];
        needL = Math.max(needL, lo - a); needR = Math.max(needR, b - hi);
      });
      if (needL < 0.5 && needR < 0.5) break;
      add = { left: add.left + Math.max(0, Math.ceil(needL * 1.5)), right: add.right + Math.max(0, Math.ceil(needR * 1.5)) };
    }
    return ins(extra, add);
  };
  // a nonvertical line through p with slope m (AP.curve: y = m(x − x₁) + y₁), tagged data-fig="line"
  const lineOf = (ctx, p, m, color = K.text, o = {}) => { const C = AP.curve(ctx.scene, FIG.lin, Object.assign({ params: FIG.linParams(p, m), color, width: 2.5 }, o)); fig(C.mobs[0], o.figName || 'line'); return C; };
  // a vertical (or horizontal) line across the whole view
  const vLine = (ctx, x, color = K.text, o = {}) => { const m = seg([x, 0], [x, 1], color, Object.assign({ z: 5 }, o)); m.addUpdater(() => { const v = view(ctx); m.pts = [[x, v[1] - 1], [x, v[3] + 1]]; }); return fig(m, 'line'); };
  const hLine = (ctx, y, color = K.text, o = {}) => { const m = seg([0, y], [1, y], color, Object.assign({ z: 5 }, o)); m.addUpdater(() => { const v = view(ctx); m.pts = [[v[0] - 1, y], [v[2] + 1, y]]; }); return fig(m, 'line'); };
  // the line through the origin at heading () => deg (the turning line of the perpendicular beats)
  const turnLine = (deg, color) => { const m = seg([0, 0], [1, 0], color, { z: 5 }); m.addUpdater(() => { m.pts = FIG.turnLine(deg()); }); return fig(m, 'line'); };
  // the slope triangle from p to q: the gold run across, then the pink rise (CH17.legs)
  const legsOf = (ctx, p, q, o = {}) => CH17.legs(ctx.scene, p, q, Object.assign({ colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, size: 20, z: 9 }, o));
  // the plane stays from beat to beat; made (and faded in) only when it is not on stage
  const planeOn = () => !!(S.pl && S.pl.mobs[0].scene);
  const planeKeep = () => (planeOn() ? S.pl.mobs : []);
  const plane = (ctx) => { if (planeOn()) return E.Wait(0.01); S.pl = AP.plane(ctx.scene); return S.pl.show({ runTime: 0.6 }); };
  const toColor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().map((m) => Transform(m, m instanceof Label ? { color } : { stroke: color }, { runTime })));
  // a right-angle mark where lines with directions d1 and d2 meet at c (a square 12 px on a side)
  const rightMark = (ctx, c, d1, d2, color) => {
    const n = (d) => { const L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; }, a = n(d1), b = n(d2);
    const m = E.Poly([c, c, c], { stroke: color, width: 2, z: 9 });
    m.addUpdater(() => { const s = px(ctx, 12); m.pts = [[c[0] + s * a[0], c[1] + s * a[1]], [c[0] + s * (a[0] + b[0]), c[1] + s * (a[1] + b[1])], [c[0] + s * b[0], c[1] + s * b[1]]]; });
    return fig(m, 'right');
  };
  // the pool plane's axis names, at the box's edges, in the colors of their variables (shorter on a phone)
  const axisNames = (ctx, box) => {
    const s = sz(ctx, 17, 14), u = ctx.uiScale;
    return [wt(ctx.narrow ? 't (h)' : 't (hours)', [box[2], 0], s, K.gold, { align: 'right', dy: -14 * u, cls: 'ap-eq' }),
      wt(ctx.narrow ? 'y (ft)' : 'y (feet)', [0, box[3]], s, K.pink, { align: 'left', valign: 'top', dx: 8 * u, cls: 'ap-eq' })];
  };

  // ================================================================== the hook: a pool filled by a hose
  const POOL_LEARN = 'A hose is filling a pool. Two hours after it was turned on, the water is 3 feet deep; at six hours, 6 feet. It rises at a steady rate.';
  // the pool from the side: walls, water, its surface, our hose, a gauge on the right wall and the level (pink) with its depth
  function poolOf(ctx) {
    const ns = sz(ctx, 14, 12), d = () => FIG.depth(S.t);
    const walls = E.Poly([[0, PL.h], [0, 0], [PL.w, 0], [PL.w, PL.h]], { stroke: K.text, width: 2, z: 6 });
    const water = E.Poly([[0, 0], [PL.w, 0], [PL.w, 1], [0, 1]], { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.15, z: 3 });
    water.addUpdater((m) => { m.pts = [[0, 0], [PL.w, 0], [PL.w, d()], [0, d()]]; });
    const surf = seg([0, 1], [PL.w, 1], K.text, { width: 2, z: 4 });
    surf.addUpdater((m) => { m.pts = [[0, d()], [PL.w, d()]]; });
    const hose = E.Poly([[-1.6, 1], [-1.6, 8.9], [-0.3, 9.4], [0.5, 9.2], [0.5, 8.6]], { stroke: K.text, width: 2.5, z: 6 });
    const ticks = [], tl = [];
    for (let y = 0; y <= PL.h; y++) { ticks.push(seg([PL.w, y], [PL.w + 0.35, y], K.muted, { width: 1.5, z: 5 })); if (!ctx.narrow || y % 2 === 0) tl.push(wl(`${y}`, [PL.w + 0.55, y], ns, K.muted, { align: 'left' })); }
    const lvl = seg([PL.w - 0.6, 1], [PL.w + 0.45, 1], K.pink, { width: 3, z: 8 });
    lvl.addUpdater((m) => { m.pts = [[PL.w - 0.6, d()], [PL.w + 0.45, d()]]; });
    const lvlL = wl('3\\text{ ft}', [PL.w - 0.8, 1], sz(ctx, 18, 14), K.pink, { align: 'right', cls: 'ap-eq' });
    lvlL.addUpdater((m) => { m.at = [PL.w - 0.8, d()]; m.setContent(`${Math.round(d() * 10) / 10}\\text{ ft}`); });
    const R = { walls, water, surf, hose, ticks, tl, lvl, lvlL, mobs: [walls, water, surf, hose, ...ticks, ...tl, lvl, lvlL] };
    R.show = () => Succession([
      AnimGroup([Create(walls, { runTime: 0.8 }), Create(hose, { runTime: 0.8 }), LaggedStart(ticks.map((t) => Create(t, { runTime: 0.2 })), { lagRatio: 0.1 }), FadeIn(tl, { runTime: 0.6 })]),
      AnimGroup([FadeIn(water, { runTime: 0.6 }), Create(surf, { runTime: 0.6 }), Create(lvl, { runTime: 0.4 }), Write(lvlL, { runTime: 0.4 })]),
    ]);
    return R;
  }
  // a reading kept on the gauge: a pink tick at the depth and the gold time beside the gauge's numbers
  const reading = (ctx, t) => {
    const y = FIG.depth(t);
    return [seg([PL.w, y], [PL.w + 0.45, y], K.pink, { width: 3, z: 7 }), wl(`${t}\\text{ h}`, [PL.w + 1.5, y], sz(ctx, 16, 13), K.gold, { align: 'left', cls: 'ap-eq' })];
  };
  const clockOf = (ctx) => readoutOf(ctx, [{ id: 't', tex: 't', value: () => `${Math.round(S.t * 10) / 10}\\ \\text{h}`, color: K.gold }],
    { size: ctx.narrow ? 18 : 22, place: ctx.narrow ? 'bottom' : 'right', offset: { bottom: () => S.optBottom || 0 } });

  beat('pool', {
    learn: POOL_LEARN,
    teach: 'Watch the water rise as time runs.',
    ask: 'What does the picture show?',
    answer: 'A pool filling at a steady rate: 3 ft deep at 2 hours, 6 ft deep at 6 hours after the hose was turned on.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    S.t = PL.t0;
    S.optBottom = 0;
    S.clock = clockOf(ctx);
    camNow(ctx, WD.pool, S.clock.inset());
    S.pool = poolOf(ctx);
    await ctx.play(AnimGroup([S.pool.show(), Succession([E.Wait(0.8), S.clock.show()])]));
    S.r2 = reading(ctx, 2);
    await ctx.play(AnimGroup([Create(S.r2[0], { runTime: 0.3 }), Write(S.r2[1], { runTime: 0.4 })]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(anim(3, (t) => { S.t = PL.t0 + (PL.t1 - PL.t0) * t; }, E.rate.linear));
    S.r6 = reading(ctx, 6);
    await ctx.play(AnimGroup([Create(S.r6[0], { runTime: 0.3 }), Write(S.r6[1], { runTime: 0.4 })]));
  });

  const DEPTH = [{ id: 'd15', text: '1.5 feet' }, { id: 'd1', text: '1 foot' }, { id: 'd0', text: '0 feet: it was empty' }];
  beat('pool-guess', {
    learn: 'How deep was the water when the hose was turned on?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How deep was the water at time 0?',
    answer: 'Held until the end of the lesson: 1.5 ft, the y-intercept of the line through (2, 3) and (6, 6).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.pW = options(ctx, DEPTH));
    S.optBottom = ctx.narrow ? w.inset().bottom : 0;
    await ctx.play(cam(ctx, WD.pool, ins(S.clock.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.pGuess = await ctx.ask(w, { default: 'd15' });
    say(ctx, 'Saved. A steady rate draws a straight line; we\'ll learn to read lines, then check.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== slope
  // the pool's plane: axis names, P(2, 3) and Q(6, 6) with their names
  function poolPoints(ctx) {
    S.P = dot(PL.P); S.Q = dot(PL.Q);
    S.Pn = name(ctx, '(2,\\ 3)', PL.P, 'ul'); S.Qn = name(ctx, '(6,\\ 6)', PL.Q, 'ul');
    return AnimGroup([FadeIn([S.P, S.Q], { runTime: 0.4 }), Write(S.Pn, { runTime: 0.4 }), Write(S.Qn, { runTime: 0.4 })]);
  }
  beat('plot', {
    learn: 'Put time across and depth up. A steady rate means equal times add equal depths, so the readings lie on a straight line.',
    teach: 'Find the two readings on the grid.',
    ask: 'Why are the readings on a straight line?',
    answer: 'The depth rises at a steady rate: every hour adds the same depth, so the graph of depth against time is a straight line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('time'), TP('depth')]);
    ctx.say();
    S.pl = AP.plane(ctx.scene);
    S.names = axisNames(ctx, WD.plane);
    await ctx.play(AnimGroup([S.pW.hide(), S.clock.hide(), FIG.fade([S.pool.mobs, S.r2, S.r6], 0.8), S.pl.show({ runTime: 1.2 }), cam(ctx, WD.plane, undefined, 1.4)]));
    await ctx.play(LaggedStart(S.names.map((n) => Write(n, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(poolPoints(ctx));
    S.pq = fig(seg(PL.P, PL.Q, K.text, { z: 6 }), 'segment');
    await ctx.play(Create(S.pq, { runTime: 0.8 }));
  });

  beat('run-rise', {
    learn: 'From P to Q we move 4 hours across, the run, and the water rises 3 feet, the rise. Their ratio says how steep the line is.',
    teach: 'Follow the gold run, then pink rise.',
    ask: 'What are the run and the rise from P to Q?',
    answer: 'The run is 6 − 2 = 4 (hours across) and the rise is 6 − 3 = 3 (feet up).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('run'), TP('rise')]);
    ctx.say();
    S.L = legsOf(ctx, PL.P, PL.Q);
    await ctx.play(S.L.show({ runTime: 0.9, lag: 0.9 }));
  });

  const CARD_SLOPE = { name: 'Slope', text: 'The slope of the line through ${(x_1, y_1)}$ and ${(x_2, y_2)},$ ${x_1 \\ne x_2},$ is ${m = \\tfrac{y_2 - y_1}{x_2 - x_1}}$: rise over run. Any two points of the line give the same slope. A vertical line has no slope.' };
  beat('slope-formula', {
    learn: 'Slope is rise over run: $m = \\tfrac{y_2 - y_1}{x_2 - x_1} = \\tfrac{3}{4}$. The water rises $\\tfrac{3}{4}$ foot, 0.75 ft, each hour.',
    teach: 'Read the card.',
    ask: 'What is the slope of the line through (2, 3) and (6, 6), and what does it mean here?',
    answer: '3/4: the change in y over the change in t. The depth grows 0.75 ft per hour.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('run'), TP('rise')]);
    ctx.say();
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, WD.plane, S.eq.inset(), 0.6));
    await ctx.play(S.eq.add(`m = ${rr('y_2 - y_1', 'x_2 - x_1')}`, { id: 'f' }).anim);
    await ctx.play(fromLine(S.eq, 'n', `m = ${rr('6 - 3', '6 - 2')}`, [S.Pn, S.Qn], { runTime: 1.3 }));
    await ctx.play(S.eq.replace('n', `m = ${rr('6 - 3', '6 - 2')} = ${blue('\\dfrac{3}{4}')}`, { key: [[`m = ${rr('6 - 3', '6 - 2')}`, `m = ${rr('6 - 3', '6 - 2')}`]], runTime: 1 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.4);
    await ctx.play(S.eq.replace('n', `m = ${rr('6 - 3', '6 - 2')} = \\dfrac{3}{4}`, { runTime: 0.5 }));
    await ctx.play(S.eq.note('0.75\\text{ ft per hour}', { id: 'note', near: 'n' }).anim);
    const card = sideCard(ctx, CARD_SLOPE);
    await ctx.play(AnimGroup([cam(ctx, WD.plane, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const SLOPE = [{ id: 'r', text: '-\\tfrac{1}{2}', tex: true }, { id: 'w1', text: '-2', tex: true }, { id: 'w2', text: '\\tfrac{1}{2}', tex: true }];
  const SLOPE_SAY = {
    r: 'Right: the rise is 1 − 4 = −3 and the run 4 − (−2) = 6, so $\\tfrac{-3}{6} = -\\tfrac{1}{2}$. A negative slope falls to the right.',
    w1: 'That\'s run over rise. Slope is rise over run: −3 over 6, which is $-\\tfrac{1}{2}$.',
    w2: 'The line falls from A to B: the rise is 1 − 4 = −3, so the slope is $-\\tfrac{1}{2}$, negative.',
  };
  const abParts = (ctx) => {
    const { A, B } = X.AB;
    S.A = dot(A); S.An = name(ctx, 'A(-2,\\ 4)', A, ctx.narrow ? 'u' : 'ul');
    S.ab = lineOf(ctx, A, -0.5);
  };
  beat('slope-guess', {
    learn: 'What is the slope of the line through A(−2, 4) and B(4, 1)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the slope through A(−2, 4) and B(4, 1)?',
    answer: '−1/2: rise 1 − 4 = −3 over run 4 − (−2) = 6. The legs draw: 6 across (gold), 3 down (pink).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = options(ctx, SLOPE, { layout: 'row' });
    const abNames = [['A(-2,\\ 4)', X.AB.A, ctx.narrow ? 'u' : 'ul'], ['B(4,\\ 1)', X.AB.B, 'ur']];
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.ab, roomFor(ctx, WD.ab, { bottom: w.inset().bottom }, abNames), 0.8)]));
    abParts(ctx);
    S.B = dot(X.AB.B); S.Bn = name(ctx, 'B(4,\\ 1)', X.AB.B, 'ur');
    await ctx.play(AnimGroup([S.ab.show({ runTime: 1 }), FadeIn([S.A, S.B], { runTime: 0.4 }), Write(S.An, { runTime: 0.4 }), Write(S.Bn, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, SLOPE_SAY[g] || SLOPE_SAY.r, 'Rise −3 over run 6: −1/2.');
    await ctx.play(w.reveal('r'));
    S.L = legsOf(ctx, X.AB.A, X.AB.B);
    await ctx.play(S.L.show({ runTime: 0.8, lag: 0.9 }));
  });

  beat('any-two', {
    learn: 'Any two points give the same slope: smaller triangles are scaled copies, so rise over run stays $-\\tfrac{1}{2}$. That\'s what straight means.',
    teach: 'Watch the slope as the point slides.',
    ask: 'Why does any pair of points on a line give the same slope?',
    answer: 'The slope triangles of one line are similar (same angles), so their sides keep one ratio: rise over run is the same for every pair.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('run'), TP('rise')]);
    ctx.say();
    const { A, B, slides } = X.AB;
    S.bx = B[0];
    const Bp = () => [S.bx, FIG.lineAt(A, -0.5)(S.bx)];
    const run = () => Bp()[0] - A[0], rise = () => Bp()[1] - A[1];
    S.ro = readoutOf(ctx, [
      { id: 'run', tex: '\\text{run}', value: run, color: K.gold, dp: 2 },
      { id: 'rise', tex: '\\text{rise}', value: rise, color: K.pink, dp: 2 },
      { id: 'slope', tex: '\\text{slope}', value: () => rise() / run(), color: K.text, frac: true },
    ]);
    // the live triangle takes the place of the fixed one; a gray copy of the big triangle stays behind
    const Bd = liveDot(Bp, K.text, 5), Bn = wl('B', [0, 0], sz(ctx, 18, 15), K.text, { align: 'right', dx: -8 * ctx.uiScale, dy: 14 * ctx.uiScale, cls: 'ap-eq' });
    Bn.addUpdater((m) => { m.at = Bp(); });
    const big = fig(E.Poly([A, [B[0], A[1]], B], { closed: true, stroke: K.muted, width: 2, dash: '6 5', z: 4 }), 'copy');
    ctx.scene.add(Bd);
    const L = legsOf(ctx, A, Bp);
    await ctx.play(AnimGroup([FIG.fade([S.L.mobs, S.B, S.Bn], 0.3), FadeIn(Bn, { runTime: 0.3 }), L.show({ runTime: 0.01 }), cam(ctx, WD.ab, S.ro.inset(), 0.6), S.ro.show()]));
    await ctx.play(Create(big, { runTime: 0.5 }));
    const note = wt('similar triangles', [1, -1], sz(ctx, 16, 13), K.muted, { cls: 'ap-eq' });
    for (const [k, q] of slides.entries()) {
      await ctx.play(anim(1.6, ((x0) => (t) => { S.bx = x0 + (q[0] - x0) * t; })(S.bx)));
      if (k === 0) await ctx.play(Write(note, { runTime: 0.5 }));
      await ctx.play(S.ro.flash('slope'));
    }
  });

  // ================================================================== signs of slope
  beat('four-lines', {
    learn: 'Rising lines have positive slope, falling ones negative. A flat line rises 0: slope 0. A vertical line has run 0, so it has no slope.',
    teach: 'Read the slope next to each line.',
    ask: 'Why does a vertical line have no slope?',
    answer: 'Between two of its points the run is 0, and rise over 0 is not a number. A horizontal line has rise 0, so its slope is 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.four, undefined, 0.8)]));
    const ls = sz(ctx, 18, 15), f = X.four;
    const parts = [
      [lineOf(ctx, [0, 1], 1), name(ctx, 'm = 1', [3.2, 4.2], 'l', K.text, ls)],
      [lineOf(ctx, [0, 1], -2), name(ctx, 'm = -2', [2.2, -3.4], 'r', K.text, ls)],
      [lineOf(ctx, [0, 1], 0), name(ctx, 'm = 0', [4.6, 1], 'ul', K.text, ls)],
      [{ mobs: [vLine(ctx, f[3].x)] }, name(ctx, '\\text{no slope}', [-3, -3.4], 'r', K.text, ls)],
    ];
    for (const [ln, lab] of parts) {
      await ctx.play(AnimGroup([ln.show ? ln.show({ runTime: 0.8 }) : Create(ln.mobs[0], { runTime: 0.8 }), Succession([E.Wait(0.4), Write(lab, { runTime: 0.4 })])]));
    }
  });

  // ================================================================== equations of lines
  const CARD_PS = { name: 'Point-slope form', text: 'The line through ${(x_1, y_1)}$ with slope $m$ is ${y - y_1 = m(x - x_1)}.$' };
  beat('point-slope', {
    learn: 'A point (x, y) is on the line exactly when its slope with P₁ is m. Clear the fraction and you get y − y₁ = m(x − x₁).',
    teach: 'Watch the legs as P slides.',
    ask: 'Why is y − y₁ = m(x − x₁) an equation of the line?',
    answer: 'A point is on the line exactly when its slope with (x₁, y₁) is m; multiplying (y − y₁)/(x − x₁) = m by x − x₁ gives the equation, which (x₁, y₁) also satisfies.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x − x₁'), TP('y − y₁')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.ps, S.eq.inset(), 0.8)]));
    const { P1, m, xs } = X.ps, y = FIG.lineAt(P1, m);
    S.px = xs[0];
    const P = () => [S.px, y(S.px)];
    const ln = lineOf(ctx, P1, m);
    const p1n = name(ctx, 'P_1(1,\\ 1)', P1, 'dr');
    await ctx.play(AnimGroup([ln.show({ runTime: 1 }), FadeIn(dot(P1), { runTime: 0.4 }), Write(p1n, { runTime: 0.4 })]));
    const Pd = liveDot(P, K.text, 6), Pn = wl('(x,\\ y)', [0, 0], sz(ctx, 18, 15), K.text, { align: 'left', dx: 8 * ctx.uiScale, dy: -13 * ctx.uiScale, cls: 'ap-eq' });
    // the label keeps clear of the legs: above left while P is right of P₁, below right once it is left
    Pn.addUpdater((mm) => {
      const left = S.px < P1[0], u = ctx.uiScale;
      mm.at = P(); mm.align = left ? 'left' : 'right'; mm.dx = (left ? 8 : -8) * u; mm.dy = (left ? 14 : -13) * u;
    });
    const L = legsOf(ctx, P1, P, { labels: { run: gold('x - x_1'), rise: pink('y - y_1') }, size: 18 });
    await ctx.play(AnimGroup([FadeIn([Pd, Pn], { runTime: 0.4 }), L.show({ runTime: 0.7 })]));
    await ctx.play(anim(1.2, (t) => { S.px = xs[0] + (xs[1] - xs[0]) * t; }));
    await ctx.play(fromLine(S.eq, 'a', `${rr('y - y_1', 'x - x_1')} = m`, [L.rise.label, L.run.label], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'b', `${pink('y - y_1')} = m(${gold('x - x_1')})`, ['a'], { runTime: 1.3 }));
    await ctx.play(anim(2, (t) => { S.px = xs[1] + (xs[2] - xs[1]) * t; }));
    const card = sideCard(ctx, CARD_PS);
    await ctx.play(AnimGroup([cam(ctx, WD.ps, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  beat('sketch', {
    learn: 'Slope $-\\tfrac{1}{3}$ through (2, −3): from the point, 3 right and 1 down. In point-slope form, y + 3 = $-\\tfrac{1}{3}$(x − 2).',
    teach: 'Follow the steps from the point.',
    ask: 'Find and sketch the line through (2, −3) with slope −1/3.',
    answer: 'y + 3 = −⅓(x − 2). From (2, −3) go right 3 and down 1 to (5, −4); the line runs through both points.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.sketch, S.eq.inset(), 0.8)]));
    const { P, m, Q } = X.sketch;
    const pn = name(ctx, '(2,\\ -3)', P, 'dl');
    await ctx.play(AnimGroup([FadeIn(dot(P), { runTime: 0.4 }), Write(pn, { runTime: 0.4 })]));
    await ctx.play(S.eq.add(`${pink('y - y_1')} = m(${gold('x - x_1')})`, { id: 'a' }).anim);
    const L = legsOf(ctx, P, Q);
    await ctx.play(L.show({ runTime: 0.7, lag: 0.9 }));
    await ctx.play(AnimGroup([FadeIn(dot(Q), { runTime: 0.3 }), lineOf(ctx, P, m).show({ runTime: 1 })]));
    await ctx.play(fromLine(S.eq, 'b', `y - (-3) = -\\tfrac{1}{3}(x - 2)`, ['a', pn, L.run.label, L.rise.label], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'c', 'y + 3 = -\\tfrac{1}{3}(x - 2)', ['b'], { runTime: 1.2 }));
  });

  const TWO = [{ id: 'r', text: 'y - 1 = 2(x + 1)', tex: true }, { id: 'w1', text: 'y - 1 = 2(x - 1)', tex: true }, { id: 'w2', text: 'y - 1 = \\tfrac{1}{2}(x + 1)', tex: true }];
  const TWO_SAY = {
    r: 'Right: with the point (−1, 1), x − x₁ is x − (−1) = x + 1.',
    w1: 'x₁ is −1, so x − x₁ = x − (−1) = x + 1. Check: (2, 7) must fit, and 1 + 2(2 − 1) = 3, not 7.',
    w2: '$\\tfrac{1}{2}$ is run over rise. The slope is rise over run: $\\tfrac{6}{3} = 2$.',
  };
  beat('two-points-guess', {
    learn: 'The slope here is $\\tfrac{6}{3} = 2$. Which equation is the line through (−1, 1) and (2, 7)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is an equation of the line through (−1, 1) and (2, 7)?',
    answer: 'y − 1 = 2(x + 1): slope 6/3 = 2, and x − (−1) = x + 1. It simplifies to y = 2x + 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = (S.tW = options(ctx, TWO));
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.two, { bottom: w.inset().bottom }, 0.8)]));
    const { P, Q } = X.two;
    S.twoN = [name(ctx, '(-1,\\ 1)', P, 'ul'), name(ctx, '(2,\\ 7)', Q, 'ul')];
    await ctx.play(AnimGroup([FadeIn([dot(P), dot(Q)], { runTime: 0.4 }), ...S.twoN.map((n) => Write(n, { runTime: 0.4 }))]));
    S.twoL = legsOf(ctx, P, Q);
    await ctx.play(S.twoL.show({ runTime: 0.7, lag: 0.9 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, TWO_SAY[g] || TWO_SAY.r, 'x − (−1) is x + 1.');
    await ctx.play(w.reveal('r'));
  });

  beat('either-point', {
    learn: 'Use the other point and you get y − 7 = 2(x − 2). Different-looking, same line: both simplify to y = 2x + 3.',
    teach: 'Watch both equations become one.',
    ask: 'Does it matter which point you use in point-slope form?',
    answer: 'No: y − 1 = 2(x + 1) and y − 7 = 2(x − 2) both simplify to y = 2x + 3; they describe the same points.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([S.tW.hide(), cam(ctx, WD.two, S.eq.inset(), 0.6)]));
    await ctx.play(lineOf(ctx, X.two.P, 2).show({ runTime: 1 }));
    await ctx.play(fromLine(S.eq, 'a', 'y - 1 = 2(x + 1)', [S.twoN[0]], { runTime: 1 }));
    await ctx.play(fromLine(S.eq, 'b', 'y - 7 = 2(x - 2)', [S.twoN[1]], { runTime: 1 }));
    // distributing: arcs from the 2 to x and to the number, then the simplified line from them
    const arcs = (id, n) => [AP.sym.arrow(S.eq, { id, frag: '2', nth: n }, { id, frag: 'x', nth: 0 }, { bend: 0.4 }),
      AP.sym.arrow(S.eq, { id, frag: '2', nth: n }, { id, frag: id === 'a' ? '1' : '2', nth: id === 'a' ? 1 : n + 1 }, { bend: 0.4 })];
    const aa = arcs('a', 0);
    await ctx.play(LaggedStart(aa.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([...aa.map((a) => a.hide()), fromLine(S.eq, 'c', blue('y = 2x + 3'), ['a'], { runTime: 1.3 })]));
    await ctx.play(S.eq.replace('c', 'y = 2x + 3', { runTime: 0.5 }));
    const ab = arcs('b', 0);
    await ctx.play(LaggedStart(ab.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([...ab.map((a) => a.hide()), S.eq.replace('c', blue('y = 2x + 3'), { extra: ['b'], runTime: 1.3 })]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.4);
    await ctx.play(S.eq.replace('c', 'y = 2x + 3', { runTime: 0.6 }));
  });

  const CARD_SI = { name: 'Slope-intercept form', text: 'The line with slope $m$ that crosses the y-axis at ${(0, b)}$ is ${y = mx + b}.$' };
  beat('slope-intercept', {
    learn: 'Use the point where the line crosses the y-axis, (0, b): y − b = m(x − 0), so y = mx + b. Slope −2 and b = 5 give y = −2x + 5.',
    teach: 'Read the card.',
    ask: 'What is the line with slope −2 and y-intercept 5?',
    answer: 'y = −2x + 5: start at (0, 5); each step right goes 2 down. In y = mx + b, m is the slope and b the y-intercept.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('b')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    // the names (0, 5) left of the y-axis and the line's own; on an upright phone the line is named higher up (right of the
    // point (1.4, 2.2), under the slope triangle), where its name has room before the Continue zone
    const b0 = [0, X.si.b], lineAt = ctx.narrow ? [1.4, 2.2] : [3, -1];
    const siNames = [['(0,\\ 5)', b0, 'l'], ['y = -2x + 5', lineAt, 'r']];
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.si, roomFor(ctx, WD.si, S.eq.inset(), siNames), 0.8)]));
    const bd = dot(b0, K.pink, 6), bn = name(ctx, `(0,\\ ${pink('b')})`, b0, 'l');
    await ctx.play(AnimGroup([FadeIn(bd, { runTime: 0.4 }), Write(bn, { runTime: 0.4 })]));
    await ctx.play(fromLine(S.eq, 'a', `y - ${pink('b')} = m(x - 0)`, [bn], { runTime: 1.2 }));
    await ctx.play(fromLine(S.eq, 'b', `y - ${pink('b')} = mx`, ['a'], { runTime: 1.1 }));
    await ctx.play(fromLine(S.eq, 'c', `y = mx + ${pink('b')}`, ['b'], { key: [[pink('b'), pink('b')]], runTime: 1.3 }));
    const card = sideCard(ctx, CARD_SI);
    await ctx.play(AnimGroup([cam(ctx, WD.si, roomFor(ctx, WD.si, ins(S.eq.inset(), cardIns(ctx, card)), siNames), 0.6), card.show()]));
    // the line with slope −2 and b = 5
    const bn5 = name(ctx, `(0,\\ ${pink('5')})`, b0, 'l');
    await ctx.play(E.TransformMatchingTex(bn, bn5, { runTime: 0.8 }));
    const L = legsOf(ctx, b0, X.si.Q);
    await ctx.play(L.show({ runTime: 0.6, lag: 0.9 }));
    const ln = lineOf(ctx, b0, X.si.m);
    await ctx.play(ln.show({ runTime: 1 }));
    await ctx.play(Write(name(ctx, 'y = -2x + 5', lineAt, 'r'), { runTime: 0.5 }));
  });

  const READ = [{ id: 'r', text: 'm = -\\tfrac{3}{4},\\ b = 2', tex: true }, { id: 'w1', text: 'm = 3,\\ b = 8', tex: true }, { id: 'w2', text: 'm = \\tfrac{3}{4},\\ b = 2', tex: true }];
  const READ_SAY = {
    r: 'Right: solved for y it reads y = $-\\tfrac{3}{4}$x + 2.',
    w1: 'Read m and b only once the equation says y = mx + b. Solve for y first: y = $-\\tfrac{3}{4}$x + 2.',
    w2: 'Moving 3x to the other side makes it −3x: the slope is $-\\tfrac{3}{4}$.',
  };
  beat('read-guess', {
    learn: 'What are the slope and y-intercept of the line 4y + 3x = 8?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the slope and y-intercept of 4y + 3x = 8?',
    answer: 'm = −3/4 and b = 2: solving for y gives 4y = −3x + 8, then y = −¾x + 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('b')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add('4y + 3x = 8', { id: 'a' }).anim);
    const { w, g } = await ask(ctx, READ, 'r');
    say(ctx, READ_SAY[g] || READ_SAY.r, 'y = −3/4·x + 2: m = −3/4, b = 2.');
    await ctx.play(w.reveal('r'));
  });

  beat('solve-for-y', {
    learn: 'Solve for y: 4y = −3x + 8, then divide every term by 4: y = $-\\tfrac{3}{4}$x + 2. Start at (0, 2); go 4 right, 3 down.',
    teach: 'Watch 3x move over, then 4 divide.',
    ask: 'How do you find the slope and intercept of 4y + 3x = 8?',
    answer: 'Write it as y = mx + b: subtract 3x, divide by 4, y = −¾x + 2; the slope is −3/4 and the line crosses the y-axis at 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('b')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.read, S.eq.inset());
    await ctx.play(AnimGroup([plane(ctx), S.eq.add('4y + 3x = 8', { id: 'a' }).anim]));
    await ctx.play(fromLine(S.eq, 'b', '4y = -3x + 8', ['a'], { key: [['3x', '3x'], ['4y', '4y'], ['8', '8']], runTime: 1.3 }));
    const arcs = [AP.sym.arrow(S.eq, { id: 'b', frag: '4', nth: 0 }, { id: 'b', frag: '3x', nth: 0 }, { bend: 0.4 }),
      AP.sym.arrow(S.eq, { id: 'b', frag: '4', nth: 0 }, { id: 'b', frag: '8', nth: 0 }, { bend: 0.35 })];
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()), fromLine(S.eq, 'c', `y = -\\tfrac{3}{4}x + ${pink('2')}`, ['b'], { runTime: 1.3 })]));
    const b0 = [0, X.read.b];
    await ctx.play(AnimGroup([FadeIn(dot(b0, K.pink, 6), { runTime: 0.4 }), Write(name(ctx, `(0,\\ ${pink('2')})`, b0, 'dl'), { runTime: 0.4 })]));
    const L = legsOf(ctx, b0, X.read.Q);
    await ctx.play(L.show({ runTime: 0.6, lag: 0.9 }));
    await ctx.play(lineOf(ctx, b0, X.read.m).show({ runTime: 1 }));
  });

  // ================================================================== every line
  const VERT = [{ id: 'r', text: 'x = 4', tex: true }, { id: 'w1', text: 'y = 4', tex: true }, { id: 'w2', text: 'y = -1', tex: true }];
  const VERT_SAY = {
    r: 'Right: every point straight above or below (4, −1) has x = 4. Its y can be anything.',
    w1: 'On y = 4 every point has height 4: a horizontal line. On the vertical line it\'s x that stays 4.',
    w2: 'y = −1 is the horizontal line through the point. The vertical one keeps x fixed: x = 4.',
  };
  const CARD_VH = { name: 'Vertical and horizontal lines', text: 'The vertical line through ${(a, b)}$ is ${x = a}$ (it has no slope); the horizontal line through it is ${y = b}$ (slope 0).' };
  beat('vertical-guess', {
    learn: 'Which equation is the vertical line through (4, −1)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the vertical and horizontal lines through (4, −1)?',
    answer: 'x = 4 (every point has x = 4; no slope) and y = −1 (every point has y = −1; slope 0).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    const w = options(ctx, VERT, { layout: 'row' });
    camNow(ctx, WD.vert, { bottom: w.inset().bottom });
    const P = X.vert.P;
    await ctx.play(AnimGroup([plane(ctx), FadeIn(dot(P), { runTime: 0.4 }), Write(name(ctx, '(4,\\ -1)', P, 'dr'), { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, VERT_SAY[g] || VERT_SAY.r, 'Vertical: x = 4. Horizontal: y = −1.');
    await ctx.play(w.reveal('r'));
    const ls = sz(ctx, 18, 15);
    await ctx.play(AnimGroup([Create(vLine(ctx, 4), { runTime: 0.8 }), Succession([E.Wait(0.4), Write(name(ctx, gold('x = 4'), [4, 3.2], 'r', K.text, ls), { runTime: 0.4 })])]));
    await ctx.play(AnimGroup([Create(hLine(ctx, -1), { runTime: 0.8 }), Succession([E.Wait(0.4), Write(name(ctx, pink('y = -1'), [-2.6, -1], 'ur', K.text, ls), { runTime: 0.4 })])]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    const card = cardOf(ctx, CARD_VH);
    await ctx.play(AnimGroup([w.hide(), cam(ctx, WD.vert, card.inset(), 0.6), card.show()]));
  });

  const GEN_STACK = 196; // the lines of "general" on a phone, top of the first to the bottom of the last one's tags
  const CARD_GEN = { name: 'General equation of a line', text: 'Every line is the graph of an equation ${Ax + By + C = 0},$ with $A$ and $B$ not both 0, and every such graph is a line. ${B = 0}$ gives a vertical line.' };
  beat('general', {
    learn: 'Move every term to one side: y = −2x + 5 becomes 2x + y − 5 = 0, the form Ax + By + C = 0. A vertical line fits too, with B = 0.',
    teach: 'Read the card.',
    ask: 'Why is Ax + By + C = 0 called the general equation of a line?',
    answer: 'Every line, vertical ones included, has an equation of this form, and every such equation (A, B not both 0) has a line as its graph; y = mx + b cannot write a vertical line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    // the card takes the bottom, so on a wide (short) stage the lines start higher. On a phone they start a fifth of the way
    // down, or higher where the card is tall (teaching mode on a 360 px phone), so that the three lines and the A, B, C tags
    // under the last (GEN_STACK stage px at uiScale 1) end 20 px (at uiScale 1) above the card
    const card = cardOf(ctx, CARD_GEN, true);
    const genTop = () => {
      if (!ctx.narrow) return 0.07 * ctx.size.h;
      const u = ctx.uiScale, free = card.rect().y - ctx.scene.baseInsets.top - (8 + GEN_STACK) * u;
      return Math.min(0.2 * ctx.size.h, Math.max(0, free - 20 * u));
    };
    S.eq = topEqs(ctx, { gap: ctx.narrow ? 34 : 36, size: ctx.narrow ? 24 : 28, offset: { top: genTop } });
    await ctx.play(S.eq.add('y = -2x + 5', { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', '2x + y - 5 = 0', ['a'], { key: [['2x', '2x'], ['5', '5']], runTime: 1.3 }));
    // gray tags A, B, C under the coefficients' terms
    const tag = (id, from, to, t) => AP.sym.brace(S.eq, id, from, to, { side: 'below', color: K.muted, label: t, size: 15 });
    const tb = [tag('b', ['2', 0], ['x', 0], 'A'), tag('b', ['y', 0], ['y', 0], 'B'), tag('b', ['−', 0], ['5', 0], 'C')];
    await ctx.play(LaggedStart(tb.map((t) => t.show()), { lagRatio: 0.3 }));
    await ctx.play(S.eq.add('x = 4', { id: 'c' }).anim);
    await ctx.play(S.eq.replace('c', `x = 4\\!:\\quad x ${gray('+ 0y')} - 4 = 0`, { key: [['x = 4', 'x = 4']], runTime: 1.3 }));
    const tc = [tag('c', ['x', 1], ['x', 1], 'A'), tag('c', ['0', 0], ['y', 0], 'B'), tag('c', ['−', 0], ['4', 1], 'C')];
    await ctx.play(LaggedStart(tc.map((t) => t.show()), { lagRatio: 0.3 }));
    await ctx.play(card.show());
  });

  const ICPT = [{ id: 'x5', text: '(5,\\ 0)', tex: true }, { id: 'x10', text: '(10,\\ 0)', tex: true }, { id: 'xm2', text: '(-2,\\ 0)', tex: true }];
  const ICPT_SAY = {
    x5: 'Right: on the x-axis y = 0, so 2x − 10 = 0 and x = 5.',
    x10: 'Set y = 0: 2x − 10 = 0 gives 2x = 10, and x = 5.',
    xm2: '−2 is where it crosses the y-axis, at (0, −2). The x-axis crossing has y = 0: x = 5.',
  };
  beat('intercepts-guess', {
    learn: 'Where does the line 2x − 5y − 10 = 0 cross the x-axis?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the intercepts of 2x − 5y − 10 = 0?',
    answer: '(5, 0) and (0, −2): put y = 0 to get x = 5, and x = 0 to get y = −2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const w = (S.iW = options(ctx, ICPT, { layout: 'row' }));
    camNow(ctx, WD.icpt, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([plane(ctx), S.eq.add('2x - 5y - 10 = 0', { id: 'a' }).anim]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x5' });
    say(ctx, ICPT_SAY[g] || ICPT_SAY.x5, 'y = 0 gives x = 5: (5, 0).');
    await ctx.play(w.reveal('x5'));
  });

  beat('intercepts', {
    learn: 'Two points make a line, and the intercepts are the easiest: (5, 0) and (0, −2). The run 5 and rise 2 give the slope, $\\tfrac{2}{5}$.',
    teach: 'Watch the line draw through them.',
    ask: 'How do the intercepts draw the line?',
    answer: 'Any two points fix a line; set y = 0 for the x-intercept and x = 0 for the y-intercept. Here the slope is 2/5, and y = ⅖x − 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('run'), TP('rise')]);
    ctx.say();
    const icNames = [['(5,\\ 0)', [5, 0], 'ul'], ['(0,\\ -2)', [0, -2], 'ul']];
    await ctx.play(AnimGroup([S.iW.hide(), cam(ctx, WD.icpt, roomFor(ctx, WD.icpt, S.eq.inset(), icNames), 0.6)]));
    const head = (c) => `${gray(c)}\\!:\\ `;
    await ctx.play(fromLine(S.eq, 'b', `${head('y = 0')}2x - 10 = 0`, ['a'], { key: [['2x', '2x'], ['10', '10']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('b', `${head('y = 0')}2x - 10 = 0,\\ ${gold('x = 5')}`, { key: [[`${head('y = 0')}2x - 10 = 0`, `${head('y = 0')}2x - 10 = 0`]], runTime: 1 }));
    const xi = [5, 0], yi = [0, -2];
    await ctx.play(AnimGroup([FadeIn(dot(xi, K.gold, 6), { runTime: 0.4 }), Write(name(ctx, gold('(5,\\ 0)'), xi, 'ul'), { runTime: 0.4 })]));
    await ctx.play(fromLine(S.eq, 'c', `${head('x = 0')}-5y - 10 = 0`, ['a'], { key: [['5y', '5y'], ['10', '10']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('c', `${head('x = 0')}-5y - 10 = 0,\\ ${pink('y = -2')}`, { key: [[`${head('x = 0')}-5y - 10 = 0`, `${head('x = 0')}-5y - 10 = 0`]], runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(dot(yi, K.pink, 6), { runTime: 0.4 }), Write(name(ctx, pink('(0,\\ -2)'), yi, 'ul'), { runTime: 0.4 })]));
    await ctx.play(lineOf(ctx, yi, 0.4).show({ runTime: 1 }));
    await ctx.play(legsOf(ctx, yi, xi).show({ runTime: 0.6, lag: 0.9 }));
  });

  // ================================================================== parallel lines
  const FAM_N = 3;
  const famText = () => `lines: ${Math.min(S.vals.length, FAM_N)} of ${FAM_N}`;
  const FAM_DONE = 'Same slope, different b: each line is the last one slid up or down. They never meet: they\'re parallel.';
  const famTex = (b) => `${AP.formTex((s) => s, { a: X.fam.m, k: b }, { colors: { a: K.text, k: K.pink } })}`;
  beat('family', {
    learn: 'Drag the white dot up and down the y-axis. Every line has slope $\\tfrac{1}{3}$; only b changes. Make three lines.',
    teach: 'Drag the white dot along the y-axis.',
    ask: 'What do the lines y = ⅓x + b share?',
    answer: 'Their slope, 1/3. Changing b slides the line up or down without turning it, so the lines are parallel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('b')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const { m, b0, lo, hi, snap } = X.fam;
    S.b = b0;
    S.vals = [];
    S.ro = readoutOf(ctx, [{ id: 'eq', tex: 'y', value: () => famTex(S.b), color: K.text }]);
    S.count = counter(ctx, famText());
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.fam, ins(S.ro.inset(), counterIns(ctx)), 0.8)]));
    S.fl = lineOf(ctx, [0, b0], m);
    S.fl.mobs[0].addUpdater(() => { if (S.fl.params().k !== S.b) S.fl.set({ k: S.b }); });
    const keep = (b) => {
      if (S.vals.some((v) => Math.abs(v - b) < 1e-9)) return false;
      S.vals.push(b);
      const c = lineOf(ctx, [0, b], m, K.muted, { width: 2, z: 4, figName: 'copy' });
      c.mobs[0].style.strokeOpacity = 0.9;
      return true;
    };
    S.h = CH10.handle(ctx.scene, [0, b0], { id: 'b', snap, project: CH10.onSegment([0, lo], [0, hi]), valueText: (p) => `b = ${p[1]}` });
    S.h.on('change', (ev) => { S.b = Math.round(ev.p[1] / snap) * snap; });
    S.h.on('release', () => {
      S.b = Math.round(S.h.p()[1] / snap) * snap;
      keep(S.b);
      S.count.setContent(famText());
      Object.assign(ctx.store, { b: S.b, vals: S.vals.slice() });
      if (S.vals.length >= FAM_N) { try { say(ctx, FAM_DONE, 'Same slope: the lines are parallel.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.fl.show({ runTime: 1 }), S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.vals.length >= FAM_N;
    if (ctx.rebuilding) {
      if (ctx.store.vals) for (const v of ctx.store.vals) keep(v);
      if (ctx.store.b !== undefined) { S.b = ctx.store.b; S.h.setDraft([0, S.b]); }
      S.count.setContent(famText());
      if (done()) say(ctx, FAM_DONE, 'Same slope: the lines are parallel.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.vals.length });
    S.h.lock();
    await moveOn(ctx);
  });

  const CARD_PAR = { name: 'Parallel lines', text: 'Nonvertical lines with equal slopes never meet, and nonvertical lines that never meet have equal slopes.' };
  beat('parallel', {
    learn: 'Equal slopes, equal triangles: the lines tilt the same way and never meet. And lines that never meet have equal slopes.',
    teach: 'Read the card.',
    ask: 'When are two nonvertical lines parallel?',
    answer: 'Exactly when their slopes are equal: equal slopes give congruent slope triangles, so the lines make equal angles with the horizontal; parallel lines force similar triangles, so equal slopes.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.fam, undefined, 0.6)]));
    const { m, b, from } = X.par, ls = sz(ctx, 18, 15);
    const l1 = lineOf(ctx, [0, b[0]], m), l2 = lineOf(ctx, [0, b[1]], m, K.lav);
    await ctx.play(AnimGroup([l1.show({ runTime: 1 }), Succession([E.Wait(0.3), l2.show({ runTime: 1 })])]));
    await ctx.play(AnimGroup([Write(name(ctx, 'y = \\tfrac{1}{3}x + 1', [3.2, 2.07], 'ul', K.text, ls), { runTime: 0.5 }), Write(name(ctx, lav('y = \\tfrac{1}{3}x - 2'), ctx.narrow ? [-5, -11 / 3] : [5.4, -0.2], 'dr', K.text, ls), { runTime: 0.5 })]));
    const L1 = legsOf(ctx, from[0], [from[0][0] + 3, from[0][1] + 1]), L2 = legsOf(ctx, from[1], [from[1][0] + 3, from[1][1] + 1]);
    await ctx.play(AnimGroup([L1.show({ runTime: 0.6, lag: 0.9 }), L2.show({ runTime: 0.6, lag: 0.9 })]));
    await ctx.play(AnimGroup([L1.flash('both'), L2.flash('both')]));
    const card = cardOf(ctx, CARD_PAR);
    await ctx.play(AnimGroup([cam(ctx, WD.fam, card.inset(), 0.6), card.show()]));
  });

  const PARG = [{ id: 's2', text: '2', tex: true }, { id: 's4', text: '4', tex: true }, { id: 'sm2', text: '-2', tex: true }];
  const PARG_SAY = {
    s2: 'Right: solved for y, 4x − 2y = 5 is y = 2x − $\\tfrac{5}{2}$. The new line keeps slope 2: y − 1 = 2(x + 3), y = 2x + 7.',
    s4: '4 is the coefficient of x, not the slope. Solve for y: y = 2x − $\\tfrac{5}{2}$, slope 2.',
    sm2: 'Dividing −2y = −4x + 5 by −2 flips both signs: y = 2x − $\\tfrac{5}{2}$. The slope is 2.',
  };
  beat('parallel-guess', {
    learn: 'A line through (−3, 1) is parallel to 4x − 2y = 5. What is its slope?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What line through (−3, 1) is parallel to 4x − 2y = 5?',
    answer: 'y = 2x + 7: the given line is y = 2x − 5/2 (slope 2), and y − 1 = 2(x + 3).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const w = options(ctx, PARG, { layout: 'row' });
    camNow(ctx, WD.parG, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    const { m, b, P } = X.parG;
    const given = lineOf(ctx, [0, b], m), gl = name(ctx, '4x - 2y = 5', ctx.narrow ? [3.5, 4.5] : [1.9, 1.3], ctx.narrow ? 'ul' : 'r');
    const pn = name(ctx, '(-3,\\ 1)', P, 'ul');
    await ctx.play(AnimGroup([plane(ctx), given.show({ runTime: 1 }), Succession([E.Wait(0.5), Write(gl, { runTime: 0.5 })]), FadeIn(dot(P), { runTime: 0.4 }), Write(pn, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's2' });
    say(ctx, PARG_SAY[g] || PARG_SAY.s2, 'Slope 2: y = 2x + 7.');
    await ctx.play(w.reveal('s2'));
    await ctx.play(fromLine(S.eq, 'a', 'y = 2x - \\tfrac{5}{2}', [gl], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'b', 'y - 1 = 2(x + 3)', [pn, 'a'], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'c', blue('y = 2x + 7'), ['b'], { runTime: 1.2 }));
    const nl = lineOf(ctx, P, m, K.truth);
    await ctx.play(nl.show({ runTime: 1 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    nl.setColor(K.lav);
    await ctx.play(S.eq.replace('c', lav('y = 2x + 7'), { runTime: 0.6 }));
  });

  // ================================================================== perpendicular lines
  // the turning parts: the white line and the triangle O, (3, 0), (3, 2) at angle S.tri; the lavender copy at angle S.lav
  const rot = (p, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  function perpParts(ctx) {
    const { tri } = X.perp;
    S.tri = 0; S.lav = 0;
    S.wl = turnLine(() => FIG.perpDeg, K.text);
    S.T = CH10.poly(ctx.scene, tri.map((p, i) => ({ id: 'OAC'[i], p: () => rot(p, S.tri), name: false })), {
      color: K.text, width: 3, names: false, z: 7,
      sides: { OA: { color: K.gold, label: '3' }, AC: { color: K.pink, label: '2' }, CO: { color: K.text } },
    });
    for (const k of ['OA', 'AC']) S.T.side(k).set({ size: 20 });
  }
  const PERP = [{ id: 'r', text: '-\\tfrac{3}{2}', tex: true }, { id: 'w1', text: '\\tfrac{3}{2}', tex: true }, { id: 'w2', text: '-\\tfrac{2}{3}', tex: true }];
  const PERP_SAY = {
    r: 'Right: turned, the line climbs 3 for every 2 to the left: $\\tfrac{3}{-2} = -\\tfrac{3}{2}$.',
    w1: 'The turned line falls to the right, so its slope is negative: $\\tfrac{3}{-2} = -\\tfrac{3}{2}$.',
    w2: 'The steps swap too: it climbs 3 for every 2 to the left, so $\\tfrac{3}{-2} = -\\tfrac{3}{2}$, not $-\\tfrac{2}{3}$.',
  };
  const perpBox = (ctx) => (ctx.narrow ? WD.perpNarrow : WD.perp);
  beat('perp-guess', {
    learn: 'Turn this line a quarter turn about O. What slope does the turned line have?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the slope of the line at right angles to a line of slope 2/3?',
    answer: '−3/2, the negative reciprocal: the turned line rises 3 for each 2 to the left.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    const w = (S.qW = options(ctx, PERP, { layout: 'row' }));
    camNow(ctx, perpBox(ctx), { bottom: w.inset().bottom });
    perpParts(ctx);
    const on = name(ctx, 'O', [0, 0], 'dr');
    await ctx.play(AnimGroup([plane(ctx), Create(S.wl, { runTime: 1 }), Succession([E.Wait(0.4), S.T.show({ runTime: 0.8 })]), Write(on, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, PERP_SAY[g] || PERP_SAY.r, 'Turned: 3 up for 2 left, −3/2.');
    await ctx.play(w.reveal('r'));
    S.lavL = turnLine(() => FIG.perpDeg + S.lav, K.lav);
    ctx.scene.add(S.lavL);
    await ctx.play(anim(1.6, (t) => { S.lav = 90 * t; }));
    S.qL = legsOf(ctx, [0, 0], X.perp.turned[2]);
    await ctx.play(S.qL.show({ runTime: 0.6, lag: 0.9 }));
  });

  const CARD_PERP = { name: 'Perpendicular lines', text: 'Two lines with slopes $m_1$ and $m_2$ meet at right angles exactly when the slopes multiply to ${-1}$: ${m_2 = -\\tfrac{1}{m_1}}.$ Every horizontal line meets every vertical one at right angles.' };
  beat('perp-turn', {
    learn: 'A quarter turn swaps the steps: the run 3 becomes a rise of 3, the rise 2 becomes a run of −2. New slope: $\\tfrac{3}{-2} = -\\tfrac{3}{2}$.',
    teach: 'Watch the triangle turn with it.',
    ask: 'Why do perpendicular slopes multiply to −1?',
    answer: 'Turning a slope triangle a quarter turn makes the run the new rise and the rise the new run, with one sign flipped: m becomes −1/m, so m · (−1/m) = −1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('run'), TP('rise'), TB('−1')]);
    ctx.say();
    S.eq = eqsOf(ctx);
    // the lavender line goes back; then it turns again with the triangle
    await ctx.play(AnimGroup([S.qW.hide(), S.qL.hide(), cam(ctx, perpBox(ctx), S.eq.inset(), 0.6)]));
    await ctx.play(anim(0.8, (t) => { S.lav = 90 * (1 - t); }));
    await ctx.play(S.eq.add(`m = ${rr('2', '3')}`, { id: 'a' }).anim);
    await ctx.play(anim(1.8, (t) => { S.lav = 90 * t; S.tri = 90 * t; }));
    await ctx.play(fromLine(S.eq, 'b', `m_{\\perp} = \\dfrac{${gold('3')}}{-${pink('2')}}`, ['a'], { runTime: 1.3 }));
    await ctx.play(S.eq.replace('b', `m_{\\perp} = \\dfrac{${gold('3')}}{-${pink('2')}} = -\\dfrac{3}{2}`, { key: [[`m_{\\perp} = \\dfrac{${gold('3')}}{-${pink('2')}}`, `m_{\\perp} = \\dfrac{${gold('3')}}{-${pink('2')}}`]], runTime: 1 }));
    await ctx.play(fromLine(S.eq, 'c', `\\dfrac{2}{3} \\cdot \\Bigl(-\\dfrac{3}{2}\\Bigr) = ${blue('-1')}`, ['a', 'b'], { runTime: 1.3 }));
    const card = sideCard(ctx, CARD_PERP);
    await ctx.play(AnimGroup([cam(ctx, perpBox(ctx), ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const CORNER = [{ id: 'cP', text: 'At P' }, { id: 'cQ', text: 'At Q' }, { id: 'cR', text: 'At R' }];
  const CORNER_SAY = {
    cR: 'Right: PR has slope $\\tfrac{2}{6} = \\tfrac{1}{3}$ and RQ has slope $\\tfrac{6}{-2}$ = −3. Their product is −1, so they meet square at R.',
    cP: 'PQ has slope 2 and PR $\\tfrac{1}{3}$: product $\\tfrac{2}{3}$, not −1. The square corner is at R: $\\tfrac{1}{3}$ · (−3) = −1.',
    cQ: 'PQ (slope 2) and RQ (slope −3) multiply to −6. At R: $\\tfrac{1}{3}$ · (−3) = −1.',
  };
  beat('corner-guess', {
    learn: 'P(2, 1), R(8, 3) and Q(6, 9) make a triangle with one right angle. Where is it? We\'ll check with slopes.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which angle of triangle PRQ is right?',
    answer: 'The angle at R: the slopes of PR and RQ are 1/3 and −3, whose product is −1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const w = options(ctx, CORNER, { layout: 'row' });
    const { P, R, Q } = X.corner;
    camNow(ctx, WD.corner, roomFor(ctx, WD.corner, ins(S.eq.inset(), { bottom: w.inset().bottom }), [['P(2,\\ 1)', P, 'dr'], ['R(8,\\ 3)', R, 'dr'], ['Q(6,\\ 9)', Q, 'ur']]));
    // the corners' names are the lesson's (on a black ground, placed clear of the axes), not the polygon's
    const T = CH10.poly(ctx.scene, [{ id: 'P', p: P, dot: true }, { id: 'R', p: R, dot: true }, { id: 'Q', p: Q, dot: true }],
      { color: K.text, width: 2.5, names: false, z: 6 });
    const nm = [name(ctx, 'P(2,\\ 1)', P, 'dr'), name(ctx, 'R(8,\\ 3)', R, 'dr'), name(ctx, 'Q(6,\\ 9)', Q, 'ur')];
    await ctx.play(AnimGroup([plane(ctx), T.show({ runTime: 1 }), Succession([E.Wait(0.6), AnimGroup(nm.map((n) => Write(n, { runTime: 0.4 })))])]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'cR' });
    say(ctx, CORNER_SAY[g] || CORNER_SAY.cR, 'Slopes 1/3 and −3 multiply to −1: R.');
    await ctx.play(w.reveal('cR'));
    await ctx.play(S.eq.add('m_{PR} = \\dfrac{2}{6} = \\dfrac{1}{3}', { id: 'a' }).anim);
    await ctx.play(S.eq.add('m_{RQ} = \\dfrac{6}{-2} = -3', { id: 'b' }).anim);
    await ctx.play(fromLine(S.eq, 'c', `\\dfrac{1}{3} \\cdot (-3) = ${blue('-1')}`, ['a', 'b'], { runTime: 1.3 }));
    const mk = T.mark('R', { color: K.truth, right: true, radius: 22 });
    await ctx.play(mk.show());
  });

  // ================================================================== your turn
  beat('your-turn', {
    learn: 'Your turn. Find an equation of the line through (3, 1) that is perpendicular to 3x − 2y = 8.',
    teach: 'Type the equation, then press Check.',
    ask: 'What line through (3, 1) is perpendicular to 3x − 2y = 8?',
    answer: 'y = −⅔x + 3 (or 2x + 3y = 9): the given line is y = 3/2·x − 4, the negative reciprocal of 3/2 is −2/3, and y − 1 = −⅔(x − 3).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' (the summary's two options)
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Find an equation of the line through (3, 1) perpendicular to 3x − 2y = 8.', answer: 'y=-2/3x+3', kind: 'equation',
      vars: ['x', 'y'], lo: -6, hi: 6, form: ['exact'], keys: { add: ['y', '='], drop: ['π', '√'] },
      hints: [
        ['y=2/3x-1', 'That’s the reciprocal 2/3, but perpendicular slopes also have opposite signs.'],
        ['y=-3/2x+11/2', '−3/2 flips the sign but not the fraction. Use the negative reciprocal of 3/2.'],
        ['y=-2/3x+1', 'Right slope, but check (3, 1): this line gives y = −1 at x = 3.'],
      ],
      fallback: 'Find the slope of 3x − 2y = 8, take its negative reciprocal, then use the point (3, 1).',
    }));
    // the line and the point asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label('\\begin{array}{c} 3x - 2y = 8 \\\\[6pt] (3,\\ 1) \\end{array}', { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 28 : 38, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'Slope $\\tfrac{2}{3}$ is tempting, but its product with $\\tfrac{3}{2}$ is 1, not −1: that line isn\'t square. Flip and change the sign: $-\\tfrac{2}{3}$.',
    teach: 'Compare the two lines through (3, 1).',
    ask: 'Why is y = ⅔x − 1 not perpendicular to 3x − 2y = 8?',
    answer: 'The given line has slope 3/2, and 2/3 · 3/2 = 1, not −1; the lines meet at about 23°. The negative reciprocal −2/3 gives y = −⅔x + 3, which meets it at a right angle.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.why, S.eq.inset());
    const { m, b, P, wrong } = X.yt, ls = sz(ctx, 18, 15);
    const given = lineOf(ctx, P, m), gl = name(ctx, '3x - 2y = 8', [5.4, 4.1], 'l', K.text, ls);
    await ctx.play(AnimGroup([plane(ctx), given.show({ runTime: 1 }), Succession([E.Wait(0.5), Write(gl, { runTime: 0.5 })]), FadeIn(dot(P), { runTime: 0.4 })]));
    const gl2 = name(ctx, 'y = \\tfrac{3}{2}x - 4', [5.4, 4.1], 'l', K.text, ls);
    await ctx.play(E.TransformMatchingTex(gl, gl2, { runTime: 1.2 }));
    // the tempting line: slope 2/3 through (3, 1), gray and dashed, and why it is not square
    const bad = lineOf(ctx, P, wrong.m, K.muted, { dash: '6 6', width: 2 });
    const bn = name(ctx, gray('\\tfrac{2}{3} \\cdot \\tfrac{3}{2} = 1'), ctx.narrow ? [4.2, 1] : [6.2, 3.1], ctx.narrow ? 'r' : 'dr', K.text, ls);
    await ctx.play(AnimGroup([bad.show({ runTime: 1 }), Succession([E.Wait(0.5), Write(bn, { runTime: 0.5 })])]));
    await ctx.play(S.eq.add(`m = ${blue('-\\tfrac{2}{3}')} \\qquad ${gray('\\tfrac{2}{3}')}`, { id: 'a' }).anim);
    // KaTeX's own \cancel, so the slash is drawn in the line, above its black ground (an AP.sym.cancel path sits under it)
    await ctx.play(S.eq.replace('a', `m = ${blue('-\\tfrac{2}{3}')} \\qquad ${gray('\\cancel{\\tfrac{2}{3}}')}`, { runTime: 0.6 }));
    await ctx.play(fromLine(S.eq, 'b', 'y - 1 = -\\tfrac{2}{3}(x - 3)', ['a'], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'c', 'y = -\\tfrac{2}{3}x + 3', ['b'], { runTime: 1.3 }));
    const good = lineOf(ctx, P, -1 / m, K.truth);
    await ctx.play(good.show({ runTime: 1 }));
    const M = FIG.meet(m, b, -1 / m, FIG.icpt(P, -1 / m));
    await ctx.play(Create(rightMark(ctx, M, [1, m], [-1, 1 / m], K.truth), { runTime: 0.5 }));
  });

  // ================================================================== the hook resolved: the pool's line
  function poolPlane(ctx, box, extra) {
    S.pl = AP.plane(ctx.scene);
    camNow(ctx, box, extra);
    S.names = axisNames(ctx, box);
    return AnimGroup([S.pl.show({ runTime: 0.6 }), ...S.names.map((n) => Write(n, { runTime: 0.5 })), Succession([E.Wait(0.3), poolPoints(ctx)])]);
  }
  // the pool's line: solid from P on (it was watched), dashed back to t = 0
  const poolLine = (ctx, color = K.text) => [lineOf(ctx, PL.P, 0.75, color, { domain: [2, 40] }), lineOf(ctx, PL.P, 0.75, color, { domain: [0, 2], dash: '6 6', width: 2 })];
  beat('pool-line', {
    learn: 'Back to the pool. Slope $\\tfrac{3}{4}$ through (2, 3): y − 3 = $\\tfrac{3}{4}$(t − 2), so y = $\\tfrac{3}{4}$t + 1.5. Every hour adds 0.75 ft.',
    teach: 'Watch the pool\'s equation simplify.',
    ask: 'What is the pool\'s line in slope-intercept form?',
    answer: 'y = ¾t + 1.5: slope 3/4 from the two readings, and the point-slope form through (2, 3) simplified.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx);
    await ctx.play(poolPlane(ctx, WD.plane, S.eq.inset()));
    const L = legsOf(ctx, PL.P, PL.Q);
    await ctx.play(AnimGroup([Create(seg(PL.P, PL.Q, K.text, { z: 6 }), { runTime: 0.6 }), L.show({ runTime: 0.6, lag: 0.9 })]));
    await ctx.play(fromLine(S.eq, 'a', `y - 3 = ${rr('3', '4', '\\tfrac')}(t - 2)`, [S.Pn, L.run.label, L.rise.label], { runTime: 1.3 }));
    const arcs = [AP.sym.arrow(S.eq, { id: 'a', frag: '4', nth: 0 }, { id: 'a', frag: 't', nth: 0 }, { bend: 0.4 }),
      AP.sym.arrow(S.eq, { id: 'a', frag: '4', nth: 0 }, { id: 'a', frag: '2', nth: 0 }, { bend: 0.45 })];
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()), fromLine(S.eq, 'b', 'y = \\tfrac{3}{4}t - \\tfrac{3}{2} + 3', ['a'], { runTime: 1.3 })]));
    await ctx.play(fromLine(S.eq, 'c', `y = \\tfrac{3}{4}t + ${pink('1.5')}`, ['b'], { runTime: 1.2 }));
    const [solid, back] = poolLine(ctx);
    await ctx.play(AnimGroup([solid.show({ runTime: 1 }), back.show({ runTime: 1 })]));
  });

  const RESOLVE_SAY = {
    d15: 'You picked 1.5 feet: right. At t = 0, y = 1.5. The slope is the rate, 0.75 ft an hour, and the intercept is the start.',
    d1: 'You picked 1 foot. That rate, 6 ÷ 6 = 1 ft an hour, gives 7 ft at 6 hours, not 6. At t = 0 the line is at 1.5 ft.',
    d0: 'You picked 0 feet. Starting empty would take 1.5 ft an hour and give 9 ft at 6 hours, not 6. At t = 0 the line is at 1.5 ft.',
  };
  beat('resolve', {
    learn: 'At t = 0, y = 1.5: the water was 1.5 ft deep. Starting empty would put 9 ft at 6 hours, not 6. The intercept is the start.',
    teach: 'Compare your guess with the blue.',
    ask: 'How deep was the pool at the start, and what do the slope and intercept mean?',
    answer: '1.5 ft: the y-intercept of y = ¾t + 1.5 is the depth at t = 0, and the slope 0.75 is the rise per hour. An empty start (0 ft) would mean 1.5 ft an hour and 9 ft at 6 h; 1 ft (from 6 ft ÷ 6 h = 1 ft an hour, backed up 2 h from 3 ft) would give 7 ft at 6 h.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('1.5')]);
    ctx.say();
    S.eq = eqsOf(ctx);
    const w = options(ctx, DEPTH);
    w.setDraft(S.pGuess); w.lock();
    await ctx.play(poolPlane(ctx, WD.resolve, ins(S.eq.inset(), { bottom: w.inset().bottom })));
    const [solid, back] = poolLine(ctx);
    await ctx.play(AnimGroup([solid.show({ runTime: 0.8 }), back.show({ runTime: 0.8 }), S.eq.add(`y = \\tfrac{3}{4}t + ${pink('1.5')}`, { id: 'a' }).anim]));
    const s0 = [0, 1.5];
    await ctx.play(AnimGroup([FadeIn(dot(s0, K.truth, 7), { runTime: 0.4 }), Write(name(ctx, blue('1.5\\text{ ft}'), s0, 'r'), { runTime: 0.5 })]));
    // an empty start: the line through the origin and P reaches 9 ft at 6 h, above Q
    const empty = lineOf(ctx, [0, 0], FIG.emptyRate, K.muted, { domain: [0, 6], dash: '6 6', width: 2, figName: 'empty' });
    await ctx.play(empty.show({ runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(dot([6, 9], K.muted, 5), { runTime: 0.3 }), Write(name(ctx, gray('9\\text{ ft}'), [6, 9], 'r'), { runTime: 0.4 }),
      S.eq.add(gray('\\text{empty: } y = 1.5t'), { id: 'b' }).anim]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    say(ctx, RESOLVE_SAY[S.pGuess] || RESOLVE_SAY.d15, 'The start is the intercept: 1.5 ft.');
    await ctx.play(w.reveal('d15'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Slope is rise over run, the same for any two points: m = (y₂ − y₁)/(x₂ − x₁).',
    'Through (x₁, y₁) with slope m: y − y₁ = m(x − x₁), or y = mx + b; vertical lines are x = a.',
    'Parallel lines have equal slopes; perpendicular slopes multiply to −1.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Slope measures steepness and is the same between any two points; a point and a slope give the line\'s equation; parallel and perpendicular lines are recognized by their slopes.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Two lines meet once, and algebra finds where. Next: x³ − 8x² + 16x = 3√x, which no rule untangles. Where do these meet?',
    teach: 'Next: solving equations by graphing',
    ask: 'What question does the next lesson start from?',
    answer: 'How to solve an equation like x³ − 8x² + 16x = 3√x, which no algebra rule isolates: graph both sides and read where they meet.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WD.teaser, eqTopIns(ctx));
    const top = eqTop(ctx, ex(`x^3 - 8x^2 + 16x = ${lav('3\\sqrt{x}')}`));
    await ctx.play(AnimGroup([plane(ctx), Write(top, { runTime: 0.8 })]));
    const c1 = AP.curve(ctx.scene, FIG.cubic, { color: K.text, width: 2.5 }), c2 = AP.curve(ctx.scene, FIG.root3, { color: K.lav, width: 2.5, domain: [0, 40] });
    fig(c1.mobs[0], 'curve'); fig(c2.mobs[0], 'curve');
    await ctx.play(AnimGroup([c1.show({ runTime: 1.4 }), Succession([E.Wait(0.5), c2.show({ runTime: 1.2 })])]));
    const qs = FIG.teaserMeets().map((x) => wt('?', [x, FIG.root3(x)], sz(ctx, 22, 18), K.muted, { dy: -20 * ctx.uiScale, cls: 'ap-eq' }));
    await ctx.play(LaggedStart(qs.map((q) => FadeIn(q, { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  root.LESSON = { title: 'Lines', beats, tint: [] };
})(window);
