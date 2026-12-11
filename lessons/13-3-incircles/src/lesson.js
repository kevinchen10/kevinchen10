// "Incircles": the opening quote, then the beats, written for someone meeting the topic for the first time: every figure
// and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and before each
// trick (the spot equally far from three sides, the third bisector, the construction) a beat on what we need and a
// question on how to get it. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built
// from them. S holds what later beats reuse; the first real beat (atoms) resets it, so replaying the beats up to any step
// always rebuilds the same picture.
// Colors, one per quantity: gold the angle bisectors and the incenter's dot P; teal the equal distances PD, PE, PF from
// the center (QD, QE, QF in the explore), the incircle's radii and their readouts. Triangles, circles, points, names and
// marks white; the atom stand-in, compass arcs and helpers gray. The learner's guess yellow, the truth blue; green and
// red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { mid, dist, lerp, tc, rm, polar, heading } = FIG;
  const RAD = Math.PI / 180;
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
  const segFlash = (p, q, color = K.white, runTime = 0.8) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a tween of a number held in S[key] (or of a point)
  const tweenS = (key, to, runTime = 1) => {
    let from = null;
    const isPt = Array.isArray(to);
    return new Anim({ runTime }, {
      begin: () => { from = isPt ? S[key].slice() : S[key]; },
      update: (a) => { S[key] = isPt ? lerp(from, to, a) : from + (to - from) * a; },
      finish: () => { S[key] = isPt ? to.slice() : to; },
    });
  };

  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? rm(name) : name, { at: P, size, color: K.white, z: 17 });
      lab.addUpdater(() => {
        const d = at0(o.dir ?? 90) * RAD, off = (11 + 0.42 * size + (o.off || 0)) * ui;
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
  function shade(pts, opacity = 0.14) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.white, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.white) => AN.arc(ctx.scene, v, p, q, { right: true, rpx: ctx.narrow ? 10 : 12, color, width: 1.8, label: '', z: 13 });
  // an equal-angle mark (n nested arcs) at v between the directions to p and q
  const halfMarks = (ctx, v, p, q, n) => Array.from({ length: n }, (_, i) => AN.arc(ctx.scene, v, p, q, { rpx: (ctx.narrow ? 22 : 26) + 5 * i, color: K.white, width: 1.8, label: '', z: 13, right: false }));
  const ticks = (ctx, p, q, n = 1, at = 0.5) => CH5.ticks(ctx.scene, p, q, n, { color: K.white, len: 10, at, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 16 : 19, color: K.white, z: 18 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 17, color, z: 18 }, o));
  const qmark = (ctx, at, color = K.muted, size) => new Label('?', { at, size: size || (ctx.narrow ? 20 : 24), color, z: 18 });

  // ---- KaTeX bits
  const te = (s) => tc(K.teal, rm(s));

  // ---- cards (our wording)
  const CARDS = {
    incenter: { title: 'Incenter Theorem', text: 'A triangle’s three angle bisectors are concurrent: they all pass through one point.' },
    incircle: { title: 'Incircle Corollary', text: 'Every triangle has an incircle, centered where its angle bisectors meet.' },
  };
  function showCard(ctx, spec) {
    const C = CH8.card(ctx.scene, Object.assign({ place: ctx.narrow ? 'bottom' : 'right' }, spec));
    S.card = C;
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

  // ---- tints: the bisectors and the incenter gold, the equal distances teal
  const TINT = [['angle bisector', K.gold, 'text'], ['angle bisectors', K.gold, 'text'], ['incenter', K.gold, 'text'],
    ['PD', K.teal], ['PE', K.teal], ['PF', K.teal]]; // PD, PE, PF in words and in $...$

  // ================================================================== the gold atoms: the hook
  const AT = WD.ATOMS;
  const atomBox = (ctx) => (ctx.narrow ? AT.PHONE_BOX : AT.BOX);
  const NOTE = 'our stand-in, not the photograph';
  beat('atoms', {
    learn: 'In 1979, Hatsujiro Hashimoto’s team photographed gold through an electron microscope. Each white dot is one atom.',
    teach: 'Watch the dots appear.',
    ask: 'What did the 1979 photograph from Osaka University show?',
    answer: 'A film of gold seen through a powerful electron microscope, so magnified that each single atom shows as a white dot. On screen is our own field of dots standing in for it, not the photograph itself.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const box = atomBox(ctx);
    const n = (S.note = FIG.note(ctx, NOTE));
    camNow(ctx, box, n.inset);
    S.field = FIG.field(ctx, box);
    await ctx.play(AnimGroup([S.field.show(), FadeIn(n.lab, { runTime: 0.8 })]));
  });

  beat('tiny', {
    learn: 'That’s astonishing, because atoms are tiny: the radius of one gold atom is roughly a hundred-millionth of a centimeter.',
    teach: 'Watch the zoom into one atom.',
    ask: 'How big is a gold atom?',
    answer: 'The radius of one gold atom is roughly 1/100,000,000 of a centimeter, which is why a photograph of single atoms is so remarkable.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(cam(ctx, AT.ZOOM, S.note.inset, 1.6));
    const r = AT.DOT, h = 0.04;
    S.bar = [new PathMob([[0, 0], [r, 0]], { stroke: K.muted, width: 2.5, z: 8, cap: 'butt' }),
      new PathMob([[0, -h], [0, h]], { stroke: K.muted, width: 2, z: 8 }), new PathMob([[r, -h], [r, h]], { stroke: K.muted, width: 2, z: 8 })];
    S.barText = new Label('\\text{radius} \\approx \\tfrac{1}{100{,}000{,}000}\\text{ cm}', { at: [0, -0.4], size: ctx.narrow ? 15 : 18, color: K.white, z: 18 });
    await ctx.play(LaggedStart(S.bar.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(Write(S.barText, { runTime: 0.9 }));
  });

  beat('atom-diagram', {
    learn: 'A diagram of the pattern draws each atom as a circle inside a rhombus. Each circle touches all four sides of its rhombus.',
    teach: 'Look at the four touching points.',
    ask: 'How does the diagram of the atom pattern draw each atom?',
    answer: 'As a circle inside a rhombus (a parallelogram with four equal sides); the rhombuses fit together with no gaps, and each circle touches all four sides of its rhombus.',
  }, async (ctx) => {
    ctx.say();
    const box = atomBox(ctx), note = S.note; S.note = null;
    await ctx.play(group([fadeAnim([S.bar, S.barText, note && note.lab], 0.5), cam(ctx, box, {}, 1.4)]));
    S.bar = null; S.barText = null;
    S.diag = FIG.diagram(ctx, S.field.centers);
    await ctx.play(group([fadeAnim([S.field.frame, ...S.field.atoms.flat()], 1.2), S.diag.show(2.2)]));
    S.centers = S.field.centers; S.field = null;
    const R = FIG.rhombus([0, 0]);
    S.touch = R.map((p, i) => FIG.foot([0, 0], p, R[(i + 1) % 4]));
    S.touchDots = S.touch.map((p) => new Dot(p, { r: ctx.narrow ? 4 : 5, style: { fill: K.white, stroke: 'none' }, z: 12 }));
    await ctx.play(LaggedStart(S.touchDots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(Indicate(S.touchDots, { scale: 1.8, runTime: 0.8 }));
  });

  const HOOK_ITEMS = [{ id: 'any', text: 'Yes, any of them' }, { id: 'some', text: 'Only some of them' }, { id: 'none', text: 'Only rhombuses can' }];
  const hookOptions = (ctx) => options(ctx, HOOK_ITEMS);
  beat('hook-q', {
    learn: 'Could any four-sided shape hold a circle that touches all four of its sides? Guess now; we’ll come back to it.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Could any four-sided shape hold a circle that touches all four of its sides?',
    answer: 'Held until the end of the lesson: only some of them. Among parallelograms only the rhombus does; a four-sided shape has such a circle only when its four angle bisectors meet at one point.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.hookW = hookOptions(ctx));
    await ctx.play(group([cam(ctx, atomBox(ctx), w.inset(), 0.7), w.show()]));
    S.hookPick = await ctx.ask(w, { default: 'some' });
    say(ctx, 'Saved. Your guess waits in its box. First, the words for this, then the simplest shape: a triangle.', 'Your guess is saved for later.');
    await ctx.wait(1.5);
  });

  // one rhombus of the diagram, close up
  const ONE_BOX = [-1.7, -1.05, 1.7, 1.05], ONE_PHONE = [-1.0, -1.0, 1.0, 1.1];
  beat('inscribed-word', {
    learn: 'When every side of a polygon is tangent to a circle, the circle is *inscribed* in it. It’s the polygon’s *incircle*; its center is the *incenter*.',
    teach: 'Read the two new labels.',
    ask: 'What does it mean for a circle to be inscribed in a polygon, and what are the incircle and the incenter?',
    answer: 'When every side of a polygon is tangent to a circle (touches it at exactly one point), the circle is inscribed in the polygon. That circle is the polygon’s incircle, and its center is the incenter.',
  }, async (ctx) => {
    ctx.say();
    const w = S.hookW; S.hookW = null;
    const keep = S.centers.findIndex((c) => Math.hypot(c[0], c[1]) < 1e-6);
    const others = [...S.diag.rhombi.filter((m, i) => i !== keep), ...S.diag.circles.filter((m, i) => i !== keep)];
    await ctx.play(group([w && w.hide(), fadeAnim(others, 0.7), cam(ctx, ctx.narrow ? ONE_PHONE : ONE_BOX, {}, 1.2)]));
    kill(others);
    const R = FIG.rhombus([0, 0]);
    await ctx.play(LaggedStart(R.map((p, i) => segFlash(p, R[(i + 1) % 4], K.white, 0.7)), { lagRatio: 0.5 }));
    S.cDot = new Dot([0, 0], { r: ctx.narrow ? 5 : 6, style: { fill: K.gold, stroke: 'none' }, z: 14 });
    S.wIncircle = words(ctx, 'incircle', [0.3, 0.85], K.white);
    S.wIncenter = words(ctx, 'incenter', [0, -0.2], K.gold, { size: ctx.narrow ? 13 : 15 });
    await ctx.play(Write(S.wIncircle, { runTime: 0.7 }));
    await ctx.play(AnimGroup([FadeIn(S.cDot, { runTime: 0.5 }), Write(S.wIncenter, { runTime: 0.7 })]));
  });

  // ================================================================== the main triangle
  const M = WD.MAIN;
  const fA = () => M.A, fB = () => M.B, fC = () => M.C, fP = () => M.P;
  const G = [(M.A[0] + M.B[0] + M.C[0]) / 3, (M.A[1] + M.B[1] + M.C[1]) / 3];
  const away = (p) => heading(G, at0(p));
  function mainTri(ctx) {
    S.cor = { A: ptMob(ctx, M.A, 'A', { dir: away(M.A) }), B: ptMob(ctx, M.B, 'B', { dir: away(M.B) }), C: ptMob(ctx, M.C, 'C', { dir: away(M.C) }) };
    S.sides = { AB: segMob(fA, fB, K.white, lw(ctx), 9), BC: segMob(fB, fC, K.white, lw(ctx), 9), CA: segMob(fC, fA, K.white, lw(ctx), 9) };
  }
  const showTri = () => AnimGroup([LaggedStart(Object.values(S.sides).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...Object.values(S.cor).map((c) => c.show())]);
  // the feet D (on CA), E (on AB), F (on BC) of the perpendiculars from a point
  const SIDE = { D: ['C', 'A'], E: ['A', 'B'], F: ['B', 'C'] };
  const footOf = (p, k) => () => FIG.foot(at0(p), M[SIDE[k][0]], M[SIDE[k][1]]);
  // the name of a foot sits outside the triangle, across the side from the point
  const footDir = (p, k) => () => { const f = footOf(p, k)(); return heading(at0(p), f); };
  function perps(ctx, p, names = true) {
    const st = { segs: {}, sq: {}, pts: {} };
    for (const k of ['D', 'E', 'F']) {
      const f = footOf(p, k);
      st.segs[k] = segMob(p, f, K.teal, 2.5, 8);
      st.sq[k] = rightMark(ctx, f, p, () => M[SIDE[k][1]]);
      if (names) st.pts[k] = ptMob(ctx, f, k, { r: 3.5, size: ctx.narrow ? 15 : 17, dir: footDir(p, k) });
    }
    st.mobs = [...Object.values(st.segs), ...Object.values(st.sq), ...Object.values(st.pts).flatMap((q) => q.mobs)];
    st.show = () => AnimGroup([LaggedStart(Object.values(st.segs).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }),
      ...Object.values(st.sq).map((m) => m.show()), ...Object.values(st.pts).map((q) => q.show())]);
    return st;
  }
  // the gold angle bisectors of the main triangle, drawn to the opposite sides
  function bisectors(ctx) {
    if (S.fam) return S.fam;
    S.fam = CH13.family(ctx.scene, { A: fA, B: fB, C: fC }, 'angleBisector', { color: K.gold, width: lw(ctx) + 0.5, marks: false });
    return S.fam;
  }
  // P's name sits below and to the left of P, between PE and the bisector from A
  const P_DIR = 235;
  const centerDot = (ctx, p = fP, name = 'P', dir = P_DIR) => ptMob(ctx, p, name, { color: K.gold, r: 5.5, z: 19, dir });

  beat('triangle-first', {
    learn: 'Every triangle has a circumcircle, through its corners. Does every triangle also have an incircle? Start with this one.',
    teach: 'Look at the empty triangle.',
    ask: 'Does every triangle have an incircle, a circle touching all three of its sides?',
    answer: 'That is the question of the lesson. Every triangle has a circumcircle through its corners; the next steps look for a circle inside that touches all three sides.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.diag = null; S.cDot = null; S.wIncircle = null; S.wIncenter = null; S.touchDots = null;
    camNow(ctx, M.BOX);
    mainTri(ctx);
    await ctx.play(showTri());
    S.q = qmark(ctx, [0.2, 0.1]);
    await ctx.play(FadeIn(S.q, { runTime: 0.6 }));
  });

  beat('center-need', {
    learn: 'An incircle’s radii to the three touching points are equal, and each is perpendicular to its side. So its center is equally far from all three sides.',
    teach: 'Look at the three gray radii.',
    ask: 'What must be true of the center of an incircle?',
    answer: 'Its radii to the touching points are equal, and each is perpendicular to its side (Tangent Radius Theorem), so each radius is the center’s distance to that side: the center is equally far from all three sides.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.q, 0.4));
    S.q = null;
    // a gray sketch: a circle near the middle with its three radii to the sides (the true one, drawn only as a ghost)
    S.ghost = CH13.circle(ctx.scene, { c: M.P, r: M.r, color: K.muted, width: 1.6, dash: [5, 6], z: 3 });
    S.ghostR = ['D', 'E', 'F'].map((k) => segMob(M.P, footOf(M.P, k), K.muted, 1.6, 6));
    S.ghostSq = ['D', 'E', 'F'].map((k) => rightMark(ctx, footOf(M.P, k), fP, () => M[SIDE[k][1]], K.muted));
    await ctx.play(S.ghost.show({ runTime: 1 }));
    await ctx.play(LaggedStart(S.ghostR.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(S.ghostSq.map((m) => m.show())));
  });

  // ================================================================== the spot equally far from three sides
  const EQ_TOL = 0.05;
  const equalCount = (ds) => ds.filter((d, i) => ds.some((e, j) => j !== i && Math.abs(d - e) < EQ_TOL)).length;
  beat('equal-explore', {
    learn: 'A point’s distance to a side is measured along the perpendicular. Drag Q until all three teal distances are equal.',
    teach: 'Drag the white dot Q until the three match.',
    ask: 'Is there a point inside the triangle equally far from all three sides?',
    answer: 'Yes: dragging Q, the three perpendicular distances QD, QE and QF become equal at exactly one spot.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.ghost && S.ghost.mob, S.ghostR, S.ghostSq], 0.6));
    S.ghost = null; S.ghostR = null; S.ghostSq = null;
    const st = ctx.store;
    const h = (S.hQ = CH13.handle(ctx.scene, M.Q0, { id: 'Q', label: 'Q', labelDir: 20, project: CH13.inTriangle(M.A, M.B, M.C, { margin: 0.15 }), magnet: [{ onto: M.P, within: 0.12 }] }));
    S.qp = perps(ctx, h.p);
    const dd = (k) => () => dist(h.p(), footOf(h.p, k)());
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'QD', label: rm('QD'), value: dd('D'), dp: 2, color: K.teal },
      { id: 'QE', label: rm('QE'), value: dd('E'), dp: 2, color: K.teal },
      { id: 'QF', label: rm('QF'), value: dd('F'), dp: 2, color: K.teal },
      { id: 'equal', text: () => `equal: ${equalCount(['D', 'E', 'F'].map((k) => dd(k)()))} of 3`, color: K.muted },
    ]));
    await ctx.play(group([cam(ctx, M.BOX, R.inset(), 0.7), h.show()]));
    await ctx.play(AnimGroup([S.qp.show(), R.show()]));
    const found = () => equalCount(['D', 'E', 'F'].map((k) => dd(k)())) >= 3;
    const AFTER = 'Found it: one spot where all three are equal. But will such a spot always exist? Take two sides first.';
    if (st.q) h.setDraft(st.q);
    if (found()) say(ctx, AFTER, 'One spot found.');
    if (ctx.rebuilding) { h.lock(); return; }
    h.on((e) => {
      if (e.restored) return;
      st.q = e.p;
      if (e.released && found()) say(ctx, AFTER, 'One spot found.');
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: found });
    h.lock();
    await leave(ctx);
  });

  const TWO_ITEMS = [{ id: 'bis', text: 'On the ray that bisects ∠A' }, { id: 'pbis', text: 'On the perpendicular bisector of BC' }, { id: 'mid', text: 'On the line from A to BC’s midpoint' }];
  const TWO_SAY = {
    bis: 'Right. A point on the bisector of $\\angle A$ is equally far from both sides of the angle. Watch.',
    pbis: 'That line keeps equal distances from B and C, the corners, not from the sides. For two sides, use the ray that bisects $\\angle A$.',
    mid: 'That line splits side BC, not the angle. Points equally far from AB and AC lie on the ray that bisects $\\angle A$.',
  };
  beat('two-sides-guess', {
    learn: 'Ignore side BC for now. Where are all the points that are equally far from side AB and side AC?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Where are all the points that are equally far from sides AB and AC?',
    answer: 'On the ray that bisects ∠A. The perpendicular bisector of BC keeps equal distances from the corners B and C, not from sides; the line to BC’s midpoint splits BC, not the angle.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), fadeAnim([S.hQ.mobs, S.qp.mobs], 0.6)]));
    S.hQ = null; S.qp = null;
    await ctx.play(AnimGroup([Indicate(S.sides.AB, { scale: 1.03, runTime: 0.8 }), Indicate(S.sides.CA, { scale: 1.03, runTime: 0.8 }),
      segFlash(fA, fB, K.white, 0.9), segFlash(fA, fC, K.white, 0.9)]));
    const w = (S.twoW = options(ctx, TWO_ITEMS));
    await ctx.play(group([cam(ctx, M.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'bis' });
    say(ctx, TWO_SAY[g] || TWO_SAY.bis, 'Watch the point slide on the next step.');
    await ctx.play(w.reveal('bis'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // a point sliding along the bisector of ∠A, s units from A
  const uA = FIG.bisDir(M.A, M.B, M.C);
  const onBisA = () => [M.A[0] + uA[0] * S.s, M.A[1] + uA[1] * S.s];
  beat('bis-a', {
    learn: 'A point sliding along the angle bisector of $\\angle A$ stays equally far from AB and AC: watch its two distances.',
    teach: 'Watch the two teal distances stay equal.',
    ask: 'What stays true as a point slides along the bisector of ∠A?',
    answer: 'Its distances to sides AB and AC stay equal: every point on the bisector of an angle is equally far from the angle’s two sides.',
  }, async (ctx) => {
    ctx.say();
    const w = S.twoW; S.twoW = null;
    const F = bisectors(ctx);
    S.mA = halfMarks(ctx, fA, fB, fP, 1).concat(halfMarks(ctx, fA, fP, fC, 1));
    S.s = 1.2;
    const X = (S.X = ptMob(ctx, onBisA, '', { r: 5 }));
    const fE = () => FIG.foot(onBisA(), M.A, M.B), fD = () => FIG.foot(onBisA(), M.C, M.A);
    S.xSegs = [segMob(onBisA, fE, K.teal, 2.5, 8), segMob(onBisA, fD, K.teal, 2.5, 8)];
    S.xSq = [rightMark(ctx, fE, onBisA, fB), rightMark(ctx, fD, onBisA, fA)];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'AB', label: '\\text{to }\\mathrm{AB}', value: () => dist(onBisA(), fE()), dp: 2, color: K.teal },
      { id: 'AC', label: '\\text{to }\\mathrm{AC}', value: () => dist(onBisA(), fD()), dp: 2, color: K.teal },
    ]));
    await ctx.play(group([w && w.hide(), cam(ctx, M.BOX, R.inset(), 0.7)]));
    await ctx.play(F.show({ ids: ['A'], marks: false, runTime: 1 }));
    await ctx.play(AnimGroup(S.mA.map((m) => m.show())));
    await ctx.play(AnimGroup([X.show(), ...S.xSegs.map((m) => Create(m, { runTime: 0.5 })), ...S.xSq.map((m) => m.show()), R.show()]));
    await ctx.play(tweenS('s', 5.0, 2.2));
    await ctx.play(tweenS('s', 2.4, 1.6));
  });

  const uB = FIG.bisDir(M.B, M.C, M.A);
  beat('bis-b', {
    learn: 'Bisect $\\angle B$ too. The two angle bisectors cross at a point P. From P, draw the perpendiculars to the sides, meeting them at D, E and F.',
    teach: 'Watch the second bisector cross the first.',
    ask: 'Where do the bisectors of ∠A and ∠B cross, and what is drawn from there?',
    answer: 'At a point P inside the triangle. From P, perpendiculars are drawn to the three sides: PD to CA, PE to AB and PF to BC.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), fadeAnim([S.X.mobs, S.xSegs, S.xSq], 0.5), cam(ctx, M.BOX, {}, 0.7)]));
    S.X = null; S.xSegs = null; S.xSq = null;
    S.mB = halfMarks(ctx, fB, fC, fP, 2).concat(halfMarks(ctx, fB, fP, fA, 2));
    await ctx.play(S.fam.show({ ids: ['B'], marks: false, runTime: 1 }));
    await ctx.play(AnimGroup(S.mB.map((m) => m.show())));
    S.P = centerDot(ctx);
    await ctx.play(S.P.show(0.6));
    await ctx.play(S.P.flash());
    S.pp = perps(ctx, fP);
    await ctx.play(S.pp.show());
  });

  const pdTex = (a, b) => `${te(a)} = ${te(b)}`;
  beat('aas-a', {
    learn: '△PAD and △PAE have right angles at D and E, equal angles at A, and the shared side PA. So they’re congruent by AAS, and PD = PE.',
    teach: 'Watch the matching parts flash.',
    ask: 'Why is △PAD ≅ △PAE, and what follows?',
    answer: 'The right angles at D and E are equal, ∠PAD = ∠PAE because AP bisects ∠A, and PA is a shared side (not between those angles): AAS. So the matching sides PD and PE are equal.',
  }, async (ctx) => {
    ctx.say();
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2 }));
    S.sh1 = [shade([fP, fA, footOf(fP, 'D')]), shade([fP, fA, footOf(fP, 'E')])];
    await ctx.play(group([cam(ctx, M.BOX, Q.inset(), 0.7), LaggedStart(S.sh1.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 })]));
    await ctx.play(AnimGroup([S.pp.sq.D.flash(), S.pp.sq.E.flash()]));
    await ctx.play(AnimGroup(S.mA.map((m) => m.flash())));
    await ctx.play(segFlash(fP, fA, K.white, 0.8));
    await ctx.play(AnimGroup([Indicate(S.pp.segs.D, { scale: 1.04, runTime: 0.7 }), Indicate(S.pp.segs.E, { scale: 1.04, runTime: 0.7 })]));
    await ctx.play(Q.write('l1', pdTex('PD', 'PE'), 0));
  });

  beat('aas-b', {
    learn: 'The same reason works at B: △PBE ≅ △PBF by AAS, so PE = PF.',
    teach: 'Watch the second pair of triangles.',
    ask: 'How does the same reason give PE = PF?',
    answer: 'At B: the right angles at E and F are equal, ∠PBE = ∠PBF because BP bisects ∠B, and PB is shared, so △PBE ≅ △PBF by AAS and PE = PF.',
  }, async (ctx) => {
    ctx.say();
    const old = S.sh1; S.sh1 = null;
    S.sh2 = [shade([fP, fB, footOf(fP, 'E')]), shade([fP, fB, footOf(fP, 'F')])];
    await ctx.play(AnimGroup([fadeAnim(old, 0.5), LaggedStart(S.sh2.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 })]));
    await ctx.play(AnimGroup([S.pp.sq.E.flash(), S.pp.sq.F.flash()]));
    await ctx.play(AnimGroup(S.mB.map((m) => m.flash())));
    await ctx.play(segFlash(fP, fB, K.white, 0.8));
    await ctx.play(S.eqs.write('l2', pdTex('PE', 'PF'), 1));
  });

  beat('chain', {
    learn: 'Put them together: PD = PE = PF. So P is equally far from all three sides, which is just what the incircle’s center needs.',
    teach: 'Watch the two lines join into one.',
    ask: 'What do PD = PE and PE = PF give together?',
    answer: 'PD = PE = PF: P is equally far from all three sides, as the center of an incircle must be.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, l2 = Q.drop('l2');
    await ctx.play(AnimGroup([Q.morph('l1', `${te('PD')} = ${te('PE')} = ${te('PF')}`, { extra: [l2], runTime: 1.2 }), FadeOut(l2, { runTime: 0.6 })]));
    kill(l2);
    await ctx.play(fadeAnim(S.sh2, 0.5));
    S.sh2 = null;
    await ctx.play(AnimGroup(Object.values(S.pp.segs).map((m) => Indicate(m, { scale: 1.04, runTime: 0.8 }))));
  });

  // ================================================================== the third bisector
  const THIRD_ITEMS = [{ id: 'yes', text: 'Yes, in every triangle' }, { id: 'this', text: 'Only in this triangle' }, { id: 'no', text: 'No, it misses slightly' }];
  const THIRD_SAY = {
    yes: 'Right, in every triangle. See why next.',
    other: 'It bisects $\\angle C$ exactly, in every triangle. See why next.',
  };
  // a gray "?" inside each part of ∠C, on the bisector of that part
  const cPart = (q, t) => { const d = FIG.bisDir(M.C, M.P, q); return [M.C[0] + d[0] * t, M.C[1] + d[1] * t]; };
  beat('third-guess', {
    learn: 'We used only two of the angle bisectors. Now draw CP. Does it bisect $\\angle C$, the third angle?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Does CP bisect ∠C?',
    answer: 'Yes, in every triangle (shown on the next step).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([fadeAnim(Q.mobs, 0.5), cam(ctx, M.BOX, {}, 0.7)]));
    S.cp = segMob(fC, fP, K.muted, lw(ctx), 7, '6 5');
    await ctx.play(Create(S.cp, { runTime: 0.7 }));
    const t = ctx.narrow ? 1.0 : 0.85;
    S.cq = [qmark(ctx, cPart(M.A, t), K.muted, ctx.narrow ? 16 : 19), qmark(ctx, cPart(M.B, t), K.muted, ctx.narrow ? 16 : 19)];
    await ctx.play(AnimGroup(S.cq.map((m) => FadeIn(m, { runTime: 0.5 }))));
    const w = (S.thirdW = options(ctx, THIRD_ITEMS));
    await ctx.play(group([cam(ctx, M.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, g === 'yes' ? THIRD_SAY.yes : THIRD_SAY.other, 'Read why on the next step.');
    await ctx.play(w.reveal('yes'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('hl', {
    learn: 'Right triangles △PCD and △PCF share hypotenuse PC, and PD = PF. By HL they’re congruent, so CP bisects $\\angle C$.',
    teach: 'Watch the right triangles flash.',
    ask: 'Why does CP bisect ∠C?',
    answer: '△PCD and △PCF are right triangles (right angles at D and F) with the shared hypotenuse PC and equal legs PD = PF, so they are congruent by HL. Their angles at C are equal: CP bisects ∠C.',
  }, async (ctx) => {
    ctx.say();
    const w = S.thirdW; S.thirdW = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.cq, 0.4), cam(ctx, M.BOX, {}, 0.7)]));
    S.cq = null;
    S.sh3 = [shade([fP, fC, footOf(fP, 'D')]), shade([fP, fC, footOf(fP, 'F')])];
    await ctx.play(LaggedStart(S.sh3.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.pp.sq.D.flash(), S.pp.sq.F.flash()]));
    await ctx.play(segFlash(fP, fC, K.white, 0.8));
    await ctx.play(AnimGroup([Indicate(S.pp.segs.D, { scale: 1.04, runTime: 0.7 }), Indicate(S.pp.segs.F, { scale: 1.04, runTime: 0.7 })]));
    S.mC = halfMarks(ctx, fC, fA, fP, 3).concat(halfMarks(ctx, fC, fP, fB, 3));
    await ctx.play(AnimGroup([fadeAnim([S.cp], 0.4), S.fam.show({ ids: ['C'], marks: false, runTime: 0.9 })]));
    S.cp = null;
    await ctx.play(AnimGroup(S.mC.map((m) => m.show())));
  });

  beat('incenter-card', {
    learn: 'So all three angle bisectors pass through P: they’re concurrent. That’s the Incenter Theorem; the proof works in any triangle.',
    teach: 'Read the theorem card.',
    ask: 'What does the Incenter Theorem say, and why does it hold for every triangle?',
    answer: 'A triangle’s three angle bisectors are concurrent (they meet at one point). The AAS and HL steps used nothing special about this triangle, so they work for every triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.sh3, 0.5));
    S.sh3 = null;
    await ctx.play(AnimGroup([S.fam.flash(), S.P.flash()]));
    const C = showCard(ctx, CARDS.incenter);
    await ctx.play(group([cam(ctx, M.BOX, C.inset(), 0.7), C.show()]));
  });

  // ================================================================== the incircle
  beat('incircle', {
    learn: 'PD = PE = PF, so the circle centered at P that passes through D passes through E and F as well.',
    teach: 'Watch the circle pass through D, E and F.',
    ask: 'Why does the circle centered at P with radius PD pass through E and F?',
    answer: 'Because PD = PE = PF: E and F are the same distance from P as D is.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, M.BOX, {}, 0.7)]));
    S.inc = CH13.circle(ctx.scene, { c: M.P, r: M.r, color: K.white, width: lw(ctx), z: 4, startDeg: heading(M.P, M.D) });
    await ctx.play(S.inc.show({ runTime: 1.6 }));
    await ctx.play(AnimGroup(['D', 'E', 'F'].map((k) => S.pp.pts[k].flash())));
  });

  beat('tangent', {
    learn: 'Each side is perpendicular to a radius at the radius’s end, so it’s tangent: the Converse of the Tangent Radius Theorem.',
    teach: 'Watch the three right angles flash.',
    ask: 'Why is each side of the triangle tangent to the circle?',
    answer: 'At D, E and F each side meets the radius PD, PE or PF at right angles, at the radius’s outer end; such a line is tangent to the circle (Converse of the Tangent Radius Theorem). So the circle touches each side exactly once.',
  }, async (ctx) => {
    ctx.say();
    for (const [k, s] of [['D', 'CA'], ['E', 'AB'], ['F', 'BC']]) {
      await ctx.play(AnimGroup([S.pp.sq[k].flash(), Indicate(S.sides[s], { scale: 1.02, runTime: 0.7 })]));
    }
  });

  beat('corollary-card', {
    learn: 'So every triangle has an incircle: its incenter is where the angle bisectors meet, and its radius is P’s distance to any side.',
    teach: 'Read the corollary card.',
    ask: 'What does the Incircle Corollary say?',
    answer: 'Every triangle has an incircle, centered where its angle bisectors meet (the incenter); its radius is the incenter’s distance to any side.',
  }, async (ctx) => {
    ctx.say();
    // the caption names them; the figure flashes the circle, then its gold center
    await ctx.play(S.inc.flash());
    await ctx.play(S.P.flash());
    const C = showCard(ctx, CARDS.incircle);
    await ctx.play(group([cam(ctx, M.BOX, C.inset(), 0.7), C.show()]));
  });

  // ================================================================== where the incenter sits: drag the triangle
  const DR = WD.DRAG;
  const OUT_ITEMS = [{ id: 'obtuse', text: 'Yes, when the triangle is obtuse' }, { id: 'right', text: 'Only on a right triangle’s side' }, { id: 'never', text: 'No, never' }];
  const outOptions = (ctx) => options(ctx, OUT_ITEMS);
  // the drag triangle: its gold bisectors meeting at P, the incircle and its teal radii, all following C
  function dragFig(ctx) {
    const T = (S.dtri = CH13.tri(ctx.scene, { A: M.A, B: M.B, C: M.C }, {
      handles: ['C'], bounds: DR.C_BOX, minAngle: 18, snap: { right: 4 }, poly: { width: lw(ctx) },
    }));
    S.dfam = CH13.family(ctx.scene, T, 'angleBisector', { color: K.gold, width: lw(ctx), marks: false, meet: { name: 'P', color: K.gold, nameDir: P_DIR, tol: 0.05 } });
    const pa = T.p('A'), pb = T.p('B'), pc = T.p('C');
    const I = () => FIG.incenter(pa(), pb(), pc());
    S.dcirc = CH13.circle(ctx.scene, { inscribed: [pa, pb, pc], color: K.white, width: lw(ctx), z: 4 });
    S.dRad = [[pc, pa], [pa, pb], [pb, pc]].map(([p, q]) => segMob(I, () => FIG.foot(I(), p(), q()), K.teal, 2.2, 6));
    return T;
  }
  beat('outside-guess', {
    learn: 'The circumcenter of an obtuse triangle sits outside it. Can the incenter ever be outside the triangle?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Can the incenter of a triangle ever be outside the triangle?',
    answer: 'Held for one step: no, never. It is always inside (checked by dragging the triangle next).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.fam = null; S.card = null; S.pp = null; S.P = null; S.inc = null; S.wIncircle = null; S.wIncenter = null;
    camNow(ctx, DR.BOX);
    const T = dragFig(ctx);
    await ctx.play(T.show());
    T.lock();
    await ctx.play(S.dfam.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.dfam.showMeet(), S.dcirc.show({ runTime: 1 }), ...S.dRad.map((m) => Create(m, { runTime: 0.6 }))]));
    const w = (S.outW = outOptions(ctx));
    await ctx.play(group([cam(ctx, DR.BOX, w.inset(), 0.7), w.show()]));
    S.outPick = await ctx.ask(w, { default: 'never' });
    say(ctx, 'Saved. Now test it: drag C to make every kind of triangle.', 'Your guess is saved for the next step.');
    await ctx.wait(1.2);
  });

  const SHAPE_SAY = {
    never: 'Right. The incenter is always inside: each angle bisector runs from a corner into the triangle, so they meet inside it.',
    other: 'The incenter stays inside every time: each angle bisector runs from a corner into the triangle, so they meet inside it.',
  };
  const KIND_WORD = { acute: 'acute', right: 'right', obtuse: 'obtuse' };
  beat('drag-inc', {
    learn: 'It’s acute now. Drag C to make the triangle right, then obtuse, and watch where the incenter P goes each time.',
    teach: 'Drag the white dot C into all three shapes.',
    ask: 'As the triangle changes from acute to right to obtuse, where does the incenter go?',
    answer: 'It stays inside the triangle every time: each angle bisector runs from a corner into the triangle, so they meet inside it. (The guess from the step before is judged here.)',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, T = S.dtri, w = S.outW;
    if (!st.kinds) st.kinds = ['acute'];
    const ang = (k) => () => T.angles()[k];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'kind', text: () => `kind: ${KIND_WORD[T.kind()] || T.kind()}`, color: K.white },
      { id: 'A', label: '\\measuredangle A', value: ang('A'), unit: '°', dp: 0 },
      { id: 'B', label: '\\measuredangle B', value: ang('B'), unit: '°', dp: 0 },
      { id: 'C', label: '\\measuredangle C', value: ang('C'), unit: '°', dp: 0 },
      { id: 'shapes', text: () => `shapes: ${st.kinds.length} of 3`, color: K.muted },
    ]));
    await ctx.play(group([cam(ctx, DR.BOX, merge(w.inset(), R.inset()), 0.7), R.show()]));
    const judge = () => {
      say(ctx, S.outPick === 'never' ? SHAPE_SAY.never : SHAPE_SAY.other, 'The incenter is always inside.');
      ctx.scene.play(w.reveal('never'));
    };
    if (st.tri) T.setDraft(st.tri);
    if (ctx.rebuilding) { T.lock(); if (st.kinds.length >= 3) judge(); return; }
    if (st.kinds.length >= 3) judge();
    T.unlock();
    T.on((e) => {
      if (e.restored) return;
      st.tri = T.draft;
      if (e.released) {
        const k = T.kind();
        if (!st.kinds.includes(k)) {
          st.kinds.push(k);
          if (st.kinds.length === 3) judge();
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.kinds.length >= 3 });
    T.lock();
    await leave(ctx);
  });

  // ================================================================== the construction
  const BB = M.BUILD_BOX;
  beat('build-need', {
    learn: 'Now construct the incircle with straightedge and compass. We need P, and also the exact radius to open the compass to.',
    teach: 'Look at the tools beside the triangle.',
    ask: 'What two things does the construction of an incircle need?',
    answer: 'Its center P, and its exact radius: the compass must be opened to just the right width.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.dtri = null; S.dfam = null; S.dcirc = null; S.dRad = null; S.read = null; S.outW = null;
    camNow(ctx, BB);
    mainTri(ctx);
    await ctx.play(showTri());
    const C6 = CH6.compass(ctx.scene);
    S.tools = [C6.glyph([3.0, 1.7], 0.9, 60), C6.ruler([2.3, 0.7], [4.0, 0.7])];
    await ctx.play(LaggedStart(S.tools.map((t) => t.show()), { lagRatio: 0.5 }));
  });

  const BUILD_ITEMS = [{ id: 'perp', text: 'Drop a perpendicular from P to a side' }, { id: 'corner', text: 'Open from P to a corner' }, { id: 'mid', text: 'Open from P to a side’s midpoint' }];
  const BUILD_SAY = {
    perp: 'Right. The radius is P’s distance to a side, and a distance to a side is measured along the perpendicular.',
    corner: 'A corner is farther from P than the sides are, so that circle would cross them. The radius is P’s perpendicular distance to a side.',
    mid: 'A side’s midpoint is usually not where the circle touches it. The radius is P’s perpendicular distance to a side.',
  };
  beat('build-idea', {
    learn: 'Once P is found, how do we get the radius of the incircle?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Once the incenter P is found, how is the radius of the incircle found?',
    answer: 'Construct the perpendicular from P to a side; the radius is the distance from P to where it meets the side. A corner is too far (that circle would cross the sides) and a midpoint is usually not the touching point.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.tools.flatMap((t) => t.mobs), 0.5));
    S.tools = null;
    const w = (S.buildW = options(ctx, BUILD_ITEMS));
    await ctx.play(group([cam(ctx, BB, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'perp' });
    say(ctx, BUILD_SAY[g] || BUILD_SAY.perp, 'Read the plan in the caption.');
    await ctx.play(w.reveal('perp'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('build-1', {
    learn: 'Step 1: bisect $\\angle A$. An arc from A cuts both sides, equal arcs from those cuts cross, and the ray to that crossing bisects it.',
    teach: 'Watch the compass bisect ∠A.',
    ask: 'How is the bisector of ∠A constructed?',
    answer: 'An arc centered at A crosses both sides; equal arcs from those two crossings meet inside the angle; the straightedge draws the ray from A through that meeting point.',
  }, async (ctx) => {
    ctx.say();
    const w = S.buildW; S.buildW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, BB, {}, 0.7)]));
    const Kc = (S.K = CH13.construct(ctx.scene));
    const b1 = Kc.angleBisector(M.A, M.B, M.C, { r1: 1.0, color: K.gold });
    await ctx.play(b1.anim);
  });

  beat('build-2', {
    learn: 'Step 2: bisect $\\angle B$ the same way. The two angle bisectors cross at the incenter P.',
    teach: 'Watch the second bisector find P.',
    ask: 'Where do the two constructed bisectors cross?',
    answer: 'At the incenter P (the third bisector would pass through it too, by the Incenter Theorem).',
  }, async (ctx) => {
    ctx.say();
    const b2 = S.K.angleBisector(M.B, M.C, M.A, { r1: 0.9, color: K.gold });
    await ctx.play(b2.anim);
    S.P = centerDot(ctx);
    await ctx.play(S.P.show(0.6));
    await ctx.play(S.P.flash());
  });

  beat('build-3', {
    learn: 'Step 3: construct the perpendicular from P to side AB. The point E where it meets AB is where the circle will touch AB.',
    teach: 'Watch a square corner form at AB.',
    ask: 'How is the radius found?',
    answer: 'An arc centered at P cuts AB twice; equal arcs from those two points cross below AB; the line from P through that crossing is perpendicular to AB, meeting it at E. PE is the radius.',
  }, async (ctx) => {
    ctx.say();
    const b3 = S.K.perpFrom(M.P, M.A, M.B, { r: 2.2, r2: 1.7 });
    await ctx.play(b3.anim);
    S.E = ptMob(ctx, M.E, 'E', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: 240 });
    S.Esq = rightMark(ctx, M.E, M.P, M.B);
    await ctx.play(AnimGroup([S.E.show(), S.Esq.show()]));
  });

  beat('build-4', {
    learn: 'Step 4: put the compass point on P, open it to E and draw. The circle touches all three sides, because PD = PE = PF.',
    teach: 'Watch the compass draw the incircle.',
    ask: 'How is the incircle finished, and why does it touch all three sides?',
    answer: 'With the compass point on P and the pencil on E, draw the circle. P is equally far from all three sides (PD = PE = PF), so the circle touches each of them.',
  }, async (ctx) => {
    ctx.say();
    const c = S.K.circle(M.P, M.E);
    await ctx.play(c.anim);
    S.incMob = c.mob;
  });

  // ================================================================== equal tangent segments from each corner
  beat('tangent-segs', {
    learn: 'From each corner, the two tangent segments to the incircle are equal: AD = AE, BE = BF and CF = CD (Tangent Segments Theorem).',
    teach: 'Look at the matching tick marks.',
    ask: 'Which segments in the figure are equal, and why?',
    answer: 'The two tangent segments from each corner: AD = AE, BE = BF and CF = CD. Two tangent segments to a circle from one outside point are equal (Tangent Segments Theorem).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.K.clear());
    S.D = ptMob(ctx, M.D, 'D', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: heading(M.P, M.D) });
    S.F = ptMob(ctx, M.F, 'F', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: heading(M.P, M.F) });
    await ctx.play(AnimGroup([S.D.show(), S.F.show()]));
    const pairs = [['A', 'D', 'E', 1], ['B', 'E', 'F', 2], ['C', 'F', 'D', 3]];
    S.tTicks = [];
    for (const [v, p, q, n] of pairs) {
      const t1 = ticks(ctx, M[v], M[p], n), t2 = ticks(ctx, M[v], M[q], n);
      S.tTicks.push(t1, t2);
      await ctx.play(AnimGroup([segFlash(M[v], M[p], K.white, 0.8), segFlash(M[v], M[q], K.white, 0.8), t1.show(), t2.show()]));
    }
  });

  // ================================================================== your turn: the perimeter of △AIO
  const YT = WD.YT;
  const YT_ITEMS = [{ id: 'n10', text: '10' }, { id: 'n15', text: '15' }, { id: 'n20', text: '20' }, { id: 'n30', text: '30' }];
  const YT_SAY = {
    n20: 'Right: 20. Each of the three lengths is on the triangle twice. See why next.',
    n10: '10 counts each length once. But each corner has two equal tangent segments, so each length is on the triangle twice.',
    other: 'Each of the three lengths appears exactly twice, once on each side from its corner: 2 · (3 + 2 + 5) = 20.',
  };
  const ytDir = { A: 210, I: 90, O: -30, R: 150, Z: 45, N: -90 };
  // where a length's label sits: beside the segment's middle, outside the triangle
  const yOff = (ctx) => (ctx.narrow ? 0.7 : 0.42);
  const ytLab = (p, q, off = 0.42) => {
    const m = mid(YT[p], YT[q]), d = [YT[q][0] - YT[p][0], YT[q][1] - YT[p][1]], L = Math.hypot(d[0], d[1]);
    const n = [d[1] / L, -d[0] / L]; // right of p→q
    const g = [(YT.A[0] + YT.I[0] + YT.O[0]) / 3, (YT.A[1] + YT.I[1] + YT.O[1]) / 3];
    const s = (m[0] - g[0]) * n[0] + (m[1] - g[1]) * n[1] > 0 ? 1 : -1;
    return [m[0] + n[0] * off * s, m[1] + n[1] * off * s];
  };
  beat('your-turn', {
    learn: 'Your turn. The sides of △AIO are tangent to the circle, with AR = 3, IZ = 2 and NO = 5. What is the perimeter of △AIO?',
    teach: 'Tap one of the four number boxes below.',
    ask: 'The sides of △AIO are tangent to a circle at R, Z and N; AR = 3, IZ = 2, NO = 5. What is the perimeter of △AIO?',
    answer: '20. From each corner the two tangent segments are equal (AN = AR = 3, IR = IZ = 2, OZ = ON = 5), so each side is two of these pieces and every length counts twice: 2 · (3 + 2 + 5) = 20. The tempting 10 counts each length only once.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.K = null; S.P = null; S.E = null; S.D = null; S.F = null; S.incMob = null;
    camNow(ctx, YT.BOX);
    S.yP = {};
    for (const k of ['A', 'I', 'O']) S.yP[k] = ptMob(ctx, YT[k], k, { dir: ytDir[k] });
    for (const k of ['R', 'Z', 'N']) S.yP[k] = ptMob(ctx, YT[k], k, { r: 3.5, size: ctx.narrow ? 15 : 17, dir: ytDir[k] });
    S.ySides = [segMob(YT.A, YT.I), segMob(YT.I, YT.O), segMob(YT.O, YT.A)];
    S.yCirc = CH13.circle(ctx.scene, { c: YT.c, r: YT.r, color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(AnimGroup([LaggedStart(S.ySides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...['A', 'I', 'O'].map((k) => S.yP[k].show())]));
    await ctx.play(AnimGroup([S.yCirc.show({ runTime: 1 }), ...['R', 'Z', 'N'].map((k) => S.yP[k].show())]));
    S.yL = { AR: glabel(ctx, '3', ytLab('A', 'R', yOff(ctx))), IZ: glabel(ctx, '2', ytLab('I', 'Z', yOff(ctx))), NO: glabel(ctx, '5', ytLab('N', 'O', yOff(ctx))) };
    await ctx.play(LaggedStart(Object.values(S.yL).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    const w = (S.ytW = options(ctx, YT_ITEMS, { layout: 'row', markWrong: true }));
    await ctx.play(group([cam(ctx, YT.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'n20' });
    say(ctx, YT_SAY[g] || YT_SAY.other, g === 'n20' ? 'The perimeter is 20.' : 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('n20'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('your-turn-why', {
    learn: 'The two tangent segments from each corner are equal. So AN = AR = 3, IR = IZ = 2, and OZ = ON = 5.',
    teach: 'Watch each length find its partner.',
    ask: 'Which other segments of △AIO have the lengths 3, 2 and 5, and why?',
    answer: 'AN = 3 (equal to AR), IR = 2 (equal to IZ) and OZ = 5 (equal to ON), because the two tangent segments from one corner to a circle are equal (Tangent Segments Theorem).',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, YT.BOX, {}, 0.7)]));
    const pairs = [['A', 'R', 'N', 1, 'AN', '3'], ['I', 'Z', 'R', 2, 'IR', '2'], ['O', 'N', 'Z', 3, 'OZ', '5']];
    S.yT = [];
    for (const [v, p, q, n, key, val] of pairs) {
      const t1 = ticks(ctx, YT[v], YT[p], n), t2 = ticks(ctx, YT[v], YT[q], n);
      S.yT.push(t1, t2);
      S.yL[key] = glabel(ctx, val, ytLab(v, q, yOff(ctx)));
      await ctx.play(AnimGroup([segFlash(YT[v], YT[p], K.white, 0.7), segFlash(YT[v], YT[q], K.white, 0.7), t1.show(), t2.show()]));
      await ctx.play(Write(S.yL[key], { runTime: 0.5 }));
    }
  });

  beat('your-turn-sum', {
    learn: 'Each side is made of two of these pieces, so the perimeter p counts every length twice: p = 20, not 10.',
    teach: 'Watch each pair fly into the sum.',
    ask: 'How does the perimeter come out to 20?',
    answer: 'AI = AR + RI = 3 + 2, IO = IZ + ZO = 2 + 5 and OA = ON + NA = 5 + 3, so p = (3 + 2) + (2 + 5) + (5 + 3) = 20: twice 3 + 2 + 5.',
  }, async (ctx) => {
    ctx.say();
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 300, narrowSize: 15 }));
    await ctx.play(cam(ctx, YT.BOX, Q.inset(), 0.7));
    await ctx.play(Q.write('p', `p = ${rm('AI')} + ${rm('IO')} + ${rm('OA')}`, 0));
    await ctx.wait(0.3);
    const L = S.yL;
    await ctx.play(Q.morph('p', 'p = (3 + 2) + (2 + 5) + (5 + 3)', { extra: [L.AR, L.IR, L.IZ, L.OZ, L.NO, L.AN], runTime: 1.5 }));
    await ctx.play(Q.write('sum', '= 20', 1));
  });

  // ================================================================== back to four-sided shapes: the rhombus
  const PA = WD.PARA;
  const paraNow = () => FIG.para(PA.A, PA.B, S.pD);
  const isRhombus = () => paraNow().spread < 0.02;
  const nearCircle = (p) => { const d = [p[0] - PA.A[0], p[1] - PA.A[1]], L = Math.hypot(d[0], d[1]) || 1; return [PA.A[0] + d[0] / L * PA.R, PA.A[1] + d[1] / L * PA.R]; };
  // the parallelogram ABCD, its four gold bisectors clipped to it, the gray rectangle where they cross, and the incircle
  function paraFig(ctx, getD) {
    const st = {};
    const P = (k) => () => { const g = FIG.para(PA.A, PA.B, getD()); return k === 'C' ? g.C : g.P[k]; };
    st.pts = { A: ptMob(ctx, P('A'), 'A', { dir: 225 }), B: ptMob(ctx, P('B'), 'B', { dir: -45 }), C: ptMob(ctx, P('C'), 'C', { dir: 45 }), D: null };
    st.sides = ['AB', 'BC', 'CD', 'DA'].map((s) => segMob(P(s[0]), P(s[1]), K.white, lw(ctx), 9));
    st.bis = ['A', 'B', 'C', 'D'].map((k) => segMob(P(k), () => FIG.para(PA.A, PA.B, getD()).exit(k), K.gold, lw(ctx), 7));
    st.rect = new PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: K.muted, fillOpacity: 0.55 } });
    st.rect.addUpdater((m) => { const g = FIG.para(PA.A, PA.B, getD()); if (g.cross.every(Boolean)) m.pts = g.cross; });
    st.circ = new PathMob([[0, 0], [0, 0]], { closed: true, stroke: K.white, width: lw(ctx), z: 4 });
    st.circ.addUpdater((m) => {
      const g = FIG.para(PA.A, PA.B, getD()), on = g.spread < 0.02;
      const c = mid(PA.A, g.C), r = FIG.toLine(c, PA.A, PA.B);
      m.pts = FIG.circlePts(c, r, 72);
      m.style.strokeOpacity = on ? 1 : 0;
    });
    st.mobs = [...Object.values(st.pts).filter(Boolean).flatMap((q) => q.mobs), ...st.sides, ...st.bis, st.rect, st.circ];
    return st;
  }
  const RH_SAY = {
    one: 'One point: the four bisectors meet, and the circle centered there touches all four sides. Now drag D away and watch.',
    away: 'Four points: the bisectors miss each other, so no circle touches all four sides. Find the shape where they meet.',
    some: 'Right. Among these parallelograms only a rhombus has its four bisectors meet, so only it can hold a circle touching all four sides.',
    any: 'Most of these parallelograms have no incircle: their four angle bisectors don’t meet. Only some shapes, like a rhombus, have one.',
    none: 'Rhombuses work, but so do some other shapes, like a kite (two pairs of equal sides side by side). The test: do the four bisectors meet?',
  };
  beat('rhombus', {
    learn: 'Back to four-sided shapes: a parallelogram ABCD with its four angle bisectors. Drag D. When do all four bisectors meet at one point?',
    teach: 'Drag the white dot D until all four meet.',
    ask: 'When do the four angle bisectors of a parallelogram meet at one point? (The guess from the start is judged here.)',
    answer: 'Only when it is a rhombus (all four sides equal). Then they meet at one point, the center of a circle touching all four sides; otherwise they cross at four points making a small rectangle, and no circle touches all four sides. So only some four-sided shapes have an incircle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.eqs = null; S.yP = null; S.yL = null; S.yT = null; S.ySides = null; S.yCirc = null;
    const st = ctx.store;
    if (!st.seen) st.seen = { one: false, away: false };
    S.pD = (st.d || PA.D0).slice();
    const h = (S.hD = CH13.handle(ctx.scene, S.pD, { id: 'D', label: 'D', labelDir: 135, project: CH13.inBox(PA.D_BOX), magnet: [{ onto: nearCircle, within: 0.15 }] }));
    const getD = () => h.pt();
    const fig = (S.para = paraFig(ctx, getD));
    const w = (S.hookW = hookOptions(ctx));
    w.setDraft(S.hookPick || 'some');
    w.lock();
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'meet', text: () => `bisectors meet at: ${FIG.para(PA.A, PA.B, getD()).spread < 0.02 ? '1 point' : '4 points'}`, color: K.white },
      { id: 'shapes', text: () => `shapes: ${(st.seen.one ? 1 : 0) + (st.seen.away ? 1 : 0)} of 2`, color: K.muted },
    ]));
    camNow(ctx, PA.BOX, merge(w.inset(), R.inset()));
    await ctx.play(AnimGroup([LaggedStart(fig.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), fig.pts.A.show(), fig.pts.B.show(), fig.pts.C.show(), h.show()]));
    await ctx.play(LaggedStart(fig.bis.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    ctx.scene.add(fig.circ);
    await ctx.play(AnimGroup([FadeIn(fig.rect, { runTime: 0.5 }), R.show(), w.show()]));
    const judge = () => {
      say(ctx, RH_SAY[S.hookPick] || RH_SAY.some, 'Only some shapes have an incircle.');
      ctx.scene.play(w.reveal('some'));
    };
    const done = () => st.seen.one && st.seen.away;
    if (done()) judge();
    if (ctx.rebuilding) { h.lock(); return; }
    h.on((e) => {
      if (e.restored) return;
      st.d = e.p; S.pD = e.p.slice();
      if (e.released && !done()) {
        if (isRhombus()) { st.seen.one = true; if (!done()) say(ctx, RH_SAY.one, 'Now drag D away from the rhombus.'); }
        else if (st.seen.one) st.seen.away = true;
        else say(ctx, RH_SAY.away, 'Drag the white dot D until all four meet.');
        if (done()) judge();
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done });
    h.lock();
    await leave(ctx);
  });

  beat('rhombus-why', {
    learn: 'Diagonal AC gives △ABC ≅ △ADC by S.S.S., so it bisects $\\angle A$ and ∠C; BD bisects ∠B and ∠D. All four meet where they cross.',
    teach: 'Watch each diagonal split the angles.',
    ask: 'Why do the four angle bisectors of a rhombus meet at one point?',
    answer: 'All four sides are equal, so diagonal AC makes △ABC ≅ △ADC (S.S.S.: AB = AD, BC = DC, AC shared); their angles at A are equal and so are their angles at C, so AC bisects ∠A and ∠C. Likewise BD bisects ∠B and ∠D. The four bisectors lie along the two diagonals, which cross at one point.',
  }, async (ctx) => {
    ctx.say();
    const w = S.hookW, R = S.read; S.hookW = null; S.read = null;
    const h = S.hD, d0 = h.pt();
    const slide = new Anim({ runTime: 1 }, { update: (a) => { h.set(lerp(d0, PA.RHOMBUS, a)); }, finish: () => { h.set(PA.RHOMBUS); } });
    await ctx.play(group([w && w.hide(), R && R.hide(), slide, cam(ctx, PA.BOX, {}, 0.7)]));
    S.pD = PA.RHOMBUS.slice();
    await ctx.play(fadeAnim(h.mobs, 0.4));
    const g = FIG.para(PA.A, PA.B, PA.RHOMBUS), P = { ...g.P };
    S.dD = ptMob(ctx, P.D, 'D', { dir: 135 });
    await ctx.play(S.dD.show());
    S.rTicks = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([p, q]) => ticks(ctx, P[p], P[q], 1));
    await ctx.play(AnimGroup(S.rTicks.map((t) => t.show())));
    S.diag1 = segMob(P.A, P.C, K.white, 1.6, 6, '6 5');
    S.rsh = [shade([P.A, P.B, P.C], 0.16), shade([P.A, P.D, P.C], 0.08)];
    await ctx.play(Create(S.diag1, { runTime: 0.7 }));
    await ctx.play(LaggedStart(S.rsh.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Indicate(S.para.bis[0], { scale: 1.03, runTime: 0.8 }), Indicate(S.para.bis[2], { scale: 1.03, runTime: 0.8 })]));
    await ctx.play(fadeAnim(S.rsh, 0.5));
    S.diag2 = segMob(P.B, P.D, K.white, 1.6, 6, '6 5');
    S.rsh = [shade([P.B, P.C, P.D], 0.16), shade([P.B, P.A, P.D], 0.08)];
    await ctx.play(Create(S.diag2, { runTime: 0.7 }));
    await ctx.play(LaggedStart(S.rsh.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Indicate(S.para.bis[1], { scale: 1.03, runTime: 0.8 }), Indicate(S.para.bis[3], { scale: 1.03, runTime: 0.8 })]));
    await ctx.play(fadeAnim(S.rsh, 0.5));
    S.rsh = null;
    S.rDot = new Dot(mid(P.A, P.C), { r: 5.5, style: { fill: K.gold, stroke: 'none' }, z: 19 });
    await ctx.play(FadeIn(S.rDot, { runTime: 0.5 }));
    await ctx.play(Indicate(S.para.circ, { scale: 1.03, runTime: 0.8 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Every triangle has an incircle, a circle touching each of its sides.',
    'Its center, the incenter, is where the angle bisectors meet; it is always inside.',
    'The radius is the perpendicular distance from the incenter to any side.',
    'A four-sided shape has an incircle only if its four angle bisectors meet at one point.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. Circumcircle: where the perpendicular bisectors of the sides meet. Incircle: where the bisectors of the angles meet.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Every triangle has an incircle; its center, the incenter, is where the angle bisectors meet and is always inside; the radius is the perpendicular distance from the incenter to a side; a four-sided shape has an incircle only if its four angle bisectors meet at one point.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    S.para = null; S.hD = null;
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TEASE = WD.TEASE;
  beat('teaser', {
    learn: 'Perpendicular bisectors meet, and so do angle bisectors. Is there one test for any three lines from the corners? Next: how to tell.',
    teach: 'Next: Ceva’s Theorem.',
    ask: 'Is there one test that tells whether any three lines from the corners of a triangle meet at one point?',
    answer: 'Yes: the next lesson finds one test that works for any three lines from the corners to the opposite sides.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TEASE.BOX);
    const sides = [segMob(TEASE.A, TEASE.B, K.white, lw(ctx)), segMob(TEASE.B, TEASE.C, K.white, lw(ctx)), segMob(TEASE.C, TEASE.A, K.white, lw(ctx))];
    await ctx.play(LaggedStart(sides.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    S.tx = 0.5;
    const fx = () => lerp(TEASE.A, TEASE.B, S.tx);
    const fam = CH13.family(ctx.scene, { A: TEASE.A, B: TEASE.B, C: TEASE.C }, 'cevian', { color: K.muted, width: 1.8, feet: { A: mid(TEASE.B, TEASE.C), B: mid(TEASE.C, TEASE.A), C: fx }, meet: { color: K.white, r: 5 }, gap: true });
    await ctx.play(fam.show({ runTime: 0.7 }));
    await ctx.play(fam.showMeet());
    await ctx.play(tweenS('tx', 0.8, 1.4));
    await ctx.play(tweenS('tx', 0.5, 1.2));
  });

  root.LESSON = { title: 'Incircles', beats, tint: TINT };
})(window);
