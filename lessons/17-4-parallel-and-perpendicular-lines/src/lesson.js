// "Parallel and Perpendicular Lines": the opening quote, then the beats, written for someone meeting the idea for the first
// time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the
// first real beat (runner) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: teal the first slope m₁ (and the runner's equal slopes 4/5, JK's 3/5), lavender the
// second slope m₂ (DE's −5/4, LN's −5/3), gold the runs (QR = TU, GK), pink the rises (PR = SU, FK), violet the equal angles
// ∠1 = ∠2 and, in the perpendicular proof where no angles are marked, KH. White the runner's named limbs, lines, points and
// their names; gray the grid, the rest of the runner and notes. The learner's guess yellow, the truth blue; green and red only
// mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // one row of boxes, except four boxes on a phone: a row of four would reach under the Back and Continue zones
  const rowOptions = (ctx, items, o = {}) => options(ctx, items, Object.assign({ layout: ctx.narrow && items.length > 3 ? 'column' : 'row' }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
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
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), vio = (s) => col(K.violet, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const ptSize = (ctx) => sizeOf(ctx, 19, 15);
  const flash = (m) => ShowPassingFlash(m, { color: '#ffffff', runTime: 0.9 });
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted quantities in any caption)
  const PATTERNS = ['m_1', 'm_2', '\\tfrac{4}{5}', '-\\tfrac{5}{4}', 'QR', 'TU', 'PR', 'SU', '\\angle 1', '\\angle 2', 'GK', 'FK', 'KH',
    '\\tfrac{3}{5}', '-\\tfrac{5}{3}', '\\tfrac{5}{3}', 'run', 'runs', 'rise', 'rises', 'y + 2', 'y = 23'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p, sc) => [p, K.gold, sc], TP = (p, sc) => [p, K.pink, sc], TT = (p, sc) => [p, K.teal, sc], TL = (p, sc) => [p, K.lav, sc], TV = (p, sc) => [p, K.violet, sc];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the column beside the figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a slope written in its color at a world point
  const slopeTag = (ctx, tex, at, color) => new Label(col(color, tex), { at, size: sizeOf(ctx, 22, 17), color, z: 22 });

  // ---------------------------------------------------------------- the two theorems
  // m₁ and m₂ in their colors on the cards too, as in the equation column beside them (braced, so the equation never breaks)
  const CARD_PAR = { name: 'Parallel Slopes Theorem', text: `Two lines that aren't vertical are parallel iff they have the same slope: \${${teal('m_1')} = ${lav('m_2')}}$.` };
  const CARD_PERP = { name: 'Perpendicular Slopes Theorem', text: `Two lines that aren't vertical are perpendicular iff their slopes multiply to −1: \${${teal('m_1')}\\,${lav('m_2')} = -1}$.` };
  const cardOf = (ctx, c, o = {}) => CH10.card(ctx.scene, c, Object.assign({ place: ctx.narrow ? 'bottom' : 'bottom', width: ctx.narrow ? 560 : 600 }, o));

  // ---------------------------------------------------------------- the runner on its grid (built in runner, again in resolve)
  const runnerBox = (ctx) => (ctx.narrow ? WD.runBoxN : WD.runBox);
  const buildRunner = (ctx) => {
    S.rp = CH17.plane(ctx.scene, { x: WD.runPlane.x, y: WD.runPlane.y, numbers: false, axisNames: false, origin: false, grid: { every: 1, opacity: 0.2 } });
    S.run = FIG.runner(ctx);
  };
  const runnerPoints = (ctx) => {
    const o = (deg) => ({ nameDeg: deg, r: 4, size: ptSize(ctx), z: 12 });
    S.pA = S.rp.point('A', WD.A, o(75));
    S.pB = S.rp.point('B', WD.B, o(180));
    S.pC = S.rp.point('C', WD.C, o(15));
    S.pD = S.rp.point('D', WD.D, o(-90));
    S.pE = S.rp.point('E', WD.E, o(150));
    return [S.pA, S.pB, S.pC, S.pD, S.pE];
  };
  const LEG = (ctx) => ({ colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, arrows: true, size: sizeOf(ctx, 18, 14) });
  // the slope triangles: AB up first from B, CD and DE across first; each slope sits inside its triangle
  const abLegs = (ctx) => CH17.legs(ctx.scene, WD.B, WD.A, Object.assign({ corner: 'v' }, LEG(ctx)));
  const cdLegs = (ctx) => CH17.legs(ctx.scene, WD.D, WD.C, Object.assign({ corner: 'h' }, LEG(ctx)));
  const deLegs = (ctx) => CH17.legs(ctx.scene, WD.E, WD.D, Object.assign({ corner: 'h' }, LEG(ctx)));
  const abTag = (ctx) => slopeTag(ctx, '\\tfrac{4}{5}', [4.5, 10.7], K.teal);
  const cdTag = (ctx) => slopeTag(ctx, '\\tfrac{4}{5}', [3.5, 1.3], K.teal);
  // DE's slope sits below-left of the shin, outside its triangle, clear of the right-angle mark and of the line
  const deTag = (ctx) => slopeTag(ctx, '-\\tfrac{5}{4}', [-3.3, 1.6], K.lav);

  // ================================================================== the hook: a runner turned into a stick figure
  beat('runner', {
    learn: 'To choose a surface for a new indoor track, a computer turned high-speed photos of runners on soft and hard ground into stick figures.',
    teach: 'Watch the stick runner draw on.',
    ask: 'How were the runners\' movements studied when a new indoor track was being designed?',
    answer: 'High-speed photos of runners on a very soft and a very hard surface were turned by a computer into stick figures, so their movements could be compared.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    buildRunner(ctx);
    camNow(ctx, runnerBox(ctx));
    await ctx.play(S.run.show());
  });

  beat('grid', {
    learn: 'On a grid, every limb has a slope, and most of them differ. But three limbs look special: the upper arm AB, the thigh CD and the shin DE.',
    teach: 'Find the limbs AB, CD and DE.',
    ask: 'Which three limbs of the runner does the lesson look at?',
    answer: 'The upper arm AB, the thigh CD and the shin DE. On a grid every limb has a slope, and most differ, but these three are related in a special way.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.rp.show({ parts: ['grid'], runTime: 0.8 }));
    const pts = runnerPoints(ctx);
    await ctx.play(LaggedStart(pts.map((p) => p.show({ runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(S.run.dim());
    const nm = S.run.named;
    await ctx.play(LaggedStart([flash(nm.AB), flash(nm.CD), flash(nm.DE)], { lagRatio: 0.5 }));
  });

  const ABCD = [{ id: 'both', text: '\\text{both } \\dfrac{4}{5}', tex: true }, { id: 'flip', text: '\\dfrac{4}{5} \\text{ and } \\dfrac{5}{4}', tex: true },
    { id: 'neg', text: '\\dfrac{4}{5} \\text{ and } -\\dfrac{4}{5}', tex: true }];
  const ABCD_SAY = {
    both: 'Right: from B to A, and from D to C, the run is 5 and the rise is 4. Both slopes are $\\tfrac{4}{5}$.',
    flip: 'Count again: both go 5 across and 4 up, so both slopes are $\\tfrac{4}{5}$.',
    neg: 'Both climb from left to right, so both rises are +4, and both slopes are $\\tfrac{4}{5}$.',
  };
  beat('ab-cd', {
    learn: 'The upper arm AB and the thigh CD look parallel. Count their runs and rises on the grid: what are their slopes?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The upper arm AB and the thigh CD look parallel. Counting squares on the grid, what are their slopes?',
    answer: 'Both are 4/5: from B to A and from D to C the run is 5 and the rise is 4. (5/4 is run over rise; both limbs climb, so neither slope is negative.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.abW = rowOptions(ctx, ABCD));
    await ctx.play(cam(ctx, runnerBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([Indicate(S.run.named.AB, { scale: 1.06, runTime: 0.8 }), Indicate(S.run.named.CD, { scale: 1.06, runTime: 0.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'both' });
    paint(ctx, [TG('run', 'text'), TP('rise', 'text'), TT('\\tfrac{4}{5}')]);
    ctx.say(ABCD_SAY[g] || ABCD_SAY.both, 'AB and CD both have slope 4/5.');
    await ctx.play(w.reveal('both'));
    S.abL = abLegs(ctx); S.cdL = cdLegs(ctx);
    await ctx.play(LaggedStart([S.abL.show({ runTime: 0.7 }), S.cdL.show({ runTime: 0.7 })], { lagRatio: 0.5 }));
    S.abT = abTag(ctx); S.cdT = cdTag(ctx);
    await ctx.play(AnimGroup([Write(S.abT, { runTime: 0.5 }), Write(S.cdT, { runTime: 0.5 })]));
    await ctx.wait(1);
  });

  const CDDE = [{ id: 'm54', text: '-\\dfrac{5}{4}', tex: true }, { id: 'm45', text: '-\\dfrac{4}{5}', tex: true }, { id: 'p54', text: '\\dfrac{5}{4}', tex: true }];
  const CDDE_SAY = {
    m54: 'Right: from E to D the run is 4, and the shin drops 5, so the rise is −5. The slope is $-\\tfrac{5}{4}$.',
    m45: 'From E to D the run is 4 and the rise is −5. Rise over run: $-\\tfrac{5}{4}$.',
    p54: 'DE goes downhill from E to D, so its rise is −5, not 5. The slope is $-\\tfrac{5}{4}$.',
  };
  beat('cd-de', {
    learn: 'The thigh CD and the shin DE look perpendicular. CD\'s slope is $\\tfrac{4}{5}$. Count from E to D: what is the slope of DE?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The thigh CD and the shin DE look perpendicular. CD\'s slope is 4/5. Counting from E to D, what is DE\'s slope?',
    answer: '−5/4: from E to D the run is 4 and the shin drops 5, so the rise is −5. (−4/5 is run over rise; 5/4 drops the minus sign of a downhill rise.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{4}{5}')]);
    ctx.say();
    await ctx.play(AnimGroup([S.abW.hide(), fadeOf([S.abL.mobs, S.abT], 0.5)]));
    const w = (S.cdW = rowOptions(ctx, CDDE));
    await ctx.play(cam(ctx, runnerBox(ctx), { bottom: w.inset().bottom }, 0.4));
    await ctx.play(AnimGroup([Indicate(S.run.named.CD, { scale: 1.06, runTime: 0.8 }), Indicate(S.run.named.DE, { scale: 1.06, runTime: 0.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm54' });
    paint(ctx, [TG('run', 'text'), TP('rise', 'text'), TL('-\\tfrac{5}{4}')]);
    ctx.say(CDDE_SAY[g] || CDDE_SAY.m54, 'DE has slope −5/4.');
    await ctx.play(w.reveal('m54'));
    S.deL = deLegs(ctx);
    await ctx.play(S.deL.show({ runTime: 0.7 }));
    S.deT = deTag(ctx);
    await ctx.play(Write(S.deT, { runTime: 0.5 }));
    await ctx.wait(1);
  });

  beat('puzzle', {
    learn: 'Parallel limbs, equal slopes. Perpendicular limbs, $\\tfrac{4}{5}$ and $-\\tfrac{5}{4}$: one is the other flipped over, with its sign changed. Is that always so?',
    teach: 'Compare the two pairs of slopes.',
    ask: 'How are the slopes of the parallel limbs related, and how are the slopes of the perpendicular limbs related?',
    answer: 'The parallel limbs AB and CD have equal slopes, 4/5 and 4/5. The perpendicular limbs CD and DE have slopes 4/5 and −5/4: one is the other turned upside down with its sign changed. The rest of the lesson asks whether this always holds.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{4}{5}'), TL('-\\tfrac{5}{4}')]);
    ctx.say();
    await ctx.play(S.cdW.hide());
    S.eqs = eqsOf(ctx);
    await ctx.play(cam(ctx, runnerBox(ctx), S.eqs.inset(), 0.6));
    await ctx.play(S.eqs.add(`AB \\parallel CD\\!:\\ \\ ${teal('\\tfrac{4}{5}')},\\ ${teal('\\tfrac{4}{5}')}`, { id: 'par' }).anim);
    await ctx.play(S.eqs.add(`CD \\perp DE\\!:\\ \\ ${teal('\\tfrac{4}{5}')},\\ ${lav('-\\tfrac{5}{4}')}`, { id: 'perp' }).anim);
    S.abL = abLegs(ctx); S.abT = abTag(ctx);
    await ctx.play(AnimGroup([S.abL.show({ runTime: 0.6 }), Write(S.abT, { runTime: 0.5 })]));
  });

  // ================================================================== parallel lines
  // ℓ₁ through c1 and its dot; ℓ₂ through c2, the same direction
  const parDir = () => [S.hp[0] - WD.c1[0], S.hp[1] - WD.c1[1]];
  const l2end = () => { const d = parDir(); return [WD.c2[0] + d[0], WD.c2[1] + d[1]]; };
  const mOfDir = (d) => d[1] / d[0];
  beat('direction', {
    learn: 'A line\'s slope gives its direction, and parallel lines point the same way. So we\'d expect parallel lines to have equal slopes.',
    teach: 'Look at the two parallel lines.',
    ask: 'Why would we expect parallel lines to have equal slopes?',
    answer: 'A line\'s slope gives its direction, and parallel lines point the same way, so their slopes should match.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.hp = FIG.onPar(WD.par0);
    S.pp = CH17.plane(ctx.scene, { x: WD.parPlane.x, y: WD.parPlane.y, numbers: false, axisNames: false, color: K.muted, width: 1.5, grid: { every: 1, opacity: 0.2 } });
    camNow(ctx, WD.parBox);
    await ctx.play(S.pp.show({ runTime: 0.9 }));
    S.l1 = S.pp.line(WD.c1, () => S.hp, { name: 'ℓ₁', width: 2.5 });
    S.l2 = S.pp.line(WD.c2, l2end, { name: 'ℓ₂', width: 2.5 });
    await ctx.play(LaggedStart([S.l1.show(), S.l2.show()], { lagRatio: 0.4 }));
    const d = parDir(), L = Math.hypot(d[0], d[1]), e = [d[0] / L * 2.6, d[1] / L * 2.6];
    S.ar1 = FIG.arrow(ctx, [WD.c1[0] - e[0] / 2, WD.c1[1] - e[1] / 2], [WD.c1[0] + e[0] / 2, WD.c1[1] + e[1] / 2], { off: 16 });
    S.ar2 = FIG.arrow(ctx, [WD.c2[0] - e[0] / 2, WD.c2[1] - e[1] / 2], [WD.c2[0] + e[0] / 2, WD.c2[1] + e[1] / 2], { off: 16 });
    await ctx.play(LaggedStart([S.ar1.show(), S.ar2.show()], { lagRatio: 0.4 }));
  });

  const parDone = () => (S.parSeen ? S.parSeen.length : 0) >= 3 && !!S.parDown;
  const parText = () => `positions tried: ${Math.min(S.parSeen ? S.parSeen.length : 0, 3)} of 3     ${dotMark(S.parDown)} one going downhill`;
  const PAR_DONE = 'Every time, $m_1 = m_2$. It seems parallel lines that aren\'t vertical have equal slopes.';
  beat('par-explore', {
    learn: 'Call their slopes $m_1$ and $m_2$. Turn $\\ell_1$ by dragging its white dot: $\\ell_2$ turns with it and stays parallel. Watch both slopes.',
    teach: 'Drag the white dot to turn the two lines.',
    ask: 'As two parallel lines turn together, how do their slopes m₁ and m₂ compare?',
    answer: 'They stay equal at every position, uphill or downhill: m₁ = m₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    S.parSeen = []; S.parDown = false;
    const ro = (S.parRo = readoutOf(ctx, [
      { id: 'm1', tex: teal('m_1'), value: () => mOfDir(parDir()), color: K.teal, dp: 2 },
      { id: 'm2', tex: lav('m_2'), value: () => { const a = WD.c2, b = l2end(); return (b[1] - a[1]) / (b[0] - a[0]); }, color: K.lav, dp: 2 },
    ]));
    S.counter = T(parText(), counterAt(ctx), { size: ctx.narrow ? 12 : 16, color: K.muted });
    await ctx.play(AnimGroup([fadeOf([S.ar1.mobs, S.ar2.mobs], 0.4), cam(ctx, WD.parBox, ins(ro.inset(), counterIns(ctx)), 0.6)]));
    const track = CH10.onCircle(WD.c1, WD.parR, { from: WD.parFrom, to: WD.parTo, snapDeg: 1 });
    S.hpar = CH10.handle(ctx.scene, S.hp.slice(), { id: 'turn', project: track, valueText: (p) => `slope ${CH10.num(mOfDir([p[0] - WD.c1[0], p[1] - WD.c1[1]]))}` });
    let told = false;
    const update = () => {
      S.counter.setContent(parText());
      Object.assign(ctx.store, { hp: S.hp.slice(), seen: S.parSeen.slice(), down: S.parDown });
      if (parDone() && !told) {
        told = true;
        try { ctx.say(PAR_DONE, 'Every time, m₁ = m₂.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.hpar.on('change', (v) => { S.hp = v.p.slice(); ctx.scene.requestRender(); });
    S.hpar.on('release', () => {
      const deg = FIG.degOf(S.hp);
      if (!S.parSeen.some((x) => Math.abs(x - deg) < 8)) S.parSeen.push(deg);
      if (deg < -5) S.parDown = true;
      update();
    });
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 }), S.hpar.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.hp) { S.hpar.setDraft(ctx.store.hp); S.hp = ctx.store.hp.slice(); }
      S.parSeen = (ctx.store.seen || []).slice(); S.parDown = !!ctx.store.down;
      S.counter.setContent(parText());
      if (parDone()) ctx.say(PAR_DONE, 'Every time, m₁ = m₂.');
      S.hpar.lock();
      return;
    }
    await ctx.explore({ done: parDone, progress: () => Math.min(S.parSeen.length, 3) + (S.parDown ? 1 : 0) });
    S.hpar.lock();
    await moveOn(ctx);
  });

  // the parallel proof's figure: the x-axis, ℓ₁ through Q and P, ℓ₂ through T and S
  const proofBox = (ctx) => (ctx.narrow ? WD.proofBoxN : WD.proofBox);
  beat('need-par', {
    learn: 'But a few positions aren\'t a proof. We need to show $m_1 = m_2$ for every pair of parallel lines that aren\'t vertical.',
    teach: 'Read what we need to prove.',
    ask: 'Why isn\'t the turning experiment a proof?',
    answer: 'It shows only a few positions. A proof must show m₁ = m₂ for every pair of parallel lines that aren\'t vertical.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.xp = CH17.plane(ctx.scene, { x: [-6, 6], y: [-1, 5], numbers: false, origin: false, axisNames: true });
    camNow(ctx, proofBox(ctx), { top: Math.round(34 * ctx.uiScale) });
    S.xName = S.xp.part('names')[0];
    await ctx.play(AnimGroup([S.xp.show({ parts: ['x'], runTime: 0.8 }), ...(S.xName ? [FadeIn(S.xName, { runTime: 0.6 })] : [])]));
    S.m1 = S.xp.line(WD.Q, WD.P, { name: 'ℓ₁', width: 2.5 });
    S.m2 = S.xp.line(WD.T, WD.S, { name: 'ℓ₂', width: 2.5 });
    await ctx.play(LaggedStart([S.m1.show(), S.m2.show()], { lagRatio: 0.4 }));
    S.anyNote = T('any two parallel lines?', [centerX(ctx), ctx.insets.top + 22 * ctx.uiScale], { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(FadeIn(S.anyNote, { runTime: 0.5 }));
  });

  const IDEA = [{ id: 'tri', text: 'Equal runs, then show the rises equal' }, { id: 'meet', text: 'Find where the lines meet' }, { id: 'long', text: 'Make the lines equally long' }];
  const IDEA_SAY = {
    tri: 'Right: draw a right triangle on each line with the same run. If the rises turn out equal too, then so is rise over run.',
    meet: 'Parallel lines never meet. Instead, draw a right triangle on each line with equal runs, and compare the rises.',
    long: 'Lines go on forever, so length won\'t help. Instead, draw a right triangle on each line with equal runs, and compare the rises.',
  };
  beat('idea-par', {
    learn: 'A slope is a rise divided by a run. What could we arrange to make the two slopes plainly equal?',
    teach: 'Tap one of the three boxes below.',
    ask: 'A slope is a rise divided by a run. What could we arrange to make the slopes of two parallel lines plainly equal?',
    answer: 'Give both lines the same run, then show their rises are equal too: then rise over run is the same. (Parallel lines never meet, and lines have no length.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([S.anyNote], 0.4));
    const w = (S.ideaW = options(ctx, IDEA));
    await ctx.play(cam(ctx, proofBox(ctx), { bottom: w.inset().bottom }, 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tri' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.tri, 'Equal runs; then compare the rises.');
    await ctx.play(w.reveal('tri'));
    await ctx.wait(1);
  });

  beat('triangles', {
    learn: 'From where the lines cross the x-axis, Q and T, take equal runs QR and TU, then go straight up to the lines: △PQR and △STU.',
    teach: 'Find the right angles at R and U.',
    ask: 'How are the two right triangles built?',
    answer: 'Take equal runs QR = TU on the x-axis, from where the lines cross it, then go straight up to the lines at P and S. The triangles PQR and STU have right angles at R and U.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('QR'), TG('TU')]);
    ctx.say();
    await ctx.play(S.ideaW.hide());
    S.eqs = eqsOf(ctx, { place: ctx.narrow ? 'top' : 'right' });
    await ctx.play(cam(ctx, proofBox(ctx), S.eqs.inset(), 0.6));
    const o = (deg) => ({ nameDeg: deg, r: 4, size: ptSize(ctx), z: 12 });
    S.pQ = S.xp.point('Q', WD.Q, o(-60)); S.pR = S.xp.point('R', WD.R, o(-90)); S.pP = S.xp.point('P', WD.P, o(160));
    S.pT = S.xp.point('T', WD.T, o(-60)); S.pU = S.xp.point('U', WD.U, o(-90)); S.pS = S.xp.point('S', WD.S, o(160));
    const lo = { colorRun: K.gold, colorRise: K.pink, mark: true };
    S.t1 = CH17.legs(ctx.scene, WD.Q, WD.P, Object.assign({ corner: 'h' }, lo));
    S.t2 = CH17.legs(ctx.scene, WD.T, WD.S, Object.assign({ corner: 'h' }, lo));
    S.tk1 = CH5.ticks(ctx.scene, WD.Q, WD.R, 1, { color: K.gold, z: 14 });
    S.tk2 = CH5.ticks(ctx.scene, WD.T, WD.U, 1, { color: K.gold, z: 14 });
    await ctx.play(AnimGroup([S.pQ.show(), S.pT.show()]));
    await ctx.play(LaggedStart([S.t1.show({ runTime: 0.8 }), S.t2.show({ runTime: 0.8 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.pR.show(), S.pU.show(), S.pP.show(), S.pS.show(), S.tk1.show(), S.tk2.show()]));
  });

  beat('corr', {
    learn: 'The x-axis crosses both parallel lines, so $\\angle 1$ and $\\angle 2$ are corresponding angles. They\'re equal, by the Corresponding Angles Property.',
    teach: 'Find the two marked angles at Q and T.',
    ask: 'Why are ∠1 at Q and ∠2 at T equal?',
    answer: 'The x-axis is a transversal of the parallel lines ℓ₁ and ℓ₂, and ∠1 and ∠2 are corresponding angles, so they are equal (the Corresponding Angles Property).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('\\angle 1'), TV('\\angle 2')]);
    ctx.say();
    const ao = { color: K.violet, fill: 0.25, rpx: sizeOf(ctx, 30, 22), size: sizeOf(ctx, 17, 14), z: 9 };
    S.a1 = AN.arc(ctx.scene, WD.Q, WD.R, WD.P, Object.assign({ label: '1' }, ao));
    S.a2 = AN.arc(ctx.scene, WD.T, WD.U, WD.S, Object.assign({ label: '2' }, ao));
    await ctx.play(AnimGroup(S.xp.part('x').map((m) => flash(m))));
    await ctx.play(LaggedStart([S.a1.show(), S.a2.show()], { lagRatio: 0.5 }));
  });

  const ASA = [{ id: 'asa', text: 'They\'re congruent, by A.S.A.' }, { id: 'sim', text: 'Similar, but not congruent' }, { id: 'none', text: 'Nothing yet' }];
  const ASA_SAY = {
    asa: 'Right: equal angles at Q and T, equal runs, and right angles at R and U. That\'s A.S.A., so the rises PR and SU are equal too.',
    sim: 'They\'re more than similar: equal angles at Q and T, equal runs, right angles at R and U. A.S.A., so the rises PR = SU.',
    none: 'We have equal angles at Q and T, equal runs, and right angles at R and U: A.S.A. So the triangles are congruent, and PR = SU.',
  };
  beat('asa-guess', {
    learn: 'The triangles have equal angles at Q and T, equal runs, and right angles at R and U. What does that tell us?',
    teach: 'Tap one of the three boxes below.',
    ask: 'In △PQR and △STU, ∠1 = ∠2, QR = TU and the angles at R and U are right angles. What do we know about the two triangles?',
    answer: 'They are congruent by A.S.A.: two angles and the side between them match (∠1 = ∠2, QR = TU, right angles at R and U). So their rises PR and SU are equal.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('runs', 'text')]);
    ctx.say();
    const w = (S.asaW = options(ctx, ASA));
    await ctx.play(cam(ctx, proofBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'asa' });
    paint(ctx, [TG('runs', 'text'), TP('PR'), TP('SU')]);
    ctx.say(ASA_SAY[g] || ASA_SAY.asa, 'Congruent by A.S.A., so PR = SU.');
    await ctx.play(w.reveal('asa'));
    await ctx.play(AnimGroup([S.t1.flash('rise'), S.t2.flash('rise')]));
    await ctx.play(S.eqs.add(`${pink('PR')} = ${pink('SU')}`, { id: 'ps' }).anim);
    await ctx.wait(1);
  });

  const DIV = `\\dfrac{${pink('PR')}}{${gold('QR')}} = \\dfrac{${pink('SU')}}{${gold('TU')}}`;
  beat('divide', {
    learn: 'Now divide the equal rises by the equal runs. Equals divided by equals stay equal.',
    teach: 'Watch the equal runs fly in underneath.',
    ask: 'From PR = SU and QR = TU, what equation do we get?',
    answer: 'Dividing equals by equals: PR/QR = SU/TU.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('rises', 'text'), TG('runs', 'text')]);
    ctx.say();
    await ctx.play(S.asaW.hide());
    await ctx.play(cam(ctx, proofBox(ctx), S.eqs.inset(), 0.5));
    await ctx.play(S.eqs.note(`${gold('QR')} = ${gold('TU')}`, { id: 'qt', near: 'ps' }).anim);
    await ctx.play(S.eqs.replace('ps', DIV, { extra: ['qt'], key: [[null, 'QR'], [null, 'TU']], runTime: 1.3 }));
  });

  beat('m-equal', {
    learn: 'Each side is a rise over its run: a slope. The left one is $m_1$, the right one $m_2$. So $m_1 = m_2$.',
    teach: 'Watch each fraction become a slope.',
    ask: 'Why does PR/QR = SU/TU mean the two lines have equal slopes?',
    answer: 'PR/QR is ℓ₁\'s rise over its run, its slope m₁, and SU/TU is ℓ₂\'s slope m₂. So m₁ = m₂: parallel lines that aren\'t vertical have equal slopes.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    await ctx.play(AnimGroup([S.t1.flash('both'), S.t2.flash('both')]));
    await ctx.play(S.eqs.replace('ps', `${teal('m_1')} = ${lav('m_2')}`, { key: [['PR', 'm_1'], ['SU', 'm_2']], runTime: 1.2 }));
    await ctx.play(S.eqs.remove('qt'));
  });

  beat('card-par', {
    learn: 'That\'s the Parallel Slopes Theorem. It works backward too: lines that aren\'t vertical and have equal slopes are parallel.',
    teach: 'Read the card: Parallel Slopes Theorem.',
    ask: 'What does the Parallel Slopes Theorem say?',
    answer: 'Two lines that aren\'t vertical are parallel iff they have the same slope: m₁ = m₂. Both directions hold.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    const c = (S.card = cardOf(ctx, CARD_PAR));
    await ctx.play(cam(ctx, proofBox(ctx), ins(S.eqs.inset(), c.inset()), 0.6));
    await ctx.play(c.show());
  });

  // ================================================================== perpendicular lines
  // ℓ₁ through O and the white dot H; ℓ₂ through O and H turned a quarter turn (−rise, run)
  const qOf = () => [-S.hq[1], S.hq[0]];
  // full-size fractions: these are the numbers the learner reads to answer the next question
  const fracOr = (n, d, none) => (d === 0 ? none : CH10.frac(n, d).tex.replace('\\tfrac', '\\dfrac'));
  const perpDone = () => (S.perpSeen ? S.perpSeen.length : 0) >= 3;
  const perpText = () => `different slopes tried: ${Math.min(S.perpSeen ? S.perpSeen.length : 0, 3)} of 3`;
  const PERP_DONE = 'Look at your pairs of slopes: each one is the other flipped over, with its sign changed.';
  const perpRows = () => [
    { id: 'm1', tex: teal('m_1'), value: () => fracOr(S.hq[1], S.hq[0], '\\text{—}'), color: K.teal },
    { id: 'm2', tex: lav('m_2'), value: () => fracOr(-S.hq[0], S.hq[1], '\\text{undefined}'), color: K.lav },
    { id: 'prod', tex: `${teal('m_1')}\\,${lav('m_2')}`, value: () => (S.hq[1] === 0 ? '\\text{none}' : CH10.num(-1)), color: K.text, hidden: true },
  ];
  beat('perp-explore', {
    learn: 'Now perpendicular lines. Drag $\\ell_1$\'s white dot to grid points; $\\ell_2$ stays at a right angle to it. Watch both slopes.',
    teach: 'Drag the white dot to other grid points.',
    ask: 'As two perpendicular lines turn together, how are their slopes m₁ and m₂ related?',
    answer: 'Each slope is the other turned upside down with its sign changed: 4/5 and −5/4, 1/2 and −2, 3 and −1/3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.hq = WD.H0.slice(); S.perpSeen = [];
    S.qp = CH17.plane(ctx.scene, { x: WD.perpPlane.x, y: WD.perpPlane.y, numbers: false, axisNames: false, color: K.muted, width: 1.5, grid: { every: 1, opacity: 0.2 } });
    const ro = (S.perpRo = readoutOf(ctx, perpRows()));
    S.counter = T(perpText(), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    camNow(ctx, WD.perpBox, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(S.qp.show({ runTime: 0.9 }));
    S.q1 = S.qp.line([0, 0], () => S.hq, { name: 'ℓ₁', width: 2.5 });
    S.q2 = S.qp.line([0, 0], qOf, { name: 'ℓ₂', width: 2.5 });
    S.qMark = AN.arc(ctx.scene, [0, 0], () => S.hq, qOf, { right: true, rpx: sizeOf(ctx, 16, 12), color: K.text, width: 1.6, label: '', z: 9 });
    S.hperp = CH10.handle(ctx.scene, S.hq.slice(), { id: 'h', bounds: WD.hBounds, snap: 1, valueText: (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}` });
    let told = false;
    const update = () => {
      S.counter.setContent(perpText());
      Object.assign(ctx.store, { hq: S.hq.slice(), seen: S.perpSeen.slice() });
      if (perpDone() && !told) {
        told = true;
        try { ctx.say(PERP_DONE, 'Each slope: the other, flipped, sign changed.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.hperp.on('change', (v) => { S.hq = v.p.slice(); ctx.scene.requestRender(); });
    S.hperp.on('release', () => {
      if (S.hq[1] !== 0) {
        const m = S.hq[1] / S.hq[0];
        if (!S.perpSeen.some((x) => Math.abs(x - m) < 1e-9)) S.perpSeen.push(m);
      }
      update();
    });
    await ctx.play(AnimGroup([LaggedStart([S.q1.show(), S.q2.show()], { lagRatio: 0.4 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 }), S.hperp.show()]));
    await ctx.play(S.qMark.show());
    if (ctx.rebuilding) {
      if (ctx.store.hq) { S.hperp.setDraft(ctx.store.hq); S.hq = ctx.store.hq.slice(); }
      S.perpSeen = (ctx.store.seen || []).slice();
      S.counter.setContent(perpText());
      if (perpDone()) ctx.say(PERP_DONE, 'Each slope: the other, flipped, sign changed.');
      S.hperp.lock();
      return;
    }
    await ctx.explore({ done: perpDone, progress: () => Math.min(S.perpSeen.length, 3) });
    S.hperp.lock();
    await moveOn(ctx);
  });

  const PROD = [{ id: 'm1', text: '-1', tex: true }, { id: 'p1', text: '1', tex: true }, { id: 'zero', text: '0', tex: true }, { id: 'dep', text: 'It depends on the lines' }];
  // the after-captions quote the pair of slopes on screen (the readout's m₁ and m₂), or 4/5 and −5/4 if the dot was left on a
  // flat line, where ℓ₂ is vertical and has no slope
  const prodPair = () => {
    const h = S.hq || WD.H0;
    const [a, b] = h[1] === 0 ? ['\\tfrac{4}{5}', '-\\tfrac{5}{4}'] : [CH10.frac(h[1], h[0]).tex, CH10.frac(-h[0], h[1]).tex];
    return `$${teal(a)}$ times $${lav(b)}$`;
  };
  const PROD_SAY = {
    m1: (t) => `Right: ${t} is −1, and so is every pair you made. The new row of the readout shows it.`,
    p1: (t) => `A number times its flip is 1, but one slope is negative: ${t} is −1. The new row shows it.`,
    zero: (t) => `Neither slope is 0, so their product isn't either: ${t} is −1. The new row shows it.`,
    dep: (t) => `Try any of your pairs: ${t} is −1, and so is every other one. The new row shows it.`,
  };
  beat('product-guess', {
    learn: 'Multiply the two slopes: $m_1$ times $m_2$. What do you get, however the lines are turned?',
    teach: 'Tap one of the four boxes below.',
    ask: 'For two perpendicular lines, what is m₁ times m₂, however the lines are turned?',
    answer: '−1, for every pair: 4/5 × (−5/4) = −1, 1/2 × (−2) = −1, 3 × (−1/3) = −1. A number times its flip is 1, and the sign change makes it −1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    await ctx.play(fadeOf([S.counter], 0.3));
    const w = (S.prodW = rowOptions(ctx, PROD));
    await ctx.play(cam(ctx, WD.perpBox, ins(S.perpRo.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm1' });
    paint(ctx);
    ctx.say((PROD_SAY[g] || PROD_SAY.m1)(prodPair()), 'm₁ times m₂ is −1.');
    await ctx.play(w.reveal('m1'));
    await ctx.play(S.perpRo.showRow('prod'));
    await ctx.play(S.perpRo.flash('prod'));
    await ctx.wait(1);
  });

  // the perpendicular proof's figure: gray axes, ℓ₁ = GF and ℓ₂ = GH meeting at a right angle at G
  const perpProof = (ctx) => {
    S.gp = CH17.plane(ctx.scene, { x: WD.perpAxes.x, y: WD.perpAxes.y, numbers: false, origin: false, axisNames: false, color: K.muted, width: 1.5 });
    S.n1 = S.gp.line(WD.G, WD.F, { name: 'ℓ₁', width: 2.5 });
    S.n2 = S.gp.line(WD.G, WD.H, { name: 'ℓ₂', width: 2.5 });
    S.pG = S.gp.point('G', WD.G, { nameDeg: 200, r: 4, size: ptSize(ctx), z: 12 });
    S.gMark = AN.arc(ctx.scene, WD.G, WD.F, WD.H, { right: true, rpx: sizeOf(ctx, 16, 12), color: K.text, width: 1.6, label: '', z: 9 });
  };
  beat('need-perp', {
    learn: 'Again, a few cases aren\'t a proof. For every pair of perpendicular lines that aren\'t vertical, we must tie $m_1$ to $m_2$.',
    teach: 'Look at the two perpendicular lines.',
    ask: 'What must the proof for perpendicular lines do?',
    answer: 'Work for every pair of perpendicular lines that aren\'t vertical, and tie the two slopes m₁ and m₂ together.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    await wipe(ctx, 0.6);
    ctx.say();
    perpProof(ctx);
    S.eqs = eqsOf(ctx, { place: ctx.narrow ? 'top' : 'right' });
    camNow(ctx, WD.perpProofBox, S.eqs.inset());
    await ctx.play(S.gp.show({ runTime: 0.8 }));
    await ctx.play(LaggedStart([S.n1.show(), S.n2.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.pG.show(), S.gMark.show()]));
  });

  beat('idea-perp', {
    learn: 'The lines meet at a right angle at G. Slopes need runs and rises: where could a third side go to make a right triangle?',
    teach: 'Ask where a third side of a triangle could go.',
    ask: 'The two lines meet at a right angle at G. What third side would make a right triangle whose sides show runs and rises?',
    answer: 'A vertical segment across both lines: its pieces are rises, and the altitude from G to it is horizontal, a run both lines share (next steps).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.gMark.flash());
    await ctx.wait(ctx.rebuilding ? 0 : 2.5);
  });

  beat('cut', {
    learn: 'Cut straight up and down, across both lines: FH. Now △FGH has its right angle at G, so FH is its hypotenuse.',
    teach: 'Watch the vertical side FH draw on.',
    ask: 'What triangle does the vertical cut FH make, and which side is its hypotenuse?',
    answer: 'Triangle FGH, with its right angle at G (where the perpendicular lines meet), so FH, the side across from G, is the hypotenuse.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.pF = S.gp.point('F', WD.F, { nameDeg: 20, r: 4, size: ptSize(ctx), z: 12 });
    S.pH = S.gp.point('H', WD.H, { nameDeg: 250, r: 4, size: ptSize(ctx), z: 12 });
    S.fh = Line(WD.F, WD.H, { stroke: K.text, width: 2.5, z: 7 });
    S.tri = E.Poly([WD.F, WD.G, WD.H], { closed: true, stroke: 'none', fill: K.text, fillOpacity: 0.1, z: 3 });
    await ctx.play(Create(S.fh, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.pF.show(), S.pH.show(), FadeIn(S.tri, { runTime: 0.6 })]));
    await ctx.play(flash(S.fh));
  });

  beat('altitude', {
    learn: 'Drop the altitude from G to FH. FH is vertical, so the altitude GK is horizontal: a run that both lines share.',
    teach: 'Watch the altitude GK draw on.',
    ask: 'Why is the altitude GK horizontal, and why does that help?',
    answer: 'It is perpendicular to the vertical side FH, so it is horizontal. That makes it a run for both lines at once: ℓ₁ rises from G over it, ℓ₂ drops over it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('GK')]);
    ctx.say();
    S.gk = Line(WD.G, WD.Kp, { stroke: K.gold, width: 3, z: 8 });
    S.pK = S.gp.point('K', WD.Kp, { nameDeg: 0, r: 4, size: ptSize(ctx), z: 12 });
    S.kMark = AN.arc(ctx.scene, WD.Kp, WD.G, WD.H, { right: true, rpx: sizeOf(ctx, 14, 11), color: K.gold, width: 1.6, label: '', z: 9 });
    await ctx.play(Create(S.gk, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.pK.show(), S.kMark.show()]));
  });

  const WHICH = [{ id: 'alt', text: 'The Altitude Mean Corollary' }, { id: 'pyth', text: 'The Pythagorean Theorem' }, { id: 'mid', text: 'The Midsegment Theorem' }];
  const WHICH_SAY = {
    alt: 'Right: in a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse\'s two pieces.',
    pyth: 'That would bring in squares of slanted sides. The Altitude Mean Corollary ties the three straight pieces together.',
    mid: 'There are no midpoints here. The Altitude Mean Corollary ties the altitude GK to the pieces FK and KH.',
  };
  beat('which-result', {
    learn: 'The altitude cuts the hypotenuse into FK and KH. Which result from earlier ties FK, GK and KH together?',
    teach: 'Tap one of the three boxes below.',
    ask: 'In right triangle FGH, the altitude GK cuts the hypotenuse FH into FK and KH. Which earlier result ties FK, GK and KH together?',
    answer: 'The Altitude Mean Corollary: in a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse\'s two pieces. (The Pythagorean Theorem would bring in the slanted sides; there are no midpoints.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('FK'), TG('GK'), TV('KH')]);
    ctx.say();
    S.fk = Line(WD.F, WD.Kp, { stroke: K.pink, width: 3, z: 8 });
    S.kh = Line(WD.Kp, WD.H, { stroke: K.violet, width: 3, z: 8 });
    await ctx.play(LaggedStart([Create(S.fk, { runTime: 0.6 }), Create(S.kh, { runTime: 0.5 })], { lagRatio: 0.6 }));
    const w = (S.whichW = options(ctx, WHICH));
    await ctx.play(cam(ctx, WD.perpProofBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'alt' });
    paint(ctx, [TP('FK'), TG('GK'), TV('KH')]);
    ctx.say(WHICH_SAY[g] || WHICH_SAY.alt, 'The Altitude Mean Corollary.');
    await ctx.play(w.reveal('alt'));
    await ctx.wait(1);
  });

  const MEAN = `\\dfrac{${pink('FK')}}{${gold('GK')}} = \\dfrac{${gold('GK')}}{${vio('KH')}}`;
  beat('mean-eq', {
    learn: 'So GK is the geometric mean of FK and KH: $FK/GK = GK/KH$.',
    teach: 'Read the new equation.',
    ask: 'What equation does the Altitude Mean Corollary give here?',
    answer: 'FK/GK = GK/KH: the altitude GK is the geometric mean of the two pieces FK and KH.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('FK'), TG('GK'), TV('KH')]);
    ctx.say();
    await ctx.play(S.whichW.hide());
    await ctx.play(cam(ctx, WD.perpProofBox, S.eqs.inset(), 0.5));
    await ctx.play(S.eqs.add(MEAN, { id: 'mean' }).anim);
  });

  beat('read-m1', {
    learn: 'Now read the slopes from G. Going right, $\\ell_1$ rises FK over the run GK. So $m_1 = FK/GK$.',
    teach: 'Follow ℓ₁ from G up to F.',
    ask: 'What is ℓ₁\'s slope, read from G?',
    answer: 'From G to F the run is GK and the rise is FK, so m₁ = FK/GK.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TP('FK'), TG('GK')]);
    ctx.say();
    await ctx.play(AnimGroup([flash(S.gk), flash(S.fk)]));
    await ctx.play(S.eqs.add(`${teal('m_1')} = \\dfrac{${pink('FK')}}{${gold('GK')}}`, { id: 'n1' }).anim);
  });

  beat('read-m2', {
    learn: 'Going right from G, $\\ell_2$ goes down: over the same run GK it drops KH. A drop is a negative rise, so $m_2 = -KH/GK$.',
    teach: 'Follow ℓ₂ from G down to H.',
    ask: 'What is ℓ₂\'s slope, read from G, and why is it negative?',
    answer: 'From G to H the run is GK and the line drops KH, so its rise is −KH and m₂ = −KH/GK.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('m_2', 'tex'), TV('KH'), TG('GK')]);
    ctx.say();
    S.down = FIG.arrow(ctx, [WD.Kp[0], WD.Kp[1] - 0.1], [WD.H[0], WD.H[1] + 0.1], { off: -14 });
    await ctx.play(AnimGroup([flash(S.gk), S.down.show()]));
    await ctx.play(S.eqs.add(`${lav('m_2')} = -\\dfrac{${vio('KH')}}{${gold('GK')}}`, { id: 'n2' }).anim);
  });

  beat('m1', {
    learn: 'The left side of the mean equation, $FK/GK$, is $m_1$ itself. So $m_1 = GK/KH$.',
    teach: 'Watch m₁ fly into the equation.',
    ask: 'How does m₁ enter the equation FK/GK = GK/KH?',
    answer: 'FK/GK is m₁, so substituting gives m₁ = GK/KH.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.replace('mean', `${teal('m_1')} = \\dfrac{${gold('GK')}}{${vio('KH')}}`, { extra: ['n1'], key: [['\\dfrac{FK}{GK}', null], [null, 'm_1']], runTime: 1.3 }));
  });

  // m₂'s line, rewritten one step at a time until it says what GK/KH is; then that flies into the top line
  const N2_SOLVED = `\\dfrac{${vio('KH')}}{${gold('GK')}} = -${lav('m_2')}`;
  const N2_FLIPPED = `\\dfrac{${gold('GK')}}{${vio('KH')}} = -\\dfrac{1}{${lav('m_2')}}`;
  beat('m2-solve', {
    learn: 'The top line needs $GK/KH$ written with $m_2$. Start from $m_2$\'s line and multiply both sides by −1: $KH/GK = -m_2$.',
    teach: 'Watch the minus sign and m₂ trade sides.',
    ask: 'What do we get when we multiply both sides of m₂ = −KH/GK by −1?',
    answer: 'KH/GK = −m₂: the minus sign moves from the fraction to m₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('m_2', 'tex'), TG('GK', 'tex'), TV('KH', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.replace('n2', N2_SOLVED, { key: [['m_2', 'm_2'], ['-', '-'], ['=', '=']], runTime: 1.2 }));
  });

  beat('m2-flip', {
    learn: 'Equal numbers have equal flips, so turn both sides upside down. 1 over $-m_2$ is $-1/m_2$, so $GK/KH = -1/m_2$.',
    teach: 'Watch both sides turn upside down.',
    ask: 'Turning both sides of KH/GK = −m₂ upside down, what do we get?',
    answer: 'GK/KH = −1/m₂: the flip of KH/GK is GK/KH, and the flip of −m₂ is 1/(−m₂), which is −1/m₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('m_2', 'tex'), TG('GK', 'tex'), TV('KH', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.replace('n2', N2_FLIPPED, { key: [['KH', 'KH'], ['GK', 'GK'], ['m_2', 'm_2']], runTime: 1.3 }));
  });

  beat('sub-m2', {
    learn: 'Now put $-1/m_2$ in place of $GK/KH$ in the top line: $m_1 = -1/m_2$.',
    teach: 'Watch −1/m₂ fly into the top line.',
    ask: 'Substituting GK/KH = −1/m₂ into m₁ = GK/KH, what do we get?',
    answer: 'm₁ = −1/m₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.replace('mean', `${teal('m_1')} = -\\dfrac{1}{${lav('m_2')}}`, { extra: ['n2'], key: [['\\dfrac{GK}{KH}', null], [null, '-\\dfrac{1}{m_2}']], runTime: 1.3 }));
  });

  beat('product', {
    learn: 'Multiply both sides by $m_2$: $m_1 m_2 = -1$. So when perpendicular lines aren\'t vertical, their slopes always multiply to −1.',
    teach: 'Watch m₂ move beside m₁.',
    ask: 'What do we get when we multiply both sides of m₁ = −1/m₂ by m₂?',
    answer: 'm₁m₂ = −1: the slopes of perpendicular lines that aren\'t vertical multiply to −1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.note(`\\times\\, ${lav('m_2')}\\ \\text{on both sides}`, { id: 'x', near: 'mean' }).anim);
    await ctx.play(S.eqs.replace('mean', `${teal('m_1')}\\,${lav('m_2')} = -1`, { runTime: 1.3 }));
    await ctx.play(S.eqs.remove('x'));
  });

  beat('card-perp', {
    learn: 'That\'s the Perpendicular Slopes Theorem. To find a perpendicular slope, flip the slope over and change its sign.',
    teach: 'Read the new theorem card.',
    ask: 'What does the Perpendicular Slopes Theorem say, and how do you find a perpendicular slope?',
    answer: 'Two lines that aren\'t vertical are perpendicular iff their slopes multiply to −1. To find a perpendicular slope, turn the slope upside down and change its sign (4/5 becomes −5/4).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, CARD_PERP));
    await ctx.play(cam(ctx, WD.perpProofBox, ins(S.eqs.inset(), c.inset()), 0.6));
    await ctx.play(c.show());
  });

  beat('nonvertical', {
    learn: 'Why "aren\'t vertical"? A vertical line has no slope. So a vertical and a horizontal line, though perpendicular, have no product to take.',
    teach: 'Look at the vertical and horizontal lines.',
    ask: 'Why do both theorems leave out vertical lines?',
    answer: 'A vertical line\'s slope is undefined. A vertical and a horizontal line are perpendicular, but "undefined times 0" is not a number, so the product rule cannot apply.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    const box = [-5, -3.5, 5, 3.5];
    camNow(ctx, box, { top: 50 * ctx.uiScale });
    S.vl = Line([0, -3.5], [0, 3.5], { stroke: K.text, width: 2.5, z: 6 });
    S.hl = Line([-5, 0], [5, 0], { stroke: K.text, width: 2.5, z: 6 });
    S.vhMark = AN.arc(ctx.scene, [0, 0], [1, 0], [0, 1], { right: true, rpx: sizeOf(ctx, 16, 12), color: K.text, width: 1.6, label: '', z: 9 });
    const ls = sizeOf(ctx, 17, 14), u = ctx.uiScale;
    S.vTag = Text('slope undefined', { at: [0, 3], align: 'left', dx: 12 * u, size: ls, color: K.text, z: 22 });
    S.hTag = Text('slope 0', { at: [4.6, 0], align: 'right', dy: -16 * u, size: ls, color: K.text, z: 22 });
    await ctx.play(LaggedStart([Create(S.vl, { runTime: 0.7 }), Create(S.hl, { runTime: 0.7 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.vhMark.show(), FadeIn(S.vTag, { runTime: 0.5 }), FadeIn(S.hTag, { runTime: 0.5 })]));
    S.q = new Label('\\text{undefined} \\cdot 0 = \\ ?', { space: 'hud', at: [centerX(ctx), ctx.insets.top + 26 * u], size: sizeOf(ctx, 22, 18), color: K.muted, z: 30 });
    await ctx.play(Write(S.q, { runTime: 0.8 }));
  });

  // the confession: the two cards side by side (one above the other on a phone), each with what was proved and what was not
  beat('confess', {
    learn: 'I have to confess: both cards say "iff", but we proved only one way, from lines to slopes. The reverse is true; we\'ll use it unproved.',
    teach: 'Compare what was and wasn\'t proved.',
    ask: 'What did the lesson prove, and what did it not prove?',
    answer: 'It proved one direction of each theorem: parallel lines have equal slopes, and perpendicular lines have slopes that multiply to −1. The reverse directions (equal slopes make lines parallel; a product of −1 makes them perpendicular) are true but were not proved here.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    const n = ctx.narrow, u = ctx.uiScale;
    // side by side on a laptop: each card is half the stage less a gap, in UI units, so the larger teaching text cannot make them overlap
    const bi = ctx.scene.baseInsets || { left: 0, right: 0 };
    const cw = Math.min(420, Math.floor(((ctx.size.w - bi.left - bi.right) / ctx.uiScale - 64) / 2));
    const side = (dir) => ({ x: () => dir * Math.round((cw / 2 + 12) * ctx.uiScale), bottom: () => Math.round(ctx.size.h * 0.16) });
    S.c1 = n ? CH10.card(ctx.scene, CARD_PAR, { place: 'top', width: 560 }) : CH10.card(ctx.scene, CARD_PAR, { place: 'bottom', width: cw, offset: side(-1) });
    S.c2 = n ? CH10.card(ctx.scene, CARD_PERP, { place: 'bottom', width: 560 }) : CH10.card(ctx.scene, CARD_PERP, { place: 'bottom', width: cw, offset: side(1) });
    await ctx.play(LaggedStart([S.c1.show({ runTime: 0.6 }), S.c2.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    // two lines for each card: above it on a laptop; below the top card and above the bottom card on a phone
    const sz = n ? 12 : 15, gap = (n ? 16 : 21) * u;
    const rowsOf = (card, a, b, below) => {
      const at = (k) => () => { const r = card.rect(); const x = r.x + (n ? 0 : 4 * u); return below ? [x, r.y + r.h + 10 * u + k * gap] : [x, r.y - 10 * u - (1 - k) * gap]; };
      return [T(`proved: ${a}`, at(0), { align: 'left', valign: below ? 'top' : 'bottom', size: sz, color: K.text }),
        T(`not proved here: ${b}`, at(1), { align: 'left', valign: below ? 'top' : 'bottom', size: sz, color: K.muted })];
    };
    S.r1 = rowsOf(S.c1, 'parallel → equal slopes', 'equal slopes → parallel', n);
    S.r2 = rowsOf(S.c2, 'perpendicular → product −1', 'product −1 → perpendicular', false);
    await ctx.play(AnimGroup([S.c1.flash(), S.c2.flash()]));
    await ctx.play(LaggedStart([FadeIn(S.r1[0], { runTime: 0.5 }), FadeIn(S.r2[0], { runTime: 0.5 })], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart([FadeIn(S.r1[1], { runTime: 0.5 }), FadeIn(S.r2[1], { runTime: 0.5 })], { lagRatio: 0.4 }));
  });

  // ================================================================== your turn
  const ytSmallPlane = (ctx) => CH17.plane(ctx.scene, { x: WD.ytSmall.x, y: WD.ytSmall.y, ticks: { every: 1, label: 5 }, grid: { every: 1, opacity: 0.2 } });
  // on a phone the plane is small, so the points carry only their names and their coordinates go in a line above the plane
  const ytPts = (ctx, P) => {
    const sz = ptSize(ctx), c = !ctx.narrow;
    S.pJ = P.point('J', WD.J, { coords: c, nameDeg: 150, r: 4, size: sz, z: 12 });
    S.pK = P.point('K', WD.Kj, { coords: c, nameDeg: 120, r: 4, size: sz, z: 12 });
    S.pL = P.point('L', WD.L, { coords: c, nameDeg: -90, r: 4, size: sz, z: 12 });
  };
  const YT = [{ id: 'm27', text: 'y = -27', tex: true }, { id: 'p23', text: 'y = 23', tex: true }, { id: 'm11', text: 'y = -11', tex: true }, { id: 'p7', text: 'y = 7', tex: true }];
  const YT_SAY = {
    m27: 'Right: LN needs slope $-\\tfrac{5}{3}$. Its run is 18 − 3 = 15 and its rise is y − (−2) = y + 2, so y + 2 = −25 and y = −27.',
    p23: 'Tempting, but no. The next step shows why.',
    m11: 'That gives LN the slope −9/15 = −3/5: the sign changed, but not flipped over. It needs $-\\tfrac{5}{3}$, so y = −27.',
    p7: 'That gives LN the slope 9/15 = 3/5, equal to JK\'s: parallel, not perpendicular. It needs $-\\tfrac{5}{3}$, so y = −27.',
  };
  // LN's rise y − (−2) = y + 2 pink and its run 15 gold, like every rise and run in the lesson
  const YT1 = `\\dfrac{${pink('y + 2')}}{${gold('15')}} = ${lav('-\\dfrac{5}{3}')}`;
  beat('your-turn', {
    learn: 'Your turn. JK has slope $\\tfrac{3}{5}$. For which y does the point N(18, y) make LN perpendicular to JK?',
    teach: 'Tap one of the four boxes below.',
    ask: 'J(0, 1), K(5, 4) and L(3, −2): JK has slope 3/5. For which y does N(18, y) make LN perpendicular to JK?',
    answer: 'y = −27. LN needs slope −5/3 (3/5 flipped over, sign changed). Its run is 18 − 3 = 15, so its rise is −25 and y = −2 − 25 = −27. The tempting y = 23 flips without changing the sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{3}{5}')]);
    await wipe(ctx, 0.6);
    ctx.say();
    S.ys = ytSmallPlane(ctx);
    S.eqs = eqsOf(ctx, { maxNarrow: 3 });
    const w = (S.ytW = rowOptions(ctx, YT, { markWrong: true }));
    camNow(ctx, WD.ytSmallBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.ys.show({ runTime: 0.9 }));
    ytPts(ctx, S.ys);
    S.jk = S.ys.line(WD.J, WD.Kj, { width: 2.5 });
    await ctx.play(Succession([AnimGroup([S.pJ.show(), S.pK.show()]), S.jk.show({ runTime: 0.7 }), S.pL.show()]));
    if (ctx.narrow) await ctx.play(S.eqs.add('\\mathrm{J}(0,\\ 1)\\quad \\mathrm{K}(5,\\ 4)\\quad \\mathrm{L}(3,\\ -2)', { id: 'pts' }).anim);
    S.jkTag = slopeTag(ctx, '\\tfrac{3}{5}', [6.8, 3.6], K.teal);
    S.guide = Line([WD.Nx, WD.ytSmall.y[0]], [WD.Nx, WD.ytSmall.y[1]], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    // on a phone the plane is too small for the full name beside the 3/5 tag, so the guide is marked just N?
    S.nTag = new Label(ctx.narrow ? '\\mathrm{N}\\,?' : '\\mathrm{N}(18,\\ y)\\,?', { at: [WD.Nx, 4.6], align: 'right', dx: -10 * ctx.uiScale, size: ptSize(ctx), color: K.muted, z: 22 });
    await ctx.play(AnimGroup([Write(S.jkTag, { runTime: 0.5 }), Create(S.guide, { runTime: 0.8 }), FadeIn(S.nTag, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm27' });
    paint(ctx, [TL('-\\tfrac{5}{3}'), TP('y + 2', 'text')]);
    ctx.say(YT_SAY[g] || YT_SAY.m27, 'y = −27.');
    await ctx.play(w.reveal('m27'));
    await ctx.play(S.eqs.add(YT1, { id: 'yt' }).anim);
    await ctx.play(S.eqs.replace('yt', `${pink('y + 2')} = ${pink('-25')}`, { key: [[`\\dfrac{y + 2}{15}`, 'y + 2']], runTime: 1.2 }));
    await ctx.play(S.eqs.add('y = -27', { id: 'y' }).anim);
    await ctx.wait(1);
  });

  // the gray guide x = 18 stretches down the tall plane
  const stretchGuide = (m) => { m.pts = [[WD.Nx, WD.ytPlane.y[0]], [WD.Nx, WD.ytPlane.y[1]]]; return E.Wait(0.01); };
  // the yellow line through L with slope 5/3 (the tempting answer) and the blue line LN that turns from it to slope −5/3
  const deg53 = Math.atan(5 / 3) * 180 / Math.PI;
  // both are segments that end inside the tall plane, clear of the axes' arrowheads: from `back` units behind L to where the
  // direction leaves the plane, or to N once the line points at it
  const LN = Math.hypot(WD.N[0] - WD.L[0], WD.N[1] - WD.L[1]);
  const span = (deg, back) => {
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), [x0, x1] = WD.ytPlane.x, [y0, y1] = WD.ytPlane.y;
    const out = [LN];
    if (c > 1e-9) out.push((x1 - WD.L[0]) / c); else if (c < -1e-9) out.push((x0 - WD.L[0]) / c);
    if (s > 1e-9) out.push((y1 - WD.L[1]) / s); else if (s < -1e-9) out.push((y0 - WD.L[1]) / s);
    const b = Math.min(...out);
    return [[WD.L[0] - back * c, WD.L[1] - back * s], [WD.L[0] + b * c, WD.L[1] + b * s]];
  };
  beat('your-turn-why', {
    learn: 'y = 23 gives LN the slope $\\tfrac{5}{3}$: flipped, but its sign wasn\'t changed. $\\tfrac{3}{5}$ times $\\tfrac{5}{3}$ is +1, not −1, so the lines aren\'t perpendicular.',
    teach: 'Watch the line turn about L.',
    ask: 'Why is y = 23 wrong?',
    answer: 'It gives LN slope 25/15 = 5/3: 3/5 flipped but with its sign unchanged. 3/5 × 5/3 = +1, not −1, so LN is not perpendicular to JK; it needs −5/3, which gives y = −27.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{3}{5}'), ['\\tfrac{5}{3}', K.guess], ['y = 23', K.guess, 'text']]);
    ctx.say();
    await ctx.play(S.ytW.hide());
    // the plane grows downward to reach N(18, −27): the tall plane fades in as the view widens
    // (no axis names and a tick every 5: on a laptop this plane is narrow, and a tick for every unit would be a dense ladder)
    S.yt = CH17.plane(ctx.scene, { x: WD.ytPlane.x, y: WD.ytPlane.y, axisNames: false, ticks: { every: 5, label: 5 }, grid: { every: 5, opacity: 0.2 } });
    await ctx.play(AnimGroup([S.ys.hide(), fadeOf([S.nTag, S.jkTag], 0.4), S.yt.show({ runTime: 0.8 }), cam(ctx, WD.ytBox, S.eqs.inset(), 1)]));
    // JK now runs across the tall plane; on the smaller scale J, K and L keep only their names
    for (const p of [S.pJ, S.pK, S.pL]) p.setLabel(false);
    S.jk2 = S.yt.line(WD.J, WD.Kj, { width: 2.5 });
    await ctx.play(AnimGroup([fadeOf(S.jk.mobs, 0.3), S.jk2.show({ runTime: 0.3 }), stretchGuide(S.guide)]));
    // the yellow line stops where it crosses JK (not at a right angle), short of JK's arrowhead at the top edge
    S.yel = Line(span(deg53, 7)[0], FIG.meetJK(5 / 3), { stroke: K.guess, width: 2.5, dash: '8 6', z: 6 });
    S.y23 = new Label('y = 23', { at: [1, -8], align: 'left', dx: 0, size: sizeOf(ctx, 18, 14), color: K.guess, z: 22 });
    await ctx.play(AnimGroup([Create(S.yel, { runTime: 0.8 }), FadeIn(S.y23, { runTime: 0.5 })]));
    // the product check: flipped without the sign change multiplies to +1
    await ctx.play(S.eqs.add(`${teal('\\tfrac{3}{5}')} \\cdot ${col(K.guess, '\\tfrac{5}{3}')} = +1`, { id: 'chk' }).anim);
    S.turn = { deg: deg53 };
    // LN reaches just past where it will cross JK (4.1 units up-left of L), so its end stays clear of the y-axis and of J
    S.blue = Line(...span(deg53, 4.7), { stroke: K.truth, width: 2.5, z: 7 });
    S.blue.addUpdater(() => { S.blue.pts = span(S.turn.deg, 4.7); });
    await ctx.play(Create(S.blue, { runTime: 0.4 }));
    await ctx.play(E.tween(S.turn, { deg: -deg53 }, { runTime: 1.6 }));
    S.pN = S.yt.point('N', WD.N, { coords: true, nameDeg: 180, r: 4, size: ptSize(ctx), color: K.truth, z: 12 });
    const meet = FIG.meetJK(-5 / 3);
    S.mMark = AN.arc(ctx.scene, meet, WD.Kj, WD.L, { right: true, rpx: sizeOf(ctx, 14, 11), color: K.truth, width: 1.6, label: '', z: 9 });
    await ctx.play(AnimGroup([S.pN.show(), S.mMark.show()]));
    await ctx.play(S.eqs.add(`${teal('\\tfrac{3}{5}')} \\cdot \\left(${lav('-\\tfrac{5}{3}')}\\right) = -1`, { id: 'ok' }).anim);
  });

  // ================================================================== back to the runner
  beat('resolve', {
    learn: 'Back to the runner. AB and CD have equal slopes, so they\'re parallel. The slopes of CD and DE multiply to −1, so they\'re perpendicular.',
    teach: 'Spot the parallel and perpendicular limbs.',
    ask: 'Using the two theorems, what can we say about the runner\'s limbs AB, CD and DE?',
    answer: 'AB and CD both have slope 4/5, so they are parallel (Parallel Slopes Theorem). CD and DE have slopes 4/5 and −5/4, and 4/5 × (−5/4) = −1, so the thigh and shin are perpendicular (Perpendicular Slopes Theorem).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    buildRunner(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, runnerBox(ctx), S.eqs.inset());
    await ctx.play(AnimGroup([S.rp.show({ parts: ['grid'], runTime: 0.6 }), S.run.show()]));
    const pts = runnerPoints(ctx);
    await ctx.play(AnimGroup([...pts.map((p) => p.show({ runTime: 0.3 })), S.run.dim()]));
    S.abT = abTag(ctx); S.cdT = cdTag(ctx); S.deT = deTag(ctx);
    await ctx.play(AnimGroup([flash(S.run.named.AB), flash(S.run.named.CD), Write(S.abT, { runTime: 0.5 }), Write(S.cdT, { runTime: 0.5 })]));
    await ctx.play(S.eqs.add(`AB \\parallel CD`, { id: 'p' }).anim);
    S.dMark = AN.arc(ctx.scene, WD.D, WD.C, WD.E, { right: true, rpx: sizeOf(ctx, 14, 11), color: K.text, width: 1.6, label: '', z: 9 });
    await ctx.play(AnimGroup([Write(S.deT, { runTime: 0.5 }), S.dMark.show()]));
    await ctx.play(S.eqs.add(`${teal('\\tfrac{4}{5}')} \\cdot \\left(${lav('-\\tfrac{5}{4}')}\\right) = -1`, { id: 'q' }).anim);
    await ctx.play(S.eqs.add(`CD \\perp DE`, { id: 'r' }).anim);
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Two lines that aren\'t vertical are parallel iff they have equal slopes: ${m_1 = m_2}$.',
    'Two lines that aren\'t vertical are perpendicular iff their slopes multiply to −1: ${m_1\\,m_2 = -1}$.',
    'To get a perpendicular slope, flip the slope over and change its sign: $\\tfrac{4}{5}$ becomes $-\\tfrac{5}{4}$.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep: when lines are parallel, when they\'re perpendicular, and how to find a perpendicular slope.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Two lines that aren\'t vertical are parallel iff they have equal slopes, and perpendicular iff their slopes multiply to −1. To get a perpendicular slope, flip the slope over and change its sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m_1', 'tex'), TL('m_2', 'tex'), TT('\\tfrac{4}{5}'), TL('-\\tfrac{5}{4}')]);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 720 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a tightrope walker climbs a long sloping wire. Where is he when he\'s halfway up? Coordinates make it easy to say.',
    teach: 'Next: The Midpoint Formula',
    ask: 'A tightrope walker climbs a straight wire from (0, 0) to (54, 45). Where is he halfway up?',
    answer: 'The next lesson shows that the midpoint averages the ends\' coordinates: (27, 22.5).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WD.teaserBox);
    const wire = Line(WD.wireA, WD.wireB, { stroke: K.text, width: 2.5, z: 5 });
    const ground = Line([-3, 0], [58, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const t = 0.38, at = [WD.wireB[0] * t, WD.wireB[1] * t];
    const walker = new E.Dot(at, { r: 7, style: { fill: K.text, stroke: 'none', width: 0 }, z: 10 });
    const tag = Text('halfway?', { at: [27, 22.5], align: 'left', dx: 14 * ctx.uiScale, dy: 10 * ctx.uiScale, size: sizeOf(ctx, 17, 14), color: K.muted, z: 22 });
    const tick = Line([27 - 1.2, 22.5 + 1.44], [27 + 1.2, 22.5 - 1.44], { stroke: K.muted, width: 2, z: 6 });
    await ctx.play(AnimGroup([Create(ground, { runTime: 0.6 }), Create(wire, { runTime: 1 })]));
    await ctx.play(AnimGroup([FadeIn(walker, { runTime: 0.4 }), Create(tick, { runTime: 0.4 }), FadeIn(tag, { runTime: 0.5 })]));
  });

  root.LESSON = { title: 'Parallel and Perpendicular Lines', beats, tint: [] };
})(window);
