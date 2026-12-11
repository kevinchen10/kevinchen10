// "Cyclic Quadrilaterals": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before each proof (the inscribed-angle proof, the indirect proof with E, the MARS proof) a beat on what we need and a question on
// how to get it. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (vitruvian) resets it, so replaying the beats up to any step
// always rebuilds the same picture.
// Colors, one per quantity: gold the first angle of the opposite pair in focus (∠A; ∠B in the converse; ∠Z, ∠M, ∠E),
// pink the angle opposite it (∠C; ∠D; ∠U, ∠R, ∠H), teal the arc the gold angle intercepts (arc DCB, arc EUS), lavender
// the arc the pink angle intercepts (arc BAD), periwinkle ∠AEC in the indirect proof. Circles, quadrilaterals, points,
// names and equal-angle marks white; the stick figure, the square and helpers gray. The learner's guess yellow, the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { dist, lerp, tc, rm, polar, heading } = FIG;
  const S = {};
  const beats = [];
  // Every beat lasts at least MIN_BEAT seconds of animation time: on a phone, a tap on Continue that comes too soon
  // after the one that started the beat reads as a double tap and is ignored.
  const MIN_BEAT = 1.5;
  const beat = (id, guide, run) => beats.push({ id, guide, run: async (ctx) => {
    const t0 = performance.now();
    await run(ctx);
    if (ctx.rebuilding) return;
    const spent = (performance.now() - t0) / 1000 / (ctx.scene.timeScale || 1);
    if (spent < MIN_BEAT) await ctx.wait(MIN_BEAT - spent);
  } });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const merge = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const at0 = (p) => (typeof p === 'function' ? p() : p);
  const fn = (p) => (typeof p === 'function' ? p : () => p);
  const lw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAnim = (mobs, runTime = 0.6) => { const list = live(mobs); return list.length ? FadeOut(list, { runTime }) : null; };
  const group = (anims) => AnimGroup(anims.filter(Boolean));
  const kill = (...ms) => { const l = live(ms); if (l.length) l[0].scene.remove(...l); };
  // move S[key] (a point) to `to`
  const tween = (key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = S[key].slice(); }, update: (a) => { S[key] = lerp(from, to, a); }, finish: () => { S[key] = to.slice(); } });
  };
  // move S[key] along the circle O from its heading to `deg`
  const tweenOnCircle = (key, deg, runTime = 1) => {
    let h0 = 0, sw = 0;
    return new Anim({ runTime }, {
      begin: () => { h0 = heading(M.O, S[key]); sw = ((deg - h0 + 540) % 360) - 180; },
      update: (a) => { S[key] = polar(M.O, M.R, h0 + sw * a); },
      finish: () => { S[key] = polar(M.O, M.R, deg); },
    });
  };
  const segFlash = (p, q, color = K.white, runTime = 0.8) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? rm(name) : name, { at: P, size, color: K.white, z: 17 });
      lab.addUpdater(() => {
        const d = at0(o.dir ?? 90) * Math.PI / 180, off = (11 + 0.42 * size + (o.off || 0)) * ui;
        lab.dx = Math.cos(d) * off; lab.dy = -Math.sin(d) * off;
      });
    }
    const mobs = [dot, lab].filter(Boolean);
    return {
      dot, lab, mobs, p: P,
      show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt * 0.8 }), lab && Write(lab, { runTime: rt })].filter(Boolean)),
      flash: () => Indicate(mobs, { scale: 1.5, runTime: 0.8 }),
    };
  }
  function segMob(p, q, color = K.white, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash, cap: 'round' });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  function shade(pts, opacity = 0.13) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.white, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  // an angle mark at v, between the directions to p and q
  const mark = (ctx, v, p, q, color, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 20 : 26, color, width: 2.5, label: '', z: 12, right: false, size: ctx.narrow ? 15 : 17 }, o));
  const ticks = (ctx, p, q, n = 1, at = 0.5) => CH5.ticks(ctx.scene, p, q, n, { color: K.white, len: 10, at, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 16 : 19, color: K.white, z: 18 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 16, color, z: 18 }, o));
  const qmark = (ctx, at, color = K.muted) => new Label('?', { at, size: ctx.narrow ? 20 : 24, color, z: 18 });

  // ---- KaTeX bits
  const ang = (s) => `\\measuredangle ${s}`;
  const gold = (s) => tc(K.gold, s), pink = (s) => tc(K.pink, s), teal = (s) => tc(K.teal, s), lav = (s) => tc(K.lav, s), peri = (s) => tc(K.peri, s);
  const og = (s) => `m\\overgroup{${s}}`;
  const HALF = '\\tfrac{1}{2}';

  // ---- cards (our wording)
  const CARD = { title: 'Cyclic Quadrilateral Theorem', text: 'A quadrilateral’s four corners lie on one circle if and only if one pair of its opposite angles is supplementary.' };

  // ================================================================== the stick figure: the hook
  const ST = WD.STICK;
  const NOTE = 'our own stick figure, not the original drawing';
  beat('vitruvian', {
    learn: 'Leonardo da Vinci studied the body with geometry. A famous drawing shows a man in two positions. In the first, he fits a square.',
    teach: 'Watch the first position appear.',
    ask: 'What did Leonardo da Vinci’s famous notebook drawing show?',
    answer: 'A man drawn in two positions over each other: in one, with arms level, he fits a square; in the other, he fits a circle. On screen is our own stick figure standing in for it, not the drawing itself.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const n = (S.note = FIG.note(ctx, NOTE));
    camNow(ctx, ST.BOX, n.inset);
    S.square = new PathMob(ST.SQUARE, { closed: true, stroke: K.muted, width: 1.6, z: 3 });
    S.fig = FIG.stick(ctx, ST.ONE);
    await ctx.play(Create(S.square, { runTime: 1 }));
    await ctx.play(AnimGroup([S.fig.show(1.4), FadeIn(n.lab, { runTime: 0.8 })]));
  });

  // the four ends of the stance as named points, the quadrilateral through them, the circle through them
  const ENDS = ['hl', 'hr', 'fr', 'fl'];
  function stanceParts(ctx, color) {
    const p = (k) => S.fig.p(k);
    S.endDots = ENDS.map((k) => { const d = new Dot(p(k)(), { r: ctx.narrow ? 4.5 : 5, style: { fill: K.white, stroke: 'none' }, z: 12 }); d.addUpdater((m) => { m.p = p(k)(); }); return d; });
    S.stanceQuad = ENDS.map((k, i) => segMob(p(k), p(ENDS[(i + 1) % 4]), color, color === K.white ? lw(ctx) : 1.6, 5));
    S.stanceCirc = CH13.circle(ctx.scene, { through: [p('hl'), p('hr'), p('fr')], color, width: color === K.white ? lw(ctx) : 1.6, z: 4 });
  }
  beat('pose', {
    learn: 'In the other position his arms go up and his feet move apart. Now his hands and feet touch a circle: the four white dots.',
    teach: 'Watch the arms and legs move.',
    ask: 'What changes in the second position, and what do the hands and feet touch?',
    answer: 'The arms rise and the feet spread apart; then both hands and both feet touch one circle. The four points where they touch are the corners of a quadrilateral.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.square, { runTime: 0.6 }));
    S.square = null;
    await ctx.play(S.fig.to(ST.TWO, 1.6));
    stanceParts(ctx, K.muted);
    await ctx.play(S.stanceCirc.show({ runTime: 1.2 }));
    await ctx.play(LaggedStart(S.endDots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.stanceQuad.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  const HOOK_ITEMS = [{ id: 'yes', text: 'Yes, for anyone' }, { id: 'some', text: 'Only for some people' }, { id: 'no', text: 'No' }];
  const hookOptions = (ctx) => options(ctx, HOOK_ITEMS, S.note ? { insets: S.note.inset } : {}); // the boxes sit above the gray note
  beat('hook-q', {
    learn: 'The four dots are the corners of a quadrilateral. If you stood this way, would your own hands and feet touch one circle too? Guess now.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'If you stood in the second position, would your own hands and feet touch one circle too?',
    answer: 'Held until the end of the lesson: yes, for anyone standing evenly, because the hands and feet then make an isosceles trapezoid, and every isosceles trapezoid is cyclic.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.hookW = hookOptions(ctx));
    await ctx.play(group([cam(ctx, ST.BOX, merge(S.note.inset, w.inset()), 0.7), w.show()]));
    S.hookPick = await ctx.ask(w, { default: 'yes' });
    say(ctx, 'Saved. Your guess waits in its box until the end of the lesson.', 'Your guess is saved for later.');
    await ctx.wait(1.5);
  });

  // ================================================================== four points: the main circle
  const M = WD.MAIN;
  const fA = () => M.A, fB = () => M.B, fC = () => M.C, fD = () => S.D;
  const PT = { A: fA, B: fB, C: fC, D: fD };
  const outDir = (p) => () => { const q = at0(p); return dist(q, M.O) < 0.3 ? 90 : heading(M.O, q); };
  // circle O and the points A, B, C (and D at S.D), the sides when `sides`
  function mainFig(ctx, D, o = {}) {
    S.D = D.slice();
    S.circ = CH13.circle(ctx.scene, { c: M.O, r: M.R, color: K.white, width: lw(ctx), z: 4 });
    S.P = {};
    for (const k of ['A', 'B', 'C', 'D']) S.P[k] = ptMob(ctx, PT[k], k, { dir: outDir(PT[k]) });
    S.sides = o.sides === false ? null : [segMob(fA, fB, K.white, lw(ctx)), segMob(fB, fC, K.white, lw(ctx)), segMob(fC, fD, K.white, lw(ctx)), segMob(fD, fA, K.white, lw(ctx))];
  }
  const showSides = () => LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 });
  const quadAngles = () => FIG.quadAngles([M.A, M.B, M.C, S.D]);
  const angOf = (k) => () => quadAngles()['ABCD'.indexOf(k)];
  // the free drag of D: inside the box, ABCD convex with every angle at least 20°, bisected back from a refused move
  const okD = (X) => FIG.convexOk([M.A, M.B, M.C, X], M.MIN_ANGLE);
  const freeProject = (cur) => (p) => {
    const q = CH13.inBox(M.BOX)(p);
    if (okD(q)) return q;
    let lo = cur(), hi = q;
    if (!okD(lo)) return lo;
    for (let i = 0; i < 24; i++) { const m = lerp(lo, hi, 0.5); if (okD(m)) lo = m; else hi = m; }
    return lo;
  };
  const toCircle = (p) => { const q = polar(M.O, M.R, heading(M.O, p)); return okD(q) ? q : null; };
  function freeHandle(ctx) {
    let h = null;
    h = CH13.handle(ctx.scene, S.D, { id: 'D', aria: 'Drag point D', project: freeProject(() => (h ? h.pt() : S.D)), magnet: [{ onto: toCircle, within: M.SNAP }] });
    return h;
  }
  const PLACE_WORD = { outside: 'outside', on: 'on the circle', inside: 'inside' };

  const FOUR_ITEMS = [{ id: 'always', text: 'Always' }, { id: 'some', text: 'Sometimes' }, { id: 'never', text: 'Never' }];
  const FOUR_SAY = {
    some: 'Right: sometimes. Three of the corners already fix the circle, and the fourth may or may not land on it. Try it.',
    other: 'Sometimes. Three of the corners already fix the circle, and the fourth may or may not land on it. Try it.',
  };
  beat('four-guess', {
    learn: 'Any three points not on a line share one circle (Circumcircle Theorem). Do four points, the corners of a quadrilateral, always share one?',
    teach: 'Tap Always, Sometimes or Never.',
    ask: 'Three points not on a line always lie on one circle. Do the four corners of a quadrilateral always lie on one circle?',
    answer: 'Sometimes. Three of the corners already fix one circle, and the fourth corner may or may not land on it.',
  }, async (ctx) => {
    ctx.say();
    const w0 = S.hookW; S.hookW = null;
    await ctx.play(group([w0 && w0.hide(), fadeAnim([S.fig.mobs, S.endDots, S.stanceQuad, S.stanceCirc.mob, S.note.lab], 0.6)]));
    await wipe(ctx, 0.1);
    S.fig = null; S.note = null;
    mainFig(ctx, M.OUT);
    camNow(ctx, M.BOX);
    await ctx.play(AnimGroup([S.P.A.show(), S.P.B.show(), S.P.C.show()]));
    await ctx.play(S.circ.show({ runTime: 1.2 }));
    await ctx.play(S.P.D.show());
    await ctx.play(S.P.D.flash());
    const w = (S.fourW = options(ctx, FOUR_ITEMS, { layout: 'row' }));
    await ctx.play(group([cam(ctx, M.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'some' });
    say(ctx, g === 'some' ? FOUR_SAY.some : FOUR_SAY.other, 'Drag D on the next step.');
    await ctx.play(w.reveal('some'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // drag D outside, onto and inside the circle
  const DRAG_DONE = 'Only when D sits exactly on the circle do all four corners share one circle. Anywhere else, the circle misses D.';
  beat('drag-d', {
    learn: 'The circle through A, B and C is fixed. Drag D outside it, onto it and inside it. When do all four corners share that circle?',
    teach: 'Drag the white dot D to all three places.',
    ask: 'Where can the fourth corner D be, compared with the circle through A, B and C?',
    answer: 'Outside it, on it or inside it. Only when D is exactly on the circle do all four corners lie on one circle.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    if (!st.places) st.places = [];
    const w = S.fourW; S.fourW = null;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'place', text: () => `D is: ${PLACE_WORD[FIG.place(S.D)]}`, color: K.white },
      { id: 'places', text: () => `places: ${st.places.length} of 3`, color: K.muted },
    ]));
    await ctx.play(group([w && w.hide(), cam(ctx, M.BOX, R.inset(), 0.7)]));
    const h = (S.hD = freeHandle(ctx));
    await ctx.play(showSides());
    await ctx.play(AnimGroup([h.show(), R.show()]));
    if (st.p) { h.setDraft(st.p); S.D = st.p.slice(); }
    if (st.places.length >= 3) say(ctx, DRAG_DONE, 'All three places visited.');
    if (ctx.rebuilding) { h.lock(); return; }
    h.on((e) => {
      if (e.restored) return;
      S.D = e.p.slice(); st.p = e.p.slice();
      if (e.released) {
        const pl = FIG.place(S.D);
        if (!st.places.includes(pl)) {
          st.places.push(pl);
          if (st.places.length === 3) say(ctx, DRAG_DONE, 'All three places visited.');
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.places.length >= 3 });
    h.lock();
    await leave(ctx);
  });

  beat('cyclic-quad', {
    learn: 'A quadrilateral whose four corners all lie on one circle is a *cyclic quadrilateral*. Every triangle is cyclic, but quadrilaterals can fail.',
    teach: 'Read the new label.',
    ask: 'What is a cyclic quadrilateral? Is every quadrilateral cyclic?',
    answer: 'A quadrilateral whose four vertices all lie on one circle. Unlike triangles, which are all cyclic, a quadrilateral is cyclic only when its fourth corner lands on the circle through the other three.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hD && S.hD.hide(), cam(ctx, M.BOX, {}, 0.7)]));
    S.hD = null;
    await ctx.play(tween('D', M.D, 1.2));
    for (const m of S.sides) m.style.width = lw(ctx) + 1.5;
    await ctx.play(AnimGroup([S.circ.flash(), Indicate(S.sides, { scale: 1.02, runTime: 0.8 })]));
    // on a phone the label sets on two lines, so it stays clear of sides AD and BC
    S.cWord = words(ctx, 'cyclic quadrilateral', [0.1, -0.1], K.white, ctx.narrow ? { size: 14, width: 100 } : { size: 19 });
    await ctx.play(Write(S.cWord, { runTime: 0.8 }));
  });

  beat('opposite', {
    learn: 'As in any quadrilateral, A and C aren’t joined by a side, so $\\angle A$ and $\\angle C$ are opposite angles. $\\angle B$ and $\\angle D$ are the other opposite pair.',
    teach: 'Look at the gold and pink angle marks.',
    ask: 'Which angles of quadrilateral ABCD are opposite angles?',
    answer: '∠A and ∠C (their corners are not joined by a side), and ∠B and ∠D.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.cWord, 0.5));
    S.cWord = null;
    for (const m of S.sides) m.style.width = lw(ctx);
    S.mk = { A: mark(ctx, fA, fB, fD, K.gold), C: mark(ctx, fC, fD, fB, K.pink), B: mark(ctx, fB, fC, fA, K.muted, { width: 1.8 }), D: mark(ctx, fD, fA, fC, K.muted, { width: 1.8 }) };
    await ctx.play(S.mk.A.show());
    await ctx.play(S.mk.C.show());
    await ctx.play(AnimGroup([S.mk.B.show(), S.mk.D.show()]));
  });

  // ================================================================== the sum of opposite angles: slide D
  const SUM_ITEMS = [{ id: 'grows', text: 'It keeps growing' }, { id: 'wobbles', text: 'It changes, up and down' }, { id: 'same', text: 'It stays the same' }];
  const sumOptions = (ctx) => options(ctx, SUM_ITEMS);
  beat('sum-guess', {
    learn: 'If D slides along the circle, $\\angle A$ and $\\angle C$ both change. What happens to their sum, ${\\measuredangle A + \\measuredangle C}\\text{?}$',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'As D slides along the circle, what happens to the sum of the opposite angles, ∡A + ∡C?',
    answer: 'Held for one step: it stays the same, 180° (judged after the slide).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.sumW = sumOptions(ctx));
    await ctx.play(group([cam(ctx, M.BOX, w.inset(), 0.7), w.show()]));
    S.sumPick = await ctx.ask(w, { default: 'same' });
    say(ctx, 'Saved. Now slide D along the circle and watch the sum.', 'Your guess is saved for the next step.');
    await ctx.wait(1.2);
  });

  const SLIDE_SAY = {
    same: 'Right. The sum stays at 180°: in a cyclic quadrilateral, the opposite angles $\\angle A$ and $\\angle C$ are supplementary.',
    other: 'Each angle changes, but one grows exactly as much as the other shrinks. The sum stays at 180°: the angles are supplementary.',
  };
  beat('slide-d', {
    learn: 'Slide D along the circle. $\\measuredangle A$ and $\\measuredangle C$ change as it moves, but watch their sum in the readout.',
    teach: 'Drag D to three spots on the circle.',
    ask: 'As D slides along the circle, what do ∡A, ∡C and their sum do?',
    answer: '∡A and ∡C change (one grows as the other shrinks), but ∡A + ∡C stays 180°: in a cyclic quadrilateral the opposite angles are supplementary. (The guess from the step before is judged here.)',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, w = S.sumW;
    if (!st.spots) st.spots = [];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'A', label: ang('A'), value: angOf('A'), unit: '°', dp: 0, color: K.gold },
      { id: 'C', label: ang('C'), value: angOf('C'), unit: '°', dp: 0, color: K.pink },
      { id: 'sum', label: `${ang('A')} + ${ang('C')}`, sum: ['A', 'C'], unit: '°', total: 180 },
      { id: 'spots', text: () => `spots: ${st.spots.length} of 3`, color: K.muted },
    ]));
    await ctx.play(group([cam(ctx, M.BOX, merge(w.inset(), R.inset()), 0.7), R.show()]));
    let h = null;
    h = S.hD = CH13.handle(ctx.scene, S.D, { id: 'D', aria: 'Drag point D along the circle', project: CH13.onCircle(M.O, M.R, M.SLIDE) });
    await ctx.play(h.show());
    const judge = () => {
      say(ctx, S.sumPick === 'same' ? SLIDE_SAY.same : SLIDE_SAY.other, 'The sum stays at 180°.');
      ctx.scene.play(w.reveal('same'));
    };
    if (st.p) { h.setDraft(st.p); S.D = st.p.slice(); }
    if (ctx.rebuilding) { h.lock(); if (st.spots.length >= 3) judge(); return; }
    if (st.spots.length >= 3) judge();
    h.on((e) => {
      if (e.restored) return;
      S.D = e.p.slice(); st.p = e.p.slice();
      if (e.released && st.spots.length < 3) {
        const d = heading(M.O, S.D);
        if (st.spots.every((s) => Math.abs(((d - s + 540) % 360) - 180) >= M.SLIDE.gap - 1e-6)) {
          st.spots.push(d);
          if (st.spots.length === 3) judge();
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.spots.length >= 3 });
    h.lock();
    await leave(ctx);
  });

  beat('both-pairs', {
    learn: 'The other pair does the same: ${\\measuredangle B + \\measuredangle D = 180^\\circ}$. The four angles add to 360°, so the second pair gets the 180° left over.',
    teach: 'Watch the readout for the other pair.',
    ask: 'In a cyclic quadrilateral, what do ∠B and ∠D add to, and why?',
    answer: '180° too. A quadrilateral’s four angles add to 360° (Quadrilateral Angle Sum Theorem), so once ∡A + ∡C = 180°, the other pair has the remaining 180°.',
  }, async (ctx) => {
    ctx.tint([['\\angle B', K.gold, 'tex'], ['\\measuredangle B', K.gold, 'tex'], ['\\angle D', K.pink, 'tex'], ['\\measuredangle D', K.pink, 'tex']]);
    ctx.say();
    const w = S.sumW; S.sumW = null;
    const R0 = S.read;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'B', label: ang('B'), value: angOf('B'), unit: '°', dp: 0, color: K.gold },
      { id: 'D', label: ang('D'), value: angOf('D'), unit: '°', dp: 0, color: K.pink },
      { id: 'sum', label: `${ang('B')} + ${ang('D')}`, sum: ['B', 'D'], unit: '°', total: 180 },
    ]));
    await ctx.play(group([w && w.hide(), R0 && R0.hide(), S.hD && S.hD.hide(), cam(ctx, M.BOX, R.inset(), 0.7)]));
    S.hD = null;
    S.mk.A.set({ color: K.muted, width: 1.8 }); S.mk.C.set({ color: K.muted, width: 1.8 });
    S.mk.B.set({ color: K.gold, width: 2.5 }); S.mk.D.set({ color: K.pink, width: 2.5 });
    await ctx.play(AnimGroup([S.mk.B.flash(), S.mk.D.flash(), R.show()]));
  });

  // ================================================================== why: inscribed angles
  beat('proof-need', {
    learn: 'Why is it always 180°? We need to tie $\\angle A$ and $\\angle C$ to something that stays put while D moves. The circle is the place to look.',
    teach: 'Look at the circle the four corners sit on.',
    ask: 'To explain why ∡A + ∡C is always 180°, what do we need?',
    answer: 'Something fixed that both angles depend on. The angles’ corners sit on the circle, so the circle itself (its arcs) is the natural candidate.',
  }, async (ctx) => {
    ctx.tint([['\\angle B', null], ['\\measuredangle B', null], ['\\angle D', null], ['\\measuredangle D', null]]);
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), cam(ctx, M.BOX, {}, 0.7)]));
    S.mk.B.set({ color: K.muted, width: 1.8 }); S.mk.D.set({ color: K.muted, width: 1.8 });
    S.mk.A.set({ color: K.gold, width: 2.5 }); S.mk.C.set({ color: K.pink, width: 2.5 });
    await ctx.play(tweenOnCircle('D', M.deg.D, 1));
    await ctx.play(S.circ.flash());
  });

  const IDEA_ITEMS = [{ id: 'insc', text: 'An inscribed angle is half its arc' }, { id: 'radii', text: 'All radii are equal' }, { id: 'tan', text: 'A tangent is ⊥ to the radius' }];
  const IDEA_SAY = {
    insc: 'Right: the Inscribed Angle Theorem. $\\angle A$ and $\\angle C$ are inscribed angles, so each is half of the arc it intercepts.',
    other: 'That doesn’t give the size of an angle on the circle. $\\angle A$ is an inscribed angle, so it is half of its arc (Inscribed Angle Theorem).',
  };
  beat('proof-idea', {
    learn: 'Which fact about circles gives the size of an angle like $\\angle A$, whose corner sits on the circle and whose sides are chords?',
    teach: 'Tap one of the three fact boxes below.',
    ask: 'Which fact about circles gives the size of an angle whose vertex is on the circle?',
    answer: 'The Inscribed Angle Theorem: an inscribed angle is half of the arc it intercepts. ∠A and ∠C are both inscribed angles. Equal radii and the tangent fact say nothing about such an angle’s size.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.ideaW = options(ctx, IDEA_ITEMS));
    await ctx.play(group([cam(ctx, M.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'insc' });
    say(ctx, g === 'insc' ? IDEA_SAY.insc : IDEA_SAY.other, 'The Inscribed Angle Theorem.');
    await ctx.play(w.reveal('insc'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // the two arcs: DCB (teal, from B counterclockwise to D) and BAD (lavender, from D to B)
  const hB = () => heading(M.O, M.B), hD = () => heading(M.O, S.D);
  const eqs = (ctx) => FIG.eqs(ctx, { slots: 2, width: ctx.uiScale > 1 ? 300 : 320 });
  beat('arc-a', {
    learn: '$\\angle A$ intercepts arc DCB, the teal arc across the circle from it. So $\\measuredangle A$ is half of arc DCB.',
    teach: 'Follow ∠A’s sides to the teal arc.',
    ask: 'Which arc does ∠A intercept, and how big is ∠A?',
    answer: 'Arc DCB, between B and D on the side away from A. By the Inscribed Angle Theorem, ∡A = ½ m arc DCB.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ideaW; S.ideaW = null;
    const Q = (S.eqs = eqs(ctx));
    await ctx.play(group([w && w.hide(), cam(ctx, M.BOX, Q.inset(), 0.7)]));
    await ctx.play(AnimGroup([segFlash(fA, fB, K.gold, 0.8), segFlash(fA, fD, K.gold, 0.8)]));
    S.arcT = FIG.arc(M.O, M.R, hB, hD, { color: K.teal, width: ctx.narrow ? 4 : 5, z: 6 });
    S.arcTLab = glabel(ctx, `\\overgroup{${rm('DCB')}}`, polar(M.O, 3.85, 330), { color: K.teal });
    await ctx.play(Create(S.arcT, { runTime: 1 }));
    await ctx.play(Write(S.arcTLab, { runTime: 0.5 }));
    await ctx.play(Q.write('l1', `${gold(ang('A'))} = ${HALF}\\,${teal(og('DCB'))}`, 0));
  });

  beat('arc-c', {
    learn: '$\\angle C$ intercepts the other arc, BAD, shown in lavender. So $\\measuredangle C$ is half of arc BAD.',
    teach: 'Follow ∠C’s sides to the lavender arc.',
    ask: 'Which arc does ∠C intercept, and how big is ∠C?',
    answer: 'Arc BAD, the rest of the circle. By the Inscribed Angle Theorem, ∡C = ½ m arc BAD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([segFlash(fC, fB, K.pink, 0.8), segFlash(fC, fD, K.pink, 0.8)]));
    S.arcL = FIG.arc(M.O, M.R, hD, hB, { color: K.lav, width: ctx.narrow ? 4 : 5, z: 6 });
    S.arcLLab = glabel(ctx, `\\overgroup{${rm('BAD')}}`, polar(M.O, 3.95, 158), { color: K.lav });
    await ctx.play(Create(S.arcL, { runTime: 1 }));
    await ctx.play(Write(S.arcLLab, { runTime: 0.5 }));
    await ctx.play(S.eqs.write('l2', `${pink(ang('C'))} = ${HALF}\\,${lav(og('BAD'))}`, 1));
  });

  const L_SUM = `${gold(ang('A'))} + ${pink(ang('C'))}`;
  beat('add', {
    learn: 'Add the two lines: the angles on the left, the halves on the right. Adding equal amounts to equal amounts keeps them equal.',
    teach: 'Watch the second line join the first.',
    ask: 'What do we get by adding the two equations?',
    answer: '∡A + ∡C = ½ m arc DCB + ½ m arc BAD (equals added to equals are equal).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, l2 = Q.drop('l2');
    await ctx.play(AnimGroup([Q.morph('l1', `${L_SUM} = ${HALF}\\,${teal(og('DCB'))} + ${HALF}\\,${lav(og('BAD'))}`, { extra: [l2], runTime: 1.4 }), FadeOut(l2, { runTime: 0.7 })]));
    kill(l2);
  });

  beat('factor', {
    learn: 'Both halves on the right have a ½, so take it out once: the sum of the angles is half of the two arcs together.',
    teach: 'Watch the two halves merge into one.',
    ask: 'How can the right side be written with a single ½?',
    answer: '½ m arc DCB + ½ m arc BAD = ½(m arc DCB + m arc BAD), by the distributive property.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('l1', `${L_SUM} = ${HALF}\\big(${teal(og('DCB'))} + ${lav(og('BAD'))}\\big)`, { key: [[HALF, HALF]], runTime: 1.2 }));
  });

  beat('whole', {
    learn: 'Together the two arcs make the whole circle, which measures 360°. Half of 360° is 180°, wherever D sits.',
    teach: 'Watch 360° fly into the equation.',
    ask: 'Why is ½(m arc DCB + m arc BAD) always 180°?',
    answer: 'The two arcs together make the whole circle, which measures 360°, wherever D is. Half of 360° is 180°, so ∡A + ∡C = 180°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate(S.arcT, { scale: 1.03, runTime: 0.8 }), Indicate(S.arcL, { scale: 1.03, runTime: 0.8 })]));
    S.l360 = glabel(ctx, '360^\\circ', polar(M.O, 3.75, 72));
    await ctx.play(Write(S.l360, { runTime: 0.6 }));
    await ctx.play(S.eqs.morph('l1', `${L_SUM} = ${HALF}\\big(360^\\circ\\big)`, { extra: [S.l360], key: [[`${og('DCB')} + ${og('BAD')}`, null]], runTime: 1.3 }));
    await ctx.play(S.eqs.write('l2', `${L_SUM} = 180^\\circ`, 1));
  });

  // ================================================================== ZEUS
  const Z = FIG.ZEUS;
  const fZ = (k) => () => Z[k];
  const ZEUS_ITEMS = [{ id: 'n95', text: '95°' }, { id: 'n190', text: '190°' }, { id: 'n65', text: '65°' }, { id: 'n85', text: '85°' }];
  const ZEUS_SAY = {
    n95: 'Right. $\\angle Z$ intercepts arc EUS, which is 60° + 130° = 190°, and an inscribed angle is half its arc: 95°.',
    n190: '190° is the whole arc EUS. $\\angle Z$ is an inscribed angle, so it is half of that: 95°.',
    n65: '$\\angle Z$ intercepts all of arc EUS, 60° + 130° = 190°, not just arc US. Half of 190° is 95°.',
    n85: 'That’s the angle across from Z. $\\angle Z$ intercepts arc EUS, 60° + 130° = 190°, so it measures 95°.',
  };
  const ZEUS_TINT = [['\\angle Z', K.gold, 'tex'], ['\\measuredangle Z', K.gold, 'tex'], ['\\angle U', K.pink, 'tex'], ['\\measuredangle U', K.pink, 'tex'], ['EUS', K.teal]];
  beat('zeus', {
    learn: 'ZEUS is a cyclic quadrilateral. Arc EU measures 60° and arc US measures 130°. What is $\\measuredangle Z$?',
    teach: 'Tap one of the four angle boxes below.',
    ask: 'ZEUS is cyclic; arc EU = 60° and arc US = 130°. What is ∡Z?',
    answer: '95°. ∠Z intercepts arc EUS = 60° + 130° = 190°, and an inscribed angle is half of its arc. 190° forgets to halve; 65° halves only arc US; 85° is ∡U.',
  }, async (ctx) => {
    ctx.tint(ZEUS_TINT);
    ctx.say();
    await wipe(ctx, 0.6);
    S.mk = null; S.eqs = null; S.P = null;
    camNow(ctx, WD.ZEUS.BOX);
    S.circ = CH13.circle(ctx.scene, { c: M.O, r: M.R, color: K.white, width: lw(ctx), z: 4 });
    const order = ['Z', 'E', 'U', 'S'];
    S.zP = Object.fromEntries(order.map((k) => [k, ptMob(ctx, fZ(k), k, { dir: heading(M.O, Z[k]) })]));
    S.zSides = order.map((k, i) => segMob(fZ(k), fZ(order[(i + 1) % 4]), K.white, lw(ctx)));
    await ctx.play(S.circ.show({ runTime: 1 }));
    await ctx.play(AnimGroup([...order.map((k) => S.zP[k].show()), LaggedStart(S.zSides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    S.z60 = glabel(ctx, '60^\\circ', polar(M.O, 3.7, 310));
    S.z130 = glabel(ctx, '130^\\circ', polar(M.O, 3.75, 45));
    await ctx.play(AnimGroup([Write(S.z60, { runTime: 0.6 }), Write(S.z130, { runTime: 0.6 })]));
    S.zMk = mark(ctx, fZ('Z'), fZ('E'), fZ('S'), K.gold);
    S.zQ = qmark(ctx, () => S.zMk.mid(2.4), K.gold);
    await ctx.play(S.zMk.show());
    await ctx.play(FadeIn(S.zQ, { runTime: 0.5 }));
    const w = (S.zW = options(ctx, ZEUS_ITEMS, { layout: 'row' }));
    await ctx.play(group([cam(ctx, WD.ZEUS.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'n95' });
    say(ctx, ZEUS_SAY[g] || ZEUS_SAY.n95, 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('n95'));
    S.zArc = FIG.arc(M.O, M.R, () => WD.ZEUS.deg.E, () => WD.ZEUS.deg.S + 360, { color: K.teal, width: ctx.narrow ? 4 : 5, z: 6 });
    S.z95 = glabel(ctx, '95^\\circ', () => S.zMk.mid(2.5), { color: K.truth });
    await ctx.play(Create(S.zArc, { runTime: 0.9 }));
    await ctx.play(AnimGroup([FadeOut(S.zQ, { runTime: 0.4 }), Write(S.z95, { runTime: 0.5 })]));
    S.zQ = null;
    await ctx.wait(1.0); // a moment with the answer before Continue
  });

  beat('zeus-u', {
    learn: 'ZEUS is cyclic, so its opposite angles $\\angle Z$ and $\\angle U$ are supplementary. Put in $\\measuredangle Z = 95^\\circ$ and solve.',
    teach: 'Watch 95° move into the equation.',
    ask: 'Using ∡Z = 95°, what is ∡U, and why?',
    answer: '85°. ZEUS is cyclic, so its opposite angles are supplementary: ∡Z + ∡U = 180°, so ∡U = 180° − 95° = 85°.',
  }, async (ctx) => {
    ctx.say();
    const w = S.zW; S.zW = null;
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 290 }));
    await ctx.play(group([w && w.hide(), cam(ctx, WD.ZEUS.BOX, Q.inset(), 0.7)]));
    S.uMk = mark(ctx, fZ('U'), fZ('S'), fZ('E'), K.pink);
    await ctx.play(S.uMk.show());
    await ctx.play(Q.write('l1', `${gold(ang('Z'))} + ${pink(ang('U'))} = 180^\\circ`, 0));
    await ctx.wait(0.3);
    await ctx.play(Q.morph('l1', `${gold('95^\\circ')} + ${pink(ang('U'))} = 180^\\circ`, { extra: [S.z95], key: [[ang('Z'), null]], runTime: 1.2 }));
    await ctx.play(Q.write('l2', `${pink(ang('U'))} = 180^\\circ - 95^\\circ = 85^\\circ`, 1));
  });

  // ================================================================== the converse
  const CONV_TINT = [['\\angle B', K.gold, 'tex'], ['\\measuredangle B', K.gold, 'tex'], ['\\angle D', K.pink, 'tex'], ['\\measuredangle D', K.pink, 'tex']];
  beat('converse-q', {
    learn: 'Now turn it around. If ${\\measuredangle B + \\measuredangle D = 180^\\circ}$, must all four corners lie on one circle? First, let’s move D off the circle.',
    teach: 'Watch D lift off the circle.',
    ask: 'What is the converse of “in a cyclic quadrilateral, opposite angles are supplementary”?',
    answer: 'If one pair of opposite angles adds to 180°, then the four corners lie on one circle. Whether that is true is checked next.',
  }, async (ctx) => {
    ctx.tint([...ZEUS_TINT.map(([p]) => [p, null]), ...CONV_TINT]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eqs = null;
    mainFig(ctx, M.D);
    camNow(ctx, M.BOX);
    await ctx.play(AnimGroup([S.circ.show({ runTime: 1 }), S.P.A.show(), S.P.B.show(), S.P.C.show(), S.P.D.show()]));
    await ctx.play(showSides());
    S.mk = { B: mark(ctx, fB, fC, fA, K.gold), D: mark(ctx, fD, fA, fC, K.pink) };
    await ctx.play(AnimGroup([S.mk.B.show(), S.mk.D.show()]));
    await ctx.play(tween('D', M.OUT, 1.4));
  });

  const FREE_DONE = 'Outside, the sum is under 180°; inside, it’s over 180°. Only with D on the circle is it exactly 180°.';
  beat('free-d', {
    learn: 'Drag D outside the circle, onto it and inside it. Watch $\\measuredangle B + \\measuredangle D$ each time.',
    teach: 'Drag the white dot D to all three places.',
    ask: 'How does ∡B + ∡D depend on where D is: outside, on or inside the circle?',
    answer: 'Outside the circle the sum is less than 180°, inside it is more than 180°, and only with D on the circle is it exactly 180°.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    if (!st.places) st.places = [];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'place', text: () => `D is: ${PLACE_WORD[FIG.place(S.D)]}`, color: K.white },
      { id: 'B', label: ang('B'), value: angOf('B'), unit: '°', dp: 0, color: K.gold },
      { id: 'D', label: ang('D'), value: angOf('D'), unit: '°', dp: 0, color: K.pink },
      { id: 'sum', label: `${ang('B')} + ${ang('D')}`, sum: ['B', 'D'], unit: '°', total: 180 },
      { id: 'places', text: () => `places: ${st.places.length} of 3`, color: K.muted },
    ]));
    await ctx.play(group([cam(ctx, M.BOX, R.inset(), 0.7), R.show()]));
    const h = (S.hD = freeHandle(ctx));
    await ctx.play(h.show());
    if (st.p) { h.setDraft(st.p); S.D = st.p.slice(); }
    if (st.places.length >= 3) say(ctx, FREE_DONE, 'All three places visited.');
    if (ctx.rebuilding) { h.lock(); return; }
    h.on((e) => {
      if (e.restored) return;
      S.D = e.p.slice(); st.p = e.p.slice();
      if (e.released) {
        const pl = FIG.place(S.D);
        if (!st.places.includes(pl)) {
          st.places.push(pl);
          if (st.places.length === 3) say(ctx, FREE_DONE, 'All three places visited.');
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.places.length >= 3 });
    h.lock();
    await leave(ctx);
  });

  // ---- the indirect proof (no measurements: the supposed figure cannot exist)
  const fE = () => FIG.secondCross(M.A, S.D, M.O, M.R);
  beat('indirect-need', {
    learn: 'To prove it, use an indirect proof. Suppose $\\measuredangle B + \\measuredangle D = 180^\\circ$, but D is outside the circle, and look for a contradiction.',
    teach: 'Look at D outside the circle.',
    ask: 'How does an indirect proof of the converse begin?',
    answer: 'By supposing the opposite of what we want: ∡B + ∡D = 180°, but D is not on the circle through A, B and C. First take D outside, and look for a contradiction.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hD && S.hD.hide(), cam(ctx, M.BOX, {}, 0.7)]));
    S.hD = null;
    await ctx.play(tween('D', M.OUT, 0.8));
    S.suppose = words(ctx, 'suppose', [-0.9, 3.85]);
    await ctx.play(Write(S.suppose, { runTime: 0.6 }));
  });

  beat('indirect-idea', {
    learn: 'All we know is about corners on a circle, and D isn’t on it. Is there a point on the circle that could stand in for D?',
    teach: 'Think: which point could stand in for D?',
    ask: 'What point could take D’s place, so that the first result applies?',
    answer: 'A point on the circle and on side AD: where AD crosses the circle. Its quadrilateral with A, B and C is cyclic.',
  }, async (ctx) => {
    ctx.say();
    S.iQ = qmark(ctx, polar(M.O, 2.35, 145));
    await ctx.play(FadeIn(S.iQ, { runTime: 0.6 }));
    await ctx.play(Indicate(S.iQ, { scale: 1.3, runTime: 0.8 }));
    await ctx.wait(1.2);
  });

  beat('indirect-e', {
    learn: 'Side AD crosses the circle at E. A, B, C and E lie on the circle, so $\\angle B$ and $\\angle AEC$, opposite angles of ABCE, are supplementary.',
    teach: 'Watch E and the segment EC appear.',
    ask: 'Why are ∠B and ∠AEC supplementary?',
    answer: 'E is where AD crosses the circle, so ABCE is a cyclic quadrilateral, and ∠B and ∠AEC are its opposite angles: they are supplementary (the first half of the theorem).',
  }, async (ctx) => {
    ctx.tint([['\\angle AEC', K.peri, 'tex'], ['\\measuredangle AEC', K.peri, 'tex']]);
    ctx.say();
    await ctx.play(fadeAnim([S.iQ], 0.4));
    S.iQ = null;
    await ctx.play(segFlash(fA, fD, K.white, 0.9));
    S.Ept = ptMob(ctx, fE, 'E', { dir: () => heading(M.O, fE()) + 28 });
    await ctx.play(S.Ept.show());
    S.sDE = segMob(fD, fE, K.white, lw(ctx), 8, '6 5'); // AD past E (inside the circle case: past D)
    S.sEC = segMob(fE, fC, K.white, lw(ctx), 8);
    ctx.scene.add(S.sDE);
    await ctx.play(Create(S.sEC, { runTime: 0.7 }));
    S.mk.E = mark(ctx, fE, fA, fC, K.peri);
    await ctx.play(S.mk.E.show());
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 3, width: 250 }));
    await ctx.play(cam(ctx, M.BOX, Q.inset(), 0.7));
    await ctx.play(Q.write('l1', `${gold(ang('B'))} + ${peri(ang('AEC'))} = 180^\\circ`, 0));
  });

  beat('indirect-eq', {
    learn: '$\\angle B$ and $\\angle D$ are supplementary too: we supposed so. Two angles with the same supplement are equal (Supplement Theorem).',
    teach: 'Watch two equations become one.',
    ask: 'What follows from ∡B + ∡AEC = 180° and ∡B + ∡D = 180°?',
    answer: '∡AEC = ∡D: both angles are supplements of ∠B, and two angles with the same supplement are equal (Supplement Theorem).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.write('l2', `${gold(ang('B'))} + ${pink(ang('D'))} = 180^\\circ`, 1));
    await ctx.wait(0.4);
    const l2 = Q.drop('l2');
    await ctx.play(AnimGroup([Q.morph('l1', `${peri(ang('AEC'))} = ${pink(ang('D'))}`, { extra: [l2], key: [[ang('B'), null], ['+', null], ['180^\\circ', null]], runTime: 1.4 }), FadeOut(l2, { runTime: 0.8 })]));
    kill(l2);
  });

  beat('contradiction', {
    learn: 'A, E and D lie on one line, so $\\angle AEC$ is an exterior angle of △ECD: larger than $\\angle D$ (Exterior Angle Theorem). It can’t equal it.',
    teach: 'Find the exterior angle at E.',
    ask: 'Why can’t ∡AEC equal ∡D?',
    answer: 'A, E and D lie on one line with E between A and D, so ∠AEC is an exterior angle of △ECD and ∠D is one of its remote interior angles. An exterior angle is larger than either remote interior angle (Exterior Angle Theorem): ∡AEC > ∡D. That contradicts ∡AEC = ∡D, so D cannot be outside.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(segFlash(fA, fD, K.white, 0.9)); // A, E and D on one line: AE extends side DE
    S.triECD = shade([fE, fC, fD], 0.16);
    await ctx.play(FadeIn(S.triECD, { runTime: 0.6 }));
    await ctx.play(S.mk.E.flash());
    await ctx.play(S.mk.D.flash());
    await ctx.play(S.eqs.write('l2', `${peri(ang('AEC'))} > ${pink(ang('D'))}`, 1));
    await ctx.play(S.eqs.write('l3', '\\text{they can’t both be true}', 2, K.muted));
  });

  beat('confess', {
    learn: 'I have to confess: I skipped a case. If D is inside, E lies past D on line AD, so $\\angle D$ is the exterior angle of △ECD: ${\\measuredangle D > \\measuredangle AEC}$.',
    teach: 'Watch D move inside the circle.',
    ask: 'What case did the proof skip, and how is it handled?',
    answer: 'D inside the circle. Then E lies beyond D on ray AD, ∠D (that is, ∠ADC) is an exterior angle of △ECD and ∠AEC a remote interior angle, so ∡D > ∡AEC. With ∡AEC = ∡D that is again a contradiction.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.suppose], 0.5));
    S.suppose = null;
    await ctx.play(tween('D', M.IN, 2));
    await ctx.play(S.mk.D.flash());
    await ctx.play(S.eqs.morph('l2', `${pink(ang('D'))} > ${peri(ang('AEC'))}`, { runTime: 1.2 }));
  });

  beat('card', {
    learn: 'So D is neither outside nor inside: it’s on the circle. Both directions together make the Cyclic Quadrilateral Theorem.',
    teach: 'Read the theorem card.',
    ask: 'What does the Cyclic Quadrilateral Theorem say?',
    answer: 'A quadrilateral’s four corners lie on one circle if and only if one pair of its opposite angles is supplementary. “Only if” was proved with inscribed angles; “if” with the indirect proof.',
  }, async (ctx) => {
    ctx.tint([['\\angle AEC', null], ['\\measuredangle AEC', null]]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([fadeAnim([Q.mobs, S.triECD, S.Ept.mobs, S.sDE, S.sEC, S.mk.E], 0.6)]));
    S.triECD = null; S.Ept = null; S.sDE = null; S.sEC = null;
    await ctx.play(tweenOnCircle('D', M.deg.D, 1.2));
    await ctx.play(S.circ.flash());
    const C = (S.card = CH8.card(ctx.scene, Object.assign({ place: ctx.narrow ? 'bottom' : 'right' }, CARD)));
    await ctx.play(group([cam(ctx, M.BOX, C.inset(), 0.7), C.show()]));
  });

  // ================================================================== MARS: every isosceles trapezoid is cyclic
  const MS = WD.MARS;
  const fm = (k) => () => MS[k];
  const MARS_TINT = [['\\angle M', K.gold, 'tex'], ['\\measuredangle M', K.gold, 'tex'], ['\\angle R', K.pink, 'tex'], ['\\measuredangle R', K.pink, 'tex']];
  beat('mars-need', {
    learn: 'Is every isosceles trapezoid cyclic? Take MARS, with parallel bases MA and SR. It is cyclic if opposite angles, like $\\angle M$ and $\\angle R$, add to 180°.',
    teach: 'Look at the marks at M and R.',
    ask: 'To show that isosceles trapezoid MARS is cyclic, what do we need?',
    answer: 'By the Cyclic Quadrilateral Theorem, one pair of opposite angles that add to 180°, for example ∡M + ∡R = 180°. Nothing yet says they do: that is what the next steps find.',
  }, async (ctx) => {
    ctx.tint([...CONV_TINT.map(([p]) => [p, null]), ...MARS_TINT]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.card = null; S.mk = null; S.P = null;
    camNow(ctx, MS.BOX);
    const order = ['M', 'A', 'R', 'S'], dirs = { M: 225, A: -45, R: 45, S: 135 };
    S.mP = order.map((k) => ptMob(ctx, fm(k), k, { dir: dirs[k] }));
    S.mSides = order.map((k, i) => segMob(fm(k), fm(order[(i + 1) % 4]), K.white, lw(ctx)));
    await ctx.play(AnimGroup([...S.mP.map((p) => p.show()), LaggedStart(S.mSides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    S.mMarks = [ticks(ctx, MS.M, MS.S, 1), ticks(ctx, MS.A, MS.R, 1), CH7.par(ctx.scene, MS.M, MS.A, 1, { color: K.white }), CH7.par(ctx.scene, MS.S, MS.R, 1, { color: K.white })];
    await ctx.play(AnimGroup(S.mMarks.map((m) => m.show())));
    S.mMk = { M: mark(ctx, fm('M'), fm('A'), fm('S'), K.gold), R: mark(ctx, fm('R'), fm('S'), fm('A'), K.pink) };
    await ctx.play(S.mMk.M.show());
    await ctx.play(S.mMk.R.show());
    // the goal, gray with a question mark over its equals sign until the steps reach it
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 3, width: 230 }));
    await ctx.play(cam(ctx, MS.BOX, Q.inset(), 0.7));
    await ctx.play(Q.write('goal', `${gold(ang('M'))} + ${pink(ang('R'))} \\overset{?}{=} 180^\\circ`, 0, K.muted));
  });

  beat('mars', {
    learn: 'Start with the parallel bases. $\\angle M$ and ∠S are on the same side of leg MS, so they add to 180° (Same-Side Interior Angles Property).',
    teach: 'Look at the marks at M and S.',
    ask: 'In isosceles trapezoid MARS with bases MA and SR, why do ∠M and ∠S add to 180°?',
    answer: 'MA ∥ SR, and ∠M and ∠S are interior angles on the same side of the transversal MS, so they are supplementary (Same-Side Interior Angles Property).',
  }, async (ctx) => {
    ctx.say();
    S.mMk.S = mark(ctx, fm('S'), fm('M'), fm('R'), K.white, { width: 2 });
    await ctx.play(AnimGroup([S.mMk.S.show(), segFlash(fm('M'), fm('S'), K.white, 0.9)]));
    await ctx.play(AnimGroup([S.mMk.M.flash(), S.mMk.S.flash()]));
    await ctx.play(S.eqs.write('l1', `${gold(ang('M'))} + ${ang('S')} = 180^\\circ`, 1));
  });

  beat('mars-base', {
    learn: '∠S and $\\angle R$ are the base angles at base SR. In an isosceles trapezoid they’re equal (Isosceles Trapezoid Angles Theorem).',
    teach: 'Look at the marks at S and R.',
    ask: 'Why is ∡S = ∡R in MARS?',
    answer: 'They are the two base angles at base SR, and the base angles of an isosceles trapezoid are equal (Isosceles Trapezoid Angles Theorem).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.mMk.S.flash(), S.mMk.R.flash()]));
    await ctx.play(S.eqs.write('l2', `${ang('S')} = ${pink(ang('R'))}`, 2));
  });

  beat('mars-swap', {
    learn: 'Swap ∠S for its equal $\\angle R$: ${\\measuredangle M + \\measuredangle R = 180^\\circ}$, so MARS is cyclic. No step used its sizes, so every isosceles trapezoid is cyclic.',
    teach: 'Watch ∠R replace ∠S.',
    ask: 'Why is MARS cyclic, and why is every isosceles trapezoid?',
    answer: 'Substituting ∡R for ∡S gives ∡M + ∡R = 180°: a pair of opposite angles is supplementary, so MARS is cyclic (Cyclic Quadrilateral Theorem). No step used the trapezoid’s particular sizes, only its parallel bases and equal legs, so every isosceles trapezoid is cyclic.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, goal = Q.drop('goal');
    await ctx.play(Q.morph('l1', `${gold(ang('M'))} + ${pink(ang('R'))} = 180^\\circ`, { extra: [Q.line('l2')], key: [[ang('S'), null]], runTime: 1.2 }));
    await ctx.play(FadeOut(goal, { runTime: 0.5 })); // the goal is reached
    kill(goal);
    S.mCirc = CH13.circle(ctx.scene, { through: [MS.M, MS.A, MS.R], color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(S.mCirc.show({ runTime: 1.3 }));
  });

  // ================================================================== the hook resolved
  const HOOK_SAY = {
    yes: 'Right. Any even stance gives an isosceles trapezoid, and every isosceles trapezoid is cyclic.',
    other: 'Yes, for anyone standing evenly: the hands and feet make an isosceles trapezoid, and every isosceles trapezoid is cyclic.',
  };
  beat('pose-resolved', {
    learn: 'Standing evenly, your hands are level and your feet are level, both pairs centered on you: an isosceles trapezoid. Compare your guess.',
    teach: 'Compare your guess with the answer.',
    ask: 'Would your own hands and feet touch one circle in the second position? (The guess from the start is judged here.)',
    answer: 'Yes, for anyone standing evenly: the hands are level, the feet are level and both pairs are centered on the body, so they make an isosceles trapezoid, and every isosceles trapezoid is cyclic. Any even stance works.',
  }, async (ctx) => {
    ctx.tint(MARS_TINT.map(([p]) => [p, null]));
    ctx.say();
    await wipe(ctx, 0.6);
    S.eqs = null; S.mMk = null;
    const n = (S.note = FIG.note(ctx, NOTE));
    const w = (S.hookW = hookOptions(ctx));
    w.setDraft(S.hookPick || 'yes');
    w.lock();
    camNow(ctx, ST.BOX, merge(n.inset, w.inset()));
    S.fig = FIG.stick(ctx, ST.TWO);
    await ctx.play(AnimGroup([S.fig.show(1.2), FadeIn(n.lab, { runTime: 0.6 })]));
    stanceParts(ctx, K.white);
    await ctx.play(LaggedStart(S.endDots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.stanceQuad.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(S.stanceCirc.show({ runTime: 1.2 }));
    await ctx.play(w.show());
    await ctx.play(w.reveal('yes'));
    say(ctx, S.hookPick === 'yes' ? HOOK_SAY.yes : HOOK_SAY.other, 'Yes: hands and feet share one circle.');
    await ctx.play(S.fig.to(ST.THREE, 1.8));
    await ctx.play(S.fig.to(ST.TWO, 1.4));
  });

  // ================================================================== your turn: rhombus ECHO
  const EC = WD.ECHO;
  const fe = (k) => () => EC[k];
  // on a phone, a tighter frame so the rhombus fills the width and the 112° labels at E and H stay apart
  const ecBox = (ctx) => (ctx.narrow ? EC.PHONE_BOX : EC.BOX);
  const ecGap = (ctx) => (ctx.narrow ? 3 : 14); // on a phone the 112° labels hug their arcs, far apart on diagonal EH
  const YT_ITEMS = [{ id: 'no', text: 'No: ∡E + ∡H = 224°' }, { id: 'yesc', text: 'Yes: ∡E + ∡C = 180°' }, { id: 'yess', text: 'Yes: all four sides are equal' }];
  const YT_SAY = {
    no: 'Right. A rhombus is a parallelogram, so its opposite angles are equal: ${\\measuredangle H = 112^\\circ}$ too, and 112° + 112° = 224°, not 180°.',
    yesc: '$\\angle E$ and ∠C share the side EC, so they aren’t opposite. The opposite angles are $\\angle E$ and $\\angle H$, and they add to 224°.',
    yess: 'Equal sides aren’t the test. The opposite angles $\\angle E$ and $\\angle H$ are both 112°, adding to 224°, so ECHO is not cyclic.',
  };
  const YT_TINT = [['\\angle E', K.gold, 'tex'], ['\\measuredangle E', K.gold, 'tex'], ['\\angle H', K.pink, 'tex'], ['\\measuredangle H', K.pink, 'tex'],
    ['\\angle C', null], ['\\measuredangle C', null], ['\\angle A', null], ['\\measuredangle A', null]];
  beat('your-turn', {
    learn: 'Your turn. ECHO is a rhombus, and ${\\measuredangle E = 112^\\circ}$. Is ECHO cyclic?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'ECHO is a rhombus with ∡E = 112°. Is it cyclic?',
    answer: 'No. A rhombus is a parallelogram, so its opposite angles are equal: ∡H = 112°, and ∡E + ∡H = 224°, not 180°. The tempting “∡E + ∡C = 180°” pairs two angles that share a side, not opposite angles.',
  }, async (ctx) => {
    ctx.tint(YT_TINT);
    ctx.say();
    await wipe(ctx, 0.6);
    S.fig = null; S.note = null; S.hookW = null;
    camNow(ctx, ecBox(ctx));
    const order = ['E', 'C', 'H', 'O'], dirs = { E: 230, C: -50, H: 50, O: 130 };
    S.yP = order.map((k) => ptMob(ctx, fe(k), k, { dir: dirs[k] }));
    S.ySides = order.map((k, i) => segMob(fe(k), fe(order[(i + 1) % 4]), K.white, lw(ctx)));
    await ctx.play(AnimGroup([...S.yP.map((p) => p.show()), LaggedStart(S.ySides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    S.yTicks = order.map((k, i) => ticks(ctx, EC[k], EC[order[(i + 1) % 4]], 1));
    await ctx.play(AnimGroup(S.yTicks.map((t) => t.show())));
    S.yMk = { E: mark(ctx, fe('E'), fe('C'), fe('O'), K.gold, { label: '112^\\circ', labelColor: K.gold, labelGap: ecGap(ctx) }) };
    await ctx.play(S.yMk.E.show());
    const w = (S.ytW = options(ctx, YT_ITEMS, { markWrong: true }));
    await ctx.play(group([cam(ctx, ecBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'no' });
    say(ctx, YT_SAY[g] || YT_SAY.no, 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('no'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('your-turn-why', {
    learn: '$\\angle E$ and ∠C share side EC. In any parallelogram such angles add to 180°, so that says nothing. The test needs $\\angle E$ and $\\angle H$.',
    teach: 'Watch the circle miss O.',
    ask: 'Why is “∡E + ∡C = 180°” not a reason for ECHO to be cyclic?',
    answer: '∠E and ∠C share the side EC; in every parallelogram such consecutive angles add to 180°, so it tells nothing. The test needs opposite angles, ∠E and ∠H, which add to 224°. The circle through E, C and H misses O.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, ecBox(ctx), {}, 0.7)]));
    S.yMk.C = mark(ctx, fe('C'), fe('H'), fe('E'), K.white, { width: 2 });
    await ctx.play(S.yMk.C.show());
    await ctx.play(AnimGroup([segFlash(fe('E'), fe('C'), K.white, 0.9), S.yMk.E.flash(), S.yMk.C.flash()]));
    await ctx.play(FadeOut(S.yMk.C, { runTime: 0.5 }));
    S.yMk.H = mark(ctx, fe('H'), fe('O'), fe('C'), K.pink, { label: '112^\\circ', labelColor: K.pink, labelGap: ecGap(ctx) });
    await ctx.play(S.yMk.H.show());
    S.yCirc = CH13.circle(ctx.scene, { through: [EC.E, EC.C, EC.H], color: K.white, width: lw(ctx), dash: [7, 6], z: 4 });
    await ctx.play(S.yCirc.show({ runTime: 1.3 }));
    await ctx.play(S.yP[3].flash());
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Every triangle is cyclic, but a quadrilateral may not be.',
    'A quadrilateral is cyclic exactly when a pair of its opposite angles add to 180°.',
    'Why: each opposite angle is half of its arc, and the two arcs make the whole 360° circle.',
    'Every isosceles trapezoid is cyclic; rhombus ECHO, with opposite angles of 112°, is not.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. To test four points for one circle, add a pair of opposite angles, never two angles that share a side.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Every triangle is cyclic but a quadrilateral may not be; a quadrilateral is cyclic exactly when a pair of opposite angles add to 180°; the reason is that each is half of its arc and the two arcs make 360°; every isosceles trapezoid is cyclic, and rhombus ECHO, whose opposite angles are both 112°, is not.',
  }, async (ctx) => {
    ctx.tint(YT_TINT.slice(0, 4).map(([p]) => [p, null]));
    ctx.say();
    await wipe(ctx, 0.7);
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TEASE = WD.TEASE;
  beat('teaser', {
    learn: 'So far every circle went around a shape, through its corners. Next: circles drawn inside a shape, touching every side.',
    teach: 'Next: Incircles.',
    ask: 'What kind of circle comes next?',
    answer: 'A circle drawn inside a shape so that it touches every side, instead of one around it through the corners.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TEASE.BOX);
    const sides = [segMob(TEASE.A, TEASE.B, K.white, lw(ctx)), segMob(TEASE.B, TEASE.C, K.white, lw(ctx)), segMob(TEASE.C, TEASE.A, K.white, lw(ctx))];
    await ctx.play(LaggedStart(sides.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    const inc = CH13.circle(ctx.scene, { inscribed: [TEASE.A, TEASE.B, TEASE.C], color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(inc.show({ runTime: 1.4 }));
  });

  root.LESSON = { title: 'Cyclic Quadrilaterals', beats, tint: [
    ['\\angle A', K.gold, 'tex'], ['\\measuredangle A', K.gold, 'tex'], ['\\angle C', K.pink, 'tex'], ['\\measuredangle C', K.pink, 'tex'],
    ['DCB', K.teal], ['BAD', K.lav],
  ] };
})(window);
