// "The Production Function": the opening quote, then the beats, written for someone meeting the idea for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (farm)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: white the workers, the wheat, the kilowatts and pounds, and the total product curves;
// periwinkle the fixed input (the land, the ice machine); lavender the variable input (labor, electricity); gold the marginal
// product (arrows, points, line). The 10-acre curves dim to half their strength once the 20-acre ones arrive. The learner's guess
// is yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, MICRO = root.MICRO;
  const P10 = FIG.P10, P20 = FIG.P20;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps clear of the Back and Continue zones (a curve's end label sits right of its plot), so no name or number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 40 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['MPL', 'marginal product of labor', 'marginal product', 'fixed input', 'variable input'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold, 'text'];
  const MPL_WORDS = () => [TG('MPL'), TG('marginal product of labor')];
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // an instant replay and a live play both draw the same: a made Anim set to its final state
  const done = (a) => { a.finish(); return a; };
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- the farm's production table, and the graph windows
  const tblRows = () => FIG.L.map((l, i) => ({ id: 'r' + l, cells: { l, q: FIG.Q10[i] } }));
  // the table of workers and wheat; with `marginal` a gold column of what each added worker adds
  const mkTable = (ctx, o = {}) => MICRO.table(ctx.scene, Object.assign({
    id: 'tbl', window: 4, place: 'auto', narrowCols: ['l', 'q'],
    cols: [{ id: 'l', head: '\\text{Workers}', fmt: 'int' }, { id: 'q', head: '\\text{Wheat Q}', fmt: 'int' }],
    rows: tblRows(),
  }, o.marginal ? { marginal: [{ id: 'mp', of: 'q', head: '\\text{Extra}', color: K.gold, fmt: 'int', sign: true }] } : {}, o.opts || {}));
  const headOf = (T0) => T0.arrows('mp').mobs[0];
  const tpOpts = (o = {}) => Object.assign({ id: 'tp', q: [0, 8], c: [0, 100], qTicks: { every: 1, label: 1 }, cTicks: { every: 20, label: 1 }, money: false,
    qTitle: 'Quantity of labor (workers)', cTitle: 'Quantity of wheat (bushels)' }, o);
  const unitsOpts = () => ({ id: 'mpl', q: [0, 8], c: [0, 25], qTicks: { every: 1, label: 1 }, cTicks: { every: 5, label: 1 }, money: false,
    qTitle: 'Quantity of labor (workers)', cTitle: 'Marginal product (bushels)' });
  const W20 = {
    tp: { c: [0, 160], cTicks: { every: 20, label: 2 } },
    mp: { c: [0, 35], cTicks: { every: 5, label: 2 } },
  };
  // a pair of panels built from scratch (other-equal): totals left or above, marginal product at the origin
  const makePanels = (ctx, insets) => {
    S.pan = MICRO.panels(ctx.scene, { totals: tpOpts(), units: unitsOpts(), insets });
    S.tp = S.pan.totals;
    S.tpC = S.tp.curve('tp', { production: P10, label: '\\mathrm{TP}' });
    S.mpC = S.pan.units.curve('mp', { production: P10, label: '\\mathrm{MPL}', color: K.gold });
  };
  // the gray land note pinned inside each panel (bottom right of the totals panel, top right of the marginal panel)
  const landNotes = (ctx, s, color) => {
    const sz = sizeOf(ctx, 17, 14), u = ctx.uiScale;
    S.nTp = Text(s, { at: S.pan.totals.w([8, 0]), align: 'right', valign: 'bottom', size: sz, color, dx: -8 * u, dy: -8 * u, z: 22 });
    S.nMp = Text(s, { at: S.pan.units.w([8, 25]), align: 'right', valign: 'top', size: sz, color, dx: -8 * u, dy: 8 * u, z: 22 });
    S.nTp.at = () => S.pan.totals.w([8, 0]);
    S.nMp.at = () => S.pan.units.w([8, S.pan.units.window().c[1]]);
    return [S.nTp, S.nMp];
  };

  // ================================================================== the hook: a farm that doubles its workers
  beat('farm', {
    learn: 'A wheat farm has 10 acres, and for now it can\'t get more. To grow more wheat, it can only hire more workers. Today it has 4.',
    teach: 'Meet the wheat farm and its 4 workers.',
    ask: 'What can the farm change, and what can\'t it?',
    answer: 'It can change how many workers it hires; it can\'t change its 10 acres.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    S.fd = FIG.field(ctx);
    camNow(ctx, FIG.BOX);
    await ctx.play(S.fd.show());
  });

  const HOOK = [{ id: 'double', text: 'Twice as much wheat' }, { id: 'less', text: 'Less than twice as much' }, { id: 'more', text: 'More than twice as much' }];
  beat('hook-guess', {
    learn: 'If the farm doubles its workers from 4 to 8 on the same 10 acres, what happens to its wheat harvest?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Does doubling the workers double the wheat?',
    answer: 'Held until the end of the lesson: no. 4 workers grow 64 bushels and 8 grow 96, only 1.5 times as much.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), S.fd.showDashed()]));
    S.hook = await ctx.ask(w, { default: 'less' });
    ctx.say('Saved. We\'ll see how wheat depends on workers and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== inputs, fixed and variable, short run and long run
  beat('inputs', {
    learn: 'Every firm turns inputs into output. This farm\'s inputs are land and labor, the workers\' work; its output is bushels of wheat.',
    teach: 'See the farm\'s inputs and its output.',
    ask: 'What are the farm\'s inputs, and what is its output?',
    answer: 'Land and labor go in; bushels of wheat come out. Every firm turns inputs into output.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.fl = FIG.flow(ctx);
    camNow(ctx, FIG.boxOf(ctx));
    await ctx.play(S.fl.show());
  });

  beat('fixed-variable', {
    learn: 'The farm can\'t change its land for now, so land is a fixed input. It can hire workers any time, so labor is a variable input.',
    teach: 'Spot the fixed and variable input.',
    ask: 'Which input can the farm change, and which can it not?',
    answer: 'It can\'t change its land for now: a fixed input. It can hire workers any time: labor is a variable input.',
  }, async (ctx) => {
    paint(ctx, [['fixed input', K.peri, 'text'], ['variable input', K.lav, 'text']]);
    ctx.say();
    await ctx.play(S.fl.showFixed());
  });

  beat('short-long', {
    learn: 'Given enough time, the farm could buy more land. While some input is fixed, that\'s the short run; once every input can change, the long run.',
    teach: 'Compare the short run with the long run.',
    ask: 'What do short run and long run mean?',
    answer: 'The short run is a stretch of time when some input is fixed; the long run is when every input can change, because enough time has passed.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.fl.showLater());
  });

  // ================================================================== the production function: a table of workers and wheat
  beat('table', {
    learn: 'On its 10 acres, 1 worker grows 19 bushels, 2 grow 36, 3 grow 51. This workers-to-wheat list is the farm\'s production function.',
    teach: 'Read the workers-to-wheat table.',
    ask: 'How does the farm\'s wheat depend on its workers?',
    answer: 'With 10 acres: 0 workers grow 0 bushels, 1 grows 19, 2 grow 36, 3 grow 51. The list linking the workers to the wheat is the production function.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.tbl = mkTable(ctx, { opts: { place: 'center' } });
    await ctx.play(S.tbl.show());
  });

  const MP5 = [{ id: 'm11', text: '11 bushels' }, { id: 'm75', text: '75 bushels' }, { id: 'm19', text: '19 bushels' }];
  const MP5_SAY = {
    m11: 'Right: 75 − 64 = 11 bushels. That\'s what the 5th worker adds on top of the first four.',
    m75: '75 bushels is what all 5 workers grow together. The 5th alone adds the jump: 75 − 64 = 11.',
    m19: '19 is what the 1st worker added. By the 5th, the jump is only 75 − 64 = 11 bushels.',
  };
  beat('mp-guess', {
    learn: '4 workers grow 64 bushels and 5 workers grow 75. How much extra wheat does the 5th worker add?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How many extra bushels does the 5th worker add?',
    answer: '11 = 75 − 64: the 5th worker\'s marginal product.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    // the same table, now with a column for what each added worker adds, scrolled to the 4th and 5th workers
    const w = (S.mpW = options(ctx, MP5, { layout: 'row' }));
    S.optB = w.inset().bottom;
    await ctx.play(S.tbl.hide());
    S.tbl = mkTable(ctx, { marginal: true, opts: { place: 'center', start: 4, offset: { top: () => -(S.optB || 0) / 2 } } });
    S.arr = S.tbl.arrows('mp');
    headOf(S.tbl).setContent('\\text{Extra}');
    for (let i = 0; i < 8; i++) S.arr.set(i, '\\text{?}');
    S.tbl.highlight('r5');
    await ctx.play(S.tbl.show());
    await ctx.play(S.arr.show({ lag: 0.1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm11' });
    ctx.say(MP5_SAY[g] || MP5_SAY.m11, 'The 5th worker adds 11 bushels.');
    await ctx.play(w.reveal('m11'));
    S.arr.set(4, null);
    await ctx.play(S.arr.flash(4));
    await ctx.wait(1);
  });

  // a row highlight that stops at the cells (the kit's runs across the marginal column too, and crosses its "+11")
  const cellsHl = (ctx, T0, rowId, colIds) => {
    const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', closed: true, stroke: '#FFFFFF', width: 1.5, fill: '#FFFFFF', fillOpacity: 0.1, z: 39, join: 'miter', cap: 'butt' });
    m.addUpdater(() => {
      const a = T0.cell(rowId, colIds[0]), b = T0.cell(rowId, colIds[colIds.length - 1]);
      if (!a || !b) { m.pts = [[-999, -999], [-998, -999], [-998, -998]]; return; }
      const x1 = b.x + b.w, y1 = a.y + a.h;
      m.pts = [[a.x, a.y], [x1, a.y], [x1, y1], [a.x, y1]];
    });
    ctx.scene.add(m); ctx.scene.requestRender();
    return m;
  };
  const MPL_GEN = `${gold('\\mathrm{MPL}')} = \\dfrac{\\Delta Q}{\\Delta L}`;
  const MPL_NUM = `${gold('\\mathrm{MPL}')} = \\dfrac{75 - 64}{5 - 4} = ${gold('11')}`;
  beat('mp-name', {
    learn: 'Like marginal cost, it is a "one more" amount: what one more worker adds (Δ means change). It is called MPL, for marginal product of labor.',
    teach: 'Watch the numbers slot into the formula.',
    ask: 'What is the marginal product of labor, and how is it written?',
    answer: 'MPL = ΔQ/ΔL: the change in output (ΔQ) from one more worker (ΔL = 1). The 5th worker: (75 − 64)/(5 − 4) = 11 bushels.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    await ctx.play(S.mpW.hide());
    S.optB = 0;
    S.tbl.highlight(null);
    S.hlc = cellsHl(ctx, S.tbl, 'r5', ['l', 'q']);
    headOf(S.tbl).setContent('\\mathrm{MPL}');
    S.eqs = eqsOf(ctx, { place: 'top' });
    await ctx.play(S.eqs.add(MPL_GEN, { id: 'm' }).anim);
    // the 75 and the 64 fly in from the table's cells
    const donors = S.tbl.mobs.filter((m) => m && (m.content === '75' || m.content === '64'));
    await ctx.play(S.eqs.replace('m', MPL_NUM, { extra: donors, runTime: 1.4 }));
    await ctx.play(S.arr.flash(4));
  });

  beat('mp-arrows', {
    learn: 'Down the list, each new worker adds less: 19 bushels, then 17, then 15, and the 8th worker adds only 5.',
    teach: 'Watch each worker\'s extra wheat shrink.',
    ask: 'How does each new worker\'s extra wheat change down the list?',
    answer: 'It shrinks: 19, 17, 15, 13, 11, 9, 7, 5 bushels. Each worker adds less than the one before.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    for (let i = 0; i < 8; i++) S.arr.set(i, null);
    S.tbl.highlight(null);
    if (S.hlc) { ctx.scene.remove(S.hlc); S.hlc = null; }
    await ctx.play(AnimGroup([S.eqs.remove('m'), S.tbl.scrollTo('r1', { runTime: 0.6 })]));
    await ctx.play(S.arr.show({ lag: 0.12 }));
    await ctx.play(S.tbl.scrollTo('r5', { runTime: 0.9 }));
    await ctx.play(S.tbl.scrollTo('r8', { runTime: 0.9 }));
    await ctx.wait(0.5);
  });

  // ================================================================== the total product curve
  beat('tp-points', {
    learn: 'Each row becomes a point: workers across, wheat up. Joined, they make the total product curve, TP.',
    teach: 'Watch each row drop onto the graph.',
    ask: 'What do the rows of the table look like on a graph?',
    answer: 'Each row is a point: workers across, bushels up. Joined, the points make the total product curve, TP.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.tbl = mkTable(ctx, { marginal: true });
    headOf(S.tbl).setContent('\\mathrm{MPL}');
    S.tp = MICRO.axes(ctx.scene, tpOpts());
    S.tbl.arrows('mp');
    await ctx.play(cam(ctx, S.tp.region(0.4), S.tbl.inset(), 0.5));
    await ctx.play(AnimGroup([S.tbl.show(), S.tp.show({ runTime: 1 })]));
    await ctx.play(S.tbl.arrows('mp').show({ lag: 0.05 }));
    const drop = (ids) => LaggedStart(ids.map((l) => S.tbl.drop('r' + l, S.tp, { q: 'l', c: 'q' })), { lagRatio: 0.3 });
    await ctx.play(drop([0, 1, 2, 3]));
    await ctx.play(S.tbl.scrollTo('r5', { runTime: 0.5 }));
    await ctx.play(drop([4, 5, 6, 7]));
    await ctx.play(S.tbl.scrollTo('r8', { runTime: 0.5 }));
    await ctx.play(drop([8]));
    S.tpDots = S.tbl.dropped('q');
    S.tpC = S.tp.curve('tp', { production: P10, label: '\\mathrm{TP}' });
    await ctx.play(S.tpC.show({ runTime: 1.6 }));
  });

  const SLOPE = [{ id: 'flatter', text: 'It gets flatter' }, { id: 'steeper', text: 'It gets steeper' }, { id: 'straight', text: 'It stays straight' }];
  const SLOPE_SAY = {
    flatter: 'Right: each step across is one more worker, but each climbs fewer bushels: 19, then 17, then 15. So it flattens.',
    steeper: 'Each worker adds fewer bushels than the last, so each step climbs less. The curve flattens.',
    straight: 'It would be straight if every worker added the same wheat. They add less and less, so it bends over.',
  };
  beat('slope-guess', {
    learn: 'Follow the TP curve from 0 workers to 8. As the farm hires more workers, how does the curve\'s slope change?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How does the TP curve\'s slope change as workers are added, and why?',
    answer: 'It flattens: each one-worker step rises by fewer bushels (19, 17, 15, …).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.slopeW = options(ctx, SLOPE));
    await ctx.play(AnimGroup([S.tbl.hide(), S.tpDots.hide(), cam(ctx, S.tp.region(0.4), { bottom: w.inset().bottom }, 0.7)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'flatter' });
    ctx.say(SLOPE_SAY[g] || SLOPE_SAY.flatter, 'The TP curve flattens.');
    await ctx.play(w.reveal('flatter'));
    await ctx.wait(1);
  });

  beat('slope-is-mp', {
    learn: 'Slope is rise over run. From 0 to 1 worker the curve rises 19 bushels; from 7 to 8, just 5. The slope of TP is the MPL.',
    teach: 'Compare the first and last steps\' rises.',
    ask: 'How is the slope of the TP curve related to the marginal product?',
    answer: 'They are the same: over one worker the curve rises by that worker\'s marginal product, 19 for the first worker and 5 for the 8th.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    await ctx.play(AnimGroup([S.slopeW.hide(), cam(ctx, S.tp.region(0.4), {}, 0.6)]));
    S.legs1 = S.tp.legs([0, 0], [1, 19], { run: { color: K.text }, rise: { color: K.gold, label: '19' } });
    S.run1 = Text('1 worker', { at: S.tp.w([0.5, 0]), size: sizeOf(ctx, 16, 13), color: K.text, dy: 40 * ctx.uiScale, z: 22 });
    await ctx.play(AnimGroup([S.legs1.show({ runTime: 0.9 }), Write(S.run1, { runTime: 0.6 })]));
    await ctx.wait(0.8);
    await ctx.play(AnimGroup([S.legs1.hide(), fadeOf([S.run1], 0.4)]));
    // the labels are plain Text: the kit's run label is KaTeX (italic "1worker"), and its rise label would sit on the TP label
    S.legs2 = S.tp.legs([7, 91], [8, 96], { run: { color: K.text }, rise: { color: K.gold } });
    const u = ctx.uiScale;
    S.run2 = Text('1 worker', { at: S.tp.w([7.5, 91]), size: sizeOf(ctx, 16, 13), color: K.text, dy: (ctx.narrow ? 30 : 16) * u, z: 22 });
    // right of the leg at its foot: left of it sits on the curve, and higher up it meets the TP label
    S.rise2 = Text('5', { at: S.tp.w([8, 90.5]), align: 'left', size: sizeOf(ctx, 17, 14), color: K.gold, dx: 8 * u, dy: (ctx.narrow ? 8 : 0) * u, z: 22 });
    S.legs2.extra = [S.run2, S.rise2];
    await ctx.play(AnimGroup([S.legs2.show({ runTime: 0.9 }), Write(S.run2, { runTime: 0.9 }), Write(S.rise2, { runTime: 0.9 })]));
  });

  // ================================================================== the marginal product curve, beside TP
  const UNITS_Q = 'Quantity of labor (workers)';
  beat('mp-curve', {
    learn: 'As with marginal cost, each MPL sits halfway between worker counts: the 5th worker\'s 11 at 4½. MPL slopes down.',
    teach: 'Watch each arrow drop to the graph.',
    ask: 'How is the MPL curve drawn?',
    answer: 'Each worker\'s MPL is plotted halfway between its two worker counts (the 5th worker\'s 11 at 4½). Joined, the points make the MPL curve, which slopes down.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    // two panels on stage: the table is a 2-row strip at the top (plan part 1, panel rule), never beside them
    S.tbl = mkTable(ctx, { marginal: true, opts: { window: 2, place: 'top' } });
    headOf(S.tbl).setContent('\\mathrm{MPL}');
    S.tbl.arrows('mp');
    const ti = S.tbl.inset();
    S.pan = MICRO.panels(ctx.scene, { totals: S.tp, units: unitsOpts(), insets: ti });
    // S.tp has not moved to its slot yet, so frame the two slots (the units panel's padding on every side of both)
    const ru = S.pan.units.region(0.4), su = S.pan.slot('units'), st = S.pan.slot('totals');
    const both = [Math.min(ru[0], st[0] + ru[0] - su[0]), Math.min(ru[1], st[1] + ru[1] - su[1]), Math.max(ru[2], st[2] + ru[2] - su[2]), Math.max(ru[3], st[3] + ru[3] - su[3])];
    S.pan.both = both;
    await ctx.play(AnimGroup([cam(ctx, both, ti, 0.8), fadeOf([S.legs2.mobs, S.legs2.extra], 0.4), S.tbl.show()]));
    await ctx.play(S.tbl.arrows('mp').show({ lag: 0.05 }));
    await ctx.play(S.pan.show({ runTime: 1 }));
    // the strip holds one step at a time: scroll to each pair of rows, then drop that step's arrow
    for (let i = 0; i < 8; i++) {
      await ctx.play(S.tbl.scrollTo('r' + (i + 1), { runTime: i ? 0.25 : 0.01 }));
      await ctx.play(S.tbl.dropArrow('mp', i, S.pan.units));
    }
    S.mpDots = S.tbl.dropped('marginal:mp');
    S.mpC = S.pan.units.curve('mp', { production: P10, label: '\\mathrm{MPL}', color: K.gold });
    await ctx.play(S.mpC.show({ runTime: 1.4 }));
  });

  const SPOTS = (n) => `spots: ${Math.min(n, 3)} of 3`;
  const EXPLORE_DONE = 'They match everywhere: the slope of TP is the MPL. As MPL falls, the TP curve flattens.';
  beat('slope-explore', {
    learn: 'Drag the white dot along the axis. At each spot, compare the TP curve\'s slope over one worker with the MPL.',
    teach: 'Drag the white dot along the axis.',
    ask: 'Does the TP curve\'s slope over one worker match the MPL at every number of workers?',
    answer: 'Yes. Wherever the dot is, the slope of TP over one worker equals the MPL: the slope of TP is the MPL. As MPL falls, TP flattens.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    S.spots = [];
    const readout = [
      { id: 'slope', tex: '\\text{slope of TP}', value: (l) => P10.at('tp', l + 0.5) - P10.at('tp', l - 0.5), fmt: 'int' },
      { id: 'mpl', tex: '\\mathrm{MPL}', value: 'mp', color: K.gold, fmt: 'int' },
    ];
    const cur = (S.cur = MICRO.cursor(S.pan, { q: 0.5, snap: 0.5, range: [0.5, 7.5], schedule: P10, chord: { key: 'tp', run: 1 }, marks: ['mp'], readout }));
    S.counter = T(SPOTS(0), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(AnimGroup([S.tbl.hide(), S.mpDots.hide(), cam(ctx, S.pan.region(0.4), ins(cur.inset(), counterIns(ctx)), 0.7)]));
    const update = () => {
      S.counter.setContent(SPOTS(S.spots.length));
      Object.assign(ctx.store, { q: cur.q(), spots: S.spots.slice() });
      if (S.spots.length >= 3 && !S.told) { S.told = true; try { ctx.say(EXPLORE_DONE, 'The slope of TP is the MPL.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    };
    cur.on('release', ({ q, moved }) => {
      if (moved !== false && S.spots.every((s) => Math.abs(s - q) >= 1 - 1e-9)) S.spots.push(q);
      update();
    });
    await ctx.play(AnimGroup([cur.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) {
      if (ctx.store.q !== undefined) cur.setQ(ctx.store.q);
      S.spots = (ctx.store.spots || []).slice();
      S.counter.setContent(SPOTS(S.spots.length));
      if (S.spots.length >= 3) { S.told = true; ctx.say(EXPLORE_DONE, 'The slope of TP is the MPL.'); }
      cur.lock();
      return;
    }
    await ctx.explore({ done: () => S.spots.length >= 3, progress: () => Math.min(S.spots.length, 3) });
    cur.lock();
    await moveOn(ctx);
  });

  // ================================================================== diminishing returns, and why
  const CARD = { name: 'diminishing returns', text: 'When more of one input is added while every other input stays fixed, and each added unit adds less output than the last, there are diminishing returns to that input.' };
  beat('dim-name', {
    learn: 'When more of one input, all else fixed, makes its marginal product fall, that\'s diminishing returns. The workers are equally able. So why?',
    teach: 'Read the card: diminishing returns.',
    ask: 'What are diminishing returns?',
    answer: 'When more of one input, with all other inputs fixed, makes its marginal product fall. The workers are all equally able, so something else must explain it.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    await ctx.play(fadeOf([S.cur.mobs, S.cur.readout && S.cur.readout.mobs, S.counter], 0.5));
    S.card = CH10.card(ctx.scene, CARD, { place: 'bottom', width: ctx.narrow ? 560 : 640 });
    await ctx.play(cam(ctx, S.pan.region(0.4), S.card.inset(), 0.6));
    await ctx.play(AnimGroup([S.card.show(), S.mpC.flash()]));
  });

  const WHY = [{ id: 'land', text: 'Each shares less of the 10 acres' }, { id: 'skill', text: 'Later hires are less skilled' }, { id: 'tired', text: 'Workers get tired as they\'re added' }];
  const WHY_SAY = {
    land: 'Right: the land doesn\'t grow. Each new worker has a smaller share of the same 10 acres to work.',
    skill: 'The workers are all equally able. What changes is the land each one has: the same 10 acres split more ways.',
    tired: 'Adding a worker doesn\'t tire the others. What shrinks is each one\'s share of the 10 fixed acres.',
  };
  beat('why-guess', {
    learn: 'Every worker on this farm is just as able as the others. So why does each new one add less wheat?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why does each added worker add less?',
    answer: 'The land is fixed: each new worker works a smaller share of the same 10 acres, so adds less output.',
  }, async (ctx) => {
    paint(ctx);
    await ctx.play(fadeOf([S.pan.mobs, S.card.mobs], 0.5));
    ctx.say();
    const w = (S.whyW = options(ctx, WHY));
    S.fd2 = FIG.field(ctx);
    await ctx.play(cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.5));
    await ctx.play(S.fd2.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'land' });
    ctx.say(WHY_SAY[g] || WHY_SAY.land, 'The land is fixed.');
    await ctx.play(w.reveal('land'));
    await ctx.wait(1);
  });

  beat('acres-share', {
    learn: '1 worker farms all 10 acres; 2 get 5 acres each; 3 get 3⅓. Each new worker has less land, so adds less wheat.',
    teach: 'Watch the 10 acres get split.',
    ask: 'How much land does each worker get as workers are added?',
    answer: '1 worker: all 10 acres; 2 workers: 5 acres each; 3 workers: 3⅓ acres each. Less land for each, so less extra wheat.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.whyW.hide(), fadeOf(S.fd2.allMobs, 0.5)]));
    S.ac = FIG.acres(ctx);
    await ctx.play(cam(ctx, FIG.BOX, {}, 0.5));
    await S.ac.run(ctx);
  });

  // ================================================================== other things equal: more land
  beat('other-equal', {
    learn: 'This is an "other things equal" claim: it holds while everything else, here the 10 acres, stays fixed. What if the land changes too?',
    teach: 'Note what was held fixed.',
    ask: 'What does diminishing returns hold fixed, and what if that changes?',
    answer: 'Everything else except the one input: here the 10 acres of land. Diminishing returns is an "other things equal" statement; the next beats change the land.',
  }, async (ctx) => {
    paint(ctx);
    await ctx.play(fadeOf(S.ac.mobs, 0.5));
    ctx.say();
    makePanels(ctx, {});
    camNow(ctx, S.pan.region(0.4));
    await ctx.play(AnimGroup([S.pan.show({ runTime: 0.8 }), S.tpC.show({ runTime: 1 }), S.mpC.show({ runTime: 1 })]));
    await ctx.play(AnimGroup(landNotes(ctx, 'land: 10 acres', K.muted).map((n) => Write(n, { runTime: 0.6 }))));
  });

  const LAND = [{ id: 'up', text: 'It shifts up' }, { id: 'down', text: 'It shifts down' }, { id: 'same', text: 'It stays the same' }];
  const LAND_SAY = {
    up: 'Right: with more land each worker grows more wheat, so the whole TP curve moves up.',
    same: 'More land gives each worker more to farm, so once any workers are hired, every number of them grows more wheat. TP moves up.',
    down: 'More land can only help each worker grow more wheat. The TP curve moves up, not down.',
  };
  beat('land-guess', {
    learn: 'The farm doubles its land to 20 acres. With the same workers as before, how does its TP curve change?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If the fixed input grows from 10 to 20 acres, what happens to the TP curve?',
    answer: 'It shifts up: any number of workers (above zero) grows more wheat on more land.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.landW = options(ctx, LAND));
    await ctx.play(AnimGroup([cam(ctx, S.pan.region(0.4), { bottom: w.inset().bottom }, 0.6),
      ...[S.nTp, S.nMp].map((n) => E.Transform(n, { color: K.peri }, { runTime: 0.6 }))]));
    S.nTp.setContent('land: 20 acres'); S.nMp.setContent('land: 20 acres');
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'up' });
    ctx.say(LAND_SAY[g] || LAND_SAY.up, 'The TP curve shifts up.');
    await ctx.play(w.reveal('up'));
    // the windows widen so the 20-acre curves fit; the 10-acre curves visibly squeeze down
    await ctx.play(AnimGroup([S.pan.totals.setWindow(W20.tp, { runTime: 1.2 }), S.pan.units.setWindow(W20.mp, { runTime: 1.2 })]));
    await ctx.wait(0.5);
  });

  beat('tp20', {
    learn: 'With 20 acres, TP sits above the 10-acre curve once any workers are hired, and so does MPL: each worker has more land to work.',
    teach: 'Compare the new curves with the old.',
    ask: 'How do the 20-acre curves compare with the 10-acre ones?',
    answer: 'Both are higher at every number of workers above zero: with more land each worker grows more wheat and adds more.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    await ctx.play(S.landW.hide());
    await ctx.play(cam(ctx, S.pan.region(0.4), {}, 0.5));
    S.tpC.label.setContent('\\mathrm{TP}_{10}');
    S.mpC.label.setContent('\\mathrm{MPL}_{10}');
    await ctx.play(AnimGroup([E.Transform(S.tpC.mob, { opacity: 0.5 }, { runTime: 0.6 }), E.Transform(S.mpC.mob, { opacity: 0.5 }, { runTime: 0.6 })]));
    S.tp20 = S.pan.totals.curve('tp', { production: P20, label: '\\mathrm{TP}_{20}' });
    S.mp20 = S.pan.units.curve('mp', { production: P20, label: '\\mathrm{MPL}_{20}', labelAt: 6, color: K.gold });
    await ctx.play(S.tp20.show({ runTime: 1.2 }));
    await ctx.play(S.mp20.show({ runTime: 1.2 }));
  });

  beat('still-dim', {
    learn: 'But MPL still falls on 20 acres: the land is fixed again, just bigger. Changing a fixed input shifts both curves; it doesn\'t end diminishing returns.',
    teach: 'Watch both MPL curves fall.',
    ask: 'Does more land end diminishing returns?',
    answer: 'No. With 20 acres the land is fixed again, so MPL still falls. Changing the fixed input shifts both curves; it doesn\'t end diminishing returns.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    ctx.say();
    const mk = (q, c) => S.pan.units.marker(q, c, 'down', { color: K.muted, length: 26 });
    S.downs = [mk(2.5, 24 + 4), mk(5.5, 15 + 4), mk(2.5, 15 + 4), mk(5.5, 9 + 4)];
    await ctx.play(AnimGroup([S.mp20.flash(), S.mpC.flash()]));
    await ctx.play(LaggedStart(S.downs.map((m) => m.show({ runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // ================================================================== Malthus
  beat('malthus', {
    learn: 'In 1798 Malthus feared that on fixed land food would fall behind people. Better farming methods have lifted the curves instead, so far.',
    teach: 'Recall Malthus and fixed land.',
    ask: 'What did Malthus fear, and what happened?',
    answer: 'On fixed land, he said, each added farmer adds less, so food falls behind people. Better farming methods have so far lifted the curves instead; diminishing returns still holds when methods stay the same.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.ml = FIG.malthus(ctx);
    camNow(ctx, FIG.boxOf(ctx));
    await ctx.play(S.ml.show());
    await ctx.play(S.ml.showLift());
  });

  // ================================================================== your turn: the ice maker
  const ICE_ROWS = () => FIG.KW.map((k, i) => ({ id: 'k' + k, cells: { kw: k, ice: FIG.ICE[i] } }));
  const iceTable = (ctx, marginal) => MICRO.table(ctx.scene, Object.assign({
    id: 'yt', window: 4, place: 'auto', pager: true, narrowCols: ['kw', 'ice'], start: ctx.narrow ? 2 : 1, // the last rows: the 2,800 and the +400
    cols: [{ id: 'kw', head: '\\text{kW}', fmt: 'int' }, { id: 'ice', head: '\\text{Ice (lb)}', fmt: 'int' }],
    rows: ICE_ROWS(),
  }, marginal ? { marginal: [{ id: 'mp', of: 'ice', head: '\\mathrm{MP}', color: K.gold, fmt: 'int', sign: true }] } : {}));
  const ICE = [{ id: 'm400', text: '400 pounds' }, { id: 'm700', text: '700 pounds' }, { id: 'm2800', text: '2,800 pounds' }, { id: 'm600', text: '600 pounds' }];
  const ICE_SAY = {
    m400: 'Right: 2,800 − 2,400 = 400 pounds. Each kilowatt adds less, 1,000, 800, 600, 400: diminishing returns.',
    m700: 'Not quite. The next beat shows why 700 is the tempting answer.',
    m2800: '2,800 pounds is all the ice from 4 kilowatts. The 4th alone adds 2,800 − 2,400 = 400.',
    m600: '600 is what the 3rd kilowatt adds (2,400 − 1,800). The 4th adds less: 400.',
  };
  beat('your-turn', {
    learn: 'Your turn. An ice maker has one machine and adds electricity, in kilowatts. How much extra ice does the 4th kilowatt make?',
    teach: 'Tap one of the four boxes below.',
    ask: 'How much ice does the 4th kilowatt add, and does the ice maker show diminishing returns?',
    answer: '400 pounds (2,800 − 2,400); yes, the marginal products 1,000, 800, 600, 400 fall as electricity is added with the machine fixed.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const w = (S.iceW = options(ctx, ICE, { markWrong: true, layout: ctx.narrow ? 'column' : 'row' }));
    S.mc = FIG.machine(ctx);
    S.yt = iceTable(ctx, false);
    const box = FIG.MACHINE_BOX;
    camNow(ctx, box, ins(S.yt.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.mc.show(), S.yt.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm400' });
    ctx.say(ICE_SAY[g] || ICE_SAY.m400, g === 'm400' ? 'The 4th kilowatt adds 400 pounds.' : 'Not that one: see the next beat.');
    await ctx.play(w.reveal('m400'));
    await ctx.wait(1);
  });

  const MP_GEN = `${gold('\\mathrm{MP}')} = \\dfrac{\\Delta Q}{\\Delta \\text{kW}}`;
  const MP_NUM = `${gold('\\mathrm{MP}')} = \\dfrac{2{,}800 - 2{,}400}{4 - 3} = ${gold('400')}`;
  beat('your-turn-why', {
    learn: '700 is tempting: it\'s 2,800 ÷ 4, the average per kilowatt. But marginal means the last one: 2,800 − 2,400 = 400 pounds.',
    teach: 'Compare the average with the last kilowatt.',
    ask: 'Why is 700 the tempting answer, and why is it wrong?',
    answer: '700 = 2,800 ÷ 4 is the average ice per kilowatt. "Marginal" means what the last kilowatt adds: 2,800 − 2,400 = 400 pounds.',
  }, async (ctx) => {
    paint(ctx, [TG('MP')]);
    ctx.say();
    await ctx.play(AnimGroup([S.iceW.hide(), fadeOf(S.mc.mobs, 0.5), S.yt.hide()]));
    S.yt = iceTable(ctx, true);
    S.yt.arrows('mp');
    S.eqs = eqsOf(ctx, { place: 'bottom' });
    await ctx.play(S.yt.show());
    await ctx.play(S.eqs.add('2{,}800 \\div 4 = 700', { id: 'avg', color: K.muted }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 1);
    await ctx.play(S.eqs.strike('avg'));
    await ctx.play(S.yt.arrows('mp').show({ lag: 0.3 }));
    await ctx.play(S.eqs.add(MP_GEN, { id: 'mp' }).anim);
    await ctx.play(S.eqs.replace('mp', MP_NUM, { runTime: 1.4 }));
  });

  // ================================================================== the hook resolved
  const RESOLVE_SAY = {
    less: 'You picked less than twice as much: right. 4 workers grow 64 bushels, 8 grow 96: 1.5 times. The last four add 32; the first four added 64.',
    double: 'You picked twice as much. But 4 workers grow 64 bushels and 8 grow 96: 1.5 times as much. The last four add 32; the first four added 64.',
    more: 'You picked more than twice as much. But 4 workers grow 64 bushels, 8 grow 96: 1.5 times. The last four add 32, the first four 64.',
  };
  beat('resolve', {
    learn: 'Back to the farm: 4 workers grow 64 bushels, 8 grow 96, only 1.5 times as much. The last four add 32 bushels, the first four added 64.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'Does doubling the workers double the wheat?',
    answer: 'No: 4 workers grow 64 bushels and 8 grow 96, only 1.5 times as much. The first four workers add 19 + 17 + 15 + 13 = 64; the next four only 11 + 9 + 7 + 5 = 32, because each shares less of the same land.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.tp = MICRO.axes(ctx.scene, tpOpts());
    S.tpC = S.tp.curve('tp', { production: P10, label: '\\mathrm{TP}' });
    const w = (S.hookW = options(ctx, HOOK));
    w.setDraft(S.hook); w.lock();
    const ei = ins(S.eqs.inset(), { bottom: w.inset().bottom });
    camNow(ctx, S.tp.region(0.4), ei);
    const g4 = S.tp.point('a4', [4, 64], { name: '64', nameDir: 'upleft' }), g8 = S.tp.point('a8', [8, 96], { name: '96', nameDir: ctx.narrow ? 'downright' : 'upleft' });
    const guides = [S.tp.hline(64, { to: 4 }), S.tp.vline(4, { to: S.tpC }), S.tp.hline(96, { to: 8 }), S.tp.vline(8, { to: S.tpC })];
    await ctx.play(AnimGroup([S.tp.show({ runTime: 0.8 }), S.tpC.show({ runTime: 1 })]));
    await ctx.play(LaggedStart([...guides.map((g) => g.show({ runTime: 0.4 })), g4.show(), g8.show()], { lagRatio: 0.15 }));
    await ctx.play(S.eqs.add('96 \\overset{?}{=} 2 \\times 64', { id: 'r' }).anim);
    await ctx.play(S.eqs.replace('r', '96 = 1.5 \\times 64', { runTime: 1.2 }));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1);
    ctx.say(RESOLVE_SAY[S.hook] || RESOLVE_SAY.less, 'Not twice: 1.5 times.');
    await ctx.play(w.reveal('less'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A production function links inputs to output. In the short run some input is fixed; in the long run none is.',
    'MPL = ΔQ/ΔL, the marginal product of labor, is what one more worker adds. It is the slope of TP.',
    'Diminishing returns: with other inputs fixed, each added unit adds less, so TP flattens and MPL falls.',
    'More of the fixed input shifts TP and MPL up, but MPL still falls.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'A production function links inputs to output; in the short run some input is fixed. MPL = ΔQ/ΔL is what one more worker adds, and the slope of TP. With other inputs fixed, each added unit adds less (diminishing returns). More of the fixed input shifts TP and MPL up, but MPL still falls.',
  }, async (ctx) => {
    paint(ctx, MPL_WORDS());
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 640 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: the farm pays $\\text{\\textdollar}400$ for its land and $\\text{\\textdollar}200$ for each worker. What does each bushel of wheat cost it?',
    teach: 'Next: Firm Costs',
    ask: 'What will the next lesson ask?',
    answer: 'With land costing $\\text{\\textdollar}400$ and each worker $\\text{\\textdollar}200$, what does each bushel of wheat cost the farm? The marginal product shows why costs rise: $\\text{\\textdollar}200$ divided by a falling MPL.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.tz = FIG.teaser(ctx);
    camNow(ctx, FIG.BOX);
    await ctx.play(S.tz.showAll());
  });

  root.LESSON = { title: 'The Production Function', beats, tint: [] };
})(window);
