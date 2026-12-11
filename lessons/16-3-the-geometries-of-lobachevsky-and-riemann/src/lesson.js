// "The Geometries of Lobachevsky and Riemann": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every
// beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats
// reuse; the first real beat (posts) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: gold the base of a Saccheri quadrilateral (AB; FH and DE, half of it, in the midsegment proof; the
// midsegments LN, NE, EL in the your-turn, where no base is on stage); pink its summit (DC; BC in the midsegment proof);
// lavender its summit angles; teal the equal segments AG, BF and CH of the midsegment proof. Legs, points, names and right-angle
// marks white; helpers, notes and back curves gray. The learner's guess yellow, the truth blue; green and red only mean right
// and wrong.
(function (root) {
  const { Line, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, ll = CH16.ll;
  const TEAL = '#5CD0B3';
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
  // the quantities in an equation line keep their figure colors: gold the base (AB, FH, DE, the midsegments), pink the summit (DC, BC)
  const gd = (s) => col(K.gold, s), pk = (s) => col(K.pink, s);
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
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 300, place: ctx.narrow ? 'top' : 'right' }, o));
  const recolor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().filter(Boolean).map((m) => E.Transform(m, { stroke: color }, { runTime })));

  // ---------------------------------------------------------------- tints: each set colors the symbols of one figure
  const TQ = [['AB', K.gold], ['DC', K.pink]];                       // the Saccheri quadrilateral ABCD (and the posts at the end)
  const TMID = [['DE', K.gold], ['BC', K.pink]];                     // the midsegment figure (FH joins in th2-sacch, once it is gold)
  const TFH = [['FH', K.gold]];
  const TLEG = [['AG', TEAL], ['BF', TEAL], ['CH', TEAL]];            // its equal segments, from th2-cong on
  const TYT = [['LN', K.gold], ['NE', K.gold], ['EL', K.gold]];      // the midsegments of △BRI
  const off = (set) => set.map(([p]) => [p, null]);
  const tintOnly = (ctx, ...sets) => { ctx.tint([...off([...TQ, ...TMID, ...TFH, ...TLEG, ...TYT]), ...sets.flat()]); };

  // ---------------------------------------------------------------- the Saccheri quadrilateral ABCD
  const QCOL = { base: K.gold, summit: K.pink, angleD: K.lav, angleC: K.lav };
  const makeQuad = (ctx, bow = 0) => { const at = FIG.quadAt(ctx); return CH16.quad(ctx.scene, { A: at.A, B: at.B, hA: FIG.LEG, hB: FIG.LEG, bow, colors: QCOL, legTicks: 'auto' }); };
  // the summit angles as lavender arcs, never as squares, each with one equal-tick
  const markSummit = () => {
    S.mD = S.q.mark('D', { color: K.lav, radius: 34, right: false });
    S.mC = S.q.mark('C', { color: K.lav, radius: 34, right: false });
    S.tD = FIG.arcTick(S.mD, { color: K.lav }); S.tC = FIG.arcTick(S.mC, { color: K.lav });
  };
  // a gray word inside a summit angle
  const angleWord = (ctx, arc, s) => FIG.halo(new Label(`\\text{${s}}`, { at: () => arc.mid(2.3), size: ctx.narrow ? 14 : 16, color: K.muted, z: 22 }));

  // ================================================================== the houses on slanted posts (hook)
  const NOTE = { wide: 'Standing in for a cartoon of houses on slanted posts', narrow: 'Standing in for a cartoon of houses on posts' };
  const makeNote = (ctx) => T(ctx.narrow ? NOTE.narrow : NOTE.wide, topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
  beat('posts', {
    learn: 'In a cartoon, houses stand on four posts that lean in toward each other, so each pair stands wider apart at the ground than at the floor.',
    teach: 'Houses on slanted posts.',
    ask: 'How do the posts under the cartoon houses stand?',
    answer: 'They lean in toward each other: each pair of posts is farther apart at the ground than at the floor of the house.',
  }, async (ctx) => {
    reset();
    ctx.say();
    S.post = { t: 0 };
    S.house = FIG.posts(ctx, S.post);
    S.note = makeNote(ctx);
    camNow(ctx, FIG.POSTS_BOX, topIns(ctx));
    await ctx.play(FadeIn(S.note, { runTime: 0.5 }));
    await ctx.play(S.house.show());
  });

  const POST_OPTS = [{ id: 'never', text: 'No, never' }, { id: 'always', text: 'Yes, always' }, { id: 'depends', text: 'It depends on the geometry' }];
  beat('posts-q', {
    learn: 'Keep $AD = BC$ and $AB < DC$. Could the posts still stand perpendicular to the floor AB? Tap a box below; we’ll return to it.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Keeping AD = BC and AB < DC, could the posts still stand perpendicular to the floor AB?',
    answer: 'Held until the end: it depends on the geometry. Upright posts would make ABCD a Saccheri quadrilateral with base AB, and its summit DC is longer than AB only in Lobachevskian geometry.',
  }, async (ctx) => {
    ctx.say();
    const h = S.house, w = (S.opts = options(ctx, POST_OPTS));
    await ctx.play(cam(ctx, FIG.POSTS_BOX, ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(recolor(h.houseMobs, K.muted, 0.6));
    S.ticks = [h.tickAD, h.tickBC];
    await ctx.play(AnimGroup(S.ticks.map((t) => t.show())));
    S.less = FIG.halo(new Label('AB < DC', { at: [0, -1.8], dy: 22 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 22 }));
    await ctx.play(Write(S.less, { runTime: 0.5 }));
    await ctx.play(w.show());
    S.postGuess = await ctx.ask(w, { default: 'depends' });
    ctx.say('Your guess is saved. Posts perpendicular to AB would make ABCD a Saccheri quadrilateral. So what do we know about those?', 'Guess saved; we return at the end.');
    // the question pictured, not answered: gray dashed upright posts from A and B, beside the slanted ones
    await ctx.play(AnimGroup([Indicate(h.ad, { scale: 1.05, runTime: 0.8 }), Indicate(h.bc, { scale: 1.05, runTime: 0.8 })]));
    const P = FIG.POSTS;
    S.upright = [Line(P.A, P.Dup, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 }), Line(P.B, P.Cup, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 })];
    await ctx.play(AnimGroup(S.upright.map((m) => Create(m, { runTime: 1.2 }))));
    await ctx.wait(1);
  });

  // ================================================================== Saccheri's three cases
  const THM_SA = { name: 'Saccheri Summit Angles Theorem', text: 'In a Saccheri quadrilateral, the two summit angles are equal.' };
  beat('recall', {
    learn: 'Recall: a Saccheri quadrilateral has equal legs AD and BC, both perpendicular to the base AB, and equal summit angles.',
    teach: 'Recall: the summit angles are equal.',
    ask: 'What is a Saccheri quadrilateral, and what is known about its summit angles?',
    answer: 'A quadrilateral with equal legs AD and BC, both perpendicular to the base AB. Its summit angles ∠D and ∠C are equal (Saccheri Summit Angles Theorem), proved without the Parallel Postulate.',
  }, async (ctx) => {
    tintOnly(ctx, TQ);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.house.mobs, S.note, S.less, S.upright, S.ticks.map((t) => t.mobs)], 0.6)]));
    ctx.scene.remove(...ctx.scene.mobs.slice());
    S.q = makeQuad(ctx, 0);
    markSummit();
    const { card } = newCard(ctx, THM_SA);
    camNow(ctx, FIG.box(ctx), card.inset());
    await ctx.play(S.q.show({ runTime: 1, lag: 0.3 }));
    await ctx.play(AnimGroup([Create(S.tD, { runTime: 0.4 }), Create(S.tC, { runTime: 0.4 })]));
    await ctx.play(card.show());
  });

  beat('three-cases', {
    learn: 'Equal, but how big? Right angles, as in a rectangle? Acute? Obtuse? Without the Parallel Postulate, all three are still possible.',
    teach: 'Right, acute or obtuse?',
    ask: 'Without the Parallel Postulate, what could a Saccheri quadrilateral’s summit angles be?',
    answer: 'Right, acute or obtuse: nothing proved without the Parallel Postulate rules any of them out.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, n = ctx.narrow;
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, FIG.box(ctx), null, 0.6));
    const word = (s) => FIG.word(ctx, () => q.summit.at(0.5)(), s, 90, { gap: 12, size: n ? 15 : 17 });
    S.wA = word('acute?');
    await ctx.play(q.to({ bow: FIG.BOW }, { runTime: 1.2 }));
    await ctx.play(Write(S.wA, { runTime: 0.4 }));
    await ctx.wait(0.4);
    await ctx.play(fadeOf(S.wA, 0.3));
    S.wO = word('obtuse?');
    await ctx.play(q.to({ bow: -FIG.BOW }, { runTime: 1.6 }));
    await ctx.play(Write(S.wO, { runTime: 0.4 }));
    await ctx.wait(0.4);
    await ctx.play(fadeOf(S.wO, 0.3));
    S.wR = word('right?');
    await ctx.play(q.to({ bow: 0 }, { runTime: 1 }));
    await ctx.play(Write(S.wR, { runTime: 0.4 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([q.hide(), fadeOf([S.wR, S.tD, S.tC], 0.4)]));
    S.cases = FIG.cases(ctx);
    await ctx.play(cam(ctx, FIG.casesBox(ctx), null, 0.6));
    await ctx.play(S.cases.show());
  });

  beat('plan', {
    learn: 'Saccheri’s plan: show acute and obtuse each lead to a contradiction. Then right angles, and the Parallel Postulate, follow.',
    teach: 'His plan: rule out acute and obtuse.',
    ask: 'How did Saccheri plan to prove the Parallel Postulate from the three cases?',
    answer: 'By Indirect Proof: show that acute summit angles and obtuse summit angles each lead to a contradiction. Then they must be right angles, and from that the Parallel Postulate can be proved.',
  }, async (ctx) => {
    ctx.say();
    S.notes = [S.cases.note(1, 'contradiction?'), S.cases.note(2, 'contradiction?')];
    // the two cases he meant to knock out flash, each as its note writes under it
    for (const k of [1, 2]) await ctx.play(AnimGroup([S.cases.quads[k].flash(), Write(S.notes[k - 1], { runTime: 0.8 })]));
    await ctx.wait(0.5);
  });

  const WHICH_OPTS = [{ id: 'obtuse', text: 'Obtuse' }, { id: 'acute', text: 'Acute' }, { id: 'both', text: 'Both of them' }];
  const WHICH_SAY = {
    obtuse: 'Yes. Assuming obtuse summit angles, he reached a contradiction. The acute case was far harder: no contradiction ever came.',
    acute: 'The acute case never gave him a contradiction, however hard he pushed. It was the obtuse case that broke down.',
    both: 'Only the obtuse case broke down. From the acute case, no contradiction ever came.',
  };
  beat('which-q', {
    learn: 'The last lesson told how it went: one case did give Saccheri a contradiction. Which one? Tap one of the three boxes below.',
    teach: 'Tap Obtuse, Acute or Both of them below.',
    ask: 'From which case did Saccheri reach a contradiction?',
    answer: 'The obtuse case. The acute case was far harder: no contradiction ever came from it.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, WHICH_OPTS));
    await ctx.play(cam(ctx, FIG.casesBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'obtuse' });
    ctx.say(WHICH_SAY[g] || WHICH_SAY.obtuse, 'Obtuse broke down; acute held up.');
    S.strike = S.cases.strike(2);
    await ctx.play(Create(S.strike, { runTime: 0.6 }));
    await ctx.play(AnimGroup([fadeOf(S.notes[1], 0.3), Indicate(S.notes[0], { scale: 1.15, runTime: 0.8 })]));
    await ctx.play(w.reveal('obtuse'));
  });

  beat('acute-ok', {
    learn: 'Much later, Gauss, Bolyai and Lobachevsky each saw that the acute case never breaks: it starts *Lobachevskian geometry*.',
    teach: 'Acute never broke down.',
    ask: 'What became of the acute case?',
    answer: 'It never led to a contradiction. Gauss, Bolyai and Lobachevsky each saw, independently, that it begins a consistent non-Euclidean geometry, called Lobachevskian geometry.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.cases.mobs, S.notes, S.strike], 0.5)]));
    ctx.scene.remove(...ctx.scene.mobs.slice());
    S.q = makeQuad(ctx, FIG.BOW);
    markSummit();
    S.who = FIG.word(ctx, [0, FIG.quadAt(ctx).A[1]], 'Gauss, Bolyai, Lobachevsky', 270, { gap: 16, size: ctx.narrow ? 14 : 16 });
    camNow(ctx, FIG.box(ctx));
    await ctx.play(S.q.show({ runTime: 1, lag: 0.3 }));
    await ctx.play(AnimGroup([Create(S.tD, { runTime: 0.4 }), Create(S.tC, { runTime: 0.4 })]));
    await ctx.play(Write(S.who, { runTime: 0.8 }));
  });

  const LOB_POST = { name: 'Lobachevskian Postulate', text: 'In a Saccheri quadrilateral, both summit angles are acute.' };
  beat('postulate', {
    learn: 'Its starting rule is the *Lobachevskian Postulate*: the summit angles are acute. Only the Parallel Postulate is replaced; the rest still holds.',
    teach: 'The Lobachevskian Postulate.',
    ask: 'What is the Lobachevskian Postulate, and what does it replace?',
    answer: 'In a Saccheri quadrilateral, both summit angles are acute. It replaces the Parallel Postulate; every other postulate, and every theorem proved without the Parallel Postulate, still holds.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf(S.who, 0.4));
    S.acute = [angleWord(ctx, S.mD, 'acute'), angleWord(ctx, S.mC, 'acute')];
    await ctx.play(AnimGroup(S.acute.map((m) => Write(m, { runTime: 0.5 }))));
    const { card } = newCard(ctx, LOB_POST);
    await ctx.play(cam(ctx, FIG.box(ctx), card.inset(), 0.6));
    await ctx.play(card.show());
  });

  beat('confess', {
    learn: 'I have to confess: this drawing cheats. DC is really straight; flat paper is Euclidean, so only a bend can show acute angles.',
    teach: 'Confession: the bend is only a drawing.',
    ask: 'Why is the summit drawn bent, when it is really a segment?',
    answer: 'Flat paper obeys Euclidean geometry, where a Saccheri quadrilateral’s summit angles are right. To picture acute summit angles we bend the summit; the bend is only a drawing.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, FIG.box(ctx), null, 0.6));
    await ctx.play(S.q.summit.flash());
    S.chord = FIG.seg(S.q.p('D'), S.q.p('C'), { color: K.muted, width: 1.5, dash: '6 5', z: 4 });
    await ctx.play(Create(S.chord, { runTime: 0.8 }));
    await ctx.play(S.q.summit.flash());
  });

  // ================================================================== the Lobachevskian Summit Theorem
  const TH1_OPTS = [{ id: 'longer', text: 'DC is longer' }, { id: 'equal', text: 'They are equal' }, { id: 'shorter', text: 'DC is shorter' }];
  const TH1_SAY = {
    longer: 'Yes, and it can be proved. Let’s see how the acute summit angles force DC to be longer than AB.',
    equal: 'Equal holds in Euclidean geometry, where the angles are right. With acute summit angles, DC turns out longer. Let’s prove it.',
    shorter: 'Shorter goes with obtuse summit angles. With acute ones, DC turns out longer. Let’s prove it.',
  };
  beat('th1-q', {
    learn: 'In Lobachevskian geometry, how does the summit DC compare with the base AB? Tap one of the three boxes below.',
    teach: 'Tap longer, equal or shorter.',
    ask: 'In Lobachevskian geometry, how does the summit DC of a Saccheri quadrilateral compare with its base AB?',
    answer: 'DC is longer than AB. In Euclidean geometry they are equal; acute summit angles make the summit longer.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, TH1_OPTS));
    await ctx.play(AnimGroup([fadeOf([S.chord, S.acute], 0.4), cam(ctx, FIG.box(ctx), { bottom: w.inset().bottom }, 0.6)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'longer' });
    ctx.say(TH1_SAY[g] || TH1_SAY.longer, 'Claim: the summit is longer.');
    await ctx.play(AnimGroup([S.q.summit.flash(), E.ShowPassingFlash(S.q.side('AB'), { color: K.gold, runTime: 0.9 })]));
    await ctx.play(w.reveal('longer'));
  });

  const THM_USA = { name: 'Unequal Summit Angles Theorem', text: 'If a biperpendicular quadrilateral has unequal summit angles, its legs are unequal too, with the longer leg opposite the larger angle.' };
  beat('th1-need', {
    learn: 'The Unequal Summit Angles Theorem compares legs when summit angles differ. DC and AB aren’t legs, and our angles are equal.',
    teach: 'It compares legs; needs unequal angles.',
    ask: 'Why can’t the Unequal Summit Angles Theorem be used on ABCD itself?',
    answer: 'It compares the legs of a biperpendicular quadrilateral whose summit angles are unequal. But DC and AB are not legs of ABCD (they are its summit and base), and ABCD’s summit angles are equal. We need a quadrilateral whose legs are tied to DC and AB, with unequal summit angles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const { card } = newCard(ctx, THM_USA);
    await ctx.play(cam(ctx, FIG.box(ctx), card.inset(), 0.6));
    await ctx.play(card.show());
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([S.mD.flash(), S.mC.flash()]));
  });

  beat('th1-idea', {
    learn: 'Mark the midpoints M of AB and N of DC. MN ⊥ both (Saccheri Midline Theorem), so CNMB is biperpendicular, base MN.',
    teach: 'Midpoints M and N; cut along MN.',
    ask: 'Why is the right half CNMB a biperpendicular quadrilateral?',
    answer: 'M and N are the midpoints of AB and DC; by the Saccheri Midline Theorem MN is perpendicular to both. So NC and MB are both perpendicular to MN: CNMB is biperpendicular, with base MN.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { M, N } = q.mid();
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, FIG.box(ctx), null, 0.6));
    S.M = q.point('M', M, { name: 'M', labelDir: 270 });
    S.N = q.point('N', N, { name: 'N', labelDir: 90 });
    await ctx.play(AnimGroup([S.M.show(), S.N.show()]));
    S.mn = q.midline({ color: K.text });
    await ctx.play(S.mn.show({ runTime: 0.8 }));
    await ctx.play(q.shade(K.text, { half: 'right', opacity: 0.12 }));
  });

  beat('th1-why', {
    learn: 'Why this half? Its legs NC and MB are halves of DC and AB, and its summit angles $\\angle C$ and $\\angle B$ are unequal.',
    teach: 'Half legs, unequal angles.',
    ask: 'Why does the half CNMB fix both problems?',
    answer: 'Its legs NC and MB are halves of DC and AB, so comparing them compares DC and AB. And its summit angles are unequal: ∠C is acute (a summit angle of ABCD), ∠B is right (a base angle of ABCD).',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { M, N } = q.mid();
    const legs = [FIG.seg(N, q.p('C'), { color: K.text, width: 3, z: 7 }), FIG.seg(M, q.p('B'), { color: K.text, width: 3, z: 7 })];
    await ctx.play(AnimGroup(legs.map((l) => E.ShowPassingFlash(l, { color: K.text, runTime: 0.9 }))));
    await ctx.play(AnimGroup([q.summit.flash(), E.ShowPassingFlash(q.side('AB'), { color: K.gold, runTime: 0.9 })]));
    await ctx.play(AnimGroup([q.mark('B').flash(), S.mC.flash()]));
  });

  // a point a little inside the angle at a corner of the quadrilateral (the start of a gray link to the opposite leg)
  const inside = (v, dx, dy) => () => { const p = S.q.p(v)(); return [p[0] + dx, p[1] + dy]; };
  beat('th1-angles', {
    learn: 'In CNMB, $\\angle C$ is acute and $\\angle B$ is right: ${\\measuredangle B > \\measuredangle C}$. So $NC > MB$, by the Unequal Summit Angles Theorem.',
    teach: '${\\measuredangle B > \\measuredangle C}$, so $NC > MB$.',
    ask: 'In CNMB, which leg is longer, and why?',
    answer: 'NC. Its summit angle at B is right and at C acute, so ∡B > ∡C, and by the Unequal Summit Angles Theorem the leg opposite the larger angle ∠B, which is NC, is longer: NC > MB.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, { N } = q.mid();
    S.link = FIG.link(ctx.scene, inside('B', -0.45, 0.45), FIG.mid(N, q.p('C')), { bow: -0.25 });
    await ctx.play(q.mark('B').flash());
    await ctx.play(S.link.show());
    S.nc = FIG.seg(N, q.p('C'), { color: K.text, width: 3, z: 7 });
    await ctx.play(E.ShowPassingFlash(S.nc, { color: K.text, runTime: 0.9 }));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, FIG.box(ctx), eq.inset(), 0.6));
    await ctx.play(eq.add('NC > MB', { id: 'l' }).anim);
  });

  beat('th1-half', {
    learn: 'N and M are midpoints, so NC is half of DC, and MB is half of AB. Put the halves in: $\\tfrac12 DC > \\tfrac12 AB$.',
    teach: '$\\tfrac12 DC > \\tfrac12 AB$.',
    ask: 'Why does NC > MB give ½DC > ½AB?',
    answer: 'N is the midpoint of DC, so NC = ½DC; M is the midpoint of AB, so MB = ½AB. Substituting gives ½DC > ½AB.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, sc = ctx.scene, { M, N } = q.mid(), eq = S.eqs;
    await ctx.play(fadeOf(S.link.mobs, 0.3));
    const A = q.p('A'), B = q.p('B'), sm = q.summit;
    S.halves = [CH5.ticks(sc, A, M, 2, { color: K.text }), CH5.ticks(sc, M, B, 2, { color: K.text }),
      CH5.ticks(sc, sm.at(0.24), sm.at(0.26), 3, { color: K.text }), CH5.ticks(sc, sm.at(0.74), sm.at(0.76), 3, { color: K.text })];
    await ctx.play(AnimGroup(S.halves.map((t) => t.show())));
    const nt = eq.note(`NC = \\tfrac12 ${pk('DC')}, \\;\\; MB = \\tfrac12 ${gd('AB')}`, { id: 'n1', near: 'l' });
    await ctx.play(nt.anim);
    await ctx.play(eq.replace('l', `\\tfrac12 ${pk('DC')} > \\tfrac12 ${gd('AB')}`, { extra: [nt.label], key: [['NC', null], ['MB', null]], runTime: 1.2 }));
  });

  const THM_L1 = { name: 'Lobachevskian Summit Theorem', text: 'In Lobachevskian geometry, a Saccheri quadrilateral’s summit is longer than its base.' };
  beat('th1-done', {
    learn: 'Double both sides: $DC > AB$. This is the *Lobachevskian Summit Theorem*: the summit is longer than the base.',
    teach: '$DC > AB$: the summit is longer.',
    ask: 'What does the Lobachevskian Summit Theorem say?',
    answer: 'In Lobachevskian geometry, a Saccheri quadrilateral’s summit is longer than its base: doubling ½DC > ½AB gives DC > AB.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, eq = S.eqs;
    await ctx.play(eq.remove('n1'));
    await ctx.play(eq.replace('l', `${pk('DC')} > ${gd('AB')}`, { runTime: 1.2 }));
    await ctx.play(AnimGroup([q.shade(null), fadeOf(S.halves.map((t) => t.mobs), 0.4), S.mn.hide(), S.M.hide(), S.N.hide()]));
    await ctx.play(AnimGroup([q.summit.flash(), E.ShowPassingFlash(q.side('AB'), { color: K.gold, runTime: 0.9 })]));
    const { card } = newCard(ctx, THM_L1);
    await ctx.play(cam(ctx, FIG.box(ctx), ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
  });

  // ================================================================== the Lobachevskian Midsegment Theorem
  // the figure draws no names and no ticks of its own: the lesson places them, so D and E sit above line FH, clear of the slanted
  // sides, and the midpoint ticks of AB and AC can leave before the ticks of DF = DG and EH = EG arrive
  const MID_HEAD = { A: 90, B: 225, C: 315, D: 118, E: 62, G: 270, F: 135, H: 45 };
  const makeMid = (ctx) => {
    const MF = FIG.midAt(ctx);
    const m = CH16.midfig(ctx.scene, { A: MF.A, B: MF.B, C: MF.C, bow: MF.bow, names: false, ticks: { AD: 0, AE: 0, DF: 0, EH: 0 }, colors: { de: K.gold, bc: K.pink, fh: K.gold } });
    const P = (id) => m.p(id), sc = ctx.scene;
    S.mNames = {};
    for (const id of Object.keys(MID_HEAD)) S.mNames[id] = FIG.name(ctx, P(id), id, MID_HEAD[id], { gap: 8 });
    // a point t of the way from p to q: the ticks on DF and EH sit a little nearer D and E, clear of the right angles at F and H
    const at = (p, q, t) => () => { const a = p(), b = q(); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    S.tMid = [[P('A'), P('D'), 1], [P('D'), P('B'), 1], [P('A'), P('E'), 2], [P('E'), P('C'), 2]].map(([p, q, k]) => CH5.ticks(sc, p, q, k, { color: K.text }));
    S.tEnds = [[P('D'), at(P('D'), P('F'), 0.84), 1], [P('D'), P('G'), 1], [P('G'), P('E'), 2], [P('E'), at(P('E'), P('H'), 0.84), 2]].map(([p, q, k]) => CH5.ticks(sc, p, q, k, { color: K.text }));
    return m;
  };
  // a stage of the figure, then the names it brings
  const stageOf = (m, name, ids, runTime = 0.8) => Succession([m.stage(name, { runTime }), AnimGroup(ids.map((i) => Write(S.mNames[i], { runTime: 0.4 })))]);
  const TH2_OPTS = [{ id: 'less', text: '\\text{Less than } \\tfrac12 BC', tex: true }, { id: 'half', text: '\\text{Exactly } \\tfrac12 BC', tex: true }, { id: 'more', text: '\\text{More than } \\tfrac12 BC', tex: true }];
  const TH2_SAY = {
    less: 'Yes. The Midsegment Theorem was proved with a parallelogram, so with parallels. Here DE comes out shorter. Let’s see why.',
    half: 'That is the Midsegment Theorem, proved with a parallelogram, so with parallels. Here DE comes out shorter.',
    more: 'It goes the other way: DE comes out shorter than half of BC. Let’s see why.',
  };
  beat('th2-q', {
    learn: 'D, E are the midpoints of AB, AC. In Euclidean geometry, the midsegment DE is half of BC. In Lobachevskian geometry? Tap a box below.',
    teach: 'Tap less, exactly or more.',
    ask: 'In Lobachevskian geometry, how does the midsegment DE of △ABC compare with half of BC?',
    answer: 'DE is less than ½BC. The Midsegment Theorem (DE = ½BC) was proved with a parallelogram, which needs the Parallel Postulate.',
  }, async (ctx) => {
    await wipe(ctx);
    tintOnly(ctx, TMID);
    ctx.say();
    const m = (S.mf = makeMid(ctx));
    const w = (S.opts = options(ctx, TH2_OPTS));
    camNow(ctx, FIG.midBox(ctx), { bottom: w.inset().bottom });
    await ctx.play(stageOf(m, 'tri', ['A', 'B', 'C'], 0.9));
    await ctx.play(stageOf(m, 'mid', ['D', 'E']));
    await ctx.play(AnimGroup(S.tMid.map((t) => t.show())));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'less' });
    ctx.say(TH2_SAY[g] || TH2_SAY.less, 'Claim: $DE < \\tfrac12 BC$.');
    await ctx.play(AnimGroup([m.flash(['DE']), m.bc.flash()]));
    await ctx.play(w.reveal('less'));
  });

  beat('th2-idea', {
    learn: 'Our new tool for comparing lengths is the Lobachevskian Summit Theorem. What if BC were the summit, on a base twice DE?',
    teach: 'Idea: BC as a summit, on a base twice DE.',
    ask: 'How could the Lobachevskian Summit Theorem compare DE with BC?',
    answer: 'Build a Saccheri quadrilateral with summit BC and a base exactly twice DE; the theorem then says BC is longer than that base, 2DE.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    await ctx.play(cam(ctx, FIG.midBox(ctx), null, 0.6));
    const m = S.mf, B = m.p('B')(), C = m.p('C')(), y = m.p('D')()[1];
    S.ghost = E.Poly([B, [B[0], y], [C[0], y], C], { closed: false, stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    await ctx.play(Create(S.ghost, { runTime: 1.2 }));
    await ctx.wait(0.6);
    await ctx.play(fadeOf(S.ghost, 0.6));
  });

  beat('th2-build', {
    learn: 'Drop AG ⊥ line DE, meeting it at G. We’ll copy this right angle to two new points on the line, F and H.',
    teach: 'Drop AG ⊥ line DE.',
    ask: 'Why drop a perpendicular from A to line DE?',
    answer: 'G is the foot of the perpendicular from A to line DE. Its right angle is what congruent triangles will copy to F and H, so that BF and CH stand perpendicular to line DE.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf;
    // the midpoints have done their work: their ticks leave, so only the ticks of the next step remain
    await ctx.play(AnimGroup(S.tMid.map((t) => t.hide())));
    await ctx.play(stageOf(m, 'foot', ['G']));
    await ctx.play(AnimGroup([m.flash(['G']), Indicate(S.mNames.G, { scale: 1.3, runTime: 0.8 })]));
  });

  beat('th2-ends', {
    learn: 'Mark F and H on line DE with DF = DG and EH = EG, so FH will be twice DE. Then draw BF and CH.',
    teach: 'Mark F and H; draw BF and CH.',
    ask: 'How are F and H chosen, and why?',
    answer: 'F and H lie on line DE with DF = DG and EH = EG, so that FH = 2DE. BF and CH then close a quadrilateral on the summit BC.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf;
    await ctx.play(stageOf(m, 'ends', ['F', 'H']));
    await ctx.play(AnimGroup(S.tEnds.map((t) => t.show())));
    await ctx.play(m.stage('legs', { runTime: 0.8 }));
  });

  beat('th2-cong', {
    learn: '△ADG ≅ △BDF by S.A.S.: AD = DB, DG = DF, and the vertical angles at D. Likewise △AEG ≅ △CEH. So $BF = AG = CH$.',
    teach: '$BF = AG = CH$, by S.A.S. twice.',
    ask: 'Why are BF, AG and CH all equal?',
    answer: '△ADG ≅ △BDF by S.A.S. (AD = DB since D is a midpoint, DG = DF as built, and the vertical angles at D), so BF = AG. Likewise △AEG ≅ △CEH, so CH = AG.',
  }, async (ctx) => {
    ctx.tint(TLEG);
    ctx.say();
    const m = S.mf, sc = ctx.scene, P = (id) => m.p(id);
    const pair = async (t1, t2, segs, v, a1, b1, a2, b2) => {
      const s1 = m.tri(t1, { fill: K.text, opacity: 0.14 }), s2 = m.tri(t2, { fill: K.text, opacity: 0.14 });
      await ctx.play(s1.show());
      await ctx.play(s2.show());
      for (const s of segs) await ctx.play(m.flash(s));
      const v1 = AN.arc(sc, P(v), P(a1), P(b1), { rpx: 20, color: K.text, width: 2, right: false, z: 13 });
      const v2 = AN.arc(sc, P(v), P(a2), P(b2), { rpx: 20, color: K.text, width: 2, right: false, z: 13 });
      await ctx.play(AnimGroup([v1.show({ runTime: 0.4 }), v2.show({ runTime: 0.4 })]));
      return [s1, s2, v1, v2];
    };
    S.c1 = await pair(['A', 'D', 'G'], ['B', 'D', 'F'], [['AD', 'DB'], ['DG', 'DF']], 'D', 'A', 'G', 'B', 'F');
    await ctx.play(AnimGroup(S.c1.map((x) => x.hide())));
    S.c2 = await pair(['A', 'E', 'G'], ['C', 'E', 'H'], [['AE', 'EC'], ['EG', 'EH']], 'E', 'A', 'G', 'C', 'H');
    await ctx.play(AnimGroup(S.c2.map((x) => x.hide())));
    const legs = [m.seg('AG'), m.seg('BF'), m.seg('CH')];
    await ctx.play(recolor(legs, TEAL, 0.6));
    for (const s of legs) s.base = TEAL;
    await ctx.play(m.flash(['AG', 'BF', 'CH']));
  });

  beat('th2-sacch', {
    learn: '$\\angle F$ and $\\angle H$ copy the right angle at G. So BFHC is a Saccheri quadrilateral: base FH, summit BC (bent only to picture acute angles).',
    teach: 'BFHC is a Saccheri quadrilateral.',
    ask: 'Why is BFHC a Saccheri quadrilateral, and which sides are its base and summit?',
    answer: '∠F matches ∠G in △BDF ≅ △ADG and ∠H matches ∠G in △CEH ≅ △AEG, so both are right angles: BF and CH are perpendicular to FH, and BF = CH. Its base is FH and its summit BC. Like DC before, BC is drawn bent only to picture acute summit angles on flat paper.',
  }, async (ctx) => {
    ctx.tint(TFH);
    ctx.say();
    const m = S.mf;
    await ctx.play(m.stage('quad', { runTime: 0.8 }));
    S.sB = m.summitAngle('B', { color: K.lav, radius: 30, right: false });
    S.sC = m.summitAngle('C', { color: K.lav, radius: 30, right: false });
    await ctx.play(AnimGroup([S.sB.show({ runTime: 0.5 }), S.sC.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([m.flash(['FH']), m.bc.flash()]));
  });

  beat('th2-bc', {
    learn: 'Like every Saccheri quadrilateral here, it has acute summit angles. So the Lobachevskian Summit Theorem gives $BC > FH$.',
    teach: '$BC > FH$: the summit is longer.',
    ask: 'How do BC and FH compare, and why?',
    answer: 'BC > FH: BC is the summit and FH the base of the Saccheri quadrilateral BFHC, and in Lobachevskian geometry the summit is longer than the base.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf;
    const { card } = newCard(ctx, THM_L1);
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, FIG.midBox(ctx), ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
    await ctx.play(AnimGroup([S.sB.flash(), S.sC.flash()]));
    await ctx.play(eq.add(`${pk('BC')} > ${gd('FH')}`, { id: 'bc' }).anim);
  });

  beat('th2-fh', {
    learn: 'Measure FH in pieces: ${FD + DG + GE + EH}$. Since FD = DG and EH = GE, that is ${DG + DG + GE + GE}$.',
    teach: 'FH in pieces: two DG’s, two GE’s.',
    ask: 'Why is FH = DG + DG + GE + GE?',
    answer: 'F, D, G, E and H lie in that order on one line, so FH = FD + DG + GE + EH; and F and H were placed so that FD = DG and EH = GE.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf, eq = S.eqs;
    await ctx.play(cardAway());
    await ctx.play(cam(ctx, FIG.midBox(ctx), eq.inset(), 0.6));
    await ctx.play(eq.add(`${gd('FH')} = FD + DG + GE + EH`, { id: 'fh' }).anim);
    for (const s of ['FD', 'DG', 'GE', 'EH']) await ctx.play(m.flash([s]));
    const nt = eq.note('FD = DG, \\;\\; EH = GE', { id: 'n2', near: 'fh' });
    await ctx.play(nt.anim);
    await ctx.play(eq.replace('fh', `${gd('FH')} = DG + DG + GE + GE`, { extra: [nt.label], key: [['FD', null], ['EH', null], [null, 'DG'], [null, 'GE']], runTime: 1.2 }));
  });

  beat('th2-sum', {
    learn: 'Two DG’s and two GE’s: $FH = 2DG + 2GE$.',
    teach: '$FH = 2DG + 2GE$.',
    ask: 'How does DG + DG + GE + GE simplify?',
    answer: 'Collect the like terms: two DG’s and two GE’s, so FH = 2DG + 2GE.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('n2'));
    await ctx.play(eq.replace('fh', `${gd('FH')} = 2DG + 2GE`, { runTime: 1.2 }));
  });

  const THM_L2 = { name: 'Lobachevskian Midsegment Theorem', text: 'In Lobachevskian geometry, every midsegment of a triangle is shorter than half of the third side.' };
  beat('th2-de', {
    learn: 'G lies between D and E, so ${DG + GE = DE}$. Two DG’s and two GE’s make two DE’s: ${FH = 2\\,DE}$.',
    teach: '${FH = 2\\,DE}$.',
    ask: 'Why is FH = 2DE?',
    answer: 'FH = 2DG + 2GE = 2(DG + GE), and since G is between D and E, DG + GE = DE. So FH = 2DE.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mf, eq = S.eqs;
    await ctx.play(m.flash(['DE']));
    const nt = eq.note(`DG + GE = ${gd('DE')}`, { id: 'n3', near: 'fh' });
    await ctx.play(nt.anim);
    await ctx.play(eq.replace('fh', `${gd('FH')} = 2${gd('DE')}`, { extra: [nt.label], key: [[null, 'DE']], runTime: 1.2 }));
  });

  beat('th2-chain', {
    learn: 'Chain the two lines: ${BC > FH}$ and ${FH = 2\\,DE}$, so ${BC > 2\\,DE}$.',
    teach: '${BC > 2\\,DE}$.',
    ask: 'How do BC > FH and FH = 2DE combine?',
    answer: 'FH and 2DE are the same length, so 2DE can take the place of FH: BC > 2DE.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('n3'));
    await ctx.play(eq.merge(['bc', 'fh'], `${pk('BC')} > 2${gd('DE')}`, { runTime: 1.2 }));
  });

  beat('th2-done', {
    learn: 'Halve both sides: ${\\tfrac12 BC > DE}$, that is, ${DE < \\tfrac12 BC}$. This is the *Lobachevskian Midsegment Theorem*.',
    teach: '${DE < \\tfrac12 BC}$, in this geometry.',
    ask: 'What does the Lobachevskian Midsegment Theorem say, and how does it follow?',
    answer: 'Halving both sides of BC > 2DE gives ½BC > DE, that is, DE < ½BC. In Lobachevskian geometry every midsegment of a triangle is shorter than half of the third side.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.replace('bc', `\\tfrac12 ${pk('BC')} > ${gd('DE')}`, { runTime: 1.2 }));
    const { card } = newCard(ctx, THM_L2);
    await ctx.play(cam(ctx, FIG.midBox(ctx), ins(eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
  });

  // ================================================================== why these do not contradict each other
  const MID_THM = { name: 'The Midsegment Theorem', text: 'A midsegment of a triangle is parallel to the third side and half as long.' };
  const PP = { name: 'Parallel Postulate', text: 'Through a point not on a line, there is exactly one line parallel to the line.' };
  beat('contradict', {
    learn: 'The new theorems clash only with results built on the Parallel Postulate, like the Midsegment Theorem. So here that postulate fails.',
    teach: 'They clash only with the Parallel Postulate.',
    ask: 'Do the Lobachevskian theorems contradict Euclidean geometry?',
    answer: 'Only the Euclidean theorems that rest on the Parallel Postulate, such as the Midsegment Theorem. So in Lobachevskian geometry the Parallel Postulate, “exactly one parallel”, cannot hold.',
  }, async (ctx) => {
    tintOnly(ctx);
    ctx.say();
    await wipe(ctx);
    const n = ctx.narrow;
    // side by side on a wide stage: each card is 380 px wide (times the UI scale), its center half a card and a 10 px gap off the middle
    const u = ctx.uiScale, cw = 380, dx = (cw / 2 + 10) * u;
    const c1 = (S.c1Card = cardOf(ctx, MID_THM.name, MID_THM.text, n ? { place: 'top' } : { place: 'top', width: cw, offset: { x: -dx, top: 60 * u } }));
    const c2 = (S.c2Card = cardOf(ctx, PP.name, PP.text, n ? { place: 'top', offset: { top: () => c1.inset().top + 24 * u } } : { place: 'top', width: cw, offset: { x: dx, top: 60 * u } }));
    await ctx.play(c1.show());
    await ctx.play(c2.show());
    S.st1 = FIG.strikeWords(ctx, c1, 'half', 'long');
    S.st2 = FIG.strikeWords(ctx, c2, 'exactly', 'one');
    await ctx.play(AnimGroup(S.st1.map((m) => Create(m, { runTime: 0.6 }))));
    await ctx.wait(0.3);
    await ctx.play(c2.flash());
  });

  beat('contradict-more', {
    learn: 'Yet one parallel through a point off a line can be proved without that postulate. So here there is more than one.',
    teach: 'One parallel exists, so more than one.',
    ask: 'Why does Lobachevskian geometry have more than one parallel, rather than none?',
    answer: 'One parallel through a point off a line can be proved to exist without the Parallel Postulate, so it exists here too. The postulate’s “exactly one” fails, so there is more than one.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup(S.st2.map((m) => Create(m, { runTime: 0.6 }))));
  });

  // ================================================================== Riemann and the sphere
  const newSphere = (ctx, view = FIG.VIEW) => { if (S.sp) S.sp.destroy(); S.sp = CH16.sphere(ctx.scene, { R: FIG.R, yaw: view.yaw, pitch: view.pitch }); return S.sp; };
  const uid = (base) => `${base}-${(S.n = (S.n || 0) + 1)}`;
  const Z = [0, 0, 1];
  beat('riemann', {
    learn: 'Recall sphere geometry, where lines are great circles. However a line through P turns, it crosses $\\ell$: a sphere has no parallels at all.',
    teach: 'On a sphere: no parallels at all.',
    ask: 'In sphere geometry, how many lines through a point P not on ℓ are parallel to ℓ?',
    answer: 'None: every line (great circle) through P crosses ℓ.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const sp = newSphere(ctx);
    camNow(ctx, FIG.SPHERE_BOX);
    S.l = sp.great(uid('l'), Z, { color: K.text, width: 2.5 });
    S.lName = sp.label(uid('ln'), ll(0, -75), '\\ell', { size: 22, dir: 200 });
    const P = ll(FIG.P[0], FIG.P[1]);
    S.P = sp.point(uid('P'), P, { name: 'P', labelDir: 60 });
    await ctx.play(sp.outline.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.l.show({ runTime: 1 }), S.lName.show({ runTime: 0.6 })]));
    await ctx.play(S.P.show({ runTime: 0.4 }));
    // one line through P, turning about P; its crossing with ℓ (the one on the near half) rides along
    const n0 = CH16.pole(P, ll(FIG.CROSS[0], FIG.CROSS[1]));
    S.sw = { th: 0 };
    const pole = () => CH16.turn(n0, P, S.sw.th);
    S.m = sp.great(uid('m'), pole, { color: K.text, width: 2 });
    const hit = () => { const [a, b] = CH16.meet(pole(), Z); return sp.front(a) ? a : b; };
    S.X0 = sp.point(uid('x'), hit);
    await ctx.play(S.m.show({ runTime: 1 }));
    await ctx.play(S.X0.show({ runTime: 0.3 }));
    await ctx.play(E.tween(S.sw, { th: 100 }, { runTime: 3 }));
    await ctx.play(S.X0.flash());
  });

  beat('riemann-ext', {
    learn: 'A sphere also breaks theorems proved without parallels: exterior $\\angle PBX$ equals $\\angle A$, yet the Exterior Angle Theorem says it is larger.',
    teach: 'Here exterior ∠PBX = ∠A.',
    ask: 'Which theorem proved without the Parallel Postulate fails on a sphere?',
    answer: 'The Exterior Angle Theorem. In the triangle ABP with P at the top, the exterior angle ∠PBX and the remote interior angle ∠A are both right angles, so the exterior angle is not larger.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, top = Z;
    await ctx.play(AnimGroup([S.m.hide(), S.X0.hide()]));
    await ctx.play(AnimGroup([S.P.moveTo(top, { runTime: 1.2 }), sp.turnTo(FIG.VIEW_TRI, { runTime: 1.2 })]));
    const A = ll(0, FIG.TRI.A), B = ll(0, FIG.TRI.B), X = ll(0, FIG.TRI.X);
    S.tri = sp.poly(uid('tri'), [A, B, top], { color: K.text, width: 2.5, names: ['A', 'B', null] });
    await ctx.play(S.tri.show({ runTime: 1 }));
    S.X = sp.point(uid('X'), X, { name: 'X', labelDir: 270 });
    await ctx.play(S.X.show({ runTime: 0.4 }));
    const sz = ctx.narrow ? 15 : 17;
    S.angA = S.tri.mark(0, { color: K.text, label: '90^{\\circ}', radius: 0.32 });
    S.ext = sp.angle(uid('ext'), B, top, X, { color: K.text, label: '90^{\\circ}', radius: 0.42 });
    for (const a of [S.angA, S.ext]) { a.label.size = sz; FIG.halo(a.label); }
    await ctx.play(S.ext.show({ runTime: 0.6 }));
    await ctx.play(S.angA.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.ext.flash(), S.angA.flash()]));
  });

  beat('riemann2', {
    learn: 'No parallels goes with obtuse summit angles. But one parallel can be proved without the Parallel Postulate, so Saccheri ruled it out.',
    teach: 'No parallels: obtuse angles.',
    ask: 'Why could Saccheri rule out the obtuse case?',
    answer: 'Obtuse summit angles go with having no parallels. But one parallel through a point off a line can be proved without the Parallel Postulate, from theorems such as the Exterior Angle Theorem. Keeping those theorems, the obtuse case breaks down.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    S.cases = FIG.cases(ctx);
    camNow(ctx, FIG.casesBox(ctx));
    S.strike = S.cases.strike(2);
    S.noPar = S.cases.note(2, 'no parallels');
    await ctx.play(S.cases.show());
    await ctx.play(Create(S.strike, { runTime: 0.6 }));
    await ctx.play(Write(S.noPar, { runTime: 0.5 }));
    await ctx.play(AnimGroup([S.cases.quads[2].flash(), Indicate(S.strike, { scale: 1.05, runTime: 0.8 })]));
  });

  beat('riemann3', {
    learn: 'Riemann also changed distance and betweenness, as on a sphere. Then no parallels makes sense: *Riemannian geometry*.',
    teach: 'Riemannian: no parallels.',
    ask: 'How did Riemann make a geometry with no parallels consistent?',
    answer: 'Besides the Parallel Postulate, he changed the postulates about distance and betweenness, as happens on a sphere, where lines are finite and “between” breaks down. The result is Riemannian geometry, which has no parallels at all.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf(S.strike, 0.6));
    S.riem = S.cases.note(2, 'Riemann');
    await ctx.play(AnimGroup([fadeOf(S.noPar, 0.4), Write(S.riem, { runTime: 0.6 })]));
    await ctx.play(S.cases.quads[2].flash());
  });

  // the Saccheri quadrilateral on a sphere: base AB on ℓ from longitude −30 to 30, legs up the meridians to latitude S.h
  const SQ = FIG.SQ;
  const sqPts = () => ({ A: ll(0, -SQ.lon), B: ll(0, SQ.lon), D: () => ll(S.h, -SQ.lon), C: () => ll(S.h, SQ.lon) });
  const makeSphereQuad = (ctx) => {
    const sp = S.sp, p = sqPts();
    S.sqBase = sp.arc(uid('ab'), p.A, p.B, { color: K.gold, width: 2.5 });
    S.sqLegs = [sp.arc(uid('ad'), p.A, p.D, { color: K.text, width: 2.5 }), sp.arc(uid('bc'), p.B, p.C, { color: K.text, width: 2.5 })];
    S.sqTop = sp.arc(uid('dc'), p.D, p.C, { color: K.pink, width: 2.5 });
    S.sqPts = [sp.point(uid('A'), p.A, { name: 'A' }), sp.point(uid('B'), p.B, { name: 'B' }), sp.point(uid('D'), p.D, { name: 'D', labelDir: 135 })];
    S.sqC = sp.label(uid('Cn'), p.C, '\\mathrm{C}', { size: 20, dir: 30 });
    // the leg ticks: a short arc across the middle of each leg
    const tick = (lon) => sp.arc(uid('tk'), () => ll(S.h / 2, lon - 3), () => ll(S.h / 2, lon + 3), { color: K.text, width: 2 });
    S.sqTicks = [tick(-SQ.lon), tick(SQ.lon)];
    S.sqRights = [sp.angle(uid('ra'), p.A, p.B, p.D, { color: K.text, radius: 0.3 }), sp.angle(uid('rb'), p.B, p.C, p.A, { color: K.text, radius: 0.3 })];
    S.sqD = sp.angle(uid('sd'), p.D, p.A, p.C, { color: K.lav, radius: 0.4, right: false });
    S.sqCm = sp.angle(uid('sc'), p.C, p.D, p.B, { color: K.lav, radius: 0.4, right: false });
    return [S.sqBase, ...S.sqLegs, S.sqTop, ...S.sqTicks, ...S.sqRights, S.sqD, S.sqCm, ...S.sqPts, S.sqC];
  };
  beat('sphere-model', {
    learn: 'A sphere *models* Riemannian geometry: its rules hold there. Here ABCD is a Saccheri quadrilateral: equal legs, both ⊥ AB.',
    teach: 'ABCD on a sphere: legs ⊥ AB.',
    ask: 'Why is the sphere a good model for Riemannian geometry, and what is drawn on it?',
    answer: 'Neither has any parallels. On the sphere, AD and BC run along lines perpendicular to AB and are equally long, so ABCD is a Saccheri quadrilateral with base AB and summit DC.',
  }, async (ctx) => {
    tintOnly(ctx, TQ);
    ctx.say();
    await wipe(ctx);
    const sp = newSphere(ctx);
    camNow(ctx, FIG.SPHERE_BOX);
    S.h = SQ.start;
    S.l = sp.great(uid('l'), Z, { color: K.text, width: 1.5 });
    S.lName = sp.label(uid('ln'), ll(0, -75), '\\ell', { size: 22, dir: 200 });
    const parts = makeSphereQuad(ctx);
    await ctx.play(sp.outline.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.l.show({ runTime: 0.8 }), S.lName.show({ runTime: 0.6 })]));
    await ctx.play(LaggedStart(parts.map((o) => o.show({ runTime: 0.6 })), { lagRatio: 0.15 }));
  });

  const HEIGHTS = (k) => `a low C and a high C: ${Math.min(k, 2)} of 2`;
  beat('sphere-sacch', {
    learn: 'Drag the white dot at C low, then high; D follows. Compare the summit DC with the base AB, and watch the summit angles.',
    teach: 'Drag the white dot C low, then high.',
    ask: 'As C moves, how do the summit angles and the summit compare with the right angle and the base?',
    answer: 'The summit angles are always obtuse (about 106° at latitude 30°, about 117° at 60°), and the summit is always shorter than the base (about 2.69 and 1.52 against 3.14).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    const p = sqPts();
    const ro = (S.ro = readout(ctx, [
      { id: 'ang', tex: col(K.lav, `${mA('D')} = ${mA('C')}`), value: () => S.sqD.value(), unit: '°', dp: 1 },
      { id: 'base', tex: col(K.gold, '\\text{base } AB'), value: () => S.sqBase.len(), dp: 2 },
      { id: 'top', tex: col(K.pink, '\\text{summit } DC'), value: () => S.sqTop.len(), dp: 2 },
    ]));
    S.counter = T(HEIGHTS(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, FIG.SPHERE_BOX, ins(ro.inset(), counterIns(ctx)), 0.6), ro.show(), FadeIn(S.counter, { runTime: 0.4 }), fadeOf(S.sqC, 0.3)]));
    const tr = sp.onGreat(CH16.pole(p.B, Z), { zero: p.B, from: SQ.from, to: SQ.to });
    sp.spot('low', tr.p3(SQ.low));
    sp.spot('high', tr.p3(SQ.high));
    const h = (S.hC = CH10.handle(ctx.scene, tr.at(S.h), { id: 'C', project: tr, value: (q) => tr.param(q),
      valueText: (q) => `C at ${Math.round(tr.param(q))} degrees up` }));
    const seen = [];
    const got = () => (seen.length && seen.some((a) => seen.some((b) => Math.abs(a - b) >= SQ.need - 1e-6)) ? 2 : seen.length ? 1 : 0);
    const DONE = ['Its summit angles are always obtuse, and its summit is always shorter than its base.', 'Obtuse angles; summit shorter than base.'];
    h.on('change', (v) => { S.h = v.value; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) seen.push(S.h);
      ctx.store.h = S.h; ctx.store.seen = seen.slice();
      S.counter.setContent(HEIGHTS(got()));
      if (got() >= 2) sayNow(ctx, DONE[0], DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      seen.push(...(ctx.store.seen || [SQ.low, SQ.high]));
      S.h = ctx.store.h ?? SQ.high;
      h.setDraft(tr.at(S.h));
      S.counter.setContent(HEIGHTS(got()));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => got() >= 2 });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the three geometries side by side
  const ROWS = [
    { id: 'par', label: 'parallels through a point off a line', cells: ['\\text{exactly one}', '\\text{more than one}', '\\text{none}'] },
    { id: 'sum', label: 'summit angles of a Saccheri quadrilateral', cells: ['\\text{right}', '\\text{acute}', '\\text{obtuse}'] },
  ];
  beat('table', {
    learn: 'Three geometries side by side. In each column, either fact can be proved from the other.',
    teach: 'The three geometries side by side.',
    ask: 'How do the three geometries differ?',
    answer: 'Parallels through a point off a line: exactly one (Euclidean), more than one (Lobachevskian), none (Riemannian). Summit angles of a Saccheri quadrilateral: right, acute, obtuse. In each geometry either statement can be proved from the other.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    S.hC.lock();
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.counter, ...S.hC.mobs], 0.4)]));
    if (n) {
      await ctx.play(fadeOf(ctx.scene.mobs.slice(), 0.5));
      ctx.scene.remove(...ctx.scene.mobs.slice());
      if (S.sp) { S.sp.destroy(); S.sp = null; }
    }
    const tb = (S.table = CH16.table(ctx.scene, { cols: ['Euclidean', 'Lobachevskian', 'Riemannian'], rows: ROWS, size: n ? 14 : 17, place: n ? 'full' : 'auto' }));
    if (!n) await ctx.play(cam(ctx, FIG.SPHERE_BOX, tb.inset(), 0.6));
    await ctx.play(tb.show({ lag: 0.4 }));
  });

  // ================================================================== your turn: the triangle with sides 8, 10 and 12
  const YT = FIG.BRI;
  const YT_OPTS = [{ id: 'less', text: 'Less than 15' }, { id: 'eq', text: 'Exactly 15' }, { id: 'more', text: 'More than 15' }];
  const YT_SAY = {
    less: 'Yes. Each side of △LNE is a midsegment, shorter than half the side it doesn’t touch: in all, less than ${6 + 4 + 5 = 15}$.',
    eq: 'Exactly 15 is the Euclidean answer, half of 30. Here each midsegment is less than half the side it doesn’t touch, so the total is under 15.',
    more: 'Each midsegment is shorter than half the side it doesn’t touch, so the perimeter is less than ${6 + 4 + 5 = 15}$.',
  };
  beat('your-turn', {
    learn: 'Your turn. A Lobachevskian triangle has sides 8, 10 and 12, and midpoints L, N, E. Perimeter of △LNE? Tap a box below.',
    teach: 'Tap less, exactly or more.',
    ask: 'In Lobachevskian geometry, △BRI has BR = 8, RI = 10 and BI = 12, and L, N and E are the midpoints of its sides. What can you say about the perimeter of △LNE?',
    answer: 'It is less than 15. Each side of △LNE is a midsegment of △BRI, less than half the side it does not touch: LN < 6, NE < 4, EL < 5.',
  }, async (ctx) => {
    tintOnly(ctx);
    ctx.say();
    await wipe(ctx);
    const sc = ctx.scene;
    S.bri = CH10.poly(sc, [{ id: 'B', p: YT.B }, { id: 'R', p: YT.R }, { id: 'I', p: YT.I }], { z: 5 });
    // the side lengths sit a quarter of the way along each side, away from the midpoints L, N and E and their names
    const G = [(YT.B[0] + YT.R[0] + YT.I[0]) / 3, (YT.B[1] + YT.R[1] + YT.I[1]) / 3], off = 16 * ctx.uiScale;
    const lenLabel = (P, Q, t, tx) => {
      const at = [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
      let nx = -(Q[1] - P[1]), ny = Q[0] - P[0];
      if (nx * (at[0] - G[0]) + ny * (at[1] - G[1]) < 0) { nx = -nx; ny = -ny; }
      const d = Math.hypot(nx, ny);
      return new Label(tx, { at, dx: (nx / d) * off, dy: -(ny / d) * off - 4 * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.text, z: 6 });
    };
    S.lens = [lenLabel(YT.B, YT.R, 0.22, '8'), lenLabel(YT.R, YT.I, 0.78, '10'), lenLabel(YT.B, YT.I, 0.25, '12')];
    S.lne = CH10.poly(sc, [{ id: 'L', p: YT.L, dot: true }, { id: 'N', p: YT.N, dot: true }, { id: 'E', p: YT.E, dot: true }], { names: false, z: 6 });
    const sz = ctx.narrow ? 17 : 19;
    S.lneNames = [FIG.name(ctx, YT.L, 'L', 165, { size: sz, gap: 8 }), FIG.name(ctx, YT.N, 'N', 15, { size: sz, gap: 8 }), FIG.name(ctx, YT.E, 'E', 270, { size: sz, gap: 8 })];
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, FIG.BRI_BOX, { bottom: w.inset().bottom });
    await ctx.play(S.bri.show({ runTime: 1 }));
    await ctx.play(AnimGroup(S.lens.map((l) => Write(l, { runTime: 0.5 }))));
    await ctx.play(S.lne.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup(S.lneNames.map((l) => Write(l, { runTime: 0.4 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'less' });
    ctx.tint(TYT);
    ctx.say(YT_SAY[g] || YT_SAY.less, 'Perimeter of △LNE < 15.');
    for (const k of ['LN', 'NE', 'EL']) S.lne.setSide(k, { color: K.gold });
    await ctx.play(S.lne.flash());
    await ctx.play(w.reveal('less'));
  });

  beat('your-turn-why', {
    learn: '“Exactly 15” uses the Midsegment Theorem, a Euclidean result. Here $LN < 6$, $NE < 4$ and $EL < 5$, so the sum is under 15.',
    teach: '${LN + NE + EL < 15}$.',
    ask: 'Why is “exactly 15” a tempting wrong answer, and what is right?',
    answer: '15 is half of 8 + 10 + 12 = 30, as the Midsegment Theorem would give; but that theorem rests on the Parallel Postulate. In Lobachevskian geometry each midsegment is less than half the side it does not touch: LN < 6 (half of BI), NE < 4 (half of BR), EL < 5 (half of RI). So LN + NE + EL < 15.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const eq = (S.eqs = eqsOf(ctx, { width: 320 }));
    await ctx.play(cam(ctx, FIG.BRI_BOX, eq.inset(), 0.6));
    const pairs = [['LN', 'BI'], ['NE', 'BR'], ['EL', 'RI']];
    for (const [a, b] of pairs) await ctx.play(AnimGroup([S.lne.side(a).flash(), E.ShowPassingFlash(S.bri.side(b).line, { color: K.text, runTime: 0.9 })]));
    await ctx.play(eq.add(`${gd('LN')} + ${gd('NE')} + ${gd('EL')} < 6 + 4 + 5`, { id: 'p' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', `${gd('LN')} + ${gd('NE')} + ${gd('EL')} < 15`, { runTime: 1.2 }));
  });

  // ================================================================== back to the houses (hook resolved)
  const RES_SAY = {
    depends: 'Yes, it depends. Upright posts make ABCD a Saccheri quadrilateral, and DC is longer than AB only in Lobachevskian geometry.',
    never: 'In Euclidean geometry, never: the summit would equal the base. In Lobachevskian geometry it is longer, so it can happen.',
    always: 'Not always: in Euclidean geometry DC would equal AB, and on a sphere it would be shorter. Only Lobachevskian geometry allows it.',
  };
  beat('posts-resolve', {
    learn: RES_SAY.depends,
    teach: 'Upright posts: it depends.',
    ask: 'Back to the houses: with AD = BC and AB < DC, could the posts be perpendicular to the floor AB?',
    answer: 'It depends on the geometry. Upright posts would make ABCD a Saccheri quadrilateral with base AB and summit DC. Its summit equals the base in Euclidean geometry and is shorter in Riemannian geometry; only in Lobachevskian geometry is it longer, as here.',
  }, async (ctx) => {
    tintOnly(ctx, TQ);
    const g = S.postGuess;
    ctx.say(RES_SAY[g] || RES_SAY.depends, 'It depends on the geometry.');
    await wipe(ctx);
    S.post = { t: 0 };
    S.house = FIG.posts(ctx, S.post);
    S.note = makeNote(ctx);
    const w = (S.opts = options(ctx, POST_OPTS));
    w.setDraft(g); w.lock();
    camNow(ctx, FIG.POSTS_BOX, ins(topIns(ctx), { bottom: w.inset().bottom }));
    const h = S.house;
    for (const m of h.houseMobs) m.style.stroke = K.muted;
    await ctx.play(AnimGroup([FadeIn(S.note, { runTime: 0.4 }), h.show()]));
    await ctx.play(AnimGroup([h.tickAD.show(), h.tickBC.show()]));
    await ctx.play(E.tween(S.post, { t: 1 }, { runTime: 1.2 }));
    await ctx.play(AnimGroup(h.rights.map((r) => r.show({ runTime: 0.4 }))));
    await ctx.play(AnimGroup([recolor(h.floor, K.gold), recolor(h.ground.line, K.pink)]));
    await ctx.play(w.show());
    await ctx.play(w.reveal('depends'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Lobachevskian Postulate: a Saccheri quadrilateral’s summit angles are acute.',
    'From it: the summit is longer than the base, and a midsegment is shorter than half the third side.',
    'Riemannian geometry has no parallels; on a sphere, summit angles are obtuse.',
  ];
  beat('takeaway', {
    learn: 'Keep these. Lobachevskian: acute summit angles, longer summits, shorter midsegments. Riemannian: no parallels at all.',
    teach: 'Takeaway: the two new geometries.',
    ask: 'What should you keep from this lesson?',
    answer: 'The Lobachevskian Postulate makes a Saccheri quadrilateral’s summit angles acute; from it, the summit is longer than the base and a midsegment is shorter than half the third side. Riemannian geometry has no parallels, and on a sphere the summit angles are obtuse.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tintOnly(ctx);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: Gauss measured a triangle between three mountain tops to test which geometry our space follows. What did he find?',
    teach: 'Next: Gauss’s triangle of mountain tops.',
    ask: 'What did Gauss measure, and why?',
    answer: 'The angles of a triangle whose corners were three mountain tops, to see whether they add up to exactly 180°, as Euclidean geometry says. The next lesson takes up the angle sum in Lobachevskian geometry.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.peaks = FIG.peaks(ctx);
    camNow(ctx, FIG.PEAKS_BOX);
    await ctx.play(S.peaks.show());
  });

  root.LESSON = {
    title: 'The Geometries of Lobachevsky and Riemann',
    beats,
    tint: [['\\angle C', K.lav], ['\\angle D', K.lav], ['\\measuredangle C', K.lav], ['\\measuredangle D', K.lav]],
  };
})(window);
