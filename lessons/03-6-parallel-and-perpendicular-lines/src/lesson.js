// "Parallel and Perpendicular Lines": the opening quote, then 33 beats, written for someone meeting the topic for the first time:
// every object is drawn and named before a caption asks about it, one idea per beat. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (cube)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors: edges and lines parallel to DL violet (periwinkle), edges perpendicular to DL gold, edges that are neither pink; DL itself and
// the right-angle squares white; hidden edges gray and dashed. The learner's guess is yellow and the truth blue; green and red
// only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Anim } = E;
  const C = root.CUBE, F = root.FIG;
  const K = Object.assign({ right: '#83c167' }, F.K);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const latin = (s) => `\\mathit{${s}}`;

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;

  // The camera region for a picture spanning x0..x1, y0..y1 plus `topPx`/`botPx` screen pixels of labels; `ins` are extra insets.
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    const s = Math.max(4, Math.min(bw / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0)));
    return [o.x0, o.y0 - bp / s, o.x1, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  // the world box the camera shows right now, minus a margin in px
  function visible(ctx, margin = 10, extra = {}) {
    const i = merge(ctx.scene.baseInsets, extra), c = ctx.scene.cam;
    const a = c.toWorld([i.left + margin, i.top + margin]), b = c.toWorld([ctx.size.w - i.right - margin, ctx.size.h - i.bottom - margin]);
    return [a[0], b[1], b[0], a[1]];
  }
  // the cube and its corner letters
  const cubeSpec = (ctx, ins) => ({ x0: C.BOX[0], x1: C.BOX[2], y0: C.BOX[1], y1: C.BOX[3], topPx: 24, botPx: 24, ins });
  const topIns = (ctx) => ({ top: Math.ceil(46 * ctx.uiScale) });
  const topY = (ctx) => ctx.insets.top + 24 * ctx.uiScale;
  // a whole line through two world points, clipped to what is on screen, with an arrowhead at each end
  function extLine(ctx, ins, a, b, stroke, width = 2.5, span) {
    const d0 = [b[0] - a[0], b[1] - a[1]];
    const [a2, b2] = span ? [[a[0] - span[0] * d0[0], a[1] - span[0] * d0[1]], [b[0] + span[1] * d0[0], b[1] + span[1] * d0[1]]] : [a, b];
    let [p, q] = G.clipLine(a2, b2, visible(ctx, 8, ins));
    // with a span, the line is cut to that stretch (still clipped to the screen), so it can pass another line without crossing it
    if (span) {
      const d = [b2[0] - a2[0], b2[1] - a2[1]], L2 = d[0] * d[0] + d[1] * d[1];
      const t = (r) => ((r[0] - a2[0]) * d[0] + (r[1] - a2[1]) * d[1]) / L2, at = (k) => [a2[0] + k * d[0], a2[1] + k * d[1]];
      [p, q] = [at(Math.max(0, t(p))), at(Math.min(1, t(q)))];
    }
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    const heads = [W.chevron(q, u, { stroke, width: 2, z: 6 }), W.chevron(p, [-u[0], -u[1]], { stroke, width: 2, z: 6 })];
    return { line: Line(p, q, { stroke, width, z: 6 }), heads };
  }
  // "word   tex" on one line at the top of the stage
  function pairRow(ctx, word, color, tex) {
    const ui = ctx.uiScale, size = ctx.narrow ? 20 : 24, gap = 22 * ui, y = topY(ctx);
    const ww = W.measure(word, { size: size * ui }).w, tw = W.measure(tex, { tex: true, size: size * ui }).w;
    const x0 = centerX(ctx) - (ww + gap + tw) / 2;
    return [T(word, [x0 + ww / 2, y], { size, color }), M(tex, [x0 + ww + gap + tw / 2, y], { size })];
  }
  const dot = (p, r = 5, fill = K.text, o = {}) => new Dot(p, Object.assign({ r, style: { fill, stroke: 'none' }, z: 15 }, o));
  const tag = (ctx, at, tex, dx, dy, o = {}) => new Label(tex, Object.assign({ at, dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 18 : 20, color: K.text, z: 20 }, o));
  const grow = (ms, rt = 0.7) => LaggedStart(ms.flat(Infinity).filter(Boolean).map((m) => Create(m, { runTime: rt })), { lagRatio: 0.15 });
  // the real cube with its letters, drawn on (letters: false leaves them for a later beat)
  async function realCube(ctx, ins, letters = true) {
    camNow(ctx, cubeSpec(ctx, ins));
    S.ins = ins;
    S.cube = F.cube(ctx.scene, { labels: true, labelSize: ctx.narrow ? 17 : 19 });
    await ctx.play(S.cube.show({ runTime: 0.7, lag: 0.12 }));
    if (letters) await ctx.play(S.cube.showLabels());
    return S.cube;
  }
  // move the camera to fit the picture `o` (cubeSpec-style), as an animation
  const camTo = (ctx, o, runTime = 0.8) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, { runTime }));
  // a brief thickening of some edges (they end as they were)
  const pulse = (mobs, width = 5, runTime = 0.5) => Transform(mobs.flat(), { width }, { runTime, rateFunc: E.rate.thereAndBack });
  // a theorem at the top of the stage: its name, then its statement; h is the band it takes (px)
  function theoremCard(ctx, name, statement) {
    const ui = ctx.uiScale, n = ctx.narrow, width = Math.min(stageW(ctx), 640 * ui);
    const ns = n ? 18 : 21, ss = n ? 15 : 17, gap = 6 * ui, top = ctx.insets.top + 8 * ui, cx = centerX(ctx);
    const nh = W.measure(name, { size: ns * ui, width }).h, sh = W.measure(statement, { size: ss * ui, width }).h;
    const a = T(name, [cx, top + nh / 2], { size: ns, width, color: K.text });
    const b = T(statement, [cx, top + nh + gap + sh / 2], { size: ss, width, color: K.text });
    return { mobs: [a, b], h: Math.ceil(nh + gap + sh + 22 * ui) };
  }


  // ================================================================== cube (the hook)
  beat('cube', {
    learn: 'A famous print from 1958 shows a young man holding a cube-shaped frame like this one. Something is wrong at the two circled spots.',
    teach: 'A strange cube, held in two hands.',
    ask: 'What looks wrong with this cube?',
    answer: 'Something at the two circled crossings; the next steps look at how a cube is drawn and compare it with real cubes.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, ctx.narrow ? { x0: -4.6, x1: 6.2, y0: -3.2, y1: 4.4, topPx: 10, botPx: 10 } : { x0: -5.8, x1: 7.4, y0: -3.2, y1: 4.4, topPx: 10, botPx: 10 });
    const c = (S.cube = F.cube(ctx.scene, { passes: C.MODES.impossible }));
    const rings = C.CROSSINGS.map((cr) => new Dot(cr.at, { r: 17, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 15 }));
    const hands = [F.hand([-2, 0.2], 1), F.hand([3.6, 1.2], -1)];
    await ctx.play(c.show({ runTime: 0.8, lag: 0.18 }));
    await ctx.play(LaggedStart(rings.map((r) => FadeIn(r, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(hands.map((h) => LaggedStart(h.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.08 })), { lagRatio: 0.3 }));
  });

  // ================================================================== edges: a real cube, its faces and edges
  beat('edges', {
    learn: 'First, a real cube: a box with six square faces. Its 12 straight sides, each where two faces meet, are called its *edges*.',
    teach: 'A cube: 6 square faces and 12 edges.',
    ask: 'How many faces and how many edges does a cube have?',
    answer: 'Six square faces and twelve edges; each edge is where two faces meet.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, cubeSpec(ctx, topIns(ctx)));
    const c = (S.cube = F.cube(ctx.scene, { passes: C.MODES.front }));
    await ctx.play(c.show({ runTime: 0.7, lag: 0.12 }));
    // one face fills faintly, then lets go: a face is one of the six squares
    await ctx.play(c.fill('front', K.text, 0.14, 0.7));
    await ctx.play(c.fill('front', K.text, 0, 0.5));
    // the edges thicken one at a time while a count climbs to 12
    const count = (S.count = T('edges: 0', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 19 : 22 }));
    await ctx.play(Write(count, { runTime: 0.5 }));
    for (let k = 0; k < C.EDGES.length; k++) {
      count.setContent(`edges: ${k + 1}`);
      await ctx.play(pulse(c.edges[C.EDGES[k]], 5, 0.35));
    }
  });

  // ================================================================== gaps: how a drawing shows which edge is in front
  beat('gaps', {
    learn: 'A flat drawing has no depth. Where two edges seem to cross, a small gap in one line means that edge passes behind the other.',
    teach: 'A gap in a line: that edge passes behind.',
    ask: 'At each circled crossing, which edge is in front?',
    answer: 'The edge drawn without a gap is in front; the edge with the gap passes behind it.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    if (hasKid(S.count)) await ctx.play(FadeOut(S.count, { runTime: 0.5 }));
    const rings = (S.rings = C.CROSSINGS.map((cr) => new Dot(cr.at, { r: 17, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 15 })));
    await ctx.play(LaggedStart(rings.map((r) => FadeIn(r, { runTime: 0.6 })), { lagRatio: 0.5 }));
    // a closer look at the top crossing: the edge with the gap thickens, it is the one behind
    const [x, y] = C.CROSSINGS[0].at;
    await ctx.play(ctx.frame([x - 1.6, y - 1.2, x + 1.6, y + 1.2], { insets: topIns(ctx), pad: ctx.narrow ? 10 : 20, runTime: 1.2 }));
    await ctx.play(pulse(c.edges[C.CROSSINGS[0].back], 6, 0.9));
    await ctx.wait(0.4);
    await ctx.play(camTo(ctx, cubeSpec(ctx, topIns(ctx)), 1.2));
  });

  // ================================================================== which
  const WHICH = (narrow) => (narrow
    ? { sc: 0.72, pos: [[0, 6.6], [0, 0], [0, -6.6]], region: [-3.7, -9.6, 3.7, 9.6] }
    : { sc: 0.72, pos: [[-7, 0], [0, 0], [7, 0]], region: [-10.4, -3.5, 10.4, 3.5] });
  const frameAround = (g, i, grow = 0, color = K.muted, width = 1.5) => {
    const [x, y] = g.pos[i], hw = 0.5 * (C.BOX[2] - C.BOX[0]) * g.sc + 0.2 + grow, hh = 0.5 * (C.BOX[3] - C.BOX[1]) * g.sc + 0.2 + grow;
    return Poly([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]], { closed: true, stroke: color, width, join: 'miter', cap: 'butt', z: 4 });
  };
  beat('which', {
    learn: 'These three cubes differ only at the two crossings. Two of them are real cubes; one can’t be. Tap the cube that can’t be real.',
    teach: 'Tap the cube that can’t be real.',
    ask: 'Why is the third cube impossible?',
    answer: 'At one crossing the front face’s edge passes in front; at the other, the back face’s edge does. A real cube can be seen either way, but not both at once.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const g = (S.g = WHICH(ctx.narrow));
    ctx.frameNow(g.region, { pad: ctx.narrow ? 10 : 18 });
    const cubes = (S.cubes = ['front', 'back', 'impossible'].map((m, i) => F.cube(ctx.scene, { at: g.pos[i], scale: g.sc, passes: C.MODES[m], width: 2 })));
    const frames = [0, 1, 2].map((i) => frameAround(g, i));
    ctx.scene.add(...frames);
    frames.forEach((f) => f.set({ opacity: 0 }));
    const w = (S.which = W.choice(ctx.scene, frames.map((f, i) => ({ id: `c${i + 1}`, mob: f, label: `cube ${i + 1}` }))));
    await ctx.play(LaggedStart(cubes.map((c) => c.show({ runTime: 0.6, lag: 0.12 })), { lagRatio: 0.35 }));
    await ctx.play(FadeIn(frames, { runTime: 0.6, to: 1 }));
    const pick = await ctx.ask(w, { default: 'c3' });
    if (pick === 'c3') ctx.say('Yes. The first is a cube seen from above, the second from below. The third mixes the two views: impossible.', 'Two real cubes and one impossible.');
    else ctx.say(`That one’s real: a cube seen from ${pick === 'c1' ? 'above' : 'below'}. The third mixes both views: its front square is in front at one crossing, behind at the other.`, 'Two real cubes and one impossible.');
    const fade = (c, key, op, rt = 0.8) => c.fill(key, K.text, op, rt);
    await ctx.play(AnimGroup([fade(cubes[0], 'front', 0.12), fade(cubes[1], 'back', 0.12)]));
    // the third cube's shading cannot settle: it flickers between the two views, then stays on neither
    const flick = [['front', 0.16, 'back', 0], ['front', 0, 'back', 0.16], ['front', 0.16, 'back', 0], ['front', 0, 'back', 0.16], ['front', 0, 'back', 0]];
    await ctx.play(Succession(flick.map(([a, x, b, y]) => AnimGroup([fade(cubes[2], a, x, 0.35), fade(cubes[2], b, y, 0.35)]))));
    const truth = frameAround(g, 2, 0.14, K.truth, 2.5);
    const extra = [Create(truth, { runTime: 0.8 })];
    if (pick === 'c3') {
      const [x, y] = g.pos[2], hw = 0.5 * (C.BOX[2] - C.BOX[0]) * g.sc + 0.2, hh = 0.5 * (C.BOX[3] - C.BOX[1]) * g.sc + 0.2;
      extra.push(FadeIn(W.mark([x + hw - 0.1, y + hh - 0.1], true, { dx: -12 * ctx.uiScale, dy: 12 * ctx.uiScale }), { runTime: 0.5 }));
    }
    await ctx.play(AnimGroup(extra));
  });

  // ================================================================== mixed: why the third cube cannot be real
  beat('mixed', {
    learn: 'Why? The third cube’s front square has its top edge in front of the back square, but its right edge behind it. It can’t be both.',
    teach: 'The third cube: in front, then behind.',
    ask: 'Why can no real cube look like the third one?',
    answer: 'The front square would have to be nearer than the back square at one crossing and farther at the other. A real cube seen from one spot is one way or the other.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cubes[2];
    const rings = C.CROSSINGS.map((cr) => new Dot(c.map(cr.at), { r: 14, style: { fill: 'none', stroke: K.muted, width: 2 }, z: 15 }));
    await ctx.play(AnimGroup([c.fill('front', K.text, 0.14, 0.8), ...rings.map((r) => FadeIn(r, { runTime: 0.6 }))]));
    // the top edge TL runs unbroken over its crossing; the right edge KT is cut at its own
    await ctx.play(pulse(c.edges.TL, 5, 0.9));
    await ctx.play(pulse(c.edges.KT, 5, 0.9));
  });

  // ================================================================== crate: the impossible cube as planks
  beat('crate', {
    learn: 'Now picture the impossible cube built from wooden planks, like a crate: each edge is one plank.',
    teach: 'The impossible cube as a wooden crate.',
    ask: 'What would you need to build a crate like this?',
    answer: 'Twelve planks, one for each edge, but at the crossings they would have to pass in front and behind in impossible ways. The next step asks whether it can be done.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, cubeSpec(ctx, {}));
    S.crate = F.crate(ctx.scene, { passes: C.MODES.impossible });
    await ctx.play(S.crate.show());
  });

  // ================================================================== build (held until resolve)
  beat('build', {
    learn: 'Could anyone build a real crate that looks exactly like this in a photograph? Tap Yes or No below.',
    teach: 'Tap Yes or No: could someone build it?',
    ask: 'Could a real crate look like this in a photograph?',
    answer: 'Hold the answer until the end of the lesson.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(camTo(ctx, cubeSpec(ctx, w.inset()), 0.8));
    await ctx.play(w.show());
    S.build = await ctx.ask(w, { default: 'yes' });
    ctx.say('Hold that thought: we come back to it at the end. First, two ways a cube’s edges can relate: parallel and perpendicular.', 'Your answer, kept for later.');
    await ctx.play(w.hide());
    S.opts = null;
  });

  // ================================================================== real: the usual way to draw a cube
  beat('real', {
    learn: 'From now on a cube is drawn the usual way. The three edges hidden at the back are dashed, so the drawing can’t fool us.',
    teach: 'Hidden edges are drawn dashed.',
    ask: 'Why draw the hidden edges dashed?',
    answer: 'So the drawing shows which edges are at the back; it cannot be read two ways.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const c = await realCube(ctx, topIns(ctx), false);
    await ctx.play(pulse(C.HIDDEN.map((e) => c.edges[e]), 4.5, 0.9));
  });

  // ================================================================== letters: naming corners and edges
  beat('letters', {
    learn: 'Each corner gets a capital letter, as points always do. An edge is named by its two corners: edge DL joins corner D to corner L.',
    teach: 'Edge DL joins corners D and L.',
    ask: 'Name the edge that joins corner K to corner T.',
    answer: 'Edge KT (or TK).',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    await ctx.play(c.showLabels());
    await ctx.play(AnimGroup([pulse(c.edges.DL, 6, 1), Indicate([c.labels.D, c.labels.L], { scale: 1.35, runTime: 1 })]));
  });

  // ================================================================== slant: the slanted edges run straight back
  beat('slant', {
    learn: 'Slanted edges run straight back, away from you. The slanted faces are squares too, so their corners are right angles.',
    teach: 'Slanted faces are squares too.',
    ask: 'The corner at D on the left face looks narrow in the drawing. What is its real measure?',
    answer: '90°: the left face is a square seen at a slant, so its corner at D is a right angle.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    // the left face DBEL fills faintly and its corner D gets a right-angle mark between DL and DB
    S.slant = c.square('D', 1, 2, 0.3);
    await ctx.play(c.fill('left', K.text, 0.14, 0.9));
    await ctx.play(AnimGroup([Create(S.slant, { runTime: 0.8 }), pulse([c.edges.DB, c.edges.LE], 4.5, 1)]));
  });

  // ================================================================== never-meet: two upright edges as whole lines
  beat('never-meet', {
    learn: 'Edges DL and KT both stand upright. Extend each one into a whole line, endless both ways: the two lines never meet.',
    teach: 'Extend DL and KT: the lines never meet.',
    ask: 'If you extend DL and KT as far as you like, do they ever meet?',
    answer: 'No. They stay the same distance apart all the way.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    const old = [S.slant].filter(hasKid);
    await ctx.play(AnimGroup([c.paintAnim('DL', K.par, 3), c.paintAnim('KT', K.par, 3), c.fill('left', K.text, 0, 0.6), ...(old.length ? [FadeOut(old, { runTime: 0.6 })] : [])]));
    const a = extLine(ctx, S.ins, C.V.D, C.V.L, K.par), b = extLine(ctx, S.ins, C.V.K, C.V.T, K.par);
    S.ext = [a.line, b.line, ...a.heads, ...b.heads];
    await ctx.play(AnimGroup([Create(a.line, { runTime: 1.2 }), Create(b.line, { runTime: 1.2 }), FadeIn([...a.heads, ...b.heads], { runTime: 1 })]));
  });

  // ================================================================== one-plane: the plane that holds both
  beat('one-plane', {
    learn: 'Both lines also lie in one flat surface: the cube’s front face, spread out without end. An endless flat surface is a *plane*.',
    teach: 'Both lines lie in one plane: the front face.',
    ask: 'Which face of the cube holds both DL and KT?',
    answer: 'The front face, DKTL; spread out without end, it is a plane that holds both lines.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.cube.fill('front', K.par, 0.12, 1));
  });

  // ================================================================== parallel: the word
  beat('parallel', {
    learn: 'Lines that lie in one plane and never meet are called *parallel*. Edges are parallel when their lines are, so DL and KT are parallel.',
    teach: 'Parallel: one plane, never meeting.',
    ask: 'What two things make two lines parallel?',
    answer: 'They lie in the same plane, and they do not intersect.',
  }, async (ctx) => {
    ctx.say();
    S.row = pairRow(ctx, 'parallel', K.par, `\\overline{DL}\\parallel\\overline{KT}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
  });

  // ================================================================== parallel-symbol: the sign
  beat('parallel-symbol', {
    learn: 'In symbols: $\\overline{DL}\\parallel\\overline{KT}$, said “DL is parallel to KT”. A bar over two letters means the segment between them.',
    teach: 'DL ∥ KT: “DL is parallel to KT”.',
    ask: 'How do you write “edge DL is parallel to edge KT” in symbols?',
    answer: 'DL ∥ KT, with a bar over each pair of letters for the segments.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.row[1], { runTime: 1 }));
  });

  // ================================================================== meet: a right angle at D
  beat('meet', {
    learn: 'Now edges DL and DK. They meet at corner D and make a square corner, a right angle (90°). A small square marks it.',
    teach: 'DL and DK meet at D in a right angle.',
    ask: 'What is the measure of the angle where DL meets DK?',
    answer: '90°: it is a right angle.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    await ctx.play(AnimGroup([FadeOut([...S.ext, ...S.row], { runTime: 0.7 }), c.fill('front', K.par, 0, 0.7), c.paintAnim('KT', K.text, 2), c.paintAnim('DL', K.perp, 3), c.paintAnim('DK', K.perp, 3)]));
    S.sqD = c.square('D', 0, 1, 0.16);
    await ctx.play(Create(S.sqD, { runTime: 0.7 }));
  });

  // ================================================================== perpendicular: the word and the sign
  beat('perpendicular', {
    learn: 'Lines that form a right angle are *perpendicular*: $\\overline{DL}\\perp\\overline{DK}$, said “DL is perpendicular to DK”. To form it, they must meet.',
    teach: 'Perpendicular: they form a right angle.',
    ask: 'What makes two lines perpendicular?',
    answer: 'They form a right angle (so they must meet).',
  }, async (ctx) => {
    ctx.say();
    S.row = pairRow(ctx, 'perpendicular', K.perp, `\\overline{DL}\\perp\\overline{DK}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
    await ctx.play(Write(S.row[1], { runTime: 1 }));
  });

  // ================================================================== cross-lines: two lines on a flat page
  const OA = { A: [-4.4, 0], B: [4.4, 0], C: [0, 4.4], D: [0, -4.4] };
  const OLAB = { A: [-16, -2], B: [16, -2], C: [0, -16], D: [0, 16] };
  const ARC = { rpx: 40, size: 17 };
  beat('cross-lines', {
    learn: 'On a flat page now: lines AB and CD cross at point O. The square marks ∠AOC, the angle between rays OA and OC, as a right angle.',
    teach: 'AB, CD cross at O; ∠AOC is right.',
    ask: 'Which angle is marked as a right angle?',
    answer: '∠AOC, the angle at O between rays OA and OC.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const O = [0, 0];
    ctx.frameNow([-5.2, -5, 5.2, 5], { insets: topIns(ctx), pad: ctx.narrow ? 12 : 20 });
    const lines = [Line(OA.A, OA.B, { stroke: K.text, width: 2.5, z: 6 }), Line(OA.C, OA.D, { stroke: K.text, width: 2.5, z: 6 })];
    const names = Object.keys(OA).map((k) => tag(ctx, OA[k], latin(k), OLAB[k][0], OLAB[k][1]));
    // O's letter sits under line OA, outside the angle marks (they later fill all four corners at O)
    const oName = tag(ctx, O, latin('O'), -58, 15);
    const dotO = dot(O, 4);
    S.arcs = { AOC: AN.arc(ctx.scene, O, OA.A, OA.C, Object.assign({ color: K.text }, ARC)) };
    await ctx.play(LaggedStart([...lines.map((l) => Create(l, { runTime: 0.9 })), ...names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([FadeIn(dotO, { runTime: 0.5 }), Write(oName, { runTime: 0.5 })]));
    await ctx.play(S.arcs.AOC.show());
  });

  // ================================================================== four-right
  beat('four-right', {
    learn: 'So AB ⊥ CD. The other three angles at O are marked “?”. How many of the four angles are right angles? Tap 1, 2 or 4 below.',
    teach: 'Tap 1, 2 or 4: how many right angles?',
    ask: 'If AB ⊥ CD at O, why are all four angles right angles?',
    answer: '∠AOD and ∠BOC each form a linear pair with ∠AOC, so each is 180° − 90° = 90° (Linear Pair Theorem); ∠DOB and ∠AOC are vertical angles, so ∠DOB is 90° too (Vertical Angle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const O = [0, 0], arcs = S.arcs;
    const w = (S.opts = options(ctx, [{ id: 'n1', text: '1' }, { id: 'n2', text: '2' }, { id: 'n4', text: '4' }]));
    const ins = merge(w.inset(), topIns(ctx));
    for (const [k, p, q] of [['AOD', OA.A, OA.D], ['BOC', OA.B, OA.C], ['DOB', OA.D, OA.B]]) arcs[k] = AN.arc(ctx.scene, O, p, q, Object.assign({ color: K.muted, right: false, label: '?' }, ARC));
    await ctx.play(ctx.frame([-5.2, -5, 5.2, 5], { insets: ins, pad: ctx.narrow ? 12 : 20, runTime: 0.8 }));
    await ctx.play(LaggedStart(['AOD', 'BOC', 'DOB'].map((k) => arcs[k].show()), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    ctx.say(pick === 'n4'
      ? 'Four. $\\angle AOD$ and $\\angle BOC$ each form a linear pair with $\\angle AOC$, so each is $180 - 90 = 90$. $\\angle DOB$ and $\\angle AOC$ are vertical angles: equal.'
      : 'All four. A linear pair adds to 180°, so $\\angle AOD = \\angle BOC = 180 - 90 = 90$. $\\angle DOB$ and $\\angle AOC$ are vertical angles, so equal.', 'Four right angles.');
    await ctx.play(w.reveal('n4'));
    const sz = ctx.narrow ? 13 : 14;
    const turn = (a) => { a.set({ right: true, color: K.text, label: '90^{\\circ}' }); return a.flash(); };
    await ctx.play(turn(arcs.AOC));
    const steps = [['AOD', 'linear pair', [-2.7, -3.3]], ['BOC', 'linear pair', [2.7, 3.3]], ['DOB', 'vertical angles', [2.7, -3.3]]];
    for (const [k, why, at] of steps) {
      const note = Text(why, { at, size: sz, color: K.muted, z: 25 });
      await ctx.play(AnimGroup([turn(arcs[k]), Write(note, { runTime: 0.8 })]));
    }
    S.four = T('four right angles', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 20 : 24 });
    await ctx.play(Write(S.four, { runTime: 1 }));
  });

  // ================================================================== four-theorem
  const THM = {
    four: ['Four Right Angles Theorem', 'If two lines are perpendicular, they form four right angles.'],
    equal: ['Equal Right Angles Theorem', 'Any two right angles are equal.'],
  };
  async function showTheorem(ctx, key) {
    const old = [S.card, S.four].flat().filter(hasKid);
    const card = theoremCard(ctx, ...THM[key]);
    const anims = [ctx.frame([-5.2, -5, 5.2, 5], { insets: { top: card.h }, pad: ctx.narrow ? 12 : 20, runTime: 0.9 })];
    if (old.length) anims.push(FadeOut(old, { runTime: 0.6 }));
    if (S.opts) anims.push(S.opts.hide());
    await ctx.play(AnimGroup(anims));
    S.opts = null;
    S.card = card.mobs;
    await ctx.play(LaggedStart(card.mobs.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
  }
  beat('four-theorem', {
    learn: 'The argument used only that ∠AOC is 90°, so it works for any two perpendicular lines. It is a theorem: the Four Right Angles Theorem.',
    teach: 'The Four Right Angles Theorem.',
    ask: 'Why does the argument work for every pair of perpendicular lines, not just these?',
    answer: 'It used only one right angle, the linear pairs and the vertical angles, and every pair of perpendicular lines has all three.',
  }, async (ctx) => {
    ctx.say();
    await showTheorem(ctx, 'four');
  });

  // ================================================================== equal-right
  beat('equal-right', {
    learn: 'And every right angle measures 90°, so any two right angles are equal, wherever they are: the Equal Right Angles Theorem.',
    teach: 'The Equal Right Angles Theorem.',
    ask: 'A right angle on a cube and a right angle on this page: are they equal? Why?',
    answer: 'Yes: each measures 90°.',
  }, async (ctx) => {
    ctx.say();
    await showTheorem(ctx, 'equal');
    await ctx.play(LaggedStart(['AOC', 'BOC', 'DOB', 'AOD'].map((k) => S.arcs[k].flash()), { lagRatio: 0.3 }));
  });

  // ================================================================== parallel-count
  beat('parallel-count', {
    learn: 'Back to the cube, with edge DL drawn thick. How many other edges are parallel to DL? Tap 1, 2, 3 or 4 below.',
    teach: 'Tap 1, 2, 3 or 4: edges parallel to DL.',
    ask: 'Name the edges parallel to DL.',
    answer: 'KT, EB and RS: the other three upright edges.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.card = null;
    const w = (S.opts = options(ctx, [1, 2, 3, 4].map((n) => ({ id: `n${n}`, text: String(n) }))));
    const c = await realCube(ctx, merge(w.inset(), topIns(ctx)));
    c.paint('DL', K.text, 3.5);
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n3' });
    ctx.say(pick === 'n3'
      ? 'Three: KT, EB and RS. Each lies in one plane with DL and never meets it. For RS, the plane is a flat slice cut through the cube.'
      : 'Three: KT, EB, and RS too. RS and DL lie in one plane, a slice through the cube, and never meet.', 'Three edges parallel to DL.');
    await ctx.play(w.reveal('n3'));
    const count = (S.count = T('parallel to DL: 0', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 19 : 22, color: K.par }));
    await ctx.play(Write(count, { runTime: 0.7 }));
    const list = [['KT', null], ['EB', ['D', 'B', 'E', 'L']], ['RS', ['D', 'L', 'S', 'R']]];
    for (let k = 0; k < list.length; k++) {
      const [edge, face] = list[k];
      count.setContent(`parallel to DL: ${k + 1}`);
      await ctx.play(c.paintAnim(edge, K.par, 3.5, 0.8));
      if (face) {
        await ctx.play(c.fill(face, K.par, 0.14, 0.8));
        if (k < list.length - 1) { await ctx.wait(0.5); await ctx.play(c.fill(face, K.par, 0, 0.6)); }
      }
    }
  });

  // ================================================================== sheet: lines on one flat sheet
  const CARDS = [
    { id: 'c1', text: '1. Two lines parallel to a third line are parallel to each other.', tag: '1: both ∥ a third', key: 'true' },
    { id: 'c2', text: '2. Two lines perpendicular to a third line are perpendicular to each other.', tag: '2: both ⊥ a third', key: 'false' },
    { id: 'c3', text: '3. A line perpendicular to one of two parallel lines is perpendicular to the other.', tag: '3: ⊥ one of two ∥', key: 'true' },
    { id: 'c4', text: '4. A line parallel to one of two perpendicular lines is parallel to the other.', tag: '4: ∥ one of two ⊥', key: 'false' },
  ];
  const CARD_KEY = Object.fromEntries(CARDS.map((c) => [c.id, c.key]));
  const SHEET = (narrow) => (narrow
    ? { pts: [[-3, -6.4], [2.4, -6.4], [3.4, 6.4], [-2.4, 6.4]], region: [-3.6, -6.8, 3.6, 6.8], at: [[-0.2, 3.2], [-0.2, -3.4]],
      ab: [[[-1.8, -3.6], [1.6, 3.4]], [[-1.6, 2.6], [2.2, -2.8]]] }
    : { pts: [[-6.2, -2.4], [4.6, -2.4], [6.2, 2.4], [-4.6, 2.4]], region: [-6.6, -2.8, 6.6, 2.8], at: [[-2.4, 0], [2.4, 0]],
      ab: [[[-3.8, -1.5], [1.8, 1.6]], [[-1.6, 1.6], [3.8, -1.4]]] });
  const sheetTop = (ctx) => ({ top: Math.ceil(28 * ctx.uiScale) });
  beat('sheet', {
    learn: 'Picture lines on one flat sheet. They all lie in one plane: the sheet. A line can be named by one small letter, like a.',
    teach: 'One sheet, one plane; lines get small letters.',
    ask: 'Why do all the lines on one sheet lie in one plane?',
    answer: 'The sheet is flat: spread out without end, it is a plane, and every line drawn on it lies in it. A line can be named by one small letter, like a or b.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sh = SHEET(ctx.narrow), ui = ctx.uiScale;
    ctx.frameNow(sh.region, { insets: sheetTop(ctx), pad: ctx.narrow ? 10 : 16 });
    S.sheet = Poly(sh.pts, { closed: true, stroke: K.muted, width: 1.5, fill: '#ffffff', fillOpacity: 0.05, join: 'miter', z: 2 });
    S.note = T('all the lines lie in one plane', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([Create(S.sheet, { runTime: 1.2 }), Write(S.note, { runTime: 1 })]));
    // two lines on the sheet, each named by one small letter at its upper end
    S.ab = sh.ab.map(([p, q], k) => [
      Line(p, q, { stroke: K.text, width: 2.5, z: 6 }),
      new Label(latin('ab'[k]), { at: q[1] > p[1] ? q : p, dx: 14 * ui, dy: -6 * ui, size: ctx.narrow ? 18 : 20, color: K.text, z: 20 }),
    ]);
    await ctx.play(LaggedStart(S.ab.map(([l, n]) => Succession([Create(l, { runTime: 0.8 }), Write(n, { runTime: 0.5 })])), { lagRatio: 0.5 }));
  });

  // ================================================================== plane-cards
  beat('plane-cards', {
    learn: 'Four cards make claims about lines on the sheet. Is each one true or false? Drag each card onto true or false below.',
    teach: 'Drag each card onto true or false.',
    ask: 'In a plane, what can you say about two lines that are perpendicular to a third line?',
    answer: 'They are parallel to each other.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow, sh = SHEET(narrow);
    const w = (S.opts = W.sorter(ctx.scene, CARDS.map((c) => ({ id: c.id, text: c.text, tag: c.tag })), [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }], { size: narrow ? 14 : 16 }));
    const ins = merge(w.inset(), { top: Math.ceil(28 * ui) });
    // the two sample lines leave: the cards are about any lines on the sheet
    const ab = (S.ab || []).flat().filter(hasKid);
    await ctx.play(AnimGroup([ctx.frame(sh.region, { insets: ins, pad: narrow ? 10 : 16, runTime: 0.8 }), ...(ab.length ? [FadeOut(ab, { runTime: 0.6 })] : [])]));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, CARD_KEY) });
    ctx.say('In a plane, two lines perpendicular to a third come out parallel, not perpendicular. The next two drawings show why.', 'Each card in its bin.');
    await ctx.play(w.reveal(CARD_KEY));
  });

  // ================================================================== card-two and card-four: the two false cards, drawn
  // two small drawings on the sheet: [a ⊥ c and b ⊥ c give a ∥ b], [p ⊥ q and r ∥ p give r ⊥ q]
  function sheetDiagrams(ctx, cs) {
    const sq = (x, y, sx = 1, sy = 1) => Poly([[x + 0.3 * sx, y], [x + 0.3 * sx, y + 0.3 * sy], [x, y + 0.3 * sy]], { stroke: K.text, width: 2, z: 12, cap: 'butt', join: 'miter' });
    const nm = (s, at, dx, dy, color = K.text) => new Label(latin(s), { at, dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 20 });
    const small = (tex, at, dy) => new Label(tex, { at, dy: dy * ctx.uiScale, size: ctx.narrow ? 13 : 14, color: K.muted, z: 20 });
    const [c1, c2] = cs, hl = ctx.narrow ? 1.4 : 1.9, top1 = c1[1] + 1.2;
    const yt = c1[1] - 0.8, xa = c1[0] - 0.8, xb = c1[0] + 0.8;
    // the result sits a fixed number of pixels under the lowest line end, so it never touches a line at any scale
    const first = [
      Line([c1[0] - hl, yt], [c1[0] + hl, yt], { stroke: K.text, width: 2.5, z: 6 }),
      Line([xa, yt - 0.5], [xa, top1], { stroke: K.par, width: 2.5, z: 6 }),
      Line([xb, yt - 0.5], [xb, top1], { stroke: K.par, width: 2.5, z: 6 }),
      sq(xa, yt), sq(xb, yt),
      nm('a', [xa, top1], 0, -14, K.par), nm('b', [xb, top1], 0, -14, K.par), nm('c', [c1[0] + hl, yt], 12, 0),
      small('\\text{card 2}', [c1[0], top1], -36),
      new Label('a\\parallel b', { at: [c1[0], yt - 0.5], dy: 22 * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.par, z: 20 }),
    ];
    const yp = c2[1] - 0.5, yr = c2[1] + 0.9, xq = c2[0] - 0.7;
    const second = [
      Line([c2[0] - hl, yp], [c2[0] + hl, yp], { stroke: K.par, width: 2.5, z: 6 }),
      Line([c2[0] - hl, yr], [c2[0] + hl, yr], { stroke: K.par, width: 2.5, z: 6 }),
      Line([xq, yp - 0.7], [xq, yr + 0.7], { stroke: K.text, width: 2.5, z: 6 }),
      sq(xq, yp), sq(xq, yr),
      nm('p', [c2[0] + hl, yp], 12, 0, K.par), nm('r', [c2[0] + hl, yr], 12, 0, K.par), nm('q', [xq, yr + 0.7], 0, -14),
      small('\\text{card 4}', [c2[0], yr + 0.7], -36),
      new Label('r\\perp q', { at: [c2[0], yp - 0.7], dy: 22 * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.perp, z: 20 }),
    ];
    return [first, second];
  }
  const drawOn = (ms) => LaggedStart(ms.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.8 }))), { lagRatio: 0.12 });
  beat('card-two', {
    learn: 'Card 2 claimed: if a and b are both ⊥ c, then a ⊥ b. But both stand square on c, so they point the same way: a ∥ b.',
    teach: 'Card 2: a ⊥ c and b ⊥ c give a ∥ b.',
    ask: 'On a sheet, two lines are both perpendicular to a third. Why can’t they meet?',
    answer: 'Both point square to the third line, so they point the same way and stay the same distance apart: they are parallel.',
  }, async (ctx) => {
    ctx.say();
    // the sorted cards leave; the sheet and its note stay, and the sheet takes the freed room
    const keep = new Set([S.sheet, S.note]);
    const gone = ctx.scene.mobs.filter((m) => !keep.has(m));
    S.opts = null;
    const sh = SHEET(ctx.narrow);
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), ctx.frame(sh.region, { insets: sheetTop(ctx), pad: ctx.narrow ? 10 : 16, runTime: 1 })]));
    S.diagrams = sheetDiagrams(ctx, sh.at);
    await ctx.play(drawOn(S.diagrams[0]));
  });

  beat('card-four', {
    learn: 'Card 4 claimed: if r ∥ p and q ⊥ p, then r ∥ q. But r runs the same way as p, so q crosses r square too: r ⊥ q.',
    teach: 'Card 4: r ∥ p and q ⊥ p give r ⊥ q.',
    ask: 'Which true card does the same drawing show?',
    answer: 'Card 3: q is perpendicular to p, one of the two parallel lines p and r, and it is perpendicular to r too.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(drawOn(S.diagrams[1]));
  });

  // ================================================================== confess and space
  const CARD2 = 'Two lines perpendicular to a third line are parallel to each other.';
  const VERDICT = 'In space: not always.';
  beat('confess', {
    learn: 'I have to confess: “they point the same way” only works on one flat sheet. On a cube, DK and DB are both perpendicular to DL.',
    teach: 'On the cube: DK ⊥ DL and DB ⊥ DL.',
    ask: 'Find two cube edges that are both perpendicular to DL.',
    answer: 'DK and DB meet DL at D; TL and LE meet it at L. Each forms a right angle with DL.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const size = narrow ? 17 : 21, width = Math.min(stageW(ctx), 600 * ui);
    const h = W.measure(CARD2, { size: size * ui, width }).h;
    const vh = W.measure(VERDICT, { size: (size - 2) * ui, width }).h;
    S.cardBox = { size, width, h, vh };
    const c = await realCube(ctx, { top: Math.ceil(h + vh + 24 * ui) });
    c.paint('DL', K.text, 3.5);
    await ctx.play(AnimGroup([c.paintAnim('DK', K.perp, 3), c.paintAnim('DB', K.perp, 3)]));
    // DK and DB each stand square on DL: one gold mark at a time, each on its own face, which shades for a moment
    // (the marks are large enough to read on a phone; the face shows which square each mark lies in)
    const sqs = (S.sqs = [c.square('D', 0, 1, 0.28, K.perp), c.square('D', 1, 2, 0.28, K.perp)]);
    for (const [m, face] of [[sqs[0], 'front'], [sqs[1], 'left']]) {
      await ctx.play(AnimGroup([c.fill(face, K.perp, 0.14, 0.6), Create(m, { runTime: 0.7 })]));
      await ctx.wait(0.3);
      await ctx.play(c.fill(face, K.perp, 0, 0.5));
    }
  });

  beat('space', {
    learn: 'DK and DB also meet at D in a right angle. So in space, among solid things off the sheet, two lines ⊥ a third needn’t be parallel.',
    teach: 'In space: DK ⊥ DB, not parallel.',
    ask: 'Find two cube edges that are both perpendicular to DL but not parallel to each other.',
    answer: 'DK and DB (or TL and LE): they meet, at D (or L), at a right angle.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, c = S.cube, { size, width, h, vh } = S.cardBox;
    // the gold marks step aside, and one white mark on the floor of the cube shows DK and DB square to each other
    const between = c.square('D', 0, 2, 0.3, K.text);
    const old = (S.sqs || []).filter(hasKid);
    await ctx.play(AnimGroup([...(old.length ? [FadeOut(old, { runTime: 0.6 })] : []), c.fill('bottom', K.text, 0.14, 0.8)]));
    await ctx.play(Create(between, { runTime: 0.9 }));
    const card = (S.card = Text(CARD2, { space: 'hud', at: [centerX(ctx), ctx.insets.top + 8 * ui + h / 2], size, width, color: K.text, z: 30 }));
    await ctx.play(Write(card, { runTime: 2.2 }));
    const sp = [...card.el.querySelectorAll('span')].find((e) => e.textContent.trim() === 'parallel');
    if (sp) {
      const r = sp.getBoundingClientRect(), svg = ctx.scene.svg.getBoundingClientRect(), y = r.top - svg.top + r.height / 2;
      const strike = Line([r.left - svg.left - 3, y], [r.right - svg.left + 3, y], { space: 'hud', stroke: K.muted, width: 2.5, z: 31 });
      await ctx.play(Create(strike, { runTime: 0.7 }));
    }
    const verdict = (S.verdict = Text(VERDICT, { space: 'hud', at: [centerX(ctx), ctx.insets.top + 14 * ui + h + vh / 2], size: size - 2, width, color: K.truth, z: 30 }));
    await ctx.play(Write(verdict, { runTime: 0.9 }));
  });

  // ================================================================== sorted: what we know about the edges so far
  beat('sorted', {
    learn: 'So far: 3 edges parallel to DL (violet); 4 perpendicular to it (gold), in square corners, 2 at D and 2 at L. 4 gray edges are left.',
    teach: 'Violet: parallel to DL. Gold: perpendicular.',
    ask: 'Which edges are perpendicular to DL, and where do they meet it?',
    answer: 'DK and DB meet it at D; TL and LE meet it at L.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.card = null;
    const ins = topIns(ctx);
    camNow(ctx, cubeSpec(ctx, ins));
    S.ins = ins;
    const c = (S.cube = F.cube(ctx.scene, { labels: true, labelSize: ctx.narrow ? 17 : 19 }));
    c.paint('DL', K.text, 3.5);
    for (const e of C.edgesOf('parallel')) c.paint(e, K.par, 3);
    for (const e of C.edgesOf('perpendicular')) c.paint(e, K.perp, 3);
    for (const e of C.edgesOf('neither')) c.paint(e, K.muted, 2);
    for (const e of C.EDGES) if (C.HIDDEN.includes(e)) for (const m of c.edges[e]) m.set({ dash: '7 6' });
    // one right-angle mark for each gold edge: DK and DB at D, LT and LE at L
    const sqs = [c.square('D', 0, 1, 0.25), c.square('D', 1, 2, 0.25), c.square('L', 1, 0, 0.25), c.square('L', 1, 2, 0.25)];
    await ctx.play(AnimGroup([c.show({ runTime: 0.7, lag: 0.12 }), c.showLabels()]));
    await ctx.play(LaggedStart(sqs.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== your-turn
  beat('your-turn', {
    learn: 'Your turn. How many of the cube’s edges are neither parallel nor perpendicular to DL? Tap 0, 2, 4 or 6 below.',
    teach: 'Tap 0, 2, 4 or 6: how many are neither?',
    ask: 'Name the edges that are neither parallel nor perpendicular to DL, and explain.',
    answer: 'BR, SE, KR and TS. They do not meet DL, so they form no right angle with it (not perpendicular), and no plane contains both (not parallel).',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    const w = (S.opts = options(ctx, [0, 2, 4, 6].map((n) => ({ id: `n${n}`, text: String(n) })), { markWrong: true }));
    const ins = (S.ins = merge(w.inset(), topIns(ctx)));
    await ctx.play(camTo(ctx, cubeSpec(ctx, ins), 0.8));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    if (pick === 'n4') ctx.say('Four: BR, SE, KR and TS. They never meet DL, so they make no angle with it, and no plane holds both.', 'Four edges: neither.');
    else if (pick === 'n0') ctx.say('They look square to DL, but they never meet it, so they make no right angle with it. Nor do they share a plane: four.', 'Four edges: neither.');
    else ctx.say('BR, SE, KR and TS never meet DL (so not perpendicular) and share no plane with it (so not parallel): four.', 'Four edges: neither.');
    await ctx.play(w.reveal('n4'));
    for (const e of C.edgesOf('neither')) await ctx.play(c.paintAnim(e, K.neither, 3.5, 0.7));
  });

  // ================================================================== no-plane: why never meeting is not enough
  beat('no-plane', {
    learn: 'DL and KR never meet, yet aren’t parallel: D, L and K determine one plane, the front face, and R lies behind it.',
    teach: 'No plane holds both DL and KR.',
    ask: 'Why are DL and KR not parallel, though they never meet?',
    answer: 'Parallel lines must lie in one plane. Three points not on one line determine exactly one plane, so D, L and K lie only in the front face; R is not in it, so no plane holds both lines.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube, ins = topIns(ctx);
    const anims = [camTo(ctx, cubeSpec(ctx, ins), 0.8)];
    if (S.opts) anims.push(S.opts.hide());
    await ctx.play(AnimGroup(anims));
    S.opts = null;
    S.ins = ins;
    const a = extLine(ctx, ins, C.V.D, C.V.L, K.text, 2), b = extLine(ctx, ins, C.V.K, C.V.R, K.neither, 2.5, [0.6, 1.5]);
    S.ext = [a.line, b.line, ...a.heads, ...b.heads];
    await ctx.play(AnimGroup([Create(a.line, { runTime: 1 }), Create(b.line, { runTime: 1 }), FadeIn([...a.heads, ...b.heads], { runTime: 0.8 })]));
    // the plane through DL and K: the front face; R sits off it, behind
    await ctx.play(c.fill('front', K.text, 0.12, 0.9));
    await ctx.play(Indicate(c.labels.R, { scale: 1.5, runTime: 1 }));
    S.note = T('no plane holds both', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 17 : 20, color: K.muted });
    await ctx.play(Write(S.note, { runTime: 0.9 }));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back to the crate. It can be built: one plank is cut in two, front and back. From exactly one spot, the pieces line up.',
    teach: 'The crate, from the side.',
    ask: 'How could such a crate be built and photographed?',
    answer: 'One way: the plank at one crossing is made of two separate pieces, one at the front and one at the back, and the camera is placed where they appear to line up.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    w.setDraft(S.build || 'yes');
    w.lock();
    const ins = merge(w.inset(), topIns(ctx));
    camNow(ctx, cubeSpec(ctx, ins));
    S.crate = F.crate(ctx.scene, { passes: C.MODES.impossible });
    const view = (S.view = T('from the camera’s spot', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 17 : 20, color: K.muted }));
    await ctx.play(AnimGroup([S.crate.show(), Write(view, { runTime: 1.2 })]));
    await ctx.play(w.show());
    await ctx.wait(0.3);
    view.setContent('from the side');
    await ctx.play(AnimGroup([S.crate.swing(-1.1, 2.8), Transform(S.crate.planks.KT, { stroke: K.truth }, { runTime: 1.6 })]));
    await ctx.wait(1);
    await ctx.play(S.crate.swing(0, 2.8));
    view.setContent('from the camera’s spot');
    ctx.say(S.build === 'yes' || S.build === undefined
      ? 'As you guessed: the photo shows a real crate. Only the camera’s spot makes it look impossible.'
      : 'As a cube it’s impossible, but the photo shows a real crate. The trick works only from the camera’s spot.', 'The crate is real.');
    await ctx.play(w.reveal('yes'));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Parallel lines lie in one plane and never meet (∥).',
    'Perpendicular lines form a right angle (⊥).',
    `${THM.four[0]}: ${THM.four[1]}`,
    `${THM.equal[0]}: ${THM.equal[1]}`,
    'In space, two lines can be neither parallel nor perpendicular.',
  ];
  beat('takeaway', {
    learn: 'Five things to keep: what parallel and perpendicular mean, two theorems about right angles, and what changes in space.',
    teach: 'What to keep from this lesson.',
    ask: 'What makes two lines parallel, and what makes them perpendicular? State the two theorems.',
    answer: 'Parallel: one plane, never meeting. Perpendicular: they form a right angle. Perpendicular lines form four right angles; any two right angles are equal.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18;
    const textW = width - numW;
    // lines per item, measured in the page's font, so the rows stack without touching (measure centers; the rows are left-aligned)
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || size * ui * 1.25);
    const gap = (n ? 10 : 12) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows;
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next chapter: a star-shaped solid found in 1809, built of many triangles. When are two triangles exactly alike?',
    teach: 'Next: Chapter 4, Congruent Triangles.',
    ask: 'What would you check to be sure two triangles are exactly alike?',
    answer: 'Discussion; Chapter 4 answers it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-4.4, -4.2, 4.4, 4.2], { pad: ctx.narrow ? 10 : 16 });
    const st = (S.star = F.star(ctx.scene, { at: [0, 0], scale: 1.9 }));
    ctx.scene.add(...st.faces);
    await ctx.play(st.show());
    const order = st.faces.map((m, i) => [m, i]).sort((a, b) => ((a[1] * 7) % 20) - ((b[1] * 7) % 20)).map((x) => x[0]);
    await ctx.play(AnimGroup([st.spin(140, 8), LaggedStart(order.map((m) => st.flash(m, 0.45, 0.9)), { lagRatio: 0.3 })]));
  });

  root.LESSON = { title: 'Parallel and Perpendicular Lines', beats };
})(window);
