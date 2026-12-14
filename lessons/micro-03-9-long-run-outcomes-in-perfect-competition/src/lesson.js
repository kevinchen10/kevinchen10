// "Long-Run Outcomes in Perfect Competition": the opening quote, then the beats, written for someone meeting the idea for the first
// time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the
// first real beat (demand-up) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: pink the price line (P = MR = D), gold every supply curve (S, LRS) and the farm's MC, teal
// ATC; white market demand, farms, bushels and the named points E, C, X, Y, Z and E1 to E3; gray axes, notes, counters and ghosts.
// The learner's guess is yellow, the truth blue; green and red only mean right and wrong. Money in captions is KaTeX ($ would
// otherwise open a formula).
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Transform, Shift, Wait } = E;
  const FIG = root.FIG, K = FIG.K, MI = root.MICRO;
  const S = {};
  const beats = [];
  // money in plain text ($14) would open a formula wherever a line carries two of them; every amount in a direction, a question or an
  // answer is written as KaTeX instead
  const M = (s) => String(s).replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (_, n) => `$\\char"24 ${n.replace(/,/g, '{,}')}$`);
  const say = (ctx, a, b) => ctx.say(M(a), b === undefined ? b : M(b));
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: M(guide.learn), teach: M(guide.teach), ask: M(guide.ask), answer: M(guide.answer) }), run });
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
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const TINTS = ['S', 'S\u2081', 'S\u2082', 'S\u2083', 'S\u2084', 'LRS', 'MC', 'P', 'ATC', '\\mathrm{P}', '\\mathrm{MC}', '\\mathrm{ATC}', '\\mathrm{S}', '\\mathrm{LRS}'];
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most three)
  const paint = (ctx, list = []) => ctx.tint([...TINTS.map((p) => [p, null]), ...list]);
  const tS = (p = 'S', sc) => [p, K.supply, sc], tP = (p = 'P', sc) => [p, K.p, sc], tATC = (p = 'ATC', sc) => [p, K.atc, sc], tMC = (p = 'MC', sc) => [p, K.mc, sc];
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const tex = (c, s) => `\\textcolor{${c}}{${s}}`;
  const BOX = [0, 0.3, 10, 5.4];                               // the sketches' box
  const chipOf = (ctx, s, at, o = {}) => FIG.words(s, at, Object.assign({ color: K.text, size: sizeOf(ctx, 17, 13), width: sizeOf(ctx, 460, 230) }, o));

  // ---------------------------------------------------------------- the figure: a farm panel beside (stacked above on phones) a market panel
  const MKT = { q: [0, 2000], c: [0, 24], qTicks: { every: 250, label: 2 }, cTicks: { every: 2, label: 1 }, qTitle: 'Industry output (bushels)', cTitle: 'Price per bushel ($)' };
  const FRM = { q: [0, 7.5], qTicks: { every: 1, label: 1 }, qTitle: 'Quantity of tomatoes (bushels)', cTitle: 'Price, cost per bushel ($)' };
  const supplySrc = (n) => { const I = FIG.industry(n); return { param: I.param, t: I.t }; };
  const demandFn = (Dm) => (q) => Dm.at(q);
  // the firm and the market panels with the farm's MC and ATC on the firm panel; the market is shown only when a beat asks for it
  function family(ctx, o = {}) {
    S.sched = S.sched || FIG.farm();
    const FM = (S.FM = MI.firmMarket(ctx.scene, { market: ctx.narrow ? Object.assign({}, MKT, { qTitle: '' }) : MKT, firm: FRM, insets: side(ctx, o.insets) }));
    S.mc = FM.firm.curve('mc', { schedule: S.sched, label: '\\mathrm{MC}' });
    S.atc = FM.firm.curve('atc', { schedule: S.sched, label: '\\mathrm{ATC}' });
    return FM;
  }
  // the price line carries a small pink P at the right end of each panel it crosses (the kit's long label would sit on E and ATC)
  const pTags = (ctx, axs, pl) => axs.map((A) => new Label('\\mathrm{P}', { at: () => { const w = A.window(), pt = A.w([w.q[1], pl.p()]); return [pt[0] - (A === S.FM.firm ? 0.7 : 0.2), pt[1] + 0.3]; }, size: sizeOf(ctx, 20, 16), color: K.p, z: 9 }));
  const bothBox = () => S.FM.region(0.5);

  // ================================================================== the hook: demand for organic tomatoes jumps
  // a grocery shelf of crates with a pink price tag, and shoppers who arrive
  const shelfSketch = (ctx) => {
    const fs = sizeOf(ctx, 30, 26);
    const boards = [FIG.line([[0.5, 1.4], [6.6, 1.4]], { stroke: K.gray }), FIG.line([[0.5, 3.1], [6.6, 3.1]], { stroke: K.gray })];
    const crates = [0.8, 2.3, 3.8, 5.3].map((x) => FIG.crate(x, 1.4, 1.2)).concat([1.5, 3.0, 4.5].map((x) => FIG.crate(x, 3.1, 1.2)));
    const tag14 = FIG.words('$14', [3.55, 4.95], { color: K.p, size: fs, z: 9 });
    const tag18 = FIG.words('$18', [3.55, 4.95], { color: K.p, size: fs, z: 9 });
    const frame = FIG.line([[2.95, 4.5], [4.15, 4.5], [4.15, 5.4], [2.95, 5.4]], { closed: true, stroke: K.p, width: 2 });
    const first = [7.6, 8.5].map((x) => FIG.shopper(x, 1.0, 0.9));
    const more = [6.9, 9.3, 8.0].map((x, i) => FIG.shopper(x, i === 2 ? 0.2 : 1.0, 0.9));
    const later = FIG.words('a few years later?', [8.0, 4.7], { size: sizeOf(ctx, 20, 15), width: sizeOf(ctx, 300, 150) });
    const base = [...boards, ...crates.flatMap((c) => c.mobs), frame, ...first.flatMap((s) => s.mobs)];
    const sk = { boards, crates, tag14, tag18, frame, first, more, later };
    sk.show = () => AnimGroup([FIG.showList(base, 0.7, 0.04), FadeIn([tag14], { runTime: 0.7 })]);
    // more shoppers arrive and the tag jumps
    sk.arrive = () => Succession([LaggedStart(more.map((s) => FadeIn(s.mobs, { runTime: 0.8, shift: [0.9, 0] })), { lagRatio: 0.3 }),
      AnimGroup([FadeOut(tag14, { runTime: 0.4 }), FadeIn(tag18, { runTime: 0.5, shift: [0, 0.25] })])]);
    sk.instant = () => { ctx.scene.add(...more.flatMap((s) => s.mobs), tag18); ctx.scene.remove(tag14); };
    sk.mobs = [...base, tag14];
    return sk;
  };

  beat('demand-up', {
    learn: `More shoppers start wanting organic tomatoes. When demand jumps like this, the price jumps at first: from ${D(14)} to ${D(18)}.`,
    teach: 'Watch demand and the price jump.',
    ask: 'What happens to the price when more shoppers want organic tomatoes?',
    answer: 'It jumps at first, from $14 to $18 a bushel.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.sk = shelfSketch(ctx);
    camNow(ctx, BOX, {});
    await ctx.play(S.sk.show());
    await ctx.play(S.sk.arrive());
  });

  const HOOK = [{ id: 'back', text: 'It falls back toward where it was' }, { id: 'stays', text: 'It stays high' }, { id: 'higher', text: 'It keeps climbing' }];
  beat('hook-guess', {
    learn: 'Now give the tomato business a few years. What happens to that higher price?',
    teach: 'Tap one of the three boxes below.',
    ask: 'After demand rises, what happens to the price over the following years?',
    answer: 'Held until the end of the lesson: it falls back to $14 as new farms enter.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(AnimGroup([cam(ctx, BOX, { bottom: w.inset().bottom }, 0.6), FadeIn(S.sk.later, { runTime: 0.6 })]));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'back' });
    say(ctx, 'Saved. We\'ll watch the market adjust, and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== short run and long run
  beat('run-lengths', {
    learn: 'Two time frames. In the short run, the set of farms can\'t change. In the long run, new farms can start up and old ones can leave.',
    teach: 'Compare the short run with the long run.',
    ask: 'For an industry, how does the short run differ from the long run?',
    answer: 'In the short run the farm count is fixed. In the long run new farms can start up and old ones can leave.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.hookW.hide(), FIG.fade([S.sk.mobs, S.sk.tag18, S.sk.later, S.sk.more.flatMap((s) => s.mobs)], 0.6)]));
    const row = (y, n, o = {}) => Array.from({ length: n }, (_, i) => FIG.farmHouse(1.4 + 1.5 * i, y, 1.0, o));
    const top = row(3.6, 5);
    S.locks = top.map((f) => FIG.padlock(f.top[0] + 0.05, 5.0, 0.3));
    const wide = ctx.narrow ? 300 : 520;
    S.chip1 = chipOf(ctx, 'short run: the farms are fixed', [5, 5.75], { width: wide });
    const bot = row(0.5, 5, {});
    S.chip2 = chipOf(ctx, 'long run: farms can enter or leave', [5, 2.6], { width: wide });
    S.rows = { top, bot };
    camNow(ctx, [0, 0.2, 10, 6.1], {});
    await ctx.play(AnimGroup([FadeIn(S.chip1, { runTime: 0.6 }), FIG.showList(top.flatMap((f) => f.mobs), 0.6, 0.05)]));
    await ctx.play(FadeIn(S.locks.flatMap((l) => l.mobs), { runTime: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(S.chip2, { runTime: 0.6 }), FIG.showList(bot.flatMap((f) => f.mobs), 0.6, 0.05)]));
    // farms come and go in the long run: the last one leaves, a new one (dashed) arrives
    const last = bot[4], extra = FIG.farmHouse(1.4 + 1.5 * 5 - 0.1, 0.5, 1.0, { dash: '7 5', stroke: K.gray });
    S.rows.extra = extra;
    await ctx.play(AnimGroup([FadeOut(last.mobs, { runTime: 0.7 }), FadeIn(extra.mobs, { runTime: 0.7, shift: [0.5, 0] })]));
    ctx.scene.remove(...last.mobs);
  });

  // ================================================================== one farm's supply curve (recall)
  beat('one-farm-supply', {
    learn: `Recall one farm's supply curve: nothing below ${D(10)}, then up its MC: 4 bushels at ${D(14)}, 5 at ${D(18)}.`,
    teach: 'Read one farm\'s output at each price.',
    ask: 'What does one farm supply at $14 and at $18 a bushel?',
    answer: 'Nothing below $10; above that it grows where P = MC: 4 bushels at $14 and 5 at $18.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tMC('MC', 'text')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const FM = family(ctx);
    camNow(ctx, FM.firm.region(0.6), {});
    await ctx.play(FM.firm.show());
    await ctx.play(AnimGroup([S.mc.show({ runTime: 1.2 }), S.atc.show({ runTime: 1.2 })]));
    S.AC = FM.firm.dots([[3, 10], [4, 14]], { names: ['A', 'C'], nameDir: [270, 90] });
    await ctx.play(S.AC.show());
    S.supA = FM.firm.curve('mc', { schedule: S.sched, from: 3, width: 6, color: K.supply, label: false, z: 6 });
    S.supB = FM.firm.curve({ param: (t) => [0, t], t: [0, 10] }, { width: 6, color: K.supply, label: false, z: 6 });
    await ctx.play(AnimGroup([S.supA.show({ runTime: 1.2 }), S.supB.show({ runTime: 1.2 })]));
    S.E = FM.firm.point('E', [5, 18], { name: 'E', nameDir: 0 });
    S.guides = [FM.firm.vline(4, { to: 14 }), FM.firm.hline(14, { to: 4 }), FM.firm.vline(5, { to: 18 }), FM.firm.hline(18, { to: 5 })];
    await ctx.play(AnimGroup([...S.guides.map((g) => g.show({ runTime: 0.6 })), S.E.show()]));
  });

  const HUND = [{ id: 'q500', text: '500 bushels' }, { id: 'q5', text: '5 bushels' }, { id: 'q1800', text: '1,800 bushels' }];
  const HUND_SAY = {
    q500: 'Right: each farm grows 5 bushels at $18, so 100 farms grow 100 × 5 = 500.',
    q5: '5 bushels is one farm\'s crop. All 100 farms grow 5 each: 500 bushels.',
    q1800: '$18 is the price, not a number of bushels. Each farm grows 5, so 100 farms grow 500.',
  };
  beat('hundred-guess', {
    learn: `Now 100 farms, each with exactly these costs. At ${D(18)} a bushel, how many bushels do they grow in all?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'How many bushels do 100 identical farms grow at $18?',
    answer: '500: 100 farms × 5 bushels each.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // on a phone the note sits below the curves, right of the dashed guides, in two short lines clear of E and the ATC name
    S.tag = FIG.words('× 100 farms', S.FM.firm.w(ctx.narrow ? [6.3, 7] : [6.45, 19]), { color: K.gray, size: sizeOf(ctx, 20, 15), width: ctx.narrow ? 60 : undefined, z: 9 });
    const w = (S.hundW = options(ctx, HUND));
    await ctx.play(AnimGroup([cam(ctx, S.FM.firm.region(0.6), { bottom: w.inset().bottom }, 0.6), FadeIn(S.tag, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'q500' });
    say(ctx, M(HUND_SAY[g] || HUND_SAY.q500), '500 bushels in all.');
    await ctx.play(w.reveal('q500'));
    await ctx.wait(1);
  });

  // ================================================================== adding the farms up: the short-run industry supply curve
  // a KaTeX label inside the market panel's empty top-right corner (fractions of its box), for the lesson's moving equations
  const mktAt = (fx, fy) => { const b = S.FM.market.box(); return [b[0] + fx * (b[2] - b[0]), b[1] + fy * (b[3] - b[1])]; };
  const eqLabel = (ctx, t, o = {}) => new Label(t, { at: () => mktAt(o.fx ?? 0.66, o.fy ?? 0.86), size: sizeOf(ctx, 24, 17), color: o.color || K.text, z: 20 });
  // three copies of the farm's dots fly to the market and become its dots
  const fly = (ctx, from, to, runTime = 1.8) => {
    const ds = from.map((p) => new E.Dot(p, { r: 5, style: { fill: K.text, stroke: 'none' }, z: 12 }));
    return new E.Anim({ runTime }, {
      begin: () => { ctx.scene.add(...ds); },
      update: (a) => ds.forEach((d, i) => { d.p = [from[i][0] + (to[i][0] - from[i][0]) * a, from[i][1] + (to[i][1] - from[i][1]) * a]; }),
      finish: () => { ctx.scene.remove(...ds); },
    });
  };
  const EQ1 = 'Q_{\\text{industry}} = 100 \\times q', EQ2 = '500 = 100 \\times 5';
  beat('industry-supply', {
    learn: `Add up the 100 farms at each price: 300 bushels at ${D(10)}, 400 at ${D(14)}, 500 at ${D(18)}. That's the short-run industry supply curve, S.`,
    teach: 'Watch 100 farms add up to one curve.',
    ask: 'How is the short-run industry supply curve built from the farms?',
    answer: 'At each price, add up what every farm supplies: 100 farms give 300 bushels at $10, 400 at $14 and 500 at $18. That is the curve S.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.hundW.hide(), FIG.fade([S.tag, S.guides.flatMap((g) => g.mobs)], 0.5)]));
    const FM = S.FM;
    await ctx.play(AnimGroup([cam(ctx, bothBox(), {}, 1), FM.market.show()]));
    S.eq1 = eqLabel(ctx, EQ1);
    await ctx.play(Write(S.eq1, { runTime: 0.8 }));
    const from = [[3, 10], [4, 14], [5, 18]].map((p) => FM.firm.w(p));
    const to = [[300, 10], [400, 14], [500, 18]].map((p) => FM.market.w(p));
    S.mdots = FM.market.dots([[300, 10], [400, 14], [500, 18]], { color: K.text });
    await ctx.play(Succession([fly(ctx, from, to), S.mdots.show({ lag: 0 })]));
    S.sCurve = FM.market.curve(supplySrc(100), { color: K.supply, label: 'S' });
    await ctx.play(S.sCurve.show({ runTime: 1.4 }));
    S.eq2 = eqLabel(ctx, EQ2);
    await ctx.play(E.TransformMatchingTex(S.eq1, S.eq2, { runTime: 1.3 }));
  });

  beat('market-eq', {
    learn: 'Market demand D crosses S at 500 bushels and $18. That\'s a short-run market equilibrium: supply meets demand with the farms fixed.',
    teach: 'Find where demand meets supply, E₁.',
    ask: 'Where do market demand and industry supply meet, and what is that called?',
    answer: 'At 500 bushels and $18 a bushel: a short-run market equilibrium, because the number of farms is fixed.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text')]);
    say(ctx, `Market demand D crosses S at 500 bushels and ${D(18)}. That's a short-run market equilibrium: supply meets demand with the farms fixed.`, 'This is the short-run equilibrium.');
    const FM = S.FM;
    await ctx.play(FIG.fade([S.eq2, S.eq1], 0.5));
    S.dCurve = FM.market.curve(demandFn(FIG.D1), { from: 0, to: 2000, color: K.demand, label: 'D' });
    await ctx.play(S.dCurve.show({ runTime: 1.4 }));
    S.E1 = FM.market.point('E1', [500, 18], { name: '\\mathrm{E}_1', nameDir: 90 });
    S.e1h = FM.market.hline(18, { to: 500 });
    await ctx.play(AnimGroup([S.E1.show(), S.e1h.show()]));
  });

  // ================================================================== profit at $18 draws farms in
  const rect = (ctx, o = {}) => MI.profitRect(S.FM.firm, Object.assign({ p: () => S.pl.p(), q: () => S.sched.qAtPrice(S.pl.p()), atc: (q) => S.sched.at('atc', q) }, o));
  beat('firm-profit', {
    learn: `At ${D(18)} each of the 100 farms grows 5 bushels and makes ${D(18)} of profit: the rectangle from last lesson. Will that last?`,
    teach: 'See each farm\'s profit at $18.',
    ask: 'How much profit does each farm make at $18, and will it last?',
    answer: 'Each farm grows 5 bushels and makes $18 of profit (the rectangle between the price and ATC). Whether that lasts is the next question.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const FM = S.FM;
    await ctx.play(FIG.fade([S.supA.mobs, S.supB.mobs], 0.5));
    S.pl = FM.priceLine({ p: 18, schedule: S.sched, label: false });
    S.ptags = pTags(ctx, [FM.market, FM.firm], S.pl);
    await ctx.play(AnimGroup([S.pl.show({ runTime: 1 }), FadeIn(S.ptags, { runTime: 0.8 })]));
    S.rect = rect(ctx, { label: false, value: false });
    // the label sits at 0.45 of the output, inside the rectangle, clear of C and A
    S.rectTag = FIG.words('profit $18', FM.firm.w([5 * 0.45, 16.2]), { size: sizeOf(ctx, 17, 13), z: 9 });
    S.rect.mobs.push(S.rectTag);
    await ctx.play(AnimGroup([S.rect.show({ runTime: 0.9 }), FadeIn(S.rectTag, { runTime: 0.9 }), E.Indicate(S.E.dots[0], { runTime: 0.9 })]));
    await ctx.wait(0.4);
  });

  // ---------------------------------------------------------------- the farms that wait to enter
  const waiting = (ctx) => {
    const b = S.FM.market.box(), w = b[2] - b[0], h = b[3] - b[1];
    const fs = [0, 1, 2, 3].map((i) => FIG.farmHouse(b[0] + w * (0.56 + 0.1 * i), b[1] + h * 0.8, 0.5, { stroke: K.gray, width: 1.8 }));
    const mobs = fs.flatMap((f) => f.mobs);
    return { mobs, show: () => FIG.showList(mobs, 0.6, 0.1),
      // the outlines turn white and move in toward the market
      walkIn: () => AnimGroup([Transform(mobs, { stroke: K.text }, { runTime: 0.8 }), Shift(mobs, [-w * 0.1, 0], { runTime: 1 })]) };
  };
  const ENTRY = [{ id: 'enter', text: 'New farms start growing tomatoes' }, { id: 'keep', text: 'Nothing: the 100 farms keep it' }, { id: 'leave', text: 'Some farms leave' }];
  const ENTRY_SAY = {
    enter: 'Right: free entry, a defining feature of perfect competition. Farms with the same costs join while there\'s a profit.',
    keep: 'Nothing stops newcomers: land, seed and know-how are easy to get. While profit lasts, new farms come in.',
    leave: 'Farms leave when they lose money. These farms profit, so the pull goes the other way: new farms come in.',
  };
  beat('entry-guess', {
    learn: 'Farmers elsewhere see that profit, and starting a tomato farm is easy. What happens next?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What happens when existing farms earn a profit and entry is free?',
    answer: 'New farms with the same costs enter.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.wait = waiting(ctx);
    const w = (S.entryW = options(ctx, ENTRY));
    await ctx.play(AnimGroup([cam(ctx, bothBox(), { bottom: w.inset().bottom }, 0.6), S.wait.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'enter' });
    say(ctx, ENTRY_SAY[g] || ENTRY_SAY.enter, 'New farms with the same costs enter.');
    await ctx.play(w.reveal('enter'));
    await ctx.wait(1);
  });

  const SHIFT = [{ id: 'right', text: 'S shifts right: more at each price' }, { id: 'left', text: 'S shifts left: less at each price' }, { id: 'none', text: 'S stays put; only the price moves' }];
  const SHIFT_SAY = {
    right: 'Right: more farms grow more bushels at every price, so S shifts right.',
    left: 'More farms means more bushels at each price, not fewer: S shifts right.',
    none: 'S is drawn for a fixed number of farms. With more farms, each price brings more bushels: S shifts right.',
  };
  beat('shift-guess', {
    learn: 'New farms join the industry. What happens to the industry supply curve S?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How does entry move the short-run industry supply curve?',
    answer: 'Right: more is supplied at every price.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text')]);
    ctx.say();
    await ctx.play(S.entryW.hide());
    const w = (S.shiftW = options(ctx, SHIFT));
    await ctx.play(AnimGroup([cam(ctx, bothBox(), { bottom: w.inset().bottom }, 0.5), S.wait.walkIn()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'right' });
    say(ctx, SHIFT_SAY[g] || SHIFT_SAY.right, 'S shifts right.');
    await ctx.play(w.reveal('right'));
    await ctx.wait(1);
  });

  // ---------------------------------------------------------------- where does entry stop? a dragged price line
  const STOP_SAY = {
    right: 'Right: entry stops at $14, the bottom of ATC. There profit is zero, so newcomers have nothing to gain.',
    shut: '$10 is the shut-down price: farms there lose $14 each and would leave. Entry stops sooner, at $14.',
    other: 'Entry goes on while there\'s profit, so the price falls until profit is zero: $14, the bottom of ATC.',
  };
  beat('stop-guess', {
    learn: 'As farms keep entering, the price keeps falling. Drag the yellow line to the price where you think entry stops.',
    teach: 'Drag the yellow line to where entry stops.',
    ask: 'At what price does entry stop?',
    answer: '$14, the farm\'s lowest ATC: profit is zero there.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.shiftW.hide(), FIG.fade([S.wait.mobs, S.pl.mobs, S.ptags, S.rect.mobs], 0.6)]));
    const g = (S.guess = S.FM.priceLine({ id: 'g', guess: true, p: 18, range: [8, 22], snap: 0.25, schedule: S.sched, label: false }));
    await ctx.play(AnimGroup([cam(ctx, bothBox(), {}, 0.6), g.show()]));
    const v = await ctx.ask(g, { default: 14 });
    const right = g.judge(14, 0.5) === 'right';
    say(ctx, STOP_SAY[right ? 'right' : v >= 9.5 && v <= 10.5 ? 'shut' : 'other'], 'Entry stops at $14.');
    // the blue $14 sits at the market's right end: the farm's right end already carries the ATC name
    S.truthTag = new Label(dtx(14), { at: () => { const A = S.FM.market, w = A.window(), pt = A.w([w.q[1], 14]); return [pt[0] - 0.2, pt[1] + 0.35]; }, size: sizeOf(ctx, 20, 16), color: K.truth, z: 9 });
    await ctx.play(AnimGroup([g.reveal(14, { tol: 0.5 }), FadeIn(S.truthTag, { runTime: 0.8 })]));
    await ctx.wait(1);
  });

  // ================================================================== the stepper: 100, 167, 250 farms
  const NUMS = { n: (n) => String(Math.round(n)), money: (v) => dtx(v, { kind: 'money' }), whole: (v) => dtx(Math.round(v), { kind: 'money' }) };
  // profit at whole bushels from the cost table (TC 14, 30, 36, 44, 56, 72, 92, 116): the best of 0..7 bushels at this price
  const TCS = [14, 30, 36, 44, 56, 72, 92, 116];
  const wholeProfit = (P) => Math.max(...TCS.map((tc, q) => P * q - tc));
  const stageLabel = (k) => `\\mathrm{S}_${k + 1}`;
  const stageAt = () => { const st = FIG.STAGES.findIndex((s) => Math.abs(s.n - S.n) < 0.5); return st; };
  // one stage change: the farm count, the price line and the industry curve move together
  const stageAnim = (k, runTime = 1.6) => {
    const st = FIG.STAGES[k];
    let n0 = S.n;
    const tw = new E.Anim({ runTime }, { begin: () => { n0 = S.n; }, update: (a) => { S.n = n0 + (st.n - n0) * a; }, finish: () => { S.n = st.n; S.stage = k; } });
    return AnimGroup([tw, S.pl.toP(st.p, { runTime }), S.sCurve.morphTo(supplySrc(st.n), { runTime, label: stageLabel(k) })]);
  };
  const STAGE_PT = [[500, 18], [751.5, 16], [1000, 14]];
  // the named market points E2 and E3 stay once a stage has been reached
  const stagePoint = (k) => {
    const P = (S.stagePts = S.stagePts || {});
    if (!P[k]) P[k] = S.FM.market.point(`E${k + 1}`, STAGE_PT[k], { name: `\\mathrm{E}_${k + 1}`, nameDir: k === 1 ? 90 : 90 });
    return P[k];
  };
  const industryShown = () => { const k = stageAt(); return k >= 0 ? FIG.STAGES[k].shown.replace('≈ ', '\\approx ').replace(',', '{,}') : String(Math.round(S.n * S.sched.qAtPrice(S.pl.p()))); };
  const STEPS_DONE = 'At 167 farms the price is $16 and profit shrinks to $8. At 250 it\'s $14: zero profit, so entry stops.';
  const counterText = () => `167 farms ${S.reached && S.reached[1] ? '●' : '○'}   250 farms ${S.reached && S.reached[2] ? '●' : '○'}`;
  beat('stepper', {
    learn: 'Tap More farms and watch the market and one farm together. Go from 100 farms to 250.',
    teach: 'Tap the More farms button.',
    ask: 'What happens to the price and to each farm\'s profit as farms enter, from 100 to 250 farms?',
    answer: 'At 167 farms the price is $16 and each farm\'s profit shrinks to $8. At 250 farms it is $14 and profit is zero, so entry stops.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tP('P', 'text')]);
    ctx.say();
    const FM = S.FM;
    await ctx.play(AnimGroup([S.guess.hide(), S.guess.truthMobs ? FIG.fade([S.guess.truthMobs, S.truthTag], 0.5) : Wait(0.01)]));
    S.pl = FM.priceLine({ p: 18, schedule: S.sched, label: false });
    S.ptags = pTags(ctx, [FM.market, FM.firm], S.pl);
    S.n = 100; S.stage = 0;
    S.reached = { 1: false, 2: false };
    S.rect = rect(ctx, { label: false, value: false });
    S.out = FM.firm.point('out', S.pl.optimum(), { color: K.text, r: 6 });
    S.mdot = FM.market.point('m', () => [S.n * S.sched.qAtPrice(S.pl.p()), S.pl.p()], { color: K.text, r: 6 });
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'n', tex: '\\text{farms}', value: () => NUMS.n(S.n) },
      { id: 'p', tex: '\\text{price}', value: () => NUMS.money(S.pl.p()), color: K.p },
      { id: 'q', tex: '\\text{industry}', value: () => industryShown() },
      ...(ctx.narrow ? [] : [{ id: 'f', tex: '\\text{each farm}', value: () => MI.fmt(S.sched.qAtPrice(S.pl.p()), { kind: 'num' }) }]),
      { id: 'pr', tex: '\\text{profit}', value: () => NUMS.whole(wholeProfit(S.pl.p())) },
    ], { place: ctx.narrow ? 'top' : 'right', size: ctx.narrow ? 13 : 19 }));
    S.keys = FIG.stepKeys(ctx, (dir) => step(dir));
    S.counter = Text(counterText(), { space: 'hud', at: () => [ctx.size.w / 2, ctx.size.h - ctx.insets.bottom - S.keys.inset().bottom - 6 * ctx.uiScale], size: sizeOf(ctx, 15, 13), color: K.gray, z: 30 });
    const ids = () => [S.reached[1], S.reached[2]];
    const done = () => S.reached[1] && S.reached[2];
    let busy = false;
    const upd = () => { S.counter.setContent(counterText()); S.keys.set(S.stage > 0, S.stage < 2); };
    async function step(dir) {
      const k = S.stage + dir;
      if (busy || k < 0 || k > 2) return;
      busy = true;
      S.keys.set(false, false);
      try {
        await ctx.play(stageAnim(k, 1.6));
        if (k > 0) { S.reached[k] = true; ctx.store.reached = Object.assign({}, S.reached); ctx.play(stagePoint(k).show()); }
        ctx.store.stage = k;
        upd();
        if (done()) { paint(ctx, [tP('P', 'text')]); say(ctx, STEPS_DONE, 'Entry stops at $14.'); }
        ctx.poke();
      } catch (e) { /* the learner moved on */ }
      busy = false;
      try { upd(); } catch (e) { /* moved on */ }
    }
    const extra = ins(ro.inset(), S.keys.inset(), { bottom: Math.round(26 * ctx.uiScale) });
    await ctx.play(cam(ctx, bothBox(), extra, 0.8));
    await ctx.play(AnimGroup([S.pl.show({ runTime: 0.8 }), FadeIn(S.ptags, { runTime: 0.8 }), FIG.fade([S.mdots.mobs], 0.5)]));
    S.sCurve.morphTo(supplySrc(100), { runTime: 0.01, label: stageLabel(0) }).finish();
    await ctx.play(AnimGroup([S.rect.show({ runTime: 0.8 }), S.out.show(), S.mdot.show(), ro.show(), S.keys.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) {
      const st = ctx.store.stage || 0;
      S.reached = Object.assign({ 1: false, 2: false }, ctx.store.reached || {});
      if (st > 0) { S.n = FIG.STAGES[st].n; S.stage = st; S.pl.setP(FIG.STAGES[st].p); S.sCurve.morphTo(supplySrc(FIG.STAGES[st].n), { runTime: 0.01, label: stageLabel(st) }).finish(); }
      for (const k of [1, 2]) if (S.reached[k]) stagePoint(k).show().finish();
      upd();
      if (done()) { paint(ctx, [tP('P', 'text')]); say(ctx, STEPS_DONE, 'Entry stops at $14.'); }
      return;
    }
    upd();
    await ctx.explore({ done });
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the long-run equilibrium
  const ensureStage = async (ctx, k) => {
    for (const j of [1, 2]) if (!(S.stagePts && S.stagePts[j])) stagePoint(j).show().finish();
    if (S.stage !== k) await ctx.play(stageAnim(k, 1.4));
  };
  const cc = (c, t) => `\\textcolor{${c}}{${t}}`;
  const LR1 = `${cc(K.p, '\\mathrm{P}')} = ${cc(K.mc, '\\mathrm{MC}')}`;
  const LR2 = `${cc(K.p, '\\mathrm{P}')} = ${cc(K.mc, '\\mathrm{MC}')} = \\text{lowest } ${cc(K.atc, '\\mathrm{ATC}')}`;
  const LR3 = `${LR2} = ${dtx(14)}`;
  const PMC = (c) => [tP('\\mathrm{P}', 'tex'), tMC('\\mathrm{MC}', 'tex'), tATC('\\mathrm{ATC}', 'tex')];
  beat('lr-eq', {
    learn: 'No farm wants to enter or leave: zero economic profit. That\'s a long-run market equilibrium: $\\mathrm{P} = \\mathrm{MC} = \\text{lowest } \\mathrm{ATC}$.',
    teach: 'Name this long-run equilibrium.',
    ask: 'What is a long-run market equilibrium, and what is true of the price in it?',
    answer: 'No farm wants to enter or leave and supply meets demand. The price equals MC and equals the lowest ATC: $14 here.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, PMC());
    ctx.say();
    await ensureStage(ctx, 2);
    await ctx.play(AnimGroup([S.ro.hide(), S.keys.hide(), FIG.fade([S.counter], 0.4)]));
    const q = (S.eqs = eqsOf(ctx, { place: 'top', align: 'center', maxNarrow: 1, size: sizeOf(ctx, 24, 18) }));
    await ctx.play(cam(ctx, bothBox(), q.inset(), 0.7));
    await ctx.play(AnimGroup([E.Indicate(stagePoint(2).dots[0], { runTime: 1 }), E.Indicate(S.AC.dots[1], { runTime: 1 }), q.add(LR1, { id: 'a' }).anim]));
    await ctx.play(q.replace('a', LR2, { runTime: 1.3 }));
    await ctx.play(q.replace('a', LR3, { runTime: 1.1 }));
    await ctx.wait(0.4);
  });

  beat('firm-shrinks', {
    learn: 'Each farm now grows 4 bushels, not 5, yet the industry grows 1,000, not 500: 250 farms × 4. More farms, each a bit smaller.',
    teach: 'Compare one farm with the industry.',
    ask: 'Why does the industry grow more even though each farm grows less?',
    answer: 'Each farm now grows 4 bushels instead of 5, but there are 250 farms instead of 100: 250 × 4 = 1,000 bushels, up from 500.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const FM = S.FM;
    await ctx.play(S.eqs.clear());
    const g1 = FM.firm.dots([[5, 18], [4.5, 16]], { color: K.gray, r: 5.5 });
    const g2 = FM.market.dots([[751.5, 16]], { color: K.gray, r: 5.5 });
    S.ghosts = [g1, g2];
    S.note1 = FIG.words('5 → 4.5 → 4', FM.firm.w([6.2, 11]), { size: sizeOf(ctx, 18, 14), z: 9 });
    S.note2 = FIG.words('500 → ≈ 750 → 1,000', FM.market.w([1000, 3.6]), { size: sizeOf(ctx, 18, 14), z: 9 });
    await ctx.play(cam(ctx, bothBox(), {}, 0.6));
    await ctx.play(AnimGroup([g1.show(), g2.show(), FadeIn(S.note1, { runTime: 0.7 }), FadeIn(S.note2, { runTime: 0.7 })]));
    await ctx.wait(0.4);
  });

  // ================================================================== the opening question: demand rises
  beat('back-to-hook', {
    learn: 'Now the opening question. The market rests at $14 with 250 farms, each at the bottom of its ATC. Then demand for tomatoes jumps.',
    teach: 'Start from rest at $14.',
    ask: 'Where does the market rest before demand rises?',
    answer: 'At $14 with 250 farms, each at the bottom of its ATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    const FM = S.FM;
    await ctx.play(FIG.fade([S.note1, S.note2, ...S.ghosts.map((g) => g.mobs), S.stagePts[1].mobs, S.stagePts[2].names, S.AC.names[1], S.E1.mobs, S.e1h.mobs], 0.6));
    S.X = FM.market.point('Xm', [1000, 14], { name: '\\mathrm{X}_{\\text{mkt}}', nameDir: 90 });
    S.Xf = FM.firm.point('X', [4, 14], { name: 'X', nameDir: 90 });
    S.n250 = FIG.words('250 farms', FM.market.w([1480, 6]), { size: sizeOf(ctx, 18, 14), z: 9 });
    await ctx.play(AnimGroup([S.X.show(), S.Xf.show(), FadeIn(S.n250, { runTime: 0.7 })]));
    await ctx.wait(0.4);
  });

  const D2 = (q) => FIG.D2.at(q);
  beat('demand-shift', {
    learn: `Demand shifts right. With no time for new farms, the price climbs along S to ${D(18)}, and each farm grows 5 bushels at a profit again.`,
    teach: 'Watch demand and the price jump.',
    ask: 'What happens right away when demand rises and the farms are fixed?',
    answer: 'Demand shifts right. With no time for new farms, the price climbs along S to $18, and each farm grows 5 bushels and earns a profit again.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text')]);
    ctx.say();
    const FM = S.FM;
    // D1 stays as a gray ghost while the demand curve becomes D2
    S.d1g = FM.market.curve(demandFn(FIG.D1), { from: 0, to: 2000, color: K.gray, label: '\\mathrm{D}_1', width: 2, z: 4 });
    S.d1g.show({ runTime: 0.01 }).finish();
    const mv = S.dCurve.morphTo(demandFn(FIG.D2), { runTime: 1.4, label: '\\mathrm{D}_2' });
    await ctx.play(FIG.fade([S.n250], 0.4));
    await ctx.play(mv);
    S.Ym = FM.market.point('Ym', [1250, 18], { name: '\\mathrm{Y}_{\\text{mkt}}', nameDir: 90 });
    S.Yf = FM.firm.point('Y', [5, 18], { name: 'Y', nameDir: 0 });
    await ctx.play(AnimGroup([FIG.fade([S.E.names], 0.4), S.pl.toP(18, { runTime: 1.4 })]));
    await ctx.play(AnimGroup([S.Ym.show(), S.Yf.show()]));
    await ctx.wait(0.4);
  });

  // the farm count moves to n1 (used by the stepper's stages and by entry-again, whose 437.5 farms are never shown)
  const nAnim = (n1, runTime) => {
    let n0 = S.n;
    return new E.Anim({ runTime }, { begin: () => { n0 = S.n; }, update: (a) => { S.n = n0 + (n1 - n0) * a; }, finish: () => { S.n = n1; } });
  };
  beat('entry-again', {
    learn: `That profit draws new farms in. S shifts right until the price is back to ${D(14)}. Each farm returns to 4 bushels and zero profit.`,
    teach: 'Watch supply shift until profit is gone.',
    ask: 'What happens after the price jumps and each farm earns a profit?',
    answer: 'New farms enter, S shifts right until the price is back to $14, and each farm is back to 4 bushels and zero profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text')]);
    ctx.say();
    const FM = S.FM, rt = 2.6;
    const mv = AnimGroup([nAnim(FIG.NZ, rt), S.pl.toP(14, { runTime: rt }), S.sCurve.morphTo(supplySrc(FIG.NZ), { runTime: rt, label: '\\mathrm{S}_4' })]);
    await ctx.play(mv);
    S.stage = 3;
    S.Zm = FM.market.point('Zm', [1750, 14], { name: '\\mathrm{Z}_{\\text{mkt}}', nameDir: 90 });
    await ctx.play(AnimGroup([S.Zm.show(), FIG.fade([S.Yf.names, S.Ym.names], 0.4)]));
    await ctx.wait(0.4);
  });

  beat('lrs', {
    learn: `Join X and Z: a flat line at ${D(14)}. Given time, farms supply any amount at ${D(14)}. That's the long-run industry supply curve, LRS.`,
    teach: 'Join the two long-run points.',
    ask: 'What is the long-run industry supply curve, and what shape does it have here?',
    answer: 'The line joining the two long-run points X and Z: flat at $14. Given time to enter, farms supply any amount at $14. It is called LRS.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('LRS', 'text')]);
    ctx.say();
    S.lrs = S.FM.market.curve(() => 14, { from: 0, to: 2000, color: K.supply, dash: [9, 6], width: 4, label: '\\mathrm{LRS}', z: 8 });
    await ctx.play(S.lrs.show({ runTime: 1.6 }));
    await ctx.wait(0.4);
  });

  const RES_SAY = {
    back: 'Right: the price leaps to $18 at first, but new farms bring it back to $14. The 750 extra bushels all come from new farms.',
    stays: 'Not quite: the jump to $18 draws new farms in, and they push the price back to $14. The 750 extra bushels all come from new farms.',
    higher: 'Not quite: profit draws new farms in, and more supply pulls the price back down to $14. All 750 extra bushels come from new farms.',
  };
  beat('resolve', {
    learn: `So the price leaps to ${D(18)} at first, but new farms bring it back to ${D(14)}. The 750 extra bushels all come from new farms.`,
    teach: 'Compare your guess with the blue answer.',
    ask: 'After demand rises, what happens to the price over the following years?',
    answer: 'It falls back to $14: new farms enter until profit is gone. The 750 extra bushels (1,750 instead of 1,000) all come from new farms.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    say(ctx, RES_SAY[S.hook] || RES_SAY.back, 'Your guess is judged here.');
    const w = (S.hookW = options(ctx, HOOK, { markWrong: false }));
    if (S.hook !== undefined) w.setDraft(S.hook);
    w.lock();
    const FM = S.FM, b = FM.market.box();
    const x1 = b[0] + 5, x2 = b[0] + 8.75, y = b[1] + 0.9;
    S.brace = FIG.line([[x1, y + 0.22], [x1, y], [x2, y], [x2, y + 0.22]], { stroke: K.text, width: 2.5, z: 9 });
    S.braceT = FIG.words('+750: all from new farms', [(x1 + x2) / 2, y + 0.62], { color: K.text, size: sizeOf(ctx, 17, 13), z: 9 });
    await ctx.play(cam(ctx, bothBox(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    await ctx.play(AnimGroup([w.reveal('back'), Create(S.brace, { runTime: 0.9 }), FadeIn(S.braceT, { runTime: 0.9 })]));
    await ctx.wait(1);
  });

  // ================================================================== long-run supply is flatter, and the three cost cases
  beat('flatter', {
    learn: 'Compare the curves: short-run S is steep, long-run LRS flat. Long-run supply is always flatter, more elastic, because farms can come and go.',
    teach: 'Compare short-run and long-run supply.',
    ask: 'How does long-run supply compare with short-run supply?',
    answer: 'It is flatter, or more elastic: quantity responds more to price, because farms can enter and leave. Here it is perfectly flat at $14.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text'), tS('LRS', 'text')]);
    ctx.say();
    const FM = S.FM;
    await ctx.play(AnimGroup([S.hookW.hide(), FIG.fade([S.brace, S.braceT, S.pl.mobs, S.ptags, S.rect.mobs, S.out.mobs, S.mdot.mobs, S.d1g.mobs, S.Zm.mobs, S.Ym.mobs, S.X.mobs, S.Yf.mobs, S.Xf.mobs, S.E.mobs], 0.6)]));
    const mv = S.sCurve.morphTo(supplySrc(250), { runTime: 1.2, label: '\\mathrm{S}_3' });
    S.note = FIG.words('short run: steep; long run: flatter', FM.market.w([1450, 6.5]), { color: K.gray, size: sizeOf(ctx, 17, 13), z: 9 });
    await ctx.play(AnimGroup([cam(ctx, bothBox(), {}, 0.6), mv]));
    await ctx.play(FadeIn(S.note, { runTime: 0.7 }));
    await ctx.wait(0.4);
  });

  // three small graphs of long-run supply: flat, rising, falling
  // on a phone the three sit in a column, each graph wide with its name above it
  const glyph = (x, y, kind, label, ctx) => {
    const col = ctx.narrow;
    const w = col ? 5.0 : 2.6, h = col ? 1.9 : 2.0;
    const axes = FIG.line([[x, y + h], [x, y], [x + w, y]], { stroke: K.gray, width: 2 });
    const ys = kind === 'flat' ? [0.55, 0.55] : kind === 'rise' ? [0.2, 0.95] : [0.95, 0.2];
    const sup = FIG.line([[x + 0.15, y + h * ys[0]], [x + w - 0.1, y + h * ys[1]]], { stroke: K.supply, width: 3.5, dash: '9 6', z: 5 });
    const name = col ? FIG.words(label, [x + w / 2, y + h + 0.5], { color: K.text, size: 17, width: 300, z: 8 })
      : FIG.words(label, [x + w / 2, y - 0.5], { color: K.text, size: sizeOf(ctx, 17, 13), width: sizeOf(ctx, 250, 110), z: 8 });
    const tag = FIG.words('LRS', [x + w - 0.1, y + h * ys[1] + (kind === 'fall' ? 0.3 : 0.32)], { color: K.supply, size: sizeOf(ctx, 15, 14), z: 8 });
    return { mobs: [axes, sup, name, tag], axes, sup, name, tag };
  };
  beat('cost-slopes', {
    learn: 'LRS is flat if inputs are easy to get, as for farms. It rises if one is scarce (beachfront land), falls if growth cheapens them.',
    teach: 'Match each industry to its long-run curve.',
    ask: 'When is long-run supply flat, rising or falling?',
    answer: 'Flat when inputs are easy to get (farms, bakeries); rising when an input is scarce (beachfront hotels); falling when growth makes inputs cheaper (electric cars and their batteries).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('LRS', 'text')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const gs = [['flat', 'farms, bakeries'], ['rise', 'beachfront hotels'], ['fall', 'electric cars']].map(([k, t], i) => ctx.narrow ? glyph(0.4, 6.4 - 3.1 * i, k, t, ctx) : glyph(0.7 + 3.2 * i, 1.8, k, t, ctx));
    S.glyphs = gs;
    camNow(ctx, ctx.narrow ? [0, 0.1, 5.6, 9.2] : [0, 0.6, 10, 4.6], {});
    await ctx.play(LaggedStart(gs.map((g) => AnimGroup([Create(g.axes, { runTime: 0.6 }), Create(g.sup, { runTime: 0.9 }), FadeIn([g.name, g.tag], { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.wait(0.4);
  });

  // ================================================================== what the long run delivers
  // the farm panel alone again after the three small graphs
  // the farm panel with room beside it (a column of small farms) or above it on a phone
  const firmWide = (ctx) => { const r = S.FM ? S.FM.firm.region(0.6) : [-1, -1.6, 11, 7]; return ctx.narrow ? [r[0], r[1], r[2], 8.7] : [r[0], r[1], 13.8, r[3]]; };
  const farmOnly = async (ctx, extra, box) => {
    await wipe(ctx, 0.6);
    const FM = family(ctx);
    S.stagePts = null;
    camNow(ctx, box || FM.firm.region(0.6), extra || {});
    await ctx.play(FM.firm.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.mc.show({ runTime: 0.8 }), S.atc.show({ runTime: 0.8 })]));
    S.pl = MI.priceLine(FM.firm, { p: 14, schedule: S.sched, label: false });
    S.ptags = pTags(ctx, [FM.firm], S.pl);
    S.C = FM.firm.point('C', [4, 14], { name: 'C', nameDir: 90 });
    await ctx.play(AnimGroup([S.pl.show({ runTime: 0.8 }), FadeIn(S.ptags, { runTime: 0.8 }), S.C.show()]));
    return FM;
  };
  beat('same-mc', {
    learn: 'Now what the long run delivers. Every farm faces the same price and grows where P = MC, so every farm\'s MC is the same.',
    teach: 'Every farm\'s MC matches the price.',
    ask: 'What do all the farms have in common in long-run equilibrium?',
    answer: 'They all face the same price and grow where P = MC, so every farm\'s marginal cost is the same: $14.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tP('P', 'text'), tMC('MC', 'text')]);
    ctx.say();
    const FM = await farmOnly(ctx, {}, firmWide(ctx));
    const farms = [0, 1, 2].map((i) => {
      const x = ctx.narrow ? 0.9 + 3.1 * i : 10.9, y = ctx.narrow ? 7.15 : 0.7 + 1.9 * (2 - i);
      const f = FIG.farmHouse(x, y, ctx.narrow ? 0.6 : 0.72);
      const tag = FIG.words(ctx.narrow ? '$14' : 'MC = $14', ctx.narrow ? [x + 0.3, y - 0.3] : [x + 1.95, y + 0.4], { color: K.mc, size: sizeOf(ctx, 17, 13), z: 9 });
      return { f, tag };
    });
    S.tiny = farms;
    camNow(ctx, firmWide(ctx), {});
    await ctx.play(LaggedStart(farms.map((o) => AnimGroup([FIG.showList(o.f.mobs, 0.6, 0.05), FadeIn(o.tag, { runTime: 0.6 })])), { lagRatio: 0.35 }));
    await ctx.wait(0.4);
  });

  beat('min-atc', {
    learn: 'With zero profit, each farm sits at the bottom of its ATC. That\'s productively efficient: P = lowest ATC, the lowest cost.',
    teach: 'Each farm sits at the bottom of ATC.',
    ask: 'Where does each farm sit on its ATC curve in long-run equilibrium, and what does that mean for cost?',
    answer: 'At the very bottom of its ATC, because profit is zero. That is productively efficient: P = lowest ATC, so the industry grows its tomatoes at the lowest possible total cost.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tATC('ATC', 'text')]);
    ctx.say();
    S.note = FIG.words('zero profit, bottom of ATC', S.FM.firm.w([4.2, 2.6]), { color: K.gray, size: sizeOf(ctx, 17, 13), width: sizeOf(ctx, 280, 150), z: 9 });
    await ctx.play(AnimGroup([E.Indicate(S.C.dots[0], { runTime: 1 }), FadeIn(S.note, { runTime: 0.8 })]));
    await ctx.wait(0.4);
  });

  beat('efficient', {
    learn: `Every buyer willing to pay the ${D(14)} it costs gets tomatoes. That\'s allocatively efficient: P = MC, so no trade is missed.`,
    teach: 'Why is this outcome efficient?',
    ask: 'Why is the long-run outcome efficient?',
    answer: 'Every buyer who will pay at least the $14 a bushel costs to grow gets tomatoes, so no trade that would help both sides is missed. That is allocatively efficient: P = MC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const FM = family(ctx);
    S.stagePts = null;
    camNow(ctx, FM.market.region(0.6), {});
    await ctx.play(FM.market.show({ runTime: 0.8 }));
    S.dCurve = FM.market.curve(demandFn(FIG.D1), { from: 0, to: 2000, color: K.demand, label: 'D' });
    S.sCurve = FM.market.curve(supplySrc(250), { color: K.supply, label: '\\mathrm{S}_3' });
    await ctx.play(AnimGroup([S.dCurve.show({ runTime: 1 }), S.sCurve.show({ runTime: 1 })]));
    S.X = FM.market.point('Xm', [1000, 14], { name: '\\mathrm{X}_{\\text{mkt}}', nameDir: 90 });
    S.eh = FM.market.hline(14, { to: 1000 });
    S.note = FIG.words('every buyer who\'ll pay $14 gets tomatoes', FM.market.w([850, 3.2]), { color: K.gray, size: sizeOf(ctx, 17, 13), width: sizeOf(ctx, 280, 150), z: 9 });
    await ctx.play(AnimGroup([S.X.show(), S.eh.show(), FadeIn(S.note, { runTime: 0.8 })]));
    await ctx.wait(0.4);
  });

  beat('grapes', {
    learn: 'When wine caught on, grape prices rose about 50% and growers profited. New growers came, output nearly doubled, prices fell.',
    teach: 'A real market that followed this path.',
    ask: 'What happened in the real market for wine grapes when demand for wine rose?',
    answer: 'Grape prices rose about 50% and growers profited. New growers entered and expanded, output nearly doubled, prices fell, and later some growers left.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const g = FIG.grapes(5, ctx.narrow ? 5.7 : 5.1, ctx.narrow ? 1.3 : 1.7);
    const w = ctx.narrow ? 300 : 230;
    // on a phone the three notes stack under the cluster, large enough to read
    const tags = (ctx.narrow ? ['price up about 50%', 'output nearly doubled', 'price fell'] : ['prices up about 50%', 'output nearly doubled', 'prices fell']).map((t, i) => FIG.words(t, ctx.narrow ? [5, 2.5 - 0.9 * i] : [1.7 + 3.3 * i, 1.4], { color: K.gray, size: sizeOf(ctx, 18, 16), width: w, z: 8 }));
    S.grapes = { g, tags };
    camNow(ctx, ctx.narrow ? [1.5, 0, 8.5, 8] : [0, 0.3, 10, 5.9], {});
    await ctx.play(FIG.showList(g.mobs, 0.6, 0.04));
    await ctx.play(LaggedStart(tags.map((t) => FadeIn(t, { runTime: 0.7 })), { lagRatio: 0.7 }));
    await ctx.wait(0.4);
  });

  // ================================================================== your turn: the egg industry
  const EGG = [{ id: 'same', text: 'Back at its old price' }, { id: 'lower', text: 'Lower than before, for good' }, { id: 'higher', text: 'Higher than before' }];
  const EGG_SAY = {
    same: 'Right: the price dips, farms lose money, some leave, and supply shrinks until the price is back at the lowest ATC.',
    lower: 'It does fall at first. Next beat: why it doesn\'t stay down.',
    higher: 'Less demand doesn\'t push the price up. It dips, then farms leave until it\'s back where it started.',
  };
  beat('your-turn', {
    learn: 'Your turn. An egg market rests in long-run equilibrium on flat LRS. Demand falls. Where does the price settle in the long run?',
    teach: 'Tap one of the three boxes below.',
    ask: 'After a fall in demand in a constant-cost competitive industry, where does the long-run price settle?',
    answer: 'Back at its old level, the lowest ATC: exit shifts supply left until it gets there.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('LRS', 'text')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const c = FIG.carton(3.1, 1.8, 1.0);
    const tag = FIG.words('demand falls', [5.0, 4.9], { color: K.gray, size: sizeOf(ctx, 22, 17), z: 8 });
    const arrow = FIG.line([[7.1, 4.5], [7.1, 3.6], [6.9, 3.85], [7.1, 3.6], [7.3, 3.85]], { stroke: K.gray, width: 2.5, z: 8 });
    const w = (S.eggW = options(ctx, EGG, { markWrong: true }));
    camNow(ctx, [2.4, 1.2, 7.8, 5.5], { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([FIG.showList(c.mobs, 0.7, 0.05), FadeIn([tag], { runTime: 0.8 }), Create(arrow, { runTime: 0.8 })]));
    S.eggSketch = { c, tag, arrow };
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    say(ctx, EGG_SAY[g] || EGG_SAY.same, 'Back at the old price: the lowest ATC.');
    await ctx.play(w.reveal('same'));
    await ctx.wait(1);
  });

  // the schematic egg market: unnumbered axes, LRS dashed at the lowest ATC, supply and demand crossing on it
  const eggAxes = (ctx) => MI.axes(ctx.scene, { id: 'egg', box: [0, 0, 10, 6], q: [0, 10], c: [0, 6], qTicks: [], cTicks: [], money: false, qTitle: 'Quantity of eggs', cTitle: 'Price per dozen ($)' });
  beat('your-turn-why', {
    learn: 'Lower is tempting: the price does drop at first. But farms lose money and leave, S shifts left, and the price climbs back to LRS.',
    teach: 'Watch exit pull the price back up.',
    ask: 'Why does the egg price not stay lower for good?',
    answer: 'Demand falling drops the price at first, but farms then lose money and some leave. Supply shifts left until the price is back on the long-run supply curve at the lowest ATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [tS('S', 'text'), tS('LRS', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.eggW.hide(), FIG.fade([S.eggSketch.c.mobs, S.eggSketch.tag, S.eggSketch.arrow], 0.6)]));
    const EG = FIG.EGG, ax = (S.egg = eggAxes(ctx));
    camNow(ctx, ax.region(0.6), {});
    await ctx.play(ax.show({ runTime: 0.8 }));
    const lrs = ax.curve(() => EG.LRATC, { from: 0, to: 10, color: K.supply, dash: [9, 6], width: 3, label: ctx.narrow ? '\\begin{array}{r}\\text{LRS =}\\\\ \\text{lowest ATC}\\end{array}' : '\\text{LRS = lowest ATC}', labelAt: ctx.narrow ? 9.4 : 9.2, labelDir: 90 });
    const sc = (S.eggS = ax.curve((q) => EG.S0.at(q), { from: 0, to: 9, color: K.supply, label: '\\mathrm{S}', labelAt: 6 }));
    const dc = (S.eggD = ax.curve((q) => EG.D0.at(q), { from: 0, to: 9, color: K.demand, label: '\\mathrm{D}' }));
    await ctx.play(AnimGroup([lrs.show({ runTime: 1 }), sc.show({ runTime: 1 }), dc.show({ runTime: 1 })]));
    const p0 = ax.point('p0', [5, 3], { nameDir: 90 });
    await ctx.play(p0.show());
    S.eggP0 = p0;
    // demand falls: the price dips along S, below LRS
    const loss = FIG.words('farms lose money', ax.w([7.9, 2.2]), { color: K.gray, size: sizeOf(ctx, 17, 13), z: 8 });
    await ctx.play(dc.morphTo((q) => EG.D1.at(q), { runTime: 1.4, label: '\\mathrm{D}' }));
    const p1 = ax.point('p1', [29 / 7, 17 / 7], { nameDir: 0 });
    p0.set({ color: K.gray });
    await ctx.play(AnimGroup([p1.show(), FadeIn(loss, { runTime: 0.7 })]));
    await ctx.wait(0.3);
    // exit: S shifts left until the crossing is back on LRS
    const fewer = FIG.words('fewer farms', ax.w([7.9, 2.2]), { color: K.gray, size: sizeOf(ctx, 17, 13), z: 8 });
    await ctx.play(AnimGroup([sc.morphTo((q) => EG.S1.at(q), { runTime: 1.6, label: '\\mathrm{S}' }), FIG.fade([p1.mobs, loss], 0.6)]));
    const p2 = ax.point('p2', [3, 3], { nameDir: 90 });
    await ctx.play(AnimGroup([p2.show(), FadeIn(fewer, { runTime: 0.7 })]));
    await ctx.wait(0.4);
  });

  const KEEP = [
    'Short run: the farms are fixed; industry supply is their supply curves added up.',
    'Profit draws farms in and losses push them out, shifting supply until P = lowest ATC.',
    'Long-run equilibrium: zero economic profit, each firm at the bottom of ATC, P = MC.',
    'Long-run supply is flatter, flat at $14: productively efficient (P = lowest ATC), allocatively efficient (P = MC).'];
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
    const L = (S.keep = CH8.list(ctx.scene, KEEP.map(M), { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 680, top: 0.16 }));
    await ctx.play(L.show({ lag: 0.5 }));
    await ctx.wait(0.8);
  });

  beat('teaser', {
    learn: 'Next unit: imperfect competition, starting with monopoly, a single seller with no new firms to drive its price down.',
    teach: 'Next unit: Imperfect Competition',
    ask: 'What comes next?',
    answer: 'Imperfect competition, starting with monopoly: a single seller, with no new firms to drive its price down.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const grid = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) grid.push(FIG.farmHouse(0.9 + 1.4 * c, 0.9 + 1.6 * r, 0.9));
    const stall = FIG.stall(3.7, 0.9, 1.0);
    const tag = FIG.words('no rivals', [5.0, 4.6], { color: K.gray, size: sizeOf(ctx, 24, 18), z: 8 });
    camNow(ctx, [0, 0.3, 10, 5.4], {});
    await ctx.play(FIG.showList(grid.flatMap((f) => f.mobs), 0.5, 0.01));
    await ctx.wait(0.3);
    await ctx.play(FadeOut(grid.flatMap((f) => f.mobs), { runTime: 1 }));
    await ctx.play(AnimGroup([FIG.showList(stall.mobs, 0.8, 0.1), FadeIn(tag, { runTime: 0.8 })]));
  });

  root.LESSON = { title: 'Long-Run Outcomes in Perfect Competition', beats, tint: [] };
})(window);
