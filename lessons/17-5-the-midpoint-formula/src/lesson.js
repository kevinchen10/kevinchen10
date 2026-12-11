// "The Midpoint Formula": the opening quote, then the beats, written for someone meeting the idea for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (wire)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold the x-coordinates and lengths across (x₁, x, x₂; 54; the runs UM and VP₂ and
// their copies RS and ST), pink the y-coordinates (y₁, y, y₂; 45), teal a midpoint's coordinates once found ((x₁ + x₂)/2 in the
// readouts, 27, (27, 22.5), (3.5, −6.5), (−3, 0)), violet the two equal halves P₁M and MP₂. White the points, their names, the wire
// and the axes; gray the grid, numbers, dashed perpendiculars, the circle, the scenery and notes. The learner's guess yellow, the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line, Poly, Dot, ShowPassingFlash } = E;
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
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), vio = (s) => col(K.violet, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const ptSize = (ctx) => sizeOf(ctx, 19, 15);
  const flash = (m) => ShowPassingFlash(m, { color: '#ffffff', runTime: 0.9 });
  const num = (v) => CH10.num(v, { tex: true });
  const pair = (p) => CH17.pairTex(p);
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted quantities in any caption)
  const PATTERNS = ['x_1', 'x_2', 'x', 'y_1', 'y_2', 'y', '54', '45', '27', 'P_1M', 'MP_2', 'UM', 'VP_2', 'RS', 'ST',
    '(27,\\ 22.5)', '(3.5,\\ -6.5)', '(-3,\\ 0)', '(3,\\ -3)', '0'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p, sc) => [p, K.gold, sc], TP = (p, sc) => [p, K.pink, sc], TT = (p, sc) => [p, K.teal, sc], TV = (p, sc) => [p, K.violet, sc];
  const XS = [TG('x_1'), TG('x', 'tex'), TG('x_2')];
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
  const boxU = (...bs) => bs.filter(Boolean).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const hollow = (at, color, o = {}) => new Dot(at, Object.assign({ r: 7, style: { fill: 'none', stroke: color, width: 2.5 }, z: 13 }, o));
  const solid = (at, color, o = {}) => new Dot(at, Object.assign({ r: 5, style: { fill: color, stroke: 'none', width: 0 }, z: 12 }, o));

  // ---------------------------------------------------------------- formulas (KaTeX), colored like the figure
  const vx = gold('x'), vx1 = gold('x_1'), vx2 = gold('x_2'), vy = pink('y'), vy1 = pink('y_1'), vy2 = pink('y_2');
  const EQ0 = `${vio('P_1M')} = ${vio('MP_2')}`;
  const N1 = `${vio('P_1M')} = \\lvert ${vx} - ${vx1} \\rvert = ${vx} - ${vx1}`, N2 = `${vio('MP_2')} = \\lvert ${vx2} - ${vx} \\rvert = ${vx2} - ${vx}`;
  const EQ1 = `${vx} - ${vx1} = ${vx2} - ${vx}`;
  const EQ2 = `2${vx} - ${vx1} = ${vx2}`;
  const EQ3 = `2${vx} = ${vx1} + ${vx2}`;
  const XRES = `${vx} = \\dfrac{${vx1} + ${vx2}}{2}`;
  const YRES = `${vy} = \\dfrac{${vy1} + ${vy2}}{2}`;
  const AVG0 = `\\dfrac{${vx1} + ${vx2}}{2}`;
  const AVG1 = `\\dfrac{${gold('0')} + ${gold('54')}}{2} = ${teal('27')}`;
  const MF = (a, b) => `\\left(${a},\\ ${b}\\right)`;
  const FX = `\\dfrac{${vx1} + ${vx2}}{2}`, FY = `\\dfrac{${vy1} + ${vy2}}{2}`;
  const FX54 = `\\dfrac{${gold('0')} + ${gold('54')}}{2}`, FY45 = `\\dfrac{${pink('0')} + ${pink('45')}}{2}`;
  const CARD = {
    name: 'The Midpoint Formula',
    text: `The midpoint of the segment from \${P_1(${vx1},\\ ${vy1})}$ to \${P_2(${vx2},\\ ${vy2})}$ is \${${MF(FX, FY)}}$.`,
  };
  const cardOf = (ctx) => CH10.card(ctx.scene, CARD, { place: 'bottom', width: ctx.narrow ? 560 : 560 });

  // ================================================================== the hook: a walker on a rising wire
  const wireBox = (ctx) => (ctx.narrow ? [-5, -17, 61, 52] : [-5, -10, 61, 52]);
  const wirePlane = (ctx) => CH17.plane(ctx.scene, { x: WD.wirePlane.x, y: WD.wirePlane.y, ticks: { every: 9, label: 18 }, origin: false, z: 3 });
  const wirePoints = (ctx) => {
    const o = { coords: true, xColor: K.gold, yColor: K.pink, r: 4, size: ptSize(ctx), z: 14 };
    // on a phone A's name goes straight below the origin, clear of the x-axis number 18
    S.pA = S.wp.point('A', WD.A, Object.assign({ nameDeg: ctx.narrow ? -90 : 150 }, o));
    S.pB = S.wp.point('B', WD.B, Object.assign({ nameDeg: 152 }, o));
    // B's name a little higher and further left, so the walker's balance pole (at the top end) stays clear of it
    const u = ctx.uiScale;
    S.pB.label.addUpdater((m) => { m.dx -= 8 * u; m.dy -= 9 * u; });
  };
  // the note sits under the axis numbers once the plane is on
  // right-aligned under the right end of the x-axis, a fixed number of px below it (under the axis numbers and A's name) at any zoom
  const noteDown = (ctx) => { if (S.wire) { const n = S.wire.note; n.at = [WD.ground[1][0] - 2, 0]; n.dy = (ctx.narrow ? 36 : 30) * ctx.uiScale; n.align = 'right'; } };

  beat('wire', {
    learn: 'Steve McPeak, a record-setting tightrope walker, once climbed a wire tilted at 40°, up to 45 feet above the ground, in 71 seconds.',
    teach: 'Watch the walker climb the wire.',
    ask: 'What did the tightrope walker Steve McPeak do on this wire?',
    answer: 'He climbed a wire tilted at 40°, up to 45 feet above the ground, in 71 seconds.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.wire = FIG.wire(ctx, { t: 0 });
    camNow(ctx, wireBox(ctx));
    await ctx.play(S.wire.show());
    await ctx.play(S.wire.walkTo(1, 2.4));
  });

  beat('coords', {
    learn: 'Put the origin at the wire\'s bottom end, A(0, 0). At the top, B(54, 45), he had gone 54 feet across and 45 feet up.',
    teach: 'Read the coordinates of A and B.',
    ask: 'With the origin at the bottom of the wire, what are the coordinates of its two ends, and what do B\'s numbers mean?',
    answer: 'A(0, 0) at the bottom and B(54, 45) at the top: on the way up he went 54 feet across and 45 feet up.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('54'), TP('45')]);
    ctx.say();
    noteDown(ctx);
    S.wp = wirePlane(ctx);
    await ctx.play(S.wp.show({ runTime: 1 }));
    wirePoints(ctx);
    await ctx.play(LaggedStart([S.pA.show(), S.pB.show()], { lagRatio: 0.5 }));
  });

  const HALF = [{ id: 'half', text: '(27,\\ 22.5)', tex: true }, { id: 'x', text: '(27,\\ 45)', tex: true }, { id: 'y', text: '(54,\\ 22.5)', tex: true }];
  beat('halfway-guess', {
    learn: 'Where was he when he was halfway up the wire? Pick the coordinates of the wire\'s midpoint: tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'The wire runs from A(0, 0) to B(54, 45). What are the coordinates of its midpoint, where the walker was halfway up?',
    answer: 'Held until the end of the lesson: (27, 22.5). The Midpoint Formula averages the ends\' coordinates: (0 + 54)/2 = 27 and (0 + 45)/2 = 22.5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.qTag = new Label('(\\,?,\\ ?\\,)', { at: WD.half, align: 'left', dx: 22 * ctx.uiScale, dy: 14 * ctx.uiScale, size: ptSize(ctx), color: K.muted, z: 22 });
    await ctx.play(S.wire.walkTo(0.5, 1.4));
    await ctx.play(FadeIn(S.qTag, { runTime: 0.5 }));
    const w = (S.halfW = options(ctx, HALF));
    await ctx.play(cam(ctx, wireBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.halfG = await ctx.ask(w, { default: 'half' });
    ctx.say('Saved. We\'ll check your pick at the end, once we have a way to find the midpoint of any segment.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  beat('need', {
    learn: 'Whatever you picked, why would it be right? Let\'s find the midpoint of any segment, even one with no end at the origin. Start simple.',
    teach: 'Look at the new segment.',
    ask: 'Why isn\'t a guess on this one wire enough?',
    answer: 'A guess gives no reason why it is right. A rule with a reason must work for any segment, including one with no end at the origin, like the new white one. So we look for one, starting with the simplest case.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.halfW.hide(), fadeOf([S.qTag], 0.4)]));
    await ctx.play(cam(ctx, wireBox(ctx), {}, 0.5));
    const dim = [S.wire.wire, S.wire.walker, S.wire.bar, ...S.wire.scenery, ...S.pA.mobs, ...S.pB.mobs].filter((m) => m.scene);
    await ctx.play(AnimGroup(dim.map((m) => E.Transform(m, { opacity: 0.3 }, { runTime: 0.6 }))));
    const [a, b] = WD.free;
    S.free = Line(a, b, { stroke: K.text, width: 2.5, z: 8 });
    S.freeEnds = [solid(a, K.text), solid(b, K.text)];
    await ctx.play(Create(S.free, { runTime: 0.8 }));
    await ctx.play(AnimGroup(S.freeEnds.map((d) => FadeIn(d, { runTime: 0.4 }))));
  });

  // ================================================================== one dimension
  // the line, numbered from −6 to 8 (numbers only from either-way on); P₁ fixed, P₂ at S.x2 (dragged in either-way), M halfway
  const xM = () => (WD.x1 + S.x2) / 2;
  const p1At = () => [WD.x1, 0], mAt = () => [xM(), 0], p2At = () => [S.x2, 0];
  const oneLine = (ctx) => {
    const u = ctx.uiScale, n = ctx.narrow;
    S.x2 = WD.x2; S.lift = { k: 0 };
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [-6, 8], ticks: { every: 1, label: 0 }, size: sizeOf(ctx, 15, 13), id: 'one' });
    S.d1 = solid(p1At(), K.text); S.dm = solid(mAt(), K.text); S.d2 = solid(p2At(), K.text);
    S.dm.addUpdater((m) => { m.p = mAt(); }); S.d2.addUpdater((m) => { m.p = p2At(); });
    const nm = (tex, at) => new Label(tex, { at, dy: -24 * u, size: ptSize(ctx), color: K.text, z: 14 });
    S.n1 = nm('\\mathrm{P}_1', p1At); S.nm = nm('\\mathrm{M}', mAt); S.n2 = nm('\\mathrm{P}_2', p2At);
    // the gold coordinates under the points: they move down a row when the line's numbers come in
    const co = (tex, at) => { const l = new Label(gold(tex), { at, dy: 26 * u, size: sizeOf(ctx, 20, 17), color: K.gold, z: 14 }); l.addUpdater((m) => { m.dy = (26 + 22 * S.lift.k) * u; }); return l; };
    S.c1 = co('x_1', p1At); S.cm = co('x', mAt); S.c2 = co('x_2', p2At);
    // the halves: thick violet strokes over the white line, each with one tall violet tick, so they read apart from the line's
    // own short white unit ticks
    const half = (p, q) => {
      const h = CH5.seg(ctx.scene, p, q, { color: K.violet, width: 6, z: 11 });
      h.tick = CH5.ticks(ctx.scene, p, q, 1, { len: 22, width: 3, color: K.violet, z: 13 });
      h.draw = (o) => AnimGroup([h.show(o), h.tick.show()]);
      return h;
    };
    S.h1 = half(p1At, mAt); S.h2 = half(mAt, p2At);
    // the numbers: every 1 on a laptop; every 2 on a phone, where every 1 would run together
    S.nums = [];
    for (let c = -6; c <= 8; c++) if (!n || c % 2 === 0) S.nums.push(new Label(num(c), { at: [c, 0], dy: 20 * u, size: n ? 12 : 14, color: K.muted, z: 12 }));
  };
  const oneBox = (ctx) => (ctx.narrow ? [-6.6, -2.4, 8.6, 1.6] : WD.oneBox);

  beat('one-d', {
    learn: 'Simplest case: a segment on one numbered line. Its ends are P₁ and P₂ and its midpoint is M, with coordinates $x_1$, $x$ and $x_2$.',
    teach: 'Find x₁, x and x₂ below.',
    ask: 'On a numbered line, what do we call the coordinates of the ends P₁ and P₂ and of the midpoint M?',
    answer: 'x₁ for P₁, x₂ for P₂ (the small numbers only say which point is which), and x for M, the coordinate we want to find.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    await wipe(ctx);
    ctx.say();
    oneLine(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, oneBox(ctx), S.eqs.inset());
    await ctx.play(S.nl.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([S.d1, S.dm, S.d2].map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.n1, S.nm, S.n2].map((l) => Write(l, { runTime: 0.5 }))));
    await ctx.play(LaggedStart([S.c1, S.cm, S.c2].map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  beat('equal', {
    learn: 'A midpoint splits its segment into two equal halves, so ${P_1M = MP_2}$. The two halves are drawn violet, with one violet tick each.',
    teach: 'Find the two violet halves.',
    ask: 'Why is P₁M = MP₂?',
    answer: 'M is the midpoint of P₁P₂, and a midpoint divides its segment into two equal halves.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('P_1M'), TV('MP_2')]);
    ctx.say();
    await ctx.play(LaggedStart([S.h1.draw({ runTime: 0.6 }), S.h2.draw({ runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(S.eqs.add(EQ0, { id: 'eq' }).anim);
  });

  beat('ruler', {
    learn: 'By the Ruler Postulate, each half is the absolute value of a difference. M is right of P₁, and P₂ right of M, so both are positive: drop the bars.',
    teach: 'Read the two notes under the equation.',
    ask: 'How long are P₁M and MP₂, in terms of the coordinates?',
    answer: 'By the Ruler Postulate a distance is the absolute value of the difference of the coordinates: P₁M = |x − x₁| = x − x₁ and MP₂ = |x₂ − x| = x₂ − x. Here P₂ is right of M and M right of P₁, so both differences are positive.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(S.eqs.note(N1, { id: 'n1', near: 'eq' }).anim);
    await ctx.play(S.eqs.note(N2, { id: 'n2', near: 'eq' }).anim);
  });

  beat('substitute', {
    learn: 'Put the differences in place of the halves: ${x - x_1 = x_2 - x}$.',
    teach: 'Watch the two differences fly in.',
    ask: 'Substituting the two differences into P₁M = MP₂, what equation do we get?',
    answer: 'x − x₁ = x₂ − x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(S.eqs.replace('eq', EQ1, { extra: ['n1', 'n2'], key: [['P_1M', null], ['MP_2', null]], runTime: 1.3 }));
  });

  beat('add-x', {
    learn: 'Add $x$ to both sides. On the left, $x$ and $x$ make $2{x}$: ${2{x} - x_1 = x_2}$.',
    teach: 'Watch the x leave the right side.',
    ask: 'What does adding x to both sides of x − x₁ = x₂ − x give?',
    answer: '2x − x₁ = x₂: on the right −x + x is 0; on the left x + x is 2x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.remove('n1'), S.eqs.remove('n2')]));
    await ctx.play(S.eqs.note(`+\\,${vx}\\ \\text{on both sides}`, { id: 'op', near: 'eq' }).anim);
    await ctx.play(S.eqs.replace('eq', EQ2, { runTime: 1.2 }));
    await ctx.play(S.eqs.remove('op'));
  });

  beat('add-x1', {
    learn: 'Add $x_1$ to both sides, so $2{x}$ stands alone: ${2{x} = x_1 + x_2}$.',
    teach: 'Watch x₁ cross over.',
    ask: 'What does adding x₁ to both sides of 2x − x₁ = x₂ give?',
    answer: '2x = x₁ + x₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(S.eqs.note(`+\\,${vx1}\\ \\text{on both sides}`, { id: 'op', near: 'eq' }).anim);
    await ctx.play(S.eqs.replace('eq', EQ3, { runTime: 1.2 }));
    await ctx.play(S.eqs.remove('op'));
  });

  beat('divide', {
    learn: 'Divide both sides by 2: ${x = \\frac{x_1 + x_2}{2}}$. M\'s coordinate is the ends\' coordinates added, then halved.',
    teach: 'Watch the 2 drop below.',
    ask: 'What does dividing both sides of 2x = x₁ + x₂ by 2 give, and what does it say in words?',
    answer: 'x = (x₁ + x₂)/2: the midpoint\'s coordinate is the sum of the ends\' coordinates, halved.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(S.eqs.note('\\div\\,2\\ \\text{on both sides}', { id: 'op', near: 'eq' }).anim);
    await ctx.play(S.eqs.replace('eq', XRES, { runTime: 1.2 }));
    await ctx.play(S.eqs.remove('op'));
    await ctx.play(AnimGroup([Indicate(S.dm, { scale: 1.6, runTime: 0.8 }), Indicate(S.cm, { scale: 1.3, runTime: 0.8 })]));
  });

  beat('average', {
    learn: 'Adding two numbers and halving gives their *average*, the number halfway between. The wire\'s x-coordinates, $0$ and $54$, average $27$.',
    teach: 'Watch 0 and 54 fly into the average.',
    ask: 'What is the average of two numbers, and what is the average of the wire\'s x-coordinates 0 and 54?',
    answer: 'Their sum divided by 2, the number halfway between them. (0 + 54)/2 = 27.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('0', 'tex'), TG('54'), TT('27')]);
    ctx.say();
    await ctx.play(S.eqs.note(`\\text{the wire: } ${gold('0')} \\text{ and } ${gold('54')}`, { id: 'wn' }).anim);
    await ctx.play(S.eqs.add(AVG0, { id: 'avg', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('avg', AVG1, { extra: ['wn'], key: [['x_1', null], ['x_2', null], [null, '0'], [null, '54']], runTime: 1.3 }));
  });

  // ================================================================== the confession: P₂ was assumed to lie on the right
  beat('confess', {
    learn: 'I have to confess: I assumed P₂ was right of P₁. On the left, the halves are $x_1 - x$ and $x - x_2$ instead. Does the formula survive?',
    teach: 'Look at the gray ghost left of P₁.',
    ask: 'What did the proof assume without saying so, and what changes if it is false?',
    answer: 'That P₂ lies to the right of P₁ (so x₂ > x > x₁). If P₂ is on the left, the halves are x₁ − x and x − x₂, and we must check that the formula still holds.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(S.eqs.clear());
    await ctx.play(cam(ctx, oneBox(ctx), {}, 0.6));
    const u = ctx.uiScale;
    S.ghost = hollow([WD.ghost, 0], K.muted, { r: 6 });
    S.ghostName = new Label('\\mathrm{P}_2\\,?', { at: [WD.ghost, 0], dy: -24 * u, size: ptSize(ctx), color: K.muted, z: 14 });
    S.ghostArrow = Line([S.x2 - 0.4, 1.1], [WD.ghost + 0.4, 1.1], { stroke: K.muted, width: 1.5, dash: '5 5', z: 7 });
    // held a fixed number of px above the line, over the point names (which sit 24 px up), at any zoom
    S.ghostArrow.addUpdater((m, sc) => { const k = (46 * u) / sc.cam.s; m.pts = [[S.x2 - 0.4, k], [WD.ghost + 0.4, k]]; });
    // its head points at the ghost: P₂ moves over there
    S.ghostHead = W.chevron(() => [WD.ghost + 0.4, (46 * u) / ctx.scene.cam.s], [-1, 0], { stroke: K.muted, width: 1.5, len: 9, z: 7 });
    await ctx.play(Create(S.ghostArrow, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.ghostHead, { runTime: 0.3 }), FadeIn(S.ghost, { runTime: 0.4 }), FadeIn(S.ghostName, { runTime: 0.4 })]));
  });

  const sideState = () => ({ l: !!S.leftSeen, r: !!S.rightSeen });
  const sidesDone = () => { const s = sideState(); return s.l && s.r; };
  const sidesText = () => { const s = sideState(); return `${dotMark(s.l)} P₂ left of P₁     ${dotMark(s.r)} P₂ right of P₁`; };
  const SIDES_DONE = 'On the left, $x_1 - x = x - x_2$: the same equation with both sides times −1. So it gives the same $x$, and the halves stay equal.';
  beat('either-way', {
    learn: 'P₂ is now a white dot you can drag; M stays at the average of the ends. Drag P₂ left of P₁, then back to the right. Watch the two halves.',
    teach: 'Drag the white dot P₂ past P₁, then back.',
    ask: 'With P₂ on either side of P₁, is the point at (x₁ + x₂)/2 still the midpoint?',
    answer: 'Yes. With P₂ on the left the halves are x₁ − x and x − x₂, and x₁ − x = x − x₂ is the first equation times −1, so it gives the same x = (x₁ + x₂)/2. The readout shows P₁M = MP₂ at every position.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    S.leftSeen = false; S.rightSeen = false;
    const avg = `\\tfrac{${vx1} + ${vx2}}{2}`;
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'x1', tex: vx1, value: WD.x1, color: K.gold },
      { id: 'x2', tex: vx2, value: () => S.x2, color: K.gold },
      { id: 'avg', tex: avg, value: () => xM(), color: K.teal },
      { id: 'h1', tex: vio('P_1M'), value: () => Math.abs(xM() - WD.x1), color: K.violet },
      { id: 'h2', tex: vio('MP_2'), value: () => Math.abs(S.x2 - xM()), color: K.violet },
    ]));
    S.counter = T(sidesText(), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(AnimGroup([fadeOf([S.ghost, S.ghostName, S.ghostArrow, S.ghostHead], 0.4), cam(ctx, oneBox(ctx), ins(ro.inset(), counterIns(ctx)), 0.6)]));
    await ctx.play(AnimGroup([E.tween(S.lift, { k: 1 }, { runTime: 0.5 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(S.nums.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.08 }));
    S.hp2 = CH10.handle(ctx.scene, p2At(), { id: 'p2', bounds: [-6, 0, 8, 0], snap: 0.5, valueText: (p) => `at ${CH10.num(p[0])}` });
    let told = false;
    const update = () => {
      S.counter.setContent(sidesText());
      Object.assign(ctx.store, { x2: S.x2, l: S.leftSeen, r: S.rightSeen });
      if (sidesDone() && !told) {
        told = true;
        try { ctx.say(SIDES_DONE, 'On either side, the halves stay equal.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.hp2.on('change', (v) => { S.x2 = v.p[0]; ctx.scene.requestRender(); });
    S.hp2.on('release', () => {
      const last = S.hp2.releases[S.hp2.releases.length - 1];
      if (last && last.moved !== false) { if (S.x2 < WD.x1) S.leftSeen = true; else if (S.x2 > WD.x1 && S.leftSeen) S.rightSeen = true; }
      update();
    });
    await ctx.play(S.hp2.show());
    if (ctx.rebuilding) {
      if (ctx.store.x2 !== undefined) { S.hp2.setDraft([ctx.store.x2, 0]); S.x2 = ctx.store.x2; }
      S.leftSeen = !!ctx.store.l; S.rightSeen = !!ctx.store.r;
      S.counter.setContent(sidesText());
      if (sidesDone()) ctx.say(SIDES_DONE, 'On either side, the halves stay equal.');
      S.hp2.lock();
      return;
    }
    await ctx.explore({ done: sidesDone, progress: () => (S.leftSeen ? 1 : 0) + (S.rightSeen ? 1 : 0) });
    S.hp2.lock();
    await moveOn(ctx);
  });

  // ================================================================== two dimensions
  const twoBox = (ctx) => (ctx.narrow ? [-1.6, -3, 12.6, 8.8] : [-1.6, -2.6, 12.6, 8.8]);
  const twoPlane = (ctx) => {
    S.tp = CH17.plane(ctx.scene, { x: WD.twoPlane.x, y: WD.twoPlane.y, numbers: false, z: 2 });
    const o = (deg) => ({ nameDeg: deg, r: 5, size: ptSize(ctx), z: 14 });
    S.q1 = S.tp.point('P1', WD.P1, Object.assign({ name: 'P₁' }, o(165)));
    S.qm = S.tp.point('M', WD.M, Object.assign({ coords: `(${vx},\\ ${vy})` }, o(-35)));
    S.q2 = S.tp.point('P2', WD.P2, Object.assign({ name: 'P₂' }, o(135)));
    S.k1 = CH5.seg(ctx.scene, WD.P1, WD.M, { color: K.violet, width: 3.5, ticks: 1, z: 8 });
    S.k2 = CH5.seg(ctx.scene, WD.M, WD.P2, { color: K.violet, width: 3.5, ticks: 1, z: 8 });
  };

  beat('plane-need', {
    learn: 'Now ${P_1(x_1,\\ y_1)}$ to ${P_2(x_2,\\ y_2)}$ is slanted, midpoint ${M(x,\\ y)}$. No numbered line runs along it for the Ruler Postulate.',
    teach: 'Find M on the slanted segment.',
    ask: 'Why can\'t we reuse the one-line proof directly for a slanted segment?',
    answer: 'The Ruler Postulate measures along a numbered line, and no numbered line runs along a slanted segment.',
  }, async (ctx) => {
    begin(ctx);
    // only M's x and y are tinted; the ends' coordinates are not on screen yet, so they stay white (as TeX tokens of their own,
    // or the x and y inside them would be caught by the M tints)
    paint(ctx, [TG('x', 'tex'), TP('y', 'tex'), ...['x_1', 'y_1', 'x_2', 'y_2'].map((p) => [p, K.text, 'tex'])]);
    await wipe(ctx);
    ctx.say();
    twoPlane(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, twoBox(ctx), S.eqs.inset());
    await ctx.play(S.tp.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([S.k1.show({ runTime: 0.6 }), S.k2.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart([S.q1.show(), S.q2.show(), S.qm.show()], { lagRatio: 0.4 }));
  });

  beat('feet', {
    learn: 'But the x-axis is a numbered line. Drop P₁, M and P₂ straight down onto it. Their feet R, S and T sit at $x_1$, $x$ and $x_2$.',
    teach: 'Watch the points drop to the x-axis.',
    ask: 'Where do the feet R, S and T of P₁, M and P₂ sit on the x-axis, and why?',
    answer: 'At x₁, x and x₂: a point\'s x-coordinate is the number at the foot of the perpendicular dropped from it to the x-axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    const u = ctx.uiScale, dOpt = { to: 'x', mark: false };
    S.dr = [S.tp.drops(S.q1, dOpt), S.tp.drops(S.qm, dOpt), S.tp.drops(S.q2, dOpt)];
    await ctx.play(LaggedStart(S.dr.map((d) => d.show({ runTime: 0.7 })), { lagRatio: 0.4 }));
    const o = { dot: false, nameDeg: -90, size: ptSize(ctx), z: 14 };
    S.fR = S.tp.point('R', WD.R, o); S.fS = S.tp.point('S', WD.S, o); S.fT = S.tp.point('T', WD.T, o);
    const lab = (tex, at) => new Label(gold(tex), { at, dy: 44 * u, size: sizeOf(ctx, 20, 16), color: K.gold, z: 14 });
    S.fx = [lab('x_1', WD.R), lab('x', WD.S), lab('x_2', WD.T)];
    await ctx.play(AnimGroup([S.fR.show(), S.fS.show(), S.fT.show()]));
    await ctx.play(LaggedStart(S.fx.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  const IDEA = [{ id: 'yes', text: 'Yes, S is halfway' }, { id: 'no', text: 'No, S is off-center' }, { id: 'dep', text: 'It depends on the slant' }];
  const IDEA_SAY = {
    yes: 'Right: S is halfway, whatever the slant. We still have to show why. Then the one-line result gives $x$ at once.',
    no: 'S is halfway, whatever the slant. Let\'s prove it: then the one-line result gives $x$ at once.',
    dep: 'S is halfway for every slant. Let\'s prove it: then the one-line result gives $x$ at once.',
  };
  beat('idea', {
    learn: 'If S is the midpoint of RT, the gray one-line result gives $x$ at once. So: is S the midpoint of RT? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'The feet R, S and T of P₁, M and P₂ lie on the x-axis. Is S the midpoint of RT?',
    answer: 'Yes, for every slant (the next steps prove it). Then the one-line result applied to R, S and T gives x = (x₁ + x₂)/2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x', 'tex')]);
    ctx.say();
    await ctx.play(S.eqs.add(`\\text{one line: } ${XRES}`, { id: 'one', color: K.muted }).anim);
    const w = (S.ideaW = options(ctx, IDEA));
    await ctx.play(cam(ctx, twoBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.yes, 'S is halfway; now prove it.');
    await ctx.play(w.reveal('yes'));
    await ctx.wait(1);
  });

  // the idea before the construction: what we know is slanted; the Distance Formula's trick (go around: up, then across) turns
  // each half into pieces along the axes' directions. The question is posed here, with the halves flashing; nothing is drawn yet
  beat('around', {
    learn: 'Only the slanted halves are known equal. As in the Distance Formula, go around each: up, then across. Are the pieces across equal too?',
    teach: 'Watch the two halves flash.',
    ask: 'We know only that the slanted halves are equal. How can we get lengths across, which the x-axis can measure?',
    answer: 'As in the Distance Formula, go around each half: straight up, then straight across. If the pieces across turn out equal (the next steps show they do), they can be copied down onto the x-axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.ideaW.hide());
    await ctx.play(cam(ctx, twoBox(ctx), S.eqs.inset(), 0.5));
    await ctx.play(AnimGroup([flash(S.k1.line), flash(S.k2.line)]));
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
  });

  beat('drops', {
    learn: 'From P₁ go straight up to U, level with M, then across to M. From M go up to V, level with P₂, then across to P₂. Two right triangles.',
    teach: 'Watch the two right triangles draw on.',
    ask: 'Which right triangles do we draw on the two halves, and where are U and V?',
    answer: 'From P₁ straight up to U, level with M, then across to M; from M straight up to V, level with P₂, then across to P₂. Each half is the long side of a right triangle, and the pieces across, UM and VP₂, run in the x direction.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const lo = { corner: 'v', width: 2.5, size: sizeOf(ctx, 18, 14), z: 7 };
    S.t1 = CH17.legs(ctx.scene, WD.P1, WD.M, lo);
    S.t2 = CH17.legs(ctx.scene, WD.M, WD.P2, lo);
    await ctx.play(LaggedStart([S.t1.show({ runTime: 0.8 }), S.t2.show({ runTime: 0.8 })], { lagRatio: 0.5 }));
    const o = { dot: false, nameDeg: 135, size: ptSize(ctx), z: 14 };
    S.pU = S.tp.point('U', WD.U, o); S.pV = S.tp.point('V', WD.V, o);
    await ctx.play(AnimGroup([S.pU.show(), S.pV.show()]));
  });

  beat('corr', {
    learn: 'P₁U ∥ MV, both vertical, and the segment crosses both. So the gray angles at P₁ and M are equal: the Corresponding Angles Property.',
    teach: 'Find the two gray angles at P₁ and M.',
    ask: 'Why are the angles at P₁ and M (between the vertical sides and the segment) equal?',
    answer: 'P₁U and MV are both vertical, so they are parallel, and the segment P₁P₂ is a transversal. The two angles are corresponding angles, so they are equal (the Corresponding Angles Property).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.t1.flash('rise'), S.t2.flash('rise')]));
    const ao = { color: K.muted, width: 2, rpx: sizeOf(ctx, 28, 20), label: '', fill: 0.2, z: 9 };
    S.a1 = AN.arc(ctx.scene, WD.P1, WD.U, WD.M, ao);
    S.a2 = AN.arc(ctx.scene, WD.M, WD.V, WD.P2, ao);
    await ctx.play(LaggedStart([S.a1.show(), S.a2.show()], { lagRatio: 0.5 }));
  });

  const AAS = [{ id: 'aas', text: 'Two angles and a side: AAS' }, { id: 'asa', text: 'Two angles, side between: ASA' }, { id: 'sss', text: 'All three sides: SSS' }];
  const AAS_SAY = {
    aas: 'Right: two angles and a side that isn\'t between them (each half faces a right angle). The AAS Congruence Theorem.',
    asa: 'ASA needs the side between the two angles. The equal halves aren\'t between them; each faces a right angle. So it\'s AAS.',
    sss: 'We know only one pair of sides so far, the halves. With the two pairs of equal angles, that\'s AAS.',
  };
  beat('aas-guess', {
    learn: '△P₁UM and △MVP₂: equal right angles, equal gray angles, equal halves ${P_1M = MP_2}$. Which test makes them congruent? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Triangles P₁UM and MVP₂ have right angles at U and V, equal angles at P₁ and M, and P₁M = MP₂. Which congruence test applies?',
    answer: 'AAS: two angles and a side not between them (each half is opposite a right angle). ASA needs the side between the angles; SSS needs all three sides.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('P_1M'), TV('MP_2')]);
    ctx.say();
    const w = (S.aasW = options(ctx, AAS));
    await ctx.play(cam(ctx, twoBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'aas' });
    paint(ctx);
    ctx.say(AAS_SAY[g] || AAS_SAY.aas, 'Congruent by AAS.');
    await ctx.play(w.reveal('aas'));
    await ctx.wait(1);
  });

  beat('um-vp', {
    learn: 'Congruent triangles have equal matching sides. So their sides across, the runs, are equal: $UM = VP_2$.',
    teach: 'Read the new equation.',
    ask: 'What follows from △P₁UM ≅ △MVP₂ about the sides across?',
    answer: 'Matching sides of congruent triangles are equal, so UM = VP₂.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('UM'), TG('VP_2')]);
    ctx.say();
    await ctx.play(S.aasW.hide());
    await ctx.play(cam(ctx, twoBox(ctx), S.eqs.inset(), 0.5));
    S.t1.set({ colorRun: K.gold }); S.t2.set({ colorRun: K.gold });
    await ctx.play(AnimGroup([S.t1.flash('run'), S.t2.flash('run')]));
    await ctx.play(S.eqs.add(`${gold('UM')} = ${gold('VP_2')}`, { id: 'uv' }).anim);
  });

  beat('copy-down', {
    learn: 'Only level and upright sides: UMSR and VP₂TS are rectangles. Their opposite sides are equal, so each run has a copy below: ${RS = ST}$.',
    teach: 'Watch RS and ST fly into the equation.',
    ask: 'Why is RS = UM and ST = VP₂, and what follows?',
    answer: 'Every side of UMSR and VP₂TS is level or upright, so they are rectangles, which are parallelograms, and a parallelogram\'s opposite sides match (the Parallelogram Sides Property). So RS = UM = VP₂ = ST: RS = ST.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('RS'), TG('ST')]);
    ctx.say();
    S.r1 = Poly([WD.U, WD.M, WD.S, WD.R], { closed: true, stroke: 'none', fill: K.muted, fillOpacity: 0.15, z: 1 });
    S.r2 = Poly([WD.V, WD.P2, WD.T, WD.S], { closed: true, stroke: 'none', fill: K.muted, fillOpacity: 0.15, z: 1 });
    S.rs = Line(WD.R, WD.S, { stroke: K.gold, width: 4, z: 6 });
    S.st = Line(WD.S, WD.T, { stroke: K.gold, width: 4, z: 6 });
    await ctx.play(AnimGroup([FadeIn(S.r1, { runTime: 0.6 }), FadeIn(S.r2, { runTime: 0.6 })]));
    await ctx.play(LaggedStart([Create(S.rs, { runTime: 0.6 }), Create(S.st, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(S.eqs.note(`${gold('RS')} = ${gold('UM')}`, { id: 'c1', near: 'uv' }).anim);
    await ctx.play(S.eqs.note(`${gold('ST')} = ${gold('VP_2')}`, { id: 'c2', near: 'uv' }).anim);
    await ctx.play(S.eqs.replace('uv', `${gold('RS')} = ${gold('ST')}`, { extra: ['c1', 'c2'], key: [['UM', null], ['VP_2', null]], runTime: 1.3 }));
  });

  beat('s-mid', {
    learn: 'RS = ST, so S is the midpoint of RT. On the x-axis the one-line result now applies: ${x = \\frac{x_1 + x_2}{2}}$.',
    teach: 'Watch the one-line result turn white.',
    ask: 'Why does RS = ST give M\'s x-coordinate?',
    answer: 'RS = ST makes S the midpoint of RT. R, S and T lie on the x-axis at x₁, x and x₂, so the one-line result gives x = (x₁ + x₂)/2, and x is M\'s x-coordinate.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, XS);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.remove('c1'), S.eqs.remove('c2'), fadeOf([S.r1, S.r2], 0.5)]));
    await ctx.play(AnimGroup([Indicate(S.fS.label, { scale: 1.4, runTime: 0.8 }), flash(S.rs), flash(S.st)]));
    await ctx.play(S.eqs.replace('one', XRES, { color: K.text, runTime: 1.1 }));
  });

  beat('same-y', {
    learn: 'The same steps, with lines across to the y-axis, give ${y = \\frac{y_1 + y_2}{2}}$.',
    teach: 'Watch the x\'s turn into y\'s.',
    ask: 'How do we find M\'s y-coordinate?',
    answer: 'The same way, with the feet on the y-axis at y₁, y and y₂: y = (y₁ + y₂)/2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('y', 'tex'), TP('y_1'), TP('y_2')]);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.rs, S.st], 0.4), S.eqs.remove('uv')]));
    const u = ctx.uiScale, dOpt = { to: 'y', mark: false };
    S.dy = [S.tp.drops(S.q1, dOpt), S.tp.drops(S.qm, dOpt), S.tp.drops(S.q2, dOpt)];
    const lab = (tex, at) => new Label(pink(tex), { at, align: 'right', dx: -12 * u, size: sizeOf(ctx, 20, 16), color: K.pink, z: 14 });
    S.fy = [lab('y_1', [0, WD.P1[1]]), lab('y', [0, WD.M[1]]), lab('y_2', [0, WD.P2[1]])];
    await ctx.play(LaggedStart(S.dy.map((d) => d.show({ runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.fy.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(S.eqs.add(XRES, { id: 'yl', runTime: 0.4 }).anim);
    await ctx.play(S.eqs.replace('yl', YRES, { key: [['x', 'y'], ['x_1', 'y_1'], ['x_2', 'y_2']], runTime: 1.2 }));
  });

  beat('card', {
    learn: 'That\'s the Midpoint Formula: the midpoint\'s x is the average of the ends\' x\'s, and its y is the average of their y\'s.',
    teach: 'Read the card: the Midpoint Formula.',
    ask: 'What does the Midpoint Formula say?',
    answer: 'The midpoint of the segment from P₁(x₁, y₁) to P₂(x₂, y₂) is ((x₁ + x₂)/2, (y₁ + y₂)/2): average the x\'s, average the y\'s.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx));
    await ctx.play(cam(ctx, twoBox(ctx), ins(S.eqs.inset(), c.inset()), 0.6));
    await ctx.play(c.show());
  });

  // ================================================================== any segment
  const moveState = () => ({ n: S.moves || 0, out: !!S.out });
  const movesDone = () => { const s = moveState(); return s.n >= 3 && s.out; };
  const movesText = () => { const s = moveState(); return `moves: ${Math.min(s.n, 3)} of 3     ${dotMark(s.out)} a point outside quadrant I`; };
  const ANY_DONE = 'Wherever the ends go, averaging their coordinates lands exactly halfway: the two halves always match.';
  beat('any-seg', {
    learn: 'Drag the white dots $P_1$ and $P_2$ into any quadrant. M sits at the averages of their coordinates. Watch its two halves.',
    teach: 'Drag the two white dots to new places.',
    ask: 'When P₁ and P₂ move anywhere, does the point at the averages of their coordinates stay the midpoint?',
    answer: 'Yes: in every position, in every quadrant, P₁M = MP₂, so averaging the coordinates always lands halfway.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const n = ctx.narrow;
    S.moves = 0; S.out = false;
    S.a1 = [1, 1]; S.a2 = [7, 5];
    const p1 = () => S.a1, p2 = () => S.a2, pm = () => CH17.mid(S.a1, S.a2);
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'p1', tex: 'P_1', value: () => pair(S.a1) },
      { id: 'p2', tex: 'P_2', value: () => pair(S.a2) },
      { id: 'm', tex: 'M', value: () => pair(pm()), color: K.teal },
      { id: 'h1', tex: vio('P_1M'), value: () => CH17.dist(S.a1, pm()), color: K.violet },
      { id: 'h2', tex: vio('MP_2'), value: () => CH17.dist(pm(), S.a2), color: K.violet },
    ]));
    S.counter = T(movesText(), counterAt(ctx), { size: n ? 13 : 16, color: K.muted });
    S.ap = CH17.plane(ctx.scene, { x: WD.anyPlane.x, y: WD.anyPlane.y, ticks: { every: 1, label: 2 }, grid: { every: 1, opacity: 0.2 } });
    camNow(ctx, WD.anyBox, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(S.ap.show({ runTime: 1 }));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    S.g1 = CH5.seg(ctx.scene, p1, pm, { color: K.violet, width: 3.5, ticks: 1, z: 8 });
    S.g2 = CH5.seg(ctx.scene, pm, p2, { color: K.violet, width: 3.5, ticks: 1, z: 8 });
    const sz = ptSize(ctx);
    // each end's name sits beyond its end, along the segment; M's name sits off to the side, so no name lies on the segment
    const away = (p, q) => () => { const P = p(), Q = q(); return Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 1e-9 ? 45 : (Math.atan2(P[1] - Q[1], P[0] - Q[0]) * 180) / Math.PI; };
    const aside = () => { const d = away(p2, p1)(); return d > 0 ? d - 90 : d + 90; };
    S.aP1 = S.ap.point('P1', p1, { name: 'P₁', nameDeg: away(p1, p2), dot: false, size: sz });
    S.aP2 = S.ap.point('P2', p2, { name: 'P₂', nameDeg: away(p2, p1), dot: false, size: sz });
    S.aM = S.ap.point('M', pm, { name: 'M', nameDeg: aside, r: 5, size: sz });
    const bounds = WD.anyBounds;
    const vt = (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}`;
    S.ha = CH10.handle(ctx.scene, S.a1.slice(), { id: 'p1', bounds, snap: 1, valueText: vt });
    S.hb = CH10.handle(ctx.scene, S.a2.slice(), { id: 'p2', bounds, snap: 1, valueText: vt });
    let told = false;
    const update = () => {
      S.counter.setContent(movesText());
      Object.assign(ctx.store, { a1: S.a1.slice(), a2: S.a2.slice(), moves: S.moves, out: S.out });
      if (movesDone() && !told) {
        told = true;
        try { ctx.say(ANY_DONE, 'The halves always match.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    const wireUp = (h, key) => {
      h.on('change', (v) => { S[key] = v.p.slice(); ctx.scene.requestRender(); });
      h.on('release', () => {
        const last = h.releases[h.releases.length - 1];
        if (last && last.moved !== false) S.moves += 1;
        if (CH17.quadrant(S.a1) !== 1 || CH17.quadrant(S.a2) !== 1) S.out = true;
        update();
      });
    };
    wireUp(S.ha, 'a1'); wireUp(S.hb, 'a2');
    await ctx.play(AnimGroup([S.g1.show({ runTime: 0.6 }), S.g2.show({ runTime: 0.6 }), S.aP1.show(), S.aP2.show(), S.aM.show(), S.ha.show(), S.hb.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.a1) { S.ha.setDraft(ctx.store.a1); S.a1 = ctx.store.a1.slice(); }
      if (ctx.store.a2) { S.hb.setDraft(ctx.store.a2); S.a2 = ctx.store.a2.slice(); }
      S.moves = ctx.store.moves || 0; S.out = !!ctx.store.out;
      S.counter.setContent(movesText());
      if (movesDone()) ctx.say(ANY_DONE, 'The halves always match.');
      S.ha.lock(); S.hb.lock();
      return;
    }
    await ctx.explore({ done: movesDone, progress: () => Math.min(moveState().n, 3) + (moveState().out ? 1 : 0) });
    S.ha.lock(); S.hb.lock();
    await moveOn(ctx);
  });

  // ================================================================== when halving works
  const HALVE = [{ id: 'origin', text: 'Only if the other end is (0,\u00A00)' }, { id: 'always', text: 'Yes, always' }, { id: 'never', text: 'No, never' }];
  const HALVE_SAY = {
    origin: 'Right: halving (4, −7) gives (2, −3.5), far from this segment. The midpoint is the average, $(3.5,\\ -6.5)$. Halving works only from (0, 0).',
    always: 'Halving (4, −7) gives (2, −3.5), far from this segment. The midpoint is the average, $(3.5,\\ -6.5)$. Halving works only from (0, 0).',
    never: 'It works when the other end is (0, 0): $\\frac{0 + 54}{2}$ is half of 54. Here halving gives (2, −3.5); the midpoint is $(3.5,\\ -6.5)$.',
  };
  beat('half-rule', {
    learn: 'On the wire, the average 27 was half of 54. Does halving one end\'s coordinates always give the midpoint? Try (3, −6) to (4, −7): tap a box.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Does halving the coordinates of one end of a segment always give its midpoint? Test it on the segment from (3, −6) to (4, −7).',
    answer: 'Only when the other end is the origin, where (0 + x₂)/2 is half of x₂. Halving (4, −7) gives (2, −3.5), far from the segment; the midpoint is the average, (3.5, −6.5).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('27'), TG('54')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.hp = CH17.plane(ctx.scene, { x: WD.halfPlane.x, y: WD.halfPlane.y, ticks: { every: 1, label: 1 }, grid: { every: 1, opacity: 0.2 } });
    const w = (S.halveW = options(ctx, HALVE));
    camNow(ctx, WD.halfBox, { bottom: w.inset().bottom });
    await ctx.play(S.hp.show({ runTime: 0.9 }));
    const sz = ptSize(ctx);
    S.hs = Line(WD.H1, WD.H2, { stroke: K.text, width: 2.5, z: 8 });
    S.e1 = S.hp.point('h1', WD.H1, { name: '', coords: true, nameDeg: 180, r: 5, size: sz });
    S.e2 = S.hp.point('h2', WD.H2, { name: '', coords: true, nameDeg: 0, r: 5, size: sz });
    await ctx.play(AnimGroup([Create(S.hs, { runTime: 0.6 }), S.e1.show(), S.e2.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'origin' });
    paint(ctx, [TT('(3.5,\\ -6.5)')]);
    ctx.say(HALVE_SAY[g] || HALVE_SAY.origin, 'Halving works only when one end is (0, 0).');
    await ctx.play(w.reveal('origin'));
    S.hh = hollow(WD.Hhalf, K.muted);
    S.hhL = new Label('\\text{half of } (4,\\ -7)', { at: WD.Hhalf, align: 'left', dx: 14 * ctx.uiScale, size: sizeOf(ctx, 16, 13), color: K.muted, z: 22 });
    S.hm = solid(WD.Hmid, K.teal, { r: 6, z: 13 });
    S.hmL = new Label(teal('(3.5,\\ -6.5)'), { at: WD.Hmid, align: 'right', dx: -12 * ctx.uiScale, dy: 18 * ctx.uiScale, size: sizeOf(ctx, 17, 14), color: K.teal, z: 22 });
    await ctx.play(AnimGroup([FadeIn(S.hh, { runTime: 0.4 }), FadeIn(S.hhL, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeIn(S.hm, { runTime: 0.4 }), Write(S.hmL, { runTime: 0.5 })]));
    await ctx.wait(1);
  });

  // ================================================================== your turn
  // on a phone the axis numbers would sit under C's name and the step labels; the points carry their coordinates
  // on a phone the box hugs the circle (the four boxes stand in a column below it), so the figure grows and the names clear its
  // stroke; it reaches a little right of the circle, so E's name stays clear of the Continue zone
  const ytBox = (ctx) => (ctx.narrow ? WD.ytBoxNarrow : WD.ytBox);
  const ytPlane = (ctx) => { const sp = ctx.narrow ? WD.ytPlaneNarrow : WD.ytPlane; return CH17.plane(ctx.scene, { x: sp.x, y: sp.y, ticks: { every: 1, label: 1 }, numbers: !ctx.narrow, grid: { every: 1, opacity: 0.2 } }); };
  const YT = [{ id: 'f', text: '(-3,\\ 0)', tex: true }, { id: 'mid', text: '(3,\\ -3)', tex: true }, { id: 'neg', text: '(-5,\\ 4)', tex: true }, { id: 'sum', text: '(6,\\ -6)', tex: true }];
  const YT_SAY = {
    f: 'Right: both halves of a diameter are radii, so C is EF\'s midpoint. E to C is 4 left, 2 up; again from C: ${(-3,\\ 0).}$',
    mid: 'Tempting, but no. The next step shows why.',
    neg: '(−5, 4) is E with its signs changed: opposite E across O, not across C. Step from E to C, then the same again: $(-3,\\ 0)$.',
    sum: '(6, −6) adds E\'s and C\'s coordinates. But C is halfway: step from E to C, 4 left and 2 up, then again, to $(-3,\\ 0)$.',
  };
  beat('your-turn', {
    learn: 'Your turn. A circle has center C(1, −2). One end of its diameter EF is E(5, −4). Where is the other end, F? Tap one of the four boxes below.',
    teach: 'Tap one of the four boxes below.',
    ask: 'A circle has center C(1, −2), and E(5, −4) is one end of its diameter EF. What are the coordinates of F?',
    answer: 'F(−3, 0). A diameter is two radii, so the center C is the midpoint of EF: from E to C is 4 left and 2 up, and the same step again from C gives (−3, 0). Check: ((5 − 3)/2, (−4 + 0)/2) = (1, −2).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.yp = ytPlane(ctx);
    const w = (S.ytW = rowOptions(ctx, YT, { markWrong: true }));
    camNow(ctx, ytBox(ctx), { bottom: w.inset().bottom });
    await ctx.play(S.yp.show({ runTime: 0.9 }));
    S.circ = new E.Arc(WD.C, Math.sqrt(WD.R2), 0, 360, { stroke: K.muted, width: 2, z: 4 });
    await ctx.play(Create(S.circ, { runTime: 1 }));
    const sz = ptSize(ctx);
    S.pC = S.yp.point('C', WD.C, { coords: true, nameDeg: 20, r: 5, size: sz });
    S.pE = S.yp.point('E', WD.E, { coords: true, nameDeg: 0, r: 5, size: sz });
    await ctx.play(LaggedStart([S.pC.show(), S.pE.show()], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'f' });
    paint(ctx, [TT('(-3,\\ 0)')]);
    ctx.say(YT_SAY[g] || YT_SAY.f, 'F(−3, 0).');
    await ctx.play(w.reveal('f'));
    await ctx.wait(1);
  });

  const CHECK = `\\text{check: } \\left(\\tfrac{5 + (-3)}{2},\\ \\tfrac{-4 + 0}{2}\\right) = (1,\\ -2)`;
  beat('your-turn-why', {
    learn: '$(3,\\ -3)$ is the midpoint of EC, halfway to the center. But here C is the midpoint, and F is the far end: take the step from E to C twice.',
    teach: 'Follow the two equal steps from E to F.',
    ask: 'Why is (3, −3) wrong?',
    answer: '(3, −3) is the midpoint of E and C, which the formula gives when E and C are the ends. Here C is the midpoint and F is the unknown end: the step from E to C (4 left, 2 up), taken again from C, reaches F(−3, 0).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [['(3,\\ -3)', K.guess]]);
    ctx.say();
    // a gray check line beside the figure (above it on a phone): the Midpoint Formula on E and F gives back C
    S.eqs = eqsOf(ctx, { maxNarrow: 1 });
    await ctx.play(S.ytW.hide());
    await ctx.play(cam(ctx, ytBox(ctx), S.eqs.inset(), 0.6));
    const u = ctx.uiScale;
    S.yY = hollow(WD.Y, K.guess);
    S.yYL = new Label('(3,\\ -3)', { at: WD.Y, align: 'left', dx: 12 * u, dy: -14 * u, size: sizeOf(ctx, 17, 14), color: K.guess, z: 22 });
    S.ec = Line(WD.E, WD.C, { stroke: K.guess, width: 2, dash: '6 5', z: 6 });
    await ctx.play(AnimGroup([Create(S.ec, { runTime: 0.6 }), FadeIn(S.yY, { runTime: 0.4 }), FadeIn(S.yYL, { runTime: 0.5 })]));
    const lo = { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, size: sizeOf(ctx, 17, 14), arrows: true, mark: false, z: 7 };
    S.s1 = CH17.legs(ctx.scene, WD.E, WD.C, lo);
    // the blue dot walks along E → C → F: t from 0 to 1 is the first step, 1 to 2 the second
    S.walk = { t: 0 };
    S.walker = solid(WD.E, K.truth, { r: 6, z: 15 });
    S.walker.addUpdater((m) => { const t = S.walk.t; m.p = t <= 1 ? FIG.lerp(WD.E, WD.C, t) : FIG.lerp(WD.C, WD.F, t - 1); });
    await ctx.play(AnimGroup([FadeIn(S.walker, { runTime: 0.3 }), S.s1.show({ runTime: 0.8 })]));
    await ctx.play(E.tween(S.walk, { t: 1 }, { runTime: 0.9 }));
    // on a phone the second, equal step goes unlabeled: its labels would sit on the first step's
    S.s2 = CH17.legs(ctx.scene, WD.C, WD.F, ctx.narrow ? Object.assign({}, lo, { labels: {} }) : lo);
    await ctx.play(S.s2.show({ runTime: 0.8 }));
    await ctx.play(E.tween(S.walk, { t: 2 }, { runTime: 0.9 }));
    S.pF = S.yp.point('F', WD.F, { coords: true, nameDeg: 150, r: 5, size: ptSize(ctx), color: K.truth });
    S.diam = Line(WD.E, WD.F, { stroke: K.truth, width: 2.5, z: 5 });
    await ctx.play(AnimGroup([S.pF.show(), Create(S.diam, { runTime: 0.8 })]));
    await ctx.play(S.eqs.add(CHECK, { id: 'chk', color: K.muted }).anim);
  });

  // ================================================================== back to the wire
  beat('back-wire', {
    learn: 'Back to the wire, from A(0, 0) to B(54, 45). Put its x-coordinates, $0$ and $54$, into the Midpoint Formula.',
    teach: 'Watch 0 and 54 fly into the formula.',
    ask: 'What do we substitute into the Midpoint Formula for the wire\'s x-coordinates?',
    answer: 'x₁ = 0 (A) and x₂ = 54 (B): the x-coordinate of the midpoint is (0 + 54)/2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('0', 'tex'), TG('54')]);
    await wipe(ctx, 0.6);
    ctx.say();
    S.wire = FIG.wire(ctx, { t: 1 });
    noteDown(ctx);
    S.wp = wirePlane(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, wireBox(ctx), S.eqs.inset());
    await ctx.play(AnimGroup([S.wire.show(), S.wp.show({ runTime: 1 })]));
    wirePoints(ctx);
    await ctx.play(AnimGroup([S.pA.show(), S.pB.show()]));
    await ctx.play(S.eqs.add(MF(FX, FY), { id: 'mf', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('mf', MF(FX54, FY), { extra: [S.pA.label, S.pB.label], key: [['x_1', null], ['x_2', null], [null, '0'], [null, '54']], runTime: 1.3 }));
  });

  const RESOLVE_SAY = {
    half: 'Your pick was right: $(27,\\ 22.5)$, the averages of the ends\' coordinates. Here that\'s half of B\'s, because A is the origin.',
    x: '(27, 45) keeps B\'s full height. Halfway along the wire he was also halfway up: $(27,\\ 22.5)$.',
    y: '(54, 22.5) is halfway up but all the way across. The midpoint averages both coordinates: $(27,\\ 22.5)$.',
  };
  beat('resolve', {
    learn: 'Then the y-coordinates, 0 and 45. Halfway up the wire, he was at $(27,\\ 22.5)$. Compare that with the pick you saved.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'Where was the walker halfway up the wire?',
    answer: 'At ((0 + 54)/2, (0 + 45)/2) = (27, 22.5). It is half of B\'s coordinates only because the other end, A, is the origin.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('45'), TT('(27,\\ 22.5)')]);
    ctx.say();
    await ctx.play(S.eqs.replace('mf', MF(FX54, FY45), { extra: [S.pA.label, S.pB.label], key: [['y_1', null], ['y_2', null]], runTime: 1.3 }));
    await ctx.play(S.eqs.add(`= ${teal('(27,\\ 22.5)')}`, { id: 'ans' }).anim);
    S.mid = solid(WD.half, K.teal, { r: 5, z: 11 });
    // the answer takes the place of the gray (?, ?) tag of the guess beat
    S.ansTag = new Label(teal('(27,\\ 22.5)'), { at: WD.half, align: 'left', dx: 22 * ctx.uiScale, dy: 14 * ctx.uiScale, size: ptSize(ctx), color: K.teal, z: 22 });
    await ctx.play(AnimGroup([S.wire.walkTo(0.5, 1.4), FadeIn(S.mid, { runTime: 0.6 })]));
    await ctx.play(Write(S.ansTag, { runTime: 0.6 }));
    const w = (S.halfW = options(ctx, HALF));
    w.setDraft(S.halfG); w.lock();
    await ctx.play(cam(ctx, wireBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1);
    paint(ctx, [TT('(27,\\ 22.5)')]);
    ctx.say(RESOLVE_SAY[S.halfG] || RESOLVE_SAY.half, 'Halfway up: (27, 22.5).');
    await ctx.play(w.reveal('half'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `The midpoint of $P_1(x_1, y_1)$ and $P_2(x_2, y_2)$ is $\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$: average the x's, average the y's.`,
    'Halving one end\'s coordinates gives the midpoint only when the other end is the origin.',
    'Given the midpoint and one end, take the step from that end to the midpoint again to reach the other end.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep: the formula, when halving works, and how to work backward from a midpoint.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The midpoint of P₁(x₁, y₁) and P₂(x₂, y₂) is ((x₁ + x₂)/2, (y₁ + y₂)/2). Halving one end\'s coordinates works only when the other end is the origin. Given the midpoint and one end, repeat the step from that end to the midpoint to reach the other end.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x_1'), TG('x_2'), TP('y_1'), TP('y_2')]);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 720 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: in 1637, Descartes joined algebra and geometry. With coordinates, algebra alone can prove theorems about figures.',
    teach: 'Next: Coordinate Proofs',
    ask: 'How can coordinates prove a theorem about every figure of a kind?',
    answer: 'The next lesson places a coordinate system on a figure, names its points with letters, and proves the theorem by algebra (the Distance and Midpoint Formulas).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WD.pageBox);
    S.page = FIG.page(ctx);
    await ctx.play(S.page.show());
  });

  root.LESSON = { title: 'The Midpoint Formula', beats, tint: [] };
})(window);
