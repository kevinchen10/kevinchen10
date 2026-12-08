// "Congruence and Isometries": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (horses) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (figures.js): the first mirror ℓ₁ lavender, the second ℓ₂ violet, the third ℓ₃ teal; the first image (△DB′C′, ∠B,
// a reflected flag or pentagon) gold; the second image (△DEC″, ∠C), what a composite does and the half-turn arc pink;
// tracings, helper lines and card frames gray. The learner's guess is yellow and the truth blue; green and red only mean
// right and wrong. Captions take the colors of what they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K;
  const { PUZ, SMALL, KINDS, PENT, TRI, QUAD, ANG, YT, FACE } = FIG;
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
    reset();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => { S.view = region; return ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) }); };
  const frame = (ctx, region, i, runTime = 0.8) => { S.view = region; return ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime }); };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // the widget's own mobs: everything added to the stage between `before` and now
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  const dashed = (p, q, o = {}) => seg(p, q, Object.assign({ stroke: K.muted, width: 1.5, dash: '6 5', cap: 'butt', z: 3 }, o));
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage (row k)
  const tagAt = (ctx, k = 0) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + (16 + 22 * k) * ctx.uiScale];
  const tagIns = (ctx, rows = 1) => ({ top: Math.ceil((10 + 22 * rows) * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted, k = 0) => Text(s, { space: 'hud', at: tagAt(ctx, k), align: 'left', size: ctx.narrow ? 14 : 16, color, z: 30 });
  const tween = (obj, to, runTime = 1) => {
    let from = null;
    const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
    return new Anim({ runTime }, {
      begin: () => { from = Object.fromEntries(Object.keys(to).map((k) => [k, Array.isArray(obj[k]) ? obj[k].slice() : obj[k]])); },
      update: (a) => { for (const k of Object.keys(to)) obj[k] = mix(from[k], to[k], a); },
      finish: () => { for (const k of Object.keys(to)) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };
  // a point: a dot with its white name, heading nameDeg from it
  const point = (ctx, p, name, nameDeg = 225, o = {}) => {
    const dot = new Dot(pt(p), { r: o.r || 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z || 20 });
    if (typeof p === 'function') dot.addUpdater((m) => { m.p = pt(p); });
    const off = (o.gap || 15) * ctx.uiScale, a = nameDeg * Math.PI / 180;
    const lab = name ? label(ctx, name, p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 }) : null;
    return { dot, lab, mobs: [dot, ...(lab ? [lab] : [])], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), ...(lab ? [Write(lab, { runTime: rt })] : [])]) };
  };
  // a live white name for point p(), placed away from the point c() (a triangle's middle)
  const liveName = (ctx, p, tex, c) => {
    const lab = label(ctx, CH8.nameTex(tex), p, K.white, { z: 21 }); // upright, with TeX primes, like the figures' own names
    lab.addUpdater((m) => {
      const q = pt(p), m0 = pt(c), d = Math.hypot(q[0] - m0[0], q[1] - m0[1]) || 1;
      const off = (nm(ctx) * 0.55 + 12) * ctx.uiScale;
      m.dx = (q[0] - m0[0]) / d * off; m.dy = -(q[1] - m0[1]) / d * off;
    });
    return lab;
  };
  const centroid = (ps) => [(ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3];
  const arcMobs = (a) => (a ? [a, a.parts.wedge, a.parts.label] : []);
  const deg = (m) => `${Math.round(m)}^{\\circ}`;
  // a closed gray frame (a drawing's card) as a figure, so it can slide with what it holds
  const cardFig = (ctx, id, b, name, nameAt) => CH8.figure(ctx.scene, {
    id, paths: [{ pts: FIG.rect(b), closed: true }], points: name ? { tag: { p: nameAt, name, dot: false, nameDeg: -45 } } : {},
  }, { color: K.muted, width: 1.5, size: nm(ctx), nameGap: 6, z: 1 });

  // ---------------------------------------------------------------- caption colors
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }

  // ================================================================== the puzzle
  const O = PUZ.O;
  const puzBox = (ctx) => (ctx.narrow ? PUZ.boxNarrow : PUZ.box);
  const midB = (ctx) => (ctx.narrow ? PUZ.midBNarrow : PUZ.midB);
  const lw = (ctx) => (ctx.narrow ? 1.7 : 2);
  function drawingA(ctx) {
    const b = PUZ.cardA;
    const card = cardFig(ctx, 'card-a', b, 'A', [b[0] + 0.15, b[3] - 0.15]);
    const top = CH8.figure(ctx.scene, FIG.horseSpec('horse-top'), { width: lw(ctx), z: 4 });
    const bottom = CH8.figure(ctx.scene, FIG.horseSpec('horse-bottom', true), { width: lw(ctx), z: 4 });
    return { card, top, bottom, mobs: () => [...card.mobs, ...top.mobs, ...bottom.mobs] };
  }
  function drawingB(ctx) {
    const b = ctx.narrow ? PUZ.cardBNarrow : PUZ.cardB, mid = midB(ctx);
    const card = cardFig(ctx, 'card-b', b, 'B', [b[0] + 0.15, b[3] - 0.15]);
    const r1 = CH8.figure(ctx.scene, FIG.riderSpec('rider-top', mid), { width: lw(ctx), z: 5 });
    const r2 = CH8.figure(ctx.scene, FIG.riderSpec('rider-bottom', mid, true), { width: lw(ctx), z: 5 });
    return { card, r1, r2, all: [card, r1, r2], mobs: () => [...card.mobs, ...r1.mobs, ...r2.mobs] };
  }
  const moveAll = (figs, T, runTime) => AnimGroup(figs.map((f) => f.moveBy(T, { runTime })));
  // the half-turn about O: a pink arc on O's right, from straight up around to straight down (clockwise)
  const halfArc = (ctx) => AN.arc(ctx.scene, O, [0, 1], [0, -1], { dir: 'cw', rpx: ctx.narrow ? 20 : 24, color: K.pink, width: 2.5, label: '', z: 9 });
  const pinO = (ctx) => point(ctx, O, 'O', 180, { r: 4.5, gap: 13 });

  beat('horses', {
    learn: 'An old puzzle. Drawing A shows two horses, one upside down. Drawing B shows two riders. The task: put each rider on a horse.',
    teach: 'An old puzzle: two horses, two riders.',
    ask: 'What does the puzzle ask you to do?',
    answer: 'To lay drawing B on drawing A so that each rider sits on a horse, one leg on each side.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, puzBox(ctx));
    const a = (S.a = drawingA(ctx));
    await ctx.play(a.card.show({ runTime: 0.6 }));
    await ctx.play(a.top.show({ runTime: 1.2, lag: 0.06 }));
    await ctx.play(a.bottom.show({ runTime: 1.2, lag: 0.06 }));
    const b = (S.b = drawingB(ctx));
    await ctx.play(AnimGroup([b.card.show({ runTime: 0.6 }), b.r1.show({ runTime: 1 }), b.r2.show({ runTime: 1 })]));
  });

  beat('riders', {
    learn: 'Lay drawing B on A: the riders float off. Seat one, and the other drifts away. It looks impossible, yet it can be solved.',
    teach: 'Lay B on A: the riders miss the horses.',
    ask: 'What goes wrong when drawing B is laid on drawing A?',
    answer: 'The riders are farther apart than the horses’ backs: laid on as it is, both float off the horses; slid to seat one, the other drifts even farther. From the spacing it looks impossible, yet the classic puzzle can be solved.',
  }, async (ctx) => {
    ctx.say();
    const b = S.b, mid = midB(ctx);
    const onA = FIG.sub(O, mid), seat = [0, -PUZ.seat];
    await ctx.play(moveAll(b.all, CH8.slider(onA), 1.6));
    await ctx.play(Indicate([...b.r1.paths, ...b.r2.paths], { scale: 1.1, runTime: 0.8 }));
    await ctx.play(moveAll(b.all, CH8.slider(seat), 1));
    await ctx.play(Indicate(b.r2.paths, { scale: 1.15, runTime: 0.8 }));
    await ctx.wait(0.4);
    await ctx.play(moveAll(b.all, CH8.slider(FIG.sub([0, 0], FIG.add(onA, seat))), 1.4));
  });

  // ================================================================== which-move: slide, half-turn or fold?
  const WM_SAY = {
    turn: 'Yes: turned halfway around the middle point O, the tracing lands exactly on the bottom horse.',
    slide: 'A slide keeps the horse right side up, but the bottom one is upside down. A half-turn about the middle point O carries it there.',
    fold: 'A fold over a level line turns it upside down but keeps it facing right. A half-turn about O makes it face left as well.',
  };
  beat('which-move', {
    learn: 'First, a simpler question: which move carries this tracing of the top horse onto the bottom one? Tap a box below.',
    teach: 'Tap the box with the move that fits.',
    ask: 'Which move carries the top horse onto the bottom one: a slide, a half-turn, or a fold over a line?',
    answer: 'A half-turn about the middle point O. A slide keeps the horse right side up; a fold over a level line turns it upside down but leaves it facing right. Only the half-turn makes it upside down and facing left.',
  }, async (ctx) => {
    ctx.say();
    const a = S.a;
    await ctx.play(AnimGroup([fadeAll(S.b.mobs(), 0.5), frame(ctx, PUZ.boxA, {}, 0.8)]));
    S.b = null;
    const tr = (S.tr = a.top.copy({ id: 'tracing', look: 'tracing', names: false, z: 6 }));
    await ctx.play(tr.show({ runTime: 0.6 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'slide', text: 'A slide' }, { id: 'turn', text: 'A half-turn' }, { id: 'fold', text: 'A fold over a line' }]);
    await ctx.play(frame(ctx, PUZ.boxA, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'turn' });
    say(ctx, WM_SAY[g] || WM_SAY.turn, 'A half-turn about O.');
    await ctx.play(w.reveal('turn'));
    S.opts = since(ctx, before);
    // a wrong pick is tried first, in yellow
    if (g === 'slide' || g === 'fold') {
      const y = a.top.copy({ id: 'try', look: 'tracing', color: K.guess, names: false, z: 7 });
      await ctx.play(y.show({ runTime: 0 }));
      await ctx.play(y.moveBy(g === 'slide' ? CH8.slider(PUZ.slide) : CH8.reflector([[0, 0], [1, 0]]), { runTime: 1.2 }));
      await ctx.play(Indicate([y.paths[1], a.bottom.paths[1]], { scale: 1.3, runTime: 0.9 }));
      await ctx.play(y.hide({ runTime: 0.4 }));
    }
    S.O = pinO(ctx);
    await ctx.play(S.O.show());
    S.arc = halfArc(ctx);
    await ctx.play(AnimGroup([tr.moveBy(CH8.turner(O, -180), { runTime: 1.8 }), S.arc.show({ runTime: 1.8 })]));
    await ctx.play(AnimGroup([tr.flash(), a.bottom.flash()]));
  });

  beat('half-turn', {
    learn: 'So the bottom horse is a rotation image of the top one. A rotation keeps every distance, so the two horses must be congruent.',
    teach: 'So the horses are congruent?',
    ask: 'Why might we call the two horses congruent?',
    answer: 'A half-turn is a rotation, so the bottom horse is a rotation image of the top one, and a rotation keeps every distance: one horse looks like an exact copy of the other.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts || [], 0.4), frame(ctx, PUZ.boxA, {}, 0.6)]));
    S.opts = null;
    S.tr.set({ color: K.pink });
    await ctx.play(AnimGroup([S.arc.flash(), Indicate(S.O.mobs, { scale: 1.6, runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.a.top.flash(), S.a.bottom.flash()]));
  });

  // ================================================================== confess: congruent was only for polygons
  const smallAt = (ctx) => (ctx.narrow ? SMALL.narrow : SMALL.wide);
  // the two small triangles, with matching ticks on the sides and matching arcs at the corners
  function smallPair(ctx) {
    const at = smallAt(ctx);
    const L = SMALL.pts(at), R = SMALL.img(at);
    const spec = (id, P) => ({ id, paths: [{ pts: ['P', 'Q', 'R'], closed: true }], points: { P: { p: P[0], name: '', dot: false }, Q: { p: P[1], name: '', dot: false }, R: { p: P[2], name: '', dot: false } } });
    const left = CH8.figure(ctx.scene, spec('small-left', L), { width: 2, z: 6 });
    const right = CH8.figure(ctx.scene, spec('small-right', R), { width: 2, z: 6 });
    const tl = ctx.narrow ? 7 : 9;
    const marks = [];
    for (const P of [L, R]) {
      [[0, 1, 1], [1, 2, 2], [2, 0, 3]].forEach(([i, j, n]) => marks.push(CH5.ticks(ctx.scene, P[i], P[j], n, { len: tl, z: 9 })));
      [[0, 1], [1, 2], [2, 3]].forEach(([i, n]) => {
        const v = P[i], a = P[(i + 1) % 3], b = P[(i + 2) % 3];
        for (let k = 0; k < n; k++) marks.push(AN.arc(ctx.scene, v, a, b, { dir: 'short', rpx: (ctx.narrow ? 9 : 11) + 4 * k, color: K.white, width: 1.5, label: '', z: 9 }));
      });
    }
    const markMobs = () => marks.flatMap((m) => (m.parts ? arcMobs(m) : m.mobs));
    return { at, L, R, left, right, marks, markMobs, mobs: () => [...left.mobs, ...right.mobs, ...markMobs()] };
  }
  beat('confess', {
    learn: 'I have to confess: I called the horses congruent too soon. Our definition is for polygons, matched side for side and angle for angle.',
    teach: 'Old congruent: polygons only.',
    ask: 'Why can’t the old definition of congruent decide about the horses?',
    answer: 'It was made for polygons: two polygons are congruent if their vertices can be matched so that all corresponding sides and angles are equal. A horse has curves, not sides and corners, so there is nothing to match.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.tr.mobs, ...arcMobs(S.arc), ...S.O.mobs], 0.5), frame(ctx, puzBox(ctx), {}, 0.9)]));
    S.tr = null; S.arc = null; S.O = null;
    const sp = (S.sp = smallPair(ctx));
    await ctx.play(AnimGroup([sp.left.show({ runTime: 0.8 }), sp.right.show({ runTime: 0.8 })]));
    await ctx.play(LaggedStart(sp.marks.map((m) => m.show()), { lagRatio: 0.1 }));
    await ctx.play(Indicate([...S.a.top.paths, ...S.a.bottom.paths], { scale: 1.08, runTime: 1 }));
  });

  // ================================================================== definition (card)
  beat('definition', {
    learn: 'So here is a meaning that works for any figure: two figures are *congruent* if some isometry makes one the image of the other.',
    teach: 'New definition: congruent figures.',
    ask: 'What does it mean, from now on, for two figures to be congruent?',
    answer: 'Two figures are congruent if there is an isometry, a transformation that keeps every distance, under which the second figure is the image of the first.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.sp.mobs(), 0.5));
    S.sp = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Congruent figures', text: 'Two figures are *congruent* if some isometry carries one of them exactly onto the other.' }));
    await ctx.play(frame(ctx, PUZ.boxA, card.inset(), 0.8));
    await ctx.play(card.show());
  });

  // ================================================================== why-definition: an isometry makes an exact copy
  beat('why-definition', {
    learn: 'It fits the everyday idea: an isometry keeps every distance and angle, so it carries a figure onto an exact copy, curved or not.',
    teach: 'An isometry makes an exact copy.',
    ask: 'Why is this a sensible meaning for congruent?',
    answer: 'An isometry keeps every distance and every angle, so the image is an exact copy of the figure, whatever its shape: congruent in the everyday sense of “same size and shape”.',
  }, async (ctx) => {
    ctx.say();
    const a = S.a;
    // two distances on the top horse: nose to tail, ear to a front hoof
    S.ht = { t: 0 };
    const pairs = PUZ.pairs.map(([p, q]) => [FIG.horsePt(p), FIG.horsePt(q)]);
    const turned = (p) => () => CH8.turn(p, O, -S.ht.t);
    S.dist = pairs.map(([p, q]) => seg(p, q, { stroke: K.white, width: 1.5, z: 8 }));
    S.distT = pairs.map(([p, q], i) => CH5.ticks(ctx.scene, p, q, i + 1, { len: ctx.narrow ? 8 : 10, z: 9 }));
    await ctx.play(LaggedStart(S.dist.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup(S.distT.map((k) => k.show())));
    // a tracing carries them around with the half-turn
    const tr = (S.tr = a.top.image(CH8.turner(O, () => -S.ht.t), { color: K.muted, look: 'tracing', names: false, id: 'tracing-2', z: 6 }));
    S.moving = pairs.map(([p, q]) => seg(turned(p), turned(q), { stroke: K.pink, width: 1.5, z: 8 }));
    await ctx.play(tr.arrive({ how: 'fade', runTime: 0.4 }));
    ctx.scene.add(...S.moving);
    await ctx.play(tween(S.ht, { t: 180 }, 2));
    S.distB = pairs.map(([p, q], i) => CH5.ticks(ctx.scene, CH8.turn(p, O, 180), CH8.turn(q, O, 180), i + 1, { len: ctx.narrow ? 8 : 10, z: 9 }));
    await ctx.play(AnimGroup([tr.hide({ runTime: 0.4 }), ...S.distB.map((k) => k.show())]));
    S.tr = null;
    await ctx.play(LaggedStart([...S.dist, ...S.moving].map((m) => Indicate(m, { scale: 1.1, runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // ================================================================== agrees: for triangles the meanings agree
  beat('agrees', {
    learn: 'For triangles the two meanings agree: by the Isometry Triangle Theorem, an isometry image has three matching sides, so S.S.S. applies.',
    teach: 'For triangles, the two meanings agree.',
    ask: 'For triangles, do the old and the new meanings of congruent agree?',
    answer: 'Yes. By the Isometry Triangle Theorem a triangle and its image under any isometry have three pairs of equal sides, so they are congruent by S.S.S. in the old sense too.',
  }, async (ctx) => {
    ctx.say();
    const old = [...S.card.mobs, ...S.dist, ...S.moving, ...S.distT.flatMap((k) => k.mobs), ...S.distB.flatMap((k) => k.mobs)];
    S.card = null; S.dist = null; S.moving = null; S.distT = null; S.distB = null;
    await ctx.play(fadeAll(old, 0.5));
    const sp = (S.sp = smallPair(ctx));
    const z = SMALL.zoom(sp.at);
    await ctx.play(AnimGroup([fadeAll(S.a.mobs(), 0.6), frame(ctx, z, {}, 1)]));
    S.a = null;
    await ctx.play(AnimGroup([sp.left.show({ runTime: 0.6 }), sp.right.show({ runTime: 0.6 })]));
    const m = sp.at.m;
    S.mir = CH8.mirror(ctx.scene, [[m, 0], [m, 1]], { name: '', clip: [m - 3, z[1] + 0.9, m + 3, z[3]], z: 2 });
    await ctx.play(S.mir.show());
    const img = (S.img = sp.left.image(CH8.reflector([[m, 0], [m, 1]]), { color: K.gold, names: false, id: 'small-image', z: 7 }));
    await ctx.play(img.arrive({ runTime: 1.4 }));
    // the matching marks: one, two, three ticks on the sides and arcs at the corners, on both triangles
    await ctx.play(LaggedStart(sp.marks.map((k) => k.show()), { lagRatio: 0.08 }));
    await ctx.play(LaggedStart(sp.marks.map((k) => (k.parts ? k.flash() : Indicate(k.mobs, { scale: 1.3, runTime: 0.5 }))), { lagRatio: 0.06 }));
    S.thm = words(ctx, 'Isometry Triangle Theorem: S.S.S.', [m, z[1] + 0.35], K.white, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(Write(S.thm, { runTime: 0.8 }));
  });

  // ================================================================== kinds: the isometries known so far
  const kL = (ctx) => (ctx.narrow ? KINDS.narrow : KINDS);
  beat('kinds', {
    learn: 'Three kinds of isometry: reflections and translations (the barber’s man), rotations (the tortoise). Each keeps every distance.',
    teach: 'Three kinds of isometry.',
    ask: 'Which isometries do we know so far?',
    answer: 'Reflections (folds over a line, like the man in the barber’s mirror), translations (slides) and rotations (turns about a point, like the tortoise turned about its pin). Each keeps every distance, so each is an isometry.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = kL(ctx);
    frameNow(ctx, L.box);
    const fw = ctx.narrow ? 1.6 : 1.8;
    const icons = [];
    // reflection: the man from the barber's chair and his mirror image (gold) over a lavender line
    {
      const mx = L.mirrorX, line = [[mx, 0], [mx, 1]], y = L.at.refl[1];
      const f = CH8.figure(ctx.scene, FIG.manArt('man-r', L), { width: fw, z: 4 });
      const mir = CH8.mirror(ctx.scene, line, { name: '', clip: [mx - 1, y - 1.9, mx + 1, y + 1.7], z: 2, width: 2 });
      const img = f.image(CH8.reflector(line), { color: K.gold, names: false, id: 'man-r2' });
      const lab = words(ctx, 'reflection', L.label.refl, K.white);
      icons.push({ show: () => Succession([AnimGroup([f.show({ runTime: 0.7 }), mir.show({ runTime: 0.5 })]), img.arrive({ runTime: 1.1 }), Write(lab, { runTime: 0.4 })]), mobs: [...f.mobs, ...mir.mobs, ...img.mobs, lab] });
    }
    // translation: the man slid to the right (pink), with a gray arrow above
    {
      const a = L.at.trans, v = L.slide;
      const f = CH8.figure(ctx.scene, FIG.manArtAt('man-t', L, a), { width: fw, z: 4 });
      const img = f.image(CH8.slider(v), { color: K.pink, names: false, id: 'man-t2' });
      const y = L.arrowY, x0 = a[0] - 0.2, arrow = seg([x0, y], [x0 + v[0], y], { stroke: K.muted, width: 1.5, z: 3 });
      const head = W.chevron([x0 + v[0], y], [1, 0], { stroke: K.muted, width: 1.5, z: 3, len: 8 });
      const lab = words(ctx, 'translation', L.label.trans, K.white);
      icons.push({ show: () => Succession([f.show({ runTime: 0.7 }), AnimGroup([img.arrive({ runTime: 1.1 }), Create(arrow, { runTime: 1.1 })]), AnimGroup([FadeIn(head, { runTime: 0.3 }), Write(lab, { runTime: 0.4 })])]), mobs: [...f.mobs, ...img.mobs, arrow, head, lab] });
    }
    // rotation: the tortoise turned halfway around a white pin (pink); a pink arc runs from its head to the image's head
    {
      const c = L.at.rot, h0 = 51, n = 24;
      const f = CH8.figure(ctx.scene, FIG.tortoiseArt('tort', L), { width: fw, z: 4 });
      const img = f.image(CH8.turner(c, -180), { color: K.pink, names: false, id: 'tort2' });
      const cd = new Dot(c, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 8 });
      const arcPts = Array.from({ length: n + 1 }, (_, i) => FIG.polar(c, L.turnR, h0 - 180 * i / n));
      const arc = new PathMob(arcPts, { stroke: K.pink, width: 2, z: 3, cap: 'round' });
      const end = arcPts[n], tip = FIG.polar(c, L.turnR, h0 - 180 + 1);
      const head = W.chevron(end, FIG.sub(end, tip), { stroke: K.pink, width: 2, z: 3, len: 8 });
      const lab = words(ctx, 'rotation', L.label.rot, K.white);
      icons.push({ show: () => Succession([AnimGroup([f.show({ runTime: 0.7 }), FadeIn(cd, { runTime: 0.4 })]), AnimGroup([img.arrive({ runTime: 1.1 }), Create(arc, { runTime: 1.1 })]), AnimGroup([FadeIn(head, { runTime: 0.3 }), Write(lab, { runTime: 0.4 })])]), mobs: [...f.mobs, ...img.mobs, cd, arc, head, lab] });
    }
    S.icons = icons;
    for (const ic of icons) await ctx.play(ic.show());
  });

  // ================================================================== the pentagons
  const pent = (ctx) => (ctx.narrow ? PENT.narrow : PENT.wide);
  function pentagons(ctx) {
    const P = pent(ctx);
    const fig = (id, pts) => CH8.figure(ctx.scene, { id, paths: [{ pts, closed: true }], points: {} }, { width: 2, z: 4 });
    const figs = { A: fig('pent-a', P.A), B: fig('pent-b', P.B), C: fig('pent-c', P.C), D: fig('pent-d', P.D) };
    const names = Object.fromEntries(['A', 'B', 'C', 'D'].map((k) => [k, label(ctx, k, P.mids[k], K.white, { size: ctx.narrow ? 16 : 20 })]));
    return { P, figs, names, mobs: () => [...Object.values(figs).flatMap((f) => f.mobs), ...Object.values(names)] };
  }
  const NM_KEY = { ab: 'refl', bc: 'trans', cd: 'rot' };
  const NM_SAY = {
    right: 'Right. A flips over a line onto B, B slides onto C, and C turns a quarter of the way around a point onto D.',
    ab: 'B faces the other way from A: its tall wall is on the left. So A was flipped over a line: A to B is a reflection.',
    bc: 'B and C face the same way and only their place differs: B to C is a slide, a translation.',
    cd: 'D is C turned a quarter of the way around a point: C to D is a rotation.',
  };
  const nmKind = (d) => { if (!d) return 'right'; for (const k of ['ab', 'bc', 'cd']) if (d[k] !== NM_KEY[k]) return k; return 'right'; };
  // the three moves as motions: a fold, a slide, a quarter turn clockwise
  const moves = (P) => ({ ab: CH8.reflector(P.mirror), bc: CH8.slider(P.slide), cd: CH8.turner(P.center, -90) });
  beat('name-moves', {
    learn: 'Four pentagons: each is an image of the one before it. Drag each card below into the box that names its move.',
    teach: 'Drag each card to its move.',
    ask: 'Each pentagon is an image of the one before it. Which move takes A to B, B to C, and C to D?',
    answer: 'A to B is a reflection (B is flipped), B to C a translation (only its place changes), C to D a rotation (a quarter turn about a point).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const pg = (S.pg = pentagons(ctx));
    frameNow(ctx, pg.P.box);
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((k) => AnimGroup([pg.figs[k].show({ runTime: 0.7 }), Write(pg.names[k], { runTime: 0.5 })])), { lagRatio: 0.35 }));
    const before = new Set(ctx.scene.mobs);
    const w = W.sorter(ctx.scene, [{ id: 'ab', text: 'A to B' }, { id: 'bc', text: 'B to C' }, { id: 'cd', text: 'C to D' }],
      [{ id: 'refl', text: 'Reflection' }, { id: 'trans', text: 'Translation' }, { id: 'rot', text: 'Rotation' }], { size: ctx.narrow ? 14 : 16 });
    await ctx.play(frame(ctx, pg.P.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, NM_KEY) });
    say(ctx, NM_SAY[nmKind(d)], 'Reflection, translation, rotation.');
    await ctx.play(w.reveal(NM_KEY));
    S.opts = since(ctx, before);
    // each move replays over its pair: a gold fold over a lavender line, a pink slide, a pink turn about a white point
    const P = pg.P, T = moves(P);
    const clip = [P.mirror[0][0] - 1, P.box[1] + 0.3, P.mirror[0][0] + 1, P.box[3] - 0.3];
    S.pm = CH8.mirror(ctx.scene, P.mirror, { name: '', clip: ctx.narrow ? [clip[0], -1.0, clip[2], 1.6] : clip, z: 2, width: 2 });
    const c1 = pg.figs.A.image(T.ab, { color: K.gold, names: false, id: 'pent-ab' });
    await ctx.play(S.pm.show({ runTime: 0.5 }));
    await ctx.play(c1.arrive({ runTime: 1.2 }));
    const c2 = pg.figs.B.image(T.bc, { color: K.pink, names: false, id: 'pent-bc' });
    await ctx.play(c2.arrive({ runTime: 1.2 }));
    S.pc = point(ctx, P.center, '', 0, { r: 4 });
    await ctx.play(S.pc.show(0.3));
    const c3 = pg.figs.C.image(T.cd, { color: K.pink, names: false, id: 'pent-cd' });
    await ctx.play(c3.arrive({ runTime: 1.2 }));
    S.copies = [c1, c2, c3];
  });

  const AD_SAY = {
    yes: 'Yes. Each move keeps every distance, so the three in a row do too: their composite is an isometry, and A\u00a0≅\u00a0D.',
    no: 'True, no single fold, slide or turn does it. But the composite of all three keeps every distance, so it is an isometry, and A\u00a0≅\u00a0D.',
  };
  beat('a-to-d', {
    learn: 'Now just pentagons A and D. Is there an isometry through which D is the image of A? Tap one of the two boxes below.',
    teach: 'Tap Yes or No below: is D an image of A?',
    ask: 'Is there an isometry through which pentagon D is the image of pentagon A?',
    answer: 'Yes: the composite of the reflection, the translation and the rotation, one after another. Each keeps every distance, so the composite does too; it is an isometry, and A ≅ D.',
  }, async (ctx) => {
    ctx.say();
    const pg = S.pg;
    await ctx.play(fadeAll([...(S.opts || []), ...S.copies.flatMap((c) => c.mobs), ...S.pm.mobs, ...S.pc.mobs], 0.5));
    S.opts = null; S.copies = null; S.pm = null; S.pc = null;
    for (const k of ['B', 'C']) { pg.figs[k].set({ opacity: 0.3 }); pg.names[k].set({ opacity: 0.3 }); }
    await ctx.play(Indicate([...pg.figs.A.paths, ...pg.figs.D.paths, pg.names.A, pg.names.D], { scale: 1.15, runTime: 0.8 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'yes', text: 'Yes: the three moves in a row' }, { id: 'no', text: 'No: no single move does it' }]);
    await ctx.play(frame(ctx, pg.P.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, AD_SAY[g] || AD_SAY.yes, 'Yes: the composite, so A\u00a0≅\u00a0D.');
    await ctx.play(w.reveal('yes'));
    S.opts = since(ctx, before);
    const T = moves(pg.P);
    const c = (S.allMove = pg.figs.A.image(CH8.then(T.ab, T.bc, T.cd), { color: K.pink, names: false, id: 'pent-ad' }));
    await ctx.play(c.arrive({ runTime: 3 }));
    await ctx.play(AnimGroup([c.flash(), pg.figs.D.flash()]));
  });

  // ================================================================== composites: five reflections in a row
  beat('composites', {
    learn: 'A translation is two reflections, and so is a rotation. So A to D is five reflections in a row: a composite of reflections.',
    teach: 'Five reflections in a row: still an isometry.',
    ask: 'Why is any composite of reflections an isometry?',
    answer: 'Each reflection keeps every distance, so a chain of them does too. Translations and rotations are two reflections each, so A to D here is five reflections in a row.',
  }, async (ctx) => {
    ctx.say();
    const pg = S.pg, P = pg.P;
    await ctx.play(AnimGroup([fadeAll([...(S.opts || []), ...S.allMove.mobs], 0.5), frame(ctx, P.box, {}, 0.6)]));
    S.opts = null; S.allMove = null;
    for (const k of ['B', 'C']) { pg.figs[k].set({ opacity: 1 }); pg.names[k].set({ opacity: 1 }); }
    // the five mirrors, gray, each clipped near the pair it moves, numbered in order
    const b = P.box, L = P.five.lines;
    const clips = ctx.narrow
      ? [[-7.2, -1.6, -5.2, 1.6], [-4.4, -2.8, -1.2, 0.6], [-4.4, -4.6, -1.2, -2.4], [-9.6, -2, -2.8, -0.8], [-8.0, -4.4, -4.0, 0.4]]
      : [[-7.2, -1.6, -5.2, 1.6], [-2, -1.6, 0, 1.6], [0.3, -1.6, 2.3, 1.6], [3.6, -1.4, 5.6, 4.6], [2.6, -1.4, 6.0, 2.0]];
    S.five = L.map((l, i) => CH8.mirror(ctx.scene, l, { name: '', color: K.muted, clip: [Math.max(clips[i][0], b[0]), Math.max(clips[i][1], b[1]), Math.min(clips[i][2], b[2]), Math.min(clips[i][3], b[3])], z: 2, width: 1.5, arrows: false }));
    S.fiveN = L.map((l, i) => {
      const e = S.five[i].ends(), top = e[0][1] > e[1][1] ? e[0] : e[1];
      return label(ctx, String(i + 1), top, K.muted, { size: ctx.narrow ? 12 : 14, dy: -10 * ctx.uiScale });
    });
    await ctx.play(LaggedStart(S.five.map((m, i) => AnimGroup([m.show({ runTime: 0.5 }), Write(S.fiveN[i], { runTime: 0.4 })])), { lagRatio: 0.4 }));
    const c = (S.allMove = pg.figs.A.image(CH8.then(...L.map((l) => CH8.reflector(l))), { color: K.pink, names: false, id: 'pent-five' }));
    await ctx.play(c.arrive({ runTime: 4.5 }));
    await ctx.play(AnimGroup([c.flash(), pg.figs.D.flash()]));
  });

  // ================================================================== the triangles
  // the two triangles: side by side (wide), or stacked, △ABC above △DEF (a phone); S.T is the layout in use
  const TR = (ctx) => (ctx.narrow ? TRI.narrow : TRI);
  const triBox = (ctx) => TR(ctx).box;
  // equal halves of a segment: a small gray ring on each half, so they never read as the sides' tick marks
  const halves = (ctx, p, q) => {
    const at = (t) => () => { const a = pt(p), b = pt(q); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const rings = [0.25, 0.75].map((t) => {
      const f = at(t), d = new Dot(f(), { r: ctx.narrow ? 3.5 : 4, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 9 });
      d.addUpdater((m) => { m.p = f(); });
      return d;
    });
    return { mobs: rings, show: () => AnimGroup(rings.map((d) => FadeIn(d, { runTime: 0.4 }))) };
  };
  const TICKS = [['A', 'B', 1], ['B', 'C', 2], ['C', 'A', 3]];
  const DEF_OF = { A: 'D', B: 'E', C: 'F' };
  // degs: where a name sits (degrees), when the default spot would meet another name
  const triSpec = (id, pts, names, degs = []) => ({ id, paths: [{ pts: ['A', 'B', 'C'], closed: true }],
    points: Object.fromEntries(['A', 'B', 'C'].map((k, i) => [k, { p: pts[i], name: names[i], ...(degs[i] == null ? {} : { nameDeg: degs[i] }) }])) });
  function tickTri(ctx, f, n0 = 0) {
    return TICKS.map(([a, b, n]) => CH5.ticks(ctx.scene, () => f.p(a), () => f.p(b), n + n0, { len: ctx.narrow ? 8 : 10, z: 9 }));
  }
  // △ABC and △DEF (D, E, F live from S.def), each with matching ticks
  function triangles(ctx, defPts) {
    const T = S.T;
    const abc = CH8.figure(ctx.scene, triSpec('abc', [T.A, T.B, T.C], ['A', 'B', 'C'], [null, 90]), { size: nm(ctx), z: 6 });
    // F's name sits below-left, clear of the segment B′E that later runs just above F
    const def = CH8.figure(ctx.scene, triSpec('def', [0, 1, 2].map((i) => () => defPts()[i]), ['D', 'E', 'F'], [null, null, ctx.narrow ? 180 : 205]), { size: nm(ctx), z: 6 });
    return { abc, def, tA: tickTri(ctx, abc), tD: tickTri(ctx, def) };
  }
  const triMobs = (t) => [...t.abc.mobs, ...t.def.mobs, ...t.tA.flatMap((k) => k.mobs), ...t.tD.flatMap((k) => k.mobs)];
  beat('triangles', {
    learn: 'Two triangles whose sides match, as the ticks show. They are congruent if some isometry carries △ABC onto △DEF.',
    teach: 'An isometry from △ABC to △DEF?',
    ask: 'What would show that △ABC and △DEF are congruent in the new sense?',
    answer: 'An isometry under which △DEF is the image of △ABC, with A going to D, B to E and C to F.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const T = (S.T = TR(ctx));
    S.def = { D: T.D.slice(), turn: 0 };
    const defPts = () => FIG.defAt(S.def.D, S.def.turn, T);
    S.defPts = defPts;
    frameNow(ctx, triBox(ctx));
    const t = (S.t = triangles(ctx, defPts));
    await ctx.play(t.abc.show({ runTime: 0.9 }));
    await ctx.play(t.def.show({ runTime: 0.9 }));
    for (let i = 0; i < 3; i++) await ctx.play(AnimGroup([t.tA[i].show(), t.tD[i].show()]));
  });

  // ================================================================== need: a slide and a turn are not enough
  beat('need', {
    learn: 'Slide and turn a tracing of △ABC so A meets D and B meets E: C lands on the wrong side of DE. △DEF is △ABC turned over.',
    teach: 'Slide and turn: C lands wrong.',
    ask: 'Why can’t a slide and a turn carry △ABC onto △DEF?',
    answer: 'Once A is on D and B is on E, C lands on the other side of DE from F. △DEF is a turned-over copy of △ABC, and slides and turns never turn a figure over.',
  }, async (ctx) => {
    ctx.say();
    const t = S.t;
    const tr = (S.tr = t.abc.copy({ id: 'abc-tracing', look: 'tracing', names: false, z: 5 }));
    await ctx.play(tr.show({ runTime: 0.5 }));
    const T = S.T, dir = T.direct;
    await ctx.play(tr.moveBy(CH8.slider(dir.slide), { runTime: 1.4 }));
    await ctx.play(tr.moveBy(CH8.turner(T.D, dir.turn), { runTime: 1.2 }));
    const cs = dir.Cstar;
    S.miss = dashed(cs, T.F);
    await ctx.play(AnimGroup([Create(S.miss, { runTime: 0.6 }), Indicate([tr.dots.find((d) => d.ptId === 'C') || tr.paths[0]], { scale: 1.6, runTime: 0.8 })]));
    await ctx.play(Indicate(t.def.dots.filter((d) => d.ptId === 'C'), { scale: 2.2, runTime: 0.8 }));
  });

  // ================================================================== idea: which mirror sends A to D?
  const ID_SAY = {
    pb: 'Yes. A reflection sends A to D exactly when the mirror is the perpendicular bisector of AD. Call that mirror ℓ₁.',
    ad: 'A point on the mirror is its own image, so A would stay put. The mirror must be the perpendicular bisector of AD: call it ℓ₁.',
    any: 'Most lines between them send A somewhere else. Only the perpendicular bisector of AD sends A exactly onto D: call it ℓ₁.',
  };
  const R = () => FIG.recipe([S.T.A, S.T.B, S.T.C], S.defPts());
  const mirrorClip = (ctx, box) => () => {
    const v = CH8.viewBox(ctx.scene, 6 * (ctx.uiScale || 1)), f = S.view || box;
    return [Math.max(box[0], v[0], f[0]), Math.max(box[1], v[1], f[1]), Math.min(box[2], v[2], f[2]), Math.min(box[3], v[3], f[3])];
  };
  const L1 = () => R().l1, L2 = () => R().l2, L3 = () => R().l3;
  const l2At = (ctx) => (ctx.narrow ? 0.15 : 0.92); // on a phone ℓ₂'s name sits at its right end, away from D
  const mirrorOf = (ctx, line, name, color, nameAt, nameSide = 1) => CH8.mirror(ctx.scene, line, { name, color, clip: mirrorClip(ctx, S.T.dragBox), nameAt, nameSide, size: nm(ctx), z: 2 });
  beat('idea', {
    learn: 'Only a reflection turns a figure over, so use reflections, one vertex at a time. Which mirror reflects A onto D? Tap a box below.',
    teach: 'Tap the box with the mirror for A to D.',
    ask: 'Which mirror reflects A onto D?',
    answer: 'The perpendicular bisector of AD: by the definition of a reflection, D is the image of A exactly when the mirror is the perpendicular bisector of AD.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAll([...S.tr.mobs, S.miss], 0.5));
    S.tr = null; S.miss = null;
    const T = S.T;
    S.ad = dashed(T.A, T.D);
    S.qm = label(ctx, '?', FIG.add(FIG.mid(T.A, T.D), ctx.narrow ? [-0.55, 0.3] : [0.55, 0.55]), K.muted, { size: ctx.narrow ? 22 : 28 });
    await ctx.play(AnimGroup([Create(S.ad, { runTime: 0.7 }), Write(S.qm, { runTime: 0.5 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'pb', text: 'The perpendicular bisector of AD' }, { id: 'ad', text: 'The line AD itself' }, { id: 'any', text: 'Any line between A and D' }]);
    await ctx.play(frame(ctx, triBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pb' });
    say(ctx, ID_SAY[g] || ID_SAY.pb, 'ℓ₁: the perpendicular bisector of AD.');
    await ctx.play(w.reveal('pb'));
    S.opts = since(ctx, before);
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    const l1 = (S.l1 = mirrorOf(ctx, L1, 'ℓ₁', K.lav, 0.9));
    const m = FIG.mid(T.A, T.D);
    S.sq = AN.arc(ctx.scene, m, T.D, () => FIG.add(m, FIG.sub(L1()[1], L1()[0])), { right: true, rpx: ctx.narrow ? 10 : 12, color: K.white, width: 1.5, label: '', z: 9 });
    S.adT = halves(ctx, T.A, T.D);
    await ctx.play(l1.show());
    await ctx.play(AnimGroup([S.sq.show(), S.adT.show()]));
  });

  // ================================================================== first: through ℓ₁
  const GOLD_T = [['△DB′C′', K.gold, 'text']], PINK_T = [['△DEC″', K.pink, 'text']];
  beat('first', {
    learn: 'Reflect △ABC through ℓ₁. A lands on D, and B and C land at new points B′ and C′: the gold △DB′C′.',
    teach: 'Reflect through ℓ₁: △DB′C′.',
    ask: 'Where does △ABC go when it is reflected through ℓ₁?',
    answer: 'A lands on D (that is how ℓ₁ was chosen), and B and C land at new points B′ and C′, giving △DB′C′.',
  }, async (ctx) => {
    tints(ctx, GOLD_T);
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...(S.opts || []), S.ad, ...arcMobs(S.sq), ...S.adT.mobs], 0.5), frame(ctx, triBox(ctx), {}, 0.6)]));
    S.opts = null; S.ad = null; S.sq = null; S.adT = null;
    const t = S.t;
    const i1 = (S.i1 = t.abc.image(CH8.reflector(L1), { color: K.gold, names: false, id: 'img-1', z: 5 }));
    const c1 = () => centroid([i1.p('A'), i1.p('B'), i1.p('C')]);
    S.n1 = [liveName(ctx, () => i1.p('B'), 'B′', c1), liveName(ctx, () => i1.p('C'), 'C′', ctx.narrow ? () => FIG.add(i1.p('C'), [1, 0]) : c1)];
    await ctx.play(i1.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup(S.n1.map((n) => Write(n, { runTime: 0.5 }))));
  });

  // ================================================================== second: through ℓ₂
  beat('second', {
    learn: 'Next, B′ must land on E: reflect through ℓ₂, the perpendicular bisector of B′E. D stays put, and C′ lands at C″ (“C double prime”).',
    teach: 'Reflect through ℓ₂: △DEC″.',
    ask: 'Which mirror comes next, and where does △DB′C′ go?',
    answer: 'ℓ₂, the perpendicular bisector of B′E. B′ lands on E, D does not move, and C′ lands at a new point C″: △DEC″.',
  }, async (ctx) => {
    tints(ctx, PINK_T);
    ctx.say();
    const i1 = S.i1;
    S.be = dashed(() => i1.p('B'), S.T.E);
    await ctx.play(Create(S.be, { runTime: 0.6 }));
    const l2 = (S.l2 = mirrorOf(ctx, L2, 'ℓ₂', K.peri, l2At(ctx)));
    await ctx.play(l2.show());
    const i2 = (S.i2 = i1.image(CH8.reflector(L2), { color: K.pink, names: false, id: 'img-2', z: 5 }));
    const c2 = () => centroid([i2.p('A'), i2.p('B'), i2.p('C')]);
    S.n2 = [liveName(ctx, () => i2.p('C'), 'C″', c2)];
    await ctx.play(fadeAll([S.be], 0.3));
    S.be = null;
    await ctx.play(i2.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup([Write(S.n2[0], { runTime: 0.5 }), Indicate(S.t.def.dots.filter((d) => d.ptId === 'A'), { scale: 2.2, runTime: 0.9 })]));
  });

  // ================================================================== d-stays: why D does not move (1)
  beat('d-stays', {
    learn: 'Why does D stay put? The fold through ℓ₁ kept distance, so DB′ = AB, and AB = DE (one tick). So D is as far from B′ as from E.',
    teach: 'DB′ = AB = DE.',
    ask: 'Why is D just as far from B′ as from E?',
    answer: 'The reflection through ℓ₁ carried A to D and B to B′ and keeps distance, so DB′ = AB; and AB = DE is given. So DB′ = DE.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const i1 = S.i1, t = S.t, T = S.T;
    S.i2.set({ opacity: 0.25 });
    for (const n of S.n2) n.set({ opacity: 0.25 });
    // the two equalities beside the figure, then chained: DE flies in from the second line (habit c)
    const q = (S.eq = CH8.eqs(ctx.scene, { place: ctx.narrow ? 'bottom' : 'right', width: ctx.narrow ? 180 : 200 }));
    q.add('db', "DB' = AB");
    q.add('ab', 'AB = DE');
    await ctx.play(frame(ctx, triBox(ctx), q.inset(), 0.7));
    S.db = seg(T.D, () => i1.p('B'), { stroke: K.white, width: 2.5, z: 8 });
    S.dbT = CH5.ticks(ctx.scene, T.D, () => i1.p('B'), 1, { len: ctx.narrow ? 8 : 10, z: 9 });
    await ctx.play(AnimGroup([Create(S.db, { runTime: 0.7 }), S.dbT.show(), q.show(['db'])]));
    await ctx.play(AnimGroup([Indicate([...t.tA[0].mobs, ...t.tD[0].mobs, S.dbT.mob], { scale: 1.6, runTime: 1 }), q.show(['ab'])]));
    await ctx.play(q.morph('db', "DB' = DE", { extra: ['ab'], key: [['AB', null], [null, 'DE']], runTime: 1.2 }));
  });

  // ================================================================== on-mirror: why D does not move (2)
  beat('on-mirror', {
    learn: 'The midpoint of B′E is too. By the Equidistant Points Theorem they fix ℓ₂, so D is on the mirror ℓ₂ and stays put.',
    teach: 'D lies on ℓ₂, so it stays put.',
    ask: 'Why does ℓ₂ pass through D, and why does that keep D in place?',
    answer: 'D and the midpoint of B′E are each equidistant from B′ and E, so by the Equidistant Points Theorem they determine the perpendicular bisector ℓ₂: D lies on it. A point on a mirror is its own image, so D stays put.',
  }, async (ctx) => {
    ctx.say();
    const i1 = S.i1, T = S.T;
    const m = () => FIG.mid(i1.p('B'), T.E);
    S.mE = dashed(() => i1.p('B'), T.E);
    S.mDot = new Dot(m(), { r: 4, style: { fill: K.white, stroke: 'none' }, z: 12 });
    S.mT = halves(ctx, () => i1.p('B'), T.E);
    S.de = seg(T.D, T.E, { stroke: K.white, width: 2.5, z: 8 });
    await ctx.play(AnimGroup([Create(S.mE, { runTime: 0.6 }), FadeIn(S.mDot, { runTime: 0.4 }), S.mT.show()]));
    await ctx.play(AnimGroup([Create(S.de, { runTime: 0.6 }), S.l2.flash()]));
    await ctx.play(Indicate([S.mDot, ...S.t.def.dots.filter((d) => d.ptId === 'A')], { scale: 2.2, runTime: 0.9 }));
  });

  // ================================================================== third: through ℓ₃
  beat('third', {
    learn: 'Last, C″ must land on F: reflect through ℓ₃, the perpendicular bisector of C″F. As with ℓ₂, D and E lie on ℓ₃, so they stay put.',
    teach: 'Reflect through ℓ₃: onto △DEF.',
    ask: 'Which mirror is last, and why do D and E stay where they are?',
    answer: 'ℓ₃, the perpendicular bisector of C″F. DC″ = AC = DF and EC″ = BC = EF, so D and E are each as far from C″ as from F; by the Equidistant Points Theorem they lie on ℓ₃, and the reflection leaves them in place while C″ lands on F.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const old = [S.db, ...S.dbT.mobs, S.mE, S.mDot, ...S.mT.mobs, S.de, ...S.eq.mobs];
    S.db = null; S.dbT = null; S.mE = null; S.mDot = null; S.mT = null; S.de = null; S.eq = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, triBox(ctx), {}, 0.6)]));
    S.i2.set({ opacity: 1 });
    for (const n of S.n2) n.set({ opacity: 1 });
    S.i1.set({ opacity: 0.35 });
    for (const n of S.n1) n.set({ opacity: 0.35 });
    const i2 = S.i2;
    S.cf = dashed(() => i2.p('C'), () => S.defPts()[2]);
    await ctx.play(Create(S.cf, { runTime: 0.6 }));
    const l3 = (S.l3 = mirrorOf(ctx, L3, 'ℓ₃', K.teal, 0.08, -1));
    await ctx.play(l3.show());
    await ctx.play(fadeAll([S.cf], 0.3));
    S.cf = null;
    const i3 = (S.i3 = i2.image(CH8.reflector(L3), { color: K.white, names: false, id: 'img-3', z: 7 }));
    i3.set({ width: 3 });
    await ctx.play(i3.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup([i3.flash(), S.t.def.flash()]));
  });

  // ================================================================== composite: three reflections in one run
  beat('composite', {
    learn: 'So three reflections make an isometry carrying △ABC onto △DEF: they are congruent. Call these three steps the mirror recipe.',
    teach: 'Three reflections: △ABC ≅ △DEF.',
    ask: 'What does the composite of the three reflections show?',
    answer: 'It is an isometry (each reflection keeps every distance) under which △DEF is the image of △ABC, so △ABC ≅ △DEF by the new definition.',
  }, async (ctx) => {
    ctx.say();
    const t = S.t;
    await ctx.play(fadeAll([...S.i1.mobs, ...S.n1, ...S.i2.mobs, ...S.n2, ...S.i3.mobs], 0.5));
    const all = (S.run = t.abc.image(CH8.then(CH8.reflector(L1), CH8.reflector(L2), CH8.reflector(L3)), { color: K.pink, names: false, id: 'img-run', z: 7 }));
    await ctx.play(all.arrive({ runTime: 3.6 }));
    await ctx.play(AnimGroup([all.flash(), t.def.flash(), S.l1.flash(), S.l2.flash(), S.l3.flash()]));
    // keep the parts for the explore: images and names rebuilt hidden there
    S.i1 = null; S.i2 = null; S.i3 = null; S.n1 = null; S.n2 = null;
  });

  // ================================================================== move-def: drag △DEF (habit d)
  const MD_DONE = 'Wherever △DEF goes, three reflections carry △ABC exactly onto it. The mirror recipe always works.';
  beat('move-def', {
    learn: 'Drag the white dot at D to slide △DEF, and the white dot at F to turn it. The mirror recipe finds new mirrors each time.',
    teach: 'Drag the white dots at D and at F.',
    ask: 'As △DEF slides and turns, what happens to the three mirrors and the images?',
    answer: 'The mirrors move, but the recipe always works: three reflections carry △ABC exactly onto △DEF, wherever it is.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const t = S.t;
    const T = S.T;
    // the composite's pink run and its three mirrors give way to live ones; △ABC and △DEF stay
    const old = [...S.run.mobs, ...S.l1.mobs, ...S.l2.mobs, ...S.l3.mobs];
    S.run = null; S.l1 = null; S.l2 = null; S.l3 = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, T.dragBox, tagIns(ctx, 2), 0.8)]));
    S.def = { D: T.D.slice(), turn: 0 };
    // the live chain: gold, pink, then the last image on △DEF; the three mirrors
    const i1 = t.abc.image(CH8.reflector(L1), { color: K.gold, names: false, id: 'live-1', z: 5 });
    const i2 = i1.image(CH8.reflector(L2), { color: K.pink, names: false, id: 'live-2', z: 5 });
    S.live = [i1, i2];
    S.l1 = mirrorOf(ctx, L1, 'ℓ₁', K.lav, 0.9);
    S.l2 = mirrorOf(ctx, L2, 'ℓ₂', K.peri, l2At(ctx));
    S.l3 = mirrorOf(ctx, L3, 'ℓ₃', K.teal, 0.08, -1);
    await ctx.play(AnimGroup([S.l1.show(), S.l2.show(), S.l3.show(), i1.arrive({ how: 'fade', runTime: 0.6 }), i2.arrive({ how: 'fade', runTime: 0.6 })]));
    S.used = tag(ctx, `mirrors used: ${R().used}`, K.white, 0);
    S.used.addUpdater((m) => m.setContent(`mirrors used: ${R().used}`));
    const st = ctx.store;
    st.moved = st.moved || { D: false, F: false };
    const count = () => (st.moved.D ? 1 : 0) + (st.moved.F ? 1 : 0);
    S.counter = tag(ctx, `moved: ${count()} of 2`, K.muted, 1);
    await ctx.play(AnimGroup([Write(S.used, { runTime: 0.4 }), Write(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, MD_DONE, 'Three mirrors, every time.'); return; }
    const done = () => { S.counter.setContent(`moved: ${count()} of 2`); if (count() === 2) say(ctx, MD_DONE, 'Three mirrors, every time.'); };
    const snap = (v) => FIG.r3(Math.round(v / T.snap) * T.snap);
    const h0 = FIG.heading(T.D, T.F), rF = FIG.dist(T.D, T.F);
    const fNow = () => FIG.polar(S.def.D, rF, h0 + S.def.turn);
    const wd = W.dragPoint(ctx.scene, S.def.D.slice(), { bounds: T.dBox, label: 'The white dot at D: drag it to slide triangle DEF' });
    const wf = W.dragPoint(ctx.scene, fNow(), { label: 'The white dot at F: drag it to turn triangle DEF about D' });
    wd.on((v) => {
      const q = [snap(v[0]), snap(v[1])];
      if (Math.abs(q[0] - v[0]) > 1e-9 || Math.abs(q[1] - v[1]) > 1e-9) { wd.setDraft(q); return; }
      S.def.D = q;
      wf.setDraft(fNow());
      if (!st.moved.D && FIG.dist(q, T.D) > 0.25) { st.moved.D = true; done(); }
      ctx.poke();
    });
    wf.on((v) => {
      const turn = Math.max(T.range[0], Math.min(T.range[1], Math.round(FIG.turnFrom(h0, FIG.heading(S.def.D, v)))));
      const q = FIG.polar(S.def.D, rF, h0 + turn);
      if (FIG.dist(q, v) > 1e-6) { wf.setDraft(q); return; }
      S.def.turn = turn;
      if (!st.moved.F && Math.abs(turn) >= 3) { st.moved.F = true; done(); }
      ctx.poke();
    });
    S.drags = [wd, wf];
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== fewer: two mirrors are sometimes enough (ABCD and EFGH)
  // EFGH is ABCD only turned; the recipe's first two mirrors already carry ABCD onto it, and they cross at the center
  const quadOf = (ctx) => (ctx.narrow ? QUAD.narrow : QUAD);
  const QK = ['A', 'B', 'C', 'D'];
  const quadSpec = (id, pts, names) => ({ id, paths: [{ pts: QK, closed: true }],
    points: Object.fromEntries(QK.map((k, i) => [k, { p: pts[i], name: names[i] }])) });
  const quadMid = (ps) => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
  const GOLD_Q = [['EB′C′D′', K.gold, 'text']];
  beat('fewer', {
    learn: 'A new pair: EFGH is ABCD only turned, not turned over. As before, reflect ABCD through ℓ₁, the perpendicular bisector of AE.',
    teach: 'Reflect through ℓ₁: EB′C′D′.',
    ask: 'Where does ABCD land when it is reflected through ℓ₁, the perpendicular bisector of AE?',
    answer: 'A lands on E (that is how ℓ₁ was chosen), and B, C and D land at new points B′, C′ and D′: the gold EB′C′D′.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, GOLD_Q);
    ctx.say();
    const Q = (S.Q = quadOf(ctx));
    frameNow(ctx, Q.box, tagIns(ctx, 1));
    const abcd = CH8.figure(ctx.scene, quadSpec('abcd', [Q.A, Q.B, Q.C, Q.D], QK), { size: nm(ctx), z: 6 });
    const efgh = CH8.figure(ctx.scene, quadSpec('efgh', [Q.E, Q.F, Q.G, Q.H], ['E', 'F', 'G', 'H']), { size: nm(ctx), z: 6 });
    S.qd = { abcd, efgh };
    await ctx.play(abcd.show({ runTime: 0.8 }));
    await ctx.play(efgh.show({ runTime: 0.8 }));
    const ae = dashed(Q.A, Q.E);
    await ctx.play(Create(ae, { runTime: 0.6 }));
    const clip = mirrorClip(ctx, Q.box);
    S.qd.l1 = CH8.mirror(ctx.scene, Q.l1, { name: 'ℓ₁', color: K.lav, clip, nameAt: 0.9, nameSide: -1, size: nm(ctx), z: 2 });
    await ctx.play(S.qd.l1.show());
    await ctx.play(fadeAll([ae], 0.3));
    const i1 = (S.qd.i1 = abcd.image(CH8.reflector(Q.l1), { color: K.gold, names: false, id: 'quad-1', z: 5 }));
    const c1 = () => quadMid(QK.map((k) => i1.p(k)));
    S.qd.n1 = ['B', 'C', 'D'].map((k) => liveName(ctx, () => i1.p(k), `${k}′`, c1));
    await ctx.play(i1.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup(S.qd.n1.map((n) => Write(n, { runTime: 0.5 }))));
  });

  // ================================================================== fewer-2: the second mirror finishes the job
  beat('fewer-2', {
    learn: 'Then reflect through ℓ₂, the perpendicular bisector of B′F. The figure lands on all of EFGH: two flips leave it facing its first way.',
    teach: 'Reflect through ℓ₂: onto EFGH.',
    ask: 'After the reflection through ℓ₂, the perpendicular bisector of B′F, why is no third mirror needed?',
    answer: 'The reflection through ℓ₂ carries EB′C′D′ exactly onto EFGH: C′ lands on G and D′ on H as well. Each flip turns a figure over, so two flips leave it facing its first way, as EFGH does.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const Q = S.Q, q = S.qd;
    const bf = dashed(() => q.i1.p('B'), Q.F);
    await ctx.play(Create(bf, { runTime: 0.6 }));
    q.l2 = CH8.mirror(ctx.scene, Q.l2, { name: 'ℓ₂', color: K.peri, clip: mirrorClip(ctx, Q.box), nameAt: 0.9, nameSide: 1, size: nm(ctx), z: 2 });
    await ctx.play(q.l2.show());
    await ctx.play(fadeAll([bf], 0.3));
    q.i1.set({ opacity: 0.35 });
    for (const n of q.n1) n.set({ opacity: 0.35 });
    q.i2 = q.i1.image(CH8.reflector(Q.l2), { color: K.pink, names: false, id: 'quad-2', z: 7 });
    await ctx.play(q.i2.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup([q.i2.flash(), q.efgh.flash()]));
    S.qTag = tag(ctx, 'mirrors used: 2', K.white, 0);
    await ctx.play(Write(S.qTag, { runTime: 0.4 }));
  });

  // ================================================================== center: two crossing mirrors make a rotation
  beat('center', {
    learn: 'ℓ₁ and ℓ₂ cross at O. Two reflections through crossing mirrors make a rotation: EFGH is ABCD turned 90° about O, the center.',
    teach: 'The mirrors cross at the center, O.',
    ask: 'Where do ℓ₁ and ℓ₂ meet, and what single motion carries ABCD onto EFGH?',
    answer: 'At O, the center of the rotation: the two reflections make a rotation about O, here through 90°, carrying ABCD onto EFGH. (Two reflections through parallel mirrors would make a translation instead.)',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const Q = S.Q, q = S.qd;
    q.O = point(ctx, Q.O, 'O', 35, { r: 5 }); // up and right of O: clear of both mirrors and the arc
    await ctx.play(q.O.show(0.4));
    await ctx.play(AnimGroup([Indicate(q.O.mobs, { scale: 2, runTime: 0.9 }), q.l1.flash(), q.l2.flash()]));
    q.oa = dashed(Q.O, Q.A); q.oe = dashed(Q.O, Q.E);
    const rpx = ctx.narrow ? 30 : 38;
    q.turn = AN.arc(ctx.scene, Q.O, Q.A, Q.E, { right: false, rpx, color: K.pink, width: 2.5, label: '', z: 9 });
    // ℓ₁ bisects the angle AOE, so the measure sits beside the bisector, on E's side, not on ℓ₁ itself
    const unit = (v) => { const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L]; };
    const ua = unit([Q.A[0] - Q.O[0], Q.A[1] - Q.O[1]]), ue = unit([Q.E[0] - Q.O[0], Q.E[1] - Q.O[1]]);
    const u = unit([ua[0] + ue[0], ua[1] + ue[1]]);
    let n = [-u[1], u[0]];
    if (n[0] * ue[0] + n[1] * ue[1] < 0) n = [-n[0], -n[1]];
    const R = (rpx + 14) * ctx.uiScale, side = 14 * ctx.uiScale;
    q.deg = label(ctx, '90^{\\circ}', Q.O, K.pink, { size: ctx.narrow ? 14 : 16, dx: u[0] * R + n[0] * side, dy: -(u[1] * R + n[1] * side), z: 17 });
    await ctx.play(AnimGroup([Create(q.oa, { runTime: 0.6 }), Create(q.oe, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([q.turn.show(), Write(q.deg, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([q.abcd.flash(), q.efgh.flash()]));
  });

  // ================================================================== angles: reflected twice
  const angBox = (ctx) => (ctx.narrow ? ANG.boxNarrow : ANG.box);
  const AG_SAY = {
    yes: 'Yes. The two reflections make one isometry carrying ∠A onto ∠C, so ∠A\u00a0≅\u00a0∠C, and an isometry keeps angle measure: all three are 50°.',
    no: 'True, no single mirror does it. But the composite of the two reflections is an isometry, so ∠A\u00a0≅\u00a0∠C, and their measures are equal.',
    par: 'Crossing or parallel, two reflections make an isometry. So ∠A\u00a0≅\u00a0∠C, and their measures are equal: all three are 50°.',
  };
  beat('angles', {
    learn: '∠B is the reflection of ∠A through ℓ₁, and ∠C is the reflection of ∠B through ℓ₂. Must ∠A\u00a0≅\u00a0∠C? Tap a box below.',
    teach: 'Tap Yes, “Only if” or No: must ∠A\u00a0≅\u00a0∠C?',
    ask: '∠B is the reflection of ∠A through ℓ₁, and ∠C the reflection of ∠B through ℓ₂. Is ∠A\u00a0≅\u00a0∠C, and what about their measures?',
    answer: 'Yes. The composite of the two reflections is an isometry carrying ∠A onto ∠C, so ∠A\u00a0≅\u00a0∠C by the new definition; an isometry keeps angle measure (Isometry Angle Theorem), so ∡A = ∡C (both 50°): congruent angles have equal measures.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, angBox(ctx));
    const [V, P1, P2] = ANG.A;
    const a = CH8.figure(ctx.scene, { id: 'ang-a', paths: [{ pts: ['P', 'V', 'Q'] }], points: { V: { p: V, name: 'A', nameDeg: 210 }, P: { p: P1, name: '', dot: false }, Q: { p: P2, name: '', dot: false } } }, { size: nm(ctx), z: 5 });
    const clip = [ANG.box[0], ANG.box[1], ANG.box[2], ANG.box[3]];
    const l1 = CH8.mirror(ctx.scene, ANG.l1, { name: 'ℓ₁', clip, nameAt: 0.08, nameSide: -1, size: nm(ctx), z: 2 });
    const l2 = CH8.mirror(ctx.scene, ANG.l2, { name: 'ℓ₂', color: K.peri, clip, nameAt: 0.9, nameSide: 1, size: nm(ctx), z: 2 });
    const b = a.image(CH8.reflector(ANG.l1), { color: K.gold, prime: '', rename: { A: 'B' }, id: 'ang-b' });
    const c = b.image(CH8.reflector(ANG.l2), { color: K.pink, prime: '', rename: { B: 'C' }, id: 'ang-c' });
    S.ang = { a, b, c, l1, l2 };
    await ctx.play(a.show({ runTime: 0.8 }));
    await ctx.play(l1.show());
    await ctx.play(b.arrive({ runTime: 1.4 }));
    await ctx.play(l2.show());
    await ctx.play(c.arrive({ runTime: 1.4 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'yes', text: 'Yes, and their measures are equal' }, { id: 'par', text: 'Only if ℓ₁ and ℓ₂ are parallel' }, { id: 'no', text: 'No: no single mirror does it' }]);
    await ctx.play(frame(ctx, angBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, AG_SAY[g] || AG_SAY.yes, '∠A\u00a0≅\u00a0∠C: equal measures.');
    await ctx.play(w.reveal('yes'));
    S.opts = since(ctx, before);
    const mk = (f, color) => AN.arc(ctx.scene, () => f.p('V'), () => f.p('P'), () => f.p('Q'), { dir: 'short', rpx: ctx.narrow ? 24 : 30, color, width: 2.5, label: deg, size: ctx.narrow ? 14 : 16, z: 9 });
    S.angArcs = [mk(a, K.white), mk(b, K.gold), mk(c, K.pink)];
    await ctx.play(LaggedStart(S.angArcs.map((x) => x.show()), { lagRatio: 0.4 }));
  });

  // ================================================================== your turn: points, segments, lines
  const ytL = (ctx) => (ctx.narrow ? YT.narrow : YT); // the three items in a row, or in a column on a phone
  const ytBox = (ctx) => ytL(ctx).box;
  const YT_KEY = { pts: 't', segs: 'f', lines: 't' };
  const YT_SAY = {
    right: 'Right. Any point can be slid onto any other, and any line reflected onto any other. Segments only when they are equally long.',
    segs: 'Tempting, but an isometry keeps distance: a segment 2 long can never land on one 3.4 long. So that one is false.',
    pts: 'Slide one point onto the other: a translation, an isometry. So any two points are congruent: true.',
    lines: 'Any line can be reflected onto any other line. So any two lines are congruent: true.',
  };
  const ytKind = (d) => { if (!d) return 'right'; for (const k of ['segs', 'pts', 'lines']) if (d[k] !== YT_KEY[k]) return k; return 'right'; };
  function ytFigures(ctx) {
    const Y = ytL(ctx);
    const P = point(ctx, Y.P, 'P', 135), Q = point(ctx, Y.Q, 'Q', 0);
    const s1 = CH5.seg(ctx.scene, Y.s1[0], Y.s1[1], { label: '2', side: 1, size: ctx.narrow ? 15 : 17, z: 6 });
    const s2 = CH5.seg(ctx.scene, Y.s2[0], Y.s2[1], { label: '3.4', side: -1, size: ctx.narrow ? 15 : 17, z: 6 });
    const lineOpts = { name: '', color: K.white, clip: Y.clip, width: 2, z: 3 };
    const m = CH8.mirror(ctx.scene, Y.m, lineOpts), n = CH8.mirror(ctx.scene, Y.n, lineOpts);
    const tags = ['points', 'segments', 'lines'].map((s, i) => words(ctx, s, Y.labels[['pts', 'segs', 'lines'][i]], K.muted));
    return { P, Q, s1, s2, m, n, tags, mobs: () => [...P.mobs, ...Q.mobs, ...s1.mobs, ...s2.mobs, ...m.mobs, ...n.mobs, ...tags] };
  }
  beat('your-turn', {
    learn: 'Your turn, with the new meaning of congruent. Is each statement true or false? Drag each card into the True or False box.',
    teach: 'Your turn: drag each card to True or False.',
    ask: 'By the new definition, is each true or false: any two points are congruent; any two segments are congruent; any two lines are congruent?',
    answer: 'Points: true (a slide carries one onto the other). Segments: false (an isometry keeps length, so only equally long segments are congruent). Lines: true (a reflection carries any line onto any other).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, ytBox(ctx));
    const y = (S.yt = ytFigures(ctx));
    await ctx.play(LaggedStart([AnimGroup([y.P.show(), y.Q.show(), Write(y.tags[0], { runTime: 0.4 })]), AnimGroup([y.s1.show(), y.s2.show(), Write(y.tags[1], { runTime: 0.4 })]), AnimGroup([y.m.show(), y.n.show(), Write(y.tags[2], { runTime: 0.4 })])], { lagRatio: 0.5 }));
    const before = new Set(ctx.scene.mobs);
    const w = W.sorter(ctx.scene, [
      { id: 'pts', text: 'Any two points are congruent.', tag: 'two points' },
      { id: 'segs', text: 'Any two segments are congruent.', tag: 'two segments' },
      { id: 'lines', text: 'Any two lines are congruent.', tag: 'two lines' },
    ], [{ id: 't', text: 'True' }, { id: 'f', text: 'False' }], { size: ctx.narrow ? 14 : 16, markWrong: true });
    await ctx.play(frame(ctx, ytBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, YT_KEY) });
    say(ctx, YT_SAY[ytKind(d)], 'Points, lines: true. Segments: false.');
    await ctx.play(w.reveal(YT_KEY));
    S.opts = since(ctx, before);
  });

  // ================================================================== your-turn-why: segments
  beat('your-turn-why', {
    learn: 'Segments: an isometry keeps length, so a short segment never covers a longer one. Only equally long segments are congruent.',
    teach: 'Segments need equal lengths.',
    ask: 'Why are two segments congruent only when they have the same length?',
    answer: 'An isometry keeps every distance, so it carries a segment onto one of exactly the same length. A segment 2 long laid on one 3.4 long leaves 1.4 uncovered.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt, Y = ytL(ctx);
    await ctx.play(AnimGroup([fadeAll(S.opts || [], 0.5), frame(ctx, ytBox(ctx), {}, 0.6)]));
    S.opts = null;
    const c = (S.slid = CH8.figure(ctx.scene, { id: 's1-copy', paths: [{ pts: Y.s1 }], points: {} }, { color: K.pink, width: 3, z: 7 }));
    await ctx.play(c.show({ runTime: 0 }));
    await ctx.play(c.moveBy(CH8.slider([0, Y.s2[0][1] - Y.s1[0][1]]), { runTime: 1.2 }));
    const end = [Y.s1[1][0], Y.s2[0][1]];
    S.over = seg(end, Y.s2[1], { stroke: K.white, width: 5, z: 6 });
    await ctx.play(Create(S.over, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate([S.over], { scale: 1.1, runTime: 0.8 }), y.s1.flash(), y.s2.flash()]));
  });

  // ================================================================== your-turn-why-2: points and lines
  beat('your-turn-why-2', {
    learn: 'Points: any point slides onto any other. Lines: a reflection carries any line onto any other, crossing or parallel.',
    teach: 'Points slide; lines reflect onto lines.',
    ask: 'Why are any two points congruent, and any two lines?',
    answer: 'A translation slides any point onto any other. Two crossing lines are swapped by a reflection through the bisector of an angle between them; two parallel lines by a reflection through the line midway between them.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt, Y = ytL(ctx);
    await ctx.play(fadeAll([...S.slid.mobs, S.over], 0.4));
    S.slid = null; S.over = null;
    // the point: a pink copy of Q slides onto P
    const q = CH8.figure(ctx.scene, { id: 'q-copy', paths: [], points: { Q: { p: Y.Q, name: '' } } }, { color: K.pink, z: 22 });
    await ctx.play(q.show({ runTime: 0 }));
    await ctx.play(q.moveBy(CH8.slider(FIG.sub(Y.P, Y.Q)), { runTime: 1.1 }));
    // the lines: m folds onto n through the bisector of their angle; then n turns about a point until it is parallel to m
    // (it ends as p), and the mirror that swaps them follows, ending as the line midway between them (habit d)
    const lineFig = (id, l, color, w = 2, clip = Y.clip) => {
      const e = G.clipLine(l[0], l[1], clip);
      return CH8.figure(ctx.scene, { id, paths: [{ pts: e }], points: {} }, { color, width: w, z: 4 });
    };
    S.w2 = { t: 0 };
    const Z = Y.p[0]; // n and p meet here; n turns about it
    const nDeg = () => Y.hn - (Y.hn - Y.hm) * S.w2.t;
    const nLine = () => [Z, FIG.polar(Z, 1, nDeg())];
    // the mirror swapping m and n: the points as far from m as from n (on the side that closes up), p·(Nm + Nn) = X·Nm + Z·Nn
    const nrm = (h) => [-Math.sin(h * Math.PI / 180), Math.cos(h * Math.PI / 180)];
    const swap = () => {
      const a = nrm(Y.hm), b = nrm(nDeg()), N = [a[0] + b[0], a[1] + b[1]], L2 = N[0] * N[0] + N[1] * N[1];
      const c = Y.X[0] * a[0] + Y.X[1] * a[1] + Z[0] * b[0] + Z[1] * b[1];
      const p0 = [N[0] * c / L2, N[1] * c / L2];
      return [p0, [p0[0] - N[1], p0[1] + N[0]]];
    };
    const mo = { name: '', color: K.lav, clip: Y.clip, width: 2, dash: '6 5', arrows: false, z: 2 };
    const mir = CH8.mirror(ctx.scene, swap, mo);
    // m is cut a little short on the right, so that its image stays clear of the screen edge
    const mFig = lineFig('m-line', Y.m, K.white, 2, [Y.clip[0], Y.clip[1], Y.clip[2] - 0.6, Y.clip[3]]);
    await ctx.play(mFig.show({ runTime: 0 }));
    const nL = CH8.mirror(ctx.scene, nLine, { name: '', color: K.white, clip: Y.clip, width: 2, z: 3 });
    await ctx.play(nL.show({ runTime: 0 }));
    y.n.set({ opacity: 0 });
    await ctx.play(mir.show({ runTime: 0.6 }));
    const toN = mFig.image(CH8.reflector(swap), { color: K.gold, names: false, id: 'm-to-n' });
    await ctx.play(toN.arrive({ runTime: 1.3 }));
    await ctx.play(tween(S.w2, { t: 1 }, 2.4));
    S.why2 = [q, mFig, toN, nL, mir];
  });

  // ================================================================== resolve: the horses
  beat('resolve', {
    learn: 'A half-turn about O, an isometry, carries one horse onto the other: they are congruent. The riders’ trick needs drawings made for it.',
    teach: 'Horses congruent: a half-turn.',
    ask: 'Are the two horses congruent, and how do we know?',
    answer: 'Yes. A half-turn about O is a rotation, an isometry, and it carries the top horse exactly onto the bottom one, so by the new definition the horses are congruent.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, PUZ.boxA);
    const a = (S.a = drawingA(ctx));
    await ctx.play(AnimGroup([a.card.show({ runTime: 0.6 }), a.top.show({ runTime: 0.9 }), a.bottom.show({ runTime: 0.9 })]));
    S.O = pinO(ctx);
    await ctx.play(S.O.show());
    const tr = (S.tr = a.top.copy({ id: 'tracing-3', look: 'tracing', names: false, z: 6 }));
    await ctx.play(tr.show({ runTime: 0.4 }));
    S.arc = halfArc(ctx);
    await ctx.play(AnimGroup([tr.moveBy(CH8.turner(O, -180), { runTime: 1.8 }), S.arc.show({ runTime: 1.8 })]));
    tr.set({ color: K.pink });
    const pairs = PUZ.pairs.map(([p, q]) => [FIG.horsePt(p), FIG.horsePt(q)]);
    S.rt = []; S.rtT = [];
    pairs.forEach(([p, q], i) => {
      for (const [u, v] of [[p, q], [CH8.turn(p, O, 180), CH8.turn(q, O, 180)]]) {
        S.rt.push(seg(u, v, { stroke: K.white, width: 1.5, z: 8 }));
        S.rtT.push(CH5.ticks(ctx.scene, u, v, i + 1, { len: ctx.narrow ? 8 : 10, z: 9 }));
      }
    });
    await ctx.play(LaggedStart(S.rt.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.rtT.map((k) => k.show())));
    await ctx.play(AnimGroup([a.top.flash(), a.bottom.flash()]));
    // and drawing B comes back beside it: its riders are not seated by our drawings
    await ctx.play(frame(ctx, puzBox(ctx), {}, 0.9));
    const b = (S.b = drawingB(ctx));
    await ctx.play(AnimGroup([b.card.show({ runTime: 0.6 }), b.r1.show({ runTime: 0.9 }), b.r2.show({ runTime: 0.9 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Two figures are *congruent* if some isometry carries one onto the other. This works for any figures: curves, angles, points and lines, not only polygons.',
    'Reflections, translations and rotations are isometries, and so is every composite of reflections.',
    'To match two congruent triangles, reflect one vertex at a time through a perpendicular bisector: three mirrors at most.',
  ];
  beat('takeaway', {
    learn: 'Keep these: the new meaning of congruent, the isometries we know, and the mirror recipe that matches two congruent triangles.',
    teach: 'Takeaway: the new congruent.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'Two figures are congruent if some isometry carries one onto the other, which works for any figures; reflections, translations, rotations and every composite of reflections are isometries; two congruent triangles can be matched by reflecting one vertex at a time through perpendicular bisectors, with at most three mirrors.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: a face
  beat('teaser', {
    learn: 'Next: a face, and a line down its middle. Is the left half the mirror image of the right half?',
    teach: 'Next: Symmetry.',
    ask: 'Is the left half of a face the mirror image of the right half?',
    answer: 'Nearly, but not exactly. The next lesson looks at figures that are exactly their own mirror images, or their own turned copies: symmetry.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, FACE.box);
    const face = CH8.figure(ctx.scene, { id: 'face', paths: FACE.paths, points: {} }, { width: ctx.narrow ? 1.7 : 2, z: 4 });
    const mid = CH8.mirror(ctx.scene, [[0, 0], [0, 1]], { name: '', clip: [-1, FACE.box[1] + 0.1, 1, FACE.box[3] - 0.1], width: 2, dash: '7 6', arrows: false, z: 2 });
    await ctx.play(face.show({ runTime: 1.6, lag: 0.08 }));
    await ctx.play(mid.show({ runTime: 0.9 }));
  });

  root.LESSON = {
    title: 'Congruence and Isometries', beats,
    tint: [['ℓ₁', K.lav, 'text'], ['\\ell_1', K.lav, 'tex'], ['ℓ₂', K.peri, 'text'], ['\\ell_2', K.peri, 'tex'], ['ℓ₃', K.teal, 'text'], ['\\ell_3', K.teal, 'tex']],
  };
})(window);
