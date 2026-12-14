// "Profit Maximization": the opening quote, then the beats, written for someone meeting the idea for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (farm)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: pink the price, total revenue TR and marginal revenue MR (and the MR = P line), teal
// total cost TC, gold marginal cost MC (arrows, points, curve), violet the wheat field's fixed acres in the teaser. White profit,
// net gain, quantity and the point E; gray axes, notes and "?" cells. The learner's pick yellow, the truth blue; green and red
// only mean right and wrong (a red cross only on the your turn).
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line } = E;
  const FIG = root.FIG, K = FIG.K, M = root.MICRO;
  const S = {};
  const beats = [];
  // a caption's "$" pairs open and close a formula, so each dollar amount is set as a one-symbol formula: $18 becomes $\$18$
  const dl = (s) => (typeof s === 'string' ? s.replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (m, n) => `$\\char"24 ${n}$`) : s);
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
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), gold = (s) => col(K.gold, s), gray = (s) => col(K.muted, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // caption tints: whole tokens, at most three tinted quantities in any caption; each beat clears every earlier entry first
  const TINT = { TR: K.pink, P: K.pink, MR: K.pink, TC: K.teal, MC: K.gold };
  const paint = (ctx, ...names) => ctx.tint([...Object.keys(TINT).map((p) => [p, null]), ...names.map((p) => [p, TINT[p], 'text'])]);
  // the explore counter, just above the caption band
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
  const cardOf = (ctx, c, o = {}) => CH10.card(ctx.scene, c, Object.assign({ place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }, o));
  // a white pill label that follows a table cell (stage px), for the little notes around a table
  const aboveTable = (tbl, ctx, text, colId, o = {}) => T(text, [0, 0], Object.assign({ size: ctx.narrow ? 13 : 15, color: K.muted, valign: 'bottom' }, o, {
    at: () => { const r = tbl.rect(), c = colId ? tbl.cell('r0', colId) : null; return [c ? c.x + c.w / 2 : r.x + r.w / 2, r.y - 8 * ctx.uiScale]; },
  }));

  // ---------------------------------------------------------------- the tables (kit HUD tables)
  const hd = (c, s) => `\\textcolor{${c}}{\\mathrm{${s}}}`;
  const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
  const FARM = {
    q: { id: 'q', head: '\\mathrm{Q}', fmt: 'int' },
    tr: { id: 'tr', head: hd(K.pink, 'TR'), color: K.pink, values: FIG.TR },
    tc: { id: 'tc', head: hd(K.teal, 'TC'), color: K.teal, values: FIG.TC },
    profit: { id: 'profit', head: '\\text{Profit}', color: K.text, values: FIG.PROFIT },
  };
  // the marginal columns: heads (the names) appear only from the beat that names them, so they start empty
  const MR_M = (named) => ({ id: 'mr', of: 'tr', head: named ? hd(K.pink, 'MR') : '', color: K.pink });
  const MC_M = (named) => ({ id: 'mc', of: 'tc', head: named ? hd(K.gold, 'MC') : '', color: K.gold });
  const fullWin = (ctx) => (ctx.narrow ? 3 : 8);
  function mkTable(ctx, o) {
    const first = o.cols[0].id;
    const keys = o.keys || FIG.Q;
    const rows = keys.map((k, i) => {
      const cells = { [first]: k };
      for (const id of o.filled || []) cells[id] = o.cols.find((c) => c.id === id).values[i];
      return { id: (o.prefix || 'r') + k, cells };
    });
    return M.table(ctx.scene, { id: o.id || 'tbl', cols: o.cols, rows, marginal: o.marginal || [], window: o.window, start: o.start || 0,
      pager: !!o.pager, narrowCols: o.narrowCols, place: o.place || 'center', offset: o.offset, size: o.size });
  }
  // where the tables of the totals beats sit: at the top (the options band is below them), shifted left of the equation column
  const topSpot = (ctx, o = {}) => (ctx.narrow
    ? { place: 'top', offset: { top: (o.top ?? 50) * ctx.uiScale } }
    : { place: 'top', offset: { x: -(o.x ?? 170) * ctx.uiScale, top: (o.top ?? 24) * ctx.uiScale } });
  const beside = (ctx) => ({ place: ctx.narrow ? 'top' : 'right' });
  // a gray bracket at the right of a table from one row's middle to the next row's middle, with a gray label
  const bracket = (tbl, ctx, rowA, rowB, colId) => {
    const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 1.8, z: 44 });
    const ys = () => { const a = tbl.cell(rowA, colId), b = tbl.cell(rowB, colId), r = tbl.rect(); return a && b ? { x: r.x + r.w + 10 * ctx.uiScale, y0: a.y + a.h / 2, y1: b.y + b.h / 2 } : null; };
    m.addUpdater(() => { const g = ys(); m.pts = g ? [[g.x, g.y0], [g.x + 8, g.y0], [g.x + 8, g.y1], [g.x, g.y1]] : [[-9, -9], [-8, -9]]; });
    const q = T('?', [0, 0], { size: ctx.narrow ? 18 : 22, color: K.muted, align: 'left' });
    q.addUpdater(() => { const g = ys(); q.at = g ? [g.x + 16, (g.y0 + g.y1) / 2] : [-99, -99]; });
    return { mobs: [m, q] };
  };

  // ================================================================== the hook: a tomato farm
  beat('farm', {
    learn: 'A family tomato farm sells at the market price, $18 a bushel, and it can sell every bushel it grows.',
    teach: 'Meet the tomato farm and its price.',
    ask: 'What does the farm get for each bushel, and how many can it sell?',
    answer: '$18 a bushel, and as many bushels as it grows.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.farm = FIG.farm(ctx);
    camNow(ctx, [-0.3, 0.1, 10.3, 5.2]);
    await ctx.play(S.farm.show());
  });

  const HOOK = [{ id: 'all', text: 'Grow as many as it can sell' }, { id: 'even', text: 'Stop once revenue covers cost' }, { id: 'margin', text: 'Stop when one more costs over $18' }];
  beat('hook-guess', {
    learn: 'Growing more bushels brings in more money, but it costs more too. How should the farm decide when to stop?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How should the farm decide how many bushels to grow?',
    answer: 'Held until the end of the lesson: keep growing while the next bushel adds less to cost than its $18. That stops at 5 bushels with $18 of profit, the most.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, [-0.3, 0.1, 10.3, 5.2], { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'margin' });
    say(ctx, 'Saved. We\'ll find the farm\'s best output, then test your rule against it at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== the totals: revenue, cost, profit
  const L_TR1 = `${pink('\\mathrm{TR}')} = ${pink('P')} \\times Q`;
  const L_TR2 = `${pink('\\$54')} = ${pink('\\$18')} \\times 3`;
  beat('tr', {
    learn: 'Each bushel sells for $18, so total revenue, TR, is price times quantity: TR = P × Q. Three bushels bring in $54.',
    teach: 'Watch total revenue grow by $18 a bushel.',
    ask: 'How do we find the total revenue from the price and the number of bushels?',
    answer: 'Multiply: TR = P × Q. Each bushel sells for $18, so 3 bushels bring in 3 × $18 = $54.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'TR', 'P');
    await wipe(ctx);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.tbl = mkTable(ctx, Object.assign({ cols: [FARM.q, FARM.tr], window: fullWin(ctx), start: ctx.narrow ? 1 : 0, pager: ctx.narrow }, topSpot(ctx)));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.tbl.show());
    await ctx.play(S.tbl.fillCol('tr', { lag: 0.18 }));
    await ctx.play(S.eqs.add(L_TR1, { id: 'e', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('e', L_TR2, { runTime: 1.2 }));
  });

  beat('tc', {
    learn: 'Growing costs money too. Total cost, TC, is already $14 at zero bushels and climbs to $116 at 7. A later lesson looks inside it.',
    teach: 'Watch the total cost column fill.',
    ask: 'What does it cost the farm to grow tomatoes?',
    answer: 'Total cost, TC, starts at $14 with no bushels at all and climbs to $116 at 7 bushels.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'TC');
    ctx.say();
    await ctx.play(S.eqs.clear());
    await ctx.play(S.tbl.addCol(FARM.tc));
    if (ctx.narrow) await ctx.play(S.tbl.scrollTo('r1'));
    await ctx.play(S.tbl.fillCol('tc', { lag: 0.18 }));
    if (ctx.narrow) await ctx.play(S.tbl.scrollTo('r7'));
  });

  beat('economic', {
    learn: 'As with the restaurant, these costs count what the family gives up, not only what it pays. So every profit here is economic profit.',
    teach: 'Note that these costs include implicit costs.',
    ask: 'Do these costs count only what the farm pays out?',
    answer: 'No. As with the restaurant, they include implicit costs, what the family gives up by using its resources here, so every profit in the table is economic profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.note = aboveTable(S.tbl, ctx, 'includes implicit costs', 'tc');
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
    await ctx.play(Indicate(S.note, { runTime: 0.8 }));
  });

  const MAX = [{ id: 'q2', text: '2 bushels' }, { id: 'q5', text: '5 bushels' }, { id: 'q7', text: '7 bushels' }];
  const MAX_SAY = {
    q5: ['Right: at 5 bushels, $90 − $72 = $18, the biggest gap between revenue and cost.', 'Right: 5 bushels, $18 of profit.'],
    q7: ['7 brings in the most revenue, $126, but costs $116: profit $10. At 5 bushels it\'s $90 − $72 = $18.', 'Profit is $10 at 7; the peak is 5.'],
    q2: ['At 2 bushels revenue just covers cost: $36 − $36 = $0. Profit keeps growing until 5 bushels: $18.', 'Profit is $0 at 2; the peak is 5.'],
  };
  beat('max-guess', {
    learn: 'Profit is TR minus TC. Compare the two columns row by row. At which output is the farm\'s profit the largest?',
    teach: 'Tap one of the three boxes below.',
    ask: 'At which output is the farm\'s profit the largest?',
    answer: '5 bushels: TR $90 − TC $72 = $18, the biggest gap between revenue and cost.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'TR', 'TC');
    ctx.say();
    await ctx.play(fadeOf([S.note], 0.4));
    await ctx.play(S.tbl.addCol(FARM.profit));
    S.note = aboveTable(S.tbl, ctx, 'Profit = TR − TC', ctx.narrow ? null : 'profit');
    await ctx.play(FadeIn(S.note, { runTime: 0.5 }));
    const w = (S.maxW = options(ctx, MAX, { layout: 'row' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'q5' });
    const sy = MAX_SAY[g] || MAX_SAY.q5;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('q5'));
  });

  beat('profit-col', {
    learn: 'Profit climbs from −$14 to a peak of $18 at 5 bushels, then falls to $10 by 7. Growing more isn\'t always better.',
    teach: 'Find the peak of the profit column.',
    ask: 'What happens to profit as the farm grows more bushels?',
    answer: 'It climbs from −$14 to a peak of $18 at 5 bushels, then falls to $10 by 7: growing more is not always better.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.maxW.hide(), fadeOf([S.note], 0.4)]));
    S.eqs = eqsOf(ctx);
    if (ctx.narrow) {
      // a phone shows three columns: the table keeps Q and Profit, and the equation line carries TR and TC
      await ctx.play(fadeOf(S.tbl.mobs, 0.4));
      S.tbl = mkTable(ctx, Object.assign({ cols: [FARM.q, FARM.profit], window: 3, start: 3, pager: true }, topSpot(ctx)));
      await ctx.play(S.tbl.show());
    }
    await ctx.play(S.tbl.fillCol('profit', { lag: 0.18 }));
    S.tbl.highlight('r5');
    await ctx.play(S.eqs.add(`\\text{Profit} = ${pink('\\mathrm{TR}')} - ${teal('\\mathrm{TC}')}`, { id: 'p', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('p', `\\$18 = ${pink('\\$90')} - ${teal('\\$72')}`, { runTime: 1.2 }));
  });

  // ================================================================== thinking one bushel at a time
  beat('need-shortcut', {
    learn: 'We found the peak by totaling every row. But a farmer adds bushels one at a time. Can we decide bushel by bushel instead?',
    teach: 'Ask how to decide one bushel at a time.',
    ask: 'Do we have to total every row to find the best output?',
    answer: 'The totals found the peak, but a farmer adds bushels one at a time. The next beats decide bushel by bushel instead.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    S.tbl.highlight(null);
    const rowB = ctx.narrow ? 'r3' : 'r3';
    S.br = bracket(S.tbl, ctx, 'r2', rowB, 'profit');
    if (ctx.narrow) await ctx.play(S.tbl.scrollTo('r3'));
    await ctx.play(FadeIn(S.br.mobs, { runTime: 0.6 }));
  });

  // the two rows of the farm's table the next beats look at (the 2nd and 3rd bushel), as one table or, on a phone, two stacked
  function miniSet(ctx, named, start = 2, place = 'center') {
    const fill = ['tr', 'tc'];
    if (!ctx.narrow) {
      const t = mkTable(ctx, { id: 'mini', cols: [FARM.q, FARM.tr, FARM.tc], marginal: [MR_M(named), MC_M(named)], filled: fill, window: 2, start, place, offset: place === 'top' ? { top: 24 * ctx.uiScale } : undefined });
      return { tables: [t], mr: t, mc: t };
    }
    const a = mkTable(ctx, { id: 'miniR', cols: [FARM.q, FARM.tr], marginal: [MR_M(named)], filled: ['tr'], window: 2, start, place: 'top', offset: { top: 20 * ctx.uiScale } });
    const b = mkTable(ctx, { id: 'miniC', cols: [FARM.q, FARM.tc], marginal: [MC_M(named)], filled: ['tc'], window: 2, start, place: 'top', offset: { top: () => a.inset().top + 6 * ctx.uiScale } });
    return { tables: [a, b], mr: a, mc: b };
  }
  const setIns = (set) => ins(...set.tables.map((t) => t.inset()));
  // the net gain of the 3rd bushel, "+$10", just right of the two arrows' table
  const netLabel = (set, ctx, text, color) => {
    const t = set.tables[set.tables.length - 1];
    const l = T(text, [0, 0], { size: ctx.narrow ? 18 : 22, color, align: 'left' });
    l.addUpdater(() => { const r = t.rect(), c = t.cell('r3', 'q'); l.at = c ? [r.x + r.w + 14 * ctx.uiScale, c.y] : [-99, -99]; });
    return l;
  };

  beat('marginal', {
    learn: 'Going from 2 bushels to 3 adds $18 of revenue and $8 of cost. What one more unit changes is called marginal: it happens at the edge.',
    teach: 'Compare the two arrows.',
    ask: 'What does one more bushel add to revenue, and what does it add to cost?',
    answer: 'Going from 2 to 3 bushels adds $18 of revenue and $8 of cost. What one more unit changes is called marginal.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.mini = miniSet(ctx, false);
    camNow(ctx, FIG.BOX, {});
    await ctx.play(AnimGroup(S.mini.tables.map((t) => t.show())));
    await ctx.play(AnimGroup([S.mini.mr.arrows('mr').show(), S.mini.mc.arrows('mc').show()]));
  });

  const PRINCIPLE = { name: 'principle of marginal analysis', text: 'Keep doing something as long as one more unit of it adds more benefit than cost. Stop where the marginal benefit equals the marginal cost.' };
  beat('principle', {
    learn: 'The 3rd bushel brings in $10 more than it costs, so grow it. Do anything while its extra benefit beats its extra cost.',
    teach: 'Read the card: marginal analysis.',
    ask: 'Is the 3rd bushel worth growing, and what is the general rule?',
    answer: 'Yes: it brings in $18 and costs $8, so it adds $10. The principle of marginal analysis: keep doing something while its extra benefit beats its extra cost.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.net = netLabel(S.mini, ctx, '+$10', K.text);
    await ctx.play(FadeIn(S.net, { runTime: 0.6 }));
    const c = (S.card = cardOf(ctx, PRINCIPLE, { place: ctx.narrow ? 'bottom' : 'bottom' }));
    await ctx.play(c.show({ runTime: 0.8 }));
  });

  // ================================================================== marginal revenue
  const L_MR1 = `${pink('\\mathrm{MR}')} = \\dfrac{\\Delta ${pink('\\mathrm{TR}')}}{\\Delta Q}`;
  const L_MR2 = `${pink('\\mathrm{MR}')} = \\dfrac{${pink('\\$54')} - ${pink('\\$36')}}{3 - 2} = ${pink('\\$18')}`;
  beat('mr', {
    learn: 'Marginal revenue, MR, is the extra revenue from one more bushel: MR = ΔTR/ΔQ, where Δ means "change in". Here it\'s always $18.',
    teach: 'Read the marginal revenue arrows.',
    ask: 'What is marginal revenue, and how big is it for this farm?',
    answer: 'The extra revenue from one more bushel: MR = ΔTR/ΔQ, where Δ (delta) means "change in". The farm gets $18 for every bushel, so MR is always $18.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR');
    await wipe(ctx);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.mrT = mkTable(ctx, Object.assign({ id: 'mrT', cols: [FARM.q, FARM.tr], marginal: [MR_M(true)], filled: ['tr'], window: fullWin(ctx), start: ctx.narrow ? 2 : 0, pager: ctx.narrow }, topSpot(ctx, { x: 170, top: ctx.narrow ? 84 : 24 })));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.mrT.show());
    await ctx.play(S.mrT.arrows('mr').show({ lag: 0.15 }));
    await ctx.play(S.eqs.add(L_MR1, { id: 'm', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('m', L_MR2, { runTime: 1.3 }));
  });

  // ================================================================== marginal cost
  const MCG = [{ id: 'm16', text: '$16' }, { id: 'm72', text: '$72' }, { id: 'm18', text: '$18' }];
  const MCG_SAY = {
    m16: ['Right: $72 − $56 = $16. That jump is the 5th bushel\'s marginal cost.', 'The 5th bushel adds $16 of cost.'],
    m72: ['$72 pays for all 5 bushels. The 5th alone adds only the jump: $72 − $56 = $16.', 'The jump is $16, not the total $72.'],
    m18: ['$18 is what the 5th bushel sells for, its MR. What it adds to cost is $72 − $56 = $16.', 'It adds $16 of cost; $18 is its MR.'],
  };
  beat('mc-guess', {
    learn: 'Growing 4 bushels costs $56 in total; growing 5 costs $72. How much does the 5th bushel add to total cost?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How much does the 5th bushel add to total cost?',
    answer: '$16 = $72 − $56: the 5th bushel\'s marginal cost.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.mcG = mkTable(ctx, { id: 'mcG', cols: [FARM.q, FARM.tc], marginal: [MC_M(false)], filled: ['tc'], window: 2, start: 4, place: 'top', offset: { top: (ctx.narrow ? 20 : 24) * ctx.uiScale } });
    camNow(ctx, FIG.BOX, {});
    const a = S.mcG.arrows('mc');
    a.set(4, gray('\\text{?}'));
    await ctx.play(S.mcG.show());
    await ctx.play(a.show());
    const w = (S.mcW = options(ctx, MCG, { layout: 'row' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm16' });
    const sy = MCG_SAY[g] || MCG_SAY.m16;
    say(ctx, sy[0], sy[1]);
    a.set(4, null);
    a.flash(4);
    await ctx.play(w.reveal('m16'));
  });

  beat('mc-arrows', {
    learn: 'Marginal cost, MC, is the extra cost of one more bushel. Here it dips from $16 to $6, then climbs to $24.',
    teach: 'Read the marginal cost arrows.',
    ask: 'What is marginal cost, and how does it change as the farm grows more bushels?',
    answer: 'The extra cost of one more bushel. For this farm it dips from $16 (the 1st bushel) to $6 (the 2nd), then climbs: $8, $12, $16, $20, $24.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    await wipe(ctx);
    ctx.say();
    S.mcT = mkTable(ctx, Object.assign({ id: 'mcT', cols: [FARM.q, FARM.tc], marginal: [MC_M(true)], filled: ['tc'], window: fullWin(ctx), pager: ctx.narrow }, topSpot(ctx, { x: 0, top: 24 })));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.mcT.show());
    await ctx.play(S.mcT.arrows('mc').show({ lag: 0.15 }));
    if (ctx.narrow) { await ctx.play(S.mcT.scrollTo('r3')); await ctx.play(S.mcT.scrollTo('r7')); }
  });

  // ================================================================== net gain, the rule
  const SIXTH = [{ id: 'down2', text: 'Profit falls by $2' }, { id: 'up18', text: 'Profit rises by $18' }, { id: 'up2', text: 'Profit rises by $2' }];
  const SIXTH_SAY = {
    down2: ['Right: $18 − $20 = −$2. The 6th bushel costs more than it brings in, so it lowers profit.', 'The 6th bushel lowers profit by $2.'],
    up18: ['It does bring in $18, but it also costs $20. Together: $18 − $20 = −$2, so profit falls.', 'It brings in $18 but costs $20.'],
    up2: ['The sign is the other way: it adds $20 of cost and only $18 of revenue, so profit falls by $2.', 'It adds $20 of cost, $18 of revenue.'],
  };
  beat('sixth-guess', {
    learn: 'The 6th bushel brings in $18 and adds $20 to cost. What does growing it do to the farm\'s profit?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What does the 6th bushel do to the farm\'s profit?',
    answer: 'Lowers it by $2: MR $18 − MC $20.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    // rows 5 and 6 with the pink +$18 revenue arrow and the gold +$20 cost arrow
    S.six = miniSet(ctx, true, 5, 'top');
    camNow(ctx, FIG.BOX, {});
    await ctx.play(AnimGroup(S.six.tables.map((t) => t.show())));
    await ctx.play(AnimGroup([S.six.mr.arrows('mr').show(), S.six.mc.arrows('mc').show()]));
    const w = (S.sixW = options(ctx, SIXTH, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'down2' });
    const sy = SIXTH_SAY[g] || SIXTH_SAY.down2;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('down2'));
  });

  const PER = { n: { id: 'n', head: '\\text{Bushel}', fmt: (v) => `\\text{${ORD[v]}}` }, mr: { id: 'mr', head: hd(K.pink, 'MR'), color: K.pink, values: FIG.MR },
    mc: { id: 'mc', head: hd(K.gold, 'MC'), color: K.gold, values: FIG.MC },
    net: { id: 'net', head: '\\mathrm{MR}-\\mathrm{MC}', color: K.text, values: FIG.NET, fmt: (v) => M.fmtTex(v, { kind: 'money', sign: true }) } };
  const BUSHELS = [1, 2, 3, 4, 5, 6, 7];
  const perTable = (ctx, filled, o = {}) => mkTable(ctx, Object.assign({ id: 'per', prefix: 'b', keys: BUSHELS, cols: [PER.n, PER.mr, PER.mc, PER.net], filled, window: fullWin(ctx), pager: ctx.narrow,
    narrowCols: ['n', 'mc', 'net'], place: 'center' }, o));

  beat('net-gain', {
    learn: 'Do that for every bushel: MR − MC. The first five each add to profit; the 6th and 7th each take some away.',
    teach: 'Read each bushel\'s net gain.',
    ask: 'What is each bushel\'s net gain, MR − MC?',
    answer: '+$2, +$12, +$10, +$6, +$2 for the first five bushels, then −$2 and −$6 for the 6th and 7th: the first five add to profit, the last two take some away.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    await wipe(ctx);
    ctx.say();
    S.per = perTable(ctx, [], { start: 0 });
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.per.show());
    await ctx.play(AnimGroup([S.per.fillCol('mr', { lag: 0.1 }), S.per.fillCol('mc', { lag: 0.1 })]));
    await ctx.play(S.per.fillCol('net', { lag: 0.2 }));
    if (ctx.narrow) await ctx.play(S.per.scrollTo('b7'));
  });

  // the Change column of profit is white; on a laptop each bushel's own net gain, MR - MC, stands beside it so the two can be compared
  const DP = { id: 'dp', of: 'profit', head: '\\text{Change}', color: K.text };
  const DN = { id: 'dn', of: 'profit', head: '\\mathrm{MR}-\\mathrm{MC}', color: K.text, values: FIG.NET };
  const CHECK_PHONE = 'The totals agree: profit drops $2 from 5 bushels to 6, and $6 more from 6 to 7, the same as each bushel\'s net gain. The best output is 5.';
  beat('check-totals', {
    learn: 'The totals agree: profit drops $2 from 5 bushels to 6, and $6 more from 6 to 7. The best output is 5, as before.',
    teach: 'Compare Change with each net gain.',
    ask: 'Do the net gains agree with the profit column of totals?',
    answer: 'Yes: each change in profit is that bushel\'s net gain. Profit drops $2 from 5 bushels to 6 and $6 more from 6 to 7, so the best output is still 5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    if (ctx.narrow) say(ctx, CHECK_PHONE, 'Compare Change with each net gain.'); else ctx.say();
    S.pt = mkTable(ctx, { id: 'pt', cols: [FARM.q, FARM.profit], marginal: ctx.narrow ? [DP] : [DP, DN], filled: ['profit'], window: fullWin(ctx), start: ctx.narrow ? 5 : 0, pager: ctx.narrow, place: 'center' });
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.pt.show());
    await ctx.play(AnimGroup([S.pt.arrows('dp').show({ lag: 0.15 }), ...(ctx.narrow ? [] : [S.pt.arrows('dn').show({ lag: 0.15 })])]));
    await ctx.play(AnimGroup([S.pt.arrows('dp').flash(5), S.pt.arrows('dp').flash(6)]));
  });

  const RULE = { name: 'optimal output rule', text: 'Profit is largest at the output where the last unit\'s marginal revenue equals its marginal cost, MR = MC. With whole units: make every unit whose MR is at least its MC.' };
  beat('rule-name', {
    learn: 'So grow each bushel whose MR beats its MC, and stop. This is the optimal output rule: produce where MR = MC.',
    teach: 'Read the card: the optimal output rule.',
    ask: 'What rule does that give the farm?',
    answer: 'Grow each bushel whose MR beats its MC, and stop: the optimal output rule. Produce where MR = MC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    await wipe(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, RULE, ctx.narrow ? {} : { width: 880 }));
    S.per = perTable(ctx, ['mr', 'mc', 'net'], { start: ctx.narrow ? 4 : 0, place: 'top', offset: { top: (ctx.narrow ? c.inset().top / ctx.uiScale : 8) * ctx.uiScale } });
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.per.show());
    await ctx.play(c.show({ runTime: 0.8 }));
  });

  beat('no-exact', {
    learn: 'No bushel\'s MC is exactly $18: the 5th\'s is $16, the 6th\'s $20. Then stop at the last one whose MR is above MC: the 5th.',
    teach: 'Find where MC passes $18.',
    ask: 'What if no bushel\'s MC is exactly equal to MR?',
    answer: 'Then stop at the last bushel whose MR is above its MC. Here the 5th bushel costs $16 and the 6th costs $20, so none costs exactly $18, and the farm stops at the 5th.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    ctx.say();
    if (ctx.narrow) await ctx.play(S.per.scrollTo('b6'));
    const fr = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', closed: true, stroke: K.text, width: 2, z: 46 });
    fr.addUpdater(() => {
      const a = S.per.cell('b5', 'mc'), b = S.per.cell('b6', 'mc');
      fr.pts = a && b ? [[a.x + 2, a.y + 2], [a.x + a.w - 2, a.y + 2], [b.x + b.w - 2, b.y + b.h - 2], [b.x + 2, b.y + b.h - 2]] : [[-9, -9], [-8, -9], [-8, -8]];
    });
    S.frame = fr;
    const q = T('$18 ?', [0, 0], { size: ctx.narrow ? 17 : 20, color: K.muted, align: ctx.narrow ? 'center' : 'left', valign: ctx.narrow ? 'top' : 'middle' });
    q.addUpdater(() => { const a = S.per.cell('b5', 'mc'), b = S.per.cell('b6', 'mc'); const r = S.per.rect(); q.at = a && b ? (ctx.narrow ? [a.x + a.w / 2 - 18 * ctx.uiScale, r.y + r.h + 6 * ctx.uiScale] : [r.x + r.w + 10 * ctx.uiScale, b.y]) : [-99, -99]; });
    S.q = q;
    await ctx.play(Create(fr, { runTime: 0.7 }));
    await ctx.play(FadeIn(q, { runTime: 0.5 }));
  });

  // ================================================================== the graph
  const axesOf = (ctx, box = FIG.BOX) => M.axes(ctx.scene, { id: 'ax', box, q: FIG.AX.q, c: FIG.AX.c, qTicks: FIG.AX.qTicks, cTicks: FIG.AX.cTicks,
    qTitle: 'Quantity of tomatoes (bushels)', cTitle: 'Price, cost per bushel ($)' });
  const farmSchedule = () => M.costs({ q: FIG.Q, tc: FIG.TC });
  const stepTable = (ctx, start, o = {}) => mkTable(ctx, Object.assign({ id: 'mcS', cols: [FARM.q, FARM.tc], marginal: [MC_M(true)], filled: ['tc'], start, pager: false }, beside(ctx), o));

  const MID = [{ id: 'half', text: 'Halfway, at 5½ bushels' }, { id: 'at6', text: 'At 6 bushels' }, { id: 'at5', text: 'At 5 bushels' }];
  const MID_SAY = {
    half: ['Right: it measures the move from 5 to 6, so it sits halfway, at 5½. Every marginal value goes between its two quantities.', 'Marginal values go halfway: 5½.'],
    at6: ['At 6 it would look like a cost of 6 bushels. It\'s the cost of the step from 5 to 6, so it goes halfway, at 5½.', 'The $20 belongs to the step, so 5½.'],
    at5: ['At 5 it would look like a cost of 5 bushels. It belongs to the move from 5 to 6, so it goes at 5½.', 'The $20 belongs to the step, so 5½.'],
  };
  beat('mid-guess', {
    learn: 'The 6th bushel\'s $20 belongs to the step from 5 bushels to 6. On a graph, at what quantity should that $20 go?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Where do we plot the marginal cost of going from 5 to 6 bushels?',
    answer: 'Halfway, at 5½ bushels: it belongs to the step between the two quantities.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.S = farmSchedule();
    S.ax = axesOf(ctx);
    S.mcS = stepTable(ctx, 5, { window: 2 });
    const w = (S.midW = options(ctx, MID, { layout: ctx.narrow ? 'column' : 'row' }));
    camNow(ctx, S.ax.region(0.6), ins(S.mcS.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.ax.show({ runTime: 0.8 }), S.mcS.show()]));
    await ctx.play(S.mcS.arrows('mc').show());
    // the step from 5 to 6 bushels: two gray marks on the quantity axis, and the gold $20 above them
    S.step = [S.ax.vline(5, { color: K.muted, dash: '5 5' }), S.ax.vline(6, { color: K.muted, dash: '5 5' })];
    S.stepLab = new Label(gold('+\\$20'), { at: S.ax.w([6.9, 24]), size: sizeOf(ctx, 22, 18), color: K.gold, z: 22 });
    await ctx.play(AnimGroup([...S.step.map((v) => v.show()), Write(S.stepLab, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    const sy = MID_SAY[g] || MID_SAY.half;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('half'));
  });

  beat('mc-curve', {
    learn: 'Each arrow drops to a point halfway between its quantities. Drawn smoothly through them, the marginal cost curve dips, then climbs.',
    teach: 'Watch each arrow drop onto the graph.',
    ask: 'How do the marginal cost arrows become a curve?',
    answer: 'Each arrow drops to a gold point halfway between its two quantities: (0.5, $16), (1.5, $6), (2.5, $8), (3.5, $12), (4.5, $16), (5.5, $20), (6.5, $24). Drawn smoothly through them, the curve dips, then climbs.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    ctx.say();
    await ctx.play(AnimGroup([S.midW.hide(), fadeOf([...S.step.flatMap((v) => v.mobs), S.stepLab, ...S.mcS.mobs], 0.5)]));
    S.mcS = stepTable(ctx, 0, { window: ctx.narrow ? 3 : 4, pager: false });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.mcS.inset(), 0.6));
    await ctx.play(S.mcS.show());
    await ctx.play(S.mcS.arrows('mc').show({ lag: 0.05 }));
    const win = ctx.narrow ? [0, 2, 4] : [0, 3];
    for (let k = 0; k < FIG.Q.length - 1; k++) {
      const first = win.filter((w) => w <= k).pop();
      if (win.includes(k) && k > 0) await ctx.play(S.mcS.scrollTo('r' + (k + 1)));
      else if (k === 0 && first === 0) await ctx.play(S.mcS.scrollTo('r1'));
      await ctx.play(S.mcS.dropArrow('mc', k, S.ax));
    }
    S.mc = S.ax.curve('mc', { schedule: S.S });
    await ctx.play(S.mc.show({ runTime: 1.2 }));
  });

  beat('mr-line', {
    learn: 'MR is $18 for every bushel, so the marginal revenue curve is a flat line at the price: MR = P. A later lesson shows when that holds.',
    teach: 'Watch the marginal revenue line draw on.',
    ask: 'What does the marginal revenue curve look like for this farm?',
    answer: 'MR is $18 for every bushel, so the curve is a flat line at the price: MR = P. A later lesson shows when that holds.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'P');
    ctx.say();
    await ctx.play(fadeOf(S.mcS.mobs, 0.5));
    await ctx.play(cam(ctx, S.ax.region(0.6), {}, 0.6));
    // our own label above the line: at the right end on a laptop and the left end on a phone, and it hops to the other end whenever the
    // learner's line or cursor comes near it, so nothing ever runs through the words
    S.pl = M.priceLine(S.ax, { p: 18, label: false });
    S.live = null;
    const home = ctx.narrow ? 'left' : 'right', span = ctx.narrow ? 1.6 : 1.0;
    S.plLab = new Label('\\mathrm{MR} = \\mathrm{P}', { at: S.ax.w([0.2, 18]), dy: -14 * ctx.uiScale, size: ctx.narrow ? 15 : 18, color: K.pink, align: 'left', z: 22 });
    S.plLab.addUpdater(() => {
      const q = S.live ? S.live.q() : null, [a, b] = home === 'left' ? [0.1, 0.1 + span] : [7.9 - span, 7.9];
      const side = q !== null && q >= a - 0.4 && q <= b + 0.4 ? (home === 'left' ? 'right' : 'left') : home;
      S.plLab.align = side === 'left' ? 'left' : 'right';
      S.plLab.at = S.ax.w([side === 'left' ? 0.1 : 7.9, 18]);
    });
    await ctx.play(AnimGroup([S.pl.show(), FadeIn(S.plLab, { runTime: 0.6 })]));
  });

  const E_RIGHT = 'Right: they cross at 5 bushels and $18. That point, E, is the farm\'s best output, the same 5 the table found.';
  beat('e-guess', {
    learn: 'Drag the yellow line to the quantity where the gold MC curve crosses the pink MR line.',
    teach: 'Drag the yellow line to where MC = MR.',
    ask: 'Where does the MC curve cross the MR line, and what does that output mean?',
    answer: 'At 5 bushels and $18: point E, the profit-maximizing output.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC', 'MR');
    ctx.say();
    S.live = null;
    S.cur = M.cursor(S.ax, { id: 'q', guess: true, q: 1, snap: 0.25, range: [0.5, 7.5], schedule: S.S, marks: ['mc'] });
    await ctx.play(cam(ctx, S.ax.region(0.6), S.cur.inset(), 0.6));
    await ctx.play(S.cur.show());
    S.live = S.cur;
    const q = await ctx.ask(S.cur, { default: 5 });
    S.eGuess = q;
    say(ctx, Math.abs(q - 5) <= 0.5 ? E_RIGHT : q > 5 ? 'There MC is above $18: each of those bushels costs more than its $18, so it lowers profit. MC meets MR at 5, point E.' : 'There MC is still under $18, so more bushels add profit. MC meets MR at 5 bushels, point E.',
      'MC meets MR at 5 bushels: point E.');
    await ctx.play(S.cur.reveal(5, ctx.narrow ? { tol: 0.5 } : { tol: 0.5, label: '5' }));
    S.E = S.ax.point('E', [5, 18], { name: 'E', nameDir: 'upleft' });
    await ctx.play(S.E.show());
  });

  const EX_KEYS = ['left', 'at', 'right'];
  const EX_DONE = 'Left of E, MR > MC: one more bushel adds profit. Right of E, MR < MC: it takes profit away. So profit peaks at E.';
  beat('mr-mc-explore', {
    learn: 'Drag the cursor left of E, onto E, and right of E. Each time, compare what one more bushel brings in with what it costs.',
    teach: 'Drag the white dot along the axis.',
    ask: 'What happens to profit if the farm grows one more bushel left of E, at E, and right of E?',
    answer: 'Left of E, MR > MC, so one more bushel adds profit. At E they are equal. Right of E, MR < MC, so one more bushel takes profit away. Profit peaks at E.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    ctx.say();
    await ctx.play(S.cur.hide());
    S.seen = { left: false, at: false, right: false };
    const cur = (S.cur2 = M.cursor(S.ax, { id: 'q', q: 2, snap: 0.25, range: [0.5, 7.5], schedule: S.S, marks: ['mc'],
      readout: [{ id: 'mr', tex: '\\mathrm{MR}', value: () => 18, color: K.pink, fmt: 'money' }, { id: 'mc', tex: '\\mathrm{MC}', value: 'mc', color: K.gold, fmt: 'money' }],
      compare: [{ tex: '\\mathrm{MR}', fn: () => 18, color: K.pink }, 'mc'] }));
    const txt = () => EX_KEYS.map((k) => `${dotMark(S.seen[k])} ${k === 'left' ? 'left of E' : k === 'at' ? 'at E' : 'right of E'}`).join('   ');
    S.counter = T(txt(), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(cam(ctx, S.ax.region(0.6), ins(cur.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([cur.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    S.live = cur;
    const done = () => EX_KEYS.every((k) => S.seen[k]);
    let told = false;
    const update = () => {
      S.counter.setContent(txt());
      Object.assign(ctx.store, { q: cur.q(), seen: Object.assign({}, S.seen) });
      if (done() && !told) { told = true; try { say(ctx, EX_DONE, 'Left: MR > MC. Right: MR < MC.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    };
    cur.on('release', ({ q }) => {
      if (q <= 4.5) S.seen.left = true;
      else if (Math.abs(q - 5) <= 0.25) S.seen.at = true;
      else if (q >= 5.5) S.seen.right = true;
      update();
    });
    if (ctx.rebuilding) {
      if (ctx.store.seen) S.seen = Object.assign({}, ctx.store.seen);
      if (ctx.store.q !== undefined) cur.setQ(ctx.store.q);
      S.counter.setContent(txt());
      if (done()) say(ctx, EX_DONE, 'Left: MR > MC. Right: MR < MC.');
      cur.lock();
      return;
    }
    await ctx.explore({ done, progress: () => EX_KEYS.filter((k) => S.seen[k]).length });
    cur.lock();
    await moveOn(ctx);
  });

  const TWO = { name: 'Two questions', text: '1. Stay in business? In the long run, only if the best output earns at least a normal profit. 2. How much? Where MR = MC.' };
  beat('either-or', {
    learn: 'Stay in business? In the long run, only if the best output earns at least a normal profit. At a price of $18 it earns $18 of economic profit.',
    teach: 'Read the two questions a firm asks.',
    ask: 'Before choosing how much to grow, what must a firm ask?',
    answer: 'Whether to stay in business: in the long run, only if its best output earns at least a normal profit. At a price of $18 this farm earns $18 of economic profit at 5 bushels, so yes. Then it asks how much: where MR = MC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.live = null;
    await ctx.play(AnimGroup([S.cur2.hide(), fadeOf([S.counter], 0.4)]));
    const c = (S.card = cardOf(ctx, TWO));
    await ctx.play(cam(ctx, S.ax.region(0.6), c.inset(), 0.6));
    S.tag = new Label('\\text{profit}\\ \\$18', { at: S.ax.w([5, 18]), dx: 14 * ctx.uiScale, dy: ctx.narrow ? 24 * ctx.uiScale : 26 * ctx.uiScale, size: sizeOf(ctx, 18, 15), color: K.text, align: 'left', z: 22 });
    await ctx.play(AnimGroup([c.show({ runTime: 0.8 }), FadeIn(S.tag, { runTime: 0.6 })]));
  });

  // ================================================================== your turn
  const YT = FIG.YT;
  const YT_COLS = { q: { id: 'q', head: '\\mathrm{Q}', fmt: 'int' }, tc: { id: 'tc', head: hd(K.teal, 'TC'), color: K.teal, values: YT.tc },
    profit: { id: 'profit', head: '\\text{Profit}', color: K.text, values: YT.profit } };
  const ytTable = (ctx, o) => mkTable(ctx, Object.assign({ id: 'yt', cols: [YT_COLS.q, YT_COLS.tc], marginal: [MC_M(true)], filled: ['tc'], keys: YT.q, window: ctx.narrow ? 3 : 6, pager: ctx.narrow }, o));
  const YTQ = [{ id: 'q2', text: '2 units' }, { id: 'q3', text: '3 units' }, { id: 'q4', text: '4 units' }, { id: 'q5', text: '5 units' }];
  const YT_SAY = {
    q3: ['Right: units 1, 2 and 3 cost $8, $10 and $13, all under $15. The 4th costs $17, more than it brings in.', 'Produce 3 units.'],
    q4: ['Close, but the 4th unit costs $17 and brings in $15, so it lowers profit. Next: why 4 tempts.', 'The 4th unit loses money.'],
    q5: ['The 4th and 5th units cost $17 and $21, both over $15. Each one pulls profit down.', 'Units 4 and 5 cost more than $15.'],
    q2: ['The 3rd unit costs $13 and sells for $15, so it adds $2. Stopping at 2 leaves that profit behind.', 'The 3rd unit still adds $2.'],
  };
  beat('your-turn', {
    learn: 'Your turn. A firm sells every unit for $15. Its total costs are in the table, with each unit\'s MC. What output earns it the most profit?',
    teach: 'Tap one of the four boxes below.',
    ask: 'A firm sells every unit for $15. At what output is its profit the largest?',
    answer: '3 units: MC is $8, $10, $13 for units 1–3 (below $15) and $17 for the 4th (above); profit is $45 − $33 = $12. The tempting answer is 4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    await wipe(ctx);
    ctx.say();
    S.yt = ytTable(ctx, { place: 'top', offset: { top: 26 * ctx.uiScale } });
    S.price = T('price: $15 a unit', [0, 0], { size: ctx.narrow ? 15 : 18, color: K.pink, valign: 'bottom' });
    S.price.addUpdater(() => { const r = S.yt.rect(); S.price.at = [r.x + r.w / 2, r.y - 8 * ctx.uiScale]; });
    camNow(ctx, FIG.BOX, {});
    await ctx.play(AnimGroup([S.yt.show(), FadeIn(S.price, { runTime: 0.6 })]));
    await ctx.play(S.yt.arrows('mc').show({ lag: 0.15 }));
    const w = (S.ytW = options(ctx, YTQ, { layout: ctx.narrow ? 'column' : 'row', markWrong: true }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'q3' });
    S.ytPick = g;
    const sy = YT_SAY[g] || YT_SAY.q3;
    say(ctx, sy[0], sy[1]);
    await ctx.play(w.reveal('q3'));
  });

  const L_YT1 = `\\$12 + ${pink('\\mathrm{MR}')} - ${gold('\\mathrm{MC}')}`;
  const L_YT2 = `\\$12 + ${pink('\\$15')} - ${gold('\\$17')} = \\$10`;
  beat('your-turn-why', {
    learn: '4 is tempting: it\'s where MC first passes $15. But that unit brings in $15 and costs $17, so profit falls from $12 to $10.',
    teach: 'Compare the 4th unit\'s MR and MC.',
    ask: 'Why is 4 units not the best output?',
    answer: 'The 4th unit is where MC first passes $15, but it brings in $15 and costs $17, so it takes $2 away: profit falls from $12 to $10. The best output is 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MR', 'MC');
    ctx.say();
    await ctx.play(AnimGroup([S.ytW.hide(), fadeOf(S.yt.mobs, 0.4)]));
    S.eqs = eqsOf(ctx);
    // rows 3 and 4 with a profit column added (a phone shows Q, TC and Profit)
    S.yt = mkTable(ctx, Object.assign({ id: 'ytw', cols: ctx.narrow ? [YT_COLS.q, YT_COLS.tc, YT_COLS.profit] : [YT_COLS.q, YT_COLS.tc, YT_COLS.profit], marginal: ctx.narrow ? [] : [MC_M(true)], filled: ['tc', 'profit'], keys: YT.q, window: 2, start: 3 }, topSpot(ctx, { top: ctx.narrow ? 112 : 24 })));
    camNow(ctx, FIG.BOX, {});
    await ctx.play(S.yt.show());
    if (!ctx.narrow) await ctx.play(S.yt.arrows('mc').show());
    await ctx.play(S.eqs.add(L_YT1, { id: 'y', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('y', L_YT2, { runTime: 1.2 }));
    if (!ctx.narrow) await ctx.play(S.yt.arrows('mc').flash(3));
  });

  // ================================================================== back to the farm
  const OUT = { all: 'past 5, profit falls: $10 at 7', even: '2 bushels: $0', margin: '5 bushels: $18' };
  const RESOLVE_SAY = {
    margin: 'You picked the rule that stops before a bushel costs over $18: right. It earns the most: $18 at 5 bushels.',
    all: 'You picked growing every bushel it can sell: past 5 bushels profit falls, to $10 by 7. Stopping before a bushel costs over $18 earns $18.',
    even: 'You picked stopping once revenue covers cost: that is 2 bushels and $0. Stopping before a bushel costs over $18 earns $18, the most.',
  };
  beat('resolve', {
    learn: 'Back to the farm. Growing all it can sells more but earns less; stopping at break-even earns $0. Stopping before MC passes $18 earns the most.',
    teach: 'Compare your rule with the blue answer.',
    ask: 'Which stopping rule earns the farm the most?',
    answer: 'Stopping before a bushel costs more than $18: it stops at 5 bushels with $18, the most. Growing every bushel it can sell earns only $10 by 7 bushels, and stopping once revenue covers cost stops at 2 bushels with $0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, 'MC');
    await wipe(ctx, 0.5);
    ctx.say();
    const w = (S.hookW = options(ctx, ctx.narrow ? HOOK.map((h) => ({ id: h.id, text: `${h.text}: ${OUT[h.id]}` })) : HOOK, { place: 'top' }));
    w.setDraft(S.hook); w.lock();
    // under each box, what its rule earns on the farm's table
    const outs = (ctx.narrow ? [] : HOOK).map((h) => {
      const l = T(OUT[h.id], [0, 0], { size: ctx.narrow ? 14 : 16, color: K.text, valign: 'top' });
      l.addUpdater(() => { const r = w.rect(h.id); l.at = [r.x + r.w / 2, r.y + r.h + 14 * ctx.uiScale]; });
      return l;
    });
    S.outs = outs;
    const topPx = () => { const r = HOOK.map((h) => w.rect(h.id)); return Math.round(Math.max(...r.map((x) => x.y + x.h)) + 34 * ctx.uiScale); };
    // beside the boxes: on a laptop the small graph with E (the answer's picture), on a phone the farm sketch
    let pic = null;
    if (ctx.narrow) {
      camNow(ctx, FIG.BOX, { top: topPx() });
      S.farm2 = FIG.farm(ctx);
      pic = S.farm2.show();
    } else {
      S.S = farmSchedule();
      S.ax = axesOf(ctx, [2.4, 0.4, 7.6, 5.6]);
      camNow(ctx, S.ax.region(0.6), { top: topPx() });
      const mcC = S.ax.curve('mc', { schedule: S.S }), pl = M.priceLine(S.ax, { p: 18, label: false });
      // the label sits above the line's left end, clear of the curve and of E
      S.plLab = new Label('\\mathrm{MR} = \\mathrm{P}', { at: S.ax.w([0.1, 18]), dy: -14 * ctx.uiScale, size: 15, color: K.pink, align: 'left', z: 22 });
      S.E = S.ax.point('E', [5, 18], { name: 'E', nameDir: 'upleft' });
      pic = AnimGroup([S.ax.show({ runTime: 0.8 }), mcC.show({ runTime: 0.8 }), pl.show(), FadeIn(S.plLab, { runTime: 0.6 }), S.E.show()]);
    }
    await ctx.play(w.show());
    await ctx.play(AnimGroup([...outs.map((o) => FadeIn(o, { runTime: 0.5 })), pic]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    say(ctx, RESOLVE_SAY[S.hook] || RESOLVE_SAY.margin, 'Stop before a bushel costs over $18.');
    await ctx.play(w.reveal('margin'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Profit = TR − TC, and total revenue TR = P\u00a0×\u00a0Q.',
    'MR and MC are what one more unit adds to total revenue and to total cost.',
    'Optimal output rule: keep producing while MR > MC; stop where MR = MC, or at the last unit with MR above MC.',
    'In the long run, stay in business only if the best output earns at least a normal profit.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Profit = TR − TC, and TR = P × Q. MR and MC are what one more unit adds to total revenue and to total cost. The optimal output rule: keep producing while MR > MC and stop where MR = MC, or at the last unit with MR above MC. In the long run, stay in business only if the best output earns at least a normal profit.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 640 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: where do costs like these come from? A wheat farm with 10 acres hires one more worker at a time.',
    teach: 'Next: The Production Function',
    ask: 'Where do a farm\'s costs come from?',
    answer: 'The next lesson looks inside the costs: a wheat farm with 10 fixed acres hires one worker at a time, and we ask how much more wheat each worker brings.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.field = FIG.field(ctx);
    camNow(ctx, [-0.3, 0.2, 10.3, 5.6], {});
    await ctx.play(S.field.show());
  });

  root.LESSON = { title: 'Profit Maximization', beats, tint: [] };
})(window);
