// "Polygons": the opening quote, then 33 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (dots) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Written for a first-time learner: every object is on screen before it is named or asked about, one idea per beat,
// and every new word (side, vertex, diagonal, convex, perimeter, rho) is defined where it first appears.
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
  // the quote file writes "fl." (flourished); a first-time reader knows "about", so the lesson says that
  if (root.LESSON_QUOTE) root.LESSON_QUOTE = Object.assign({}, root.LESSON_QUOTE, { who: 'Euclid (about 300 BC)' });
  const quoteBeat = root.Q.beat();
  // the "-lateral" words are explained right under the quote
  quoteBeat.guide.learn = 'Euclid names figures by their sides: “tri-” is three, “quadri-” four, “multi-” many, and “lateral” means sides.';
  beats.push(quoteBeat); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const dot = (p, r = 3.5, color = K.text, z = 15) => new Dot(p, { r, style: { fill: color, stroke: 'none' }, z });
  const side = (p, q, o = {}) => Line(p, q, Object.assign({ stroke: K.text, width: 2, z: 8 }, o));
  const closed = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 8, closed: true }, o));
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const cen = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const toward = (a, b, g) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / d * g, a[1] + (b[1] - a[1]) / d * g]; };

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
  // a white overlay on one side that draws on and fades: "this piece"
  const glow = (p, q, w = 5) => side(p, q, { width: w, z: 11 });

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
    learn: 'Watch: 33 points get joined one after another, the last back to the first. The little circle is just an eye, not a point.',
    teach: '33 points joined one after another.',
    ask: 'What animal do you see?',
    answer: 'Some see a rabbit, some a duck. Both are right.',
  }, async (ctx) => {
    reset();
    ctx.say();
    await keepOnly(ctx, [], 0.01);
    camNow(ctx, rdSpec());
    figure(ctx);
    await ctx.play(LaggedStart(S.dots.map((d) => FadeIn(d, { runTime: 0.35 })), { lagRatio: 0.07 }));
    await ctx.wait(0.3);
    for (let k = 0; k < S.sides.length; k++) await ctx.play(Create(S.sides[k], { runTime: Math.max(0.06, 0.5 * Math.pow(0.85, k)) }));
    await ctx.play(FadeIn(S.eye, { runTime: 0.6 }));
  });

  // ================================================================== 3 rabbit-or-duck
  beat('rabbit-or-duck', {
    learn: 'What animal is it? Tap “A rabbit” or “A duck” in the boxes below, then tap › to check.',
    teach: 'Tap “A rabbit” or “A duck”, then tap ›.',
    ask: 'Can the same figure be both?',
    answer: 'Yes: the long shapes on the left are the duck’s bill or the rabbit’s ears.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'rabbit', text: 'A rabbit' }, { id: 'duck', text: 'A duck' }], { layout: 'row' }));
    await ctx.play(AnimGroup([cam(ctx, rdSpec({ ins: w.inset() }), { runTime: 1 }), w.show()]));
    const g = await ctx.ask(w, { default: 'rabbit' });
    ctx.say('Either answer is right: it’s both. On the left: a duck’s bill, or a rabbit’s ears. Same 33 points, one figure.', 'A rabbit and a duck.');
    await ctx.play(w.reveal(g)); // both are right
    const lobes = Poly(RD.slice(12, 29), { stroke: K.text, width: 3 });
    const top = [-6.4, 3.9], beside = [6.0, -4.6];
    const w1 = [word(ctx, 'bill', top, { dy: -20 * ctx.uiScale }), word(ctx, 'duck', beside, { dy: 24 * ctx.uiScale })];
    const w2 = [word(ctx, 'ears', top, { dy: -20 * ctx.uiScale }), word(ctx, 'rabbit', beside, { dy: 24 * ctx.uiScale })];
    S.words = w1;
    await ctx.play(ShowPassingFlash(lobes, { runTime: 1.6, width: 0.3, color: K.text }), Write(w1, { runTime: 0.9 }));
    await ctx.wait(1.0);
    await ctx.play(FadeOut(w1, { runTime: 0.5 }));
    S.words = w2;
    await ctx.play(AnimGroup([ShowPassingFlash(lobes, { runTime: 1.6, width: 0.3, color: K.text }), Write(w2, { runTime: 0.9 })]));
  });

  // ================================================================== 4 side: one straight piece, named
  beat('side', {
    learn: 'Each straight piece, from one point to the next, is a line segment, as in the last lesson. Here we call each one a *side*.',
    teach: 'Each straight piece is a side.',
    ask: 'What is a side of this figure?',
    answer: 'One of the straight segments that join a point to the next; the last one joins point 33 back to point 1.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx, S.fig);
    await ctx.play(cam(ctx, rdSpec(), { runTime: 0.8 }));
    const p = RD[0], q = RD[1];
    const hi = glow(p, q);
    const lab = word(ctx, 'side', q, { align: 'left', dx: 12 * ctx.uiScale });
    S.sideDemo = [hi, lab];
    await ctx.play(Create(hi, { runTime: 0.8 }));
    await ctx.play(Write(lab, { runTime: 0.6 }));
    // the next few sides light up in turn: each one runs from a point to the next
    for (let k = 1; k < 4; k++) await ctx.play(ShowPassingFlash(S.sides[k], { runTime: 0.5, width: 0.9, color: K.text, strokeWidth: 5 }));
  });

  // ================================================================== 5 sides
  beat('sides', {
    learn: 'How many sides? Hint: each side starts at a point. Slide the gray marker along the scale below, then tap › to check.',
    teach: 'Slide the gray marker, then tap ›.',
    ask: 'How many sides? How can you know without counting them?',
    answer: '33, one for each point: each point begins one side, and the last closes back to point 1.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx, S.fig);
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

  // ================================================================== 6-9 triangle, quadrilateral, polygon, vertices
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
  const polyParts = (ctx, pts) => {
    const c = cen(pts);
    const dots = pts.map((p) => dot(p, 4.5)), labs = pts.map((p, k) => tag(ctx, p, `P_{${k + 1}}`, c, 20));
    const sides = pts.map((p, k) => side(p, pts[(k + 1) % pts.length], { width: 2.5 }));
    return { dots, labs, sides, c };
  };
  async function drawParts(ctx, A) {
    await ctx.play(LaggedStart(A.dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(A.labs[k], { runTime: 0.5 })])), { lagRatio: 0.35 }));
    await ctx.play(LaggedStart(A.sides.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
  }

  beat('triangle', {
    learn: 'Fewest points: 3 (two make only a segment). Call them $P_1$, $P_2$, $P_3$: the small number counts them. Join in order: a *triangle*.',
    teach: 'Three points make a triangle.',
    ask: 'How many sides does a triangle have, and why?',
    answer: 'Three: one from each point to the next, and the last one back to the first.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = polyLayout(ctx));
    const gone = ctx.scene.mobs.filter((m) => !S.fig.includes(m));
    S.opts = null;
    // the figure shrinks to a corner
    const small = (p) => [L.mini[0] + L.k * (p[0] - RD_C[0]), L.mini[1] + L.k * (p[1] - RD_C[1])];
    S.miniPts = RD.map(small);
    const moves = [
      ...S.dots.map((d, k) => Transform(d, { p: small(RD[k]), r: 1.6 }, { runTime: 1.2 })),
      ...S.sides.map((s, k) => Transform(s, { pts: [small(RD[k]), small(RD[(k + 1) % RD.length])], width: 1.4 }, { runTime: 1.2 })),
      Transform(S.eye, { p: small(POLY.EYE), r: 2 }, { runTime: 1.2 }),
    ];
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), cam(ctx, L.box, { runTime: 1.2 }), ...moves]));
    const A = (S.tri = polyParts(ctx, L.tri));
    await drawParts(ctx, A);
    S.triName = word(ctx, 'triangle', [A.c[0], Math.min(...L.tri.map((p) => p[1]))], { dy: 30 * ctx.uiScale });
    await ctx.play(Write(S.triName, { runTime: 0.7 }));
  });

  beat('quad', {
    learn: 'Four points, $P_1$ to $P_4$, joined the same way make a *quadrilateral*: “quadri-” means four, and “lateral” means sides.',
    teach: 'Four points make a quadrilateral.',
    ask: 'How many sides does a quadrilateral have?',
    answer: 'Four: one from each of its four points to the next, the last back to the first.',
  }, async (ctx) => {
    ctx.say();
    const L = S.L;
    const B = (S.quad = polyParts(ctx, L.quad));
    await drawParts(ctx, B);
    S.quadName = word(ctx, 'quadrilateral', [B.c[0], Math.min(...L.quad.map((p) => p[1]))], { dy: 30 * ctx.uiScale });
    await ctx.play(Write(S.quadName, { runTime: 0.9 }));
  });

  beat('polygon', {
    learn: 'Do this with any number of points, 3 or more, and you get a *polygon* (“poly-” means many). We write $n$ for that number.',
    teach: 'Any number of points: a polygon.',
    ask: 'What do the triangle, the quadrilateral and the rabbit-duck have in common?',
    answer: 'Each is a polygon: points joined in order, the last back to the first. The rabbit-duck has n = 33.',
  }, async (ctx) => {
    ctx.say();
    const L = S.L;
    const wp = word(ctx, 'polygon', L.poly, { size: ctx.narrow ? 22 : 28 });
    S.wp = [wp];
    await ctx.play(Write(wp, { runTime: 0.9 }));
    // all three are polygons: their outlines flash in turn
    const flash = (sides) => AnimGroup(sides.map((s) => ShowPassingFlash(s, { runTime: 0.9, width: 0.6, color: K.text, strokeWidth: 5 })));
    await ctx.play(LaggedStart([flash(S.tri.sides), flash(S.quad.sides), flash(S.sides)], { lagRatio: 0.6 }));
  });

  beat('vertices', {
    learn: 'The points of a polygon are its *vertices* (one *vertex*, two or more vertices). The segments that join them are its *sides*.',
    teach: 'Points: vertices. Segments: sides.',
    ask: 'What are the points called, and what are the segments?',
    answer: 'The points are its vertices; the segments are its sides.',
  }, async (ctx) => {
    ctx.say();
    const L = S.L, quad = L.quad;
    // "vertices" by a dot, "sides" by a side
    const wv = word(ctx, 'a vertex', L.verts), ws = word(ctx, 'a side', L.sides);
    const sideAt = ctx.narrow ? mid(quad[3], quad[0]) : mid(quad[0], quad[1]);
    const lv = Line(toward(L.verts, quad[L.vi], 0.9), toward(quad[L.vi], L.verts, 0.35), { stroke: K.muted, width: 1.2, z: 6 }), ls = Line(toward(L.sides, sideAt, 0.9), sideAt, { stroke: K.muted, width: 1.2, z: 6 });
    S.wp.push(wv, ws, lv, ls);
    await ctx.play(AnimGroup([Write(wv, { runTime: 0.7 }), Create(lv, { runTime: 0.7 })]));
    await ctx.play(Indicate([...S.tri.dots, ...S.quad.dots], { scale: 1.7, runTime: 0.8 }));
    await ctx.play(AnimGroup([Write(ws, { runTime: 0.7 }), Create(ls, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([...S.tri.sides, ...S.quad.sides].map((s) => ShowPassingFlash(s, { runTime: 0.9, width: 0.6, color: K.text, strokeWidth: 5 }))));
  });

  // ================================================================== 10-13 four points: letters, a name, the same loop, how many
  const FP = POLY.FOUR, FP_C = [0, 0.75];
  const fpLabelDir = { M: [-1, -1], O: [1, -1], N: [0, 1], K: [0.8, 0.7] };
  const FPBOX = { x0: -5.4, x1: 5.4, y0: -3.6, y1: 4.8, topPx: 18, botPx: 44 };
  beat('four-letters', {
    learn: 'Four points: $M$, $O$, $N$, and $K$, which sits inside the faint triangle with corners $M$, $O$, $N$.',
    teach: 'Four points; K is inside triangle MON.',
    ask: 'Where is the point K?',
    answer: 'Inside the triangle whose corners are M, O and N.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    camNow(ctx, FPBOX);
    const dots = {}, labs = {};
    for (const k of Object.keys(FP)) {
      dots[k] = dot(FP[k], 5);
      const d = fpLabelDir[k];
      labs[k] = new Label(`\\mathit{${k}}`, { at: FP[k], dx: d[0] * 20 * ctx.uiScale, dy: -d[1] * 20 * ctx.uiScale, size: ctx.narrow ? 18 : 20, color: K.text, z: 25 });
    }
    S.fpLab = labs;
    const tri = closed([FP.M, FP.O, FP.N], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    S.fpTri = tri;
    S.fp = [...Object.values(dots), ...Object.values(labs), tri];
    await ctx.play(LaggedStart(Object.keys(FP).map((k) => AnimGroup([FadeIn(dots[k], { runTime: 0.5 }), Write(labs[k], { runTime: 0.5 })])), { lagRatio: 0.3 }));
    await ctx.play(Create(tri, { runTime: 1.2 }));
  });

  // the sides of a quadrilateral named by its letters, as glowing overlays that trace it one after another
  const fpPts = (name) => [...name].map((ch) => FP[ch]);
  async function traceName(ctx, name, o = {}) {
    const pts = fpPts(name), overs = [];
    for (let k = 0; k < 4; k++) {
      const g = glow(pts[k], pts[(k + 1) % 4], 5);
      overs.push(g);
      await ctx.play(AnimGroup([Indicate(S.fpLab[name[k]], { scale: 1.6, runTime: o.t || 0.6 }), Create(g, { runTime: o.t || 0.6 })]));
    }
    return overs;
  }
  beat('monk', {
    learn: 'A polygon is named by its vertices in order around it. $MONK$ means $M$ to $O$ to $N$ to $K$, then back to $M$.',
    teach: 'Named by its vertices, in order.',
    ask: 'What path does the name MONK describe?',
    answer: 'M to O to N to K, and back to M. The name tells the order in which the vertices are joined.',
  }, async (ctx) => {
    ctx.say();
    const quad = (S.fpQuad = closed(fpPts('MONK'), { width: 2.5 }));
    const overs = await traceName(ctx, 'MONK');
    await ctx.play(AnimGroup([Create(quad, { runTime: 0.4 }), FadeOut(overs, { runTime: 0.8 })]));
    S.fp.push(quad);
  });

  beat('same-loop', {
    learn: 'Start at any letter, or go the other way around: $ONKM$ and $KNOM$ trace the very same loop, so they are the same polygon.',
    teach: 'Any start, either way: the same polygon.',
    ask: 'Is ONKM the same polygon as MONK?',
    answer: 'Yes: it is the same loop of sides, only started at O. Going backwards (KNOM) also gives the same loop.',
  }, async (ctx) => {
    ctx.say();
    const eq = word(ctx, 'MONK = ONKM = KNOM', [0, -3.5], { dy: 26 * ctx.uiScale, size: ctx.narrow ? 17 : 21 });
    S.fpEq = eq;
    S.fp.push(eq);
    await ctx.play(Write(eq, { runTime: 0.9 }));
    for (const name of ['ONKM', 'KNOM']) {
      const overs = await traceName(ctx, name, { t: 0.4 });
      await ctx.play(FadeOut(overs, { runTime: 0.5 }));
    }
  });

  beat('four-points', {
    learn: 'How many different quadrilaterals can these four points make? Tap 1, 2, 3 or 4 below, then tap › to check.',
    teach: 'Tap 1, 2, 3 or 4, then tap ›.',
    ask: 'How many different polygons can these four points make?',
    answer: 'Three: going around, K can come between M and O, between O and N, or between N and M.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'q1', text: '1' }, { id: 'q2', text: '2' }, { id: 'q3', text: '3' }, { id: 'q4', text: '4' }], { layout: 'row' }));
    await ctx.play(AnimGroup([cam(ctx, Object.assign({ ins: w.inset() }, FPBOX), { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'q3' });
    ctx.say(g === 'q3' ? 'Three. Going around, K can come between M and O, between O and N, or between N and M: three different loops.'
      : 'Three: going around, K can come between M and O, between O and N, or between N and M. Each gives a different quadrilateral.', 'Three quadrilaterals.');
    await ctx.play(w.reveal('q3'));
    // three small copies: side by side, or one above the other on a phone
    const narrow = ctx.narrow;
    const s = narrow ? 0.62 : 0.56, gapX = 6.3, gapY = 6.5;
    const copy = (name, c) => {
      const at = (ch) => [c[0] + s * (FP[ch][0] - FP_C[0]), c[1] + s * (FP[ch][1] - FP_C[1])];
      const pts = POLY.quad(name).map((p) => [c[0] + s * (p[0] - FP_C[0]), c[1] + s * (p[1] - FP_C[1])]);
      const poly = closed(pts, { width: 2.5 });
      const ds = [...'MONK'].map((ch) => dot(at(ch), 3.8));
      const ls = [...'MONK'].map((ch) => new Label(`\\mathit{${ch}}`, { at: at(ch), dx: fpLabelDir[ch][0] * 15 * ctx.uiScale, dy: -fpLabelDir[ch][1] * 15 * ctx.uiScale, size: narrow ? 14 : 16, color: K.text, z: 25 }));
      const nm = word(ctx, name, [c[0], c[1] + s * (-2.5 - FP_C[1])], { dy: 26 * ctx.uiScale, size: narrow ? 15 : 18 });
      return { name, pts, poly, ds, ls, nm };
    };
    const cps = (S.cps = POLY.QUADS.map((n, k) => copy(n, narrow ? [0, (1 - k) * gapY] : [(k - 1) * gapX, 0])));
    S.copies = cps.flatMap((c) => [c.poly, ...c.ds, ...c.ls, c.nm]);
    const lo = s * (-2.5 - FP_C[1]), hi = s * (4 - FP_C[1]);
    S.cpBox = narrow ? { x0: -3.6, x1: 3.6, y0: -gapY + lo, y1: gapY + hi, topPx: 12, botPx: 46 }
      : { x0: -gapX - 2.7, x1: gapX + 2.7, y0: lo, y1: hi, topPx: 12, botPx: 34 };
    await ctx.play(AnimGroup([FadeOut(S.fp, { runTime: 0.7 }), cam(ctx, Object.assign({ ins: w.inset() }, S.cpBox), { runTime: 1.1 })]));
    await ctx.play(LaggedStart(cps.map((c) => AnimGroup([Create(c.poly, { runTime: 1 }), LaggedStart(c.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Write(c.ls, { runTime: 0.5 }), Write(c.nm, { runTime: 0.6 })])), { lagRatio: 0.55 }));
  });

  // ================================================================== 12-14 a pentagon, a star, and the rest of the rule
  function ringLayout(ctx) {
    const narrow = ctx.narrow;
    const cl = narrow ? [0, 4.9] : [-5.0, 0.2], cr = narrow ? [0, -3.9] : [5.0, 0.2], r = narrow ? 2.9 : 3.5;
    const spec = narrow ? { x0: -4.2, x1: 4.2, y0: cr[1] - r, y1: cl[1] + r + 0.3, topPx: 14, botPx: 40 } : { x0: cl[0] - r - 0.9, x1: cr[0] + r + 0.9, y0: -r - 0.2, y1: r + 0.3, topPx: 14, botPx: 52 };
    return { cl, cr, r, spec, ringL: POLY.regular(5, r, cl), ringR: POLY.regular(5, r, cr) };
  }
  beat('ring', {
    learn: 'Five points in a ring, numbered 1 to 5. Join 1 to 2, 2 to 3, and so on, then 5 back to 1: a five-sided polygon, a *pentagon*.',
    teach: 'Five points joined around: a pentagon.',
    ask: 'Why is this figure a polygon?',
    answer: 'Its five points are joined in the order 1, 2, 3, 4, 5, each to the next, and the last back to the first.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const R = (S.ring = ringLayout(ctx)), ui = ctx.uiScale;
    camNow(ctx, R.spec);
    const ptsL = R.ringL.map((p) => dot(p, 5)), numsL = R.ringL.map((p, k) => tag(ctx, p, String(k + 1), R.cl, 20, { color: K.muted }));
    await ctx.play(LaggedStart(ptsL.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(numsL[k], { runTime: 0.4 })])), { lagRatio: 0.25 }));
    const pent = R.ringL.map((p, k) => side(p, R.ringL[(k + 1) % 5], { width: 2.5 }));
    await ctx.play(LaggedStart(pent.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.6 }));
    const nameL = word(ctx, 'pentagon', [R.cl[0], R.cl[1] - R.r], { dy: (ctx.narrow ? 32 : 38) * ui });
    Object.assign(R, { ptsL, pent });
    await ctx.play(Write(nameL, { runTime: 0.7 }));
  });

  beat('confess', {
    learn: 'I have to confess: that wasn’t the whole rule. The same five points, joined as 1, 3, 5, 2, 4, make a star.',
    teach: 'The same five points, joined as a star.',
    ask: 'Where do the star’s sides meet?',
    answer: 'At the five points, but also at five crossings in the middle of its sides, where no point was placed.',
  }, async (ctx) => {
    ctx.say();
    const R = S.ring;
    const ptsR = R.ringR.map((p) => dot(p, 5)), numsR = R.ringR.map((p, k) => tag(ctx, p, String(k + 1), R.cr, 20, { color: K.muted }));
    await ctx.play(LaggedStart(ptsR.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(numsR[k], { runTime: 0.4 })])), { lagRatio: 0.25 }));
    const order = POLY.STAR_ORDER.map((i) => R.ringR[i]);
    const star = order.map((p, k) => side(p, order[(k + 1) % 5], { width: 2.5 }));
    await ctx.play(LaggedStart(star.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
    // each crossing gets a gray ring and a question mark: the sides meet where no point was put
    const xs = POLY.crossings(order);
    const rings = xs.map((p) => new Dot(p, { r: 9, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 20 }));
    const qs = xs.map((p) => tag(ctx, p, '?', R.cr, 19, { color: K.muted, size: ctx.narrow ? 15 : 18 }));
    await ctx.play(LaggedStart(rings.map((m, k) => AnimGroup([Create(m, { runTime: 0.5 }), Write(qs[k], { runTime: 0.4 })])), { lagRatio: 0.2 }));
    Object.assign(R, { ptsR, xrings: rings });
  });

  beat('endpoints', {
    learn: 'Each gray ? is where two star sides cross, far from their ends. A polygon’s sides may meet only at their *endpoints*.',
    teach: 'Sides meet only at their endpoints.',
    ask: 'Why is the gray ? a problem for the star?',
    answer: 'There two sides cross at a point that is not an endpoint of either. In a polygon, sides meet only at their endpoints.',
  }, async (ctx) => {
    ctx.say();
    const R = S.ring;
    await ctx.play(Indicate(R.xrings, { scale: 1.5, runTime: 0.9 }));
  });

  beat('not-polygon', {
    learn: 'So the star is not a polygon. The pentagon is: its sides meet only at its five points, two sides at each.',
    teach: 'The star is not a polygon.',
    ask: 'Is the star a polygon? Is the pentagon?',
    answer: 'The star is not: its sides cross at points that are not endpoints. The pentagon is: its sides meet only at endpoints, two at each vertex.',
  }, async (ctx) => {
    ctx.say();
    const R = S.ring;
    // in the pentagon, two sides meet at each vertex and nowhere else
    await ctx.play(Indicate(R.ptsL, { scale: 1.8, runTime: 0.9 }));
    const nameR = word(ctx, 'not a polygon', [R.cr[0], R.cr[1] - R.r], { dy: (ctx.narrow ? 32 : 38) * ctx.uiScale, color: K.muted });
    await ctx.play(Write(nameR, { runTime: 0.8 }));
  });

  // ================================================================== 15-16 names
  const NAMED = [3, 4, 5, 6, 8, 10, 12];
  function namesGrid(ctx) {
    const ui = ctx.uiScale, narrow = ctx.narrow, i = ctx.insets;
    const cols = narrow ? 3 : 5, cells = NAMED.length + 1, rows = Math.ceil(cells / cols);
    const x0 = i.left + 8, y0 = i.top + 6, W_ = ctx.size.w - i.left - i.right - 16, H_ = ctx.size.h - i.top - i.bottom - 12;
    const cw = Math.min(W_ / cols, 200), ch = Math.min(H_ / rows, narrow ? 170 : 150);
    const gx = x0 + (W_ - cw * cols) / 2, gy = y0 + (H_ - ch * rows) / 2;
    const fs = narrow ? 14 / ui : 17, nl_ = narrow ? 2 : 1;
    const r = Math.max(14, Math.min(cw / 2 - 18, (ch - (12 + 22 * nl_) * ui) / 2 - 4, narrow ? 34 : 44));
    const hudPoly = (pts, c, o = {}) => closed(pts.map((p) => [c[0] + p[0], c[1] - p[1]]), Object.assign({ space: 'hud', width: 2, z: 20 }, o));
    const cell = (k) => { const col = k % cols, row = Math.floor(k / cols); return [gx + cw * (col + 0.5), gy + ch * row + (ch - (12 + 22 * nl_) * ui) / 2]; };
    const wr = (k, shape, num, name) => {
      const c = cell(k), y = c[1] + r + 22 * ui;
      if (!narrow || !name) return [hudPoly(shape, c), T(name ? (typeof num === 'string' ? `${num}: ${name}` : `${num} · ${name}`) : num, [c[0], y], { size: fs })];
      return [hudPoly(shape, c), T(String(num), [c[0], y], { size: fs }), T(name, [c[0], y + 20 * ui], { size: fs })];
    };
    return { ui, narrow, cw, r, fs, cell, wr };
  }
  beat('names', {
    learn: 'Polygons are named by their sides, in Greek: “penta-” five, “hexa-” six, “octa-” eight (octopus), “deca-” ten, “dodeca-” twelve.',
    teach: 'Names by number of sides.',
    ask: 'What is a polygon with 8 sides called?',
    answer: 'An octagon.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const G = namesGrid(ctx);
    const mobs = NAMED.map((n, k) => G.wr(k, POLY.regular(n, G.r, [0, 0], 90 + (n % 4 === 0 ? 180 / n : 0)), n, POLY.NAMES[n]));
    S.names = mobs.flat();
    await ctx.play(LaggedStart(mobs.map((m) => AnimGroup([Create(m[0], { runTime: 0.7 }), Write(m.slice(1), { runTime: 0.6 })])), { lagRatio: 0.4 }));
  });

  beat('ngon', {
    learn: 'The table skips 7, 9 and 11, so any count gets a short name: $n$ sides make an *n-gon*. This one has 7 sides: a 7‑gon.',
    teach: 'n sides: an n-gon.',
    ask: 'What is a polygon with 7 sides called?',
    answer: 'A 7-gon (it also has a Greek name, heptagon).',
  }, async (ctx) => {
    ctx.say();
    const G = namesGrid(ctx);
    const m = G.wr(NAMED.length, POLY.regular(7, G.r, [0, 0], 90), 'n sides', 'n-gon');
    S.names.push(...m);
    await ctx.play(AnimGroup([Create(m[0], { runTime: 0.7 }), Write(m.slice(1), { runTime: 0.6 })]));
  });

  // ================================================================== 17-18 diagonals
  const HNAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
  const HSIDE = ['below', 'below', 'right', 'above', 'above', 'left'];
  const HEX_C = cen(HEXV);
  const neighbor = (a, b) => { const d = Math.abs(HNAMES.indexOf(a.toUpperCase()) - HNAMES.indexOf(b.toUpperCase())); return d === 1 || d === 5; };
  const hexCam = (ctx) => camNow(ctx, { x0: -5.2, x1: 5.2, y0: -3.2, y1: 3.4, topPx: 34, botPx: 34, ins: { top: Math.ceil(26 * ctx.uiScale) } });
  beat('diagonal', {
    learn: 'In hexagon $ABCDEF$, $A$ and $C$ aren’t next to each other. The segment joining them is a *diagonal*. $AB$ joins neighbors: a side.',
    teach: 'AC is a diagonal; AB is a side.',
    ask: 'What is the difference between a side and a diagonal?',
    answer: 'A side joins two vertices next to each other; a diagonal joins two vertices that are not next to each other.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    hexCam(ctx);
    const hex = (S.hexM = closed(HEXV, { width: 2.5 }));
    const hd = (S.hexDots = HEXV.map((p) => dot(p, 4.5)));
    const hl = (S.hexLabs = HEXV.map((p, k) => tag(ctx, p, `\\mathit{${HNAMES[k]}}`, HEX_C, 20)));
    await ctx.play(AnimGroup([Create(hex, { runTime: 1.4 }), LaggedStart(hd.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.15 }), Write(hl, { runTime: 0.8 })]));
    const [A, B, C] = HEXV;
    const ac = Line(A, C, { stroke: K.diag, width: 2.5, z: 9 });
    const wd = word(ctx, 'diagonal', mid(A, C), { dy: -18 * ctx.uiScale, size: ctx.narrow ? 16 : 19 });
    await ctx.play(Indicate([hd[0], hd[2]], { scale: 1.8, runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(ac, { runTime: 0.8 }), Write(wd, { runTime: 0.7 })]));
    const ab = glow(A, B, 5);
    const ws = word(ctx, 'side', mid(A, B), { dy: 22 * ctx.uiScale, size: ctx.narrow ? 16 : 19 });
    S.diagDemo = [ac, wd, ab, ws];
    await ctx.play(AnimGroup([Create(ab, { runTime: 0.7 }), Write(ws, { runTime: 0.6 })]));
  });

  beat('diagonals', {
    learn: 'Now draw every diagonal: tap a vertex dot, then another vertex dot that isn’t next to it. The counter at the top counts them.',
    teach: 'Tap two vertex dots for each diagonal.',
    ask: 'How many diagonals does a hexagon have?',
    answer: 'Nine: each vertex has three, and each diagonal is counted from both of its ends (6 × 3 ÷ 2).',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx, [S.hexM, S.hexDots, S.hexLabs]);
    const ui = ctx.uiScale, st = ctx.store;
    hexCam(ctx);
    const count = (S.dcount = T('diagonals 0 of 9', [centerX(ctx), ctx.insets.top + 14 * ui], { size: ctx.narrow ? 18 : 22 }));
    await ctx.play(Write(count, { runTime: 0.6 }));
    const pts = HNAMES.map((n, k) => ({ id: n.toLowerCase(), p: HEXV[k], label: `\\mathit{${n}}`, side: HSIDE[k] }));
    const w = (S.connect = W.connect(ctx.scene, pts, { draw: 'segment', color: K.diag, width: 2.5, drawDots: false, allow: (a, b) => (neighbor(a, b) ? 'That’s a side.' : true), need: 9 }));
    const left = (k) => 9 - k;
    const tell = (k, kind) => {
      count.setContent(`diagonals ${k} of 9`);
      try {
        if (k >= 9) ctx.say('Nine diagonals: every pair of vertices that aren’t neighbors is joined. Tap the › arrow to go on.', 'All nine. Continue.');
        else if (kind === 'refused') ctx.say('That’s a side, not a diagonal. Join two vertices that aren’t next to each other.', 'That’s a side.');
        else if (kind === 'repeat') ctx.say('You drew that one already. Join a pair you haven’t joined yet.', 'Try a new pair.');
        else if (k > 0) ctx.say(`${k} of 9 so far. Keep going: join more pairs that aren’t next to each other.`, `Draw ${left(k)} more.`);
      } catch (e) { /* the beat changed */ }
    };
    if (ctx.rebuilding) { w.setDraft(w.allPairs()); count.setContent('diagonals 9 of 9'); ctx.say('Nine diagonals: every pair of vertices that aren’t neighbors is joined. Tap the › arrow to go on.', 'All nine. Continue.'); w.lock(); return; }
    w.on((evt) => { if (evt && evt.kind) { st.joins = w.joins(); tell(w.count(), evt.kind); ctx.poke(); } });
    await ctx.explore({ done: () => w.count() === 9 });
    w.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 19-21 convex and concave
  function convexLayout(ctx) {
    const nar = ctx.narrow;
    const spec = nar ? { x0: -6.3, x1: 6.3, y0: -8.9, y1: 11.8, topPx: 24, botPx: 8 } : { x0: -11.5, x1: 11, y0: -4, y1: 4.6, topPx: 28, botPx: 40 };
    const hexP = HEXV.map((p) => (nar ? [p[0], p[1] + 6.8] : [p[0] - 6, p[1]])), monkP = POLY.quad('MONK').map((p) => (nar ? [p[0], p[1] - 6.2] : [p[0] + 6, p[1]]));
    return { spec, hexP, monkP };
  }
  beat('convex', {
    learn: 'Look at these two polygons. One is caved in, with a dent; the other has none. Tap the caved‑in one, then tap › to check.',
    teach: 'Tap the caved-in polygon, then tap ›.',
    ask: 'Which polygon is caved in?',
    answer: 'The quadrilateral, dented at K. The hexagon has no dent.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const nar = ctx.narrow;
    const { spec, hexP, monkP } = convexLayout(ctx);
    camNow(ctx, spec);
    // side by side, or one above the other on a phone
    S.hexP = hexP; S.monkP = monkP;
    const hexM = (S.hexM = closed(hexP, { width: 2.5 })), monkM = (S.monkM = closed(monkP, { width: 2.5 }));
    const hd = hexP.map((p) => dot(p, 4)), md = monkP.map((p) => dot(p, 4));
    // label directions that point into the gaps between the sides and their stretched lines
    const cvDir = { M: [0.2, -1], O: [0.7, 0.7], N: [1, 0.15], K: [-0.87, 0.5] }, cvPx = { M: 18, O: 18, N: 18, K: 26 };
    const ml_ = [...'MONK'].map((ch, k) => new Label(`\\mathit{${ch}}`, { at: monkP[k], dx: cvDir[ch][0] * cvPx[ch] * ctx.uiScale, dy: -cvDir[ch][1] * cvPx[ch] * ctx.uiScale, size: nar ? 16 : 18, color: K.text, z: 25 }));
    S.cdots = [...hd, ...md, ...ml_];
    await ctx.play(LaggedStart([AnimGroup([Create(hexM, { runTime: 1.2 }), FadeIn(hd, { runTime: 1 })]), AnimGroup([Create(monkM, { runTime: 1.2 }), FadeIn(md, { runTime: 1 }), Write(ml_, { runTime: 0.8 })])], { lagRatio: 0.4 }));
    const w = (S.pick = W.choice(ctx.scene, [{ id: 'hex', mob: hexM, label: 'the six-sided polygon' }, { id: 'quad', mob: monkM, label: 'the four-sided polygon' }], { pickWidth: 3 }));
    const g = await ctx.ask(w, { default: 'quad' });
    ctx.say(g === 'quad' ? 'Yes: the quadrilateral is caved in at $K$. The hexagon has no dent anywhere.'
      : 'The hexagon has no dent anywhere. The quadrilateral is the caved-in one, with its dent at $K$.', 'The dent is at K.');
    const kP = monkP[3];
    const ring = new Dot(kP, { r: 13, style: { fill: 'none', stroke: K.truth, width: 2.5 }, z: 30 });
    const anims = [Create(ring, { runTime: 0.8 })];
    if (g === 'quad') { S.cvMark = W.mark(kP, true, { dx: 30 * ctx.uiScale, dy: 18 * ctx.uiScale }); anims.push(FadeIn(S.cvMark, { runTime: 0.5 })); }
    await ctx.play(AnimGroup(anims));
  });

  beat('concave', {
    learn: 'A polygon caved in like this is *concave*: it has a “cave” in it. A polygon with no dent at all is *convex*.',
    teach: 'Concave: caved in. Convex: no dent.',
    ask: 'Which polygon is concave, and which is convex?',
    answer: 'The quadrilateral, dented at K, is concave. The hexagon is convex.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    const wv = nar ? word(ctx, 'convex', [-6.0, 11.4], { align: 'left', size: 19 }) : word(ctx, 'convex', [-6, -3.4], { dy: 30 * ctx.uiScale });
    const wc = nar ? word(ctx, 'concave', [-6.0, 0.8], { align: 'left', size: 19 }) : word(ctx, 'concave', [6, -3.4], { dy: 30 * ctx.uiScale });
    S.cwords = [wv, wc];
    // the guess is answered: both outlines go back to plain white sides
    await ctx.play(AnimGroup([...[S.hexM, S.monkM].map((m) => Transform(m, { stroke: K.text, width: 2.5 }, { runTime: 0.6 })), ...(S.cvMark ? [FadeOut(S.cvMark, { runTime: 0.6 })] : [])]));
    await ctx.play(Write(wc, { runTime: 0.8 }));
    await ctx.play(ShowPassingFlash(S.monkM, { runTime: 1.2, width: 0.4, color: K.text, strokeWidth: 5 }));
    await ctx.play(Write(wv, { runTime: 0.8 }));
    await ctx.play(ShowPassingFlash(S.hexM, { runTime: 1.2, width: 0.4, color: K.text, strokeWidth: 5 }));
  });

  beat('side-lines', {
    learn: 'A test for convex: stretch each side into a long straight line that runs on both ways. Here are those lines, dashed.',
    teach: 'Stretch each side into a dashed line.',
    ask: 'What do we do to each side to test a polygon?',
    answer: 'Stretch it into a line that goes on in both directions (only part of each line is drawn).',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    // every side of each polygon extends into a dashed line; the ones that cut through are noted for the next step
    const ext = nar ? 1.7 : 2.3;
    const lines = (pts) => POLY.sidesOf(pts).map(([p, q]) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
      const cuts = POLY.lineCuts(pts, p, q);
      return { cuts, mob: Line([p[0] - u[0] * ext, p[1] - u[1] * ext], [q[0] + u[0] * ext, q[1] + u[1] * ext], { stroke: K.muted, width: 1.4, dash: '6 5', z: 5 }) };
    });
    const hl = lines(S.hexP), ml = lines(S.monkP);
    S.stubInfo = [...hl, ...ml];
    S.stubs = S.stubInfo.map((s_) => s_.mob);
    await ctx.play(LaggedStart(hl.map((s_) => Create(s_.mob, { runTime: 0.7 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(ml.map((s_) => Create(s_.mob, { runTime: 0.7 })), { lagRatio: 0.2 }));
  });

  beat('side-lines-cut', {
    learn: 'The two white lines cut through the dented quadrilateral. No line cuts through the hexagon. That is what makes it convex.',
    teach: 'The white lines cut through.',
    ask: 'Which polygon has lines cutting through it?',
    answer: 'The dented quadrilateral: two of its side lines (white) cut through it. No line cuts through a convex polygon.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup(S.stubInfo.filter((s_) => s_.cuts).map((s_) => Transform(s_.mob, { stroke: K.text, width: 2.2 }, { runTime: 0.8 }))));
  });

  // ================================================================== 22-24 diagonals from one vertex
  const PENT = POLY.regular(5, 3.3, [0, 0.9]);
  const HEX2 = HEXV.map((p) => [p[0], p[1] + 0.6]);
  const OCT = POLY.regular(8, 3.3, [0, 0.9], 90);
  const OV = { x0: -6.8, x1: 6.8, y0: -5, y1: 4.5, topPx: 8, botPx: 40 };
  const nameLetters = (n) => ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  const ovCam = (ctx) => camNow(ctx, Object.assign({}, OV, { y0: ctx.narrow ? -5.7 : -5, ins: { top: Math.ceil(26 * ctx.uiScale) } }));
  const topCount = (ctx) => T('', [centerX(ctx), ctx.insets.top + 14 * ctx.uiScale], { size: ctx.narrow ? 18 : 22 });
  function fan(ctx, pts, v, names) {
    const n = pts.length, c = cen(pts);
    const poly = closed(pts, { width: 2.5 });
    const ds = pts.map((p) => dot(p, 4.5)), ls = names ? pts.map((p, k) => tag(ctx, p, `\\mathit{${names[k]}}`, c, 20)) : [];
    const dg = [];
    for (let k = 2; k <= n - 2; k++) dg.push(Line(pts[v], pts[(v + k) % n], { stroke: K.diag, width: 2.5, z: 9 }));
    const tr = [];
    for (let k = 1; k <= n - 2; k++) tr.push(Poly([pts[v], pts[(v + k) % n], pts[(v + k + 1) % n]], { closed: true, stroke: 'none', width: 0, fill: K.diag, fillOpacity: 0.12, z: 2 }));
    return { poly, ds, ls, dg, tr, all: [poly, ...ds, ...ls, ...dg, ...tr] };
  }
  const fanLabel = (d, t) => `${d} diagonals, ${t} triangle${t === 1 ? '' : 's'}`;
  async function runFan(ctx, F, count) {
    await ctx.play(AnimGroup([Create(F.poly, { runTime: 1 }), LaggedStart(F.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Write(F.ls, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(F.dg.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    for (let k = 0; k < F.tr.length; k++) { count.setContent(fanLabel(F.dg.length, k + 1)); await ctx.play(FadeIn(F.tr[k], { runTime: 0.5 })); if (k === 0) await ctx.play(Write(count, { runTime: 0.3 })); }
    count.setContent(fanLabel(F.dg.length, F.tr.length));
  }

  beat('fan5', {
    learn: 'A convex pentagon has no dent, so diagonals from one vertex, $B$, stay inside. There are 2, and they cut it into 3 triangles.',
    teach: 'Pentagon: 2 diagonals, 3 triangles.',
    ask: 'How many diagonals come from one vertex of a pentagon, and how many triangles do they make?',
    answer: '2 diagonals, making 3 triangles.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    ovCam(ctx);
    const count = (S.ocount = topCount(ctx));
    const F = (S.fan = fan(ctx, PENT, 1, nameLetters(5)));
    await runFan(ctx, F, count);
  });

  beat('fan6', {
    learn: 'In a convex hexagon, from vertex $A$: 3 diagonals, cutting it into 4 triangles. One more side gave one more of each.',
    teach: 'Hexagon: 3 diagonals, 4 triangles.',
    ask: 'From the pentagon to the hexagon, what changed?',
    answer: 'One more side gave one more diagonal and one more triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut([...S.fan.all, S.ocount], { runTime: 0.6 }));
    const count = (S.ocount = topCount(ctx));
    const F = (S.fan = fan(ctx, HEX2, 0, nameLetters(6)));
    await runFan(ctx, F, count);
  });

  beat('one-vertex', {
    learn: 'An octagon, 8 sides. Diagonals from $V$ cut it into how many triangles? Slide the gray marker along the scale, then tap ›.',
    teach: 'Slide the gray marker, then tap ›.',
    ask: 'How many triangles do the diagonals from one vertex of an octagon form?',
    answer: 'Six, using five diagonals.',
  }, async (ctx) => {
    ctx.say();
    const oy = ctx.narrow ? -5.7 : -5;
    await ctx.play(FadeOut([...S.fan.all, S.ocount], { runTime: 0.6 }));
    // the octagon, one vertex marked
    const P8 = (S.oct = fan(ctx, OCT, 0, null));
    const vmark = new Dot(OCT[0], { r: 11, style: { fill: 'none', stroke: K.text, width: 2 }, z: 20 });
    const vlab = tag(ctx, OCT[0], '\\mathit{V}', cen(OCT), 22);
    const count2 = (S.ocount = topCount(ctx));
    const nl = (S.nl = NL.line(ctx.scene, { y: oy, at: -6, span: [0, 12], id: 'oct', ticks: ctx.narrow ? { every: 1, label: 2 } : undefined }));
    const w = (S.marker = nl.marker({ id: 'oct', range: [0, 12], snap: 1, start: 3, label: 'Your guess for the number of triangles: slide along the line' }));
    await ctx.play(AnimGroup([Create(P8.poly, { runTime: 1 }), LaggedStart(P8.ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.1 }), Create(vmark, { runTime: 0.6 }), Write(vlab, { runTime: 0.5 }), nl.show()]));
    const g = await ctx.ask(w, { default: 6 });
    ctx.say(g === 6 ? 'Six: 5 diagonals from one vertex make 6 triangles, just as the pentagon and hexagon made one more than their diagonals.'
      : 'Six: from one vertex an octagon has 5 diagonals, and they make 6 triangles: one more than the diagonals.', 'An octagon’s triangles.');
    await ctx.play(w.reveal(6));
    await ctx.play(LaggedStart(P8.dg.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    for (let k = 0; k < P8.tr.length; k++) {
      count2.setContent(`${k + 1} triangle${k ? 's' : ''}`);
      await ctx.play(FadeIn(P8.tr[k], { runTime: 0.45 }));
      if (k === 0) await ctx.play(Write(count2, { runTime: 0.3 }));
    }
    count2.setContent('5 diagonals, 6 triangles');
  });

  // ================================================================== 25 the pattern so far
  beat('pattern', {
    learn: 'All from one vertex. Compare each row’s diagonals with its sides: 5 and 2, 6 and 3, 8 and 5. Is the gap the same every time?',
    teach: 'Compare diagonals with sides.',
    ask: 'How does the number of diagonals from one vertex compare with the number of sides?',
    answer: 'It is always 3 fewer: 5 − 3 = 2, 6 − 3 = 3, 8 − 3 = 5. The triangles are always 2 fewer than the sides.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const cy = i.top + (ctx.size.h - i.top - i.bottom) / 2;
    const title = T('From one vertex', [centerX(ctx), cy - (n ? 92 : 84) * ui], { size: n ? 18 : 22, color: K.muted });
    const rows = [['sides', 'diagonals', 'triangles'], ['5', '2', '3'], ['6', '3', '4'], ['8', '5', '6']];
    const colX = [-1, 0, 1].map((k) => centerX(ctx) + k * (n ? 104 : 150) * ui);
    const rowY = (r) => cy - 36 * ui + r * (n ? 38 : 40) * ui;
    const cells = rows.map((row, r) => row.map((s, c) => T(s, [colX[c], rowY(r)], { size: r === 0 ? (n ? 16 : 19) : (n ? 22 : 26), color: r === 0 ? K.muted : K.text })));
    const rule = Line([colX[0] - (n ? 50 : 70) * ui, rowY(0) + 19 * ui], [colX[2] + (n ? 50 : 70) * ui, rowY(0) + 19 * ui], { space: 'hud', stroke: K.faint, width: 1.2, z: 20 });
    S.table = [title, rule, ...cells.flat()];
    await ctx.play(AnimGroup([Write(title, { runTime: 0.6 }), Write(cells[0], { runTime: 0.8 }), Create(rule, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(cells.slice(1).map((row) => Write(row, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  // ================================================================== 26-27 your-turn: n sides
  // a convex polygon with many sides: nine vertices on a circle, the right side left as dots for "and so on"
  const YT_ANGLES = [60, 90, 120, 150, 180, 210, 240, 270, 300];
  const YT_R = 3.3;
  const ytPts = YT_ANGLES.map((a) => [YT_R * Math.cos(a * Math.PI / 180), YT_R * Math.sin(a * Math.PI / 180)]);
  beat('n-sides', {
    learn: 'Now any convex polygon with $n$ sides. The dotted curve stands for the vertices we didn’t draw. Look at one vertex, $V$.',
    teach: 'n sides, and one vertex V.',
    ask: 'What do the dotted curve and the letter n stand for?',
    answer: 'n is the number of sides, whatever it is; the dotted curve stands for the vertices not drawn.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const ui = ctx.uiScale, narrow = ctx.narrow;
    camNow(ctx, { x0: -4.6, x1: 4.9, y0: -3.8, y1: 3.8, topPx: 30, botPx: 8 });
    const body = Poly(ytPts, { stroke: K.text, width: 2.5, z: 8 });
    const ds = ytPts.map((p) => dot(p, 4.5));
    const dashArc = Poly([-60, -45, -30, -15, 0, 15, 30, 45, 60].map((a) => [YT_R * Math.cos(a * Math.PI / 180), YT_R * Math.sin(a * Math.PI / 180)]), { stroke: K.text, width: 3, dash: '0.1 9', z: 8 });
    const nlab = new Label('n\\text{ sides}', { at: [0, 0], size: narrow ? 22 : 26, color: K.text, z: 25 });
    const V = ytPts[4], vdot = new Dot(V, { r: 11, style: { fill: 'none', stroke: K.text, width: 2 }, z: 20 });
    const vlab = new Label('\\mathit{V}', { at: V, dx: -22 * ui, size: narrow ? 20 : 22, color: K.text, z: 25 });
    S.yt = [body, ...ds, dashArc, nlab, vdot, vlab];
    await ctx.play(AnimGroup([Create(body, { runTime: 1.4 }), LaggedStart(ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.08 }), FadeIn(dashArc, { runTime: 0.3 }), Write(nlab, { runTime: 0.8 }), Create(vdot, { runTime: 0.6 }), Write(vlab, { runTime: 0.5 })]));
  });

  beat('your-turn', {
    learn: 'Your turn: with $n$ sides, how many diagonals from $V$? Tap $n-1$, $n-2$ or $n-3$ below, then tap › to check.',
    teach: 'Your turn: tap n − 1, n − 2 or n − 3.',
    ask: 'How many diagonals from one vertex of a convex n-gon?',
    answer: 'n − 3: of the n vertices, one is V itself and two are its neighbors, joined to V by sides.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const V = ytPts[4], vdot = S.yt[S.yt.length - 2];
    const w = (S.opts = options(ctx, [{ id: 'n1', text: 'n-1', tex: true }, { id: 'n2', text: 'n-2', tex: true }, { id: 'n3', text: 'n-3', tex: true }], { markWrong: true, layout: 'row' }));
    await ctx.play(AnimGroup([cam(ctx, { x0: -4.6, x1: 4.9, y0: -3.8, y1: 3.8, topPx: 30, botPx: 8, ins: w.inset() }, { runTime: 0.7 }), w.show()]));
    const g = await ctx.ask(w, { default: 'n3' });
    ctx.say(g === 'n3' ? 'n − 3. Of the n vertices, one is V itself and two are its neighbors, joined to V by sides.'
      : g === 'n1' ? 'There are n − 1 other vertices, but the two next door are joined by sides, not diagonals: n − 3.'
        : 'n − 2 is the number of triangles (2 fewer than the sides). Diagonals skip V and its two neighbors: n − 3.', 'Diagonals from one vertex.');
    await ctx.play(w.reveal('n3'));
    // a line from V to every other vertex: neighbors turn white (sides), the rest teal
    const others = ytPts.map((p, k) => ({ p, k })).filter((o) => o.k !== 4);
    const lines = others.map((o) => Line(V, o.p, { stroke: K.muted, width: 2, z: 7 }));
    await ctx.play(LaggedStart(lines.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
    const turn = others.map((o, i) => (o.k === 3 || o.k === 5 ? Transform(lines[i], { stroke: K.text, width: 3 }, { runTime: 0.7 }) : Transform(lines[i], { stroke: K.diag, width: 2.8 }, { runTime: 0.7 })));
    turn.push(Transform(vdot, { stroke: K.muted }, { runTime: 0.7 }));
    await ctx.play(AnimGroup(turn));
    const cnt = (S.ytCount = T('', [centerX(ctx), ctx.insets.top + 14 * ui], { size: narrow ? 20 : 24 }));
    cnt.setContent('n − 3 diagonals');
    S.ytLines = [...lines, cnt];
    await ctx.play(Write(cnt, { runTime: 0.9 }));
  });

  beat('n-triangles', {
    learn: 'Each diagonal splits one piece in two, so there is one more triangle than diagonals: $n-3$ diagonals make $n-2$ triangles.',
    teach: 'n − 3 diagonals, n − 2 triangles.',
    ask: 'How many triangles do the diagonals from one vertex of a convex n-gon form?',
    answer: 'n − 2: one more than the n − 3 diagonals.',
  }, async (ctx) => {
    ctx.say();
    const V = ytPts[4];
    const tri = [[3, 2], [2, 1], [1, 0], [8, 7], [7, 6], [6, 5]].map(([a, b]) => Poly([V, ytPts[a], ytPts[b]], { closed: true, stroke: 'none', width: 0, fill: K.diag, fillOpacity: 0.12, z: 2 }));
    S.ytTri = tri;
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(LaggedStart(tri.map((t) => FadeIn(t, { runTime: 0.45 })), { lagRatio: 0.5 }));
    S.ytCount.setContent('n − 3 diagonals, n − 2 triangles');
    await ctx.play(Indicate(S.ytCount, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== 28-30 perimeter
  const HEXP = HEXV.map((p) => [p[0], p[1] + 2.7]);
  beat('perimeter', {
    learn: 'Walk once around a polygon, like walking along a fence. The distance you travel is its *perimeter*: its side lengths added up.',
    teach: 'A trip around the hexagon.',
    ask: 'What is the perimeter of a polygon?',
    answer: 'The distance once around it: its side lengths added up.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const narrow = ctx.narrow;
    const lens = POLY.sidesOf(HEXP).map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    // where each side lies when laid flat: one gold bar
    const total = lens.reduce((a, b) => a + b, 0);
    const slots = (S.slots = []);
    if (!narrow) { let x = -total / 2; lens.forEach((L) => { slots.push([[x, -2.3], [x + L, -2.3]]); x += L; }); }
    else { let x = -total / 2; lens.forEach((L, k) => { slots[k] = [[x, -4.2], [x + L, -4.2]]; x += L; }); }
    const box = narrow ? { x0: -12.6, x1: 12.6, y0: -5.3, y1: 6.2, topPx: 24, botPx: 40 } : { x0: -13.8, x1: 12.4, y0: -4.0, y1: 6.2, topPx: 6, botPx: 64 };
    S.perBox = box;
    camNow(ctx, box);
    const hex = closed(HEXP, { width: 2.5 }), hd = HEXP.map((p) => dot(p, 4));
    const labs = HEXP.map((p, k) => tag(ctx, p, `\\mathit{${HNAMES[k]}}`, cen(HEXP), 20));
    await ctx.play(AnimGroup([Create(hex, { runTime: 1.2 }), FadeIn(hd, { runTime: 1 }), Write(labs, { runTime: 0.8 })]));
    const pen = new Dot(HEXP[0], { r: 7, style: { fill: K.perim, stroke: 'none' }, z: 30 });
    const bars = [];
    for (let k = 0; k < 6; k++) {
      const p = HEXP[k], q = HEXP[(k + 1) % 6];
      const over = Line(p, q, { stroke: K.perim, width: 4, z: 12 });
      await ctx.play(AnimGroup([MoveAlong(pen, [p, q], { runTime: 0.9 }), Create(over, { runTime: 0.9 })]));
      await ctx.play(Transform(over, { pts: slots[k], width: 7 }, { runTime: 0.9 }));
      bars.push(over);
    }
    S.bars = bars;
    S.hexPer = [hex, ...hd, ...labs, pen];
  });

  beat('rho', {
    learn: 'We write the perimeter as $\\rho$, the Greek letter rho (say “row”). Here $\\rho$ is the whole gold bar: all six sides end to end.',
    teach: 'The perimeter is written ρ.',
    ask: 'What does the letter ρ stand for in this lesson?',
    answer: 'ρ stands for the perimeter: all the side lengths added up.',
  }, async (ctx) => {
    ctx.say();
    const narrow = ctx.narrow, slots = S.slots;
    const rho = new Label('\\rho', narrow ? { at: slots[0][0], dx: 4 * ctx.uiScale, dy: -26 * ctx.uiScale, size: 28, color: K.perim, z: 25 } : { at: slots[0][0], dx: -30 * ctx.uiScale, size: 34, color: K.perim, z: 25 });
    S.rho = rho;
    await ctx.play(Write(rho, { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.bars.map((b) => ShowPassingFlash(b, { runTime: 0.5, width: 0.8, color: K.text, strokeWidth: 9 })), { lagRatio: 0.5 }));
  });

  beat('square', {
    learn: 'A *square* has 4 equal sides and corners like a page’s. Say each side is $a$ long (any length): $\\rho = a + a + a + a = 4a$.',
    teach: 'A square of side a: ρ = 4a.',
    ask: 'What is the perimeter of a square with side a?',
    answer: 'a + a + a + a = 4a.',
  }, async (ctx) => {
    ctx.say();
    const narrow = ctx.narrow;
    await ctx.play(AnimGroup([FadeOut([...S.hexPer, ...S.bars, S.rho], { runTime: 0.7 }), ...(narrow ? [cam(ctx, { x0: -7.0, x1: 7.0, y0: -5.3, y1: 6.2, topPx: 24, botPx: 40 }, { runTime: 0.7 })] : [])]));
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

  // ================================================================== 31-32 resolve
  const resolveCol = (ctx) => {
    const ui = ctx.uiScale, narrow = ctx.narrow;
    const extra = narrow ? 0 : Math.ceil(190 * ui);
    const colX = ctx.size.w - ctx.insets.right - extra / 2, cy = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2 - 30 * ui;
    return { ui, narrow, extra, colX, cy, sz: narrow ? 18 : 24 };
  };
  beat('resolve', {
    learn: 'Back to the rabbit-duck. It has 33 vertices and 33 sides, so it is a 33-gon.',
    teach: 'The rabbit-duck, named.',
    ask: 'How many vertices and sides does the rabbit-duck have, and what is it called?',
    answer: '33 vertices and 33 sides: it is a 33-gon.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
    const C = resolveCol(ctx), ui = C.ui;
    const topRows = C.narrow ? Math.ceil(70 * ui) : 0;
    camNow(ctx, rdSpec({ ins: { right: C.extra, top: topRows } }));
    figure(ctx);
    await ctx.play(AnimGroup([LaggedStart(S.dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.02 }), LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.03 }), FadeIn(S.eye, { runTime: 0.8 })]));
    const sz = C.sz, colX = C.colX, cy = C.cy;
    const rows = C.narrow
      ? [T('33-gon', [centerX(ctx), ctx.insets.top + 10 * ui], { size: sz }), T('33 vertices · 33 sides', [centerX(ctx), ctx.insets.top + 10 * ui + 28 * ui], { size: sz - 2 })]
      : [T('33-gon', [colX, cy - 36 * ui], { size: sz + 4 }), T('33 vertices', [colX, cy + 4 * ui], { size: sz - 3 }), T('33 sides', [colX, cy + 36 * ui], { size: sz - 3 })];
    S.names2 = rows;
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  beat('caved', {
    learn: 'And it is concave. Stretch the side at the dent on the right of the head into a line: the line cuts through the figure.',
    teach: 'The rabbit-duck is concave.',
    ask: 'Name the rabbit-duck figure as precisely as you can.',
    answer: 'A concave 33-gon.',
  }, async (ctx) => {
    ctx.say();
    const C = resolveCol(ctx), ui = C.ui;
    // one side line extends and cuts through the figure
    const p = RD[6], q = RD[7], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
    await ctx.play(ShowPassingFlash(S.sides[6], { runTime: 0.8, width: 0.9, color: K.text, strokeWidth: 6 }));
    const cut = Line([p[0] - u[0] * 9, p[1] - u[1] * 9], [q[0] + u[0] * 4, q[1] + u[1] * 4], { stroke: K.muted, width: 2, dash: '6 5', z: 5 });
    S.cut = cut;
    await ctx.play(Create(cut, { runTime: 1.6 }));
    const conc = C.narrow ? T('concave', [centerX(ctx), ctx.insets.top + 10 * ui + 56 * ui], { size: C.sz }) : T('concave', [C.colX, C.cy + 76 * ui], { size: C.sz });
    S.names2.push(conc);
    await ctx.play(Write(conc, { runTime: 0.8 }));
  });

  // ================================================================== 33 what to take away
  const KEEP = [
    'A polygon: points joined in order, the last back to the first, its sides meeting only at their endpoints.',
    'It is named by its number of sides: with n sides, an n-gon.',
    'A diagonal joins two vertices that are not neighbors. From one vertex there are n − 3.',
    'Convex: no dent. Concave: caved in.',
    'Perimeter ρ: the side lengths added up.',
  ];
  beat('takeaway', {
    learn: 'Five things to keep: what a polygon is, how it’s named, its diagonals, convex or concave, and its perimeter.',
    teach: 'What to keep from this lesson.',
    ask: 'What is a polygon, and what is a diagonal?',
    answer: 'A polygon is made by joining n points in order, the last back to the first, with sides meeting only at their endpoints. A diagonal joins two vertices that are not next to each other.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx, [], 0.8);
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 8 : 40) * ui, width = ctx.size.w - i.right - left - 8;
    const numW = (n ? 26 : 36) * ui, size = n ? 16 : 20, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = `${size * ui}px ${getComputedStyle(document.documentElement).getPropertyValue('--text-serif').trim() || getComputedStyle(document.body).fontFamily}`;
    const linesOf = (s) => {
      let lines = 1, cur = '';
      for (const w of s.split(' ')) {
        const t = cur ? `${cur} ${w}` : w;
        if (meas.measureText(t).width > textW * 0.97 && cur) { lines++; cur = w; } else cur = t;
      }
      return lines;
    };
    const hs = KEEP.map((s) => linesOf(s) * lh), gap = (n ? 16 : 16) * ui;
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
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== 34 teaser
  beat('teaser', {
    learn: 'Next: a laser beam from Earth to a mirror on the Moon is a segment. Turn it just a tiny bit, and it misses and goes on forever.',
    teach: 'Next: Chapter 3, Rays and Angles.',
    ask: 'How is the missed beam different from a segment?',
    answer: 'It has only one endpoint and goes on forever in one direction: a ray. Chapter 3 begins there.',
  }, async (ctx) => {
    ctx.say();
    await keepOnly(ctx);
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
    const edgeX = box.x1 - (narrow ? 0.5 : 0.6);
    const t = (edgeX - tip[0]) / Math.cos(a2), end = [edgeX, tip[1] + Math.sin(a2) * t];
    const head = W.chevron(end, [Math.cos(a2), Math.sin(a2)], { stroke: K.text, width: 2.5, z: 10 });
    S.head = head;
    await ctx.play(Transform(beam, { pts: [tip, end] }, { runTime: 2.2 }));
    await ctx.play(FadeIn(head, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Polygons', beats };
})(window);
