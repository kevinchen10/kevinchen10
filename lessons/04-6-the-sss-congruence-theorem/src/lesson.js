// "The S.S.S. Congruence Theorem": the opening quote, then 44 beats, written for someone meeting the topic for the first
// time: every object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (kite) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): AB = DE (and AP) gold, 1 tick; BC = EF (and PC) pink, 2 ticks; AC = DF violet, 3 ticks;
// ∡CAP = ∡D teal, 1 arc; ∡1 = ∡2 lavender, 2 arcs; ∡3 = ∡4 white, 3 arcs; the whole angles ∠ABC and ∠APC a wide white arc.
// Straws, kite and figures white line art; pins and the kite's braces gray. △LEG and △ION: the three angle pairs teal,
// lavender, white. Your turn: HO = HD gold, OR = DR pink, HR violet, the two halves of the angle at H teal, OE = DE blue.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
// A caption names a part in its on-screen color from the beat where the figure first draws it in that color (ctx.tint),
// at most three tinted symbols in a caption; white points, sides, angles and labels stay white in the words.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8', violet: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // caption colors (ctx.tint): a side's name in words and in TeX alike (either order of its letters); an angle as ∠X / ∡X in
  // words and \angle X / \measuredangle X in TeX
  const angT = (v, c) => [[`∠${v}`, c, 'text'], [`∡${v}`, c, 'text'], [`\\angle ${v}`, c, 'tex'], [`\\measuredangle ${v}`, c, 'tex']];
  const sidesT = (ks, c) => ks.flatMap((k) => [[k, c], [k[1] + k[0], c]]);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 18 : 20);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const lerpP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const wrap180 = (d) => ((d % 360) + 540) % 360 - 180;
  const later = (ctx, fn) => { try { fn(); } catch (e) { /* the learner has moved on */ } };

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) m.scene.remove(m);
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, panels, tables).
  function fitScale(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
  }
  function fitBox(ctx, o) {
    const ui = ctx.uiScale, s = fitScale(ctx, o);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const merge = (...ins) => { const o = {}; for (const x of ins) if (x) for (const k in x) o[k] = (o[k] || 0) + x[k]; return o; };

  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  const topIns = (ctx, h) => ({ top: Math.ceil(h + 10 * ctx.uiScale) });
  // a block of centered lines at the top of the stage: items [{ text | tex, size, color, gap }] (plain text wraps)
  function topBlock(ctx, items, o = {}) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), (o.maxW ?? 760) * ui);
    let y = topY(ctx) + (o.y ?? 0);
    const y0 = y;
    const mobs = items.map((it, k) => {
      if (k) y += (it.gap ?? 6) * ui;
      const m = it.tex ? W.measure(it.tex, { tex: true, size: it.size * ui }) : W.measure(it.text, { size: it.size * ui, width });
      const at = [centerX(ctx), y + m.h / 2];
      y += m.h;
      return it.tex ? new Label(it.tex, { space: 'hud', at, size: it.size, color: it.color || K.text, z: 30 })
        : T(it.text, at, { size: it.size, width, color: it.color || K.text });
    });
    return { mobs, h: y - y0 + (o.y ?? 0) };
  }
  // a label at a world point, pushed `px` along a heading (degrees, y up)
  const atHeading = (ctx, s, p, deg, px, o = {}) => new Label(s, Object.assign({ at: typeof p === 'function' ? p : p.slice(), dx: Math.cos(deg * Math.PI / 180) * px * ctx.uiScale, dy: -Math.sin(deg * Math.PI / 180) * px * ctx.uiScale, size: LBL(ctx), color: K.text, z: 26 }, o));
  // angle marks: n arcs at v between the rays to p and q
  const arcMark = (ctx, v, p, q, n, color, o = {}) => CH4.arcs(ctx.scene, v, p, q, n, Object.assign({ color, width: 2.5, rpx: ctx.narrow ? 22 : 26 }, o));
  // the point s turned `deg` about v toward the ray v -> o (keeps two marks that share the ray v -> s apart)
  const nudge = (v, s, o, deg) => FIG.rotAbout(s, v, Math.sign(wrap180(FIG.heading(v, o) - FIG.heading(v, s))) * deg);
  // a light fill over a polygon (a triangle "shades")
  const shade = (ctx, pts, color = K.text, op = 0.14) => new PathMob(pts, { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: op, z: 4 });
  // an object's own Anim: begin / update(a) / finish, with `a` eased (quintic) unless `linear`
  const tweenAnim = (runTime, update, o = {}) => new E.Anim({ runTime, rateFunc: o.linear ? E.rate.linear : undefined }, {
    begin: () => { if (o.begin) o.begin(); }, update, finish: () => { update(1); if (o.finish) o.finish(); },
  });
  // the proof table: right of the figure on a wide stage, on top of a narrow one
  function table(ctx, rows, start) {
    const p = CH4.proof(ctx.scene, rows, Object.assign({ start }, ctx.narrow ? { place: 'top', size: 14 } : { place: 'right', width: Math.round(0.44 * ctx.size.w), size: 16 }));
    return { p, ins: p.inset() };
  }
  // numbered lines in the middle of the stage (the takeaway)
  function numbered(ctx, lines, o = {}) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, (o.maxW ?? 760) * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 36) * ui, size = o.size || (n ? 15 : 19), lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 16) * ui;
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
  // a framed word in the HUD, centered at (cx, cy): [frame, label]; with o.wrap (px) the words wrap to that width
  function box(ctx, s, cx, cy, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 15 : 18), m = W.measure(s, { size: size * ui, width: o.wrap });
    const pw = 12 * ui, ph = 8 * ui, w = (o.w ?? m.w) + 2 * pw, h = (o.h ?? m.h) + 2 * ph;
    return [W.rectMob([cx - w / 2, cy - h / 2, w, h], { stroke: o.frame || K.muted, width: 1.5 * ui, z: 29 }), T(s, [cx, cy], Object.assign({ size, color: o.color || K.text }, o.wrap ? { width: o.wrap } : {}))];
  }
  // a HUD arrow from a to b (px)
  function hudArrow(ctx, a, b, color = K.text) {
    const ui = ctx.uiScale, d = sub(b, a), l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l], hl = 9 * ui;
    const wing = (s) => [b[0] - hl * (u[0] * Math.cos(0.5) - s * u[1] * Math.sin(0.5)), b[1] - hl * (u[1] * Math.cos(0.5) + s * u[0] * Math.sin(0.5))];
    const o = { space: 'hud', stroke: color, width: 2 * ui, z: 30 };
    return [new PathMob([a, b], o), new PathMob([wing(1), b, wing(-1)], o)];
  }

  // ================================================================== the kite (the hook)
  const KT = FIG.KITE;
  const KITE_SPEC = (ins, up = 0) => ({ x0: KT.left[0], x1: KT.right[0], y0: KT.string[1][1] - up, y1: KT.top[1] - up, lp: 30, rp: 30, tp: 24, bp: 16, ins });
  // the kite's cells (each a triangle braced to its middle) and its string; st.rot tilts the whole kite about its center
  function kiteMobs(ctx) {
    const ui = ctx.uiScale, st = { rot: 0 };
    const R = (p) => (st.rot ? FIG.rotAbout(p, KT.center, st.rot) : p);
    const o = { stroke: K.text, width: 1.6 * ui, z: 10, join: 'round', cap: 'round' };
    const cells = KT.cells.map((c) => {
      const t = new PathMob(c.tri, Object.assign({ closed: true, fill: K.text, fillOpacity: 0.05 }, o));
      t.addUpdater(() => { t.pts = c.tri.map(R); });
      const braces = c.tri.map((p) => {
        const m = new PathMob([p, c.c], Object.assign({}, o, { width: 1 * ui, stroke: K.muted }));
        m.addUpdater(() => { m.pts = [R(p), R(c.c)]; });
        return m;
      });
      return { tri: t, c, corners: () => c.tri.map(R), mobs: [t, ...braces] };
    });
    const string = new PathMob(KT.string, Object.assign({}, o, { width: 1.2 * ui, stroke: K.muted }));
    string.addUpdater(() => { string.pts = [R(KT.string[0]), KT.string[1]]; });
    return { st, cells, string, mobs: [...cells.flatMap((c) => c.mobs), string] };
  }
  const drawKite = (k) => Succession([
    LaggedStart(k.cells.map((c) => AnimGroup(c.mobs.map((m) => Create(m, { runTime: 0.5 })))), { lagRatio: 0.18 }),
    Create(k.string, { runTime: 0.6 }),
  ]);

  beat('kite', {
    learn: 'Alexander Graham Bell, inventor of the telephone, built kites big enough to lift a person, out of many small triangle cells.',
    teach: 'Look at the kite\'s triangle cells',
    ask: 'What did Bell build his giant kites from?',
    answer: 'Many small triangle cells, each a little frame of light sticks braced to its middle.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, KITE_SPEC());
    const k = (S.kite = kiteMobs(ctx));
    await ctx.play(drawKite(k));
    // the kite drifts up a little
    await ctx.play(cam(ctx, KITE_SPEC(undefined, 0.5), { runTime: 2 }));
  });

  // ================================================================== the straws
  // side by side on a wide stage; on a phone the square sits under the triangle (room for it to lean either way)
  const STRAW_SPEC = (ins, ctx) => (ctx && ctx.narrow
    ? { x0: -8.7, x1: -1.3, y0: -7, y1: 1.2, lp: 20, rp: 20, tp: 30, bp: 30, ins }
    : { x0: FIG.T[0][0], x1: 5.5, y0: -1.5, y1: 2, lp: 24, rp: 24, tp: 30, bp: 40, ins });
  // the straw triangle (rigid: two pins) and the straw square (two pins, its top left corner free to swing)
  function frames(ctx) {
    const tri = CH4.frame(ctx.scene, { pts: FIG.T, pins: [0, 1], drag: 2, label: 'The top of the straw triangle: drag it sideways' });
    const sq = CH4.frame(ctx.scene, { pts: FIG.strawsAt(ctx.narrow).Q, pins: [0, 1], drag: 3, range: FIG.SQ_RANGE, label: 'The top left corner of the straw square: drag it sideways' });
    return { tri, sq };
  }
  beat('straws', {
    learn: 'Why triangles? Thread drinking straws on a string, with the joints free to turn: three straws make a triangle, four make a square.',
    teach: 'Look at the straw triangle and square',
    ask: 'How are the two straw frames made?',
    answer: 'Straws threaded on a string with the joints free to turn: three straws make a triangle, four make a square.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([FadeOut(live(S.kite.mobs), { runTime: 0.6 }), cam(ctx, STRAW_SPEC(undefined, ctx), { runTime: 0.9 })]));
    for (const m of live(S.kite.mobs)) ctx.scene.remove(m);
    S.kite = null;
    const f = (S.fr = frames(ctx));
    f.tri.lock(); f.sq.lock(); // for looking at only: the pushing comes two steps later
    await ctx.play(f.tri.show());
    await ctx.play(f.sq.show());
  });

  const SAY_HOLD = {
    tri: 'Yes, that\'s the bet. Try it on the next screen: push both frames and watch.',
    sq: 'The square\'s corners can turn freely, so it can fold over. Push both on the next screen and see.',
    both: 'The square\'s corners turn freely, so it can fold over; only the triangle holds. Push both on the next screen.',
    neither: 'The triangle can\'t change shape unless a straw stretches, so it holds. Push both on the next screen.',
  };
  beat('hold-guess', {
    learn: 'Gray pins hold each frame\'s bottom corners. Push the top: which frame keeps its shape? Tap one of the four boxes, then\u00a0›.',
    teach: 'Tap one of the four boxes, then ›',
    ask: 'With its bottom corners pinned, which straw frame keeps its shape when its top is pushed sideways?',
    answer: 'The triangle. The square\'s corners can turn, so it folds over; the triangle can\'t change shape unless a straw stretches.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'tri', text: 'The triangle' }, { id: 'sq', text: 'The square' }, { id: 'both', text: 'Both' }, { id: 'neither', text: 'Neither' }]));
    await ctx.play(cam(ctx, STRAW_SPEC({ bottom: w.inset().bottom }, ctx), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tri' });
    ctx.say(SAY_HOLD[g], 'The triangle keeps its shape');
    await ctx.play(w.reveal('tri'));
    await ctx.play(Indicate(live(S.fr.tri.mobs), { scale: 1.05, runTime: 1.5 })); // point back at the frame that holds
  });

  const PUSHED = 'The square leans over into a new shape. The triangle won\'t budge: its white dot springs back.';
  beat('push', {
    learn: 'Push each frame: drag the white dot at the top of the triangle, then the white dot at the top left of the square.',
    teach: 'Drag the white dots on both frames',
    ask: 'What happens when you push the top of each frame?',
    answer: 'The square leans into a new shape and stays there; the triangle doesn\'t move, and its top springs back.',
  }, async (ctx) => {
    const st = ctx.store, pushed = st.pushed || (st.pushed = {});
    const both = () => !!(pushed.tri && pushed.sq);
    if (both()) ctx.say(PUSHED, 'The square folds; the triangle holds'); else ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    // the frames to look at give way to live ones, in the same places
    S.fr.tri.destroy(); S.fr.sq.destroy();
    const f = (S.fr = frames(ctx));
    for (const m of [...f.tri.mobs, ...f.sq.mobs]) if (!m.scene) ctx.scene.add(m);
    if (st.sqAngle !== undefined) f.sq.setAngle(st.sqAngle);
    const n = () => (pushed.tri ? 1 : 0) + (pushed.sq ? 1 : 0);
    const size = ctx.narrow ? 15 : 17, h = W.measure('Pushed: 0 of 2', { size: size * ctx.uiScale }).h;
    const count = (S.count = T(`Pushed: ${n()} of 2`, [centerX(ctx), topY(ctx) + h / 2], { size, color: K.muted }));
    await ctx.play(AnimGroup([cam(ctx, STRAW_SPEC(topIns(ctx, h), ctx), { runTime: 0.8 }), Write(count, { runTime: 0.5 })]));
    const update = () => {
      count.setContent(`Pushed: ${n()} of 2`);
      if (both() && !S.saidPushed) { S.saidPushed = true; later(ctx, () => ctx.say(PUSHED, 'The square folds; the triangle holds')); }
      ctx.poke();
    };
    f.tri.onRelease((r) => { if (r.moved >= 0.5) pushed.tri = true; update(); });
    f.sq.onRelease((r) => { st.sqAngle = f.sq.angle(); if (r.moved >= 0.5) pushed.sq = true; update(); });
    await ctx.explore({ done: both });
    f.sq.setAngle(st.sqAngle ?? FIG.SQ_LEAN);
    f.tri.lock(); f.sq.lock();
    if (ctx.rebuilding) return;
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== why the triangle holds
  const WHY_SPEC = (ins) => ({ x0: -8.6, x1: -1.2, y0: -2.4, y1: 3.9, lp: 16, rp: 16, tp: 16, bp: 16, ins });
  const pose = (p, q) => ({ c: lerpP(p, q, 0.5), deg: FIG.heading(p, q), len: FIG.dist(p, q) });
  const segOf = (c, deg, len) => { const u = [Math.cos(deg * Math.PI / 180) * len / 2, Math.sin(deg * Math.PI / 180) * len / 2]; return [sub(c, u), add(c, u)]; };
  // the three loose straws fly to new places (each target { c, deg } or [p, q]) as rigid sticks
  function fly(straws, targets, runTime) {
    let from = null;
    return tweenAnim(runTime, (a) => {
      straws.forEach((m, i) => {
        const f = from[i], t = Array.isArray(targets[i]) ? pose(targets[i][0], targets[i][1]) : targets[i];
        m.pts = segOf(lerpP(f.c, t.c, a), f.deg + wrap180(t.deg - f.deg) * a, f.len);
      });
    }, { begin: () => { from = straws.map((m) => pose(m.pts[0], m.pts[1])); } });
  }
  const sidesOf = (pts) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
  beat('why-rigid', {
    learn: 'Why? Three straws of given lengths seem to fit together in only one shape. So the triangle can\'t change: we say it\'s *rigid*.',
    teach: 'Watch the three straws reassemble',
    ask: 'Why does the straw triangle hold its shape?',
    answer: 'Three straws of fixed lengths fit together in only one shape (turned over, it is the same triangle), so its angles can\'t change: the triangle is rigid.',
  }, async (ctx) => {
    ctx.say();
    const f = S.fr, ui = ctx.uiScale;
    // three loose straws take the triangle's place; the square, the pins and the counter go
    const straws = (S.straws = sidesOf(FIG.T).map(([p, q]) => new PathMob([p, q], { stroke: K.text, width: 3 * ui, z: 22, cap: 'round' })));
    for (const m of straws) ctx.scene.add(m);
    await ctx.play(AnimGroup([FadeOut(live(f.tri.mobs, f.sq.mobs, S.count), { runTime: 0.6 }), cam(ctx, WHY_SPEC(), { runTime: 0.9 })]));
    f.tri.destroy(); f.sq.destroy();
    S.fr = S.count = null;
    await ctx.play(fly(straws, FIG.SCATTER[0], 1.1));
    await ctx.play(fly(straws, sidesOf(FIG.T), 1.1));
    await ctx.wait(0.3);
    await ctx.play(fly(straws, FIG.SCATTER[1], 1.1));
    await ctx.play(fly(straws, FIG.TURNED, 1.1));
    await ctx.play(Indicate(straws, { scale: 1.06 }));
  });

  const CLAIM = 'If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent.';
  const claimBlock = (ctx) => topBlock(ctx, [{ text: CLAIM, size: ctx.narrow ? 16 : 19 }], { maxW: 680 });
  beat('claim', {
    learn: 'If three sides fix a triangle\'s shape, two triangles whose sides match pair by pair must be copies. Here is that claim.',
    teach: 'Read the claim',
    ask: 'What does the claim say, in your own words?',
    answer: 'Two triangles whose three sides match one for one are congruent: the same size and shape.',
  }, async (ctx) => {
    ctx.say();
    const b = claimBlock(ctx);
    S.claim = b.mobs; S.claimH = b.h;
    await ctx.play(cam(ctx, WHY_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    await ctx.play(Write(S.claim[0], { runTime: 2 }));
  });

  const CROWD_SPEC = (ins) => ({ x0: -10.3, x1: 0.7, y0: -4.3, y1: 2.7, lp: 16, rp: 16, tp: 16, bp: 16, ins });
  beat('confess', {
    learn: 'I have to confess: I said three straws seem to fit only one way, but I tested one triangle, not every triangle. That needs a proof.',
    teach: 'Note: one example is not a proof',
    ask: 'Why doesn\'t the straw experiment prove the claim?',
    answer: 'It tests one triangle; the claim is about every pair of triangles. Only a proof covers them all.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    S.one = new Label('\\text{tested}', { at: [FIG.TC[0], FIG.T[0][1]], dy: 18 * ctx.uiScale, size: ctx.narrow ? 14 : 16, color: K.muted, z: 26 });
    await ctx.play(Write(S.one, { runTime: 0.5 }));
    await ctx.play(cam(ctx, CROWD_SPEC(topIns(ctx, S.claimH)), { runTime: 1 }));
    S.crowd = FIG.CROWD.map((pts) => {
      const c = FIG.centroid({ a: pts[0], b: pts[1], c: pts[2] });
      return [
        new PathMob(pts, { closed: true, stroke: K.text, width: 1.5 * ui, z: 10 }),
        new Label('?', { at: c, size: ctx.narrow ? 15 : 18, color: K.muted, z: 26 }),
      ];
    });
    await ctx.play(LaggedStart(S.crowd.map(([t, q]) => AnimGroup([Create(t, { runTime: 0.5 }), FadeIn(q, { runTime: 0.5 })])), { lagRatio: 0.3 }));
  });

  // ================================================================== a theorem, not a postulate
  // two framed postulates on top, arrows down to the claim; the claim's frame later carries the theorem's name
  function postLayout(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, cx = centerX(ctx);
    const mid = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    const dx = Math.min(stageW(ctx) / 4 + 6 * ui, 150 * ui), y1 = mid - (n ? 74 : 76) * ui, y2 = mid + (n ? 40 : 46) * ui;
    // the box font: the two postulate boxes (12 px padding each side, 12 px apart) must fit across the stage;
    // below 13 px the words wrap onto two lines instead
    let size = n ? 15 : 18;
    const avail = (stageW(ctx) - 12 * ui) / 2 - 24 * ui;
    const bw = (z) => Math.max(...['S.A.S. and other postulates', 'Earlier theorems'].map((x) => W.measure(x, { size: z * ui }).w));
    while (size > 13 && bw(size) > avail) size--;
    const wrap = bw(size) > avail ? Math.floor(avail) : null;
    return { cx, dx, y1, y2, ui, n, size, wrap, bw: wrap || bw(size) };
  }
  beat('not-post', {
    learn: 'S.A.S. is a postulate, accepted without proof. Our claim can be proved from postulates and earlier theorems, so it\'s a theorem.',
    teach: 'Compare: assumed or proved',
    ask: 'What is the difference between a postulate and a theorem? Which is the claim?',
    answer: 'A postulate is accepted without proof; a theorem is proved from postulates and earlier theorems. The claim can be proved from S.A.S., other postulates and earlier theorems, so it is a theorem.',
  }, async (ctx) => {
    await wipe(ctx);
    S.straws = S.claim = S.one = S.crowd = null;
    ctx.say();
    const L = postLayout(ctx), ui = L.ui, small = L.n ? 13 : 15;
    const bw = L.bw;
    L.dx = Math.max(L.dx, bw / 2 + 18 * ui); // the two boxes (12 px padding each side) never touch
    // both boxes as tall as the first one's words (they may wrap to two lines on a narrow stage)
    const bh = W.measure('S.A.S. and other postulates', { size: L.size * ui, width: L.wrap }).h;
    const bo = { w: bw, h: bh, size: L.size, wrap: L.wrap };
    const b1 = box(ctx, 'S.A.S. and other postulates', L.cx - L.dx, L.y1, bo), b2 = box(ctx, 'Earlier theorems', L.cx + L.dx, L.y1, bo);
    const extra = (bh - W.measure('S', { size: L.size * ui }).h) / 2; // the boxes' half height past one line
    const g1 = T('assumed', [L.cx - L.dx, L.y1 + extra + 30 * ui], { size: small, color: K.muted }), g2 = T('proved before', [L.cx + L.dx, L.y1 + extra + 30 * ui], { size: small, color: K.muted });
    const cw = W.measure('S.S.S. Congruence Theorem', { size: L.size * ui }).w;
    const b3 = box(ctx, 'the claim', L.cx, L.y2, { w: cw, size: L.size });
    const g3 = T('proved', L.n ? [L.cx, L.y2 + 30 * ui] : [L.cx + cw / 2 + 52 * ui, L.y2], { size: small, color: K.muted }); // under the box on a phone
    const top = L.y1 + extra + 44 * ui, bot = L.y2 - 26 * ui;
    const arrows = [hudArrow(ctx, [L.cx - L.dx * 0.6, top], [L.cx - 16 * ui, bot]), hudArrow(ctx, [L.cx + L.dx * 0.6, top], [L.cx + 16 * ui, bot])];
    S.post = { b1, b2, b3, g1, g2, g3, arrows };
    await ctx.play(LaggedStart([AnimGroup([Create(b1[0], { runTime: 0.5 }), Write(b1[1], { runTime: 0.6 })]), AnimGroup([Create(b2[0], { runTime: 0.5 }), Write(b2[1], { runTime: 0.6 })])], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(g1, { runTime: 0.5 }), FadeIn(g2, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(b3[0], { runTime: 0.5 }), Write(b3[1], { runTime: 0.6 })]));
    await ctx.play(LaggedStart(arrows.map((a) => Succession(a.map((m) => Create(m, { runTime: 0.4 })))), { lagRatio: 0.4 }));
    await ctx.play(FadeIn(g3, { runTime: 0.5 }));
  });

  beat('sss-name', {
    learn: 'We\'ll call it the *S.S.S. Congruence Theorem*. S.S.S. stands for side, side, side: three pairs of equal sides.',
    teach: 'Read the name: S.S.S. Congruence Theorem',
    ask: 'What does S.S.S. stand for?',
    answer: 'Side, side, side: the theorem needs the three pairs of sides to be equal, and nothing about the angles.',
  }, async (ctx) => {
    ctx.say();
    const L = postLayout(ctx), ui = L.ui, p = S.post;
    const name = T('S.S.S. Congruence Theorem', [L.cx, L.y2], { size: L.size, color: K.truth });
    await ctx.play(AnimGroup([FadeOut(p.b3[1], { runTime: 0.4 }), Succession([E.Wait(0.3), Write(name, { runTime: 0.9 })])]));
    p.b3[1] = name;
    const line = new Label(`${tc(K.gold, '\\text{side}')},\\ ${tc(K.pink, '\\text{side}')},\\ ${tc(K.violet, '\\text{side}')}`, { space: 'hud', at: [L.cx, L.y2 + (L.n ? 60 : 40) * ui], size: L.n ? 16 : 19, color: K.text, z: 30 });
    S.post.sides = line;
    await ctx.play(Write(line, { runTime: 1 }));
  });

  // ================================================================== the proof figure: △ABC, the built point P, △DEF
  const AB = FIG.ABC;
  const defAt = (ctx) => (ctx.narrow ? FIG.DEF_NARROW : FIG.DEF_WIDE);
  // the camera region: △ABC with room for P below AC, and △DEF beside it (under it on a phone) unless def is false
  const PF = (ctx, o = {}) => {
    const d = defAt(ctx), xs = [AB.A[0], AB.C[0]], ys = [FIG.P[1], AB.B[1]];
    if (o.def !== false) for (const k of ['D', 'E', 'F']) { xs.push(d[k][0]); ys.push(d[k][1]); }
    for (const p of o.pts || []) { xs.push(p[0]); ys.push(p[1]); }
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lp: 30, rp: 30, tp: 30, bp: 44, ins: o.ins };
  };
  const GIVEN = `${tc(K.muted, '\\text{Given: }')}${tc(K.gold, 'AB = DE')},\\ ${tc(K.pink, 'BC = EF')},\\ ${tc(K.violet, 'AC = DF')}`;
  const PROVE = `${tc(K.muted, '\\text{Prove: }')}\\triangle ABC \\cong \\triangle DEF`;
  const givenBlock = (ctx) => topBlock(ctx, [{ tex: GIVEN, size: ctx.narrow ? 15 : 18 }, { tex: PROVE, size: ctx.narrow ? 15 : 18 }]);
  beat('setup', {
    learn: 'Given: three pairs of equal sides, shown by matching ticks and colors. Prove △ABC ≅ △DEF. Nothing is known about the angles.',
    teach: 'Read the given and the prove',
    ask: 'What are we given, and what must we prove?',
    answer: 'Given: AB = DE, BC = EF and AC = DF. Prove: △ABC ≅ △DEF. Nothing is given about the angles.',
  }, async (ctx) => {
    await wipe(ctx);
    S.post = null;
    ctx.tint([...sidesT(['AB', 'DE'], K.gold), ...sidesT(['BC', 'EF'], K.pink), ...sidesT(['AC', 'DF'], K.violet)]); // the sides draw in these colors here
    ctx.say();
    const b = givenBlock(ctx);
    S.given = b.mobs; S.givenH = b.h;
    camNow(ctx, PF(ctx, { ins: topIns(ctx, b.h) }));
    const abc = (S.abc = tri(ctx, AB)), def = (S.def = tri(ctx, defAt(ctx)));
    await ctx.play(AnimGroup([abc.show({ runTime: 1 }), def.show({ runTime: 1 })]));
    await ctx.play(LaggedStart([
      AnimGroup([abc.mark('AB', { n: 1, color: K.gold }), def.mark('DE', { n: 1, color: K.gold })]),
      AnimGroup([abc.mark('BC', { n: 2, color: K.pink }), def.mark('EF', { n: 2, color: K.pink })]),
      AnimGroup([abc.mark('CA', { n: 3, color: K.violet }), def.mark('FD', { n: 3, color: K.violet })]),
    ], { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(S.given.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.7 }));
  });

  // ================================================================== why the direct way fails, and the idea of a third triangle
  // a gray "?" on the bisector of the angle at v (an angle nobody knows)
  const qMark = (ctx, v, p, q) => atHeading(ctx, '?', v, FIG.bisector(v, p, q), ctx.narrow ? 38 : 44, { color: K.muted, size: ctx.narrow ? 16 : 18 });
  beat('no-angle', {
    learn: 'S.A.S. needs one pair of equal angles and A.S.A. two, but we know none. Measuring ∠B and ∠E would settle only this drawing.',
    teach: 'Note: no angle is known to be equal',
    ask: 'Why can\'t we prove △ABC ≅ △DEF with S.A.S. or A.S.A. right away?',
    answer: 'S.A.S. needs one pair of equal angles and A.S.A. two, and nothing is given about the angles. A measurement would describe only this one drawing, not every pair of triangles.',
  }, async (ctx) => {
    ctx.say();
    const d = defAt(ctx);
    S.qArcs = [arcMark(ctx, AB.B, AB.A, AB.C, 1, K.muted), arcMark(ctx, d.E, d.D, d.F, 1, K.muted)];
    S.qLab = [qMark(ctx, AB.B, AB.A, AB.C), qMark(ctx, d.E, d.D, d.F)];
    await ctx.play(LaggedStart(S.qArcs.map((a, k) => AnimGroup([a.show(), Write(S.qLab[k], { runTime: 0.5 })])), { lagRatio: 0.5 }));
    await ctx.play(Indicate(S.qLab, { scale: 1.4 }));
  });

  beat('third', {
    learn: 'Another way in: what if a third triangle, a copy of △DEF, stood right against △ABC? How could that help?',
    teach: 'Think: how could a third triangle help?',
    ask: 'We can\'t compare △ABC with △DEF directly. How could a copy of △DEF, placed against △ABC, help?',
    answer: 'If △ABC were congruent to the copy as well, both triangles would be congruent to one and the same triangle, and that ties △ABC to △DEF.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, [S.qArcs.map((a) => a.mobs), S.qLab], 0.5);
    S.qArcs = S.qLab = null;
    // a faint copy of △DEF lifts off it; it waits there while the question sinks in
    const g = (S.planCopy = S.def.copy());
    await ctx.play(g.show({ runTime: 0.6 }));
    // it drifts toward △ABC into empty space, clear of △DEF: on a phone up into the band between the two triangles; on a
    // wider stage down and left, under the gap between them (the camera widens for it, and comes back in the next step)
    const drift = FIG.shift(defAt(ctx), FIG.THIRD_DRIFT[ctx.narrow ? 'narrow' : 'wide']);
    await ctx.play(AnimGroup([g.moveTo(drift, { runTime: 1.2 }), cam(ctx, PF(ctx, { ins: topIns(ctx, S.givenH), pts: Object.values(drift) }), { runTime: 1 })]));
    await ctx.play(Indicate(live(g.mobs), { scale: 1.06 }));
    await ctx.wait(1.2);
  });

  beat('plan', {
    learn: 'If △ABC matched the copy too, both would match one triangle. AC = DF, so the copy can share side AC: put it under △ABC, turned over.',
    teach: 'Watch the copy settle under AC',
    ask: 'Where does the copy of △DEF go, and why there?',
    answer: 'Under △ABC, turned over, on its side AC: since AC = DF, the copy can share that side, and △ABC and the copy then sit side by side where they can be compared.',
  }, async (ctx) => {
    ctx.say();
    // the faint copy slides over, turns over, and settles under AC, where it stays until the build starts
    const g = S.planCopy;
    const target = tri(ctx, FIG.APC, { labels: false });
    await ctx.play(AnimGroup([g.moveOnto(target, 'DEF', { runTime: 2.2 }), cam(ctx, PF(ctx, { ins: topIns(ctx, S.givenH) }), { runTime: 1.6 })]));
    await ctx.play(AnimGroup([Indicate(live(g.mobs), { scale: 1.04 }), S.abc.glow('CA')]));
  });

  beat('build-ray', {
    learn: 'Build the copy for real: at A, draw a ray below AC at the same angle as ∠D (the Protractor Postulate gives a ray for every measure).',
    teach: 'Watch the ray from A appear',
    ask: 'How is the ray from A drawn, and why are we allowed to draw it?',
    answer: 'It makes the same angle with AC as ∠D makes with DF, so the copy gets the angle of △DEF between those sides; the Protractor Postulate gives a ray for every measure.',
  }, async (ctx) => {
    ctx.tint([...angT('D', K.teal), ...angT('CAP', K.teal), ...angT('PAC', K.teal)]); // their arcs draw teal here
    ctx.say();
    const ui = ctx.uiScale, A = AB.A;
    const end = FIG.RAY_END, dir = sub(end, A);
    S.ray = [new PathMob([A, end], { stroke: K.text, width: 1.6 * ui, z: 8 }), W.chevron(end, dir, { stroke: K.text, width: 1.6 * ui, z: 8 })];
    S.rayArc = arcMark(ctx, AB.A, AB.C, FIG.P, 1, K.teal);
    // the sketch gives way to the real build
    await ctx.play(S.planCopy.hide());
    for (const m of S.planCopy.mobs) if (m.scene) ctx.scene.remove(m);
    S.planCopy = null;
    await ctx.play(S.def.mark('D', { n: 1, color: K.teal, recolor: false }));
    await ctx.play(Succession([Create(S.ray[0], { runTime: 1 }), Create(S.ray[1], { runTime: 0.3 })]));
    await ctx.play(S.rayArc.show());
    await ctx.play(AnimGroup([Indicate(S.rayArc.mobs, { scale: 1.3 }), Indicate(S.def.label('D'), { scale: 1.4 })]));
  });

  beat('build-p', {
    learn: 'Next, mark P on the ray so that AP = DE (the Ruler Postulate lets us mark off any length). Draw $\\overline{CP}$ to close the copy, △APC.',
    teach: 'Watch P get marked',
    ask: 'Where is P, and why are we allowed to put it there?',
    answer: 'On the ray, so that AP = DE, the side of △DEF next to ∠D; the Ruler Postulate lets us mark off any length along a ray.',
  }, async (ctx) => {
    ctx.tint(sidesT(['AP'], K.gold)); // AP draws gold here
    ctx.say();
    const apc = (S.apc = tri(ctx, FIG.APC, { labels: false, omit: ['CA'] }));
    S.pLab = atHeading(ctx, 'P', FIG.P, -90, 18);
    const dot = new Dot(FIG.P, { r: 5, z: 14 });
    await ctx.play(AnimGroup([FadeIn(dot, { runTime: 0.4 }), Write(S.pLab, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([Create(apc.side('AP'), { runTime: 0.8 }), apc.mark('AP', { n: 1, color: K.gold }), S.def.glow('DE')]));
    await ctx.play(AnimGroup([FadeOut(live(S.ray, dot), { runTime: 0.5 })]));
    for (const m of live(S.ray, dot)) ctx.scene.remove(m);
    S.ray = null;
    await ctx.play(Create(apc.side('PC'), { runTime: 0.8 }));
  });

  const SAY_APC = {
    sas: 'Yes: the copy has two sides of △DEF and the angle between them, ∡CAP = ∡D. Two sides and the included angle: S.A.S.',
    asa: 'Only one pair of angles was made equal, ∡CAP = ∡D, and it lies between two copied sides. That\'s S.A.S.',
    sss: 'S.S.S. is what we\'re trying to prove, so we can\'t use it yet. Two sides and the angle between them were copied: S.A.S.',
  };
  beat('apc-guess', {
    learn: 'Compare the new △APC (shaded) with △DEF. Which reason proves △APC ≅ △DEF? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which reason proves △APC ≅ △DEF?',
    answer: 'S.A.S.: AP = DE, ∡CAP = ∡D and AC = DF, two sides and the angle between them. (S.S.S. can\'t be used: it is what we are proving.)',
  }, async (ctx) => {
    ctx.say();
    S.shApc = shade(ctx, [AB.A, FIG.P, AB.C]);
    await ctx.play(FadeIn(S.shApc, { runTime: 0.6 }));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }, { id: 'sss', text: 'S.S.S.' }]));
    await ctx.play(cam(ctx, PF(ctx, { ins: merge(topIns(ctx, S.givenH), { bottom: w.inset().bottom }) }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    ctx.say(SAY_APC[g], 'S.A.S. makes △APC ≅ △DEF');
    await ctx.play(w.reveal('sas'));
    await ctx.play(Succession([
      AnimGroup([S.apc.glow('AP'), S.def.glow('DE')]),
      AnimGroup([Indicate(S.rayArc.mobs, { scale: 1.3 }), Indicate(S.def.label('D'), { scale: 1.4 })]),
      AnimGroup([S.abc.glow('CA'), S.def.glow('FD')]),
    ]));
  });

  const CPCT = 'Corresponding parts of congruent triangles are equal';
  const TPO = 'Two points determine exactly one line';
  const ROWS1 = () => [
    { id: 'r1', s: `${tc(K.gold, 'AB = DE')},\\ ${tc(K.pink, 'BC = EF')},\\ ${tc(K.violet, 'AC = DF')}`, r: 'Given' },
    { id: 'r2', s: `\\text{Draw }\\overrightarrow{AP}\\text{ so that }${tc(K.teal, '\\measuredangle CAP = \\measuredangle D')}`, r: 'Protractor Postulate' },
    { id: 'r3', s: `\\text{Choose }P\\text{ so that }${tc(K.gold, 'AP = DE')}`, r: 'Ruler Postulate' },
    { id: 'r4', s: '\\text{Draw }\\overline{CP}', r: TPO },
    { id: 'r5', s: '\\triangle APC \\cong \\triangle DEF', r: 'S.A.S. Postulate' },
  ];
  // the figure for the proof pages: on a phone only △ABC and △APC (the table takes the top of the stage)
  const pageSpec = (ctx, ins, all) => PF(ctx, { ins, def: !ctx.narrow && !all });
  // on a phone △DEF steps off the stage while a page or the angle sums fill the top, and comes back after
  // (with `all`, on every stage: pages two and three, whose angle marks need the room)
  const defOff = (ctx, all) => {
    if ((!ctx.narrow && !all) || S.defOff) return E.Wait(0);
    S.defOff = live(S.def.mobs);
    return FadeOut(S.defOff, { runTime: 0.5 });
  };
  const defOn = () => {
    const m = S.defOff || [];
    S.defOff = null;
    return m.length ? FadeIn(m, { runTime: 0.6 }) : E.Wait(0);
  };
  async function showRows(ctx, t, rows, glow) {
    for (const r of rows) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id] || [])])]));
  }
  beat('proof-p1', {
    learn: 'Page one of the proof: the given, the three building steps, and the copy: △APC ≅ △DEF.',
    teach: 'Read rows 1 to 5',
    ask: 'Give the reason for each of rows 1 to 5.',
    answer: '1 Given; 2 Protractor Postulate; 3 Ruler Postulate; 4 Two points determine exactly one line; 5 S.A.S. Postulate.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.given, S.shApc), { runTime: 0.5 })]));
    for (const m of live(S.given, S.shApc)) ctx.scene.remove(m);
    S.opts = S.given = S.shApc = null;
    const t = (S.t = table(ctx, ROWS1(), 1));
    await ctx.play(AnimGroup([defOff(ctx), cam(ctx, pageSpec(ctx, t.ins), { runTime: 0.8 })]));
    const a = S.abc, d = S.def, p = S.apc;
    await showRows(ctx, t, ROWS1(), {
      r1: [a.glow('AB'), d.glow('DE'), a.glow('BC'), d.glow('EF'), a.glow('CA'), d.glow('FD')],
      r2: [Indicate(S.rayArc.mobs, { scale: 1.3 })], r3: [p.glow('AP')], r4: [p.glow('PC')],
      r5: [Indicate(live(p.mobs, d.mobs), { scale: 1.04 })],
    });
  });

  // ================================================================== △ABC against the copy: two pairs of sides, then the angles
  // the short lines over the figure (centered, one per row); a line rewritten in place keeps its row
  const NOTE = (ctx) => (ctx.narrow ? 15 : 18);
  const noteBlock = (ctx, texs) => topBlock(ctx, texs.map((tex) => ({ tex, size: NOTE(ctx) })));
  // the camera for △ABC, △APC (and △DEF, back on stage) under `h` px of lines
  const sidesSpec = (ctx, h) => PF(ctx, { ins: topIns(ctx, h) });
  const AB_DE = tc(K.gold, 'AB = DE'), AP_DE = tc(K.gold, 'AP = DE'), AB_AP = tc(K.gold, 'AB = AP');
  const BC_EF = tc(K.pink, 'BC = EF'), EF_PC = tc(K.pink, 'EF = PC'), BC_PC = tc(K.pink, 'BC = PC');
  beat('ab-ap', {
    learn: 'Now compare △ABC with the copy. AB = DE, and AP = DE by the choice of P. So AP can take the place of DE: AB = AP (substitution).',
    teach: 'Watch AP take the place of DE',
    ask: 'Why is AB = AP?',
    answer: 'AB = DE is given and AP = DE by the choice of P; putting AP in place of DE in AB = DE gives AB = AP (substitution).',
  }, async (ctx) => {
    ctx.say();
    const b = noteBlock(ctx, [AB_DE, AP_DE]);
    await ctx.play(AnimGroup([S.t.p.hide(), defOn(), cam(ctx, sidesSpec(ctx, b.h), { runTime: 0.8 })]));
    S.t = null;
    const [l0, l1] = b.mobs;
    await ctx.play(AnimGroup([Write(l0, { runTime: 0.7 }), S.abc.glow('AB'), S.def.glow('DE')]));
    await ctx.play(AnimGroup([Write(l1, { runTime: 0.7 }), S.apc.glow('AP'), S.def.glow('DE')]));
    // substitution: DE leaves "AB = DE", and the AP of "AP = DE" flies up into its place
    const to = noteBlock(ctx, [AB_AP, AP_DE]).mobs[0];
    await ctx.play(TransformMatchingTex(l0, to, { extra: [l1], key: [['DE', null], [null, 'AP']], runTime: 1.3 }));
    await ctx.play(AnimGroup([FadeOut(l1, { runTime: 0.5 }), S.abc.glow('AB'), S.apc.glow('AP')]));
    ctx.scene.remove(l1);
    S.notes = [to]; S.notesH = b.h;
  });

  beat('bc-pc', {
    learn: 'Next, BC = EF is given, and EF = PC as corresponding parts of the copy and △DEF. Chain them: BC = PC (transitive property).',
    teach: 'Watch BC = EF become BC = PC',
    ask: 'Why is BC = PC?',
    answer: 'PC = EF because △APC ≅ △DEF (corresponding parts of congruent triangles are equal), and BC = EF is given, so BC = PC (transitive property).',
  }, async (ctx) => {
    ctx.tint(sidesT(['PC'], K.pink)); // PC turns pink here
    ctx.say();
    const b = noteBlock(ctx, [AB_AP, BC_EF, EF_PC]);
    const [, l1, l2] = b.mobs;
    await ctx.play(cam(ctx, sidesSpec(ctx, b.h), { runTime: 0.6 }));
    await ctx.play(AnimGroup([Write(l1, { runTime: 0.7 }), S.abc.glow('BC'), S.def.glow('EF')]));
    await ctx.play(AnimGroup([Write(l2, { runTime: 0.7 }), S.apc.mark('PC', { n: 2, color: K.pink }), S.def.glow('EF')]));
    // transitive: EF leaves "BC = EF", and the PC of "EF = PC" flies up into its place
    const to = noteBlock(ctx, [AB_AP, BC_PC, EF_PC]).mobs[1];
    await ctx.play(TransformMatchingTex(l1, to, { extra: [l2], key: [['EF', null], [null, 'PC']], runTime: 1.3 }));
    await ctx.play(AnimGroup([FadeOut(l2, { runTime: 0.5 }), S.abc.glow('BC'), S.apc.glow('PC')]));
    ctx.scene.remove(l2);
    S.notes = [S.notes[0], to]; S.notesH = b.h;
  });

  // the wide arc over a whole angle (∠ABC or ∠APC): its radius follows the camera, about 0.72 of BA on screen, so it passes
  // between the middle ticks of the sides and the far corners; never closer than the numbers 1 to 4 plus 14 px
  function wholeArc(ctx, v, p, q, color = K.text) {
    const ui = ctx.uiScale, numPx = ((ctx.narrow ? 40 : 46) + 14) * ui;
    const m = new PathMob([[0, 0], [0, 0]], { stroke: color, width: 3.5 * ui, z: 13, cap: 'butt' });
    m.addUpdater(() => {
      const s = ctx.scene.cam.s, r = Math.max(0.72 * FIG.dist(AB.B, AB.A), numPx / s);
      const a = FIG.heading(v, p), sweep = wrap180(FIG.heading(v, q) - a), n = Math.max(4, Math.ceil(Math.abs(sweep) / 3));
      m.pts = Array.from({ length: n + 1 }, (_, i) => { const t = (a + sweep * i / n) * Math.PI / 180; return [v[0] + r * Math.cos(t), v[1] + r * Math.sin(t)]; });
    });
    return { mobs: [m], show: () => Create(m, { runTime: 0.4 }) };
  }
  beat('need-angle', {
    learn: 'S.A.S. also needs the angles between those sides to be equal: ∡ABC = ∡APC. Nothing we have says so yet.',
    teach: 'Note: S.A.S. needs ∡ABC = ∡APC',
    ask: 'What else does S.A.S. need before it gives △ABC ≅ △APC?',
    answer: 'The angles between the matched sides must be equal: ∡ABC (between AB and BC) = ∡APC (between AP and PC).',
  }, async (ctx) => {
    ctx.say();
    const b = noteBlock(ctx, [AB_AP, BC_PC, `${tc(K.muted, '\\measuredangle ABC = \\measuredangle APC\\ ?')}`]);
    const q = b.mobs[2];
    S.notes = [S.notes[0], S.notes[1], q]; S.notesH = b.h;
    await ctx.play(cam(ctx, sidesSpec(ctx, b.h), { runTime: 0.6 }));
    // the two angles S.A.S. needs, unknown: gray wide arcs
    S.qWhole = [wholeArc(ctx, AB.B, AB.A, AB.C, K.muted), wholeArc(ctx, FIG.P, AB.A, AB.C, K.muted)];
    await ctx.play(AnimGroup([Write(q, { runTime: 0.8 }), ...S.qWhole.map((a) => a.show())]));
    await ctx.play(Indicate(S.qWhole.flatMap((a) => a.mobs), { scale: 1.12 }));
  });

  beat('one-triangle', {
    learn: 'The Isosceles Triangle Theorem turns equal sides into equal angles, but only inside one triangle. How could AB and AP be in one?',
    teach: 'Think: put AB and AP in one triangle',
    ask: 'The Isosceles Triangle Theorem turns equal sides into equal angles, but only inside one triangle. How could AB and AP become sides of one triangle?',
    answer: 'Join B to P: then AB and AP are two sides of △ABP, and BC and PC two sides of △CBP.',
  }, async (ctx) => {
    ctx.say();
    // the equal sides sit in different triangles
    await ctx.play(AnimGroup([S.abc.glow('AB'), S.apc.glow('AP')]));
    await ctx.wait(1.2);
  });

  beat('draw-bp', {
    learn: 'Join B to P. Now AB and AP are two sides of one triangle, △ABP, so it is isosceles. And on the other side, so is △CBP.',
    teach: 'Watch BP join B to P',
    ask: 'Why are △ABP and △CBP isosceles?',
    answer: 'In △ABP, AB = AP; in △CBP, BC = PC. Each has two equal sides.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([FadeOut(live(S.notes, S.qWhole.map((a) => a.mobs)), { runTime: 0.5 }), cam(ctx, PF(ctx), { runTime: 0.8 })]));
    for (const m of live(S.notes, S.qWhole.map((a) => a.mobs))) ctx.scene.remove(m);
    S.notes = S.qWhole = null;
    S.bp = new PathMob([AB.B, FIG.P], { stroke: K.text, width: sw(ctx) * ctx.uiScale, z: 9 });
    await ctx.play(Create(S.bp, { runTime: 1 }));
    S.shL = shade(ctx, [AB.A, AB.B, FIG.P]);
    await ctx.play(AnimGroup([FadeIn(S.shL, { runTime: 0.6 }), S.abc.glow('AB'), S.apc.glow('AP')]));
    S.shR = shade(ctx, [AB.C, AB.B, FIG.P]);
    await ctx.play(AnimGroup([FadeIn(S.shR, { runTime: 0.6 }), S.abc.glow('BC'), S.apc.glow('PC')]));
  });

  // the numbered angles at B and P: ∠1 = ∠ABP, ∠2 = ∠APB (on A's side of BP); ∠3 = ∠CBP, ∠4 = ∠CPB (on C's side)
  const B = AB.B, Pp = FIG.P, A_ = AB.A, C_ = AB.C;
  const ANG = { 1: [B, A_, Pp], 2: [Pp, A_, B], 3: [B, C_, Pp], 4: [Pp, C_, B] };
  const angNum = (ctx, k) => { const [v, p, q] = ANG[k]; return atHeading(ctx, String(k), v, FIG.bisector(v, p, q), ctx.narrow ? 40 : 46, { size: ctx.narrow ? 15 : 17 }); };
  const angArcs = (ctx, k, n, color) => { const [v, p, q] = ANG[k]; return arcMark(ctx, v, p, nudge(v, q, p, 3), n, color); };
  const SAY_12 = {
    eq12: 'Yes: ∠1 and ∠2 face the two equal sides of △ABP, so the Isosceles Triangle Theorem gives ∡1 = ∡2.',
    eqA: '∠BAP sits between the equal sides, so it faces neither of them. ∠1 and ∠2 face them, so ∡1 = ∡2 by the Isosceles Triangle Theorem.',
    nothing: '△ABP is isosceles, so the Isosceles Triangle Theorem applies: the angles facing its equal sides are equal, ∡1 = ∡2.',
  };
  beat('angles-12', {
    learn: '∠1 and ∠2 are the angles of △ABP at B and at P. What do we know about them? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'In △ABP, AB = AP. What does that tell us about ∠1 and ∠2?',
    answer: '∡1 = ∡2: they are the angles opposite the equal sides AP and AB, so the Isosceles Triangle Theorem makes them equal.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.shR, 0.4);
    S.shR = null;
    S.n12 = [angNum(ctx, 1), angNum(ctx, 2)];
    S.a12 = [angArcs(ctx, 1, 1, K.text), angArcs(ctx, 2, 1, K.text)];
    await ctx.play(AnimGroup([...S.a12.map((a) => a.show()), ...S.n12.map((m) => Write(m, { runTime: 0.5 }))]));
    const w = (S.opts = options(ctx, [
      { id: 'eq12', tex: true, text: '\\measuredangle 1 = \\measuredangle 2' }, { id: 'eqA', tex: true, text: '\\measuredangle 1 = \\measuredangle BAP' },
      { id: 'nothing', text: 'Nothing yet' },
    ]));
    await ctx.play(cam(ctx, PF(ctx, { ins: { bottom: w.inset().bottom } }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq12' });
    ctx.tint([...angT('1', K.lav), ...angT('2', K.lav)]); // their arcs turn lavender right after
    ctx.say(SAY_12[g], '∡1 = ∡2: opposite AP and AB');
    await ctx.play(w.reveal('eq12'));
    const lav = [angArcs(ctx, 1, 2, K.lav), angArcs(ctx, 2, 2, K.lav)];
    await ctx.play(AnimGroup([...S.a12.map((a) => a.hide()), ...lav.map((a) => a.show())]));
    S.a12 = lav;
    await ctx.play(Indicate(lav.flatMap((a) => a.mobs), { scale: 1.3 }));
  });

  beat('angles-34', {
    learn: '∠3 and ∠4 face the equal sides PC and BC of △CBP, so by the Isosceles Triangle Theorem again, ∡3 = ∡4.',
    teach: 'Watch ∠3 and ∠4 get marked',
    ask: 'Why is ∡3 = ∡4?',
    answer: '∠3 (at B) and ∠4 (at P) are the angles of △CBP opposite the equal sides PC and BC, so the Isosceles Triangle Theorem makes them equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.shL), { runTime: 0.5 }), cam(ctx, PF(ctx), { runTime: 0.8 })]));
    for (const m of live(S.shL)) ctx.scene.remove(m);
    S.opts = S.shL = null;
    S.shR = shade(ctx, [C_, B, Pp]);
    await ctx.play(AnimGroup([FadeIn(S.shR, { runTime: 0.6 }), S.abc.glow('BC'), S.apc.glow('PC')]));
    S.n34 = [angNum(ctx, 3), angNum(ctx, 4)];
    S.a34 = [angArcs(ctx, 3, 3, K.text), angArcs(ctx, 4, 3, K.text)];
    await ctx.play(AnimGroup([...S.a34.map((a) => a.show()), ...S.n34.map((m) => Write(m, { runTime: 0.5 }))]));
  });

  const ROWS2 = () => [
    { id: 'r6', s: '\\text{Draw }\\overline{BP}', r: TPO },
    { id: 'r7', s: tc(K.gold, 'AB = AP'), r: 'Substitution' },
    { id: 'r8', s: tc(K.lav, '\\measuredangle 1 = \\measuredangle 2'), r: 'Isosceles Triangle Theorem' },
    { id: 'r9', s: tc(K.pink, 'EF = PC'), r: CPCT },
    { id: 'r10', s: tc(K.pink, 'BC = PC'), r: 'Transitive property' },
    { id: 'r11', s: '\\measuredangle 3 = \\measuredangle 4', r: 'Isosceles Triangle Theorem' },
  ];
  beat('proof-p2', {
    learn: 'Page two: the sides that match, and the two isosceles triangles, each giving a pair of equal angles.',
    teach: 'Read rows 6 to 11',
    ask: 'Give the reason for each of rows 6 to 11.',
    answer: '6 Two points determine exactly one line; 7 Substitution (AP = DE put into AB = DE); 8 Isosceles Triangle Theorem; 9 Corresponding parts of congruent triangles are equal; 10 Transitive property; 11 Isosceles Triangle Theorem.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(live(S.shR), { runTime: 0.5 }));
    for (const m of live(S.shR)) ctx.scene.remove(m);
    S.shR = null;
    const t = (S.t = table(ctx, ROWS2(), 6));
    await ctx.play(AnimGroup([defOff(ctx, true), cam(ctx, pageSpec(ctx, t.ins, true), { runTime: 0.8 })]));
    const a = S.abc, p = S.apc;
    await showRows(ctx, t, ROWS2(), {
      r6: [Indicate(S.bp, { scale: 1.05 })], r7: [a.glow('AB'), p.glow('AP')], r8: [Indicate(S.a12.flatMap((x) => x.mobs), { scale: 1.3 })],
      r9: [p.glow('PC')], r10: [a.glow('BC'), p.glow('PC')], r11: [Indicate(S.a34.flatMap((x) => x.mobs), { scale: 1.3 })],
    });
  });

  // the equations above the figure in the last part of the proof: the two equal pairs add into one line; the two whole
  // angles are written under it, each as its own piece on the left (∡ABC, ∡APC) so that a substitution can lift it out
  const EQ_12 = tc(K.lav, '\\measuredangle 1 = \\measuredangle 2');
  const EQ_34 = '\\measuredangle 3 = \\measuredangle 4';
  const EQ_ADD = `${tc(K.lav, '\\measuredangle 1')} + \\measuredangle 3 = ${tc(K.lav, '\\measuredangle 2')} + \\measuredangle 4`;
  const WHOLE = [['\\measuredangle ABC', `{} = ${tc(K.lav, '\\measuredangle 1')} + \\measuredangle 3`], ['\\measuredangle APC', `{} = ${tc(K.lav, '\\measuredangle 2')} + \\measuredangle 4`]];
  const EQ_SUB = '\\measuredangle ABC = \\measuredangle APC';
  // a line made of two labels side by side, centered as one line at height y
  function splitLine(ctx, lhs, rhs, y) {
    const ui = ctx.uiScale, size = NOTE(ctx);
    const wl = W.measure(lhs, { tex: true, size: size * ui }).w, wr = W.measure(rhs, { tex: true, size: size * ui }).w;
    const x0 = centerX(ctx) - (wl + wr) / 2, o = { space: 'hud', align: 'left', size, color: K.text, z: 30 };
    return [new Label(lhs, Object.assign({ at: [x0, y] }, o)), new Label(rhs, Object.assign({ at: [x0 + wl, y] }, o))];
  }
  const eqSpec = (ctx, h) => PF(ctx, { ins: topIns(ctx, h), def: !ctx.narrow });
  beat('add', {
    learn: '∠ABC is made of ∠1 and ∠3, ∠APC of ∠2 and ∠4. So add the equal pairs: equals added to equals give equals (addition property).',
    teach: 'Watch ∡1 = ∡2 and ∡3 = ∡4 add',
    ask: 'Why is ∡1 + ∡3 = ∡2 + ∡4?',
    answer: 'Because ∡1 = ∡2 and ∡3 = ∡4: adding equals to equals gives equals (the addition property).',
  }, async (ctx) => {
    ctx.say();
    const b = noteBlock(ctx, [EQ_12, EQ_34]);
    // on a phone △DEF stays off until the last guess
    await ctx.play(AnimGroup([S.t.p.hide(), ctx.narrow ? E.Wait(0) : defOn(), cam(ctx, eqSpec(ctx, b.h), { runTime: 0.8 })]));
    S.t = null;
    const [l0, l1] = b.mobs;
    await ctx.play(AnimGroup([Write(l0, { runTime: 0.7 }), Indicate(S.a12.flatMap((x) => x.mobs), { scale: 1.3 })]));
    await ctx.play(AnimGroup([Write(l1, { runTime: 0.7 }), Indicate(S.a34.flatMap((x) => x.mobs), { scale: 1.3 })]));
    // the two lines add: ∡3 and ∡4 fly up from the second line into the first, and the plus signs appear
    const to = noteBlock(ctx, [EQ_ADD, EQ_34]).mobs[0];
    await ctx.play(TransformMatchingTex(l0, to, {
      extra: [l1], key: [['\\measuredangle 1', '\\measuredangle 1'], ['\\measuredangle 2', '\\measuredangle 2'], [null, '\\measuredangle 3'], [null, '\\measuredangle 4']], runTime: 1.4,
    }));
    await ctx.play(FadeOut(l1, { runTime: 0.5 }));
    ctx.scene.remove(l1);
    S.eqs = [to];
    await ctx.play(Succession([Indicate([...S.a12[0].mobs, ...S.a34[0].mobs], { scale: 1.3 }), Indicate([...S.a12[1].mobs, ...S.a34[1].mobs], { scale: 1.3 })]));
  });

  beat('whole', {
    learn: '$\\overline{BP}$ runs between the sides of ∠ABC, so ∡ABC = ∡1 + ∡3 (the Betweenness of Rays Theorem). Likewise ∡APC = ∡2 + ∡4.',
    teach: 'Watch the angle pairs combine',
    ask: 'Why is ∡1 + ∡3 the whole of ∡ABC?',
    answer: 'The ray from B through P lies between rays BA and BC, so by the Betweenness of Rays Theorem the two parts add up to the whole angle; the same at P.',
  }, async (ctx) => {
    ctx.say();
    const full = WHOLE.map(([l, r]) => `${l} ${r}`);
    const b = noteBlock(ctx, [EQ_ADD, ...full]);
    S.eqH = b.h;
    S.wl = [1, 2].map((k) => splitLine(ctx, ...WHOLE[k - 1], b.mobs[k].at[1]));
    await ctx.play(cam(ctx, eqSpec(ctx, b.h), { runTime: 0.8 }));
    S.whole = [wholeArc(ctx, B, A_, C_), wholeArc(ctx, Pp, A_, C_)];
    for (let k = 0; k < 2; k++) {
      await ctx.play(AnimGroup([S.whole[k].show(), ...S.wl[k].map((m) => Write(m, { runTime: 0.9 }))]));
      await ctx.play(Indicate([...S.whole[k].mobs, ...S.a12[k].mobs, ...S.a34[k].mobs], { scale: 1.12 }));
    }
  });

  beat('substitute', {
    learn: 'Put each whole angle in place of its sum: ∡ABC = ∡APC. Putting equals in place of equals is substitution.',
    teach: 'Watch the whole angles take over',
    ask: 'Why is ∡ABC = ∡APC?',
    answer: '∡ABC = ∡1 + ∡3 and ∡APC = ∡2 + ∡4, and the two sums are equal; putting each whole angle in place of its sum gives ∡ABC = ∡APC (substitution).',
  }, async (ctx) => {
    ctx.say();
    const full = WHOLE.map(([l, r]) => `${l} ${r}`);
    const to = noteBlock(ctx, [EQ_SUB, ...full]).mobs[0];
    await ctx.play(AnimGroup(S.wl.map((p) => Indicate(p[0], { scale: 1.15 }))));
    // each sum fades out, and its whole angle flies up from the line below into its place
    await ctx.play(TransformMatchingTex(S.eqs[0], to, {
      extra: [S.wl[0][0], S.wl[1][0]],
      key: [['\\measuredangle 1 + \\measuredangle 3', null], ['\\measuredangle 2 + \\measuredangle 4', null], [null, '\\measuredangle ABC'], [null, '\\measuredangle APC']],
      runTime: 1.4,
    }));
    S.eqs = [to];
    await ctx.play(Indicate(S.whole.flatMap((x) => x.mobs), { scale: 1.12 }));
  });

  beat('sas-again', {
    learn: '∠ABC lies between AB and BC; ∠APC between the sides equal to them. Two sides and the angle between: S.A.S., △ABC ≅ △APC.',
    teach: 'Watch △ABC and △APC match',
    ask: 'Why is △ABC ≅ △APC?',
    answer: 'AB = AP, ∡ABC = ∡APC and BC = PC: two sides and the angle between them, so S.A.S.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.abc.glow('AB'), S.apc.glow('AP')]));
    await ctx.play(Indicate(S.whole.flatMap((x) => x.mobs), { scale: 1.12 }));
    await ctx.play(AnimGroup([S.abc.glow('BC'), S.apc.glow('PC')]));
    await ctx.play(Indicate(live(S.abc.mobs, S.apc.mobs), { scale: 1.04 }));
  });

  const SAY_FIN = {
    third: 'Yes: △ABC and △DEF are each congruent to a third triangle, △APC, so they\'re congruent to each other.',
    sas: 'S.A.S. needs an angle of △ABC equal to one of △DEF, and we know none. The Third Triangle Theorem joins the two congruences.',
    refl: 'The reflexive property says a thing equals itself. Here two triangles are each congruent to △APC: the Third Triangle Theorem.',
  };
  const TWO = ['\\triangle ABC \\cong \\triangle APC', '\\triangle APC \\cong \\triangle DEF'], FIN = '\\triangle ABC \\cong \\triangle DEF';
  beat('final-guess', {
    learn: 'So △ABC ≅ △APC, and △APC ≅ △DEF. Which reason gives △ABC ≅ △DEF? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: '△ABC ≅ △APC and △APC ≅ △DEF. Which reason gives △ABC ≅ △DEF?',
    answer: 'The Third Triangle Theorem: two triangles congruent to a third triangle are congruent to each other.',
  }, async (ctx) => {
    ctx.say();
    // the angle marks have done their work: they step off (and come back for page three)
    S.angOff = live(...S.a12.map((x) => x.mobs), ...S.a34.map((x) => x.mobs), S.n12, S.n34, ...S.whole.map((x) => x.mobs));
    const eqs = live(S.eqs, S.wl);
    await ctx.play(FadeOut([...eqs, ...S.angOff], { runTime: 0.5 }));
    for (const m of eqs) ctx.scene.remove(m);
    S.eqs = S.wl = null;
    const b = topBlock(ctx, TWO.map((tex) => ({ tex, size: ctx.narrow ? 15 : 18 })));
    S.two = b.mobs;
    const w = (S.opts = options(ctx, [{ id: 'third', text: 'Third Triangle Theorem' }, { id: 'sas', text: 'S.A.S. Postulate' }, { id: 'refl', text: 'Reflexive property' }]));
    // on a phone △DEF stays off: the two lines carry the guess, and the figure keeps its room
    await ctx.play(AnimGroup([cam(ctx, PF(ctx, { def: !ctx.narrow, ins: merge(topIns(ctx, b.h), { bottom: w.inset().bottom }) }), { runTime: 0.8 }), ctx.narrow ? E.Wait(0) : defOn()]));
    await ctx.play(LaggedStart(S.two.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'third' });
    ctx.say(SAY_FIN[g], 'The Third Triangle Theorem');
    await ctx.play(w.reveal('third'));
    await ctx.play(Indicate(live(S.apc.mobs), { scale: 1.05, runTime: 1.5 }));
    // the chain: △APC leaves the first line, and the △DEF of the second flies up into its place
    const to = topBlock(ctx, [{ tex: FIN, size: ctx.narrow ? 15 : 18 }, { tex: TWO[1], size: ctx.narrow ? 15 : 18 }]).mobs[0];
    await ctx.play(TransformMatchingTex(S.two[0], to, { extra: [S.two[1]], key: [['\\triangle APC', null], [null, '\\triangle DEF']], runTime: 1.3 }));
    await ctx.play(FadeOut(S.two[1], { runTime: 0.5 }));
    ctx.scene.remove(S.two[1]);
    S.two = [to];
  });

  const ROWS3 = (narrow) => [
    { id: 'r12', s: EQ_ADD, r: 'Addition property' },
    { id: 'r13', s: narrow ? `\\begin{gathered}\\measuredangle ABC = ${tc(K.lav, '\\measuredangle 1')} + \\measuredangle 3\\\\ \\measuredangle APC = ${tc(K.lav, '\\measuredangle 2')} + \\measuredangle 4\\end{gathered}` : `\\measuredangle ABC = ${tc(K.lav, '\\measuredangle 1')} + \\measuredangle 3,\\ \\measuredangle APC = ${tc(K.lav, '\\measuredangle 2')} + \\measuredangle 4`, r: 'Betweenness of Rays Theorem' },
    { id: 'r14', s: EQ_SUB, r: 'Substitution' },
    { id: 'r15', s: '\\triangle ABC \\cong \\triangle APC', r: 'S.A.S. Postulate' },
    { id: 'r16', s: '\\triangle ABC \\cong \\triangle DEF', r: 'Third Triangle Theorem' },
  ];
  beat('proof-p3', {
    learn: 'Page three: the angles add up, S.A.S. matches △ABC with △APC, and the Third Triangle Theorem finishes the job.',
    teach: 'Read rows 12 to 16',
    ask: 'Give the reason for each of rows 12 to 16.',
    answer: '12 Addition property; 13 Betweenness of Rays Theorem; 14 Substitution; 15 S.A.S. Postulate; 16 Third Triangle Theorem.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.two), { runTime: 0.5 })]));
    for (const m of live(S.two)) ctx.scene.remove(m);
    S.opts = S.two = null;
    const t = (S.t = table(ctx, ROWS3(ctx.narrow), 12));
    const back = S.angOff || [];
    S.angOff = null;
    await ctx.play(AnimGroup([defOff(ctx, true), cam(ctx, pageSpec(ctx, t.ins, true), { runTime: 0.8 }), ...(back.length ? [FadeIn(back, { runTime: 0.6 })] : [])]));
    const a = S.abc, p = S.apc, d = S.def;
    await showRows(ctx, t, ROWS3(ctx.narrow), {
      r12: [Indicate([...S.a12.flatMap((x) => x.mobs), ...S.a34.flatMap((x) => x.mobs)], { scale: 1.3 })],
      r13: [Indicate(S.whole.flatMap((x) => x.mobs), { scale: 1.12 })], r14: [Indicate(S.whole.flatMap((x) => x.mobs), { scale: 1.12 })],
      r15: [Indicate(live(a.mobs, p.mobs), { scale: 1.04 })], r16: [Indicate(live(a.mobs, d.mobs), { scale: 1.04 })],
    });
  });

  // ================================================================== move it and watch: the same steps for every shape
  // B is dragged inside FIG.B_RANGE (BP always crosses AC between A and C); P, the copy △APC, BP, the numbered angles' arcs
  // and the two readings at the top follow
  const LIVE_SPEC = (ins) => { const r = FIG.B_RANGE; return { x0: AB.A[0], x1: AB.C[0], y0: -r[3], y1: r[3], lp: 30, rp: 30, tp: 30, bp: 44, ins }; };
  const LIVE_SPAN = 1.5; // how far (world units, across plus up and down) B must have been dragged before Continue opens
  const LIVE_DONE = 'For every shape where BP crosses AC, the same steps go through: two isosceles triangles, and ∡ABC = ∡APC every time.';
  beat('any-shape', {
    learn: 'Did the proof need this particular triangle? Drag the white dot at B to reshape △ABC, and watch ∡ABC and ∡APC at the top.',
    teach: 'Drag the white dot at B to reshape △ABC',
    ask: 'As B moves, the copy △APC and the two isosceles triangles follow. What stays true?',
    answer: 'AB = AP and BC = PC, so the two isosceles triangles are always there, and ∡ABC = ∡APC every time: wherever BP crosses AC, the steps of the proof never used the shape.',
  }, async (ctx) => {
    await wipe(ctx);
    S.abc = S.def = S.defOff = S.angOff = S.apc = S.pLab = S.rayArc = S.bp = S.a12 = S.a34 = S.n12 = S.n34 = S.whole = S.t = null;
    ctx.say();
    const ui = ctx.uiScale, st = { b: AB.B.slice() }, f = () => FIG.proofAt(st.b);
    const deg = (v) => `${Math.round(v)}°`;
    const read = () => { const o = f(); return `∡ABC = ${deg(FIG.angleAt(o.B, o.A, o.C))}\u2003\u2003∡APC = ${deg(FIG.angleAt(o.P, o.A, o.C))}`; };
    const size = ctx.narrow ? 15 : 17, h = W.measure(read(), { size: size * ui }).h;
    camNow(ctx, LIVE_SPEC(topIns(ctx, h)));
    const abc = tri(ctx, AB), apc = tri(ctx, FIG.APC, { omit: ['CA'], labels: { A: '', C: '' } });
    const bp = new PathMob([AB.B, FIG.P], { stroke: K.text, width: sw(ctx) * ui, z: 9 });
    bp.addUpdater(() => { const o = f(); bp.pts = [o.B, o.P]; });
    // the four numbered angles, as their arcs: [vertex, the far corner, the other end of BP]
    const L = { 1: () => [f().B, f().A, f().P], 2: () => [f().P, f().A, f().B], 3: () => [f().B, f().C, f().P], 4: () => [f().P, f().C, f().B] };
    const liveArc = (k, n, color) => arcMark(ctx, () => L[k]()[0], () => L[k]()[1], () => { const [v, p, q] = L[k](); return nudge(v, q, p, 3); }, n, color);
    const arcs = [liveArc(1, 2, K.lav), liveArc(2, 2, K.lav), liveArc(3, 3, K.text), liveArc(4, 3, K.text)];
    const reading = T(read(), [centerX(ctx), topY(ctx) + h / 2], { size });
    S.live = { abc, apc, bp, arcs, reading };
    await ctx.play(AnimGroup([abc.show({ runTime: 0.8 }), apc.show({ runTime: 0.8 }), Create(bp, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([
      abc.mark('AB', { n: 1, color: K.gold }), abc.mark('BC', { n: 2, color: K.pink }), abc.mark('CA', { n: 3, color: K.violet }),
      apc.mark('AP', { n: 1, color: K.gold }), apc.mark('PC', { n: 2, color: K.pink }), ...arcs.map((a) => a.show()),
    ]));
    await ctx.play(Write(reading, { runTime: 0.6 }));
    let x0 = st.b[0], x1 = st.b[0], y0 = st.b[1], y1 = st.b[1], told = false;
    const span = () => (x1 - x0) + (y1 - y0);
    const w = (S.drag = W.dragPoint(ctx.scene, AB.B.slice(), { bounds: FIG.B_RANGE, label: 'The white dot at B: drag it to reshape the triangle' }));
    w.on((v) => {
      if (!v) return;
      st.b = v.slice();
      const o = f();
      abc.setVerts({ B: o.B }); apc.setVerts({ P: o.P });
      reading.setContent(read());
      x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]);
      if (!told && span() >= LIVE_SPAN) {
        told = true;
        try { ctx.say(LIVE_DONE, 'Same steps wherever BP crosses AC'); } catch (e) { /* the beat changed */ }
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    await ctx.explore({ done: () => span() >= LIVE_SPAN, progress: () => Math.min(1, span() / LIVE_SPAN) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the theorem
  const SSS = 'If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent.';
  const thmBlock = (ctx) => topBlock(ctx, [{ text: 'S.S.S. Congruence Theorem', size: ctx.narrow ? 16 : 19, color: K.truth }, { text: SSS, size: ctx.narrow ? 15 : 18, gap: 4 }], { maxW: 680 });
  beat('theorem', {
    learn: 'Proved: the S.S.S. Congruence Theorem. Three pairs of equal sides are enough to make two triangles congruent; no angles needed.',
    teach: 'Read the S.S.S. Congruence Theorem',
    ask: 'State the S.S.S. Congruence Theorem.',
    answer: 'If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent.',
  }, async (ctx) => {
    await wipe(ctx);
    S.live = S.drag = null;
    ctx.say();
    const b = thmBlock(ctx);
    S.thm = b.mobs;
    const d = ctx.narrow ? FIG.shift(FIG.DEF_NARROW, [1.5, 3]) : FIG.DEF_WIDE;
    const ys = [0, 3, d.D[1], d.E[1], d.F[1]], xs = [-3, 2, d.D[0], d.E[0], d.F[0]];
    camNow(ctx, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lp: 30, rp: 30, tp: 30, bp: 34, ins: topIns(ctx, b.h) });
    await ctx.play(Succession([Write(S.thm[0], { runTime: 0.6 }), Write(S.thm[1], { runTime: 1.8 })]));
    const abc = tri(ctx, AB), def = tri(ctx, d);
    S.thmFigs = [abc, def];
    await ctx.play(AnimGroup([abc.show({ runTime: 1 }), def.show({ runTime: 1 })]));
    await ctx.play(LaggedStart([
      AnimGroup([abc.mark('AB', { n: 1, color: K.gold }), def.mark('DE', { n: 1, color: K.gold })]),
      AnimGroup([abc.mark('BC', { n: 2, color: K.pink }), def.mark('EF', { n: 2, color: K.pink })]),
      AnimGroup([abc.mark('CA', { n: 3, color: K.violet }), def.mark('FD', { n: 3, color: K.violet })]),
    ], { lagRatio: 0.6 }));
  });

  // ================================================================== three equal angles are not enough
  const LG = FIG.LEG;
  // △LEG and △ION side by side; on a phone, △ION under △LEG
  const AAA_SPEC = (ctx, ins) => {
    const IO = FIG.aaaAt(ctx.narrow).ION, pts = [...Object.values(LG), ...Object.values(IO)];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lp: 30, rp: 30, tp: 30, bp: 34, ins };
  };
  // the three angle pairs: △LEG's vertex, △ION's vertex, the number of arcs, the color
  const AAA_PAIRS = [['L', 'I', 1, K.teal], ['E', 'O', 2, K.lav], ['G', 'N', 3, K.text]];
  beat('aaa-fig', {
    learn: 'What about angles alone? Here is △LEG, its angles marked with one, two and three arcs: ∡L = 40°, ∡E = 60° and ∡G = 80°.',
    teach: 'Look at the arcs on △LEG',
    ask: 'What are the three angles of △LEG?',
    answer: '∡L = 40°, ∡E = 60° and ∡G = 80°, marked with one, two and three arcs.',
  }, async (ctx) => {
    await wipe(ctx);
    S.thm = S.thmFigs = null;
    ctx.tint([...angT('L', K.teal), ...angT('E', K.lav)]); // their arcs draw teal and lavender here (∠G's white)
    ctx.say();
    // the camera leaves room for a second triangle, which only comes after the guess
    camNow(ctx, AAA_SPEC(ctx));
    const leg = (S.leg = tri(ctx, LG));
    await ctx.play(leg.show({ runTime: 1 }));
    await ctx.play(LaggedStart(AAA_PAIRS.map(([a, , n, c]) => leg.mark(a, { n, color: c, recolor: false })), { lagRatio: 0.6 }));
  });

  const SAY_AAA = {
    notnec: 'Right: △ION has the same three angles, but it is △LEG enlarged 1.6 times. Longer sides: not congruent.',
    yes: 'No: △ION has the same three angles but is △LEG enlarged 1.6 times, so its sides are longer.',
  };
  beat('aaa-guess', {
    learn: 'If another triangle has these same three angles, must it be congruent to △LEG? Tap one of the two boxes below, then ›.',
    teach: 'Tap one of the two boxes, then ›',
    ask: 'Another triangle has the same three angles as △LEG. Must it be congruent to △LEG?',
    answer: 'Not necessarily: △ION has the same angles but is △LEG enlarged 1.6 times. The angles match but the sides don\'t, so they are not congruent.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'notnec', text: 'Not necessarily' }]));
    await ctx.play(cam(ctx, AAA_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'notnec' });
    ctx.say(SAY_AAA[g], 'Not necessarily: △ION is larger');
    await ctx.play(w.reveal('notnec'));
    // △ION, the same three angles and 1.6 times as large, draws with matching arcs
    const ion = (S.ion = tri(ctx, FIG.aaaAt(ctx.narrow).ION));
    await ctx.play(ion.show({ runTime: 1 }));
    await ctx.play(LaggedStart(AAA_PAIRS.map(([, b, n, c]) => ion.mark(b, { n, color: c, recolor: false })), { lagRatio: 0.4 }));
    // a tracing of △LEG laid on △ION: it falls well short
    const c = (S.legCopy = S.leg.copy());
    await ctx.play(c.show({ runTime: 0.4 }));
    await ctx.play(c.moveTo(FIG.aaaAt(ctx.narrow).LEG_ON_ION, { runTime: 1.6 }));
    await ctx.play(Indicate(live(c.mobs), { scale: 1.05 }));
  });

  // the three ways, and three equal angles crossed out
  const WAYS = [
    { id: 'sas', name: 'S.A.S.', marks: [['XY', 1, K.gold], ['XZ', 2, K.pink], ['X', 1, K.teal]] },
    { id: 'asa', name: 'A.S.A.', marks: [['X', 1, K.teal], ['Y', 2, K.lav], ['XY', 1, K.gold]] },
    { id: 'sss', name: 'S.S.S.', marks: [['XY', 1, K.gold], ['YZ', 2, K.pink], ['ZX', 3, K.violet]] },
    { id: 'aaa', name: 'three angles', marks: [['X', 1, K.teal], ['Y', 2, K.lav], ['Z', 3, K.text]] },
  ];
  const waysSpec = (ctx) => {
    const at = FIG.waysAt(ctx.narrow), xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
    return { x0: Math.min(...xs) - 0.2, x1: Math.max(...xs) + 6.2, y0: Math.min(...ys), y1: Math.max(...ys) + 2.1, lp: 20, rp: 20, tp: 20, bp: 44 };
  };
  beat('three-ways', {
    learn: 'So there are three ways to prove triangles congruent: S.A.S., A.S.A. and S.S.S. Matching all three angles is not one of them.',
    teach: 'Compare the three ways',
    ask: 'Name the three ways to prove two triangles congruent so far. Why isn\'t "three equal angles" one of them?',
    answer: 'S.A.S., A.S.A. and S.S.S. Three equal angles fix the shape but not the size, as △LEG and △ION show.',
  }, async (ctx) => {
    await wipe(ctx);
    S.leg = S.ion = S.legCopy = S.opts = null;
    ctx.say();
    camNow(ctx, waysSpec(ctx));
    const at = FIG.waysAt(ctx.narrow), ui = ctx.uiScale;
    S.ways = WAYS.map((wy, k) => {
      const [a, b] = FIG.wayPair(wy.id, at[k]);
      const f1 = tri(ctx, a, { labels: false }), f2 = tri(ctx, b, { labels: false });
      const aaa = wy.id === 'aaa', cx = (a.X[0] + b.Y[0]) / 2;
      const name = new Label(aaa ? '\\text{three angles}' : `\\text{${wy.name}}`, { at: [cx, at[k][1]], dy: 24 * ui, size: ctx.narrow ? 15 : 18, color: aaa ? K.muted : K.truth, z: 26 });
      const cross = aaa ? [new PathMob([[a.X[0] - 0.2, at[k][1] - 0.3], [b.Y[0] + 0.2, at[k][1] + 2.3]], { stroke: K.muted, width: 2 * ui, z: 20 }),
        new PathMob([[a.X[0] - 0.2, at[k][1] + 2.3], [b.Y[0] + 0.2, at[k][1] - 0.3]], { stroke: K.muted, width: 2 * ui, z: 20 })] : [];
      return { f1, f2, name, cross, marks: wy.marks };
    });
    for (const w of S.ways) {
      await ctx.play(AnimGroup([w.f1.show({ runTime: 0.6 }), w.f2.show({ runTime: 0.6 })]));
      await ctx.play(AnimGroup(w.marks.flatMap(([key, n, c]) => [w.f1.mark(key, { n, color: c, recolor: key.length === 2 }), w.f2.mark(key, { n, color: c, recolor: key.length === 2 })])));
      await ctx.play(Write(w.name, { runTime: 0.5 }));
      if (w.cross.length) await ctx.play(Succession(w.cross.map((m) => Create(m, { runTime: 0.4 }))));
    }
  });

  // ================================================================== your turn: the four-sided figure HORD
  const HD = FIG.HORD, Ept = FIG.E;
  const HORD_SPEC = (ins) => ({ x0: HD.O[0], x1: HD.D[0], y0: HD.R[1], y1: HD.H[1], lp: 34, rp: 34, tp: 30, bp: 30, ins });
  const HGIVEN = { tex: `${tc(K.muted, '\\text{Given: }')}${tc(K.gold, 'HO = HD')},\\ ${tc(K.pink, 'OR = DR')}`, size: 0 };
  // the given line at the top, and under it the lines of the reasoning so far (k steps)
  const hordTop = (ctx, k) => topBlock(ctx, [Object.assign({}, HGIVEN, { size: ctx.narrow ? 15 : 18 }), ...ytLines(ctx, k)]);
  beat('hord-fig', {
    learn: 'Your turn. In the figure HORD, the ticks show two pairs of equal sides. E is where $\\overline{HR}$ crosses $\\overline{OD}$.',
    teach: 'Look at the four-sided figure HORD',
    ask: 'What is given about the figure HORD?',
    answer: 'HO = HD and OR = DR; the segments HR and OD cross at E, so E lies between O and D.',
  }, async (ctx) => {
    await wipe(ctx);
    S.ways = null;
    // the gold and pink pairs draw here; DE is no longer the proof's gold side
    ctx.tint([...sidesT(['HO', 'HD'], K.gold), ...sidesT(['OR', 'DR'], K.pink), ['DE', null], ['ED', null]]);
    ctx.say();
    const top = hordTop(ctx, 0);
    S.ytTop = top.mobs;
    camNow(ctx, HORD_SPEC(topIns(ctx, top.h)));
    const ui = ctx.uiScale;
    const hor = (S.hor = tri(ctx, { H: HD.H, O: HD.O, R: HD.R })), hdr = (S.hdr = tri(ctx, { H: HD.H, D: HD.D, R: HD.R }, { omit: ['RH'], labels: { H: '', R: '' } }));
    S.od = new PathMob([HD.O, HD.D], { stroke: K.text, width: sw(ctx) * ui, z: 9 });
    S.eDot = new Dot(Ept, { r: 4, z: 14 });
    S.eLab = atHeading(ctx, 'E', Ept, -40, 20, { size: ctx.narrow ? 17 : 19 });
    await ctx.play(AnimGroup([hor.show({ runTime: 1 }), hdr.show({ runTime: 1 })]));
    await ctx.play(AnimGroup([hor.mark('HO', { n: 1, color: K.gold }), hdr.mark('HD', { n: 1, color: K.gold })]));
    await ctx.play(AnimGroup([hor.mark('OR', { n: 2, color: K.pink }), hdr.mark('DR', { n: 2, color: K.pink })]));
    await ctx.play(Create(S.od, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.eDot, { runTime: 0.4 }), Write(S.eLab, { runTime: 0.4 })]));
    await ctx.play(Write(S.ytTop[0], { runTime: 0.8 }));
  });

  const SAY_YT = {
    yes: 'Yes: S.S.S. gives △HOR ≅ △HDR, so ∡OHE = ∡DHE. Then S.A.S. gives △HOE ≅ △HDE, so OE = DE.',
    no: 'It must be: two congruences in a row force OE = DE. The next steps show them.',
    cant: 'Measuring would only show this drawing. The given facts already decide it; the next steps show how.',
  };
  beat('your-turn', {
    learn: 'Must E be the midpoint of $\\overline{OD}$, halfway from O to D? Tap one of the three boxes, then\u00a0›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'HO = HD and OR = DR. Must E be the midpoint of OD?',
    answer: 'Yes: S.S.S. gives △HOR ≅ △HDR, so ∡OHE = ∡DHE; then S.A.S. gives △HOE ≅ △HDE, so OE = DE. No measuring is needed.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, it must be' }, { id: 'no', text: 'No' }, { id: 'cant', text: 'Can\'t tell without measuring' }], { markWrong: true }));
    await ctx.play(cam(ctx, HORD_SPEC(merge(topIns(ctx, hordTop(ctx, 0).h), { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'yes' }));
    ctx.say(SAY_YT[g], 'Yes: E must be the midpoint');
    await ctx.play(w.reveal('yes'));
    await ctx.play(Indicate(live(S.eDot, S.eLab), { scale: 1.4, runTime: 1.5 })); // the point the question is about
  });

  const WHY_CANT = 'No measuring needed. OE and DE are sides of △HOE and △HDE; S.A.S. matches those two once their angles at H are equal.';
  const YT_NEED = 'Why? OE and DE are sides of △HOE and △HDE. S.A.S. can match those two once their angles at H are shown equal.';
  beat('yt-need', {
    learn: YT_NEED,
    teach: 'Look at △HOE and △HDE',
    ask: 'To show OE = DE, which two triangles could we match, and what does S.A.S. need there?',
    answer: '△HOE and △HDE: HO = HD is given and HE is shared, so S.A.S. needs only the angles at H to be equal, ∡OHE = ∡DHE.',
  }, async (ctx) => {
    if (S.ytPick === 'cant') ctx.say(WHY_CANT, 'Look at △HOE and △HDE'); else ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(cam(ctx, HORD_SPEC(topIns(ctx, hordTop(ctx, 0).h)), { runTime: 0.8 }));
    S.shY = [shade(ctx, [HD.H, HD.O, Ept]), shade(ctx, [HD.H, HD.D, Ept])];
    await ctx.play(AnimGroup([FadeIn(S.shY, { runTime: 0.6 }), Indicate(live(S.eDot, S.eLab), { scale: 1.3 })]));
    // the two angles at H, not known yet: gray arcs
    const Hp = HD.H, rpx = ctx.narrow ? 30 : 36;
    S.hArcs = [arcMark(ctx, Hp, HD.O, nudge(Hp, HD.R, HD.O, 9), 1, K.muted, { rpx }), arcMark(ctx, Hp, HD.D, nudge(Hp, HD.R, HD.D, 9), 1, K.muted, { rpx })];
    await ctx.play(LaggedStart(S.hArcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(Indicate(S.hArcs.flatMap((a) => a.mobs), { scale: 1.3 }));
  });

  // step k's lines at the top: one line a step, or two on a phone (the congruence, then what it gives)
  const YT = [
    ['\\triangle HOR \\cong \\triangle HDR\\ \\ (\\text{S.S.S.})', tc(K.teal, '\\measuredangle OHE = \\measuredangle DHE')],
    ['\\triangle HOE \\cong \\triangle HDE\\ \\ (\\text{S.A.S.})', tc(K.truth, 'OE = DE')],
  ];
  const ytLines = (ctx, k) => YT.slice(0, k).flatMap(([c, r]) => (ctx.narrow ? [c, r] : [`${c}\\quad ${r}`]))
    .map((tex, i) => ({ tex, size: ctx.narrow ? 15 : 18, gap: ctx.narrow ? (i % 2 === 0 ? 10 : 2) : 6 }));
  beat('your-turn-why', {
    learn: 'Step one: two given pairs and the shared HR give △HOR ≅ △HDR (S.S.S.). Corresponding parts: ∡OHE = ∡DHE, as E is on HR.',
    teach: 'Watch S.S.S. match △HOR and △HDR',
    ask: 'Why is ∡OHE = ∡DHE?',
    answer: 'HO = HD, OR = DR and HR = HR give △HOR ≅ △HDR by S.S.S.; ∠OHR and ∠DHR are corresponding angles, so they are equal, and since E lies on HR they are ∠OHE and ∠DHE.',
  }, async (ctx) => {
    ctx.tint([['HR', K.violet], ['RH', K.violet], ...angT('OHE', K.teal), ...angT('DHE', K.teal)]); // HR turns violet, the arcs at H draw teal
    ctx.say();
    // the gray question gives way to step one
    await fadeAway(ctx, [S.shY, S.hArcs.map((a) => a.mobs)], 0.5);
    S.shY = S.hArcs = null;
    const b = hordTop(ctx, 1);
    const fresh1 = b.mobs.slice(S.ytTop.length);
    S.ytTop = [...S.ytTop, ...fresh1];
    await ctx.play(cam(ctx, HORD_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    S.shY = [shade(ctx, [HD.H, HD.O, HD.R]), shade(ctx, [HD.H, HD.D, HD.R])];
    // the shared side HR: violet, its ticks below E so they stay clear of E's dot and label
    S.hrTicks = CH4.ticks(ctx.scene, Ept, HD.R, 3, { color: K.violet });
    await ctx.play(AnimGroup([FadeIn(S.shY, { runTime: 0.6 }), S.hor.color('RH', K.violet), S.hrTicks.show()]));
    await ctx.play(LaggedStart(fresh1.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
    const Hp = HD.H;
    S.hArcs = [arcMark(ctx, Hp, HD.O, nudge(Hp, HD.R, HD.O, 9), 1, K.teal, { rpx: ctx.narrow ? 30 : 36 }), arcMark(ctx, Hp, HD.D, nudge(Hp, HD.R, HD.D, 9), 1, K.teal, { rpx: ctx.narrow ? 30 : 36 })];
    await ctx.play(LaggedStart(S.hArcs.map((a) => a.show()), { lagRatio: 0.5 }));
  });

  beat('midpoint', {
    learn: 'Step two: △HOE ≅ △HDE by S.A.S. (a given pair, the angles at H, the shared HE). So OE = DE: E is the midpoint.',
    teach: 'Watch S.A.S. match △HOE and △HDE',
    ask: 'Why is OE = DE?',
    answer: 'HO = HD, ∡OHE = ∡DHE and HE = HE give △HOE ≅ △HDE by S.A.S.; OE and DE are corresponding sides, so they are equal and E is the midpoint of OD.',
  }, async (ctx) => {
    ctx.tint([...sidesT(['OE', 'DE'], K.truth)]); // the two halves draw blue here
    ctx.say();
    await ctx.play(FadeOut(live(S.shY), { runTime: 0.5 }));
    for (const m of live(S.shY)) ctx.scene.remove(m);
    const b = hordTop(ctx, 2);
    const had = S.ytTop.length, fresh = b.mobs.slice(had);
    S.ytTop = [...S.ytTop, ...fresh];
    await ctx.play(cam(ctx, HORD_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    S.shY = [shade(ctx, [HD.H, HD.O, Ept]), shade(ctx, [HD.H, HD.D, Ept])];
    await ctx.play(FadeIn(S.shY, { runTime: 0.6 }));
    await ctx.play(LaggedStart(fresh.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
    const ui = ctx.uiScale, o = { stroke: K.truth, width: 4 * ui, z: 12 };
    S.halves = [new PathMob([HD.O, Ept], o), new PathMob([Ept, HD.D], o)];
    S.halfTicks = [CH4.ticks(ctx.scene, HD.O, Ept, 1, { color: K.truth, width: 2 * ui }), CH4.ticks(ctx.scene, Ept, HD.D, 1, { color: K.truth, width: 2 * ui })];
    await ctx.play(AnimGroup([...S.halves.map((m) => Create(m, { runTime: 0.8 })), ...S.halfTicks.map((t) => t.show())]));
    await ctx.play(Indicate([S.eDot, S.eLab], { scale: 1.5 }));
  });

  // ================================================================== back to the kite
  beat('resolve', {
    learn: 'Back to the kite: each triangle\'s three sides fix its shape, by S.S.S. So a frame made of triangles can\'t fold.',
    teach: 'Look at one cell\'s three sides',
    ask: 'Why does a kite built of triangles keep its shape?',
    answer: 'Each cell\'s three sides fix its shape (S.S.S.: another triangle with the same sides would be congruent to it), so no cell can fold, and neither can the frame.',
  }, async (ctx) => {
    await wipe(ctx);
    S.hor = S.hdr = S.hrTicks = S.od = S.eDot = S.eLab = S.ytTop = S.shY = S.hArcs = S.halves = S.halfTicks = null;
    ctx.say();
    camNow(ctx, KITE_SPEC());
    const k = (S.kite = kiteMobs(ctx)), ui = ctx.uiScale;
    await ctx.play(drawKite(k));
    // one cell lights up, its three sides marked
    const c = k.cells[1];
    const sidePts = (i) => [() => c.corners()[i], () => c.corners()[(i + 1) % 3]];
    const tks = [[0, 1, K.gold], [1, 2, K.pink], [2, 3, K.violet]].map(([i, n, col]) => CH4.ticks(ctx.scene, ...sidePts(i), n, { color: col, width: 2 * ui }));
    // the camera closes in on the lit cell while its three sides get their marks, and stays on it
    const xs = c.c.tri.map((p) => p[0]), ys = c.c.tri.map((p) => p[1]);
    const CELL = { x0: Math.min(...xs) - 0.7, x1: Math.max(...xs) + 0.7, y0: Math.min(...ys) - 0.7, y1: Math.max(...ys) + 0.7, lp: 16, rp: 16, tp: 16, bp: 16 };
    await ctx.play(AnimGroup([E.Transform(c.tri, { fillOpacity: 0.3 }, { runTime: 0.6 }), cam(ctx, CELL, { runTime: 1.2 })]));
    await ctx.play(LaggedStart(tks.map((t) => t.show()), { lagRatio: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(Indicate(live(c.tri), { scale: 1.08 }));
  });

  const KEEP = [
    'S.S.S. Congruence Theorem: if the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent.',
    'So a triangle\'s three sides fix its shape: a triangle is rigid, a four-sided frame is not.',
    'Three ways to prove triangles congruent: S.A.S., A.S.A. and S.S.S. Three pairs of equal angles are not enough.',
    'A side that two triangles share is equal to itself, so it counts as a pair of equal sides.',
  ];
  beat('takeaway', {
    learn: 'What to keep: three pairs of equal sides make two triangles congruent. That\'s why a triangle, unlike a square, can\'t change shape.',
    teach: 'What to keep from this lesson',
    ask: 'What does the S.S.S. Congruence Theorem say, and what does it explain?',
    answer: 'Two triangles with three pairs of equal sides are congruent. So a triangle\'s sides fix its shape, which is why triangles are rigid and four-sided frames are not.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.kite = null;
    ctx.say();
    const rows = numbered(ctx, KEEP, { size: ctx.narrow ? 14 : 18 });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: a straightedge and a compass
  const TEASE = {
    learn: 'Next: Euclid drew with two tools only, a straightedge (a ruler without marks) and a compass (for circles). What can they draw?',
    teach: 'Next: Constructions',
    ask: 'What could you draw with only a straightedge and a compass?',
    answer: 'The next lesson shows it: lines through two points and circles about a point, and from them copies of segments, angles and whole triangles.',
  };
  beat('teaser', TEASE, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const name = 'Next: Constructions', size = n ? 17 : 20;
    const titled = n || ui === 1;
    const th = titled ? W.measure(name, { size: size * ui }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th / 2], { size }) : null;
    camNow(ctx, { x0: -4.5, x1: 4.5, y0: -2.2, y1: 3, lp: 20, rp: 20, tp: 20, bp: 20, ins: topIns(ctx, th + 8 * ui) });
    if (S.next) await ctx.play(Write(S.next, { runTime: 0.8 }));
    const se = CH4.straightedge(ctx.scene, { at: [0, -1.5], len: 8, deg: 0 });
    const ln = se.draw([-4, -1.5], [4, -1.5], { runTime: 1.2 });
    await ctx.play(ln.anim);
    const cp = CH4.compass(ctx.scene, { at: [0, -1.5], r: 2.4, heading: 170, leg: 3.4 });
    await ctx.play(cp.show());
    const a = cp.arc(170, 10, { color: K.muted, runTime: 1.6 });
    await ctx.play(a.anim);
    S.tools = { se, cp };
  });

  root.LESSON = { title: 'The S.S.S. Congruence Theorem', beats };
})(window);
