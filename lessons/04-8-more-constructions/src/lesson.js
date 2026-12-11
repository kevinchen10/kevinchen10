// "More Constructions": the opening quote, then 42 beats, written for someone meeting the topic for the first time: every
// point and tool is on screen before it is named or asked about, one idea per beat, a reason after each step, and every
// extra line or trick is first needed, then posed as a question, then built.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (rusty) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): construction arcs gray 1.5 px; the rusted compass white with gray speckles. Equidistant hunt:
// PA and PB white, gold while they are equal; dropped marks and the perpendicular bisector blue. Proof: CA = CB gold (1 tick),
// DA = DB pink (2 ticks), the shared CD and CE violet (3 ticks), ∡1 = ∡2 teal (1 arc), right angles white squares, AE = BE and
// line CD blue once proved. Angle bisection: AB = AC gold, BD = CD pink, AD violet, the two halves teal. △TUG: the bisector of
// ∠G and its foot teal, the midpoint white. Rusted-compass trick: the cut pieces AA′ = BB′ gold, the halves A′M = B′M pink,
// AM = BM blue. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8', violet: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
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
  const LBL = (ctx) => (ctx.narrow ? 17 : 19);
  const later = (fn) => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* the learner has moved on */ } };
  const pt = (p) => (typeof p === 'function' ? p() : p);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
    for (const k of Object.keys(S)) if (k !== 'hookPick' && k !== 'equiPick' && k !== 'ytPick') delete S[k];
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) m.scene.remove(m);
  }
  const fadeAnim = (mobs, runTime = 0.5) => { const l = live(mobs); return l.length ? FadeOut(l, { runTime }) : E.Wait(0); };
  const drop = (mobs) => { for (const m of live(mobs)) m.scene.remove(m); };
  const mobsOf = (x) => (x && x.mobs ? x.mobs : x);

  // ---------------------------------------------------------------- caption colors
  // The tints in force are exactly those of the last call: every pattern used before and not listed now is removed.
  const USED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...USED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    for (const p of keep) USED.add(p);
    ctx.tint([...rm, ...list]);
  }
  const segs = (ids, c) => ids.map((id) => [id, c]);
  const angs = (ids, c) => ids.flatMap((id) => [[`∠${id}`, c], [`∡${id}`, c], [`\\angle ${id}`, c, 'tex'], [`\\measuredangle ${id}`, c, 'tex']]);

  // ---------------------------------------------------------------- the camera
  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, lines on top).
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
  const spec = (b, ins, pads = {}) => Object.assign({ x0: b[0], y0: b[1], x1: b[2], y1: b[3], lp: 20, rp: 20, tp: 20, bp: 20, ins }, pads);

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
  // a label at a world point (or a function), pushed `px` along a heading (degrees, y up; a function heading is read live)
  const atHeading = (ctx, s, p, deg, px, o = {}) => {
    const k = px * ctx.uiScale;
    const m = new Label(s, Object.assign({ at: typeof p === 'function' ? p : p.slice(), size: LBL(ctx), color: K.text, z: 26 }, o));
    const put = () => { const d = pt(deg) * Math.PI / 180; m.dx = Math.cos(d) * k; m.dy = -Math.sin(d) * k; };
    put();
    if (typeof deg === 'function') m.addUpdater(put);
    return m;
  };
  const word = (ctx, s, p, deg, px, o = {}) => atHeading(ctx, `\\text{${s}}`, p, deg, px, Object.assign({ size: ctx.narrow ? 14 : 16, color: K.muted }, o));
  const pdot = (p, color = K.text, r = 4.5) => {
    const d = new Dot(pt(p), { r, z: 14, style: { fill: color, stroke: 'none', width: 0 } });
    if (typeof p === 'function') d.addUpdater((m) => { m.p = p(); });
    return d;
  };
  const named = (ctx, p, s, deg, o = {}) => [pdot(p, o.dot || K.text), atHeading(ctx, s, p, deg, o.px ?? 17, o.label || {})];
  // a segment (points or functions, followed live)
  const seg = (ctx, p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], { stroke: o.color || K.text, width: (o.w ?? sw(ctx)) * ctx.uiScale, z: o.z ?? 9, cap: 'round' });
    if (o.dash) m.style.dash = o.dash.map((x) => x * ctx.uiScale).join(' ');
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a line with arrowheads at both ends
  const lineMobs = (ctx, p, q, color = K.text, w) => {
    const d = [q[0] - p[0], q[1] - p[1]];
    const o = { stroke: color, width: (w ?? sw(ctx)) * ctx.uiScale, z: 9 };
    return [seg(ctx, p, q, { color, w }), W.chevron(q, d, o), W.chevron(p, [-d[0], -d[1]], o)];
  };
  const drawLine = (ms, runTime = 0.9) => Succession([Create(ms[0], { runTime }), AnimGroup(ms.slice(1).map((m) => FadeIn(m, { runTime: 0.3 })))]);
  const recolor = (ms, color) => { for (const m of ms) m.set({ stroke: color }); };
  // a gray arc (center, radius, headings), live when any of them is a function
  const arcMob = (ctx, c, r, a0, a1, o = {}) => {
    const make = () => FIG.arcPts(pt(c), pt(r), pt(a0), pt(a1));
    const m = new PathMob(make(), { stroke: o.color || K.muted, width: (o.w ?? 1.5) * ctx.uiScale, z: o.z ?? 7, cap: 'round' });
    if ([c, r, a0, a1].some((x) => typeof x === 'function')) m.addUpdater((mm) => { mm.pts = make(); });
    return m;
  };
  // a light fill over a polygon (points or functions)
  const shade = (pts, color = K.text, op = 0.14) => {
    const m = new PathMob(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: op, z: 4 });
    if (pts.some((p) => typeof p === 'function')) m.addUpdater((mm) => { mm.pts = pts.map(pt); });
    return m;
  };
  const ticks = (ctx, p, q, n, color) => CH4.ticks(ctx.scene, p, q, n, { color, width: 2 });
  // the length from p to q (p left of q, both at one height) shown as a measure line |——| `off` px under the world height
  // y0, with one tick at its middle
  function measure(ctx, p, q, color, y0 = p[1], off = 34) {
    const bar = 6 * ctx.uiScale, gap = 3 * ctx.uiScale;
    const at = (x, dyPx) => { const k = 1 / ctx.scene.cam.s; return [x, y0 - (off * ctx.uiScale + dyPx) * k]; };
    const ends = () => { const k = gap / ctx.scene.cam.s; return [p[0] + k, q[0] - k]; };
    const line = new PathMob([[0, 0], [0, 0]], { stroke: color, width: 2 * ctx.uiScale, z: 12, cap: 'round', join: 'round' });
    line.addUpdater((m) => { const [x0, x1] = ends(); m.pts = [at(x0, -bar), at(x0, bar), at(x0, 0), at(x1, 0), at(x1, -bar), at(x1, bar)]; });
    const t = CH4.ticks(ctx.scene, () => at(ends()[0], 0), () => at(ends()[1], 0), 1, { color, width: 2, z: 13 });
    return { mobs: [line, ...t.mobs], show: () => AnimGroup([Create(line, { runTime: 0.7 }), Succession([E.Wait(0.4), t.show()])]) };
  }
  // n arcs at v from the ray toward p to the ray toward q
  const arcMark = (ctx, v, p, q, n, color, o = {}) => CH4.arcs(ctx.scene, v, p, q, n, Object.assign({ color, width: 2.5, rpx: ctx.narrow ? 22 : 26 }, o));
  const square = (ctx, v, p, q) => CH4.arcs(ctx.scene, v, p, q, 1, { color: K.text, width: 2, right: true, rpx: ctx.narrow ? 13 : 15 });
  // the point s turned `deg` about v toward the ray v -> o (keeps two marks that share a ray apart)
  const nudge = (v, s, o, deg) => () => {
    const V = pt(v), Sp = pt(s), Op = pt(o);
    const hs = FIG.heading(V, Sp), ho = FIG.heading(V, Op), d = ((ho - hs + 540) % 360) - 180;
    return FIG.polar(V, FIG.dist(V, Sp), hs + Math.sign(d) * deg);
  };
  const bisHeading = (v, p, q) => () => {
    const V = pt(v), a = FIG.heading(V, pt(p)), b = FIG.heading(V, pt(q)), d = ((b - a + 540) % 360) - 180;
    return a + d / 2;
  };
  // an object's own Anim: begin / update(a) / finish, with `a` eased (quintic) unless `linear`
  const tweenAnim = (runTime, update, o = {}) => new E.Anim({ runTime, rateFunc: o.linear ? E.rate.linear : undefined }, {
    begin: () => { if (o.begin) o.begin(); }, update, finish: () => { update(1); if (o.finish) o.finish(); },
  });
  const compass = (ctx, o) => CH4.compass(ctx.scene, Object.assign({ leg: 3.2 }, o));
  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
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

  // ================================================================== the hook: a rusted compass
  const HK = FIG.HOOK;
  const HOOK_SPEC = (ins) => spec([-4.3, -2.9, 4.3, 3.6], ins, { lp: 30, rp: 30 });
  // AB with its end points
  const hookAB = (ctx) => [seg(ctx, HK.A, HK.B), ...named(ctx, HK.A, 'A', 200), ...named(ctx, HK.B, 'B', -20)];
  beat('rusty', {
    learn: 'Ollie\'s compass sat out in a rainstorm and rusted stuck at one opening. Now he needs the exact midpoint of $\\overline{AB}$.',
    teach: 'Look at the rusted compass and AB',
    ask: 'What is wrong with Ollie\'s compass, and what does Ollie need?',
    answer: 'It rusted stuck at one opening, so it can no longer open wider or close. Ollie needs the exact midpoint of segment AB.',
  }, async (ctx) => {
    reset();
    tints(ctx, []);
    ctx.say();
    camNow(ctx, HOOK_SPEC());
    S.ab = hookAB(ctx);
    await ctx.play(AnimGroup([Create(S.ab[0], { runTime: 0.9 }), LaggedStart(S.ab.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.25 })]));
    const cp = (S.cp = CH4.compass(ctx.scene, { at: [-1.5, 0.7], r: HK.r, heading: 0, leg: 3, rust: true }));
    await ctx.play(cp.show());
    await ctx.wait(0.3);
    await ctx.play(cp.open(4));     // it tries to open wider: it only shudders
    await ctx.wait(0.2);
    await ctx.play(cp.open(2));     // and to close: the same
  });

  beat('fail', {
    learn: 'Ollie\'s idea: swing an arc from A and one from B, and use where they cross. But the stuck opening is too small: the arcs never meet.',
    teach: 'Watch the two arcs miss each other',
    ask: 'Why do Ollie\'s two arcs not cross?',
    answer: 'Each arc reaches only one stuck opening from its center, and two openings together are shorter than AB, so a gap is left between them.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const cp = S.cp;
    await ctx.play(cp.moveTo(HK.A, { runTime: 0.9 }));
    const a = cp.arc(HK.arcA[1], HK.arcA[0], { runTime: 1.2 });
    await ctx.play(a.anim);
    await ctx.play(cp.moveTo(HK.B, { runTime: 0.9 }));
    const b = cp.arc(HK.arcB[0], HK.arcB[1], { runTime: 1.2 });
    await ctx.play(b.anim);
    S.failArcs = [a.mob, b.mob];
    // the compass steps away so the gap between the arcs reads clearly
    await ctx.play(cp.hide());
    S.cp = null;
    S.gap = word(ctx, 'gap', [0, 0], 90, 18);
    await ctx.play(AnimGroup([FadeIn(S.gap, { runTime: 0.5 }), Indicate(S.failArcs, { scale: 1.03 })]));
  });

  beat('hook-q', {
    learn: 'Can Ollie still find the exact midpoint of $\\overline{AB}$ with this stuck compass and a straightedge? Tap Yes or No below, then ›.',
    teach: 'Tap Yes or No below, then ›',
    ask: 'Can Ollie still find the exact midpoint of AB with only the stuck compass and a straightedge?',
    answer: 'Hold the answer until the end of the lesson. (Yes: step in from both ends by the stuck opening, then bisect the shorter segment, which has the same midpoint.)',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(AnimGroup([cam(ctx, HOOK_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    S.hookPick = await ctx.ask(w, { default: 'yes' });
    ctx.say('Saved: we\'ll come back to it at the end. First, why crossing arcs can find a midpoint at all.', 'Saved for the end');
    await ctx.play(w.hide());
    S.opts = null;
    await ctx.wait(1.2); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  // ================================================================== points equidistant from A and B
  const EQ = FIG.EQ;
  const EQ_SPEC = (ins) => spec(EQ.bounds, ins, { lp: 16, rp: 16 });
  const eqAB = (ctx) => [seg(ctx, EQ.A, EQ.B), ...named(ctx, EQ.A, 'A', 200), ...named(ctx, EQ.B, 'B', -20)];
  beat('equidistant', {
    learn: 'A new word: a point is *equidistant* from A and B if it\'s the same distance from both. Here CA = CB, so C is equidistant from A and B.',
    teach: 'Compare CA and CB',
    ask: 'What does it mean for a point to be equidistant from A and B? Is C?',
    answer: 'It is the same distance from A as from B. C is: CA = CB, the gold sides with one tick each.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, segs(['CA', 'CB'], K.gold));
    ctx.say();
    camNow(ctx, EQ_SPEC());
    S.ab = eqAB(ctx);
    await ctx.play(AnimGroup([Create(S.ab[0], { runTime: 0.8 }), LaggedStart(S.ab.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.25 })]));
    S.c = named(ctx, EQ.C, 'C', 90);
    S.cab = [seg(ctx, EQ.C, EQ.A, { color: K.gold, w: 2.5 }), seg(ctx, EQ.C, EQ.B, { color: K.gold, w: 2.5 })];
    S.cTicks = [ticks(ctx, EQ.C, EQ.A, 1, K.gold), ticks(ctx, EQ.C, EQ.B, 1, K.gold)];
    await ctx.play(LaggedStart(S.c.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(S.cab.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(AnimGroup(S.cTicks.map((t) => t.show())));
  });

  const EQ_OPTS = [
    { id: 'mid', text: 'Only at the midpoint of AB' },
    { id: 'line', text: 'On a line through the midpoint, perpendicular to AB' },
    { id: 'scatter', text: 'Scattered, with no pattern' },
  ];
  beat('equi-guess', {
    learn: 'C is one such point. Picture every point equidistant from A and B: where do they all lie? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Where do all the points equidistant from A and B lie?',
    answer: 'On one line: the line through the midpoint of AB, perpendicular to AB. The next step tests it by hunting for such points.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const w = (S.opts = options(ctx, EQ_OPTS));
    await ctx.play(AnimGroup([cam(ctx, EQ_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    S.equiPick = await ctx.ask(w, { default: 'line' });
    ctx.say('Saved. Let\'s test it: next you\'ll hunt for such points yourself.', 'Next: test it');
    await ctx.play(w.hide());
    S.opts = null;
    await ctx.wait(1);
  });

  const SAY_EQ = {
    line: 'Your marks agree with your guess: they line up on a line through the midpoint of AB, perpendicular to it.',
    mid: 'The midpoint is one such point, but your marks are others. They line up through the midpoint, perpendicular to AB.',
    scatter: 'Your marks aren\'t scattered: they line up on one line through the midpoint of AB, perpendicular to it.',
  };
  const eqCount = (n) => `Marks: ${Math.min(n, FIG.EQ_NEED)} of ${FIG.EQ_NEED}`;
  beat('equi-explore', {
    learn: 'Test it: drag the white dot P. The numbers show PA and PB. Let go where they match to leave a blue mark. Leave three marks.',
    teach: 'Drag the white dot P until PA = PB',
    ask: 'Drag P to places where PA = PB. Where do the marks end up?',
    answer: 'On one line, through the midpoint of AB and perpendicular to it.',
  }, async (ctx) => {
    tints(ctx, segs(['PA', 'PB'], K.text));
    // C and its gold sides step back: the hunt is for points of the learner's own
    await fadeAway(ctx, [S.c, S.cab, S.cTicks && S.cTicks.map(mobsOf)], 0.4);
    S.c = S.cab = S.cTicks = null;
    const st = ctx.store;
    st.marks = st.marks || [];
    const done = () => st.marks.length >= FIG.EQ_NEED;
    const pick = S.equiPick || 'line';
    const finished = () => { tints(ctx, []); ctx.say(SAY_EQ[pick], 'They line up through the midpoint'); };
    if (done()) finished(); else ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const guessText = 'Your guess: ' + EQ_OPTS.find((o) => o.id === pick).text.replace(/^./, (c) => c.toLowerCase());
    const b = topBlock(ctx, [{ text: guessText, size: n ? 14 : 16, color: K.guess }, { text: eqCount(st.marks.length), size: n ? 14 : 15, color: K.muted }], { maxW: 600 });
    S.top = b.mobs; S.topH = b.h;
    await ctx.play(AnimGroup([cam(ctx, EQ_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }), FadeIn(S.top, { runTime: 0.5 })]));
    // P, joined to A and B; the two lengths ride beside their segments and both turn gold while they are equal
    const P = (S.P = { p: (st.p || EQ.P0).slice() });
    const eq = () => Math.abs(FIG.dist(P.p, EQ.A) - FIG.dist(P.p, EQ.B)) < FIG.EQ_TOL;
    const colorNow = () => (eq() ? K.gold : K.text);
    S.pa = seg(ctx, EQ.A, () => P.p, { w: 1.6 }); S.pb = seg(ctx, EQ.B, () => P.p, { w: 1.6 });
    for (const m of [S.pa, S.pb]) m.addUpdater((mm) => { mm.style.stroke = colorNow(); });
    // each length sits outside the triangle ABP, beside the middle of its segment
    const lenLabel = (Q) => {
      const mid = () => FIG.lerp(Q, P.p, 0.5);
      const away = () => { const h = FIG.heading(Q, P.p), o = FIG.heading(mid(), EQ.A === Q ? EQ.B : EQ.A); const d = ((o - h + 540) % 360) - 180; return h - Math.sign(d || 1) * 90; };
      const m = atHeading(ctx, fmt1(FIG.dist(Q, P.p)), mid, away, 16, { size: n ? 15 : 17 });
      let last = '';
      m.addUpdater((mm) => { const s = fmt1(FIG.dist(Q, P.p)); if (s !== last) { last = s; mm.setContent(s); } mm.color = colorNow(); });
      return m;
    };
    S.lens = [lenLabel(EQ.A), lenLabel(EQ.B)];
    S.pName = atHeading(ctx, 'P', () => P.p, 135, 22);
    const markDot = (p) => pdot(p, K.truth, 6);
    S.marks = st.marks.map(markDot);
    ctx.scene.add(...S.marks);
    await ctx.play(AnimGroup([Create(S.pa, { runTime: 0.6 }), Create(S.pb, { runTime: 0.6 }), FadeIn([...S.lens, S.pName], { runTime: 0.5 })]));
    const line = () => {
      if (S.bisLine) return null;
      S.bisLine = seg(ctx, [0, EQ.bounds[1]], [0, EQ.bounds[3]], { color: K.truth, w: 1.5, dash: [6, 5], z: 6 });
      return S.bisLine;
    };
    const check = () => {
      if (S.tick || pick !== 'line') return null;
      const wGuess = W.measure(guessText, { size: (n ? 14 : 16) * ui }).w;
      S.tick = W.mark([centerX(ctx) + Math.min(wGuess, stageW(ctx)) / 2 + 16 * ui, topY(ctx) + 10 * ui], true, { space: 'hud', size: 18 * ui });
      return S.tick;
    };
    const w = (S.drag = W.dragPoint(ctx.scene, P.p, {
      bounds: EQ.drag, label: 'Point P: drag it until PA equals PB',
      onRelease: (v) => {
        if (w.locked || done()) return;
        const s = FIG.eqSnap(v);
        if (!s) { later(() => ctx.say('Not yet: PA and PB differ. Let go where the two lengths read the same.', 'Let go where PA = PB')); return; }
        w.setDraft(s);
        if (st.marks.some((q) => FIG.dist(q, s) < FIG.EQ_GAP)) { later(() => ctx.say('That spot already has a mark. Find another place where PA = PB.', 'Find another place where PA = PB')); return; }
        st.marks.push(s);
        const d = markDot(s);
        S.marks.push(d);
        later(() => ctx.play(AnimGroup([FadeIn(d, { runTime: 0.3 }), Indicate(d, { scale: 1.8 })])));
        S.top[1].setContent(eqCount(st.marks.length));
        if (done()) {
          w.lock();
          finished();
          const l = line(), c = check();
          later(() => ctx.play(AnimGroup([Create(l, { runTime: 1 }), ...(c ? [FadeIn(c, { runTime: 0.4 })] : [])])));
        } else later(() => ctx.say('A mark! Each mark is a point equidistant from A and B. Find another.', 'Find another place where PA = PB'));
        ctx.poke();
      },
    }));
    w.on((v) => { P.p = v.slice(); st.p = v.slice(); ctx.poke(); });
    S.dragMobs = w.mobs;
    await ctx.explore({ done });
    if (ctx.rebuilding) {
      // a replay that never saw the hunt uses three marks on the line
      if (!done()) { st.marks = FIG.EQ_DEFAULT.map((p) => p.slice()); drop(S.marks); S.marks = st.marks.map(markDot); ctx.scene.add(...S.marks); }
      S.top[1].setContent(eqCount(st.marks.length));
      w.lock();
      const l = line(), c = check();
      ctx.scene.add(l);
      if (c) ctx.scene.add(c);
      finished();
      return;
    }
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('perp-bis', {
    learn: 'That line has a name: the *perpendicular bisector* of $\\overline{AB}$. It\'s perpendicular to AB, and it bisects AB: cuts it into two equal parts.',
    teach: 'Read "perpendicular bisector"',
    ask: 'What is the perpendicular bisector of a segment?',
    answer: 'The line perpendicular to the segment that divides it into two equal parts (through its midpoint).',
  }, async (ctx) => {
    tints(ctx, [['perpendicular bisector', K.truth, 'text']]);
    ctx.say();
    S.drag.lock();
    const gone = [S.dragMobs, S.pa, S.pb, S.lens, S.pName, S.top, S.tick];
    await ctx.play(AnimGroup([fadeAnim(gone, 0.5), cam(ctx, EQ_SPEC(), { runTime: 0.8 })]));
    drop(gone);
    S.drag = S.dragMobs = S.pa = S.pb = S.lens = S.pName = S.top = S.tick = null;
    S.bis = lineMobs(ctx, [0, EQ.bounds[1] + 0.2], [0, EQ.bounds[3] - 0.1], K.truth, 2.5);
    S.sq = square(ctx, [0, 0], EQ.B, [0, 2]);
    S.halfTicks = [ticks(ctx, EQ.A, [0, 0], 1, K.truth), ticks(ctx, [0, 0], EQ.B, 1, K.truth)];
    await ctx.play(AnimGroup([fadeAnim(S.bisLine, 0.4), drawLine(S.bis, 1)]));
    drop([S.bisLine]); S.bisLine = null;
    await ctx.play(S.sq.show());
    await ctx.play(AnimGroup(S.halfTicks.map((t) => t.show())));
    // beside the line's top: on its right on a wide stage, on its left on a narrow one (it would run off the right edge)
    S.bisName = Text('perpendicular bisector', { at: [0, EQ.bounds[3] - 0.5], dx: (ctx.narrow ? -10 : 10) * ctx.uiScale, align: ctx.narrow ? 'right' : 'left', size: ctx.narrow ? 14 : 16, color: K.truth, z: 26 });
    await ctx.play(Write(S.bisName, { runTime: 0.8 }));
  });

  const THEOREM = 'Equidistant Points Theorem: In a plane, if two points are each equidistant from the two ends of a segment, the line through them is its perpendicular bisector.';
  beat('theorem', {
    learn: 'Each such point lies on the perpendicular bisector, and two points fix a line, so any two fix it: the Equidistant Points Theorem.',
    teach: 'Read the Equidistant Points Theorem',
    ask: 'Why are two points equidistant from A and B enough to fix the perpendicular bisector?',
    answer: 'Every point equidistant from A and B lies on the perpendicular bisector, and two points determine exactly one line, so any two of them fix it: the Equidistant Points Theorem.',
  }, async (ctx) => {
    tints(ctx, [['perpendicular bisector', K.truth, 'text']]);
    ctx.say();
    await fadeAway(ctx, [S.bisName], 0.3);
    S.bisName = null;
    const b = topBlock(ctx, [{ text: THEOREM, size: ctx.narrow ? 14 : 17 }], { maxW: 720 });
    S.thm = b.mobs;
    await ctx.play(cam(ctx, EQ_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    // two of the learner's marks, one each side of AB where there is one
    const ms = S.marks || [];
    const two = [ms.find((m) => m.p[1] > 0) || ms[0], ms.find((m) => m.p[1] < 0) || ms[1]].filter(Boolean);
    await ctx.play(AnimGroup(two.map((m) => Indicate(m, { scale: 2 }))));
    await ctx.play(Write(S.thm[0], { runTime: 1.6 }));
    await ctx.play(Indicate(S.bis[0], { scale: 1.02 }));
  });

  // ================================================================== the proof
  const PFG = FIG.PF;
  const PFS = (ins) => spec([-3.2, -3.1, 3.2, 4.1], ins, { lp: 26, rp: 26, tp: 26, bp: 26 });
  // ∠1 = ∠ACE and ∠2 = ∠BCE at C; ∠3 = ∠AEC and ∠4 = ∠BEC at E
  const Dp = () => [0, S.dY];
  const ANGS = { 1: [PFG.C, PFG.A, PFG.E], 2: [PFG.C, PFG.B, PFG.E], 3: [PFG.E, PFG.A, PFG.C], 4: [PFG.E, PFG.B, PFG.C] };
  const angNum = (ctx, k) => { const [v, p, q] = ANGS[k]; return atHeading(ctx, String(k), v, bisHeading(v, p, q)(), k < 3 ? (ctx.narrow ? 36 : 42) : (ctx.narrow ? 24 : 28), { size: ctx.narrow ? 14 : 16 }); };
  const GIVEN = `${tc(K.muted, '\\text{Given: }')}${tc(K.gold, 'CA = CB')},\\ ${tc(K.pink, 'DA = DB')}`;
  const PROVE_WIDE = `${tc(K.muted, '\\text{Prove: }')}\\text{line } CD\\text{ is the perpendicular bisector of }\\overline{AB}`;
  const PROVE_NARROW = [`${tc(K.muted, '\\text{Prove: }')}\\text{line } CD\\text{ is the}`, '\\text{perpendicular bisector of }\\overline{AB}'];
  const givenBlock = (ctx) => {
    const size = ctx.narrow ? 14 : 17;
    return topBlock(ctx, [{ tex: GIVEN, size }, ...(ctx.narrow ? PROVE_NARROW : [PROVE_WIDE]).map((tex) => ({ tex, size, gap: 2 }))]);
  };
  beat('given', {
    learn: 'Let\'s prove it. Given: C and D are each equidistant from A and B. Prove: line CD is the perpendicular bisector of $\\overline{AB}$.',
    teach: 'Read the given and the prove',
    ask: 'What are we given, and what must we prove?',
    answer: 'Given: CA = CB and DA = DB (C and D are each equidistant from A and B). Prove: line CD is the perpendicular bisector of AB.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.dY = PFG.D[1];
    const b = givenBlock(ctx);
    S.given = b.mobs; S.givenH = b.h;
    camNow(ctx, PFS(topIns(ctx, b.h)));
    S.ab = [seg(ctx, PFG.A, PFG.B), ...named(ctx, PFG.A, 'A', 195), ...named(ctx, PFG.B, 'B', -15)];
    S.cPt = named(ctx, PFG.C, 'C', 25);
    S.dPt = [pdot(Dp), atHeading(ctx, 'D', Dp, () => (S.dY < 0 ? -25 : 22), 18)];
    S.cd = lineMobs(ctx, [0, 4.1], [0, -3.1]);
    S.ca = [seg(ctx, PFG.C, PFG.A, { color: K.gold, w: 2.5 }), seg(ctx, PFG.C, PFG.B, { color: K.gold, w: 2.5 })];
    S.da = [seg(ctx, Dp, PFG.A, { color: K.pink, w: 2.5 }), seg(ctx, Dp, PFG.B, { color: K.pink, w: 2.5 })];
    S.caT = [ticks(ctx, PFG.C, PFG.A, 1, K.gold), ticks(ctx, PFG.C, PFG.B, 1, K.gold)];
    S.daT = [ticks(ctx, Dp, PFG.A, 2, K.pink), ticks(ctx, Dp, PFG.B, 2, K.pink)];
    await ctx.play(AnimGroup([Create(S.ab[0], { runTime: 0.7 }), FadeIn(S.ab.slice(1), { runTime: 0.4 })]));
    await ctx.play(AnimGroup([FadeIn([...S.cPt, ...S.dPt], { runTime: 0.4 }), LaggedStart(S.given.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.5 })]));
    await ctx.play(AnimGroup([...S.ca.map((m) => Create(m, { runTime: 0.7 })), ...S.caT.map((t) => t.show())]));
    await ctx.play(AnimGroup([...S.da.map((m) => Create(m, { runTime: 0.7 })), ...S.daT.map((t) => t.show())]));
    await ctx.play(drawLine(S.cd, 0.9));
  });

  beat('proof-need', {
    learn: 'E is where line CD crosses AB. Perpendicular needs ∠3 and ∠4; bisect needs AE and BE. All four are in △ACE and △BCE.',
    teach: 'Look at E and the two small triangles',
    ask: 'Which parts must we show something about, and which triangles hold them?',
    answer: 'The angles ∠3 and ∠4 at E (for perpendicular) and the segments AE and BE (for bisect). They are parts of △ACE and △BCE.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    S.ePt = named(ctx, PFG.E, 'E', -60, { px: 18 });
    await ctx.play(FadeIn(S.ePt, { runTime: 0.5 }));
    S.n34 = [angNum(ctx, 3), angNum(ctx, 4)];
    await ctx.play(LaggedStart(S.n34.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
    S.small = [shade([PFG.A, PFG.C, PFG.E]), shade([PFG.B, PFG.C, PFG.E])];
    await ctx.play(LaggedStart(S.small.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('proof-stuck', {
    learn: 'Can we show △ACE ≅ △BCE? They share CE, and CA = CB: two pairs of sides. But S.A.S. also needs the angles between them: ∠1 and ∠2.',
    teach: 'Note: the angles at C are still unknown',
    ask: 'What do △ACE and △BCE have in common so far, and what is missing for S.A.S.?',
    answer: 'CE is shared and CA = CB: two pairs of sides. Missing: the included angles at C, which nothing so far says are equal.',
  }, async (ctx) => {
    tints(ctx, [...segs(['CA', 'CB'], K.gold)]);
    ctx.say();
    S.ce = seg(ctx, PFG.C, PFG.E, { color: K.text, w: 3.5, z: 10 });
    await ctx.play(Create(S.ce, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate(S.ce, { scale: 1.04 }), Indicate(S.ca, { scale: 1.04 })]));
    S.n12 = [angNum(ctx, 1), angNum(ctx, 2)];
    // the open question beside C, right of it and above CB (clear of the Prove line on top)
    S.q12 = new Label('\\measuredangle 1 = \\measuredangle 2\\,?', { at: PFG.C, dx: 30 * ctx.uiScale, dy: 14 * ctx.uiScale, align: 'left', size: ctx.narrow ? 14 : 16, color: K.muted, z: 26 });
    await ctx.play(LaggedStart([...S.n12, S.q12].map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  beat('proof-idea', {
    learn: 'So what could make ∠1 and ∠2 equal? Look for bigger triangles that hold them and use all of the given. Think before you go on.',
    teach: 'Think: which bigger triangles?',
    ask: 'Which larger triangles contain ∠1 and ∠2 and use both given facts?',
    answer: '△ACD and △BCD: ∠1 and ∠2 are their angles at C, and their sides include CA, CB, DA and DB.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAnim([S.small, S.q12], 0.5));
    drop([S.small, S.q12]); S.small = S.q12 = null;
    await ctx.play(AnimGroup([Indicate(S.n12, { scale: 1.5 })]));
    await ctx.wait(1.6);
  });

  const SAY_CD = {
    sss: 'Yes: two given pairs of sides, plus the side CD that both triangles share. Three pairs of sides: S.S.S.',
    sas: 'No angle is known to be equal yet. The two given pairs of sides and the shared side CD make S.S.S.',
    asa: 'No angles are known to be equal yet, only sides: the two given pairs and the shared side CD. That\'s S.S.S.',
  };
  beat('cd-guess', {
    learn: '△ACD and △BCD use both given pairs of sides. Which reason proves them congruent? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which reason proves △ACD ≅ △BCD?',
    answer: 'S.S.S.: CA = CB and DA = DB are given, and CD = CD (the side they share). Three pairs of equal sides.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    // the bigger triangles the caption names shade first
    S.big = [shade([PFG.A, PFG.C, Dp]), shade([PFG.B, PFG.C, Dp])];
    await ctx.play(LaggedStart(S.big.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }, { id: 'sss', text: 'S.S.S.' }]));
    await ctx.play(AnimGroup([cam(ctx, PFS(merge(topIns(ctx, S.givenH), { bottom: w.inset().bottom })), { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'sss' });
    tints(ctx, segs(['CD'], K.violet));
    ctx.say(SAY_CD[g], 'S.S.S.: three pairs of sides');
    await ctx.play(w.reveal('sss'));
    S.cdSeg = seg(ctx, PFG.C, Dp, { color: K.violet, w: 3, z: 10 });
    S.cdT = ticks(ctx, PFG.E, Dp, 3, K.violet);   // on the lower part of CD, clear of the numbers 3 and 4
    await ctx.play(AnimGroup([Create(S.cdSeg, { runTime: 0.7 }), S.cdT.show()]));
    await ctx.wait(0.6);
  });

  beat('angles-12', {
    learn: 'So ∡1 = ∡2: they are corresponding angles of the congruent triangles, and corresponding parts are equal.',
    teach: 'Watch ∠1 and ∠2 get marked',
    ask: 'Why is ∡1 = ∡2?',
    answer: '△ACD ≅ △BCD, and ∠1 and ∠2 are corresponding angles of those triangles; corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    tints(ctx, angs(['1', '2'], K.teal));
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, PFS(topIns(ctx, S.givenH)), { runTime: 0.8 })]));
    S.opts = null;
    S.a1 = arcMark(ctx, PFG.C, PFG.A, nudge(PFG.C, PFG.E, PFG.A, 8), 1, K.teal);
    S.a2 = arcMark(ctx, PFG.C, nudge(PFG.C, PFG.E, PFG.B, 8), PFG.B, 1, K.teal);
    await ctx.play(AnimGroup([S.a1.show(), S.a2.show(), ...S.n12.map((m) => Indicate(m, { scale: 1.4 }))]));
    for (const m of S.n12) m.set({ color: K.teal });
    await ctx.play(fadeAnim(S.big, 0.5));
    drop(S.big); S.big = null;
  });

  beat('sas-ce', {
    learn: 'Back to △ACE and △BCE: CA = CB, CE is shared, and the angles at C between them are equal. S.A.S.!',
    teach: 'Watch the small triangles match',
    ask: 'Why is △ACE ≅ △BCE now?',
    answer: 'CA = CB (given), ∡1 = ∡2 (just shown) and CE = CE (shared): two sides and the included angle, so S.A.S.',
  }, async (ctx) => {
    tints(ctx, [...segs(['CA', 'CB'], K.gold), ...segs(['CE'], K.violet)]);
    ctx.say();
    // the violet now marks the side the small triangles share, CE
    await ctx.play(AnimGroup([fadeAnim([S.cdSeg, S.cdT && S.cdT.mobs], 0.4)]));
    drop([S.cdSeg, S.cdT && S.cdT.mobs]); S.cdSeg = S.cdT = null;
    S.ce.set({ stroke: K.violet });
    S.ceT = ticks(ctx, PFG.C, PFG.E, 3, K.violet);
    await ctx.play(AnimGroup([Indicate(S.ce, { scale: 1.04 }), S.ceT.show()]));
    S.small = [shade([PFG.A, PFG.C, PFG.E]), shade([PFG.B, PFG.C, PFG.E])];
    await ctx.play(LaggedStart(S.small.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(Succession([Indicate(S.ca, { scale: 1.04 }), AnimGroup([Indicate(S.a1.mobs, { scale: 1.3 }), Indicate(S.a2.mobs, { scale: 1.3 })]), Indicate(S.ce, { scale: 1.04 })]));
  });

  const SAY_RIGHT = {
    right: 'Yes: two equal angles in a linear pair are right angles. That\'s the Equal Pair Theorem, so CD ⊥ AB.',
    acute: 'A linear pair adds to 180°, and these two are equal, so each is 90°: right angles, not acute.',
    cant: 'We can tell: a linear pair adds to 180°, and these two are equal, so each is 90°. They\'re right angles.',
  };
  beat('right-guess', {
    learn: 'So ∡3 = ∡4, as corresponding angles. They also form a linear pair. What kind of angles are they? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: '∡3 = ∡4, and ∠3 and ∠4 form a linear pair. What kind of angles are they?',
    answer: 'Right angles: a linear pair adds to 180°, and two equal angles that add to 180° are 90° each (the Equal Pair Theorem). So CD ⊥ AB.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup(S.n34.map((m) => Indicate(m, { scale: 1.5 }))));
    const w = (S.opts = options(ctx, [{ id: 'right', text: 'Right angles' }, { id: 'acute', text: 'Acute angles' }, { id: 'cant', text: 'Can\'t tell' }]));
    await ctx.play(AnimGroup([cam(ctx, PFS(merge(topIns(ctx, S.givenH), { bottom: w.inset().bottom })), { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'right' });
    tints(ctx, []);
    ctx.say(SAY_RIGHT[g], 'Right angles: the Equal Pair Theorem');
    await ctx.play(w.reveal('right'));
    S.sq3 = square(ctx, PFG.E, PFG.A, PFG.C); S.sq4 = square(ctx, PFG.E, PFG.C, PFG.B);
    await ctx.play(AnimGroup([S.sq3.show(), S.sq4.show()]));
    await ctx.wait(0.6);
  });

  beat('right-why', {
    learn: 'Why 90°? A linear pair adds to 180°. Put ∡3 in place of its equal, ∡4: then twice ∡3 is 180°, so ∡3 = 90°, and ∡4 too.',
    teach: 'Watch ∡3 take the place of ∡4',
    ask: 'Show that ∡3 = 90°.',
    answer: '∡3 + ∡4 = 180° (a linear pair). Substituting ∡3 for ∡4 gives ∡3 + ∡3 = 180°, so ∡3 = 90°, and ∡4 = ∡3 = 90°.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAnim([S.given, S.small], 0.5)]));
    drop([S.given, S.small]); S.opts = S.given = S.small = null;
    const ui = ctx.uiScale, size = ctx.narrow ? 17 : 20, cx = centerX(ctx);
    const h = W.measure('\\measuredangle 3 + \\measuredangle 4 = 180^\\circ', { tex: true, size: size * ui }).h, gap = 6 * ui;
    const y0 = topY(ctx) + h / 2, y1 = y0 + h + gap;
    S.givenH = 2 * h + gap;
    await ctx.play(cam(ctx, PFS(topIns(ctx, S.givenH)), { runTime: 0.7 }));
    const L1 = new Label('\\measuredangle 3 = \\measuredangle 4', { space: 'hud', at: [cx - (ctx.narrow ? 70 : 100) * ui, y0], size, z: 30 });
    const L2 = new Label('\\measuredangle 3 + \\measuredangle 4 = 180^\\circ', { space: 'hud', at: [cx + (ctx.narrow ? 60 : 90) * ui, y0], size, z: 30 });
    S.eqs = [L1, L2];
    await ctx.play(LaggedStart([Write(L1, { runTime: 0.6 }), Write(L2, { runTime: 0.7 })], { lagRatio: 0.6 }));
    const to = new Label('\\measuredangle 3 + \\measuredangle 3 = 180^\\circ', { space: 'hud', at: [cx + (ctx.narrow ? 60 : 90) * ui, y0], size, z: 30 });
    await ctx.play(TransformMatchingTex(L2, to, { extra: [L1], runTime: 1.3 }));
    S.eqs = [L1, to];
    const L3 = new Label('\\text{so } \\measuredangle 3 = \\measuredangle 4 = 90^\\circ', { space: 'hud', at: [cx, y1], size, z: 30 });
    S.eqs.push(L3);
    await ctx.play(FadeIn(L3, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate(S.sq3.mobs, { scale: 1.3 }), Indicate(S.sq4.mobs, { scale: 1.3 })]));
  });

  beat('bisects', {
    learn: 'And AE = BE, as corresponding sides, so E is the midpoint of $\\overline{AB}$. Line CD is perpendicular to AB and bisects it.',
    teach: 'Watch AE and BE get marked',
    ask: 'Why is AE = BE, and what does it tell us about line CD?',
    answer: 'AE and BE are corresponding sides of the congruent triangles ACE and BCE, so they are equal; E is the midpoint, so line CD bisects AB. With the right angles, CD is the perpendicular bisector.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AE', 'BE'], K.truth), ['CD', K.truth]]);
    ctx.say();
    await ctx.play(fadeAnim(S.eqs, 0.5));
    drop(S.eqs); S.eqs = null; S.givenH = 0;
    await ctx.play(cam(ctx, PFS(), { runTime: 0.6 }));
    S.ae = [seg(ctx, PFG.A, PFG.E, { color: K.truth, w: 3, z: 10 }), seg(ctx, PFG.E, PFG.B, { color: K.truth, w: 3, z: 10 })];
    S.aeT = [ticks(ctx, PFG.A, [-1.2, 0], 1, K.truth), ticks(ctx, [1.2, 0], PFG.B, 1, K.truth)];
    await ctx.play(AnimGroup([...S.ae.map((m) => Create(m, { runTime: 0.7 })), ...S.aeT.map((t) => t.show())]));
    await ctx.play(AnimGroup([tweenAnim(0.8, (a) => recolor(S.cd, a < 0.5 ? K.text : K.truth)), Indicate(S.cd[0], { scale: 1.02 })]));
    recolor(S.cd, K.truth);
  });

  // the proof table: right of the figure on a wide stage, on top of a narrow one
  function table(ctx, rows, start) {
    const p = CH4.proof(ctx.scene, rows, Object.assign({ start }, ctx.narrow ? { place: 'top', size: 14 } : { place: 'right', width: Math.round(0.46 * ctx.size.w), size: 16 }));
    return { p, ins: p.inset() };
  }
  const CP = 'Corresponding parts of congruent triangles are equal';
  const ROWS1 = [
    { id: 'r1', s: `${tc(K.gold, 'CA = CB')}\\text{ and }${tc(K.pink, 'DA = DB')}`, r: 'Given' },
    { id: 'r2', s: 'CD = CD', r: 'Reflexive property' },
    { id: 'r3', s: '\\triangle ACD \\cong \\triangle BCD', r: 'S.S.S. Congruence Theorem' },
    { id: 'r4', s: tc(K.teal, '\\measuredangle 1 = \\measuredangle 2'), r: CP },
    { id: 'r5', s: tc(K.violet, 'CE = CE'), r: 'Reflexive property' },
    { id: 'r6', s: '\\triangle ACE \\cong \\triangle BCE', r: 'S.A.S. Postulate' },
  ];
  const ROWS2 = [
    { id: 'r7', s: '\\measuredangle 3 = \\measuredangle 4', r: CP },
    { id: 'r8', s: '\\angle 3\\text{ and }\\angle 4\\text{ are right angles}', r: 'Equal Pair Theorem' },
    { id: 'r9', s: `${tc(K.truth, 'CD')} \\perp AB`, r: 'Definition of perpendicular' },
    { id: 'r10', s: tc(K.truth, 'AE = BE'), r: CP },
    { id: 'r11', s: `${tc(K.truth, 'CD')}\\text{ bisects }\\overline{AB}`, r: 'Definition of bisect' },
  ];
  async function showRows(ctx, t, rows, glow) {
    for (const r of rows) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.3), AnimGroup(glow[r.id] || [])])]));
  }
  beat('proof-p1', {
    learn: 'Here\'s the proof written out. Page one: first △ACD ≅ △BCD by S.S.S., then △ACE ≅ △BCE by S.A.S.',
    teach: 'Read rows 1 to 6',
    ask: 'Give the reason for each of rows 1 to 6.',
    answer: '1 Given; 2 Reflexive property; 3 S.S.S. Congruence Theorem; 4 Corresponding parts of congruent triangles are equal; 5 Reflexive property; 6 S.A.S. Postulate.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const t = (S.t = table(ctx, ROWS1, 1));
    await ctx.play(cam(ctx, PFS(t.ins), { runTime: 0.8 }));
    await showRows(ctx, t, ROWS1, {
      r1: [Indicate(S.ca, { scale: 1.04 }), Indicate(S.da, { scale: 1.04 })], r2: [Indicate(S.cd[0], { scale: 1.02 })],
      r4: [Indicate(S.a1.mobs, { scale: 1.3 }), Indicate(S.a2.mobs, { scale: 1.3 })], r5: [Indicate(S.ce, { scale: 1.04 })],
    });
  });

  beat('proof-p2', {
    learn: 'Page two: equal angles in a linear pair are right angles, so CD ⊥ AB; and AE = BE, so it bisects $\\overline{AB}$ too.',
    teach: 'Read rows 7 to 11',
    ask: 'Give the reason for each of rows 7 to 11.',
    answer: '7 Corresponding parts of congruent triangles are equal; 8 Equal Pair Theorem; 9 Definition of perpendicular; 10 Corresponding parts of congruent triangles are equal; 11 Definition of bisect.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AE', 'BE'], K.truth), ['CD', K.truth]]);
    ctx.say();
    await ctx.play(S.t.p.hide());
    const t = (S.t = table(ctx, ROWS2, 7));
    await ctx.play(cam(ctx, PFS(t.ins), { runTime: 0.6 }));
    await showRows(ctx, t, ROWS2, {
      r8: [Indicate(S.sq3.mobs, { scale: 1.3 }), Indicate(S.sq4.mobs, { scale: 1.3 })], r10: [Indicate(S.ae, { scale: 1.04 })],
    });
  });

  // ================================================================== the confession: C and D on the same side
  beat('confess', {
    learn: 'I have to confess: I only drew C and D on opposite sides of $\\overline{AB}$. They could be on the same side, so let\'s check that case too.',
    teach: 'Watch D move to C\'s side of AB',
    ask: 'Did the proof cover every place C and D can be?',
    answer: 'No: the figure had C and D on opposite sides of AB. They could also be on the same side, which needs checking.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup([S.t.p.hide(), cam(ctx, PFS(), { runTime: 0.8 })]));
    S.t = null;
    // what the proof marked steps back, so only the given figure moves
    const back = [S.a1.mobs, S.a2.mobs, S.sq3.mobs, S.sq4.mobs, S.ae, S.aeT.map(mobsOf), S.ceT.mobs, S.n12, S.n34];
    await ctx.play(fadeAnim(back, 0.5));
    drop(back);
    S.a1 = S.a2 = S.sq3 = S.sq4 = S.ae = S.aeT = S.ceT = S.n12 = S.n34 = null;
    S.ce.set({ stroke: K.text });
    recolor(S.cd, K.text);
    // D slides up the line, through AB, to C's side: DA and DB stay equal all the way
    const y0 = S.dY;
    await ctx.play(tweenAnim(2.6, (a) => { S.dY = y0 + (PFG.Dsame[1] - y0) * a; }));
    await ctx.play(AnimGroup([Indicate(S.da, { scale: 1.04 }), Indicate(S.dPt, { scale: 1.3 })]));
  });

  beat('same-side', {
    learn: 'Now △ACD and △BCD overlap, but every step still holds: S.S.S., then S.A.S., then the right angles and the equal halves at E.',
    teach: 'Watch the proof replay',
    ask: 'Do the steps of the proof still work when D is on the same side of AB as C?',
    answer: 'Yes: △ACD ≅ △BCD by S.S.S. (they overlap now), so ∡1 = ∡2; △ACE ≅ △BCE by S.A.S.; ∠3 and ∠4 are equal and a linear pair, so right angles; AE = BE.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    S.n12 = [angNum(ctx, 1), angNum(ctx, 2)];
    S.n34 = [angNum(ctx, 3), angNum(ctx, 4)];
    for (const m of S.n12) m.set({ color: K.teal });
    await ctx.play(FadeIn([...S.n12, ...S.n34], { runTime: 0.4 }));
    // S.S.S.: the overlapping triangles ACD and BCD
    S.big = [shade([PFG.A, PFG.C, Dp]), shade([PFG.B, PFG.C, Dp])];
    S.cdSeg = seg(ctx, PFG.C, Dp, { color: K.violet, w: 3, z: 10 });
    await ctx.play(AnimGroup([LaggedStart(S.big.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.4 }), Create(S.cdSeg, { runTime: 0.6 })]));
    // ∡1 = ∡2
    S.a1 = arcMark(ctx, PFG.C, PFG.A, nudge(PFG.C, PFG.E, PFG.A, 8), 1, K.teal);
    S.a2 = arcMark(ctx, PFG.C, nudge(PFG.C, PFG.E, PFG.B, 8), PFG.B, 1, K.teal);
    await ctx.play(AnimGroup([S.a1.show(), S.a2.show()]));
    // S.A.S.: the small triangles ACE and BCE, CE shared
    await ctx.play(fadeAnim([S.big, S.cdSeg], 0.4));
    drop([S.big, S.cdSeg]); S.big = S.cdSeg = null;
    S.ce.set({ stroke: K.violet });
    S.small = [shade([PFG.A, PFG.C, PFG.E]), shade([PFG.B, PFG.C, PFG.E])];
    await ctx.play(AnimGroup([LaggedStart(S.small.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.4 }), Indicate(S.ce, { scale: 1.04 })]));
    // right angles at E, equal halves
    S.sq3 = square(ctx, PFG.E, PFG.A, PFG.C); S.sq4 = square(ctx, PFG.E, PFG.C, PFG.B);
    await ctx.play(AnimGroup([S.sq3.show(), S.sq4.show()]));
    S.ae = [seg(ctx, PFG.A, PFG.E, { color: K.truth, w: 3, z: 10 }), seg(ctx, PFG.E, PFG.B, { color: K.truth, w: 3, z: 10 })];
    S.aeT = [ticks(ctx, PFG.A, [-1.2, 0], 1, K.truth), ticks(ctx, [1.2, 0], PFG.B, 1, K.truth)];
    await ctx.play(AnimGroup([fadeAnim(S.small, 0.4), ...S.ae.map((m) => Create(m, { runTime: 0.6 })), ...S.aeT.map((t) => t.show())]));
    drop(S.small); S.small = null;
    recolor(S.cd, K.truth);
    await ctx.play(Indicate(S.cd[0], { scale: 1.02 }));
  });

  // ================================================================== bisecting a segment
  const SG = FIG.SEG;
  const SEG_SPEC = (ins) => spec([-3.3, -3.7, 3.3, 3.7], ins, { lp: 26, rp: 26 });
  const segAB = (ctx) => [seg(ctx, SG.A, SG.B), ...named(ctx, SG.A, 'A', 195), ...named(ctx, SG.B, 'B', -15), word(ctx, '6 cm', [-2, 0], -90, 16)];
  beat('seg-need', {
    learn: 'To bisect this 6 cm $\\overline{AB}$, the theorem says two points equidistant from A and B will do. How could a compass make them?',
    teach: 'Think: what makes equidistant points?',
    ask: 'To bisect AB we need two points each equidistant from A and B. How could a compass produce them?',
    answer: 'Arcs with the same opening drawn from A and from B: where they cross, a point is that one opening from A and from B.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    camNow(ctx, SEG_SPEC());
    S.ab = segAB(ctx);
    await ctx.play(AnimGroup([Create(S.ab[0], { runTime: 0.8 }), FadeIn(S.ab.slice(1), { runTime: 0.5 })]));
    S.cp = compass(ctx, { at: [-1.2, 1.2], r: 2.4, heading: 0 });
    await ctx.play(S.cp.show());
    S.q = new Label('?', { at: [1.8, 2.4], size: ctx.narrow ? 20 : 24, color: K.muted, z: 26 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    await ctx.wait(1.4);
  });

  // the live arcs about A and B (radius S.r) and their crossings, which slide together as the opening shrinks
  const segPts = () => FIG.segX(S.r);
  function segArcs(ctx) {
    S.arcA = arcMob(ctx, SG.A, () => S.r, SG.arcA[0], SG.arcA[1]);
    S.arcB = arcMob(ctx, SG.B, () => S.r, SG.arcB[0], SG.arcB[1]);
  }
  beat('bisect-seg', {
    learn: 'Swing arcs with one opening, 4\u00a0cm here, from A and from B. Each crossing, C and D, is 4\u00a0cm from both ends: equidistant.',
    teach: 'Watch the arcs cross at C and D',
    ask: 'Why is each crossing equidistant from A and B?',
    answer: 'It lies on the arc about A and on the arc about B, both drawn with the same opening, so it is that opening from A and from B.',
  }, async (ctx) => {
    tints(ctx, [...segs(['CA', 'CB'], K.gold)]);
    ctx.say();
    await fadeAway(ctx, [S.q], 0.3);
    S.q = null;
    S.r = SG.r;
    const cp = S.cp;
    await ctx.play(cp.setTo(SG.A, [SG.A[0] + SG.r, 0], { runTime: 0.9 }));
    const a = cp.arc(SG.arcA[1], SG.arcA[0], { runTime: 1.2 });
    await ctx.play(a.anim);
    await ctx.play(cp.moveTo(SG.B, { runTime: 0.8 }));
    const b = cp.arc(SG.arcB[0], SG.arcB[1], { runTime: 1.2 });
    await ctx.play(b.anim);
    await ctx.play(cp.hide());
    // the drawn arcs become live ones (the same picture), so the next beat can shrink the opening
    drop([a.mob, b.mob]);
    segArcs(ctx);
    ctx.scene.add(S.arcA, S.arcB);
    const X = () => segPts() || { C: [0, 0], D: [0, 0] };
    S.cPt = [pdot(() => X().C), atHeading(ctx, 'C', () => X().C, 150, 18)];
    S.dPt = [pdot(() => X().D), atHeading(ctx, 'D', () => X().D, -150, 18)];
    await ctx.play(FadeIn([...S.cPt, ...S.dPt], { runTime: 0.5 }));
    S.radii = [seg(ctx, SG.A, () => X().C, { color: K.gold, w: 2.5 }), seg(ctx, SG.B, () => X().C, { color: K.gold, w: 2.5 })];
    await ctx.play(AnimGroup(S.radii.map((m) => Create(m, { runTime: 0.7 }))));
    await ctx.play(Indicate(S.radii, { scale: 1.04 }));
  });

  const SAY_OPEN = {
    more: 'Yes: each arc has to reach past the midpoint, so the opening must be more than half of AB, here more than 3 cm.',
    any: 'Not any: an opening of half of AB or less never reaches past the midpoint, so the arcs can\'t cross. That\'s the rusted compass\'s trouble!',
    exact: 'AB works, but so does any opening more than half of AB (more than 3 cm here). Each arc just has to reach past the midpoint.',
  };
  const openTex = () => `\\text{opening} = ${tc(K.gold, `${fmt1(S.r)}\\text{ cm}`)}\\qquad \\tfrac{1}{2}AB = 3\\text{ cm}`;
  beat('open-guess', {
    learn: 'How wide must the compass open for the two arcs to cross? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'How wide must the compass be opened for the arcs about A and B to cross?',
    answer: 'More than half of AB (more than 3 cm for a 6 cm segment): each arc must reach past the midpoint. At half or less, the arcs touch at best, or miss.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAnim(S.radii, 0.4));
    drop(S.radii); S.radii = null;
    const w = (S.opts = options(ctx, [{ id: 'more', text: 'More than half of AB' }, { id: 'any', text: 'Any opening' }, { id: 'exact', text: 'Exactly AB' }]));
    await ctx.play(AnimGroup([cam(ctx, SEG_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'more' });
    ctx.say(SAY_OPEN[g], 'More than half of AB');
    await ctx.play(w.reveal('more'));
    // the opening shrinks: C and D slide together, meet at 3 cm, and the arcs stop crossing
    const b = topBlock(ctx, [{ tex: openTex(), size: ctx.narrow ? 16 : 19 }]);
    S.read = b.mobs; S.readH = b.h;
    await ctx.play(AnimGroup([cam(ctx, SEG_SPEC(merge(topIns(ctx, b.h), { bottom: w.inset().bottom })), { runTime: 0.6 }), FadeIn(S.read, { runTime: 0.4 })]));
    let last = '';
    S.read[0].addUpdater((m) => { const t = openTex(); if (t !== last) { last = t; m.setContent(t); } });
    const vis = (m, on) => { for (const x of [].concat(m)) x.set({ opacity: on ? 1 : 0 }); };
    const update = (r) => { S.r = r; const on = !!segPts(); vis([...S.cPt, ...S.dPt], on); };
    await ctx.play(tweenAnim(2.4, (a) => update(SG.r + (SG.small - SG.r) * a)));
    await ctx.wait(0.4);
  });

  beat('draw-cd', {
    learn: 'Back to 4 cm. By the Equidistant Points Theorem, line CD is the perpendicular bisector: it cuts $\\overline{AB}$ at its midpoint.',
    teach: 'Watch line CD cut AB in half',
    ask: 'Why does line CD cut AB at its midpoint?',
    answer: 'C and D are each equidistant from A and B, so by the Equidistant Points Theorem they determine the perpendicular bisector, which passes through the midpoint of AB.',
  }, async (ctx) => {
    tints(ctx, [['perpendicular bisector', K.truth, 'text'], ['CD', K.truth]]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAnim(S.read, 0.4), cam(ctx, SEG_SPEC(), { runTime: 0.8 })]));
    drop(S.read); S.opts = S.read = null;
    const vis = (m, on) => { for (const x of [].concat(m)) x.set({ opacity: on ? 1 : 0 }); };
    const r0 = S.r;
    await ctx.play(tweenAnim(1.4, (a) => { S.r = r0 + (SG.r - r0) * a; vis([...S.cPt, ...S.dPt], !!segPts()); }));
    vis([...S.cPt, ...S.dPt], true);
    const X = FIG.segX(SG.r);
    const se = CH4.straightedge(ctx.scene, {});
    const l = se.draw(X.C, X.D, { extend: 0.6, runTime: 1, color: K.truth, width: 2.5 });
    S.cdLine = l.mob;
    await ctx.play(l.anim);
    S.mPt = named(ctx, SG.M, 'M', -45, { dot: K.truth, label: { color: K.truth } });
    S.mT = [ticks(ctx, SG.A, SG.M, 1, K.truth), ticks(ctx, SG.M, SG.B, 1, K.truth)];
    S.sq = square(ctx, SG.M, SG.B, X.C);
    await ctx.play(AnimGroup([FadeIn(S.mPt, { runTime: 0.4 }), ...S.mT.map((t) => t.show()), S.sq.show()]));
  });

  // ================================================================== bisecting an angle
  const AG = FIG.ANG;
  // the 50° angle and its construction; ANG_WIDE also holds ∠A opened to 120° (its upper side reaches x = −4)
  const ANG_SPEC = (ins) => spec([-1.9, -2.1, 3.9, 2.6], ins, { lp: 26, rp: 26, bp: 30 });
  const ANG_WIDE = (ins) => spec([-4.3, -2.1, 3.9, 3.6], ins, { lp: 26, rp: 26, bp: 30 });
  const ang = () => FIG.angle(S.th);
  beat('ang-need', {
    learn: 'Now bisect an angle: draw the ray that splits ∠A into two equal angles. By eye it could be off, and we have no protractor.',
    teach: 'Look at ∠A and the try by eye',
    ask: 'What does bisecting ∠A mean, and why not just draw the ray by eye?',
    answer: 'Drawing a ray from A that splits ∠A into two equal angles. An eye estimate is rough, and a construction can\'t measure angles.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.th = AG.theta;
    camNow(ctx, ANG_SPEC());
    const ui = ctx.uiScale;
    S.sides = [seg(ctx, AG.A, () => ang().lowTip), seg(ctx, AG.A, () => ang().upTip)];
    S.aPt = named(ctx, AG.A, 'A', 200);
    await ctx.play(AnimGroup([LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }), FadeIn(S.aPt, { runTime: 0.4 })]));
    // a try by eye: a little off the middle, dashed gray with a "?"
    S.try = [seg(ctx, AG.A, FIG.polar(AG.A, 4.6, 32), { color: K.muted, w: 1.6, dash: [7, 6] }),
      new Label('?', { at: FIG.polar(AG.A, 5.1, 32), size: ctx.narrow ? 16 : 19, color: K.muted, z: 26 })];
    await ctx.play(AnimGroup([Create(S.try[0], { runTime: 0.7 }), FadeIn(S.try[1], { runTime: 0.7 })]));
    void ui;
  });

  beat('ang-idea', {
    learn: 'When we copied an angle, triangles built from equal lengths came out with equal angles. Could two such triangles split ∠A?',
    teach: 'Think: can two triangles split ∠A?',
    ask: 'How could two congruent triangles, side by side inside ∠A, split it into equal halves?',
    answer: 'If two triangles share a side from A along the middle ray and have their other sides equal in pairs, S.S.S. makes them congruent, so their angles at A are equal: the ray bisects ∠A.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await fadeAway(ctx, [S.try], 0.4);
    S.try = null;
    // two gray ghost triangles side by side inside the angle, sharing a middle side, then a "?"
    const a = ang(), ui = ctx.uiScale;
    S.ghost = [new PathMob([AG.A, a.B, a.D], { closed: true, stroke: K.muted, width: 1.5 * ui, z: 6 }), new PathMob([AG.A, a.C, a.D], { closed: true, stroke: K.muted, width: 1.5 * ui, z: 6 })];
    for (const m of S.ghost) m.style.dash = `${6 * ui} ${4 * ui}`;
    await ctx.play(LaggedStart(S.ghost.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
    S.q = new Label('?', { at: FIG.polar(AG.A, 4.2, 40), size: ctx.narrow ? 20 : 24, color: K.muted, z: 26 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    await ctx.wait(1.4);
  });

  beat('bisect-ang', {
    learn: 'Build them. Put the compass point on A and swing an arc across both sides of ∠A, at B and C. Then AB = AC: each is a radius of that arc.',
    teach: 'Watch the arc cross the sides at B, C',
    ask: 'Why is AB = AC?',
    answer: 'B and C both lie on one arc centered at A, so each is one compass opening (a radius) from A.',
  }, async (ctx) => {
    tints(ctx, segs(['AB', 'AC'], K.gold));
    ctx.say();
    await fadeAway(ctx, [S.ghost, S.q], 0.4);
    S.ghost = S.q = null;
    const a = ang();
    const cp = (S.cp = compass(ctx, { at: AG.A, r: AG.r, heading: a.arcA[0] }));
    await ctx.play(cp.show());
    const k = cp.arc(a.arcA[0], a.arcA[1], { runTime: 1.1 });
    await ctx.play(k.anim);
    drop([k.mob]);
    S.arcA = arcMob(ctx, AG.A, AG.r, () => ang().arcA[0], () => ang().arcA[1]);
    ctx.scene.add(S.arcA);
    S.bPt = [pdot(() => ang().B), atHeading(ctx, 'B', () => ang().B, -45, 18)];
    S.cPt = [pdot(() => ang().C), atHeading(ctx, 'C', () => ang().C, () => S.th + 135, 18)];
    await ctx.play(AnimGroup([cp.hide(), FadeIn([...S.bPt, ...S.cPt], { runTime: 0.4 })]));
    S.rAB = seg(ctx, AG.A, () => ang().B, { color: K.gold, w: 3, z: 10 });
    S.rAC = seg(ctx, AG.A, () => ang().C, { color: K.gold, w: 3, z: 10 });
    await ctx.play(AnimGroup([Create(S.rAB, { runTime: 0.6 }), Create(S.rAC, { runTime: 0.6 })]));
  });

  beat('ang-arcs', {
    learn: 'Now put the point on B, then on C, and swing arcs with one opening that meet inside the angle, at D. Then draw the ray $\\overrightarrow{AD}$.',
    teach: 'Watch the arcs meet at D, then the ray',
    ask: 'How is D found, and what is drawn through it?',
    answer: 'Arcs with the same opening about B and about C meet at D inside the angle; the straightedge draws the ray AD.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const a = ang(), cp = (S.cp = compass(ctx, { at: a.B, r: AG.r2, heading: a.arcB[0] }));
    await ctx.play(cp.show());
    const k1 = cp.arc(a.arcB[0], a.arcB[1], { runTime: 0.9 });
    await ctx.play(k1.anim);
    await ctx.play(cp.moveTo(a.C, { runTime: 0.8 }));
    const k2 = cp.arc(a.arcC[1], a.arcC[0], { runTime: 0.9 });
    await ctx.play(k2.anim);
    drop([k1.mob, k2.mob]);
    S.arcB = arcMob(ctx, () => ang().B, AG.r2, () => ang().arcB[0], () => ang().arcB[1]);
    S.arcC = arcMob(ctx, () => ang().C, AG.r2, () => ang().arcC[0], () => ang().arcC[1]);
    ctx.scene.add(S.arcB, S.arcC);
    S.dPt = [pdot(() => ang().D), atHeading(ctx, 'D', () => ang().D, () => S.th / 2 + 80, 18)];
    await ctx.play(AnimGroup([cp.hide(), FadeIn(S.dPt, { runTime: 0.4 })]));
    const se = CH4.straightedge(ctx.scene, {});
    const l = se.draw(AG.A, a.rayTip, { ray: true, runTime: 1 });
    await ctx.play(l.anim);
    drop([l.mob]);
    S.ray = seg(ctx, AG.A, () => ang().rayTip);
    ctx.scene.add(S.ray);
  });

  const SAY_ANG = {
    sss: 'Yes: the compass made two pairs of equal sides, and AD is shared: S.S.S. So ∠BAD and ∠CAD correspond, and they\'re equal.',
    sas: 'S.A.S. needs equal angles, and that\'s what we\'re trying to show. The compass gave two pairs of equal sides, and AD is shared: S.S.S.',
    asa: 'We copied lengths, not angles. Two pairs of equal sides from the compass and the shared side AD make S.S.S.',
  };
  beat('ang-why-guess', {
    learn: 'Why does $\\overrightarrow{AD}$ bisect ∠A? Which reason proves △ABD ≅ △ACD? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'Which reason proves △ABD ≅ △ACD, and why does that make the ray AD bisect ∠A?',
    answer: 'S.S.S.: AB = AC (one arc about A), BD = CD (one opening about B and C), and AD = AD. Then ∠BAD and ∠CAD are corresponding angles, so they are equal.',
  }, async (ctx) => {
    tints(ctx, [...segs(['BD', 'CD'], K.pink), ...segs(['AD'], K.violet)]);
    ctx.say();
    S.bd = [seg(ctx, () => ang().B, () => ang().D, { color: K.pink, w: 2.5, z: 10, dash: [6, 5] }), seg(ctx, () => ang().C, () => ang().D, { color: K.pink, w: 2.5, z: 10, dash: [6, 5] })];
    S.adSeg = seg(ctx, AG.A, () => ang().D, { color: K.violet, w: 3, z: 10 });
    S.shades = [shade([AG.A, () => ang().B, () => ang().D]), shade([AG.A, () => ang().C, () => ang().D])];
    await ctx.play(AnimGroup([...S.bd.map((m) => Create(m, { runTime: 0.7 })), Create(S.adSeg, { runTime: 0.7 }), FadeIn(S.shades, { runTime: 0.6 })]));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }, { id: 'sss', text: 'S.S.S.' }]));
    await ctx.play(AnimGroup([cam(ctx, ANG_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'sss' });
    tints(ctx, [...segs(['AD'], K.violet), ...angs(['BAD', 'CAD'], K.teal)]);
    ctx.say(SAY_ANG[g], 'S.S.S.: three pairs of equal sides');
    await ctx.play(w.reveal('sss'));
    await ctx.play(Succession([
      AnimGroup([Indicate(S.rAB, { scale: 1.06 }), Indicate(S.rAC, { scale: 1.06 })]),
      AnimGroup(S.bd.map((m) => Indicate(m, { scale: 1.06 }))),
      Indicate(S.adSeg, { scale: 1.04 }),
    ]));
    S.halves = [arcMark(ctx, AG.A, () => ang().B, nudge(AG.A, () => ang().D, () => ang().B, 8), 1, K.teal, { rpx: ctx.narrow ? 34 : 40 }),
      arcMark(ctx, AG.A, nudge(AG.A, () => ang().D, () => ang().C, 8), () => ang().C, 1, K.teal, { rpx: ctx.narrow ? 34 : 40 })];
    await ctx.play(AnimGroup(S.halves.map((h) => h.show())));
  });

  const halvesTex = () => { const h = ang().halves; return tc(K.teal, `\\measuredangle BAD = ${Math.round(h[0])}^\\circ`) + '\\qquad ' + tc(K.teal, `\\measuredangle CAD = ${Math.round(h[1])}^\\circ`); };
  beat('ang-any', {
    learn: 'Does it work for every angle? Watch ∠A open and close: the arcs, D and the ray follow, and the two halves stay equal.',
    teach: 'Watch ∠A open and close',
    ask: 'Does the construction bisect every angle, narrow or wide?',
    answer: 'Yes: whatever the opening, the arcs give two triangles with three pairs of equal sides, so S.S.S. makes the two halves equal.',
  }, async (ctx) => {
    tints(ctx, angs(['BAD', 'CAD'], K.teal));
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAnim(S.shades, 0.5)]));
    drop(S.shades); S.opts = S.shades = null;
    const b = topBlock(ctx, [{ tex: halvesTex(), size: ctx.narrow ? 16 : 19 }]);
    S.read = b.mobs;
    await ctx.play(AnimGroup([cam(ctx, ANG_WIDE(topIns(ctx, b.h)), { runTime: 0.8 }), FadeIn(S.read, { runTime: 0.5 })]));
    let last = '';
    S.read[0].addUpdater((m) => { const t = halvesTex(); if (t !== last) { last = t; m.setContent(t); } });
    const to = (deg, runTime) => { let t0 = 0; return tweenAnim(runTime, (a) => { S.th = t0 + (deg - t0) * a; }, { begin: () => { t0 = S.th; } }); };
    // from 50° open wide to 120°, then back to 50°
    await ctx.play(to(AG.range[1], 2.8));
    await ctx.wait(0.4);
    await ctx.play(to(AG.range[0], 2.4));
  });

  // ================================================================== your turn: △TUG
  const TG = FIG.TUG;
  const TUG_SPEC = (ins) => spec([-4.2, -1.7, 4.2, 2.7], ins, { lp: 26, rp: 26, tp: 30, bp: 34 });
  beat('tug-fig', {
    learn: 'Your turn. Here\'s △TUG. Imagine bisecting ∠G, then running the bisector down until it meets $\\overline{TU}$.',
    teach: 'Your turn: look at △TUG and ∠G',
    ask: 'What will we do with ∠G in △TUG?',
    answer: 'Bisect it, and run the bisector on until it meets the opposite side TU.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, angs(['G'], K.teal));
    ctx.say();
    camNow(ctx, TUG_SPEC());
    S.tug = CH4.poly(ctx.scene, { T: TG.T, U: TG.U, G: TG.G }, { width: sw(ctx), labelSize: LBL(ctx), z: 10 });
    await ctx.play(S.tug.show({ runTime: 1 }));
    S.gArc = arcMark(ctx, TG.G, TG.T, TG.U, 1, K.teal);
    await ctx.play(S.gArc.show());
  });

  const SAY_YT = {
    no: 'Right: here it lands left of the middle, nearer T, the end of the shorter side GT. It would hit the middle only if GT = GU.',
    yes: 'Tempting, since it bisects the angle. But halving an angle doesn\'t halve the side across from it. The next step shows it.',
  };
  const YT_GUESS = { yes: 'Your guess: yes, it also bisects TU', no: 'Your guess: no, it doesn\'t bisect TU' };
  beat('your-turn', {
    learn: 'Does the bisector of ∠G also bisect $\\overline{TU}$ into two equal parts? Tap Yes or No below, then ›.',
    teach: 'Tap Yes or No below, then ›',
    ask: 'Does the bisector of ∠G also bisect TU?',
    answer: 'No. Here it meets TU about 1.3 units left of the midpoint, nearer T, the end of the shorter side GT. It would hit the midpoint only if GT = GU.',
  }, async (ctx) => {
    tints(ctx, angs(['G'], K.teal));
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }], { markWrong: true }));
    await ctx.play(AnimGroup([cam(ctx, TUG_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    const g = (S.ytPick = await ctx.ask(w, { default: 'no' }));
    tints(ctx, []);
    ctx.say(SAY_YT[g], 'No: it lands nearer T');
    await ctx.play(w.reveal('no'));
    await ctx.play(AnimGroup([Indicate(S.gArc.mobs, { scale: 1.3 }), S.tug.glow('TU')])); // back to the angle and the side the question is about
    await ctx.wait(1); // a moment to read the note (it also keeps a quick double tap on › from skipping ahead)
  });

  const WHY_YES = 'Halving the angle doesn\'t halve the opposite side. Watch: the ray meets TU at the teal dot, left of the white midpoint, nearer T.';
  beat('your-turn-why', {
    learn: 'Watch the compass bisect ∠G. Its ray meets $\\overline{TU}$ at the teal dot, left of the white midpoint: nearer T, the end of the shorter side GT.',
    teach: 'Compare the teal dot with the midpoint',
    ask: 'Where does the bisector of ∠G meet TU, compared with the midpoint of TU?',
    answer: 'At about (−1.29, −1.5), some 1.29 units left of the midpoint (0, −1.5): nearer T, the end of the shorter side GT (about 4.1, against about 8.1 for GU).',
  }, async (ctx) => {
    tints(ctx, angs(['G'], K.teal));
    if (S.ytPick === 'yes') ctx.say(WHY_YES, 'Compare the teal dot with the midpoint'); else ctx.say();
    // the learner's guess stays on screen, in yellow, while the answer is built
    const b = topBlock(ctx, [{ text: YT_GUESS[S.ytPick] || YT_GUESS.no, size: ctx.narrow ? 14 : 16, color: K.guess }], { maxW: 600 });
    S.top = b.mobs;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, TUG_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }), FadeIn(S.top, { runTime: 0.5 })]));
    S.opts = null;
    // the angle bisection on ∠G: an arc about G, two arcs about where it crosses the sides, the ray on to TU
    const cp = (S.cp = compass(ctx, { at: TG.G, r: TG.r, heading: TG.arcG[0], leg: 2.4 }));
    await ctx.play(cp.show());
    const k0 = cp.arc(TG.arcG[0], TG.arcG[1], { runTime: 0.8 });
    await ctx.play(k0.anim);
    await ctx.play(cp.setTo(TG.P1, FIG.polar(TG.P1, TG.r2, TG.arcP1[0]), { runTime: 0.7 }));
    const k1 = cp.arc(TG.arcP1[0], TG.arcP1[1], { runTime: 0.6 });
    await ctx.play(k1.anim);
    await ctx.play(cp.moveTo(TG.P2, { runTime: 0.6 }));
    const k2 = cp.arc(TG.arcP2[1], TG.arcP2[0], { runTime: 0.6 });
    await ctx.play(k2.anim);
    await ctx.play(cp.hide());
    const se = CH4.straightedge(ctx.scene, {});
    const l = se.draw(TG.G, TG.foot, { runTime: 1, color: K.teal, width: 2.5 });
    S.bisG = l.mob;
    await ctx.play(l.anim);
    S.foot = pdot(TG.foot, K.teal, 6);
    S.mid = pdot(TG.mid, K.text, 6);
    S.midT = [ticks(ctx, TG.T, TG.mid, 1, K.text), ticks(ctx, TG.mid, TG.U, 1, K.text)];
    await ctx.play(FadeIn(S.foot, { runTime: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(S.mid, { runTime: 0.4 }), ...S.midT.map((t) => t.show())]));
    await ctx.play(AnimGroup([Indicate(S.foot, { scale: 1.8 }), Indicate(S.mid, { scale: 1.8 })]));
  });

  // ================================================================== back to the rusted compass
  beat('resolve-idea', {
    learn: 'Back to the rusted compass: AB is too long for its arcs to meet. Could a shorter segment share the midpoint of $\\overline{AB}$?',
    teach: 'Think: bisect a shorter segment?',
    ask: 'The stuck arcs can\'t cross over AB. How could a shorter segment help?',
    answer: 'If a shorter segment had the same midpoint, the stuck compass could bisect it instead, and that would give the midpoint of AB.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    camNow(ctx, HOOK_SPEC());
    S.ab = hookAB(ctx);
    S.failArcs = [arcMob(ctx, HK.A, HK.r, HK.arcA[0], HK.arcA[1]), arcMob(ctx, HK.B, HK.r, HK.arcB[0], HK.arcB[1])];
    S.cp = CH4.compass(ctx.scene, { at: [1.5, 0.7], r: HK.r, heading: 0, leg: 3, rust: true });
    await ctx.play(AnimGroup([Create(S.ab[0], { runTime: 0.7 }), FadeIn(S.ab.slice(1), { runTime: 0.4 }), ...S.failArcs.map((m) => Create(m, { runTime: 0.8 }))]));
    await ctx.play(S.cp.show());
    S.q = new Label('?', { at: [0, -1.6], size: ctx.narrow ? 20 : 24, color: K.muted, z: 26 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    await ctx.wait(1.4);
  });

  beat('resolve-step', {
    learn: 'Cut equal pieces off both ends. Put the stuck compass on A and mark A′ on $\\overline{AB}$; then on B, and mark B′. Then AA′ = BB′.',
    teach: 'Watch the compass step in from each end',
    ask: 'How are A′ and B′ found, and why is AA′ = BB′?',
    answer: 'With the stuck compass on A, an arc crosses AB at A′; on B, at B′. Both pieces are one stuck opening long, so AA′ = BB′.',
  }, async (ctx) => {
    tints(ctx, segs(["AA′", "BB′"], K.gold));
    ctx.say();
    await ctx.play(fadeAnim([S.q, S.failArcs], 0.5));
    drop([S.q, S.failArcs]); S.q = S.failArcs = null;
    const cp = S.cp;
    await ctx.play(cp.setTo(HK.A, HK.B, { runTime: 0.9 }));
    const a = cp.arc(-12, 12, { runTime: 0.6 });
    await ctx.play(a.anim);
    // on a narrow stage A′ and B′ sit straight below their points, clear of the short arcs and of M
    const n = ctx.narrow;
    S.a1 = named(ctx, HK.A1, "A'", n ? -90 : -150, { px: n ? 24 : 20 });
    await ctx.play(FadeIn(S.a1, { runTime: 0.4 }));
    await ctx.play(cp.setTo(HK.B, HK.A, { runTime: 0.9 }));
    const b = cp.arc(168, 192, { runTime: 0.6 });
    await ctx.play(b.anim);
    S.b1 = named(ctx, HK.B1, "B'", n ? -90 : -30, { px: n ? 24 : 20 });
    await ctx.play(FadeIn(S.b1, { runTime: 0.4 }));
    S.stepArcs = [a.mob, b.mob];
    await ctx.play(cp.moveTo([0, 0.9], { runTime: 0.7 }));
    await ctx.play(cp.hide());
    S.cut = [seg(ctx, HK.A, HK.A1, { color: K.gold, w: 3, z: 10 }), seg(ctx, HK.B1, HK.B, { color: K.gold, w: 3, z: 10 })];
    S.cutT = [ticks(ctx, HK.A, HK.A1, 1, K.gold), ticks(ctx, HK.B1, HK.B, 1, K.gold)];
    await ctx.play(AnimGroup([...S.cut.map((m) => Create(m, { runTime: 0.6 })), ...S.cutT.map((t) => t.show())]));
  });

  beat('resolve-arcs', {
    learn: 'A′B′ is short enough: the stuck opening is more than half of it, so arcs from A′ and B′ cross. The line through the crossings bisects $\\overline{A\'B\'}$ at $M$.',
    teach: 'Watch the arcs from A′ and B′ cross',
    ask: 'Why can the stuck compass bisect A′B′ when it couldn\'t bisect AB?',
    answer: 'A′B′ is shorter than twice the stuck opening, so the opening is more than half of A′B′ and the arcs cross; the line through the crossings is its perpendicular bisector, through its midpoint M.',
  }, async (ctx) => {
    tints(ctx, [['M', K.truth, 'tex']]);
    ctx.say();
    const cp = S.cp;
    cp.setState({ at: HK.A1, r: HK.r, heading: HK.arcA1[1] });
    await ctx.play(cp.show());
    const a = cp.arc(HK.arcA1[1], HK.arcA1[0], { runTime: 1 });
    await ctx.play(a.anim);
    await ctx.play(cp.moveTo(HK.B1, { runTime: 0.7 }));
    const b = cp.arc(HK.arcB1[0], HK.arcB1[1], { runTime: 1 });
    await ctx.play(b.anim);
    await ctx.play(cp.hide());
    S.midArcs = [a.mob, b.mob];
    S.xPts = HK.X.map((p) => pdot(p));
    await ctx.play(FadeIn(S.xPts, { runTime: 0.4 }));
    const se = CH4.straightedge(ctx.scene, {});
    const l = se.draw(HK.X[0], HK.X[1], { extend: 0.3, runTime: 1, color: K.truth, width: 2.5 });
    S.midLine = l.mob;
    await ctx.play(l.anim);
    // M above and to the left, clear of the blue line and of the pink ticks
    S.mPt = named(ctx, HK.M, 'M', 140, { px: ctx.narrow ? 20 : 18, dot: K.truth, label: { color: K.truth } });
    S.half = [seg(ctx, HK.A1, HK.M, { color: K.pink, w: 3, z: 11 }), seg(ctx, HK.M, HK.B1, { color: K.pink, w: 3, z: 11 })];
    const tk = (p, q) => CH4.ticks(ctx.scene, p, q, 2, { color: K.pink, width: 2, len: ctx.narrow ? 8 : 10, gap: ctx.narrow ? 3 : 4 });
    S.halfT = [tk(HK.A1, HK.M), tk(HK.M, HK.B1)];
    await ctx.play(AnimGroup([FadeIn(S.mPt, { runTime: 0.4 }), ...S.half.map((m) => Create(m, { runTime: 0.6 })), ...S.halfT.map((t) => t.show())]));
  });

  const RS = { cut: `${tc(K.gold, "AA'")} = ${tc(K.gold, "BB'")}`, half: `${tc(K.pink, "A'M")} = ${tc(K.pink, "B'M")}` };
  beat('resolve-same', {
    learn: 'Is $M$ the midpoint of AB too? From each end, the way to it is a gold piece plus a pink half. So AM\u00a0=\u00a0BM.',
    teach: 'Watch AA′ + A′M become BB′ + B′M',
    ask: 'Why is M also the midpoint of AB?',
    answer: 'AM = AA′ + A′M (A′ is between A and M). Substituting the equal lengths BB′ for AA′ and B′M for A′M gives BB′ + B′M, which is BM. So AM = BM.',
  }, async (ctx) => {
    tints(ctx, [...segs(['AM', 'BM'], K.truth), ['M', K.truth, 'tex']]);
    ctx.say();
    const ui = ctx.uiScale, size = ctx.narrow ? 16 : 20, cx = centerX(ctx);
    const h = W.measure(RS.cut, { tex: true, size: size * ui }).h, gap = 6 * ui;
    const y0 = topY(ctx) + h / 2, y1 = y0 + h + gap, y2 = y1 + h + gap;
    S.resH = 3 * h + 2 * gap;
    await ctx.play(cam(ctx, HOOK_SPEC(topIns(ctx, S.resH)), { runTime: 0.7 }));
    const dx = (ctx.narrow ? 72 : 100) * ui;
    const L1 = new Label(RS.cut, { space: 'hud', at: [cx - dx, y0], size, z: 30 });
    const L2 = new Label(RS.half, { space: 'hud', at: [cx + dx, y0], size, z: 30 });
    const L3 = new Label(`${tc(K.truth, 'AM')} = ${tc(K.gold, "AA'")} + ${tc(K.pink, "A'M")}`, { space: 'hud', at: [cx, y1], size, z: 30 });
    S.eqs = [L1, L2, L3];
    await ctx.play(LaggedStart([Write(L1, { runTime: 0.6 }), Write(L2, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(Write(L3, { runTime: 0.8 }));
    await ctx.wait(0.3);
    const to = new Label(`${tc(K.truth, 'AM')} = ${tc(K.gold, "BB'")} + ${tc(K.pink, "B'M")}`, { space: 'hud', at: [cx, y1], size, z: 30 });
    await ctx.play(TransformMatchingTex(L3, to, { extra: [L1, L2], runTime: 1.4 }));
    S.eqs[2] = to;
    const L4 = new Label(`\\text{so } ${tc(K.truth, 'AM = BM')}`, { space: 'hud', at: [cx, y2], size, z: 30 });
    S.eqs.push(L4);
    // AM and BM as blue measures under the figure (below the lower crossing, clear of every label), one blue tick each,
    // drawn with the line "so AM = BM"
    const yLow = HK.X[1][1] - 0.3;
    S.am = [measure(ctx, HK.A, HK.M, K.truth, yLow, 14), measure(ctx, HK.M, HK.B, K.truth, yLow, 14)];
    await ctx.play(AnimGroup([FadeIn(L4, { runTime: 0.6 }), ...S.am.map((m) => m.show())]));
    await ctx.play(Indicate(S.mPt, { scale: 1.6 }));
  });

  const RES_SAY = {
    yes: 'You said yes, and it works: step in from both ends, bisect the shorter A′B′, and its midpoint $M$ is the midpoint of AB too.',
    no: 'It can be done after all: step in from both ends, bisect the shorter A′B′, and its midpoint $M$ is the midpoint of AB too.',
  };
  beat('resolve', {
    learn: 'So yes: step in from both ends, bisect the shorter A′B′, and its midpoint $M$ is the midpoint of AB too.',
    teach: 'Compare your guess with the answer',
    ask: 'Can Ollie find the exact midpoint of AB with the stuck compass? How?',
    answer: 'Yes: mark A′ and B′ one stuck opening in from A and B; arcs from A′ and B′ cross, and the line through the crossings bisects A′B′ at M; AM = BM, so M is the midpoint of AB.',
  }, async (ctx) => {
    tints(ctx, [['M', K.truth, 'tex']]);
    await ctx.play(fadeAnim(S.eqs, 0.5));
    drop(S.eqs); S.eqs = null;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    w.setDraft(S.hookPick || 'yes');
    w.lock();
    ctx.say(RES_SAY[S.hookPick] || RES_SAY.yes, 'Compare your guess with the answer');
    await ctx.play(AnimGroup([cam(ctx, HOOK_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }), w.show()]));
    await ctx.play(w.reveal('yes'));
    await ctx.play(Indicate(S.mPt, { scale: 1.8 }));
  });

  const KEEP = [
    'Points equidistant from the endpoints of a segment lie on its perpendicular bisector.',
    'Equidistant Points Theorem: the line through two such points is the perpendicular bisector.',
    'To bisect a segment: arcs with one opening, more than half the segment, from both ends; join the two crossings.',
    'To bisect an angle: an arc from the vertex, then equal arcs from where it crosses the sides; draw the ray to where they meet. S.S.S. says why.',
  ];
  beat('takeaway', {
    learn: 'To keep: two points equidistant from a segment\'s ends fix its perpendicular bisector. Arcs find them; S.S.S. explains angle bisection.',
    teach: 'What to keep from this lesson',
    ask: 'What fixes the perpendicular bisector of a segment, and how are segments and angles bisected?',
    answer: 'Two points each equidistant from the endpoints. Segments: equal arcs from both ends, more than half the segment, and the line through their crossings. Angles: an arc from the vertex, equal arcs from its crossings, the ray to their meeting point; S.S.S. proves it.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx, []);
    ctx.say();
    const rows = numbered(ctx, KEEP, { size: ctx.narrow ? 14 : 18 });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: the next chapter
  beat('teaser', {
    learn: 'In a New Yorker cartoon, a bartender wants his customers tallest first, but one is out of place. How do we write "taller than"?',
    teach: 'Next chapter: Inequalities',
    ask: 'How could we write, with symbols, that one person is taller than another?',
    answer: 'The next chapter answers it with inequalities: symbols such as > and <, and their properties.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const name = 'Next chapter: Inequalities', size = n ? 17 : 20;
    const titled = ui === 1; // learning mode only: in teaching mode the direction already names it
    const th0 = titled ? W.measure(name, { size: size * ui }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th0 / 2], { size }) : null;
    const gapX = 1.9, x0 = -gapX * 2;
    camNow(ctx, spec([x0 - 0.9, -0.3, -x0 + 0.9, 7], topIns(ctx, th0 + 8 * ui)));
    if (S.next) await ctx.play(Write(S.next, { runTime: 0.8 }));
    S.floor = seg(ctx, [x0 - 0.9, 0], [-x0 + 0.9, 0], { color: K.muted, w: 1.5 });
    S.people = FIG.HEIGHTS.map((h, i) => new PathMob(FIG.personPts(x0 + gapX * i, 0, h), { closed: true, stroke: K.text, width: sw(ctx) * ui, z: 10, join: 'round' }));
    await ctx.play(AnimGroup([Create(S.floor, { runTime: 0.6 }), LaggedStart(S.people.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.25 })]));
    const odd = S.people[FIG.ODD];
    for (let k = 0; k < 2; k++) {
      await ctx.play(tweenAnim(0.35, (a) => odd.set({ opacity: a < 0.5 ? 1 - a * 1.6 : 0.2 + (a - 0.5) * 1.6 }), { linear: true }));
    }
    odd.set({ opacity: 1 });
  });

  root.LESSON = { title: 'More Constructions', beats, tint: [] };
})(window);
