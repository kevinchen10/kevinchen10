// "The Pythagorean Theorem Revisited": the opening quote, then the beats, written for someone meeting the proof for the
// first time: every triangle, side and piece is on screen before it is named or asked about, one idea per beat, and a
// reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from
// them. S holds what later beats reuse; the first real beat (oldest-book) resets it, so replaying the beats up to any step
// rebuilds the same picture.
// Colors (one per length, for the whole lesson): leg a gold, leg b lavender, hypotenuse c periwinkle ("violet"), projection
// x teal, projection y pink; the altitude h, corner letters, k and right-angle marks white; the old page, the ghost of the
// area proof, the clay tablet and notes gray. The learner's guess is yellow and the truth blue; green and red only mean
// right and wrong. Captions take the colors of the lengths they name (tint), never more than three in one caption.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6, CH11 = root.CH11;
  const T345 = FIG.T345, GEN = FIG.GEN, YT = FIG.YT, PAGE = FIG.PAGE, GHOST = FIG.GHOST;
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
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const La = col(K.gold, 'a'), Lb = col(K.lav, 'b'), Lc = col(K.peri, 'c'), Lx = col(K.teal, 'x'), Ly = col(K.pink, 'y');
  // the numbers of the 3-4-5 triangle in their lengths' colors (equation lines only; captions keep numbers white)
  const N3 = col(K.gold, '3'), N4 = col(K.lav, '4'), N5 = col(K.peri, '5'), N18 = col(K.teal, '1.8'), N32 = col(K.pink, '3.2');
  // an instant step inside a Succession: fn runs when the Succession reaches it (and on an instant replay, in order)
  const step = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  // a corner's name, px screen pixels out from corner V along the outer bisector (away from corners P and Q)
  function vname(ctx, s, V, P, Q, px = 14) {
    const lab = tex(`\\mathrm{${s}}`, () => pt(V), { size: ctx.narrow ? 17 : 19, z: 16 });
    lab.addUpdater((m, sc) => {
      const v = pt(V), a = pt(P), b = pt(Q);
      const ua = unit(FIG.sub(a, v)), ub = unit(FIG.sub(b, v));
      let d = [-(ua[0] + ub[0]), -(ua[1] + ub[1])];
      const L = Math.hypot(d[0], d[1]);
      d = L < 1e-6 ? [-ua[1], ua[0]] : [d[0] / L, d[1] / L];
      const k = px * (sc.uiScale || 1);
      m.dx = d[0] * k; m.dy = -d[1] * k;
    });
    return lab;
  }
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  const eqsOf = (ctx, o = {}) => CH11.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 330 }, o));
  const card = (ctx, spec) => CH6.card(ctx, spec, { place: 'bottom' });
  // a gray counter for an explore, just above the subtitle band
  const counterAt = (ctx) => [midX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // color a side (a CH5.seg) and write its label
  function paint(segm, color, label) {
    return Succession([
      E.Transform(segm.line, { stroke: color }, { runTime: 0.5 }),
      step(() => segm.set({ color, label, labelColor: color })),
      Write(segm.label, { runTime: 0.5 }),
    ]);
  }
  // write a label onto a side that already has its color
  function relabel(segm, label, color) {
    return Succession([step(() => segm.set({ label, labelColor: color })), Write(segm.label, { runTime: 0.5 })]);
  }

  // ================================================================== the one triangle of the hook and the proof
  // While S.g < 1 it is the old page's small triangle growing to full size; while S.m < 1 the 3-4-5 triangle reshaping into
  // the general one; then C rides the half circle over AB (S.theta). Every frame keeps its right angle at C.
  const tri = () => (S.g < 1 ? FIG.grow(S.g) : S.m < 1 ? FIG.morph(S.m) : FIG.gen(S.theta));
  const Ap = () => tri().A, Bp = () => tri().B, Cp = () => tri().C;
  const Dp = () => FIG.foot(Cp(), Ap(), Bp());
  // measure the figure as it will stand: full size (FULL) or the general triangle at home (HOME), whatever is moving now
  const at = (st, fn) => { const o = { g: S.g, m: S.m, theta: S.theta }; Object.assign(S, st); try { return fn(); } finally { Object.assign(S, o); } };
  const FULL = { g: 1, m: 0 }, HOME = { g: 1, m: 1, theta: GEN.theta };
  const triRegion = (ctx, i) => at(FULL, () => FIG.union(T345.box, S.T.region(0.5, { insets: i })));
  const sqRegion = (ctx, i) => FIG.union(T345.sqBox, triRegion(ctx, i));
  const cutRegion = (ctx, i) => at(HOME, () => FIG.union(GEN.box, S.T.region(0.5, { insets: i })));
  function buildTri(ctx) {
    S.g = 0; S.m = 0; S.theta = GEN.theta;
    S.T = CH11.right(ctx.scene, { A: Ap, B: Bp, C: Cp }, { names: false, size: ctx.narrow ? 17 : 19 });
  }
  // the squares on the three sides; S.sqT[k] grows each one out from its side (0 = flat, 1 = whole)
  const SQC = { a: K.gold, b: K.lav, c: K.peri }, SQN = { a: '9', b: '16', c: '25' };
  const sqPts = (k) => {
    const P = tri(), t = S.sqT[k];
    return k === 'a' ? FIG.square(P.B, P.C, P.A, t) : k === 'b' ? FIG.square(P.C, P.A, P.B, t) : FIG.square(P.A, P.B, P.C, t);
  };
  function makeSquares(ctx) {
    S.sqT = { a: 0, b: 0, c: 0 }; S.sqM = {}; S.sqL = {};
    for (const k of ['a', 'b', 'c']) {
      const m = new PathMob(sqPts(k), { closed: true, stroke: SQC[k], width: 2, z: 3, style: { fill: SQC[k], fillOpacity: 0.2 } });
      m.addUpdater((mm) => { mm.pts = sqPts(k); });
      S.sqM[k] = m;
      S.sqL[k] = tex(SQN[k], FIG.center(T345.sq[k]), { color: SQC[k], size: ctx.narrow ? 18 : 22 });
    }
  }
  // the old page: a gray outline, columns of writing (dashed gray lines) and a small white copy of the triangle's squares
  function pageMobs() {
    const g = { stroke: K.muted, width: 2, z: 2 };
    return {
      outline: new PathMob(PAGE.rect, Object.assign({ closed: true }, g)),
      cols: PAGE.cols.map((c) => new PathMob(c, { stroke: K.muted, width: 2.5, dash: '5 7', z: 2 })),
      squares: ['a', 'b', 'c'].map((k) => new PathMob(T345.sq[k].map(FIG.pageMap), { closed: true, stroke: K.white, width: 1.5, z: 4 })),
    };
  }

  beat('oldest-book', {
    learn: 'The oldest Chinese math book we know, the Chou Pei, may date from about 1100 B.C. It uses right triangles to measure distances.',
    teach: 'Watch the old page draw on.',
    ask: 'What is the Chou Pei, and what does it use right triangles for?',
    answer: 'The oldest Chinese mathematics book known; it may date from about 1100 B.C. It uses right triangles to measure distances.',
  }, async (ctx) => {
    reset();
    S.narrow = ctx.narrow;
    ctx.say();
    frameNow(ctx, PAGE.box);
    S.page = pageMobs();
    buildTri(ctx);
    await ctx.play(Create(S.page.outline, { runTime: 1.2 }));
    await ctx.play(LaggedStart(S.page.cols.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
    await ctx.play(S.T.show({ runTime: 0.8 }));
    await ctx.play(LaggedStart(S.page.squares.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  beat('measuring', {
    learn: 'One of its figures proves the Pythagorean Theorem with the right triangle whose sides are 3, 4 and 5.',
    teach: 'Watch the 3-4-5 triangle grow.',
    ask: 'Which triangle does the old figure use?',
    answer: 'The right triangle with sides 3, 4 and 5: legs 3 and 4, hypotenuse 5.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.page.outline, S.page.cols, S.page.squares], 0.6));
    S.page = null;
    await ctx.play(AnimGroup([E.tween(S, { g: 1 }, { runTime: 1.8 }), frame(ctx, triRegion(ctx), {}, 1.8)]));
    const T = S.T;
    await ctx.play(paint(T.side('BC'), K.gold, '3'));
    await ctx.play(paint(T.side('CA'), K.lav, '4'));
    await ctx.play(paint(T.side('AB'), K.peri, '5'));
  });

  beat('squares-recall', {
    learn: 'Recall the Pythagorean Theorem: when a right triangle has legs $a$, $b$ and hypotenuse $c$, ${a^2 + b^2 = c^2}\\text{.}$ Here ${9 + 16 = 25}\\text{.}$',
    teach: 'Watch a square grow on each side.',
    ask: 'What does the Pythagorean Theorem say, and how does the 3-4-5 triangle show it?',
    answer: 'The squares of the two legs add up to the square of the hypotenuse: a² + b² = c². Here 3² + 4² = 9 + 16 = 25 = 5².',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    makeSquares(ctx);
    await ctx.play(frame(ctx, sqRegion(ctx, q.inset()), q.inset(), 1));
    // the side labels 3, 4, 5 would sit inside the squares, beside 9, 16, 25: they step aside while the squares show
    const sideLabs = ['BC', 'CA', 'AB'].map((s) => S.T.side(s).label);
    await ctx.play(AnimGroup([fadeAll(sideLabs, 0.4), LaggedStart(['a', 'b', 'c'].map((k) => AnimGroup([FadeIn(S.sqM[k], { runTime: 0.3 }), E.tween(S.sqT, { [k]: 1 }, { runTime: 0.9 })])), { lagRatio: 0.5 })]));
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => Write(S.sqL[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'l1' }).anim);
    await ctx.play(q.add(`${col(K.gold, '9')} + ${col(K.lav, '16')} = ${col(K.peri, '25')}`, { id: 'l2' }).anim);
  });

  // the ghost of the area proof: four gray copies in a square of side a + b, around a tilted hole, then slid into two rectangles
  function makeGhost(ctx) {
    const g = { stroke: K.muted, width: 1.5, z: 20 };
    const sz = ctx.narrow ? 16 : 19;
    S.gt = 0;
    const sq = [[0, 0], [7, 0], [7, 7], [0, 7]].map(FIG.ghost);
    S.gh = {
      box: new PathMob(sq, Object.assign({ closed: true, style: { fill: '#000000', fillOpacity: 0.85 } }, g)),
      tris: [0, 1, 2, 3].map((k) => {
        const m = new PathMob(FIG.ghostTri(k, 0), Object.assign({ closed: true, style: { fill: K.muted, fillOpacity: 0.3 } }, g, { z: 21 }));
        m.addUpdater((mm) => { mm.pts = FIG.ghostTri(k, S.gt); });
        return m;
      }),
      c2: tex(`${Lc}^2`, FIG.ghost([3.5, 3.5]), { size: sz, z: 22 }),
      a2: tex(`${La}^2`, FIG.ghost([1.5, 1.5]), { size: sz, z: 22 }),
      b2: tex(`${Lb}^2`, FIG.ghost([5, 5]), { size: sz, z: 22 }),
    };
  }
  const figList = () => flat([S.T.mobs, Object.values(S.sqM || {}), Object.values(S.sqL || {})]);
  beat('area-proofs', {
    learn: 'Earlier, we proved it with areas: four copies of the triangle fill a big square two ways, leaving $c^2$ or ${a^2 + b^2}$ uncovered.',
    teach: 'Watch the old area proof pass by.',
    ask: 'How did the earlier proof of the Pythagorean Theorem work?',
    answer: 'With areas: four copies of the right triangle fit in a square of side a + b two ways. One way leaves a square of area c² uncovered, the other leaves squares of areas a² and b², so c² = a² + b².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(E.Transform(figList(), { opacity: 0 }, { runTime: 0.6 }));
    makeGhost(ctx);
    const G = S.gh;
    await ctx.play(Create(G.box, { runTime: 0.8 }));
    await ctx.play(LaggedStart(G.tris.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(Write(G.c2, { runTime: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([FadeOut(G.c2, { runTime: 0.4 }), E.tween(S, { gt: 1 }, { runTime: 1.6 })]));
    await ctx.play(LaggedStart([Write(G.a2, { runTime: 0.5 }), Write(G.b2, { runTime: 0.5 })], { lagRatio: 0.4 }));
  });

  const HOOK_OPTS = [{ id: 'yes', text: 'Yes, for every right triangle' }, { id: 'no', text: 'No, only moving areas can' }, { id: 'only', text: 'Only for 3-4-5' }];
  beat('hook-question', {
    learn: 'A new tool: could similar triangles, instead of moving areas, prove ${a^2 + b^2 = c^2}\\text{?}$ Guess; we’ll check at the end.',
    teach: 'Tap one of the three answers below.',
    ask: 'Could similar triangles, instead of moving areas, prove the Pythagorean Theorem?',
    answer: 'Held until the end: yes, for every right triangle. The lesson builds that proof.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, G = S.gh;
    // the ghost of the area proof leaves and the squares come back
    await ctx.play(fadeAll([G.box, G.tris, G.a2, G.b2], 0.6));
    S.gh = null;
    await ctx.play(E.Transform(figList(), { opacity: 1 }, { runTime: 0.6 }));
    const w = (S.opts = options(ctx, HOOK_OPTS));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, sqRegion(ctx, i), i, 0.6), w.show()]));
    S.hookGuess = await ctx.ask(w, { default: 'yes' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  beat('need', {
    learn: 'Without moving areas, a square like $3^2$ is just a length times itself, ${3 \\cdot 3}\\text{.}$ We need a fact about lengths alone that gives a leg times itself.',
    teach: 'Read the gray question.',
    ask: 'Without moving areas, what kind of fact do we need?',
    answer: 'A fact about lengths alone (a proportion) that produces a leg times itself, such as 3 · 3.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([S.opts.hide(), E.tween(S.sqT, { a: 0, b: 0, c: 0 }, { runTime: 0.8 }), fadeAll([Object.values(S.sqM), Object.values(S.sqL)], 0.8), q.remove('l2')]));
    S.opts = null; S.sqM = null; S.sqL = null;
    await ctx.play(frame(ctx, triRegion(ctx, q.inset()), q.inset(), 0.8));
    // the side lengths come back now that the squares are gone
    const T = S.T;
    await ctx.play(LaggedStart([relabel(T.side('BC'), '3', K.gold), relabel(T.side('CA'), '4', K.lav), relabel(T.side('AB'), '5', K.peri)], { lagRatio: 0.3 }));
    await ctx.play(q.note('\\text{without moving areas?}', { id: 'n0', near: 'l1' }).anim);
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), Indicate(S.T.side('BC').label, { scale: 1.5, runTime: 1 })]));
  });

  const IDEA_OPTS = [{ id: 'leg', text: 'Each leg is a geometric mean' }, { id: 'alt', text: 'The altitude is a geometric mean' }, { id: 'aa', text: 'Two equal angles mean similar' }];
  const IDEA_SAY = {
    leg: 'Yes: a leg is the geometric mean of the hypotenuse and its projection, so its square is $c$ times that projection.',
    alt: 'That gives the altitude’s square. For a leg’s square, use the Leg Mean Corollary: a leg squared is $c$ times its projection.',
    aa: 'A.A. gives similar triangles, but no square by itself. The Leg Mean Corollary does: a leg squared is $c$ times its projection.',
  };
  beat('idea-guess', {
    learn: 'A proportion gives products: means times means equals extremes times extremes. Which fact gives a leg times itself?',
    teach: 'Tap one of the three facts below.',
    ask: 'Which fact about right triangles gives a leg’s square?',
    answer: 'Each leg is a geometric mean (the Leg Mean Corollary): c/a = a/x, so the means give a · a and the extremes c · x, and a² = cx.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    const w = (S.opts = options(ctx, IDEA_OPTS));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, triRegion(ctx, i), i, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'leg' });
    ctx.say(IDEA_SAY[g] || IDEA_SAY.leg, 'Each leg is a geometric mean.');
    await ctx.play(w.reveal('leg'));
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), flashSeg(Ap, Bp, K.peri)]));
  });

  // ================================================================== the proof with numbers
  beat('do-345-alt', {
    learn: 'Drop the altitude from C. It cuts the hypotenuse into the projections you found last time: 1.8 under the 3, 3.2 under the 4.',
    teach: 'Watch the altitude cut the hypotenuse.',
    ask: 'Where does the altitude from C cut the hypotenuse of the 3-4-5 triangle?',
    answer: 'At D, into the projections of the legs: BD = 1.8 under the leg 3 and DA = 3.2 under the leg 4 (1.8 + 3.2 = 5).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    S.alt = S.T.altitude({ name: 'D', h: {}, x: { color: K.teal, label: '1.8' }, y: { color: K.pink, label: '3.2' } });
    S.names = [vname(ctx, 'A', Ap, Bp, Cp), vname(ctx, 'B', Bp, Ap, Cp), vname(ctx, 'C', Cp, Ap, Bp)];
    const i = S.eq.inset();
    await ctx.play(frame(ctx, triRegion(ctx, i), i, 0.6));
    await ctx.play(LaggedStart(S.names.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(S.alt.show());
    await ctx.play(Succession([flashSeg(Bp, Dp, K.teal), flashSeg(Dp, Ap, K.pink)]));
  });

  beat('do-345-a', {
    learn: 'By the Leg Mean Corollary, the 3 is the geometric mean of 5 and its own projection, 1.8: ${\\tfrac{5}{3} = \\tfrac{3}{1.8}}\\text{.}$ So ${3 \\cdot 3 = 5 \\cdot 1.8}\\text{.}$',
    teach: 'Watch 5/3 = 3/1.8 become 3² = 5 · 1.8.',
    ask: 'What does the Leg Mean Corollary say about the leg 3?',
    answer: '5/3 = 3/1.8, so by the Means-Extremes Property 3 · 3 = 5 · 1.8: both sides are 9.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    // the gray question has done its job; dropping it keeps the goal line on a phone
    await ctx.play(q.remove('n0'));
    await ctx.play(q.add(`\\dfrac{${N5}}{${N3}} = \\dfrac{${N3}}{${N18}}`, { id: 'n1' }).anim);
    await ctx.play(q.note('\\text{Leg Mean Corollary}', { id: 'nLM', near: 'n1' }).anim);
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), flashSeg(Bp, Dp, K.teal), flashSeg(Ap, Bp, K.peri)]));
    await ctx.play(q.replace('n1', `${N3}^2 = ${N5} \\cdot ${N18}`, { runTime: 1.4 }));
    await ctx.play(q.note('\\text{both sides are } 9', { id: 'n9', near: 'n1' }).anim);
  });

  beat('do-345-b', {
    learn: 'The same for the 4: its projection is 3.2, so ${\\tfrac{5}{4} = \\tfrac{4}{3.2}}$ and ${4 \\cdot 4 = 5 \\cdot 3.2}\\text{.}$ Both sides are 16.',
    teach: 'Read the second line.',
    ask: 'What does the Leg Mean Corollary say about the leg 4?',
    answer: '5/4 = 4/3.2, so 4 · 4 = 5 · 3.2: both sides are 16.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([q.remove('nLM'), q.remove('n9')]));
    await ctx.play(AnimGroup([flashSeg(Cp, Ap, K.lav), flashSeg(Dp, Ap, K.pink)]));
    await ctx.play(q.add(`${N4}^2 = ${N5} \\cdot ${N32}`, { id: 'n2' }).anim);
    await ctx.play(q.note('\\text{both sides are } 16', { id: 'n16', near: 'n2' }).anim);
  });

  beat('do-345-sum', {
    learn: 'Add the two lines. On the left is ${3^2 + 4^2}\\text{,}$ the sum of the legs’ squares we want; on the right, ${5 \\cdot 1.8 + 5 \\cdot 3.2}\\text{.}$',
    teach: 'Watch the two lines merge.',
    ask: 'What do the two lines give when added?',
    answer: '3² + 4² = 5 · 1.8 + 5 · 3.2.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('n16'));
    await ctx.play(q.merge(['n1', 'n2'], `${N3}^2 + ${N4}^2 = ${N5} \\cdot ${N18} + ${N5} \\cdot ${N32}`, { id: 's', runTime: 1.4 }));
  });

  beat('do-345-fill', {
    learn: 'Take out the common 5: ${5 \\cdot (1.8 + 3.2)}\\text{.}$ The two pieces fill the hypotenuse, so ${1.8 + 3.2 = 5}\\text{,}$ and the sum is ${5 \\cdot 5 = 5^2}\\text{.}$',
    teach: 'Watch the two 5s become one.',
    ask: 'Why is 5 · 1.8 + 5 · 3.2 equal to 5²?',
    answer: 'It is 5 · (1.8 + 3.2), and the two pieces 1.8 and 3.2 fill the hypotenuse, 5. So the sum is 5 · 5 = 25 = 5²: the legs’ squares add up to the hypotenuse’s square, with no areas cut or moved.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('s', `${N3}^2 + ${N4}^2 = ${N5} \\cdot (${N18} + ${N32})`, { runTime: 1.3 }));
    await ctx.play(Succession([flashSeg(Bp, Dp, K.teal), flashSeg(Dp, Ap, K.pink), flashSeg(Bp, Ap, K.peri)]));
    await ctx.play(q.note(`${N18} + ${N32} = ${N5}`, { id: 'nf', near: 's' }).anim);
    await ctx.play(q.add(`= ${N5} \\cdot ${N5} = 25 = ${N5}^2`, { id: 'r' }).anim);
  });

  // ================================================================== the proof for every right triangle
  beat('general', {
    learn: 'Now let the triangle take any shape that keeps its right angle. As before, $a$ and $b$ name its legs and $c$ its hypotenuse.',
    teach: 'Watch the triangle reshape.',
    ask: 'What are the sides of the general right triangle called?',
    answer: 'The legs are a = BC and b = AC, the hypotenuse is c = AB; the right angle is at C.',
  }, async (ctx) => {
    ctx.say();
    const T = S.T, alt = S.alt;
    await ctx.play(AnimGroup([S.eq.clear(), fadeAll([T.side('BC').label, T.side('CA').label, T.side('AB').label, alt.x.label, alt.y.label], 0.5)]));
    S.eq = null;
    for (const s of ['BC', 'CA', 'AB']) T.side(s).set({ label: '' });
    alt.x.set({ label: '' }); alt.y.set({ label: '' });
    await ctx.play(AnimGroup([E.tween(S, { m: 1 }, { runTime: 2.2 }), frame(ctx, cutRegion(ctx), {}, 2.2)]));
    await ctx.play(relabel(T.side('BC'), 'a', K.gold));
    await ctx.play(relabel(T.side('CA'), 'b', K.lav));
    await ctx.play(relabel(T.side('AB'), 'c', K.peri));
  });

  beat('project', {
    learn: 'The altitude CD has length $h$. It cuts the hypotenuse into the legs’ projections: $x$ under leg $a$, and $y$ under the other leg.',
    teach: 'Watch x and y get their letters.',
    ask: 'What are x, y and h?',
    answer: 'h = CD is the altitude to the hypotenuse; x = BD is the projection of leg a and y = DA the projection of leg b.',
  }, async (ctx) => {
    ctx.say();
    const alt = S.alt;
    await ctx.play(AnimGroup([relabel(alt.h, 'h', K.white), flashSeg(Cp, Dp)]));
    await ctx.play(AnimGroup([relabel(alt.x, 'x', K.teal), flashSeg(Bp, Dp, K.teal), flashSeg(Bp, Cp, K.gold)]));
    await ctx.play(AnimGroup([relabel(alt.y, 'y', K.pink), flashSeg(Dp, Ap, K.pink), flashSeg(Cp, Ap, K.lav)]));
    await ctx.play(frame(ctx, cutRegion(ctx), {}, 0.6));
  });

  // ---------------------------------------------------------------- drag C: the pattern holds for every shape
  const track = () => CH11.onCircle(GEN.O, GEN.R, GEN.track);
  const cutNow = () => FIG.cut(Ap(), Bp(), Cp());
  const n2 = (v) => CH11.num(v, { dp: 2, fixed: true, tex: true });
  const DRAG_DONE = ['Every shape agrees. Now let’s see why it must, for any right triangle at all.', 'Every shape agrees.'];
  beat('drag-proof', {
    learn: 'Does the pattern hold for every right triangle? Drag the white dot at C and compare each leg’s square with $c$ times its projection.',
    teach: 'Drag the dot at C to three new shapes.',
    ask: 'As C moves, how do a² and cx, b² and cy, and a² + b² and c² compare?',
    answer: 'Each pair stays equal for every shape: a² = cx, b² = cy, and a² + b² = c².',
  }, async (ctx) => {
    ctx.say();
    const n = 3;
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'a', tex: '', value: () => { const k = cutNow(); return `${La}^2 = ${n2(k.a ** 2)} \\quad ${Lc}\\,${Lx} = ${n2(k.c * k.x)}`; } },
      { id: 'b', tex: '', value: () => { const k = cutNow(); return `${Lb}^2 = ${n2(k.b ** 2)} \\quad ${Lc}\\,${Ly} = ${n2(k.c * k.y)}`; } },
      { id: 's', tex: '', value: () => { const k = cutNow(); return `${La}^2 + ${Lb}^2 = ${n2(k.a ** 2 + k.b ** 2)} \\quad ${Lc}^2 = ${n2(k.c ** 2)}`; } },
    ], { size: ctx.narrow ? 16 : 19 }));
    const count = (seen) => `shapes: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    await ctx.play(AnimGroup([frame(ctx, FIG.union(GEN.dragBox, S.T.region(0.4, { insets: i })), i, 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = track();
    const h = (S.handle = CH11.handle(ctx.scene, Cp(), { id: 'C', label: '', project: tr, value: (p) => tr.deg(p), valueText: (p) => `angle A is ${Math.round(tr.deg(p) / 2)} degrees` }));
    h.on('change', (e) => { S.theta = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const a = Math.round(e.value / 2);
      if (a !== GEN.theta / 2 && !seen.includes(a)) seen.push(a);
      ctx.store.theta = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, DRAG_DONE[0], DRAG_DONE[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.theta !== undefined) { S.theta = ctx.store.theta; h.setDraft(Cp()); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.length >= n });
    h.lock();
    await moveOn(ctx);
  });

  // the readout, counter and handle leave; C goes home
  function endDrag() {
    const back = Math.abs(S.theta - GEN.theta) < 1e-9 ? Wait(0.01) : E.tween(S, { theta: GEN.theta }, { runTime: 0.8 });
    const a = AnimGroup([S.ro ? S.ro.hide() : Wait(0.01), fadeAll([S.counter], 0.4), S.handle ? S.handle.hide() : Wait(0.01), back]);
    S.ro = null; S.counter = null; S.handle = null;
    return a;
  }

  beat('leg-a', {
    learn: 'Leg $a$ is the geometric mean of $c$ and its projection $x$: ${\\tfrac{c}{a} = \\tfrac{a}{x}}\\text{.}$ Means times means equals extremes times extremes: ${a^2 = c\\,x}\\text{.}$',
    teach: 'Watch c/a = a/x become a² = cx.',
    ask: 'What does the Leg Mean Corollary give for leg a?',
    answer: 'c/a = a/x; by the Means-Extremes Property a · a = c · x, so a² = cx.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([endDrag(), frame(ctx, cutRegion(ctx, q.inset()), q.inset(), 0.8)]));
    await ctx.play(q.add(`\\dfrac{${Lc}}{${La}} = \\dfrac{${La}}{${Lx}}`, { id: 'g1' }).anim);
    await ctx.play(q.note('\\text{Leg Mean Corollary}', { id: 'gLM', near: 'g1' }).anim);
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), flashSeg(Bp, Dp, K.teal)]));
    await ctx.play(q.replace('g1', `${La}^2 = ${Lc}\\,${Lx}`, { runTime: 1.4 }));
  });

  const LEGB_OPTS = [
    { id: 'cy', text: 'b^2 = c\\,y', tex: true },
    { id: 'cx', text: 'b^2 = c\\,x', tex: true },
    { id: 'xy', text: 'b^2 = x\\,y', tex: true },
  ];
  const LEGB_SAY = {
    cy: '${b^2 = c\\,y}\\text{:}$ leg $b$ is the geometric mean of the hypotenuse and its own projection, $y$.',
    cx: '$x$ is the other leg’s projection. Leg $b$’s own projection is $y$, so its square is the hypotenuse times $y$.',
    xy: 'The product of the two pieces is the altitude’s square. A leg’s square is the hypotenuse times its own piece: ${b^2 = c\\,y}\\text{.}$',
  };
  beat('leg-b', {
    learn: 'What does the same fact say about leg $b$?',
    teach: 'Tap one of the three equations below.',
    ask: 'What does the Leg Mean Corollary give for leg b?',
    answer: 'b² = cy: leg b is the geometric mean of the hypotenuse c and its own projection y (c/b = b/y).',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([flashSeg(Cp, Ap, K.lav), flashSeg(Dp, Ap, K.pink)]));
    const w = (S.opts = options(ctx, LEGB_OPTS, { layout: 'row' }));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'cy' });
    ctx.say(LEGB_SAY[g] || LEGB_SAY.cy, 'b² = cy.');
    await ctx.play(w.reveal('cy'));
    await ctx.play(AnimGroup([q.remove('gLM'), q.add(`${Lb}^2 = ${Lc}\\,${Ly}`, { id: 'g2' }).anim]));
  });

  beat('add', {
    learn: 'Add the two equations: the legs’ squares on the left, and ${c\\,x + c\\,y}$ on the right.',
    teach: 'Watch the two lines merge.',
    ask: 'What does adding a² = cx and b² = cy give?',
    answer: 'a² + b² = cx + cy.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, cutRegion(ctx, q.inset()), q.inset(), 0.6)]));
    S.opts = null;
    await ctx.play(q.merge(['g1', 'g2'], `${La}^2 + ${Lb}^2 = ${Lc}\\,${Lx} + ${Lc}\\,${Ly}`, { id: 'g', runTime: 1.4 }));
  });

  beat('factor', {
    learn: 'Both terms on the right share the factor $c$, so ${c\\,x + c\\,y = c(x + y)}\\text{,}$ by the distributive property.',
    teach: 'Watch the two c’s become one.',
    ask: 'How can cx + cy be written with c only once?',
    answer: 'c(x + y), by the distributive property.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('g', `${La}^2 + ${Lb}^2 = ${Lc}(${Lx} + ${Ly})`, { runTime: 1.3 }));
  });

  const PIECE_OPTS = [{ id: 'c', text: 'c', tex: true }, { id: 'h', text: 'h', tex: true }, { id: 'ab', text: 'a + b', tex: true }];
  const PIECE_SAY = {
    c: '${x + y = c}\\text{:}$ D is between B and A, so ${\\mathrm{BD} + \\mathrm{DA} = \\mathrm{BA}}\\text{,}$ by the Betweenness of Points Theorem.',
    h: '$h$ stands up from AB; it isn’t made of the pieces. The pieces lie along AB and fill it: ${x + y = c}\\text{.}$',
    ab: 'The legs together are longer than the hypotenuse. The pieces lie along AB and fill it exactly: ${x + y = c}\\text{.}$',
  };
  beat('pieces-guess', {
    learn: 'What is ${x + y}\\text{,}$ the two pieces of the hypotenuse together?',
    teach: 'Tap c, h or a + b below.',
    ask: 'What is x + y?',
    answer: 'c: D is between B and A, so BD + DA = BA (the Betweenness of Points Theorem).',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(Succession([flashSeg(Bp, Dp, K.teal), flashSeg(Dp, Ap, K.pink)]));
    const w = (S.opts = options(ctx, PIECE_OPTS, { layout: 'row' }));
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'c' });
    ctx.say(PIECE_SAY[g] || PIECE_SAY.c, 'x + y = c.');
    await ctx.play(w.reveal('c'));
    await ctx.play(Succession([AnimGroup([flashSeg(Bp, Dp, K.teal), flashSeg(Dp, Ap, K.pink)]), flashSeg(Bp, Ap, K.peri)]));
  });

  beat('substitute', {
    learn: 'Put $c$ in place of ${x + y}\\text{:}$ the right side becomes ${c \\cdot c}\\text{.}$',
    teach: 'Watch c fly in for x + y.',
    ask: 'What does a² + b² = c(x + y) become when x + y is replaced by c?',
    answer: 'a² + b² = c · c (substitution).',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, cutRegion(ctx, q.inset()), q.inset(), 0.6)]));
    S.opts = null;
    await ctx.play(q.note(`${Lx} + ${Ly} = ${Lc}`, { id: 'gn', near: 'g' }).anim);
    await ctx.play(q.replace('g', `${La}^2 + ${Lb}^2 = ${Lc} \\cdot ${Lc}`, { extra: ['gn'], key: [['(x+y)', null]], runTime: 1.4 }));
  });

  beat('square', {
    learn: 'And ${c \\cdot c = c^2}\\text{.}$ So ${a^2 + b^2 = c^2}\\text{,}$ from proportions.',
    teach: 'Watch c · c become c².',
    ask: 'What is c · c, and what has the proof shown?',
    answer: 'c · c = c², so a² + b² = c²: the Pythagorean Theorem, from proportions.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('g', `${La}^2 + ${Lb}^2 = ${Lc}^2`, { runTime: 1.2 }));
    await ctx.play(AnimGroup([q.remove('gn'), Indicate(q.line('g'), { scale: 1.15, runTime: 1 })]));
  });

  const PT = { name: 'The Pythagorean Theorem', text: `In every right triangle, the squares of the two legs add up to the square of the hypotenuse: $${La}^2 + ${Lb}^2 = ${Lc}^2$.` };
  beat('qed', {
    learn: 'So the theorem holds, proved with similar triangles, not moving areas. The letters stood for any right triangle, so it covers every one.',
    teach: 'Read the Pythagorean Theorem card.',
    ask: 'What has the proof shown, and why does it cover every right triangle?',
    answer: 'The Pythagorean Theorem, proved with similar triangles instead of moving areas. a, b and c stood for the sides of any right triangle, so it holds for all of them.',
  }, async (ctx) => {
    ctx.say();
    S.card = card(ctx, PT);
    const i = ins(S.eq.inset(), S.card.inset());
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.8), S.card.show()]));
    await ctx.play(S.card.flash());
  });

  // ================================================================== Pythagorean triples and the your turn
  // a fixed right triangle on the 3-4-5 points (the your turn uses the same points, 1 unit = 2)
  function buildFixed(ctx, labels) {
    const T = (S.t3 = CH11.right(ctx.scene, { A: T345.A, B: T345.B, C: T345.C }, {
      names: false, size: ctx.narrow ? 17 : 19,
      sides: { BC: { color: K.gold, label: labels[0] }, CA: { color: K.lav, label: labels[1] }, AB: { color: K.peri, label: labels[2] } },
    }));
    return T;
  }
  const fixedRegion = (ctx, i, box = T345.box) => FIG.union(box, S.t3.region(0.5, { insets: i }));
  const TRIPLE = { name: 'Pythagorean triple', text: 'Three whole numbers that can be the side lengths of one right triangle, such as 3, 4 and 5.' };
  beat('triple-def', {
    learn: 'Three whole numbers that can be the sides of one right triangle, like 3, 4 and 5, are called a *Pythagorean triple*.',
    teach: 'Read the Pythagorean triple card.',
    ask: 'What is a Pythagorean triple?',
    answer: 'Three whole numbers that can be the side lengths of one right triangle, such as 3, 4 and 5 (9 + 16 = 25).',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.T = null; S.alt = null; S.names = null; S.eq = null; S.card = null;
    ctx.say();
    const T = buildFixed(ctx, ['3', '4', '5']);
    S.card = card(ctx, TRIPLE);
    const i = S.card.inset();
    frameNow(ctx, fixedRegion(ctx, i), i);
    await ctx.play(T.show());
    await ctx.play(S.card.show());
    await ctx.play(LaggedStart(['BC', 'CA', 'AB'].map((s) => Indicate(T.side(s).label, { scale: 1.5, runTime: 0.8 })), { lagRatio: 0.4 }));
  });

  const YT_OPTS = [{ id: 'c10', text: '10' }, { id: 'c14', text: '14' }, { id: 'c100', text: '100' }];
  const YT_SAY = {
    c10: 'It’s 10: ${6^2 + 8^2 = 36 + 64 = 100 = c^2}\\text{,}$ so ${c = \\sqrt{100} = 10}\\text{.}$',
    c14: '14 adds the sides, but the theorem adds their squares: ${6^2 + 8^2 = 100}\\text{,}$ so the diagonal is 10.',
    c100: '100 is $c^2$, not $c$. Take the root that isn’t negative: ${c = \\sqrt{100} = 10}\\text{.}$',
  };
  beat('your-turn', {
    learn: 'Your turn. A rectangle is 8 long and 6 wide. How long is its diagonal?',
    teach: 'Tap 10, 14 or 100 below.',
    ask: 'A rectangle is 8 long and 6 wide. How long is its diagonal?',
    answer: '10: the diagonal cuts the rectangle into two right triangles with legs 6 and 8, so 6² + 8² = 36 + 64 = 100 = c² and c = √100 = 10.',
  }, async (ctx) => {
    ctx.say();
    const T = S.t3;
    await ctx.play(AnimGroup([fadeAll(S.card.mobs, 0.4), fadeAll([T.side('BC').label, T.side('CA').label, T.side('AB').label], 0.4)]));
    S.card = null;
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true, layout: 'row' }));
    T.setSide('BC', { label: '' }); T.setSide('CA', { label: '' }); T.setSide('AB', { label: '' });
    const i = { bottom: w.inset().bottom };
    await ctx.play(frame(ctx, fixedRegion(ctx, i, YT.rectBox), i, 0.6));
    // the rectangle's other two sides, gray: the triangle is half of it and AB its diagonal
    S.rect = new PathMob([YT.B, YT.R, YT.A], { stroke: K.muted, width: 2.5, z: 4 });
    await ctx.play(Create(S.rect, { runTime: 0.8 }));
    await ctx.play(LaggedStart([relabel(T.side('BC'), '6', K.gold), relabel(T.side('CA'), '8', K.lav), relabel(T.side('AB'), '?', K.peri)], { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c10' });
    ctx.say(YT_SAY[g] || YT_SAY.c10, 'The hypotenuse is 10.');
    await ctx.play(w.reveal('c10'));
    // the hypotenuse the answer is about; the pause also keeps a quick second tap on Continue from reading as a double-click
    await ctx.play(AnimGroup([flashSeg(T345.A, T345.B, K.peri), Indicate(T.side('AB').label, { scale: 1.5, runTime: 1.2 })]));
    await ctx.wait(1.5);
  });

  beat('your-turn-why', {
    learn: 'Why not 14? The diagonal is a hypotenuse, and the theorem adds the legs’ squares: ${6^2 + 8^2 = 100 = c^2}\\text{,}$ so ${c = 10}\\text{.}$',
    teach: 'Watch 6 and 8 fly into the theorem.',
    ask: 'Why is the diagonal 10 and not 6 + 8 = 14?',
    answer: 'The diagonal is the hypotenuse of a right triangle with legs 6 and 8, and the theorem adds the legs’ squares: 6² + 8² = 36 + 64 = 100 = c², so c = √100 = 10 (the root that isn’t negative).',
  }, async (ctx) => {
    ctx.say();
    const T = S.t3;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, fixedRegion(ctx, q.inset(), YT.rectBox), q.inset(), 0.8));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'y1' }).anim);
    await ctx.play(q.replace('y1', `${col(K.gold, '6')}^2 + ${col(K.lav, '8')}^2 = ${Lc}^2`, { extra: [T.side('BC').label, T.side('CA').label], runTime: 1.4 }));
    await ctx.play(q.add(`36 + 64 = 100 = ${Lc}^2`, { id: 'y2' }).anim);
    await ctx.play(q.add(`${Lc} = \\sqrt{100} = ${col(K.peri, '10')}`, { id: 'y3' }).anim);
    await ctx.play(FadeOut(T.side('AB').label, { runTime: 0.3 }));
    await ctx.play(relabel(T.side('AB'), '10', K.peri));
  });

  beat('your-turn-short', {
    learn: 'The legs’ squares add up to $c^2$, but the legs themselves don’t add up to $c$: by the Triangle Inequality Theorem, $c$ is less than ${6 + 8}\\text{.}$',
    teach: 'Compare the legs end to end with AB.',
    ask: 'Why can’t the hypotenuse be 14?',
    answer: 'By the Triangle Inequality Theorem, two sides of a triangle add up to more than the third: 6 + 8 = 14 is more than the hypotenuse, so the hypotenuse is less than 14.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, ui = ctx.uiScale;
    await ctx.play(AnimGroup([fadeAll([S.rect], 0.5), frame(ctx, fixedRegion(ctx, q.inset(), YT.legsBox), q.inset(), 0.8)]));
    S.rect = null;
    S.legs = [new PathMob(YT.legs.a, { stroke: K.gold, width: 4, z: 8, cap: 'butt' }), new PathMob(YT.legs.b, { stroke: K.lav, width: 4, z: 8, cap: 'butt' })];
    S.legLab = tex('6 + 8 = 14', FIG.mid(YT.legs.a[0], YT.legs.b[1]), { dy: 18 * ui, size: ctx.narrow ? 15 : 17, color: K.muted });
    // the end of the hypotenuse, a gray tick under B: the legs run past it
    S.legTick = new PathMob([[T345.B[0], YT.legY + 0.35], [T345.B[0], YT.legY - 0.35]], { stroke: K.muted, width: 1.5, dash: '4 4', z: 7 });
    await ctx.play(AnimGroup([flashSeg(T345.B, T345.C, K.gold), flashSeg(T345.C, T345.A, K.lav)]));
    await ctx.play(Succession([Create(S.legs[0], { runTime: 0.6 }), Create(S.legs[1], { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Write(S.legLab, { runTime: 0.5 }), Create(S.legTick, { runTime: 0.4 }), flashSeg(T345.A, T345.B, K.peri)]));
  });

  // ================================================================== multiples of a triple
  const small = () => (S.narrow ? FIG.SMALL.narrow : FIG.SMALL.wide);
  beat('scale-copy', {
    learn: 'Look again: 6, 8, 10 is the 3-4-5 triangle with every side doubled. ${6 = 2 \\cdot 3}\\text{,}$ ${8 = 2 \\cdot 4}$ and ${10 = 2 \\cdot 5}\\text{.}$',
    teach: 'Watch the small triangle grow.',
    ask: 'How are the triangles 3, 4, 5 and 6, 8, 10 related?',
    answer: 'Every side of 6, 8, 10 is twice the matching side of 3, 4, 5: the bigger triangle is the smaller one scaled by 2.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.eq.clear(), fadeAll([S.legs, S.legLab, S.legTick], 0.5)]));
    S.eq = null; S.legs = S.legLab = S.legTick = null;
    const P = small();
    S.sm = CH11.right(ctx.scene, { A: P.A, B: P.B, C: P.C }, {
      names: false, size: ctx.narrow ? 15 : 17,
      sides: { BC: { color: K.gold, label: '3' }, CA: { color: K.lav, label: '4' }, AB: { color: K.peri, label: '5' } },
    });
    await ctx.play(frame(ctx, FIG.union(P.box, S.sm.region(0.4), fixedRegion(ctx)), {}, 0.8));
    await ctx.play(S.sm.show());
    // a white copy of the small triangle grows onto the big one (both are upright, so the copy only scales and slides)
    S.sc = 0;
    const cp = (id) => () => FIG.lerpP(P[id], T345[id], S.sc);
    S.copy = new PathMob([P.A, P.B, P.C], { closed: true, stroke: K.white, width: 3, z: 12 });
    S.copy.addUpdater((m) => { m.pts = [cp('A')(), cp('B')(), cp('C')()]; });
    await ctx.play(Create(S.copy, { runTime: 0.5 }));
    await ctx.play(E.tween(S, { sc: 1 }, { runTime: 1.6 }));
    await ctx.play(AnimGroup([fadeAll([S.copy], 0.5), S.t3.flash()]));
    S.copy = null;
  });

  const kq = `k^2 ${La}^2 + k^2 ${Lb}^2 = k^2 ${Lc}^2`;
  beat('scale-k', {
    learn: 'Does every multiple work? For any counting number $k$ (1, 2, 3, …), side $ka$ has square ${(ka)^2 = k^2a^2}\\text{,}$ so multiply ${a^2 + b^2 = c^2}$ by $k^2$.',
    teach: 'Watch k² join each term.',
    ask: 'What do we get by multiplying both sides of a² + b² = c² by k²?',
    answer: 'k²a² + k²b² = k²c² (the multiplication property of equality; k² multiplies each term on the left, by the distributive property).',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    const P = small();
    await ctx.play(frame(ctx, FIG.union(P.box, S.sm.region(0.4, { insets: q.inset() }), fixedRegion(ctx, q.inset())), q.inset(), 0.8));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'k1' }).anim);
    await ctx.play(q.replace('k1', kq, { key: [[null, 'k^2'], [null, 'k^2'], [null, 'k^2']], runTime: 1.4 }));
  });

  beat('scale-k-2', {
    learn: '${k^2 a^2}$ is ${(ka)^2}\\text{,}$ so ${(ka)^2 + (kb)^2 = (kc)^2}\\text{.}$ By the Converse of the Pythagorean Theorem those sides make a right triangle: a new triple.',
    teach: 'Watch k² move inside the parentheses.',
    ask: 'Why do sides ka, kb and kc make a right triangle?',
    answer: 'k²a² = (ka)², so (ka)² + (kb)² = (kc)²; by the Converse of the Pythagorean Theorem the triangle with those sides is right. So a triple times a counting number is a triple: 3, 4, 5 times 2 is 6, 8, 10.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('k1', `(k${La})^2 + (k${Lb})^2 = (k${Lc})^2`, { runTime: 1.4 }));
    await ctx.play(AnimGroup([S.t3.flash(), S.sm.flash()]));
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    yes: 'Yes. Proportions from similar triangles, and the pieces filling the hypotenuse, gave ${a^2 + b^2 = c^2}$ with no areas cut or moved.',
    no: 'Moving areas is one way, not the only way. Proportions of similar triangles gave ${a^2 + b^2 = c^2}$ with no areas cut or moved.',
    only: 'The proof never used 3, 4 or 5. It worked for any legs $a$ and $b$, so it holds for every right triangle.',
  };
  beat('resolve', {
    learn: 'So yes: similar triangles prove it for every right triangle, with no areas cut or moved. The old page’s 3-4-5 triangle is one case: ${9 + 16 = 25}\\text{.}$',
    teach: 'Compare your guess with the answer.',
    ask: 'Can similar triangles, instead of moving areas, prove the Pythagorean Theorem? How did your guess compare?',
    answer: 'Yes, for every right triangle: a² = cx and b² = cy add to a² + b² = c(x + y) = c · c = c². The old page’s 3-4-5 triangle is one case.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.eq = null; S.t3 = null; S.sm = null;
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    const w = (S.opts = options(ctx, HOOK_OPTS));
    w.setDraft(S.hookGuess); w.lock();
    const i = ins(q.inset(), { bottom: w.inset().bottom });
    frameNow(ctx, PAGE.box, i);
    S.page = pageMobs();
    S.pt = CH11.right(ctx.scene, { A: FIG.pageMap(T345.A), B: FIG.pageMap(T345.B), C: FIG.pageMap(T345.C) }, { names: false });
    await ctx.play(AnimGroup([Create(S.page.outline, { runTime: 0.8 }), LaggedStart(S.page.cols.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.1 })]));
    await ctx.play(AnimGroup([S.pt.show({ runTime: 0.6 }), LaggedStart(S.page.squares.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(q.add(`${La}^2 + ${Lb}^2 = ${Lc}^2`, { id: 'z1' }).anim);
    await ctx.play(q.add(`${col(K.gold, '9')} + ${col(K.lav, '16')} = ${col(K.peri, '25')}`, { id: 'z2' }).anim);
    await ctx.play(w.show());
    ctx.say(BACK_SAY[S.hookGuess] || BACK_SAY.yes, 'Similar triangles prove it too.');
    await ctx.play(w.reveal('yes'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `Each leg’s square is $${Lc}$ times its projection: $${La}^2 = ${Lc}\\,${Lx}$ and $${Lb}^2 = ${Lc}\\,${Ly}$.`,
    `Add them; the pieces fill the hypotenuse: $${La}^2 + ${Lb}^2 = ${Lc}(${Lx} + ${Ly}) = ${Lc} \\cdot ${Lc} = ${Lc}^2$.`,
    'A Pythagorean triple times any counting number is still a triple: 3, 4, 5 gives 6, 8, 10.',
  ];
  beat('takeaway', {
    learn: 'Keep this: add the two leg facts, use ${x + y = c}\\text{,}$ and the Pythagorean Theorem appears. Multiples of a triple are triples.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'a² = cx and b² = cy (Leg Mean Corollary); adding them and using x + y = c gives a² + b² = c²; multiplying a Pythagorean triple by a counting number gives another triple.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.eq = null; S.opts = null; S.page = null; S.pt = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.7 }));
  });

  const TAB = FIG.TAB;
  beat('teaser', {
    learn: 'Next: a clay tablet about 3,700 years old shows a square and its diagonals. How long is a square’s diagonal?',
    teach: 'Next: special right triangles.',
    ask: 'How long is a square’s diagonal, compared with its side?',
    answer: 'The next lesson finds it: √2 times the side, about 1.414 times.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.keep = null;
    ctx.say();
    frameNow(ctx, TAB.box);
    const g = { stroke: K.muted, width: 2, z: 4 };
    const outline = new PathMob(TAB.outline, Object.assign({ closed: true }, g));
    const square = new PathMob(TAB.square, Object.assign({ closed: true }, g, { stroke: K.white }));
    const diags = TAB.diags.map((d) => new PathMob(d, Object.assign({}, g, { stroke: K.white })));
    const wedges = TAB.wedges.flatMap((w) => [new PathMob(w.stem, Object.assign({}, g, { width: 1.5 })),
      new PathMob(w.head, Object.assign({ closed: true, style: { fill: K.muted, fillOpacity: 1 } }, g, { width: 1 }))]);
    await ctx.play(Create(outline, { runTime: 1.2 }));
    await ctx.play(Create(square, { runTime: 0.8 }));
    await ctx.play(LaggedStart(diags.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(wedges.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.15 }));
  });

  root.LESSON = {
    title: 'The Pythagorean Theorem Revisited', beats,
    tint: [['a', K.gold, 'tex'], ['b', K.lav, 'tex'], ['c', K.peri, 'tex'], ['x', K.teal, 'tex'], ['y', K.pink, 'tex']],
  };
})(window);
