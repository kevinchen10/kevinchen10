// "Parallel and Perpendicular Lines": the opening quote, then 35 beats, written for someone meeting the topic for the first time:
// every object is drawn and named before a caption asks about it, one idea per beat. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (cube)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: edge DL (the edge everything is compared with) white and thick; edges and lines parallel to DL violet
// (periwinkle), edges perpendicular to DL gold, edges that are neither pink; hidden edges gray and dashed. In the figure of lines
// AB and CD: ∠AOC and the angle across from it, ∠DOB, gold; their neighbors ∠AOD and ∠BOC lavender. The learner's guess is
// yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): an edge or angle drawn in color is that color in the words
// while its picture is up, never more than three tinted symbols in one caption.
// The four right angles are argued, not announced: after the guess, a beat asks what ties ∠AOD to ∠AOC (measuring shows one
// drawing only), and the next steps answer with the linear pairs and the vertical angles. Each rewritten line moves its symbols
// (TransformMatchingTex): 90 flies in for ∡AOC, the 90 hops across the equals sign, and 90 takes the place of ∡AOC again for
// ∡DOB. Then line CD turns live under the learner's finger before the theorem is stated for every pair of perpendicular lines.
// The Equal Right Angles Theorem chains two rows, ∡AOC = 90 and ∡LDK = 90 (the cube's corner D, drawn small beside the lines),
// into ∡AOC = ∡LDK. Before the crate is swung round, a beat asks how one plank could pass in front and behind at once.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Anim, TransformMatchingTex } = E;
  const C = root.CUBE, F = root.FIG;
  const K = Object.assign({ right: '#83c167' }, F.K);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays agree.
  const edge = (n, color) => [[n, color]]; // one entry for words and formulas (\overline{KT} included)
  const ang = (n, color) => [[`∠${n}`, color, 'text'], [`\\angle ${n}`, color, 'tex'], [`\\measuredangle ${n}`, color, 'tex']];
  const TT = {
    KT: edge('KT', K.par), EB: edge('EB', K.par), RS: edge('RS', K.par),
    DK: edge('DK', K.perp), DB: edge('DB', K.perp), TL: edge('TL', K.perp), LE: edge('LE', K.perp),
    KR: edge('KR', K.neither),
    AOC: ang('AOC', K.perp), DOB: ang('DOB', K.perp), AOD: ang('AOD', K.lav), BOC: ang('BOC', K.lav),
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...[...new Set(ALLT.map(([p]) => p))].filter((p) => !keep.has(p)).map((p) => [p, null]), ...on]);
  }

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
    learn: 'In M. C. Escher’s print *Belvedere* (1958), a young man holds a cube like this one. Something is wrong at the two circled spots.',
    teach: 'Escher’s strange cube, held in two hands.',
    ask: 'What looks wrong with this cube?',
    answer: 'Something at the two circled crossings; the next steps look at how a cube is drawn and compare it with real cubes.',
  }, async (ctx) => {
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(camTo(ctx, cubeSpec(ctx, w.inset()), 0.8));
    await ctx.play(w.show());
    S.build = await ctx.ask(w, { default: 'yes' });
    ctx.say('Hold that thought: we come back to it at the end. First, two ways a cube’s edges can relate: parallel and perpendicular.', 'Your answer, kept for later.');
    await ctx.play(w.hide());
    S.opts = null;
    // a real tail (so the next tap is never read as a double tap): the crate settles back into the middle of the stage,
    // where the boxes were, and its planks glow once
    await ctx.play(camTo(ctx, cubeSpec(ctx, {}), 1.6));
    await ctx.play(pulse(S.crate.all(), 3, 1.4));
  });

  // ================================================================== real: the usual way to draw a cube
  beat('real', {
    learn: 'From now on a cube is drawn the usual way. The three edges hidden at the back are dashed, so the drawing can’t fool us.',
    teach: 'Hidden edges are drawn dashed.',
    ask: 'Why draw the hidden edges dashed?',
    answer: 'So the drawing shows which edges are at the back; it cannot be read two ways.',
  }, async (ctx) => {
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
    ctx.say();
    const c = S.cube;
    // the left face DBEL fills faintly and its corner D gets a right-angle mark between DL and DB
    S.slant = c.square('D', 1, 2, 0.3);
    await ctx.play(c.fill('left', K.text, 0.14, 0.9));
    await ctx.play(AnimGroup([Create(S.slant, { runTime: 0.8 }), pulse([c.edges.DB, c.edges.LE], 4.5, 1)]));
  });

  // ================================================================== never-meet: two upright edges as whole lines
  beat('never-meet', {
    learn: 'Edges DL and KT both stand upright and don’t touch. But edges stop at corners: run on forever as whole lines, would they meet?',
    teach: 'Would lines DL and KT ever meet?',
    ask: 'If you extend DL and KT as far as you like, do they ever meet?',
    answer: 'No. They stay the same distance apart all the way.',
  }, async (ctx) => {
    tints(ctx, TT.KT);
    ctx.say();
    const c = S.cube;
    const old = [S.slant].filter(hasKid);
    // DL is the edge everything is compared with: white and thick from here on; KT takes the parallel color
    await ctx.play(AnimGroup([c.paintAnim('DL', K.text, 3), c.paintAnim('KT', K.par, 3), c.fill('left', K.text, 0, 0.6), ...(old.length ? [FadeOut(old, { runTime: 0.6 })] : [])]));
    await ctx.wait(1.2); // the question stands for a moment before the lines answer it
    const a = extLine(ctx, S.ins, C.V.D, C.V.L, K.text), b = extLine(ctx, S.ins, C.V.K, C.V.T, K.par);
    S.ext = [a.line, b.line, ...a.heads, ...b.heads];
    await ctx.play(AnimGroup([Create(a.line, { runTime: 1.6 }), Create(b.line, { runTime: 1.6 }), FadeIn([...a.heads, ...b.heads], { runTime: 1.2 })]));
  });

  // ================================================================== one-plane: the plane that holds both
  beat('one-plane', {
    learn: 'They never meet: they stay the same distance apart. Both also lie in one flat surface, the front face spread out without end: a *plane*.',
    teach: 'Both lines lie in one plane: the front face.',
    ask: 'Which face of the cube holds both DL and KT?',
    answer: 'The front face, DKTL; spread out without end, it is a plane that holds both lines.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(S.cube.fill('front', K.par, 0.12, 1));
    // both whole lines glow once inside the shaded plane
    await ctx.play(pulse((S.ext || []).slice(0, 2), 4.5, 1));
  });

  // ================================================================== parallel: the word
  beat('parallel', {
    learn: 'Lines that lie in one plane and never meet are called *parallel*. Edges are parallel when their lines are, so DL and KT are parallel.',
    teach: 'Parallel: one plane, never meeting.',
    ask: 'What two things make two lines parallel?',
    answer: 'They lie in one plane, and they never meet.',
  }, async (ctx) => {
    tints(ctx, TT.KT);
    ctx.say();
    S.row = pairRow(ctx, 'parallel', K.par, `\\overline{DL}\\parallel\\overline{${tc(K.par, 'KT')}}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
    await ctx.play(pulse([S.cube.edges.DL, S.cube.edges.KT], 5, 1));
  });

  // ================================================================== parallel-symbol: the sign
  beat('parallel-symbol', {
    learn: 'In symbols: $\\overline{DL}\\parallel\\overline{KT}$, said “DL is parallel to KT”. A bar over two letters means the segment between them.',
    teach: 'DL ∥ KT: “DL is parallel to KT”.',
    ask: 'How do you write “edge DL is parallel to edge KT” in symbols?',
    answer: 'DL ∥ KT, with a bar over each pair of letters for the segments.',
  }, async (ctx) => {
    tints(ctx, TT.KT);
    ctx.say();
    await ctx.play(Write(S.row[1], { runTime: 1 }));
    await ctx.play(Indicate(S.row[1], { scale: 1.15, runTime: 0.9 }));
  });

  // ================================================================== meet: a right angle at D
  beat('meet', {
    learn: 'Now edges DL and DK. They meet at corner D and make a square corner, a right angle (90°). A small square marks it.',
    teach: 'DL and DK meet at D in a right angle.',
    ask: 'What is the measure of the angle where DL meets DK?',
    answer: '90°: it is a right angle.',
  }, async (ctx) => {
    tints(ctx, TT.DK);
    ctx.say();
    const c = S.cube;
    await ctx.play(AnimGroup([FadeOut([...S.ext, ...S.row], { runTime: 0.7 }), c.fill('front', K.par, 0, 0.7), c.paintAnim('KT', K.text, 2), c.paintAnim('DK', K.perp, 3)]));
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
    tints(ctx, TT.DK);
    ctx.say();
    S.row = pairRow(ctx, 'perpendicular', K.perp, `\\overline{DL}\\perp\\overline{${tc(K.perp, 'DK')}}`);
    await ctx.play(Write(S.row[0], { runTime: 0.9 }));
    await ctx.play(Write(S.row[1], { runTime: 1 }));
  });

  // ================================================================== cross-lines: two lines on a flat page
  // Lines AB and CD are a fan of four rays from O (C and D opposite, A and B opposite), so line CD can turn later.
  const XB = [-5.2, -5, 5.2, 5];
  const XR = { len: 4.4, at: 3.6, range: [60, 120], start: 70, need: 3, ghosts: [115, 60, 90] };
  const xPad = (ctx) => (ctx.narrow ? 12 : 20);
  const xFrameNow = (ctx, ins) => ctx.frameNow(XB, { insets: ins, pad: xPad(ctx) });
  const xFrame = (ctx, ins, runTime = 0.8) => ctx.frame(XB, { insets: ins, pad: xPad(ctx), runTime });
  const ARC = { rpx: 40, size: 17 };
  const deg90 = '90^{\\circ}';
  const gd = (s) => tc(K.perp, s), lv = (s) => tc(K.lav, s);
  const mA = (n) => `\\measuredangle ${n}`;
  beat('cross-lines', {
    learn: 'On a flat page now: lines AB and CD cross at point O. The square marks ∠AOC, the angle between rays OA and OC, as a right angle.',
    teach: 'AB, CD cross at O; ∠AOC is right.',
    ask: 'Which angle is marked as a right angle?',
    answer: '∠AOC, the angle at O between rays OA and OC.',
  }, async (ctx) => {
    tints(ctx, TT.AOC);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, O = [0, 0];
    xFrameNow(ctx, topIns(ctx));
    const nm = (s) => `\\mathit{${s}}`;
    const fan = (S.fan = AN.fan(sc, { at: O, len: XR.len, rays: [
      { id: 'A', deg: 180, name: nm('A'), at: XR.at, width: 2.5 }, { id: 'B', deg: 0, opposite: 'A', name: nm('B'), at: XR.at, width: 2.5 },
      { id: 'C', deg: 90, name: nm('C'), at: XR.at, width: 2.5 }, { id: 'D', deg: 270, opposite: 'C', name: nm('D'), at: XR.at, width: 2.5 }] }));
    // O's letter sits next to line AB, just outside the angle marks (they later fill all four corners at O). On a laptop it
    // sits under the line, halfway between the marks and A's letter. On a phone the figure is small and A's letter would crowd
    // it there, so it sits just past the marks, above the line while CD is upright (A's letter is below it then) and on the
    // side where the angle label stays far from line AB while CD turns in four-turn
    S.oName = tag(ctx, O, latin('O'), -58, 15);
    const ui = ctx.uiScale;
    S.oName.addUpdater((m) => {
      if (!ctx.narrow) { m.dx = -ui * Math.min(58, (ARC.rpx + XR.at * sc.cam.s / ui) / 2); return; }
      m.dx = -ui * (ARC.rpx + 10);
      m.dy = ui * (fan.ray('C').deg() > 95 ? 13 : -13);
    });
    const dotO = dot(O, 4);
    S.arcs = { AOC: fan.arc('A', 'C', Object.assign({ color: K.perp, labelColor: K.perp, right: true, label: deg90 }, ARC)) };
    await ctx.play(fan.show({ lag: 0.2 }));
    await ctx.play(AnimGroup([FadeIn(dotO, { runTime: 0.5 }), Write(S.oName, { runTime: 0.5 })]));
    await ctx.play(S.arcs.AOC.show());
  });

  // ================================================================== four-right
  const QARC = { color: K.muted, labelColor: K.muted, right: false, label: '?' };
  beat('four-right', {
    learn: 'So AB ⊥ CD. The other three angles at O are marked “?”. How many of the four angles are right angles? Tap 1, 2 or 4 below.',
    teach: 'Tap 1, 2 or 4: how many right angles?',
    ask: 'If AB ⊥ CD at O, how many of the four angles are right angles?',
    answer: 'All four. The next steps show why, from the one right angle we were given.',
  }, async (ctx) => {
    tints(ctx, TT.AOC);
    ctx.say();
    const fan = S.fan, arcs = S.arcs;
    const w = (S.opts = options(ctx, [{ id: 'n1', text: '1' }, { id: 'n2', text: '2' }, { id: 'n4', text: '4' }]));
    for (const [k, a, b] of [['AOD', 'A', 'D'], ['BOC', 'B', 'C'], ['DOB', 'D', 'B']]) arcs[k] = fan.arc(a, b, Object.assign({}, ARC, QARC));
    await ctx.play(xFrame(ctx, merge(w.inset(), topIns(ctx))));
    await ctx.play(LaggedStart(['AOD', 'BOC', 'DOB'].map((k) => arcs[k].show()), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    ctx.say(pick === 'n4'
      ? 'Four. But we were told only that ∠AOC is 90°. Why must the other three be right angles too?'
      : 'All four, though we were told only that ∠AOC is 90°. Why must the other three be right angles too?', 'Four right angles. But why?');
    await ctx.play(w.reveal('n4'));
    // a real tail after the reveal: the three unknown angles light up, still marked "?"
    await ctx.play(LaggedStart(['AOD', 'BOC', 'DOB'].map((k) => arcs[k].flash()), { lagRatio: 0.3 }));
  });

  // ================================================================== four-why: what ties ∠AOD to ∠AOC? (asked, not yet answered)
  beat('four-why', {
    learn: 'Measuring settles this for one drawing only. What ties ∠AOD to ∠AOC in every drawing? Look at line CD.',
    teach: 'What ties ∠AOD to ∠AOC?',
    ask: 'What ties ∠AOD to ∠AOC, however the lines are drawn?',
    answer: 'They share side OA, and their other sides, OD and OC, are opposite rays along line CD: they form a linear pair.',
  }, async (ctx) => {
    tints(ctx, TT.AOD, TT.AOC);
    ctx.say();
    const fan = S.fan, arcs = S.arcs;
    const anims = [xFrame(ctx, topIns(ctx))];
    if (S.opts) anims.push(S.opts.hide());
    await ctx.play(AnimGroup(anims));
    S.opts = null;
    // ∠AOD takes its color; then line CD (rays OC and OD) lights up, and the two angles beside it flash
    arcs.AOD.set({ color: K.lav, labelColor: K.lav });
    await ctx.play(arcs.AOD.flash());
    await ctx.play(Indicate([...fan.ray('C').mobs, ...fan.ray('D').mobs], { scale: 1.06, runTime: 1.1 }));
    await ctx.play(AnimGroup([arcs.AOD.flash(), arcs.AOC.flash()]));
    await ctx.wait(1.5); // a pause to think before the answer
  });

  // ---------------------------------------------------------------- the equation rows beside the AB/CD figure
  // A column at the left on a wide stage, rows on top on a phone. Every row starts at one left edge, so a row rewritten in place
  // keeps the symbols it shares where they were (on a phone a centered row that got shorter would slide).
  const ROWS = {
    given: `${gd(mA('AOC'))}=90`,
    lin: `${lv(mA('AOD'))}+${gd(mA('AOC'))}=180`,
    sub: `${lv(mA('AOD'))}+90=180`,
    move: `${lv(mA('AOD'))}=180-90`,
    eq90: '=90',
    boc: `${lv(mA('BOC'))}=90`,
    vert: `${gd(mA('DOB'))}=${gd(mA('AOC'))}`,
    dob: `${gd(mA('DOB'))}=90`,
  };
  function rowsLayout(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 17 : 20, gap = (n ? 30 : 40) * ui;
    const w = (t) => W.measure(t, { tex: true, size: size * ui }).w;
    const widest = Math.max(w(ROWS.lin), w(ROWS.move) + 4 * ui + w(ROWS.eq90));
    if (n) {
      const x0 = centerX(ctx) - widest / 2, y0 = ctx.insets.top + 16 * ui;
      return { size, w, x0, y: (k) => y0 + k * gap, ins: { top: Math.ceil(4 * gap + 4 * ui) } };
    }
    const x0 = ctx.insets.left + 28 * ui, mid = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    return { size, w, x0, y: (k) => mid + (k - 1.5) * gap, ins: { left: Math.ceil(widest + 56 * ui), top: Math.ceil(10 * ui) } };
  }
  const rowAt = (L, k, t, x) => M(t, [x === undefined ? L.x0 : x, L.y(k)], { size: L.size, align: 'left' });
  // the reason beside an angle mark, in the mark's color, pushed out along its bisector past the mark's 90° label
  // (at least 100 px from O, so on a small phone figure it clears the label)
  function why(ctx, arc, text, color) {
    const p = arc.mid(1), r = Math.hypot(p[0], p[1]) || 1, k = Math.max(3.4, 100 * ctx.uiScale / ctx.scene.cam.s);
    return Text(text, { at: [p[0] / r * k, p[1] / r * k], size: ctx.narrow ? 13 : 14, color, z: 25 });
  }

  // ================================================================== four-linear: ∠AOD and ∠AOC add to 180
  beat('four-linear', {
    learn: '∠AOD and ∠AOC share ray OA, and OC and OD are opposite rays: a linear pair, so their measures add to 180 (Linear Pair Theorem).',
    teach: 'A linear pair: put in 90 for $\\measuredangle AOC$.',
    ask: 'Why do the measures of ∠AOD and ∠AOC add to 180?',
    answer: 'They share side OA and their other sides, OC and OD, are opposite rays, so they form a linear pair; by the Linear Pair Theorem the two angles of a linear pair are supplementary. Then 90 is put in for ∡AOC.',
  }, async (ctx) => {
    tints(ctx, TT.AOD, TT.AOC);
    ctx.say();
    const L = (S.rows = rowsLayout(ctx));
    await ctx.play(xFrame(ctx, L.ins));
    const given = (S.given = rowAt(L, 0, ROWS.given)), lin = rowAt(L, 1, ROWS.lin), sub = (S.work = rowAt(L, 1, ROWS.sub));
    await ctx.play(Write(given, { runTime: 0.8 }));
    await ctx.play(Write(lin, { runTime: 1 }));
    await ctx.wait(0.4);
    // ∡AOC fades where it was, and the 90 flies down from the given row into its slot
    await ctx.play(TransformMatchingTex(lin, sub, { extra: [given], key: [[mA('AOC'), null]], runTime: 1.3 }));
  });

  // ================================================================== four-solve: take 90 from both sides
  beat('four-solve', {
    learn: 'Take 90 from both sides: the 90 crosses over as $-90$. So ∠AOD is 90°, and so is ∠BOC: it forms a linear pair with ∠AOC too.',
    teach: 'Take 90 from both sides: ∠AOD = 90°.',
    ask: 'Why is ∠BOC a right angle too?',
    answer: '∠BOC and ∠AOC also form a linear pair (they share side OC; OB and OA are opposite rays), so they add to 180, and 180 − 90 = 90.',
  }, async (ctx) => {
    tints(ctx, TT.AOD, TT.BOC, TT.AOC);
    ctx.say();
    const L = S.rows, arcs = S.arcs;
    const move = rowAt(L, 1, ROWS.move), eq = rowAt(L, 1, ROWS.eq90, L.x0 + L.w(ROWS.move) + 4 * ctx.uiScale);
    // the 90 hops across the equals sign; the plus fades and a minus takes its place
    await ctx.play(TransformMatchingTex(S.work, move, { runTime: 1.3 }));
    S.work = move;
    await ctx.play(Write(eq, { runTime: 0.6 }));
    S.eq = eq;
    arcs.AOD.set({ right: true, label: deg90 });
    S.notes = [why(ctx, arcs.AOD, 'linear pair', K.lav)];
    await ctx.play(AnimGroup([arcs.AOD.flash(), Write(S.notes[0], { runTime: 0.7 })]));
    // ∠BOC: the same argument, so its row is simply written
    const boc = (S.boc = rowAt(L, 2, ROWS.boc));
    arcs.BOC.set({ color: K.lav, labelColor: K.lav, right: true, label: deg90 });
    S.notes.push(why(ctx, arcs.BOC, 'linear pair', K.lav));
    await ctx.play(AnimGroup([Write(boc, { runTime: 0.8 }), arcs.BOC.flash(), Write(S.notes[1], { runTime: 0.7 })]));
  });

  // ================================================================== four-vertical: ∠DOB equals ∠AOC
  beat('four-vertical', {
    learn: '∠DOB and ∠AOC are vertical angles, so they’re equal (Vertical Angle Theorem). Put in 90 for $\\measuredangle AOC$: the fourth right angle.',
    teach: 'Vertical angles: put in 90 for $\\measuredangle AOC$.',
    ask: 'Why is ∠DOB equal to ∠AOC?',
    answer: 'Their sides are opposite rays (OD and OC, OB and OA), so they are vertical angles, and the Vertical Angle Theorem says vertical angles are equal.',
  }, async (ctx) => {
    tints(ctx, TT.DOB, TT.AOC);
    ctx.say();
    const L = S.rows, arcs = S.arcs;
    const vert = rowAt(L, 3, ROWS.vert), dob = (S.dob = rowAt(L, 3, ROWS.dob));
    arcs.DOB.set({ color: K.perp, labelColor: K.perp });
    await ctx.play(AnimGroup([Write(vert, { runTime: 1 }), arcs.DOB.flash(), arcs.AOC.flash()]));
    await ctx.wait(0.3);
    // ∡AOC fades, and the 90 of the given row takes its place
    await ctx.play(TransformMatchingTex(vert, dob, { extra: [S.given], key: [[mA('AOC'), null]], runTime: 1.3 }));
    arcs.DOB.set({ right: true, label: deg90 });
    S.notes.push(why(ctx, arcs.DOB, 'vertical angles', K.perp));
    await ctx.play(AnimGroup([arcs.DOB.flash(), Write(S.notes[2], { runTime: 0.8 })]));
    // all four marks together: four right angles
    await ctx.play(LaggedStart(['AOC', 'AOD', 'DOB', 'BOC'].map((k) => arcs[k].flash()), { lagRatio: 0.25 }));
  });

  // ================================================================== four-turn: line CD turns, the four angles follow (explore)
  beat('four-turn', {
    learn: 'Now line CD can turn. Drag the gray ring at C to three places, one where ∠AOC is 90°, and watch all four angles.',
    teach: 'Drag the gray ring at C to three places.',
    ask: 'As line CD turns, what stays true of the four angles? What happens when ∠AOC is 90°?',
    answer: 'Neighbors always add to 180° and the angles across from each other always match, so when ∠AOC is 90°, all four are 90°.',
  }, async (ctx) => {
    tints(ctx, TT.AOC, TT.AOD); // the feedback names ∠AOD too
    ctx.say();
    const fan = S.fan, arcs = S.arcs, ui = ctx.uiScale;
    // the equations and notes leave; the marks read their measures live from now on
    const gone = [S.given, S.work, S.eq, S.boc, S.dob, ...(S.notes || [])].filter(hasKid);
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), xFrame(ctx, { top: Math.ceil(34 * ui) })]));
    for (const k of Object.keys(arcs)) arcs[k].set({ right: 'auto', label: 'measure' });
    await ctx.play(fan.turn('C', XR.start, { runTime: 1.2 }));
    const counter = (S.counter = T(`places 0 of ${XR.need}`, [centerX(ctx), ctx.insets.top + 16 * ui], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    await ctx.play(Write(counter, { runTime: 0.6 }));
    const places = [];
    let hit90 = false;
    const done = () => places.length >= XR.need && hit90;
    const tell = (a) => {
      counter.setContent(`places ${Math.min(places.length, XR.need)} of ${XR.need}`);
      if (done()) ctx.say('Whenever ∠AOC is 90°, its neighbors are ${180-90=90}$ and the angle across matches it. Tap the › arrow to continue.', 'Three places. Continue.');
      else if (a === 90) ctx.say('∠AOC is 90° here, and so is every other angle: four right angles. Try another place.', `Drag ${XR.need - places.length} more times.`);
      else if (places.length >= XR.need) ctx.say(`∠AOC is ${a}° and ∠AOD is ${180 - a}°. Now turn line CD until ∠AOC is 90°.`, 'Now make ∠AOC 90°.');
      else ctx.say(`∠AOC is ${a}° and ∠AOD is ${180 - a}°: neighbors add to 180, and angles across match. Try another place.`, `Drag ${XR.need - places.length} more times.`);
    };
    const w = (S.dragW = fan.drag('C', { range: XR.range, snap: 5, label: 'Point C: drag to turn line CD',
      onRelease: ({ deg: d }) => {
        if (done() || d === XR.start || places.includes(d)) return;
        places.push(d);
        if (Math.round(fan.angle('A', 'C')) === 90) hit90 = true;
        tell(Math.round(fan.angle('A', 'C')));
        ctx.poke();
      } }));
    if (ctx.rebuilding) { XR.ghosts.forEach((d) => places.push(d)); hit90 = true; fan.set('C', 90); counter.setContent(`places ${XR.need} of ${XR.need}`); w.lock(); return; }
    await ctx.explore({ done });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== four-theorem
  const THM = {
    four: ['Four Right Angles Theorem', 'If two lines are perpendicular, they form four right angles.'],
    equal: ['Equal Right Angles Theorem', 'Any two right angles are equal.'],
  };
  async function showTheorem(ctx, key, more = []) {
    const old = [S.card, S.counter].flat().filter(hasKid);
    const card = theoremCard(ctx, ...THM[key]);
    const anims = [xFrame(ctx, { top: card.h }, 0.9), ...more];
    if (old.length) anims.push(FadeOut(old, { runTime: 0.6 }));
    await ctx.play(AnimGroup(anims));
    S.card = card.mobs;
    await ctx.play(LaggedStart(card.mobs.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
  }
  beat('four-theorem', {
    learn: 'The argument used only that ∠AOC is 90°, so it works for any two perpendicular lines. It is a theorem: the Four Right Angles Theorem.',
    teach: 'The Four Right Angles Theorem.',
    ask: 'Why does the argument work for every pair of perpendicular lines, not just these?',
    answer: 'It used only one right angle, the linear pairs and the vertical angles, and every pair of perpendicular lines has all three.',
  }, async (ctx) => {
    tints(ctx, TT.AOC);
    ctx.say();
    const w = S.dragW;
    delete S.dragW;
    const handle = w ? w.mobs.filter(hasKid) : [];
    // line CD comes back square to AB, the drag ring leaves, and the theorem is written above
    await showTheorem(ctx, 'four', [S.fan.turn('C', 90, { runTime: 0.9 }), ...(handle.length ? [FadeOut(handle, { runTime: 0.4 })] : [])]);
    await ctx.play(LaggedStart(['AOC', 'AOD', 'DOB', 'BOC'].map((k) => S.arcs[k].flash()), { lagRatio: 0.25 }));
  });

  // ================================================================== equal-right
  // The cube comes back small beside lines AB and CD (to their right on a wide stage, below them on a phone), with its right
  // angle at corner D between DL and DK, so two right angles far apart are on screen together. Rows: ∡AOC = 90, ∡LDK = 90,
  // then ∡AOC = ∡LDK below them, ∡AOC and ∡LDK flying down from their rows while the 90 fades.
  const EQ = { aoc: `${gd(mA('AOC'))}=90`, ldk: `${mA('LDK')}=90`, both: `${gd(mA('AOC'))}=${mA('LDK')}` };
  const EQC = { sc: 0.6, gap: 1.4 };
  function equalLayout(ctx, cardH) {
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 17 : 20, gap = (n ? 30 : 40) * ui;
    const w = (t) => W.measure(t, { tex: true, size: size * ui }).w;
    const widest = Math.max(w(EQ.aoc), w(EQ.ldk), w(EQ.both));
    const cw = (C.BOX[2] - C.BOX[0]) * EQC.sc, ch = (C.BOX[3] - C.BOX[1]) * EQC.sc;
    if (n) {
      const x0 = centerX(ctx) - widest / 2, y0 = ctx.insets.top + cardH + 4 * ui;
      const cubeAt = [0, XB[1] - EQC.gap - ch / 2];
      return { size, x0, y: (k) => y0 + k * gap, cubeAt, ins: { top: Math.ceil(cardH + 3 * gap + 4 * ui) },
        box: { x0: XB[0], x1: XB[2], y0: cubeAt[1] - ch / 2, y1: XB[3], topPx: 0, botPx: 26 } };
    }
    const x0 = ctx.insets.left + 28 * ui, mid = (ctx.insets.top + cardH + ctx.size.h - ctx.insets.bottom) / 2;
    const cubeAt = [XB[2] + EQC.gap + cw / 2, 0];
    return { size, x0, y: (k) => mid + (k - 1) * gap, cubeAt, ins: { left: Math.ceil(widest + 56 * ui), top: Math.ceil(cardH) },
      box: { x0: XB[0], x1: cubeAt[0] + cw / 2, y0: XB[1], y1: XB[3], topPx: 0, botPx: 0 } };
  }
  beat('equal-right', {
    learn: 'Every right angle measures 90°, like ∠AOC here and ∠LDK on the cube. So any two are equal: the Equal Right Angles Theorem.',
    teach: 'The Equal Right Angles Theorem.',
    ask: 'A right angle on the cube and a right angle on this page: are they equal? Why?',
    answer: 'Yes: each measures 90°, so ∡AOC = ∡LDK. Any two right angles are equal in the same way.',
  }, async (ctx) => {
    tints(ctx, TT.AOC);
    ctx.say();
    const arcs = S.arcs;
    const card = theoremCard(ctx, ...THM.equal);
    const L = equalLayout(ctx, card.h);
    // the old theorem and the other three marks leave; the view widens to make room for the cube
    const old = [S.card, S.counter].flat().filter(hasKid);
    await ctx.play(AnimGroup([
      camTo(ctx, Object.assign({ ins: L.ins }, L.box), 0.9),
      ...(old.length ? [FadeOut(old, { runTime: 0.6 })] : []),
      ...['AOD', 'BOC', 'DOB'].map((k) => arcs[k].hide()),
    ]));
    S.card = null;
    // the cube, small, with only the letters of corner D's angle, and a white right-angle mark at D between DL and DK
    const c = (S.mini = F.cube(ctx.scene, { at: L.cubeAt, scale: EQC.sc, labels: true, labelSize: ctx.narrow ? 16 : 18 }));
    const sqD = c.square('D', 0, 1, 0.3);
    await ctx.play(c.show({ runTime: 0.6, lag: 0.1 }));
    await ctx.play(AnimGroup([...['L', 'D', 'K'].map((v) => Write(c.labels[v], { runTime: 0.5 })), Create(sqD, { runTime: 0.7 })]));
    // the two right angles, each measuring 90
    const r0 = rowAt(L, 0, EQ.aoc), r1 = rowAt(L, 1, EQ.ldk), r2 = rowAt(L, 2, EQ.both);
    await ctx.play(AnimGroup([Write(r0, { runTime: 0.8 }), arcs.AOC.flash()]));
    await ctx.play(AnimGroup([Write(r1, { runTime: 0.8 }), Indicate([sqD, c.labels.D], { scale: 1.3, runTime: 0.9 })]));
    await ctx.wait(0.3);
    // both equal 90, so they equal each other: ∡AOC and = come down from the first row, ∡LDK from the second, and the 90 fades
    const from = rowAt(L, 0, EQ.aoc);
    ctx.scene.add(from);
    await ctx.play(TransformMatchingTex(from, r2, { extra: [r1], key: [['90', null]], runTime: 1.4 }));
    // then the name: the theorem is written at the top
    S.card = card.mobs;
    await ctx.play(LaggedStart(card.mobs.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([arcs.AOC.flash(), Indicate(sqD, { scale: 1.3, runTime: 0.9 })]));
  });

  // ================================================================== parallel-count
  beat('parallel-count', {
    learn: 'Back to the cube, with edge DL drawn thick. How many other edges are parallel to DL? Tap 1, 2, 3 or 4 below.',
    teach: 'Tap 1, 2, 3 or 4: edges parallel to DL.',
    ask: 'Name the edges parallel to DL.',
    answer: 'KT, EB and RS: the other three upright edges.',
  }, async (ctx) => {
    tints(ctx, TT.KT, TT.EB, TT.RS);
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

  // ================================================================== perp-edges: the edges perpendicular to DL, at D
  beat('perp-edges', {
    learn: 'Which edges are perpendicular to DL? They must meet it in a right angle. At corner D, DK and DB do: each makes a square corner.',
    teach: 'At D: DK ⊥ DL and DB ⊥ DL.',
    ask: 'Which edges meet DL at corner D, and what angle does each make with it?',
    answer: 'DK and DB. Each makes a right angle with DL: DK on the front face, DB on the left face.',
  }, async (ctx) => {
    tints(ctx, TT.DK, TT.DB);
    ctx.say();
    const c = S.cube;
    // the boxes, the count and the shaded slice leave; the three violet edges stay
    const anims = [camTo(ctx, cubeSpec(ctx, topIns(ctx)), 0.8), c.fill(['D', 'L', 'S', 'R'], K.par, 0, 0.6)];
    if (S.opts) anims.push(S.opts.hide());
    if (hasKid(S.count)) anims.push(FadeOut(S.count, { runTime: 0.5 }));
    await ctx.play(AnimGroup(anims));
    S.opts = null;
    S.ins = topIns(ctx);
    await ctx.play(AnimGroup([c.paintAnim('DK', K.perp, 3), c.paintAnim('DB', K.perp, 3)]));
    // DK and DB each stand square on DL: one gold mark at a time, each on its own face, which shades for a moment
    // (the marks are large enough to read on a phone; the face shows which square each mark lies in). The left-face mark is
    // the smaller one, so it sits inside the front-face mark instead of crossing it.
    const sqs = (S.sqs = [c.square('D', 0, 1, 0.28, K.perp), c.square('D', 1, 2, 0.16, K.perp)]);
    for (const [m, face] of [[sqs[0], 'front'], [sqs[1], 'left']]) {
      await ctx.play(AnimGroup([c.fill(face, K.perp, 0.14, 0.6), Create(m, { runTime: 0.7 })]));
      await ctx.wait(0.3);
      await ctx.play(c.fill(face, K.perp, 0, 0.5));
    }
  });

  // ================================================================== sorted: what we know about the edges so far
  beat('sorted', {
    learn: 'At corner L, TL and LE also meet DL in right angles. The edges with no color yet are gray.',
    teach: 'Violet: parallel to DL. Gold: perpendicular.',
    ask: 'Which edges are perpendicular to DL, and where do they meet it?',
    answer: 'DK and DB meet it at D; TL and LE meet it at L.',
  }, async (ctx) => {
    tints(ctx, TT.TL, TT.LE);
    ctx.say();
    const c = S.cube;
    await ctx.play(AnimGroup([c.paintAnim('TL', K.perp, 3), c.paintAnim('LE', K.perp, 3)]));
    // one gold right-angle mark for each gold edge: DK and DB at D (already there), TL and LE at L (the left-face one smaller)
    const atL = [c.square('L', 1, 0, 0.28, K.perp), c.square('L', 1, 2, 0.16, K.perp)];
    S.sqs = [...(S.sqs || []), ...atL];
    await ctx.play(LaggedStart(atL.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    // what is left: the edges no color has claimed yet turn gray
    await ctx.play(LaggedStart(C.edgesOf('neither').map((e) => c.paintAnim(e, K.muted, 2, 0.6)), { lagRatio: 0.2 }));
  });

  // ================================================================== your-turn
  beat('your-turn', {
    learn: 'Your turn. How many of the cube’s edges are neither parallel nor perpendicular to DL? Tap 0, 2, 4 or 6 below.',
    teach: 'Tap 0, 2, 4 or 6: how many are neither?',
    ask: 'Name the edges that are neither parallel nor perpendicular to DL, and explain.',
    answer: 'BR, SE, KR and TS. They do not meet DL, so they form no right angle with it (not perpendicular), and no plane contains both (not parallel).',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const c = S.cube;
    const w = (S.opts = options(ctx, [0, 2, 4, 6].map((n) => ({ id: `n${n}`, text: String(n) })), { markWrong: true }));
    const ins = (S.ins = merge(w.inset(), topIns(ctx)));
    await ctx.play(camTo(ctx, cubeSpec(ctx, ins), 0.8));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n4' });
    if (pick === 'n4') ctx.say('Four: BR, SE, KR and TS. They never meet DL, so they make no angle with it, and no plane holds both.', 'Four edges: neither.');
    else if (pick === 'n0') ctx.say('They look square to DL, but they never meet it, so they make no right angle with it. Nor do they share a plane: four.', 'Four edges: neither.');
    else if (pick === 'n2') ctx.say('BR and SE look square to DL, but they never meet it, so they make no right angle with it. With KR and TS: four.', 'Four edges: neither.');
    else ctx.say('BR, SE, KR and TS never meet DL (so not perpendicular) and share no plane with it (so not parallel): four.', 'Four edges: neither.');
    await ctx.play(w.reveal('n4'));
    for (const e of C.edgesOf('neither')) await ctx.play(c.paintAnim(e, K.neither, 3.5, 0.7));
  });

  // ================================================================== which-plane: what a plane holding DL and KR would have to hold
  beat('which-plane', {
    learn: 'To be parallel, DL and KR need one plane holding both. Such a plane would hold D, L and K: all three lie on those lines.',
    teach: 'A plane through both lines holds D, L, K.',
    ask: 'Which corners would a plane holding both DL and KR have to contain?',
    answer: 'D and L, which lie on DL, and K (and R), which lie on KR.',
  }, async (ctx) => {
    tints(ctx, TT.KR);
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
    // the three corners such a plane must hold: D and L on line DL, K on line KR
    await ctx.play(Indicate([c.labels.D, c.labels.L], { scale: 1.5, runTime: 0.9 }));
    await ctx.play(Indicate(c.labels.K, { scale: 1.5, runTime: 0.9 }));
  });

  // ================================================================== no-plane: why never meeting is not enough
  beat('no-plane', {
    learn: 'Three points not on one line determine exactly one plane: here the front face. R lies behind it, so no plane holds both.',
    teach: 'No plane holds both DL and KR.',
    ask: 'Why are DL and KR not parallel, though they never meet?',
    answer: 'Parallel lines must lie in one plane. Three points not on one line determine exactly one plane, so D, L and K lie only in the front face; R is not in it, so no plane holds both lines.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const c = S.cube;
    // the one plane through D, L and K: the front face; R sits off it, behind
    await ctx.play(c.fill('front', K.text, 0.12, 0.9));
    await ctx.play(Indicate(c.labels.R, { scale: 1.5, runTime: 1 }));
    S.note = T('no plane holds both', [centerX(ctx), topY(ctx)], { size: ctx.narrow ? 17 : 20, color: K.muted });
    await ctx.play(Write(S.note, { runTime: 0.9 }));
  });

  // ================================================================== one-plank: the crate again, and the question that opens it
  beat('one-plank', {
    learn: 'Back to the crate and your answer. One plank can’t pass in front and behind at once. Unless it isn’t one plank?',
    teach: 'Back to the crate: is that one plank?',
    ask: 'How could one plank seem to pass both in front and behind?',
    answer: 'It could be two separate pieces, one in front and one behind, that line up from the camera’s spot. The next step shows it.',
  }, async (ctx) => {
    tints(ctx);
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
    // the plank that seems to do both glows once, then a pause to think
    await ctx.play(pulse(S.crate.planks.KT, 3.5, 1.2));
    await ctx.wait(1.2);
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Such a crate really exists and has been photographed. One plank is cut in two, front and back; from one spot they line up.',
    teach: 'The crate, from the side.',
    ask: 'How could such a crate be built and photographed?',
    answer: 'One way: the plank at one crossing is made of two separate pieces, one at the front and one at the back, and the camera is placed where they appear to line up.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const w = S.opts, view = S.view;
    await ctx.wait(0.3);
    view.setContent('from the side');
    await ctx.play(AnimGroup([S.crate.swing(-1.1, 2.8), Transform(S.crate.planks.KT, { stroke: K.truth }, { runTime: 1.6 })]));
    await ctx.wait(1);
    await ctx.play(S.crate.swing(0, 2.8));
    view.setContent('from the camera’s spot');
    ctx.say(S.build === 'yes' || S.build === undefined
      ? 'As you guessed: a real crate can look like this. Only the camera’s spot makes it look impossible.'
      : 'As a cube it’s impossible, but a real crate can look like this, seen from the camera’s spot.', 'The crate is real.');
    await ctx.play(w.reveal('yes'));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Parallel lines lie in one plane and never meet (∥).',
    'Perpendicular lines form a right angle (⊥).',
    `${THM.four[0]}: ${THM.four[1]}`,
    `${THM.equal[0]}: ${THM.equal[1]}`,
    'In space, two lines can miss each other and still not be parallel: no plane holds both.',
  ];
  beat('takeaway', {
    learn: 'Five things to keep: what parallel and perpendicular mean, two theorems about right angles, and a surprise in space.',
    teach: 'What to keep from this lesson.',
    ask: 'What makes two lines parallel, and what makes them perpendicular? State the two theorems.',
    answer: 'Parallel: one plane, never meeting. Perpendicular: they form a right angle. Perpendicular lines form four right angles; any two right angles are equal. In space, lines that never meet need not be parallel.',
  }, async (ctx) => {
    tints(ctx);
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
    tints(ctx);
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
