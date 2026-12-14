// "Long-Run Costs and Economies of Scale": the opening quote, then the beats, written for someone meeting the idea for the first
// time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the
// first real beat (salsa-offer) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: periwinkle fixed cost (FC), lavender variable cost (VC), teal total cost and every
// short-run ATC curve (the $108 kitchen's ATC1 solid, the $216 kitchen's ATC2 dashed), white the long-run curve LRATC, the
// kitchens, workers, cases, cars and the named points A, B, C, X, Y; gray axes, notes and struck-out amounts. The learner's guess
// is yellow, the truth blue; green and red only mean right and wrong. Money in captions is KaTeX ($ would otherwise open a formula).
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Transform, Rotate, Shift, Wait } = E;
  const FIG = root.FIG, K = FIG.K, MI = root.MICRO;
  const S = {};
  const beats = [];
  // money in plain text ($108) would open a formula wherever a line carries two of them; every amount in a direction, a question or an
  // answer is written as KaTeX instead
  const M = (s) => String(s).replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (_, n) => `$\\char"24 ${n.replace(/,/g, '{,}')}$`);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { teach: M(guide.teach), ask: M(guide.ask), answer: M(guide.answer) }), run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const D = (v, o) => `$${MI.fmtTex(v, o).replace(/\\\$/g, "\\char\"24 ")}$`;  // a dollar amount in a caption (the player splits captions on $, so no \$ inside)
  const dtx = (v, o) => MI.fmtTex(v, o);                      // a dollar amount inside KaTeX
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const AT = (n) => `$\\mathrm{ATC}_${n}$`;                   // ATC1, ATC2 ... in a caption
  const ALL = ['FC', 'VC', 'TC', 'ATC', 'AFC', 'AVC', 'fixed cost', 'variable cost', 'extra fixed cost', 'wage saving',
    '\\mathrm{ATC}_1', '\\mathrm{ATC}_2', '\\mathrm{ATC}_3', '\\mathrm{ATC}_6', '\\mathrm{ATC}_9'];
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted tokens in any caption)
  const paint = (ctx, list = []) => ctx.tint([...ALL.map((p) => [p, null]), ...list]);
  const tFC = (p, sc = 'text') => [p, K.fc, sc], tVC = (p, sc = 'text') => [p, K.vc, sc], tATC = (p, sc) => [p, K.atc, sc];
  const ATCS = (...ns) => ns.map((n) => [`\\mathrm{ATC}_${n}`, K.atc, 'tex']);
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  // an equation column that sits under a table on the same side
  const eqsUnder = (ctx, T, o = {}) => eqsOf(ctx, Object.assign({ offset: { top: () => { const r = T.rect(); return r.y + r.h - ctx.scene.baseInsets.top + 10 * ctx.uiScale; } } }, o));
  const hudNote = (ctx, T, s) => Text(s, { space: 'hud', at: () => { const r = T.rect(); return [r.x + r.w / 2, r.y + r.h + 14 * ctx.uiScale]; }, size: sizeOf(ctx, 14, 12), color: K.gray, z: 41 });
  const TOP = 0.2, KBOX = [0, TOP, 10, 4.8];                  // the kitchen sketch's box

  // ---------------------------------------------------------------- the two kitchens' axes (built in two-curves, again in resolve)
  const twoAxes = (ctx) => MI.axes(ctx.scene, { id: 'two', box: [0, 0, 10, 6], q: [0, 10], c: [0, 250], qTicks: { every: 1, label: 1 }, cTicks: { every: 50, label: 1 },
    qTitle: 'Quantity of salsa (cases)', cTitle: 'Cost per case ($)' });
  const lowFn = () => MI.lowerEnvelope([(q) => S.S1.at('atc', q), (q) => S.S2.at('atc', q)], [1, 10]);
  const twoCurves = (ctx) => {
    S.S1 = FIG.kit1(); S.S2 = FIG.kit2();
    S.ax = twoAxes(ctx);
    S.c1 = S.ax.curve('atc', { schedule: S.S1, label: '\\mathrm{ATC}_1' });
    S.c2 = S.ax.curve('atc', { schedule: S.S2, dash: [8, 5], label: '\\mathrm{ATC}_2' });
  };

  // ================================================================== the hook: more equipment for $216?
  beat('salsa-offer', {
    learn: `The salsa maker rents equipment for ${D(108)} a day. For ${D(216)} she could rent more, and then she'd need fewer workers.`,
    teach: 'Meet her equipment choice.',
    ask: 'What choice does the salsa maker face about her equipment?',
    answer: 'She rents equipment for $108 a day. For $216 a day she could rent more, and then fewer workers would be needed to make the same salsa.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.k = FIG.kitchenSketch(ctx);
    camNow(ctx, KBOX, {});
    await ctx.play(S.k.show());
    await ctx.play(S.k.offer());
  });

  const HOOK = [{ id: 'yes', text: 'Yes: she\'d pay less in wages' }, { id: 'no', text: 'No: her fixed cost doubles' }, { id: 'depends', text: 'It depends on how much she makes' }];
  beat('hook-guess', {
    learn: 'Should she rent the extra equipment?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Should the salsa maker pay $216 a day for more equipment instead of $108?',
    answer: 'Held until the end of the lesson: it depends on her planned output. Up to 4 cases a day the $108 kitchen has the lower ATC; above 4, the $216 one does.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, KBOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'depends' });
    ctx.say('Saved. We\'ll work out what the extra equipment does to her costs and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== short run and long run
  beat('long-run', {
    learn: 'In the short run her equipment is stuck. Given time, every input can change. In the long run, fixed cost too is her choice.',
    teach: 'Watch the equipment unlock.',
    ask: 'What changes about fixed cost in the long run?',
    answer: 'In the short run her equipment is stuck, so fixed cost is fixed. Given enough time every input can change, so with enough time fixed cost too becomes her choice.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.hookW.hide());
    await ctx.play(cam(ctx, KBOX, {}, 0.5));
    const ms = S.k.parts.machines.slice(0, 2);
    S.locks = ms.map((m) => FIG.padlock(m.top[0], 2.95));
    S.clock = FIG.clock(6.35, 2.75, 0.4);
    await ctx.play(AnimGroup([FadeIn(S.locks.flatMap((l) => l.mobs), { runTime: 0.6 }), FadeIn(S.clock.mobs, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Rotate(S.clock.h1, 720, S.clock.at, { runTime: 2, rateFunc: E.rate.linear }), Rotate(S.clock.h2, 60, S.clock.at, { runTime: 2, rateFunc: E.rate.linear })]));
    await ctx.play(Shift(S.locks.map((l) => l.shackle), [0, 0.14], { runTime: 0.5 }));
    await ctx.play(FadeOut([...S.locks.flatMap((l) => l.mobs), ...S.clock.mobs], { runTime: 0.6 }));
  });

  // ================================================================== what more equipment does to fixed and variable cost
  beat('more-fc', {
    learn: `More equipment means more rent. Her fixed cost, FC, doubles from ${D(108)} to ${D(216)} a day, however much salsa she makes.`,
    teach: 'Compare the fixed costs.',
    ask: 'What does more equipment do to her fixed cost?',
    answer: 'It doubles it, from $108 to $216 a day, whether she makes a little salsa or a lot.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tFC('FC'), tFC('fixed cost')]);
    ctx.say();
    const T = (S.T = MI.table(ctx.scene, { id: 'fc', window: 4, place: 'auto',
      cols: [{ id: 'kit', head: '\\text{Kitchen}' }, { id: 'fc', head: '\\mathrm{FC}', color: K.fc, values: [108, 216] }],
      rows: [{ id: 'k1', cells: { kit: '1', fc: 108 } }, { id: 'k2', cells: { kit: '2', fc: null } }] }));
    await ctx.play(cam(ctx, KBOX, T.inset(), 0.6));
    await ctx.play(T.show());
    await ctx.play(T.fill('k2', 'fc'));
    T.highlight('k2');
    await ctx.wait(0.5);
  });

  beat('less-vc', {
    learn: `But with more equipment, fewer workers make the same salsa. Her variable cost, VC, halves: 3 cases need ${D(54)} of wages, not ${D(108)}.`,
    teach: 'Watch each wage bill halve.',
    ask: 'What does more equipment do to her variable cost?',
    answer: 'It halves it: with more equipment each worker makes more, so fewer workers are needed. At 3 cases the wages fall from $108 to $54.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tVC('VC'), tVC('variable cost')]);
    ctx.say();
    await ctx.play(S.T.hide());
    const T = (S.T = MI.table(ctx.scene, { id: 'vc', window: 4, place: 'auto',
      cols: [{ id: 'q', head: '\\mathrm{Q}', fmt: 'int' }, { id: 'vc1', head: '\\mathrm{VC}_1', color: K.vc }, { id: 'vc2', head: '\\mathrm{VC}_2', color: K.vc, values: [6, 24, 54, 96] }],
      rows: [1, 2, 3, 4].map((q, i) => ({ id: 'r' + q, cells: { q, vc1: 12 * q * q, vc2: null } })) }));
    S.note = hudNote(ctx, T, 'VC₂ = VC₁ ÷ 2');
    await ctx.play(cam(ctx, KBOX, T.inset(), 0.6));
    await ctx.play(T.show());
    ctx.scene.add(S.note);
    await ctx.play(T.fillCol('vc2', { lag: 0.45 }));
    await ctx.wait(0.4);
  });

  // ================================================================== which kitchen is cheaper per case?
  const PICK3 = [{ id: 'k108', text: 'The $108 kitchen' }, { id: 'k216', text: 'The $216 kitchen' }, { id: 'tie', text: 'They tie' }];
  const costTable = (ctx, q, id) => {
    const r1 = { kit: '1', fc: 108, vc: 12 * q * q, tc: 108 + 12 * q * q, atc: null }, r2 = { kit: '2', fc: 216, vc: 6 * q * q, tc: 216 + 6 * q * q, atc: null };
    const a1 = r1.tc / q, a2 = r2.tc / q;
    return MI.table(ctx.scene, { id: 'q' + q, window: 4, place: 'auto', narrowCols: ['kit', 'tc', 'atc'],
      cols: [{ id: 'kit', head: '\\text{Kitchen}' }, { id: 'fc', head: '\\mathrm{FC}', color: K.fc }, { id: 'vc', head: '\\mathrm{VC}', color: K.vc },
        { id: 'tc', head: '\\mathrm{TC}', color: K.atc }, { id: 'atc', head: '\\mathrm{ATC}', color: K.atc, fmt: 'cents', values: [a1, a2] }],
      rows: [{ id: 'k1', cells: r1 }, { id: 'k2', cells: r2 }] });
  };
  const AT3_SAY = {
    k108: `Right: ${D(216)} ÷ 3 = ${D(72)} a case with the ${D(108)} kitchen, but ${D(270)} ÷ 3 = ${D(90)} with the extra equipment.`,
    k216: `Its wages are lower, ${D(54)} against ${D(108)}, but its rent is ${D(108)} higher. ATC is ${D(90)} a case, not ${D(72)}.`,
    tie: `No tie: the ${D(108)} kitchen makes 3 cases for ${D(72)} each, the ${D(216)} kitchen for ${D(90)} each.`,
  };
  beat('at3-guess', {
    learn: 'Say she makes 3 cases a day. Which kitchen gives her the lower average total cost, ATC?',
    teach: 'Tap one of the three boxes below.',
    ask: 'At 3 cases a day, which kitchen has the lower ATC?',
    answer: 'The $108 kitchen: $216 ÷ 3 = $72 against $270 ÷ 3 = $90.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.T.hide(), FIG.fade([S.note], 0.4)]));
    const T = (S.T = costTable(ctx, 3));
    S.note = hudNote(ctx, T, '3 cases a day');
    const w = (S.pickW = options(ctx, PICK3));
    await ctx.play(cam(ctx, KBOX, ins(T.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(T.show());
    ctx.scene.add(S.note);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'k108' });
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say(AT3_SAY[g] || AT3_SAY.k108, M('The $108 kitchen: $72 against $90.'));
    await ctx.play(w.reveal('k108'));
    await ctx.play(T.fillCol('atc', { lag: 0.3 }));
    S.eqs = eqsUnder(ctx, T);
    await ctx.play(S.eqs.add(`\\mathrm{ATC}_2 = \\dfrac{\\mathrm{TC}_2}{Q}`, { id: 'a', color: K.atc }).anim);
    const cell = T.mobs.find((m) => m.content === `\\$270`);
    await ctx.play(S.eqs.replace('a', `\\mathrm{ATC}_2 = \\dfrac{\\$270}{3} = \\$90`, { extra: cell ? [cell] : [], runTime: 1.2 }));
    await ctx.wait(1);
  });

  const AT9_SAY = {
    k216: `Right: ${D(702)} ÷ 9 = ${D(78)} a case with more equipment, against ${D(1080)} ÷ 9 = ${D(120)} without it.`,
    k108: `At 9 cases the wage savings are big: ${D(486)} instead of ${D(972)}. ATC is ${D(78)} with more equipment, ${D(120)} without.`,
    tie: `No tie: ${D(120)} a case with the ${D(108)} kitchen, only ${D(78)} with the ${D(216)} one.`,
  };
  beat('at9-guess', {
    learn: 'Now she makes 9 cases a day. Which kitchen gives the lower ATC this time?',
    teach: 'Tap one of the three boxes below.',
    ask: 'At 9 cases a day, which kitchen has the lower ATC?',
    answer: 'The $216 kitchen: $702 ÷ 9 = $78 against $1,080 ÷ 9 = $120.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.T.hide(), S.pickW.hide(), FIG.fade([S.note, S.eqs.mobs], 0.4)]));
    S.eqs.clear && S.eqs.clear();
    const T = (S.T = costTable(ctx, 9));
    S.note = hudNote(ctx, T, '9 cases a day');
    const w = (S.pickW = options(ctx, PICK3));
    await ctx.play(cam(ctx, KBOX, ins(T.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(T.show());
    ctx.scene.add(S.note);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'k216' });
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say(AT9_SAY[g] || AT9_SAY.k216, M('The $216 kitchen: $78 against $120.'));
    await ctx.play(w.reveal('k216'));
    await ctx.play(T.fillCol('atc', { lag: 0.3 }));
    await ctx.wait(1);
  });

  // ---------------------------------------------------------------- why the order flips (the extra rent against the wage saving)
  const LN_A3 = col(K.fc, `${dtx(108)} \\div 3 = ${dtx(36)}`), LN_A9 = col(K.fc, `${dtx(108)} \\div 9 = ${dtx(12)}`);
  const LN_B3 = col(K.vc, `${dtx(36)} - ${dtx(18)} = ${dtx(18)}`), LN_B9 = col(K.vc, `${dtx(108)} - ${dtx(54)} = ${dtx(54)}`);
  beat('why-flip', {
    learn: `At 3 cases the extra ${D(108)} adds ${D(36)} to each case but saves only ${D(18)} in wages. At 9 it adds ${D(12)} and saves ${D(54)}.`,
    teach: 'Compare extra rent and wage saving.',
    ask: 'Why is the extra equipment worse at 3 cases and better at 9?',
    answer: 'The extra $108 of rent is spread over the cases: $36 each at 3 cases but $12 each at 9. The wage saving per case grows with output: $18 at 3 cases, $54 at 9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tFC('extra fixed cost'), tVC('wage saving')]);
    ctx.say();
    await ctx.play(AnimGroup([S.T.hide(), S.pickW.hide(), FIG.fade([S.note, S.eqs.mobs], 0.4)]));
    const q = (S.eqs = eqsOf(ctx));
    camNow(ctx, KBOX, q.inset());
    await ctx.play(q.add(LN_A3, { id: 'a' }).anim);
    await ctx.play(q.note(`\\text{extra fixed cost per case}`, { id: 'na', near: 'a' }).anim);
    await ctx.play(q.add(LN_B3, { id: 'b' }).anim);
    await ctx.play(q.note(`\\text{wage saving per case}`, { id: 'nb', near: 'b' }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    await ctx.play(q.replace('a', LN_A9, { runTime: 1.2 }));
    await ctx.play(AnimGroup([q.remove('b'), q.remove('nb')]));
    await ctx.play(q.add(LN_B9, { id: 'b2' }).anim);
    await ctx.play(q.note(`\\text{wage saving per case}`, { id: 'nb2', near: 'b2' }).anim);
  });

  // ================================================================== the two ATC curves, and where they cross
  beat('two-curves', {
    learn: `Each row becomes two points. The ${D(108)} kitchen's curve is ${AT(1)}. The ${D(216)} kitchen's, dashed, is ${AT(2)}.`,
    teach: 'Watch both ATC curves draw.',
    ask: 'What do the two ATC curves look like?',
    answer: 'Each row of the table drops two points onto the graph, one for each kitchen. The $108 kitchen\'s curve is ATC₁ and the $216 kitchen\'s, dashed, is ATC₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(1, 2));
    await wipe(ctx, 0.6);
    ctx.say();
    twoCurves(ctx);
    const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const T = (S.T = MI.table(ctx.scene, { id: 'two', window: 4, place: 'auto',
      cols: [{ id: 'q', head: '\\mathrm{Q}', fmt: 'int' }, { id: 'a1', head: '\\mathrm{ATC}_1', color: K.atc, fmt: 'cents' }, { id: 'a2', head: '\\mathrm{ATC}_2', color: K.atc, fmt: 'cents' }],
      rows: rows.map((q) => ({ id: 'r' + q, cells: { q, a1: S.S1.at('atc', q), a2: S.S2.at('atc', q) } })) }));
    camNow(ctx, S.ax.region(0.6), T.inset());
    await ctx.play(AnimGroup([S.ax.show({ runTime: 1 }), T.show()]));
    const per = rows.map((q) => Succession([T.scrollTo('r' + q, { runTime: 0.3 }), AnimGroup([T.drop('r' + q, S.ax, { q: 'q', c: 'a1' }), T.drop('r' + q, S.ax, { q: 'q', c: 'a2' })])]));
    await ctx.play(LaggedStart(per, { lagRatio: 0.28 }));
    await ctx.play(S.c1.show({ runTime: 1.2 }));
    await ctx.play(S.c2.show({ runTime: 1.2 }));
  });

  const CROSS_SAY = {
    right: `Right: they cross at about 4¼ cases. Up to 4 cases a day the ${D(108)} kitchen is cheaper per case; from 5 on, the ${D(216)} one.`,
    six: `That's the bottom of ${AT(2)}, at 6 cases. The curves cross sooner, at about 4¼ cases: the blue line.`,
    other: `They cross at about 4¼ cases, the blue line. Left of it ${AT(1)} is lower; right of it, ${AT(2)}.`,
  };
  beat('cross-drag', {
    learn: `For small outputs ${AT(1)} is lower; for big ones, ${AT(2)}. Drag the yellow line to where the two curves cross.`,
    teach: 'Drag the yellow line to where they cross.',
    ask: 'Where do ATC₁ and ATC₂ cross, and what does that mean?',
    answer: 'At about 4¼ cases (Q² = 18): below it the $108 kitchen is cheaper per case, above it the $216 kitchen.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(1, 2));
    ctx.say();
    await ctx.play(S.T.hide());
    const cur = (S.cur = MI.cursor(S.ax, { id: 'q', q: 1, range: [1, 10], snap: 0.25, guess: true }));
    await ctx.play(cam(ctx, S.ax.region(0.6), cur.inset(), 0.6));
    await ctx.play(cur.show());
    const g = await ctx.ask(cur, { default: 4.25 });
    const right = cur.judge(FIG.CROSS, 0.5) === 'right';
    paint(ctx, ATCS(1, 2));
    ctx.say(right ? CROSS_SAY.right : g >= 5.5 && g <= 6.5 ? CROSS_SAY.six : CROSS_SAY.other, 'They cross at about 4¼ cases.');
    await ctx.play(cur.reveal(FIG.CROSS, ctx.narrow ? { tol: 0.5 } : { tol: 0.5, label: '\\text{about } 4\\tfrac{1}{4}' }));
    await ctx.wait(1);
  });

  beat('best-of-two', {
    learn: 'If she can choose her kitchen, her cost per case follows whichever curve is lower: the white line.',
    teach: 'Follow the white line across the graph.',
    ask: 'What is her cost per case if she picks the better kitchen each time?',
    answer: 'The lower of the two curves: ATC₁ up to about 4¼ cases, then ATC₂. It is the white line, with a kink where they cross.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.cur.hide());
    const lo = lowFn();
    S.low = S.ax.curve(lo, { from: 1, to: 10, color: K.lr, width: 4, label: false, z: 6 });
    await ctx.play(S.low.show({ runTime: 1.5 }));
    const cur = (S.sweep = MI.cursor(S.ax, { id: 'w', q: 1, range: [1, 10], snap: 0, color: K.lr, marks: [{ fn: lo, color: K.lr }],
      chip: (q) => (q <= FIG.CROSS ? '$108 kitchen cheaper' : '$216 kitchen cheaper') }));
    cur.lock();
    // on a phone the chip rides in the top band instead of taking a column off the graph's width
    await ctx.play(cam(ctx, S.ax.region(0.6), ctx.narrow ? { top: 34 * ctx.uiScale } : cur.inset(), 0.5));
    await ctx.play(cur.show());
    await ctx.play(cur.toQ(10, { runTime: 3 }));
    await ctx.wait(0.4);
  });

  // ================================================================== many sizes of equipment: the long-run curve
  // the family's axes: the cost window starts above $0, so there are no dollar numbers and the axis carries a break mark
  const famAxes = (ctx) => MI.axes(ctx.scene, { id: 'fam', box: [0, 0, 10, 6], q: FIG.FAM.q, c: FIG.FAM.c, qTicks: { every: 1, label: 3 }, cTicks: [], cBreak: true,
    qTitle: 'Quantity of salsa (cases)', cTitle: 'Cost per case (lower is cheaper)' });
  const famCurve = (k, o = {}) => S.fax.curve(FIG.atc(k), Object.assign({ from: 1, to: 12, color: K.atc, width: 3 }, o));
  const FAINT = { width: 2, opacity: 0.3 };
  const PW = (p) => S.fax.w(p);                                 // a data point [cases, cost] on the family's axes, as a world point
  beat('many-sizes', {
    learn: 'Equipment comes in many sizes, not two. Each size has its own ATC curve, a short-run ATC: it holds while that equipment stays fixed.',
    teach: 'Meet one kitchen\'s ATC curve.',
    ask: 'Why does each kitchen size have its own ATC curve?',
    answer: 'Equipment comes in many sizes, and each size has its own ATC curve, called a short-run ATC because it holds only while that equipment stays fixed.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.fax = famAxes(ctx);
    S.fk = {};
    S.fk[6] = famCurve(6, { label: '\\mathrm{ATC}_6', labelAt: 11, labelDir: 160 });
    S.tag = FIG.words('one kitchen size', PW([6, ctx.narrow ? 322 : 292]), { size: sizeOf(ctx, 15, 12), width: ctx.narrow ? 64 : undefined });
    camNow(ctx, S.fax.region(0.6), {});
    await ctx.play(S.fax.show({ runTime: 1 }));
    await ctx.play(S.fk[6].show({ runTime: 1.6 }));
    await ctx.play(FadeIn([S.tag], { runTime: 0.6 }));
  });

  beat('family', {
    learn: 'Here\'s a curve for each of many kitchen sizes. Three are labeled: the kitchens that make 3, 6 and 9 cases a day most cheaply.',
    teach: 'Watch each kitchen size\'s curve.',
    ask: 'What does the family of short-run ATC curves look like?',
    answer: 'One curve per kitchen size, from small kitchens (steep and early) to big ones. Three are labeled: ATC₃, ATC₆ and ATC₉, the kitchens built for 3, 6 and 9 cases a day.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(FadeOut([S.tag], { runTime: 0.4 }));
    S.fk[6].set(FAINT);
    const ks = [];
    for (let k = 2; k <= 10.01; k += 0.5) if (k !== 6) ks.push(k);
    for (const k of ks) S.fk[k] = famCurve(k, FAINT);
    await ctx.play(LaggedStart(ks.map((k) => S.fk[k].show({ runTime: 0.7 })), { lagRatio: 0.17 }));
    S.b3 = famCurve(3, { label: '\\mathrm{ATC}_3', labelAt: 7, labelDir: 160, z: 7 });
    S.b9 = famCurve(9, { label: '\\mathrm{ATC}_9', labelAt: 12, labelDir: 0, z: 7 });
    S.fk[6].set({ opacity: 1, width: 3 });
    await ctx.play(AnimGroup([S.b3.show({ runTime: 0.8 }), S.b9.show({ runTime: 0.8 })]));
  });

  const A_SAY = {
    right: `Right: point A, on ${AT(3)}. At 3 cases no other kitchen size beats the one built for 3 cases.`,
    wrong: `The lowest point above 3 cases is A, on ${AT(3)}. Every other kitchen's curve is higher there.`,
  };
  beat('lowest-at-3', {
    learn: 'Say she\'ll make 3 cases a day and can pick any kitchen. Tap the lowest cost per case she can reach at 3 cases.',
    teach: 'Tap the lowest point above 3 cases.',
    ask: 'With any kitchen allowed, what is the lowest cost per case at 3 cases?',
    answer: 'Point A, on ATC₃: the kitchen that makes 3 cases most cheaply.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(3));
    ctx.say();
    S.v3 = S.fax.vline(3);
    const g = (S.g = CH8.pointGuess(ctx.scene, { id: 'a', bounds: [0.1, 0.1, 9.9, 5.9], label: 'Tap the lowest cost per case at 3 cases' }));
    camNow(ctx, S.fax.region(0.6), {});
    await ctx.play(S.v3.show ? S.v3.show() : E.Wait(0.01));
    const pick = await ctx.ask(g, { default: PW(FIG.PT.A) });
    const ok = g.judge(PW(FIG.PT.A), 0.6) === 'right';
    paint(ctx, ATCS(3));
    ctx.say(ok ? A_SAY.right : A_SAY.wrong, 'A is the lowest cost at 3 cases.');
    void pick;
    await ctx.play(g.reveal(PW(FIG.PT.A), { tol: 0.6, name: 'A' }));
    await ctx.wait(1);
  });

  beat('lratc', {
    learn: 'Find the lowest point at every output and you trace this white curve. Its name is LRATC, for long-run average total cost.',
    teach: 'Watch the white curve draw.',
    ask: 'What is LRATC?',
    answer: 'The curve of the lowest ATC she can reach at each output once she may pick any kitchen: LRATC (long-run average total cost), the white curve along the bottom of all the short-run curves.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.lr = S.fax.curve(FIG.lratc, { from: 1, to: 12, color: K.lr, width: 4, z: 8, label: '\\text{LRATC}', labelAt: ctx.narrow ? 11.6 : 11.3, labelDir: ctx.narrow ? 300 : 270 });
    await ctx.play(S.lr.show({ runTime: 2.2 }));
    await ctx.wait(0.4);
  });

  // ---------------------------------------------------------------- each short-run curve touches LRATC once
  const NAMED = () => ({ A: S.fax.point('A', FIG.PT.A, { name: 'A', nameDir: 'up' }), C: S.fax.point('C', FIG.PT.C, { name: 'C', nameDir: S.nw ? 'up' : 'down' }), X: S.fax.point('X', FIG.PT.X, { name: 'X', nameDir: 'down' }) });
  beat('touch', {
    learn: `Each short-run curve touches LRATC at one output: ${AT(3)} at A, ${AT(6)} at C, ${AT(9)} at X. Everywhere else it sits above.`,
    teach: 'Find where each teal curve meets LRATC.',
    ask: 'Where does each short-run ATC curve touch LRATC?',
    answer: 'ATC₃ touches it at A (3 cases), ATC₆ at C (6 cases), ATC₉ at X (9 cases). Everywhere else each short-run curve lies above LRATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(3, 6, 9));
    ctx.say();
    const faint = Object.keys(S.fk).map(Number).filter((k) => ![3, 6, 9].includes(k)).map((k) => S.fk[k]);
    await ctx.play(AnimGroup([FIG.fade([...faint.flatMap((c) => c.mobs), S.g.mobs, S.v3.mobs], 0.7)]));
    S.fk[6].set({ opacity: 1, width: 3 });
    S.P = NAMED();
    await ctx.play(AnimGroup([S.P.A.show ? S.P.A.show() : E.Wait(0.01), S.P.C.show ? S.P.C.show() : E.Wait(0.01), S.P.X.show ? S.P.X.show() : E.Wait(0.01)]));
    for (const c of [S.b3, S.fk[6], S.b9]) await ctx.play(c.flash());
  });

  beat('not-bottom', {
    learn: `A isn't the bottom of ${AT(3)}: LRATC is still falling there, so the curve touching it falls too. Only at C do the two bottoms meet.`,
    teach: 'Compare A with ATC₃\'s lowest point.',
    ask: 'Is A the lowest point of ATC₃?',
    answer: 'No. LRATC is still falling at 3 cases, so ATC₃, which touches it at A, is still falling there too. ATC₃ bottoms out further right, at about 3½ cases. Only at C do the bottoms of the two curves meet.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(3));
    ctx.say();
    const lo3 = [3.49, FIG.atc(3)(3.49)], lo9 = [7.8, FIG.atc(9)(7.8)];
    S.m3 = S.fax.dots([lo3], { color: K.atc, r: 5 });
    S.m9 = S.fax.dots([lo9], { color: K.atc, r: 5 });
    const a3 = FIG.arrow(PW(FIG.PT.A), PW(lo3)), a9 = FIG.arrow(PW(FIG.PT.X), PW(lo9));
    S.arrows = [a3, a9];
    await ctx.play(AnimGroup([S.m3.show(), S.m9.show()]));
    await ctx.play(AnimGroup([a3.show(), a9.show()]));
    await ctx.play(S.P.C.flash ? S.P.C.flash() : E.Wait(0.01));
  });

  // ---------------------------------------------------------------- touch-explore: every output has its own best kitchen
  const OUTS_TXT = () => `outputs: ${Math.min((S.outs || []).length, 3)} of 3`;
  const EXPLORE_DONE = 'Every output has its own best kitchen, and its curve touches LRATC right there. LRATC is the floor under all of them.';
  beat('touch-explore', {
    learn: 'Drag the cursor along the quantity axis. The bright teal curve is the kitchen built for that output. Watch where it touches LRATC.',
    teach: 'Drag the white dot along the axis.',
    ask: 'As the output changes, what kitchen is best, and where does its curve touch LRATC?',
    answer: 'Every output has its own best kitchen, and that kitchen\'s short-run curve touches LRATC at exactly that output and lies above it everywhere else.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([FIG.fade([S.m3.mobs, S.m9.mobs, S.arrows.flatMap((a) => a.mobs), S.P.A.mobs, S.P.C.mobs, S.P.X.mobs], 0.5)]));
    for (const c of [S.b3, S.fk[6], S.b9]) c.set({ opacity: 0.3 });
    S.outs = [];
    const cur = (S.cur = MI.cursor(S.fax, { id: 'k', q: 4, range: [2, 10], snap: 0.25, color: K.lr, marks: [{ fn: FIG.lratc, color: K.lr }],
      readout: [{ id: 'k', tex: '\\text{best kitchen, cases}', value: (q) => q, fmt: 'num' }] }));
    S.live = S.fax.curve((q) => FIG.atc(cur.q())(q), { from: 1, to: 12, live: true, color: K.atc, width: 4, z: 9 });
    S.counter = Text(OUTS_TXT(), { space: 'hud', at: () => [ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2, ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale], size: sizeOf(ctx, 16, 13), color: K.gray, z: 30 });
    await ctx.play(cam(ctx, S.fax.region(0.6), ins(cur.inset(), { bottom: Math.round(30 * ctx.uiScale) }), 0.6));
    await ctx.play(AnimGroup([cur.show(), S.live.show({ runTime: 0.6 }), FadeIn(S.counter, { runTime: 0.4 })]));
    const done = () => S.outs.length >= 3;
    cur.on('release', ({ q }) => {
      if (S.outs.every((o) => Math.abs(o - q) >= 1)) S.outs.push(q);
      ctx.store.outs = S.outs.slice();
      S.counter.setContent(OUTS_TXT());
      if (done()) { try { paint(ctx); ctx.say(EXPLORE_DONE, 'Every output has its own best kitchen.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.outs = (ctx.store.outs || []).slice();
      S.counter.setContent(OUTS_TXT());
      if (done()) { paint(ctx); ctx.say(EXPLORE_DONE, 'Every output has its own best kitchen.'); }
      return;
    }
    await ctx.explore({ done, progress: () => Math.min(S.outs.length, 3) });
    cur.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== short run versus long run: B, A, Y and X
  const POINT = (id, p, name, dir) => S.fax.point(id, p, { name, nameDir: dir });
  const B_SAY = {
    right: `Right: point B, on ${AT(6)}. Her equipment can't change overnight, so she slides along ${AT(6)}, far above LRATC.`,
    nearA: `A needs a smaller kitchen, and that takes time. For now she's stuck on ${AT(6)}, at B.`,
    other: `She's still on ${AT(6)} at 3 cases: point B, the blue dot, far above LRATC.`,
  };
  beat('b-tap', {
    learn: `She chose the kitchen built for 6 cases, ${AT(6)}. Then sales drop to 3 cases a day. Tap her cost per case right now.`,
    teach: 'Tap her cost per case at 3 cases.',
    ask: 'Built for 6 cases but making 3: where is she in the short run?',
    answer: 'At B on ATC₆: in the short run she moves along her current short-run curve.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(6));
    ctx.say();
    await ctx.play(FIG.fade([S.live.mobs, S.cur.mobs, S.counter], 0.5));
    S.fk[6].set({ opacity: 1, width: 3.5 });
    S.Cp = POINT('C6', FIG.PT.C, 'C', 'down');
    S.tag6 = FIG.words('built for 6 cases', PW([ctx.narrow ? 9.4 : 8.6, 266]), { size: sizeOf(ctx, 15, 12) });
    S.v3 = S.fax.vline(3);
    const g = (S.gB = CH8.pointGuess(ctx.scene, { id: 'b', bounds: [0.1, 0.1, 9.9, 5.9], label: 'Tap her cost per case at 3 cases' }));
    camNow(ctx, S.fax.region(0.6), {});
    await ctx.play(AnimGroup([S.Cp.show(), FadeIn([S.tag6], { runTime: 0.5 }), S.v3.show()]));
    await ctx.ask(g, { default: PW(FIG.PT.B) });
    const ok = g.judge(PW(FIG.PT.B), 0.6) === 'right';
    const A = PW(FIG.PT.A), v = g.value();
    paint(ctx, ATCS(6));
    ctx.say(ok ? B_SAY.right : Math.hypot(v[0] - A[0], v[1] - A[1]) <= 0.6 ? B_SAY.nearA : B_SAY.other, 'She is at B, far above LRATC.');
    await ctx.play(g.reveal(PW(FIG.PT.B), { tol: 0.6, name: 'B' }));
    await ctx.wait(1);
  });

  const PICKB = [{ id: 'smaller', text: 'Switch to a smaller kitchen' }, { id: 'keep', text: 'Keep the 6-case kitchen' }, { id: 'bigger', text: 'Get a bigger kitchen' }];
  const BA_SAY = {
    smaller: `Right: with less equipment she moves to ${AT(3)}, at A, below B. Her cost per case drops.`,
    keep: `Keeping it leaves her at B. A smaller kitchen takes her down to A, a lower cost per case.`,
    bigger: `A bigger kitchen makes 3 cases even costlier per case. She should shrink to ${AT(3)}, point A.`,
  };
  beat('b-to-a', {
    learn: 'If 3 cases a day is here to stay, what should she do in the long run?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If her output stays at 3 cases, what does she do in the long run?',
    answer: 'Cut her fixed cost: switch to the kitchen of ATC₃ and move from B down to A on LRATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(3));
    ctx.say();
    S.Aa = POINT('A2', FIG.PT.A, 'A', 'up');
    S.b3.set({ opacity: 0.6 });
    const w = (S.pickW = options(ctx, PICKB));
    await ctx.play(cam(ctx, S.fax.region(0.6), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([S.Aa.show(), w.show()]));
    const g = await ctx.ask(w, { default: 'smaller' });
    paint(ctx, ATCS(3));
    ctx.say(BA_SAY[g] || BA_SAY.smaller, 'She moves from B down to A.');
    await ctx.play(w.reveal('smaller'));
    S.arrBA = FIG.arrow(PW(FIG.PT.B), PW(FIG.PT.A), { color: K.gray, head: 0.22 });
    await ctx.play(S.arrBA.show(1));
    await ctx.wait(0.6);
  });

  beat('y-to-x', {
    learn: `If sales jump to 9 cases instead, she slides up ${AT(6)} to Y. Given time to add equipment, she moves to ${AT(9)}, at X, lower down.`,
    teach: 'Follow her from Y down to X.',
    ask: 'If sales jump to 9 cases, where does she go in the short run, and where in the long run?',
    answer: 'Short run: up ATC₆ to Y. Long run, with time to add equipment: onto ATC₉, at X on LRATC, lower down.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, ATCS(6, 9));
    ctx.say();
    await ctx.play(AnimGroup([S.pickW.hide(), FIG.fade([S.gB.mobs, S.Aa.mobs, S.arrBA.mobs, S.v3.mobs, S.tag6], 0.6)]));
    S.b3.set({ opacity: 0.3 });
    S.b9.set({ opacity: 0.6 });
    S.v9 = S.fax.vline(9);
    S.Y = POINT('Y', FIG.PT.Y, 'Y', 'up');
    S.X = POINT('X2', FIG.PT.X, 'X', 'down');
    await ctx.play(cam(ctx, S.fax.region(0.6), {}, 0.5));
    await ctx.play(S.v9.show());
    await ctx.play(S.Y.show());
    await ctx.play(S.X.show());
    S.arrYX = FIG.arrow(PW(FIG.PT.Y), PW(FIG.PT.X), { color: K.gray, head: 0.2 });
    await ctx.play(S.arrYX.show(0.8));
  });

  beat('surge', {
    learn: 'So a sudden rush of orders makes cost per case shoot up at first. With time to add equipment, it comes back down.',
    teach: 'Watch cost rise, then fall.',
    ask: 'After a sudden rush of orders, what happens to cost per case over time?',
    answer: 'It shoots up at first, sliding along her old short-run curve to Y. With time to add equipment it comes back down, to X on LRATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(FIG.fade([S.arrYX.mobs], 0.4));
    S.sv = { q: 6, c: FIG.PT.C[1] };
    const dot = new E.Dot(PW(FIG.PT.C), { r: 7, style: { fill: K.text, stroke: 'none' }, z: 12 });
    dot.addUpdater(() => { dot.p = PW([S.sv.q, S.sv.c]); });
    ctx.scene.add(dot);
    S.sdot = dot;
    const tShort = FIG.words('short run', PW([7.0, 314]), { size: sizeOf(ctx, 15, 12) }), tLong = FIG.words('long run', PW([10.3, 268]), { size: sizeOf(ctx, 15, 12) });
    const f6 = FIG.atc(6);
    await ctx.play(new E.Anim({ runTime: 1.2, rateFunc: E.rate.smooth }, { update: (a) => { S.sv.q = 6 + 3 * a; S.sv.c = f6(S.sv.q); ctx.scene.requestRender(); } }));
    await ctx.play(FadeIn([tShort], { runTime: 0.4 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(new E.Anim({ runTime: 1.2, rateFunc: E.rate.smooth }, { update: (a) => { S.sv.c = f6(9) + (FIG.PT.X[1] - f6(9)) * a; ctx.scene.requestRender(); } }));
    await ctx.play(FadeIn([tLong], { runTime: 0.4 }));
  });

  // ================================================================== the snow story: each city chose its fixed cost
  const PICKS = [{ id: 'plows', text: 'Washington owns far fewer snowplows' }, { id: 'drivers', text: 'Chicago\'s drivers are tougher' }, { id: 'snow', text: 'Chicago\'s snow is lighter' }];
  const SNOW_SAY = {
    plows: 'Right: it rarely snows in Washington, so it owns few plows, a low fixed cost. Chicago expects lots of snow and pays for many.',
    drivers: 'Drivers aren\'t the difference. Washington expects little snow, so it chose few plows: a low fixed cost.',
    snow: 'The snow is the same inch. Washington chose few plows because it rarely snows; Chicago chose many.',
  };
  beat('snow-guess', {
    learn: 'An inch of snow can snarl traffic in Washington, D.C., yet barely slows Chicago. What\'s the best explanation?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why does a small snowfall stop Washington but not Chicago?',
    answer: 'Each city chose its fixed cost (snowplows) for the snow it expects: Washington little, Chicago a lot.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const R = (S.cities = FIG.cities(ctx));
    const w = (S.pickW = options(ctx, PICKS));
    await ctx.play(cam(ctx, [0, -0.3, 10, 6], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(R.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'plows' });
    ctx.say(SNOW_SAY[g] || SNOW_SAY.plows, 'Each city chose its snowplows.');
    await ctx.play(w.reveal('plows'));
    await ctx.play(R.reveal());
    await ctx.wait(1);
  });

  // ================================================================== economies and diseconomies of scale
  const ECON_SAY = {
    right: 'Right: LRATC falls until C, at 6 cases. Past that it rises: those are diseconomies of scale.',
    low: 'LRATC is still falling there. Economies of scale last until its bottom, C, at 6 cases.',
    high: 'LRATC is already rising there. Economies of scale ended at its bottom, C, at 6 cases.',
  };
  beat('econ-drag', {
    learn: 'While LRATC falls as output grows, the firm has economies of scale. Drag the yellow line to the output where they end.',
    teach: "Drag the yellow line to LRATC's bottom.",
    ask: 'Over what outputs does the firm have economies of scale?',
    answer: 'From 0 up to 6 cases, where LRATC falls; above 6, LRATC rises: diseconomies of scale.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.fax = famAxes(ctx);
    S.lr = S.fax.curve(FIG.lratc, { from: 1, to: 12, color: K.lr, width: 4, z: 8, label: '\\text{LRATC}', labelAt: ctx.narrow ? 11.6 : 11.3, labelDir: ctx.narrow ? 300 : 270 });
    S.Cd = S.fax.point('Cd', FIG.PT.C, {});
    const cur = (S.ecur = MI.cursor(S.fax, { id: 'e', q: 2, range: [1, 12], snap: 0.25, guess: true }));
    await ctx.play(cam(ctx, S.fax.region(0.6), cur.inset(), 0.5));
    await ctx.play(AnimGroup([S.fax.show({ runTime: 0.8 }), S.lr.show({ runTime: 1.2 })]));
    await ctx.play(AnimGroup([S.Cd.show(), cur.show()]));
    const g = await ctx.ask(cur, { default: 6 });
    const right = cur.judge(6, 0.5) === 'right';
    ctx.say(right ? ECON_SAY.right : g < 5.5 ? ECON_SAY.low : ECON_SAY.high, 'LRATC falls until C, at 6 cases.');
    S.Cn = S.fax.point('Cn', FIG.PT.C, { name: 'C', nameDir: ctx.narrow ? 'up' : 'down' });
    await ctx.play(AnimGroup([cur.reveal(6, { tol: 0.5 }), S.Cn.show()]));
    await ctx.wait(1);
  });

  beat('scale-names', {
    learn: 'Left of C, cost per case falls as the firm grows: economies of scale. Right of C, it rises: diseconomies of scale.',
    teach: 'Read the two labels.',
    ask: 'What are the two stretches of LRATC called?',
    answer: 'Where LRATC falls, to the left of C, the firm has economies of scale. Where it rises, to the right of C, it has diseconomies of scale.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(FIG.fade([S.ecur.mobs, S.ecur.truthMobs || []], 0.5));
    const sp1 = FIG.span(S.fax, 1.3, 6, 5.0, 'economies of scale', { size: sizeOf(ctx, 16, 12), at: ctx.narrow ? 4.9 : undefined, below: ctx.narrow });
    const sp2 = FIG.span(S.fax, 6, 12, 5.0, 'diseconomies of scale', { size: sizeOf(ctx, 16, 12), at: ctx.narrow ? 9.25 : undefined });
    const sh = (p) => [p[0] + 0.35, p[1] + 0.35];
    const dn = FIG.arrow(sh(PW([2.2, FIG.lratc(2.2)])), sh(PW([3.3, FIG.lratc(3.3)])), { color: K.text, head: 0.22 });
    const up = FIG.arrow([PW([7.6, 0])[0], PW([7.6, FIG.lratc(7.6)])[1] + 0.45], [PW([10.2, 0])[0], PW([10.2, FIG.lratc(10.2)])[1] + 0.45], { color: K.text, head: 0.22 });
    await ctx.play(sp1.show());
    await ctx.play(dn.show(0.6));
    await ctx.play(sp2.show());
    await ctx.play(up.show(0.6));
  });

  // ================================================================== returns to scale: double every input
  const PICKR = [{ id: 'falls', text: 'It falls' }, { id: 'same', text: 'It stays the same' }, { id: 'rises', text: 'It rises' }];
  const RET_SAY = {
    falls: 'Right: twice the cost buys more than twice the salsa, so each case costs less.',
    same: 'It would stay the same if output exactly doubled. It more than doubles, so each case costs less.',
    rises: 'Costs only double, while output more than doubles. So each case gets cheaper, not dearer.',
  };
  beat('returns-guess', {
    learn: 'Suppose she doubles every input: equipment, space and workers. Her output more than doubles. What happens to her cost per case?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If doubling all inputs more than doubles output, what happens to cost per unit?',
    answer: 'It falls: twice the cost spread over more than twice the output.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const R = (S.dbl = FIG.doubling(ctx));
    const w = (S.pickW = options(ctx, PICKR));
    await ctx.play(cam(ctx, [0, 0.5, 10, 4.5], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(R.first());
    await ctx.play(R.second());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'falls' });
    ctx.say(RET_SAY[g] || RET_SAY.falls, 'Cost per case falls.');
    await ctx.play(w.reveal('falls'));
    await ctx.wait(1);
  });

  beat('returns-names', {
    learn: 'Getting more than double the output from double the inputs is increasing returns to scale. Exactly double: constant. Less: decreasing.',
    teach: 'Read the three kinds of returns.',
    ask: 'What are the three kinds of returns to scale?',
    answer: 'Doubling all inputs: more than double the output is increasing returns to scale, exactly double is constant returns, less than double is decreasing returns.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const L = (S.list = CH8.list(ctx.scene, [
      '× 2 inputs → more than × 2 output: increasing returns to scale',
      '× 2 inputs → exactly × 2 output: constant returns to scale',
      '× 2 inputs → less than × 2 output: decreasing returns to scale'], { size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 700, top: 0.2 }));
    await ctx.play(L.show({ lag: 0.5 }));
    await ctx.wait(0.6);
  });

  beat('why-economies', {
    learn: 'Why does cost per unit fall with size? Workers can specialize, and some industries need a costly plant before making anything.',
    teach: 'See why big firms cost less.',
    ask: 'Why might cost per unit fall as a firm grows?',
    answer: 'Big firms let each worker specialize in one task, and some industries, such as car plants, power stations and oil refineries, need a costly setup before they make anything.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const R = (S.eco = FIG.economies(ctx));
    camNow(ctx, [0, 0.4, 10, 5.4], {});
    await ctx.play(R.first());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(R.second());
  });

  beat('why-diseconomies', {
    learn: 'Why does it rise again? In a huge firm, keeping everyone informed and working together gets hard and costly. That limits how big firms grow.',
    teach: 'Watch a growing firm get tangled.',
    ask: 'Why might cost per unit rise when a firm gets very large?',
    answer: 'In a huge firm, keeping everyone informed and working together gets hard and costly. That limits how big firms grow.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const R = (S.off = FIG.office(ctx));
    camNow(ctx, [0, 0.4, 10, 5.6], {});
    await ctx.play(R.first());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(R.grow());
  });

  // ================================================================== sunk costs: the brake story
  const carScene = (ctx) => {
    const fs = sizeOf(ctx, 15, 12);
    S.car = FIG.car(0.5, 0.9, 1.2);
    S.tPads = FIG.words('brake pads: $250, paid', [1.9, 0.5], { size: fs, color: K.gray, width: sizeOf(ctx, 200, 120) });
    S.tSys = FIG.words('whole brake system: $1,500', [ctx.narrow ? 2.3 : 2.6, 3.6], { size: fs, color: K.text, width: sizeOf(ctx, 260, 140) });
  };
  beat('brakes', {
    learn: `One more idea about costs. You just paid ${D(250)} for new brake pads. Then you learn the whole brake system is bad: ${D(1500)} to fix.`,
    teach: 'Meet the car with the bad brakes.',
    ask: 'What is the car\'s problem, and what has already been paid?',
    answer: 'You just paid $250 for new brake pads, then learned the whole brake system is bad and costs $1,500 to fix.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    carScene(ctx);
    camNow(ctx, [0, 0.2, 10, 4.6], {});
    await ctx.play(AnimGroup([LaggedStart(S.car.mobs.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 })]));
    await ctx.play(FadeIn([S.tPads], { runTime: 0.6 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.4);
    await ctx.play(FadeIn([S.tSys], { runTime: 0.6 }));
  });

  const PICKS2 = [{ id: 'fix', text: 'Fix it for $1,500' }, { id: 'replace', text: 'Replace it: fixing totals $1,750' }, { id: 'tie', text: 'It doesn\'t matter' }];
  const SUNK_SAY = {
    fix: `Right: the ${D(250)} is gone either way. From here, fixing costs ${D(1500)} and replacing costs ${D(1600)}.`,
    replace: `The ${D(250)} is spent whatever you choose. Counting from now, fixing costs ${D(1500)}, less than ${D(1600)}.`,
    tie: `They differ by ${D(100)}: from here, fixing costs ${D(1500)} and replacing costs ${D(1600)}.`,
  };
  beat('sunk-guess', {
    learn: `Or you could sell this car and buy a similar one for ${D(1600)} more. Should you fix it or replace it?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'Fix for $1,500 or replace for $1,600, after $250 already spent on pads?',
    answer: 'Fix: the $250 can\'t be recovered, so the real choice is $1,500 against $1,600.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.car2 = FIG.car(5.6, 0.9, 1.0, { stroke: K.gray });
    S.tSim = FIG.words('similar car: $1,600 more', [ctx.narrow ? 7.7 : 7.3, 3.2], { size: sizeOf(ctx, 15, 12), color: K.text, width: sizeOf(ctx, 220, 120) });
    const w = (S.pickW = options(ctx, PICKS2));
    await ctx.play(cam(ctx, [0, 0.2, 10, 4.6], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(AnimGroup([LaggedStart(S.car2.mobs.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), FadeIn([S.tSim], { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'fix' });
    ctx.say(SUNK_SAY[g] || SUNK_SAY.fix, M('The $250 is gone either way.'));
    await ctx.play(w.reveal('fix'));
    await ctx.play(AnimGroup([w.hide(), FadeOut([S.tPads], { runTime: 0.4 })]));
    const q = (S.eqs = eqsOf(ctx, { place: ctx.narrow ? 'top' : 'right' }));
    await ctx.play(cam(ctx, [0, 0.2, 10, 4.6], q.inset(), 0.5));
    await ctx.play(q.add(`\\text{fix: }\\textcolor{${K.gray}}{${dtx(250)}} + ${dtx(1500)}`, { id: 'a' }).anim);
    await ctx.play(q.add(`\\text{replace: }${dtx(1600)}`, { id: 'b' }).anim);
    await ctx.play(q.replace('a', `\\text{fix: }${dtx(1500)}`, { key: [[dtx(250) + ' +', null]], runTime: 1.2 }));
    await ctx.wait(1);
  });

  beat('sunk-name', {
    learn: 'A cost that\'s already paid and can\'t be recovered is a sunk cost. It\'s the same whatever you do next, so leave it out of the choice.',
    teach: 'Read the card about sunk costs.',
    ask: 'What is a sunk cost?',
    answer: 'A cost already paid that can\'t be gotten back. It is the same whatever you do next, so it has no place in the decision.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(FIG.fade([S.eqs.mobs, S.car2.mobs, S.tSim, S.tSys], 0.5));
    S.eqs = null;
    const c = (S.card = CH10.card(ctx.scene, { name: 'sunk cost', text: 'A cost already paid that can\'t be gotten back. It is the same whatever you do next, so it has no place in the decision.' },
      { place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }));
    await ctx.play(cam(ctx, [0, 0.2, 10, 4.6], c.inset(), 0.5));
    await ctx.play(c.show());
    await ctx.wait(0.6);
  });

  // ================================================================== your turn: three ways to set up
  const PICKT = [{ id: 'c2', text: 'Choice 2' }, { id: 'c3', text: 'Choice 3' }, { id: 'c1', text: 'Choice 1' }];
  const TURN_SAY = {
    c2: `Right: ${D(12000)} ÷ 22,000 is about ${D(0.55)}, plus ${D(0.75)} makes ${D(1.3, { kind: 'cents' })} a unit. Choice 1 costs ${D(1.36)}; choice 3, ${D(1.34)}.`,
    c3: 'Close, but not the lowest. Next beat: why choice 3 tempts.',
    c1: `Its fixed cost is lowest, but its AVC of ${D(1, { kind: 'cents' })} is high: ${D(0.36)} + ${D(1, { kind: 'cents' })} = ${D(1.36)}, above choice 2's ${D(1.3, { kind: 'cents' })}.`,
  };
  const turnTable = (ctx) => MI.table(ctx.scene, { id: 'turn', window: 3, place: 'center',
    cols: [{ id: 'ch', head: '\\text{Choice}' }, { id: 'fc', head: '\\mathrm{FC}', color: K.fc }, { id: 'avc', head: '\\mathrm{AVC}', color: K.vc, fmt: 'cents' },
      { id: 'atc', head: '\\mathrm{ATC}', color: K.atc, fmt: 'cents', values: FIG.TURN.map((c) => FIG.turnAtc(c, 22000)) }],
    rows: FIG.TURN.map((c, i) => ({ id: c.id, cells: { ch: String(i + 1), fc: c.fc, avc: c.avc, atc: null } })) });
  beat('your-turn', {
    learn: 'Your turn. A firm can set up in three ways, shown in the table. It plans to make 22,000 units. Which choice gives the lowest ATC?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which setup gives the lowest ATC for 22,000 units?',
    answer: 'Choice 2: $12,000 ÷ 22,000 + $0.75 ≈ $1.30, against $1.36 (choice 1) and $1.34 (choice 3).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tFC('FC', 'tex'), tVC('AVC', 'tex'), tATC('ATC', 'text')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.card = null; S.eqs = null;
    const T = (S.T = turnTable(ctx));
    S.note = hudNote(ctx, T, 'AVC is the same at every output');
    const w = (S.pickW = options(ctx, PICKT, { markWrong: true }));
    await ctx.play(cam(ctx, [0, 0.2, 10, 4.6], ins(T.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(T.show());
    ctx.scene.add(S.note);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c2' });
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say(TURN_SAY[g] || TURN_SAY.c2, M('Choice 2: about $1.30 a unit.'));
    await ctx.play(w.reveal('c2'));
    if (ctx.narrow) T.hideCol('fc');   // a phone shows three columns: the answer column takes the fixed-cost column's place
    await ctx.play(T.fillCol('atc', { lag: 0.3 }));
    T.mark && T.mark('c2', 'atc');
    await ctx.wait(1);
  });

  const TMT3 = `\\mathrm{ATC} = \\dfrac{${dtx(24000)}}{22{,}000} + ${dtx(0.25, { kind: 'cents' })}`;
  const TMT3B = `\\mathrm{ATC} = ${dtx(1.09, { kind: 'cents' })} + ${dtx(0.25, { kind: 'cents' })} = ${dtx(1.34, { kind: 'cents' })}`;
  beat('your-turn-why', {
    learn: `Choice 3 tempts with the lowest AVC, ${D(0.25)}. But its ${D(24000)} spread over 22,000 units adds about ${D(1.09)} to each: ${D(1.34)} in all.`,
    teach: 'Split choice 3\'s ATC in two.',
    ask: 'Why is choice 3 not the lowest ATC despite its low AVC?',
    answer: 'Its $24,000 of fixed cost spread over 22,000 units adds about $1.09 to each unit, on top of $0.25 AVC: $1.34 in all.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tVC('AVC', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.pickW.hide(), FIG.fade([S.note], 0.5)]));
    S.T.highlight('c3');
    const q = (S.eqs = eqsUnder(ctx, S.T, { place: 'top', align: 'center' }));
    await ctx.play(q.add(TMT3, { id: 'a' }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(q.replace('a', TMT3B, { runTime: 1.4 }));
  });

  // ================================================================== the hook, resolved
  const RES_SAY = {
    depends: `Right: it depends on her plans. Up to 4 cases a day keep the ${D(108)} kitchen; for more, rent the extra equipment.`,
    yes: `Only above 4 cases a day: below that the extra rent costs more than it saves. Up to 4 cases, keep the ${D(108)} kitchen.`,
    no: `Only up to 4 cases a day: above that the wage savings beat the extra rent. For more than 4 cases, rent the extra equipment.`,
  };
  beat('resolve', {
    learn: `Back to the salsa maker. It depends on her plans: up to 4 cases a day, keep the ${D(108)} kitchen; for more, rent the extra equipment.`,
    teach: 'Compare with the blue answer.',
    ask: 'Should the salsa maker pay $216 a day for more equipment instead of $108?',
    answer: 'It depends on her planned output: up to 4 cases a day the $108 kitchen has the lower ATC; above 4, the $216 kitchen does.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say(RES_SAY[S.hook] || RES_SAY.depends, 'Compare with the blue answer.');
    await wipe(ctx, 0.6);
    twoCurves(ctx);
    const w = (S.hookW = options(ctx, HOOK));
    if (S.hook !== undefined) w.setDraft(S.hook);
    w.lock();
    camNow(ctx, S.ax.region(0.6), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([S.ax.show({ runTime: 0.8 }), S.c1.show({ runTime: 1 }), S.c2.show({ runTime: 1 })]));
    S.low = S.ax.curve(lowFn(), { from: 1, to: 10, color: K.lr, width: 4, label: false, z: 6 });
    await ctx.play(S.low.show({ runTime: 1 }));
    S.xv = S.ax.vline(FIG.CROSS, ctx.narrow ? { color: K.truth } : { color: K.truth, label: '\\text{about } 4\\tfrac{1}{4}', labelColor: K.truth });
    await ctx.play(S.xv.show());
    await ctx.play(w.show());
    await ctx.play(w.reveal('depends'));
    await ctx.wait(1);
  });

  const KEEP = [
    'In the long run every input can change, so a firm picks its fixed cost to suit the output it expects.',
    'LRATC is the lowest ATC at each output when the firm can choose its fixed cost too. Each short-run ATC touches it once.',
    'Economies of scale: LRATC falls as output grows. Diseconomies of scale: it rises.',
    'A sunk cost is spent and can\'t come back: leave it out of decisions.'];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: KEEP.join(' '),
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const L = (S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 680, top: 0.16 }));
    await ctx.play(L.show({ lag: 0.5 }));
    await ctx.wait(0.8);
  });

  beat('teaser', {
    learn: 'Next: why wheat has thousands of sellers while your town\'s gas comes from one. How economists sort markets.',
    teach: 'Next: Introduction to Market Structure',
    ask: 'What comes next?',
    answer: 'How economists sort markets, from one seller to thousands of sellers.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const cards = [0, 1, 2, 3].map((i) => {
      const x = 1.0 + 2.2 * i;
      return { frame: FIG.line([[x, 1.6], [x + 1.8, 1.6], [x + 1.8, 4.2], [x, 4.2]], { closed: true, stroke: K.gray, width: 2.5 }), q: FIG.words('?', [x + 0.9, 2.9], { size: sizeOf(ctx, 40, 30), color: K.gray }) };
    });
    const tag = FIG.words('one seller … thousands of sellers', [5, 5.1], { size: sizeOf(ctx, 20, 15), color: K.text, width: sizeOf(ctx, 700, 300) });
    camNow(ctx, [0, 0.8, 10, 5.6], {});
    await ctx.play(LaggedStart(cards.map((c) => AnimGroup([FadeIn(c.frame, { runTime: 0.7, shift: [0.6, 0] }), FadeIn(c.q, { runTime: 0.7, shift: [0.6, 0] })])), { lagRatio: 0.3 }));
    await ctx.play(FadeIn([tag], { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Long-Run Costs and Economies of Scale', beats, tint: [] };
})(window);
