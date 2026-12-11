// "Complementary and Supplementary Angles": the opening quote, then 38 beats, written for someone meeting the topic for
// the first time: every angle is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (ramp) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per role: the angle whose partner is taken gold (∠CBD, ∠B, x), a complement periwinkle (∠BCD, ∠A and ∠C of
// the Complement Theorem), a supplement pink (∠ABC, ∠A and ∠C of the Supplement Theorem), protractor readings teal, the
// learner's guess yellow, the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): an angle or number drawn in color is that color in
// the words while its picture is up, never more than three tinted symbols in one caption.
// Rewritten lines move their symbols (TransformMatchingTex): 23 crosses the equals sign to give a complement or a
// supplement, 48 passes along the chain, ∡B crosses in step 3, step 3 collapses into step 4, ∡D flies in from the given,
// and x + 2x combine. Two live figures back the "every angle" claims: an acute angle with its complement and supplement,
// and the chain of complements.
(function (root) {
  const { Dot, Label, Text, Poly, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const R = root.RAMP, FIG = root.FIG, K = FIG.K;
  const { gd, cp, sp } = FIG;
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the
  // rest off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays agree.
  const ang = (n, color) => [[`∠${n}`, color, 'text'], [`∡${n}`, color, 'text']];
  const num = (n, color) => [[`${n}°`, color, 'text'], [String(n), color, 'text']];
  const TT = {
    cbd: [...ang('CBD', K.given), ...num(23, K.given)],
    bcd: [...ang('BCD', K.comp), ...num(67, K.comp)],
    bcdOnly: [...ang('BCD', K.comp), ['67°', K.comp, 'text']],
    read67: [['67', K.coord, 'text']],
    abc: [...ang('ABC', K.supp), ['157°', K.supp, 'text']],
    n23: num(23, K.given), n67: num(67, K.comp), n157: num(157, K.supp),
    d23: [['23°', K.given, 'text']], d67: [['67°', K.comp, 'text']], d157: [['157°', K.supp, 'text']],
    words: [['complement', K.comp, 'text'], ['supplement', K.supp, 'text']],
    cA: ang('A', K.comp), cB: ang('B', K.given), cC: ang('C', K.comp),
    sA: ang('A', K.supp), sC: ang('C', K.supp), gB: ang('B', K.given), gD: ang('D', K.given),
    yt: [['60°', K.given, 'text'], ['120°', K.supp, 'text']],
    x: [['x', K.given, 'text'], ['2x', K.supp, 'text']],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...[...new Set(ALLT.map(([p]) => p))].filter((p) => !keep.has(p)).map((p) => [p, null]), ...on]);
  }
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };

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

  // ---- moving equations
  // a copy of a label laid over it, whose glyphs can fly off (TransformMatchingTex) while the label itself stays
  const ghost = (l) => {
    const g = new Label(l.content, { space: l.space, at: Array.isArray(l.at) ? l.at.slice() : l.at, dx: l.dx, dy: l.dy, align: l.align, valign: l.valign, size: l.size, color: l.color, z: l.z });
    l.scene.add(g);
    return g;
  };
  // a HUD label with new content whose left edge is where `l`'s is, so the symbols both share stay put
  const leftTwin = (ctx, l, tex) => {
    const w = W.measure(l.content, { tex: true, size: l.size * ctx.uiScale }).w;
    const at = l.align === 'left' ? l.at.slice() : [l.at[0] - w / 2, l.at[1]];
    return new Label(tex, { space: 'hud', at, align: 'left', size: l.size, color: l.color, z: l.z });
  };
  // a cell of a proof table: its number, statement or reason label
  const cellOf = (p, id, c) => p.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === c);
  const rowExtras = (p, id) => [cellOf(p, id, 'n'), cellOf(p, id, 'r')].filter(Boolean).map((m) => Write(m, { runTime: 0.6 }));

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
  const ARC_B_SMALL = 28; // the arc at B on a phone while the whole ramp is framed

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

  // ================================================================== ramp: the hook
  const CAR_TOP = R.LENGTH - FIG.CAR_LENGTH - 1.8;
  beat('ramp', {
    learn: 'In 1902, cars were so weak that drivers often had to push them up gentle hills. So this was news: a car driven up a ramp onto a house.',
    teach: 'A 1902 car climbs onto a house.',
    ask: 'Why would this picture have impressed people in 1902?',
    answer: 'Early cars often had to be pushed up even gentle slopes; climbing a ramp this steep showed unusual power.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    camNow(ctx, rampSpec(ctx));
    const r = buildRamp(ctx);
    S.car = FIG.car(ctx, { s: 0.4 });
    await ctx.play(drawRamp(ctx, r));
    await ctx.play(S.car.show());
    await ctx.wait(0.2);
    await ctx.play(S.car.roll(0.4, CAR_TOP, { runTime: 3.6 }));
  });

  // ================================================================== parts: the points of the drawing
  beat('parts', {
    learn: 'Points get capital letters. The ramp runs from B up to C. The house wall runs from C down to D. The ground runs through A, B and D.',
    teach: 'The ramp BC, the wall CD, the ground.',
    ask: 'Which points mark the ends of the ramp? Of the wall?',
    answer: 'The ramp runs from B (on the ground) to C (at the top of the wall); the wall runs from C down to D.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const r = S.ramp;
    await ctx.play(writePoints(r));
    const flash = (p, q) => ShowPassingFlash(Line(p, q, { stroke: K.text, width: 3 }), { color: K.text, strokeWidth: ctx.narrow ? 5 : 6, runTime: 1 });
    await ctx.play(flash(R.B, R.C));
    await ctx.play(flash(R.C, R.D));
    await ctx.play(flash(R.A, [5.8, 0]));
  });

  // ================================================================== foot: the 23° angle at B
  beat('foot', {
    learn: 'At B, the ramp and the ground form an angle, ∠CBD: its vertex B is the middle letter. Its measure, written ∡CBD, is 23°.',
    teach: 'The angle at the foot: 23°.',
    ask: 'Name the angle at the foot of the ramp, and give its measure.',
    answer: '∠CBD (or ∠DBC), with vertex B. ∡CBD = 23°.',
  }, async (ctx) => {
    tints(ctx, TT.cbd);
    ctx.say();
    S.arcB = arcAt(ctx, R.B, R.D, R.C, { color: K.given, label: 'measure', rpx: ARC_B(ctx) });
    await ctx.play(S.arcB.show());
    await ctx.play(S.arcB.flash());
  });

  // ================================================================== top: the angle at C, shown before it is asked about
  beat('top', {
    learn: 'At the top, C, the ramp meets the wall of the house. Together they form a second angle, ∠BCD, with its vertex at C.',
    teach: 'The angle at the top: ∠BCD.',
    ask: 'Where is the vertex of ∠BCD, and what are its sides?',
    answer: 'The vertex is C; its sides run along the ramp (toward B) and down the wall (toward D).',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const a = cam(ctx, wallSpec(ctx), { runTime: 1.2 });
    S.qTop = arcAt(ctx, R.C, R.D, R.B, { color: K.muted, label: '?', labelColor: K.muted, fill: 0 });
    await ctx.play(AnimGroup([a, FadeOut(S.car.mobs.filter(hasKid), { runTime: 0.8 })]));
    await ctx.play(S.qTop.show());
  });

  // ================================================================== wall: the guess at the top
  const NEAR = (g) => R.wallClose(g);
  beat('wall', {
    learn: 'How big is ∠BCD? Drag the gray dot on the ray from C toward the ramp, or tap a spot, then the › arrow.',
    teach: 'Drag the gray dot on the ray from C.',
    ask: 'What angle does the ramp make with the wall?',
    answer: '67°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const gOpts = { at: R.C, base: R.GUESS.base, dir: R.GUESS.dir, range: R.GUESS.range, snap: 1, start: 20, r: R.GUESS.r, id: 'wall', label: 'Your guess for the angle at the top: drag to open it' };
    const w = (S.guess = AN.rayGuess(ctx.scene, gOpts));
    await ctx.play(AnimGroup([S.qTop.hide(), FadeIn(w.mobs.filter((m) => !m.attrs || !m.attrs['data-track']), { runTime: 0.8 })]));
    const g = await ctx.ask(w, { default: R.wallValue() });
    // the reading on the protractor is teal, the angle periwinkle, in the words as on the screen
    tints(ctx, TT.bcdOnly, TT.read67);
    const how = 'a protractor at C, its 0 on the wall, reads 67 where the ramp crosses it';
    if (NEAR(g)) ctx.say(`Close: ${how}, so ∡BCD = 67°.`, 'The angle at the top: 67°.');
    else ctx.say(`It’s 67°; you guessed ${g}°. A${how.slice(1)}.`, 'The angle at the top: 67°.');
    await ctx.play(w.reveal(R.wallValue(), { tol: 8, label: '' }));
    // a right guess lies along the ramp, where its yellow readout, the ✓ and the teal 67 would pile up:
    // the readout goes (it says what the teal reading says); the yellow ray and the ✓ stay
    if (NEAR(g)) gOpts.readout = false;
    S.wallArc = arcAt(ctx, R.C, R.D, R.B, { color: K.comp, fill: 0.2, label: '' });
    await ctx.play(S.wallArc.show());
    // a half protractor slides onto C, its base along the wall: the ramp crosses it at teal 67
    const pr = 3.0;
    const start = [R.C[0] - 6, R.C[1] + 3];
    S.prot = AN.protractor(ctx.scene, { at: start, r: pr, kind: 'half', base: -90, dir: -1, id: 'wall-prot', ticks: { label: 0 } });
    await ctx.play(S.prot.show({ runTime: 1 }));
    await ctx.play(S.prot.moveTo({ at: R.C }, { runTime: 1.4 }));
    const ui = ctx.uiScale, tsz = ctx.narrow ? 17 : 20;
    S.teal67 = new Label('67', { at: AN.polar(R.C, pr, -157), dx: -4 * ui, dy: 22 * ui, size: tsz, color: K.coord, z: 28 });
    S.teal0 = new Label('0', { at: AN.polar(R.C, pr, -90), dx: 14 * ui, dy: 4 * ui, size: tsz, color: K.coord, z: 28 });
    await ctx.play(AnimGroup([Write(S.teal0, { runTime: 0.6 }), Write(S.teal67, { runTime: 0.7 })]));
  });

  // ================================================================== sum: 23 + 67 = 90
  beat('sum', {
    learn: 'Add the two angles: 23 + 67 = 90. That is exactly a right angle, like the corner at D, where the wall stands on the ground.',
    teach: '23 + 67 = 90: a right angle.',
    ask: 'What do you notice about 23 and 67?',
    answer: 'They add up to 90, the measure of a right angle (the square corner at D).',
  }, async (ctx) => {
    tints(ctx, TT.n23, TT.n67);
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: `${gd('23')}+${cp('67')}=90` }, { text: 'complementary' }]);
    S.sqD = SQUARE_D(ctx);
    await ctx.play(S.sqD.show());
    await ctx.play(S.sqD.flash());
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(Write(rows[0], { runTime: 1 }));
  });

  // ================================================================== complementary: the name
  beat('complementary', {
    learn: 'Two angles whose measures add up to 90° are called *complementary*. So ∠CBD and ∠BCD, at the foot and the top, are complementary.',
    teach: 'Complementary: they add up to 90°.',
    ask: 'What does it mean for two angles to be complementary?',
    answer: 'Their measures add up to 90°. ∠CBD (23°) and ∠BCD (67°) are complementary.',
  }, async (ctx) => {
    tints(ctx, TT.cbd, TT.bcd);
    ctx.say();
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.arcB.flash(), S.wallArc.flash()]));
  });

  // ================================================================== complement: the wedge fills the right angle
  beat('complement', {
    learn: 'A copy of the 23° angle slides up under a level dashed line: with 67° it fills a right angle. Each is the *complement* of the other.',
    teach: 'They are complements.',
    ask: 'What is the complement of 23°? Of 67°?',
    answer: '67° and 23°: each completes the other to a right angle.',
  }, async (ctx) => {
    tints(ctx, TT.d23, TT.d67);
    ctx.say();
    const a = cam(ctx, rampSpec(ctx), { runTime: 1.2 });
    await ctx.play(AnimGroup([a, S.prot.hide(), FadeOut([S.teal67, S.teal0, ...S.rows, ...S.guess.mobs].filter(hasKid), { runTime: 0.7 })]));
    const sc = scaleOf(a), r = ARC_PX(ctx) * ctx.uiScale / sc;
    // on a phone the whole ramp is small: the arc at B shrinks so its 23° stays at B, clear of the 67° wedge at C
    if (ctx.narrow) S.arcB.set({ rpx: ARC_B_SMALL });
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
  });

  // ================================================================== complement-rule: subtract from 90
  beat('complement-rule', {
    learn: 'They add up to 90°, so take 23 from both sides: 67 = 90 − 23. To find a complement, subtract from 90°.',
    teach: 'A complement: subtract from 90°.',
    ask: 'Find the complement of 23° and the complement of 67°.',
    answer: '90 − 23 = 67°; 90 − 67 = 23°.',
  }, async (ctx) => {
    tints(ctx, TT.n23, TT.n67);
    ctx.say();
    // 23 + 67 = 90 comes back, then the 23 crosses the equals sign: 67 = 90 − 23
    const plan = rowsPlan(ctx, [{ tex: `${cp('67')}=90-${gd('23')}` }, { tex: `${gd('23')}=90-${cp('67')}` }]);
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    const sum = leftTwin(ctx, rows[0], `${gd('23')}+${cp('67')}=90`);
    await ctx.play(Write(sum, { runTime: 0.9 }));
    await ctx.wait(0.3);
    await ctx.play(TransformMatchingTex(sum, rows[0], { runTime: 1.3 }));
    await ctx.play(Write(rows[1], { runTime: 1 }));
  });

  // ================================================================== other-side: the angle at B toward A, shown before it is asked about
  beat('other-side', {
    learn: 'Back at the foot, B. On the other side of the ramp, between the ramp and the ground toward A, is one more angle: ∠ABC.',
    teach: 'The angle on the other side: ∠ABC.',
    ask: 'Which two rays form ∠ABC?',
    answer: 'Ray BA, along the ground away from the house, and ray BC, up the ramp.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const a = cam(ctx, footSpec(ctx), { runTime: 1.2 });
    S.arcB.set({ rpx: ARC_B(ctx) });
    S.qArc = arcAt(ctx, R.B, R.C, R.A, { color: K.muted, label: '?', labelColor: K.muted, fill: 0, rpx: ARC_B(ctx) });
    await ctx.play(AnimGroup([
      a,
      FadeOut([S.wedge, S.wedgeLab, S.dash, S.sqC, S.wallArc, S.sqD, ...S.rows].filter(hasKid), { runTime: 0.7 }),
    ]));
    await ctx.play(S.qArc.show());
  });

  // ================================================================== supplement: the guess at the foot
  const SUPP_ITEMS = [{ id: 'd23', text: '23°' }, { id: 'd67', text: '67°' }, { id: 'd157', text: '157°' }, { id: 'd180', text: '180°' }];
  beat('supplement', {
    learn: 'How big is ∠ABC, the gray angle at B? Tap 23°, 67°, 157° or 180° below, then the › arrow.',
    teach: 'Tap 23°, 67°, 157° or 180° below.',
    ask: 'Find ∡ABC.',
    answer: '180 − 23 = 157°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, SUPP_ITEMS));
    await ctx.play(cam(ctx, footSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd157' });
    tints(ctx, TT.abc);
    const how = 'A protractor at B reads 180 along BA and 23 on the ramp';
    if (g === 'd157') ctx.say(`157°. ${how}, so ∡ABC = 180 − 23 = 157°.`, 'Both angles at the foot.');
    else if (g === 'd67') ctx.say(`67 would make 90 with 23. But ${how.charAt(0).toLowerCase() + how.slice(1)}: ∡ABC = 180 − 23 = 157°.`, 'Both angles at the foot.');
    else if (g === 'd180') ctx.say('180° is the whole straight ground; the ramp takes 23° of it, so ∡ABC = 180 − 23 = 157°.', 'Both angles at the foot.');
    else ctx.say('23° is the angle on the house side; ∠ABC opens the other way: 180 − 23 = 157°.', 'Both angles at the foot.');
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
  });

  // ================================================================== supplementary: the name
  beat('supplementary', {
    learn: 'The two angles at B fill the straight ground: 23 + 157 = 180. Two angles whose measures add up to 180° are called *supplementary*.',
    teach: 'Supplementary: they add up to 180°.',
    ask: 'What are ∠ABC and ∠CBD called, and why?',
    answer: 'Supplementary: their measures add up to 180° (23 + 157 = 180), a straight angle.',
  }, async (ctx) => {
    tints(ctx, TT.n23, TT.n157);
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: `${gd('23')}+${sp('157')}=180` }, { text: 'supplementary' }]);
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(AnimGroup([S.arcB.flash(), S.pinkArc.flash()]));
    await ctx.play(Write(rows[0], { runTime: 1 }));
    await ctx.play(Write(rows[1], { runTime: 0.8 }));
  });

  // ================================================================== supplement-rule: subtract from 180
  beat('supplement-rule', {
    learn: 'Take 23 from both sides again: 157 = 180 − 23. Each is the *supplement* of the other. Tip: c before s, as 90 before 180.',
    teach: 'A supplement: subtract from 180°.',
    ask: 'Find the supplement of 23° and the supplement of 157°. Which adds to 90°, complementary or supplementary?',
    answer: '180 − 23 = 157°; 180 − 157 = 23°. Complementary angles add to 90°, supplementary angles to 180°.',
  }, async (ctx) => {
    tints(ctx, TT.n23, TT.n157);
    ctx.say();
    // the sum stays; "supplementary" goes, and the 23 crosses the equals sign: 157 = 180 − 23
    const [sum, word] = S.rows;
    const plan = rowsPlan(ctx, [{ tex: `${sp('157')}=180-${gd('23')}` }, { tex: `${gd('23')}=180-${sp('157')}` }]);
    const rows = rowsMake(ctx, plan, rampRowsY(ctx, plan));
    await ctx.play(FadeOut([word].filter(hasKid), { runTime: 0.5 }));
    await ctx.play(TransformMatchingTex(sum, rows[0], { runTime: 1.3 }));
    S.rows = rows;
    await ctx.play(Write(rows[1], { runTime: 1 }));
  });

  // rows of text just above a figure whose camera spec is `spec` (never into the chrome at the top)
  const rowsAbove = (ctx, plan, spec) => Math.max(ctx.insets.top + 4, ctx.scene.cam.toScreen([0, spec.y1])[1] - (spec.topPx + 10) * ctx.uiScale - plan.height);

  // ================================================================== kinds
  const KIND_CARDS = [
    { id: 'c1', text: 'the supplement of an acute angle', tag: '180° − acute' },
    { id: 'c2', text: 'the complement of an acute angle', tag: '90° − acute' },
    { id: 'c3', text: 'an angle equal to its own supplement', tag: 'equals its supplement' },
  ];
  const KIND_BINS = [{ id: 'acute', text: 'acute' }, { id: 'right', text: 'right' }, { id: 'obtuse', text: 'obtuse' }];
  const KIND_KEY = { c1: 'obtuse', c2: 'acute', c3: 'right' };
  beat('kinds', {
    learn: 'Recall: acute is under 90°, right is 90°, obtuse is between 90° and 180°. Drag each card below onto acute, right or obtuse.',
    teach: 'Drag each card onto acute, right or obtuse.',
    ask: 'Is the supplement of an acute angle acute, right or obtuse? Its complement? An angle equal to its own supplement?',
    answer: 'Obtuse; acute; right (an angle equal to its supplement is half of 180°: 90°).',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const w = (S.sorter = W.sorter(ctx.scene, KIND_CARDS.map((c) => Object.assign({}, c)), KIND_BINS, { size: ctx.narrow ? 14 : 16, counter: true }));
    S.kindSpec = { x0: -5, x1: 5, y0: 0, y1: 3.2, topPx: 10, botPx: 10, ins: { bottom: w.inset().bottom + 10 } };
    camNow(ctx, S.kindSpec);
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, KIND_KEY) });
    tints(ctx, TT.d23, TT.d67, TT.d157);
    ctx.say('Try 23°: its supplement, 157°, is obtuse; its complement, 67°, is acute. An angle equal to its supplement is half of 180°: 90°.', 'Each card in its bin.');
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

  // ================================================================== kinds-live: every acute angle, dragged
  // one acute angle on a line: the gold angle x, its complement up to the dashed upright, its supplement on to the line
  const KV = [0, 0], KLEN = 3;
  const kindRow = (x) => {
    const p = R.acuteParts(x);
    return `${cp(`${p.comp}^{\\circ}`)}\\ \\text{${p.compKind}}\\qquad ${sp(`${p.supp}^{\\circ}`)}\\ \\text{${p.suppKind}}`;
  };
  beat('kinds-live', {
    learn: 'Is that so for every acute angle, not only 23°? Drag the gray ring on the gold ray to three new places. Watch the two partners.',
    teach: 'Drag the gray ring on the gold ray: 3 places.',
    ask: 'Try several acute angles. What kind is the complement each time? The supplement?',
    answer: 'The complement is always acute and the supplement always obtuse, whatever acute angle you start from.',
  }, async (ctx) => {
    tints(ctx, TT.d23, TT.words);
    ctx.say();
    const st = ctx.store, ui = ctx.uiScale;
    st.places = st.places || [];
    await wipe(ctx);
    S.sorter = null; S.minis = null;
    const rowH = Math.round((ctx.narrow ? 30 : 34) * ui);
    const spec = { x0: -KLEN - 0.4, x1: KLEN + 0.4, y0: -0.2, y1: KLEN + 0.2, topPx: 24, botPx: 10, ins: { top: 2 * rowH + 8 } };
    camNow(ctx, spec);
    const fan = AN.fan(ctx.scene, { at: KV.slice(), len: KLEN, rays: [
      { id: 'r0', deg: 0, dot: false, arrow: false, width: 2 },
      { id: 'g', deg: R.ANGLE, dot: false, arrow: false, width: 2.4, color: K.given },
      { id: 'up', deg: 90, dot: false, arrow: false, width: 1.4, dash: true, color: K.muted },
      { id: 'r180', deg: 180, dot: false, arrow: false, width: 2 },
    ] });
    const size = ctx.narrow ? 15 : 17;
    const arcs = [
      fan.arc('r0', 'g', { color: K.given, labelColor: K.given, label: 'measure', rpx: ctx.narrow ? 30 : 42, size, fill: 0.2 }),
      fan.arc('g', 'up', { color: K.comp, labelColor: K.comp, label: 'measure', rpx: ctx.narrow ? 48 : 70, size, fill: 0.12 }),
      fan.arc('g', 'r180', { color: K.supp, labelColor: K.supp, label: 'measure', rpx: ctx.narrow ? 82 : 102, size, fill: 0.06 }),
    ];
    const cx = centerX(ctx), y0 = ctx.insets.top + 6 * ui;
    const row = new Label(kindRow(R.ANGLE), { space: 'hud', at: [cx, y0 + rowH / 2], size: ctx.narrow ? 17 : 20, z: 30 });
    const count = T(`places tried: ${Math.min(st.places.length, 3)} of 3`, [cx, y0 + rowH * 1.5], { size: ctx.narrow ? 14 : 16, color: K.muted });
    S.kind = { fan, arcs, row, count, mobs: [...fan.mobs, ...arcs, row, count] };
    await ctx.play(AnimGroup([fan.show({ lag: 0.15 }), LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 })]));
    await ctx.play(LaggedStart([Write(row, { runTime: 0.8 }), FadeIn(count, { runTime: 0.5 })], { lagRatio: 0.5 }));
    const tell = (x) => {
      const p = R.acuteParts(x), n = st.places.length;
      count.setContent(`places tried: ${Math.min(n, 3)} of 3`);
      if (n >= 3) say(ctx, 'Every time: the complement stays acute and the supplement stays obtuse. Tap the › arrow to continue.', 'Every time. Tap the › arrow.');
      else say(ctx, `${x}°: its complement is ${p.comp}°, ${p.compKind}; its supplement is ${p.supp}°, ${p.suppKind}. Try another place.`, `Drag the gray ring ${3 - n} more ${3 - n === 1 ? 'time' : 'times'}.`);
    };
    const drag = fan.drag('g', {
      range: R.KIND_RANGE, snap: 1, label: 'The gold ray: drag its ring to change the acute angle',
      onRelease: (d) => {
        const x = Math.round(d.deg);
        if (x === R.ANGLE || st.places.includes(x)) { say(ctx, 'You have tried that one. Try a new place.', 'Try a new place.'); return; }
        st.places.push(x);
        tell(x);
        ctx.poke();
      },
    });
    S.kind.mobs.push(...drag.mobs);
    drag.on((d) => { row.setContent(kindRow(Math.round(d.deg))); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { drag.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const x of [45, 70, 12]) { fan.set('g', x); st.places.push(x); row.setContent(kindRow(x)); } tell(12); },
    });
    drag.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== kinds-why: the reason for every acute angle
  beat('kinds-why', {
    learn: 'Why every time? An acute angle is under 90°, so 180° minus it is over 90°: obtuse. And 90° minus it stays under 90°: acute.',
    teach: 'Why it holds for every acute angle.',
    ask: 'Why is the supplement of an acute angle always obtuse?',
    answer: 'An acute angle is under 90°, so 180° minus it is more than 90° (and less than 180°): obtuse.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const [, comp, supp] = S.kind.arcs;
    await ctx.play(supp.flash());
    await ctx.play(comp.flash());
  });

  // ================================================================== chain-setup, chain, chain-why
  const CHAIN = R.chain(42);
  beat('chain-setup', {
    learn: 'Three new angles, each named by its vertex alone. ∠A and ∠B are complementary; so are ∠B and ∠C. And we know ∡A = 42°.',
    teach: 'Two complementary pairs.',
    ask: 'Which pairs of these angles are complementary, and which measure is given?',
    answer: '∠A with ∠B, and ∠B with ∠C. Only ∡A is given: 42°.',
  }, async (ctx) => {
    tints(ctx, TT.cA);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'comp', text: 'Complementary' }, { id: 'equal', text: 'Equal' }, { id: 'supp', text: 'Supplementary' }]));
    const plan = (S.chainPlan = rowsPlan(ctx, [{ tex: `90-${cp('42')}=${gd('48')}` }, { tex: `90-${gd('48')}=${cp('42')}` }, { tex: '42+42=84\\ne90', color: K.muted }]));
    const L = (S.L = FIG.lineup(ctx, 3, ctx.narrow ? { above: 3.0, gapV: 5 } : { above: 3.0 }));
    const spec = (S.chainSpec = Object.assign({}, L.spec, { ins: { bottom: w.inset().bottom, top: plan.height + 8 } }));
    camNow(ctx, spec);
    const names = ['A', 'B', 'C'];
    const ms = [CHAIN.a, CHAIN.b, CHAIN.c];
    const ang = (S.ang = L.vertices.map((V, i) => FIG.angleAt(ctx, V, 0, ms[i], { name: names[i], nameDeg: -90,
      arc: i === 0 ? { color: K.comp, label: 'measure', labelColor: K.comp } : { color: K.text, label: '?', labelColor: K.text } })));
    // the two "complementary" links
    const link = (i) => {
      const a = L.vertices[i], b = L.vertices[i + 1];
      if (!L.narrow) return new Label('\\xleftrightarrow{\\ \\text{complementary}\\ }', { at: [(a[0] + 2.6 + b[0]) / 2 + 0.1, 0.0], size: ctx.narrow ? 19 : 22, color: K.text, z: 20 });
      return new Label('\\updownarrow\\ \\text{complementary}', { at: [-0.35, (a[1] + b[1]) / 2 + 0.4], align: 'left', size: 16, color: K.text, z: 20 });
    };
    S.links = [link(0), link(1)];
    await ctx.play(LaggedStart(ang.map((a) => AnimGroup([a.fan.show({ lag: 0.2 }), a.arc.show()])), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(S.links.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  beat('chain', {
    learn: 'By the transitive property, a = b and b = c give a = c. What is true of ∠A and ∠C? Tap Complementary, Equal or Supplementary.',
    teach: 'Tap what is true of ∠A and ∠C.',
    ask: '∠A and ∠B are complementary, ∠B and ∠C are complementary, ∡A = 42°. Find ∡B and ∡C. Are ∠A and ∠C complementary?',
    answer: '∡B = 48°, ∡C = 42°. No (42 + 42 = 84); they are equal.',
  }, async (ctx) => {
    tints(ctx, TT.cA);
    ctx.say();
    const w = S.opts, ang = S.ang, L = S.L, plan = S.chainPlan;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    tints(ctx, TT.cA, TT.cB, TT.cC);
    if (g === 'equal') ctx.say('Equal: ∡B = 90 − 42 = 48, so ∡C = 90 − 48 = 42. Both are 90° minus the same angle.', 'Angles A, B and C, measured.');
    else if (g === 'comp') ctx.say('If complementary passed along like equals, yes. But ∡B = 48°, so ∡C = 42°, equal to ∡A. And 42 + 42 is 84, not 90.', 'Angles A, B and C, measured.');
    else ctx.say('∡B = 90 − 42 = 48, and ∡C = 90 − 48 = 42: equal to ∡A. Not supplementary: 42 + 42 is only 84.', 'Angles A, B and C, measured.');
    await ctx.play(w.reveal('equal'));
    const rows = (S.rows = rowsMake(ctx, plan, rowsAbove(ctx, plan, S.chainSpec)));
    ang[1].arc.set({ color: K.given, labelColor: K.given, label: 'measure' });
    await ctx.play(AnimGroup([ang[1].arc.flash(), Write(rows[0], { runTime: 1 })]));
    // the 48 passes along: it moves from the answer of the first line into the second, and 42 comes out again
    ang[2].arc.set({ color: K.comp, labelColor: K.comp, label: 'measure' });
    await ctx.play(AnimGroup([ang[2].arc.flash(), TransformMatchingTex(ghost(rows[0]), rows[1], { key: [['48', '48'], ['42', '42']], runTime: 1.3 })]));
    // a dashed copy of ∠C slides onto ∠A and matches it
    const V2 = L.vertices[2], V0 = L.vertices[0];
    const copy = AN.fan(ctx.scene, { at: V2.slice(), len: 2.6, rays: [0, CHAIN.c].map((h, i) => ({ id: i ? 'b' : 'a', deg: h, dash: true, color: K.comp, arrow: false, dot: false, width: 2 })) });
    S.copy = copy;
    await ctx.play(copy.show({ lag: 0.1 }));
    await ctx.play(new Anim({ runTime: 1.8 }, { update: (t) => { copy.at[0] = lerp(V2[0], V0[0], t); copy.at[1] = lerp(V2[1], V0[1], t); }, finish: () => { copy.at[0] = V0[0]; copy.at[1] = V0[1]; } }));
    await ctx.play(Write(rows[2], { runTime: 1 }));
  });

  beat('chain-why', {
    learn: 'So complementary does not pass along like equals. ∠A and ∠C are complements of the same angle, ∠B, and came out equal.',
    teach: 'Complements of one angle came out equal.',
    ask: 'Why did ∠A and ∠C come out equal?',
    answer: 'Each is 90° minus the same angle, ∠B: 90 − 48 = 42 both times.',
  }, async (ctx) => {
    tints(ctx, TT.cA, TT.cB, TT.cC);
    ctx.say();
    const ang = S.ang;
    await ctx.play(ang[1].arc.flash());
    await ctx.play(AnimGroup([ang[0].arc.flash(), ang[2].arc.flash()]));
  });

  // ================================================================== chain-drag: was 42 special?
  const chainRow = (a) => `${mA(cp('A'))}=${cp(`${a}^{\\circ}`)}\\qquad ${mA(gd('B'))}=${gd(`${R.complement(a)}^{\\circ}`)}\\qquad ${mA(cp('C'))}=${cp(`${a}^{\\circ}`)}`;
  beat('chain-drag', {
    learn: 'Was 42° special? Drag the gray ring at the tip of ∠A to three new sizes. Its partners follow; watch the measures at the top.',
    teach: 'Drag the gray ring on ∠A: 3 sizes.',
    ask: 'Change ∡A. What happens to ∡B and ∡C each time?',
    answer: '∡B is always 90° minus ∡A, and ∡C is always 90° minus ∡B, which brings it back to ∡A: ∠A and ∠C stay equal.',
  }, async (ctx) => {
    tints(ctx, TT.cA);
    ctx.say();
    const ang = S.ang, st = ctx.store, ui = ctx.uiScale;
    st.places = st.places || [];
    const gone = [...(S.rows || []), ...(S.copy ? S.copy.mobs : [])].filter(hasKid);
    await ctx.play(AnimGroup([S.opts ? S.opts.hide() : null, gone.length ? FadeOut(gone, { runTime: 0.6 }) : null].filter(Boolean)));
    S.opts = null; S.rows = null;
    const y = rowsAbove(ctx, S.chainPlan, S.chainSpec) + lineH(ctx) / 2;
    const row = new Label(chainRow(CHAIN.a), { space: 'hud', at: [centerX(ctx), y], size: ctx.narrow ? 17 : 21, z: 30 });
    const count = T(`sizes tried: ${Math.min(st.places.length, 3)} of 3`, [centerX(ctx), ctx.size.h - ctx.insets.bottom - S.chainSpec.ins.bottom / 2], { size: ctx.narrow ? 14 : 16, color: K.muted });
    S.chainLive = { row, count };
    await ctx.play(LaggedStart([Write(row, { runTime: 0.9 }), FadeIn(count, { runTime: 0.5 })], { lagRatio: 0.5 }));
    const setA = (a) => { ang[0].fan.set('b', a); ang[1].fan.set('b', R.complement(a)); ang[2].fan.set('b', a); row.setContent(chainRow(a)); };
    const tell = (a) => {
      const n = st.places.length;
      count.setContent(`sizes tried: ${Math.min(n, 3)} of 3`);
      try { tints(ctx, TT.cA, TT.cB, TT.cC); } catch (e) { /* the beat changed */ }
      if (n >= 3) say(ctx, 'Every time, ∡C comes back equal to ∡A. Tap the › arrow to continue.', 'Every time. Tap the › arrow.');
      else say(ctx, `∡A = ${a}° gives ∡B = ${R.complement(a)}° and ∡C = ${a}°: equal again. Try another size.`, `Drag the gray ring ${3 - n} more ${3 - n === 1 ? 'time' : 'times'}.`);
    };
    const drag = ang[0].fan.drag('b', {
      range: R.CHAIN_RANGE, snap: 1, label: 'The ring at the tip of angle A: drag it to change the angle',
      onRelease: (d) => {
        const a = Math.round(d.deg);
        if (a === CHAIN.a || st.places.includes(a)) { say(ctx, 'You have tried that one. Try a new size.', 'Try a new size.'); return; }
        st.places.push(a);
        tell(a);
        ctx.poke();
      },
    });
    drag.on((d) => { setA(Math.round(d.deg)); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { drag.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const a of [60, 25, 70]) { setA(a); st.places.push(a); } tell(70); },
    });
    drag.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== equal-complements: the theorem, stated
  const THEOREM_C = 'Complements of the same angle (or of equal angles) are equal.';
  const THEOREM_S = 'Supplements of the same angle (or of equal angles) are equal.';
  const NAMED_C = `Complement Theorem: ${THEOREM_C.charAt(0).toLowerCase() + THEOREM_C.slice(1)}`;
  const NAMED_S = `Supplement Theorem: ${THEOREM_S.charAt(0).toLowerCase() + THEOREM_S.slice(1)}`;
  const textH = (ctx, s, size, width) => W.measure(s, { size: size * ctx.uiScale, width }).h;
  // a theorem line at the top of the stage, centered
  function theoremTop(ctx, s) {
    const tsize = ctx.narrow ? 17 : 20, tw = Math.min(stageW(ctx), 760), th = textH(ctx, s, tsize, tw);
    const top = ctx.insets.top + 8 * ctx.uiScale;
    return { mob: T(s, [centerX(ctx), top + th / 2], { size: tsize, width: tw, z: 30 }), h: th };
  }
  beat('equal-complements', {
    learn: 'It held every time, but trying cases is not proving. Stated in general, and proved next, it is a *theorem*: the Complement Theorem.',
    teach: 'The Complement Theorem.',
    ask: 'State the Complement Theorem in your own words.',
    answer: 'If two angles are complements of the same angle, or of two equal angles, then the two are equal.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const tsize = ctx.narrow ? 19 : 24, tw = Math.min(stageW(ctx), 680), th = textH(ctx, NAMED_C, tsize, tw);
    const cy = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    S.thm = T(NAMED_C, [centerX(ctx), cy], { size: tsize, width: tw, z: 30 });
    void th;
    await ctx.play(Write(S.thm, { runTime: 2 }));
  });

  // ================================================================== proof-setup, theorem5, proof-end
  const mA = (c) => `\\measuredangle ${c}`;
  // the same letters as the three angles before: ∠A and ∠C are complements of ∠B
  const PROOF1 = () => [
    { id: 's1', s: `\\angle ${cp('A')}\\text{ and }\\angle ${cp('C')}\\text{ are complements of }\\angle ${gd('B')}`, r: 'Given' },
    { id: 's2', s: `${mA(cp('A'))}+${mA(gd('B'))}=90^\\circ,\\ ${mA(cp('C'))}+${mA(gd('B'))}=90^\\circ`, r: 'Complementary angles add up to 90°' },
    { id: 's3', s: `${mA(cp('A'))}=90^\\circ-${mA(gd('B'))},\\ ${mA(cp('C'))}=90^\\circ-${mA(gd('B'))}`, r: 'Subtraction' },
    { id: 's4', s: `${mA(cp('A'))}=${mA(cp('C'))}`, r: 'Substitution' },
  ];
  beat('proof-setup', {
    learn: 'New picture: three angles share one vertex, so each letter sits inside its angle. ∠A and ∠C are both complements of ∠B.',
    teach: 'Three angles at one vertex: A, B and C.',
    ask: 'Which two angles are complements of ∠B? Why are the letters written inside the angles?',
    answer: '∠A and ∠C. All three angles share one vertex, so a vertex letter could not tell them apart.',
  }, async (ctx) => {
    tints(ctx, TT.cA, TT.cB, TT.cC);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sub', text: 'Subtraction' }, { id: 'subst', text: 'Substitution' }, { id: 'div', text: 'Division' }]));
    // wide: the table on the left and the figure on the right; narrow: the table on top, the figure under it
    const tw0 = ctx.narrow ? undefined : Math.round(0.6 * ctx.size.w);
    const p = (S.proof = W.proof(ctx.scene, PROOF1(), { place: ctx.narrow ? 'top' : 'left', width: tw0, size: ctx.narrow ? 14 : 16 }));
    p.blank('s3', 'r');
    const tsize = ctx.narrow ? 17 : 19, tw = ctx.narrow ? Math.min(stageW(ctx), 760) : tw0, th = textH(ctx, THEOREM_C, tsize, tw);
    S.thmFit = { tsize, tw, th };
    const pin = p.inset();
    const ins = ctx.narrow ? { top: pin.top + Math.ceil(th + 14 * ctx.uiScale), bottom: w.inset().bottom } : { left: pin.left, bottom: w.inset().bottom };
    // room under the figure for the goal (proof-goal)
    const spec = { x0: -0.6, x1: 2.6, y0: -1.2, y1: 2.5, topPx: 18, botPx: 40, ins };
    camNow(ctx, spec);
    // B between A and C: A is the rest of one right angle, C the rest of another
    const cc = 58, A = 90 - cc;
    const fan = AN.fan(ctx.scene, { at: [0, 0], len: 2.2, rays: [-A, 0, cc, 90].map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2 })) });
    const lab = (txt, color) => ({ label: txt, color, labelColor: color, size: ctx.narrow ? 16 : 18, fill: 0.18, right: false });
    const arcs = [fan.arc('r2', 'r3', Object.assign({ rpx: ctx.narrow ? 44 : 52 }, lab('\\mathit{A}', K.comp))), fan.arc('r1', 'r2', Object.assign({ rpx: ctx.narrow ? 30 : 36 }, lab('\\mathit{B}', K.given))), fan.arc('r0', 'r1', Object.assign({ rpx: ctx.narrow ? 44 : 52 }, lab('\\mathit{C}', K.comp)))];
    S.fig5 = [...fan.mobs, ...arcs];
    S.fig5Arcs = { A: arcs[0], B: arcs[1], C: arcs[2] };
    await ctx.play(AnimGroup([fan.show({ lag: 0.15 }), LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 })]));
  });

  // ================================================================== proof-goal: what we need, and the idea, before any step
  beat('proof-goal', {
    learn: 'A proof must cover every angle. We want ∡A = ∡C, knowing only two sums of 90°. What if each were written using ∡B?',
    teach: 'The goal: ∡A = ∡C. Ask how to get there.',
    ask: 'We know ∡A + ∡B = 90° and ∡C + ∡B = 90°. How could you show ∡A = ∡C?',
    answer: 'Write each one using ∡B: both come out as 90° − ∡B, so they must be equal.',
  }, async (ctx) => {
    tints(ctx, TT.cA, TT.cB, TT.cC);
    ctx.say();
    const F = S.fig5Arcs;
    S.goal = new Label(`${mA(cp('A'))}=${mA(cp('C'))}\\ ?`, { at: [1.0, -1.2], dy: 26 * ctx.uiScale, size: ctx.narrow ? 18 : 21, z: 30 });
    await ctx.play(Write(S.goal, { runTime: 0.9 }));
    // the two facts we have: A with B makes a right angle, and so does C with B
    await ctx.play(AnimGroup([F.A.flash(), F.B.flash()]));
    await ctx.play(AnimGroup([F.C.flash(), F.B.flash()]));
    await ctx.wait(0.6);
  });

  beat('proof-steps', {
    learn: 'The proof. Step 1 is what is given. Step 2 uses the definition of complementary angles: each pair adds up to 90°.',
    teach: 'Steps 1 and 2 of the proof.',
    ask: 'Where does step 2 come from?',
    answer: 'From the definition: complementary angles add up to 90°, so ∡A + ∡B = 90° and ∡C + ∡B = 90°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(S.proof.show({ from: 's1', upTo: 's2' }));
  });

  beat('theorem5', {
    learn: 'Watch step 2 become step 3: ∡B moves to the other side, leaving ∡A and ∡C alone. What allows that? Tap a reason below.',
    teach: 'Tap the reason for step 3 below.',
    ask: 'Which property gives step 3?',
    answer: 'Subtraction: ∡B is subtracted from both sides of each equation in step 2.',
  }, async (ctx) => {
    tints(ctx, TT.cA, TT.cB, TT.cC);
    ctx.say();
    const w = S.opts, p = S.proof;
    // step 2 comes down a row, and each ∡B crosses its equals sign
    await ctx.play(TransformMatchingTex(ghost(cellOf(p, 's2', 's')), cellOf(p, 's3', 's'), { runTime: 1.5 }));
    await ctx.play(AnimGroup(rowExtras(p, 's3').slice(0, 1)));
    p.blank('s3', 'r');
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sub' });
    tints(ctx, TT.cB);
    if (g === 'sub') ctx.say('Yes: subtract ∡B from both sides of each equation in step 2, as when solving an equation. Both become 90° − ∡B.', 'Step 3: subtraction.');
    else if (g === 'subst') ctx.say('Nothing is swapped in yet; that’s step 4. Step 3 subtracts ∡B from both sides of each equation in step 2.', 'Step 3: subtraction.');
    else ctx.say('Nothing is divided. Step 3 subtracts ∡B from both sides of each equation in step 2, so each side loses the same amount.', 'Step 3: subtraction.');
    await ctx.play(w.reveal('sub'));
    await ctx.play(p.flash('s2'));
    await ctx.play(p.fill('s3', 'r', 'Subtraction'));
    await ctx.play(p.flash('s3'));
  });

  beat('proof-end', {
    learn: 'Both lines of step 3 end in 90° − ∡B, so one can take the other’s place, a *substitution*. Step 4: ∡A = ∡C. Proved.',
    teach: 'Step 4: substitution. Proved.',
    ask: 'Why does step 4 follow from step 3?',
    answer: 'Both measures equal the same number, 90° − ∡B, so either can be put in place of the other: ∡A = ∡C.',
  }, async (ctx) => {
    tints(ctx, TT.cA, TT.cB, TT.cC);
    ctx.say();
    const p = S.proof, { tsize, tw, th } = S.thmFit;
    await ctx.play(S.opts.hide());
    S.opts = null;
    // the two 90° − ∡B drop out and ∡C slides over to stand across from ∡A
    await ctx.play(TransformMatchingTex(ghost(cellOf(p, 's3', 's')), cellOf(p, 's4', 's'), { runTime: 1.4 }));
    await ctx.play(AnimGroup([...rowExtras(p, 's4'), S.goal && S.goal.scene ? FadeOut(S.goal, { runTime: 0.6 }) : null].filter(Boolean)));
    await ctx.play(p.flash('s4'));
    const b = p.rowBox('s4');
    S.thm = T(THEOREM_C, [ctx.narrow ? centerX(ctx) : b.x + b.w / 2, b.y + b.h + 14 * ctx.uiScale + th / 2], { size: tsize, width: tw, z: 30 });
    await ctx.play(Write(S.thm, { runTime: 1.8 }));
  });

  // ================================================================== confess: the skipped case
  beat('confess', {
    learn: 'I have to confess: the theorem also says “or of equal angles”, and that proof skipped it. It used one ∠B, not two equal angles.',
    teach: 'The skipped case: equal angles.',
    ask: 'Which case of the theorem did the proof leave out?',
    answer: 'Two angles that are complements of two different angles which are equal to each other.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const t = theoremTop(ctx, NAMED_C);
    S.thm = t.mob; S.thmH = t.h;
    await ctx.play(Write(S.thm, { runTime: 1.6 }));
    await ctx.play(LG.highlight(S.thm, '(or of equal angles)', { color: K.text, runTime: 0.9 }));
    await ctx.play(Indicate(S.thm, { scale: 1.04, runTime: 0.7 }));
  });

  // ================================================================== supp-theorem: the same for 180°, with a picture
  const SUPP_DEG = 50;
  const SUPP_V = [[0, 2.6], [0, 0]];
  const suppSpec = (ins) => ({ x0: -2.5, x1: 2.5, y0: -0.2, y1: 4.5, topPx: 10, botPx: 10, ins });
  beat('supp-theorem', {
    learn: 'The same is true for 180°: the Supplement Theorem. Below, the gold angles B and D are equal; the pink A and C are their supplements.',
    teach: 'The Supplement Theorem.',
    ask: 'State the Supplement Theorem. In the picture, which angles are given equal?',
    answer: 'Supplements of the same angle (or of equal angles) are equal. ∠B and ∠D are given equal; ∠A and ∠C are their supplements.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const t = theoremTop(ctx, NAMED_S);
    await ctx.play(FadeOut(S.thm, { runTime: 0.5 }));
    S.thm = t.mob; S.thmH = t.h;
    await ctx.play(Write(S.thm, { runTime: 1.6 }));
    await ctx.play(LG.highlight(S.thm, '(or of equal angles)', { color: K.text, runTime: 0.7 }));
    camNow(ctx, suppSpec({ top: Math.ceil(t.h + 16 * ctx.uiScale) }));
    // two straight lines: on each, a gold angle (B, then D, both 50°) and its pink supplement (A, then C)
    const size = ctx.narrow ? 16 : 18;
    S.suppFig = SUPP_V.map((V, k) => {
      const fan = AN.fan(ctx.scene, { at: V, len: 2.2, rays: [0, SUPP_DEG, 180].map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2 })) });
      const g = fan.arc('r0', 'r1', { color: K.given, label: k ? '\\mathit{D}' : '\\mathit{B}', labelColor: K.given, rpx: ctx.narrow ? 30 : 36, size, fill: 0.18 });
      const s = fan.arc('r1', 'r2', { color: K.supp, label: k ? '\\mathit{C}' : '\\mathit{A}', labelColor: K.supp, rpx: ctx.narrow ? 26 : 30, size, fill: 0.14 });
      return { fan, arcs: [g, s], mobs: [...fan.mobs, g, s] };
    });
    await ctx.play(LaggedStart(S.suppFig.map((f) => AnimGroup([f.fan.show({ lag: 0.15 }), ...f.arcs.map((a) => a.show())])), { lagRatio: 0.5 }));
  });

  // ================================================================== supp-proof, supp-gap, supp-proof-end
  // ∠A supplements ∠B and ∠C supplements ∠D, with ∡B = ∡D: the equal angles gold, the supplements pink
  const PROOF2 = (narrow) => {
    const two = (a, b) => (narrow ? `\\begin{gathered}${a},\\\\ ${b}\\end{gathered}` : `${a},\\ ${b}`);
    return [
      { id: 's1', s: two(`\\angle ${sp('A')}\\text{ supplements }\\angle ${gd('B')}`, `\\angle ${sp('C')}\\text{ supplements }\\angle ${gd('D')}`), r: 'Given' },
      { id: 's2', s: two(`${mA(sp('A'))}+${mA(gd('B'))}=180^\\circ`, `${mA(sp('C'))}+${mA(gd('D'))}=180^\\circ`), r: 'Supplementary angles add up to 180°' },
      { id: 's3', s: two(`${mA(sp('A'))}=180^\\circ-${mA(gd('B'))}`, `${mA(sp('C'))}=180^\\circ-${mA(gd('D'))}`), r: 'Subtraction' },
      { id: 's4', s: `${mA(gd('B'))}=${mA(gd('D'))}`, r: 'Given' },
      { id: 's5', s: `${mA(sp('A'))}=180^\\circ-${mA(gd('D'))}`, r: 'Substitution (steps 3 and 4)' },
      { id: 's6', s: `${mA(sp('A'))}=${mA(sp('C'))}`, r: 'Substitution (steps 3 and 5)' },
    ];
  };
  beat('supp-proof', {
    learn: 'Here is the skipped case, for supplements; the same steps with 90° prove it for complements. Steps 1 to 3 go as before, with 180°.',
    teach: 'Supplements of equal angles: steps 1 to 3.',
    ask: 'How do steps 1 to 3 compare with the first proof?',
    answer: 'They are the same steps with 180° in place of 90°: given, the definition of supplementary, subtraction.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the table sits under the theorem: beside the picture on a wide stage, in its place on a narrow one
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + Math.ceil(S.thmH + 14 * ctx.uiScale) });
    const p = (S.proof = W.proof(ctx.scene, PROOF2(ctx.narrow), ctx.narrow ? { place: 'top', size: 15 } : { place: 'left', width: Math.round(0.62 * ctx.size.w), size: 16 }));
    ctx.scene.baseInsets = keep;
    if (ctx.narrow) await ctx.play(FadeOut(S.suppFig.flatMap((f) => f.mobs).filter(hasKid), { runTime: 0.6 }));
    else await ctx.play(cam(ctx, suppSpec({ top: Math.ceil(S.thmH + 16 * ctx.uiScale), left: p.inset().left }), { runTime: 1 }));
    await ctx.play(p.show({ from: 's1', upTo: 's3' }));
  });

  // the first proof ended by matching two equal right sides; here they are not the same yet
  beat('supp-gap', {
    learn: 'Now step 3 ends in 180° − ∡B on one line and 180° − ∡D on the other: not the same yet. What do we know that links them?',
    teach: 'Ask what links the two gold angles.',
    ask: 'Why can’t step 4 be a substitution straight away, as in the first proof? What else is given?',
    answer: 'The right sides are 180° − ∡B and 180° − ∡D, which are not written the same. The given ∡B = ∡D links them.',
  }, async (ctx) => {
    tints(ctx, TT.gB, TT.gD);
    ctx.say();
    const golds = ctx.narrow ? [] : S.suppFig.map((f) => f.arcs[0].flash());
    await ctx.play(AnimGroup([S.proof.flash('s3'), ...golds]));
    await ctx.wait(0.6);
  });

  beat('supp-proof-end', {
    learn: 'Step 4 is the given: the two gold angles are equal. So step 5 puts ∡D in the place of ∡B, and step 6 follows: ∡A = ∡C.',
    teach: 'Steps 4 to 6: one extra substitution.',
    ask: 'Why does this proof need more steps than the first?',
    answer: 'The two angles are supplements of different angles, ∠B and ∠D, so ∡D must first be substituted for ∡B (they are given equal); then both are 180° − ∡D.',
  }, async (ctx) => {
    tints(ctx, TT.gB, TT.gD);
    ctx.say();
    const p = S.proof;
    await ctx.play(p.show({ from: 's4', upTo: 's4' }));
    // step 5: the first line of step 3 comes down, its ∡B fades and ∡D flies in from the given in step 4
    await ctx.play(TransformMatchingTex(ghost(cellOf(p, 's3', 's')), cellOf(p, 's5', 's'), {
      extra: [cellOf(p, 's4', 's')],
      key: [['\\measuredangle B', null], ['\\measuredangle C=180^\\circ-\\measuredangle D', null], [null, '\\measuredangle D']],
      runTime: 1.5,
    }));
    await ctx.play(AnimGroup(rowExtras(p, 's5')));
    await ctx.play(p.show({ from: 's6', upTo: 's6' }));
    await ctx.play(p.flash('s6'));
  });

  // ================================================================== three, pairs
  const THREE = R.THREE;
  const FRIEND = '30 + 90 + 60 = 180, so they’re supplementary!';
  const DEF = 'Two angles are supplementary if and only if their measures add up to 180°.';
  beat('three', {
    learn: 'Obtuse Ollie adds three angles, 30° + 90° + 60° = 180°, and calls them supplementary. Is he right? Tap Yes or No below, then ›.',
    teach: 'Tap Yes or No: are the three supplementary?',
    ask: 'Why does Ollie think they are supplementary? Why is he wrong? Can the 90° angle alone be called complementary?',
    answer: 'Supplementary (like complementary) describes a pair of angles, so three angles cannot be supplementary. One angle alone is not “complementary” either: it can only be complementary to another angle. The 30° and 60° angles are complementary.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    const plan = (S.threePlan = rowsPlan(ctx, [{ tex: '30+90=120' }, { tex: '90+60=150' }, { tex: `${gd('30')}+${cp('60')}=90` }]));
    const dsize = ctx.narrow ? 17 : 20, dw = Math.min(stageW(ctx), 700), dh = textH(ctx, DEF, dsize, dw);
    S.defH = dh;
    const topH = Math.ceil(dh + 8 * ui + plan.height + 8 * ui);
    const L = FIG.lineup(ctx, 3, { above: 2.9 });
    const spec = Object.assign({}, L.spec, { ins: { bottom: w.inset().bottom, top: topH } });
    camNow(ctx, spec);
    const ang = (S.ang = L.vertices.map((V, i) => FIG.angleAt(ctx, V, 0, THREE[i], { arc: { color: K.text, label: 'measure', labelColor: K.text } })));
    await ctx.play(LaggedStart(ang.map((a) => AnimGroup([a.fan.show({ lag: 0.2 }), a.arc.show()])), { lagRatio: 0.5 }));
    // Ollie's speech bubble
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
    if (g === 'no') ctx.say('Right: the definition is about *two* angles. Supplementary describes a pair, so three angles can’t be supplementary.', 'Supplementary means two angles.');
    else ctx.say('The sum is 180, but the definition is about *two* angles. Supplementary describes a pair, so three can’t be.', 'Supplementary means two angles.');
    await ctx.play(w.reveal('no'));
    await ctx.play(FadeOut(S.bubble.filter(hasKid), { runTime: 0.6 }));
    const def = (S.def = T(DEF, [centerX(ctx), ctx.insets.top + 6 * ui + dh / 2], { size: dsize, width: dw, z: 30 }));
    await ctx.play(Write(def, { runTime: 2 }));
    await ctx.play(LG.highlight(def, 'Two', { color: K.text, runTime: 0.7 }));
  });

  beat('pairs', {
    learn: 'Check two at a time instead: 30 + 90 = 120 and 90 + 60 = 150 have no name. But 30 + 60 = 90: that pair is complementary.',
    teach: 'Check the angles two at a time.',
    ask: 'Which two of the three angles form a named pair?',
    answer: 'The 30° and 60° angles: 30 + 60 = 90, so they are complementary. The other pairs add to 120 and 150.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale, ang = S.ang;
    const rows = (S.rows = rowsMake(ctx, S.threePlan, ctx.insets.top + 6 * ui + S.defH + 8 * ui));
    const order = [[0, 1], [1, 2], [0, 2]];
    for (let k = 0; k < 3; k++) {
      const [i, j] = order[k];
      await ctx.play(AnimGroup([ang[i].arc.flash(), ang[j].arc.flash(), Write(rows[k], { runTime: 0.9 })]));
    }
    ang[0].arc.set({ color: K.given, labelColor: K.given });
    ang[2].arc.set({ color: K.comp, labelColor: K.comp });
    await ctx.play(AnimGroup([ang[0].arc.flash(), ang[2].arc.flash()]));
  });

  // ================================================================== your-turn, your-turn-why
  beat('your-turn', {
    learn: 'Your turn. An angle and its supplement, twice as big, fill the line at O. How big is the angle? Tap 45°, 60°, 90° or 120°, then ›.',
    teach: 'Tap 45°, 60°, 90° or 120° below.',
    ask: 'Find the angle whose supplement is twice the angle. Why doesn’t 90° work?',
    answer: '60°: its supplement 120° is twice 60°. 90° and its supplement are equal, not one twice the other.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd60', text: '60°' }, { id: 'd90', text: '90°' }, { id: 'd120', text: '120°' }], { markWrong: true }));
    const plan = (S.ytPlan = rowsPlan(ctx, [{ tex: `${gd('x')}+${sp('2x')}=180` }, { tex: 'x=60' }]));
    const spec = { x0: -5, x1: 5, y0: 0, y1: 3.6, topPx: 18, botPx: 40, ins: { bottom: w.inset().bottom, top: plan.height + 8 } };
    camNow(ctx, spec);
    const O = [0, 0];
    const line = Line([-4.5, 0], [4.5, 0], { stroke: K.text, width: 2, z: 6 });
    const dot = new Dot(O, { r: 5, style: { fill: K.text, stroke: 'none' }, z: 15 });
    const lab = new Label('\\mathit{O}', { at: O, dy: 22 * ctx.uiScale, size: ctx.narrow ? 18 : 21, z: 25 });
    await ctx.play(AnimGroup([Create(line, { runTime: 1 }), FadeIn(dot, { runTime: 0.5 }), Write(lab, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd60' });
    tints(ctx, TT.yt);
    const SAY = {
      d60: '60°: its supplement is 120°, twice as big, and 60 + 120 = 180.',
      d90: 'Half of 180 gives two equal angles, 90° and 90°, not one twice the other. The angle is 60°; its supplement is 120°.',
      d120: '120° is the supplement, the one twice as big. The angle itself is 60°: 60 + 120 = 180.',
      d45: '45° has supplement 135°, three times as big. The angle is 60°, with supplement 120°, twice as big.',
    };
    ctx.say(SAY[g], 'An angle and its supplement on a line.');
    await ctx.play(w.reveal('d60'));
    const fan = AN.fan(ctx.scene, { at: O, len: 3.6, rays: [0, 60, 120, 180].map((h, i) => ({ id: 'r' + i, deg: h, dot: false, arrow: false, width: 2, dash: i === 2, color: i === 2 ? K.given : K.text })) });
    const size = ctx.narrow ? 16 : 18;
    const gold = fan.arc('r0', 'r1', { color: K.given, label: '60^{\\circ}', labelColor: K.given, rpx: ctx.narrow ? 30 : 38, size, fill: 0.2 });
    const pink = fan.arc('r1', 'r3', { color: K.supp, label: '120^{\\circ}', labelColor: K.supp, rpx: ctx.narrow ? 44 : 56, size, fill: 0.12 });
    S.ytFan = fan; S.ytPink = pink;
    S.fanY = [...fan.mobs, gold, pink];
    await ctx.play(AnimGroup([fan.show({ ids: ['r0', 'r1', 'r3'], lag: 0.2 }), gold.show(), pink.show()]));
  });

  beat('your-turn-why', {
    learn: 'Why 60°? Call the angle x; its supplement, twice as big, is 2x. Together they fill the line: 180°. So 3x = 180 and the angle is 60°.',
    teach: 'x + 2x = 180, so 3x = 180 and x = 60.',
    ask: 'Write and solve the equation for an angle whose supplement is twice the angle.',
    answer: 'x + 2x = 180, so 3x = 180 and x = 60. The supplement, 2x, is 120°.',
  }, async (ctx) => {
    tints(ctx, TT.x);
    ctx.say();
    const fan = S.ytFan, size = ctx.narrow ? 16 : 18;
    // the pink 120° splits into two gold-outlined 60° copies: 2x is two x's
    const hl = { color: K.given, label: '60^{\\circ}', labelColor: K.given, rpx: ctx.narrow ? 66 : 84, fill: 0, size };
    const half = [fan.arc('r1', 'r2', hl), fan.arc('r2', 'r3', hl)];
    S.ytPink.set({ label: '' });
    S.fanY.push(...half);
    await ctx.play(AnimGroup([fan.show({ ids: ['r2'] }), LaggedStart(half.map((a) => a.show()), { lagRatio: 0.4 })]));
    const rows = (S.rows = rowsMake(ctx, S.ytPlan, ctx.insets.top + 4));
    await ctx.play(Write(rows[0], { runTime: 1.2 }));
    // x and 2x combine into 3x, keeping the line's left edge, then x = 60
    const three = leftTwin(ctx, rows[0], '3x=180');
    await ctx.play(TransformMatchingTex(rows[0], three, { runTime: 1.3 }));
    S.rows = [three, rows[1]];
    await ctx.play(Write(rows[1], { runTime: 1 }));
    await ctx.play(Indicate(rows[1], { scale: 1.12, runTime: 0.7 }));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back to the ramp. Its 23° with the ground and 67° with the wall are complementary; the two angles at its foot, supplementary.',
    teach: 'Back to the ramp.',
    ask: 'Name a pair of complementary angles and a pair of supplementary angles in the ramp picture.',
    answer: '∠CBD (23°) and ∠BCD (67°) are complementary; ∠CBD (23°) and ∠ABC (157°) are supplementary.',
  }, async (ctx) => {
    tints(ctx, TT.d23, TT.d67);
    await wipe(ctx);
    ctx.say();
    const plan = rowsPlan(ctx, [
      { tex: `${gd('23')}+${cp('67')}=90:\\ \\text{complementary}` },
      { tex: `${gd('23')}+${sp('157')}=180:\\ \\text{supplementary}` },
    ]);
    camNow(ctx, rampSpec(ctx));
    const r = buildRamp(ctx);
    S.car = FIG.car(ctx, { s: CAR_TOP });
    S.arcB = arcAt(ctx, R.B, R.D, R.C, { color: K.given, label: 'measure', rpx: ctx.narrow ? ARC_B_SMALL : ARC_B(ctx) });
    S.pinkArc = arcAt(ctx, R.B, R.C, R.A, { color: K.supp, label: 'measure', rpx: ctx.narrow ? 32 : ARC_B(ctx) - 4 });
    S.wallArc = arcAt(ctx, R.C, R.D, R.B, { color: K.comp, fill: 0.2, label: ctx.narrow ? '' : 'measure' });
    S.sqD = SQUARE_D(ctx);
    await ctx.play(AnimGroup([drawRamp(ctx, r), writePoints(r)]));
    await ctx.play(S.car.show());
    await ctx.wait(0.3);
    // the car rolls down the ramp and away
    const s0 = CAR_TOP, s1 = 0.4;
    await ctx.play(new Anim({ runTime: 3.2 }, {
      update: (a) => { S.car.s = lerp(s0, s1, a); S.car.setOpacity(a < 0.6 ? 1 : 1 - (a - 0.6) / 0.4); },
      finish: () => { S.car.s = s1; S.car.setOpacity(0); },
    }));
    await ctx.play(LaggedStart([S.arcB.show(), S.pinkArc.show(), S.wallArc.show(), S.sqD.show()], { lagRatio: 0.4 }));
    const rows = (S.rows = rowsMake(ctx, plan, rampRowsY(ctx, plan)));
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 1.2 })), { lagRatio: 0.7 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Two angles are complementary if and only if their measures add up to 90°. Each is the complement of the other: 90° minus it.',
    'Two angles are supplementary if and only if their measures add up to 180°. Each is the supplement of the other: 180° minus it.',
    NAMED_C,
    NAMED_S,
  ];
  beat('takeaway', {
    learn: 'Four things to keep. Both words describe a pair of angles, never one or three: complementary, 90° in all; supplementary, 180°.',
    teach: 'What to keep from this lesson.',
    ask: 'State the two definitions and the two theorems of this lesson.',
    answer: 'Complementary: two angles whose measures add up to 90°; supplementary: 180°. Complements (and supplements) of the same angle, or of equal angles, are equal.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = 14 * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: the next lesson's page
  // The page as the next lesson shows it: a frame, lines AB and CD crossing at O, and seven lines of text (math white,
  // Chinese gray). Each piece of a row is anchored at the row's left edge and pushed right by px, so the lines stay
  // tight at any zoom; on a narrow screen the two longest lines wrap into two rows.
  const PG = R.PAGE;
  const pageHW = (ctx) => (ctx.narrow ? PG.halfNarrow : PG.halfWide);
  const pageBottom = (ctx) => (ctx.narrow ? PG.bottomNarrow : PG.bottom);
  function buildPage(ctx) {
    const ui = ctx.uiScale, s = ctx.scene.cam.s, hw = pageHW(ctx), narrow = ctx.narrow;
    const frame = Poly([[-hw, pageBottom(ctx)], [hw, pageBottom(ctx)], [hw, PG.top], [-hw, PG.top]], { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const halves = ['A', 'B', 'C', 'D'].map((k) => Line(PG.O, PG[k], { stroke: K.text, width: 2, z: 6 }));
    const dot = (p) => new Dot(p, { r: 3.5, style: { fill: K.text, stroke: 'none' }, z: 8 });
    const dots = [dot(PG.O), ...['A', 'B', 'C', 'D'].map((k) => dot(PG[k]))];
    const names = ['A', 'B', 'C', 'D'].map((k) => {
      const a = PG.h[k] * RAD;
      return new Label(`\\mathit{${k}}`, { at: PG[k], dx: Math.cos(a) * 16 * ui, dy: -Math.sin(a) * 16 * ui, size: 18, color: K.text, z: 25 });
    });
    names.push(new Label('\\mathit{O}', { at: PG.O, dy: 18 * ui, size: 18, color: K.text, z: 25 }));
    const x0 = -(hw - 0.55);
    const measureAt = (pc, size) => W.measure(pc.tex !== undefined ? pc.tex : pc.zh, { tex: pc.tex !== undefined, size: size * ui }).w;
    const rows = PG.rows(narrow);
    const indentOf = (r, size) => (r.indent ? 3 * size * ui : 0);
    const widths = rows.map((r) => indentOf(r, 16) + r.pieces.reduce((a, pc) => a + measureAt(pc, 16), 0));
    const avail = (2 * hw - 1.4) * s;
    const size = Math.max(9, Math.min(18, 16 * avail / Math.max(...widths), 0.7 * 0.9 * s / ui));
    const lines = PG.lines.map(() => []);
    rows.forEach((r, ri) => {
      let cum = indentOf(r, size);
      const y = PG.rowY(ri);
      for (const pc of r.pieces) {
        const w = measureAt(pc, size), attrs = { 'data-pageline': String(r.k) };
        const m = pc.tex !== undefined
          ? new Label(pc.tex, { at: [x0, y], dx: cum, align: 'left', size, color: K.text, z: 20, attrs })
          : Text(pc.zh, { at: [x0, y], dx: cum, align: 'left', size, color: K.muted, z: 20, attrs });
        cum += w;
        lines[r.k].push(m);
      }
    });
    return { frame, halves, dots, names, lines };
  }
  beat('teaser', {
    learn: 'Next: a page from a geometry book in Chinese. You may not read a word of it, but can you tell what it proves? And what is 2∠R?',
    teach: 'Next: Linear Pairs and Vertical Angles.',
    ask: 'What might a proof about two crossing lines show?',
    answer: 'The next lesson decodes the page: the angles across from each other at O are equal, and 2∠R means two right angles, 180°.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-pageHW(ctx), pageBottom(ctx) - 0.1, pageHW(ctx), PG.top + 0.1], { pad: ctx.narrow ? 10 : 14 });
    const pg = (S.page = buildPage(ctx));
    await ctx.play(FadeIn(pg.frame, { runTime: 0.9, shift: [1.2, 0] }));
    await ctx.play(LaggedStart(pg.halves.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(LaggedStart(pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 1.1 })))), { lagRatio: 0.4 }));
  });

  root.LESSON = { title: 'Complementary and Supplementary Angles', beats };
})(window);
