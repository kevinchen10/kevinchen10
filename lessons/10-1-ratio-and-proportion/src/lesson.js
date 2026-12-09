// "Ratio and Proportion": the opening quote, then the beats, written for someone meeting ratios and proportions for the
// first time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (photo) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the real car's lengths (200, 560, 340, 160, 120) and Uncle Albert's arm span (6 ft, 72 in), pink
// the model's (10, 28, x) and Alabaster's arm span (48 in, 4 ft), teal the ratios 20 and 1.5 and the scale k, lavender the geometric mean b and its value 10 (only where the model is gone); white letters
// and numbers, gray labels for the terms, means and extremes. The learner's guess yellow, the truth blue; green and red
// only mean right and wrong.
(function (root) {
  const { Line, Poly, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim } = E;
  const R = root.RATIO, FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['200', '560', '10', '28', '20', 'x', 'k', 'b', '72', '48', '6', '4', '1.5'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TT = (p) => [p, K.teal], TL = (p) => [p, K.lav];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the equation column beside a figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 22 : 26 }, o));
  // equations with no figure: centered, a little way down the stage
  const algTop = (ctx) => Math.round((ctx.size.h - ctx.insets.top - ctx.insets.bottom) * (ctx.narrow ? 0.08 : 0.1));
  const algOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 28 : 34, gap: 14, offset: { top: () => algTop(ctx) } }, o));
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, { place: 'bottom', width });
  };
  // a small gray word anchored to a glyph of an equation line: above it (side 'up') or below it ('down')
  const tag = (ctx, rect, text, side, o = {}) => {
    const u = ctx.uiScale, gap = (o.gap ?? 4) * u;
    return T(text, () => { const r = rect(); return [r.x + r.w / 2, side === 'up' ? r.y - gap - (o.lift || 0) * u : r.y + r.h + gap + (o.lift || 0) * u]; },
      { valign: side === 'up' ? 'bottom' : 'top', size: o.size || 14, color: o.color || K.muted, z: 42 });
  };
  // a gray bracket under a group of glyphs, with a word under it
  const bracket = (ctx, rect, word) => {
    const u = ctx.uiScale;
    const m = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 1.5, z: 41 });
    m.addUpdater(() => { const r = rect(), y = r.y + r.h + 4 * u; m.pts = [[r.x, y], [r.x, y + 6 * u], [r.x + r.w, y + 6 * u], [r.x + r.w, y]]; });
    const w = T(word, () => { const r = rect(); return [r.x + r.w / 2, r.y + r.h + 13 * u]; }, { valign: 'top', size: 15, color: K.muted, z: 42 });
    return { m, w, mobs: [m, w], show: () => AnimGroup([Create(m, { runTime: 0.5 }), Write(w, { runTime: 0.5 })]) };
  };
  // a gray line under a group of glyphs (HUD), drawn on
  const underline = (ctx, rect) => {
    const u = ctx.uiScale;
    const m = Line([0, 0], [0, 0], { space: 'hud', stroke: K.muted, width: 2, z: 41 });
    m.addUpdater(() => { const r = rect(), y = r.y + r.h + 7 * u; m.pts = [[r.x, y], [r.x + r.w, y]]; });
    return m;
  };
  // a frame around a group of glyphs (HUD), drawn on
  const frameAround = (ctx, rect, color = K.muted) => {
    const u = ctx.uiScale;
    const m = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { space: 'hud', closed: true, stroke: color, width: 1.5, z: 41 });
    m.addUpdater(() => { const r = rect(), p = 3 * u; m.pts = [[r.x - p, r.y - p], [r.x + r.w + p, r.y - p], [r.x + r.w + p, r.y + r.h + p], [r.x - p, r.y + r.h + p]]; });
    return m;
  };

  // ================================================================== the street photo (hook)
  const PH = R.PHOTO;
  beat('photo', {
    learn: 'Here is a photo of a street. Two cars that look alike are parked on it, and they look the same size. But something in this picture is strange.',
    teach: 'Watch the street photo draw on.',
    ask: 'What do you notice about the two cars?',
    answer: 'They look alike and look the same size; the band across the street hints that something is off.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    camNow(ctx, PH.box);
    S.ph = FIG.photo(ctx);
    await ctx.play(FIG.drawPhoto(S.ph));
  });

  beat('band', {
    learn: 'A band is painted across the street: wide under the white car, narrow under the gray car. Far things look smaller, so the gray car is far away.',
    teach: 'Compare the band\'s width under each car.',
    ask: 'Which car is farther from the camera, and how can you tell?',
    answer: 'The gray car at the top: the band is much narrower there, and a band painted the same width all the way across only looks narrower far away.',
  }, async (ctx) => {
    ctx.say();
    S.arrows = PH.arrows.map((y) => FIG.bandArrow(ctx, y));
    await ctx.play(S.arrows[0].show(0.8));
    await ctx.wait(0.3);
    await ctx.play(S.arrows[1].show(0.8));
    await ctx.play(ShowPassingFlash(S.ph.band, { color: K.text, runTime: 1.2 }));
  });

  const PUZZLE_OPTS = [
    { id: 'model', text: 'The near car is a small model' },
    { id: 'same', text: 'The two cars are the same size' },
    { id: 'band', text: 'The band is painted narrower' },
  ];
  const PUZZLE_SAY = {
    model: 'Right: the near car is a model, set close to the camera so it looks as big as the real car far away.',
    same: 'Equal cars would look unequal here, just as the band does. For the near car to look no bigger, it must be smaller: a model.',
    band: 'A band like this is painted the same width all the way across; it only looks narrower far away. The near car is a model.',
  };
  beat('puzzle', {
    learn: 'Far things look smaller. Yet the far car looks just as big as the near one. How can that be?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why doesn\'t the near car look bigger than the far one?',
    answer: 'The near car is a small model, placed close to the camera so it looks as big as the real car far away.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, PUZZLE_OPTS));
    await ctx.play(cam(ctx, PH.box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'model' });
    ctx.say(PUZZLE_SAY[g] || PUZZLE_SAY.model, 'The near car is a small model.');
    await ctx.play(w.reveal('model'));
    await ctx.play(Indicate(S.ph.near.body, { scale: 1.06, runTime: 1 }));
    await ctx.wait(1);
  });

  // ================================================================== the two cars at their true sizes
  const TR = R.TRUE;
  beat('true-size', {
    learn: 'Here are the two cars at their true sizes. The model is tiny! It fooled us anyway, because it has exactly the car\'s shape.',
    teach: 'Watch the two cars line up at true size.',
    ask: 'Why did the tiny model fool the camera?',
    answer: 'It has exactly the real car\'s shape, and close to the camera it covers as much of the picture as the real car far away.',
  }, async (ctx) => {
    ctx.say();
    const ph = S.ph;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([ph.scene, S.arrows.map((a) => a.mobs)], 0.6)]));
    ph.near.style({ stroke: K.pink });
    S.ground = Line([TR.ground[0], 0], [TR.ground[1], 0], { stroke: K.muted, width: 1.5, z: 3 });
    await ctx.play(AnimGroup([cam(ctx, TR.box, null, 1.8), ph.far.moveTo(TR.real, 1.8), ph.near.moveTo(TR.model, 1.8), Create(S.ground, { runTime: 1.2 })]));
    const sp = [TR.model.x + TR.model.w / 2, 0.12];
    S.leader = Line([sp[0], 0.85], [sp[0], 0.22], { stroke: K.muted, width: 1.5, z: 20 });
    S.modelWord = new Label('\\text{the model}', { at: [sp[0], 0.85], valign: 'bottom', dy: -4 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.pink, z: 22 });
    await ctx.play(AnimGroup([Create(S.leader, { runTime: 0.6 }), Write(S.modelWord, { runTime: 0.6 })]));
  });

  // ================================================================== the plan view: measuring the car and the model
  const planFrame = (ctx, P, extra) => ({ box: P.box(), ins: ins(P.room(), extra) });
  const camPlan = (ctx, extra, runTime = 1) => { const f = planFrame(ctx, S.P, extra); return cam(ctx, f.box, f.ins, runTime); };
  const camPlanNow = (ctx, extra) => { const f = planFrame(ctx, S.P, extra); camNow(ctx, f.box, f.ins); };
  beat('measures', {
    learn: 'Seen from above, the real car is 200 centimeters wide and 560 centimeters long.',
    teach: 'Read the car\'s two gold lengths.',
    ask: 'How wide and how long is the real car?',
    answer: 'Its width is 200 cm and its length 560 cm.',
  }, async (ctx) => {
    paint(ctx, [TG('200'), TG('560')]);
    await wipe(ctx);
    ctx.say();
    const P = (S.P = FIG.plan(ctx));
    camPlanNow(ctx);
    await ctx.play(P.draw(1.2));
    await ctx.play(P.dims.length.show(0.8));
    await ctx.play(P.dims.width.show(0.8));
  });

  beat('model-width', {
    learn: 'Now lay the model on the car\'s roof, seen from above too. Zoom in: it is only 10 centimeters wide.',
    teach: 'Watch the zoom onto the model.',
    ask: 'How wide is the model?',
    answer: '10 cm.',
  }, async (ctx) => {
    paint(ctx, [TP('10')]);
    ctx.say();
    const P = S.P;
    await ctx.play(P.drawModel(0.8));
    await ctx.play(Indicate(P.model.body, { scale: 2, runTime: 0.8 }));
    await ctx.play(cam(ctx, FIG.box(ctx, R.ZOOM_BOX), zoomRoom(ctx), 2));
    await ctx.play(P.dims.mwidth.show(0.8));
  });
  const zoomRoom = (ctx, extra) => ins({ left: 70 * ctx.uiScale, bottom: 34 * ctx.uiScale, right: 20 * ctx.uiScale, top: 20 * ctx.uiScale }, extra);

  const LEN_OPTS = [{ id: 'l28', text: '28 cm' }, { id: 'l56', text: '56 cm' }, { id: 'l370', text: '370 cm' }];
  const LEN_SAY = {
    l28: 'Right, 28 cm. The car\'s width is 20 times the model\'s, so its length must be 20 times the model\'s too: 560 ÷ 20 = 28.',
    l56: '56 is 560 ÷ 10. But the car\'s width is 20 times the model\'s, not 10 times, so its length is too: 560 ÷ 20 = 28.',
    l370: '370 cm takes away the same 190 cm the width lost. But 10 cm wide and 370 cm long is a pole! Same shape needs the same multiple, 20.',
  };
  beat('model-guess', {
    learn: 'The car is 200 by 560 centimeters. The model is 10 centimeters wide, with exactly the car\'s shape. How long must it be?',
    teach: 'Tap 28 cm, 56 cm or 370 cm below.',
    ask: 'The model is 10 cm wide and has the car\'s shape. How long is it?',
    answer: '28 cm. The car\'s width is 20 times the model\'s, so its length is 20 times the model\'s too: 560 ÷ 20 = 28.',
  }, async (ctx) => {
    paint(ctx, [TG('200'), TG('560'), TP('10')]);
    ctx.say();
    const P = S.P, d = P.dims.mlength;
    d.label.setContent('?'); d.label.color = K.muted;
    const w = (S.opts = options(ctx, LEN_OPTS));
    await ctx.play(AnimGroup([cam(ctx, FIG.box(ctx, R.ZOOM_BOX), zoomRoom(ctx, { bottom: w.inset().bottom }), 0.6), d.show(0.6)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'l28' });
    paint(ctx, [TT('20'), TP('28'), TG('560')]);
    ctx.say(LEN_SAY[g] || LEN_SAY.l28, 'The model is 28 cm long.');
    await ctx.play(w.reveal('l28'));
    // pull back: twenty copies of the model's width stack up beside the car's width
    const eq = (S.eqs = eqsOf(ctx));
    // on a phone the model's labels move outside the car as the camera pulls back
    const mlab = [P.dims.mwidth.label, d.label];
    if (ctx.narrow) await ctx.play(fadeOf(mlab, 0.3));
    P.tuck(true);
    await ctx.play(camPlan(ctx, ins(eq.inset(), { bottom: w.inset().bottom }), 1.6));
    if (ctx.narrow) await ctx.play(AnimGroup([FadeIn(mlab, { runTime: 0.4 }), ...[P.dims.mwidth.leader, d.leader].map((m) => Create(m, { runTime: 0.4 }))]));
    S.copies = Array.from({ length: 20 }, (_, i) => FIG.widthCopy(ctx, P, i));
    await ctx.play(LaggedStart(S.copies.map((c) => c.fly(0.8)), { lagRatio: 0.12 }));
    await ctx.play(eq.add(`${teal('20')} \\cdot ${pink('10')} = ${gold('200')}`, { id: 'w20' }).anim);
    await ctx.play(eq.add(`${gold('560')} \\div ${teal('20')} = ${pink('28')}`, { id: 'l20' }).anim);
    d.label.setContent('28\\text{ cm}'); d.label.color = K.pink;
    await ctx.play(Indicate(d.label, { scale: 1.3, runTime: 0.8 }));
  });

  // ================================================================== ratio
  beat('ratio', {
    learn: 'We compared the widths by dividing: 200 ÷ 10 = 20. Written as a fraction, $\\tfrac{200}{10}$ is called the *ratio* of 200 to 10.',
    teach: 'Watch "200 to 10" become a fraction.',
    ask: 'What is the ratio of 200 to 10, and what does it tell us?',
    answer: '200/10 = 20: the car\'s width is 20 times the model\'s.',
  }, async (ctx) => {
    paint(ctx, [TG('200'), TP('10'), TT('20')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([S.opts.hide(), eq.clear(), fadeOf(S.copies.map((c) => c.m), 0.6)]));
    await ctx.play(camPlan(ctx, eq.inset(), 0.8));
    await ctx.play(eq.add(`${gold('200')} \\text{ to } ${pink('10')}`, { id: 'r1' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('r1', `\\dfrac{${gold('200')}}{${pink('10')}} = ${teal('20')}`, { runTime: 1.3 }));
  });

  beat('ratio-def', {
    learn: 'The ratio of a to b is the number $\\tfrac{a}{b}$. The second number can\'t be 0, because we can\'t divide by 0.',
    teach: 'Read the Ratio card.',
    ask: 'What is a ratio, and why can\'t its second number be 0?',
    answer: 'The ratio of a to b is a/b; b can\'t be 0 because division by 0 is undefined.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, 'Ratio', 'The ratio of a to b is the number $\\dfrac{a}{b}$. The second number, b, can\'t be 0.'));
    await ctx.play(camPlan(ctx, ins(S.eqs.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  // two arm spans: one unit for both lengths, and the ratio is the same in inches or in feet
  const AR = R.ARMS;
  beat('units', {
    learn: 'Uncle Albert\'s arm span, fingertip to fingertip, is 6 feet; Alabaster\'s is 48 inches. Put both in inches: 6 feet is 72 inches, and $\\tfrac{72}{48} = 1.5$.',
    teach: 'Watch 6 feet become 72 inches.',
    ask: 'Uncle Albert spans 6 feet and Alabaster 48 inches. What is the ratio of their arm spans, in inches?',
    answer: '6 feet = 72 inches, so the ratio is 72/48 = 1.5.',
  }, async (ctx) => {
    paint(ctx, [TG('72'), TP('48'), TT('1.5')]);
    await wipe(ctx);
    ctx.say();
    const u = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    const al = FIG.spanner(ctx, AR.albert.x, AR.albert.h, { stroke: K.gold });
    const ab = FIG.spanner(ctx, AR.alabaster.x, AR.alabaster.h, { stroke: K.pink });
    const dimOf = (p, color, tex) => FIG.dim(ctx, () => [p.x - p.h / 2, p.h], () => [p.x + p.h / 2, p.h], [0, 1], { color, tex, off: 10 });
    const dA = dimOf(AR.albert, K.gold, '6\\text{ ft}'), dB = dimOf(AR.alabaster, K.pink, '48\\text{ in}');
    const name = (p, t) => new Label(`\\text{${t}}`, { at: [p.x, 0], valign: 'top', dy: 8 * u, size: sz, color: K.muted, z: 20 });
    const ground = Line([AR.box[0], 0], [AR.box[2], 0], { stroke: K.muted, width: 1.5, z: 4 });
    const names = [name(AR.albert, 'Uncle Albert'), name(AR.alabaster, 'Alabaster')];
    const eq = (S.eqs = eqsOf(ctx));
    S.arms = { al, ab, dA, dB };
    camNow(ctx, AR.box, eq.inset());
    await ctx.play(AnimGroup([Create(ground, { runTime: 0.6 }), al.draw(1), ab.draw(1), ...names.map((m) => Write(m, { runTime: 0.6 }))]));
    await ctx.play(AnimGroup([dA.show(0.7), dB.show(0.7)]));
    await ctx.play(eq.add(`${gold('6\\text{ ft}')} = ${gold('72\\text{ in}')}`, { id: 'a1' }).anim);
    await ctx.play(FadeOut(dA.label, { runTime: 0.3 }));
    dA.label.setContent('72\\text{ in}');
    await ctx.play(Write(dA.label, { runTime: 0.5 }));
    await ctx.play(eq.add(`\\dfrac{${gold('72')}}{${pink('48')}} = ${teal('1.5')}`, { id: 'a2' }).anim);
  });

  beat('units-feet', {
    learn: 'Now put both in feet: 48 inches is 4 feet, and $\\tfrac{6}{4} = 1.5$ again. With both lengths in one unit, the unit we pick doesn\'t change the ratio.',
    teach: 'Watch 48 inches become 4 feet.',
    ask: 'What is the ratio of the arm spans in feet, and does the unit change it?',
    answer: '48 inches = 4 feet, so 6/4 = 1.5 again. With both lengths in the same unit, the ratio does not depend on the unit.',
  }, async (ctx) => {
    paint(ctx, [TG('6'), TP('4'), TT('1.5')]);
    ctx.say();
    const eq = S.eqs, { dA, dB } = S.arms;
    await ctx.play(AnimGroup([FadeOut([dA.label, dB.label], { runTime: 0.3 }), eq.clear()]));
    dA.label.setContent('6\\text{ ft}'); dB.label.setContent('4\\text{ ft}');
    await ctx.play(AnimGroup([Write(dA.label, { runTime: 0.5 }), Write(dB.label, { runTime: 0.5 })]));
    await ctx.play(eq.add(`${pink('48\\text{ in}')} = ${pink('4\\text{ ft}')}`, { id: 'b1' }).anim);
    await ctx.play(eq.add(`\\dfrac{${gold('6')}}{${pink('4')}} = ${teal('1.5')}`, { id: 'b2' }).anim);
    await ctx.play(AnimGroup([Indicate(dA.label, { scale: 1.2, runTime: 0.8 }), Indicate(dB.label, { scale: 1.2, runTime: 0.8 })]));
  });

  beat('same-ratio', {
    learn: 'Back to the car, in centimeters. Compare its length with the model\'s the same way: $\\tfrac{560}{28} = 20$. The lengths have the same ratio as the widths.',
    teach: 'Watch the lengths\' ratio appear.',
    ask: 'What is the ratio of the car\'s length to the model\'s?',
    answer: '560/28 = 20, the same as the ratio of the widths.',
  }, async (ctx) => {
    paint(ctx, [TG('560'), TP('28'), TT('20')]);
    await wipe(ctx);
    ctx.say();
    const P = (S.P = FIG.plan(ctx));
    P.tuck(true);
    const d = P.dims.mlength;
    d.label.setContent('28\\text{ cm}'); d.label.color = K.pink;
    const eq = (S.eqs = eqsOf(ctx));
    camPlanNow(ctx, eq.inset());
    await ctx.play(AnimGroup([P.draw(0.8), P.drawModel(0.8)]));
    await ctx.play(AnimGroup([P.dims.length.show(0.5), P.dims.width.show(0.5), P.dims.mwidth.show(0.5), d.show(0.5)]));
    await ctx.play(eq.add(`\\dfrac{${gold('200')}}{${pink('10')}} = ${teal('20')}`, { id: 'r1' }).anim);
    await ctx.play(AnimGroup([Indicate(P.dims.length.label, { scale: 1.25, runTime: 0.9 }), Indicate(d.label, { scale: 1.35, runTime: 0.9 })]));
    await ctx.play(eq.add(`\\dfrac{${gold('560')}}{${pink('28')}} = ${teal('20')}`, { id: 'r2' }).anim);
  });

  beat('proportion', {
    learn: 'Both ratios equal 20, so they equal each other. Two equal ratios make a *proportion*.',
    teach: 'Watch the two ratios join.',
    ask: 'What is a proportion? Give the one from the car.',
    answer: 'An equality of two ratios: 200/10 = 560/28.',
  }, async (ctx) => {
    paint(ctx, [TT('20')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.merge(['r1', 'r2'], `\\dfrac{${gold('200')}}{${pink('10')}} = \\dfrac{${gold('560')}}{${pink('28')}}`, { id: 'p', runTime: 1.4 }));
    const c = (S.card = cardOf(ctx, 'Proportion', 'A proportion says that two ratios are equal: ${\\dfrac{a}{b} = \\dfrac{c}{d}}$.'));
    await ctx.play(camPlan(ctx, ins(eq.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  const PAIRS = R.PAIRS;
  beat('proportional', {
    learn: 'Every length of the car is 20 times the matching length of the model. So we say their lengths are *proportional*.',
    teach: 'Watch each pair of lengths light up.',
    ask: 'What does it mean that the car\'s and the model\'s lengths are proportional?',
    answer: 'Each length of the car is the same number of times (20) the matching length of the model: wheelbase 340 = 20 · 17, windshield 160 = 20 · 8, hood 120 = 20 · 6.',
  }, async (ctx) => {
    paint(ctx, [TT('20')]);
    ctx.say();
    const P = S.P, eq = S.eqs;
    await ctx.play(AnimGroup([S.card.hide(), camPlan(ctx, eq.inset(), 0.8)]));
    S.feat = [];
    for (const pr of PAIRS) {
      const a = Poly(P.seg(pr.id, 1)(), { stroke: K.gold, width: 4, z: 15 });
      const b = Poly(P.seg(pr.id, R.MODEL_S)(), { stroke: K.pink, width: 2.5, z: 16 });
      const lab = FIG.featLabel(ctx, P, pr.id, `${pr.car}\\text{ cm}`);
      S.feat.push(a, b, lab);
      await ctx.play(AnimGroup([Create(a, { runTime: 0.7 }), Create(b, { runTime: 0.7 }), Write(lab, { runTime: 0.7 })]));
      await ctx.play(eq.add(`${gold(String(pr.car))} = ${teal('20')} \\cdot ${pink(String(pr.model))}`, { id: `f-${pr.id}`, runTime: 0.7 }).anim);
    }
  });

  beat('similar-word', {
    learn: 'Because its lengths are proportional, the model has the car\'s exact shape, only smaller. Figures with the same shape are called *similar*.',
    teach: 'Watch the model grow to fit the car.',
    ask: 'What does it mean for two figures to be similar?',
    answer: 'They have the same shape (here: every length of one is 20 times the matching length of the other), though not the same size.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const P = S.P;
    await ctx.play(fadeOf([S.feat, P.dims.mlength.mobs, P.dims.mwidth.mobs], 0.5));
    await ctx.play(P.scaleTo(1, 2.6));
    await ctx.play(Indicate(P.model.body, { scale: 1.03, runTime: 0.8 }));
  });

  // ================================================================== terms, means and extremes
  // the ordinal labels: above a numerator, below a denominator
  const ORD = [['a', '1st', 'up'], ['b', '2nd', 'down'], ['c', '3rd', 'up'], ['d', '4th', 'down']];
  // on a phone the two fractions stand further apart, so each gray word stays clearly under (or over) its own number
  const eqSign = (ctx) => (ctx.narrow ? '\\quad = \\quad' : '=');
  beat('terms', {
    learn: 'Any proportion in letters: $\\tfrac{a}{b} = \\tfrac{c}{d}$. Its four numbers are its *terms*: in order, a is the first, b the second, c the third, d the fourth.',
    teach: 'Read the four labels.',
    ask: 'In a/b = c/d, which term is first, which second, which third and which fourth?',
    answer: 'a, b, c and d, in reading order.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.alg = algOf(ctx, { gap: 40 })); // room for the gray words under a line
    await ctx.play(eq.add(`\\dfrac{a}{b} ${eqSign(ctx)} \\dfrac{c}{d}`, { id: 'p' }).anim);
    S.ord = ORD.map(([g, word, side]) => tag(ctx, eq.glyph('p', g), word, side, { size: 16 }));
    await ctx.play(LaggedStart(S.ord.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.6 }));
  });

  beat('means', {
    learn: 'The two middle terms, b and c (2nd and 3rd), are called the *means*. The two end terms, a and d (1st and 4th), are called the *extremes*.',
    teach: 'Watch the means and extremes get labeled.',
    ask: 'Which terms of a/b = c/d are the means, and which are the extremes?',
    answer: 'The means are b and c (the second and third terms); the extremes are a and d (the first and fourth).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    const word = (g, w, side) => tag(ctx, eq.glyph('p', g), w, side, { size: 18, lift: 20 });
    S.words = [word('b', 'mean', 'down'), word('c', 'mean', 'up'), word('a', 'extreme', 'up'), word('d', 'extreme', 'down')];
    await ctx.play(AnimGroup(S.words.slice(0, 2).map((m) => Write(m, { runTime: 0.6 }))));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup(S.words.slice(2).map((m) => Write(m, { runTime: 0.6 }))));
  });

  const MEANS_OPTS = [{ id: 'm1121', text: '11 and 21' }, { id: 'm733', text: '7 and 33' }, { id: 'm721', text: '7 and 21' }];
  const MEANS_SAY = {
    m1121: 'Right: 11 and 21, the second and third terms. 7 and 33, the first and fourth, are the extremes.',
    m733: '7 and 33 are the first and last terms, the ends: the extremes. The means are in the middle: 11 and 21.',
    m721: '7 and 21 are the tops of the two fractions. The means are the second and third terms: 11 and 21.',
  };
  beat('which-means', {
    learn: 'In the proportion $\\tfrac{7}{11} = \\tfrac{21}{33}$, which two numbers are the means?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Name the means of 7/11 = 21/33.',
    answer: '11 and 21, the second and third terms; 7 and 33 are the extremes.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(AnimGroup([fadeOf([S.ord, S.words], 0.4), eq.clear()]));
    await ctx.play(eq.add(`\\dfrac{7}{11} ${eqSign(ctx)} \\dfrac{21}{33}`, { id: 'n' }).anim);
    const w = (S.opts = options(ctx, MEANS_OPTS));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm1121' });
    ctx.say(MEANS_SAY[g] || MEANS_SAY.m1121, 'The means: 11 and 21.');
    await ctx.play(w.reveal('m1121'));
    const word = (frag, wd, side) => tag(ctx, eq.glyph('n', frag), wd, side, { size: 18 });
    S.words = [word('11', 'mean', 'down'), word('21', 'mean', 'up'), word('7', 'extreme', 'up'), word('33', 'extreme', 'down')];
    await ctx.play(AnimGroup(S.words.slice(0, 2).map((m) => Write(m, { runTime: 0.6 }))));
    await ctx.play(AnimGroup(S.words.slice(2).map((m) => Write(m, { runTime: 0.6 }))));
  });

  const PROD_OPTS = [{ id: 'eq', text: 'They\'re equal' }, { id: 'mb', text: 'The means\' product is bigger' }, { id: 'eb', text: 'The extremes\' product is bigger' }];
  const PROD_SAY = {
    eq: 'Equal! The means give 11 · 21 = 231, and the extremes give 7 · 33 = 231 too.',
    mb: 'Work them out: the means give 11 · 21 = 231, the extremes 7 · 33 = 231. Neither is bigger; the two products are equal.',
    eb: 'Work them out: the means give 11 · 21 = 231, the extremes 7 · 33 = 231. Neither is bigger; the two products are equal.',
  };
  beat('products-guess', {
    learn: 'Now multiply the two means together, and the two extremes together. How do the two products compare?',
    teach: 'Tap one of the three boxes below.',
    ask: 'In 7/11 = 21/33, compare the product of the means with the product of the extremes.',
    answer: 'They are equal: 11 · 21 = 231 and 7 · 33 = 231.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, PROD_OPTS));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.say(PROD_SAY[g] || PROD_SAY.eq, 'Both products are 231.');
    await ctx.play(w.reveal('eq'));
    await ctx.play(eq.add('11 \\cdot 21 = 231', { id: 'pm' }).anim);
    await ctx.play(eq.add('7 \\cdot 33 = 231', { id: 'pe' }).anim);
  });

  // ================================================================== try more: the car's proportion
  beat('try-more', {
    learn: 'Was that luck? Try the car\'s proportion, $\\tfrac{200}{10} = \\tfrac{560}{28}$. The extremes give $200 \\cdot 28 = 5{,}600$; the means give $10 \\cdot 560 = 5{,}600$. Equal again.',
    teach: 'Compare the two products.',
    ask: 'In 200/10 = 560/28, compare the product of the extremes with the product of the means.',
    answer: 'They are equal again: 200 · 28 = 5,600 and 10 · 560 = 5,600.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.words, 0.4), eq.clear()]));
    await ctx.play(eq.add(`\\dfrac{200}{10} ${eqSign(ctx)} \\dfrac{560}{28}`, { id: 'c' }).anim);
    const word = (frag, wd, side) => tag(ctx, eq.glyph('c', frag), wd, side, { size: 18 });
    S.words = [word('200', 'extreme', 'up'), word('28', 'extreme', 'down'), word('10', 'mean', 'down'), word('560', 'mean', 'up')];
    await ctx.play(AnimGroup(S.words.slice(0, 2).map((m) => Write(m, { runTime: 0.6 }))));
    await ctx.play(eq.add('200 \\cdot 28 = 5{,}600', { id: 'ce' }).anim);
    await ctx.play(AnimGroup(S.words.slice(2).map((m) => Write(m, { runTime: 0.6 }))));
    await ctx.play(eq.add('10 \\cdot 560 = 5{,}600', { id: 'cm' }).anim);
  });

  // ================================================================== the proof: need, idea, do
  beat('need-fractions', {
    learn: 'To be sure it always works, start from any proportion $\\tfrac{a}{b} = \\tfrac{c}{d}$. The fractions are in the way: we want an equation without them.',
    teach: 'Read the question in gray.',
    ask: 'What do we want to show, and what stands in the way?',
    answer: 'That a · d = b · c for any proportion a/b = c/d; the fractions are in the way.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.alg = algOf(ctx));
    await ctx.play(eq.add('\\dfrac{a}{b} = \\dfrac{c}{d}', { id: 'p' }).anim);
    await ctx.play(eq.add('a\\,d = b\\,c\\;?', { id: 'q', color: K.muted }).anim);
  });

  const BD_OPTS = [{ id: 'bd', text: 'b · d' }, { id: 'b', text: 'b' }, { id: 'ad', text: 'a · d' }];
  const BD_SAY = {
    bd: 'Right: b · d. The b cancels the bottom of $\\tfrac{a}{b}$, and the d cancels the bottom of $\\tfrac{c}{d}$.',
    b: 'b clears $\\tfrac{a}{b}$, but $\\tfrac{c}{d}$ keeps its d. To clear both bottoms, multiply by b · d.',
    ad: 'a and d are tops, so a · d clears neither fraction. Multiply by the bottoms: b · d.',
  };
  beat('clear-idea', {
    learn: 'Multiplying both sides by the same number keeps them equal. What could we multiply by to clear both fractions at once?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What can both sides of a/b = c/d be multiplied by to clear both fractions?',
    answer: 'b · d: the b cancels the bottom of a/b and the d cancels the bottom of c/d.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, BD_OPTS));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'bd' });
    ctx.say(BD_SAY[g] || BD_SAY.bd, 'Multiply both sides by b · d.');
    await ctx.play(w.reveal('bd'));
    // the two bottoms that b · d cancels
    const fr = [frameAround(ctx, S.alg.glyph('p', 'b')), frameAround(ctx, S.alg.glyph('p', 'd'))];
    await ctx.play(AnimGroup(fr.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.wait(1);
    await ctx.play(fadeOf(fr, 0.6));
  });

  beat('multiply', {
    learn: 'So use the multiplication property of equality: multiply both sides by $b \\cdot d$. The two sides stay equal.',
    teach: 'Watch b d join both sides.',
    ask: 'Which property lets us multiply both sides by b · d?',
    answer: 'The multiplication property of equality: equals times equals are equal.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(S.opts.hide());
    const n = eq.note('\\times\\; b\\,d', { id: 'x', near: 'p' });
    await ctx.play(n.anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', '\\dfrac{a}{b}\\cdot b\\,d = \\dfrac{c}{d}\\cdot b\\,d', { extra: [n.label], runTime: 1.5 }));
  });

  beat('cancel', {
    learn: 'On the left, b ÷ b is 1; on the right, d ÷ d is 1. What\'s left is $a\\,d = b\\,c$: the extremes\' product equals the means\'.',
    teach: 'Watch b and d cancel.',
    ask: 'What is left after b cancels on the left and d on the right?',
    answer: 'a · d = b · c: the product of the extremes equals the product of the means.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(AnimGroup([eq.remove('x'), eq.remove('q')]));
    await ctx.play(eq.replace('p', 'a\\,d = b\\,c', { runTime: 1.5 }));
    S.br = [bracket(ctx, eq.glyph('p', 'a\\,d'), 'extremes'), bracket(ctx, eq.glyph('p', 'b\\,c'), 'means')];
    await ctx.play(LaggedStart(S.br.map((b) => b.show()), { lagRatio: 0.5 }));
  });

  beat('me-property', {
    learn: 'This is the *Means-Extremes Property*: in any proportion, the means multiplied together equal the extremes multiplied together.',
    teach: 'Read the property card.',
    ask: 'State the Means-Extremes Property.',
    answer: 'In any proportion, the product of the means equals the product of the extremes: if a/b = c/d, then a d = b c.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, 'Means-Extremes Property', 'In any proportion, the means multiplied together equal the extremes multiplied together: if ${\\dfrac{a}{b} = \\dfrac{c}{d},}$ then $a\\,d = b\\,c$.'));
    await ctx.play(c.show());
  });

  // ================================================================== solving for the model's length
  beat('solve-car', {
    learn: 'The property finds unknown lengths. Back to the car and the model: call the model\'s length $x$ and write $\\tfrac{200}{10} = \\tfrac{560}{x}.$',
    teach: 'Watch the proportion for x write.',
    ask: 'Write a proportion for the model\'s length x.',
    answer: '200/10 = 560/x: the widths and the lengths have the same ratio.',
  }, async (ctx) => {
    paint(ctx, [['x', K.pink, 'tex'], TG('200'), TP('10')]);
    await wipe(ctx);
    ctx.say();
    const P = (S.P = FIG.plan(ctx));
    P.tuck(true);
    const d = P.dims.mlength;
    d.label.setContent('x'); d.label.color = K.pink;
    const eq = (S.eqs = eqsOf(ctx, { offset: { top: 18 * ctx.uiScale } })); // room above the line for the gray words of the next step
    camPlanNow(ctx, eq.inset());
    await ctx.play(AnimGroup([P.draw(0.8), P.drawModel(0.8)]));
    await ctx.play(AnimGroup([P.dims.length.show(0.5), P.dims.width.show(0.5), P.dims.mwidth.show(0.5), d.show(0.5)]));
    await ctx.play(eq.add(`\\dfrac{${gold('200')}}{${pink('10')}} = \\dfrac{${gold('560')}}{${pink('x')}}`, { id: 's' }).anim);
  });

  beat('solve-me', {
    learn: 'Here 200 and $x$ are the extremes, 10 and 560 the means. The Means-Extremes Property gives $200 \\cdot x = 10 \\cdot 560$.',
    teach: 'Watch the two products form.',
    ask: 'Which terms of 200/10 = 560/x are the extremes and which the means, and what does the property give?',
    answer: 'Extremes 200 and x, means 10 and 560; the Means-Extremes Property gives 200 · x = 10 · 560.',
  }, async (ctx) => {
    paint(ctx, [['x', K.pink, 'tex']]);
    ctx.say();
    const eq = S.eqs;
    const word = (frag, wd, side) => tag(ctx, eq.glyph('s', frag), wd, side, { size: 14 });
    const w = [word('200', 'extreme', 'up'), word('x', 'extreme', 'down'), word('10', 'mean', 'down'), word('560', 'mean', 'up')];
    await ctx.play(AnimGroup(w.slice(0, 2).map((m) => Write(m, { runTime: 0.5 }))));
    await ctx.play(AnimGroup(w.slice(2).map((m) => Write(m, { runTime: 0.5 }))));
    await ctx.wait(0.6);
    await ctx.play(fadeOf(w, 0.4));
    await ctx.play(eq.replace('s', `${gold('200')} \\cdot ${pink('x')} = ${pink('10')} \\cdot ${gold('560')}`, { runTime: 1.5 }));
  });

  beat('solve-divide', {
    learn: 'Divide both sides by 200: $x = \\tfrac{5600}{200} = 28$ centimeters, the same length we found before.',
    teach: 'Watch 200 move under the line.',
    ask: 'Solve 200 · x = 10 · 560 for x.',
    answer: 'Divide both sides by 200 (the division property of equality): x = 5,600 ÷ 200 = 28 cm.',
  }, async (ctx) => {
    paint(ctx, [['x', K.pink, 'tex'], TP('28'), TG('200')]);
    ctx.say();
    const eq = S.eqs, d = S.P.dims.mlength;
    await ctx.play(eq.replace('s', `${pink('x')} = \\dfrac{${pink('10')} \\cdot ${gold('560')}}{${gold('200')}}`, { runTime: 1.4 }));
    await ctx.play(eq.add(`${pink('x')} = ${pink('28')}`, { id: 's2' }).anim);
    await ctx.play(FadeOut(d.label, { runTime: 0.3 }));
    d.label.setContent('28\\text{ cm}');
    await ctx.play(Write(d.label, { runTime: 0.5 }));
  });

  // ================================================================== the geometric mean
  const GEO_OPTS = [{ id: 'g10', text: '10' }, { id: 'g145', text: '14.5' }, { id: 'g21', text: '21' }];
  const GEO_SAY = {
    g10: 'Right, 10: $\\tfrac{4}{10}$ and $\\tfrac{10}{25}$ both equal $\\tfrac{2}{5}$. Each step multiplies by 2.5: 4, 10, 25.',
    g145: '14.5 is halfway between 4 and 25, the everyday average. But a proportion needs equal ratios, not equal steps: $\\tfrac{4}{14.5} \\ne \\tfrac{14.5}{25}$.',
    g21: '21 is 25 − 4, but $\\tfrac{4}{21}$ and $\\tfrac{21}{25}$ are far apart. We need the same ratio on both sides: b = 10.',
  };
  beat('same-means', {
    learn: 'Sometimes the two means are the same number. What number b makes $\\tfrac{4}{b} = \\tfrac{b}{25}$ a proportion?',
    teach: 'Tap 10, 14.5 or 21 below.',
    ask: 'What number b makes 4/b = b/25 a proportion?',
    answer: '10: 4/10 and 10/25 both equal 2/5 (and 4 · 25 = 10 · 10 = 100).',
  }, async (ctx) => {
    paint(ctx, [['b', K.lav, 'tex']]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.alg = algOf(ctx));
    await ctx.play(eq.add(`\\dfrac{4}{${lav('b')}} = \\dfrac{${lav('b')}}{25}`, { id: 'g' }).anim);
    const w = (S.opts = options(ctx, GEO_OPTS));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'g10' });
    paint(ctx, [['b', K.lav, 'tex'], TL('10')]);
    ctx.say(GEO_SAY[g] || GEO_SAY.g10, 'b = 10.');
    await ctx.play(w.reveal('g10'));
    // b = 10 is noted under the line, and both 10s fly up into the places of the b's
    const n = eq.note(`${lav('b')} = ${lav('10')}`, { id: 'bn', near: 'g' });
    await ctx.play(n.anim);
    await ctx.play(eq.replace('g', `\\dfrac{4}{${lav('10')}} = \\dfrac{${lav('10')}}{25}`, { extra: [n.label], runTime: 1.3 }));
    await ctx.play(eq.add('\\dfrac{2}{5} = \\dfrac{2}{5}', { id: 'g3' }).anim);
  });

  beat('geo-def', {
    learn: '$b$ is the *geometric mean* between a and c when all three are positive and $\\tfrac{a}{b} = \\tfrac{b}{c}$. So between 4 and 25, the geometric mean is 10.',
    teach: 'Read the Geometric mean card.',
    ask: 'What is the geometric mean between two numbers?',
    answer: 'A positive b with a/b = b/c (a and c positive too) is the geometric mean between a and c; between 4 and 25 it is 10.',
  }, async (ctx) => {
    paint(ctx, [['b', K.lav, 'tex'], TL('10')]);
    ctx.say();
    await ctx.play(S.opts.hide());
    const c = (S.card = cardOf(ctx, 'Geometric mean', `$${lav('b')}$ is the geometric mean between $a$ and $c$ when $a$, $${lav('b')}$ and $c$ are all positive and $${'{'}\\dfrac{a}{${lav('b')}} = \\dfrac{${lav('b')}}{c}}$.`));
    await ctx.play(c.show());
  });

  beat('geo-square', {
    learn: 'Both means are $b$, so the Means-Extremes Property gives $b \\cdot b = a\\,c$, that is, $b^2 = a\\,c$.',
    teach: 'Watch the two b\'s become b².',
    ask: 'What does the Means-Extremes Property give for a/b = b/c?',
    answer: 'b · b = a · c, that is, b² = a c.',
  }, async (ctx) => {
    paint(ctx, [['b', K.lav, 'tex']]);
    ctx.say();
    const eq = S.alg;
    await ctx.play(AnimGroup([S.card.hide(), eq.clear()]));
    await ctx.play(eq.add(`\\dfrac{a}{${lav('b')}} = \\dfrac{${lav('b')}}{c}`, { id: 'h' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('h', `${lav('b')}^2 = a\\,c`, { runTime: 1.4 }));
  });

  beat('geo-root', {
    learn: '$b$ is positive, so it is the root that isn\'t negative: $b = \\sqrt{a\\,c}$. For 4 and 25: $\\sqrt{4 \\cdot 25} = \\sqrt{100} = 10$.',
    teach: 'Watch the square become a root.',
    ask: 'Find b from b² = a c, and find the geometric mean of 4 and 25.',
    answer: 'b = √(a c), the root that isn\'t negative (the square roots property); for 4 and 25, √100 = 10.',
  }, async (ctx) => {
    paint(ctx, [['b', K.lav, 'tex'], TL('10')]);
    ctx.say();
    const eq = S.alg;
    await ctx.play(eq.replace('h', `${lav('b')} = \\sqrt{a\\,c}`, { runTime: 1.3 }));
    await ctx.play(eq.add(`\\sqrt{4 \\cdot 25} = \\sqrt{100} = ${lav('10')}`, { id: 'h2' }).anim);
  });

  // ================================================================== π, and the your-turn
  beat('pi', {
    learn: 'The number π (say “pie”) comes from circles and is about 3.14159. Through history, two fractions have stood in for it: $\\tfrac{22}{7}$ and $\\tfrac{355}{113}$.',
    teach: 'Read π and the two fractions.',
    ask: 'Which two fractions have stood in for π?',
    answer: '22/7 and 355/113; π itself is about 3.14159.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.alg = algOf(ctx));
    await ctx.play(eq.add('\\pi \\approx 3.14159\\ldots', { id: 'pi' }).anim);
    await ctx.play(eq.add('\\dfrac{22}{7} \\qquad \\dfrac{355}{113}', { id: 'fr' }).anim);
  });

  const YT_OPTS = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'cant', text: 'Can\'t tell without a calculator' }];
  const YT_SAY = {
    no: 'Right, no: 22 · 113 = 2,486 but 7 · 355 = 2,485. Equal ratios would give equal products, so these ratios aren\'t equal.',
    yes: 'Both are about 3.14, which tempts a yes. But 22 · 113 = 2,486 and 7 · 355 = 2,485. Close isn\'t equal: no.',
    cant: 'The property needs only multiplying: 22 · 113 = 2,486 and 7 · 355 = 2,485. Equal ratios would give equal products, so no.',
  };
  beat('your-turn', {
    learn: 'Your turn: is $\\tfrac{22}{7} = \\tfrac{355}{113}$ a proportion? Use the Means-Extremes Property.',
    teach: 'Tap Yes, No or Can\'t tell below.',
    ask: 'Is 22/7 = 355/113 a proportion?',
    answer: 'No: 22 · 113 = 2,486 but 7 · 355 = 2,485, so the means\' and extremes\' products differ.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.alg = algOf(ctx));
    await ctx.play(eq.add('\\dfrac{22}{7} = \\dfrac{355}{113}\\;?', { id: 'y' }).anim);
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(YT_SAY[g] || YT_SAY.no, 'No: 2,486 ≠ 2,485.');
    await ctx.play(w.reveal('no'));
    await ctx.play(eq.add('22 \\cdot 113 = 2{,}486', { id: 'ye' }).anim);
    await ctx.play(eq.add('7 \\cdot 355 = 2{,}485', { id: 'ym' }).anim);
    await ctx.play(eq.replace('y', '\\dfrac{22}{7} \\ne \\dfrac{355}{113}', { runTime: 1.1 }));
  });

  beat('your-turn-why', {
    learn: 'Why did yes tempt us? Both fractions round to 3.14. Rounding hid the difference: 3.1428… against 3.1415…',
    teach: 'Compare the digits after 3.14.',
    ask: 'Why do 22/7 and 355/113 look equal at first?',
    answer: 'Both round to 3.14; past two decimal places they differ: 22/7 = 3.1428…, 355/113 = 3.1415….',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.alg;
    await ctx.play(AnimGroup([S.opts.hide(), eq.clear()]));
    // the shared 3.14 gets a gray frame in both; the digits where they part, 28 and 15, a gray underline (all digits white)
    await ctx.play(eq.add('\\dfrac{22}{7} = 3.1428\\ldots', { id: 'd1' }).anim);
    await ctx.play(eq.add('\\dfrac{355}{113} = 3.1415\\ldots', { id: 'd2' }).anim);
    const same = [frameAround(ctx, eq.glyph('d1', '3.14')), frameAround(ctx, eq.glyph('d2', '3.14'))];
    const part = [underline(ctx, eq.glyph('d1', '28')), underline(ctx, eq.glyph('d2', '15'))];
    S.frames = [...same, ...part];
    await ctx.play(AnimGroup(same.map((m) => Create(m, { runTime: 0.7 }))));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup(part.map((m) => Create(m, { runTime: 0.6 }))));
  });

  // ================================================================== scale up: grow the model to fill the car (live)
  beat('scale-up', {
    learn: 'Drag the white dot at the model\'s corner to grow it: $k$ is how many times bigger it gets, so it is $10k$ by $28k$ centimeters. Make it fill the car.',
    teach: 'Drag the white dot to grow the model.',
    ask: 'How many times bigger must the model get to fill the car, and what are its lengths then?',
    answer: 'k = 20: 10 · 20 = 200 cm by 28 · 20 = 560 cm, exactly the car. At every k its lengths keep the car\'s ratios.',
  }, async (ctx) => {
    paint(ctx, [['k', K.teal, 'tex']]);
    await wipe(ctx);
    ctx.say();
    const P = (S.P = FIG.plan(ctx));
    const proj = CH10.onSegment(P.M(R.DIAG[0]), P.M(R.DIAG[1]), { t0: 0.05, snapT: 0.05 });
    const kNow = () => R.kOf(P.st.s);
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'k', tex: 'k', value: () => kNow(), dp: 0, color: K.teal },
      { id: 'w', tex: '\\text{width } 10k', value: () => 10 * kNow(), dp: 0, unit: 'cm', color: K.pink },
      { id: 'l', tex: '\\text{length } 28k', value: () => 28 * kNow(), dp: 0, unit: 'cm', color: K.pink },
    ], { size: ctx.narrow ? 16 : 19 }));
    S.counter = T('k = 20: not yet', counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camPlanNow(ctx, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(AnimGroup([P.draw(0.8), P.drawModel(0.8)]));
    await ctx.play(AnimGroup([P.dims.length.show(0.5), P.dims.width.show(0.5), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    let reached = false;
    const corner = () => P.M(R.homo([R.TOP.L, R.TOP.W], P.st.s));
    const h = (S.handle = CH10.handle(ctx.scene, corner(), {
      id: 'k', label: '', project: proj, valueText: (p) => `k = ${R.kOf(proj.t(p))}`,
      onRelease: (v) => {
        const k = R.kOf(proj.t(v.p));
        ctx.store.p = v.p.slice();
        if (k === 20) {
          reached = true; ctx.store.done = true;
          S.counter.setContent('k = 20: done');
          try { ctx.say('At k = 20 it is 200 by 560 cm, exactly the car. Every length was multiplied by the same $k$, so it kept the car\'s shape all along.', 'k = 20: the model fills the car.'); } catch (e) { /* moved on */ }
        }
        ctx.poke();
      },
    }));
    h.on('change', (v) => { P.st.s = proj.t(v.p); ctx.scene.requestRender(); });
    if (ctx.rebuilding) {
      if (ctx.store.p) h.setDraft(ctx.store.p);
      if (ctx.store.done) S.counter.setContent('k = 20: done');
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => reached, progress: () => (reached ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the photo again (hook resolved)
  const insetSpec = (ctx) => (ctx.narrow
    ? { frame: [-3.9, -9, 3.9, -5.6], real: { x: -3.5, y: -8.4, w: 5.6 }, model: { x: 2.6, y: -8.4, w: 0.28 }, box: [-6, -9, 6, 4.1] }
    : { frame: [6.8, -1.7, 14.4, 1.7], real: { x: 7.2, y: -1.1, w: 5.6 }, model: { x: 13.6, y: -1.1, w: 0.28 }, box: [-6, -4.7, 14.4, 4.1] });
  beat('resolve', {
    learn: 'So the photo works: the model has the car\'s shape, 20 times smaller, and it sits close to the camera. A camera shows shape, not true size.',
    teach: 'Watch the photo return.',
    ask: 'How did the photographer make the model look as big as the real car?',
    answer: 'The model has the car\'s exact shape (every length 20 times smaller) and was set close to the camera, which shows shape, not true size.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const sp = insetSpec(ctx);
    camNow(ctx, sp.box);
    const ph = (S.ph = FIG.photo(ctx));
    await ctx.play(FIG.drawPhoto(ph));
    const [x0, y0, x1, y1] = sp.frame;
    const fr = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const gr = Line([x0 + 0.2, sp.real.y], [x1 - 0.2, sp.real.y], { stroke: K.muted, width: 1.5, z: 3 });
    const real = FIG.sideCar(ctx, sp.real, { stroke: '#BBBBBB', fill: '#555555' });
    const model = FIG.sideCar(ctx, sp.model, { stroke: K.pink });
    const word = new Label('\\text{true sizes}', { at: [x0 + 0.25, y1 - 0.2], align: 'left', valign: 'top', size: ctx.narrow ? 13 : 15, color: K.muted, z: 20 });
    S.inset = [fr, gr, ...real.mobs, ...model.mobs, word];
    await ctx.play(AnimGroup([Create(fr, { runTime: 0.8 }), Create(gr, { runTime: 0.8 }), Write(word, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([real.draw(0.8), model.draw(0.8)]));
    // the near car in the photo is the model: it turns pink, like the speck in the inset, and both pulse together
    await ctx.play(E.Transform(ph.near.mobs, { stroke: K.pink }, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate(ph.near.body, { scale: 1.05, runTime: 0.9 }), Indicate(model.body, { scale: 3, runTime: 0.9 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    '\\text{Ratio: } \\dfrac{a}{b}, \\text{ with } b \\ne 0',
    '\\text{Proportion: } \\dfrac{a}{b} = \\dfrac{c}{d} \\text{; means } b, c \\text{; extremes } a, d',
    '\\text{Means-Extremes Property: } a\\,d = b\\,c',
    '\\text{Geometric mean: } b = \\sqrt{a\\,c}',
  ];
  // on a phone the two long lines break in two
  const KEEP_NARROW = [
    KEEP[0],
    '\\begin{aligned}&\\text{Proportion: } \\dfrac{a}{b} = \\dfrac{c}{d}\\\\ &\\text{means } b, c\\text{; extremes } a, d\\end{aligned}',
    '\\begin{aligned}&\\text{Means-Extremes Property:}\\\\ &a\\,d = b\\,c\\end{aligned}',
    KEEP[3],
  ];
  beat('takeaway', {
    learn: 'Keep these: a ratio compares by dividing, a proportion says two ratios are equal, and in it the means\' product equals the extremes\'.',
    teach: 'Read the four lines on screen.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'A ratio a/b (b ≠ 0); a proportion a/b = c/d with means b, c and extremes a, d; the Means-Extremes Property a d = b c; the geometric mean b = √(a c).',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 720 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 20 : 27;
    const keep = n ? KEEP_NARROW : KEEP;
    const sizes = keep.map((s) => { const m = W.measure(s, { tex: true, size: base * u }); return m.w > width - numW ? base * (width - numW) / m.w : base; });
    const hs = keep.map((s, k) => W.measure(s, { tex: true, size: sizes[k] * u }).h);
    const gap = (n ? 16 : 18) * u;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (keep.length - 1);
    let y = Math.max(i.top + 10 * u, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = keep.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y + hs[k] / 2], { align: 'left', size: base - 2, color: K.muted }),
        new Label(s, { space: 'hud', at: [left + numW, y + hs[k] / 2], align: 'left', size: sizes[k], color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  const DAM = R.DAM;
  beat('teaser', {
    learn: 'Next: a dam holding back a lake. How much of its face is under water? A line parallel to the ground holds the answer.',
    teach: 'Next: The Side-Splitter Theorem',
    ask: 'How could you find how much of a dam\'s sloping face is under water without diving?',
    answer: 'The next lesson shows that a line parallel to one side of a triangle cuts the other two sides in the same ratio.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, DAM.box);
    const { D, A, M } = DAM, h = DAM.water;
    const yx = M[0] + (D[0] - M[0]) * h / D[1];       // where the water meets the dam's face
    const ground = Line([DAM.box[0], 0], [DAM.box[2], 0], { stroke: K.muted, width: 1.5, z: 3 });
    const dam = Poly([D, A, M], { closed: true, stroke: K.text, width: 2.5, fill: K.muted, fillOpacity: 0.12, z: 8 });
    const water = Poly([[DAM.box[0], 0], M, [yx, h], [DAM.box[0], h]], { closed: true, stroke: 'none', fill: K.muted, fillOpacity: 0.3, z: 4 });
    const surface = Line([DAM.box[0], h], [yx, h], { stroke: K.text, width: 2, z: 9 });
    const hatch = [1.5, 3, 4.5, 6].map((y) => { const xr = M[0] + (D[0] - M[0]) * y / D[1]; return Line([DAM.box[0] + 0.4, y], [xr - 0.4, y], { stroke: K.muted, width: 1, dash: '6 6', z: 5 }); });
    await ctx.play(AnimGroup([Create(ground, { runTime: 0.8 }), Create(dam, { runTime: 1.2 })]));
    await ctx.play(AnimGroup([FadeIn(water, { runTime: 0.8 }), Create(surface, { runTime: 0.8 }), LaggedStart(hatch.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    await ctx.play(ShowPassingFlash(Line(M, [yx, h], { stroke: K.text, width: 3 }), { color: K.text, strokeWidth: 5, runTime: 1.2 }));
  });

  root.LESSON = { title: 'Ratio and Proportion', beats, tint: [] };
})(window);
