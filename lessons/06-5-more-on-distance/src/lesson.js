// "More on Distance": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// point, segment and angle is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (ship) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors: perpendicular segments gold; ∠B of triangle SAB periwinkle; alternate interior pairs pink; the diagonal AD (a
// transversal) lavender; lengths and distances teal; the coast, lines, right-angle squares and other line art white; idle
// marks and notes gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Colors in the words (ctx.tint): SA gold and ∠B periwinkle through the first proof; ON, CO and RO gold in triangle COR;
// AB and CD gold, AD lavender through the second proof; the teal readings (2.4, 2.5, 2 cm, 3 cm, 200 miles) where the
// caption names them. At most three tinted symbols in a caption; white points and lines stay white.
// Each proof shows what it needs before its trick: the goal waits at the top with a question mark (SB > SA?, AB = CD?)
// until it is proved, and a question beat (across, angle-idea, gap-idea) comes before the angle or segment that answers it.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6;
  const { polar } = FIG;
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
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, ins) => ctx.frameNow(region, { insets: ins || {}, pad: pad(ctx) });
  const frame = (ctx, region, ins, runTime = 1) => ctx.frame(region, { insets: ins || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const gray = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 15, color: K.muted, z: 14 }, o));
  const dot = (p, o = {}) => FIG.dot(p, o);
  // a point's name pushed screen pixels off a point in the screen direction (dx, dy)
  const name = (ctx, s, p, dx, dy, o = {}) => tex(s, p, Object.assign({ dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 17 : 18 }, o));
  const call = (fn) => new Anim({ runTime: 0 }, { begin: fn });
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(Line(p, q, { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  const inner = (b, k = 0.05) => [b[0] + k, b[1] + k, b[2] - k, b[3] - k];
  const pt = (x) => (typeof x === 'function' ? x() : x);
  // An expression in a caption stays on one line: it is typeset as one braced KaTeX group, which never breaks
  const TEXOF = [['ℓ₁', '\\ell_1'], ['ℓ₂', '\\ell_2'], ['ℓ', '\\ell '], ['∡', '\\measuredangle '], ['∠', '\\angle '], ['∥', '\\parallel '],
    ['⊥', '\\perp '], ['≅', '\\cong '], ['△', '\\triangle '], ['−', '-'], ['°', '^{\\circ}']];
  const nb = (s) => `\${${TEXOF.reduce((t, [u, x]) => t.split(u).join(x), s)}}\$`;
  // a mob's stroke turns to a new color (and keeps it)
  const recolor = (m, c, rt = 0.5) => { let from; return new Anim({ runTime: rt }, { begin: () => { from = m.style.stroke; }, update: (a) => { m.set({ stroke: E.lerpColor(from, c, a) }); }, finish: () => { m.set({ stroke: c }); } }); };
  const refill = (m, c, rt = 0.5) => { let from; return new Anim({ runTime: rt }, { begin: () => { from = m.style.fill; }, update: (a) => { m.set({ fill: E.lerpColor(from, c, a) }); }, finish: () => { m.set({ fill: c }); } }); };
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a right-angle square at V (a point or a function) between headings d1 and d2, 14 screen px on a side whatever the camera
  function square(ctx, V, d1, d2, o = {}) {
    const m = FIG.square(pt(V), d1, d2, 1, o);
    m.addUpdater((mm, sc) => {
      const v0 = pt(V), k = (o.px || 13) * (sc.uiScale || 1) / sc.cam.s;
      const u = [Math.cos(d1 * FIG.RAD), Math.sin(d1 * FIG.RAD)], v = [Math.cos(d2 * FIG.RAD), Math.sin(d2 * FIG.RAD)];
      const A = [v0[0] + k * u[0], v0[1] + k * u[1]];
      mm.pts = [A, [A[0] + k * v[0], A[1] + k * v[1]], [v0[0] + k * v[0], v0[1] + k * v[1]]];
    });
    return m;
  }
  // a teal reading beside segment pq: at its middle (or fraction t), pushed px screen pixels to its left (side 1) or right (-1)
  function reading(ctx, s, p, q, side = 1, o = {}) {
    const t = o.t ?? 0.5, px = o.px ?? 16;
    const lab = tex(s, () => { const P = pt(p), Q = pt(q); return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; }, Object.assign({ size: ctx.narrow ? 15 : 16, color: K.teal }, o));
    lab.addUpdater((m, sc) => {
      const P = pt(p), Q = pt(q), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, n = [-(Q[1] - P[1]) / L * side, (Q[0] - P[0]) / L * side];
      const ui = sc.uiScale || 1;
      m.dx = n[0] * px * ui; m.dy = -n[1] * px * ui;
      m.align = Math.abs(n[0]) < 0.3 ? 'center' : n[0] > 0 ? 'left' : 'right';
    });
    return lab;
  }
  // rows of words over the figure (hud), under the top inset. A row rewritten in place (TransformMatchingTex) keeps its old
  // left edge, so the symbols that stay do not slide when the row's width changes (on a phone too)
  const ROW = 34;
  const rowY = (ctx, row) => ctx.insets.top + row * ROW * ctx.uiScale + 20 * ctx.uiScale;
  function topRow(ctx, s, row = 0, left = null) {
    const ui = ctx.uiScale, size = ctx.narrow ? 18 : 20;
    const x0 = left != null ? left : midX(ctx) - W.measure(s, { tex: true, size: size * ui }).w / 2;
    const m = new Label(s, { space: 'hud', at: [x0, rowY(ctx, row)], align: 'left', size, color: K.white, z: 30 });
    m.left = x0;
    return m;
  }
  const wordsIns = (ctx, rows = 1) => ({ top: Math.ceil(rows * ROW * ctx.uiScale + 12 * ctx.uiScale) });
  // rewrite a row in place: the symbols that stay keep their places, the rest fade out or fly in from the `extra` labels
  async function rewriteRow(ctx, from, s, row, o = {}) {
    const to = topRow(ctx, s, row, from.left);
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.2, extra: o.extra, key: o.key }));
    return to;
  }
  // colored TeX for the rows: SA gold (a perpendicular segment), ∡B periwinkle (its arc), AB and CD gold
  const tc = (c, s) => `\\textcolor{${c}}{${s}}`;
  const mA = (n, c) => (c ? tc(c, `\\measuredangle ${n}`) : `\\measuredangle ${n}`);
  const merge = (...xs) => Object.assign({}, ...xs);
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- the coast and the ship
  const coastBox = (ctx) => FIG.coastBox(ctx.narrow);
  const samples = (ctx) => (ctx.narrow ? [FIG.COAST[5], FIG.COAST[6], FIG.COAST[8]] : FIG.SAMPLES);
  function ship(ctx) {
    S.Sdot = dot(FIG.S, { z: 15 });
    S.Slab = name(ctx, 'S', FIG.S, -16, 4);
    S.ship = FIG.ship([FIG.S[0], FIG.S[1] + 0.12], ctx.narrow ? 0.72 : 0.6);
    return [...S.ship, S.Sdot, S.Slab];
  }
  function coast(ctx) {
    S.coast = new PathMob(FIG.COAST, { stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' });
    S.waves = FIG.WAVES(ctx.narrow).map((p) => FIG.wave(p));
    S.land = gray(ctx, 'Alaska', ctx.narrow ? [-1.6, -1.75] : [-4.4, -1.8]);
    S.sea = gray(ctx, 'sea', ctx.narrow ? [3.6, 2.4] : [5.4, 2.1]);
  }

  // ================================================================== ship: the hook
  beat('ship', {
    learn: 'Like most countries, the United States keeps fishing boats from other countries out of the waters within 200 miles of its coast.',
    teach: 'No foreign fishing within 200 miles.',
    ask: 'How far out from its coast does the United States keep fishing boats from other countries away?',
    answer: '200 miles, like most countries.',
  }, async (ctx) => {
    reset();
    ctx.say();
    frameNow(ctx, coastBox(ctx));
    coast(ctx);
    await ctx.play(Create(S.coast, { runTime: 1.6 }));
    await ctx.play(AnimGroup([LaggedStart(S.waves.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.25 }), Write(S.land, { runTime: 0.6 }), Write(S.sea, { runTime: 0.6 })]));
  });

  // ================================================================== ship-s: the ship
  beat('ship-s', {
    learn: 'Here a ship, S, is off the coast of Alaska. How could we find its distance from the shore?',
    teach: 'A ship, S, off the coast of Alaska.',
    ask: 'How could you find how far the ship is from the shore?',
    answer: 'Measure the shortest segment from the ship to the shore. For a straight shore that is the perpendicular segment, as the lesson shows.',
  }, async (ctx) => {
    ctx.say();
    const sh = ship(ctx);
    await ctx.play(LaggedStart(S.ship.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([FadeIn(sh.slice(-2), { runTime: 0.5 }), Indicate(S.Sdot, { scale: 2, runTime: 0.7 })]));
  });

  // ================================================================== how-far: segments from S to the shore
  beat('how-far', {
    learn: 'Segments from S reach the shore at many points, and their lengths differ. Which one is “the” distance from the ship to the shore?',
    teach: 'Many segments from S to the shore.',
    ask: 'Segments from S reach the shore at many points. Which of their lengths is the ship’s distance from shore?',
    answer: 'None of them automatically: they all differ. The distance should be the shortest one, as the next step says.',
  }, async (ctx) => {
    ctx.say();
    const sm = samples(ctx);
    S.samp = sm.map((q) => seg(FIG.S, q, { stroke: K.muted, width: 1.5, z: 5 }));
    // the lengths on the map, beside each segment: inside the fan of segments (side 1 for the left ones, -1 for the right one)
    // on a phone the two left segments run close together, so the leftmost reading goes outside the fan, higher up
    const ts = ctx.narrow ? [0.35, 0.45, 0.55] : [0.55, 0.55, 0.55];
    const side = (q, i) => ((ctx.narrow && i === 0) ? -1 : (q[0] < FIG.S[0] ? 1 : -1));
    S.sampLen = sm.map((q, i) => reading(ctx, FIG.num(FIG.len(FIG.S, q), 1), FIG.S, q, side(q, i), { t: ts[i] }));
    S.mapNote = gray(ctx, 'lengths on the map', ctx.narrow ? [2.6, -1.75] : [3.2, -1.8]);
    await ctx.play(LaggedStart(S.samp.map((m, i) => new Succession([Create(m, { runTime: 0.7 }), Write(S.sampLen[i], { runTime: 0.4 })])), { lagRatio: 0.5 }));
    await ctx.play(Write(S.mapNote, { runTime: 0.6 }));
  });

  // ================================================================== shortest-idea
  beat('shortest-idea', {
    learn: 'Of all paths between two points, the straight segment is the shortest. Its length is the distance between the points.',
    teach: 'Distance: the shortest path.',
    ask: 'What is the distance between two points?',
    answer: 'The length of the shortest path between them: the segment joining them.',
  }, async (ctx) => {
    ctx.say();
    // a winding path to the same point of the shore as the middle segment: longer than the straight one
    const q = samples(ctx)[1], P = FIG.S, L = FIG.len(P, q), u = [(q[0] - P[0]) / L, (q[1] - P[1]) / L];
    const wind = Array.from({ length: 41 }, (_, i) => { const t = i / 40, w = 0.55 * Math.sin(t * Math.PI * 3) * Math.sin(t * Math.PI); return [P[0] + u[0] * L * t - u[1] * w, P[1] + u[1] * L * t + u[0] * w]; });
    S.wind = new PathMob(wind, { stroke: K.muted, width: 1.5, z: 5, cap: 'round' });
    S.wind.addUpdater((m, sc) => { m.style.dash = `${5 * sc.uiScale} ${4 * sc.uiScale}`; });
    S.windLab = gray(ctx, 'a longer path', wind[34], { dx: 12 * ctx.uiScale, dy: (ctx.narrow ? -9 : 0) * ctx.uiScale, align: 'left' });
    await ctx.play(AnimGroup([Create(S.wind, { runTime: 1.2 }), Write(S.windLab, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([recolor(S.samp[1], K.white, 0.4), flashSeg(P, q)]));
    S.samp[1].set({ width: 2 });
  });

  // ================================================================== shortest-shore
  beat('shortest-shore', {
    learn: 'So the ship’s distance from shore should be the length of its shortest segment to the shore. But which segment is that?',
    teach: 'The ship’s distance: its shortest segment.',
    ask: 'What should the ship’s distance from the shore be?',
    answer: 'The length of the shortest segment from the ship to the shore.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.wind, S.windLab], 0.5));
    await ctx.play(AnimGroup(S.samp.map((m) => flashSeg(FIG.S, m.pts[1], K.white))));
    await ctx.play(LaggedStart(S.sampLen.map((m) => Indicate(m, { scale: 1.4, runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== straight-shore
  const shoreBox = (ctx) => FIG.shoreBox(ctx.narrow);
  function ellLine(ctx) {
    // on a phone the right end of ℓ is where B and its angle sit, so the name goes under ℓ, between A and B
    const at = ctx.narrow ? { nameAt: 0.72, nameSide: -1 } : { nameAt: 'end', nameSide: 1 };
    return CH6.line(ctx.scene, [-1, 0], [1, 0], Object.assign({ box: inner(shoreBox(ctx), 0.1), name: '\\ell', z: 5 }, at));
  }
  beat('straight-shore', {
    learn: 'Start with the simplest case: a perfectly straight shore, line ℓ. Which segment from S to ℓ is the shortest?',
    teach: 'A straight shore: line ℓ.',
    ask: 'With a perfectly straight shore, line ℓ, which segment from S to ℓ is the shortest?',
    answer: 'The one that meets ℓ at a right angle, as the next steps show.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.samp, S.sampLen, S.mapNote, S.waves, S.land, S.sea], 0.5));
    S.samp = null; S.sampLen = null;
    // the coast straightens into a line along y = 0
    await ctx.play(AnimGroup([E.Transform(S.coast, { pts: FIG.COAST.map((p) => [p[0], 0]) }, { runTime: 1.4 }), frame(ctx, shoreBox(ctx), {}, 1.4)]));
    S.ell = ellLine(ctx);
    ctx.scene.add(S.ell.path);
    await ctx.play(AnimGroup([FadeOut(S.coast, { runTime: 0.3 }), FadeIn(S.ell.heads, { runTime: 0.4 }), Write(S.ell.label, { runTime: 0.5 })]));
    S.coast = null;
    await ctx.play(Indicate(S.ell.label, { scale: 1.6, runTime: 0.6 }));
  });

  // ================================================================== shortest-guess
  const SG_SAY = {
    right: 'Right there, at A, straight under S: segment SA meets ℓ at a right angle. Every other segment slants and is longer.',
    wrong: 'The shortest lands at A, straight under S, where segment SA meets ℓ at a right angle. Your spot’s segment slants, and is longer.',
  };
  beat('shortest-guess', {
    learn: 'Where on ℓ does the shortest segment from S land? Drag the gray dot along ℓ, or tap a spot on ℓ, then press check.',
    teach: 'Drag the gray dot along line ℓ.',
    ask: 'Where on line ℓ does the shortest segment from S land?',
    answer: 'Straight under S, at A, where segment SA meets ℓ at a right angle. SA is 3; every slanted segment is longer.',
  }, async (ctx) => {
    ctx.say();
    const tr = FIG.track(ctx.narrow), x0 = tr[0];
    const w = (S.gw = W.pathMarker(ctx.scene, [[tr[0], 0], [tr[1], 0]], { start: FIG.guessStart(ctx.narrow) - x0, step: 0.1, bigStep: 1, label: 'Your guess: drag the gray dot along line ell' }));
    const at = () => w.pointAt();
    S.gseg = seg(FIG.S, at, { stroke: K.muted, width: 2, z: 7 });
    w.on((v) => { S.gseg.set({ stroke: v === undefined ? K.muted : K.guess }); });
    ctx.scene.remove(...w.mobs);
    await ctx.play(AnimGroup([FadeIn(w.mobs, { runTime: 0.5 }), Create(S.gseg, { runTime: 0.6 })]));
    const sA = FIG.A[0] - x0;
    const g = await ctx.ask(w, { default: sA });
    S.gseg.set({ stroke: K.guess });
    const ok = Math.abs(g - sA) <= 0.4 + 1e-9;
    ctx.say(ok ? SG_SAY.right : SG_SAY.wrong, 'The shortest lands at A, at a right angle.');
    // the truth: segment SA in blue, its foot A, a square at A, and the lengths of SA and of the guess in teal
    const P = at();
    S.SA = seg(FIG.S, FIG.A, { stroke: K.truth, width: 2.5, z: 8 });
    S.Adot = dot(FIG.A, { z: 14, style: { fill: K.truth, stroke: 'none' } });
    S.Alab = name(ctx, 'A', FIG.A, 0, 20);
    S.sqA = square(ctx, FIG.A, 0, 90);
    S.SAlen = reading(ctx, '3', FIG.S, FIG.A, 1, { t: ctx.narrow ? 0.4 : 0.62 });
    const anims = [Create(S.SA, { runTime: 0.8 }), FadeIn(S.Adot, { runTime: 0.4 }), Write(S.Alab, { runTime: 0.4 })];
    await ctx.play(AnimGroup(anims));
    await ctx.play(AnimGroup([Create(S.sqA, { runTime: 0.4 }), Write(S.SAlen, { runTime: 0.5 })]));
    const extra = [];
    if (Math.abs(P[0] - FIG.A[0]) > 0.5) {
      S.glen = reading(ctx, FIG.num(FIG.len(FIG.S, P), 1), FIG.S, P, P[0] < FIG.A[0] ? 1 : -1, { t: 0.55 });
      extra.push(Write(S.glen, { runTime: 0.5 }));
    }
    if (ok) { S.gmark = W.mark(P, true, { dx: 22 * ctx.uiScale, dy: -22 * ctx.uiScale }); extra.push(FadeIn(S.gmark, { runTime: 0.5 })); }
    if (extra.length) await ctx.play(AnimGroup(extra));
  });

  // ================================================================== slide-explore
  const SLIDE = {
    atA: 'There: with B on A, SB is SA itself, 3 long. Now drag B away from A again, to either side, and watch SB grow.',
    done: 'SB is shortest exactly when B is at A, and grows on either side. The segment that meets ℓ at a right angle is the shortest.',
  };
  const Bnow = () => (S.Bfn ? S.Bfn() : FIG.B0);
  function sbReading(ctx) {
    const lab = reading(ctx, '', FIG.S, Bnow, 1, { t: 0.5 });
    lab.addUpdater((m) => {
      const B = Bnow(), right = B[0] >= FIG.A[0];
      m.setContent(FIG.num(FIG.len(FIG.S, B), 2));
      // outside the triangle (beyond SB, away from SA), so the reading never meets SA's "3"
      const P = FIG.S, L = FIG.len(P, B) || 1, side = right ? 1 : -1, n = [-(B[1] - P[1]) / L * side, (B[0] - P[0]) / L * side];
      const ui = ctx.scene.uiScale || 1;
      m.dx = n[0] * 16 * ui; m.dy = -n[1] * 16 * ui; m.align = n[0] > 0 ? 'left' : 'right';
    });
    return lab;
  }
  beat('slide-explore', {
    learn: 'Drag the white dot B along ℓ, watching the teal length of SB. Bring B onto A, then drag it away from A again.',
    teach: 'Drag the white dot B along line ℓ.',
    ask: 'Slide B along ℓ. When is SB shortest?',
    answer: 'When B is at A: then SB is SA, 3 long. On either side of A, SB is longer (4.39 with B at (4, 0)).',
  }, async (ctx) => {
    ctx.tint([['SA', K.gold]]); // SA is gold from here on, in the figure and in the words
    ctx.say();
    const st = ctx.store, tr = FIG.track(ctx.narrow);
    // the guess goes; SA turns gold, the color of a perpendicular segment, and A white
    await ctx.play(AnimGroup([fadeAll([S.gseg, S.gw.mobs, S.gmark, S.glen], 0.5), recolor(S.SA, K.gold, 0.6), refill(S.Adot, K.white, 0.6)]));
    S.gseg = null; S.gw = null; S.gmark = null; S.glen = null;
    S.SA.set({ width: 2.5 });
    const sl = (S.slider = CH6.slider(ctx.scene, [tr[0], 0], [tr[1], 0], { snap: 0.1, start: FIG.B0, id: 'B', name: 'B', nameSide: -1, label: 'Point B: drag it along line ell' }));
    ctx.scene.remove(...sl.mobs);
    S.Bfn = () => sl.point();
    S.SB = seg(FIG.S, Bnow, { stroke: K.white, width: 2, z: 7 });
    S.SBlen = sbReading(ctx);
    const nearA = (p) => Math.abs(p[0] - FIG.A[0]) < 0.2 + 1e-9;
    const away = (p) => Math.abs(p[0] - FIG.A[0]) >= 2 - 1e-9;
    if (ctx.rebuilding) {
      ctx.scene.add(...sl.mobs, S.SB, S.SBlen);
      sl.set(FIG.B0);
      sl.lock();
      ctx.say(SLIDE.done, 'Shortest at A.');
      return;
    }
    await ctx.play(AnimGroup([Create(S.SB, { runTime: 0.6 }), sl.show()]));
    await ctx.play(Write(S.SBlen, { runTime: 0.4 }));
    sl.on((d) => {
      try {
        if (!st.atA && nearA(d.p)) { st.atA = true; ctx.say(SLIDE.atA, 'Now drag B away from A.'); }
        if (st.atA && !st.done && away(d.p)) { st.done = true; ctx.say(SLIDE.done, 'Shortest at A.'); }
      } catch (e) { /* the beat changed */ }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.done });
    sl.lock();
    await leave(ctx);
  });

  // ================================================================== name-perp
  beat('name-perp', {
    learn: 'Because SA meets ℓ at a right angle, it’s the *perpendicular segment* from S to ℓ. Every other segment, like SB, is longer. But why?',
    teach: 'SA: the perpendicular segment.',
    ask: 'What is segment SA called, and how does it compare with the other segments from S to ℓ?',
    answer: 'The perpendicular segment from S to ℓ: it meets ℓ at a right angle. Every other segment, like SB, is longer.',
  }, async (ctx) => {
    ctx.say();
    const sl = S.slider;
    sl.lock();
    // B becomes a plain point, back at (4, 0)
    S.Bp = sl.point().slice();
    S.Bfn = () => S.Bp;
    S.Bdot = dot(S.Bp.slice(), { z: 14 });
    S.Bdot.addUpdater((m) => { m.p = S.Bp.slice(); });
    S.Blab = tex('B', () => S.Bp, { dy: 20 * ctx.uiScale, size: ctx.narrow ? 17 : 18 });
    ctx.scene.remove(...sl.mobs.filter(live));
    ctx.scene.add(S.Bdot, S.Blab);
    S.slider = null;
    await ctx.play(E.tween(S.Bp, { 0: FIG.B0[0] }, { runTime: Math.min(1.2, 0.3 + Math.abs(S.Bp[0] - FIG.B0[0]) * 0.2) }));
    // the words beside SA, in gold like it: left of SA on a laptop, in two rows on a phone
    const ui = ctx.uiScale, sz = ctx.narrow ? 14 : 15, at = [FIG.A[0], 1.5];
    S.perpWords = (ctx.narrow ? ['perpendicular', 'segment'] : ['perpendicular segment'])
      .map((t, i, a) => Text(t, { at, dx: -44 * ui, dy: (i - (a.length - 1) / 2) * 18 * ui, align: 'right', size: sz, color: K.gold, z: 14 }));
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.A, K.gold), LaggedStart(S.perpWords.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.4 })]));
    await ctx.play(Indicate(S.sqA, { scale: 1.6, runTime: 0.6 }));
  });

  // ================================================================== triangle-sab: what a proof needs
  const fillSAB = () => {
    const m = new PathMob([FIG.S, FIG.A, FIG.B0], { stroke: 'none', width: 0, fill: K.white, fillOpacity: 0.08, z: 3, closed: true });
    m.addUpdater((mm) => { mm.pts = [FIG.S, FIG.A, Bnow()]; });
    return m;
  };
  beat('triangle-sab', {
    learn: 'Sliding tries only some spots, but a reason must cover every B. Look: SA and SB are two sides of one triangle, △SAB.',
    teach: '△SAB: SA and SB are two of its sides.',
    ask: 'Why can’t sliding B prove that SB is always longer than SA? Which triangle has SA and SB as sides?',
    answer: 'Sliding tries only some spots of ℓ; a proof must cover every B. SA and SB are two sides of triangle SAB.',
  }, async (ctx) => {
    ctx.say();
    S.fill = fillSAB();
    // room at the top for two rows of words: the goal, and the angles it comes down to
    await ctx.play(AnimGroup([fadeAll(S.perpWords, 0.4), FadeIn(S.fill, { runTime: 0.8 }), frame(ctx, shoreBox(ctx), wordsIns(ctx, 2), 0.8)]));
    S.perpWords = null;
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.A, K.gold), flashSeg(FIG.S, FIG.B0)]));
    // the goal, at the top until it is proved
    S.row0 = topRow(ctx, `SB > ${tc(K.gold, 'SA')}\\,?`, 0);
    await ctx.play(Write(S.row0, { runTime: 0.7 }));
  });

  // ================================================================== across: the rule that compares two sides
  beat('across', {
    learn: 'Recall the Unequal Angles Theorem: the longer side of a triangle lies across from the larger angle. Which angles lie across from SB and SA?',
    teach: 'Angles across from SB and SA?',
    ask: 'Which rule compares two sides of a triangle, and what does it ask us to compare instead?',
    answer: 'The Unequal Angles Theorem: the longer side lies across from the larger angle. So compare the angles across from SB and SA.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(flashSeg(FIG.S, FIG.B0));
    await ctx.play(flashSeg(FIG.S, FIG.A, K.gold));
    // a pause to think: which corner faces each side?
    await ctx.play(LaggedStart([S.Sdot, S.Adot, S.Bdot].map((m) => Indicate(m, { scale: 1.8, runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(Wait(1));
  });

  // ================================================================== need-angles: the angles it comes down to
  const arcB = (ctx) => AN.arc(ctx.scene, Bnow, FIG.A, FIG.S, { dir: 'short', color: K.peri, rpx: ctx.narrow ? 30 : 36, fill: 0.15, label: '', width: 2.5, z: 12, right: false });
  const tintB = (ctx) => ctx.tint([['∠B', K.peri, 'text'], ['∡B', K.peri, 'text'], ['\\angle B', K.peri, 'tex'], ['\\measuredangle B', K.peri, 'tex']]);
  beat('need-angles', {
    learn: `Across from SB is ∠2, the right angle at A; across from SA is ∠B. So we need ${nb('∡2 > ∡B')} (∡2 means the measure of ∠2).`,
    teach: 'We need ∡2 > ∡B.',
    ask: 'Which angle of triangle SAB lies across from SB, and which across from SA? What must we show?',
    answer: '∠2, the right angle at A, is across from SB; ∠B is across from SA. So we must show ∡2 > ∡B.',
  }, async (ctx) => {
    tintB(ctx); // ∠B is periwinkle from here on, like its arc
    ctx.say();
    // ∠2: the square at A, inside the triangle, across from SB
    const ui = ctx.uiScale, sz = ctx.narrow ? 15 : 16;
    S.n2 = tex('2', FIG.A, { dx: 24 * ui, dy: -24 * ui, size: sz });
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.B0), Indicate(S.sqA, { scale: 1.6, runTime: 0.7 }), Write(S.n2, { runTime: 0.4 })]));
    // ∠B, across from SA
    S.aB = arcB(ctx);
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.A, K.gold), S.aB.show()]));
    S.row1 = topRow(ctx, `${mA(2)} > ${mA('B', K.peri)}\\,?`, 1);
    await ctx.play(Write(S.row1, { runTime: 0.7 }));
  });

  // ================================================================== angle-idea: which rule could do it?
  beat('angle-idea', {
    learn: '∡B changes as B moves, so measuring won’t settle it. Which rule compares an angle *outside* a triangle with the angles inside it?',
    teach: 'A rule for an angle outside?',
    ask: '∡B changes as B moves. Which rule compares an angle outside a triangle with the angles inside it?',
    answer: 'The Exterior Angle Theorem: an exterior angle of a triangle is larger than either remote interior angle.',
  }, async (ctx) => {
    ctx.say();
    // B wanders along ℓ and back: ∠B opens and closes, while ∠2 stays a right angle
    const xs = ctx.narrow ? [2.4, 4.7, FIG.B0[0]] : [2.4, 5.8, FIG.B0[0]];
    for (const x of xs) await ctx.play(E.tween(S.Bp, { 0: x }, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.aB.flash(), Indicate(S.sqA, { scale: 1.5, runTime: 0.6 })]));
    await ctx.play(Wait(1));
  });

  // ================================================================== exterior-name: ∠1, outside the triangle at A
  beat('exterior-name', {
    learn: 'The Exterior Angle Theorem. ℓ runs on past A, making ∠1 beside ∠2: a linear pair. So ∠1 is an *exterior angle* of △SAB.',
    teach: '∠1: an exterior angle of △SAB.',
    ask: 'Why is ∠1 an exterior angle of triangle SAB?',
    answer: 'It forms a linear pair with ∠2, an angle of the triangle: it lies outside the triangle, between side SA and side BA extended past A.',
  }, async (ctx) => {
    ctx.say();
    // side BA, extended past A along ℓ
    const ext = [FIG.A[0] - (ctx.narrow ? 2.4 : 3), 0];
    await ctx.play(flashSeg(FIG.B0, ext));
    S.sq1 = square(ctx, FIG.A, 180, 90);
    const ui = ctx.uiScale, sz = ctx.narrow ? 15 : 16;
    S.n1 = tex('1', FIG.A, { dx: -24 * ui, dy: -24 * ui, size: sz });
    await ctx.play(AnimGroup([Create(S.sq1, { runTime: 0.5 }), Write(S.n1, { runTime: 0.4 })]));
    await ctx.play(Indicate([S.sq1, S.n1], { scale: 1.6, runTime: 0.7 }));
  });

  // ================================================================== remote-b
  beat('remote-b', {
    learn: 'The triangle’s angles at B and at S are not next to ∠1: they are its *remote interior angles*. ∠B, at corner B, is one of them.',
    teach: '∠B: a remote interior angle.',
    ask: 'What are the remote interior angles of the exterior angle ∠1?',
    answer: 'The two angles of triangle SAB not next to ∠1: ∠B and ∠S.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate([S.sq1, S.n1], { scale: 1.4, runTime: 0.6 }), S.aB.flash()]));
    await ctx.play(Indicate(S.Sdot, { scale: 1.8, runTime: 0.6 }));
  });

  // ================================================================== exterior-b
  const EXT_SAY = {
    gt: `${nb('∡1 > ∡B')}, by the Exterior Angle Theorem. And ${nb('∡2 = ∡1')}, since any two right angles are equal. So ${nb('∡2 > ∡B')} too.`,
    eq: `The Exterior Angle Theorem says the exterior angle ∠1 is larger than the remote interior angle ∠B. And ${nb('∡2 = ∡1')}, so ${nb('∡2 > ∡B')}.`,
    lt: `It’s the other way: by the Exterior Angle Theorem, ${nb('∡1 > ∡B')}. Right angles are all equal, so ${nb('∡2 = ∡1 > ∡B')} too.`,
  };
  beat('exterior-b', {
    learn: '∠1 and ∠2 are both right angles. How does ∡1 compare with ∡B? Tap ∡1 is larger, Equal or ∡B is larger below.',
    teach: 'Tap ∡1 is larger, Equal or ∡B is larger.',
    ask: 'How does ∡1, the exterior angle at A, compare with ∡B?',
    answer: '∡1 > ∡B by the Exterior Angle Theorem (an exterior angle is larger than either remote interior angle). Since ∡2 = ∡1 (right angles are equal), ∡2 > ∡B.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'gt', text: '∡1 is larger' }, { id: 'eq', text: 'Equal' }, { id: 'lt', text: '∡B is larger' }]));
    await ctx.play(frame(ctx, shoreBox(ctx), merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'gt' });
    ctx.say(EXT_SAY[g] || EXT_SAY.gt, '∡1 > ∡B, and ∡2 = ∡1.');
    await ctx.play(w.reveal('gt'));
    await ctx.play(AnimGroup([Indicate([S.sq1, S.n1], { scale: 1.6, runTime: 0.7 }), S.aB.flash()]));
    // what the theorem gives, in the second row's place: ∡1 > ∡B
    const old = S.row1;
    S.row1 = topRow(ctx, `${mA(1)} > ${mA('B', K.peri)}`, 1, old.left);
    await ctx.play(AnimGroup([fadeAll([old], 0.4), Write(S.row1, { runTime: 0.6 })]));
    // the two right angles are equal, written under A; then ∡2 takes ∡1's place
    S.eqA = tex(`${mA(2)} = ${mA(1)}`, FIG.A, { dy: 52 * ctx.uiScale, size: ctx.narrow ? 16 : 17 });
    await ctx.play(AnimGroup([Indicate([S.sq1, S.n1, S.sqA, S.n2], { scale: 1.5, runTime: 0.6 }), Write(S.eqA, { runTime: 0.6 })]));
    S.row1 = await rewriteRow(ctx, S.row1, `${mA(2)} > ${mA('B', K.peri)}`, 1, { extra: [S.eqA], key: [['\\measuredangle 1', null]] });
    await ctx.play(Indicate(S.row1, { scale: 1.15, runTime: 0.6 }));
  });

  // ================================================================== longer-side
  const LONG_SAY = {
    sb: 'SB. In a triangle, the longer side lies across from the larger angle. ∠2 is the larger angle, so SB > SA.',
    sa: 'The longer side of a triangle lies across from the larger angle. ∠2 is larger than ∠B, so SB, across from ∠2, is longer: SB > SA.',
  };
  beat('longer-side', {
    learn: `In △SAB, ${nb('∡2 > ∡B')}. Side SB lies across from ∠2, and side SA across from ∠B. Which side is longer? Tap SB or SA below.`,
    teach: 'Tap side SB or side SA below.',
    ask: 'In triangle SAB, ∡2 > ∡B. Which side is longer, SB (across from ∠2) or SA (across from ∠B)?',
    answer: 'SB: in a triangle the longer side lies across from the larger angle, so SB > SA.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, [{ id: 'sb', text: 'Side SB' }, { id: 'sa', text: 'Side SA' }]));
    await ctx.play(frame(ctx, shoreBox(ctx), merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.6));
    // each side with the angle across from it
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.B0), Indicate([S.sqA, S.n2], { scale: 1.6, runTime: 0.8 })]));
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.A, K.gold), S.aB.flash()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sb' });
    ctx.say(LONG_SAY[g] || LONG_SAY.sb, 'SB > SA.');
    await ctx.play(w.reveal('sb'));
    // the goal is reached: its question mark goes
    S.row0 = await rewriteRow(ctx, S.row0, `SB > ${tc(K.gold, 'SA')}`, 0);
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.B0), Indicate(S.SBlen, { scale: 1.4, runTime: 0.6 }), Indicate(S.SAlen, { scale: 1.4, runTime: 0.6 })]));
  });

  // ================================================================== shortest: the theorem
  const SHORT_THM = { name: 'Shortest Segment Theorem', text: 'The perpendicular segment from a point to a line is the shortest segment joining them.' };
  beat('shortest', {
    learn: 'B could be any point of ℓ but A; on A’s left the picture just flips. The same steps give SB > SA every time.',
    teach: 'Any B: SB > SA.',
    ask: 'Why is every slanted segment from S to ℓ longer than SA?',
    answer: 'B could be any point of ℓ other than A, and the same argument gives SB > SA each time.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, shoreBox(ctx), wordsIns(ctx, 2), 0.6)]));
    S.opts = null;
    // B slides to other spots of ℓ; the triangle and SB's reading follow, and "SB > SA" holds each time
    const spots = ctx.narrow ? [2.4, 4.2, 1.9, FIG.B0[0]] : [6, 2.2, 5.2, FIG.B0[0]];
    for (const x of spots) {
      await ctx.play(E.tween(S.Bp, { 0: x }, { runTime: 0.8 }));
      await ctx.play(Indicate(S.row0, { scale: 1.2, runTime: 0.4 }));
    }
  });

  // ================================================================== shortest-thm
  beat('shortest-thm', {
    learn: 'This is the Shortest Segment Theorem: the perpendicular segment from a point to a line is the shortest segment joining them.',
    teach: 'The Shortest Segment Theorem.',
    ask: 'State the Shortest Segment Theorem.',
    answer: 'The perpendicular segment from a point to a line is the shortest segment joining them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.row0, S.row1, S.eqA], 0.4));
    S.row0 = null; S.row1 = null; S.eqA = null;
    const card = (S.card = CH6.card(ctx, SHORT_THM));
    await ctx.play(AnimGroup([frame(ctx, shoreBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([card.flash(), flashSeg(FIG.S, FIG.A, K.gold)]));
  });

  // ================================================================== proof-table
  const PROOF = [
    { id: 'g', s: `${tc(K.gold, 'SA')} \\perp \\ell`, r: 'Given' },
    { id: 'r', s: '\\angle 1 \\text{ and } \\angle 2 \\text{ are right angles}', r: 'Perpendicular lines form right angles' },
    { id: 'e', s: '\\measuredangle 1 = \\measuredangle 2', r: 'Any two right angles are equal' },
    { id: 'x', s: `${mA(1)} > ${mA('B', K.peri)}`, r: 'The Exterior Angle Theorem' },
    { id: 's', s: `${mA(2)} > ${mA('B', K.peri)}`, r: 'Substitution' },
    { id: 'l', s: `SB > ${tc(K.gold, 'SA')}`, r: 'The longer side is across from the larger angle' },
  ];
  beat('proof-table', {
    learn: 'Here is the same argument as a two-column proof: each statement, with the reason it is true beside it.',
    teach: 'The proof in two columns.',
    ask: 'What are the steps of the proof that SB > SA, and the reason for each?',
    answer: 'SA ⊥ ℓ (given); ∠1 and ∠2 are right angles (perpendicular lines form right angles); ∡1 = ∡2 (right angles are equal); ∡1 > ∡B (Exterior Angle Theorem); ∡2 > ∡B (substitution); SB > SA (the longer side is across from the larger angle).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const p = (S.proof = W.proof(ctx.scene, PROOF, ctx.narrow ? { place: 'top', size: 14 } : { place: 'left', size: 16 }));
    // the triangle alone, beside the table (above it on a phone, where the table sits on top); ℓ is cut down to the
    // triangle's stretch so it never runs under the table
    const tb = FIG.triBox;
    S.ellShort = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [tb[0] - 0.2, tb[1], tb[2], tb[3]], name: '\\ell', nameAt: ctx.narrow ? 0.5 : 'end', nameSide: ctx.narrow ? -1 : 1, z: 5 });
    await ctx.play(AnimGroup([frame(ctx, tb, p.inset(), 0.9), S.ell.hide(), S.ellShort.show({ runTime: 0.9 })]));
    await ctx.play(p.show({ from: 'g', upTo: 'l' }));
  });

  // ================================================================== definition-point
  const DEF_POINT = { name: 'Distance from a point to a line', text: 'The length of the perpendicular segment from the point to the line.' };
  beat('definition-point', {
    learn: 'So we define: the *distance from a point to a line* is the length of the perpendicular segment from the point to the line.',
    teach: 'Distance from a point to a line.',
    ask: 'What is the distance from a point to a line?',
    answer: 'The length of the perpendicular segment from the point to the line. For S and ℓ it is SA = 3.',
  }, async (ctx) => {
    ctx.say();
    // B, its segment and the triangle go; S, ℓ and the gold SA stay
    await ctx.play(AnimGroup([S.proof.hide(), fadeAll([S.Bdot, S.Blab, S.SB, S.SBlen, S.fill, S.sq1, S.n1, S.n2], 0.5), S.aB.hide()]));
    S.proof = null;
    const card = (S.card = CH6.card(ctx, DEF_POINT));
    await ctx.play(AnimGroup([frame(ctx, shoreBox(ctx), { top: card.inset().top }, 0.8), card.show(), S.ellShort.hide(), S.ell.show({ runTime: 0.8 })]));
    S.ellShort = null;
    await ctx.play(AnimGroup([flashSeg(FIG.S, FIG.A, K.gold), Indicate(S.SAlen, { scale: 1.6, runTime: 0.7 })]));
  });

  // ================================================================== confess: the surfer's island
  const IS = FIG.ISLAND;
  beat('confess', {
    learn: 'I have to confess: in our first lesson I never proved that a path straight across to a beach is shortest. The Shortest Segment Theorem does.',
    teach: 'The surfer’s paths, finally proved.',
    ask: 'What did the opening lesson claim about the surfer’s paths, and what proves it now?',
    answer: 'That a path straight across to a beach (meeting it at a right angle) is the shortest. It was never proved there; the Shortest Segment Theorem proves it.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    // SA and ∠B are gone: their colors leave the words too
    ctx.tint([['SA', null], ['∠B', null], ['∡B', null], ['\\angle B', null], ['\\measuredangle B', null]]);
    ctx.say();
    frameNow(ctx, IS.box);
    S.island = new PathMob([IS.A, IS.B, IS.C], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    await ctx.play(Create(S.island, { runTime: 1.2 }));
    const house = new E.Glyph(GLYPH.house, { at: IS.D, size: ctx.narrow ? 24 : 30, dy: -16 * ctx.uiScale, style: { stroke: K.white, width: 2 }, z: 15 });
    const hd = dot(IS.D, { z: 16 });
    await ctx.play(AnimGroup([Create(house, { runTime: 0.8 }), FadeIn(hd, { runTime: 0.4 })]));
    // the three straight paths, each square to its beach, with their lengths
    const sides = ['CA', 'AB', 'BC'];
    const paths = sides.map((s) => seg(IS.D, IS.feet[s], { stroke: K.gold, width: 2.5, z: 8 }));
    const sqs = sides.map((s) => {
      const [p, q] = IS.sides[s], f = IS.feet[s], h = FIG.heading(p, q), toD = FIG.heading(f, IS.D);
      // the square sits on the side of the path toward the side's far end, so it doesn't sit on the house
      return square(ctx, f, h, toD);
    });
    // each length sits just outside its beach, where its path lands, clear of the house and the squares
    const labs = sides.map((s) => {
      const f = IS.feet[s], L = FIG.len(IS.D, f), u = [(f[0] - IS.D[0]) / L, (f[1] - IS.D[1]) / L];
      const lab = tex(`${FIG.num(IS.km[s], 1)}\\text{ km}`, f, { size: ctx.narrow ? 14 : 16, color: K.teal });
      lab.addUpdater((m, sc) => {
        const k = 14 * (sc.uiScale || 1);
        m.dx = u[0] * k; m.dy = -u[1] * k - (Math.abs(u[0]) < 0.3 ? Math.sign(u[1]) * 7 * (sc.uiScale || 1) : 0);
        m.align = Math.abs(u[0]) < 0.3 ? 'center' : u[0] > 0 ? 'left' : 'right';
      });
      return lab;
    });
    await ctx.play(LaggedStart(sides.map((s, i) => new Succession([Create(paths[i], { runTime: 0.6 }), AnimGroup([Create(sqs[i], { runTime: 0.3 }), Write(labs[i], { runTime: 0.4 })])])), { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(sqs.map((m) => Indicate(m, { scale: 1.6, runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // ================================================================== cor-figure
  const CO = FIG.COR;
  const corName = (ctx) => ({
    C: name(ctx, 'C', CO.C, -14, -4), O: name(ctx, 'O', CO.O, -14, 12), R: name(ctx, 'R', CO.R, 14, 12), N: name(ctx, 'N', CO.N, 14, -12),
  });
  beat('cor-figure', {
    learn: `Triangle COR has a right angle at O: ${nb('CO ⊥ OR')}. Segment ON runs from O to side CR and meets it at a right angle, at N.`,
    teach: 'Triangle COR with ON ⊥ CR.',
    ask: 'What is drawn in triangle COR?',
    answer: 'A right angle at O (CO ⊥ OR), and segment ON from O to CR, perpendicular to CR at N.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, CO.box);
    S.sCO = seg(CO.C, CO.O); S.sOR = seg(CO.O, CO.R); S.sRC = seg(CO.R, CO.C);
    S.cn = corName(ctx);
    await ctx.play(LaggedStart([S.sCO, S.sOR, S.sRC].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(['C', 'O', 'R'].map((k) => Write(S.cn[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.sqO = square(ctx, CO.O, 0, 90);
    await ctx.play(Create(S.sqO, { runTime: 0.4 }));
    S.sON = seg(CO.O, CO.N);
    S.sqN = square(ctx, CO.N, FIG.heading(CO.N, CO.R), FIG.heading(CO.N, CO.O));
    S.Ndot = dot(CO.N, { r: 3.5 });
    await ctx.play(Create(S.sON, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(S.sqN, { runTime: 0.4 }), FadeIn(S.Ndot, { runTime: 0.3 }), Write(S.cn.N, { runTime: 0.4 })]));
  });

  // ================================================================== cor-on: the distance from O to CR
  beat('cor-on', {
    learn: 'So the distance from O to line CR is ON, 2.4: it meets CR at a right angle. OC and OR reach CR too, but they slant, so they’re longer.',
    teach: 'From O to line CR: ON.',
    ask: 'Which segment measures the distance from O to line CR, and why not OC or OR?',
    answer: 'ON, the perpendicular segment from O to CR (2.4 long here). OC and OR slant to CR, so by the Shortest Segment Theorem they are longer.',
  }, async (ctx) => {
    ctx.tint([['ON', K.gold], ['2.4', K.teal, 'text']]); // the perpendicular segments are gold here too, their lengths teal
    ctx.say();
    await ctx.play(AnimGroup([recolor(S.sON, K.gold, 0.6), flashSeg(CO.O, CO.N, K.gold)]));
    S.sON.set({ width: 2.5 });
    S.ONlen = reading(ctx, FIG.num(CO.ON, 1), CO.O, CO.N, -1, { t: 0.5 });
    await ctx.play(AnimGroup([Write(S.ONlen, { runTime: 0.5 }), Indicate(S.sqN, { scale: 1.6, runTime: 0.6 })]));
    // the two slanted segments from O to line CR
    await ctx.play(LaggedStart([flashSeg(CO.O, CO.C), flashSeg(CO.O, CO.R)], { lagRatio: 0.5 }));
  });

  // ================================================================== cor-others
  beat('cor-others', {
    learn: 'The same rule works at C and R: from C to line OR the distance is CO, and from R to line OC it is RO. Each meets its line at a right angle.',
    teach: 'From C: CO. From R: RO.',
    ask: 'Which segment gives the distance from C to line OR, and from R to line OC?',
    answer: 'CO and RO: each is perpendicular to the other line, at O.',
  }, async (ctx) => {
    ctx.tint([['ON', null], ['2.4', null], ['CO', K.gold], ['RO', K.gold]]);
    ctx.say();
    await ctx.play(AnimGroup([recolor(S.sCO, K.gold, 0.6), flashSeg(CO.C, CO.O, K.gold)]));
    await ctx.play(AnimGroup([recolor(S.sOR, K.gold, 0.6), flashSeg(CO.R, CO.O, K.gold)]));
    S.sCO.set({ width: 2.5 }); S.sOR.set({ width: 2.5 });
    await ctx.play(Indicate(S.sqO, { scale: 1.8, runTime: 0.7 }));
  });

  // ================================================================== two-lines
  const parBox = (ctx) => FIG.parBox(ctx.narrow);
  function parLines(ctx) {
    const box = inner(parBox(ctx), 0.1);
    // on a phone the lines' left ends are crowded by A and B, so the names sit midway, outside the strip
    const nAt = ctx.narrow ? 0.5 : 'start';
    S.l1 = CH6.line(ctx.scene, [-1, FIG.GAP], [1, FIG.GAP], { box, name: '\\ell_1', nameAt: nAt, nameSide: 1, z: 5 });
    S.l2 = CH6.line(ctx.scene, [-1, 0], [1, 0], { box, name: '\\ell_2', nameAt: nAt, nameSide: -1, z: 5 });
    const x = box[0] + (ctx.narrow ? 1.1 : 1.6);
    S.pm = [CH6.parallelMarks(ctx.scene, [x - 0.1, FIG.GAP], [x + 0.1, FIG.GAP], 1), CH6.parallelMarks(ctx.scene, [x - 0.1, 0], [x + 0.1, 0], 1)];
  }
  // a gold perpendicular segment from ℓ₁ down to ℓ₂ at x (a number or a function), with a square at each end
  function perpAt(ctx, x) {
    const X = () => pt(x);
    const top = () => [X(), FIG.GAP], bot = () => [X(), 0];
    const s = seg(top, bot, { stroke: K.gold, width: 2.5, z: 8 });
    const q1 = square(ctx, top, 0, 270), q2 = square(ctx, bot, 0, 90);
    return { seg: s, sq: [q1, q2], top, bot, mobs: [s, q1, q2] };
  }
  beat('two-lines', {
    learn: 'Now two parallel lines, ℓ₁ and ℓ₂. The gold segment joins them and is perpendicular to both. Is every such segment the same length?',
    teach: 'A segment ⊥ both parallel lines.',
    ask: 'A segment joins two parallel lines and is perpendicular to both. Is every such segment the same length?',
    answer: 'Yes, as the next steps show: the Equal Perpendiculars Theorem.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, parBox(ctx));
    parLines(ctx);
    await ctx.play(LaggedStart([S.l1.show(), S.l2.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.pm.map((m) => m.show())));
    S.gap = perpAt(ctx, FIG.SLIDE_START);
    await ctx.play(Create(S.gap.seg, { runTime: 0.7 }));
    await ctx.play(AnimGroup(S.gap.sq.map((m) => Create(m, { runTime: 0.4 }))));
  });

  // ================================================================== slide-gap
  const GAP_DONE = 'Wherever it goes, it measures 2.5. The two parallel lines stay the same distance apart all along.';
  beat('slide-gap', {
    learn: 'Drag the white dot along ℓ₁ to slide the gold segment. It stays perpendicular to both lines. Watch its teal length as it goes.',
    teach: 'Drag the white dot along line ℓ₁.',
    ask: 'Slide the perpendicular segment along the parallel lines. Does its length change?',
    answer: 'No: it measures 2.5 wherever it is.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, rg = FIG.slideRange(ctx.narrow);
    const sl = (S.slider = CH6.slider(ctx.scene, [rg[0], FIG.GAP], [rg[1], FIG.GAP], { snap: 0.1, start: [FIG.SLIDE_START, FIG.GAP], id: 'gap', name: '', label: 'The top end of the gold segment: drag it along line ell one' }));
    ctx.scene.remove(...sl.mobs);
    // the gold segment now follows the dot
    ctx.scene.remove(...S.gap.mobs.filter(live));
    S.gap = perpAt(ctx, () => sl.point()[0]);
    ctx.scene.add(...S.gap.mobs);
    S.gapLen = reading(ctx, '', S.gap.top, S.gap.bot, 1, { t: 0.5, px: 18 });
    S.gapLen.addUpdater((m) => m.setContent(FIG.num(FIG.len(S.gap.top(), S.gap.bot()), 2)));
    ctx.tint([['2.5', K.teal, 'text']]); // the teal length, in the words too
    const doneSay = () => ctx.say(GAP_DONE, 'Always 2.5.');
    if (ctx.rebuilding) {
      ctx.scene.add(...sl.mobs, S.gapLen);
      sl.set([FIG.SLIDE_START + 4.2, FIG.GAP]);
      sl.lock();
      doneSay();
      return;
    }
    await ctx.play(AnimGroup([sl.show(), Write(S.gapLen, { runTime: 0.5 })]));
    let last = sl.point()[0];
    st.moved = 0;
    sl.on((d) => {
      st.moved += Math.abs(d.p[0] - last); last = d.p[0];
      if (!st.done && st.moved >= 3 - 1e-9) { st.done = true; try { doneSay(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.done });
    sl.lock();
    await leave(ctx);
  });

  // ================================================================== why-gap: what a proof needs
  const PA = FIG.PAR;
  const parNames = (ctx) => ({ A: name(ctx, 'A', PA.A, -14, -14), B: name(ctx, 'B', PA.B, -14, 16), C: name(ctx, 'C', PA.C, 14, -14), D: name(ctx, 'D', PA.D, 14, 16) });
  beat('why-gap', {
    learn: 'Why always 2.5? Take two of these segments, AB and CD. Sliding checks only some places; a reason must show AB = CD wherever they are.',
    teach: 'Two of them: AB and CD.',
    ask: 'Why doesn’t sliding the segment prove that every perpendicular segment has the same length?',
    answer: 'Sliding checks only some places. A proof must show that any two of them, AB and CD, are equal.',
  }, async (ctx) => {
    ctx.tint([['2.5', null], ['AB', K.gold], ['CD', K.gold], ['DC', K.gold]]); // the two gold segments, in the words too
    ctx.say();
    if (S.slider) { S.slider.lock(); }
    await ctx.play(AnimGroup([fadeAll([S.slider && S.slider.mobs, S.gap.mobs, S.gapLen], 0.5), frame(ctx, parBox(ctx), wordsIns(ctx, 2), 0.6)]));
    S.slider = null; S.gapLen = null;
    S.AB = perpAt(ctx, PA.A[0]); S.CD = perpAt(ctx, PA.C[0]);
    S.pdots = [PA.A, PA.B, PA.C, PA.D].map((p) => dot(p, { r: 4 }));
    S.pn = parNames(ctx);
    await ctx.play(LaggedStart([S.AB, S.CD].map((P) => AnimGroup([Create(P.seg, { runTime: 0.6 }), ...P.sq.map((m) => Create(m, { runTime: 0.4 }))])), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(S.pdots, { runTime: 0.4 }), LaggedStart(['A', 'B', 'C', 'D'].map((k) => Write(S.pn[k], { runTime: 0.4 })), { lagRatio: 0.3 })]));
    // the goal, at the top until it is proved
    S.row0 = topRow(ctx, `${tc(K.gold, 'AB')} = ${tc(K.gold, 'CD')}\\,?`, 0);
    await ctx.play(Write(S.row0, { runTime: 0.7 }));
  });

  // ================================================================== gap-idea: how to get triangles
  beat('gap-idea', {
    learn: 'Congruent triangles have equal matching sides. But ABDC has four sides: what one segment would cut it into two triangles?',
    teach: 'One segment for two triangles?',
    ask: 'Which one segment would split the four-sided shape ABDC into two triangles, one with side AB and the other with side CD?',
    answer: 'A diagonal, such as AD: it splits ABDC into triangles ABD and DCA.',
  }, async (ctx) => {
    ctx.say();
    // the four-sided shape ABDC, shaded faintly; its corners pulse; then a pause to think
    S.quad = new PathMob([PA.A, PA.B, PA.D, PA.C], { stroke: 'none', width: 0, fill: K.white, fillOpacity: 0.1, z: 3, closed: true });
    await ctx.play(FadeIn(S.quad, { runTime: 0.7 }));
    await ctx.play(LaggedStart(S.pdots.map((m) => Indicate(m, { scale: 1.8, runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(Wait(1));
  });

  // ================================================================== diagonal: AD makes the two triangles
  beat('diagonal', {
    learn: 'A *diagonal*, a segment joining two corners not next to each other: AD. It splits ABDC into △ABD and △DCA, which share side AD.',
    teach: 'Diagonal AD: two triangles.',
    ask: 'How does the diagonal AD split the shape ABDC?',
    answer: 'Into two triangles, △ABD and △DCA, which share the side AD.',
  }, async (ctx) => {
    ctx.tint([['AD', K.lav]]); // the diagonal is lavender, in the words too
    ctx.say();
    S.AD = seg(PA.A, PA.D, { stroke: K.lav, width: 2.5, z: 9 });
    await ctx.play(AnimGroup([Create(S.AD, { runTime: 0.8 }), fadeAll([S.quad], 0.6)]));
    S.quad = null;
    S.t1 = new PathMob([PA.A, PA.B, PA.D], { stroke: 'none', width: 0, fill: K.white, fillOpacity: 0.14, z: 3, closed: true });
    S.t2 = new PathMob([PA.D, PA.C, PA.A], { stroke: 'none', width: 0, fill: K.white, fillOpacity: 0.14, z: 3, closed: true });
    await ctx.play(FadeIn(S.t1, { runTime: 0.6 }));
    await ctx.play(AnimGroup([E.Transform(S.t1, { opacity: 0.45 }, { runTime: 0.5 }), FadeIn(S.t2, { runTime: 0.6 })]));
    await ctx.play(E.Transform(S.t2, { opacity: 0.45 }, { runTime: 0.5 }));
  });

  // ================================================================== ab-cd-parallel
  beat('ab-cd-parallel', {
    learn: `AB and CD are both perpendicular to ℓ₂. By the Two Perpendiculars Test, that makes them parallel: ${nb('AB ∥ CD')}.`,
    teach: 'Two Perpendiculars Test: AB ∥ CD.',
    ask: 'Why is AB parallel to CD?',
    answer: 'Both are perpendicular to ℓ₂, and in a plane two lines perpendicular to a third line are parallel (the Two Perpendiculars Test).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate(S.AB.sq[1], { scale: 1.8, runTime: 0.6 }), Indicate(S.CD.sq[1], { scale: 1.8, runTime: 0.6 })]));
    const y = FIG.GAP * 0.62;
    S.pm2 = [CH6.parallelMarks(ctx.scene, [PA.A[0], y + 0.1], [PA.A[0], y - 0.1], 2), CH6.parallelMarks(ctx.scene, [PA.C[0], y + 0.1], [PA.C[0], y - 0.1], 2)];
    await ctx.play(AnimGroup(S.pm2.map((m) => m.show())));
    await ctx.play(AnimGroup([flashSeg(PA.A, PA.B, K.gold), flashSeg(PA.C, PA.D, K.gold)]));
  });

  // ================================================================== alt-pairs
  const hAD = FIG.heading(PA.A, PA.D);   // about -29.1
  function altArcs(ctx) {
    const r = ctx.narrow ? 24 : 30, o = { dir: 'ccw', color: K.pink, label: '', width: 2.5, z: 12, right: false, fill: 0.12 };
    const at = (V, h0, h1, rp) => AN.arc(ctx.scene, V, polar(V, 1, h0), polar(V, 1, h1), Object.assign({}, o, { rpx: rp }));
    // one arc: ∠BAD at A and ∠CDA at D (AB ∥ CD); two arcs: ∠DAC at A and ∠ADB at D (ℓ₁ ∥ ℓ₂)
    const one = [at(PA.A, -90, hAD, r), at(PA.D, 90, hAD + 180, r)];
    const two = [at(PA.A, hAD, 0, r + 8), at(PA.A, hAD, 0, r + 14), at(PA.D, hAD + 180, 180, r + 8), at(PA.D, hAD + 180, 180, r + 14)];
    for (const a of two) a.set({ fill: 0 });
    return { one, two };
  }
  beat('alt-pairs', {
    learn: `AD cuts across ${nb('AB ∥ CD')}. By the Alternate Interior Angles Property, alternate interior angles are equal: the one-arc angles match.`,
    teach: 'One-arc angles match: AB ∥ CD.',
    ask: 'AD cuts across the parallels AB and CD. Which angles at its ends are equal, and why?',
    answer: '∠BAD = ∠CDA, the one-arc angles: they are alternate interior angles of the parallels AB and CD (the Alternate Interior Angles Property).',
  }, async (ctx) => {
    ctx.say();
    S.alt = altArcs(ctx);
    // AD flashes with the arrow marks of the parallels it cuts, AB and CD
    await ctx.play(AnimGroup([flashSeg(PA.A, PA.D, K.lav), Indicate(S.pm2.flatMap((m) => m.mobs), { scale: 1.6, runTime: 0.7 })]));
    await ctx.play(LaggedStart(S.alt.one.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.alt.one.map((a) => a.flash())));
  });

  // ================================================================== alt-lines
  beat('alt-lines', {
    learn: `AD also cuts across ${nb('ℓ₁ ∥ ℓ₂')}. By the same property, the two-arc angles match too.`,
    teach: 'Two-arc angles match: ℓ₁ ∥ ℓ₂.',
    ask: 'AD also cuts across the parallels ℓ₁ and ℓ₂. Which angles at its ends are equal, and why?',
    answer: '∠DAC = ∠ADB, the two-arc angles: they are alternate interior angles of the parallels ℓ₁ and ℓ₂ (the Alternate Interior Angles Property).',
  }, async (ctx) => {
    ctx.say();
    // AD flashes with the arrow marks of the parallels it cuts, ℓ₁ and ℓ₂
    await ctx.play(AnimGroup([flashSeg(PA.A, PA.D, K.lav), Indicate(S.pm.flatMap((m) => m.mobs), { scale: 1.6, runTime: 0.7 })]));
    await ctx.play(LaggedStart(S.alt.two.map((a) => a.show()), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.alt.two.map((a) => a.flash())));
  });

  // ================================================================== asa
  const ASA_SAY = {
    asa: `ASA: two angles and the side between them, AD, which both triangles share. So ${nb('△ABD ≅ △DCA')} (≅ means congruent).`,
    sas: 'SAS needs two pairs of equal sides; we know only one, AD. Two angles and the side between them make it ASA.',
    sss: 'SSS needs three pairs of equal sides; we know just one, AD. Two angles and the side between them make it ASA.',
  };
  beat('asa', {
    learn: '△ABD and △DCA share side AD and two pairs of equal angles. Why are they *congruent*, the same size and shape? Tap SAS, ASA or SSS.',
    teach: 'Tap SAS, ASA or SSS below.',
    ask: 'Triangles ABD and DCA share side AD and have two pairs of equal angles. Why are they congruent?',
    answer: 'ASA: two angles and the included side AD (shared) match, so △ABD ≅ △DCA.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'SAS (side, angle, side)' }, { id: 'asa', text: 'ASA (angle, side, angle)' }, { id: 'sss', text: 'SSS (three sides)' }]));
    await ctx.play(frame(ctx, parBox(ctx), merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'asa' });
    ctx.say(ASA_SAY[g] || ASA_SAY.asa, 'ASA: △ABD ≅ △DCA.');
    await ctx.play(w.reveal('asa'));
    await ctx.play(AnimGroup([S.alt.one[0].flash(), ...S.alt.two.slice(0, 2).map((a) => a.flash())]));
    await ctx.play(flashSeg(PA.A, PA.D, K.lav));
    await ctx.play(AnimGroup([S.alt.one[1].flash(), ...S.alt.two.slice(2).map((a) => a.flash())]));
    S.row1 = topRow(ctx, '\\triangle ABD \\cong \\triangle DCA', 1);
    await ctx.play(Write(S.row1, { runTime: 0.8 }));
  });

  // ================================================================== equal-perps
  const EQ_THM = { name: 'Equal Perpendiculars Theorem', text: 'If two lines are parallel, every perpendicular segment joining one line to the other has the same length.' };
  beat('equal-sides', {
    learn: `${nb('△ABD ≅ △DCA')} pairs A with D and B with C, so side AB matches side DC. Matching sides are equal: AB = CD.`,
    teach: 'Matching sides: AB = CD.',
    ask: 'Why is AB = CD?',
    answer: 'The congruence △ABD ≅ △DCA pairs A with D and B with C, so AB and DC are matching sides, and matching sides of congruent triangles are equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, parBox(ctx), wordsIns(ctx, 2), 0.6)]));
    S.opts = null;
    await ctx.play(AnimGroup([flashSeg(PA.A, PA.B, K.gold), flashSeg(PA.C, PA.D, K.gold)]));
    // the goal is reached: its question mark goes
    S.row0 = await rewriteRow(ctx, S.row0, `${tc(K.gold, 'AB')} = ${tc(K.gold, 'CD')}`, 0);
    await ctx.play(Indicate(S.row0, { scale: 1.15, runTime: 0.6 }));
  });

  // ================================================================== equal-perps
  beat('equal-perps', {
    learn: 'Equal Perpendiculars Theorem: if two lines are parallel, every perpendicular segment joining one line to the other has the same length.',
    teach: 'Equal Perpendiculars Theorem.',
    ask: 'State the Equal Perpendiculars Theorem.',
    answer: 'If two lines are parallel, every perpendicular segment joining one line to the other has the same length.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.row0, S.row1, S.t1, S.t2], 0.5), ...[...S.alt.one, ...S.alt.two].map((a) => a.hide())]));
    S.row0 = null; S.row1 = null;
    const card = (S.card = CH6.card(ctx, EQ_THM));
    await ctx.play(AnimGroup([frame(ctx, parBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== definition-lines
  const DEF_LINES = { name: 'Distance between two parallel lines', text: 'The length of any perpendicular segment joining them.' };
  beat('definition-lines', {
    learn: 'By the theorem, the *distance between two parallel lines* is the length of any perpendicular segment joining them.',
    teach: 'Distance between parallel lines.',
    ask: 'What is the distance between two parallel lines?',
    answer: 'The length of any perpendicular segment joining them; by the Equal Perpendiculars Theorem they all give the same length (here 2.5).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    const card = (S.card = CH6.card(ctx, DEF_LINES));
    await ctx.play(AnimGroup([frame(ctx, parBox(ctx), { top: card.inset().top }, 0.6), card.show()]));
    S.ABlen = reading(ctx, '2.5', PA.A, PA.B, 1, { px: 18 });
    S.CDlen = reading(ctx, '2.5', PA.C, PA.D, -1, { px: 18 });
    await ctx.play(AnimGroup([Write(S.ABlen, { runTime: 0.5 }), Write(S.CDlen, { runTime: 0.5 })]));
  });

  // ================================================================== m and n
  const mnBox = (ctx) => FIG.mnBox(ctx.narrow);
  function cmScale(ctx, x) {
    const sz = ctx.narrow ? 12 : 13, ui = ctx.uiScale;
    const bar = new PathMob([[x, FIG.MN.n], [x, FIG.MN.m]], { stroke: K.muted, width: 1.5, z: 4, cap: 'butt' });
    const ticks = [];
    for (let y = FIG.MN.n; y <= FIG.MN.m + 1e-9; y += 1) ticks.push(new PathMob([[x, y], [x, y]], { stroke: K.muted, width: 1.5, z: 4 }));
    ticks.forEach((m, i) => m.addUpdater((mm, sc) => { const y = FIG.MN.n + i, k = 8 * (sc.uiScale || 1) / sc.cam.s; mm.pts = [[x, y], [x + k, y]]; }));
    // each number is the distance from ℓ, so the scale does not read off m-to-n for the student
    const nums = ticks.map((_, i) => Text(String(Math.abs(FIG.MN.n + i)), { at: [x, FIG.MN.n + i], dx: 14 * ui, align: 'left', size: sz, color: K.muted, z: 4 }));
    const unit = Text('cm', { at: [x, FIG.MN.m], dy: -16 * ui, size: sz, color: K.muted, z: 4 });
    return { mobs: [bar, ...ticks, ...nums, unit], show: () => new Succession([Create(bar, { runTime: 0.5 }), LaggedStart([...ticks.map((m) => FadeIn(m, { runTime: 0.2 })), ...nums.map((m) => FadeIn(m, { runTime: 0.2 })), FadeIn(unit, { runTime: 0.3 })], { lagRatio: 0.1 })]) };
  }
  function vperp(ctx, x, y0, y1) {
    const s = seg([x, y0], [x, y1], { stroke: K.gold, width: 2.5, z: 8 });
    const q0 = square(ctx, [x, y0], 0, y1 > y0 ? 90 : 270), q1 = square(ctx, [x, y1], 0, y1 > y0 ? 270 : 90);
    return { seg: s, sq: [q0, q1], mobs: [s, q0, q1], show: () => new Succession([Create(s, { runTime: 0.6 }), AnimGroup([Create(q0, { runTime: 0.3 }), Create(q1, { runTime: 0.3 })])]) };
  }
  beat('mn-setup', {
    learn: 'Here is line ℓ, with line m parallel to it 2 cm above, and line n parallel to it 3 cm below. The gray scale is in centimeters.',
    teach: 'm: 2 cm above ℓ. n: 3 cm below ℓ.',
    ask: 'Where are lines m and n?',
    answer: 'Both are parallel to ℓ: m 2 cm above it and n 3 cm below it.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    ctx.tint([['AB', null], ['CD', null], ['DC', null], ['AD', null], ['2 cm', K.teal, 'text'], ['3 cm', K.teal, 'text']]);
    ctx.say();
    const box = mnBox(ctx), X = FIG.mnX(ctx.narrow), ib = inner(box, 0.1);
    frameNow(ctx, box);
    // the lines stop short of the scale, so its numbers stay clear of them
    const lb = [ib[0], ib[1], X.scale - (ctx.narrow ? 0.3 : 0.45), ib[3]];
    const ln = (y, nm) => CH6.line(ctx.scene, [-1, y], [1, y], { box: lb, name: nm, nameAt: 'start', nameSide: 1, z: 5 });
    S.mnL = ln(0, '\\ell');
    await ctx.play(S.mnL.show());
    S.scale = cmScale(ctx, X.scale);
    await ctx.play(S.scale.show());
    S.mnM = ln(FIG.MN.m, 'm');
    await ctx.play(S.mnM.show());
    S.up = vperp(ctx, X.up, FIG.MN.m, 0);
    S.upLen = reading(ctx, '2\\text{ cm}', [X.up, FIG.MN.m], [X.up, 0], 1);
    await ctx.play(S.up.show());
    await ctx.play(Write(S.upLen, { runTime: 0.4 }));
    S.mnN = ln(FIG.MN.n, 'n');
    await ctx.play(S.mnN.show());
    S.down = vperp(ctx, X.down, 0, FIG.MN.n);
    S.downLen = reading(ctx, '3\\text{ cm}', [X.down, 0], [X.down, FIG.MN.n], 1);
    await ctx.play(S.down.show());
    await ctx.play(Write(S.downLen, { runTime: 0.4 }));
  });

  // ================================================================== mn-relation
  const MN_SAY = {
    par: 'Parallel: m and n are each parallel to ℓ, and by the Parallel to a Third Line Theorem, two lines parallel to a third are parallel.',
    meet: 'm and n are each parallel to ℓ. By the Parallel to a Third Line Theorem, they’re parallel to each other, so they never meet.',
    perp: 'Perpendicular lines cross at right angles, but m and n are both parallel to ℓ, so they’re parallel to each other.',
  };
  beat('mn-relation', {
    learn: 'How are lines m and n related to each other? Tap Perpendicular, Parallel or They meet below.',
    teach: 'Tap Perpendicular, Parallel or They meet.',
    ask: 'Lines m and n are each parallel to ℓ. How are m and n related?',
    answer: 'm ∥ n: in a plane, two lines parallel to a third line are parallel to each other (the Parallel to a Third Line Theorem).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'perp', text: 'Perpendicular' }, { id: 'par', text: 'Parallel' }, { id: 'meet', text: 'They meet' }]));
    await ctx.play(frame(ctx, mnBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par' });
    ctx.say(MN_SAY[g] || MN_SAY.par, 'm ∥ n.');
    await ctx.play(w.reveal('par'));
    // matching arrow marks on all three lines, now that m ∥ n is known
    const x = inner(mnBox(ctx), 0.1)[0] + (ctx.narrow ? 1.2 : 1.8);
    S.mnMarks = [FIG.MN.m, 0, FIG.MN.n].map((y) => CH6.parallelMarks(ctx.scene, [x - 0.1, y], [x + 0.1, y], 1));
    await ctx.play(LaggedStart(S.mnMarks.map((m) => m.show()), { lagRatio: 0.3 }));
  });

  // ================================================================== your-turn
  const YT_SAY = {
    c5: '5 cm. A perpendicular from m to n crosses ℓ on the way: 2 cm down to ℓ, then 3 cm more to n. 2 + 3 = 5.',
    c1: `${nb('3 − 2')} would fit if both lines were on the same side of ℓ. But m is above and n below, so the perpendicular crosses ℓ: 2 + 3 = 5 cm.`,
    c6: 'Distances along one segment add; they don’t multiply. 2 cm down to ℓ, then 3 cm more to n: 2 + 3 = 5 cm.',
    c25: '2.5 is halfway between 2 and 3. But the perpendicular from m to n crosses ℓ: 2 cm, then 3 cm more, 5 cm in all.',
  };
  beat('your-turn', {
    learn: 'Your turn. How far apart are lines m and n? Tap 1 cm, 5 cm, 6 cm or 2.5 cm below.',
    teach: 'Your turn: tap 1, 5, 6 or 2.5 cm below.',
    ask: 'Line m is 2 cm above ℓ and line n is 3 cm below ℓ. How far apart are m and n?',
    answer: '5 cm: a perpendicular from m to n crosses ℓ, 2 cm then 3 cm. The tempting 1 cm (3 − 2) would fit only if both lines were on the same side of ℓ.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, [{ id: 'c1', text: '1 cm' }, { id: 'c5', text: '5 cm' }, { id: 'c6', text: '6 cm' }, { id: 'c25', text: '2.5 cm' }], { markWrong: true }));
    await ctx.play(frame(ctx, mnBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c5' });
    ctx.say(YT_SAY[g] || YT_SAY.c5, '2 + 3 = 5 cm.');
    await ctx.play(w.reveal('c5'));
    // one gold perpendicular from m to n, through ℓ: its two parts, then the whole
    const X = FIG.mnX(ctx.narrow).all;
    S.all = vperp(ctx, X, FIG.MN.m, FIG.MN.n);
    S.allSq = square(ctx, [X, 0], 0, 90);
    await ctx.play(AnimGroup([S.all.show(), Create(S.allSq, { runTime: 0.4 })]));
    S.p2 = reading(ctx, '2', [X, FIG.MN.m], [X, 0], 1);
    S.p3 = reading(ctx, '3', [X, 0], [X, FIG.MN.n], 1);
    await ctx.play(LaggedStart([Write(S.p2, { runTime: 0.4 }), Write(S.p3, { runTime: 0.4 })], { lagRatio: 0.6 }));
    // the whole length, just under the segment's foot on n, clear of the other readings: the 2 and the 3 fly down from
    // their readings (a copy of the 2 moves; the readings stay), and "+", "= 5 cm" fade in
    S.sum = tex('2 + 3 = 5\\text{ cm}', [X, FIG.MN.n], { dy: 22 * ctx.uiScale, size: ctx.narrow ? 15 : 16, color: K.teal });
    const two = reading(ctx, '2', [X, FIG.MN.m], [X, 0], 1);
    ctx.scene.add(two);
    await ctx.play(TransformMatchingTex(two, S.sum, { extra: [S.p3], runTime: 1.3 }));
    await ctx.play(AnimGroup([flashSeg([X, FIG.MN.m], [X, FIG.MN.n], K.gold), Indicate(S.sum, { scale: 1.2, runTime: 0.7 })]));
  });

  // ================================================================== resolve: back to the ship
  const ST = FIG.STRETCH;
  const sFoot = CH6.foot(FIG.S, ST[0], ST[1]);
  const hST = FIG.heading(ST[0], ST[1]);
  beat('resolve', {
    learn: 'Back to the ship. Near it the shore runs straight, so its distance from shore is the length of its perpendicular segment to the shore.',
    teach: 'The ship’s distance: its perpendicular.',
    ask: 'How is the ship’s distance from the shore measured?',
    answer: 'Along its perpendicular segment to the straight stretch of shore: the Shortest Segment Theorem makes that the shortest segment, so its length is the distance.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    frameNow(ctx, coastBox(ctx));
    coast(ctx);
    await ctx.play(AnimGroup([Create(S.coast, { runTime: 1 }), FadeIn([...S.waves, S.land, S.sea], { runTime: 0.8 })]));
    const sh = ship(ctx);
    await ctx.play(FadeIn(sh, { runTime: 0.6 }));
    // the straight stretch under the ship
    S.stretch = seg(ST[0], ST[1], { stroke: K.white, width: 3.5, z: 7 });
    await ctx.play(AnimGroup([Create(S.stretch, { runTime: 0.8 }), flashSeg(ST[0], ST[1])]));
    S.shipPerp = seg(FIG.S, sFoot, { stroke: K.gold, width: 2.5, z: 8 });
    S.shipSq = square(ctx, sFoot, hST, hST + 90);
    await ctx.play(Create(S.shipPerp, { runTime: 0.8 }));
    await ctx.play(Create(S.shipSq, { runTime: 0.4 }));
    await ctx.play(Indicate(S.shipSq, { scale: 1.6, runTime: 0.6 }));
  });

  // ================================================================== limit-line
  beat('limit-line', {
    learn: 'A line parallel to this stretch, 200 miles out, stays 200 miles out all along (Equal Perpendiculars Theorem): that’s the limit.',
    teach: 'The limit: a parallel line, 200 miles out.',
    ask: 'Why is a line parallel to a straight shore the same distance out all along it?',
    answer: 'If two lines are parallel, every perpendicular segment joining one line to the other has the same length (the Equal Perpendiculars Theorem).',
  }, async (ctx) => {
    ctx.tint([['200 miles', K.teal, 'text']]); // the teal readings, in the words too
    ctx.say();
    const u = [Math.cos(hST * FIG.RAD), Math.sin(hST * FIG.RAD)], n = [-u[1], u[0]], d = FIG.LIMIT;
    const off = (p) => [p[0] + n[0] * d, p[1] + n[1] * d];
    const p0 = off(polar(ST[0], -0.6, hST)), p1 = off(polar(ST[1], 0.6, hST));
    // the waves and "sea" step aside, so the limit line and its readings stand clear
    await ctx.play(fadeAll([S.waves, S.sea], 0.5));
    S.waves = null; S.sea = null;
    S.limit = new PathMob([p0, p1], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    S.limit.addUpdater((m, sc) => { m.style.dash = `${7 * sc.uiScale} ${5 * sc.uiScale}`; });
    await ctx.play(Create(S.limit, { runTime: 1 }));
    // two gold perpendiculars from the limit line down to the shore, each 200 miles
    const at = (t) => [ST[0][0] + (ST[1][0] - ST[0][0]) * t, ST[0][1] + (ST[1][1] - ST[0][1]) * t];
    S.lim = [0.1, 0.9].map((t) => { const f = at(t); return { s: seg(off(f), f, { stroke: K.gold, width: 2.5, z: 8 }), q: square(ctx, f, hST, hST + 90), f }; });
    await ctx.play(LaggedStart(S.lim.map((L) => AnimGroup([Create(L.s, { runTime: 0.6 }), Create(L.q, { runTime: 0.4 })])), { lagRatio: 0.4 }));
    const sz = ctx.narrow ? 14 : 15;
    // each reading sits centered just above the top of its own perpendicular, clear of the gently rising dashed line
    const ui = ctx.uiScale;
    S.limLab = S.lim.map((L) => Text('200 miles', { at: off(L.f), dy: -20 * ui, align: 'center', size: sz, color: K.teal, z: 14 }));
    await ctx.play(LaggedStart(S.limLab.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    { row: 'Shortest Segment Theorem: the perpendicular segment from a point to a line is the shortest segment joining them.', icon: (b) => FIG.icon(b, 'short') },
    { row: 'Distance from a point to a line: the length of that perpendicular segment.', icon: (b) => FIG.icon(b, 'point') },
    { row: 'Equal Perpendiculars Theorem: if two lines are parallel, every perpendicular segment joining one line to the other has the same length.', icon: (b) => FIG.icon(b, 'equal') },
    { row: 'Distance between two parallel lines: the length of any perpendicular segment joining them.', icon: (b) => FIG.icon(b, 'lines') },
  ];
  beat('takeaway', {
    learn: 'What to keep: distance means the shortest way, and to a line that’s the perpendicular. Parallel lines stay one distance apart.',
    teach: 'Distance: the perpendicular.',
    ask: 'What is the distance from a point to a line, and between two parallel lines?',
    answer: 'The length of the perpendicular segment from the point to the line (the shortest one); and the length of any perpendicular segment joining the parallel lines (they are all equal).',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: a small bronze disk in a Kansas pasture, the starting point for mapping a whole continent with triangles.',
    teach: 'Next: The Angles of a Triangle.',
    ask: 'How could a small disk in a pasture help map a continent?',
    answer: 'It is the starting point of a net of measured triangles; the next lesson shows the fact about triangles’ angles that checks them.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, ctx.narrow ? [-3.2, -1.2, 3.6, 3.4] : [-5.5, -1.2, 5.5, 3.4]);
    const mk = FIG.marker([0, 0], ctx.narrow ? 0.8 : 1);
    await ctx.play(LaggedStart([...mk.block, ...mk.tufts].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(mk.disk.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate(mk.disk, { scale: 1.3, runTime: 0.7 }));
  });

  root.LESSON = { title: 'More on Distance', beats };
})(window);
