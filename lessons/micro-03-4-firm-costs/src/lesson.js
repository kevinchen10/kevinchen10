// "Firm Costs": the opening quote, then the beats, written for someone meeting costs for the first time: every object is on screen
// before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (farm)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson (the course's colors): fixed cost FC and average fixed cost AFC periwinkle; variable cost
// VC and AVC lavender; total cost TC and average total cost ATC teal; marginal cost MC gold (also the extra bushels each worker adds
// and the cost of each pie); white the workers, bushels, cases, pies and point names; gray axes, notes and counters. The learner's
// guess yellow, the truth blue; green and red only mean right and wrong. In the grades scene the new grade is gold (it plays MC's
// part) and the average teal (it plays ATC's part); no cost curve is on stage there.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line } = E;
  const FIG = root.FIG, K = FIG.K, N = FIG.N;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  // a dollar amount inside a caption: a formula span, so the caption's own $...$ pairing is never confused
  const usd = (s) => `$\\text{\\textdollar}${s}$`;
  const tex$ = (s) => `\\$${s}`; // inside a formula label
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const rowOptions = (ctx, items, o = {}) => options(ctx, items, Object.assign({ layout: 'row' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // an Anim made of a kit Anim with a shorter time (a row dropping from a table, a scroll)
  const quick = (a, rt) => { a.runTime = rt; return a; };
  const now = (ctx, fn) => { const a = new E.Anim({ runTime: 0.01 }, { finish: fn }); a.scene = ctx.scene; return a; };
  // the money in a table or readout, as the kit writes it
  const $ = (v, kind) => MICRO.fmt(v, { kind: kind || 'money' });
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const ab = (k) => col(K[k.toLowerCase()], `\\mathrm{${k.toUpperCase()}}`);
  const gray = (s) => col(K.muted, s);

  // caption tints: every earlier entry is cleared first, so each caption carries only its own colors (at most three per caption)
  const TINT = { FC: 'fc', VC: 'vc', TC: 'tc', MC: 'mc', ATC: 'atc', AFC: 'afc', AVC: 'avc', 'fixed cost': 'fc', 'variable cost': 'vc', 'total cost': 'tc',
    'marginal cost': 'mc', 'average total cost': 'atc', 'average fixed cost': 'afc', 'average variable cost': 'avc', 'ΔTC': 'tc', 'extra bushels': 'mc',
    average: 'atc', 'next grade': 'mc' };
  const paint = (ctx, names = []) => ctx.tint([...Object.keys(TINT).map((p) => [p, null]), ...names.map((n) => [n, K[TINT[n]], 'text'])]);
  // the explore counter, just above the caption band
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 320 }, o));
  const cardOf = (ctx, c, o = {}) => CH10.card(ctx.scene, c, Object.assign({ place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }, o));
  const W_ = FIG.wheat = {};

  // ================================================================== the wheat farm
  beat('farm', {
    learn: `A wheat farm works 10 acres. The land costs ${usd('400')} however much wheat it grows, and every worker it hires costs ${usd('200')}.`,
    teach: 'Meet the wheat farm and its two costs.',
    ask: 'What does the wheat farm have to pay for?',
    answer: 'Its land, $400 whatever it grows, and each worker it hires, $200 apiece.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    S.farm = FIG.farm(ctx);
    camNow(ctx, S.farm.region());
    await ctx.play(S.farm.show());
    await ctx.play(S.farm.workersIn(0, 3));
  });

  const HOOK = [{ id: 'down', text: 'It keeps going down' }, { id: 'up', text: 'It keeps going up' }, { id: 'both', text: 'Down at first, then up' }];
  beat('hook-guess', {
    learn: 'More workers grow more wheat. As the farm grows more, what happens to its cost per bushel?',
    teach: 'Tap one of the three boxes below.',
    ask: 'As the farm hires more workers and grows more wheat, what happens to its cost per bushel?',
    answer: 'Held until the end: it falls at first (the $400 for land is spread over more bushels), then rises (each new worker adds fewer bushels): lowest at 75 bushels, $18.67.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.farm.workersIn(3, 5), S.farm.more()]));
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, S.farm.region(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'both' });
    ctx.say('Saved. We\'ll work out the farm\'s cost per bushel and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ---- the production table, then the cost columns
  const prodRows = () => N.WHEAT_P.rows.map((r, i) => ({ id: `r${i}`, cells: { l: r.l, q: r.q } }));
  const prodCols = [{ id: 'l', head: '\\text{Workers } L', fmt: 'int' }, { id: 'q', head: '\\text{Bushels } Q', fmt: 'int' }];
  beat('production', {
    learn: 'On these 10 acres, 1 worker grows 19 bushels, 2 grow 36, 3 grow 51. This list is the farm\'s production function: workers in, wheat out.',
    teach: 'Read the workers-to-wheat table.',
    ask: 'What is a production function?',
    answer: 'The list of how much wheat each number of workers grows on the farm\'s 10 acres: workers in, wheat out.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.tbl = MICRO.table(ctx.scene, { id: 'prod', cols: prodCols, rows: prodRows(), window: 4 });
    camNow(ctx, [0, 0, 10, 6], S.tbl.inset());
    await ctx.play(S.tbl.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.tbl.scrollTo('r8', { runTime: 1.2 }));
  });

  beat('fewer-bushels', {
    learn: 'Each new worker adds extra bushels, but fewer each time: 19, then 17, then 15. They share the same 10 acres: diminishing returns.',
    teach: 'Watch each worker\'s extra bushels shrink.',
    ask: 'How many extra bushels does each new worker add, and why do they shrink?',
    answer: 'The first worker adds 19, then 17, 15, 13, 11, 9, 7 and 5. All the workers share the same 10 acres, so each new one adds less: diminishing returns.',
  }, async (ctx) => {
    paint(ctx, ['extra bushels']);
    ctx.say();
    await ctx.play(S.tbl.hide());
    S.tbl = MICRO.table(ctx.scene, { id: 'prod2', cols: prodCols, rows: prodRows(), window: 4, start: 0,
      marginal: [{ id: 'mp', of: 'q', head: '\\text{extra}', color: K.mc, fmt: 'int', values: N.WHEAT_P.steps.map((s) => s.mp) }] });
    camNow(ctx, [0, 0, 10, 6], S.tbl.inset());
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mp').show({ lag: 0.2 }));
  });

  // ---- the farm's cost table: fixed, variable, then total cost, beside the production numbers it came from
  const W0 = N.WHEAT;
  const wrows = (cells) => W0.rows.map((r, i) => ({ id: `r${i}`, cells: cells(r, i) }));
  const COL = {
    q: { id: 'q', head: '\\text{Bushels } Q', fmt: 'int' },
    fc: { id: 'fc', head: ab('FC'), color: K.fc, values: W0.rows.map((r) => r.fc) },
    vc: { id: 'vc', head: ab('VC'), color: K.vc, values: W0.rows.map((r) => r.vc) },
    tc: { id: 'tc', head: ab('TC'), color: K.tc, values: W0.rows.map((r) => r.tc) },
  };
  const costTable = (ctx, id, ids, filled, o = {}) => MICRO.table(ctx.scene, Object.assign({ id, window: 4,
    cols: ids.map((c) => COL[c]), rows: wrows((r) => { const cells = { q: r.q }; for (const c of filled) cells[c] = r[c]; return cells; }) }, o));
  // the equation column under a table at the same side (right on a laptop, top on a phone): the inset of the lower one covers both
  const under = (tbl) => ({ top: () => tbl.rect().h + 12 });

  beat('fixed-cost', {
    learn: `The ${usd('400')} for land is the same at 0 bushels or at 96. A cost that doesn't change with output is a fixed cost, FC.`,
    teach: 'Watch the land cost fill every row.',
    ask: 'What is a fixed cost? Which of the farm\'s costs is one?',
    answer: 'A cost that does not change with output. The $400 for the land is paid whether the farm grows 0 bushels or 96, so it is fixed cost, FC.',
  }, async (ctx) => {
    paint(ctx, ['fixed cost', 'FC']);
    ctx.say();
    await ctx.play(S.tbl.hide());
    S.tbl = costTable(ctx, 'cost1', ['q', 'fc'], []);
    camNow(ctx, [0, 0, 10, 6], S.tbl.inset());
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.fillCol('fc', { lag: 0.12 }));
  });

  beat('variable-cost', {
    learn: `Wages depend on how much wheat the farm grows: 51 bushels need 3 workers, ${usd('600')}. A cost that changes with output is a variable cost, VC.`,
    teach: 'Watch the wage column fill in.',
    ask: 'What is a variable cost? Which of the farm\'s costs is one?',
    answer: 'A cost that changes with output. Wages: 51 bushels need 3 workers, 3 × $200 = $600. Each row needs $200 more than the last, so wages are variable cost, VC.',
  }, async (ctx) => {
    paint(ctx, ['variable cost', 'VC']);
    ctx.say();
    await ctx.play(S.tbl.addCol(COL.vc));
    await ctx.play(S.tbl.fillCol('vc', { lag: 0.2 }));
  });

  const TCOPT = [{ id: 't1000', text: '$1,000' }, { id: 't600', text: '$600' }, { id: 't400', text: '$400' }];
  const TC_SAY = {
    t1000: [`Right: ${usd('400')} for the land plus ${usd('600')} in wages. Total cost is fixed cost plus variable cost: TC = FC + VC.`, ['TC', 'FC', 'VC']],
    t600: [`${usd('600')} is the wages alone. The land's ${usd('400')} is paid too, so the total is ${usd('1,000')}: TC = FC + VC.`, ['TC', 'FC', 'VC']],
    t400: [`${usd('400')} is the land alone. Add 3 workers' wages, ${usd('600')}, for ${usd('1,000')}: TC = FC + VC.`, ['TC', 'FC', 'VC']],
  };
  beat('tc-guess', {
    learn: 'Growing 51 bushels takes 3 workers. What is the farm\'s total cost for those 51 bushels?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the farm\'s total cost at 51 bushels?',
    answer: '$1,000: fixed cost $400 plus variable cost 3 × $200 = $600. Total cost is fixed cost plus variable cost: TC = FC + VC.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.tbl.hide());
    // a phone shows three columns: the three terms of the sum, the row named in the caption and the highlight
    S.tbl = costTable(ctx, 'cost2', ['q', 'fc', 'vc', 'tc'], ['fc', 'vc'], { narrowCols: ['fc', 'vc', 'tc'], start: 0 });
    S.eqs = eqsOf(ctx, { maxNarrow: 2, offset: under(S.tbl) });
    const w = (S.tcW = options(ctx, TCOPT));
    camNow(ctx, [0, 0, 10, 6], ins(S.eqs.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.scrollTo('r3', { runTime: ctx.narrow ? 0.6 : 0.01 }));
    S.tbl.highlight('r3');
    // a phone's table has no Q column: say which row is the highlighted one
    S.rowLab = null;
    if (ctx.narrow) {
      // "51" beside the highlighted row, and a line under the table that says what it counts (the Back zone leaves no room for more beside it)
      const r0 = () => S.tbl.rect();
      S.rowLab = [T('51', () => { const c = S.tbl.cell('r3', 'fc'); return [r0().x - 8, c.y + c.h / 2]; }, { size: 17, color: K.text, align: 'right' }),
        T('highlighted row: 51 bushels', () => [r0().x + r0().w / 2, r0().y + r0().h + 16], { size: 14, color: K.muted })];
      await ctx.play(FadeIn(S.rowLab, { runTime: 0.4 }));
    }
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't1000' });
    if (S.rowLab) await ctx.play(gone(ctx, S.rowLab[1])); // the equation takes the place under the table
    const s = TC_SAY[g] || TC_SAY.t1000;
    paint(ctx, s[1]);
    ctx.say(s[0], 'Total cost is fixed plus variable.');
    await ctx.play(w.reveal('t1000'));
    await ctx.play(S.eqs.add(`${ab('TC')} = ${ab('FC')} + ${ab('VC')}`, { id: 'tc', runTime: 0.7 }).anim);
    await ctx.wait(0.5);
    await ctx.play(S.eqs.replace('tc', `${col(K.tc, '\\$1{,}000')} = ${col(K.fc, '\\$400')} + ${col(K.vc, '\\$600')}`, { runTime: 1.3,
      key: [[ab('TC'), col(K.tc, '\\$1{,}000')], [ab('FC'), col(K.fc, '\\$400')], [ab('VC'), col(K.vc, '\\$600')]] }));
    await ctx.play(S.tbl.fillCol('tc', { lag: 0.15 }));
    await ctx.wait(0.6);
  });

  // ---- the total cost curve, A to I
  const wheatBox = (ctx, ax, extra) => cam(ctx, ax.region(0.4), extra, 0.8);
  beat('tc-curve', {
    learn: `Each row becomes a point: A is 0 bushels at ${usd('400')}, B is 19 bushels at ${usd('600')}. Joined up, they make the farm's total cost curve.`,
    teach: 'Watch each row drop onto the graph.',
    ask: 'How do the table\'s rows become a curve?',
    answer: 'Each row is a point: A is 0 bushels at $400, B is 19 bushels at $600, up to I at 96 bushels, $2,000. Joined up, the points make the total cost curve.',
  }, async (ctx) => {
    paint(ctx, ['total cost']);
    ctx.say();
    await ctx.play(AnimGroup([S.tbl.hide(), S.eqs.clear(), S.tcW.hide(), gone(ctx, S.rowLab)]));
    S.tbl = costTable(ctx, 'cost3', ['q', 'tc'], ['tc'], { window: 4, start: 0 });
    S.ax = FIG.wheatTC(ctx.scene);
    camNow(ctx, S.ax.region(0.4), S.tbl.inset());
    await ctx.play(AnimGroup([S.ax.show({ runTime: 0.9 }), S.tbl.show()]));
    const drops = W0.rows.map((r, i) => AnimGroup([quick(S.tbl.scrollTo(`r${i}`), 0.3), quick(S.tbl.drop(`r${i}`, S.ax, { q: 'q', c: 'tc', name: ctx.narrow && i > 1 && i < W0.rows.length - 1 ? undefined : N.POINTS[i] }), 0.5)]));
    await ctx.play(Succession(drops));
    S.tcCurve = S.ax.curve('tc', { schedule: W0, color: K.tc, label: '' });
    await ctx.play(S.tcCurve.show({ runTime: 1.4 }));
  });

  const STEEP = [{ id: 'steeper', text: 'It gets steeper' }, { id: 'flatter', text: 'It gets flatter' }, { id: 'straight', text: 'It stays straight' }];
  const STEEP_SAY = {
    steeper: `Right: every step up is another ${usd('200')}, but it buys fewer bushels across, so the curve climbs faster.`,
    flatter: `Each step is the same ${usd('200')} up but fewer bushels across: 19, then 17, then 15. So it gets steeper.`,
    straight: 'It would be straight if each worker added the same bushels. They add fewer and fewer, so it bends upward.',
  };
  beat('steeper-guess', {
    learn: 'Follow the curve from A to I. As the farm grows more wheat, how does the curve\'s slope change?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Does the total cost curve get flatter or steeper as output grows, and why?',
    answer: 'Steeper: each $200 worker adds fewer bushels, so each step rises $200 over a shorter run.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.tbl.hide());
    const w = (S.steepW = options(ctx, STEEP));
    await ctx.play(cam(ctx, S.ax.region(0.4), { bottom: w.inset().bottom + 16 }, 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'steeper' });
    ctx.say(STEEP_SAY[g] || STEEP_SAY.steeper, 'It gets steeper.');
    await ctx.play(w.reveal('steeper'));
    await ctx.wait(0.8);
  });

  beat('per-bushel', {
    learn: `Each step adds ${usd('200')}. Spread over its extra bushels, that's about ${usd('10.53')} a bushel at first, but ${usd('40')} a bushel for the last 5.`,
    teach: 'Compare the first and last steps.',
    ask: 'What does the farm pay for each extra bushel at the start, and at the end?',
    answer: 'The first step adds $200 for 19 more bushels: about $10.53 a bushel. The last step adds $200 for only 5 more: $40 a bushel.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.steepW.hide());
    await ctx.play(cam(ctx, S.ax.region(0.4), {}, 0.6));
    const ax = S.ax;
    const legs = (a, b, runL, riseL) => ax.legs(a, b, { run: { color: K.text, label: runL }, rise: { color: K.tc, label: riseL } });
    S.leg1 = legs([0, 400], [19, 600], '19', '\\$200');
    S.leg2 = legs([91, 1800], [96, 2000], '5', '\\$200');
    const gold = (tex, p) => new Label(col(K.mc, tex), { at: ax.w(p), size: ctx.narrow ? 16 : 20, color: K.mc, z: 22 });
    S.g1 = gold('\\$200 \\div 19 \\approx \\$10.53', [56, 170]);
    S.g2 = gold('\\$200 \\div 5 = \\$40', [40, 1700]);
    await ctx.play(S.leg1.show({ runTime: 0.9 }));
    await ctx.play(Write(S.g1, { runTime: 0.8 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(S.leg2.show({ runTime: 0.9 }));
    await ctx.play(Write(S.g2, { runTime: 0.8 }));
  });

  // ================================================================== the salsa maker
  const SQ = N.SALSA, SR = SQ.rows;
  const SCOL = {
    q: { id: 'q', head: '\\text{Cases } Q', fmt: 'int' },
    fc: { id: 'fc', head: ab('FC'), color: K.fc },
    vc: { id: 'vc', head: ab('VC'), color: K.vc },
    tc: { id: 'tc', head: ab('TC'), color: K.tc },
    atc: { id: 'atc', head: ab('ATC'), color: K.atc, fmt: 'cents' },
  };
  // a salsa table: the chosen columns over the rows from..to; `filled` columns hold their numbers, the others a "?" until filled;
  // `marginal` adds the gold arrows (always passed as numbers, so the table's own arithmetic never matters)
  const stable = (ctx, id, ids, o = {}) => {
    const { from = 0, to = 10, filled = ids.filter((c) => c !== 'q'), marginal = false, hole = -1, ...rest } = o;
    const rs = SR.filter((r) => r.q >= from && r.q <= to);
    const steps = SQ.steps.filter((s) => s.from >= from && s.to <= to);
    return MICRO.table(ctx.scene, Object.assign({ id, window: 4,
      cols: ids.map((c) => Object.assign({}, SCOL[c], c === 'q' ? {} : { values: rs.map((r) => r[c]) })),
      rows: rs.map((r) => { const cells = { q: r.q }; for (const c of filled) cells[c] = r[c]; return { id: `r${r.q}`, cells }; }),
      marginal: marginal ? [{ id: 'mc', of: 'tc', head: ab('MC'), color: K.mc, fmt: 'money', sign: true, values: steps.map((s) => (s.from === hole ? NaN : s.mc)) }] : [] }, rest));
  };
  // the two panels' frame, from their slots (the totals axes are only in their slot once the panels have drawn)
  const pbox = (P) => { const a = P.slot('totals'), b = P.slot('units'); return [Math.min(a[0], b[0]) - 1.7, Math.min(a[1], b[1]) - 1.3, Math.max(a[2], b[2]) + 1.5, Math.max(a[3], b[3]) + 0.9]; };
  const KIT_BOX = [0.4, 0, 9.6, 5];
  beat('salsa', {
    learn: `Now a small salsa maker. It rents its equipment for ${usd('108')} a day and counts its costs one case of salsa at a time.`,
    teach: 'Meet the salsa maker\'s cost table.',
    ask: 'What does the salsa maker pay for, and how does it count its costs?',
    answer: 'It rents its food-preparation equipment for $108 a day, and its costs are listed one case of salsa at a time.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.kit = FIG.kitchen(ctx);
    S.tbl = stable(ctx, 'salsa1', ['q', 'fc', 'vc', 'tc'], { narrowCols: ['q', 'fc', 'tc'] });
    camNow(ctx, KIT_BOX, S.tbl.inset());
    await ctx.play(S.kit.show());
    await ctx.play(S.tbl.show());
  });

  beat('salsa-tc', {
    learn: `Its total cost curve looks like the farm's: it starts at the ${usd('108')} fixed cost and climbs more and more steeply.`,
    teach: 'Watch the salsa rows become a curve.',
    ask: 'What does the salsa maker\'s total cost curve look like?',
    answer: 'Like the farm\'s: it starts at the $108 fixed cost, and climbs more and more steeply.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(FIG.fade(S.kit.mobs, 0.5));
    S.ax = FIG.salsaTotals(ctx.scene);
    camNow(ctx, S.ax.region(0.4), S.tbl.inset());
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    const drops = SR.map((r) => AnimGroup([quick(S.tbl.scrollTo(`r${r.q}`), 0.25), quick(S.tbl.drop(`r${r.q}`, S.ax, { q: 'q', c: 'tc' }), 0.4)]));
    await ctx.play(Succession(drops));
    S.tcC = S.ax.curve('tc', { schedule: SQ, color: K.tc, label: '' });
    await ctx.play(S.tcC.show({ runTime: 1.2 }));
    S.note = Text('every cost is per day', { at: [3.4, 5.55], size: ctx.narrow ? 13 : 16, color: K.muted, z: 8 });
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  beat('mc-define', {
    learn: 'The gold arrows show how much each extra case adds to total cost. That is marginal cost, MC: the cost of one more case.',
    teach: 'Read the gold arrows between the rows.',
    ask: 'What is marginal cost?',
    answer: 'The cost of one more case: the amount total cost rises when the maker makes one more. From 0 to 1 case it is $12, from 1 to 2 it is $36.',
  }, async (ctx) => {
    paint(ctx, ['marginal cost', 'MC']);
    ctx.say();
    await ctx.play(S.tbl.hide());
    S.tbl = stable(ctx, 'salsa2', ['q', 'tc'], { marginal: true, window: 5 });
    camNow(ctx, S.ax.region(0.4), S.tbl.inset());
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.3 }));
  });

  const MCOPT = [{ id: 'm180', text: '$180' }, { id: 'm876', text: '$876' }, { id: 'm110', text: '$109.50' }];
  const MC_SAY = {
    m180: `Right: ${usd('876')} − ${usd('696')} = ${usd('180')}. The 8th case's marginal cost is the jump in total cost it causes.`,
    m876: `${usd('876')} pays for all 8 cases. The 8th case alone adds only the jump: ${usd('876')} − ${usd('696')} = ${usd('180')}.`,
    m110: `${usd('109.50')} is ${usd('876')} shared over 8 cases, the cost per case so far. The 8th case itself adds ${usd('180')}.`,
  };
  beat('mc-guess', {
    learn: `Making 7 cases costs ${usd('696')} a day. Making 8 costs ${usd('876')}. How much does the 8th case add to total cost?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'What does the 8th case add to total cost?',
    answer: '$180 = $876 − $696, the change in total cost from 7 to 8 cases: the marginal cost of the 8th case.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.tbl.hide());
    S.tbl = stable(ctx, 'salsa3', ['q', 'tc'], { marginal: true, window: 4, hole: 7, start: 7 });
    const w = (S.mcW = options(ctx, MCOPT));
    camNow(ctx, S.ax.region(0.4), ins(S.tbl.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.05 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm180' });
    ctx.say(MC_SAY[g] || MC_SAY.m180, 'The 8th case adds $180.');
    await ctx.play(w.reveal('m180'));
    S.tbl.arrows('mc').set(7, '+\\$180');
    await ctx.play(S.tbl.arrows('mc').flash(7));
    await ctx.wait(0.4);
  });

  beat('mc-formula', {
    learn: 'In symbols, MC = ΔTC/ΔQ. Δ, the Greek letter delta, means "change in": the change in total cost over the change in quantity.',
    teach: 'Watch the numbers slot into the formula.',
    ask: 'What is the formula for marginal cost?',
    answer: 'MC = ΔTC/ΔQ: the change in total cost divided by the change in quantity. From 7 to 8 cases, (876 − 696) ÷ (8 − 7) = $180.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ΔTC']);
    ctx.say();
    await ctx.play(AnimGroup([S.mcW.hide(), S.tbl.hide()]));
    S.eqs = eqsOf(ctx, { maxNarrow: 2 });
    camNow(ctx, S.ax.region(0.4), S.eqs.inset());
    const dtc = col(K.tc, '\\Delta \\mathrm{TC}');
    await ctx.play(S.eqs.add(`${ab('MC')} = \\dfrac{${dtc}}{\\Delta Q}`, { id: 'mc', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.eqs.replace('mc', `${ab('MC')} = \\dfrac{${col(K.tc, '876 - 696')}}{8 - 7} = \\$180`, { runTime: 1.4,
      key: [[dtc, col(K.tc, '876 - 696')]] }));
    await ctx.wait(0.5);
  });

  const MID = [{ id: 'half', text: 'Halfway, at 7½ cases' }, { id: 'at8', text: 'At 8 cases' }, { id: 'at7', text: 'At 7 cases' }];
  const MID_SAY = {
    half: 'Right: it measures the move from 7 to 8, so it sits halfway, at 7½. Every MC value goes between its two quantities.',
    at8: 'At 8 it would look like a cost of 8 cases. It is the cost of the step from 7 to 8, so it goes halfway, at 7½.',
    at7: 'At 7 it would look like a cost of 7 cases. It is the cost of moving from 7 to 8, so it goes halfway, at 7½.',
  };
  beat('mid-guess', {
    learn: `The ${usd('180')} belongs to the step from 7 cases to 8. To graph MC, at what quantity should that ${usd('180')} go?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'Where do we plot the marginal cost of going from 7 to 8 cases?',
    answer: 'Halfway, at 7½ cases: it belongs to the step between the two quantities.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    S.legs = S.ax.legs([7, 696], [8, 876], { run: { color: K.text, label: '1' }, rise: { color: K.tc, label: '\\$180' } });
    const w = (S.midW = options(ctx, MID));
    await ctx.play(cam(ctx, S.ax.region(0.4), { bottom: w.inset().bottom }, 0.7));
    await ctx.play(S.legs.show({ runTime: 0.9 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    ctx.say(MID_SAY[g] || MID_SAY.half, 'Halfway: at 7½.');
    await ctx.play(w.reveal('half'));
    S.midLine = S.ax.vline(7.5, { color: K.truth, dash: true });
    await ctx.play(S.midLine.show({ runTime: 0.7 }));
    await ctx.wait(0.5);
  });

  // ---- the two panels: the totals axes move to their slot, the cost-per-case panel draws at the origin
  beat('mc-curve', {
    learn: 'Each arrow drops to a gold point halfway between its quantities. Joined, they make the MC curve, which slopes upward.',
    teach: 'Watch arrows drop onto the graph.',
    ask: 'Where does each arrow land on the cost-per-case graph, and what shape do the points make?',
    answer: 'Each arrow lands halfway between its two quantities (0.5, 1.5, … 9.5), at the height of its value ($12 up to $228). Joined, they make the MC curve, which slopes upward.',
  }, async (ctx) => {
    paint(ctx, ['MC']);
    ctx.say();
    await ctx.play(AnimGroup([S.midW.hide(), S.legs.hide(), S.midLine.hide(), gone(ctx, S.note)]));
    S.tbl = S.mcTbl = stable(ctx, 'salsa4', ['q', 'tc'], { marginal: true, window: 4 });
    S.P = MICRO.panels(ctx.scene, { totals: S.ax, units: FIG.salsaUnitsOpts, layout: 'auto', insets: side(ctx, S.tbl.inset()) });
    camNow(ctx, pbox(S.P), S.tbl.inset());
    await ctx.play(AnimGroup([S.P.show({ runTime: 1 }), S.tbl.show()]));
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.05 }));
    const U = S.P.units;
    const drops = SQ.steps.map((s, i) => AnimGroup([quick(S.tbl.scrollTo(`r${i + 1}`), 0.25), quick(S.tbl.dropArrow('mc', i, U), 0.45)]));
    await ctx.play(Succession(drops));
    S.mcC = U.curve('mc', { schedule: SQ, color: K.mc });
    await ctx.play(S.mcC.show({ runTime: 1.2 }));
  });

  beat('mc-slope', {
    learn: 'MC is the slope of TC: its rise over a run of 1 case. Each extra case takes more work than the last, so TC steepens and MC rises.',
    teach: 'Watch the slope match MC below.',
    ask: 'How is marginal cost related to the total cost curve?',
    answer: 'MC is the slope of TC: the rise over a run of 1 case. Each extra case takes more work than the last, so TC steepens and MC rises.',
  }, async (ctx) => {
    paint(ctx, ['MC']);
    ctx.say();
    await ctx.play(S.tbl.hide());
    S.cur = MICRO.cursor(S.P, { id: 'sweep', q: 0.5, snap: 0, schedule: SQ, marks: ['mc'], chord: { key: 'tc', run: 1 } });
    S.cur.lock();
    camNow(ctx, pbox(S.P));
    await ctx.play(S.cur.show());
    await ctx.play(S.cur.toQ(9.5, { runTime: 3.2 }));
    await ctx.wait(0.4);
  });

  // ---- the cost-per-case family: need, average, its two parts, the two effects
  const gone = (ctx, ...ms) => { const l = ms.flat(Infinity).filter((m) => m && m.scene); return l.length ? FadeOut(l, { runTime: 0.5 }) : now(ctx, () => {}); };
  const tag = (ctx, tex, at, color, size) => new Label(col(color, tex), { at, size: size || (ctx.narrow ? 15 : 19), color, z: 22 });
  const U = () => S.P.units;
  // single axes with room on the right for the curves' end labels
  const rbox = (ax) => { const r = ax.region(0.4); return [r[0], r[1], r[2] + 1.5, r[3]]; };
  const avg = (key) => SR.filter((r) => r.q >= 1).map((r) => [r.q, r[key]]);

  beat('per-case-need', {
    learn: 'Total cost rises with every case, so it can\'t tell us which output makes salsa cheapest per case. For that we need cost per case.',
    teach: 'Ask which output is cheapest per case.',
    ask: 'Why do we need a cost per case?',
    answer: 'Total cost rises with every case, so it cannot say which output makes salsa cheapest per case. For that we need the cost per case.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.mcC.hide(), S.cur.hide(), gone(ctx, S.mcTbl.dropped('marginal:mc').mobs)]));
    S.cur.destroy();
    S.mcNote = Text('MC will be back', { at: ctx.narrow ? [7.0, 5.5] : [7.2, 4.7], size: ctx.narrow ? 14 : 17, color: K.muted, z: 8 });
    await ctx.play(FadeIn(S.mcNote, { runTime: 0.6 }));
    await ctx.play(S.tcC.flash());
  });

  beat('atc-define', {
    learn: `Average total cost, ATC, is total cost divided by quantity. At 4 cases: ${usd('300')} ÷ 4 = ${usd('75')} a case.`,
    teach: 'Watch total cost split over 4 cases.',
    ask: 'What is average total cost, and what is it at 4 cases?',
    answer: 'Total cost divided by quantity: ATC = TC/Q. At 4 cases, $300 ÷ 4 = $75 a case.',
  }, async (ctx) => {
    paint(ctx, ['average total cost', 'ATC']);
    ctx.say();
    S.tbl = stable(ctx, 'salsa5', ['q', 'tc', 'atc'], { from: 1, to: 10, filled: ['tc'], narrowCols: ['q', 'tc', 'atc'] });
    S.eqs = eqsOf(ctx, { maxNarrow: 2, offset: under(S.tbl) });
    camNow(ctx, pbox(S.P), S.eqs.inset());
    await ctx.play(S.tbl.show());
    S.tbl.highlight('r4');
    await ctx.play(S.eqs.add(`${ab('ATC')} = \\dfrac{${ab('TC')}}{Q}`, { id: 'atc', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.7);
    await ctx.play(S.eqs.replace('atc', `${ab('ATC')} = \\dfrac{${col(K.tc, '\\$300')}}{4} = \\$75`, { runTime: 1.3, key: [[ab('TC'), col(K.tc, '\\$300')]] }));
    await ctx.play(S.tbl.fillCol('atc', { lag: 0.15 }));
    await ctx.wait(0.4);
  });

  const ATCOPT = [{ id: 'u', text: 'Fall, then rise' }, { id: 'down', text: 'Keep falling' }, { id: 'level', text: 'Level off' }];
  const ATC_SAY = {
    u: `Right: it falls to ${usd('72')} at 3 cases, then climbs: ${usd('75')}, ${usd('81.60')}, and up to ${usd('130.80')} at 10 cases.`,
    down: `It falls only until 3 cases, ${usd('72')}. Then it climbs, all the way to ${usd('130.80')} at 10 cases.`,
    level: `It doesn't settle. After its low of ${usd('72')} at 3 cases it climbs again, to ${usd('130.80')} at 10.`,
  };
  beat('atc-guess', {
    learn: `ATC is ${usd('120')} at 1 case and ${usd('78')} at 2. As output grows to 10 cases, what will ATC do?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'How does ATC change as output grows from 1 to 10 cases?',
    answer: 'It falls to $72 at 3 cases, then rises to $130.80 at 10: a U shape.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.tbl.hide(), S.eqs.clear()]));
    S.atc12 = U().dots(avg('atc').slice(0, 2), { color: K.atc });
    const w = (S.atcW = options(ctx, ATCOPT));
    await ctx.play(cam(ctx, pbox(S.P), { bottom: w.inset().bottom }, 0.7));
    await ctx.play(S.atc12.show({ lag: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'u' });
    ctx.say(ATC_SAY[g] || ATC_SAY.u, 'ATC makes a U.');
    await ctx.play(w.reveal('u'));
    await ctx.wait(0.5);
  });

  beat('atc-curve', {
    learn: 'This U shape is typical of firms. Its lowest point, M, is 3 cases at $72 a case. That output is the minimum-cost output.'.replace('$72', usd('72')),
    teach: 'Find the lowest point of the U, M.',
    ask: 'What shape does ATC make, and where is its lowest point?',
    answer: 'A U. Its lowest point, M, is at 3 cases and $72 a case: the minimum-cost output.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.atcW.hide());
    S.atcRest = U().dots(avg('atc').slice(2), { color: K.atc });
    await ctx.play(S.atcRest.show({ lag: 0.25 }));
    S.atcC = U().curve('atc', { schedule: SQ, color: K.atc });
    await ctx.play(S.atcC.show({ runTime: 1.2 }));
    S.M = U().point('M', [3, 72], { name: 'M' });
    S.minTick = U().vline(3, { color: K.muted, dash: true, to: 72 });
    S.minLab = Text('minimum-cost output', { at: U().w([3.15, 38]), align: 'left', size: ctx.narrow ? 13 : 16, color: K.muted, z: 8 });
    await ctx.play(AnimGroup([S.M.show(), S.minTick.show({ runTime: 0.8 }), FadeIn(S.minLab, { runTime: 0.8 })]));
  });

  beat('afc', {
    learn: `Split ATC in two. Average fixed cost, AFC = FC/Q, keeps falling: at 4 cases the ${usd('108')} is ${usd('27')} a case.`,
    teach: 'Watch $108 spread over more cases.',
    ask: 'What is average fixed cost, and how does it change?',
    answer: 'AFC = FC/Q, the fixed cost per case. It keeps falling as output grows: at 4 cases, $108 ÷ 4 = $27 a case.',
  }, async (ctx) => {
    paint(ctx, ['average fixed cost', 'AFC']);
    ctx.say();
    await ctx.play(gone(ctx, S.minLab));
    S.fcC = S.P.totals.curve('fc', { schedule: SQ, color: K.fc });
    await ctx.play(S.fcC.show({ runTime: 0.9 }));
    S.afcDots = U().dots(avg('afc'), { color: K.afc });
    await ctx.play(S.afcDots.show({ lag: 0.2 }));
    S.afcC = U().curve('afc', { schedule: SQ, color: K.afc });
    await ctx.play(S.afcC.show({ runTime: 1.1 }));
    S.tagA = tag(ctx, '\\$108 \\div 4 = \\$27', U().w(ctx.narrow ? FIG.TAG_AT.afc.narrow : [6.6, 48]), K.afc);
    await ctx.play(Write(S.tagA, { runTime: 0.8 }));
  });

  beat('avc', {
    learn: `Average variable cost, AVC = VC/Q, rises: ${usd('192')} ÷ 4 = ${usd('48')} at 4 cases. With diminishing returns, each case needs more wages.`,
    teach: 'Watch average variable cost climb.',
    ask: 'What is average variable cost, and how does it change?',
    answer: 'AVC = VC/Q, the variable cost per case. It rises: at 4 cases, $192 ÷ 4 = $48. With diminishing returns, each extra case needs more wages.',
  }, async (ctx) => {
    paint(ctx, ['average variable cost', 'AVC']);
    ctx.say();
    await ctx.play(gone(ctx, S.tagA));
    S.vcC = S.P.totals.curve('vc', { schedule: SQ, color: K.vc });
    await ctx.play(S.vcC.show({ runTime: 0.9 }));
    S.avcDots = U().dots(avg('avc'), { color: K.avc });
    await ctx.play(S.avcDots.show({ lag: 0.2 }));
    S.avcC = U().curve('avc', { schedule: SQ, color: K.avc, labelAt: 8, labelDir: 270 });
    await ctx.play(S.avcC.show({ runTime: 1.1 }));
    S.tagV = tag(ctx, '\\$192 \\div 4 = \\$48', U().w(FIG.TAG_AT.avc[ctx.narrow ? 'narrow' : 'laptop']), K.avc);
    await ctx.play(Write(S.tagV, { runTime: 0.8 }));
  });

  beat('sum', {
    learn: `Total cost is fixed plus variable, so dividing by Q splits the average the same way: ATC = AFC + AVC. At 4 cases, ${usd('75')} = ${usd('27')} + ${usd('48')}.`,
    teach: 'Watch the average split into two parts.',
    ask: 'How are ATC, AFC and AVC related?',
    answer: 'ATC = AFC + AVC. Dividing TC = FC + VC by Q splits the average the same way. At 4 cases, $75 = $27 + $48.',
  }, async (ctx) => {
    paint(ctx, ['ATC', 'AFC', 'AVC']);
    ctx.say();
    await ctx.play(gone(ctx, S.tagV));
    S.eqs = eqsOf(ctx, { maxNarrow: 2, place: 'top' });
    camNow(ctx, pbox(S.P), S.eqs.inset());
    const f = (k, c) => col(K[c], `\\dfrac{\\mathrm{${k}}}{Q}`);
    await ctx.play(S.eqs.add(`${f('TC', 'tc')} = ${f('FC', 'fc')} + ${f('VC', 'vc')}`, { id: 'sum', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.7);
    await ctx.play(S.eqs.replace('sum', `${ab('ATC')} = ${ab('AFC')} + ${ab('AVC')}`, { runTime: 1.3,
      key: [[f('TC', 'tc'), ab('ATC')], [f('FC', 'fc'), ab('AFC')], [f('VC', 'vc'), ab('AVC')]] }));
    await ctx.play(S.eqs.note(gray('\\$75 = \\$27 + \\$48'), { id: 'ex', near: 'sum' }).anim);
    S.sumDots = [[4, 27, K.afc], [4, 48, K.avc], [4, 75, K.atc]].map(([q, c, color]) => U().dots([[q, c]], { color, r: 7 }));
    await ctx.play(AnimGroup(S.sumDots.map((d) => d.show())));
    await ctx.play(AnimGroup(S.sumDots.map((d) => Indicate(d.mobs, { runTime: 0.9 }))));
  });

  beat('two-effects', {
    learn: 'At low output, falling AFC wins: the spreading effect. At high output, rising AVC wins: the diminishing returns effect.',
    teach: 'Compare the arrows beside M.',
    ask: 'Why is ATC U-shaped?',
    answer: 'Two effects pull in opposite directions. At low output, AFC falls fast and wins (the spreading effect), so ATC falls. At high output, AVC rises fast and wins (the diminishing returns effect), so ATC rises.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), AnimGroup(S.sumDots.map((d) => d.hide()))]));
    camNow(ctx, pbox(S.P));
    const A = U();
    const m = (q, key, dir, len, color) => A.marker(q, SQ.at(key, q), dir, { color, length: ctx.narrow ? len * 0.8 : len });
    S.arr1 = [m(1.5, 'afc', 'down', 62, K.afc), m(1.5, 'avc', 'up', 20, K.avc)];
    S.arr2 = [m(7, 'afc', 'down', 20, K.afc), m(7, 'avc', 'up', 62, K.avc)];
    await ctx.play(AnimGroup(S.arr1.map((a) => a.show())));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(AnimGroup(S.arr2.map((a) => a.show())));
    await ctx.play(Indicate(S.M.mobs, { runTime: 1 }));
  });

  // ---- explore: the gap between ATC and AVC is AFC
  const apart = (list, q) => list.every((x) => Math.abs(x - q) >= 1);
  beat('gap-explore', {
    learn: 'Drag the cursor along the quantity axis and watch the gap between the ATC and AVC curves.',
    teach: 'Drag the white dot along the axis.',
    ask: 'What is the gap between the ATC curve and the AVC curve?',
    answer: 'It is AFC at every quantity: ATC − AVC = FC/Q. So the gap shrinks as output grows, and the curves close in.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.arr1.concat(S.arr2).map((a) => a.hide()), gone(ctx, S.minTick)].flat()));
    S.cur = MICRO.cursor(S.P, { id: 'q', q: 1.5, snap: 0.25, range: [0.5, 10], schedule: SQ, marks: ['atc', 'avc'],
      readout: [{ id: 'atc' }, { id: 'avc' }, { id: 'afc' }], gap: ctx.narrow ? null : ['atc', 'avc', { color: K.afc, label: '\\mathrm{AFC}' }] });
    const st = ctx.store;
    st.qs = st.qs || [];
    const counter = (S.counter = T(`quantities: ${st.qs.length} of 3`, counterAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted, align: 'center' }));
    camNow(ctx, pbox(S.P), ins(S.cur.inset(), counterIns(ctx)));
    await ctx.play(S.cur.show());
    await ctx.play(FadeIn(counter, { runTime: 0.4 }));
    const told = () => { paint(ctx, ['AFC']); ctx.say(`The gap is always AFC, the ${usd('108')} spread over Q cases. So it shrinks as output grows, and the curves close in.`, 'The gap is AFC; it shrinks.'); };
    S.cur.on('release', ({ q }) => {
      if (!apart(st.qs, q)) return;
      st.qs.push(q); st.q = q;
      counter.setContent(`quantities: ${Math.min(3, st.qs.length)} of 3`);
      ctx.scene.requestRender();
      if (st.qs.length === 3) { try { told(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    if (st.q !== undefined) S.cur.setQ(st.q);
    if (ctx.rebuilding) { S.cur.lock(); if (st.qs.length >= 3) told(); return; }
    await ctx.explore({ done: () => st.qs.length >= 3 });
    S.cur.lock();
    await moveOn(ctx);
  });

  // ---- the point where MC crosses ATC
  const CROSS_SAY = {
    right: `Right: MC crosses ATC exactly at M, its lowest point: 3 cases, ${usd('72')}. Is that luck? Next, why.`,
    wrong: `MC crosses ATC exactly at M, the bottom of the U: 3 cases, ${usd('72')}. Is that luck? Next, why.`,
  };
  beat('cross-guess', {
    learn: 'MC comes back next. Tap the spot where you think the MC curve will cross the ATC curve.',
    teach: 'Tap where MC will cross ATC.',
    ask: 'Where does the MC curve cross the ATC curve?',
    answer: 'At M, ATC\'s lowest point (3 cases, $72).',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.cur.hide(), gone(ctx, S.mcNote, S.counter)]));
    S.cur.destroy();
    camNow(ctx, pbox(S.P));
    const g = (S.pg = CH8.pointGuess(ctx.scene, { id: 'cross', bounds: [0, 0, 10, 6] }));
    const p = await ctx.ask(g, { default: [3, 1.728] });
    const verdict = g.judge([3, 1.728], 0.6);
    paint(ctx, ['MC', 'ATC']);
    ctx.say(CROSS_SAY[verdict], 'MC crosses ATC at M.');
    await ctx.play(g.reveal([3, 1.728], { tol: 0.6, runTime: 1 }));
    await ctx.play(S.mcC.show({ runTime: 1.4 }));
    await ctx.wait(0.4);
  });

  // ---- the idea: a grade below the average pulls it down
  const GPAOPT = [{ id: 'down', text: 'It goes down' }, { id: 'up', text: 'It goes up' }, { id: 'same', text: 'It stays at 3.4' }];
  const GPA_SAY = {
    down: 'Right: a grade below your average pulls it down. A grade above it would pull it up.',
    up: '3.0 is below 3.4, so it drags the average down, not up. Only a grade above 3.4 raises it.',
    same: 'Only a grade of exactly 3.4 leaves the average alone. 3.0 is lower, so the average falls.',
  };
  beat('gpa-guess', {
    learn: 'Think of grades. Your average so far is 3.4, and your next grade is a 3.0. What happens to your average?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Your average is 3.4 and your next grade is 3.0. What happens to the average?',
    answer: 'It falls: a new value below the average pulls the average down.',
  }, async (ctx) => {
    paint(ctx, ['average', 'next grade']);
    await wipe(ctx, 0.6);
    ctx.say();
    S.G = FIG.grades(ctx);
    const w = (S.gpaW = options(ctx, GPAOPT));
    camNow(ctx, S.G.region(), { bottom: w.inset().bottom });
    await ctx.play(S.G.show());
    await ctx.play(S.G.slideIn());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'down' });
    paint(ctx, ['average', 'next grade']);
    ctx.say(GPA_SAY[g] || GPA_SAY.down, 'A lower grade pulls the average down.');
    await ctx.play(w.reveal('down'));
    await ctx.wait(0.5);
  });

  // the salsa panels again, drawn fresh at the end of the state they were left in: ATC full, AFC and AVC dim, no MC yet
  function family(ctx, o = {}) {
    S.P = MICRO.panels(ctx.scene, { totals: Object.assign({}, FIG.salsaTotalsOpts), units: Object.assign({}, FIG.salsaUnitsOpts), layout: 'auto', insets: o.insets });
    const T0 = S.P.totals, U0 = S.P.units;
    S.tcC = T0.curve('tc', { schedule: SQ, color: K.tc });
    S.atcC = U0.curve('atc', { schedule: SQ, color: K.atc });
    S.avcC = U0.curve('avc', { schedule: SQ, color: K.avc, opacity: 0.3, labelAt: 8, labelDir: 270 });
    S.afcC = U0.curve('afc', { schedule: SQ, color: K.afc, opacity: 0.3 });
    S.mcC = U0.curve('mc', { schedule: SQ, color: K.mc });
    S.M = U0.point('M', [3, 72], { name: 'M' });
    return AnimGroup([S.P.show({ runTime: 0.9 }), AnimGroup([S.tcC.show({ runTime: 0.9 }), S.atcC.show({ runTime: 0.9 }), S.avcC.show({ runTime: 0.9 }), S.afcC.show({ runTime: 0.9 }), S.M.show()])]);
  }

  beat('averaging', {
    learn: `Same with costs. At 2 cases ATC is ${usd('78')}; the 3rd case adds only ${usd('60')}, so ATC falls to ${usd('72')}. The 4th adds ${usd('84')}, so ATC rises.`,
    teach: 'Compare each case to the average.',
    ask: 'What does a new case\'s marginal cost do to ATC?',
    answer: 'At 2 cases ATC is $78. The 3rd case adds only $60, below the average, so ATC falls to $72. The 4th adds $84, above it, so ATC rises to $75.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    await wipe(ctx, 0.6);
    ctx.say();
    S.mcNote = null;
    await ctx.play(family(ctx));
    camNow(ctx, pbox(S.P));
    // the ATC dot slides along its curve: 2 cases, then 3, then 4
    S.av = { q: 2 };
    const dot = U().point('av', () => [S.av.q, SQ.at('atc', S.av.q)], { color: K.atc, r: 8 });
    const slide = (to) => { const from = S.av.q; return new E.Anim({ runTime: 1.1 }, { update: (t) => { S.av.q = from + (to - from) * t; ctx.scene.requestRender(); }, finish: () => { S.av.q = to; ctx.scene.requestRender(); } }); };
    S.avDot = dot;
    const bar = (q, c) => U().vline(q, { color: K.mc, to: c });
    S.b1 = bar(2.5, 60); S.b2 = bar(3.5, 84);
    // on a phone the two tags sit at different heights above the curves, clear of each other and of the dimmed AFC and AVC
    S.t1 = tag(ctx, '\\$60', U().w(ctx.narrow ? [2.3, 150] : [2.1, 15]), K.mc); S.t2 = tag(ctx, '\\$84', U().w(ctx.narrow ? [4.1, 180] : [3.95, 15]), K.mc);
    await ctx.play(dot.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(AnimGroup([S.b1.show({ runTime: 0.9 }), FadeIn(S.t1, { runTime: 0.9 })]));
    await ctx.play(slide(3));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(AnimGroup([S.b2.show({ runTime: 0.9 }), FadeIn(S.t2, { runTime: 0.9 })]));
    await ctx.play(slide(4));
    await ctx.wait(0.4);
  });

  // ---- explore: where MC is below ATC, ATC falls; above, it rises
  const SIDES = ['left of M', 'at M', 'right of M'];
  beat('mc-atc-explore', {
    learn: 'Drag the cursor to the left of M, onto M, and to the right of M. Compare MC with ATC each time.',
    teach: 'Drag the white dot along the axis.',
    ask: 'When MC is below ATC, what does ATC do? And when MC is above it?',
    answer: 'Where MC is below ATC, ATC falls. Where MC is above ATC, ATC rises. They can meet only where ATC is flat: at its bottom, M.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.b1.hide(), S.b2.hide(), S.avDot.hide(), gone(ctx, S.t1, S.t2), S.mcC.show({ runTime: 1 })]));
    S.cur = MICRO.cursor(S.P, { id: 'q', q: 5, snap: 0.25, range: [0.5, 10], schedule: SQ, marks: ['mc', 'atc'],
      readout: [{ id: 'mc' }, { id: 'atc' }], compare: ['mc', 'atc'], trend: 'atc' });
    const st = ctx.store;
    st.seen = st.seen || [false, false, false];
    const line = () => st.seen.map((v, i) => `${SIDES[i]} ${v ? '●' : '○'}`).join('   ');
    const counter = (S.counter = T(line(), counterAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted, align: 'center' }));
    camNow(ctx, pbox(S.P), ins(S.cur.inset(), counterIns(ctx)));
    await ctx.play(S.cur.show());
    await ctx.play(FadeIn(counter, { runTime: 0.4 }));
    const told = () => { paint(ctx, ['MC', 'ATC']); ctx.say('Where MC is below ATC, ATC falls; where MC is above, ATC rises. They can meet only where ATC is flat: at its bottom.', 'MC meets ATC only at ATC\'s bottom.'); };
    S.cur.on('release', ({ q }) => {
      const k = q <= 2.5 ? 0 : q === 3 ? 1 : q >= 3.5 ? 2 : -1;
      if (k < 0) return;
      st.seen[k] = true; st.q = q;
      counter.setContent(line());
      ctx.scene.requestRender();
      if (st.seen.every(Boolean)) { try { told(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    if (st.q !== undefined) S.cur.setQ(st.q);
    if (ctx.rebuilding) { S.cur.lock(); if (st.seen.every(Boolean)) told(); return; }
    await ctx.explore({ done: () => st.seen.every(Boolean) });
    S.cur.lock();
    await moveOn(ctx);
  });

  beat('rule-card', {
    learn: 'So it\'s no accident. MC always crosses ATC from below, at ATC\'s lowest point: each new case pulls the average down or pushes it up.',
    teach: 'Read the card.',
    ask: 'Where does MC cross ATC, and why?',
    answer: 'From below, at ATC\'s lowest point. A new case that costs less than the average pulls it down; one that costs more pushes it up. So the average stops falling exactly where MC reaches it.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.cur.hide(), gone(ctx, S.counter)]));
    S.cur.destroy();
    S.card = cardOf(ctx, { name: 'MC and ATC', text: 'MC below ATC pulls ATC down. MC above ATC pushes ATC up. So MC crosses ATC from below, at its lowest point.' });
    camNow(ctx, pbox(S.P), S.card.inset());
    await ctx.play(S.card.show());
    await ctx.play(Indicate(S.M.mobs, { runTime: 1 }));
  });

  beat('confess', {
    learn: 'I have to confess: our MC has risen from the very first case, and our AVC has no lowest point. Real firms usually aren\'t like that.',
    teach: 'Note what the salsa numbers left out.',
    ask: 'What did the salsa numbers leave out?',
    answer: 'Our MC rose from the very first case and our AVC never had a lowest point. Real firms usually are not like that.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'AVC']);
    ctx.say();
    await ctx.play(S.card.hide());
    camNow(ctx, pbox(S.P));
    S.avcC.set({ opacity: 1 });
    S.q1 = Text('?', { at: U().w([0.3, 38]), size: ctx.narrow ? 24 : 30, color: K.muted, z: 8 });
    S.q2 = Text('?', { at: U().w([1.15, 38]), size: ctx.narrow ? 24 : 30, color: K.muted, z: 8 });
    await ctx.play(AnimGroup([S.mcC.flash(), S.avcC.flash(), FadeIn([S.q1, S.q2], { runTime: 0.8 })]));
    await ctx.wait(0.4);
  });

  beat('specialize', {
    learn: 'One worker must do every task. Add workers and each can specialize in a few, so at first each extra case costs less.',
    teach: 'Watch the tasks get shared out.',
    ask: 'Why might the first extra cases cost less, not more?',
    answer: 'One worker has to do every task, from choosing the tomatoes to packing. Add workers and each can specialize in a few tasks, so at first each extra case costs less.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.tasks = FIG.tasks(ctx);
    camNow(ctx, S.tasks.region());
    await ctx.play(S.tasks.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.tasks.split());
  });

  beat('real-curves', {
    learn: 'So a typical MC curve dips, then rises: a swoosh. Now AVC is U-shaped too, sitting below ATC.',
    teach: 'Watch the three curves draw on.',
    ask: 'What do the cost curves of a typical firm look like?',
    answer: 'MC dips, then rises: a swoosh. AVC and ATC are both U-shaped, with AVC below ATC.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'AVC', 'ATC']);
    await wipe(ctx, 0.6);
    ctx.say();
    S.ax = FIG.real(ctx.scene);
    camNow(ctx, rbox(S.ax));
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    S.rMc = S.ax.curve('mc', { schedule: N.REAL, color: K.mc });
    await ctx.play(S.rMc.show({ runTime: 1.4 }));
    S.rAvc = S.ax.curve('avc', { schedule: N.REAL, color: K.avc, labelDir: 270 });
    await ctx.play(S.rAvc.show({ runTime: 1.2 }));
    S.rAtc = S.ax.curve('atc', { schedule: N.REAL, color: K.atc });
    await ctx.play(S.rAtc.show({ runTime: 1.2 }));
    S.note = Text('a typical firm\'s curves', { at: [4.2, 5.6], size: ctx.narrow ? 13 : 16, color: K.muted, z: 8 });
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  const LOW_SAY = {
    right: `Right: AVC is lowest at 6 units, ${usd('27')}, and MC is ${usd('27')} there too. MC also crosses ATC at its lowest point, 8 units, ${usd('63')}.`,
    near: `That's MC's lowest point, 4 units. AVC keeps falling until MC climbs up to meet it, at 6 units, ${usd('27')}.`,
    far: `AVC is lowest at 6 units, ${usd('27')}, the blue line, and MC crosses it right there. It crosses ATC's bottom too, at 8.`,
  };
  beat('avc-low-drag', {
    learn: 'Drag the yellow line to the quantity where AVC is lowest. Keep an eye on MC as you go.',
    teach: 'Drag the yellow line to AVC\'s lowest point.',
    ask: 'Where is AVC lowest, and what is MC there?',
    answer: 'At 6 units, AVC = $27 = MC: MC crosses AVC at its lowest point (and ATC at its lowest, 8 units, $63), for the same averaging reason.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'AVC']);
    ctx.say();
    await ctx.play(gone(ctx, S.note));
    S.cur = MICRO.cursor(S.ax, { id: 'q', q: 1, snap: 0.25, range: [0.5, 11], schedule: N.REAL, guess: true, marks: ['avc', 'mc'],
      readout: [{ id: 'avc' }, { id: 'mc' }] });
    camNow(ctx, rbox(S.ax), S.cur.inset());
    await ctx.play(S.cur.show());
    const q = await ctx.ask(S.cur, { default: 6 });
    const kind = Math.abs(q - 6) <= 0.5 ? 'right' : q >= 3.5 && q <= 4.5 ? 'near' : 'far';
    paint(ctx, ['MC', 'AVC', 'ATC']);
    ctx.say(LOW_SAY[kind], kind === 'right' ? 'AVC is lowest at 6, where MC = AVC.' : 'AVC is lowest at 6 units.');
    await ctx.play(S.cur.reveal(6, { tol: 0.5, label: false }));
    S.low = [S.ax.dots([[6, N.REAL.at('avc', 6)]], { color: K.truth, r: 7 }), S.ax.dots([[8, N.REAL.at('atc', 8)]], { color: K.truth, r: 7 })];
    await ctx.play(AnimGroup(S.low.map((d) => d.show())));
    await ctx.wait(0.5);
  });

  // ================================================================== your turn: the roadside pie stand
  const PR = N.PIE.rows;
  const pieTable = (ctx, id, o = {}) => MICRO.table(ctx.scene, Object.assign({ id, window: 4,
    cols: [{ id: 'q', head: '\\text{Pies}', fmt: 'int' }, { id: 'tc', head: ab('TC'), color: K.tc, fmt: 'cents', values: PR.map((r) => r.tc) }],
    rows: PR.map((r) => ({ id: `p${r.q}`, cells: { q: r.q, tc: r.tc } })),
    marginal: [{ id: 'mc', of: 'tc', head: '\\text{extra pie}', color: K.mc, fmt: 'cents', sign: true, values: N.PIE_COST }] }, o));
  const PIEOPT = [{ id: 'p4', text: '4 pies' }, { id: 'p5', text: '5 pies' }, { id: 'p1', text: '1 pie' }, { id: 'p6', text: '6 pies' }];
  const PIE_SAY = {
    p4: `Right: the cost per pie runs ${usd('10.00')}, ${usd('5.75')}, ${usd('4.58')}, ${usd('4.28')}, then ${usd('4.44')}. It's lowest at 4 pies.`,
    p5: 'Close, but the 5th pie raises the average. Next beat: why 5 is the tempting answer.',
    p1: `The 1st pie is the cheapest to make, but it carries all ${usd('9')} of rent: ${usd('10')} a pie. The average falls until 4 pies.`,
    p6: `At 6 pies the rent is spread thinnest, ${usd('1.50')} a pie, but the 6th pie costs ${usd('7.59')}. The average is up to ${usd('4.96')}.`,
  };
  beat('your-turn', {
    learn: `Your turn. A pie stand pays ${usd('9')} a day in rent. Its 1st pie costs ${usd('1')}; each pie after costs 50% more. What's its minimum-cost output?`,
    teach: 'Tap one of the four boxes below.',
    ask: 'What is the pie stand\'s minimum-cost output?',
    answer: '4 pies: ATC is $10.00, $5.75, $4.58, $4.28, $4.44, $4.96 for 1 to 6 pies, lowest at 4.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.stand = FIG.stand(ctx);
    S.tbl = pieTable(ctx, 'pie1', { pager: true });
    const w = (S.pieW = options(ctx, PIEOPT, { markWrong: true }));
    camNow(ctx, S.stand.region(), ins(S.tbl.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.stand.show());
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.2 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p4' });
    ctx.say(PIE_SAY[g] || PIE_SAY.p4, g === 'p4' ? 'Lowest at 4 pies.' : 'The lowest cost per pie is at 4 pies.');
    await ctx.play(w.reveal('p4'));
    await ctx.wait(0.4);
  });

  beat('your-turn-why', {
    learn: `5 is tempting: its pie, at ${usd('5.06')}, is the first to cost more than the average. But it lifts the average from ${usd('4.28')} to ${usd('4.44')}.`,
    teach: 'Compare the 5th pie\'s cost with the average.',
    ask: 'Why does the average rise at the 5th pie?',
    answer: 'The 5th pie costs $5.06, more than the average so far, $4.28. Adding a pie that costs more than the average lifts it: ($17.13 + $5.06) ÷ 5 = $4.44.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.pieW.hide(), S.tbl.hide()]));
    S.tbl = MICRO.table(ctx.scene, { id: 'pie2', window: 3, start: 2,
      cols: [{ id: 'q', head: '\\text{Pies}', fmt: 'int' }, { id: 'atc', head: ab('ATC'), color: K.atc, fmt: 'cents', values: PR.slice(1).map((r) => r.atc) }],
      rows: PR.slice(1).map((r) => ({ id: `p${r.q}`, cells: { q: r.q, atc: r.atc } })),
      marginal: [{ id: 'mc', of: 'atc', head: '\\text{extra pie}', color: K.mc, fmt: 'cents', sign: true, values: N.PIE_COST.slice(1) }] });
    S.eqs = eqsOf(ctx, { maxNarrow: 2, offset: under(S.tbl) });
    camNow(ctx, S.stand.region(), S.eqs.inset());
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.1 }));
    await ctx.play(S.tbl.arrows('mc').flash(3));
    await ctx.play(S.eqs.add(`\\$4.28 \\to \\$4.44`, { id: 'why', runTime: 0.8 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(S.eqs.replace('why', `\\dfrac{\\$17.13 + ${col(K.mc, '\\$5.06')}}{5} = \\$4.44`, { runTime: 1.3 }));
  });

  // ================================================================== the hook, resolved
  beat('resolve', {
    learn: `The farm's cost per bushel falls from ${usd('31.58')} to ${usd('18.67')} at 75 bushels, then rises. Spreading wins first, diminishing returns after.`,
    teach: 'Compare your guess with the blue answer.',
    ask: 'What does the farm\'s cost per bushel do as it grows more wheat?',
    answer: 'It falls from $31.58 to $18.67 at 75 bushels, then rises: the $400 for land is spread first, then diminishing returns win. The hook\'s answer was "Down at first, then up".',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.ax = FIG.wheatPer(ctx.scene);
    const w = (S.hookW = options(ctx, HOOK));
    camNow(ctx, rbox(S.ax), { bottom: w.inset().bottom });
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    const pts = W0.rows.slice(1).map((r) => [r.q, r.atc]);
    S.wAvg = S.ax.dots(pts, { color: K.tc });
    await ctx.play(S.wAvg.show({ lag: 0.25 }));
    S.wAtc = S.ax.curve('atc', { schedule: W0, color: K.tc });
    await ctx.play(S.wAtc.show({ runTime: 1.2 }));
    S.wMcD = S.ax.dots(W0.steps.map((s) => [s.at, s.mc]), { color: K.mc });
    await ctx.play(S.wMcD.show({ lag: 0.2 }));
    S.wMc = S.ax.curve('mc', { schedule: W0, color: K.mc });
    await ctx.play(S.wMc.show({ runTime: 1.2 }));
    await ctx.play(w.show());
    w.setDraft(S.hook || 'both');
    w.lock();
    await ctx.play(w.reveal('both'));
    await ctx.wait(0.4);
  });

  // ================================================================== takeaway and teaser
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'TC = FC + VC. MC = ΔTC/ΔQ is the cost of one more unit. ATC = AFC + AVC, a U shape. MC crosses ATC and AVC from below at their lowest points.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.list = CH8.list(ctx.scene, [
      'TC = FC + VC: a fixed cost that stays put plus a variable cost that grows with output.',
      'Marginal cost, MC = ΔTC/ΔQ, is the cost of one more unit: the slope of TC, plotted halfway between quantities.',
      'ATC = TC/Q = AFC + AVC. Spreading pulls it down, diminishing returns push it up: a U.',
      'MC crosses ATC, and AVC, from below at their lowest points.',
    ], { numbered: true });
    await ctx.play(S.list.show({ lag: 0.5 }));
  });

  beat('teaser', {
    learn: `Next: the salsa maker could rent more equipment, ${usd('216')} a day instead of ${usd('108')}, and spend less on wages. When is that worth it?`,
    teach: 'Next: Long-Run Costs',
    ask: 'What question comes next?',
    answer: 'The salsa maker could rent more equipment, $216 a day instead of $108, and spend less on wages. When is that worth it?',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.ax = FIG.salsaUnits(ctx.scene);
    camNow(ctx, rbox(S.ax));
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    S.atcC = S.ax.curve('atc', { schedule: SQ, color: K.atc });
    await ctx.play(S.atcC.show({ runTime: 1.2 }));
    S.alt = S.ax.curve((q) => 0.85 * SQ.at('atc', q * 0.7), { from: 1.2, to: 10, color: K.muted, dash: [9, 6], label: '' });
    await ctx.play(S.alt.show({ runTime: 1.4 }));
    S.qm = Text('?', { at: S.ax.w([9.5, 104]), size: ctx.narrow ? 18 : 28, color: K.muted, z: 8 });
    S.fcTag = Text('$216 a day?', { at: S.ax.w([7.4, 190]), size: ctx.narrow ? 16 : 20, color: K.fc, z: 8 });
    await ctx.play(FadeIn([S.qm, S.fcTag], { runTime: 0.8 }));
  });

  // the guide and the directions typeset $...$ as math, so every plain dollar amount in a guide text is written the safe way
  const fixUsd = (s) => String(s).replace(/\$(\d[\d,]*(?:\.\d+)?)/g, (m, n) => usd(n));
  for (const b of beats) if (b.guide) for (const k of ['learn', 'teach', 'ask', 'answer']) if (b.guide[k]) b.guide[k] = fixUsd(b.guide[k]);

  root.LESSON = { title: 'Firm Costs', beats, tint: [] };
})(window);
