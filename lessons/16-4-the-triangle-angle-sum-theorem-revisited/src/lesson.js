// "The Triangle Angle Sum Theorem Revisited": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every
// beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats
// reuse; the first real beat (mountains) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal the first pair of equal angles (∠1 and ∠5 in the angle-sum proof; ∠1 with ∠A and ∠D in the
// similarity proof; ∠1 and ∠2 in the semicircle), gold the second pair (∠4 and ∠6; ∠2 with ∠C and ∠F; ∠3 and ∠4), violet ∠3 and
// ∠4 of the similarity proof (the angles that make linear pairs), lavender the inscribed angle ∠ALB. Segments, points, names and
// every other angle white; helpers, notes and light rays gray. The learner's guess yellow, the truth blue; green and red only
// mean right and wrong.
(function (root) {
  const { Line, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, ll = CH16.ll;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.remove(...ctx.scene.mobs.slice());
    if (S.sp) { S.sp.destroy(); S.sp = null; }
    S.card = null;
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const mA = (v) => `\\measuredangle ${v}`;
  const DEG = '^{\\circ}';
  const tl = (v) => col(K.teal, mA(v)), gd = (v) => col(K.gold, mA(v)), vi = (v) => col(K.peri, mA(v));
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = o.width || (ctx.narrow ? 360 : 560);
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // one card at a time: a new card sends the last one away
  const newCard = (ctx, C, o) => { const was = S.card; S.card = cardOf(ctx, C.name, C.text, o); return { card: S.card, away: was ? was.hide() : E.Wait(0.01) }; };
  const cardAway = () => { const c = S.card; S.card = null; return c ? c.hide() : E.Wait(0.01); };
  // a gray counter just above the caption band, and a line of words at the top of the stage
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const topAt = (ctx) => [centerX(ctx), ctx.insets.top + 16 * ctx.uiScale];
  const topIns = (ctx) => ({ top: Math.round(34 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const readout = (ctx, rows, o = {}) => CH10.readout(ctx.scene, rows, Object.assign({ place: 'top', size: ctx.narrow ? 16 : 19 }, o));
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 320, place: ctx.narrow ? 'top' : 'right' }, o));
  const recolor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().filter(Boolean).map((m) => E.Transform(m, { stroke: color }, { runTime })));
  const arcColor = (arc, color) => AnimGroup([E.Transform(arc, { stroke: color }, { runTime: 0.6 }), new E.Anim({ runTime: 0.01 }, { finish: () => { arc.set({ color }); } })]);
  const sz = (ctx) => (ctx.narrow ? 17 : 19);

  // ---------------------------------------------------------------- tints: each set colors the symbols of one figure
  const pair = (n, c) => [[`\\angle ${n}`, c], [`\\measuredangle ${n}`, c]];
  const TH3 = [...pair(1, K.teal), ...pair(5, K.teal), ...pair(4, K.gold), ...pair(6, K.gold)];   // the angle-sum proof
  const TH4 = [...pair(1, K.teal), ...pair(2, K.gold)];                                            // the similarity proof
  const TYT = [...pair('ALB', K.lav)];                                                              // the semicircle
  const ALL = [...new Set([...TH3, ...TH4, ...TYT].map(([p]) => p))];
  const tintOnly = (ctx, ...sets) => { ctx.tint([...ALL.map((p) => [p, null]), ...sets.flat()]); };

  // ---------------------------------------------------------------- the table of the three geometries
  const COLS = ['Euclidean', 'Lobachevskian', 'Riemannian'];
  const ROW = {
    sum: (lob) => ({ id: 'sum', label: 'angle sum of a triangle', cells: [`180${DEG}`, lob, `\\text{more than } 180${DEG}`] }),
    par: { id: 'par', label: 'parallels through a point off a line', cells: ['\\text{exactly one}', '\\text{more than one}', '\\text{none}'] },
    top: { id: 'top', label: 'summit angles of a Saccheri quadrilateral', cells: ['\\text{right}', '\\text{acute}', '\\text{obtuse}'] },
  };
  const LESS = `\\text{less than } 180${DEG}`;
  const makeTable = (ctx, rows, o = {}) => CH16.table(ctx.scene, Object.assign({ cols: COLS, rows, size: ctx.narrow ? 14 : 17 }, o));

  // ================================================================== Gauss's triangle of mountain tops (hook)
  beat('mountains', {
    learn: 'In Lobachevsky’s day, Gauss measured a giant triangle whose sides were beams of light between three mountain tops.',
    teach: 'Gauss’s triangle of mountain tops.',
    ask: 'What did Gauss measure?',
    answer: 'A huge triangle whose corners were three mountain tops in Germany and whose sides were beams of light sent between them. Its sides ran from about 60 to 110 kilometers.',
  }, async (ctx) => {
    reset();
    tintOnly(ctx);
    ctx.say();
    S.mt = { k: 1 };
    S.pk = FIG.peaks(ctx, S.mt);
    camNow(ctx, FIG.PEAKS_BOX);
    await ctx.play(S.pk.show());
  });

  beat('predictions', {
    learn: 'He was testing which geometry fits space: Euclidean says the angles add to 180°, Riemannian (as on a sphere) says more.',
    teach: 'What each geometry predicts.',
    ask: 'What does each geometry predict for the angle sum of a triangle?',
    answer: 'Euclidean geometry: exactly 180° (the Triangle Angle Sum Theorem). Riemannian geometry: more than 180°, as on a sphere. The Lobachevskian entry is left open, to be predicted and then proved.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    S.tabOff = { b: 0 };
    const tb = (S.table = makeTable(ctx, [ROW.sum(null)], { place: n ? 'full' : 'bottom', offset: { bottom: () => S.tabOff.b } }));
    if (n) await ctx.play(fadeOf(S.pk.mobs, 0.6));
    else await ctx.play(cam(ctx, FIG.PEAKS_BOX, tb.inset(), 0.9));
    await ctx.play(tb.show({ lag: 0.5 }));
  });

  const LOB_OPTS = [{ id: 'less', text: 'Less than 180°' }, { id: 'eq', text: 'Exactly 180°' }, { id: 'more', text: 'More than 180°' }];
  beat('lob-q', {
    learn: 'And in Lobachevskian geometry? Predict a triangle’s angle sum there: tap one of the three boxes below. We will prove the answer soon.',
    teach: 'Tap one of the three angle sums below.',
    ask: 'What do the angles of a triangle add to in Lobachevskian geometry?',
    answer: 'Held until the proof: less than 180° (the Lobachevskian Angle Sum Theorem).',
  }, async (ctx) => {
    ctx.say();
    const tb = S.table, w = (S.opts = options(ctx, LOB_OPTS));
    const wb = w.inset().bottom || 0, tbB = (tb.inset().bottom || 0) + wb;
    await ctx.play(AnimGroup([E.tween(S.tabOff, { b: wb }, { runTime: 0.6 }), ctx.narrow ? E.Wait(0.01) : cam(ctx, FIG.PEAKS_BOX, { bottom: tbB }, 0.6)]));
    await ctx.play(w.show());
    await ctx.play(tb.flash('sum'));
    S.lobGuess = await ctx.ask(w, { default: 'less' });
    ctx.say('Your guess is saved. We will prove the answer from the Lobachevskian Postulate in a moment.', 'Guess saved; we prove it soon.');
    await ctx.wait(2.5);
  });

  beat('seconds', {
    learn: 'His angles added to within a few seconds of 180°, a bit more. A second is 1/60 of a minute; a minute is 1/60 of a degree.',
    teach: '180° plus a few seconds.',
    ask: 'What did the angles of Gauss’s triangle add to?',
    answer: 'To within a few seconds of 180°, slightly more. A second is 1/60 of a minute, and a minute is 1/60 of a degree, so a few seconds is a tiny fraction of a degree.',
  }, async (ctx) => {
    ctx.say();
    const tb = S.table, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), E.tween(S.tabOff, { b: 0 }, { runTime: 0.6 })]));
    await ctx.play(tb.shrink({ runTime: 0.8 }));
    if (n) { camNow(ctx, FIG.PEAKS_BOX, tb.inset()); await ctx.play(S.pk.quick()); } else await ctx.play(cam(ctx, FIG.PEAKS_BOX, tb.inset(), 0.8));
    await ctx.play(S.pk.showSum());
  });

  const GAUSS_OPTS = [{ id: 'riem', text: 'Riemannian: the sum was over 180°' }, { id: 'euc', text: 'Euclidean: the sum was about 180°' }, { id: 'none', text: 'Nothing certain yet' }];
  beat('gauss-q', {
    learn: 'So which geometry did Gauss’s measurement show our space follows? Tap one of the three boxes below; we will come back to it.',
    teach: 'Tap one of the three answers below.',
    ask: 'Which geometry did Gauss’s measurement show that space follows?',
    answer: 'Held until the end: nothing certain. A few seconds over 180° could be measuring error, and the triangle was far too small, since in both non-Euclidean geometries small triangles come very close to 180°.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, GAUSS_OPTS));
    await ctx.play(cam(ctx, FIG.PEAKS_BOX, ins(S.table.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.gaussGuess = await ctx.ask(w, { default: 'none' });
    ctx.say('Your guess is saved. First, let’s prove what Lobachevskian geometry really says about the angle sum.', 'Guess saved; we return at the end.');
    await ctx.play(S.pk.note.scene ? Indicate(S.pk.note, { scale: 1.1, runTime: 0.8 }) : E.Wait(0.01));
    await ctx.wait(1.5);
  });

  // ================================================================== the Lobachevskian Angle Sum Theorem
  // the figure draws no names and no ticks of its own: the lesson places them (as in the previous lesson), so D and E sit above
  // line FH, clear of the slanted sides
  const MID_HEAD = { A: 90, B: 225, C: 315, D: 118, E: 62, G: 270, F: 135, H: 45 };
  const makeMid = (ctx) => {
    const MF = FIG.midAt(ctx);
    const m = CH16.midfig(ctx.scene, { A: MF.A, B: MF.B, C: MF.C, bow: MF.bow, names: false, ticks: { AD: 0, AE: 0, DF: 0, EH: 0 } });
    const P = (id) => m.p(id), sc = ctx.scene;
    S.mNames = {};
    for (const id of Object.keys(MID_HEAD)) S.mNames[id] = FIG.name(ctx, P(id), id, MID_HEAD[id], { gap: 8 });
    const at = (p, q, t) => () => { const a = p(), b = q(); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    S.tMid = [[P('A'), P('D'), 1], [P('D'), P('B'), 1], [P('A'), P('E'), 2], [P('E'), P('C'), 2]].map(([p, q, k]) => CH5.ticks(sc, p, q, k, { color: K.text }));
    S.tEnds = [[P('D'), at(P('D'), P('F'), 0.84), 1], [P('D'), P('G'), 1], [P('G'), P('E'), 2], [P('E'), at(P('E'), P('H'), 0.84), 2]].map(([p, q, k]) => CH5.ticks(sc, p, q, k, { color: K.text }));
    return m;
  };
  const stageOf = (m, name, ids, runTime = 0.8) => Succession([m.stage(name, { runTime }), AnimGroup(ids.map((i) => Write(S.mNames[i], { runTime: 0.4 })))]);
  const midBox = (ctx) => { const b = FIG.midBox(ctx); return [b[0], b[1] - 0.5, b[2], b[3]]; };
  const midIns = (ctx, ...more) => ins(S.eqs ? S.eqs.inset() : null, ...more);

  beat('th3-need', {
    learn: 'Now the proof of $\\measuredangle A + \\measuredangle B + \\measuredangle C < 180°$. The Euclidean proof drew a parallel through A; that needs the Parallel Postulate, gone here.',
    teach: 'Goal: $\\measuredangle A + \\measuredangle B + \\measuredangle C < 180°$.',
    ask: 'Why can’t the Euclidean proof of the angle sum be used in Lobachevskian geometry?',
    answer: 'It drew the parallel to BC through A and used the angles that parallel makes; that rests on the Parallel Postulate, which Lobachevskian geometry replaces. We need a proof that uses only what still holds.',
  }, async (ctx) => {
    await wipe(ctx);
    tintOnly(ctx, TH3);
    ctx.say();
    const m = (S.mf = makeMid(ctx));
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, midBox(ctx), eq.inset());
    await ctx.play(stageOf(m, 'tri', ['A', 'B', 'C'], 0.9));
    S.bent = FIG.word(ctx, () => m.bc.at(0.5)(), 'drawn bent, as before', 270, { gap: 10, size: ctx.narrow ? 13 : 15 });
    await ctx.play(Write(S.bent, { runTime: 0.6 }));
    await ctx.play(eq.add(`${mA('A')} + ${mA('B')} + ${mA('C')} < 180${DEG} \\;?`, { id: 'goal', color: K.muted }).anim);
  });

  const IDEA_OPTS = [{ id: 'bfhc', text: 'The Saccheri quadrilateral BFHC again' }, { id: 'par', text: 'A parallel to BC through A' }, { id: 'alt', text: 'An altitude from A to BC' }];
  const IDEA_SAY = {
    bfhc: 'Yes. The midsegment proof built a Saccheri quadrilateral BFHC on any triangle, and its summit angles are acute. We can use that.',
    par: 'That is the Euclidean proof, and it needs the Parallel Postulate. Build the Saccheri quadrilateral BFHC instead.',
    alt: 'An altitude makes two right triangles, but we know nothing new about their angle sums. Build the Saccheri quadrilateral BFHC instead.',
  };
  beat('th3-idea', {
    learn: 'What can we build on △ABC instead, using only what still holds here? Tap one of the three boxes below.',
    teach: 'Tap BFHC, a parallel or an altitude below.',
    ask: 'What can be built on △ABC to compare its angles with 180°, without the Parallel Postulate?',
    answer: 'The Saccheri quadrilateral BFHC from the proof of the Lobachevskian Midsegment Theorem: it can be built on any triangle, and its summit angles are acute.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, IDEA_OPTS));
    await ctx.play(cam(ctx, midBox(ctx), midIns(ctx, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'bfhc' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.bfhc, 'Build BFHC again.');
    await ctx.play(w.reveal('bfhc'));
    await ctx.wait(1.5);
  });

  beat('th3-build', {
    learn: 'As before: midpoints D and E, AG ⊥ line DE, DF = DG and EH = EG, then BF and CH. BFHC is a Saccheri quadrilateral.',
    teach: 'BFHC: a Saccheri quadrilateral.',
    ask: 'How is the Saccheri quadrilateral BFHC built on △ABC?',
    answer: 'D and E are the midpoints of AB and AC; AG is perpendicular to line DE; F and H lie on that line with DF = DG and EH = EG; BF and CH are drawn. As the previous lesson proved, BF = AG = CH and the angles at F and H are right, so BFHC is a Saccheri quadrilateral with base FH and summit BC.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.bent, 0.4)]));
    await ctx.play(cam(ctx, midBox(ctx), midIns(ctx), 0.5));
    await ctx.play(stageOf(m, 'mid', ['D', 'E'], 0.5));
    await ctx.play(AnimGroup(S.tMid.map((t) => t.show())));
    await ctx.play(stageOf(m, 'foot', ['G'], 0.5));
    await ctx.play(AnimGroup(S.tMid.map((t) => t.hide())));
    await ctx.play(stageOf(m, 'ends', ['F', 'H'], 0.5));
    await ctx.play(AnimGroup(S.tEnds.map((t) => t.show())));
    await ctx.play(m.stage('legs', { runTime: 0.5 }));
    await ctx.play(m.stage('quad', { runTime: 0.5 }));
    S.quadFill = m.tri(['B', 'F', 'H', 'C'], { fill: K.text, opacity: 0.1 });
    await ctx.play(S.quadFill.show());
  });

  // a gray word inside an angle mark
  const angleWord = (ctx, arc, s) => FIG.halo(new Label(`\\text{${s}}`, { at: () => arc.mid(2.4), size: ctx.narrow ? 13 : 15, color: K.muted, z: 22 }));
  beat('th3-acute', {
    learn: 'Its summit angles ∠FBC and ∠HCB are acute, so together they are less than 180°. Split each in two: $\\measuredangle 1 + \\measuredangle 2 + \\measuredangle 3 + \\measuredangle 4 < 180°$.',
    teach: '$\\measuredangle 1 + \\measuredangle 2 + \\measuredangle 3 + \\measuredangle 4 < 180°$.',
    ask: 'Why is ∡1 + ∡2 + ∡3 + ∡4 < 180°?',
    answer: 'BFHC is a Saccheri quadrilateral, so by the Lobachevskian Postulate its summit angles ∠FBC and ∠HCB are acute: each is under 90°, so together they are under 180°. ∠FBC splits into ∠1 and ∠2, and ∠HCB into ∠3 and ∠4.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf, eq = S.eqs;
    await ctx.play(fadeOf(S.quadFill.mobs, 0.4));
    S.sB = m.summitAngle('B', { color: K.text, radius: 30, right: false });
    S.sC = m.summitAngle('C', { color: K.text, radius: 30, right: false });
    S.acute = [angleWord(ctx, S.sB, 'acute'), angleWord(ctx, S.sC, 'acute')];
    await ctx.play(AnimGroup([S.sB.show({ runTime: 0.5 }), S.sC.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup(S.acute.map((w) => Write(w, { runTime: 0.5 }))));
    await ctx.play(eq.add(`${mA('FBC')} + ${mA('HCB')} < 180${DEG}`, { id: 'l' }).anim);
    await ctx.play(AnimGroup([S.sB.hide(), S.sC.hide(), fadeOf(S.acute, 0.4)]));
    S.a = {
      1: m.angle(1, { color: K.teal, radius: 34 }), 2: m.angle(2, { color: K.text, radius: 34 }),
      3: m.angle(3, { color: K.text, radius: 34 }), 4: m.angle(4, { color: K.gold, radius: 34 }),
    };
    await ctx.play(LaggedStart([1, 2, 3, 4].map((k) => S.a[k].show({ runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(eq.replace('l', `${tl(1)} + ${mA(2)} + ${mA(3)} + ${gd(4)} < 180${DEG}`,
      { extra: [1, 2, 3, 4].map((k) => S.a[k].parts.label), runTime: 1.2 }));
  });

  const PICK_OPTS = [{ id: 'a5', text: '∠5' }, { id: 'a6', text: '∠6' }, { id: 'a2', text: '∠2' }];
  const PICK_SAY = {
    a5: 'Yes: △ADG ≅ △BDF, as the last lesson proved, so $\\measuredangle 1 = \\measuredangle 5$. In the same way △AEG ≅ △CEH, so the angle at C matches $\\angle 6$.',
    a6: 'No: $\\angle 6$ lies in △AEG, the partner of △CEH, so it matches the angle at C. The partner of △BDF, where $\\angle 1$ lies, is △ADG, holding $\\angle 5$.',
    a2: '∠2 is an angle of △ABC itself. $\\angle 1$ lies in △BDF, which is congruent to △ADG, where its partner is $\\angle 5$.',
  };
  const T56 = [...pair(5, null), ...pair(6, null)];
  beat('th3-pick', {
    learn: '∠5 and ∠6 are the two parts of ∠A, on either side of AG. Which of them equals $\\angle 1$? Tap one of the three boxes below.',
    teach: 'Tap ∠5, ∠6 or ∠2 below.',
    ask: 'Which angle equals ∠1?',
    answer: '∠5: △ADG ≅ △BDF (S.A.S., as the previous lesson proved), and ∠1 and ∠5 are matching angles. Likewise △AEG ≅ △CEH, so ∠4 = ∠6.',
  }, async (ctx) => {
    ctx.tint(T56);
    ctx.say();
    const m = S.mf;
    S.a[5] = m.angle(5, { color: K.text, radius: 34 });
    S.a[6] = m.angle(6, { color: K.text, radius: 34 });
    await ctx.play(AnimGroup([S.a[5].show({ runTime: 0.5 }), S.a[6].show({ runTime: 0.5 })]));
    const w = (S.opts = options(ctx, PICK_OPTS));
    await ctx.play(cam(ctx, midBox(ctx), midIns(ctx, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a5' });
    ctx.tint(TH3);
    ctx.say(PICK_SAY[g] || PICK_SAY.a5, '$\\measuredangle 1 = \\measuredangle 5$, and likewise for ∠6.');
    const t1 = m.tri(['A', 'D', 'G'], { fill: K.teal, opacity: 0.18 }), t2 = m.tri(['B', 'D', 'F'], { fill: K.teal, opacity: 0.18 });
    await ctx.play(AnimGroup([t1.show(), t2.show()]));
    await ctx.play(AnimGroup([arcColor(S.a[5], K.teal), S.a[1].flash()]));
    await ctx.play(AnimGroup([t1.hide(), t2.hide()]));
    const t3 = m.tri(['A', 'E', 'G'], { fill: K.gold, opacity: 0.18 }), t4 = m.tri(['C', 'E', 'H'], { fill: K.gold, opacity: 0.18 });
    await ctx.play(AnimGroup([t3.show(), t4.show()]));
    await ctx.play(AnimGroup([arcColor(S.a[6], K.gold), S.a[4].flash()]));
    await ctx.play(AnimGroup([t3.hide(), t4.hide()]));
    await ctx.play(w.reveal('a5'));
  });

  beat('th3-sub', {
    learn: 'Replace the two outer angles by their equals at A: $\\measuredangle 5 + \\measuredangle 2 + \\measuredangle 3 + \\measuredangle 6 < 180°$. Equal angles leave the sum unchanged.',
    teach: '$\\measuredangle 5 + \\measuredangle 2 + \\measuredangle 3 + \\measuredangle 6 < 180°$.',
    ask: 'Why is ∡5 + ∡2 + ∡3 + ∡6 < 180°?',
    answer: '∡1 = ∡5 and ∡4 = ∡6, so putting ∡5 and ∡6 in place of ∡1 and ∡4 leaves the sum the same: still under 180°.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(S.opts.hide());
    await ctx.play(cam(ctx, midBox(ctx), midIns(ctx), 0.5));
    await ctx.play(AnimGroup([S.a[5].flash(), S.a[6].flash()]));
    await ctx.play(eq.replace('l', `${tl(5)} + ${mA(2)} + ${mA(3)} + ${gd(6)} < 180${DEG}`, { extra: [S.a[5].parts.label, S.a[6].parts.label], runTime: 1.2 }));
  });

  const THM_L3 = { name: 'Lobachevskian Angle Sum Theorem', text: 'In Lobachevskian geometry, the angles of any triangle add up to less than 180°.' };
  beat('th3-done', {
    learn: '$\\measuredangle 5 + \\measuredangle 6$ is $\\measuredangle A$, ∡2 is ∡B and ∡3 is ∡C: $\\measuredangle A + \\measuredangle B + \\measuredangle C < 180°$. This is the *Lobachevskian Angle Sum Theorem*.',
    teach: '$\\measuredangle A + \\measuredangle B + \\measuredangle C < 180°$.',
    ask: 'What does the Lobachevskian Angle Sum Theorem say, and how does it follow?',
    answer: '∠5 and ∠6 together make ∠A, ∠2 is ∠B and ∠3 is ∠C, so ∡A + ∡B + ∡C < 180°: in Lobachevskian geometry the angles of any triangle add up to less than 180°.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('goal'));
    await ctx.play(eq.replace('l', `${mA('A')} + ${mA('B')} + ${mA('C')} < 180${DEG}`, { runTime: 1.2 }));
    const { card } = newCard(ctx, THM_L3);
    await ctx.play(cam(ctx, midBox(ctx), ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
  });

  // the held prediction is judged: the table returns with its empty cell, and the saved pick beside the truth
  const LOB_SAY = {
    less: 'Your prediction was right: in Lobachevskian geometry every triangle’s angles add to less than 180°. That fills the empty cell.',
    eq: 'Exactly 180° is the Euclidean answer, and its proof needs the Parallel Postulate. Without it, the proof gives less than 180°.',
    more: 'More than 180° is the Riemannian answer, as on a sphere. In Lobachevskian geometry the proof gives less than 180°.',
  };
  beat('lob-judge', {
    learn: LOB_SAY.less,
    teach: 'The empty cell: less than 180°.',
    ask: 'Back to the prediction: what is a triangle’s angle sum in Lobachevskian geometry?',
    answer: 'Less than 180°, as just proved. Exactly 180° belongs to Euclidean geometry and more than 180° to Riemannian geometry.',
  }, async (ctx) => {
    tintOnly(ctx);
    const g = S.lobGuess;
    ctx.say(LOB_SAY[g] || LOB_SAY.less, 'The empty cell: less than 180°.');
    await wipe(ctx);
    const w = (S.opts = options(ctx, LOB_OPTS));
    w.setDraft(g); w.lock();
    const tb = (S.table = makeTable(ctx, [ROW.sum(null)], { place: 'full', offset: { bottom: () => w.inset().bottom || 0 } }));
    await ctx.play(tb.show({ lag: 0.3 }));
    await ctx.play(w.show());
    await ctx.play(tb.fill('sum', 1, LESS, { color: K.truth }));
    tb.mark('sum', 1);
    await ctx.play(w.reveal('less'));
  });

  // ================================================================== the Lobachevskian Quadrilateral Corollary
  const makeQuadFig = (ctx) => {
    const Q = FIG.QUAD, sc = ctx.scene;
    const q = CH10.poly(sc, ['A', 'B', 'C', 'D'].map((id) => ({ id, p: Q[id] })), { nameSize: sz(ctx), z: 5 });
    const ac = Line(Q.A, Q.C, { stroke: K.text, width: 2, z: 5 });
    const mk = {
      1: FIG.angle(sc, Q.A, Q.B, Q.C, { label: '1', rpx: 34 }), 2: FIG.angle(sc, Q.C, Q.A, Q.B, { label: '2', rpx: 34 }),
      3: FIG.angle(sc, Q.A, Q.C, Q.D, { label: '3', rpx: 34 }), 4: FIG.angle(sc, Q.C, Q.D, Q.A, { label: '4', rpx: 34 }),
      B: q.mark('B', { right: false, radius: 26 }), D: q.mark('D', { right: false, radius: 26 }),
    };
    const fills = [[Q.A, Q.B, Q.C], [Q.A, Q.C, Q.D]].map((pts) => E.Poly(pts, { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: 0.15 } }));
    return { q, ac, mk, fills };
  };
  beat('quad-cor', {
    learn: 'The diagonal AC splits quadrilateral ABCD into two triangles. Each triangle’s angles add to less than 180°, so all six add to less than 360°.',
    teach: 'Two triangles: less than 360° in all.',
    ask: 'Why do the six angles of the two triangles add to less than 360°?',
    answer: 'The diagonal AC makes △ABC and △ACD. By the Lobachevskian Angle Sum Theorem, ∡1 + ∡B + ∡2 < 180° and ∡3 + ∡D + ∡4 < 180°; adding the two gives less than 360°.',
  }, async (ctx) => {
    tintOnly(ctx);
    ctx.say();
    await wipe(ctx);
    const f = (S.qf = makeQuadFig(ctx));
    const eq = (S.eqs = eqsOf(ctx, { width: 360 }));
    camNow(ctx, FIG.QUAD_BOX, eq.inset());
    await ctx.play(f.q.show({ runTime: 1 }));
    await ctx.play(Create(f.ac, { runTime: 0.7 }));
    await ctx.play(AnimGroup([FadeIn(f.fills[0], { runTime: 0.5 }), f.mk[1].show({ runTime: 0.5 }), f.mk.B.show({ runTime: 0.5 }), f.mk[2].show({ runTime: 0.5 })]));
    await ctx.play(eq.add(`${mA(1)} + ${mA('B')} + ${mA(2)} < 180${DEG}`, { id: 'u' }).anim);
    await ctx.play(AnimGroup([FadeOut(f.fills[0], { runTime: 0.4 }), FadeIn(f.fills[1], { runTime: 0.5 }), f.mk[3].show({ runTime: 0.5 }), f.mk.D.show({ runTime: 0.5 }), f.mk[4].show({ runTime: 0.5 })]));
    await ctx.play(eq.add(`${mA(3)} + ${mA('D')} + ${mA(4)} < 180${DEG}`, { id: 'v' }).anim);
    await ctx.play(FadeOut(f.fills[1], { runTime: 0.4 }));
    await ctx.play(eq.merge(['u', 'v'], `${mA(1)} + ${mA('B')} + ${mA(2)} + ${mA(3)} + ${mA('D')} + ${mA(4)} < 360${DEG}`, { runTime: 1.2 }));
  });

  const COR = { name: 'Lobachevskian Quadrilateral Corollary', text: 'In Lobachevskian geometry, the angles of any quadrilateral add up to less than 360°.' };
  beat('quad-done', {
    learn: '∡1 + ∡3 is ∡A and ∡2 + ∡4 is ∡C, so ${\\measuredangle A + \\measuredangle B + \\measuredangle C + \\measuredangle D < 360°}$. This is the *Lobachevskian Quadrilateral Corollary*.',
    teach: 'Any quadrilateral: angles under 360°.',
    ask: 'What does the Lobachevskian Quadrilateral Corollary say?',
    answer: 'In Lobachevskian geometry the angles of any quadrilateral add up to less than 360°: ∠1 and ∠3 make ∠A, ∠2 and ∠4 make ∠C, so ∡A + ∡B + ∡C + ∡D < 360°.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, f = S.qf;
    await ctx.play(AnimGroup([f.mk[1].flash(), f.mk[3].flash()]));
    await ctx.play(AnimGroup([f.mk[2].flash(), f.mk[4].flash()]));
    await ctx.play(eq.replace('u', `${mA('A')} + ${mA('B')} + ${mA('C')} + ${mA('D')} < 360${DEG}`, { runTime: 1.2 }));
    const { card } = newCard(ctx, COR);
    await ctx.play(cam(ctx, FIG.QUAD_BOX, ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
  });

  // ================================================================== old facts that fail
  const EQUI_OPTS = [{ id: 'lt', text: 'Less than 60°' }, { id: 'eq', text: 'Exactly 60°' }, { id: 'gt', text: 'More than 60°' }];
  const EQUI_SAY = {
    lt: 'Yes. Its three angles are equal, as in any equilateral triangle, and they add to less than 180°, so each is less than 60°.',
    eq: '60° is the Equilateral Triangle Corollary, which rests on a sum of exactly 180°. Here three equal angles add to less, so each is under 60°.',
    gt: 'Three angles over 60° would add to more than 180°. Here the sum is under 180°, so each angle is under 60°.',
  };
  beat('equi-q', {
    learn: 'In Lobachevskian geometry, how large is each angle of an equilateral triangle? Tap one of the three boxes below.',
    teach: 'Tap one of the three angle sizes below.',
    ask: 'In Lobachevskian geometry, how large is each angle of an equilateral triangle?',
    answer: 'Less than 60°. An equilateral triangle is equiangular (proved without the Parallel Postulate), and its three equal angles add to less than 180°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([cardAway(), S.eqs.clear()]));
    await wipe(ctx, 0.5);
    const P = FIG.EQUI, sc = ctx.scene;
    S.eqt = CH10.poly(sc, [{ id: 'P', p: P[0] }, { id: 'Q', p: P[1] }, { id: 'R', p: P[2] }], { names: false, sides: { PQ: { ticks: 1 }, QR: { ticks: 1 }, RP: { ticks: 1 } }, z: 5 });
    const w = (S.opts = options(ctx, EQUI_OPTS));
    camNow(ctx, FIG.EQUI_BOX, { bottom: w.inset().bottom });
    await ctx.play(S.eqt.show({ runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'lt' });
    ctx.say(EQUI_SAY[g] || EQUI_SAY.lt, 'Each angle is less than 60°.');
    S.eqMarks = ['P', 'Q', 'R'].map((v) => S.eqt.mark(v, { right: false, radius: 28 }));
    S.eqTicks = S.eqMarks.map((m) => FIG.arcTick(m));
    await ctx.play(AnimGroup([...S.eqMarks.map((m) => m.show({ runTime: 0.5 })), ...S.eqTicks.map((t) => Create(t, { runTime: 0.5 }))]));
    await ctx.play(w.reveal('lt'));
    await ctx.wait(1.5);
  });

  // the pair of triangles with two pairs of equal angles, and a gray "?" on the third pair
  const brokenPair = (ctx) => {
    const sc = ctx.scene, out = [];
    for (const P of FIG.PAIR) {
      const t = CH10.poly(sc, [{ id: 'P', p: P[0] }, { id: 'Q', p: P[1] }, { id: 'R', p: P[2] }], { names: false, z: 5 });
      const one = CH4.arcs(sc, P[0], P[1], P[2], 1, { color: K.text, rpx: 22 });
      const two = CH4.arcs(sc, P[1], P[2], P[0], 2, { color: K.text, rpx: 22 });
      const q = FIG.halo(new Label('?', { at: P[2], dy: 26 * ctx.uiScale, size: ctx.narrow ? 16 : 19, color: K.muted, z: 9 }));
      out.push({ t, one, two, q });
    }
    return out;
  };
  beat('broken', {
    learn: 'Two pairs of angles can match while the third angles differ: each triangle falls short of 180° by its own amount.',
    teach: 'Two equal pairs; the third may differ.',
    ask: 'In Lobachevskian geometry, if two angles of one triangle equal two angles of another, must the third angles be equal?',
    answer: 'No. The Third Angles Corollary used sums of exactly 180°. Here each triangle’s sum is under 180° by an amount of its own, so the third angles need not match.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.eqt.mobs, S.eqMarks, S.eqTicks], 0.5)]));
    ctx.scene.remove(...ctx.scene.mobs.slice());
    S.pair = brokenPair(ctx);
    camNow(ctx, FIG.brokenBox(ctx, false));
    await ctx.play(LaggedStart(S.pair.map((x) => x.t.show({ runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.pair.map((x) => x.one.show())));
    await ctx.play(AnimGroup(S.pair.map((x) => x.two.show())));
    await ctx.play(AnimGroup(S.pair.map((x) => Write(x.q, { runTime: 0.5 }))));
  });

  beat('broken-right', {
    learn: 'And a right triangle’s two acute angles no longer add to 90°: with the right angle, all three must add to less than 180°.',
    teach: 'Acute angles: less than 90° together.',
    ask: 'In Lobachevskian geometry, do a right triangle’s two acute angles still add to 90°?',
    answer: 'No. The right angle takes 90° of a sum that is less than 180°, so the two acute angles add to less than 90°: the Right Triangle Corollary fails.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, P = FIG.rightAt(ctx);
    S.rt = CH10.poly(sc, [{ id: 'P', p: P[0] }, { id: 'Q', p: P[1] }, { id: 'R', p: P[2] }], { names: false, z: 5 });
    const sq = CH4.arcs(sc, P[0], P[1], P[2], 1, { color: K.text, right: true, rpx: 18 });
    const a1 = FIG.angle(sc, P[1], P[2], P[0], { rpx: 30 }), a2 = FIG.angle(sc, P[2], P[0], P[1], { rpx: 30 });
    // beside the long side on a wide stage; under the base on a narrow one, where the right edge is close
    const note = ctx.narrow
      ? FIG.word(ctx, FIG.mid(P[0], P[1]), 'acute angles: under 90° in all', 270, { gap: 12, size: 13 })
      : FIG.word(ctx, FIG.mid(P[1], P[2]), 'acute angles: under 90° in all', 42, { gap: 72, size: 15 });
    S.rtParts = [sq, a1, a2, note];
    await ctx.play(cam(ctx, FIG.brokenBox(ctx, true), null, 0.6));
    await ctx.play(S.rt.show({ runTime: 0.8 }));
    await ctx.play(sq.show());
    await ctx.play(AnimGroup([a1.show({ runTime: 0.5 }), a2.show({ runTime: 0.5 })]));
    await ctx.play(Write(note, { runTime: 0.6 }));
  });

  beat('exterior', {
    learn: 'In △EDA, ∡E + ∡D + ∡1 < 180°, while the linear pair gives ∡1 + ∡2 = 180°. So the exterior angle ∡2 beats ∡E + ∡D.',
    teach: '$\\measuredangle E + \\measuredangle D < \\measuredangle 2$.',
    ask: 'How does the exterior angle ∠2 of △EDA compare with ∡E + ∡D in Lobachevskian geometry?',
    answer: 'It is larger. ∡E + ∡D + ∡1 < 180° (Lobachevskian Angle Sum Theorem) and ∡1 + ∡2 = 180° (Linear Pair Theorem), so ∡E + ∡D < ∡2. In Euclidean geometry the two are equal (the Exterior Angle Sum Theorem).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.5);
    const X = FIG.EXT, sc = ctx.scene;
    S.eda = CH10.poly(sc, [{ id: 'E', p: X.E }, { id: 'D', p: X.D }, { id: 'A', p: X.A }], { nameSize: sz(ctx), z: 5 });
    S.ray = Line(X.A, X.X, { stroke: K.text, width: 2, z: 5 });
    S.ext = {
      E: FIG.angle(sc, X.E, X.A, X.D, { rpx: 30 }), D: FIG.angle(sc, X.D, X.E, X.A, { rpx: 26 }),
      1: FIG.angle(sc, X.A, X.D, X.E, { label: '1', rpx: 30 }), 2: FIG.angle(sc, X.A, X.X, X.D, { label: '2', rpx: 26 }),
    };
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, FIG.EXT_BOX, eq.inset());
    await ctx.play(S.eda.show({ runTime: 1 }));
    await ctx.play(Create(S.ray, { runTime: 0.6 }));
    await ctx.play(AnimGroup(['E', 'D', 1, 2].map((k) => S.ext[k].show({ runTime: 0.5 }))));
    await ctx.play(eq.add(`${mA('E')} + ${mA('D')} + ${mA(1)} < 180${DEG}`, { id: 'a' }).anim);
    await ctx.play(eq.add(`${mA(1)} + ${mA(2)} = 180${DEG}`, { id: 'b' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.merge(['a', 'b'], `${mA('E')} + ${mA('D')} < ${mA(2)}`, { runTime: 1.2 }));
  });

  // ================================================================== small triangles: the sphere
  const SZ = FIG.SIZE;
  const SIZES = (k) => `a small triangle and a big one: ${Math.min(k, 2)} of 2`;
  beat('size', {
    learn: 'Back to the sphere, the model of Riemannian geometry. Drag the white dot to shrink or grow this triangle, and watch its angle sum.',
    teach: 'Drag the white dot to resize the triangle.',
    ask: 'On a sphere, how does a triangle’s angle sum change as the triangle shrinks or grows?',
    answer: 'It is always more than 180°, and it comes ever closer to 180° as the triangle shrinks: about 180.2° when its corners are 3° from its center, 202.1° at 30°, 294.6° at 60°.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const n = ctx.narrow;
    const sp = (S.sp = CH16.sphere(ctx.scene, { R: FIG.R, yaw: FIG.VIEW.yaw, pitch: FIG.VIEW.pitch }));
    const c = ll(SZ.c[0], SZ.c[1]);
    S.rho = SZ.start;
    const pts = [0, 120, 240].map((d) => () => CH16.smallPt(c, S.rho, d));
    S.tri = sp.poly('tri', pts, { color: K.text, width: 2.5 });
    const radius = () => Math.min(0.35, 0.3 * FIG.R * CH16.arc(pts[0](), pts[1]()));
    S.marks = [0, 1, 2].map((i) => S.tri.mark(i, { color: K.text, radius: radius() }));
    const fit = () => { const r = radius(); for (let i = 0; i < 3; i++) S.tri.mark(i, { radius: r }); };
    const ro = (S.ro = readout(ctx, [
      { id: 'sum', tex: '\\text{angle sum}', value: () => S.tri.sum(), unit: '°', dp: 1 },
      { id: 'side', tex: '\\text{side}', value: () => FIG.R * CH16.arc(pts[0](), pts[1]()), dp: 2 },
    ]));
    S.counter = T(SIZES(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    camNow(ctx, FIG.SPHERE_BOX, ins(ro.inset(), counterIns(ctx)));
    const tr = sp.onGreat(CH16.pole(c, ll(90, 0)), { zero: c, from: SZ.from, to: SZ.to });
    sp.spot('small', tr.p3(SZ.small));
    sp.spot('big', tr.p3(SZ.big));
    const h = (S.hS = CH10.handle(ctx.scene, tr.at(S.rho), { id: 'size', project: tr, value: (q) => tr.param(q),
      valueText: () => `angle sum ${S.tri.sum().toFixed(1)} degrees` }));
    let small = false, big = false;
    const got = () => (small ? 1 : 0) + (big ? 1 : 0);
    const DONE = ['As the triangle shrinks, its sum comes ever closer to 180°. Lobachevskian triangles do the same, from below.', 'Small triangles: nearly 180°.'];
    h.on('change', (v) => { S.rho = v.value; fit(); ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (S.rho <= SZ.low) small = true; if (S.rho >= SZ.high) big = true; }
      ctx.store.rho = S.rho; ctx.store.small = small; ctx.store.big = big;
      S.counter.setContent(SIZES(got()));
      if (got() >= 2) sayNow(ctx, DONE[0], DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      small = ctx.store.small ?? true; big = ctx.store.big ?? true;
      S.rho = ctx.store.rho ?? SZ.big;
      h.setDraft(tr.at(S.rho));
      fit();
      S.counter.setContent(SIZES(got()));
      h.lock();
      return;
    }
    await ctx.play(sp.outline.show({ runTime: 0.8 }));
    await ctx.play(S.tri.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup(S.marks.map((m) => m.show({ runTime: 0.5 }))));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.play(h.show());
    await ctx.explore({ done: () => got() >= 2 });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the Lobachevskian Similarity Theorem
  let SM = FIG.SIM;
  const makeSim = (ctx) => {
    const sc = ctx.scene, nz = sz(ctx);
    SM = FIG.simAt(ctx);
    const abc = CH10.poly(sc, [{ id: 'A', p: SM.A }, { id: 'B', p: SM.B }, { id: 'C', p: SM.C }], { nameSize: nz, z: 5 });
    const def = CH10.poly(sc, [{ id: 'D', p: SM.D }, { id: 'E', p: SM.E }, { id: 'F', p: SM.F }], { nameSize: nz, z: 5 });
    const r = ctx.narrow ? 20 : 26;
    const mk = {
      A: abc.mark('A', { color: K.teal, right: false, radius: r }), B: abc.mark('B', { color: K.text, right: false, radius: r }), C: abc.mark('C', { color: K.gold, right: false, radius: r }),
      D: def.mark('D', { color: K.teal, right: false, radius: r + 4 }), E: def.mark('E', { color: K.text, right: false, radius: r + 4 }), F: def.mark('F', { color: K.gold, right: false, radius: r + 4 }),
    };
    return { abc, def, mk };
  };
  const SIM_OPTS = [{ id: 'yes', text: 'Yes, at any size' }, { id: 'no', text: 'No, never' }];
  const SIM_SAY = {
    no: 'Right, and it is surprising. In Lobachevskian geometry, similar triangles must be congruent: there are no scale models. Let’s see why.',
    yes: 'Surprisingly, no. In Lobachevskian geometry, similar triangles must be congruent: there are no scale models. Let’s see why.',
  };
  beat('sim-q', {
    learn: 'A *scale model* has the same shape as the original but a different size. Can two Lobachevskian triangles be similar without being congruent?',
    teach: 'Tap Yes, at any size or No, never below.',
    ask: 'In Lobachevskian geometry, can two triangles be similar without being congruent?',
    answer: 'No: in Lobachevskian geometry similar triangles are always congruent, so there are no scale models.',
  }, async (ctx) => {
    tintOnly(ctx);
    ctx.say();
    await wipe(ctx);
    const f = (S.sim = makeSim(ctx));
    const w = (S.opts = options(ctx, SIM_OPTS));
    camNow(ctx, FIG.simBox(ctx), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([f.abc.show({ runTime: 0.9 }), f.def.show({ runTime: 0.9 })]));
    await ctx.play(LaggedStart(['A', 'D', 'B', 'E', 'C', 'F'].map((k) => f.mk[k].show({ runTime: 0.4 })), { lagRatio: 0.25 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(SIM_SAY[g] || SIM_SAY.no, 'No scale models. Let’s see why.');
    await ctx.play(w.reveal('no'));
    await ctx.wait(1.5);
  });

  beat('th4-need', {
    learn: 'Suppose △ABC ∼ △DEF but they are not congruent. Then BA ≠ ED, or A.S.A. would make them congruent; likewise BC ≠ EF.',
    teach: 'Suppose similar but not congruent.',
    ask: 'If △ABC ∼ △DEF but they are not congruent, why must BA ≠ ED and BC ≠ EF?',
    answer: 'Similar triangles have equal angles. If BA = ED, the side BA and its two angles ∠B and ∠A would match ED with ∠E and ∠D, and A.S.A. would make the triangles congruent. The same goes for BC and EF.',
  }, async (ctx) => {
    tintOnly(ctx, TH4);
    ctx.say();
    await ctx.play(S.opts.hide());
    S.sup = FIG.halo(T('suppose: △ABC ∼ △DEF, but not ≅', topAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted }));
    await ctx.play(cam(ctx, FIG.simBox(ctx), topIns(ctx), 0.6));
    await ctx.play(FadeIn(S.sup, { runTime: 0.5 }));
    const f = S.sim;
    await ctx.play(AnimGroup([E.ShowPassingFlash(f.abc.side('BA').line, { color: K.text, runTime: 0.9 }), E.ShowPassingFlash(f.def.side('ED').line, { color: K.text, runTime: 0.9 })]));
    await ctx.play(AnimGroup([E.ShowPassingFlash(f.abc.side('BC').line, { color: K.text, runTime: 0.9 }), E.ShowPassingFlash(f.def.side('EF').line, { color: K.text, runTime: 0.9 })]));
  });

  beat('th4-idea', {
    learn: 'To compare them, copy the smaller triangle into the corner of the larger one at E. The angles there match: $\\measuredangle B = \\measuredangle E$.',
    teach: 'Idea: copy △ABC into the corner at E.',
    ask: 'Where can a copy of △ABC go inside △DEF, and why there?',
    answer: 'Into the corner at E: ∠B = ∠E because the triangles are similar, so a copy of △ABC with B on E fits along ED and EF.',
  }, async (ctx) => {
    ctx.say();
    const f = S.sim;
    await ctx.play(AnimGroup([f.mk.B.flash(), f.mk.E.flash()]));
    S.ghost = f.abc.copy({ color: K.muted });
    await ctx.play(S.ghost.show({ runTime: 0.4 }));
    await ctx.play(S.ghost.moveTo([SM.G, SM.E, SM.H], { runTime: 1.6 }));
    await ctx.wait(0.4);
    await ctx.play(S.ghost.hide());
  });

  beat('th4-copy', {
    learn: 'Mark G on ED with EG = BA, and H on EF with EH = BC. Then △GEH ≅ △ABC by S.A.S., since the angles at E and B are equal.',
    teach: '△GEH ≅ △ABC by S.A.S.',
    ask: 'Why is △GEH congruent to △ABC?',
    answer: 'EG = BA and EH = BC by construction, and the included angles ∠E and ∠B are equal because the triangles are similar; so △GEH ≅ △ABC by S.A.S. Since BA ≠ ED and BC ≠ EF, G is not D and H is not F.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, f = S.sim, nz = sz(ctx);
    S.G = FIG.dot(SM.G); S.H = FIG.dot(SM.H);
    S.gName = FIG.name(ctx, SM.G, 'G', 160, { size: nz, gap: 8 });
    S.hName = FIG.name(ctx, SM.H, 'H', 270, { size: nz, gap: 8 });
    await ctx.play(AnimGroup([FadeIn(S.G, { runTime: 0.4 }), Write(S.gName, { runTime: 0.4 })]));
    S.t1 = [CH5.ticks(sc, SM.E, SM.G, 1, { color: K.text }), CH5.ticks(sc, SM.B, SM.A, 1, { color: K.text })];
    await ctx.play(AnimGroup(S.t1.map((t) => t.show())));
    await ctx.play(AnimGroup([FadeIn(S.H, { runTime: 0.4 }), Write(S.hName, { runTime: 0.4 })]));
    S.t2 = [CH5.ticks(sc, SM.E, SM.H, 2, { color: K.text }), CH5.ticks(sc, SM.B, SM.C, 2, { color: K.text })];
    await ctx.play(AnimGroup(S.t2.map((t) => t.show())));
    S.gh = Line(SM.G, SM.H, { stroke: K.text, width: 2, z: 5 });
    await ctx.play(Create(S.gh, { runTime: 0.6 }));
    S.gehFill = E.Poly([SM.G, SM.E, SM.H], { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: 0.15 } });
    await ctx.play(AnimGroup([FadeIn(S.gehFill, { runTime: 0.6 }), f.abc.fill(K.text, { opacity: 0.15 })]));
  });

  beat('th4-angles', {
    learn: '△GEH matches △ABC part for part, so its angle at G equals ∡A and its angle at H equals ∡C: $\\measuredangle 1 = \\measuredangle A$ and $\\measuredangle 2 = \\measuredangle C$.',
    teach: '$\\measuredangle 1 = \\measuredangle A$ and $\\measuredangle 2 = \\measuredangle C$.',
    ask: 'Which angles of △ABC do ∠1 and ∠2 equal, and why?',
    answer: '∡1 = ∡A and ∡2 = ∡C: they are corresponding parts of the congruent triangles △GEH and △ABC.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, f = S.sim, r = ctx.narrow ? 20 : 26;
    await ctx.play(AnimGroup([FadeOut(S.gehFill, { runTime: 0.4 }), f.abc.fill(null)]));
    S.b = {
      1: FIG.angle(sc, SM.G, SM.E, SM.H, { color: K.teal, label: '1', rpx: r }),
      2: FIG.angle(sc, SM.H, SM.G, SM.E, { color: K.gold, label: '2', rpx: r }),
    };
    const eq = (S.eqs = eqsOf(ctx, { width: 300 }));
    // on a narrow stage the equations take the top line, where the supposition sat; the subtitles carry it from here
    if (ctx.narrow && S.sup) { await ctx.play(fadeOf(S.sup, 0.4)); S.sup = null; }
    await ctx.play(cam(ctx, FIG.simBox(ctx), ins(topIns(ctx), eq.inset()), 0.6));
    await ctx.play(S.b[1].show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.b[1].flash(), f.mk.A.flash()]));
    await ctx.play(S.b[2].show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.b[2].flash(), f.mk.C.flash()]));
    await ctx.play(eq.add(`${tl(1)} = ${tl('A')}, \\;\\; ${gd(2)} = ${gd('C')}`, { id: 'r' }).anim);
  });

  beat('th4-similar', {
    learn: 'Similar triangles have equal angles: $\\measuredangle A = \\measuredangle D$ and $\\measuredangle C = \\measuredangle F$. Put them in: $\\measuredangle 1 = \\measuredangle D$ and $\\measuredangle 2 = \\measuredangle F$.',
    teach: '$\\measuredangle 1 = \\measuredangle D$ and $\\measuredangle 2 = \\measuredangle F$.',
    ask: 'Why is ∡1 = ∡D and ∡2 = ∡F?',
    answer: '△ABC ∼ △DEF, so ∡A = ∡D and ∡C = ∡F. With ∡1 = ∡A and ∡2 = ∡C, each pair of equals chains: ∡1 = ∡D and ∡2 = ∡F.',
  }, async (ctx) => {
    ctx.say();
    const f = S.sim, eq = S.eqs;
    await ctx.play(AnimGroup([f.mk.A.flash(), f.mk.D.flash()]));
    await ctx.play(AnimGroup([f.mk.C.flash(), f.mk.F.flash()]));
    const nt = eq.note(`${tl('A')} = ${tl('D')}, \\;\\; ${gd('C')} = ${gd('F')}`, { id: 'n1', near: 'r' });
    await ctx.play(nt.anim);
    await ctx.play(eq.replace('r', `${tl(1)} = ${tl('D')}, \\;\\; ${gd(2)} = ${gd('F')}`, { extra: [nt.label], runTime: 1.2 }));
  });

  beat('th4-sum', {
    learn: '$\\angle 1$ and ∠3 form a linear pair, and so do $\\angle 2$ and ∠4: the four add to 360°. Put in ∡D and ∡F: ∡D + ∡F + ∡3 + ∡4 = 360°.',
    teach: 'Two linear pairs make 360°.',
    ask: 'Why is ∡D + ∡F + ∡3 + ∡4 = 360°?',
    answer: '∠1 and ∠3 form a linear pair, so ∡1 + ∡3 = 180°; likewise ∡2 + ∡4 = 180° (Linear Pair Theorem). Adding, ∡1 + ∡2 + ∡3 + ∡4 = 360°, and replacing ∡1 by ∡D and ∡2 by ∡F gives ∡D + ∡F + ∡3 + ∡4 = 360°.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, eq = S.eqs, r = ctx.narrow ? 20 : 26;
    await ctx.play(eq.remove('n1'));
    S.b[3] = FIG.angle(sc, SM.G, SM.H, SM.D, { color: K.peri, label: '3', rpx: r });
    S.b[4] = FIG.angle(sc, SM.H, SM.F, SM.G, { color: K.peri, label: '4', rpx: r });
    await ctx.play(AnimGroup([S.b[3].show({ runTime: 0.5 }), S.b[1].flash()]));
    await ctx.play(AnimGroup([S.b[4].show({ runTime: 0.5 }), S.b[2].flash()]));
    await ctx.play(eq.add(`${tl(1)} + ${gd(2)} + ${vi(3)} + ${vi(4)} = 360${DEG}`, { id: 's' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('s', `${tl('D')} + ${gd('F')} + ${vi(3)} + ${vi(4)} = 360${DEG}`, { extra: [eq.line('r')], runTime: 1.2 }));
  });

  const THM_L4 = { name: 'Lobachevskian Similarity Theorem', text: 'In Lobachevskian geometry, two triangles that are similar are also congruent.' };
  beat('th4-contra', {
    learn: 'But those are the angles of quadrilateral DGHF, so they add to less than 360°. Contradiction: the triangles are congruent.',
    teach: 'Contradiction: similar means congruent.',
    ask: 'Where is the contradiction, and what does it prove?',
    answer: '∠D, ∠F, ∠3 and ∠4 are the four angles of quadrilateral DGHF, so by the Lobachevskian Quadrilateral Corollary they add to less than 360°, not exactly 360°. The supposition was false: similar triangles in Lobachevskian geometry are congruent.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    S.dghf = E.Poly([SM.D, SM.G, SM.H, SM.F], { closed: true, stroke: K.text, width: 2, z: 3, style: { fill: K.text, fillOpacity: 0.15 } });
    await ctx.play(FadeIn(S.dghf, { runTime: 0.6 }));
    await ctx.play(AnimGroup([S.sim.mk.D.flash(), S.sim.mk.F.flash(), S.b[3].flash(), S.b[4].flash()]));
    // on a narrow stage the cards need the room: △ABC has done its job and leaves, and the camera keeps △DEF
    const f = S.sim, n = ctx.narrow;
    if (n) await ctx.play(AnimGroup([f.abc.hide(), f.mk.A.hide(), f.mk.B.hide(), f.mk.C.hide(), S.t1[1].hide(), S.t2[1].hide()]));
    const c1 = newCard(ctx, COR, { width: n ? 360 : 440 });
    await ctx.play(cam(ctx, n ? FIG.DEF_BOX : FIG.simBox(ctx), ins(topIns(ctx), eq.inset(), c1.card.inset()), 0.6));
    await ctx.play(c1.card.show());
    await ctx.play(eq.add(`${tl('D')} + ${gd('F')} + ${vi(3)} + ${vi(4)} < 360${DEG}`, { id: 'q' }).anim);
    await ctx.play(eq.strike('s'));
    const c2 = newCard(ctx, THM_L4, { width: ctx.narrow ? 360 : 440 });
    await ctx.play(AnimGroup([c2.away, fadeOf(S.sup, 0.4)]));
    S.sup = null;
    await ctx.play(c2.card.show());
  });

  // ================================================================== your turn: Obtuse Ollie's angle in a semicircle
  const OL = FIG.OLLIE;
  const YT_OPTS = [{ id: 'lt', text: 'Less than 90°' }, { id: 'eq', text: 'Still exactly 90°' }, { id: 'gt', text: 'More than 90°' }];
  const YT_SAY = {
    lt: 'Yes. UA = UL = UB, so both small triangles are isosceles. The angles of △ALB then add to twice $\\measuredangle ALB$, which must be under 180°.',
    eq: '90° rests on a 180° angle sum. Here the angles of △ALB add to twice $\\measuredangle ALB$, and that is under 180°: $\\measuredangle ALB$ is less than 90°.',
    gt: 'It shrinks instead: the angles of △ALB add to twice $\\measuredangle ALB$, and that is under 180°, so it is less than 90°.',
  };
  beat('your-turn', {
    learn: 'Your turn. Obtuse Ollie loves the Semicircle Corollary: with L on the semicircle, ∠ALB is right. Is it still 90° here?',
    teach: 'Tap one of the three sizes of ∡ALB.',
    ask: 'In Lobachevskian geometry, L is on a semicircle with center U and diameter AB. Is the inscribed angle ∠ALB still 90°?',
    answer: 'No, it is less than 90°. UA = UL = UB, so △AUL and △LUB are isosceles: ∡1 = ∡2 and ∡4 = ∡3. The angles of △ALB add to 2∡2 + 2∡3 = 2∡ALB, which is under 180°.',
  }, async (ctx) => {
    tintOnly(ctx);
    ctx.say();
    await wipe(ctx);
    const sc = ctx.scene, nz = sz(ctx);
    S.arc = FIG.semicircle();
    S.diam = Line(OL.A, OL.B, { stroke: K.text, width: 2, z: 5 });
    S.ol = [Line(OL.A, OL.L, { stroke: K.text, width: 2, z: 5 }), Line(OL.L, OL.B, { stroke: K.text, width: 2, z: 5 }), Line(OL.U, OL.L, { stroke: K.text, width: 2, z: 5 })];
    S.olDots = [OL.A, OL.B, OL.L, OL.U].map((p) => FIG.dot(p));
    S.olNames = [FIG.name(ctx, OL.A, 'A', 200, { size: nz }), FIG.name(ctx, OL.B, 'B', -20, { size: nz }), FIG.name(ctx, OL.L, 'L', 115, { size: nz }), FIG.name(ctx, OL.U, 'U', 270, { size: nz })];
    const r = ctx.narrow ? 24 : 30;
    S.o = {
      1: FIG.angle(sc, OL.A, OL.U, OL.L, { label: '1', rpx: r }), 2: FIG.angle(sc, OL.L, OL.A, OL.U, { label: '2', rpx: r }),
      3: FIG.angle(sc, OL.L, OL.U, OL.B, { label: '3', rpx: r }), 4: FIG.angle(sc, OL.B, OL.L, OL.U, { label: '4', rpx: r }),
    };
    S.alb = FIG.angle(sc, OL.L, OL.A, OL.B, { rpx: r + (ctx.narrow ? 34 : 42), width: 2 });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, FIG.OLLIE_BOX, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([Create(S.arc, { runTime: 1 }), Create(S.diam, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([...S.olDots.map((d) => FadeIn(d, { runTime: 0.3 })), ...S.olNames.map((l) => Write(l, { runTime: 0.4 }))]));
    await ctx.play(LaggedStart(S.ol.map((l) => Create(l, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart([1, 2, 3, 4].map((k) => S.o[k].show({ runTime: 0.4 })), { lagRatio: 0.25 }));
    await ctx.play(S.alb.show({ runTime: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'lt' });
    ctx.tint(TYT);
    ctx.say(YT_SAY[g] || YT_SAY.lt, '$\\measuredangle ALB < 90°$.');
    S.olTicks = [[OL.U, OL.A], [OL.U, OL.L], [OL.U, OL.B]].map(([p, q]) => CH5.ticks(sc, p, q, 1, { color: K.text }));
    await ctx.play(AnimGroup(S.olTicks.map((t) => t.show())));
    await ctx.play(AnimGroup([arcColor(S.o[1], K.teal), arcColor(S.o[2], K.teal)]));
    await ctx.play(AnimGroup([arcColor(S.o[3], K.gold), arcColor(S.o[4], K.gold)]));
    await ctx.play(arcColor(S.alb, K.lav));
    await ctx.play(w.reveal('lt'));
  });

  beat('your-turn-why', {
    learn: '“Still 90°” trusts a corollary proved with a 180° sum. Here ∡1 = ∡2 and ∡4 = ∡3, so 2∡2 + 2∡3 < 180°: $\\measuredangle ALB < 90°$.',
    teach: '$\\measuredangle ALB = \\measuredangle 2 + \\measuredangle 3 < 90°$.',
    ask: 'Why is “still exactly 90°” wrong in Lobachevskian geometry?',
    answer: 'The Semicircle Corollary was proved with angle sums of exactly 180°. Here the angles of △ALB, ∡1 + ∡2 + ∡3 + ∡4, are less than 180°; since ∡1 = ∡2 and ∡4 = ∡3, that is 2∡2 + 2∡3 < 180°, so ∡2 + ∡3 < 90°, and ∡ALB = ∡2 + ∡3.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const eq = (S.eqs = eqsOf(ctx, { width: 300 }));
    await ctx.play(cam(ctx, FIG.OLLIE_BOX, eq.inset(), 0.6));
    await ctx.play(AnimGroup([S.o[1].flash(), S.o[2].flash()]));
    await ctx.play(AnimGroup([S.o[3].flash(), S.o[4].flash()]));
    const two = `2${tl(2)} + 2${gd(3)} < 180${DEG}`;
    await ctx.play(eq.add(two, { id: 'y' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('y', `${tl(2)} + ${gd(3)} < 90${DEG}`, { runTime: 1.2 }));
    await ctx.play(eq.note(`${col(K.lav, mA('ALB'))} = ${tl(2)} + ${gd(3)}`, { id: 'n', near: 'y' }).anim);
    await ctx.play(S.alb.flash());
  });

  // ================================================================== back to Gauss (hook resolved)
  const RES_SAY = {
    none: 'Back to Gauss. A few seconds over 180° could be measuring error, and in both new geometries small triangles sit near 180°.',
    riem: 'A few seconds over 180° proves nothing: it could be measuring error, and small triangles sit near 180° in both new geometries.',
    euc: 'About 180° proves nothing either: in both new geometries a triangle this small sits near 180°, and errors hide the rest.',
  };
  beat('resolve', {
    learn: RES_SAY.none,
    teach: 'Too small, and too close to call.',
    ask: 'Back to Gauss: what did his measurement show?',
    answer: 'Nothing certain. A few seconds over 180° is within measuring error, and in both Lobachevskian and Riemannian geometry a triangle as small as his comes very close to 180°, so its sum could not tell the geometries apart.',
  }, async (ctx) => {
    tintOnly(ctx);
    const g = S.gaussGuess;
    ctx.say(RES_SAY[g] || RES_SAY.none, 'Too small, and too close to call.');
    await wipe(ctx);
    S.mt = { k: 1 };
    S.pk = FIG.peaks(ctx, S.mt);
    const tb = (S.table = makeTable(ctx, [ROW.sum(LESS)], { place: ctx.narrow ? 'full' : 'bottom' }));
    tb.shrink({ runTime: 0.01 }).finish();
    const w = (S.opts = options(ctx, GAUSS_OPTS));
    w.setDraft(g); w.lock();
    camNow(ctx, FIG.PEAKS_BOX, ins(tb.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.pk.quick(), tb.show({ runTime: 0.5 })]));
    await ctx.play(S.pk.showSum());
    await ctx.play(w.show());
    await ctx.play(w.reveal('none'));
  });

  beat('stars', {
    learn: 'It would take a triangle of three stars to settle it. And Einstein’s relativity suggests that space may not be Euclidean.',
    teach: 'It would take a triangle of stars.',
    ask: 'What would it take to find out which geometry fits space?',
    answer: 'A much larger triangle, with three stars for its corners instead of three mountain tops. Einstein’s theory of relativity suggests that space may in fact be non-Euclidean.',
  }, async (ctx) => {
    ctx.say();
    const pk = S.pk;
    await ctx.play(AnimGroup([S.opts.hide(), S.table.hide(), fadeOf([pk.km, pk.marks, pk.note], 0.5)]));
    await ctx.play(cam(ctx, FIG.STARS_BOX, null, 0.6));
    await ctx.play(E.tween(S.mt, { k: 0.15 }, { runTime: 1.4 }));
    const P = FIG.STARS;
    S.stars = P.map((p) => FIG.star(p));
    S.starSides = [0, 1, 2].map((i) => Line(P[i], P[(i + 1) % 3], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 }));
    await ctx.play(LaggedStart(S.stars.map((s) => FadeIn(s, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(S.starSides.map((s) => Create(s, { runTime: 0.8 })), { lagRatio: 0.4 }));
  });

  beat('rules', {
    learn: 'Geometry is like a game whose nature depends on its rules. Change the rule about parallels and you get a new game.',
    teach: 'Change a rule, get a new geometry.',
    ask: 'In what sense is geometry like a game?',
    answer: 'A deductive system, like a game, depends on its rules. Changing one postulate, the one about parallels, gives a different geometry with different theorems, such as different angle sums. Many other geometries have been invented since.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const tb = (S.table = makeTable(ctx, [ROW.par, ROW.top, ROW.sum(LESS)], { place: 'full' }));
    await ctx.play(tb.show({ lag: 0.4 }));
    await ctx.play(tb.flash('par'));
    await ctx.play(tb.flash('sum'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Lobachevskian: a triangle’s angles add to less than 180°, a quadrilateral’s to less than 360°.',
    'Riemannian: more than 180°. In both, small triangles come close to 180°.',
    'In Lobachevskian geometry similar triangles are congruent: there are no scale models.',
  ];
  beat('takeaway', {
    learn: 'Keep these: angle sums sort the geometries, small triangles come close to 180°, and Lobachevskian similar triangles are congruent.',
    teach: 'Takeaway: the angle sum decides.',
    ask: 'What should you keep from this lesson?',
    answer: 'In Lobachevskian geometry a triangle’s angles add to less than 180° and a quadrilateral’s to less than 360°; in Riemannian geometry a triangle’s add to more than 180°; in both, small triangles come close to 180°. In Lobachevskian geometry similar triangles are congruent, so there are no scale models.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tintOnly(ctx);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a new tool. Two numbers can pin down any point of a plane, the way a map grid locates a place. Geometry meets algebra.',
    teach: 'Next: coordinate geometry.',
    ask: 'What comes next?',
    answer: 'Coordinate geometry: two perpendicular number lines locate every point of a plane with a pair of numbers, as a map grid does, so geometry can be done with algebra.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.grid = FIG.grid(ctx);
    camNow(ctx, FIG.GRID_BOX);
    await ctx.play(S.grid.show());
  });

  root.LESSON = { title: 'The Triangle Angle Sum Theorem Revisited', beats, tint: TH3 };
})(window);
