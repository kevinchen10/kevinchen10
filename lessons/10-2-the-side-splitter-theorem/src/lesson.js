// "The Side-Splitter Theorem": the opening quote, then the beats, written for someone meeting the theorem for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse;
// the first real beat (johnstown) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by role, the same in every cut triangle: gold the top piece of the first side (DX, FT, AD, WI), pink its bottom piece
// (XA, TS, DB, IN), violet the top piece of the second side (DY, FI, AE, WD), teal its bottom piece (YM, IW, EC, DE in △WNE),
// lavender the parallel cut (XY, TI, DE in △ABC, ID); white letters, gray scenery and water. The learner's guess yellow, the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Poly, Dot, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const SP = root.SPLIT, FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const pt = (p) => (typeof p === 'function' ? p() : p);
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), vio = (s) => col(K.vio, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption; a proportion of four pieces is shown on screen in color instead)
  const PATTERNS = ['DX', 'XA', 'DY', 'YM', 'XY', 'FT', 'TS', 'FI', 'IW', 'TI', 'AD', 'DB', 'AE', 'EC', 'DE', 'WI', 'IN', 'WD', 'ID'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list.map(([p, c]) => [p, c, 'tex'])]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TV = (p) => [p, K.vio], TT = (p) => [p, K.teal], TL = (p) => [p, K.lav];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the equation column beside a figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 23, gap: ctx.narrow ? 6 : 10, width: 320 }, o));
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, { place: 'bottom', width });
  };
  const n2 = (v) => CH10.num(v, { dp: 2 });

  // ================================================================== the Johnstown flood (hook)
  beat('johnstown', {
    learn: 'In 1889 the dam above Johnstown, Pennsylvania, gave way. The flood that swept through the town killed over 2,300 people.',
    teach: 'Watch the valley and dam.',
    ask: 'What happened at Johnstown in 1889?',
    answer: 'A dam above the town broke, and the flood that swept through the valley killed more than 2,300 people.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    camNow(ctx, SP.VALLEY.box);
    S.valley = FIG.valley(ctx);
    await ctx.play(S.valley.draw());
    await ctx.wait(0.4);
    await ctx.play(S.valley.burst());
  });

  beat('safe', {
    learn: 'Dams today are designed with mathematics. Engineers must know how hard the water pushes. It pushes hardest deep down.',
    teach: 'Watch the water push on the dam.',
    ask: 'What must engineers know about the water behind a dam?',
    answer: 'How hard it pushes on the dam\'s face; the push is strongest near the bottom, where the water is deepest.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, SP.DAM.prismBox);
    S.water = FIG.water(ctx, { clear: ymClear });
    S.prism = FIG.prism(ctx);
    S.push = FIG.push(ctx);
    await ctx.play(AnimGroup([S.prism.show(1.2), S.water.show(1)]));
    await ctx.play(S.push.show());
  });

  // the dam's cut face: white at first; each piece takes its color when the lesson names it
  const damTri = (ctx) => FIG.cutTri(ctx, {
    top: SP.DAM.D, b1: SP.DAM.A, b2: SP.DAM.M, c1: SP.DAM.X, c2: SP.DAM.Y,
    names: { top: 'D', b1: 'A', b2: 'M', c1: 'X', c2: 'Y' },
    colors: { t1: K.text, d1: K.text, t2: K.text, d2: K.text },
  });
  // the hatching of the water stops short of the label on YM (its "?", later "200 m"), so the label never sits on a dashed line
  const ymClear = () => (S.dam && S.dam.seg.d2.label.scene ? S.dam.seg.d2.label : null);
  beat('section', {
    learn: 'Cut through the dam from top to bottom and look at the cut face: a triangle, △DAM. Its side $\\overline{AM}$ lies along the ground.',
    teach: 'Watch the dam\'s cut face become △DAM.',
    ask: 'What shape is the dam\'s cross section, and which side lies on the ground?',
    answer: 'A triangle, △DAM, with its side AM along the ground.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.prism.flatten(), fadeOf(S.push.mobs, 0.6), cam(ctx, SP.DAM.box, null, 1.2)]));
    const d = (S.dam = damTri(ctx));
    await ctx.play(d.showOutline(1));
    await ctx.play(fadeOf(S.prism.front, 0.3));
  });

  beat('level', {
    learn: 'Still water is level, and so is the ground. So the water line $XY$ is parallel to the ground $AM$: $XY \\parallel AM$.',
    teach: 'Watch the water line XY draw on.',
    ask: 'Why is the water line XY parallel to the ground AM?',
    answer: 'Still water is level, and so is the ground, so XY ∥ AM.',
  }, async (ctx) => {
    paint(ctx, [TL('XY')]);
    ctx.say();
    const d = S.dam;
    await ctx.play(d.showPoints(0.5));
    await ctx.play(AnimGroup([d.showCut(0.9), ShowPassingFlash(S.water.surface, { color: K.text, runTime: 0.9 })]));
    S.par = [FIG.chevrons(ctx, SP.DAM.Y, SP.DAM.X, 1), FIG.chevrons(ctx, SP.DAM.M, SP.DAM.A, 1)];
    await ctx.play(AnimGroup(S.par.map((c) => c.show())));
  });

  beat('contact', {
    learn: 'The water touches the dam\'s face from Y down to M. How hard it pushes depends on that wet length, $YM$.',
    teach: 'Watch the wet length YM light up.',
    ask: 'Which length of the dam does the water touch?',
    answer: 'YM, from the water line at Y down to the ground at M.',
  }, async (ctx) => {
    paint(ctx, [TT('YM')]);
    ctx.say();
    const s = S.dam.seg.d2;
    await ctx.play(E.Transform(s.line, { stroke: K.teal, width: 4 }, { runTime: 0.7 }));
    s.set({ color: K.teal, width: 4 }); // kept by every later set() on this piece (a label, say)
    await ctx.play(ShowPassingFlash(s.line, { color: K.teal, strokeWidth: 7, runTime: 1 }));
  });

  beat('numbers', {
    learn: 'On the dry side, $DX$ is 80 meters and $XA$ is 160 meters. Above the water, $DY$ is 100 meters. But $YM$ is under water.',
    teach: 'Read the three lengths on the dam.',
    ask: 'Which lengths of the dam can be measured, and which can\'t?',
    answer: 'DX = 80 m, XA = 160 m and DY = 100 m can be measured; YM is under water.',
  }, async (ctx) => {
    paint(ctx, [TG('DX'), TP('XA'), TV('DY')]);
    ctx.say();
    const d = S.dam;
    const steps = [['t1', '80\\text{ m}', K.gold], ['d1', '160\\text{ m}', K.pink], ['t2', '100\\text{ m}', K.vio]];
    for (const [k, tex, c] of steps) {
      d.seg[k].set({ label: tex, labelColor: c });
      await ctx.play(AnimGroup([E.Transform(d.seg[k].line, { stroke: c }, { runTime: 0.5 }), Write(d.seg[k].label, { runTime: 0.5 })]));
      d.seg[k].set({ color: c });
    }
    d.seg.d2.set({ label: '?', labelColor: K.teal, color: K.teal, width: 4 });
    await ctx.play(Write(d.seg.d2.label, { runTime: 0.5 }));
  });

  const YM_OPTS = [{ id: 'y180', text: '180 m' }, { id: 'y200', text: '200 m' }, { id: 'y128', text: '128 m' }];
  beat('ym-guess', {
    learn: 'How long is $YM$? Make a guess now; at the end of the lesson we\'ll find it for sure.',
    teach: 'Tap 180 m, 200 m or 128 m below.',
    ask: 'Guess: how long is YM?',
    answer: 'Held until the end: YM = 200 m, found with the Side-Splitter Theorem.',
  }, async (ctx) => {
    paint(ctx, [TT('YM')]);
    ctx.say();
    const w = (S.opts = options(ctx, YM_OPTS));
    await ctx.play(cam(ctx, SP.DAM.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.ymGuess = await ctx.ask(w, { default: 'y200' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    // point back at the "?" the guess is about; this also gives the saved answer a moment before Continue moves on
    await ctx.play(Indicate(S.dam.seg.d2.label, { runTime: 1.4 }));
    await ctx.wait(1.6);
  });

  // ================================================================== the simplest cut: a midsegment
  const SW = SP.SWF;
  beat('simplest', {
    learn: 'The water line $XY$ cuts the dam\'s triangle parallel to its base. Try the simplest such cut first, in a new triangle, △SWF.',
    teach: 'Watch the water line, then △SWF.',
    ask: 'How does the water line cut the dam\'s triangle?',
    answer: 'Straight across, parallel to the base AM. We study the simplest cut of that kind first, in a new triangle SWF.',
  }, async (ctx) => {
    paint(ctx, [TL('XY')]);
    ctx.say();
    const d = S.dam;
    await ctx.play(AnimGroup([S.opts.hide(), ShowPassingFlash(d.seg.cut.line, { color: K.lav, strokeWidth: 7, runTime: 1 }), ShowPassingFlash(d.seg.base.line, { color: K.text, strokeWidth: 6, runTime: 1 })]));
    await wipe(ctx);
    camNow(ctx, SW.box);
    const f = (S.swf = FIG.cutTri(ctx, {
      top: SW.F, b1: SW.S, b2: SW.W, c1: SW.T, c2: SW.I, names: { top: 'F', b1: 'S', b2: 'W', c1: 'T', c2: 'I' },
      colors: { t1: K.text, d1: K.text, t2: K.text, d2: K.text },
    }));
    await ctx.play(f.showOutline(1));
  });

  beat('midpoints', {
    learn: 'T and I are the midpoints of $\\overline{FS}$ and $\\overline{FW}$: the tick marks show the equal halves.',
    teach: 'Watch T and I mark the midpoints.',
    ask: 'Where are T and I, and what do the tick marks say?',
    answer: 'T is the midpoint of FS and I the midpoint of FW; matching ticks mark equal halves (FT = TS, FI = IW).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const f = S.swf;
    S.ticks = [CH5.ticks(ctx.scene, SW.F, SW.T, 1), CH5.ticks(ctx.scene, SW.T, SW.S, 1), CH5.ticks(ctx.scene, SW.F, SW.I, 2), CH5.ticks(ctx.scene, SW.I, SW.W, 2)];
    await ctx.play(f.showPoints(0.5));
    await ctx.play(LaggedStart(S.ticks.map((t) => t.show()), { lagRatio: 0.3 }));
  });

  beat('midsegment', {
    learn: '$TI$ joins two midpoints, so it is a *midsegment*. By the Midsegment Theorem it is parallel to the third side: $TI \\parallel SW$.',
    teach: 'Watch midsegment TI draw.',
    ask: 'What is TI, and how does it lie compared with SW?',
    answer: 'TI joins the midpoints of two sides, so it is a midsegment; by the Midsegment Theorem, TI ∥ SW.',
  }, async (ctx) => {
    paint(ctx, [TL('TI')]);
    ctx.say();
    await ctx.play(S.swf.showCut(0.9));
    S.par = [FIG.chevrons(ctx, SW.T, SW.I, 1), FIG.chevrons(ctx, SW.S, SW.W, 1)];
    await ctx.play(AnimGroup(S.par.map((c) => c.show())));
  });

  beat('pieces', {
    learn: 'T cuts side $\\overline{FS}$ into two pieces: $FT$ on top and $TS$ below. We compare them by dividing, top over bottom: the ratio $\\tfrac{FT}{TS}$.',
    teach: 'Watch the two pieces of FS light up.',
    ask: 'Into which two pieces does T cut FS, and how do we compare them?',
    answer: 'FT on top and TS below; we compare them by their ratio, FT/TS.',
  }, async (ctx) => {
    paint(ctx, [TG('FT'), TP('TS')]);
    ctx.say();
    const f = S.swf;
    await ctx.play(AnimGroup([E.Transform(f.seg.t1.line, { stroke: K.gold, width: 4 }, { runTime: 0.6 }), S.ticks[0].hide()]));
    await ctx.play(AnimGroup([E.Transform(f.seg.d1.line, { stroke: K.pink, width: 4 }, { runTime: 0.6 }), S.ticks[1].hide()]));
    S.ticks[0] = CH5.ticks(ctx.scene, SW.F, SW.T, 1, { color: K.gold });
    S.ticks[1] = CH5.ticks(ctx.scene, SW.T, SW.S, 1, { color: K.pink });
    await ctx.play(AnimGroup([S.ticks[0].show(), S.ticks[1].show()]));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, SW.box, eq.inset(), 0.8));
    await ctx.play(eq.add(`\\dfrac{${gold('FT')}}{${pink('TS')}}`, { id: 'p' }).anim);
  });

  const MID_OPTS = [{ id: 'r12', text: 'Both ½' }, { id: 'r1', text: 'Both 1' }, { id: 'r2', text: 'Both 2' }];
  const MID_SAY = {
    r1: { say: 'Right, both 1: each midpoint cuts its side into equal pieces, so top over bottom is 1. Both sides are cut in the same ratio.', tint: [] },
    r12: { say: '½ compares a piece with its whole side. Piece to piece, $FT = TS$, so $\\tfrac{FT}{TS} = 1$; the same goes for the other side.', tint: [TG('FT'), TP('TS')] },
    r2: { say: '$FT$ and $TS$ are equal halves, so $\\tfrac{FT}{TS} = 1$, not 2. The same holds on the other side: both ratios are 1.', tint: [TG('FT'), TP('TS')] },
  };
  beat('midsegment-ratio', {
    learn: 'I cuts $\\overline{FW}$ the same way, into $FI$ on top and $IW$ below. What are the two ratios, top piece over bottom piece?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are FT/TS and FI/IW?',
    answer: 'Both 1: a midpoint cuts its side into equal pieces. The two sides are cut in the same ratio.',
  }, async (ctx) => {
    paint(ctx, [TV('FI'), TT('IW')]);
    ctx.say();
    const f = S.swf;
    await ctx.play(AnimGroup([E.Transform(f.seg.t2.line, { stroke: K.vio, width: 4 }, { runTime: 0.6 }), E.Transform(f.seg.d2.line, { stroke: K.teal, width: 4 }, { runTime: 0.6 }), S.ticks[2].hide(), S.ticks[3].hide()]));
    S.ticks[2] = CH5.ticks(ctx.scene, SW.F, SW.I, 2, { color: K.vio });
    S.ticks[3] = CH5.ticks(ctx.scene, SW.I, SW.W, 2, { color: K.teal });
    const w = (S.opts = options(ctx, MID_OPTS));
    await ctx.play(AnimGroup([S.ticks[2].show(), S.ticks[3].show(), cam(ctx, SW.box, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r1' });
    const a = MID_SAY[g] || MID_SAY.r1;
    paint(ctx, a.tint);
    ctx.say(a.say, 'Both ratios are 1.');
    await ctx.play(w.reveal('r1'));
    await ctx.play(S.eqs.replace('p', `\\dfrac{${gold('FT')}}{${pink('TS')}} = 1 = \\dfrac{${vio('FI')}}{${teal('IW')}}`, { runTime: 1.2 }));
  });

  // ================================================================== any triangle, any parallel (live)
  const AB = SP.ABC;
  // the general triangle reads its top corner and its cut fraction from S.st, so drags and morphs move it live
  const Apt = () => [S.st.ax, S.st.ay];
  const cutNow = () => SP.cut(Apt(), AB.B, AB.C, S.st.t);
  const Dpt = () => cutNow().c1, Ept = () => cutNow().c2;
  const abcTri = (ctx) => FIG.cutTri(ctx, { top: Apt, b1: AB.B, b2: AB.C, c1: Dpt, c2: Ept, names: { top: 'A', b1: 'B', b2: 'C', c1: 'D', c2: 'E' } });
  const ratio = (p, q, r) => SP.dist(pt(p), pt(q)) / SP.dist(pt(q), pt(r));
  beat('general', {
    learn: 'Do other parallel lines cut both sides in the same ratio? Take any △ABC, with D on $\\overline{AB}$, E on $\\overline{AC}$ and $DE \\parallel BC$.',
    teach: 'Watch △ABC and DE draw on.',
    ask: 'What is drawn in △ABC?',
    answer: 'A segment DE parallel to the side BC, with D on AB and E on AC.',
  }, async (ctx) => {
    paint(ctx, [TL('DE')]);
    await wipe(ctx);
    ctx.say();
    S.st = { ax: AB.A[0], ay: AB.A[1], t: AB.t };
    camNow(ctx, AB.exploreBox);
    const f = (S.abc = abcTri(ctx));
    await ctx.play(f.showOutline(1));
    await ctx.play(f.showPoints(0.5));
    await ctx.play(f.showCut(0.8));
    S.par = [FIG.chevrons(ctx, Dpt, Ept, 1), FIG.chevrons(ctx, AB.B, AB.C, 1)];
    await ctx.play(AnimGroup(S.par.map((c) => c.show())));
  });

  // the three things to try in the explore, and the gray counter that lists what is left
  const TASKS = [['low', 'D near A'], ['high', 'D near B'], ['moved', 'move A']];
  const todo = (done) => { const left = TASKS.filter(([k]) => !done[k]).map(([, s]) => s); return left.length ? `to do: ${left.join(', ')}` : 'all three done'; };
  beat('other-cuts', {
    learn: 'Slide the white dot at D close to A, then close to B. Then drag the dot at A to reshape the triangle. Watch both ratios.',
    teach: 'Drag the white dots: first D, then A.',
    ask: 'As D slides and the triangle changes shape, how do AD/DB and AE/EC compare?',
    answer: 'They stay equal every time: a line parallel to BC cuts AB and AC in the same ratio.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const n = ctx.narrow;
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'b', tex: `\\dfrac{${gold('AD')}}{${pink('DB')}}`, value: () => ratio(Apt, Dpt, AB.B), dp: 2 },
      { id: 'c', tex: `\\dfrac{${vio('AE')}}{${teal('EC')}}`, value: () => ratio(Apt, Ept, AB.C), dp: 2 },
    ], { size: n ? 17 : 20 }));
    const done = { low: false, high: false, moved: false };
    S.counter = T(todo(done), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, AB.exploreBox, ins(ro.inset(), counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const proj = CH10.onSegment(Apt, AB.B, { t0: AB.tRange[0], t1: AB.tRange[1], snapT: 0.05 });
    const hD = (S.hD = CH10.handle(ctx.scene, Dpt(), { id: 'D', project: proj, valueText: (p) => `D at ${Math.round(proj.t(p) * 100)}% of the way from A to B` }));
    const hA = (S.hA = CH10.handle(ctx.scene, Apt(), { id: 'A', bounds: AB.aBounds, snap: 0.1, valueText: (p) => `A at ${CH10.num(p[0], { dp: 1 })}, ${CH10.num(p[1], { dp: 1 })}` }));
    const finish = () => {
      S.counter.setContent(todo(done));
      if (done.low && done.high && done.moved) {
        try { ctx.say('Wherever D is, and whatever the triangle\'s shape, the two ratios stay equal: the parallel cuts both sides in the same ratio.', 'The two ratios stay equal.'); } catch (e) { /* the beat has moved on */ }
      }
      ctx.store.st = Object.assign({}, S.st); ctx.store.done = Object.assign({}, done);
      ctx.poke();
    };
    hD.on('change', (v) => { S.st.t = proj.t(v.p); ctx.scene.requestRender(); });
    hD.on('release', () => { if (S.st.t <= 0.3 + 1e-9) done.low = true; if (S.st.t >= 0.7 - 1e-9) done.high = true; finish(); });
    hA.on('change', (v) => { S.st.ax = v.p[0]; S.st.ay = v.p[1]; ctx.scene.requestRender(); });
    hA.on('release', () => { if (SP.dist(Apt(), AB.A) >= 1 - 1e-9) done.moved = true; finish(); });
    if (ctx.rebuilding) {
      if (ctx.store.st) { Object.assign(S.st, ctx.store.st); hA.setDraft(Apt()); hD.setDraft(Dpt()); }
      if (ctx.store.done) Object.assign(done, ctx.store.done);
      S.counter.setContent(todo(done));
      hD.lock(); hA.lock();
      return;
    }
    await ctx.play(AnimGroup([hD.show(), hA.show()]));
    await ctx.explore({ done: () => done.low && done.high && done.moved, progress: () => TASKS.filter(([k]) => done[k]).length });
    hD.lock(); hA.lock();
    await moveOn(ctx);
  });

  const THM = { name: 'The Side-Splitter Theorem', text: () => `When a line parallel to a triangle's side meets the other two sides at two different points (not at their shared corner), it cuts them in the same ratio: $\\dfrac{${gold('AD')}}{${pink('DB')}} = \\dfrac{${vio('AE')}}{${teal('EC')}}$.` };
  beat('theorem', {
    learn: 'This is the *Side-Splitter Theorem*: a line parallel to a triangle\'s side cuts the other two sides in the same ratio.',
    teach: 'Read the Side-Splitter Theorem card.',
    ask: 'State the Side-Splitter Theorem.',
    answer: 'When DE is parallel to BC and meets AB and AC at points other than A, it cuts them in the same ratio: AD/DB = AE/EC.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.hD.mobs, S.hA.mobs, S.counter], 0.4)]));
    const c = (S.card = cardOf(ctx, THM.name, THM.text()));
    await ctx.play(cam(ctx, AB.exploreBox, ins(S.ro.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== the proof: need, idea, do
  // the proof's figure: the triangle back at its first shape, t = 0.4
  const settle = () => AnimGroup([E.tween(S.st, { ax: AB.A[0], ay: AB.A[1], t: AB.t }, { runTime: 1 })]);
  beat('need', {
    learn: 'But why must it always work? The pieces of $\\overline{AB}$ and of $\\overline{AC}$ lie on different sides. What could link the two sides?',
    teach: 'Read the question in gray.',
    ask: 'What do we need in order to prove AD/DB = AE/EC?',
    answer: 'Something that links lengths on AB with lengths on AC, two different sides.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), S.ro.hide(), settle()]));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, AB.box, eq.inset(), 0.8));
    await ctx.play(eq.add(gray(`\\dfrac{AD}{DB} = \\dfrac{AE}{EC}\\;?`), { id: 'q' }).anim);
    await ctx.play(AnimGroup([ShowPassingFlash(Line(AB.A, AB.B), { color: K.text, strokeWidth: 6, runTime: 1 }), ShowPassingFlash(Line(AB.A, AB.C), { color: K.text, strokeWidth: 6, runTime: 1 })]));
  });

  const ID = SP.IDEA;
  beat('areas-might', {
    learn: 'Areas might: a piece of a side can be a triangle\'s base. Look at two triangles with bases 2 and 3 on one line.',
    teach: 'Watch two triangles with bases 2 and 3.',
    ask: 'How could areas help to compare pieces of sides?',
    answer: 'A piece of a side can be the base of a triangle, and a triangle\'s area depends on its base.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.abcOn = [...S.abc.mobs(), ...S.par.flatMap((c) => c.mobs)].filter(hasKid);
    await ctx.play(fadeOf(S.abcOn, 0.6));
    S.idea = FIG.idea(ctx);
    camNow(ctx, ID.box, S.eqs.inset());
    await ctx.play(S.idea.showBases());
  });

  beat('shared-altitude', {
    learn: 'They share a top corner, and their bases lie on one line. So one perpendicular serves both: they share the altitude $h$.',
    teach: 'Watch the shared altitude h drop.',
    ask: 'Why do the two triangles have the same altitude?',
    answer: 'Their bases lie on one line and they share the top corner, so the perpendicular h from that corner to the line serves both.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.idea.showAlt());
  });

  const IDEA_OPTS = [{ id: 'ratio', text: 'Their ratio is 2/3' }, { id: 'same', text: 'They\'re equal' }, { id: 'cant', text: 'We can\'t tell without h' }];
  const IDEA_SAY = {
    ratio: 'Right: each area is ½ · base · altitude. Both share the ½ and h, so only the bases differ: the ratio is $\\tfrac{2}{3}$.',
    same: 'Sharing the altitude doesn\'t make the areas equal: ½ · 2 · h and ½ · 3 · h differ. Their ratio is $\\tfrac{2}{3}$.',
    cant: 'We can tell: ½ · 2 · h over ½ · 3 · h is $\\tfrac{2}{3}$, whatever h is. The ½ and the h cancel.',
  };
  beat('idea-guess', {
    learn: 'How do the areas of these two triangles compare?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Two triangles share an altitude h; their bases are 2 and 3. How do their areas compare?',
    answer: 'Their ratio is 2/3, the ratio of the bases: (½ · 2 · h)/(½ · 3 · h), and the ½ and h cancel.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, IDEA_OPTS));
    await ctx.play(cam(ctx, ID.box, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ratio' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.ratio, 'The areas are in the ratio 2/3.');
    await ctx.play(w.reveal('ratio'));
    await ctx.play(S.eqs.add(`\\dfrac{\\frac12\\cdot ${gold('2')}\\cdot h}{\\frac12\\cdot ${pink('3')}\\cdot h}`, { id: 'id' }).anim);
    await ctx.wait(0.3);
    await ctx.play(S.eqs.replace('id', `\\dfrac{${gold('2')}}{${pink('3')}}`, { runTime: 1.2 }));
  });

  // the proof figure's extra lines, made once the triangle is back at t = 0.4 (they are fixed)
  const ap = (k) => AB[k];
  beat('draw-be', {
    learn: 'Back to △ABC. Draw $\\overline{BE}$. △ADE and △DEB have bases $AD$ and $DB$ on one line, and share one altitude, $\\overline{EF}$, from E.',
    teach: 'Watch BE and the altitude EF draw on.',
    ask: 'Which altitude do △ADE and △DEB share, and why?',
    answer: 'EF, the perpendicular from E to line AB: both triangles have their bases, AD and DB, on that line and their top corner at E.',
  }, async (ctx) => {
    paint(ctx, [TG('AD'), TP('DB')]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.remove('id'), fadeOf(S.idea.mobs, 0.5)]));
    await ctx.play(cam(ctx, AB.box, S.eqs.inset(), 0.6));
    await ctx.play(FadeIn(S.abcOn, { runTime: 0.6 }));
    S.be = Line(ap('B'), ap('E'), { stroke: K.text, width: 2, z: 8 });
    S.fADE = FIG.region([ap('A'), ap('D'), ap('E')], K.muted, 0.48);
    S.fDEB = FIG.region([ap('D'), ap('E'), ap('B')], K.text, 0.12);
    S.ef = FIG.dashed(ap('E'), ap('F'));
    S.sqF = FIG.square(ctx, ap('F'), ap('A'), ap('E'));
    S.nF = FIG.name(ctx, ap('F'), 'F', () => Math.atan2(AB.F[1] - AB.E[1], AB.F[0] - AB.E[0]) + 0.35);
    await ctx.play(Create(S.be, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.fADE, { runTime: 0.6 }), FadeIn(S.fDEB, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(S.ef, { runTime: 0.8 }), S.sqF.show(), Write(S.nF, { runTime: 0.5 })]));
  });

  // the area lines of the proof, colored like the figure (areas white; pieces in their colors)
  const aT = (s) => `\\alpha\\triangle ${s}`;
  const big = (a, b, p, q, h) => `\\dfrac{${aT(a)}}{${aT(b)}} = \\dfrac{\\frac12\\cdot ${p}\\cdot ${h}}{\\frac12\\cdot ${q}\\cdot ${h}}`;
  const small = (a, b, p, q) => `\\dfrac{${aT(a)}}{${aT(b)}} = \\dfrac{${p}}{${q}}`;
  beat('ratio-1', {
    learn: '$\\alpha$△ADE stands for the area of △ADE. Each area is ½ · base · $EF$. Divide one by the other: the ½ and $EF$ cancel, leaving $\\tfrac{AD}{DB}$.',
    teach: 'Watch ½ and EF cancel.',
    ask: 'Why is α△ADE/α△DEB equal to AD/DB?',
    answer: 'α△ADE = ½ · AD · EF and α△DEB = ½ · DB · EF; dividing, the ½ and EF cancel.',
  }, async (ctx) => {
    paint(ctx, [TG('AD'), TP('DB')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.add(big('ADE', 'DEB', gold('AD'), pink('DB'), 'EF'), { id: 'r1' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('r1', small('ADE', 'DEB', gold('AD'), pink('DB')), { runTime: 1.3 }));
  });

  beat('draw-dc', {
    learn: 'Now draw $\\overline{DC}$. Triangles ADE and DEC have bases $AE$ and $EC$ on $\\overline{AC}$, and share the altitude $\\overline{DG}$, dropped from D.',
    teach: 'Watch DC and the altitude DG draw on.',
    ask: 'Which altitude do △ADE and △DEC share?',
    answer: 'DG, the perpendicular from D to line AC, where both bases AE and EC lie.',
  }, async (ctx) => {
    paint(ctx, [TV('AE'), TT('EC')]);
    ctx.say();
    await ctx.play(AnimGroup([E.Transform(S.be, { stroke: K.dim }, { runTime: 0.6 }), fadeOf([S.fDEB, S.ef, S.sqF.mobs, S.nF], 0.6)]));
    S.dc = Line(ap('D'), ap('C'), { stroke: K.text, width: 2, z: 8 });
    S.fDEC = FIG.region([ap('D'), ap('E'), ap('C')], K.text, 0.12);
    S.dg = FIG.dashed(ap('D'), ap('G'));
    S.sqG = FIG.square(ctx, ap('G'), ap('C'), ap('D'));
    S.nG = FIG.name(ctx, ap('G'), 'G', () => Math.atan2(AB.G[1] - AB.D[1], AB.G[0] - AB.D[0]) - 0.35);
    await ctx.play(Create(S.dc, { runTime: 0.8 }));
    await ctx.play(FadeIn(S.fDEC, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Create(S.dg, { runTime: 0.8 }), S.sqG.show(), Write(S.nG, { runTime: 0.5 })]));
  });

  beat('ratio-2', {
    learn: 'In the same way, the ½ and $DG$ cancel: the areas of △ADE and △DEC are in the ratio $\\tfrac{AE}{EC}$.',
    teach: 'Watch ½ and DG cancel.',
    ask: 'What is α△ADE/α△DEC?',
    answer: 'AE/EC: the areas are ½ · AE · DG and ½ · EC · DG, and the ½ and DG cancel.',
  }, async (ctx) => {
    paint(ctx, [TV('AE'), TT('EC')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.add(big('ADE', 'DEC', vio('AE'), teal('EC'), 'DG'), { id: 'r2' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('r2', small('ADE', 'DEC', vio('AE'), teal('EC')), { runTime: 1.3 }));
  });

  // what the proof still needs: the two lines differ only in their bottom areas
  beat('bridge-need', {
    learn: 'Both area lines start with α\u2060△ADE; only the bottoms differ: α\u2060△DEB and α\u2060△DEC. If those were equal, $\\tfrac{AD}{DB}$ would equal $\\tfrac{AE}{EC}$.',
    teach: 'Watch the two bottom areas light up.',
    ask: 'What would finish the proof?',
    answer: 'Knowing that α△DEB = α△DEC: then the two lines would have the same left side, so AD/DB would equal AE/EC.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.dg, S.sqG.mobs, S.nG, S.fADE], 0.5), E.Transform(S.be, { stroke: K.text }, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Indicate(S.eqs.line('r1'), { scale: 1.1, runTime: 0.8 }), Indicate(S.eqs.line('r2'), { scale: 1.1, runTime: 0.8 })]));
    await ctx.play(FadeIn(S.fDEB, { runTime: 0.6 }));
    const pulse = (m) => Succession([E.Transform(m, { fillOpacity: 0.34 }, { runTime: 0.5 }), E.Transform(m, { fillOpacity: 0.12 }, { runTime: 0.5 })]);
    await ctx.play(AnimGroup([pulse(S.fDEB), pulse(S.fDEC)]));
  });

  const BR_OPTS = [{ id: 'equal', text: 'They\'re equal' }, { id: 'deb', text: '△DEB is bigger' }, { id: 'dec', text: '△DEC is bigger' }];
  const BR_SAY = {
    equal: ['Right: equal. Watch why.', 'Equal. Watch why.'],
    deb: ['They look different, but their areas are equal. Watch why.', 'Equal. Watch why.'],
    dec: ['They look different, but their areas are equal. Watch why.', 'Equal. Watch why.'],
  };
  beat('bridge-guess', {
    learn: 'So compare △DEB and △DEC. Both stand on the base $\\overline{DE}$. How do their areas compare?',
    teach: 'Tap one of the three boxes below.',
    ask: '△DEB and △DEC share the base DE. How do their areas compare?',
    answer: 'They are equal: DE ∥ BC, so the altitudes BH and CI to line DE are equal (Equal Perpendiculars Theorem); same base, same altitude, so equal areas (Equal Areas Corollary).',
  }, async (ctx) => {
    paint(ctx, [TL('DE')]);
    ctx.say();
    const w = (S.opts = options(ctx, BR_OPTS));
    await ctx.play(cam(ctx, AB.bridgeBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    ctx.say(...(BR_SAY[g] || BR_SAY.equal));
    await ctx.play(w.reveal('equal'));
    // line DE runs on, dashed, and B and C each drop a perpendicular to it
    S.ext = FIG.dashed(ap('H'), ap('I'), { color: K.muted, width: 1.5 });
    S.bh = Line(ap('B'), ap('H'), { stroke: K.text, width: 2, z: 9 });
    S.ci = Line(ap('C'), ap('I'), { stroke: K.text, width: 2, z: 9 });
    const u = ctx.uiScale, sz = ctx.narrow ? 16 : 18;
    S.l36 = [FIG.halo(new Label('3.6', { at: [AB.H[0], (AB.H[1] + AB.B[1]) / 2], align: 'right', dx: -8 * u, size: sz, color: K.text, z: 20 })),
      FIG.halo(new Label('3.6', { at: [AB.I[0], (AB.I[1] + AB.C[1]) / 2], align: 'left', dx: 8 * u, size: sz, color: K.text, z: 20 }))];
    S.sqH = FIG.square(ctx, ap('H'), ap('B'), ap('E'));
    S.sqI = FIG.square(ctx, ap('I'), ap('C'), ap('D'));
    S.nH = FIG.name(ctx, ap('H'), 'H', () => Math.PI * 0.75);
    S.nI = FIG.name(ctx, ap('I'), 'I', () => Math.PI * 0.25);
    await ctx.play(Create(S.ext, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(S.bh, { runTime: 0.7 }), Create(S.ci, { runTime: 0.7 }), S.sqH.show(), S.sqI.show(), Write(S.nH, { runTime: 0.5 }), Write(S.nI, { runTime: 0.5 })]));
    await ctx.play(AnimGroup(S.l36.map((m) => Write(m, { runTime: 0.5 }))));
    ctx.say('Since $DE \\parallel BC$, B and C are equally far from line $DE$: BH = CI, by the Equal Perpendiculars Theorem.', 'BH = CI, since DE ∥ BC.');
    // a gray corner P slides from B to C along BC: the triangle DEP keeps its area all the way
    const gp = { s: 0 }, P = () => SP.lerp(AB.B, AB.C, gp.s);
    const ghost = Poly([AB.D, AB.E, P()], { closed: true, stroke: K.muted, width: 1.5, dash: '5 4', z: 7 });
    ghost.addUpdater(() => { ghost.pts = [AB.D, AB.E, P()]; });
    const dot = new Dot(P(), { r: 4, style: { fill: K.muted, stroke: 'none', width: 0 }, z: 16 });
    dot.addUpdater((m) => { m.p = P(); });
    const area = FIG.halo(new Label(`\\alpha = ${CH10.num(AB.DEB, { dp: 1, tex: true })}`, { at: P, valign: 'top', dy: 8 * u, size: ctx.narrow ? 14 : 16, color: K.muted, z: 20 }));
    S.ghost = [ghost, dot, area];
    if (!ctx.rebuilding) {
      await ctx.play(AnimGroup([FadeIn(ghost, { runTime: 0.4 }), FadeIn(dot, { runTime: 0.4 }), FadeIn(area, { runTime: 0.4 })]));
      await ctx.play(E.tween(gp, { s: 1 }, { runTime: 2.6 }));
      await ctx.play(fadeOf(S.ghost, 0.4));
    }
    ctx.say('Same base $DE$, same altitude BH = CI: equal areas, by the Equal Areas Corollary.', 'Equal areas: BH = CI.');
    await ctx.play(S.eqs.add(`${aT('DEB')} = ${aT('DEC')}`, { id: 'br' }).anim);
  });

  beat('substitute', {
    learn: 'Equals can replace equals (the substitution property). So in the line ending in $\\tfrac{AE}{EC}$, α\u2060△DEB takes the place of α\u2060△DEC.',
    teach: 'Watch α△DEB take α△DEC\'s place.',
    ask: 'What changes in the line ending in AE/EC, and why may we change it?',
    answer: 'α△DEC becomes α△DEB, since the two areas are equal: α△ADE/α△DEB = AE/EC.',
  }, async (ctx) => {
    paint(ctx, [TV('AE'), TT('EC')]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.l36], 0.4)]));
    await ctx.play(S.eqs.replace('r2', small('ADE', 'DEB', vio('AE'), teal('EC')), {
      extra: ['br'], key: [[aT('DEC'), null], [null, aT('DEB')]], runTime: 1.4,
    }));
  });

  beat('chain', {
    learn: 'Now both lines say what α\u2060△ADE over α\u2060△DEB equals, so their right sides are equal to each other. That proves the theorem.',
    teach: 'Watch two equations merge.',
    ask: 'How do the two lines give AD/DB = AE/EC?',
    answer: 'Both right sides equal the same ratio of areas, α△ADE/α△DEB, so they equal each other (the transitive property).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([eq.remove('q'), eq.remove('br')]));
    await ctx.play(eq.merge(['r1', 'r2'], `\\dfrac{${gold('AD')}}{${pink('DB')}} = \\dfrac{${vio('AE')}}{${teal('EC')}}`, { id: 'th', runTime: 1.4 }));
    await ctx.play(Indicate(eq.line('th'), { scale: 1.12, runTime: 0.8 }));
  });

  // ================================================================== the corollary
  const COR_OPTS = [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No' }, { id: 'mid', text: 'Only for a midsegment' }];
  const COR_SAY = {
    yes: 'Yes: wherever $DE$ is, $\\tfrac{AD}{AB}$ and $\\tfrac{AE}{AC}$ stay equal, as the readout shows while D slides.',
    mid: 'Not only for a midsegment: wherever D slides, $\\tfrac{AD}{AB}$ and $\\tfrac{AE}{AC}$ stay equal, as the readout shows.',
    no: 'Watch the readout: as D slides, $\\tfrac{AD}{AB}$ and $\\tfrac{AE}{AC}$ stay equal at every position.',
  };
  beat('corollary-guess', {
    learn: 'Each top piece is part of a whole side. Is $\\tfrac{AD}{AB}$, top piece over whole side, equal to $\\tfrac{AE}{AC}$?',
    teach: 'Tap one of the three boxes below.',
    ask: 'With DE ∥ BC, is AD/AB = AE/AC?',
    answer: 'Yes, always: for every position of the parallel DE, AD/AB and AE/AC are equal.',
  }, async (ctx) => {
    paint(ctx, [TG('AD'), TV('AE')]);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf([S.be, S.dc, S.fDEB, S.fDEC, S.ext, S.bh, S.ci, S.sqH.mobs, S.sqI.mobs, S.nH, S.nI, S.ghost], 0.6)]));
    await ctx.play(cam(ctx, AB.box, null, 0.6));
    await ctx.play(AnimGroup([ShowPassingFlash(Line(AB.A, AB.B), { color: K.text, strokeWidth: 6, runTime: 1 }), ShowPassingFlash(Line(AB.A, AB.C), { color: K.text, strokeWidth: 6, runTime: 1 })]));
    const w = (S.opts = options(ctx, COR_OPTS));
    await ctx.play(cam(ctx, AB.box, { bottom: w.inset().bottom }, 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    await ctx.play(w.reveal('yes'));
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'b', tex: `\\dfrac{${gold('AD')}}{AB}`, value: () => SP.dist(Apt(), Dpt()) / SP.dist(Apt(), AB.B), dp: 2 },
      { id: 'c', tex: `\\dfrac{${vio('AE')}}{AC}`, value: () => SP.dist(Apt(), Ept()) / SP.dist(Apt(), AB.C), dp: 2 },
    ], { size: ctx.narrow ? 17 : 20 }));
    await ctx.play(AnimGroup([cam(ctx, AB.box, ins(ro.inset(), { bottom: w.inset().bottom }), 0.6), ro.show()]));
    paint(ctx, [TG('AD'), TV('AE'), TL('DE')]);
    ctx.say(COR_SAY[g] || COR_SAY.yes, 'AD/AB = AE/AC for every DE.');
    if (!ctx.rebuilding) {
      await ctx.play(Succession([E.tween(S.st, { t: 0.2 }, { runTime: 1.2 }), E.tween(S.st, { t: 0.8 }, { runTime: 2 }), E.tween(S.st, { t: AB.t }, { runTime: 1.2 })]));
    }
  });

  const COR = { name: 'Side-Splitter Corollary', text: 'When a line parallel to a triangle\'s side meets the other two sides at two different points (not at their shared corner), the pieces it cuts off are proportional to the whole sides.' };
  beat('corollary', {
    learn: 'This is the *Side-Splitter Corollary*: the pieces cut off are proportional to the whole sides. Bottom pieces too: ${\\tfrac{DB}{AB} = \\tfrac{EC}{AC}}\\text{.}$',
    teach: 'Read the Side-Splitter Corollary card.',
    ask: 'State the Side-Splitter Corollary.',
    answer: 'A line parallel to one side that meets the other two sides at two different points (not at A) cuts off pieces proportional to the whole sides: AD/AB = AE/AC and DB/AB = EC/AC.',
  }, async (ctx) => {
    paint(ctx, [TP('DB'), TT('EC')]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.ro.hide()]));
    const eq = (S.eqs = eqsOf(ctx));
    const c = (S.card = cardOf(ctx, COR.name, COR.text));
    await ctx.play(cam(ctx, AB.box, ins(eq.inset(), c.inset()), 0.6));
    await ctx.play(c.show());
    await ctx.play(eq.add(`\\dfrac{${gold('AD')}}{AB} = \\dfrac{${vio('AE')}}{AC}`, { id: 'c1' }).anim);
    await ctx.play(eq.add(`\\dfrac{${pink('DB')}}{AB} = \\dfrac{${teal('EC')}}{AC}`, { id: 'c2' }).anim);
  });

  // ================================================================== your turn: △WNE
  const WN = SP.WNE;
  beat('wne', {
    learn: 'A new triangle, △WNE, with $ID \\parallel NE$. On its sides, $WI$ is 12, $WD$ is 18 and $DE$ is 24.',
    teach: 'Read the three lengths on △WNE.',
    ask: 'What is given in △WNE?',
    answer: 'ID ∥ NE, with WI = 12, WD = 18 and DE = 24; IN is unknown.',
  }, async (ctx) => {
    paint(ctx, [TG('WI'), TV('WD'), TT('DE')]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WN.box);
    const f = (S.wne = FIG.cutTri(ctx, {
      top: WN.W, b1: WN.N, b2: WN.E, c1: WN.I, c2: WN.D, names: { top: 'W', b1: 'N', b2: 'E', c1: 'I', c2: 'D' },
      labels: { t1: '12', d1: '?', t2: '18', d2: '24' },
    }));
    await ctx.play(f.showOutline(1));
    await ctx.play(AnimGroup([f.showPoints(0.5), f.showCut(0.8)]));
    S.par = [FIG.chevrons(ctx, WN.I, WN.D, 1), FIG.chevrons(ctx, WN.N, WN.E, 1)];
    await ctx.play(AnimGroup(S.par.map((c) => c.show())));
    await ctx.play(LaggedStart([f.showLabels(['t1']), f.showLabels(['t2']), f.showLabels(['d2']), f.showLabels(['d1'])], { lagRatio: 0.5 }));
  });

  const YT_OPTS = [{ id: 'n9', text: '9' }, { id: 'n16', text: '16' }, { id: 'n18', text: '18' }];
  const YT_SAY = {
    n16: 'Right, 16. Top over bottom on both sides: $\\tfrac{12}{IN} = \\tfrac{18}{24}$, so 18 · $IN$ = 12 · 24 = 288, and ${IN = 16}\\text{.}$',
    n9: '9 comes from $\\tfrac{12}{IN} = \\tfrac{24}{18}$: top over bottom on one side, but bottom over top on the other. That pairs the pieces wrongly.',
    n18: '18 adds the same 6 that $DE$ adds to $WD$. But the sides are cut in the same ratio, not by the same difference: $IN$ = 16.',
  };
  beat('your-turn', {
    learn: 'Your turn: use the Side-Splitter Theorem to find $IN$.',
    teach: 'Tap 9, 16 or 18 below.',
    ask: 'In △WNE with ID ∥ NE, WI = 12, WD = 18 and DE = 24. Find IN.',
    answer: '16: WI/IN = WD/DE gives 12/IN = 18/24, so 18 · IN = 288 and IN = 16.',
  }, async (ctx) => {
    paint(ctx, [TP('IN')]);
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, WN.box, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n16' });
    if (g === 'n18') paint(ctx, [TP('IN'), TT('DE'), TV('WD')]);
    ctx.say(YT_SAY[g] || YT_SAY.n16, 'IN = 16.');
    await ctx.play(w.reveal('n16'));
    await ctx.play(eq.add(`\\dfrac{${gold('12')}}{${pink('IN')}} = \\dfrac{${vio('18')}}{${teal('24')}}`, { id: 'y1' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('y1', `${vio('18')}\\cdot ${pink('IN')} = ${gold('12')}\\cdot ${teal('24')}`, { runTime: 1.3 }));
    await ctx.play(eq.add(`${pink('IN')} = ${pink('16')}`, { id: 'y2' }).anim);
    const sg = S.wne.seg.d1;
    await ctx.play(FadeOut(sg.label, { runTime: 0.3 }));
    sg.set({ label: '16' });
    await ctx.play(Write(sg.label, { runTime: 0.5 }));
  });

  beat('your-turn-why', {
    learn: 'Pair the pieces the same way on both sides: top over bottom equals top over bottom. Flip just one side and you get 9.',
    teach: 'Watch the matching pieces pair up.',
    ask: 'Why is 12/IN = 24/18 wrong?',
    answer: 'It puts the top piece over the bottom on one side but the bottom over the top on the other; the pieces must pair the same way on both sides.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const f = S.wne, eq = S.eqs;
    await ctx.play(S.opts.hide());
    const glow = (keys) => AnimGroup(keys.flatMap((k) => [ShowPassingFlash(f.seg[k].line, { color: f.seg[k].line.style.stroke, strokeWidth: 8, runTime: 0.9 }), Indicate(f.seg[k].label, { scale: 1.4, runTime: 0.9 })]));
    await ctx.play(glow(['t1', 't2']));
    await ctx.play(glow(['d1', 'd2']));
    await ctx.play(eq.add(gray('\\dfrac{12}{IN} = \\dfrac{24}{18}'), { id: 'y3' }).anim);
    await ctx.play(eq.strike('y3'));
  });

  // ================================================================== back to the dam (hook resolved)
  const DM = SP.DAM;
  beat('resolve', {
    learn: 'Back to the dam: $XY \\parallel AM$, so by the Side-Splitter Theorem the sides are cut in the same ratio: ${\\tfrac{80}{160} = \\tfrac{100}{YM}}\\text{.}$',
    teach: 'Read the dam\'s proportion.',
    ask: 'Which proportion does the Side-Splitter Theorem give for the dam?',
    answer: 'DX/XA = DY/YM, that is, 80/160 = 100/YM.',
  }, async (ctx) => {
    paint(ctx, [TL('XY'), TT('YM')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, DM.box, eq.inset());
    S.water = FIG.water(ctx, { clear: ymClear });
    const d = (S.dam = FIG.cutTri(ctx, {
      top: DM.D, b1: DM.A, b2: DM.M, c1: DM.X, c2: DM.Y, names: { top: 'D', b1: 'A', b2: 'M', c1: 'X', c2: 'Y' },
      labels: { t1: '80\\text{ m}', d1: '160\\text{ m}', t2: '100\\text{ m}', d2: '?' },
    }));
    d.seg.d2.set({ width: 4 });
    await ctx.play(AnimGroup([S.water.show(0.8), d.showOutline(1)]));
    await ctx.play(AnimGroup([d.showPoints(0.4), d.showCut(0.6), d.showLabels(['t1', 'd1', 't2', 'd2'])]));
    S.par = [FIG.chevrons(ctx, DM.Y, DM.X, 1), FIG.chevrons(ctx, DM.M, DM.A, 1)];
    await ctx.play(AnimGroup(S.par.map((c) => c.show())));
    await ctx.play(eq.add(`\\dfrac{${gold('DX')}}{${pink('XA')}} = \\dfrac{${vio('DY')}}{${teal('YM')}}`, { id: 'd1' }).anim);
    await ctx.play(eq.add(`\\dfrac{${gold('80')}}{${pink('160')}} = \\dfrac{${vio('100')}}{${teal('YM')}}`, { id: 'd2' }).anim);
  });

  beat('resolve-solve', {
    learn: 'By the Means-Extremes Property, 80 · $YM$ = 160 · 100 = 16,000, so $YM$ = 200: the water covers 200 meters of the face.',
    teach: 'Watch the proportion become YM = 200.',
    ask: 'Solve 80/160 = 100/YM.',
    answer: 'The Means-Extremes Property gives 80 · YM = 160 · 100 = 16,000, so YM = 200 m.',
  }, async (ctx) => {
    paint(ctx, [TT('YM')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.replace('d2', `${gold('80')}\\cdot ${teal('YM')} = ${pink('160')}\\cdot ${vio('100')}`, { runTime: 1.4 }));
    await ctx.play(eq.add(`${teal('YM')} = ${teal('200')}`, { id: 'd3' }).anim);
    const sg = S.dam.seg.d2;
    await ctx.play(FadeOut(sg.label, { runTime: 0.3 }));
    sg.set({ label: '200\\text{ m}' });
    await ctx.play(Write(sg.label, { runTime: 0.6 }));
  });

  const BACK_SAY = {
    y200: 'You guessed 200 meters: right! The parallel water line cuts both sides of the dam in the same ratio, $\\tfrac{1}{2}$.',
    y180: '180 adds the same 20 that $DY$ adds to $DX$. But the sides are cut in the same ratio, not by the same difference: $YM$ = 200.',
    y128: '128 pairs the pieces the wrong way: $\\tfrac{100}{160} = \\tfrac{80}{YM}$. Top over bottom on both sides gives 200.',
  };
  beat('guess-back', {
    learn: 'Here is the guess you saved at the start, beside the answer we found: $YM$ = 200 meters.',
    teach: 'Compare your saved guess with 200 m.',
    ask: 'How did your guess for YM compare with 200 m?',
    answer: 'YM = 200 m. 180 m keeps the same difference instead of the same ratio; 128 m pairs the pieces wrongly.',
  }, async (ctx) => {
    paint(ctx, [TT('YM')]);
    ctx.say();
    const w = (S.opts = options(ctx, YM_OPTS));
    w.setDraft(S.ymGuess); w.lock();
    await ctx.play(cam(ctx, DM.box, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    if (S.ymGuess === 'y180') paint(ctx, [TT('YM'), TV('DY'), TG('DX')]);
    ctx.say(BACK_SAY[S.ymGuess] || BACK_SAY.y200, 'YM = 200 m.');
    await ctx.play(w.reveal('y200'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `\\text{Side-Splitter Theorem: } ${lav('DE')} \\parallel BC \\text{ gives } \\dfrac{${gold('AD')}}{${pink('DB')}} = \\dfrac{${vio('AE')}}{${teal('EC')}}`,
    `\\text{Side-Splitter Corollary: } \\dfrac{${gold('AD')}}{AB} = \\dfrac{${vio('AE')}}{AC}`,
    '\\text{Pair top with top and bottom with bottom: never flip one side}',
  ];
  // on a phone the long lines break in two
  const KEEP_NARROW = [
    `\\begin{aligned}&\\text{Side-Splitter Theorem:}\\\\ &${lav('DE')} \\parallel BC \\text{ gives } \\dfrac{${gold('AD')}}{${pink('DB')}} = \\dfrac{${vio('AE')}}{${teal('EC')}}\\end{aligned}`,
    `\\begin{aligned}&\\text{Side-Splitter Corollary:}\\\\ &\\dfrac{${gold('AD')}}{AB} = \\dfrac{${vio('AE')}}{AC}\\end{aligned}`,
    '\\begin{aligned}&\\text{Pair top with top and bottom}\\\\ &\\text{with bottom: never flip one side}\\end{aligned}',
  ];
  beat('takeaway', {
    learn: 'Keep this: a line parallel to a triangle\'s side cuts the other two sides in the same ratio; pieces over whole sides match too.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The Side-Splitter Theorem (DE ∥ BC gives AD/DB = AE/EC), its corollary (AD/AB = AE/AC), and pairing top with top and bottom with bottom.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 760 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 19 : 25;
    const keep = n ? KEEP_NARROW : KEEP;
    const sizes = keep.map((s) => { const m = W.measure(s, { tex: true, size: base * u }); return m.w > width - numW ? base * (width - numW) / m.w : base; });
    const hs = keep.map((s, k) => W.measure(s, { tex: true, size: sizes[k] * u }).h);
    const gap = (n ? 16 : 20) * u;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (keep.length - 1);
    let y = Math.max(i.top + 10 * u, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = keep.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y + hs[k] / 2], { align: 'left', size: base - 2, color: K.muted }),
        new Label(s, { space: 'hud', at: [left + numW, y + hs[k] / 2], align: 'left', size: sizes[k], color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a photo blown up to the size of a poster. What makes two pictures exactly the same shape?',
    teach: 'Next: Similar Polygons',
    ask: 'When is an enlarged picture exactly the same shape as the original?',
    answer: 'The next lesson defines similar polygons: corresponding angles equal and corresponding sides proportional.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const P = (S.poster = FIG.poster(ctx));
    camNow(ctx, P.box);
    await ctx.play(P.show());
    await ctx.play(P.grow());
  });

  root.LESSON = { title: 'The Side-Splitter Theorem', beats, tint: [] };
})(window);
