// "Triangles": the opening quote, then 38 beats, written for someone meeting the topic for the first time: every part is
// shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (solid) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per kind of quantity: the angle(s) in focus teal (and the recipes' 60°), the side(s) in focus violet, the
// hypotenuse pink, equal sides (and the recipes' 3 cm) gold, the recipes' 95° lavender; the learner's guess yellow, the truth
// blue; green and red only mean right and wrong. A caption names a part in its on-screen color only while the figure shows
// it in that color (ctx.tint per beat; points, white sides and white angles stay white in the words, at most 3 per caption).
(function (root) {
  const { Dot, Label, Text, Line, Poly, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim } = E;
  const TRI = root.TRI, FIG = root.FIG, K = FIG.K;
  const { teal, gold, lav } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (s, at, o = {}) => new Label(s, Object.assign({ space: 'hud', at, size: 18, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 18 : 20);
  const MS = (ctx) => (ctx.narrow ? 15 : 17);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  const ov = (key) => `\\overline{${key}}`;
  // caption colors: an angle is written ∠A in plain words, a side $\overline{AB}$ in TeX; null takes the color off again
  const angT = (v, c) => [`∠${v}`, c, 'text'];
  const sideT = (k, c) => [k, c, 'tex'];

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    const s = Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const toS = (ctx, p) => ctx.scene.cam.toScreen(p);

  // ---- rows of text at the top: one row when they fit, else stacked
  const lineH = (ctx) => Math.round((ctx.narrow ? 28 : 34) * ctx.uiScale);
  function rowsPlan(ctx, items, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 20);
    const widths = items.map((it) => W.measure(it.tex || it.text, { tex: !!it.tex, size: (it.size || size) * ui }).w);
    const gap = (o.gap ?? 24) * ui, total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    const one = !o.stack && total <= stageW(ctx);
    return { items, widths, gap, total, one, size, height: Math.ceil((one ? 1 : items.length) * lineH(ctx)) };
  }
  function rowsMake(ctx, plan, yTop) {
    const cx = centerX(ctx), lh = lineH(ctx);
    let x = cx - plan.total / 2;
    return plan.items.map((it, i) => {
      const w = plan.widths[i], y = plan.one ? yTop + lh / 2 : yTop + (i + 0.5) * lh;
      const at = plan.one ? [x + w / 2, y] : [cx, y];
      x += w + plan.gap;
      const o = { space: 'hud', at, size: it.size || plan.size, color: it.color || K.text, z: 30 };
      return it.tex ? new Label(it.tex, o) : Text(it.text, o);
    });
  }
  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  // the largest font size (before the teaching-mode scale) at most `size` at which `s` fits in `maxW` px
  const fitSize = (ctx, s, size, maxW, tex = false) => {
    let z = size;
    while (z > 11 && W.measure(s, { tex, size: z * ctx.uiScale }).w > maxW) z -= 0.5;
    return z;
  };
  // a line of text at the top that wraps when it must; returns the mob and the height it takes
  function topText(ctx, s, size) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), 760 * ui), h = W.measure(s, { size: size * ui, width }).h;
    return { mob: T(s, [centerX(ctx), topY(ctx) + h / 2], { size, width }), h };
  }
  const topIns = (ctx, plan) => ({ top: plan.height + Math.round(10 * ctx.uiScale) });

  // a side's name or a word beside a side, outside the figure, `px` from the side's middle
  const besideSide = (ctx, fig, key, s, o = {}) => {
    const part = fig.part(key), px = (o.px ?? 22) * ctx.uiScale;
    const L = new Label(s, { at: () => { const [a, b] = part.ends(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, size: o.size || (ctx.narrow ? 16 : 18), color: o.color || K.text, z: 26 });
    L.addUpdater(() => { const u = part.out(); L.dx = u[0] * px; L.dy = -u[1] * px; });
    return L;
  };
  // put every side of a figure back to plain white (after a pick painted it)
  const plainSides = (ctx, fig, color = K.text) => {
    const n = fig.names();
    for (let i = 0; i < n.length; i++) fig.side(n[i] + n[(i + 1) % n.length]).set({ stroke: color, width: sw(ctx) * ctx.uiScale });
  };
  const arcOpts = (ctx, o = {}) => Object.assign({ rpx: ctx.narrow ? 24 : 30, label: '', color: K.text, width: 2.5, size: ctx.narrow ? 15 : 17 }, o);
  // a pick widget over the sides (or angles) of a figure
  const pickParts = (ctx, fig, keys, o = {}) => CH4.pick(ctx.scene, keys.map((k) => ({ id: k, fig, part: k })), o);
  // the dots at a figure's corners, following it
  const cornerDots = (fig) => fig.names().map((nm) => { const d = new Dot(fig.p(nm), { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 15 }); d.addUpdater(() => { d.p = fig.p(nm); }); return d; });
  // an anim that slides hud mobs to new `at` points
  const slideTo = (mobs, ats, runTime = 0.8) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = mobs.map((m) => m.at.slice()); },
      update: (a) => mobs.forEach((m, i) => { m.at = [from[i][0] + (ats[i][0] - from[i][0]) * a, from[i][1] + (ats[i][1] - from[i][1]) * a]; }),
      finish: () => mobs.forEach((m, i) => { m.at = ats[i].slice(); }),
    });
  };
  // draw a path from its far end back to its start (a side growing out of the other vertex)
  const drawBack = (m, runTime = 0.8) => new Anim({ runTime }, {
    begin: (sc) => { m.partial = [1, 1]; sc.add(m); },
    update: (a) => { m.partial = [1 - a, 1]; },
    finish: () => { m.partial = [0, 1]; },
  });

  // ================================================================== the hook: the star-shaped solid
  function hookLayout(ctx) {
    const n = ctx.narrow, h = n ? 1.8 : 2.4;
    const star = n ? { c: [0, 2.2], r: 2.6 } : { c: [-4, 0], r: 2.6 };
    const shapes = [TRI.ABC, TRI.DEF, TRI.GHI].map((t) => TRI.piece(t, h));
    const widths = shapes.map((ps) => Math.max(...ps.map((p) => p[0])) - Math.min(...ps.map((p) => p[0])));
    const gap = n ? 0.6 : 1.0, total = widths.reduce((a, b) => a + b, 0) + 2 * gap;
    let x = n ? -total / 2 : 0.4;
    const y = n ? -2.5 : 0;
    const pieces = shapes.map((ps, i) => { const cx = x + widths[i] / 2; x += widths[i] + gap; return ps.map((p) => [p[0] + cx, p[1] + y]); });
    const year = n ? [star.c[0] + 2.9, star.c[1] + 2.3] : [star.c[0], star.c[1] - star.r - 0.5];
    const spec = n
      ? { x0: Math.min(-3, -total / 2), x1: Math.max(3.4, total / 2), y0: y - h / 2, y1: star.c[1] + star.r, lp: 12, rp: 26, tp: 14, bp: 50 }
      : { x0: star.c[0] - star.r, x1: x - gap, y0: -star.r - 0.5, y1: star.r, lp: 12, rp: 12, tp: 12, bp: 56 };
    const starSpec = n
      ? { x0: -2.8, x1: 2.8, y0: star.c[1] - 2.8, y1: star.c[1] + 2.8, lp: 10, rp: 10, tp: 10, bp: 10 }
      : { x0: star.c[0] - 2.8, x1: star.c[0] + 2.8, y0: -3.4, y1: 2.8, lp: 10, rp: 10, tp: 10, bp: 10 };
    return { star, pieces, year, spec, starSpec, h };
  }
  const PIECE_NAMES = ['scalene, acute', 'isosceles, acute', 'equilateral, equiangular'];

  beat('solid', {
    learn: 'In 1809 Louis Poinsot found this star-shaped solid, the great icosahedron, which Euclid never saw. Its edges outline many triangles.',
    teach: 'Watch the star-shaped solid turn',
    ask: 'What shapes can you find outlined on the solid?',
    answer: 'Triangles: its edges cross one another and outline many triangles of several shapes.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const L = (S.hook = hookLayout(ctx));
    camNow(ctx, L.starSpec);
    const st = (S.star = FIG.star(ctx, L.star.c, L.star.r));
    S.year = new Label('1809', { at: L.year, size: ctx.narrow ? 16 : 18, color: K.muted, z: 20 });
    await ctx.play(st.show(2));
    st.spin();
    await ctx.play(FadeIn(S.year, { runTime: 0.8 }));
  });

  beat('pieces', {
    learn: 'Here are three of its triangle shapes, and they are not all alike. How would you tell a friend how they differ, without a picture?',
    teach: 'Compare the three triangles',
    ask: 'How would you describe the difference between the three shapes in words?',
    answer: 'Any fair description: one has no equal sides, one has two equal sides, one has all three equal. The lesson gives these the names scalene, isosceles and equilateral.',
  }, async (ctx) => {
    ctx.say();
    const L = S.hook;
    await ctx.play(cam(ctx, L.spec, { runTime: 1.2 }));
    S.pieces = L.pieces.map((ps) => tri(ctx, ps, { labels: false }));
    await ctx.play(LaggedStart(S.pieces.map((p) => p.show({ runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  // ================================================================== the triangle and its six parts
  const ABC_SPEC = (ctx, ins) => ({ x0: -3, x1: 3.5, y0: -1.5, y1: 2.6, lp: 40, rp: 40, tp: 36, bp: 46, ins });
  const titleH = (ctx) => lineH(ctx) + Math.round(10 * ctx.uiScale);

  beat('polygon', {
    learn: 'Recall: a polygon is a closed figure made of segments joined end to end. A triangle is a polygon with exactly three sides.',
    teach: 'Watch the three segments close up',
    ask: 'What makes a figure a triangle?',
    answer: 'It is a polygon (a closed figure of segments joined end to end) with exactly three sides.',
  }, async (ctx) => {
    ctx.say();
    const [p0, p1, p2] = S.pieces;
    await ctx.play(FadeOut(live(S.star.mobs, S.year, p1.mobs, p2.mobs), { runTime: 0.8 }));
    await ctx.play(AnimGroup([cam(ctx, ABC_SPEC(ctx, { top: titleH(ctx) }), { runTime: 1.4 }), p0.moveTo(Object.values(TRI.ABC), { runTime: 1.4 })]));
    S.abc = tri(ctx, TRI.ABC);
    await ctx.play(AnimGroup([FadeOut(live(p0.mobs), { runTime: 0.4 }), S.abc.show({ runTime: 1.6, labels: false })]));
  });

  beat('name', {
    learn: 'Its corners A, B and C are its vertices. We name it △ABC; △ means “triangle”. A name goes around the corners; with three, any order does.',
    teach: 'Read the name △ABC',
    ask: 'Name this triangle in two other ways.',
    answer: 'Any order of the vertices: △BCA, △CAB, △ACB, △BAC or △CBA.',
  }, async (ctx) => {
    ctx.say();
    const f = S.abc;
    S.dots = cornerDots(f);
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((nm, i) => AnimGroup([FadeIn(S.dots[i], { runTime: 0.4 }), Write(f.label(nm), { runTime: 0.5 })])), { lagRatio: 0.4 }));
    S.title = M('\\triangle ABC', [centerX(ctx), topY(ctx) + lineH(ctx) / 2], { size: ctx.narrow ? 20 : 24 });
    await ctx.play(Write(S.title, { runTime: 0.9 }));
  });

  beat('sides', {
    learn: 'Its sides are the three segments $\\overline{AB}$, $\\overline{BC}$ and $\\overline{CA}$, each joining two of its vertices.',
    teach: 'Watch each side light up',
    ask: 'Name the three sides of △ABC.',
    answer: '$\\overline{AB}$, $\\overline{BC}$ and $\\overline{CA}$ (the letters of a segment can come in either order).',
  }, async (ctx) => {
    ctx.say();
    const f = S.abc;
    S.sideNames = ['AB', 'BC', 'CA'].map((k) => besideSide(ctx, f, k, ov(k), { px: 24 }));
    for (let i = 0; i < 3; i++) {
      const k = ['AB', 'BC', 'CA'][i];
      await ctx.play(AnimGroup([f.glow(k), Write(S.sideNames[i], { runTime: 0.6 })]));
    }
  });

  beat('angles', {
    learn: 'Its angles are ∠A, ∠B and ∠C. One letter is enough here, because only one angle of the figure sits at each vertex.',
    teach: 'Watch an arc draw at each vertex',
    ask: 'Why can we write ∠A instead of ∠CAB here?',
    answer: 'Only one angle of the figure has its vertex at A, so the single letter cannot mean anything else.',
  }, async (ctx) => {
    ctx.say();
    const f = S.abc;
    await fadeAway(ctx, S.sideNames, 0.5);
    // on a phone the triangle is small, so the arcs and their names keep the same pixel size in both modes (teaching mode
    // would otherwise push the three names together in the middle)
    const ui = ctx.uiScale, px = ctx.narrow ? { rpx: 22 / ui, labelGap: 8 / ui, size: 14 / ui } : {};
    S.arcs = ['A', 'B', 'C'].map((v) => f.angle(v, arcOpts(ctx, Object.assign({ label: `\\angle ${v}` }, px))));
    await ctx.play(LaggedStart(S.arcs.map((a) => a.show()), { lagRatio: 0.5 }));
  });

  beat('six', {
    learn: 'Three sides and three angles: every triangle has six parts. Later we will compare triangles part by part.',
    teach: 'Count the six parts',
    ask: 'How many parts does a triangle have, and what are they?',
    answer: 'Six: three sides and three angles.',
  }, async (ctx) => {
    ctx.say();
    const f = S.abc;
    const plan = rowsPlan(ctx, [{ text: '3 sides' }, { text: '+ 3 angles' }, { text: '= 6 parts' }], { gap: 10 });
    const rows = (S.tally = rowsMake(ctx, plan, topY(ctx)));
    await ctx.play(FadeOut(S.title, { runTime: 0.4 }));
    await ctx.play(AnimGroup([LaggedStart(['AB', 'BC', 'CA'].map((k) => f.glow(k)), { lagRatio: 0.3 }), Write(rows[0], { runTime: 0.8 })]));
    await ctx.play(AnimGroup([LaggedStart(S.arcs.map((a) => a.flash()), { lagRatio: 0.3 }), Write(rows[1], { runTime: 0.8 })]));
    await ctx.play(Write(rows[2], { runTime: 0.8 }));
    for (const a of S.arcs) a.set({ label: '' });
  });

  // a bracket under a side, in px below it
  const bracketUnder = (ctx, p, q, color) => {
    const k = ctx.uiScale / ctx.scene.cam.s, d1 = 12 * k, d2 = 22 * k, inset = 0.25;
    const a = [p[0] + inset, p[1] - d1], b = [p[0] + inset, p[1] - d2], c = [q[0] - inset, q[1] - d2], d = [q[0] - inset, q[1] - d1];
    return Poly([a, b, c, d], { stroke: color, width: 2 * ctx.uiScale, z: 14, join: 'miter' });
  };

  beat('included-side', {
    learn: '$\\overline{AB}$ runs from the vertex of ∠A to the vertex of ∠B, so it lies between them: it is *included* between those two angles.',
    teach: 'Side $\\overline{AB}$ joins ∠A and ∠B',
    ask: 'Which side is included between ∠A and ∠B? Why?',
    answer: '$\\overline{AB}$: its endpoints are the vertices of the two angles.',
  }, async (ctx) => {
    ctx.tint([angT('A', K.teal), angT('B', K.teal), sideT('AB', K.violet)]);
    ctx.say();
    const f = S.abc;
    await fadeAway(ctx, S.tally, 0.4);
    await ctx.play(AnimGroup([f.color('A', K.teal), f.color('B', K.teal)]));
    S.bracket = bracketUnder(ctx, TRI.ABC.A, TRI.ABC.B, K.violet);
    await ctx.play(AnimGroup([f.color('AB', K.violet), Create(S.bracket, { runTime: 0.8 })]));
  });

  beat('included-angle', {
    learn: 'Likewise, ∠A is *included* between $\\overline{AB}$ and $\\overline{CA}$: those two sides meet at A and form it.',
    teach: 'Sides $\\overline{AB}$ and $\\overline{CA}$ form ∠A',
    ask: 'Which angle is included between $\\overline{AB}$ and $\\overline{CA}$?',
    answer: '∠A: the two sides meet at A, and they are the sides of ∠A.',
  }, async (ctx) => {
    ctx.tint([angT('B', null), sideT('CA', K.violet)]);
    ctx.say();
    const f = S.abc;
    // ∠B steps back to white; ∠A stays teal while its two sides light up violet
    await ctx.play(AnimGroup([FadeOut(live(S.bracket), { runTime: 0.5 }), f.color('B', K.text)]));
    await ctx.play(f.color('CA', K.violet));
    await ctx.play(f.glow('A'));
  });

  beat('opposite', {
    learn: '$\\overline{AB}$ misses C, the vertex of ∠C: it lies across the triangle from it. So $\\overline{AB}$ and ∠C are *opposite* each other.',
    teach: 'The arrow crosses from ∠C to $\\overline{AB}$',
    ask: 'What does it mean for a side to be opposite an angle?',
    answer: 'The side lies across the triangle from the angle: it does not contain the angle\'s vertex.',
  }, async (ctx) => {
    ctx.tint([angT('A', null), sideT('CA', null), angT('C', K.teal)]);
    ctx.say();
    const f = S.abc;
    await ctx.play(AnimGroup([f.color('A', K.text), f.color('AB', K.text), f.color('CA', K.text)]));
    await ctx.play(f.color('C', K.teal));
    const C = TRI.ABC.C, foot = [C[0], TRI.ABC.A[1]], k = ctx.uiScale / ctx.scene.cam.s;
    const start = [C[0], C[1] - 34 * k], tip = [foot[0], foot[1] + 8 * k];
    S.arrow = [Line(start, tip, { stroke: K.text, width: 2 * ctx.uiScale, dash: `${6 * ctx.uiScale} ${5 * ctx.uiScale}`, z: 14 }), W.chevron(tip, [0, -1], { stroke: K.text, width: 2 * ctx.uiScale, z: 14 })];
    await ctx.play(Create(S.arrow[0], { runTime: 0.9 }));
    await ctx.play(AnimGroup([Create(S.arrow[1], { runTime: 0.3 }), f.color('AB', K.violet)]));
  });

  const SAY_OPP = {
    BC: 'Yes: $\\overline{BC}$ is the one side that does not touch A. It lies across the triangle from ∠A.',
    AB: '$\\overline{AB}$ starts at A, so it helps form ∠A. The opposite side is the one that misses A: $\\overline{BC}$.',
    CA: '$\\overline{CA}$ ends at A, so it helps form ∠A. The opposite side is the one that misses A: $\\overline{BC}$.',
  };
  beat('opp-guess', {
    learn: 'Which side is opposite ∠A, the teal angle? Tap one of the three white sides of the triangle, then the › arrow.',
    teach: 'Tap the side opposite ∠A, then ›',
    ask: 'Which side of △ABC is opposite ∠A?',
    answer: '$\\overline{BC}$, the only side that does not touch A; $\\overline{AB}$ and $\\overline{CA}$ both form ∠A.',
  }, async (ctx) => {
    // the sides are white (then yellow and blue) while the learner picks, so their names go back to white in the words
    ctx.tint([angT('C', null), sideT('AB', null), angT('A', K.teal)]);
    ctx.say();
    const f = S.abc;
    await ctx.play(AnimGroup([FadeOut(live(S.arrow), { runTime: 0.5 }), f.color('AB', K.text), S.arcs[1].hide(), S.arcs[2].hide(), f.color('C', K.text)]));
    await ctx.play(AnimGroup([f.color('A', K.teal), f.glow('A')]));
    const w = (S.pick = pickParts(ctx, f, ['AB', 'BC', 'CA']));
    const g = await ctx.ask(w, { default: 'BC' });
    ctx.say(SAY_OPP[g], 'The side opposite ∠A: BC');
    await ctx.play(w.reveal('BC'));
    await ctx.play(AnimGroup([f.glow('A'), f.glow('BC')])); // the pair once more, a short tail after the reveal
  });

  beat('pairs', {
    learn: 'Each angle has exactly one opposite side, the one that misses its vertex. So a triangle\'s six parts form three opposite pairs.',
    teach: 'Watch the three opposite pairs',
    ask: 'Name the side opposite each angle of △ABC.',
    answer: '∠A and $\\overline{BC}$, ∠B and $\\overline{CA}$, ∠C and $\\overline{AB}$.',
  }, async (ctx) => {
    ctx.say();
    const f = S.abc;
    S.pick.destroy(); S.pick = null;
    plainSides(ctx, f);
    S.arcs.forEach((a) => a.set({ color: K.text, width: 2.5 }));
    const back = S.arcs.filter((a) => !a.scene);
    await ctx.play(AnimGroup([f.color('A', K.text), ...back.map((a) => a.show())]));
    for (const [v, s] of [['A', 'BC'], ['B', 'CA'], ['C', 'AB']]) {
      await ctx.play(AnimGroup([f.color(v, K.teal), f.color(s, K.violet)]));
      await ctx.play(AnimGroup([f.glow(v), f.glow(s)]));
      await ctx.play(AnimGroup([f.color(v, K.text), f.color(s, K.text)], { runTime: 0.4 }));
    }
  });

  // ================================================================== any shape: the pairs do not depend on it
  beat('any-shape', {
    learn: 'Does that hold for every triangle? Watch A wander: whatever the shape, $\\overline{BC}$ is the one side that misses A, so it stays opposite ∠A.',
    teach: 'Watch A move: $\\overline{BC}$ stays opposite ∠A',
    ask: 'If the triangle changes shape, can the side opposite ∠A change?',
    answer: 'No. Whatever the shape, $\\overline{BC}$ is the only side that does not touch A, so it is always the side opposite ∠A. Being opposite depends on which corners a side joins, not on the shape.',
  }, async (ctx) => {
    ctx.tint([sideT('BC', K.violet)]);
    ctx.say();
    const f = S.abc;
    await ctx.play(AnimGroup([f.color('A', K.teal), f.color('BC', K.violet)]));
    // A glides through a long, low triangle, a tall one with an obtuse angle at A, and back: BC never moves, and it never touches A
    for (const p of TRI.WANDER) await ctx.play(f.moveTo({ A: p }, { runTime: 1.3 }));
    await ctx.play(AnimGroup([f.glow('A'), f.glow('BC')]));
  });

  // ================================================================== names by sides
  // three triangles in a row (wide) or a column (narrow): the offsets of △ABC, △DEF and △GHI
  function TRIO(ctx) {
    if (!ctx.narrow) return { off: [[-7.2, 0], [0.5, 0], [7.3, 0]], spec: { x0: -10.2, x1: 9.3, y0: -1.5, y1: 2.6, lp: 34, rp: 30, tp: 30, bp: 34 } };
    // a column: the gap between two triangles is fixed in screen px (the lengths under AB and the next triangle's top letter
    // grow with the teaching-mode scale), so solve for the zoom as fitBox does, then turn the px gap into world units
    const i = ctx.insets, ui = ctx.uiScale, pad = 10, lp = 34 * ui, tp = 26 * ui, gapPx = 80 * ui;
    const H = 4.1 + 4.0 + 3.464; // the heights of △ABC, △DEF and △GHI
    const bw = ctx.size.w - i.left - i.right - 2 * pad, bh = ctx.size.h - i.top - i.bottom - 2 * pad;
    const s = Math.max(4, Math.min((bw - 2 * lp) / 6.5, (bh - 2 * tp - 2 * gapPx) / H, 200 * ui));
    const g = gapPx / s, o0 = 4 + g, o2 = -3.464 - g; // △ABC's base sits g above △DEF's top; △GHI's top g below △DEF's base
    return { off: [[0, o0], [0, 0], [0, o2]], spec: { x0: -3, x1: 3.5, y0: -1.5 + o2, y1: 2.6 + o0, lp: 34, rp: 34, tp: 26, bp: 26 } };
  }
  const shiftTri = (t, d) => { const o = {}; for (const k in t) o[k] = [t[k][0] + d[0], t[k][1] + d[1]]; return o; };

  beat('scalene', {
    learn: 'Triangles also get names from their sides. No two sides of △ABC are equal. A triangle like that is called *scalene*.',
    teach: 'Compare the three side lengths',
    ask: 'What is a scalene triangle? Is △ABC one?',
    answer: 'A triangle with no two sides equal. △ABC has sides 6.5, 4.9 and 5.6, all different, so it is scalene.',
  }, async (ctx) => {
    ctx.tint([angT('A', null), sideT('BC', null)]); // △ABC's parts are white again from here on
    await wipe(ctx);
    ctx.say();
    const L = (S.trio = TRIO(ctx));
    camNow(ctx, L.spec);
    const f = (S.t1 = tri(ctx, shiftTri(TRI.ABC, L.off[0])));
    await ctx.play(f.show());
    S.len1 = ['AB', 'BC', 'CA'].map((k) => f.measure(k, { digits: 1, size: MS(ctx) }));
    await ctx.play(LaggedStart(S.len1.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('isosceles', {
    learn: '△DEF has two equal sides; matching tick marks show equal lengths. A triangle with two equal sides is called *isosceles*.',
    teach: 'Look at the matching ticks on △DEF',
    ask: 'Which sides of △DEF are equal, and how does the drawing show it?',
    answer: '$\\overline{DE}$ and $\\overline{EF}$: each carries one tick mark, and matching ticks mean equal lengths.',
  }, async (ctx) => {
    ctx.say();
    const f = (S.t2 = tri(ctx, shiftTri(TRI.DEF, S.trio.off[1])));
    await ctx.play(f.show());
    await ctx.play(LaggedStart([f.mark('DE', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold })], { lagRatio: 0.5 }));
  });

  beat('equilateral', {
    learn: 'In △GHI all three sides are equal. A triangle with all three sides equal is called *equilateral*, which means “equal-sided”.',
    teach: 'Look at the ticks on all sides',
    ask: 'What is an equilateral triangle?',
    answer: 'A triangle whose three sides are all equal, like △GHI.',
  }, async (ctx) => {
    ctx.say();
    const f = (S.t3 = tri(ctx, shiftTri(TRI.GHI, S.trio.off[2])));
    await ctx.play(f.show());
    await ctx.play(LaggedStart(['GH', 'HI', 'IG'].map((k) => f.mark(k, { n: 1, color: K.gold })), { lagRatio: 0.4 }));
  });

  const GHI_SPEC = (ctx, d, ins) => ({ x0: -2 + d[0], x1: 2 + d[0], y0: -1.5 + d[1], y1: 1.964 + d[1], lp: 40, rp: 40, tp: 34, bp: 34, ins });
  beat('iso-guess', {
    learn: 'Is △GHI isosceles, too? Tap Yes or No below, then the › arrow.',
    teach: 'Is △GHI isosceles? Tap Yes or No',
    ask: 'Is an equilateral triangle isosceles?',
    answer: 'Yes: any two of its sides are equal, so it meets what isosceles asks for: two sides of the same length.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(AnimGroup([FadeOut(live(S.t1.mobs, S.len1, S.t2.mobs), { runTime: 0.7 }), cam(ctx, GHI_SPEC(ctx, S.trio.off[2], { bottom: w.inset().bottom }), { runTime: 1.2 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    if (g === 'yes') ctx.say('Yes. Pick any two of its sides: they are equal. So it has two equal sides, which is what isosceles asks for.', '△GHI is isosceles, too');
    else ctx.say('Tempting, since it has three, not two. But any two of its sides are equal, and two equal sides is what isosceles asks for.', '△GHI is isosceles, too');
    await ctx.play(w.reveal('yes'));
    await ctx.play(LaggedStart(['GH', 'HI', 'IG'].map((k) => S.t3.glow(k)), { lagRatio: 0.3 })); // any two of its sides are equal
  });

  beat('confess', {
    learn: 'I have to confess: I left out “at least”. Isosceles means *at least* two equal sides, so equilateral triangles count too.',
    teach: '“At least” joins the definition',
    ask: 'Why does the definition of isosceles say “at least two”?',
    answer: 'So that a triangle with three equal sides also counts: every equilateral triangle is isosceles.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const p1 = 'A triangle with', ins = 'at least', p2 = 'two equal sides', p3 = 'is called isosceles.';
    const size = n ? fitSize(ctx, 'two equal sides is called', 17, stageW(ctx)) : fitSize(ctx, `${p1} ${ins} ${p2} ${p3}`, 20, stageW(ctx));
    const mw = (s) => W.measure(s, { size: size * ui }).w, sp = mw('a b') - mw('ab');
    const lh = lineH(ctx), y1 = topY(ctx) + lh / 2 + 8 * ui, y2 = y1 + lh, y3 = y2 + lh, cx = centerX(ctx);
    const blockH = (n ? 3 : 1) * lh + 22 * ui;
    // where each piece starts (left edge), before and after "at least" goes in
    const lay = (withIns) => {
      if (!n) {
        const parts = [p1, ...(withIns ? [ins] : []), p2, p3], total = parts.reduce((a, s) => a + mw(s), 0) + sp * (parts.length - 1);
        let x = cx - total / 2; const at = {};
        for (const s of parts) { at[s] = [x, y1]; x += mw(s) + sp; }
        return at;
      }
      const l1 = [p1, ...(withIns ? [ins] : [])], t1 = l1.reduce((a, s) => a + mw(s), 0) + sp * (l1.length - 1);
      let x = cx - t1 / 2; const at = {};
      for (const s of l1) { at[s] = [x, y1]; x += mw(s) + sp; }
      at[p2] = [cx - mw(p2) / 2, y2];
      at[p3] = [cx - mw(p3) / 2, y3];
      return at;
    };
    const a0 = lay(false), a1 = lay(true);
    const mk = (s, at, color = K.text) => T(s, at, { size, color, align: 'left' });
    const m1 = mk(p1, a0[p1]), m2 = mk(p2, a0[p2]), m3 = mk(p3, a0[p3]);
    const mi = mk(ins, a1[ins], K.truth);
    S.sentence = [m1, m2, m3, mi];
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, GHI_SPEC(ctx, S.trio.off[2], { top: blockH }), { runTime: 1 })]));
    S.opts = null;
    await ctx.play(LaggedStart([m1, m2, m3].map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.wait(0.3);
    await ctx.play(slideTo([m1, m2, m3], [a1[p1], a1[p2], a1[p3]], 0.8));
    const gx = a1[ins][0] + mw(ins) / 2, gy = y1 + size * ui * 0.75;
    // the insertion caret under "at least" (on a phone the next line sits right below it, so the color alone marks it)
    S.caret = n ? null : Poly([[gx - 7 * ui, gy + 9 * ui], [gx, gy], [gx + 7 * ui, gy + 9 * ui]], { space: 'hud', stroke: K.truth, width: 2 * ui, z: 30 });
    if (S.caret) S.sentence.push(S.caret);
    await ctx.play(AnimGroup([Write(mi, { runTime: 0.8 }), ...(S.caret ? [Create(S.caret, { runTime: 0.5 })] : [])]));
  });

  // ---- rows of definitions beside small triangles (drawn in screen pixels)
  const SIDE_DEFS = [
    { name: 'ABC', pts: Object.values(TRI.ABC), ticks: [], text: 'scalene iff no two of its sides are equal' },
    { name: 'DEF', pts: Object.values(TRI.DEF), ticks: [0, 1], text: 'isosceles iff at least two of its sides are equal' },
    { name: 'GHI', pts: Object.values(TRI.GHI), ticks: [0, 1, 2], text: 'equilateral iff all three of its sides are equal' },
  ];
  function defRows(ctx, defs, reserveBottom) {
    const ui = ctx.uiScale, n = ctx.narrow, i = ctx.insets;
    const top = i.top + 8 * ui, bottom = ctx.size.h - i.bottom - reserveBottom;
    // each small triangle carries its name under it (the feedback that follows names △DEF)
    const size = n ? 15 : 18, nameZ = n ? 14 : 15, nameH = (nameZ + 14) * ui;
    const rowH = Math.min((bottom - top) / defs.length, 92 * ui), triH = Math.min(rowH * 0.62, rowH - nameH - 6 * ui, 54 * ui);
    const triW = triH * 1.65, gap = 18 * ui;
    const textW = Math.min(stageW(ctx) - triW - gap - 10 * ui, 420 * ui);
    const widths = defs.map((d) => Math.min(textW, W.measure(d.text, { size: size * ui }).w + 4));
    const blockW = triW + gap + Math.max(...widths), x0 = centerX(ctx) - blockW / 2;
    const y0 = top + Math.max(0, (bottom - top - rowH * defs.length) / 2);
    return defs.map((d, k) => {
      const cy = y0 + (k + 0.5) * rowH;
      const ty = cy - nameH / 2;
      const t = FIG.hudTri(ctx, d.pts, x0 + triW / 2, ty, triH, { ticks: d.ticks, colorSides: d.ticks });
      const nm = M(`\\triangle ${d.name}`, [x0 + triW / 2, ty + triH / 2 + nameH / 2 + 5 * ui], { size: nameZ });
      const txt = T(d.text, [x0 + triW + gap, cy], { size, align: 'left', width: Math.max(...widths) });
      return { t, nm, txt, mobs: [...t.mobs, nm, txt] };
    });
  }
  const OPT_BAND = (ctx) => Math.round((ctx.narrow ? 120 : 70) * ctx.uiScale);

  beat('side-defs', {
    learn: 'The three names by sides. “Iff” is short for “if and only if”: a triangle with no equal sides is scalene, and a scalene one has none.',
    teach: 'Read the three definitions',
    ask: 'Say each definition both ways round.',
    answer: 'A triangle is scalene iff no two sides are equal; isosceles iff at least two sides are equal; equilateral iff all three sides are equal. Each works in both directions.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const rows = (S.defs = defRows(ctx, SIDE_DEFS, OPT_BAND(ctx)));
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([LaggedStart(r.t.mobs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }), Write(r.nm, { runTime: 0.6 }), Write(r.txt, { runTime: 1.2 })])), { lagRatio: 0.6 }));
  });

  beat('rev-guess', {
    learn: 'Turn it around: must an isosceles triangle be equilateral? Tap Yes or No below, then the › arrow.',
    teach: 'Always equilateral? Tap Yes or No',
    ask: 'Is every isosceles triangle equilateral?',
    answer: 'No: △DEF is isosceles, but its third side is shorter than the other two, so it is not equilateral.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    if (g === 'no') ctx.say('Right: △DEF is isosceles, but its third side is shorter, so it is not equilateral.', 'Isosceles need not be equilateral');
    else ctx.say('△DEF is isosceles with just two equal sides; its third side differs. So isosceles does not force equilateral.', 'Isosceles need not be equilateral');
    await ctx.play(w.reveal('no'));
    await ctx.play(Indicate(S.defs[1].t.mobs, { scale: 1.15 }));
  });

  // ================================================================== names by angles
  // the lesson's own angles at A: ∠A of △ABC (about 47°), and the right and the obtuse angle (about 100.5°) that dragging C
  // above A or past A makes in the explore
  const KINDS = [{ tri: TRI.ABC, name: 'acute' }, { tri: TRI.RIGHT, name: 'right' }, { tri: TRI.OBTUSE, name: 'obtuse' }]
    .map((k) => Object.assign(k, { deg: TRI.angles(k.tri).A }));
  beat('angle-kinds', {
    learn: 'Triangles also get names from their angles. Recall: an acute angle is less than 90°, a right angle is 90°, and an obtuse one is more.',
    teach: 'Recall the three kinds of angle',
    ask: 'What are acute, right and obtuse angles?',
    answer: 'Acute: less than 90°. Right: exactly 90°. Obtuse: more than 90° (and less than 180°).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, L = 2.6;
    const V = n ? [[-0.4, 4.6], [-0.4, 0.2], [0.8, -4.2]] : [[-7.6, 0], [-1.6, 0], [5.2, 0]];
    camNow(ctx, n ? { x0: -2.1, x1: 2.3, y0: -4.2, y1: 7.2, lp: 16, rp: 16, tp: 16, bp: 40 } : { x0: -7.6, x1: 7.8, y0: 0, y1: 2.6, lp: 16, rp: 16, tp: 16, bp: 44 });
    S.kinds = KINDS.map((k, i) => {
      const fan = AN.fan(ctx.scene, { at: V[i].slice(), len: L, rays: [
        { id: 'a', deg: 0, width: sw(ctx), dot: false, arrow: false }, { id: 'b', deg: k.deg, width: sw(ctx), dot: false, arrow: false }] });
      const arc = fan.arc('a', 'b', { color: K.text, label: (m) => `${Math.round(m)}^{\\circ}`, rpx: n ? 26 : 32, size: n ? 15 : 17, fill: 0.1, labelGap: 10 });
      const mid = [V[i][0] + (k.deg > 90 ? 0.4 : 1.2), V[i][1]];
      const name = FIG.tag(ctx, k.name, mid, 0, 24, { color: K.text });
      return { fan, arc, name, mobs: [...fan.mobs, arc, name] };
    });
    await ctx.play(LaggedStart(S.kinds.map((k) => Succession([AnimGroup([k.fan.show({ lag: 0.2 }), k.arc.show()]), Write(k.name, { runTime: 0.5 })])), { lagRatio: 0.5 }));
  });

  // ---- the explore: drag C to make an obtuse angle and a right angle
  const EX_FINAL = TRI.RIGHT.C;
  beat('explore-angles', {
    learn: 'Drag the white dot at C. Can you give the triangle an obtuse angle? A right angle? Watch all three measures as you go.',
    teach: 'Drag the white dot at C',
    ask: 'Make an obtuse angle in the triangle, then a right angle. What happens to the other angles?',
    answer: 'C can be dragged past A (or B), or inside the half circle on $\\overline{AB}$, for an obtuse angle, and straight above A or B, or onto that half circle, for a right angle. Moving one vertex changes all three angles.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const found = (S.found = new Set());
    // the three measures: inside the angles (wide); on a phone they would crowd the small triangle, so a fourth row reads them
    const angTex = (v3) => { const a = TRI.angles(v3); return ['A', 'B', 'C'].map((v) => `\\measuredangle ${v} = ${Math.round(a[v])}^\\circ`).join(',\\ \\ '); };
    const items = [{ text: 'Found 0 of 2:' }, { text: 'an obtuse angle', color: K.muted }, { text: 'a right angle', color: K.muted }];
    if (n) items.push({ tex: angTex(TRI.ABC) });
    const plan = rowsPlan(ctx, items, { size: n ? 15 : 18 });
    const rows = (S.exRows = rowsMake(ctx, plan, topY(ctx)));
    const readout = n ? rows[3] : null;
    const bounds = n ? TRI.DRAG.narrowBounds : TRI.DRAG.bounds;
    camNow(ctx, { x0: bounds[0], x1: bounds[2], y0: -1.5, y1: bounds[3], lp: n ? 16 : 40, rp: n ? 16 : 40, tp: 30, bp: 36, ins: topIns(ctx, plan) });
    const f = (S.ex = tri(ctx, TRI.ABC));
    const arcs = ['A', 'B', 'C'].map((v) => f.angle(v, arcOpts(ctx, { rpx: n ? 22 : 28 })));
    const meas = n ? [] : ['A', 'B', 'C'].map((v) => f.measure(v, { digits: 0, size: MS(ctx), gap: 50 }));
    const recolor = () => {
      const a = TRI.angles(f.verts()), big = Object.keys(a).reduce((p, q) => (a[q] > a[p] ? q : p));
      arcs.forEach((arc, i) => arc.set({ color: 'ABC'[i] === big ? K.teal : K.text }));
      if (readout) readout.setContent(angTex(f.verts()));
    };
    recolor();
    const tell = () => {
      rows[0].setContent(`Found ${found.size} of 2:`);
      rows[1].color = found.has('obtuse') ? K.text : K.muted;
      rows[2].color = found.has('right') ? K.text : K.muted;
      ctx.scene.requestRender();
    };
    await ctx.play(f.show());
    await ctx.play(AnimGroup([LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 }), ...(meas.length ? [LaggedStart(meas.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 })] : [])]));
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    const w = (S.drag = W.dragPoint(ctx.scene, f.p('C'), { bounds, label: 'Corner C: drag to move it',
      onRelease: () => {
        const kind = TRI.dragKind(f.p('C'));
        if (kind === 'acute' || found.has(kind) || found.size >= 2) return;
        found.add(kind);
        tell();
        try {
          if (found.size >= 2) ctx.say('Found both. Moving only C changed all three angles, and the kind of triangle changed with them.', 'Both found. Continue.');
          else if (kind === 'obtuse') ctx.say('That is an obtuse angle: more than 90°. Now drag C until one angle is exactly 90°, a right angle.', 'Now make a right angle');
          else ctx.say('That is a right angle, marked by the square. Now drag C until one angle is more than 90°, an obtuse angle.', 'Now make an obtuse angle');
        } catch (e) { /* the beat changed */ }
        ctx.poke();
      } }));
    w.on((v) => {
      if (!v) return;
      const s = TRI.dragC(v, TRI.ABC.A, TRI.ABC.B, bounds);
      f.setVerts({ C: s.p });
      for (const m of w.mobs) m.p = s.p.slice();
      recolor();
    });
    if (ctx.rebuilding) {
      found.add('obtuse'); found.add('right');
      f.setVerts({ C: EX_FINAL }); for (const m of w.mobs) m.p = EX_FINAL.slice();
      recolor(); tell();
      w.lock();
      return;
    }
    await ctx.explore({ done: () => found.size >= 2 });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ---- △FEB, a long, low triangle with no equal sides: the learner names it by its angles before the definitions come
  const FEB_SPEC = (ctx, ins) => ({ x0: -3.5, x1: 3.5, y0: -1, y1: 0.9, lp: 40, rp: 40, tp: 40, bp: 40, ins });
  const SAY_KIND = {
    obtuse: 'Yes: ∠B measures 115.7°, more than 90°. One obtuse angle is enough to make a triangle obtuse.',
    acute: 'Tempting: ∠F and ∠E are acute. But acute needs every angle acute, and ∠B measures 115.7°, so △FEB is obtuse.',
    right: 'No angle measures exactly 90°. ∠B measures 115.7°, more than 90°, and one obtuse angle makes △FEB obtuse.',
  };
  beat('kind-guess', {
    learn: 'Here is △FEB with its angle measures. Guess: which name would it get from its angles? Tap acute, right or obtuse below, then the › arrow.',
    teach: 'Tap acute, right or obtuse below, then ›',
    ask: 'Before the definitions: is △FEB acute, right or obtuse? Why?',
    answer: 'Obtuse: ∠B measures 115.7°, more than 90°. One obtuse angle is enough, even though its other two angles are acute.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'acute', text: 'acute' }, { id: 'right', text: 'right' }, { id: 'obtuse', text: 'obtuse' }]));
    // the three measures: inside the angles (wide); on a phone the triangle is too thin for that, so a row above it
    const DEG = { F: '43.5', E: '20.8', B: '115.7' };
    const plan = ctx.narrow ? rowsPlan(ctx, ['F', 'E', 'B'].map((v) => ({ tex: `\\measuredangle ${v} = ${DEG[v]}^\\circ` })), { size: 16, gap: 14 }) : null;
    camNow(ctx, FEB_SPEC(ctx, Object.assign({ bottom: w.inset().bottom }, plan ? topIns(ctx, plan) : {})));
    const f = (S.feb = tri(ctx, TRI.FEB));
    await ctx.play(f.show());
    const gaps = { F: 54, E: 92, B: 34 };
    S.febMeas = plan ? rowsMake(ctx, plan, topY(ctx)) : ['F', 'E', 'B'].map((v) => f.measure(v, { digits: 1, size: 16, gap: gaps[v] }));
    await ctx.play(LaggedStart(S.febMeas.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'obtuse' });
    ctx.say(SAY_KIND[g], '△FEB is obtuse: ∠B measures 115.7°');
    await ctx.play(w.reveal('obtuse'));
    await ctx.play(f.glow('B')); // the one obtuse angle
  });

  // ---- three small triangles with their names by angles
  const ANGLE_DEFS = [
    { verts: TRI.ABC, name: 'acute', cond: 'iff every angle is acute', focus: ['A', 'B', 'C'] },
    { verts: TRI.RIGHT, name: 'right', cond: 'iff one of its angles is right', right: 'A' },
    { verts: TRI.FEB, name: 'obtuse', cond: 'iff one of its angles is obtuse', focus: ['B'] }, // △FEB, shrunk
  ];
  const SMALL = 0.55;
  function smallTrio(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const k = n ? 0.5 : SMALL;
    let off, spec;
    if (n) {
      // a column: each triangle with its name and condition under it. Solve for the zoom that fits three blocks of
      // (triangle + text) into the stage height, so the text below each one never reaches the next.
      const i = ctx.insets, pad = 10, mp = 12 * ui, h = 2.05, textPx = 92 * ui, gapPx = 10 * ui;
      const bw = ctx.size.w - i.left - i.right - 2 * pad, bh = ctx.size.h - i.top - i.bottom - 2 * pad;
      const s = Math.max(4, Math.min((bw - 2 * mp) / 3.6, (bh - 2 * mp - textPx - 2 * (textPx + gapPx)) / (3 * h), 200 * ui));
      const step = h + (textPx + gapPx) / s;
      off = [[0, step], [0, 0], [0, -step]];
      spec = { x0: -1.8, x1: 1.8, y0: -step - 0.75, y1: step + 1.3, lp: 12, rp: 12, tp: 12, bp: textPx / ui };
    } else {
      off = [[-5.3, 0], [0, 0], [5.4, 0]];
      spec = { x0: -7.5, x1: 7.5, y0: -0.9, y1: 1.45, lp: 24, rp: 24, tp: 24, bp: 26, ins: { bottom: Math.round(74 * ui) } };
    }
    // every base on the same line (△FEB is lower than the others), so the names under them line up
    const pts = ANGLE_DEFS.map((d, i) => {
      const o = {}, dy = (-1.5 - Math.min(...Object.values(d.verts).map((p) => p[1]))) * k;
      for (const nm in d.verts) o[nm] = [d.verts[nm][0] * k + off[i][0], d.verts[nm][1] * k + off[i][1] + dy];
      return o;
    });
    return { pts, spec, k };
  }
  beat('angle-defs', {
    learn: 'A triangle is *acute* iff every angle is acute, *right* iff one of its angles is right, and *obtuse*, like △FEB, iff one of its angles is obtuse.',
    teach: 'Read the three names by angles',
    ask: 'Give the three names a triangle can get from its angles, with their definitions.',
    answer: 'Acute: every angle is acute. Right: one of its angles is right. Obtuse: one of its angles is obtuse.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const L = smallTrio(ctx);
    // only △FEB's three sides stay; it shrinks into the obtuse place as the camera widens, and two small triangles join it
    const feb = S.feb, keep = ['FE', 'EB', 'BF'].map((k) => feb.side(k));
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await fadeAway(ctx, ctx.scene.mobs.filter((m) => !keep.includes(m)), 0.6);
    await ctx.play(AnimGroup([cam(ctx, L.spec, { runTime: 1.4 }), feb.moveTo(L.pts[2], { runTime: 1.4 })]));
    S.small = [tri(ctx, L.pts[0], { labels: false }), tri(ctx, L.pts[1], { labels: false }), feb];
    const markAnims = ANGLE_DEFS.map((d, i) => {
      const f = S.small[i];
      if (d.right) return [f.mark(d.right, { kind: 'right', color: K.text, recolor: false })];
      return d.focus.map((v) => f.mark(v, { n: 1, kind: 'arc', color: K.teal }));
    });
    // the names and conditions, under each triangle
    const size = n ? 15 : 17;
    S.defTexts = ANGLE_DEFS.map((d, i) => {
      const P = Object.values(L.pts[i]).map((p) => toS(ctx, p));
      const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, y = Math.max(...ys) + 22 * ui;
      const width = n ? stageW(ctx) - 10 : Math.min(250 * ui, stageW(ctx) / 3 - 10);
      return [T(d.name, [cx, y], { size: size + 2 }), T(d.cond, [cx, y + 24 * ui], { size, width, valign: 'top' })];
    });
    // △FEB is already drawn: it gets only its arc and its words
    await ctx.play(LaggedStart(S.small.map((f, i) => Succession([...(i < 2 ? [f.show({ runTime: 0.8 })] : []), AnimGroup(markAnims[i]), LaggedStart(S.defTexts[i].map((t) => Write(t, { runTime: 0.8 })), { lagRatio: 0.4 })])), { lagRatio: 0.55 }));
  });

  beat('acute-all', {
    learn: 'Acute needs every angle acute; obtuse needs just one obtuse angle. △FEB has two acute angles, yet it isn\'t acute.',
    teach: 'Compare “every” with “one”',
    ask: 'Can an obtuse triangle have acute angles? How many?',
    answer: 'Yes: it has one obtuse angle, and its other two angles are acute. Having acute angles does not make a triangle acute; every angle must be.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([
      LG.highlight(S.defTexts[0][1], 'every', { color: K.text }),
      LG.highlight(S.defTexts[1][1], 'one', { color: K.text }),
      LG.highlight(S.defTexts[2][1], 'one', { color: K.text }),
    ], { lagRatio: 0.5 }));
    const f = S.small[2];
    const extra = ['F', 'E'].map((v) => f.mark(v, { n: 1, kind: 'arc', color: K.text })); // △FEB's acute angles white, ∠B stays teal
    await ctx.play(AnimGroup(extra));
    await ctx.play(AnimGroup([f.glow('F'), f.glow('E')]));
  });

  beat('two-words', {
    learn: 'Back to △FEB. Its three sides all differ, so by its sides it is scalene. With both names, it is a *scalene obtuse* triangle.',
    teach: 'Read both names of △FEB',
    ask: 'Give △FEB its two names.',
    answer: 'Scalene (its sides, about 2.8, 5.3 and 7, all differ) and obtuse (∠B is more than 90°): a scalene obtuse triangle.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, f = S.feb;
    const plan = rowsPlan(ctx, [{ tex: '\\text{scalene}\\ \\ \\text{obtuse}' }], { size: n ? 18 : 22 });
    // the two other small triangles and the words fade; △FEB grows back to full size, with its letters and its side lengths
    // (△FEB's white arcs at F and E have done their job; the teal arc at B, its obtuse angle, stays)
    await ctx.play(AnimGroup([FadeOut(live(S.small[0].mobs, S.small[1].mobs, S.defTexts), { runTime: 0.6 }), f.unmark('F'), f.unmark('E')]));
    await ctx.play(AnimGroup([cam(ctx, FEB_SPEC(ctx, topIns(ctx, plan)), { runTime: 1.4 }), f.moveTo(TRI.FEB, { runTime: 1.4 })]));
    await ctx.play(LaggedStart(['F', 'E', 'B'].map((v) => FadeIn(f.label(v), { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.febLens = ['BF', 'FE', 'EB'].map((k) => f.measure(k, { digits: 1, size: MS(ctx) }));
    await ctx.play(LaggedStart(S.febLens.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    S.twoNames = rowsMake(ctx, plan, topY(ctx));
    await ctx.play(Write(S.twoNames[0], { runTime: 1 }));
  });

  beat('equiangular', {
    learn: 'One more name: a triangle is *equiangular* iff its three angles are equal, like △GHI here. The word means “equal-angled”.',
    teach: 'Look at the three matching arcs',
    ask: 'What is an equiangular triangle? Give an example.',
    answer: 'A triangle whose three angles are all equal, like △GHI, whose angles are each 60°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const top = topText(ctx, 'equiangular iff its three angles are equal', n ? 16 : 19);
    const rows = (S.eqRows = [top.mob]);
    // the measures: inside the angles (wide); on a phone the three would meet in the middle, so one row under the definition
    const plan = n ? rowsPlan(ctx, [{ tex: '\\measuredangle G = \\measuredangle H = \\measuredangle I = 60^\\circ', color: K.teal }], { size: 16 }) : null;
    const eqY = topY(ctx) + top.h + Math.round(4 * ui);
    camNow(ctx, GHI_SPEC(ctx, [0, 0], { top: Math.ceil(top.h + (plan ? plan.height + 4 * ui : 0) + 12 * ui) }));
    const f = (S.ghi = tri(ctx, TRI.GHI));
    await ctx.play(f.show());
    await ctx.play(LaggedStart(['G', 'H', 'I'].map((v) => f.mark(v, { n: 1, kind: 'arc', color: K.teal })), { lagRatio: 0.4 }));
    S.eqMeas = plan ? rowsMake(ctx, plan, eqY) : ['G', 'H', 'I'].map((v) => f.measure(v, { digits: 0, size: MS(ctx), color: K.teal }));
    await ctx.play(AnimGroup([LaggedStart(S.eqMeas.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }), Write(rows[0], { runTime: 1.2 })]));
  });

  // ================================================================== legs and hypotenuse
  const DEF_SPEC = (ctx, ins) => ({ x0: -2, x1: 2, y0: -1.5, y1: 2.5, lp: ctx.narrow ? 56 : 70, rp: ctx.narrow ? 56 : 70, tp: 36, bp: 34, ins });
  beat('legs', {
    learn: 'When exactly two sides of an isosceles triangle are equal, those two are its *legs*: here $\\overline{DE}$ and $\\overline{EF}$. With three equal, no pair stands out.',
    teach: 'Look at the two legs of △DEF',
    ask: 'What are the legs of an isosceles triangle?',
    answer: 'When exactly two sides are equal, those two equal sides are the legs ($\\overline{DE}$ and $\\overline{EF}$ in △DEF).',
  }, async (ctx) => {
    ctx.tint([sideT('DE', K.gold), sideT('EF', K.gold)]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, DEF_SPEC(ctx));
    const f = (S.def = tri(ctx, TRI.DEF));
    await ctx.play(f.show());
    await ctx.play(AnimGroup([f.mark('DE', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold })]));
    S.legTags = ['DE', 'EF'].map((k) => besideSide(ctx, f, k, '\\text{leg}', { color: K.gold, px: 30 }));
    await ctx.play(LaggedStart(S.legTags.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  const MAY_SPEC = (ctx, ins) => ({ x0: -2, x1: 3, y0: -1.5, y1: 2.5, lp: 70, rp: 70, tp: 36, bp: 40, ins });
  beat('right-parts', {
    learn: 'In right △MAY, the sides that include ∠Y, $\\overline{MY}$ and $\\overline{YA}$, are also called *legs*, though not equal; $\\overline{MA}$, opposite ∠Y, is the *hypotenuse*.',
    teach: 'Find the legs and the hypotenuse',
    ask: 'In △MAY, with its right angle at Y, which sides are the legs and which is the hypotenuse? Why?',
    answer: 'The legs $\\overline{MY}$ and $\\overline{YA}$ form (include) the right angle at Y; the hypotenuse $\\overline{MA}$ is the side opposite it.',
  }, async (ctx) => {
    ctx.tint([sideT('DE', null), sideT('EF', null), sideT('MY', K.violet), sideT('YA', K.violet), sideT('MA', K.pink)]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, MAY_SPEC(ctx));
    const f = (S.may = tri(ctx, TRI.MAY));
    await ctx.play(f.show());
    await ctx.play(f.mark('Y', { kind: 'right', color: K.text, recolor: false }));
    await ctx.play(AnimGroup([f.color('MY', K.violet), f.color('YA', K.violet)]));
    S.rtTags = [besideSide(ctx, f, 'MY', '\\text{leg}', { color: K.violet, px: 30 }), besideSide(ctx, f, 'YA', '\\text{leg}', { color: K.violet, px: 30 })];
    await ctx.play(LaggedStart(S.rtTags.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const hyp = besideSide(ctx, f, 'MA', '\\text{hypotenuse}', { color: K.pink, px: 34 });
    S.rtTags.push(hyp);
    await ctx.play(AnimGroup([f.color('MA', K.pink), Write(hyp, { runTime: 0.8 })]));
  });

  // ================================================================== the three recipes
  const RECIPES = [
    { id: 'OCT', title: '\\triangle OCT', parts: `\\measuredangle O=${teal('60^{\\circ}')},\\ OT=${gold('3\\text{ cm}')},\\ \\measuredangle T=${lav('95^{\\circ}')}` },
    { id: 'NOV', title: '\\triangle NOV', parts: `NV=${gold('3\\text{ cm}')},\\ \\measuredangle V=${teal('60^{\\circ}')},\\ VO=${gold('3\\text{ cm}')}` },
    { id: 'DEC', title: '\\triangle DEC', parts: `\\measuredangle D=${lav('95^{\\circ}')},\\ DC=${gold('3\\text{ cm}')},\\ \\measuredangle C=${teal('60^{\\circ}')}` },
  ];
  // the recipes' figures sit 6.3 apart on a wide stage and 4.4 apart on a phone, so neighbors' letters (T and N, V and D) stay apart
  const GAP = (ctx) => (ctx.narrow ? 4.4 : 6.3);
  const REC = (ctx) => TRI.recipes(GAP(ctx));
  // the cards: above each figure (wide) or stacked at the top (narrow); returns the mobs and the band they take
  function recipeCards(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, top = topY(ctx);
    if (n) {
      // a column of cards: each recipe's name, then its parts on a line of their own, as large as the stage allows
      const size = Math.min(...RECIPES.map((r) => fitSize(ctx, r.parts, 16, stageW(ctx), true)));
      const lh = Math.round((size + 7) * ui), gap = Math.round(5 * ui), cx = centerX(ctx);
      const cards = RECIPES.map((r, i) => {
        const y = top + i * (2 * lh + gap);
        return { title: M(r.title, [cx, y + lh / 2], { size }), parts: M(r.parts, [cx, y + lh * 1.5], { size }) };
      });
      return { cards, band: Math.ceil(3 * (2 * lh + gap) + 6 * ui), n, size };
    }
    // a title and a line of parts above each figure; the figures are about a third of the stage apart
    const size = Math.min(...RECIPES.map((r) => fitSize(ctx, r.parts, 17, stageW(ctx) / 3 - 24 * ui, true)));
    const lh = Math.round((size + 9) * ui);
    const cards = RECIPES.map((r) => ({ title: M(r.title, [0, top + lh / 2], { size: size + 1 }), parts: M(r.parts, [0, top + lh * 1.5], { size }) }));
    return { cards, band: Math.ceil(lh * 2 + 14 * ui), n, size };
  }
  // place the wide cards over the figures (after the camera is set)
  const placeCards = (ctx, C) => {
    if (C.n) return;
    const xs = [-GAP(ctx), 0, GAP(ctx)].map((x) => toS(ctx, [x, 0])[0]);
    // over its figure, but never out past the stage's sides (under the Back and Continue zones)
    const lo = ctx.insets.left + 8, hi = ctx.size.w - ctx.insets.right - 8;
    C.cards.forEach((c, i) => {
      const hw = W.measure(RECIPES[i].parts, { tex: true, size: C.size * ctx.uiScale }).w / 2;
      const x = Math.max(lo + hw, Math.min(hi - hw, xs[i]));
      c.title.at = [x, c.title.at[1]]; c.parts.at = [x, c.parts.at[1]];
    });
  };
  const recSpec = (ctx, ins) => ({ x0: -GAP(ctx) - 0.9, x1: GAP(ctx) + 0.9, y0: -2, y1: 1.68, lp: 20, rp: 20, tp: 28, bp: 28, ins });
  // on a phone, while △NOV is laid on △OCT: only △OCT and △NOV, about twice as large
  const whySpec = (ctx, ins) => ({ x0: -GAP(ctx) - 0.9, x1: 0.9, y0: -2, y1: 1.68, lp: 20, rp: 24, tp: 28, bp: 28, ins });
  const cardMobs = (C) => C.cards.flatMap((c) => [c.title, c.parts]).filter(Boolean);

  beat('recipes', {
    learn: 'Three recipes. Each gives just three parts of a triangle, enough to draw it with a ruler and a protractor.',
    teach: 'Read the three recipes',
    ask: 'What does each recipe tell you about its triangle?',
    answer: 'Three of its six parts: △OCT and △DEC give two angles and a side; △NOV gives two sides and an angle.',
  }, async (ctx) => {
    // the recipes' quantities keep their card colors in the words: 60° teal, 3 cm gold, 95° lavender
    ctx.tint([sideT('MY', null), sideT('YA', null), sideT('MA', null), ['60°', K.teal, 'text'], ['3 cm', K.gold, 'text'], ['95°', K.lav, 'text']]);
    await wipe(ctx);
    ctx.say();
    const C = (S.cards = recipeCards(ctx));
    camNow(ctx, recSpec(ctx, { top: C.band }));
    placeCards(ctx, C);
    await ctx.play(LaggedStart(C.cards.map((c) => AnimGroup([c.title ? Write(c.title, { runTime: 0.6 }) : null, Write(c.parts, { runTime: 1.2 })].filter(Boolean))), { lagRatio: 0.6 }));
  });

  // draw one recipe: its 3 cm side first, then the two other sides growing out of its ends until they meet
  function recipeFig(ctx, id) {
    const n = ctx.narrow;
    const f = tri(ctx, REC(ctx)[id], { labelSize: n ? 13 / ctx.uiScale : 16, labelGap: n ? 8 / ctx.uiScale : 12 }); // on a phone, the same px in both modes
    const parts = TRI.RECIPE_PARTS[id];
    const cols = { 60: K.teal, 95: K.lav };
    const arcs = parts.filter((p) => p[0] === 'angle').map((p) => f.angle(p[1], arcOpts(ctx, { color: cols[p[2]], rpx: n ? 12 : 18, width: 2 })));
    const sides = parts.filter((p) => p[0] === 'side').map((p) => p[1]);
    for (const k of sides) f.side(k).set({ stroke: K.gold }); // the recipe's 3 cm sides gold, as on its card
    return { f, arcs, sides };
  }
  function drawRecipe(ctx, R) {
    const f = R.f, nm = f.names();          // drawing order: the base is from nm[2] to nm[0] (e.g. T to O), or nm[0] to nm[2]
    const base = f.side(nm[2] + nm[0]);     // OT, NV, DC: the third side in drawing order closes back to the first vertex
    const up1 = f.side(nm[0] + nm[1]);      // grows from nm[0] toward nm[1]
    const up2 = f.side(nm[1] + nm[2]);      // grows from nm[2] back toward nm[1]
    const anims = [
      Create(base, { runTime: 0.6 }),
      AnimGroup(R.arcs.map((a) => a.show({ runTime: 0.4 }))),
      AnimGroup([Create(up1, { runTime: 0.9 }), drawBack(up2, 0.9)]),
      LaggedStart(nm.map((v) => Write(f.label(v), { runTime: 0.4 })), { lagRatio: 0.3 }),
    ];
    return Succession(anims);
  }

  const YT_SAY = {
    'oct-dec': 'Yes. Each has a 3 cm side with a 60° angle at one end and a 95° angle at the other. Different letters, same triangle.',
    'oct-nov': 'Close: they share a 60° angle and a 3 cm side. But watch the third part; soon we lay one on the other.',
    'nov-dec': '△NOV has no 95° angle, so it can\'t match △DEC. △DEC, like △OCT, has its 3 cm side between 60° and 95°.',
    none: 'The letters and the order differ, but △DEC\'s 3 cm side lies between 60° and 95°, just like △OCT\'s. Those two match.',
  };
  beat('your-turn', {
    learn: 'Your turn: do two of these recipes make the same triangle, same size and shape? Tap a pair or “No two match” below, then the › arrow.',
    teach: 'Tap a pair or “No two match”, then ›',
    ask: 'Which two recipes give the same triangle? Why not △OCT and △NOV?',
    answer: '△OCT and △DEC: in both, a 3 cm side lies between a 60° angle and a 95° angle. △OCT and △NOV share a 60° angle and a 3 cm side, but their third parts differ.',
  }, async (ctx) => {
    ctx.say();
    const C = S.cards;
    const w = (S.opts = options(ctx, [
      { id: 'oct-nov', text: '△OCT and △NOV' }, { id: 'oct-dec', text: '△OCT and △DEC' },
      { id: 'nov-dec', text: '△NOV and △DEC' }, { id: 'none', text: 'No two match' }], { markWrong: true }));
    await ctx.play(cam(ctx, recSpec(ctx, { top: C.band, bottom: w.inset().bottom }), { runTime: 0.6 }));
    placeCards(ctx, C);
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'oct-dec' }));
    ctx.say(YT_SAY[g], 'Same triangle: △OCT and △DEC');
    await ctx.play(w.reveal('oct-dec'));
    S.rec = {};
    for (const id of ['OCT', 'NOV', 'DEC']) { S.rec[id] = recipeFig(ctx, id); await ctx.play(drawRecipe(ctx, S.rec[id])); }
  });

  // ================================================================== how to check a match: the question first, then the tracing
  beat('how-check', {
    learn: '△DEC faces the other way. How could we check that it matches △OCT exactly, without measuring all six of its parts?',
    teach: 'Ask how to check △DEC fits △OCT',
    ask: 'How could you check that △DEC and △OCT are the same size and shape, without measuring every part?',
    answer: 'Trace one of them on thin paper and lay the tracing on the other, turning it over if needed. If every corner lands on a corner, they match.',
  }, async (ctx) => {
    ctx.say();
    const R = S.rec;
    // the boxes have done their job (the figures stay where they are, under their cards)
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    if (ctx.narrow) {
      // on a phone the row of figures is too small to watch the tracing land: △NOV steps aside, △DEC slides into the middle
      // place, and the camera closes in on △OCT and △DEC; your-turn-why swaps △NOV back in, three-parts restores the row
      const dec = REC(ctx).DEC, mid = {};
      for (const k in dec) mid[k] = [dec[k][0] - GAP(ctx), dec[k][1]];
      S.novAway = live(R.NOV.f.mobs);
      await ctx.play(FadeOut(S.novAway, { runTime: 0.5 }));
      await ctx.play(AnimGroup([R.DEC.f.moveTo(mid, { runTime: 1.2 }), cam(ctx, whySpec(ctx, { top: S.cards.band, bottom: Math.round(10 * ctx.uiScale) }), { runTime: 1.2 })]));
    }
    await ctx.play(Indicate(R.OCT.f.mobs, { scale: 1.08 }));
    await ctx.play(Indicate(R.DEC.f.mobs, { scale: 1.08 }));
  });

  beat('trace', {
    learn: 'One way: trace △DEC on thin paper, slide the tracing over and turn it over. It lands on △OCT, corner on corner: same size and shape.',
    teach: 'Watch the tracing land on △OCT',
    ask: 'What does it show when the tracing of △DEC lands exactly on △OCT?',
    answer: 'Every side and every angle of △DEC fits one of △OCT, so the two are the same size and shape, even though △DEC was drawn facing the other way.',
  }, async (ctx) => {
    ctx.say();
    // a tracing of △DEC slides over, turns over, and lands exactly on △OCT
    const tr = (S.decCopy = S.rec.DEC.f.copy());
    await ctx.play(tr.show({ runTime: 0.6 }));
    await ctx.play(tr.moveOnto(S.rec.OCT.f, 'CED', { runTime: 2.2 }));
    await ctx.play(LaggedStart(['O', 'C', 'T'].map((v) => Indicate(S.rec.OCT.f.label(v), { scale: 1.3 })), { lagRatio: 0.4 }));
  });

  beat('your-turn-why', {
    learn: 'Watch △NOV on △OCT: the 60° corner and 3 cm side fit, but its third corner stops short of C. △DEC\'s copy fits exactly.',
    teach: 'Watch △NOV laid on △OCT',
    ask: 'Why does △NOV not match △OCT, though they share a 60° angle and a 3 cm side?',
    answer: 'Their third parts differ: △OCT has a 95° angle at the other end of its 3 cm side, △NOV a second 3 cm side. Laid on △OCT, △NOV\'s third corner stops short of C.',
  }, async (ctx) => {
    if (S.ytPick === 'oct-nov') ctx.say('They share a 60° angle and a 3 cm side, but △OCT\'s third part is a 95° angle; △NOV\'s is another 3 cm side.', 'Watch △NOV laid on △OCT');
    else ctx.say();
    const R = S.rec, oct = R.OCT.f;
    await ctx.play(FadeOut(live(S.decCopy.mobs), { runTime: 0.5 }));
    if (ctx.narrow) {
      // on a phone the camera is still close in on the middle place: △DEC's figure steps aside (back to its own place, unseen,
      // for three-parts; its copy comes back on △OCT below) and △NOV returns to the middle
      S.decAway = live(R.DEC.f.mobs);
      await ctx.play(FadeOut(S.decAway, { runTime: 0.5 }));
      R.DEC.f.setVerts(REC(ctx).DEC);
      if (S.novAway) { await ctx.play(FadeIn(S.novAway, { runTime: 0.6 })); S.novAway = null; }
    }
    const cp = (S.novCopy = R.NOV.f.copy());
    await ctx.play(cp.show({ runTime: 0.5 }));
    const rec = REC(ctx), land = TRI.novOnOct(rec);
    // one slide: △NOV is equilateral, so with N on O and V on T its outline is already where V-on-O would put it
    await ctx.play(cp.moveTo({ N: rec.OCT.O, V: rec.OCT.T, O: land.O }, { runTime: 1.4 }));
    await ctx.play(AnimGroup([oct.glow('OC'), Indicate(cp.side('VO'), { scale: 1.15 })]));
    await ctx.wait(0.4);
    await ctx.play(FadeOut(live(cp.mobs), { runTime: 0.6 }));
    await ctx.play(FadeIn(S.decCopy.mobs, { runTime: 0.6 }));
    await ctx.play(Indicate(S.decCopy.mobs, { scale: 1.06 }));
  });

  beat('three-parts', {
    learn: 'Each recipe gave only three of the six parts, yet they drew the whole triangle. Which three are always enough? Later lessons tell.',
    teach: 'Count the parts in each recipe',
    ask: 'How many parts did each recipe give? What does that suggest?',
    answer: 'Three of the six. Three well-chosen parts are enough to draw a whole triangle; later lessons find which three are always enough.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow, C = S.cards;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const back = [...(S.decAway || []), ...(S.novAway || [])];
    S.decAway = null; S.novAway = null;
    await ctx.play(AnimGroup([cam(ctx, recSpec(ctx, { top: C.band + Math.round((n ? 0 : 26) * ui), bottom: Math.round((n ? 70 : 10) * ui) }), { runTime: 0.8 }), ...(back.length ? [FadeIn(back, { runTime: 0.8 })] : [])]));
    placeCards(ctx, C);
    S.counts = [];
    const pulse = (id) => AnimGroup(S.rec[id].f.names().map((v) => Indicate(S.rec[id].f.label(v), { scale: 1.2 })));
    if (n) {
      // on a phone the figures sit too close for three tags: one line under them
      const b = toS(ctx, [0, -2]);
      const t = T('each recipe: 3 of the 6 parts', [centerX(ctx), b[1] + 40 * ui], { size: 15 });
      S.counts.push(t);
      await ctx.play(Write(t, { runTime: 0.8 }));
      for (const id of ['OCT', 'NOV', 'DEC']) await ctx.play(pulse(id));
    } else {
      for (const [i, id] of ['OCT', 'NOV', 'DEC'].entries()) {
        const at = [C.cards[i].parts.at[0], C.cards[i].parts.at[1] + 26 * ui];
        const t = T('3 of 6 parts', at, { size: 16 });
        S.counts.push(t);
        await ctx.play(AnimGroup([Write(t, { runTime: 0.6 }), pulse(id)]));
      }
    }
  });

  // ================================================================== resolve, takeaway, teaser
  beat('resolve', {
    learn: 'Back to the star. Now we can say how its triangles differ: one is scalene, one isosceles, one equilateral, each named by its sides.',
    teach: 'Read the names under the triangles',
    ask: 'Describe the three triangle shapes from the star with the new words.',
    answer: 'One is scalene (no equal sides), one isosceles (two equal sides) and one equilateral (all three equal); by angles they are acute, acute and equiangular.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const L = (S.hook = hookLayout(ctx)), n = ctx.narrow, ui = ctx.uiScale;
    camNow(ctx, Object.assign({}, L.spec, { bp: n ? 62 : 70 }));
    const st = (S.star = FIG.star(ctx, L.star.c, L.star.r));
    S.pieces = L.pieces.map((ps) => tri(ctx, ps, { labels: false }));
    await ctx.play(AnimGroup([st.show(1.6), LaggedStart(S.pieces.map((p) => p.show({ runTime: 0.8 })), { lagRatio: 0.4 })]));
    st.spin();
    S.pieceNames = PIECE_NAMES.map((s, i) => {
      const P = L.pieces[i].map((p) => toS(ctx, p)), cx = (Math.min(...P.map((p) => p[0])) + Math.max(...P.map((p) => p[0]))) / 2, y = Math.max(...P.map((p) => p[1])) + 14 * ui;
      const [a, b] = s.split(', ');
      const z = n ? 13 / ui : 16; // on a phone the same pixel size in both modes, so neighbors never touch
      return [T(a + ',', [cx, y + 8 * ui], { size: z }), T(b, [cx, y + (n ? 22 : 30) * ui], { size: z, color: K.muted })];
    });
    await ctx.play(LaggedStart(S.pieceNames.map((p) => LaggedStart(p.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 })), { lagRatio: 0.5 }));
  });

  const KEEP = [
    'A triangle has six parts: three sides and three angles.',
    'A side is included between the two angles at its ends and is opposite the third angle.',
    'By its sides a triangle is scalene (no equal sides), isosceles (at least two) or equilateral (all three).',
    'By its angles it is acute (every angle acute), right (one right angle) or obtuse (one obtuse angle).',
  ];
  beat('takeaway', {
    learn: 'What to keep: a triangle has six parts. Its sides make it scalene, isosceles or equilateral; its angles make it acute, right or obtuse.',
    teach: 'What to keep from this lesson',
    ask: 'State the six parts of a triangle and the names it gets from its sides and from its angles.',
    answer: 'Three sides and three angles. By sides: scalene, isosceles (at least two equal sides), equilateral. By angles: acute (every angle acute), right, obtuse.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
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

  beat('teaser', {
    learn: 'Next: identical lizards fill a plane in an M. C. Escher print (ours are stand-ins). Exact copies and their matching parts get names.',
    teach: 'Next: Congruent Polygons',
    ask: 'What might we call two shapes that are exact copies, and the parts that match up?',
    answer: 'The next lesson names them: exact copies are congruent, and the parts that land on each other are corresponding parts.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    // rows of lizards, alternately facing right and left (two rows of six wide, four rows of two on a phone)
    const cols = n ? 2 : 6, R = n ? 4 : 2, dx = 2.7, dy = 1.5;
    const rowsY = Array.from({ length: R }, (_, r) => ((R - 1) / 2 - r) * dy);
    const half = dx * cols / 2 - dx / 4 + 1.4; // the outermost tails reach 1.3 past their lizards' centers
    const hy = rowsY[0] + 0.55;
    camNow(ctx, { x0: -half, x1: half, y0: -hy, y1: hy, lp: 10, rp: 10, tp: 10, bp: 10 });
    const lz = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < cols; c++) {
      const odd = r % 2 === 1;
      const x = -dx * cols / 2 + dx * (c + 0.5) + (odd ? dx / 4 : -dx / 4);
      lz.push(FIG.lizard(ctx, [x, rowsY[r]], odd ? -1 : 1));
    }
    S.lizards = lz;
    await ctx.play(LaggedStart(lz.map((l) => FadeIn(l.mobs, { runTime: 0.8, shift: [60 * ui, 0] })), { lagRatio: 0.15 }));
  });

  root.LESSON = { title: 'Triangles', beats, tint: [] }; // caption colors are set beat by beat (ctx.tint)
})(window);
