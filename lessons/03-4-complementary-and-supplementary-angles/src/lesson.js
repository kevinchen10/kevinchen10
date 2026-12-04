// "Complementary and Supplementary Angles": the opening quote, then 12 beats. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (ramp) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors: the given angle gold, its complement periwinkle, its supplement pink, protractor coordinates teal, the learner's
// guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Anim } = E;
  const R = root.RAMP, FIG = root.FIG, K = FIG.K;
  const { tc, gd, cp, sp } = FIG;
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = mobs.flat(Infinity).filter(hasKid);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of
  // labels, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    const s = Math.max(4, Math.min(bw / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0)));
    return [o.x0, o.y0 - bp / s, o.x1, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));

  // ---- rows of text at the top: one row when they fit, else stacked
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 34) * ctx.uiScale);
  function rowsPlan(ctx, items) {
    const ui = ctx.uiScale, size = ctx.narrow ? 17 : 21;
    const widths = items.map((it) => W.measure(it.tex || it.text, { tex: !!it.tex, size: (it.size || size) * ui }).w);
    const gap = 26 * ui, total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    const one = total <= stageW(ctx);
    return { items, widths, gap, total, one, size, height: Math.ceil((one ? 1 : items.length) * lineH(ctx)) };
  }
  function rowsMake(ctx, plan, yTop) {
    const ui = ctx.uiScale, cx = centerX(ctx), lh = lineH(ctx);
    let x = cx - plan.total / 2;
    return plan.items.map((it, i) => {
      const w = plan.widths[i], y = plan.one ? yTop + lh / 2 : yTop + (i + 0.5) * lh;
      const at = plan.one ? [x + w / 2, y] : [cx, y];
      x += w + plan.gap;
      const o = { space: 'hud', at, size: it.size || plan.size, color: it.color || K.text, z: 30 };
      return it.tex ? new Label(it.tex, o) : Text(it.text, o);
    });
  }
  // the ramp's text rows sit just above the figure: one line on a wide stage, two on a narrow one
  const rampTop = (ctx) => (ctx.narrow ? 2 : 1) * lineH(ctx) + Math.round(8 * ctx.uiScale);

  // ---------------------------------------------------------------- the ramp picture
  const RAMP_Y1 = 7.1;
  const rampSpec = (ctx, ins) => ({ x0: -12.5, x1: 5.7, y0: 0, y1: RAMP_Y1, topPx: 8, botPx: 38, ins: merge({ top: rampTop(ctx) }, ins) });
  // on a phone the top of the ramp is zoomed in so the guess ray is long enough to drag
  const wallSpec = (ctx, ins) => (ctx.narrow
    ? { x0: -6.4, x1: 1.8, y0: 0.9, y1: RAMP_Y1, topPx: 8, botPx: 10, ins: merge({ top: rampTop(ctx) }, ins) }
    : rampSpec(ctx, ins));
  // on a phone the foot of the ramp is zoomed in, so the protractor is big enough to read
  const footSpec = (ctx, ins) => (ctx.narrow
    ? { x0: -12.7, x1: -4.4, y0: 0, y1: 3.4, topPx: 8, botPx: 40, ins: merge({ top: rampTop(ctx) }, ins) }
    : rampSpec(ctx, ins));
  const rampRowsY = (ctx, plan) => Math.max(ctx.insets.top + 4, ctx.scene.cam.toScreen([0, RAMP_Y1])[1] - 10 * ctx.uiScale - plan.height);
  const ARC_PX = (ctx) => (ctx.narrow ? 36 : 44);
  const ARC_B = (ctx) => (ctx.narrow ? 46 : 56); // the arcs at the foot of the ramp sit farther out, clear of the ground line

  // ground, house, plank, the four points
  function buildRamp(ctx, { points = true } = {}) {
    const g = FIG.ground(ctx), h = FIG.house(ctx), p = FIG.plank(ctx);
    const P = {
      A: FIG.point(ctx, R.A, 'A', 0, ctx.narrow ? 24 : -22), B: FIG.point(ctx, R.B, 'B', 0, 24),
      C: FIG.point(ctx, R.C, 'C', -17, -17), D: FIG.point(ctx, R.D, 'D', 0, 24),
    };
    S.ramp = { g, h, p, P };
    return { g, h, p, P, pts: points ? Object.values(P).flatMap((q) => q.mobs) : [] };
  }
  const drawRamp = (ctx, r) => LaggedStart([
    AnimGroup([Create(r.g.line, { runTime: 1 }), LaggedStart(r.g.hatch.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.05 })]),
    LaggedStart(r.h.mobs.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }),
    LaggedStart(r.p.mobs.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.2 }),
  ], { lagRatio: 0.35 });
  const writePoints = (r) => LaggedStart(['A', 'B', 'C', 'D'].map((k) => AnimGroup([FadeIn(r.P[k].dot, { runTime: 0.4 }), Write(r.P[k].lab, { runTime: 0.5 })])), { lagRatio: 0.25 });

  const arcAt = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ARC_PX(ctx), width: 2.5, fill: 0.16, size: ctx.narrow ? 16 : 18 }, o));
  const SQUARE_D = (ctx) => arcAt(ctx, R.D, R.C, R.B, { color: K.text, rpx: ctx.narrow ? 18 : 22, right: true, fill: 0, label: '' });

  // a filled wedge at vertex V (world), r in world units, from heading h0 sweeping `deg`
  const wedgeLocal = (r, deg, n = 14) => [[0, 0], ...Array.from({ length: n + 1 }, (_, i) => AN.polar([0, 0], r, deg * i / n))];
  const lerp = (a, b, t) => a + (b - a) * t;
  const rot = (p, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const scaleOf = (anim) => anim.target.s;

  // ================================================================== 2 ramp
  beat('ramp', {
    learn: 'In 1902, to show off a car’s power, someone drove one up a ramp onto a house. The ramp rose from the ground at 23°.',
    teach: 'A 1902 car climbs onto a house.',
    ask: 'Why would this picture have impressed people in 1902?',
    answer: 'Early cars often had to be pushed up even gentle slopes; climbing a ramp this steep showed unusual power.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, rampSpec(ctx));
    const r = buildRamp(ctx);
    S.car = FIG.car(ctx, { s: 0.4 });
    await ctx.play(drawRamp(ctx, r));
    await ctx.play(S.car.show());
    await ctx.wait(0.2);
    await ctx.play(S.car.roll(0.4, R.LENGTH - FIG.CAR_LENGTH - 1.8, { runTime: 3.6 }));
    await ctx.play(writePoints(r));
    S.arcB = arcAt(ctx, R.B, R.D, R.C, { color: K.given, label: 'measure', rpx: ARC_B(ctx) });
    await ctx.play(S.arcB.show());
  });

  // ================================================================== 3 wall
  const NEAR = (g) => R.wallClose(g);
  beat('wall', {
    learn: 'At the top, the ramp meets the wall of the house. How big is the angle between them? Drag to open your guess.',
    teach: 'Drag to show the angle at the top.',
    ask: 'What angle does the ramp make with the wall? What do you notice about 23 and 67?',
    answer: '67°; 23 + 67 = 90.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: `${gd('23')}+${cp('67')}=90` }, { text: 'complementary' }]);
    const a = cam(ctx, wallSpec(ctx), { runTime: 1.2 });
    const gOpts = { at: R.C, base: R.GUESS.base, dir: R.GUESS.dir, range: R.GUESS.range, snap: 1, start: 20, r: R.GUESS.r, id: 'wall', label: 'Your guess for the angle at the top: drag to open it' };
    const w = (S.guess = AN.rayGuess(ctx.scene, gOpts));
    await ctx.play(AnimGroup([a, FadeOut(S.car.mobs.filter(hasKid), { runTime: 0.8 }), FadeIn(w.mobs.filter((m) => !m.attrs || !m.attrs['data-track']), { runTime: 0.8 })]));
    const g = await ctx.ask(w, { default: R.wallValue() });
    if (NEAR(g)) ctx.say('67°. And 23 + 67 = 90: together they make a right angle. Two angles whose measures add to 90° are complementary.', 'The angle at the top: 67°.');
    else ctx.say(`It’s 67°; you guessed ${g}°. And 23 + 67 = 90, a right angle. Angles whose measures add to 90° are complementary.`, 'The angle at the top: 67°.');
    await ctx.play(w.reveal(R.wallValue(), { tol: 8, label: '' }));
    // on a phone a right guess lies along the ramp, where its yellow readout, the ✓ and the teal 67 would pile up:
    // the readout goes (it says what the teal reading says); the yellow ray and the ✓ stay
    if (ctx.narrow && NEAR(g)) gOpts.readout = false;
    S.wallArc = arcAt(ctx, R.C, R.D, R.B, { color: K.comp, fill: 0.2, label: '' });
    await ctx.play(S.wallArc.show());
    // a half protractor slides onto C, its base along the wall: the ramp crosses it at teal 67
    const sc = scaleOf(a), pr = 3.0;
    const start = [R.C[0] - 6, R.C[1] + 3];
    S.prot = AN.protractor(ctx.scene, { at: start, r: pr, kind: 'half', base: -90, dir: -1, id: 'wall-prot', ticks: { label: 0 } });
    await ctx.play(S.prot.show({ runTime: 1 }));
    await ctx.play(S.prot.moveTo({ at: R.C }, { runTime: 1.4 }));
    const ui = ctx.uiScale, tsz = ctx.narrow ? 17 : 20;
    S.teal67 = new Label('67', { at: AN.polar(R.C, pr, -157), dx: -4 * ui, dy: 22 * ui, size: tsz, color: K.coord, z: 28 });
    S.teal0 = new Label('0', { at: AN.polar(R.C, pr, -90), dx: 14 * ui, dy: 4 * ui, size: tsz, color: K.coord, z: 28 });
    S.sqD = SQUARE_D(ctx);
    await ctx.play(AnimGroup([Write(S.teal0, { runTime: 0.6 }), Write(S.teal67, { runTime: 0.7 }), S.sqD.show()]));
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(Write(rows[0], { runTime: 1 }));
    await ctx.play(Write(rows[1], { runTime: 0.8 }));
    void sc;
  });

  // ================================================================== 4 complement
  beat('complement', {
    learn: 'Each is the complement of the other. To find an angle’s complement, subtract its measure from 90°.',
    teach: 'Complements.',
    ask: 'Find the complement of 23° and the complement of 67°.',
    answer: '90 − 23 = 67°; 90 − 67 = 23°.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [
      { tex: `\\text{complement of }${gd('23^{\\circ}')}:\\ 90-23=${cp('67')}` },
      { tex: `\\text{complement of }${cp('67^{\\circ}')}:\\ 90-67=${gd('23')}` },
    ]);
    const a = cam(ctx, rampSpec(ctx), { runTime: 1.2 });
    await ctx.play(AnimGroup([a, S.prot.hide(), FadeOut([S.teal67, S.teal0, ...S.rows, ...S.guess.mobs].filter(hasKid), { runTime: 0.7 })]));
    const sc = scaleOf(a), r = ARC_PX(ctx) * ctx.uiScale / sc;
    // the gold 23° wedge lifts off at B and slides up to C, beside the periwinkle wedge
    const wedge = new PathMob(wedgeLocal(r, 23), { closed: true, stroke: K.given, width: 2, z: 11, style: { fill: K.given, fillOpacity: 0.3 } });
    const place = (t) => { const V = [lerp(R.B[0], R.C[0], t), lerp(R.B[1], R.C[1], t)]; wedge.pts = wedgeLocal(r, 23).map((p) => { const q = rot(p, 180 * t); return [V[0] + q[0], V[1] + q[1]]; }); };
    place(0);
    S.wedge = wedge;
    const dash = Line(R.C, [R.C[0] - 3.4, R.C[1]], { stroke: K.muted, width: 1.4, dash: '6 5', z: 5 });
    const sq = arcAt(ctx, R.C, R.D, [R.C[0] - 1, R.C[1]], { color: K.text, rpx: ctx.narrow ? 18 : 22, right: true, fill: 0, label: '' });
    S.sqC = sq; S.dash = dash;
    const lab = new Label('23^{\\circ}', { at: AN.polar(R.C, r, 191.5), dx: Math.cos(191.5 * RAD) * 26 * ctx.uiScale, dy: -Math.sin(191.5 * RAD) * 26 * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.given, z: 28 });
    S.wedgeLab = lab;
    ctx.scene.add(wedge);
    await ctx.play(Create(dash, { runTime: 0.8 }));
    await ctx.play(new Anim({ runTime: 1.8 }, { update: place, finish: () => place(1) }));
    await ctx.play(AnimGroup([sq.show(), Write(lab, { runTime: 0.6 })]));
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
  });

  // ================================================================== 5 supplement
  const SUPP_ITEMS = [{ id: 'd23', text: '23°' }, { id: 'd67', text: '67°' }, { id: 'd157', text: '157°' }, { id: 'd180', text: '180°' }];
  beat('supplement', {
    learn: 'At the foot of the ramp, B, it makes 23° with the ground. How big is the angle on its other side, ∠ABC? Tap your answer.',
    teach: 'Tap the size of angle ABC.',
    ask: 'Find ∡ABC. What are ∠ABC and ∠CBD called?',
    answer: '180 − 23 = 157°. They are supplementary: each is the supplement of the other.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SUPP_ITEMS));
    const plan = rowsPlan(ctx, [{ tex: `${gd('23')}+${sp('157')}=180` }, { text: 'supplementary' }]);
    const spec = footSpec(ctx, { bottom: w.inset().bottom });
    const a = cam(ctx, spec, { runTime: 1.2 });
    S.qArc = arcAt(ctx, R.B, R.C, R.A, { color: K.muted, label: '?', labelColor: K.muted, fill: 0, rpx: ARC_B(ctx) });
    await ctx.play(AnimGroup([
      a,
      FadeOut([S.wedge, S.wedgeLab, S.dash, S.sqC, S.wallArc, S.sqD, ...S.rows, ...S.guess.mobs, S.teal67, S.teal0].filter(hasKid), { runTime: 0.7 }),
    ]));
    await ctx.play(S.qArc.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd157' });
    if (g === 'd157') ctx.say('157°: the two angles at B fill the straight ground, 180°. Angles whose measures add to 180° are supplementary.', 'Both angles at the foot.');
    else if (g === 'd67') ctx.say('67 would make 90 with 23. But the two angles at B fill a straight line, 180°: ∡ABC = 157°.', 'Both angles at the foot.');
    else ctx.say('The two angles at B fill the straight ground, 180°, so ∡ABC = 180 − 23 = 157°. They’re supplementary.', 'Both angles at the foot.');
    await ctx.play(w.reveal('d157'));
    const pr = 2.4;
    S.prot = AN.protractor(ctx.scene, { at: R.B, r: pr, kind: 'half', base: 0, dir: 1, id: 'foot-prot', ticks: { label: 0 } });
    await ctx.play(S.prot.show({ runTime: 1 }));
    const ui = ctx.uiScale;
    const tl = (c, txt, dx, dy) => new Label(txt, { at: AN.polar(R.B, pr, c), dx: dx * ui, dy: dy * ui, size: ctx.narrow ? 16 : 19, color: K.coord, z: 28 });
    S.teal = [tl(0, '0', 12, 16), tl(23, '23', ctx.narrow ? 14 : 18, ctx.narrow ? -18 : -8), ctx.narrow ? tl(180, '180', -20, -14) : tl(180, '180', -16, 16)];
    S.arcB.set({ label: '' });
    await ctx.play(LaggedStart(S.teal.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    S.pinkArc = arcAt(ctx, R.B, R.C, R.A, { color: K.supp, label: 'measure', rpx: ARC_B(ctx) - 4, labelGap: ctx.narrow ? 36 : 14 });
    await ctx.play(AnimGroup([S.qArc.hide(), S.pinkArc.show()]));
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(Write(rows[0], { runTime: 1 }));
    await ctx.play(Write(rows[1], { runTime: 0.8 }));
  });

  // rows of text just above a figure whose camera spec is `spec` (never into the chrome at the top)
  const rowsAbove = (ctx, plan, spec) => Math.max(ctx.insets.top + 4, ctx.scene.cam.toScreen([0, spec.y1])[1] - (spec.topPx + 10) * ctx.uiScale - plan.height);

  // ================================================================== 6 kinds
  const KIND_CARDS = [
    { id: 'c1', text: 'the supplement of an acute angle', tag: '180° − acute' },
    { id: 'c2', text: 'the complement of an acute angle', tag: '90° − acute' },
    { id: 'c3', text: 'an angle equal to its own supplement', tag: 'x = 180° − x' },
  ];
  const KIND_BINS = [{ id: 'acute', text: 'acute' }, { id: 'right', text: 'right' }, { id: 'obtuse', text: 'obtuse' }];
  const KIND_KEY = { c1: 'obtuse', c2: 'acute', c3: 'right' };
  beat('kinds', {
    learn: 'Sort each card by the kind of angle it describes: acute, right, or obtuse.',
    teach: 'Sort each card: acute, right or obtuse.',
    ask: 'What kind of angle is the supplement of an acute angle? Its complement? An angle equal to its own supplement?',
    answer: 'Obtuse; acute; right (x = 180 − x gives x = 90).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.sorter = W.sorter(ctx.scene, KIND_CARDS.map((c) => Object.assign({}, c)), KIND_BINS, { size: ctx.narrow ? 14 : 16, counter: true }));
    S.kindSpec = { x0: -5, x1: 5, y0: 0, y1: 3.2, topPx: 10, botPx: 10, ins: { bottom: w.inset().bottom + 10 } };
    camNow(ctx, S.kindSpec);
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, KIND_KEY) });
    ctx.say('With 23°: its supplement, 157°, is obtuse; its complement, 67°, acute. An angle equal to its supplement is 90°.', 'Each card in its bin.');
    await ctx.play(w.reveal(KIND_KEY));
    // a tiny picture above each bin: the supplement of 23 (obtuse), its complement (acute), a right angle and its supplement
    const svg = ctx.scene.svg.getBoundingClientRect();
    const rect = (id) => { const r = document.querySelector(`[data-bin="${id}"]`).getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; };
    const ui = ctx.uiScale, s = ctx.scene.cam.s;
    const baseY = Math.min(...KIND_BINS.map((b) => rect(b.id).y)) - 72 * ui;
    const mk = (binId, headings, arcs) => {
      const r = rect(binId), V = ctx.scene.cam.toWorld([r.x + r.w / 2, baseY]);
      const len = Math.min(r.w * 0.4, 70 * ui) / s;
      const fan = AN.fan(ctx.scene, { at: V, len, rays: headings.map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2 })) });
      const ms = arcs.map(([a, b, color, label, rpx]) => fan.arc('r' + a, 'r' + b, { color, label, rpx: rpx * (ctx.narrow ? 0.8 : 1), size: ctx.narrow ? 13 : 15, fill: 0.16, labelColor: color }));
      return { fan, arcs: ms, mobs: [...fan.mobs, ...ms] };
    };
    const g = K.given, c = K.comp, p = K.supp, l23 = ctx.narrow ? '' : '23^{\\circ}';
    S.minis = [
      mk('acute', [0, 23, 90], [[0, 1, g, l23, 40], [1, 2, c, '67^{\\circ}', 28]]),
      mk('right', [0, 90, 180], [[0, 1, K.text, '', 24], [1, 2, K.text, '', 24]]),
      mk('obtuse', [0, 23, 180], [[0, 1, g, l23, 40], [1, 2, p, '157^{\\circ}', 26]]),
    ];
    await ctx.play(LaggedStart(S.minis.map((m) => AnimGroup([m.fan.show({ lag: 0.2 }), ...m.arcs.map((a) => a.show())])), { lagRatio: 0.3 }));
  });

  // ================================================================== 7 chain
  const CHAIN = R.chain(42);
  beat('chain', {
    learn: '∠A and ∠B are complementary, and so are ∠B and ∠C. ∡A = 42°. What’s true of ∠A and ∠C? Tap your answer.',
    teach: 'Tap what’s true of angles A and C.',
    ask: '∠A and ∠B are complementary, ∠B and ∠C are complementary, ∡A = 42°. Find ∡B and ∡C. Are ∠A and ∠C complementary?',
    answer: '∡B = 48°, ∡C = 42°. No (42 + 42 = 84); they are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'comp', text: 'Complementary' }, { id: 'equal', text: 'Equal' }, { id: 'supp', text: 'Supplementary' }]));
    const plan = rowsPlan(ctx, [{ tex: `90-42=${cp('48')}` }, { tex: `90-48=${gd('42')}` }, { tex: '42+42=84\\ne90', color: K.muted }]);
    const L = FIG.lineup(ctx, 3, ctx.narrow ? { above: 3.0, gapV: 5 } : { above: 3.0 });
    const spec = Object.assign({}, L.spec, { ins: { bottom: w.inset().bottom, top: plan.height + 8 } });
    camNow(ctx, spec);
    const names = ['A', 'B', 'C'];
    const ms = [CHAIN.a, CHAIN.b, CHAIN.c];
    const ang = (S.ang = L.vertices.map((V, i) => FIG.angleAt(ctx, V, 0, ms[i], { name: names[i], nameDeg: -90,
      arc: i === 0 ? { color: K.given, label: 'measure', labelColor: K.given } : { color: K.text, label: '?', labelColor: K.text } })));
    // the two "complementary" links
    const link = (i) => {
      const a = L.vertices[i], b = L.vertices[i + 1];
      if (!L.narrow) return new Label('\\xleftrightarrow{\\ \\text{complementary}\\ }', { at: [(a[0] + 2.6 + b[0]) / 2 + 0.1, 0.0], size: ctx.narrow ? 19 : 22, color: K.text, z: 20 });
      return new Label('\\updownarrow\\ \\text{complementary}', { at: [-0.35, (a[1] + b[1]) / 2 + 0.4], align: 'left', size: 16, color: K.text, z: 20 });
    };
    S.links = [link(0), link(1)];
    await ctx.play(LaggedStart(ang.map((a) => AnimGroup([a.fan.show({ lag: 0.2 }), a.arc.show()])), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(S.links.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    if (g === 'equal') ctx.say('Equal: ∡B = 90 − 42 = 48, so ∡C = 90 − 48 = 42. Both are 90° minus the same angle.', 'Angles A, B and C, measured.');
    else if (g === 'comp') ctx.say('If complementary worked like equals, yes. But ∡B = 48°, so ∡C = 42°, equal to ∡A. And 42 + 42 is 84, not 90.', 'Angles A, B and C, measured.');
    else ctx.say('∡B = 90 − 42 = 48, and ∡C = 90 − 48 = 42: equal to ∡A. Not supplementary: 42 + 42 is only 84.', 'Angles A, B and C, measured.');
    await ctx.play(w.reveal('equal'));
    const rows = (S.rows = rowsMake(ctx, plan, rowsAbove(ctx, plan, spec)));
    ang[1].arc.set({ color: K.comp, labelColor: K.comp, label: 'measure' });
    ang[1].fan.ray('b'); // (kept in the figure)
    await ctx.play(AnimGroup([ang[1].arc.flash(), Write(rows[0], { runTime: 1 })]));
    ang[2].arc.set({ color: K.given, labelColor: K.given, label: 'measure' });
    await ctx.play(AnimGroup([ang[2].arc.flash(), Write(rows[1], { runTime: 1 })]));
    // a dashed copy of ∠C slides onto ∠A and matches it
    const V2 = L.vertices[2], V0 = L.vertices[0];
    const copy = AN.fan(ctx.scene, { at: V2.slice(), len: 2.6, rays: [0, CHAIN.c].map((h, i) => ({ id: i ? 'b' : 'a', deg: h, dash: true, color: K.given, arrow: false, dot: false, width: 2 })) });
    S.copy = copy;
    await ctx.play(copy.show({ lag: 0.1 }));
    await ctx.play(new Anim({ runTime: 1.8 }, { update: (t) => { copy.at[0] = lerp(V2[0], V0[0], t); copy.at[1] = lerp(V2[1], V0[1], t); }, finish: () => { copy.at[0] = V0[0]; copy.at[1] = V0[1]; } }));
    await ctx.play(Write(rows[2], { runTime: 1 }));
  });

  // ================================================================== 8 theorem5
  const THEOREM_C = 'Complements of the same angle (or of equal angles) are equal.';
  const mA = (c) => `\\measuredangle ${c}`;
  const PROOF1 = () => [
    { id: 's1', s: `\\angle ${cp('A')}\\text{ and }\\angle ${cp('B')}\\text{ are complements of }\\angle ${gd('C')}`, r: 'Given' },
    { id: 's2', s: `${mA(cp('A'))}+${mA(gd('C'))}=90^\\circ,\\ ${mA(cp('B'))}+${mA(gd('C'))}=90^\\circ`, r: 'Complementary angles add to 90°' },
    { id: 's3', s: `${mA(cp('A'))}=90^\\circ-${mA(gd('C'))},\\ ${mA(cp('B'))}=90^\\circ-${mA(gd('C'))}`, r: 'Subtraction' },
    { id: 's4', s: `${mA(cp('A'))}=${mA(cp('B'))}`, r: 'Substitution' },
  ];
  const textH = (ctx, s, size, width) => W.measure(s, { size: size * ctx.uiScale, width }).h;
  beat('theorem5', {
    learn: 'Complements of the same angle are equal. Here’s why, in four steps. Which reason goes with step 3? Tap it.',
    teach: 'Tap the reason for step 3.',
    ask: 'Which property gives step 3? State the theorem.',
    answer: 'Subtraction (∡C subtracted from both sides). Complements of the same angle (or of equal angles) are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sub', text: 'Subtraction' }, { id: 'subst', text: 'Substitution' }, { id: 'div', text: 'Division' }]));
    // wide: the table on the left and the figure on the right; narrow: the table on top, the figure under it
    const tw0 = ctx.narrow ? undefined : Math.round(0.6 * ctx.size.w);
    const p = (S.proof = W.proof(ctx.scene, PROOF1(), { place: ctx.narrow ? 'top' : 'left', width: tw0, size: ctx.narrow ? 14 : 16 }));
    p.blank('s3', 'r');
    const tsize = ctx.narrow ? 17 : 19, tw = ctx.narrow ? Math.min(stageW(ctx), 760) : tw0, th = textH(ctx, THEOREM_C, tsize, tw);
    const pin = p.inset();
    const ins = ctx.narrow ? { top: pin.top + Math.ceil(th + 14 * ctx.uiScale), bottom: w.inset().bottom } : { left: pin.left, bottom: w.inset().bottom };
    const spec = { x0: -0.6, x1: 2.6, y0: -1.2, y1: 2.5, topPx: 18, botPx: 6, ins };
    camNow(ctx, spec);
    // C between A and B: A is the rest of one right angle, B the rest of another
    const cc = 58, A = 90 - cc;
    const fan = AN.fan(ctx.scene, { at: [0, 0], len: 2.2, rays: [-A, 0, cc, 90].map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2 })) });
    const lab = (txt, color) => ({ label: txt, color, labelColor: color, size: ctx.narrow ? 16 : 18, fill: 0.18, right: false });
    const arcs = [fan.arc('r2', 'r3', Object.assign({ rpx: ctx.narrow ? 44 : 52 }, lab('\\mathit{A}', K.comp))), fan.arc('r1', 'r2', Object.assign({ rpx: ctx.narrow ? 30 : 36 }, lab('\\mathit{C}', K.given))), fan.arc('r0', 'r1', Object.assign({ rpx: ctx.narrow ? 44 : 52 }, lab('\\mathit{B}', K.comp)))];
    S.fig5 = [...fan.mobs, ...arcs];
    await ctx.play(p.show({ from: 's1', upTo: 's1' }));
    await ctx.play(AnimGroup([fan.show({ lag: 0.15 }), LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 })]));
    await ctx.play(p.show({ from: 's2', upTo: 's4' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sub' });
    if (g === 'sub') ctx.say('Yes: subtract ∡C from both sides of each equation in step 2. Then ∡A and ∡B both equal 90° − ∡C.', 'Complements of the same angle.');
    else if (g === 'subst') ctx.say('Nothing is swapped in yet; that’s step 4. Step 3 subtracts ∡C from both sides of each equation in step 2.', 'Complements of the same angle.');
    else ctx.say('Nothing is divided. Step 3 subtracts ∡C from both sides of each equation, leaving ∡A and ∡B both 90° − ∡C.', 'Complements of the same angle.');
    await ctx.play(w.reveal('sub'));
    await ctx.play(p.flash('s2'));
    await ctx.play(p.fill('s3', 'r', 'Subtraction'));
    await ctx.play(p.flash('s3'));
    const b = p.rowBox('s4');
    S.thm = T(THEOREM_C, [ctx.narrow ? centerX(ctx) : b.x + b.w / 2, b.y + b.h + 14 * ctx.uiScale + th / 2], { size: tsize, width: tw, z: 30 });
    await ctx.play(Write(S.thm, { runTime: 1.8 }));
  });

  // ================================================================== 9 confess
  const sA = (c) => sp(c);
  const PROOF2 = (narrow) => {
    const two = (a, b) => (narrow ? `\\begin{gathered}${a},\\\\ ${b}\\end{gathered}` : `${a},\\ ${b}`);
    return [
    { id: 's1', s: two(`\\angle ${sA('A')}\\text{ supplements }\\angle ${gd('C')}`, `\\angle ${sA('B')}\\text{ supplements }\\angle ${gd('D')}`), r: 'Given' },
    { id: 's2', s: two(`${mA(sA('A'))}+${mA(gd('C'))}=180^\\circ`, `${mA(sA('B'))}+${mA(gd('D'))}=180^\\circ`), r: 'Supplementary angles add to 180°' },
    { id: 's3', s: two(`${mA(sA('A'))}=180^\\circ-${mA(gd('C'))}`, `${mA(sA('B'))}=180^\\circ-${mA(gd('D'))}`), r: 'Subtraction' },
    { id: 's4', s: `${mA(gd('C'))}=${mA(gd('D'))}`, r: 'Given' },
    { id: 's5', s: `${mA(sA('A'))}=180^\\circ-${mA(gd('D'))}`, r: 'Substitution (steps 3 and 4)' },
    { id: 's6', s: `${mA(sA('A'))}=${mA(sA('B'))}`, r: 'Substitution (steps 3 and 5)' },
    ];
  };
  beat('confess', {
    learn: 'I have to confess: the theorem also says “or of equal angles”, and I skipped that case. Here it is, for supplements.',
    teach: 'Supplements of equal angles.',
    ask: 'Why does this proof need more steps than the first?',
    answer: 'The two angles are supplements of different angles, ∠C and ∠D, so ∡D must first be substituted for ∡C (they are given equal); then both are 180° − ∡D.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const tsize = ctx.narrow ? 17 : 20, tw = Math.min(stageW(ctx), 760), th = textH(ctx, THEOREM_C, tsize, tw);
    const top = ctx.insets.top + 8 * ctx.uiScale;
    S.thm = T(THEOREM_C, [centerX(ctx), top + th / 2], { size: tsize, width: tw, z: 30 });
    await ctx.play(Write(S.thm, { runTime: 1.6 }));
    await ctx.play(LG.highlight(S.thm, '(or of equal angles)', { color: K.text, runTime: 0.9 }));
    await ctx.play(Indicate(S.thm, { scale: 1.04, runTime: 0.7 }));
    // the second table sits under the theorem
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + Math.ceil(th + 14 * ctx.uiScale) });
    const p = (S.proof = W.proof(ctx.scene, PROOF2(ctx.narrow), { place: 'top', size: ctx.narrow ? 15 : 16 }));
    ctx.scene.baseInsets = keep;
    await ctx.play(p.show());
    ctx.say('With ∡C = ∡D, one extra swap does it. So supplements of the same angle, or of equal angles, are equal too.', 'Supplements of equal angles.');
  });

  // ================================================================== 10 three
  const THREE = R.THREE;
  const FRIEND = '30 + 90 + 60 = 180, so they’re supplementary!';
  const DEF = 'Two angles are supplementary if and only if their measures add to 180°.';
  beat('three', {
    learn: 'A friend says: 30° + 90° + 60° = 180°, so these three angles are supplementary. Are they? Tap your answer.',
    teach: 'Tap: are the three supplementary?',
    ask: 'Why is the friend wrong? Can the 90° angle alone be called complementary?',
    answer: 'Supplementary (like complementary) describes a pair of angles, so three angles cannot be supplementary. One angle alone is not “complementary” either: it can only be complementary to another angle. The 30° and 60° angles are complementary.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    const pairs = R.pairs();
    const plan = rowsPlan(ctx, [{ tex: '30+90=120' }, { tex: '90+60=150' }, { tex: `${gd('30')}+${cp('60')}=90` }]);
    const dsize = ctx.narrow ? 17 : 20, dw = Math.min(stageW(ctx), 700), dh = textH(ctx, DEF, dsize, dw);
    const topH = Math.ceil(dh + 8 * ui + plan.height + 8 * ui);
    const L = FIG.lineup(ctx, 3, { above: 2.9 });
    const spec = Object.assign({}, L.spec, { ins: { bottom: w.inset().bottom, top: topH } });
    camNow(ctx, spec);
    const ang = (S.ang = L.vertices.map((V, i) => FIG.angleAt(ctx, V, 0, THREE[i], { arc: { color: K.text, label: 'measure', labelColor: K.text } })));
    await ctx.play(LaggedStart(ang.map((a) => AnimGroup([a.fan.show({ lag: 0.2 }), a.arc.show()])), { lagRatio: 0.5 }));
    // the friend's speech bubble
    const bs = ctx.narrow ? 16 : 19, bw = Math.min(stageW(ctx) - 20, 520);
    const bm = W.measure(FRIEND, { size: bs * ui, width: bw - 24 * ui });
    const bx = centerX(ctx) - (bm.w + 24 * ui) / 2, by = ctx.insets.top + 6 * ui, bh = bm.h + 14 * ui;
    const frame = W.rectMob([bx, by, bm.w + 24 * ui, bh], { stroke: K.muted, width: 1.5, z: 29 });
    const tail = Poly([[centerX(ctx) - 40 * ui, by + bh], [centerX(ctx) - 52 * ui, by + bh + 14 * ui], [centerX(ctx) - 20 * ui, by + bh]], { space: 'hud', stroke: K.muted, width: 1.5, z: 29, join: 'miter' });
    const said = T(FRIEND, [centerX(ctx), by + bh / 2], { size: bs, width: bm.w + 4, z: 30 });
    S.bubble = [frame, tail, said];
    await ctx.play(AnimGroup([Create(frame, { runTime: 0.8 }), Create(tail, { runTime: 0.5 }), Write(said, { runTime: 1.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    if (g === 'no') ctx.say('Right: supplementary is about two angles. Three can’t be. In fact, 30° and 60° are a complementary pair.', 'Supplementary means two angles.');
    else ctx.say('The sum is 180, but the definition is about two angles. Three can’t be supplementary. 30° and 60° are complementary.', 'Supplementary means two angles.');
    await ctx.play(w.reveal('no'));
    await ctx.play(FadeOut(S.bubble.filter(hasKid), { runTime: 0.6 }));
    const def = (S.def = T(DEF, [centerX(ctx), ctx.insets.top + 6 * ui + dh / 2], { size: dsize, width: dw, z: 30 }));
    await ctx.play(Write(def, { runTime: 2 }));
    await ctx.play(LG.highlight(def, 'Two', { color: K.text, runTime: 0.7 }));
    const rows = (S.rows = rowsMake(ctx, plan, ctx.insets.top + 6 * ui + dh + 8 * ui));
    const order = [[0, 1], [1, 2], [0, 2]];
    for (let k = 0; k < 3; k++) {
      const [i, j] = order[k];
      await ctx.play(AnimGroup([ang[i].arc.flash(), ang[j].arc.flash(), Write(rows[k], { runTime: 0.9 })]));
    }
    ang[0].arc.set({ color: K.given, labelColor: K.given });
    ang[2].arc.set({ color: K.comp, labelColor: K.comp });
    await ctx.play(AnimGroup([ang[0].arc.flash(), ang[2].arc.flash()]));
    void pairs;
  });

  // ================================================================== 11 your-turn
  beat('your-turn', {
    learn: 'Your turn. An angle’s supplement is exactly twice the angle. How big is the angle? Tap your answer.',
    teach: 'Your turn: the supplement is 2x.',
    ask: 'Find the angle whose supplement is twice the angle. Why doesn’t 90° work?',
    answer: '60°: x + 2x = 180 gives x = 60, and its supplement 120° is twice 60°. 90° and its supplement are equal, not one twice the other.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd60', text: '60°' }, { id: 'd90', text: '90°' }, { id: 'd120', text: '120°' }], { markWrong: true }));
    const plan = rowsPlan(ctx, [{ tex: `${gd('x')}+${sp('2x')}=180,\\ \\ x=60` }]);
    const spec = { x0: -5, x1: 5, y0: 0, y1: 3.6, topPx: 18, botPx: 40, ins: { bottom: w.inset().bottom, top: plan.height + 8 } };
    camNow(ctx, spec);
    const O = [0, 0];
    const line = Line([-4.5, 0], [4.5, 0], { stroke: K.text, width: 2, z: 6 });
    const dot = new Dot(O, { r: 5, style: { fill: K.text, stroke: 'none' }, z: 15 });
    const lab = new Label('\\mathit{O}', { at: O, dy: 22 * ctx.uiScale, size: ctx.narrow ? 18 : 21, z: 25 });
    await ctx.play(AnimGroup([Create(line, { runTime: 1 }), FadeIn(dot, { runTime: 0.5 }), Write(lab, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd60' });
    const SAY = {
      d60: 'x + 2x = 180',
      d90: 'Half of 180 gives two equal angles, 90° and 90°, not one twice the other. x + 2x = 180 gives x = 60.',
      d120: '120° is the supplement, the one twice as big. The angle itself is 60°: x + 2x = 180.',
      d45: '45° has supplement 135°, three times as big. x + 2x = 180 gives x = 60, with supplement 120°.',
    };
    ctx.say(g === 'd60' ? '60°: its supplement is 120°, twice as big. x + 2x = 180, so 3x = 180 and x = 60.' : SAY[g], 'x and 2x on a straight line.');
    await ctx.play(w.reveal('d60'));
    const fan = AN.fan(ctx.scene, { at: O, len: 3.6, rays: [0, 60, 120, 180].map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2, dash: i === 2, color: i === 2 ? K.given : K.text })) });
    const size = ctx.narrow ? 16 : 18;
    const gold = fan.arc('r0', 'r1', { color: K.given, label: '60^{\\circ}', labelColor: K.given, rpx: ctx.narrow ? 30 : 38, size, fill: 0.2 });
    const pink = fan.arc('r1', 'r3', { color: K.supp, label: '120^{\\circ}', labelColor: K.supp, rpx: ctx.narrow ? 44 : 56, size, fill: 0.12 });
    S.fanY = [...fan.mobs, gold, pink];
    await ctx.play(AnimGroup([fan.show({ ids: ['r0', 'r1', 'r3'], lag: 0.2 }), gold.show(), pink.show()]));
    // the pink 120° splits into two gold-outlined 60° copies
    const hl = { color: K.given, label: '60^{\\circ}', labelColor: K.given, rpx: ctx.narrow ? 66 : 84, fill: 0, size };
    const half = [fan.arc('r1', 'r2', hl), fan.arc('r2', 'r3', hl)];
    pink.set({ label: '' });
    S.fanY.push(...half);
    await ctx.play(AnimGroup([fan.show({ ids: ['r2'] }), LaggedStart(half.map((a) => a.show()), { lagRatio: 0.4 })]));
    const row = (S.rows = rowsMake(ctx, plan, ctx.insets.top + 4));
    await ctx.play(Write(row[0], { runTime: 1.4 }));
  });

  // ================================================================== 12 resolve
  beat('resolve', {
    learn: 'Back to the ramp. Its 23° with the ground and 67° with the wall are complementary; the two angles at its foot, supplementary.',
    teach: 'Back to the ramp.',
    ask: 'Name a pair of complementary angles and a pair of supplementary angles in the ramp picture.',
    answer: '∠CBD (23°) and ∠BCD (67°) are complementary; ∠CBD (23°) and ∠ABC (157°) are supplementary.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const plan = rowsPlan(ctx, [
      { tex: `${gd('23')}+${cp('67')}=90:\\ \\text{complementary}` },
      { tex: `${gd('23')}+${sp('157')}=180:\\ \\text{supplementary}` },
    ]);
    camNow(ctx, rampSpec(ctx));
    const r = buildRamp(ctx);
    const sEnd = R.LENGTH - FIG.CAR_LENGTH - 1.8;
    S.car = FIG.car(ctx, { s: sEnd });
    S.arcB = arcAt(ctx, R.B, R.D, R.C, { color: K.given, label: 'measure', rpx: ARC_B(ctx) });
    S.pinkArc = arcAt(ctx, R.B, R.C, R.A, { color: K.supp, label: 'measure', rpx: ctx.narrow ? 32 : ARC_B(ctx) - 4 });
    S.wallArc = arcAt(ctx, R.C, R.D, R.B, { color: K.comp, fill: 0.2, label: ctx.narrow ? '' : 'measure' });
    S.sqD = SQUARE_D(ctx);
    await ctx.play(AnimGroup([drawRamp(ctx, r), writePoints(r)]));
    await ctx.play(S.car.show());
    await ctx.wait(0.3);
    // the car rolls down the ramp and away
    const s0 = sEnd, s1 = 0.4;
    await ctx.play(new Anim({ runTime: 3.2 }, {
      update: (a) => { S.car.s = lerp(s0, s1, a); S.car.setOpacity(a < 0.6 ? 1 : 1 - (a - 0.6) / 0.4); },
      finish: () => { S.car.s = s1; S.car.setOpacity(0); },
    }));
    await ctx.play(LaggedStart([S.arcB.show(), S.pinkArc.show(), S.wallArc.show(), S.sqD.show()], { lagRatio: 0.4 }));
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 1.2 })), { lagRatio: 0.7 }));
  });

  // ================================================================== 13 teaser
  const PAGE_LINES = [
    '已知：直线 AB 与 CD 相交于点 O。',
    '求证：∠AOC = ∠BOD。',
    '证明：因为 ∠AOC + ∠AOD = 180°，',
    '且 ∠BOD + ∠AOD = 180°，',
    '所以 ∠AOC = ∠BOD。',
  ];
  beat('teaser', {
    learn: 'Next: a page from a geometry book in Chinese. You may not read a word of it, but can you tell what it proves?',
    teach: 'Next: Linear Pairs and Vertical Angles.',
    ask: 'What might a proof about two crossing lines show?',
    answer: 'The next lesson decodes the page: the angles across from each other are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow, ins = ctx.insets;
    const pw = narrow ? Math.min(ctx.size.w - 64, 330) : Math.min(stageW(ctx), 700), avail = ctx.size.h - ins.top - ins.bottom - (narrow ? 26 : 20);
    const ph = narrow ? avail : Math.min(avail, Math.round(290 * ui));
    const px = centerX(ctx) - pw / 2, py = ins.top + 6 * ui + (avail - ph) / 2;
    const frame = W.rectMob([px, py, pw, ph], { stroke: K.muted, width: 1.5, z: 20 });
    const head = T('角的性质', [px + 14 * ui, py + 16 * ui], { size: narrow ? 13 : 15, color: K.muted, align: 'left' });
    const num = T('24', [px + pw - 14 * ui, py + 16 * ui], { size: narrow ? 13 : 15, color: K.muted, align: 'right' });
    // two crossing segments: AB and CD meet at O
    const fw = narrow ? 120 : 190, fh = narrow ? 70 : 110;
    const fcx = narrow ? px + pw / 2 : px + 34 * ui + fw / 2 + 20 * ui, fcy = narrow ? py + 36 * ui + fh / 2 + 6 * ui : py + ph / 2 - 10 * ui;
    const a = [fcx - fw / 2, fcy - fh / 2], b = [fcx + fw / 2, fcy + fh / 2], c = [fcx - fw / 2, fcy + fh / 2], d = [fcx + fw / 2, fcy - fh / 2];
    const seg = (p, q) => Line(p, q, { space: 'hud', stroke: K.text, width: 2, z: 22 });
    const segs = [seg(a, b), seg(c, d)];
    const letter = (s, p, dx, dy) => new Label(`\\mathit{${s}}`, { space: 'hud', at: p, dx: dx * ui, dy: dy * ui, size: narrow ? 16 : 19, z: 25 });
    const names = [letter('A', a, -10, -10), letter('B', b, 10, 10), letter('C', c, -10, 10), letter('D', d, 10, -10), letter('O', [fcx, fcy], 0, -16)];
    const hudArc = (center, h0, h1, r, color) => Poly(Array.from({ length: 13 }, (_, i) => { const t = (h0 + (h1 - h0) * i / 12) * RAD; return [center[0] + r * Math.cos(t), center[1] - r * Math.sin(t)]; }), { space: 'hud', stroke: color, width: 2.2, z: 23 });
    const ha = Math.atan2(fh / 2, fw / 2) / RAD;       // the segments' slope
    const marks = [hudArc([fcx, fcy], 180 - ha, 180 + ha, 22 * ui, K.given), hudArc([fcx, fcy], -ha, ha, 22 * ui, K.given)];
    // the lines of text
    const tsz = narrow ? 13 : 18, lh = (narrow ? 26 : 32) * ui;
    const tx = narrow ? px + 18 * ui : px + 34 * ui + fw + 56 * ui;
    const ty = narrow ? py + 36 * ui + fh + 30 * ui : py + 40 * ui;
    const tw = px + pw - 16 * ui - tx;
    const lines = PAGE_LINES.map((s, i) => T(s, [tx, ty + i * lh], { size: tsz, align: 'left', valign: 'top', width: tw, z: 24 }));
    const all = [frame, head, num, ...segs, ...names, ...marks, ...lines];
    await ctx.play(LaggedStart([
      FadeIn(frame, { runTime: 0.9, shift: [70 * ui, 0] }),
      AnimGroup([FadeIn(head, { runTime: 0.6 }), FadeIn(num, { runTime: 0.6 })]),
      LaggedStart(segs.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }),
      LaggedStart([...names, ...marks].map((m) => (m instanceof Label ? Write(m, { runTime: 0.4 }) : Create(m, { runTime: 0.5 }))), { lagRatio: 0.15 }),
      LaggedStart(lines.map((m) => Write(m, { runTime: 1.3 })), { lagRatio: 0.5 }),
    ], { lagRatio: 0.5 }));
    void all;
  });

  root.LESSON = { title: 'Complementary and Supplementary Angles', beats };
})(window);
