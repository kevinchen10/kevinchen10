// "Equations": the opening quote, then the beats, written for someone meeting the ideas for the first time: to solve an
// equation, rewrite it as simpler equations with the same solutions; a quadratic needs 0 on one side, then factoring,
// completing the square or the formula, whose discriminant counts the solutions; steps that are not equivalent can let in false
// solutions. One idea per beat, a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (arrow) resets it, so replaying the
// beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white equations, the arrow, the ruler, the ground and settled results; pink heights (h, the
// target bar, "256 ft") and the up side of the area picture; gold times (t, the time line's points) and the across side;
// violet (periwinkle) exponents; lavender the stand-in W = x²; gray notes, tags, tick numbers, struck candidates and
// quantities added to both sides while they move. The learner's guess yellow, the truth blue; green and red only mean right
// and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  // every exponent violet: ^{…} and ^x become ^{\textcolor{violet}{…}} (an exponent already colored is left alone)
  const ex = (t) => t.replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['h', 't', 't = 10', '25', 't = 2', 't = 8', 'W', '400'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  const topEqs = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, offset: { top: () => (S.lift ?? 0.22) * ctx.size.h } }, o));
  // a card at the bottom needs the room: the lines rise (S.lift, a fraction of the stage height; eqStart puts them back)
  const LIFT = (ctx) => (ctx.narrow ? 0.1 : 0.02);
  const liftTo = (v, runTime = 0.6) => { const a = S.lift ?? 0.22; return anim(runTime, (k) => { S.lift = a + (v - a) * k; }, E.rate.smooth); };
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // a guess's boxes under the lines of a beat with no figure
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  // ---------------------------------------------------------------- equation lines: at most three on screen (D2)
  // S.rows lists the lines on screen, oldest first; S.src keeps each line's text, so a step can start from a copy of it
  const eqStart = (eq) => { S.lift = null; S.eq = eq; S.rows = []; S.src = {}; return eq; };
  // a fourth line takes the oldest one's place: it leaves while the new one writes
  const drop = () => (S.rows.length >= 3 ? [S.eq.remove(S.rows.shift())] : []);
  const put = (id, content, o = {}) => {
    const out = drop();
    S.rows.push(id); S.src[id] = content;
    return AnimGroup([S.eq.add(content, { id, runTime: o.runTime ?? 0.8 }).anim, ...out]);
  };
  const morph = (id, content, o = {}) => { S.src[id] = content; return S.eq.replace(id, content, Object.assign({ runTime: 1.2 }, o)); };
  // one rewrite step: a copy of line `from` writes under the others and turns into `content`
  async function next(ctx, id, from, content, o = {}) {
    await ctx.play(put(id, S.src[from], { runTime: 0.4 }));
    await ctx.play(morph(id, content, o));
  }
  // a copy of a glyph flies from its place in a line to a world point, and fades as it lands
  const fly = (ctx, rectFn, world, tex, color, runTime = 0.9) => {
    let lab = null, a = null;
    const go = (k) => { if (!lab) return; const b = ctx.scene.cam.toScreen(world); lab.at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; lab.style.opacity = k < 0.8 ? 1 : (1 - k) / 0.2; };
    return new E.Anim({ runTime, rateFunc: E.rate.smooth }, {
      begin: (sc) => { const r = rectFn(); a = [r.x + r.w / 2, r.y + r.h / 2]; lab = new Label(tex, { space: 'hud', at: a.slice(), size: sz(ctx, 24, 19), color, z: 50 }); (sc || ctx.scene).add(lab); },
      update: go,
      finish: () => { if (lab && lab.scene) lab.scene.remove(lab); },
    });
  };

  const CARD_EQ = { name: 'Properties of Equality', text: '${A = B}$ has the same solutions as ${A + C = B + C},$ and, when ${C \\ne 0},$ as ${CA = CB}.$ Adding the same quantity to both sides, or multiplying both by the same nonzero quantity, gives an equivalent equation.' };
  const CARD_ZERO = { name: 'Zero-Product Property', text: '$AB = 0$ exactly when $A = 0$ or $B = 0$. Get 0 alone on one side, factor, and set each factor equal to 0.' };
  // each formula is one group, so a narrow card breaks lines only between formulas
  const CARD_CTS = { name: 'Completing the Square', text: ex('To make ${x^2 + bx}$ a perfect square, add ${\\Bigl(\\dfrac{b}{2}\\Bigr)^2},$ the square of half the coefficient of $x$: ${x^2 + bx + \\Bigl(\\dfrac{b}{2}\\Bigr)^2 = \\Bigl(x + \\dfrac{b}{2}\\Bigr)^2}.$') };
  const CARD_QF = { name: 'The Quadratic Formula', text: ex('The solutions of ${ax^2 + bx + c = 0},$ where $a \\ne 0$, are ${x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}}.$') };
  const CARD_D = { name: 'The Discriminant', text: ex('For ${ax^2 + bx + c = 0},$ ${D = b^2 - 4ac}.$ If $D > 0$ there are two real solutions, if $D = 0$ exactly one, and if $D < 0$ none.') };

  // ================================================================== the sky: the arrow, the ruler, the bow and the time line
  const H_EQ = `${pink('h')} = -16${gold('t')}^{${vio('2')}} + 160${gold('t')}`;
  const HOOK_TINT = () => [TP('h'), TG('t')];
  // the ground, the height ruler (ticks every 50 ft, gray labels every 100 ft, "ft" above them; o.top cuts it short) and the bow
  function skyParts(ctx, o = {}) {
    const u = ctx.uiScale, ls = sz(ctx, 15, 13), R = FIG.ruler, Y = FIG.sky, top = o.top ?? R.y1;
    const P = {};
    P.ground = E.Line(Y.ground[0], Y.ground[1], { stroke: K.muted, width: 2, z: 3 });
    P.ruler = E.Line([R.x, R.y0], [R.x, top], { stroke: K.text, width: 2, z: 4 });
    P.ticks = Y.ticks.filter((y) => y <= top).map((y) => {
      const m = E.Line([R.x, y], [R.x, y], { stroke: K.text, width: 2, z: 4 });
      m.addUpdater(() => { m.pts = [[R.x - px(ctx, 8), y], [R.x, y]]; });
      return m;
    });
    P.labels = Y.labels.filter((l) => l.y <= top).map((l) => wl(String(l.ft), [R.x, l.y], ls, K.muted, { align: 'right', dx: -14 * u }));
    // a short ruler (o.top, in world units) keeps its labels clear of the buttons when the camera shows little sky
    // (on a wide stage too short for it, "ft" over the ruler would reach the summary button: it sits right of the ruler's top)
    const ftTop = ctx.scene.cam.toScreen([R.x, top])[1] - 2.2 * ls * u, beside = !ctx.narrow && ftTop < ctx.insets.top;
    P.ft = beside ? wl('\\text{ft}', [R.x, top], ls, K.muted, { align: 'left', dx: 10 * u })
      : wl('\\text{ft}', [R.x, top], ls, K.muted, { align: 'right', dx: -14 * u, dy: -1.5 * ls * u });
    P.bow = [E.Poly(Y.bow.limb, { closed: false, stroke: K.text, width: 2, z: 5 }), E.Line(Y.bow.string[0], Y.bow.string[1], { stroke: K.text, width: 1, z: 5 })];
    P.note = o.note ? wl('\\text{no air resistance}', Y.note, sz(ctx, 14, 12), K.muted, { dy: 6 * u }) : null;
    P.all = [P.ground, P.ruler, ...P.ticks, ...P.labels, P.ft, ...P.bow, P.note].filter(Boolean);
    P.show = () => LaggedStart([Create(P.ground, { runTime: 0.6 }), Create(P.ruler, { runTime: 0.8 }), Create(P.ticks, { runTime: 0.5 }),
      LaggedStart([...P.labels, P.ft].map((l) => Write(l, { runTime: 0.3 })), { lagRatio: 0.2 }), Create(P.bow, { runTime: 0.6 }),
      ...(P.note ? [Write(P.note, { runTime: 0.5 })] : [])], { lagRatio: 0.3 });
    return P;
  }
  // the arrow (FIG.arrow's strokes), following state() → { tip, d } every frame
  function arrowMob(state, o = {}) {
    const c = o.color || K.text, z = o.z ?? 8;
    const sh = E.Line([0, 0], [0, 1], { stroke: c, width: 2.5, z });
    const hd = E.Poly([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: c, width: 1, fill: c, fillOpacity: 1, z });
    const f1 = E.Line([0, 0], [0, 1], { stroke: c, width: 2, z }), f2 = E.Line([0, 0], [0, 1], { stroke: c, width: 2, z });
    const mobs = [sh, hd, f1, f2];
    // o.fade: the world height above which the arrow fades out (it leaves a short ruler's top instead of crossing the lines)
    const upd = () => {
      const { tip, d } = state(), a = FIG.arrow(tip, d); sh.pts = a.shaft; hd.pts = a.head; f1.pts = a.fletch[0]; f2.pts = a.fletch[1];
      if (o.fade !== undefined && tip[1] > o.fade - 0.8) { const k = Math.max(0, (o.fade - tip[1]) / 0.8); for (const m of mobs) m.style.opacity = k; }
    };
    upd();
    for (const m of mobs) { m.addUpdater(upd); if (o.opacity !== undefined) m.style.opacity = o.opacity; }
    return { mobs };
  }
  // the time line under the ground: 0 to 10 seconds, gray numbers every 2
  function timeLine(ctx) {
    const u = ctx.uiScale, Y = FIG.sky;
    const L = AP.line(ctx.scene, { y: Y.timeY, span: Y.span, ticks: { every: 1, label: 2 }, arrows: false, numColor: K.muted });
    // (on an upright phone the line reaches the Continue zone's edge: its title goes under the numbers, centered)
    const word = ctx.narrow ? wl('\\text{seconds}', [(Y.span[0] + Y.span[1]) / 2, Y.timeY], 13, K.muted, { valign: 'top', dy: 28 * u })
      : wl('\\text{seconds}', [Y.span[1], Y.timeY], 15, K.muted, { align: 'left', dx: 16 * u });
    return { L, word, show: () => AnimGroup([L.show({ runTime: 0.8 }), Write(word, { runTime: 0.5 })]) };
  }
  const flightOf = () => FIG.flight(S.t);

  beat('arrow', {
    learn: 'An arrow is shot straight up at 160 feet per second. After t seconds it is h = −16t² + 160t feet high, ignoring the air.',
    teach: 'Watch the arrow leave the bow.',
    ask: 'What does the picture show?',
    answer: 'An arrow shot straight up at 160 ft/s; its height after t seconds is h = −16t² + 160t feet, neglecting air resistance.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, HOOK_TINT());
    ctx.say();
    eqStart(eqsOf(ctx));
    camNow(ctx, WD.arrow, S.eq.inset());
    const P = skyParts(ctx, { note: !ctx.narrow, top: 2.5 });
    await ctx.play(P.show());
    S.t = 0;
    const A = arrowMob(flightOf, { fade: 3.2 });
    await ctx.play(FadeIn(A.mobs, { runTime: 0.4 }));
    await ctx.play(anim(1.6, (k) => { S.t = 2 * k; }));
    await ctx.play(put('h', H_EQ));
  });

  const ARROW = [{ id: 'a400', text: '400 feet' }, { id: 'a800', text: '800 feet' }, { id: 'a1600', text: '1600 feet' }];
  beat('arrow-guess', {
    learn: 'How high does the arrow go before it falls back?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the greatest height the arrow reaches?',
    answer: 'Held until the end of the lesson: 400 ft, the height where 16t² − 160t + h = 0 has exactly one solution.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, HOOK_TINT());
    ctx.say();
    const w = options(ctx, ARROW);
    await ctx.play(cam(ctx, WD.arrow, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.ag = await ctx.ask(w, { default: 'a400' });
    ctx.say('Saved. Equations will pin this down exactly; we\'ll check at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== equations and solutions
  beat('equation', {
    learn: 'An equation says two expressions are equal. A solution makes it true: 3 · 5 + 5 = 20, so x = 5 solves 3x + 5 = 20.',
    teach: 'Watch 5 go in for x.',
    ask: 'What is a solution of an equation?',
    answer: 'A value of the variable that makes the equation true; x = 5 solves 3x + 5 = 20 because 3 · 5 + 5 = 20.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', '3x + 5 = 20'));
    // a gray tag x = 5 above the x; its 5 flies into the check
    const gx = S.eq.glyph('a', 'x'), u = ctx.uiScale;
    const tag = new Label('x = 5', { space: 'hud', at: () => { const r = gx(); return [r.x + r.w / 2, r.y - 26 * u]; }, size: sz(ctx, 22, 18), color: K.muted, z: 30 });
    await ctx.play(Write(tag, { runTime: 0.5 }));
    await ctx.play(put('b', '3x + 5 = 20', { runTime: 0.4 }));
    await ctx.play(morph('b', `${gray('3 \\cdot 5 + 5 = 20')}\\ \\checkmark`, { key: [['3', '3'], ['+ 5 = 20', '+ 5 = 20'], ['x', null]], extra: [tag], runTime: 1.2 }));
    await ctx.play(E.FadeOut(tag, { runTime: 0.4 }));
  });

  const LIN = [{ id: 'r', text: 'x = 5', tex: true }, { id: 'w1', text: 'x = \\dfrac{15}{7}', tex: true }, { id: 'w2', text: 'x = \\dfrac{1}{3}', tex: true }];
  const LIN_SAY = {
    r: 'Right: take 2x from both sides and add 7: 3x = 15, so x = 5. Check: both sides are 18.',
    w1: 'That adds 2x to the left instead of taking it away. Subtract 2x from both sides: 3x − 7 = 8, so x = 5.',
    w2: 'That moves the 7 the wrong way. Add 7 to both sides, not subtract: 3x = 15, so x = 5.',
  };
  beat('linear-guess', {
    learn: 'To solve, do the same thing to both sides until x stands alone. What is x in 5x − 7 = 2x + 8?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve 5x − 7 = 2x + 8.',
    answer: 'x = 5: subtracting 2x and adding 7 on both sides gives 3x = 15; check: 5 · 5 − 7 = 18 = 2 · 5 + 8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', '5x - 7 = 2x + 8'));
    const { w, g } = await ask(ctx, LIN, 'r');
    S.linW = w;
    ctx.say(LIN_SAY[g] || LIN_SAY.r, 'x = 5: both sides are 18.');
    await ctx.play(w.reveal('r'));
  });

  beat('linear', {
    learn: 'Add 7 to both sides, take 2x from both, divide by 3: x = 5. Each step gives an equivalent equation, one with the same solutions.',
    teach: 'Read the card.',
    ask: 'Why does each step keep the solution?',
    answer: 'Adding the same quantity to both sides, or multiplying both by the same nonzero number, gives an equivalent equation: one with exactly the same solutions.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.linW.hide());
    const card = cardOf(ctx, CARD_EQ, true);
    await ctx.play(liftTo(LIFT(ctx)));
    await next(ctx, 'b', 'a', `5x - 7 ${gray('+ 7')} = 2x + 8 ${gray('+ 7')}`, { key: [['5x - 7', '5x - 7'], ['= 2x + 8', '= 2x + 8']] });
    await ctx.play(morph('b', '5x = 2x + 15', { runTime: 1.2 }));
    await next(ctx, 'c', 'b', '5x - 2x = 15', { key: [['5x', '5x'], ['2x', '2x'], ['15', '15']], runTime: 1.3 });
    await ctx.play(morph('c', '3x = 15', { runTime: 1 }));
    await ctx.play(morph('c', 'x = \\dfrac{15}{3}', { key: [['3', '3'], ['x', 'x'], ['15', '15']], runTime: 1.2 }));
    await ctx.play(morph('c', blue('x = 5'), { runTime: 1 }));
    // the working line leaves; the check writes under the answer
    S.rows.splice(S.rows.indexOf('b'), 1);
    await ctx.play(S.eq.remove('b'));
    await ctx.play(put('d', gray('\\text{check: } 5 \\cdot 5 - 7 = 18 = 2 \\cdot 5 + 8'), { runTime: 1 }));
    await ctx.play(card.show());
  });

  // the closed box: its front face, the edges we see, the hidden ones (gray, dashed) and its three letters
  function boxParts(ctx) {
    const B = FIG.box, u = ctx.uiScale, ls = sz(ctx, 20, 16);
    const face = E.Poly(B.front, { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.06, z: 5 });
    const seen = B.seen.map(([p, q]) => E.Line(p, q, { stroke: K.text, width: 2, z: 5 }));
    const hidden = B.hidden.map(([p, q]) => E.Line(p, q, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 }));
    const l = wl('l', B.l, ls, K.gold, { dy: 16 * u }), h = wl('h', B.h, ls, K.pink, { align: 'right', dx: -10 * u }), w = wl('w', B.w, ls, K.text, { align: 'left', dx: 8 * u, dy: 10 * u });
    return { all: [face, ...seen, ...hidden, l, h, w], show: () => LaggedStart([Create(face, { runTime: 0.8 }), Create(seen, { runTime: 0.6 }), Create(hidden, { runTime: 0.6 }), Write(l, { runTime: 0.4 }), Write(h, { runTime: 0.4 }), Write(w, { runTime: 0.4 })], { lagRatio: 0.3 }) };
  }
  beat('solve-for', {
    learn: 'A formula is an equation too. Solve A = 2lw + 2wh + 2lh for h like any equation: gather the h terms, factor h out, divide.',
    teach: 'Watch h come out as a common factor.',
    ask: 'Solve A = 2lw + 2wh + 2lh for h.',
    answer: 'h = (A − 2lw)/(2w + 2l): subtract 2lw, factor h out of 2wh + 2lh, then divide by 2w + 2l.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('h')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx));
    camNow(ctx, WD.box, S.eq.inset());
    await ctx.play(boxParts(ctx).show());
    const H = pink('h');
    await ctx.play(put('a', `A = 2lw + 2w${H} + 2l${H}`));
    await next(ctx, 'b', 'a', `A - 2lw = 2w${H} + 2l${H}`, { key: [['A', 'A'], ['2lw', '2lw'], ['= 2wh + 2lh', '= 2wh + 2lh']], runTime: 1.3 });
    await ctx.play(morph('b', `A - 2lw = (2w + 2l)${H}`, { key: [['A - 2lw =', 'A - 2lw ='], ['2w', '2w'], ['2l', '2l']], runTime: 1.3 }));
    await next(ctx, 'c', 'b', blue('h = \\dfrac{A - 2lw}{2w + 2l}'), { key: [['h', 'h'], ['A - 2lw', 'A - 2lw'], ['2w + 2l', '2w + 2l']], runTime: 1.4 });
  });

  // ================================================================== quadratics by factoring
  beat('land', {
    learn: 'The arrow lands when h = 0. Factor: −16t(t − 10) = 0. A product is 0 only if a factor is 0, so t = 0, the launch, or t = 10.',
    teach: 'Read the card.',
    ask: 'When does the arrow come back to the ground?',
    answer: 'After 10 seconds: 0 = −16t² + 160t = −16t(t − 10), and a product is 0 only when a factor is, so t = 0 (the launch) or t = 10.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('t = 10'), TP('h')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx));
    const card = cardOf(ctx, CARD_ZERO, true);
    camNow(ctx, WD.land, ins(S.eq.inset(), card.inset()));
    const P = skyParts(ctx, { top: 3 }), T = timeLine(ctx);
    S.t = 10;
    const A = arrowMob(flightOf);
    await ctx.play(AnimGroup([P.show(), T.show(), Succession([E.Wait(0.8), FadeIn(A.mobs, { runTime: 0.4 })])]));
    await ctx.play(put('a', H_EQ));
    await ctx.play(morph('a', ex(`0 = -16${gold('t')}^2 + 160${gold('t')}`), { runTime: 1 }));
    await next(ctx, 'b', 'a', `0 = ${pink('-16t')}(t - 10)`, { key: [['0 =', '0 =']], runTime: 1.4 });
    const arcs = ['-16t', '(t - 10)'].map((f, k) => AP.sym.arrow(S.eq, { id: 'b', frag: '0', nth: 0 }, { id: 'b', frag: f, nth: 0 }, { side: 'below', bend: 0.35 + 0.15 * k }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()), put('c', S.src.b, { runTime: 0.4 })]));
    await ctx.play(morph('c', 't = 0 \\text{ or } t - 10 = 0', { runTime: 1.3 }));
    await ctx.play(morph('c', `${gold('t = 0')} \\text{ or } ${gold('t = 10')}`, { runTime: 1 }));
    const L = T.L;
    // a phone has no room above the time line for the names (the ground and the bow sit there); the tick numbers say it
    const nm = (t) => (ctx.narrow ? {} : { name: `\\text{${t}}` });
    const p0 = L.point('t0', 0, Object.assign({ color: K.gold }, nm('launch'))), p10 = L.point('t10', 10, Object.assign({ color: K.gold }, nm('lands')));
    for (const p of [p0, p10]) if (p.mobs[1]) { p.mobs[1].color = K.muted; p.mobs[1].size = sz(ctx, 15, 13); }
    await ctx.play(AnimGroup([p0.show(), fly(ctx, S.eq.glyph('c', '10'), [10, FIG.sky.timeY], '10', K.gold), Succession([E.Wait(0.6), p10.show()])]));
    await ctx.play(card.show());
  });

  const FAC = [{ id: 'r', text: '3 and −5' }, { id: 'w1', text: '15 and 13' }, { id: 'w2', text: '−3 and 5' }];
  const FAC_SAY = {
    r: 'Right: move 15 over, x² + 2x − 15 = 0, factor, (x + 5)(x − 3) = 0, and set each factor to 0.',
    w1: 'x(x + 2) = 15 doesn\'t force x = 15: 3 · 5 is 15 too. Only a product of 0 forces a factor, so move 15 over first.',
    w2: 'Check 5: 25 + 10 = 35, not 15. The factors are (x + 5)(x − 3), so x = −5 or x = 3.',
  };
  beat('factor-guess', {
    learn: 'Which numbers solve x² + 2x = 15?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve x² + 2x = 15.',
    answer: 'x = 3 or x = −5: x² + 2x − 15 = (x + 5)(x − 3) = 0. Check: 9 + 6 = 15 and 25 − 10 = 15.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', ex('x^2 + 2x = 15')));
    const { w, g } = await ask(ctx, FAC, 'r');
    S.facW = w;
    ctx.say(FAC_SAY[g] || FAC_SAY.r, 'x = 3 or x = −5.');
    await ctx.play(w.reveal('r'));
  });

  beat('factor', {
    learn: 'Get 0 on one side first: x² + 2x − 15 = 0. Factor, (x + 5)(x − 3) = 0, and the Zero-Product Property gives x = −5 or x = 3.',
    teach: 'Watch the 15 move across first.',
    ask: 'Why must one side be 0 before factoring?',
    answer: 'Only 0 forces a factor\'s value: if AB = 0, then A = 0 or B = 0. A product equal to 15 could be 3 · 5, 1 · 15 or anything else.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.facW.hide());
    await next(ctx, 'b', 'a', ex('x^2 + 2x - 15 = 0'), { key: [['15', '15'], ['x^2 + 2x', 'x^2 + 2x']], runTime: 1.3 });
    await next(ctx, 'c', 'b', '(x + 5)(x - 3) = 0', { key: [['= 0', '= 0']], runTime: 1.3 });
    await next(ctx, 'd', 'c', blue('x = -5 \\text{ or } x = 3'), { runTime: 1.3 });
  });

  // ================================================================== square roots and completing the square
  beat('simple-square', {
    learn: 'If a square is 3, what was squared is √3 or −√3. So x − 2 = ±√3 and x = 2 ± √3: two solutions.',
    teach: 'Watch the square root give two answers.',
    ask: 'Solve (x − 2)² = 3.',
    answer: 'x = 2 + √3 or x = 2 − √3: x − 2 must be √3 or −√3, since both square to 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', ex('(x - 2)^2 = 3')));
    await next(ctx, 'b', 'a', 'x - 2 = \\pm\\sqrt{3}', { key: [['x - 2', 'x - 2'], ['3', '3']], runTime: 1.3 });
    await next(ctx, 'c', 'b', blue('x = 2 \\pm \\sqrt{3}'), { key: [['2', '2'], ['\\pm\\sqrt{3}', '\\pm \\sqrt{3}']], runTime: 1.3 });
  });

  const CTS = [{ id: 'r', text: '25' }, { id: 'w1', text: '100' }, { id: 'w2', text: '5' }];
  const CTS_SAY = {
    r: 'Right: half of 10 is 5, and 5² = 25. x² + 10x + 25 = (x + 5)².',
    w1: '100 squares the whole 10. Half of 10 is 5, and 5² = 25: x² + 10x + 25 = (x + 5)².',
    w2: '5 is half of 10; now square it: 25. Then x² + 10x + 25 = (x + 5)².',
  };
  beat('complete-guess', {
    learn: 'Which number in the box makes x² + 10x + ▢ a perfect square, the square of something?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What must be added to x² + 10x to make a perfect square?',
    answer: '25, the square of half of 10: x² + 10x + 25 = (x + 5)².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', ex('x^2 + 10x + \\square')));
    const { w, g } = await ask(ctx, CTS, 'r');
    ctx.say(CTS_SAY[g] || CTS_SAY.r, 'Half of 10 is 5; 5² = 25.');
    await ctx.play(AnimGroup([w.reveal('r'), morph('a', `${ex('x^2 + 10x')} + ${blue('25')} = ${ex('(x + 5)^2')}`, { key: [['x^2 + 10x +', 'x^2 + 10x +']], runTime: 1.2 })]));
  });

  beat('complete-area', {
    learn: 'x² + 10x is a square with two 5x strips and its corner missing. The corner is 5 by 5: add 25 and you have (x\u00a0+\u00a05)².',
    teach: 'Watch the missing corner fill in.',
    ask: 'Why is the number to add the square of half the coefficient of x?',
    answer: 'Split bx into two strips b/2 wide along a side of x²; the square they nearly make is missing a (b/2)-by-(b/2) corner, so adding (b/2)² completes (x + b/2)².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('25')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx));
    const card = cardOf(ctx, CARD_CTS, true);
    camNow(ctx, WD.area, ins(S.eq.inset(), card.inset()));
    const f = FIG.square;
    const A = AP.area(ctx.scene, { at: [0, 0], across: f.across, up: f.up, tile: (i, j) => ex(f.tiles[i][j]) });
    // the corner tile starts hidden: its sides, fill and label at 0, a gray dashed square in its place
    const c = A.tile(1, 1), sides = Object.values(c.sides);
    for (const m of sides) m.style.opacity = 0;
    c.rect.style.fillOpacity = 0; c.rect.style.fill = K.truth;
    c.label.style.opacity = 0; c.label.color = K.truth;
    const [c0, c1, c2, c3] = f.corner;
    const dash = E.Poly([[c0, c1], [c2, c1], [c2, c3], [c0, c3]], { closed: true, stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    await ctx.play(AnimGroup([A.show({ runTime: 1.4 }), Succession([E.Wait(0.6), Create(dash, { runTime: 0.6 })])]));
    await ctx.play(put('a', '\\text{area}', { runTime: 0.4 }));
    await ctx.play(morph('a', ex('\\text{area} = x^2 + 5x + 5x'), { key: [['\\text{area}', '\\text{area}']], extra: [A.tile(0, 0).label, A.tile(1, 0).label, A.tile(0, 1).label], runTime: 1.3 }));
    await ctx.play(morph('a', ex('\\text{area} = x^2 + 10x'), { runTime: 1 }));
    await ctx.play(AnimGroup([anim(0.9, (k) => { for (const m of sides) m.style.opacity = k; c.rect.style.fillOpacity = 0.15 * k; c.label.style.opacity = k; }, E.rate.smooth), E.FadeOut(dash, { runTime: 0.6 })]));
    await ctx.play(morph('a', `${ex('\\text{area} = x^2 + 10x')} + ${blue('25')}`, { key: [['\\text{area} = x^2 + 10x', '\\text{area} = x^2 + 10x']], extra: [c.label], runTime: 1.2 }));
    await ctx.play(put('b', `= ${gold('(x + 5)')}${pink('(x + 5)')}`, { runTime: 0.8 }));
    await ctx.play(morph('b', ex('= (x + 5)^2'), { runTime: 1.1 }));
    await ctx.play(card.show());
  });

  beat('complete', {
    learn: 'Solve x² + 10x + 18 = 0: move 18 over, add 25 to both sides to complete the square, (x + 5)² = 7, so x = −5 ± √7.',
    teach: 'Watch 25 go on both sides.',
    ask: 'Solve x² + 10x + 18 = 0 by completing the square.',
    answer: 'x = −5 ± √7: x² + 10x = −18, add 25 to both sides, (x + 5)² = 7, so x + 5 = ±√7. (About −2.35 and −7.65.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', ex('x^2 + 10x + 18 = 0')));
    await next(ctx, 'b', 'a', ex('x^2 + 10x = -18'), { key: [['x^2 + 10x', 'x^2 + 10x'], ['18', '18']], runTime: 1.3 });
    await next(ctx, 'c', 'b', `${ex('x^2 + 10x')} ${gray('+ 25')} = -18 ${gray('+ 25')}`, { key: [['x^2 + 10x', 'x^2 + 10x'], ['= -18', '= -18']], runTime: 1.2 });
    await ctx.play(morph('c', ex('x^2 + 10x + 25 = -18 + 25'), { runTime: 0.8 }));
    await next(ctx, 'd', 'c', ex('(x + 5)^2 = 7'), { runTime: 1.3 });
    await next(ctx, 'e', 'd', 'x + 5 = \\pm\\sqrt{7}', { key: [['x + 5', 'x + 5'], ['7', '7']], runTime: 1.3 });
    await next(ctx, 'f', 'e', blue('x = -5 \\pm \\sqrt{7}'), { key: [['5', '5'], ['\\pm\\sqrt{7}', '\\pm \\sqrt{7}']], runTime: 1.3 });
  });

  // ================================================================== the quadratic formula
  const HALF = '\\Bigl(\\dfrac{b}{2a}\\Bigr)^2';
  beat('formula', {
    learn: 'Complete the square once on ax² + bx + c = 0, with letters, and you solve every quadratic at once: the quadratic formula.',
    teach: 'Read the card.',
    ask: 'Where does the quadratic formula come from?',
    answer: 'From completing the square on ax² + bx + c = 0: divide by a, add (b/2a)² to both sides, take square roots, and solve for x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, { size: sz(ctx, 26, 20), gap: sz(ctx, 10, 8) }));
    const card = cardOf(ctx, CARD_QF, true);
    S.lift = LIFT(ctx);
    await ctx.play(put('a', ex('ax^2 + bx + c = 0')));
    await next(ctx, 'b', 'a', ex('x^2 + \\dfrac{b}{a}x = -\\dfrac{c}{a}'), { runTime: 1.3 });
    await next(ctx, 'c', 'b', `${ex('x^2 + \\dfrac{b}{a}x')} ${gray(`+ ${HALF}`)} = -\\dfrac{c}{a} ${gray(`+ ${HALF}`)}`, { key: [['x^2 + \\dfrac{b}{a}x', 'x^2 + \\dfrac{b}{a}x'], ['= -\\dfrac{c}{a}', '= -\\dfrac{c}{a}']], runTime: 1.2 });
    await ctx.play(morph('c', ex('\\Bigl(x + \\dfrac{b}{2a}\\Bigr)^2 = \\dfrac{b^2 - 4ac}{4a^2}'), { runTime: 1.4 }));
    await next(ctx, 'd', 'c', ex('x + \\dfrac{b}{2a} = \\pm\\dfrac{\\sqrt{b^2 - 4ac}}{2a}'), { runTime: 1.4 });
    await next(ctx, 'e', 'd', blue(ex('x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}')), { runTime: 1.4 });
    await ctx.play(card.show());
  });

  const QF = [{ id: 'r', text: '\\dfrac{3 \\pm \\sqrt{41}}{4}', tex: true }, { id: 'w1', text: '\\dfrac{-3 \\pm \\sqrt{41}}{4}', tex: true }, { id: 'w2', text: '\\dfrac{3 \\pm \\sqrt{-23}}{4}', tex: true }];
  const QF_SAY = {
    r: 'Right: a = 2, b = −3, c = −4. So −b = 3, and b²\u00a0−\u00a04ac = 9 + 32 = 41.',
    w1: 'b is −3, so −b is +3. Watch the sign: x = (3 ± √41)/4.',
    w2: 'c is −4, so −4ac = −4 · 2 · (−4) = +32, and b²\u00a0−\u00a04ac = 9 + 32 = 41.',
  };
  beat('formula-guess', {
    learn: 'Use the formula on 2x² − 3x − 4 = 0. Which are the solutions?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the solutions of 2x² − 3x − 4 = 0?',
    answer: 'x = (3 ± √41)/4, about 2.35 and −0.85: with a = 2, b = −3, c = −4, −b = 3 and b² − 4ac = 41.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    // room under the first line for the gray tags a, b and c of the next beat
    eqStart(topEqs(ctx, { gap: sz(ctx, 46, 38) }));
    await ctx.play(put('a', ex('2x^2 - 3x - 4 = 0')));
    const { w, g } = await ask(ctx, QF, 'r', { layout: 'auto' });
    S.qfW = w;
    ctx.say(QF_SAY[g] || QF_SAY.r, 'a = 2, b = −3, c = −4: (3 ± √41)/4.');
    await ctx.play(w.reveal('r'));
  });

  beat('plug', {
    learn: 'Read a, b and c with their signs, then drop them into the formula: x = (3 ± √41)/4, about 2.35 or −0.85.',
    teach: 'Watch each number fly into the formula.',
    ask: 'How do you use the quadratic formula?',
    answer: 'Write the equation as ax² + bx + c = 0, read a, b and c with their signs (here 2, −3, −4), and substitute: x = (3 ± √(9 + 32))/4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.qfW.hide());
    const ts = sz(ctx, 18, 15);
    const tags = [['2', 'a = 2'], ['-3', 'b = -3'], ['-4', 'c = -4']].map(([f, lab]) => AP.sym.brace(S.eq, 'a', [f, 0], [f, 0], { color: K.muted, label: lab, size: ts }));
    await ctx.play(LaggedStart(tags.map((b) => b.show()), { lagRatio: 0.4 }));
    await ctx.play(put('b', 'x =', { runTime: 0.4 }));
    await ctx.play(morph('b', ex('x = \\dfrac{-(-3) \\pm \\sqrt{(-3)^2 - 4(2)(-4)}}{2(2)}'), { key: [['x =', 'x =']], extra: tags.map((b) => b.label), runTime: 1.4 }));
    await ctx.play(morph('b', 'x = \\dfrac{3 \\pm \\sqrt{9 + 32}}{4}', { runTime: 1.2 }));
    await ctx.play(morph('b', blue('x = \\dfrac{3 \\pm \\sqrt{41}}{4}'), { runTime: 1 }));
    await ctx.play(put('c', gray('\\approx 2.35 \\text{ or } {-0.85}'), { runTime: 0.6 }));
  });

  // ================================================================== the discriminant
  const DISC = [{ id: 'two', text: 'two' }, { id: 'one', text: 'one' }, { id: 'none', text: 'none' }];
  const DISC_SAY = {
    one: 'Right: b²\u00a0−\u00a04ac = 144 − 144 = 0, so ± adds nothing: x = −12/18 = −2/3 only. It\'s (3x + 2)² = 0.',
    two: '± usually gives two, but here b²\u00a0−\u00a04ac = 144 − 144 = 0, and ±0 is just 0. One solution: −2/3.',
    none: 'None happens when b²\u00a0−\u00a04ac is negative. Here it is 144 − 144 = 0: exactly one solution, −2/3.',
  };
  beat('disc-guess', {
    learn: 'How many real solutions does 9x² + 12x + 4 = 0 have?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How many real solutions has 9x² + 12x + 4 = 0?',
    answer: 'One: b² − 4ac = 12² − 4 · 9 · 4 = 0, so x = −12/18 = −2/3; the left side is (3x + 2)².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', ex('9x^2 + 12x + 4 = 0')));
    const { w, g } = await ask(ctx, DISC, 'one');
    ctx.say(DISC_SAY[g] || DISC_SAY.one, 'One solution: b²\u00a0−\u00a04ac = 0.');
    await ctx.play(w.reveal('one'));
  });

  beat('discriminant', {
    learn: 'The number under the root, b²\u00a0−\u00a04ac, is the discriminant. Positive: two solutions. Zero: one. Negative: none.',
    teach: 'Read the card.',
    ask: 'Why does a negative discriminant mean no real solution?',
    answer: 'The formula needs √(b² − 4ac), and no real number squares to a negative; x² + 2x + 5 = 0 has D = −16, so it has no real solution.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, { size: sz(ctx, 28, 22) }));
    const card = cardOf(ctx, CARD_D, true);
    S.lift = LIFT(ctx);
    for (const [id, eq, note] of [['a', 'x^2 - 3x + 1 = 0', 'D = 9 - 4 = 5 > 0\\text{: two}'], ['b', '9x^2 + 12x + 4 = 0', 'D = 144 - 144 = 0\\text{: one}'], ['c', 'x^2 + 2x + 5 = 0', 'D = 4 - 20 = -16 < 0\\text{: none}']]) {
      await ctx.play(put(id, ex(eq), { runTime: 0.7 }));
      // on a phone each note goes under its equation (one line each would shrink to fit the width)
      const both = ctx.narrow ? `\\begin{array}{c} ${ex(eq)} \\\\ ${gray(note)} \\end{array}` : `${ex(eq)} \\quad ${gray(note)}`;
      await ctx.play(morph(id, both, { key: [[ex(eq), ex(eq)]], runTime: 0.9 }));
    }
    await ctx.play(card.show());
  });

  // ================================================================== the arrow again: 256 ft, twice
  const FT = FIG.FT;
  // the pink target bar across the ruler at height y (world), with an optional pink label left of the ruler
  const barAt = (y) => E.Line([FIG.sky.bar[0], y], [FIG.sky.bar[1], y], { stroke: K.pink, width: 3, z: 6 });
  beat('twice', {
    learn: 'When is the arrow 256 feet up? Divide by 16: t² − 10t + 16 = 0, so t = 2 or t = 8. Once going up, once coming down.',
    teach: 'Find the two times on the time line.',
    ask: 'When is the arrow 256 ft high?',
    answer: 'At t = 2 s on the way up and t = 8 s on the way down: 16t² − 160t + 256 = 0 is t² − 10t + 16 = (t − 2)(t − 8) = 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('t = 2'), TG('t = 8')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx));
    camNow(ctx, WD.sky, S.eq.inset());
    const P = skyParts(ctx), T = timeLine(ctx), u = ctx.uiScale, y = FIG.twiceFt / FT, G = FIG.sky.ghosts;
    await ctx.play(AnimGroup([P.show(), T.show()]));
    const bar = barAt(y), lab = wl('256\\text{ ft}', [FIG.sky.bar[0], y], sz(ctx, 16, 13), K.pink, { align: 'right', dx: -6 * u });
    // the 200 and 300 labels make room: the bar's label sits between them
    const up = arrowMob(() => ({ tip: [G.up, y], d: [0, 1] }), { opacity: 0.5 }), down = arrowMob(() => ({ tip: [G.down, y], d: [0, -1] }), { opacity: 0.5 });
    const tu = wl('\\text{going up}', [G.up, y - 1], sz(ctx, 14, 12), K.muted, { align: 'left', dx: -4 * u, dy: 12 * u });
    const td = wl('\\text{coming down}', [G.down, y + 1], sz(ctx, 14, 12), K.muted, { align: 'left', dx: -4 * u, dy: -12 * u });
    // on a phone the 300 label would touch "256 ft": it steps aside
    const l300 = P.labels.find((m) => m.content === '300');
    if (ctx.narrow && l300) await ctx.play(E.FadeOut(l300, { runTime: 0.3 }));
    await ctx.play(LaggedStart([Create(bar, { runTime: 0.5 }), Write(lab, { runTime: 0.5 }), FadeIn(up.mobs, { runTime: 0.5 }), Write(tu, { runTime: 0.4 }), FadeIn(down.mobs, { runTime: 0.5 }), Write(td, { runTime: 0.4 })], { lagRatio: 0.4 }));
    const T_ = gold('t');
    await ctx.play(put('a', `${pink('256')} = -16${T_}^{${vio('2')}} + 160${T_}`));
    await next(ctx, 'b', 'a', ex('16t^2 - 160t + 256 = 0'), { key: [['256', '256'], ['16t', '16t'], ['160t', '160t']], runTime: 1.3 });
    await next(ctx, 'c', 'b', `${ex('t^2 - 10t + 16 = 0')} \\quad ${gray('(\\div 16)')}`, { runTime: 1.3 });
    await next(ctx, 'd', 'c', '(t - 2)(t - 8) = 0', { key: [['= 0', '= 0']], runTime: 1.3 });
    await next(ctx, 'e', 'd', `${gold('t = 2')} \\text{ or } ${gold('t = 8')}`, { runTime: 1.2 });
    const L = T.L, p2 = L.point('t2', 2, { color: K.gold }), p8 = L.point('t8', 8, { color: K.gold });
    await ctx.play(AnimGroup([fly(ctx, S.eq.glyph('e', '2'), [2, FIG.sky.timeY], '2', K.gold), fly(ctx, S.eq.glyph('e', '8'), [8, FIG.sky.timeY], '8', K.gold),
      Succession([E.Wait(0.7), AnimGroup([p2.show(), p8.show()])])]));
  });

  // the explore: drag the target height
  const twoNone = () => `${S.two ? '●' : '○'} two times ${S.none ? '●' : '○'} no time`;
  const HEIGHTS_DONE = 'Low heights come twice, high ones never, as b²\u00a0−\u00a04ac turns from positive to negative. Where is it exactly 0?';
  beat('heights', {
    learn: 'Drag the pink bar to a height. For each height, the equation 16t² − 160t + h = 0 has two times, one, or none.',
    teach: 'Drag the white dot up and down the ruler.',
    ask: 'Which heights does the arrow reach twice, and which never?',
    answer: 'Every height below the top is reached twice (b² − 4ac > 0), heights above it never (b² − 4ac < 0); the top itself is reached once, where b² − 4ac = 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('h')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.hgt = 100; S.two = false; S.none = false;
    S.ro = readoutOf(ctx, [
      { id: 'h', tex: pink('h'), value: () => S.hgt, dp: 0, unit: 'ft' },
      { id: 'd', tex: ex('b^2 - 4ac'), value: () => FIG.D(S.hgt), dp: 0 },
      { id: 't', tex: gold('t'), value: () => FIG.timesTex(S.hgt) },
    ]);
    S.count = counter(ctx, twoNone());
    camNow(ctx, WD.sky, ins(S.ro.inset(), counterIns(ctx)));
    const P = skyParts(ctx), T = timeLine(ctx), R = FIG.ruler;
    await ctx.play(AnimGroup([P.show(), T.show()]));
    const bar = barAt(S.hgt / FT);
    bar.addUpdater((m) => { const y = S.hgt / FT; m.pts = [[FIG.sky.bar[0], y], [FIG.sky.bar[1], y]]; });
    // the times at this height: two gold points that slide together, meet at 5 s and vanish above the top
    const at = (k) => () => { const ts = FIG.times(S.hgt); return ts.length ? ts[Math.min(k, ts.length - 1)] : FIG.tTop(); };
    const pts = [0, 1].map((k) => T.L.point(`h${k}`, at(k), { color: K.gold }));
    for (const p of pts) p.mobs[0].addUpdater((m) => { m.vis = FIG.times(S.hgt).length ? 1 : 0; });
    const seg = CH10.onSegment([R.x, R.y0], [R.x, R.y1], { snapT: 0.2 / (R.y1 - R.y0) });
    S.h = CH10.handle(ctx.scene, [R.x, S.hgt / FT], { id: 'h', project: seg, valueText: (p) => `${Math.round(p[1] * FT)} feet` });
    S.h.on('change', (ev) => { S.hgt = Math.round(ev.p[1] * FT); });
    S.h.on('release', () => {
      S.hgt = Math.round(S.h.p()[1] * FT);
      const n = FIG.times(S.hgt).length;
      if (n === 2) S.two = true;
      if (n === 0) S.none = true;
      S.count.setContent(twoNone());
      Object.assign(ctx.store, { hgt: S.hgt, two: S.two, none: S.none });
      if (S.two && S.none) { try { ctx.say(HEIGHTS_DONE, 'Twice below the top, never above it.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([Create(bar, { runTime: 0.5 }), ...pts.map((p) => p.show()), S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.two && S.none;
    if (ctx.rebuilding) {
      if (ctx.store.hgt !== undefined) { S.hgt = ctx.store.hgt; S.two = !!ctx.store.two; S.none = !!ctx.store.none; S.h.setDraft([R.x, S.hgt / FT]); }
      S.count.setContent(twoNone());
      if (done()) ctx.say(HEIGHTS_DONE, 'Twice below the top, never above it.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (S.two ? 1 : 0) + (S.none ? 1 : 0) });
    S.h.lock();
    await moveOn(ctx);
  });

  // ================================================================== false solutions
  const FRAC = '\\dfrac{x}{x - 3} - \\dfrac{1}{x + 3} = \\dfrac{6}{x^2 - 9}';
  const EXTRA = [{ id: 'r', text: 'only x = 1' }, { id: 'w1', text: 'both' }, { id: 'w2', text: 'only x = −3' }];
  const EXTRA_SAY = {
    r: 'Right: at x = −3 the term $\\frac{1}{x + 3}$ divides by 0, so −3 can\'t be a solution. x = 1 checks: both sides are $-\\frac34$.',
    w1: 'Put −3 into the original: $\\frac{1}{x + 3}$ becomes $\\frac{1}{0}$, undefined. Only x = 1 checks.',
    w2: '−3 makes x + 3 zero, a zero bottom. It\'s x = 1 that checks: both sides are $-\\frac34$.',
  };
  beat('extra-guess', {
    learn: 'Multiplying both sides by (x − 3)(x + 3) gave x = −3 or x = 1. Which of them solve the original equation?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which of x = −3 and x = 1 solve x/(x − 3) − 1/(x + 3) = 6/(x² − 9)?',
    answer: 'Only x = 1 (both sides −3/4); x = −3 makes two denominators 0, so it is not in the equation\'s domain.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    // the tall fractions take a size down, and the lines keep room for a note under the first
    eqStart(topEqs(ctx, { size: sz(ctx, 26, 20), gap: sz(ctx, 40, 40) }));
    await ctx.play(put('a', ex(FRAC)));
    await ctx.play(put('b', gray('\\times\\, (x - 3)(x + 3)'), { runTime: 0.6 }));
    await ctx.play(morph('b', 'x(x + 3) - (x - 3) = 6', { runTime: 1.3 }));
    await ctx.play(morph('b', ex('x^2 + 2x - 3 = 0'), { runTime: 1.2 }));
    await ctx.play(morph('b', '(x + 3)(x - 1) = 0', { runTime: 1.2 }));
    await next(ctx, 'c', 'b', 'x = -3 \\text{ or } x = 1', { runTime: 1.2 });
    const { w, g } = await ask(ctx, EXTRA, 'r');
    S.exW = w;
    ctx.say(EXTRA_SAY[g] || EXTRA_SAY.r, 'Only x = 1: −3 makes a bottom 0.');
    await ctx.play(w.reveal('r'));
  });

  // the card's word "nonzero" turns blue and pulses (S.stress runs 0 → 1; the updater keeps the word styled every frame)
  function stressWord(card, word) {
    const lab = card.mobs.find((m) => m instanceof E.Label && /nonzero/.test(m.content));
    S.stress = 0;
    lab.addUpdater(() => {
      if (!lab.el || !S.stress) return;
      for (const s of lab.el.children) if (s.textContent === word) { s.style.color = K.truth; s.style.display = 'inline-block'; s.style.transform = `scale(${1 + 0.3 * Math.sin(Math.PI * Math.min(1, S.stress))})`; }
    });
    return anim(1.2, (k) => { S.stress = Math.max(0.001, k); }, E.rate.linear);
  }
  beat('confess', {
    learn: 'I have to confess: “do the same to both sides” was too loose. (x − 3)(x + 3) is 0 at x = −3, and multiplying by 0 let a false solution in.',
    teach: 'Find the word the card stressed.',
    ask: 'What went wrong, and what is the rule?',
    answer: 'Multiplying by an expression in x multiplies by 0 at some x, which the Properties of Equality don\'t allow; it can add solutions. So after multiplying by an expression with x (or squaring), check every candidate in the original equation.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // (on an upright phone the card below is tall: the lines rise all the way, so it clears the third line)
    await ctx.play(AnimGroup([S.exW.hide(), liftTo(ctx.narrow ? 0 : LIFT(ctx))]));
    await ctx.play(morph('c', `${gray('x = -3')} \\text{ or } ${blue('x = 1')}`, { runTime: 1 }));
    await ctx.play(AP.sym.cancel(S.eq, 'c', [['x = -3', 0]]));
    await ctx.play(morph('b', gray('x = 1:\\ -\\dfrac{1}{2} - \\dfrac{1}{4} = -\\dfrac{3}{4} = \\dfrac{6}{-8}'), { runTime: 1.3 }));
    const note = AP.sym.brace(S.eq, 'a', ['+', 0], ['3', 1], { color: K.muted, label: '0 \\text{ at } x = -3', size: sz(ctx, 16, 13) });
    // (on a wide stage the note hangs just over the next line's fractions: it rises 2 px, into the room under the brace's cusp)
    if (!ctx.narrow) note.label.dy = -2 * ctx.uiScale;
    await ctx.play(note.show());
    const card = cardOf(ctx, CARD_EQ, true);
    await ctx.play(card.show());
    await ctx.play(stressWord(card, 'nonzero'));
  });

  beat('radical', {
    learn: 'Squaring adds false solutions too: −2 and 2 have the same square. x = √(x + 6) gives 3 and −2, and −2 is extraneous. Always check.',
    teach: 'Check each candidate in the original.',
    ask: 'Solve x = √(x + 6).',
    answer: 'x = 3. Squaring gives x² − x − 6 = (x − 3)(x + 2) = 0, so 3 or −2; but at −2 the left is −2 and √4 = 2, so −2 is extraneous.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    await ctx.play(put('a', 'x = \\sqrt{x + 6}'));
    await next(ctx, 'b', 'a', ex('x^2 = x + 6'), { key: [['x', 'x'], ['x + 6', 'x + 6']], runTime: 1.3 });
    await next(ctx, 'c', 'b', ex('x^2 - x - 6 = 0'), { key: [['x^2', 'x^2'], ['6', '6']], runTime: 1.3 });
    await next(ctx, 'd', 'c', '(x - 3)(x + 2) = 0', { key: [['= 0', '= 0']], runTime: 1.3 });
    await next(ctx, 'e', 'd', `x = ${blue('3')}\\ \\checkmark \\quad ${gray('x = -2:\\ -2 \\ne \\sqrt{4}')}`, { runTime: 1.3 });
    await ctx.play(AP.sym.cancel(S.eq, 'e', [['x = -2', 0]]));
  });

  // ================================================================== other types
  beat('quad-type', {
    learn: 'x⁴ − 13x² + 36 = 0 is a quadratic in disguise: let W = x². Then W = 4 or 9, so x = ±2 or ±3: four solutions.',
    teach: 'Watch x² turn into W and back.',
    ask: 'Solve x⁴ − 13x² + 36 = 0.',
    answer: 'x = ±2 or ±3: with W = x² it is W² − 13W + 36 = (W − 4)(W − 9) = 0, so x² = 4 or x² = 9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('W')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    const Wl = lav('W');
    await ctx.play(put('a', ex('x^4 - 13x^2 + 36 = 0')));
    await next(ctx, 'b', 'a', ex('(x^2)^2 - 13x^2 + 36 = 0'), { key: [['- 13x^2 + 36 = 0', '- 13x^2 + 36 = 0']], runTime: 1.3 });
    await next(ctx, 'c', 'b', `${Wl}^{${vio('2')}} - 13${Wl} + 36 = 0 \\quad ${gray('W = x^2')}`, { key: [['- 13', '- 13'], ['+ 36 = 0', '+ 36 = 0']], runTime: 1.3 });
    await next(ctx, 'd', 'c', `(${Wl} - 4)(${Wl} - 9) = 0`, { key: [['= 0', '= 0']], runTime: 1.3 });
    await next(ctx, 'e', 'd', ex('x^2 = 4 \\text{ or } x^2 = 9'), { key: [['4', '4'], ['9', '9']], runTime: 1.3 });
    await next(ctx, 'f', 'e', blue('x = \\pm 2 \\text{ or } x = \\pm 3'), { runTime: 1.3 });
  });

  beat('abs', {
    learn: '|2x − 3| = 5 says 2x − 3 is 5 away from 0, so it\'s 5 or −5. Two equations: x = 4 or x = −1.',
    teach: 'Find the two numbers 5 away from 0.',
    ask: 'Solve |2x − 3| = 5.',
    answer: 'x = 4 or x = −1: 2x − 3 = 5 gives x = 4 and 2x − 3 = −5 gives x = −1; |5| = |−5| = 5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx));
    camNow(ctx, WD.abs, S.eq.inset());
    const L = AP.line(ctx.scene, { span: [-7, 7], ticks: { every: 1, label: ctx.narrow ? 5 : 1 } });
    await ctx.play(L.show({ runTime: 0.8 }));
    await ctx.play(put('a', '\\lvert 2x - 3 \\rvert = 5'));
    const pR = L.point('p5', 5), pL = L.point('m5', -5);
    const bR = L.brace('b5', 0, 5, { label: '5' }), bL = L.brace('bm5', -5, 0, { label: '5' });
    await ctx.play(AnimGroup([pR.show(), pL.show(), bR.show(), bL.show()]));
    await next(ctx, 'b', 'a', '2x - 3 = 5 \\text{ or } 2x - 3 = -5', { key: [['2x - 3', '2x - 3']], extra: [bR.label, bL.label], runTime: 1.4 });
    await next(ctx, 'c', 'b', '2x = 8 \\text{ or } 2x = -2', { runTime: 1.3 });
    await next(ctx, 'd', 'c', blue('x = 4 \\text{ or } x = -1'), { runTime: 1.3 });
  });

  // ================================================================== your turn
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. Solve x − 1 = √(x + 5), and check what you find.',
    teach: 'Type the answer, then press Check.',
    ask: 'Solve x − 1 = √(x + 5).',
    answer: 'x = 4. Squaring gives x² − 3x − 4 = (x − 4)(x + 1) = 0; x = 4 checks (3 = √9), but x = −1 gives −2 on the left and √4 = 2 on the right.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Solve x − 1 = √(x + 5). Type the solution.', answer: '4', vars: [], form: ['exact'],
      keys: { drop: ['x', 'π', '√', '±', '^'] },
      hints: [['-1', 'Check −1 in the original: −1 − 1 = −2, but √4 = 2. Squaring let −1 in; it’s extraneous.']],
      fallback: 'Square both sides: (x − 1)² = x² − 2x + 1 = x + 5. Solve, then check each answer in the original.',
    }));
    // the equation asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    // (on an upright phone at most as wide as the room between the Back and Continue zones less 8 px a side: teaching mode's
    // larger type would run under them)
    const YT = 'x - 1 = \\sqrt{x + 5}', room = w - i.left - i.right - 16 * ctx.uiScale;
    const ys = ctx.narrow ? Math.min(34, (34 * room) / W.measure(YT, { tex: true, size: 34 * ctx.uiScale }).w) : 44;
    S.ytL = new Label(YT, { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ys, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'Squaring gives x² − 3x − 4 = 0: x = 4 or −1. At −1 the left is −2 and the root is 2; squaring hid the sign. Only 4 works.',
    teach: 'Compare the two checks.',
    ask: 'Why is −1 not a solution of x − 1 = √(x + 5)?',
    answer: 'It solves the squared equation, (−2)² = 4, but not the original: −1 − 1 = −2 while √(−1 + 5) = 2. A square root is never negative.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    eqStart(topEqs(ctx));
    await ctx.play(put('a', 'x - 1 = \\sqrt{x + 5}'));
    await next(ctx, 'b', 'a', ex('(x - 1)^2 = x + 5'), { key: [['x - 1', 'x - 1'], ['x + 5', 'x + 5']], runTime: 1.3 });
    await next(ctx, 'c', 'b', ex('x^2 - 2x + 1 = x + 5'), { key: [['= x + 5', '= x + 5']], runTime: 1.3 });
    await next(ctx, 'd', 'c', ex('x^2 - 3x - 4 = 0'), { runTime: 1.3 });
    await next(ctx, 'e', 'd', '(x - 4)(x + 1) = 0', { key: [['= 0', '= 0']], runTime: 1.3 });
    await next(ctx, 'f', 'e', `x = ${blue('4')}{:}\\ 3 = \\sqrt{9}\\ \\checkmark \\quad ${gray('x = -1{:}\\ -2 \\ne \\sqrt{4}')}`, { runTime: 1.3 });
    await ctx.play(AP.sym.cancel(S.eq, 'f', [['x = -1', 0]]));
  });

  // ================================================================== the arrow's top
  const RESOLVE_SAY = {
    a400: 'You picked 400 feet: right. At the top the arrow is at one height only once, so b²\u00a0−\u00a04ac = 0 there: h = 400.',
    a800: 'You picked 800 feet, 160 ft/s for 5 s. But the arrow slows as it climbs, averaging 80 ft/s on the way up: 400 feet.',
    a1600: 'You picked 1600 feet, 160 ft/s for all 10 s. But it slows as it climbs and falls back half the time: the top is 400 feet.',
  };
  beat('resolve', {
    learn: 'The top is the one height reached only once, so there b²\u00a0−\u00a04ac = 0: 160² − 4 · 16 · h = 0, and h = 400 feet.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'How high does the arrow go, and why not 800 or 1600 feet?',
    answer: '400 ft, reached at t = 5 s: 25600 − 64h = 0. 1600 is 160 ft/s for 10 s and 800 is 160 ft/s for 5 s, but the arrow slows as it climbs, averaging 80 ft/s on the way up.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('400')]);
    ctx.say();
    eqStart(eqsOf(ctx));
    const w = options(ctx, ARROW);
    w.setDraft(S.ag); w.lock();
    // the boxes' mark (✓ or ✗) sits above them: keep it off the time line's numbers
    camNow(ctx, WD.sky, ins(S.eq.inset(), { bottom: w.inset().bottom + Math.round(22 * ctx.uiScale) }));
    const P = skyParts(ctx), T = timeLine(ctx), u = ctx.uiScale, R = FIG.ruler;
    S.t = 0;
    const A = arrowMob(flightOf);
    await ctx.play(AnimGroup([P.show(), T.show(), Succession([E.Wait(0.8), FadeIn(A.mobs, { runTime: 0.4 })])]));
    await ctx.play(put('a', H_EQ));
    await next(ctx, 'b', 'a', `${ex('16t^2 - 160t')} + ${pink('h')} = 0`, { key: [['16t', '16t'], ['160t', '160t'], ['h', 'h']], runTime: 1.3 });
    await next(ctx, 'c', 'b', `${gray('D = 0{:}')}\\ ${ex('160^2')} - 4 \\cdot 16 \\cdot ${pink('h')} = 0`, { key: [['160', '160'], ['16', '16'], ['h', 'h'], ['= 0', '= 0']], runTime: 1.4 });
    await next(ctx, 'd', 'c', `25600 = 64${pink('h')}`, { runTime: 1.3 });
    await next(ctx, 'e', 'd', blue('h = 400'), { runTime: 1.1 });
    // the flight: up to the top, where "400 ft" takes the ruler's 400, then down; a gold point rides the time line
    const ride = T.L.point('ride', () => S.t, { color: K.gold });
    await ctx.play(AnimGroup([ride.show(), anim(1.6, (k) => { S.t = FIG.tTop() * k; })]));
    const y = FIG.top() / FT, gray400 = P.labels.find((l) => l.content === '400');
    // (on an upright phone the ruler's left has no room for "400 ft" clear of the Back zone: it goes on the right, with its lead)
    const sd = ctx.narrow ? 1 : -1;
    const top = wl('400\\text{ ft}', [R.x, y], sz(ctx, 17, 14), K.truth, { align: ctx.narrow ? 'left' : 'right', dx: 14 * u * sd });
    const lead = E.Line([R.x, y], [R.x, y], { stroke: K.truth, width: 1, z: 7 });
    lead.addUpdater((m) => { m.pts = [[R.x + sd * px(ctx, 12), y], [R.x, y]]; });
    await ctx.play(AnimGroup([E.FadeOut(gray400, { runTime: 0.4 }), Write(top, { runTime: 0.6 }), Create(lead, { runTime: 0.5 })]));
    await ctx.play(anim(1.6, (k) => { S.t = FIG.tTop() + (FIG.tLand() - FIG.tTop()) * k; }));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.ag] || RESOLVE_SAY.a400, '400 feet: b²\u00a0−\u00a04ac = 0 at the top.');
    await ctx.play(w.reveal('a400'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Solve by equivalent steps: add the same thing to both sides, or multiply by the same nonzero thing.',
    'A quadratic: get 0 on one side, then factor, complete the square or use the formula. b²\u00a0−\u00a04ac says how many solutions.',
    'After multiplying by an expression in x, or squaring, check every answer in the original equation.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Equivalent steps keep the solutions; quadratics are solved by factoring, completing the square or the formula, with the discriminant counting solutions; steps that can add solutions demand a check.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: the formula on x² − 6x + 13 = 0 asks for √−16, and no real number squares to −16. Does it have solutions at all?',
    teach: 'Next: Complex Numbers',
    ask: 'What question does the next lesson start from?',
    answer: 'How many solutions x² − 6x + 13 = 0 has, when the quadratic formula needs √−16 and no real number squares to −16.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    eqStart(topEqs(ctx));
    await ctx.play(put('t', ex('x^2 - 6x + 13 = 0')));
    await ctx.play(morph('t', 'x = \\dfrac{6 \\pm \\sqrt{-16}}{2}', { key: [['6', '6']], runTime: 1.4 }));
    // a gray question mark rises over the root
    const g = S.eq.glyph('t', '-16'), u = ctx.uiScale;
    const q = new Label('?', { space: 'hud', at: () => { const r = g(); return [r.x + r.w / 2, r.y - 22 * u]; }, size: ctx.narrow ? 30 : 38, color: K.muted, z: 20 });
    await ctx.play(FadeIn(q, { runTime: 0.6, shift: [0, 14 * u] }));
  });

  root.LESSON = { title: 'Equations', beats, tint: [] };
})(window);
