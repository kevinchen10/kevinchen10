// "Polygons": the opening quote, then 14 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (dots) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors: sides and vertices white, diagonals (and the triangles they cut) teal, the perimeter gold, counts and names white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, MoveAlong, ShowPassingFlash } = E;
  const K = { text: '#ffffff', muted: '#888888', diag: '#5cd0b3', perim: '#f0ac5f', guess: '#ffff00', truth: '#58c4dd', faint: '#555555' };
  const RD = POLY.RABBIT_DUCK;
  const HEXV = Object.values(POLY.HEX);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const dot = (p, r = 3.5, color = K.text, z = 15) => new Dot(p, { r, style: { fill: color, stroke: 'none' }, z });
  const side = (p, q, o = {}) => Line(p, q, Object.assign({ stroke: K.text, width: 2, z: 8 }, o));
  const closed = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 8, closed: true }, o));
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const cen = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const scaleAbout = (pts, c, k, to) => pts.map((p) => [to[0] + k * (p[0] - c[0]), to[1] + k * (p[1] - c[1])]);
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;

  // everything on the stage fades except `keep`
  async function keepOnly(ctx, keep = [], runTime = 0.6) {
    const ks = new Set([keep].flat(Infinity).filter(Boolean));
    const list = ctx.scene.mobs.filter((m) => !ks.has(m));
    S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a KaTeX label at a world point, pushed `px` pixels away from the point `from` (a vertex label that stays outside its polygon)
  function tag(ctx, p, tex, from, px = 18, o = {}) {
    let ux = 0, uy = 1;
    if (from) { const d = Math.hypot(p[0] - from[0], p[1] - from[1]) || 1; ux = (p[0] - from[0]) / d; uy = (p[1] - from[1]) / d; }
    return new Label(tex, Object.assign({ at: p, dx: ux * px * ctx.uiScale, dy: -uy * px * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.text, z: 25 }, o));
  }
  const word = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 17 : 21, color: K.text, z: 25 }, o));

  // the camera region for a picture x0..x1, y0..y1 in world units plus topPx/botPx of labels, so labels always have room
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

  // ---------------------------------------------------------------- the rabbit-duck
  const RDBOX = { x0: -9.5, x1: 8.6, y0: -5.2, y1: 5.6 };
  const rdSpec = (o = {}) => Object.assign({ topPx: 8, botPx: 8 }, RDBOX, o);
  const RD_C = cen(RD);
  const numTag = (ctx, k) => tag(ctx, RD[k], String(k + 1), RD_C, 12, { size: ctx.narrow ? 11 : 13, color: K.muted, z: 24 });

  function figure(ctx) {
    S.dots = RD.map((p) => dot(p, ctx.narrow ? 3 : 3.5));
    S.sides = RD.map((p, k) => side(p, RD[(k + 1) % RD.length]));
    S.eye = new Dot(POLY.EYE, { r: 5, style: { fill: '#000000', stroke: K.text, width: 2 }, z: 12 });
    S.fig = [...S.dots, ...S.sides, S.eye];
  }

  // ================================================================== 2 dots
  beat('dots', {
    learn: '33 points, joined in order, and the last one back to the first. What do you see?',
    teach: '33 points, joined in order.',
    ask: 'What animal do you see?',
    answer: 'Some see a rabbit, some a duck. Both are right.',
  }, async (ctx) => {
    reset();
    await keepOnly(ctx, [], 0.01);
    ctx.say();
    camNow(ctx, rdSpec());
    figure(ctx);
    await ctx.play(LaggedStart(S.dots.map((d) => FadeIn(d, { runTime: 0.35 })), { lagRatio: 0.07 }));
    await ctx.wait(0.3);
    for (let k = 0; k < S.sides.length; k++) await ctx.play(Create(S.sides[k], { runTime: Math.max(0.06, 0.5 * Math.pow(0.85, k)) }));
    await ctx.play(FadeIn(S.eye, { runTime: 0.6 }));
  });

  // ================================================================== 3 rabbit-or-duck
  beat('rabbit-or-duck', {
    learn: 'Rabbit or duck? Tap what you saw first.',
    teach: 'Tap what you see first.',
    ask: 'Can the same figure be both?',
    answer: 'Yes: the long shapes on the left are the duck’s bill or the rabbit’s ears.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'rabbit', text: 'A rabbit' }, { id: 'duck', text: 'A duck' }], { layout: 'row' }));
    await ctx.play(AnimGroup([cam(ctx, rdSpec({ ins: w.inset() }), { runTime: 1 }), w.show()]));
    const g = await ctx.ask(w, { default: 'rabbit' });
    ctx.say('Both. Look left for a duck’s bill, or for a rabbit’s ears. Same 33 points, same sides: one figure.', 'A rabbit and a duck.');
    await ctx.play(w.reveal(g)); // both are right
    const lobes = Poly(RD.slice(12, 29), { stroke: K.text, width: 3 });
    const top = [-6.4, 3.9], low = [-6.4, -1.3], beside = [6.0, -4.6];
    const w1 = [word(ctx, 'bill', top, { dy: -20 * ctx.uiScale }), word(ctx, 'duck', beside, { dy: 24 * ctx.uiScale })];
    const w2 = [word(ctx, 'ears', top, { dy: -20 * ctx.uiScale }), word(ctx, 'rabbit', beside, { dy: 24 * ctx.uiScale })];
    S.words = w1;
    await ctx.play(ShowPassingFlash(lobes, { runTime: 1.6, width: 0.3, color: K.text }), Write(w1, { runTime: 0.9 }));
    await ctx.wait(1.0);
    await ctx.play(FadeOut(w1, { runTime: 0.5 }));
    S.words = w2;
    await ctx.play(AnimGroup([ShowPassingFlash(lobes, { runTime: 1.6, width: 0.3, color: K.text }), Write(w2, { runTime: 0.9 })]));
  });

  // ================================================================== 4 sides
  beat('sides', {
    learn: 'Without counting one by one: how many sides does it have? Drag the marker to your guess.',
    teach: 'Drag the marker to your guess.',
    ask: 'How many sides? How can you know without counting them?',
    answer: '33, one for each point: each point begins one side, and the last closes back to P1.',
  }, async (ctx) => {
    await keepOnly(ctx, S.fig);
    ctx.say();
    const ui = ctx.uiScale;
    const ny = ctx.narrow ? -7.6 : -7;
    const spec = { x0: -10.8, x1: 10.8, y0: ny, y1: 5.6, topPx: 6, botPx: 40, ins: { top: Math.ceil(26 * ui) } };
    S.spec = spec;
    const nl = (S.nl = NL.line(ctx.scene, { y: ny, at: -10, unit: 0.5, span: [0, 40], ticks: { label: 5 }, id: 'count' }));
    const w = (S.marker = nl.marker({ id: 'sides', range: [0, 40], snap: 1, start: 20, label: 'Your guess for the number of sides: slide along the line' }));
    await ctx.play(AnimGroup([cam(ctx, spec, { runTime: 1 }), nl.show()]));
    const g = await ctx.ask(w, { default: 33 });
    const close = Math.abs(g - 33) <= 3;
    ctx.say(close ? '33 sides, one for each point. Joining 33 points in order, the last back to the first, takes exactly 33 segments.'
      : `33: each point starts exactly one side, and the last point’s side closes the loop. You guessed ${NL.fmt(g)}.`, '33 points, counted.');
    const before = new Set(nl.mobs);
    await ctx.play(w.reveal(33, { tol: 3 }));
    S.guessMobs = w.mobs.concat(nl.mobs.filter((m) => !before.has(m)));
    // the labels sweep round the figure, each side flashing as the counter ticks up
    const count = (S.count = T('0 sides', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 18 : 22 }));
    await ctx.play(Write(count, { runTime: 0.5 }));
    S.nums = RD.map((p, k) => numTag(ctx, k));
    for (let k = 0; k < RD.length; k++) {
      count.setContent(`${k + 1} sides`);
      await ctx.play(AnimGroup([Write(S.nums[k], { runTime: 0.1 }), ShowPassingFlash(S.sides[k], { runTime: 0.14, width: 0.8, color: K.truth, strokeWidth: 4 })]));
    }
    await ctx.wait(0.3);
    await ctx.play(FadeOut(S.nums, { runTime: 0.6 }));
    S.nums = [];
  });

  // ================================================================== 5 polygon
  // positions in the picture of the triangle, the quadrilateral and the small rabbit-duck
  function polyLayout(ctx) {
    if (ctx.narrow) {
      return {
        box: { x0: -6, x1: 6, y0: -9.6, y1: 7.2, topPx: 6, botPx: 36 },
        tri: [[0, 2.8], [2.9, -1.8], [-2.9, -1.8]], quad: [[-2.6, -4.6], [2.6, -5.3], [3.0, -9.2], [-2.9, -8.6]],
        mini: [-2.8, 5.8], k: 0.26, poly: [3.1, 5.8], verts: [4.7, -7.0], sides: [-4.4, -6.4], vi: 2, si: 'left',
      };
    }
    return {
      box: { x0: -12, x1: 12.2, y0: -4.4, y1: 6.6, topPx: 6, botPx: 36 },
      tri: [[-4.2, 2.2], [-1.2, -2.3], [-7.2, -2.3]], quad: [[3.4, 2.0], [8.4, 1.2], [7.8, -2.4], [3.0, -1.9]],
      mini: [-9.2, 4.8], k: 0.26, poly: [-3.2, 5.0], verts: [10.8, -1.0], sides: [10.8, 3.0], vi: 2, si: 'top',
    };
  }
  beat('polygon', {
    learn: 'Join n points in order, the last back to the first, and you get a polygon. Three points make a triangle; four, a quadrilateral.',
    teach: 'Three points, then four.',
    ask: 'What are the points called, and what are the segments?',
    answer: 'The points are its vertices; the segments are its sides.',
  }, async (ctx) => {
    ctx.say();
    const L = polyLayout(ctx);
    const gone = ctx.scene.mobs.filter((m) => !S.fig.includes(m));
    S.opts = null;
    // the figure shrinks to a corner
    const small = (p) => [L.mini[0] + L.k * (p[0] - RD_C[0]), L.mini[1] + L.k * (p[1] - RD_C[1])];
    const moves = [
      ...S.dots.map((d, k) => Transform(d, { p: small(RD[k]), r: 1.6 }, { runTime: 1.2 })),
      ...S.sides.map((s, k) => Transform(s, { pts: [small(RD[k]), small(RD[(k + 1) % RD.length])], width: 1.4 }, { runTime: 1.2 })),
      Transform(S.eye, { p: small(POLY.EYE), r: 2 }, { runTime: 1.2 }),
    ];
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), cam(ctx, L.box, { runTime: 1.2 }), ...moves]));
    const tri = L.tri, quad = L.quad, ct = cen(tri), cq = cen(quad);
    const mk = (pts, c) => {
      const dots = pts.map((p) => dot(p, 4.5)), labs = pts.map((p, k) => tag(ctx, p, `P_{${k + 1}}`, c, 20));
      const sides = pts.map((p, k) => side(p, pts[(k + 1) % pts.length], { width: 2.5 }));
      return { dots, labs, sides };
    };
    const A = (S.tri = mk(tri, ct)), B = (S.quad = mk(quad, cq));
    await ctx.play(LaggedStart(A.dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(A.labs[k], { runTime: 0.5 })])), { lagRatio: 0.35 }));
    await ctx.play(LaggedStart(A.sides.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
    S.triName = word(ctx, 'triangle', [ct[0], Math.min(...tri.map((p) => p[1]))], { dy: 30 * ctx.uiScale });
    await ctx.play(Write(S.triName, { runTime: 0.7 }));
    await ctx.play(LaggedStart(B.dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(B.labs[k], { runTime: 0.5 })])), { lagRatio: 0.35 }));
    await ctx.play(LaggedStart(B.sides.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
    S.quadName = word(ctx, 'quadrilateral', [cq[0], Math.min(...quad.map((p) => p[1]))], { dy: 30 * ctx.uiScale });
    await ctx.play(Write(S.quadName, { runTime: 0.9 }));
    // "vertices" by a dot, "sides" by a side, "polygon" last
    const wv = word(ctx, 'vertices', L.verts), ws = word(ctx, 'sides', L.sides), wp = word(ctx, 'polygon', L.poly, { size: ctx.narrow ? 22 : 28 });
    const toward = (a, b, g) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / d * g, a[1] + (b[1] - a[1]) / d * g]; };
    const sideAt = ctx.narrow ? mid(quad[3], quad[0]) : mid(quad[0], quad[1]);
    const lv = Line(toward(L.verts, quad[L.vi], 0.9), toward(quad[L.vi], L.verts, 0.35), { stroke: K.muted, width: 1.2, z: 6 }), ls = Line(toward(L.sides, sideAt, 0.9), sideAt, { stroke: K.muted, width: 1.2, z: 6 });
    S.wp = [wv, ws, wp, lv, ls];
    await ctx.play(LaggedStart([AnimGroup([Write(wv, { runTime: 0.7 }), Create(lv, { runTime: 0.7 })]), AnimGroup([Write(ws, { runTime: 0.7 }), Create(ls, { runTime: 0.7 })])], { lagRatio: 0.6 }));
    await ctx.wait(0.3);
    await ctx.play(Write(wp, { runTime: 0.9 }));
  });

  // ================================================================== 6 four-points
  const FP = POLY.FOUR, FP_C = [0, 0.75];
  const fpLabelDir = { M: [-1, -1], O: [1, -1], N: [0, 1], K: [0.8, 0.7] };
  beat('four-points', {
    learn: 'Four points. In how many different ways can you join them into a quadrilateral? Tap your answer.',
    teach: 'Tap how many quadrilaterals.',
    ask: 'How many different polygons can these four points make?',
    answer: 'Three: the inside point can sit between any of the three pairs of outer points.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'q1', text: '1' }, { id: 'q2', text: '2' }, { id: 'q3', text: '3' }, { id: 'q4', text: '4' }], { layout: 'row' }));
    camNow(ctx, { x0: -5.4, x1: 5.4, y0: -3.4, y1: 4.8, topPx: 18, botPx: 18, ins: w.inset() });
    const dots = {}, labs = {};
    for (const k of Object.keys(FP)) {
      dots[k] = dot(FP[k], 5);
      const d = fpLabelDir[k];
      labs[k] = new Label(`\\mathit{${k}}`, { at: FP[k], dx: d[0] * 20 * ctx.uiScale, dy: -d[1] * 20 * ctx.uiScale, size: ctx.narrow ? 18 : 20, color: K.text, z: 25 });
    }
    S.fp = [...Object.values(dots), ...Object.values(labs)];
    await ctx.play(LaggedStart(Object.keys(FP).map((k) => AnimGroup([FadeIn(dots[k], { runTime: 0.5 }), Write(labs[k], { runTime: 0.5 })])), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'q3' });
    ctx.say(g === 'q3' ? 'Three. K, inside, can go between any two of the outer points, and each choice makes a different polygon.'
      : 'Three: K can go between any two of the outer points, and each choice gives a different quadrilateral.', 'Three quadrilaterals.');
    await ctx.play(w.reveal('q3'));
    // three small copies, each dented at K: side by side, or one above the other on a phone
    const narrow = ctx.narrow;
    const s = narrow ? 0.62 : 0.56, gapX = 6.3, gapY = 6.5;
    const copy = (name, c) => {
      const at = (ch) => [c[0] + s * (FP[ch][0] - FP_C[0]), c[1] + s * (FP[ch][1] - FP_C[1])];
      const poly = closed(POLY.quad(name).map((p) => [c[0] + s * (p[0] - FP_C[0]), c[1] + s * (p[1] - FP_C[1])]), { width: 2.5 });
      const ds = [...'MONK'].map((ch) => dot(at(ch), 3.8));
      const ls = [...'MONK'].map((ch) => new Label(`\\mathit{${ch}}`, { at: at(ch), dx: fpLabelDir[ch][0] * 15 * ctx.uiScale, dy: -fpLabelDir[ch][1] * 15 * ctx.uiScale, size: narrow ? 14 : 16, color: K.text, z: 25 }));
      const nm = word(ctx, name, [c[0], c[1] + s * (-2.5 - FP_C[1])], { dy: 26 * ctx.uiScale, size: narrow ? 15 : 18 });
      return { poly, ds, ls, nm };
    };
    const cps = POLY.QUADS.map((n, k) => copy(n, narrow ? [0, (1 - k) * gapY] : [(k - 1) * gapX, 0]));
    S.copies = cps.flatMap((c) => [c.poly, ...c.ds, ...c.ls, c.nm]);
    const lo = s * (-2.5 - FP_C[1]), hi = s * (4 - FP_C[1]);
    const box = narrow ? { x0: -3.6, x1: 3.6, y0: -gapY + lo, y1: gapY + hi, topPx: 12, botPx: 46, ins: w.inset() }
      : { x0: -gapX - 2.7, x1: gapX + 2.7, y0: lo, y1: hi, topPx: 12, botPx: 34, ins: w.inset() };
    await ctx.play(AnimGroup([FadeOut(S.fp, { runTime: 0.7 }), cam(ctx, box, { runTime: 1.1 })]));
    await ctx.play(LaggedStart(cps.map((c) => AnimGroup([Create(c.poly, { runTime: 1 }), LaggedStart(c.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Write(c.ls, { runTime: 0.5 }), Write(c.nm, { runTime: 0.6 })])), { lagRatio: 0.55 }));
  });

  // ================================================================== 7 confess
  beat('confess', {
    learn: 'I have to confess: “join them in order” isn’t the whole rule. Join these five as a star and the sides cross between their ends.',
    teach: 'A pentagon and a star.',
    ask: 'Why is the star not a polygon?',
    answer: 'Its sides cross at points that are not endpoints. In a polygon, sides meet only at their endpoints.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const narrow = ctx.narrow, ui = ctx.uiScale;
    const cl = narrow ? [0, 4.9] : [-5.0, 0.2], cr = narrow ? [0, -3.9] : [5.0, 0.2], r = narrow ? 2.9 : 3.5;
    const ringL = POLY.regular(5, r, cl), ringR = POLY.regular(5, r, cr);
    const spec = narrow ? { x0: -4.2, x1: 4.2, y0: cr[1] - r, y1: cl[1] + r + 0.3, topPx: 14, botPx: 40 } : { x0: cl[0] - r - 0.9, x1: cr[0] + r + 0.9, y0: -r - 0.2, y1: r + 0.3, topPx: 14, botPx: 52 };
    camNow(ctx, spec);
    const ptsL = ringL.map((p) => dot(p, 5)), numsL = ringL.map((p, k) => tag(ctx, p, String(k + 1), cl, 20, { color: K.muted }));
    await ctx.play(LaggedStart(ptsL.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(numsL[k], { runTime: 0.4 })])), { lagRatio: 0.25 }));
    const pent = ringL.map((p, k) => side(p, ringL[(k + 1) % 5], { width: 2.5 }));
    await ctx.play(LaggedStart(pent.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.6 }));
    const nameL = word(ctx, 'pentagon', [cl[0], cl[1] - r], { dy: (narrow ? 32 : 38) * ui });
    await ctx.play(Write(nameL, { runTime: 0.7 }));
    // the same five points, joined as a star
    const ptsR = ringR.map((p) => dot(p, 5)), numsR = ringR.map((p, k) => tag(ctx, p, String(k + 1), cr, 20, { color: K.muted }));
    await ctx.play(LaggedStart(ptsR.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(numsR[k], { runTime: 0.4 })])), { lagRatio: 0.25 }));
    const order = POLY.STAR_ORDER.map((i) => ringR[i]);
    const star = order.map((p, k) => side(p, order[(k + 1) % 5], { width: 2.5 }));
    await ctx.play(LaggedStart(star.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
    ctx.say('A polygon’s sides may meet only at their endpoints, two at each vertex. So the pentagon is a polygon; the star is not.', 'The star’s sides cross.');
    const xs = POLY.crossings(order);
    const rings = xs.map((p) => new Dot(p, { r: 9, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 20 }));
    const qs = xs.map((p) => tag(ctx, p, '?', cr, 19, { color: K.muted, size: ctx.narrow ? 15 : 18 }));
    await ctx.play(LaggedStart(rings.map((m, k) => AnimGroup([Create(m, { runTime: 0.5 }), Write(qs[k], { runTime: 0.4 })])), { lagRatio: 0.2 }));
    const nameR = word(ctx, 'not a polygon', [cr[0], cr[1] - r], { dy: (narrow ? 32 : 38) * ui, color: K.muted });
    await ctx.play(Write(nameR, { runTime: 0.8 }));
  });

  // ================================================================== 8 names
  const NAMED = [3, 4, 5, 6, 8, 10, 12];
  beat('names', {
    learn: 'Polygons are named by their number of sides. With n sides it’s an n-gon, so our rabbit-duck is a 33-gon.',
    teach: 'Names by number of sides.',
    ask: 'What is a polygon with 8 sides called? With 33?',
    answer: 'An octagon; a 33-gon.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow, i = ctx.insets;
    const cols = narrow ? 3 : 5, cells = NAMED.length + 2, rows = Math.ceil(cells / cols);
    const x0 = i.left + 8, y0 = i.top + 6, W_ = ctx.size.w - i.left - i.right - 16, H_ = ctx.size.h - i.top - i.bottom - 12;
    const cw = Math.min(W_ / cols, 200), ch = Math.min(H_ / rows, narrow ? 170 : 150);
    const gx = x0 + (W_ - cw * cols) / 2, gy = y0 + (H_ - ch * rows) / 2;
    const fs = narrow ? 14 / ui : 17, nl_ = narrow ? 2 : 1;
    const r = Math.max(14, Math.min(cw / 2 - 18, (ch - (12 + 22 * nl_) * ui) / 2 - 4, narrow ? 34 : 44));
    const hudPoly = (pts, c, o = {}) => closed(pts.map((p) => [c[0] + p[0], c[1] - p[1]]), Object.assign({ space: 'hud', width: 2, z: 20 }, o));
    const mobs = [];
    const cell = (k) => { const col = k % cols, row = Math.floor(k / cols); return [gx + cw * (col + 0.5), gy + ch * row + (ch - (12 + 22 * nl_) * ui) / 2]; };
    const wr = (k, shape, num, name) => {
      const c = cell(k), y = c[1] + r + 22 * ui;
      if (!narrow || !name) return [hudPoly(shape, c), T(name ? (typeof num === 'string' ? `${num}: ${name}` : `${num} · ${name}`) : num, [c[0], y], { size: fs })];
      return [hudPoly(shape, c), T(String(num), [c[0], y], { size: fs }), T(name, [c[0], y + 20 * ui], { size: fs })];
    };
    NAMED.forEach((n, k) => mobs.push(wr(k, POLY.regular(n, r, [0, 0], 90 + (n % 4 === 0 ? 180 / n : 0)), n, POLY.NAMES[n])));
    mobs.push(wr(NAMED.length, POLY.regular(7, r, [0, 0], 90), 'n sides', 'n-gon'));
    S.names = mobs.flat();
    await ctx.play(LaggedStart(mobs.map((m) => AnimGroup([Create(m[0], { runTime: 0.7 }), Write(m.slice(1), { runTime: 0.6 })])), { lagRatio: 0.4 }));
    // the rabbit-duck slides back in
    const c = cell(NAMED.length + 1), kk = Math.min(2.1 * r / 18.1, (cw - 16) / 18.1);
    const rd = closed(RD.map((p) => [c[0] + kk * (p[0] + 0.3), c[1] - kk * p[1]]), { space: 'hud', width: 1.6, z: 20 });
    const lab = T('33-gon', [c[0], c[1] + r + 22 * ui + (narrow ? 20 * ui : 0)], { size: fs });
    S.names.push(rd, lab);
    await ctx.play(AnimGroup([FadeIn(rd, { shift: [-60, 0], runTime: 1 }), Write(lab, { runTime: 0.7 })]));
  });

  // ================================================================== 9 diagonals
  const HNAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
  const HSIDE = ['below', 'below', 'right', 'above', 'above', 'left'];
  const neighbor = (a, b) => { const d = Math.abs(HNAMES.indexOf(a.toUpperCase()) - HNAMES.indexOf(b.toUpperCase())); return d === 1 || d === 5; };
  beat('diagonals', {
    learn: 'A diagonal joins two vertices that aren’t next to each other. Tap two vertices to draw one. Draw them all.',
    teach: 'Tap pairs of vertices. Draw every diagonal.',
    ask: 'How many diagonals does a hexagon have?',
    answer: 'Nine.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const ui = ctx.uiScale, st = ctx.store;
    camNow(ctx, { x0: -5.2, x1: 5.2, y0: -3.2, y1: 3.4, topPx: 34, botPx: 34, ins: { top: Math.ceil(26 * ui) } });
    const hex = closed(HEXV, { width: 2.5 });
    const count = (S.dcount = T('diagonals 0', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 18 : 22 }));
    await ctx.play(AnimGroup([Create(hex, { runTime: 1.6 }), Write(count, { runTime: 0.6 })]));
    const pts = HNAMES.map((n, k) => ({ id: n.toLowerCase(), p: HEXV[k], label: `\\mathit{${n}}`, side: HSIDE[k] }));
    const w = (S.connect = W.connect(ctx.scene, pts, { draw: 'segment', color: K.diag, width: 2.5, allow: (a, b) => (neighbor(a, b) ? 'That’s a side.' : true), need: 9 }));
    const left = (k) => 9 - k;
    const tell = (k, kind) => {
      count.setContent(`diagonals ${k}`);
      try {
        if (k >= 9) ctx.say('Nine diagonals: every one is drawn. Tap the arrow to continue.', 'All nine. Continue.');
        else if (kind === 'refused') ctx.say('That’s a side, not a diagonal. Join two vertices that aren’t next to each other.', 'That’s a side.');
        else if (kind === 'repeat') ctx.say('You drew that one already. Join a pair you haven’t joined yet.', 'Try a new pair.');
        else if (k > 0) ctx.say(`${k} so far. Some pairs aren’t joined yet.`, `Draw ${left(k)} more.`);
      } catch (e) { /* the beat changed */ }
    };
    if (ctx.rebuilding) { w.setDraft(w.allPairs()); count.setContent('diagonals 9'); w.lock(); return; }
    w.on((evt) => { if (evt && evt.kind) { st.joins = w.joins(); tell(w.count(), evt.kind); ctx.poke(); } });
    await ctx.explore({ done: () => w.count() === 9 });
    w.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 10 convex
  beat('convex', {
    learn: 'One of these polygons is caved in; the other isn’t. Tap the caved-in one.',
    teach: 'Tap the caved-in polygon.',
    ask: 'Which polygon is concave?',
    answer: 'The quadrilateral, dented at K. The hexagon is convex.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const nar = ctx.narrow;
    const spec = nar ? { x0: -6.3, x1: 6.3, y0: -8.9, y1: 11.8, topPx: 24, botPx: 8 } : { x0: -11.5, x1: 11, y0: -4, y1: 4.6, topPx: 28, botPx: 40 };
    camNow(ctx, spec);
    // side by side, or one above the other on a phone
    const hexP = HEXV.map((p) => (nar ? [p[0], p[1] + 6.8] : [p[0] - 6, p[1]])), monkP = POLY.quad('MONK').map((p) => (nar ? [p[0], p[1] - 6.2] : [p[0] + 6, p[1]]));
    S.hexP = hexP; S.monkP = monkP;
    const hexM = (S.hexM = closed(hexP, { width: 2.5 })), monkM = (S.monkM = closed(monkP, { width: 2.5 }));
    const hd = hexP.map((p) => dot(p, 4)), md = monkP.map((p) => dot(p, 4));
    const mcen = cen(monkP);
    const ml_ = [...'MONK'].map((ch, k) => new Label(`\\mathit{${ch}}`, { at: monkP[k], dx: fpLabelDir[ch][0] * 18 * ctx.uiScale, dy: -fpLabelDir[ch][1] * 18 * ctx.uiScale, size: nar ? 16 : 18, color: K.text, z: 25 }));
    void mcen;
    S.cdots = [...hd, ...md, ...ml_];
    await ctx.play(LaggedStart([AnimGroup([Create(hexM, { runTime: 1.2 }), FadeIn(hd, { runTime: 1 })]), AnimGroup([Create(monkM, { runTime: 1.2 }), FadeIn(md, { runTime: 1 }), Write(ml_, { runTime: 0.8 })])], { lagRatio: 0.4 }));
    const w = (S.pick = W.choice(ctx.scene, [{ id: 'hex', mob: hexM, label: 'the six-sided polygon' }, { id: 'quad', mob: monkM, label: 'the four-sided polygon' }], { pickWidth: 3 }));
    const g = await ctx.ask(w, { default: 'quad' });
    ctx.say(g === 'quad' ? 'Yes, that one is concave, caved in at K. The hexagon is convex. Extend a side of the concave one: it cuts through.'
      : 'The hexagon has no dents: it’s convex. The quadrilateral is caved in at K: concave. Extend a side there: it cuts through.', 'Side lines extended.');
    const kP = monkP[3];
    const ring = new Dot(kP, { r: 13, style: { fill: 'none', stroke: K.truth, width: 2.5 }, z: 30 });
    const anims = [Create(ring, { runTime: 0.8 })];
    if (g === 'quad') anims.push(FadeIn(W.mark(kP, true, { dx: 32 * ctx.uiScale, dy: -22 * ctx.uiScale }), { runTime: 0.5 }));
    await ctx.play(AnimGroup(anims));
    // every side of each polygon extends into a dashed line
    const ext = nar ? 1.7 : 2.3, stubs = [];
    const lines = (pts) => POLY.sidesOf(pts).map(([p, q]) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
      const cuts = POLY.lineCuts(pts, p, q);
      return { cuts, mob: Line([p[0] - u[0] * ext, p[1] - u[1] * ext], [q[0] + u[0] * ext, q[1] + u[1] * ext], { stroke: K.muted, width: 1.4, dash: '6 5', z: 5 }) };
    });
    const hl = lines(hexP), ml = lines(monkP);
    stubs.push(...hl, ...ml);
    S.stubs = stubs.map((s) => s.mob);
    await ctx.play(LaggedStart(stubs.map((s) => Create(s.mob, { runTime: 0.7 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(stubs.filter((s) => s.cuts).map((s) => Transform(s.mob, { stroke: K.text, width: 2.2 }, { runTime: 0.8 }))));
    const wv = nar ? word(ctx, 'convex', [-6.0, 11.4], { align: 'left', size: 19 }) : word(ctx, 'convex', [-6, -3.4], { dy: 30 * ctx.uiScale });
    const wc = nar ? word(ctx, 'concave', [-6.0, 0.8], { align: 'left', size: 19 }) : word(ctx, 'concave', [6, -3.4], { dy: 30 * ctx.uiScale });
    S.cwords = [wv, wc];
    await ctx.play(LaggedStart([Write(wv, { runTime: 0.8 }), Write(wc, { runTime: 0.8 })], { lagRatio: 0.5 }));
  });

  // ================================================================== 11 one-vertex
  const PENT = POLY.regular(5, 3.3, [0, 0.9]);
  const HEX2 = HEXV.map((p) => [p[0], p[1] + 0.6]);
  const OCT = POLY.regular(8, 3.3, [0, 0.9], 90);
  const OV = { x0: -6.8, x1: 6.8, y0: -5, y1: 4.5, topPx: 8, botPx: 40 };
  const nameLetters = (n) => ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  beat('one-vertex', {
    learn: 'From one vertex, a pentagon has 2 diagonals and 3 triangles; a hexagon 3 and 4. Guess an octagon’s triangles.',
    teach: 'Drag the marker to your guess.',
    ask: 'How many triangles do the diagonals from one vertex of an octagon form?',
    answer: 'Six, using five diagonals.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const oy = ctx.narrow ? -5.7 : -5;
    camNow(ctx, Object.assign({}, OV, { y0: oy, ins: { top: Math.ceil(26 * ui) } }));
    const count = (S.ocount = T('', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 18 : 22 }));
    const fan = (pts, v, names) => {
      const n = pts.length, c = cen(pts);
      const poly = closed(pts, { width: 2.5 });
      const ds = pts.map((p) => dot(p, 4.5)), ls = names ? pts.map((p, k) => tag(ctx, p, `\\mathit{${names[k]}}`, c, 20)) : [];
      const dg = [];
      for (let k = 2; k <= n - 2; k++) dg.push(Line(pts[v], pts[(v + k) % n], { stroke: K.diag, width: 2.5, z: 9 }));
      const tr = [];
      for (let k = 1; k <= n - 2; k++) tr.push(Poly([pts[v], pts[(v + k) % n], pts[(v + k + 1) % n]], { closed: true, stroke: 'none', width: 0, fill: K.diag, fillOpacity: 0.12, z: 2 }));
      return { poly, ds, ls, dg, tr };
    };
    const run = async (F, label) => {
      await ctx.play(AnimGroup([Create(F.poly, { runTime: 1 }), LaggedStart(F.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Write(F.ls, { runTime: 0.6 })]));
      await ctx.play(LaggedStart(F.dg.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
      for (let k = 0; k < F.tr.length; k++) { count.setContent(label(F.dg.length, k + 1)); await ctx.play(FadeIn(F.tr[k], { runTime: 0.5 })); if (k === 0) await ctx.play(Write(count, { runTime: 0.3 })); }
      count.setContent(label(F.dg.length, F.tr.length));
      await ctx.wait(0.8);
    };
    const lab = (d, t) => `${d} diagonals, ${t} triangle${t === 1 ? '' : 's'}`;
    const P5 = fan(PENT, 1, nameLetters(5)); await run(P5, lab);
    await ctx.play(FadeOut([...P5.poly ? [P5.poly] : [], ...P5.ds, ...P5.ls, ...P5.dg, ...P5.tr, count], { runTime: 0.6 }));
    const P6 = fan(HEX2, 0, nameLetters(6)); await run(P6, lab);
    await ctx.play(AnimGroup([FadeOut([P6.poly, ...P6.ds, ...P6.ls, ...P6.dg, ...P6.tr, count], { runTime: 0.6 })]));
    // the octagon, one vertex marked
    const P8 = (S.oct = fan(OCT, 0, null));
    const vmark = new Dot(OCT[0], { r: 11, style: { fill: 'none', stroke: K.text, width: 2 }, z: 20 });
    const vlab = tag(ctx, OCT[0], '\\mathit{V}', cen(OCT), 22);
    const count2 = (S.ocount = T('', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 18 : 22 }));
    const nl = (S.nl = NL.line(ctx.scene, { y: oy, at: -6, span: [0, 12], id: 'oct' }));
    const w = (S.marker = nl.marker({ id: 'oct', range: [0, 12], snap: 1, start: 3, label: 'Your guess for the number of triangles: slide along the line' }));
    await ctx.play(AnimGroup([Create(P8.poly, { runTime: 1 }), LaggedStart(P8.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Create(vmark, { runTime: 0.6 }), Write(vlab, { runTime: 0.5 }), nl.show()]));
    const g = await ctx.ask(w, { default: 6 });
    ctx.say(g === 6 ? 'Six: 5 diagonals from one vertex make 6 triangles, two fewer than the 8 sides.'
      : 'Six: from one vertex an octagon has 5 diagonals, and they make 6 triangles, two fewer than its 8 sides.', 'An octagon’s triangles.');
    await ctx.play(w.reveal(6));
    await ctx.play(LaggedStart(P8.dg.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    for (let k = 0; k < P8.tr.length; k++) {
      count2.setContent(`${k + 1} triangle${k ? 's' : ''}`);
      await ctx.play(FadeIn(P8.tr[k], { runTime: 0.45 }));
      if (k === 0) await ctx.play(Write(count2, { runTime: 0.3 }));
    }
    count2.setContent('5 diagonals, 6 triangles');
  });

  // ================================================================== 12 perimeter
  const HEXP = HEXV.map((p) => [p[0], p[1] + 2.7]);
  beat('perimeter', {
    learn: 'Trace a polygon all the way round. The distance you travel is its perimeter: the sum of its sides. A square of side a: 4a.',
    teach: 'A trip around the hexagon.',
    ask: 'What is the perimeter of a square with side a?',
    answer: 'a + a + a + a = 4a.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const narrow = ctx.narrow;
    const lens = POLY.sidesOf(HEXP).map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    // where each side lies when laid flat: one gold bar (wide) or two rows of three sides (narrow)
    const total = lens.reduce((a, b) => a + b, 0);
    const slots = [];
    if (!narrow) { let x = -total / 2; lens.forEach((L) => { slots.push([[x, -2.3], [x + L, -2.3]]); x += L; }); }
    else { for (const rowSet of [[0, 1, 2], [3, 4, 5]]) { const rowLen = rowSet.reduce((s, k) => s + lens[k], 0); let x = -rowLen / 2; rowSet.forEach((k) => { const y = rowSet[0] === 0 ? -3.0 : -4.6; slots[k] = [[x, y], [x + lens[k], y]]; x += lens[k]; }); } }
    const box = narrow ? { x0: -7.0, x1: 7.0, y0: -5.3, y1: 6.2, topPx: 24, botPx: 40 } : { x0: -13.8, x1: 12.4, y0: -4.0, y1: 6.2, topPx: 6, botPx: 64 };
    S.perBox = box;
    camNow(ctx, box);
    const hex = closed(HEXP, { width: 2.5 }), hd = HEXP.map((p) => dot(p, 4));
    const labs = HEXP.map((p, k) => tag(ctx, p, `\\mathit{${HNAMES[k]}}`, cen(HEXP), 20));
    await ctx.play(AnimGroup([Create(hex, { runTime: 1.2 }), FadeIn(hd, { runTime: 1 }), Write(labs, { runTime: 0.8 })]));
    const pen = new Dot(HEXP[0], { r: 7, style: { fill: K.perim, stroke: 'none' }, z: 30 });
    const rho = new Label('\\rho', narrow ? { at: slots[0][0], dx: 4 * ctx.uiScale, dy: -26 * ctx.uiScale, size: 28, color: K.perim, z: 25 } : { at: slots[0][0], dx: -30 * ctx.uiScale, size: 34, color: K.perim, z: 25 });
    S.pen = [pen, rho];
    const bars = [];
    for (let k = 0; k < 6; k++) {
      const p = HEXP[k], q = HEXP[(k + 1) % 6];
      const over = Line(p, q, { stroke: K.perim, width: 4, z: 12 });
      await ctx.play(AnimGroup([MoveAlong(pen, [p, q], { runTime: 0.9 }), Create(over, { runTime: 0.9 })]));
      await ctx.play(Transform(over, { pts: slots[k], width: 7 }, { runTime: 0.9 }));
      bars.push(over);
      if (k === 0) await ctx.play(Write(rho, { runTime: 0.6 }));
    }
    S.bars = bars;
    await ctx.wait(0.8);
    // a square of side a
    await ctx.play(FadeOut([hex, ...hd, ...labs, pen, ...bars, rho], { runTime: 0.7 }));
    const a = narrow ? 3 : 3.6, sq = [[-a / 2, 2.5 + a], [a / 2, 2.5 + a], [a / 2, 2.5], [-a / 2, 2.5]];
    const sqM = closed(sq, { width: 2.5 }), sd = sq.map((p) => dot(p, 4));
    const aLabs = POLY.sidesOf(sq).map(([p, q]) => { const m = mid(p, q), c = [0, 2.5 + a / 2]; return tag(ctx, m, '\\mathit{a}', c, 17, { color: K.text }); });
    await ctx.play(AnimGroup([Create(sqM, { runTime: 1.2 }), FadeIn(sd, { runTime: 0.8 }), Write(aLabs, { runTime: 0.6 })]));
    const sqSides = POLY.sidesOf(sq), sbars = [];
    const rowY = narrow ? -3.0 : -2.3;
    for (let k = 0; k < 4; k++) {
      const [p, q] = sqSides[k];
      const over = Line(p, q, { stroke: K.perim, width: 4, z: 12 });
      await ctx.play(Create(over, { runTime: 0.5 }));
      await ctx.play(Transform(over, { pts: [[-2 * a + a * k, rowY], [-a + a * k, rowY]], width: 7 }, { runTime: 0.7 }));
      sbars.push(over);
    }
    const rho2 = new Label('\\rho', narrow ? { at: [-2 * a, rowY], dx: 4 * ctx.uiScale, dy: -26 * ctx.uiScale, size: 28, color: K.perim, z: 25 } : { at: [-2 * a, rowY], dx: -30 * ctx.uiScale, size: 34, color: K.perim, z: 25 });
    const f = new Label(`\\textcolor{${K.perim}}{\\rho}=a+a+a+a=\\textcolor{${K.perim}}{4a}`, { at: [0, narrow ? -4.6 : -3.6], size: narrow ? 20 : 26, z: 25 });
    S.sq = [sqM, ...sd, ...aLabs, ...sbars, rho2, f];
    await ctx.play(AnimGroup([Write(rho2, { runTime: 0.6 }), Write(f, { runTime: 1.4 })]));
  });

  // ================================================================== 13 your-turn
  // a convex polygon with many sides: nine vertices on a circle, the right side left as "..." for "and so on"
  const YT_ANGLES = [60, 90, 120, 150, 180, 210, 240, 270, 300];
  const YT_R = 3.3;
  const ytPts = YT_ANGLES.map((a) => [YT_R * Math.cos(a * Math.PI / 180), YT_R * Math.sin(a * Math.PI / 180)]);
  beat('your-turn', {
    learn: 'Your turn. A convex polygon has n sides. How many diagonals can you draw from one vertex? Tap your answer.',
    teach: 'Your turn: diagonals from one vertex?',
    ask: 'How many diagonals from one vertex of a convex n-gon? How many triangles do they form?',
    answer: 'n − 3 diagonals, forming n − 2 triangles.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const w = (S.opts = options(ctx, [{ id: 'n1', text: 'n-1', tex: true }, { id: 'n2', text: 'n-2', tex: true }, { id: 'n3', text: 'n-3', tex: true }], { markWrong: true, layout: 'row' }));
    camNow(ctx, { x0: -4.6, x1: 4.9, y0: -3.8, y1: 3.8, topPx: 30, botPx: 8, ins: w.inset() });
    const body = Poly(ytPts, { stroke: K.text, width: 2.5, z: 8 });
    const ds = ytPts.map((p) => dot(p, 4.5));
    const dashArc = Poly([-60, -45, -30, -15, 0, 15, 30, 45, 60].map((a) => [YT_R * Math.cos(a * Math.PI / 180), YT_R * Math.sin(a * Math.PI / 180)]), { stroke: K.text, width: 3, dash: '0.1 9', z: 8 });
    const dots3 = [dashArc];
    const nlab = new Label('n\\text{ sides}', { at: [0, 0], size: narrow ? 22 : 26, color: K.text, z: 25 });
    const V = ytPts[4], vdot = new Dot(V, { r: 11, style: { fill: 'none', stroke: K.text, width: 2 }, z: 20 });
    const vlab = new Label('\\mathit{V}', { at: V, dx: -22 * ui, size: narrow ? 20 : 22, color: K.text, z: 25 });
    S.yt = [body, ...ds, ...dots3, nlab, vdot, vlab];
    await ctx.play(AnimGroup([Create(body, { runTime: 1.4 }), LaggedStart(ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.08 }), LaggedStart(dots3.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.2 }), Write(nlab, { runTime: 0.8 }), Create(vdot, { runTime: 0.6 }), Write(vlab, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n3' });
    ctx.say(g === 'n3' ? 'n − 3. Of the n vertices, one is V itself and two are its neighbors, joined to V by sides.'
      : g === 'n1' ? 'There are n − 1 other vertices, but the two next door are joined by sides, not diagonals: n − 3.'
        : 'n − 2 is the number of triangles. Diagonals skip V and its two neighbors: n − 3.', 'Diagonals from one vertex.');
    await ctx.play(w.reveal('n3'));
    // a line from V to every other vertex: neighbors turn white (sides), the rest teal
    const others = ytPts.map((p, k) => ({ p, k })).filter((o) => o.k !== 4);
    const lines = others.map((o) => Line(V, o.p, { stroke: K.muted, width: 2, z: 7 }));
    await ctx.play(LaggedStart(lines.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
    const turn = others.map((o, i) => (o.k === 3 || o.k === 5 ? Transform(lines[i], { stroke: K.text, width: 3 }, { runTime: 0.7 }) : Transform(lines[i], { stroke: K.diag, width: 2.8 }, { runTime: 0.7 })));
    turn.push(Transform(vdot, { stroke: K.muted }, { runTime: 0.7 }));
    await ctx.play(AnimGroup(turn));
    const cnt = T('', [centerX(ctx), ctx.insets.top + 14 * ui], { size: narrow ? 20 : 24 });
    cnt.setContent('n − 3 diagonals');
    S.ytLines = [...lines, cnt];
    await ctx.play(Write(cnt, { runTime: 0.9 }));
  });

  // ================================================================== 14 resolve
  beat('resolve', {
    learn: 'Back to the rabbit-duck. It’s a polygon: a 33-gon, with 33 vertices and 33 sides. And it’s concave, caved in at the mouth.',
    teach: 'The rabbit-duck, named.',
    ask: 'Name the rabbit-duck figure as precisely as you can.',
    answer: 'A concave 33-gon.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const extra = narrow ? 0 : Math.ceil(190 * ui);
    const topRows = narrow ? Math.ceil(70 * ui) : 0;
    camNow(ctx, rdSpec({ ins: { right: extra, top: topRows } }));
    figure(ctx);
    await ctx.play(AnimGroup([LaggedStart(S.dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.02 }), LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.03 }), FadeIn(S.eye, { runTime: 0.8 })]));
    const sz = narrow ? 18 : 24;
    const colX = ctx.size.w - ctx.insets.right - extra / 2, cy = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2 - 30 * ui;
    const rows = narrow
      ? [T('33-gon', [centerX(ctx), ctx.insets.top + 10 * ui], { size: sz }), T('33 vertices · 33 sides', [centerX(ctx), ctx.insets.top + 10 * ui + 28 * ui], { size: sz - 2 })]
      : [T('33-gon', [colX, cy - 36 * ui], { size: sz + 4 }), T('33 vertices', [colX, cy + 4 * ui], { size: sz - 3 }), T('33 sides', [colX, cy + 36 * ui], { size: sz - 3 })];
    S.names2 = rows;
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
    // one side line extends and cuts through the figure
    const p = RD[6], q = RD[7], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
    const cut = Line([p[0] - u[0] * 9, p[1] - u[1] * 9], [q[0] + u[0] * 4, q[1] + u[1] * 4], { stroke: K.muted, width: 2, dash: '6 5', z: 5 });
    S.cut = cut;
    await ctx.wait(0.4);
    await ctx.play(Create(cut, { runTime: 1.6 }));
    const conc = narrow ? T('concave', [centerX(ctx), ctx.insets.top + 10 * ui + 56 * ui], { size: sz }) : T('concave', [colX, cy + 76 * ui], { size: sz });
    S.names2.push(conc);
    await ctx.play(Write(conc, { runTime: 0.8 }));
  });

  // ================================================================== 15 teaser
  beat('teaser', {
    learn: 'Next: a laser beam from Earth to a mirror on the Moon is a segment. Turn it a hair, and it misses and goes on forever.',
    teach: 'Next: Chapter 3, Rays and Angles.',
    ask: 'How is the missed beam different from a segment?',
    answer: 'It has only one endpoint and goes on forever in one direction: a ray. Chapter 3 begins there.',
  }, async (ctx) => {
    await keepOnly(ctx);
    ctx.say();
    const narrow = ctx.narrow;
    const E_ = narrow ? [-3.4, -1.2] : [-7.4, -1.0], eR = narrow ? 1.9 : 2.6;
    const M_ = narrow ? [4.2, -0.2] : [6.6, -0.2], mR = narrow ? 0.9 : 1.1;
    const box = narrow ? { x0: -5.6, x1: 5.4, y0: -3.6, y1: 3.4 } : { x0: -10.4, x1: 10.2, y0: -3.8, y1: 3.8 };
    camNow(ctx, Object.assign({ topPx: 6, botPx: 6 }, box));
    const earth = FIG.earth(E_, eR), moon = FIG.moon(M_, mR);
    // the dish sits on the Earth's rim facing the Moon; the beam leaves its tip
    const aim = Math.atan2(M_[1] - E_[1], M_[0] - E_[0]);
    const rim = [E_[0] + eR * Math.cos(aim + 0.12), E_[1] + eR * Math.sin(aim + 0.12)];
    const dish = FIG.dish(rim, aim * 180 / Math.PI + 4, narrow ? 0.6 : 0.8);
    const mirrorAt = [M_[0] - mR - 0.02, M_[1] + 0.0];
    const mir = FIG.mirror(mirrorAt, narrow ? 0.34 : 0.45);
    S.tel = [...earth.mobs, ...moon.mobs, ...dish.mobs, mir];
    await ctx.play(LaggedStart([AnimGroup(earth.mobs.map((m) => Create(m, { runTime: 1.2 }))), AnimGroup(moon.mobs.map((m) => Create(m, { runTime: 1 }))), AnimGroup([...dish.mobs, mir].map((m) => Create(m, { runTime: 0.8 })))], { lagRatio: 0.4 }));
    const tip = dish.tip;
    const beam = Line(tip, mirrorAt, { stroke: K.text, width: 2, z: 10 });
    S.beam = beam;
    await ctx.play(Create(beam, { runTime: 1.4 }));
    await ctx.play(ShowPassingFlash(Line(mirrorAt, tip), { runTime: 1.1, width: 0.25, color: K.text, strokeWidth: 4 }));
    // turned a hair, it misses the Moon and runs off the edge
    const ang = narrow ? 14 : 11, a2 = (aim * 180 / Math.PI + ang) * Math.PI / 180;
    const far = [tip[0] + Math.cos(a2) * 40, tip[1] + Math.sin(a2) * 40];
    const edgeX = box.x1 - (narrow ? 0.5 : 0.6);
    const t = (edgeX - tip[0]) / Math.cos(a2), end = [edgeX, tip[1] + Math.sin(a2) * t];
    void far;
    const head = W.chevron(end, [Math.cos(a2), Math.sin(a2)], { stroke: K.text, width: 2.5, z: 10 });
    S.head = head;
    await ctx.play(Transform(beam, { pts: [tip, end] }, { runTime: 2.2 }));
    await ctx.play(FadeIn(head, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Polygons', beats };
})(window);
