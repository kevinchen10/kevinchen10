// "The Ruler Postulate": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (mouth) resets it, so replaying
// the beats up to any step always rebuilds the same picture.
// Colors: coordinates teal, distances gold, the ruler's own numbers grey, points and people white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const R = root.RUL;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', dist: '#f0ac5f' };
  const fmt = NL.fmt;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);   // a coordinate
  const di = (s) => tc(K.dist, s);    // a distance
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  // a label hung under a world point, `dy` px below it
  const under = (tex, x, dy, o = {}) => new Label(tex, Object.assign({ at: [x, 0], dy, size: 20, z: 30 }, o));
  const tex = (n) => String(n).replace('-', '−');

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = [];
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out the temporary mobs, the answer boxes of the last guess and anything else passed in
  async function clearDyn(ctx, runTime = 0.6, extra = []) {
    const list = [...S.dyn.splice(0).filter((m) => m.scene), ...extra.filter((m) => m && m.scene)];
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (list.length || boxes) await ctx.play(AnimGroup([list.length ? FadeOut(list, { runTime }) : null, boxes].filter(Boolean)));
  }
  // the numbers a ruler or number line prints, found by value
  const numLabels = (nl, cs) => cs.map((c) => nl.mobs.find((m) => m instanceof Label && m.content === fmt(c))).filter(Boolean);
  const tint = (nl, cs, color, runTime = 0.6) => Transform(numLabels(nl, cs), { color }, { runTime });

  // The camera region for a picture that has `top`/`bot` world units above/below the line and `topPx`/`botPx` screen pixels of
  // labels around it, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, a text block).
  function fit(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = o.pad ?? (ctx.narrow ? 12 : 24), ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad;
    const bh = ctx.size.h - i.top - i.bottom - (ex.top || 0) - (ex.bottom || 0) - 2 * pad;
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui, wh = (o.top || 0) + (o.bot || 0);
    let s = bw / (o.x1 - o.x0);
    if (wh > 0) s = Math.min(s, (bh - tp - bp) / wh);
    else s = Math.min(s, (bh - tp - bp) / 0.01);
    return [o.x0, -((o.bot || 0) + bp / s), o.x1, (o.top || 0) + tp / s];
  }
  const HOOK = { x0: -0.9, x1: 12.9, top: 5.6, bot: 0.9, topPx: 0, botPx: 100 };
  // the hook scene is cropped a little on a phone so the dog is as large as it can be
  const hookSpec = (ctx, ins) => Object.assign({}, HOOK, ctx.narrow ? { x0: -0.3, x1: 12.5, bot: hookBand(ctx) } : {}, { ins });
  // set or animate the camera for a spec (the spec's own extra insets go to the camera too, so the picture centers in the free part)
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: o.pad ?? (ctx.narrow ? 12 : 24) }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fit(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fit(ctx, o), camOpts(ctx, o, extra));
  // the free rows at the bottom-left of the stage, for counters and the stack of sums
  const rowY = (ctx, k) => ctx.size.h - ctx.insets.bottom - (14 + 27 * k) * ctx.uiScale;
  const rowX = (ctx) => ctx.insets.left + 8;

  // a phone shows the hook ruler small, so its band is drawn thicker (a finger can grab it) and it labels every third inch
  const hookBand = (ctx) => (ctx.narrow ? 1.4 : 0.9);
  const ruler12 = (ctx, id = 'ruler') => NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: [0, 12], ticks: ctx.narrow ? { every: 1, label: 3, minor: 0 } : { every: 1, label: 1, minor: 0.5 }, band: hookBand(ctx), id });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ markWrong: false, size: ctx.narrow ? 15 : 17 }, o));

  // a number line with no art: white line, ticks every unit, named points
  const flashBars = async (ctx, nl, cs, step = 1) => {
    const bars = [];
    for (const c of cs) {
      const b = nl.bar(c, c + step, { color: K.dist, width: 7 });
      bars.push(b);
      await ctx.play(Create(b, { runTime: 0.3 }));
    }
    await ctx.wait(0.15);
    await ctx.play(FadeOut(bars, { runTime: 0.6 }));
  };

  // ---------------------------------------------------------------- 2 mouth
  beat('mouth', {
    learn: 'Her homework needs a ruler, so a girl holds one to her dog’s open mouth. Its lips line up with the 6 and the 9.',
    teach: 'Measuring a dog’s mouth.',
    ask: 'What should she write down for the size of the mouth?',
    answer: 'Its width. The two numbers alone don’t say it; the next step finds it.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, hookSpec(ctx));
    S.nl = ruler12(ctx);
    S.girl = R.girl(); S.dog = R.dog();
    S.art = [...S.girl, ...S.dog];
    await ctx.play(LaggedStart(S.girl.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.1 }));
    await ctx.play(LaggedStart(S.dog.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.08 }));
    await ctx.play(S.nl.show());
    S.lips = [6, 9].map((c) => new Dot([c, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 40 }));
    await ctx.play(LaggedStart(S.lips.map((d) => FadeIn(d, { runTime: 0.5 })), { lagRatio: 0.4 }));
    S.nums = numLabels(S.nl, [6, 9]);
    await ctx.play(AnimGroup([Transform(S.nums, { color: K.coord }, { runTime: 0.6 }), Indicate(S.nums, { scale: 1.6, runTime: 1 })]));
  });

  // ---------------------------------------------------------------- 3 how-wide
  beat('how-wide', {
    learn: 'She isn’t sure how to write it down. How wide is the dog’s mouth? Tap your answer.',
    teach: 'Tap the width of the mouth.',
    ask: 'How wide is the mouth?',
    answer: '3 inches: 9 − 6 = 3.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'three', text: '3 inches' }, { id: 'nine', text: '9 inches' }, { id: 'fifteen', text: '15 inches' }]));
    S.A = S.nl.point('A', { x: 6 }, { coord: true });
    S.B = S.nl.point('B', { x: 9 }, { coord: true });
    await ctx.play(AnimGroup([
      Transform(S.art, { opacity: 0.2 }, { runTime: 0.9 }),
      Transform(S.nums, { color: K.muted }, { runTime: 0.6 }),
      FadeOut(S.lips, { runTime: 0.5 }),
      cam(ctx, hookSpec(ctx, w.inset()), { runTime: 1 }),
    ]));
    await ctx.play(AnimGroup([S.A.show(), S.B.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'three' });
    ctx.say(g === 'three'
      ? '3 inches: from 6 to 9 is three one-inch gaps. The 9 only says where one lip is, not how far apart they are.'
      : '3 inches: from 6 to 9 is three one-inch gaps. 9 only says where one lip sits; 15 adds the two positions.', 'From 6 to 9.');
    await ctx.play(w.reveal('three'));
    S.brace = S.nl.brace(S.A, S.B, { side: 'below', label: (a, b) => `${co(fmt(b))}-${co(fmt(a))}=${di(fmt(b - a))}` });
    await ctx.play(S.brace.show());
    await flashBars(ctx, S.nl, [6, 7, 8]);
  });

  // ---------------------------------------------------------------- 4 slide
  beat('slide', {
    learn: 'The ruler could sit anywhere. Drag it left or right and watch the two numbers. Try three different places.',
    teach: 'Drag the ruler to three places.',
    ask: 'What changes when the ruler moves, and what doesn’t?',
    answer: 'The two numbers change (6 and 9, then 4 and 7, and so on); their difference, the width, stays 3.',
  }, async (ctx) => {
    const st = ctx.store;
    st.places = st.places || [];
    ctx.say();
    const gone = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([gone, cam(ctx, hookSpec(ctx), { runTime: 1 })].filter(Boolean)));
    if (st.at !== undefined) S.nl.set({ at: st.at });
    const count = dyn(T(`places ${st.places.length} of 3`, [rowX(ctx), rowY(ctx, 0)], { align: 'left' }));
    const [x0, x1] = [-0.3, 12.3];
    const pulse = Poly([[x0, 0], [x1, 0], [x1, -hookBand(ctx)], [x0, -hookBand(ctx)]], { closed: true, stroke: K.text, width: 3, z: 12 });
    const first = !st.places.length;
    await ctx.play(FadeIn(count, { runTime: first ? 0.6 : 0.1 }), first ? FadeIn(pulse, { runTime: 0.4 }) : null);
    if (first) await ctx.play(FadeOut(pulse, { runTime: 0.6 }));
    const tell = (at) => {
      const n = st.places.length, left = 3 - n;
      count.setContent(`places ${Math.min(n, 3)} of 3`);
      try {
        if (n >= 3) ctx.say('Three places, and the width never changed. Tap the arrow to continue.', 'Three places. Continue.');
        else ctx.say(`Now ${tex(6 - at)} and ${tex(9 - at)}: still 3 apart. ${left} more to go.`, `Drag it ${left} more ${left === 1 ? 'time' : 'times'}.`);
      } catch (e) { /* the beat changed */ }
    };
    const place = (at) => {
      st.at = at;
      if (at === 0 || st.places.includes(at)) {
        try { ctx.say(at === 0 ? 'Back at the start. Try a new place.' : 'You have been there. Try a new place.', 'Try a new place.'); } catch (e) { /* ignore */ }
        return;
      }
      st.places.push(at);
      tell(at);
      ctx.poke();
    };
    const r = S.nl.ruler({ snap: 1, bounds: [-3, 6], label: 'Ruler: drag it sideways', onRelease: (s) => place(s.at) });
    // the ruler's own drag does not ask for a redraw, so every move asks for one here
    r.on(() => { ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { r.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const at of [2, -2, 3]) { S.nl.set({ at }); place(at); } },
    });
    r.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ---------------------------------------------------------------- 5 coordinate
  beat('coordinate', {
    learn: 'The number at a point is its coordinate. Move the ruler and the coordinates change, but larger minus smaller stays 3.',
    teach: 'Two placements of the ruler.',
    ask: 'A and B have coordinates 4 and 7. What is the distance between them?',
    answer: '7 − 4 = 3: the smaller coordinate subtracted from the larger.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.5);
    await ctx.play(S.nl.slide(2 - S.nl.state().at, { runTime: 1.4 }));
    const fs = ctx.narrow ? 14 : 15, dy = -66 * ctx.uiScale;
    const words = ctx.narrow
      ? [Text('coordinates', { at: [7.5, 0], dy, size: fs, color: K.coord, z: 30 })]
      : [6, 9].map((x) => Text('coordinate', { at: [x, 0], dy, size: fs, color: K.coord, z: 30 }));
    dyn(words);
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    const sums = [`${co(9)}-${co(6)}=${di(3)}`, `${co(7)}-${co(4)}=${di(3)}`].map((t, k) => dyn(M(t, [rowX(ctx), rowY(ctx, 1 - k)], { align: 'left', size: ctx.narrow ? 18 : 20 })));
    await ctx.play(LaggedStart(sums.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  // ---------------------------------------------------------------- 6 backwards
  const LET = ['S', 'T', 'I', 'N', 'K', 'B', 'U', 'G'];
  beat('backwards', {
    learn: 'This ruler runs backwards, so S is at 13 and B is at 8. How far is it from S to B? Tap your answer.',
    teach: 'Tap the distance from S to B.',
    ask: 'How far is S from B?',
    answer: '5: subtract the smaller coordinate from the larger, 13 − 8 = 5.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'm5', text: '−5' }, { id: 'p5', text: '5' }, { id: 'p21', text: '21' }]));
    camNow(ctx, { x0: -1.7, x1: 8.7, topPx: 150, botPx: 150, ins: w.inset() });
    // a backwards numbering turns the line's own arrowheads inward, so this line gets its own two, pointing outward
    S.nl = NL.line(ctx.scene, { at: 13, unit: 1, dir: -1, span: [5.5, 13.5], ticks: { every: 1, label: 1 }, arrows: false, id: 'stinkbug' });
    const heads = [W.chevron(() => [-1.1, 0], [-1, 0], { stroke: K.text, width: 2, z: 10 }), W.chevron(() => [8.1, 0], [1, 0], { stroke: K.text, width: 2, z: 10 })];
    S.pts = LET.map((l, k) => S.nl.point(l, { c: 13 - k }, { name: l }));
    await ctx.play(AnimGroup([S.nl.show(), FadeIn(heads, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(S.pts.map((p) => p.show()), { lagRatio: 0.12 }));
    const glow = [S.pts[0].mobs[0], S.pts[5].mobs[0]];
    await ctx.play(AnimGroup([tint(S.nl, [13, 8], K.coord), Indicate(glow, { scale: 1.8, runTime: 1 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p5' });
    ctx.say(g === 'p5'
      ? '5. Reading left to right gives 8 − 13 = −5, but a distance is never negative. Count the gaps: five.'
      : g === 'm5'
        ? '8 − 13 is −5, but a distance can’t be negative: count the gaps from S to B, there are 5. Subtract the smaller.'
        : '21 adds the coordinates. A distance is how far apart they are: 13 − 8 = 5. Count the gaps: five.', 'From S to B.');
    await ctx.play(w.reveal('p5'));
    S.brace = dyn(S.nl.brace(S.pts[0], S.pts[5], { side: 'above', gap: 58, label: '5' }));
    await ctx.play(S.brace.show());
    await flashBars(ctx, S.nl, [8, 9, 10, 11, 12]);
    const sz = ctx.narrow ? 18 : 20, d1 = 66 * ctx.uiScale, d2 = 100 * ctx.uiScale;
    S.eq1 = dyn(under(`${co(8)}-${co(13)}=-5`, 2.5, d1, { size: sz }));
    S.eq2 = dyn(under(`${co(13)}-${co(8)}=${di(5)}`, 2.5, d2, { size: sz }));
    await ctx.play(Write(S.eq1, { runTime: 1 }));
    S.eq1.setContent('\\cancel{8-13=-5}');
    await ctx.play(Transform(S.eq1, { color: K.muted }, { runTime: 0.6 }));
    await ctx.play(Write(S.eq2, { runTime: 1 }));
  });

  // ---------------------------------------------------------------- 7 absolute
  beat('absolute', {
    learn: 'Or don’t decide which is larger: subtract either way, then take the absolute value. AB = |a − b| = |b − a|.',
    teach: 'Subtracting both ways.',
    ask: 'What is |4 − 7|?',
    answer: '|−3| = 3, the same as |7 − 4|.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.6);
    await ctx.play(cam(ctx, { x0: -1.7, x1: 8.7, topPx: 100, botPx: 200 }, { runTime: 0.8 }));
    const sz = ctx.narrow ? 18 : 20, ui = ctx.uiScale;
    const row = (t, dy) => dyn(under(t, 2.5, dy * ui, { size: sz }));
    const plain = [row(`${co(13)}-${co(8)}=${di(5)}`, 66), row(`${co(8)}-${co(13)}=-5`, 100)];
    await ctx.play(LaggedStart(plain.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    const bars = [
      `\\left|${co(13)}-${co(8)}\\right|=\\left|5\\right|=${di(5)}`,
      `\\left|${co(8)}-${co(13)}\\right|=\\left|-5\\right|=${di(5)}`,
    ].map((t, k) => dyn(under(t, 2.5, (66 + 34 * k) * ui, { size: sz })));
    await ctx.play(AnimGroup([FadeOut(plain, { runTime: 0.7 }), LaggedStart(bars.map((m) => FadeIn(m, { runTime: 0.8 })), { lagRatio: 0.3 })]));
    await ctx.play(Indicate(bars, { scale: 1.1, runTime: 0.8 }));
    const general = dyn(under(`${di('AB')}=\\left|${co('a')}-${co('b')}\\right|=\\left|${co('b')}-${co('a')}\\right|`, 2.5, 146 * ui, { size: sz }));
    await ctx.play(Write(general, { runTime: 1.4 }));
  });

  // ---------------------------------------------------------------- 8 mantis
  const BUG = [['M', -20], ['A', -7], ['N', 0], ['T', 7], ['I', 11], ['S', 32]];
  beat('mantis', {
    learn: 'Six points spell MANTIS. MA and AT look about the same length. Are they equal? Tap your answer.',
    teach: 'Tap: is MA equal to AT?',
    ask: 'Is MA = AT?',
    answer: 'No: MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, MA = AT.' }, { id: 'no', text: 'No.' }]));
    camNow(ctx, { x0: -24, x1: 36, topPx: 150, botPx: 215, ins: w.inset() });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [-22, 34], ticks: { every: 1, label: BUG.map((b) => b[1]) }, id: 'mantis' });
    S.pts = BUG.map(([l, c]) => S.nl.point(l, { c }, { name: l }));
    S.bl = { ma: '', at: '' };
    const [pm, pa, , pt] = S.pts;
    S.bMA = dyn(S.nl.brace(pm, pa, { side: 'above', gap: 58, label: () => S.bl.ma }));
    S.bAT = dyn(S.nl.brace(pa, pt, { side: 'above', gap: 58, label: () => S.bl.at }));
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart(S.pts.map((p) => p.show()), { lagRatio: 0.12 }));
    await ctx.play(tint(S.nl, BUG.map((b) => b[1]), K.coord));
    await ctx.play(LaggedStart([S.bMA.show(), S.bAT.show()], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no'
      ? 'Right. MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14. Close, but not equal: numbers settle what eyes can’t.'
      : 'Close, but no. MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14. The numbers settle what the eye can’t.', 'MA and AT, measured.');
    await ctx.play(w.reveal('no'));
    S.bl.ma = '13'; S.bl.at = '14';
    ctx.scene.requestRender();
    const sz = ctx.narrow ? 17 : 20, ui = ctx.uiScale, cx = 6;
    const e1 = dyn(under(`${di('MA')}=\\left|${co(-7)}-(${co(-20)})\\right|=${di(13)}`, cx, 66 * ui, { size: sz }));
    const e2 = dyn(under(`${di('AT')}=\\left|${co(7)}-(${co(-7)})\\right|=${di(14)}`, cx, 100 * ui, { size: sz }));
    await ctx.play(LaggedStart([Write(e1, { runTime: 1.1 }), Write(e2, { runTime: 1.1 })], { lagRatio: 0.5 }));
    // copies of the two gaps slide one under the other, flush at the left
    const sc = ctx.scene.cam.s, y3 = -(134 * ui) / sc, y4 = -(152 * ui) / sc;
    const c1 = dyn(Line([-20, 0], [-7, 0], { stroke: K.dist, width: 6, z: 25, cap: 'butt' }));
    const c2 = dyn(Line([-7, 0], [7, 0], { stroke: K.dist, width: 6, z: 25, cap: 'butt' }));
    await ctx.play(FadeIn([c1, c2], { runTime: 0.4 }));
    await ctx.play(AnimGroup([Transform(c1, { pts: [[-20, y3], [-7, y3]] }, { runTime: 1.4 }), Transform(c2, { pts: [[-20, y4], [-6, y4]] }, { runTime: 1.4 })]));
    const n1 = dyn(Text('13', { at: [-7, y3], dx: 18 * ui, size: 15, color: K.dist, z: 30 }));
    const n2 = dyn(Text('14', { at: [-6, y4], dx: 18 * ui, size: 15, color: K.dist, z: 30 }));
    await ctx.play(LaggedStart([Write(n1), Write(n2)], { lagRatio: 0.4 }));
  });

  // ---------------------------------------------------------------- 9 every-number
  beat('every-number', {
    learn: 'Zoom in between 0 and 1: a point at 0.7, another at 0.07, one at every number. They are 0.63 apart.',
    teach: 'Between 0 and 1.',
    ask: 'How far apart are the points at 0.7 and 0.07?',
    answer: '|0.7 − 0.07| = 0.63.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.6, S.pts.flatMap((p) => p.mobs));
    const r1 = { x0: -0.12, x1: 1.12, topPx: 110, botPx: 80 }, r2 = { x0: -0.012, x1: 0.112, topPx: 110, botPx: 80 };
    S.t = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 1], ticks: { every: 0.1, label: [0.5, 1] }, arrows: false, id: 'tenths' });
    S.h = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 0.12], ticks: { every: 0.01, label: [0.05, 0.1] }, arrows: false, id: 'hundredths' });
    await ctx.play(cam(ctx, r1, { runTime: 2.4 }));
    await ctx.play(S.t.show({ runTime: 0.8 }));
    S.p7 = S.t.point('p7', { c: 0.7 }, { name: '', nameSide: 'below', coord: true, color: K.coord });
    await ctx.play(S.p7.show());
    await ctx.wait(0.3);
    await ctx.play(cam(ctx, r2, { runTime: 2.4 }));
    await ctx.play(S.h.show({ runTime: 0.8 }));
    S.p07 = S.t.point('p07', { c: 0.07 }, { name: '', nameSide: 'below', coord: true, color: K.coord });
    await ctx.play(S.p07.show());
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([cam(ctx, r1, { runTime: 2.2 }), S.h.hide()]));
    S.brace = S.t.brace(S.p07, S.p7, { side: 'above', gap: 62, label: `\\left|${co(0.7)}-${co(0.07)}\\right|=${di(0.63)}` });
    await ctx.play(S.brace.show());
  });

  // ---------------------------------------------------------------- 10 confess
  beat('confess', {
    learn: 'I have to confess: real rulers end, and no one can check every number. Geometry assumes a perfect ruler.',
    teach: 'A real ruler and an endless one.',
    ask: 'Why can’t we check by measuring that every point has a coordinate?',
    answer: 'A real ruler has ends and finitely many marks, and we can only look at finitely many points. That every point has a number, and every number a point, is assumed: a postulate.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const narrow = ctx.narrow, band = narrow ? 1.7 : 0.9; // a phone shows the stretched ruler small, so its band is drawn thicker
    const ye = -(band + 1.0); // the endless ruler hangs under the real one
    const ticks = { every: 1, label: narrow ? 5 : 1, minor: narrow ? 0 : 0.5 };
    const r0 = { x0: -0.9, x1: 12.9, bot: band, topPx: 60, botPx: 50 };
    const r1 = narrow ? { x0: -6, x1: 18, top: 0.4, bot: 2 * band + 1.0, topPx: 30, botPx: 60 } : { x0: -8, x1: 20, top: 0.4, bot: 2 * band + 1.0, topPx: 30, botPx: 50 };
    camNow(ctx, r0);
    const real = NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: [0, 12], ticks, band, id: 'real' });
    await ctx.play(real.show());
    const ends = [-0.3, 12.3].map((x) => dyn(Line([x, 0.25], [x, -band - 0.25], { stroke: K.text, width: 4, z: 14 })));
    await ctx.play(FadeIn(ends, { runTime: 0.5 }));
    await ctx.play(Indicate(ends, { scale: 1.3, runTime: 0.9 }));
    await ctx.wait(0.3);
    // the real ruler stays (dimmed, ends and all) while an endless one grows under it
    S.nl = NL.line(ctx.scene, { look: 'ruler', y: ye, at: 0, unit: 1, span: [0, 12], ticks, band, id: 'endless-ruler' });
    await ctx.play(AnimGroup([S.nl.show({ runTime: 1 }), cam(ctx, r1, { runTime: 2.4 }), Transform([...real.mobs, ...ends], { opacity: 0.4 }, { runTime: 1.4 })]));
    await ctx.play(S.nl.extend([-12, 24], { runTime: 2.4 }));
    await ctx.wait(0.2);
    // the ruler's own line stays put while its band grows, so a long line is drawn across the stage for the band to hang from
    const long = dyn(Line([-40, ye], [52, ye], { stroke: K.text, width: 2, z: 11, cap: 'butt' }));
    await ctx.play(AnimGroup([Create(long, { runTime: 1.6 }), S.nl.extend([-30, 42], { runTime: 2 })]));
  });

  // ---------------------------------------------------------------- 11 postulate
  const POST = [
    'Every point on the line gets exactly one number.',
    'Every number belongs to exactly one point.',
    'Any two points are exactly one distance apart.',
    'That distance is the difference of their two numbers, made positive.',
  ];
  beat('postulate', {
    learn: 'The Ruler Postulate: a line’s points can be numbered so each point has one number, each number one point, and AB = |a − b|.',
    teach: 'The Ruler Postulate.',
    ask: 'State the four parts of the Ruler Postulate in your own words.',
    answer: 'Every point has exactly one coordinate; every real number belongs to exactly one point; every two points have exactly one distance; and that distance is the absolute value of the difference of their coordinates.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const fs = n ? 15 : 19, gap = (n ? 7 : 10) * ui, width = ctx.size.w - ins.left - ins.right - 20;
    const hs = POST.map((s) => W.measure(`${POST.indexOf(s) + 1}.  ${s}`, { size: fs * ui, width }).h);
    const block = hs.reduce((a, b) => a + b, 0) + gap * (POST.length - 1);
    const top = ins.top + 8;
    let y = top;
    const lines = POST.map((s, k) => { const m = T(`${k + 1}.  ${s}`, [ins.left + 10, y + hs[k] / 2], { align: 'left', size: fs, width }); y += hs[k] + gap; return dyn(m); });
    const ex = { top: block + 14 };
    camNow(ctx, { x0: -4.2, x1: 10.2, topPx: 130, botPx: 80, ins: ex });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [-3, 9], ticks: { every: 1, label: n ? 3 : 1 }, id: 'endless' });
    await ctx.play(S.nl.show({ runTime: 1 }));
    // 1: a point gets one number
    await ctx.play(Write(lines[0], { runTime: 1.2 }));
    const p = S.nl.point('p', { c: 4 }, { name: 'A', coord: true, coordColor: K.coord });
    await ctx.play(p.show());
    await ctx.play(Indicate(p.mobs, { scale: 1.4, runTime: 0.8 }));
    // 2: a number gets one point
    await ctx.play(Write(lines[1], { runTime: 1.2 }));
    const q = S.nl.point('q', { c: 7 }, { name: 'B', coord: true, coordColor: K.coord });
    await ctx.play(q.show());
    await ctx.play(Indicate(q.mobs, { scale: 1.4, runTime: 0.8 }));
    // 3: two points get one distance
    await ctx.play(Write(lines[2], { runTime: 1.2 }));
    S.bl = { t: 'AB' };
    S.brace = S.nl.brace(p, q, { side: 'above', gap: 62, label: () => S.bl.t });
    await ctx.play(S.brace.show());
    // 4: the distance is the absolute difference
    await ctx.play(Write(lines[3], { runTime: 1.4 }));
    S.bl.t = `${di('AB')}=\\left|${co(4)}-${co(7)}\\right|=${di(3)}`;
    ctx.scene.requestRender();
    const gen = dyn(under(`${di('AB')}=\\left|${co('a')}-${co('b')}\\right|`, 0, 62 * ui, { size: n ? 20 : 24 }));
    await ctx.play(Write(gen, { runTime: 1.2 }));
  });

  // ---------------------------------------------------------------- 12 your-turn
  beat('your-turn', {
    learn: 'Your turn. Two points have coordinates 15 and −15. How far apart are they? Tap your answer.',
    teach: 'Your turn: from −15 to 15.',
    ask: 'How far apart are points with coordinates 15 and −15?',
    answer: '|15 − (−15)| = 30.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'n0', text: '0' }, { id: 'n15', text: '15' }, { id: 'n30', text: '30' }], { markWrong: true }));
    camNow(ctx, { x0: -22, x1: 22, topPx: 175, botPx: 60, ins: w.inset() });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [-20, 20], ticks: ctx.narrow ? { every: 5, label: [-15, 0, 15] } : { every: 1, label: 5 }, id: 'turn' });
    await ctx.play(S.nl.show());
    S.pa = S.nl.point('P', { c: 15 }, { name: '' });
    S.pb = S.nl.point('Q', { c: -15 }, { name: '' });
    await ctx.play(AnimGroup([S.pa.show(), S.pb.show(), tint(S.nl, [15, -15], K.coord)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n30' });
    ctx.say(g === 'n30'
      ? '30. Subtracting a negative adds: |15 − (−15)| = 30. Fifteen to reach 0, then fifteen more.'
      : g === 'n0'
        ? '0 would mean the points coincide, yet they’re far apart. 15 − (−15) = 30: fifteen to reach 0, fifteen more.'
        : '15 only gets you to 0. From −15 to 15 is fifteen to 0 and fifteen more: |15 − (−15)| = 30.', 'From −15 to 15.');
    await ctx.play(w.reveal('n30'));
    const big = dyn(S.nl.brace(S.pb, S.pa, { side: 'above', gap: 58, label: `\\left|${co(15)}-(${co(-15)})\\right|=${di(30)}` }));
    await ctx.play(big.show());
    await ctx.wait(0.6);
    const halves = [[-15, 0], [0, 15]].map(([a, b]) => dyn(S.nl.brace(a, b, { side: 'above', gap: 58, label: di(15) })));
    await ctx.play(AnimGroup([FadeOut(big, { runTime: 0.6 }), LaggedStart(halves.map((h) => h.show()), { lagRatio: 0.3 })], { lagRatio: 0 }));
    const sum = dyn(under(`\\left|${co(15)}-(${co(-15)})\\right|=${di(15)}+${di(15)}=${di(30)}`, 0, -140 * ctx.uiScale, { size: ctx.narrow ? 18 : 22 }));
    await ctx.play(Write(sum, { runTime: 1.2 }));
  });

  // ---------------------------------------------------------------- 13 resolve
  beat('resolve', {
    learn: 'Back to the dog. Wherever the ruler sits, the width is the difference of the two numbers: |6 − 3| = |9 − 6| = 3. She writes: 3 inches wide.',
    teach: 'Back to the dog.',
    ask: 'How should the girl write the width?',
    answer: 'As a distance: |9 − 6| = 3 inches wide, the same wherever the ruler is placed.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, hookSpec(ctx));
    S.nl = ruler12(ctx);
    S.girl = R.girl(); S.dog = R.dog();
    S.art = [...S.girl, ...S.dog];
    S.art.forEach((m) => m.set({ opacity: 0.45 }));
    S.A = S.nl.point('A', { x: 6 }, { name: '', coord: true });
    S.B = S.nl.point('B', { x: 9 }, { name: '', coord: true });
    await ctx.play(LaggedStart(S.art.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.03 }));
    await ctx.play(AnimGroup([S.nl.show(), S.A.show(), S.B.show()]));
    S.brace = S.nl.brace(S.A, S.B, { side: 'below', label: (a, b) => `${co(fmt(b))}-${co(fmt(a))}=${di(fmt(b - a))}` });
    await ctx.play(S.brace.show());
    await ctx.play(S.nl.slide(3, { runTime: 2 }));
    await ctx.wait(0.4);
    // her card: under the left end of the ruler on a laptop, under the brace label on a phone (there the two would meet)
    const sc = ctx.scene.cam.s, ui = ctx.uiScale, fs = ctx.narrow ? 16 : 19, band = hookBand(ctx);
    const m1 = W.measure('mouth:', { size: fs * ui }), m2 = W.measure('3 inches wide', { size: fs * ui });
    const w = (Math.max(m1.w, m2.w) + 34 * ui) / sc, h = (2 * m1.h + 18 * ui) / sc;
    let x0 = -0.6, y1 = -band - 16 * ui / sc;
    if (ctx.narrow) {
      const lh = W.measure('6 − 3 = 3', { size: 18 * ui }).h;
      y1 = -(band * sc + (32 + 30) * ui + lh / 2 + 24 * ui) / sc; // the brace label's bottom edge, then 24 px of air
      x0 = 7.5 - w / 2;
    }
    const y0 = y1 - h;
    const card = Poly([[x0, y1], [x0 + w, y1], [x0 + w, y0], [x0, y0]], { closed: true, stroke: K.text, width: 2, z: 20 });
    const cx = x0 + w / 2;
    S.card = card;
    const t1 = Text('mouth:', { at: [cx, y1 - h * 0.3], size: fs, color: K.text, z: 30 });
    const t2 = new Label(`${di('\\text{3 inches}')}\\text{ wide}`, { at: [cx, y1 - h * 0.72], size: fs + 1, color: K.text, z: 30 });
    await ctx.play(Create(card, { runTime: 0.7 }));
    await ctx.play(LaggedStart([Write(t1, { runTime: 0.9 }), Write(t2, { runTime: 0.9 })], { lagRatio: 0.6 }));
  });

  // ---------------------------------------------------------------- 14 teaser
  beat('teaser', {
    learn: 'Next: a student who likes answers that are opinions. In mathematics, what makes an answer certain?',
    teach: 'Next: Properties of Equality.',
    ask: 'Can an answer in arithmetic be a matter of opinion?',
    answer: 'No: each step follows from rules everyone accepts. The next lesson lists those rules for equations.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-0.5, -0.3, 12.5, 7.4], { pad: 14 });
    const sc = ctx.scene.cam.s, ui = ctx.uiScale, fs = ctx.narrow ? 15 : 19;
    const folks = [...R.desk(0.8, 8.2), ...R.student(2.8, { hair: 'long' }), ...R.student(6.0, { speaks: true })];
    await ctx.play(LaggedStart(folks.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 }));
    const say = 'I like answers that are opinions.';
    const bw = Math.min(8.4 * sc, ctx.size.w - 2 * ctx.insets.left - 20), tm = W.measure(say, { size: fs * ui, width: bw - 26 * ui });
    const wW = (bw) / sc, hW = (tm.h + 22 * ui) / sc, x1 = 12.2, x0 = x1 - wW, y0 = 4.9, y1 = y0 + hW;
    const balloon = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.text, width: 2, z: 20 });
    const tail = Poly([[6.2, 3.9], [x0 + wW * 0.25, y0], [x0 + wW * 0.4, y0]], { stroke: K.text, width: 2, z: 20 });
    const words = Text(say, { at: [(x0 + x1) / 2, (y0 + y1) / 2], size: fs, color: K.text, width: bw - 26 * ui, z: 30 });
    await ctx.play(AnimGroup([Create(balloon, { runTime: 0.9 }), Create(tail, { runTime: 0.9 })]));
    await ctx.play(Write(words, { runTime: 2 }));
  });

  root.LESSON = { title: 'The Ruler Postulate', beats };
})(window);
