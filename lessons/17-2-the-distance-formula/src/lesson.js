// "The Distance Formula": the opening quote, then the beats, written for someone meeting the idea for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (throw)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold the lengths across (the court's 15 ft leg, QP₂, EF, x₂ − x₁), pink the lengths up
// (the 3 ft leg, P₁Q, GH, y₂ − y₁), teal the distance being found (AB, P₁P₂, √234, 15.3, the your-turn lengths). White the points,
// their names, the axes and the court sketch; gray the measurements, ticks, numbers and notes. The learner's guess yellow, the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line, Poly } = E;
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
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no name or number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  // the guess line sits lower on a phone, where the readout above the marker is taller in world units
  const nlY = (ctx) => (ctx.narrow ? WD.nlYn : WD.nlY);
  const guessBox = (ctx) => (ctx.narrow ? WD.guessBoxN : WD.guessBox);
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), gray = (s) => col(K.muted, s);
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted symbols in any caption)
  const PATTERNS = ['AB', '15', '3', '0', '15.3', '\\sqrt{234}', 'EF', 'GH', 'QP_2', 'P_1Q', 'P_1P_2', 'x_2 - x_1', 'y_2 - y_1', '15 - 0 = 15', '10 - 7 = 3'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TT = (p) => [p, K.teal];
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
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);

  // ---------------------------------------------------------------- the formula, line by line (KaTeX)
  const P12 = teal('P_1P_2');
  const DX = gold('x_2 - x_1'), DY = pink('y_2 - y_1');
  const ABS = (s) => `\\lvert ${s} \\rvert`;
  // colored bars and inside one by one: KaTeX drops the spacing around = and − when one color wraps the whole |...|
  const cABS = (c, s) => `${c('\\lvert')} ${c(s)} ${c('\\rvert')}`;
  const L_PYTH = `${P12}^2 = ${gold('QP_2')}^2 + ${pink('P_1Q')}^2`;
  const L_SWAP = `${P12}^2 = ${gold('EF')}^2 + ${pink('GH')}^2`;
  const L_ABS = `${P12}^2 = ${cABS(gold, 'x_2 - x_1')}^2 + ${cABS(pink, 'y_2 - y_1')}^2`;
  const L_SQ = `${P12}^2 = (${DX})^2 + (${DY})^2`;
  const L_ROOT = `${P12} = \\sqrt{(${DX})^2 + (${DY})^2}`;
  const L_CX = `${teal('AB')} = \\sqrt{(${gold('15 - 0')})^2 + (${DY})^2}`;
  const L_CY = `${teal('AB')} = \\sqrt{(${gold('15 - 0')})^2 + (${pink('10 - 7')})^2}`;
  const L_SUB = `${teal('AB')} = \\sqrt{${gold('15')}^2 + ${pink('3')}^2}`;
  const L_SUM = `${teal('AB')} = ${teal('\\sqrt{234}')}`;
  const L_END = `${teal('AB')} \\approx ${teal('15.3')}`;

  // ---------------------------------------------------------------- the court with its axes, and the ball A and the basket B
  // (built in plane-on and again when the lesson comes back to the court)
  const courtPlane = (ctx) => CH17.plane(ctx.scene, { x: [-2, 18], y: [-1, 13], ticks: { every: 1, label: 5 } });
  const courtPoints = (ctx) => {
    const sz = sizeOf(ctx, 19, 16);
    S.A = S.cp.point('A', WD.A, { coords: true, nameDeg: ctx.narrow ? 190 : 158, r: 4, size: sz });
    S.B = S.cp.point('B', WD.B, { coords: true, nameDeg: 140, r: 4, size: sz });
  };
  // the two legs from the ball to the basket: across to (15, 7), then up; their lengths write on once the learner has found them
  const courtLegs = (ctx) => CH17.legs(ctx.scene, WD.A, WD.B, {
    corner: 'h', colorRun: K.gold, colorRise: K.pink, size: sizeOf(ctx, 20, 17),
    labels: { run: () => (S.legLab ? '15' : ''), rise: () => (S.legLab ? '3' : '') },
  });
  const abLine = (ctx) => Line(WD.A, WD.B, { stroke: K.teal, width: 2.5, dash: '8 6', z: 7 });

  // ================================================================== the hook: a free throw
  beat('throw', {
    learn: 'A player takes a free throw. The ball leaves the hands 7 feet above the floor; the basket is 10 feet up and 15 feet ahead.',
    teach: 'Watch the free-throw sketch draw on.',
    ask: 'In a free throw, how high is the ball when it leaves the hands, and where is the basket?',
    answer: 'The ball leaves the hands 7 feet above the floor; the basket is 10 feet above the floor and 15 feet ahead of the ball.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    camNow(ctx, WD.courtBox);
    S.court = FIG.court(ctx);
    await ctx.play(S.court.show());
  });

  beat('throw-guess', {
    learn: 'As the ball leaves the hands, how far is it to the basket in a straight line? Tap the number line at your guess, in feet.',
    teach: 'Tap or drag on the number line.',
    ask: 'At the moment the ball leaves the player\'s hands, what is its straight-line distance to the basket?',
    answer: 'Held until the end of the lesson: about 15.3 feet, only a little more than the 15 feet across, because the 3-foot rise is small.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.nl = NL.line(ctx.scene, { y: nlY(ctx), at: -12, unit: 1.2, span: [10, 25], ticks: { every: 1, label: 5 }, size: sizeOf(ctx, 16, 13), id: 'dist' });
    S.feetWord = Text('feet', { at: [18.9, nlY(ctx)], align: 'left', size: sizeOf(ctx, 15, 13), color: K.muted, z: 22 });
    await ctx.play(cam(ctx, guessBox(ctx), {}, 0.6));
    await ctx.play(AnimGroup([S.court.gap(), S.nl.show(), FadeIn(S.feetWord, { runTime: 0.6 })]));
    const m = (S.mark = S.nl.marker({ id: 'dist', range: [10, 25], snap: 0.5, start: 17.5, label: 'Your guess of the distance, in feet' }));
    S.throwG = await ctx.ask(m, { default: 15.5 });
    ctx.say('Saved. Coordinates will find the true distance, and we\'ll check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== axes on the court
  beat('plane-on', {
    learn: 'Lay axes on the court, 1 unit to a foot, with O on the floor right below the ball. The ball is then A(0, 7), and the basket B(15, 10).',
    teach: 'Watch the axes settle on the court.',
    ask: 'Where do the axes go on the court, and what are the coordinates of the ball and the basket?',
    answer: 'The origin O is on the floor right below the ball, one unit to a foot. The ball is A(0, 7) and the basket B(15, 10).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.nl.hide(), fadeOf([S.mark.mobs, S.feetWord, S.court.dims, S.court.note, S.court.gapLine, S.court.ask], 0.5), S.court.dim(0.45)]));
    S.cp = courtPlane(ctx);
    await ctx.play(cam(ctx, WD.planeCourtBox, {}, 0.8));
    await ctx.play(S.cp.show());
    courtPoints(ctx);
    await ctx.play(Succession([S.A.show(), S.B.show()]));
  });

  beat('need', {
    learn: 'The distance we want is AB. It\'s slanted, so it lies along neither axis, and our only numbered lines are the axes: we can\'t read it off.',
    teach: 'Look at the slanted teal segment AB.',
    ask: 'Why can\'t we read the length of AB off the axes?',
    answer: 'AB is slanted, so it lies along neither axis, and the axes are our only numbered lines. The Ruler Postulate reads a distance off a numbered line, so there is nothing to read AB from.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('AB')]);
    ctx.say();
    S.ab = abLine(ctx);
    S.abQ = new Label('?', { at: [7.5, 8.5], size: sizeOf(ctx, 26, 22), color: K.teal, dy: -22 * ctx.uiScale, z: 22 });
    await ctx.play(Succession([Create(S.ab, { runTime: 0.9 }), Write(S.abQ, { runTime: 0.4 })]));
    await ctx.play(ShowFlash(S.cp));
  });
  // the two axes flash once: "these measure only along themselves"
  function ShowFlash(pl) {
    return AnimGroup([...pl.part('x'), ...pl.part('y')].filter((m) => m instanceof E.PathMob).map((m) => E.ShowPassingFlash(m, { color: K.text, strokeWidth: 5, runTime: 1 })));
  }

  beat('legs-court', {
    learn: 'Paths straight across and straight up we can read off the axes. So go around: across to (15, 7), then up. They meet at a right angle.',
    teach: 'Watch the two paths draw from A to B.',
    ask: 'How can we get from the ball to the basket along the axes\' directions?',
    answer: 'Straight across from A(0, 7) to (15, 7), then straight up to B(15, 10). Those two paths run along the axes\' directions, so their lengths can be read off the axes, and they meet at a right angle.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.legs = courtLegs(ctx);
    S.cornerPt = S.cp.point('c', WD.corner, { name: '', coords: true, dot: false, nameDeg: -40, size: sizeOf(ctx, 16, 13) });
    await ctx.play(S.legs.show({ runTime: 0.9 }));
    await ctx.play(S.cornerPt.show());
  });

  const LEGS = [{ id: 'l15_3', text: '15 feet and 3 feet' }, { id: 'l15_10', text: '15 feet and 10 feet' }, { id: 'l15_17', text: '15 feet and 17 feet' }];
  const LEGS_SAY = {
    l15_3: ['Right: across, from $x = 0$ to $x = 15$, is 15 feet; up, from height 7 to height 10, is 3 feet.', [TG('15'), TP('3')]],
    l15_10: ['10 is the basket\'s height above the floor. The pink leg starts at the ball\'s height, 7, so it\'s 10 − 7 = 3 feet.', [TP('3')]],
    l15_17: ['17 is 7 + 10. The pink leg goes from height 7 up to height 10: 10 − 7 = 3 feet.', [TP('3')]],
  };
  beat('leg-lengths', {
    learn: 'With AB they make a right triangle. How long are its legs, the gold one across and the pink one up?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The legs go across from A(0, 7) to (15, 7) and up from (15, 7) to B(15, 10). How long is each?',
    answer: '15 feet across (from x = 0 to x = 15) and 3 feet up (from height 7 to height 10). 10 is the basket\'s height above the floor, not above the ball.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('AB')]);
    ctx.say();
    const w = (S.legW = options(ctx, LEGS));
    await ctx.play(cam(ctx, WD.planeCourtBox, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'l15_3' });
    const s = LEGS_SAY[g] || LEGS_SAY.l15_3;
    paint(ctx, s[1]);
    ctx.say(s[0], 'The legs are 15 feet and 3 feet.');
    await ctx.play(w.reveal('l15_3'));
    S.legLab = true;
    ctx.scene.requestRender();
    await ctx.play(S.legs.flash('both'));
    await ctx.wait(1);
  });

  const IDEA = [{ id: 'pyth', text: 'The Pythagorean Theorem' }, { id: 'mid', text: 'The Midsegment Theorem' }, { id: 'ineq', text: 'The Triangle Inequality Theorem' }];
  const IDEA_SAY = {
    pyth: 'Right: $c^2 = a^2 + b^2$. We could compute now, but first let\'s find a rule that works straight from any two points\' coordinates.',
    ineq: 'That one only says AB is less than 15 + 3. For the exact length: the Pythagorean Theorem, $c^2 = a^2 + b^2$.',
    mid: 'There\'s no midpoint here. A right triangle with known legs calls for the Pythagorean Theorem: $c^2 = a^2 + b^2$.',
  };
  beat('idea', {
    learn: 'We know both legs of a right triangle, and AB is the third side. Which theorem from earlier gives it?',
    teach: 'Tap one of the three boxes below.',
    ask: 'A right triangle has legs 15 and 3, and AB is its third side. Which earlier theorem gives AB?',
    answer: 'The Pythagorean Theorem: in a right triangle, the hypotenuse squared is the sum of the legs squared, c² = a² + b². The Triangle Inequality Theorem only says AB < 15 + 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('AB')]);
    ctx.say();
    await ctx.play(S.legW.hide());
    const w = (S.ideaW = options(ctx, IDEA));
    await ctx.play(cam(ctx, WD.planeCourtBox, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pyth' });
    paint(ctx, g === 'ineq' ? [TT('AB'), TG('15'), TP('3')] : []);
    ctx.say(IDEA_SAY[g] || IDEA_SAY.pyth, 'The Pythagorean Theorem.');
    await ctx.play(w.reveal('pyth'));
    await ctx.wait(1);
  });

  // ================================================================== any two points: the proof
  beat('general', {
    learn: 'Any two points, then: call them $P_1$ and $P_2$, read "P one" and "P two". The small 1 and 2 only say which point is which.',
    teach: 'Find the two points $P_1$ and $P_2$.',
    ask: 'What do the small numbers in P₁ and P₂ mean?',
    answer: 'They are labels, read "P one" and "P two": they only say which point is which. They are not exponents and not lengths.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.gp = CH17.plane(ctx.scene, { x: [-1, 9], y: [-1, 7.5], numbers: false });
    camNow(ctx, WD.genBox, S.eqs.inset());
    await ctx.play(S.gp.show({ runTime: 1 }));
    const sz = sizeOf(ctx, 20, 16), q = gray('(?,\\ ?)');
    S.p1 = S.gp.point('P1', WD.P1, { name: 'P₁', coords: q, nameDeg: 60, size: sz });
    S.p2 = S.gp.point('P2', WD.P2, { name: 'P₂', coords: q, nameDeg: ctx.narrow ? 75 : 0, size: sz });
    await ctx.play(LaggedStart([S.p1.show(), S.p2.show()], { lagRatio: 0.5 }));
  });

  beat('subscripts', {
    learn: 'Their coordinates get the same small numbers: $P_1$ is $(x_1, y_1)$, read "x one, y one", and $P_2$ is $(x_2, y_2)$.',
    teach: 'Read the coordinates beside each point.',
    ask: 'How are the coordinates of P₁ and P₂ written?',
    answer: 'With the same small numbers: P₁ is (x₁, y₁), read "x one, y one", and P₂ is (x₂, y₂). The x-coordinates come first, as always.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([FadeOut(S.p1.label, { runTime: 0.4 }), FadeOut(S.p2.label, { runTime: 0.4 })]));
    S.p1.setLabel(`(${gold('x_1')},\\ ${pink('y_1')})`);
    S.p2.setLabel(`(${gold('x_2')},\\ ${pink('y_2')})`);
    await ctx.play(AnimGroup([Write(S.p1.label, { runTime: 0.7 }), Write(S.p2.label, { runTime: 0.7 })]));
  });

  // the two paths to Q, dashed gray like the lines to the axes that why-equal draws over them later
  const toQ = (p) => Line(p, WD.Q, { stroke: K.muted, width: 1.5, dash: '6 5', z: 7 });
  beat('perps', {
    learn: 'As on the court, go straight down from $P_1$ and straight across from $P_2$, each perpendicular to an axis. They meet at Q at a right angle.',
    teach: 'Watch the two dashed paths meet at Q.',
    ask: 'How do we build a right triangle with P₁P₂ as its hypotenuse?',
    answer: 'As on the court: go straight down from P₁ and straight across from P₂, each path perpendicular to an axis. They meet at Q at a right angle, so P₁QP₂ is a right triangle with hypotenuse P₁P₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.q1 = toQ(WD.P1); S.q2 = toQ(WD.P2);
    await ctx.play(LaggedStart([Create(S.q1, { runTime: 0.8 }), Create(S.q2, { runTime: 0.8 })], { lagRatio: 0.4 }));
    S.q = S.gp.point('Q', WD.Q, { nameDeg: -135, r: 4, size: sizeOf(ctx, 20, 16) });
    S.qMark = AN.arc(ctx.scene, WD.Q, WD.P1, WD.P2, { right: true, rpx: sizeOf(ctx, 14, 11), color: K.text, width: 1.6, label: '', z: 9 });
    S.hyp = CH5.seg(ctx.scene, WD.P1, WD.P2, { color: K.teal, width: 3, z: 8 });
    await ctx.play(AnimGroup([S.q.show(), S.qMark.show()]));
    await ctx.play(S.hyp.show({ runTime: 0.8 }));
  });

  beat('pyth-eq', {
    learn: 'By the Pythagorean Theorem, the hypotenuse squared is the sum of the legs squared: $P_1P_2^2 = QP_2^2 + P_1Q^2$.',
    teach: 'Read the new equation.',
    ask: 'What does the Pythagorean Theorem say about the right triangle P₁QP₂?',
    answer: 'The hypotenuse squared is the sum of the legs squared: P₁P₂² = QP₂² + P₁Q².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('P_1P_2'), TG('QP_2'), TP('P_1Q')]);
    ctx.say();
    S.lg = CH17.legs(ctx.scene, WD.P1, WD.P2, { corner: 'v', colorRun: K.gold, colorRise: K.pink, mark: false, width: 3.5 });
    await ctx.play(S.lg.show({ runTime: 0.7 }));
    await ctx.play(S.eqs.add(L_PYTH, { id: 'pe' }).anim);
  });

  const WHY = [{ id: 'para', text: 'Opposite sides of a parallelogram' }, { id: 'isos', text: 'Sides of an isosceles triangle' }, { id: 'mid', text: 'Halves made by a midpoint' }];
  const WHY_SAY = {
    para: 'Right: QP₂FE and P₁QHG have both pairs of sides parallel, so they\'re parallelograms, whose opposite sides are equal.',
    isos: 'No triangle here has two equal sides. QP₂FE and P₁QHG are parallelograms, and their opposite sides are equal.',
    mid: 'No point here halves anything. QP₂FE and P₁QHG are parallelograms, and their opposite sides are equal.',
  };
  beat('why-equal', {
    learn: 'We read the court\'s legs off the axes because each leg has a copy on an axis, here EF and GH. Why is each copy as long as its leg?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why is QP₂ = EF and P₁Q = GH?',
    answer: 'Lines through P₁ and P₂ perpendicular to the axes end at E, F, G and H. QP₂FE and P₁QHG have both pairs of opposite sides parallel, so they are parallelograms, and opposite sides of a parallelogram are equal (the Parallelogram Sides Property).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('EF'), TP('GH')]);
    ctx.say();
    // the copies: the lines through P₁ and P₂ perpendicular to the axes run on to the axes, ending at E, F, G and H
    S.d1 = S.gp.drops(WD.P1, { footNames: { x: 'E', y: 'G' }, mark: false });
    S.d2 = S.gp.drops(WD.P2, { footNames: { x: 'F', y: 'H' }, mark: false });
    await ctx.play(LaggedStart([S.d1.show({ runTime: 0.8 }), S.d2.show({ runTime: 0.8 })], { lagRatio: 0.4 }));
    S.fillX = Poly([WD.Q, WD.P2, WD.F, WD.E], { closed: true, stroke: 'none', width: 0, fill: K.gold, fillOpacity: 0.15, z: 1 });
    S.fillY = Poly([WD.P1, WD.Q, WD.H, WD.G], { closed: true, stroke: 'none', width: 0, fill: K.pink, fillOpacity: 0.15, z: 1 });
    S.ef = Line(WD.E, WD.F, { stroke: K.gold, width: 4, z: 7 });
    S.gh = Line(WD.H, WD.G, { stroke: K.pink, width: 4, z: 7 });
    await ctx.play(AnimGroup([FadeIn(S.fillX, { runTime: 0.6 }), FadeIn(S.fillY, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(S.ef, { runTime: 0.7 }), Create(S.gh, { runTime: 0.7 })]));
    await ctx.play(Succession([S.eqs.note(`QP_2 = EF\\ ?`, { id: 'nx', near: 'pe' }).anim, S.eqs.note(`P_1Q = GH\\ ?`, { id: 'ny', near: 'pe' }).anim]));
    const w = (S.whyW = options(ctx, WHY));
    await ctx.play(cam(ctx, WD.genBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'para' });
    paint(ctx);
    ctx.say(WHY_SAY[g] || WHY_SAY.para, 'Parallelograms: opposite sides equal.');
    await ctx.play(w.reveal('para'));
    await ctx.play(AnimGroup([S.eqs.replace('nx', 'QP_2 = EF', { runTime: 0.8 }), S.eqs.replace('ny', 'P_1Q = GH', { runTime: 0.8 })]));
    await ctx.wait(1);
  });

  beat('swap-in', {
    learn: 'Substitute each copy for its leg: $P_1P_2^2 = EF^2 + GH^2$. Now both lengths lie on the axes, where we can measure them.',
    teach: 'Watch EF and GH fly into the equation.',
    ask: 'What does the equation become when each leg is replaced by its copy on an axis?',
    answer: 'P₁P₂² = EF² + GH², by substitution: QP₂ = EF and P₁Q = GH. Both lengths now lie on the axes.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('P_1P_2'), TG('EF'), TP('GH')]);
    ctx.say();
    await ctx.play(S.whyW.hide());
    await ctx.play(cam(ctx, WD.genBox, S.eqs.inset(), 0.5));
    await ctx.play(S.eqs.replace('pe', L_SWAP, { extra: ['nx', 'ny'], key: [['QP_2', null], ['P_1Q', null], [null, 'EF'], [null, 'GH']], runTime: 1.3 }));
    await ctx.play(AnimGroup([Indicate(S.ef, { scale: 1.05, runTime: 0.8 }), Indicate(S.gh, { scale: 1.05, runTime: 0.8 })]));
  });

  // the coordinates at the four feet: x₁ and x₂ under E and F, y₁ and y₂ left of G and H
  const footLabels = (ctx) => {
    const u = ctx.uiScale, sz = sizeOf(ctx, 19, 15);
    const below = (p, tex) => new Label(gold(tex), { at: p, size: sz, color: K.gold, dy: 42 * u, z: 22 });
    const left = (p, tex) => new Label(pink(tex), { at: p, size: sz, color: K.pink, align: 'right', dx: -30 * u, z: 22 });
    return [below(WD.E, 'x_1'), below(WD.F, 'x_2'), left(WD.G, 'y_1'), left(WD.H, 'y_2')];
  };
  beat('feet-coords', {
    learn: 'A coordinate is the number at a point\'s foot. So E is at $x_1$ and F at $x_2$ on the x-axis; G is at $y_1$ and H at $y_2$.',
    teach: 'Read the coordinates at the four feet.',
    ask: 'Where on the axes do the feet E, F, G and H sit?',
    answer: 'A coordinate is the number at a point\'s foot on an axis, so E is at x₁ and F at x₂ on the x-axis, G at y₁ and H at y₂ on the y-axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.feetL = footLabels(ctx);
    await ctx.play(LaggedStart(S.feetL.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  beat('ruler-legs', {
    learn: 'On an axis, the Ruler Postulate gives a distance as the absolute value of the coordinates\' difference: EF = $\\lvert x_2 - x_1 \\rvert$, GH = $\\lvert y_2 - y_1 \\rvert$.',
    teach: 'Watch both distances fly in.',
    ask: 'How long are EF and GH, by the Ruler Postulate?',
    answer: 'A distance on a numbered line is the absolute value of the difference of the coordinates: EF = |x₂ − x₁| and GH = |y₂ − y₁|. Substituting gives P₁P₂² = |x₂ − x₁|² + |y₂ − y₁|².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x_2 - x_1'), TP('y_2 - y_1')]);
    ctx.say();
    const u = ctx.uiScale, sz = sizeOf(ctx, 18, 14);
    S.absX = new Label(cABS(gold, 'x_2 - x_1'), { at: [(WD.E[0] + WD.F[0]) / 2, 0], size: sz, color: K.gold, dy: 18 * u, z: 22 });
    S.absY = new Label(cABS(pink, 'y_2 - y_1'), { at: [0, (WD.G[1] + WD.H[1]) / 2], size: sz, color: K.pink, align: 'right', dx: -10 * u, z: 22 });
    await ctx.play(AnimGroup([Write(S.absX, { runTime: 0.6 }), Write(S.absY, { runTime: 0.6 })]));
    await ctx.play(S.eqs.replace('pe', L_ABS, { extra: [S.absX, S.absY], key: [['EF', null], ['GH', null], [null, ABS('x_2 - x_1')], [null, ABS('y_2 - y_1')]], runTime: 1.3 }));
  });

  const BARS = [{ id: 'same', text: 'Yes, both are 9' }, { id: 'diff', text: 'No, one of them is −9' }];
  const BARS_SAY = {
    same: 'Right: $\\lvert -3 \\rvert^2 = 3^2 = 9$ and $(-3)^2 = (-3)(-3) = 9$. Squaring never gives a negative number, so the bars change nothing.',
    diff: '$(-3)^2 = (-3)(-3) = 9$: a negative times a negative is positive. Both are 9, so the bars change nothing.',
  };
  beat('bars', {
    learn: 'Once squared, do the absolute value bars still matter? Test a negative number: is $\\lvert -3 \\rvert^2$ the same as $(-3)^2$?',
    teach: 'Tap Yes or No below.',
    ask: 'Is |−3|² the same as (−3)²?',
    answer: 'Yes, both are 9: |−3|² = 3² = 9 and (−3)² = (−3)(−3) = 9. Squaring never gives a negative number, so the bars change nothing once a difference is squared.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.note(`${ABS('-3')}^2\\ \\ ?\\ \\ (-3)^2`, { id: 'nb' }).anim);
    const w = (S.barsW = options(ctx, BARS));
    await ctx.play(cam(ctx, WD.genBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    ctx.say(BARS_SAY[g] || BARS_SAY.same, 'Both are 9: the bars change nothing.');
    await ctx.play(w.reveal('same'));
    await ctx.play(S.eqs.replace('nb', `${ABS('-3')}^2 = (-3)^2 = 9`, { runTime: 0.9 }));
    await ctx.wait(1);
  });

  beat('bars-go', {
    learn: 'So drop the bars: $P_1P_2^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2$.',
    teach: 'Watch the bars turn into parentheses.',
    ask: 'What does the equation become without the absolute value bars?',
    answer: 'P₁P₂² = (x₂ − x₁)² + (y₂ − y₁)², since a squared number is the same with or without the bars.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('P_1P_2'), TG('x_2 - x_1'), TP('y_2 - y_1')]);
    ctx.say();
    await ctx.play(AnimGroup([S.barsW.hide(), S.eqs.remove('nb')]));
    await ctx.play(cam(ctx, WD.genBox, S.eqs.inset(), 0.5));
    await ctx.play(S.eqs.replace('pe', L_SQ, { key: [['\\lvert', '('], ['\\rvert', ')'], ['\\lvert', '('], ['\\rvert', ')']], runTime: 1.1 }));
  });

  beat('root', {
    learn: 'Last, take the square root of both sides. A distance is never negative, so we take the root that isn\'t negative.',
    teach: 'Watch the square turn into a root sign.',
    ask: 'How do we get P₁P₂ itself from P₁P₂²?',
    answer: 'Take the square root of both sides. A distance is never negative, so P₁P₂ is the root that isn\'t negative: P₁P₂ = √((x₂ − x₁)² + (y₂ − y₁)²).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.replace('pe', L_ROOT, { key: [['P_1P_2^2', 'P_1P_2']], runTime: 1.3 }));
  });

  const CARD = {
    name: 'The Distance Formula',
    text: 'For any two points $P_1(x_1, y_1)$ and $P_2(x_2, y_2)$: $P_1P_2 = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.',
  };
  beat('card', {
    learn: 'That\'s the Distance Formula: subtract, square, add, and take the root. It\'s the Pythagorean Theorem, written in coordinates.',
    teach: 'Read the card: the Distance Formula.',
    ask: 'What does the Distance Formula say?',
    answer: 'For any two points P₁(x₁, y₁) and P₂(x₂, y₂), P₁P₂ = √((x₂ − x₁)² + (y₂ − y₁)²): subtract the x\'s, subtract the y\'s, square both, add, and take the square root.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const c = (S.card = CH10.card(ctx.scene, CARD, { place: 'bottom', width: ctx.narrow ? 560 : 640 }));
    await ctx.play(cam(ctx, WD.genBox, ins(S.eqs.inset(), c.inset()), 0.6));
    await ctx.play(c.show());
  });

  // ================================================================== any two points, live
  const moveState = () => ({ n: S.moves || 0, out: !!S.out });
  const movesDone = () => { const s = moveState(); return s.n >= 3 && s.out; };
  const movesText = () => { const s = moveState(); return `moves: ${Math.min(s.n, 3)} of 3     ${dotMark(s.out)} a point outside quadrant I`; };
  const ANY_DONE = 'Negative differences don\'t matter: their squares are never negative. The formula works for any two points, named in either order.';
  beat('any-pair', {
    learn: 'Drag $P_1$ and $P_2$ anywhere, even into other quadrants. The differences can turn negative; watch what happens to $P_1P_2$.',
    teach: 'Drag the two white dots to new places.',
    ask: 'When P₁ and P₂ move into other quadrants, or swap places, does the formula still give the distance?',
    answer: 'Yes. The differences x₂ − x₁ and y₂ − y₁ can be negative, but their squares are never negative, so the formula gives the distance for any two points, named in either order.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('P_1P_2')]);
    ctx.say();
    const n = ctx.narrow;
    S.moves = 0; S.out = false;
    S.a1 = WD.P1.slice(); S.a2 = WD.P2.slice();
    await wipe(ctx, 0.5);
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'p1', tex: 'P_1', value: () => CH17.pairTex(S.a1) },
      { id: 'p2', tex: 'P_2', value: () => CH17.pairTex(S.a2) },
      { id: 'dx', tex: DX, value: () => S.a2[0] - S.a1[0], color: K.gold, dp: 0 },
      { id: 'dy', tex: DY, value: () => S.a2[1] - S.a1[1], color: K.pink, dp: 0 },
      { id: 'd', tex: P12, value: () => FIG.distTex(CH17.dist2(S.a1, S.a2)), color: K.teal },
    ]));
    S.counter = T(movesText(), counterAt(ctx), { size: n ? 13 : 16, color: K.muted });
    S.ap = CH17.plane(ctx.scene, { x: [-6, 9], y: [-5, 7.5], ticks: { every: 1, label: 2 } });
    camNow(ctx, WD.anyBox, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(S.ap.show({ runTime: 1 }));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const p1 = () => S.a1, p2 = () => S.a2;
    // the legs carry their lengths (never negative); the signed differences are in the readout
    S.aLegs = CH17.legs(ctx.scene, p1, p2, { corner: 'v', colorRun: K.gold, colorRise: K.pink, labels: { run: 'abs', rise: 'abs' }, size: sizeOf(ctx, 18, 13) });
    // on a phone the plane is small and its numbers sit close to the legs, so each length goes inside the triangle: the side
    // toward the far vertex (the point "away" from is that vertex mirrored across the leg)
    if (n) {
      S.aLegs.run.set({ away: () => [S.a1[0], 2 * S.a2[1] - S.a1[1]] });
      S.aLegs.rise.set({ away: () => [2 * S.a1[0] - S.a2[0], S.a2[1]] });
    }
    S.aHyp = CH5.seg(ctx.scene, p1, p2, { color: K.teal, width: 3, z: 8 });
    const sz = sizeOf(ctx, 19, 16);
    S.aP1 = S.ap.point('P1', p1, { name: 'P₁', dot: false, size: sz });
    S.aP2 = S.ap.point('P2', p2, { name: 'P₂', dot: false, size: sz });
    const bounds = WD.anyBounds;
    const vt = (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}`;
    S.h1 = CH10.handle(ctx.scene, S.a1.slice(), { id: 'p1', label: '', bounds, snap: 1, valueText: vt });
    S.h2 = CH10.handle(ctx.scene, S.a2.slice(), { id: 'p2', label: '', bounds, snap: 1, valueText: vt });
    let told = false;
    const update = () => {
      S.counter.setContent(movesText());
      Object.assign(ctx.store, { a1: S.a1.slice(), a2: S.a2.slice(), moves: S.moves, out: S.out });
      if (movesDone() && !told) {
        told = true;
        try { ctx.say(ANY_DONE, 'Any two points, in any order.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    const wire = (h, key) => {
      h.on('change', (v) => { S[key] = v.p.slice(); ctx.scene.requestRender(); });
      h.on('release', () => {
        const last = h.releases[h.releases.length - 1];
        if (last && last.moved !== false) S.moves += 1;
        if (CH17.quadrant(S.a1) !== 1 || CH17.quadrant(S.a2) !== 1) S.out = true;
        update();
      });
    };
    wire(S.h1, 'a1'); wire(S.h2, 'a2');
    await ctx.play(AnimGroup([S.aLegs.show({ runTime: 0.6 }), S.aHyp.show({ runTime: 0.6 }), S.aP1.show(), S.aP2.show(), S.h1.show(), S.h2.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.a1) { S.h1.setDraft(ctx.store.a1); S.a1 = ctx.store.a1.slice(); }
      if (ctx.store.a2) { S.h2.setDraft(ctx.store.a2); S.a2 = ctx.store.a2.slice(); }
      S.moves = ctx.store.moves || 0; S.out = !!ctx.store.out;
      S.counter.setContent(movesText());
      if (movesDone()) ctx.say(ANY_DONE, 'Any two points, in any order.');
      S.h1.lock(); S.h2.lock();
      return;
    }
    await ctx.explore({ done: movesDone, progress: () => Math.min(moveState().n, 3) + (moveState().out ? 1 : 0) });
    S.h1.lock(); S.h2.lock();
    await moveOn(ctx);
  });

  // ================================================================== your turn
  const YT = [{ id: 'no', text: 'No, they lie on one line' }, { id: 'yes', text: 'Yes, three points make a triangle' }, { id: 'right', text: 'Yes, a right triangle' }];
  const YT_SAY = {
    no: 'Right: JK + KL = $\\sqrt{13} + 2\\sqrt{13} = 3\\sqrt{13}$ = JL. The path through K is no longer than the direct one, so K lies on JL.',
    yes: 'Tempting: three points usually do make a triangle. Add JK + KL and compare it with JL; the next step does it.',
    right: 'Test it: JK² + KL² = 13 + 52 = 65, not JL² = 117. And JK + KL = $3\\sqrt{13}$ = JL: the points lie on one line.',
  };
  beat('your-turn', {
    learn: 'Your turn. Subtract, square, add, take the root: these are the lengths for J(−2, 5), K(1, 3) and L(7, −1). Do they make a triangle?',
    teach: 'Tap one of the three boxes below.',
    ask: 'By the Distance Formula, J(−2, 5), K(1, 3) and L(7, −1) are JK = √13, KL = 2√13 and JL = 3√13 apart. Do they make a triangle?',
    answer: 'No: JK = √(3² + (−2)²) = √13, KL = √(6² + (−4)²) = √52 = √4 · √13 = 2√13 and JL = √(9² + (−6)²) = √117 = 3√13. JK + KL = √13 + 2√13 = 3√13 = JL, so K lies on JL. The tempting answer is "yes, three points always make a triangle".',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // a wider column on a laptop, so JK + KL = JL (your-turn-why) keeps the size of the lines above it
    const eq = (S.eqs = eqsOf(ctx, { size: ctx.narrow ? 16 : 21, width: 340 }));
    const w = (S.ytW = options(ctx, YT, { markWrong: true }));
    // on a phone every third number, so −2 and the origin's O don't run together
    S.yp = CH17.plane(ctx.scene, { x: [-4, 9], y: [-3, 7], ticks: { every: 1, label: ctx.narrow ? 3 : 1 } });
    camNow(ctx, WD.ytBox, ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.yp.show({ runTime: 0.9 }));
    const pr = (p) => CH17.pairTex(p);
    await ctx.play(eq.add(`\\mathrm{J}${pr(WD.J)},\\ \\mathrm{K}${pr(WD.Kp)},\\ \\mathrm{L}${pr(WD.L)}`, { id: 'pts' }).anim);
    // each length as the formula finds it: the difference of the x's (gold) and of the y's (pink), squared, added, rooted
    // (each colored base in braces, so KaTeX keeps the spacing around +); on a phone the √52 and √117 steps are left out,
    // so every line fits the column at one size (the guide gives them)
    const len = (name, dx, dy, mid, end) => `\\mathrm{${name}} = \\sqrt{{${gold(dx)}}^2 + {${pink(dy)}}^2}${mid && !ctx.narrow ? ` = \\sqrt{${mid}}` : ''} = ${teal(end)}`;
    await ctx.play(Succession([
      eq.add(len('JK', '3', '(-2)', '', '\\sqrt{13}'), { id: 'jk', runTime: 0.6 }).anim,
      eq.add(len('KL', '6', '(-4)', '52', '2\\sqrt{13}'), { id: 'kl', runTime: 0.6 }).anim,
      eq.add(len('JL', '9', '(-6)', '117', '3\\sqrt{13}'), { id: 'jl', runTime: 0.6 }).anim,
    ]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(YT_SAY[g] || YT_SAY.no, 'No: the three points lie on one line.');
    await ctx.play(w.reveal('no'));
    await ctx.wait(1);
  });

  beat('your-turn-why', {
    learn: 'Three points usually make a triangle, but here JK + KL = JL exactly. In a triangle two sides add to more (Triangle Inequality Theorem).',
    teach: 'Watch JK + KL add up to JL.',
    ask: 'Why don\'t J, K and L make a triangle?',
    answer: 'JK + KL = √13 + 2√13 = 3√13 = JL. By the Triangle Inequality Theorem, in a triangle any two sides add to more than the third, so there is no triangle: K lies on segment JL, and the three points are on one line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.ytW.hide());
    await ctx.play(cam(ctx, WD.ytBox, S.eqs.inset(), 0.5));
    // JK + KL, then the two lengths fly in from their lines and add up to JL's
    await ctx.play(S.eqs.add('\\mathrm{JK} + \\mathrm{KL}', { id: 'sum', runTime: 0.5 }).anim);
    await ctx.play(cam(ctx, WD.ytBox, S.eqs.inset(), 0.3));
    await ctx.play(S.eqs.replace('sum', `\\mathrm{JK} + \\mathrm{KL} = ${teal('\\sqrt{13}')} + ${teal('2\\sqrt{13}')} = ${teal('3\\sqrt{13}')} = \\mathrm{JL}`,
      { extra: ['jk', 'kl', 'jl'], key: [[null, '\\sqrt{13}'], [null, '2\\sqrt{13}'], [null, '3\\sqrt{13}']], runTime: 1.4 }));
    const sz = sizeOf(ctx, 18, 14);
    S.ptJ = S.yp.point('J', WD.J, { coords: true, nameDeg: ctx.narrow ? 236 : 205, size: sz });
    S.ptK = S.yp.point('K', WD.Kp, { coords: true, nameDeg: 20, size: sz });
    S.ptL = S.yp.point('L', WD.L, { coords: true, nameDeg: 236, size: sz });
    await ctx.play(LaggedStart([S.ptJ.show(), S.ptK.show(), S.ptL.show()], { lagRatio: 0.6 }));
    S.ytLine = S.yp.line(WD.J, WD.L, { color: K.teal, width: 2.5, arrows: false });
    const u = ctx.uiScale, ls = sizeOf(ctx, 18, 14);
    const along = (p, q, tex) => new Label(teal(tex), { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], size: ls, color: K.teal, dx: -14 * u, dy: 18 * u, align: 'right', z: 22 });
    // the lengths along the line only on a laptop: on a phone they would crowd the names and the axis numbers, and the
    // list above already gives them
    S.ytLens = ctx.narrow ? [] : [along(WD.J, WD.Kp, '\\sqrt{13}'), along(WD.Kp, WD.L, '2\\sqrt{13}')];
    await ctx.play(S.ytLine.show({ runTime: 1 }));
    if (S.ytLens.length) await ctx.play(LaggedStart(S.ytLens.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  // ================================================================== back to the free throw
  beat('back-court-x', {
    learn: 'Back to the free throw: the ball A(0, 7) is $P_1$ and the basket B(15, 10) is $P_2$. Their x-coordinates, $15$ and $0$, go in first.',
    teach: 'Watch 15 and 0 fly into the formula.',
    ask: 'With A(0, 7) as P₁ and B(15, 10) as P₂, what goes into the first parentheses of the formula?',
    answer: 'The x-coordinates, B\'s first: (15 − 0)². The formula becomes AB = √((15 − 0)² + (y₂ − y₁)²).',
  }, async (ctx) => {
    begin(ctx);
    // only the two numbers in the formula are gold: B's label, and its 15, stay white
    paint(ctx, [['15', K.gold, 'tex'], ['0', K.gold, 'tex']]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eqs = eqsOf(ctx);
    camNow(ctx, WD.planeCourtBox, S.eqs.inset());
    S.court = FIG.court(ctx);
    for (const m of S.court.art) m.style.opacity = 0.45;
    S.cp = courtPlane(ctx);
    courtPoints(ctx);
    S.legs = courtLegs(ctx);
    S.legLab = true;
    S.ab = Line(WD.A, WD.B, { stroke: K.teal, width: 2.5, z: 7 });
    await ctx.play(AnimGroup([...S.court.art.map((m) => FadeIn(m, { runTime: 0.8 })), S.cp.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.A.show(), S.B.show(), S.legs.show({ runTime: 0.6 }), Create(S.ab, { runTime: 0.8 })]));
    await ctx.play(S.eqs.add(L_ROOT, { id: 'f' }).anim);
    await ctx.wait(0.3);
    await ctx.play(S.eqs.replace('f', L_CX, { extra: [S.A.label, S.B.label], key: [['P_1P_2', 'AB'], ['x_2', null], ['x_1', null], [null, '15'], [null, '0']], runTime: 1.3 }));
  });

  beat('back-court-y', {
    learn: 'Then the y-coordinates, 10 and 7, go into the second parentheses, again with B\'s first.',
    teach: 'Watch 10 and 7 fly into the formula.',
    ask: 'What goes into the second parentheses?',
    answer: 'The y-coordinates, B\'s first: (10 − 7)². The formula becomes AB = √((15 − 0)² + (10 − 7)²).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.replace('f', L_CY, { extra: [S.B.label, S.A.label], key: [['y_2', null], ['y_1', null], [null, '10'], [null, '7']], runTime: 1.3 }));
  });

  beat('subtract', {
    learn: '$15 - 0 = 15$ and $10 - 7 = 3$: the very legs we found on the court.',
    teach: 'Watch the differences turn into 15 and 3.',
    ask: 'What are 15 − 0 and 10 − 7, and where have we seen them?',
    answer: '15 and 3: the lengths of the two legs on the court, across and up.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('15 - 0 = 15'), TP('10 - 7 = 3')]);
    ctx.say();
    await ctx.play(S.eqs.replace('f', L_SUB, { extra: [S.legs.rise.label], key: [['- 0', null], ['10 - 7', null], [null, '3']], runTime: 1.1 }));
    await ctx.play(S.legs.flash('both'));
  });

  beat('square-add', {
    learn: '$15^2 = 225$ and $3^2 = 9$, which add to 234. So $AB = \\sqrt{234}$ feet.',
    teach: 'Watch the squares add up to 234.',
    ask: 'What is √(15² + 3²)?',
    answer: '15² = 225 and 3² = 9; 225 + 9 = 234, so AB = √234 feet.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('15'), TP('3'), TT('\\sqrt{234}')]);
    ctx.say();
    await ctx.play(S.eqs.note(`${gold('15')}^2 + ${pink('3')}^2 = 225 + 9 = 234`, { id: 'n234', near: 'f' }).anim);
    await ctx.wait(0.3);
    await ctx.play(S.eqs.replace('f', L_SUM, { key: [[`15^2 + 3^2`, '234']], runTime: 1.2 }));
  });

  const RESOLVE_SAY = (g) => {
    if (Math.abs(g - 15.3) <= 1) return 'Your guess was within a foot: well judged. The slanted path is only a little longer than the 15 feet across.';
    if (g > 18.5) return 'Your guess was more than 18 feet, the two legs walked one after the other. The straight path is shorter: about 15.3 feet.';
    if (g >= 17.5) return 'Your guess was near 18, which is 15 + 3: walking the two legs. The straight path is shorter, about 15.3 feet.';
    if (g < 15) return 'Your guess was less than the 15 feet across the floor, but the slanted path is longer than that: about 15.3 feet.';
    return 'Your guess was a little long. The 3-foot rise adds only 0.3 foot to the 15 feet across: about 15.3 feet.';
  };
  beat('resolve', {
    learn: 'The ball is about 15.3 feet from the basket: only 0.3 foot more than the 15 feet across, because the 3-foot rise is small.',
    teach: 'Compare your marker with the blue answer.',
    ask: 'At the release, how far apart are the ball and the basket in a straight line?',
    answer: 'AB = √234, about 15.3 feet: only 0.3 foot more than the 15 feet across, because the 3-foot rise is small. Adding the legs (18 feet) walks around the triangle instead of across it.',
  }, async (ctx) => {
    begin(ctx);
    // no pink 3 here: it would also catch the 3 of "0.3"
    paint(ctx, [TT('15.3'), TG('15')]);
    ctx.say();
    await ctx.play(S.eqs.remove('n234'));
    await ctx.play(S.eqs.replace('f', L_END, { key: [['\\sqrt{234}', '15.3']], runTime: 1.1 }));
    S.nl = NL.line(ctx.scene, { y: nlY(ctx), at: -12, unit: 1.2, span: [10, 25], ticks: { every: 1, label: 5 }, size: sizeOf(ctx, 16, 13), id: 'dist' });
    S.feetWord = Text('feet', { at: [18.9, nlY(ctx)], align: 'left', size: sizeOf(ctx, 15, 13), color: K.muted, z: 22 });
    await ctx.play(cam(ctx, guessBox(ctx), S.eqs.inset(), 0.8));
    await ctx.play(AnimGroup([S.nl.show(), FadeIn(S.feetWord, { runTime: 0.6 })]));
    const m = (S.mark = S.nl.marker({ id: 'dist', range: [10, 25], snap: 0.5, start: 17.5, label: 'Your guess of the distance, in feet' }));
    m.setDraft(S.throwG); m.lock();
    await ctx.wait(ctx.rebuilding ? 0 : 1.6);
    await ctx.play(m.reveal(15.3, { tol: 1 }));
    paint(ctx, [TT('15.3'), TG('15')]);
    ctx.say(RESOLVE_SAY(S.throwG), 'About 15.3 feet.');
    await ctx.play(Indicate(S.ab, { scale: 1.03, runTime: 0.8 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'The distance between $P_1(x_1, y_1)$ and $P_2(x_2, y_2)$ is $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.',
    'It\'s the Pythagorean Theorem: the legs are the difference of the x\'s and the difference of the y\'s.',
    'Signs and order don\'t matter: a squared difference is never negative.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep: the formula, where it comes from, and why signs and order don\'t matter.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The distance between P₁(x₁, y₁) and P₂(x₂, y₂) is √((x₂ − x₁)² + (y₂ − y₁)²). It is the Pythagorean Theorem, with the differences of the x\'s and of the y\'s as the legs. Signs and order don\'t matter, because a squared difference is never negative.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 640 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: an airplane that climbs unusually steeply. How can one number say how steep a path is? Coordinates again.',
    teach: 'Next: Slope',
    ask: 'An airplane climbs 12 meters for every 15 meters it moves forward. How can one number say how steep its path is?',
    answer: 'The next lesson gives every line\'s steepness a number, its slope: the rise divided by the run, read from coordinates.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WD.teaseBox);
    S.plane = FIG.airplane(ctx);
    await ctx.play(S.plane.show());
  });

  root.LESSON = { title: 'The Distance Formula', beats, tint: [] };
})(window);
