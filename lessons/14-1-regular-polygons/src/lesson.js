// "Regular Polygons": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (flakes) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture. HELD keeps the snowflake guess, which is judged at the end.
// Colors (figures.js): polygons, sides, circles, points and ticks white; radii gold; the apothem teal; central angles
// lavender; construction and ghost outlines gray. The learner's guess is yellow and the truth blue; green and red only mean
// right and wrong. Captions take the colors of what they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Arc, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Transform, Wait } = E;
  const FIG = root.FIG, K = FIG.K;
  const { FLAKES, HEX, TRI, QUAD, FAMILY, MORPH, PENT, NEED, YT, TEASER } = FIG;
  const P = PENT.P;
  const S = {};
  let HELD = {};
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
    reset();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const merge = (...ins) => { const o = {}; for (const i of ins) for (const k in (i || {})) o[k] = (o[k] || 0) + i[k]; return o; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  const dashed = (p, q, o = {}) => seg(p, q, Object.assign({ stroke: K.muted, width: 1.5, dash: '6 5', cap: 'butt', z: 3 }, o));
  const poly = (pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.white, width: 2, z: 6, join: 'miter' }, o));
  const fill = (pts, color = K.muted, op = 0.22) => new PathMob(pts, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: color, fillOpacity: op } });
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage (row k)
  const tagAt = (ctx, k = 0) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + (16 + 22 * k) * ctx.uiScale];
  const tagIns = (ctx, rows = 1) => ({ top: Math.ceil((10 + 22 * rows) * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted, k = 0) => Text(s, { space: 'hud', at: tagAt(ctx, k), align: 'left', size: ctx.narrow ? 14 : 16, color, z: 30 });
  // a point: a dot with its white name, heading nameDeg from it
  const point = (ctx, p, name, nameDeg = 225, o = {}) => {
    const dot = new Dot(pt(p), { r: o.r || 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z || 20 });
    const off = (o.gap || 15) * ctx.uiScale, a = nameDeg * Math.PI / 180;
    const lab = name ? label(ctx, CH8.nameTex(name), p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 }) : null;
    return { dot, lab, mobs: [dot, ...(lab ? [lab] : [])], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), ...(lab ? [Write(lab, { runTime: rt })] : [])]) };
  };
  const arcMobs = (a) => (a ? [a, a.parts && a.parts.wedge, a.parts && a.parts.label].filter(Boolean) : []);
  // an angle mark at v from the direction of p to the direction of q (the short way), white unless told
  const mark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 20 : 26, color: K.white, width: 1.8, label: '', size: ctx.narrow ? 13 : 16, labelGap: ctx.narrow ? 9 : 12, z: 12 }, o));
  const ticks = (ctx, p, q, n = 1, o = {}) => CH5.ticks(ctx.scene, p, q, n, Object.assign({ len: ctx.narrow ? 9 : 11, z: 14 }, o));
  const truthBox = (b) => new PathMob([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], { closed: true, stroke: K.truth, width: 2.5, z: 15, join: 'miter' });
  const deg = (d) => `${d}^{\\circ}`;
  const rm = (s) => `\\mathrm{${s}}`;
  // move a point's name to heading a (degrees), keeping its distance
  const nameTo = (ctx, p, a, gap = 21) => { if (!p || !p.lab) return; const off = gap * ctx.uiScale, r = a * Math.PI / 180; p.lab.dx = Math.cos(r) * off; p.lab.dy = -Math.sin(r) * off; };
  // the ring of five central-angle marks: small enough for O's name to sit outside it
  const cRpx = (ctx) => (ctx.narrow ? 18 : 22);
  const nameOf = (n) => CH14.name(n) || `regular ${n}-gon`;

  // ---------------------------------------------------------------- caption colors
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }

  // ================================================================== the snowflakes
  const FL = (ctx) => (ctx.narrow ? FLAKES.narrow : FLAKES.wide);
  const flakeMobs = (ctx, design, c, o = {}) => FIG.flake(design, c).map((p) => {
    const m = new PathMob(p.pts, { closed: !!p.closed, stroke: K.white, width: p.part === 'branch' ? lw(ctx) * 0.8 : lw(ctx), z: 4, join: 'round' });
    m.part = p.part;
    if (o.opacity != null) m.set({ opacity: o.opacity });
    return m;
  });
  const drawFlake = (ms, rt = 1) => Succession([
    LaggedStart(ms.filter((m) => m.part !== 'branch').map((m) => Create(m, { runTime: 0.5 * rt })), { lagRatio: 0.12 }),
    LaggedStart(ms.filter((m) => m.part === 'branch').map((m) => Create(m, { runTime: 0.35 * rt })), { lagRatio: 0.05 }),
  ]);
  // the hexagon through the middle flake's tips
  // the hexagon's frame: on a phone a tighter box, so the figure is not tiny
  const hexBox = (ctx) => (ctx.narrow ? [-4.1, -4.25, 4.1, 3.9] : HEX.box);
  const hexSides = (ctx) => HEX.tips.map((p, i) => seg(p, HEX.tips[(i + 1) % 6], { width: 2.5, z: 8 }));

  beat('flakes', {
    learn: 'A Vermont farmer photographed snowflakes through a microscope for many winters. No two look alike, yet they share a shape.',
    teach: 'Snowflakes from a farmer’s photographs.',
    ask: 'What do these snowflakes have in common?',
    answer: 'Each has six arms. Joining the tips of the arms gives a six-sided figure whose sides are all equal and whose angles are all equal.',
  }, async (ctx) => {
    reset();
    HELD = {};
    TINTED = new Set();
    ctx.say();
    const L = FL(ctx);
    frameNow(ctx, L.box);
    S.flakes = FLAKES.designs.map((d, i) => flakeMobs(ctx, d, L.centers[i]));
    S.note = words(ctx, FLAKES.note, L.note, K.muted, { width: ctx.narrow ? 240 : null, size: ctx.narrow ? 12 : 14 });
    await ctx.play(LaggedStart(S.flakes.map((ms) => drawFlake(ms)), { lagRatio: 0.45 }));
    await ctx.play(Write(S.note, { runTime: 0.8 }));
  });

  beat('hexagon', {
    learn: 'Join the six tips of a flake in order and you get a *hexagon*, a polygon with six sides. Every flake we drew makes one.',
    teach: 'Join the tips: a hexagon.',
    ask: 'What figure do the tips of a flake make?',
    answer: 'A hexagon: a polygon with six sides and six corners.',
  }, async (ctx) => {
    ctx.say();
    const side = [...S.flakes[0], ...S.flakes[2], S.note];
    await ctx.play(AnimGroup([fadeAll(side, 0.5), frame(ctx, hexBox(ctx), {}, 1)]));
    S.flake = S.flakes[1];
    S.flakes = null; S.note = null;
    S.hex = hexSides(ctx);
    await ctx.play(LaggedStart(S.hex.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.9 }));
    S.hexWord = words(ctx, 'hexagon', [0, -3.75], K.white, { size: ctx.narrow ? 14 : 17 });
    await ctx.play(Write(S.hexWord, { runTime: 0.6 }));
  });

  // ================================================================== the held guess: one circle through the six tips?
  const CQ_ITEMS = [{ id: 'all', text: 'Yes, one circle through all six' }, { id: 'some', text: 'One circle can catch only some' }, { id: 'none', text: 'No circle fits it at all' }];
  beat('circle-q', {
    learn: 'Could one circle pass through all six tips of this flake? Tap a box below. Your guess is kept, and we come back to it at the end.',
    teach: 'Tap a box under the flake: one circle?',
    ask: 'Could a single circle pass through all six tips of the flake?',
    answer: 'Yes. The flake’s hexagon is regular, and the lesson proves that one circle passes through all the corners of any regular polygon (answered at the end).',
  }, async (ctx) => {
    ctx.say();
    S.q = words(ctx, '?', [3.55, 2.55], K.muted, { size: ctx.narrow ? 22 : 28 }); // outside the hexagon, clear of the flake's arms
    await ctx.play(AnimGroup([fadeAll([S.hexWord], 0.4), FadeIn(S.q, { runTime: 0.5 })]));
    S.hexWord = null;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, CQ_ITEMS, { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, hexBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'all' });
    HELD.circle = g;
    say(ctx, 'Your guess is saved. To answer it, we first look closely at what makes this hexagon special.', 'Guess saved; we come back to it at the end.');
    S.opts = since(ctx, before);
    // the question mark stays as the open question; a slow pulse marks it as held
    await ctx.play(Succession([Indicate(S.q, { scale: 1.7, runTime: 1.2 }), Wait(0.8)]));
  });

  // ================================================================== equal sides, equal angles
  const SA_SAY = {
    both: 'Both. The ticks show six equal sides of 3, and the arcs show six equal angles of 120°.',
    sides: 'The sides are equal, and so are the angles: each one measures 120°. Look at the arcs at the corners.',
    angles: 'The angles are equal, each 120°, and so are the sides: each one measures 3. Look at the ticks on the sides.',
  };
  beat('sides-angles', {
    learn: 'Look at the hexagon’s six sides and six angles. What do they have in common? Tap a box below.',
    teach: 'Tap the box naming what is equal.',
    ask: 'What do the six sides and the six angles of the flake’s hexagon have in common?',
    answer: 'Both: the six sides are equal (each 3) and the six angles are equal (each 120°).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.opts, S.q], 0.4), ...S.flake.map((m) => Transform(m, { stroke: K.muted, opacity: 0.45 }, { runTime: 0.6 }))]));
    S.opts = null; S.q = null;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'sides', text: 'The six sides are equal' }, { id: 'angles', text: 'The six angles are equal' }, { id: 'both', text: 'Sides equal and angles equal' }],
      { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, hexBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'both' });
    say(ctx, SA_SAY[g] || SA_SAY.both, 'Equal sides, equal angles.');
    await ctx.play(w.reveal('both'));
    S.opts = since(ctx, before);
    const T = HEX.tips;
    S.hexTicks = T.map((p, i) => ticks(ctx, p, T[(i + 1) % 6], 1));
    S.hexLens = [0, 3].map((i) => {
      const m = FIG.mid(T[i], T[(i + 1) % 6]), d = Math.hypot(m[0], m[1]), off = ctx.narrow ? 0.55 : 0.45;
      return label(ctx, '3', [m[0] * (1 + off / d), m[1] * (1 + off / d)], K.white, { size: ctx.narrow ? 14 : 17 });
    });
    S.hexArcs = T.map((p, i) => mark(ctx, p, T[(i + 5) % 6], T[(i + 1) % 6], { label: deg(120) }));
    await ctx.play(LaggedStart(S.hexTicks.map((t) => t.show()), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.hexLens.map((l) => Write(l, { runTime: 0.5 }))));
    await ctx.play(LaggedStart(S.hexArcs.map((a) => a.show({ runTime: 0.5 })), { lagRatio: 0.2 }));
  });

  // ================================================================== convex
  beat('convex', {
    learn: 'It is also *convex*, as in the lesson on polygons: stretch any side into a line, and the whole hexagon stays on one side of it.',
    teach: 'Convex: no side’s line cuts it.',
    ask: 'Is the flake’s hexagon convex, and how can we tell?',
    answer: 'Yes. The line through any one of its sides leaves the whole hexagon on one side of it: no side’s line cuts through it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, hexBox(ctx), {}, 0.6)]));
    S.opts = null;
    const T = HEX.tips;
    for (const i of [0, 2, 4]) {
      const a = T[i], b = T[(i + 1) % 6], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L];
      const ln = dashed([a[0] - u[0] * 4, a[1] - u[1] * 4], [b[0] + u[0] * 4, b[1] + u[1] * 4], { z: 2 });
      await ctx.play(Create(ln, { runTime: 0.6 }));
      await ctx.play(Indicate(S.hex, { scale: 1.03, runTime: 0.5 }));
      await ctx.play(FadeOut(ln, { runTime: 0.3 }));
    }
  });

  // ================================================================== the definition
  beat('regular', {
    learn: 'Polygons like this are called *regular*: convex, equilateral (all sides equal) and equiangular (all angles equal).',
    teach: 'Regular: convex, equal sides, equal angles.',
    ask: 'What is a regular polygon?',
    answer: 'It is convex, with all its sides equal (equilateral) and all its angles equal (equiangular). The flake’s hexagon is one.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Regular polygon', text: 'A *regular polygon* is convex, and it is equilateral and equiangular: all its sides equal, all its angles equal.' }));
    await ctx.play(frame(ctx, hexBox(ctx), card.inset(), 0.8));
    await ctx.play(card.show());
  });

  // ================================================================== triangles: one brings the other
  beat('triangles', {
    learn: 'In a triangle, equal sides bring equal angles, and back (Isosceles Triangle Theorem). A triangle is always convex: equilateral is regular.',
    teach: 'Equilateral triangles are regular.',
    ask: 'Is every equilateral triangle regular?',
    answer: 'Yes. By the corollaries of the Isosceles Triangle Theorem, an equilateral triangle is also equiangular (each angle 60°), and a triangle is always convex.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TRI.box);
    const T = TRI.pts;
    S.tri = poly(T, { width: lw(ctx) });
    S.triTicks = T.map((p, i) => ticks(ctx, p, T[(i + 1) % 3], 1));
    S.triArcs = T.map((p, i) => mark(ctx, p, T[(i + 2) % 3], T[(i + 1) % 3], { label: deg(60) }));
    await ctx.play(Create(S.tri, { runTime: 1 }));
    await ctx.play(LaggedStart(S.triTicks.map((t) => t.show()), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.triArcs.map((a) => a.show({ runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== four sides: the rhombus
  const QL = (ctx) => (ctx.narrow ? QUAD.narrow : QUAD.wide);
  const FQ_SAY = {
    no: 'Right. This rhombus has four sides of 3, but two angles of 60° and two of 120°. Equilateral, not equiangular.',
    yes: 'This rhombus has four sides of 3, yet its angles are 60° and 120°. Equal sides did not force equal angles.',
  };
  beat('four-q', {
    learn: 'Now four sides. If a quadrilateral’s four sides are equal, must its four angles be equal too? Tap a box below.',
    teach: 'Tap Yes or No: equal angles too?',
    ask: 'If a quadrilateral has four equal sides, must its four angles be equal too?',
    answer: 'No. A rhombus with sides of 3 can have two angles of 60° and two of 120°: equilateral but not equiangular.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = QL(ctx);
    frameNow(ctx, L.rhBox);
    // a gray dashed outline with four equal sides stands for "any quadrilateral with four equal sides"
    const Q0 = L.square0;
    S.quad = poly(Q0, { stroke: K.muted, width: 1.8, dash: '7 5' });
    S.qTicks = Q0.map((p, i) => ticks(ctx, p, Q0[(i + 1) % 4], 1, { color: K.muted }));
    const c = FIG.mid(Q0[0], Q0[2]);
    S.qMark = words(ctx, '?', c, K.muted, { size: ctx.narrow ? 22 : 28 });
    await ctx.play(Create(S.quad, { runTime: 1 }));
    await ctx.play(AnimGroup([...S.qTicks.map((t) => t.show()), FadeIn(S.qMark, { runTime: 0.4 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'yes', text: 'Yes, the angles must be equal' }, { id: 'no', text: 'No, the angles can differ' }]);
    await ctx.play(frame(ctx, L.rhBox, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    say(ctx, FQ_SAY[g] || FQ_SAY.no, 'A rhombus: equal sides, unequal angles.');
    await ctx.play(w.reveal('no'));
    S.opts = since(ctx, before);
    // the "?" outline goes; a still rhombus with four sides of 3 is drawn in its place
    await ctx.play(fadeAll([S.quad, ...S.qTicks.flatMap((t) => t.mobs), S.qMark], 0.4));
    S.qMark = null;
    const R = L.rhombus;
    S.quad = poly(R, { width: lw(ctx) });
    S.qTicks = R.map((p, i) => ticks(ctx, p, R[(i + 1) % 4], 1));
    await ctx.play(Create(S.quad, { runTime: 0.9 }));
    await ctx.play(AnimGroup(S.qTicks.map((t) => t.show())));
    // the 120° corners are only 1.5 apart across the short diagonal: their labels sit close in, near their own corners
    S.qArcs = R.map((p, i) => mark(ctx, p, R[(i + 3) % 4], R[(i + 1) % 4], i % 2 ? { label: deg(120), rpx: ctx.narrow ? 13 : 17, labelGap: ctx.narrow ? 4 : 6 } : { label: deg(60) }));
    S.qLens = [0, 2].map((i) => {
      const m = FIG.mid(R[i], R[(i + 1) % 4]), ctr = FIG.mid(R[0], R[2]), d = FIG.dist(m, ctr), off = 0.45;
      return label(ctx, '3', [m[0] + (m[0] - ctr[0]) * off / d, m[1] + (m[1] - ctr[1]) * off / d], K.white, { size: ctx.narrow ? 14 : 17 });
    });
    await ctx.play(AnimGroup([...S.qArcs.map((a) => a.show({ runTime: 0.5 })), ...S.qLens.map((l) => Write(l, { runTime: 0.5 }))]));
  });

  beat('rectangle', {
    learn: 'And back: this rectangle’s four angles are equal, but its sides are 4 and 2. Equal sides and equal angles together make a square.',
    teach: 'Rectangle: no. Square: regular.',
    ask: 'Must an equiangular quadrilateral be regular? Which quadrilaterals are regular?',
    answer: 'No: a 4-by-2 rectangle has four right angles but unequal sides. Only a square is both equilateral and equiangular, so the regular quadrilaterals are the squares.',
  }, async (ctx) => {
    ctx.say();
    const L = QL(ctx);
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, L.box, {}, 0.9)]));
    S.opts = null;
    const Rc = L.rect;
    S.rect = poly(Rc, { width: lw(ctx) });
    S.rArcs = Rc.map((p, i) => mark(ctx, p, Rc[(i + 3) % 4], Rc[(i + 1) % 4], { rpx: ctx.narrow ? 11 : 13, width: 1.5 }));
    const below = FIG.mid(Rc[0], Rc[1]), right = FIG.mid(Rc[1], Rc[2]);
    S.rLens = [label(ctx, '4', [below[0], below[1] - 0.4], K.white, { size: ctx.narrow ? 14 : 17 }), label(ctx, '2', [right[0] + 0.35, right[1]], K.white, { size: ctx.narrow ? 14 : 17 })];
    await ctx.play(Create(S.rect, { runTime: 0.9 }));
    await ctx.play(AnimGroup([...S.rArcs.map((a) => a.show({ runTime: 0.4 })), ...S.rLens.map((l) => Write(l, { runTime: 0.5 }))]));
    const Sq = L.square;
    S.sq = poly(Sq, { width: lw(ctx) });
    S.sqTicks = Sq.map((p, i) => ticks(ctx, p, Sq[(i + 1) % 4], 1, { len: ctx.narrow ? 7 : 9 }));
    S.sqArcs = Sq.map((p, i) => mark(ctx, p, Sq[(i + 3) % 4], Sq[(i + 1) % 4], { rpx: ctx.narrow ? 8 : 10, width: 1.5 }));
    S.sqWord = words(ctx, 'regular', [FIG.mid(Sq[0], Sq[1])[0], Sq[0][1] - 0.45], K.white, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(Create(S.sq, { runTime: 0.7 }));
    await ctx.play(AnimGroup([...S.sqTicks.map((t) => t.show()), ...S.sqArcs.map((a) => a.show({ runTime: 0.4 })), Write(S.sqWord, { runTime: 0.5 })]));
  });

  // ================================================================== the family with 3 to 10 sides
  const FAM = (ctx) => (ctx.narrow ? FAMILY.narrow : FAMILY.wide);
  beat('family', {
    learn: 'Regular polygons with 3 to 10 sides. New names: a *heptagon* has 7 sides, an *octagon* 8, a *nonagon* 9 and a *decagon* 10.',
    teach: 'Regular polygons with 3 to 10 sides.',
    ask: 'What are regular polygons with 7, 8, 9 and 10 sides called?',
    answer: 'A regular heptagon (7 sides), a regular octagon (8), a regular nonagon (9) and a regular decagon (10). With 3 and 4 sides they are the equilateral triangle and the square.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const L = FAM(ctx);
    frameNow(ctx, L.box);
    S.fam = FAMILY.ns.map((n, i) => {
      const c = L.centers[i];
      const ng = CH14.ngon(ctx.scene, { c, r: FAMILY.r, n, width: lw(ctx), z: 4 });
      const lab = words(ctx, CH14.name(n), [c[0], c[1] + FAMILY.nameDy], K.white, { size: ctx.narrow ? 11 : 14 });
      return { ng, lab };
    });
    await ctx.play(LaggedStart(S.fam.map((f) => AnimGroup([f.ng.show({ runTime: 0.7 }), Write(f.lab, { runTime: 0.5 })])), { lagRatio: 0.35 }));
  });

  // ================================================================== more sides: toward a circle
  const MS_DONE = 'More and more like a circle. That is no accident: as we prove next, one circle passes through all the corners of any regular polygon.';
  const MS_DONE_T = 'It comes closer and closer to a circle.';
  const MS_STOPS = [3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24];
  beat('more-sides', {
    learn: 'Slide the white dot to give the polygon more sides. As the number of sides grows, what does it start to look like?',
    teach: 'Slide the white dot along the scale below.',
    ask: 'As a regular polygon gets more and more sides, what does it start to look like?',
    answer: 'A circle. This is no accident: one circle passes through all the corners of every regular polygon, as the lesson proves next.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.fam.slice(1).flatMap((f) => [...f.ng.mobs, f.lab]).concat([S.fam[0].lab]), 0.5));
    const tri0 = S.fam[0].ng;
    S.fam = null;
    const st = ctx.store;
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: MS_STOPS, start: 3, label: 'Slide to choose the number of sides n' }));
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: MORPH.c, r: MORPH.r, n: 3, width: lw(ctx), z: 4 }));
    S.nName = words(ctx, nameOf(3), MORPH.nameAt, K.white, { size: ctx.narrow ? 14 : 17 });
    S.count = tag(ctx, 'goal: reach 24 sides', K.muted, 0);
    const ins = merge(sl.inset(), tagIns(ctx, 1));
    await ctx.play(AnimGroup([FadeOut(tri0.mobs, { runTime: 0.6 }), frame(ctx, MORPH.box, ins, 0.9)]));
    await ctx.play(ng.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([sl.show(), Write(S.nName, { runTime: 0.5 }), Write(S.count, { runTime: 0.5 })]));
    if (ctx.rebuilding) {
      const v = st.n || 24;
      ng.setN(v); sl.setDraft(v); sl.lock();
      S.nName.setContent(nameOf(v)); S.count.setContent('24 sides reached');
      say(ctx, MS_DONE, MS_DONE_T);
      return;
    }
    let reached = false;
    sl.on(({ value }) => {
      st.n = value;
      ctx.scene.play(ng.toN(value));
      S.nName.setContent(nameOf(value));
      if (value === 24 && !reached) { reached = true; S.count.setContent('24 sides reached'); say(ctx, MS_DONE, MS_DONE_T); }
      ctx.poke();
    });
    await ctx.explore({ done: () => reached });
    sl.lock();
    await leave(ctx);
  });

  // ================================================================== the proof: one circle through the corners
  // the pentagon ABCDE, its corner dots, and the point O at its center
  function proofPent(ctx) {
    const ng = CH14.ngon(ctx.scene, { c: [0, 0], r: PENT.r, n: 5, names: PENT.names, size: nm(ctx), nameGap: ctx.narrow ? 10 : 13, width: lw(ctx), z: 4 });
    const dots = PENT.order.map((n) => new Dot(P[n], { r: 4, style: { fill: K.white, stroke: 'none' }, z: 18 }));
    return { ng, dots };
  }
  const corner = (n) => S.pent.dots[PENT.order.indexOf(n)];
  const PB = PENT.box;
  const pb = (ctx) => (ctx.narrow ? [-3.85, -3.45, 3.85, 3.9] : PB); // on a phone, a tighter box: a bigger pentagon
  beat('need', {
    learn: 'Take a regular pentagon ABCDE. We want to prove it is *cyclic*, as in the lesson on concyclic points: one circle passes through all its corners.',
    teach: 'Goal: one circle through every corner.',
    ask: 'What does it mean to prove the regular pentagon is cyclic?',
    answer: 'To show that one circle passes through all five of its corners.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const ng = S.ng;
    await ctx.play(AnimGroup([fadeAll([...S.slider.mobs, S.nName, S.count], 0.5), frame(ctx, pb(ctx), {}, 0.8)]));
    S.slider = null; S.nName = null; S.count = null;
    await ctx.play(ng.toN(5, { runTime: 0.8 }));
    await ctx.play(ng.toR(PENT.r, { runTime: 0.6 }));
    S.pent = proofPent(ctx);
    await ctx.play(S.pent.ng.show({ runTime: 0 }));
    ctx.scene.remove(...ng.mobs);
    S.ng = null;
    await ctx.play(AnimGroup([FadeIn(S.pent.dots, { runTime: 0.4 }), ...S.pent.ng.parts('name').map((m) => Write(m, { runTime: 0.5 }))]));
  });

  const NL_ = (ctx) => (ctx.narrow ? NEED.narrow : NEED.wide);
  beat('three-corners', {
    learn: 'Any three corners have a circle through them: the Circumcircle Theorem. But other corners can miss it, like this rhombus’s fourth corner.',
    teach: 'Three corners fit; a fourth may not.',
    ask: 'Why is it not enough to draw a circle through three of the corners?',
    answer: 'Some circle passes through any three corners (any triangle is cyclic), but the other corners need not lie on it: a rhombus that is not a square has a fourth corner off the circle through the other three.',
  }, async (ctx) => {
    ctx.say();
    const L = NL_(ctx);
    await ctx.play(frame(ctx, L.box, {}, 0.9));
    const rh = L.rh, cc = NEED.circle(rh);
    S.rh = poly(rh, { stroke: K.muted, width: 1.8, z: 5 });
    S.rhDots = rh.map((p) => new Dot(p, { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 6 }));
    S.rhCircle = new Arc(cc.c, cc.r, 0, 360, { n: 120, stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    await ctx.play(AnimGroup([Create(S.rh, { runTime: 0.8 }), FadeIn(S.rhDots, { runTime: 0.4 })]));
    await ctx.play(Create(S.rhCircle, { runTime: 1 }));
    await ctx.play(Indicate(S.rhDots[2], { scale: 2.4, runTime: 0.9 }));
  });

  const ID_SAY = {
    od: 'Yes. A circle is every point one radius from its center, so if OD = OA, then D is on the circle.',
    right: 'A right angle at D would not put D on the circle. What does: D exactly one radius from O, that is, OD = OA.',
    look: 'A drawing can be off by a hair. What settles it: a circle is every point one radius from O, so we need OD = OA.',
  };
  beat('idea', {
    learn: 'Here is the circle through A, B and C, with center O. How could we show that D lies on it too? Tap a box below.',
    teach: 'Tap a plan for putting D on the circle.',
    ask: 'The circle through A, B and C has center O. How could we show that D lies on it too?',
    answer: 'Show that OD equals the radius OA: a circle is the set of points one radius from its center, so OD = OA puts D on the circle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.rh, ...S.rhDots, S.rhCircle], 0.5), frame(ctx, pb(ctx), {}, 0.8)]));
    S.rh = null; S.rhDots = null; S.rhCircle = null;
    S.circle = new Arc([0, 0], PENT.r, 162, 522, { n: 180, stroke: K.white, width: 1.5, z: 2 });
    S.O = point(ctx, P.O, 'O', 342, { gap: 21 });
    await ctx.play(Create(S.circle, { runTime: 1.2 }));
    await ctx.play(S.O.show());
    await ctx.play(Indicate([corner('D'), corner('E')], { scale: 2.4, runTime: 0.9 }));
    // the segments the boxes name, drawn faint first: OA (a radius) and OD
    S.rad = { A: dashed(P.O, P.A, { width: 2, z: 8 }) };
    S.od = dashed(P.O, P.D, { width: 2, z: 8 });
    await ctx.play(AnimGroup([Create(S.rad.A, { runTime: 0.6 }), Create(S.od, { runTime: 0.6 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'od', text: 'Show that OD equals the radius OA' }, { id: 'right', text: 'Show that ∠ODC is a right angle' },
      { id: 'look', text: 'Trust how it looks in the drawing' }], { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, pb(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'od' });
    say(ctx, ID_SAY[g] || ID_SAY.od, 'Prove OD = OA.');
    await ctx.play(w.reveal('od'));
    S.opts = since(ctx, before);
    const m = FIG.mid(P.O, P.D);
    S.odQ = words(ctx, '?', [m[0] + 0.35, m[1] + 0.2], K.muted, { size: ctx.narrow ? 16 : 20 });
    // OA is a radius: it turns gold and solid; OD keeps its dash and gets a "?"
    await ctx.play(Transform(S.rad.A, { stroke: K.gold, width: 2.5 }, { runTime: 0.6 }));
    S.rad.A.set({ dash: null });
    await ctx.play(FadeIn(S.odQ, { runTime: 0.4 }));
  });

  // the equations beside the figure (right on a wide stage, on top on a narrow one)
  const eqsAt = (ctx) => CH8.eqs(ctx.scene, { place: ctx.narrow ? 'top' : 'right', width: ctx.narrow ? 260 : 300, size: ctx.narrow ? 15 : 19 });
  const pentFrame = (ctx, rt = 0.6) => frame(ctx, pb(ctx), S.eq ? S.eq.inset() : {}, rt);
  // the sliding n-gon has no names or circle, so on a phone its box hugs it: the central-angle label stays inside
  const ngBox = (ctx) => { const e = PENT.r + 0.35; return ctx.narrow ? [-e, -e, e, e] : PB; };

  // why two triangles: OD and OA are sides of △OCD and △OBA
  beat('two-triangles', {
    learn: 'OD is a side of △OCD, and OA is a side of △OBA. If we can prove those two triangles congruent, then OD = OA.',
    teach: 'Congruent triangles give OD = OA.',
    ask: 'How could two triangles help us show that OD = OA?',
    answer: 'OD is a side of △OCD and OA the matching side of △OBA. If the two triangles are congruent, their corresponding sides are equal, so OD = OA.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.opts, 0.4));
    S.opts = null;
    S.fOBA = fill([P.O, P.B, P.A], K.muted, 0.16);
    S.fOCD = fill([P.O, P.C, P.D], K.muted, 0.16);
    await ctx.play(pentFrame(ctx, 0.6));
    await ctx.play(FadeIn(S.fOCD, { runTime: 0.5 }));
    await ctx.play(Indicate(S.od, { scale: 1.06, runTime: 0.6 }));
    await ctx.play(FadeIn(S.fOBA, { runTime: 0.5 }));
    await ctx.play(Indicate(S.rad.A, { scale: 1.06, runTime: 0.6 }));
  });

  beat('circle-abc', {
    learn: 'Start with what we know. Draw the radii to B and C. Every radius of one circle has the same length, so these three are equal.',
    teach: 'Radii, so OA = OB = OC.',
    ask: 'Why are OA, OB and OC equal?',
    answer: 'They are radii of the circle through A, B and C, and every radius of a circle has the same length.',
  }, async (ctx) => {
    tints(ctx, [['radii', K.gold, 'text'], ['radius', K.gold, 'text']]);
    ctx.say();
    S.rad.B = seg(P.O, P.B, { stroke: K.gold, width: 2.5, z: 8 });
    S.rad.C = seg(P.O, P.C, { stroke: K.gold, width: 2.5, z: 8 });
    const q = (S.eq = eqsAt(ctx));
    q.add('r', `${rm('OA')} = ${rm('OB')} = ${rm('OC')}`);
    await ctx.play(pentFrame(ctx, 0.7));
    await ctx.play(LaggedStart([Create(S.rad.B, { runTime: 0.6 }), Create(S.rad.C, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(Indicate([S.rad.A, S.rad.B, S.rad.C], { scale: 1.05, runTime: 0.7 }));
    await ctx.play(q.show(['r']));
  });

  beat('isosceles', {
    learn: 'Now the angles at B and C. In △OBC, OB = OC, so the angles opposite them are equal: ∡1 = ∡2, by the Isosceles Triangle Theorem.',
    teach: 'OB = OC, so ∡1 = ∡2.',
    ask: 'Why is ∡1 = ∡2?',
    answer: 'In △OBC the sides OB and OC are equal radii, and by the Isosceles Triangle Theorem the angles opposite them, ∠1 at B and ∠2 at C, are equal.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAll([S.fOBA, S.fOCD], 0.4));
    S.fOBA = S.fOCD = null;
    S.fOBC = fill([P.O, P.B, P.C]);
    S.a1 = mark(ctx, P.B, P.O, P.C, { label: '1' });
    S.a2 = mark(ctx, P.C, P.B, P.O, { label: '2' });
    S.eq.add('eq12', '\\measuredangle 1 = \\measuredangle 2');
    await ctx.play(pentFrame(ctx, 0.5));
    await ctx.play(FadeIn(S.fOBC, { runTime: 0.6 }));
    await ctx.play(AnimGroup([S.a1.show({ runTime: 0.5 }), S.a2.show({ runTime: 0.5 })]));
    await ctx.play(S.eq.show(['eq12']));
  });

  beat('subtract', {
    learn: 'A regular pentagon is equiangular, so ∡ABC = ∡BCD. Take the equal angles ∡1 and ∡2 away from both sides.',
    teach: 'Subtract ∡1 and ∡2 from equal angles.',
    ask: 'Why is ∡ABC − ∡1 = ∡BCD − ∡2?',
    answer: '∡ABC = ∡BCD because a regular polygon is equiangular, and ∡1 = ∡2; subtracting equals from equals leaves equals (the subtraction property of equality).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.fOBC, { runTime: 0.4 }));
    S.fOBC = null;
    S.wB = mark(ctx, P.B, P.A, P.C, { rpx: ctx.narrow ? 42 : 56, width: 1.5 });
    S.wC = mark(ctx, P.C, P.B, P.D, { rpx: ctx.narrow ? 42 : 56, width: 1.5 });
    S.eq.add('big', `\\measuredangle ${rm('ABC')} = \\measuredangle ${rm('BCD')}`);
    await ctx.play(pentFrame(ctx, 0.5));
    await ctx.play(AnimGroup([S.wB.show({ runTime: 0.6 }), S.wC.show({ runTime: 0.6 })]));
    await ctx.play(S.eq.show(['big']));
    await ctx.wait(0.3);
    await ctx.play(S.eq.morph('big', `\\measuredangle ${rm('ABC')} - \\measuredangle 1 = \\measuredangle ${rm('BCD')} - \\measuredangle 2`, { extra: ['eq12'], runTime: 1.3 }));
  });

  beat('three-four', {
    learn: 'What is left at B is ∡3, between OB and BA; what is left at C is ∡4, between OC and CD. So ∡3 = ∡4.',
    teach: 'What is left is equal: ∡3 = ∡4.',
    ask: 'What is left of ∠ABC after ∠1 is taken away, and of ∠BCD after ∠2?',
    answer: 'At B, ∠3 = ∠OBA is left; at C, ∠4 = ∠OCD. Since the differences are equal, ∡3 = ∡4.',
  }, async (ctx) => {
    ctx.say();
    S.a3 = mark(ctx, P.B, P.A, P.O, { label: '3' });
    S.a3b = mark(ctx, P.B, P.A, P.O, { rpx: (ctx.narrow ? 20 : 26) + 5 });
    S.a4 = mark(ctx, P.C, P.O, P.D, { label: '4' });
    S.a4b = mark(ctx, P.C, P.O, P.D, { rpx: (ctx.narrow ? 20 : 26) + 5 });
    await ctx.play(AnimGroup([fadeAll([...arcMobs(S.wB), ...arcMobs(S.wC)], 0.5), S.eq.morph('big', '\\measuredangle 3 = \\measuredangle 4', { runTime: 1.2 })]));
    S.wB = null; S.wC = null;
    await ctx.play(AnimGroup([S.a3.show({ runTime: 0.5 }), S.a3b.show({ runTime: 0.5 }), S.a4.show({ runTime: 0.5 }), S.a4b.show({ runTime: 0.5 })]));
    await ctx.play(Indicate([...arcMobs(S.a3), S.a3b, ...arcMobs(S.a4), S.a4b], { scale: 1.2, runTime: 0.8 }));
  });

  const SAS_SAY = {
    sas: 'Yes: OB = OC, ∡3 = ∡4 and BA = CD, two sides and the angle between them. So △OBA ≅ △OCD by S.A.S.',
    sss: 'S.S.S. needs OD = OA, which is what we want to prove. We do have two sides and the angle between them: S.A.S.',
    none: 'We have enough: OB = OC, ∡3 = ∡4 and BA = CD, two sides and the angle between them. So △OBA ≅ △OCD by S.A.S.',
  };
  beat('sas', {
    learn: 'And AB = CD, since a regular pentagon is equilateral. What can we now prove about △OBA and △OCD? Tap a box below.',
    teach: 'Tap the box that says what the marks prove.',
    ask: 'With OB = OC, ∡3 = ∡4 and AB = CD, what can we prove about △OBA and △OCD?',
    answer: '△OBA ≅ △OCD by S.A.S.: two sides (OB and BA, OC and CD) and the angle between them (∠3, ∠4) are equal. S.S.S. would need OA = OD, which is what we are trying to prove.',
  }, async (ctx) => {
    ctx.say();
    S.fOBA = fill([P.O, P.B, P.A]);
    S.fOCD = fill([P.O, P.C, P.D]);
    S.tAB = ticks(ctx, P.A, P.B, 1);
    S.tCD = ticks(ctx, P.C, P.D, 1);
    await ctx.play(AnimGroup([FadeIn([S.fOBA, S.fOCD], { runTime: 0.6 }), S.tAB.show(), S.tCD.show()]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'sas', text: '△OBA ≅ △OCD, by S.A.S.' }, { id: 'sss', text: '△OBA ≅ △OCD, by S.S.S.' }, { id: 'none', text: 'Nothing yet' }],
      { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, pb(ctx), merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    say(ctx, SAS_SAY[g] || SAS_SAY.sas, '△OBA ≅ △OCD by S.A.S.');
    await ctx.play(w.reveal('sas'));
    S.opts = since(ctx, before);
    await ctx.play(Indicate([S.rad.B, S.rad.C], { scale: 1.06, runTime: 0.6 }));
    await ctx.play(Indicate([...arcMobs(S.a3), S.a3b, ...arcMobs(S.a4), S.a4b], { scale: 1.2, runTime: 0.6 }));
    await ctx.play(Indicate([...S.tAB.mobs, ...S.tCD.mobs], { scale: 1.5, runTime: 0.6 }));
    S.eq.add('cong', `\\triangle ${rm('OBA')} \\cong \\triangle ${rm('OCD')}`);
    await ctx.play(S.eq.show(['cong']));
  });

  beat('od', {
    learn: 'Corresponding sides of congruent triangles are equal, so OD = OA. D is one radius from O, so D is on the circle.',
    teach: 'OD = OA: D is on the circle.',
    ask: 'Why does D lie on the circle?',
    answer: 'OD and OA are corresponding sides of the congruent triangles OCD and OBA, so OD = OA, one radius; a circle is every point one radius from its center, so D is on it.',
  }, async (ctx) => {
    tints(ctx, [['OD', K.gold]]);
    ctx.say();
    S.eq.add('od', `${rm('OD')} = ${rm('OA')}`);
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), pentFrame(ctx, 0.6)]));
    S.opts = null;
    await ctx.play(Indicate([S.rad.A, S.od], { scale: 1.06, runTime: 0.7 }));
    await ctx.play(AnimGroup([FadeOut(S.odQ, { runTime: 0.3 }), Transform(S.od, { stroke: K.gold, width: 2.5 }, { runTime: 0.6 })]));
    S.od.set({ dash: null });
    S.odQ = null;
    S.rad.D = S.od; S.od = null;
    await ctx.play(AnimGroup([Indicate(corner('D'), { scale: 2.4, runTime: 0.8 }), S.eq.show(['od'])]));
  });

  beat('e-too', {
    learn: 'The same steps with △ODE and △OCB show that OE = OB, so E is on the circle too. One circle passes through all five corners.',
    teach: 'The same steps put E on the circle.',
    ask: 'How do we know E is on the circle too?',
    answer: 'The same steps with △ODE and △OCB (OD = OC, the angles between OD and DE and between OC and CB are equal, DE = CB) give △ODE ≅ △OCB, so OE = OB and E is one radius from O.',
  }, async (ctx) => {
    tints(ctx, [['OD', K.gold], ['OE', K.gold]]);
    ctx.say();
    const old = [S.fOBA, S.fOCD, ...S.tAB.mobs, ...S.tCD.mobs, ...arcMobs(S.a1), ...arcMobs(S.a2), ...arcMobs(S.a3), S.a3b, ...arcMobs(S.a4), S.a4b];
    S.fOBA = S.fOCD = S.tAB = S.tCD = S.a1 = S.a2 = S.a3 = S.a3b = S.a4 = S.a4b = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), fadeAll(S.eq.mobs, 0.5)]));
    S.eq = null;
    await ctx.play(frame(ctx, pb(ctx), {}, 0.6));
    S.fODE = fill([P.O, P.D, P.E]);
    S.fOCB = fill([P.O, P.C, P.B]);
    await ctx.play(FadeIn(S.fODE, { runTime: 0.5 }));
    await ctx.play(FadeIn(S.fOCB, { runTime: 0.5 }));
    S.rad.E = seg(P.O, P.E, { stroke: K.gold, width: 2.5, z: 8 });
    await ctx.play(Create(S.rad.E, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate(corner('E'), { scale: 2.4, runTime: 0.8 }), fadeAll([S.fODE, S.fOCB], 0.8)]));
    S.fODE = S.fOCB = null;
    await ctx.play(Indicate(S.pent.dots, { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== the theorem, for every regular polygon
  beat('theorem', {
    learn: 'No step used the number five, so the proof works for every regular polygon. This is the Regular Polygon Circle Theorem.',
    teach: 'The Regular Polygon Circle Theorem.',
    ask: 'Why does the proof for the pentagon prove the theorem for every regular polygon?',
    answer: 'No step depended on the number of sides: each new corner is put on the circle by the same congruent triangles. So every regular polygon is cyclic.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Regular Polygon Circle Theorem', text: 'Every regular polygon is cyclic: one circle passes through all of its corners.' }));
    await ctx.play(AnimGroup([fadeAll(Object.values(S.rad), 0.5), frame(ctx, pb(ctx), card.inset(), 0.8)]));
    S.rad = null;
    await ctx.play(card.show());
    // the pentagon and its circle are handed to a polygon that morphs through other numbers of sides, its corners always on the circle
    const demo = (S.demo = CH14.ngon(ctx.scene, { c: [0, 0], r: PENT.r, n: 5, width: lw(ctx), circle: { color: K.white }, z: 4 }));
    await ctx.play(demo.show({ runTime: 0 }));
    const hidden = [...S.pent.ng.mobs, ...S.pent.dots, S.circle];
    ctx.scene.remove(...hidden.filter(live));
    for (const n of [6, 8, 3, 10, 5]) {
      await ctx.play(demo.toN(n, { runTime: 0.9 }));
      await ctx.wait(0.35);
    }
    S.pent = proofPent(ctx);
    S.circle = new Arc([0, 0], PENT.r, 162, 522, { n: 180, stroke: K.white, width: 1.5, z: 2 });
    ctx.scene.remove(...demo.mobs.filter(live));
    S.demo = null;
    await ctx.play(AnimGroup([S.pent.ng.show({ runTime: 0 }), Create(S.circle, { runTime: 0 })]));
    await ctx.play(AnimGroup([FadeIn(S.pent.dots, { runTime: 0.4 }), ...S.pent.ng.parts('name').map((m) => Write(m, { runTime: 0.5 }))]));
  });

  // ================================================================== its parts: center, radius, apothem, central angle
  beat('center-radius', {
    learn: 'That circle’s center is also called the *center* of the regular polygon. A *radius* of the polygon joins its center to a corner.',
    teach: 'Center and radius of a regular polygon.',
    ask: 'What are the center and a radius of a regular polygon?',
    answer: 'The center is the center of the circle through its corners; a radius is a segment from the center to a corner (and its length is also called the radius).',
  }, async (ctx) => {
    tints(ctx, [['radius', K.gold, 'text']]); // the word, like the gold segment and its gold label
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.card.mobs, 0.5), frame(ctx, pb(ctx), {}, 0.7)]));
    S.card = null;
    nameTo(ctx, S.O, 0); // right of O: the radius OB goes up and the apothem will go down
    S.cWord = words(ctx, 'center', [-1.05, -0.05], K.white, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(AnimGroup([Indicate(S.O.dot, { scale: 2.2, runTime: 0.8 }), Write(S.cWord, { runTime: 0.6 })]));
    S.rOB = seg(P.O, P.B, { stroke: K.gold, width: 2.5, z: 8 });
    S.rWord = words(ctx, 'radius', [0.75, 1.75], K.gold, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(Create(S.rOB, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Indicate(S.rOB, { scale: 1.06, runTime: 0.7 }), Write(S.rWord, { runTime: 0.6 })]));
  });

  beat('apothem', {
    learn: 'An *apothem* (say AP-uh-thum) of a regular polygon is a segment from its center perpendicular to a side, like OG here.',
    teach: 'Apothem: from O, perpendicular to DE.',
    ask: 'What is an apothem of a regular polygon?',
    answer: 'A segment from the center perpendicular to one of the sides, like OG to side DE.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    S.og = seg(P.O, P.G, { stroke: K.teal, width: 2.5, z: 8 });
    S.ogMark = mark(ctx, P.G, P.O, P.D, { rpx: ctx.narrow ? 9 : 11, width: 1.5 });
    S.G = point(ctx, P.G, 'G', 150, { gap: ctx.narrow ? 16 : 18, r: 4 }); // inside the pentagon, left of OG, clear of DE and the circle
    S.aWord = words(ctx, 'apothem', ctx.narrow ? [-1.3, -0.9] : [-1.0, -1.35], K.teal, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(Create(S.og, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.ogMark.show({ runTime: 0.4 }), S.G.show()]));
    await ctx.play(Write(S.aWord, { runTime: 0.6 }));
  });

  const AQ_SAY = {
    mid: 'At the midpoint. DE is a chord of the circle, and by the Perpendicular Chord Theorem a perpendicular from the center bisects a chord.',
    near: 'It meets DE exactly halfway. DE is a chord of the circle, and the Perpendicular Chord Theorem says OG cuts it in half.',
    depends: 'It is always the midpoint: every side is a chord of the circle, and a perpendicular from the center bisects a chord.',
  };
  beat('apothem-q', {
    learn: 'Where does the apothem OG meet the side DE? Tap a box below.',
    teach: 'Tap where OG meets DE, below.',
    ask: 'Where does the apothem OG meet the side DE?',
    answer: 'At the midpoint of DE. DE is a chord of the circle, and by the Perpendicular Chord Theorem a line from the center perpendicular to a chord bisects it.',
  }, async (ctx) => {
    ctx.say();
    S.dg = seg(P.D, P.G, { stroke: K.muted, width: 2.5, z: 7 });
    S.ge = seg(P.G, P.E, { stroke: K.muted, width: 2.5, z: 7 });
    await ctx.play(AnimGroup([Create(S.dg, { runTime: 0.5 }), Create(S.ge, { runTime: 0.5 }), Indicate(S.G.dot, { scale: 2.2, runTime: 0.8 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'mid', text: 'At the midpoint of DE' }, { id: 'near', text: 'Nearer to D than to E' }, { id: 'depends', text: 'It depends on the polygon' }],
      { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, pb(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'mid' });
    say(ctx, AQ_SAY[g] || AQ_SAY.mid, 'The apothem bisects its side.');
    await ctx.play(w.reveal('mid'));
    S.opts = since(ctx, before);
    S.dgT = ticks(ctx, P.D, P.G, 1);
    S.geT = ticks(ctx, P.G, P.E, 1);
    await ctx.play(AnimGroup([S.dgT.show(), S.geT.show(), Transform([S.dg, S.ge], { stroke: K.white }, { runTime: 0.5 })]));
    await ctx.play(Indicate([S.dg, S.ge], { scale: 1.05, runTime: 0.7 }));
  });

  beat('central', {
    learn: 'In a regular polygon, a *central angle* is the angle between the radii to two corners in a row, like ∠DOE.',
    teach: 'Central angle: ∠DOE, between radii.',
    ask: 'In a regular polygon, what is a central angle?',
    answer: 'The angle at the center between the radii to two corners in a row, such as ∠DOE.',
  }, async (ctx) => {
    ctx.say();
    const old = [...S.opts, S.og, ...arcMobs(S.ogMark), ...S.G.mobs, S.aWord, S.dg, S.ge, ...S.dgT.mobs, ...S.geT.mobs, S.cWord, S.rWord, S.rOB];
    S.opts = S.og = S.ogMark = S.G = S.aWord = S.dg = S.ge = S.dgT = S.geT = S.cWord = S.rWord = S.rOB = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, pb(ctx), {}, 0.7)]));
    nameTo(ctx, S.O, 342, 28); // outside the central-angle mark, between the radii OC and OD
    S.rad = {};
    for (const n of ['D', 'E']) S.rad[n] = seg(P.O, P[n], { stroke: K.gold, width: 2.5, z: 8 });
    await ctx.play(AnimGroup([Create(S.rad.D, { runTime: 0.6 }), Create(S.rad.E, { runTime: 0.6 })]));
    S.cDOE = mark(ctx, P.O, P.D, P.E, { color: K.lav, width: 2.5, rpx: ctx.narrow ? 26 : 34, fill: 0.2 });
    // the words just under the arc, between the radii, two short lines so they stay clear of OD, OE and DE
    S.cWord = words(ctx, 'central angle', [0, ctx.narrow ? -1.75 : -1.2], K.lav, { size: ctx.narrow ? 13 : 15, width: ctx.narrow ? 52 : 60 });
    await ctx.play(S.cDOE.show({ runTime: 0.6 }));
    await ctx.play(Write(S.cWord, { runTime: 0.6 }));
  });

  const RING = ['A', 'B', 'C', 'D', 'E'];
  beat('central-equal', {
    learn: 'The five triangles around O are congruent by S.S.S.: each has two radii and one side of the pentagon. So all five central angles are equal.',
    teach: 'Congruent triangles, so equal angles.',
    ask: 'Why are the five central angles of a regular pentagon equal?',
    answer: 'Each of the five triangles around O has two sides that are radii and a third side that is a side of the pentagon; all these are equal, so the triangles are congruent by S.S.S., and their angles at O are equal.',
  }, async (ctx) => {
    tints(ctx, [['radii', K.gold, 'text']]);
    ctx.say();
    for (const n of ['A', 'B', 'C']) S.rad[n] = seg(P.O, P[n], { stroke: K.gold, width: 2.5, z: 8 });
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((n) => Create(S.rad[n], { runTime: 0.5 })), { lagRatio: 0.4 }));
    // all five central angles, counterclockwise from D, in one smaller size: D to E, E to A, A to B, B to C, C to D
    // O is named by now: its name steps aside so the ring of marks, and the 360° turn after it, stay clear
    const old = [...arcMobs(S.cDOE), ...(S.O.lab ? [S.O.lab] : [])];
    S.cDOE = mark(ctx, P.O, P.D, P.E, { color: K.lav, width: 2.5, rpx: cRpx(ctx) });
    S.cMarks = [['E', 'A'], ['A', 'B'], ['B', 'C'], ['C', 'D']].map(([p, q]) => mark(ctx, P.O, P[p], P[q], { color: K.lav, width: 2.5, rpx: cRpx(ctx) }));
    await ctx.play(AnimGroup([fadeAll(old, 0.4), S.cDOE.show({ runTime: 0.4 })]));
    await ctx.play(LaggedStart(S.cMarks.map((m) => m.show({ runTime: 0.4 })), { lagRatio: 0.3 }));
    S.slices = RING.map((n, i) => fill([P.O, P[n], P[RING[(i + 1) % 5]]], K.white, 0.18));
    for (const f of S.slices) { await ctx.play(FadeIn(f, { runTime: 0.3 })); await ctx.play(FadeOut(f, { runTime: 0.3 })); }
    S.slices = null;
  });

  const CN_SAY = {
    a72: '72°. The five equal central angles fill the whole turn around O, and 360° ÷ 5 = 72°.',
    a108: '108° is the pentagon’s angle at a corner, not at its center. Five equal angles fill the 360° around O: 72° each.',
    a60: '60° fits a hexagon, whose six central angles share 360°. A pentagon has five: 360° ÷ 5 = 72°.',
  };
  beat('central-q', {
    learn: 'How large is each central angle of a regular pentagon? Tap a box below.',
    teach: 'Tap the size of each central angle.',
    ask: 'How large is each central angle of a regular pentagon?',
    answer: '72°: the five equal central angles fill the 360° around the center, and 360° ÷ 5 = 72°.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(FadeOut(S.cWord, { runTime: 0.4 }));
    S.cWord = words(ctx, '?°', [0, -1.25], K.muted, { size: ctx.narrow ? 14 : 17 });
    await ctx.play(FadeIn(S.cWord, { runTime: 0.4 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'a72', text: '72°' }, { id: 'a108', text: '108°' }, { id: 'a60', text: '60°' }], { layout: 'row' });
    await ctx.play(frame(ctx, pb(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a72' });
    say(ctx, CN_SAY[g] || CN_SAY.a72, '360° ÷ 5 = 72°.');
    await ctx.play(w.reveal('a72'));
    S.opts = since(ctx, before);
    await ctx.play(FadeOut(S.cWord, { runTime: 0.3 }));
    S.cWord = null;
    // the five arcs join into one full turn around O, then each gets its share
    S.turn = new Arc([0, 0], 0.62, -54, 306, { n: 120, stroke: K.lav, width: 2.5, z: 11 });
    S.turnLab = label(ctx, deg(360), [0, 0.95], K.lav, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(AnimGroup([Create(S.turn, { runTime: 1 }), Write(S.turnLab, { runTime: 0.6 })]));
    await ctx.wait(0.4);
    await ctx.play(fadeAll([S.turn, S.turnLab], 0.4));
    S.turn = S.turnLab = null;
    const mids = ['D', 'E', 'A', 'B', 'C'].map((n, i) => { const a = 306 + 72 * i + 36; return FIG.polar([0, 0], ctx.narrow ? 1.75 : 1.4, a); });
    S.c72 = mids.map((p) => label(ctx, deg(72), p, K.lav, { size: ctx.narrow ? 12 : 15 }));
    await ctx.play(LaggedStart(S.c72.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  const CNN_DONE = 'More sides, smaller central angles: the n equal central angles always share the 360° around the center.';
  const CNN_DONE_T = 'The n central angles share 360°.';
  beat('central-n', {
    learn: 'Slide the white dot to change the number of sides n. Watch the central angles: what happens to them as n grows?',
    teach: 'Slide the dot; watch the central angles.',
    ask: 'What happens to the central angles of a regular polygon as its number of sides grows?',
    answer: 'They get smaller: n equal central angles always share the 360° around the center, so each one measures 360° ÷ n.',
  }, async (ctx) => {
    ctx.say();
    const old = [...S.opts, ...S.c72, ...Object.values(S.rad), ...arcMobs(S.cDOE), ...S.cMarks.flatMap(arcMobs), ...S.pent.ng.mobs, ...S.pent.dots, ...S.O.mobs, S.circle];
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: PENT.r, n: 5, width: lw(ctx), radii: 'all', central: [0], center: true, z: 4,
      centralLabel: (n) => `${CH14.fmt(360 / n, Number.isInteger(360 / n) ? 0 : 1)}^{\\circ}` }));
    await ctx.play(ng.show({ runTime: 0 }));
    ctx.scene.remove(...old.filter(live));
    S.opts = S.c72 = S.rad = S.cDOE = S.cMarks = S.pent = S.O = S.circle = null;
    const st = ctx.store;
    st.seen = st.seen || [];
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], start: 5, label: 'Slide to choose the number of sides n' }));
    const count = () => Math.min(3, st.seen.length);
    S.read = CH7.readout(ctx.scene, [
      { id: 'n', label: '\\text{sides } n', value: () => ng.n(), dp: 0 },
      { id: 'c', label: '\\text{central angle}', value: () => ng.central(), unit: '°', dp: 1, color: K.lav },
      { id: 'k', text: () => `stops: ${count()} of 3`, color: K.muted },
    ]);
    await ctx.play(frame(ctx, ngBox(ctx), merge(sl.inset(), S.read.inset()), 0.8));
    await ctx.play(AnimGroup([sl.show(), S.read.show()]));
    if (ctx.rebuilding) {
      const v = st.n || 10;
      ng.setN(v); sl.setDraft(v); sl.lock();
      st.seen = [4, 6, 10];
      say(ctx, CNN_DONE, CNN_DONE_T);
      return;
    }
    sl.on(({ value }) => {
      st.n = value;
      ctx.scene.play(ng.toN(value));
      if (value !== 5 && !st.seen.includes(value)) st.seen.push(value);
      if (count() >= 3) say(ctx, CNN_DONE, CNN_DONE_T);
      ctx.poke();
    });
    await ctx.explore({ done: () => count() >= 3 });
    sl.lock();
    await leave(ctx);
  });

  beat('central-rule', {
    learn: 'So a regular polygon with n sides has central angles of $\\tfrac{360^\\circ}{n}$ each. For the pentagon, n = 5 gives 72°.',
    teach: 'Each central angle measures $\\tfrac{360^\\circ}{n}$.',
    ask: 'How large is each central angle of a regular polygon with n sides?',
    answer: '360°/n: the n equal central angles share the 360° around the center. For n = 5 that is 72°; for n = 6, 60°.',
  }, async (ctx) => {
    ctx.say();
    const ng = S.ng;
    await ctx.play(fadeAll([...S.slider.mobs, ...S.read.mobs], 0.5));
    S.slider = null; S.read = null;
    const q = (S.eq = eqsAt(ctx));
    q.add('rule', `\\text{central angle} = \\textcolor{${K.lav}}{\\dfrac{360^\\circ}{5}} = \\textcolor{${K.lav}}{72^\\circ}`);
    await ctx.play(AnimGroup([ng.toN(5, { runTime: 0.8 }), frame(ctx, ngBox(ctx), q.inset(), 0.8)]));
    await ctx.play(q.show(['rule']));
    await ctx.wait(0.4);
    await ctx.play(q.morph('rule', `\\text{central angle} = \\textcolor{${K.lav}}{\\dfrac{360^\\circ}{n}}`, { runTime: 1.2 }));
  });

  // ================================================================== your turn: cyclic, so regular?
  const YT_SAY = {
    false: 'False. This rectangle is cyclic, since one circle passes through its four corners, but its sides are 4 and 2: it is not regular.',
    true: 'It sounds like our theorem, but it runs the other way. This rectangle is cyclic, yet its sides are 4 and 2, so it is not regular.',
  };
  beat('your-turn', {
    learn: 'Your turn. We proved that every regular polygon is cyclic. Is the statement in the frame above true or false? Tap True or False below.',
    teach: 'Your turn: tap True or False below.',
    ask: 'True or false: every cyclic polygon is regular.',
    answer: 'False. A 4-by-2 rectangle is cyclic (one circle passes through its four corners), but it is not regular, since its sides are not all equal.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { text: 'Every cyclic polygon is regular.', place: 'top', width: ctx.narrow ? undefined : 420 }));
    await ctx.play(card.show());
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }], { markWrong: true, layout: 'row' });
    frameNow(ctx, YT.box, merge(card.inset(), { bottom: w.inset().bottom }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'false' });
    say(ctx, YT_SAY[g] || YT_SAY.false, 'False: a rectangle is cyclic.');
    await ctx.play(w.reveal('false'));
    S.opts = since(ctx, before);
    S.ytRect = poly(YT.rect, { width: lw(ctx) });
    S.ytCircle = new Arc([0, 0], YT.r, 0, 360, { n: 160, stroke: K.white, width: 1.5, z: 2 });
    S.ytDots = YT.rect.map((p) => new Dot(p, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 9 }));
    await ctx.play(Create(S.ytRect, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Create(S.ytCircle, { runTime: 1 }), FadeIn(S.ytDots, { runTime: 0.4 })]));
    S.ytLens = [label(ctx, '4', [0, -1.38], K.white, { size: ctx.narrow ? 14 : 17 }), label(ctx, '2', [1.7, 0], K.white, { size: ctx.narrow ? 14 : 17 })] // inside, beside its side: the circle passes just outside x = 2;
    await ctx.play(AnimGroup(S.ytLens.map((l) => Write(l, { runTime: 0.5 }))));
  });

  beat('your-turn-why', {
    learn: 'The converse is false. Each diagonal is √(4² + 2²) = √20; they bisect each other, so where they cross is √5 from every corner.',
    teach: 'The converse is false.',
    ask: 'Why does one circle pass through the corners of the rectangle, and what does that show?',
    answer: 'Each diagonal is √(4² + 2²) = √20 (Pythagorean Theorem). A rectangle’s diagonals bisect each other, so their crossing point is ½√20 = √5 from all four corners. So a polygon can be cyclic without being regular: the converse of the theorem is false.',
  }, async (ctx) => {
    tints(ctx, [['√5', K.gold, 'text']]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    const g5 = `\\textcolor{${K.gold}}{\\sqrt{5}}`;
    q.add('d', '\\text{diagonal} = \\sqrt{4^2 + 2^2} = \\sqrt{20}');
    q.add('h', '\\text{half} = \\tfrac{1}{2}\\,\\text{diagonal}');
    await ctx.play(AnimGroup([fadeAll([...S.opts, ...S.card.mobs], 0.5), frame(ctx, YT.box, q.inset(), 0.7)]));
    S.opts = null; S.card = null;
    const R = YT.rect;
    S.diag = [dashed(R[0], R[2], { z: 4 }), dashed(R[1], R[3], { z: 4 })];
    await ctx.play(LaggedStart(S.diag.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Indicate(S.ytLens, { scale: 1.4, runTime: 0.8 }), q.show(['d'])]));
    S.ctr = new Dot([0, 0], { r: 4, style: { fill: K.white, stroke: 'none' }, z: 9 });
    S.half = seg([0, 0], R[2], { stroke: K.gold, width: 2.5, z: 6 });
    S.halfLab = label(ctx, '\\sqrt{5}', [0.85, 0.85], K.gold, { size: ctx.narrow ? 14 : 17 });
    await ctx.play(AnimGroup([FadeIn(S.ctr, { runTime: 0.3 }), q.show(['h'])]));
    // the diagonal's length flies down from the line above into the half
    await ctx.play(q.morph('h', `\\text{half} = \\tfrac{1}{2}\\sqrt{20} = ${g5}`, { extra: ['d'], key: [['\\text{diagonal}', null]], runTime: 1.3 }));
    await ctx.play(AnimGroup([Create(S.half, { runTime: 0.6 }), Write(S.halfLab, { runTime: 0.5 })]));
  });

  // ================================================================== resolve: the snowflake
  const RS_YES = 'You said yes, and it is so. The flake’s hexagon is regular, so by the Regular Polygon Circle Theorem one circle passes through all six tips.';
  const RS_NO = 'One circle does pass through all six tips. The flake’s hexagon is regular, so the Regular Polygon Circle Theorem applies to it.';
  beat('resolve', {
    learn: RS_NO,
    teach: 'One circle passes through all six tips.',
    ask: 'Does one circle pass through all six tips of the snowflake?',
    answer: 'Yes. The flake’s hexagon is regular (convex, equal sides, equal angles), so by the Regular Polygon Circle Theorem it is cyclic.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    const g = HELD.circle || 'all';
    say(ctx, g === 'all' ? RS_YES : RS_NO, 'One circle passes through all six tips.');
    frameNow(ctx, hexBox(ctx));
    S.flake = flakeMobs(ctx, 'fern', [0, 0], { opacity: 0.45 });
    for (const m of S.flake) m.set({ stroke: K.muted });
    S.hex = hexSides(ctx);
    await ctx.play(AnimGroup([drawFlake(S.flake, 0.8), LaggedStart(S.hex.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.6 })]));
    const w = options(ctx, CQ_ITEMS, { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, hexBox(ctx), { bottom: w.inset().bottom }, 0.6));
    w.setDraft(g);
    await ctx.play(w.show());
    w.lock();
    await ctx.play(w.reveal('all'));
    S.hexCircle = new Arc([0, 0], HEX.r, 90, 450, { n: 180, stroke: K.truth, width: 2.5, z: 3 });
    await ctx.play(Create(S.hexCircle, { runTime: 1.4 }));
  });

  beat('resolve-side', {
    learn: 'Draw the six radii. Each central angle is 360° ÷ 6 = 60°, and each triangle around the center has two equal sides, both radii.',
    teach: '60° at the center, and two equal radii.',
    ask: 'What can we say about the triangles around the center of the flake’s hexagon?',
    answer: 'Each has a 60° angle at the center (360° ÷ 6) and two sides that are radii, so it is isosceles with a 60° angle between its equal sides.',
  }, async (ctx) => {
    tints(ctx, [['radii', K.gold, 'text']]);
    ctx.say();
    // the boxes, the blue frame and the mark go; the stage keeps the flake, its hexagon and the circle
    const keep = new Set([...S.flake, ...S.hex, S.hexCircle]);
    await ctx.play(AnimGroup([fadeAll(ctx.scene.mobs.filter((m) => !keep.has(m)), 0.4), frame(ctx, [-3.6, -3.45, 3.6, 3.45], {}, 0.8)]));
    S.opts = null;
    const T = HEX.tips;
    S.hexR = T.map((p) => seg([0, 0], p, { stroke: K.gold, width: 2.5, z: 8 }));
    await ctx.play(LaggedStart(S.hexR.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.hex60 = T.map((p, i) => mark(ctx, [0, 0], p, T[(i + 1) % 6], { color: K.lav, width: 2.5, rpx: ctx.narrow ? 18 : 22 }));
    S.hex60l = T.map((p, i) => label(ctx, deg(60), FIG.polar([0, 0], ctx.narrow ? 1.25 : 1.05, 120 + 60 * i), K.lav, { size: ctx.narrow ? 11 : 14 }));
    await ctx.play(LaggedStart(S.hex60.map((m) => m.show({ runTime: 0.4 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(S.hex60l.map((l) => Write(l, { runTime: 0.3 })), { lagRatio: 0.2 }));
  });

  beat('side-radius', {
    learn: 'This triangle’s base angles face equal radii, so they are equal: (180° − 60°) ÷ 2 = 60°. Equiangular, so equilateral: side = radius.',
    teach: 'A regular hexagon’s side equals its radius.',
    ask: 'How does the side of a regular hexagon compare with its radius?',
    answer: 'They are equal. Each triangle around the center has a 60° angle between two radii, so its other two angles share 120° equally: 60° each. An equiangular triangle is equilateral, so the hexagon’s side equals the radius, 3.',
  }, async (ctx) => {
    tints(ctx, [['radii', K.gold, 'text'], ['radius', K.gold, 'text']]);
    ctx.say();
    const T = HEX.tips;
    S.slice = fill([[0, 0], T[0], T[1]], K.white, 0.2);
    await ctx.play(FadeIn(S.slice, { runTime: 0.5 }));
    const base = { rpx: ctx.narrow ? 14 : 18, label: deg(60), size: ctx.narrow ? 11 : 13, labelGap: ctx.narrow ? 6 : 8 };
    S.sArcs = [mark(ctx, T[0], [0, 0], T[1], base), mark(ctx, T[1], T[0], [0, 0], base)];
    await ctx.play(AnimGroup(S.sArcs.map((a) => a.show({ runTime: 0.4 }))));
    S.sTicks = [ticks(ctx, [0, 0], T[0], 1), ticks(ctx, [0, 0], T[1], 1), ticks(ctx, T[0], T[1], 1)];
    await ctx.play(AnimGroup(S.sTicks.map((t) => t.show())));
    await ctx.play(Indicate([S.hexR[0], S.hexR[1], S.hex[0]], { scale: 1.06, runTime: 0.9 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'A *regular polygon* is convex, equilateral and equiangular.',
    '*Regular Polygon Circle Theorem*: every regular polygon is cyclic. One circle passes through all its corners.',
    'Measured from its center: a radius to a corner, an apothem perpendicular to a side, and central angles of $\\tfrac{360^\\circ}{n}$.',
  ];
  beat('takeaway', {
    learn: 'Keep these: what makes a polygon regular, why one circle passes through its corners, and the parts measured from its center.',
    teach: 'Takeaway: regular, cyclic, and its parts.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A regular polygon is convex, equilateral and equiangular. Every regular polygon is cyclic (the Regular Polygon Circle Theorem). Its center, radius, apothem and central angle are measured from the center, and each central angle measures 360°/n.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: the robot turtle
  beat('teaser', {
    learn: 'Next: a robot turtle walks a regular pentagon whose corners lie on a circle of radius 10 cm. How far does it walk?',
    teach: 'Next: the perimeter of a regular polygon.',
    ask: 'How could we find how far the turtle walks around a regular pentagon?',
    answer: 'That distance is the pentagon’s perimeter. The next lesson finds the perimeter of any regular polygon from its number of sides and its radius.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TEASER.box);
    const tu = (S.turtle = CH14.turtle(ctx.scene, { at: TEASER.at, heading: TEASER.heading }));
    await ctx.play(tu.show());
    await ctx.play(tu.run([['fd', TEASER.cm], ['rt', TEASER.turn]], { repeat: 2 }));
  });

  root.LESSON = {
    title: 'Regular Polygons', beats,
    tint: [['OA', K.gold], ['OB', K.gold], ['OC', K.gold], ['apothem', K.teal, 'text'], ['OG', K.teal], ['central angle', K.lav, 'text'], ['central angles', K.lav, 'text'], ['\\tfrac{360^\\circ}{n}', K.lav]],
  };
})(window);
