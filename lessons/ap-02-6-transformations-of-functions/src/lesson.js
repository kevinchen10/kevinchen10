// "Transformations of Functions": the opening quote, then the beats, written for someone meeting the idea for the first time:
// every curve is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (plane) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: in y = a·f(x − h) + k, gold is what acts on x (h, and the shifts and stretches across it) and
// pink what acts on heights (a and k, and the moves up, down and the flips of heights). White the parent curve, the axes and the
// words; gray the grid, numbers and notes; lavender the moved copy; periwinkle the mystery curve. The learner's guess yellow,
// the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, Succession, LaggedStart } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const num = (v) => CH10.num(v, { dp: 2 });
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s);
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; three stack there when they don't fit
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- the equation, top left of the figure
  const eqSize = (ctx) => (ctx.narrow ? 20 : 26);
  const eqIns = (ctx) => ({ top: Math.round(eqSize(ctx) * 1.9 * ctx.uiScale) });
  // (on a black ground, class ap-eq in ap.css, so the plane's lines never run through it)
  const eqOf = (ctx, tex) => new Label(`y = ${tex}`, { space: 'hud', at: [ctx.insets.left + 14, ctx.insets.top + 6], align: 'left', valign: 'top', size: eqSize(ctx), color: K.text, z: 30, cls: 'ap-eq' });
  const form = (base, params) => AP.formTex(FIG.tex[base], params);
  // x² + k with k always written (pink), so the learner sees the number they set
  const eqK = (k) => (k < 0 ? `x^2 - ${pink(num(-k).replace('-', ''))}` : `x^2 + ${pink(num(k))}`);
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });

  // ---------------------------------------------------------------- the plane and curves
  const planeOf = (ctx) => AP.plane(ctx.scene);
  const curveOf = (ctx, base, params, color, o = {}) => AP.curve(ctx.scene, typeof base === 'string' ? FIG[base] : base, Object.assign({ params: params || {}, color }, o));
  const wlab = (tex, at, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size: 20, color, z: 20, align: 'left' }, o));
  // the curve x² that every early beat starts from, in white, with its name
  // (its name sits left of the left branch, low enough to stay clear of the Back zone on a phone)
  const parentSq = (ctx, at = [-1.95, 2.9], align = 'right') => {
    S.par = curveOf(ctx, 'sq', {}, K.text);
    S.parLab = wlab('y = x^2', at, K.text, { align });
    return S.par;
  };

  // ================================================================== the hook: one shape, moved
  beat('plane', {
    learn: 'Here is the graph of $y = x^2$. Each point sits at height x², making a U shape with its lowest point at (0, 0).',
    teach: 'Watch the curve y = x² draw on.',
    ask: 'What does the graph of y = x² look like?',
    answer: 'A U-shaped curve, a parabola, with its lowest point (its vertex) at (0, 0). Each point (x, x²) sits at height x².',
  }, async (ctx) => {
    reset();
    begin(ctx);
    ctx.say();
    S.pl = planeOf(ctx);
    camNow(ctx, WD.home);
    await ctx.play(S.pl.show({ runTime: 0.8 }));
    parentSq(ctx);
    await ctx.play(S.par.show({ runTime: 1.2 }));
    await ctx.play(Write(S.parLab, { runTime: 0.5 }));
  });

  beat('mystery', {
    learn: 'This new curve is the same shape as $x^2$, but moved, flipped and stretched. Its top point is (1, 3).',
    teach: 'Look at the new curve and its top point.',
    ask: 'How is the new curve related to y = x²?',
    answer: 'It is the same shape, flipped upside down, stretched taller, and moved so that its top point (its vertex) is at (1, 3).',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    S.mys = curveOf(ctx, 'sq', WD.mystery, K.peri);
    await ctx.play(S.mys.show({ runTime: 1.2 }));
    S.mysDot = FIG.dot([WD.mystery.h, WD.mystery.k], K.peri, 5);
    S.mysLab = wlab('(1, 3)', [1, 3.7], K.peri, { size: 18, align: 'center' });
    await ctx.play(AnimGroup([FadeIn(S.mysDot, { runTime: 0.4 }), Write(S.mysLab, { runTime: 0.5 })]));
  });

  const MYS = [
    { id: 'm1', text: 'y = -2(x - 1)^2 + 3', tex: true },
    { id: 'm2', text: 'y = -2(x + 1)^2 + 3', tex: true },
    { id: 'm3', text: 'y = -\\tfrac{1}{2}(x - 1)^2 + 3', tex: true },
  ];
  beat('mystery-guess', {
    learn: 'Which formula draws this curve? Pick one. We\'ll learn what each number does, then check your pick at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which formula draws the curve: −2(x − 1)² + 3, −2(x + 1)² + 3, or −½(x − 1)² + 3?',
    answer: 'Held until the end of the lesson: y = −2(x − 1)² + 3. The 1 inside moves it right, the −2 flips and stretches it, the 3 lifts it.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    const w = (S.mW = options(ctx, MYS));
    await ctx.play(cam(ctx, WD.home, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.mGuess = await ctx.ask(w, { default: 'm1' });
    ctx.say('Saved. Each number in the formula does one job; we\'ll find all three, then check your pick.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== outside: a number added to the heights
  const upText = () => `${dotMark(S.hits.up)} up 2\u2003\u2003${dotMark(S.hits.down)} down 1`;
  beat('up', {
    learn: 'Drag the copy\'s lowest point. Moving it adds a number k to every height: $y = x^2 + k$. Move it up 2, then down 1.',
    teach: 'Drag the vertex up 2, then down 1.',
    ask: 'What does adding a number k to x² do to the graph?',
    answer: 'It moves the whole curve up k units (down when k is negative): y = x² + 2 sits 2 above y = x², and y = x² − 1 sits 1 below.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.mys.mobs, S.mysDot, S.mysLab]), S.mW.hide()]));
    S.hits = { up: false, down: false };
    S.cp = curveOf(ctx, 'sq', {}, K.lav);
    S.eq = eqOf(ctx, eqK(0));
    S.eq.addUpdater(() => { S.eq.setContent(`y = ${eqK(S.cp.params().k)}`); });
    S.count = counter(ctx, upText());
    const extra = ins(eqIns(ctx), counterIns(ctx));
    await ctx.play(cam(ctx, WD.home, extra, 0.6));
    S.pan = AP.pan(ctx.scene, { home: WD.home, insets: side(ctx, extra), pad: pad(ctx) });
    S.hk = CH10.handle(ctx.scene, [0, 0], { id: 'vertex', project: CH10.onSegment([0, -2], [0, 6], { snapT: 0.5 / 8 }), valueText: (p) => `k is ${num(p[1])}` });
    S.hk.on('change', (ev) => { S.cp.set({ k: ev.p[1] }); });
    S.hk.on('release', () => {
      const k = S.hk.p()[1];
      if (near(k, 2)) S.hits.up = true;
      if (near(k, -1)) S.hits.down = true;
      S.count.setContent(upText());
      Object.assign(ctx.store, { k, hits: Object.assign({}, S.hits) });
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.cp.show({ runTime: 0.6 }), FadeIn(S.eq, { runTime: 0.5 }), FadeIn(S.count, { runTime: 0.4 }), S.hk.show()]));
    const done = () => S.hits.up && S.hits.down;
    if (ctx.rebuilding) {
      if (ctx.store.hits) Object.assign(S.hits, ctx.store.hits);
      if (ctx.store.k !== undefined) { S.hk.setDraft([0, ctx.store.k]); S.cp.set({ k: ctx.store.k }); }
      S.count.setContent(upText());
      S.hk.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (S.hits.up ? 1 : 0) + (S.hits.down ? 1 : 0) });
    S.hk.lock();
    await moveOn(ctx);
  });

  beat('why-up', {
    learn: 'Why? At every x the height of $x^2 + 2$ is 2 more than the height of $x^2$, so every point rises 2 and the whole curve rises 2.',
    teach: 'Follow the pink arrows up.',
    ask: 'Why does y = x² + 2 sit exactly 2 above y = x²?',
    answer: 'At every x its height is x² + 2, exactly 2 more than the height x² of the parent curve. Every point rises 2, so the whole curve rises 2.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    if (S.pan) S.pan.off();
    await ctx.play(AnimGroup([fadeOf([S.hk.mobs, S.count]), cam(ctx, WD.home, eqIns(ctx), 0.6), S.cp.to({ k: 2 }, { runTime: 0.6 })]));
    S.upPts = WD.pts.map((x) => FIG.dot([x, x * x], K.text, 4.5));
    S.upTo = WD.pts.map((x) => FIG.dot([x, x * x + 2], K.lav, 4.5));
    S.upArr = WD.pts.map((x) => FIG.arrow([x, x * x], [x, x * x + 2], { color: K.pink }));
    await ctx.play(LaggedStart(S.upPts.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.upArr.map((a) => a.show(0.5)), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.upTo.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
  });

  // ================================================================== inside: a number taken from x
  const RIGHT = [{ id: 'r2', text: '2 units to the right' }, { id: 'l2', text: '2 units to the left' }];
  beat('right-guess', {
    learn: 'Now the number goes inside, with x: $y = (x - 2)^2$. Where does this curve sit, compared with $x^2$?',
    teach: 'Tap one of the two boxes below.',
    ask: 'Where does y = (x − 2)² sit compared with y = x²?',
    answer: '2 units to the right: its vertex is at (2, 0), where the inside, x − 2, is 0. The minus sign inside moves it right, not left.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(fadeOf([S.upPts, S.upTo, S.upArr.map((a) => a.mobs), S.cp.mobs, S.eq]));
    S.eq2 = eqOf(ctx, form('sq', { h: 2 }));
    const w = (S.rW = options(ctx, RIGHT));
    await ctx.play(cam(ctx, WD.rightBox, ins(eqIns(ctx), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(AnimGroup([FadeIn(S.eq2, { runTime: 0.5 }), w.show()]));
    S.rGuess = await ctx.ask(w, { default: 'r2' });
    ctx.say('Let\'s see where it lands.', 'Watch where it lands.');
    await ctx.wait(0.6);
  });

  const RIGHT_SAY = {
    r2: 'Right: it moves 2 to the right. The inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
    l2: 'It moves 2 to the right, not left: the inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
  };
  beat('right-reveal', {
    learn: 'It moves 2 to the right. The inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
    teach: 'Watch the copy slide to x = 2.',
    ask: 'Where is the lowest point of y = (x − 2)², and why?',
    answer: 'At (2, 0): (x − 2)² is never negative, and it is 0 only when x − 2 = 0, at x = 2. The whole curve sits 2 to the right of x².',
  }, async (ctx) => {
    begin(ctx);
    ctx.say(RIGHT_SAY[S.rGuess] || RIGHT_SAY.r2, 'The curve moves 2 to the right.');
    await ctx.play(S.rW.reveal('r2'));
    S.rc = curveOf(ctx, 'sq', {}, K.truth);
    await ctx.play(S.rc.show({ runTime: 0.5 }));
    await ctx.play(S.rc.to({ h: 2 }, { runTime: 1.2 }));
    S.rDot = FIG.dot([2, 0], K.truth, 5);
    S.rLab = wlab('(2, 0)', [2.3, -0.45], K.truth, { size: 18 });
    await ctx.play(AnimGroup([FadeIn(S.rDot, { runTime: 0.3 }), Write(S.rLab, { runTime: 0.5 })]));
  });

  beat('why-right', {
    learn: 'Inside changes act on x, and backwards: the new curve reaches each height 2 later, so $x - 2$ moves it 2 to the right.',
    teach: 'Read the table, row by row.',
    ask: 'Why does y = (x − 2)² move right, not left?',
    answer: 'At each x the new curve has the height x² had at x − 2: at x = 4 it is (4 − 2)² = 4, the height x² had at 2. Every height comes 2 later, so the curve is 2 to the right.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(S.rW.hide());
    const tb = (S.tb = CH14.table(ctx.scene, {
      cols: [{ id: 'x', head: 'x', color: K.text }, { id: 'in', head: 'x - 2', color: K.gold }, { id: 'y', head: '(x - 2)^2', color: K.text }],
      place: ctx.narrow ? 'top' : 'right', maxRows: 3, reserve: 3, insets: eqIns(ctx),
    }));
    await ctx.play(cam(ctx, WD.rightBox, ins(eqIns(ctx), tb.inset()), 0.6));
    await ctx.play(tb.show());
    const old = [[0, 0], [1, 1], [2, 4]], nw = old.map(([x, y]) => [x + 2, y]);
    S.wrOld = old.map((p) => FIG.dot(p, K.text, 4.5));
    S.wrNew = nw.map((p) => FIG.dot(p, K.truth, 4.5));
    S.wrArr = old.map((p, i) => FIG.arrow(p, nw[i], { color: K.gold }));
    for (let i = 0; i < 3; i++) {
      const x = nw[i][0];
      await ctx.play(tb.addRow({ x, in: x - 2, y: (x - 2) ** 2 }));
      await ctx.play(AnimGroup([FadeIn(S.wrOld[i], { runTime: 0.3 }), S.wrArr[i].show(0.6)]));
      await ctx.play(FadeIn(S.wrNew[i], { runTime: 0.3 }));
    }
  });

  // ================================================================== both at once: a drag guess
  const BOTH_SAY = {
    right: 'Right: it starts at (−2, 1). The $+2$ inside moves $\\sqrt{x}$ 2 to the left; the $+1$ outside lifts it 1.',
    wrong: 'Not quite: it starts at (−2, 1). The $+2$ inside moves $\\sqrt{x}$ 2 to the left; the $+1$ outside lifts it 1.',
  };
  beat('both', {
    learn: 'Here is $y = \\sqrt{x}$, starting at (0, 0). Drag the yellow point to where $y = \\sqrt{x + 2} + 1$ starts.',
    teach: 'Drag the yellow point to the new start.',
    ask: 'Where does y = √(x + 2) + 1 start?',
    answer: 'At (−2, 1): the + 2 inside moves √x 2 to the left (inside acts backwards), and the + 1 outside moves it 1 up.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('rt', { h: -2, k: 1 }));
    camNow(ctx, WD.rtBox, eqIns(ctx));
    S.rt = curveOf(ctx, 'rt', {}, K.text);
    S.rtLab = wlab('y = \\sqrt{x}', [3, 2.25]);
    S.rt0 = FIG.dot([0, 0], K.text, 5);
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.rt.show({ runTime: 1 }), FadeIn(S.rt0, { runTime: 0.4 }), Write(S.rtLab, { runTime: 0.6 }), FadeIn(S.eq, { runTime: 0.5 })]));
    const hy = (S.hy = CH10.handle(ctx.scene, WD.startFrom, { id: 'start', label: '', snap: 0.5, bounds: [-4, -1.5, 5, 4.5], valueText: (p) => `at ${num(p[0])}, ${num(p[1])}` }));
    hy.mobs[1].set({ fill: K.guess });
    const w = { draft: undefined, onChange: null, setDraft(p) { hy.setDraft(p); w.draft = hy.p(); }, lock() { hy.lock(); } };
    hy.on('release', () => { w.draft = hy.p(); if (w.onChange) w.onChange(w.draft); });
    await ctx.play(hy.show());
    const g = await ctx.ask(w, { default: WD.start });
    const ok = Math.hypot(g[0] - WD.start[0], g[1] - WD.start[1]) <= WD.startTol;
    ctx.say(ok ? BOTH_SAY.right : BOTH_SAY.wrong, 'It starts at (−2, 1).');
    S.bMark = W.mark(g, ok, { dx: 22, dy: -18 });
    ctx.scene.add(S.bMark);
    // the truth: 2 to the left (gold), then 1 up (pink), then the curve
    S.bL = FIG.arrow([0, 0], [-2, 0], { color: K.gold });
    S.bU = FIG.arrow([-2, 0], [-2, 1], { color: K.pink });
    await ctx.play(S.bL.show(0.7));
    await ctx.play(S.bU.show(0.5));
    S.bc = curveOf(ctx, 'rt', { h: -2, k: 1 }, K.truth);
    S.bDot = FIG.dot(WD.start, K.truth, 5);
    S.bLab = wlab('(-2, 1)', [-3.6, 1.45], K.truth, { size: 18 });
    await ctx.play(AnimGroup([S.bc.show({ runTime: 1 }), FadeIn(S.bDot, { runTime: 0.3 }), Write(S.bLab, { runTime: 0.5 })]));
  });

  // ================================================================== flips
  beat('flip-x', {
    learn: 'A minus sign outside: $y = -x^2$. Every height becomes its opposite, so the curve flips across the x-axis.',
    teach: 'Watch each point flip across the x-axis.',
    ask: 'What does the graph of y = −x² look like, compared with y = x²?',
    answer: 'It is x² flipped across the x-axis: each height is replaced by its opposite, so the U opens downward, with its top at (0, 0).',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('sq', { a: -1 }));
    camNow(ctx, WD.flipBox, eqIns(ctx));
    parentSq(ctx, [2.45, 5.3], 'left');
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.par.show({ runTime: 0.9 }), Write(S.parLab, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 })]));
    S.fc = curveOf(ctx, 'sq', {}, K.lav);
    const xs = WD.pts.filter((x) => x !== 0);
    S.fArr = xs.map((x) => FIG.arrow([x, x * x], [x, -x * x], { color: K.pink, width: 1.8 }));
    await ctx.play(S.fc.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([LaggedStart(S.fArr.map((a) => a.show(0.7)), { lagRatio: 0.25 }), S.fc.to({ a: -1 }, { runTime: 1.4 })]));
    S.fLab = wlab('y = -x^2', [2.35, -4.2], K.lav);
    await ctx.play(Write(S.fLab, { runTime: 0.5 }));
  });

  const FLIPY = [{ id: 'left', text: 'To the left' }, { id: 'right', text: 'To the right' }];
  const FLIPY_SAY = {
    left: 'Right: to the left. $\\sqrt{-x}$ needs $-x \\ge 0$, so $x \\le 0$. A minus inside flips across the y-axis.',
    right: 'It opens to the left: $\\sqrt{-x}$ needs $-x \\ge 0$, so $x \\le 0$. A minus inside flips across the y-axis.',
  };
  beat('flip-y-guess', {
    learn: 'Now the minus goes inside: $y = \\sqrt{-x}$. Which way does this curve open?',
    teach: 'Tap one of the two boxes below.',
    ask: 'Which way does the graph of y = √(−x) open?',
    answer: 'To the left: √(−x) is defined only when −x ≥ 0, that is x ≤ 0. A minus inside flips the graph across the y-axis.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('rt', { b: -1 }));
    const w = (S.yW = options(ctx, FLIPY));
    camNow(ctx, WD.flipYBox, ins(eqIns(ctx), { bottom: w.inset().bottom }));
    S.rt = curveOf(ctx, 'rt', {}, K.text);
    S.rtLab = wlab('y = \\sqrt{x}', [3.2, 2.35]);
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.rt.show({ runTime: 0.9 }), Write(S.rtLab, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'left' });
    ctx.say(FLIPY_SAY[g] || FLIPY_SAY.left, 'It opens to the left.');
    await ctx.play(w.reveal('left'));
    S.yArr = [[1, 1], [4, 2]].map(([x, y]) => FIG.arrow([x, y], [-x, y], { color: K.gold, width: 1.8 }));
    await ctx.play(LaggedStart(S.yArr.map((a) => a.show(0.8)), { lagRatio: 0.3 }));
    S.yc = curveOf(ctx, 'rt', { b: -1 }, K.truth);
    S.yDom = E.Line([-5, 0], [0, 0], { stroke: K.truth, width: 5, z: 4 });
    S.yDomLab = wlab('x \\le 0', [-2.5, -0.55], K.truth, { size: 18, align: 'center' });
    await ctx.play(S.yc.show({ runTime: 1 }));
    await ctx.play(AnimGroup([Create(S.yDom, { runTime: 0.6 }), Write(S.yDomLab, { runTime: 0.5 })]));
  });

  // ================================================================== even and odd
  const EO = [
    { id: 'g', text: 'g(x) = 2 - x^2', tex: true },
    { id: 'f', text: 'f(x) = x^3 + x', tex: true },
    { id: 'h', text: 'h(x) = x^2 + 2x', tex: true },
  ];
  const EO_SAY = {
    g: 'Right: only g lands on itself, because $g(-x) = 2 - (-x)^2 = 2 - x^2$. The flipped f and h are new curves.',
    f: 'f changes: flipped, it becomes $-x^3 - x$. Only g lands on itself, because $(-x)^2 = x^2$.',
    h: 'h changes: flipped, it becomes $x^2 - 2x$. Only g lands on itself, because $(-x)^2 = x^2$.',
  };
  beat('even-odd-guess', {
    learn: 'Three curves: f, g and h. Imagine flipping each one across the y-axis. Which one lands exactly on itself?',
    teach: 'Tap one of the three boxes below.',
    ask: 'f(x) = x³ + x, g(x) = 2 − x², h(x) = x² + 2x. Which graph does not change when flipped across the y-axis?',
    answer: 'g: g(−x) = 2 − (−x)² = 2 − x² = g(x). Flipped, f becomes −x³ − x and h becomes x² − 2x, so their graphs change.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    const w = (S.eW = options(ctx, EO));
    camNow(ctx, WD.eoBox, { bottom: w.inset().bottom });
    S.ef = curveOf(ctx, FIG.odd, {}, K.lav);
    S.eg = curveOf(ctx, FIG.even, {}, K.peri);
    S.eh = curveOf(ctx, FIG.neither, {}, K.text);
    S.eLabs = [wlab('f', [1.65, 4], K.lav), wlab('g', [2.3, -2.3], K.peri), wlab('h', [-3.1, 2.4], K.text, { align: 'right' })];
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(LaggedStart([S.ef.show({ runTime: 0.8 }), S.eg.show({ runTime: 0.8 }), S.eh.show({ runTime: 0.8 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.eLabs.map((l) => Write(l, { runTime: 0.4 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'g' });
    ctx.say(EO_SAY[g] || EO_SAY.g, 'Only g lands on itself.');
    await ctx.play(w.reveal('g'));
    // dashed copies flip across the y-axis: g's lands on g
    S.eCopies = [[FIG.odd, K.lav], [FIG.even, K.peri], [FIG.neither, K.text]].map(([f, c]) => curveOf(ctx, f, {}, c, { dash: '7 6', width: 2.5 }));
    await ctx.play(AnimGroup(S.eCopies.map((c) => c.show({ runTime: 0.3 }))));
    await ctx.play(AnimGroup(S.eCopies.map((c) => c.to({ b: -1 }, { runTime: 1.4 }))));
  });

  beat('even-odd', {
    learn: 'g is even: $g(-x) = g(x)$. f is odd: $f(-x) = -f(x)$, so a half turn about the origin lands it on itself. h is neither.',
    teach: 'Read the card.',
    ask: 'What are even and odd functions?',
    answer: 'Even: f(−x) = f(x), and the graph is its own mirror image in the y-axis. Odd: f(−x) = −f(x), and a half turn about the origin lands the graph on itself. Most functions, like h, are neither.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(S.eW.hide());
    const card = (S.eoCard = CH10.card(ctx.scene, {
      name: 'Even and odd',
      text: 'Even: $f(-x) = f(x)$, a mirror image in the y-axis. Odd: $f(-x) = -f(x)$, the same after a half turn about the origin.',
    }, { place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }));
    await ctx.play(cam(ctx, WD.eoBox, card.inset(), 0.6));
    // f's flipped copy flips across the x-axis too, and lands back on f: f is odd
    await ctx.play(S.eCopies[0].to({ a: -1 }, { runTime: 1.2 }));
    await ctx.play(card.show());
  });

  root.LESSON = { title: 'Transformations of Functions', beats, tint: [] };
})(window);
