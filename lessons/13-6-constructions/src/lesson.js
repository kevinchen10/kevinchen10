// "Constructions": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure and tool is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and
// before each planned construction (the right triangle, the triangle with an altitude, the centers in Napoleon's
// figure) a beat on what we need and a beat that poses the idea. Every beat carries its own guide {learn, teach, ask,
// answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (euclid) resets
// it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the given leg a (and, in the second puzzle, the side x); pink the given hypotenuse c
// (and the side y; in Napoleon's figure, where c is absent, the centers and the lines that find them); violet the given
// altitude z; teal Napoleon's triangle and its side readouts. Triangles, lines, points, names and right-angle squares
// white; compass arcs, rough sketches, mirror copies and notes gray. The learner's guess yellow, the truth blue; green
// and red only mean right and wrong.
(function (root) {
  const { Dot, Label, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Succession, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { mid, dist, heading } = FIG;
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
  const nameTex = (name) => name.replace(/^([A-Za-z]+)('*)$/, (_, a, q) => `\\mathrm{${a}}${q}`);
  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(nameTex(name), { at: P, size, color: o.nameColor || o.color || K.white, z: 17 });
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
  function polyMob(pts, color = K.white, width = 2, z = 9, o = {}) {
    const m = new PathMob(pts.map(at0), Object.assign({ closed: true, stroke: color, width, z, join: 'round' }, o));
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const circlePts = (c, r, n = 72) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i * 2 * Math.PI / n), c[1] + r * Math.sin(i * 2 * Math.PI / n)]);
  const rightMark = (ctx, v, p, q, color = K.white) => AN.arc(ctx.scene, v, p, q, { right: true, rpx: ctx.narrow ? 10 : 12, color, width: 1.8, label: '', z: 13 });
  const words = (ctx, s, at, color = K.muted, o = {}) => E.Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color, z: 18 }, o));
  const qmark = (ctx, at, color = K.muted) => new Label('?', { at, size: ctx.narrow ? 18 : 22, color, z: 18 });
  // a KaTeX name beside point p, gap px away along heading deg
  function tagTex(ctx, tex, p, deg, color, o = {}) {
    const size = o.size || (ctx.narrow ? 16 : 19);
    const t = new Label(tex, { at: fn(p), size, color, z: 17 });
    t.addUpdater(() => {
      const d = at0(deg) * RAD, g = ((o.gap ?? 12) + 0.42 * size) * ctx.uiScale;
      t.dx = Math.cos(d) * g; t.dy = -Math.sin(d) * g;
    });
    return t;
  }
  // a given length: a thick segment with short end bars and its letter on the left
  function given(ctx, seg, name, color) {
    const [p, q] = seg, h = 0.14;
    const line = new PathMob([p, q], { stroke: color, width: ctx.narrow ? 3 : 3.5, z: 9, cap: 'round' });
    const bars = [p, q].map((e) => new PathMob([[e[0], e[1] - h], [e[0], e[1] + h]], { stroke: color, width: 2, z: 9 }));
    const lab = tagTex(ctx, name, p, 180, color, { gap: 6 });
    const mobs = [line, ...bars, lab];
    return { seg, mobs, show: () => AnimGroup([Create(line, { runTime: 0.7 }), ...bars.map((b) => FadeIn(b, { runTime: 0.4 })), Write(lab, { runTime: 0.5 })]) };
  }
  // a gray wobbly line, as if drawn by hand, from p to q (k changes the wobble)
  function wobble(p, q, k = 1) {
    const n = 14, d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d) || 1, nrm = [-d[1] / L, d[0] / L];
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, w = 0.014 * L * Math.sin(t * Math.PI) * Math.sin(t * 3.3 * k + k);
      return [p[0] + d[0] * t + nrm[0] * w, p[1] + d[1] * t + nrm[1] * w];
    });
  }
  // a rough sketch: wobbly gray lines, letters and a square corner, drawn from points in the sketch's own units, placed
  // at st.at with scale st.s (st may change: the sketch follows it every frame)
  function sketch(ctx, spec, st) {
    const map = (p) => [st.at[0] + st.s * p[0], st.at[1] + st.s * p[1]];
    const mobs = [];
    spec.lines.forEach(([p, q, k, dash], i) => {
      const m = new PathMob(wobble(p, q, k || i + 1).map(map), { stroke: K.muted, width: 1.6, z: 7, cap: 'round', join: 'round', dash: dash ? '5 5' : null });
      m.addUpdater(() => { m.pts = wobble(p, q, k || i + 1).map(map); });
      mobs.push(m);
    });
    if (spec.square) {
      const [v, a, b] = spec.square, ua = [(a[0] - v[0]), (a[1] - v[1])], ub = [(b[0] - v[0]), (b[1] - v[1])];
      const la = Math.hypot(...ua), lb = Math.hypot(...ub), kk = 0.34;
      const sq = () => { const s1 = [v[0] + ua[0] / la * kk, v[1] + ua[1] / la * kk], s2 = [v[0] + ub[0] / lb * kk, v[1] + ub[1] / lb * kk]; return [s1, [s1[0] + s2[0] - v[0], s1[1] + s2[1] - v[1]], s2].map(map); };
      const m = new PathMob(sq(), { stroke: K.muted, width: 1.4, z: 7 });
      m.addUpdater(() => { m.pts = sq(); });
      mobs.push(m);
    }
    const labs = spec.labels.map(([tex, p, deg, color]) => tagTex(ctx, tex, () => map(p), deg, color || K.muted, { size: ctx.narrow ? 13 : 15, gap: 3 }));
    return {
      mobs: [...mobs, ...labs],
      show: () => Succession([LaggedStart(mobs.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.35 }), AnimGroup(labs.map((l) => Write(l, { runTime: 0.4 })))]),
    };
  }
  // a tween of the sketch's place and scale
  const moveSketch = (st, to, runTime = 0.9) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = { at: st.at.slice(), s: st.s }; },
      update: (a) => { st.at = [from.at[0] + (to.at[0] - from.at[0]) * a, from.at[1] + (to.at[1] - from.at[1]) * a]; st.s = from.s + (to.s - from.s) * a; },
    });
  };
  // a mirror copy flipping across the vertical line x = x0 onto its partner: pts are read through the flip
  function flipper(pts, x0, color = K.muted) {
    const st = { k: 1 };
    const at = () => pts.map((p) => [x0 + (p[0] - x0) * st.k, p[1]]);
    const m = new PathMob(at(), { closed: true, stroke: color, width: 1.8, z: 8, dash: '6 5', join: 'round' });
    m.addUpdater(() => { m.pts = at(); });
    const flip = (runTime = 1.2) => new Anim({ runTime }, { update: (a) => { st.k = Math.cos(Math.PI * a); } });
    return { mob: m, flip };
  }
  // the perpendicular at a point p of a horizontal line, drawn with the compass (arcs of r1 along the line, then equal
  // arcs of r2 from those two points) and run by the straightedge from just below p up to `top` units above it
  function perpUp(T, p, r1, r2, top, color = K.white) {
    const C = T.compass, U1 = [p[0] - r1, p[1]], U2 = [p[0] + r1, p[1]], X = [p[0], p[1] + Math.sqrt(r2 * r2 - r1 * r1)];
    const h1 = heading(U1, X), h2 = heading(U2, X);
    const se = C.straightedge(p, X, { span: [-0.35, top], color, arrows: false });
    const anim = Succession([
      C.measure(p, U2, { runTime: 0.3 }), C.arc(p, r1, 166, 194, { runTime: 0.6 }), C.arc(p, r1, -14, 14, { runTime: 0.6 }),
      C.measure(U1, X, { runTime: 0.3 }), C.arc(U1, r2, h1 - 14, h1 + 14, { runTime: 0.6 }), C.arc(U2, r2, h2 - 14, h2 + 14, { runTime: 0.6 }),
      AnimGroup([se.anim], { runTime: 0.8 }),
    ]);
    return { anim, line: se.line, X };
  }
  // top left on a laptop; bottom left on a phone, where the given segments fill the top
  const stepNote = (ctx, box, n, of) => (ctx.narrow
    ? words(ctx, `step ${n} of ${of}`, [box[0] + 0.15, box[1] + 0.2], K.muted, { align: 'left', valign: 'bottom' })
    : words(ctx, `step ${n} of ${of}`, [box[0] + 0.15, box[3] - 0.2], K.muted, { align: 'left', valign: 'top' }));

  // ---- tints: the given lengths have their segments' colors in the words too
  const TINT = [['a', K.gold, 'tex'], ['c', K.pink, 'tex']];
  const TWO_TINT = [['x', K.gold, 'tex'], ['y', K.pink, 'tex'], ['z', K.violet, 'tex']];
  const NAP_TINT = [['Napoleon’s triangle', K.teal, 'text']];

  // ================================================================== the hook: Euclid's first construction
  const EU = WD.EUC;
  beat('euclid', {
    learn: 'Euclid’s first problem in the *Elements*: build an equilateral triangle on AB with only a straightedge and a compass. You’ve seen it.',
    teach: 'Watch the two circles find C.',
    ask: 'What is the first problem Euclid solves in the Elements, and with which tools?',
    answer: 'To construct an equilateral triangle on a given segment AB, with only a straightedge and a compass: the circle about A through B and the circle about B through A cross at C, and CA = AB = CB because each is a radius.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, EU.BOX);
    const T = (S.eu = CH13.construct(ctx.scene, { arcColor: K.muted }));
    S.euA = ptMob(ctx, EU.A, 'A', { dir: 215 }); S.euB = ptMob(ctx, EU.B, 'B', { dir: -35 }); S.euC = ptMob(ctx, EU.C, 'C', { dir: 90 });
    const ab = T.line(EU.A, EU.B, { segment: true, color: K.white });
    await ctx.play(AnimGroup([ab.anim, S.euA.show(), S.euB.show()]));
    await ctx.play(T.circle(EU.A, EU.B, { color: K.muted }).anim);
    await ctx.play(T.circle(EU.B, EU.A, { color: K.muted }).anim);
    await ctx.play(S.euC.show(0.6));
    await ctx.play(T.line(EU.C, EU.A, { segment: true, color: K.white }).anim);
    await ctx.play(T.line(EU.C, EU.B, { segment: true, color: K.white }).anim);
  });

  beat('two-tools', {
    learn: 'Ever since, people have asked what these two tools alone can draw. Each construction is a puzzle. How do you solve a new one?',
    teach: 'Look at the compass and the straightedge.',
    ask: 'What question have mathematicians asked about the straightedge and compass ever since Euclid?',
    answer: 'Exactly which drawings these two tools alone can make. Each construction is a puzzle, and the lesson’s question is how to plan one you have never seen.',
  }, async (ctx) => {
    ctx.say();
    const figure = [S.eu.mobs, S.euA.mobs, S.euB.mobs, S.euC.mobs].flat();
    const box = ctx.narrow ? [-5, -6.3, 5, 3.6] : [-5, -3.6, 10.5, 3.6];
    await ctx.play(AnimGroup([cam(ctx, box, {}, 0.8), ...live(figure).map((m) => E.Transform(m, { opacity: 0.35 }, { runTime: 0.8 }))]));
    const K6 = (S.tools = CH6.compass(ctx.scene, { color: K.muted, z: 6 }));
    const g = ctx.narrow ? K6.glyph([1.3, -5.3], 2.2, 0) : K6.glyph([6.6, -1.2], 2.2, 0);
    const r = ctx.narrow ? K6.ruler([-4.2, -3.9], [0, -3.9]) : K6.ruler([5.4, 2.2], [10.0, 2.2]);
    const gl = words(ctx, 'compass', ctx.narrow ? [2.4, -5.85] : [7.7, -1.8], K.muted);
    const rl = words(ctx, 'straightedge', ctx.narrow ? [-2.1, -5.2] : [7.7, 1.25], K.muted);
    S.toolMobs = [...g.mobs, ...r.mobs, gl, rl];
    await ctx.play(LaggedStart([AnimGroup([g.show({ runTime: 0.7 }), Write(gl, { runTime: 0.5 })]), AnimGroup([r.show({ runTime: 0.7 }), Write(rl, { runTime: 0.5 })])], { lagRatio: 0.5 }));
  });

  // ================================================================== the five moves
  const MOVES = [
    { id: 'copy', name: 'copy a segment' }, { id: 'circle', name: 'draw a circle' }, { id: 'pbis', name: 'perpendicular bisector' },
    { id: 'abis', name: 'bisect an angle' }, { id: 'perp', name: 'perpendicular at a point' },
  ];
  const MOVE_AT = { wide: [[-8.4, 0], [-4.2, 0], [0, 0], [4.2, 0], [8.4, 0]], narrow: [[-2.4, 3.7], [2.4, 3.7], [-2.4, 0], [2.4, 0], [0, -3.7]] };
  const MOVE_BOX = { wide: [-10.4, -2.1, 10.4, 1.8], narrow: [-4.6, -5.6, 4.6, 5.5] };
  function moveCell(ctx, id, c) {
    const T = CH13.construct(ctx.scene, { arcColor: K.muted });
    const at = (x, y) => [c[0] + x, c[1] + y];
    const pre = [], parts = [];
    const seg = (p, q) => { const l = T.line(p, q, { segment: true, color: K.white }); pre.push(l.anim); };
    if (id === 'copy') {
      seg(at(-1.3, 0.9), at(0.2, 0.9));
      seg(at(-1.3, -0.4), at(1.4, -0.4));
      parts.push(T.copy([at(-1.3, 0.9), at(0.2, 0.9)], at(-1.3, -0.4), { ray: [at(-1.3, -0.4), at(1.4, -0.4)] }).anim);
    } else if (id === 'circle') {
      parts.push(T.mark(at(0, -0.1), ''), T.circle(at(0, -0.1), at(1.0, -0.1), { color: K.white }).anim);
    } else if (id === 'pbis') {
      seg(at(-1.0, -0.25), at(1.0, -0.25));
      parts.push(T.perpBisector(at(-1.0, -0.25), at(1.0, -0.25), { r: 1.3, box: [c[0] - 1.6, c[1] - 1.05, c[0] + 1.6, c[1] + 1.4], color: K.white }).anim);
    } else if (id === 'abis') {
      seg(at(-1.2, -0.8), at(1.3, -0.8));
      seg(at(-1.2, -0.8), at(0.7, 1.0));
      parts.push(T.angleBisector(at(-1.2, -0.8), at(1.3, -0.8), at(0.7, 1.0), { r1: 0.9, r2: 0.7, color: K.white }).anim);
    } else {
      seg(at(-1.4, -0.15), at(1.4, -0.15));
      parts.push(T.mark(at(0, -0.15), ''), T.perpAt(at(0, -0.15), at(-1.4, -0.15), at(1.4, -0.15), { r1: 0.55, r2: 0.95, len: 1.05, color: K.white }).anim);
    }
    const m = MOVES.find((x) => x.id === id);
    const lab = words(ctx, m.name, at(0, -1.6), K.muted, { size: ctx.narrow ? 11 : 15 });
    return { T, lab, anim: Succession([AnimGroup(pre), ...parts, Write(lab, { runTime: 0.4 })]) };
  }
  beat('moves', {
    learn: 'Every construction is a chain of a few moves you already know. Here are five of them, each made with the two tools alone.',
    teach: 'Watch the five moves replay.',
    ask: 'Which basic moves with straightedge and compass do we already know?',
    answer: 'Copying a segment, drawing a circle, constructing a segment’s perpendicular bisector, bisecting an angle, and constructing the perpendicular to a line at a point. Every construction in this lesson is a chain of moves like these.',
  }, async (ctx) => {
    ctx.say();
    const old = [S.eu && S.eu.mobs, S.euA && S.euA.mobs, S.euB && S.euB.mobs, S.euC && S.euC.mobs, S.toolMobs];
    await ctx.play(fadeAnim(old, 0.6));
    kill(old);
    const lay = ctx.narrow ? 'narrow' : 'wide';
    camNow(ctx, MOVE_BOX[lay]);
    S.moves = MOVES.map((m, i) => moveCell(ctx, m.id, MOVE_AT[lay][i]));
    await ctx.play(LaggedStart(S.moves.map((c) => c.anim), { lagRatio: 0.45 }));
  });

  // ================================================================== the first puzzle: the right triangle from a and c
  const RT = WD.RT;
  const rtBox = (ctx) => (ctx.narrow ? [-6.9, -3.3, 4.7, 4.3] : RT.BOX);
  const SK1_SMALL = (ctx) => (ctx.narrow ? { at: [-6.0, 2.45], s: 0.5 } : RT.SK_SMALL);
  // the right triangle in its own units: C at the origin, B up a = 3, A along c's foot, 4 to the right
  const SK1 = {
    lines: [[[-0.7, 0], [4.8, 0], 3], [[0, 0], [0, 3], 1], [[0, 3], [4, 0], 2]],
    square: [[0, 0], [1, 0], [0, 1]],
    labels: [['a', [0, 1.5], 180, K.gold], ['c', [2, 1.5], 40, K.pink], ['\\mathrm{C}', [0, 0], 225], ['\\mathrm{B}', [0, 3], 135], ['\\mathrm{A}', [4, 0], -60]],
  };
  beat('task', {
    learn: 'Here’s a puzzle. Given the two lengths $a$ and $c$, construct a right triangle whose hypotenuse is $c$ and one of whose legs is $a$.',
    teach: 'Look at the two given lengths.',
    ask: 'What does the first construction puzzle ask for?',
    answer: 'A right triangle whose hypotenuse has the given length c and one of whose legs has the given length a (here a = 3 and c = 5).',
  }, async (ctx) => {
    ctx.say();
    const old = (S.moves || []).map((c) => [c.T.mobs, c.lab]);
    await ctx.play(fadeAnim(old, 0.6));
    kill(old); S.moves = null;
    camNow(ctx, rtBox(ctx));
    S.ga = given(ctx, RT.GA, 'a', K.gold);
    S.gc = given(ctx, RT.GC, 'c', K.pink);
    await ctx.play(LaggedStart([S.ga.show(), S.gc.show()], { lagRatio: 0.5 }));
  });

  beat('start-need', {
    learn: 'But the segments don’t say what to draw first, or where the right angle sits. What could show us where to start?',
    teach: 'Look at the empty space.',
    ask: 'Why can’t we start drawing at once?',
    answer: 'The given segments only fix lengths: they say nothing about where the triangle sits, which part to draw first, or where the right angle goes. Something has to show us where to start.',
  }, async (ctx) => {
    ctx.say();
    S.q1 = qmark(ctx, [-1.2, -1.0]);
    await ctx.play(FadeIn(S.q1, { runTime: 0.5 }));
    await ctx.play(Indicate(S.q1, { scale: 1.5, runTime: 0.8 }));
  });

  beat('sketch', {
    learn: 'A quick sketch of the finished figure: right angle at C, leg $a$ up to B, and hypotenuse $c$ from B to A.',
    teach: 'Look at the rough sketch.',
    ask: 'What is the first thing to do before an original construction?',
    answer: 'Sketch roughly how the finished figure will look: here a right triangle with the right angle at C on a base line, leg a going up from C to B, and hypotenuse c from B down to A on the base. Its parts show what to draw first.',
  }, async (ctx) => {
    ctx.say();
    await ctx.wait(0.4); // a breath after the question of the beat before
    await ctx.play(fadeAnim([S.q1], 0.4));
    kill(S.q1); S.q1 = null;
    S.sk1st = { at: ctx.narrow ? [-1.4, -2.3] : RT.SK_BIG.at.slice(), s: RT.SK_BIG.s };
    S.sk1 = sketch(ctx, SK1, S.sk1st);
    await ctx.play(S.sk1.show());
  });

  beat('step-1', {
    learn: 'The sketch puts the right angle on the base. Step 1: draw a line for the base, call it $\\ell$, and mark a point C on it for the right angle.',
    teach: 'Watch $\\ell$ and C appear.',
    ask: 'What is step 1, and why?',
    answer: 'Draw a base line ℓ and put a point C on it: the sketch shows the right angle sits at C, on the base.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(moveSketch(S.sk1st, SK1_SMALL(ctx), 0.9));
    const T = (S.rt = CH13.construct(ctx.scene, { arcColor: K.muted }));
    const box = rtBox(ctx);
    const l = T.line([box[0] + 0.1, RT.ELL], [box[2] - 0.2, RT.ELL], { box: [box[0] + 0.1, box[1], box[2] - 0.2, box[3]], color: K.white });
    S.ell = l.line;
    S.ellLab = new Label('\\ell', { at: [box[2] - 0.55, RT.ELL + 0.32], size: ctx.narrow ? 17 : 20, color: K.white, z: 17 });
    await ctx.play(l.anim);
    await ctx.play(Write(S.ellLab, { runTime: 0.4 }));
    S.C = ptMob(ctx, RT.C, 'C', { dir: 225 });
    await ctx.play(S.C.show(0.6));
  });

  beat('step-2', {
    learn: 'Step 2: construct the line through C perpendicular to $\\ell$. Here’s why: in the sketch, leg $a$ stands on the base at a right angle.',
    teach: 'Watch the perpendicular rise.',
    ask: 'What is step 2, and why?',
    answer: 'Construct the line through C perpendicular to ℓ (an arc about C cuts ℓ twice; equal arcs from those points cross above C). Leg a must lie along it, because the right angle is at C.',
  }, async (ctx) => {
    ctx.say();
    const P = perpUp(S.rt, RT.C, RT.R1, RT.R2, RT.a + 0.35);
    S.perp = P.line;
    await ctx.play(P.anim);
    S.sqC = rightMark(ctx, RT.C, [RT.C[0] + 1, RT.C[1]], [RT.C[0], RT.C[1] + 1]);
    await ctx.play(S.sqC.show());
  });

  beat('step-3', {
    learn: 'Step 3: open the compass to length $a$, set its point on C and mark B on the perpendicular. Now leg BC is exactly $a$ long.',
    teach: 'Watch the compass copy length $a$.',
    ask: 'What is step 3?',
    answer: 'Open the compass to the given length a, put its point on C and mark B where the arc crosses the perpendicular: BC = a.',
  }, async (ctx) => {
    ctx.say();
    const c = S.rt.copy(RT.GA, RT.C, { ray: [RT.C, RT.B] }, { color: K.white });
    await ctx.play(c.anim);
    S.B = ptMob(ctx, RT.B, 'B', { dir: 180 });
    S.BC = segMob(RT.C, RT.B, K.gold, ctx.narrow ? 3 : 3.5, 11);
    await ctx.play(AnimGroup([S.B.show(0.5), Create(S.BC, { runTime: 0.7 })]));
  });

  const WHERE_ITEMS = [{ id: 'fromb', text: 'On ℓ, at distance c from B' }, { id: 'fromc', text: 'On ℓ, at distance c from C' }, { id: 'froma', text: 'On ℓ, at distance a from C' }];
  const WHERE_SAY = {
    fromb: 'Right. The hypotenuse runs from B to A, so A is the point of $\\ell$ at distance $c$ from B.',
    fromc: 'CA is the other leg, not the hypotenuse. The hypotenuse $c$ joins B to A, so measure $c$ from B.',
    froma: 'That would make CA = $a$, another leg. The hypotenuse $c$ joins B to A, so swing $c$ from B.',
  };
  beat('where-a', {
    learn: 'The last corner, A, lies somewhere on $\\ell$. How can the compass find exactly where?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Where is the third corner A, and how does the compass find it?',
    answer: 'On ℓ, at distance c from B: the hypotenuse c joins B to A, so an arc of radius c about B finds A where it crosses ℓ. (Not c from C: CA is a leg.)',
  }, async (ctx) => {
    ctx.say();
    S.q2 = qmark(ctx, [1.0, RT.ELL + 0.45]);
    await ctx.play(FadeIn(S.q2, { runTime: 0.4 }));
    const w = (S.whereW = options(ctx, WHERE_ITEMS));
    await ctx.play(group([cam(ctx, rtBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'fromb' });
    say(ctx, WHERE_SAY[g] || WHERE_SAY.fromb, 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('fromb'));
    await ctx.wait(1.2);
  });

  beat('step-4', {
    learn: 'Step 4: with center B and radius $c$, swing an arc to $\\ell$. It crosses at A, so draw BA. The other crossing, A′, gives a mirror copy.',
    teach: 'Watch the arc of radius $c$ cross $\\ell$.',
    ask: 'What is step 4, and what is the second crossing A′?',
    answer: 'Open the compass to c, put its point on B and swing an arc to ℓ: it crosses at A (and draw BA). It also crosses at A′ on the other side of C; triangle A′BC is the mirror image of ABC across the perpendicular, the same triangle flipped.',
  }, async (ctx) => {
    ctx.say();
    const w = S.whereW; S.whereW = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.q2], 0.4), cam(ctx, rtBox(ctx), {}, 0.7)]));
    kill(S.q2); S.q2 = null;
    const box = rtBox(ctx);
    const c = S.rt.copy(RT.GC, RT.B, { line: [[box[0], RT.ELL], [box[2], RT.ELL]] }, { colors: [K.muted, K.white] });
    await ctx.play(c.anim);
    S.A = ptMob(ctx, RT.A, 'A', { dir: -60 });
    S.A2 = ptMob(ctx, RT.A2, 'A′', { dir: -90, color: K.muted });
    S.BA = segMob(RT.B, RT.A, K.pink, ctx.narrow ? 3 : 3.5, 11);
    await ctx.play(AnimGroup([S.A.show(0.5), S.A2.show(0.5), Create(S.BA, { runTime: 0.8 })]));
    S.mirror = flipper([RT.A2, RT.B, RT.C], RT.C[0]);
    await ctx.play(Create(S.mirror.mob, { runTime: 0.8 }));
    await ctx.play(S.mirror.flip(1.3));
    await ctx.play(FadeOut(S.mirror.mob, { runTime: 0.5 }));
    kill(S.mirror.mob);
  });

  beat('check', {
    learn: 'Check it: $\\measuredangle C = 90°$, BC $= a$ and BA $= c$. Sketch, plan, then build from moves you know: that’s the whole method.',
    teach: 'Read the three measurements.',
    ask: 'How do we know the construction worked, and what is the method?',
    answer: 'The angle at C is 90° (by step 2), BC = a = 3 (step 3) and BA = c = 5 (step 4), so it is the right triangle asked for; CA comes out 4. The method: sketch the finished figure, plan from it, build from known moves.',
  }, async (ctx) => {
    ctx.say();
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'angC', label: '\\measuredangle \\mathrm{C}', value: () => FIG.angle(RT.C, RT.B, RT.A), unit: '°', dp: 0 },
      { id: 'BC', label: '\\mathrm{BC}', value: () => dist(RT.B, RT.C), dp: 2, color: K.gold },
      { id: 'BA', label: '\\mathrm{BA}', value: () => dist(RT.B, RT.A), dp: 2, color: K.pink },
    ]));
    await ctx.play(group([cam(ctx, rtBox(ctx), R.inset(), 0.7), R.show()]));
    await ctx.play(AnimGroup([S.sqC.flash(), segFlash(RT.C, RT.B, K.gold), segFlash(RT.B, RT.A, K.pink)]));
  });

  // ================================================================== the second puzzle: two sides and an altitude
  const TW = WD.TWO;
  const SK2 = {
    lines: [[[-2.5, 0], [3.3, 0], 3], [[0, 2.4], [-1.8, 0], 1], [[0, 2.4], [2.683, 0], 2], [[0, 2.4], [0, 0], 4, true]],
    square: [[0, 0], [1, 0], [0, 1]],
    labels: [['x', [-0.9, 1.2], 160, K.gold], ['y', [1.34, 1.2], 30, K.pink], ['z', [0, 1.0], 0, K.violet], ['\\mathrm{V}', [0, 2.4], 90]],
  };
  const twoBox = (ctx) => (ctx.narrow ? [-4.4, -3.0, 4.4, 4.4] : TW.BOX);
  const SK2_SMALL = (ctx) => (ctx.narrow ? { at: [0.9, 3.15], s: 0.42 } : TW.SK_SMALL);
  beat('two-task', {
    learn: 'A second puzzle: build a triangle with sides $x$ and $y$ whose altitude to the third side is $z$. Again, the pieces don’t say where to start.',
    teach: 'Look at the three given lengths.',
    ask: 'What does the second construction puzzle ask for?',
    answer: 'A triangle with two sides of the given lengths x and y and with the altitude to its third side of the given length z (here x = 3, y = 3.6, z = 2.4).',
  }, async (ctx) => {
    ctx.tint(TWO_TINT);
    ctx.say();
    const R = S.read; S.read = null;
    if (R) await ctx.play(R.hide());
    await wipe(ctx, 0.6);
    for (const k of ['ga', 'gc', 'sk1', 'sk1st', 'rt', 'ell', 'ellLab', 'C', 'perp', 'sqC', 'B', 'BC', 'A', 'A2', 'BA', 'mirror']) S[k] = null;
    camNow(ctx, twoBox(ctx));
    S.gx = given(ctx, TW.GX, 'x', K.gold);
    S.gz = given(ctx, TW.GZ, 'z', K.violet);
    S.gy = given(ctx, TW.GY, 'y', K.pink);
    await ctx.play(LaggedStart([S.gx.show(), S.gy.show(), S.gz.show()], { lagRatio: 0.45 }));
  });

  beat('two-sketch', {
    learn: 'So sketch it first. The altitude $z$ drops from the top corner V to the third side’s line at a right angle, and $x$ and $y$ run from V to that line.',
    teach: 'Look at the rough sketch.',
    ask: 'What does a rough sketch of the second puzzle show?',
    answer: 'A triangle with top corner V, its third side on a line; the altitude z runs from V down to that line at a right angle, and the sides x and y run from V down to the same line.',
  }, async (ctx) => {
    ctx.say();
    S.sk2st = { at: TW.SK_BIG.at.slice(), s: TW.SK_BIG.s };
    S.sk2 = sketch(ctx, SK2, S.sk2st);
    await ctx.play(S.sk2.show());
  });

  beat('two-steps', {
    learn: 'Draw a line $\\ell$ for the third side and mark F, where the altitude will land. Construct the perpendicular at F and copy $z$ up it to V.',
    teach: 'Watch V land $z$ above $\\ell$.',
    ask: 'How is the top corner V placed?',
    answer: 'Draw a line ℓ for the third side, mark F on it, construct the perpendicular to ℓ at F, and copy z from F up the perpendicular: that point is V, at distance z from ℓ, so the altitude from V is z.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(moveSketch(S.sk2st, SK2_SMALL(ctx), 0.9));
    const T = (S.tw = CH13.construct(ctx.scene, { arcColor: K.muted }));
    const box = twoBox(ctx);
    const l = T.line([box[0] + 0.1, TW.ELL], [box[2] - 0.1, TW.ELL], { box: [box[0] + 0.1, box[1], box[2] - 0.1, box[3]], color: K.white });
    S.ell2 = new Label('\\ell', { at: [box[2] - 0.45, TW.ELL + 0.32], size: ctx.narrow ? 17 : 20, color: K.white, z: 17 });
    await ctx.play(AnimGroup([l.anim, Write(S.ell2, { runTime: 0.5 })]));
    S.F = ptMob(ctx, TW.F, 'F', { dir: -60 });
    await ctx.play(S.F.show(0.5));
    const P = perpUp(T, TW.F, 0.9, 1.5, TW.z + 0.5);
    await ctx.play(P.anim);
    S.sqF = rightMark(ctx, TW.F, [TW.F[0] + 1, TW.F[1]], [TW.F[0], TW.F[1] + 1]);
    await ctx.play(S.sqF.show());
    await ctx.play(T.copy(TW.GZ, TW.F, { ray: [TW.F, TW.V] }).anim);
    S.V = ptMob(ctx, TW.V, 'V', { dir: 180 });
    S.FV = segMob(TW.F, TW.V, K.violet, ctx.narrow ? 3 : 3.5, 11);
    await ctx.play(AnimGroup([S.V.show(0.5), Create(S.FV, { runTime: 0.7 })]));
  });

  beat('two-arcs', {
    learn: 'From V, swing an arc of radius $x$ and one of radius $y$ down to $\\ell$. Each arc crosses $\\ell$ twice, once on each side of F.',
    teach: 'Watch the arcs of $x$ and $y$ cross $\\ell$.',
    ask: 'Where can the other two corners go?',
    answer: 'On ℓ, at distance x or y from V: the arc of radius x about V crosses ℓ at two points (gold), the arc of radius y at two more (pink), one on each side of F.',
  }, async (ctx) => {
    ctx.say();
    const box = twoBox(ctx), L = [[box[0], TW.ELL], [box[2], TW.ELL]];
    await ctx.play(S.tw.copy(TW.GX, TW.V, { line: L }, { colors: [K.gold, K.gold] }).anim);
    await ctx.play(S.tw.copy(TW.GY, TW.V, { line: L }, { colors: [K.pink, K.pink] }).anim);
  });

  const COUNT_ITEMS = [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'four', text: '4' }];
  const COUNT_SAY = {
    two: 'Right: two shapes. There are four ways to pick, but they come in mirror-image pairs.',
    four: 'There are four ways to pick, but they come in mirror pairs, and a mirror image has the same shape. That leaves two.',
    one: 'There’s a real choice: the two crossings can lie on opposite sides of F or on the same side. That gives two shapes.',
  };
  beat('count-guess', {
    learn: 'Join V to one gold crossing and one pink crossing, and the triangle is done. How many differently shaped triangles can you make?',
    teach: 'Tap 1, 2 or 4 in the boxes below.',
    ask: 'Choosing one gold and one pink crossing, how many differently shaped triangles can be made?',
    answer: 'Two. There are 2 × 2 = 4 ways to choose, but they come in mirror-image pairs (flip across the line VF), and a mirror image is the same shape: crossings on opposite sides of F give one shape, on the same side another.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.countW = options(ctx, COUNT_ITEMS, { layout: 'row' }));
    await ctx.play(group([cam(ctx, twoBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'two' });
    say(ctx, COUNT_SAY[g] || COUNT_SAY.two, 'Watch the two shapes on the next step.');
    await ctx.play(w.reveal('two'));
    await ctx.wait(1.2);
  });

  // one panel of the two shapes: ℓ, the triangle (x gold, y pink), the altitude z dashed violet, its mirror flipping on
  function shapePanel(ctx, o, pts, name) {
    const sh = (p) => [p[0] + o[0], p[1] + o[1]];
    const [V, X, Y] = pts.map(sh), Fp = sh(TW.F);
    const mobs = {
      ell: segMob(sh([-2.95, TW.ELL]), sh([2.95, TW.ELL]), K.white, 1.6, 6),
      x: segMob(V, X, K.gold, lw(ctx) + 0.6, 10), y: segMob(V, Y, K.pink, lw(ctx) + 0.6, 10), base: segMob(X, Y, K.white, lw(ctx) + 0.4, 10),
      z: segMob(V, Fp, K.violet, 2, 9, '6 5'),
      name: words(ctx, name, sh([0, TW.ELL - (ctx.narrow ? 1.0 : 0.85)]), K.muted, { size: ctx.narrow ? 13 : 15 }),
    };
    // F (where the altitude lands) and V (the top corner), named as in the construction
    const pF = ptMob(ctx, Fp, 'F', { dir: -90, r: 2.5 }), pV = ptMob(ctx, V, 'V', { dir: 90, r: 2.5 });
    const mir = flipper([V, sh([-pts[1][0], TW.ELL]), sh([-pts[2][0], TW.ELL])], o[0]);
    const sq = rightMark(ctx, Fp, sh([1, TW.ELL]), V);
    return { mobs, mir, sq, pF, pV };
  }
  beat('two-shapes', {
    learn: 'Crossings on opposite sides of F give one shape (acute here); on the same side, an obtuse one. Both have sides $x$ and $y$ and altitude $z$.',
    teach: 'Compare the two triangles.',
    ask: 'What are the two different triangles?',
    answer: 'With the x and y crossings on opposite sides of F the triangle is acute here (F lies on its base); with both on one side it is always obtuse (F lies outside the base). Each has sides x and y and altitude z; the other two choices are their mirror images.',
  }, async (ctx) => {
    ctx.say();
    const w = S.countW; S.countW = null;
    if (w) await ctx.play(w.hide());
    await wipe(ctx, 0.6);
    for (const k of ['gx', 'gy', 'gz', 'sk2', 'sk2st', 'tw', 'ell2', 'F', 'sqF', 'V', 'FV']) S[k] = null;
    const lay = ctx.narrow ? 'narrow' : 'wide';
    camNow(ctx, TW.PBOX[lay]);
    S.panels = [shapePanel(ctx, TW.PANELS[lay][0], TW.ACUTE, 'acute'), shapePanel(ctx, TW.PANELS[lay][1], TW.OBTUSE, 'obtuse')];
    for (const P of S.panels) {
      const m = P.mobs;
      await ctx.play(AnimGroup([Create(m.ell, { runTime: 0.5 }), Create(m.z, { runTime: 0.5 }), P.sq.show(), P.pF.show(0.5), P.pV.show(0.5)]));
      await ctx.play(LaggedStart([Create(m.x, { runTime: 0.5 }), Create(m.y, { runTime: 0.5 }), Create(m.base, { runTime: 0.5 })], { lagRatio: 0.4 }));
      await ctx.play(Write(m.name, { runTime: 0.5 }));
    }
    await ctx.play(AnimGroup(S.panels.map((P) => Create(P.mir.mob, { runTime: 0.6 }))));
    await ctx.play(AnimGroup(S.panels.map((P) => P.mir.flip(1.3))));
    await ctx.play(AnimGroup(S.panels.map((P) => FadeOut(P.mir.mob, { runTime: 0.5 }))));
    kill(S.panels.map((P) => P.mir.mob));
  });

  // ================================================================== another way: the semicircle method (your turn)
  const YT = WD.YT;
  const ytBox = () => YT.BOX;
  beat('another-way', {
    learn: 'There’s often another way. Same $a$ and $c$: draw BA of length $c$, find its midpoint M, and draw the circle about M through B and A.',
    teach: 'Watch the first three steps.',
    ask: 'How does the second method start?',
    answer: 'Step 1: draw BA = c (copy c onto a line from B). Step 2: construct the perpendicular bisector of BA to find its midpoint M. Step 3: draw the circle about M through B and A.',
  }, async (ctx) => {
    ctx.tint(TINT);
    ctx.say();
    await wipe(ctx, 0.6);
    S.panels = null;
    camNow(ctx, ytBox(ctx));
    S.ya = given(ctx, YT.GA, 'a', K.gold);
    S.yc = given(ctx, YT.GC, 'c', K.pink);
    await ctx.play(LaggedStart([S.ya.show(), S.yc.show()], { lagRatio: 0.4 }));
    const T = (S.yt = CH13.construct(ctx.scene, { arcColor: K.muted }));
    const box = ytBox(ctx);
    let note = (S.note = stepNote(ctx, box, 1, 5));
    await ctx.play(Write(note, { runTime: 0.4 }));
    S.yB = ptMob(ctx, YT.B, 'B', { dir: 200 });
    const l = T.line([YT.B[0] - 0.9, YT.B[1]], [box[2] - 0.2, YT.B[1]], { box: [YT.B[0] - 0.9, box[1], box[2] - 0.2, box[3]], color: K.white, arrows: false });
    await ctx.play(AnimGroup([l.anim, S.yB.show(0.5)]));
    await ctx.play(T.copy(YT.GC, YT.B, { ray: [YT.B, [box[2], YT.B[1]]] }).anim);
    S.yA = ptMob(ctx, YT.A, 'A', { dir: -20 });
    S.yBA = segMob(YT.B, YT.A, K.pink, ctx.narrow ? 3 : 3.5, 11);
    await ctx.play(AnimGroup([S.yA.show(0.5), Create(S.yBA, { runTime: 0.6 })]));
    const swap = async (n) => { const nn = stepNote(ctx, box, n, 5); await ctx.play(AnimGroup([FadeOut(note, { runTime: 0.3 }), Write(nn, { runTime: 0.4 })])); kill(note); note = S.note = nn; };
    await swap(2);
    const pb = T.perpBisector(YT.B, YT.A, { box: [box[0], box[1] + 0.1, box[2], 1.7], color: K.lav });
    await ctx.play(pb.anim);
    S.yM = ptMob(ctx, YT.M, 'M', { dir: -45 });
    await ctx.play(S.yM.show(0.5));
    await ctx.play(AnimGroup([T.clear(), fadeAnim([pb.line.mobs], 0.6)]));
    await swap(3);
    const c = T.circle(YT.M, YT.A, { color: K.white });
    S.yCirc = c.mob;
    await ctx.play(c.anim);
  });

  beat('another-c', {
    learn: 'Then open the compass to $a$ and swing an arc from B. It meets the circle at C. Draw BC and CA, and the triangle is done.',
    teach: 'Watch the arc of radius $a$ find C.',
    ask: 'How does the second method finish?',
    answer: 'Step 4: an arc of radius a about B meets the circle at C. Step 5: draw BC and CA. BC = a and BA = c; CA comes out 4.',
  }, async (ctx) => {
    ctx.say();
    const box = ytBox(ctx);
    const swap = async (n) => { const old = S.note, nn = stepNote(ctx, box, n, 5); await ctx.play(AnimGroup([old && FadeOut(old, { runTime: 0.3 }), Write(nn, { runTime: 0.4 })].filter(Boolean))); kill(old); S.note = nn; };
    await swap(4);
    await ctx.play(S.yt.copy(YT.GA, YT.B, { circle: [YT.M, YT.R] }, { pick: 'last' }).anim);
    S.yC = ptMob(ctx, YT.C, 'C', { dir: 115 });
    await ctx.play(S.yC.show(0.5));
    await swap(5);
    S.yBC = segMob(YT.B, YT.C, K.gold, ctx.narrow ? 3 : 3.5, 11);
    S.yCA = segMob(YT.C, YT.A, K.white, lw(ctx) + 0.4, 11);
    await ctx.play(LaggedStart([Create(S.yBC, { runTime: 0.6 }), Create(S.yCA, { runTime: 0.6 })], { lagRatio: 0.5 }));
  });

  const YT_ITEMS = [{ id: 'semi', text: 'It’s inscribed in a semicircle' }, { id: 'perp', text: 'We drew a perpendicular at C' }, { id: 'iso', text: '△BMC is isosceles' }];
  const YT_SAY = {
    semi: 'Right: $\\angle C$ is inscribed in a semicircle. The next step shows why that makes it a right angle.',
    perp: 'That was the first method. This one never drew a perpendicular at C: here the right angle comes from the circle.',
    iso: '△BMC is isosceles (MB = MC), but that alone doesn’t make $\\angle C$ a right angle. The reason is the semicircle.',
  };
  beat('your-turn', {
    learn: 'Your turn. When BC and CA are drawn, how do we know that $\\angle C$ is a right angle?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'In the second method, how do we know that ∠C is a right angle?',
    answer: 'It is inscribed in a semicircle: BA passes through the center M, so it is a diameter, and an angle inscribed in a semicircle is a right angle (Semicircle Corollary). Tempting but wrong: “we drew a perpendicular at C”, which was the first method.',
  }, async (ctx) => {
    ctx.say();
    // the ? inside ∠C, between CB and the dashed MC that the third box is about
    S.yq = qmark(ctx, [YT.C[0] - 0.18, YT.C[1] - 0.8]);
    S.yMC = segMob(YT.M, YT.C, K.muted, 1.4, 8, '5 5');
    await ctx.play(AnimGroup([FadeIn(S.yq, { runTime: 0.4 }), Create(S.yMC, { runTime: 0.6 })]));
    const w = (S.ytW = options(ctx, YT_ITEMS, { markWrong: true }));
    await ctx.play(group([cam(ctx, ytBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'semi' });
    say(ctx, YT_SAY[g] || YT_SAY.semi, 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('semi'));
    await ctx.wait(1.2);
  });

  // the half of the circle on C's side, as a path from B over the top to A
  const halfPts = () => Array.from({ length: 49 }, (_, i) => [YT.M[0] - YT.R * Math.cos(i * Math.PI / 48), YT.M[1] + YT.R * Math.sin(i * Math.PI / 48)]);
  beat('your-turn-why', {
    learn: 'BA passes through the center M, so it’s a diameter, and $\\angle BCA$ is inscribed in a semicircle. By the Semicircle Corollary, it’s 90°.',
    teach: 'Watch the semicircle make the right angle.',
    ask: 'Why is ∠BCA a right angle?',
    answer: 'BA passes through the circle’s center M, so BA is a diameter; ∠BCA has its vertex on the circle and intercepts the half circle across from it, so it is inscribed in a semicircle, and by the Semicircle Corollary it measures 90°.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.yq, S.yMC], 0.4), cam(ctx, ytBox(ctx), {}, 0.7)]));
    kill(S.yq, S.yMC); S.yq = null; S.yMC = null;
    await ctx.play(AnimGroup([segFlash(YT.B, YT.A, K.white, 0.9), S.yM.flash()]));
    S.half = new PathMob(halfPts(), { stroke: K.truth, width: 4, z: 5, cap: 'round' });
    await ctx.play(Create(S.half, { runTime: 0.9 }));
    S.ySq = rightMark(ctx, YT.C, YT.B, YT.A);
    await ctx.play(S.ySq.show());
    await ctx.play(S.ySq.flash());
  });

  beat('your-turn-trap', {
    learn: '“We drew a perpendicular at C” fits the first method. Here C is just where the arc of radius $a$ met the circle: the circle made $\\angle C$ right.',
    teach: 'Look where the arc meets the circle.',
    ask: 'Why is “we drew a perpendicular at C” the wrong reason here?',
    answer: 'That was the first method, where step 2 constructed the perpendicular on purpose. In this method no line at C was constructed: C is only where the arc of radius a about B crosses the circle, and the right angle comes from the semicircle.',
  }, async (ctx) => {
    ctx.say();
    const arc = new PathMob(Array.from({ length: 25 }, (_, i) => { const h = (40 + i * 1.5) * RAD; return [YT.B[0] + YT.a * Math.cos(h), YT.B[1] + YT.a * Math.sin(h)]; }), { stroke: K.gold, width: 3, z: 6, cap: 'round' });
    S.yArc = arc;
    await ctx.play(Create(arc, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Indicate(S.yC.mobs, { scale: 1.6, runTime: 0.8 }), Indicate(S.half, { scale: 1.02, runTime: 0.8 })]));
    await ctx.play(S.ySq.flash());
  });

  // ================================================================== Napoleon's discovery
  const NP = WD.NAP;
  const napBox = (ctx) => (ctx.narrow ? [-5.0, -6.3, 5.4, 3.7] : NP.BOX);
  const inside = (p) => heading(p, FIG.centroid(NP.A, NP.B, NP.C));
  const SIDES = [['AB', 'A', 'B'], ['BC', 'B', 'C'], ['CA', 'C', 'A']];
  beat('napoleon', {
    learn: 'Napoleon, emperor of France and an amateur mathematician, may have been first to notice what comes next. Start with a scalene triangle.',
    teach: 'Look at the new triangle.',
    ask: 'Who may have first noticed the construction that comes next, and what does it start from?',
    answer: 'Napoleon, emperor of France and an amateur mathematician especially fond of geometry. It starts from a triangle whose three sides are all different (scalene).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    for (const k of ['ya', 'yc', 'yt', 'note', 'yB', 'yA', 'yBA', 'yM', 'yCirc', 'yC', 'yBC', 'yCA', 'half', 'ySq', 'yArc', 'yq', 'yMC']) S[k] = null;
    camNow(ctx, napBox(ctx));
    const P = { A: NP.A, B: NP.B, C: NP.C };
    S.nSides = SIDES.map(([, p, q]) => segMob(P[p], P[q], K.white, lw(ctx) + 0.2, 10));
    S.nPts = Object.fromEntries(['A', 'B', 'C'].map((k) => [k, ptMob(ctx, P[k], k, { dir: inside(P[k]) + 180, r: 4, off: 2 })]));
    await ctx.play(AnimGroup([LaggedStart(S.nSides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...Object.values(S.nPts).map((p) => p.show())]));
  });

  beat('napoleon-build', {
    learn: 'On each side, construct an equilateral triangle facing outward, just as Euclid did: two arcs, each with that side as radius.',
    teach: 'Watch the three equilateral triangles.',
    ask: 'How are the three outward equilateral triangles constructed?',
    answer: 'Exactly like Euclid’s first construction: for each side, arcs with that side as radius about its two ends cross outside the triangle, and the two new sides join the crossing to the ends.',
  }, async (ctx) => {
    ctx.say();
    const P = { A: NP.A, B: NP.B, C: NP.C };
    const T = (S.nb = CH13.construct(ctx.scene, { arcColor: K.muted }));
    for (const [, p, q] of SIDES) await ctx.play(T.equilateral(P[p], P[q], { side: -1, color: K.white }).anim);
    await ctx.play(T.clear());
  });

  const eqCenter = (id) => NP.cen[id];
  beat('center-need', {
    learn: 'Next, find the center of each equilateral triangle. But a triangle has four kinds of center. Which one do we need here?',
    teach: 'Look at the three new triangles.',
    ask: 'What does the next step need, and what makes it a question?',
    answer: 'The center of each equilateral triangle; but a triangle has four kinds of center (circumcenter, incenter, centroid, orthocenter), so we must decide which to construct.',
  }, async (ctx) => {
    ctx.say();
    S.nq = SIDES.map(([id]) => qmark(ctx, eqCenter(id)));
    await ctx.play(LaggedStart(S.nq.map((q) => FadeIn(q, { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  const CEN_ITEMS = [{ id: 'any', text: 'Any: they’re all the same point' }, { id: 'cen', text: 'Only the centroid' }, { id: 'circ', text: 'Only the circumcenter' }];
  const CEN_SAY = {
    any: 'Right. In an equilateral triangle the four centers are one point, so the easiest lines to construct will do.',
    other: 'In an equilateral triangle the four centers are one point, so any of them works. We’ll use the easiest lines to construct.',
  };
  beat('center-idea', {
    learn: 'Recall the four: circumcenter, incenter, centroid, orthocenter. Which one should we construct in each of the three new triangles?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Which center of an equilateral triangle should be constructed?',
    answer: 'Any of them: in an equilateral triangle the circumcenter, incenter, centroid and orthocenter are the same point, so the easiest lines to construct will do.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.cenW = options(ctx, CEN_ITEMS));
    await ctx.play(group([cam(ctx, napBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'any' });
    say(ctx, g === 'any' ? CEN_SAY.any : CEN_SAY.other, 'Watch the centers on the next step.');
    await ctx.play(w.reveal('any'));
    await ctx.wait(1.2);
  });

  beat('center-do', {
    learn: 'In each, construct the perpendicular bisectors of two sides. They meet at its circumcenter, which here is also its centroid: the center.',
    teach: 'Watch the three centers appear.',
    ask: 'How is the center of each equilateral triangle found?',
    answer: 'Construct the perpendicular bisectors of two of its sides: they meet at its circumcenter (Circumcircle Theorem). In an equilateral triangle each one passes through the opposite corner, which is equally far from that side’s ends (Equidistant Points Theorem), so it is also a median, and the circumcenter is also the centroid: the center.',
  }, async (ctx) => {
    ctx.say();
    const w = S.cenW; S.cenW = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.nq, 0.4), cam(ctx, napBox(ctx), {}, 0.7)]));
    kill(S.nq); S.nq = null;
    const P = { A: NP.A, B: NP.B, C: NP.C };
    S.nMed = []; S.nCen = [];
    let first = true;
    for (const [id, p, q] of SIDES) {
      const X = NP.apex[id], a = P[p], b = P[q];
      const xs = [a[0], b[0], X[0]], ys = [a[1], b[1], X[1]];
      const box = [Math.min(...xs) - 0.4, Math.min(...ys) - 0.4, Math.max(...xs) + 0.4, Math.max(...ys) + 0.4];
      const T = CH13.construct(ctx.scene, { arcColor: K.muted });
      const one = T.perpBisector(a, b, { box, color: K.muted }), two = T.perpBisector(b, X, { box, color: K.muted });
      const rt = first ? null : 1.1;
      await ctx.play(rt ? AnimGroup([one.anim], { runTime: rt }) : one.anim);
      await ctx.play(rt ? AnimGroup([two.anim], { runTime: rt }) : two.anim);
      const meds = [segMob(X, mid(a, b), K.pink, lw(ctx) + 0.2, 11), segMob(a, mid(b, X), K.pink, lw(ctx) + 0.2, 11)];
      const dot = new Dot(eqCenter(id), { r: 6, style: { fill: K.pink, stroke: 'none' }, z: 18 });
      S.nMed.push(...meds); S.nCen.push(dot);
      await ctx.play(AnimGroup([T.clear({ all: true }), ...meds.map((m) => Create(m, { runTime: 0.6 })), FadeIn(dot, { runTime: 0.6 })]));
      first = false;
    }
  });

  const NOTICE_ITEMS = [{ id: 'equi', text: 'It’s equilateral' }, { id: 'right', text: 'It has a right angle' }, { id: 'sim', text: 'It’s similar to △ABC' }];
  beat('notice-guess', {
    learn: 'Now join the three pink centers. What do you notice about this new triangle?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Joining the three centers makes a new triangle. What do you notice about it?',
    answer: 'It is equilateral: its three sides are equal (here all 4.05). The pick is judged after the drag on the next step, which shows it for every shape of △ABC.',
  }, async (ctx) => {
    ctx.say();
    const c = NP.cen;
    S.nTri = polyMob([c.AB, c.BC, c.CA], K.muted, 2, 12, { dash: '6 5' });
    await ctx.play(Create(S.nTri, { runTime: 0.9 }));
    const w = (S.noticeW = options(ctx, NOTICE_ITEMS));
    await ctx.play(group([cam(ctx, napBox(ctx), w.inset(), 0.7), w.show()]));
    S.noticePick = await ctx.ask(w, { default: 'equi' });
    say(ctx, 'Saved. Now reshape the first triangle and watch the new one.', 'Your pick is saved for the next step.');
    await ctx.wait(1.0);
  });

  const NAP_SAY = {
    equi: 'Right. Napoleon’s triangle stays equilateral. Dragging isn’t proving, and we won’t prove it here, but it holds for every triangle.',
    other: 'Its sides stay equal as △ABC changes, so it’s equilateral, not right-angled or similar to △ABC. Dragging isn’t proving; no proof here.',
  };
  const NAP_START = 'Drag the white dot C to three different spots, and watch the sides of the teal triangle. It’s called *Napoleon’s triangle*.';
  const inBox = (p, b, pad = 0) => p && p[0] >= b[0] + pad && p[0] <= b[2] - pad && p[1] >= b[1] + pad && p[1] <= b[3] - pad;
  beat('napoleon-drag', {
    learn: NAP_START,
    teach: 'Drag the white dot C to three spots.',
    ask: 'What happens to the triangle joining the three centers as △ABC changes shape?',
    answer: 'Its three sides stay equal to each other: Napoleon’s triangle is always equilateral (4.05 at the start; 4.61, 4.47 and 4.01 at the walkthrough’s three spots). Dragging is not a proof, and the proof is not given here, but the result holds for every triangle.',
  }, async (ctx) => {
    ctx.tint(NAP_TINT);
    ctx.say();
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    const w = S.noticeW;
    // swap the drawn figure for a live one that follows C
    kill(S.nSides, Object.values(S.nPts || {}).map((p) => p.mobs), S.nb && S.nb.mobs, S.nMed, S.nCen, S.nTri);
    S.nSides = null; S.nPts = null; S.nb = null; S.nMed = null; S.nCen = null; S.nTri = null;
    const T = (S.ntri = CH13.tri(ctx.scene, { A: NP.A, B: NP.B, C: NP.C }, {
      handles: ['C'], bounds: NP.C_BOX, minAngle: 20, names: false, poly: { width: lw(ctx) + 0.2 },
      valid: (m) => Object.values(FIG.napoleon(m.A, m.B, m.C).apex).every((p) => inBox(p, NP.BOX, 0.25)),
    }));
    const nap = () => FIG.napoleon(T.pt('A'), T.pt('B'), T.pt('C'));
    const ap = (id) => () => nap().apex[id], cn = (id) => () => nap().cen[id];
    const eqs = SIDES.flatMap(([id, p, q]) => [segMob(T.p(p), ap(id), K.white, lw(ctx) - 0.2, 8), segMob(T.p(q), ap(id), K.white, lw(ctx) - 0.2, 8)]);
    const cens = SIDES.map(([id]) => { const d = new Dot(cn('AB')(), { r: 6, style: { fill: K.pink, stroke: 'none' }, z: 18 }); d.addUpdater((m) => { m.p = cn(id)(); }); return d; });
    const napTri = polyMob([cn('AB'), cn('BC'), cn('CA')], K.teal, lw(ctx) + 0.6, 12);
    const names = ['A', 'B', 'C'].map((k) => ptMob(ctx, T.p(k), k, { dir: () => heading(FIG.centroid(T.pt('A'), T.pt('B'), T.pt('C')), T.pt(k)), r: 0.01, off: 2 }));
    S.nLive = [eqs, cens, names.map((n) => n.lab)];
    ctx.scene.add(...eqs, ...cens, ...names.map((n) => n.lab));
    T.show().finish();
    const side = (k) => () => nap().sides[k];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 's1', label: '\\text{side 1}', value: side(0), dp: 2, color: K.teal },
      { id: 's2', label: '\\text{side 2}', value: side(1), dp: 2, color: K.teal },
      { id: 's3', label: '\\text{side 3}', value: side(2), dp: 2, color: K.teal },
      { id: 'spots', text: () => `spots: ${Math.min(3, st.spots.length)} of 3`, color: K.muted },
    ]));
    S.napTri = napTri;
    if (st.tri) T.setDraft(st.tri);
    await ctx.play(group([cam(ctx, napBox(ctx), merge(w && w.inset(), R.inset()), 0.7), R.show(), Create(napTri, { runTime: 0.9 })]));
    const judge = () => {
      say(ctx, S.noticePick === 'equi' ? NAP_SAY.equi : NAP_SAY.other, 'Napoleon’s triangle is always equilateral.');
      if (w) ctx.scene.play(w.reveal('equi'));
    };
    if (ctx.rebuilding) { T.lock(); if (st.spots.length >= 3) judge(); return; }
    if (st.spots.length >= 3) judge();
    T.unlock();
    T.on((e) => {
      if (e.restored) return;
      st.tri = T.draft;
      if (e.released && st.spots.length < 3) {
        const c = T.pt('C');
        if ([NP.C, ...st.spots].every((s) => dist(s, c) >= NP.GAP)) {
          st.spots.push(c);
          if (st.spots.length === 3) judge();
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.spots.length >= 3 });
    T.lock();
    await leave(ctx);
  });

  // ================================================================== the hook resolved
  const EN = WD.END;
  // a small static copy of a figure: segments, circles and square corners in the figure's own units, scaled to fit
  // a w × h box centered at `at`
  function mini(ctx, spec, at, wMax, hMax) {
    const pts = [...spec.segs.flatMap((s) => [s[0], s[1]]), ...(spec.circles || []).flatMap(([c, r]) => [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]])];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const s = Math.min(wMax / (Math.max(...xs) - Math.min(...xs)), hMax / (Math.max(...ys) - Math.min(...ys)));
    const map = (p) => [at[0] + s * (p[0] - cx), at[1] + s * (p[1] - cy)];
    const mobs = [];
    for (const [c, r, color] of spec.circles || []) mobs.push(new PathMob(circlePts(c, r).map(map), { closed: true, stroke: color, width: 1.4, z: 5 }));
    for (const [p, q, color, width, dash] of spec.segs) mobs.push(new PathMob([map(p), map(q)], { stroke: color, width: width || 1.8, z: 9, cap: 'round', dash: dash || null }));
    for (const [v, a, b] of spec.squares || []) {
      const u = (p) => { const d = [p[0] - v[0], p[1] - v[1]], L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
      const k = 0.11 / s * (ctx.narrow ? 1.6 : 1.3), ua = u(a), ub = u(b);
      mobs.push(new PathMob([[v[0] + ua[0] * k, v[1] + ua[1] * k], [v[0] + (ua[0] + ub[0]) * k, v[1] + (ua[1] + ub[1]) * k], [v[0] + ub[0] * k, v[1] + ub[1] * k]].map(map), { stroke: K.white, width: 1.3, z: 9 }));
    }
    return mobs;
  }
  const napSpec = () => {
    const c = NP.cen, segs = [[NP.A, NP.B, K.white], [NP.B, NP.C, K.white], [NP.C, NP.A, K.white]];
    for (const [id, p, q] of SIDES) { segs.push([NP[p], NP.apex[id], K.muted, 1.3], [NP[q], NP.apex[id], K.muted, 1.3]); }
    segs.push([c.AB, c.BC, K.teal, 2.2], [c.BC, c.CA, K.teal, 2.2], [c.CA, c.AB, K.teal, 2.2]);
    return { segs };
  };
  const SPECS = {
    euc: { segs: [[EU.A, EU.B, K.white], [EU.B, EU.C, K.white], [EU.C, EU.A, K.white]], circles: [[EU.A, EU.R, K.muted], [EU.B, EU.R, K.muted]] },
    rt: { segs: [[[RT.C[0] - 0.8, RT.ELL], [RT.A[0] + 0.8, RT.ELL], K.muted, 1.2], [RT.C, RT.B, K.gold, 2.4], [RT.B, RT.A, K.pink, 2.4], [RT.C, RT.A, K.white]], squares: [[RT.C, RT.A, RT.B]] },
    two: { segs: [[[-3, TW.ELL], [3.2, TW.ELL], K.muted, 1.2], [TW.V, TW.XS[0], K.gold, 2.4], [TW.V, TW.YS[1], K.pink, 2.4], [TW.XS[0], TW.YS[1], K.white], [TW.V, TW.F, K.violet, 1.6, '4 4']] },
    yt: { segs: [[YT.B, YT.A, K.pink, 2.4], [YT.B, YT.C, K.gold, 2.4], [YT.C, YT.A, K.white]], circles: [[YT.M, YT.R, K.muted]], squares: [[YT.C, YT.B, YT.A]] },
    nap: napSpec(),
  };
  beat('hook-resolved', {
    learn: 'So what can two simple tools draw? All of these, and far more. Each puzzle was planned from a sketch, as a chain of known moves.',
    teach: 'Look at the figures around Euclid’s.',
    ask: 'What can a straightedge and compass draw, and how did each figure in this lesson get planned?',
    answer: 'A great deal: Euclid’s equilateral triangle, the right triangle from a leg and its hypotenuse (two ways), the triangles from two sides and an altitude, Napoleon’s figure, and far more. Each puzzle was planned from a quick sketch of the result, as a chain of moves already known.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    const w = S.noticeW; S.noticeW = null;
    await ctx.play(group([R && R.hide(), w && w.hide()]));
    await wipe(ctx, 0.6);
    for (const k of ['nSides', 'nPts', 'nb', 'nq', 'nMed', 'nCen', 'nTri', 'ntri', 'nLive', 'napTri']) S[k] = null;
    const L = ctx.narrow ? EN.narrow : EN.wide;
    camNow(ctx, L.BOX);
    const big = ctx.narrow ? [4.6, 3.1] : [5.6, 3.8], small = ctx.narrow ? [3.8, 3.4] : [4.2, 3.4];
    S.endEuc = mini(ctx, SPECS.euc, L.euc, ...big);
    await ctx.play(LaggedStart(S.endEuc.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }));
    S.end = ['rt', 'two', 'yt', 'nap'].map((k) => mini(ctx, SPECS[k], L.at[k], ...small));
    await ctx.play(LaggedStart(S.end.map((ms) => AnimGroup(ms.map((m) => Create(m, { runTime: 0.6 })))), { lagRatio: 0.5 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Sketch the finished figure first.',
    'Look for relations among its parts: right angles, equal sides, a diameter.',
    'Plan the steps from moves you already know.',
    'Watch for choices: some puzzles have two answers.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. They turn a construction from a guess into a plan.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Sketch the finished figure first; look for relations among its parts (right angles, equal sides, a diameter); plan the steps from moves you already know; watch for choices, since some puzzles have two answers.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    S.end = null; S.endEuc = null;
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const HX = WD.HEX;
  beat('teaser', {
    learn: 'Snowflakes grow with six equal sides and six equal angles. Next chapter: polygons like that, called regular polygons, and their circles.',
    teach: 'Next: regular polygons.',
    ask: 'What comes next?',
    answer: 'Regular polygons: polygons with all sides equal and all angles equal, like the six-sided outline of a snowflake, and the circles drawn around and inside them.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.keep = null;
    camNow(ctx, HX.BOX);
    S.hex = HX.PTS.map((p, i) => segMob(p, HX.PTS[(i + 1) % 6], K.white, lw(ctx) + 0.4, 10));
    await ctx.play(LaggedStart(S.hex.map((m) => Create(m, { runTime: 0.45 })), { lagRatio: 0.7 }));
    S.hexNote = words(ctx, 'our stand-in for a snowflake photograph', [0, HX.PTS[0][1] - HX.R - 0.55], K.muted);
    await ctx.play(Write(S.hexNote, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Constructions', beats, tint: TINT };
})(window);
