// "The Area of a Regular Polygon": the opening quote, then the beats, written for someone meeting the topic for the first
// time: every figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (map) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture. S.pentGuess keeps the held guess (pent-q), judged in pent-a.
// Colors (figures.js): polygons, sides s, points, names and M white; radii and r gold; the apothem h teal; the half central
// angle lavender; the perimeter ρ pink; every area α and its fill violet; boards, circles, notes and counters gray. The
// learner's guess is yellow and the truth blue; green and red only mean right and wrong. Captions take the colors of what
// they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Arc, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait, Shift, Transform, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K;
  const { MAP, MLINE, SOLID, KNOWN, PENT, PLINE, SQ, DOUBLE, WIN, TEASER } = FIG;
  const P = PENT.P;
  const S = {};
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
    const g = S.pentGuess;
    reset();
    S.pentGuess = g;
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const merge = (...ins) => { const o = {}; for (const i of ins) for (const k in (i || {})) o[k] = (o[k] || 0) + i[k]; return o; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
  const seg = (p, q, o = {}) => new PathMob([p, q], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
  const poly = (pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.white, width: 2, z: 6, join: 'miter' }, o));
  const fill = (pts, color = K.muted, op = 0.22, z = 1) => new PathMob(pts, { closed: true, stroke: 'none', width: 0, z, style: { fill: color, fillOpacity: op } });
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // a point: a dot with its white name, heading nameDeg from it
  const point = (ctx, p, name, nameDeg = 225, o = {}) => {
    const dot = new Dot(p, { r: o.r || 4.5, style: { fill: K.white, stroke: 'none' }, z: o.z || 20 });
    const off = (o.gap || 15) * ctx.uiScale, a = nameDeg * Math.PI / 180;
    const lab = label(ctx, CH8.nameTex(name), p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 });
    return { dot, lab, mobs: [dot, lab], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), Write(lab, { runTime: rt })]) };
  };
  const arcMobs = (a) => (a ? [a, a.parts && a.parts.wedge, a.parts && a.parts.label].filter(Boolean) : []);
  // an angle mark at v from the direction of p to the direction of q (the short way), white unless told
  const mark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 20 : 26, color: K.white, width: 1.8, label: '', size: ctx.narrow ? 13 : 16, labelGap: ctx.narrow ? 9 : 12, z: 12 }, o));
  const ticks = (ctx, p, q, n = 1, o = {}) => CH5.ticks(ctx.scene, p, q, n, Object.assign({ len: ctx.narrow ? 9 : 11, z: 14 }, o));
  const tc = (color, tex) => `\\textcolor{${color}}{${tex}}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const HALF = '\\tfrac{180^\\circ}{n}'; // in captions
  const HALF_EQ = '\\dfrac{180^\\circ}{n}'; // in the equation stack, where a text-size fraction is too small to read
  const HALF12 = '\\dfrac12';
  const CM2 = '\\text{ cm}^2';

  // ---------------------------------------------------------------- caption colors (on top of LESSON.tint)
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const off = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...off, ...list]);
  }

  // ---------------------------------------------------------------- the equation stack
  // right of the figure on a wide stage, on top on a narrow one (at most four lines there); on a phone the stack is centered
  // on top, clear of the Back and Continue strips (48 px each side, plus a margin)
  const narrowW = (ctx) => Math.min(300, (ctx.size.w - 120) / ctx.uiScale);
  const eqsAt = (ctx, o = {}) => CH8.eqs(ctx.scene, { place: ctx.narrow ? 'top' : (o.place || 'right'), width: ctx.narrow ? narrowW(ctx) : (o.width || 300), size: ctx.narrow ? 16 : 19 });
  // morph a line in place, with symbols flying in from other lines (ids) and from figure labels (labels)
  function morphX(q, id, tex, o = {}) {
    const from = q.line(id);
    q.morph(id, tex);
    const to = q.line(id);
    const extra = [...(o.ids || []).map((i) => q.line(i)), ...(o.labels || [])];
    return TransformMatchingTex(from, to, { extra, key: o.key || [], runTime: o.runTime ?? 1.2 });
  }
  // a new stack with the given lines, in order: a line with no tex is kept (it glides to its new place), a line with tex is
  // new (written after the glide), and every old line not listed fades
  async function restack(ctx, spec, o = {}) {
    const old = S.eq, q = eqsAt(ctx, o);
    for (const e of spec) q.add(e.id, e.tex != null ? e.tex : old.tex(e.id), e.color ? { color: e.color } : {});
    const kept = spec.filter((e) => e.tex == null).map((e) => e.id);
    const keptMobs = new Set(kept.map((id) => old.line(id)));
    const anims = [fadeAll(old.mobs.filter((m) => !keptMobs.has(m)), 0.4)];
    for (const id of kept) anims.push(TransformMatchingTex(old.line(id), q.line(id), { runTime: 0.8 }));
    if (o.region) anims.push(frame(ctx, o.region, merge(q.inset(), o.insets), 0.8));
    S.eq = q;
    await ctx.play(AnimGroup(anims));
    const fresh = spec.filter((e) => e.tex != null).map((e) => e.id);
    if (fresh.length) await ctx.play(q.show(fresh));
  }

  // ================================================================== the map on twenty triangles (hook)
  const ML = (ctx) => (ctx.narrow ? MAP.narrow : MAP.wide);
  const netMobs = (ctx) => MAP.tris.map((t) => poly(t, { width: lw(ctx), join: 'round', z: 6 }));
  beat('map', {
    learn: 'Buckminster Fuller, builder of triangle domes, drew the earth on twenty equilateral triangles, each an equal share of its surface.',
    teach: 'A world map on twenty triangles.',
    ask: 'What is special about Buckminster Fuller’s map of the earth?',
    answer: 'It is drawn on twenty equilateral triangles, and each triangle holds an equal share of the earth’s surface.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, ML(ctx).box);
    S.net = netMobs(ctx);
    await ctx.play(LaggedStart(S.net.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.12 }));
    S.note = words(ctx, MAP.note, MAP.noteAt, K.muted, { size: ctx.narrow ? 12 : 14, width: ctx.narrow ? 230 : null });
    await ctx.play(Write(S.note, { runTime: 0.8 }));
  });

  beat('icosahedron', {
    learn: 'Fold the map along the triangles’ sides and it closes into a solid with twenty triangle faces: an *icosahedron* (eye-KOH-suh-HEE-drun).',
    teach: 'Folded up: an icosahedron.',
    ask: 'What solid does the map make when it is folded along the triangles’ sides?',
    answer: 'An icosahedron: a closed solid with twenty equilateral triangles as its faces.',
  }, async (ctx) => {
    ctx.say();
    const L = ML(ctx).solid;
    const V = SOLID.at(L.c, L.r);
    S.solid = SOLID.edges.map(([i, j], k) => (SOLID.vis[k]
      ? seg(V[i], V[j], { width: lw(ctx), z: 7 })
      : seg(V[i], V[j], { stroke: K.muted, width: 1.3, dash: [5, 4], z: 5 })));
    await ctx.play(LaggedStart(S.solid.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.06 }));
    // one face of the solid and one triangle of the net light up together
    const f1 = fill(SOLID.frontFace.map((i) => V[i]), K.white, 0.3, 3), f2 = fill(MAP.tris[MAP.face], K.white, 0.3, 3);
    await ctx.play(AnimGroup([FadeIn(f1, { runTime: 0.5 }), FadeIn(f2, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeOut(f1, { runTime: 0.7 }), FadeOut(f2, { runTime: 0.7 })]));
  });

  // the edge that carries the "10 cm" label: the right side of the strip's last triangle
  const EDGE = (() => { const t = MAP.tris[14]; return [t[1], t[2]]; })();
  const MQ_SAY = {
    close: 'Close. By the Equilateral Triangle Area Corollary, each triangle has ${(s^2/4)\\sqrt3 = 25\\sqrt3 \\approx 43.3}$ cm².',
    far: 'By the Equilateral Triangle Area Corollary, each triangle has ${(s^2/4)\\sqrt3 = 25\\sqrt3 \\approx 43.3}$ cm². Twenty make about 866.',
  };
  beat('map-q', {
    learn: 'Make the map with every edge 10 cm long. How much paper does it cover? Slide the gray dot along the number line to your guess.',
    teach: 'Slide the gray dot to guess.',
    ask: 'A copy of the map has edges of 10 cm. How many square centimeters of paper does it cover?',
    answer: 'About 866 cm². Each equilateral triangle has area (s²/4)√3 = (10²/4)√3 = 25√3 ≈ 43.3 cm² (the Equilateral Triangle Area Corollary), and there are twenty.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.solid, S.note], 0.5), frame(ctx, MAP.qbox, {}, 0.9)]));
    S.solid = S.note = null;
    S.edge = seg(EDGE[0], EDGE[1], { width: 3.5, z: 9 });
    const m = FIG.mid(EDGE[0], EDGE[1]);
    S.tenLab = label(ctx, '10\\text{ cm}', [m[0] + 0.22, m[1] - 0.12], K.white, { size: ctx.narrow ? 13 : 16, align: 'left' });
    await ctx.play(AnimGroup([Create(S.edge, { runTime: 0.5 }), Write(S.tenLab, { runTime: 0.6 })]));
    const before = new Set(ctx.scene.mobs);
    const nl = NL.line(ctx.scene, { y: MLINE.y, at: MLINE.at, unit: MLINE.unit, span: MLINE.span, arrows: false, ticks: { every: 250, label: 500 }, id: 'cm2' });
    const unit = label(ctx, '\\text{cm}^2', [MLINE.x(2000)[0] + 0.55, MLINE.y], K.muted, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(AnimGroup([nl.show(), Write(unit, { runTime: 0.5 })]));
    const w = nl.marker({ id: 'map', range: MLINE.span, snap: 10, start: 0, label: 'Your guess for the map’s area in square centimeters: slide along the line' });
    const g = await ctx.ask(w, { default: 870 });
    const close = Math.abs(g - MLINE.truth) <= MLINE.tol;
    say(ctx, close ? MQ_SAY.close : MQ_SAY.far, 'One triangle: $25\\sqrt3 \\approx 43.3$ cm².');
    await ctx.play(w.reveal(MLINE.truth, { tol: MLINE.tol, label: '\\approx 866' }));
    S.lineMobs = since(ctx, before);
    // one triangle's area: the corollary, with the 10 flying in from the edge label
    const q = (S.eq = eqsAt(ctx));
    q.add('one', `\\alpha = \\dfrac{s^2}{4}\\sqrt3`);
    await ctx.play(frame(ctx, MAP.qbox, q.inset(), 0.6));
    await ctx.play(q.show(['one']));
    await ctx.play(morphX(q, 'one', `\\alpha = \\dfrac{10^2}{4}\\sqrt3 = 25\\sqrt3`, { labels: [S.tenLab], key: [['s', null]], runTime: 1.3 }));
    S.oneFill = fill(MAP.tris[14], K.peri, 0.35, 3);
    q.add('oneV', '25\\sqrt3 \\approx 43.3', { color: K.muted });
    await ctx.play(AnimGroup([FadeIn(S.oneFill, { runTime: 0.6 }), q.show(['oneV'])]));
  });

  beat('map-a', {
    learn: 'Twenty triangles: $20 \\cdot 25\\sqrt3 = 500\\sqrt3 \\approx 866$ cm². That was quick because each piece is a regular polygon whose area we know.',
    teach: 'The map: $500\\sqrt3 \\approx 866$ cm².',
    ask: 'What is the area of the whole map?',
    answer: '20 · 25√3 = 500√3 ≈ 500(1.732) ≈ 866 cm². It is quick because the map is made of regular polygons with a known area formula.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    q.add('map', `20\\alpha = 20 \\cdot 25\\sqrt3`);
    await ctx.play(frame(ctx, MAP.qbox, q.inset(), 0.4));
    await ctx.play(q.show(['map']));
    S.fills = MAP.tris.map((t, i) => (i === 14 ? null : fill(t, K.peri, 0.35, 3))).filter(Boolean);
    await ctx.play(LaggedStart(S.fills.map((f) => FadeIn(f, { runTime: 0.3 })), { lagRatio: 0.15 }));
    await ctx.play(morphX(q, 'map', `20\\alpha = 500\\sqrt3 \\approx 866${CM2}`, { runTime: 1.3 }));
  });

  // ================================================================== the formulas we have
  const KL = (ctx) => (ctx.narrow ? KNOWN.narrow : KNOWN.wide);
  const KNOWN_TEX = [`${tc(K.peri, '\\alpha')} = \\dfrac{s^2}{4}\\sqrt3`, `${tc(K.peri, '\\alpha')} = s^2`, `${tc(K.peri, '\\alpha')} = \\;?`];
  beat('known', {
    learn: 'So far only two regular polygons have area formulas: the equilateral triangle and the square. A regular pentagon has none yet.',
    teach: 'Known: triangle and square areas.',
    ask: 'Which regular polygons have an area formula so far?',
    answer: 'Only the equilateral triangle, (s²/4)√3 (Equilateral Triangle Area Corollary), and the square, s² (Square Corollary). There is none yet for a regular pentagon or any other.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = KL(ctx);
    frameNow(ctx, L.box);
    S.known = KNOWN.shapes.map((sh, i) => {
      const c = L.centers[i];
      const pts = FIG.ngon(c, sh.r, sh.n, sh.n === 4 ? 45 : 90);
      const f = poly(pts, { width: lw(ctx) });
      const tex = label(ctx, KNOWN_TEX[i], [c[0], c[1] + L.under], i === 2 ? K.muted : K.white, { size: ctx.narrow ? 15 : 18 });
      return { f, tex };
    });
    await ctx.play(LaggedStart(S.known.map((k) => Create(k.f, { runTime: 0.8 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.known.map((k) => Write(k.tex, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  // ================================================================== the turtle's pentagon (held guess)
  function pentFig(ctx) {
    const f = {};
    f.circle = new Arc([0, 0], PENT.r, 90, 450, { n: 180, stroke: K.muted, width: 1.5, z: 1 });
    f.poly = poly(['D', 'E', 'A', 'B', 'C'].map((n) => P[n]), { width: lw(ctx) });
    f.pts = Object.fromEntries([['D', 90], ['C', 18], ['B', 306], ['A', 234], ['E', 162]].map(([n, a]) => [n, point(ctx, P[n], n, a, { r: 4, gap: ctx.narrow ? 13 : 15 })]));
    f.O = point(ctx, P.O, 'O', 50, { r: 4, gap: ctx.narrow ? 14 : 16 });
    f.mobs = () => [f.circle, f.poly, ...Object.values(f.pts).flatMap((p) => p.mobs), ...f.O.mobs];
    f.labels = (rt = 0.4) => AnimGroup([...Object.values(f.pts).map((p) => p.show(rt)), f.O.show(rt)]);
    f.show = (rt = 1) => Succession([AnimGroup([Create(f.circle, { runTime: rt }), Create(f.poly, { runTime: rt })]), f.labels()]);
    return f;
  }
  const radius10 = (ctx) => {
    const r = seg(P.O, P.D, { stroke: K.gold, width: 2.5, z: 8 });
    const lab = label(ctx, `${tc(K.gold, '10\\text{ cm}')}`, [ctx.narrow ? 0.78 : 0.7, 1.75], K.gold, { size: ctx.narrow ? 14 : 16 });
    return { r, lab };
  };
  // the number line of square centimeters under the pentagon, and its marker for the held guess
  function areaLine(ctx) {
    const before = new Set(ctx.scene.mobs);
    const nl = NL.line(ctx.scene, { y: PLINE.y, at: PLINE.at, unit: PLINE.unit, span: PLINE.span, arrows: false, ticks: { every: 50, label: 100 }, id: 'pcm2' });
    const unit = label(ctx, '\\text{cm}^2', [PLINE.x(400)[0] + 0.55, PLINE.y], K.muted, { size: ctx.narrow ? 13 : 16 });
    return { nl, unit, show: () => AnimGroup([nl.show(), Write(unit, { runTime: 0.5 })]), mobs: () => [...since(ctx, before), unit] };
  }
  const pentMarker = (nl) => nl.marker({ id: 'pent', range: PLINE.span, snap: 1, start: 0, label: 'Your guess for the pentagon’s area in square centimeters: slide along the line' });
  beat('pent-q', {
    learn: 'Remember the turtle’s pentagon with a 10-cm radius? Slide the gray dot along the number line to guess its area. We check it later.',
    teach: 'Slide the gray dot to guess.',
    ask: 'What is the area of the regular pentagon the turtle drew, whose radius is 10 cm?',
    answer: 'Any estimate for now; the lesson works it out later: about 238 cm².',
  }, async (ctx) => {
    tints(ctx, [['10-cm radius', K.gold, 'text']]);
    ctx.say();
    // the small pentagon grows into the pentagon with a 10-cm radius; the other shapes go
    const kp = S.known[2].f;
    const others = [S.known[0].f, S.known[0].tex, S.known[1].f, S.known[1].tex, S.known[2].tex];
    await ctx.play(AnimGroup([fadeAll(others, 0.5), Transform(kp, { pts: ['D', 'E', 'A', 'B', 'C'].map((n) => P[n]) }, { runTime: 1.2 }), frame(ctx, PENT.boxLine, {}, 1.2)]));
    S.known = null;
    S.pent = pentFig(ctx);
    await ctx.play(AnimGroup([Create(S.pent.circle, { runTime: 0.8 }), S.pent.labels()]));
    ctx.scene.add(S.pent.poly);
    ctx.scene.remove(kp);
    S.rad = radius10(ctx);
    await ctx.play(AnimGroup([Create(S.rad.r, { runTime: 0.5 }), Write(S.rad.lab, { runTime: 0.5 })]));
    // the turtle that walked it, in gray, resting inside corner C and facing along CB
    S.tu = CH14.turtle(ctx.scene, { at: [2.2, 0.45], heading: -108, size: 0.95, gray: true, z: 10 });
    await ctx.play(S.tu.show({ runTime: 0.8 }));
    const before = new Set(ctx.scene.mobs);
    S.line = areaLine(ctx);
    await ctx.play(S.line.show());
    const w = pentMarker(S.line.nl);
    S.pentGuess = await ctx.ask(w, { default: 240 });
    say(ctx, 'Your guess is saved. Now we look for a formula for the area of any regular polygon, starting from its radius.', 'Guess saved; we check it later.');
    await ctx.play(AnimGroup([Indicate(S.rad.r, { scale: 1.04, runTime: 1.2 }), Indicate(S.rad.lab, { scale: 1.15, runTime: 1.2 })]));
    S.lineMobs = since(ctx, before);
  });

  // ================================================================== cutting the pentagon into slices
  beat('need', {
    learn: 'The Triangle Area Theorem gives any triangle’s area: ½ · base · altitude. A pentagon is not a triangle, but we could cut it into triangles.',
    teach: 'Goal: cut it into triangles.',
    ask: 'We can find the area of any triangle. How could that help with a pentagon?',
    answer: 'A triangle’s area is ½ · base · altitude (Triangle Area Theorem). If the pentagon is cut into triangles, its area is the sum of theirs.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.lineMobs, ...S.tu.mobs, S.rad.lab], 0.5), frame(ctx, PENT.boxNeed, {}, 0.8)]));
    S.lineMobs = S.line = S.tu = null;
    const inside = fill(['D', 'E', 'A', 'B', 'C'].map((n) => P[n]), K.peri, 0.3, 2);
    await ctx.play(FadeIn(inside, { runTime: 0.5 }));
    await ctx.play(FadeOut(inside, { runTime: 0.6 }));
    const sm = PENT.sample;
    S.sample = [
      poly(sm.pts, { width: lw(ctx) }),
      seg(sm.pts[2], sm.foot, { stroke: K.muted, width: 1.5, dash: [5, 4] }),
      label(ctx, '\\tfrac12 \\cdot \\text{base} \\cdot \\text{altitude}', sm.text, K.white, { size: ctx.narrow ? 14 : 17 }),
    ];
    await ctx.play(Create(S.sample[0], { runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(S.sample[1], { runTime: 0.5 }), Write(S.sample[2], { runTime: 0.7 })]));
  });

  const IDEA_SAY = {
    center: 'Yes. Radii from the center cut it into five triangles that are all alike, so measuring one tells us about all five.',
    corner: 'Diagonals from one corner make triangles of two different shapes. Radii from the center make five triangles that are all alike.',
    strips: 'Strips come in many shapes, each to be measured on its own. Radii from the center make five triangles that are all alike.',
  };
  const RING = ['D', 'C', 'B', 'A', 'E'];
  beat('idea', {
    learn: 'How should we cut the pentagon so that every piece is easy to measure? Tap a box below.',
    teach: 'Tap the box with the best way to cut it.',
    ask: 'How should the pentagon be cut so that every piece is easy to measure?',
    answer: 'Along the radii from the center to every corner: that makes five triangles that are all alike, so one measurement serves all five.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.sample, 0.4), frame(ctx, PENT.box, {}, 0.6)]));
    S.sample = null;
    await ctx.play(Indicate(S.pent.O.dot, { scale: 2, runTime: 0.8 }));
    await ctx.play(Indicate(S.pent.pts.A.dot, { scale: 2, runTime: 0.8 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'center', text: 'Radii from the center to every corner' }, { id: 'corner', text: 'Diagonals from one corner' },
      { id: 'strips', text: 'Straight strips across it' }], { layout: 'column' });
    await ctx.play(frame(ctx, PENT.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'center' });
    say(ctx, IDEA_SAY[g] || IDEA_SAY.center, 'Cut along the radii from the center.');
    await ctx.play(w.reveal('center'));
    S.opts = since(ctx, before);
    S.radii = ['C', 'B', 'A', 'E'].map((n) => seg(P.O, P[n], { stroke: K.gold, width: 2.5, z: 8 }));
    await ctx.play(LaggedStart(S.radii.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    S.radii.unshift(S.rad.r);
  });

  // the five slices, from side DC clockwise: slice i is O, RING[i], RING[i + 1]
  const sliceOf = (i) => [P.O, P[RING[i]], P[RING[(i + 1) % 5]]];
  beat('slices', {
    learn: 'Call them *slices*. All radii are equal and all sides are equal, so the five slices are congruent by S.S.S.',
    teach: 'Five congruent slices (S.S.S.).',
    ask: 'Why are the five slices congruent?',
    answer: 'Each slice is made of two radii and one side of the pentagon. All radii are equal and all sides of a regular polygon are equal, so any two slices have three pairs of equal sides: congruent by the S.S.S. Congruence Theorem.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, PENT.box, {}, 0.6)]));
    S.opts = null;
    S.slices = [0, 1, 2, 3, 4].map((i) => fill(sliceOf(i), K.peri, 0.25, 2));
    await ctx.play(LaggedStart(S.slices.map((f) => FadeIn(f, { runTime: 0.4 })), { lagRatio: 0.3 }));
    // the slices come apart a little and close again, so they read as pieces
    const out = S.slices.map((f, i) => { const [, a, b] = sliceOf(i), m = FIG.mid(a, b), d = Math.hypot(m[0], m[1]); return [m[0] / d * 0.3, m[1] / d * 0.3]; });
    await ctx.play(AnimGroup(S.slices.map((f, i) => Shift(f, out[i], { runTime: 0.6 }))));
    await ctx.play(AnimGroup(S.slices.map((f, i) => Shift(f, [-out[i][0], -out[i][1]], { runTime: 0.6 }))));
    S.ticks = RING.map((n, i) => ticks(ctx, P[n], P[RING[(i + 1) % 5]], 1));
    await ctx.play(LaggedStart(S.ticks.map((t) => t.show()), { lagRatio: 0.2 }));
    await ctx.play(Indicate(S.radii, { scale: 1.05, runTime: 0.8 }));
  });

  // the slice △AOB with its base AB (s) and its altitude, the apothem OG (h)
  beat('one-slice', {
    learn: 'In △AOB, side AB (length s) is the base. The apothem OG, of length $h$, meets AB at a right angle, so it is the altitude: area ½ · s · $h$.',
    teach: 'One slice: $\\tfrac12 s h$.',
    ask: 'What is the area of one slice, △AOB?',
    answer: '½sh: the side AB, of length s, is its base, and the apothem OG, of length h, is perpendicular to AB, so it is the altitude to that base.',
  }, async (ctx) => {
    tints(ctx, [['apothem', K.teal, 'text']]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('slice', `\\alpha\\triangle ${rm('AOB')} = ${HALF12}\\, s h`);
    await ctx.play(AnimGroup([fadeAll(S.ticks.flatMap((t) => t.mobs), 0.4), frame(ctx, PENT.box, q.inset(), 0.7),
      ...S.slices.map((f, i) => (i === 2 ? Wait(0) : Transform(f, { fillOpacity: 0.07 }, { runTime: 0.6 })))]));
    S.ticks = null;
    S.ab = seg(P.A, P.B, { width: 3.5, z: 9 });
    S.sLab = label(ctx, 's', [0, -3.2], K.white, { size: ctx.narrow ? 16 : 19 });
    await ctx.play(AnimGroup([Create(S.ab, { runTime: 0.5 }), Write(S.sLab, { runTime: 0.5 })]));
    S.og = seg(P.O, P.G, { stroke: K.teal, width: 2.5, z: 8 });
    S.hLab = label(ctx, tc(K.teal, 'h'), [0.3, -1.45], K.teal, { size: ctx.narrow ? 16 : 19 });
    S.ogMark = mark(ctx, P.G, P.O, P.B, { rpx: ctx.narrow ? 9 : 11, width: 1.5 });
    S.G = point(ctx, P.G, 'G', 140, { r: 4, gap: ctx.narrow ? 15 : 17 });
    await ctx.play(Create(S.og, { runTime: 0.7 }));
    await ctx.play(AnimGroup([S.ogMark.show({ runTime: 0.4 }), S.G.show(), Write(S.hLab, { runTime: 0.5 })]));
    await ctx.play(q.show(['slice']));
  });

  beat('n-slices', {
    learn: 'This pentagon has 5 slices; a regular polygon with n sides has n. So its area is n times one slice: ${\\alpha = \\tfrac12 n s h}$.',
    teach: 'n slices: $\\alpha = \\tfrac12 n s h$.',
    ask: 'What is the area of the whole regular polygon with n sides?',
    answer: 'n times the area of one slice: α = n · ½sh, which is written α = ½nsh.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup(S.slices.map((f) => Transform(f, { fillOpacity: 0.25 }, { runTime: 0.6 }))));
    const q = S.eq;
    q.add('area', `\\alpha = n \\cdot ${HALF12}\\, s h`);
    await ctx.play(frame(ctx, PENT.box, q.inset(), 0.4));
    await ctx.play(q.show(['area']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'area', `\\alpha = ${HALF12}\\, n s h`, { runTime: 1.2 }));
  });

  beat('rho-h', {
    learn: 'But $n s$ is the perimeter, so $\\alpha = \\tfrac12 \\rho h$: the area is half the perimeter times the apothem.',
    teach: 'Half the perimeter times the apothem.',
    ask: 'How can α = ½nsh be written with the perimeter?',
    answer: 'ns is the perimeter ρ (n sides of length s), so α = ½ρh: half the perimeter times the apothem.',
  }, async (ctx) => {
    ctx.say();
    await restack(ctx, [{ id: 'ns', tex: '\\rho = n s', color: K.muted }, { id: 'slice' }, { id: 'area' }], { region: PENT.box });
    S.pinkRim = poly(['D', 'E', 'A', 'B', 'C'].map((n) => P[n]), { stroke: K.pink, width: 4, z: 9 });
    await ctx.play(Create(S.pinkRim, { runTime: 1 }));
    await ctx.play(morphX(S.eq, 'area', `\\alpha = ${HALF12}\\, \\rho h`, { ids: ['ns'], key: [['n', null], ['s', null]], runTime: 1.3 }));
  });

  // ================================================================== the apothem from the radius
  beat('need-r', {
    learn: 'The Regular Polygon Perimeter Theorem gives ${\\rho = 2 N r}$, with ${N = n \\sin\\tfrac{180^\\circ}{n}}$. From the radius we still need the apothem $h$.',
    teach: 'Goal: the apothem from the radius.',
    ask: 'Why is α = ½ρh not yet a formula in terms of the radius?',
    answer: 'ρ comes from the radius by the Regular Polygon Perimeter Theorem (ρ = 2Nr, with N = n sin(180°/n)), but the apothem h is still unknown in terms of r.',
  }, async (ctx) => {
    ctx.tint([[HALF, null]]); // the half central angle is not drawn until the next beat: three tinted quantities at most
    ctx.say();
    await ctx.play(fadeAll([S.pinkRim], 0.5));
    S.pinkRim = null;
    await restack(ctx, [{ id: 'area' }, { id: 'rho', tex: '\\rho = 2 N r', color: K.muted }], { region: PENT.box });
    await ctx.play(Indicate(S.radii[3], { scale: 1.06, runTime: 0.8 }));
    await ctx.play(morphX(S.eq, 'rho', `\\rho = 2 n \\sin ${HALF_EQ}\\, r`, { key: [['N', null]], runTime: 1.3 }));
    S.eq.add('hq', 'h = \\;?', { color: K.muted });
    await ctx.play(frame(ctx, PENT.box, S.eq.inset(), 0.4));
    await ctx.play(S.eq.show(['hq']));
  });

  beat('right-tri', {
    learn: 'As in the perimeter lesson, OG cuts △AOB into two congruent right triangles, and ∠AOG is half the central angle: $\\tfrac{180^\\circ}{n}$.',
    teach: '∠AOG is half the central angle.',
    ask: 'What do we know about △AOG?',
    answer: 'It is a right triangle (OG ⊥ AB), congruent to △BOG by HL, so OG bisects the central angle 360°/n and ∡AOG = 180°/n.',
  }, async (ctx) => {
    ctx.tint([[HALF, K.lav]]);
    ctx.say();
    await ctx.play(AnimGroup(S.slices.map((f) => Transform(f, { fillOpacity: 0.07 }, { runTime: 0.5 }))));
    S.fAOG = fill([P.O, P.A, P.G], K.white, 0.18, 2);
    await ctx.play(FadeIn(S.fAOG, { runTime: 0.5 }));
    S.cAOG = mark(ctx, P.O, P.A, P.G, { color: K.lav, width: 2.5, rpx: ctx.narrow ? 22 : 28, fill: 0.25 });
    await ctx.play(S.cAOG.show({ runTime: 0.6 }));
    S.eq.add('ang', `\\measuredangle ${rm('AOG')} = ${HALF_EQ}`);
    await ctx.play(frame(ctx, PENT.box, S.eq.inset(), 0.4));
    await ctx.play(S.eq.show(['ang']));
  });

  const HQ_SAY = {
    cos: 'The cosine: the leg next to the angle over the hypotenuse. So $\\cos\\tfrac{180^\\circ}{n} = \\tfrac{h}{r}$.',
    sin: 'The sine uses the opposite leg, AG; we used it for the perimeter. $h$ lies next to the angle, so $\\tfrac{h}{r}$ is the cosine.',
  };
  beat('h-q', {
    learn: 'In right △AOG, OG is the leg next to ∠AOG and OA is the hypotenuse. Which ratio of ∠AOG is $h$ over $r$? Tap a box below.',
    teach: 'Tap the box naming the ratio h over r.',
    ask: 'In right △AOG, which ratio of ∠AOG is h over r?',
    answer: 'Its cosine: OG (length h) is the leg next to ∠AOG and OA (length r) is the hypotenuse, so cos(180°/n) = h/r.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(frame(ctx, PENT.zoom, S.eq.inset(), 0.8));
    S.rLab = label(ctx, tc(K.gold, 'r'), [-1.33, -1.12], K.gold, { size: ctx.narrow ? 16 : 19 });
    await ctx.play(AnimGroup([Indicate(S.og, { scale: 1.08, runTime: 0.7 }), Indicate(S.hLab, { scale: 1.3, runTime: 0.7 })]));
    await ctx.play(AnimGroup([Indicate(S.radii[3], { scale: 1.06, runTime: 0.7 }), Write(S.rLab, { runTime: 0.5 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'cos', text: 'The cosine of ∠AOG' }, { id: 'sin', text: 'The sine of ∠AOG' }],
      { layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, PENT.zoom, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'cos' });
    say(ctx, HQ_SAY[g] || HQ_SAY.cos, '$\\cos\\tfrac{180^\\circ}{n} = \\tfrac{h}{r}$.');
    await ctx.play(w.reveal('cos'));
    S.opts = since(ctx, before);
    await restack(ctx, [{ id: 'area' }, { id: 'rho' }, { id: 'ang' }, { id: 'cos', tex: `\\cos ${HALF_EQ} = \\dfrac{h}{r}` }],
      { region: PENT.zoom, insets: { bottom: w.inset().bottom } });
  });

  beat('h-r', {
    learn: 'Multiply both sides by the radius and swap sides: $h = r\\cos\\tfrac{180^\\circ}{n}$. Now the apothem, too, comes from the radius.',
    teach: 'So $h = r\\cos\\tfrac{180^\\circ}{n}$.',
    ask: 'How do we get h by itself?',
    answer: 'Multiply both sides of cos(180°/n) = h/r by r and swap the sides: h = r cos(180°/n).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, PENT.zoom, S.eq.inset(), 0.5)]));
    S.opts = null;
    await ctx.play(morphX(S.eq, 'cos', `h = r \\cos ${HALF_EQ}`, { runTime: 1.3 }));
  });

  // ================================================================== α = Mr²
  const SUB = `\\alpha = ${HALF12} \\left(2 n \\sin ${HALF_EQ}\\, r\\right)\\left(r \\cos ${HALF_EQ}\\right)`;
  beat('substitute', {
    learn: 'Now put both into $\\alpha = \\tfrac12 \\rho h$: replace the perimeter and the apothem by what they equal in terms of the radius.',
    teach: 'Replace the perimeter and the apothem.',
    ask: 'How do we write α = ½ρh in terms of the radius?',
    answer: 'Substitute ρ = 2n sin(180°/n) r and h = r cos(180°/n): α = ½(2n sin(180°/n) r)(r cos(180°/n)).',
  }, async (ctx) => {
    ctx.say();
    await restack(ctx, [{ id: 'rho' }, { id: 'cos' }, { id: 'area' }], { region: PENT.box });
    await ctx.wait(0.2);
    await ctx.play(morphX(S.eq, 'area', SUB, { ids: ['rho', 'cos'], key: [['\\rho', null], ['h', null]], runTime: 1.5 }));
  });

  beat('simplify', {
    learn: 'Tidy up: ½ and 2 cancel, and $r$ times $r$ is $r^2$. The other factors stay together in parentheses.',
    teach: '½ · 2 = 1, and r · r = r².',
    ask: 'How does ½(2n sin(180°/n) r)(r cos(180°/n)) simplify?',
    answer: '½ · 2 = 1 and r · r = r², so α = (n sin(180°/n) cos(180°/n)) r².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'area', `\\alpha = \\left(n \\sin ${HALF_EQ} \\cos ${HALF_EQ}\\right) r^2`, { runTime: 1.4 }));
  });

  beat('name-M', {
    learn: 'The part in parentheses depends only on n, the number of sides. Call it M. Then the area is simply ${\\alpha = M r^2}$.',
    teach: 'Call it M: $\\alpha = M r^2$.',
    ask: 'What is M?',
    answer: 'M = n sin(180°/n) cos(180°/n), a number that depends only on how many sides the polygon has. With it, the area is α = Mr².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'area', '\\alpha = M r^2', { key: [['n', 'M']], runTime: 1.3 }));
    S.eq.add('M', `M = n \\sin ${HALF_EQ} \\cos ${HALF_EQ}`);
    await ctx.play(frame(ctx, PENT.box, S.eq.inset(), 0.4));
    await ctx.play(S.eq.show(['M']));
  });

  // ================================================================== the theorem, for every regular polygon
  // the bottom edge of a card in px (its HTML is measured in the label layer when it is not on the stage yet)
  const cardBottom = (ctx, card) => {
    const el = card.el, out = !el.isConnected, keep = el.style.visibility;
    if (out) { el.style.visibility = 'hidden'; (ctx.scene.labels || document.body).appendChild(el); }
    const h = el.getBoundingClientRect().height;
    if (out) { el.remove(); el.style.visibility = keep; }
    return card.mob.y + h;
  };
  beat('theorem', {
    learn: 'No step used five, so this holds for every regular polygon: the *Regular Polygon Area Theorem*. At radius 10, ${\\tfrac12 \\rho h}$ always equals ${M r^2}$.',
    teach: 'The Regular Polygon Area Theorem.',
    ask: 'Why does the work on the pentagon prove the formula for every regular polygon?',
    answer: 'No step depended on the number of sides: the slices, the apothem as their altitude, the half central angle 180°/n and the cosine work the same way for any n. So every regular polygon with n sides and radius r has area α = Mr². On screen, at radius 10, ½ρh measured on the drawing always equals Mr².',
  }, async (ctx) => {
    tints(ctx, []); // ρ, h and r carry the colors of the readout below: three tinted symbols
    ctx.say();
    const parts = [...S.eq.mobs, ...S.slices, S.ab, S.sLab, S.og, S.hLab, ...arcMobs(S.ogMark), ...S.G.mobs, S.fAOG, ...arcMobs(S.cAOG), S.rLab, ...S.radii];
    await ctx.play(fadeAll(parts, 0.5));
    S.eq = S.slices = S.ab = S.sLab = S.og = S.hLab = S.ogMark = S.G = S.fAOG = S.cAOG = S.rLab = S.radii = S.rad = null;
    const card = (S.card = CH8.card(ctx.scene, {
      title: 'Regular Polygon Area Theorem',
      text: 'A regular polygon with n sides and radius r has area $\\alpha = M r^2$, where $M = n \\sin\\tfrac{180^\\circ}{n}\\cos\\tfrac{180^\\circ}{n}$.',
      place: ctx.narrow ? 'bottom' : 'right', width: ctx.narrow ? undefined : 300,
    }));
    // a polygon of radius 10 cm, cut into its slices, takes the pentagon's place and changes its number of sides;
    // ½ρh is measured on the drawing
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: PENT.r, n: 5, width: lw(ctx), circle: { color: K.muted }, slices: 'all', fill: K.peri, fillOpacity: 0.25, radii: [0], z: 4 }));
    S.rTen = label(ctx, tc(K.gold, '10'), [ctx.narrow ? 0.75 : 0.65, 1.7], K.gold, { size: ctx.narrow ? 14 : 17 });
    const k = PENT.cm / PENT.r;
    const rows = [
      { id: 'n', label: '\\text{sides } n', value: () => ng.n(), dp: 0 },
      { id: 'half', label: tc(K.white, `${HALF12} ${tc(K.pink, '\\rho')} ${tc(K.teal, 'h')} \\text{ (measured)}`), value: () => 0.5 * ng.n() * ng.s() * ng.h() * k * k, dp: 2, color: K.peri },
      { id: 'f', label: tc(K.white, `M ${tc(K.gold, 'r')}^2`), value: () => CH14.M(ng.n()) * PENT.cm * PENT.cm, dp: 2, color: K.peri },
    ];
    if (ctx.narrow) {
      S.read = CH7.readout(ctx.scene, rows, { place: 'top' });
      await ctx.play(frame(ctx, PENT.box, merge(card.inset(), S.read.inset()), 0.8));
    } else {
      S.read = CH7.readout(ctx.scene, rows, { place: 'top-right', offset: cardBottom(ctx, card) - ctx.scene.baseInsets.top });
      await ctx.play(frame(ctx, PENT.box, { right: Math.max(card.inset().right, S.read.inset().right) }, 0.8));
    }
    await ctx.play(card.show());
    await ctx.play(ng.show({ runTime: 0 }));
    ctx.scene.remove(...S.pent.mobs().filter(live));
    await ctx.play(Write(S.rTen, { runTime: 0.4 }));
    await ctx.play(S.read.show());
    for (const n of [6, 8, 3, 10, 5]) {
      await ctx.play(ng.toN(n, { runTime: 0.8 }));
      await ctx.wait(0.5);
    }
  });

  // ================================================================== the turtle's pentagon, answered
  beat('pent-plug', {
    learn: 'Now the turtle’s pentagon: $n = 5$, so $\\tfrac{180^\\circ}{n} = 36^\\circ$ and $M = 5 \\sin 36^\\circ \\cos 36^\\circ$. Its radius is 10 cm.',
    teach: 'n = 5 and radius 10 cm.',
    ask: 'What are n, 180°/n, M and r for the turtle’s pentagon?',
    answer: 'n = 5, so 180°/n = 36° and M = 5 sin 36° cos 36°; r = 10 cm. So α = (5 sin 36° cos 36°)(10)².',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['10 cm', K.gold, 'text']]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('p', '\\alpha = M r^2');
    frameNow(ctx, PENT.boxLine, q.inset());
    S.pent = pentFig(ctx);
    S.rad = radius10(ctx);
    await ctx.play(S.pent.show(0.8));
    await ctx.play(AnimGroup([Create(S.rad.r, { runTime: 0.5 }), Write(S.rad.lab, { runTime: 0.5 })]));
    S.line = areaLine(ctx);
    await ctx.play(S.line.show());
    const w = (S.pentW = pentMarker(S.line.nl));
    w.setDraft(S.pentGuess === undefined ? 240 : S.pentGuess);
    w.lock();
    await ctx.play(q.show(['p']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'p', '\\alpha = (5 \\sin 36^\\circ \\cos 36^\\circ)(10)^2', { labels: [S.rad.lab], key: [['M', null], ['r', null]], runTime: 1.3 }));
  });

  const PA_CLOSE = 'Close! ${5 \\cdot 10^2 = 500}$. A calculator gives ${\\sin 36^\\circ \\approx 0.588}$, ${\\cos 36^\\circ \\approx 0.809}$, so ${\\alpha \\approx 500(0.588)(0.809) \\approx 238}$ cm².';
  const PA_FAR = '${5 \\cdot 10^2 = 500}$. A calculator gives ${\\sin 36^\\circ \\approx 0.588}$, ${\\cos 36^\\circ \\approx 0.809}$, so ${\\alpha \\approx 238}$ cm². Compare your guess.';
  beat('pent-a', {
    learn: PA_FAR,
    teach: 'The pentagon: about 238 cm².',
    ask: 'What is the area of the turtle’s pentagon?',
    answer: 'α = (5 sin 36° cos 36°)(10)² = 500 sin 36° cos 36° ≈ 500(0.588)(0.809) ≈ 238 cm².',
  }, async (ctx) => {
    const g = S.pentGuess === undefined ? 240 : S.pentGuess;
    say(ctx, Math.abs(g - PLINE.truth) <= PLINE.tol ? PA_CLOSE : PA_FAR, 'The pentagon: about 238 cm².');
    const q = S.eq;
    await ctx.play(morphX(q, 'p', '\\alpha = 500 \\sin 36^\\circ \\cos 36^\\circ', { runTime: 1.3 }));
    q.add('sv', '\\sin 36^\\circ \\approx 0.588,\\ \\cos 36^\\circ \\approx 0.809', { color: K.muted });
    q.add('pv', `\\alpha \\approx 500(0.588)(0.809) \\approx 238`);
    await ctx.play(frame(ctx, PENT.boxLine, q.inset(), 0.4));
    await ctx.play(q.show(['sv']));
    await ctx.play(q.show(['pv']));
    S.pFill = fill(['D', 'E', 'A', 'B', 'C'].map((n) => P[n]), K.peri, 0.3, 2);
    await ctx.play(AnimGroup([FadeIn(S.pFill, { runTime: 0.8 }), S.pentW.reveal(PLINE.truth, { tol: PLINE.tol, label: '\\approx 238' })]));
  });

  // ================================================================== a check: the square WRAT with side 6
  const SP = SQ.P;
  beat('square', {
    learn: 'A check: square WRAT with side 6 and center H. The Square Corollary gives its area: ${6^2 = 36}$.',
    teach: 'Square WRAT, side 6: area 36.',
    ask: 'What is the area of the square WRAT with side 6?',
    answer: '6² = 36, by the Square Corollary.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('sq', '\\alpha = 6^2 = 36');
    frameNow(ctx, SQ.box, q.inset());
    S.sq = poly(['W', 'R', 'A', 'T'].map((n) => SP[n]), { width: lw(ctx) });
    S.sqPts = [['W', 135], ['R', 45], ['A', 315], ['T', 225]].map(([n, a]) => point(ctx, SP[n], n, a, { r: 4, gap: ctx.narrow ? 13 : 15 }));
    S.H = point(ctx, SP.H, 'H', 90, { r: 4, gap: ctx.narrow ? 14 : 16 });
    S.six = label(ctx, '6', [0, 2.85], K.white, { size: ctx.narrow ? 15 : 18 });
    await ctx.play(Create(S.sq, { runTime: 0.9 }));
    await ctx.play(AnimGroup([...S.sqPts.map((p) => p.show(0.4)), S.H.show(0.4), Write(S.six, { runTime: 0.4 })]));
    await ctx.play(q.show(['sq']));
  });

  beat('square-r', {
    learn: 'Its diagonal is ${6\\sqrt2}$ (Square Diagonal Corollary), and the center H is its midpoint, so the radius HT is ${3\\sqrt2}$.',
    teach: 'Radius HT: half the diagonal, $3\\sqrt2$.',
    ask: 'What is the radius HT of the square WRAT with side 6?',
    answer: 'Its diagonal is 6√2 (Square Diagonal Corollary) and the center H is its midpoint, so the radius HT is half of it: 3√2.',
  }, async (ctx) => {
    tints(ctx, [['HT', K.gold, 'text'], ['3\\sqrt2', K.gold]]);
    ctx.say();
    S.diag = seg(SP.T, SP.R, { stroke: K.muted, width: 1.5, dash: [6, 5], z: 5 });
    await ctx.play(Create(S.diag, { runTime: 0.7 }));
    S.ht = seg(SP.H, SP.T, { stroke: K.gold, width: 2.5, z: 8 });
    S.htLab = label(ctx, tc(K.gold, '3\\sqrt2'), [-1.6, -0.82], K.gold, { size: ctx.narrow ? 15 : 18 });
    await ctx.play(AnimGroup([Create(S.ht, { runTime: 0.6 }), Write(S.htLab, { runTime: 0.6 })]));
  });

  beat('square-check', {
    learn: 'For n = 4, ${\\tfrac{180^\\circ}{4} = 45^\\circ}$: ${M = 4 \\sin 45^\\circ \\cos 45^\\circ = 4(\\tfrac{\\sqrt2}{2})^2 = 2}$, so ${\\alpha = 2(3\\sqrt2)^2 = 2 \\cdot 18 = 36}$. Same area.',
    teach: 'The theorem gives 36 too.',
    ask: 'Does α = Mr² give the same area for the square?',
    answer: 'Yes. For n = 4, 180°/n = 45° and sin 45° = cos 45° = √2/2, so M = 4(√2/2)² = 4 · ½ = 2; with r = 3√2, Mr² = 2(3√2)² = 2 · 18 = 36.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    q.add('m', 'M = 4 \\sin 45^\\circ \\cos 45^\\circ = 2', { color: K.muted });
    q.add('th', '\\alpha = M r^2');
    await ctx.play(frame(ctx, SQ.box, q.inset(), 0.5));
    await ctx.play(q.show(['m', 'th']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'th', '\\alpha = 2(3\\sqrt2)^2 = 2 \\cdot 18 = 36', { ids: ['m'], labels: [S.htLab], key: [['M', null], ['r', null]], runTime: 1.4 }));
    await ctx.play(Indicate([q.line('sq'), q.line('th')], { scale: 1.08, runTime: 0.9 }));
  });

  // ================================================================== doubling the number of sides
  const DCOLS = () => [
    { id: 'n', head: 'n', fmt: (v) => String(v) },
    { id: 'M', head: '$M$', fmt: (v) => CH14.fmt(v, 4) },
    { id: 'a', head: '$\\alpha = M r^2$', color: K.peri, fmt: (v) => CH14.fmt(v, 2) },
  ];
  const DB_SAY = {
    smaller: 'Yes: the gains are 56.13, 15.13 and 3.85. As with the perimeter, the area creeps up as the polygon fills its circle.',
    doubles: 'From 237.76 to 293.89 is far from double. The gains are 56.13, 15.13 and 3.85: smaller and smaller.',
    equal: 'The gains are 56.13, then 15.13, then 3.85, each about a quarter of the one before: far from equal.',
  };
  beat('doubling-q', {
    learn: 'Keep this circle of radius 10 and double the sides again and again. What does the area do? Think of the perimeter. Tap a box below.',
    teach: 'Tap the box for the area as n doubles.',
    ask: 'When a regular polygon in a circle of radius 10 gets twice as many sides, again and again, what happens to its area?',
    answer: 'It grows by smaller and smaller amounts: 237.76, 293.89, 309.02, 312.87, gains of 56.13, 15.13 and 3.85. The polygon already fills most of its circle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['radius 10', K.gold, 'text']]);
    ctx.say();
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: DOUBLE.r, n: 5, width: lw(ctx), fill: K.peri, fillOpacity: 0.25, circle: { color: K.muted }, radii: [0], z: 4 }));
    S.rTen = label(ctx, tc(K.gold, '10'), [ctx.narrow ? 0.75 : 0.65, 1.7], K.gold, { size: ctx.narrow ? 14 : 17 });
    const tb = (S.table = CH14.table(ctx.scene, { cols: DCOLS(), maxRows: 4, reserve: 4 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'doubles', text: 'It doubles each time' }, { id: 'equal', text: 'It grows by equal amounts' },
      { id: 'smaller', text: 'It grows by smaller and smaller amounts' }], { layout: 'column' });
    frameNow(ctx, DOUBLE.box, merge(tb.inset(), { bottom: w.inset().bottom }));
    await ctx.play(ng.show({ runTime: 1 }));
    await ctx.play(Write(S.rTen, { runTime: 0.4 }));
    await ctx.play(tb.addRow(DOUBLE.row(5)));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'smaller' });
    say(ctx, DB_SAY[g] || DB_SAY.smaller, 'It grows by less and less.');
    await ctx.play(w.reveal('smaller'));
    S.opts = since(ctx, before);
    for (const n of DOUBLE.stops.slice(1)) {
      await ctx.play(AnimGroup([ng.toN(n, { runTime: 0.8 }), tb.addRow(DOUBLE.row(n))]));
      await ctx.wait(0.2);
    }
    const gains = DOUBLE.gains();
    await ctx.play(LaggedStart(gains.map((d, i) => S.table.note(i, `+${d}`, { color: K.peri })), { lagRatio: 0.5 }));
  });

  // ================================================================== the windows
  const WL = (ctx) => (ctx.narrow ? WIN.narrow : WIN.wide);
  const glass = (pts) => fill(pts, K.white, 0.08, 1);
  // a board: a gray triangle with two dark seams parallel to its long side
  function board(ctx, corner, a, b) {
    const f = fill([corner, a, b], K.muted, 0.45, 3);
    const at = (t) => [[corner[0] + (a[0] - corner[0]) * t, corner[1] + (a[1] - corner[1]) * t], [corner[0] + (b[0] - corner[0]) * t, corner[1] + (b[1] - corner[1]) * t]];
    const seams = [0.4, 0.72].map((t) => { const [p, q] = at(t); return seg(p, q, { stroke: '#1e1e1e', width: 1.5, z: 4 }); });
    return [f, ...seams];
  }
  beat('window', {
    learn: 'A puzzle: half of a square window, a yard on a side, was boarded up, yet it was still a square a yard tall and across. How?',
    teach: 'Half boarded, yet still a square: how?',
    ask: 'How can a square window one yard on a side be half boarded and still be a square one yard high and one yard wide?',
    answer: 'Join the midpoints of its sides: the inner square stands on a corner, one yard high and one yard wide, and the four corner triangles boarded up are half the window.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = WL(ctx), sq = L.sq;
    frameNow(ctx, L.sqBox);
    S.sqGlass = glass(sq.corners);
    S.sqFrame = poly(sq.corners, { width: 3, z: 6 });
    const h = sq.s / 2;
    S.yd = [label(ctx, '1\\text{ yd}', [sq.c[0] - h / 2, sq.c[1] + h + 0.4], K.white, { size: ctx.narrow ? 14 : 17 }),
      label(ctx, '1\\text{ yd}', [sq.c[0] - h - 0.3, sq.c[1] + h / 2], K.white, { size: ctx.narrow ? 14 : 17, align: 'right' })];
    await ctx.play(AnimGroup([Create(S.sqFrame, { runTime: 1 }), FadeIn(S.sqGlass, { runTime: 1 })]));
    await ctx.play(LaggedStart(S.yd.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  beat('window-how', {
    learn: 'Join the side midpoints: they make a square standing on its corner, a yard tall and a yard across.',
    teach: 'Join the midpoints: a square on its corner.',
    ask: 'What shape do the midpoints of the window’s sides make, and how big is it?',
    answer: 'A square standing on its corner. From the top midpoint to the bottom one is a yard, and from the left midpoint to the right one is a yard, so it is a yard tall and a yard across.',
  }, async (ctx) => {
    ctx.say();
    const sq = WL(ctx).sq;
    S.sqMids = sq.mids.map((m) => new Dot(m, { r: 4.5, style: { fill: K.white, stroke: 'none' }, z: 20 }));
    await ctx.play(LaggedStart(S.sqMids.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate(S.sqMids, { scale: 1.8, runTime: 0.7 }));
    S.diamond = poly(sq.mids, { width: 2.5, z: 7 });
    await ctx.play(Create(S.diamond, { runTime: 0.9 }));
  });

  beat('window-half', {
    learn: 'The dashed lines cut the window into quarters. Board up the corners outside the tilted square: each board fills half of a quarter.',
    teach: 'Board the corners: half of each quarter.',
    ask: 'Why do the boards cover exactly half of the square window?',
    answer: 'The two lines through the midpoints cut the window into four small squares, and each side of the inner square is a diagonal of one of them, which cuts it in half. So the boards cover half of each quarter, half in all.',
  }, async (ctx) => {
    ctx.say();
    const sq = WL(ctx).sq;
    S.midlines = [seg(sq.mids[0], sq.mids[2], { stroke: K.muted, width: 1.5, dash: [6, 5], z: 5 }), seg(sq.mids[1], sq.mids[3], { stroke: K.muted, width: 1.5, dash: [6, 5], z: 5 })];
    await ctx.play(AnimGroup(S.midlines.map((m) => Create(m, { runTime: 0.7 }))));
    S.sqBoards = sq.corners.map((c, i) => board(ctx, c, sq.mids[i], sq.mids[(i + 3) % 4]));
    await ctx.play(LaggedStart(S.sqBoards.map((b) => FadeIn(b, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== your turn: the hexagonal window
  const YT_SAY = {
    threeq: 'Yes, ¾. Boarding the hexagon this way covers only a quarter of it, less than the square’s half. Next: why.',
    half: '½ was the square’s answer, but a hexagon’s corners are blunter, so its corner boards are smaller. The small hexagon gets ¾ of the light.',
    twothirds: 'Close, but it is ¾. The small hexagon’s radius is the big one’s apothem, as the next step shows.',
  };
  beat('your-turn', {
    learn: 'Your turn: a regular hexagonal window is boarded the same way. What share of the big window’s light does the small hexagon let in?',
    teach: 'Your turn: tap the small hexagon’s share.',
    ask: 'A regular hexagonal window is boarded by joining the midpoints of its sides. What share of the light does the small hexagon let in?',
    answer: '¾. The small hexagon’s radius is the big one’s apothem, r cos 30°, and both have the same M, so the areas compare as (cos 30°)² = ¾.',
  }, async (ctx) => {
    ctx.say();
    const L = WL(ctx), hx = L.hex;
    await ctx.play(frame(ctx, L.box, {}, 0.8));
    S.hxGlass = glass(hx.corners);
    S.hxFrame = poly(hx.corners, { width: 3, z: 6 });
    await ctx.play(AnimGroup([Create(S.hxFrame, { runTime: 1 }), FadeIn(S.hxGlass, { runTime: 1 })]));
    S.hxSmall = poly(hx.mids, { width: 2.5, z: 7 });
    await ctx.play(Create(S.hxSmall, { runTime: 0.9 }));
    S.hxBoards = hx.corners.map((c, i) => board(ctx, c, hx.mids[i], hx.mids[(i + 5) % 6]));
    await ctx.play(LaggedStart(S.hxBoards.map((b) => FadeIn(b, { runTime: 0.4 })), { lagRatio: 0.25 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'half', text: '½ as much' }, { id: 'twothirds', text: '⅔ as much' }, { id: 'threeq', text: '¾ as much' }],
      { markWrong: true, layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'threeq' });
    say(ctx, YT_SAY[g] || YT_SAY.threeq, 'The small hexagon gets ¾ of the light.');
    await ctx.play(w.reveal('threeq'));
    S.opts = since(ctx, before);
    S.hxFill = fill(hx.mids, K.peri, 0.35, 2);
    await ctx.play(FadeIn(S.hxFill, { runTime: 0.7 }));
    await ctx.play(Indicate(S.hxFrame, { scale: 1.03, runTime: 0.8 }));
  });

  // the hexagon alone, with room for the equations
  const hexBox = (ctx) => { const hx = WL(ctx).hex; return [hx.c[0] - 3.4, hx.c[1] - 3.3, hx.c[0] + 3.4, hx.c[1] + 3.3]; };
  beat('your-turn-why', {
    learn: 'The small hexagon’s corners are the big one’s side midpoints, so its radius is the big one’s apothem: ${h = r\\cos 30^\\circ}$, since ${\\tfrac{180^\\circ}{6} = 30^\\circ}$.',
    teach: 'Small radius $= r\\cos 30^\\circ$.',
    ask: 'How is the small hexagon’s radius related to the big one?',
    answer: 'Its corners are the midpoints of the big hexagon’s sides, so its radius OG is the big one’s apothem. In right △AOG, ∡AOG = 180°/6 = 30°, so OG = r cos 30°.',
  }, async (ctx) => {
    ctx.say();
    const hx = WL(ctx).hex, O = hx.c, A = hx.corners[0], G = hx.mids[0];
    const q = (S.eq = eqsAt(ctx, { width: 320 }));
    q.add('h6', 'h = r \\cos 30^\\circ');
    const sqParts = [S.sqGlass, S.sqFrame, ...S.yd, ...S.sqMids, S.diamond, ...S.sqBoards.flat(), ...S.midlines];
    await ctx.play(AnimGroup([fadeAll([...S.opts, ...sqParts], 0.5), frame(ctx, hexBox(ctx), q.inset(), 0.9)]));
    S.opts = null;
    S.hO = point(ctx, O, 'O', 300, { r: 4, gap: ctx.narrow ? 14 : 16 });
    S.oa = seg(O, A, { stroke: K.gold, width: 2.5, z: 8 });
    S.og = seg(O, G, { stroke: K.teal, width: 2.5, z: 8 });
    S.fAOG = fill([O, A, G], K.white, 0.16, 2);
    S.oaLab = label(ctx, tc(K.gold, 'r'), [O[0] + 0.32, O[1] + 1.5], K.gold, { size: ctx.narrow ? 16 : 19 });
    S.ogLab = label(ctx, tc(K.teal, 'h'), [O[0] - 0.91, O[1] + 0.98], K.teal, { size: ctx.narrow ? 16 : 19 });
    await ctx.play(S.hO.show());
    await ctx.play(AnimGroup([Create(S.oa, { runTime: 0.6 }), Write(S.oaLab, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(S.og, { runTime: 0.6 }), Write(S.ogLab, { runTime: 0.5 }), FadeIn(S.fAOG, { runTime: 0.6 })]));
    S.gMark = mark(ctx, G, O, A, { rpx: ctx.narrow ? 9 : 11, width: 1.5 });
    S.cA = mark(ctx, O, A, G, { color: K.lav, width: 2.5, rpx: ctx.narrow ? 24 : 32, fill: 0.25, label: '30^\\circ', labelColor: K.lav });
    await ctx.play(AnimGroup([S.gMark.show({ runTime: 0.4 }), S.cA.show({ runTime: 0.6 })]));
    await ctx.play(q.show(['h6']));
  });

  beat('your-turn-ratio', {
    learn: 'Both have six sides, so the same M. Small area ÷ big area: M and $r^2$ cancel, leaving ${(\\cos 30^\\circ)^2 = (\\tfrac{\\sqrt3}{2})^2 = \\tfrac34}$.',
    teach: 'Same M: the ratio is $(\\cos 30^\\circ)^2 = \\tfrac34$.',
    ask: 'Why does the small hexagon let in exactly ¾ of the light?',
    answer: 'Both have the same M (six sides each). Small area ÷ big area = M(r cos 30°)² ÷ Mr² = (cos 30°)² = (√3/2)² = ¾.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    const ratio = '\\dfrac{\\alpha_{\\text{small}}}{\\alpha_{\\text{big}}}';
    q.add('ratio', `${ratio} = \\dfrac{M (r \\cos 30^\\circ)^2}{M r^2}`);
    await ctx.play(frame(ctx, hexBox(ctx), q.inset(), 0.5));
    await ctx.play(q.show(['ratio']));
    await ctx.wait(0.4);
    await ctx.play(morphX(q, 'ratio', `${ratio} = (\\cos 30^\\circ)^2`, { runTime: 1.4 }));
    q.add('val', '= \\left(\\tfrac{\\sqrt3}{2}\\right)^2 = \\tfrac34');
    await ctx.play(frame(ctx, hexBox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['val']));
    await ctx.play(Indicate(S.hxFill, { scale: 1.02, runTime: 0.8 }));
  });

  // ================================================================== the map once more (hook resolved)
  beat('resolve', {
    learn: 'Back to the map. The side formula ${s = 2r\\sin\\tfrac{180^\\circ}{n}}$ with n = 3 gives ${10 = r\\sqrt3}$, so a face’s radius is ${\\tfrac{10}{\\sqrt3} \\approx 5.77}.$',
    teach: 'One face: radius $\\tfrac{10}{\\sqrt3} \\approx 5.77$.',
    ask: 'What is the radius of one face of the map, an equilateral triangle with side 10 cm?',
    answer: 'By s = 2r sin(180°/n) with n = 3: 10 = 2r sin 60° = r√3, so r = 10/√3 ≈ 5.77 cm.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('s', `s = 2 r \\sin ${HALF_EQ}`);
    frameNow(ctx, MAP.qbox, q.inset());
    S.net = netMobs(ctx);
    await ctx.play(LaggedStart(S.net.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.06 }));
    const t = MAP.tris[MAP.face], c = MAP.faceC;
    const dim = S.net.filter((m, i) => i !== MAP.face).map((m) => Transform(m, { strokeOpacity: 0.15 }, { runTime: 1 }));
    await ctx.play(AnimGroup([frame(ctx, MAP.faceBox, q.inset(), 1), ...dim]));
    S.fc = new Dot(c, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 20 });
    S.fr = seg(c, t[2], { stroke: K.gold, width: 2.5, z: 8 });
    S.frLab = label(ctx, tc(K.gold, 'r'), [c[0] + 0.16, c[1] + 0.42], K.gold, { size: ctx.narrow ? 15 : 18 });
    S.fs = label(ctx, '10', [c[0], t[0][1] - 0.18], K.white, { size: ctx.narrow ? 13 : 16 });
    await ctx.play(AnimGroup([FadeIn(S.fc, { runTime: 0.4 }), Create(S.fr, { runTime: 0.6 }), Write(S.frLab, { runTime: 0.5 }), Write(S.fs, { runTime: 0.5 })]));
    await ctx.play(q.show(['s']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 's', '10 = 2 r \\sin 60^\\circ = r\\sqrt3', { labels: [S.fs], key: [['s', null]], runTime: 1.3 }));
    q.add('r', 'r = \\dfrac{10}{\\sqrt3} \\approx 5.77');
    await ctx.play(frame(ctx, MAP.faceBox, q.inset(), 0.4));
    await ctx.play(q.show(['r']));
  });

  beat('resolve-a', {
    learn: 'So ${M = 3\\sin 60^\\circ\\cos 60^\\circ \\approx 1.299}$ and ${r^2 = \\tfrac{100}{3} \\approx 33.3}$: one face has ${\\alpha = M r^2 \\approx 43.3}$ cm². Twenty: 866 cm² again.',
    teach: 'The theorem gives 866 cm² too.',
    ask: 'Does the Regular Polygon Area Theorem give the same area for the map?',
    answer: 'Yes. M = 3 sin 60° cos 60° = 3√3/4 ≈ 1.299 and r² = 100/3 ≈ 33.3, so one face has Mr² = 25√3 ≈ 43.3 cm², and twenty faces make 500√3 ≈ 866 cm².',
  }, async (ctx) => {
    ctx.say();
    await restack(ctx, [{ id: 'r' }, { id: 'r2', tex: 'r^2 = \\dfrac{100}{3} \\approx 33.3', color: K.muted },
      { id: 'M3', tex: 'M = 3 \\sin 60^\\circ \\cos 60^\\circ \\approx 1.299', color: K.muted }, { id: 'a3', tex: '\\alpha = M r^2' }], { region: MAP.faceBox });
    await ctx.wait(0.3);
    await ctx.play(morphX(S.eq, 'a3', '\\alpha \\approx 1.299 \\cdot 33.3 \\approx 43.3', { ids: ['r2', 'M3'], key: [['M', null], ['r', null]], runTime: 1.3 }));
    // back to the whole net: the face's working fades (at most four lines on a phone), the twenty faces add up
    const lit = S.net.map((m) => Transform(m, { strokeOpacity: 1 }, { runTime: 1 }));
    await ctx.play(AnimGroup([fadeAll([S.fs, S.frLab].filter(Boolean), 0.5), ...lit]));
    await restack(ctx, [{ id: 'a3' }], { region: MAP.qbox });
    S.fills = MAP.tris.map((t) => fill(t, K.peri, 0.35, 3));
    await ctx.play(LaggedStart(S.fills.map((f) => FadeIn(f, { runTime: 0.3 })), { lagRatio: 0.12 }));
    S.eq.add('all', `20 \\cdot 43.3 \\approx 866${CM2}`);
    await ctx.play(frame(ctx, MAP.qbox, S.eq.inset(), 0.4));
    await ctx.play(S.eq.show(['all']));
    await ctx.play(Indicate(S.eq.line('all'), { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Cut a regular polygon into n slices from its center: ${\\alpha = \\tfrac12 \\rho h}$, half the perimeter times the apothem.',
    '*Regular Polygon Area Theorem*: with radius r, ${\\alpha = M r^2}$, where ${M = n \\sin\\tfrac{180^\\circ}{n}\\cos\\tfrac{180^\\circ}{n}}.$',
    'In the right triangle of a slice, the cosine turns the radius into the apothem: ${h = r\\cos\\tfrac{180^\\circ}{n}}.$',
  ];
  beat('takeaway', {
    learn: 'Keep these: the slices give half the perimeter times the apothem; the radius gives $\\alpha = M r^2$; the cosine links the two.',
    teach: 'Area $= \\tfrac12 \\rho h = M r^2$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A regular polygon’s area is α = ½ρh (n slices from the center, each with altitude h); from its radius it is α = Mr² with M = n sin(180°/n) cos(180°/n) (the Regular Polygon Area Theorem); the slice’s right triangle and the cosine give h = r cos(180°/n).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: pictures inside pictures
  beat('teaser', {
    learn: 'Next: two mirrors facing each other show a picture inside a picture, each smaller than the last. Where does the shrinking end?',
    teach: 'Next: limits.',
    ask: 'Two facing mirrors show smaller and smaller copies. Where does it end?',
    answer: 'The next lesson makes “where it ends” precise: the copies close in on a limit.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TEASER.box);
    S.rects = TEASER.rects.map((r, i) => poly(r, { width: i < 4 ? lw(ctx) : 1.4, stroke: i < 5 ? K.white : K.muted }));
    await ctx.play(LaggedStart(S.rects.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  root.LESSON = {
    title: 'The Area of a Regular Polygon', beats,
    tint: [['\\alpha', K.peri], ['α', K.peri, 'text'], ['\\rho', K.pink], ['ρ', K.pink, 'text'], ['h', K.teal, 'tex'], ['r', K.gold, 'tex'],
      [HALF, K.lav], [HALF_EQ, K.lav], ['180°/n', K.lav, 'text']],
  };
})(window);
