// "Properties of Isometries": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (lettering) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (figures.js): the mirror ℓ (and ℓ₁) lavender, ℓ₂ violet; every image gold, its names white; figure C of the last
// problem pink; measured lengths and angle measures teal; joining segments and sketches gray. The learner's guess is yellow
// and the truth blue; green and red only mean right and wrong. Captions take the mirror's color (tint), never more than three
// tinted symbols in a caption; the proof's lines are all lengths of one kind, so they stay white.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K;
  const { LET, SQ, LINE, PF, TRI, ANG, RUL, YT, SHOP } = FIG;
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
  // everything on stage except the listed mobs (for widgets that do not list all their parts)
  const others = (ctx, keep) => { const k = new Set(flat(keep)); return ctx.scene.mobs.filter((m) => !k.has(m)); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const frameNow = (ctx, region, i) => { S.view = region; return ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) }); };
  const frame = (ctx, region, i, runTime = 0.8) => { S.view = region; return ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime }); };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // a mirror stays inside its figure's box and inside the visible stage
  const within = (ctx, box) => () => {
    const v = CH8.viewBox(ctx.scene, 6 * (ctx.uiScale || 1)), f = S.view || box;
    return [Math.max(box[0], v[0], f[0]), Math.max(box[1], v[1], f[1]), Math.min(box[2], v[2], f[2]), Math.min(box[3], v[3], f[3])];
  };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 16 : 19);
  const small = (ctx) => (ctx.narrow ? 13 : 15);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a gray dashed segment joining a point to its partner
  const join = (p, q, o = {}) => seg(p, q, Object.assign({ stroke: K.muted, width: 1.5, dash: '6 5', cap: 'butt', z: 3 }, o));
  const fill = (ps, o = {}) => {
    const m = new PathMob(ps.map(pt), Object.assign({ closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.white, fillOpacity: 0.1 } }, o));
    if (ps.some((p) => typeof p === 'function')) m.addUpdater((mm) => { mm.pts = ps.map(pt); });
    return m;
  };
  const dot = (p, color = K.white, o = {}) => {
    const d = new Dot(pt(p), Object.assign({ r: 4, style: { fill: color, stroke: 'none' }, z: 12 }, o));
    if (typeof p === 'function') d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };
  // one named point (a CH8 figure of a single point): white dot by default, name always white
  const point = (ctx, id, p, deg, o = {}) => CH8.figure(ctx.scene, { id: `pt-${id}-${o.tag || ''}`, paths: [], points: { X: { p, name: o.name ?? id, nameDeg: deg } } },
    { dotColor: o.color || K.white, size: o.size || nm(ctx), z: o.z ?? 12 });
  const showPts = (ps, rt = 0.5) => AnimGroup(ps.map((p) => p.show({ runTime: rt })));
  const ticks = (ctx, p, q, n, o = {}) => CH5.ticks(ctx.scene, p, q, n, Object.assign({ len: ctx.narrow ? 9 : 11 }, o));
  const angle = (ctx, V, P, Q, color, o = {}) => AN.arc(ctx.scene, V, P, Q, Object.assign({
    dir: 'short', color, right: false, rpx: ctx.narrow ? 24 : 30, width: 2.5, fill: 0.15, z: 12, size: ctx.narrow ? 14 : 16, labelGap: ctx.narrow ? 6 : 8,
  }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // a segment with a teal length label (CH5.seg)
  const lenSeg = (ctx, p, q, away, o = {}) => CH5.seg(ctx.scene, p, q, Object.assign({ color: K.teal, width: 3, label: 'length', dp: 1, labelColor: K.teal, side: 'auto', away, size: ctx.narrow ? 14 : 16, labelGap: 8, z: 8 }, o));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage (row k)
  const tagAt = (ctx, k = 0) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + (16 + 22 * k) * ctx.uiScale];
  const tagIns = (ctx, rows = 1) => ({ top: Math.ceil((10 + 22 * rows) * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted, k = 0) => Text(s, { space: 'hud', at: tagAt(ctx, k), align: 'left', size: ctx.narrow ? 14 : 16, color, z: 30 });
  const reflectAll = (pts, line) => pts.map((p) => CH8.reflect(p, line));

  // ---------------------------------------------------------------- caption colors
  // The local tints in force are exactly those of the last call (the lesson's own list always stays).
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }
  // a name with a prime needs a plain-text pattern and a TeX one
  const teal = (...names) => names.flatMap((n) => (n.includes('′') ? [[n, K.teal, 'text'], [n.replace(/′/g, "'"), K.teal, 'tex']] : [[n, K.teal]]));

  // ================================================================== the lettering
  const letBox = (ctx) => (ctx.narrow ? LET.boxNarrow : LET.box);
  const LMIR = CH8.reflector(LET.line);
  function lettering(ctx) {
    const mirror = CH8.mirror(ctx.scene, LET.line, { name: 'ℓ', clip: within(ctx, LET.mirrorBox), nameAt: 0.94, nameSide: -1, size: nm(ctx), z: 2 });
    const word = CH8.figure(ctx.scene, FIG.wordSpec(), { width: ctx.narrow ? 2.2 : 3, z: 4 });
    const img = word.image(LMIR, { color: K.gold, names: false, id: 'word-image' });
    return { mirror, word, img };
  }
  // the P's stem and its image, with teal lengths; the M's middle corner and its image, with teal arcs
  function keptMarks(ctx) {
    const st = LET.stem, st1 = reflectAll(st, LET.line), V = LET.vee, V1 = { V: CH8.reflect(V.V, LET.line), P: CH8.reflect(V.P, LET.line), Q: CH8.reflect(V.Q, LET.line) };
    const o = { size: ctx.narrow ? 13 : 15, labelGap: 6 };
    // each length label sits by the end of its stem farther from ℓ, so the mirror line never runs through it
    const s0 = lenSeg(ctx, st[0], st[1], [0, -2], Object.assign({ side: 1, labelAt: 0.2 }, o));
    const s1 = lenSeg(ctx, st1[0], st1[1], [0, 0], Object.assign({ side: -1, labelAt: 0 }, o));
    const ao = { rpx: 16, width: 2.5, fill: 0.25, label: (m) => `${Math.round(m)}^{\\circ}`, labelColor: K.teal, size: ctx.narrow ? 12 : 14, labelGap: 4 };
    const a0 = angle(ctx, V.V, V.P, V.Q, K.teal, ao), a1 = angle(ctx, V1.V, V1.P, V1.Q, K.teal, ao);
    return { segs: [s0, s1], arcs: [a0, a1], mobs: () => [...s0.mobs, ...s1.mobs, a0, a1] };
  }
  const showKept = (km) => AnimGroup([...km.segs.map((s) => s.show({ runTime: 0.6 })), ...km.arcs.map((a) => a.show())]);

  beat('lettering', {
    learn: 'A designer’s lettering: the word PROBLEM and its reflection through a slanted line ℓ. The mirror writing looks odd. What changed?',
    teach: 'A word and its reflection through ℓ.',
    ask: 'What does the picture show?',
    answer: 'The word PROBLEM at the lower right and its reflection through the slanted line ℓ: mirror writing at the upper left.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, letBox(ctx));
    const lt = (S.lt = lettering(ctx));
    await ctx.play(lt.mirror.show());
    await ctx.play(lt.word.show({ runTime: 1.6, lag: 0.08 }));
    await ctx.play(lt.img.arrive({ runTime: 1.8 }));
  });

  // ================================================================== kept-changed: sort what the mirror kept
  const KC_KEY = { len: 'kept', straight: 'kept', angle: 'kept', reads: 'changed', place: 'changed' };
  const KC_SAY = {
    right: 'Right. Every stroke keeps its length and stays straight, and every corner keeps its angle. Only the place and the facing changed.',
    kept: 'Look again: each stroke and its image carry the same teal length, and each corner the same angle. Those were kept.',
    changed: 'The image reads backward and sits somewhere else: the reflection changed those two.',
  };
  const kcKind = (d) => {
    if (!d) return 'right';
    if (['len', 'straight', 'angle'].some((c) => d[c] === 'changed')) return 'kept';
    if (['reads', 'place'].some((c) => d[c] === 'kept')) return 'changed';
    return 'right';
  };
  beat('kept-changed', {
    learn: 'Compare the word with its gold image. Drag each card below into Kept or Changed: what did the reflection keep, and what did it change?',
    teach: 'Drag each card into Kept or Changed.',
    ask: 'Comparing PROBLEM with its mirror image: which of these did the reflection keep, and which did it change?',
    answer: 'Kept: the length of each stroke, its straightness, and the angle at each corner. Changed: which way the word reads and where it sits.',
  }, async (ctx) => {
    ctx.say();
    const lt = S.lt;
    const keep = [...lt.mirror.mobs, ...lt.word.mobs, ...lt.img.mobs];
    const w = (S.sort = W.sorter(ctx.scene, [
      { id: 'len', text: 'The length of each stroke', tag: 'stroke lengths' },
      { id: 'straight', text: 'Each stroke stays straight', tag: 'straight strokes' },
      { id: 'angle', text: 'The angle at each corner', tag: 'corner angles' },
      { id: 'reads', text: 'Which way the word reads', tag: 'which way it reads' },
      { id: 'place', text: 'Where the word sits', tag: 'where it sits' },
    ], [{ id: 'kept', text: 'Kept' }, { id: 'changed', text: 'Changed' }], { size: ctx.narrow ? 14 : 15 }));
    await ctx.play(frame(ctx, letBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.sortKeep = keep;
    const d = await ctx.ask(w, { default: Object.assign({}, KC_KEY) });
    say(ctx, KC_SAY[kcKind(d)], 'Lengths, straightness, angles kept.');
    await ctx.play(w.reveal(KC_KEY));
    S.km = keptMarks(ctx);
    await ctx.play(showKept(S.km));
  });

  // ================================================================== pairs: every point has one partner
  beat('pairs', {
    learn: 'Fold along ℓ: each word point lands on exactly one image point, and each image point comes from exactly one word point.',
    teach: 'Each point has exactly one partner.',
    ask: 'How are the points of the word and the points of its image paired?',
    answer: 'Each point of the word has exactly one partner in the image (where it lands when the page is folded along ℓ), and each point of the image has exactly one partner in the word.',
  }, async (ctx) => {
    ctx.say();
    const lt = S.lt;
    const old = [...others(ctx, S.sortKeep), ...S.km.mobs()];
    S.sort = null; S.km = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, letBox(ctx), {}, 0.7)]));
    const cs = LET.corners, cs1 = reflectAll(cs, LET.line);
    S.pairDots = [...cs.map((p) => dot(p, K.white)), ...cs1.map((p) => dot(p, K.gold))];
    S.pairJoins = cs.map((p, i) => join(p, cs1[i], { z: 3 }));
    await ctx.play(AnimGroup(S.pairDots.map((m) => FadeIn(m, { runTime: 0.4 }))));
    await ctx.play(LaggedStart(S.pairJoins.map((j) => Create(j, { runTime: 0.8 })), { lagRatio: 0.6 }));
    await ctx.play(Indicate(S.pairDots, { scale: 1.8, runTime: 0.8 }));
    void lt;
  });

  // ================================================================== transformation (card)
  beat('transformation', {
    learn: 'A pairing with exactly one partner for each point of either set is a *transformation*, also called a *one-to-one correspondence* of points.',
    teach: 'A transformation: one partner each.',
    ask: 'What is a transformation, and what does “one-to-one” mean?',
    answer: 'A pairing of two sets of points in which every point of each set has exactly one partner in the other: that is what one-to-one means.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Transformation', text: 'A pairing of two sets of points in which every point of each set has exactly one partner: a one-to-one correspondence.' }));
    await ctx.play(frame(ctx, letBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
    await ctx.play(LaggedStart(S.pairJoins.map((j) => ShowPassingFlash(j, { color: K.white, runTime: 0.8 })), { lagRatio: 0.4 }));
  });

  // ================================================================== square: pulled into a trapezoid
  // the pull as a motion, so the trapezoid can travel out of the square (CH8.figure image)
  const STRETCH = (() => {
    const T = (x) => (Array.isArray(x[0]) ? x.map(FIG.stretch) : FIG.stretch(x));
    T.kind = 'stretch';
    T.path = (p, t) => { const q = FIG.stretch(p); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    T.lines = [];
    T.inverse = () => { const I = (x) => (Array.isArray(x[0]) ? x.map(FIG.stretchInverse) : FIG.stretchInverse(x)); I.kind = 'stretch'; I.path = (p, t) => { const q = FIG.stretchInverse(p); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }; I.lines = []; I.inverse = () => T; return I; };
    return T;
  })();
  const sqBox = (ctx) => (ctx.narrow ? SQ.boxNarrow : SQ.box);
  beat('square', {
    learn: 'Now the square CHUM is pulled out of shape into the trapezoid C′H′U′M′. Watch where each corner goes.',
    teach: 'CHUM is pulled into C′H′U′M′.',
    ask: 'How does the square CHUM become the trapezoid C′H′U′M′?',
    answer: 'It is pulled out of shape: each point of the square goes to one point of the trapezoid (C to C′, H to H′, and so on).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, sqBox(ctx));
    const sq = (S.sq = CH8.figure(ctx.scene, FIG.squareSpec(), { size: nm(ctx), z: 4 }));
    await ctx.play(sq.show({ runTime: 1 }));
    S.trap = sq.image(STRETCH, { color: K.gold, id: 'trap' });
    await ctx.play(S.trap.arrive({ runTime: 1.6 }));
    S.trails = ['C', 'H', 'U', 'M'].map((id) => join(sq.p(id), S.trap.p(id), { z: 2 }));
    await ctx.play(LaggedStart(S.trails.map((j) => Create(j, { runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // ================================================================== stretch: is it a transformation?
  const ST_SAY = {
    yes: 'Yes. Every point of the square has exactly one partner in the trapezoid, and back. A transformation may change the shape.',
    no: 'The shape did change, but that is allowed. A transformation only needs exactly one partner for every point, both ways.',
  };
  beat('stretch', {
    learn: 'Is pulling the square into the trapezoid a transformation? Tap one of the two boxes below.',
    teach: 'Tap Yes or No in the boxes below.',
    ask: 'Is pulling square CHUM into trapezoid C′H′U′M′ a transformation?',
    answer: 'Yes: every point of the square has exactly one partner in the trapezoid and back. A transformation may change the shape.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes: each point has one partner' }, { id: 'no', text: 'No: the shape changed' }]));
    await ctx.play(frame(ctx, sqBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, ST_SAY[g] || ST_SAY.yes, 'Yes: it is a transformation.');
    await ctx.play(w.reveal('yes'));
    // the edge points and their partners, one pair at a time, each pair pulsing as it joins
    const ps = SQ.edge, qs = ps.map(FIG.stretch);
    S.edge = [...ps.map((p) => dot(p, K.white)), ...qs.map((q) => dot(q, K.gold)), ...ps.map((p, i) => join(p, qs[i], { z: 2 }))];
    await ctx.play(Succession(ps.map((p, i) => Succession([
      AnimGroup([FadeIn([S.edge[i], S.edge[i + 4]], { runTime: 0.3 }), Create(S.edge[i + 8], { runTime: 0.5 })]),
      Indicate([S.edge[i], S.edge[i + 4]], { scale: 1.9, runTime: 0.6 }),
    ]))));
  });

  // ================================================================== isometry (card)
  beat('isometry', {
    learn: 'A transformation that keeps every distance is an *isometry*: “iso” means equal, “metry” measure. This one is not: CH is 3, but C′H′ is 2.',
    teach: 'Isometry: keeps every distance.',
    ask: 'What is an isometry, and why is pulling the square into the trapezoid not one?',
    answer: 'A transformation that keeps every distance (“iso” equal, “metry” measure). The pull changes distances: CH is 3 but C′H′ is 2.',
  }, async (ctx) => {
    tints(ctx, teal('CH', 'C′H′'));
    ctx.say();
    const old = [...others(ctx, [...S.sq.mobs, ...S.trap.mobs, ...S.trails]), ...(S.edge || [])];
    S.opts = null; S.edge = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Isometry', text: 'A transformation that keeps every distance: any two points are exactly as far apart as their images.' }));
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, sqBox(ctx), card.inset(), 0.7)]));
    await ctx.play(card.show());
    const o = { side: 1, size: ctx.narrow ? 14 : 16 };
    S.ch = lenSeg(ctx, SQ.C, SQ.H, [-3, 0], o);
    S.ch1 = lenSeg(ctx, SQ.C1, SQ.H1, [3.5, 0], o);
    await ctx.play(AnimGroup([S.ch.show(), S.ch1.show()]));
  });

  // ================================================================== reflection-iso: every reflection is one
  beat('reflection-iso', {
    learn: 'The Reflection Distance Theorem: a reflection keeps every distance, as the P’s stem shows. So every reflection is an isometry.',
    teach: 'Every reflection is an isometry.',
    ask: 'Why is every reflection an isometry?',
    answer: 'A reflection is a transformation (one partner each), and by the Reflection Distance Theorem it keeps the distance between any two points.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, letBox(ctx));
    const lt = (S.lt = lettering(ctx));
    await ctx.play(AnimGroup([lt.mirror.show({ runTime: 0.6 }), lt.word.show({ runTime: 0.8, lag: 0.02 })]));
    await ctx.play(lt.img.arrive({ how: 'fade', runTime: 0.8 }));
    const card = (S.card = CH8.card(ctx.scene, { title: 'Reflection Distance Theorem', text: 'Reflecting two points through a line keeps the distance between them.' }));
    await ctx.play(frame(ctx, letBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
    S.km = keptMarks(ctx);
    await ctx.play(AnimGroup(S.km.segs.map((s) => s.show({ runTime: 0.7 }))));
    await ctx.play(AnimGroup(S.km.segs.map((s) => s.flash())));
  });

  // ================================================================== line-guess: three points on a line
  const lineBox = (ctx) => (ctx.narrow ? LINE.boxNarrow : LINE.box);
  const mirrorLine = () => [S.ln.H1, S.ln.H2];
  function lineFigure(ctx) {
    const mirror = CH8.mirror(ctx.scene, mirrorLine, { name: 'ℓ', clip: within(ctx, LINE.box), nameAt: 0.95, nameSide: 1, size: nm(ctx), z: 2 });
    const base = seg([LINE.A[0] - 0.6, LINE.A[1]], [LINE.C[0] + 0.6, LINE.C[1]], { z: 5 });
    const abc = CH8.figure(ctx.scene, { id: 'abc', paths: [], points: { A: { p: LINE.A, nameDeg: -90 }, B: { p: () => S.ln.B, nameDeg: -90 }, C: { p: LINE.C, nameDeg: -90 } } }, { size: nm(ctx), z: 10 });
    const img = abc.image(CH8.reflector(mirrorLine), { color: K.gold, id: 'abc1' });
    const ends = () => FIG.longer(img.p('A'), img.p('C'), 0.6, 0.6);
    const gline = seg(() => ends()[0], () => ends()[1], { stroke: K.gold, z: 5 });
    return { mirror, base, abc, img, gline };
  }
  const LG_SAY = {
    between: 'Yes, here: on a line, with B′ between. Next, slide B and turn the mirror to test other places.',
    not: 'Here they land on a line. Next, slide B and turn the mirror to see whether they ever leave it.',
    any: 'They land on a line, and B′ is still between A′ and C′. Next, slide B and turn the mirror to see if the order changes.',
  };
  beat('line-guess', {
    learn: 'A, B and C lie on one line, with B between A and C. Reflect all three through ℓ. Where will A′, B′ and C′ land? Tap a box below.',
    teach: 'Tap the box for where A′, B′ and C′ land.',
    ask: 'A, B and C are on a line with B between A and C. Where do their reflections A′, B′, C′ land?',
    answer: 'On a line, with B′ between A′ and C′.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, lineBox(ctx));
    S.ln = { B: LINE.B.slice(), H1: LINE.H1.slice(), H2: LINE.H2.slice() };
    const lf = (S.lf = lineFigure(ctx));
    await ctx.play(lf.mirror.show());
    await ctx.play(AnimGroup([Create(lf.base, { runTime: 0.8 }), lf.abc.show({ runTime: 0.6 })]));
    S.q = new Label('?', { at: [4.2, 0], size: ctx.narrow ? 30 : 40, color: K.muted, z: 6 });
    await ctx.play(Write(S.q, { runTime: 0.5 }));
    const w = (S.opts = options(ctx, [
      { id: 'between', text: 'On a line, B′ between A′ and C′' }, { id: 'any', text: 'On a line, in some other order' }, { id: 'not', text: 'Not on one line' },
    ]));
    await ctx.play(frame(ctx, lineBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'between' });
    say(ctx, LG_SAY[g] || LG_SAY.between, 'A′, B′, C′ on a line, B′ between.');
    await ctx.play(w.reveal('between'));
    await ctx.play(AnimGroup([fadeAll([S.q], 0.3), lf.img.arrive({ runTime: 1.4 })]));
    S.q = null;
    await ctx.play(Create(lf.gline, { runTime: 0.8 }));
  });

  // ================================================================== line-drag: move B and the mirror (habit d)
  const fmt = (v) => CH5.len(v, { dp: 1 });
  const sums = (a, b, c) => {
    const ab = FIG.dist(a, b), bc = FIG.dist(b, c), ac = FIG.dist(a, c);
    return `${fmt(ab)} + ${fmt(bc)} = ${fmt(ac)}`;
  };
  const LD_DONE = 'Wherever you put them, A′, B′ and C′ stay on a line with B′ between, and the two sums match.';
  beat('line-drag', {
    learn: 'Slide the white dot B along its line, and turn the mirror by its two white dots. Watch the images and the two teal sums.',
    teach: 'Drag B and both mirror dots.',
    ask: 'As B slides and the mirror turns, do the images ever leave their line, or B′ leave the middle?',
    answer: 'No: A′, B′, C′ stay on a line with B′ between, and A′B′ + B′C′ = A′C′ always matches AB + BC = AC.',
  }, async (ctx) => {
    ctx.say();
    const lf = S.lf;
    if (S.opts) { await ctx.play(fadeAll(S.opts.mobs ? others(ctx, [...lf.mirror.mobs, lf.base, ...lf.abc.mobs, ...lf.img.mobs, lf.gline]) : [], 0.4)); S.opts = null; }
    const img = lf.img;
    S.r1 = tag(ctx, 'AB + BC = AC:', K.teal, 0);
    S.r2 = tag(ctx, 'A′B′ + B′C′ = A′C′:', K.teal, 1);
    const upd = () => {
      S.r1.setContent(`AB + BC = AC:  ${sums(LINE.A, S.ln.B, LINE.C)}`);
      S.r2.setContent(`A′B′ + B′C′ = A′C′:  ${sums(img.p('A'), img.p('B'), img.p('C'))}`);
    };
    upd();
    S.r1.addUpdater(upd);
    const st = ctx.store;
    st.moved = st.moved || { B: false, M: false };
    const count = () => (st.moved.B ? 1 : 0) + (st.moved.M ? 1 : 0);
    S.counter = tag(ctx, `moved: ${count()} of 2`, K.muted, 2);
    await ctx.play(AnimGroup([frame(ctx, lineBox(ctx), tagIns(ctx, 3), 0.6), Write(S.r1, { runTime: 0.5 }), Write(S.r2, { runTime: 0.5 }), Write(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, LD_DONE, 'Still on a line, B′ between.'); return; }
    const done = () => { S.counter.setContent(`moved: ${count()} of 2`); if (count() === 2) say(ctx, LD_DONE, 'Still on a line, B′ between.'); };
    const wb = W.dragPoint(ctx.scene, S.ln.B, { bounds: [LINE.bRange[0], LINE.B[1], LINE.bRange[1], LINE.B[1]], label: 'The white dot B: slide it along its line' });
    wb.on((v) => {
      const x = Math.round(v[0] / LINE.snap) * LINE.snap;
      if (Math.abs(x - v[0]) > 1e-9) { wb.setDraft([x, LINE.B[1]]); return; }
      S.ln.B = [FIG.r3(x), LINE.B[1]];
      if (!st.moved.B && Math.abs(S.ln.B[0] - LINE.B[0]) > 0.25) { st.moved.B = true; done(); }
      ctx.poke();
    });
    const handles = [['H1', LINE.h1Box, 'The lower white dot on the mirror: drag it to turn the mirror'], ['H2', LINE.h2Box, 'The upper white dot on the mirror: drag it to turn the mirror']].map(([id, b, label]) => {
      const w = W.dragPoint(ctx.scene, S.ln[id], { bounds: b, label });
      w.on((v) => {
        S.ln[id] = v.slice();
        if (!st.moved.M && FIG.dist(v, LINE[id]) > 0.25) { st.moved.M = true; done(); }
        ctx.poke();
      });
      return w;
    });
    S.drags = [wb, ...handles];
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== the proof's figure: any isometry
  const pfBox = (ctx) => (ctx.narrow ? [-4.8, -3.8, 0.8, 3] : PF.box);
  const eqPlace = (ctx) => (ctx.narrow ? 'bottom' : 'right');
  function proofFigure(ctx) {
    const base = seg([PF.A[0] - 0.5, PF.A[1]], [PF.C[0] + 0.5, PF.C[1]], { z: 5 });
    const abc = CH8.figure(ctx.scene, { id: 'pabc', paths: [], points: { A: { p: PF.A, nameDeg: -90 }, B: { p: PF.B, nameDeg: -90 }, C: { p: PF.C, nameDeg: -90 } } }, { size: nm(ctx), z: 10 });
    const img = CH8.figure(ctx.scene, { id: 'pimg', paths: [], points: {
      A: { p: () => S.pf.A1, name: 'A′', nameDeg: -90 }, B: { p: () => S.pf.B1, name: 'B′', nameDeg: 90 }, C: { p: () => S.pf.C1, name: 'C′', nameDeg: -90 },
    } }, { dotColor: K.gold, size: nm(ctx), z: 10 });
    const sides = [['A1', 'B1'], ['B1', 'C1'], ['A1', 'C1']].map(([a, b]) => seg(() => S.pf[a], () => S.pf[b], { stroke: K.gold, width: 1.5, dash: '6 5', z: 4 }));
    const words = Text('any isometry: no mirror', { at: [PF.A[0] - 0.4, PF.A[1]], dy: (ctx.narrow ? 50 : 56) * ctx.uiScale, align: 'left', size: small(ctx), color: K.muted, z: 16 });
    return { base, abc, img, sides, words };
  }
  const tweenPF = (to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = Object.fromEntries(Object.keys(to).map((k) => [k, S.pf[k].slice()])); },
      update: (a) => { for (const k of Object.keys(to)) S.pf[k] = FIG.lerp(from[k], to[k], a); },
      finish: () => { for (const k of Object.keys(to)) S.pf[k] = to[k].slice(); },
    });
  };
  beat('goal', {
    learn: 'A mirror let us watch A′, B′ and C′ stay on a line. An isometry only promises equal distances. Is that enough to force it?',
    teach: 'Goal: prove it for every isometry.',
    ask: 'Why don’t the drags settle the question for every isometry?',
    answer: 'They tried one kind of isometry (reflections) and a few places. An isometry is any transformation that keeps distance; the only fact we may use is that distances are kept.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, pfBox(ctx));
    S.pf = { A1: PF.A1.slice(), B1: PF.B1.slice(), C1: PF.C1.slice() };
    const p = (S.p = proofFigure(ctx));
    await ctx.play(AnimGroup([Create(p.base, { runTime: 0.7 }), p.abc.show({ runTime: 0.6 })]));
    await ctx.play(p.img.show({ runTime: 0.6 }));
    await ctx.play(Write(p.words, { runTime: 0.8 }));
    S.qm = new Label('?', { at: [PF.C1[0] + 0.7, PF.C1[1]], size: ctx.narrow ? 24 : 30, color: K.muted, z: 16 });
    await ctx.play(Write(S.qm, { runTime: 0.5 }));
    await ctx.wait(1.5);
  });

  // ================================================================== idea: which theorem, off the line?
  const ID_SAY = {
    tri: 'Yes. Off a line, the three points make a triangle, and any two sides of a triangle add up to more than the third.',
    betw: 'That one needs the points on a line with one between, which is what we can’t assume yet. Off a line, they make a triangle.',
    refl: 'That works for reflections only, and our isometry may be any distance-keeping pairing. Off a line, the points make a triangle.',
  };
  beat('idea', {
    learn: 'Indirect proof: suppose A′, B′ and C′ are not on one line. Which theorem speaks about A′B′ + B′C′ then? Tap one of the boxes.',
    teach: 'Tap the box with the theorem for this case.',
    ask: 'If A′, B′ and C′ were not on one line, which theorem would tell us something about A′B′ + B′C′?',
    answer: 'The Triangle Inequality Theorem: the three points would make a triangle, and two sides of a triangle add up to more than the third.',
  }, async (ctx) => {
    ctx.say();
    const p = S.p;
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    await ctx.play(tweenPF({ B1: PF.B1up }, 1.2));
    await ctx.play(AnimGroup(p.sides.map((s) => Create(s, { runTime: 0.6 }))));
    const w = (S.opts = options(ctx, [
      { id: 'betw', text: 'Betweenness of Points Theorem' }, { id: 'tri', text: 'Triangle Inequality Theorem' }, { id: 'refl', text: 'Reflection Distance Theorem' },
    ]));
    await ctx.play(frame(ctx, pfBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tri' });
    say(ctx, ID_SAY[g] || ID_SAY.tri, 'Use the Triangle Inequality Theorem.');
    await ctx.play(w.reveal('tri'));
    // the triangle the theorem is about
    await ctx.play(Indicate(p.sides, { scale: 1.05, runTime: 1.4 }));
  });

  // ================================================================== suppose: line (1)
  const T1 = "A'B' + B'C' > A'C'", T2 = 'AB + BC = AC', T3 = "AB = A'B',\\ \\ BC = B'C',\\ \\ AC = A'C'";
  const T4 = "A'B' + B'C' = A'C'", T5 = "A'B' + A'C' = B'C'", T6 = "A'B' + (A'B' + B'C') = B'C'", T7 = "2A'B' = 0", T8 = "A'B' = 0";
  function proofStack(ctx) {
    const q = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: ctx.narrow ? (ctx.size.w - 96) / ctx.uiScale : 300 });
    q.add('e1', T1, { num: '(1)' });
    q.add('e2', T2, { num: '(2)' });
    q.add('e3', T3, { num: '(3)' });
    q.add('e4', T2, { num: '(4)' }); // a copy of (2) until it is rewritten
    q.add('e5', T5, { num: '(5)' });
    q.add('e6', T5); // a copy of (5) until it is rewritten
    return q;
  }
  beat('suppose', {
    learn: 'So the Triangle Inequality Theorem, used on triangle A′B′C′, gives line (1). Now we look for a contradiction.',
    teach: 'Suppose not: (1) A′B′ + B′C′ > A′C′.',
    ask: 'How does the proof begin, and what is line (1)?',
    answer: 'Indirectly: suppose A′, B′, C′ are not collinear. Then they form a triangle, and the Triangle Inequality Theorem gives A′B′ + B′C′ > A′C′.',
  }, async (ctx) => {
    ctx.say();
    const p = S.p;
    const old = S.opts ? others(ctx, [p.base, ...p.abc.mobs, ...p.img.mobs, ...p.sides, p.words]) : [];
    S.opts = null;
    const q = (S.eq = proofStack(ctx));
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, pfBox(ctx), q.inset(), 0.7)]));
    await ctx.play(AnimGroup(p.sides.map((s) => ShowPassingFlash(s, { color: K.white, runTime: 0.8 }))));
    await ctx.play(q.show(['e1']));
  });

  // ================================================================== facts: lines (2) and (3)
  beat('facts', {
    learn: 'B is between A and C, so AB + BC = AC: the Betweenness of Points Theorem. And the isometry keeps each distance: line (3).',
    teach: '(2) AB + BC = AC;  (3) equal distances.',
    ask: 'What do we know about A, B, C and their distances, and why?',
    answer: 'AB + BC = AC, by the Betweenness of Points Theorem since A-B-C; and AB = A′B′, BC = B′C′, AC = A′C′, because an isometry keeps distance.',
  }, async (ctx) => {
    ctx.say();
    const p = S.p, q = S.eq;
    await ctx.play(Indicate([...p.abc.dots, p.base], { scale: 1.3, runTime: 0.8 }));
    await ctx.play(q.show(['e2']));
    await ctx.play(q.show(['e3']));
  });

  // ================================================================== substitute: (2) becomes (4) (habit c)
  beat('substitute', {
    learn: 'Swap in the equal distances from line (3), and line (2) becomes line (4): A′B′ + B′C′ = A′C′.',
    teach: 'Substitute: (4) A′B′ + B′C′ = A′C′.',
    ask: 'How does line (4) come from lines (2) and (3)?',
    answer: 'Line (3) says AB = A′B′, BC = B′C′ and AC = A′C′; substituting these into AB + BC = AC gives A′B′ + B′C′ = A′C′.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.show(['e4']));
    await ctx.play(q.morph('e4', T4, { extra: ['e3'], key: [['AB', null], ['BC', null], ['AC', null], [null, "A'B'"], [null, "B'C'"], [null, "A'C'"]], runTime: 1.4 }));
  });

  // ================================================================== contradiction: they are on a line
  beat('contradiction', {
    learn: 'Line (4) says the sum equals A′C′; line (1) says it is more. Both can’t be true, so A′, B′ and C′ are on a line after all.',
    teach: 'A contradiction: they are on a line.',
    ask: 'Why do lines (1) and (4) show that A′, B′, C′ are collinear?',
    answer: 'They contradict each other (the same sum cannot equal A′C′ and be more than it), so the supposition is false: A′, B′, C′ are collinear.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, p = S.p;
    await ctx.play(Indicate(q.line('e4'), { scale: 1.12, runTime: 0.8 }));
    await ctx.play(Indicate(q.line('e1'), { scale: 1.12, runTime: 0.8 }));
    await ctx.play(tweenPF({ B1: PF.B1 }, 1.2));
    await ctx.play(fadeAll(p.sides, 0.3));
  });

  // ================================================================== middle-q: suppose A′ is in the middle
  beat('middle-q', {
    learn: 'Is B′ the one in the middle? Suppose not: then A′ or C′ is. Try A′ in the middle. The Betweenness of Points Theorem gives line (5).',
    teach: 'Suppose A′ is between: (5).',
    ask: 'If A′ were between B′ and C′, what would the Betweenness of Points Theorem give?',
    answer: 'B′A′ + A′C′ = B′C′, that is, A′B′ + A′C′ = B′C′: line (5).',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(tweenPF({ A1: PF.swap.A1, B1: PF.swap.B1 }, 1.2));
    await ctx.play(q.show(['e5']));
  });

  // ================================================================== sub-2: (4) into (5) (habit c)
  beat('sub-2', {
    learn: 'Line (4) says A′C′ equals A′B′ + B′C′. Put that in place of A′C′ in line (5).',
    teach: 'Substitute (4) into (5).',
    ask: 'What do we get by putting line (4) into line (5)?',
    answer: 'A′B′ + (A′B′ + B′C′) = B′C′.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.show(['e6']));
    await ctx.play(q.morph('e6', T6, { extra: ['e4'], key: [["A'C'", null], [null, "A'B' + B'C'"]], runTime: 1.4 }));
  });

  // ================================================================== cancel-2: take B′C′ from both sides (habit c)
  beat('cancel-2', {
    learn: 'Take B′C′ from both sides. Two copies of A′B′ are left, and together they make zero.',
    teach: 'So 2A′B′ = 0.',
    ask: 'What is left after taking B′C′ from both sides?',
    answer: 'A′B′ + A′B′ = 0, that is, 2A′B′ = 0.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.morph('e6', T7, { key: [["B'C'", null], ["B'C'", null]], runTime: 1.4 }));
  });

  // ================================================================== zero: another contradiction (habit c)
  beat('zero', {
    learn: 'So A′B′ = 0. But line (3) says A′B′ = AB, and A and B are different points, so AB is not 0. Another contradiction.',
    teach: 'A′B′ = 0: impossible.',
    ask: 'Why is A′B′ = 0 impossible?',
    answer: 'By line (3), A′B′ = AB, and AB is not 0 because A and B are different points. So A′B′ cannot be 0.',
  }, async (ctx) => {
    ctx.say();
    const p = S.p;
    await ctx.play(S.eq.morph('e6', T8, { runTime: 1.1 }));
    await ctx.play(Indicate(S.eq.line('e3'), { scale: 1.12, runTime: 0.8 }));
    await ctx.play(Indicate([p.abc.dots[0], p.abc.dots[1], ...p.abc.names.slice(0, 2)], { scale: 1.6, runTime: 1 }));
  });

  // ================================================================== confess: the case with C′ in the middle
  beat('confess', {
    learn: 'I have to confess: we skipped the case with C′ in the middle. It fails the same way, with A′ and C′ trading roles. So B′ is between.',
    teach: 'The C′ case goes the same way.',
    ask: 'Which case did the proof skip, and how is it handled?',
    answer: 'The case with C′ between A′ and B′. It leads to a contradiction in the same way, with the roles of A′ and C′ swapped. So B′ must be between A′ and C′.',
  }, async (ctx) => {
    ctx.say();
    const K3 = PF.sketch;
    const line = seg([K3.A1[0] - 0.4, K3.A1[1]], [K3.B1[0] + 0.4, K3.B1[1]], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    const ds = ['A1', 'C1', 'B1'].map((k) => dot(K3[k], K.muted, { r: 3.5 }));
    const ls = [['A1', "\\mathrm{A}'"], ['C1', "\\mathrm{C}'"], ['B1', "\\mathrm{B}'"]].map(([k, t]) => new Label(t, { at: K3[k], dy: -16 * ctx.uiScale, size: ctx.narrow ? 14 : 16, color: K.muted, z: 14 }));
    S.sketch = [line, ...ds, ...ls];
    await ctx.play(AnimGroup([Create(line, { runTime: 0.6 }), ...ds.map((d) => FadeIn(d, { runTime: 0.5 })), ...ls.map((l) => Write(l, { runTime: 0.5 }))]));
    await ctx.play(Indicate([ds[1], ls[1]], { scale: 1.6, runTime: 0.9 }));
    await ctx.play(tweenPF({ A1: PF.A1, B1: PF.B1 }, 1.2));
  });

  // ================================================================== theorem2 (card)
  beat('theorem2', {
    learn: '*Isometry Betweenness Theorem*: an isometry keeps collinear points (points on one line) collinear, and the point between stays between.',
    teach: 'Betweenness is kept.',
    ask: 'What does the Isometry Betweenness Theorem say?',
    answer: 'An isometry keeps collinear points collinear, and the point between stays between: if A-B-C, then A′-B′-C′.',
  }, async (ctx) => {
    ctx.say();
    const old = [...S.eq.mobs, ...(S.sketch || [])];
    S.eq = null; S.sketch = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Isometry Betweenness Theorem', text: 'An isometry keeps collinear points collinear, and the point between stays between.' }));
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, pfBox(ctx), card.inset(), 0.7)]));
    await ctx.play(card.show());
    await ctx.play(Indicate([...S.p.img.dots, S.p.img.names[1]], { scale: 1.5, runTime: 0.9 }));
  });

  // ================================================================== triangle: is the image congruent?
  const triBox = (ctx) => (ctx.narrow ? [-4.8, -1.8, 4.8, 3.6] : TRI.box);
  const TR_SAY = {
    sss: 'Yes. The isometry keeps all three sides, so the triangles match side for side, and S.S.S. makes them congruent.',
    no: 'Turned over, yes, but a mirror image can still be congruent. All three pairs of sides are equal, so S.S.S. makes them congruent.',
    cant: 'S.S.S. needs only the three sides, and the reflection keeps all three. No angles needed.',
  };
  beat('triangle', {
    learn: '△PAL is reflected through ℓ. Is its image, △P′A′L′, congruent to △PAL? Tap one of the three boxes below.',
    teach: 'Tap the box that says if they are congruent.',
    ask: 'Triangle PAL is reflected through ℓ. Is its image congruent to it, and why?',
    answer: 'Yes: an isometry keeps all three side lengths, so the two triangles are congruent by S.S.S.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, triBox(ctx));
    const mirror = CH8.mirror(ctx.scene, TRI.line, { name: 'ℓ', clip: within(ctx, TRI.box), nameAt: 0.05, nameSide: -1, size: nm(ctx), z: 2 });
    const tri = CH8.figure(ctx.scene, FIG.triSpec(), { size: nm(ctx), z: 6 });
    const img = tri.image(CH8.reflector(TRI.line), { color: K.gold, id: 'pal1' });
    S.tr = { mirror, tri, img };
    await ctx.play(mirror.show());
    await ctx.play(tri.show({ runTime: 0.8 }));
    await ctx.play(img.arrive({ runTime: 1.4 }));
    const w = (S.opts = options(ctx, [
      { id: 'sss', text: 'Yes, by S.S.S.' }, { id: 'cant', text: 'Can’t tell: no angles are given' }, { id: 'no', text: 'No: it is turned over' },
    ]));
    await ctx.play(frame(ctx, triBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sss' });
    say(ctx, TR_SAY[g] || TR_SAY.sss, 'Congruent by S.S.S.');
    await ctx.play(w.reveal('sss'));
    const pairs = [['P', 'A', 1], ['A', 'L', 2], ['L', 'P', 3]];
    S.tr.ticks = pairs.flatMap(([a, b, n]) => [ticks(ctx, tri.p(a), tri.p(b), n), ticks(ctx, img.p(a), img.p(b), n)]);
    await ctx.play(LaggedStart(S.tr.ticks.map((t) => t.show()), { lagRatio: 0.25 }));
  });

  // ================================================================== theorem4 (card)
  beat('theorem4', {
    learn: 'Any isometry keeps a triangle’s three sides, so S.S.S. always applies. This is the *Isometry Triangle Theorem*.',
    teach: 'The Isometry Triangle Theorem.',
    ask: 'What does the Isometry Triangle Theorem say, and why is it true?',
    answer: 'Any triangle is congruent to its image under an isometry: the isometry keeps the three side lengths, so S.S.S. applies.',
  }, async (ctx) => {
    ctx.say();
    const tr = S.tr;
    const old = S.opts ? others(ctx, [...tr.mirror.mobs, ...tr.tri.mobs, ...tr.img.mobs, ...tr.ticks.flatMap((t) => t.mobs)]) : [];
    S.opts = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Isometry Triangle Theorem', text: 'Any triangle is congruent to its image under an isometry.' }));
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, triBox(ctx), card.inset(), 0.7)]));
    await ctx.play(card.show());
    S.tr.fills = [fill(['P', 'A', 'L'].map((k) => tr.tri.p(k))), fill(['P', 'A', 'L'].map((k) => tr.img.p(k)), { style: { fill: K.gold, fillOpacity: 0.12 } })];
    await ctx.play(AnimGroup(S.tr.fills.map((f) => FadeIn(f, { runTime: 0.6 }))));
  });

  // ================================================================== angle-need: angles too?
  const angG = (ctx) => (ctx.narrow ? FIG.ANGV : ANG);
  const angBox = (ctx) => (ctx.narrow ? [-3, -6.2, 3.2, 6.2] : ANG.box);
  // the angle's sides can open and close about A (S.angTurn: each side turns by that many degrees, in opposite directions),
  // and every point built on them follows: B, C, their images and both arcs
  const angPts = (ctx) => {
    const G = angG(ctx), d = () => S.angTurn || 0;
    const on1 = (p) => () => CH8.turn(p, G.A, d()), on2 = (p) => () => CH8.turn(p, G.A, -d());
    return { S1: on1(G.S1), S2: on2(G.S2), B: on1(G.B), C: on2(G.C) };
  };
  function angleFigure(ctx) {
    const G = angG(ctx), P = angPts(ctx);
    S.angTurn = 0;
    const mirror = CH8.mirror(ctx.scene, G.line, { name: 'ℓ', clip: within(ctx, G.box), nameAt: 0.95, nameSide: -1, size: nm(ctx), z: 2 });
    const ang = CH8.figure(ctx.scene, { id: 'ang', paths: [{ pts: [P.S1, 'A', P.S2] }], points: { A: { p: G.A, nameDeg: G.names.A } } }, { size: nm(ctx), z: 6 });
    const img = ang.image(CH8.reflector(G.line), { color: K.gold, id: 'ang1' });
    return { mirror, ang, img, P };
  }
  const tweenAng = (to, runTime) => {
    let from = 0;
    return new Anim({ runTime }, {
      begin: () => { from = S.angTurn || 0; },
      update: (a) => { S.angTurn = from + (to - from) * a; },
      finish: () => { S.angTurn = to; },
    });
  };
  beat('angle-need', {
    learn: 'Does an isometry keep angles too? Here are ∠A and its image ∠A′. An angle has no third side for S.S.S. How could we give it one?',
    teach: 'Goal: show that ∡A = ∡A′.',
    ask: 'Why can’t S.S.S. be used on ∠A and ∠A′ directly?',
    answer: 'An angle is two rays, not a triangle: it has no third side. To use S.S.S. we must first build a triangle that has ∠A as one of its angles.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, angBox(ctx));
    const af = (S.af = angleFigure(ctx)), G = angG(ctx);
    await ctx.play(af.mirror.show());
    await ctx.play(af.ang.show({ runTime: 0.8 }));
    await ctx.play(af.img.arrive({ runTime: 1.4 }));
    const R = (f) => () => CH8.reflect(f(), G.line);
    af.arcs = [angle(ctx, G.A, af.P.S1, af.P.S2, K.white, { fill: 0, width: 2, label: '' }), angle(ctx, af.img.p('A'), R(af.P.S1), R(af.P.S2), K.white, { fill: 0, width: 2, label: '' })];
    await ctx.play(AnimGroup(af.arcs.map((a) => a.show())));
    S.qm = new Label('?', { at: [0, 0], dx: ctx.narrow ? 0 : 18 * ctx.uiScale, dy: ctx.narrow ? -16 * ctx.uiScale : 0, size: ctx.narrow ? 22 : 28, color: K.muted, z: 16 });
    await ctx.play(Write(S.qm, { runTime: 0.5 }));
    await ctx.wait(1.5);
  });

  // ================================================================== angle-idea: B and C make a triangle
  beat('angle-idea', {
    learn: 'Idea: mark points B and C on the sides of ∠A and draw BC. Now ∠A is an angle of a triangle, △ABC.',
    teach: 'Make a triangle: B and C on the sides.',
    ask: 'How can we turn ∠A into part of a triangle?',
    answer: 'Mark a point B on one side and a point C on the other (here each 2.8 from A) and draw segment BC: then ∠A is an angle of △ABC.',
  }, async (ctx) => {
    ctx.say();
    const af = S.af;
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    const G = angG(ctx);
    af.bc = CH8.figure(ctx.scene, { id: 'bc', paths: [{ pts: ['B', 'C'] }], points: { B: { p: af.P.B, nameDeg: G.names.B }, C: { p: af.P.C, nameDeg: G.names.C } } }, { size: nm(ctx), z: 8 });
    await ctx.play(af.bc.show({ runTime: 0.8 }));
    af.f0 = fill([G.A, af.P.B, af.P.C]);
    await ctx.play(FadeIn(af.f0, { runTime: 0.5 }));
  });

  // ================================================================== angle-do: the images land on the sides
  beat('angle-do', {
    learn: 'B′ and C′ land on the sides of ∠A′, since lines stay lines. By the Isometry Triangle Theorem, △ABC ≅ △A′B′C′, so ∡A = ∡A′.',
    teach: '△ABC ≅ △A′B′C′, so ∡A = ∡A′.',
    ask: 'Why are B′ and C′ on the sides of ∠A′, and why does that prove ∡A = ∡A′?',
    answer: 'B is on a side of ∠A, a ray, and the isometry keeps collinear points collinear, so B′ is on the image ray; likewise C′. Then △ABC ≅ △A′B′C′ (Isometry Triangle Theorem), and corresponding angles are equal.',
  }, async (ctx) => {
    ctx.say();
    const af = S.af;
    const G = angG(ctx);
    af.bc1 = af.bc.image(CH8.reflector(G.line), { color: K.gold, id: 'bc1' });
    await ctx.play(af.bc1.arrive({ runTime: 1.4 }));
    af.f1 = fill([af.img.p('A'), () => af.bc1.p('B'), () => af.bc1.p('C')], { style: { fill: K.gold, fillOpacity: 0.12 } });
    await ctx.play(FadeIn(af.f1, { runTime: 0.5 }));
    await ctx.play(AnimGroup([Indicate([af.f0, af.f1], { scale: 1.05, runTime: 0.9 }), ...af.arcs.map((a) => a.flash())]));
  });

  // ================================================================== theorem3 (card)
  beat('theorem3', {
    learn: 'So an isometry keeps every angle’s measure: as ∠A opens and closes, ∠A′ matches it, ending at 42°. This is the *Isometry Angle Theorem*.',
    teach: 'The Isometry Angle Theorem.',
    ask: 'What does the Isometry Angle Theorem say?',
    answer: 'An isometry keeps every angle’s measure: an angle and its image are equal in measure (as ∠A opens to 65° and closes to 25°, ∠A′ matches it; here both end at 42°).',
  }, async (ctx) => {
    tints(ctx, [['42°', K.teal]]);
    ctx.say();
    const af = S.af;
    for (const a of af.arcs) a.set({ color: K.teal, label: (m) => `${Math.round(m)}^{\\circ}`, labelColor: K.teal, rpx: ctx.narrow ? 34 : 44 });
    await ctx.play(AnimGroup(af.arcs.map((a) => a.flash())));
    // one short morph: the sides open, close and come back, the two teal readouts matching all the way (habit d)
    const half = (deg) => (deg - ANG.deg) / 2;
    await ctx.play(Succession([tweenAng(half(ANG.opens[0]), 1.2), tweenAng(half(ANG.opens[1]), 1.4), tweenAng(0, 1)]));
    const card = (S.card = CH8.card(ctx.scene, { title: 'Isometry Angle Theorem', text: 'An isometry keeps every angle’s measure.' }));
    await ctx.play(frame(ctx, angBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
  });

  // ================================================================== keeps: everything an isometry keeps
  const KEEPS = 'Distance, by definition. Lines, with the middle point in the middle. Angle measure. Triangles come out congruent.';
  beat('keeps', {
    learn: 'So every isometry keeps distance, keeps lines straight with the middle point in the middle, keeps angles, and makes congruent triangles.',
    teach: 'What every isometry keeps.',
    ask: 'What does every isometry keep?',
    answer: 'Distance (by definition), collinearity and betweenness (Isometry Betweenness Theorem), angle measure (Isometry Angle Theorem); and a triangle’s image is congruent to it (Isometry Triangle Theorem).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, letBox(ctx));
    const lt = (S.lt = lettering(ctx));
    await ctx.play(AnimGroup([lt.mirror.show({ runTime: 0.5 }), lt.word.show({ runTime: 0.6, lag: 0.02 }), lt.img.arrive({ how: 'fade', runTime: 0.6 })]));
    const card = (S.card = CH8.card(ctx.scene, { title: 'Every isometry keeps', text: KEEPS }));
    await ctx.play(frame(ctx, letBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
    S.km = keptMarks(ctx);
    await ctx.play(showKept(S.km));
  });

  // ================================================================== ruler-need: a straightedge puzzle
  const rulBox = (ctx) => (ctx.narrow ? [-4.6, -4.1, 5, 3] : RUL.box);
  beat('ruler-need', {
    learn: 'A puzzle: B′ is the reflection of B through ℓ. Find A′, the reflection of A, with a straightedge alone: no compass and no folding.',
    teach: 'Goal: find A′ with a straightedge alone.',
    ask: 'B′ is the reflection of B through ℓ. How could we find A′ with only a straightedge?',
    answer: 'By drawing lines only: the plan is to find two lines that A′ must lie on, and take their crossing point.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, rulBox(ctx));
    const r = (S.ru = {});
    r.mirror = CH8.mirror(ctx.scene, RUL.line, { name: 'ℓ', clip: within(ctx, RUL.box), nameAt: 0.95, nameSide: -1, size: nm(ctx), z: 2 });
    r.A = point(ctx, 'A', RUL.A, 50); r.B = point(ctx, 'B', RUL.B, 225); r.B1 = point(ctx, 'B′', RUL.B1, -45, { color: K.gold });
    await ctx.play(r.mirror.show());
    await ctx.play(showPts([r.A, r.B, r.B1]));
    // a gray straightedge with its words beside it, in one row; on a phone the row sits below the mirror's lower end
    const ey = ctx.narrow ? -3.75 : -2.6, ex = ctx.narrow ? [-4.5, -3.5] : [-4.6, -3];
    r.edge = new PathMob([[ex[0], ey - 0.15], [ex[1], ey - 0.15], [ex[1], ey + 0.15], [ex[0], ey + 0.15]], { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    r.words = Text('straightedge only', { at: [ex[1], ey], dx: 10 * ctx.uiScale, align: 'left', size: small(ctx), color: K.muted, z: 16 });
    await ctx.play(AnimGroup([Create(r.edge, { runTime: 0.7 }), Write(r.words, { runTime: 0.7 })]));
  });

  // ================================================================== ruler-idea: the image of line AB
  const RI_SAY = {
    xb2: 'Yes. X is on the mirror, so it is its own image, and B goes to B′. So the image of line AB runs through X and B′.',
    ab2: 'A is not on the mirror, so A is not its own image: the image line passes through A′, which we want. It runs through X and B′.',
    xb: 'B goes to B′, not to itself. X stays put, being on the mirror, so the image line runs through X and B′.',
  };
  beat('ruler-idea', {
    learn: 'A straightedge only draws lines, and lines stay lines. Draw line AB: it meets ℓ at X. Tap the box with two points its image must pass through.',
    teach: 'Tap the box naming two points.',
    ask: 'Line AB meets the mirror at X. Which two points must the image of line AB pass through?',
    answer: 'X and B′: X is on the mirror, so it is its own image, and B’s image is B′.',
  }, async (ctx) => {
    ctx.say();
    const r = S.ru;
    await ctx.play(fadeAll([r.edge, r.words], 0.4));
    r.edge = null; r.words = null;
    const L = FIG.longer(RUL.A, RUL.X, 0.5, 0.6);
    r.ab = seg(L[0], L[1], { z: 5 });
    await ctx.play(Create(r.ab, { runTime: 0.9 }));
    r.X = point(ctx, 'X', RUL.X, 180);
    await ctx.play(r.X.show({ runTime: 0.4 }));
    const w = (S.opts = options(ctx, [{ id: 'ab2', text: 'A and B′' }, { id: 'xb2', text: 'X and B′' }, { id: 'xb', text: 'X and B' }]));
    await ctx.play(frame(ctx, rulBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'xb2' });
    say(ctx, RI_SAY[g] || RI_SAY.xb2, 'The image line passes X and B′.');
    await ctx.play(w.reveal('xb2'));
    await ctx.play(Indicate([...r.X.dots, ...r.B1.dots], { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== ruler-1: A′ is on line XB′
  beat('ruler-1', {
    learn: 'A is on line AB, so A′ is on its image: the gold line through X and B′. One more line will pin A′ down.',
    teach: 'A′ is on line XB′.',
    ask: 'Why must A′ lie on line XB′?',
    answer: 'A lies on line AB, and an isometry keeps collinear points collinear, so A′ lies on the image of line AB, which is line XB′.',
  }, async (ctx) => {
    ctx.say();
    const r = S.ru;
    const old = S.opts ? others(ctx, [...r.mirror.mobs, ...r.A.mobs, ...r.B.mobs, ...r.B1.mobs, ...r.X.mobs, r.ab]) : [];
    S.opts = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, rulBox(ctx), {}, 0.6)]));
    const L = FIG.longer(RUL.X, RUL.A1, 0.5, 0.6);
    r.xb = seg(L[0], L[1], { stroke: K.gold, z: 5 });
    await ctx.play(Create(r.xb, { runTime: 1 }));
    r.words = Text('A′ is on this line', { at: ctx.narrow ? [4.9, 2.4] : [2.6, 1.9], align: ctx.narrow ? 'right' : 'center', size: small(ctx), color: K.muted, z: 16 });
    await ctx.play(Write(r.words, { runTime: 0.7 }));
  });

  // ================================================================== ruler-2: a second line pins A′ down
  beat('ruler-2', {
    learn: 'Line AB′ meets ℓ at Y. Its image runs through Y and through B, since B′ reflects back to B. A′ lies on both gold lines: where they cross.',
    teach: 'A′ is where XB′ meets YB.',
    ask: 'How does a second line pin A′ down?',
    answer: 'Line AB′ meets ℓ at Y; its image passes through Y (its own image) and B (B′ reflects back to B), and also through A′. A′ lies on both gold lines, so it is where they cross; folding A over ℓ lands on it.',
  }, async (ctx) => {
    ctx.say();
    const r = S.ru;
    await ctx.play(fadeAll([r.words], 0.3));
    r.words = null;
    const L = FIG.longer(RUL.A, RUL.Y, 0.5, 0.6);
    r.ab1 = seg(L[0], L[1], { z: 5 });
    await ctx.play(Create(r.ab1, { runTime: 0.9 }));
    r.Y = point(ctx, 'Y', RUL.Y, 125);
    await ctx.play(r.Y.show({ runTime: 0.4 }));
    const M = FIG.longer(RUL.B, RUL.A1, 0.5, 0.6);
    r.yb = seg(M[0], M[1], { stroke: K.gold, z: 5 });
    await ctx.play(Create(r.yb, { runTime: 1 }));
    r.A1 = point(ctx, 'A′', RUL.A1, 60, { color: K.gold });
    await ctx.play(r.A1.show({ runTime: 0.5 }));
    // the check: A folds over ℓ and lands on A′
    r.fold = CH8.figure(ctx.scene, { id: 'fA', paths: [], points: { A: { p: RUL.A, name: '' } } }, { dotColor: K.white, z: 13 }).image(CH8.reflector(RUL.line), { color: K.white, names: false, id: 'fA1' });
    await ctx.play(r.fold.arrive({ runTime: 1.4 }));
    await ctx.play(Indicate([...r.A1.dots, ...r.fold.dots], { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== your-turn: two reflections in a row
  const ytBox = (ctx) => (ctx.narrow ? [-4.4, -3.8, 4.4, 3.8] : YT.box);
  const YT_SAY = {
    yes: 'Yes. Each reflection keeps every distance, so doing one and then the other keeps them too. Pairing A with C is an isometry.',
    no: 'True, no single mirror turns A into C. But an isometry need not be one reflection: two in a row also keep every distance.',
    par: 'Crossing or parallel, each reflection keeps distances, so two in a row do too. C is an isometry image of A.',
  };
  function ytFigure(ctx) {
    const l1 = CH8.mirror(ctx.scene, YT.l1, { name: 'ℓ₁', clip: within(ctx, YT.box), nameAt: 0.95, nameSide: -1, size: nm(ctx), z: 2 });
    const l2 = CH8.mirror(ctx.scene, YT.l2, { name: 'ℓ₂', color: K.peri, clip: within(ctx, YT.box), nameAt: 0.05, nameSide: 1, size: nm(ctx), z: 2 });
    const A = CH8.figure(ctx.scene, FIG.letterPSpec('figA'), { z: 5 });
    const B = A.image(CH8.reflector(YT.l1), { color: K.gold, names: false, id: 'figB' });
    const C = B.image(CH8.reflector(YT.l2), { color: K.pink, names: false, id: 'figC' });
    const lab = (s, p) => Text(s, { at: p, size: ctx.narrow ? 16 : 19, color: K.white, z: 14 });
    const names = [lab('A', [-1.6, 2.0]), lab('B', [1.6, 2.0]), lab('C', [1.6, -2.0])];
    return { l1, l2, A, B, C, names };
  }
  beat('your-turn', {
    learn: 'Your turn. Figure A is reflected through ℓ₁ to figure B, then B through ℓ₂ to figure C. Is C an image of A under some isometry? Tap a box.',
    teach: 'Your turn: tap Yes, No or Only if parallel.',
    ask: 'Figure A is reflected through ℓ₁ to B, then B through ℓ₂ to C. Is C the image of A under some isometry?',
    answer: 'Yes: each reflection keeps every distance, so the two in a row do too. The pairing of A with C is a transformation that keeps distance, an isometry, though no single reflection does it.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, ytBox(ctx));
    const y = (S.yt = ytFigure(ctx));
    await ctx.play(AnimGroup([y.l1.show(), y.l2.show()]));
    await ctx.play(AnimGroup([y.A.show({ runTime: 0.7 }), Write(y.names[0], { runTime: 0.5 })]));
    await ctx.play(y.B.arrive({ runTime: 1.2 }));
    await ctx.play(Write(y.names[1], { runTime: 0.4 }));
    await ctx.play(y.C.arrive({ runTime: 1.2 }));
    await ctx.play(Write(y.names[2], { runTime: 0.4 }));
    const w = (S.opts = options(ctx, [
      { id: 'yes', text: 'Yes' }, { id: 'no', text: 'No: C is not a reflection of A' }, { id: 'par', text: 'Only if ℓ₁ and ℓ₂ are parallel' },
    ], { markWrong: true }));
    await ctx.play(frame(ctx, ytBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, YT_SAY[g] || YT_SAY.yes, 'Yes: two reflections make an isometry.');
    await ctx.play(w.reveal('yes'));
    const st = (pf) => [pf.p('S0'), pf.p('S1')];
    y.stems = [y.A, y.B, y.C].map((f, i) => lenSeg(ctx, st(f)[0], st(f)[1], [0, 0], { side: i === 1 ? -1 : 1, size: ctx.narrow ? 13 : 15 }));
    await ctx.play(LaggedStart(y.stems.map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  // ================================================================== your-turn-why: A straight to C
  beat('your-turn-why', {
    learn: 'Pair each point of A with its partner in C. Every distance in A equals the one in B, which equals the one in C: the pairing is an isometry.',
    teach: 'A to C keeps every distance.',
    ask: 'Why is pairing figure A directly with figure C an isometry?',
    answer: 'Any distance in A equals the matching one in B (first reflection), which equals the matching one in C (second reflection). So the pairing keeps every distance.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt;
    const old = S.opts ? others(ctx, [...y.l1.mobs, ...y.l2.mobs, ...y.A.mobs, ...y.B.mobs, ...y.C.mobs, ...y.names, ...y.stems.flatMap((s) => s.mobs)]) : [];
    S.opts = null;
    // the chain of equal distances, written out and joined (habit c): B drops out, C flies in from the line that has it
    const q = (S.eq = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: ctx.narrow ? 180 : 260 }));
    const row = (a, b) => `\\text{stem in ${a}} = \\text{stem in ${b}}`;
    q.add('y1', row('A', 'B'));
    q.add('y2', row('B', 'C'));
    q.add('y3', row('A', 'B')); // a copy of the first line until it is rewritten
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, ytBox(ctx), q.inset(), 0.6)]));
    await ctx.play(fadeAll(y.stems[1].mobs, 0.4));
    y.joins = ['S0', 'S1', 'K'].map((k) => join(y.A.p(k), y.C.p(k), { z: 3 }));
    await ctx.play(LaggedStart(y.joins.map((j) => Create(j, { runTime: 0.7 })), { lagRatio: 0.4 }));
    await ctx.play(q.show(['y1', 'y2']));
    await ctx.play(q.show(['y3']));
    await ctx.play(q.morph('y3', row('A', 'C'), { extra: ['y2'], runTime: 1.2 }));
    await ctx.play(AnimGroup([y.stems[0].flash(), y.stems[2].flash()]));
  });

  // ================================================================== resolve: back to the lettering
  beat('resolve', {
    learn: 'Back to the lettering: lengths, strokes and angles are kept, as in any isometry. Only place and facing change: the turn runs the other way.',
    teach: 'Kept all but place and facing.',
    ask: 'What did the reflection of PROBLEM keep, and what did it change?',
    answer: 'It kept every length, every straight stroke and every angle, as every isometry must. Only the word’s place and its facing changed: the way it reads, and a clockwise turning arrow under it became counterclockwise.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, letBox(ctx));
    const lt = (S.lt = lettering(ctx));
    await ctx.play(AnimGroup([lt.mirror.show({ runTime: 0.6 }), lt.word.show({ runTime: 0.9, lag: 0.02 })]));
    await ctx.play(lt.img.arrive({ runTime: 1.4 }));
    S.km = keptMarks(ctx);
    await ctx.play(showKept(S.km));
    // a clockwise turning arrow under the word; its image turns counterclockwise, which shows the facing flipped
    const ar = CH8.figure(ctx.scene, FIG.turnSpec(), { color: K.white, width: 2.5, z: 4 });
    const ar1 = ar.image(LMIR, { color: K.gold, names: false, id: 'turn-image' });
    S.arrows = [ar, ar1];
    await ctx.play(ar.show({ runTime: 0.9 }));
    await ctx.play(ar1.arrive({ runTime: 1.2 }));
    await ctx.play(AnimGroup([ShowPassingFlash(ar.paths[0], { color: K.white, runTime: 1 }), ShowPassingFlash(ar1.paths[0], { color: K.gold, runTime: 1 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'A *transformation* pairs the points of two sets so that each point has exactly one partner: a one-to-one correspondence.',
    'An *isometry* is a transformation that keeps distance. Every reflection is an isometry.',
    'Every isometry keeps collinearity, betweenness and angle measure, and a triangle’s image is congruent to it.',
  ];
  beat('takeaway', {
    learn: 'What to keep: what a transformation and an isometry are, and what every isometry keeps.',
    teach: 'Takeaway: what to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'A transformation pairs points one to one, each with exactly one partner; an isometry is a transformation that keeps distance (reflections are isometries); every isometry keeps collinearity, betweenness and angle measure, and gives congruent triangles.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: the barber shop
  beat('teaser', {
    learn: 'Next: a barber shop with mirrors on facing walls. The customer appears again and again. Do all the copies face the same way?',
    teach: 'Next: Translations.',
    ask: 'In a barber shop with mirrors on facing walls, do all the copies of the customer face the same way?',
    answer: 'No: they alternate. Each reflection turns the facing over, so every second copy faces the same way as the customer; the next lesson shows that two reflections make a slide.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, ctx.narrow ? SHOP.boxNarrow : SHOP.box);
    // each mirror stops at its wall's ends (its own two points), not at the stage's edges
    const wall = [-20, SHOP.left[0][1], 20, SHOP.left[1][1]];
    // the colors of the next lesson's opening: the right mirror (reflected in first) lavender, the left one violet
    const l = CH8.mirror(ctx.scene, SHOP.left, { name: '', color: K.peri, arrows: false, clip: wall, z: 2 });
    const r = CH8.mirror(ctx.scene, SHOP.right, { name: '', color: K.lav, arrows: false, clip: wall, z: 2 });
    const man = CH8.figure(ctx.scene, FIG.customerSpec(), { width: ctx.narrow ? 1.6 : 2, z: 4 });
    await ctx.play(AnimGroup([l.show(), r.show()]));
    await ctx.play(man.show({ runTime: 1 }));
    const R = CH8.reflector(SHOP.right), L = CH8.reflector(SHOP.left);
    const c1 = man.image(R, { color: K.gold, names: false, id: 'c1' });
    const c2 = c1.image(L, { color: K.gold, names: false, id: 'c2' });
    const c3 = c2.image(R, { color: K.gold, names: false, id: 'c3' });
    S.copies = [c1, c2, c3];
    await ctx.play(c1.arrive({ runTime: 1.2 }));
    c2.set({ opacity: 0.6 });
    await ctx.play(c2.arrive({ runTime: 1.4 }));
    c3.set({ opacity: 0.3 });
    // on a phone the third copy (at 12) is off the narrow picture, so it is not shown
    if (!ctx.narrow) await ctx.play(c3.arrive({ runTime: 1.6 }));
  });

  root.LESSON = {
    title: 'Properties of Isometries', beats,
    tint: [['ℓ', K.lav, 'text'], ['\\ell', K.lav, 'tex'], ['ℓ₁', K.lav, 'text'], ['ℓ₂', K.peri, 'text']],
  };
})(window);
