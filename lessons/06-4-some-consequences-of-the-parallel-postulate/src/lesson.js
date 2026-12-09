// "Some Consequences of the Parallel Postulate": the opening quote, then the beats, written for someone meeting the topic for
// the first time: every object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (eratosthenes) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors: transversals (t, m) lavender; ∠1, ∠2 and the proof's ∠3 gold; alternate interior pairs pink; same-side interior
// pairs periwinkle; miles teal; the sun's lines and the other line art white; idle marks and notes gray. The learner's guess
// is yellow and the truth blue; green and red only mean right and wrong.
// Colors in the words (LESSON.tint): each angle named in a caption has the color its arc has on screen in that beat
// (tintAngles, tintCorners), t and m lavender, the 500 miles and the 48 × 500 total teal, the gold 7.5° while ∠1 or ∠2 is the
// angle in view, side CH lavender while it is drawn so; at most three tinted symbols in a caption. Angles drawn white or gray,
// the lines of sunlight, a, r and the points stay white in the words too. The equations on screen (the proof table and the
// rows over the figures) color each angle as its arc is colored in that beat (mA).
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6, EA = FIG.EARTH;
  const { polar } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, ins) => ctx.frameNow(region, { insets: ins || {}, pad: pad(ctx) });
  const frame = (ctx, region, ins, runTime = 1) => ctx.frame(region, { insets: ins || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const gray = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 15, color: K.muted, z: 14 }, o));
  const dot = (p, o = {}) => FIG.dot(p, o);
  // a name pushed screen pixels off a point in the screen direction (dx, dy)
  const name = (ctx, s, p, dx, dy, o = {}) => tex(s, p, Object.assign({ dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 17 : 18 }, o));
  const flashLine = (L, color = K.white) => E.ShowPassingFlash(Line(...L.ends(), { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  const inner = (b, k = 0.05) => [b[0] + k, b[1] + k, b[2] - k, b[3] - k];
  const deg = (s) => `${s}^{\\circ}`;
  // an angle's measure in TeX, in its arc's color (white when its arc is white or gray)
  const mA = (n, c) => (c ? `\\textcolor{${c}}{\\measuredangle ${n}}` : `\\measuredangle ${n}`);
  // An expression in a caption stays on one line (no break inside "x = 12" or "∡1 ≠ ∡2"): the caption splits its words at
  // every space, a no-break space included, so the expression is typeset as one braced KaTeX group, which never breaks
  const TEXOF = [['ℓ₁', '\\ell_1'], ['ℓ₂', '\\ell_2'], ['ℓ₃', '\\ell_3'], ['∡', '\\measuredangle '], ['∠', '\\angle '], ['≠', '\\neq '], ['∥', '\\parallel '],
    ['⊥', '\\perp '], ['×', '\\times '], ['−', '-'], ['°', '^{\\circ}'], [',', '{,}']];
  const nb = (s) => `\${${TEXOF.reduce((t, [u, x]) => t.split(u).join(x), s)}}\$`;
  // a label set back from a vertex along a heading, by screen pixels (so it keeps its distance while the camera moves)
  const along = (ctx, s, V, h, px, o = {}) => tex(s, V, Object.assign({ dx: Math.cos(h * FIG.RAD) * px * ctx.uiScale, dy: -Math.sin(h * FIG.RAD) * px * ctx.uiScale, size: ctx.narrow ? 15 : 16 }, o));
  // an angle mark between two headings at V, counterclockwise
  const arcAt = (ctx, V, h0, h1, o = {}) => AN.arc(ctx.scene, V, polar(V, 1, h0), polar(V, 1, h1), Object.assign({ dir: 'ccw', rpx: ctx.narrow ? 34 : 38, size: 15, labelGap: 5, color: K.gold, fill: 0.15, right: false, z: 12 }, o));
  // centered HUD rows of plain text (for words above a figure)
  // an angle mark turns to a new color (and keeps it)
  const recolor = (arc, c, rt = 0.5) => { let from; return new Anim({ runTime: rt }, { begin: () => { from = arc.style.stroke; }, update: (a) => { arc.set({ color: E.lerpColor(from, c, a) }); }, finish: () => { arc.set({ color: c }); } }); };
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // the colors of the numbered angles in the words, from this beat on: map { n: color }; every other angle number stays white
  const tintAngles = (ctx, map = {}) => ctx.tint([1, 2, 3, 4].flatMap((n) => {
    const c = map[n] || null;
    return [[`∠${n}`, c, 'text'], [`∡${n}`, c, 'text'], [`\\angle ${n}`, c, 'tex'], [`\\measuredangle ${n}`, c, 'tex']];
  }));
  // the same for the corners of CHIN
  const tintCorners = (ctx, map = {}) => ctx.tint(['C', 'H', 'I'].flatMap((n) => {
    const c = map[n] || null;
    return [[`∠${n}`, c, 'text'], [`∡${n}`, c, 'text'], [`\\angle ${n}`, c, 'tex'], [`\\measuredangle ${n}`, c, 'tex']];
  }));

  // ---------------------------------------------------------------- the Earth (city view and scale view)
  const cityBox = (ctx) => EA.cityBox(ctx.narrow);
  const wholeBox = (ctx) => EA.wholeBox(ctx.narrow);
  // the Earth, its gray name and the "not to scale" note
  function earthBase(ctx, aDeg, o = {}) {
    S.circle = FIG.circle(EA.O, EA.R);
    S.earthLab = gray(ctx, 'Earth', o.labAt || [2.0, 1.7]);
    S.note = o.note === false ? null : gray(ctx, 'not to scale', [2.3, 0.4]);
    S.dA = dot(FIG.city(aDeg)); S.dS = dot(FIG.city(EA.S));
    return [S.circle, S.earthLab, S.dA, S.dS].concat(S.note ? [S.note] : []);
  }
  // o.scale: the Earth drawn to scale, where Alexandria sits right beside line t, so its name stands further left, a little
  // above the dot (lower, it would run into the Earth's outline)
  function cityNames(ctx, aDeg, o = {}) {
    const A = FIG.city(aDeg), Sy = FIG.city(EA.S);
    S.labA = Text('Alexandria', { at: A, dx: (o.scale ? -20 : -12) * ctx.uiScale, dy: (o.scale ? -9 : 2) * ctx.uiScale, align: 'right', size: ctx.narrow ? 15 : 16, color: K.white, z: 14 });
    // on a phone the name takes two rows, so it stays clear of the right edge
    const sy = (t, dy) => Text(t, { at: Sy, dx: 12 * ctx.uiScale, dy: dy * ctx.uiScale, align: 'left', size: ctx.narrow ? 15 : 16, color: K.white, z: 14 });
    if (ctx.narrow) { S.labS = sy('Syene', -30); S.labS2 = sy('(now Aswan)', -12); return [S.labA, S.labS, S.labS2]; }
    S.labS = sy('Syene (now Aswan)', -12);
    return [S.labA, S.labS];
  }
  // the 500 miles from Syene to Alexandria: a teal arc on the Earth, and the words above it between the two lines of sunlight
  function milesArc(ctx, aDeg, o = {}) {
    S.arcAS = FIG.arc(EA.O, EA.R, EA.S, aDeg);
    const mid = (EA.S + aDeg) / 2, top = FIG.city(mid), ui = ctx.uiScale, sz = ctx.narrow ? 14 : 15;
    // on the scale drawing the arc is tiny: the words sit above the tips of t and ℓ₂, and a short gray leader runs down
    // between the two lines to the arc, so they label the arc and not a line (on a phone higher, above Syene's two-row name)
    if (o.oneRow) {
      const top2 = polar(EA.O, EA.R + (ctx.narrow ? 1.6 : 0.9), mid);
      S.miles = [Text('500 miles', { at: top2, dy: -12 * ui, size: sz, color: K.teal, z: 14 }),
        new PathMob([polar(EA.O, EA.R + 0.08, mid), top2], { stroke: K.muted, width: 1, z: 5, cap: 'round' })];
    }
    else S.miles = [Text('500', { at: top, dy: -34 * ui, size: sz, color: K.teal, z: 14 }), Text('miles', { at: top, dy: -17 * ui, size: sz, color: K.teal, z: 14 })];
    return [S.arcAS, ...S.miles];
  }
  // the center of the Earth
  function center(ctx, o = {}) {
    S.dO = dot(EA.O);
    // left of the center in the city view; under it on the small scale drawing, where the sides are short of room
    S.labO = o.right ? gray(ctx, 'Earth’s center', EA.O, { dy: 30 * ctx.uiScale })
      : gray(ctx, 'Earth’s center', EA.O, { dx: -10 * ctx.uiScale, dy: 14 * ctx.uiScale, align: 'right' });
    return [S.dO, S.labO];
  }
  // ℓ₂ through Syene and the center; ℓ₁ through Alexandria (both straight down from the top, as the sunlight comes). Each name
  // sits beside its line's top arrow, 0.35 units down (a fraction of the line), well above the city names and the miles
  const NAME_DOWN = 0.35;
  const l2Line = (ctx) => { const top = EA.top(ctx.narrow), len = top + 0.6; return CH6.line(ctx.scene, [0, top], EA.O, { span: [0, len], name: '\\ell_2', nameAt: NAME_DOWN / len, nameSide: 1, z: 6 }); };
  const l1Line = (ctx, aDeg) => { const A = FIG.city(aDeg), top = EA.top(ctx.narrow), len = top - A[1] + 0.8; return CH6.line(ctx.scene, [A[0], top], A, { span: [0, len], name: '\\ell_1', nameAt: NAME_DOWN / len, nameSide: 1, z: 6 }); };
  const tLine = (ctx, aDeg, span = [-0.8, 6.4]) => CH6.line(ctx.scene, EA.O, polar(EA.O, 1, aDeg), { span, color: K.lav, name: 't', nameAt: 'end', nameSide: 1, z: 6 });
  function sun(ctx) {
    const at = EA.sun(ctx.narrow);
    S.sun = FIG.sun(at);
    S.sunLab = gray(ctx, 'the sun, far away', [at[0] + 0.62, at[1]], { dx: 6 * ctx.uiScale, align: 'left' });
    return [...S.sun.mobs, S.sunLab];
  }
  const sunMarks = (ctx) => [CH6.parallelMarks(ctx.scene, [FIG.city(EA.A)[0], 5.7], [FIG.city(EA.A)[0], 5.1], 1), CH6.parallelMarks(ctx.scene, [0, 5.7], [0, 5.1], 1)];
  // ∠1 at Alexandria and ∠2 at the center: between straight up (heading of the city) and the sunlight's upward direction
  const angle1 = (ctx, aDeg) => arcAt(ctx, FIG.city(aDeg), EA.S, aDeg, { label: '1' });
  const angle2 = (ctx, aDeg, o = {}) => arcAt(ctx, EA.O, EA.S, aDeg, Object.assign({ label: '2' }, o));
  const measureAt = (ctx, s, V, aDeg, o = {}) => along(ctx, s, V, (EA.S + aDeg) / 2, ctx.narrow ? 96 : 104, Object.assign({ color: K.gold }, o));
  // ∠2's measure: beside its small arc at the center, just right of ℓ₂ (as on the scale drawing), not out under Alexandria
  const measure2 = (ctx, s, o = {}) => tex(s, EA.O, Object.assign({ dx: 10 * ctx.uiScale, dy: (ctx.narrow ? -30 : -40) * ctx.uiScale, align: 'left', size: ctx.narrow ? 15 : 16, color: K.gold }, o));

  // ================================================================== eratosthenes: the hook
  beat('eratosthenes', {
    learn: 'About 2,200 years ago, Eratosthenes, a Greek scholar in Egypt, found how far it is around the whole Earth without traveling over 500 miles.',
    teach: 'Measuring the Earth, 2,200 years ago.',
    ask: 'How could anyone find the distance around the whole Earth without traveling around it?',
    answer: 'With two cities 500 miles apart, the sun at noon, and a fact about parallel lines. The lesson shows how.',
  }, async (ctx) => {
    reset();
    ctx.say();
    frameNow(ctx, wholeBox(ctx));
    earthBase(ctx, EA.A);
    await ctx.play(Create(S.circle, { runTime: 1.4 }));
    await ctx.play(LaggedStart([Write(S.earthLab, { runTime: 0.5 }), FadeIn([S.dA, S.dS], { runTime: 0.5 }), FadeIn(S.note, { runTime: 0.5 })], { lagRatio: 0.5 }));
    // the distance around, still unknown: a teal dashed loop just outside the Earth
    S.loop = FIG.circle(EA.O, EA.R + 0.4, { stroke: K.teal, width: 2, z: 5 });
    S.loop.addUpdater((m, sc) => { m.style.dash = `${6 * sc.uiScale} ${6 * sc.uiScale}`; });
    S.loopLab = Text('around: ? miles', { at: [0, -EA.R - 0.4], dy: 18 * ctx.uiScale, size: ctx.narrow ? 15 : 16, color: K.teal, z: 14 });
    await ctx.play(Create(S.loop, { runTime: 1.6 }));
    await ctx.play(Write(S.loopLab, { runTime: 0.6 }));
  });

  // ================================================================== two-cities
  beat('two-cities', {
    learn: 'Alexandria sits about 500 miles from Syene (today called Aswan), almost straight north of it. Eratosthenes knew that distance.',
    teach: 'Alexandria: 500 miles north of Syene.',
    ask: 'How far apart are Alexandria and Syene?',
    answer: 'About 500 miles, with Alexandria due north of Syene.',
  }, async (ctx) => {
    ctx.tint([['500 miles', K.teal, 'text']]); // the teal distance along the Earth, in the words too
    ctx.say();
    // in the city view only the upper part of the Earth shows: its lower part would run behind the words below
    S.upper = FIG.arc(EA.O, EA.R, -12, 192, { stroke: K.white, width: 2, z: 6, cap: 'butt' });
    await ctx.play(AnimGroup([fadeAll([S.loop, S.loopLab], 0.5), frame(ctx, cityBox(ctx), {}, 1.4), FadeIn(S.upper, { runTime: 0.6 }), FadeOut(S.circle, { runTime: 0.6 })]));
    const names = cityNames(ctx, EA.A);
    await ctx.play(LaggedStart(names.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    const miles = milesArc(ctx, EA.A);
    await ctx.play(Create(S.arcAS, { runTime: 0.8 }));
    await ctx.play(AnimGroup(miles.slice(1).map((m) => Write(m, { runTime: 0.6 }))));
  });

  // ================================================================== noon-syene: ℓ₂
  beat('noon-syene', {
    learn: 'At noon one day the sun was straight overhead in Syene. Its light, line ℓ₂, came straight down, toward Earth’s center.',
    teach: 'At Syene: the sun straight overhead.',
    ask: 'Where was the sun at noon that day, seen from Syene?',
    answer: 'Straight overhead: its light, line ℓ₂, came straight down, toward Earth’s center.',
  }, async (ctx) => {
    ctx.say();
    sun(ctx);
    await ctx.play(AnimGroup([Create(S.sun.disc, { runTime: 0.6 }), LaggedStart(S.sun.rays.map((r) => Create(r, { runTime: 0.3 })), { lagRatio: 0.2 }), Write(S.sunLab, { runTime: 0.6 })]));
    S.l2 = l2Line(ctx);
    await ctx.play(S.l2.show({ runTime: 1.2 }));
    const c = center(ctx);
    await ctx.play(AnimGroup([FadeIn(c[0], { runTime: 0.4 }), Write(c[1], { runTime: 0.6 })]));
    await ctx.play(Indicate(S.dO, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== noon-alex: ℓ₁ and ∠1
  beat('noon-alex', {
    learn: 'At that moment, in Alexandria, sunlight ℓ₁ came in at 7.5° to straight up (drawn wider here). Call that angle ∠1.',
    teach: 'At Alexandria: 7.5° from straight up.',
    ask: 'What angle did the sunlight make with straight up in Alexandria?',
    answer: 'About 7.5°: ∠1, between the sunlight ℓ₁ and the straight-up direction there.',
  }, async (ctx) => {
    tintAngles(ctx, { 1: K.gold });
    ctx.tint([['7.5°', K.gold, 'text']]); // ∠1's gold measure, in the words too (until the guess about ∠2, where it would hint)
    ctx.say();
    const A = FIG.city(EA.A), ui = ctx.uiScale;
    // straight up at Alexandria: a dashed line from the city outward
    S.up = new PathMob([A, polar(EA.O, 6.4, EA.A)], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    S.up.addUpdater((m, sc) => { m.style.dash = `${6 * sc.uiScale} ${5 * sc.uiScale}`; });
    S.upLab = gray(ctx, 'straight up', polar(EA.O, 5.9, EA.A), { dx: -12 * ui, align: 'right' });
    await ctx.play(AnimGroup([Create(S.up, { runTime: 0.8 }), Write(S.upLab, { runTime: 0.6 })]));
    S.l1 = l1Line(ctx, EA.A);
    await ctx.play(S.l1.show({ runTime: 1.1 }));
    S.a1 = angle1(ctx, EA.A);
    S.m1 = measureAt(ctx, deg('7.5'), A, EA.A);
    await ctx.play(S.a1.show());
    await ctx.play(Write(S.m1, { runTime: 0.5 }));
  });

  // ================================================================== parallel-rays
  beat('parallel-rays', {
    learn: `The sun is so far away that its two lines of light are almost exactly parallel. Eratosthenes treated them as parallel: ${nb('ℓ₁ ∥ ℓ₂')}.`,
    teach: 'The sun’s lines: ℓ₁ ∥ ℓ₂.',
    ask: 'Why could Eratosthenes treat the two lines of sunlight as parallel?',
    answer: 'The sun is so far away that the two lines are almost exactly parallel, so he assumed ℓ₁ ∥ ℓ₂.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([flashLine(S.l1), flashLine(S.l2)]));
    S.sm = sunMarks(ctx);
    await ctx.play(AnimGroup(S.sm.map((m) => m.show())));
    await ctx.play(AnimGroup(S.sm.map((m) => Indicate(m.mobs, { scale: 1.6, runTime: 0.7 }))));
  });

  // ================================================================== center-need: the angle we want, and why it is out of reach
  beat('center-need', {
    learn: 'We want the angle between the cities at Earth’s center: it tells what fraction of the whole way around the 500 miles are.',
    teach: 'Wanted: the angle at Earth’s center.',
    ask: 'Why do we want the angle at Earth’s center, and why can’t it be measured directly?',
    answer: 'It says what fraction of the whole way around the 500 miles are. But no one can stand at Earth’s center with a protractor; a line must carry an angle there.',
  }, async (ctx) => {
    ctx.say();
    // the 500 miles, then the two cities, then the center, where the angle between them would be
    await ctx.play(E.ShowPassingFlash(FIG.arc(EA.O, EA.R, EA.S, EA.A, { width: 5 }), { color: K.teal, strokeWidth: 6, runTime: 1 }));
    await ctx.play(AnimGroup([Indicate(S.dA, { scale: 2, runTime: 0.6 }), Indicate(S.dS, { scale: 2, runTime: 0.6 })]));
    await ctx.play(AnimGroup([Indicate(S.dO, { scale: 2.2, runTime: 0.8 }), Indicate(S.labO, { scale: 1.2, runTime: 0.8 })]));
    await ctx.play(Wait(0.6));
  });

  // ================================================================== center-idea: a line to carry an angle there (a pause)
  beat('center-idea', {
    learn: 'No one can measure at Earth’s center. Is there a line through Alexandria, where ∠1 was measured, that also passes through it?',
    teach: 'Ask: which line reaches the center?',
    ask: 'No one can measure at Earth’s center. Is there a line through Alexandria that also passes through it?',
    answer: 'Yes: the straight-up line at Alexandria, run back down. Straight up always points directly away from Earth’s center.',
  }, async (ctx) => {
    ctx.say();
    // Alexandria and its gold ∠1, then the center: a line through both is wanted
    await ctx.play(AnimGroup([Indicate(S.dA, { scale: 2, runTime: 0.7 }), S.a1.flash()]));
    await ctx.play(Indicate(S.dO, { scale: 2.2, runTime: 0.8 }));
    await ctx.play(Wait(0.8));
  });

  // ================================================================== transversal-t
  beat('transversal-t', {
    learn: `Yes: straight up points away from Earth’s center, so Alexandria’s straight-up line runs through it. Call it ${nb('t')}: a transversal of ℓ₁ and ℓ₂.`,
    teach: `Line ${nb('t')} crosses both lines of sunlight.`,
    ask: 'Which line crosses both lines of sunlight, and what is such a line called?',
    answer: 'Line t, the straight-up line at Alexandria, run down through Earth’s center (straight up points directly away from the center). A line crossing two lines like this is a transversal.',
  }, async (ctx) => {
    ctx.say();
    S.t = tLine(ctx, EA.A);
    await ctx.play(AnimGroup([fadeAll([S.up, S.upLab], 0.6), S.t.show({ runTime: 1.2 })]));
    S.up = null; S.upLab = null;
    // ∠2 at the center: gray, its size unknown
    S.a2 = angle2(ctx, EA.A, { color: K.muted, fill: 0 });
    S.m2 = measure2(ctx, '?', { color: K.muted });
    await ctx.play(S.a2.show());
    await ctx.play(Write(S.m2, { runTime: 0.4 }));
  });

  // ================================================================== center-guess
  const CENTER_SAY = {
    d7: '7.5°. ∠1 and ∠2 sit in the same spot at their crossings: corresponding angles of parallel lines, so they’re equal.',
    d82: `${nb('82.5° + 7.5° = 90°')}, but nothing here is a right angle. ∠1 and ∠2 are corresponding angles of parallel lines: 7.5°.`,
    d172: `172.5° is the angle beside ∠1 on ${nb('t')}, its linear-pair partner. ∠2 sits in ∠1’s spot at its crossing: corresponding, 7.5°.`,
  };
  beat('center-guess', {
    learn: `∠2 is the angle at Earth’s center between the two cities, from ℓ₂ to ${nb('t')}. How big is it? Tap 7.5°, 82.5° or 172.5° below.`,
    teach: 'Tap 7.5°, 82.5° or 172.5° below.',
    ask: 'How big is ∠2, the angle at Earth’s center between the two cities?',
    answer: '7.5°: ∠1 and ∠2 are corresponding angles of the parallel lines ℓ₁ and ℓ₂, so they are equal.',
  }, async (ctx) => {
    ctx.tint([['7.5°', null]]); // a gold 7.5° among the choices would point at the answer
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd7', text: '7.5°' }, { id: 'd82', text: '82.5°' }, { id: 'd172', text: '172.5°' }]));
    await ctx.play(frame(ctx, cityBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd7' });
    tintAngles(ctx, { 1: K.gold, 2: K.gold }); // ∠2 turns gold with the reveal
    ctx.say(CENTER_SAY[g] || CENTER_SAY.d7, '∠2 is 7.5°.');
    await ctx.play(w.reveal('d7'));
    S.m2b = measure2(ctx, deg('7.5'));
    await ctx.play(AnimGroup([recolor(S.a2, K.gold, 0.6), FadeOut(S.m2, { runTime: 0.3 }), Write(S.m2b, { runTime: 0.6 })]));
    S.a2.set({ fill: 0.15 });
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
  });

  // ================================================================== confess
  beat('confess', {
    learn: 'I have to confess: I just used a fact we never proved, that parallel lines make equal corresponding angles. We proved the reverse.',
    teach: 'That fact was never proved.',
    ask: 'Which fact did the answer 7.5° use, and had it been proved?',
    answer: 'That parallel lines make equal corresponding angles. It had not: the lesson on proving lines parallel proved the reverse.',
  }, async (ctx) => {
    ctx.say();
    // one row on a laptop; two on a phone, where one row would not fit between the side zones
    const ui = ctx.uiScale, y = ctx.insets.top + 22 * ui, sz = ctx.narrow ? 15 : 18, rowH = 24 * ui;
    const rows = ctx.narrow ? ['parallel lines →', 'equal corresponding angles'] : ['parallel lines → equal corresponding angles'];
    S.fact = rows.map((r, i) => Text(r, { space: 'hud', at: [midX(ctx), y + i * rowH], size: sz, color: K.white, z: 30 }));
    const ww = W.measure(rows[rows.length - 1], { size: sz * ui }).w, yq = y + (rows.length - 1) * rowH;
    S.factQ = Text('?', { space: 'hud', at: [midX(ctx) + ww / 2 + 8 * ui, yq], align: 'left', size: sz + 6, color: K.muted, z: 30 });
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, cityBox(ctx), { top: Math.ceil(yq + 22 * ui - ctx.insets.top) }, 0.8)]));
    S.opts = null;
    await ctx.play(LaggedStart(S.fact.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.6 }));
    await ctx.play(new Succession([FadeIn(S.factQ, { runTime: 0.3 }), Indicate(S.factQ, { scale: 1.8, runTime: 0.6 })]));
  });

  // ---------------------------------------------------------------- statements with a truth lamp at the left
  // spec = { a, b, colors }; the sentence is LG.ifThen's "If a, then b."; y is the top of the row (hud px)
  function stmtLayout(ctx) {
    // on a phone the lamp sits on a line of its own above the sentence, so the sentence gets the whole width
    const ui = ctx.uiScale, ins = ctx.insets, m = (ctx.narrow ? 4 : 10) * ui, left = ins.left + m, right = ctx.size.w - ins.right - m;
    const lampW = ctx.narrow ? 0 : 70 * ui, lampH = ctx.narrow ? 22 * ui : 0;
    const width = Math.min(right - left - lampW, 640 * ui);
    // one size for every statement of the lesson, small enough that "If" and the first phrase with its ", then" share a line
    // (in teaching mode on a phone the larger letters would otherwise leave "If" alone on the first line)
    const heads = [CORR, CONV, VSTMT, VCONV].flatMap((sp) => [sp.a, sp.b]).map((t) => `If ${t}, then`);
    let size = ctx.narrow ? 15 : 19;
    while (size > 12 && Math.max(...heads.map((t) => W.measure(t, { size: size * ui }).w)) > width - 4) size -= 0.5;
    const x0 = (left + right) / 2 - (lampW + width) / 2;
    return { ui, lampW, lampH, size, width, x0 };
  }
  function stmt(ctx, spec, y, value) {
    const L = stmtLayout(ctx);
    const it = LG.ifThen(ctx.scene, spec, { at: [L.x0 + L.lampW, y + L.lampH], size: L.size, align: 'left', width: L.width });
    const lineH = L.size * L.ui * 1.5;
    const lamp = LG.truth(ctx.scene, [L.x0 + 8 * L.ui, y + (ctx.narrow ? L.lampH / 2 : lineH / 2)], value, { space: 'hud', size: 14 });
    const b = it.bounds();
    return { it, lamp, mobs: [...it.mobs, lamp, lamp.label], bottom: y + L.lampH + b.h, show: () => new AnimGroup([it.show(), FadeIn([lamp, lamp.label], { runTime: 0.6 })]) };
  }
  const CORR = { a: 'corresponding angles are equal', b: 'the lines are parallel', colors: { a: K.gold } };
  const CONV = { a: 'the lines are parallel', b: 'corresponding angles are equal', colors: { b: K.gold } };
  // the two corresponding-angle statements: the second is the converse already (swapped), or about to become it
  function corrRows(ctx, swapped) {
    const ui = ctx.uiScale, y1 = ctx.insets.top + (ctx.narrow ? 40 : 60) * ui;
    S.r1 = stmt(ctx, CORR, y1, true);
    S.r2 = stmt(ctx, swapped ? CONV : CORR, S.r1.bottom + (ctx.narrow ? 28 : 34) * ui, null);
    return [S.r1, S.r2];
  }

  // ================================================================== converse
  beat('converse', {
    learn: 'Recall: swapping a statement’s “if” and “then” parts gives its converse. We proved the top statement; Eratosthenes needs its converse.',
    teach: 'A statement and its converse.',
    ask: 'What is the converse of “If corresponding angles are equal, then the lines are parallel”?',
    answer: '“If the lines are parallel, then corresponding angles are equal”: the if part and the then part swap places.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    const [r1, r2] = corrRows(ctx);
    await ctx.play(r1.show());
    await ctx.play(r2.it.show());
    await ctx.play(r2.it.converse());
    await ctx.play(FadeIn([r2.lamp, r2.lamp.label], { runTime: 0.6 }));
    await ctx.play(Indicate([r2.lamp, r2.lamp.label], { scale: 1.4, runTime: 0.6 }));
  });

  // ---------------------------------------------------------------- vertical angles and two separate equal angles
  const vBox = (ctx) => (ctx.narrow ? FIG.VERT.narrowBox : FIG.VERT.box);
  const VSTMT = { a: 'two angles are vertical angles', b: 'they are equal' };
  const VCONV = { a: 'two angles are equal', b: 'they are vertical angles' };
  const vTop = (ctx, bottom) => ({ top: Math.ceil(bottom + 10 * ctx.uiScale - ctx.insets.top) });

  // ================================================================== vertical
  beat('vertical', {
    learn: 'Is a converse always true? Recall: where two lines cross, opposite angles are *vertical angles*. They are always equal.',
    teach: 'Vertical angles are equal.',
    ask: 'What are vertical angles, and what is always true of them?',
    answer: 'The angles across from each other where two lines cross. Vertical angles are always equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    S.v1 = stmt(ctx, VSTMT, ctx.insets.top + 10 * ui, true);
    const box = vBox(ctx);
    frameNow(ctx, box, vTop(ctx, S.v1.bottom + (ctx.narrow ? 70 : 60) * ui));
    await ctx.play(S.v1.show());
    const { h1, h2 } = FIG.VERT;
    S.vl = [CH6.line(ctx.scene, [0, 0], polar([0, 0], 1, h1), { box: inner(box), arrows: true }), CH6.line(ctx.scene, [0, 0], polar([0, 0], 1, h2), { box: inner(box), arrows: true })];
    await ctx.play(LaggedStart(S.vl.map((L) => L.show()), { lagRatio: 0.4 }));
    S.va = [arcAt(ctx, [0, 0], h2, h1, { color: K.white, fill: 0, label: deg('40'), size: ctx.narrow ? 15 : 16, labelGap: 8 }), arcAt(ctx, [0, 0], 180 + h2, 180 + h1, { color: K.white, fill: 0, label: deg('40'), size: ctx.narrow ? 15 : 16, labelGap: 8 })];
    await ctx.play(LaggedStart(S.va.map((a) => a.show()), { lagRatio: 0.5 }));
  });

  // ================================================================== converse-trap
  const TRAP_SAY = {
    false: 'False: these two 40° angles are equal, yet far apart, not vertical angles. A true statement can have a false converse.',
    true: 'Look: these two 40° angles are equal, but they don’t even touch, so they aren’t vertical angles. The converse is false.',
  };
  beat('converse-trap', {
    learn: 'Its converse: if two angles are equal, then they are vertical angles. Is that converse true? Tap True or False below.',
    teach: 'Tap True or False below.',
    ask: 'Is the converse true: if two angles are equal, then they are vertical angles?',
    answer: 'False: two separate 40° angles are equal but are not vertical angles. A true statement can have a false converse.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    S.v2 = stmt(ctx, VCONV, S.v1.bottom + (ctx.narrow ? 16 : 14) * ui, null);
    const w = (S.opts = options(ctx, [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }]));
    await ctx.play(AnimGroup([S.v2.show(), frame(ctx, vBox(ctx), Object.assign(vTop(ctx, S.v2.bottom), { bottom: w.inset().bottom }), 0.8)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'false' });
    ctx.say(TRAP_SAY[g] || TRAP_SAY.false, 'Equal, but not vertical.');
    await ctx.play(w.reveal('false'));
    // the crossing goes; two separate 40-degree angles draw on
    await ctx.play(fadeAll([S.vl.map((L) => L.mobs), S.va], 0.5));
    S.trap = FIG.TRAP(ctx.narrow).map((T) => {
      const r0 = new PathMob([T.V, polar(T.V, T.r, T.a)], { stroke: K.white, width: 2, z: 6, cap: 'round' });
      const r1 = new PathMob([T.V, polar(T.V, T.r, T.a + 40)], { stroke: K.white, width: 2, z: 6, cap: 'round' });
      const arc = arcAt(ctx, T.V, T.a, T.a + 40, { color: K.white, fill: 0, label: deg('40'), size: ctx.narrow ? 15 : 16, labelGap: 8 });
      return { r0, r1, arc, d: dot(T.V, { r: 3.5 }) };
    });
    await ctx.play(LaggedStart(S.trap.map((T) => new Succession([AnimGroup([Create(T.r0, { runTime: 0.6 }), Create(T.r1, { runTime: 0.6 }), FadeIn(T.d, { runTime: 0.3 })]), T.arc.show()])), { lagRatio: 0.6 }));
    await ctx.play(S.v2.lamp.set(false));
  });

  // ================================================================== needs-proof
  beat('needs-proof', {
    learn: 'So a converse needs its own proof, even when the statement is true. The Parallel Postulate makes a proof of this converse possible.',
    teach: 'The converse needs its own proof.',
    ask: 'Why can’t we just use the converse of the Corresponding Angles Test?',
    answer: 'A converse can be false even when the statement is true, so it needs its own proof. Here the Parallel Postulate makes one possible.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    const [r1, r2] = corrRows(ctx, true);
    await ctx.play(AnimGroup([r1.show(), new Succession([Wait(0.3), r2.show()])]));
    const ui = ctx.uiScale, b = r2.it.bounds();
    S.needs = Text('needs its own proof', { space: 'hud', at: [b.x, r2.bottom + 22 * ui], align: 'left', size: ctx.narrow ? 15 : 17, color: K.muted, z: 30 });
    await ctx.play(AnimGroup([Indicate([r2.lamp, r2.lamp.label], { scale: 1.5, runTime: 0.7 }), Write(S.needs, { runTime: 0.8 })]));
  });

  // ---------------------------------------------------------------- the crossing figure (the proof and the corollaries)
  const crossBox = (ctx) => FIG.crossBox(ctx.narrow);
  function makeCross(ctx, o = {}) {
    const narrow = ctx.narrow;
    const X = CH6.cross(ctx.scene, Object.assign({
      A: FIG.A, B: FIG.B, t: FIG.T, h1: 0, h2: 0, box: inner(crossBox(ctx)),
      colors: { t: K.lav },
    }, o, {
      // the transversal's name sits at its lower end: at its top end it would meet the upper crossing's name (P) in teaching
      // mode; on a phone the level lines' names sit at their left ends too
      nameAt: Object.assign(narrow ? { l1: 'start', l2: 'start', t: 'start' } : { t: 'start' }, o.nameAt || {}),
    }));
    if (narrow) {
      const angle0 = X.angle;
      X.angle = (n) => { const a = angle0(n); if (!a.__gap) { a.__gap = true; a.set({ labelGap: 5 }); } return a; };
    }
    return X;
  }
  // one arrow mark on each of the two level lines, at the same x, left of both crossings
  function levelMarks(ctx, ys, n = 1) {
    const box = crossBox(ctx), x = (box[0] + FIG.B[0]) / 2 + (ctx.narrow ? -0.15 : 0);
    return ys.map((y) => CH6.parallelMarks(ctx.scene, [x - 0.1, y], [x + 0.1, y], n));
  }
  const proofIns = (ctx) => (S.proof ? S.proof.inset() : {});

  // ================================================================== setup-proof
  const PROOF = [
    { id: 'g', s: '\\ell_1 \\parallel \\ell_2', r: 'Given' },
    { id: 's', s: `${mA(1, K.gold)} \\neq ${mA(2, K.gold)}`, r: 'Supposed, to look for a contradiction' },
    { id: 'd', s: `\\text{Draw } \\ell_3 \\text{ with } ${mA(3, K.gold)} = ${mA(2, K.gold)}`, r: 'The Protractor Postulate' },
    { id: 'p', s: '\\ell_3 \\parallel \\ell_2', r: 'The Corresponding Angles Test' },
    { id: 'c', s: '\\text{Two parallels to } \\ell_2 \\text{ through } P', r: 'Impossible: the Parallel Postulate' },
    { id: 'e', s: `${mA(1, K.gold)} = ${mA(2, K.gold)}`, r: 'The supposition was false' },
  ];
  beat('setup-proof', {
    learn: `Here ${nb('ℓ₁ ∥ ℓ₂')}, cut by a transversal ${nb('t')} at P and Q. ∠1 and ∠2 are corresponding angles. Let’s prove ${nb('∡1 = ∡2')} (∡1 is the measure of ∠1).`,
    teach: `Given ℓ₁ ∥ ℓ₂. Prove ∡1 = ∡2.`,
    ask: 'What is given, and what are we proving?',
    answer: 'Given: ℓ₁ ∥ ℓ₂, cut by transversal t. To prove: the corresponding angles ∠1 and ∠2 are equal, ∡1 = ∡2.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    tintAngles(ctx, { 1: K.gold, 2: K.gold });
    ctx.say();
    const p = (S.proof = W.proof(ctx.scene, PROOF, ctx.narrow ? { place: 'top', size: 14 } : { place: 'left', size: 16 }));
    frameNow(ctx, crossBox(ctx), proofIns(ctx));
    const X = (S.X = makeCross(ctx, { names: { l1: '\\ell_1', l2: '\\ell_2', t: 't', A: 'P', B: 'Q' }, labels: { 2: '1', 6: '2' } }));
    await ctx.play(X.show({ ids: ['l1', 'l2'], lag: 0.4 }));
    S.pm = levelMarks(ctx, [FIG.A[1], FIG.B[1]]);
    await ctx.play(AnimGroup(S.pm.map((m) => m.show())));
    await ctx.play(X.show({ ids: ['t', 'names'], lag: 0.4 }));
    await ctx.play(X.angles({ ids: [2, 6], color: K.gold, label: 'number', lag: 0.4 }));
    await ctx.play(p.show({ from: 'g', upTo: 'g' }));
  });

  // ================================================================== suppose
  beat('suppose', {
    learn: `No fact yet starts from parallel lines, so a direct proof has nowhere to begin. Go indirectly: suppose ${nb('∡1 ≠ ∡2')} and seek a contradiction.`,
    teach: `Suppose ∡1 ≠ ∡2.`,
    ask: 'How does the indirect proof begin?',
    answer: 'By supposing the opposite of what we want, ∡1 ≠ ∡2, and looking for a contradiction. A direct proof has nowhere to begin: no fact we have starts from parallel lines (the tests go from angles to parallel lines).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.show({ from: 's', upTo: 's' }));
    await ctx.play(AnimGroup([S.X.angle(2).flash(), S.X.angle(6).flash()]));
  });

  // ================================================================== l3-idea: where a contradiction could come from (a pause)
  beat('l3-idea', {
    learn: 'Where could a contradiction come from? Our tests turn equal angles into parallel lines. What if a line through P copied ∠2 into ∠1’s spot?',
    teach: 'Ask: what if a line through P copied ∠2?',
    ask: 'Our tests turn equal angles into parallel lines. What would a line through P be if it made an angle equal to ∠2 in ∠1’s spot?',
    answer: 'Parallel to ℓ₂, by the Corresponding Angles Test. And since ∡1 ≠ ∡2, it would not be ℓ₁: a second line through P. The next steps build it.',
  }, async (ctx) => {
    ctx.say();
    // ∠2, then the way up the transversal from Q to P, then the spot at P it would be copied into
    const X = S.X;
    await ctx.play(X.angle(6).flash());
    await ctx.play(E.ShowPassingFlash(Line(FIG.B, FIG.A, { stroke: K.lav, width: 3 }), { color: K.lav, strokeWidth: 6, runTime: 1 }));
    await ctx.play(X.angle(2).flash());
    await ctx.play(Wait(0.8));
  });

  // ================================================================== draw-l3
  beat('draw-l3', {
    learn: `Draw ℓ₃ through P so its angle in ∠1’s spot, ∠3, equals ∠2; the Protractor Postulate allows it. As ${nb('∡1 ≠ ∡2')}, ℓ₃ isn’t ℓ₁.`,
    teach: `Draw ℓ₃ through P with ∡3 = ∡2.`,
    ask: 'How is ℓ₃ drawn, what allows it, and why is it a different line from ℓ₁?',
    answer: 'Through P, so that ∠3 (in ∠1’s spot) equals ∠2: the Protractor Postulate lets us draw an angle of any size. Since ∡1 ≠ ∡2, ∠3 is not ∠1, so ℓ₃ is not ℓ₁.',
  }, async (ctx) => {
    tintAngles(ctx, { 1: K.gold, 2: K.gold, 3: K.gold });
    ctx.say();
    const box = inner(crossBox(ctx));
    S.l3 = CH6.line(ctx.scene, FIG.A, polar(FIG.A, 1, FIG.l3(ctx.narrow)), { box, dash: [7, 5], name: '\\ell_3', nameAt: 'start', nameSide: ctx.narrow ? -1 : 1, z: 5 });
    await ctx.play(S.l3.show({ runTime: 1 }));
    // on a laptop l3 runs just under l1 (8 degrees apart), so ∠3's arc is drawn wider and starts close to l3
    const t = FIG.T, g3 = ctx.narrow ? 6 : 3;
    S.a3 = AN.arc(ctx.scene, FIG.A, polar(FIG.A, 1, FIG.l3(ctx.narrow) + g3), polar(FIG.A, 1, t - 5), { dir: 'ccw', color: K.gold, rpx: ctx.narrow ? 46 : 74, label: '3', size: ctx.narrow ? 14 : 16, labelGap: ctx.narrow ? 5 : 8, z: 12 });
    await ctx.play(S.a3.show());
    // a gray note: ℓ₃ is only supposed, so the picture of it can't be right (on a laptop above its name at the left end; on a
    // phone, where its name sits under that end, above ℓ₁'s name, clear of t)
    const ui = ctx.uiScale, sz = ctx.narrow ? 14 : 15;
    const at = ctx.narrow ? [box[0], FIG.A[1]] : S.l3.ends()[0];
    const dy0 = -50;
    S.l3note = [tex('\\ell_3\\text{ is only supposed,}', at, { dx: 2 * ui, dy: (dy0 - 44) * ui, align: 'left', size: sz, color: K.muted }),
      Text('so it can’t be', { at, dx: 2 * ui, dy: (dy0 - 22) * ui, align: 'left', size: sz, color: K.muted, z: 14 }),
      Text('drawn exactly', { at, dx: 2 * ui, dy: dy0 * ui, align: 'left', size: sz, color: K.muted, z: 14 })];
    await ctx.play(LaggedStart(S.l3note.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(S.proof.show({ from: 'd', upTo: 'd' }));
  });

  // ================================================================== l3-parallel
  beat('l3-parallel', {
    learn: `∠3 and ∠2 are equal corresponding angles of ℓ₃ and ℓ₂. So by the Corresponding Angles Test, ${nb('ℓ₃ ∥ ℓ₂')}.`,
    teach: `Corresponding Angles Test: ℓ₃ ∥ ℓ₂.`,
    ask: 'Why is ℓ₃ parallel to ℓ₂?',
    answer: '∠3 and ∠2 are equal corresponding angles of ℓ₃ and ℓ₂ with t, so ℓ₃ ∥ ℓ₂ by the Corresponding Angles Test.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.a3.flash(), S.X.angle(6).flash()]));
    const box = crossBox(ctx), tn = Math.tan(FIG.l3(ctx.narrow) * FIG.RAD), x = (box[0] + FIG.B[0]) / 2 + (ctx.narrow ? -0.15 : 0), y = FIG.A[1] + (x - FIG.A[0]) * tn;
    S.pm3 = CH6.parallelMarks(ctx.scene, [x - 0.1, y - 0.1 * tn], [x + 0.1, y + 0.1 * tn], 1);
    await ctx.play(S.pm3.show());
    await ctx.play(S.proof.show({ from: 'p', upTo: 'p' }));
  });

  // ================================================================== which-rule
  const RULE_SAY = {
    pp: 'The Parallel Postulate: through P there is exactly one line parallel to ℓ₂, yet here are two. A contradiction.',
    prot: 'The Protractor Postulate is what let us draw ℓ₃. The rule broken: through P, exactly one parallel to ℓ₂, yet here are two.',
    ext: 'There’s no triangle here. Two lines through P, both parallel to ℓ₂: that breaks the Parallel Postulate.',
  };
  beat('which-rule', {
    learn: 'Now ℓ₁ and ℓ₃ both pass through P, and both are parallel to ℓ₂. Which rule does that break? Tap one of the three rules below.',
    teach: 'Tap the rule that is broken.',
    ask: 'ℓ₁ and ℓ₃ both pass through P and are both parallel to ℓ₂. Which rule does that break?',
    answer: 'The Parallel Postulate: through a point not on a line there is exactly one parallel to the line, not two.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'pp', text: 'The Parallel Postulate' }, { id: 'prot', text: 'The Protractor Postulate' }, { id: 'ext', text: 'The Exterior Angle Theorem' }]));
    // on a phone the proof table steps aside while the three tall option boxes are up (it comes back in conclude)
    const aside = ctx.narrow;
    if (aside) S.proofShown = S.proof.mobs.filter((m) => m.scene);
    await ctx.play(AnimGroup([frame(ctx, crossBox(ctx), Object.assign({}, aside ? {} : proofIns(ctx), { bottom: w.inset().bottom }), 0.8), aside ? S.proof.hide() : Wait(0)]));
    await ctx.play(AnimGroup([flashLine(S.X.lines.l1), flashLine(S.l3)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pp' });
    ctx.say(RULE_SAY[g] || RULE_SAY.pp, 'Two parallels through P: impossible.');
    await ctx.play(w.reveal('pp'));
    if (!aside) await ctx.play(S.proof.show({ from: 'c', upTo: 'c' }));
    // a tail after the reveal (on a phone the row waits for the next step): the two parallels through P flash again
    await ctx.play(AnimGroup([flashLine(S.X.lines.l1), flashLine(S.l3)]));
  });

  // ================================================================== conclude
  beat('conclude', {
    learn: `So ${nb('∡1 ≠ ∡2')} was false: ${nb('∡1 = ∡2')}. No second line like ℓ₃ exists: parallel lines always make equal corresponding angles.`,
    teach: `So ∡1 = ∡2.`,
    ask: 'What does the contradiction show?',
    answer: 'The supposition ∡1 ≠ ∡2 was false, so ∡1 = ∡2. No second line like ℓ₃, through P and parallel to ℓ₂, exists: parallel lines make equal corresponding angles.',
  }, async (ctx) => {
    ctx.say();
    const back = S.proofShown;
    S.proofShown = null;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, crossBox(ctx), proofIns(ctx), 0.8), back ? FadeIn(back, { runTime: 0.5 }) : Wait(0)]));
    S.opts = null;
    if (back) await ctx.play(S.proof.show({ from: 'c', upTo: 'c' }));
    await ctx.play(AnimGroup([S.l3.hide(), S.a3.hide(), S.pm3.hide(), fadeAll(S.l3note, 0.5)]));
    S.l3note = null;
    await ctx.play(S.proof.show({ from: 'e', upTo: 'e' }));
    await ctx.play(AnimGroup([S.X.angle(2).flash(), S.X.angle(6).flash(), S.proof.flash('e')]));
  });

  // ================================================================== property
  const CORR_PROP = { name: 'Corresponding Angles Property', text: 'If two lines are parallel, then a transversal makes equal corresponding angles with them.' };
  beat('property', {
    learn: 'This is the Corresponding Angles Property: if two lines are parallel, then a transversal makes equal corresponding angles with them.',
    teach: 'The Corresponding Angles Property.',
    ask: 'State the Corresponding Angles Property.',
    answer: 'If two lines are parallel, then a transversal makes equal corresponding angles with them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.hide());
    S.proof = null;
    const card = (S.card = CH6.card(ctx, CORR_PROP));
    await ctx.play(AnimGroup([frame(ctx, crossBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  });

  // ---------------------------------------------------------------- the corollaries: a ∥ r cut by m
  const COR_LABELS = { 1: '1', 5: '2', 4: '3', 6: '4' };
  // the cross's ids of ∠1..∠4: ∠1 top left at a, ∠2 top left at r, ∠3 bottom right at a, ∠4 top right at r
  const ID = { 1: 1, 2: 5, 3: 4, 4: 6 };
  // rows of words over the figure (hud), under the top inset. A row rewritten in place (TransformMatchingTex) keeps its old
  // left edge, so the symbols that stay do not slide when the row's width changes (everything else is centered)
  const ROW = 34;
  const rowY = (ctx, row) => ctx.insets.top + row * ROW * ctx.uiScale + 20 * ctx.uiScale;
  function topRow(ctx, s, row = 0, left = null) {
    const ui = ctx.uiScale, size = ctx.narrow ? 18 : 20;
    const x0 = left != null ? left : midX(ctx) - W.measure(s, { tex: true, size: size * ui }).w / 2;
    const m = new Label(s, { space: 'hud', at: [x0, rowY(ctx, row)], align: 'left', size, color: K.white, z: 30 });
    m.left = x0;
    return m;
  }
  const wordsIns = (ctx, rows = 1) => ({ top: Math.ceil(rows * ROW * ctx.uiScale + 12 * ctx.uiScale) });
  // rewrite a row in place: the symbols that stay keep their places, the rest fade out or fly in from the `extra` rows
  async function rewriteRow(ctx, from, s, row, o = {}) {
    const to = topRow(ctx, s, row, from.left);
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }

  // ================================================================== cor-setup
  beat('cor-setup', {
    learn: `Here ${nb('a ∥ r')}, cut by a transversal ${nb('m')}. ∠1 and ∠2 are corresponding angles, so ${nb('∡1 = ∡2')} (Corresponding Angles Property).`,
    teach: `a ∥ r, cut by ${nb('m')}: ∡1 = ∡2.`,
    ask: 'Why is ∡1 = ∡2?',
    answer: '∠1 and ∠2 are corresponding angles of the parallel lines a and r with the transversal m: the Corresponding Angles Property.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.eq2 = null;
    tintAngles(ctx, { 1: K.gold, 2: K.gold });
    ctx.say();
    frameNow(ctx, crossBox(ctx), wordsIns(ctx));
    const X = (S.X = makeCross(ctx, { names: { l1: 'a', l2: 'r', t: 'm', A: '', B: '' }, labels: COR_LABELS }));
    await ctx.play(X.show({ ids: ['l1', 'l2'], lag: 0.4 }));
    S.pm = levelMarks(ctx, [FIG.A[1], FIG.B[1]]);
    await ctx.play(AnimGroup(S.pm.map((m) => m.show())));
    await ctx.play(X.show({ ids: ['t', 'names'], lag: 0.4 }));
    await ctx.play(X.angles({ ids: [1, 5], color: K.gold, label: 'number', lag: 0.4 }));
    await ctx.play(X.angles({ ids: [4, 6], color: K.muted, label: 'number', lag: 0.3 }));
    S.eq = topRow(ctx, `${mA(1, K.gold)} = ${mA(2, K.gold)}`, 0);
    await ctx.play(Write(S.eq, { runTime: 0.7 }));
  });

  // ================================================================== alt-guess
  const ALT_SAY = {
    vert: `∠3 is across from ∠1, so ${nb('∡3 = ∡1')} (vertical angles), and ${nb('∡1 = ∡2')} (corresponding). So ${nb('∡2 = ∡3')}.`,
    lp: `A linear pair shares a vertex; ∠2 and ∠3 are at different crossings. ∠3 is vertical to ∠1, and ${nb('∡1 = ∡2')}, so ${nb('∡2 = ∡3')}.`,
    look: `Looks can’t prove it. ∠3 is vertical to ∠1, so ${nb('∡3 = ∡1')}, and corresponding angles give ${nb('∡1 = ∡2')}. So ${nb('∡2 = ∡3')}.`,
  };
  beat('alt-guess', {
    learn: `∠2 and ∠3 are alternate interior: between a and r, on opposite sides of ${nb('m')}. Why must ${nb('∡2 = ∡3')}? Tap one of the three reasons below.`,
    teach: `Tap the reason ∡2 = ∡3.`,
    ask: 'Why must the alternate interior angles ∠2 and ∠3 be equal?',
    answer: '∠3 and ∠1 are vertical angles, so ∡3 = ∡1; ∠1 and ∠2 are corresponding, so ∡1 = ∡2. So ∡2 = ∡3.',
  }, async (ctx) => {
    tintAngles(ctx, { 2: K.pink, 3: K.pink });
    ctx.say();
    const X = S.X;
    const w = (S.opts = options(ctx, [{ id: 'vert', text: '∠3 and ∠1 are vertical; ∡1 = ∡2' }, { id: 'lp', text: '∠2 and ∠3 form a linear pair' }, { id: 'look', text: 'They look the same size' }]));
    // room for a second row of words, kept from the start so the figure does not jump after the reveal
    await ctx.play(frame(ctx, crossBox(ctx), Object.assign(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(AnimGroup([X.angles({ ids: [5, 4], color: K.pink, label: 'number', lag: 0.3 }), X.angles({ ids: [1], color: K.muted, label: 'number', lag: 0 })]));
    S.eq.setContent(`${mA(1)} = ${mA(2, K.pink)}`); // the top row follows the arcs: ∠1 gray (white in words), ∠2 pink
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'vert' });
    tintAngles(ctx, { 1: K.gold, 2: K.pink, 3: K.pink }); // ∠1 turns gold with the reveal
    ctx.say(ALT_SAY[g] || ALT_SAY.vert, '∡2 = ∡1 = ∡3.');
    await ctx.play(w.reveal('vert'));
    // ∠3 is across from ∠1: vertical angles, written under ∡1 = ∡2
    await ctx.play(AnimGroup([X.angles({ ids: [1], color: K.gold, label: 'number', lag: 0 }), X.angle(4).flash(), X.angle(1).flash()]));
    S.eq.setContent(`${mA(1, K.gold)} = ${mA(2, K.pink)}`);
    S.eq2 = topRow(ctx, `${mA(3, K.pink)} = ${mA(1, K.gold)}`, 1);
    await ctx.play(Write(S.eq2, { runTime: 0.7 }));
    // and ∡1 = ∡2: ∡2 comes down from the top row into ∡1's place
    await ctx.play(AnimGroup([X.angle(1).flash(), X.angle(5).flash()]));
    S.eq2 = await rewriteRow(ctx, S.eq2, `${mA(3, K.pink)} = ${mA(2, K.pink)}`, 1, { extra: [S.eq], key: [['\\measuredangle 1', null]] });
    // a tail after the reveal: the two equal alternate interior angles pulse
    await ctx.play(AnimGroup([X.angle(5).flash(), X.angle(4).flash()]));
  });

  // ================================================================== alt-name
  const ALT_PROP = { name: 'Alternate Interior Angles Property', text: 'If two lines are parallel, then a transversal makes equal alternate interior angles with them.' };
  beat('alt-name', {
    learn: 'Recall: a theorem that follows quickly from another is a *corollary*. This corollary is the Alternate Interior Angles Property.',
    teach: 'The Alternate Interior Angles Property.',
    ask: 'State the Alternate Interior Angles Property.',
    answer: 'If two lines are parallel, then a transversal makes equal alternate interior angles with them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.eq, S.eq2], 0.4)]));
    S.opts = null; S.eq = null; S.eq2 = null;
    const card = (S.card = CH6.card(ctx, ALT_PROP));
    await ctx.play(AnimGroup([frame(ctx, crossBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([S.X.angle(5).flash(), S.X.angle(4).flash()]));
  });

  // ================================================================== same-side-guess
  const SAME_SAY = {
    supp: `∠4 and ∠2 form a linear pair, adding to 180°, and ${nb('∡2 = ∡3')}. So ${nb('∡3 + ∡4 = 180°')}: they’re supplementary.`,
    eq: `Only if both were 90°. ∠4 and ∠2 form a linear pair, adding to 180°, and ${nb('∡2 = ∡3')}. So ${nb('∡3 + ∡4 = 180°')}.`,
    comp: `∠4 and ∠2 form a linear pair, which adds to 180°, not 90°. With ${nb('∡2 = ∡3')}, that gives ${nb('∡3 + ∡4 = 180°')}.`,
  };
  beat('same-side-guess', {
    learn: `∠3 and ∠4 are interior angles on the same side of ${nb('m')}. What must be true of them? Tap one of the three choices below.`,
    teach: 'Tap what is true of ∠3 and ∠4.',
    ask: 'What must be true of the same-side interior angles ∠3 and ∠4?',
    answer: 'They add up to 180°: ∠4 and ∠2 form a linear pair (180°), and ∡2 = ∡3, so ∡3 + ∡4 = 180°.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.peri, 4: K.peri });
    ctx.say();
    const X = S.X;
    const w = (S.opts = options(ctx, [{ id: 'supp', text: 'They add up to 180°' }, { id: 'eq', text: 'They are equal' }, { id: 'comp', text: 'They add up to 90°' }]));
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, crossBox(ctx), Object.assign(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.8)]));
    S.card = null;
    await ctx.play(AnimGroup([X.angles({ ids: [4, 6], color: K.peri, label: 'number', lag: 0.3 }), X.angles({ ids: [1, 5], color: K.muted, label: 'number', lag: 0 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'supp' });
    tintAngles(ctx, { 2: K.pink, 3: K.peri, 4: K.peri }); // ∠2 turns pink with the reveal
    ctx.say(SAME_SAY[g] || SAME_SAY.supp, '∡3 + ∡4 = 180°.');
    await ctx.play(w.reveal('supp'));
    // the property just proved, on the top row: ∠2 and ∠3 are equal alternate interior angles
    S.eq = topRow(ctx, `${mA(3, K.peri)} = ${mA(2, K.pink)}`, 0);
    await ctx.play(AnimGroup([X.angles({ ids: [5], color: K.pink, label: 'number', lag: 0 }), Write(S.eq, { runTime: 0.7 })]));
    // ∠4 and ∠2 make a straight line along r: a linear pair
    await ctx.play(AnimGroup([X.angle(6).flash(), X.angle(5).flash()]));
    S.eq2 = topRow(ctx, `${mA(2, K.pink)} + ${mA(4, K.peri)} = 180^{\\circ}`, 1);
    await ctx.play(Write(S.eq2, { runTime: 0.7 }));
    // ∡3 comes down from the top row into ∡2's place
    S.eq2 = await rewriteRow(ctx, S.eq2, `${mA(3, K.peri)} + ${mA(4, K.peri)} = 180^{\\circ}`, 1, { extra: [S.eq], key: [['\\measuredangle 2', null]] });
    await ctx.play(AnimGroup([X.angle(4).flash(), X.angle(6).flash()]));
  });

  // ================================================================== same-side-name
  const SAME_PROP = { name: 'Same-Side Interior Angles Property', text: 'If two lines are parallel, then a transversal makes two interior angles on one side that add to 180°: they are supplementary.' };
  beat('same-side-name', {
    learn: 'Another corollary, the Same-Side Interior Angles Property: ∠3 and ∠4 add to 180°. Recall: that makes them supplementary.',
    teach: 'Same-side angles add to 180°.',
    ask: 'State the Same-Side Interior Angles Property.',
    answer: 'If two lines are parallel, then a transversal makes two interior angles on one side that add to 180°: they are supplementary.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.peri, 4: K.peri });
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.eq, S.eq2], 0.4)]));
    S.opts = null; S.eq = null; S.eq2 = null;
    const card = (S.card = CH6.card(ctx, SAME_PROP));
    await ctx.play(AnimGroup([frame(ctx, crossBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([S.X.angle(4).flash(), S.X.angle(6).flash()]));
  });

  // ================================================================== turn-m: every tilt of m (the live figure)
  // where m crosses a slides along a; m turns about its crossing with r, B. B.x (−0.746) is on the slider's 0.1 grid from the
  // left end of either range, so the learner can stand m exactly upright
  const TILT = (narrow) => (narrow ? [-2.246, 2.654] : [-3.246, 3.654]);
  const TURN_DONE = `At every tilt the three gold angles stay equal, and each adds to 180° with ∠4. Upright, ${nb('m')} makes four right angles.`;
  beat('turn-m', {
    learn: `Do the three equal angles and the 180° pair hold at every tilt of ${nb('m')}? Drag the white dot on line a; stop when ${nb('m')} stands straight up.`,
    teach: `Drag the white dot along line a to tilt ${nb('m')}.`,
    ask: 'Tilt m. Do ∡1 = ∡2 = ∡3 and ∡3 + ∡4 = 180° still hold? What happens when m stands upright on a?',
    answer: 'They hold at every tilt (115° and 65° at the start). Upright, m is ⊥ a, and all four angles are 90°: m is ⊥ r as well.',
  }, async (ctx) => {
    tintAngles(ctx, { 1: K.gold, 2: K.gold, 3: K.gold, 4: K.peri });
    ctx.say();
    const X = S.X, st = ctx.store, ui = ctx.uiScale, rg = TILT(ctx.narrow), y = FIG.A[1];
    // the four measures at the top, live: one row on a laptop, two on a phone
    const fmt = (n) => `\\textcolor{${n === 4 ? K.peri : K.gold}}{\\measuredangle ${n} = ${CH6.fmt(Math.round(X.deg(ID[n]) * 10) / 10)}^{\\circ}}`;
    const rows = ctx.narrow ? [[1, 2], [3, 4]] : [[1, 2, 3, 4]];
    S.read = rows.map((r, i) => {
      const m = new Label('', { space: 'hud', at: [midX(ctx), rowY(ctx, i)], size: ctx.narrow ? 17 : 19, z: 31 });
      m.addUpdater((mm) => { mm.setContent(r.map(fmt).join('\\qquad ')); });
      return m;
    });
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, crossBox(ctx), wordsIns(ctx, rows.length), 0.8),
      X.angles({ ids: [1, 5, 4], color: K.gold, label: 'number', lag: 0 }), X.angles({ ids: [6], color: K.peri, label: 'number', lag: 0 })]));
    S.card = null;
    const sl = (S.slider = CH6.slider(ctx.scene, [rg[0], y], [rg[1], y], { snap: 0.1, start: FIG.A, id: 'm', name: '', label: 'Where m crosses line a: drag it along line a' }));
    ctx.scene.remove(...sl.mobs);
    // m runs from B, its crossing with r, through the dot
    const follow = (p) => { X.st.A = p.slice(); X.st.t = Math.atan2(p[1] - X.st.B[1], p[0] - X.st.B[0]) / FIG.RAD; ctx.scene.requestRender(); };
    const upright = (p) => Math.abs(p[0] - FIG.B[0]) < 0.01;
    const doneSay = () => ctx.say(TURN_DONE, 'Every tilt; upright, four right angles.');
    if (ctx.rebuilding) {
      ctx.scene.add(...sl.mobs);
      sl.set([FIG.B[0], y]);
      follow(sl.point());
      sl.lock();
      await ctx.play(FadeIn(S.read, { runTime: 0.4 }));
      doneSay();
      return;
    }
    await ctx.play(AnimGroup([sl.show(), FadeIn(S.read, { runTime: 0.5 })]));
    sl.on((d) => {
      follow(d.p);
      if (upright(d.p) && !st.hit) { st.hit = true; try { doneSay(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { sl.set([FIG.B[0], y]); st.hit = true; doneSay(); } });
    sl.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== perp-turn: why upright on a means upright on r
  beat('perp-turn', {
    learn: `Why? ${nb('m ⊥ a')} makes ∠1 a right angle: 90°. ∠2 corresponds to ∠1, so ${nb('∡2 = ∡1 = 90°')}, and ${nb('m ⊥ r')} as well.`,
    teach: `${nb('m ⊥ a')}, so ∡2 = ∡1 = 90°: ${nb('m ⊥ r')}.`,
    ask: 'If m ⊥ a, why must m ⊥ r?',
    answer: '∠1 is then 90°, and its corresponding angle ∠2 equals it (Corresponding Angles Property), so ∠2 is 90° too: m ⊥ r.',
  }, async (ctx) => {
    tintAngles(ctx, { 1: K.gold, 2: K.gold });
    ctx.say();
    const X = S.X;
    // the handle and the measures go; ∠3 and ∠4 go gray
    await ctx.play(AnimGroup([fadeAll([S.read, S.slider ? S.slider.mobs : []], 0.4), frame(ctx, crossBox(ctx), wordsIns(ctx, 2), 0.8),
      X.angles({ ids: [4, 6], color: K.muted, label: 'number', lag: 0 })]));
    S.read = null; S.slider = null;
    S.eq = topRow(ctx, `${mA(1, K.gold)} = 90^{\\circ}`, 0);
    await ctx.play(AnimGroup([Write(S.eq, { runTime: 0.7 }), X.angle(1).flash()]));
    S.eq2 = topRow(ctx, `${mA(2, K.gold)} = ${mA(1, K.gold)}`, 1);
    await ctx.play(AnimGroup([Write(S.eq2, { runTime: 0.7 }), X.angle(5).flash()]));
    // 90° comes down from the top row into ∡1's place
    S.eq2 = await rewriteRow(ctx, S.eq2, `${mA(2, K.gold)} = 90^{\\circ}`, 1, { extra: [S.eq], key: [['\\measuredangle 1', null]] });
    await ctx.play(AnimGroup([X.angle(1).flash(), X.angle(5).flash()]));
  });

  // ================================================================== perp-property
  const PERP_PROP = { name: 'Perpendicular to Parallels Property', text: 'In a plane, a line at right angles to one of two parallel lines is at right angles to the other.' };
  beat('perp-property', {
    learn: 'The Perpendicular to Parallels Property: in a plane, a line at right angles to one of two parallel lines is at right angles to the other.',
    teach: 'The Perpendicular to Parallels Property.',
    ask: 'State the Perpendicular to Parallels Property.',
    answer: 'In a plane, a line at right angles to one of two parallel lines is at right angles to the other.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.eq, S.eq2], 0.4));
    S.eq = null; S.eq2 = null;
    const card = (S.card = CH6.card(ctx, PERP_PROP));
    await ctx.play(AnimGroup([frame(ctx, crossBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== tests-vs-properties
  const PAIRS = [
    { test: 'Corresponding Angles Test', prop: 'Corresponding Angles Property', color: K.gold },
    { test: 'Alternate Interior Angles Test', prop: 'Alternate Interior Angles Property', color: K.pink },
    { test: 'Same-Side Interior Angles Test', prop: 'Same-Side Interior Angles Property', color: K.peri },
  ];
  // two columns side by side (wide), or the tests above the properties (narrow)
  function directions(ctx) {
    const ui = ctx.uiScale, ins = ctx.insets, narrow = ctx.narrow;
    const left = ins.left + 10 * ui, right = ctx.size.w - ins.right - 10 * ui, top = ins.top, bottom = ctx.size.h - ins.bottom;
    const hs = (narrow ? 18 : 21), ss = (narrow ? 15 : 16), rs = (narrow ? 15 : 17);
    const rowH = Math.ceil(rs * ui * 1.9), headH = Math.ceil(hs * ui * 1.4), subH = Math.ceil(ss * ui * 1.6);
    const out = { mobs: [], cols: [] };
    const col = (x, y, head, sub, items, align) => {
      const c = { head: Text(head, { space: 'hud', at: [x, y + headH / 2], size: hs, color: K.white, z: 30, align }),
        sub: Text(sub, { space: 'hud', at: [x, y + headH + subH / 2], size: ss, color: K.muted, z: 30, align }), rows: [] };
      items.forEach((it, i) => c.rows.push(Text(it.text, { space: 'hud', at: [x, y + headH + subH + rowH * (i + 0.5)], size: rs, color: it.color, z: 30, align })));
      out.mobs.push(c.head, c.sub, ...c.rows);
      out.cols.push(c);
      return y + headH + subH + rowH * items.length;
    };
    const tests = PAIRS.map((p) => ({ text: p.test, color: p.color })), props = PAIRS.map((p) => ({ text: p.prop, color: p.color }));
    if (!narrow) {
      const colW = Math.max(...props.map((p) => W.measure(p.text, { size: rs * ui }).w)), gap = 70 * ui;
      const total = 2 * colW + gap, x0 = (left + right) / 2 - total / 2;
      const h = headH + subH + rowH * 3, y0 = Math.max(top + 10 * ui, (top + bottom) / 2 - h / 2);
      col(x0, y0, 'Tests (proved before)', 'angles → parallel lines', tests, 'left');
      col(x0 + colW + gap, y0, 'Properties (this lesson)', 'parallel lines → angles', props, 'left');
      out.arrows = PAIRS.map((p, i) => Text('⇄', { space: 'hud', at: [x0 + colW + gap / 2, y0 + headH + subH + rowH * (i + 0.5)], size: 20, color: K.muted, z: 30 }));
      out.mobs.push(...out.arrows);
    } else {
      const h = 2 * (headH + subH + rowH * 3) + 14 * ui + subH, y0 = Math.max(top + 6 * ui, (top + bottom) / 2 - h / 2), cx = (left + right) / 2;
      const y1 = col(cx, y0, 'Tests (proved before)', 'angles → parallel lines', tests, 'center');
      const y2 = col(cx, y1 + 14 * ui, 'Properties (this lesson)', 'parallel lines → angles', props, 'center');
      out.arrows = [Text('each property is the converse of its test', { space: 'hud', at: [cx, y2 + subH / 2 + 4 * ui], size: ss - 1, color: K.muted, z: 30 })];
      out.mobs.push(...out.arrows);
    }
    out.show = () => {
      const [a, b] = out.cols;
      return new Succession([
        new LaggedStart([Write(a.head, { runTime: 0.6 }), Write(a.sub, { runTime: 0.6 }), ...a.rows.map((r) => Write(r, { runTime: 0.6 }))], { lagRatio: 0.4 }),
        new LaggedStart([Write(b.head, { runTime: 0.6 }), Write(b.sub, { runTime: 0.6 }), ...b.rows.map((r) => Write(r, { runTime: 0.6 }))], { lagRatio: 0.4 }),
        new LaggedStart(out.arrows.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.3 }),
      ]);
    };
    return out;
  }
  beat('tests-vs-properties', {
    learn: 'Now both directions: tests use angles to prove lines parallel; properties use parallel lines to find angles. Each is the other’s converse.',
    teach: 'Tests and properties: converses.',
    ask: 'How are the tests different from the properties?',
    answer: 'A test uses angles to prove lines parallel; a property starts from parallel lines and gives angles. Each property is the converse of a test.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.X = null; S.slider = null; S.read = null;
    ctx.say();
    S.dirs = directions(ctx);
    await ctx.play(S.dirs.show());
  });

  // ---------------------------------------------------------------- CHIN
  const CH = FIG.CHIN;
  const chBox = (ctx) => (ctx.narrow ? CH.narrowBox : CH.box);
  // the expression or measure beside each corner: ∠C above C, ∠H and ∠I below their corners
  function cornerLabel(ctx, s, P, dy) { return tex(s, P, { dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 17, z: 14 }); }
  const CHIN_TEX = { C: '(6x + 1)^{\\circ}', H: '(9x - 1)^{\\circ}', I: '5(x + 3)^{\\circ}' };
  const chinArc = (ctx, V, p, q) => AN.arc(ctx.scene, V, p, q, { dir: 'ccw', color: K.muted, rpx: ctx.narrow ? 22 : 26, width: 2.5, label: '', z: 12, right: false });
  const chinMid = [2.55, 1.5];
  function chinFigure(ctx) {
    S.quad = new PathMob([CH.C, CH.H, CH.I, CH.N], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    S.qNames = [name(ctx, 'C', CH.C, -14, -6), name(ctx, 'H', CH.H, -14, 8), name(ctx, 'I', CH.I, 14, 8), name(ctx, 'N', CH.N, 14, -6)];
    S.qMarks = [CH6.parallelMarks(ctx.scene, CH.C, CH.N, 1), CH6.parallelMarks(ctx.scene, CH.H, CH.I, 1)];
  }

  // ================================================================== chin-setup
  beat('chin-setup', {
    learn: `Here is a four-sided figure, CHIN: its corners are C, H, I and N, in order around it. The arrow marks say that side CN ∥ side HI.`,
    teach: 'Figure CHIN, with CN ∥ HI.',
    ask: 'Which sides of CHIN are parallel?',
    answer: 'Side CN and side HI, shown by the matching arrow marks.',
  }, async (ctx) => {
    await wipe(ctx);
    S.dirs = null;
    ctx.say();
    frameNow(ctx, chBox(ctx));
    chinFigure(ctx);
    await ctx.play(Create(S.quad, { runTime: 1.4 }));
    await ctx.play(LaggedStart(S.qNames.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.qMarks.map((m) => m.show())));
    await ctx.play(AnimGroup([flashLine({ ends: () => [CH.C, CH.N] }), flashLine({ ends: () => [CH.H, CH.I] })]));
  });

  // ================================================================== chin-x
  beat('chin-x', {
    learn: `Its angles are given using an unknown number, x: ${nb('∡C = (6x + 1)°')}, ${nb('∡H = (9x − 1)°')} and ${nb('∡I = 5(x + 3)°')}.`,
    teach: 'Angles C, H, I in terms of x.',
    ask: 'What are the measures of ∠C, ∠H and ∠I, in terms of x?',
    answer: '∡C = (6x + 1)°, ∡H = (9x − 1)° and ∡I = 5(x + 3)°.',
  }, async (ctx) => {
    ctx.say();
    S.qa = { C: chinArc(ctx, CH.C, CH.H, CH.N), H: chinArc(ctx, CH.H, CH.I, CH.C), I: chinArc(ctx, CH.I, CH.N, CH.H) };
    S.ql = { C: cornerLabel(ctx, CHIN_TEX.C, CH.C, -26), H: cornerLabel(ctx, CHIN_TEX.H, CH.H, 30), I: cornerLabel(ctx, CHIN_TEX.I, CH.I, 30) };
    await ctx.play(LaggedStart(['C', 'H', 'I'].map((k) => new Succession([S.qa[k].show({ runTime: 0.5 }), Write(S.ql[k], { runTime: 0.7 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== your-turn
  const SUM = nb('(6x + 1) + (9x − 1) = 180');
  const YT_SAY = {
    x12: `${nb('x = 12')}. Side CH cuts the parallel sides CN and HI, so ∠C and ∠H are same-side interior: ${SUM}, ${nb('15x = 180')}.`,
    x23: `That sets ${nb('∡C = ∡H')}. Same-side interior angles add to 180°: ${SUM}, ${nb('15x = 180')}, ${nb('x = 12')}.`,
    x6: `That makes them add to 90°, not 180°: ${SUM}, ${nb('15x = 180')}, ${nb('x = 12')}.`,
    x18: `With ${nb('x = 18')}, ${nb('(6x + 1) + (9x − 1) = 15 × 18 = 270°')}, not 180°. So ${nb('15x = 180')}, ${nb('x = 12')}.`,
  };
  beat('your-turn', {
    learn: `Your turn: find x. Look at ∠C and ∠H, the two angles along side CH. Tap ${nb('x = 12')}, ${nb('x = 2/3')}, ${nb('x = 6')} or ${nb('x = 18')} below.`,
    teach: 'Your turn: tap a value of x below.',
    ask: 'In CHIN, with CN ∥ HI, ∡C = (6x + 1)° and ∡H = (9x − 1)°. Find x.',
    answer: 'x = 12: side CH cuts the parallel sides CN and HI, so ∠C and ∠H are same-side interior angles: (6x + 1) + (9x − 1) = 180, 15x = 180. The tempting x = 2/3 wrongly sets them equal.',
  }, async (ctx) => {
    tintCorners(ctx); // ∠C and ∠H are gray until the reveal
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'x12', text: 'x = 12' }, { id: 'x23', text: 'x = 2/3' }, { id: 'x6', text: 'x = 6' }, { id: 'x18', text: 'x = 18' }], { markWrong: true }));
    await ctx.play(frame(ctx, chBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(flashLine({ ends: () => [CH.C, CH.H] }, K.lav));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x12' });
    tintCorners(ctx, { C: K.peri, H: K.peri }); // they turn periwinkle with the reveal: a same-side interior pair
    ctx.tint([['CH', K.lav, 'text']]); // and side CH, the transversal, turns lavender
    ctx.say(YT_SAY[g] || YT_SAY.x12, `15x = 180: x = 12.`);
    await ctx.play(w.reveal('x12'));
    S.sideCH = new PathMob([CH.C, CH.H], { stroke: K.lav, width: 2.5, z: 7, cap: 'round' });
    await ctx.play(AnimGroup([Create(S.sideCH, { runTime: 0.6 }), recolor(S.qa.C, K.peri, 0.6), recolor(S.qa.H, K.peri, 0.6)]));
    // the sum of the two angles, then what it simplifies to, one row under the other: inside the figure on a laptop; above it on
    // a phone, where the figure is too narrow for the sum
    const ui = ctx.uiScale, sz = ctx.narrow ? 14 : 19;
    const at = ctx.narrow ? [chinMid[0], CH.C[1]] : chinMid, dys = ctx.narrow ? [-74, -52] : [-15, 15];
    // same-side interior angles add to 180°; then each angle's expression flies in from its corner to take its place
    const sides = tex(`${mA('C', K.peri)} + ${mA('H', K.peri)} = 180^{\\circ}`, at, { dy: dys[0] * ui, size: sz });
    await ctx.play(Write(sides, { runTime: 0.7 }));
    const sum = tex('(6x + 1) + (9x - 1) = 180', at, { dy: dys[0] * ui, size: sz });
    await ctx.play(TransformMatchingTex(sides, sum, { extra: [S.ql.C, S.ql.H], runTime: 1.4,
      key: [['\\measuredangle C', null], ['\\measuredangle H', null], [null, '(6x + 1)'], [null, '(9x - 1)']] }));
    S.sum = [sum, tex('15x = 180,\\ x = 12', at, { dy: dys[1] * ui, size: sz })];
    await ctx.play(Write(S.sum[1], { runTime: 0.8 }));
    await ctx.play(Indicate(S.sum[1], { scale: 1.15, runTime: 0.6 }));
  });

  // ================================================================== chin-angles
  beat('chin-angles', {
    learn: `Put in ${nb('x = 12')}: ${nb('∡C = 6 × 12 + 1 = 73°')} and ${nb('∡H = 9 × 12 − 1 = 107°')}, which add to 180°. And ${nb('∡I = 5(12 + 3) = 75°')}.`,
    teach: '73°, 107°, 75°.',
    ask: 'With x = 12, what are ∡C, ∡H and ∡I?',
    answer: '∡C = 73°, ∡H = 107° (together 180°) and ∡I = 75°.',
  }, async (ctx) => {
    tintCorners(ctx, { C: K.peri, H: K.peri });
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, chBox(ctx), {}, 0.8), fadeAll([S.sum], 0.4)]));
    S.opts = null;
    // the value found, in the middle; then 12 flies from it into ∠C's expression in place of x
    const sz = ctx.narrow ? 14 : 19;
    S.xRow = tex('x = 12', chinMid, { size: sz });
    await ctx.play(Write(S.xRow, { runTime: 0.6 }));
    const v = FIG.chinAngles(FIG.chinX), old = S.ql;
    const subC = cornerLabel(ctx, `(6 \\times 12 + 1)^{\\circ}`, CH.C, -26);
    await ctx.play(TransformMatchingTex(old.C, subC, { extra: [S.xRow], key: [['x', null], [null, '12']], runTime: 1.3 }));
    S.ql = { C: cornerLabel(ctx, deg(v.C), CH.C, -26), H: cornerLabel(ctx, deg(v.H), CH.H, 30), I: cornerLabel(ctx, deg(v.I), CH.I, 30) };
    await ctx.play(AnimGroup([FadeOut(subC, { runTime: 0.4 }), Write(S.ql.C, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(['H', 'I'].map((k) => AnimGroup([FadeOut(old[k], { runTime: 0.4 }), Write(S.ql[k], { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.play(FadeOut(S.xRow, { runTime: 0.4 }));
    S.xRow = null;
    S.sum = tex(`${v.C}^{\\circ} + ${v.H}^{\\circ} = 180^{\\circ}`, chinMid, { size: sz });
    await ctx.play(Write(S.sum, { runTime: 0.8 }));
  });

  // ================================================================== chin-parallel: a narrated reveal (no question)
  beat('chin-parallel', {
    learn: `CH and NI look nearly parallel. If they were, same-side interior angles ∠H and ∠I would add to 180°. They add to ${nb('107° + 75° = 182°')}.`,
    teach: '107° + 75° = 182°: not parallel.',
    ask: 'Is side CH parallel to side NI? How can you tell?',
    answer: 'No: if they were, the same-side interior angles ∠H and ∠I would add to 180°, but 107° + 75° = 182°. Extended, CH and NI meet far below.',
  }, async (ctx) => {
    tintCorners(ctx, { H: K.peri, I: K.peri }); // ∠H and ∠I: a same-side pair along HI
    ctx.tint([['CH', null]]); // side CH is white again
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.sideCH], 0.4), recolor(S.qa.C, K.muted), recolor(S.qa.H, K.peri), recolor(S.qa.I, K.peri)]));
    S.sideCH = null;
    await ctx.play(AnimGroup([flashLine({ ends: () => [CH.C, CH.H] }), flashLine({ ends: () => [CH.N, CH.I] })]));
    // their sum is 182, not 180
    await ctx.play(fadeAll([S.sum], 0.4));
    S.sum = tex('107^{\\circ} + 75^{\\circ} = 182^{\\circ}', chinMid, { size: ctx.narrow ? 14 : 19 });
    await ctx.play(Write(S.sum, { runTime: 0.8 }));
    // lines CH and NI run on downward and meet far below; the camera pulls back
    const far = CH.far;
    S.ext = [new PathMob([CH.H, far], { stroke: K.white, width: 1.5, z: 5, cap: 'round' }), new PathMob([CH.I, far], { stroke: K.white, width: 1.5, z: 5, cap: 'round' })];
    const region = [far[0] - 70, far[1] - 8, far[0] + 70, CH.N[1] + 6];
    await ctx.play(fadeAll([S.sum, Object.values(S.ql), Object.values(S.qa), S.qNames, S.qMarks.map((m) => m.mobs || [])], 0.5));
    await ctx.play(AnimGroup([LaggedStart(S.ext.map((m) => Create(m, { runTime: 2 })), { lagRatio: 0.1 }), frame(ctx, region, {}, 2.2)]));
    S.farDot = new Dot(far, { r: 5, z: 16 });
    S.farLab = gray(ctx, 'they meet far below', far, { dx: 12 * ctx.uiScale, align: 'left' });
    S.figLab = gray(ctx, 'CHIN', [CH.I[0], CH.N[1]], { dx: 12 * ctx.uiScale, align: 'left' });
    await ctx.play(LaggedStart([FadeIn(S.farDot, { runTime: 0.4 }), Write(S.farLab, { runTime: 0.7 }), Write(S.figLab, { runTime: 0.5 })], { lagRatio: 0.5 }));
  });

  // ================================================================== to-scale: back to the Earth, drawn to scale
  beat('to-scale', {
    learn: 'Back to Eratosthenes. Here is the Earth drawn to scale: seen from Earth’s center, the two cities are 7.5° apart.',
    teach: 'The Earth to scale: 7.5° at the center.',
    ask: 'Seen from Earth’s center, how far apart are the two cities?',
    answer: '7.5°: ∠2, the angle at the center, equals ∠1 at Alexandria by the Corresponding Angles Property.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.tint([['7.5°', K.gold, 'text']]); // ∠2's gold measure, in the words too
    ctx.say();
    frameNow(ctx, wholeBox(ctx));
    const aT = EA.A_TRUE;
    earthBase(ctx, aT, { note: false, labAt: [1.6, -2.3] });
    center(ctx, { right: true });
    await ctx.play(AnimGroup([Create(S.circle, { runTime: 1 }), FadeIn([S.earthLab, S.dA, S.dS, S.dO, S.labO], { runTime: 0.6 })]));
    const names = cityNames(ctx, aT, { scale: true });
    milesArc(ctx, aT, { oneRow: true });
    await ctx.play(AnimGroup([...names.map((m) => Write(m, { runTime: 0.6 })), Create(S.arcAS, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(S.miles[1], { runTime: 0.5 }), Write(S.miles[0], { runTime: 0.6 })]));
    S.t = CH6.line(ctx.scene, EA.O, polar(EA.O, 1, aT), { span: [-0.6, EA.R + 0.7], color: K.lav, z: 6 });
    S.l2 = CH6.line(ctx.scene, EA.O, [0, 1], { span: [-0.6, EA.R + 0.7], z: 6 });
    await ctx.play(AnimGroup([S.t.show({ runTime: 0.8 }), S.l2.show({ runTime: 0.8 })]));
    S.a2 = arcAt(ctx, EA.O, EA.S, aT, { rpx: ctx.narrow ? 46 : 54, label: '' });
    S.m2 = tex(deg('7.5'), EA.O, { dx: 12 * ctx.uiScale, dy: -46 * ctx.uiScale, align: 'left', size: ctx.narrow ? 15 : 16, color: K.gold });
    await ctx.play(S.a2.show());
    await ctx.play(Write(S.m2, { runTime: 0.5 }));
  });

  // ================================================================== fraction
  const FRAC_SAY = {
    f48: `1/48: 48 wedges of 7.5° fill the 360° around the center, since ${nb('48 × 7.5 = 360')}.`,
    f36: `1/36 of 360° is 10°. 7.5° fits into 360° 48 times: ${nb('48 × 7.5 = 360')}, so it’s 1/48.`,
    f24: '1/24 of 360° is 15°, twice 7.5°. 7.5° fits into 360° 48 times: 1/48.',
    f75: `75 wedges of 7.5° make 562.5°, more than a full turn. ${nb('48 × 7.5 = 360')}, so it’s 1/48.`,
  };
  beat('fraction', {
    learn: 'A full turn around the center is 360°. What part of a full turn is 7.5°? Tap 1/24, 1/36, 1/48 or 1/75 below.',
    teach: 'Tap 1/24, 1/36, 1/48 or 1/75 below.',
    ask: 'What part of a full 360° turn is 7.5°?',
    answer: '1/48, since 48 × 7.5 = 360.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'f24', text: '1/24' }, { id: 'f36', text: '1/36' }, { id: 'f48', text: '1/48' }, { id: 'f75', text: '1/75' }]));
    await ctx.play(frame(ctx, wholeBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'f48' });
    ctx.say(FRAC_SAY[g] || FRAC_SAY.f48, '7.5° is 1/48 of 360°.');
    await ctx.play(w.reveal('f48'));
    // 48 wedges of 7.5 degrees fill the turn around the center
    S.spokes = Array.from({ length: FIG.PARTS }, (_, k) => new PathMob([EA.O, polar(EA.O, EA.R, EA.A_TRUE + k * 7.5)], { stroke: K.muted, width: 1, z: 4 }));
    await ctx.play(fadeAll([S.earthLab, S.labO], 0.4));
    await ctx.play(LaggedStart(S.spokes.map((m) => Create(m, { runTime: 0.25 })), { lagRatio: 0.12 }));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: `So 500 miles is 1/48 of the way around: the whole way is ${nb('48 × 500 = 24,000')} miles. Today’s figure is about 25,000. Very close!`,
    teach: `${nb('48 × 500 = 24,000')} miles.`,
    ask: 'How far around the Earth did Eratosthenes find?',
    answer: '48 × 500 = 24,000 miles, since 500 miles is 1/48 of the way around. The modern value is about 25,000 miles.',
  }, async (ctx) => {
    ctx.tint([['7.5°', null], ['48 \\times 500 = 24{,}000', K.teal, 'tex']]); // the teal total, as written under the Earth
    ctx.say();
    const box = EA.resolveBox(ctx.narrow);
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, box, {}, 0.9), fadeAll([S.miles], 0.4)]));
    S.opts = null;
    // the teal arc, copied 48 times around the Earth
    S.copies = Array.from({ length: FIG.PARTS - 1 }, (_, k) => FIG.arc(EA.O, EA.R, EA.A_TRUE + k * 7.5, EA.A_TRUE + (k + 1) * 7.5, { width: 3 }));
    await ctx.play(LaggedStart(S.copies.map((m) => Create(m, { runTime: 0.2 })), { lagRatio: 0.25 }));
    const y = -EA.R - 0.4, sz = ctx.narrow ? 16 : 19;
    S.total = tex(`48 \\times 500 = ${CH6.fmt(FIG.AROUND).replace(/,/g, '{,}')}\\ \\text{miles}`, [0, y], { dy: 22 * ctx.uiScale, size: sz, color: K.teal });
    S.today = gray(ctx, 'today: about 25,000 miles', [0, y], { dy: 54 * ctx.uiScale });
    await ctx.play(Write(S.total, { runTime: 1 }));
    await ctx.play(Write(S.today, { runTime: 0.7 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    { row: 'A converse needs its own proof: a true statement can have a false converse.', icon: (b) => FIG.icon(b, 'conv') },
    { row: 'Corresponding Angles Property: parallel lines cut by a transversal make equal corresponding angles.', icon: (b) => FIG.icon(b, 'corr') },
    { row: 'Alternate Interior Angles Property: parallel lines cut by a transversal make equal alternate interior angles.', icon: (b) => FIG.icon(b, 'alt') },
    { row: 'Same-Side Interior Angles Property: same-side interior angles add to 180°.', icon: (b) => FIG.icon(b, 'same') },
    { row: 'Perpendicular to Parallels Property: in a plane, a line at right angles to one of two parallel lines is at right angles to the other.', icon: (b) => FIG.icon(b, 'perp') },
  ];
  beat('takeaway', {
    learn: 'What to keep: a converse needs its own proof. Parallel lines fix a transversal’s angles: equal pairs; same-side interior pairs add to 180°.',
    teach: 'Converses; four properties.',
    ask: 'What follows when a transversal crosses two parallel lines?',
    answer: 'Corresponding angles are equal, alternate interior angles are equal, same-side interior angles add to 180°, and, in a plane, a line at right angles to one of two parallel lines is at right angles to the other.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: a coast and a ship
  beat('teaser', {
    learn: 'Next: countries ban foreign ships from fishing within 200 miles of their shores. How do you measure a ship’s distance from a coastline?',
    teach: 'Next: More on Distance.',
    ask: 'How could you measure a ship’s distance from a coastline?',
    answer: 'The next lesson shows how: along the shortest segment from the ship to the shore.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = ctx.narrow ? FIG.COAST.narrowBox : FIG.COAST.box;
    frameNow(ctx, box);
    const coast = FIG.coast(ctx.narrow);
    await ctx.play(Create(coast, { runTime: 1.4 }));
    const ship = FIG.ship(ctx.narrow ? [1.6, -0.2] : [2.8, -0.2], ctx.narrow ? 0.8 : 1);
    await ctx.play(LaggedStart(ship.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    // three gray dashed ways from the ship to the shore: which one is its distance?
    const sAt = ctx.narrow ? [1.6 - 0.56, -0.28] : [2.8 - 0.7, -0.3];
    const ways = [9, 21, 33].map((i) => {
      const m = new PathMob([sAt, FIG.coastPt(ctx.narrow, i)], { stroke: K.muted, width: 1.5, z: 5, cap: 'round' });
      m.addUpdater((mm, sc) => { mm.style.dash = `${5 * sc.uiScale} ${5 * sc.uiScale}`; });
      return m;
    });
    await ctx.play(LaggedStart(ways.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const q = Text('? miles', { at: [sAt[0] + (ctx.narrow ? 0.56 : 0.7), sAt[1]], dy: 30 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.teal, z: 14 });
    await ctx.play(Write(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Some Consequences of the Parallel Postulate', beats, tint: [['t', K.lav, 'tex'], ['m', K.lav, 'tex']] };
})(window);
