// "The Tangent Ratio": the opening quote, then the beats, written for someone meeting the tangent for the first time: every
// triangle, side and angle is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (train-collision) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (one per quantity, for the whole lesson): the leg across from the angle at A, BC, gold (the car's 14 ft, EF, the
// person's 70 in, the palm tree's 21 ft, the street's rise h); the leg beside it, AC, lavender (the car's length x, DF, the
// shadows, the street's 120 m); the hypotenuse violet; the angle at A (and D) teal; the angle at B pink when it is the focus.
// Corner letters, right-angle marks and the words opposite, adjacent and hypotenuse white; trains, wheels, the sun, the palm tree,
// the stick figure and notes gray. The learner's guess is yellow and the truth blue; green and red only mean right and
// wrong. Captions take the colors of the lengths and angles they name (tint), never more than three in one caption.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6, CH11 = root.CH11;
  const TR = FIG.TR, CAR = FIG.CAR, ROLE = FIG.ROLE, TURN = FIG.TURN, SH = FIG.SH, PALM = FIG.PALM, ST = FIG.ST;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const onStage = (m) => m && m.scene;
  const flat = (ms) => [...new Set([ms].flat(Infinity).filter(onStage))];
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  // insets from several HUD pieces: the larger of each side wins
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 1) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const mr = (s) => `\\mathrm{${s}}`;
  // the lesson's colored symbols, as they are written in equation lines
  const gBC = col(K.gold, mr('BC')), gEF = col(K.gold, mr('EF')), lAC = col(K.lav, mr('AC')), lDF = col(K.lav, mr('DF'));
  const Lx = col(K.lav, 'x'), Gh = col(K.gold, 'h');
  const D15 = col(K.teal, '15^\\circ'), D40 = col(K.teal, '40^\\circ'), D30 = col(K.teal, '30^\\circ'), D45 = col(K.teal, '45^\\circ'), D60 = col(K.pink, '60^\\circ');
  const tA = col(K.teal, 'A');
  // an instant step inside a Succession: fn runs when the Succession reaches it (and on an instant replay, in order)
  const step = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  const eqsOf = (ctx, o = {}) => CH11.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 330 }, o));
  // the column of equations when the table is on stage too: above the figure on a laptop (the table is at the right),
  // under it on a phone (the table is at the top)
  const eqsBeside = (ctx) => eqsOf(ctx, { place: ctx.narrow ? 'bottom' : 'top', maxNarrow: 2 });
  const tableOf = (ctx) => CH11.table(ctx.scene, { kinds: ['tan'], size: ctx.narrow ? 16 : 18, rowsShown: 7 });
  const card = (ctx, spec) => CH6.card(ctx, spec, { place: 'bottom' });
  // a gray counter for an explore, just above the subtitle band
  const counterAt = (ctx) => [midX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // recolor a side (a CH5.seg), keeping its label
  function recolor(segm, color, runTime = 0.5) {
    return Succession([E.Transform(segm.line, { stroke: color }, { runTime }), step(() => segm.set({ color }))]);
  }
  // write a label onto a side, fading the old one first (by opacity only, so the Succession never takes it off the stage
  // after Write has put the same label back)
  function relabel(segm, label, color) {
    const lab = segm.label;
    let swapped = false;
    const old = lab && lab.scene
      ? new E.Anim({ runTime: 0.3 }, { update: (a) => { if (!swapped) lab.style.opacity = 1 - a; } })
      : Wait(0.01);
    const swap = step(() => { swapped = true; segm.set({ label, labelColor: color }); if (segm.label) segm.label.style.opacity = 1; });
    return Succession([old, swap, Write(segm.label, { runTime: 0.5 })]);
  }
  const gray = { stroke: K.muted, width: 2, z: 3 };
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const nameSize = (ctx) => (ctx.narrow ? 19 : 22);
  // a right triangle in the lesson's side colors: BC gold, AC lavender, AB violet
  const colored = (labels = {}) => ({
    BC: { color: K.gold, label: labels.BC || '' }, CA: { color: K.lav, label: labels.CA || '' }, AB: { color: K.peri, label: labels.AB || '' },
  });
  // a gray stick figure standing at foot, h tall
  function stickMobs(foot, h) {
    const s = FIG.stick(foot, h);
    return [new PathMob(s.head, Object.assign({ closed: true }, gray)), new PathMob(s.body, gray), new PathMob(s.arms, gray), new PathMob(s.legs, gray)];
  }
  const ground = (x0, x1) => new PathMob([[x0, 0], [x1, 0]], { stroke: K.muted, width: 1.5, z: 2 });

  // ================================================================== the hook: two trains on one track
  function trainMobs(ctx) {
    const n = ctx.narrow, P = S.P;
    const g = { stroke: K.muted, width: 2, z: 4 };
    const wheel = () => new E.Dot([0, 0], { r: 4, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 4 });
    const left = FIG.leftKinds(n).flatMap((kind, i) => {
      const body = new PathMob([[0, 0], [1, 0], [1, 1]], Object.assign({ closed: true }, g));
      body.addUpdater((m) => { m.pts = FIG.leftCars(n, P, S.s)[i].poly; });
      const ws = [0, 1].map((j) => { const d = wheel(); d.addUpdater((m) => { m.p = FIG.leftCars(n, P, S.s)[i].wheels[j]; }); return d; });
      return [body, ...ws];
    });
    const right = FIG.rightCars(n, 0).map((poly, i) => {
      const m = new PathMob(poly, Object.assign({ closed: true }, g));
      m.addUpdater((mm) => { mm.pts = FIG.rightCars(n, S.dx)[i]; });
      return m;
    });
    const rightWheels = FIG.rightWheels(n, 0).map((p, i) => { const d = wheel(); d.addUpdater((m) => { m.p = FIG.rightWheels(n, S.dx)[i]; }); return d; });
    const box = n ? TR.narrowBox : TR.box;
    return {
      track: new PathMob([[-14, TR.rail], [14, TR.rail]], { stroke: K.muted, width: 1.5, z: 2 }),
      note: Text('not to scale', { at: [box[2] - 0.3, TR.rail - 0.75], align: 'right', size: n ? 13 : 15, color: K.muted, z: 5 }),
      left, right, rightWheels,
    };
  }

  beat('train-collision', {
    learn: 'Two trains are heading toward each other on the same track. In 1895, someone patented a strange way for them not to crash.',
    teach: 'Watch the two trains roll in.',
    ask: 'What problem does the 1895 invention solve?',
    answer: 'Two trains meeting on one track: instead of crashing, one train can get past the other.',
  }, async (ctx) => {
    reset();
    S.narrow = ctx.narrow;
    ctx.say();
    frameNow(ctx, ctx.narrow ? TR.narrowBox : TR.box);
    S.P = FIG.trainPath(ctx.narrow);
    S.sStop = FIG.arcAtX(S.P, TR.stopX);
    S.s = S.sStop - TR.start; S.dx = TR.start;
    const t = (S.train = trainMobs(ctx));
    await ctx.play(AnimGroup([Create(t.track, { runTime: 0.8 }), FadeIn(t.note, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([FadeIn([...t.left, ...t.right, ...t.rightWheels], { runTime: 0.5 })]));
    await ctx.play(E.tween(S, { s: S.sStop, dx: 0 }, { runTime: 2.4 }));
  });

  beat('ramp-car', {
    learn: 'The right train ends in special cars with slanted rails on top. The left train runs up the slope, along rails over the roofs, and back down.',
    teach: 'Watch one train ride over the other.',
    ask: 'How does one train get past the other?',
    answer: 'The other train’s end cars have slanted rails on top; the train runs up one, along rails laid over the roofs, and down the other end car.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.train.right[0], { scale: 1.15, runTime: 0.8 }));
    await ctx.play(E.tween(S, { s: FIG.overArc(ctx.narrow) }, { runTime: 4.2 }));
  });

  // ---------------------------------------------------------------- the end car, to scale
  function carTriangle(ctx, labels) {
    return CH11.right(ctx.scene, { A: CAR.A, B: CAR.B, C: CAR.C }, { size: nameSize(ctx), sides: colored(labels) });
  }
  const carWheels = () => CAR.wheels.map((p) => new E.Dot(p, { r: 6, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 4 }));
  const carRegion = (ctx, i) => FIG.union(CAR.box, S.T.region(0.5, { insets: i }));

  beat('end-car-triangle', {
    learn: 'The end car is nearly a right triangle. Its ramp must reach the other cars’ roofs, 14 feet up, rising at $15^\\circ$. How long must it be?',
    teach: 'Read the car’s height and its angle.',
    ask: 'What do we know about the end car, and what do we want?',
    answer: 'It is nearly a right triangle 14 feet high, the height of the other cars’ roofs its ramp must reach, and the ramp rises at 15°; we want its length along the track.',
  }, async (ctx) => {
    ctx.say();
    const t = S.train;
    // the first end car is replaced by a copy that grows into the end car drawn to scale (1 unit = 4 ft)
    const R0 = FIG.rampTri();
    S.grow = 0;
    S.morph = new PathMob([R0.A, R0.C, R0.B], { closed: true, stroke: K.muted, width: 2, z: 4 });
    S.morph.addUpdater((m) => { m.pts = [FIG.lerpP(R0.A, CAR.A, S.grow), FIG.lerpP(R0.C, CAR.C, S.grow), FIG.lerpP(R0.B, CAR.B, S.grow)]; });
    if (t.right[0].scene) ctx.scene.remove(t.right[0]);
    ctx.scene.add(S.morph);
    S.T = carTriangle(ctx, { BC: '14\\text{ ft}', CA: '?' });
    S.T.mark('A', { color: K.teal, label: '15^\\circ', radius: 40 });
    S.wheels = carWheels();
    await ctx.play(AnimGroup([fadeAll([t.track, t.note, t.left, t.right.slice(1), t.rightWheels], 0.8), E.tween(S, { grow: 1 }, { runTime: 1.8 }), frame(ctx, carRegion(ctx), {}, 1.8)]));
    S.train = null;
    await ctx.play(AnimGroup([S.T.show(), FadeOut(S.morph, { runTime: 0.8 }), FadeIn(S.wheels, { runTime: 0.6 })]));
    S.morph = null;
    await ctx.play(S.T.mark('A').show());
    await ctx.play(AnimGroup([flashSeg(CAR.C, CAR.B, K.gold), Indicate(S.T.side('CA').label, { scale: 1.5, runTime: 1 })]));
  });

  const LEN_OPTS = [{ id: 'l14', text: '14 ft' }, { id: 'l24', text: '24 ft' }, { id: 'l52', text: '52 ft' }];
  beat('length-guess', {
    learn: 'Guess the end car’s length now: 14, 24 or 52 feet? We’ll check your guess at the end.',
    teach: 'Tap 14 ft, 24 ft or 52 ft below.',
    ask: 'The end car is 14 feet high and its ramp rises at 15°. How long is it?',
    answer: 'Held until the end: about 52 feet. The lesson builds the tool that finds it.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, LEN_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, carRegion(ctx, i), i, 0.6), w.show()]));
    S.lenGuess = await ctx.ask(w, { default: 'l52' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ---------------------------------------------------------------- need: the special triangles only know 30°, 45° and 60°
  function ghost(ctx, foot, deg, words) {
    const z = 3, y = -0.62;
    const slope = new PathMob([foot, CAR.B], { stroke: K.muted, width: 2, dash: '6 5', z });
    const arc = AN.arc(ctx.scene, foot, CAR.C, CAR.B, { dir: 'short', right: false, color: K.muted, rpx: ctx.narrow ? 22 : 30, label: `${deg}^\\circ`, labelColor: K.muted, size: ctx.narrow ? 14 : 16, z });
    const tick = (x) => new PathMob([[x, y + 0.14], [x, y - 0.14]], { stroke: K.muted, width: 1.5, z });
    const bar = [new PathMob([[foot[0], y], [CAR.C[0], y]], { stroke: K.muted, width: 1.5, z }), tick(foot[0]), tick(CAR.C[0])];
    const lab = Text(words, { at: [(foot[0] + CAR.C[0]) / 2, y], size: ctx.narrow ? 13 : 15, color: K.muted, z, dy: 14 * ctx.uiScale });
    const mobs = [slope, arc, ...bar, lab];
    const show = Succession([Create(slope, { runTime: 0.7 }), AnimGroup([arc.show(), ...bar.map((m) => Create(m, { runTime: 0.5 })), Write(lab, { runTime: 0.5 })])]);
    return { mobs, show };
  }

  beat('need', {
    learn: 'At 45° the legs are equal: a 14-foot car. At 30° it is $14\\sqrt{3}$, about 24 feet. At $15^\\circ$ no theorem we know works.',
    teach: 'Watch the 45° and 30° ramps.',
    ask: 'Why can’t the theorems we know find the 15° car’s length?',
    answer: 'They only cover 45° (legs equal: a 14-foot car) and 30°-60° (the car would be 14√3, about 24 feet). At 15° no theorem we know applies; we need a tool for any angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(frame(ctx, carRegion(ctx), {}, 0.6));
    const g45 = ghost(ctx, CAR.ghost45, 45, '14 ft');
    await ctx.play(g45.show);
    await ctx.wait(0.8);
    await ctx.play(fadeAll(g45.mobs, 0.5));
    const g30 = ghost(ctx, CAR.ghost30, 30, 'about 24 ft');
    await ctx.play(g30.show);
    await ctx.wait(0.8);
    await ctx.play(fadeAll(g30.mobs, 0.5));
    await ctx.play(AnimGroup([flashSeg(CAR.A, CAR.B, K.peri), S.T.mark('A').flash()]));
  });

  // ================================================================== the idea: right triangles with an equal acute angle
  const TWO = (ctx) => FIG.TWO(ctx.narrow);
  function twoTriangles(ctx) {
    const P = TWO(ctx), o = { size: nameSize(ctx) };
    S.T1 = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, o);
    S.T2 = CH11.right(ctx.scene, { A: P.D, B: P.E, C: P.F }, Object.assign({ names: { A: 'D', B: 'E', C: 'F' } }, o));
    for (const T of [S.T1, S.T2]) T.mark('A', { color: K.teal, label: '35^\\circ', radius: ctx.narrow ? 22 : 34 });
  }
  const twoRegion = (ctx, i) => FIG.union(TWO(ctx).box, S.T1.region(0.5, { insets: i }), S.T2.region(0.5, { insets: i }));

  const IDEA_OPTS = [{ id: 'yes', text: 'Yes, always' }, { id: 'same', text: 'Only if the same size' }, { id: 'no', text: 'Not always' }];
  const IDEA_SAY = {
    yes: 'Always: the right angles match and $\\angle A$ = $\\angle D$, so the A.A. Similarity Theorem makes them similar.',
    same: 'Size doesn’t matter. Two pairs of equal angles, the right angles and $\\angle A$ = $\\angle D$, make them similar by A.A.',
    no: 'They always are: the right angles match and the $35^\\circ$ angles match. Two pairs of equal angles make them similar by A.A.',
  };
  beat('idea-guess', {
    learn: 'An idea: compare right triangles that share an angle. These two, of different sizes, each have a $35^\\circ$ angle. Must they be similar?',
    teach: 'Tap one of the three answers below.',
    ask: 'Two right triangles of different sizes each have a 35° angle. Must they be similar?',
    answer: 'Yes, always: the right angles are equal and ∠A = ∠D, two pairs of equal angles, so the A.A. Similarity Theorem applies.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.wheels = null;
    ctx.say();
    twoTriangles(ctx);
    const w = (S.opts = options(ctx, IDEA_OPTS));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, twoRegion(ctx, i), i);
    await ctx.play(LaggedStart([S.T1.show(), S.T2.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.T1.mark('A').show(), S.T2.mark('A').show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.yes, 'Always similar, by A.A.');
    await ctx.play(w.reveal('yes'));
    // the two equal angles; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([S.T1.mark('A').flash(), S.T2.mark('A').flash()]));
  });

  beat('two-triangles', {
    learn: 'Similar triangles have proportional sides. The legs across from the $35^\\circ$ angles match, and so do the legs beside them.',
    teach: 'Read the proportion beside the triangles.',
    ask: 'What proportion do the two similar triangles give?',
    answer: '△ABC ∼ △DEF, so BC/EF = AC/DF: BC and EF lie across from the 35° angles, AC and DF beside them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, twoRegion(ctx, q.inset()), q.inset(), 0.6));
    const T1 = S.T1, T2 = S.T2;
    await ctx.play(AnimGroup([recolor(T1.side('BC'), K.gold), recolor(T2.side('BC'), K.gold)]));
    await ctx.play(AnimGroup([recolor(T1.side('CA'), K.lav), recolor(T2.side('CA'), K.lav), recolor(T1.side('AB'), K.peri), recolor(T2.side('AB'), K.peri)]));
    await ctx.play(q.add('\\triangle ABC \\sim \\triangle DEF', { id: 'sim' }).anim);
    await ctx.play(q.add(`\\frac{${gBC}}{${gEF}} = \\frac{${lAC}}{${lDF}}`, { id: 'p' }).anim);
    const P = TWO(ctx);
    await ctx.play(AnimGroup([flashSeg(P.C, P.B, K.gold), flashSeg(P.F, P.E, K.gold)]));
    await ctx.play(AnimGroup([flashSeg(P.A, P.C, K.lav), flashSeg(P.D, P.F, K.lav)]));
  });

  beat('swap', {
    learn: 'To keep each fraction inside one triangle, multiply both sides by $\\mathrm{EF}$ and divide both by $\\mathrm{AC}$.',
    teach: 'Watch EF and AC trade places.',
    ask: 'How does BC/EF = AC/DF become a statement about each triangle by itself?',
    answer: 'Multiplying both sides by EF and dividing both by AC gives BC/AC = EF/DF: each ratio now compares the leg across from the 35° angle with the leg beside it, in one triangle.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('sim'));
    await ctx.play(q.note(`\\times ${gEF},\\ \\div ${lAC} \\text{ on both sides}`, { id: 'sn', near: 'p' }).anim);
    await ctx.play(q.replace('p', `\\frac{${gBC}}{${lAC}} = \\frac{${gEF}}{${lDF}}`, { runTime: 1.4 }));
    const P = TWO(ctx);
    await ctx.play(AnimGroup([flashSeg(P.C, P.B, K.gold), flashSeg(P.A, P.C, K.lav)]));
    await ctx.play(AnimGroup([flashSeg(P.F, P.E, K.gold), flashSeg(P.D, P.F, K.lav)]));
  });

  beat('same-ratio', {
    learn: 'Measured, both ratios come out 0.700. So this ratio depends only on the angle, $35^\\circ$ here, not on the triangle’s size.',
    teach: 'Compare the two ratios.',
    ask: 'What does BC/AC = EF/DF tell us about the ratio of the legs?',
    answer: 'It is the same in every right triangle with that acute angle (0.700 for 35°): it depends only on the angle, not on the size.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, T1 = S.T1, T2 = S.T2;
    await ctx.play(q.remove('sn'));
    await ctx.play(AnimGroup([relabel(T1.side('BC'), '2.80', K.gold), relabel(T1.side('CA'), '4', K.lav), relabel(T2.side('BC'), '4.20', K.gold), relabel(T2.side('CA'), '6', K.lav)]));
    const i = q.inset();
    await ctx.play(frame(ctx, twoRegion(ctx, i), i, 0.5));
    await ctx.play(q.add(`\\frac{${col(K.gold, '2.80')}}{${col(K.lav, '4')}} = 0.700`, { id: 'r1' }).anim);
    await ctx.play(q.add(`\\frac{${col(K.gold, '4.20')}}{${col(K.lav, '6')}} = 0.700`, { id: 'r2' }).anim);
    await ctx.play(AnimGroup([Indicate(q.line('r1'), { scale: 1.15, runTime: 0.9 }), Indicate(q.line('r2'), { scale: 1.15, runTime: 0.9 })]));
  });

  // ---------------------------------------------------------------- drag C: the 15° ramp at every length
  const rampTrack = () => CH11.onSegment(CAR.track[0], CAR.track[1], { snapT: CAR.snapT });
  const rC = () => [S.cx, 0], rB = () => [S.cx, S.cx * FIG.tan(15)];
  const DRAG_DONE = ['The legs change, but $\\mathrm{BC} \\div \\mathrm{AC}$ stays about 0.268. Every $15^\\circ$ ramp has the same ratio, whatever its size.', 'The ratio stays about 0.268.'];
  beat('drag-size', {
    learn: 'Test it on the $15^\\circ$ ramp. Drag the white dot at C to make the car longer or shorter, and watch $\\mathrm{BC} \\div \\mathrm{AC}$.',
    teach: 'Drag the dot at C to three lengths.',
    ask: 'As the 15° ramp gets longer or shorter, what happens to BC ÷ AC?',
    answer: 'The legs change, but BC ÷ AC stays about 0.268 at every length: every 15° ramp has the same ratio.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T1 = S.T2 = S.eq = null;
    ctx.say();
    const n = 3;
    S.cx = CAR.dragStart;
    S.T = CH11.right(ctx.scene, { A: CAR.A, B: rB, C: rC }, { size: nameSize(ctx), sides: colored() });
    S.T.mark('A', { color: K.teal, label: '15^\\circ', radius: ctx.narrow ? 28 : 40 });
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'bc', tex: gBC, value: () => rB()[1] * CAR.ft, dp: 1, unit: ' ft' },
      { id: 'ac', tex: lAC, value: () => S.cx * CAR.ft, dp: 1, unit: ' ft' },
      { id: 'r', tex: `${gBC} \\div ${lAC}`, value: () => rB()[1] / S.cx, dp: 3, fixed: true },
    ], { size: ctx.narrow ? 17 : 20 }));
    const count = (seen) => `lengths: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    frameNow(ctx, FIG.union(CAR.dragBox, S.T.region(0.4, { insets: i })), i);
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const h = (S.handle = CH11.handle(ctx.scene, rC(), { id: 'C', label: '', project: rampTrack(), value: (p) => p[0], valueText: (p) => `the car is ${CH11.num(p[0] * CAR.ft)} feet long` }));
    h.on('change', (e) => { S.cx = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const x = Math.round(e.value);
      if (x !== CAR.dragStart && !seen.includes(x)) seen.push(x);
      ctx.store.cx = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, DRAG_DONE[0], DRAG_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.cx !== undefined) { S.cx = ctx.store.cx; h.setDraft([S.cx, 0]); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.length >= n });
    h.lock();
    await moveOn(ctx);
  });

  // the readout, counter and handle leave
  function endDrag() {
    const anim = AnimGroup([S.ro ? S.ro.hide() : Wait(0.01), fadeAll([S.counter], 0.4), S.handle ? S.handle.hide() : Wait(0.01)]);
    S.ro = null; S.counter = null; S.handle = null;
    return anim;
  }

  // ================================================================== naming the legs: opposite and adjacent
  // on a phone the side labels sit close to the Back and Continue zones, so leave a little more room at the sides
  const wider = (ctx, b, l, r) => (ctx.narrow ? [b[0] - l, b[1], b[2] + r, b[3]] : b);
  // on a phone the frame hugs the triangle and its words (region() already keeps every word on screen), so the triangle is
  // drawn as large as the width allows and the angle labels keep clear of the right-angle mark
  const roleRegion = (ctx, i) => FIG.union(ctx.narrow ? [ROLE.A[0] - 0.2, ROLE.box[1], ROLE.C[0] + 0.2, ROLE.box[3]] : ROLE.box, S.T.region(0.5, { insets: i }));
  beat('opposite-adjacent', {
    learn: 'Name the legs from $\\angle A$. $\\mathrm{BC}$ is across from it: the *opposite* leg. $\\mathrm{AC}$ touches it: the *adjacent* leg (adjacent means next to).',
    teach: 'Read the three words beside the sides.',
    ask: 'Which leg is opposite ∠A, and which is adjacent to it?',
    answer: 'BC is the opposite leg: it lies across the triangle from ∠A. AC is the adjacent leg: it is one of the sides of ∠A (adjacent means next to).',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: ROLE.A, B: ROLE.B, C: ROLE.C }, { size: nameSize(ctx), sides: colored() });
    S.T.mark('A', { color: K.teal, label: '35^\\circ', radius: ctx.narrow ? 24 : 36 });
    // on a phone the triangle is small beside its six role words: a smaller 35° sits closer to A, clear of the mark at C
    if (ctx.narrow) { const arc = S.T.mark('A').arcs[0]; arc.set({ size: 15, labelGap: 8 }); arc.parts.label.size = 15; }
    S.roles = S.T.roles('A', { size: ctx.narrow ? 15 : 17 });
    frameNow(ctx, roleRegion(ctx));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(AnimGroup([flashSeg(ROLE.C, ROLE.B, K.gold), Write(S.roles.words.opposite, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.C, K.lav), Write(S.roles.words.adjacent, { runTime: 0.6 })]));
    await ctx.play(Write(S.roles.words.hypotenuse, { runTime: 0.6 }));
  });

  beat('not-adjacent', {
    learn: 'The hypotenuse touches $\\angle A$ too, but it isn’t a leg, so it is never called adjacent. It keeps its own name, the hypotenuse.',
    teach: 'Watch the hypotenuse flash.',
    ask: 'The hypotenuse also touches ∠A. Why isn’t it the adjacent leg?',
    answer: 'It isn’t a leg at all: it is the side across from the right angle. Only the two legs are called opposite or adjacent.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.B, K.peri), Indicate(S.roles.words.hypotenuse, { scale: 1.3, runTime: 1 })]));
    await ctx.play(S.T.mark('A').flash());
  });

  // the legs as W.choice items: a colored copy of each leg turns yellow when picked, over a wide hit band
  function legChoice(ctx) {
    const P = S.T.pts();
    const mk = (id, a, b, color, label) => {
      const mob = new PathMob([a, b], { stroke: color, width: 2, z: 7 });
      const hit = new PathMob([a, b], { stroke: '#000000', strokeOpacity: 0, width: 30, hit: 'stroke', z: 30, attrs: { 'data-side': id } });
      return { id, mob, hit, label };
    };
    const items = [mk('BC', P.B, P.C, K.gold, 'Leg BC'), mk('AC', P.A, P.C, K.lav, 'Leg AC')];
    ctx.scene.add(...items.map((it) => it.mob));
    S.legs = items;
    return W.choice(ctx.scene, items);
  }
  const ROLE_SAY = {
    AC: '$\\mathrm{AC}$: it lies across the triangle from $\\angle B$. $\\mathrm{BC}$ touches $\\angle B$, so it is the adjacent leg now.',
    BC: '$\\mathrm{BC}$ touches $\\angle B$, so it is adjacent to it. The leg across the triangle from $\\angle B$ is $\\mathrm{AC}$.',
  };
  beat('roles-guess', {
    learn: 'Now look from $\\angle B$, the pink angle. Which leg is opposite $\\angle B$? Tap that leg on the triangle.',
    teach: 'Tap the leg across from the pink angle.',
    ask: 'Looking from ∠B, which leg is the opposite one?',
    answer: 'AC: it lies across the triangle from ∠B. BC touches ∠B, so from ∠B it is the adjacent leg; the roles of the legs swap.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.roles.hide());
    S.T.mark('B', { color: K.pink, radius: ctx.narrow ? 20 : 30 });
    await ctx.play(S.T.mark('B').show());
    const w = (S.pick = legChoice(ctx));
    const g = await ctx.ask(w, { default: 'AC' });
    ctx.say(ROLE_SAY[g] || ROLE_SAY.AC, 'AC is opposite ∠B.');
    // the truth: a blue line just under AC; a check mark beside a right pick
    const P = S.T.pts();
    S.truth = new PathMob([P.A, P.C], { stroke: K.truth, width: 2.5, z: 8 });
    S.truth.addUpdater((m, sc) => { const d = 8 * (sc.uiScale || 1) / sc.cam.s; m.pts = [[P.A[0], P.A[1] - d], [P.C[0] - 0.3, P.C[1] - d]]; });
    const shows = [Create(S.truth, { runTime: 0.6 })];
    if (g === 'AC') { S.check = W.mark([(P.A[0] + P.C[0]) / 2, P.A[1]], true, { dy: 30 * ctx.uiScale }); shows.push(FadeIn(S.check, { runTime: 0.4 })); }
    await ctx.play(AnimGroup(shows));
    await ctx.play(flashSeg(P.A, P.C, K.lav));
  });

  const TAN_CARD = { name: 'Tangent', text: `In a right triangle, an acute angle’s tangent equals the opposite leg’s length divided by the adjacent leg’s length: $\\tan A = \\frac{${gBC}}{${lAC}}$.` };
  beat('tangent-def', {
    learn: 'Opposite leg over adjacent leg gets a name: it is the *tangent* of the angle. For $\\angle A$ we write $\\tan A$ (“tangent of A”).',
    teach: 'Read the card.',
    ask: 'In a right triangle, what is the tangent of angle A?',
    answer: 'The opposite leg’s length divided by the adjacent leg’s length: tan A = BC/AC.',
  }, async (ctx) => {
    ctx.say();
    const legs = S.legs || [];
    await ctx.play(AnimGroup([fadeAll([S.truth, S.check, legs.map((it) => it.mob)], 0.4), S.T.mark('B').hide()]));
    for (const it of legs) if (it.hit.scene) ctx.scene.remove(it.hit);
    S.legs = S.truth = S.check = S.pick = null;
    S.card = card(ctx, TAN_CARD);
    const i = S.card.inset();
    // made before the frame is measured, so the frame leaves room for the words
    const words = S.roles.show();
    await ctx.play(frame(ctx, roleRegion(ctx, i), i, 0.6));
    await ctx.play(words);
    await ctx.play(S.card.show());
    await ctx.play(AnimGroup([flashSeg(ROLE.C, ROLE.B, K.gold), flashSeg(ROLE.A, ROLE.C, K.lav)]));
  });

  beat('tan-b', {
    learn: 'From $\\angle B$ the legs trade roles, so $\\tan B = \\frac{AC}{BC}$: the same two legs, turned upside down.',
    teach: 'Watch the legs trade places.',
    ask: 'What is tan B in the same triangle?',
    answer: 'tan B = AC/BC: from ∠B, AC is opposite and BC is adjacent. It is tan A turned upside down.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, roleRegion(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(q.add(`\\tan A = \\frac{${gBC}}{${lAC}}`, { id: 't' }).anim);
    await ctx.play(AnimGroup([S.T.mark('A').hide(), S.T.mark('B').show()]));
    await ctx.play(S.roles.set('B', { runTime: 1.2 }));
    await ctx.play(q.replace('t', `\\tan B = \\frac{${lAC}}{${gBC}}`, { key: [['\\tan A', '\\tan B']], runTime: 1.4 }));
  });

  beat('trig-word', {
    learn: 'The tangent belongs to *trigonometry*, which ties sides to angles. Its name joins the Greek for “triangle” and “measurement.”',
    teach: 'Read the word and its two parts.',
    ask: 'What does the word trigonometry mean?',
    answer: 'It comes from Greek words for “triangle” and “measurement”: it measures triangles, tying their sides to their angles. The tangent is one of its ratios.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.roles = S.eq = null;
    ctx.say();
    frameNow(ctx, [-6, -2.5, 6, 2.5]);
    S.split = 0;
    const big = ctx.narrow ? 32 : 44, small = ctx.narrow ? 16 : 20;
    const off = () => (ctx.narrow ? 0.35 : 0.5) * S.split;
    const parts = [Text('trigono', { at: () => [-off(), 0.5], align: 'right', size: big, color: K.white, z: 10 }),
      Text('metry', { at: () => [off(), 0.5], align: 'left', size: big, color: K.white, z: 10 })];
    const meanings = [Text('triangle', { at: () => [-off(), -0.7], align: 'right', size: small, color: K.muted, z: 10 }),
      Text('measurement', { at: () => [off(), -0.7], align: 'left', size: small, color: K.muted, z: 10 })];
    S.word = [...parts, ...meanings];
    await ctx.play(LaggedStart(parts.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
    await ctx.wait(0.4);
    await ctx.play(E.tween(S, { split: 1 }, { runTime: 0.8 }));
    await ctx.play(LaggedStart(meanings.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.6 }));
  });

  // ================================================================== exact tangents from the special triangles
  const s45Region = (ctx, i) => FIG.union(FIG.S45.box, S.T.region(0.5, { insets: i }));
  const s30Region = (ctx, i) => FIG.union(FIG.S30.box, S.T.region(0.5, { insets: i }));
  const T45_OPTS = [{ id: 'one', text: '1' }, { id: 'half', text: '0.5' }, { id: 'root2', text: '\\sqrt{2}', tex: true }];
  const T45_SAY = {
    one: '1. Opposite over adjacent is $a \\div a$, and any number divided by itself is 1. So $\\tan 45^\\circ = 1$.',
    half: 'The two legs are equal, so their ratio is 1, not 0.5: $\\tan 45^\\circ = 1$.',
    root2: '$\\sqrt{2}$ compares the hypotenuse with a leg. The tangent compares the two legs, which are equal: $\\tan 45^\\circ = 1$.',
  };
  beat('tan45', {
    learn: 'The isosceles right triangle has two equal legs, $a$ and ${a}\\text{,}$ and its hypotenuse is $a\\sqrt{2}$. What is $\\tan 45^\\circ$?',
    teach: 'Tap 1, 0.5 or √2 below.',
    ask: 'In an isosceles right triangle with legs a, what is tan 45°?',
    answer: '1: the opposite and adjacent legs are both a, and a ÷ a = 1.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.word = null;
    ctx.say();
    const P = FIG.S45;
    S.T = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, { size: nameSize(ctx), sides: colored({ BC: 'a', CA: 'a', AB: 'a\\sqrt{2}' }) });
    S.T.mark('A', { color: K.teal, label: '45^\\circ', radius: 34 });
    const w = (S.opts = options(ctx, T45_OPTS, { layout: 'row' }));
    const q = (S.eq = eqsOf(ctx));
    const i = ins({ bottom: w.inset().bottom }, q.inset());
    frameNow(ctx, s45Region(ctx, i), i);
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(T45_SAY[g] || T45_SAY.one, 'tan 45° = 1.');
    await ctx.play(w.reveal('one'));
    await ctx.play(q.add(`\\tan ${D45} = \\frac{${col(K.gold, 'a')}}{${col(K.lav, 'a')}}`, { id: 't45' }).anim);
    await ctx.play(q.replace('t45', `\\tan ${D45} = 1`, { runTime: 1.2 }));
  });

  beat('tan30', {
    learn: 'In the 30°-60° right triangle, the legs opposite and adjacent to $30^\\circ$ are $a$ and $a\\sqrt{3}$. Divide both by ${a}\\text{:}$ ${\\tan 30^\\circ = \\frac{1}{\\sqrt{3}}}\\text{,}$ about 0.577.',
    teach: 'Watch the two a’s cancel.',
    ask: 'What is tan 30°?',
    answer: 'In a 30°-60° right triangle the leg opposite 30° is a and the leg adjacent to it is a√3, so tan 30° = a/(a√3) = 1/√3, about 0.577.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.eq.clear(), S.T.hide()]));
    S.opts = null;
    const P = FIG.S30;
    S.T = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, { size: nameSize(ctx), sides: colored({ BC: 'a', CA: 'a\\sqrt{3}', AB: '2a' }) });
    S.T.mark('A', { color: K.teal, label: '30^\\circ', radius: 38 });
    S.T.mark('B', { color: K.pink, label: '60^\\circ', radius: ctx.narrow ? 20 : 28 });
    const q = S.eq;
    await ctx.play(frame(ctx, s30Region(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), S.T.mark('B').show()]));
    await ctx.play(q.add(`\\tan ${D30} = \\frac{${col(K.gold, 'a')}}{${col(K.lav, 'a\\sqrt{3}')}}`, { id: 't30' }).anim);
    await ctx.play(q.replace('t30', `\\tan ${D30} = \\frac{${col(K.gold, '1')}}{${col(K.lav, '\\sqrt{3}')}}`, { runTime: 1.3 }));
    await ctx.play(q.add('\\approx 0.577', { id: 't30b' }).anim);
  });

  beat('tan60', {
    learn: 'From the $60^\\circ$ angle the legs trade roles: $\\tan 60^\\circ = \\frac{a\\sqrt{3}}{a} = \\sqrt{3}$, about 1.732. It is $\\tan 30^\\circ$ upside down.',
    teach: 'Watch the a’s cancel again.',
    ask: 'What is tan 60°?',
    answer: 'From the 60° angle the leg a√3 is opposite and a is adjacent, so tan 60° = a√3/a = √3, about 1.732: tan 30° turned upside down.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(S.T.mark('B').flash());
    await ctx.play(AnimGroup([flashSeg(FIG.S30.A, FIG.S30.C, K.lav), flashSeg(FIG.S30.C, FIG.S30.B, K.gold)]));
    await ctx.play(q.add(`\\tan ${D60} = \\frac{${col(K.lav, 'a\\sqrt{3}')}}{${col(K.gold, 'a')}}`, { id: 't60' }).anim);
    await ctx.play(q.replace('t60', `\\tan ${D60} = ${col(K.lav, '\\sqrt{3}')}`, { runTime: 1.3 }));
    await ctx.play(q.add('\\approx 1.732', { id: 't60b' }).anim);
  });

  // ---------------------------------------------------------------- drag B: a different angle, a different tangent
  const turnTrack = () => CH11.onCircle(TURN.A, TURN.r, { from: TURN.from, to: TURN.to, snapDeg: 1 });
  const tP = () => FIG.turnAt(S.th);
  const tB = () => tP().B, tC = () => tP().C;
  const turnRegion = (ctx, i) => FIG.union(TURN.box, S.T.region(0.4, { insets: i }));
  const ANG_DONE = ['A bigger angle has a bigger tangent. It is 1 at $45^\\circ$, less below and more above, and it shoots up as the angle nears 90°.', 'Bigger angle, bigger tangent.'];
  beat('drag-angle', {
    learn: 'Now change the angle itself. Drag the white dot at B around and watch $\\tan A$. What happens as $\\measuredangle A$ grows?',
    teach: 'Drag the dot at B to 3 angles, one over 45°.',
    ask: 'As ∡A grows, what happens to tan A?',
    answer: 'It grows: less than 1 below 45°, exactly 1 at 45°, more than 1 above, and it shoots up as the angle nears 90°. A different angle gives a different tangent.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = null;
    ctx.say();
    const n = 3;
    S.th = TURN.start;
    S.T = CH11.right(ctx.scene, { A: TURN.A, B: tB, C: tC }, { size: nameSize(ctx), sides: colored() });
    S.T.mark('A', { color: K.teal, radius: 40 });
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'deg', tex: '\\measuredangle A', value: () => S.th, dp: 0, unit: '°', color: K.teal },
      { id: 'tan', tex: '\\tan A', value: () => FIG.tan(S.th), dp: 3, fixed: true },
    ], { size: ctx.narrow ? 17 : 20 }));
    const seen = (ctx.store.angles = ctx.store.angles || []);
    const done = () => seen.length >= n && seen.some((d) => d > 45);
    const count = () => (seen.length >= n && !done() ? `angles: ${n} of ${n}, now try one over 45°` : `angles: ${Math.min(n, seen.length)} of ${n}`);
    S.counter = Text(count(), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    frameNow(ctx, turnRegion(ctx, i), i);
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = turnTrack();
    const h = (S.handle = CH11.handle(ctx.scene, tB(), { id: 'B', label: '', project: tr, value: (p) => tr.deg(p), valueText: (p) => `angle A is ${Math.round(tr.deg(p))} degrees` }));
    h.on('change', (e) => { S.th = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const d = Math.round(e.value);
      if (d !== TURN.start && !seen.includes(d)) seen.push(d);
      ctx.store.th = e.value;
      S.counter.setContent(count());
      if (done()) say(ctx, ANG_DONE[0], ANG_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.th !== undefined) { S.th = ctx.store.th; h.setDraft(tB()); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  beat('table', {
    learn: 'For other angles we use a table or a calculator; most values are rounded. $\\tan 15^\\circ$ is about 0.268. Near 90°, the tangent gets huge.',
    teach: 'Watch the table scroll to 15°, then to 89°.',
    ask: 'How do we find the tangent of an angle like 15°?',
    answer: 'From a table (or a calculator): tan 15° ≈ 0.268. The values are rounded to three decimal places. Near 90° the tangent is huge: tan 89° ≈ 57.290.',
  }, async (ctx) => {
    ctx.say();
    const tb = (S.table = tableOf(ctx));
    S.T.mark('A', { label: (m) => `${Math.round(m)}^\\circ` });
    const i = tb.inset();
    await ctx.play(AnimGroup([endDrag(), tb.show(), frame(ctx, turnRegion(ctx, i), i, 0.8)]));
    await ctx.play(AnimGroup([E.tween(S, { th: 15 }, { runTime: 1.2 }), tb.scrollTo(15, { runTime: 1.2 })]));
    await ctx.play(tb.highlight(15, { kind: 'tan' }));
    await ctx.wait(0.8);
    await ctx.play(tb.scrollTo(89, { runTime: 2 }));
    await ctx.play(tb.highlight(89, { kind: 'tan' }));
  });

  // ================================================================== the sun's angle of elevation: a shadow
  const shRegion = (ctx, i) => FIG.union(SH.box, S.T.region(0.5, { insets: i }));
  function sunMobs() {
    const c = SH.sun, r = 0.42;
    const rays = [];
    for (let k = 0; k < 8; k++) { const f = (k / 8) * 2 * Math.PI; rays.push(new PathMob([[c[0] + 0.6 * Math.cos(f), c[1] + 0.6 * Math.sin(f)], [c[0] + 0.85 * Math.cos(f), c[1] + 0.85 * Math.sin(f)]], gray)); }
    return [new PathMob(FIG.circle(c, r), Object.assign({ closed: true }, gray)), ...rays];
  }
  const ELEV_CARD = { name: 'Angle of elevation', text: 'The angle between the horizontal and your line of sight when you look up at something.' };
  beat('elevation', {
    learn: 'From the shadow’s tip, look up at the sun. The angle between the ground and your line of sight is the sun’s *angle of elevation*: $40^\\circ$.',
    teach: 'Read the card.',
    ask: 'What is an angle of elevation?',
    answer: 'The angle between the horizontal and your line of sight when you look up at something; here, from the shadow’s tip up to the sun, it is 40°.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.table = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: SH.A, B: SH.B, C: SH.C }, { names: false, size: nameSize(ctx), sides: colored({ BC: '70\\text{ in}' }) });
    S.T.mark('A', { color: K.teal, label: '40^\\circ', radius: 42 });
    S.card = card(ctx, ELEV_CARD);
    const i = S.card.inset();
    frameNow(ctx, shRegion(ctx, i), i);
    S.ground = ground(SH.box[0], SH.box[2]);
    S.person = stickMobs(SH.C, 3.5);
    S.sun = sunMobs();
    S.ray = new PathMob([SH.sun, SH.B], { stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    await ctx.play(AnimGroup([Create(S.ground, { runTime: 0.6 }), LaggedStart(S.person.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    await ctx.play(LaggedStart(S.sun.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.1 }));
    await ctx.play(Create(S.ray, { runTime: 0.6 }));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(S.card.show());
  });

  const SH_OPTS = [{ id: 'ox', text: '\\tan 40^\\circ = \\dfrac{70}{x}', tex: true }, { id: 'xo', text: '\\tan 40^\\circ = \\dfrac{x}{70}', tex: true }, { id: 'mul', text: 'x = 70 \\cdot \\tan 40^\\circ', tex: true }];
  const SH_SAY = {
    ox: 'Right: $\\tan 40^\\circ = \\frac{70}{x}$. The person, 70 inches, is opposite the angle, and the shadow is the leg adjacent to it.',
    xo: 'That puts the adjacent leg on top. The tangent is opposite over adjacent: $\\tan 40^\\circ = \\frac{70}{x}$.',
    mul: 'That would fit if the shadow were opposite the angle. It is adjacent, so $\\tan 40^\\circ = \\frac{70}{x}$.',
  };
  beat('shadow-guess', {
    learn: 'A person 70 inches tall stands in sunlight; the sun’s angle of elevation is $40^\\circ$. Which equation finds the shadow’s length $x$?',
    teach: 'Tap one of the three equations below.',
    ask: 'A person 70 inches tall stands in sunlight; the sun’s angle of elevation is 40°. Which equation finds the shadow’s length x?',
    answer: 'tan 40° = 70/x: the person (70 in) is the leg opposite the 40° angle, and the shadow x is the leg adjacent to it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const w = (S.opts = options(ctx, SH_OPTS, { layout: ctx.narrow ? 'column' : 'row' }));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, shRegion(ctx, i), i, 0.6), relabel(S.T.side('CA'), 'x', K.lav)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ox' });
    ctx.say(SH_SAY[g] || SH_SAY.ox, 'tan 40° = 70/x.');
    await ctx.play(w.reveal('ox'));
    await ctx.play(AnimGroup([flashSeg(SH.C, SH.B, K.gold), flashSeg(SH.A, SH.C, K.lav)]));
  });

  beat('shadow-solve', {
    learn: 'Multiply both sides by $x$ and divide both by $\\tan 40^\\circ$. Then $x$ stands alone: $x = \\frac{70}{\\tan 40^\\circ}$.',
    teach: 'Watch x leave the fraction bar.',
    ask: 'How do we get x by itself in tan 40° = 70/x?',
    answer: 'Multiply both sides by x (x · tan 40° = 70), then divide both by tan 40°: x = 70/tan 40°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsBeside(ctx));
    await ctx.play(frame(ctx, shRegion(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(q.add(`\\tan ${D40} = \\frac{${col(K.gold, '70')}}{${Lx}}`, { id: 's' }).anim);
    await ctx.play(q.replace('s', `${Lx} = \\frac{${col(K.gold, '70')}}{\\tan ${D40}}`, { runTime: 1.4 }));
  });

  beat('shadow-divide', {
    learn: 'The table gives $\\tan 40^\\circ$ as 0.839. So $x$ is $70 \\div 0.839$, about 83: the shadow is about 83 inches long.',
    teach: 'Watch 0.839 fly in from the table.',
    ask: 'How long is the shadow?',
    answer: 'tan 40° ≈ 0.839 (from the table), so x = 70 ÷ 0.839 ≈ 83: about 83 inches.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, tb = (S.table = tableOf(ctx));
    const i = ins(q.inset(), tb.inset());
    await ctx.play(AnimGroup([tb.show(), frame(ctx, shRegion(ctx, i), i, 0.6)]));
    await ctx.play(tb.scrollTo(40, { runTime: 1 }));
    await ctx.play(tb.highlight(40, { kind: 'tan' }));
    await ctx.play(q.replace('s', `${Lx} \\approx \\frac{${col(K.gold, '70')}}{0.839}`, { extra: [tb.cell('tan', 40)], key: [[`\\tan ${D40}`, null]], runTime: 1.4 }));
    await ctx.play(q.add('\\approx 83', { id: 's2' }).anim);
    await ctx.play(relabel(S.T.side('CA'), '\\approx 83\\text{ in}', K.lav));
  });

  // ================================================================== the table backward: the sun over the palm tree
  const palmRegion = (ctx, i) => FIG.union(PALM.box, S.T.region(0.5, { insets: i }));
  const PALM_OPTS = [{ id: 'a35', text: '35°' }, { id: 'a55', text: '55°' }, { id: 'a70', text: '70°' }];
  const PALM_SAY = {
    a35: 'About 35°: $\\tan A = 21 \\div 30 = 0.700$, and in the table 0.700 belongs to 35°.',
    a55: '55° is the angle at the treetop. At the shadow’s tip, $\\tan A = 21 \\div 30 = 0.700$, and 0.700 belongs to 35°.',
    a70: '0.700 is the tangent, not the angle. Look 0.700 up in the tangent column: it sits beside 35°.',
  };
  function palmMobs() {
    const p = FIG.palm(PALM.C, PALM.B[1]);
    return [new PathMob(p.trunk, Object.assign({ closed: true }, gray)), ...p.fronds.map((f) => new PathMob(f, gray))];
  }
  beat('palm-guess', {
    learn: 'A 21-foot palm tree throws a 30-foot shadow on level ground. What is the sun’s angle of elevation?',
    teach: 'Tap 35°, 55° or 70° below.',
    ask: 'A 21-foot palm tree throws a 30-foot shadow. What is the sun’s angle of elevation?',
    answer: 'About 35°: tan A = 21/30 = 0.700, and in the table 0.700 belongs to 35°.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.table = S.ground = S.person = S.sun = S.ray = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: PALM.A, B: PALM.B, C: PALM.C }, { names: { B: false, C: false }, size: nameSize(ctx), sides: colored({ BC: '21\\text{ ft}', CA: '30\\text{ ft}' }) });
    S.T.mark('A', { color: K.teal, label: '?', radius: ctx.narrow ? 30 : 42 });
    const w = (S.opts = options(ctx, PALM_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, palmRegion(ctx, i), i);
    const g0 = new PathMob([[PALM.box[0], 0], [PALM.box[2], 0]], { stroke: K.muted, width: 1.5, z: 2 });
    const sun = new PathMob(FIG.circle(PALM.sun, 0.35), Object.assign({ closed: true }, gray));
    const ray = new PathMob([PALM.sun, PALM.B], { stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    const tree = palmMobs();
    S.scene = [g0, sun, ray, ...tree];
    await ctx.play(AnimGroup([Create(g0, { runTime: 0.6 }), LaggedStart(tree.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(AnimGroup([Create(sun, { runTime: 0.6 }), Create(ray, { runTime: 0.6 })]));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a35' });
    ctx.say(PALM_SAY[g] || PALM_SAY.a35, 'About 35°.');
    await ctx.play(w.reveal('a35'));
    await ctx.play(S.T.mark('A').flash());
  });

  beat('backward', {
    learn: 'The table works backward too: find the tangent in its column, then read the angle beside it. 0.700 sits beside 35°.',
    teach: 'Watch the table find 0.700.',
    ask: 'How do we find an angle when we know its tangent?',
    answer: 'Look in the tangent column for the value (or the closest one) and read the angle in the same row: 0.700 belongs to 35°, so the sun is 35° up.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsBeside(ctx)), tb = (S.table = tableOf(ctx));
    const i = ins(q.inset(), tb.inset());
    await ctx.play(AnimGroup([tb.show(), frame(ctx, palmRegion(ctx, i), i, 0.6)]));
    await ctx.play(q.add(`\\tan A = \\frac{${col(K.gold, '21')}}{${col(K.lav, '30')}}`, { id: 'm' }).anim);
    await ctx.play(q.replace('m', `\\tan A = 0.700`, { runTime: 1.2 }));
    await ctx.play(tb.scrollTo(35, { runTime: 1.2 }));
    await ctx.play(tb.highlight(35, { kind: 'tan' }));
    await ctx.play(q.add(`\\measuredangle ${tA} \\approx ${col(K.teal, '35^\\circ')}`, { id: 'm2' }).anim);
    S.T.mark('A', { label: '35^\\circ' });
    await ctx.play(S.T.mark('A').flash());
  });

  // ================================================================== your turn: the street
  const stRegion = (ctx, i) => FIG.union(wider(ctx, ST.box, 0, 2.6), S.T.region(0.5, { insets: i }));
  function street(ctx, labels) {
    const T = CH11.right(ctx.scene, { A: ST.A, B: ST.B, C: ST.C }, {
      names: false, size: nameSize(ctx),
      sides: { BC: { color: K.gold, label: labels.BC, dash: [6, 5] }, CA: { color: K.lav, label: '120\\text{ m}', dash: [6, 5] }, AB: { color: K.peri } },
    });
    T.mark('A', { color: K.teal, label: '15^\\circ', radius: 44 });
    return T;
  }
  const YT_OPTS = [{ id: 'h32', text: 'about 32 m' }, { id: 'h40', text: '40 m' }, { id: 'h448', text: 'about 448 m' }];
  const YT_SAY = {
    h32: 'Yes, about 32 m. The rise is opposite $15^\\circ$ and 120 meters is adjacent to it: rise = $120 \\cdot \\tan 15^\\circ$, or $120 \\cdot 0.268$.',
    h40: '40 m treats $15^\\circ$ as a third of 45°, but tangents don’t grow in step with angles: rise = $120 \\cdot 0.268$, about 32 m.',
    h448: '448 m divides by $\\tan 15^\\circ$. Here the unknown is on top: $\\tan 15^\\circ$ = rise ÷ 120, so rise = $120 \\cdot 0.268$, about 32 m.',
  };
  beat('your-turn', {
    learn: 'Your turn. A street climbs at $15^\\circ$. Measured level, it runs 120 meters. How much higher is its top end?',
    teach: 'Tap one of the three heights below.',
    ask: 'A street rises at 15° over a level distance of 120 meters. How high does it rise?',
    answer: 'About 32 m: the rise is opposite the 15° angle and the 120 m is adjacent to it, so rise = 120 · tan 15° ≈ 120 · 0.268 ≈ 32.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.table = S.scene = null;
    ctx.say();
    S.T = street(ctx, { BC: '?' });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, stRegion(ctx, i), i);
    S.road = ground(ST.box[0], ST.box[2]);
    await ctx.play(Create(S.road, { runTime: 0.6 }));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'h32' });
    ctx.say(YT_SAY[g] || YT_SAY.h32, 'The street rises about 32 m.');
    await ctx.play(w.reveal('h32'));
    // the leg the answer is about; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([flashSeg(ST.C, ST.B, K.gold), Indicate(S.T.side('BC').label, { scale: 1.5, runTime: 1.2 })]));
    await ctx.wait(1.5);
  });

  beat('your-turn-why', {
    learn: 'Why not 40? At $45^\\circ$ the rise would be all 120 m ($\\tan 45^\\circ = 1$). But a third of the angle isn’t a third of the tangent: 0.268, not 0.333.',
    teach: 'Compare tan 45° and tan 15° in the table.',
    ask: 'Why isn’t the rise 40 meters, a third of 120?',
    answer: 'At 45° the rise would equal the 120 m (tan 45° = 1), and 40 is a third of that. But tangents don’t grow in step with angles: a third of tan 45° is 0.333, while tan 15° is only 0.268.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsBeside(ctx)), tb = (S.table = tableOf(ctx));
    const i = ins(q.inset(), tb.inset());
    await ctx.play(AnimGroup([tb.show(), frame(ctx, stRegion(ctx, i), i, 0.6)]));
    await ctx.play(tb.scrollTo(45, { runTime: 1 }));
    await ctx.play(tb.highlight(45, { kind: 'tan' }));
    const third = q.add(`\\tan ${D15} \\overset{?}{=} \\tfrac{1}{3} \\tan ${D45} \\approx 0.333`, { id: 'w1', color: K.muted });
    await ctx.play(third.anim);
    await ctx.play(tb.scrollTo(15, { runTime: 1 }));
    await ctx.play(tb.highlight(15, { kind: 'tan' }));
    await ctx.play(q.add(`\\tan ${D15} \\approx 0.268`, { id: 'w2' }).anim);
    // the third is struck through: a white line across the gray line
    const r = q.rect('w1');
    S.strike = new PathMob([[r.x - 4, r.y + r.h * 0.55], [r.x + r.w + 4, r.y + r.h * 0.45]], { space: 'hud', stroke: K.white, width: 2, z: 41 });
    await ctx.play(Create(S.strike, { runTime: 0.5 }));
  });

  beat('your-turn-solve', {
    learn: 'The rise $h$ is opposite $15^\\circ$ and the 120 meters is adjacent to it: $\\tan 15^\\circ = \\frac{h}{120}$. Multiply both sides by 120.',
    teach: 'Watch 120 leave the fraction bar.',
    ask: 'How do we find the rise h?',
    answer: 'tan 15° = h/120; multiplying both sides by 120 gives h = 120 · tan 15° ≈ 120 · 0.268 ≈ 32 meters.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([q.clear(), fadeAll([S.strike], 0.4), relabel(S.T.side('BC'), 'h', K.gold)]));
    S.strike = null;
    await ctx.play(q.add(`\\tan ${D15} = \\frac{${Gh}}{${col(K.lav, '120')}}`, { id: 'y' }).anim);
    await ctx.play(q.replace('y', `${Gh} = ${col(K.lav, '120')} \\cdot \\tan ${D15}`, { runTime: 1.4 }));
    await ctx.play(q.add(`\\approx 120 \\cdot 0.268 \\approx 32`, { id: 'y2' }).anim);
    await ctx.play(relabel(S.T.side('BC'), '\\approx 32\\text{ m}', K.gold));
    // the longer label needs its own room beside the table
    const i = ins(q.inset(), S.table.inset());
    await ctx.play(frame(ctx, stRegion(ctx, i), i, 0.5));
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    l52: 'About 52 feet. A gentle $15^\\circ$ ramp needs a car almost four times as long as it is high.',
    l14: '14 feet would be a 45° ramp, where the legs are equal. At $15^\\circ$ the car must be about 52 feet long.',
    l24: '24 feet would be a 30° ramp. At $15^\\circ$, gentler still, the car must be about 52 feet long.',
  };
  beat('resolve', {
    learn: 'Back to the end car. Its height is opposite the $15^\\circ$ angle and its length $x$ is adjacent to it: $\\tan 15^\\circ = \\frac{14}{x}$, so $x = 14 \\div 0.268$.',
    teach: 'Watch x leave the fraction bar.',
    ask: 'How long must the end car be? How did your guess compare?',
    answer: 'tan 15° = 14/x, so x = 14/tan 15° ≈ 14 ÷ 0.268 ≈ 52 feet: a gentle 15° ramp needs a car almost four times as long as it is high.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.table = S.road = null;
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    const w = (S.opts = options(ctx, LEN_OPTS, { layout: 'row' }));
    w.setDraft(S.lenGuess); w.lock();
    S.T = carTriangle(ctx, { BC: '14\\text{ ft}', CA: 'x' });
    S.T.mark('A', { color: K.teal, label: '15^\\circ', radius: 40 });
    S.wheels = carWheels();
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    frameNow(ctx, carRegion(ctx, i), i);
    await ctx.play(AnimGroup([S.T.show(), FadeIn(S.wheels, { runTime: 0.6 })]));
    await ctx.play(S.T.mark('A').show());
    await ctx.play(q.add(`\\tan ${D15} = \\frac{${col(K.gold, '14')}}{${Lx}}`, { id: 'z' }).anim);
    await ctx.play(q.replace('z', `${Lx} = \\frac{${col(K.gold, '14')}}{\\tan ${D15}}`, { runTime: 1.4 }));
    await ctx.play(q.add(`\\approx \\frac{${col(K.gold, '14')}}{0.268} \\approx 52`, { id: 'z2' }).anim);
    await ctx.play(relabel(S.T.side('CA'), '\\approx 52\\text{ ft}', K.lav));
    await ctx.play(w.show());
    ctx.say(BACK_SAY[S.lenGuess] || BACK_SAY.l52, 'The end car is about 52 feet long.');
    await ctx.play(w.reveal('l52'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `In a right triangle, $\\tan A = \\dfrac{\\text{opposite leg}}{\\text{adjacent leg}}$ for an acute angle $A$.`,
    'It depends only on the angle, not on the triangle’s size.',
    'Know one leg and an angle? The tangent finds the other leg, and a table finds an angle from its tangent.',
  ];
  beat('takeaway', {
    learn: 'Keep this: in a right triangle, opposite leg ÷ adjacent leg depends only on the acute angle. That ratio is the angle’s tangent.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'tan A = opposite leg ÷ adjacent leg; it depends only on the angle, not on the size of the triangle; so one leg and an angle give the other leg, and a table turns a tangent back into an angle.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.opts = S.wheels = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.7 }));
  });

  beat('teaser', {
    learn: 'Next: a kite flies on 500 feet of string. We know the string, the hypotenuse, not a leg. Which ratio finds the kite’s height?',
    teach: 'Next: the sine and cosine ratios.',
    ask: 'A kite flies on 500 feet of string. What do we know, and what is missing?',
    answer: 'We know the hypotenuse (the string), not a leg, so the tangent alone won’t do; the next lesson brings two more ratios that use the hypotenuse.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.keep = null;
    ctx.say();
    const KT = FIG.KITE;
    frameNow(ctx, KT.box);
    const g0 = new PathMob([[KT.box[0], KT.ground], [KT.box[2], KT.ground]], { stroke: K.muted, width: 1.5, z: 2 });
    const flier = stickMobs(KT.foot, 1.7);
    const string = new PathMob([KT.hand, KT.kite], { stroke: K.muted, width: 1.5, z: 3 });
    const kite = new PathMob(FIG.kiteShape(KT.kite), { closed: true, stroke: K.muted, width: 2, z: 4, style: { fill: K.muted, fillOpacity: 0.15 } });
    const tail = new PathMob(KT.tail, { stroke: K.muted, width: 1.5, z: 4 });
    const lab = Text('500 ft', { at: FIG.lerpP(KT.hand, KT.kite, 0.5), size: ctx.narrow ? 14 : 17, color: K.muted, z: 5, dx: -30 * ctx.uiScale, dy: -14 * ctx.uiScale });
    S.kite = [g0, ...flier, string, kite, tail, lab];
    await ctx.play(AnimGroup([Create(g0, { runTime: 0.6 }), LaggedStart(flier.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(Create(string, { runTime: 1 }));
    await ctx.play(AnimGroup([Create(kite, { runTime: 0.6 }), Create(tail, { runTime: 0.6 })]));
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  root.LESSON = {
    title: 'The Tangent Ratio', beats,
    tint: [['15^\\circ', K.teal, 'tex'], ['35^\\circ', K.teal, 'tex'], ['40^\\circ', K.teal, 'tex'], ['45^\\circ', K.teal, 'tex'], ['30^\\circ', K.teal, 'tex'],
      ['60^\\circ', K.pink, 'tex'], ['\\angle A', K.teal, 'tex'], ['\\angle D', K.teal, 'tex'], ['\\measuredangle A', K.teal, 'tex'], ['\\angle B', K.pink, 'tex'],
      ['BC', K.gold, 'tex'], ['EF', K.gold, 'tex'], ['AC', K.lav, 'tex'], ['DF', K.lav, 'tex'], ['x', K.lav, 'tex'], ['h', K.gold, 'tex'],
      ['14 feet', K.gold, 'text'], ['70 inches', K.gold, 'text'], ['7 feet', K.gold, 'text'], ['45 feet', K.lav, 'text'], ['120 meters', K.lav, 'text']],
  };
})(window);
