// "Congruent Polygons": the opening quote, then 35 beats, written for someone meeting the topic for the first time: every
// object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (tiling) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): equal pairs of sides gold, pink, violet (1, 2, 3 ticks); equal pairs of angles teal, lavender,
// white (1, 2, 3 arcs); tracings dashed gray; the learner's guess yellow, the truth blue; green and red only mean right and wrong.
// A caption names a part in its on-screen color only while the figure shows it in that color (ctx.tint, beat by beat, at most
// three tinted symbols in a caption): AB gold, ∡A teal, ∡B lavender, the hinge's sides 3 gold and 4 pink and its 60° teal,
// the rays' 40° teal, ∠B and its locked 60° lavender, PI and PE gold, the shared side PN pink. White points and labels stay white in the words.
(function (root) {
  const { Dot, Label, Text, Line, Poly, PathMob, Glyph, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Track, TransformMatchingTex } = E;
  const TILE = root.TILE;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', violet: '#8c93f5', pink: '#ee8fc6', gold: '#f0ac5f',
    lav: '#c08ce8', guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // caption colors: [pattern, color] for a name in words and in TeX alike; null takes the color off again
  const tint = (pattern, color, scope) => (scope ? [pattern, color, scope] : [pattern, color]);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (s, at, o = {}) => new Label(s, Object.assign({ space: 'hud', at, size: 18, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 18 : 20);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  const ov = (key) => `\\overline{${key}}`;
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const centroid = (pts) => mul(pts.reduce((a, p) => add(a, p), [0, 0]), 1 / pts.length);
  const rotV = (v, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    const s = Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const toS = (ctx, p) => ctx.scene.cam.toScreen(p);

  // ---- rows of text at the top: one row when they fit, else stacked
  const lineH = (ctx) => Math.round((ctx.narrow ? 28 : 34) * ctx.uiScale);
  function rowsPlan(ctx, items, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 20);
    const widths = items.map((it) => W.measure(it.tex || it.text, { tex: !!it.tex, size: (it.size || size) * ui }).w);
    const gap = (o.gap ?? 24) * ui, total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    const one = !o.stack && total <= stageW(ctx);
    return { items, widths, gap, total, one, size, height: Math.ceil((one ? 1 : items.length) * lineH(ctx)) };
  }
  function rowsMake(ctx, plan, yTop) {
    const cx = centerX(ctx), lh = lineH(ctx);
    let x = cx - plan.total / 2;
    return plan.items.map((it, i) => {
      const w = plan.widths[i], y = plan.one ? yTop + lh / 2 : yTop + (i + 0.5) * lh;
      const at = plan.one ? [x + w / 2, y] : [cx, y];
      x += w + plan.gap;
      const o = { space: 'hud', at, size: it.size || plan.size, color: it.color || K.text, z: 30 };
      return it.tex ? new Label(it.tex, o) : Text(it.text, o);
    });
  }
  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  const topIns = (ctx, h) => ({ top: Math.ceil(h + 10 * ctx.uiScale) });
  // a block of text at the top that wraps when it must; returns the mob and the height it takes
  function topText(ctx, s, size, o = {}) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), (o.maxW ?? 720) * ui), h = W.measure(s, { size: size * ui, width }).h;
    return { mob: T(s, [centerX(ctx), (o.y ?? topY(ctx)) + h / 2], { size, width, color: o.color || K.text }), h };
  }
  const fitSize = (ctx, s, size, maxW, tex = false) => {
    let z = size;
    while (z > 11 && W.measure(s, { tex, size: z * ctx.uiScale }).w > maxW) z -= 0.5;
    return z;
  };
  // put every side of a figure back to plain white (after a pick painted it)
  const plainSides = (ctx, fig, color = K.text) => {
    const n = fig.names();
    for (let i = 0; i < n.length; i++) fig.side(n[i] + n[(i + 1) % n.length]).set({ stroke: color, width: sw(ctx) * ctx.uiScale });
  };
  const arcOpts = (ctx, o = {}) => Object.assign({ rpx: ctx.narrow ? 24 : 30, label: '', color: K.text, width: 2.5, size: ctx.narrow ? 15 : 17 }, o);
  // a label beside a side, outside the figure, `px` from the side's middle
  const besideSide = (ctx, fig, key, s, o = {}) => {
    const part = fig.part(key), px = (o.px ?? 22) * ctx.uiScale;
    const L = new Label(s, { at: () => { const [a, b] = part.ends(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, size: o.size || (ctx.narrow ? 16 : 18), color: o.color || K.text, z: 26 });
    L.addUpdater(() => { const u = part.out(); L.dx = u[0] * px; L.dy = -u[1] * px; });
    return L;
  };
  // a slide and a turn (never a flip) that carries a figure onto new vertices
  const rigidTo = (fig, to, runTime = 1.2) => {
    let P0, iso, c0, c1;
    const names = fig.names();
    return new Anim({ runTime }, {
      begin: () => { P0 = fig.verts(); iso = CH4.isometry(names.map((n) => P0[n]), names.map((n) => to[n])); c0 = centroid(names.map((n) => P0[n])); c1 = iso.map(c0); },
      update: (a) => { const v = {}; const c = add(c0, mul(sub(c1, c0), a)); for (const n of names) v[n] = add(c, rotV(sub(P0[n], c0), iso.angle * a)); fig.setVerts(v); },
      finish: () => fig.setVerts(to),
    });
  };
  const grayCross = (ctx, at) => new Glyph(GLYPH.cross, { at, size: 22, style: { stroke: K.muted, width: 3 }, z: 30 });

  // ================================================================== the tiles
  const tileMob = (ctx, pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.text, width: (o.w ?? sw(ctx)) * ctx.uiScale, z: 10, join: 'round' }, o));
  const FLOWER_SPEC = { x0: -6.2, x1: 6.2, y0: -6.8, y1: 6.8, lp: 8, rp: 8, tp: 8, bp: 8 };
  // the tracing of a tile: dashed gray, placed by { c, deg, sx } (sx = -1: turned over)
  function tileTracing(ctx, st) {
    const m = new PathMob(TILE.PTS, { closed: true, stroke: K.muted, width: 2 * ctx.uiScale, z: 14, dash: `${6 * ctx.uiScale} ${4 * ctx.uiScale}`, style: { fill: K.muted, fillOpacity: 0.12 } });
    m.addUpdater(() => { m.pts = TILE.placeS(st.c, st.deg, st.sx); });
    return m;
  }
  const tween = (st, to, runTime) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = { c: st.c.slice(), deg: st.deg, sx: st.sx }; },
      update: (a) => {
        if (to.c) st.c = [from.c[0] + (to.c[0] - from.c[0]) * a, from.c[1] + (to.c[1] - from.c[1]) * a];
        if (to.deg !== undefined) st.deg = from.deg + (to.deg - from.deg) * a;
        if (to.sx !== undefined) st.sx = from.sx + (to.sx - from.sx) * a;
      },
    });
  };
  // the seven tiles of the hook, as one closed outline each, with the choice widget over them
  function flower(ctx) {
    S.flower = TILE.FLOWER.map((f, k) => tileMob(ctx, TILE.flowerPts(k)));
    return S.flower;
  }
  const flowerChoice = (ctx) => W.choice(ctx.scene, S.flower.map((m, k) => ({ id: k, mob: m, label: `tile ${k + 1}` })), { pickWidth: 3.5 * ctx.uiScale });

  beat('tiling', {
    learn: 'A famous print by M. C. Escher fills a whole plane with identical lizards. Our stand-in tiles do the same: no gaps, no overlaps.',
    teach: 'Tiles fill a plane, like Escher\'s lizards',
    ask: 'What do you notice about the tiles?',
    answer: 'They are all the same size and shape, and they fit together with no gaps and no overlaps, so they could cover the whole plane.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, FLOWER_SPEC);
    const i = ctx.insets, a = ctx.scene.cam.toWorld([i.left, i.top]), b = ctx.scene.cam.toWorld([ctx.size.w - i.right, ctx.size.h - i.bottom]);
    // only whole tiles that stay clear of the caption and the mode label
    const inBox = (P) => P.every(([x, y]) => x >= a[0] && x <= b[0] && y >= b[1] && y <= a[1]);
    const shapes = TILE.lattice([a[0] - 3, b[1] - 3, b[0] + 3, a[1] + 3]).map((c) => TILE.place(c)).filter(inBox);
    S.tiling = shapes.map((P) => tileMob(ctx, P, { w: ctx.narrow ? 1.3 : 1.5 }));
    const n = S.tiling.length, each = 0.6;
    await ctx.play(LaggedStart(S.tiling.map((m) => Create(m, { runTime: each })), { lagRatio: (3.2 - each) / each / Math.max(1, n - 1) }));
  });

  beat('odd-one', {
    learn: 'Here are seven tiles, all the same size, each turned a different way. One is not like the other six. Tap the odd tile, then the › arrow.',
    teach: 'Tap one of the seven tiles, then the › arrow',
    ask: 'One of the seven tiles is not like the other six. Which one?',
    answer: 'The tile at the lower right: it is a mirror image of the others. The lesson tests every pick at the end.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.tiling, { runTime: 0.8 }));
    S.tiling = null;
    const tiles = flower(ctx);
    await ctx.play(LaggedStart(tiles.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.25 }));
    const w = (S.oddW = flowerChoice(ctx));
    S.oddPick = await ctx.ask(w, { default: TILE.ODD });
    ctx.say('Saved. Keep your pick in mind: we will test it at the end of the lesson.', 'Pick saved for the end of the lesson');
    // the pick, once more, so it sticks (and the beat has a tail after the tap)
    if (S.flower[S.oddPick]) await ctx.play(Indicate(S.flower[S.oddPick], { scale: 1.08 }));
  });

  // ---- two big tiles: where they sit (side by side, or one above the other on a phone)
  const TL = (ctx) => (ctx.narrow
    ? { c1: [0, 2.5], c2: [0, -2.5], spec: { x0: -2.1, x1: 2.1, y0: -4.6, y1: 4.6, lp: 26, rp: 26, tp: 26, bp: 26 } }
    : { c1: [-2.7, 0], c2: [2.7, 0], spec: { x0: -4.8, x1: 4.8, y0: -2.1, y1: 2.1, lp: 26, rp: 26, tp: 26, bp: 26 } });
  const DEG2 = 130;

  beat('polygon-50', {
    learn: 'One tile has 50 vertices (corners), so 50 sides and 50 angles. Checking two tiles match means 100 comparisons. Is there a quicker test?',
    teach: 'Count the 50 vertices: is there a quicker test?',
    ask: 'How many vertices does one tile have? How many sides and angles? Is there a quicker way to compare two tiles than measuring every part?',
    answer: '50 vertices, 50 sides and 50 angles: 100 parts to compare. A quicker test (the next step): trace one tile and see whether the tracing fits the other.',
  }, async (ctx) => {
    ctx.say();
    S.oddW.lock();
    const others = S.flower.filter((m, k) => k !== 0);
    const ins = topIns(ctx, lineH(ctx));
    await ctx.play(AnimGroup([FadeOut(others, { runTime: 0.7 }), cam(ctx, { x0: -2.1, x1: 2.1, y0: -2.1, y1: 2.1, lp: 14, rp: 14, tp: 14, bp: 14, ins }, { runTime: 1.2 })]));
    // the plain outline becomes a polygon whose sides and vertices the next beats use
    S.t1 = CH4.poly(ctx.scene, TILE.PTS, { labels: false, width: sw(ctx), z: 10 });
    ctx.scene.remove(S.flower[0]);
    ctx.scene.add(...S.t1.mobs);
    S.flower = null;
    S.vdots = TILE.PTS.map((p, k) => { const d = new Dot(p, { r: 3.2, style: { fill: K.text, stroke: 'none' }, z: 15 }); d.addUpdater(() => { d.p = S.t1.p(String(k)); }); return d; });
    const counter = (S.counter = T('0 vertices', [centerX(ctx), topY(ctx) + lineH(ctx) / 2], { size: ctx.narrow ? 17 : 20 }));
    ctx.scene.add(counter);
    await ctx.play(AnimGroup([
      LaggedStart(S.vdots.map((d) => FadeIn(d, { runTime: 0.25 })), { lagRatio: 0.2 }),
      Track((a) => counter.setContent(`${Math.round(a * 50)} vertices`), { runTime: 0.25 * (1 + 49 * 0.2), rateFunc: E.rate.linear }),
    ]));
    // a pause on the question: 100 parts is a lot, so what would test them all at once?
    await ctx.play(Indicate(counter, { scale: 1.15 }));
  });

  beat('trace', {
    learn: 'Here\'s a quicker test. Trace one tile on thin paper. Slide and turn the tracing, and it fits exactly on the other tile.',
    teach: 'Watch the tracing land and fit',
    ask: 'How can we check that two tiles are exact copies without measuring all their parts?',
    answer: 'Trace one and move the tracing onto the other: if it fits exactly, every side and every angle matches.',
  }, async (ctx) => {
    ctx.say();
    const L = TL(ctx);
    await ctx.play(AnimGroup([FadeOut(live(S.vdots, S.counter), { runTime: 0.5 }), cam(ctx, L.spec, { runTime: 1.2 }), S.t1.moveTo(TILE.place(L.c1), { runTime: 1.2 })]));
    S.vdots = null;
    S.t2 = CH4.poly(ctx.scene, TILE.place(L.c2, DEG2), { labels: false, width: sw(ctx), z: 10 });
    await ctx.play(S.t2.show({ runTime: 1 }));
    const tr = (S.tTrace = S.t1.copy({ z: 14 }));
    await ctx.play(tr.show({ runTime: 0.6 }));
    await ctx.play(tr.moveOnto(S.t2, S.t1.names(), { runTime: 2 }));
  });

  // the letters A, B, C on a tile, outside it, at three of the hexagon's corners
  const TILE_V = ['0', '16', '33'];
  function tileLabels(ctx, fig, c, prime) {
    return TILE_V.map((nm, k) => {
      const s = 'ABC'[k] + (prime ? "'" : '');
      const L = new Label(s, { at: () => fig.p(nm), size: LBL(ctx), color: K.text, z: 26 });
      L.addUpdater(() => { const u = unit(sub(fig.p(nm), c)), px = 18 * ctx.uiScale; L.dx = u[0] * px; L.dy = -u[1] * px; });
      return L;
    });
  }

  beat('correspond', {
    learn: 'The tracing carried each vertex of the first tile onto one of the second: A lands on A′ (read “A prime”), B on B′, C on C′, and so on.',
    teach: 'Watch A land on A′, then B and C',
    ask: 'Where does vertex A of the first tile land?',
    answer: 'On the vertex we call A′ of the second tile; each vertex lands on exactly one vertex.',
  }, async (ctx) => {
    ctx.say();
    const L = TL(ctx);
    await fadeAway(ctx, S.tTrace.mobs, 0.6);
    S.lab1 = tileLabels(ctx, S.t1, L.c1, false);
    S.lab2 = tileLabels(ctx, S.t2, L.c2, true);
    S.links = [];
    for (let k = 0; k < 3; k++) {
      const p = S.t1.p(TILE_V[k]), q = S.t2.p(TILE_V[k]);
      const link = Line(p, q, { stroke: K.muted, width: 1.5 * ctx.uiScale, dash: `${5 * ctx.uiScale} ${4 * ctx.uiScale}`, z: 8 });
      S.links.push(link);
      const dots = [p, q].map((x) => new Dot(x, { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 15 }));
      S.links.push(...dots);
      await ctx.play(AnimGroup([Write(S.lab1[k], { runTime: 0.5 }), FadeIn(dots[0], { runTime: 0.4 })]));
      await ctx.play(AnimGroup([Create(link, { runTime: 0.8 }), FadeIn(dots[1], { runTime: 0.4 }), Write(S.lab2[k], { runTime: 0.5 })]));
      // the straight links would cross each other and run through other corners: each fades before the next is drawn
      await ctx.wait(0.4);
      await ctx.play(FadeOut(link, { runTime: 0.4 }));
    }
  });

  beat('corr-name', {
    learn: 'Pairing each vertex with the one it lands on is a *correspondence*. Between vertices, ↔ reads “corresponds to”: A ↔ A′.',
    teach: 'Read A ↔ A′: A corresponds to A′',
    ask: 'What does A ↔ A′ mean?',
    answer: 'A corresponds to A′: when the tracing is moved, vertex A lands on vertex A′.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: "A \\leftrightarrow A'" }, { tex: "B \\leftrightarrow B'" }, { tex: "C \\leftrightarrow C'" }, { tex: '\\ldots' }], { gap: ctx.narrow ? 14 : 28 });
    S.corrRow = rowsMake(ctx, plan, topY(ctx));
    await ctx.play(cam(ctx, Object.assign({}, TL(ctx).spec, { ins: topIns(ctx, plan.height) }), { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.corrRow.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  // the longest side of the tile, for the matched-side example
  const LONG = (() => { let best = 0, k = 0; TILE.PTS.forEach((p, i) => { const d = TILE.dist(p, TILE.PTS[(i + 1) % 50]); if (d > best) { best = d; k = i; } }); return [String(k), String((k + 1) % 50)]; })();

  beat('parts-equal', {
    learn: 'The tracing fits, so each side equals the side it lands on, and each angle equals the angle it lands on. Matched parts are *corresponding*.',
    teach: 'Watch a side and an angle match',
    ask: 'Why must matched sides be equal?',
    answer: 'The same traced side fits on both: it lies exactly on each, so the two sides have the same length (and the same goes for angles).',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.links, 0.5);
    S.links = null;
    for (const f of [S.t1, S.t2]) f.side(LONG).set({ width: 4 * ctx.uiScale });
    await ctx.play(AnimGroup([S.t1.color(LONG, K.gold), S.t2.color(LONG, K.gold)]));
    await ctx.play(AnimGroup([S.t1.mark(LONG, { n: 1, color: K.gold }), S.t2.mark(LONG, { n: 1, color: K.gold })]));
    await ctx.play(AnimGroup([S.t1.glow(LONG), S.t2.glow(LONG)]));
    // a small arc (CH4.arcs), so it stays inside the angle instead of crossing the short sides next to it
    S.cornerArcs = [S.t1, S.t2].map((f) => CH4.arcs(ctx.scene, () => f.p('0'), () => f.p('49'), () => f.p('1'), 1, { color: K.teal, rpx: 14, width: 2.5 }));
    await ctx.play(AnimGroup(S.cornerArcs.map((a) => a.show())));
  });

  beat('congruent-def', {
    learn: 'So *congruent* polygons are exact copies: some correspondence of their vertices makes all corresponding sides and angles equal.',
    teach: 'Read the definition of congruent',
    ask: 'When are two polygons congruent?',
    answer: 'Iff there is a correspondence between their vertices that makes every pair of corresponding sides equal and every pair of corresponding angles equal. Informally: one is an exact copy of the other.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.corrRow, 0.4);
    const size = ctx.narrow ? 16 : 19;
    const d = topText(ctx, 'Two polygons are congruent iff there is a correspondence between their vertices that makes all corresponding sides and angles equal.', size);
    S.defText = d.mob;
    await ctx.play(cam(ctx, Object.assign({}, TL(ctx).spec, { ins: topIns(ctx, d.h) }), { runTime: 0.8 }));
    await ctx.play(Write(d.mob, { runTime: 2 }));
    await ctx.play(LG.highlight(d.mob, 'congruent', { color: K.text }));
  });

  // ================================================================== two triangles that only fit turned over
  const PAIR = (ctx) => (ctx.narrow ? TILE.pairNarrow() : { abc: TILE.ABC, fed: TILE.FED });
  const PAIR_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -2.2, x1: 2.6, y0: -5.1, y1: 5.4, lp: 26, rp: 56, tp: 26, bp: 26, ins }
    : { x0: -6.1, x1: 6.4, y0: -2.1, y1: 2.5, lp: 26, rp: 26, tp: 26, bp: 26, ins });
  const TRY_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -3.7, x1: 5.3, y0: -7.8, y1: 5.4, lp: 26, rp: 26, tp: 26, bp: 26, ins }
    : { x0: -6.1, x1: 9.7, y0: -4.8, y1: 2.5, lp: 26, rp: 26, tp: 26, bp: 26, ins });

  beat('two-tri', {
    learn: 'Now two triangles. Is △DEF an exact copy of △ABC? Imagine a tracing of △ABC, and try to fit it on △DEF.',
    teach: 'Compare the two triangles',
    ask: 'Do △ABC and △DEF look like exact copies of each other?',
    answer: 'They look alike in size and shape; the next steps test it with a tracing.',
  }, async (ctx) => {
    await wipe(ctx);
    S.t1 = S.t2 = null;
    ctx.say();
    const P = PAIR(ctx);
    camNow(ctx, PAIR_SPEC(ctx));
    S.abc = tri(ctx, P.abc);
    S.fed = tri(ctx, P.fed);
    await ctx.play(LaggedStart([S.abc.show(), S.fed.show()], { lagRatio: 0.6 }));
  });

  beat('slide-fails', {
    learn: 'However we slide and turn the tracing, two corners can fit but the third lands far off. It never fits.',
    teach: 'Watch the tracing miss three times',
    ask: 'Why does the tracing never fit when it only slides and turns?',
    answer: 'Whenever two corners land on their partners, the third lands on the wrong side of that side: △DEF is a mirror image of △ABC.',
  }, async (ctx) => {
    ctx.say();
    const P = PAIR(ctx);
    const tr = (S.trace = S.abc.copy({ z: 14 }));
    await ctx.play(AnimGroup([cam(ctx, TRY_SPEC(ctx), { runTime: 1 }), tr.show({ runTime: 0.6 })]));
    for (const t of TILE.tries(P.abc, P.fed)) {
      await ctx.play(rigidTo(tr, t.verts, 1.3));
      const x = grayCross(ctx, t.verts[t.miss]);
      await ctx.play(FadeIn(x, { runTime: 0.3 }));
      await ctx.wait(0.4);
      await ctx.play(FadeOut(x, { runTime: 0.3 }));
    }
    await ctx.play(AnimGroup([rigidTo(tr, P.abc, 1.2), cam(ctx, PAIR_SPEC(ctx), { runTime: 1.2 })]));
  });

  const SAY_FIT = {
    flip: 'Yes: turn the tracing face down and it fits exactly. Nothing was stretched, so it\'s still an exact copy.',
    stretch: 'Stretching changes lengths, so the tracing would no longer be an exact copy. Turning the paper over keeps every length and angle.',
    none: 'Not so: turned face down, the tracing fits exactly. A mirror-image copy keeps every length and angle.',
  };
  beat('fit-guess', {
    learn: 'What could make the tracing fit on △DEF? Tap one of the three boxes below, then the › arrow.',
    teach: 'Tap the move that makes it fit, then ›',
    ask: 'What could make the tracing of △ABC fit on △DEF?',
    answer: 'Turning the tracing over. Stretching would change lengths, and turned over it fits exactly, so they are copies.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'stretch', text: 'Stretch the tracing a little' }, { id: 'flip', text: 'Turn the tracing over' }, { id: 'none', text: 'Nothing: they aren\'t copies' }]));
    await ctx.play(cam(ctx, PAIR_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'flip' });
    ctx.say(SAY_FIT[g], 'Turn the tracing over');
    await ctx.play(w.reveal('flip'));
    await ctx.play(Indicate(S.trace.mobs, { scale: 1.06 })); // the tracing that is about to turn over
  });

  beat('flip', {
    learn: 'Turned over, the tracing fits: every side and every angle of △ABC lands on an equal side or angle of △DEF.',
    teach: 'Watch the tracing flip and fit',
    ask: 'What happens when the tracing is turned over?',
    answer: 'It fits exactly on △DEF, so every part of △ABC lands on an equal part of △DEF.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, PAIR_SPEC(ctx), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(S.trace.moveOnto(S.fed, 'ABC', { runTime: 2.6 }));
    await ctx.play(Indicate(S.trace.mobs, { scale: 1.05 }));
  });

  beat('confess', {
    learn: 'I have to confess: I said slide and turn. The tracing may also have to be turned over, and that still counts: no length or angle changes.',
    teach: 'Note: a tracing may be turned over',
    ask: 'Does a tracing that had to be turned over still show an exact copy?',
    answer: 'Yes: turning the paper over changes no length and no angle, so every part still matches.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, size = n ? 16 : 20;
    const a = 'Slide and turn the tracing', b = '… and, if needed, turn it over';
    const lh = lineH(ctx), y = topY(ctx), cx = centerX(ctx);
    let m1, m2, h;
    if (n) {
      m1 = T(a, [cx, y + lh / 2], { size }); m2 = T(b, [cx, y + lh * 1.5], { size, color: K.truth }); h = 2 * lh;
    } else {
      const w1 = W.measure(a, { size: size * ui }).w, w2 = W.measure(b, { size: size * ui }).w, sp = 8 * ui, x0 = cx - (w1 + sp + w2) / 2;
      m1 = T(a, [x0 + w1 / 2, y + lh / 2], { size }); m2 = T(b, [x0 + w1 + sp + w2 / 2, y + lh / 2], { size, color: K.truth }); h = lh;
    }
    S.confess = [m1, m2];
    await ctx.play(cam(ctx, PAIR_SPEC(ctx, topIns(ctx, h)), { runTime: 0.8 }));
    await ctx.play(Write(m1, { runTime: 1 }));
    await ctx.wait(0.3);
    await ctx.play(Write(m2, { runTime: 1.2 }));
  });

  // a curved arrow from p to q, stopping short of both ends
  // `ctrl` (optional) is the curve's control point itself, for a route that must go round labels
  function curveArrow(ctx, p, q, bend = 0.25, stop = 14, stopEnd = stop, ctrl = null) {
    const k = ctx.uiScale / ctx.scene.cam.s, d = sub(q, p), L = Math.hypot(d[0], d[1]), u = mul(d, 1 / L), n = [-u[1], u[0]];
    let a, b, c;
    if (ctrl) { c = ctrl; a = add(p, mul(unit(sub(c, p)), stop * k)); b = sub(q, mul(unit(sub(q, c)), stopEnd * k)); }
    else { a = add(p, mul(u, stop * k)); b = sub(q, mul(u, stopEnd * k)); c = add(mul(add(a, b), 0.5), mul(n, bend * L)); }
    const pts = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
    const line = new PathMob(pts, { stroke: K.text, width: 1.8 * ctx.uiScale, z: 20 });
    const head = W.chevron(b, sub(b, pts[22]), { stroke: K.text, width: 1.8 * ctx.uiScale, z: 20 });
    return { line, head, mobs: [line, head], anim: Succession([Create(line, { runTime: 0.8 }), Create(head, { runTime: 0.2 })]) };
  }

  beat('arrows', {
    learn: 'Where did each vertex land? A on F, B on E, C on D. We write ABC ↔ FED: the order of the letters shows the pairs.',
    teach: 'Watch each vertex land: A on F',
    ask: 'Which vertex of △DEF did each vertex of △ABC land on?',
    answer: 'A on F, B on E, C on D, written ABC ↔ FED: first letter with first letter, second with second, third with third.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: 'ABC \\leftrightarrow FED' }], { size: ctx.narrow ? 18 : 22 });
    S.top = rowsMake(ctx, plan, topY(ctx));
    await ctx.play(AnimGroup([FadeOut(live(S.confess, S.trace.mobs), { runTime: 0.6 }), cam(ctx, PAIR_SPEC(ctx, topIns(ctx, plan.height)), { runTime: 0.8 })]));
    S.confess = null;
    S.arrows = [];
    // on a phone the triangles are stacked and D's label sits in the gap between them: one arrow at a time there, each
    // routed by its own control point: A→F along under AB and round the right of D's label, B→E round its left, and
    // C→D down inside △ABC, then into D from the left
    const nCtrl = { A: () => [S.fed.p('F')[0] + 1.28, S.abc.p('A')[1] - 0.4], B: () => [S.fed.p('E')[0] - 0.76, S.abc.p('B')[1] - 0.4], C: () => [S.abc.p('C')[0] - 0.1, S.fed.p('D')[1] - 0.1] };
    let prev = null;
    for (const [v, w] of [['A', 'F'], ['B', 'E'], ['C', 'D']]) {
      const ar = ctx.narrow ? curveArrow(ctx, S.abc.p(v), S.fed.p(w), 0, 22, v === 'C' ? 20 : 26, nCtrl[v]()) : curveArrow(ctx, S.abc.p(v), S.fed.p(w), 0.18);
      S.arrows.push(...ar.mobs);
      const anims = [ar.anim, Indicate(S.abc.label(v), { scale: 1.3 }), Succession([E.Wait(0.6), Indicate(S.fed.label(w), { scale: 1.3 })])];
      if (ctx.narrow && prev) anims.push(FadeOut(prev, { runTime: 0.4 }));
      await ctx.play(AnimGroup(anims));
      prev = ar.mobs;
    }
    await ctx.play(Write(S.top[0], { runTime: 1 }));
  });

  beat('congruent-sym', {
    learn: 'So we write △ABC ≅ △FED: ↔ becomes ≅, which means “is congruent to”, and the letters keep their places.',
    teach: 'Read △ABC ≅ △FED',
    ask: 'How do we read △ABC ≅ △FED, and why is the second triangle written FED?',
    answer: '“Triangle ABC is congruent to triangle FED”. FED lists the vertices in the order A, B and C landed on them.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [{ tex: '\\triangle ABC \\cong \\triangle FED' }], { size: ctx.narrow ? 18 : 22 });
    const row = rowsMake(ctx, plan, topY(ctx));
    await ctx.play(FadeOut(live(S.arrows), { runTime: 0.5 }));
    S.arrows = null;
    // ABC ↔ FED turns into △ABC ≅ △FED: the six letters stay, ↔ becomes ≅ and the two △ signs come in
    const old = S.top[0];
    S.top = row;
    await ctx.play(TransformMatchingTex(old, row[0], { runTime: 1.3 }));
    await ctx.play(Indicate(row[0], { scale: 1.15 }));
  });

  const SAY_READ = {
    FE: 'Yes: A and B are 1st and 2nd in ABC; F and E are 1st and 2nd in FED. So AB = FE.',
    ED: 'AB uses the 1st and 2nd letters of ABC. The 1st and 2nd letters of FED are F and E, so AB = FE, not ED.',
    DF: 'AB uses the 1st and 2nd letters of ABC. The 1st and 2nd letters of FED are F and E, so AB = FE, not DF.',
  };
  beat('read-eq', {
    learn: 'Read it from the letters of △ABC ≅ △FED: which side of △FED matches $\\overline{AB}$? Tap one of its three sides, then the › arrow.',
    teach: 'Tap a side of △FED, then the › arrow',
    ask: 'In △ABC ≅ △FED, which side of △FED is equal to $\\overline{AB}$?',
    answer: '$\\overline{FE}$: A and B are the 1st and 2nd letters of ABC, and F and E are the 1st and 2nd letters of FED.',
  }, async (ctx) => {
    ctx.tint(tint('AB', K.gold));
    ctx.say();
    await ctx.play(S.abc.color('AB', K.gold));
    const w = (S.pick = CH4.pick(ctx.scene, ['FE', 'ED', 'DF'].map((k) => ({ id: k, fig: S.fed, part: k }))));
    const g = await ctx.ask(w, { default: 'FE' });
    ctx.say(SAY_READ[g], 'AB = FE: 1st and 2nd letters');
    await ctx.play(w.reveal('FE'));
    // the equation is read off the congruence: A and B, then F and E, fly down out of △ABC ≅ △FED into AB = FE
    const six = (S.sixPlan = sixRows(ctx, topY(ctx) + lineH(ctx)));
    await ctx.play(cam(ctx, PAIR_SPEC(ctx, topIns(ctx, lineH(ctx) + six.h)), { runTime: 0.8 }));
    await ctx.play(TransformMatchingTex(new Label('', { space: 'hud', at: six.rows[0].at, size: 18 }), six.rows[0], { extra: [S.top[0]], runTime: 1.4 }));
  });

  const PAIRS = [
    { a: 'AB', b: 'FE', color: K.gold, n: 1 }, { a: 'BC', b: 'ED', color: K.pink, n: 2 }, { a: 'CA', b: 'DF', color: K.violet, n: 3 },
    { a: 'A', b: 'F', color: K.teal, n: 1, ang: true }, { a: 'B', b: 'E', color: K.lav, n: 2, ang: true }, { a: 'C', b: 'D', color: K.text, n: 3, ang: true },
  ];
  const eqTex = (p) => tc(p.color, p.ang ? `\\measuredangle ${p.a} = \\measuredangle ${p.b}` : `${p.a} = ${p.b}`);
  // the six equations in two rows (sides, then angles) under the congruence
  function sixRows(ctx, yTop) {
    const size = ctx.narrow ? 16 : 19;
    const p1 = rowsPlan(ctx, PAIRS.slice(0, 3).map((p) => ({ tex: eqTex(p) })), { size, gap: ctx.narrow ? 16 : 30 });
    const p2 = rowsPlan(ctx, PAIRS.slice(3).map((p) => ({ tex: eqTex(p) })), { size, gap: ctx.narrow ? 16 : 30 });
    return { rows: [...rowsMake(ctx, p1, yTop), ...rowsMake(ctx, p2, yTop + p1.height)], h: p1.height + p2.height };
  }

  beat('six-eq', {
    learn: '△ABC ≅ △FED stands for six equations, three for sides and three for angles, each read from matching places in the letters.',
    teach: 'Watch the six equations appear',
    ask: 'Write the six equations that △ABC ≅ △FED stands for.',
    answer: 'AB = FE, BC = ED, CA = DF, ∡A = ∡F, ∡B = ∡E, ∡C = ∡D.',
  }, async (ctx) => {
    ctx.say();
    S.pick.destroy(); S.pick = null;
    plainSides(ctx, S.fed);
    // AB = FE is already on screen (it came out of the congruence a step ago); the other five write on beside and below it
    const six = S.sixPlan;
    S.six = six.rows; S.sixPlan = null;
    const arcO = arcOpts(ctx, { rpx: ctx.narrow ? 20 : 26 });
    for (const f of [S.abc, S.fed]) for (const v of f.names()) f.angle(v, arcO);
    for (let i = 0; i < 6; i++) {
      const p = PAIRS[i], anims = i ? [Write(S.six[i], { runTime: 0.7 })] : [];
      if (p.ang) anims.push(S.abc.angle(p.a).show(), S.fed.angle(p.b).show());
      anims.push(S.abc.color(p.a, p.color), S.fed.color(p.b, p.color));
      await ctx.play(AnimGroup(anims));
    }
  });

  beat('marks', {
    learn: 'In drawings, equal parts get matching marks: the same number of ticks on equal sides, the same number of arcs on equal angles.',
    teach: 'Match the marks on the two triangles',
    ask: 'How does a drawing show which parts are equal?',
    answer: 'Equal sides carry the same number of tick marks; equal angles carry the same number of arcs.',
  }, async (ctx) => {
    ctx.say();
    for (const p of PAIRS) {
      const o = { n: p.n, color: p.color, kind: p.ang ? 'arc' : 'tick' };
      await ctx.play(AnimGroup([S.abc.mark(p.a, o), S.fed.mark(p.b, o)]));
    }
  });

  const SAY_ORDER = {
    no: 'Right: that would pair A with D and claim ∡A = ∡D. But A landed on F, and ∡A ≠ ∡D here: one arc against three.',
    yes: 'That would pair A with D and claim ∡A = ∡D. A landed on F, not D, and ∡A ≠ ∡D (one arc against three). The letter order must match.',
  };
  beat('order-guess', {
    learn: 'Same two triangles. Watch F and D swap places. Is it also correct to write △ABC ≅ △DEF? Tap Yes or No below, then the › arrow.',
    teach: 'Tap Yes or No below, then the › arrow',
    ask: 'Is it correct to write △ABC ≅ △DEF?',
    answer: 'No: it would pair A with D and claim ∡A = ∡D, but A corresponds to F, and ∡A ≠ ∡D (one arc against three).',
  }, async (ctx) => {
    ctx.tint([tint('∡A', K.teal, 'text'), tint('\\measuredangle A', K.teal, 'tex')]);
    ctx.say();
    const ui = ctx.uiScale, size = ctx.narrow ? 18 : 22;
    const plan = rowsPlan(ctx, [{ tex: '\\triangle ABC \\cong \\triangle DEF\\ \\textcolor{#888888}{?}' }], { size });
    const q = rowsMake(ctx, plan, topY(ctx));
    // the new line keeps the old one's left edge, so △ABC ≅ △ stays still while F and D trade places
    const old = S.top[0], wOld = W.measure('\\triangle ABC \\cong \\triangle FED', { tex: true, size: size * ui }).w;
    q[0].at = [old.at[0] - wOld / 2 + plan.widths[0] / 2, q[0].at[1]];
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(AnimGroup([FadeOut(live(S.six), { runTime: 0.6 }), cam(ctx, PAIR_SPEC(ctx, Object.assign(topIns(ctx, plan.height), { bottom: w.inset().bottom })), { runTime: 0.8 })]));
    S.six = null; S.top = q;
    await ctx.play(TransformMatchingTex(old, q[0], { runTime: 1.3 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(SAY_ORDER[g], 'No: A goes with F, not D');
    await ctx.play(w.reveal('no'));
    await ctx.play(AnimGroup([S.abc.glow('A'), S.fed.glow('D')]));
  });

  // ---- six pairs with check boxes, in two columns (sides, angles)
  function sixGrid(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 17 : 21, box = (n ? 18 : 22) * ui, rowH = (n ? 40 : 46) * ui, colW = (n ? 128 : 190) * ui;
    const cx = centerX(ctx), cy = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2 + (n ? 10 : 18) * ui;
    // center the whole block: from the left boxes to the end of the widest right-hand equation
    const eqW = Math.max(...PAIRS.filter((p) => p.ang).map((p) => W.measure(eqTex(p), { tex: true, size: size * ui }).w));
    const x0 = cx - (box + 10 * ui + colW + eqW) / 2 + box + 10 * ui;
    return PAIRS.map((p, i) => {
      const col = p.ang ? 1 : 0, row = i % 3;
      const x = x0 + col * colW, y = cy + (row - 1) * rowH;
      const frame = W.rectMob([x - box - 10 * ui, y - box / 2, box, box], { stroke: K.muted, width: 1.5 * ui, z: 30 });
      const eq = new Label(eqTex(p), { space: 'hud', at: [x, y], size, align: 'left', z: 30 });
      const tick = new Glyph(GLYPH.check, { space: 'hud', at: [x - box / 2 - 10 * ui, y], size: box / ui * 0.9, style: { stroke: K.text, width: 3 }, z: 31 });
      return { frame, eq, tick, p, mobs: [frame, eq, tick] };
    });
  }

  beat('six-is-many', {
    learn: 'To show two triangles congruent from the definition alone, you\'d check all six pairs. Do we really need all six?',
    teach: 'Count the six pairs',
    ask: 'How many pairs of parts does the definition ask us to check for two triangles?',
    answer: 'Six: three pairs of sides and three pairs of angles.',
  }, async (ctx) => {
    await wipe(ctx);
    S.abc = S.fed = S.opts = S.top = null;
    ctx.say();
    const g = (S.grid = sixGrid(ctx));
    const head = (S.gridHead = T('6 pairs to check', [centerX(ctx), g[0].eq.at[1] - (ctx.narrow ? 44 : 52) * ctx.uiScale], { size: ctx.narrow ? 16 : 19, color: K.muted }));
    await ctx.play(LaggedStart(g.map((r) => AnimGroup([Create(r.frame, { runTime: 0.4 }), Write(r.eq, { runTime: 0.6 })])), { lagRatio: 0.3 }));
    await ctx.play(Write(head, { runTime: 0.6 }));
    await ctx.play(LaggedStart(g.map((r) => Create(r.tick, { runTime: 0.35 })), { lagRatio: 0.6 }));
  });

  // ================================================================== two sides and the angle between them
  const H = TILE.HINGE;
  // a phone is too narrow for the full swing: there the hinge opens to 115° only, so the figure can be drawn larger
  const H_RANGE = (ctx) => (ctx.narrow ? [H.range[0], 115] : H.range);
  const HINGE_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -3.7, x1: 1.9, y0: -1.5, y1: 2.5, lp: 22, rp: 34, tp: 30, bp: 34, ins }
    : { x0: -5.5, x1: 1.9, y0: -1.5, y1: 2.5, lp: 30, rp: 40, tp: 30, bp: 34, ins });
  function hingeFig(ctx, deg) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const fan = AN.fan(ctx.scene, { at: H.A.slice(), name: 'A', nameDeg: 225, rays: [
      { id: 'g', deg: 0, len: H.gold, color: K.gold, width: 3 * ui, arrow: false, dot: false },
      { id: 'p', deg, len: H.pink, color: K.pink, width: 3 * ui, arrow: false, dot: false }] });
    const arc = fan.arc('g', 'p', { color: K.teal, label: 'measure', labelColor: K.teal, rpx: n ? 30 : 36, size: n ? 15 : 17, width: 2.5 });
    const tipG = () => fan.ray('g').tip(), tipP = () => fan.ray('p').tip();
    const third = new PathMob([[0, 0], [0, 0]], { stroke: K.text, width: 2 * ui, dash: `${7 * ui} ${5 * ui}`, z: 9 });
    third.addUpdater(() => { third.pts = [tipG(), tipP()]; });
    const len3 = new Label('', { at: () => mul(add(tipG(), tipP()), 0.5), size: n ? 15 : 17, color: K.text, z: 26 });
    len3.addUpdater(() => {
      len3.setContent(String(Math.round(TILE.dist(tipG(), tipP()) * 10) / 10));
      const d = sub(tipP(), tipG()), u = unit([d[1], -d[0]]), px = 18 * ui;
      len3.dx = u[0] * px; len3.dy = -u[1] * px;
    });
    const l3 = new Label('3', { at: [H.A[0] + 1.5, H.A[1]], dy: 16 * ui, size: n ? 16 : 18, color: K.gold, z: 26 });
    const l4 = new Label('4', { at: () => fan.ray('p').point(2), size: n ? 16 : 18, color: K.pink, z: 26 });
    l4.addUpdater(() => { const h = fan.ray('p').deg() + 90, px = 14 * ui; l4.dx = Math.cos(h * Math.PI / 180) * px; l4.dy = -Math.sin(h * Math.PI / 180) * px; });
    const dot = new Dot(tipP(), { r: 7, style: { fill: K.text, stroke: 'none' }, z: 18 });
    dot.addUpdater(() => { dot.p = tipP(); });
    return { fan, arc, third, len3, l3, l4, dot, mobs: () => [...fan.mobs, arc, third, len3, l3, l4, dot] };
  }
  const triesRow = (ctx, n) => T(`Tries: ${n} of 3`, [centerX(ctx), topY(ctx) + lineH(ctx) / 2], { size: ctx.narrow ? 16 : 19 });

  beat('sas-hinge', {
    learn: 'Sides 3 and 4, hinged at A. Drag the white dot at the pink side\'s end to three different spots and watch the dashed third side.',
    teach: 'Drag the white dot at the pink side\'s end',
    ask: 'Keep the two sides 3 and 4 long and open the angle between them. What happens to the third side?',
    answer: 'It changes length as the angle changes: the same two sides give different triangles, so the angle between them matters.',
  }, async (ctx) => {
    // the order question's ∡A is done; the hinge's two lengths take their sides' colors in the words
    ctx.tint([tint('∡A', null, 'text'), tint('\\measuredangle A', null, 'tex'), tint('3', K.gold, 'text'), tint('4', K.pink, 'text')]);
    await wipe(ctx);
    S.grid = S.gridHead = null;
    ctx.say();
    const st = ctx.store;
    const counter = (S.tries = triesRow(ctx, 0));
    camNow(ctx, HINGE_SPEC(ctx, topIns(ctx, lineH(ctx))));
    const h = (S.hinge = hingeFig(ctx, H.start));
    await ctx.play(h.fan.show({ lag: 0.4 }));
    await ctx.play(AnimGroup([h.arc.show(), Write(h.l3, { runTime: 0.4 }), Write(h.l4, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([Create(h.third, { runTime: 0.8 }), Write(h.len3, { runTime: 0.5 }), FadeIn(h.dot, { runTime: 0.4 }), Write(counter, { runTime: 0.5 })]));
    const tries = [];
    const w = (S.hingeDrag = h.fan.drag('p', { range: H_RANGE(ctx), snap: 1, label: 'End of the pink side: drag to open the hinge',
      onRelease: (v) => {
        if (tries.length >= 3 || !TILE.newTry(v.deg, tries, H.start)) return;
        tries.push(v.deg);
        st.last = v.deg;
        counter.setContent(`Tries: ${tries.length} of 3`);
        ctx.scene.requestRender();
        try {
          if (tries.length >= 3) ctx.say('Same two sides, yet different triangles: as the angle opens, the third side changes length.', 'Three tries done. Continue.');
        } catch (e) { /* the beat changed */ }
        ctx.poke();
      } }));
    if (ctx.rebuilding) {
      h.fan.set('p', st.last ?? 100);
      counter.setContent('Tries: 3 of 3');
      w.lock();
      return;
    }
    await ctx.explore({ done: () => tries.length >= 3 });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  const SAY_SAS = {
    one: 'Yes: with the angle locked, the pink side\'s end has only one place to be, so the third side has one length.',
    two: 'The locked angle fixes the pink side\'s direction, so its end can\'t jump to a second spot. Just one triangle fits.',
    many: 'Many triangles came from moving the angle. Once it\'s locked, the pink end has one place, so just one triangle fits.',
  };
  const HOWMANY = [{ id: 'one', text: 'Exactly one size and shape' }, { id: 'two', text: 'Two different ones' }, { id: 'many', text: 'Many different ones' }];
  beat('sas-guess', {
    learn: 'Now the angle between them is locked at 60°. How many different triangles can these parts make? Tap a box below, then the › arrow.',
    teach: 'Tap how many triangles fit, then ›',
    ask: 'With sides 3 and 4 and the angle between them locked at 60°, how many different triangles are there?',
    answer: 'Exactly one: the angle fixes the direction of the side of 4, so its end, and with it the third side, has only one place.',
  }, async (ctx) => {
    ctx.tint(tint('60°', K.teal, 'text'));
    ctx.say();
    const h = S.hinge;
    S.hingeDrag.lock(); S.hingeDrag.destroy();
    await ctx.play(FadeOut(live(S.tries), { runTime: 0.4 }));
    const w = (S.opts = options(ctx, HOWMANY));
    await ctx.play(AnimGroup([h.fan.turn('p', H.lock, { runTime: 1 }), cam(ctx, HINGE_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 1 })]));
    await ctx.play(AnimGroup([h.arc.flash(), FadeOut(h.dot, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(SAY_SAS[g], 'Exactly one triangle');
    await ctx.play(w.reveal('one'));
    await ctx.play(AnimGroup([Indicate(h.third, { scale: 1.04 }), Indicate(h.len3, { scale: 1.3 })])); // one third side, one length
  });

  // the 3-4-60° triangle, around its center, placed and turned (and turned over)
  const SAS_T = (() => { const A = H.A, B = [H.A[0] + 3, H.A[1]], C = TILE.hingeEnd(H.lock), c = centroid([A, B, C]); return { A: sub(A, c), B: sub(B, c), C: sub(C, c) }; })();
  const placeT = (t, c, deg, mirror) => { const o = {}; for (const k in t) o[k] = add(rotV([mirror ? -t[k][0] : t[k][0], t[k][1]], deg), c); return o; };
  const sasMarks = (ctx, f) => [f.mark('AB', { n: 1, color: K.gold }), f.mark('CA', { n: 2, color: K.pink }), f.mark('A', { n: 1, kind: 'arc', color: K.teal })];

  beat('sas-lock', {
    learn: 'Build it anywhere, turn it any way, even turn it over: two sides with that angle between them give the same triangle every time.',
    teach: 'Watch every copy match',
    ask: 'Why do all four triangles match?',
    answer: 'Each has sides 3 and 4 with a 60° angle between them, and those three parts fix the whole triangle; a tracing of one fits each.',
  }, async (ctx) => {
    await wipe(ctx);
    S.hinge = S.opts = S.tries = null;
    ctx.say();
    const n = ctx.narrow;
    const spots = n ? [[-2.4, 2.6, 0], [2.4, 2.6, 70], [-2.4, -2.6, 200, true], [2.4, -2.6, 130]] : [[-8.4, 0, 0], [-2.8, 0, 70], [2.8, 0, 200, true], [8.4, 0, 130]];
    camNow(ctx, n ? { x0: -4.6, x1: 4.6, y0: -4.8, y1: 4.8, lp: 20, rp: 20, tp: 20, bp: 20 } : { x0: -10.6, x1: 10.6, y0: -2.3, y1: 2.3, lp: 20, rp: 20, tp: 20, bp: 20 });
    S.copies = spots.map(([x, y, d, m]) => tri(ctx, placeT(SAS_T, [x, y], d, !!m), { labels: false }));
    await ctx.play(LaggedStart(S.copies.map((f) => Succession([f.show({ runTime: 0.7 }), AnimGroup(sasMarks(ctx, f))])), { lagRatio: 0.4 }));
    const tr = (S.sasTrace = S.copies[0].copy({ z: 14 }));
    await ctx.play(tr.show({ runTime: 0.5 }));
    for (let k = 1; k < 4; k++) await ctx.play(tr.moveOnto(S.copies[k], 'ABC', { runTime: k === 2 ? 2 : 1.4 }));
  });

  // the postulate's statement at the top, with two marked triangles below it
  function postulate(ctx, name, text, marks) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const nm = topText(ctx, name, n ? 17 : 20, { color: K.text });
    const st = topText(ctx, text, n ? 15 : 18, { y: topY(ctx) + nm.h + 4 * ui, color: K.text });
    const spots = n ? [[0, 2.1, 0], [0, -2.1, 160, true]] : [[-3, 0, 10], [3, 0, 160, true]];
    const ins = topIns(ctx, nm.h + st.h + 8 * ui);
    camNow(ctx, n ? { x0: -2.2, x1: 2.2, y0: -4, y1: 4, lp: 16, rp: 16, tp: 16, bp: 16, ins } : { x0: -5.2, x1: 5.2, y0: -2.2, y1: 2.2, lp: 16, rp: 16, tp: 16, bp: 16, ins });
    const figs = spots.map(([x, y, d, m]) => tri(ctx, placeT(SAS_T, [x, y], d, !!m), { labels: false }));
    return { nm: nm.mob, st: st.mob, figs, marks: (f) => marks(ctx, f) };
  }
  beat('sas-post', {
    learn: 'The hinge convinces us, so we take this as a *postulate*, a rule we accept without proof: the S.A.S. Postulate, for side-angle-side.',
    teach: 'Read the S.A.S. Postulate',
    ask: 'State the S.A.S. Postulate.',
    answer: 'If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent.',
  }, async (ctx) => {
    ctx.tint([tint('3', null, 'text'), tint('4', null, 'text'), tint('60°', null, 'text')]);
    await wipe(ctx);
    S.copies = S.sasTrace = null;
    ctx.say();
    const P = (S.post = postulate(ctx, 'S.A.S. Postulate', 'If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent.', sasMarks));
    await ctx.play(Write(P.nm, { runTime: 0.8 }));
    await ctx.play(Write(P.st, { runTime: 2.4 }));
    await ctx.play(LaggedStart(P.figs.map((f) => Succession([f.show({ runTime: 0.7 }), AnimGroup(P.marks(f))])), { lagRatio: 0.5 }));
  });

  beat('sas-included', {
    learn: 'As in the Triangles lesson, the *included* angle is the one between the two sides: our hinge angle, the A of S.A.S.',
    teach: 'Point to the included angle',
    ask: 'What do the letters S.A.S. stand for, and which angle is the included angle?',
    answer: 'Side-angle-side. The included angle is the angle between the two sides, formed where they meet, like the angle of the hinge.',
  }, async (ctx) => {
    ctx.say();
    const P = S.post;
    await ctx.play(AnimGroup(P.figs.flatMap((f) => [f.glow('AB'), f.glow('CA')])));
    await ctx.play(LG.highlight(P.st, 'included angle', { color: K.teal }));
  });

  // ================================================================== a side and the angles at its ends
  const A2 = TILE.ASA;
  const ASA_SPEC = (ctx, ins) => ({ x0: -2.6, x1: 2.9, y0: -1.5, y1: 3.2, lp: 30, rp: 30, tp: 24, bp: 34, ins });
  function asaFig(ctx, deg) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const fan = AN.fan(ctx.scene, { at: A2.B.slice(), rays: [{ id: 'b', deg, len: 4, color: K.lav, width: 2.5 * ui, arrow: false, dot: false }] });
    const C = () => TILE.asaC(fan.ray('b').deg());
    const reach = (from, dirDeg) => { const c = C(), d = Math.max(4, TILE.dist(from, c) + 0.8); return add(from, [d * Math.cos(dirDeg * Math.PI / 180), d * Math.sin(dirDeg * Math.PI / 180)]); };
    const rayA = new PathMob([A2.A, A2.A], { stroke: K.teal, width: 2.5 * ui, z: 9 });
    rayA.addUpdater(() => { rayA.pts = [A2.A, reach(A2.A, A2.degA)]; });
    const rayB = new PathMob([A2.B, A2.B], { stroke: K.lav, width: 2.5 * ui, z: 9 });
    rayB.addUpdater(() => { rayB.pts = [A2.B, reach(A2.B, fan.ray('b').deg())]; });
    const side = Line(A2.A, A2.B, { stroke: K.gold, width: 3 * ui, z: 10 });
    const fill = new PathMob([A2.A, A2.B, A2.B], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: K.text, fillOpacity: 0.12 } });
    fill.addUpdater(() => { fill.pts = [A2.A, A2.B, C()]; });
    const cDot = new Dot(C(), { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 15 });
    cDot.addUpdater(() => { cDot.p = C(); });
    const cLab = new Label('C', { at: () => C(), dx: 20 * ui, dy: 2 * ui, size: LBL(ctx), z: 26 });
    const aLab = new Label('A', { at: A2.A, dx: -14 * ui, dy: 14 * ui, size: LBL(ctx), z: 26 });
    const bLab = new Label('B', { at: A2.B, dx: 14 * ui, dy: 14 * ui, size: LBL(ctx), z: 26 });
    const arcA = AN.arc(ctx.scene, A2.A, A2.B, () => C(), { color: K.teal, label: 'measure', labelColor: K.teal, rpx: n ? 28 : 34, size: n ? 15 : 17 });
    const arcB = AN.arc(ctx.scene, A2.B, () => C(), A2.A, { color: K.lav, label: 'measure', labelColor: K.lav, rpx: n ? 28 : 34, size: n ? 15 : 17 });
    const dot = new Dot(fan.ray('b').tip(), { r: 7, style: { fill: K.text, stroke: 'none' }, z: 18 });
    dot.addUpdater(() => { dot.p = fan.ray('b').tip(); });
    return { fan, rayA, rayB, side, fill, cDot, cLab, aLab, bLab, arcA, arcB, dot };
  }

  beat('asa-explore', {
    learn: 'Another set of three: side $\\overline{AB}$, a ray from A at 40° and a ray from B, crossing at C. Drag the white dot on the ray from B to three spots.',
    teach: 'Drag the white dot on the ray from B',
    ask: 'Keep side AB and the 40° angle at A, and turn the ray from B. What happens to C?',
    answer: 'C slides along the ray from A: each angle at B gives a different crossing point, so the angles at the ends of AB decide the triangle.',
  }, async (ctx) => {
    ctx.tint(tint('40°', K.teal, 'text'));
    await wipe(ctx);
    S.post = null;
    ctx.say();
    const st = ctx.store;
    const counter = (S.tries = triesRow(ctx, 0));
    camNow(ctx, ASA_SPEC(ctx, topIns(ctx, lineH(ctx))));
    const f = (S.asa = asaFig(ctx, A2.start));
    await ctx.play(AnimGroup([Create(f.side, { runTime: 0.8 }), Write(f.aLab, { runTime: 0.4 }), Write(f.bLab, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([Create(f.rayA, { runTime: 0.8 }), f.arcA.show()]));
    await ctx.play(AnimGroup([f.fan.show(), Create(f.rayB, { runTime: 0.8 }), f.arcB.show()]));
    await ctx.play(AnimGroup([FadeIn(f.fill, { runTime: 0.6 }), FadeIn(f.cDot, { runTime: 0.4 }), Write(f.cLab, { runTime: 0.4 }), FadeIn(f.dot, { runTime: 0.4 }), Write(counter, { runTime: 0.5 })]));
    const tries = [];
    const w = (S.asaDrag = f.fan.drag('b', { range: A2.range, snap: 1, label: 'Ray from B: drag to turn it',
      onRelease: (v) => {
        if (tries.length >= 3 || !TILE.newTry(v.deg, tries, A2.start)) return;
        tries.push(v.deg);
        st.last = v.deg;
        counter.setContent(`Tries: ${tries.length} of 3`);
        ctx.scene.requestRender();
        try {
          if (tries.length >= 3) ctx.say('Turn the ray from B and C slides along the ray from A to a new spot.', 'Three tries done. Continue.');
        } catch (e) { /* the beat changed */ }
        ctx.poke();
      } }));
    if (ctx.rebuilding) {
      f.fan.set('b', st.last ?? 135);
      counter.setContent('Tries: 3 of 3');
      w.lock();
      return;
    }
    await ctx.explore({ done: () => tries.length >= 3 });
    w.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  const SAY_ASA = {
    one: 'Yes: each angle fixes a ray\'s direction, and two rays from A and B cross at only one point. So C has one place.',
    two: 'Each locked angle fixes a ray, and the rays from A and B cross at just one point. So the triangle has one size and shape.',
    many: 'Each locked angle fixes a ray, and the rays from A and B cross at just one point. So the triangle has one size and shape.',
  };
  beat('asa-guess', {
    learn: 'Now ∠B is locked at 60°. With AB and both its end angles fixed, how many different triangles fit? Tap a box below, then the › arrow.',
    teach: 'Tap how many triangles fit, then ›',
    ask: 'With AB fixed, ∡A = 40° and ∡B = 60°, how many different triangles are there?',
    answer: 'Exactly one: each angle fixes the direction of a ray, and the two rays cross at only one point, C.',
  }, async (ctx) => {
    ctx.tint([tint('40°', null, 'text'), tint('∠B', K.lav, 'text'), tint('60°', K.lav, 'text')]);
    ctx.say();
    const f = S.asa;
    S.asaDrag.lock(); S.asaDrag.destroy();
    await ctx.play(FadeOut(live(S.tries), { runTime: 0.4 }));
    const w = (S.opts = options(ctx, HOWMANY));
    await ctx.play(AnimGroup([f.fan.turn('b', A2.lock, { runTime: 1 }), cam(ctx, ASA_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 1 })]));
    await ctx.play(AnimGroup([f.arcB.flash(), FadeOut(f.dot, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(SAY_ASA[g], 'Exactly one triangle');
    await ctx.play(w.reveal('one'));
    await ctx.play(AnimGroup([Indicate(f.cDot, { scale: 1.8 }), Indicate(f.cLab, { scale: 1.3 })])); // the one crossing point
  });

  const asaMarks = (ctx, f) => [f.mark('AB', { n: 1, color: K.gold }), f.mark('A', { n: 1, kind: 'arc', color: K.teal }), f.mark('B', { n: 2, kind: 'arc', color: K.lav })];
  beat('asa-post', {
    learn: 'We accept this one too: the A.S.A. Postulate, for angle-side-angle. Two angles and the side between them fix the triangle.',
    teach: 'Read the A.S.A. Postulate',
    ask: 'State the A.S.A. Postulate. What do the letters stand for?',
    answer: 'If two angles and the included side of one triangle are equal to two angles and the included side of another triangle, the triangles are congruent. A.S.A. means angle-side-angle: the side lies between the two angles.',
  }, async (ctx) => {
    ctx.tint([tint('∠B', null, 'text'), tint('60°', null, 'text')]);
    await wipe(ctx);
    S.asa = S.opts = S.tries = null;
    ctx.say();
    const P = (S.post = postulate(ctx, 'A.S.A. Postulate', 'If two angles and the included side of one triangle are equal to two angles and the included side of another triangle, the triangles are congruent.', asaMarks));
    await ctx.play(Write(P.nm, { runTime: 0.8 }));
    await ctx.play(Write(P.st, { runTime: 2.4 }));
    await ctx.play(LaggedStart(P.figs.map((f) => Succession([f.show({ runTime: 0.7 }), AnimGroup(P.marks(f))])), { lagRatio: 0.5 }));
  });

  beat('three-pairs', {
    learn: 'Either way, three pairs of parts in the right places do the work of all six. That\'s what makes the two postulates useful.',
    teach: 'Compare three pairs with six',
    ask: 'Which three pairs does S.A.S. use for △ABC and △FED? Which three does A.S.A. use?',
    answer: 'S.A.S.: AB = FE, ∡A = ∡F, CA = DF (∠A lies between AB and CA). A.S.A.: ∡A = ∡F, AB = FE, ∡B = ∡E (AB lies between ∠A and ∠B).',
  }, async (ctx) => {
    await wipe(ctx);
    S.post = null;
    ctx.say();
    const g = (S.grid = sixGrid(ctx));
    for (const r of g) { ctx.scene.add(...r.mobs); for (const m of r.mobs) m.set({ opacity: 0.3 }); }
    const head = (S.gridHead = new Label('', { space: 'hud', at: [centerX(ctx), g[0].eq.at[1] - (ctx.narrow ? 44 : 52) * ctx.uiScale], size: ctx.narrow ? 17 : 20, z: 30 }));
    const show = async (title, ids) => {
      head.setContent(title);
      if (!head.scene) ctx.scene.add(head);
      await ctx.play(AnimGroup(g.map((r) => { const on = ids.includes(r.p.a); return AnimGroup(r.mobs.map((m) => E.Transform(m, { opacity: on ? 1 : 0.3 }, { runTime: 0.6 }))); })));
      await ctx.play(Indicate(head, { scale: 1.15 }));
      await ctx.wait(0.6);
    };
    await show('\\text{S.A.S.: 3 pairs}', ['AB', 'A', 'CA']);
    await show('\\text{A.S.A.: 3 pairs}', ['A', 'AB', 'B']);
  });

  // ================================================================== your turn: the postulates at work
  const KITE_SPEC = (ctx, ins) => ({ x0: -2.5, x1: 2.5, y0: -2, y1: 2.5, lp: 30, rp: 30, tp: 30, bp: 30, ins });
  const SAY_YT = {
    sas: 'Yes. PI = PE, ∡IPN = ∡EPN, and side PN belongs to both triangles. Two sides and the angle between them: S.A.S.',
    asa: 'Only one pair of angles is known equal, so A.S.A. can\'t apply. The next step finds a second pair of sides, which makes it S.A.S.',
    cant: 'Only two pairs are marked, but a third pair is hiding in the figure. The next step shows where.',
  };
  beat('your-turn', {
    learn: 'Your turn. PI = PE, and $\\overline{PN}$ bisects ∠IPE (halves it). Are △PIN and △PEN congruent? Tap a box below, then the › arrow.',
    teach: 'Tap S.A.S., A.S.A. or can\'t tell, then ›',
    ask: 'PI = PE and $\\overline{PN}$ bisects ∠IPE. Are △PIN and △PEN congruent? Why?',
    answer: 'Yes, by S.A.S.: PI = PE, ∡IPN = ∡EPN (PN bisects the angle), and PN = PN because the side is shared.',
  }, async (ctx) => {
    ctx.tint([tint('PI', K.gold, 'text'), tint('PE', K.gold, 'text')]);
    await wipe(ctx);
    S.grid = S.gridHead = null;
    ctx.say();
    const k = TILE.KITE;
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'Yes, by S.A.S.' }, { id: 'asa', text: 'Yes, by A.S.A.' }, { id: 'cant', text: 'Can\'t tell: only two pairs are marked' }], { markWrong: true }));
    camNow(ctx, KITE_SPEC(ctx, { bottom: w.inset().bottom }));
    const a = (S.pin = tri(ctx, { P: k.P, I: k.I, N: k.N })), b = (S.pen = tri(ctx, { P: k.P, E: k.E, N: k.N }, { omit: ['NP'], labels: { P: '', N: '', E: 'E' } }));
    await ctx.play(LaggedStart([a.show(), b.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([a.mark('PI', { n: 1, color: K.gold }), b.mark('PE', { n: 1, color: K.gold })]));
    // the two halves of ∠IPE, each trimmed 8° on the PN side and drawn large, so they show as two separate equal arcs, not one
    const nearPN = (deg) => () => add(k.P, rotV(sub(k.N, k.P), deg));
    const ytArc = { color: K.teal, width: 2.5, rpx: ctx.narrow ? 30 : 36 };
    S.ytArcs = [CH4.arcs(ctx.scene, () => k.P, () => k.I, nearPN(-8), 1, ytArc), CH4.arcs(ctx.scene, () => k.P, nearPN(8), () => k.E, 1, ytArc)];
    await ctx.play(AnimGroup(S.ytArcs.map((m) => m.show())));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'sas' }));
    ctx.say(SAY_YT[g], 'Yes, by S.A.S.');
    await ctx.play(w.reveal('sas'));
    await ctx.play(AnimGroup([a.glow('PI'), b.glow('PE')])); // the pair that was given
  });

  beat('your-turn-why', {
    learn: 'The third pair is the shared side: PN = PN, by the reflexive property (anything equals itself). Two sides and the angle between: S.A.S.',
    teach: 'Watch the shared side PN',
    ask: 'Where is the third pair of equal parts in △PIN and △PEN?',
    answer: 'Side PN belongs to both triangles, and PN = PN (the reflexive property). It is easy to overlook because it is drawn only once.',
  }, async (ctx) => {
    ctx.tint([tint('PN', K.pink)]);
    if (S.ytPick === 'cant') ctx.say('The third pair hides in plain sight: $\\overline{PN}$ is a side of both triangles, and PN = PN, since anything equals itself. So S.A.S. applies.', 'Watch the shared side PN');
    else ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, KITE_SPEC(ctx), { runTime: 0.8 })]));
    S.opts = null;
    const a = S.pin;
    await ctx.play(a.glow('NP'));
    await ctx.play(a.mark('NP', { n: 2, color: K.pink }));
    // inside △PEN at its widest on a laptop; on a phone the kite is too small, so it goes under N's label
    S.pnEq = new Label(tc(K.pink, 'PN = PN'), ctx.narrow ? { at: TILE.KITE.N.slice(), dy: 46 * ctx.uiScale, size: 16, z: 26 } : { at: [1.15, 0.05], size: ctx.narrow ? 16 : 19, z: 26 });
    await ctx.play(Write(S.pnEq, { runTime: 0.8 }));
  });

  // ================================================================== the hook resolved
  const SAY_RESOLVE = {
    right: 'You found it: that tile is a mirror image. Sliding and turning never fit it; the tracing had to be turned over.',
    wrong: 'The odd one is the mirror image at the lower right. Your pick fits by sliding and turning; this one needs the tracing turned over.',
  };
  beat('resolve', {
    learn: SAY_RESOLVE.right,
    teach: 'Watch the tracing test each tile',
    ask: 'Which tile was the odd one, and how does the tracing show it?',
    answer: 'The tile at the lower right: the tracing of the middle tile fits the five other outer tiles by sliding and turning, but it fits this one only after being turned over.',
  }, async (ctx) => {
    await wipe(ctx);
    S.pin = S.pen = S.pnEq = null;
    const pick = S.oddPick ?? TILE.ODD, right = pick === TILE.ODD;
    ctx.say(right ? SAY_RESOLVE.right : SAY_RESOLVE.wrong, 'Watch the tracing test each tile');
    camNow(ctx, FLOWER_SPEC);
    const tiles = flower(ctx);
    await ctx.play(LaggedStart(tiles.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }));
    const w = (S.oddW = flowerChoice(ctx));
    w.setDraft(pick); w.lock();
    const st = (S.trSt = { c: [0, 0], deg: 0, sx: 1 });
    const tr = (S.tileTrace = tileTracing(ctx, st));
    await ctx.play(FadeIn(tr, { runTime: 0.5 }));
    for (const k of [1, 2, 4, 5, 6, 3]) {
      const f = TILE.FLOWER[k];
      await ctx.play(tween(st, { c: f.c, deg: f.deg }, 1));
      if (f.mirror) {
        const x = grayCross(ctx, f.c);
        await ctx.play(FadeIn(x, { runTime: 0.3 }));
        await ctx.wait(0.5);
        await ctx.play(FadeOut(x, { runTime: 0.3 }));
        await ctx.play(tween(st, { sx: -1 }, 1.2));
      } else await ctx.wait(0.25);
    }
    const blue = tileMob(ctx, TILE.flowerPts(TILE.ODD), { stroke: K.truth, w: 7, z: 9 });
    S.oddBlue = blue;
    const marks = right ? [W.mark(add(TILE.FLOWER[TILE.ODD].c, [2.3, -1.4]), true)] : [];
    S.oddMark = marks;
    await ctx.play(AnimGroup([Create(blue, { runTime: 0.8 }), ...marks.map((m) => FadeIn(m, { runTime: 0.5 }))]));
  });

  beat('resolve-cong', {
    learn: 'So is the odd tile congruent to the others? Yes: a turned-over tracing fits it, so all its parts match. Mirror images are congruent.',
    teach: 'Note: mirror images are congruent',
    ask: 'Is the mirror-image tile congruent to the other tiles? Why?',
    answer: 'Yes: the tracing fits it once turned over, so there is a correspondence of vertices that makes all corresponding sides and angles equal.',
  }, async (ctx) => {
    ctx.say();
    // the widest gap touching both the center tile and the odd tile (1 unit clear of every tile)
    S.congSign = new Label('\\cong', { at: [1.45, -2.45], size: ctx.narrow ? 24 : 30, color: K.text, z: 30 });
    await ctx.play(AnimGroup([Indicate(S.flower[0], { scale: 1.06 }), Indicate(S.flower[TILE.ODD], { scale: 1.06 })]));
    await ctx.play(Write(S.congSign, { runTime: 0.8 }));
    await ctx.play(Indicate(S.congSign, { scale: 1.3 }));
  });

  const KEEP = [
    'Two polygons are congruent iff some correspondence of their vertices makes all corresponding sides and angles equal.',
    'A tracing may slide, turn and even turn over: mirror images are congruent.',
    'In △ABC ≅ △FED the order of the letters pairs the vertices, so AB = FE and ∡A = ∡F.',
    'For triangles three pairs are enough: S.A.S. (two sides and the included angle) or A.S.A. (two angles and the included side).',
  ];
  beat('takeaway', {
    learn: 'What to keep: congruent polygons match part for part. For triangles, S.A.S. or A.S.A. needs only three pairs.',
    teach: 'What to keep from this lesson',
    ask: 'What does it mean for two polygons to be congruent, and what do S.A.S. and A.S.A. say?',
    answer: 'Some correspondence of their vertices makes all corresponding sides and angles equal (mirror images count). For triangles, two sides and the included angle (S.A.S.) or two angles and the included side (A.S.A.) are enough.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.flower = S.oddW = S.tileTrace = S.oddBlue = S.oddMark = S.congSign = null;
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 36) * ui, size = n ? 14 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 10 : 14) * ui;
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

  beat('teaser', {
    learn: 'Next: students around the world learn S.A.S. under other letters. Can you work out what these stand for?',
    teach: 'Next: Proving Triangles Congruent',
    ask: 'What might S.W.S., L.A.L., K.A.K. and Π.Γ.Π. stand for?',
    answer: 'Side-angle-side in other languages (German, Italian, Turkish, Greek); the next lesson uses the postulates in proofs.',
  }, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, cx = centerX(ctx), cy = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    const words = ['S.W.S.', 'L.A.L.', 'K.A.K.', 'Π.Γ.Π.'];
    const size = n ? 26 : 34;
    const mobs = words.map((s, k) => {
      const at = n ? [cx + (k % 2 ? 1 : -1) * 64 * ui, cy + (k < 2 ? -36 : 36) * ui] : [cx + (k - 1.5) * 150 * ui, cy];
      return T(s, at, { size });
    });
    S.words = mobs;
    await ctx.play(LaggedStart(mobs.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.7 }));
  });

  root.LESSON = { title: 'Congruent Polygons', beats };
})(window);
