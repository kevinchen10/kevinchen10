// "The Saccheri Quadrilateral": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (book) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal the leg AD (CD in the your-turn), gold the leg BC (AB in the your-turn), lavender the summit angle at D
// (∠4 in the your-turn), violet (periwinkle) the summit angle at C (∠1 in the your-turn), pink the equal angles ∠1 and ∠2 of the
// smaller Saccheri quadrilateral ABED. Base, summit, diagonals, MN, points, names and right-angle marks white; the timeline,
// helpers and words gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K;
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
  const hideAll = (objs, runTime = 0.5) => AnimGroup(objs.filter(Boolean).map((o) => (o.hide ? o.hide({ runTime }) : fadeOf(o.mobs || o, runTime))));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.remove(...ctx.scene.mobs.slice());
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const mA = (v) => `\\measuredangle ${v}`;
  const deg = (v) => `${Math.round(v)}^{\\circ}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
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
  const note = (ctx, s) => T(s, topAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const readout = (ctx, rows, o = {}) => CH10.readout(ctx.scene, rows, Object.assign({ place: 'top', size: ctx.narrow ? 16 : 19 }, o));
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 300, place: ctx.narrow ? 'top' : 'right' }, o));

  // ---------------------------------------------------------------- the quadrilateral ABCD
  const QCOL = { legA: K.teal, legB: K.gold, angleD: K.lav, angleC: K.peri };
  const box = () => (S.tall ? FIG.BOX_TALL : FIG.BOX);
  const makeQuad = (ctx, hA, hB) => CH16.quad(ctx.scene, { A: FIG.A, B: FIG.B, hA, hB, colors: QCOL, legTicks: 'auto' });
  const pA = () => FIG.A, pB = () => FIG.B;
  // the summit angles are drawn as arcs, never as right-angle squares: nothing says they are right until the Euclidean proof
  const markD = (o = {}) => S.q.mark('D', Object.assign({ color: K.lav, radius: 34, right: false }, o));
  const markC = (o = {}) => S.q.mark('C', Object.assign({ color: K.peri, radius: 34, right: false }, o));
  // the gray words base, leg, leg, summit beside the parts
  const partWords = (ctx) => {
    const q = S.q, D = q.p('D'), C = q.p('C'), N = () => CH16.bowAt(D(), C(), 0, 0.5);
    return [
      FIG.word(ctx, FIG.mid(pA, pB), 'base', 270, { gap: 10 }),
      FIG.word(ctx, FIG.mid(pA, D), 'leg', 180, { gap: 10 }),
      FIG.word(ctx, FIG.mid(pB, C), 'leg', 0, { gap: 10 }),
      FIG.word(ctx, N, 'summit', 90, { gap: 10 }),
    ];
  };
  const qmark = (arc) => FIG.halo(new Label('\\text{?}', { at: () => arc.mid(1.75), size: 22, color: K.muted, z: 22 }));
  const QM = () => [qmark(S.mD), qmark(S.mC)];
  // a point a little inside the angle at a summit corner (the start of a gray link to the opposite leg)
  const inside = (v, dx, dy) => () => { const p = S.q.p(v)(); return [p[0] + dx, p[1] + dy]; };

  // ================================================================== Saccheri's book (hook)
  beat('book', {
    learn: 'In 1733, some 2,000 years after Euclid, an Italian priest, Girolamo Saccheri, published a book: *Euclid Freed of Every Flaw*.',
    teach: 'Saccheri’s book of 1733.',
    ask: 'What book appeared in 1733, and who wrote it?',
    answer: '*Euclid Freed of Every Flaw*, by the Italian priest Girolamo Saccheri, some two thousand years after Euclid’s Elements.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, FIG.BOOK_BOX);
    S.tl = FIG.timeline(ctx);
    S.book = FIG.book(ctx);
    await ctx.play(S.tl.show());
    await ctx.play(S.book.show());
  });

  const PP = { name: 'Parallel Postulate', text: 'Through a point not on a line, there is exactly one line parallel to the line.' };
  beat('goal', {
    learn: 'He meant to prove the Parallel Postulate from the other postulates. That would show Euclid’s geometry to be the only consistent geometry.',
    teach: 'His goal: prove the Parallel Postulate.',
    ask: 'What did Saccheri want his book to prove?',
    answer: 'The Parallel Postulate, from the other postulates: that would show Euclid’s geometry is the only consistent geometry possible.',
  }, async (ctx) => {
    ctx.say();
    const { card } = newCard(ctx, PP);
    await ctx.play(fadeOf(S.tl.mobs, 0.5));
    await ctx.play(cam(ctx, FIG.BOOK_BOX, card.inset(), 0.8));
    await ctx.play(card.show());
  });

  const METHOD = 'assume something false  →  reason  →  reach a contradiction';
  beat('method', {
    learn: 'His method: Indirect Proof. Suppose something he thought false about one quadrilateral, then reason to a contradiction.',
    teach: 'His method: Indirect Proof.',
    ask: 'How did Saccheri plan to prove the Parallel Postulate?',
    answer: 'By Indirect Proof: assume things about one special quadrilateral that he believed false, and reason until they contradict something.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeOf(S.book.mobs, 0.5), cardAway()]));
    const n = ctx.narrow;
    S.method = n
      ? ['assume something false', '↓  reason', '↓  reach a contradiction'].map((s, i) => T(s, [centerX(ctx), ctx.size.h / 2 - 40 * ctx.uiScale + i * 36 * ctx.uiScale], { size: 17, color: K.muted }))
      : [T(METHOD, [centerX(ctx), ctx.size.h / 2 - 20 * ctx.uiScale], { size: 19, color: K.muted })];
    await ctx.play(LaggedStart(S.method.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  // ================================================================== the quadrilateral and its parts
  beat('biperp', {
    learn: 'He started from this kind of quadrilateral. Draw AB, raise AD and BC perpendicular to it at A and B, then join D to C.',
    teach: 'Raise AD and BC ⊥ AB, then join DC.',
    ask: 'How is Saccheri’s quadrilateral drawn?',
    answer: 'Draw a segment AB, raise segments AD and BC perpendicular to it at A and at B, and join D to C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf(S.method, 0.4));
    S.tall = false;
    S.q = makeQuad(ctx, FIG.LEGS0.hA, FIG.LEGS0.hB);
    camNow(ctx, box());
    await ctx.play(S.q.show({ runTime: 1, lag: 0.6 }));
  });

  const BIPERP = { name: 'Biperpendicular quadrilateral (definition)', text: 'A biperpendicular quadrilateral has two sides that are both perpendicular to a third side.' };
  beat('biperp-def', {
    learn: 'Two of its sides, AD and BC, are perpendicular to the same third side, AB. So it is called *biperpendicular*: “bi-” means two.',
    teach: 'Biperpendicular: two sides ⊥ a third.',
    ask: 'What makes a quadrilateral biperpendicular?',
    answer: 'Two of its sides are both perpendicular to a third side: here AD and BC are both perpendicular to AB. “Bi-” means two.',
  }, async (ctx) => {
    ctx.say();
    const { card } = newCard(ctx, BIPERP);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(AnimGroup([E.ShowPassingFlash(S.q.side('DA'), { color: K.teal, runTime: 0.9 }), E.ShowPassingFlash(S.q.side('BC'), { color: K.gold, runTime: 0.9 })]));
    await ctx.play(AnimGroup([S.q.mark('A').flash(), S.q.mark('B').flash()]));
    await ctx.play(card.show());
  });

  beat('parts', {
    learn: 'Its sides have names. AB is the *base*. AD and BC, the two perpendicular sides, are the *legs*. DC, across from the base, is the *summit*.',
    teach: 'Base, legs and summit.',
    ask: 'What are the base, the legs and the summit of the quadrilateral?',
    answer: 'AB is the base; AD and BC, the sides perpendicular to it, are the legs; DC, the side across from the base, is the summit.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, box(), null, 0.6));
    S.words = partWords(ctx);
    await ctx.play(LaggedStart(S.words.map((w) => Write(w, { runTime: 0.5 })), { lagRatio: 0.6 }));
  });

  beat('angles', {
    learn: '$\\angle A$ and $\\angle B$, at the base, are the *base angles*: both right angles. $\\angle C$ and $\\angle D$, at the summit, are the *summit angles*.',
    teach: 'Base angles and summit angles.',
    ask: 'Which angles are the base angles, and which are the summit angles?',
    answer: '∠A and ∠B, the right angles at the base, are the base angles; ∠C and ∠D, at the ends of the summit, are the summit angles.',
  }, async (ctx) => {
    ctx.say();
    S.mD = markD(); S.mC = markC();
    await ctx.play(AnimGroup([S.q.mark('A').flash(), S.q.mark('B').flash()]));
    await ctx.play(LaggedStart([S.mD.show(), S.mC.show()], { lagRatio: 0.5 }));
  });

  beat('opposite', {
    learn: 'As in a triangle, a summit angle is *opposite* the leg that doesn’t touch its corner: $\\angle C$ is opposite AD, and the angle at D is opposite BC.',
    teach: 'Each summit angle is opposite one leg.',
    ask: 'Which leg is each summit angle opposite?',
    answer: '∠C is opposite AD and ∠D is opposite BC: the leg that doesn’t touch the angle’s corner.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene;
    S.linkC = FIG.link(sc, inside('C', -0.55, -0.55), FIG.mid(pA, S.q.p('D')), { bow: 0.12 });
    await ctx.play(S.mC.flash());
    await ctx.play(S.linkC.show());
    S.linkD = FIG.link(sc, inside('D', 0.55, -0.55), FIG.mid(pB, S.q.p('C')), { bow: -0.12 });
    await ctx.play(S.mD.flash());
    await ctx.play(S.linkD.show());
  });

  const SACC = { name: 'Saccheri quadrilateral (definition)', text: 'A biperpendicular quadrilateral with legs of the same length is a Saccheri quadrilateral.' };
  beat('saccheri-def', {
    learn: 'Now make the legs equal. A biperpendicular quadrilateral with equal legs is a *Saccheri quadrilateral*, named in his honor.',
    teach: 'Equal legs: a Saccheri quadrilateral.',
    ask: 'What is a Saccheri quadrilateral?',
    answer: 'A biperpendicular quadrilateral with equal legs, named in Saccheri’s honor. Here AD and BC are both 3.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf([S.linkC.mobs, S.linkD.mobs], 0.4));
    await ctx.play(S.q.to({ hA: FIG.LEG, hB: FIG.LEG }, { runTime: 1.2 }));
    await ctx.play(S.q.legTicks.flash());
    const { card } = newCard(ctx, SACC);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
  });

  beat('looks', {
    learn: 'It looks just like a rectangle, doesn’t it? In Euclidean geometry it is one: its summit angles are right angles, and that is easy to prove.',
    teach: 'It looks like a rectangle.',
    ask: 'What does a Saccheri quadrilateral look like, and is it one in Euclidean geometry?',
    answer: 'A rectangle; in Euclidean geometry it is one, with right summit angles. The proof comes near the end of the lesson.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, box(), null, 0.6));
    await ctx.play(fadeOf(S.words, 0.4));
    await ctx.play(S.q.flash());
  });

  beat('circular', {
    learn: 'But Saccheri was out to prove the Parallel Postulate, so he could not use it, or anything proved from it: that would be circular.',
    teach: 'No Parallel Postulate allowed.',
    ask: 'Why couldn’t Saccheri use the Parallel Postulate in his reasoning?',
    answer: 'He was trying to prove it. Using it, or anything proved from it, would be circular.',
  }, async (ctx) => {
    ctx.say();
    S.note = note(ctx, 'without the Parallel Postulate');
    await ctx.play(cam(ctx, box(), topIns(ctx), 0.6));
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  const HOOK_OPTS = [{ id: 'right', text: 'They are right angles' }, { id: 'equal', text: 'They are equal' }, { id: 'nothing', text: 'Nothing at all' }];
  beat('hook-q', {
    learn: 'So, without the Parallel Postulate, what can be proved about $\\angle C$ and $\\angle D$? Tap a box below. We will come back to it.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Without the Parallel Postulate, what can be proved about the summit angles ∠C and ∠D?',
    answer: 'Held until the end: that they are equal, but not that they are right angles. Proving them right angles needs the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, HOOK_OPTS));
    S.qm = QM(ctx);
    await ctx.play(cam(ctx, box(), ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(AnimGroup(S.qm.map((m) => Write(m, { runTime: 0.4 }))));
    await ctx.play(w.show());
    S.hookGuess = await ctx.ask(w, { default: 'equal' });
    ctx.say('Your guess is saved. Let’s see what can be proved using every postulate except the Parallel Postulate.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash()]));
  });

  // ================================================================== the summit angles are equal
  beat('need99', {
    learn: 'First: are $\\angle C$ and $\\angle D$ equal? Facts about rectangles and parallelograms were proved with parallels, so they are off limits.',
    teach: 'Goal: $\\measuredangle C = \\measuredangle D$, with no parallels.',
    ask: 'Why can’t we just use what we know about rectangles to compare ∠C and ∠D?',
    answer: 'Those facts were proved with parallel lines, which rest on the Parallel Postulate; here it is not allowed.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.qm, 0.3)]));
    await ctx.play(cam(ctx, box(), topIns(ctx), 0.6));
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash()]));
    await ctx.play(Indicate(S.note, { scale: 1.15, runTime: 0.9 }));
  });

  const IDEA_OPTS = [{ id: 'diag', text: 'The diagonals AC and BD' }, { id: 'par', text: 'A parallel to AB through D' }, { id: 'mid', text: 'From AB’s midpoint to DC’s' }];
  const IDEA_SAY = {
    diag: 'Yes. Each diagonal cuts the figure into two triangles, and the equal legs and right angles make pairs of them congruent.',
    par: 'That leans on the Parallel Postulate, which is off limits. The diagonals AC and BD give us triangles without it.',
    mid: 'That segment helps later, but nothing yet says it is perpendicular to anything. The diagonals AC and BD give triangles now.',
  };
  beat('idea99', {
    learn: 'S.A.S., A.S.A. and S.S.S. never needed parallels. Which segments could we draw to get triangles to compare? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which segments could we draw to get triangles that can be proved congruent?',
    answer: 'The diagonals AC and BD: each cuts the quadrilateral into two triangles, and the equal legs and right angles make pairs of them congruent.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, IDEA_OPTS));
    await ctx.play(cam(ctx, box(), ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'diag' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.diag, 'Draw the diagonals AC and BD.');
    S.ac = S.q.seg('AC', 'A', 'C', { color: K.text });
    S.bd = S.q.seg('BD', 'B', 'D', { color: K.text });
    await ctx.play(LaggedStart([S.ac.show({ runTime: 0.8 }), S.bd.show({ runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(w.reveal('diag'));
  });

  // a gray shade over a triangle of the figure (live points)
  const triShade = (ps) => {
    const m = new E.PathMob(ps.map((p) => p()), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.muted, fillOpacity: 0.22 } });
    m.addUpdater(() => { m.pts = ps.map((p) => p()); });
    return m;
  };
  // a shaded triangle fades in while a white flash runs once around its three sides, so two overlapping triangles read apart
  const shadeIn = (m, ps) => AnimGroup([FadeIn(m, { runTime: 0.5 }),
    E.ShowPassingFlash({ pts: [...ps.map((p) => p()), ps[0]()], style: { width: 1.5 }, z: 8 }, { color: K.text, runTime: 1.1, width: 0.35 })]);
  beat('sas', {
    learn: 'Take △DAB and △CBA. AD = BC, the right angles at A and B are equal, and they share AB. So they are congruent by S.A.S.',
    teach: '△DAB ≅ △CBA by S.A.S.',
    ask: 'Why are △DAB and △CBA congruent?',
    answer: 'S.A.S.: AD = BC (equal legs), ∠DAB = ∠CBA (both right angles), and AB is a side of both.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.note, 0.4)]));
    await ctx.play(cam(ctx, box(), null, 0.6));
    const q = S.q;
    const P1 = [q.p('D'), q.p('A'), q.p('B')], P2 = [q.p('C'), q.p('B'), q.p('A')];
    S.t1 = triShade(P1);
    S.t2 = triShade(P2);
    await ctx.play(shadeIn(S.t1, P1));
    await ctx.play(shadeIn(S.t2, P2));
    await ctx.play(q.legTicks.flash());
    await ctx.play(AnimGroup([q.mark('A').flash(), q.mark('B').flash()]));
    await ctx.play(E.ShowPassingFlash(q.side('AB'), { color: K.text, runTime: 0.9 }));
  });

  beat('diag-eq', {
    learn: 'Corresponding parts of congruent triangles are equal, so the diagonals match: AC = BD.',
    teach: 'So the diagonals are equal: AC = BD.',
    ask: 'What follows from △DAB ≅ △CBA?',
    answer: 'Their corresponding parts are equal; in particular the diagonals: AC = BD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf([S.t1, S.t2], 0.4));
    S.ac.set({ ticks: 2 }); S.bd.set({ ticks: 2 });
    S.acT = CH5.ticks(ctx.scene, S.q.p('A'), S.q.p('C'), 2, { at: 0.3, color: K.text });
    S.bdT = CH5.ticks(ctx.scene, S.q.p('B'), S.q.p('D'), 2, { at: 0.3, color: K.text });
    await ctx.play(AnimGroup([S.acT.show(), S.bdT.show()]));
    await ctx.play(AnimGroup([S.ac.flash(), S.bd.flash()]));
  });

  const SSS_OPTS = [{ id: 'sss', text: 'S.S.S.' }, { id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }];
  const SSS_SAY = {
    sss: 'Yes: AD = BC, AC = BD, and they share DC. By S.S.S. they are congruent, so their angles at D and at C are equal.',
    sas: 'We know no angle of these two triangles yet. But all three pairs of sides match: AD = BC, AC = BD, and DC. That is S.S.S.',
    asa: 'We know no angle of these two triangles yet. But all three pairs of sides match: AD = BC, AC = BD, and DC. That is S.S.S.',
  };
  beat('sss-q', {
    learn: 'Now compare △ADC and △BCD, the two triangles on the summit. Which test shows they are congruent? Tap one of the boxes below.',
    teach: 'Tap S.S.S., S.A.S. or A.S.A. below.',
    ask: 'Which test shows △ADC ≅ △BCD?',
    answer: 'S.S.S.: AD = BC, AC = BD, and DC is a side of both. So ∠ADC = ∠BCD: the summit angles are equal.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, w = (S.opts = options(ctx, SSS_OPTS));
    const P3 = [q.p('A'), q.p('D'), q.p('C')], P4 = [q.p('B'), q.p('C'), q.p('D')];
    S.t3 = triShade(P3);
    S.t4 = triShade(P4);
    await ctx.play(cam(ctx, box(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(shadeIn(S.t3, P3));
    await ctx.play(shadeIn(S.t4, P4));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sss' });
    ctx.say(SSS_SAY[g] || SSS_SAY.sss, '△ADC ≅ △BCD by S.S.S.');
    await ctx.play(q.legTicks.flash());
    await ctx.play(AnimGroup([S.ac.flash(), S.bd.flash()]));
    await ctx.play(q.summit.flash());
    S.tD = FIG.arcTick(S.mD); S.tC = FIG.arcTick(S.mC);
    await ctx.play(AnimGroup([Create(S.tD, { runTime: 0.4 }), Create(S.tC, { runTime: 0.4 })]));
    await ctx.play(w.reveal('sss'));
  });

  const THM99 = { name: 'Saccheri Summit Angles Theorem', text: 'In a Saccheri quadrilateral, the two summit angles are equal.' };
  beat('thm99', {
    learn: 'This is the *Saccheri Summit Angles Theorem*. We used only S.A.S. and S.S.S., so it holds without the Parallel Postulate.',
    teach: 'The Saccheri Summit Angles Theorem.',
    ask: 'What does the Saccheri Summit Angles Theorem say, and why does it hold without the Parallel Postulate?',
    answer: 'In every Saccheri quadrilateral the two summit angles match. Its proof used only S.A.S. and S.S.S., never parallel lines.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.t3, S.t4], 0.4), S.ac.hide(), S.bd.hide(), fadeOf([S.acT.mobs, S.bdT.mobs], 0.4)]));
    const { card } = newCard(ctx, THM99);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
    // any legs, as long as they are equal: the same proof goes through
    await ctx.play(S.q.to({ hA: 2, hB: 2 }, { runTime: 1 }));
    await ctx.play(S.q.to({ hA: 3.6, hB: 3.6 }, { runTime: 1.2 }));
    await ctx.play(S.q.to({ hA: FIG.LEG, hB: FIG.LEG }, { runTime: 0.8 }));
  });

  // ================================================================== the midline
  beat('mid-need', {
    learn: 'Next, mark the midpoint M of the base and the midpoint N of the summit, and join them. The claim: MN is perpendicular to both.',
    teach: 'Claim: MN ⊥ the base and the summit.',
    ask: 'What is claimed about MN, the segment from the base’s midpoint to the summit’s?',
    answer: 'That it is perpendicular to both the base AB and the summit DC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([cardAway(), fadeOf([S.tD, S.tC], 0.3)]));
    await ctx.play(cam(ctx, box(), null, 0.6));
    const q = S.q, { M, N } = q.mid();
    S.M = q.point('M', M, { name: 'M', labelDir: 270 });
    S.N = q.point('N', N, { name: 'N', labelDir: 90 });
    S.hAB = [CH5.ticks(ctx.scene, pA, M, 2, { color: K.text }), CH5.ticks(ctx.scene, M, pB, 2, { color: K.text })];
    S.hDC = [CH5.ticks(ctx.scene, q.p('D'), N, 3, { color: K.text }), CH5.ticks(ctx.scene, N, q.p('C'), 3, { color: K.text })];
    await ctx.play(AnimGroup([S.M.show(), S.N.show()]));
    await ctx.play(AnimGroup([...S.hAB, ...S.hDC].map((t) => t.show())));
    S.mn = CH5.seg(ctx.scene, M, N, { color: K.text, z: 6 });
    await ctx.play(S.mn.show({ runTime: 0.8 }));
  });

  const EQUI = { name: 'Equidistant Points Theorem', text: 'In a plane, two points each equidistant from the endpoints of a segment determine the perpendicular bisector of the segment.' };
  beat('mid-idea', {
    learn: 'N is DC’s midpoint; we want MN to be its perpendicular bisector. Which two points does the Equidistant Points Theorem need?',
    teach: 'Which points are as far from D as from C?',
    ask: 'Which two points must each be the same distance from D and from C, so that MN is the perpendicular bisector of DC?',
    answer: 'M and N themselves. N is the midpoint of DC; the next step shows MD = MC.',
  }, async (ctx) => {
    ctx.say();
    const { card } = newCard(ctx, EQUI);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
    await ctx.wait(0.6);
    await ctx.play(AnimGroup([S.M.flash(), S.N.flash()]));
  });

  beat('mid-md', {
    learn: 'N, the midpoint, is as far from D as from C. For M, draw MD and MC: △DAM ≅ △CBM by S.A.S., so MD = MC.',
    teach: '△DAM ≅ △CBM, so MD = MC.',
    ask: 'Why is M as far from D as from C?',
    answer: '△DAM ≅ △CBM by S.A.S.: AD = BC, the right angles at A and B, and AM = BM. So MD = MC.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { M } = q.mid();
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, box(), null, 0.6));
    await ctx.play(AnimGroup(S.hDC.map((t) => E.Indicate(t.mobs, { scale: 1.3, runTime: 0.8 }))));
    S.md = q.seg('MD', M, 'D', { color: K.muted });
    S.mc = q.seg('MC', M, 'C', { color: K.muted });
    await ctx.play(LaggedStart([S.md.show({ runTime: 0.6 }), S.mc.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    S.t5 = triShade([q.p('D'), pA, M]);
    S.t6 = triShade([q.p('C'), pB, M]);
    await ctx.play(FadeIn(S.t5, { runTime: 0.5 }));
    await ctx.play(FadeIn(S.t6, { runTime: 0.5 }));
    await ctx.play(AnimGroup([q.legTicks.flash(), ...S.hAB.map((t) => E.Indicate(t.mobs, { scale: 1.3, runTime: 0.8 }))]));
  });

  beat('mid-dc', {
    learn: 'So M and N are each as far from D as from C. By the Equidistant Points Theorem they fix DC’s perpendicular bisector: MN ⊥ DC.',
    teach: 'So MN ⊥ DC.',
    ask: 'Why is MN perpendicular to DC?',
    answer: 'M and N are each equidistant from D and C, so by the Equidistant Points Theorem MN is the perpendicular bisector of DC.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { M, N } = q.mid();
    await ctx.play(fadeOf([S.t5, S.t6], 0.4));
    S.rN = AN.arc(ctx.scene, N, () => q.p('C')(), M, { right: true, rpx: 20, color: K.text, width: 2, z: 8 });
    await ctx.play(S.mn.flash());
    await ctx.play(S.rN.show({ runTime: 0.5 }));
  });

  beat('mid-ab', {
    learn: 'For AB, M is already its midpoint; we need N as far from A as from B. Draw NA and NB: △DNA ≅ △CNB by S.A.S.',
    teach: '△DNA ≅ △CNB, so NA = NB.',
    ask: 'Why are NA and NB drawn, and why is △DNA ≅ △CNB?',
    answer: 'To use the Equidistant Points Theorem on AB we need a second point, besides its midpoint M, as far from A as from B. △DNA ≅ △CNB by S.A.S.: DN = CN, ∡D = ∡C (Saccheri Summit Angles Theorem), AD = BC.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { N } = q.mid();
    await ctx.play(AnimGroup([S.md.hide(), S.mc.hide()]));
    await ctx.play(AnimGroup([S.M.flash(), ...S.hAB.map((t) => E.Indicate(t.mobs, { scale: 1.3, runTime: 0.8 }))]));
    S.na = q.seg('NA', N, 'A', { color: K.muted });
    S.nb = q.seg('NB', N, 'B', { color: K.muted });
    await ctx.play(LaggedStart([S.na.show({ runTime: 0.6 }), S.nb.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    const P1 = [q.p('D'), N, pA], P2 = [q.p('C'), N, pB];
    S.t8 = triShade(P1); S.t9 = triShade(P2);
    await ctx.play(shadeIn(S.t8, P1));
    await ctx.play(shadeIn(S.t9, P2));
    // the three pairs, in S.A.S. order: DN = CN, ∡D = ∡C, AD = BC
    await ctx.play(AnimGroup(S.hDC.map((t) => E.Indicate(t.mobs, { scale: 1.3, runTime: 0.8 }))));
    S.tD = FIG.arcTick(S.mD); S.tC = FIG.arcTick(S.mC);
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash(), Create(S.tD, { runTime: 0.4 }), Create(S.tC, { runTime: 0.4 })]));
    await ctx.play(S.q.legTicks.flash());
  });

  const THM100 = { name: 'Saccheri Midline Theorem', text: 'In a Saccheri quadrilateral, the segment from the midpoint of the base to the midpoint of the summit is perpendicular to the base and to the summit.' };
  beat('thm100', {
    learn: 'So NA = NB, and M and N are each as far from A as from B: MN ⊥ AB too. This is the *Saccheri Midline Theorem*.',
    teach: 'The Saccheri Midline Theorem.',
    ask: 'Why is MN perpendicular to AB as well, and what is the theorem called?',
    answer: 'NA = NB (from △DNA ≅ △CNB) and MA = MB, so M and N are each equidistant from A and B; by the Equidistant Points Theorem MN is the perpendicular bisector of AB. This is the Saccheri Midline Theorem.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { M, N } = q.mid();
    await ctx.play(fadeOf([S.t8, S.t9], 0.4));
    await ctx.play(AnimGroup([S.na.flash(), S.nb.flash()]));
    await ctx.play(AnimGroup([S.M.flash(), S.N.flash()]));
    await ctx.play(AnimGroup([S.na.hide(), S.nb.hide()]));
    S.rM = AN.arc(ctx.scene, M, pB, N, { right: true, rpx: 20, color: K.text, width: 2, z: 8 });
    await ctx.play(S.mn.flash());
    await ctx.play(S.rM.show({ runTime: 0.5 }));
    const { card } = newCard(ctx, THM100);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
    // any legs, as long as they are equal: M, N, MN and both right angles ride along
    await ctx.play(S.q.to({ hA: 2, hB: 2 }, { runTime: 1 }));
    await ctx.play(S.q.to({ hA: 3.6, hB: 3.6 }, { runTime: 1.2 }));
    await ctx.play(S.q.to({ hA: FIG.LEG, hB: FIG.LEG }, { runTime: 0.8 }));
  });

  // ================================================================== unequal legs
  beat('unequal', {
    learn: 'Now let the legs be unequal, BC longer than AD. The figure is still biperpendicular, but no longer a Saccheri quadrilateral.',
    teach: 'Unequal legs: BC longer than AD.',
    ask: 'What changes when BC is made longer than AD?',
    answer: 'The quadrilateral is still biperpendicular (both legs perpendicular to AB) but its legs are unequal, so it is not a Saccheri quadrilateral.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([cardAway(), S.rM.hide(), S.rN.hide(), S.mn.hide(), S.M.hide(), S.N.hide(),
      fadeOf([...[...S.hAB, ...S.hDC].map((t) => t.mobs), S.tD, S.tC], 0.4)]));
    S.tall = true;
    await ctx.play(cam(ctx, box(), null, 0.8));
    S.c = FIG.LONG;
    await ctx.play(S.q.to({ hB: FIG.LONG }, { runTime: 1.2 }));
    await ctx.play(E.ShowPassingFlash(S.q.side('BC'), { color: K.gold, runTime: 0.9 }));
  });

  const UNQ_OPTS = [{ id: 'd', text: '∠D' }, { id: 'c', text: '∠C' }, { id: 'eq', text: 'They are still equal' }];
  const UNQ_SAY = {
    d: 'Yes. $\\angle D$, opposite the longer leg BC, measures about 104°, and $\\angle C$ about 76°: as in a triangle.',
    c: '$\\angle C$ touches the longer leg; it isn’t opposite it. Measured, $\\angle D$ ≈ 104° and $\\angle C$ ≈ 76°: the larger angle is opposite BC.',
    eq: 'Equal summit angles came from equal legs. With BC longer, $\\angle D$ ≈ 104° and $\\angle C$ ≈ 76°: the angle opposite BC is larger.',
  };
  beat('unequal-q', {
    learn: 'Which summit angle is larger now? Recall a triangle: the longer side faces the larger angle. Tap one of the boxes below.',
    teach: 'Tap ∠D, ∠C or They are still equal below.',
    ask: 'With BC longer than AD, which summit angle is larger?',
    answer: '∠D, opposite the longer leg BC: about 104°, against about 76° for ∠C (measured in this flat drawing).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, UNQ_OPTS));
    S.qm = QM(ctx);
    await ctx.play(cam(ctx, box(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup(S.qm.map((m) => Write(m, { runTime: 0.4 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd' });
    ctx.say(UNQ_SAY[g] || UNQ_SAY.d, '∠D, opposite the longer leg BC.');
    await ctx.play(fadeOf(S.qm, 0.3));
    markD({ label: deg, size: ctx.narrow ? 15 : 17 }); markC({ label: deg, size: ctx.narrow ? 15 : 17 });
    FIG.halo(S.mD.parts.label); FIG.halo(S.mC.parts.label);
    await ctx.play(AnimGroup([Write(S.mD.parts.label, { runTime: 0.5 }), Write(S.mC.parts.label, { runTime: 0.5 })]));
    // it starts below the 104° label (further in on a phone, where the label covers more of the figure)
    S.linkD = FIG.link(ctx.scene, ctx.narrow ? inside('D', 1.2, -1.8) : inside('D', 1.0, -0.95), FIG.mid(pB, S.q.p('C')), { bow: -0.12 });
    await ctx.play(S.linkD.show());
    await ctx.play(w.reveal('d'));
  });

  const TRIES = (k) => `BC longer than AD, then shorter: ${Math.min(k, 2)} of 2`;
  const BC = () => S.c;
  beat('explore101', {
    learn: 'Drag the white dot at C up and down. Make BC longer than AD, then shorter, and watch which summit angle is larger.',
    teach: 'Drag the white dot C up and down.',
    ask: 'As C moves, which summit angle is larger?',
    answer: 'Whichever leg is longer, the larger summit angle is opposite it: ∠D when BC is longer, ∠C when AD is longer.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.linkD.mobs, 0.3)]));
    q.set({ hB: BC });
    const ro = (S.ro = readout(ctx, [
      { id: 'ad', tex: col(K.teal, 'AD'), value: FIG.LEG, dp: 1, color: K.teal },
      { id: 'bc', tex: col(K.gold, 'BC'), value: BC, dp: 1, color: K.gold },
      { id: 'd', tex: col(K.lav, mA('D')), value: () => q.angle('D'), unit: '°', dp: 0, color: K.lav },
      { id: 'c', tex: col(K.peri, mA('C')), value: () => q.angle('C'), unit: '°', dp: 0, color: K.peri },
    ], { place: 'top' }));
    S.counter = T(TRIES(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, box(), ins(ro.inset(), counterIns(ctx)), 0.6), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = CH10.onSegment(FIG.TRACK[0], FIG.TRACK[1]);
    S.spots = [FIG.spot(ctx.scene, 'long', FIG.SPOTS.long), FIG.spot(ctx.scene, 'short', FIG.SPOTS.short)];
    const h = (S.hC = CH10.handle(ctx.scene, [FIG.B[0], FIG.B[1] + S.c], { id: 'C', project: tr, value: (p) => p[1] - FIG.B[1],
      valueText: (p) => `BC is ${(p[1] - FIG.B[1]).toFixed(1)}` }));
    const seen = new Set();
    const count = () => S.counter.setContent(TRIES(seen.size));
    h.on('change', (v) => { S.c = v.value; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (S.c > FIG.LEG + 0.2) seen.add('long'); if (S.c < FIG.LEG - 0.2) seen.add('short'); }
      ctx.store.c = S.c; ctx.store.seen = [...seen];
      count();
      if (seen.size >= 2) sayNow(ctx, 'Whichever leg is longer, the larger summit angle is the one opposite it.', 'The larger summit angle faces the longer leg.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      for (const s of ctx.store.seen || ['long', 'short']) seen.add(s);
      S.c = ctx.store.c ?? 2;
      h.setDraft([FIG.B[0], FIG.B[1] + S.c]);
      count();
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.size >= 2 });
    h.lock();
    await moveOn(ctx);
  });

  const THM101 = { name: 'Unequal Legs Theorem', text: 'If a biperpendicular quadrilateral has unequal legs, its summit angles are unequal too, with the larger angle opposite the longer leg.' };
  beat('thm101', {
    learn: 'This is the *Unequal Legs Theorem*: the larger summit angle is opposite the longer leg. It, too, can be proved without parallels.',
    teach: 'The Unequal Legs Theorem.',
    ask: 'What does the Unequal Legs Theorem say?',
    answer: 'If a biperpendicular quadrilateral has unequal legs, its summit angles are unequal, the larger one opposite the longer leg; it can be proved without the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    S.hC.lock();
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.counter, ...S.hC.mobs], 0.4)]));
    ctx.scene.remove(...S.spots);
    const was = S.c;
    S.q.set({ hB: was });
    await ctx.play(S.q.to({ hB: FIG.LONG }, { runTime: 0.8 }));
    S.c = FIG.LONG;
    const { card } = newCard(ctx, THM101);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
  });

  // ================================================================== why the Unequal Legs Theorem holds
  beat('why101-need', {
    learn: 'Why? We want $\\measuredangle ADC$, the whole angle at D, $> \\measuredangle C$. They sit at opposite ends of the summit; no theorem we know compares them.',
    teach: 'Goal: $\\measuredangle ADC > \\measuredangle C$.',
    ask: 'Why is it hard to compare ∠ADC and ∠C directly?',
    answer: 'They sit at opposite ends of the summit, in no triangle together, so no theorem we have compares them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cardAway());
    S.note3 = note(ctx, '∡ADC > ∡C ?');
    await ctx.play(cam(ctx, box(), topIns(ctx), 0.6));
    await ctx.play(FadeIn(S.note3, { runTime: 0.5 }));
    await ctx.play(S.mD.flash());
    await ctx.play(S.mC.flash());
  });

  const E_OPTS = [{ id: 'e', text: 'E on BC with BE = AD' }, { id: 'diag', text: 'The diagonal AC' }, { id: 'ext', text: 'AD extended past D' }];
  const E_SAY = {
    e: 'Yes. With BE = AD, ABED is a Saccheri quadrilateral, so its summit angles $\\angle 1$ and $\\angle 2$ are equal: a link from D toward C.',
    diag: 'AC gives triangles, but no pair with equal parts to compare. Mark E on BC with BE = AD instead: ABED is a Saccheri quadrilateral.',
    ext: 'Extending AD adds nothing we can compare. Mark E on BC with BE = AD instead: ABED is a Saccheri quadrilateral.',
  };
  const pE = () => [FIG.B[0], FIG.B[1] + FIG.LEG];
  beat('why101-idea', {
    learn: 'A Saccheri quadrilateral has equal summit angles. What could we draw to get one inside this figure? Tap one of the boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'What could we draw to get a Saccheri quadrilateral inside ABCD?',
    answer: 'A point E on BC with BE = AD, joined to D: ABED has equal legs, so it is a Saccheri quadrilateral and its summit angles ∠1 and ∠2 are equal.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, E_OPTS));
    await ctx.play(cam(ctx, box(), ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'e' });
    ctx.tint([['\\angle 1', K.pink], ['\\measuredangle 1', K.pink], ['\\angle 2', K.pink], ['\\measuredangle 2', K.pink]]);
    ctx.say(E_SAY[g] || E_SAY.e, 'Mark E on BC with BE = AD.');
    const q = S.q, sc = ctx.scene, sz = ctx.narrow ? 15 : 17;
    S.E = q.point('E', pE, { name: 'E', labelDir: 0 });
    await ctx.play(S.E.show());
    S.tkAD = q.ticks('DA', 1);
    S.tkBE = CH5.ticks(sc, pB, pE, 1, { color: K.text });
    await ctx.play(AnimGroup([S.tkAD.show(), S.tkBE.show()]));
    S.de = q.seg('DE', 'D', pE, { color: K.text });
    await ctx.play(S.de.show({ runTime: 0.6 }));
    S.a1 = AN.arc(sc, q.p('D'), pA, pE, { rpx: 22, color: K.pink, right: false, label: '1', size: sz, labelGap: 6, z: 13 });
    S.a2 = AN.arc(sc, pE, pB, q.p('D'), { rpx: 22, color: K.pink, right: false, label: '2', size: sz, labelGap: 6, z: 13 });
    for (const a of [S.a1, S.a2]) FIG.halo(a.parts.label);
    markD({ radius: 44, label: '' }); markC({ label: '' });
    await ctx.play(LaggedStart([S.a1.show({ runTime: 0.5 }), S.a2.show({ runTime: 0.5 })], { lagRatio: 0.5 }));
    S.t1k = FIG.arcTick(S.a1, { color: K.pink }); S.t2k = FIG.arcTick(S.a2, { color: K.pink });
    await ctx.play(AnimGroup([Create(S.t1k, { runTime: 0.3 }), Create(S.t2k, { runTime: 0.3 })]));
    await ctx.play(w.reveal('e'));
  });

  const L1 = `${col(K.lav, mA('ADC'))} > ${col(K.pink, mA('1'))}`;
  const L2 = `${col(K.lav, mA('ADC'))} > ${col(K.pink, mA('2'))}`;
  beat('why101-step1', {
    learn: '∠3 is the rest of the angle at D, so $\\measuredangle ADC = \\measuredangle 1 + \\measuredangle 3$. The whole is greater than its part: $\\measuredangle ADC > \\measuredangle 1$, which equals $\\measuredangle 2$.',
    teach: '$\\measuredangle ADC > \\measuredangle 1 = \\measuredangle 2$.',
    ask: 'Why is ∡ADC > ∡2?',
    answer: '∡ADC = ∡1 + ∡3, and the whole is greater than its part, so ∡ADC > ∡1; and ∡1 = ∡2 (summit angles of the Saccheri quadrilateral ABED).',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, sz = ctx.narrow ? 15 : 17;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.note3, 0.3)]));
    S.a3 = AN.arc(ctx.scene, q.p('D'), pE, q.p('C'), { rpx: 70, color: K.text, right: false, label: '3', size: sz, labelGap: 6, z: 13 });
    FIG.halo(S.a3.parts.label);
    await ctx.play(S.a3.show({ runTime: 0.5 }));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, box(), eq.inset(), 0.6));
    await ctx.play(eq.add(L1, { id: 's1' }).anim);
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
    await ctx.play(eq.replace('s1', L2, { extra: [S.a2.parts.label], runTime: 1.2 }));
  });

  beat('why101-step2', {
    learn: '∠2 is an exterior angle of △DEC, so $\\measuredangle 2 > \\measuredangle C$ (Exterior Angle Theorem). Chain the two: $\\measuredangle ADC > \\measuredangle C$.',
    teach: '$\\measuredangle ADC > \\measuredangle 2 > \\measuredangle C$.',
    ask: 'Why is ∡2 > ∡C, and how does that finish the proof?',
    answer: '∠2 is an exterior angle of △DEC and ∠C a remote interior angle, so ∡2 > ∡C by the Exterior Angle Theorem; with ∡ADC > ∡2, ∡ADC > ∡C.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, eq = S.eqs;
    S.t7 = triShade([q.p('D'), pE, q.p('C')]);
    await ctx.play(FadeIn(S.t7, { runTime: 0.5 }));
    await ctx.play(S.a2.flash());
    await ctx.play(S.mC.flash());
    await ctx.play(eq.add(`${col(K.pink, mA('2'))} > ${col(K.peri, mA('C'))}`, { id: 's2' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.merge(['s1', 's2'], `${col(K.lav, mA('ADC'))} > ${col(K.peri, mA('C'))}`, { runTime: 1.2 }));
  });

  const THM102 = { name: 'Unequal Summit Angles Theorem', text: 'If a biperpendicular quadrilateral has unequal summit angles, its legs are unequal too, with the longer leg opposite the larger angle.' };
  beat('thm102', {
    learn: 'Its converse is the *Unequal Summit Angles Theorem*: if the summit angles are unequal, the leg opposite the larger angle is the longer one.',
    teach: 'The Unequal Summit Angles Theorem.',
    ask: 'What does the Unequal Summit Angles Theorem say?',
    answer: 'If a biperpendicular quadrilateral has unequal summit angles, its legs differ, and the longer one sits opposite the larger angle: the converse of the Unequal Legs Theorem.',
  }, async (ctx) => {
    ctx.say();
    ctx.tint([['\\angle 1', null], ['\\measuredangle 1', null], ['\\angle 2', null], ['\\measuredangle 2', null]]);
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf(S.t7, 0.3), S.a1.hide(), S.a2.hide(), S.a3.hide(), fadeOf([S.t1k, S.t2k, S.tkAD.mobs, S.tkBE.mobs], 0.3), S.de.hide(), S.E.hide()]));
    markD({ radius: 34 });
    const { card } = newCard(ctx, THM102);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
  });

  const C3 = {
    given: `\\text{given: } ${col(K.lav, mA('D'))} > ${col(K.peri, mA('C'))}`,
    eq: `${col(K.gold, 'BC')} = ${col(K.teal, 'AD')} \\;\\to\\; ${col(K.lav, mA('D'))} = ${col(K.peri, mA('C'))}`,
    lt: `${col(K.gold, 'BC')} < ${col(K.teal, 'AD')} \\;\\to\\; ${col(K.lav, mA('D'))} < ${col(K.peri, mA('C'))}`,
    gt: `${col(K.gold, 'BC')} > ${col(K.teal, 'AD')}`,
  };
  // a gray stroke across one part of a line of the equations (the case on the left of the arrow), from lower left to upper right
  const strikePart = (ctx, rectFn) => {
    const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 2.5, z: 41 });
    m.addUpdater(() => { const r = rectFn(), p = 4 * ctx.uiScale; m.pts = [[r.x - p, r.y + r.h * 0.72], [r.x + r.w + p, r.y + r.h * 0.28]]; });
    return m;
  };
  beat('why102', {
    learn: 'BC is shorter than, equal to or longer than AD. Equal gives $\\measuredangle D = \\measuredangle C$; shorter gives $\\measuredangle D < \\measuredangle C$. Both contradict $\\measuredangle D > \\measuredangle C$.',
    teach: 'Equal or shorter contradict; so BC is longer.',
    ask: 'How does Indirect Proof show the Unequal Summit Angles Theorem?',
    answer: 'Suppose ∡D > ∡C. BC is shorter than, equal to or longer than AD. If BC = AD, the summit angles would be equal (Saccheri Summit Angles Theorem); if BC < AD, ∡D < ∡C (Unequal Legs Theorem). Both contradict ∡D > ∡C, so BC > AD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cardAway());
    const eq = (S.eqs = eqsOf(ctx, { width: 340, maxNarrow: 6 }));
    await ctx.play(cam(ctx, box(), eq.inset(), 0.6));
    await ctx.play(eq.add(C3.given, { id: 'g', color: K.muted }).anim);
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash()]));
    S.strikes = [];
    for (const [id, tex, left, why] of [['c1', C3.eq, 'BC=AD', 'Saccheri Summit Angles Theorem'], ['c2', C3.lt, 'BC<AD', 'Unequal Legs Theorem']]) {
      await ctx.play(eq.add(tex, { id }).anim);
      await ctx.play(eq.note(`\\text{${why}}`, { near: id }).anim);
      await ctx.play(E.Indicate(eq.line('g'), { scale: 1.1, runTime: 0.8 }));
      const k = strikePart(ctx, eq.glyph(id, left));
      S.strikes.push(k);
      await ctx.play(Create(k, { runTime: 0.5 }));
    }
    await ctx.play(eq.add(C3.gt, { id: 'c3' }).anim);
    ctx.say('So BC is longer than AD: by Indirect Proof, since the other two cases led to contradictions.', 'So BC is longer than AD.');
  });

  // ================================================================== in Euclidean geometry
  const PERP = { name: 'Two Perpendiculars Test', text: 'In a plane, two lines perpendicular to a third line are parallel to each other.' };
  const PEQ = { name: 'Parallel-and-Equal Test', text: 'A quadrilateral is a parallelogram if two opposite sides are both parallel and equal.' };
  beat('euclid', {
    learn: 'Now let the Parallel Postulate back in. First, AD and BC are both ⊥ AB, so AD ∥ BC (Two Perpendiculars Test; that needs no parallels).',
    teach: 'AD ∥ BC: Two Perpendiculars Test.',
    ask: 'Why are the legs of a Saccheri quadrilateral parallel, and does that step need the Parallel Postulate?',
    answer: 'Both legs are perpendicular to the base, and two lines perpendicular to a third line are parallel (Two Perpendiculars Test). That test was proved without the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf(S.strikes, 0.5)]));
    S.c = FIG.LEG;
    await ctx.play(S.q.to({ hB: FIG.LEG }, { runTime: 1 }));
    S.tall = false;
    await ctx.play(AnimGroup([S.q.mark('A').flash(), S.q.mark('B').flash()]));
    const { card } = newCard(ctx, PERP);
    await ctx.play(cam(ctx, box(), card.inset(), 0.6));
    await ctx.play(card.show());
    S.par = [CH6.parallelMarks(ctx.scene, pA, S.q.p('D'), 1, { color: K.text, at: 0.3 }), CH6.parallelMarks(ctx.scene, pB, S.q.p('C'), 1, { color: K.text, at: 0.3 })];
    await ctx.play(AnimGroup(S.par.map((m) => m.show())));
  });

  beat('euclid-para', {
    learn: 'AD and BC are parallel and equal, so ABCD is a parallelogram (Parallel-and-Equal Test). That test rests on the Parallel Postulate.',
    teach: 'So ABCD is a parallelogram.',
    ask: 'Why is a Saccheri quadrilateral a parallelogram in Euclidean geometry?',
    answer: 'Its legs are parallel and equal, so by the Parallel-and-Equal Test it is a parallelogram. That test’s proof uses parallel lines, so it needs the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    const { card, away } = newCard(ctx, PEQ);
    await ctx.play(away);
    await ctx.play(card.show());
    await ctx.play(S.q.flash());
  });

  const ANG = { name: 'Parallelogram Angles Property', text: 'The opposite angles of a parallelogram are equal, and its consecutive angles are supplementary.' };
  beat('euclid-right', {
    learn: 'A parallelogram’s consecutive angles are supplementary: $\\measuredangle D + \\measuredangle A = 180^\\circ$. And $\\angle A$ is a right angle, so put in 90°.',
    teach: '$\\measuredangle D + 90^\\circ = 180^\\circ$.',
    ask: 'In the parallelogram ABCD, how are ∡D and ∡A related?',
    answer: 'They are consecutive angles, so they are supplementary: ∡D + ∡A = 180°, and ∡A = 90°, so ∡D + 90° = 180°.',
  }, async (ctx) => {
    ctx.say();
    const { card, away } = newCard(ctx, ANG);
    await ctx.play(AnimGroup([away, hideAll(S.par)]));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, box(), ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
    S.lab90 = FIG.name(ctx, () => [FIG.A[0] + 0.05, FIG.A[1] + 0.05], '90^{\\circ}', 45, { size: ctx.narrow ? 15 : 17, gap: 30 });
    await ctx.play(Write(S.lab90, { runTime: 0.4 }));
    await ctx.play(eq.add(`${col(K.lav, mA('D'))} + ${mA('A')} = 180^{\\circ}`, { id: 'e' }).anim);
    await ctx.play(eq.replace('e', `${col(K.lav, mA('D'))} + 90^{\\circ} = 180^{\\circ}`, { extra: [S.lab90], runTime: 1.2 }));
  });

  beat('euclid-90', {
    learn: 'Subtract 90°: $\\measuredangle D = 90^\\circ$, and $\\angle C$ too. Opposite sides are equal, so the summit equals the base. Both facts need the Parallel Postulate.',
    teach: '$\\measuredangle D = 90^\\circ$: thanks to parallels.',
    ask: 'What are the summit angles, and how long is the summit, in Euclidean geometry?',
    answer: 'Right angles: ∡D = 180° − 90° = 90°, and ∡C = ∡D. Opposite sides of a parallelogram are equal, so the summit equals the base. Both parallelogram facts rest on the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([cardAway(), fadeOf(S.lab90, 0.3)]));
    await ctx.play(cam(ctx, box(), eq.inset(), 0.6));
    await ctx.play(eq.replace('e', `${col(K.lav, mA('D'))} = 90^{\\circ}`, { key: [['+ 90^{\\circ}', null]], runTime: 1.2 }));
    markD({ right: true }); markC({ right: true });
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash()]));
    await ctx.play(AnimGroup([E.ShowPassingFlash(S.q.side('AB'), { color: K.text, runTime: 1 }), S.q.summit.flash()]));
  });

  // ================================================================== Nasir Eddin (your turn)
  const TINT_MAIN = [['AD', K.teal], ['BC', K.gold], ['\\angle D', K.lav], ['\\measuredangle D', K.lav], ['\\angle ADC', K.lav], ['\\measuredangle ADC', K.lav], ['\\angle C', K.peri], ['\\measuredangle C', K.peri]];
  const TINT_OFF = TINT_MAIN.map(([p]) => [p, null]);
  const TINT_YT = [['AB', K.gold], ['CD', K.teal], ['\\angle 4', K.lav], ['\\angle 1', K.peri]];
  beat('nasir', {
    learn: 'Saccheri wasn’t the first. In the 1200s Nasir Eddin, Persian court astronomer to a grandson of Genghis Khan, tried to prove it too.',
    teach: 'Nasir Eddin’s attempt, in the 1200s.',
    ask: 'Who else tried to prove the Parallel Postulate, and when?',
    answer: 'Nasir Eddin, a Persian mathematician and court astronomer to a grandson of Genghis Khan, in the thirteenth century.',
  }, async (ctx) => {
    ctx.tint(TINT_OFF);
    ctx.say();
    await wipe(ctx);
    S.card = null;
    S.ne = FIG.nasir(ctx);
    camNow(ctx, FIG.NE_BOX);
    await ctx.play(S.ne.showLines());
  });

  beat('nasir-fig', {
    learn: 'He took two lines $\\ell$ and $m$, and perpendiculars from points of $\\ell$ to $m$ that meet $\\ell$ at unequal angles. Here are two: AB and CD.',
    teach: 'Perpendiculars AB and CD from ℓ to m.',
    ask: 'What figure did Nasir Eddin start from?',
    answer: 'Two lines ℓ and m, with perpendiculars AB and CD from points A and C of ℓ down to m, meeting ℓ at unequal angles (numbered 1 to 4).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.ne.showPerps());
  });

  const YT_OPTS = [{ id: 'ab', text: 'AB' }, { id: 'cd', text: 'CD' }, { id: 'eq', text: 'Neither; they are equal' }];
  const YT_SAY = {
    ab: 'Yes. ABDC is biperpendicular on base BD, with summit angles $\\angle 1$ and $\\angle 4$. $\\angle 4$ is larger, so the leg opposite it, AB, is longer.',
    cd: '$\\angle 4$ sits on CD, but the longer leg sits *opposite* the larger angle, not beside it. Opposite $\\angle 4$ is AB, so AB is longer.',
    eq: 'Equal legs would give equal summit angles, yet $\\angle 4$ is obtuse and $\\angle 1$ acute. The leg opposite the larger angle, AB, is longer.',
  };
  beat('your-turn', {
    learn: 'Your turn. $\\angle 1$ and $\\angle 3$ are acute; $\\angle 2$ and $\\angle 4$ are obtuse. Which has to be longer, AB or CD? Tap a box below.',
    teach: 'Tap AB, CD or Neither below.',
    ask: '∠1 and ∠3 are acute, ∠2 and ∠4 obtuse. Which has to be longer, AB or CD?',
    answer: 'AB. ABDC is a biperpendicular quadrilateral on base BD with summit angles ∠1 (acute) and ∠4 (obtuse); by the Unequal Summit Angles Theorem the longer leg, AB, is opposite the larger angle ∠4.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, FIG.NE_BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ab' });
    ctx.tint(TINT_YT);
    ctx.say(YT_SAY[g] || YT_SAY.ab, 'AB: opposite the larger angle ∠4.');
    const N = FIG.NE, ne = S.ne;
    S.yShade = new E.PathMob([N.A, N.B, N.D, N.C], { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.muted, fillOpacity: 0.2 } });
    await ctx.play(FadeIn(S.yShade, { runTime: 0.6 }));
    ne.ang[1].set({ color: K.peri }); ne.ang[4].set({ color: K.lav });
    await ctx.play(AnimGroup([ne.ang[1].flash(), ne.ang[4].flash()]));
    ne.ab.set({ stroke: K.gold }); ne.cd.set({ stroke: K.teal });
    await ctx.play(E.ShowPassingFlash(ne.ab, { color: K.gold, runTime: 0.9 }));
    await ctx.play(w.reveal('ab'));
  });

  beat('your-turn-why', {
    learn: 'CD is tempting, because the big angle $\\angle 4$ sits on it. But the Unequal Summit Angles Theorem puts the longer leg opposite $\\angle 4$: AB.',
    teach: 'The longer leg is opposite ∠4.',
    ask: 'Why is CD a tempting wrong answer, and what is right?',
    answer: 'The obtuse angle ∠4 touches CD, so CD looks like its leg. But the longer leg is the one opposite the larger angle: AB (3.5 against 2.8 here).',
  }, async (ctx) => {
    ctx.say();
    const N = FIG.NE, ne = S.ne, sc = ctx.scene;
    await ctx.play(S.opts.hide());
    const off = ctx.narrow ? [-1.3, -1.5] : [-0.9, -0.95];
    S.ytLink = FIG.link(sc, () => [N.C[0] + off[0], N.C[1] + off[1]], () => [N.A[0] + 0.12, (N.A[1] + N.B[1]) / 2], { bow: 0.15 });
    await ctx.play(ne.ang[4].flash());
    await ctx.play(S.ytLink.show());
    const ro = (S.roY = readout(ctx, [
      { id: 'ab', tex: col(K.gold, 'AB'), value: N.AB, dp: 1, color: K.gold },
      { id: 'cd', tex: col(K.teal, 'CD'), value: N.CD, dp: 1, color: K.teal },
    ]));
    await ctx.play(AnimGroup([cam(ctx, FIG.NE_BOX, ro.inset(), 0.6), ro.show()]));
    await ctx.play(E.ShowPassingFlash(ne.ab, { color: K.gold, runTime: 0.9 }));
    await ctx.play(ro.flash('ab'));
  });

  // ================================================================== back to Saccheri (hook resolved)
  const RES_SAY = {
    equal: 'Yes. Without the Parallel Postulate we proved that $\\angle C$ and $\\angle D$ are equal, but not that they are right angles.',
    right: 'Not without help: proving them right angles took the parallelogram, so parallels. Without the Parallel Postulate, we proved them equal.',
    nothing: 'Something can be proved with no parallels at all: $\\angle C$ and $\\angle D$ are equal. That they are right angles took parallels.',
  };
  beat('resolve', {
    learn: RES_SAY.equal,
    teach: 'Without parallels: $\\measuredangle C = \\measuredangle D$, not right.',
    ask: 'Back to the opening question: without the Parallel Postulate, what can be proved about ∠C and ∠D?',
    answer: 'That they are equal (the Saccheri Summit Angles Theorem). That they are right angles needs the Parallel Postulate.',
  }, async (ctx) => {
    ctx.tint([...TINT_YT.map(([p]) => [p, null]), ...TINT_MAIN]);
    const g = S.hookGuess;
    ctx.say(RES_SAY[g] || RES_SAY.equal, 'Without parallels: $\\measuredangle C = \\measuredangle D$, not right.');
    await wipe(ctx);
    S.tall = false;
    S.q = makeQuad(ctx, FIG.LEG, FIG.LEG);
    S.mD = markD(); S.mC = markC();
    const w = (S.opts = options(ctx, HOOK_OPTS));
    w.setDraft(g); w.lock();
    camNow(ctx, box(), { bottom: w.inset().bottom });
    await ctx.play(S.q.show({ runTime: 0.8 }));
    S.tD = FIG.arcTick(S.mD); S.tC = FIG.arcTick(S.mC);
    await ctx.play(AnimGroup([Create(S.tD, { runTime: 0.4 }), Create(S.tC, { runTime: 0.4 })]));
    await ctx.play(w.show());
    await ctx.play(w.reveal('equal'));
  });

  beat('three', {
    learn: 'So three cases are still open: the summit angles could be right, acute or obtuse. Saccheri set out to rule out acute and obtuse.',
    teach: 'Right, acute or obtuse?',
    ask: 'Without the Parallel Postulate, what could a Saccheri quadrilateral’s summit angles be?',
    answer: 'Right, acute or obtuse: so far nothing rules any of them out. Saccheri hoped to rule out acute and obtuse, which would prove the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.tD, S.tC], 0.3)]));
    // the summit is still a segment: the bend only pictures the angles, and a gray note at the top says so
    S.bent = note(ctx, 'the summit is bent only to picture the angles');
    await ctx.play(cam(ctx, box(), topIns(ctx), 0.6));
    const word = (s) => FIG.word(ctx, () => q.summit.at(0.5)(), s, 90, { gap: 12, size: n ? 15 : 17 });
    S.wA = word('acute?');
    await ctx.play(q.to({ bow: 0.08 }, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Write(S.wA, { runTime: 0.4 }), FadeIn(S.bent, { runTime: 0.5 })]));
    await ctx.wait(0.5);
    await ctx.play(fadeOf(S.wA, 0.3));
    S.wO = word('obtuse?');
    await ctx.play(q.to({ bow: -0.08 }, { runTime: 1.6 }));
    await ctx.play(Write(S.wO, { runTime: 0.4 }));
    await ctx.wait(0.5);
    await ctx.play(AnimGroup([fadeOf([S.wO, S.bent], 0.3), q.to({ bow: 0 }, { runTime: 1 })]));
    await ctx.play(q.hide());
    S.cases = FIG.cases(ctx);
    await ctx.play(cam(ctx, FIG.casesBox(ctx), null, 0.6));
    await ctx.play(S.cases.show());
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A Saccheri quadrilateral has a base AB and equal legs AD and BC, both perpendicular to it.',
    'Without the Parallel Postulate: its summit angles are equal, and the segment joining the midpoints of base and summit is perpendicular to both.',
    'Unequal legs go with unequal summit angles, and back: the larger summit angle sits opposite the longer leg.',
    'Only the Parallel Postulate makes the summit angles right angles.',
  ];
  beat('takeaway', {
    learn: 'Keep these: what a Saccheri quadrilateral is, the four facts about it that need no Parallel Postulate, and the one fact that does.',
    teach: 'Takeaway: what to keep.',
    ask: 'What should you keep from this lesson?',
    answer: 'A Saccheri quadrilateral has equal legs perpendicular to its base. Without the Parallel Postulate its summit angles are equal, its midline is perpendicular to base and summit, and the larger summit angle is opposite the longer leg (both ways). Only the Parallel Postulate makes the summit angles right.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: Saccheri ruled out the obtuse case, but not the acute one. His book lay forgotten until 1889; that case grew into a new geometry.',
    teach: 'Next: Lobachevsky and Riemann.',
    ask: 'What happened to Saccheri’s three cases, and to his book?',
    answer: 'He reached a contradiction from the obtuse case, but not from the acute one. His book was forgotten until 1889; by then Lobachevsky and Riemann had found non-Euclidean geometries on their own.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.cases = FIG.cases(ctx);
    camNow(ctx, FIG.casesBox(ctx));
    await ctx.play(S.cases.show());
    const C = FIG.CASES, ob = S.cases.at[2], ac = S.cases.at[1], x = ob.x;
    S.strike = Line([x - 1.4, ob.y - 0.2], [x + 1.4, ob.y + C.leg + 0.3], { stroke: K.muted, width: 3, z: 12 });
    await ctx.play(Create(S.strike, { runTime: 0.6 }));
    S.q2 = FIG.word(ctx, [ac.x, ac.y + C.leg], '?', 90, ctx.narrow ? { gap: 3, size: 20 } : { gap: 14, size: 26 });
    await ctx.play(Write(S.q2, { runTime: 0.5 }));
  });

  root.LESSON = { title: 'The Saccheri Quadrilateral', beats, tint: TINT_MAIN };
})(window);
