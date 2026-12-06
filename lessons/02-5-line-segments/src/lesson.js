// "Line Segments": the opening quote, then 32 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (net) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Written for a first-time learner: every object is drawn before it is named or asked about, each name (endpoint,
// segment, length, equal segments, midpoint, bisect, trisect) gets its own beat, the proof is walked one step per beat,
// and a takeaway beat lists what to keep before the teaser.
// Colors: coordinates teal, the parts (halves, thirds) gold, the whole segment's length pink, bisectors periwinkle,
// the net white; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', part: '#f0ac5f', whole: '#ee8fc6', bis: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);    // a coordinate
  const gd = (s) => tc(K.part, s);     // a part: half or third
  const pk = (s) => tc(K.whole, s);    // the whole segment's length
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const dot = (p, r = 6, color = K.text, z = 15) => new Dot(p, { r, style: { fill: color, stroke: 'none' }, z });
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a HUD row's tex, shrunk until it fits the width
  function fitTex(tex, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(tex, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  function line(ctx, tex, y, size = 20, o = {}) {
    const px = fitTex(tex, ctx, ctx.narrow ? Math.min(size, 17) : size, o.maxW || stageW(ctx));
    return M(tex, [o.x ?? centerX(ctx), y], Object.assign({ size: px }, o));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of labels,
  // so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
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
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  // the world box the camera shows right now, minus a margin in px (what a line through a point is clipped to)
  function visible(ctx, margin = 10, extra = {}) {
    const i = merge(ctx.scene.baseInsets, extra), c = ctx.scene.cam;
    const a = c.toWorld([i.left + margin, i.top + margin]), b = c.toWorld([ctx.size.w - i.right - margin, ctx.size.h - i.bottom - margin]);
    return [a[0], b[1], b[0], a[1]];
  }
  const viaPts = (p, deg, box) => { const t = deg * Math.PI / 180; return G.clipLine(p, [p[0] + Math.cos(t), p[1] + Math.sin(t)], box); };
  const lineVia = (p, deg, box, o = {}) => { const [a, b] = viaPts(p, deg, box); return Line(a, b, Object.assign({ stroke: K.bis, width: 2, z: 6 }, o)); };
  // a tick mark across the middle of the segment pq (world units; h is half its length)
  const tick = (p, q, h = 0.17, o = {}) => {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    return Line([m[0] - nx * h, m[1] - ny * h], [m[0] + nx * h, m[1] + ny * h], Object.assign({ stroke: K.text, width: 2.5, z: 9 }, o));
  };
  // a curly brace in HUD pixels from x - w/2 to x + w/2 at height y: tips down and cusp up, or (flip) tips up and cusp down
  function braceHud(x, y, w, color, minHalf = 0, flip = false) {
    const r = 5, h = 8, n = 6, pts = [], lerp = (a, b, t) => a + (b - a) * t;
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); } };
    const half = Math.max(w / 2, 2 * r + 2, minHalf);
    pts.push([0, 0]);
    arc(r, h - r, Math.PI, Math.PI / 2);
    arc(half - r, h + r, -Math.PI / 2, 0);
    pts.push([half, h + r]);
    const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
    const all = [...pts, ...left.slice(1), [2 * half, 0]];
    return Poly(all.map((p) => [x - half + p[0], flip ? y + p[1] : y - p[1]]), { space: 'hud', stroke: color, width: 2, z: 30 });
  }

  // ---------------------------------------------------------------- the net
  const NETBOX = [-0.8, -0.3, 11, 9.8];
  const NETROWS = () => (S.netRows = S.netRows || NET.rows({ tooth: 0.3 }));
  const netStrokes = (ctx, bent = true) => NETROWS().map((pts) => Poly(bent ? pts : [pts[0], pts[pts.length - 1]], { stroke: K.text, width: ctx.narrow ? 1 : 1.2, z: 3, join: 'miter', cap: 'butt' }));

  // ---------------------------------------------------------------- the number lines
  const AMY = { A: 7, Y: 15, M: 11 };
  const amyLine = (ctx, id) => NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 20], ticks: { every: 1, label: [0, 5, 10, 20] }, id });
  const amySpec = (o = {}) => Object.assign({ x0: -1, x1: 21, y0: 0, y1: 0, topPx: 70, botPx: 74 }, o);
  const amyZoom = (o = {}) => Object.assign({ x0: 5.4, x1: 16.6, y0: 0, y1: 0, topPx: 118, botPx: 118 }, o);
  const tag = (ctx, at, tex, color, dy, o = {}) => new Label(tex, Object.assign({ at, dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 25 }, o));
  const bigName = (ctx, at, n, dy = -22) => tag(ctx, at, `\\mathit{${n}}`, K.text, dy, { size: ctx.narrow ? 20 : 24 });

  // ================================================================== net
  beat('net', {
    learn: 'In the 1960s, a computer was taught to turn pictures into nets of strokes. This one shows a desert bird. Look at a single stroke.',
    teach: 'A picture made of straight strokes.',
    ask: 'What is the whole picture made of?',
    answer: 'Only straight strokes, each with two ends: line segments, as this lesson will call them.',
  }, async (ctx) => {
    reset();
    ctx.say();
    ctx.frameNow(NETBOX, { pad: ctx.narrow ? 10 : 16 });
    const flat = netStrokes(ctx, false);
    // rows of plain strokes first, then each row bends where the picture is dark
    flat.forEach((m, k) => { m.pts = NETROWS()[k].map((p) => [p[0], NETROWS()[k][0][1]]); });
    await ctx.play(LaggedStart(flat.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 }));
    await ctx.wait(0.3);
    S.net = flat;
    await ctx.play(LaggedStart(flat.map((m, k) => Transform(m, { pts: NETROWS()[k] }, { runTime: 1.2 })), { lagRatio: 0.05 }));
  });

  // ================================================================== stroke
  beat('stroke', {
    learn: 'Lift out one stroke and enlarge it. It is straight, and it stops at two ends. Mark them as points $A$ and $B$: its *endpoints*.',
    teach: 'One stroke, enlarged: endpoints $A$ and $B$.',
    ask: 'What are the endpoints of the stroke?',
    answer: 'The two points where it stops, here A and B.',
  }, async (ctx) => {
    ctx.say();
    const all = NET.pieces(NETROWS());
    let best = all[0], bd = 1e9;
    for (const [p, q] of all) { const m = NET.midpoint(p, q), d = Math.hypot(m[0] - 5.2, m[1] - 4.6); if (d < bd) { bd = d; best = [p, q]; } }
    const A = (S.pA = [1.3, best[0][1]]), B = (S.pB = [9.3, best[0][1]]);
    S.seg = dyn(Line(best[0], best[1], { stroke: K.text, width: 3, z: 12 }));
    await ctx.play(AnimGroup([Transform(S.net, { opacity: 0.12 }, { runTime: 0.8 }), Create(S.seg, { runTime: 0.6 })]));
    await ctx.play(Transform(S.seg, { pts: [A, B], width: 2.5 }, { runTime: 1.6 }));
    S.dA = dot(A); S.dB = dot(B);
    S.nA = bigName(ctx, A, 'A'); S.nB = bigName(ctx, B, 'B');
    dyn(S.dA, S.dB, S.nA, S.nB);
    await ctx.play(LaggedStart([FadeIn(S.dA, { runTime: 0.5 }), Write(S.nA, { runTime: 0.6 }), FadeIn(S.dB, { runTime: 0.5 }), Write(S.nB, { runTime: 0.6 })], { lagRatio: 0.3 }));
    await ctx.play(Indicate([S.dA, S.dB], { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== endpoints: the points between, and the name
  beat('endpoints', {
    learn: 'Between $A$ and $B$ lie endlessly many points. The two endpoints and all the points between them make a *line segment*.',
    teach: 'Definition: a line segment.',
    ask: 'What is a line segment?',
    answer: 'Two points, its endpoints, and all the points between them.',
  }, async (ctx) => {
    ctx.say();
    const A = S.pA, B = S.pB;
    const mk = (n, w) => Array.from({ length: n }, (_, k) => dot([A[0] + (B[0] - A[0]) * (k + 0.5) / n, A[1]], w, K.text, 14));
    S.fill = [];
    // more and more points between the endpoints, until they merge into the stroke
    for (const [n, r] of [[3, 4], [9, 3.6], [27, 3.2], [81, 2.8]]) {
      const ds = mk(n, r);
      S.fill.push(...ds);
      await ctx.play(LaggedStart(ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: n > 20 ? 0.02 : 0.1 }));
    }
    S.segWord = dyn(Text('line segment', { at: [(A[0] + B[0]) / 2, A[1]], dy: 34 * ctx.uiScale, size: ctx.narrow ? 18 : 22, color: K.text, z: 30 }));
    await ctx.play(Write(S.segWord, { runTime: 0.9 }));
  });

  // ================================================================== seg-line: the line through A and B runs on
  beat('seg-line', {
    learn: 'The *line* through $A$ and $B$ goes on forever both ways, as its arrowheads show. The segment is only the piece from $A$ to $B$.',
    teach: 'Line $AB$ runs on; segment $AB$ stops.',
    ask: 'How is segment AB different from line AB?',
    answer: 'The segment stops at A and B; the line goes on forever both ways. The segment is part of the line.',
  }, async (ctx) => {
    ctx.say();
    const A = S.pA, B = S.pB;
    S.seg.set({ width: 4 });
    // the line through A and B runs past both ends, gray, with arrowheads; the segment stays white on top
    const [p, q] = G.clipLine(A, B, visible(ctx, 6));
    S.lnEnds = [p, q];
    S.ln = dyn(Line(p, q, { stroke: K.muted, width: 2, z: 8 }));
    S.heads = dyn([W.chevron(q, [1, 0], { stroke: K.muted, width: 2, z: 8 }), W.chevron(p, [-1, 0], { stroke: K.muted, width: 2, z: 8 })]);
    await ctx.play(AnimGroup([FadeOut(live(S.fill), { runTime: 0.8 }), Create(S.ln, { runTime: 1.2 }), FadeIn(S.heads, { runTime: 1 })]));
    await ctx.play(Indicate(S.heads, { scale: 1.5, runTime: 0.8 }));
  });

  // ================================================================== notation: a bar for the segment, arrows for the line
  beat('notation', {
    learn: 'A bar over the letters, $\\overline{AB}$, names the segment: it stops at both ends. Arrows, $\\overleftrightarrow{AB}$, name the line: it runs on.',
    teach: 'Bar: the segment. Arrows: the line.',
    ask: 'Why a bar for the segment and arrows for the line?',
    answer: 'The bar stops at both ends, like the segment; the arrows keep going, like the line.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, A = S.pA, B = S.pB, [p, q] = S.lnEnds;
    S.lnLab = dyn(new Label('\\overleftrightarrow{AB}', { at: ctx.narrow ? [p[0] + 0.9, A[1]] : [q[0] - 1.2, A[1]], dy: (ctx.narrow ? 34 : -40) * ui, size: ctx.narrow ? 20 : 24, color: K.muted, z: 30 }));
    S.segLab = dyn(new Label('\\overline{AB}', { at: [(A[0] + B[0]) / 2, A[1]], dy: 34 * ui, size: ctx.narrow ? 20 : 24, color: K.text, z: 30 }));
    S.dyn = S.dyn.filter((m) => m !== S.segWord);
    await ctx.play(AnimGroup([FadeOut(live(S.segWord), { runTime: 0.5 }), Write(S.segLab, { runTime: 0.8 })]));
    await ctx.play(Write(S.lnLab, { runTime: 0.8 }));
  });

  // ================================================================== length: a number, written with no mark
  beat('length', {
    learn: 'The segment is the points themselves. Its *length* is one number, the distance from $A$ to $B$, written $AB$ with no mark.',
    teach: 'Length $AB$: a number, no mark.',
    ask: 'What is the difference between segment AB and AB with no mark?',
    answer: 'The segment (with a bar) is a set of points; AB with no mark is its length, a number: the distance between the endpoints.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, c = ctx.scene.cam;
    const a = c.toScreen(S.pA), b = c.toScreen(S.pB);
    const y = a[1] + 58 * ui;
    S.lenBrace = dyn(braceHud((a[0] + b[0]) / 2, y, b[0] - a[0], K.whole, 0, true));
    S.lenLab = dyn(M('\\text{length }AB', [(a[0] + b[0]) / 2, y + 34 * ui], { size: ctx.narrow ? 18 : 22, color: K.whole }));
    await ctx.play(Create(S.lenBrace, { runTime: 0.9 }));
    await ctx.play(Write(S.lenLab, { runTime: 0.8 }));
  });

  // ================================================================== symbols (guess)
  const SYM = [
    { id: 's1', text: '\\overleftrightarrow{JO}', tex: true },
    { id: 's2', text: '\\overline{JO}', tex: true },
    { id: 's3', text: 'JO', tex: true },
  ];
  const SYM_KEY = { s1: 'line', s2: 'seg', s3: 'num' };
  beat('symbols', {
    learn: 'New points, $J$ and $O$, written three ways on the cards below. Drag each card onto the box it names: a line, a segment or a number.',
    teach: 'Drag each $JO$ card onto its box below.',
    ask: 'What does JO, with no mark over it, stand for?',
    answer: 'The length of segment JO: a number, the distance from J to O.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.sorter = W.sorter(ctx.scene, SYM.map((c) => Object.assign({}, c)), [{ id: 'line', text: 'a line' }, { id: 'seg', text: 'a segment' }, { id: 'num', text: 'a number' }], { size: ctx.narrow ? 14 : 16, counter: true }));
    const band = Math.ceil(w.inset().bottom + 74 * ui);
    ctx.frameNow([-2.4, -0.8, 2.4, 0.8], { insets: { bottom: band }, pad: 10 });
    S.J = dot([-1.6, 0]); S.O = dot([1.6, 0]);
    S.JL = bigName(ctx, [-1.6, 0], 'J'); S.OL = bigName(ctx, [1.6, 0], 'O');
    dyn(S.J, S.O, S.JL, S.OL);
    await ctx.play(LaggedStart([FadeIn(S.J, { runTime: 0.5 }), Write(S.JL, { runTime: 0.6 }), FadeIn(S.O, { runTime: 0.5 }), Write(S.OL, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, SYM_KEY) });
    ctx.say('Arrows both ways: the line, endless. A bar: the segment, a set of points. No mark at all: $JO$, its length, a number.', 'Each card in its box.');
    await ctx.play(w.reveal(SYM_KEY));
    // a tiny picture above each bin
    const svg = ctx.scene.svg.getBoundingClientRect();
    const rect = (id) => { const r = document.querySelector(`[data-bin="${id}"]`).getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; };
    const cardTop = ctx.size.h - ctx.insets.bottom - 6 * ui - (w.inset().bottom - 14 * ui);
    const y = cardTop - 30 * ui;
    const c = (id) => rect(id).x + rect(id).w / 2;
    const hw = Math.min(rect('line').w * 0.34, 70 * ui);
    const arrow = (x, d) => Poly([[x - d * 9 * ui, y - 6 * ui], [x, y], [x - d * 9 * ui, y + 6 * ui]], { space: 'hud', stroke: K.text, width: 2, z: 30 });
    const pics = [
      Line([c('line') - hw, y], [c('line') + hw, y], { space: 'hud', stroke: K.text, width: 2, z: 30 }),
      arrow(c('line') + hw, 1), arrow(c('line') - hw, -1),
      Line([c('seg') - hw, y], [c('seg') + hw, y], { space: 'hud', stroke: K.text, width: 2, z: 30 }),
      new Dot([c('seg') - hw, y], { space: 'hud', r: 5, style: { fill: K.text, stroke: 'none' }, z: 31 }),
      new Dot([c('seg') + hw, y], { space: 'hud', r: 5, style: { fill: K.text, stroke: 'none' }, z: 31 }),
      ...(ctx.narrow
        ? [Line([c('num') - hw, y], [c('num') + hw, y], { space: 'hud', stroke: K.whole, width: 2, z: 30 }),
          ...[-1, 1].map((d) => Line([c('num') + d * hw, y - 6 * ui], [c('num') + d * hw, y + 6 * ui], { space: 'hud', stroke: K.whole, width: 2, z: 30 }))]
        : [braceHud(c('num'), y + 6 * ui, 2 * hw, K.whole)]),
      T('length', [c('num'), y - 22 * ui], { size: ctx.narrow ? 14 : 16, color: K.whole }),
    ];
    dyn(pics);
    await ctx.play(AnimGroup([FadeOut(live(S.J, S.O, S.JL, S.OL), { runTime: 0.6 }), LaggedStart(pics.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.7 }))), { lagRatio: 0.12 })]));
  });

  // ================================================================== equal segments and tick marks
  // JO level and OY slanted, sharing the point O: the same length, pointing different ways
  const EQ = { J: [-3.6, -0.8], O: [0, -0.8], Y: [3.6 * Math.cos(0.7), -0.8 + 3.6 * Math.sin(0.7)] };
  beat('equal', {
    learn: '$JO$ and $OY$ point different ways but are the same length: *equal segments*. Matching tick marks, the small dashes across them, show it.',
    teach: 'Equal segments: matching tick marks.',
    ask: 'What do matching tick marks on two segments tell you?',
    answer: 'That the two segments have the same length: they are equal segments, whichever way they point, like JO and OY.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-4.2, -1.5, 3.4, 2.1], { pad: ctx.narrow ? 14 : 24 });
    const pairs = [[EQ.J, EQ.O], [EQ.O, EQ.Y]];
    const segs = pairs.map(([p, q]) => Line(p, q, { stroke: K.text, width: 2.5, z: 8 }));
    const ends = [EQ.J, EQ.O, EQ.Y].map((p) => dot(p, 5));
    const names = [tag(ctx, EQ.J, '\\mathit{J}', K.text, 24), tag(ctx, EQ.O, '\\mathit{O}', K.text, 24), tag(ctx, EQ.Y, '\\mathit{Y}', K.text, -22, { dx: 12 * ctx.uiScale })];
    const ticks = pairs.map(([p, q]) => tick(p, q));
    dyn(segs, ends, names, ticks);
    await ctx.play(LaggedStart([...segs.map((m) => Create(m, { runTime: 0.9 })), FadeIn(ends, { runTime: 0.5 }), Write(names, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(ticks.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(ticks, { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== the midpoint, on a plain segment
  const MIDSEG = { A: [-4, 0], M: [0, 0], B: [4, 0] };
  beat('midpoint', {
    learn: 'A point that cuts a segment into two equal segments is called its *midpoint*. Here $M$ is the midpoint of $\\overline{AB}$: $AM = MB$.',
    teach: 'The midpoint $M$: $AM = MB$.',
    ask: 'What does it mean for M to be the midpoint of segment AB?',
    answer: 'M cuts AB into two equal segments, AM and MB. (A few steps on, the full definition adds that M lies between A and B.)',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-4.8, -1.2, 4.8, 1.0], { pad: ctx.narrow ? 14 : 24 });
    const seg = Line(MIDSEG.A, MIDSEG.B, { stroke: K.text, width: 2.5, z: 8 });
    const ends = [dot(MIDSEG.A), dot(MIDSEG.B)];
    const names = [bigName(ctx, MIDSEG.A, 'A'), bigName(ctx, MIDSEG.B, 'B')];
    dyn(seg, ends, names);
    await ctx.play(AnimGroup([Create(seg, { runTime: 0.8 }), FadeIn(ends, { runTime: 0.5 }), Write(names, { runTime: 0.6 })]));
    const m = dot(MIDSEG.M, 6.5), mn = bigName(ctx, MIDSEG.M, 'M');
    const ticks = [tick(MIDSEG.A, MIDSEG.M, 0.17, { z: 11 }), tick(MIDSEG.M, MIDSEG.B, 0.17, { z: 11 })];
    const eq = tag(ctx, MIDSEG.M, `${gd('AM')}=${gd('MB')}`, K.text, 52, { size: ctx.narrow ? 20 : 24 });
    const halves = [Line(MIDSEG.A, MIDSEG.M, { stroke: K.part, width: 5, z: 10 }), Line(MIDSEG.M, MIDSEG.B, { stroke: K.part, width: 5, z: 10 })];
    dyn(m, mn, ticks, eq, halves);
    await ctx.play(AnimGroup([FadeIn(m, { runTime: 0.5 }), Write(mn, { runTime: 0.6 })]));
    await ctx.play(LaggedStart([...halves.map((h) => Create(h, { runTime: 0.7 })), ...ticks.map((t) => Create(t, { runTime: 0.4 }))], { lagRatio: 0.3 }));
    await ctx.play(Write(eq, { runTime: 0.8 }));
  });

  // ================================================================== amy-line: the segment on a number line
  beat('amy-line', {
    learn: 'Now a segment on a number line. $A$ is at 7 and $Y$ at 15, their *coordinates*, as in the Ruler Postulate. The pink bar is $\\overline{AY}$.',
    teach: 'Segment $AY$: from 7 to 15.',
    ask: 'What are the coordinates of A and Y?',
    answer: '7 and 15.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, amySpec());
    S.nl = amyLine(ctx, 'amy');
    S.A = S.nl.point('A', { c: AMY.A }, { coord: true });
    S.Y = S.nl.point('Y', { c: AMY.Y }, { coord: true });
    S.whole = S.nl.bar(AMY.A, AMY.Y, { color: K.whole, width: 6 });
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([S.A.show(), S.Y.show()], { lagRatio: 0.3 }));
    await ctx.play(S.whole.grow());
  });

  // ================================================================== amy (guess)
  beat('amy', {
    learn: 'Where is the midpoint $M$ of $\\overline{AY}$? Tap the number line there, or slide the gray marker along it.',
    teach: 'Slide the gray marker to where $M$ goes.',
    ask: 'Find AY, AM and the coordinate of M.',
    answer: 'AY = 8, AM = 4, and M is at 11.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.marker = S.nl.marker({ id: 'm', range: [0, 20], snap: 1, start: 10, label: 'Your guess for M: slide along the line' }));
    const g = await ctx.ask(w, { default: 11 });
    ctx.say(g === 11 ? '$M$ is at 11. $AY = 15 - 7 = 8$, so each half is 4, and $7 + 4 = 11$.'
      : g === 4 ? '4 is the length of each half, not where $M$ sits. Count 4 from $A$ at 7: $M$ is at 11.'
        : `$M$ is at 11. $AY = 15 - 7 = 8$, so each half is 4, and $7 + 4 = 11$. You tapped ${NL.fmt(g)}.`, '$A$, $M$ and $Y$.');
    const before = new Set(S.nl.mobs);
    await ctx.play(w.reveal(11, { label: '\\mathit{M}=11' }));
    S.truth = S.nl.mobs.filter((m) => !before.has(m)).slice(0, 2);
    S.guessMobs = w.mobs.concat(S.nl.mobs.filter((m) => !before.has(m)).slice(2));
    S.halves = [S.nl.bar(AMY.A, AMY.M, { color: K.part, width: 6, lift: 62, label: '\\mathit{AM}=4' }), S.nl.bar(AMY.M, AMY.Y, { color: K.part, width: 6, lift: 62, label: '\\mathit{MY}=4' })];
    S.brace = S.nl.brace(AMY.A, AMY.Y, { side: 'below', color: K.whole, gap: 66, label: '\\mathit{AY}=8' });
    // frame the zoom so the learner's yellow guess stays on screen next to the truth
    const zx0 = Math.min(5.4, g - 1.2), zx1 = Math.max(16.6, g + 1.2);
    await ctx.play(cam(ctx, amyZoom({ x0: zx0, x1: zx1 }), { runTime: 1.4 }));
    await ctx.play(LaggedStart([S.halves[0].grow(), S.halves[1].grow()], { lagRatio: 0.4 }));
    await ctx.play(S.brace.show());
  });

  // ================================================================== bisect: one line through M, and the words
  const FAN = [68, 80, 92, 104, 116, 128, 140, 152, 56, 44, 32, 20];
  const bisAt = (ctx) => (ctx.narrow ? [centerX(ctx), ctx.insets.top + 14 * ctx.uiScale] : [ctx.insets.left + 90 * ctx.uiScale, ctx.insets.top + 120 * ctx.uiScale]);
  beat('bisect', {
    learn: 'This line crosses $\\overline{AY}$ at $M$, so it cuts it into two equal parts. To *bisect* means just that; the line is a *bisector*.',
    teach: 'A line through $M$ bisects $\\overline{AY}$.',
    ask: 'Why does this line bisect AY?',
    answer: 'It crosses AY at its midpoint M, so the two parts, AM and MY, are equal.',
  }, async (ctx) => {
    ctx.say();
    const gone = live(S.halves, S.brace, S.guessMobs, S.truth[1]);
    S.mName = tag(ctx, [AMY.M, 0], '\\mathit{M}', K.truth, 24, { dx: 14 * ctx.uiScale, size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), cam(ctx, amyZoom({ topPx: 40, botPx: 40 }), { runTime: 1.2 }), Write(S.mName, { runTime: 0.8 })]));
    S.fan0 = lineVia([AMY.M, 0], FAN[0], visible(ctx, 8, ctx.narrow ? { top: 30 * ctx.uiScale } : {}));
    await ctx.play(Create(S.fan0, { runTime: 1 }));
    S.bisWord = T('bisector', bisAt(ctx), { size: ctx.narrow ? 18 : 24, color: K.bis });
    await ctx.play(Write(S.bisWord, { runTime: 0.9 }));
  });

  // ================================================================== bisectors (guess)
  beat('bisectors', {
    learn: 'How many different lines bisect $\\overline{AY}$? Tap 1, 2 or Infinitely many below.',
    teach: 'Tap the number of bisectors below.',
    ask: 'How many bisectors does a segment have?',
    answer: 'Infinitely many: every line through its midpoint (and every segment through it too).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'many', text: 'Infinitely many' }]));
    await ctx.play(cam(ctx, amyZoom({ topPx: 40, botPx: 40, ins: w.inset() }), { runTime: 1 }));
    const M0 = [AMY.M, 0];
    const box = visible(ctx, 8, ctx.narrow ? merge(w.inset(), { top: 30 * ctx.uiScale }) : w.inset());
    S.fan = [S.fan0, ...FAN.slice(1).map((deg) => lineVia(M0, deg, box))];
    await ctx.play(AnimGroup([Transform(S.fan0, { pts: viaPts(M0, FAN[0], box) }, { runTime: 0.5 }), w.show()]));
    const g = await ctx.ask(w, { default: 'many' });
    ctx.say(g === 'many' ? 'Infinitely many: any line through $M$ cuts $\\overline{AY}$ at $M$, into two equal parts. Turn it around $M$: every position works.'
      : 'Infinitely many: turn the line around $M$. In every position it still cuts $\\overline{AY}$ at $M$, into two equal parts.', 'Lines through $M$.');
    await ctx.play(w.reveal('many'));
    await ctx.play(LaggedStart(S.fan.slice(1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.35 }));
  });

  // ================================================================== midpoints (guess)
  beat('midpoints', {
    learn: 'Lots of bisectors. Now how many midpoints does $\\overline{AY}$ have? Tap 1, 2 or Infinitely many below.',
    teach: 'Tap the number of midpoints below.',
    ask: 'How many midpoints does a segment have?',
    answer: 'Only one. Away from it, one part is longer than the other.',
  }, async (ctx) => {
    ctx.say();
    const old = S.opts.hide();
    const w = (S.opts = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'many', text: 'Infinitely many' }]));
    await ctx.play(AnimGroup([FadeOut(live(S.fan, S.bisWord), { runTime: 0.6 }), old]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(g === 'one' ? 'Just one. Slide a point away from 11 and one part grows while the other shrinks: they are equal only at 11.'
      : 'Only one, unlike the bisectors. Slide a point away from 11 and one part grows while the other shrinks.', 'One midpoint: only 11 works.');
    await ctx.play(w.reveal('one'));
    // a white point slides along AY; the gold parts on either side show their lengths
    const P = (S.P = S.nl.point('P', { c: AMY.M }, { name: '', r: 6 }));
    const len = (ca, cb) => `${NL.fmt(Math.abs(cb - ca))}`;
    S.parts = [S.nl.bar(S.A, P, { color: K.part, width: 6, lift: 34, label: len }), S.nl.bar(P, S.Y, { color: K.part, width: 6, lift: 34, label: len })];
    await ctx.play(AnimGroup([P.show(), ...S.parts.map((b) => b.grow())]));
    for (const c of [9, 14, AMY.M]) await ctx.play(P.moveTo(c, { runTime: 1.1 }));
  });

  // ================================================================== one-midpoint: the postulate
  const HALVES = [9, 8, 7.5, 7.25, 7.125];
  const halfSpec = (hi) => { const L = hi - AMY.A; return amyZoom({ x0: AMY.A - 0.35 * L, x1: hi + 0.35 * L, topPx: 96, botPx: 60 }); };
  beat('one-midpoint', {
    learn: 'The sliding makes it believable, but we don’t prove it: we take it as a *postulate*, a starting rule: the *Midpoint Postulate*.',
    teach: 'Midpoint Postulate: one midpoint.',
    ask: 'How many midpoints does a segment have, and why do we not prove it?',
    answer: 'Exactly one. We accept it as a postulate, a starting rule, because it is so plain; the Midpoint Postulate.',
  }, async (ctx) => {
    ctx.say();
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([FadeOut(live(S.P && S.P.mobs, S.parts), { runTime: 0.6 }), boxes, cam(ctx, amyZoom({ topPx: 96, botPx: 60 }), { runTime: 1.2 })].filter(Boolean)));
    const ui = ctx.uiScale;
    S.post = [
      T('Midpoint Postulate', [centerX(ctx), ctx.insets.top + 16 * ui], { size: ctx.narrow ? 17 : 20 }),
      T('A line segment has exactly one midpoint.', [centerX(ctx), ctx.insets.top + 42 * ui], { size: ctx.narrow ? 15 : 18, color: K.text, width: stageW(ctx) }),
    ];
    await ctx.play(Indicate(S.truth[0], { scale: 1.8, runTime: 0.8 }));
    await ctx.play(LaggedStart(S.post.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  // ================================================================== halving, again and again
  beat('halving', {
    learn: '$\\overline{AM}$ is a segment too, so it has its own midpoint, at 9. Its left half, 7 to 9, has one at 8; then 7.5, and so on, never stopping.',
    teach: 'Halving, again and again.',
    ask: 'Can you keep halving a segment forever?',
    answer: 'Yes: every half is a segment again, and every segment has exactly one midpoint.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(live(S.post), { runTime: 0.5 }));
    S.cut = S.nl.bar(AMY.A, AMY.M, { color: K.part, width: 6, lift: 34 });
    await ctx.play(S.cut.grow());
    let hi = AMY.M;
    // a teal row at the top keeps the whole sequence in view, one entry more per step
    const rowTex = (n) => ['11', ...HALVES.slice(0, n).map((v) => NL.fmt(v))].map(co).join('\\,\\rightarrow\\,');
    const row = (S.row = M(rowTex(0), [centerX(ctx), ctx.insets.top + 18 * ctx.uiScale], { size: fitTex(rowTex(HALVES.length), ctx, 18, stageW(ctx)) }));
    await ctx.play(FadeIn(row, { runTime: 0.6 }));
    for (const m of HALVES) {
      const d = dot([m, 0], 5, K.coord, 16);
      const lab = tag(ctx, [m, 0], co(NL.fmt(m)), K.coord, -22, { size: ctx.narrow ? 15 : 17 });
      await ctx.play(AnimGroup([cam(ctx, halfSpec(m === 9 ? hi : m), { runTime: 1.1 }), FadeIn(d, { runTime: 0.6 }), Write(lab, { runTime: 0.7 })]));
      await ctx.play(S.cut.moveTo({ b: m }, { runTime: 0.8 }));
      row.setContent(rowTex(HALVES.indexOf(m) + 1));
      hi = m;
    }
  });

  // ================================================================== ina (guess)
  const INA = { I: [-4, 0], N: [0, 1.6], A: [4, 0] };
  beat('ina', {
    learn: '$I$, $N$ and $A$ are not on one line, and the tick marks say $IN = NA$. Is $N$ the midpoint of ${\\overline{IA}?}$ Tap Yes or No below.',
    teach: 'Tap Yes or No: is $N$ the midpoint of $\\overline{IA}$?',
    ask: 'IN = NA here. Why is N still not the midpoint of IA?',
    answer: 'A midpoint must be between the endpoints, so on the segment. Here I, N and A are not collinear.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    ctx.frameNow([-5, -0.3, 5, 2.1], { insets: w.inset(), pad: ctx.narrow ? 14 : 24 });
    const dots = Object.fromEntries(['I', 'N', 'A'].map((k) => [k, dot(INA[k])]));
    const labs = { I: tag(ctx, INA.I, '\\mathit{I}', K.text, 24), N: tag(ctx, INA.N, '\\mathit{N}', K.text, -24), A: tag(ctx, INA.A, '\\mathit{A}', K.text, 24) };
    const sides = [Line(INA.I, INA.N, { stroke: K.text, width: 2.5, z: 8 }), Line(INA.N, INA.A, { stroke: K.text, width: 2.5, z: 8 })];
    const tk = [tick(INA.I, INA.N), tick(INA.N, INA.A)];
    // segment IA, thin and gray, so the question is about something on screen
    const iaGray = Line(INA.I, INA.A, { stroke: K.muted, width: 1.5, z: 6 });
    S.ina = [...Object.values(dots), ...Object.values(labs), ...sides, ...tk, iaGray];
    dyn(S.ina);
    await ctx.play(LaggedStart([...Object.keys(dots).map((k) => AnimGroup([FadeIn(dots[k], { runTime: 0.5 }), Write(labs[k], { runTime: 0.6 })])), Create(sides[0], { runTime: 0.9 }), Create(sides[1], { runTime: 0.9 }), Create(tk[0], { runTime: 0.4 }), Create(tk[1], { runTime: 0.4 }), Create(iaGray, { runTime: 0.8 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no' ? 'No. $N$ is the same distance from $I$ and $A$, but it isn’t on segment $IA$ at all. The midpoint is down here.'
      : 'Tempting, with $IN = NA$. But $N$ isn’t on segment $IA$, so it doesn’t cut it at all. The midpoint is down here.', '$I$, $N$, $A$ and segment $IA$.');
    await ctx.play(w.reveal('no'));
    const ia = Line(INA.I, INA.A, { stroke: K.whole, width: 5, z: 7 });
    const mid = dot([0, 0], 7, K.truth, 16);
    const ml = tag(ctx, [0, 0], '\\mathit{M}', K.truth, 26);
    dyn(ia, mid, ml);
    await ctx.play(Create(ia, { runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(mid, { runTime: 0.6 }), Write(ml, { runTime: 0.6 })]));
  });

  // ================================================================== confess: every midpoint so far sat on a straight line
  const DEFN = 'M is a midpoint of segment AB when M lies between A and B and AM\u00a0=\u00a0MB.';
  const defSize = (ctx) => (ctx.narrow ? 18 : 22);
  const defWidth = (ctx) => Math.min(stageW(ctx), 640 * ctx.uiScale);
  const defH = (ctx) => W.measure(DEFN, { size: defSize(ctx) * ctx.uiScale, width: defWidth(ctx) }).h;
  beat('confess', {
    learn: 'I have to confess: when I said what a midpoint is, I left out a word. Every midpoint I drew sat on its segment, so it never mattered.',
    teach: 'Every midpoint so far was on a line.',
    ask: 'Why did the missing word never matter in the earlier pictures?',
    answer: 'Every midpoint we drew already lay on its segment, between the endpoints, so nothing went wrong until N.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const narrow = ctx.narrow;
    // three small pictures from this lesson, each a straight run of points
    const rows = [
      { pts: [['A', 0], ['M', 4], ['B', 8]] },
      { pts: [['A', 0], ['M', 4], ['Y', 8]] },
      { pts: [['A', 0], ['', 4], ['', 2], ['', 1], ['', 0.5], ['', 0.25]] },
    ];
    const off = (k) => (narrow ? [0, -k * 2.6] : [(k - 1) * 11, 0]);
    const x0 = -4;
    const mobs = [];
    rows.forEach((r, k) => {
      const [ox, oy] = off(k);
      mobs.push(Line([x0 + ox, oy], [x0 + 8 + ox, oy], { stroke: K.text, width: 2, z: 8 }));
      r.pts.forEach(([n, x], j) => {
        mobs.push(dot([x0 + x + ox, oy], 4.5, j === 1 ? K.truth : K.text, 10));
        if (n) mobs.push(tag(ctx, [x0 + x + ox, oy], `\\mathit{${n}}`, j === 1 ? K.truth : K.text, 22, { size: narrow ? 15 : 17 }));
      });
    });
    S.mini = dyn(mobs);
    // room at the top for the definition of the next step
    const ins = { top: Math.ceil(defH(ctx) + 24 * ctx.uiScale) };
    const spec = narrow ? { x0: -4.6, x1: 4.6, y0: -5.4, y1: 0, topPx: 18, botPx: 36, ins } : { x0: -15.5, x1: 15.5, y0: 0, y1: 0, topPx: 28, botPx: 36, ins };
    camNow(ctx, spec);
    await ctx.play(LaggedStart(mobs.map((m) => (m instanceof Label ? Write(m, { runTime: 0.5 }) : m instanceof E.PathMob ? Create(m, { runTime: 0.8 }) : FadeIn(m, { runTime: 0.4 }))), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(Indicate(mobs.filter((m) => m instanceof E.PathMob), { scale: 1.05, runTime: 0.8 }));
  });

  beat('midpoint-def', {
    learn: 'The missing word is “between”. *Definition of midpoint:* $M$ lies between $A$ and $B$, and $AM = MB$. $N$ is not between $I$ and $A$.',
    teach: 'The full definition of midpoint.',
    ask: 'Which word in the definition of midpoint rules out N?',
    answer: '“Between”: the midpoint has to lie between the two endpoints, and the two pieces have to be equal.',
  }, async (ctx) => {
    ctx.say();
    const top = ctx.insets.top + 14 * ctx.uiScale;
    S.def = dyn(Text(DEFN, { space: 'hud', at: [centerX(ctx), top + defH(ctx) / 2], size: defSize(ctx), width: defWidth(ctx), color: K.text, z: 30 }));
    await ctx.play(Write(S.def, { runTime: 2.4 }));
    await ctx.play(LG.highlight(S.def, 'between', { color: K.text, runTime: 0.8 }));
    await ctx.play(Indicate(S.def, { scale: 1.04, runTime: 0.7 }));
  });

  // ================================================================== the Midpoint Theorem and its proof, one step per beat
  const LIFT = { part: 28, whole: 62 };
  const PROOF = () => [
    { id: 's1', s: `B\\text{ is the midpoint of }${pk('\\overline{AC}')}`, r: 'Given' },
    { id: 's2', s: `A\\text{-}B\\text{-}C\\text{ and }${gd('AB')}=${gd('BC')}`, r: 'Definition of midpoint' },
    { id: 's3', s: `${gd('AB')}+${gd('BC')}=${pk('AC')}`, r: 'Betweenness of Points Theorem' },
    { id: 's4', s: `${gd('AB')}+${gd('AB')}=${pk('AC')}\\text{, so }2\\,${gd('AB')}=${pk('AC')}`, r: 'Substitution property (steps 2 and 3)' },
    { id: 's5', s: `${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Multiplication property (both sides by ½)' },
    { id: 's6', s: `${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Substitution property (steps 2 and 5)' },
  ];
  const THM = [`\\text{If }B\\text{ is the midpoint of }${pk('\\overline{AC}')}\\text{, then}`, `${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}\\text{ and }${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`];
  // the same theorem split into where the proof starts and where it must arrive
  const GP = [`\\text{Given: }B\\text{ is the midpoint of }${pk('\\overline{AC}')}`, `\\text{Prove: }${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}\\text{ and }${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`];
  beat('theorem2', {
    learn: 'The definition makes the two parts equal. The *Midpoint Theorem* says more: each is half the whole. A *theorem* is a statement we prove.',
    teach: 'The Midpoint Theorem.',
    ask: 'State the Midpoint Theorem.',
    answer: 'If B is the midpoint of AC, then AB = ½ AC and BC = ½ AC.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const p = (S.proof = W.proof(ctx.scene, PROOF(), { size: ctx.narrow ? 14 : 16 }));
    const ins = p.inset();
    camNow(ctx, { x0: -0.5, x1: 8.5, y0: 0, y1: 0, topPx: LIFT.whole + 90, botPx: 52, ins });
    // the number line itself stays black (unseen): a plain white segment from A to C, with no arrowheads, carries the points
    const nl = (S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 8], arrows: false, color: '#000000', ticks: { every: 100, label: 0 }, id: 'thm' }));
    S.acSeg = dyn(Line([0, 0], [8, 0], { stroke: K.text, width: 2, z: 11 }));
    const pts = (S.pts = [['A', 0], ['B', 4], ['C', 8]].map(([n, x]) => nl.point(n, { x }, { name: n, nameSide: 'below' })));
    S.whole = nl.bar(pts[0], pts[2], { color: K.whole, width: 7, lift: LIFT.whole, label: '\\mathit{AC}' });
    S.halfA = nl.bar(pts[0], pts[1], { color: K.part, width: 7, lift: LIFT.part, label: '\\mathit{AB}' });
    S.halfB = nl.bar(pts[1], pts[2], { color: K.part, width: 7, lift: LIFT.part, label: '\\mathit{BC}' });
    // the statement sits where the table will write: beside the figure on a wide stage, above it on a phone
    const i = ctx.insets;
    const box = ins.left ? { x: i.left + 12 * ui, w: ins.left - 24 * ui, y: i.top + 30 * ui } : { x: i.left + 8, w: ctx.size.w - i.left - i.right - 16, y: i.top + 14 * ui };
    const cx = box.x + box.w / 2;
    const fs = Math.min(...THM.concat(GP).map((t) => fitTex(t, ctx, ctx.narrow ? 17 : 20, box.w)));
    S.thmRows = [[cx, box.y + 36 * ui], [cx, box.y + (36 + fs * 1.7) * ui]];
    S.thmFs = fs;
    S.thm = dyn([
      T('Midpoint Theorem', [cx, box.y], { size: ctx.narrow ? 18 : 22 }),
      M(THM[0], S.thmRows[0], { size: fs }),
      M(THM[1], S.thmRows[1], { size: fs }),
    ]);
    await ctx.play(AnimGroup([nl.show(), Create(S.acSeg, { runTime: 0.8 }), ...pts.map((q) => q.show())]));
    await ctx.play(S.whole.grow());
    await ctx.play(LaggedStart([S.halfA.grow(), S.halfB.grow()], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(S.thm.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
  });

  beat('given-prove', {
    learn: 'Here the midpoint is $B$, of $\\overline{AC}$. That is the *given*, where we start. What we must reach, $AB = BC = \\tfrac12 AC$, is what we *prove*.',
    teach: 'What is given, and what we must prove.',
    ask: 'In the Midpoint Theorem, what is given and what must be proved?',
    answer: 'Given: B is the midpoint of AC. Prove: AB = ½ AC and BC = ½ AC.',
  }, async (ctx) => {
    ctx.say();
    const old = S.thm.slice(1);
    const rows = GP.map((t, k) => M(t, S.thmRows[k], { size: S.thmFs }));
    S.dyn = S.dyn.filter((m) => !old.includes(m));
    dyn(rows);
    S.thm = [S.thm[0], ...rows];
    await ctx.play(FadeOut(live(old), { runTime: 0.6 }));
    await ctx.play(AnimGroup([Write(rows[0], { runTime: 0.9 }), Indicate(S.pts[1].mobs, { scale: 1.5, runTime: 0.8 })]));
    await ctx.play(AnimGroup([Write(rows[1], { runTime: 1 }), Indicate([S.halfA, S.halfB], { scale: 1.1, runTime: 0.8 })]));
  });

  beat('proof-1', {
    learn: 'A proof is a list of statements, each with its reason. Step 1 is the given, where we start: $B$ is the midpoint of $\\overline{AC}$.',
    teach: 'Step 1, given: $B$ is the midpoint of $\\overline{AC}$.',
    ask: 'Why is step 1 true?',
    answer: 'It is given: the theorem starts by supposing that B is the midpoint of AC.',
  }, async (ctx) => {
    ctx.say();
    S.dyn = S.dyn.filter((m) => !S.thm.includes(m));
    await ctx.play(FadeOut(live(S.thm), { runTime: 0.6 }));
    await ctx.play(S.proof.show({ from: 's1', upTo: 's1' }));
    await ctx.play(Indicate(S.pts[1].mobs, { scale: 1.5, runTime: 0.8 }));
  });

  beat('proof-2', {
    learn: 'Step 2, by the definition of midpoint: $B$ is between $A$ and $C$, written $A\\text{-}B\\text{-}C$, and $AB = BC$.',
    teach: 'Step 2: $A\\text{-}B\\text{-}C$ and $AB = BC$.',
    ask: 'What two facts does the definition of midpoint give in step 2?',
    answer: 'B is between A and C (A-B-C), and AB = BC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.show({ from: 's2', upTo: 's2' }));
    await ctx.play(Indicate([S.halfA, S.halfB], { scale: 1.1, runTime: 0.8 }));
  });

  beat('proof-3', {
    learn: 'Step 3: since $B$ is between $A$ and $C$, the Betweenness of Points Theorem gives $AB + BC = AC$. The two halves cover the whole.',
    teach: 'Step 3: $AB + BC = AC$.',
    ask: 'Which earlier theorem does step 3 use?',
    answer: 'The Betweenness of Points Theorem: A-B-C gives AB + BC = AC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.show({ from: 's3', upTo: 's3' }));
    // the two gold halves lay end to end over the pink whole
    await ctx.play(AnimGroup([S.halfA.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 }), S.halfB.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 })]));
  });

  beat('proof-4', {
    learn: 'Step 4: $BC$ equals $AB$, so $AB$ can take its place, by the substitution property. $AB + AB = AC$, so $2AB = AC$.',
    teach: 'Step 4: substitution gives $2AB = AC$.',
    ask: 'Why may AB replace BC in step 4?',
    answer: 'Step 2 says AB = BC, and the substitution property lets equal numbers take each other’s place.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.show({ from: 's4', upTo: 's4' }));
    await ctx.play(AnimGroup([S.proof.flash('s2'), S.proof.flash('s3')]));
  });

  beat('proof-5', {
    learn: 'Step 5: halve both sides (multiply by ½): $AB = \\tfrac12 AC$. Step 6: $BC = AB$, so $BC = \\tfrac12 AC$ too. The theorem is proved.',
    teach: 'Steps 5 and 6: the halves of $AC$.',
    ask: 'Why is BC = ½ AC in step 6?',
    answer: 'BC = AB (step 2) and AB = ½ AC (step 5), so substitution gives BC = ½ AC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.show({ from: 's5', upTo: 's5' }));
    await ctx.play(S.proof.show({ from: 's6', upTo: 's6' }));
    await ctx.play(Indicate([S.halfA, S.halfB, S.whole], { scale: 1.08, runTime: 0.8 }));
  });

  // ================================================================== your turn: trisecting LA
  const LISA = { L: 30, A: 6, I: 22, S: 14 };
  const lisaLine = (ctx, id) => NL.line(ctx.scene, { at: LISA.L, dir: -1, unit: 1, span: [4, 32], ticks: { every: 1, label: [12, 18, 24] }, id });
  const lisaSpec = (o = {}) => Object.assign({ x0: -3, x1: 27, y0: 0, y1: 0, topPx: 118, botPx: 118 }, o);
  beat('lisa-line', {
    learn: 'A new number line, and this one counts backwards: $L$ is at 30 on the left, $A$ at 6 on the right. The pink bar is $\\overline{LA}$.',
    teach: 'Segment $LA$: from 30 down to 6.',
    ask: 'Which way do the numbers grow on this line?',
    answer: 'To the left: L at 30 is on the left and A at 6 on the right.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, lisaSpec());
    S.nl = lisaLine(ctx, 'lisa');
    S.L = S.nl.point('L', { c: LISA.L }, { coord: true });
    S.A = S.nl.point('A', { c: LISA.A }, { coord: true });
    S.whole = S.nl.bar(LISA.L, LISA.A, { color: K.whole, width: 6 });
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([S.L.show(), S.A.show()], { lagRatio: 0.3 }));
    await ctx.play(S.whole.grow());
  });

  beat('trisect', {
    learn: 'To *trisect* is to cut into three equal parts. Two points, $I$ and $S$, trisect $\\overline{LA}$: $LI = IS = SA$, with $I$ next to $L$.',
    teach: '$I$ and $S$ trisect $\\overline{LA}$: three equal parts.',
    ask: 'What does trisect mean?',
    answer: 'To divide into three equal parts.',
  }, async (ctx) => {
    ctx.say();
    S.note = line(ctx, `\\mathit{I}\\text{ and }\\mathit{S}\\text{ trisect }${pk('\\overline{LA}')}`, ctx.insets.top + 20 * ctx.uiScale, 22);
    await ctx.play(Write(S.note, { runTime: 1.2 }));
  });

  beat('your-turn', {
    learn: 'Your turn. Where does $I$ go? Tap the number line there, or slide the gray marker along it.',
    teach: 'Slide the gray marker to where $I$ goes.',
    ask: 'Find LA, LI, and the coordinates of I and S.',
    answer: 'LA = 24, LI = 8, I is at 22 and S at 14.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.marker = S.nl.marker({ id: 'i', range: [6, 30], snap: 1, start: 18, label: 'Your guess for I: slide along the line' }));
    const g = await ctx.ask(w, { default: 22 });
    ctx.say(g === 22 ? '$I$ is at 22. $LA = 30 - 6 = 24$, so each third is 8: from 30 count down 8 to 22, then 8 more to $S$ at 14.'
      : g === 8 ? '8 is how long each third is, not where $I$ sits. From $L$ at 30, count down 8: $I$ is at 22, and $S$ at 14.'
        : '$I$ is at 22. $LA = 24$, so each third is 8: count down from 30 to 22, then on to 14 for $S$.', '$L$, $I$, $S$ and $A$.');
    const seen = new Set(S.nl.mobs);
    const rv = w.reveal(22, { markWrong: true, label: '22' });
    // a guess near A: put the cross on the far side so it does not land on A's name
    const mark = S.nl.mobs.filter((m) => !seen.has(m))[2];
    if (mark && Math.abs(g - LISA.A) <= 3) mark.dx = -28 * ui;
    await ctx.play(rv);
    const xs = LISA.L - LISA.S;
    const sd = dot([xs, 0], 7, K.truth, 20);
    const sl = new Label('14', { at: [xs, 0], dy: 36 * ui, size: 18, color: K.truth, z: 25 });
    const nI = tag(ctx, [LISA.L - LISA.I, 0], '\\mathit{I}', K.truth, -52);
    const nS = tag(ctx, [xs, 0], '\\mathit{S}', K.truth, -52);
    const thirds = [[LISA.L, LISA.I, 'LI'], [LISA.I, LISA.S, 'IS'], [LISA.S, LISA.A, 'SA']].map(([a, b, n]) => [a, b, ctx.narrow ? '8' : `\\mathit{${n}}=8`]).map(([a, b, lab]) => S.nl.bar(a, b, { color: K.part, width: 6, lift: 66, label: lab }));
    const brace = S.nl.brace(LISA.L, LISA.A, { side: 'below', color: K.whole, gap: 70, label: '\\mathit{LA}=24' });
    S.thirds = [sd, sl, nI, nS, ...thirds, brace];
    await ctx.play(AnimGroup([FadeIn(sd, { runTime: 0.6 }), Write(sl, { runTime: 0.7 }), Write(nI, { runTime: 0.6 }), Write(nS, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(thirds.map((b) => b.grow()), { lagRatio: 0.4 }));
    await ctx.play(brace.show());
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back to the net. Every stroke is a segment, so by the Midpoint Postulate each has exactly one midpoint. Here they all are.',
    teach: 'The net’s midpoints.',
    ask: 'How many midpoints does the whole net have?',
    answer: 'One for each segment in it, no more.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const top = ctx.insets.top + 4 * ui;
    ctx.frameNow(NETBOX, { insets: { top: Math.ceil(26 * ui) }, pad: ctx.narrow ? 10 : 14 });
    const strokes = netStrokes(ctx, true);
    S.net = strokes;
    const pcs = NET.pieces(NETROWS());
    const dots = pcs.map(([p, q]) => dot(NET.midpoint(p, q), ctx.narrow ? 1.6 : 2.2, K.truth, 20));
    S.mids = dots;
    const n = pcs.length;
    const count = (S.count = T(`${n} segments, ${n} midpoints`, [centerX(ctx), top + 8 * ui], { size: ctx.narrow ? 16 : 18, color: K.truth }));
    await ctx.play(LaggedStart(strokes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.004 }), Write(count, { runTime: 1.6 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    ['A line segment is two endpoints and all the points between them.', `\\overline{AB}\\text{: the segment; }AB\\text{: its length}`],
    ['Definition of midpoint', `M\\text{ is between }A\\text{ and }B\\text{, and }${gd('AM')}=${gd('MB')}`],
    ['Midpoint Postulate: a line segment has exactly one midpoint.', null],
    ['Midpoint Theorem: if B is the midpoint of segment AC, it cuts AC into halves.', `${gd('AB')}=${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`],
  ];
  beat('takeaway', {
    learn: 'Four things to keep: what a segment is, the definition of midpoint, the Midpoint Postulate and the Midpoint Theorem.',
    teach: 'What to keep from this lesson.',
    ask: 'State the definition of midpoint, the Midpoint Postulate and the Midpoint Theorem.',
    answer: 'M is the midpoint of AB when M is between A and B and AM = MB. A segment has exactly one midpoint. If B is the midpoint of AC, then AB = BC = ½ AC.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 12 : 40) * ui, width = ctx.size.w - i.right - left - 12;
    const ind = (n ? 24 : 34) * ui, nameW = width - ind;
    const nameFs = n ? 15 : 18, lawFs = n ? 16 : 20;
    // each row: its name (which may wrap), then its formula just under the name's measured height; on a phone the formula
    // starts at the row's left edge, so it keeps a readable size
    const lawX = n ? left : left + ind, lawW = n ? width : nameW;
    const spec = KEEP.map(([nm, law]) => {
      const nameH = W.measure(nm, { size: nameFs * ui, width: nameW }).h;
      const px = law ? fitTex(law, ctx, lawFs, lawW) : 0;
      const lawH = law ? W.measure(law, { tex: true, size: px * ui }).h : 0;
      return { nm, law, nameH, px, h: nameH + (law ? 6 * ui + lawH : 0) };
    });
    const avail = ctx.size.h - i.top - i.bottom - 24 * ui;
    const sum = spec.reduce((t, r) => t + r.h, 0);
    const between = Math.max(10 * ui, Math.min((n ? 30 : 20) * ui, (avail - sum) / (spec.length - 1)));
    const total = sum + between * (spec.length - 1);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom - total) / 2);
    const rows = spec.map((r, k) => {
      const y0 = y;
      y += r.h + between;
      return [
        dyn(T(`${k + 1}`, [left, y0], { align: 'left', valign: 'top', size: n ? 18 : 20, color: K.muted })),
        dyn(Text(r.nm, { space: 'hud', at: [left + ind, y0], align: 'left', valign: 'top', width: nameW, size: nameFs, color: K.text, z: 30 })),
        r.law ? dyn(M(r.law, [lawX, y0 + r.nameH + 6 * ui], { align: 'left', valign: 'top', size: r.px })) : null,
      ].filter(Boolean);
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 0.9 })))), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  const LOOP = Array.from({ length: 33 }, (_, k) => {
    const t = -2 * Math.PI * k / 33 + Math.PI / 2;
    const r = 3.1 + 0.8 * Math.sin(3 * t + 0.6) + 0.45 * Math.cos(5 * t + 1.1) + 0.25 * Math.sin(8 * t);
    return [Math.round(r * Math.cos(t) * 1000) / 1000, Math.round(r * Math.sin(t) * 1000) / 1000];
  });
  beat('teaser', {
    learn: 'Next: 33 points joined in order by segments, the last back to the first. The shape they make looks like two different animals.',
    teach: 'Next: Polygons.',
    ask: 'What do we call a figure made by joining points in order?',
    answer: 'A polygon. The next lesson names them by their number of sides.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-4.6, -4.6, 4.6, 4.6], { pad: ctx.narrow ? 10 : 16 });
    const dots = LOOP.map((p) => dot(p, 4));
    const nOff = [[-14, 22], [16, 24], [0, -22]];
    const names = [0, 1, 2].map((k) => tag(ctx, LOOP[k], `P_{${k + 1}}`, K.muted, nOff[k][1], { size: ctx.narrow ? 14 : 16, dx: nOff[k][0] * ctx.uiScale }));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.05 }));
    await ctx.play(LaggedStart(names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    const sides = [];
    for (let k = 0; k < 16; k++) sides.push(Line(LOOP[k], LOOP[k + 1], { stroke: K.text, width: 2, z: 8 }));
    await ctx.play(LaggedStart(sides.map((s, k) => Create(s, { runTime: Math.max(0.25, 0.7 - 0.03 * k) })), { lagRatio: 0.5 }));
  });

  root.LESSON = { title: 'Line Segments', beats };
})(window);
