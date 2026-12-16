// "Solving Equations and Inequalities Graphically": the opening quote, then the beats, written for someone meeting the ideas
// for the first time: an equation no rule untangles (x³ − 8x² + 16x = 3√x) can still be solved by drawing it; a solution is
// an x-intercept of y = (one side − the other), or the x where the two sides' graphs meet; an inequality keeps the x's where a
// graph is above or below the axis; graphs are approximate (zoom for digits) and show every solution only if we look at the
// whole picture. One idea per beat, a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (two-sides) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white the first graph (one side, or everything moved to one side), the axes and settled
// results; lavender the second graph (the other side); gold the x-values read from a graph (a dashed drop or a leader and its
// number); pink heights (where two graphs meet, and c in y = x² − 6x + c); blue the revealed solutions (crossing dots, the
// stretch of a graph that solves an inequality, the interval on the x-axis), turned white or taken away when the next beat
// starts; gray the grid, notes and the tempting interval of the your turn. The learner's guess yellow, the truth blue; green
// and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Transform } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W, X = FIG.ex;
  const S = {};
  const beats = [];
  // a caption never starts a line with "=": the space before each " = " outside $…$ is a no-break space
  const nb = (t) => (typeof t === 'string' ? t.split('$').map((x, i) => (i % 2 ? x : x.replace(/ = /g, ' = '))).join('$') : t);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: nb(guide.learn) }), run });
  const say = (ctx, text, short) => ctx.say(nb(text), short);
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // option boxes: KaTeX ones at 20 px everywhere (never shrunk); three stack on an upright phone
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: items.some((i) => i.tex) ? 20 : (ctx.narrow ? 16 : 18), layout: 'auto' }, o));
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
  // fade out everything on stage except `keep` (the plane, a curve, the equation column)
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
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const lerp = (a, b, t) => a + (b - a) * t;
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['c', '2.8', '0.4', '[−1, 3]', '[−1, 2]', 'four'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth], TM = (p) => [p, K.muted];
  // equation lines; every line (a replace's new one too) goes on a black ground (class ap-eq), so the plane's grid lines and
  // numbers never run through it, and carries ap-eqline (tests count the lines on screen). CH10.eqs takes no class, so a hidden
  // HUD mob gives each line the classes as it comes on stage (q.g, kept with the column).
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
    q.g = g;
    q.keep = () => [...q.mobs, g];
    return q;
  };
  // the column beside a figure (right on a wide stage, above it on an upright phone); a beat never shows more than three lines
  const eqsOf = (ctx, o = {}) => classed(ctx, CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o)));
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
  // beside a figure: on a wide stage the card sits bottom right, under the equation column and as wide as it, so the figure keeps
  // its size; on a phone it goes under the figure (the equation lines hold the top). cardIns is what the figure must keep clear: the x-axis
  // (and a ray on it) stays above the card on every stage.
  const sideCard = (ctx, c) => tagCard(ctx.narrow ? CH10.card(ctx.scene, c, { place: 'bottom', width: 560 })
    : CH10.card(ctx.scene, c, { place: 'bottom', width: 300, offset: { x: () => (ctx.size.w - ctx.insets.left - ctx.insets.right - 300 * ctx.uiScale) / 2 - 8 * ctx.uiScale } }));
  const cardIns = (ctx, card) => card.inset();
  // A card's frame and words carry data-card: the tests hold the card's place clear of the Back and Continue zones, while how its
  // words fit inside it (a long name, a formula wider than the card) is the kit's to settle
  const tagCard = (card) => { for (const m of card.mobs) m.attrs = Object.assign({}, m.attrs, { 'data-card': m === card.mobs[0] ? 'frame' : 'text' }); return card; };
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30, cls: 'ap-eq' });
  const anim = (runTime, update, rateFunc = E.rate.smooth) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // an equation written top left of the plane, on a black ground (class ap-eq), for a beat whose figure needs the width
  const eqSize = (ctx) => (ctx.narrow ? 20 : 26);
  const eqTopIns = (ctx) => ({ top: Math.round(eqSize(ctx) * 1.9 * ctx.uiScale) });
  const eqTop = (ctx, tex) => new Label(tex, { space: 'hud', at: [ctx.insets.left + 14, ctx.insets.top + 6], align: 'left', valign: 'top', size: eqSize(ctx), color: K.text, z: 30, cls: 'ap-eq' });
  // the world rectangle the stage shows now
  const view = (ctx) => {
    const c = ctx.scene.cam, a = c.toWorld([0, 0]), b = c.toWorld([ctx.size.w, ctx.size.h]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  const fig = (m, nm) => { m.attrs = Object.assign({}, m.attrs || {}, { 'data-fig': nm }); if (m.el) m.el.setAttribute('data-fig', nm); return m; };

  // ---------------------------------------------------------------- figure parts
  const dot = (p, color = K.text, r = 5, nm) => { const d = new E.Dot(p, { r, style: { fill: color, stroke: 'none', width: 0 }, z: 12 }); return nm ? fig(d, nm) : d; };
  const seg = (p, q, color = K.text, o = {}) => E.Line(p, q, Object.assign({ stroke: color, width: 2.5, z: 8 }, o));
  // a point's name, on a black ground: dir 'ul' | 'ur' | 'dl' | 'dr' | 'l' | 'r' | 'u' (screen side of the point)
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
  // a graph: AP.curve, tagged data-fig="curve"
  const curveOf = (ctx, base, o = {}) => { const C = AP.curve(ctx.scene, base, Object.assign({ color: K.text, width: 2.5 }, o)); fig(C.mobs[0], o.figName || 'curve'); return C; };
  // the part of a graph that solves an inequality: a blue copy, wider, drawn over it
  const part = (ctx, base, domain, params) => curveOf(ctx, base, { params, color: K.truth, width: 5, z: 6, domain, figName: 'part' });
  // a blue copy of that part flattens onto the x-axis (the graph's y shrinks to 0) and fades: the stretch "drops" to the axis
  const drop = (ctx, base, domain, params = {}) => {
    const C = AP.curve(ctx.scene, base, { params, color: K.truth, width: 4, z: 6, domain });
    return Succession([C.to({ a: 0 }, { runTime: 0.9 }), C.hide()]);
  };
  // a vertical line across the whole view (the window's edges in `interval`)
  const vLine = (ctx, x, color = K.muted, o = {}) => { const m = seg([x, 0], [x, 1], color, Object.assign({ z: 4, width: 1.5, dash: '6 6' }, o)); m.addUpdater(() => { const v = view(ctx); m.pts = [[x, v[1] - 1], [x, v[3] + 1]]; }); return fig(m, 'mark'); };
  // a value read from the graph: a short gold leader from the axis and the number under it (above with side 'above'), on a
  // black ground so the axis numbers never run through it; align 'right' puts the number left of its leader, 'left' right of it,
  // so two close readings turn away from each other
  const reading = (ctx, x, tex, o = {}) => {
    const u = ctx.uiScale, up = o.side === 'above', L0 = 20;
    const lead = seg([x, 0], [x, 0], K.gold, { width: 2, z: 11 });
    lead.addUpdater((m) => { m.pts = [[x, 0], [x, (up ? 1 : -1) * px(ctx, L0)]]; });
    const lab = wl(tex, [x, 0], o.size || sz(ctx, 17, 14), K.gold, { align: o.align || 'center', valign: up ? 'bottom' : 'top', dy: (up ? -1 : 1) * (L0 + 2) * u, dx: (o.dx ?? { right: 6, left: -6 }[o.align] ?? 0) * u, cls: 'ap-eq' });
    return { lead, lab, mobs: [lead, lab], show: (rt = 0.4) => AnimGroup([Create(lead, { runTime: rt * 0.7 }), FadeIn(lab, { runTime: rt })]) };
  };
  // a gold dashed drop from a point on a graph to the x-axis
  const goldDrop = (p) => seg(p, [p[0], 0], K.gold, { width: 2, dash: '5 5', z: 9 });
  // the intervals lie on the plane's x-axis: an AP.line over it with no ticks, numbers or arrows of its own (never shown: the
  // plane's axis is the line), made again once a wipe took it away
  const axisLine = (ctx) => {
    if (S.ax && S.ax.mobs[0] && S.ax.mobs[0].scene) return S.ax;
    S.ax = AP.line(ctx.scene, { y: 0, span: [-100, 100], numbers: false, ticks: { every: 1e6 }, arrows: false, z: 3 });
    return S.ax;
  };
  // a blue interval on the axis (made in the block that plays its show(), so it never flashes at full length first)
  const ivOf = (ctx, id, ends, open = [false, false]) => axisLine(ctx).interval(id, ends, { open, color: K.truth, lift: 0 });
  // a number flies from an equation line to its place under the axis (a gold copy; the reading itself fades in after)
  const fly = (ctx, eq, id, frag, nth, x, tex) => {
    const g = eq.glyph(id, frag, { nth });
    const L = new Label(tex, { space: 'hud', at: [0, 0], size: sz(ctx, 20, 16), color: K.gold, z: 45 });
    let from = null;
    return new E.Anim({ runTime: 1 }, {
      begin: () => { const r = g(); from = [r.x + r.w / 2, r.y + r.h / 2]; L.at = from.slice(); ctx.scene.add(L); },
      update: (t) => { const to = ctx.scene.cam.toScreen([x, 0]); L.at = [lerp(from[0], to[0], t), lerp(from[1], to[1] + 30 * ctx.uiScale, t)]; },
      finish: () => { if (L.scene) ctx.scene.remove(L); },
    });
  };
  // the plane stays from beat to beat; made (and faded in) only when it is not on stage
  const planeOn = () => !!(S.pl && S.pl.mobs[0].scene);
  const planeKeep = () => (planeOn() ? S.pl.mobs : []);
  const plane = (ctx) => { if (planeOn()) return E.Wait(0.01); S.pl = AP.plane(ctx.scene); return S.pl.show({ runTime: 0.6 }); };
  const toColor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().map((m) => Transform(m, m instanceof Label ? { color } : { stroke: color }, { runTime })));
  const toFill = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().map((m) => Transform(m, { fill: color }, { runTime })));
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  // ---------------------------------------------------------------- the equations, as written on screen
  const HOOK_TEX = ex(`x^3 - 8x^2 + 16x = ${lav('3\\sqrt{x}')}`);
  const HOOK_ONE = ex('x^3 - 8x^2 + 16x - 3\\sqrt{x} = 0');
  const CARD_EQ = { name: 'Solving an equation graphically', text: 'Move every term to one side and graph ${y =}$ that side: the solutions are its x-intercepts. Or graph each side: the solutions are the x-coordinates where the graphs meet.' };
  const CARD_INEQ = { name: 'Solving an inequality graphically', text: 'Move every term to one side and graph ${y =}$ that side. For ${\\ge 0}$ keep the x\'s where the graph is on or above the x-axis; for ${\\le 0},$ on or below. ${>}$ and ${<}$ leave out the ends.' };

  // ================================================================== the hook: an equation no rule untangles
  beat('two-sides', {
    learn: 'Solve x³ − 8x² + 16x = 3√x. No rule of algebra gets x alone here. But we can draw each side and see where they\'re equal.',
    teach: 'Watch both sides draw as graphs.',
    ask: 'What does the picture show?',
    answer: 'The graphs of y = x³ − 8x² + 16x (white) and y = 3√x (lavender). Wherever they meet, the two sides are equal.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    S.topIns = eqTopIns(ctx);
    camNow(ctx, WD.hook, S.topIns);
    S.top = eqTop(ctx, HOOK_TEX);
    await ctx.play(Write(S.top, { runTime: 0.9 }));
    await ctx.play(plane(ctx));
    S.c1 = curveOf(ctx, FIG.hook);
    S.c2 = curveOf(ctx, FIG.root3, { color: K.lav, domain: [0, 60] });
    await ctx.play(AnimGroup([S.c1.show({ runTime: 1.4 }), Succession([E.Wait(0.5), S.c2.show({ runTime: 1.2 })])]));
    // a wide stage has room right of the steep branch; an upright phone stacks them over the hump, under the top of the box
    const ls = sz(ctx, 18, 15);
    S.n1 = ctx.narrow ? name(ctx, ex('y = x^3 - 8x^2 + 16x'), [5.1, 10.3], 'l', K.text, ls) : name(ctx, ex('y = x^3 - 8x^2 + 16x'), [5.9, 10], 'r', K.text, ls);
    S.n2 = ctx.narrow ? name(ctx, lav('y = 3\\sqrt{x}'), [5.0, 8.6], 'l', K.text, ls) : name(ctx, lav('y = 3\\sqrt{x}'), [8.5, FIG.root3(8.5)], 'dr', K.text, ls);
    await ctx.play(LaggedStart([Write(S.n1, { runTime: 0.5 }), Write(S.n2, { runTime: 0.5 })], { lagRatio: 0.5 }));
  });

  const COUNT = [{ id: 'n2', text: '2 solutions' }, { id: 'n3', text: '3 solutions' }, { id: 'n4', text: '4 solutions' }];
  beat('count-guess', {
    learn: 'How many solutions does the equation have?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How many real solutions has x³ − 8x² + 16x = 3√x?',
    answer: 'Held until the end of the lesson: four (0, ≈ 0.04, ≈ 2.64, ≈ 5.15); two hide near 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.cW = options(ctx, COUNT));
    await ctx.play(cam(ctx, WD.hook, ins(S.topIns, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.cGuess = await ctx.ask(w, { default: 'n4' });
    say(ctx, 'Saved. We\'ll learn to read solutions from graphs, then come back and look closely.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== solutions are x-intercepts
  beat('two-methods', {
    learn: 'Two ways to solve 2x − 5 = 2. Algebra moves terms until x stands alone: x = 7/2. Or graph y = 2x − 7 and look where y is 0.',
    teach: 'Watch the algebra, then the graph.',
    ask: 'What are the two methods of solving an equation?',
    answer: 'The algebraic method isolates x by the rules of algebra (x = 7/2); the graphical method graphs one side minus the other and reads where the graph crosses the x-axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.two, S.eq.inset(), 0.9)]));
    await ctx.play(S.eq.add('2x - 5 = 2', { id: 'a' }).anim);
    // −5 crosses the = and turns into + 5, then joins the 2
    await ctx.play(fromLine(S.eq, 'b', '2x = 2 + 5', ['a'], { key: [['- 5', '+ 5']] }));
    await ctx.play(S.eq.replace('b', '2x = 7', { key: [['2 + 5', '7']], runTime: 1 }));
    const arc = AP.sym.arrow(S.eq, { id: 'b', frag: '2', nth: 0 }, { id: 'b', frag: '7', nth: 0 }, { side: 'below', bend: 0.35, label: '\\div 2' });
    await ctx.play(arc.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(AnimGroup([arc.hide(), fromLine(S.eq, 'c', `x = \\tfrac{7}{2} = ${blue('3.5')}`, ['b'])]));
    S.g = curveOf(ctx, FIG.lin, { params: X.two.params });
    S.gn = name(ctx, 'y = 2x - 7', [5.3, 3.6], 'l');
    await ctx.play(AnimGroup([S.g.show({ runTime: 1 }), Succession([E.Wait(0.6), Write(S.gn, { runTime: 0.5 })])]));
  });

  beat('zero-card', {
    learn: 'On the x-axis y = 0, so the crossing\'s x makes 2x − 7 = 0. Solutions are x-intercepts: move every term to one side, graph, read.',
    teach: 'Read the card.',
    ask: 'Why are the solutions of an equation the x-intercepts of a graph?',
    answer: 'Rewrite the equation as (expression) = 0 and graph y = expression; at an x-intercept y = 0, so that x makes the expression 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.eq.remove('b'), S.eq.remove('c')]));
    // the 2 crosses the = and turns into − 2, then joins the − 5; the 0 becomes y and moves to the front
    await ctx.play(fromLine(S.eq, 'b', '2x - 5 - 2 = 0', ['a'], { key: [['2', '- 2']] }));
    await ctx.play(S.eq.replace('b', '2x - 7 = 0', { key: [['- 5 - 2', '- 7']], runTime: 1 }));
    await ctx.play(fromLine(S.eq, 'c', 'y = 2x - 7', ['b'], { key: [['0', 'y']] }));
    S.z = dot([3.5, 0], K.truth, 7);
    S.zr = reading(ctx, 3.5, '3.5');
    await ctx.play(AnimGroup([FadeIn(S.z, { runTime: 0.4 }), S.zr.show()]));
    const card = sideCard(ctx, CARD_EQ);
    await ctx.play(AnimGroup([cam(ctx, WD.two, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  // ================================================================== two, one or no solutions
  const QN = { 7: 'x = 3 \\pm \\sqrt{2}', 9: 'x = 3', 11: '\\text{no real solution}' };
  const quadLine = (ctx, c) => `${ex(`x^2 - 6x + ${pink(String(c))} = 0`)} \\;\\; ${gray(ctx.narrow && c === 11 ? '\\text{none}' : QN[c])}`;
  beat('three-quads', {
    learn: 'These three differ only in the last number, c. The quadratic formula gives two solutions, then one, then none. What do the graphs do?',
    teach: 'Compare the three equations.',
    ask: 'How many real solutions do x² − 6x + c = 0 have for c = 7, 9 and 11?',
    answer: 'Two (3 ± √2), one (3) and none: the discriminant 36 − 4c is 8, 0 and −8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('c')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx, { width: ctx.narrow ? 300 : 340 });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.quads, S.eq.inset(), 0.9)]));
    for (const c of X.quads.cs) await ctx.play(S.eq.add(quadLine(ctx, c), { id: `q${c}`, runTime: 0.7 }).anim);
    S.q = curveOf(ctx, FIG.sq, { params: FIG.quadParams(7) });
    await ctx.play(S.q.show({ runTime: 1.2 }));
  });

  // the explore: the vertex rides up and down x = 3; c = vertex height + 9
  const C_DONE = 'Dipping below the axis: two crossings. Touching it: one. Above it: none. That\'s 2, 1 and 0 solutions.';
  const cText = () => X.quads.cs.map((c) => `${S.cSeen.includes(c) ? '●' : '○'} c = ${c}`).join('   ');
  beat('c-explore', {
    learn: 'Drag the lowest point up and down; that changes c. Find c = 7, 9 and 11, and count where the graph crosses the x-axis.',
    teach: 'Drag the white dot up and down.',
    ask: 'How does c change the number of x-intercepts of y = x² − 6x + c?',
    answer: 'Raising c lifts the U: at c = 7 it crosses twice, at c = 9 it touches at x = 3, at c = 11 it misses the axis, so 2, 1 and 0 real solutions.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('c')]);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.q.mobs]);
    const { lo, hi, snap, start } = X.cExp;
    S.c = start + 9;
    S.cSeen = [];
    S.ro = readoutOf(ctx, [
      { id: 'eq', tex: 'y', value: () => ex(`x^2 - 6x + ${pink('c')}`), color: K.text },
      { id: 'c', tex: pink('c'), value: () => String(S.c), color: K.pink },
      { id: 'n', tex: '\\text{crossings}', value: () => String(FIG.crossings(S.c)), color: K.text },
    ]);
    S.count = counter(ctx, cText());
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.quads, ins(S.ro.inset(), counterIns(ctx)), 0.8), S.q.to(FIG.quadParams(S.c), { runTime: 0.8 })]));
    S.q.mobs[0].addUpdater(() => { const p = FIG.quadParams(S.c); if (S.q.params().k !== p.k) S.q.set(p); });
    // the blue crossing dots follow the graph's x-intercepts (none when the U misses the axis)
    S.xd = [0, 1].map((k) => {
      const d = dot([3, 0], K.truth, 6, 'cross');
      d.addUpdater((m) => { const xs = FIG.quadXs(S.c), x = xs[Math.min(k, xs.length - 1)]; const on = xs.length > k; m.p = [on ? x : 3, 0]; m.style.opacity = on ? 1 : 0; });
      return d;
    });
    ctx.scene.add(...S.xd);
    const keep = (c) => { if (X.quads.cs.includes(c) && !S.cSeen.includes(c)) S.cSeen.push(c); };
    const done = () => X.quads.cs.every((c) => S.cSeen.includes(c));
    S.h = CH10.handle(ctx.scene, [3, start], { id: 'c', snap, project: CH10.onSegment([3, lo], [3, hi]), valueText: (p) => `c = ${p[1] + 9}` });
    S.h.on('change', (ev) => { S.c = Math.round(ev.p[1] / snap) * snap + 9; });
    S.h.on('release', () => {
      S.c = Math.round(S.h.p()[1] / snap) * snap + 9;
      keep(S.c);
      S.count.setContent(cText());
      Object.assign(ctx.store, { c: S.c, seen: S.cSeen.slice() });
      if (done()) { try { say(ctx, C_DONE, 'Two, one, then no crossings.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.seen) for (const c of ctx.store.seen) keep(c);
      if (ctx.store.c !== undefined) { S.c = ctx.store.c; S.h.setDraft([3, S.c - 9]); }
      S.count.setContent(cText());
      if (done()) say(ctx, C_DONE, 'Two, one, then no crossings.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.cSeen.length });
    S.h.lock();
    await moveOn(ctx);
  });

  beat('why-count', {
    learn: 'Completing the square, y = (x − 3)² + c − 9: the lowest point is at height c − 9. Below 0: two crossings; at 0, one; above, none.',
    teach: 'Watch the lowest point\'s height.',
    ask: 'Why does c = 9 give exactly one solution?',
    answer: 'y = (x − 3)² + c − 9 has its lowest point at height c − 9; for c = 9 that is 0, so the U touches the x-axis only at x = 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('c')]);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.q.mobs]);
    S.q.mobs[0].updaters.length = 0;
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([cam(ctx, WD.quads, S.eq.inset(), 0.8), S.q.to(FIG.quadParams(7), { runTime: 0.8 })]));
    await ctx.play(S.eq.add(ex(`y = x^2 - 6x + ${pink('c')}`), { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', ex(`y = (x - 3)^2 + ${pink('c - 9')}`), ['a'], { key: [[pink('c'), pink('c - 9')]] }));
    await ctx.play(S.eq.add(gray('\\text{complete the square}'), { id: 'n' }).anim);
    // the lowest point's height: a pink dashed drop from the axis, with its value; at 0 it shrinks to a pink dot
    const k = () => S.q.params().k;
    S.hs = seg([3, 0], [3, -2], K.pink, { width: 3, dash: '6 5', z: 9 });
    S.hs.addUpdater((m) => { m.pts = [[3, 0], [3, k()]]; m.style.opacity = Math.abs(k()) < 0.05 ? 0 : 1; });
    S.hd = dot([3, 0], K.pink, 6);
    S.hd.addUpdater((m) => { m.style.opacity = Math.abs(k()) < 0.05 ? 1 : 0; });
    S.hl = wl(pink('c - 9 = -2'), [3, 0], sz(ctx, 18, 15), K.pink, { align: 'left', dx: 12 * ctx.uiScale, cls: 'ap-eq' });
    S.hl.addUpdater((m) => { const v = Math.round(k()); m.at = [3, k() / 2]; const t = pink(`c - 9 = ${v < 0 ? '-' : ''}${Math.abs(v)}`); m.setContent(t); });
    await ctx.play(AnimGroup([Create(S.hs, { runTime: 0.5 }), FadeIn(S.hd, { runTime: 0.3 }), FadeIn(S.hl, { runTime: 0.4 })]));
    for (const c of [11, 9]) {
      await ctx.wait(ctx.rebuilding ? 0 : 0.6);
      await ctx.play(S.q.to(FIG.quadParams(c), { runTime: 1 }));
    }
  });

  beat('approx-exact', {
    learn: 'The graph says about 1.59 and 4.41. Algebra says exactly 3 − √2 and 3 + √2. Graphs are quick and show the picture; algebra is exact.',
    teach: 'Compare readings with exact values.',
    ask: 'What does each method give for x² − 6x + 7 = 0?',
    answer: 'The graph gives approximations, x ≈ 1.59 and x ≈ 4.41; algebra gives the exact 3 ± √2. Each has its use: a builder wants 4.41, a proof wants 3 + √2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.q.mobs]);
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([cam(ctx, WD.quads, S.eq.inset(), 0.6), S.q.to(FIG.quadParams(7), { runTime: 0.8 })]));
    const xs = FIG.quadXs(7);
    S.rd = [reading(ctx, xs[0], '\\approx 1.59'), reading(ctx, xs[1], '\\approx 4.41')];
    await ctx.play(LaggedStart(S.rd.map((r) => r.show(0.5)), { lagRatio: 0.5 }));
    await ctx.play(S.eq.add(ex('x^2 - 6x + 7 = 0'), { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', 'x = 3 - \\sqrt{2} = 1.5857\\ldots', ['a']));
    await ctx.play(fromLine(S.eq, 'c', 'x = 3 + \\sqrt{2} = 4.4142\\ldots', ['a']));
  });

  // ================================================================== where two graphs meet
  const LINES = [{ id: 'x28', text: 'x = 2.8', tex: true }, { id: 'x04', text: 'x = 0.4', tex: true }, { id: 'both', text: 'x = 2.8 \\text{ and } x = 0.4', tex: true }];
  const LINES_SAY = {
    x28: 'Right: at x = 2.8 both sides equal 0.4. The solution is the x where the graphs meet.',
    x04: '0.4 is the height where they meet: the value of both sides. The solution is the x there, 2.8.',
    both: 'There\'s one unknown, x. The point (2.8, 0.4) says: at x = 2.8 both sides equal 0.4.',
  };
  const LINES_TINT = () => [TG('2.8'), TP('0.4')];
  beat('lines-guess', {
    learn: 'Graph each side of 6 − 2x = 3x − 8. The lines meet at (2.8, 0.4). What is the solution?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What does the meeting point (2.8, 0.4) tell us about 6 − 2x = 3x − 8?',
    answer: 'x = 2.8 is the solution: there the two sides have the same value, 0.4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, LINES_TINT());
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    const w = options(ctx, LINES);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.lines, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.9)]));
    await ctx.play(S.eq.add(`6 - 2x = ${lav('3x - 8')}`, { id: 'a' }).anim);
    S.l1 = curveOf(ctx, FIG.lin, { params: X.lines.left });
    S.l2 = curveOf(ctx, FIG.lin, { params: X.lines.right, color: K.lav });
    await ctx.play(AnimGroup([S.l1.show({ runTime: 1 }), Succession([E.Wait(0.4), S.l2.show({ runTime: 1 })])]));
    S.m = dot(X.lines.meet, K.text, 6);
    S.mn = name(ctx, '(2.8,\\ 0.4)', X.lines.meet, 'r');
    await ctx.play(AnimGroup([FadeIn(S.m, { runTime: 0.4 }), Write(S.mn, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x28' });
    say(ctx, LINES_SAY[g] || LINES_SAY.x28, 'The solution is the x: 2.8.');
    await ctx.play(w.reveal('x28'));
  });

  beat('intersect', {
    learn: 'Algebra agrees: 14 = 5x, so x = 2.8. Where two graphs meet, their heights match, so the two sides are equal there.',
    teach: 'Follow the gold line to the x-axis.',
    ask: 'Why is the x of the meeting point the solution?',
    answer: 'At that x the two graphs have the same height, so 6 − 2x and 3x − 8 are equal there; algebra gives 5x = 14, x = 2.8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, LINES_TINT());
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.eq.keep(), S.l1.mobs, S.l2.mobs, S.m, S.mn]);
    await ctx.play(cam(ctx, WD.lines, S.eq.inset(), 0.6));
    S.md = goldDrop(X.lines.meet);
    S.mr = reading(ctx, 2.8, gold('2.8'));
    await ctx.play(Create(S.md, { runTime: 0.6 }));
    await ctx.play(S.mr.show());
    // −2x and −8 cross the = and change sign: 6 + 8 = 3x + 2x, that is 14 = 5x
    await ctx.play(fromLine(S.eq, 'b', '14 = 5x', ['a'], { key: [['6', '14'], ['3x', '5x']] }));
    await ctx.play(fromLine(S.eq, 'c', `x = \\tfrac{14}{5} = ${gold('2.8')}`, ['b']));
    // the check: both sides at 2.8 are 0.4, the meeting point's height (the first two lines make room)
    await ctx.play(AnimGroup([S.eq.remove('a'), S.eq.remove('b')]));
    await ctx.play(fromLine(S.eq, 'd', `6 - 2(2.8) = ${pink('0.4')}`, ['c', S.mn]));
    await ctx.play(fromLine(S.eq, 'e', `${lav('3(2.8) - 8')} = ${pink('0.4')}`, ['c', S.mn]));
  });

  beat('one-graph', {
    learn: 'Or subtract one side from the other: 14 − 5x = 0. Its graph crosses the x-axis at the same x, 2.8. Both pictures give one answer.',
    teach: 'Watch the new line cross at 2.8.',
    ask: 'How do the two graphical methods compare?',
    answer: 'Graphing both sides and reading where they meet, or graphing their difference and reading where it is 0, give the same x: the difference is 0 exactly where the sides are equal.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, LINES_TINT());
    ctx.say();
    await ctx.play(S.eq.clear());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([S.eq.add(`6 - 2x = ${lav('3x - 8')}`, { id: 'a' }).anim, toColor([S.l1.mobs, S.l2.mobs, S.mn, S.md], K.muted), toFill(S.m, K.muted)]));
    await ctx.play(fromLine(S.eq, 'b', `(6 - 2x) - (${lav('3x - 8')}) = 0`, ['a']));
    await ctx.play(fromLine(S.eq, 'c', '14 - 5x = 0', ['b']));
    S.l3 = curveOf(ctx, FIG.lin, { params: X.lines.diff });
    S.l3n = name(ctx, 'y = 14 - 5x', [1.4, 7], 'r');
    await ctx.play(AnimGroup([S.l3.show({ runTime: 1.1 }), Succession([E.Wait(0.6), Write(S.l3n, { runTime: 0.5 })])]));
    await ctx.play(E.Indicate(S.mr.lab, { runTime: 0.8 }));
  });

  // ================================================================== back to the hook: a window, and zooming in
  beat('interval', {
    learn: 'Back to our hard equation, moved to one side. Graph it for x from 1 to 6. In that window it crosses the x-axis twice.',
    teach: 'Find both crossings in the window.',
    ask: 'How many solutions has the equation between 1 and 6?',
    answer: 'Two: the graph of y = x³ − 8x² + 16x − 3√x crosses the x-axis twice for 1 ≤ x ≤ 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.window, S.eq.inset(), 0.9)]));
    await ctx.play(S.eq.add(HOOK_TEX, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', HOOK_ONE, ['a'], { key: [[lav('3\\sqrt{x}'), '- 3\\sqrt{x}']] }));
    S.marks = [vLine(ctx, 1), vLine(ctx, 6)];
    await ctx.play(AnimGroup(S.marks.map((m) => Create(m, { runTime: 0.5 }))));
    S.hd = curveOf(ctx, FIG.hookD, { domain: [1, 6] });
    await ctx.play(S.hd.show({ runTime: 1.4 }));
  });

  beat('zoom-in', {
    learn: 'Zoom in on a crossing and the grid gets finer, so we can read more digits: x ≈ 2.64, then x ≈ 5.15.',
    teach: 'Watch the grid as the view zooms.',
    ask: 'How do we read a solution to two decimals from a graph?',
    answer: 'Zoom in on the crossing until the grid lines are 0.01 apart; the crossings are at x ≈ 2.64 and x ≈ 5.15.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const s = X.hook.sols, i = S.eq.inset();
    await ctx.play(cam(ctx, WD.zoom1, i, 1.5));
    await ctx.play(cam(ctx, WD.zoom2, i, 1.5));
    S.z1 = reading(ctx, s[2], '\\approx 2.64', { align: 'right' });
    await ctx.play(S.z1.show(0.5));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(cam(ctx, WD.window, i, 1.5));
    await ctx.play(cam(ctx, WD.zoom3, i, 1.8));
    S.z2 = reading(ctx, s[3], '\\approx 5.15', { align: 'left' });
    await ctx.play(S.z2.show(0.5));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(cam(ctx, WD.window, i, 1.5));
  });

  // ================================================================== inequalities: above or below the axis
  beat('ineq-idea', {
    learn: 'Inequalities too: 2x − 5 ≥ 2 means y = 2x − 7 is 0 or more. Keep the x\'s where the graph is on or above the axis: [3.5, ∞).',
    teach: 'Read the card.',
    ask: 'How do you solve 2x − 5 ≥ 2 graphically?',
    answer: 'Move every term to one side, 2x − 7 ≥ 0, graph y = 2x − 7, and keep the x\'s where the graph is on or above the x-axis: [3.5, ∞).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    // on a phone where the card takes nearly half the stage's height (teaching mode on a 360 px phone: half; elsewhere a third),
    // the plane is squeezed into a strip under the lines and the y-axis numbers rise behind them: there the lines sit at the
    // right, clear of the y-axis (left of center here) and its numbers, and the steep top of the graph passes behind them instead
    const card = sideCard(ctx, CARD_INEQ), bi = ctx.scene.baseInsets;
    S.eq = eqsOf(ctx, ctx.narrow && card.rect().h > 0.45 * (ctx.size.h - bi.top - bi.bottom) ? { align: 'right' } : {});
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.two, S.eq.inset(), 1)]));
    S.g = curveOf(ctx, FIG.lin, { params: X.two.params });
    await ctx.play(AnimGroup([S.g.show({ runTime: 0.9 }), S.eq.add('2x - 5 \\ge 2', { id: 'a' }).anim]));
    await ctx.play(fromLine(S.eq, 'b', '2x - 7 \\ge 0', ['a'], { key: [['2', '- 2']] }));
    S.gp = part(ctx, FIG.lin, [3.5, 100], X.two.params);
    await ctx.play(S.gp.show({ runTime: 0.8 }));
    await ctx.play(drop(ctx, FIG.lin, [3.5, 100], X.two.params));
    S.iv1 = ivOf(ctx, 'r', [3.5, Infinity]);
    await ctx.play(S.iv1.show());
    await ctx.play(S.eq.add(`x \\in ${blue('[3.5,\\ \\infty)')}`, { id: 'c' }).anim);
    await ctx.play(AnimGroup([cam(ctx, WD.two, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const BELOW = [{ id: 'r', text: '[-1,\\ 3]', tex: true }, { id: 'w1', text: '(-\\infty,\\ -1] \\cup [3,\\ \\infty)', tex: true }, { id: 'w2', text: '(-1,\\ 3)', tex: true }];
  const BELOW_SAY = {
    r: 'Right: from −1 to 3 the graph is on or below the axis. The ends count, since 0 ≤ 0.',
    w1: 'There the graph is above the axis, where y > 0. On or below means between: [−1, 3].',
    w2: 'At −1 and 3, y = 0, and 0 ≤ 0 is true, so the ends are included: [−1, 3].',
  };
  beat('below-guess', {
    learn: 'Solve x² − 2x − 3 ≤ 0 from its graph. Which x\'s make it true?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve x² − 2x − 3 ≤ 0.',
    answer: '[−1, 3]: the graph is on or below the x-axis from x = −1 to x = 3, ends included because there y = 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    const w = options(ctx, BELOW);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.below, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.9)]));
    S.qd = curveOf(ctx, FIG.quad);
    await ctx.play(AnimGroup([S.qd.show({ runTime: 1.1 }), S.eq.add(ex('x^2 - 2x - 3 \\le 0'), { id: 'a' }).anim]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, BELOW_SAY[g] || BELOW_SAY.r, 'On or below the axis: [−1, 3].');
    await ctx.play(w.reveal('r'));
  });

  beat('below', {
    learn: 'The ends are where y = 0: (x + 1)(x − 3) = 0 gives −1 and 3. Between them the U is below the axis. So: [−1, 3].',
    teach: 'Watch the blue stretch drop.',
    ask: 'Where do the ends of the solution come from?',
    answer: 'From the equation x² − 2x − 3 = 0, whose solutions −1 and 3 are where the graph crosses the axis; the inequality then keeps the stretch where the graph is below.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('[−1, 3]')]);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.eq.keep(), S.qd.mobs]);
    await ctx.play(cam(ctx, WD.below, S.eq.inset(), 0.7));
    await ctx.play(fromLine(S.eq, 'b', ex('x^2 - 2x - 3 = 0'), ['a']));
    await ctx.play(S.eq.replace('b', '(x + 1)(x - 3) = 0', { runTime: 1.2 }));
    await ctx.play(fromLine(S.eq, 'c', `x = ${gold('-1')} \\text{ or } x = ${gold('3')}`, ['b'], { key: [['+ 1', '-1'], ['- 3', '3']] }));
    S.br = [reading(ctx, -1, '-1'), reading(ctx, 3, '3')];
    await ctx.play(AnimGroup([fly(ctx, S.eq, 'c', '1', 0, -1, '-1'), fly(ctx, S.eq, 'c', '3', 0, 3, '3')]));
    await ctx.play(AnimGroup(S.br.map((r) => r.show(0.3))));
    S.qp = part(ctx, FIG.quad, [-1, 3]);
    await ctx.play(S.qp.show({ runTime: 0.8 }));
    await ctx.play(drop(ctx, FIG.quad, [-1, 3]));
    S.iv1 = ivOf(ctx, 'm', [-1, 3]);
    await ctx.play(S.iv1.show());
  });

  const STRICT = [{ id: 'r', text: '(-\\infty,\\ -1) \\cup (3,\\ \\infty)', tex: true }, { id: 'w1', text: '(-\\infty,\\ -1] \\cup [3,\\ \\infty)', tex: true }, { id: 'w2', text: '(-1,\\ 3)', tex: true }];
  const STRICT_SAY = {
    r: 'Right: strictly above the axis is outside −1 and 3, and the ends, where y is 0, are left out.',
    w1: 'At −1 and 3, y = 0, and 0 > 0 is false: open ends, written with parentheses.',
    w2: 'Between −1 and 3 the graph is below the axis. > 0 means above: outside them.',
  };
  beat('strict-guess', {
    learn: 'Now x² − 2x − 3 > 0. Which x\'s make it true?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve x² − 2x − 3 > 0.',
    answer: '(−∞, −1) ∪ (3, ∞): the graph is strictly above the x-axis outside −1 and 3; the ends, where y = 0, are not included.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.eq.keep(), S.qd.mobs, S.br.map((r) => r.mobs)]);
    S.ax = null;
    const w = options(ctx, STRICT);
    await ctx.play(AnimGroup([S.eq.remove('b'), S.eq.remove('c'), cam(ctx, WD.below, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.7)]));
    await ctx.play(S.eq.replace('a', ex('x^2 - 2x - 3 > 0'), { runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, STRICT_SAY[g] || STRICT_SAY.r, 'Above the axis, ends left out.');
    await ctx.play(w.reveal('r'));
    S.qp = [part(ctx, FIG.quad, [-100, -1]), part(ctx, FIG.quad, [3, 100])];
    await ctx.play(AnimGroup(S.qp.map((p) => p.show({ runTime: 0.8 }))));
    await ctx.play(AnimGroup([drop(ctx, FIG.quad, [-100, -1]), drop(ctx, FIG.quad, [3, 100])]));
    S.ivs = [ivOf(ctx, 'l', [-Infinity, -1], [true, true]), ivOf(ctx, 'r', [3, Infinity], [true, true])];
    await ctx.play(AnimGroup(S.ivs.map((v) => v.show())));
  });

  // ================================================================== two graphs, and unions
  const TWO_NAMES = [['(-1.57,\\ 3.35)', [-1.57, 3.35], 'ur'], ['(0.77,\\ -0.15)', [0.77, -0.15], 'r']]; // the meeting points' names
  const TWO = [{ id: 'r', text: '[-1.57,\\ 0.77]', tex: true }, { id: 'w1', text: '(-\\infty,\\ -1.57] \\cup [0.77,\\ \\infty)', tex: true }, { id: 'w2', text: '[-0.15,\\ 3.35]', tex: true }];
  const TWO_SAY = {
    r: 'Right: between the meeting points the parabola is under the line: about [−1.57, 0.77].',
    w1: 'Outside the meeting points the parabola is above the line. On or below is between: [−1.57, 0.77].',
    w2: 'Those are the heights where they meet. The solutions are x\'s: [−1.57, 0.77].',
  };
  beat('two-graph-guess', {
    learn: 'Solve 2.5x² + 0.5x − 2 ≤ 1 − 1.5x. Where is the white graph on or below the lavender one?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve 2.5x² + 0.5x − 2 ≤ 1 − 1.5x.',
    answer: 'About [−1.57, 0.77]: between the x\'s of the two meeting points the parabola is on or below the line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.ax = null;
    S.eq = eqsOf(ctx);
    const w = options(ctx, TWO);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.twoGraph, roomFor(ctx, WD.twoGraph, ins(S.eq.inset(), { bottom: w.inset().bottom }), TWO_NAMES), 0.9)]));
    await ctx.play(S.eq.add(ex(`2.5x^2 + 0.5x - 2 \\le ${lav('1 - 1.5x')}`), { id: 'a' }).anim);
    S.p1 = curveOf(ctx, FIG.par);
    S.p2 = curveOf(ctx, FIG.lin, { params: { a: -1.5, k: 1 }, color: K.lav });
    await ctx.play(AnimGroup([S.p1.show({ runTime: 1.1 }), Succession([E.Wait(0.4), S.p2.show({ runTime: 1 })])]));
    const [A, B] = X.twoGraph.meets;
    S.pm = [dot(A, K.text, 6), dot(B, K.text, 6)];
    S.pn = TWO_NAMES.map(([t, p, d]) => name(ctx, t, p, d));
    await ctx.play(AnimGroup([FadeIn(S.pm, { runTime: 0.4 }), ...S.pn.map((n) => Write(n, { runTime: 0.5 }))]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, TWO_SAY[g] || TWO_SAY.r, 'Under the line between them.');
    await ctx.play(w.reveal('r'));
  });

  beat('two-graph', {
    learn: 'Drop the meeting points to the x-axis: the solution runs from about −1.57 to 0.77. Moved to one side, 2.5x² + 2x − 3 ≤ 0 says the same.',
    teach: 'Follow the gold lines to the axis.',
    ask: 'Why do both pictures give the same interval?',
    answer: 'The parabola is below the line exactly where their difference 2.5x² + 2x − 3 is below 0, so the meeting points are its x-intercepts.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.eq.keep(), S.p1.mobs, S.p2.mobs, S.pm, S.pn]);
    S.ax = null;
    await ctx.play(cam(ctx, WD.twoGraph, roomFor(ctx, WD.twoGraph, S.eq.inset(), TWO_NAMES), 0.7));
    const xs = FIG.roots(FIG.parOne, -3, 3), [A, B] = X.twoGraph.meets;
    S.pp = part(ctx, FIG.par, xs);
    await ctx.play(S.pp.show({ runTime: 0.8 }));
    S.pd = [goldDrop([xs[0], FIG.par(xs[0])]), goldDrop([xs[1], FIG.par(xs[1])])];
    S.pr = [reading(ctx, xs[0], gold(FIG.r2(A[0]).replace('−', '-'))), reading(ctx, xs[1], gold(String(B[0])))];
    await ctx.play(AnimGroup(S.pd.map((d) => Create(d, { runTime: 0.6 }))));
    await ctx.play(AnimGroup(S.pr.map((r) => r.show())));
    S.iv1 = ivOf(ctx, 'm', xs);
    await ctx.play(S.iv1.show());
    // the one-side picture: 1 and −1.5x cross the ≤ and change sign
    await ctx.play(fromLine(S.eq, 'b', ex('2.5x^2 + 2x - 3 \\le 0'), ['a'], { key: [['0.5x', '2x'], ['- 2', '- 3']] }));
    await ctx.play(S.eq.add(`x \\in ${blue('[-1.57,\\ 0.77]')}`, { id: 'c' }).anim);
    S.p3 = curveOf(ctx, FIG.parOne);
    await ctx.play(AnimGroup([toColor([S.p1.mobs, S.p2.mobs, S.pp.mobs, S.pn], K.muted), toFill(S.pm, K.muted), S.p3.show({ runTime: 1.1 })]));
  });

  const CUBIC = [{ id: 'r', text: '[-0.66,\\ 0.79] \\cup [3.87,\\ \\infty)', tex: true }, { id: 'w1', text: '[3.87,\\ \\infty)', tex: true }, { id: 'w2', text: '(-\\infty,\\ -0.66] \\cup [0.79,\\ 3.87]', tex: true }];
  const CUBIC_SAY = {
    r: 'Right: the graph is above the axis in two stretches, so the answer is a union of two intervals.',
    w1: 'That\'s only the right stretch. Between −0.66 and 0.79 the graph is above the axis too.',
    w2: 'Those are the stretches below the axis, where y ≤ 0. We want y ≥ 0.',
  };
  // the three readings; −0.66 and 0.79 turn away from each other
  const cubicReadings = (ctx) => FIG.roots(FIG.cubic, -3, 6).map((x, k) => reading(ctx, x, FIG.r2(x).replace('−', '-'), { align: ['right', 'left', 'center'][k] }));
  beat('cubic-guess', {
    learn: 'Solve x³ − 4x² ≥ −2. Moved to one side: x³ − 4x² + 2 ≥ 0. Where is this graph on or above the axis?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve x³ − 4x² ≥ −2.',
    answer: 'About [−0.66, 0.79] ∪ [3.87, ∞): x³ − 4x² + 2 is on or above the x-axis on those two stretches.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.ax = null;
    S.eq = eqsOf(ctx);
    const w = options(ctx, CUBIC);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.cubic, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.9)]));
    await ctx.play(S.eq.add(ex('x^3 - 4x^2 \\ge -2'), { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', ex('x^3 - 4x^2 + 2 \\ge 0'), ['a'], { key: [['-2', '+ 2']] }));
    S.cb = curveOf(ctx, FIG.cubic);
    await ctx.play(S.cb.show({ runTime: 1.3 }));
    S.cr = cubicReadings(ctx);
    await ctx.play(LaggedStart(S.cr.map((r) => r.show()), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, CUBIC_SAY[g] || CUBIC_SAY.r, 'Two stretches above: a union.');
    await ctx.play(w.reveal('r'));
  });

  beat('cubic', {
    learn: 'Two blue stretches make a union: [−0.66, 0.79] ∪ [3.87, ∞), ends to two decimals. The graph shows every stretch at once.',
    teach: 'Watch both blue stretches drop.',
    ask: 'What does the graph show that would be hard to find by algebra?',
    answer: 'All three crossings (no factoring rule finds them) and which stretches lie above the axis, so the whole solution set at once.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.eq.keep(), S.cb.mobs, S.cr.map((r) => r.mobs)]);
    S.ax = null;
    await ctx.play(cam(ctx, WD.cubic, S.eq.inset(), 0.7));
    const xs = FIG.roots(FIG.cubic, -3, 6), d1 = [xs[0], xs[1]], d2 = [xs[2], 100];
    S.cp = [part(ctx, FIG.cubic, d1), part(ctx, FIG.cubic, d2)];
    await ctx.play(AnimGroup(S.cp.map((p) => p.show({ runTime: 0.8 }))));
    await ctx.play(AnimGroup([drop(ctx, FIG.cubic, d1), drop(ctx, FIG.cubic, d2)]));
    S.ivs = [ivOf(ctx, 'm', d1), ivOf(ctx, 'r', [xs[2], Infinity])];
    await ctx.play(AnimGroup(S.ivs.map((v) => v.show())));
    await ctx.play(S.eq.add(`x \\in ${blue('[-0.66,\\ 0.79] \\cup [3.87,\\ \\infty)')}`, { id: 'c' }).anim);
  });

  // ================================================================== your turn
  const YT = ex('x^3 - 2x^2 - x \\le -2');
  beat('your-turn', {
    learn: 'Your turn. Solve x³ − 2x² − x ≤ −2. Move every term to one side, sketch the cubic through its crossings, and read the stretches.',
    teach: 'Type the answer, then press Check.',
    ask: 'Solve x³ − 2x² − x ≤ −2.',
    answer: '(−∞, −1] ∪ [1, 2]: moved to one side it is x³ − 2x² − x + 2 ≤ 0, and that cubic, which crosses at −1, 1 and 2, is on or below the x-axis left of −1 and from 1 to 2; ≤ keeps the ends.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' (the summary's two options); a half-typed interval gets its gray message, not a cross
    const ans = (S.ans = AP.answer(ctx, {
      kind: 'interval', prompt: 'Solve x³ − 2x² − x ≤ −2. Type the solution as intervals.', answer: X.yt.answer,
      hints: X.yt.hints,
      fallback: 'Move −2 across: x³ − 2x² − x + 2 ≤ 0. Sketch the cubic through −1, 1 and 2; keep where it’s on or below the axis.',
    }));
    // the inequality asked about, large, and under it the graph's crossings in gray (they stand in for the graph, which the
    // keypad leaves no room for), in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    const cx = i.left + (w - i.left - i.right) / 2, cy = i.top + (h - i.top - i.bottom) / 2, u = ctx.uiScale;
    // (each smaller where the room between the Back and Continue zones is narrower than it: an upright phone in teaching mode)
    const room = w - i.left - i.right - 16, fitPx = (tex, px) => { const m = W.measure(tex, { tex: true, size: px * u }).w; return m > room ? Math.floor(px * room / m * 10) / 10 : px; };
    const ytNote = gray(`\\begin{array}{c}\\text{The graph of } ${ex('y = x^3 - 2x^2 - x + 2')} \\\\ \\text{crosses the x-axis at } x = -1,\\ 1 \\text{ and } 2. \\end{array}`);
    const big = fitPx(YT, ctx.narrow ? 28 : 38), small = fitPx(ytNote, ctx.narrow ? 14 : 18);
    S.ytL = new Label(YT, { space: 'hud', at: [cx, cy - 0.9 * small * u], valign: 'bottom', size: big, color: K.text, z: 20 });
    S.ytN = new Label(ytNote, { space: 'hud', at: [cx, cy], valign: 'top', size: small, color: K.muted, z: 20 });
    await ctx.play(AnimGroup([Write(S.ytL, { runTime: 0.8 }), Succession([E.Wait(0.5), FadeIn(S.ytN, { runTime: 0.5 })])]));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'This cubic rises from far below and crosses at −1, 1, 2. On or below the axis: left of −1 and from 1 to 2. Not [−1, 2]: at 0, y = 2.',
    teach: 'Compare the blue with the gray bar.',
    ask: 'Why is [−1, 2] not the solution?',
    answer: '"Between the crossings" is the rule for a U, whose middle dips below the axis. This cubic is above the axis between −1 and 1 (at x = 0, y = 2, and 2 ≤ 0 is false) and below it everywhere left of −1, so the solution is (−∞, −1] ∪ [1, 2].',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TM('[−1, 2]')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.ax = null;
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.yt, S.eq.inset());
    await ctx.play(AnimGroup([plane(ctx), S.eq.add(YT, { id: 'a' }).anim]));
    // −2 crosses the ≤ and becomes + 2; grouping pulls out x − 2; the factored line replaces the oldest (three at most)
    await ctx.play(fromLine(S.eq, 'b', ex('x^3 - 2x^2 - x + 2 \\le 0'), ['a'], { key: [['-2', '+ 2']] }));
    await ctx.play(fromLine(S.eq, 'c', `${ex('x^2(x - 2) - (x - 2) \\le 0')} \\;\\; ${gray('\\text{group}')}`, ['b']));
    await ctx.play(S.eq.remove('a'));
    await ctx.play(fromLine(S.eq, 'd', '(x + 1)(x - 1)(x - 2) \\le 0', ['c']));
    // the three factors' zeros fly to the axis as the gold readings
    const R = X.yt.roots;
    S.yr = R.map((x) => reading(ctx, x, x < 0 ? '-1' : String(x)));
    await ctx.play(AnimGroup([fly(ctx, S.eq, 'd', '1', 0, -1, '-1'), fly(ctx, S.eq, 'd', '1', 1, 1, '1'), fly(ctx, S.eq, 'd', '2', 0, 2, '2')]));
    await ctx.play(AnimGroup(S.yr.map((r) => r.show(0.3))));
    S.yc = curveOf(ctx, FIG.yt);
    await ctx.play(S.yc.show({ runTime: 1.3 }));
    // the stretches on or below the axis turn blue and drop onto it
    const d1 = [-100, -1], d2 = [1, 2];
    S.yp = [part(ctx, FIG.yt, d1), part(ctx, FIG.yt, d2)];
    await ctx.play(AnimGroup(S.yp.map((p) => p.show({ runTime: 0.8 }))));
    await ctx.play(AnimGroup([drop(ctx, FIG.yt, d1), drop(ctx, FIG.yt, d2)]));
    S.yv = [ivOf(ctx, 'l', [-Infinity, -1], [true, false]), ivOf(ctx, 'm', [1, 2])];
    await ctx.play(AnimGroup([...S.yv.map((v) => v.show()), S.eq.remove('b')]));
    await ctx.play(S.eq.add(`x \\in ${blue('(-\\infty,\\ -1] \\cup [1,\\ 2]')}`, { id: 'e' }).anim);
    // the tempting answer, gray and dashed under the axis, and why it fails: at x = 0 the cubic is at 2, above the axis
    const yb = X.yt.barY;
    S.tb = fig(seg([-1, yb], [2, yb], K.muted, { width: 4, dash: '8 6', z: 7 }), 'tempting');
    S.tbe = [dot([-1, yb], K.muted, 5), dot([2, yb], K.muted, 5)];
    S.tbl = name(ctx, gray('[-1,\\ 2]'), [0.5, yb], 'u', K.muted);
    S.tbl.dy = 16 * ctx.uiScale; S.tbl.valign = 'top';
    await ctx.play(AnimGroup([Create(S.tb, { runTime: 0.7 }), FadeIn(S.tbe, { runTime: 0.4 }), Write(S.tbl, { runTime: 0.5 })]));
    S.y0 = dot([0, 2], K.muted, 6);
    S.y0n = name(ctx, gray('y = 2 > 0'), [0, 2], 'ur', K.muted);
    await ctx.play(AnimGroup([FadeIn(S.y0, { runTime: 0.4 }), Write(S.y0n, { runTime: 0.5 })]));
  });

  // ================================================================== the hook resolved: a window can hide solutions
  beat('hidden', {
    learn: 'Our window from 1 to 6 hid something. Zoom into the corner at 0: the graph starts at 0, dips below the axis and comes back up at x ≈ 0.04.',
    teach: 'Watch the corner near 0 as we zoom.',
    ask: 'What does zooming in near x = 0 show?',
    answer: 'Two more solutions: x = 0 (both sides are 0) and x ≈ 0.04, where the graph dips below the axis and comes back; in the first view they were about a pixel apart.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.ax = null;
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.whole, S.eq.inset());
    await ctx.play(AnimGroup([plane(ctx), S.eq.add(HOOK_ONE, { id: 'a' }).anim]));
    S.hw = curveOf(ctx, FIG.hookD, { domain: [0, 60] });
    await ctx.play(S.hw.show({ runTime: 1.3 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.4);
    await ctx.play(cam(ctx, WD.hidden, S.eq.inset(), 2.4));
    S.h4 = reading(ctx, X.hook.sols[1], '\\approx 0.04');
    await ctx.play(S.h4.show(0.5));
  });

  const RESOLVE_SAY = {
    n4: 'You picked 4 solutions: right. Two hide near 0: x = 0 and x ≈ 0.04. The others are about 2.64 and 5.15.',
    n3: 'You picked 3 solutions. The first view showed 0, 2.64 and 5.15, but a fourth, about 0.04, hid right next to 0.',
    n2: 'You picked 2 solutions. Two crossings show clearly, but two more sit in the corner: 0 and about 0.04. Four in all.',
  };
  beat('resolve', {
    learn: 'Four solutions: 0, about 0.04, 2.64 and 5.15. Two were hiding in a corner. A graph shows only what its window shows.',
    teach: 'Compare your guess with the blue.',
    ask: 'How many solutions has x³ − 8x² + 16x = 3√x, and why did the first picture suggest fewer?',
    answer: 'Four: 0, ≈ 0.04, ≈ 2.64, ≈ 5.15. The two near 0 are so close together that the first window drew them as one point at the origin; zooming in separates them.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('four')]);
    ctx.say();
    await ctx.play(FIG.fade(S.h4.mobs, 0.3));
    const w = options(ctx, COUNT);
    w.setDraft(S.cGuess); w.lock();
    // on a phone the window opens further left, so the pair's reading clears the Back zone at the left edge
    const box = ctx.narrow ? [-4, WD.whole[1], WD.whole[2], WD.whole[3]] : WD.whole;
    await ctx.play(cam(ctx, box, ins(S.eq.inset(), { bottom: w.inset().bottom }), 1.8));
    const s = X.hook.sols;
    S.sd = s.map((x) => dot([x, 0], K.truth, 6, 'sol'));
    // the pair at the origin reads above the axis, left of the y-axis, where no graph runs
    S.sr = [reading(ctx, s[0], '0,\\ \\approx 0.04', { side: 'above', align: 'right', dx: -8 }), reading(ctx, s[2], '\\approx 2.64', { align: 'right' }), reading(ctx, s[3], '\\approx 5.15', { align: 'left' })];
    await ctx.play(LaggedStart(S.sd.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(S.sr.map((r) => r.show())));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    say(ctx, RESOLVE_SAY[S.cGuess] || RESOLVE_SAY.n4, 'Four solutions; two hid near 0.');
    await ctx.play(w.reveal('n4'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Move everything to one side and graph it: the solutions are the x-intercepts. Or graph both sides and find where they meet.',
    'For an inequality, keep the x\'s where the graph is above (≥ 0) or below (≤ 0) the axis; ends count only with ≤ or ≥.',
    'Graphs give approximate answers you can sharpen by zooming, and show every solution, if you look at the whole picture.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Solutions are x-intercepts, or where two graphs meet; inequalities are read from where a graph is above or below; graphs are approximate but show the whole picture, and a window can hide solutions.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: quantities that change together. A book 1 m from a lamp gets 900 lux of light. Move it to 3 m: how much now?',
    teach: 'Next: Modeling Variation',
    ask: 'What question does the next lesson start from?',
    answer: 'How the light on a book changes when it moves from 1 m to 3 m from a lamp: brightness varies inversely as the square of the distance.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const T = X.teaser, [lx, ly] = T.lamp, top = 1.3, u = ctx.uiScale;
    S.bx = T.x[0];
    S.lux = '900\\ \\text{lux}';
    S.meter = readoutOf(ctx, [{ id: 'lux', tex: '\\text{light meter}', value: () => S.lux, color: K.text }], { size: ctx.narrow ? 18 : 22 });
    camNow(ctx, WD.teaser, S.meter.inset());
    // our sketch: a table, a lamp (a stand, a shade and its bulb) and an upright book; a gold measure from the lamp to the book
    const table = seg([-0.8, top], [3.8, top], K.text, { width: 2 });
    const stand = seg([lx, top], [lx, ly - 0.2], K.text, { width: 2 });
    const shade = E.Poly([[lx - 0.32, ly + 0.05], [lx + 0.32, ly + 0.05], [lx + 0.15, ly + 0.45], [lx - 0.15, ly + 0.45]], { closed: true, stroke: K.text, width: 2, z: 8 });
    const bulb = new E.Dot([lx, ly - 0.05], { r: 7, style: { fill: 'none', stroke: K.text, width: 2 }, z: 8 });
    const book = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.15, z: 8 });
    const bw = T.book.w / 2;
    book.addUpdater((m) => { m.pts = [[S.bx - bw, top], [S.bx + bw, top], [S.bx + bw, top + T.book.h], [S.bx - bw, top + T.book.h]]; });
    const meas = seg([lx, 0.85], [1, 0.85], K.gold, { width: 2, z: 8 });
    meas.addUpdater((m) => { m.pts = [[lx, 0.85], [S.bx, 0.85]]; });
    const ml = wl('1\\text{ m}', [0.5, 0.85], sz(ctx, 17, 14), K.gold, { valign: 'top', dy: 6 * u, cls: 'ap-eq' });
    ml.addUpdater((m) => { m.at = [(lx + S.bx) / 2, 0.85]; const t = `${Math.round(S.bx)}\\text{ m}`; m.setContent(t); });
    await ctx.play(AnimGroup([Create(table, { runTime: 0.6 }), Create(stand, { runTime: 0.6 }), Create(shade, { runTime: 0.6 }), FadeIn(bulb, { runTime: 0.5 }), Create(book, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(meas, { runTime: 0.5 }), Write(ml, { runTime: 0.4 }), S.meter.show()]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(anim(1.4, (t) => { S.bx = lerp(T.x[0], T.x[1], t); }));
    S.lux = gray('?');
  });

  root.LESSON = { title: 'Solving Equations and Inequalities Graphically', beats, tint: [] };
})(window);
