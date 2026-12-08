// "Parallelograms and Trapezoids": the opening quote, then the beats, written for someone meeting these areas for the first
// time: every figure is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (nature) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the base AD = b, pink the altitude BE = h and DF (equal to it), teal the area being found
// and α (and △ABD), lavender the second triangle △CDB and the trapezoid's top base BC = a, violet the perimeter ρ;
// white outlines, the fish and letters, gray grid lines, diagonals and extensions. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, tween } = E;
  const PT = root.PT;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5' };
  // Colors in the words (inside $...$ only): α teal, the base AD gold, the altitudes BE and DF pink, the perimeter ρ violet,
  // the triangles △ABD teal and △CDB lavender.
  // The trapezoid section adds BC and the letters a, b, h with ctx.tint.
  const TINT = [['\\alpha', K.teal, 'tex'], ['AD', K.gold, 'tex'], ['BE', K.pink, 'tex'], ['DF', K.pink, 'tex'], ['\\rho', K.violet, 'tex'],
    ['\\alpha\\triangle ABD', K.teal, 'tex'], ['\\triangle ABD', K.teal, 'tex'], ['\\triangle CDB', K.lav, 'tex']];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set(mobs.flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  const seg = (p, q, color, o = {}) => { const m = Line(typeof p === 'function' ? p() : p, typeof q === 'function' ? q() : q, Object.assign({ stroke: color, width: 4, z: 14 }, o)); if (typeof p === 'function' || typeof q === 'function') m.addUpdater(() => { m.pts = [typeof p === 'function' ? p() : p, typeof q === 'function' ? q() : q]; }); return m; };
  const livePoly = (fn, o = {}) => { const m = Poly(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'round' }, o)); m.addUpdater(() => { m.pts = fn(); }); return m; };
  const labSize = (ctx) => (ctx.narrow ? 16 : 18);
  const nameSize = (ctx) => (ctx.narrow ? 17 : 19);
  // a label beside a world point (or a function giving one): below, above, left or right of it, or at a heading in degrees
  const lab = (ctx, tex, at, where, o = {}) => {
    const g = (o.gap ?? 10) * ctx.uiScale;
    const op = { at, size: o.size || labSize(ctx), color: o.color || K.text, z: o.z || 26 };
    if (where === 'below') Object.assign(op, { valign: 'top', dy: g });
    else if (where === 'above') Object.assign(op, { valign: 'bottom', dy: -g });
    else if (where === 'left') Object.assign(op, { align: 'right', dx: -g });
    else if (where === 'right') Object.assign(op, { align: 'left', dx: g });
    else if (typeof where === 'number') { const a = where * Math.PI / 180, k = g * 1.6; Object.assign(op, { dx: Math.cos(a) * k, dy: -Math.sin(a) * k }); }
    return new Label(tex, op);
  };
  // a vertex name (an upright capital) at a heading from its point
  const vname = (ctx, letter, at, deg, o = {}) => lab(ctx, `\\mathrm{${letter}}`, at, deg, Object.assign({ size: nameSize(ctx), gap: 9 }, o));
  const rightMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 12 : 15, color: K.text, width: 2, right: true, fill: 0, label: '', z: 15 }, o));
  const mid = PT.mid;
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), violet = (s) => col(K.violet, s);
  const A_ = teal('\\alpha');
  const half = '\\tfrac{1}{2}';
  const PG_A = `${A_}\\,\\text{▱}ABCD`; // α▱ABCD
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 3 : undefined }, o));
  const cardOf = (ctx, content, place) => CH9.card(ctx.scene, content, Object.assign({ place, size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right - 8 } : {}));
  // where the explore counter sits: just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a copy of line `fromId` slides down into a new line `id` and turns into `tex` (TransformMatchingTex): what stays the same
  // keeps its place, what changes fades or flies in from `extra`
  function morphDown(ctx, eq, fromId, id, tex, o = {}) {
    const src = eq.line(fromId), at = typeof src.at === 'function' ? src.at() : src.at;
    const copy = new Label(src.content, { space: 'hud', at: at.slice(), align: src.align, valign: src.valign, size: src.size, color: src.color, z: 30 });
    ctx.scene.add(copy);
    const { label } = eq.add(tex, { id });
    return E.TransformMatchingTex(copy, label, Object.assign({ runTime: 1.3 }, o));
  }
  const region = (ctx, pts, o = {}) => CH9.region(ctx.scene, pts, Object.assign({ color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0, z: 10 }, o));
  const addRegion = (ctx, r) => ctx.scene.add(...r.mobs.filter((m) => m !== r.label));
  // the takeaway list: numbered lines, measured and stacked in the middle of the stage
  function listLines(ctx, lines) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 14) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== the fish (hook)
  const FI = PT.FISH;
  // a fish on its grid: gray cell lines, a white outer frame, the white fish (drawn in grid coordinates, so it follows the grid)
  function buildFish(ctx, origin, v) {
    const g = {};
    g.grid = CH9.grid(ctx.scene, origin, FI.u, v, FI.nu, FI.nv, { color: K.muted, width: 1, z: 3 });
    g.frame = livePoly(() => [g.grid.at(0, 0), g.grid.at(FI.nu, 0), g.grid.at(FI.nu, FI.nv), g.grid.at(0, FI.nv)], { width: 2, z: 6 });
    g.body = region(ctx, () => FI.body.map(([s, t]) => g.grid.at(s, t)), { width: 2.5, fill: K.text, fillOpacity: 0.12, z: 10 });
    g.eye = new Dot(g.grid.at(FI.eye[0], FI.eye[1]), { r: 3.5, z: 12 });
    g.eye.addUpdater(() => { g.eye.p = g.grid.at(FI.eye[0], FI.eye[1]); });
    g.mobs = () => [g.grid.lines, g.frame, g.body.line, g.body.fillMob, g.eye];
    return g;
  }
  const fishMobs = (g) => [g.grid.mobs, g.frame, g.body.mobs, g.eye];

  beat('nature', {
    learn: 'Long before that, an ancient Greek, perhaps Plato or Pythagoras, said it this way: nature\'s book is written in geometry\'s letters.',
    teach: 'Watch the grid of rectangles draw on.',
    ask: 'What did an ancient Greek (perhaps Plato or Pythagoras) say about nature?',
    answer: 'That nature\'s book is written in geometry\'s letters: an older form of the idea in the opening quote.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const at = PT.fishAt(ctx.narrow);
    const g = (S.fish1 = buildFish(ctx, at.first, FI.v));
    camNow(ctx, PT.fishBox(ctx.narrow, 'first'));
    await ctx.play(g.grid.showLines({ runTime: 2.2 }));
    await ctx.play(Create(g.frame, { runTime: 0.8 }));
  });

  beat('fish', {
    learn: 'The biologist D\'Arcy Thompson drew one kind of fish, *Argyropelecus olfersi*, on a grid of rectangles like this one.',
    teach: 'Watch the fish appear on its grid.',
    ask: 'What did D\'Arcy Thompson draw on a grid of rectangles?',
    answer: 'A fish of the kind Argyropelecus olfersi.',
  }, async (ctx) => {
    ctx.say();
    const g = S.fish1;
    await ctx.play(g.body.show({ runTime: 1.6 }));
    await ctx.play(FadeIn(g.eye, { runTime: 0.4 }));
  });

  beat('fish2', {
    learn: 'Thompson slanted the rectangles in *On Growth and Form*. The fish became *Sternoptyx diaphana*, of another genus (group of species).',
    teach: 'Watch the copy\'s grid lean over.',
    ask: 'What happens to the fish when the grid\'s rectangles are slanted into parallelograms?',
    answer: 'It becomes the shape of another species, Sternoptyx diaphana, from a different genus.',
  }, async (ctx) => {
    ctx.say();
    const at = PT.fishAt(ctx.narrow);
    const g = (S.fish2 = buildFish(ctx, at.first.slice(), FI.v));
    ctx.scene.add(g.grid.lines, g.frame, g.body.fillMob, g.body.line, g.eye);
    const slideTo = ctx.narrow ? [at.first[0], at.second[1]] : at.second;
    await ctx.play(AnimGroup([cam(ctx, PT.fishBox(ctx.narrow), null, 1.4), g.grid.morph({ origin: slideTo }, { runTime: 1.4 })]));
    await ctx.play(g.grid.morph({ v: FI.lean, origin: at.second }, { runTime: 2.2 }));
  });

  const SIZE_OPTS = [{ id: 'first', text: 'The first is bigger' }, { id: 'slanted', text: 'The slanted one is bigger' }, { id: 'same', text: 'They\'re the same size' }];
  beat('size-guess', {
    learn: 'How do the two fish compare in size? Guess now; we\'ll check at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'How do the two fish compare in size?',
    answer: 'Held until the end of the lesson. (The same size: every slanted cell has the same area as its rectangle.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SIZE_OPTS));
    await ctx.play(cam(ctx, PT.fishBox(ctx.narrow), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    S.sizeGuess = await ctx.ask(w, { default: 'same' });
    tell(ctx, 'Your guess is kept. Once we can find a parallelogram\'s area, we\'ll come back to the fish and check it.', 'Your guess is kept for the end.');
    await ctx.wait(1.5);
  });

  beat('depends', {
    learn: 'It comes down to one question: does each slanted cell, a parallelogram, have the same area as the rectangle it came from?',
    teach: 'Compare the two colored cells.',
    ask: 'What question decides how the fish compare?',
    answer: 'Whether a parallelogram (a slanted cell) has the same area as the rectangle it was slanted from.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, PT.fishBox(ctx.narrow), null, 0.8)]));
    const [i, j] = FI.cell, g1 = S.fish1.grid, g2 = S.fish2.grid;
    const cellOf = (g) => () => [g.at(i, j), g.at(i + 1, j), g.at(i + 1, j + 1), g.at(i, j + 1)];
    S.cellR = region(ctx, cellOf(g1), { color: K.teal, width: 2.5, fill: K.teal, fillOpacity: 0.45, z: 8 });
    S.cellP = region(ctx, cellOf(g2), { color: K.lav, width: 2.5, fill: K.lav, fillOpacity: 0.45, z: 8 });
    await ctx.play(S.cellR.show({ runTime: 0.8 }));
    await ctx.play(S.cellP.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.cellR.flash(), S.cellP.flash()]));
  });

  // ================================================================== parallelogram ABCD (B can slide along its line later)
  const PG = PT.PG;
  function buildPG(ctx) {
    const g = (S.pg = { B: PG.B.slice() });
    const B = () => g.B, C = () => [g.B[0] + 6, g.B[1]];
    g.Bf = B; g.Cf = C;
    g.reg = region(ctx, () => [PG.A, B(), C(), PG.D]);
    g.ad = seg(PG.A, PG.D, K.gold);
    g.names = [vname(ctx, 'A', PG.A, 215), vname(ctx, 'B', B, 115), vname(ctx, 'C', C, 45), vname(ctx, 'D', PG.D, -35)];
    g.alt = CH9.altitude(ctx.scene, B, PG.A, PG.D, { color: K.pink, width: 4, z: 14, foot: { name: 'E', size: nameSize(ctx), nameDeg: -90 } });
    return g;
  }
  beat('para', {
    learn: 'Here is one drawn big: parallelogram ABCD, or ▱ABCD. Its base is $AD$, and its altitude $BE$ drops from B to it at a right angle.',
    teach: 'Watch altitude BE drop to AD.',
    ask: 'What are the base and the altitude of ▱ABCD here?',
    answer: 'The base is AD; the altitude is BE, the segment from B that meets AD at a right angle.',
  }, async (ctx) => {
    ctx.say();
    const cell = S.cellP;
    await ctx.play(fadeOf([fishMobs(S.fish1), fishMobs(S.fish2), S.cellR.mobs], 0.6));
    const g = buildPG(ctx);
    await ctx.play(AnimGroup([cell.moveTo([PG.A, PG.D, PG.C, PG.B], { runTime: 1.4 }), cam(ctx, PG.still, null, 1.4)]));
    addRegion(ctx, g.reg);
    await ctx.play(AnimGroup([fadeOf(cell.mobs, 0.6), LaggedStart(g.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(Create(g.ad, { runTime: 0.7 }));
    await ctx.play(g.alt.show({ runTime: 1.1 }));
  });

  beat('alt-def', {
    learn: 'In a figure with two parallel sides, an *altitude* joins a point of one of them to the other\'s line at a right angle. There are many.',
    teach: 'Watch altitudes drop from BC.',
    ask: 'What is an altitude of a figure with two parallel sides?',
    answer: 'A segment from a point of one parallel side to the line of the other, perpendicular to it. Any point of BC gives one; the last one here lands on line AD past D.',
  }, async (ctx) => {
    ctx.say();
    S.drops = PG.drops.map((x) => CH9.altitude(ctx.scene, [x, PG.y], PG.A, PG.D, { color: K.pink, width: 3, z: 13, markColor: K.pink }));
    S.dropDots = PG.drops.map((x) => new Dot([x, PG.y], { r: 3.5, z: 16 }));
    for (let k = 0; k < S.drops.length; k++) await ctx.play(AnimGroup([FadeIn(S.dropDots[k], { runTime: 0.3 }), S.drops[k].show({ runTime: 0.8 })]));
  });

  beat('same-height', {
    learn: 'They\'re equal: by the Equal Perpendiculars Theorem, perpendicular segments joining two parallel lines all have the same length.',
    teach: 'Watch the altitudes line up.',
    ask: 'Why are all the altitudes between AD and BC equal?',
    answer: 'They are perpendicular segments joining two parallel lines, and by the Equal Perpendiculars Theorem all such segments have the same length.',
  }, async (ctx) => {
    ctx.say();
    const X = [PG.B[0], ...PG.drops];
    S.lines2 = [Line(PG.C, [PG.row[3] + 0.5, PG.y], { stroke: K.muted, width: 1.5, dash: '6 5', z: 7 }), Line(PG.D, [PG.row[3] + 0.5, PG.A[1]], { stroke: K.muted, width: 1.5, dash: '6 5', z: 7 })];
    await ctx.play(AnimGroup([cam(ctx, [PG.still[0], PG.still[1], PG.row[3] + 0.8, PG.still[3]], null, 0.8), ...S.lines2.map((l) => Create(l, { runTime: 0.8 }))]));
    const mv = (S.mv = { t: 0 });
    S.copies = X.map((x, k) => {
      const m = Line([x, PG.y], [x, PG.A[1]], { stroke: K.pink, width: 4, z: 15 });
      m.addUpdater(() => { const cx = x + (PG.row[k] - x) * mv.t; m.pts = [[cx, PG.y], [cx, PG.A[1]]]; });
      return m;
    });
    ctx.scene.add(...S.copies);
    await ctx.play(tween(mv, { t: 1 }, { runTime: 1.6 }));
    await ctx.play(AnimGroup(S.copies.map((m) => Indicate(m, { scale: 1.08, runTime: 0.8 }))));
  });

  const PARA_OPTS = [{ id: 'ab', text: 'AB \\cdot AD', tex: true }, { id: 'adbe', text: 'AD \\cdot BE', tex: true }, { id: 'half', text: '\\tfrac12 \\cdot AD \\cdot BE', tex: true }];
  const PARA_SAY = {
    adbe: 'Right: $AD \\cdot BE$, base times altitude, just as for a rectangle. The next steps show why it works.',
    ab: '$\\overline{AB}$ slants, so it isn\'t the altitude, and $AB \\cdot AD$ is too big. Area uses the altitude: $AD \\cdot BE$.',
    half: '$\\tfrac12 \\cdot AD \\cdot BE$ is one triangle with this base and altitude. The parallelogram holds two of them: $AD \\cdot BE$.',
  };
  beat('para-guess', {
    learn: 'Which of these gives the area of ▱ABCD?',
    teach: 'Tap one of the three formulas below.',
    ask: 'Which gives the area of ▱ABCD: AB · AD, AD · BE or ½ · AD · BE?',
    answer: 'AD · BE, base times altitude. AB · AD uses a slanted side; ½ · AD · BE is only one triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeOf([S.copies, S.lines2, S.drops.map((d) => d.mobs), S.dropDots], 0.5));
    const w = (S.opts = options(ctx, PARA_OPTS));
    await ctx.play(cam(ctx, PG.still, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'adbe' });
    tell(ctx, PARA_SAY[g] || PARA_SAY.adbe, 'The area is AD · BE.');
    await ctx.play(w.reveal('adbe'));
    await ctx.wait(1.5);
  });

  // ---------------------------------------------------------------- why AD · BE: the need, the idea, the cut
  beat('need', {
    learn: 'Why? Our area rules cover rectangles and triangles, and ▱ABCD has no right angles. What one cut would make triangles?',
    teach: 'Think: what one cut makes triangles?',
    ask: 'Why can\'t the rectangle rule be used on ▱ABCD directly, and what could help?',
    answer: 'It has no right angles, so it isn\'t a rectangle. Cutting it into triangles would let us use the Triangle Area Theorem.',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, PG.still, null, 0.8)]));
    g.q = lab(ctx, '?', () => g.reg.centroid(), null, { color: K.muted, size: ctx.narrow ? 30 : 36 });
    await ctx.play(AnimGroup([Write(g.q, { runTime: 0.6 }), ShowPassingFlash(g.reg.line, { color: K.text, strokeWidth: 6, runTime: 1.2 })]));
    await ctx.wait(1.2);
  });

  beat('diagonal', {
    learn: 'One straight cut does it: the diagonal $\\overline{BD}$, joining two opposite corners. It splits ▱ABCD into two triangles, $\\triangle ABD$ and $\\triangle CDB$.',
    teach: 'Watch diagonal BD cut it in two.',
    ask: 'How does one cut turn ▱ABCD into triangles?',
    answer: 'The diagonal BD splits it into △ABD and △CDB.',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    await ctx.play(FadeOut(g.q, { runTime: 0.4 }));
    g.bd = seg(g.Bf, PG.D, K.muted, { width: 2, z: 12 });
    await ctx.play(Create(g.bd, { runTime: 0.8 }));
    g.abd = region(ctx, () => [PG.A, g.Bf(), PG.D], { width: 0, fill: K.teal, fillOpacity: 0.3, z: 8 });
    g.cdb = region(ctx, () => [g.Cf(), PG.D, g.Bf()], { width: 0, fill: K.lav, fillOpacity: 0.3, z: 8 });
    await ctx.play(FadeIn(g.abd.fillMob, { runTime: 0.7 }));
    await ctx.play(FadeIn(g.cdb.fillMob, { runTime: 0.7 }));
  });

  beat('congruent', {
    learn: 'Opposite sides of a parallelogram are equal and BD is shared, so $\\triangle ABD \\cong \\triangle CDB$ by S.S.S. The Area Postulate gives them equal areas.',
    teach: 'Watch the matching sides get their marks.',
    ask: 'Why do △ABD and △CDB have equal areas?',
    answer: 'AB = CD and AD = CB (the Parallelogram Sides Property) and BD is shared, so △ABD ≅ △CDB by S.S.S.; congruent triangles have equal areas by the Area Postulate.',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    g.ticks = [CH5.ticks(ctx.scene, PG.A, PG.B, 1, { color: K.text }), CH5.ticks(ctx.scene, PG.D, PG.C, 1, { color: K.text }),
      CH5.ticks(ctx.scene, PG.B, PG.C, 2, { color: K.text }), CH5.ticks(ctx.scene, PG.A, PG.D, 2, { color: K.text })];
    await ctx.play(AnimGroup([g.ticks[0].show(), g.ticks[1].show()]));
    await ctx.play(AnimGroup([g.ticks[2].show(), g.ticks[3].show()]));
    await ctx.play(ShowPassingFlash(g.bd, { color: K.text, strokeWidth: 6, runTime: 1 }));
  });

  beat('tri-area', {
    learn: 'By the Area Postulate, ▱ABCD\'s area is the two triangles\' areas added. They\'re equal, so $\\alpha\\,\\text{▱}ABCD$ is twice the area of $\\triangle ABD$.',
    teach: 'Watch the sum become a double.',
    ask: 'How is α▱ABCD related to α△ABD?',
    answer: 'By the Area Postulate α▱ABCD = α△ABD + α△CDB, and the two areas are equal, so α▱ABCD = 2 · α△ABD.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, PG.still, eq.inset(), 0.8));
    await ctx.play(eq.add(`${PG_A} = ${teal('\\alpha\\triangle ABD')} + ${lav('\\alpha\\triangle CDB')}`, { id: 'p' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('p', `${PG_A} = 2 \\cdot ${teal('\\alpha\\triangle ABD')}`, { runTime: 1.3 }));
  });

  beat('double', {
    learn: '$\\overline{BE}$ is also $\\triangle ABD$\'s altitude to the base $\\overline{AD}$, so by the Triangle Area Theorem, $\\alpha\\triangle ABD = \\tfrac12 \\cdot AD \\cdot BE$.',
    teach: 'Watch α△ABD become ½ · AD · BE.',
    ask: 'What is α△ABD?',
    answer: 'BE is the altitude of △ABD to base AD, so α△ABD = ½ · AD · BE, and α▱ABCD = 2 · ½ · AD · BE.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, g = S.pg;
    await ctx.play(AnimGroup([g.abd.flash({ runTime: 1 }), ShowPassingFlash(g.alt.seg.line, { color: K.pink, strokeWidth: 8, runTime: 1 })]));
    const t = eq.add(`${teal('\\alpha\\triangle ABD')} = ${half} \\cdot ${gold('AD')} \\cdot ${pink('BE')}`, { id: 't' });
    await ctx.play(t.anim);
    await ctx.wait(0.3);
    // α△ABD leaves, and ½ · AD · BE flies up from the triangle's line into its place
    await ctx.play(eq.replace('p', `${PG_A} = 2 \\cdot ${half} \\cdot ${gold('AD')} \\cdot ${pink('BE')}`, { extra: [t.label], key: [['\\alpha\\triangle ABD', null]], runTime: 1.4 }));
  });

  beat('cancel', {
    learn: 'Twice a half is one. So the parallelogram\'s area is its base times its altitude: $\\alpha\\,\\text{▱}ABCD = AD \\cdot BE$.',
    teach: 'Watch 2 · ½ cancel out.',
    ask: 'Why does 2 · ½ · AD · BE become AD · BE?',
    answer: '2 · ½ = 1, so α▱ABCD = AD · BE.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, g = S.pg;
    await ctx.play(eq.remove('t'));
    await ctx.play(eq.replace('p', `${PG_A} = ${gold('AD')} \\cdot ${pink('BE')}`, { runTime: 1.2 }));
    await ctx.play(AnimGroup([g.cdb.fill(K.teal, { runTime: 0.6 }), g.abd.fill(K.teal, { runTime: 0.6 })]));
  });

  const PG_WORDS = 'a base\'s length times the length of the altitude drawn to it';
  const PG_THM = { name: 'Parallelogram Area Theorem', text: `Every parallelogram's area equals ${PG_WORDS}: $${A_} = ${gold('b')}\\,${pink('h')}$. Any side may be the base.` };
  beat('para-thm', {
    learn: `That's the *Parallelogram Area Theorem*: a parallelogram's area is ${PG_WORDS}.`,
    teach: 'Read the theorem on the card.',
    ask: 'What does the Parallelogram Area Theorem say?',
    answer: `Every parallelogram's area equals ${PG_WORDS}: α = b h, and any side may be the base.`,
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, PG_THM, 'bottom'));
    await ctx.play(cam(ctx, PG.still, ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // why any side may be the base: the altitude to AB, from D, and the same proof with the corners renamed
  beat('any-base', {
    learn: 'Any side can be the base. For AB, the altitude comes from D. Rename the corners so AB is called AD, and the same proof works.',
    teach: 'Watch the altitude from D to AB.',
    ask: 'Why may any side of a parallelogram be taken as its base?',
    answer: 'Rename the corners so the chosen side is AD; the same proof (diagonal, congruent triangles, Triangle Area Theorem) gives that base times the altitude drawn to it. For base AB the altitude comes from D.',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    await ctx.play(ShowPassingFlash(Line(PG.A, PG.B, { stroke: K.text, width: 2, z: 14 }), { color: K.text, strokeWidth: 7, runTime: 1 }));
    g.altAB = CH9.altitude(ctx.scene, PG.D, PG.A, PG.B, { color: K.text, width: 3, z: 14 });
    await ctx.play(g.altAB.show({ runTime: 1.1 }));
    await ctx.wait(0.8);
  });

  beat('para-num', {
    learn: 'Here the base is $AD = 6$ and the altitude is $BE = 3.5$, so $\\alpha\\,\\text{▱}ABCD = 6 \\cdot 3.5 = 21$ square units.',
    teach: 'Watch 6 and 3.5 fly into the formula.',
    ask: 'What is the area of ▱ABCD?',
    answer: 'AD = 6 and BE = 3.5, so α▱ABCD = 6 · 3.5 = 21 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, g = S.pg;
    await ctx.play(AnimGroup([S.card.hide(), fadeOf([g.altAB.mobs], 0.5)]));
    await ctx.play(cam(ctx, PG.still, eq.inset(), 0.6));
    g.l6 = lab(ctx, gold('6'), [0.6, PG.A[1]], 'below', { gap: 12 }); // right of E's name, under AD
    g.l35 = lab(ctx, pink('3.5'), [PG.B[0], -0.6], 'right', { gap: 8 });
    await ctx.play(AnimGroup([Write(g.l6, { runTime: 0.5 }), Write(g.l35, { runTime: 0.5 })]));
    await ctx.wait(0.3);
    await ctx.play(morphDown(ctx, eq, 'p', 'n', `${PG_A} = ${gold('6')} \\cdot ${pink('3.5')} = ${teal('21')}`, { extra: [g.l6, g.l35], key: [['AD', null], ['BE', null]], runTime: 1.4 }));
  });

  // ================================================================== slide the top side (live): same base, same altitude, same area
  const SPOTS = 3;
  beat('shear-drag', {
    learn: 'Drag the white dot at B along the dashed line to 3 spots, far apart. Watch the base, the altitude and the area.',
    teach: 'Drag the white dot at B to 3 spots.',
    ask: 'As the top side slides along its line, what happens to the base, the altitude and the area?',
    answer: 'Nothing: AD stays 6, BE stays 3.5 (the distance between the parallel lines), so the area stays 21 at every spot.',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    const gone = [S.eqs.mobs, g.ticks.map((t) => t.mobs), g.bd, g.abd.mobs, g.cdb.mobs, g.l6, g.l35];
    await ctx.play(fadeOf(gone, 0.5));
    S.eqs = null;
    g.track = Line([PG.xMin - 0.3, PG.y], [PG.xMax + 6.3, PG.y], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'b', tex: 'AD', color: K.gold, dp: 1, value: () => PG.AD, max: 10 },
      { id: 'h', tex: 'BE', color: K.pink, dp: 1, value: () => g.alt.len(), max: 10 },
      { id: 'a', tex: '\\alpha\\,\\text{▱}ABCD', color: K.teal, dp: 1, value: () => PT.pgArea(g.B[0]), max: 99.9 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    S.counter = T(`spots tried: 0 of ${SPOTS}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, PG.box, ins(ro.inset(), counterIns(ctx)), 0.8), g.reg.fill(K.teal, { opacity: 0.25, runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(g.track, { runTime: 0.8 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const spots = [];
    const spread = () => { const xs = [PG.B[0], ...spots]; return Math.max(...xs) - Math.min(...xs); };
    const doneNow = () => spots.length >= SPOTS && spread() >= 3;
    const h = (S.handle = CH9.handle(ctx.scene, g.B, {
      id: 'B', label: 'The white dot at B: drag it along the dashed line', project: (q) => [q[0], PG.y], bounds: [PG.xMin, PG.y, PG.xMax, PG.y], keyStep: 0.5,
      onRelease: (v) => {
        if (spots.every((x) => Math.abs(x - v[0]) > 0.4) && Math.abs(v[0] - PG.B[0]) > 0.4) spots.push(v[0]);
        ctx.store.B = v.slice(); ctx.store.n = spots.length;
        S.counter.setContent(`spots tried: ${Math.min(spots.length, SPOTS)} of ${SPOTS}`);
        try {
          if (doneNow()) tell(ctx, 'At every spot $AD$ stayed 6 and $BE$ stayed 3.5, so the area stayed 21. Same base, same altitude, same area.', 'The area never changed.');
          else if (spots.length >= SPOTS) tell(ctx, 'Now try a spot farther along, so the spots spread at least 3 units apart.', 'Now drag B farther along its line.');
        } catch (e) { /* the beat has moved on */ }
        ctx.poke();
      },
    }));
    h.on((v) => { g.B = v.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.B) h.setDraft(ctx.store.B);
      S.counter.setContent(`spots tried: ${Math.min(ctx.store.n || 0, SPOTS)} of ${SPOTS}`);
      h.lock();
      return;
    }
    await ctx.explore({ done: doneNow, progress: () => spots.length });
    h.lock();
    await moveOn(ctx);
  });

  const PERIM_OPTS = [{ id: 'same', text: 'It stays the same' }, { id: 'grows', text: 'It grows' }, { id: 'shrinks', text: 'It shrinks' }];
  const PERIM_SAY = {
    grows: 'It grows. $AD$ and BC stay 6, but AB and CD get longer as they lean. Same area, more perimeter.',
    same: 'The area stayed the same, not the perimeter. AB and CD get longer as they lean, so $\\rho$ grows.',
    shrinks: 'AB and CD can\'t be shorter than the altitude, 3.5, their length when upright. Leaning makes them longer, so $\\rho$ grows.',
  };
  beat('perim-guess', {
    learn: 'Leaning the dashed rectangle into ▱ABCD kept its area. What does leaning do to its perimeter $\\rho$, the distance all the way around?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Leaning a rectangle into a parallelogram keeps its area. What happens to its perimeter?',
    answer: 'It grows: AD and BC stay 6, but AB and CD lengthen as they lean (19 upright, about 24.2 at the far lean).',
  }, async (ctx) => {
    ctx.say();
    const g = S.pg;
    await ctx.play(AnimGroup([fadeOf([S.counter, g.track], 0.4), S.handle.hide()]));
    // lean it clearly, wherever the learner left it, so the dashed rectangle is easy to compare
    await ctx.play(tween(g.B, { 0: -1 }, { runTime: 0.8 }));
    g.ghost = Poly([PG.A, PG.D, [PG.D[0], PG.y], [PG.A[0], PG.y]], { closed: true, stroke: K.muted, width: 2, dash: '7 6', z: 7 });
    const w = (S.opts = options(ctx, PERIM_OPTS));
    await ctx.play(cam(ctx, PG.box, ins(S.ro.inset(), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(Create(g.ghost, { runTime: 0.9 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'grows' });
    tell(ctx, PERIM_SAY[pick] || PERIM_SAY.grows, 'The perimeter grows.');
    await ctx.play(w.reveal('grows'));
    // the readout gains the perimeter, and the top slides from upright to the far lean
    const old = S.ro;
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'b', tex: 'AD', color: K.gold, dp: 1, value: () => PG.AD, max: 10 },
      { id: 'h', tex: 'BE', color: K.pink, dp: 1, value: () => g.alt.len(), max: 10 },
      { id: 'a', tex: '\\alpha\\,\\text{▱}ABCD', color: K.teal, dp: 1, value: () => PT.pgArea(g.B[0]), max: 99.9 },
      { id: 'p', tex: '\\rho', color: K.violet, dp: 1, value: () => PT.pgPerim(g.B[0]), max: 99.9 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    await ctx.play(AnimGroup([old.hide(), ro.show(), cam(ctx, PG.box, ins(ro.inset(), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(tween(g.B, { 0: PG.A[0] }, { runTime: 1.2 }));
    await ctx.play(tween(g.B, { 0: PG.xMax }, { runTime: 2 }));
    await ctx.wait(1);
  });

  // ================================================================== trapezoid ABCD
  const TZ = PT.TZ;
  function buildTZ(ctx) {
    const z = (S.tz = { C: TZ.C.slice() });
    const C = () => z.C;
    z.Cf = C;
    z.reg = region(ctx, () => [TZ.A, TZ.B, C(), TZ.D]);
    z.ad = seg(TZ.A, TZ.D, K.gold);
    z.bc = seg(TZ.B, C, K.lav);
    z.names = [vname(ctx, 'A', TZ.A, 215), vname(ctx, 'B', TZ.B, 125), vname(ctx, 'C', C, 60), vname(ctx, 'D', TZ.D, -35)];
    z.alt = CH9.altitude(ctx.scene, TZ.B, TZ.A, TZ.D, { color: K.pink, width: 4, z: 14, foot: { name: 'E', size: nameSize(ctx), nameDeg: -90 } });
    z.lb = lab(ctx, gold('b'), mid(TZ.E, TZ.D), 'below', { gap: 10, size: nameSize(ctx) });
    z.la = lab(ctx, lav('a'), () => mid(TZ.B, C()), 'above', { gap: 8, size: nameSize(ctx) });
    z.lh = lab(ctx, pink('h'), [TZ.B[0], -0.25], 'left', { gap: 8, size: nameSize(ctx) });
    return z;
  }
  beat('trapezoid', {
    learn: 'Now a *trapezoid*, ABCD: just one pair of its sides is parallel, its *bases*. Here they are $\\overline{AD}$ along the bottom and $\\overline{BC}$ along the top.',
    teach: 'Watch the two bases, AD and BC, light up.',
    ask: 'What are the bases of trapezoid ABCD?',
    answer: 'Its one pair of parallel sides: AD along the bottom and BC along the top.',
  }, async (ctx) => {
    ctx.tint([['BC', K.lav, 'tex']]);
    await ctx.play(AnimGroup([S.opts.hide(), S.ro.hide()]));
    await wipe(ctx);
    ctx.say();
    const z = buildTZ(ctx);
    camNow(ctx, TZ.still);
    await ctx.play(Create(z.reg.line, { runTime: 1.1 }));
    addRegion(ctx, z.reg);
    await ctx.play(LaggedStart(z.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(Create(z.ad, { runTime: 0.7 }));
    await ctx.play(Create(z.bc, { runTime: 0.7 }));
  });

  beat('trap-height', {
    learn: 'Call the bases\' lengths $b$ and $a$, and the length of an altitude between them $h$.',
    teach: 'Watch the letters b, a and h appear.',
    ask: 'What do the letters a, b and h stand for?',
    answer: 'b and a are the lengths of the bases AD and BC; h is the length of the altitude BE between them.',
  }, async (ctx) => {
    ctx.tint([['a', K.lav, 'tex'], ['b', K.gold, 'tex'], ['h', K.pink, 'tex']]);
    ctx.say();
    const z = S.tz;
    await ctx.play(AnimGroup([Write(z.lb, { runTime: 0.5 }), Write(z.la, { runTime: 0.5 })]));
    await ctx.play(z.alt.show({ runTime: 1 }));
    await ctx.play(Write(z.lh, { runTime: 0.5 }));
  });

  const TRAP_OPTS = [
    { id: 'ah', text: 'a \\cdot h', tex: true },
    { id: 'bh', text: 'b \\cdot h', tex: true },
    { id: 'half', text: '\\tfrac12 \\cdot h\\,(a + b)', tex: true },
    { id: 'full', text: 'h\\,(a + b)', tex: true },
  ];
  const TRAP_SAY = {
    half: 'Right: $\\tfrac12 \\cdot h\\,(a + b)$, half the altitude times the sum of the bases. The next steps prove it.',
    ah: '$a \\cdot h$ is too small: it leaves out the parts beyond the short base. The area is $\\tfrac12 \\cdot h\\,(a + b)$.',
    bh: '$b \\cdot h$ is a parallelogram on the long base, too big. The area is $\\tfrac12 \\cdot h\\,(a + b)$.',
    full: '$h\\,(a + b)$ is even more than $b \\cdot h$, the rectangle on the long base, which already holds the whole trapezoid. The area is $\\tfrac12 \\cdot h\\,(a + b)$.',
  };
  beat('trap-guess', {
    learn: 'What is the trapezoid\'s area, written with $a$, $b$ and $h$?',
    teach: 'Tap one of the four formulas below.',
    ask: 'Which is the trapezoid\'s area: a · h, b · h, ½ · h(a + b) or h(a + b)?',
    answer: '½ · h(a + b), half the altitude times the sum of the bases. a · h is too small, b · h too big, h(a + b) twice too big.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, TRAP_OPTS));
    await ctx.play(cam(ctx, TZ.still, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    tell(ctx, TRAP_SAY[g] || TRAP_SAY.half, 'The area is ½\u00a0·\u00a0h(a\u00a0+\u00a0b).');
    await ctx.play(w.reveal('half'));
    await ctx.wait(1.5);
  });

  // ---------------------------------------------------------------- the proof: the need, the idea (DF), the sum
  beat('trap-need', {
    learn: 'The parallelogram\'s trick fails here. Diagonal $\\overline{BD}$ still cuts ABCD into two triangles, but $\\triangle CDB$ is smaller, so they aren\'t congruent.',
    teach: 'Watch diagonal BD split the trapezoid.',
    ask: 'Why can\'t the trapezoid\'s area be found by doubling one triangle?',
    answer: 'BD cuts it into △ABD and △CDB, but they aren\'t congruent (△CDB is smaller), so their areas differ.',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, TZ.still, null, 0.8)]));
    z.bd = seg(TZ.B, TZ.D, K.muted, { width: 2, z: 12 });
    await ctx.play(Create(z.bd, { runTime: 0.8 }));
    z.abd = region(ctx, [TZ.A, TZ.B, TZ.D], { width: 0, fill: K.teal, fillOpacity: 0.3, z: 8 });
    z.cdb = region(ctx, () => [z.Cf(), TZ.D, TZ.B], { width: 0, fill: K.lav, fillOpacity: 0.3, z: 8 });
    await ctx.play(FadeIn(z.abd.fillMob, { runTime: 0.7 }));
    await ctx.play(FadeIn(z.cdb.fillMob, { runTime: 0.7 }));
    await ctx.play(z.cdb.flash());
  });

  beat('trap-idea', {
    learn: 'So add their areas instead. $\\triangle ABD$\'s base and altitude are already drawn. $\\triangle CDB$ has base $\\overline{BC}$. Where is its altitude?',
    teach: 'Think: where is △CDB\'s altitude?',
    ask: '△CDB has base BC. Where is its altitude to that base?',
    answer: 'It runs from D, the corner across from BC, to line BC at a right angle; it lands on BC extended past C.',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    await ctx.play(AnimGroup([z.abd.flash({ runTime: 1 }), ShowPassingFlash(z.ad, { color: K.gold, strokeWidth: 8, runTime: 1 }), ShowPassingFlash(z.alt.seg.line, { color: K.pink, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(AnimGroup([z.cdb.flash({ runTime: 1 }), ShowPassingFlash(z.bc, { color: K.lav, strokeWidth: 8, runTime: 1 })]));
    z.q = lab(ctx, '?', [TZ.F[0] - 0.9, 0], null, { color: K.muted, size: ctx.narrow ? 26 : 30 });
    await ctx.play(Write(z.q, { runTime: 0.5 }));
    await ctx.wait(1.2);
  });

  beat('trap-perp', {
    learn: 'It must meet line $BC$ at a right angle. So extend $\\overline{BC}$ past C and draw $\\overline{DF}$ from D straight up to it, meeting it at F.',
    teach: 'Watch DF rise from D to line BC, extended.',
    ask: 'Where is the altitude of △CDB to base BC?',
    answer: 'DF, from D to F on line BC extended past C, meeting it at a right angle.',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    await ctx.play(FadeOut(z.q, { runTime: 0.4 }));
    z.df = CH9.altitude(ctx.scene, TZ.D, TZ.B, z.Cf, { color: K.pink, width: 4, z: 14, foot: { name: 'F', size: nameSize(ctx), nameDeg: 60 } });
    await ctx.play(z.df.show({ runTime: 1.3 }));
  });

  beat('trap-equal', {
    learn: '$\\overline{BE}$ and $\\overline{DF}$ both join the same two parallel lines at right angles. So $DF = BE$, by the Equal Perpendiculars Theorem.',
    teach: 'Watch BE and DF get matching marks.',
    ask: 'Why is DF equal to BE?',
    answer: 'Both are perpendicular segments joining the parallel lines AD and BC, so by the Equal Perpendiculars Theorem DF = BE.',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, TZ.still, eq.inset(), 0.8));
    z.ticks = [CH5.ticks(ctx.scene, TZ.B, TZ.E, 1, { color: K.text, at: 0.3 }), CH5.ticks(ctx.scene, TZ.D, TZ.F, 1, { color: K.text, at: 0.3 })];
    await ctx.play(AnimGroup([...z.ticks.map((t) => t.show()), ShowPassingFlash(z.alt.seg.line, { color: K.pink, strokeWidth: 8, runTime: 1 }), ShowPassingFlash(z.df.seg.line, { color: K.pink, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(eq.add(`${pink('DF')} = ${pink('BE')}`, { id: 'de' }).anim);
  });

  const TZ_A = `${A_} ABCD`;
  beat('trap-sum', {
    learn: 'By the Area Postulate, the trapezoid\'s area is the sum of the two triangles\' areas, each one half of its base times its altitude.',
    teach: 'Watch the two areas add up.',
    ask: 'What does the Area Postulate give for the trapezoid?',
    answer: 'αABCD = α△ABD + α△CDB = ½ · AD · BE + ½ · BC · DF.',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    await ctx.play(AnimGroup([z.abd.flash({ runTime: 0.8 }), z.cdb.flash({ runTime: 0.8 })]));
    await ctx.play(S.eqs.add(`${TZ_A} = ${half} \\cdot ${gold('AD')} \\cdot ${pink('BE')} + ${half} \\cdot ${lav('BC')} \\cdot ${pink('DF')}`, { id: 's' }).anim);
  });

  beat('trap-sub', {
    learn: 'Since $DF = BE$, put $BE$ in the place of $DF$. Now both terms share $\\tfrac12$ and $BE$.',
    teach: 'Watch BE take the place of DF.',
    ask: 'What changes when DF = BE is used?',
    answer: 'DF is replaced by BE: αABCD = ½ · AD · BE + ½ · BC · BE.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    // DF fades where it was, and BE flies down from the line DF = BE into its place
    await ctx.play(eq.replace('s', `${TZ_A} = ${half} \\cdot ${gold('AD')} \\cdot ${pink('BE')} + ${half} \\cdot ${lav('BC')} \\cdot ${pink('BE')}`, { extra: [eq.line('de')], key: [['DF', null]], runTime: 1.4 }));
  });

  beat('trap-factor', {
    learn: 'Take $\\tfrac12 \\cdot BE$ out front, the distributive property used backward, just as we did for triangles.',
    teach: 'Watch ½ · BE come out front.',
    ask: 'How do the two terms combine?',
    answer: 'Both have the factor ½ · BE, so by the distributive property αABCD = ½ · BE(AD + BC).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('s', `${TZ_A} = ${half} \\cdot ${pink('BE')}\\,(${gold('AD')} + ${lav('BC')})`, { runTime: 1.4 }));
  });

  beat('trap-letters', {
    learn: 'In the letters we chose, $BE$ is $h$, $\\overline{AD}$ is $b$ and $\\overline{BC}$ is $a$. So the area is $\\tfrac12 \\cdot h\\,(a + b)$.',
    teach: 'Watch BE, AD and BC become h, b and a.',
    ask: 'What is the trapezoid\'s area in the letters a, b and h?',
    answer: '½ · h(a + b), since BE = h, AD = b and BC = a.',
  }, async (ctx) => {
    ctx.tint([['AD', null], ['BC', null], ['BE', null]]); // at most three colors in the words: h, a and b
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('de'));
    await ctx.play(morphDown(ctx, eq, 's', 'l', `${TZ_A} = ${half} \\cdot ${pink('h')}\\,(${lav('a')} + ${gold('b')})`, { key: [['BE', 'h'], ['AD', 'b'], ['BC', 'a']], runTime: 1.4 }));
  });

  const TZ_WORDS = 'half of its altitude\'s length times the sum of its two bases\' lengths';
  const TZ_THM = { name: 'Trapezoid Area Theorem', text: `Every trapezoid's area equals ${TZ_WORDS}: ${'$'}{${A_} = \\tfrac12\\,${pink('h')}\\,(${lav('a')} + ${gold('b')})}$.` }; // braces keep the formula on one line
  beat('trap-thm', {
    learn: `That's the *Trapezoid Area Theorem*: a trapezoid's area is ${TZ_WORDS}.`,
    teach: 'Read the theorem on the card.',
    ask: 'What does the Trapezoid Area Theorem say?',
    answer: `Every trapezoid's area equals ${TZ_WORDS}: α = ½ h(a + b).`,
  }, async (ctx) => {
    ctx.tint([['AD', K.gold, 'tex'], ['BC', K.lav, 'tex'], ['BE', K.pink, 'tex']]);
    ctx.say();
    const card = (S.card = cardOf(ctx, TZ_THM, 'bottom'));
    await ctx.play(cam(ctx, TZ.still, ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  beat('trap-num', {
    learn: 'Here $b = 8$, $a = 3$ and $h = 3.5$. So the trapezoid\'s area is $\\tfrac12 \\cdot 3.5\\,(3 + 8) = 19.25$ square units.',
    teach: 'Watch 3.5, 3 and 8 fly into the formula.',
    ask: 'What is the area of the trapezoid?',
    answer: 'b = 8, a = 3 and h = 3.5, so αABCD = ½ · 3.5(3 + 8) = ½ · 3.5 · 11 = 19.25 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([S.card.hide(), eq.remove('s')]));
    await ctx.play(cam(ctx, TZ.still, eq.inset(), 0.6));
    const v = eq.add(`${gold('b')} = ${gold('8')},\\; ${lav('a')} = ${lav('3')},\\; ${pink('h')} = ${pink('3.5')}`, { id: 'v' });
    await ctx.play(v.anim);
    await ctx.wait(0.3);
    await ctx.play(morphDown(ctx, eq, 'l', 'n', `${TZ_A} = ${half} \\cdot ${pink('3.5')}\\,(${lav('3')} + ${gold('8')}) = ${teal('19.25')}`, { extra: [v.label], key: [['h', null], ['a', null], ['b', null]], runTime: 1.4 }));
    await ctx.play(AnimGroup([S.tz.abd.fill(K.teal, { opacity: 0.3, runTime: 0.6 }), S.tz.cdb.fill(K.teal, { opacity: 0.3, runTime: 0.6 })]));
  });

  // ================================================================== slide C (live): the formula holds a triangle and a parallelogram too
  beat('trap-morph', {
    learn: 'Drag the white dot at C along the dashed line, all the way left, then all the way right. Watch $a$ and the area.',
    teach: 'Drag the white dot at C to each end.',
    ask: 'What does the trapezoid become when its top base a shrinks to 0, and when it grows to b?',
    answer: 'At a = 0 a triangle (area 14 here); at a = b a parallelogram (area 28). Neither is a trapezoid any more.',
  }, async (ctx) => {
    ctx.tint([['AD', null], ['BC', null], ['BE', null]]);
    ctx.say();
    const z = S.tz;
    await ctx.play(fadeOf([S.eqs.mobs, z.df.mobs, z.ticks.map((t) => t.mobs)], 0.5));
    S.eqs = null;
    await ctx.play(AnimGroup([z.abd.fill(K.teal, { opacity: 0.3, runTime: 0.4 }), z.cdb.fill(K.lav, { opacity: 0.3, runTime: 0.4 })]));
    z.track = Line([TZ.cMin, TZ.y], [TZ.cMax + 0.3, TZ.y], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    const aNow = () => PT.tzA(z.C[0]);
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'a', tex: 'a', color: K.lav, dp: 2, value: aNow, max: 10 },
      { id: 'b', tex: 'b', color: K.gold, dp: 2, value: () => TZ.b, max: 10 },
      { id: 'h', tex: 'h', color: K.pink, dp: 2, value: () => TZ.h, max: 10 },
      { id: 'A', tex: '\\alpha ABCD', color: K.teal, dp: 2, value: () => CH9.area([TZ.A, TZ.B, z.C, TZ.D]), max: 99.99 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    let low = false, high = false;
    const cnt = () => `ends reached: ${(low ? 1 : 0) + (high ? 1 : 0)} of 2`;
    S.counter = T(cnt(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(cam(ctx, TZ.box, ins(ro.inset(), counterIns(ctx)), 0.8));
    await ctx.play(AnimGroup([Create(z.track, { runTime: 0.8 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const done = () => low && high;
    const h = (S.handle = CH9.handle(ctx.scene, z.C, {
      id: 'C', label: 'The white dot at C: drag it along the dashed line', project: (q) => [q[0], TZ.y], bounds: [TZ.cMin, TZ.y, TZ.cMax, TZ.y], keyStep: 0.5,
      onRelease: (v) => {
        const a = PT.tzA(v[0]);
        if (a <= 0.1) low = true;
        if (a >= 7.9) high = true;
        ctx.store.C = v.slice(); ctx.store.low = low; ctx.store.high = high;
        S.counter.setContent(cnt());
        try {
          if (done()) tell(ctx, 'At $a = 0$ it\'s a triangle; at $a = b$, a parallelogram. Neither end is a trapezoid. Does the formula still fit them?', 'A triangle and a parallelogram: does the formula fit?');
        } catch (e) { /* the beat has moved on */ }
        ctx.poke();
      },
    }));
    h.on((v) => { z.C = v.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.C) h.setDraft(ctx.store.C);
      low = !!ctx.store.low; high = !!ctx.store.high;
      S.counter.setContent(cnt());
      h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (low ? 1 : 0) + (high ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  // the two ends, put into the formula: a = 0 (C on B) and a = b (C at the far end)
  const TZ_F = `${TZ_A} = ${half} \\cdot ${pink('h')}\\,(${lav('a')} + ${gold('b')})`;
  beat('trap-tri', {
    learn: 'It does. With $a = 0$ the formula gives $\\tfrac12 \\cdot h\\,(0 + b) = \\tfrac12 \\cdot h\\,b$: half the base times the altitude, the triangle\'s area.',
    teach: 'Watch 0 take the place of a.',
    ask: 'What does the trapezoid formula give when a = 0?',
    answer: '½ · h(0 + b) = ½ · h b, half the base times the altitude: the Triangle Area Theorem (½ · 3.5 · 8 = 14 here).',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz;
    await ctx.play(AnimGroup([S.ro.hide(), S.handle.hide(), fadeOf([S.counter, z.track], 0.4)]));
    S.ro = null; S.handle = null;
    const eq = (S.eqs = eqsOf(ctx));
    // C lands on B: the top base and C's name go with it (triangle ABD has neither)
    await ctx.play(AnimGroup([cam(ctx, TZ.still, eq.inset(), 1), tween(z.C, { 0: TZ.cMin }, { runTime: 1 }), FadeOut([z.la, z.names[2]], { runTime: 0.6 })]));
    await ctx.play(eq.add(TZ_F, { id: 'f' }).anim);
    const v = eq.add(`${lav('a')} = ${lav('0')}`, { id: 'v' });
    await ctx.play(v.anim);
    await ctx.wait(0.3);
    await ctx.play(morphDown(ctx, eq, 'f', 'z', `${TZ_A} = ${half} \\cdot ${pink('h')}\\,(${lav('0')} + ${gold('b')}) = ${half} \\cdot ${pink('h')}\\,${gold('b')}`, { extra: [v.label], key: [['a', null]], runTime: 1.4 }));
  });

  beat('trap-para', {
    learn: 'With $a = b$ it gives $\\tfrac12 \\cdot h\\,(b + b) = h\\,b$: the base times the altitude, the parallelogram\'s area. One formula fits all three shapes.',
    teach: 'Watch b take the place of a.',
    ask: 'What does the trapezoid formula give when a = b?',
    answer: '½ · h(b + b) = ½ · h · 2b = h b, base times altitude: the Parallelogram Area Theorem (3.5 · 8 = 28 here).',
  }, async (ctx) => {
    ctx.say();
    const z = S.tz, eq = S.eqs;
    await ctx.play(AnimGroup([eq.remove('z'), eq.remove('v')]));
    await ctx.play(AnimGroup([cam(ctx, TZ.box, eq.inset(), 1.4), tween(z.C, { 0: TZ.cMax }, { runTime: 1.4 })]));
    await ctx.play(FadeIn([z.names[2], z.la], { runTime: 0.5 }));
    const v = eq.add(`${lav('a')} = ${gold('b')}`, { id: 'v' });
    await ctx.play(v.anim);
    await ctx.wait(0.3);
    await ctx.play(morphDown(ctx, eq, 'f', 'z', `${TZ_A} = ${half} \\cdot ${pink('h')}\\,(${gold('b')} + ${gold('b')}) = ${pink('h')}\\,${gold('b')}`, { extra: [v.label], key: [['a', null]], runTime: 1.4 }));
  });

  // ================================================================== your turn: parallelograms RAVE and HOLS, equal perimeters
  const PS = PT.PGS;
  // one parallelogram: its region, names, base (gold), slanted side, altitude from the top-left corner (pink) and ρ above it
  function buildPg(ctx, key) {
    const sp = PS[key], P = PT.cornersOf(sp, PT.pgsAt(ctx.narrow)[key]);
    const g = { key, sp, P };
    g.reg = region(ctx, P);
    g.names = [vname(ctx, key[0], P[0], 225), vname(ctx, key[1], P[1], -45), vname(ctx, key[2], P[2], 45), vname(ctx, key[3], P[3], 135)];
    g.alt = CH9.altitude(ctx.scene, P[3], P[0], P[1], { color: K.pink, width: 3, z: 14 });
    g.lb = lab(ctx, gold(String(sp.base)), mid(P[0], P[1]), 'below', { gap: 10 });
    g.ls = lab(ctx, String(sp.side), mid(P[0], P[3]), 'left', { gap: 10 });
    g.lh = lab(ctx, pink(String(sp.alt)), [P[3][0], P[0][1] + sp.alt * 0.55], 'right', { gap: 8 });
    g.lp = lab(ctx, `${violet('\\rho')} = ${sp.perim}`, [(P[0][0] + P[2][0]) / 2, P[2][1]], 'above', { gap: 16 });
    return g;
  }
  async function drawPgs(ctx, gs) {
    await ctx.play(AnimGroup(gs.map((g) => Create(g.reg.line, { runTime: 0.9 }))));
    for (const g of gs) addRegion(ctx, g.reg);
    await ctx.play(AnimGroup(gs.flatMap((g) => [...g.names, g.lb, g.ls].map((m) => Write(m, { runTime: 0.5 })))));
    await ctx.play(AnimGroup(gs.flatMap((g) => [g.alt.show({ runTime: 0.7 }), Write(g.lh, { runTime: 0.5 })])));
    await ctx.play(AnimGroup(gs.map((g) => Write(g.lp, { runTime: 0.6 }))));
  }
  // the two area lines sit above the pair, so the pair can use the stage's full width
  const pgEqs = (ctx) => eqsOf(ctx, { place: 'top', align: 'center', reserve: 2 });
  const pgArea = (g) => `${A_}\\,\\text{▱}${g.key} = ${gold(String(g.sp.base))} \\cdot ${pink(String(g.sp.alt))} = ${teal(String(g.sp.area))}`;
  const YT_OPTS = [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No, not always' }, { id: 'rect', text: 'Only for rectangles' }];
  const YT_SAY = {
    no: 'Right. Both perimeters are 20, but $\\alpha\\,\\text{▱}RAVE = 6 \\cdot 3 = 18$ and $\\alpha\\,\\text{▱}HOLS = 7 \\cdot 2 = 14$.',
    yes: 'Tempting, but no. Both perimeters are 20, yet $\\alpha\\,\\text{▱}RAVE = 6 \\cdot 3 = 18$ and $\\alpha\\,\\text{▱}HOLS = 7 \\cdot 2 = 14$.',
    rect: 'Rectangles fail too: 6 by 4 and 5 by 5 both have perimeter 20, but areas 24 and 25. And here the areas are 18 and 14.',
  };
  beat('your-turn', {
    learn: 'Your turn. ▱RAVE and ▱HOLS both have perimeter $\\rho = 20$. If two parallelograms have equal perimeters, must their areas be equal?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Parallelograms RAVE and HOLS both have perimeter 20. Must parallelograms with equal perimeters have equal areas?',
    answer: 'No: αRAVE = 6 · 3 = 18 but αHOLS = 7 · 2 = 14, although both perimeters are 20.',
  }, async (ctx) => {
    ctx.tint([['a', null], ['b', null], ['h', null]]);
    await wipe(ctx);
    ctx.say();
    const gs = (S.pgs = ['RAVE', 'HOLS'].map((k) => buildPg(ctx, k)));
    const eq = (S.eqs = pgEqs(ctx));
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, PT.pgsBox(ctx.narrow), ins(eq.inset(), { bottom: w.inset().bottom }));
    await drawPgs(ctx, gs);
    await ctx.play(w.show());
    const ans = await ctx.ask(w, { default: 'no' });
    tell(ctx, YT_SAY[ans] || YT_SAY.no, 'Same perimeter, different areas.');
    await ctx.play(w.reveal('no'));
    for (const [i, g] of gs.entries()) {
      await ctx.play(AnimGroup([eq.add(pgArea(g), { id: `a${i}` }).anim, g.reg.fill(K.teal, { opacity: 0.25, runTime: 0.8 })]));
    }
    await ctx.wait(1.5);
  });

  // ================================================================== why: the hinged 6-by-4 frame keeps ρ, not α
  const FR = PT.FRAME;
  function buildFrame(ctx) {
    const f = (S.fr = { phi: FR.phi0 });
    const P = () => PT.framePts(f.phi);
    f.line = livePoly(() => { const p = P(); return [p.A, p.B, p.C, p.D]; }, { width: 3, z: 12 });
    f.fill = region(ctx, () => { const p = P(); return [p.A, p.B, p.C, p.D]; }, { width: 0, fill: K.teal, fillOpacity: 0.25, z: 8 });
    f.hinges = ['A', 'B', 'C', 'D'].map((k) => { const d = new Dot(P()[k], { r: 5.5, style: { fill: '#000000', stroke: K.muted, width: 2 }, z: 16 }); d.addUpdater(() => { d.p = P()[k]; }); return d; });
    const sz = ctx.narrow ? 16 : 18;
    f.l6 = lab(ctx, '6', mid(FR.A, FR.D), 'below', { gap: 12, size: sz });
    f.l4 = lab(ctx, '4', () => mid(P().A, P().B), 'left', { gap: 12, size: sz });
    return f;
  }
  beat('your-turn-why', {
    learn: 'A 6-by-4 frame hinged at its corners keeps $\\rho = 20$ as it leans. Its altitude falls from 4 to 3, so its area falls from 24 to 18: ▱RAVE.',
    teach: 'Watch the hinged frame lean.',
    ask: 'A hinged 6-by-4 frame leans over. What happens to its perimeter and its area?',
    answer: 'The perimeter stays 20, since the sides keep their lengths. The altitude, the shortest way down, falls below 4, so the area 6 · h shrinks: at altitude 3 it is 18, the shape of RAVE.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await wipe(ctx);
    const f = buildFrame(ctx);
    const P = () => PT.framePts(f.phi);
    f.alt = CH9.altitude(ctx.scene, () => P().B, FR.A, FR.D, { color: K.pink, width: 4, z: 14 });
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'h', tex: '\\text{altitude}', color: K.pink, dp: 1, value: () => PT.frameAlt(f.phi), max: 10 },
      { id: 'p', tex: '\\rho', color: K.violet, dp: 1, value: () => PT.framePerim(), max: 99.9 },
      { id: 'a', tex: '\\alpha', color: K.teal, dp: 1, value: () => PT.frameArea(f.phi), bar: { max: 24 }, max: 99.9 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    camNow(ctx, FR.leanBox, ro.inset());
    await ctx.play(Create(f.line, { runTime: 1 }));
    ctx.scene.add(f.fill.fillMob);
    await ctx.play(AnimGroup([LaggedStart(f.hinges.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }), Write(f.l6, { runTime: 0.5 }), Write(f.l4, { runTime: 0.5 })]));
    // a gray arrow above the top side: the push
    const y = FR.A[1] + FR.side + 0.45, x0 = FR.A[0] + 0.3, x1 = x0 + 1.6;
    f.push = [Line([x0, y], [x1, y], { stroke: K.muted, width: 2, z: 12 }), Poly([[x1 - 0.3, y + 0.2], [x1, y], [x1 - 0.3, y - 0.2]], { closed: false, stroke: K.muted, width: 2, z: 12 })];
    await ctx.play(AnimGroup([...f.push.map((m) => Create(m, { runTime: 0.6 })), f.alt.show({ runTime: 0.8 }), ro.show()]));
    await ctx.play(fadeOf(f.push, 0.4));
    await ctx.play(tween(f, { phi: FR.phi1 }, { runTime: 2.8 }));
    await ctx.play(ro.flash('a'));
  });

  // ================================================================== the reverse: RAVE and VERD, equal areas
  beat('two-ways', {
    learn: 'The reverse fails too. ▱VERD has the same area as ▱RAVE, $9 \\cdot 2 = 18$, but its perimeter is $\\rho = 23$, not 20.',
    teach: 'Compare ▱RAVE and ▱VERD.',
    ask: 'If two parallelograms have equal areas, must they have equal perimeters?',
    answer: 'No: RAVE and VERD both have area 18 (6 · 3 and 9 · 2), but perimeters 20 and 23. The sliding top side showed it too: the area stayed 21 while ρ grew.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.ro.hide());
    S.ro = null;
    await wipe(ctx);
    const gs = (S.pgs = ['RAVE', 'VERD'].map((k) => buildPg(ctx, k)));
    const eq = (S.eqs = pgEqs(ctx));
    camNow(ctx, PT.pgsBox(ctx.narrow), eq.inset());
    await drawPgs(ctx, gs);
    await ctx.play(AnimGroup(gs.map((g, i) => eq.add(pgArea(g), { id: `a${i}` }).anim).concat(gs.map((g) => g.reg.fill(K.teal, { opacity: 0.25, runTime: 0.8 })))));
    await ctx.play(AnimGroup(gs.map((g) => Indicate(g.lp, { scale: 1.3, runTime: 0.9 }))));
  });

  // ================================================================== the fish again (hook resolved)
  const RESOLVE_SAY = {
    same: 'Your guess was right: the fish are the same size, because every slanted cell has the same area as its rectangle.',
    first: 'The first fish isn\'t bigger: each slanted cell keeps its rectangle\'s base and altitude, so its area. They\'re the same size.',
    slanted: 'The slanted fish isn\'t bigger: each slanted cell keeps its rectangle\'s base and altitude, so its area. They\'re the same size.',
  };
  beat('resolve', {
    learn: 'Back to the fish. Each slanted cell has the same base and altitude as its rectangle, so the same area. The fish are the same size.',
    teach: 'Watch matching cells pulse together.',
    ask: 'How do the two fish compare in size?',
    answer: 'They are the same size: each slanted cell is a parallelogram with the same base (1.5) and altitude (1.2) as its rectangle, so by the Parallelogram Area Theorem the same area.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const at = PT.fishAt(ctx.narrow);
    const g1 = (S.fish1 = buildFish(ctx, at.first, FI.v)), g2 = (S.fish2 = buildFish(ctx, at.second, FI.lean));
    const w = (S.opts = options(ctx, SIZE_OPTS));
    w.setDraft(S.sizeGuess || 'same');
    w.lock();
    camNow(ctx, PT.fishBox(ctx.narrow), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([g1.grid.showLines({ runTime: 0.9 }), g2.grid.showLines({ runTime: 0.9 }), Create(g1.frame, { runTime: 0.9 }), Create(g2.frame, { runTime: 0.9 })]));
    await ctx.play(AnimGroup([g1.body.show({ runTime: 1 }), g2.body.show({ runTime: 1 }), FadeIn([g1.eye, g2.eye], { runTime: 0.5 }), w.show()]));
    for (const [i, j] of FI.pairs) await ctx.play(AnimGroup([g1.grid.highlight(i, j, { color: K.teal, runTime: 0.8 }), g2.grid.highlight(i, j, { color: K.teal, runTime: 0.8 })]));
    await ctx.play(w.reveal('same'));
    const g = S.sizeGuess || 'same';
    if (!ctx.rebuilding) { await ctx.wait(1.2); tell(ctx, RESOLVE_SAY[g] || RESOLVE_SAY.same, 'The fish are the same size.'); }
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `Parallelogram Area Theorem: a parallelogram's area is ${PG_WORDS}, α = b h, for any base.`,
    `Trapezoid Area Theorem: a trapezoid's area is ${TZ_WORDS}, α = ½ h(a + b).`,
    'The same area doesn\'t mean the same perimeter, and the same perimeter doesn\'t mean the same area.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a parallelogram\'s area is base times altitude, a trapezoid\'s is ½\u00a0·\u00a0h(a\u00a0+\u00a0b), and equal areas don\'t mean equal perimeters.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'The Parallelogram Area Theorem (α = b h, for any base), the Trapezoid Area Theorem (α = ½ h(a + b)), and that area and perimeter can change independently.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = listLines(ctx, KEEP);
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  const TE = PT.TEASE;
  beat('teaser', {
    learn: 'Next: a plan to signal Mars with a giant right triangle and a square on each of its sides.',
    teach: 'Next: Pythagorean Theorem',
    ask: 'What figure was once proposed as a signal to Mars?',
    answer: 'A huge right triangle with a square on each side; the next lesson shows why it says something every mathematician would recognize.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, TE.box);
    const tri = Poly([TE.P, TE.Q, TE.R], { closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    const sq = [PT.squareOn(TE.P, TE.Q, TE.R), PT.squareOn(TE.R, TE.P, TE.Q), PT.squareOn(TE.Q, TE.R, TE.P)].map((p) => Poly(p, { closed: true, stroke: K.muted, width: 2, z: 10, join: 'round' }));
    await ctx.play(Create(tri, { runTime: 0.9 }));
    await ctx.play(LaggedStart(sq.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(sq.map((m) => ShowPassingFlash(m, { color: K.text, strokeWidth: 4, runTime: 1.4 }))));
  });

  root.LESSON = { title: 'Parallelograms and Trapezoids', beats, tint: TINT };
})(window);
