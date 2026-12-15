// "Introduction to Perfect Competition": the opening quote, then the beats, written for someone meeting the idea for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (farms)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: pink the farm's price line (P = MR = D) and total revenue TR, gold marginal cost MC and the
// market's supply S, teal TC and ATC, white the market's demand D, bushels, points and braces. The learner's pick yellow, the truth
// blue; green and red only mean right and wrong (a red cross only on the your turn).
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line } = E;
  const FIG = root.FIG, K = FIG.K, M = root.MICRO;
  const S = {};
  const beats = [];
  // a caption's "$" pairs open and close a formula, so each dollar amount is set as a one-symbol formula: $18 becomes $\char"24 18$
  const dl = (s) => (typeof s === 'string' ? s.replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (m, n) => `$\\char"24 ${n.replace(/,/g, '{,}')}$`) : s);
  const say = (ctx, a, b) => ctx.say(dl(a), dl(b));
  const beat = (id, guide, run) => beats.push({ id, guide: Object.fromEntries(Object.entries(guide).map(([k, v]) => [k, dl(v)])), run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no name or number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.w = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // the options box a guess beat left on stage goes away when the next beat starts
  async function dropW(ctx) { if (S.w) { const w = S.w; S.w = null; await ctx.play(w.hide()); } }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), gold = (s) => col(K.gold, s), gray = (s) => col(K.muted, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // caption tints: whole tokens, at most three tinted quantities in any caption; each beat clears every earlier entry first
  const TINT = { TR: K.pink, P: K.pink, MR: K.pink, D: K.pink, TC: K.teal, ATC: K.teal, MC: K.gold, S: K.gold };
  const paint = (ctx, ...names) => ctx.tint([...Object.keys(TINT).map((p) => [p, null]), ...names.map((p) => [p, TINT[p], 'text'])]);
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 1 }, o));
  const cardOf = (ctx, c, o = {}) => CH10.card(ctx.scene, c, Object.assign({ place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? Math.min(560, Math.floor(ctx.size.w / ctx.uiScale) - 24) : 640 }, o));
  const lab = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 16, color: K.muted, z: 22 }, o));
  const txt = (ctx, s, at, o = {}) => new Label(s, Object.assign({ at, size: sizeOf(ctx, 16, 13), color: K.muted, z: 22 }, o));
  // an instant version of an object's show(): the exact final state, nothing animated
  const now = (...anims) => { for (const a of anims) if (a && a.finish) a.finish(); };

  // ---------------------------------------------------------------- the tables (kit HUD tables)
  const hd = (c, s) => `\\textcolor{${c}}{\\mathrm{${s}}}`;
  const SCH = FIG.schedule();
  const ATC_VALUES = SCH.rows.map((r) => (r.q > 0 ? r.atc : NaN));
  const FARM = {
    q: { id: 'q', head: '\\mathrm{Q}', fmt: 'int' },
    tr: { id: 'tr', head: hd(K.pink, 'TR'), color: K.pink, values: FIG.TR },
    tc: { id: 'tc', head: hd(K.teal, 'TC'), color: K.teal, values: FIG.TC },
    atc: { id: 'atc', head: hd(K.teal, 'ATC'), color: K.teal, values: ATC_VALUES, fmt: 'cents' },
  };
  const MR_M = { id: 'mr', of: 'tr', head: hd(K.pink, 'MR'), color: K.pink };
  const MC_M = { id: 'mc', of: 'tc', head: hd(K.gold, 'MC'), color: K.gold };
  function mkTable(ctx, o) {
    const first = o.cols[0].id;
    const keys = o.keys || FIG.Q;
    const rows = keys.map((k) => {
      const cells = { [first]: k };
      for (const id of o.filled || []) cells[id] = o.cols.find((c) => c.id === id).values[FIG.Q.indexOf(k)];
      return { id: 'r' + k, cells };
    });
    return M.table(ctx.scene, { id: o.id || 'tbl', cols: o.cols, rows, marginal: o.marginal || [], window: o.window, start: o.start || 0,
      pager: !!o.pager, narrowCols: o.narrowCols, place: o.place || 'center', offset: o.offset, size: o.size });
  }
  const topSpot = (ctx, o = {}) => (ctx.narrow
    ? { place: 'top', offset: { top: (o.top ?? 50) * ctx.uiScale } }
    : { place: 'top', offset: { x: -(o.x ?? 170) * ctx.uiScale, top: (o.top ?? 24) * ctx.uiScale } });
  const beside = (ctx) => ({ place: ctx.narrow ? 'top' : 'right' });
  // a small note above a table column (stage px)
  const aboveTable = (tbl, ctx, text, colId, o = {}) => T(text, [0, 0], Object.assign({ size: ctx.narrow ? 13 : 15, color: K.muted, valign: 'bottom' }, o, {
    at: () => { const r = tbl.rect(), c = colId ? tbl.cell(tbl.rows()[0], colId) : null; return [c ? c.x + c.w / 2 : r.x + r.w / 2, r.y - 8 * ctx.uiScale]; },
  }));

  // ---------------------------------------------------------------- the farm's graph (single axes, the course's tomato farm)
  const firmAxes = (ctx) => M.axes(ctx.scene, Object.assign({ id: 'ax', box: FIG.BOX }, FIG.FIRM));
  // the price line's own label on a phone sits above its left end (the kit's label, at the right end, meets the curve labels there)
  const priceLine = (ctx, o = {}) => M.priceLine(S.ax, Object.assign({ p: 18, label: ctx.narrow ? false : '\\mathrm{P} = \\mathrm{MR} = \\mathrm{D}' }, o));
  // on a phone the line is named by our own label above its left end: the full name in the beat that names it, then just P (the kit's
  // label, at the right end, meets the MC curve there)
  const priceLab = (ctx, long) => (ctx.narrow ? new Label(long ? '\\mathrm{P} = \\mathrm{MR} = \\mathrm{D}' : '\\mathrm{P}', { at: S.ax.w([0.15, 18]), dy: -13 * ctx.uiScale, size: 14, color: K.pink, align: 'left', z: 22 }) : null);
  const eAt = () => S.ax.point('E', [5, 18], { name: 'E', nameDir: 'upleft' });
  // the farm's graph again after a table-only stretch: axes, MC (and ATC), the price line, optionally E, all in place at once
  function family(ctx, o = {}) {
    const rt = o.rt ?? 0.01;
    S.S = SCH;
    S.ax = firmAxes(ctx);
    S.mc = S.ax.curve('mc', { schedule: SCH });
    // the line is named 'P' here (the long name crosses MC once MC is drawn); on a phone the name sits above the line's left end
    S.pl = priceLine(ctx, { p: o.p ?? 18, label: ctx.narrow ? false : '\\mathrm{P}' });
    S.plLab = priceLab(ctx, false);
    const list = [S.ax.show({ runTime: rt }), S.mc.show({ runTime: rt }), S.pl.show({ runTime: rt })];
    if (S.plLab) list.push(FadeIn(S.plLab, { runTime: rt }));
    if (o.atc) { S.atc = S.ax.curve('atc', Object.assign({ schedule: SCH }, ctx.narrow ? {} : { labelAt: 1.6, labelDir: 0 })); list.push(S.atc.show({ runTime: rt })); }
    if (o.E) { S.E = eAt(); list.push(S.E.show()); }
    if (o.C) { S.C = S.ax.point('C', [4, 14], { name: 'C', nameDir: 'down' }); list.push(S.C.show()); }
    if (o.instant) now(...list);
    return list;
  }


  // ================================================================== the hook: many farms, one price
  beat('farms', {
    learn: 'Hundreds of farms grow the same organic tomatoes and sell them to the same grocery chains. The going price is $18 a bushel.',
    teach: 'Meet hundreds of tomato farms.',
    ask: 'Who sells these tomatoes, and what do they get for a bushel?',
    answer: 'Hundreds of farms, all selling the same organic tomatoes to the same grocery chains, at the going price of $18 a bushel.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.farms = FIG.farms(ctx);
    camNow(ctx, [-0.3, 0.1, 10.3, ctx.narrow ? 6.2 : 5.5]);
    await ctx.play(S.farms.show());
  });

  const HOOK = [{ id: 'p16', text: '$16 a bushel' }, { id: 'p14', text: '$14 a bushel' }, { id: 'p10', text: '$10 a bushel' }];
  beat('hook-guess', {
    learn: 'Crop prices go up and down. If the price slid lower, how low could it go before this farm\'s profit is gone?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How low can the price fall before the farm\'s profit is gone?',
    answer: 'Held until the end of the lesson: $14, the lowest point of the farm\'s average total cost. Above $14 the farm can still find an output that earns a profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.slide = FIG.slide(ctx);
    const w = (S.hookW = options(ctx, HOOK, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, [-0.3, 0.1, 10.3, ctx.narrow ? 6.2 : 5.5], { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), S.slide.show()]));
    S.hook = await ctx.ask(w, { default: 'p14' });
    say(ctx, 'Saved. We\'ll find the exact price on the farm\'s own graph, and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  beat('one-of-many', {
    learn: 'Each farm sells a tiny share of identical tomatoes: a price taker. Farms can also start or quit freely. Together: perfect competition.',
    teach: 'Notice how small one farm\'s share is.',
    ask: 'How big is one farm\'s share of the market, and what does that make it?',
    answer: 'Tiny: one farm among hundreds, selling tomatoes identical to the rest, so it is a price taker. Farms can also start or quit freely. Together: perfect competition.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.dots = FIG.dots(ctx);
    camNow(ctx, [-0.3, 0.2, 10.3, ctx.narrow ? 7.0 : 5.9]);
    await ctx.play(S.dots.show());
  });

  // ================================================================== the market: demand, supply, the price
  const mkt = () => S.fm.market;
  // the market and the farm's graph together. Side by side on a wide screen (the kit's layout). On a phone they stack with our own
  // wider gap, so the market's quantity title and the farm's dollar title each have a row of their own (the kit's stack drops the farm's
  // title and lets the market's land on the farm's top rows); both get a taller dollar window ($0 to $30) so the farm's labels stay low.
  function pairOf(ctx) {
    if (!ctx.narrow) return M.firmMarket(ctx.scene, { market: FIG.MARKET, firm: FIG.FIRM });
    const mk = Object.assign({}, FIG.MARKET, { c: [0, 40] }), fm = Object.assign({}, FIG.FIRM, { c: [0, 30], cTicks: [6, 12, 18] });
    const market = M.axes(ctx.scene, Object.assign({ id: 'market' }, mk, { box: [0, 11.6, 10, 18.6] }));
    const firm = M.axes(ctx.scene, Object.assign({ id: 'firm' }, fm, { box: [0, 0, 10, 6] }));
    const F = { layout: 'stack', market, firm };
    Object.defineProperty(F, 'mobs', { get: () => [...market.mobs, ...firm.mobs], enumerable: true });
    F.show = (so = {}) => AnimGroup([market.show(so), firm.show(so)]);
    F.hide = () => AnimGroup([market.hide(), firm.hide()]);
    F.region = (pad = 0.6) => { const a = market.region(pad), b = firm.region(pad); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; };
    F.priceLine = (o) => M.priceLine(F, o);
    return F;
  }
  beat('market-d', {
    learn: 'First, all buyers together. The market demand curve D shows how many bushels buyers want at each price: more when tomatoes are cheaper.',
    teach: 'Read the market\'s demand curve D.',
    ask: 'What does the market demand curve show?',
    answer: 'How many bushels all buyers want at each price: more when the price is lower, fewer when it is higher. It slopes down.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    // on a phone the market sits above the farm's graph (see pairOf)
    S.fm = pairOf(ctx);
    S.Dl = FIG.D();
    S.dC = mkt().curve((q) => S.Dl.at(q), { from: 1, to: 9, color: K.text, label: '\\mathrm{D}' });
    // each tag is two labels (size 14 or more). Wide: the pricey tag sits above-right of its dot and the cheap one below-left. On a phone
    // the picture is small, so the pricey dot moves left and its tag starts at the axis, above the line.
    const pq = ctx.narrow ? 1.8 : 3, sz = sizeOf(ctx, 16, 14), u = ctx.uiScale, h = sz * 1.3 * u;
    const tg = (a, b, at, dx, dyA, dyB, align) => [a, b].map((t, k) => new Label(`\\text{${t}}`, { at, dx, dy: k ? dyB : dyA, size: sz, color: K.muted, align, z: 22 }));
    S.dTags = [...(ctx.narrow ? tg('pricey:', 'fewer bushels', mkt().w([0.3, S.Dl.at(pq)]), 0, -1.9 * h, -0.8 * h, 'left')
      : tg('pricey:', 'fewer bushels', mkt().w([pq, S.Dl.at(pq)]), 10 * u, -1.9 * h, -0.8 * h, 'left')),
      ...tg('cheap:', 'more bushels', mkt().w([7.6, S.Dl.at(7.6)]), 6 * u, 0.7 * h, 1.75 * h, 'right')];
    S.dDots = mkt().dots([[pq, S.Dl.at(pq)], [7.6, S.Dl.at(7.6)]], { color: K.text });
    camNow(ctx, S.fm.market.region(0.6), {});
    await ctx.play(S.fm.market.show({ runTime: 0.9 }));
    await ctx.play(S.dC.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.dDots.show(), ...S.dTags.map((t) => FadeIn(t, { runTime: 0.6 }))]));
  });

  beat('market-s', {
    learn: 'The supply curve S shows how many bushels all farms offer at each price: more when it pays more. Where S meets D, the market price: $18.',
    teach: 'Find where supply meets demand.',
    ask: 'What does the supply curve show, and what is the market price?',
    answer: 'How many bushels all farms together offer at each price: more at a higher price. Where supply meets demand, buyers and sellers agree on the market price, $18.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.Sl = FIG.SUP();
    S.sC = mkt().curve((q) => S.Sl.at(q), { from: 2, to: 2 + 6 * 14 / 16, color: K.gold, label: '\\mathrm{S}' });
    S.mDot = mkt().point('m', [5, 18], { color: K.text });
    S.mLine = mkt().hline(18, { to: 5 });
    S.mTag = new Label(pink('\\$18'), { at: mkt().w([0, 18]), dx: -24 * ctx.uiScale, size: sizeOf(ctx, 18, 15), z: 22 });
    await ctx.play(S.sC.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.mDot.show(), S.mLine.show({ runTime: 0.8 })]));
    await ctx.play(Write(S.mTag, { runTime: 0.6 }));
  });

  // ================================================================== a price taker's demand
  const ASK = [{ id: 'none', text: 'It sells no bushels at all' }, { id: 'fewer', text: 'It sells a few bushels fewer' }, { id: 'same', text: 'It sells just as many' }];
  const ASK_SAY = {
    none: ['Right: identical tomatoes cost $18 at any other farm, so at $19 every buyer goes elsewhere.', 'At $19 it sells none.'],
    fewer: ['A few fewer is how a store with loyal shoppers fares. These tomatoes are identical and $18 next door, so it sells none.', 'It sells none: buyers go elsewhere.'],
    same: ['Buyers aren\'t stuck with this farm. The same tomatoes sell for $18 at hundreds of others, so at $19 it sells none.', 'It sells none: buyers go elsewhere.'],
  };
  beat('ask-19', {
    learn: 'Our farm can\'t move that $18. But what if it simply asked $19 a bushel? How many bushels would it sell?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What happens if one farm asks $19 when the market price is $18?',
    answer: 'It sells nothing: buyers get identical tomatoes for $18 from other farms.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.ask = FIG.askFarm(ctx);
    const w = (S.w = options(ctx, ASK, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, S.fm.region(0.6), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(S.ask.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    S.ask19 = g;
    const sy = ASK_SAY[g] || ASK_SAY.none;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('none'));
  });

  beat('ask-17', {
    learn: 'And asking $17 is pointless: the farm can already sell every bushel it grows at $18. It would just give up $1 on each.',
    teach: 'Why would the farm never ask $17?',
    ask: 'Why would the farm never ask $17?',
    answer: 'It can already sell every bushel it grows at $18, so a lower price only gives up $1 on each bushel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await dropW(ctx);
    ctx.say();
    S.ask17 = FIG.tag(ctx, '\\text{asks }\\$17\\,?', K.muted, [4.7, 4.3], [4.7, 2.5]);
    S.ask17m = [...S.ask17.mobs, S.ask17.strike];
    await ctx.play(FadeOut(S.ask.t.mobs, { runTime: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(S.ask17.box, { runTime: 0.5 }), FadeIn(S.ask17.stem, { runTime: 0.4 }), FadeIn(S.ask17.lab, { runTime: 0.5 })]));
    await ctx.play(FadeIn(S.ask17.strike, { runTime: 0.6 }));
  });

  beat('firm-demand', {
    learn: 'This farm\'s demand is flat at $18: any amount sells at $18, none above. That is called perfectly elastic.',
    teach: 'Compare the market and the farm.',
    ask: 'What does the demand for one farm\'s tomatoes look like?',
    answer: 'A flat line at $18: the farm can sell any amount at $18 and none above it. A demand curve that flat is called perfectly elastic.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([...S.ask.mobs, ...S.ask17m], 0.5));
    S.pf = S.fm.priceLine({ p: 18, label: false });
    S.dLab = new Label('\\mathrm{D}', { at: S.fm.firm.w([7.45, 18]), dy: -14 * ctx.uiScale, size: sizeOf(ctx, 20, 16), color: K.pink, align: 'right', z: 22 });
    S.none = txt(ctx, '\\text{none sold above}', S.fm.firm.w([0.3, 20.6]), { align: 'left' });
    await ctx.play(cam(ctx, S.fm.region(0.6), {}, 0.6));
    await ctx.play(S.fm.firm.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.pf.show({ runTime: 1 }), Succession([E.Wait(0.6), Write(S.dLab, { runTime: 0.5 })])]));
    await ctx.play(FadeIn(S.none, { runTime: 0.5 }));
  });

  const L_MR1 = `${pink('\\mathrm{MR}')} = \\dfrac{\\Delta ${pink('\\mathrm{TR}')}}{\\Delta Q}`;
  const L_MR2 = `${pink('\\mathrm{MR}')} = \\dfrac{${pink('\\$18')}}{1} = ${pink('\\mathrm{P}')}`;
  beat('mr-equals-p', {
    learn: 'Each extra bushel sells for $18 and leaves the price alone, so it adds $18 to revenue. For a price taker, MR = P.',
    teach: 'Watch each bushel add the same $18.',
    ask: 'How much does each extra bushel add to a price taker\'s revenue?',
    answer: 'The price, $18: selling one more bushel doesn\'t change the price. So for a price taker, marginal revenue equals the price: MR = P.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'P');
    await wipe(ctx, 0.6);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.mrT = mkTable(ctx, Object.assign({ id: 'mrT', cols: [FARM.q, FARM.tr], marginal: [MR_M], filled: ['tr'], keys: [0, 1, 2, 3], window: ctx.narrow ? 3 : 4, pager: ctx.narrow }, topSpot(ctx, { x: 170, top: ctx.narrow ? 84 : 24 })));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.mrT.show());
    await ctx.play(S.mrT.arrows('mr').show({ lag: 0.2 }));
    await ctx.play(S.eqs.add(L_MR1, { id: 'm', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('m', L_MR2, { runTime: 1.3 }));
  });

  beat('three-names', {
    learn: 'Revenue per bushel, average revenue, is $18 too. So one flat line is the farm\'s price, its MR and its demand: P = MR = D.',
    teach: 'Read the three names on one line.',
    ask: 'What are the three names for the farm\'s flat line?',
    answer: 'Price, marginal revenue and demand: P = MR = D. Revenue per bushel, average revenue, is the same $18.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'P', 'MR', 'D');
    ctx.say();
    await ctx.play(fadeOf([...S.mrT.mobs, ...S.eqs.mobs], 0.5));
    S.S = SCH;
    S.ax = firmAxes(ctx);
    S.pl = priceLine(ctx, { p: 18 });
    S.plLab = priceLab(ctx, true);
    S.avg = txt(ctx, '\\text{also average revenue, }\\mathrm{TR}\\div Q', S.ax.w([7.45, 18]), { align: 'right', dy: 22 * ctx.uiScale });
    await ctx.play(cam(ctx, S.ax.region(0.6), {}, 0.6));
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.pl.show({ runTime: 1 }), ...(S.plLab ? [Write(S.plLab, { runTime: 0.6 })] : [])]));
    await ctx.play(FadeIn(S.avg, { runTime: 0.5 }));
  });

  // ================================================================== the farm's costs and P = MC
  const stepTable = (ctx, start, o = {}) => mkTable(ctx, Object.assign({ id: 'costT', cols: [FARM.q, FARM.tc], marginal: [MC_M], filled: ['tc'], start, pager: false }, beside(ctx), o));
  beat('cost-table', {
    learn: 'The farm\'s costs, from the profit lesson: $14 fixed, then each bushel adds the gold amount. The farm grows where MR = MC.',
    teach: 'Read each bushel\'s cost.',
    ask: 'How do the farm\'s costs grow, and where does it grow?',
    answer: 'Fixed cost is $14, then each bushel adds its marginal cost: $16, $6, $8, $12, $16, $20, $24. The farm grows where MR = MC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    ctx.say();
    await ctx.play(fadeOf([S.avg], 0.4));
    if (S.plLab) S.plLab.setContent('\\mathrm{P}');
    else { const pm = S.pl.mobs.find((m) => m.setContent); if (pm) pm.setContent('\\mathrm{P}'); }
    S.tbl = stepTable(ctx, 0, { window: ctx.narrow ? 3 : 4, pager: true });
    S.fixed = aboveTable(S.tbl, ctx, '$14 fixed', 'tc', { color: K.violet });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.tbl.inset(), 0.6));
    await ctx.play(AnimGroup([S.tbl.show(), FadeIn(S.fixed, { runTime: 0.6 })]));
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.15 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(fadeOf([S.fixed], 0.3));
    for (const r of ctx.narrow ? ['r3', 'r7'] : ['r7']) await ctx.play(S.tbl.scrollTo(r));
  });

  beat('mc-curve', {
    learn: 'Plotted halfway between quantities, MC falls at first, then climbs: the swoosh shape of a typical firm\'s marginal cost.',
    teach: 'Watch arrows become MC.',
    ask: 'What shape do the marginal cost arrows make on the graph?',
    answer: 'Each arrow drops to a gold point halfway between its quantities: (0.5, $16), (1.5, $6), (2.5, $8), (3.5, $12), (4.5, $16), (5.5, $20), (6.5, $24). The curve dips, then climbs: a swoosh.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    ctx.say();
    await ctx.play(fadeOf(S.tbl.mobs, 0.5));
    S.tbl = stepTable(ctx, 0, { window: ctx.narrow ? 3 : 4, pager: false });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.tbl.inset(), 0.6));
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.arrows('mc').show({ lag: 0.05 }));
    const win = ctx.narrow ? [0, 2, 4] : [0, 3];
    for (let k = 0; k < FIG.Q.length - 1; k++) {
      const first = win.filter((w) => w <= k).pop();
      if (win.includes(k) && k > 0) await ctx.play(S.tbl.scrollTo('r' + (k + 1)));
      else if (k === 0 && first === 0) await ctx.play(S.tbl.scrollTo('r1'));
      await ctx.play(S.tbl.dropArrow('mc', k, S.ax));
    }
    S.mc = S.ax.curve('mc', { schedule: SCH });
    await ctx.play(S.mc.show({ runTime: 1.2 }));
  });

  const Q_RIGHT = 'Right: bushels 1 to 5 each cost less than $18 to grow; the 6th costs $20. Grow 5, at E, where MC crosses the price line.';
  beat('q-guess', {
    learn: 'Drag the yellow line to the number of bushels the farm should grow when it sells every bushel at $18.',
    teach: 'Drag the yellow line to the best output.',
    ask: 'How many bushels should the farm grow at $18, and where is that on the graph?',
    answer: '5 bushels, at E, where the MC curve crosses the price line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([...S.tbl.mobs, ...S.tbl.dropped('marginal:mc').mobs], 0.5));
    S.cur = M.cursor(S.ax, { id: 'q', guess: true, q: 1, snap: 0.25, range: [0.5, 6.5], schedule: SCH, marks: ['mc'],
      readout: [{ id: 'mc', tex: '\\mathrm{MC}', value: 'mc', fmt: 'money' }] });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.cur.inset(), 0.6));
    await ctx.play(S.cur.show());
    const q = await ctx.ask(S.cur, { default: 5 });
    S.qGuess = q;
    say(ctx, Math.abs(q - 5) <= 0.5 ? Q_RIGHT : q < 5
      ? 'Stopping there leaves profit behind: every bushel up to the 5th costs less than $18. Grow 5, at E.'
      : 'Past 5 bushels each extra one costs more than the $18 it brings in: the 6th adds $20. Grow 5, at E.', 'Grow 5 bushels, at E.');
    await ctx.play(S.cur.reveal(5, ctx.narrow ? { tol: 0.5 } : { tol: 0.5, label: '5' }));
    S.E = eAt();
    await ctx.play(S.E.show());
  });

  // ================================================================== P = MC: the rule, and the rising crossing
  const L_PMC1 = `${pink('\\mathrm{MR}')} = ${gold('\\mathrm{MC}')}`;
  const L_PMC2 = `${pink('\\mathrm{P}')} = ${gold('\\mathrm{MC}')}`;
  const PMC = { name: 'Price taker\'s output rule', text: 'A price taker maximizes profit by producing where the market price equals marginal cost: P = MC.' };
  beat('pmc-rule', {
    learn: 'Every firm stops where MR = MC. A price taker\'s MR is the price, so its rule is simpler: produce where P = MC.',
    teach: 'Watch MR turn into P.',
    ask: 'What is the optimal output rule for a price taker?',
    answer: 'Produce where the market price equals marginal cost: P = MC. Every firm uses MR = MC, and for a price taker MR is just the price.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'P', 'MC');
    ctx.say();
    await ctx.play(S.cur.hide());
    S.eqs = eqsOf(ctx);
    S.card = cardOf(ctx, PMC, { place: 'bottom' });
    await ctx.play(cam(ctx, S.ax.region(0.6), ins(S.eqs.inset(), S.card.inset()), 0.6));
    await ctx.play(S.eqs.add(L_PMC1, { id: 'r', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('r', L_PMC2, { runTime: 1.2 }));
    await ctx.play(S.card.show({ runTime: 0.8 }));
  });

  beat('rises-through', {
    learn: 'Each bushel up to the 5th adds profit; from the 6th on, each loses some. Best output: where MC climbs past the price.',
    teach: 'Watch each bushel\'s gain change sign.',
    ask: 'Which bushels add profit at $18, and where is the best output?',
    answer: 'Each bushel\'s gain is $18 minus its MC: +$2, +$12, +$10, +$6, +$2 for the first five, then −$2 and −$6. The best output is where MC rises through the price.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    ctx.say();
    await ctx.play(fadeOf([...S.eqs.mobs, ...S.card.mobs], 0.5));
    S.sw = M.cursor(S.ax, { id: 'sw', q: 0.5, snap: 0, range: [0.5, 6.5], schedule: SCH, marks: ['mc'] });
    S.gains = SCH.steps.map((st, i) => new Label(M.fmtTex(18 - st.mc, { kind: 'money', sign: true }), { at: S.ax.w([st.at, ctx.narrow ? (i % 2 ? 2 : 4) : 2]), size: sizeOf(ctx, 17, ctx.uiScale > 1 ? 12 : 14), color: 18 - st.mc > 0 ? K.text : K.muted, z: 22 }));
    await ctx.play(cam(ctx, S.ax.region(0.6), S.sw.inset(), 0.6));
    await ctx.play(S.sw.show());
    for (let i = 0; i < S.gains.length; i++) {
      await ctx.play(S.sw.toQ(SCH.steps[i].at, { runTime: 0.45 }));
      await ctx.play(FadeIn(S.gains[i], { runTime: 0.25 }));
    }
    S.sw.lock();
    await ctx.play(S.sw.hide());
  });

  // each question starts its own line, and "P = MC" is one unbreakable piece (a left-aligned formula array keeps the rows apart)
  const TWO = { name: 'Two questions', text: '$\\begin{array}{l}\\text{1. Grow at all?}\\\\ \\text{Not answered yet.}\\\\[0.7em] \\text{2. How much?}\\\\ \\text{Where }\\mathrm{P} = \\mathrm{MC}\\text{. Answered.}\\end{array}$' };
  beat('two-steps', {
    learn: 'P = MC answers how much to grow. But first, an either-or: grow at all? The next lesson answers it. First, when does it make a profit?',
    teach: 'Ask the first question: grow at all?',
    ask: 'What must a firm decide before it decides how much to grow?',
    answer: 'Whether to grow at all. P = MC only answers how much; the next lesson answers whether to grow at all. This lesson finds when the farm makes a profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'P', 'MC');
    ctx.say();
    await ctx.play(fadeOf([...S.sw.mobs, ...S.gains], 0.5));
    S.card = cardOf(ctx, TWO);
    await ctx.play(cam(ctx, S.ax.region(0.6), S.card.inset(), 0.6));
    await ctx.play(S.card.show({ runTime: 0.8 }));
  });

  const ECON = { name: 'Economic profit', text: 'Profit here counts every cost, implicit ones too: what the farmers\' own time and land could earn elsewhere.' };
  beat('econ-profit', {
    learn: 'Profit here means economic profit: the costs include implicit ones, like what the farmers\' own time could earn elsewhere.',
    teach: 'Recall: all costs, implicit ones too.',
    ask: 'What does "profit" mean when the farm decides?',
    answer: 'Economic profit: revenue minus all costs, implicit ones included, like what the farmers\' own time and land could earn elsewhere.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'TC');
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = cardOf(ctx, ECON);
    await ctx.play(cam(ctx, S.ax.region(0.6), S.card.inset(), 0.6));
    await ctx.play(S.card.show({ runTime: 0.8 }));
  });

  // ================================================================== average total cost and the price test
  const L_ATC1 = `${teal('\\mathrm{ATC}')} = \\dfrac{${teal('\\mathrm{TC}')}}{Q}`;
  const L_ATC2 = `${teal('\\mathrm{ATC}')} = \\dfrac{${teal('\\$56')}}{4} = ${teal('\\$14')}`;
  beat('atc-table', {
    learn: 'To judge profit, use average total cost, ATC = TC/Q: the cost per bushel. At 4 bushels it\'s $56 ÷ 4 = $14.',
    teach: 'Find the cost per bushel at 4 bushels.',
    ask: 'What is the farm\'s cost per bushel at 4 bushels?',
    answer: 'Average total cost, ATC = TC/Q: $56 ÷ 4 = $14 a bushel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'ATC', 'TC');
    await wipe(ctx, 0.6);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.t1 = mkTable(ctx, Object.assign({ id: 'atcT', cols: [FARM.q, FARM.tc, FARM.atc], filled: ['tc', 'atc'], keys: [3, 4], window: 2 }, topSpot(ctx, { x: 170, top: ctx.narrow ? 84 : 24 })));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.t1.show());
    S.t1.highlight('r4');
    await ctx.play(S.eqs.add(L_ATC1, { id: 'a', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('a', L_ATC2, { runTime: 1.3 }));
  });

  beat('atc-curve', {
    learn: 'ATC is lowest at C: 4 bushels, $14 a bushel, the minimum-cost output. MC crosses ATC right there, at its bottom.',
    teach: 'Find the bottom of ATC, point C.',
    ask: 'Where is ATC lowest, and what does MC do there?',
    answer: 'At C: 4 bushels and $14 a bushel, the minimum-cost output. MC crosses ATC right there, at its bottom.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC', 'ATC');
    await wipe(ctx, 0.6);
    ctx.say();
    S.t2 = mkTable(ctx, Object.assign({ id: 'atcR', cols: [FARM.q, FARM.atc], filled: ['atc'], keys: [1, 2, 3, 4, 5, 6, 7], window: ctx.narrow ? 3 : 4, pager: false }, beside(ctx)));
    const list = family(ctx, { rt: 0.8 });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.t2.inset(), 0.6));
    await ctx.play(AnimGroup([...list, S.t2.show()]));
    const vis = ctx.narrow ? 3 : 4;
    for (let k = 0; k < 7; k++) {
      if (k > 0 && k % vis === 0) await ctx.play(S.t2.scrollTo('r' + (k + 1)));
      await ctx.play(S.t2.drop('r' + (k + 1), S.ax, { c: 'atc' }));
    }
    S.atc = S.ax.curve('atc', Object.assign({ schedule: SCH }, ctx.narrow ? {} : { labelAt: 1.6, labelDir: 0 }));
    await ctx.play(S.atc.show({ runTime: 1.2 }));
    await ctx.play(fadeOf([...S.t2.mobs, ...S.t2.dropped('atc').mobs], 0.5));
    S.C = S.ax.point('C', [4, 14], { name: 'C', nameDir: 'down' });
    // below and right of C, under both curves (on a phone in two short rows so it stays inside the axes)
    S.minTag = ctx.narrow ? [txt(ctx, '\\text{minimum-cost}', S.ax.w([4.6, 9.8]), { align: 'left', size: 14 }), txt(ctx, '\\text{output}', S.ax.w([4.6, 5.9]), { align: 'left', size: 14 })]
      : [txt(ctx, '\\text{minimum-cost output}', S.ax.w([4.4, 8.6]), { align: 'left' })];
    await ctx.play(cam(ctx, S.ax.region(0.6), {}, 0.5));
    await ctx.play(AnimGroup([S.C.show(), ...S.minTag.map((t) => FadeIn(t, { runTime: 0.6 }))]));
    await ctx.play(S.mc.flash());
  });

  const PG = [{ id: 'p4', text: '$4.00 a bushel' }, { id: 'p360', text: '$3.60 a bushel' }, { id: 'p18', text: '$18.00 a bushel' }];
  const PG_SAY = {
    p360: ['Right: each bushel sells for $18 and costs $14.40 on average, so it earns $18 − $14.40 = $3.60.', 'Each bushel earns $3.60.'],
    p4: ['$14 is ATC\'s lowest point, at 4 bushels. The farm grows 5, where ATC is $14.40, so each bushel earns $3.60.', 'ATC at 5 bushels is $14.40: $3.60 a bushel.'],
    p18: ['$18 is what a bushel sells for, not what it earns. Take away its average cost, $14.40: $3.60 a bushel.', 'Subtract the $14.40 cost: $3.60 a bushel.'],
  };
  beat('profit-guess', {
    learn: 'At $18 the farm grows 5 bushels, and ATC there is $14.40. How much profit does it make on each bushel?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How much profit does the farm make on each bushel at $18?',
    answer: '$3.60: the price, $18, minus ATC at 5 bushels, $14.40.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'ATC');
    ctx.say();
    await ctx.play(fadeOf([S.minTag], 0.4));
    S.E = eAt();
    S.Z = S.ax.point('Z', [5, 14.4], { name: 'Z', nameDir: 'down' });
    S.zTag = new Label(teal('\\$14.40'), { at: S.ax.w([5, 14.4]), dx: 16 * ctx.uiScale, dy: 16 * ctx.uiScale, size: sizeOf(ctx, 17, 14), align: 'left', z: 22 });
    S.zQ = txt(ctx, '?', S.ax.w([5, 16.2]), { dx: 14 * ctx.uiScale, align: 'left', size: sizeOf(ctx, 22, 18) });
    const w = (S.w = options(ctx, PG, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, S.ax.region(0.6), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([S.E.show(), S.Z.show(), FadeIn(S.zTag, { runTime: 0.6 }), FadeIn(S.zQ, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p360' });
    S.pg = g;
    const sy = PG_SAY[g] || PG_SAY.p360;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('p360'));
    S.br = S.ax.brace(5, 14.4, 18, { label: '\\$3.60', color: K.text });
    await ctx.play(AnimGroup([fadeOf([S.zQ], 0.4), S.br.show({ runTime: 0.8 })]));
  });

  const L_PU1 = `\\dfrac{\\text{Profit}}{Q} = \\dfrac{${pink('\\mathrm{TR}')}}{Q} - \\dfrac{${teal('\\mathrm{TC}')}}{Q}`;
  const L_PU2 = `\\dfrac{\\text{Profit}}{Q} = ${pink('\\mathrm{P}')} - ${teal('\\mathrm{ATC}')}`;
  beat('per-unit', {
    learn: 'Why that works: divide profit by Q. TR/Q is the price and TC/Q is ATC, so profit per bushel is P − ATC.',
    teach: 'Watch profit become P − ATC.',
    ask: 'Why is profit per bushel the price minus ATC?',
    answer: 'Profit is TR − TC. Divide by Q: TR/Q is the price and TC/Q is ATC, so profit per bushel is P − ATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'P', 'ATC');
    ctx.say();
    await dropW(ctx);
    S.eqs = eqsOf(ctx);
    await ctx.play(cam(ctx, S.ax.region(0.6), S.eqs.inset(), 0.6));
    await ctx.play(S.eqs.add(L_PU1, { id: 'u', runTime: 0.7 }).anim);
    await ctx.play(S.eqs.replace('u', L_PU2, { runTime: 1.3 }));
  });

  // ================================================================== move the price and watch profit per bushel
  const PD_KEYS = ['profit', 'zero', 'loss'];
  const PD_DONE = 'The gap closes at exactly $14, ATC\'s lowest point C. Above $14 each bushel earns a profit; below it, each loses money.';
  beat('price-drag', {
    learn: 'Drag the pink price line up and down. The farm follows P = MC. Find a price with a profit, one with none, and one with a loss.',
    teach: 'Drag the pink line on the price axis.',
    ask: 'What happens to profit per bushel as the price moves, and where does it run out?',
    answer: 'The farm follows P = MC, and profit per bushel is P − ATC. Above $14 it is positive, at $14 it is zero, below $14 it is a loss: profit runs out at ATC\'s lowest point, C.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'P', 'MC');
    ctx.say();
    await dropW(ctx);
    await ctx.play(fadeOf([...S.eqs.mobs, ...S.br.mobs, ...S.E.mobs, ...S.Z.mobs, S.zTag, S.zQ, S.C.mobs, S.pl.mobs, S.plLab], 0.5));
    S.pd = M.priceLine(S.ax, { id: 'p', p: 18, drag: true, range: [12, 24], snap: 0.25, schedule: SCH, label: ctx.narrow ? false : '\\mathrm{P}' });
    // on a phone the kit's label (right end) meets MC, so the name rides above the line's left end
    S.pdLab = ctx.narrow ? new Label('\\mathrm{P}', { at: () => S.ax.w([0.15, S.pd.p()]), dy: -13 * ctx.uiScale, size: 14, color: K.pink, align: 'left', z: 22 }) : null;
    const q = () => S.pd.optimumQ(), atc = () => SCH.at('atc', q()), gap = () => S.pd.p() - atc();
    S.vl = S.ax.vline(() => q(), { to: () => S.pd.p() });
    S.dm = S.ax.point('dm', S.pd.optimum(), { color: K.text });
    S.da = S.ax.point('da', () => [q(), atc()], { color: K.text });
    S.brL = S.ax.brace(() => q(), () => Math.min(S.pd.p(), atc()), () => Math.max(S.pd.p(), atc()), { color: K.text, label: () => (Math.abs(gap()) < 0.005 ? '\\$0' : M.fmtTex(gap(), { kind: 'cents', sign: true })) });
    S.ro = CH10.readout(ctx.scene, [
      { id: 'p', tex: '\\mathrm{P}', value: () => M.fmtTex(S.pd.p(), { kind: 'cents' }), color: K.pink },
      { id: 'q', tex: 'Q', value: () => `${q().toFixed(2)}\\text{ bushels}` },
      { id: 'd', tex: '\\mathrm{P}-\\mathrm{ATC}', value: () => (Math.abs(gap()) < 0.005 ? '\\$0' : M.fmtTex(gap(), { kind: 'cents', sign: true })) },
    ], { size: ctx.narrow ? 16 : 20 });
    S.seen = { profit: false, zero: false, loss: false };
    const label = (k) => `${k === 'profit' ? 'profit' : k === 'zero' ? 'zero' : 'loss'} ${dotMark(S.seen[k])}`;
    const txtC = () => PD_KEYS.map(label).join('   ');
    S.counter = T(txtC(), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(cam(ctx, S.ax.region(0.6), ins(S.ro.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([S.pd.show({ runTime: 0.6 }), ...(S.pdLab ? [FadeIn(S.pdLab, { runTime: 0.5 })] : []), S.vl.show({ runTime: 0.6 }), S.dm.show(), S.da.show(), S.brL.show({ runTime: 0.6 }), S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const done = () => PD_KEYS.every((k) => S.seen[k]);
    let told = false;
    const update = () => {
      S.counter.setContent(txtC());
      Object.assign(ctx.store, { p: S.pd.p(), seen: Object.assign({}, S.seen) });
      if (done() && !told) { told = true; try { say(ctx, PD_DONE, 'Above $14: profit. Below: a loss.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    };
    S.pd.on('release', ({ p }) => {
      if (p >= 14.25) S.seen.profit = true;
      else if (Math.abs(p - 14) < 0.25) S.seen.zero = true;
      else if (p <= 13.75) S.seen.loss = true;
      update();
    });
    if (ctx.rebuilding) {
      if (ctx.store.seen) S.seen = Object.assign({}, ctx.store.seen);
      if (ctx.store.p !== undefined) S.pd.setP(ctx.store.p);
      S.counter.setContent(txtC());
      if (done()) say(ctx, PD_DONE, 'Above $14: profit. Below: a loss.');
      S.pd.lock();
      return;
    }
    await ctx.explore({ done, progress: () => PD_KEYS.filter((k) => S.seen[k]).length });
    S.pd.lock();
    await moveOn(ctx);
  });

  const RULE = { name: 'Price and ATC', text: 'P > ATC: profit. P = ATC: the firm breaks even. P < ATC: a loss. So the farm can profit whenever the price is above its lowest ATC.' };
  beat('rule-card', {
    learn: 'So compare the price with ATC. Above it, profit; equal, break even; below, a loss. The lowest ATC is where profit runs out.',
    teach: 'Read the card.',
    ask: 'How does the farm tell whether it makes a profit?',
    answer: 'Compare the price with ATC: above it, profit; equal, break even; below, a loss. So the farm can profit whenever the price is above the lowest point of ATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'P', 'ATC');
    ctx.say();
    await ctx.play(fadeOf([...S.ro.mobs, S.counter], 0.5));
    S.card = cardOf(ctx, RULE);
    await ctx.play(cam(ctx, S.ax.region(0.6), S.card.inset(), 0.6));
    await ctx.play(S.card.show({ runTime: 0.8 }));
    await ctx.play(S.atc.flash());
  });

  const RESOLVE_SAY = {
    p14: 'Right: the price can slide to $14 before the profit is gone. There the farm grows 4 bushels and just breaks even.',
    p16: 'Not quite: at $16 the farm still profits. The price can slide to $14, where the farm grows 4 bushels and just breaks even.',
    p10: 'Too far: below $14 each bushel already loses money. The farm breaks even at $14, growing 4 bushels.',
  };
  beat('resolve', {
    learn: 'So the price can slide to $14 before the profit is gone. There the farm grows 4 bushels and just breaks even.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'How low can the price fall before the farm\'s profit is gone?',
    answer: '$14, the lowest point of ATC: there the farm grows 4 bushels and just breaks even. Above $14 it can profit; below, each bushel loses money.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([...S.card.mobs, ...S.vl.mobs, ...S.dm.mobs, ...S.da.mobs, ...S.brL.mobs], 0.5));
    const w = (S.hookW = options(ctx, HOOK, { place: 'top', layout: 'row', size: ctx.narrow ? 12 : 17 }));
    w.setDraft(S.hook); w.lock();
    const topPx = () => Math.round(Math.max(...HOOK.map((h) => { const r = w.rect(h.id); return r.y + r.h; })) + 14 * ctx.uiScale);
    await ctx.play(cam(ctx, S.ax.region(0.6), { top: topPx() }, 0.6));
    await ctx.play(w.show());
    await ctx.play(S.pd.toP(14, { runTime: 1.4 }));
    S.cLine = S.ax.hline(14, { to: 4 });
    // C and a line at 4 bushels come back, so the caption's "4 bushels" has something on screen
    S.C2 = S.ax.point('C2', [4, 14], { name: 'C', nameDir: 'down' });
    S.cV = S.ax.vline(4, { to: 14 });
    await ctx.play(AnimGroup([S.cLine.show({ runTime: 0.6 }), S.cV.show({ runTime: 0.6 }), S.C2.show()]));
    say(ctx, RESOLVE_SAY[S.hook] || RESOLVE_SAY.p14, 'Compare your guess with the blue answer.');
    await ctx.play(w.reveal('p14'));
  });

  // ================================================================== your turn: a firm at $7
  const YT_SAY_RIGHT = 'Right: 4 units, where MC climbs up through the $7 price line.';
  beat('your-turn', {
    learn: 'Your turn. This firm sells at $7. Drag the yellow line to the output that maximizes its profit.',
    teach: 'Drag the yellow line to the best output.',
    ask: 'At a price of $7, where does this firm maximize profit?',
    answer: 'At 4 units, where MC crosses the price line from below. The tempting answer is about 1 unit, where MC first touches $7 on its way down.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    await wipe(ctx, 0.6);
    ctx.say();
    S.Y = FIG.yourSchedule();
    S.ax = M.axes(ctx.scene, Object.assign({ id: 'ax', box: FIG.BOX }, FIG.YOURS));
    S.mcY = S.ax.curve('mc', { schedule: S.Y });
    S.atcY = S.ax.curve('atc', { schedule: S.Y });
    S.plY = M.priceLine(S.ax, { id: 'pt', p: 7, label: false });
    // on a phone the full name would sit under the check mark, so the line is named P above its left end, like the farm's graph
    S.plYL = ctx.narrow ? new Label('\\mathrm{P}', { at: S.ax.w([0.15, 7]), dy: -13 * ctx.uiScale, size: 14, color: K.pink, align: 'left', z: 22 })
      : new Label('\\mathrm{MR} = \\mathrm{P} = \\mathrm{D}', { at: S.ax.w([7.4, 7]), dy: 16 * ctx.uiScale, size: 17, color: K.pink, align: 'right', z: 22 });
    S.cur = M.cursor(S.ax, { id: 'q', guess: true, q: 6.5, snap: 0.25, range: [0.5, 7], schedule: S.Y, marks: ['mc'] });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.cur.inset(), 0.6));
    await ctx.play(S.ax.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.mcY.show({ runTime: 1 }), S.atcY.show({ runTime: 1 })]));
    await ctx.play(AnimGroup([S.plY.show({ runTime: 0.8 }), Write(S.plYL, { runTime: 0.5 })]));
    await ctx.play(S.cur.show());
    const q = await ctx.ask(S.cur, { default: 4 });
    S.ytq = q;
    say(ctx, Math.abs(q - 4) <= 0.5 ? YT_SAY_RIGHT : q <= 1.5
      ? 'MC does touch $7 there, but on its way down. Next beat: why that\'s the wrong crossing.'
      : 'The best output is where MC rises through the $7 line: 4 units, the blue line.', 'The best output is 4 units.');
    await ctx.play(S.cur.reveal(4, { tol: 0.5, markWrong: true }));
  });

  beat('your-turn-why', {
    learn: 'At 1 unit MC is falling. Every unit from there up to 4 costs under $7, so each adds profit. Stop where MC climbs past $7.',
    teach: 'Follow MC through both crossings.',
    ask: 'Why is the first place MC meets $7 the wrong output?',
    answer: 'There MC is falling: the next unit costs less than $7, so making it adds profit. Every unit up to 4 costs under $7; at 4, MC climbs to $7, and past it each unit costs more than it brings in.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    ctx.say();
    await ctx.play(S.cur.hide());
    S.sw2 = M.cursor(S.ax, { id: 'sw', q: 0.8, snap: 0, range: [0.5, 7], schedule: S.Y, marks: ['mc'], chip: (q) => (q >= 3.95 ? 'MC = $7' : 'next unit costs under $7') });
    await ctx.play(cam(ctx, S.ax.region(0.6), { top: Math.round(46 * ctx.uiScale) }, 0.6));
    await ctx.play(S.sw2.show());
    await ctx.play(S.sw2.toQ(4, { runTime: 2.6 }));
    S.sw2.lock();
  });

  beat('your-turn-even', {
    learn: 'And at 4 units, ATC is $7 too: the price just equals ATC. So this firm breaks even, with zero economic profit.',
    teach: 'Is the firm making a profit here?',
    ask: 'At 4 units, does this firm make a profit?',
    answer: 'No. At 4 units ATC is $7, the same as the price, so the firm breaks even: zero economic profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.sw2.hide());
    S.pe = S.ax.point('pe', [4, 7], { color: K.text });
    S.peTag = txt(ctx, '\\mathrm{P} = \\mathrm{ATC}', S.ax.w([4, 7]), { dy: 28 * ctx.uiScale, size: sizeOf(ctx, 17, 14) });
    await ctx.play(cam(ctx, S.ax.region(0.6), {}, 0.5));
    await ctx.play(AnimGroup([S.pe.show(), FadeIn(S.peTag, { runTime: 0.6 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A price taker faces a flat demand line at the market price: P = MR = D.',
    'So its best output is where P = MC, with MC rising through the price.',
    'Profit per unit is P − ATC: profit if P > ATC, break even if equal, a loss if below.',
    'Profit runs out where the price falls to the bottom of ATC.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'A price taker faces a flat demand line at the market price: P = MR = D. Its best output is where P = MC, with MC rising through the price. Profit per unit is P − ATC. Profit runs out where the price falls to the bottom of ATC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 640 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: the farm\'s whole profit drawn as a shape on the graph, and what it should do when the price drops to $10.',
    teach: 'Next: Graphing Perfect Competition',
    ask: 'What comes next?',
    answer: 'The next lesson draws the farm\'s whole profit as a shape on the graph, and asks what it should do when the price drops to $10.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const list = family(ctx, { rt: 0.8, atc: true, short: true });
    camNow(ctx, S.ax.region(0.6), {});
    await ctx.play(AnimGroup(list));
    await ctx.play(S.pl.toP(10, { runTime: 1.4 }));
    S.gap = txt(ctx, '?', S.ax.w([3, 12.3]), { size: sizeOf(ctx, 26, 20) });
    await ctx.play(FadeIn(S.gap, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Introduction to Perfect Competition', beats, tint: [] };
})(window);
