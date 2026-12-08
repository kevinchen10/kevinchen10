// "Symmetry": the opening quote, then the beats, written for someone meeting the topic for the first time: every figure
// is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (face) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture.
// Colors (figures.js): every line of symmetry lavender (the kaleidoscope's second mirror violet); reflected copies and
// mirrored halves gold; turned copies and turn arcs pink; CA = CB teal; figures, faces and letters white; candidate lines
// and tracings gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong. Captions
// take the colors of what they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait } = E;
  const FIG = root.FIG, K = FIG.K;
  const { FACE, ISO, SEG, EQ, PAR, PENT, LETTERS, KAL, YT, MAP } = FIG;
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
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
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
    const lab = name ? label(ctx, CH8.nameTex(name), p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 }) : null;
    if (lab && typeof p === 'function') lab.addUpdater((m) => { m.at = pt(p); });
    return { dot, lab, mobs: [dot, ...(lab ? [lab] : [])], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), ...(lab ? [Write(lab, { runTime: rt })] : [])]) };
  };
  const arcMobs = (a) => (a ? [a, a.parts.wedge, a.parts.label].filter(Boolean) : []);
  const degTex = (m) => `${Math.round(m)}^{\\circ}`;
  const truthBox = (b) => new PathMob([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], { closed: true, stroke: K.truth, width: 2.5, z: 15, join: 'miter' });
  const vline = (c) => [c, [c[0], c[1] + 1]];
  const hline = (c) => [c, [c[0] + 1, c[1]]];
  // a line drawn across a box: gray (a candidate) or lavender (a line of symmetry)
  const lineOf = (ctx, l, clip, o = {}) => CH8.mirror(ctx.scene, l, Object.assign({ name: '', color: K.muted, clip, width: 2, arrows: false, z: 2 }, o));
  // a turn arc about c from heading h0, through the live angle deg() (positive counterclockwise), labeled in pink
  const turnArc = (ctx, c, h0, deg, o = {}) => AN.arc(ctx.scene, c, FIG.polar(c, 1, h0), () => FIG.polar(c, 1, h0 + deg()), Object.assign({
    dir: o.cw ? 'cw' : 'ccw', rpx: ctx.narrow ? 30 : 38, color: K.pink, width: 2.5, label: o.label === undefined ? degTex : o.label,
    labelColor: K.pink, size: ctx.narrow ? 14 : 17, z: 9,
  }, o.arc || {}));

  // ---------------------------------------------------------------- caption colors
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }
  const PINK_DEG = (...ds) => ds.map((d) => [`${d}°`, K.pink, 'text']);
  // an equation in the hud at the top left: white, with only the turn it gives (the last term) in pink
  const turnEqn = (ctx, tex, deg) => new Label(`${tex} = \\textcolor{${K.pink}}{${degTex(deg)}}`, {
    space: 'hud', at: tagAt(ctx, 0), align: 'left', size: ctx.narrow ? 15 : 17, color: K.white, z: 30,
  });

  // ================================================================== the face
  const FL = (ctx) => (ctx.narrow ? FACE.narrow : FACE.wide);
  const halfFig = (ctx, id, side, c, o = {}) => CH8.figure(ctx.scene, FIG.halfSpec(id, side, c), Object.assign({ width: lw(ctx), z: 4 }, o));
  const tagged = (fig, tags) => fig.paths.filter((_, i) => tags.includes(fig.spec.tags[i]));
  const midClip = (c) => [c[0] - 1, c[1] - 3.25, c[0] + 1, c[1] + 3.45];
  const midLine = (ctx, c) => lineOf(ctx, vline(c), midClip(c), { color: K.lav, dash: '7 6' });
  // the real face: its two halves, side by side, and the lavender dashed line down its middle
  function realFace(ctx) {
    const L = FL(ctx);
    const l = halfFig(ctx, 'face-left', -1, L.f), r = halfFig(ctx, 'face-right', 1, L.f);
    const mid = midLine(ctx, L.f);
    return { l, r, mid, mobs: () => [...l.mobs, ...r.mobs, ...mid.mobs] };
  }
  // a face pieced together from one half (white) and its mirror image (gold), centered at c
  function composite(ctx, side, c, from) {
    const w = halfFig(ctx, `comp-${side < 0 ? 'l' : 'r'}`, side, from || c);
    const g = w.image(CH8.reflector(vline(c)), { color: K.gold, names: false, id: `comp-${side < 0 ? 'l' : 'r'}-gold` });
    return { w, g, c, mobs: () => [...w.mobs, ...g.mobs] };
  }
  // build both composites: each half slides out of the real face to its place and its mirror image folds out
  function buildComposites(ctx, slide = true) {
    const L = FL(ctx);
    const cl = composite(ctx, -1, L.L, slide ? L.f : null), cr = composite(ctx, 1, L.R, slide ? L.f : null);
    const one = (c, to) => Succession([
      c.w.show({ runTime: 0 }),
      ...(slide ? [c.w.moveBy(CH8.slider(FIG.sub(to, L.f)), { runTime: 1.2 })] : []),
      c.g.arrive({ runTime: 1.4 }),
    ]);
    return { cl, cr, anim: Succession([one(cl, L.L), one(cr, L.R)]) };
  }

  beat('face', {
    learn: 'Our drawing of a famous photograph of Edgar Allan Poe, split by a line. Each half looks like the other mirrored. But is it exactly?',
    teach: 'Poe’s face and a line down its middle.',
    ask: 'Is the left half of a face the mirror image of the right half?',
    answer: 'Nearly, but not exactly: look closely and the eyebrows, the mouth corners, the hair and the ears differ a little from side to side.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    const L = FL(ctx);
    frameNow(ctx, L.faceBox);
    const f = (S.face = realFace(ctx));
    await ctx.play(AnimGroup([f.l.show({ runTime: 1.6, lag: 0.08 }), f.r.show({ runTime: 1.6, lag: 0.08 })]));
    await ctx.play(f.mid.show({ runTime: 0.9 }));
  });

  const HV_SAY = {
    diff: 'Yes, two different faces. A real face is only close to its own mirror image, so each half tells a different story.',
    same: 'Look: the eyebrows, the part in the hair and the mouth differ. A real face is only close to its mirror image, not exactly.',
  };
  beat('halves', {
    learn: 'Build one face from the left half plus its mirror image, another from the right half plus its mirror image. Will they match? Tap a box.',
    teach: 'Tap same face or two different faces below.',
    ask: 'If one face is made from the left half and its mirror image, and another from the right half and its mirror image, will the two faces match?',
    answer: 'No: they come out as two different faces, because the two halves of a real face are not exact mirror images of each other.',
  }, async (ctx) => {
    ctx.say();
    const f = S.face, L = FL(ctx);
    await ctx.play(f.l.flash());
    await ctx.play(f.r.flash());
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'same', text: 'The same face' }, { id: 'diff', text: 'Two different faces' }]);
    await ctx.play(frame(ctx, L.faceBox, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'diff' });
    say(ctx, HV_SAY[g] || HV_SAY.diff, 'Two different faces.');
    await ctx.play(w.reveal('diff'));
    S.opts = since(ctx, before);
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.9));
    const b = buildComposites(ctx);
    S.cl = b.cl; S.cr = b.cr;
    await ctx.play(b.anim);
  });

  beat('composites', {
    learn: 'Poe’s face, split and doubled: two pieced-together faces (call them composite faces) that look like two different people.',
    teach: 'Two composites pieced from one face.',
    ask: 'How do the two composite faces differ?',
    answer: 'The left-half face has both eyebrows high, a frown-like mouth, a dip in the hair on each side and large ears; the right-half face has both eyebrows low, a smile and small ears. They look like two different people.',
  }, async (ctx) => {
    ctx.say();
    const L = FL(ctx);
    await ctx.play(AnimGroup([fadeAll(S.opts || [], 0.4), frame(ctx, L.box, {}, 0.7)]));
    S.opts = null;
    const all = [S.cl.w, S.cl.g, S.cr.w, S.cr.g];
    for (const t of [['brow'], ['mouth'], ['hair'], ['ear']]) {
      await ctx.play(Indicate(all.flatMap((fg) => tagged(fg, t)), { scale: 1.15, runTime: 0.8 }));
    }
  });

  beat('why-differ', {
    learn: 'Each composite repeats one side twice. The left eyebrow sits higher, so one composite gets two high brows, the other two low.',
    teach: 'The two sides differ a little.',
    ask: 'Why do the composites look so different when the two halves of the face look so alike?',
    answer: 'Each composite repeats one side twice. The real face’s sides differ a little (the left eyebrow is higher, the right mouth corner is higher), and repeating one side makes those small differences into two different-looking faces.',
  }, async (ctx) => {
    ctx.say();
    const L = FL(ctx), f = L.f, lv = FACE.levels;
    // on a phone the real face is small: close in on it so the level lines, a few pixels apart, can be seen (the
    // composites below it step aside meanwhile, so they don't run under the caption)
    if (ctx.narrow) await ctx.play(AnimGroup([FadeOut([...S.cl.mobs(), ...S.cr.mobs()], { runTime: 0.5 }), frame(ctx, L.faceBox, {}, 0.8)]));
    const line = (y) => dashed([f[0] - lv.span, f[1] + y], [f[0] + lv.span, f[1] + y], { stroke: K.white, width: 1.2, z: 8 });
    S.levels = [...lv.brow.map(line), ...lv.mouth.map(line)];
    await ctx.play(LaggedStart(S.levels.slice(0, 2).map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(Indicate([...tagged(S.face.l, ['brow']), ...tagged(S.face.r, ['brow'])], { scale: 1.2, runTime: 0.8 }));
    await ctx.play(LaggedStart(S.levels.slice(2).map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(Indicate([...tagged(S.face.l, ['mouth']), ...tagged(S.face.r, ['mouth'])], { scale: 1.2, runTime: 0.8 }));
  });

  beat('coincide', {
    learn: 'Each composite, though, *coincides* with its reflection through its middle line: folded over, every point lands on a point of the face.',
    teach: 'A composite coincides with its reflection.',
    ask: 'What happens when a composite is reflected through its own middle line?',
    answer: 'It lands exactly on itself: every point on one side has its image on the other side, so the composite and its reflection coincide.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.levels, 0.4), ...(ctx.narrow ? [frame(ctx, FL(ctx).box, {}, 0.8)] : [])]));
    if (ctx.narrow) await ctx.play(FadeIn([...S.cl.mobs(), ...S.cr.mobs()], { runTime: 0.5 }));
    S.levels = null;
    const c = S.cl, line = vline(c.c);
    S.mids = [midLine(ctx, S.cl.c), midLine(ctx, S.cr.c)];
    await ctx.play(AnimGroup(S.mids.map((m) => m.show({ runTime: 0.7 }))));
    // a gray tracing of the whole left-half face folds over its middle line and lands on it
    const t1 = c.w.image(CH8.reflector(line), { look: 'tracing', color: K.muted, names: false, id: 'cl-tr-w', z: 6 });
    const t2 = c.g.image(CH8.reflector(line), { look: 'tracing', color: K.muted, names: false, id: 'cl-tr-g', z: 6 });
    S.trace = [t1, t2];
    await ctx.play(AnimGroup([t1.arrive({ runTime: 1.8 }), t2.arrive({ runTime: 1.8 })]));
    await ctx.play(AnimGroup([c.w.flash(), c.g.flash()]));
    S.pairs = FACE.pairs.map((p) => {
      const P = FIG.add(p, c.c), Q = [2 * c.c[0] - P[0], P[1]];
      return dashed(P, Q, { z: 8 });
    });
    await ctx.play(LaggedStart(S.pairs.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  beat('definition', {
    learn: 'That is *reflection symmetry*, and the line is called a *line of symmetry*. Biologists call it bilateral symmetry: two matching sides.',
    teach: 'Reflection symmetry; line of symmetry.',
    ask: 'What does it mean for a figure to have reflection symmetry?',
    answer: 'Reflecting the figure through some line lands it exactly on itself: it coincides with its reflection image. That line is a line of symmetry; biologists call this bilateral symmetry.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.trace.flatMap((t) => t.mobs), ...S.pairs], 0.4));
    S.trace = null; S.pairs = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Reflection symmetry', text: 'A figure has *reflection symmetry* about a line if reflecting it through that line lands it exactly on itself.' }));
    await ctx.play(frame(ctx, FL(ctx).box, card.inset(), 0.8));
    await ctx.play(card.show());
  });

  beat('fold-test', {
    learn: 'A quick test: fold the figure on the line. Do the two halves land exactly on each other? The real face fails, just barely; the composites pass.',
    teach: 'Fold test: do the halves coincide?',
    ask: 'How can you test whether a figure has reflection symmetry about a line?',
    answer: 'Fold the figure on the line: if the two halves land exactly on each other, the line is a line of symmetry. The real face’s halves miss a little (eyebrows, mouth corners); a composite’s halves land exactly.',
  }, async (ctx) => {
    ctx.say();
    const L = FL(ctx);
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, L.box, {}, 0.8)]));
    S.card = null;
    const f = S.face;
    const ff = (S.realFold = f.l.image(CH8.reflector(vline(L.f)), { color: K.gold, names: false, id: 'face-fold', z: 6 }));
    await ctx.play(ff.arrive({ runTime: 1.8 }));
    await ctx.play(Indicate([...tagged(ff, ['brow', 'mouth', 'hair', 'ear']), ...tagged(f.r, ['brow', 'mouth', 'hair', 'ear'])], { scale: 1.15, runTime: 0.9 }));
    const cr = S.cr;
    const rf = (S.compFold = cr.g.image(CH8.reflector(vline(cr.c)), { color: K.gold, names: false, id: 'comp-fold', z: 6 }));
    await ctx.play(rf.arrive({ runTime: 1.8 }));
    await ctx.play(AnimGroup([rf.flash(), cr.w.flash()]));
  });

  // ================================================================== the isosceles triangle
  // S.iso: the live triangle (C on the middle line, B on the base, A mirrored)
  const isoP = {
    A: () => [-S.iso.bx, ISO.A[1]], B: () => [S.iso.bx, ISO.B[1]], C: () => [0, S.iso.c],
  };
  const isoTri = (ctx) => CH8.figure(ctx.scene, { id: 'iso', paths: [{ pts: ['A', 'B', 'C'], closed: true }],
    points: { A: { p: isoP.A, nameDeg: 215 }, B: { p: isoP.B, nameDeg: -35 }, C: { p: isoP.C, nameDeg: 55 } } }, { size: nm(ctx), z: 6 });
  const IS_SAY = {
    cm: 'Yes: the line through C and the midpoint M of AB. Folded over it, the triangle lands exactly on itself.',
    bn: 'It runs from a corner to the middle of the opposite side, but folded over it, A misses C. Only the line through C and M works.',
    top: 'Folded over that line, the triangle lands upside down above itself. The line through C and the midpoint M of AB is the one.',
  };
  beat('isosceles', {
    learn: 'Triangle ABC has AC = BC, as the ticks show. Which of the three gray lines is a line of symmetry? Tap that line.',
    teach: 'Tap the gray line that is a line of symmetry.',
    ask: 'Triangle ABC has AC = BC. Which of the three lines is a line of symmetry for it?',
    answer: 'The line through C and the midpoint M of AB. Folded over it, the triangle lands on itself; folded over the line from B to the middle of AC, A misses C; folded over the level line through C, it lands above itself.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.iso = { c: ISO.C[1], bx: ISO.B[0] };
    frameNow(ctx, ISO.box);
    const tri = (S.tri = isoTri(ctx));
    S.ticks = [CH5.ticks(ctx.scene, isoP.A, isoP.C, 1, { len: ctx.narrow ? 8 : 10, z: 9 }), CH5.ticks(ctx.scene, isoP.B, isoP.C, 1, { len: ctx.narrow ? 8 : 10, z: 9 })];
    await ctx.play(tri.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup(S.ticks.map((k) => k.show())));
    S.cand = Object.fromEntries(Object.entries(ISO.lines).map(([id, l]) => [id, lineOf(ctx, l, ISO.clip)]));
    await ctx.play(LaggedStart(Object.values(S.cand).map((m) => m.show({ runTime: 0.7 })), { lagRatio: 0.3 }));
    const items = FIG.strips(ISO.lines, ISO.clip).map((s, i) => ({
      id: s.id, mob: S.cand[s.id].lineMob, label: `the gray line ${s.id === 'cm' ? 'running straight up through C' : s.id === 'bn' ? 'from B across the triangle' : 'level through C'}`,
      hit: new PathMob(s.poly, { closed: true, stroke: 'none', width: 0, z: 40, style: { fill: '#000000', fillOpacity: 0 }, attrs: { 'data-line': `${s.id}-${i}` } }),
    }));
    const w = (S.pick = W.choice(ctx.scene, items));
    S.hits = items.map((it) => it.hit);
    const g = await ctx.ask(w, { default: 'cm' });
    say(ctx, IS_SAY[g] || IS_SAY.cm, 'The line through C and M.');
    w.lock();
    // a wrong pick is folded first, in gold over the yellow line
    if (g === 'bn' || g === 'top') {
      if (g === 'top') await ctx.play(frame(ctx, ISO.boxTop, {}, 0.7));
      const y = tri.image(CH8.reflector(ISO.lines[g]), { color: K.gold, names: false, id: 'iso-try' });
      await ctx.play(y.arrive({ runTime: 1.4 }));
      await ctx.play(Indicate(y.paths, { scale: 1.06, runTime: 0.7 }));
      await ctx.play(y.hide({ runTime: 0.4 }));
      if (g === 'top') await ctx.play(frame(ctx, ISO.box, {}, 0.7));
    }
    S.M = point(ctx, ISO.M, 'M', 305);
    const cl = ISO.clip;
    S.truth = truthBox([-0.32, cl[1], 0.32, cl[3]]);
    await ctx.play(AnimGroup([S.M.show(), Create(S.truth, { runTime: 0.8 })]));
    if (g === 'cm') {
      // on a phone the top corner of the box is crowded by C's name: the check sits by the bottom corner instead
      S.check = ctx.narrow ? W.mark([0.32, cl[1]], true, { dx: 22 * ctx.uiScale })
        : W.mark([0.32, cl[3]], true, { dx: 16 * ctx.uiScale, dy: 10 * ctx.uiScale });
      await ctx.play(FadeIn(S.check, { runTime: 0.4 }));
    }
    S.fold = tri.image(CH8.reflector(ISO.lines.cm), { color: K.gold, names: false, id: 'iso-fold' });
    await ctx.play(S.fold.arrive({ runTime: 1.4 }));
    await ctx.play(AnimGroup([S.fold.flash(), tri.flash()]));
  });

  const CM_T = [['CM', K.lav, 'text']];
  beat('isosceles-why', {
    learn: 'CA = CB, and M is as far from A as from B. So by the Equidistant Points Theorem, CM is the perpendicular bisector of AB.',
    teach: 'CM: perpendicular bisector of AB.',
    ask: 'Why is CM the perpendicular bisector of AB?',
    answer: 'C is equidistant from A and B (CA = CB), and so is M, the midpoint of AB. Two points each as far from A as from B determine the perpendicular bisector of AB (the Equidistant Points Theorem), so CM is it.',
  }, async (ctx) => {
    tints(ctx, [...CM_T]);
    ctx.say();
    const old = [...S.fold.mobs, S.truth, S.check, ...S.hits, ...Object.values(S.cand).flatMap((m) => m.mobs)];
    S.fold = null; S.truth = null; S.check = null; S.hits = null; S.cand = null; S.pick = null;
    await ctx.play(fadeAll(old, 0.5));
    for (const m of old) if (m && m.scene) ctx.scene.remove(m);
    S.cm = lineOf(ctx, ISO.lines.cm, ISO.clip, { color: K.lav, width: 2.5, arrows: true });
    await ctx.play(S.cm.show());
    S.teal = [seg(isoP.C, isoP.A, { stroke: K.teal, width: 3, z: 8 }), seg(isoP.C, isoP.B, { stroke: K.teal, width: 3, z: 8 })];
    await ctx.play(LaggedStart(S.teal.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
    S.mTicks = [CH5.ticks(ctx.scene, ISO.M, isoP.A, 2, { len: ctx.narrow ? 8 : 10, z: 9 }), CH5.ticks(ctx.scene, ISO.M, isoP.B, 2, { len: ctx.narrow ? 8 : 10, z: 9 })];
    await ctx.play(AnimGroup(S.mTicks.map((k) => k.show())));
    S.sq = AN.arc(ctx.scene, ISO.M, isoP.B, isoP.C, { right: true, rpx: ctx.narrow ? 10 : 12, color: K.white, width: 1.5, label: '', z: 9 });
    await ctx.play(AnimGroup([S.sq.show(), S.cm.flash()]));
  });

  beat('isosceles-swap', {
    learn: 'A reflection through the perpendicular bisector of AB swaps A and B, and C stays put on the mirror. So the triangle lands on itself.',
    teach: 'The reflection swaps A and B; C stays.',
    ask: 'Why does reflecting through CM land the triangle exactly on itself?',
    answer: 'CM is the perpendicular bisector of AB, so the reflection through it carries A to B and B to A (that is what a reflection does), and C, on the mirror, is its own image. So the triangle’s three corners, and its sides, land on the triangle.',
  }, async (ctx) => {
    tints(ctx, [...CM_T]);
    ctx.say();
    const ends = CH8.figure(ctx.scene, { id: 'ab-ends', paths: [], points: { A: { p: isoP.A(), name: '' }, B: { p: isoP.B(), name: '' } } }, { z: 22 });
    const sw = (S.swap = ends.image(CH8.reflector(ISO.lines.cm), { color: K.gold, dotColor: K.gold, names: false, id: 'ab-swap' }));
    sw.dots.forEach((d) => { d.r = 6; });
    await ctx.play(sw.arrive({ runTime: 1.6 }));
    await ctx.play(Indicate(S.tri.dots.filter((d) => d.ptId === 'C'), { scale: 2.2, runTime: 0.8 }));
    S.fold = S.tri.image(CH8.reflector(ISO.lines.cm), { color: K.gold, names: false, id: 'iso-fold-2' });
    await ctx.play(S.fold.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup([S.fold.flash(), S.tri.flash()]));
  });

  const ID_DONE = 'Every isosceles triangle has a line of symmetry: from the corner between its equal sides to the midpoint of the base.';
  const ID_DONE_T = 'Isosceles: always a line of symmetry.';
  beat('isosceles-drag', {
    learn: 'Drag the white dots at C and at B. The triangle stays isosceles, CA = CB, and its reflection through CM keeps landing on it.',
    teach: 'Drag the white dots at C and at B.',
    ask: 'As C and B move, does the triangle keep its line of symmetry?',
    answer: 'Yes. However C and B move, CA = CB, CM stays the perpendicular bisector of AB, and the gold reflection through CM lands exactly on the triangle.',
  }, async (ctx) => {
    tints(ctx, [...CM_T]);
    ctx.say();
    const old = [...S.swap.mobs, ...S.mTicks.flatMap((k) => k.mobs), ...arcMobs(S.sq)];
    S.swap = null; S.mTicks = null; S.sq = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, ISO.dragBox, tagIns(ctx, 2), 0.8)]));
    const st = ctx.store;
    st.moved = st.moved || { C: false, B: false };
    const count = () => (st.moved.C ? 1 : 0) + (st.moved.B ? 1 : 0);
    const r2 = (v) => v.toFixed(2);
    const ca = () => r2(FIG.dist(isoP.C(), isoP.A())), cb = () => r2(FIG.dist(isoP.C(), isoP.B()));
    const readout = () => `CA = ${ca()}   CB = ${cb()}`;
    S.read = tag(ctx, readout(), K.teal, 0);
    S.read.addUpdater((m) => m.setContent(readout()));
    S.counter = tag(ctx, `moved: ${count()} of 2`, K.muted, 1);
    await ctx.play(AnimGroup([Write(S.read, { runTime: 0.4 }), Write(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, ID_DONE, ID_DONE_T); return; }
    const done = () => { S.counter.setContent(`moved: ${count()} of 2`); if (count() === 2) say(ctx, ID_DONE, ID_DONE_T); };
    const snap = (v) => FIG.r3(Math.round(v * 10) / 10);
    const wc = W.dragPoint(ctx.scene, isoP.C(), { bounds: [0, ISO.cRange[0], 0, ISO.cRange[1]], label: 'The white dot at C: drag it up or down' });
    const wb = W.dragPoint(ctx.scene, isoP.B(), { bounds: [ISO.bRange[0], ISO.B[1], ISO.bRange[1], ISO.B[1]], label: 'The white dot at B: drag it along the base' });
    wc.on((v) => {
      S.iso.c = snap(v[1]);
      if (!st.moved.C && Math.abs(S.iso.c - ISO.C[1]) >= 0.3) { st.moved.C = true; done(); }
      ctx.poke();
    });
    wb.on((v) => {
      S.iso.bx = snap(v[0]);
      if (!st.moved.B && Math.abs(S.iso.bx - ISO.B[0]) >= 0.3) { st.moved.B = true; done(); }
      ctx.poke();
    });
    S.drags = [wc, wb];
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== the segment
  const SG_SAY = {
    two: 'Yes, two: its perpendicular bisector, and the line AB itself, where every point is its own image.',
    one: 'The perpendicular bisector, yes. But also the line through A and B: on the mirror, every point is its own image.',
    inf: 'Only two lines work. A slanted line through the midpoint swings the segment off itself.',
  };
  beat('segment', {
    learn: 'Segment AB, with three lines through its midpoint. How many lines of symmetry does AB have in its plane? Tap a box.',
    teach: 'Tap how many lines AB has.',
    ask: 'How many lines of symmetry does a segment have, among the lines in its plane?',
    answer: 'Two: its perpendicular bisector (A and B swap) and the line that contains it (every point of the segment is its own image). A slanted line through the midpoint swings the segment off itself.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, SEG.box);
    const s = (S.seg = CH8.figure(ctx.scene, { id: 'seg', paths: [{ pts: ['A', 'B'] }], points: { A: { p: SEG.A, nameDeg: 235 }, B: { p: SEG.B, nameDeg: -55 } } }, { size: nm(ctx), z: 6, width: 2.5 }));
    await ctx.play(s.show({ runTime: 0.8 }));
    S.segMid = new Dot(SEG.O, { r: 3.5, style: { fill: K.white, stroke: 'none' }, z: 8 });
    S.lines = Object.fromEntries(Object.entries(SEG.lines).map(([id, l]) => [id, lineOf(ctx, l, SEG.clip)]));
    await ctx.play(AnimGroup([FadeIn(S.segMid, { runTime: 0.4 }), LaggedStart(Object.values(S.lines).map((m) => m.show({ runTime: 0.7 })), { lagRatio: 0.3 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'inf', text: 'Infinitely many' }]);
    await ctx.play(frame(ctx, SEG.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'two' });
    say(ctx, SG_SAY[g] || SG_SAY.two, 'Two: the bisector and line AB.');
    await ctx.play(w.reveal('two'));
    S.opts = since(ctx, before);
    // fold over each line: the bisector and the line AB land it on itself (lavender); the slanted line does not
    S.copies = [];
    for (const id of ['perp', 'along', 'slant']) {
      const c = s.image(CH8.reflector(SEG.lines[id]), { color: K.gold, names: false, id: `seg-${id}`, z: 7 });
      c.set({ width: 4 });
      await ctx.play(c.arrive({ runTime: 1.2 }));
      if (id === 'slant') {
        await ctx.play(Indicate(c.paths, { scale: 1.05, runTime: 0.6 }));
        await ctx.play(c.hide({ runTime: 0.4 }));
      } else {
        S.lines[id].set({ color: K.lav, width: 2.5 });
        await ctx.play(AnimGroup([c.flash(), S.lines[id].flash()]));
        await ctx.play(c.hide({ runTime: 0.4 }));
      }
    }
  });

  // ================================================================== the equilateral triangle
  beat('equilateral', {
    learn: 'An equilateral triangle is isosceles three ways, so it has three lines of symmetry, each from a corner to the midpoint of the opposite side.',
    teach: 'Equilateral triangle: three lines.',
    ask: 'How many lines of symmetry does an equilateral triangle have, and where are they?',
    answer: 'Three. Each pair of its equal sides makes it isosceles with a line of symmetry through the corner between them and the midpoint of the opposite side.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, EQ.box);
    const t = (S.eq = CH8.figure(ctx.scene, { id: 'eq', paths: [{ pts: ['P', 'Q', 'R'], closed: true }], points: { P: { p: EQ.P[0], name: '' }, Q: { p: EQ.P[1], name: '' }, R: { p: EQ.P[2], name: '' } } }, { z: 6 }));
    // each tick a little off its side's midpoint, where a lavender line will cross the side along the tick
    const ticks = [0, 1, 2].map((i) => CH5.ticks(ctx.scene, EQ.P[i], EQ.P[(i + 1) % 3], 1, { at: 0.36, len: ctx.narrow ? 8 : 10, z: 9 }));
    await ctx.play(t.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup(ticks.map((k) => k.show())));
    S.eqLines = [];
    for (const l of EQ.lines) {
      const m = lineOf(ctx, l, EQ.clip, { color: K.lav, width: 2.5 });
      S.eqLines.push(m);
      await ctx.play(m.show({ runTime: 0.6 }));
      const c = t.image(CH8.reflector(l), { color: K.gold, names: false, id: 'eq-fold', z: 7 });
      await ctx.play(c.arrive({ runTime: 1.2 }));
      await ctx.play(AnimGroup([c.flash(), t.flash()]));
      await ctx.play(c.hide({ runTime: 0.3 }));
    }
  });

  // ================================================================== the parallelogram
  // S.par.B: the live corner B; D is opposite it through O, A and C stay
  const parP = { A: () => PAR.A, B: () => S.par.B, C: () => PAR.C, D: () => [-S.par.B[0], -S.par.B[1]] };
  const parFig = (ctx) => CH8.figure(ctx.scene, { id: 'par', paths: [{ pts: ['A', 'B', 'C', 'D'], closed: true }],
    points: { A: { p: parP.A, nameDeg: 255 }, B: { p: parP.B }, C: { p: parP.C, nameDeg: 75 }, D: { p: parP.D } } }, { size: nm(ctx), z: 6 });
  const PG_SAY = {
    none: 'Right: no fold lands this parallelogram on itself. A rectangle or a rhombus would have lines; this one has none.',
    diag: 'Folded over AC, B lands far from D: the sides next to A are not equal. No line works for this parallelogram.',
    mid: 'Folded over that line, the slanted sides lean the wrong way. No line works for this parallelogram.',
  };
  beat('parallelogram', {
    learn: 'Now parallelogram ABCD. Does it have a line of symmetry, and if so, which one? Tap a box below.',
    teach: 'Tap a box under ABCD: line or none?',
    ask: 'Which line, if any, is a line of symmetry for parallelogram ABCD?',
    answer: 'None. Folded over a diagonal such as AC, B lands far from D (AB and AD are not equal); folded over the line through the midpoints of AB and CD, the slanted sides lean the wrong way.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.par = { B: PAR.B.slice() };
    frameNow(ctx, PAR.box);
    const p = (S.pg = parFig(ctx));
    await ctx.play(p.show({ runTime: 1 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'diag', text: 'A diagonal, such as AC' }, { id: 'mid', text: 'Line through the midpoints of AB and CD' }, { id: 'none', text: 'No line at all' }]);
    await ctx.play(frame(ctx, PAR.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    say(ctx, PG_SAY[g] || PG_SAY.none, 'No line of symmetry.');
    await ctx.play(w.reveal('none'));
    S.opts = since(ctx, before);
    S.tries = [];
    for (const l of [[PAR.A, PAR.C], [PAR.midAB, PAR.midCD]]) {
      const m = lineOf(ctx, l, PAR.clip, { dash: '6 5', width: 1.5 });
      S.tries.push(m);
      await ctx.play(m.show({ runTime: 0.5 }));
      const c = p.image(CH8.reflector(l), { color: K.gold, names: false, id: 'par-try', z: 7 });
      await ctx.play(c.arrive({ runTime: 1.3 }));
      await ctx.play(Indicate(c.paths, { scale: 1.05, runTime: 0.6 }));
      await ctx.play(c.hide({ runTime: 0.4 }));
    }
  });

  const CG_SAY = {
    right: 'Yes, O, where the diagonals cross. By the Parallelogram Diagonals Property, each diagonal is cut in half there.',
    other: 'The point is O, where the diagonals cross: by the Parallelogram Diagonals Property, each diagonal is cut in half there.',
  };
  beat('center-guess', {
    learn: 'Still, the parallelogram does land on itself another way: by a turn about one point. Tap where you think that point is.',
    teach: 'Tap where the turning point is.',
    ask: 'The parallelogram lands on itself after a turn about one point. Where is that point?',
    answer: 'At O, where the diagonals cross. By the Parallelogram Diagonals Property the diagonals bisect each other, so O is the midpoint of both.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...(S.opts || []), ...S.tries.flatMap((m) => m.mobs)], 0.4), frame(ctx, PAR.box, {}, 0.6)]));
    S.opts = null; S.tries = null;
    const g = (S.guess = CH8.pointGuess(ctx.scene, { id: 'center', bounds: PAR.bounds, label: 'The parallelogram: tap where the turning point is' }));
    await ctx.ask(g, { default: PAR.O });
    const kind = g.judge(PAR.O, PAR.tol) === 'right' ? 'right' : 'other';
    say(ctx, CG_SAY[kind], 'O, where the diagonals cross.');
    S.diags = [dashed(parP.A, parP.C, { z: 4 }), dashed(parP.B, parP.D, { z: 4 })];
    await ctx.play(LaggedStart(S.diags.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
    await ctx.play(g.reveal(PAR.O, { tol: PAR.tol, name: 'O', nameDeg: 100 }));
    const tl = ctx.narrow ? 8 : 10;
    S.dTicks = [CH5.ticks(ctx.scene, parP.A, PAR.O, 1, { len: tl, z: 9 }), CH5.ticks(ctx.scene, PAR.O, parP.C, 1, { len: tl, z: 9 }),
      CH5.ticks(ctx.scene, parP.B, PAR.O, 2, { len: tl, z: 9 }), CH5.ticks(ctx.scene, PAR.O, parP.D, 2, { len: tl, z: 9 })];
    await ctx.play(AnimGroup(S.dTicks.map((k) => k.show())));
  });

  beat('half-turn', {
    learn: 'Turn it 180° about O. O is the midpoint of BD, so D lands on B, and likewise A on C. The parallelogram coincides with itself.',
    teach: 'A half-turn about O: it coincides.',
    ask: 'What happens when the parallelogram is turned 180° about O?',
    answer: 'Each corner lands on the opposite corner (D on B, B on D, A on C, C on A), because O is the midpoint of both diagonals. So the parallelogram coincides with its rotation image.',
  }, async (ctx) => {
    tints(ctx, PINK_DEG(180));
    ctx.say();
    const g = S.guess;
    if (g) g.lock();
    S.O = point(ctx, PAR.O, 'O', 100, { gap: 14 });
    await ctx.play(AnimGroup([fadeAll(g ? g.mobs : [], 0.4), S.O.show(0.4)]));
    S.guess = null;
    S.rot = { d: 0 };
    const img = (S.turned = S.pg.image(CH8.turner(PAR.O, () => S.rot.d), { color: K.pink, names: false, id: 'par-turn', z: 7 }));
    S.arc = turnArc(ctx, PAR.O, 0, () => S.rot.d, { label: '' });
    await ctx.play(img.arrive({ how: 'fade', runTime: 0.4 }));
    await ctx.play(AnimGroup([tween(S.rot, { d: 180 }, 2), S.arc.show({ runTime: 0.4 })]));
    await ctx.play(Indicate(S.pg.dots.filter((d) => d.ptId === 'B' || d.ptId === 'D'), { scale: 2, runTime: 0.8 }));
    await ctx.play(AnimGroup([img.flash(), S.pg.flash()]));
  });

  beat('rotation-symmetry', {
    learn: 'That is *rotation symmetry*, and O is the *center* of the symmetry. A full turn doesn’t count: every figure lands on itself after one.',
    teach: 'Rotation symmetry and its center.',
    ask: 'What does it mean for a figure to have rotation symmetry?',
    answer: 'Some turn about a point, short of a full turn, lands the figure exactly on itself: it coincides with its rotation image. The point is the center of the symmetry.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Rotation symmetry', text: 'A figure has *rotation symmetry* about a point if some turn about that point, short of a full turn, lands it exactly on itself.' }));
    await ctx.play(frame(ctx, PAR.box, card.inset(), 0.8));
    await ctx.play(card.show());
  });

  const PD_DONE = 'Every parallelogram has rotation symmetry: a half-turn about the point where its diagonals cross.';
  beat('parallelogram-drag', {
    learn: 'Drag the white dot at B to reshape the parallelogram; D moves opposite it. Its half-turn copy about O keeps landing on it.',
    teach: 'Drag the white dot at B.',
    ask: 'As the parallelogram changes shape, does its half-turn copy still land on it?',
    answer: 'Yes. However B moves, the diagonals still cut each other in half at O, so turning 180° about O carries each corner onto the opposite one: every parallelogram has rotation symmetry.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, PAR.box, tagIns(ctx, 1), 0.8)]));
    S.card = null;
    const st = ctx.store;
    st.moved = st.moved || false;
    S.counter = tag(ctx, `moved: ${st.moved ? 1 : 0} of 1`, K.muted, 0);
    await ctx.play(Write(S.counter, { runTime: 0.4 }));
    if (ctx.rebuilding) { S.counter.setContent('moved: 1 of 1'); say(ctx, PD_DONE, 'Every parallelogram: a half-turn.'); return; }
    const snap = (v) => FIG.r3(Math.round(v * 10) / 10);
    const wb = W.dragPoint(ctx.scene, S.par.B.slice(), { bounds: PAR.bBox, label: 'The white dot at B: drag it to reshape the parallelogram' });
    wb.on((v) => {
      S.par.B = [snap(v[0]), snap(v[1])];
      if (!st.moved && FIG.dist(S.par.B, PAR.B) >= 1) {
        st.moved = true;
        S.counter.setContent('moved: 1 of 1');
        say(ctx, PD_DONE, 'Every parallelogram: a half-turn.');
      }
      ctx.poke();
    });
    S.drags = [wb];
    await ctx.explore({ done: () => st.moved });
    wb.lock();
    await leave(ctx);
  });

  // ================================================================== the regular pentagon
  const pentFig = (ctx) => CH8.figure(ctx.scene, { id: 'pent', paths: [{ pts: PENT.P, closed: true }], points: {} }, { z: 6 });
  const PT_SAY = {
    a72: 'Yes, 72°: the five corners are spread evenly around O, so five equal turns of 72° make the full 360°.',
    a90: 'A quarter-turn suits a square, with four corners. Five equal turns make a full 360°, so each is 360° ÷ 5 = 72°.',
    a108: 'A 108° turn carries each corner past the next one, as the yellow copy shows. Five equal turns make 360°, so each is 360° ÷ 5 = 72°.',
  };
  const PT_DEG = { a72: 72, a90: 90, a108: 108 };
  beat('pentagon-turn', {
    learn: 'A *regular* pentagon has five equal sides and five equal angles. What is the smallest turn about its center O that lands it on itself? Tap a box.',
    teach: 'Tap the box with the smallest turn.',
    ask: 'A regular pentagon is turned about its center O. What is the smallest turn that lands it on itself?',
    answer: '72°. Its five corners are spread evenly around O, so a full turn splits into five equal turns: 360° ÷ 5 = 72°.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, PINK_DEG(72));
    ctx.say();
    frameNow(ctx, PENT.box);
    const p = (S.pent = pentFig(ctx));
    S.O = point(ctx, PENT.O, 'O', 270, { gap: 14 });
    await ctx.play(p.show({ runTime: 1 }));
    await ctx.play(S.O.show());
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'a72', text: '72°' }, { id: 'a90', text: '90°' }, { id: 'a108', text: '108°' }]);
    await ctx.play(frame(ctx, PENT.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a72' });
    say(ctx, PT_SAY[g] || PT_SAY.a72, 'The smallest turn is 72°.');
    await ctx.play(w.reveal('a72'));
    S.opts = since(ctx, before);
    if (g === 'a90' || g === 'a108') {
      const y = p.image(CH8.turner(PENT.O, PT_DEG[g]), { color: K.guess, names: false, id: 'pent-try', z: 7 });
      await ctx.play(y.arrive({ runTime: 1.4 }));
      await ctx.play(Indicate(y.paths, { scale: 1.05, runTime: 0.6 }));
      await ctx.play(y.hide({ runTime: 0.4 }));
    }
    S.rot = { d: 0 };
    const img = (S.turned = p.image(CH8.turner(PENT.O, () => S.rot.d), { color: K.pink, names: false, id: 'pent-turn', z: 7 }));
    S.arc = turnArc(ctx, PENT.O, 90, () => S.rot.d);
    await ctx.play(img.arrive({ how: 'fade', runTime: 0.4 }));
    await ctx.play(AnimGroup([tween(S.rot, { d: 72 }, 1.4), S.arc.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([img.flash(), p.flash()]));
  });

  beat('pentagon', {
    learn: 'Two such turns, 144°, land it on itself too, and so do 72° and 144° the other way: four turns short of a full one.',
    teach: 'Turns of 72° and 144°, either way.',
    ask: 'Which turns about O, short of a full turn, land the regular pentagon on itself?',
    answer: '72° and 144° counterclockwise, and 72° and 144° clockwise (the same as 288° and 216° counterclockwise): every multiple of 72° short of 360°.',
  }, async (ctx) => {
    tints(ctx, PINK_DEG(72, 144));
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts || [], 0.4), frame(ctx, PENT.box, {}, 0.6)]));
    S.opts = null;
    await ctx.play(tween(S.rot, { d: 144 }, 1.4));
    await ctx.play(AnimGroup([S.turned.flash(), S.pent.flash()]));
    await ctx.play(fadeAll([...S.turned.mobs, ...arcMobs(S.arc)], 0.4));
    S.rot2 = { d: 0 };
    const img = (S.turned = S.pent.image(CH8.turner(PENT.O, () => S.rot2.d), { color: K.pink, names: false, id: 'pent-turn-2', z: 7 }));
    S.arc = turnArc(ctx, PENT.O, 90, () => S.rot2.d, { cw: true, label: (m) => degTex(m) });
    await ctx.play(img.arrive({ how: 'fade', runTime: 0.3 }));
    await ctx.play(AnimGroup([tween(S.rot2, { d: -72 }, 1.4), S.arc.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([img.flash(), S.pent.flash()]));
    await ctx.play(tween(S.rot2, { d: -144 }, 1.4));
    await ctx.play(AnimGroup([img.flash(), S.pent.flash()]));
  });

  // ================================================================== letters
  const LT = (ctx, which) => (ctx.narrow ? LETTERS[which].narrow : LETTERS[which].wide);
  const letterFig = (ctx, ch, c) => CH8.figure(ctx.scene, FIG.letterSpec(`letter-${ch}`, ch, c), { width: ctx.narrow ? 2.5 : 3, z: 6 });
  // a letter's own move: a lavender line and a gold fold, or a white center and a pink half-turn; returns the parts and the anim
  function letterMove(ctx, f, ch, c, rt = 1.2, hx = ctx.narrow ? 1 : 1.15) {
    const mv = FIG.letterMove(ch, c);
    if (mv.kind === 'turn') {
      const dot = new Dot(c, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 9 });
      const img = f.image(CH8.turner(c, 180), { color: K.pink, names: false, id: `${f.id}-turn`, z: 7 });
      return { mobs: () => [dot, ...img.mobs], img, anim: Succession([FadeIn(dot, { runTime: 0.3 }), img.arrive({ runTime: rt }), img.flash()]) };
    }
    const clip = mv.kind === 'vert' ? [c[0] - 1, c[1] - 1.55, c[0] + 1, c[1] + 1.55] : [c[0] - hx, c[1] - 1, c[0] + hx, c[1] + 1];
    const ln = lineOf(ctx, mv.line, clip, { color: K.lav, width: 2.5 });
    const img = f.image(CH8.reflector(mv.line), { color: K.gold, names: false, id: `${f.id}-fold`, z: 7 });
    return { mobs: () => [...ln.mobs, ...img.mobs], img, anim: Succession([ln.show({ runTime: 0.4 }), img.arrive({ runTime: rt }), img.flash()]) };
  }
  beat('letters', {
    learn: 'Letters too. A folds over a vertical line, B over a horizontal line, and Z has rotation symmetry: a half-turn about its middle.',
    teach: 'A: vertical. B: horizontal. Z: turn.',
    ask: 'What symmetry do the block capitals A, B and Z have?',
    answer: 'The line of symmetry of A is vertical and that of B horizontal; Z has rotation symmetry: it coincides with itself after a half-turn about its middle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = LT(ctx, 'abz');
    frameNow(ctx, L.box);
    const figs = ['A', 'B', 'Z'].map((ch, i) => letterFig(ctx, ch, [L.xs[i], 0]));
    await ctx.play(LaggedStart(figs.map((f) => f.show({ runTime: 0.8 })), { lagRatio: 0.3 }));
    S.letters = figs;
    S.moves = [];
    for (let i = 0; i < 3; i++) {
      const m = letterMove(ctx, figs[i], ['A', 'B', 'Z'][i], [L.xs[i], 0]);
      S.moves.push(m);
      await ctx.play(m.anim);
    }
  });

  const LS_KEY = { M: 'vert', U: 'vert', E: 'horiz', D: 'horiz', N: 'turn', S: 'turn' };
  const LS_SAY = {
    right: 'Right. M and U fold left to right, E and D fold top to bottom, and N and S coincide after a half-turn.',
    nVert: 'Fold N left to right and its slant goes the wrong way. Turn it upside down, though, and it is N again.',
    sLine: 'S fails both folds, but turned upside down it is still S: a half-turn.',
  };
  const lsOther = (ch) => `Look again at ${ch}: only one of the three moves (a left-right fold, a top-bottom fold, a half-turn) lands it on itself.`;
  const lsKind = (d) => {
    if (!d) return LS_SAY.right;
    if (d.N === 'vert') return LS_SAY.nVert;
    if (d.S && d.S !== 'turn') return LS_SAY.sLine;
    for (const ch of LETTERS.sort.ids) if (d[ch] !== LS_KEY[ch]) return lsOther(ch);
    return LS_SAY.right;
  };
  beat('letters-sort', {
    learn: 'Six more block capitals. Drag each letter card below into the box that names its symmetry.',
    teach: 'Drag each letter card into a box.',
    ask: 'Sort M, U, E, D, N and S by their symmetry: a vertical line, a horizontal line, or a half-turn.',
    answer: 'M and U have a vertical line of symmetry, E and D a horizontal one, and N and S have rotation symmetry (a half-turn).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = LT(ctx, 'sort');
    frameNow(ctx, L.box);
    const figs = LETTERS.sort.ids.map((ch, i) => letterFig(ctx, ch, L.at[i]));
    S.letters = figs;
    await ctx.play(LaggedStart(figs.map((f) => f.show({ runTime: 0.7 })), { lagRatio: 0.2 }));
    const before = new Set(ctx.scene.mobs);
    const w = W.sorter(ctx.scene, LETTERS.sort.ids.map((ch) => ({ id: ch, text: ch })),
      [{ id: 'vert', text: 'Vertical line' }, { id: 'horiz', text: 'Horizontal line' }, { id: 'turn', text: 'Half-turn' }], { size: ctx.narrow ? 14 : 16 });
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, LS_KEY) });
    say(ctx, lsKind(d), 'MU vertical, ED horizontal, NS turn.');
    await ctx.play(w.reveal(LS_KEY));
    S.opts = since(ctx, before);
    S.moves = LETTERS.sort.ids.map((ch, i) => letterMove(ctx, figs[i], ch, L.at[i], 1, 1));
    await ctx.play(LaggedStart(S.moves.map((m) => m.anim), { lagRatio: 0.35 }));
  });

  // ================================================================== the kaleidoscope
  const kalPattern = (ctx) => {
    // the monkey and its five images as one figure (for tracings that fold or turn the whole pattern)
    const art = KAL.art;
    const paths = [...art, ...KAL.images.flatMap((im) => art.map((p) => ({ pts: im.T(p.pts), closed: p.closed })))];
    return CH8.figure(ctx.scene, { id: 'kal-all', paths, points: {} }, { z: 6, width: lw(ctx) });
  };
  beat('kaleidoscope', {
    learn: 'A kaleidoscope is a toy tube with two mirrors inside, meeting at 60°. A toy monkey’s face set between them shows up six times.',
    teach: 'A kaleidoscope: two mirrors at 60°.',
    ask: 'What does a kaleidoscope with two mirrors at 60° show?',
    answer: 'The object between the mirrors and five images of it, six copies spaced evenly around the point where the mirrors meet: images of images, as with the barber’s two mirrors.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, KAL.box);
    const O = KAL.O;
    S.rays = [seg(O, FIG.polar(O, KAL.len, 0), { stroke: K.lav, width: 3, z: 3 }), seg(O, FIG.polar(O, KAL.len, 60), { stroke: K.peri, width: 3, z: 3 })];
    S.ang = AN.arc(ctx.scene, O, FIG.polar(O, 1, 0), FIG.polar(O, 1, 60), { dir: 'ccw', rpx: ctx.narrow ? 18 : 28, labelGap: ctx.narrow ? 8 : 10, color: K.white, width: 1.5, label: '60^{\\circ}', labelColor: K.white, size: ctx.narrow ? 12 : 15, z: 9 });
    await ctx.play(LaggedStart(S.rays.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
    await ctx.play(S.ang.show());
    const mk = (S.monkey = CH8.figure(ctx.scene, FIG.monkeySpec('monkey'), { z: 6, width: lw(ctx) }));
    await ctx.play(mk.show({ runTime: 1.2, lag: 0.05 }));
    S.images = KAL.images.map((im, i) => mk.image(im.T, { color: im.flip ? K.gold : K.pink, names: false, id: `monkey-${i}`, width: lw(ctx) }));
    for (const im of S.images) await ctx.play(im.arrive({ runTime: 0.9 }));
  });

  const KL_SAY = {
    three: 'Yes, three, each between two faces. A line through a face fails: folded over it, the face’s tufted ear lands on a bare ear.',
    six: 'Lines through the faces fail: each face’s tufted ear would land on a bare ear. The three lines between faces run right through the center.',
    two: 'The two mirrors’ lines, yes, and one more: the line between two faces at the upper left works too. Three in all.',
  };
  beat('kaleidoscope-lines', {
    learn: 'Look at the whole pattern of six faces. How many lines of symmetry can you find in it? Tap a box below.',
    teach: 'Tap the box with the number of lines.',
    ask: 'How many lines of symmetry does the pattern of six monkey faces have?',
    answer: 'Three, all through the center and each between two faces: the lines of the two mirrors and the line at 120°. A line through a face fails: folded over it, the face’s tufted ear lands on its bare ear.',
  }, async (ctx) => {
    ctx.say();
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'two', text: '2' }, { id: 'three', text: '3' }, { id: 'six', text: '6' }]);
    await ctx.play(frame(ctx, KAL.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'three' });
    say(ctx, KL_SAY[g] || KL_SAY.three, 'Three lines of symmetry.');
    await ctx.play(w.reveal('three'));
    S.opts = since(ctx, before);
    S.pat = kalPattern(ctx);
    // first a line through a face: folded over it, every face's tufted ear lands on a bare ear
    const thru = [KAL.O, FIG.polar(KAL.O, 1, KAL.h)];
    const cand = lineOf(ctx, thru, KAL.clip, { dash: '6 5', width: 1.5, z: 2 });
    await ctx.play(cand.show({ runTime: 0.5 }));
    const miss = S.pat.image(CH8.reflector(thru), { look: 'tracing', color: K.muted, names: false, id: 'kal-miss', z: 8 });
    await ctx.play(miss.arrive({ runTime: 1.2 }));
    await ctx.play(Indicate(miss.paths.filter((_, i) => KAL.tuft.includes(i % KAL.art.length)), { scale: 1.6, runTime: 0.9 }));
    await ctx.play(AnimGroup([miss.hide({ runTime: 0.3 }), fadeAll(cand.mobs, 0.3)]));
    S.kLines = [];
    for (const l of KAL.lines) {
      const m = lineOf(ctx, l, KAL.clip, { color: K.lav, width: 2.5, z: 2 });
      S.kLines.push(m);
      await ctx.play(m.show({ runTime: 0.5 }));
      const t = S.pat.image(CH8.reflector(l), { look: 'tracing', color: K.muted, names: false, id: 'kal-fold', z: 8 });
      await ctx.play(t.arrive({ runTime: 1.2 }));
      await ctx.play(t.hide({ runTime: 0.3 }));
    }
  });

  beat('kaleidoscope-why', {
    learn: 'The pattern has rotation symmetry too: a turn of 120° about the center. Two reflections in mirrors 60° apart make a turn of twice that.',
    teach: 'Also a 120° turn: twice 60°.',
    ask: 'Does the pattern have rotation symmetry, and why that angle?',
    answer: 'Yes: a turn of 120° about the center lands it on itself. Reflecting through one mirror and then the other is a rotation through twice the angle between them, 2 × 60° = 120°.',
  }, async (ctx) => {
    tints(ctx, PINK_DEG(120));
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts || [], 0.4), frame(ctx, KAL.box, tagIns(ctx, 1), 0.6)]));
    S.opts = null;
    S.rot = { d: 0 };
    const t = (S.turned = S.pat.image(CH8.turner(KAL.O, () => S.rot.d), { look: 'tracing', color: K.pink, names: false, id: 'kal-turn', z: 8 }));
    S.arc = turnArc(ctx, KAL.O, 30, () => S.rot.d, { label: '', arc: { rpx: ctx.narrow ? 20 : 24 } });
    await ctx.play(t.arrive({ how: 'fade', runTime: 0.4 }));
    await ctx.play(AnimGroup([tween(S.rot, { d: 120 }, 2), S.arc.show({ runTime: 0.4 })]));
    await ctx.play(t.flash());
    S.eqn = turnEqn(ctx, '2 \\times 60^{\\circ}', 120);
    await ctx.play(Write(S.eqn, { runTime: 0.6 }));
  });

  // ================================================================== your turn: a triangle with rotation symmetry?
  const ytL = (ctx) => (ctx.narrow ? YT.narrow : YT.wide);
  const YT_SAY = {
    equi: 'Yes: an equilateral triangle coincides with itself after a turn of 120° about its center.',
    iso: 'An isosceles triangle has a line of symmetry, but no turn short of a full circle lands it on itself, unless it is equilateral.',
    never: 'Turn an equilateral triangle 120° about its center: each corner lands on the next one, and it coincides.',
  };
  beat('your-turn', {
    learn: 'Your turn. Three triangles: scalene, isosceles, equilateral. Can a triangle have rotation symmetry? Tap a box below.',
    teach: 'Your turn: tap a box below the triangles.',
    ask: 'Can a triangle have rotation symmetry?',
    answer: 'Yes, an equilateral one: it coincides with itself after a turn of 120° about its center. An isosceles triangle that is not equilateral has a line of symmetry but no rotation symmetry; a scalene triangle has neither.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, PINK_DEG(120));
    ctx.say();
    const L = ytL(ctx);
    frameNow(ctx, L.box);
    S.yt = {};
    for (const id of YT.ids) {
      const P = YT.tri(id, L);
      const f = CH8.figure(ctx.scene, { id: `yt-${id}`, paths: [{ pts: P, closed: true }], points: {} }, { z: 6 });
      const c = L.at[id];
      const lab = words(ctx, YT.names[id], [c[0], c[1] + L.labelDy], K.muted);
      S.yt[id] = { f, lab, P, c: FIG.centroid(P) };
    }
    await ctx.play(LaggedStart(YT.ids.map((id) => AnimGroup([S.yt[id].f.show({ runTime: 0.7 }), Write(S.yt[id].lab, { runTime: 0.5 })])), { lagRatio: 0.35 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'never', text: 'No, never' }, { id: 'equi', text: 'Yes, an equilateral one' }, { id: 'iso', text: 'Yes, any isosceles one' }], { markWrong: true });
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equi' });
    say(ctx, YT_SAY[g] || YT_SAY.equi, 'Yes: equilateral, a 120° turn.');
    await ctx.play(w.reveal('equi'));
    S.opts = since(ctx, before);
    S.ytTurns = [];
    // the equilateral triangle turns 120° and lands; the isosceles one turns all the way round, a live pink arc showing
    // the angle, and misses at every angle until the full turn
    const dotAt = (c) => new Dot(c, { r: 3.5, style: { fill: K.white, stroke: 'none' }, z: 9 });
    const e = S.yt.equi, ed = dotAt(e.c);
    const eImg = e.f.image(CH8.turner(e.c, 120), { color: K.pink, names: false, id: 'yt-equi-turn', z: 7 });
    S.ytTurns.push(ed, eImg);
    await ctx.play(FadeIn(ed, { runTime: 0.3 }));
    await ctx.play(eImg.arrive({ runTime: 1.4 }));
    await ctx.play(AnimGroup([eImg.flash(), e.f.flash()]));
    const iy = S.yt.iso, idot = dotAt(iy.c);
    S.rot = { d: 0 };
    const iImg = iy.f.image(CH8.turner(iy.c, () => S.rot.d), { color: K.pink, names: false, id: 'yt-iso-turn', z: 7 });
    // the arc starts to the left, so its label ends on the right of the triangle, clear of its base and its name
    const iArc = turnArc(ctx, iy.c, 180, () => S.rot.d, { arc: { rpx: ctx.narrow ? 14 : 18, labelGap: ctx.narrow ? 18 : 16, right: false } });
    S.ytTurns.push(idot, iImg, ...arcMobs(iArc));
    await ctx.play(FadeIn(idot, { runTime: 0.3 }));
    await ctx.play(iImg.arrive({ how: 'fade', runTime: 0.4 }));
    await ctx.play(AnimGroup([tween(S.rot, { d: 359.9 }, 4), iArc.show({ runTime: 0.4 })]));
    await ctx.play(iImg.flash());
  });

  beat('your-turn-why', {
    learn: 'The equilateral triangle’s corners sit evenly around its center dot, a third of a turn apart: 360° ÷ 3 = 120°.',
    teach: 'Three equal turns of 120°.',
    ask: 'Why is the turn for an equilateral triangle 120°?',
    answer: 'Its three corners are equally far from its center and evenly spaced around it, so a full 360° splits into three equal turns of 120°, and each turn carries every corner onto the next one.',
  }, async (ctx) => {
    tints(ctx, PINK_DEG(120));
    ctx.say();
    const y = S.yt.equi;
    const old = [...(S.opts || []), ...flat(S.ytTurns.map((m) => (m.mobs ? m.mobs : m))), ...['scal', 'iso'].flatMap((id) => [...S.yt[id].f.mobs, S.yt[id].lab]), S.yt.equi.lab];
    S.opts = null; S.ytTurns = null;
    const zb = FIG.box(y.P, 1.1);
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, zb, tagIns(ctx, 1), 0.9)]));
    const c = y.c, R = FIG.dist(c, y.P[0]);
    S.cdot = new Dot(c, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 9 });
    S.corners = y.P.map((p) => new Dot(p, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 9 }));
    S.spokes = y.P.map((p) => dashed(c, p, { z: 3 }));
    await ctx.play(AnimGroup([FadeIn([S.cdot, ...S.corners], { runTime: 0.4 }), ...S.spokes.map((m) => Create(m, { runTime: 0.6 }))]));
    await ctx.play(Indicate(S.cdot, { scale: 2.2, runTime: 0.8 }));
    // a pink arc from each corner to the next, a third of the way around
    const h0 = y.P.map((p) => Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI);
    S.turnArcs = h0.map((h) => {
      const pts = Array.from({ length: 31 }, (_, k) => FIG.polar(c, R * 1.08, h + 6 + 108 * k / 30));
      return new PathMob(pts, { stroke: K.pink, width: 2.5, z: 5, cap: 'round' });
    });
    S.heads = h0.map((h) => W.chevron(FIG.polar(c, R * 1.08, h + 114), FIG.sub(FIG.polar(c, R * 1.08, h + 114), FIG.polar(c, R * 1.08, h + 112)), { stroke: K.pink, width: 2.5, z: 5, len: 9 }));
    await ctx.play(LaggedStart(S.turnArcs.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.3 }));
    await ctx.play(FadeIn(S.heads, { runTime: 0.3 }));
    S.eqn = turnEqn(ctx, '360^{\\circ} \\div 3', 120);
    await ctx.play(Write(S.eqn, { runTime: 0.6 }));
  });

  // ================================================================== resolve: the face
  beat('resolve', {
    learn: 'The face nearly, but not exactly, has reflection symmetry. Each composite has it exactly, which is why they look a bit unreal.',
    teach: 'Face: nearly. Composites: exactly.',
    ask: 'Is a face its own mirror image?',
    answer: 'Nearly, not exactly: folded along its middle line, a real face’s halves miss a little. Each composite face has reflection symmetry exactly, which is why they look a little unreal.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = FL(ctx);
    frameNow(ctx, L.box);
    const f = (S.face = realFace(ctx));
    const b = buildComposites(ctx, false);
    S.cl = b.cl; S.cr = b.cr;
    await ctx.play(AnimGroup([f.l.show({ runTime: 0.8 }), f.r.show({ runTime: 0.8 }), f.mid.show({ runTime: 0.6 }),
      S.cl.w.show({ runTime: 0.8 }), S.cr.w.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.cl.g.arrive({ how: 'fade', runTime: 0.5 }), S.cr.g.arrive({ how: 'fade', runTime: 0.5 })]));
    S.mids = [midLine(ctx, S.cl.c), midLine(ctx, S.cr.c)];
    await ctx.play(AnimGroup(S.mids.map((m) => m.show({ runTime: 0.6 }))));
    // the fold tests: the real face misses a little; both composites land exactly
    const ff = f.l.image(CH8.reflector(vline(L.f)), { look: 'tracing', color: K.muted, names: false, id: 'face-fold-2', z: 6 });
    await ctx.play(ff.arrive({ runTime: 1.6 }));
    await ctx.play(Indicate([...tagged(ff, ['brow', 'mouth']), ...tagged(f.r, ['brow', 'mouth'])], { scale: 1.15, runTime: 0.8 }));
    const folds = [S.cl, S.cr].map((c) => c.w.image(CH8.reflector(vline(c.c)), { look: 'tracing', color: K.muted, names: false, id: `${c.w.id}-fold`, z: 6 }));
    await ctx.play(AnimGroup(folds.map((t) => t.arrive({ runTime: 1.6 }))));
    await ctx.play(AnimGroup([S.cl.w.flash(), S.cl.g.flash(), S.cr.w.flash(), S.cr.g.flash()]));
  });

  // ================================================================== takeaway
  const KEEP = [
    '*Reflection symmetry*: a figure coincides with its reflection through a line, its line of symmetry. Test it with a fold.',
    '*Rotation symmetry*: a figure coincides with its image after a turn about a point, its center, short of a full turn.',
    'An isosceles triangle has a line of symmetry; every parallelogram lands on itself after a half-turn; a regular pentagon has turns of 72°.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a figure is symmetric when some reflection or rotation lands it exactly on itself. Fold it or turn it to test.',
    teach: 'Takeaway: two kinds of symmetry.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A figure has reflection symmetry when it coincides with its reflection through a line (a line of symmetry), and rotation symmetry when it coincides with its image after a turn about a point short of a full turn (the center). Fold or turn a tracing to test.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: a map
  beat('teaser', {
    learn: 'Next: a plan to redraw the United States as thirty-eight states of more even size. How do you measure how big each state is?',
    teach: 'Next: Polygonal Regions and Area.',
    ask: 'How could you measure how big a state is?',
    answer: 'By a number called its area. The next chapter defines area for figures built from triangles, polygonal regions, and finds it for squares, rectangles, triangles and more.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, MAP.box);
    const out = new PathMob(MAP.outline, { closed: true, stroke: K.white, width: lw(ctx), z: 4, join: 'round' });
    await ctx.play(Create(out, { runTime: 1.6 }));
    const inner = MAP.cuts.flatMap(([p, q]) => FIG.insideParts(p, q, MAP.outline)).map(([p, q]) => new PathMob([p, q], { stroke: K.muted, width: 1.5, z: 3 }));
    await ctx.play(LaggedStart(inner.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.15 }));
  });

  root.LESSON = {
    title: 'Symmetry', beats,
    tint: [['CA', K.teal, 'text'], ['CB', K.teal, 'text']],
  };
})(window);
