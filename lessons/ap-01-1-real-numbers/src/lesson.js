// "Real Numbers": the opening quote, then the beats, written for someone meeting the ideas for the first time: every number
// is a point on the line before it is named, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (highs) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white the first object (Alder's highs, S, the line, its points); lavender the second (Brook's
// highs, T); gold distances along the line and the garden's across side (25, x, 25 + x); pink the garden's up side (12) and
// the −1 hidden in −( … ); gray tick numbers, notes and canceled tails. The learner's guess yellow, the truth blue; green and
// red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit. Boxes
  // that hold only a formula are larger (a formula's exponents and fractions are small at a word's size)
  const optSize = (ctx, items) => (items.every((it) => it.tex) ? sz(ctx, 22, 20) : sz(ctx, 17, 15));
  // A row the kit would set wider than the room between the Back and Continue zones (an upright phone, most of all in teaching
  // mode, where the text is a quarter larger) caps each box at its share of that room, so the words wrap instead of running
  // under a zone; a formula never wraps, so a formula box there takes its two-line form (tex2). As the kit sizes a box: its text
  // plus 12 px a side, at most min(300, the stage minus the zones, 24 and 68); 10 px between boxes; all × uiScale.
  const options = (ctx, items, o = {}) => {
    const opts = Object.assign({ size: optSize(ctx, items), layout: items.length <= 2 ? 'row' : 'auto' }, o);
    if (opts.layout === 'row' && opts.maxBox == null) {
      const ui = ctx.scene.uiScale || 1, b = ctx.scene.baseInsets, between = ctx.size.w - b.left - b.right;
      const kitMax = Math.min(300 * ui, between - 24 - 68 * ui), gaps = 10 * ui * (items.length - 1);
      const rowW = items.reduce((sum, it) => sum + Math.min(W.measure(it.text, { tex: it.tex, size: opts.size * ui }).w + 24 * ui, kitMax), 0) + gaps;
      if (rowW > between + 8) {
        opts.maxBox = Math.floor((between - gaps) / items.length / ui);
        items = items.map((it) => (it.tex2 ? Object.assign({}, it, { text: it.tex2 }) : it));
      }
    }
    return W.options(ctx.scene, items, opts);
  };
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
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s);
  // a px length as world units, at the camera as it is now
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // a lift of n px for an interval above its line, at every zoom: AP.line lifts in world units, adding the lift to the line's
  // y, so an object whose value is read from the camera at each frame keeps the bar n px up
  const pxLift = (ctx, n) => { const sc = ctx.scene; return { valueOf: () => (n * (sc.uiScale || 1)) / sc.cam.s }; };
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted quantities in any caption)
  const PATTERNS = ['Brook', '12', '25 + x', 'x', 'T', '|a|', '9', '1'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p, sc) => [p, K.gold, sc], TP = (p, sc) => [p, K.pink, sc], TL = (p, sc) => [p, K.lav, sc];
  const GARDEN_TINT = () => [TP('12'), TG('25 + x'), TG('x')];
  // the column beside the figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const topEqs = (ctx) => CH10.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, offset: { top: () => 0.22 * ctx.size.h } });
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  // a label turned into another by moving glyphs (from nothing: every glyph flies in from the extra labels or fades in)
  const morph = (ctx, from, to, o = {}) => {
    if (!from) { from = new Label('\\,', { at: to.at, size: to.size }); ctx.scene.add(from); }
    return TransformMatchingTex(from, to, { extra: o.extra || [], key: o.key || [], runTime: o.runTime ?? 1 });
  };
  const anim = (runTime, update) => new E.Anim({ runTime, rateFunc: E.rate.linear }, { update, finish: () => update(1) });
  // The working stays on screen (D2: at most three lines). A chain's line grows step by step, "a" → "a = b" → "a = b = c": each
  // step moves the last part into the new one while a copy of it stays behind, and the start of the line keeps still. With
  // `wrap` (a new line id) the step starts a new line "= c" under the last one, its glyphs flying down from the line above.
  function chainOf(eq, id, ...first) {
    const lines = [{ id, parts: first, cont: false }];
    const texOf = (l) => (l.cont ? '= ' : '') + l.parts.join(' = ');
    return {
      add: (o = {}) => eq.add(texOf(lines[0]), Object.assign({}, o, { id })).anim,
      step(tex, o = {}) {
        const l = lines[lines.length - 1], rt = o.runTime ?? 1.2;
        if (o.wrap) {
          const nl = { id: o.wrap, parts: [tex], cont: true };
          lines.push(nl);
          return Succession([eq.add('\\,', { id: o.wrap, runTime: 0.01 }).anim, eq.replace(o.wrap, texOf(nl), { extra: [l.id, ...(o.extra || [])], key: o.key || [], runTime: rt })]);
        }
        const last = l.parts[l.parts.length - 1];
        const head = ((l.cont ? '= ' : '') + l.parts.slice(0, -1).map((p) => `${p} = `).join('')).trim();
        l.parts = [...l.parts, tex];
        const key = [...(head ? [[head, head]] : []), [null, `${last} =`], ...(o.key || [])];
        return eq.replace(l.id, texOf(l), { key, extra: o.extra || [], runTime: rt });
      },
    };
  }

  const CARD_REAL = { name: 'The real numbers', text: 'The natural numbers 1, 2, 3, … sit inside the integers, which sit inside the rational numbers: ratios $\\tfrac{m}{n}$ of integers, $n \\ne 0$. The irrational numbers fill the rest of the line. All of them together are the real numbers.' };
  const CARD_DIST = { name: 'The Distributive Property', text: 'For all real numbers $a$, $b$, $c$: $a(b + c) = ab + ac$. Multiplying a sum multiplies each of its terms.' };
  const CARD_ABS = { name: 'Absolute value', text: '$\\lvert a \\rvert$ is the distance from $a$ to 0 on the real line: $\\lvert a \\rvert = a$ when $a \\ge 0$, and $\\lvert a \\rvert = -a$ when $a < 0$.' };
  const CARD_GAP = { name: 'Distance on the real line', text: 'The distance between the numbers $a$ and $b$ is $\\lvert b - a \\rvert$, which is the same as $\\lvert a - b \\rvert$.' };

  // ================================================================== the hook: two towns' highs
  // the table: days across on a laptop or a sideways phone; on an upright phone days down and the towns across. kind is one
  // of day, alder, brook, diff; k the day (−1: the row's or column's name)
  const cellSize = (ctx) => sz(ctx, 20, 15);
  const nameX = -0.7;
  // (on an upright phone: the columns a little further apart, so their names keep apart in teaching mode's larger type)
  const COLX = { day: 0, alder: 1.6, brook: 3.2, diff: 4.9 };
  const cellAt = (ctx, kind, k) => {
    if (!ctx.narrow) return [k < 0 ? nameX : k, WD.rowY[kind]];
    return [COLX[kind], k < 0 ? 8.1 : 7 - k];
  };
  const tableBox = (ctx) => (ctx.narrow ? WD.tableN : WD.table);
  const tableName = (ctx, t, kind, color, tex = false) => {
    const o = { at: cellAt(ctx, kind, -1), size: cellSize(ctx), color, align: ctx.narrow ? 'center' : 'right', z: 20 };
    return tex ? new Label(t, o) : Text(t, o);
  };
  beat('highs', {
    learn: 'Two towns a few miles apart, Alder and Brook, wrote down their high temperature every day for a week.',
    teach: 'Watch the week\'s highs fill the table.',
    ask: 'What does this table show?',
    answer: 'The daily high temperature, in °F, in two nearby towns, Alder and Brook, for each day of one week.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, [TL('Brook')]);
    ctx.say();
    camNow(ctx, tableBox(ctx));
    const s = cellSize(ctx);
    S.names = [tableName(ctx, '°F', 'day', K.muted), tableName(ctx, 'Alder', 'alder', K.text), tableName(ctx, 'Brook', 'brook', K.lav)];
    S.dayL = FIG.days.map((d, i) => Text(d, { at: cellAt(ctx, 'day', i), size: s, color: K.muted, z: 20 }));
    S.alL = FIG.alder.map((v, i) => wl(String(v), cellAt(ctx, 'alder', i), s));
    S.brL = FIG.brook.map((v, i) => wl(String(v), cellAt(ctx, 'brook', i), s, K.lav));
    await ctx.play(LaggedStart(S.names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(FIG.days.map((_, i) => AnimGroup([Write(S.dayL[i], { runTime: 0.4 }), Write(S.alL[i], { runTime: 0.5 }), Write(S.brL[i], { runTime: 0.5 })])), { lagRatio: 0.25 }));
  });

  beat('diffs', {
    learn: 'Subtract each day: Alder\'s high minus Brook\'s. A negative result means Brook was the warmer town that day.',
    teach: 'Watch each day\'s difference appear.',
    ask: 'What does a negative number in the A − B row mean?',
    answer: 'Brook was warmer that day: Alder\'s high minus Brook\'s is below 0, as on Wednesday (−8) and Thursday (−1).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('Brook')]);
    ctx.say();
    const s = cellSize(ctx);
    S.dh = tableName(ctx, 'A - B', 'diff', K.muted, true);
    await ctx.play(Write(S.dh, { runTime: 0.5 }));
    // Monday: 78 flies from Alder's cell and 74 from Brook's into Monday's A − B cell, then the two become +4
    const d = FIG.diffs(), m = cellAt(ctx, 'diff', 0);
    const expr = wl(`78 - ${lav('74')}`, [m[0] + (ctx.narrow ? 0 : 0.35), m[1]], s);
    await ctx.play(morph(ctx, null, expr, { extra: [S.alL[0], S.brL[0]], runTime: 1 }));
    S.dfL = d.map((v, i) => wl(FIG.diffTex(v), cellAt(ctx, 'diff', i), s));
    await ctx.play(morph(ctx, expr, S.dfL[0], { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.dfL.slice(1).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.35 }));
  });

  const CLOSE = [{ id: 'thu', text: 'Thursday (−1)' }, { id: 'wed', text: 'Wednesday (−8)' }, { id: 'mon', text: 'Monday (+4)' }];
  beat('close-guess', {
    learn: 'On which day were the two towns\' highs closest to each other?',
    teach: 'Tap one of the three boxes below.',
    ask: 'On which day were the two highs closest?',
    answer: 'Held until the end of the lesson: Thursday, when the highs were 1 °F apart. Closeness is the size of the difference, its absolute value, not the difference itself.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.cW = options(ctx, CLOSE));
    await ctx.play(cam(ctx, tableBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.cGuess = await ctx.ask(w, { default: 'thu' });
    ctx.say('Saved. We\'ll come back to the towns at the end, with a better tool for "how close".', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== kinds of numbers on the line
  const kindsLine = (ctx) => AP.line(ctx.scene, { span: [-6, 6], ticks: { every: 1, label: ctx.narrow ? 2 : 1 } });
  beat('counting', {
    learn: 'Counting gives the natural numbers 1, 2, 3, … . Add 0 and the negatives, for debts and cold days, and you have the integers.',
    teach: 'Watch 1, 2, 3, … and their mirrors.',
    ask: 'What are the natural numbers and the integers?',
    answer: 'The natural numbers are 1, 2, 3, …; the integers add 0 and the negatives …, −2, −1.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx);
    ctx.say();
    camNow(ctx, WD.kinds);
    S.L = kindsLine(ctx);
    await ctx.play(S.L.show({ runTime: 1 }));
    S.nat = [1, 2, 3, 4, 5].map((k) => S.L.point(`n${k}`, k));
    // (the dots sit a fixed px above the line: on a phone 0.45 world units would put them on the ticks)
    const dots = (x) => (ctx.narrow ? wl('\\cdots', [x, 0], 16, K.muted, { valign: 'bottom', dy: -8 * ctx.uiScale }) : wl('\\cdots', [x, 0.45], 20, K.muted));
    S.more = dots(5.75);
    await ctx.play(LaggedStart([...S.nat.map((p) => p.show()), Write(S.more, { runTime: 0.4 })], { lagRatio: 0.3 }));
    // their mirror images: copies swing from k to −k, and 0 pops
    S.neg = [1, 2, 3, 4, 5].map((k) => S.L.point(`m${k}`, k));
    S.zero = S.L.point('z0', 0);
    S.less = dots(-5.75);
    await ctx.play(AnimGroup([S.zero.show(), ...S.neg.map((p, i) => p.moveTo(-(i + 1), { runTime: 1.2 })), Write(S.less, { runTime: 0.5 })]));
  });

  beat('rationals', {
    learn: 'Ratios of integers m/n, with n not 0, are the rational numbers: half a gallon is 1/2, and 0.17 is 17/100.',
    teach: 'Find the three new points on the line.',
    ask: 'What makes a number rational?',
    answer: 'It can be written as m/n with m and n integers and n ≠ 0, like 1/2, −3/7 or 0.17 = 17/100.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([cam(ctx, WD.near0, {}, 1), fadeOf([S.more, S.less], 0.4)]));
    // each label sits up a short gray stem from its point, at its own height, so close points keep apart
    const s = sz(ctx, 21, 18);
    const stem = (c, h) => E.Line([c, 0.12], [c, h - 0.12], { stroke: K.muted, width: 1.5, z: 6 });
    const R = [
      { c: -3 / 7, h: 0.7, tex: '-\\dfrac{3}{7}' },
      { c: 0.5, h: 0.7, tex: '\\dfrac{1}{2}' },
      // (on a phone the world is small: 0.17's label goes a fixed px above the others' height, so it keeps clear of 1/2)
      { c: 0.17, h: ctx.narrow ? 0.7 + px(ctx, 52) : 1.45, tex: `0.17 = ${col(K.muted, '\\dfrac{17}{100}')}` },
    ];
    S.rat = R.map((r, i) => {
      const p = S.L.point(`r${i}`, r.c);
      return { p, stem: stem(r.c, r.h), lab: wl(r.tex, [r.c, r.h], s, K.text, { dy: -24 * ctx.uiScale }) };
    });
    await ctx.play(LaggedStart(S.rat.map((r) => AnimGroup([r.p.show(), Create(r.stem, { runTime: 0.5 }), Write(r.lab, { runTime: 0.7 })])), { lagRatio: 0.6 }));
  });

  beat('decimals', {
    learn: 'Divide out a ratio and the decimal either stops or settles into a block of digits that repeats forever. A bar marks the block.',
    teach: 'Watch each decimal get its bar.',
    ask: 'What do the decimals of rational numbers look like?',
    answer: 'They stop (1/2 = 0.5) or repeat a block forever (2/3 = 0.6̄, 9/7 = 1.285714 repeating).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, WD.near0, S.eq.inset(), 0.8));
    await ctx.play(S.eq.add('\\tfrac{1}{2} = 0.5', { id: 'd1' }).anim);
    // each decimal keeps its long form beside the barred one
    const d2 = chainOf(S.eq, 'd2', '\\tfrac{2}{3}', `0.${FIG.repeating(2, 3, 6).slice(2)}\\ldots`);
    await ctx.play(d2.add({ runTime: 1 }));
    await ctx.play(d2.step('0.\\overline{6}', { key: [['0.', '0.'], ['6', '6']], runTime: 1 }));
    const d3 = chainOf(S.eq, 'd3', '\\tfrac{9}{7}', `${FIG.repeating(9, 7, 12)}\\ldots`);
    await ctx.play(d3.add({ runTime: 1.2 }));
    await ctx.play(d3.step('1.\\overline{285714}', { key: [['1.285714', '1.285714']], runTime: 1 }));
  });

  const X_TEX = 'x = 2.1\\overline{36}';
  const REPEAT = [{ id: 'yes', text: 'Yes, it\'s a ratio of integers' }, { id: 'no', text: 'No, it goes on forever' }, { id: 'unk', text: 'Can\'t tell without a calculator' }];
  const REPEAT_SAY = {
    yes: 'Right: every repeating decimal is a ratio of integers. Here\'s a way to find this one.',
    no: 'Going on forever isn\'t the test; repeating is. Every repeating decimal is a ratio of integers. Watch.',
    unk: 'No calculator needed: every repeating decimal is a ratio of integers, and we can find this one exactly.',
  };
  beat('repeat-guess', {
    learn: 'Turn it around: is 2.1363636…, with 36 repeating forever, a rational number?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Is 2.1363636… (36 repeating) rational?',
    answer: 'Yes. Every repeating decimal is a ratio of integers; this one is 47/22.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.eq.clear());
    const w = (S.rW = options(ctx, REPEAT));
    await ctx.play(cam(ctx, WD.near0, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    const xc = chainOf(S.eq, 'x', 'x', `${FIG.repeating(47, 22, 7)}\\ldots`);
    await ctx.play(xc.add({ runTime: 1 }));
    await ctx.play(xc.step('2.1\\overline{36}', { key: [['2.136', '2.136']], runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(REPEAT_SAY[g] || REPEAT_SAY.yes, 'It is rational. Watch why.');
    await ctx.play(w.reveal('yes'));
  });

  // the two copies, decimal points aligned (a digit is half an em wide in KaTeX, so 1em stands in for two digits)
  const K_TEX = '1000x = 2136.\\overline{36}';
  const T_TEX = '\\hspace{1em}10x = \\hspace{1em}21.\\overline{36}';
  beat('line-up', {
    learn: 'Multiply by 1000 and by 10. Both results end in the same endless tail .363636…, lined up under each other.',
    teach: 'Watch the decimal point move right.',
    ask: 'Why multiply x by 1000 and by 10?',
    answer: 'Moving the point 3 places and 1 place leaves both numbers with the same repeating tail .3636…, lined up, so the tails can be subtracted away.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.rW.hide(), cam(ctx, WD.near0, S.eq.inset(), 0.6)]));
    const digits = [['2', '2'], ['.', '.'], ['1', '1'], ['3', '3'], ['6', '6']];
    await ctx.play(S.eq.add(X_TEX, { id: 'k', runTime: 0.5 }).anim);
    await ctx.play(S.eq.replace('k', K_TEX, { key: [[null, '1000'], ...digits], runTime: 1.2 }));
    await ctx.play(S.eq.add(X_TEX, { id: 't', runTime: 0.5 }).anim);
    await ctx.play(S.eq.replace('t', T_TEX, { key: [[null, '10'], ...digits], runTime: 1.2 }));
  });

  beat('subtract', {
    learn: 'Subtract: the endless tails cancel, leaving 990x = 2115. So x = 2115/990 = 47/22, a ratio of integers.',
    teach: 'Watch the tails cancel.',
    ask: 'What happens when you subtract 10x from 1000x?',
    answer: 'The identical tails cancel: 990x = 2136 − 21 = 2115, so x = 2115/990 = 47/22.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([AP.sym.cancel(S.eq, 'k', [['.36', 0]]), AP.sym.cancel(S.eq, 't', [['.36', 0]])]));
    // the definition makes room (D2: three lines); the two lines stay crossed out, and their difference is written under them
    await ctx.play(AnimGroup([S.eq.remove('x'), Succession([S.eq.add('\\,', { id: 'm', runTime: 0.01 }).anim, S.eq.replace('m', '990x = 2115', { extra: ['k', 't'], runTime: 1.2 })])]));
    const M1 = '990x = 2115,\\quad x = \\dfrac{2115}{990}';
    await ctx.play(S.eq.replace('m', M1, { key: [[null, '990x = 2115,']], runTime: 1.2 }));
    await ctx.play(AnimGroup([S.eq.replace('m', `${M1} = ${blue('\\dfrac{47}{22}')}`, { key: [[M1, M1]], runTime: 1 }), S.eq.note('\\div 45 \\text{ top and bottom}', { near: 'm' }).anim]));
    // 47/22 lands on the line, a little right of 2
    S.q = S.L.point('q', 47 / 22, { color: K.truth, name: '47/22' });
    await ctx.play(S.q.show());
  });

  beat('diagonal', {
    learn: 'Not every point is a ratio. The diagonal of a square with side 1 has length √2, and √2 is no ratio of integers: it\'s irrational.',
    teach: 'Watch the diagonal swing down.',
    ask: 'Where is √2 on the real line, and what kind of number is it?',
    answer: 'At the end of a unit square\'s diagonal swung down from 0, about 1.414. It is irrational: no ratio of integers equals it, and its decimal never repeats.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const old = [S.q.mobs, S.rat.map((r) => [r.p.mobs, r.stem, r.lab]), S.nat.map((p) => p.mobs), S.neg.map((p) => p.mobs), S.zero.mobs];
    await ctx.play(AnimGroup([S.eq.clear(), fadeOf(old, 0.5), cam(ctx, WD.diag, {}, 1)]));
    S.sq = E.Poly([[0, 0], [1, 0], [1, 1], [0, 1]], { closed: true, stroke: K.text, width: 2, z: 6 });
    S.side1 = wl('1', [1, 0.5], sz(ctx, 18, 16), K.text, { dx: 12 });
    await ctx.play(AnimGroup([Create(S.sq, { runTime: 0.8 }), Write(S.side1, { runTime: 0.5 })]));
    // the diagonal draws, then swings down along the gray arc onto the line
    S.ang = 45;
    S.diag = E.Line([0, 0], [1, 1], { stroke: K.text, width: 3, z: 8 });
    S.diag.addUpdater((m) => { const a = (S.ang * Math.PI) / 180; m.pts = [[0, 0], [Math.SQRT2 * Math.cos(a), Math.SQRT2 * Math.sin(a)]]; });
    S.dLab = wl('\\sqrt{2}', [0.35, 0.62], sz(ctx, 20, 17), K.text);
    await ctx.play(AnimGroup([Create(S.diag, { runTime: 0.8 }), Write(S.dLab, { runTime: 0.6 })]));
    S.arc = new E.Arc([0, 0], Math.SQRT2, 45, 0, { stroke: K.muted, width: 2, z: 5, dash: '5 5' });
    await ctx.play(AnimGroup([FadeOut(S.dLab, { runTime: 0.3 }), Create(S.arc, { runTime: 1.4 }), anim(1.4, (t) => { S.ang = 45 * (1 - E.rate.smooth(t)); })]));
    S.s2 = S.L.point('s2', Math.SQRT2, { color: K.truth, name: '\\sqrt{2} \\approx 1.414', side: 'below' });
    await ctx.play(S.s2.show());
  });

  const IRR = [
    { id: 's7', text: '\\sqrt{7}', tex: true }, { id: 's9', text: '\\sqrt{9}', tex: true },
    { id: 'rep', text: '0.\\overline{45}', tex: true }, { id: 'pi7', text: '-\\tfrac{22}{7}', tex: true },
  ];
  const IRR_SAY = {
    s7: 'Right: 7 isn\'t a perfect square, so √7 is irrational. √9 = 3, 0.454545… repeats, and −22/7 is a ratio.',
    s9: '√9 looks irrational, but it is exactly 3, an integer. √7 is the irrational one.',
    rep: '0.454545… repeats, so it\'s a ratio (it\'s 5/11). √7 is the irrational one.',
    pi7: '−22/7 is close to −π, but it is a ratio of integers. √7 is the irrational one.',
  };
  beat('which-irr', {
    learn: 'Which one of these is irrational?',
    teach: 'Tap one of the four boxes below.',
    ask: 'Which of √7, √9, 0.4̄5̄ and −22/7 is irrational?',
    answer: '√7. √9 = 3, 0.454545… = 5/11 and −22/7 are all ratios of integers.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([S.sq, S.side1, S.diag, S.arc, S.s2.mobs], 0.5));
    const w = (S.iW = options(ctx, IRR));
    await ctx.play(cam(ctx, WD.kinds, { bottom: w.inset().bottom }, 1));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's7' });
    ctx.say(IRR_SAY[g] || IRR_SAY.s7, '√7 is the irrational one.');
    S.s7 = S.L.point('s7', Math.sqrt(7), { color: K.truth, name: '\\sqrt{7}' });
    await ctx.play(AnimGroup([w.reveal('s7'), S.s7.show()]));
  });

  beat('real-numbers', {
    learn: 'Every point of the line is a real number. Natural numbers sit inside the integers, inside the rationals; the irrationals fill the rest.',
    teach: 'Read the card.',
    ask: 'How do the kinds of real numbers fit together?',
    answer: 'Natural numbers ⊂ integers ⊂ rational numbers; the irrational numbers are the reals that aren\'t rational. Together they are the real numbers, every point of the line.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.6);
    paint(ctx);
    ctx.say();
    const card = (S.card = cardOf(ctx, CARD_REAL));
    camNow(ctx, ctx.narrow ? WD.nestN : WD.nest, card.inset());
    const ns = sz(ctx, 17, 13), ms = sz(ctx, 19, 15);
    S.nest = (ctx.narrow ? FIG.nestN : FIG.nest).map((r) => ({
      box: E.Poly(FIG.rounded(r.box), { closed: true, stroke: K.text, width: 2, z: 5 }),
      name: Text(r.name, { at: [r.box[0] + 0.25, r.row ?? r.box[3] - 0.2], align: 'left', valign: r.row ? 'middle' : 'top', size: ns, color: K.muted, z: 20 }),
      mem: r.members.map(([t, p]) => wl(t, p, ms)),
    }));
    await ctx.play(LaggedStart(S.nest.map((n) => AnimGroup([Create(n.box, { runTime: 0.8 }), Write(n.name, { runTime: 0.6 }), ...n.mem.map((m) => FadeIn(m, { runTime: 0.5 }))])), { lagRatio: 0.55 }));
    await ctx.play(card.show());
  });

  // ================================================================== the Distributive Property: a garden made longer
  // (the garden's box keeps room below it for the width 25 + x, which sits a fixed number of px under the side labels)
  const gardenBox = (ctx, wide) => [-4, ctx.narrow ? -9 : -5.5, wide ? 48 : 36, 15];
  // the new strip's tile has no label until the guess is in: "12x" would give away 300 + 12x
  const AREA_TEX = (i) => (i ? '' : '300\\text{ ft}^2');
  beat('garden', {
    learn: 'A garden is 12 feet by 25 feet: 300 square feet. Its owner makes it x feet longer. Its area is now 12(25 + x).',
    teach: 'Watch the garden grow longer.',
    ask: 'What is the area of the longer garden?',
    answer: 'Its width times its length: 12(25 + x) square feet.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.6);
    paint(ctx, GARDEN_TINT());
    ctx.say();
    camNow(ctx, gardenBox(ctx, false));
    S.gx = 0;
    S.A = AP.area(ctx.scene, { at: [0, 0], across: [{ tex: '25', len: 25 }, { tex: 'x', len: () => S.gx }], up: [{ tex: '12', len: 12 }], tile: AREA_TEX });
    await ctx.play(S.A.show({ runTime: 1.4 }));
    // the whole width: a gold bracket under the side labels, and 25 + x under it
    const u = ctx.uiScale;
    S.dim = new E.PathMob([[0, 0], [1, 0]], { stroke: K.gold, width: 2, z: 6 });
    S.dim.addUpdater((m, sc) => { const k = (sc.uiScale || u) / sc.cam.s, y = -34 * k, t = 7 * k, w = 25 + S.gx; m.pts = [[0, y + t], [0, y], [w, y], [w, y + t]]; });
    S.dimL = wl('25 + x', [12.5, 0], sz(ctx, 20, 16), K.gold, { dy: 50 * u });
    S.dimL.addUpdater((m) => { m.at = [(25 + S.gx) / 2, 0]; });
    await ctx.play(anim(1.2, (t) => { S.gx = WD.strip * E.rate.smooth(t); }));
    await ctx.play(AnimGroup([Create(S.dim, { runTime: 0.7 }), Write(S.dimL, { runTime: 0.6 })]));
  });

  const GARDEN = [{ id: 'r', text: '300 + 12x', tex: true }, { id: 'w1', text: '300 + x', tex: true }, { id: 'w2', text: '300x', tex: true }];
  const GARDEN_SAY = {
    r: 'Right: the old part is 12 · 25 = 300, and the new strip is 12 by x, so 12x.',
    w1: 'The new strip isn\'t 1 foot wide; it\'s 12 feet by x feet, so its area is 12x. Total: 300 + 12x.',
    w2: '300x would multiply the whole old garden by x. The new strip only adds 12 by x: total 300 + 12x.',
  };
  beat('garden-guess', {
    learn: 'Which of these is also the new area, written without parentheses?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Write 12(25 + x) without parentheses.',
    answer: '300 + 12x: the old 12-by-25 part plus the new 12-by-x strip.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, GARDEN_TINT());
    ctx.say();
    const w = (S.gW = options(ctx, GARDEN));
    await ctx.play(cam(ctx, gardenBox(ctx, false), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(GARDEN_SAY[g] || GARDEN_SAY.r, 'The area is 300 + 12x.');
    const strip = S.A.tile(1, 0).label;
    strip.setContent('12x');
    await ctx.play(AnimGroup([w.reveal('r'), Write(strip, { runTime: 0.6 })]));
  });

  beat('distribute', {
    learn: 'The 12 multiplies each part of the sum: 12(25 + x) = 12 · 25 + 12x = 300 + 12x. That\'s the Distributive Property.',
    teach: 'Watch the 12 go to each term.',
    ask: 'What does the Distributive Property say?',
    answer: 'a(b + c) = ab + ac: a number times a sum is the sum of the number times each term, as the garden\'s two tiles show.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, GARDEN_TINT());
    ctx.say();
    // (on a phone the lines start a little lower: the pink arcs above the first one keep clear of the summary button)
    S.eq = eqsOf(ctx, ctx.narrow ? { offset: { top: () => 18 * ctx.uiScale } } : {});
    const card = (S.card = cardOf(ctx, CARD_DIST, true));
    await ctx.play(AnimGroup([S.gW.hide(), cam(ctx, gardenBox(ctx, false), ins(S.eq.inset(), card.inset()), 0.6)]));
    // three lines, each step under the last; the pink arcs stay on the first
    const dc = chainOf(S.eq, 'a', `${pink('12')}(${gold('25 + x')})`);
    await ctx.play(dc.add());
    const arcs = ['25', 'x'].map((t) => AP.sym.arrow(S.eq, { id: 'a', frag: '12' }, { id: 'a', frag: t }, { color: K.pink }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(dc.step(`${pink('12')} \\cdot ${gold('25')} + ${pink('12')}${gold('x')}`, { wrap: 'a2', extra: [S.A.side('up', 0)], runTime: 1.2 }));
    await ctx.play(LaggedStart([E.Indicate(S.A.tile(0, 0).label, { scale: 1.2, runTime: 0.7 }), E.Indicate(S.A.tile(1, 0).label, { scale: 1.3, runTime: 0.7 })], { lagRatio: 0.7 }));
    await ctx.play(dc.step(`300 + ${pink('12')}${gold('x')}`, { wrap: 'a3', extra: [S.A.tile(0, 0).label], runTime: 1.2 }));
    await ctx.play(card.show());
  });

  const lengthsText = () => `lengths: ${Math.min(3, S.lens.size)} of 3`;
  const STRETCH_DONE = 'Whatever x is, the two numbers match: the Distributive Property holds for every number, not just one.';
  beat('stretch', {
    learn: 'Drag the garden\'s end to make it longer or shorter. Watch both ways of writing the area.',
    teach: 'Drag the white dot at the garden\'s end.',
    ask: 'Does 12(25 + x) = 300 + 12x hold for every x?',
    answer: 'Yes. Every length gives the same area both ways, because the rule holds for all real numbers.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, GARDEN_TINT());
    ctx.say();
    await ctx.play(AnimGroup([S.eq.clear(), S.card.hide()]));
    S.lens = new Set();
    S.ro = readoutOf(ctx, [
      { id: 'x', tex: gold('x'), value: () => S.gx, dp: 1, unit: 'ft' },
      { id: 'fact', tex: `${pink('12')}(25 + ${gold('x')})`, value: () => FIG.area(S.gx), dp: 1 },
      { id: 'exp', tex: `300 + ${pink('12')}${gold('x')}`, value: () => 300 + 12 * S.gx, dp: 1 },
    ]);
    S.count = counter(ctx, lengthsText());
    const extra = ins(S.ro.inset(), counterIns(ctx));
    await ctx.play(cam(ctx, gardenBox(ctx, true), extra, 0.8));
    const [x0, x1] = [25 + WD.xMin, 25 + WD.xMax];
    S.hw = CH10.handle(ctx.scene, [25 + S.gx, 6], { id: 'w', project: CH10.onSegment([x0, 6], [x1, 6], { snapT: 0.5 / (x1 - x0) }), valueText: (p) => `x is ${CH10.num(p[0] - 25)} feet` });
    S.hw.on('change', (ev) => { S.gx = ev.p[0] - 25; });
    S.hw.on('release', () => {
      S.gx = S.hw.p()[0] - 25;
      S.lens.add(S.gx);
      S.count.setContent(lengthsText());
      Object.assign(ctx.store, { gx: S.gx, lens: [...S.lens] });
      if (S.lens.size >= 3) { try { ctx.say(STRETCH_DONE, 'Both ways give the same area.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.hw.show()]));
    const done = () => S.lens.size >= 3;
    if (ctx.rebuilding) {
      if (ctx.store.lens) for (const v of ctx.store.lens) S.lens.add(v);
      if (ctx.store.gx !== undefined) { S.gx = ctx.store.gx; S.hw.setDraft([25 + S.gx, 6]); }
      S.count.setContent(lengthsText());
      if (done()) ctx.say(STRETCH_DONE, 'Both ways give the same area.');
      S.hw.lock();
      return;
    }
    await ctx.explore({ done, progress: () => Math.min(3, S.lens.size) });
    S.hw.lock();
    await moveOn(ctx);
  });

  beat('negatives', {
    learn: 'A minus sign before parentheses is −1 times them, so it flips every sign inside: −(x − y + 4) = −x + y − 4.',
    teach: 'Watch each sign flip.',
    ask: 'What is −(x − y + 4)?',
    answer: '−x + y − 4. The minus is −1 times the sum, so by the Distributive Property every term changes sign. In the same way −(a − b) = b − a.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = topEqs(ctx);
    // each line keeps its start and every step; the pink arcs come back on the finished line
    const nc = chainOf(S.eq, 'n', `${pink('-')}(x - y + 4)`);
    await ctx.play(nc.add());
    const arcsOn = () => ['x', 'y', '4'].map((t) => AP.sym.arrow(S.eq, { id: 'n', frag: '-' }, { id: 'n', frag: t }, { color: K.pink, bend: 0.3 }));
    await ctx.play(LaggedStart(arcsOn().map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(nc.step('-x + y - 4', { key: [['-', '-'], ['x', 'x'], ['y', 'y'], ['4', '4'], ['-', null], ['+', null], [null, '+'], [null, '-']], runTime: 1.2 }));
    await ctx.play(LaggedStart(arcsOn().map((a) => a.show()), { lagRatio: 0.2 }));
    await ctx.wait(0.4);
    const ab = chainOf(S.eq, 'ab', `${pink('-')}(a - b)`);
    await ctx.play(ab.add());
    await ctx.play(ab.step('-a + b', { key: [['-', '-'], ['a', 'a'], ['b', 'b'], ['-', null], [null, '+']], runTime: 1.2 }));
    await ctx.play(ab.step('b - a', { key: [['a', 'a'], ['b', 'b']], runTime: 1.2 }));
  });

  // ================================================================== order on the line
  const ORDER = [{ id: 'rs5', text: '-\\sqrt{5}\\text{ is larger}', tex: true, tex2: '\\begin{matrix}-\\sqrt{5}\\\\ \\text{is larger}\\end{matrix}' },
    { id: 'r25', text: '-2.5\\text{ is larger}', tex: true, tex2: '\\begin{matrix}-2.5\\\\ \\text{is larger}\\end{matrix}' }];
  const ORDER_SAY = {
    rs5: 'Right: √5 is about 2.24, so −√5 ≈ −2.24 sits to the right of −2.5. Further right is larger.',
    r25: '2.5 is larger than √5 ≈ 2.24, but their negatives switch: −2.5 is further left, so −√5 is larger.',
  };
  beat('order-guess', {
    learn: 'On the real line, a < b means a is to the left of b. Which is larger, −2.5 or −√5?',
    teach: 'Tap one of the two boxes below.',
    ask: 'Which is larger, −2.5 or −√5?',
    answer: '−√5 ≈ −2.24, because it is to the right of −2.5 on the real line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const w = (S.oW = options(ctx, ORDER));
    camNow(ctx, WD.orderBox, { bottom: w.inset().bottom });
    S.L = AP.line(ctx.scene, { span: [-4.5, 0] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    S.p25 = S.L.point('p25', -2.5, { name: '-2.5' });
    S.ps5 = S.L.point('ps5', -Math.sqrt(5), { name: '-\\sqrt{5}' });
    // (on an upright phone the two names nearly touch over dots 0.26 apart: each leans a few px away from the other)
    if (ctx.narrow) { S.p25.mobs[1].dx = -4 * ctx.uiScale; S.ps5.mobs[1].dx = 4 * ctx.uiScale; }
    await ctx.play(AnimGroup([S.p25.show(), S.ps5.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'rs5' });
    ctx.say(ORDER_SAY[g] || ORDER_SAY.rs5, '−√5 is further right, so it is larger.');
    S.dec = wl('\\approx -2.24', [-Math.sqrt(5), 0], sz(ctx, 17, 15), K.muted, { dy: -46 * ctx.uiScale });
    await ctx.play(AnimGroup([w.reveal('rs5'), Write(S.dec, { runTime: 0.6 })]));
  });

  // ================================================================== intervals
  // (on an upright phone the bars are lifted a fixed number of px, so their names fit between them at any scale)
  const liftS = (ctx) => (ctx.narrow ? pxLift(ctx, 44) : 1.2), liftT = (ctx) => (ctx.narrow ? pxLift(ctx, 92) : 2.2);
  const above = (x, lift) => () => [x, +lift];
  const ivBox = (ctx) => (ctx.narrow ? WD.ivBoxN : WD.ivBox);
  // S and T above the line [−3, 8], each with its name and notation just above its bar
  const twoBars = (ctx) => {
    S.L = AP.line(ctx.scene, { span: [-3, 8] });
    S.iS = S.L.interval('S', [FIG.S.a, FIG.S.b], { open: FIG.S.open, lift: liftS(ctx) });
    S.iT = S.L.interval('T', [FIG.T.a, FIG.T.b], { open: FIG.T.open, color: K.lav, lift: liftT(ctx) });
    const s = sz(ctx, 20, 16), up = 22 * ctx.uiScale;
    S.lS = wl(`S = ${FIG.ivTex(FIG.S)}`, above((FIG.S.a + FIG.S.b) / 2, liftS(ctx)), s, K.text, { dy: -up });
    S.lT = wl(`T = ${FIG.ivTex(FIG.T)}`, above((FIG.T.a + FIG.T.b) / 2, liftT(ctx)), s, K.lav, { dy: -up });
  };
  beat('intervals', {
    learn: 'All the numbers between two ends form an interval. A parenthesis and a hollow dot leave an end out; a bracket and a solid dot put it in.',
    teach: 'Compare the hollow and solid ends.',
    ask: 'What do (−1, 4) and [2, 6] mean?',
    answer: '(−1, 4) is every number strictly between −1 and 4; [2, 6] is every number from 2 to 6, both ends included. ∞ marks an interval with no right end.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('T')]);
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, ivBox(ctx));
    twoBars(ctx);
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.iS.show({ runTime: 1 }), Write(S.lS, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([S.iT.show({ runTime: 1 }), Write(S.lT, { runTime: 0.7 })]));
    // briefly, an interval with no right end
    S.iR = S.L.interval('R', [6, Infinity], { color: K.muted, lift: 0.35 });
    S.lR = wl('[6,\\ \\infty)', [7.2, 0.35], sz(ctx, 18, 15), K.muted, { dy: -20 * ctx.uiScale });
    await ctx.play(AnimGroup([S.iR.show({ runTime: 0.9 }), Write(S.lR, { runTime: 0.6 })]));
    await ctx.wait(1.2);
    await ctx.play(AnimGroup([S.iR.hide(), FadeOut(S.lR, { runTime: 0.5 })]));
  });

  const SMALL = [{ id: 'none', text: 'There isn\'t one' }, { id: 'zero', text: '0' }, { id: 'tiny', text: '0.000001' }];
  const SMALL_SAY = {
    none: 'Right: whatever small number you name, half of it is smaller and still above 0. Let\'s zoom in.',
    zero: 'The parenthesis leaves 0 out: the hollow dot. And any number above 0 has a smaller one. Let\'s zoom in.',
    tiny: '0.0000005 is smaller and still in (0, 1). No number is the smallest. Let\'s zoom in.',
  };
  beat('smallest-guess', {
    learn: 'What is the smallest number in the interval (0, 1)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the smallest number in (0, 1)?',
    answer: 'There is none. 0 is not in the interval, and every number in it has a smaller one still in it, such as its half.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const w = (S.sW = options(ctx, SMALL));
    camNow(ctx, WD.unit, { bottom: w.inset().bottom });
    S.L = AP.line(ctx.scene, { span: [-0.5, 1.5] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    S.u = S.L.interval('u', [0, 1], { open: [true, true], lift: pxLift(ctx, 40) });
    // its name rides over the middle of the part of the bar on screen, so it stays in view through the zoom
    const sc = ctx.scene;
    const seen = () => { const c = sc.cam, a = Math.max(0, c.cx - c.ox / c.s), b = Math.min(1, c.cx + (sc.size.w - c.ox) / c.s); return (a + b) / 2; };
    S.uL = wl('(0,\\ 1)', () => [seen(), +pxLift(ctx, 40)], sz(ctx, 20, 17), K.text, { dy: -24 * ctx.uiScale });
    await ctx.play(AnimGroup([S.u.show({ runTime: 1 }), Write(S.uL, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    ctx.say(SMALL_SAY[g] || SMALL_SAY.none, 'There is no smallest number in (0, 1).');
    await ctx.play(w.reveal('none'));
  });

  // Zoom k shows 0 and 10^−(k+1) with the line's numbers well apart and none cut by the stage's edges. The line numbers itself
  // (AP.line 'auto': the smallest step of 1, 2, 5 × 10ⁿ at least 56 px long), so the camera's scale picks the step: n steps fill
  // the stage's width, about 95 px each (120 px on a stage under 540 px, with steps 2.5 times as long), and the stage's edges
  // fall halfway between two numbers.
  const zoomBox = (ctx, k) => {
    const u = ctx.uiScale, W = ctx.size.w, wide = W / u >= 540;
    const step = (wide ? 0.2 : 0.5) * 10 ** -(k + 1), target = wide ? 95 : 120;
    let n = Math.max(3, 2 * Math.round((W / u / target - 1) / 2) + 1);
    const each = (n_) => W / u / n_;
    while (each(n) >= (wide ? 112 : 140)) n += 2;
    while (n > 3 && each(n) < 60) n -= 2;
    // on a narrow stage 0.4 of a step more shows, so the last label clears the Back and Continue zones at the edges
    const s = W / ((wide ? n : n + 0.4) * step), c = wide ? 2 * step : step;
    // the box the camera fits: as wide as the area left inside the insets and the pad at that scale, and short enough to bind
    const i = E.mergeInsets(ctx.scene.baseInsets, side(ctx, {})), p = pad(ctx);
    const bw = (W - i.left - i.right - 2 * p) / s, bh = (ctx.size.h - i.top - i.bottom - 2 * p) / s;
    const cx = c + (i.left - i.right) / (2 * s), cy = 0.1 * bh;
    return [cx - bw / 2, cy - 0.3 * bh, cx + bw / 2, cy + 0.3 * bh];
  };
  beat('zoom', {
    learn: '0.1 is in. Zoom in: 0.01 is smaller, and in. Again: 0.001. Zoom forever and 0 stays hollow: there\'s always a smaller number.',
    teach: 'Watch the line zoom in toward 0.',
    ask: 'Why does (0, 1) have no smallest number?',
    answer: 'For each number in it, like 0.001, there is a smaller one, 0.0001, still above 0; and 0 itself is left out.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.sW.hide(), cam(ctx, WD.unit, {}, 0.6)]));
    const NAMES = ['0.1', '0.01', '0.001'];
    for (let k = 0; k < 3; k++) {
      const p = S.L.point(`z${k}`, 10 ** -(k + 1), { name: NAMES[k] });
      await ctx.play(p.show());
      await ctx.wait(0.3);
      await ctx.play(cam(ctx, zoomBox(ctx, k), {}, 1.2));
    }
  });

  const BOTH = [{ id: 'i1', text: '[2,\\ 4)', tex: true }, { id: 'i2', text: '(2,\\ 4]', tex: true }, { id: 'i3', text: '(-1,\\ 6]', tex: true }];
  const BOTH_SAY = {
    i1: 'Right: the overlap starts at 2, which T includes, and stops at 4, which S leaves out: [2, 4).',
    i2: 'Check the ends: 2 is in both (T\'s solid dot), but 4 isn\'t in S (hollow). So it\'s [2, 4).',
    i3: 'That\'s every number in either one, their union. In both at once is only the overlap: [2, 4).',
  };
  beat('both-guess', {
    learn: 'Which numbers are in both S and T? That set is their intersection, S ∩ T.',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (−1, 4) ∩ [2, 6]?',
    answer: '[2, 4): the overlap of the two bars; 2 is included because both contain it, 4 is left out because S does not contain it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('T')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const w = (S.bW = options(ctx, BOTH));
    camNow(ctx, ivBox(ctx), { bottom: w.inset().bottom });
    twoBars(ctx);
    await ctx.play(S.L.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.iS.show(), S.iT.show(), Write(S.lS, { runTime: 0.6 }), Write(S.lT, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'i1' });
    ctx.say(BOTH_SAY[g] || BOTH_SAY.i1, 'S ∩ T = [2, 4)');
    const I = FIG.inter(FIG.S, FIG.T);
    S.iI = S.L.interval('I', [I.a, I.b], { open: I.open, color: K.truth, lift: 0.35 });
    await ctx.play(AnimGroup([w.reveal('i1'), S.iI.show({ runTime: 1 })]));
  });

  beat('union', {
    learn: 'Their union S ∪ T is every number in either one: (−1, 6]. Intersection: in both. Union: in at least one.',
    teach: 'Watch the two bars join.',
    ask: 'What is (−1, 4) ∪ [2, 6]?',
    answer: '(−1, 6]: everything from just after −1 up to and including 6, because each such number is in S or in T.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('T')]);
    ctx.say();
    await ctx.play(AnimGroup([S.bW.hide(), S.iI.hide(), cam(ctx, ivBox(ctx), {}, 0.6)]));
    // S comes down onto the line, then reaches on through T: one blue bar
    const U = FIG.union(FIG.S, FIG.T);
    S.iU = S.L.interval('U', [FIG.S.a, FIG.S.b], { open: FIG.S.open, color: K.truth, lift: 0.35 });
    await ctx.play(AnimGroup([S.iU.show({ runTime: 0.8 }), FadeOut([S.iS.mobs, S.lS].flat(), { runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.iU.to([U.a, U.b], { open: U.open }, { runTime: 1 }), FadeOut([S.iT.mobs, S.lT].flat(), { runTime: 0.8 })]));
    const s = sz(ctx, 20, 16);
    S.lI = wl(`S \\cap ${lav('T')} = ${FIG.ivTex(FIG.inter(FIG.S, FIG.T))}`, above(-2.8, liftT(ctx)), s, K.text, { align: 'left' });
    S.lU = wl(`S \\cup ${lav('T')} = ${blue(FIG.ivTex(U))}`, above(-2.8, liftS(ctx)), s, K.text, { align: 'left' });
    await ctx.play(LaggedStart([Write(S.lI, { runTime: 0.6 }), Write(S.lU, { runTime: 0.6 })], { lagRatio: 0.6 }));
  });

  // ================================================================== absolute value and distance
  // a gray arrow above the line from b back to a, h px up, with a note over it
  const backArrow = (ctx, b, a, note) => {
    const h = px(ctx, 50);
    const arr = FIG.arrow([b, h], [a, h], { color: K.muted });
    const lab = wl(note, [(a + b) / 2, h], sz(ctx, 17, 15), K.muted, { dy: -16 * ctx.uiScale });
    return { arr, lab, mobs: [arr.mobs, lab], show: () => AnimGroup([arr.show(0.7), Write(lab, { runTime: 0.6 })]) };
  };
  beat('abs', {
    learn: 'The absolute value |a| is a\'s distance from 0, so it\'s never negative: |4| = 4 and |−7| = 7. For negative a, |a| = −a.',
    teach: 'Read the card.',
    ask: 'What is |a|, and why is |−7| = 7?',
    answer: '|a| is the distance from a to 0. −7 is 7 units from 0; in symbols, for negative a, |a| = −a, so |−7| = −(−7) = 7.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('|a|')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const card = (S.card = cardOf(ctx, CARD_ABS));
    // (on an upright phone the line stops at 5, so it is drawn larger there and |−7| = 7 and |4| = 4 keep apart over their braces)
    const nb = WD.absBox, box = ctx.narrow ? [nb[0], nb[1], 5.6, nb[3]] : nb;
    camNow(ctx, box, card.inset());
    S.L = AP.line(ctx.scene, { span: [-8, ctx.narrow ? 5 : 8] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const p4 = S.L.point('a4', 4, { name: '4', side: 'below' });
    await ctx.play(p4.show());
    const b4 = S.L.brace('b4', 0, 4, { label: '\\lvert 4 \\rvert = 4' });
    await ctx.play(b4.show());
    const p7 = S.L.point('am7', -7, { name: '-7', side: 'below' });
    await ctx.play(p7.show());
    const b7 = S.L.brace('b7', -7, 0, { label: '\\lvert -7 \\rvert = 7' });
    await ctx.play(b7.show());
    await ctx.play(card.show());
  });

  beat('abs-inside', {
    learn: '|π − 4|: π is about 3.14, left of 4, so π − 4 is negative. The bars flip it: |π − 4| = −(π − 4) = 4 − π.',
    teach: 'Watch the bars turn into a minus sign.',
    ask: 'Write |π − 4| without bars.',
    answer: '4 − π. Because π < 4, the inside is negative, and |a| = −a for negative a: −(π − 4) = 4 − π ≈ 0.86.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('|a|')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.piBox, S.eq.inset());
    S.L = AP.line(ctx.scene, { span: [2, 5] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const pp = S.L.point('pi', Math.PI, { name: '\\pi' }), p4 = S.L.point('p4', 4);
    await ctx.play(AnimGroup([pp.show(), p4.show()]));
    S.back = backArrow(ctx, 4, Math.PI, '\\pi - 4 < 0');
    await ctx.play(S.back.show());
    const pc = chainOf(S.eq, 'p', '\\lvert \\pi - 4 \\rvert');
    await ctx.play(pc.add());
    await ctx.play(pc.step(`${pink('-')}(\\pi - 4)`, { key: [['\\lvert', '('], ['\\rvert', ')'], ['\\pi', '\\pi'], ['4', '4']], runTime: 1.2 }));
    // the distance from π to 4, gold under the line (the gray arrow keeps the space above)
    const br = S.L.brace('g', Math.PI, 4, { side: 'below', label: gold('4 - \\pi'), gap: 30 });
    await ctx.play(AnimGroup([br.show(), pc.step(gold('4 - \\pi'), { key: [['\\pi', '\\pi'], ['4', '4']], runTime: 1.2 })]));
  });

  beat('distance', {
    learn: 'The distance between a and b is |b − a|. From −6 to 3: |3 − (−6)| = 9, and the other order gives |−9| = 9 too.',
    teach: 'Read the card.',
    ask: 'How far apart are −6 and 3?',
    answer: '9, which is |3 − (−6)| = |9|. Subtracting the other way gives |−9| = 9 as well, because b − a and a − b are negatives of each other.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('9')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = eqsOf(ctx);
    const card = (S.card = cardOf(ctx, CARD_GAP, true));
    camNow(ctx, WD.distBox, ins(S.eq.inset(), card.inset()));
    S.L = AP.line(ctx.scene, { span: [-8, 6] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const a = S.L.point('m6', -6, { name: '-6', side: 'below' }), b = S.L.point('p3', 3, { name: '3', side: 'below' });
    await ctx.play(AnimGroup([a.show(), b.show()]));
    const br = S.L.brace('d', -6, 3, { label: '9' });
    await ctx.play(br.show());
    for (const [id, start, inner] of [['d1', '\\lvert 3 - (-6) \\rvert', '\\lvert 9 \\rvert'], ['d2', '\\lvert -6 - 3 \\rvert', '\\lvert -9 \\rvert']]) {
      const dc = chainOf(S.eq, id, start);
      await ctx.play(dc.add());
      await ctx.play(dc.step(inner, { runTime: 1 }));
      await ctx.play(dc.step(gold('9'), { runTime: 0.8 }));
    }
    await ctx.play(card.show());
  });

  // ================================================================== your turn
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. Write |√5 − 3| as an exact expression with no absolute value bars.',
    teach: 'Type the answer, then press Check.',
    ask: 'Write |√5 − 3| without bars.',
    answer: '3 − √5. Since √5 ≈ 2.24 < 3, √5 − 3 is negative, so |√5 − 3| = −(√5 − 3) = 3 − √5 ≈ 0.76.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Write |√5 − 3| without the absolute value bars.', answer: '3-√5', vars: [], form: ['exact', 'noAbs'],
      keys: { drop: ['x', 'π', '±', '^'] },
      hints: [['√5-3', 'That’s negative: √5 ≈ 2.24 is less than 3. Bars never give a negative.'], ['3+√5', 'That’s the distance from −√5 to 3. Which is bigger, √5 or 3?']],
      fallback: 'Decide the sign of √5 − 3 first. If it’s negative, |a| = −a.',
    }));
    // the expression asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label('\\lvert \\sqrt{5} - 3 \\rvert', { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 34 : 44, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'Just dropping the bars gives √5 − 3, which is negative: √5 is left of 3. A distance can\'t be negative, so the answer is 3 − √5.',
    teach: 'Compare the arrow with the gold.',
    ask: 'Why isn\'t |√5 − 3| equal to √5 − 3?',
    answer: '√5 − 3 is about −0.76, a negative number, and an absolute value is a distance, never negative. The bars turn it into −(√5 − 3) = 3 − √5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.ytBox, S.eq.inset());
    S.L = AP.line(ctx.scene, { span: [1, 4] });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const r5 = Math.sqrt(5);
    const p5 = S.L.point('r5', r5, { name: '\\sqrt{5}' }), p3 = S.L.point('t3', 3);
    await ctx.play(AnimGroup([p5.show(), p3.show()]));
    S.back = backArrow(ctx, 3, r5, '\\sqrt{5} - 3 < 0');
    await ctx.play(S.back.show());
    const yc = chainOf(S.eq, 'y', '\\lvert \\sqrt{5} - 3 \\rvert');
    await ctx.play(yc.add());
    await ctx.play(yc.step(`${pink('-')}(\\sqrt{5} - 3)`, { key: [['\\lvert', '('], ['\\rvert', ')'], ['5', '5'], ['3', '3']], runTime: 1.2 }));
    // the gold distance goes under the line, so the gray arrow the direction names stays above it
    const br = S.L.brace('g', r5, 3, { side: 'below', label: gold('3 - \\sqrt{5}'), gap: 30 });
    await ctx.play(AnimGroup([br.show(), yc.step(gold('3 - \\sqrt{5}'), { key: [['5', '5'], ['3', '3']], runTime: 1.2 })]));
  });

  // ================================================================== the hook resolved: how close is a distance
  const RESOLVE_SAY = {
    thu: 'You picked Thursday: right. Closeness is the distance |A − B|, and Thursday\'s gap, 1°, is the week\'s smallest.',
    wed: 'You picked Wednesday: −8 is the lowest number, but it\'s a gap of 8°. Closeness is |A − B|: Thursday\'s 1° is smallest.',
    mon: 'You picked Monday, 4° apart. Closeness is the distance |A − B|, and Thursday\'s gap, 1°, is the week\'s smallest.',
  };
  // the seven rows fill the height the stage leaves: rows ≈ 44 px apart on a laptop, never more than 50 px. On an upright phone
  // the box's left edge leaves room for the day names in px (22 px clear of the lines, the widest name at its drawn size,
  // teaching mode's a quarter larger), so they stay clear of the Back zone
  const rowsOf = (ctx, extra) => {
    const i = side(ctx, ins(ctx.insets, extra)), p = pad(ctx);
    const aw = ctx.size.w - i.left - i.right - 2 * p, ah = ctx.size.h - i.top - i.bottom - 2 * p;
    const x1 = ctx.narrow ? 95 : 91;
    const L = 22 + Math.max(...FIG.days.map((d) => W.measure(d, { size: 13 * ctx.uiScale }).w)) + 4;
    const s = ctx.narrow ? (aw - L) / (x1 - 64) : aw / (x1 - 59.5), x0 = ctx.narrow ? 64 - L / s : 59.5;
    const rowPx = Math.max(24, Math.min(50, (ah - 70) / 6.9));
    const r = rowPx / s;
    return { r, x1, box: [x0, -0.9 * r - 44 / s, x1, 6 * r + 26 / s] };
  };
  beat('resolve', {
    learn: 'How close is a distance, |A − B|, not the signed difference. Wednesday\'s −8 is the smallest number, but Thursday\'s gap, 1°, is smallest.',
    teach: 'Compare your guess with the blue.',
    ask: 'On which day were Alder\'s and Brook\'s highs closest, and why?',
    answer: 'Thursday: |80 − 81| = 1 °F. The signed differences rank Wednesday (−8) lowest, but closeness is the absolute value of the difference.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TL('Brook'), TG('1')]);
    ctx.say();
    const w = (S.cW = options(ctx, CLOSE));
    w.setDraft(S.cGuess); w.lock();
    const G = rowsOf(ctx, { bottom: w.inset().bottom });
    camNow(ctx, G.box, { bottom: w.inset().bottom });
    // the lines run 14 px past their ends: the names and the gaps keep a fixed px clear of them
    const s = sz(ctx, 16, 13), gs = sz(ctx, 18, 14), gx = 86 + px(ctx, 22), nx = 64 - px(ctx, 22);
    // a shared °F line under the rows
    S.L = AP.line(ctx.scene, { y: -0.9 * G.r, span: [64, 86] });
    S.unit = wl('^{\\circ}\\mathrm{F}', [86 + px(ctx, 22), -0.9 * G.r], s, K.muted, { align: 'left' });
    await ctx.play(AnimGroup([S.L.show({ runTime: 0.8 }), Write(S.unit, { runTime: 0.5 })]));
    S.rows = FIG.days.map((d, k) => {
      const y = (6 - k) * G.r;
      const L = AP.line(ctx.scene, { y, span: [64, 86], numbers: false, arrows: false, ticks: { every: 1000 }, color: K.muted });
      const a = FIG.alder[k], b = FIG.brook[k];
      return {
        y, L, day: Text(d, { at: [nx, y], align: 'right', size: s, color: K.muted, z: 20 }),
        pa: L.point(`a${k}`, a), pb: L.point(`b${k}`, b, { color: K.lav }),
        br: L.brace(`g${k}`, Math.min(a, b), Math.max(a, b), { gap: 6 }),
      };
    });
    await ctx.play(LaggedStart(S.rows.map((r) => AnimGroup([r.L.show({ runTime: 0.5 }), Write(r.day, { runTime: 0.4 }), r.pa.show(), r.pb.show()])), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(S.rows.map((r) => r.br.show({ runTime: 0.5 })), { lagRatio: 0.2 }));
    // the gaps, Monday to Sunday; Thursday's from its two highs
    const gap = (k, tex) => wl(tex, [gx, S.rows[k].y], gs, K.gold, { align: 'left', attrs: { 'data-gap': String(k) } });
    const gaps = FIG.diffs().map(Math.abs);
    S.gaps = [];
    for (let k = 0; k < 7; k++) {
      if (k !== 3) { S.gaps[k] = gap(k, String(gaps[k])); await ctx.play(Write(S.gaps[k], { runTime: 0.35 })); continue; }
      const t1 = wl(`\\lvert 80 - ${lav('81')} \\rvert`, [gx, S.rows[k].y], gs, K.text, { align: 'left' });
      await ctx.play(Write(t1, { runTime: 0.6 }));
      const t2 = wl('\\lvert -1 \\rvert', [gx, S.rows[k].y], gs, K.text, { align: 'left' });
      await ctx.play(morph(ctx, t1, t2, { runTime: 0.9 }));
      S.gaps[k] = gap(k, '1');
      await ctx.play(morph(ctx, t2, S.gaps[k], { runTime: 0.8 }));
    }
    await ctx.play(AnimGroup([E.Indicate(S.rows[3].br.mobs[0], { scale: 1.4, runTime: 0.9 }), E.Indicate(S.gaps[3], { scale: 1.5, runTime: 0.9 })]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.cGuess] || RESOLVE_SAY.thu, 'Thursday: the highs were 1 °F apart.');
    await ctx.play(w.reveal('thu'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Real numbers are rational (ratios of integers: their decimals stop or repeat) or irrational, and every one is a point of the line.',
    'Intervals: a parenthesis leaves an end out, a bracket puts it in; ∩ means in both, ∪ in either.',
    '|a| is the distance from a to 0, and |b − a| the distance between a and b, never negative.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'The kinds of real numbers and their decimals; intervals with open and closed ends, and their intersection and union; absolute value as distance.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: one car\'s skid marks are four times as long as another\'s. Was it going four times as fast? Roots will tell us.',
    teach: 'Next: Exponents and Radicals',
    ask: 'What question does the next lesson start from?',
    answer: 'If a car skids four times as far, how many times as fast was it going? The answer needs square roots.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, ctx.narrow ? WD.teaserN : WD.teaser);
    // two roads (gray edges, 12 ft wide), one above the other, and a skid mark on each: 30 ft and 120 ft
    const road = (y) => [E.Line([0, y - 6], [140, y - 6], { stroke: K.muted, width: 2, z: 4 }), E.Line([0, y + 6], [140, y + 6], { stroke: K.muted, width: 2, z: 4 })];
    const skid = (y, len) => [-1.6, 1.6].map((d) => E.Line([10, y + d], [10 + len, y + d], { stroke: K.gold, width: 3, z: 6 }));
    // upright phones: the roads further apart, so the 120 ft label clears the upper road
    const yT = sz(ctx, 24, 44);
    S.roads = [...road(yT), ...road(0)];
    S.sk1 = skid(yT, 30); S.sk2 = skid(0, 120);
    const s = sz(ctx, 20, 15);
    S.l1 = wl('30\\text{ ft}', [25, yT + 6], s, K.gold, { dy: -16 * ctx.uiScale });
    S.l2 = wl('120\\text{ ft}', [70, 0 + 6], s, K.gold, { dy: -16 * ctx.uiScale });
    S.q = wl('?', [140 + px(ctx, 14), 0], sz(ctx, 34, 26), K.text, { align: 'left' });
    await ctx.play(LaggedStart(S.roads.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([...S.sk1.map((m) => Create(m, { runTime: 0.6 })), Write(S.l1, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([...S.sk2.map((m) => Create(m, { runTime: 1.4 })), Write(S.l2, { runTime: 0.6 })]));
    await ctx.play(Write(S.q, { runTime: 0.5 }));
  });

  root.LESSON = { title: 'Real Numbers', beats, tint: [] };
})(window);
