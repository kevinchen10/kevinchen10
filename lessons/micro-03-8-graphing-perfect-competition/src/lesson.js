// "Graphing Perfect Competition": the opening quote, then the beats, written for someone meeting the firm's graph for the first time: every
// object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (price-drop)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: price P (and TR) pink; marginal cost MC and the short-run supply curve gold; ATC and TC teal; AVC
// and VC lavender; fixed cost FC and AFC periwinkle (the "violet" band and the tractor tag); white the points E, Z, A, Y, C, B, the bushels,
// the sketches and the profit or loss rectangle; gray axes, the break-even and shut-down marks, notes and counters. The learner's guess
// yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, N = root.NUM, SCH = N.S;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.pts = {}; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  // a dollar amount inside a caption: a one-symbol formula span, so the caption's own $...$ pairing is never confused
  const usd = (s) => `$\\char"24 ${String(s).replace(/,/g, '{,}')}$`;
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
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
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const ab = (k) => col(K[k.toLowerCase()], `\\mathrm{${k.toUpperCase()}}`);
  const money = (v, o) => MICRO.fmtTex(v, Object.assign({ kind: 'cents' }, o));
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 320 }, o));
  const cardOf = (ctx, c, o = {}) => CH10.card(ctx.scene, c, Object.assign({ place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 900 }, o));

  // caption tints: every earlier entry is cleared first, so each caption carries only its own colors (at most three per caption)
  const TINT = { P: 'p', TR: 'p', MC: 'mc', ATC: 'atc', TC: 'atc', AVC: 'avc', VC: 'avc', FC: 'fc', AFC: 'fc', 'fixed cost': 'fc', 'variable cost': 'avc' };
  const paint = (ctx, names = []) => ctx.tint([...Object.keys(TINT).map((p) => [p, null]), ...names.map((n) => [n, K[TINT[n]], 'text'])]);
  const gray = (s) => col(K.muted, s);

  // ---------------------------------------------------------------- the firm's panel: axes, MC and ATC (AVC from its own beat), one price line
  const REGION = (pad2 = 0.5) => S.ax.region(pad2);
  function panel(ctx, o = {}) {
    S.nar = !!ctx.narrow;
    S.ax = FIG.axes(ctx.scene);
    S.mc = S.ax.curve('mc', { schedule: SCH, color: K.mc });
    S.atc = S.ax.curve('atc', { schedule: SCH, color: K.atc });
    if (o.avc) S.avc = S.ax.curve('avc', { schedule: SCH, color: K.avc, labelDir: 0 });
  }
  const showPanel = (o = {}) => AnimGroup([S.ax.show({ runTime: o.runTime ?? 0.8 }), S.mc.show({ runTime: 1.0 }), S.atc.show({ runTime: 1.0 }), S.avc && S.avc.show({ runTime: 1.0 }), S.pts.C && S.pts.C.show()].filter(Boolean));
  const shown = () => N.shown(S.pl.p(), qOut());
  // the output marker and the quantity the farm grows at the line's price: on MC's rising branch always when S.rise, else the shut-down rule
  const qOut = () => (S.rise ? SCH.qRising(S.pl.p()) : SCH.qAtPrice(S.pl.p()));
  // the price line: replaced by a new one (same place) when it turns draggable; its label reads P = and the live price
  function setLine(ctx, o = {}) {
    const p = o.p ?? (S.pl ? S.pl.p() : 18);
    if (S.pl) S.pl.destroy();
    S.pl = MICRO.priceLine(S.ax, { id: 'p', p, color: K.p, label: '\\mathrm{P}', schedule: SCH, drag: !!o.drag, range: o.range, snap: o.snap ?? 0.25, hidden: !!o.hidden });
    const lab = S.pl.mobs[1], pl = S.pl;
    lab.addUpdater(() => lab.setContent(`\\mathrm{P}=${MICRO.fmtTex(pl.p())}`));
    lab.setContent(`\\mathrm{P}=${MICRO.fmtTex(p)}`);
    // the label sits above the line at the right edge; when the end of ATC or AVC (and its name) is in that spot, it drops below the line instead
    lab.addUpdater(() => {
      const v = pl.p(), hit = (lo, hi) => { for (let q = 6.8; q <= 7.21; q += 0.2) for (const k of S.avc ? ['atc', 'avc'] : ['atc']) { const c = SCH.at(k, q); if (c > lo && c < hi) return true; } return false; };
      if (hit(v + 0.2, v + 3.6) && !hit(v - 3.6, v - 0.2)) lab.dy = -lab.dy;
    });
    return S.pl;
  }
  // the gray name of a break-even or shut-down mark, under its dashed line at the right of the graph
  const markName = (ctx, text, c) => Text(text, { at: S.ax.w([6.0, c]), size: ctx.narrow ? 13 : 16, color: K.muted, z: 22 });
  const dot = (ctx, id, pt, name, dir) => { S.pts[id] = S.ax.point(id, pt, { name, nameDir: dir }); return S.pts[id]; };
  // the output marker: a white dot on MC where the farm grows at the line's price
  function marker() {
    S.out = S.ax.dots([() => [qOut(), S.pl.p()]], { color: K.text });
    return S.out;
  }
  // the profit or loss rectangle; its labels sit 45% of the way along (the kit centers them, which at $18 lands on C)
  function rectOf() {
    S.rect = MICRO.profitRect(S.ax, { p: () => S.pl.p(), q: qOut, atc: (q) => SCH.at('atc', q) });
    const at = () => { const q = qOut(); if (!(q > 0)) return [-1e4, -1e4]; const w = S.ax.w([(S.pl.p() > SCH.at('atc', q) ? 0.45 : 0.55) * q, (S.pl.p() + SCH.at('atc', q)) / 2]); return w; };
    for (const m of S.rect.mobs.slice(1)) m.at = at;
    // on a phone the rectangle is only about 15 px tall: its one label is the number, centered in it (the word is in the caption and the readout)
    if (S.nar) { const [, nm, nv] = S.rect.mobs; if (nm) nm.addUpdater(() => { if (S.rect.kind() !== 'break-even') nm.vis = 0; }); if (nv) nv.addUpdater(() => { nv.dy = 0; }); }
    // the printed number is the cost table's whole-bushel value, never a smooth-curve value the table would disagree with
    const num = S.rect.mobs[2];
    if (num) num.addUpdater(() => {
      const k = S.rect.kind(); if (!k || k === 'break-even') return;
      const c = MICRO.fmtTex(shown(), { kind: 'cents' }); if (c !== num.content) num.setContent(c);
    });
    return S.rect;
  }
  const HOOK = [{ id: 'shut', text: 'Stop growing until prices recover' }, { id: 'grow', text: 'Keep growing, even at a loss' }, { id: 'same', text: 'It makes no difference' }];
  const fade = (...l) => FIG.fade(l);
  const done = () => E.Wait(0.01);

  // ================================================================== the hook: the price slides to $12
  beat('price-drop', {
    learn: `The tomato farm again, with its MC and ATC curves. Suppose the market price slides from ${usd('18')} down to ${usd('12')} a bushel.`,
    teach: 'Watch the price fall to $12.',
    ask: 'What happens to the price?',
    answer: 'It slides from $18 to $12 a bushel, below the lowest point of ATC, $14 (C).',
  }, async (ctx) => {
    reset();
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    panel(ctx);
    camNow(ctx, REGION());
    await ctx.play(S.ax.show({ runTime: 0.9 }));
    await ctx.play(S.mc.show({ runTime: 1.2 }));
    await ctx.play(S.atc.show({ runTime: 1.2 }));
    dot(ctx, 'C', N.C, 'C', 'down');
    await ctx.play(S.pts.C.show());
    setLine(ctx, { p: 18, hidden: true });
    await ctx.play(S.pl.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(S.pl.toP(12, { runTime: 1.6 }));
  });

  beat('hook-guess', {
    learn: `${usd('12')} is below the bottom of ATC, ${usd('14')}, so the farm loses money however much it grows. Should it stop growing?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'At $12 the farm loses money at every output. Should it stop growing?',
    answer: 'Held until the end: keep growing. At $12 it loses $8, while shutting down loses the whole $14 of fixed cost.',
  }, async (ctx) => {
    paint(ctx, ['ATC']);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, REGION(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'grow' });
    paint(ctx);
    ctx.say(`Saved. First, a way to see profit and loss on the graph. Then we'll come back to ${usd('12')}.`, 'Guess saved for later.');
    await ctx.wait(1);
  });

  // ================================================================== profit at $18: a rectangle
  beat('at-18', {
    learn: `Start where things go well. At ${usd('18')} the farm grows 5 bushels, at E. ATC at 5 bushels is ${usd('14.40')}, at Z, right below E.`,
    teach: 'Find E on the price line and Z on ATC.',
    ask: 'Where is the farm at $18, and what is ATC there?',
    answer: 'At E: 5 bushels on the price line, $18. ATC at 5 bushels is $14.40, at Z, right below E.',
  }, async (ctx) => {
    paint(ctx, ['ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.hookW.hide(), cam(ctx, REGION(), {}, 0.6), S.pl.toP(18, { runTime: 1.2 })]));
    dot(ctx, 'E', N.E, 'E', 'upleft');
    dot(ctx, 'Z', N.Z, 'Z', 'downright');
    S.v5 = S.ax.vline(5, { to: 18 });
    await ctx.play(AnimGroup([S.pts.E.show(), S.v5.show()]));
    await ctx.play(S.pts.Z.show());
  });

  beat('height', {
    learn: `The distance from Z up to E is the profit on each bushel: ${usd('18')} − ${usd('14.40')} = ${usd('3.60')}, as you found last lesson.`,
    teach: 'Read the gap between Z and E.',
    ask: 'What does the gap between Z and E measure?',
    answer: 'The profit on each bushel: $18 − $14.40 = $3.60.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.brace = S.ax.brace(5, N.Z[1], 18, { label: money(3.6), color: K.text });
    await ctx.play(S.brace.show({ runTime: 0.8 }));
  });

  const TOTAL = [{ id: 't18', text: '$18.00' }, { id: 't360', text: '$3.60' }, { id: 't90', text: '$90.00' }];
  const TOTAL_SAY = {
    t18: `Right: 5 × ${usd('3.60')} = ${usd('18')}. Check it: revenue 5 × ${usd('18')} = ${usd('90')}, total cost ${usd('72')}, and ${usd('90')} − ${usd('72')} = ${usd('18')}.`,
    t360: `${usd('3.60')} is the profit on one bushel. The farm sells 5, so its profit is 5 × ${usd('3.60')} = ${usd('18')}.`,
    t90: `${usd('90')} is total revenue, 5 × ${usd('18')}. Take away total cost, ${usd('72')}, and ${usd('18')} is left.`,
  };
  beat('total-guess', {
    learn: `The farm makes ${usd('3.60')} on each of its 5 bushels. What is its total profit?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the farm\'s total profit at $18?',
    answer: '$18: $3.60 a bushel times 5 bushels, or $90 − $72.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.totalW = options(ctx, TOTAL));
    await ctx.play(cam(ctx, REGION(), { bottom: w.inset().bottom }, 0.6));
    S.brace.label.setContent(`${money(3.6)}\\times 5`);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't18' });
    ctx.say(TOTAL_SAY[g] || TOTAL_SAY.t18, g === 't18' ? '5 × $3.60 = $18.' : 'The total profit is $18.');
    await ctx.play(w.reveal('t18'));
    await ctx.wait(0.4);
  });

  beat('rect', {
    learn: `Picture it as a rectangle: 5 bushels wide, ${usd('3.60')} tall. Its area, 5 × ${usd('3.60')} = ${usd('18')}, is the farm's profit.`,
    teach: 'See the profit as a rectangle.',
    ask: 'How can the profit be seen on the graph?',
    answer: 'As a rectangle between the price and ATC, as wide as the output: 5 bushels wide and $3.60 tall, an area of $18.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.totalW.hide(), fade(S.brace.mobs), cam(ctx, REGION(), {}, 0.6)]));
    marker();
    rectOf();
    await ctx.play(S.out.show());
    await ctx.play(S.rect.show({ runTime: 1.0 }));
    await ctx.wait(0.4);
  });

  beat('rect-formula', {
    learn: 'In symbols, profit = TR − TC. Per bushel that\'s P − ATC, so profit = (P − ATC) × Q: height times width.',
    teach: 'Watch it become height × width.',
    ask: 'What is the profit rectangle\'s formula?',
    answer: 'Profit = TR − TC. Per bushel that is P − ATC, so profit = (P − ATC) × Q: the rectangle\'s height times its width.',
  }, async (ctx) => {
    paint(ctx, ['TR', 'TC', 'ATC']);
    ctx.say();
    S.eqs = eqsOf(ctx, { maxNarrow: 2 });
    await ctx.play(cam(ctx, REGION(), S.eqs.inset(), 0.6));
    const tr = ab('TR'), tc = ab('TC'), p = ab('P'), atc = ab('ATC');
    await ctx.play(S.eqs.add(`\\text{Profit} = ${tr} - ${tc}`, { id: 'pr', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.eqs.replace('pr', `\\text{Profit} = (${p} - ${atc}) \\times Q`, { runTime: 1.4, key: [[tr, p], [tc, atc]] }));
    await ctx.wait(0.5);
  });

  // ================================================================== loss at $10
  beat('at-10', {
    learn: `Now let the price fall to ${usd('10')}. P = MC gives 3 bushels, at A. ATC at 3 bushels is ${usd('14.67')}, at Y, above the price.`,
    teach: 'Find A on the price line and Y on ATC.',
    ask: 'Where is the farm at $10, and what is ATC there?',
    answer: 'At A: 3 bushels on the price line, $10. ATC at 3 bushels is $14.67, at Y, above the price.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.rect.hide(), S.eqs.clear(), fade(S.pts.E.mobs, S.pts.Z.mobs, S.v5.mobs)]));
    await ctx.play(cam(ctx, REGION(), {}, 0.6));
    await ctx.play(S.pl.toP(10, { runTime: 1.4 }));
    dot(ctx, 'A', N.A, 'A', 'downright');
    dot(ctx, 'Y', N.Y, 'Y', 'upleft');
    await ctx.play(S.pts.A.show());
    await ctx.play(S.pts.Y.show());
  });

  const LOSS = [{ id: 'l14', text: 'A loss of $14' }, { id: 'l467', text: 'A loss of $4.67' }, { id: 'l12', text: 'A loss of $12' }];
  const LOSS_SAY = {
    l14: `Right: it loses ${usd('14.67')} − ${usd('10')} = ${usd('4.67')} on each of 3 bushels, about ${usd('14')}. Exactly: ${usd('30')} of revenue against ${usd('44')} of cost.`,
    l467: `${usd('4.67')} is the loss on one bushel. Over 3 bushels it's about 3 × ${usd('4.67')} = ${usd('14')}: ${usd('30')} of revenue, ${usd('44')} of cost.`,
    l12: `${usd('14')} is ATC's lowest point, but the farm grows 3 bushels, where ATC is ${usd('14.67')}. So it's 3 × ${usd('4.67')}, about ${usd('14')}.`,
  };
  beat('loss-guess', {
    learn: `At ${usd('10')} the farm grows 3 bushels, and ATC there is ${usd('14.67')}. How much does it lose in total?`,
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the farm\'s total loss at $10?',
    answer: '$14: $4.67 a bushel times 3 bushels (rounded), or $44 − $30.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.lbrace = S.ax.brace(3, 10, N.Y[1], { label: '?', color: K.text, labelColor: K.muted });
    const w = (S.lossW = options(ctx, LOSS));
    await ctx.play(cam(ctx, REGION(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), S.lbrace.show({ runTime: 0.8 })]));
    const g = await ctx.ask(w, { default: 'l14' });
    ctx.say(LOSS_SAY[g] || LOSS_SAY.l14, g === 'l14' ? 'The loss is about $14.' : 'The loss is $4.67 × 3, about $14.');
    await ctx.play(w.reveal('l14'));
    await ctx.wait(0.4);
  });

  beat('loss-rect', {
    learn: `Now the rectangle sits above the price: 3 wide, ${usd('4.67')} tall. 3 × ${usd('4.67')} is ${usd('14.01')}; the extra cent is rounding. The loss is ${usd('14')}.`,
    teach: 'See the loss as a rectangle.',
    ask: 'How is the loss seen on the graph?',
    answer: 'As a rectangle between the price and ATC again, but now ATC is above the price: 3 wide, $4.67 tall, a loss of $14.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.lossW.hide(), fade(S.lbrace.mobs), cam(ctx, REGION(), {}, 0.6)]));
    await ctx.play(S.rect.show({ runTime: 1.0 }));
    await ctx.wait(0.4);
  });

  // ---------------------------------------------------------------- the panel again after a sketch: the axes, MC and ATC (and AVC), point C, a static price line
  let GEN = 0;
  async function bring(ctx, o = {}) {
    GEN += 1;
    S.ax = FIG.axes(ctx.scene, `ax${GEN}`);
    S.mc = S.ax.curve('mc', { schedule: SCH, color: K.mc });
    S.atc = S.ax.curve('atc', { schedule: SCH, color: K.atc });
    S.avc = o.avc ? S.ax.curve('avc', { schedule: SCH, color: K.avc, labelDir: 0 }) : null;
    S.pts = {};
    dot(ctx, 'C', N.C, 'C', o.cdir || 'downright');
    if (o.A) dot(ctx, 'A', N.A, 'A', 'downright');
    if (o.p !== undefined) setLine(ctx, { p: o.p, hidden: true });
    camNow(ctx, REGION(), o.insets);
    await ctx.play(S.ax.show({ runTime: 0.7 }));
    await ctx.play(AnimGroup([S.mc.show({ runTime: 0.9 }), S.atc.show({ runTime: 0.9 }), S.avc && S.avc.show({ runTime: 0.9 })].filter(Boolean)));
    await ctx.play(AnimGroup([S.pts.C.show(), S.pts.A && S.pts.A.show(), o.p !== undefined && S.pl.show()].filter(Boolean)));
  }
  // zones the learner has to visit, with a gray counter above the caption
  const marks = (done) => done.map((d) => (d ? '●' : '○'));
  const readoutRows = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 17 : 20 });
  const qTxt = () => { const q = qOut(); return Number.isFinite(q) ? MICRO.fmt(q, { kind: 'num' }) : '\\text{n/a}'; };
  const cents = (v) => Math.round(v * 100) / 100 || 0;

  // ================================================================== the break-even price: drag the price and watch the rectangle
  const ZONE1 = (p) => (p >= 14.25 ? 0 : p <= 13.75 ? 2 : 1);
  beat('drag-profit', {
    learn: 'Drag the price line and watch the rectangle. Find a price with a profit, one where it vanishes, and one with a loss.',
    teach: 'Drag the pink line on the price axis.',
    ask: 'At what price does the profit rectangle vanish?',
    answer: 'At $14, the lowest point of ATC (C). Above $14 the rectangle is a profit; below $14, a loss.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(fade(S.pts.A.mobs, S.pts.Y.mobs));
    setLine(ctx, { p: 10, drag: true, range: [10, 24], snap: 0.25 });
    S.ro = readoutRows(ctx, [{ id: 'p', tex: '\\mathrm{P}', value: () => money(S.pl.p()), color: K.p }, { id: 'q', tex: 'Q', value: qTxt },
      { id: 'pr', tex: '\\text{profit}', value: () => money(cents(shown()), { sign: true }) }]);
    const st = ctx.store;
    st.z = st.z || [false, false, false];
    const counter = (S.counter = T('', counterAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted, align: 'center' }));
    const text = () => { const m = marks(st.z); return `profit ${m[0]}   break-even ${m[1]}   loss ${m[2]}`; };
    counter.setContent(text());
    await ctx.play(cam(ctx, REGION(), ins(S.ro.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([S.pl.show(), S.ro.show(), FadeIn(counter, { runTime: 0.4 })]));
    const told = () => { paint(ctx); ctx.say(`The rectangle vanishes at exactly ${usd('14')}, the bottom of ATC at C. Above ${usd('14')} it's a profit; below ${usd('14')}, a loss.`, 'The rectangle vanishes at $14.'); };
    S.pl.on('release', ({ p }) => {
      const rs = S.pl.releases;
      if (rs.length && !rs[rs.length - 1].moved) return;
      st.z[ZONE1(p)] = true; st.p = p;
      counter.setContent(text());
      ctx.scene.requestRender();
      if (st.z.every(Boolean)) { try { told(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    if (st.p !== undefined) S.pl.setP(st.p);
    if (ctx.rebuilding) { S.pl.lock(); if (st.z.every(Boolean)) told(); return; }
    await ctx.explore({ done: () => st.z.every(Boolean) });
    S.pl.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('break-even', {
    learn: `That price, the lowest point of ATC, is the farm's break-even price: ${usd('14')}. There it earns zero economic profit, a normal profit.`,
    teach: 'Name the price at the bottom of ATC.',
    ask: 'What is the break-even price?',
    answer: 'The lowest point of ATC, $14 (C): at that price revenue just covers all costs, so economic profit is zero, a normal profit.',
  }, async (ctx) => {
    paint(ctx, ['ATC']);
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), fade(S.counter), cam(ctx, REGION(), {}, 0.6)]));
    await ctx.play(S.pl.toP(14, { runTime: 1.0 }));
    await ctx.play(S.pl.mark('breakEven', { label: '' }));
    S.beT = markName(ctx, 'break-even price', 12.5);
    await ctx.play(FadeIn(S.beT, { runTime: 0.5 }));
    await ctx.wait(0.5);
  });

  // ================================================================== below $14: which costs can the farm escape?
  beat('below-14', {
    learn: `So below ${usd('14')} the farm loses money at every output. Does that mean it should stop growing? It depends on which costs it can escape.`,
    teach: 'Ask which costs the farm can escape.',
    ask: 'Below $14 the farm loses money. Must it stop growing?',
    answer: 'Not necessarily: it depends on which costs it can escape by stopping.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(fade(S.beT));
    setLine(ctx, { p: S.pl.p(), drag: false });
    S.rise = false;
    await ctx.play(S.pl.toP(12, { runTime: 1.0 }));
    await ctx.play(S.rect.show({ runTime: 0.8 }));
    S.stop = Text('stop?', { at: S.ax.w([5.5, 10.4]), size: ctx.narrow ? 14 : 17, color: K.muted, z: 22 });
    await ctx.play(FadeIn(S.stop, { runTime: 0.5 }));
  });

  // ---- two sketches: the tractor (fixed cost) and the wages (variable cost)
  beat('fixed-stays', {
    learn: `Some costs stay even if it grows nothing. Say it rented a tractor for the year: that's its ${usd('14')} fixed cost, owed either way.`,
    teach: 'Which cost is owed no matter what?',
    ask: 'Which of the farm\'s costs stay even if it grows nothing?',
    answer: 'Its fixed cost, $14: say a tractor rented for the year. It is owed whether or not the farm grows anything.',
  }, async (ctx) => {
    paint(ctx, ['fixed cost']);
    ctx.say();
    await wipe(ctx, 0.6);
    S.tr = FIG.tractor(ctx);
    camNow(ctx, [0.3, 0, 9.9, 5.2]);
    await ctx.play(S.tr.show());
  });

  beat('variable-goes', {
    learn: 'Other costs vanish if it grows nothing: wages for planting and picking. Only variable cost can be saved by shutting down.',
    teach: 'Which costs go away if the farm stops?',
    ask: 'Which costs go away if the farm grows nothing?',
    answer: 'Variable cost: wages for planting and picking. Only variable cost can be saved by shutting down.',
  }, async (ctx) => {
    paint(ctx, ['variable cost']);
    ctx.say();
    S.wg = FIG.wages(ctx);
    await ctx.play(S.wg.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(S.wg.flip());
  });

  const CLOSE = [{ id: 'm14', text: 'A loss of $14' }, { id: 'zero', text: '$0: no profit, no loss' }, { id: 'm44', text: 'A loss of $44' }];
  const CLOSE_SAY = {
    m14: `Right: no tomatoes, no revenue, no wages, but the ${usd('14')} tractor rent is still due. Shutting down loses ${usd('14')}.`,
    zero: `No revenue and no wages, true, but the ${usd('14')} rent is still owed. So shutting down means a ${usd('14')} loss, not zero.`,
    m44: `${usd('44')} is the total cost of growing 3 bushels. Grow nothing and only the ${usd('14')} fixed cost is left: a ${usd('14')} loss.`,
  };
  beat('close-guess', {
    learn: 'Say the farm grows nothing this season: no revenue, no wages. What is its profit?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the farm\'s profit if it grows nothing in the short run?',
    answer: '−$14: it still owes its fixed cost.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.closeW = options(ctx, CLOSE));
    await ctx.play(cam(ctx, [0.3, 0, 9.9, 5.2], { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm14' });
    ctx.say(CLOSE_SAY[g] || CLOSE_SAY.m14, g === 'm14' ? 'Shutting down loses $14.' : 'Shutting down loses the $14 fixed cost.');
    await ctx.play(w.reveal('m14'));
    await ctx.wait(0.4);
  });

  // ================================================================== AVC and the shut-down price
  const AVC_ROWS = SCH.rows.slice(1);
  beat('avc-curve', {
    learn: `Average variable cost, AVC = VC/Q, is a U too, lowest at A: 3 bushels, ${usd('10')}. The gap up to ATC is fixed cost per bushel, AFC.`,
    teach: 'Find the bottom of AVC, point A.',
    ask: 'Where is average variable cost lowest, and what is the gap up to ATC?',
    answer: 'AVC = VC/Q is a U, lowest at A: 3 bushels, $10. The gap up to ATC is fixed cost per bushel, AFC (at 4 bushels, $14.00 − $10.50 = $3.50).',
  }, async (ctx) => {
    paint(ctx, ['AVC', 'AFC']);
    ctx.say();
    await wipe(ctx, 0.6);
    await bring(ctx, { cdir: 'up' });
    S.avc = S.ax.curve('avc', { schedule: SCH, color: K.avc, labelDir: 0 });
    S.avcDots = S.ax.dots(AVC_ROWS.map((r) => [r.q, r.avc]), { color: K.avc });
    await ctx.play(S.avcDots.show({ lag: 0.25 }));
    await ctx.play(S.avc.show({ runTime: 1.2 }));
    dot(ctx, 'A', N.A, 'A', 'downright');
    await ctx.play(S.pts.A.show());
    S.afc = S.ax.brace(4, SCH.at('avc', 4), 14, { color: K.fc });
    S.afcT = Text(`AFC = ${MICRO.fmt(SCH.at('atc', 4) - SCH.at('avc', 4), { kind: 'cents' })}`, { at: S.ax.w([4.3, 12.7]), size: ctx.narrow ? 13 : 16, color: K.fc, align: 'left', z: 22 });
    await ctx.play(AnimGroup([S.afc.show({ runTime: 0.8 }), FadeIn(S.afcT, { runTime: 0.6 })]));
  });

  // ================================================================== the shut-down price: growing against shutting down
  const ZONE2 = (p) => (p >= 10.25 ? 0 : p <= 9.75 ? 2 : 1);
  const SHUT = N.shutProfit();
  const verdict = () => { const g = cents(shown()); return g > SHUT + 0.005 ? '\\text{growing}' : g < SHUT - 0.005 ? '\\text{shutting down}' : '\\text{the same}'; };
  const compareRows = (ctx) => readoutRows(ctx, [{ id: 'g', tex: '\\text{grow}', value: () => money(cents(shown()), { sign: true }) },
    { id: 's', tex: '\\text{shut down}', value: () => money(SHUT, { sign: true }), color: K.fc }, { id: 'v', tex: '\\text{loses less}', value: verdict }]);
  const makeBand = () => (S.band = MICRO.band(S.ax, { q: qOut, low: (q) => SCH.at('avc', q), high: (q) => SCH.at('atc', q) }));
  beat('shutdown-drag', {
    learn: `Drag the price line. Compare the white loss from growing with the violet ${usd('14')} lost by shutting down. Which is smaller?`,
    teach: 'Drag the pink line on the price axis.',
    ask: 'At which prices does growing lose less than shutting down?',
    answer: 'Above $10: growing loses less than the $14 fixed cost. At $10 the two are the same; below $10 shutting down loses less.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.rise = true;
    await ctx.play(fade(S.afc.mobs, S.afcT, S.avcDots.mobs));
    setLine(ctx, { p: 12, drag: true, range: [6, 18], snap: 0.25 });
    marker(); rectOf(); makeBand();
    S.ro = compareRows(ctx);
    const st = ctx.store;
    st.z = st.z || [false, false, false];
    const counter = (S.counter = T('', counterAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted, align: 'center' }));
    const text = () => { const m = marks(st.z); return `grow better ${m[0]}   same ${m[1]}   shut better ${m[2]}`; };
    counter.setContent(text());
    await ctx.play(cam(ctx, REGION(), ins(S.ro.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([S.pl.show(), S.out.show(), S.ro.show(), FadeIn(counter, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([S.band.show({ runTime: 0.8 }), S.rect.show({ runTime: 0.8 })]));
    const told = () => { paint(ctx); ctx.say(`Above ${usd('10')}, growing loses less: revenue pays the wages and some rent. Below ${usd('10')} it can't even pay the wages, so shut down.`, 'Above $10 grow; below it, shut down.'); };
    S.pl.on('release', ({ p }) => {
      const rs = S.pl.releases;
      if (rs.length && !rs[rs.length - 1].moved) return;
      st.z[ZONE2(p)] = true; st.p = p;
      counter.setContent(text());
      ctx.scene.requestRender();
      if (st.z.every(Boolean)) { try { told(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    if (st.p !== undefined) S.pl.setP(st.p);
    if (ctx.rebuilding) { S.pl.lock(); if (st.z.every(Boolean)) told(); return; }
    await ctx.explore({ done: () => st.z.every(Boolean) });
    S.pl.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('shutdown-card', {
    learn: `Grow only if revenue covers variable cost: TR ≥ VC, or per bushel, P ≥ AVC. So the lowest AVC, ${usd('10')}, is the shut-down price.`,
    teach: 'Name the price at the bottom of AVC.',
    ask: 'When should the farm grow, and what is the shut-down price?',
    answer: 'Only if revenue covers variable cost: TR ≥ VC, or per bushel P ≥ AVC. The lowest AVC, $10 (A), is the shut-down price.',
  }, async (ctx) => {
    paint(ctx, ['TR', 'VC', 'AVC']);
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), fade(S.counter), S.band.hide(), S.rect.hide(), S.out.hide()]));
    S.eqs = eqsOf(ctx, { maxNarrow: 2 });
    S.card = cardOf(ctx, { name: 'Shut-down price', text: 'The shut-down price is the lowest point of AVC. Below it no output covers variable cost, so the firm stops for now. At or above it, it produces where P = MC.' }, { place: 'bottom' });
    await ctx.play(cam(ctx, REGION(), ins(S.eqs.inset(), S.card.inset()), 0.6));
    await ctx.play(S.pl.toP(10, { runTime: 0.8 }));
    const before = new Set(S.pl.mobs);
    await ctx.play(S.pl.mark('shutDown', { label: '' }));
    S.sdMarks = S.pl.mobs.filter((m) => !before.has(m));
    S.sdT = markName(ctx, 'shut-down price', 8.4);
    await ctx.play(FadeIn(S.sdT, { runTime: 0.5 }));
    const tr = ab('TR'), vc = ab('VC'), p = ab('P'), avc = ab('AVC');
    await ctx.play(S.eqs.add(`${tr} \\ge ${vc}`, { id: 'sd', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.eqs.replace('sd', `${p} \\ge ${avc}`, { runTime: 1.4, key: [[tr, p], [vc, avc]] }));
    await ctx.play(S.card.show());
  });

  beat('exactly-10', {
    learn: `At exactly ${usd('10')}, growing 3 bushels loses ${usd('44')} − ${usd('30')} = ${usd('14')}, the same as shutting down. The farm doesn't care; we'll say it grows.`,
    teach: 'Compare the two losses at $10.',
    ask: 'What happens at exactly $10?',
    answer: 'Growing 3 bushels loses $44 − $30 = $14, exactly what shutting down loses. The farm is indifferent; we assume it grows.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), S.card.hide()]));
    S.ro = compareRows(ctx);
    await ctx.play(cam(ctx, REGION(), S.ro.inset(), 0.6));
    await ctx.play(AnimGroup([S.band.show({ runTime: 0.8 }), S.rect.show({ runTime: 0.8 }), S.out.show(), S.ro.show()]));
    await ctx.wait(0.5);
  });

  beat('resolve', {
    learn: `Back to ${usd('12')}: B is between 3 and 4 bushels; either loses ${usd('8')} (${usd('36')} − ${usd('44')} or ${usd('48')} − ${usd('56')}). Shutting down loses ${usd('14')}: keep growing.`,
    teach: 'Compare your guess with the blue answer.',
    ask: 'At $12, should the farm stop growing?',
    answer: 'No: keep growing. At $12 it grows 3½ bushels (B) and loses $8 by the table, while shutting down loses the whole $14. The hook\'s answer was "Keep growing, even at a loss".',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    // the shut-down mark has done its job: at $12 the price label sits below the line, where the dashed $10 line and its name would run through it
    await ctx.play(fade(S.sdT, S.sdMarks));
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, REGION(), ins(S.ro.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(S.pl.toP(12, { runTime: 1.2 }));
    dot(ctx, 'B', N.B, 'B', 'downright');
    await ctx.play(S.pts.B.show());
    await ctx.play(w.show());
    w.setDraft(S.hook || 'grow');
    w.lock();
    await ctx.play(w.reveal('grow'));
    await ctx.wait(0.4);
  });

  // ================================================================== confession, sunk cost
  beat('confess', {
    learn: 'I have to confess: last lesson I said "grow at all?" starts with profit. In the short run it doesn\'t: the farm grows at a loss if P covers AVC.',
    teach: 'Fix last lesson\'s first question.',
    ask: 'What does the lesson take back?',
    answer: 'Last lesson\'s first question, "grow at all?", started with profit. In the short run the test is whether the price covers AVC, not ATC: a farm grows at a loss if P covers AVC.',
  }, async (ctx) => {
    paint(ctx, ['AVC']);
    ctx.say();
    await wipe(ctx, 0.6);
    S.conf = FIG.confess(ctx);
    camNow(ctx, [0.3, 0.5, 9.9, 5.5]);
    await ctx.play(S.conf.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(S.conf.fix());
  });

  beat('sunk', {
    learn: `In the short run the ${usd('14')} acts like a sunk cost: money already committed that can't be gotten back. It shouldn't sway the choice.`,
    teach: 'Why should the $14 not sway the choice?',
    ask: 'Why should the $14 of fixed cost not sway the farm\'s choice?',
    answer: 'In the short run it is a sunk cost: money already committed that cannot be gotten back. Growing or not, the farm owes it, so it should not change the choice.',
  }, async (ctx) => {
    paint(ctx, ['fixed cost']);
    ctx.say();
    await wipe(ctx, 0.6);
    S.tr = FIG.tractor(ctx);
    S.stamp = FIG.stamp(ctx);
    camNow(ctx, [0.3, 0, 9.9, 5.2]);
    await ctx.play(S.tr.show());
    await ctx.play(S.stamp.show());
  });

  // ================================================================== the short-run supply curve
  const SUPPLY = [{ id: 'mc-above', text: 'MC above $10, and zero below $10' }, { id: 'mc-all', text: 'All of the MC curve' }, { id: 'atc', text: 'The ATC curve' }];
  const SUPPLY_SAY = {
    'mc-above': `Right: at ${usd('10')} or more it grows where P = MC; below ${usd('10')} it shuts down and grows nothing.`,
    'mc-all': `Below ${usd('10')} the farm doesn't follow MC: it shuts down. The part of MC below A isn't where it grows.`,
    atc: `Output comes from P = MC, not from ATC. At ${usd('10')} or more the farm rides up MC; below ${usd('10')} it grows nothing.`,
  };
  beat('supply-guess', {
    learn: 'As the price changes, the farm\'s output changes. Which line on the graph shows how much it grows at each price?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which points show the farm\'s output at each price?',
    answer: 'MC from A ($10) upward, and zero output below $10.',
  }, async (ctx) => {
    paint(ctx, ['MC', 'ATC']);
    ctx.say();
    await wipe(ctx, 0.6);
    const w = (S.suppW = options(ctx, SUPPLY));
    await bring(ctx, { avc: true, A: true, insets: { bottom: w.inset().bottom } });
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'mc-above' });
    ctx.say(SUPPLY_SAY[g] || SUPPLY_SAY['mc-above'], g === 'mc-above' ? 'Output is MC from $10 up, zero below.' : 'Output is MC from $10 up, zero below $10.');
    await ctx.play(w.reveal('mc-above'));
    await ctx.wait(0.4);
  });

  beat('supply-curve', {
    learn: `Trace the farm's output at every price: up MC from A, and zero on the price axis below ${usd('10')}. That's the farm's short-run supply curve.`,
    teach: 'Watch the dot trace supply.',
    ask: 'What is the farm\'s short-run individual supply curve?',
    answer: 'The farm\'s output at each price: its MC curve from A ($10) upward, and zero output (the price axis) below $10.',
  }, async (ctx) => {
    paint(ctx, ['MC']);
    ctx.say();
    S.rise = false;
    await ctx.play(AnimGroup([S.suppW.hide(), cam(ctx, REGION(), {}, 0.6)]));
    setLine(ctx, { p: 24, hidden: true });
    marker();
    await ctx.play(AnimGroup([S.pl.show(), S.out.show()]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    await ctx.play(S.pl.toP(6, { runTime: 3 }));
    S.sup = S.ax.curve('mc', { schedule: SCH, from: 3, color: K.mc, width: 5, label: 'S', labelAt: 6.2, labelDir: 300 });
    S.supAxis = S.ax.curve({ param: (t) => [0, t], t: [0, 10] }, { color: K.mc, width: 5, label: false });
    await ctx.play(AnimGroup([S.sup.show({ runTime: 1.2 }), S.supAxis.show({ runTime: 1.0 })]));
    await ctx.wait(0.4);
  });

  beat('parks', {
    learn: 'Some amusement parks close all winter. Prices low enough to draw crowds wouldn\'t cover wages and power: P is below AVC.',
    teach: 'Why do some parks close for the winter?',
    ask: 'Why do some outdoor amusement parks close for the winter?',
    answer: 'Prices low enough to draw crowds in cold weather would not cover wages and power, the park\'s variable cost: the price is below AVC, so it shuts down for the season.',
  }, async (ctx) => {
    paint(ctx, ['AVC']);
    ctx.say();
    await wipe(ctx, 0.6);
    S.park = FIG.park(ctx);
    camNow(ctx, [0.3, -0.2, 9.9, 5.4]);
    await ctx.play(S.park.show());
  });

  // ================================================================== the long run
  beat('exit', {
    learn: `In the long run even the tractor can go: fixed cost becomes a choice. If prices stay below ${usd('14')} for years, the farm sells up and exits.`,
    teach: 'What does the farm do if low prices last?',
    ask: 'What does the farm do if the price stays below $14 for years?',
    answer: 'In the long run fixed cost is a choice: the farm sells the tractor, its fixed cost goes to $0, and it exits the industry.',
  }, async (ctx) => {
    paint(ctx, ['fixed cost']);
    ctx.say();
    await wipe(ctx, 0.6);
    S.rise = false;
    await bring(ctx, { avc: true, p: 12 });
    const u = ctx.narrow ? 13 : 16;
    // on a phone the plot is small: the three notes stack below the graph instead of over its curves
    const at = ctx.narrow ? [[5, -3.8], [5, -4.6], [5, -5.4]] : [[6.3, 6.6], [6.3, 5.0], [5.9, 3.4]];
    const w = (k) => (ctx.narrow ? at[k] : S.ax.w(at[k]));
    S.tags = [Text('for years', { at: w(0), size: u + 1, color: K.muted, z: 22 }), Text('tractor: sold', { at: w(1), size: u + 1, color: K.fc, z: 22 }),
      Text('fixed cost $0: out of the industry', { at: w(2), size: u, color: K.muted, z: 22 })];
    await ctx.play(LaggedStart(S.tags.map((t) => FadeIn(t, { runTime: 0.5 })), { lagRatio: 0.5, runTime: 1.8 }));
  });

  beat('entry', {
    learn: `If prices stay above ${usd('14')}, the farm stays, and others notice. With free entry, new farms with the same costs come in.`,
    teach: 'What happens if high prices last?',
    ask: 'What happens if the price stays above $14 for years?',
    answer: 'The farm stays, and other farmers notice: with free entry, new farms with the same costs come in.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fade(S.tags), S.pl.toP(18, { runTime: 1.2 })]));
    const u = ctx.narrow ? 13 : 16;
    S.tags = [Text('for years', { at: ctx.narrow ? [5, -3.8] : S.ax.w([0.95, 20.2]), size: u + 1, color: K.muted, z: 22 })];
    S.farms = FIG.farms(ctx, [6.6, 0.45]);
    await ctx.play(FadeIn(S.tags, { runTime: 0.5 }));
    await ctx.play(S.farms.show());
  });

  beat('two-prices', {
    learn: `Two prices sum it up. Above the break-even price, ${usd('14')}, a profit; below it, a loss. Below the shut-down price, ${usd('10')}, stop now.`,
    teach: 'Read the card.',
    ask: 'What are the two prices to know?',
    answer: 'Break-even price = lowest ATC ($14): above it a profit, and in the long run new firms enter; below it a loss, and firms exit. Shut-down price = lowest AVC ($10): below it, stop producing now.',
  }, async (ctx) => {
    paint(ctx, ['ATC', 'AVC']);
    ctx.say();
    S.card = cardOf(ctx, { name: 'Two prices to know', text: `Break-even price = lowest ATC (${usd('14')}): above it a profit, and in the long run new firms enter; below it a loss, and firms exit. Shut-down price = lowest AVC (${usd('10')}): below it, stop producing now.` }, { place: 'bottom' });
    await ctx.play(AnimGroup([fade(S.tags, S.farms && S.farms.mobs), cam(ctx, REGION(), S.card.inset(), 0.6), S.pl.toP(12, { runTime: 1.0 })]));
    await ctx.play(AnimGroup([S.pl.mobs[0], S.pl.mobs[1]].map((m) => FadeOut(m, { runTime: 0.4 }))));
    await ctx.play(S.pl.mark('breakEven', { label: '' }));
    await ctx.play(S.pl.mark('shutDown', { label: '' }));
    S.beT = markName(ctx, 'break-even price', 12.5);
    S.sdT = markName(ctx, 'shut-down price', 8.4);
    await ctx.play(FadeIn([S.beT, S.sdT], { runTime: 0.5 }));
    await ctx.play(S.card.show());
  });

  // ================================================================== your turn: a business with a $10,000 loss and a $15,000 fixed cost
  const YT = [{ id: 'pe', text: 'Produce now; exit in the long run' }, { id: 'se', text: 'Shut down now; exit in the long run' },
    { id: 'ps', text: 'Produce now; stay in the long run' }, { id: 'ss', text: 'Shut down now; stay in the long run' }];
  const YT_SAY = {
    pe: `Right: shutting down would lose all ${usd('15,000')}, more than the ${usd('10,000')} it loses now. But a loss that lasts means it exits.`,
    se: 'Shutting down now loses more, not less. Next beat: why closing isn\'t the escape it looks like.',
    ps: 'Producing now is right. But a loss year after year is a reason to leave: in the long run it exits.',
    ss: `Shutting down loses the full ${usd('15,000')}, more than producing. And a business that stays keeps owing it.`,
  };
  beat('your-turn', {
    learn: `Your turn. A business loses ${usd('10,000')} a year producing. Its fixed cost is ${usd('15,000')} a year. What should it do now, and later?`,
    teach: 'Tap one of the four boxes below.',
    ask: 'A business loses $10,000 a year producing; its fixed cost is $15,000. Produce or shut down now? Stay or exit later?',
    answer: 'Produce now (its revenue exceeds its variable cost by $5,000); exit in the long run.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.yt = FIG.ytCard(ctx);
    const w = (S.ytW = options(ctx, YT, { markWrong: true }));
    camNow(ctx, [1.2, 1.4, 8.8, 4.8], { bottom: w.inset().bottom });
    await ctx.play(S.yt.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pe' });
    ctx.say(YT_SAY[g] || YT_SAY.pe, g === 'pe' ? 'Produce now; exit later.' : 'The answer: produce now, exit in the long run.');
    await ctx.play(w.reveal('pe'));
    await ctx.wait(0.4);
  });

  beat('your-turn-why', {
    learn: `Shutting down still owes ${usd('15,000')}. Producing, revenue beats variable cost by ${usd('5,000')}. With only ${usd('6,000')} fixed, it should shut down.`,
    teach: 'Split the loss into its two parts.',
    ask: 'Why is shutting down not the escape it looks like?',
    answer: 'Profit = (TR − VC) − FC. Producing: −$10,000 = $5,000 − $15,000, so revenue covers variable cost with $5,000 to spare. Shutting down loses all $15,000. (With a $6,000 fixed cost, TR − VC = −$4,000: shut down, losing $6,000.)',
  }, async (ctx) => {
    paint(ctx, ['TR', 'VC', 'FC']);
    ctx.say();
    await ctx.play(S.ytW.hide());
    S.eqs = eqsOf(ctx, { maxNarrow: 3, width: 360 });
    await ctx.play(cam(ctx, [1.2, 1.4, 8.8, 4.8], S.eqs.inset(), 0.6));
    const tr = ab('TR'), vc = ab('VC'), fc = ab('FC');
    await ctx.play(S.eqs.add(`\\text{Profit} = (${tr} - ${vc}) - ${fc}`, { id: 'why', runTime: 0.9 }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(S.eqs.replace('why', `-\\$10{,}000 = \\$5{,}000 - \\$15{,}000`, { runTime: 1.4 }));
    await ctx.play(S.eqs.note(gray('\\text{if fixed cost were }\\$6{,}000\\text{:}'), { id: 'six', near: 'why' }).anim);
    await ctx.play(S.eqs.note(gray('\\text{TR} - \\text{VC} = -\\$4{,}000 \\to \\text{shut down}'), { id: 'six2', near: 'why' }).anim);
  });

  // ================================================================== takeaway and teaser
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Profit = (P − ATC) × Q, a rectangle. Break-even price = lowest ATC. Shut-down price = lowest AVC: below it stop now, above it produce where P = MC. The short-run supply curve is MC above the lowest AVC.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.list = CH8.list(ctx.scene, [
      'Profit = (P − ATC) × Q: a rectangle between the price and ATC, as wide as the output.',
      'Break-even price = lowest ATC: above it a profit, below it a loss.',
      'Shut-down price = lowest AVC: below it stop now; above it produce where P = MC, even at a loss.',
      'So a firm\'s short-run supply curve is its MC above the lowest AVC.',
    ], { numbered: true });
    await ctx.play(S.list.show({ lag: 0.5 }));
  });

  beat('teaser', {
    learn: `Next: 100 farms like this one each earn ${usd('18')} of profit at ${usd('18')} a bushel. What happens when other farmers notice?`,
    teach: 'Next: Long-Run Outcomes',
    ask: 'What question comes next?',
    answer: '100 farms like this one each earn $18 of profit at $18 a bushel. What happens when other farmers notice?',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.rise = false;
    await bring(ctx, { p: 18 });
    marker(); rectOf();
    await ctx.play(AnimGroup([S.out.show(), S.rect.show({ runTime: 1.0 })]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    S.grid = FIG.grid(ctx);
    await ctx.play(AnimGroup([S.ax.hide(), S.rect.hide(), S.out.hide(), S.pl.hide(), cam(ctx, S.grid.region(), {}, 0.8)]));
    await ctx.play(S.grid.show());
  });

  // the guide and the directions typeset $...$ as math, so every plain dollar amount in a guide text is written the safe way
  const fixUsd = (s) => String(s).replace(/\$(\d[\d,]*(?:\.\d+)?)/g, (m, n) => usd(n));
  for (const b of beats) if (b.guide) for (const k of ['learn', 'teach', 'ask', 'answer']) if (b.guide[k]) b.guide[k] = fixUsd(b.guide[k]);

  root.LESSON = { title: 'Graphing Perfect Competition', beats, tint: [] };
})(window);
