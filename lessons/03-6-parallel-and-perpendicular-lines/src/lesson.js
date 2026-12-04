// "Parallel and Perpendicular Lines": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (cube) resets it, so replaying the
// beats up to any step always rebuilds the same picture.
// Colors: edges and lines parallel to DL periwinkle, edges perpendicular to DL gold, edges that are neither pink; DL itself and
// the right-angle squares white; hidden edges grey and dashed. The learner's guess is yellow and the truth blue; green and red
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
    const [p, q] = G.clipLine(a2, b2, visible(ctx, 8, ins));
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
  // the real cube with its letters, drawn on
  async function realCube(ctx, ins) {
    camNow(ctx, cubeSpec(ctx, ins));
    S.ins = ins;
    S.cube = F.cube(ctx.scene, { labels: true, labelSize: ctx.narrow ? 17 : 19 });
    await ctx.play(S.cube.show({ runTime: 0.7, lag: 0.12 }));
    await ctx.play(S.cube.showLabels());
    return S.cube;
  }

  // ================================================================== 2 cube
  beat('cube', {
    learn: 'A famous print shows a young man holding this cube. Look where its edges cross: no real cube could look like this.',
    teach: 'An impossible cube.',
    ask: 'Where does the cube go wrong?',
    answer: 'At the two circled crossings; the next step compares them with real cubes.',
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

  // ================================================================== 3 which
  const WHICH = (narrow) => (narrow
    ? { sc: 0.72, pos: [[0, 6.6], [0, 0], [0, -6.6]], region: [-3.7, -9.6, 3.7, 9.6] }
    : { sc: 0.72, pos: [[-7, 0], [0, 0], [7, 0]], region: [-10.4, -3.5, 10.4, 3.5] });
  const frameAround = (g, i, grow = 0, color = K.muted, width = 1.5) => {
    const [x, y] = g.pos[i], hw = 0.5 * (C.BOX[2] - C.BOX[0]) * g.sc + 0.2 + grow, hh = 0.5 * (C.BOX[3] - C.BOX[1]) * g.sc + 0.2 + grow;
    return Poly([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]], { closed: true, stroke: color, width, join: 'miter', cap: 'butt', z: 4 });
  };
  beat('which', {
    learn: 'These three cubes differ only at the two crossings. One of them can’t be a real cube. Tap it.',
    teach: 'Tap the cube that can’t be real.',
    ask: 'Why is the third cube impossible?',
    answer: 'At one crossing the front face’s edge passes in front; at the other, the back face’s edge does. A real cube can be seen either way, but not both at once.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const g = WHICH(ctx.narrow);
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
    else ctx.say(`That one’s real: a cube seen from ${pick === 'c1' ? 'above' : 'below'}. The third mixes two views, front edge in front at one crossing, back at the other.`, 'Two real cubes and one impossible.');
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

  // ================================================================== 4 build
  beat('build', {
    learn: 'Could anyone build a real wooden crate that looks exactly like this in a photograph? Tap your answer.',
    teach: 'Tap: could someone build it?',
    ask: 'Could a real crate look like this in a photograph?',
    answer: 'Hold the answer until the end of the lesson.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    camNow(ctx, cubeSpec(ctx, w.inset()));
    S.crate = F.crate(ctx.scene, { passes: C.MODES.impossible });
    await ctx.play(S.crate.show());
    await ctx.play(w.show());
    S.build = await ctx.ask(w, { default: 'yes' });
    ctx.say('Hold that thought. First, the two ways a cube’s edges can relate: parallel and perpendicular.', 'Your answer, kept for later.');
    await ctx.play(w.hide());
    S.opts = null;
  });

  // ================================================================== 5 parallel
  beat('parallel', {
    learn: 'Edges DL and KT lie in lines that never meet, however far they run, and both lie in one plane. Such lines are parallel.',
    teach: 'Parallel edges.',
    ask: 'What two things make two lines parallel?',
    answer: 'They lie in the same plane, and they do not intersect.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const c = await realCube(ctx, topIns(ctx));
    await ctx.play(AnimGroup([c.paintAnim('DL', K.par, 3), c.paintAnim('KT', K.par, 3)]));
    const a = extLine(ctx, S.ins, C.V.D, C.V.L, K.par), b = extLine(ctx, S.ins, C.V.K, C.V.T, K.par);
    S.ext = [a.line, b.line, ...a.heads, ...b.heads];
    await ctx.play(AnimGroup([Create(a.line, { runTime: 1.2 }), Create(b.line, { runTime: 1.2 }), FadeIn([...a.heads, ...b.heads], { runTime: 1 })]));
    await ctx.play(c.fill('front', K.par, 0.12, 1));
    S.row = pairRow(ctx, 'parallel', K.par, `\\overline{DL}\\parallel\\overline{KT}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
    await ctx.play(Write(S.row[1], { runTime: 1 }));
  });

  // ================================================================== 6 perpendicular
  beat('perpendicular', {
    learn: 'Edges DL and DK meet at D and form a right angle. Lines that form a right angle are perpendicular.',
    teach: 'Perpendicular edges.',
    ask: 'What makes two lines perpendicular?',
    answer: 'They form a right angle (so they must meet).',
  }, async (ctx) => {
    ctx.say();
    const c = S.cube;
    await ctx.play(AnimGroup([FadeOut([...S.ext, ...S.row], { runTime: 0.7 }), c.fill('front', K.par, 0, 0.7), c.paintAnim('KT', K.text, 2), c.paintAnim('DL', K.perp, 3), c.paintAnim('DK', K.perp, 3)]));
    S.sqD = c.square('D', 0, 1, 0.16);
    await ctx.play(Create(S.sqD, { runTime: 0.7 }));
    S.row = pairRow(ctx, 'perpendicular', K.perp, `\\overline{DL}\\perp\\overline{DK}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
    await ctx.play(Write(S.row[1], { runTime: 1 }));
  });

  // ================================================================== 7 four-right
  const OA = { A: [-4.4, 0], B: [4.4, 0], C: [0, 4.4], D: [0, -4.4] };
  const OLAB = { A: [-16, -2], B: [16, -2], C: [0, -16], D: [0, 16] };
  beat('four-right', {
    learn: '$\\angle AOC$ is a right angle, so $AB \\perp CD$. How many right angles do the two lines make in all? Tap your answer.',
    teach: 'Tap how many right angles.',
    ask: 'If AB ⊥ CD at O, why are all four angles right angles?',
    answer: '∠AOD and ∠BOC each form a linear pair with ∠AOC, so each is 180° − 90° = 90°; ∠DOB is vertical to ∠AOC, so it is 90°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, O = [0, 0];
    const w = (S.opts = options(ctx, [{ id: 'n1', text: '1' }, { id: 'n2', text: '2' }, { id: 'n4', text: '4' }]));
    const ins = merge(w.inset(), topIns(ctx));
    ctx.frameNow([-5.2, -5, 5.2, 5], { insets: ins, pad: ctx.narrow ? 12 : 20 });
    const lines = [Line(OA.A, OA.B, { stroke: K.text, width: 2.5, z: 6 }), Line(OA.C, OA.D, { stroke: K.text, width: 2.5, z: 6 })];
    const names = Object.keys(OA).map((k) => tag(ctx, OA[k], latin(k), OLAB[k][0], OLAB[k][1]));
    const arcOpts = { rpx: 30, size: 17 };
    const arcs = (S.arcs = {
      AOC: AN.arc(ctx.scene, O, OA.A, OA.C, Object.assign({ color: K.text }, arcOpts)),
      AOD: AN.arc(ctx.scene, O, OA.A, OA.D, Object.assign({ color: K.muted, right: false, label: '?' }, arcOpts)),
      BOC: AN.arc(ctx.scene, O, OA.B, OA.C, Object.assign({ color: K.muted, right: false, label: '?' }, arcOpts)),
      DOB: AN.arc(ctx.scene, O, OA.D, OA.B, Object.assign({ color: K.muted, right: false, label: '?' }, arcOpts)),
    });
    await ctx.play(LaggedStart([...lines.map((l) => Create(l, { runTime: 0.9 })), ...names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(Object.values(arcs).map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    ctx.say(pick === 'n4'
      ? 'Four. $\\angle AOD$ and $\\angle BOC$ each make a linear pair with $\\angle AOC$: $180 - 90 = 90$. $\\angle DOB$ is vertical to $\\angle AOC$: 90.'
      : 'All four: $\\angle AOD$ and $\\angle BOC$ make linear pairs with $\\angle AOC$ ($180 - 90 = 90$), and $\\angle DOB$ is vertical to it.', 'Four right angles.');
    await ctx.play(w.reveal('n4'));
    const sz = ctx.narrow ? 13 : 14;
    const turn = (a) => { a.set({ right: true, color: K.text, label: '90^{\\circ}' }); return a.flash(); };
    await ctx.play(turn(arcs.AOC));
    const steps = [['AOD', 'linear pair', [-2.7, -3.3]], ['BOC', 'linear pair', [2.7, 3.3]], ['DOB', 'vertical', [2.7, -3.3]]];
    for (const [k, why, at] of steps) {
      const note = Text(why, { at, size: sz, color: K.muted, z: 25 });
      await ctx.play(AnimGroup([turn(arcs[k]), Write(note, { runTime: 0.8 })]));
    }
    S.four = T('four right angles', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 20 : 24 });
    await ctx.play(Write(S.four, { runTime: 1 }));
    ctx.say('So perpendicular lines form four right angles. And any two right angles are equal: both measure 90°.', 'Right angles are all equal.');
  });

  // ================================================================== 8 parallel-count
  beat('parallel-count', {
    learn: 'Back to the cube. How many of its other edges are parallel to edge DL? Tap your answer.',
    teach: 'Tap how many edges are parallel to DL.',
    ask: 'Name the edges parallel to DL.',
    answer: 'KT, EB and RS: the other three upright edges.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [1, 2, 3, 4].map((n) => ({ id: `n${n}`, text: String(n) }))));
    const c = await realCube(ctx, merge(w.inset(), topIns(ctx)));
    c.paint('DL', K.text, 3.5);
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n3' });
    ctx.say(pick === 'n3'
      ? 'Three: KT, EB and RS. Each lies in one plane with DL and never meets it. RS shares a plane that slices the cube.'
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

  // ================================================================== 9 plane-cards
  const CARDS = [
    { id: 'c1', text: 'Two lines parallel to a third line are parallel to each other.', tag: 'both ∥ a third', key: 'true' },
    { id: 'c2', text: 'Two lines perpendicular to a third line are perpendicular to each other.', tag: 'both ⊥ a third', key: 'false' },
    { id: 'c3', text: 'A line perpendicular to one of two parallel lines is perpendicular to the other.', tag: '⊥ one of two ∥', key: 'true' },
    { id: 'c4', text: 'A line parallel to one of two perpendicular lines is parallel to the other.', tag: '∥ one of two ⊥', key: 'false' },
  ];
  const CARD_KEY = Object.fromEntries(CARDS.map((c) => [c.id, c.key]));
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
      small('\\text{both }\\perp\\text{ a third}', [c1[0], top1], -36),
      new Label('a\\parallel b', { at: [c1[0], yt - 0.5], dy: 22 * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.par, z: 20 }),
    ];
    const yp = c2[1] - 0.5, yr = c2[1] + 0.9, xq = c2[0] - 0.7;
    const second = [
      Line([c2[0] - hl, yp], [c2[0] + hl, yp], { stroke: K.par, width: 2.5, z: 6 }),
      Line([c2[0] - hl, yr], [c2[0] + hl, yr], { stroke: K.par, width: 2.5, z: 6 }),
      Line([xq, yp - 0.7], [xq, yr + 0.7], { stroke: K.text, width: 2.5, z: 6 }),
      sq(xq, yp), sq(xq, yr),
      nm('p', [c2[0] + hl, yp], 12, 0, K.par), nm('r', [c2[0] + hl, yr], 12, 0, K.par), nm('q', [xq, yr + 0.7], 0, -14),
      small('\\parallel\\text{ one of two }\\perp', [c2[0], yr + 0.7], -36),
      new Label('r\\perp q', { at: [c2[0], yp - 0.7], dy: 22 * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.perp, z: 20 }),
    ];
    return [first, second];
  }
  beat('plane-cards', {
    learn: 'Each card is about lines in one plane, like lines drawn on paper. Sort it: true or false?',
    teach: 'Sort each card: true or false.',
    ask: 'In a plane, what can you say about two lines that are perpendicular to a third line?',
    answer: 'They are parallel to each other.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const before = new Set(ctx.scene.mobs);
    const w = (S.opts = W.sorter(ctx.scene, CARDS.map((c) => ({ id: c.id, text: c.text, tag: c.tag })), [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }], { size: narrow ? 14 : 16 }));
    const ins = merge(w.inset(), { top: Math.ceil(28 * ui) });
    const sheetPts = narrow ? [[-3, -6.4], [2.4, -6.4], [3.4, 6.4], [-2.4, 6.4]] : [[-6.2, -2.4], [4.6, -2.4], [6.2, 2.4], [-4.6, 2.4]];
    const region = narrow ? [-3.6, -6.8, 3.6, 6.8] : [-6.6, -2.8, 6.6, 2.8];
    ctx.frameNow(region, { insets: ins, pad: narrow ? 10 : 16 });
    S.sheet = Poly(sheetPts, { closed: true, stroke: K.muted, width: 1.5, fill: '#ffffff', fillOpacity: 0.05, join: 'miter', z: 2 });
    S.note = T('all the lines lie in one plane', [centerX(ctx), ctx.insets.top + 14 * ui], { size: narrow ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([Create(S.sheet, { runTime: 1.2 }), Write(S.note, { runTime: 1 })]));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, CARD_KEY) });
    ctx.say('In a plane, two lines perpendicular to a third come out parallel, not perpendicular. Draw it and see.', 'Each card in its bin.');
    await ctx.play(w.reveal(CARD_KEY));
    if (narrow) {
      // the tall bins leave the sheet too little room: once the sort is read, clear them, keep the score, and let the sheet grow
      await ctx.wait(1.2);
      const mine = new Set([S.sheet, S.note]);
      const gone = ctx.scene.mobs.filter((m) => !before.has(m) && !mine.has(m));
      const score = (S.score = T(`${w.score(CARD_KEY).right} of ${CARDS.length} match`, [centerX(ctx), ctx.size.h - ctx.insets.bottom - 20 * ui], { size: 16, color: K.muted }));
      const ins2 = { top: ins.top, bottom: Math.ceil(44 * ui) };
      await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.7 }), Write(score, { runTime: 0.8 }), ctx.frame(region, { insets: ins2, pad: 10, runTime: 1.2 })]));
    }
    const cs = narrow ? [[-0.2, 3.2], [-0.2, -3.4]] : [[-2.4, 0], [2.4, 0]];
    const [first, second] = sheetDiagrams(ctx, cs);
    await ctx.play(LaggedStart(first.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.8 }))), { lagRatio: 0.12 }));
    await ctx.play(LaggedStart(second.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.8 }))), { lagRatio: 0.12 }));
  });

  // ================================================================== 10 confess
  const CARD2 = 'Two lines perpendicular to a third line are parallel to each other.';
  beat('confess', {
    learn: 'I have to confess: I kept every card on one flat sheet. On the cube, DK and DB are both perpendicular to DL, and to each other.',
    teach: 'Off the page, on the cube.',
    ask: 'Find two cube edges that are both perpendicular to DL but not parallel to each other.',
    answer: 'DK and DB (or TL and LE): they meet, at D (or L), at a right angle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const size = narrow ? 17 : 21, width = Math.min(stageW(ctx), 600 * ui);
    const h = W.measure(CARD2, { size: size * ui, width }).h;
    const VERDICT = 'In space: not always.';
    const vh = W.measure(VERDICT, { size: (size - 2) * ui, width }).h;
    const ins = { top: Math.ceil(h + vh + 24 * ui) };
    const c = await realCube(ctx, ins);
    c.paint('DL', K.text, 3.5);
    await ctx.play(AnimGroup([c.paintAnim('DK', K.perp, 3), c.paintAnim('DB', K.perp, 3)]));
    // DK and DB each stand square on DL (small orange marks running up DL), and square on each other
    // (one larger white mark on the floor of the cube): different sizes and colours keep the three apart at D
    const sqs = [c.square('D', 0, 1, 0.13, K.perp), c.square('D', 1, 2, 0.13, K.perp)];
    await ctx.play(LaggedStart(sqs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const between = c.square('D', 0, 2, 0.3, K.text);
    await ctx.play(AnimGroup([Create(between, { runTime: 0.9 })]));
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
    ctx.say('In space, two lines perpendicular to a third needn’t be parallel. Off the flat page, the rules change.', 'Space is not a page.');
  });

  // ================================================================== 11 your-turn
  beat('your-turn', {
    learn: 'Your turn. How many of the cube’s other edges are neither parallel nor perpendicular to DL? Tap your answer.',
    teach: 'Your turn: how many are neither?',
    ask: 'Name the edges that are neither parallel nor perpendicular to DL, and explain.',
    answer: 'BR, SE, KR and TS. They do not meet DL, so they form no right angle with it (not perpendicular), and no plane contains both (not parallel).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [0, 2, 4, 6].map((n) => ({ id: `n${n}`, text: String(n) })), { markWrong: true }));
    const ins = merge(w.inset(), topIns(ctx));
    camNow(ctx, cubeSpec(ctx, ins));
    S.ins = ins;
    const c = (S.cube = F.cube(ctx.scene, { labels: true, labelSize: ctx.narrow ? 17 : 19 }));
    c.paint('DL', K.text, 3.5);
    for (const e of C.edgesOf('parallel')) c.paint(e, K.par, 3);
    for (const e of C.edgesOf('perpendicular')) c.paint(e, K.perp, 3);
    for (const e of C.edgesOf('neither')) c.paint(e, K.muted, 2);
    for (const e of C.EDGES) if (C.HIDDEN.includes(e)) for (const m of c.edges[e]) m.set({ dash: '7 6' });
    const sqs = [c.square('D', 0, 1, 0.2), c.square('L', 1, 0, 0.2)];
    await ctx.play(AnimGroup([c.show({ runTime: 0.7, lag: 0.12 }), c.showLabels()]));
    await ctx.play(LaggedStart(sqs.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    if (pick === 'n4') ctx.say('Four: BR, SE, KR and TS. They never meet DL, so they make no angle with it, and no plane holds both.', 'Four edges: neither.');
    else if (pick === 'n0') ctx.say('They look square to DL, but they never meet it, so they make no right angle with it. Nor do they share a plane: four.', 'Four edges: neither.');
    else ctx.say('BR, SE, KR and TS never meet DL (so not perpendicular) and share no plane with it (so not parallel): four.', 'Four edges: neither.');
    await ctx.play(w.reveal('n4'));
    for (const e of C.edgesOf('neither')) {
      await ctx.play(c.paintAnim(e, K.neither, 3.5, 0.7));
      if (e === 'KR') {
        const a = extLine(ctx, ins, C.V.D, C.V.L, K.text, 2), b = extLine(ctx, ins, C.V.K, C.V.R, K.neither, 2.5, [0.6, 1.5]);
        S.ext = [a.line, b.line, ...a.heads, ...b.heads];
        await ctx.play(AnimGroup([Create(a.line, { runTime: 1 }), Create(b.line, { runTime: 1 }), FadeIn([...a.heads, ...b.heads], { runTime: 0.8 })]));
        S.note = T('no plane holds both', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 17 : 20, color: K.muted });
        await ctx.play(Write(S.note, { runTime: 0.9 }));
        await ctx.wait(0.4);
        await ctx.play(FadeOut([...S.ext, S.note], { runTime: 0.6 }));
      }
    }
  });

  // ================================================================== 12 resolve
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

  // ================================================================== 13 teaser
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
