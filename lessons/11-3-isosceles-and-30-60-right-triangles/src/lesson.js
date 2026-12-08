// "Isosceles and 30-60 Right Triangles": the opening quote, then the beats, written for someone meeting the two special
// right triangles for the first time: every triangle, side and angle is on screen before it is named or asked about, one
// idea per beat, and a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (clay) resets it, so replaying
// the beats up to any step rebuilds the same picture.
// Colors (one per length, for the whole lesson): a leg a gold (both legs of the isosceles right triangle, the tablet's
// side 30, the shorter leg of the 30°-60° triangle and its copy CD, the your turn's 4), the longer leg b lavender, the
// hypotenuse c periwinkle ("violet"; the square's diagonal, AD in the flip); the 45° and 30° angles teal, the 60° angles
// pink; corner letters, right-angle marks and tick marks white; the rivers, the tablet, its wedges, the trains and notes
// gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong. Captions take the
// colors of the lengths and angles they name (tint), never more than three in one caption.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH5 = root.CH5, CH6 = root.CH6, CH11 = root.CH11;
  const TAB = FIG.TAB, ISO = FIG.ISO, T3 = FIG.T3, YT = FIG.YT, TRAIN = FIG.TRAIN;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const onStage = (m) => m && m.scene;
  const flat = (ms) => [...new Set([ms].flat(Infinity).filter(onStage))];
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  // insets from several HUD pieces: the larger of each side wins
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 1) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const La = col(K.gold, 'a'), Lb = col(K.lav, 'b'), Lc = col(K.peri, 'c');
  // the your turn's three sides and the tablet's side as numbers, colored like the figure (no tint matches a bare number)
  const G4 = col(K.gold, '4'), P8 = col(K.peri, '8'), L43 = col(K.lav, '4\\sqrt{3}'), G30 = col(K.gold, '30');
  const D30 = col(K.teal, '30^\\circ'), D60 = col(K.pink, '60^\\circ'), D45 = col(K.teal, '45^\\circ');
  // an instant step inside a Succession: fn runs when the Succession reaches it (and on an instant replay, in order)
  const step = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  // a corner's name, px screen pixels out from corner V along the outer bisector (away from corners P and Q)
  function vname(ctx, s, V, P, Q, px = 14) {
    const lab = tex(`\\mathrm{${s}}`, () => pt(V), { size: ctx.narrow ? 17 : 19, z: 16 });
    lab.addUpdater((m, sc) => {
      const v = pt(V), a = pt(P), b = pt(Q);
      const ua = unit(FIG.sub(a, v)), ub = unit(FIG.sub(b, v));
      let d = [-(ua[0] + ub[0]), -(ua[1] + ub[1])];
      const L = Math.hypot(d[0], d[1]);
      d = L < 1e-6 ? [-ua[1], ua[0]] : [d[0] / L, d[1] / L];
      const k = px * (sc.uiScale || 1);
      m.dx = d[0] * k; m.dy = -d[1] * k;
    });
    return lab;
  }
  const eqsOf = (ctx, o = {}) => CH11.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 330 }, o));
  const card = (ctx, spec) => CH6.card(ctx, spec, { place: 'bottom' });
  // a gray counter for an explore, just above the subtitle band
  const counterAt = (ctx) => [midX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // recolor a side (a CH5.seg), keeping its label
  function recolor(segm, color, runTime = 0.5) {
    return Succession([E.Transform(segm.line, { stroke: color }, { runTime }), step(() => segm.set({ color }))]);
  }
  // write a label onto a side, fading the old one first. The old text fades by opacity only: a FadeOut would take the
  // label off the stage when the whole Succession finishes, after Write has put the same label back.
  function relabel(segm, label, color) {
    const lab = segm.label;
    let swapped = false;
    const old = lab && lab.scene
      ? new E.Anim({ runTime: 0.3 }, { update: (a) => { if (!swapped) lab.style.opacity = 1 - a; } })
      : Wait(0.01);
    const swap = step(() => { swapped = true; segm.set({ label, labelColor: color }); if (segm.label) segm.label.style.opacity = 1; });
    return Succession([old, swap, Write(segm.label, { runTime: 0.5 })]);
  }
  // measure the figure as it will stand once a tween has run: st holds the target values of S
  const at = (st, fn) => { const o = {}; for (const k of Object.keys(st)) o[k] = S[k]; Object.assign(S, st); try { return fn(); } finally { Object.assign(S, o); } };
  const wedgeMobs = (w) => [new PathMob(w.stem, { stroke: K.muted, width: 1.5, z: 3 }),
    new PathMob(w.head, { closed: true, stroke: K.muted, width: 1, z: 3, style: { fill: K.muted, fillOpacity: 1 } })];
  // the clay tablet: a gray round outline, the white square and its diagonals, gray wedges, our "30" and "?" labels
  function tabletMobs(ctx) {
    const w = { stroke: K.white, width: 2, z: 4 };
    S.rise = S.rise ?? 1;
    const outline = new PathMob(TAB.outline, { closed: true, stroke: K.muted, width: 2.5, z: 2, style: { fill: K.muted, fillOpacity: 0.12 } });
    outline.addUpdater((m) => { const d = FIG.CLAY.rise * (1 - S.rise); m.pts = TAB.outline.map((p) => [p[0], p[1] - d]); });
    const sz = ctx.narrow ? 19 : 22;
    return {
      outline,
      square: new PathMob(TAB.square, Object.assign({ closed: true }, w)),
      rising: new PathMob(TAB.rising, w),
      falling: new PathMob(TAB.falling, w),
      side: TAB.sideWedges.flatMap(wedgeMobs),
      row: TAB.rowWedges.flatMap(wedgeMobs),
      low: TAB.lowWedges.flatMap(wedgeMobs),
      lab30: tex('30', TAB.lab30, { color: K.gold, size: sz, dy: 16 * ctx.uiScale }),
      labQ: tex('?', TAB.labQ, { color: K.peri, size: sz + 4 }),
    };
  }
  const tabletList = (t) => [t.outline, t.square, t.rising, t.falling, t.side, t.row, t.low, t.lab30, t.labQ];

  // ================================================================== the hook: the clay tablet
  beat('clay', {
    learn: 'In the late 1800s, digs near the Tigris and Euphrates rivers turned up thousands of clay tablets, some made around 1700 B.C.',
    teach: 'Watch the clay tablet rise.',
    ask: 'What did the digs near the Tigris and Euphrates rivers turn up?',
    answer: 'Thousands of clay tablets covered in writing; some go back to about 1700 B.C.',
  }, async (ctx) => {
    reset();
    S.narrow = ctx.narrow;
    ctx.say();
    frameNow(ctx, ctx.narrow ? FIG.CLAY.narrowBox : FIG.CLAY.box);
    S.rivers = [-1, 1].map((sd) => new PathMob(FIG.river(sd, ctx.narrow), { stroke: K.muted, width: 3, z: 1 }));
    const nameAt = (sd) => { const r = FIG.river(sd, ctx.narrow); return r[r.length - 1]; };
    const ns = ctx.narrow ? 13 : 16;
    S.riverNames = [
      Text('Euphrates', { at: nameAt(-1), size: ns, color: K.muted, z: 2, dy: -14 * ctx.uiScale, align: 'left', dx: 22 * ctx.uiScale }),
      Text('Tigris', { at: nameAt(1), size: ns, color: K.muted, z: 2, dy: -14 * ctx.uiScale, align: 'right', dx: -22 * ctx.uiScale }),
    ];
    S.rise = 0;
    S.tab = tabletMobs(ctx);
    await ctx.play(LaggedStart(S.rivers.map((m) => Create(m, { runTime: 1.2 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.riverNames.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(S.tab.outline, { runTime: 1.2 }), E.tween(S, { rise: 1 }, { runTime: 1.6 })]));
  });

  beat('tablet', {
    learn: 'One tablet shows a square and its diagonals. Wedge-shaped marks say each side is 30 units long; other marks give the diagonal.',
    teach: 'Watch the square and its marks.',
    ask: 'What does the tablet show?',
    answer: 'A square with both diagonals; wedge marks give its side, 30 units, and more marks along and under a diagonal give the diagonal’s length.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tab;
    await ctx.play(AnimGroup([fadeAll([S.rivers, S.riverNames], 0.6), frame(ctx, TAB.box, {}, 1.2)]));
    S.rivers = S.riverNames = null;
    await ctx.play(Create(t.square, { runTime: 1 }));
    await ctx.play(LaggedStart([Create(t.rising, { runTime: 0.6 }), Create(t.falling, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(t.side.map((m) => FadeIn(m, { runTime: 0.25 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([Write(t.lab30, { runTime: 0.5 }), flashSeg(TAB.square[0], TAB.square[1], K.gold)]));
    await ctx.play(LaggedStart([...t.row, ...t.low].map((m) => FadeIn(m, { runTime: 0.2 })), { lagRatio: 0.1 }));
    await ctx.play(AnimGroup([Write(t.labQ, { runTime: 0.5 }), flashSeg(TAB.rising[0], TAB.rising[1], K.peri)]));
  });

  const DIAG_OPTS = [{ id: 'd30', text: '30' }, { id: 'd42', text: 'about 42.4' }, { id: 'd60', text: '60' }];
  beat('diagonal-guess', {
    learn: 'How long is the square’s diagonal? Guess now; we’ll check at the end.',
    teach: 'Tap 30, about 42.4 or 60 below.',
    ask: 'A square’s side is 30 units. How long is its diagonal?',
    answer: 'Held until the end: about 42.4 (30√2). The lesson builds the reason.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, DIAG_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, TAB.box, i, 0.6), w.show()]));
    S.diagGuess = await ctx.ask(w, { default: 'd42' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== the isosceles right triangle
  // While S.lift < 1 the triangle is the tablet square's lower right half lifting out; then its legs are S.a long.
  const isoNow = () => FIG.iso(S.lift, S.a);
  const iA = () => isoNow().A, iB = () => isoNow().B, iC = () => isoNow().C;
  const isoRegion = (ctx, i, st = {}) => at(Object.assign({ lift: 1 }, st), () => FIG.union(st.a === 1 ? ISO.one : ISO.box, S.T.region(st.a === 1 ? 0.2 : 0.5, { insets: i })));

  beat('two-triangles', {
    learn: 'The diagonal cuts the square into two triangles. Each has a right angle and two equal legs, the square’s sides: an *isosceles right triangle*.',
    teach: 'Watch one triangle lift out of the square.',
    ask: 'What kind of triangle does a square’s diagonal cut off?',
    answer: 'An isosceles right triangle: the square’s corner gives the right angle, and its two legs are sides of the square, so they are equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const h = TAB.half;
    const halves = [[[-h, -h], [h, h], [-h, h]], [[-h, -h], [h, -h], [h, h]]].map((p) => new PathMob(p, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.white, fillOpacity: 0.22 } }));
    for (const m of halves) await ctx.play(Succession([FadeIn(m, { runTime: 0.4 }), FadeOut(m, { runTime: 0.4 })]));
    S.lift = 0; S.a = ISO.a;
    S.T = CH11.right(ctx.scene, { A: iA, B: iB, C: iC }, { names: false, size: ctx.narrow ? 19 : 22 });
    await ctx.play(S.T.show({ runTime: 0.5 }));
    const t = S.tab;
    await ctx.play(AnimGroup([fadeAll(tabletList(t), 0.9), E.tween(S, { lift: 1 }, { runTime: 1.8 }), frame(ctx, isoRegion(ctx), {}, 1.8)]));
    S.tab = null;
    const T = S.T;
    await ctx.play(AnimGroup([recolor(T.side('BC'), K.gold), recolor(T.side('CA'), K.gold), recolor(T.side('AB'), K.peri)]));
    await ctx.play(AnimGroup([flashSeg(iC, iB, K.gold), flashSeg(iC, iA, K.gold)]));
  });

  beat('angles-45', {
    learn: 'Its legs are equal, so its acute angles are equal, by the Isosceles Triangle Theorem. In a right triangle they add to 90°, so each is $45^\\circ$.',
    teach: 'Watch the two 45° arcs draw.',
    ask: 'What are the acute angles of an isosceles right triangle, and why?',
    answer: '45° each: equal legs face equal angles (Isosceles Triangle Theorem), and the acute angles of a right triangle add to 90° (Right Triangle Corollary).',
  }, async (ctx) => {
    ctx.say();
    S.names = [vname(ctx, 'A', iA, iB, iC), vname(ctx, 'B', iB, iA, iC), vname(ctx, 'C', iC, iA, iB)];
    await ctx.play(LaggedStart(S.names.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    const mA = S.T.mark('A', { color: K.teal, label: '45^\\circ' }), mB = S.T.mark('B', { color: K.teal, label: '45^\\circ' });
    await ctx.play(LaggedStart([mA.show(), mB.show()], { lagRatio: 0.5 }));
    await ctx.play(frame(ctx, isoRegion(ctx), {}, 0.6));
  });

  const ONE_OPTS = [{ id: 'two', text: '2' }, { id: 'r2', text: '\\sqrt{2}', tex: true }, { id: 'onehalf', text: '1.5' }];
  const ONE_SAY = {
    r2: 'It’s $\\sqrt{2}$. The Pythagorean Theorem gives ${1^2 + 1^2 = 2 = c^2}\\text{,}$ so ${c = \\sqrt{2}}\\text{,}$ about 1.414.',
    two: '2 adds the legs, but the Pythagorean Theorem adds their squares: ${1^2 + 1^2 = 2 = c^2}\\text{,}$ so ${c = \\sqrt{2}}\\text{.}$',
    onehalf: 'Close, but ${1.5^2 = 2.25}\\text{,}$ a bit too big. ${c^2 = 2}\\text{,}$ so ${c = \\sqrt{2}}\\text{,}$ about 1.414.',
  };
  beat('simplest', {
    learn: 'Start with the simplest one: both legs 1. How long is the hypotenuse?',
    teach: 'Tap 2, √2 or 1.5 below.',
    ask: 'An isosceles right triangle has legs 1. How long is its hypotenuse?',
    answer: '√2: by the Pythagorean Theorem 1² + 1² = 2 = c², so c = √2, about 1.414.',
  }, async (ctx) => {
    ctx.say();
    const T = S.T;
    const w = (S.opts = options(ctx, ONE_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([E.tween(S, { a: 1 }, { runTime: 1.2 }), frame(ctx, isoRegion(ctx, i, { a: 1 }), i, 1.2)]));
    await ctx.play(LaggedStart([relabel(T.side('BC'), '1', K.gold), relabel(T.side('CA'), '1', K.gold), relabel(T.side('AB'), '?', K.peri)], { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r2' });
    ctx.say(ONE_SAY[g] || ONE_SAY.r2, 'The hypotenuse is √2.');
    await ctx.play(w.reveal('r2'));
    // the side the answer is about; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([flashSeg(iA, iB, K.peri), Indicate(T.side('AB').label, { scale: 1.5, runTime: 1.2 })]));
  });

  beat('simplest-root', {
    learn: 'So ${c^2 = 2}\\text{,}$ and $c$ is ${\\sqrt{2}}\\text{,}$ the positive number whose square is 2: about 1.414.',
    teach: 'Watch the two 1² become 2.',
    ask: 'Why is the hypotenuse √2?',
    answer: '1² + 1² = 2 = c², and c is a length, so c is the square root of 2 that isn’t negative: √2, about 1.414.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, isoRegion(ctx, q.inset(), { a: 1 }), q.inset(), 0.6)]));
    S.opts = null;
    const one = col(K.gold, '1');
    await ctx.play(q.add(`${one}^2 + ${one}^2 = ${Lc}^2`, { id: 's1' }).anim);
    await ctx.play(q.replace('s1', `2 = ${Lc}^2`, { runTime: 1.2 }));
    await ctx.play(q.add(`${Lc} = \\sqrt{2} \\approx 1.414`, { id: 's2' }).anim);
    await ctx.play(relabel(S.T.side('AB'), '\\sqrt{2}', K.peri));
  });

  // ---------------------------------------------------------------- drag B: the same factor at every size
  const track = () => CH11.onSegment(ISO.track[0], ISO.track[1], { snapT: ISO.snapT });
  const DRAG_DONE = ['Every size gives 1.414. It looks like the hypotenuse is always 1.414 times the leg.', 'Every size gives 1.414.'];
  beat('drag-size', {
    learn: 'Now drag the white dot at B to make the triangle bigger or smaller. Watch the hypotenuse divided by the leg, ${c \\div a}\\text{.}$',
    teach: 'Drag the white dot at B to three sizes.',
    ask: 'As the isosceles right triangle changes size, what happens to c ÷ a?',
    answer: 'It stays 1.414 (rounded) at every size: the hypotenuse is always the same multiple of the leg.',
  }, async (ctx) => {
    ctx.say();
    const T = S.T, n = 3;
    await ctx.play(AnimGroup([S.eq.clear(), fadeAll([T.side('BC').label, T.side('CA').label, T.side('AB').label], 0.4)]));
    S.eq = null;
    for (const s of ['BC', 'CA', 'AB']) T.side(s).set({ label: '' });
    // the two 45° texts would crowd a small triangle while it is dragged; the arcs stay, the texts come back in confess
    for (const id of ['A', 'B']) T.mark(id, { label: '' });
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'a', tex: La, value: () => FIG.len(iC(), iB()), dp: 1 },
      { id: 'c', tex: Lc, value: () => FIG.len(iA(), iB()), dp: 3 },
      { id: 'r', tex: `${Lc} \\div ${La}`, value: () => FIG.len(iA(), iB()) / FIG.len(iC(), iB()), dp: 3, fixed: true },
    ], { size: ctx.narrow ? 17 : 20 }));
    const count = (seen) => `sizes: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    await ctx.play(AnimGroup([E.tween(S, { a: ISO.a }, { runTime: 1 }), frame(ctx, FIG.union(ISO.dragBox, at({ a: 5 }, () => T.region(0.4, { insets: i }))), i, 1)]));
    await ctx.play(LaggedStart([relabel(T.side('BC'), 'a', K.gold), relabel(T.side('CA'), 'a', K.gold), relabel(T.side('AB'), 'c', K.peri)], { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = track();
    const h = (S.handle = CH11.handle(ctx.scene, iB(), { id: 'B', label: '', project: tr, value: (p) => p[0], valueText: (p) => `each leg ${CH11.num(p[0])}` }));
    h.on('change', (e) => { S.a = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const a = Math.round(e.value * 2) / 2;
      if (a !== ISO.a && !seen.includes(a)) seen.push(a);
      ctx.store.a = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, DRAG_DONE[0], DRAG_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.a !== undefined) { S.a = ctx.store.a; h.setDraft([S.a, 0]); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.length >= n });
    h.lock();
    await moveOn(ctx);
  });

  // the readout, counter and handle leave; the legs go back to 3
  function endDrag(a0, key = 'a') {
    const back = Math.abs(S[key] - a0) < 1e-9 ? Wait(0.01) : E.tween(S, { [key]: a0 }, { runTime: 0.8 });
    const anim = AnimGroup([S.ro ? S.ro.hide() : Wait(0.01), fadeAll([S.counter], 0.4), S.handle ? S.handle.hide() : Wait(0.01), back]);
    S.ro = null; S.counter = null; S.handle = null;
    return anim;
  }

  beat('confess', {
    learn: 'I have to confess: 1.414 is rounded, and three sizes prove nothing about every size. We need the exact multiplier, and a reason.',
    teach: 'Watch the digits run on past 1.414.',
    ask: 'Why don’t the measurements prove that the hypotenuse is 1.414 times the leg?',
    answer: '1.414 is a rounded value: the digits of the true multiplier never stop. And a few sizes are not every size; only a proof covers them all.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([endDrag(ISO.a), frame(ctx, isoRegion(ctx, q.inset()), q.inset(), 0.8)]));
    for (const id of ['A', 'B']) S.T.mark(id, { label: '45^\\circ' });
    ctx.scene.requestRender();
    await ctx.play(q.add(`${Lc} \\div ${La} \\approx 1.414`, { id: 'r' }).anim);
    await ctx.play(Indicate(q.line('r'), { scale: 1.2, runTime: 0.8 }));
    await ctx.play(q.replace('r', `${Lc} \\div ${La} = 1.414${col(K.muted, '21356\\ldots')}`, { runTime: 1.4 }));
  });

  beat('proof-sum', {
    learn: 'Each leg is $a$. By the Pythagorean Theorem, ${c^2 = a^2 + a^2}\\text{,}$ and two copies of $a^2$ make ${2{a}^2}\\text{.}$',
    teach: 'Watch the two a² merge into 2a².',
    ask: 'What does the Pythagorean Theorem say about an isosceles right triangle with legs a?',
    answer: 'c² = a² + a² = 2a².',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.clear());
    await ctx.play(q.add(`${Lc}^2 = ${La}^2 + ${La}^2`, { id: 'p' }).anim);
    await ctx.play(AnimGroup([flashSeg(iC, iB, K.gold), flashSeg(iC, iA, K.gold), flashSeg(iA, iB, K.peri)]));
    await ctx.play(q.replace('p', `${Lc}^2 = 2${La}^2`, { runTime: 1.2 }));
  });

  beat('proof-root', {
    learn: '$c$ is a length, so it is the square root of $2{a}^2$ that isn’t negative: ${c = \\sqrt{2{a}^2}}\\text{,}$ by the square roots property.',
    teach: 'Watch the square root cover 2a².',
    ask: 'How do we get c from c² = 2a²?',
    answer: 'Take the square root that isn’t negative (the square roots property): c = √(2a²).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('p', `${Lc} = \\sqrt{2${La}^2}`, { runTime: 1.2 }));
  });

  beat('proof-split', {
    learn: 'The root of a product is the product of the roots, and ${\\sqrt{a^2} = a}$ because $a$ is positive. So ${c = a\\sqrt{2}}\\text{:}$ exactly $\\sqrt{2}$ times $a$.',
    teach: 'Watch the square root split in two.',
    ask: 'How does √(2a²) become a√2?',
    answer: 'The root of a product is the product of the roots: √(2a²) = √2 · √(a²), and √(a²) = a because a is positive. So c = a√2.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.note('\\text{root of a product = product of the roots}', { id: 'pn', near: 'p' }).anim);
    await ctx.play(q.replace('p', `${Lc} = \\sqrt{2}\\cdot\\sqrt{${La}^2}`, { runTime: 1.2 }));
    await ctx.play(q.add(`${Lc} = ${La}\\sqrt{2}`, { id: 'p2' }).anim);
  });

  const ISO_CARD = { name: 'The Isosceles Right Triangle Theorem', text: 'The hypotenuse of an isosceles right triangle is $\\sqrt{2}$ times as long as each leg.' };
  beat('theorem-iso', {
    learn: 'The letter $a$ stood for any leg, so this holds at every size, exactly. It is the *Isosceles Right Triangle Theorem*.',
    teach: 'Read the theorem card.',
    ask: 'What does the Isosceles Right Triangle Theorem say, and why does it hold for every size?',
    answer: 'The hypotenuse of an isosceles right triangle is √2 times each leg. The proof used a letter, a, for the leg, so it covers every size.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('pn'));
    S.card = card(ctx, ISO_CARD);
    const i = ins(q.inset(), S.card.inset());
    await ctx.play(AnimGroup([frame(ctx, isoRegion(ctx, i), i, 0.8), S.card.show()]));
    await ctx.play(AnimGroup([S.card.flash(), Indicate(q.line('p2'), { scale: 1.15, runTime: 1 })]));
  });

  const SQ_CARD = { name: 'Square Diagonal Corollary', text: 'A square’s diagonal is $\\sqrt{2}$ times as long as its side.' };
  beat('square-corollary', {
    learn: 'Complete the square: its diagonal is this hypotenuse, and its sides are the legs. So a square’s diagonal is $\\sqrt{2}$ times its side.',
    teach: 'Read the corollary card.',
    ask: 'How long is a square’s diagonal, compared with its side, and why?',
    answer: '√2 times the side: the diagonal is the hypotenuse of an isosceles right triangle whose legs are two sides of the square (the Square Diagonal Corollary).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), S.eq.clear()]));
    S.eq = null;
    const a = ISO.a, sq = FIG.isoSquare(a);
    S.sq = [new PathMob([sq[1], sq[2]], { stroke: K.gold, width: 2, z: 5 }), new PathMob([sq[2], sq[3]], { stroke: K.gold, width: 2, z: 5 })];
    S.sqFill = new PathMob(sq, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.gold, fillOpacity: 0.12 } });
    S.card = card(ctx, SQ_CARD);
    const i = S.card.inset();
    await ctx.play(frame(ctx, isoRegion(ctx, i), i, 0.6));
    await ctx.play(Succession([Create(S.sq[0], { runTime: 0.5 }), Create(S.sq[1], { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeIn(S.sqFill, { runTime: 0.5 }), flashSeg(iA, iB, K.peri)]));
    await ctx.play(S.card.show());
  });

  // ================================================================== the 30°-60° right triangle
  // S.a3 is the shorter leg; the triangle and its flipped copy follow it
  const t3 = () => FIG.t3060(S.a3);
  const rA = () => t3().A, rB = () => t3().B, rC = () => t3().C, rD = () => t3().D;
  const r3Region = (ctx, i, st = {}) => at(Object.assign({ a3: T3.a }, st), () => FIG.union(T3.box, S.R.region(0.5, { insets: i })));
  function buildR(ctx) {
    S.a3 = T3.a;
    S.R = CH11.right(ctx.scene, { A: rA, B: rB, C: rC }, { size: ctx.narrow ? 19 : 22 });
    S.mA = S.R.mark('A', { color: K.teal, label: '30^\\circ', radius: 34 });
    S.mB = S.R.mark('B', { color: K.pink, label: '60^\\circ', radius: ctx.narrow ? 18 : 30 }); // a small arc on phones keeps 60° near B
  }

  beat('thirty-sixty', {
    learn: 'Another right triangle comes up often: its acute angles are $30^\\circ$ and $60^\\circ$. We call it a *30°-60° right triangle*.',
    teach: 'Watch the 30°-60° right triangle draw.',
    ask: 'What is a 30°-60° right triangle?',
    answer: 'A right triangle whose acute angles are 30° and 60° (they add to 90°, as the acute angles of a right triangle must).',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.names = S.card = S.sq = S.sqFill = null;
    ctx.say();
    buildR(ctx);
    frameNow(ctx, r3Region(ctx));
    await ctx.play(S.R.show());
    await ctx.play(LaggedStart([S.mA.show(), S.mB.show()], { lagRatio: 0.5 }));
  });

  beat('sides-3060', {
    learn: 'The shorter leg, ${a}\\text{,}$ faces the smaller angle, 30°. The longer leg is $b$, and the hypotenuse is $c$.',
    teach: 'Watch the three sides get their letters.',
    ask: 'Which leg of a 30°-60° right triangle is the shorter one?',
    answer: 'The leg across from the 30° angle, BC = a: in a triangle the smaller angle faces the shorter side. The longer leg is AC = b and the hypotenuse is AB = c.',
  }, async (ctx) => {
    ctx.say();
    const R = S.R;
    await ctx.play(AnimGroup([recolor(R.side('BC'), K.gold), relabel(R.side('BC'), 'a', K.gold), S.mA.flash()]));
    await ctx.play(AnimGroup([recolor(R.side('CA'), K.lav), relabel(R.side('CA'), 'b', K.lav)]));
    await ctx.play(AnimGroup([recolor(R.side('AB'), K.peri), relabel(R.side('AB'), 'c', K.peri)]));
    await ctx.play(frame(ctx, r3Region(ctx), {}, 0.5));
  });

  beat('need-3060', {
    learn: 'Its legs aren’t equal, so the last trick won’t work. Knowing $a$ leaves two unknowns, $b$ and ${c}\\text{,}$ and one equation can’t fix both.',
    teach: 'Read the question under the equation.',
    ask: 'Why isn’t the Pythagorean Theorem enough for the 30°-60° right triangle?',
    answer: 'It gives one equation, a² + b² = c², with two unknown lengths besides a. We need a second link, such as how c compares with a.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, r3Region(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'n1' }).anim);
    await ctx.play(Succession([flashSeg(rC, rB, K.gold), flashSeg(rC, rA, K.lav), flashSeg(rA, rB, K.peri)]));
    await ctx.play(q.note(`${Lc} = \\;?\\; \\cdot ${La}`, { id: 'nq', near: 'n1' }).anim);
  });

  const IDEA_OPTS = [{ id: 'eq', text: 'An equilateral triangle' }, { id: 'sq', text: 'A square' }, { id: 'iso', text: 'An isosceles right triangle' }];
  const IDEA_SAY = {
    eq: 'Equilateral: the ends keep 60°, and at the top ${30^\\circ + 30^\\circ}$ make 60°. Its equal sides would tie $c$ to ${a}\\text{.}$',
    sq: 'A square has four sides. The two copies make a triangle with 60° at every corner: equilateral. Its equal sides would tie $c$ to ${a}\\text{.}$',
    iso: 'The top angle becomes ${30^\\circ + 30^\\circ}\\text{,}$ which is 60°, not 90°. All three angles are 60°: equilateral. Its equal sides would tie $c$ to ${a}\\text{.}$',
  };
  beat('idea-3060', {
    learn: 'Picture a copy of this triangle flipped over the leg AC, onto the other side. What shape would the two triangles make together?',
    teach: 'Tap one of the three shape names below.',
    ask: 'A copy of the 30°-60° triangle is flipped over its longer leg AC. What shape do the two make together?',
    answer: 'An equilateral triangle: the two ends keep their 60° angles, and at the top 30° + 30° = 60°.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.clear());
    S.eq = null;
    // the fold line along AC (gray, dashed) and a gray arrow curving over it
    const top = rA();
    S.foldLine = new PathMob([[0, -0.5], [0, top[1]]], { stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    const arc = [];
    for (let k = 0; k <= 20; k++) { const f = Math.PI * (k / 20); arc.push([-0.425 + 0.775 * Math.cos(f), 0.95 + 0.4 * Math.sin(f)]); }
    S.foldArrow = new PathMob(arc, { stroke: K.muted, width: 2, z: 3 });
    const tip = arc[arc.length - 1];
    S.foldHead = new PathMob([[tip[0] - 0.16, tip[1] + 0.2], tip, [tip[0] + 0.2, tip[1] + 0.14]], { stroke: K.muted, width: 2, z: 3 });
    const w = (S.opts = options(ctx, IDEA_OPTS));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, r3Region(ctx, i), i, 0.6), Create(S.foldLine, { runTime: 0.6 }), flashSeg(rC, rA, K.lav)]));
    await ctx.play(Succession([Create(S.foldArrow, { runTime: 0.7 }), FadeIn(S.foldHead, { runTime: 0.2 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.eq, 'They make an equilateral triangle.');
    await ctx.play(w.reveal('eq'));
    // the 30° angle that doubles; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(S.mA.flash());
  });

  beat('flip', {
    learn: 'Extend BC past C to a point D with ${\\mathrm{CD} = \\mathrm{BC}}\\text{,}$ and draw AD. The new triangle, △ADC, is △ABC flipped over AC.',
    teach: 'Watch the copy fold over AC onto △ADC.',
    ask: 'How is the point D chosen, and what is △ADC?',
    answer: 'D is on BC extended past C, with CD = BC. △ADC is △ABC flipped over the leg AC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.foldLine, S.foldArrow, S.foldHead], 0.5)]));
    S.opts = S.foldLine = S.foldArrow = S.foldHead = null;
    const R = S.R, ls = ctx.narrow ? 16 : 19;
    S.CD = CH5.seg(ctx.scene, rC, rD, { color: K.gold, label: 'a', labelColor: K.gold, side: 'auto', away: rA, size: ls, z: 5 });
    S.AD = CH5.seg(ctx.scene, rA, rD, { color: K.peri, z: 5, size: ls });
    S.tickB = CH5.ticks(ctx.scene, rC, rB, 1, { color: K.white });
    S.tickD = CH5.ticks(ctx.scene, rC, rD, 1, { color: K.white });
    S.nameD = vname(ctx, 'D', rD, rA, rB);
    S.rightD = AN.arc(ctx.scene, rC, rA, rD, { dir: 'short', right: 'auto', color: K.white, width: 2, rpx: 24, z: 6 });
    // the copy: △ABC folding over AC (x shrinks through 0 to −x)
    S.fold = 0;
    S.copy = new PathMob([rA(), rB(), rC()], { closed: true, stroke: K.white, width: 2.5, z: 8, style: { fill: K.white, fillOpacity: 0.15 } });
    S.copy.addUpdater((m) => { const P = FIG.fold(S.a3, S.fold); m.pts = [P.A, P.B, P.C]; });
    await ctx.play(frame(ctx, r3Region(ctx), {}, 0.6));
    await ctx.play(S.CD.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([Write(S.nameD, { runTime: 0.4 }), S.tickB.show(), S.tickD.show()]));
    await ctx.play(Create(S.AD.line, { runTime: 0.8 }));
    await ctx.play(FadeIn(S.copy, { runTime: 0.4 }));
    await ctx.play(E.tween(S, { fold: 1 }, { runTime: 1.6 }));
    await ctx.play(AnimGroup([FadeOut(S.copy, { runTime: 0.6 }), S.rightD.show()]));
    S.copy = null;
  });

  beat('sas', {
    learn: '△ADC ≅ △ABC by S.A.S.: ${\\mathrm{CD} = \\mathrm{CB}}\\text{,}$ both angles at C are right (together they make a straight angle), and the side AC is shared.',
    teach: 'Watch the matching parts pulse.',
    ask: 'Why are △ADC and △ABC congruent?',
    answer: 'By S.A.S.: CD = CB (D was chosen that way), the angles at C are both right (∠ACD forms a straight angle with the right angle ∠ACB), and AC is a side of both.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, r3Region(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(q.add('\\triangle \\mathrm{ADC} \\cong \\triangle \\mathrm{ABC}', { id: 'cong' }).anim);
    await ctx.play(AnimGroup([flashSeg(rC, rB, K.gold), flashSeg(rC, rD, K.gold), S.tickB.show(), S.tickD.show()]));
    // a copy of the right-angle mark of △ABC, laid over it, so both right angles at C can pulse together
    S.rightB = AN.arc(ctx.scene, rC, rB, rA, { dir: 'short', right: 'auto', color: K.white, width: 2, rpx: 24, z: 6 });
    await ctx.play(S.rightB.show());
    await ctx.play(AnimGroup([S.rightD.flash(), S.rightB.flash()]));
    await ctx.play(flashSeg(rC, rA, K.lav));
    await ctx.play(q.note('\\text{S.A.S.}', { id: 'sas', near: 'cong' }).anim);
  });

  beat('equiangular', {
    learn: 'Matching parts are equal, so ${\\measuredangle \\mathrm{D} = 60^\\circ}\\text{,}$ like ∡B. At A, two $30^\\circ$ angles join: ${\\measuredangle \\mathrm{BAD} = 60^\\circ}\\text{.}$',
    teach: 'Watch the two 30° arcs at A join into one.',
    ask: 'What are the angles of △ABD?',
    answer: 'All 60°: ∡D = ∡B = 60° as matching parts of the congruent triangles, and ∡BAD = ∡BAC + ∡CAD = 30° + 30° = 60°.',
  }, async (ctx) => {
    ctx.say();
    const z = 7;
    S.arcD = AN.arc(ctx.scene, rD, rA, rC, { dir: 'short', right: false, color: K.pink, label: '60^\\circ', rpx: ctx.narrow ? 18 : 34, labelGap: ctx.narrow ? 10 : 14, z });
    S.arcCAD = AN.arc(ctx.scene, rA, rC, rD, { dir: 'short', right: false, color: K.teal, label: '30^\\circ', rpx: 34, z });
    S.arcBAD = AN.arc(ctx.scene, rA, rD, rB, { dir: 'short', right: false, color: K.pink, rpx: ctx.narrow ? 18 : 46, z });
    // ∡BAD's bisector is AC itself, so its 60° text sits just right of AC, where ∡CAB's 30° text was
    const d60 = (ctx.narrow ? 58 : 72) * ctx.uiScale, h60 = -74 * FIG.RAD;
    S.lab60 = tex('60^\\circ', rA, { color: K.pink, dx: Math.cos(h60) * d60, dy: -Math.sin(h60) * d60, z });
    await ctx.play(AnimGroup([S.mB.flash(), S.arcD.show()]));
    await ctx.play(AnimGroup([S.mA.flash(), S.arcCAD.show()]));
    await ctx.play(AnimGroup([S.mA.hide(), FadeOut(S.arcCAD, { runTime: 0.5 }), Succession([S.arcBAD.show(), Write(S.lab60, { runTime: 0.5 })])]));
    await ctx.play(frame(ctx, r3Region(ctx, S.eq.inset()), S.eq.inset(), 0.5));
  });

  beat('equilateral', {
    learn: 'All three angles of △ABD are 60°, so it is equiangular. An equiangular triangle is also equilateral: its three sides are equal.',
    teach: 'Watch the three sides of △ABD flash.',
    ask: 'Why are the three sides of △ABD equal?',
    answer: 'Its three angles are all 60°, so it is equiangular, and an equiangular triangle is equilateral: AB = BD = DA.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([q.remove('sas'), q.remove('cong')]));
    await ctx.play(Succession([flashSeg(rA, rB), flashSeg(rB, rD), flashSeg(rD, rA)]));
    await ctx.play(q.add('\\mathrm{AB} = \\mathrm{BD} = \\mathrm{DA}', { id: 'eq3' }).anim);
    await ctx.play(q.note('\\text{equiangular, so equilateral}', { id: 'eqn', near: 'eq3' }).anim);
  });

  beat('double', {
    learn: 'So ${c}\\text{,}$ the length of AB, equals BD. And BD is BC + CD, two copies of $a$: ${c = a + a = 2{a}}\\text{.}$ The hypotenuse is twice the shorter leg.',
    teach: 'Watch BD fill with two copies of a.',
    ask: 'Why is the hypotenuse twice the shorter leg?',
    answer: 'c = AB = BD (△ABD is equilateral), and BD = BC + CD = a + a = 2a, so c = 2a.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('eqn'));
    await ctx.play(Succession([flashSeg(rB, rC, K.gold), flashSeg(rC, rD, K.gold)]));
    await ctx.play(flashSeg(rA, rB, K.peri));
    await ctx.play(q.add(`${Lc} = ${La} + ${La}`, { id: 'c2a' }).anim);
    await ctx.play(q.replace('c2a', `${Lc} = 2${La}`, { runTime: 1.2 }));
  });

  beat('sub', {
    learn: 'Now the Pythagorean Theorem, ${a^2 + b^2 = c^2}\\text{,}$ with $2{a}$ put in place of ${c}\\text{.}$',
    teach: 'Watch 2a fly in for c.',
    ask: 'What does a² + b² = c² become when c is replaced by 2a?',
    answer: 'a² + b² = (2a)² (substitution).',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('eq3'));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'py' }).anim);
    await ctx.play(q.replace('py', `${La}^2 + ${Lb}^2 = (2${La})^2`, { extra: ['c2a'], key: [['c', null]], runTime: 1.4 }));
  });

  beat('expand', {
    learn: '${(2{a})^2}$ means ${2{a} \\cdot 2{a}}\\text{,}$ which is ${4{a}^2}\\text{,}$ since ${2 \\cdot 2 = 4}\\text{.}$',
    teach: 'Watch (2a)² become 4a².',
    ask: 'What is (2a)²?',
    answer: '(2a)² = 2a · 2a = 4a².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('py', `${La}^2 + ${Lb}^2 = 4${La}^2`, { runTime: 1.2 }));
  });

  beat('subtract', {
    learn: 'Subtract $a^2$ from both sides, by the subtraction property: ${b^2 = 4{a}^2 - a^2 = 3{a}^2}\\text{.}$',
    teach: 'Watch a² leave the left side.',
    ask: 'What is left when a² is subtracted from both sides of a² + b² = 4a²?',
    answer: 'b² = 4a² − a² = 3a².',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.note(`-\\,${La}^2 \\text{ on both sides}`, { id: 'sn', near: 'py' }).anim);
    await ctx.play(q.replace('py', `${Lb}^2 = 3${La}^2`, { runTime: 1.3 }));
  });

  beat('root', {
    learn: 'Take the root that isn’t negative and split it, as before: ${b = \\sqrt{3} \\cdot a}\\text{.}$ The longer leg is $\\sqrt{3}$ times the shorter, about 1.732 times.',
    teach: 'Watch the square root come off b².',
    ask: 'How long is the longer leg b?',
    answer: 'b = √(3a²) = √3 · √(a²) = a√3, about 1.732 times the shorter leg.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('sn'));
    await ctx.play(q.replace('py', `${Lb} = ${La}\\sqrt{3}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([flashSeg(rC, rA, K.lav), Indicate(q.line('py'), { scale: 1.15, runTime: 1 })]));
  });

  // ---------------------------------------------------------------- drag B: the two ratios at every size
  const track3 = () => CH11.onSegment(T3.track[0], T3.track[1], { snapT: T3.snapT });
  const MORPH_DONE = ['At every size, ${c \\div a = 2}$ and ${b \\div a}$ is about 1.732, which is $\\sqrt{3}$: just what the proof says.', 'The ratios stay 2 and 1.732.'];
  const flipParts = () => [S.CD && S.CD.mobs, S.AD && S.AD.mobs, S.tickB && S.tickB.mobs, S.tickD && S.tickD.mobs, S.nameD, S.rightD, S.rightB, S.arcD, S.arcBAD, S.lab60, S.arcCAD];
  beat('morph-3060', {
    learn: 'Drag the white dot at B to change the size; the angles stay $30^\\circ$ and $60^\\circ$. Watch the two ratios.',
    teach: 'Drag the white dot at B to two new sizes.',
    ask: 'As the 30°-60° right triangle changes size, what happens to c ÷ a and b ÷ a?',
    answer: 'They stay 2 and about 1.732 (√3) at every size, as the proof says.',
  }, async (ctx) => {
    ctx.say();
    const n = 2;
    await ctx.play(AnimGroup([S.eq.clear(), fadeAll(flipParts(), 0.6), S.mA.show()]));
    S.eq = null; S.CD = S.AD = S.tickB = S.tickD = S.nameD = S.rightD = S.rightB = S.arcD = S.arcBAD = S.lab60 = S.arcCAD = null;
    const len = FIG.len;
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'ca', tex: `${Lc} \\div ${La}`, value: () => len(rA(), rB()) / len(rC(), rB()), dp: 3, fixed: true },
      { id: 'ba', tex: `${Lb} \\div ${La}`, value: () => len(rA(), rC()) / len(rC(), rB()), dp: 3, fixed: true },
    ], { size: ctx.narrow ? 17 : 20 }));
    const count = (seen) => `sizes: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    await ctx.play(AnimGroup([frame(ctx, FIG.union(T3.dragBox, at({ a3: 3 }, () => S.R.region(0.4, { insets: i }))), i, 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = track3();
    const h = (S.handle = CH11.handle(ctx.scene, rB(), { id: 'B', label: '', project: tr, value: (p) => p[0], valueText: (p) => `shorter leg ${CH11.num(p[0])}` }));
    h.on('change', (e) => { S.a3 = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const a = Math.round(e.value * 4) / 4;
      if (a !== T3.a && !seen.includes(a)) seen.push(a);
      ctx.store.a3 = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, MORPH_DONE[0], MORPH_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.a3 !== undefined) { S.a3 = ctx.store.a3; h.setDraft([S.a3, 0]); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.length >= n });
    h.lock();
    await moveOn(ctx);
  });

  const T3_CARD = { name: 'The 30°-60° Right Triangle Theorem', text: 'A 30°-60° right triangle’s hypotenuse is twice as long as its shorter leg; its longer leg is $\\sqrt{3}$ times as long as the shorter one.' };
  beat('theorem-3060', {
    learn: 'This is the *30°-60° Right Triangle Theorem*: the longer leg is $\\sqrt{3}$ times the shorter leg, and the hypotenuse is twice the shorter leg.',
    teach: 'Read the theorem card.',
    ask: 'What does the 30°-60° Right Triangle Theorem say?',
    answer: 'The hypotenuse is twice the shorter leg (c = 2a), and the longer leg is √3 times the shorter one (b = a√3), at every size.',
  }, async (ctx) => {
    ctx.say();
    S.card = card(ctx, T3_CARD);
    const i = S.card.inset();
    await ctx.play(AnimGroup([endDrag(T3.a, 'a3'), frame(ctx, r3Region(ctx, i), i, 0.8)]));
    await ctx.play(S.card.show());
    await ctx.play(AnimGroup([S.card.flash(), S.R.flash()]));
  });

  const ALT_CARD = { name: 'Equilateral Altitude Corollary', text: 'In an equilateral triangle, every altitude is $\\sqrt{3}/2$ times as long as a side.' };
  beat('equilateral-corollary', {
    learn: 'AC meets BD at a right angle, so it is an altitude of △ABD. Its length, ${a\\sqrt{3}}\\text{,}$ is $\\sqrt{3}/2$ of the side ${2{a}}\\text{:}$ the *Equilateral Altitude Corollary*.',
    teach: 'Read the corollary card.',
    ask: 'How long is an altitude of an equilateral triangle, compared with a side?',
    answer: '√3/2 times a side: in △ABD the side is 2a and the altitude AC is a√3, and a√3 ÷ 2a = √3/2. Every equilateral triangle splits this way into two 30°-60° right triangles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    const ls = ctx.narrow ? 16 : 19;
    S.CD = CH5.seg(ctx.scene, rC, rD, { color: K.gold, label: 'a', labelColor: K.gold, side: 'auto', away: rA, size: ls, z: 5 });
    S.AD = CH5.seg(ctx.scene, rA, rD, { color: K.peri, label: '2a', labelColor: K.peri, side: 'auto', away: rB, size: ls, z: 5 });
    S.nameD = vname(ctx, 'D', rD, rA, rB);
    const q = (S.eq = eqsOf(ctx));
    S.card = card(ctx, ALT_CARD);
    const i = ins(q.inset(), S.card.inset());
    await ctx.play(frame(ctx, r3Region(ctx, i), i, 0.6));
    await ctx.play(AnimGroup([S.CD.show({ runTime: 0.6 }), S.AD.show({ runTime: 0.6 }), Write(S.nameD, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([flashSeg(rA, rC, K.lav), Indicate(S.R.side('CA').label, { scale: 1.5, runTime: 1 })]));
    await ctx.play(q.add(`\\dfrac{${La}\\sqrt{3}}{2${La}} = \\dfrac{\\sqrt{3}}{2}`, { id: 'alt' }).anim);
    await ctx.play(S.card.show());
  });

  // ================================================================== your turn: shorter leg 4
  const YT_OPTS = [{ id: 'r3', text: '4\\sqrt{3}\\ (\\text{about } 6.9)', tex: true }, { id: 'eight', text: '8' }, { id: 'r2', text: '4\\sqrt{2}\\ (\\text{about } 5.7)', tex: true }];
  const YT_SAY = {
    r3: 'Yes: $4\\sqrt{3}$, about 6.9. The longer leg is $\\sqrt{3}$ times the shorter one.',
    eight: '8 is twice the shorter leg: that’s the hypotenuse. The longer leg is $\\sqrt{3}$ times the shorter one: $4\\sqrt{3}$.',
    r2: '$\\sqrt{2}$ is the multiplier for the isosceles right triangle. With $30^\\circ$ and $60^\\circ$ the multiplier is $\\sqrt{3}$: $4\\sqrt{3}$.',
  };
  beat('your-turn', {
    learn: `Your turn. A 30°-60° right triangle’s shorter leg is $${col(K.gold, '4')}\\text{.}$ How long is its longer leg?`,
    teach: 'Tap 4√3, 8 or 4√2 below.',
    ask: 'A 30°-60° right triangle’s shorter leg is 4. How long is its longer leg?',
    answer: '4√3, about 6.9: the longer leg is √3 times the shorter leg.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.R = S.mA = S.mB = S.eq = S.card = S.CD = S.AD = S.nameD = null;
    ctx.say();
    S.Y = CH11.right(ctx.scene, { A: YT.A, B: YT.B, C: YT.C }, {
      size: ctx.narrow ? 19 : 22,
      sides: { BC: { color: K.gold, label: '4' }, CA: { color: K.lav, label: '?' }, AB: { color: K.peri } },
    });
    S.Y.mark('A', { color: K.teal, label: '30^\\circ', radius: 34 });
    S.Y.mark('B', { color: K.pink, label: '60^\\circ', radius: ctx.narrow ? 18 : 30 });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, FIG.union(YT.box, S.Y.region(0.5, { insets: i })), i);
    await ctx.play(S.Y.show());
    await ctx.play(AnimGroup([S.Y.mark('A').show(), S.Y.mark('B').show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r3' });
    ctx.say(YT_SAY[g] || YT_SAY.r3, 'The longer leg is 4√3, about 6.9.');
    await ctx.play(w.reveal('r3'));
    // the leg the answer is about; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([flashSeg(YT.C, YT.A, K.lav), Indicate(S.Y.side('CA').label, { scale: 1.5, runTime: 1.2 })]));
    await ctx.wait(1.5);
  });

  beat('your-turn-why', {
    learn: 'Why not 8? 8 is the hypotenuse, ${2 \\cdot 4}\\text{.}$ A leg is always shorter than the hypotenuse, which faces the largest angle, 90°.',
    teach: 'Watch 4 fly into b = a√3.',
    ask: 'Why can’t the longer leg be 8?',
    answer: '8 = 2 · 4 is the hypotenuse. The hypotenuse faces the largest angle, the right angle, so it is the longest side; a leg is always shorter. The longer leg is 4√3 ≈ 6.9.',
  }, async (ctx) => {
    ctx.say();
    const Y = S.Y;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, FIG.union(YT.box, Y.region(0.5, { insets: q.inset() })), q.inset(), 0.8));
    await ctx.play(AnimGroup([relabel(Y.side('AB'), '8', K.peri), flashSeg(YT.A, YT.B, K.peri)]));
    await ctx.play(q.add(`${Lb} = ${La}\\sqrt{3}`, { id: 'y1' }).anim);
    await ctx.play(q.replace('y1', `${Lb} = ${col(K.gold, '4')}\\sqrt{3}`, { extra: [Y.side('BC').label], key: [['a', null]], runTime: 1.4 }));
    await ctx.play(q.add('\\approx 6.9', { id: 'y2' }).anim);
    await ctx.play(relabel(Y.side('CA'), '4\\sqrt{3}', K.lav));
  });

  beat('perimeter', {
    learn: `The perimeter adds the sides: $${G4} + ${P8} + ${L43}$ is $12 + ${L43}\\text{,}$ about 18.9. $${G4}$ and $${P8}$ make 12; $${L43}$ counts √3s, not ones, so it stays apart.`,
    teach: 'Watch 4 + 8 become 12.',
    ask: 'What is the perimeter of the 30°-60° right triangle with shorter leg 4?',
    answer: '4 + 8 + 4√3 = 12 + 4√3, about 18.9. Only the whole numbers combine; 4√3 counts √3s, not ones, so it stays apart.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, Y = S.Y;
    await ctx.play(Succession([flashSeg(YT.C, YT.B, K.gold), flashSeg(YT.B, YT.A, K.peri), flashSeg(YT.A, YT.C, K.lav)]));
    const P = `\\text{perimeter} = ${col(K.gold, '4')} + ${col(K.peri, '8')} + ${col(K.lav, '4\\sqrt{3}')}`;
    await ctx.play(q.add(P, { id: 'per', runTime: 1 }).anim);
    await ctx.play(q.replace('per', `\\text{perimeter} = 12 + ${col(K.lav, '4\\sqrt{3}')}`, { runTime: 1.3 }));
    await ctx.play(q.add('\\approx 18.9', { id: 'per2' }).anim);
    await ctx.play(Y.flash());
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    d42: `About 42.4: the diagonal is the hypotenuse of an isosceles right triangle with legs $${G30}\\text{,}$ so it’s $${G30}\\sqrt{2}\\text{,}$ just what the tablet says.`,
    d30: `The diagonal is a hypotenuse, so it’s longer than a side: $${G30}\\sqrt{2}\\text{,}$ about 42.4, just what the tablet says.`,
    d60: `60 adds two sides, but the straight way across is shorter. The diagonal is $${G30}\\sqrt{2}\\text{,}$ about 42.4, just what the tablet says.`,
  };
  beat('resolve', {
    learn: `Along the diagonal the marks read 1.41421, about ${'$'}\\sqrt{2}\\text{;}$ under them, 42.4263, which is ${'$'}${G30} \\cdot 1.41421\\text{.}$ Its makers knew this rule long before Pythagoras was born.`,
    teach: 'Watch 30 fly into c = a√2.',
    ask: 'How long is the tablet square’s diagonal? How did your guess compare?',
    answer: '30√2 ≈ 30 · 1.41421 = 42.4263: the diagonal is the hypotenuse of an isosceles right triangle with legs 30. The marks along the diagonal read 1.41421 (about √2) and the marks under them 42.4263: its makers knew the rule long before Pythagoras was born.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.Y = S.eq = null;
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    const w = (S.opts = options(ctx, DIAG_OPTS, { layout: 'row' }));
    w.setDraft(S.diagGuess); w.lock();
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    frameNow(ctx, TAB.box, i);
    S.rise = 1;
    const t = (S.tab = tabletMobs(ctx));
    await ctx.play(AnimGroup([FadeIn(t.outline, { runTime: 0.6 }), Create(t.square, { runTime: 0.8 }), Create(t.rising, { runTime: 0.8 }), Create(t.falling, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([FadeIn([...t.side, ...t.row, ...t.low], { runTime: 0.5 }), Write(t.lab30, { runTime: 0.5 })]));
    // the diagonal's triangle: legs gold (two sides of the square), the diagonal violet
    const P = FIG.iso(0, ISO.a);
    S.tri = CH11.right(ctx.scene, P, { names: false, sides: { BC: { color: K.gold }, CA: { color: K.gold }, AB: { color: K.peri } }, z: 6 });
    await ctx.play(S.tri.show({ runTime: 0.8 }));
    await ctx.play(q.add(`${Lc} = ${La}\\sqrt{2}`, { id: 'z1' }).anim);
    await ctx.play(q.replace('z1', `${Lc} = ${col(K.gold, '30')}\\sqrt{2}`, { extra: [t.lab30], key: [['a', null]], runTime: 1.4 }));
    await ctx.play(q.add(`\\approx ${G30} \\cdot 1.41421 = 42.4263`, { id: 'z2' }).anim);
    // what the two rows of marks say, in small gray numbers: the multiplier along the diagonal, the diagonal under it
    const ns = ctx.narrow ? 13 : 15;
    S.rowNums = [Text(String(FIG.N.root2), { at: TAB.rowNum, size: ns, color: K.muted, z: 5 }), Text(String(FIG.N.diag), { at: TAB.lowNum, size: ns, color: K.muted, z: 5 })];
    await ctx.play(AnimGroup([LaggedStart(t.row.map((m) => Indicate(m, { scale: 1.4, runTime: 0.4 })), { lagRatio: 0.1 }), Write(S.rowNums[0], { runTime: 0.8 })]));
    await ctx.play(AnimGroup([LaggedStart(t.low.map((m) => Indicate(m, { scale: 1.4, runTime: 0.4 })), { lagRatio: 0.1 }), Write(S.rowNums[1], { runTime: 0.8 })]));
    await ctx.play(w.show());
    ctx.say(BACK_SAY[S.diagGuess] || BACK_SAY.d42, 'The diagonal is 30√2, about 42.4.');
    await ctx.play(w.reveal('d42'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `Isosceles right triangle ($${D45}$, $${D45}$): legs $${La}$ and $${La}$, hypotenuse $${La}\\sqrt{2}$.`,
    `30°-60° right triangle: shorter leg $${La}$, longer leg $${La}\\sqrt{3}$, hypotenuse $2${La}$.`,
    'A square’s diagonal is $\\sqrt{2}$ times its side; an equilateral triangle’s altitude is $\\sqrt{3}/2$ times its side.',
  ];
  beat('takeaway', {
    learn: 'Keep this: legs $a$ and $a$ give a hypotenuse ${a\\sqrt{2}}\\text{;}$ with $30^\\circ$ and ${60^\\circ}\\text{,}$ the sides are ${a}\\text{,}$ $a\\sqrt{3}$ and ${2{a}}\\text{.}$',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'An isosceles right triangle with legs a has hypotenuse a√2; a 30°-60° right triangle with shorter leg a has longer leg a√3 and hypotenuse 2a; so a square’s diagonal is √2 times its side and an equilateral triangle’s altitude is √3/2 times its side.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.eq = S.opts = S.tab = S.tri = S.rowNums = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.7 }));
  });

  beat('teaser', {
    learn: 'Next: in 1895, someone patented a train that could ride right over another one on the same track. How long must its ramp car be?',
    teach: 'Next: the tangent ratio.',
    ask: 'How could one train ride over another, and how long must its ramp be?',
    answer: 'The next lesson finds the ramp car’s length with a new ratio, the tangent.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.keep = null;
    ctx.say();
    frameNow(ctx, ctx.narrow ? TRAIN.narrowBox : TRAIN.box);
    S.slide = 0;
    const gap = ctx.narrow ? 0 : TRAIN.gap;
    const shift = (sd) => () => sd * (gap + 2.2) * (1 - S.slide) * (ctx.narrow ? 0.4 : 1);
    const g = { stroke: K.muted, width: 2, z: 4 };
    const track = new PathMob(TRAIN.track, { stroke: K.muted, width: 1.5, z: 2 });
    const carMob = (pts, dx) => { const m = new PathMob(pts, Object.assign({ closed: true }, g)); m.addUpdater((mm) => { const d = dx(); mm.pts = pts.map((p) => [p[0] + d, p[1]]); }); return m; };
    const wheelMob = (p, dx) => { const m = new E.Dot(p, { r: 5, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 4 }); m.addUpdater((mm) => { mm.p = [p[0] + dx(), p[1]]; }); return m; };
    // on a phone each train is cut to two cars (the engine and a boxcar; the ramp car and a boxcar) so both fit, larger
    const L = ctx.narrow ? TRAIN.left.slice(1) : TRAIN.left, R = ctx.narrow ? TRAIN.right.slice(0, 2) : TRAIN.right;
    const left = [...L.map((c) => carMob(c, shift(-1))), ...TRAIN.wheels(L).map((p) => wheelMob(p, shift(-1)))];
    const right = [...R.map((c) => carMob(c, shift(1))), ...TRAIN.wheels(R).map((p) => wheelMob(p, shift(1)))];
    await ctx.play(Create(track, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(left, { runTime: 0.5 }), FadeIn(right, { runTime: 0.5 })]));
    await ctx.play(E.tween(S, { slide: 1 }, { runTime: 2 }));
    await ctx.play(Indicate(right[0], { scale: 1.15, runTime: 1 }));
  });

  root.LESSON = {
    title: 'Isosceles and 30-60 Right Triangles', beats,
    tint: [['a', K.gold, 'tex'], ['b', K.lav, 'tex'], ['c', K.peri, 'tex'],
      ['45^\\circ', K.teal, 'tex'], ['30^\\circ', K.teal, 'tex'], ['60^\\circ', K.pink, 'tex'],
      ['30 units', K.gold, 'text'], ['diagonal', K.peri, 'text']],
  };
})(window);
