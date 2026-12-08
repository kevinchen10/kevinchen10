// "Reflections": the opening quote, then the beats, written for someone meeting the topic for the first time: every point,
// line and segment is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (woodcut) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (figures.js): the mirror ℓ lavender; every image gold, its name white; distances to the mirror and the equal
// lengths AB = A′B′, AR = AM, CW = C′W′ teal; the compass opening r pink; ∡1 = ∡2 periwinkle; ∡3 = ∡4 white double arcs;
// construction arcs, tracings and joining segments gray. The learner's guess is yellow and the truth blue; green and red
// only mean right and wrong. Captions take the colors of what they name on screen (tint), never more than three per caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K;
  const { WOOD, PLANE, CON, TWO, RAM, CLOCK, TEASER } = FIG;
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
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  // S.view remembers the region being framed, so a mirror can stop at its edges
  const frameNow = (ctx, region, i) => { S.view = region; return ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) }); };
  const frame = (ctx, region, i, runTime = 0.8) => { S.view = region; return ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime }); };
  // phones get tighter frames around the woodcut, the construction and the clocks (their wide boxes leave them tiny);
  // the woodcut's far edges may then run under the Back and Continue zones
  const woodBox = (ctx) => (ctx.narrow ? [-9.4, -1, 9.4, 8] : WOOD.box);
  const conBox = (ctx) => (ctx.narrow ? [-4.8, -3.4, 4.8, 4.6] : CON.box);
  // the mirror plane on a phone: P (−4) and P′ (4) stay inside, with less empty space above and below
  const planeBox = (ctx) => (ctx.narrow ? [-5, -3, 5, 3.4] : PLANE.box);
  const planeBounds = (ctx) => (ctx.narrow ? [-4.6, -2.8, 0, 2.8] : PLANE.bounds);
  const clockBox = (ctx) => (ctx.narrow ? [-5.8, -3.4, 5.8, 3.4] : CLOCK.box);
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // a mirror stays inside its figure's box (so it never runs behind the answer boxes) and inside the visible stage
  const within = (ctx, box) => () => {
    const v = CH8.viewBox(ctx.scene, 6 * (ctx.uiScale || 1)), f = S.view || box;
    return [Math.max(box[0], v[0], f[0]), Math.max(box[1], v[1], f[1]), Math.min(box[2], v[2], f[2]), Math.min(box[3], v[3], f[3])];
  };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 16 : 19);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a gray dashed segment joining a point to its image
  const join = (p, q, o = {}) => seg(p, q, Object.assign({ stroke: K.muted, width: 1.5, dash: '6 5', cap: 'butt', z: 3 }, o));
  const fill = (ps, o = {}) => {
    const m = new PathMob(ps.map(pt), Object.assign({ closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.white, fillOpacity: 0.1 } }, o));
    if (ps.some((p) => typeof p === 'function')) m.addUpdater((mm) => { mm.pts = ps.map(pt); });
    return m;
  };
  // one named point (a CH8 figure of a single point): white dot by default, name always white
  const point = (ctx, id, p, deg, o = {}) => CH8.figure(ctx.scene, { id: `pt-${id}-${o.tag || ''}`, paths: [], points: { X: { p, name: o.name ?? id, nameDeg: deg } } },
    { dotColor: o.color || K.white, size: o.size || nm(ctx), z: o.z ?? 12 });
  const showPts = (ps, rt = 0.5) => AnimGroup(ps.map((p) => p.show({ runTime: rt })));
  const dotsOf = (ps) => ps.flatMap((p) => p.dots);
  const ticks = (ctx, p, q, n, o = {}) => CH5.ticks(ctx.scene, p, q, n, Object.assign({ len: ctx.narrow ? 9 : 11 }, o));
  // a right-angle square at V between the directions toward P and toward Q
  const square = (ctx, V, P, Q, o = {}) => AN.arc(ctx.scene, V, P, Q, Object.assign({ right: true, rpx: ctx.narrow ? 9 : 11, color: K.white, width: 1.8, z: 13 }, o));
  const angle = (ctx, V, P, Q, color, o = {}) => AN.arc(ctx.scene, V, P, Q, Object.assign({
    dir: 'short', color, right: false, rpx: ctx.narrow ? 24 : 30, width: 2.5, fill: 0.15, z: 12, size: ctx.narrow ? 14 : 16, labelGap: ctx.narrow ? 6 : 8,
  }, o));
  const flashSeg = (p, q, color = K.white) => ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // a teal distance readout: a bar from p to q and its length, live
  // side: which way the readout steps aside (and below the point names) when the bar is too short to hold it, so two zero bars never stack
  function bar(ctx, p, q, color = K.teal, side = 0) {
    const line = seg(p, q, { stroke: color, width: 3, z: 6 });
    const lab = new Label('0', { at: () => { const a = pt(p), b = pt(q); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, size: ctx.narrow ? 14 : 16, color, z: 15 });
    lab.addUpdater((m, sc) => { const d = FIG.dist(pt(p), pt(q)), c = CH5.len(d, { dp: 1 }), k = sc.uiScale || 1, t = Math.max(0, Math.min(1, 1 - d / 0.8)); if (c !== m.content) m.setContent(c); m.dx = side * 12 * k * t; m.dy = (-14 * (1 - t) + 24 * t) * k; });
    return { line, lab, mobs: [line, lab], show: () => AnimGroup([Create(line, { runTime: 0.6 }), Write(lab, { runTime: 0.5 })]) };
  }
  // a segment with a live teal length label (CH5.seg), label hidden until set
  const lenSeg = (ctx, p, q, away, o = {}) => CH5.seg(ctx.scene, p, q, Object.assign({ color: K.white, label: '', dp: 1, labelColor: K.teal, side: 'auto', away, size: ctx.narrow ? 14 : 16, labelGap: 8, z: 8 }, o));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage
  const tagAt = (ctx) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + 16 * ctx.uiScale];
  const tagIns = (ctx) => ({ top: Math.ceil(30 * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted) => Text(s, { space: 'hud', at: tagAt(ctx), align: 'left', size: ctx.narrow ? 15 : 17, color, z: 30 });

  // ---------------------------------------------------------------- caption colors
  // The local tints in force are exactly those of the last call (the lesson's own list always stays).
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }
  // a name with a prime needs a plain-text pattern and a TeX one; a name without one is a single pattern for both (the
  // player keeps one entry per pattern, so two entries for the same name would leave only the last)
  const teal = (...names) => names.flatMap((n) => (n.includes('′') ? [[n, K.teal, 'text'], [n.replace(/′/g, "'"), K.teal, 'tex']] : [[n, K.teal]]));

  // ================================================================== the woodcut
  function woodcut(ctx) {
    const panel = new PathMob([[0, WOOD.panel[1]], [WOOD.panel[2], WOOD.panel[1]], [WOOD.panel[2], WOOD.panel[3]], [0, WOOD.panel[3]]],
      { closed: true, stroke: 'none', width: 0, z: -2, style: { fill: K.night, fillOpacity: 1 } });
    const night = new PathMob(FIG.nightHorizon, { stroke: K.white, width: 2, z: 0 });
    const birds = FIG.birds(ctx.narrow).map((b) => new PathMob(b, { stroke: K.white, width: 2, z: 2, join: 'round' }));
    const day = CH8.figure(ctx.scene, FIG.daySpec(), { width: ctx.narrow ? 1.6 : 2 });
    const mirror = CH8.mirror(ctx.scene, WOOD.line, { name: 'ℓ', clip: WOOD.clip, nameAt: 0.07, nameSide: 1, size: nm(ctx), z: 5 });
    return { panel, night, birds, day, mirror };
  }
  const lineOnly = (m) => Succession([Create(m.lineMob, { runTime: 0.9 }), AnimGroup(m.heads.map((h) => FadeIn(h, { runTime: 0.3 })))]);
  const windmillPaths = (fig) => fig.paths.slice(-5);
  // the named dots of the woodcut: C and W white, C′ and W′ gold
  function woodNames(ctx) {
    return {
      C: point(ctx, 'C', WOOD.C, 90), W: point(ctx, 'W', WOOD.W, 165),
      C1: point(ctx, 'C′', WOOD.C1, 90, { color: K.gold }), W1: point(ctx, 'W′', WOOD.W1, 15, { color: K.gold }),
    };
  }

  beat('woodcut', {
    learn: 'A famous woodcut, a print carved in wood: birds fly over two views of one countryside, by day and by night, each mirroring the other.',
    teach: 'A woodcut: two views of one countryside.',
    ask: 'What does the woodcut show, and how are its two halves related?',
    answer: 'Birds flying over two views of the same countryside, by day on the left and by night on the right. Each view is the mirror image of the other.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, woodBox(ctx));
    const wd = (S.wd = woodcut(ctx));
    await ctx.play(LaggedStart(wd.birds.map((b) => Create(b, { runTime: 0.8 })), { lagRatio: 0.2 }));
    await ctx.play(wd.day.show({ runTime: 1.8, lag: 0.04 }));
    await ctx.play(AnimGroup([FadeIn(wd.panel, { runTime: 0.8 }), Create(wd.night, { runTime: 0.8 })]));
    await ctx.play(lineOnly(wd.mirror));
  });

  // ================================================================== windmill: where is its twin?
  const WM_SAY = {
    right: 'Yes. The twin stands as far to the right of the middle line as the windmill stands to its left, and at the same height.',
    slid: 'That is where it lands if the view slides across. But it flips: what is far from the middle line on one side is far on the other.',
    height: 'A mirror keeps heights: the twin is level with the windmill, and as far from the middle line, on the other side.',
    other: 'The view flips over the middle line: the twin is level with the windmill and just as far from the line, on the other side.',
  };
  const wmKind = (g) => {
    if (!g || FIG.dist(g, WOOD.W1) <= WOOD.tol) return 'right';
    if (FIG.dist(g, WOOD.slid) <= 1.5) return 'slid';
    if (Math.abs(g[1] - WOOD.W1[1]) > 1) return 'height';
    return 'other';
  };
  beat('windmill', {
    learn: 'The windmill stands in the day view. Its twin is hidden in the dark. Tap the night view where you think the twin stands.',
    teach: 'Tap the windmill’s twin.',
    ask: 'The windmill is in the day view. Where does its twin stand in the night view?',
    answer: 'Level with it and just as far from the middle line, on the other side: the view is flipped over the line, not slid across.',
  }, async (ctx) => {
    ctx.say();
    const wd = S.wd;
    await ctx.play(AnimGroup(windmillPaths(wd.day).map((m) => Indicate(m, { scale: 1.25, runTime: 1 }))));
    const g = (S.guess = CH8.pointGuess(ctx.scene, { id: 'windmill', bounds: WOOD.bounds, label: 'The night view: tap where the windmill’s twin stands' }));
    const pick = await ctx.ask(g, { default: WOOD.W1 });
    say(ctx, WM_SAY[wmKind(pick)], 'The night view is the day view, flipped.');
    wd.img = wd.day.image(CH8.reflector(WOOD.line), { color: K.gold, names: false, id: 'night' });
    await ctx.play(wd.img.arrive({ runTime: 1.6 }));
    await ctx.play(g.reveal(WOOD.W1, { tol: WOOD.tol }));
  });

  // ================================================================== pairs: C and C′, W and W′
  beat('pairs', {
    learn: 'Every point of the day view has a partner in the night view. The steeple C goes with C′, read “C prime,” and the windmill W with W′.',
    teach: 'C goes with C′, W with W′.',
    ask: 'Which point of the night view goes with the steeple C, and how is its name read?',
    answer: 'The steeple of the night view, C′, read “C prime”; likewise the windmill W goes with W′.',
  }, async (ctx) => {
    ctx.say();
    if (S.guess) { S.guess.lock(); await ctx.play(fadeAll(S.guess.mobs, 0.4)); S.guess = null; }
    const P = (S.wn = woodNames(ctx));
    await ctx.play(showPts([P.C, P.W]));
    await ctx.play(showPts([P.C1, P.W1]));
    await ctx.play(Indicate(dotsOf([P.C, P.C1]), { scale: 1.8, runTime: 0.8 }));
    await ctx.play(Indicate(dotsOf([P.W, P.W1]), { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== mirror: stand a mirror on ℓ
  beat('mirror', {
    learn: 'Call the middle line ℓ. A mirror standing on ℓ, facing left, would show you C and W exactly where C′ and W′ are.',
    teach: 'A mirror on ℓ shows C and W at C′ and W′.',
    ask: 'If a mirror stood on line ℓ facing left, where would C and W seem to be?',
    answer: 'Exactly where C′ and W′ are: in the mirror, the day view looks like the night view.',
  }, async (ctx) => {
    ctx.say();
    const wd = S.wd;
    await ctx.play(Write(wd.mirror.nameMob, { runTime: 0.6 }));
    // the mirror, seen edge-on, its shiny side to the left; an eye on the left looks into it
    const glass = new PathMob([[-0.16, 3.1], [0, 3.1], [0, 5.3], [-0.16, 5.3]], { closed: true, stroke: K.muted, width: 1.5, z: 6, style: { fill: K.white, fillOpacity: 0.25 } });
    const E0 = WOOD.eye, eye = new PathMob([[E0[0] - 0.4, E0[1]], [E0[0], E0[1] + 0.22], [E0[0] + 0.4, E0[1]], [E0[0], E0[1] - 0.22]], { closed: true, stroke: K.white, width: 1.8, z: 6 });
    const pupil = new Dot([E0[0] + 0.08, E0[1]], { r: 2.5, style: { fill: K.white, stroke: 'none' }, z: 7 });
    // light from C and W bounces off the mirror into the eye; the eye sees it coming from C′ and W′
    const hit = (Q) => [0, E0[1] + (Q[1] - E0[1]) * (0 - E0[0]) / (Q[0] - E0[0])];
    const rays = [[WOOD.C, WOOD.C1], [WOOD.W, WOOD.W1]].map(([P, Q]) => {
      const H = hit(Q);
      return { real: new PathMob([P, H, E0], { stroke: K.muted, width: 1.5, z: 4 }), seen: join(H, Q) };
    });
    S.sight = [glass, eye, pupil, ...rays.flatMap((r) => [r.real, r.seen])];
    await ctx.play(AnimGroup([FadeIn(glass, { runTime: 0.6 }), Create(eye, { runTime: 0.6 }), FadeIn(pupil, { runTime: 0.6 })]));
    for (const r of rays) {
      await ctx.play(Create(r.real, { runTime: 0.9 }));
      await ctx.play(Create(r.seen, { runTime: 0.6 }));
    }
    await ctx.play(Indicate(dotsOf([S.wn.C1, S.wn.W1]), { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== image: the words
  beat('image', {
    learn: 'C′ is the *image* of C, and W′ the image of W. Flipping every point over ℓ like this is a *reflection*, and ℓ is its *mirror*.',
    teach: 'C′ is the image of C; ℓ is the mirror.',
    ask: 'What are C′ and ℓ called?',
    answer: 'C′ is the image of C (and W′ the image of W) in the reflection through ℓ; ℓ is the mirror of the reflection.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.sight, 0.5));
    S.sight = null;
    await ctx.play(S.wd.mirror.flash());
    await ctx.play(LaggedStart([S.wn.C1, S.wn.W1].map((p) => Indicate([...p.dots, ...p.names], { scale: 1.4, runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  // ================================================================== segments: how does ℓ meet CC′ and WW′?
  const SEG_SAY = {
    both: 'Both. Each segment is cut into two equal halves, and it meets ℓ at a right angle. The mirror does this to every point and its image.',
    half: 'It does cut each in half, as the matching ticks show. It also crosses each segment at a right angle: see the square corners.',
    square: 'A right angle, yes, and also right through the middle: the two halves of each segment carry matching ticks.',
  };
  beat('segments', {
    learn: 'Join each point to its image: segments CC′ and WW′. How does the mirror ℓ cross them? Tap one of the three boxes below.',
    teach: 'Tap the box for how ℓ crosses CC′ and WW′.',
    ask: 'Segments CC′ and WW′ join each point to its image. How does ℓ cross them?',
    answer: 'Both in half and at a right angle: each segment is cut into equal halves and meets ℓ square.',
  }, async (ctx) => {
    ctx.say();
    S.cc = join(WOOD.C, WOOD.C1, { z: 4 });
    S.ww = join(WOOD.W, WOOD.W1, { z: 4 });
    await ctx.play(LaggedStart([Create(S.cc, { runTime: 0.8 }), Create(S.ww, { runTime: 0.8 })], { lagRatio: 0.5 }));
    const w = (S.opts = options(ctx, [
      { id: 'half', text: 'It cuts each in half' }, { id: 'square', text: 'It crosses each at a right angle' }, { id: 'both', text: 'Both: in half and at a right angle' },
    ]));
    await ctx.play(frame(ctx, woodBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'both' });
    say(ctx, SEG_SAY[g] || SEG_SAY.both, 'ℓ halves CC′ and WW′ at right angles.');
    await ctx.play(w.reveal('both'));
    const mC = [0, WOOD.C[1]], mW = [0, WOOD.W[1]];
    S.segMarks = [ticks(ctx, WOOD.C, mC, 1), ticks(ctx, mC, WOOD.C1, 1), ticks(ctx, WOOD.W, mW, 2, { at: 0.75 }), ticks(ctx, mW, WOOD.W1, 2, { at: 0.25 })];
    S.squares = [square(ctx, mC, WOOD.C1, [0, 8]), square(ctx, mW, WOOD.W1, [0, -1])];
    await ctx.play(AnimGroup(S.segMarks.map((t) => t.show())));
    await ctx.play(AnimGroup(S.squares.map((s) => s.show())));
  });

  // ================================================================== perp-bisector: the name
  beat('perp-bisector', {
    learn: 'From compass constructions: a *perpendicular bisector* halves a segment at a right angle. So ℓ is the perpendicular bisector of CC′ and WW′.',
    teach: 'ℓ is the perpendicular bisector of each.',
    ask: 'What is a line called that cuts a segment in half at a right angle?',
    answer: 'The segment’s perpendicular bisector. The mirror ℓ is the perpendicular bisector of CC′ and of WW′.',
  }, async (ctx) => {
    ctx.say();
    if (S.opts) { await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, woodBox(ctx), {}, 0.6)])); S.opts = null; }
    S.pbWords = Text('perpendicular bisector', { at: ctx.narrow ? [0, -1.9] : [0.35, 5.6], align: ctx.narrow ? 'center' : 'left', size: ctx.narrow ? 13 : 16, color: K.white, z: 16 });
    await ctx.play(Write(S.pbWords, { runTime: 1 }));
    await ctx.play(AnimGroup([...S.segMarks.map((t) => Indicate(t.mobs, { scale: 1.5, runTime: 0.9 })), ...S.squares.map((s) => s.flash())]));
  });

  // ================================================================== toward: drag P onto the mirror
  function planeFigure(ctx) {
    const mirror = CH8.mirror(ctx.scene, PLANE.line, { clip: within(ctx, planeBox(ctx)), name: 'ℓ', nameAt: 0.94, nameSide: -1, size: nm(ctx) });
    const P = CH8.figure(ctx.scene, { id: 'P', paths: [], points: { P: { p: () => S.P, nameDeg: 135 } } }, { size: nm(ctx), z: 10 });
    const img = P.image(CH8.reflector(PLANE.line), { color: K.gold, id: 'P1' });
    const foot = () => CH8.foot(S.P, PLANE.line);
    const bars = [bar(ctx, () => S.P, foot, K.teal, -1), bar(ctx, () => CH8.reflect(S.P, PLANE.line), foot, K.teal, 1)];
    return { mirror, P, img, bars };
  }
  const TOWARD_DONE = 'P is on the mirror now. Look where its image P′ is, and what the two distances read.';
  beat('toward', {
    learn: 'Here is a point P and its image P′ through ℓ, each with its distance to the mirror. Drag the white dot P onto the mirror ℓ.',
    teach: 'Drag the white dot P onto the mirror ℓ.',
    ask: 'As P moves toward the mirror ℓ, what happens to its image P′ and to the two distances?',
    answer: 'P′ moves toward the mirror too, always exactly as far from it as P; when P reaches ℓ both distances are 0 and P′ is P.',
  }, async (ctx) => {
    await wipe(ctx);
    S.wd = null; S.wn = null; S.cc = null; S.ww = null; S.segMarks = null; S.squares = null; S.pbWords = null;
    ctx.say();
    frameNow(ctx, planeBox(ctx));
    S.P = PLANE.P.slice();
    const pf = (S.pf = planeFigure(ctx));
    await ctx.play(pf.mirror.show());
    await ctx.play(pf.P.show({ runTime: 0.5 }));
    await ctx.play(pf.img.arrive({ runTime: 1.2 }));
    await ctx.play(AnimGroup(pf.bars.map((b) => b.show())));
    if (ctx.rebuilding) { S.P = [0, PLANE.P[1]]; say(ctx, TOWARD_DONE, 'P is on ℓ.'); return; }
    const w = (S.drag = W.dragPoint(ctx.scene, S.P, { bounds: planeBounds(ctx), label: 'The white dot P: drag it onto the mirror ℓ' }));
    w.on((v) => {
      if (v[0] > -PLANE.snap && v[0] !== 0) { w.setDraft([0, v[1]]); return; }
      S.P = v.slice();
      if (S.P[0] === 0) say(ctx, TOWARD_DONE, 'P is on ℓ.');
      ctx.poke();
    });
    await ctx.explore({ done: () => S.P[0] === 0 });
    w.lock();
    await leave(ctx);
  });

  // ================================================================== merge: a point on ℓ is its own image
  beat('merge', {
    learn: 'As P moves toward the mirror, P′ moves toward it too, always just as far away. On the mirror they meet: a point on ℓ is its own image.',
    teach: 'A point on ℓ is its own image.',
    ask: 'What is the image of a point that lies on the mirror?',
    answer: 'The point itself: P and P′ are always equally far from ℓ, so when P is on ℓ the two coincide.',
  }, async (ctx) => {
    ctx.say();
    if (S.drag) { S.drag.lock(); await ctx.play(fadeAll(S.drag.mobs, 0.3)); S.drag = null; }
    const pf = S.pf;
    await ctx.play(Indicate([...pf.P.dots, ...pf.img.dots], { scale: 2, runTime: 1 }));
    await ctx.play(AnimGroup(pf.bars.map((b) => Indicate(b.lab, { scale: 1.4, runTime: 0.8 }))));
  });

  // ================================================================== definition (card)
  const tweenP = (to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = S.P.slice(); }, update: (a) => { S.P = [from[0] + (to[0] - from[0]) * a, from[1] + (to[1] - from[1]) * a]; }, finish: () => { S.P = to.slice(); } });
  };
  beat('definition', {
    learn: 'So the image of P, called its *reflection* through ℓ, is P itself if P is on ℓ, and otherwise the point P′ for which ℓ is the perpendicular bisector of PP′.',
    teach: 'The reflection of a point through a line.',
    ask: 'What is the reflection of a point P through a line ℓ?',
    answer: 'P itself if P is on ℓ; otherwise the point P′ for which ℓ is the perpendicular bisector of segment PP′.',
  }, async (ctx) => {
    ctx.say();
    const pf = S.pf;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Reflection of a point P through a line ℓ', text: 'If P is on ℓ: P itself. Otherwise: the point P′ for which ℓ is the perpendicular bisector of $\\overline{PP\'}$.' }));
    await ctx.play(AnimGroup([fadeAll(pf.bars.flatMap((b) => b.mobs), 0.4), frame(ctx, planeBox(ctx), card.inset(), 0.8)]));
    await ctx.play(card.show());
    // P goes back off the mirror; on ℓ a second point stays put, its own image
    S.Q = point(ctx, '', [0, -2.2], 0, { tag: 'q', name: '' });
    S.qRing = new Dot([0, -2.2], { r: 8, style: { fill: 'none', stroke: K.gold, width: 2 }, z: 11 });
    await ctx.play(tweenP(PLANE.P, 1.2));
    const m = [0, PLANE.P[1]];
    S.def = [join(() => S.P, () => CH8.reflect(S.P, PLANE.line)), ticks(ctx, PLANE.P, m, 1), ticks(ctx, m, CH8.reflect(PLANE.P, PLANE.line), 1), square(ctx, m, [4, PLANE.P[1]], [0, 4])];
    await ctx.play(Create(S.def[0], { runTime: 0.7 }));
    await ctx.play(AnimGroup([S.def[1].show(), S.def[2].show(), S.def[3].show()]));
    S.qWords = Text('on ℓ: its own image', { at: [0.5, -2.2], align: 'left', size: ctx.narrow ? 13 : 15, color: K.muted, z: 16 });
    await ctx.play(AnimGroup([S.Q.show({ runTime: 0.4 }), FadeIn(S.qRing, { runTime: 0.4 })]));
    await ctx.play(Write(S.qWords, { runTime: 0.6 }));
  });

  // ================================================================== fold: finding P′ by hand
  beat('fold', {
    learn: 'To find P′ by hand, fold the paper along ℓ: P lands right on its image. A small mirror standing on ℓ shows it too.',
    teach: 'Fold the paper along ℓ: P lands on P′.',
    ask: 'How can you find the image of a point by hand?',
    answer: 'Fold the paper along the mirror line (P lands on P′), or stand a small mirror on the line and look.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, planeBox(ctx), {}, 0.8)]));
    S.card = null;
    const sheet = CH8.figure(ctx.scene, { id: 'sheet', paths: [{ pts: ctx.narrow ? PLANE.sheetNarrow : PLANE.sheet, closed: true }], points: { P: { p: PLANE.P, name: '' } } }, { look: 'tracing', z: -1 });
    const flap = sheet.image(CH8.reflector(PLANE.line), { look: 'tracing', id: 'flap', names: false });
    await ctx.play(sheet.show({ runTime: 0.6 }));
    await ctx.play(flap.arrive({ runTime: 1.8 }));
    await ctx.play(Indicate([...flap.dots, ...S.pf.img.dots], { scale: 1.8, runTime: 0.8 }));
    await ctx.play(flap.moveBy(CH8.reflector(PLANE.line), { runTime: 1.4 }));
    await ctx.play(AnimGroup([flap.hide({ runTime: 0.4 }), sheet.hide({ runTime: 0.4 })]));
  });

  // ================================================================== need: with compass and straightedge
  // on a phone the frame is tighter, so the tools sit closer in, still below P
  function tools(ctx) {
    const dx = ctx.narrow ? 1.8 : 0, m = (ps) => ps.map((q) => [q[0] + dx, q[1]]);
    const edge = new PathMob(m([[-6.2, -3.2], [-3.4, -3.2], [-3.4, -2.85], [-6.2, -2.85]]), { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const legs = new PathMob(m([[-6.1, -2.35], [-5.55, -0.75], [-5.0, -2.35]]), { stroke: K.muted, width: 1.8, z: 2 });
    const knob = new Dot([-5.55 + dx, -0.75], { r: 4, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 2 });
    const tip = new PathMob(m([[-5.0, -2.35], [-4.96, -2.6]]), { stroke: K.muted, width: 2.5, z: 2 });
    return [edge, legs, knob, tip];
  }
  beat('need', {
    learn: 'Can we find P′ with only a compass and a straightedge? We need a point C for which ℓ is the perpendicular bisector of PC.',
    teach: 'Goal: construct P′ with compass arcs.',
    ask: 'To find P′ with compass and straightedge, what must be true of the point C we are looking for?',
    answer: 'The mirror ℓ must be the perpendicular bisector of PC; then, by the definition, C is the reflection of P.',
  }, async (ctx) => {
    await wipe(ctx);
    S.pf = null; S.Q = null; S.qRing = null; S.qWords = null; S.def = null;
    ctx.say();
    frameNow(ctx, conBox(ctx));
    const cf = (S.cf = {});
    cf.mirror = CH8.mirror(ctx.scene, CON.line, { clip: within(ctx, CON.box), name: 'ℓ', nameAt: 0.94, nameSide: -1, size: nm(ctx) });
    cf.P = point(ctx, 'P', CON.P, 180);
    await ctx.play(cf.mirror.show());
    await ctx.play(cf.P.show({ runTime: 0.4 }));
    cf.tools = tools(ctx);
    await ctx.play(LaggedStart(cf.tools.map((m) => (m instanceof Dot ? FadeIn(m, { runTime: 0.5 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.3 }));
    cf.ring = new Dot(CON.C, { r: 13, style: { fill: 'none', stroke: K.muted, width: 1.5, dash: '4 4' }, z: 4 });
    cf.q = new Label('\\mathrm{C}\\,?', { at: CON.C, dy: -30 * ctx.uiScale, size: nm(ctx), color: K.muted, z: 14 });
    await ctx.play(AnimGroup([FadeIn(cf.ring, { runTime: 0.5 }), Write(cf.q, { runTime: 0.5 })]));
  });

  // ================================================================== idea: what fixes the perpendicular bisector?
  const IDEA_SAY = {
    two: 'Yes. Two points, each as far from P as from C, fix the perpendicular bisector of PC: the Equidistant Points Theorem.',
    one: 'One point is not enough: many lines pass through one point. The Equidistant Points Theorem needs two such points.',
    same: 'Many points are that far from ℓ, a whole line of them, so that alone doesn’t fix C. Two points of ℓ, each as far from P as from C, do.',
  };
  beat('idea', {
    learn: 'What would force ℓ to be the perpendicular bisector of PC? Tap one of the three boxes below.',
    teach: 'Tap the box that makes ℓ bisect PC.',
    ask: 'Which condition makes ℓ the perpendicular bisector of PC?',
    answer: 'Two points of ℓ, each as far from P as from C: two such points fix the perpendicular bisector (the Equidistant Points Theorem).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [
      { id: 'one', text: 'One point of ℓ equally far from P and C' }, { id: 'two', text: 'Two points of ℓ equally far from P and C' }, { id: 'same', text: 'C as far from ℓ as P is' },
    ]));
    await ctx.play(frame(ctx, conBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'two' });
    say(ctx, IDEA_SAY[g] || IDEA_SAY.two, 'Two points of ℓ equidistant from P, C.');
    await ctx.play(w.reveal('two'));
    // the two points are to be found on ℓ, each as far from P as from C
    const cf = S.cf;
    await ctx.play(cf.mirror.flash());
    await ctx.play(Indicate([...cf.P.dots, cf.ring], { scale: 1.4, runTime: 0.8 }));
  });

  // ================================================================== arc-1: an arc about P
  beat('arc-1', {
    learn: 'Open the compass to a radius r. With its point on P, draw an arc that cuts ℓ twice, at A and B. So PA = r and PB = r.',
    teach: 'An arc about P cuts ℓ at A and B.',
    ask: 'What is the first step of the construction, and what does it give?',
    answer: 'An arc about P with any radius r long enough to cut ℓ twice, at A and B; so PA = PB = r.',
  }, async (ctx) => {
    ctx.say();
    const cf = S.cf;
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll(cf.tools, 0.4), frame(ctx, conBox(ctx), {}, 0.6)]));
    S.opts = null; cf.tools = null;
    cf.k1 = CH5.compass(ctx.scene, CON.P, CON.r, { from: 50, to: -50, armColor: K.pink, keepArm: false, mark: false });
    await ctx.play(cf.k1.swing({ runTime: 1.8 }));
    cf.A = point(ctx, 'A', CON.A, 150); cf.B = point(ctx, 'B', CON.B, 210);
    await ctx.play(showPts([cf.A, cf.B]));
    cf.pa = CH5.seg(ctx.scene, CON.P, CON.A, { color: K.pink, width: 2, label: 'r', labelColor: K.pink, side: 1, size: ctx.narrow ? 15 : 17, labelGap: 6, z: 6 });
    cf.pb = CH5.seg(ctx.scene, CON.P, CON.B, { color: K.pink, width: 2, label: 'r', labelColor: K.pink, side: -1, size: ctx.narrow ? 15 : 17, labelGap: 6, z: 6 });
    await ctx.play(AnimGroup([cf.pa.show(), cf.pb.show()]));
  });

  // ================================================================== arcs-2: arcs about A and B
  beat('arcs-2', {
    learn: 'Keep the same radius r, so C will be r from A and from B, just as P is. Draw arcs about A and B across ℓ; they cross at C.',
    teach: 'Arcs of radius r about A and B meet at C.',
    ask: 'What are the next two arcs, and where do they meet?',
    answer: 'Arcs of the same radius r about A and about B, on the far side of ℓ; they cross at the point C.',
  }, async (ctx) => {
    ctx.say();
    const cf = S.cf;
    cf.k2 = CH5.compass(ctx.scene, CON.A, CON.r, { from: -56, to: -12, armColor: K.pink, keepArm: false, mark: false });
    cf.k3 = CH5.compass(ctx.scene, CON.B, CON.r, { from: 56, to: 12, armColor: K.pink, keepArm: false, mark: false });
    await ctx.play(cf.k2.swing({ runTime: 1.5 }));
    await ctx.play(cf.k3.swing({ runTime: 1.5 }));
    await ctx.play(AnimGroup([fadeAll([cf.ring, cf.q], 0.3)]));
    cf.ring = null; cf.q = null;
    cf.C = point(ctx, 'C', CON.C, 0);
    await ctx.play(cf.C.show({ runTime: 0.5 }));
    await ctx.play(Indicate(cf.C.dots, { scale: 2, runTime: 0.8 }));
  });

  // ================================================================== why-c: PA = AC and PB = BC (habit c)
  const eqPlace = (ctx) => (ctx.narrow ? 'bottom' : 'right');
  // on a phone the proof's figure (A, B and their images at the start places) gets a tighter frame
  const proofBox = (ctx) => (ctx.narrow ? [-4.9, -3.4, 4.9, 4.4] : TWO.box);
  // and a taller, narrower stage for dragging A and B (and A along ℓ), so the dots are big enough to hold
  const twoBox = (ctx) => (ctx.narrow ? [-4.9, -4.6, 4.9, 4.8] : TWO.box);
  const twoBounds = (ctx) => (ctx.narrow ? [-4.2, -4, 4.2, 4.2] : TWO.bounds);
  const ramBox = (ctx) => (ctx.narrow ? [-4.2, -3, 4.2, 5] : RAM.box);
  beat('why-c', {
    learn: 'PA and AC are both r, so PA = AC. In the same way, PB = BC. So A and B are each just as far from P as from C.',
    teach: 'PA = AC and PB = BC.',
    ask: 'Why is PA = AC, and what does that say about A?',
    answer: 'Both are the radius r, so they are equal: A is as far from P as from C. Likewise PB = BC, so B is too.',
  }, async (ctx) => {
    ctx.say();
    const cf = S.cf;
    const q = (S.eq = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: ctx.narrow ? 200 : 220 }));
    q.add('pa', 'PA = r');
    q.add('ac', 'AC = r');
    q.add('pb', 'PB = r');
    q.add('bc', 'BC = r');
    q.add('pbbc', 'PB = BC');
    await ctx.play(frame(ctx, conBox(ctx), q.inset(), 0.7));
    cf.ac = CH5.seg(ctx.scene, CON.A, CON.C, { color: K.pink, width: 2, label: 'r', labelColor: K.pink, side: 1, size: ctx.narrow ? 15 : 17, labelGap: 6, z: 6 });
    cf.bc = CH5.seg(ctx.scene, CON.B, CON.C, { color: K.pink, width: 2, label: 'r', labelColor: K.pink, side: -1, size: ctx.narrow ? 15 : 17, labelGap: 6, z: 6 });
    await ctx.play(AnimGroup([q.show(['pa']), cf.pa.flash()]));
    await ctx.play(AnimGroup([cf.ac.show(), q.show(['ac'])]));
    await ctx.play(q.morph('pa', 'PA = AC', { extra: ['ac'], key: [['r', null], [null, 'AC']], runTime: 1.3 }));
    await ctx.play(AnimGroup([q.show(['pb']), cf.pb.flash()]));
    await ctx.play(AnimGroup([cf.bc.show(), q.show(['bc'])]));
    // one morph per beat: the second equation follows the first's pattern, so it is simply written
    await ctx.play(q.show(['pbbc']));
  });

  // ================================================================== c-is-p: C is P′
  beat('c-is-p', {
    learn: 'By the Equidistant Points Theorem, A and B fix the perpendicular bisector of PC, and that line is ℓ. So C is the reflection of P: C is P′.',
    teach: 'ℓ bisects PC at right angles, so C is P′.',
    ask: 'Why is the point C the reflection of P through ℓ?',
    answer: 'A and B are each as far from P as from C, so they fix the perpendicular bisector of PC (Equidistant Points Theorem). That line is ℓ, so by the definition C is P′.',
  }, async (ctx) => {
    ctx.say();
    const cf = S.cf;
    const m = [0, CON.P[1]];
    cf.pc = join(CON.P, CON.C, { z: 3 });
    cf.marks = [ticks(ctx, CON.P, m, 1), ticks(ctx, m, CON.C, 1), square(ctx, m, CON.C, [0, -3])];
    await ctx.play(Create(cf.pc, { runTime: 0.7 }));
    await ctx.play(AnimGroup([...cf.marks.map((x) => x.show()), cf.mirror.flash()]));
    const nameC = cf.C.names[0];
    cf.cName = new Label('\\mathrm{C} = \\mathrm{P}\'', { at: CON.C, dx: (ctx.narrow ? 30 : 38) * ctx.uiScale, size: ctx.narrow ? 15 : nm(ctx), color: K.white, z: 16 });
    cf.ringC = new Dot(CON.C, { r: 8, style: { fill: 'none', stroke: K.gold, width: 2 }, z: 11 });
    await ctx.play(AnimGroup([FadeOut(nameC, { runTime: 0.4 }), Write(cf.cName, { runTime: 0.6 }), FadeIn(cf.ringC, { runTime: 0.5 })]));
  });

  // ================================================================== steps (card)
  beat('steps', {
    learn: 'Three arcs of one radius: one about P, then one about each point where it cut ℓ. Where the last two cross is P′.',
    teach: 'The construction, step by step.',
    ask: 'What are the steps for constructing the reflection of a point through a line?',
    answer: '1. An arc about P cuts ℓ at A and B. 2. With the same radius, arcs about A and about B. 3. Where they cross is P′.',
  }, async (ctx) => {
    ctx.say();
    const cf = S.cf;
    const card = (S.card = CH8.card(ctx.scene, {
      title: 'Constructing the reflection of a point through a line',
      text: '1. An arc about P cuts ℓ at A and B. 2. With the same radius, arcs about A and B. 3. Where they cross is P′.',
      place: ctx.narrow ? 'bottom' : 'right',
    }));
    await ctx.play(AnimGroup([S.eq ? fadeAll(S.eq.mobs, 0.4) : Wait(0), frame(ctx, conBox(ctx), card.inset(), 0.7)]));
    S.eq = null;
    await ctx.play(card.show());
    for (const k of [cf.k1, cf.k2, cf.k3]) await ctx.play(ShowPassingFlash(k.trailMob, { color: K.white, runTime: 0.8 }));
    await ctx.play(Indicate([...cf.C.dots, cf.ringC, cf.cName], { scale: 1.4, runTime: 0.8 }));
  });

  // ================================================================== two-points: does the distance change?
  function twoFigure(ctx, o = {}) {
    const T = TWO, line = T.line, away = [0, 0.4];
    const mirror = CH8.mirror(ctx.scene, line, { clip: within(ctx, twoBox(ctx)), name: 'ℓ', nameAt: 0.94, nameSide: -1, size: nm(ctx) });
    const AB = CH8.figure(ctx.scene, { id: 'AB', paths: [], points: { A: { p: () => S.two.A, nameDeg: 135 }, B: { p: () => S.two.B, nameDeg: 225 } } }, { size: nm(ctx), z: 10 });
    const img = AB.image(CH8.reflector(line), { color: K.gold, id: 'AB1' });
    const A1 = () => CH8.reflect(S.two.A, line), B1 = () => CH8.reflect(S.two.B, line);
    const ab = lenSeg(ctx, () => S.two.A, () => S.two.B, away), ab1 = lenSeg(ctx, A1, B1, away);
    void o;
    return { mirror, AB, img, ab, ab1, A1, B1 };
  }
  const TWO_SAY = {
    equal: 'Equal, here at least. The mirror flips the pair over, and a flip stretches nothing. Next, try other places for A and B.',
    depends: 'A fair thing to wonder. Here they come out equal. Next you can drag A and B anywhere and see if that ever changes.',
    longer: 'Look at the teal readouts: the same length, 3.8. A flip moves the pair over without stretching it.',
    shorter: 'Look at the teal readouts: the same length, 3.8. A flip moves the pair over without stretching it.',
  };
  beat('two-points', {
    learn: 'Now reflect two points, A and B, through ℓ. How does the distance A′B′ between the images compare with AB? Tap a box below.',
    teach: 'Tap the box for A′B′ compared with AB.',
    ask: 'A and B are reflected through ℓ to A′ and B′. How does A′B′ compare with AB?',
    answer: 'They are equal (here both 3.8): a flip moves the pair without stretching it.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cf = null; S.card = null;
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, twoBox(ctx));
    S.two = { A: TWO.A.slice(), B: TWO.B.slice() };
    const tf = (S.tf = twoFigure(ctx));
    await ctx.play(tf.mirror.show());
    await ctx.play(tf.AB.show({ runTime: 0.5 }));
    await ctx.play(tf.img.arrive({ runTime: 1.4 }));
    await ctx.play(AnimGroup([tf.ab.show(), tf.ab1.show()]));
    const w = (S.opts = options(ctx, [
      { id: 'longer', text: 'A′B′ is longer' }, { id: 'equal', text: 'They are equal' }, { id: 'shorter', text: 'A′B′ is shorter' }, { id: 'depends', text: 'It depends where A and B are' },
    ]));
    await ctx.play(frame(ctx, twoBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    tints(ctx, teal('AB', 'A′B′'));
    say(ctx, TWO_SAY[g] || TWO_SAY.equal, 'Here AB = A′B′.');
    await ctx.play(w.reveal('equal'));
    tf.ab.set({ color: K.teal, label: 'length' });
    tf.ab1.set({ color: K.teal, label: 'length' });
    await ctx.play(AnimGroup([tf.ab.flash(), tf.ab1.flash()]));
  });

  // ================================================================== drag-two: move A and B anywhere (habit d)
  const DRAG_DONE = 'Wherever you put them, the two teal lengths match.';
  beat('drag-two', {
    learn: 'Drag the white dots A and B anywhere, even across the mirror. Do the two teal lengths ever differ?',
    teach: 'Drag A and B; watch AB and A′B′.',
    ask: 'As A and B are dragged anywhere, do AB and A′B′ ever differ?',
    answer: 'No: the readouts always match, wherever A and B are, even on the mirror or across it.',
  }, async (ctx) => {
    ctx.say();
    const tf = S.tf;
    if (S.opts) { await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, twoBox(ctx), tagIns(ctx), 0.6)])); S.opts = null; }
    else await ctx.play(frame(ctx, twoBox(ctx), tagIns(ctx), 0.6));
    const st = ctx.store;
    st.moved = { A: false, B: false };
    const count = () => (st.moved.A ? 1 : 0) + (st.moved.B ? 1 : 0);
    S.counter = tag(ctx, `moved: ${count()} of 2`);
    await ctx.play(Write(S.counter, { runTime: 0.4 }));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, DRAG_DONE, 'AB = A′B′ every time.'); return; }
    const start = { A: S.two.A.slice(), B: S.two.B.slice() };
    S.drags = ['A', 'B'].map((id) => {
      const w = W.dragPoint(ctx.scene, S.two[id], { bounds: twoBounds(ctx), label: `The white dot ${id}: drag it anywhere` });
      w.on((v) => {
        S.two[id] = v.slice();
        if (!st.moved[id] && FIG.dist(v, start[id]) > 0.5) {
          st.moved[id] = true;
          S.counter.setContent(`moved: ${count()} of 2`);
          if (count() === 2) say(ctx, DRAG_DONE, 'AB = A′B′ every time.');
        }
        ctx.poke();
      });
      return w;
    });
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== theorem (card)
  const THM = 'Reflecting two points through a line keeps the distance between them: $AB = A\'B\'$.';
  beat('theorem', {
    learn: 'This is the *Reflection Distance Theorem*: reflecting two points through a line keeps, or *preserves*, the distance between them.',
    teach: 'The Reflection Distance Theorem.',
    ask: 'What does the Reflection Distance Theorem say, and what does “preserve” mean?',
    answer: 'Reflecting two points through a line keeps the distance between them: AB = A′B′. To preserve something is to keep it.',
  }, async (ctx) => {
    tints(ctx, teal('AB', 'A′B′'));
    ctx.say();
    const old = [S.counter, ...(S.drags || []).flatMap((w) => { w.lock(); return w.mobs; })];
    S.drags = null; S.counter = null;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Reflection Distance Theorem', text: THM }));
    await ctx.play(AnimGroup([fadeAll(old, 0.3), frame(ctx, twoBox(ctx), card.inset(), 0.8)]));
    await ctx.play(card.show());
    await ctx.play(AnimGroup([S.tf.ab.flash(), S.tf.ab1.flash()]));
  });

  // ================================================================== confess: dragging is not a proof
  const tweenTwo = (runTime = 1) => {
    let from = null;
    const to = { A: TWO.A, B: TWO.B };
    return new Anim({ runTime }, {
      begin: () => { from = { A: S.two.A.slice(), B: S.two.B.slice() }; },
      update: (a) => { for (const k of ['A', 'B']) S.two[k] = [from[k][0] + (to[k][0] - from[k][0]) * a, from[k][1] + (to[k][1] - from[k][1]) * a]; },
      finish: () => { S.two = { A: TWO.A.slice(), B: TWO.B.slice() }; },
    });
  };
  beat('confess', {
    learn: 'I have to confess: I called it a theorem too soon. Dragging tried many places for A and B, not every place. Only a proof covers them all.',
    teach: 'Dragging is not a proof; we prove it.',
    ask: 'Why was it too soon to call the statement a theorem?',
    answer: 'A theorem is a statement that has been proved. The drags test many placements of A and B, but not every one; only a proof covers them all.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const card = S.card;
    S.card = null;
    await ctx.play(AnimGroup([card ? card.hide() : Wait(0), frame(ctx, proofBox(ctx), {}, 0.8), tweenTwo(1.2)]));
    S.every = Text('every place?', { at: ctx.narrow ? [-4.6, -2.9] : [-5, -2.6], align: 'left', size: ctx.narrow ? 14 : 17, color: K.muted, z: 16 });
    await ctx.play(Write(S.every, { runTime: 0.8 }));
  });

  // ================================================================== proof-need: what would prove AB = A′B′?
  beat('proof-need', {
    learn: 'AB = A′B′ would follow if AB and A′B′ were matching sides of two congruent triangles. Each triangle needs a third corner.',
    teach: 'Goal: congruent triangles on AB, A′B′.',
    ask: 'How could congruent triangles prove AB = A′B′?',
    answer: 'If AB and A′B′ are corresponding sides of two congruent triangles, they are equal. So we need a third corner for each triangle.',
  }, async (ctx) => {
    tints(ctx, teal('AB', 'A′B′'));
    ctx.say();
    const tf = S.tf;
    await ctx.play(fadeAll([S.every], 0.4));
    S.every = null;
    await ctx.play(AnimGroup([tf.ab.flash(), tf.ab1.flash()]));
  });

  // ================================================================== trick-idea: a corner both triangles share
  beat('trick-idea', {
    learn: 'We want the second triangle to mirror the first. Which point could be a corner of both? Think of the points the mirror leaves in place.',
    teach: 'Which point can both triangles share?',
    ask: 'Which point could be the third corner of both triangles?',
    answer: 'A point on the mirror ℓ: the mirror leaves it where it is (it is its own image), so it can belong to a triangle and to its image.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    S.qm = new Label('?', { at: [0, 0.4], dx: 18 * ctx.uiScale, size: ctx.narrow ? 22 : 28, color: K.muted, z: 16 });
    await ctx.play(Write(S.qm, { runTime: 0.6 }));
    await ctx.wait(2);
  });

  // ================================================================== point-d: D on the mirror
  beat('point-d', {
    learn: 'Take D where BB′ crosses ℓ: on the mirror, D is its own image. And ℓ halves BB′, so BD = B′D. Draw AD and A′D: triangles ABD and A′B′D.',
    teach: 'D on ℓ: triangles ABD and A′B′D.',
    ask: 'Why choose D on the mirror, where BB′ crosses it?',
    answer: 'D is its own image, so it can be a corner of a triangle and of its image; and since ℓ halves BB′, BD = B′D.',
  }, async (ctx) => {
    ctx.say();
    const tf = S.tf, T = TWO;
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    const pr = (S.pr = {});
    pr.bb = join(T.B, T.B1, { z: 3 });
    await ctx.play(Create(pr.bb, { runTime: 0.7 }));
    pr.D = point(ctx, 'D', T.D, 315, { tag: 'D' });
    await ctx.play(pr.D.show({ runTime: 0.5 }));
    // the triple ticks sit near B and B′, clear of the angle marks that crowd around D
    pr.tB = [ticks(ctx, T.B, T.D, 3, { at: 0.3 }), ticks(ctx, T.D, T.B1, 3, { at: 0.7 })];
    await ctx.play(AnimGroup(pr.tB.map((t) => t.show())));
    pr.ad = seg(T.A, T.D, { z: 6 }); pr.a1d = seg(T.A1, T.D, { z: 6 });
    await ctx.play(AnimGroup([Create(pr.ad, { runTime: 0.7 }), Create(pr.a1d, { runTime: 0.7 })]));
    pr.f1 = fill([T.A, T.B, T.D]); pr.f2 = fill([T.A1, T.B1, T.D]);
    await ctx.play(AnimGroup([FadeIn(pr.f1, { runTime: 0.6 }), FadeIn(pr.f2, { runTime: 0.6 })]));
    void tf;
  });

  // ================================================================== sas-need: what S.A.S. still needs (a pause)
  beat('sas-need', {
    learn: 'For S.A.S. on triangles ABD and A′B′D, we have BD = B′D. We still need AD = A′D and the angles between those sides, ∡3 = ∡4. How?',
    teach: 'S.A.S. still needs AD = A′D and ∡3 = ∡4.',
    ask: 'What does S.A.S. still need for △ABD ≅ △A′B′D?',
    answer: 'AD = A′D, and ∡3 = ∡4: the angles at D between AD and BD and between A′D and B′D. BD = B′D is already known.',
  }, async (ctx) => {
    ctx.say();
    const pr = S.pr, T = TWO;
    await ctx.play(fadeAll([pr.f1, pr.f2], 0.4));
    pr.f1 = null; pr.f2 = null;
    await ctx.play(AnimGroup(pr.tB.map((t) => Indicate(t.mobs, { scale: 1.5, runTime: 0.8 }))));
    await ctx.play(AnimGroup([flashSeg(T.A, T.D), flashSeg(T.A1, T.D)]));
    // ∡3 and ∡4: white double arcs, wide enough that the 3 and the 4 sit clear of the squares at D
    const o3 = { rpx: ctx.narrow ? 34 : 40, fill: 0, width: 2, label: '' };
    pr.a3 = [angle(ctx, T.D, T.A, T.B, K.white, Object.assign({}, o3, { label: '3' })), angle(ctx, T.D, T.A, T.B, K.white, Object.assign({}, o3, { rpx: o3.rpx + 5 }))];
    pr.a4 = [angle(ctx, T.D, T.B1, T.A1, K.white, Object.assign({}, o3, { label: '4' })), angle(ctx, T.D, T.B1, T.A1, K.white, Object.assign({}, o3, { rpx: o3.rpx + 5 }))];
    await ctx.play(AnimGroup([...pr.a3, ...pr.a4].map((a) => a.show())));
    S.qm = new Label('?', { at: [0, 0.4], dx: 18 * ctx.uiScale, size: ctx.narrow ? 22 : 28, color: K.muted, z: 16 });
    await ctx.play(Write(S.qm, { runTime: 0.6 }));
    await ctx.wait(2);
  });

  // ================================================================== mark-c: the point that helps
  beat('mark-c', {
    learn: 'Idea: mark C where AA′ crosses ℓ. Then AD and A′D are sides of two more triangles, ACD and A′CD, that we can compare.',
    teach: 'Mark C where AA′ crosses ℓ.',
    ask: 'Which point helps prove AD = A′D and ∡3 = ∡4, and why?',
    answer: 'C, where AA′ crosses ℓ: then AD and A′D are sides of triangles ACD and A′CD, which can be compared.',
  }, async (ctx) => {
    ctx.say();
    const pr = S.pr, T = TWO;
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    pr.aa = join(T.A, T.A1, { z: 3 });
    await ctx.play(Create(pr.aa, { runTime: 0.7 }));
    pr.C = point(ctx, 'C', T.C, 45, { tag: 'C' });
    pr.cd = seg(T.C, T.D, { z: 8 });
    await ctx.play(AnimGroup([pr.C.show({ runTime: 0.5 }), Create(pr.cd, { runTime: 0.6 })]));
    pr.g1 = fill([T.A, T.C, T.D]); pr.g2 = fill([T.A1, T.C, T.D]);
    await ctx.play(AnimGroup([FadeIn(pr.g1, { runTime: 0.5 }), FadeIn(pr.g2, { runTime: 0.5 })]));
  });

  // ================================================================== sas-1: △ACD ≅ △A′CD
  beat('sas-1', {
    learn: 'ℓ halves AA′ at right angles, and side CD is shared. So △ACD ≅ △A′CD by S.A.S. That gives AD = A′D and ∡1 = ∡2.',
    teach: '△ACD ≅ △A′CD by S.A.S.',
    ask: 'Why are triangles ACD and A′CD congruent, and what follows?',
    answer: 'AC = A′C and the right angles at C (ℓ is the perpendicular bisector of AA′), with the shared side CD: S.A.S. So AD = A′D and ∡1 = ∡2.',
  }, async (ctx) => {
    ctx.say();
    const pr = S.pr, T = TWO;
    pr.tA = [ticks(ctx, T.A, T.C, 1), ticks(ctx, T.C, T.A1, 1)];
    pr.sqC = [square(ctx, T.C, T.A, T.D), square(ctx, T.C, T.A1, T.D)];
    await ctx.play(AnimGroup([...pr.tA.map((t) => t.show()), ...pr.sqC.map((s) => s.show())]));
    await ctx.play(flashSeg(T.C, T.D));
    pr.tD = [ticks(ctx, T.A, T.D, 2), ticks(ctx, T.A1, T.D, 2)];
    pr.a1 = angle(ctx, T.D, T.C, T.A, K.peri, { label: '1', rpx: ctx.narrow ? 40 : 50 });
    pr.a2 = angle(ctx, T.D, T.A1, T.C, K.peri, { label: '2', rpx: ctx.narrow ? 40 : 50 });
    await ctx.play(AnimGroup(pr.tD.map((t) => t.show())));
    await ctx.play(AnimGroup([pr.a1.show(), pr.a2.show()]));
    await ctx.play(fadeAll([pr.g1, pr.g2], 0.5));
    pr.g1 = null; pr.g2 = null;
  });

  // ================================================================== complements: ∡3 = ∡4 (habit c)
  beat('complements', {
    learn: 'ℓ ⊥ BB′, so ∡1 + ∡3 = 90° and ∡2 + ∡4 = 90°. Complements of equal angles are equal (Complement Theorem), so ∡3 = ∡4.',
    teach: 'Complement Theorem: ∡3 = ∡4.',
    ask: 'Why is ∡3 = ∡4?',
    answer: '∡3 = 90° − ∡1 and ∡4 = 90° − ∡2, because ℓ ⊥ BB′ at D; since ∡1 = ∡2, their complements are equal (Complement Theorem).',
  }, async (ctx) => {
    ctx.say();
    const pr = S.pr, T = TWO;
    pr.right = [square(ctx, T.D, T.C, T.B, { rpx: ctx.narrow ? 9 : 11 }), square(ctx, T.D, T.B1, T.C, { rpx: ctx.narrow ? 9 : 11 })];
    await ctx.play(AnimGroup(pr.right.map((s) => s.show())));
    const q = (S.eq = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: ctx.narrow ? 210 : 250 }));
    const M = (s) => `\\measuredangle ${s}`;
    q.add('e12', `${M(1)} = ${M(2)}`);
    q.add('c3', `${M(3)} = 90^{\\circ} - ${M(1)}`);
    q.add('c4', `${M(4)} = 90^{\\circ} - ${M(2)}`);
    q.add('e34', `${M(3)} = ${M(4)}`);
    await ctx.play(frame(ctx, proofBox(ctx), q.inset(), 0.7));
    await ctx.play(AnimGroup([q.show(['e12']), pr.a1.flash(), pr.a2.flash()]));
    await ctx.play(AnimGroup([q.show(['c3']), Indicate(pr.a3, { scale: 1.2, runTime: 0.9 })]));
    await ctx.play(AnimGroup([q.show(['c4']), Indicate(pr.a4, { scale: 1.2, runTime: 0.9 })]));
    await ctx.play(q.morph('c4', `${M(4)} = 90^{\\circ} - ${M(1)}`, { extra: ['e12'], key: [[M(2), null], [null, M(1)]], runTime: 1.3 }));
    await ctx.play(q.show(['e34']));
  });

  // ================================================================== sas-2: △ABD ≅ △A′B′D, so AB = A′B′
  beat('sas-2', {
    learn: 'Now △BAD ≅ △B′A′D by S.A.S.: AD = A′D, ∡3 = ∡4 and BD = B′D. So AB = A′B′. Other placements of A and B go much the same way.',
    teach: '△BAD ≅ △B′A′D, so AB = A′B′.',
    ask: 'How do the two pairs of congruent triangles prove AB = A′B′?',
    answer: '△BAD ≅ △B′A′D by S.A.S. (AD = A′D, ∡3 = ∡4, BD = B′D), so their corresponding sides AB and A′B′ are equal.',
  }, async (ctx) => {
    tints(ctx, teal('AB', 'A′B′'));
    ctx.say();
    const pr = S.pr, T = TWO, tf = S.tf;
    await ctx.play(AnimGroup([S.eq ? fadeAll(S.eq.mobs, 0.4) : Wait(0), frame(ctx, proofBox(ctx), {}, 0.7)]));
    S.eq = null;
    pr.h1 = fill([T.A, T.B, T.D], { style: { fill: K.white, fillOpacity: 0.12 } }); pr.h2 = fill([T.A1, T.B1, T.D], { style: { fill: K.white, fillOpacity: 0.12 } });
    await ctx.play(AnimGroup([FadeIn(pr.h1, { runTime: 0.5 }), FadeIn(pr.h2, { runTime: 0.5 })]));
    await ctx.play(AnimGroup(pr.tD.map((t) => Indicate(t.mobs, { scale: 1.5, runTime: 0.8 }))));
    await ctx.play(AnimGroup([...pr.a3, ...pr.a4].map((a) => Indicate(a, { scale: 1.2, runTime: 0.8 }))));
    await ctx.play(AnimGroup(pr.tB.map((t) => Indicate(t.mobs, { scale: 1.5, runTime: 0.8 }))));
    await ctx.play(AnimGroup([tf.ab.flash(), tf.ab1.flash()]));
  });

  // ================================================================== ram: must △RAM be isosceles?
  function ramFigure(ctx) {
    const mirror = CH8.mirror(ctx.scene, RAM.line, { clip: within(ctx, ramBox(ctx)), name: 'ℓ', nameAt: 0.95, nameSide: -1, size: nm(ctx) });
    const R = point(ctx, 'R', RAM.R, 200), M = point(ctx, 'M', RAM.M, -20, { color: K.gold });
    const A = CH8.figure(ctx.scene, { id: 'ramA', paths: [], points: { A: { p: () => S.ramA, nameDeg: 160 } } }, { size: nm(ctx), z: 12 });
    const away = () => [0, (S.ramA[1] + RAM.R[1] + RAM.M[1]) / 3]; // the centroid: labels sit outside the triangle
    const ar = lenSeg(ctx, () => S.ramA, RAM.R, away), am = lenSeg(ctx, RAM.M, () => S.ramA, away);
    const rm = seg(RAM.R, RAM.M, { z: 6 });
    return { mirror, R, M, A, ar, am, rm };
  }
  const RAM_SAY = {
    always: 'Yes. A is on the mirror, so A is its own image, and M is R’s image. By the Reflection Distance Theorem, AR = AM.',
    depends: 'Wherever A sits on ℓ, it is its own image, and M is R’s image. So the Reflection Distance Theorem gives AR = AM every time.',
    never: 'It always is. A is its own image and M is R’s, so the Reflection Distance Theorem gives AR = AM: two equal sides.',
  };
  beat('ram', {
    learn: 'M is the reflection of R through ℓ, and A is a point on ℓ. Must triangle RAM be isosceles? Tap one of the three boxes below.',
    teach: 'Tap whether △RAM must be isosceles.',
    ask: 'M is the reflection of R through ℓ and A is on ℓ. Must △RAM be isosceles?',
    answer: 'Yes, always: A is its own image and M is R’s image, so the Reflection Distance Theorem gives AR = AM.',
  }, async (ctx) => {
    await wipe(ctx);
    S.tf = null; S.pr = null; S.two = null;
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, ramBox(ctx));
    S.ramA = RAM.A.slice();
    const rf = (S.rf = ramFigure(ctx));
    await ctx.play(rf.mirror.show());
    await ctx.play(AnimGroup([rf.R.show({ runTime: 0.5 }), rf.M.show({ runTime: 0.5 }), rf.A.show({ runTime: 0.5 })]));
    await ctx.play(LaggedStart([rf.ar.show(), rf.am.show(), Create(rf.rm, { runTime: 0.8 })], { lagRatio: 0.4 }));
    const w = (S.opts = options(ctx, [{ id: 'always', text: 'Yes, always' }, { id: 'never', text: 'No, never' }, { id: 'depends', text: 'It depends where A is on ℓ' }]));
    await ctx.play(frame(ctx, ramBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'always' });
    tints(ctx, teal('AR', 'AM'));
    say(ctx, RAM_SAY[g] || RAM_SAY.always, 'AR = AM: reflection keeps distance.');
    await ctx.play(w.reveal('always'));
    rf.ar.set({ color: K.teal, label: 'length' });
    rf.am.set({ color: K.teal, label: 'length' });
    await ctx.play(AnimGroup([rf.ar.flash(), rf.am.flash()]));
  });

  // ================================================================== ram-slide: A anywhere on ℓ (habit d)
  const RAM_DONE = 'Wherever A sits on the mirror, AR = AM: triangle RAM is always isosceles.';
  beat('ram-slide', {
    learn: 'Slide the white dot A up and down the mirror. The triangle changes shape, but watch AR and AM.',
    teach: 'Slide A along ℓ; watch AR and AM.',
    ask: 'As A slides along the mirror, what happens to AR and AM?',
    answer: 'The triangle changes shape, but AR and AM stay equal: △RAM is isosceles wherever A is on ℓ.',
  }, async (ctx) => {
    tints(ctx, teal('AR', 'AM'));
    ctx.say();
    if (S.opts) { await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, ramBox(ctx), {}, 0.6)])); S.opts = null; }
    if (ctx.rebuilding) { say(ctx, RAM_DONE, 'AR = AM wherever A is.'); return; }
    const st = ctx.store;
    st.travel = 0;
    let last = S.ramA.slice();
    const w = (S.drag = W.dragPoint(ctx.scene, S.ramA, { bounds: [0, RAM.range[0], 0, RAM.range[1]], label: 'The white dot A on the mirror: slide it up or down' }));
    w.on((v) => {
      S.ramA = [0, v[1]];
      st.travel += Math.abs(v[1] - last[1]);
      last = S.ramA.slice();
      if (st.travel >= 2) say(ctx, RAM_DONE, 'AR = AM wherever A is.');
      ctx.poke();
    });
    await ctx.explore({ done: () => st.travel >= 2 });
    w.lock();
    await leave(ctx);
  });

  // ================================================================== clock: your turn
  function clockFigures(ctx) {
    // the seen clock has ticks and hands but no numerals: he reads it by its hands, as anyone would. The real clock's
    // numerals (path 13 on, before the two hands) write on in gold once the seen clock has folded over
    const realSpec = FIG.clockSpec(11, 40, { numerals: false }), seenSpec = FIG.mirrorSpec(realSpec, 'seen');
    const full = FIG.clockSpec(11, 40), nums = { id: 'real-nums', paths: full.paths.slice(13, -2), points: {} };
    const mirror = CH8.mirror(ctx.scene, CLOCK.line, { clip: within(ctx, CLOCK.box), name: 'ℓ', nameAt: 0.95, nameSide: -1, size: nm(ctx) });
    const seen = CH8.figure(ctx.scene, seenSpec, { width: ctx.narrow ? 1.6 : 2, z: 4 });
    const face = new PathMob(realSpec.paths[0].pts, { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const q = new Label('?', { at: CLOCK.real, size: ctx.narrow ? 30 : 40, color: K.muted, z: 6 });
    return { mirror, seen, face, q, nums };
  }
  const CLOCK_SAY = {
    t1140: 'Yes, 11:40. The mirror swaps left and right: the minute hand on the 4 is really on the 8, and the hour hand is just before 12.',
    t1240: 'Tempting: 20 past flips to 40. But the hour hand flips too: just past 12 becomes just before 12. So it is 11:40, not 12:40.',
    t1120: 'The hour is right, but the minute hand flips too: the 4 in the mirror is really the 8, which means 40 minutes. It is 11:40.',
  };
  beat('clock', {
    learn: 'Your turn. In an old mystery, a man sees a clock in a mirror without realizing it. Its hands seem to say 12:20. Tap the box with the real time.',
    teach: 'Your turn: tap the box with the real time.',
    ask: 'A clock seen in a mirror seems to read 12:20. What time is it really?',
    answer: '11:40: the mirror swaps left and right, so the minute hand on the 4 is really on the 8 (40 minutes), and the hour hand just past 12 is really just before 12.',
  }, async (ctx) => {
    await wipe(ctx);
    S.rf = null; S.drag = null; S.ramA = null;
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, clockBox(ctx));
    const cl = (S.cl = clockFigures(ctx));
    await ctx.play(cl.mirror.show());
    await ctx.play(cl.seen.show({ runTime: 1.4, lag: 0.03 }));
    await ctx.play(AnimGroup([Create(cl.face, { runTime: 0.8 }), Write(cl.q, { runTime: 0.5 })]));
    const w = (S.opts = options(ctx, [{ id: 't1240', text: '12:40' }, { id: 't1140', text: '11:40' }, { id: 't1120', text: '11:20' }], { markWrong: true }));
    await ctx.play(frame(ctx, clockBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't1140' });
    say(ctx, CLOCK_SAY[g] || CLOCK_SAY.t1140, 'The real time is 11:40.');
    await ctx.play(w.reveal('t1140'));
    cl.img = cl.seen.image(CH8.reflector(CLOCK.line), { color: K.gold, names: false, id: 'real' });
    await ctx.play(AnimGroup([fadeAll([cl.q], 0.4), cl.img.arrive({ runTime: 1.8 })]));
    cl.numerals = CH8.figure(ctx.scene, cl.nums, { color: K.gold, width: ctx.narrow ? 1.6 : 2, z: 4 });
    await ctx.play(cl.numerals.show({ runTime: 0.8, lag: 0.05 }));
  });

  // ================================================================== clock-why: left and right swap
  beat('clock-why', {
    learn: 'Each hand’s tip and its image are level and equally far from the mirror. So the 4 and the 8 swap, and so do the two sides of 12.',
    teach: 'Left and right swap: the 4 and the 8.',
    ask: 'Why does the minute hand on the 4 in the mirror mean the 8 on the real clock?',
    answer: 'A point and its image are level and equally far from the mirror on opposite sides, so the 4 (right of center) and the 8 (left of center) swap.',
  }, async (ctx) => {
    ctx.say();
    const cl = S.cl;
    if (S.opts) { await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, clockBox(ctx), {}, 0.6)])); S.opts = null; }
    const tipsSeen = [cl.seen.p('Mi'), cl.seen.p('H')], tipsReal = [cl.img.p('Mi'), cl.img.p('H')];
    cl.joins = tipsSeen.map((p, i) => join(p, tipsReal[i], { z: 5 }));
    await ctx.play(LaggedStart(cl.joins.map((j) => Create(j, { runTime: 0.8 })), { lagRatio: 0.5 }));
    // tick k of the clock spec is path 1 + k: the seen clock's 8 tick is mirrored to where a 4 would be
    const tick = (fig, k) => fig.paths[1 + k];
    await ctx.play(AnimGroup([Indicate(tick(cl.seen, 8), { scale: 1.6, runTime: 0.9 }), Indicate(tick(cl.img, 8), { scale: 1.6, runTime: 0.9 }), Indicate(cl.seen.paths[cl.seen.paths.length - 1], { scale: 1.1, runTime: 0.9 }), Indicate(cl.img.paths[cl.img.paths.length - 1], { scale: 1.1, runTime: 0.9 })]));
    await ctx.play(AnimGroup([Indicate(cl.seen.paths[cl.seen.paths.length - 2], { scale: 1.15, runTime: 0.9 }), Indicate(cl.img.paths[cl.img.paths.length - 2], { scale: 1.15, runTime: 0.9 })]));
  });

  // ================================================================== resolve: back to the woodcut
  beat('resolve', {
    learn: 'Back to the woodcut. ℓ is the perpendicular bisector of CC′ and of WW′, and by the Reflection Distance Theorem, CW = C′W′.',
    teach: 'ℓ bisects CC′, WW′ at 90°; CW = C′W′.',
    ask: 'What does the lesson tell us about the woodcut’s two views?',
    answer: 'The middle line ℓ is the perpendicular bisector of every point-to-image segment, such as CC′ and WW′, and distances match: the steeple-to-windmill distance CW equals C′W′.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cl = null; S.opts = null;
    tints(ctx, teal('CW', 'C′W′'));
    ctx.say();
    frameNow(ctx, woodBox(ctx));
    const wd = (S.wd = woodcut(ctx));
    wd.img = wd.day.image(CH8.reflector(WOOD.line), { color: K.gold, names: false, id: 'night' });
    await ctx.play(AnimGroup([FadeIn(wd.panel, { runTime: 0.6 }), Create(wd.night, { runTime: 0.6 }), ...wd.birds.map((b) => Create(b, { runTime: 0.6 })), wd.mirror.show({ runTime: 0.6 })]));
    await ctx.play(AnimGroup([wd.day.show({ runTime: 1 }), wd.img.arrive({ how: 'fade', runTime: 1 })]));
    const P = (S.wn = woodNames(ctx));
    await ctx.play(showPts([P.C, P.W, P.C1, P.W1]));
    const mC = [0, WOOD.C[1]], mW = [0, WOOD.W[1]];
    const marks = [join(WOOD.C, WOOD.C1, { z: 4 }), join(WOOD.W, WOOD.W1, { z: 4 })];
    await ctx.play(AnimGroup(marks.map((m) => Create(m, { runTime: 0.7 }))));
    const tk = [ticks(ctx, WOOD.C, mC, 1), ticks(ctx, mC, WOOD.C1, 1), ticks(ctx, WOOD.W, mW, 2, { at: 0.75 }), ticks(ctx, mW, WOOD.W1, 2, { at: 0.25 })];
    const sq = [square(ctx, mC, WOOD.C1, [0, 8]), square(ctx, mW, WOOD.W1, [0, -1])];
    await ctx.play(AnimGroup([...tk.map((t) => t.show()), ...sq.map((s) => s.show())]));
    const away = [0, 8];
    const cw = lenSeg(ctx, WOOD.C, WOOD.W, away, { color: K.teal, label: 'length', side: -1, width: 2.5 });
    const cw1 = lenSeg(ctx, WOOD.C1, WOOD.W1, away, { color: K.teal, label: 'length', side: 1, width: 2.5 });
    await ctx.play(AnimGroup([cw.show(), cw1.show()]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'The image $P\'$ of $P$ through a line ℓ: ℓ is the perpendicular bisector of $\\overline{PP\'}$. A point on ℓ is its own image.',
    'To construct $P\'$: an arc about $P$ cuts ℓ at $A$ and $B$; arcs of the same radius about $A$ and $B$ cross at $P\'$.',
    'Reflection Distance Theorem: reflecting two points through a line keeps the distance between them, $AB = A\'B\'$.',
  ];
  beat('takeaway', {
    learn: 'What to keep: what an image is, how to construct one, and the Reflection Distance Theorem: a reflection keeps every distance.',
    teach: 'Takeaway: the three facts to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The image P′ of P through ℓ (ℓ is the perpendicular bisector of PP′; a point on ℓ is its own image), the three-arc construction, and the Reflection Distance Theorem.',
  }, async (ctx) => {
    await wipe(ctx);
    S.wd = null; S.wn = null;
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: a word in block letters and its mirror image. Some things about the word change in the mirror. Which ones stay the same?',
    teach: 'Next: Properties of Isometries.',
    ask: 'When a word is reflected in a mirror, what changes and what stays the same?',
    answer: 'The left-right order and the facing of the letters change; lengths and the sizes of angles stay the same. The next lesson looks at what every such move keeps.',
  }, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    ctx.say();
    frameNow(ctx, TEASER.box);
    const word = (S.word = CH8.figure(ctx.scene, FIG.wordSpec(), { width: 3 }));
    await ctx.play(word.show({ runTime: 1.6, lag: 0.06 }));
    const m = (S.tm = CH8.mirror(ctx.scene, TEASER.line, { name: '', arrows: true, z: 2 }));
    await ctx.play(m.show());
    // a mirror copy starts to fold over the line, and stops on its way
    const R = CH8.reflector(TEASER.line), f = TEASER.fold;
    const H = (x) => R.path(x, f);
    H.kind = 'reflect'; H.path = (x, t) => R.path(x, f * t); H.inverse = () => H; H.lines = [TEASER.line];
    const copy = (S.copy = word.image(H, { color: K.gold, names: false, id: 'word-copy' }));
    await ctx.play(copy.arrive({ runTime: 1.6 }));
  });

  root.LESSON = {
    title: 'Reflections', beats,
    tint: [['ℓ', K.lav, 'text'], ['\\ell', K.lav, 'tex'], ['r', K.pink], ['∡1', K.peri, 'text'], ['∡2', K.peri, 'text'], ['\\measuredangle 1', K.peri, 'tex'], ['\\measuredangle 2', K.peri, 'tex']],
  };
})(window);
