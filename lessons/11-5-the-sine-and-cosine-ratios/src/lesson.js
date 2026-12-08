// "The Sine and Cosine Ratios": the opening quote, then the beats, written for someone meeting the sine and cosine for the first
// time: every triangle, side and angle is on screen before it is named or asked about, one idea per beat, and a reason after
// each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds
// what later beats reuse; the first real beat (kite) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (one per quantity, for the whole lesson): the leg opposite the angle at A, BC, gold (the kite's height h, the totem
// pole, the crow's 25 ft); the leg adjacent to it, AC, lavender (the kite's ground distance d, the 100 ft to the pole, the
// crow's ground run); the hypotenuse AB violet (the string, the line of sight, the crow's flight x); the angle at A teal; the
// angle at B pink when it is the focus. Letters, right-angle marks and the words opposite, adjacent and hypotenuse white; the
// flier, the kite, the ground, the pole, the tree, the crow and the ants gray. The learner's guess is yellow and the truth
// blue; green and red only mean right and wrong. Captions take the colors of the lengths and angles they name (tint), never
// more than three in one caption.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6, CH11 = root.CH11;
  const KITE = FIG.KITE, ROLE = FIG.ROLE, GAM = FIG.GAM, TURN = FIG.TURN, TOTEM = FIG.TOTEM, CROW = FIG.CROW, ANTS = FIG.ANTS;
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
  const gBC = col(K.gold, mr('BC')), lAC = col(K.lav, mr('AC')), pAB = col(K.peri, mr('AB'));
  const Gh = col(K.gold, 'h'), Ld = col(K.lav, 'd'), Px = col(K.peri, 'x');
  const D35 = col(K.teal, '35^\\circ'), D39 = col(K.teal, '39^\\circ'), D20 = col(K.teal, '20^\\circ'), D45 = col(K.teal, '45^\\circ');
  const D30 = col(K.teal, '30^\\circ'), D60 = col(K.pink, '60^\\circ');
  const tA = col(K.teal, 'A');
  // an instant step inside a Succession: fn runs when the Succession reaches it (and on an instant replay, in order)
  const step = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  const eqsOf = (ctx, o = {}) => CH11.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 330 }, o));
  // the column of equations when the table is on stage too: above the figure on a laptop (the table is at the right),
  // under it on a phone (the table is at the top)
  const eqsBeside = (ctx) => eqsOf(ctx, { place: ctx.narrow ? 'bottom' : 'top', maxNarrow: 2 });
  const tableOf = (ctx) => CH11.table(ctx.scene, { kinds: ['sin', 'cos', 'tan'], size: ctx.narrow ? 15 : 17, rowsShown: 7 });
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
    return Succession([old, swap, label ? Write(segm.label, { runTime: 0.5 }) : Wait(0.01)]);
  }
  const gray = { stroke: K.muted, width: 2, z: 3 };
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
  const groundLine = (x0, x1, y = 0) => new PathMob([[x0, y], [x1, y]], { stroke: K.muted, width: 1.5, z: 2 });
  // a gray kite (diamond and tail) that follows the point at()
  function kiteMobs(at, s = 1) {
    const kite = new PathMob(FIG.kiteShape(at(), s), { closed: true, stroke: K.muted, width: 2, z: 6, style: { fill: K.muted, fillOpacity: 0.15 } });
    kite.addUpdater((m) => { m.pts = FIG.kiteShape(at(), s); });
    const tail = new PathMob(FIG.kiteTail(at(), s), { stroke: K.muted, width: 1.5, z: 6 });
    tail.addUpdater((m) => { m.pts = FIG.kiteTail(at(), s); });
    return [kite, tail];
  }

  // ================================================================== the hook: a kite on 500 feet of string
  // the kite's corner B rides the 35° line; S.L is the string's length in world units (1 unit = 50 ft)
  const kB = () => KITE.at(S.L).B, kC = () => KITE.at(S.L).C;
  function kiteScene(ctx) {
    const reel = new PathMob(FIG.circle([0.02, 0.13], 0.13, 20), Object.assign({ closed: true }, gray));
    return {
      ground: groundLine(KITE.box[0] - 3, KITE.dragBox[2] + 3),
      flier: stickMobs(KITE.flier, KITE.flierH),
      reel,
      kite: kiteMobs(kB, ctx.narrow ? 1.1 : 1),
    };
  }
  const kiteRegion = (ctx, i) => FIG.union(KITE.box, S.T ? S.T.region(0.5, { insets: i }) : KITE.box);
  function kiteTriangle(ctx, labels) {
    return CH11.right(ctx.scene, { A: KITE.A, B: kB, C: kC }, {
      names: false, size: nameSize(ctx),
      sides: { BC: { color: K.gold, label: labels.BC || '', dash: [6, 5], labelSide: -1 }, CA: { color: K.lav, label: labels.CA || '' }, AB: { color: K.peri, label: labels.AB || '' } },
    });
  }

  beat('kite', {
    learn: 'A kite climbs until 500 feet of string is out, pulled tight at an angle of $35^\\circ$ with the ground.',
    teach: 'Watch the kite climb.',
    ask: 'What do we know about the kite?',
    answer: 'Its string is 500 feet long, pulled straight, and it makes a 35° angle with the ground.',
  }, async (ctx) => {
    reset();
    ctx.say();
    S.L = 1.4;
    frameNow(ctx, KITE.box);
    const k = (S.ks = kiteScene(ctx));
    // the string is violet and the 35° arc teal from the start, as the caption names them
    S.string = new PathMob([KITE.A, kB()], { stroke: K.peri, width: 1.5, z: 4 });
    S.string.addUpdater((m) => { m.pts = [KITE.A, kB()]; });
    S.T = kiteTriangle(ctx, { BC: 'h = {?}', AB: '500\\text{ ft}' });
    S.T.mark('A', { color: K.teal, label: '35^\\circ', radius: 40 });
    await ctx.play(AnimGroup([Create(k.ground, { runTime: 0.6 }), LaggedStart(k.flier.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }), Create(k.reel, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeIn(k.kite, { runTime: 0.5 }), Create(S.string, { runTime: 0.5 })]));
    await ctx.play(E.tween(S, { L: KITE.L }, { runTime: 2.6 }));
    await ctx.play(S.T.mark('A').show());
  });

  beat('kite-triangle', {
    learn: 'Drop a line from the kite straight down to the ground. The string, that line and the ground make a right triangle. How high is the kite?',
    teach: 'Read the string’s length and its angle.',
    ask: 'What right triangle does the kite make, and what do we want?',
    answer: 'The string (500 ft, the hypotenuse), a line straight down from the kite and the ground between them; the angle at the ground is 35°. We want the height, the leg straight under the kite.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(frame(ctx, kiteRegion(ctx), {}, 0.6));
    await ctx.play(AnimGroup([S.T.show(), fadeAll([S.string], 0.6)]));
    S.string = null;
    await ctx.play(S.T.mark('A').flash());
    await ctx.play(AnimGroup([flashSeg(kC, kB, K.gold), Indicate(S.T.side('BC').label, { scale: 1.4, runTime: 1 })]));
  });

  const H_OPTS = [{ id: 'k290', text: 'about 290 ft' }, { id: 'k410', text: 'about 410 ft' }, { id: 'k500', text: '500 ft' }];
  beat('height-guess', {
    learn: 'Guess the kite’s height now: about 290, about 410 or 500 feet? We’ll check your guess at the end.',
    teach: 'Tap 290 ft, 410 ft or 500 ft below.',
    ask: 'A kite flies on 500 feet of straight string at 35° to the ground. About how high is it?',
    answer: 'Held until the end: about 287 feet (500 · sin 35°). The lesson builds the ratio that finds it.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, H_OPTS, { layout: ctx.narrow ? 'column' : 'row' }));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, kiteRegion(ctx, i), i, 0.6), w.show()]));
    S.hGuess = await ctx.ask(w, { default: 'k290' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ---------------------------------------------------------------- need: the tangent uses two legs
  beat('need', {
    learn: 'The tangent compares two legs, but here we know neither leg. We know the hypotenuse, the string. We need a ratio that uses it.',
    teach: 'Look at the gray tangent’s missing leg.',
    ask: 'Why can’t the tangent find the kite’s height?',
    answer: 'tan 35° = height ÷ ground: it needs one leg to find the other, and we know neither leg. We know the string, the hypotenuse, so we need a ratio that uses the hypotenuse.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([frame(ctx, kiteRegion(ctx, q.inset()), q.inset(), 0.6), relabel(S.T.side('CA'), '?', K.lav)]));
    await ctx.play(q.add('\\tan 35^\\circ = \\frac{h}{?}', { id: 'tan', color: K.muted }).anim);
    await ctx.play(AnimGroup([flashSeg(KITE.A, kC, K.lav), Indicate(S.T.side('CA').label, { scale: 1.5, runTime: 1 })]));
    await ctx.play(flashSeg(KITE.A, kB, K.peri));
  });

  // ================================================================== the idea: ratios to the hypotenuse at a fixed angle
  const IDEA_OPTS = [{ id: 'same', text: 'It stays the same' }, { id: 'up', text: 'It gets bigger' }, { id: 'down', text: 'It gets smaller' }];
  const IDEA_SAY = {
    same: 'It stays the same. All right triangles with a $35^\\circ$ angle are similar, so their side ratios match. Try it.',
    up: 'The height grows, but the string grows in step with it. The triangles are similar, so the ratio stays put. Try it.',
    down: 'The triangles with a $35^\\circ$ angle are all similar, so no ratio of their sides changes. Try it.',
  };
  beat('idea-guess', {
    learn: 'An idea: keep the angle at $35^\\circ$ but let out more string. Does the kite’s height ÷ the string’s length change?',
    teach: 'Tap same, bigger or smaller below.',
    ask: 'If the angle stays 35° while more string goes out, does height ÷ string change?',
    answer: 'It stays the same: every right triangle with a 35° angle is similar to every other, so the ratio of any two sides is the same.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.clear());
    S.eq = null;
    const w = (S.opts = options(ctx, IDEA_OPTS));
    const i = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([frame(ctx, kiteRegion(ctx, i), i, 0.6), relabel(S.T.side('CA'), '', K.lav)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.same, 'It stays the same.');
    await ctx.play(w.reveal('same'));
    await ctx.play(S.T.mark('A').flash());
  });

  // ---------------------------------------------------------------- drag the kite: let string out, reel it in
  const kiteTrack = () => CH11.onSegment(KITE.track[0], KITE.track[1], { snapT: KITE.snapT });
  const ft = (L) => Math.round(L * KITE.ft);
  const LEN_DONE = ['Height ÷ string stays about 0.574, and ground ÷ string about 0.819, however much string is out.', 'Both ratios stay the same.'];
  beat('drag-length', {
    learn: 'Drag the white dot at the kite to let string out or reel it in. Watch height ÷ string and ground ÷ string.',
    teach: 'Drag the dot at the kite to 3 lengths.',
    ask: 'With the angle fixed at 35°, what happens to height ÷ string and ground ÷ string as the string changes?',
    answer: 'Nothing: height ÷ string stays about 0.574 and ground ÷ string about 0.819 at every length.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const n = 3;
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'h', tex: col(K.gold, '\\text{height}'), value: () => ft(kB()[1]), dp: 0, unit: ' ft' },
      { id: 's', tex: col(K.peri, '\\text{string}'), value: () => ft(S.L), dp: 0, unit: ' ft' },
      { id: 'hs', tex: `${col(K.gold, '\\text{height}')} \\div ${col(K.peri, '\\text{string}')}`, value: () => kB()[1] / S.L, dp: 3, fixed: true },
      { id: 'gs', tex: `${col(K.lav, '\\text{ground}')} \\div ${col(K.peri, '\\text{string}')}`, value: () => kC()[0] / S.L, dp: 3, fixed: true },
    ], { size: ctx.narrow ? 16 : 19 }));
    const count = (seen) => `lengths: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    await ctx.play(AnimGroup([relabel(S.T.side('BC'), '', K.gold), relabel(S.T.side('AB'), '', K.peri)]));
    await ctx.play(frame(ctx, FIG.union(KITE.dragBox, S.T.region(0.4, { insets: i })), i, 0.6));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = kiteTrack();
    const h = (S.handle = CH11.handle(ctx.scene, kB(), { id: 'B', label: '', project: tr, value: (p) => KITE.Lof(tr.t(p)), valueText: (p) => `${ft(KITE.Lof(tr.t(p)))} feet of string` }));
    h.on('change', (e) => { S.L = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const f = ft(e.value);
      if (f !== ft(KITE.L) && !seen.includes(f)) seen.push(f);
      ctx.store.L = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, LEN_DONE[0], LEN_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.L !== undefined) { S.L = ctx.store.L; h.setDraft(kB()); }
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

  beat('why-same', {
    learn: 'Why? Every right triangle with a $35^\\circ$ angle is similar to every other, by A.A. So each ratio of two sides depends only on the angle.',
    teach: 'Compare the triangles at 35°.',
    ask: 'Why do the ratios stay the same at every string length?',
    answer: 'Every right triangle with a 35° angle has two pairs of equal angles with every other (the right angles and the 35° angles), so they are similar by A.A., and similar triangles’ sides are in the same ratios.',
  }, async (ctx) => {
    ctx.say();
    let lens = (ctx.store.seen && ctx.store.seen.length ? ctx.store.seen : [200, 350, 600]).filter((f) => f !== ft(KITE.L));
    // on a phone the 35° label sits where a short triangle's upright side would cross it: those ghosts are left out
    if (ctx.narrow) { lens = lens.filter((f) => f > 250); if (!lens.length) lens = [350, 600]; }
    await ctx.play(AnimGroup([endDrag(), E.tween(S, { L: KITE.L }, { runTime: 0.8 })]));
    S.ghosts = lens.map((f) => {
      const P = KITE.at(f / KITE.ft);
      return new PathMob([P.A, P.C, P.B], { closed: true, stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    });
    const q = (S.eq = eqsOf(ctx));
    const i = q.inset();
    const far = KITE.at(Math.max(KITE.L, ...lens.map((f) => f / KITE.ft))).B;
    await ctx.play(frame(ctx, FIG.union(KITE.box, [KITE.box[0], -0.9, far[0] + 0.8, far[1] + 0.8], S.T.region(0.5, { insets: i })), i, 0.6));
    await ctx.play(LaggedStart(S.ghosts.map((g) => Create(g, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(S.T.mark('A').flash());
    await ctx.play(q.add(`\\text{same }${D35}\\text{ and right angle}`, { id: 'aa1' }).anim);
    await ctx.play(q.add('\\text{so they are similar, by A.A.}', { id: 'aa2' }).anim);
  });

  // ================================================================== the sides' names, and the sine
  function roleTriangle(ctx) {
    const T = CH11.right(ctx.scene, { A: ROLE.A, B: ROLE.B, C: ROLE.C }, { size: nameSize(ctx), sides: colored() });
    T.mark('A', { color: K.teal, label: '35^\\circ', radius: ctx.narrow ? 20 : 42 });
    return T;
  }
  const roleRegion = (ctx, i) => FIG.union(ROLE.box, S.T.region(0.5, { insets: i }));

  beat('roles', {
    learn: 'Seen from angle A, the height $\\mathrm{BC}$ is the opposite leg, the ground $\\mathrm{AC}$ is the adjacent leg, and the string $\\mathrm{AB}$ is the hypotenuse.',
    teach: 'Read the three words beside the sides.',
    ask: 'Seen from angle A, which side is opposite, which adjacent, and which the hypotenuse?',
    answer: 'BC, the height, lies across from ∠A: the opposite leg. AC, the ground, is one of its sides: the adjacent leg. AB, the string, lies across from the right angle: the hypotenuse.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.ks = S.ghosts = null;
    ctx.say();
    S.T = roleTriangle(ctx);
    S.roles = S.T.roles('A', { size: ctx.narrow ? 15 : 17 });
    frameNow(ctx, roleRegion(ctx));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(AnimGroup([flashSeg(ROLE.C, ROLE.B, K.gold), Write(S.roles.words.opposite, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.C, K.lav), Write(S.roles.words.adjacent, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.B, K.peri), Write(S.roles.words.hypotenuse, { runTime: 0.6 })]));
  });

  const sA = `\\sin A = \\frac{${gBC}}{${pAB}}`, sB = `\\sin B = \\frac{${lAC}}{${pAB}}`;
  const cA = `\\cos A = \\frac{${lAC}}{${pAB}}`, cB = `\\cos B = \\frac{${gBC}}{${pAB}}`;
  const SIN_CARD = { name: 'Sine', text: `In a right triangle, an acute angle’s sine equals the opposite leg’s length divided by the hypotenuse’s length: ${'$'}${sA}${'$'}.` };
  const COS_CARD = { name: 'Cosine', text: `In a right triangle, an acute angle’s cosine equals the adjacent leg’s length divided by the hypotenuse’s length: ${'$'}${cA}${'$'}.` };

  beat('sine-def', {
    learn: 'Opposite leg ÷ hypotenuse is called the *sine* of the angle, written $\\sin A$ (“sine of A”). For $\\angle A$, that is $\\mathrm{BC}$ ÷ $\\mathrm{AB}$.',
    teach: 'Read the card.',
    ask: 'In a right triangle, what is the sine of angle A?',
    answer: 'The opposite leg’s length divided by the hypotenuse’s length: sin A = BC/AB. For the kite, height ÷ string.',
  }, async (ctx) => {
    ctx.say();
    S.card = card(ctx, SIN_CARD);
    const q = (S.eq = eqsOf(ctx));
    const i = ins(S.card.inset(), q.inset());
    await ctx.play(frame(ctx, roleRegion(ctx, i), i, 0.6));
    await ctx.play(S.card.show());
    await ctx.play(q.add(sA, { id: 'sA' }).anim);
    await ctx.play(AnimGroup([flashSeg(ROLE.C, ROLE.B, K.gold), flashSeg(ROLE.A, ROLE.B, K.peri)]));
  });

  beat('sine-b', {
    learn: 'From $\\angle B$, the opposite leg is $\\mathrm{AC}$, so $\\sin B$ is $\\mathrm{AC}$ ÷ $\\mathrm{AB}$. The hypotenuse is the same for both acute angles.',
    teach: 'Watch the words move to angle B.',
    ask: 'What is sin B in the same triangle?',
    answer: 'sin B = AC/AB: from ∠B the opposite leg is AC. Both acute angles share the hypotenuse AB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const q = S.eq;
    S.T.mark('B', { color: K.pink, radius: ctx.narrow ? 22 : 30 });
    await ctx.play(frame(ctx, roleRegion(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(AnimGroup([S.T.mark('A').hide(), S.T.mark('B').show()]));
    await ctx.play(S.roles.set('B', { runTime: 1.2 }));
    await ctx.play(q.add(sB, { id: 'sB' }).anim);
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.C, K.lav), flashSeg(ROLE.A, ROLE.B, K.peri)]));
  });

  // ---------------------------------------------------------------- a new triangle: GAM
  const GAM_OPTS = [{ id: 'gm_am', text: '\\dfrac{GM}{AM}', tex: true }, { id: 'ag_am', text: '\\dfrac{AG}{AM}', tex: true }, { id: 'gm_ag', text: '\\dfrac{GM}{AG}', tex: true }];
  const GAM_SAY = {
    gm_am: '$\\frac{GM}{AM}$: $\\mathrm{GM}$ is across from $\\angle A$, and $\\mathrm{AM}$, across from the right angle, is the hypotenuse.',
    ag_am: '$\\mathrm{AG}$ touches $\\angle A$, so it is the adjacent leg. The sine uses the opposite leg: $\\frac{GM}{AM}$.',
    gm_ag: 'That is opposite over adjacent, the tangent. The sine divides by the hypotenuse, $\\mathrm{AM}$: $\\frac{GM}{AM}$.',
  };
  beat('sine-guess', {
    learn: 'Here is a new right triangle, △GAM, with its right angle at G. Which ratio is $\\sin A$?',
    teach: 'Tap one of the three ratios below.',
    ask: 'In right triangle GAM, with the right angle at G, which ratio is sin A?',
    answer: 'GM/AM: GM lies across from ∠A (the opposite leg) and AM lies across from the right angle (the hypotenuse).',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.roles = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: GAM.A, B: GAM.M, C: GAM.G }, { names: { A: 'A', B: 'M', C: 'G' }, size: nameSize(ctx) });
    S.T.mark('A', { color: K.teal, radius: ctx.narrow ? 30 : 40 });
    const w = (S.opts = options(ctx, GAM_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, FIG.union(GAM.box, S.T.region(0.5, { insets: i })), i);
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'gm_am' });
    // after the pick the sides take their colors for ∠A, and the captions name them in the same colors
    ctx.tint([['GM', K.gold, 'tex'], ['AG', K.lav, 'tex'], ['AM', K.peri, 'tex']]);
    ctx.say(GAM_SAY[g] || GAM_SAY.gm_am, 'sin A = GM/AM.');
    await ctx.play(w.reveal('gm_am'));
    await ctx.play(AnimGroup([recolor(S.T.side('BC'), K.gold), recolor(S.T.side('CA'), K.lav), recolor(S.T.side('AB'), K.peri)]));
    await ctx.play(AnimGroup([flashSeg(GAM.G, GAM.M, K.gold), flashSeg(GAM.A, GAM.M, K.peri)]));
  });

  // ---------------------------------------------------------------- the cosine
  beat('cos-def', {
    learn: 'Adjacent leg ÷ hypotenuse is called the *cosine*, written $\\cos A$. For $\\angle A$, that is $\\mathrm{AC}$ ÷ $\\mathrm{AB}$: the ground over the string.',
    teach: 'Read the card.',
    ask: 'In a right triangle, what is the cosine of angle A?',
    answer: 'The adjacent leg’s length divided by the hypotenuse’s length: cos A = AC/AB. For the kite, ground ÷ string.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.opts = null;
    ctx.say();
    S.T = roleTriangle(ctx);
    S.roles = S.T.roles('A', { size: ctx.narrow ? 15 : 17 });
    S.card = card(ctx, COS_CARD);
    const q = (S.eq = eqsOf(ctx));
    // the two sine lines come back first
    const l1 = q.add(sA, { id: 'sA', runTime: 0.5 }), l2 = q.add(sB, { id: 'sB', runTime: 0.5 });
    const i = ins(S.card.inset(), q.inset());
    frameNow(ctx, roleRegion(ctx, i), i);
    await ctx.play(AnimGroup([S.T.show(), l1.anim, l2.anim]));
    await ctx.play(AnimGroup([S.T.mark('A').show(), S.roles.show()]));
    await ctx.play(S.card.show());
    await ctx.play(q.add(cA, { id: 'cA' }).anim);
    await ctx.play(AnimGroup([flashSeg(ROLE.A, ROLE.C, K.lav), flashSeg(ROLE.A, ROLE.B, K.peri)]));
  });

  beat('cos-b', {
    learn: 'From $\\angle B$, the leg $\\mathrm{BC}$ touches the angle, so it is the adjacent leg: $\\cos B$ is $\\mathrm{BC}$ ÷ $\\mathrm{AB}$.',
    teach: 'Watch the words move to angle B.',
    ask: 'What is cos B in the same triangle?',
    answer: 'cos B = BC/AB: from ∠B the adjacent leg is BC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const q = S.eq;
    S.T.mark('B', { color: K.pink, radius: ctx.narrow ? 22 : 30 });
    await ctx.play(frame(ctx, roleRegion(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(AnimGroup([S.T.mark('A').hide(), S.T.mark('B').show()]));
    await ctx.play(S.roles.set('B', { runTime: 1.2 }));
    await ctx.play(q.add(cB, { id: 'cB' }).anim);
    await ctx.play(AnimGroup([flashSeg(ROLE.C, ROLE.B, K.gold), flashSeg(ROLE.A, ROLE.B, K.peri)]));
  });

  const LINK_OPTS = [{ id: 'equal', text: 'They’re equal' }, { id: 'bigger', text: 'sin A is bigger' }, { id: 'sum1', text: 'They add up to 1' }];
  const LINK_SAY = {
    equal: 'Equal: both are $\\mathrm{BC}$ ÷ $\\mathrm{AB}$. Angles A and B are complementary, so an angle’s cosine is its complement’s sine: the “co” in cosine.',
    bigger: 'Both are $\\mathrm{BC}$ ÷ $\\mathrm{AB}$, the same fraction, so $\\sin A = \\cos B$. The “co” in cosine stands for the complement.',
    sum1: 'Both are $\\mathrm{BC}$ ÷ $\\mathrm{AB}$, so they are equal, not two parts that add up to 1. Watch the two lines merge.',
  };
  beat('sin-cos-link', {
    learn: 'Look at $\\sin A$ and $\\cos B$ in the list of four. How do they compare?',
    teach: 'Tap one of the three comparisons below.',
    ask: 'In a right triangle with acute angles A and B, how do sin A and cos B compare?',
    answer: 'They are equal: both are BC/AB. A and B are complementary, and the cosine of an angle is the sine of its complement; that is where the “co” in cosine comes from.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    const w = (S.opts = options(ctx, LINK_OPTS));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(frame(ctx, roleRegion(ctx, i), i, 0.6));
    await ctx.play(AnimGroup([Indicate(q.line('sA'), { scale: 1.15, runTime: 0.9 }), Indicate(q.line('cB'), { scale: 1.15, runTime: 0.9 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    ctx.say(LINK_SAY[g] || LINK_SAY.equal, 'sin A = cos B.');
    await ctx.play(w.reveal('equal'));
    await ctx.play(q.merge(['sA', 'cB'], '\\sin A = \\cos B', { id: 'link', runTime: 1.4 }));
    await ctx.play(flashSeg(ROLE.C, ROLE.B, K.gold));
  });

  // ================================================================== exact values from the special triangles
  const s45Region = (ctx, i) => FIG.union(FIG.S45.box, S.T.region(0.5, { insets: i }));
  const s30Region = (ctx, i) => FIG.union(FIG.S30.box, S.T.region(0.5, { insets: i }));
  const E45_OPTS = [{ id: 'r2', text: '\\dfrac{1}{\\sqrt{2}}', tex: true }, { id: 'half', text: '\\dfrac{1}{2}', tex: true }, { id: 'one', text: '1' }];
  const E45_SAY = {
    r2: '$\\frac{1}{\\sqrt{2}}$: the opposite leg is 1 and the hypotenuse $\\sqrt{2}$, about 1.414, and 1 ÷ 1.414 is about 0.707. $\\cos 45^\\circ$ is the same: the legs are equal.',
    half: '$\\frac{1}{2}$ would need a hypotenuse of 2. Here the opposite leg is 1 and the hypotenuse $\\sqrt{2}$: $\\sin 45^\\circ = \\frac{1}{\\sqrt{2}}$, about 0.707.',
    one: '1 is $\\tan 45^\\circ$, leg over leg. The sine divides by the hypotenuse, $\\sqrt{2}$: $\\sin 45^\\circ = \\frac{1}{\\sqrt{2}}$, about 0.707.',
  };
  beat('exact-45', {
    learn: 'The isosceles right triangle with legs 1 has a hypotenuse of $\\sqrt{2}$. What is $\\sin 45^\\circ$?',
    teach: 'Tap 1/√2, 1/2 or 1 below.',
    ask: 'In an isosceles right triangle with legs 1 and hypotenuse √2, what is sin 45°?',
    answer: '1/√2, about 0.707: the leg opposite the 45° angle is 1 and the hypotenuse is √2. cos 45° is the same, because the two legs are equal.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.roles = S.opts = null;
    ctx.say();
    const P = FIG.S45;
    S.T = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, { size: nameSize(ctx), sides: colored({ BC: '1', CA: '1', AB: '\\sqrt{2}' }) });
    S.T.mark('A', { color: K.teal, label: '45^\\circ', radius: 34 });
    const w = (S.opts = options(ctx, E45_OPTS, { layout: 'row' }));
    const q = (S.eq = eqsOf(ctx));
    const i = ins({ bottom: w.inset().bottom }, q.inset());
    frameNow(ctx, s45Region(ctx, i), i);
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r2' });
    ctx.say(E45_SAY[g] || E45_SAY.r2, 'sin 45° = 1/√2 ≈ 0.707.');
    await ctx.play(w.reveal('r2'));
    await ctx.play(AnimGroup([flashSeg(P.C, P.B, K.gold), flashSeg(P.A, P.B, K.peri)]));
    await ctx.play(q.add(`\\sin ${D45} = \\frac{${col(K.gold, '1')}}{${col(K.peri, '\\sqrt{2}')}} \\approx \\frac{${col(K.gold, '1')}}{${col(K.peri, '1.414')}} \\approx 0.707`, { id: 's45' }).anim);
    await ctx.play(q.add(`\\cos ${D45} = \\frac{${col(K.lav, '1')}}{${col(K.peri, '\\sqrt{2}')}} \\approx 0.707`, { id: 'c45' }).anim);
  });

  function s30Triangle(ctx) {
    const P = FIG.S30;
    const T = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, { size: nameSize(ctx), sides: colored({ BC: '1', CA: '\\sqrt{3}', AB: '2' }) });
    T.mark('A', { color: K.teal, label: '30^\\circ', radius: 38 });
    T.mark('B', { color: K.pink, label: '60^\\circ', radius: ctx.narrow ? 20 : 28 });
    return T;
  }
  beat('exact-30', {
    learn: 'In the 30°-60° right triangle the sides are 1, $\\sqrt{3}$ and 2. The leg 1 is opposite $30^\\circ$ and adjacent to ${60^\\circ}\\text{,}$ so $\\sin 30^\\circ$ and $\\cos 60^\\circ$ are both $\\frac{1}{2}$.',
    teach: 'Watch the two lines become one.',
    ask: 'What are sin 30° and cos 60°?',
    answer: 'Both 1/2: in the 30°-60° right triangle with sides 1, √3 and 2, the leg 1 is opposite the 30° angle and adjacent to the 60° angle, and the hypotenuse is 2.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.eq.clear(), S.T.hide()]));
    S.opts = null;
    S.T = s30Triangle(ctx);
    const q = S.eq, P = FIG.S30;
    await ctx.play(frame(ctx, s30Region(ctx, q.inset()), q.inset(), 0.6));
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), S.T.mark('B').show()]));
    await ctx.play(AnimGroup([flashSeg(P.C, P.B, K.gold), flashSeg(P.A, P.B, K.peri)]));
    await ctx.play(q.add(`\\sin ${D30} = \\frac{${col(K.gold, '1')}}{${col(K.peri, '2')}}`, { id: 's30' }).anim);
    await ctx.play(q.add(`\\cos ${D60} = \\frac{${col(K.gold, '1')}}{${col(K.peri, '2')}}`, { id: 'c60' }).anim);
    await ctx.play(q.merge(['s30', 'c60'], `\\sin ${D30} = \\cos ${D60} = \\frac{${col(K.gold, '1')}}{${col(K.peri, '2')}}`, { id: 'e30', runTime: 1.3 }));
  });

  beat('exact-60', {
    learn: 'The leg $\\sqrt{3}$ is opposite $60^\\circ$ and adjacent to ${30^\\circ}\\text{,}$ so $\\sin 60^\\circ$ and $\\cos 30^\\circ$ are both $\\frac{\\sqrt{3}}{2}\\text{,}$ about 0.866.',
    teach: 'Watch the two lines become one again.',
    ask: 'What are sin 60° and cos 30°?',
    answer: 'Both √3/2, about 0.866: the leg √3 is opposite the 60° angle and adjacent to the 30° angle, and the hypotenuse is 2.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, P = FIG.S30;
    await ctx.play(S.T.mark('B').flash());
    await ctx.play(AnimGroup([flashSeg(P.A, P.C, K.lav), flashSeg(P.A, P.B, K.peri)]));
    await ctx.play(q.add(`\\sin ${D60} = \\frac{${col(K.lav, '\\sqrt{3}')}}{${col(K.peri, '2')}}`, { id: 's60' }).anim);
    await ctx.play(q.add(`\\cos ${D30} = \\frac{${col(K.lav, '\\sqrt{3}')}}{${col(K.peri, '2')}}`, { id: 'c30' }).anim);
    await ctx.play(q.merge(['s60', 'c30'], `\\sin ${D60} = \\cos ${D30} = \\frac{${col(K.lav, '\\sqrt{3}')}}{${col(K.peri, '2')}}`, { id: 'e60', runTime: 1.3 }));
    await ctx.play(q.add('\\approx 0.866', { id: 'e60b' }).anim);
  });

  // ---------------------------------------------------------------- turn the string: the angle changes
  const turnTrack = () => CH11.onCircle(TURN.A, TURN.r, { from: TURN.from, to: TURN.to, snapDeg: 1 });
  const tP = () => FIG.turnAt(S.th);
  const tB = () => tP().B, tC = () => tP().C;
  const turnRegion = (ctx, i) => FIG.union(TURN.box, S.T.region(0.4, { insets: i }));
  function turnTriangle(ctx) {
    const T = CH11.right(ctx.scene, { A: TURN.A, B: tB, C: tC }, { size: nameSize(ctx), sides: colored({ AB: '500\\text{ ft}' }) });
    T.mark('A', { color: K.teal, radius: 40 });
    return T;
  }
  const ANG_DONE = ['As $\\measuredangle A$ grows, the sine grows and the cosine shrinks. Both stay below 1: a leg is always shorter than the hypotenuse.', 'Sine grows; cosine shrinks.'];
  beat('drag-angle', {
    learn: 'Now turn the string. Drag the white dot at the kite to three angles, one under 20° and one over 70°, and watch $\\sin A$ and $\\cos A$.',
    teach: 'Drag the white dot at the kite to 3 angles.',
    ask: 'As ∡A grows, what happens to sin A and cos A?',
    answer: 'The sine grows and the cosine shrinks; both stay between 0 and 1, because a leg is always shorter than the hypotenuse.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = null;
    ctx.say();
    const n = 3;
    S.th = TURN.start;
    S.T = turnTriangle(ctx);
    S.kiteT = kiteMobs(tB, ctx.narrow ? 0.8 : 0.7);
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'deg', tex: '\\measuredangle A', value: () => S.th, dp: 0, unit: '°', color: K.teal },
      { id: 'sin', tex: '\\sin A', value: () => FIG.sin(S.th), dp: 3, fixed: true },
      { id: 'cos', tex: '\\cos A', value: () => FIG.cos(S.th), dp: 3, fixed: true },
    ], { size: ctx.narrow ? 17 : 20 }));
    const seen = (ctx.store.angles = ctx.store.angles || []);
    const missing = () => [seen.some((d) => d < 20) ? null : 'one under 20°', seen.some((d) => d > 70) ? null : 'one over 70°'].filter(Boolean);
    const done = () => seen.length >= n && missing().length === 0;
    const count = () => (seen.length >= n && !done() ? `angles: ${n} of ${n}, now try ${missing().join(' and ')}` : `angles: ${Math.min(n, seen.length)} of ${n}`);
    S.counter = Text(count(), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    frameNow(ctx, turnRegion(ctx, i), i);
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), FadeIn(S.kiteT, { runTime: 0.4 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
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
    learn: 'Other angles come from a table or a calculator. At $35^\\circ$ the sine is 0.574 and the cosine 0.819, the kite’s two ratios; the tangent is 0.700.',
    teach: 'Watch the table scroll to 35°.',
    ask: 'How do we find the sine and cosine of an angle like 35°?',
    answer: 'From a table (or a calculator), rounded to three places: sin 35° ≈ 0.574, cos 35° ≈ 0.819, tan 35° ≈ 0.700. The sine and cosine are the two ratios the kite kept at every string length.',
  }, async (ctx) => {
    ctx.say();
    const tb = (S.table = tableOf(ctx));
    S.T.mark('A', { label: (m) => `${Math.round(m)}^\\circ` });
    const i = tb.inset();
    await ctx.play(AnimGroup([endDrag(), tb.show(), frame(ctx, turnRegion(ctx, i), i, 0.8)]));
    await ctx.play(AnimGroup([E.tween(S, { th: 35 }, { runTime: 1.2 }), tb.scrollTo(35, { runTime: 1.2 })]));
    await ctx.play(tb.highlight(35));
  });

  // ================================================================== the table backward
  beat('backward', {
    learn: 'The table also runs backward. If $\\sin A = 0.755$, look down the sine column for 0.755: it is in the row for 49°.',
    teach: 'Watch the sine column find 0.755.',
    ask: 'How do we find an angle when we know its sine?',
    answer: 'Look down the sine column for the value (or the closest one) and read the angle in the same row: sin A = 0.755 gives ∡A ≈ 49°.',
  }, async (ctx) => {
    ctx.say();
    const tb = S.table, q = (S.eq = eqsBeside(ctx));
    const i = ins(q.inset(), tb.inset());
    tb.unhighlight();
    await ctx.play(frame(ctx, turnRegion(ctx, i), i, 0.6));
    await ctx.play(q.add('\\sin A = 0.755', { id: 'b' }).anim);
    await ctx.play(AnimGroup([E.tween(S, { th: 49 }, { runTime: 1.2 }), tb.scrollTo(49, { runTime: 1.2 })]));
    await ctx.play(tb.highlight(49, { kind: 'sin' }));
    await ctx.play(q.add(`\\measuredangle ${tA} \\approx 49^\\circ`, { id: 'b2' }).anim);
    await ctx.play(S.T.mark('A').flash());
  });

  const BACK_OPTS = [{ id: 'a22', text: '22°' }, { id: 'a43', text: '43°' }, { id: 'a68', text: '68°' }];
  const BACK_SAY = {
    a22: 'About 22°: in the cosine column, 0.927 is in the row for 22°. A cosine near 1 belongs to a small angle.',
    a68: '0.927 is $\\sin 68^\\circ$, in the sine column. In the cosine column 0.927 is at 22°: a cosine near 1 means a small angle.',
    a43: '43° is too big: at $35^\\circ$ the cosine was already down to 0.819. 0.927 is closer to 1, so the angle is smaller: 22°.',
  };
  beat('backward-guess', {
    learn: 'Now you: if $\\cos A = 0.927$, about how big is $\\measuredangle A$? Think of how the cosine changed as the string turned.',
    teach: 'Tap 22°, 43° or 68° below.',
    ask: 'If cos A = 0.927, about how big is ∡A?',
    answer: 'About 22°: in the cosine column, 0.927 is in the row for 22°. A cosine close to 1 belongs to a small angle (0.927 is the sine of 68°, not its cosine).',
  }, async (ctx) => {
    ctx.say();
    const tb = S.table;
    S.T.mark('A', { label: '?' });
    await ctx.play(AnimGroup([S.eq.clear(), tb.hide(), E.tween(S, { th: 35 }, { runTime: 0.8 })]));
    S.eq = S.table = null;
    const q = (S.eq = eqsOf(ctx));
    const w = (S.opts = options(ctx, BACK_OPTS, { layout: 'row' }));
    let i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(frame(ctx, turnRegion(ctx, i), i, 0.6));
    await ctx.play(q.add('\\cos A = 0.927', { id: 'g' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a22' });
    ctx.say(BACK_SAY[g] || BACK_SAY.a22, 'About 22°.');
    await ctx.play(w.reveal('a22'));
    // the check: the cosine column at 22°, and the triangle turned to 22°
    const t2 = (S.table = tableOf(ctx));
    await ctx.play(q.clear());
    S.eq = null;
    i = ins(t2.inset(), { bottom: w.inset().bottom });
    S.T.mark('A', { label: (m) => `${Math.round(m)}^\\circ` });
    await ctx.play(AnimGroup([t2.show(), frame(ctx, turnRegion(ctx, i), i, 0.6)]));
    await ctx.play(AnimGroup([E.tween(S, { th: 22 }, { runTime: 1.2 }), t2.scrollTo(22, { runTime: 1.2 })]));
    await ctx.play(t2.highlight(22, { kind: 'cos' }));
  });

  // ================================================================== choosing the ratio: the totem pole
  const totemRegion = (ctx, i) => FIG.union(TOTEM.box, S.T.region(0.5, { insets: i }));
  function totemScene() {
    const g = { stroke: K.muted, width: 1.5, z: 3 };
    const pole = new PathMob(TOTEM.outline, Object.assign({ closed: true }, gray));
    const faces = TOTEM.faces.flatMap((f) => [
      new E.Dot(f.eyes[0], { r: 3, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 3 }),
      new E.Dot(f.eyes[1], { r: 3, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 3 }),
      new PathMob(f.mouth, g), new PathMob(f.band, g)]);
    const wings = new PathMob(TOTEM.wings, Object.assign({ closed: true }, gray));
    const eye = new E.Dot(TOTEM.A, { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 7 });
    return { ground: groundLine(TOTEM.box[0], TOTEM.box[2]), pole, faces, wings, eye };
  }
  const WHICH_OPTS = [{ id: 'sin', text: 'sine' }, { id: 'cos', text: 'cosine' }, { id: 'tan', text: 'tangent' }];
  const WHICH_SAY = {
    tan: 'Tangent: the height is opposite the angle, the 100 feet is adjacent, and the hypotenuse isn’t needed at all.',
    sin: 'The sine needs the hypotenuse, the line of sight, which we don’t know. The height and the 100 feet are both legs: tangent.',
    cos: 'The cosine needs the hypotenuse, which we don’t know. The height and the 100 feet are both legs: tangent.',
  };
  beat('which-ratio', {
    learn: 'From a point 100 feet from a totem pole’s base, the line of sight to its top rises at $39^\\circ$. Which ratio finds the pole’s height?',
    teach: 'Tap sine, cosine or tangent below.',
    ask: 'From 100 feet away, the line of sight to a totem pole’s top rises at 39°. Which ratio finds its height?',
    answer: 'The tangent: the height is the leg opposite the 39° angle and the 100 feet is the leg adjacent to it; the hypotenuse is neither known nor wanted.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.table = S.opts = S.kiteT = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: TOTEM.A, B: TOTEM.B, C: TOTEM.C }, { names: false, size: nameSize(ctx), sides: Object.assign(colored({ CA: '100\\text{ ft}' }), { BC: { color: K.gold, label: '?', labelSide: -1 } }) });
    S.T.mark('A', { color: K.teal, label: '39^\\circ', radius: ctx.narrow ? 40 : 56 });
    const w = (S.opts = options(ctx, WHICH_OPTS, { layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, totemRegion(ctx, i), i);
    const sc = (S.scene = totemScene());
    await ctx.play(AnimGroup([Create(sc.ground, { runTime: 0.6 }), Create(sc.pole, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([LaggedStart(sc.faces.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.15 }), Create(sc.wings, { runTime: 0.6 }), FadeIn(sc.eye, { runTime: 0.4 })]));
    await ctx.play(S.T.show());
    await ctx.play(S.T.mark('A').show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tan' });
    ctx.say(WHICH_SAY[g] || WHICH_SAY.tan, 'Use the tangent.');
    await ctx.play(w.reveal('tan'));
    await ctx.play(AnimGroup([flashSeg(TOTEM.C, TOTEM.B, K.gold), flashSeg(TOTEM.A, TOTEM.C, K.lav)]));
  });

  beat('totem-solve', {
    learn: 'The height $h$ is opposite $39^\\circ$ and the 100 feet is adjacent: $\\tan 39^\\circ = \\frac{h}{100}$. Multiply both sides by 100: $h = 100 \\tan 39^\\circ$.',
    teach: 'Watch 100 leave the fraction bar.',
    ask: 'How do we get h by itself in tan 39° = h/100?',
    answer: 'Multiply both sides by 100: h = 100 · tan 39°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsBeside(ctx));
    const i = q.inset();
    await ctx.play(AnimGroup([frame(ctx, totemRegion(ctx, i), i, 0.6), relabel(S.T.side('BC'), 'h', K.gold)]));
    await ctx.play(q.add(`\\tan ${D39} = \\frac{${Gh}}{${col(K.lav, '100')}}`, { id: 't' }).anim);
    await ctx.play(q.replace('t', `${Gh} = ${col(K.lav, '100')} \\tan ${D39}`, { runTime: 1.4 }));
  });

  beat('totem-value', {
    learn: 'The table gives $\\tan 39^\\circ$ as 0.810. So $h$ is about $100 \\cdot 0.810$, which is 81: the pole is about 81 feet tall.',
    teach: 'Watch 0.810 fly in from the table.',
    ask: 'How tall is the totem pole?',
    answer: 'tan 39° ≈ 0.810 (from the table), so h ≈ 100 · 0.810 = 81: about 81 feet.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, tb = (S.table = tableOf(ctx));
    const i = ins(q.inset(), tb.inset());
    await ctx.play(AnimGroup([tb.show(), frame(ctx, totemRegion(ctx, i), i, 0.6)]));
    await ctx.play(tb.scrollTo(39, { runTime: 1 }));
    await ctx.play(tb.highlight(39, { kind: 'tan' }));
    await ctx.play(q.replace('t', `${Gh} \\approx ${col(K.lav, '100')} \\cdot 0.810`, { extra: [tb.cell('tan', 39)], key: [[`\\tan ${D39}`, null]], runTime: 1.4 }));
    await ctx.play(q.add('= 81', { id: 't2' }).anim);
    await ctx.play(relabel(S.T.side('BC'), '\\approx 81\\text{ ft}', K.gold));
    await ctx.play(frame(ctx, totemRegion(ctx, i), i, 0.4));
  });

  // ================================================================== your turn: the crow
  // on a phone the crow's frame is tighter, so the wide, low figure uses the stage's full width
  const crowRegion = (ctx, i) => (ctx.narrow
    ? FIG.union(CROW.tight, S.T.region(0.15, { insets: i }))
    : FIG.union(CROW.box, S.T.region(0.5, { insets: i })));
  // the values at 20° the crow problem needs: the table at the right on a laptop, one gray line on top on a phone
  const AT20 = 'At 20°: sin 0.342, cos 0.940, tan 0.364';
  const at20Ins = (ctx) => ({ top: Math.round(34 * ctx.uiScale) });
  const crowIns = (ctx) => (S.table ? S.table.inset() : S.at20 ? at20Ins(ctx) : {});
  function crowScene() {
    const trunk = CROW.trunk.map((l) => new PathMob(l, gray));
    const branch = new PathMob(CROW.branch, gray), twig = new PathMob(CROW.twig, gray);
    return { ground: groundLine(CROW.box[0], CROW.box[2]), trunk, branch, twig };
  }
  // the crow follows S.cp, from the branch to the ground along the flight
  function crowMobs() {
    const at = () => FIG.lerpP(CROW.B, CROW.A, S.cp);
    const mk = (key, closed) => {
      const m = new PathMob(FIG.bird(at(), 0.9, 1)[key], Object.assign({ closed }, gray, { z: 8 }));
      m.addUpdater((mm) => { mm.pts = FIG.bird(at(), 0.9, 1)[key]; });
      return m;
    };
    return [mk('body', true), mk('wing', false), mk('beak', false)];
  }
  const YT_OPTS = [{ id: 'f9', text: 'about 9 ft' }, { id: 'f69', text: 'about 69 ft' }, { id: 'f73', text: 'about 73 ft' }];
  const YT_SAY = {
    f73: 'Yes, about 73 feet. The 25 feet is opposite the angle and the flight is the hypotenuse: $\\sin 20^\\circ$ = 25 ÷ flight.',
    f9: '9 feet multiplies 25 by $\\sin 20^\\circ$, which makes the flight shorter than the branch is high. The flight is the hypotenuse: about 73 feet.',
    f69: '69 feet is the ground the crow passes over, from the tangent. The flight is the hypotenuse: $25 \\div \\sin 20^\\circ$, about 73 feet.',
  };
  beat('your-turn', {
    learn: 'Your turn. A crow on a branch 25 feet up swoops in a straight line down to its food, at $20^\\circ$ to the ground. How long is its flight?',
    teach: 'Tap about 9 ft, 69 ft or 73 ft below.',
    ask: 'A crow on a branch 25 feet up swoops in a straight line to food on the ground, at 20° to the ground. How long is its flight?',
    answer: 'About 73 feet: the 25 feet is the leg opposite the 20° angle and the flight is the hypotenuse, so sin 20° = 25/x and x = 25 ÷ 0.342 ≈ 73.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.table = S.scene = S.at20 = null;
    ctx.say();
    S.T = CH11.right(ctx.scene, { A: CROW.A, B: CROW.B, C: CROW.C }, {
      names: false, size: nameSize(ctx),
      sides: { BC: { color: K.gold, label: '25\\text{ ft}' }, CA: { color: K.lav }, AB: { color: K.peri, label: '?', dash: [6, 5] } },
    });
    S.T.mark('A', { color: K.teal, label: '20^\\circ', radius: ctx.narrow ? 44 : 60 });
    const w = (S.opts = options(ctx, YT_OPTS, { layout: ctx.narrow ? 'column' : 'row', markWrong: true }));
    // the 20° row of the table, scrolled to but not framed: it gives the ratios, not the answer
    let vals;
    if (ctx.narrow) {
      S.at20 = Text(AT20, { space: 'hud', at: [midX(ctx), ctx.insets.top + 16 * ctx.uiScale], size: 14, color: K.muted, z: 30 });
      vals = FadeIn(S.at20, { runTime: 0.5 });
    } else {
      const tb = (S.table = tableOf(ctx));
      vals = Succession([tb.scrollTo(20, { runTime: 0 }), tb.show()]);
    }
    const i = ins({ bottom: w.inset().bottom }, crowIns(ctx));
    frameNow(ctx, crowRegion(ctx, i), i);
    const sc = (S.scene = crowScene());
    S.cp = 0;
    S.crow = crowMobs();
    await ctx.play(AnimGroup([Create(sc.ground, { runTime: 0.6 }), LaggedStart([...sc.trunk, sc.branch, sc.twig].map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(FadeIn(S.crow, { runTime: 0.4 }));
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), E.tween(S, { cp: 1 }, { runTime: 1.6 })]));
    await ctx.play(vals);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'f73' });
    ctx.say(YT_SAY[g] || YT_SAY.f73, 'The flight is about 73 ft.');
    await ctx.play(w.reveal('f73'));
    // the side the answer is about; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([flashSeg(CROW.B, CROW.A, K.peri), Indicate(S.T.side('AB').label, { scale: 1.5, runTime: 1.2 })]));
    await ctx.wait(1.5);
  });

  beat('your-turn-why', {
    learn: 'Why not 9? The flight is the hypotenuse, the longest side, so it must be longer than the 25-foot leg. 9 feet wouldn’t reach the branch.',
    teach: 'Compare the 9 ft bar with the 25 ft leg.',
    ask: 'Why can’t the flight be about 9 feet?',
    answer: 'The flight is the hypotenuse, the side across from the right angle and the longest side, so it is longer than the 25-foot leg; 9 feet would not even reach the branch.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    // on a phone the bar stands farther along the ground with its label under the ground line, clear of the flight, the
    // right-angle mark and the 20° label
    const x = ctx.narrow ? 4.5 : 2.4, y1 = CROW.nine;
    S.nine = [new PathMob([[x, 0], [x, y1]], { stroke: K.muted, width: 4, z: 6 }),
      ctx.narrow
        ? Text('9 ft', { at: [x, 0], size: 13, color: K.muted, z: 6, dy: 11 * ctx.uiScale })
        : Text('9 ft', { at: [x, y1], size: 15, color: K.muted, z: 6, dy: -12 * ctx.uiScale })];
    const i = crowIns(ctx);
    await ctx.play(frame(ctx, crowRegion(ctx, i), i, 0.5));
    await ctx.play(AnimGroup([Create(S.nine[0], { runTime: 0.6 }), FadeIn(S.nine[1], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([flashSeg(CROW.C, CROW.B, K.gold), Indicate(S.T.side('BC').label, { scale: 1.4, runTime: 1 })]));
    await ctx.play(flashSeg(CROW.B, CROW.A, K.peri));
  });

  beat('your-turn-solve', {
    learn: 'Call the flight $x$: $\\sin 20^\\circ = \\frac{25}{x}$. Multiply both sides by $x$ and divide both by $\\sin 20^\\circ$: $x = 25 \\div \\sin 20^\\circ$.',
    teach: 'Watch x leave the fraction bar.',
    ask: 'How do we get x by itself in sin 20° = 25/x?',
    answer: 'Multiply both sides by x (x · sin 20° = 25), then divide both by sin 20°: x = 25/sin 20°.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsBeside(ctx));
    const i = ins(q.inset(), crowIns(ctx));
    await ctx.play(AnimGroup([fadeAll(S.nine, 0.4), frame(ctx, crowRegion(ctx, i), i, 0.6), relabel(S.T.side('AB'), 'x', K.peri)]));
    S.nine = null;
    await ctx.play(q.add(`\\sin ${D20} = \\frac{${col(K.gold, '25')}}{${Px}}`, { id: 'y' }).anim);
    await ctx.play(q.replace('y', `${Px} = \\frac{${col(K.gold, '25')}}{\\sin ${D20}}`, { runTime: 1.4 }));
  });

  beat('your-turn-divide', {
    learn: 'The table gives $\\sin 20^\\circ$ as 0.342. So $x$ is $25 \\div 0.342$, about 73: the crow flies about 73 feet.',
    teach: 'Watch 0.342 fly in from the table.',
    ask: 'How long is the crow’s flight?',
    answer: 'sin 20° ≈ 0.342 (from the table), so x = 25 ÷ 0.342 ≈ 73: about 73 feet.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, fresh = !S.table;
    const tb = S.table || (S.table = tableOf(ctx));
    const i = ins(q.inset(), tb.inset());
    // on a phone the table takes the gray line's place
    const anims = [frame(ctx, crowRegion(ctx, i), i, 0.6)];
    if (fresh) anims.push(fadeAll([S.at20], 0.4), Succession([tb.scrollTo(20, { runTime: 0 }), tb.show()]));
    await ctx.play(AnimGroup(anims));
    S.at20 = null;
    await ctx.play(tb.highlight(20, { kind: 'sin' }));
    await ctx.play(q.replace('y', `${Px} \\approx \\frac{${col(K.gold, '25')}}{0.342}`, { extra: [tb.cell('sin', 20)], key: [[`\\sin ${D20}`, null]], runTime: 1.4 }));
    await ctx.play(q.add('\\approx 73', { id: 'y2' }).anim);
    await ctx.play(relabel(S.T.side('AB'), '\\approx 73\\text{ ft}', K.peri));
  });

  // ================================================================== the hook resolved
  const BACK_KITE = {
    k290: 'About 290 feet: 287, using the table’s sine. The kite flies a little more than half as high as its string is long.',
    k410: '410 feet is how far the kite is across the ground, not how high. The height is opposite $35^\\circ$: 287 feet.',
    k500: '500 feet is the string itself, the hypotenuse. The height is a leg, so it is shorter: 287 feet.',
  };
  beat('resolve', {
    learn: 'Back to the kite. Its height $h$ is opposite $35^\\circ$ and the string is the hypotenuse: $\\sin 35^\\circ = \\frac{h}{500}\\text{,}$ so $h = 500 \\sin 35^\\circ$, and $\\sin 35^\\circ$ is 0.574 (the kite’s ratio).',
    teach: 'Watch 500 leave the fraction bar.',
    ask: 'How high is the kite? How did your guess compare?',
    answer: 'sin 35° = h/500, so h = 500 · sin 35° ≈ 500 · 0.574 = 287 feet.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.scene = S.crow = S.table = S.at20 = null;
    ctx.say();
    S.L = KITE.L;
    const q = (S.eq = eqsOf(ctx));
    const w = (S.opts = options(ctx, H_OPTS, { layout: ctx.narrow ? 'column' : 'row' }));
    w.setDraft(S.hGuess); w.lock();
    S.T = kiteTriangle(ctx, { BC: 'h', AB: '500\\text{ ft}' });
    S.T.mark('A', { color: K.teal, label: '35^\\circ', radius: 40 });
    const k = (S.ks = kiteScene(ctx));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    frameNow(ctx, kiteRegion(ctx, i), i);
    await ctx.play(AnimGroup([Create(k.ground, { runTime: 0.5 }), FadeIn([...k.flier, k.reel, ...k.kite], { runTime: 0.5 }), S.T.show()]));
    await ctx.play(S.T.mark('A').show());
    await ctx.play(q.add(`\\sin ${D35} = \\frac{${Gh}}{${col(K.peri, '500')}}`, { id: 'z' }).anim);
    await ctx.play(q.replace('z', `${Gh} = ${col(K.peri, '500')} \\sin ${D35}`, { runTime: 1.4 }));
    await ctx.play(q.add(`\\approx ${col(K.peri, '500')} \\cdot 0.574 = 287`, { id: 'z2' }).anim);
    await ctx.play(relabel(S.T.side('BC'), '\\approx 287\\text{ ft}', K.gold));
    await ctx.play(w.show());
    ctx.say(BACK_KITE[S.hGuess] || BACK_KITE.k290, 'The kite is about 287 ft high.');
    await ctx.play(w.reveal('k290'));
  });

  beat('resolve-cos', {
    learn: 'The cosine finds the ground distance $d$, adjacent to $35^\\circ$: $d = 500 \\cdot 0.819$, about 410 feet. The kite is farther across than up.',
    teach: 'Watch 500 leave the fraction bar.',
    ask: 'How far across the ground is the kite from the flier?',
    answer: 'cos 35° = d/500, so d = 500 · cos 35° ≈ 500 · 0.819 ≈ 410 feet: the ground leg is adjacent to the 35° angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = S.eq;
    await ctx.play(AnimGroup([q.clear(), relabel(S.T.side('CA'), 'd', K.lav)]));
    await ctx.play(frame(ctx, kiteRegion(ctx, q.inset()), q.inset(), 0.5));
    await ctx.play(q.add(`\\cos ${D35} = \\frac{${Ld}}{${col(K.peri, '500')}}`, { id: 'd' }).anim);
    await ctx.play(q.replace('d', `${Ld} = ${col(K.peri, '500')} \\cos ${D35}`, { runTime: 1.4 }));
    await ctx.play(q.add(`\\approx ${col(K.peri, '500')} \\cdot 0.819 \\approx 410`, { id: 'd2' }).anim);
    await ctx.play(relabel(S.T.side('CA'), '\\approx 410\\text{ ft}', K.lav));
  });

  // ================================================================== the three ratios, takeaway and teaser
  beat('three-ratios', {
    learn: 'Sine, cosine and tangent are the *trigonometric ratios*. Pick the one that links the side you know with the side you want.',
    teach: 'Read the three ratios.',
    ask: 'What are the three trigonometric ratios, and how do we choose one?',
    answer: 'sin A = opposite/hypotenuse, cos A = adjacent/hypotenuse, tan A = opposite/adjacent. Choose the one whose two sides are the side you know and the side you want.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.ks = null;
    ctx.say();
    S.T = roleTriangle(ctx);
    S.roles = S.T.roles('A', { size: ctx.narrow ? 15 : 17 });
    const q = (S.eq = eqsOf(ctx, { size: ctx.narrow ? 18 : 22 }));
    const t = (s) => `\\text{${s}}`;
    const r1 = q.add(`\\sin A = \\frac{${t('opposite')}}{${t('hypotenuse')}}`, { id: 'r1' });
    const i = q.inset();
    frameNow(ctx, roleRegion(ctx, i), i);
    await ctx.play(S.T.show());
    await ctx.play(AnimGroup([S.T.mark('A').show(), S.roles.show(), r1.anim]));
    await ctx.play(q.add(`\\cos A = \\frac{${t('adjacent')}}{${t('hypotenuse')}}`, { id: 'r2' }).anim);
    await ctx.play(q.add(`\\tan A = \\frac{${t('opposite')}}{${t('adjacent')}}`, { id: 'r3' }).anim);
  });

  const KEEP = [
    'In a right triangle, $\\sin A$ = opposite leg ÷ hypotenuse and $\\cos A$ = adjacent leg ÷ hypotenuse.',
    'Each depends only on the angle; $\\sin A = \\cos B$ for the two acute angles.',
    'Choose the ratio whose two sides are the one you know and the one you want.',
  ];
  beat('takeaway', {
    learn: 'Keep this: the sine and cosine compare a leg with the hypotenuse. With the tangent, they turn one side and an angle into any other side.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'sin A = opposite ÷ hypotenuse and cos A = adjacent ÷ hypotenuse; each depends only on the angle, and sin A = cos B for the two acute angles; choose the ratio whose two sides are the one you know and the one you want.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = S.eq = S.roles = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.7 }));
  });

  beat('teaser', {
    learn: 'Next: army ants that lose their trail can march in a circle for hours. What exactly makes a path a circle?',
    teach: 'Next chapter: circles.',
    ask: 'Army ants that lose their trail can march round and round in a ring. What makes a path a circle?',
    answer: 'An open question for the next chapter: every point of a circle is the same distance from its center.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.keep = null;
    ctx.say();
    frameNow(ctx, ANTS.box);
    S.as = 0;
    const ants = [];
    for (let k = 0; k < ANTS.n; k++) {
      const where = (off) => { const a = ANTS.at(S.as - k * ANTS.gap); return [a.p[0] + off * Math.cos(a.h), a.p[1] + off * Math.sin(a.h)]; };
      const body = new E.Dot(where(0), { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 5 });
      body.addUpdater((m) => { m.p = where(0); });
      const head = new E.Dot(where(0.16), { r: 2.5, style: { fill: K.muted, stroke: 'none' }, z: 5 });
      head.addUpdater((m) => { m.p = where(0.16); });
      ants.push(body, head);
    }
    // the ants still behind the trail's start wait off the left edge of the stage
    S.ants = ants;
    await ctx.play(FadeIn(ants, { runTime: 0.3 }));
    await ctx.play(E.tween(S, { as: ANTS.lineLen + ANTS.n * ANTS.gap + 7 }, { runTime: 6 }));
  });

  root.LESSON = {
    title: 'The Sine and Cosine Ratios', beats,
    tint: [['35^\\circ', K.teal, 'tex'], ['39^\\circ', K.teal, 'tex'], ['20^\\circ', K.teal, 'tex'], ['45^\\circ', K.teal, 'tex'], ['30^\\circ', K.teal, 'tex'],
      ['60^\\circ', K.pink, 'tex'], ['\\angle A', K.teal, 'tex'], ['\\measuredangle A', K.teal, 'tex'], ['\\angle B', K.pink, 'tex'],
      ['BC', K.gold, 'tex'], ['AC', K.lav, 'tex'], ['AB', K.peri, 'tex'], ['h', K.gold, 'tex'], ['d', K.lav, 'tex'], ['x', K.peri, 'tex'],
      ['500 feet', K.peri, 'text'], ['25 feet', K.gold, 'text'], ['100 feet', K.lav, 'text']],
  };
})(window);
