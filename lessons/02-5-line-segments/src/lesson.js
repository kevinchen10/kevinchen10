// "Line Segments": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (net) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors: coordinates teal, the parts (halves, thirds) gold, the whole segment's length pink, bisectors periwinkle,
// the net white; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Anim } = E;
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

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function clearDyn(ctx, runTime = 0.6, extra = []) {
    const list = [...S.dyn.splice(0).filter(hasKid), ...extra.filter(hasKid)];
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (list.length || boxes) await ctx.play(AnimGroup([list.length ? FadeOut(list, { runTime }) : null, boxes].filter(Boolean)));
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
    const px = fitTex(tex, ctx, ctx.narrow ? Math.min(size, 17) : size, stageW(ctx));
    return M(tex, [centerX(ctx), y], Object.assign({ size: px }, o));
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
  const lineVia = (p, deg, box, o = {}) => {
    const t = deg * Math.PI / 180;
    const [a, b] = G.clipLine(p, [p[0] + Math.cos(t), p[1] + Math.sin(t)], box);
    return Line(a, b, Object.assign({ stroke: K.bis, width: 2, z: 6 }, o));
  };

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

  // ================================================================== 2 net
  beat('net', {
    learn: 'In the 1960s, a computer turned a picture into a net. Look closely: every stroke in it is straight and has two ends.',
    teach: 'A picture made of straight strokes.',
    ask: 'What is the whole picture made of?',
    answer: 'Only straight strokes, each with two endpoints: line segments.',
  }, async (ctx) => {
    reset();
    ctx.say();
    ctx.frameNow(NETBOX, { pad: ctx.narrow ? 10 : 16 });
    const flat = netStrokes(ctx, false), bent = netStrokes(ctx, true);
    S.net = bent;
    // rows of plain strokes first, then each row bends where the picture is dark
    flat.forEach((m, k) => { m.pts = NETROWS()[k].map((p) => [p[0], NETROWS()[k][0][1]]); });
    await ctx.play(LaggedStart(flat.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 }));
    await ctx.wait(0.3);
    S.net = flat;
    await ctx.play(LaggedStart(flat.map((m, k) => Transform(m, { pts: NETROWS()[k] }, { runTime: 1.2 })), { lagRatio: 0.05 }));
  });

  // ================================================================== 3 endpoints
  beat('endpoints', {
    learn: 'Take one stroke: two endpoints, A and B, and every point between them. That’s a line segment. The line through A and B never ends.',
    teach: 'One stroke, enlarged.',
    ask: 'How is segment AB different from line AB?',
    answer: 'The segment stops at A and B; the line goes on forever both ways. The segment is part of the line.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    const all = NET.pieces(NETROWS());
    let best = all[0], bd = 1e9;
    for (const [p, q] of all) { const m = NET.midpoint(p, q), d = Math.hypot(m[0] - 5.2, m[1] - 4.6); if (d < bd) { bd = d; best = [p, q]; } }
    const A = [1.3, best[0][1]], B = [9.3, best[0][1]];
    S.seg = Line(best[0], best[1], { stroke: K.text, width: 3, z: 12 });
    dyn(S.seg);
    await ctx.play(AnimGroup([Transform(S.net, { opacity: 0.12 }, { runTime: 0.8 }), Create(S.seg, { runTime: 0.6 })]));
    await ctx.play(Transform(S.seg, { pts: [A, B], width: 2.5 }, { runTime: 1.6 }));
    const mk = (n, w) => Array.from({ length: n }, (_, k) => new Dot([A[0] + (B[0] - A[0]) * (k + 0.5) / n, A[1]], { r: w, style: { fill: K.text, stroke: 'none' }, z: 14 }));
    S.dA = new Dot(A, { r: 6, style: { fill: K.text, stroke: 'none' }, z: 15 });
    S.dB = new Dot(B, { r: 6, style: { fill: K.text, stroke: 'none' }, z: 15 });
    S.nA = tag(ctx, A, '\\mathit{A}', K.text, -22, { size: ctx.narrow ? 20 : 24 });
    S.nB = tag(ctx, B, '\\mathit{B}', K.text, -22, { size: ctx.narrow ? 20 : 24 });
    dyn(S.dA, S.dB, S.nA, S.nB);
    await ctx.play(LaggedStart([FadeIn(S.dA, { runTime: 0.5 }), Write(S.nA, { runTime: 0.6 }), FadeIn(S.dB, { runTime: 0.5 }), Write(S.nB, { runTime: 0.6 })], { lagRatio: 0.3 }));
    // more and more points between the endpoints, until they merge into the stroke
    for (const [n, r] of [[3, 4], [9, 3.6], [27, 3.2], [81, 2.8]]) {
      const ds = mk(n, r);
      dyn(ds);
      await ctx.play(LaggedStart(ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: n > 20 ? 0.02 : 0.1 }));
    }
    await ctx.wait(0.3);
    S.seg.set({ width: 4 });
    // the line through A and B runs past both ends, grey, with arrowheads; the segment stays white on top
    const box = visible(ctx, 6);
    const [p, q] = G.clipLine(A, B, box);
    S.ln = Line(p, q, { stroke: K.muted, width: 2, z: 8 });
    const heads = [W.chevron(q, [1, 0], { stroke: K.muted, width: 2, z: 8 }), W.chevron(p, [-1, 0], { stroke: K.muted, width: 2, z: 8 })];
    S.lnLab = new Label('\\overleftrightarrow{AB}', { at: ctx.narrow ? [p[0] + 0.9, A[1]] : [q[0] - 1.2, A[1]], dy: (ctx.narrow ? 34 : -40) * ui, size: ctx.narrow ? 20 : 24, color: K.muted, z: 30 });
    S.segLab = new Label('\\overline{AB}', { at: [(A[0] + B[0]) / 2, A[1]], dy: 34 * ui, size: ctx.narrow ? 20 : 24, color: K.text, z: 30 });
    dyn(S.ln, heads, S.lnLab, S.segLab);
    const dots = S.dyn.filter((m) => m instanceof Dot && m !== S.dA && m !== S.dB);
    await ctx.play(AnimGroup([FadeOut(dots, { runTime: 0.8 }), Create(S.ln, { runTime: 1.2 }), FadeIn(heads, { runTime: 1 })]));
    S.dyn = S.dyn.filter((m) => !dots.includes(m));
    await ctx.play(LaggedStart([Write(S.segLab, { runTime: 0.8 }), Write(S.lnLab, { runTime: 0.8 })], { lagRatio: 0.5 }));
  });

  // ================================================================== 4 symbols
  const SYM = [
    { id: 's1', text: '\\overleftrightarrow{JO}', tex: true },
    { id: 's2', text: '\\overline{JO}', tex: true },
    { id: 's3', text: 'JO', tex: true },
  ];
  const SYM_KEY = { s1: 'line', s2: 'seg', s3: 'num' };
  // a gold curly brace in HUD pixels, tips down at (x - w/2, y) and (x + w/2, y), cusp up
  function braceHud(x, y, w, color, minHalf = 0) {
    const r = 5, h = 8, n = 6, pts = [], lerp = (a, b, t) => a + (b - a) * t;
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); } };
    const half = Math.max(w / 2, 2 * r + 2, minHalf);
    pts.push([0, 0]);
    arc(r, h - r, Math.PI, Math.PI / 2);
    arc(half - r, h + r, -Math.PI / 2, 0);
    pts.push([half, h + r]);
    const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
    const all = [...pts, ...left.slice(1), [2 * half, 0]];
    return Poly(all.map((p) => [x - half + p[0], y - p[1]]), { space: 'hud', stroke: color, width: 2, z: 30 });
  }
  beat('symbols', {
    learn: 'Three ways to write J and O, three different things. Sort each symbol into what it names.',
    teach: 'Sort each symbol.',
    ask: 'What does JO, with no mark over it, stand for?',
    answer: 'The length of segment JO: a number, the distance from J to O.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.sorter = W.sorter(ctx.scene, SYM.map((c) => Object.assign({}, c)), [{ id: 'line', text: 'a line' }, { id: 'seg', text: 'a segment' }, { id: 'num', text: 'a number' }], { size: ctx.narrow ? 14 : 16, counter: true }));
    const band = Math.ceil(w.inset().bottom + 74 * ui);
    ctx.frameNow([-2.4, -0.8, 2.4, 0.8], { insets: { bottom: band }, pad: 10 });
    S.J = new Dot([-1.6, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 15 });
    S.O = new Dot([1.6, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 15 });
    S.JL = tag(ctx, [-1.6, 0], '\\mathit{J}', K.text, -22, { size: ctx.narrow ? 20 : 24 });
    S.OL = tag(ctx, [1.6, 0], '\\mathit{O}', K.text, -22, { size: ctx.narrow ? 20 : 24 });
    dyn(S.J, S.O, S.JL, S.OL);
    await ctx.play(LaggedStart([FadeIn(S.J, { runTime: 0.5 }), Write(S.JL, { runTime: 0.6 }), FadeIn(S.O, { runTime: 0.5 }), Write(S.OL, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, SYM_KEY) });
    ctx.say('Arrows both ways: the line. A bar: the segment, a set of points. No mark at all: JO, its length, a number.', 'Each symbol in its bin.');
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
      braceHud(c('num'), y + 6 * ui, 2 * hw, K.part, ctx.narrow ? 28 * ui : 0),
      T('length', [c('num'), y - 22 * ui], { size: ctx.narrow ? 14 : 16, color: K.part }),
    ];
    dyn(pics);
    await ctx.play(AnimGroup([FadeOut([S.J, S.O, S.JL, S.OL].filter(hasKid), { runTime: 0.6 }), LaggedStart(pics.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.7 }))), { lagRatio: 0.12 })]));
  });

  // ================================================================== 5 amy
  beat('amy', {
    learn: 'Segment AY runs from 7 to 15. M is its midpoint, cutting it into two equal segments. Tap where M is.',
    teach: 'Tap where the midpoint M goes.',
    ask: 'Find AY, AM and the coordinate of M.',
    answer: 'AY = 8, AM = 4, and M is at 11.',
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
    const w = (S.marker = S.nl.marker({ id: 'm', range: [0, 20], snap: 1, start: 10, label: 'Your guess for M: slide along the line' }));
    const g = await ctx.ask(w, { default: 11 });
    ctx.say(g === 11 ? 'M is at 11. AY = 15 − 7 = 8, so each half is 4, and 7 + 4 = 11.'
      : g === 4 ? '4 is the length of each half, not where M sits. Count 4 from A at 7: M is at 11.'
        : `M is at 11. AY = 15 − 7 = 8, so each half is 4, and 7 + 4 = 11. You tapped ${NL.fmt(g)}.`, 'A, M and Y.');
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

  // ================================================================== 6 bisectors
  const FAN = [68, 80, 92, 104, 116, 128, 140, 152, 56, 44, 32, 20];
  beat('bisectors', {
    learn: 'This line cuts AY into two equal parts: it bisects AY. How many different lines bisect AY? Tap your answer.',
    teach: 'Tap how many lines bisect AY.',
    ask: 'How many bisectors does a segment have?',
    answer: 'Infinitely many: every line, ray or segment through its midpoint.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'many', text: 'Infinitely many' }]));
    const gone = [...S.halves, S.brace, ...(S.guessMobs || []), S.truth[1]].filter(hasKid);
    const spec = amyZoom({ topPx: 40, botPx: 40, ins: w.inset() });
    const mName = tag(ctx, [AMY.M, 0], '\\mathit{M}', K.truth, 24, { dx: 14 * ctx.uiScale, size: ctx.narrow ? 16 : 18 });
    dyn(mName);
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), cam(ctx, spec, { runTime: 1.2 }), Write(mName, { runTime: 0.8 })]));
    const M0 = [AMY.M, 0];
    const box = visible(ctx, 8, ctx.narrow ? merge(S.opts.inset(), { top: 30 * ctx.uiScale }) : S.opts.inset());
    S.fan = FAN.map((deg) => lineVia(M0, deg, box));
    dyn(S.fan);
    await ctx.play(AnimGroup([Create(S.fan[0], { runTime: 1 }), w.show()]));
    const g = await ctx.ask(w, { default: 'many' });
    ctx.say(g === 'many' ? 'Infinitely many: any line through M bisects AY. Turn it around M and every position works.'
      : 'Infinitely many: turn the line about M, and every position still cuts AY into equal halves.', 'Lines through M.');
    await ctx.play(w.reveal('many'));
    await ctx.play(LaggedStart(S.fan.slice(1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.35 }));
    const bisAt = ctx.narrow ? [centerX(ctx), ctx.insets.top + 14 * ctx.uiScale] : [ctx.insets.left + 90 * ctx.uiScale, ctx.insets.top + 120 * ctx.uiScale];
    S.bisWord = T('bisector', bisAt, { size: ctx.narrow ? 18 : 24, color: K.bis });
    dyn(S.bisWord);
    await ctx.play(Write(S.bisWord, { runTime: 0.9 }));
  });

  // ================================================================== 7 one-midpoint
  const HALVES = [9, 8, 7.5, 7.25, 7.125];
  const halfSpec = (hi, ctx) => { const L = hi - AMY.A; return amyZoom({ x0: AMY.A - 0.35 * L, x1: hi + 0.35 * L, topPx: 96, botPx: 60 }); };
  beat('one-midpoint', {
    learn: 'Many bisectors, but only one midpoint: we assume that, the Midpoint Postulate. Each half has its own midpoint, and so on forever.',
    teach: 'Halving, again and again.',
    ask: 'How many midpoints does a segment have?',
    answer: 'Exactly one (the Midpoint Postulate).',
  }, async (ctx) => {
    ctx.say();
    const gone = [...S.fan, S.bisWord].filter(hasKid);
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null; S.dyn = [];
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.7 }), boxes, cam(ctx, halfSpec(AMY.M, ctx), { runTime: 1.2 })].filter(Boolean)));
    const mDot = S.truth[0];
    await ctx.play(Indicate(mDot, { scale: 1.8, runTime: 0.8 }));
    S.cut = S.nl.bar(AMY.A, AMY.M, { color: K.part, width: 6, lift: 34 });
    await ctx.play(S.cut.grow());
    let hi = AMY.M;
    // a teal row at the top keeps the whole sequence in view, one entry more per step
    const rowTex = (n) => ['11', ...HALVES.slice(0, n).map((v) => NL.fmt(v))].map(co).join('\\,\\rightarrow\\,');
    const row = M(rowTex(0), [centerX(ctx), ctx.insets.top + 18 * ctx.uiScale], { size: fitTex(rowTex(HALVES.length), ctx, 18, stageW(ctx)) });
    dyn(row);
    await ctx.play(FadeIn(row, { runTime: 0.6 }));
    for (const m of HALVES) {
      const d = new Dot([m, 0], { r: 5, style: { fill: K.coord, stroke: 'none' }, z: 16 });
      const lab = tag(ctx, [m, 0], co(NL.fmt(m)), K.coord, -22, { size: ctx.narrow ? 15 : 17 });
      dyn(d, lab);
      await ctx.play(AnimGroup([cam(ctx, halfSpec(m === 9 ? hi : m, ctx), { runTime: 1.1 }), FadeIn(d, { runTime: 0.6 }), Write(lab, { runTime: 0.7 })]));
      await ctx.play(S.cut.moveTo({ b: m }, { runTime: 0.8 }));
      row.setContent(rowTex(HALVES.indexOf(m) + 1));
      hi = m;
    }
  });

  // ================================================================== 8 theorem2
  const LIFT = { part: 28, whole: 62 };
  const PROOF = () => [
    { id: 's1', s: `B\\text{ is the midpoint of }${pk('\\overline{AC}')}`, r: 'Given' },
    { id: 's2', s: `A\\text{-}B\\text{-}C\\text{ and }${gd('AB')}=${gd('BC')}`, r: 'Definition of midpoint' },
    { id: 's3', s: `${gd('AB')}+${gd('BC')}=${pk('AC')}`, r: 'Betweenness of Points Theorem' },
    { id: 's4', s: `${gd('AB')}+${gd('AB')}=${pk('AC')}\\text{, so }2\\,${gd('AB')}=${pk('AC')}`, r: 'Substitution (steps 2 and 3)' },
    { id: 's5', s: `${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Multiplying both sides by ½' },
    { id: 's6', s: `${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Substitution (steps 2 and 5)' },
  ];
  beat('theorem2', {
    learn: 'Our first proof about segments: a midpoint cuts a segment into halves. Every step leans on a definition, a theorem or a property.',
    teach: 'A proof about the midpoint.',
    ask: 'Which earlier theorem does step 3 use?',
    answer: 'The Betweenness of Points Theorem: A-B-C gives AB + BC = AC.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const p = (S.proof = W.proof(ctx.scene, PROOF(), { size: ctx.narrow ? 14 : 16 }));
    const spec = { x0: -0.5, x1: 8.5, y0: 0, y1: 0, topPx: LIFT.whole + 90, botPx: 52, ins: p.inset() };
    camNow(ctx, spec);
    const nl = (S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 8], ticks: { every: 100, label: 0 }, id: 'thm' }));
    const pts = [['A', 0], ['B', 4], ['C', 8]].map(([n, x]) => nl.point(n, { x }, { name: n, nameSide: 'below' }));
    S.pts = pts;
    const whole = nl.bar(pts[0], pts[2], { color: K.whole, width: 7, lift: LIFT.whole, label: '\\mathit{AC}' });
    const a = nl.bar(pts[0], pts[1], { color: K.part, width: 7, lift: LIFT.part, label: '\\mathit{AB}' });
    const b = nl.bar(pts[1], pts[2], { color: K.part, width: 7, lift: LIFT.part, label: '\\mathit{BC}' });
    await ctx.play(AnimGroup([nl.show(), ...pts.map((q) => q.show())]));
    await ctx.play(p.show({ from: 's1', upTo: 's1' }));
    await ctx.play(whole.grow());
    await ctx.play(p.show({ from: 's2', upTo: 's2' }));
    await ctx.play(LaggedStart([a.grow(), b.grow()], { lagRatio: 0.4 }));
    await ctx.play(p.show({ from: 's3', upTo: 's3' }));
    // the two gold halves lay end to end over the pink whole
    await ctx.play(AnimGroup([a.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 }), b.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 })]));
    await ctx.play(p.show({ from: 's4', upTo: 's4' }));
    await ctx.play(p.show({ from: 's5', upTo: 's6' }));
  });

  // ================================================================== 9 ina
  const INA = { I: [-4, 0], N: [0, 1.6], A: [4, 0] };
  beat('ina', {
    learn: 'Here IN = NA. Is N the midpoint of IA? Tap your answer.',
    teach: 'Tap: is N the midpoint of IA?',
    ask: 'IN = NA here. Why is N still not the midpoint of IA?',
    answer: 'A midpoint must be between the endpoints, so on the segment. Here I, N and A are not collinear.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    ctx.frameNow([-5, -0.3, 5, 2.1], { insets: w.inset(), pad: ctx.narrow ? 14 : 24 });
    const dots = Object.fromEntries(['I', 'N', 'A'].map((k) => [k, new Dot(INA[k], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 15 })]));
    const labs = { I: tag(ctx, INA.I, '\\mathit{I}', K.text, 24), N: tag(ctx, INA.N, '\\mathit{N}', K.text, -24), A: tag(ctx, INA.A, '\\mathit{A}', K.text, 24) };
    const sides = [Line(INA.I, INA.N, { stroke: K.text, width: 2.5, z: 8 }), Line(INA.N, INA.A, { stroke: K.text, width: 2.5, z: 8 })];
    // equal tick marks on IN and NA
    const tick = (p, q) => {
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, h = 0.17;
      return Line([m[0] - nx * h, m[1] - ny * h], [m[0] + nx * h, m[1] + ny * h], { stroke: K.text, width: 2.5, z: 9 });
    };
    const tk = [tick(INA.I, INA.N), tick(INA.N, INA.A)];
    S.ina = [...Object.values(dots), ...Object.values(labs), ...sides, ...tk];
    dyn(S.ina);
    await ctx.play(LaggedStart([...Object.keys(dots).map((k) => AnimGroup([FadeIn(dots[k], { runTime: 0.5 }), Write(labs[k], { runTime: 0.6 })])), Create(sides[0], { runTime: 0.9 }), Create(sides[1], { runTime: 0.9 }), Create(tk[0], { runTime: 0.4 }), Create(tk[1], { runTime: 0.4 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no' ? 'No. N is the same distance from I and A, but it isn’t on segment IA at all. The midpoint is down here.'
      : 'Tempting, with IN = NA. But N isn’t on segment IA, so it isn’t between I and A. The midpoint is down here.', 'I, N, A and segment IA.');
    await ctx.play(w.reveal('no'));
    const ia = Line(INA.I, INA.A, { stroke: K.whole, width: 5, z: 7 });
    const mid = new Dot([0, 0], { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 16 });
    const ml = tag(ctx, [0, 0], '\\mathit{M}', K.truth, 26);
    dyn(ia, mid, ml);
    await ctx.play(Create(ia, { runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(mid, { runTime: 0.6 }), Write(ml, { runTime: 0.6 })]));
  });

  // ================================================================== 10 confess
  const DEFN = 'M is a midpoint of segment AB when M lies between A and B and AM = MB.';
  beat('confess', {
    learn: 'I have to confess: I drew every midpoint on a straight line, so “between” never seemed to matter. The definition needs it.',
    teach: 'The definition of midpoint.',
    ask: 'Which word in the definition of midpoint rules out N?',
    answer: '“Between”: the midpoint has to lie between the two endpoints, and the two pieces have to be equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const top = ctx.insets.top + 14 * ui;
    const width = Math.min(stageW(ctx), 640 * ui);
    S.def = Text(DEFN, { space: 'hud', at: [centerX(ctx), top + (narrow ? 44 : 30) * ui], size: narrow ? 18 : 22, width, color: K.text, z: 30 });
    const dh = W.measure(DEFN, { size: (narrow ? 18 : 22) * ui, width }).h;
    S.def.at = [centerX(ctx), top + dh / 2];
    // three small pictures from this lesson, each a straight run of points
    const rows = [
      { name: 'A M Y', pts: [['A', 0], ['M', 4], ['Y', 8]] },
      { name: 'halving', pts: [['A', 0], ['', 4], ['', 2], ['', 1], ['', 0.5], ['', 0.25]] },
      { name: 'A B C', pts: [['A', 0], ['B', 4], ['C', 8]] },
    ];
    const off = (k) => (narrow ? [0, -k * 2.6] : [(k - 1) * 11, 0]);
    const x0 = -4;
    const mobs = [];
    rows.forEach((r, k) => {
      const [ox, oy] = off(k);
      const seg = Line([x0 + ox, oy], [x0 + 8 + ox, oy], { stroke: K.text, width: 2, z: 8 });
      mobs.push(seg);
      r.pts.forEach(([n, x], j) => {
        mobs.push(new Dot([x0 + x + ox, oy], { r: 4.5, style: { fill: j === 1 ? K.truth : K.text, stroke: 'none' }, z: 10 }));
        if (n) mobs.push(tag(ctx, [x0 + x + ox, oy], `\\mathit{${n}}`, j === 1 ? K.truth : K.text, 22, { size: narrow ? 15 : 17 }));
      });
    });
    S.mini = mobs;
    const ins = { top: Math.ceil(dh + 24 * ui) };
    const spec = narrow ? { x0: -4.6, x1: 4.6, y0: -5.4, y1: 0, topPx: 18, botPx: 36, ins } : { x0: -15.5, x1: 15.5, y0: 0, y1: 0, topPx: 28, botPx: 36, ins };
    camNow(ctx, spec);
    await ctx.play(Write(S.def, { runTime: 2.4 }));
    await ctx.play(LaggedStart(mobs.map((m) => (m instanceof Label ? Write(m, { runTime: 0.5 }) : m instanceof E.PathMob ? Create(m, { runTime: 0.8 }) : FadeIn(m, { runTime: 0.4 }))), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(LG.highlight(S.def, 'between', { color: K.text, runTime: 0.8 }));
    await ctx.play(Indicate(S.def, { scale: 1.04, runTime: 0.7 }));
  });

  // ================================================================== 11 your-turn
  const LISA = { L: 30, A: 6, I: 22, S: 14 };
  const lisaLine = (ctx, id) => NL.line(ctx.scene, { at: LISA.L, dir: -1, unit: 1, span: [4, 32], ticks: { every: 1, label: [12, 18, 24] }, id });
  const lisaSpec = (o = {}) => Object.assign({ x0: -3, x1: 27, y0: 0, y1: 0, topPx: 118, botPx: 118 }, o);
  beat('your-turn', {
    learn: 'Your turn. I and S cut LA into three equal parts: they trisect it. L is at 30, A at 6. Tap where I goes, next to L.',
    teach: 'Your turn: tap where I goes.',
    ask: 'Find LA, LI, and the coordinates of I and S.',
    answer: 'LA = 24, LI = 8, I is at 22 and S at 14.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    camNow(ctx, lisaSpec());
    S.nl = lisaLine(ctx, 'lisa');
    S.L = S.nl.point('L', { c: LISA.L }, { coord: true });
    S.A = S.nl.point('A', { c: LISA.A }, { coord: true });
    S.whole = S.nl.bar(LISA.L, LISA.A, { color: K.whole, width: 6 });
    const note = (S.note = line(ctx, `\\mathit{I}\\text{ and }\\mathit{S}\\text{ trisect }${pk('\\overline{LA}')}`, ctx.insets.top + 20 * ui, 22));
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([S.L.show(), S.A.show()], { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([S.whole.grow(), Write(note, { runTime: 1.2 })]));
    const w = (S.marker = S.nl.marker({ id: 'i', range: [6, 30], snap: 1, start: 18, label: 'Your guess for I: slide along the line' }));
    const g = await ctx.ask(w, { default: 22 });
    ctx.say(g === 22 ? 'I is at 22. LA = 30 − 6 = 24, so each third is 8: from 30 count down 8 to 22, then 8 more to S at 14.'
      : g === 8 ? '8 is how long each third is, not where I sits. From L at 30, count down 8: I is at 22, and S at 14.'
        : 'I is at 22. LA = 24, so each third is 8: count down from 30 to 22, then on to 14 for S.', 'L, I, S and A.');
    const seen = new Set(S.nl.mobs);
    const rv = w.reveal(22, { markWrong: true, label: '22' });
    // a guess near A: put the cross on the far side so it does not land on A's name
    const mark = S.nl.mobs.filter((m) => !seen.has(m))[2];
    if (mark && Math.abs(g - LISA.A) <= 3) mark.dx = -28 * ui;
    await ctx.play(rv);
    const xs = LISA.L - LISA.S;
    const sd = new Dot([xs, 0], { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 20 });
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

  // ================================================================== 12 resolve
  beat('resolve', {
    learn: 'Back to the net. Every stroke is a segment: two endpoints, the points between, and exactly one midpoint. Here they all are.',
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
    const dots = pcs.map(([p, q]) => new Dot(NET.midpoint(p, q), { r: ctx.narrow ? 1.6 : 2.2, style: { fill: K.truth, stroke: 'none' }, z: 20 }));
    S.mids = dots;
    const n = pcs.length;
    const count = (S.count = T(`${n} segments, ${n} midpoints`, [centerX(ctx), top + 8 * ui], { size: ctx.narrow ? 16 : 18, color: K.truth }));
    await ctx.play(LaggedStart(strokes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.004 }), Write(count, { runTime: 1.6 })]));
  });

  // ================================================================== 13 teaser
  const LOOP = Array.from({ length: 33 }, (_, k) => {
    const t = -2 * Math.PI * k / 33 + Math.PI / 2;
    const r = 3.1 + 0.8 * Math.sin(3 * t + 0.6) + 0.45 * Math.cos(5 * t + 1.1) + 0.25 * Math.sin(8 * t);
    return [Math.round(r * Math.cos(t) * 1000) / 1000, Math.round(r * Math.sin(t) * 1000) / 1000];
  });
  beat('teaser', {
    learn: 'Next: 33 points joined in order, the last back to the first. The shape they make looks like two different animals.',
    teach: 'Next: Polygons.',
    ask: 'What do we call a figure made by joining points in order?',
    answer: 'A polygon. The next lesson names them by their number of sides.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-4.6, -4.6, 4.6, 4.6], { pad: ctx.narrow ? 10 : 16 });
    const dots = LOOP.map((p) => new Dot(p, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 15 }));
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
