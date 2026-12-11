// "Properties of Equality": the opening quote, then 36 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (opinion) resets it, so replaying
// the beats up to any step always rebuilds the same picture.
// Written for a first-time learner: every object is on screen before a caption names it or asks about it, one idea per beat,
// each property is named in its own beat after its picture, and a takeaway beat lists the properties before the teaser.
// Colors: the left side of an equation teal, the right side gold (in the laws, a is always teal, b gold and c pink), property
// names white, the learner's guess yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a side or a letter drawn teal, gold or pink is that color in
// the words while its picture is up, never more than three tinted names in one caption, and nothing is tinted before a guess
// unless it is only the line being asked about (line 4's 15 and 3x, which give nothing away).
// Each rewritten line of an equation is shown by moving its symbols (TransformMatchingTex): a copy of the line above slides
// down into the new line, and a symbol that comes from elsewhere (a substituted 3) flies in from where it is written.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Shift, Anim, TransformMatchingTex } = E;
  const Q = root.EQ, F = root.EQF;
  const K = { text: '#ffffff', muted: '#888888', left: '#5cd0b3', right: '#f0ac5f', third: '#ee8fc6', truth: '#58c4dd' };
  const fmt = NL.fmt;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => { beats.push({ id, guide, run }); };
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const L = (s) => tc(K.left, s);    // the left side of an equation
  const R = (s) => tc(K.right, s);   // the right side
  const P = (s) => tc(K.third, s);   // c in the transitive law
  const lerp = (a, b, t) => a + (b - a) * t;
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    eq: [['7 + x', K.left, 'tex'], ['4(x-2)', K.right, 'tex']],
    at3: [['7 + 3 = 10', K.left, 'tex'], ['4 \\times (3 - 2) = 4', K.right, 'tex']],
    a: [['a', K.left, 'tex']],
    b: [['b', K.right, 'tex']],
    c: [['c', K.third, 'tex']],
    line1: [['4x - 8', K.right, 'tex']],
    line3: [['7', K.left, 'tex'], ['3x - 8', K.right, 'tex']],
    line4: [['15', K.left, 'tex'], ['3x', K.right, 'tex']],
    y3: [['y', K.left, 'tex'], ['3', K.right]],
    mtal: [['MT', K.left, 'tex'], ['AL', K.right, 'tex']],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }
  // a copy of a label, put on the stage over it: the copy is what a TransformMatchingTex carries away, so the original stays
  function ghost(ctx, lab) {
    const g = new Label(lab.content, { space: lab.space, at: lab.at, dx: lab.dx, dy: lab.dy, align: lab.align, valign: lab.valign, size: lab.size, color: lab.color, z: lab.z });
    ctx.scene.add(g);
    return g;
  }
  // the label of one cell of a statements-and-reasons table ('n' its number, 's' the statement, 'r' the reason)
  const cellOf = (tbl, id, part) => tbl.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === part);
  // write one row of the solution: its number, then its statement moved down from the line above (o.prev; a copy, so that line
  // stays) or flown in from o.extra, then its reason (o.blank leaves the reason as a dashed box)
  async function morphRow(ctx, tbl, id, o = {}) {
    const num = cellOf(tbl, id, 'n'), st = cellOf(tbl, id, 's'), why = cellOf(tbl, id, 'r');
    await ctx.play(Write(num, { runTime: 0.4 }));
    const from = o.prev ? ghost(ctx, cellOf(tbl, o.prev, 's')) : M('', [0, 0]);
    await ctx.play(TransformMatchingTex(from, st, { key: o.key || [], extra: o.extra || [], runTime: o.runTime ?? 1.3 }));
    if (o.blank) tbl.blank(id, 'r');
    else await ctx.play(Write(why, { runTime: 0.8 }));
  }
  // glide a number through the stops, one eased leg after another, calling apply(v) on every frame
  async function glide(ctx, stops, apply, perLeg = 1.2) {
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i];
      await ctx.play(new Anim({ runTime: perLeg }, { update: (k) => apply(lerp(a, b, k)) }));
    }
  }

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a red cross appears only on the "your turn" beat (the sorter); the other guesses mark only a right pick, in green
  const options = (ctx, items) => {
    const size = ctx.narrow ? 15 : 17, ui = ctx.uiScale, i = ctx.insets;
    // on a phone, short answers go side by side when they fit, which leaves more room for the picture
    const rowW = items.reduce((a, it) => a + W.measure(it.text, { size: size * ui }).w + 24 * ui, 0) + 10 * ui * (items.length - 1);
    const layout = ctx.narrow && rowW <= ctx.size.w - i.left - i.right - 24 ? 'row' : 'auto';
    return W.options(ctx.scene, items, { size, layout });
  };
  // hide the answer boxes of the last guess, if any are still up
  async function hideOpts(ctx) {
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (boxes) await ctx.play(boxes);
  }
  const cx = (ctx) => { const i = ctx.insets; return (i.left + ctx.size.w - i.right) / 2; };

  // The camera region for a picture that has `top`/`bot` world units above/below y = 0 and `topPx`/`botPx` screen pixels of labels
  // around it, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, a table, a text block).
  // Returns the region, the zoom (px per world unit) the camera will settle on, and the options for the camera.
  function plan(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = o.pad ?? (ctx.narrow ? 12 : 24), ex = o.ins || {};
    const bw = Math.max(40, ctx.size.w - i.left - i.right - (ex.left || 0) - (ex.right || 0) - 2 * pad);
    const bh = Math.max(40, ctx.size.h - i.top - i.bottom - (ex.top || 0) - (ex.bottom || 0) - 2 * pad);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui, wh = (o.top || 0) + (o.bot || 0);
    let s = bw / (o.x1 - o.x0);
    if (wh > 0) s = Math.min(s, (bh - tp - bp) / wh);
    return { s, region: [o.x0, -((o.bot || 0) + bp / s), o.x1, (o.top || 0) + tp / s], opts: { insets: ex, pad } };
  }
  const camNow = (ctx, o) => { const p = plan(ctx, o); ctx.frameNow(p.region, p.opts); return p; };
  const cam = (ctx, o, extra) => { const p = plan(ctx, o); const a = ctx.frame(p.region, Object.assign({}, p.opts, extra)); a.plan = p; return a; };

  // a thick bar along the line y = 0 (or o.y), from a to b, `lift` px above it; moveTo glides a, b and lift
  function makeBar(color, a, b, lift, o = {}) {
    const bs = { a, b, lift };
    const m = Poly([[a, 0], [b, 0]], { stroke: color, width: o.width ?? 7, cap: 'butt', z: o.z ?? 12 });
    m.addUpdater((mm, sc) => { const y = (o.y ?? 0) + bs.lift * (sc.uiScale || 1) / sc.cam.s; mm.pts = [[bs.a, y], [bs.b, y]]; });
    m.bs = bs;
    m.setBar = (t) => { Object.assign(bs, t); if (m.scene) m.scene.requestRender(); };
    m.moveTo = (t, opts = {}) => {
      let f = null;
      return new Anim(Object.assign({ runTime: 1 }, opts), {
        begin: () => { f = { a: bs.a, b: bs.b, lift: bs.lift }; },
        update: (k) => { for (const key of ['a', 'b', 'lift']) if (t[key] !== undefined) bs[key] = lerp(f[key], t[key], k); },
      });
    };
    return m;
  }
  // the bar's value, written just beyond its right end
  function valLabel(bar, color, o = {}) {
    const lab = new Label('', { at: [0, 0], size: o.size ?? 16, color, align: 'left', z: 30 });
    lab.addUpdater((m, sc) => {
      const ui = sc.uiScale || 1;
      m.at = [bar.bs.b, o.y ?? 0]; m.dx = 9 * ui; m.dy = -bar.bs.lift * ui;
      m.setContent(fmt(Math.round(bar.bs.b * 100) / 100));
    });
    return lab;
  }
  // a dashed box around the stretch a..b of the bar at `lift` (a piece added or taken away)
  function piece(a, b, lift) {
    const p = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: K.text, width: 1.5, dash: '4 3', z: 20 });
    p.addUpdater((m, sc) => { const k = (sc.uiScale || 1) / sc.cam.s, y = lift * k, h = 6 * k; m.pts = [[a, y - h], [b, y - h], [b, y + h], [a, y + h]]; });
    return p;
  }
  const pieceLabel = (a, b, lift, text) => {
    const l = new Label(text, { at: [(a + b) / 2, 0], size: 15, color: K.text, z: 30 });
    l.addUpdater((m, sc) => { m.dy = -(lift + 18) * (sc.uiScale || 1); });
    return l;
  };
  // change a label's TeX with a short fade
  async function swapTex(ctx, label, newTex, runTime = 0.35) {
    await ctx.play(Transform(label, { opacity: 0 }, { runTime }));
    label.setContent(newTex);
    label.set({ opacity: 1 });
    await ctx.play(Write(label, { runTime: 0.7 }));
  }
  // slide a group of mobs sideways at one steady pace
  const crawl = (mobs, dx, runTime) => Shift(mobs, [dx, 0], { runTime, rateFunc: E.rate ? E.rate.linear : undefined });

  // a speech balloon whose bottom edge is y0, spanning x0..x1 in world units, with its tail pointing at `tip`
  function balloon(ctx, text, o) {
    const s = ctx.scene.cam.s, ui = ctx.uiScale, fs = o.fs ?? (ctx.narrow ? 14 : 18);
    const wpx = (o.x1 - o.x0) * s, m = W.measure(text, { size: fs * ui, width: wpx - 22 * ui });
    const y0 = o.y0, y1 = y0 + (m.h + 18 * ui) / s;
    const box = Poly([[o.x0, y0], [o.x1, y0], [o.x1, y1], [o.x0, y1]], { closed: true, stroke: K.text, width: 2, z: 20 });
    const tx = Math.max(o.x0 + 0.6, Math.min(o.x1 - 0.6, o.tip[0]));
    const tail = Poly([[tx - 0.3, y0], o.tip, [tx + 0.3, y0]], { stroke: K.text, width: 2, z: 20 });
    const words = Text(text, { at: [(o.x0 + o.x1) / 2, (y0 + y1) / 2], size: fs, color: K.text, width: wpx - 22 * ui, z: 30 });
    return { box, tail, words, all: [box, tail, words] };
  }
  // the two students at their desk (used by the hook and when the hook is resolved)
  function classroom() {
    const left = F.student(3.0, 1, { hair: 'bun', speaks: true }), right = F.student(10.0, -1, {});
    return { left, right, desk: F.desk(0.4, 12.6), art: [...F.desk(0.4, 12.6), ...left, ...right] };
  }
  const classBox = (ctx) => [-0.6, -0.3, 13.6, ctx.narrow ? 8.8 : 7.6];

  // ================================================================== the hook
  beat('opinion', {
    learn: 'After a Peanuts strip: a student finds arithmetic hardest. “But it’s precise!” “That’s the trouble. I like answers that are opinions.”',
    teach: 'A student who likes opinions.',
    ask: 'Why is the answer to an equation not a matter of opinion?',
    answer: 'It follows step by step from rules everyone has accepted. This lesson lists those rules.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    ctx.frameNow(classBox(ctx), { pad: ctx.narrow ? 10 : 18 });
    const c = classroom();
    S.art = [...c.desk, ...c.left, ...c.right];
    await ctx.play(LaggedStart(c.desk.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.1 }));
    await ctx.play(LaggedStart([...c.left, ...c.right].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.04 }));
    const half = ctx.narrow ? 6.3 : 6.1;
    const b1 = balloon(ctx, 'Arithmetic is my worst subject.', { x0: 0.0, x1: half, y0: 5.0, tip: [3.2, 4.15] });
    const b2 = balloon(ctx, 'But it’s precise!', { x0: 13.2 - half, x1: 13.2, y0: 5.0, tip: [9.8, 4.15] });
    const b3 = balloon(ctx, 'That’s the trouble. I like answers that are opinions.', { x0: 0.0, x1: ctx.narrow ? 11.6 : 9.6, y0: 5.0, tip: [3.2, 4.15] });
    await ctx.play(AnimGroup([Create(b1.box, { runTime: 0.8 }), Create(b1.tail, { runTime: 0.8 })]));
    await ctx.play(Write(b1.words, { runTime: 1.4 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([Create(b2.box, { runTime: 0.8 }), Create(b2.tail, { runTime: 0.8 })]));
    await ctx.play(Write(b2.words, { runTime: 1.1 }));
    await ctx.wait(0.6);
    await ctx.play(FadeOut([...b1.all, ...b2.all], { runTime: 0.6 }));
    await ctx.play(AnimGroup([Create(b3.box, { runTime: 0.8 }), Create(b3.tail, { runTime: 0.8 })]));
    await ctx.play(Write(b3.words, { runTime: 2 }));
  });

  // ================================================================== rules everyone accepts
  beat('rules', {
    learn: 'Math avoids opinion with agreed rules, like postulates about points, lines and planes. Rules about “=”: the *properties of equality*.',
    teach: 'Rules about “=”: the properties of equality.',
    ask: 'How does mathematics keep its answers from being matters of opinion?',
    answer: 'It starts from statements everyone accepts (postulates, and here the properties of equality) and reasons from them step by step.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const mid = (i.top + ctx.size.h - i.bottom) / 2;
    const sign = dyn(M('=', [cx(ctx), mid - 34 * ui], { size: n ? 84 : 110 }));
    const name = dyn(T('properties of equality', [cx(ctx), mid + 52 * ui], { size: n ? 20 : 26 }));
    await ctx.play(Write(sign, { runTime: 1.2 }));
    await ctx.wait(0.4);
    await ctx.play(Write(name, { runTime: 1.2 }));
  });

  // ================================================================== the equation, its two sides, and the bars
  const EQ_TEX = `${L('7+x')}=${R('4(x-2)')}`;
  // the bars' layout: the equation on top, the bars' number line, and the x-line under it
  const barsPlan = (ctx) => camNow(ctx, { x0: -1.2, x1: 26.4, topPx: 66, botPx: 176, ins: { top: 48 } });
  const eqSize = (ctx) => (ctx.narrow ? 22 : 26);
  beat('equation', {
    learn: 'An equation: $7 + x = 4(x-2)$. The letter $x$ stands for a number we don’t know yet. The “=” claims both sides are equal.',
    teach: 'The equation $7 + x = 4(x-2)$.',
    ask: 'What does the equals sign in 7 + x = 4(x − 2) claim?',
    answer: 'That the left side, 7 + x, and the right side, 4(x − 2), are the same number.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.eq);
    ctx.say();
    const ui = ctx.uiScale, ins = ctx.insets, sz = eqSize(ctx) * ui;
    barsPlan(ctx);
    const y = ins.top + 26;
    S.eq = dyn(M(EQ_TEX, [cx(ctx), y], { size: eqSize(ctx) }));
    // "left side" and "right side" under the two halves of the equation
    const full = W.measure(EQ_TEX, { tex: true, size: sz }).w, lw = W.measure(L('7+x'), { tex: true, size: sz }).w, rw = W.measure(R('4(x-2)'), { tex: true, size: sz }).w;
    const ly = y + sz * 0.75 + 16 * ui, fs = ctx.narrow ? 14 : 16;
    const sides = [
      dyn(T('left side', [cx(ctx) - full / 2 + lw / 2, ly], { size: fs, color: K.left })),
      dyn(T('right side', [cx(ctx) + full / 2 - rw / 2, ly], { size: fs, color: K.right })),
    ];
    S.sides = sides;
    await ctx.play(Write(S.eq, { runTime: 1.4 }));
    await ctx.play(LaggedStart(sides.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.5 }));
  });

  beat('two-bars', {
    learn: 'Each side becomes a bar as long as its value. At $x = 3$: $7 + 3 = 10$, but $4 \\times (3 - 2) = 4$.',
    teach: 'Each side as a bar, at $x = 3$.',
    ask: 'At x = 3, how long is each bar?',
    answer: 'The left bar is 7 + 3 = 10 and the right bar is 4 × (3 − 2) = 4 (a number before brackets means multiply), so x = 3 does not make the sides equal.',
  }, async (ctx) => {
    tints(ctx, TT.at3);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const pl = barsPlan(ctx);
    const yx = -(84 * ui) / pl.s; // the x-line hangs 84 px under the bars' line, whatever the zoom
    Q.live = { yx };
    await ctx.play(FadeOut(S.sides, { runTime: 0.5 }));
    S.dyn = S.dyn.filter((m) => !S.sides.includes(m));
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [0, 24], ticks: { every: 1, label: n ? [12, 24] : 4 }, id: 'bars' });
    S.xl = NL.line(ctx.scene, { y: yx, at: -8, unit: 4, span: [2, 8], ticks: { every: 0.5, label: 1 }, arrows: false, id: 'x' });
    S.bt = makeBar(K.left, 0, Q.left(3), 14); S.bg = makeBar(K.right, 0, Q.right(3), 48);
    S.lt = valLabel(S.bt, K.left); S.lg = valLabel(S.bg, K.right);
    const xName = dyn(new Label('x', { at: [-0.9, yx], dy: -22 * ui, size: 22, z: 30 }));
    // a gray dot at x = 3, where the marker of the next beat will start
    S.dot3 = dyn(new Dot([Q.xWorld(3), yx], { r: 7, style: { fill: K.muted, stroke: 'none' }, z: 30 }));
    await ctx.play(S.nl.show());
    await ctx.play(AnimGroup([S.xl.show(), Write(xName, { runTime: 0.6 })]));
    await ctx.play(FadeIn(S.dot3, { runTime: 0.4 }));
    await ctx.play(LaggedStart([Create(S.bt, { runTime: 0.8 }), Write(S.lt, { runTime: 0.5 }), Create(S.bg, { runTime: 0.8 }), Write(S.lg, { runTime: 0.5 })], { lagRatio: 0.45 }));
    await ctx.play(Indicate([S.bt, S.lt], { scale: 1.1, runTime: 0.7 }));
    await ctx.play(Indicate([S.bg, S.lg], { scale: 1.1, runTime: 0.7 }));
  });

  beat('bars', {
    learn: 'Under the bars, a line of values for $x$ holds a gray dot. Drag the dot along it until the two bars are the same length.',
    teach: 'Drag the gray dot until the bars match.',
    ask: 'For which x are the bars equal? Is there more than one answer?',
    answer: 'x = 5: 7 + 5 = 12 and 4(5 − 2) = 12. The drag finds no other, but it tries only some values; the solution that follows shows 5 is the only answer.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    if (S.dot3 && S.dot3.scene) ctx.scene.remove(S.dot3);
    S.mk = S.xl.marker({ id: 'x', range: Q.RANGE, snap: 0.5, start: 3, label: 'x: drag along the line' });
    S.mk.on((v) => { if (v === undefined) return; S.bt.setBar({ b: Q.left(v) }); S.bg.setBar({ b: Q.right(v) }); });
    const g = await ctx.ask(S.mk, { default: Q.ANSWER });
    const l = fmt(Q.left(g)), r = fmt(Q.right(g));
    ctx.say(g === Q.ANSWER
      ? '$x = 5$: both bars are 12. Move $x$ either way and one bar outgrows the other. Is 5 the only answer?'
      : `At $x = ${fmt(g)}$ the bars are ${l} and ${r}. They match at $x = 5$, both 12. Is that the only match?`, 'The bars at x = 5.');
    await ctx.play(S.mk.reveal(Q.ANSWER, { label: '5' }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 12 }, { runTime: 1.3 }), S.bg.moveTo({ b: 12 }, { runTime: 1.3 })]));
    S.eqSign = dyn(new Label('=', { at: [12, 0], dx: 14 * ui, dy: -31 * ui, size: 18, color: K.text, z: 30 }));
    await ctx.play(Write(S.eqSign, { runTime: 0.6 }));
  });

  // ================================================================== a = b means one number
  beat('same-number', {
    learn: 'At $x = 5$ both sides are 12: one number, written two ways. That’s what $a = b$ means: $a$ and $b$ name the same number.',
    teach: 'Equal means one number.',
    ask: 'What does a = b mean?',
    answer: 'That a and b are two names for the same number.',
  }, async (ctx) => {
    tints(ctx, TT.a, TT.b);
    ctx.say();
    // the two bars merge into one
    await ctx.play(AnimGroup([S.xl.hide(), FadeOut(S.dyn.filter((m) => m.scene), { runTime: 0.7 })]));
    S.dyn = [];
    await ctx.play(S.bg.moveTo({ lift: 14 }, { runTime: 1.3 }));
    await ctx.play(AnimGroup([Transform([S.bt, S.bg], { stroke: K.text }, { runTime: 0.6 }), Transform([S.lt, S.lg], { color: K.text }, { runTime: 0.6 })]));
    await ctx.play(FadeOut([S.bg, S.lg], { runTime: 0.4 }));
    await ctx.play(Indicate([S.bt, S.lt], { scale: 1.12, runTime: 0.9 }));
    // shrunk to fit with a margin on a narrow stage (teaching mode draws everything larger)
    const abTex = `${L('a')}=${R('b')}\\text{: one number, two names}`, ins = ctx.insets;
    const abW = W.measure(abTex, { tex: true, size: eqSize(ctx) * ctx.uiScale }).w, room = ctx.size.w - 64;
    const ab = dyn(M(abTex, [cx(ctx), ins.top + 26], { size: eqSize(ctx) * Math.min(1, room / abW) }));
    await ctx.play(Write(ab, { runTime: 1.2 }));
  });

  // three small pictures, one for each law: a bar beside a copy of itself, two bars whose names swap, three bars in a row
  const LAW = (nm) => ({
    reflexive: `${L('a')}=${L('a')}`,
    symmetric: `\\text{if }${L('a')}=${R('b')}\\text{, then }${R('b')}=${L('a')}`,
    transitive: `\\text{if }${L('a')}=${R('b')}\\text{ and }${R('b')}=${P('c')}\\text{, then }${L('a')}=${P('c')}`,
  })[nm];
  function panelBox(ctx, k) {
    return ctx.narrow ? { x0: 0, y0: (2 - k) * 6.7, w: 10 } : { x0: k * 10.5, y0: 0, w: 9.8 };
  }
  // the drawing kit for the three panels (all three share one camera, set by the first)
  function panelKit(ctx) {
    const n = ctx.narrow;
    const rowY = (b, r) => b.y0 + 4.2 - r;               // bar rows run down from 4.2
    return {
      frame: () => camNow(ctx, n ? { x0: -0.3, x1: 10.3, top: 20.1, pad: 10 } : { x0: -0.3, x1: 30.4, top: 6.6, pad: 14 }),
      bar: (b, r, color) => dyn(makeBar(color, b.x0 + 1.9, b.x0 + b.w - 1.4, 0, { y: rowY(b, r), width: n ? 6 : 8 })),
      name: (b, r, s, color) => dyn(new Label(s, { at: [b.x0 + 1.0, rowY(b, r)], size: 20, color, z: 30 })),
      ends: (b, r0, r1) => [b.x0 + 1.9, b.x0 + b.w - 1.4].map((x) => dyn(Poly([[x, rowY(b, r0)], [x, rowY(b, r1)]], { stroke: K.muted, width: 1.5, dash: '3 4', z: 8 }))),
      law: (b, nm) => dyn(new Label(LAW(nm), { at: [b.x0 + b.w / 2 + 0.2, b.y0 + 0.9], size: n ? 17 : 19, z: 30 })),
      title: (b, s) => dyn(new Label(s, { at: [b.x0 + b.w / 2 + 0.2, b.y0 + 5.7], size: n ? 17 : 19, color: K.text, z: 30, text: true })),
    };
  }
  beat('reflexive', {
    learn: 'A number is always the same as itself: $a = a$, like a bar beside an exact copy. This is the *reflexive property*.',
    teach: 'Reflexive: $a = a$.',
    ask: 'What does the reflexive property say?',
    answer: 'A number is always the same as itself: a = a.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    tints(ctx, TT.a);
    ctx.say();
    const k = panelKit(ctx);
    k.frame();
    const b = panelBox(ctx, 0);
    const bars = [k.bar(b, 0, K.left), k.bar(b, 1, K.left)];
    await ctx.play(LaggedStart(bars.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.35 }));
    const names = [k.name(b, 0, 'a', K.left), k.name(b, 1, 'a', K.left)];
    await ctx.play(AnimGroup([Write(names, { runTime: 0.5 }), LaggedStart(k.ends(b, 0, 1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(k.law(b, 'reflexive'), { runTime: 1 }));
    await ctx.play(Write(k.title(b, 'reflexive property'), { runTime: 1 }));
  });

  beat('symmetric', {
    learn: 'If $a = b$, then $b = a$: the same number, read in either order. Equality works both ways: the *symmetric property*.',
    teach: 'Symmetric: $a = b$ gives $b = a$.',
    ask: 'Which property says that if a = b, then b = a?',
    answer: 'The symmetric property.',
  }, async (ctx) => {
    tints(ctx, TT.a, TT.b);
    ctx.say();
    const k = panelKit(ctx);
    const b = panelBox(ctx, 1);
    const bars = [k.bar(b, 0, K.left), k.bar(b, 1, K.right)];
    await ctx.play(LaggedStart(bars.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.35 }));
    const names = [k.name(b, 0, 'a', K.left), k.name(b, 1, 'b', K.right)];
    await ctx.play(AnimGroup([Write(names, { runTime: 0.5 }), LaggedStart(k.ends(b, 0, 1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(k.law(b, 'symmetric'), { runTime: 1.6 }));
    // the two bars trade places, each keeping its name and color: gold b on top, teal a below, and the ends still match
    const row = ctx.scene.cam.s / ctx.uiScale; // one row (1 world unit) in the bars' lift pixels
    await ctx.play(AnimGroup([bars[0].moveTo({ lift: -row }, { runTime: 1.1 }), bars[1].moveTo({ lift: row }, { runTime: 1.1 }),
      Shift([names[0]], [0, -1], { runTime: 1.1 }), Shift([names[1]], [0, 1], { runTime: 1.1 })]));
    await ctx.play(Write(k.title(b, 'symmetric property'), { runTime: 1 }));
  });

  beat('transitive', {
    learn: 'If $a = b$ and $b = c$, then $a = c$: $b$ carries the same number across from $a$ to $c$. This is the *transitive property*.',
    teach: 'Transitive: $a = b$ and $b = c$ give $a = c$.',
    ask: 'If a = b and b = c, what follows, and by which property?',
    answer: 'a = c, by the transitive property.',
  }, async (ctx) => {
    tints(ctx, TT.a, TT.b, TT.c);
    ctx.say();
    const k = panelKit(ctx);
    const b = panelBox(ctx, 2);
    const bars = [k.bar(b, 0, K.left), k.bar(b, 1, K.right), k.bar(b, 2, K.third)];
    await ctx.play(LaggedStart(bars.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    const names = [k.name(b, 0, 'a', K.left), k.name(b, 1, 'b', K.right), k.name(b, 2, 'c', K.third)];
    await ctx.play(AnimGroup([Write(names, { runTime: 0.5 }), LaggedStart(k.ends(b, 0, 2).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(k.law(b, 'transitive'), { runTime: 2 }));
    // b fades and a slides down beside c
    await ctx.play(FadeOut([bars[1], names[1]], { runTime: 0.5 }));
    await ctx.play(AnimGroup([bars[0].moveTo({ lift: -ctx.scene.cam.s / ctx.uiScale }, { runTime: 1.1 }), Shift([names[0]], [0, -1], { runTime: 1.1 })]));
    await ctx.play(Write(k.title(b, 'transitive property'), { runTime: 1 }));
  });

  // ================================================================== the solution table and its two bars
  const ROWS = Q.STEPS.map((t) => ({ id: t.id, s: t.bothGold ? `${R(t.l)}=${R(t.r)}` : t.swapped ? `${R(t.l)}=${L(t.r)}` : `${L(t.l)}=${R(t.r)}`, r: t.why }));
  const SOLVE = { x0: -0.9, x1: 17.2, topPx: 112, botPx: 44 };
  // the bars' line, its two bars and their values; both start at 12 (x = 5)
  function solutionBars(ctx, ins) {
    const n = ctx.narrow;
    const pl = camNow(ctx, Object.assign({ ins }, SOLVE));
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [0, 16], ticks: { every: 1, label: n ? [0, 8, 16] : 4 }, id: 'solve' });
    S.bt = makeBar(K.left, 0, 12, 14); S.bg = makeBar(K.right, 0, 12, 48);
    S.lt = valLabel(S.bt, K.left); S.lg = valLabel(S.bg, K.right);
    // the equation being solved, over the bars: its teal side is the teal bar, its gold side the gold bar
    S.solveEq = new Label(`\\text{equation: }${EQ_TEX}`, { at: [6, 0], dy: -86 * ctx.uiScale, size: n ? 18 : 20, z: 30 });
    // a narrow stage (or the camera pulled back for the answer boxes) could push its left end under the Back arrow: shrink it
    // to fit between the side insets and slide it inside them, whatever the zoom
    const base = n ? 18 : 20, perPx = W.measure(S.solveEq.content, { tex: true, size: 100 }).w / 100;
    S.solveEq.addUpdater((m, sc) => {
      const ins = sc.baseInsets, ui = sc.uiScale || 1, lo = ins.left + 8, hi = sc.size.w - ins.right - 8;
      m.size = base * Math.min(1, (hi - lo) / (perPx * base * ui));
      const w = perPx * m.size * ui, x = sc.cam.toScreen([6, 0])[0];
      m.dx = Math.max(0, lo - (x - w / 2)) + Math.min(0, hi - (x + w / 2));
    });
    return pl;
  }

  beat('solve', {
    learn: 'The bars show both sides at $x = 5$. But dragging tried only some values: might another work? Rewrite until $x$ stands alone.',
    teach: 'Rewrite it step by step until $x$ stands alone.',
    ask: 'Why isn’t dragging the dot enough to be sure that x = 5 is the only answer?',
    answer: 'The dot tried only some values, in steps of one half. A chain of steps, each with a reason everyone accepts, covers every number. The bars start at 12, both sides at x = 5.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const tbl = (S.tbl = W.proof(ctx.scene, ROWS.slice(0, 4), {})); // only the four lines of the first steps, so the picture gets the room
    S.ins = tbl.inset();
    solutionBars(ctx, S.ins);
    await ctx.play(Write(S.solveEq, { runTime: 1.2 }));
    await ctx.play(S.nl.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([Create(S.bt, { runTime: 0.8 }), Create(S.bg, { runTime: 0.8 }), Write(S.lt, { runTime: 0.5 }), Write(S.lg, { runTime: 0.5 })], { lagRatio: 0.3 }));
  });

  beat('table', {
    learn: 'Each line: a statement, then its reason. Free $x$ from the brackets: $4(x-2)$ is 4 times $x$ minus 4 times 2: the *distributive property*.',
    teach: 'Line 1 frees $x$ from the brackets.',
    ask: 'Why start by rewriting 4(x − 2), and why is it the same as 4x − 8?',
    answer: 'The x inside the brackets can’t be moved on its own until the brackets are gone. The 4 multiplies each part inside: 4 times x minus 4 times 2 is 4x − 8. That is the distributive property, written as line 1’s reason.',
  }, async (ctx) => {
    tints(ctx, TT.eq, TT.line1);
    ctx.say();
    S.tbl.blank('add', 'r');
    const head = S.tbl.mobs.slice(12); // the "statement" and "reason" headings (none on a phone)
    if (head.length) await ctx.play(Write(head, { runTime: 0.5 }));
    // 4(x − 2) flies down from the equation over the bars; = 4x − 8 is new
    await morphRow(ctx, S.tbl, 'distrib', { extra: [S.solveEq] });
    await ctx.play(S.tbl.flash('distrib'));
  });

  beat('chain', {
    learn: 'Line 2: $7 + x$ equals $4(x-2)$, which equals $4x - 8$. So $7 + x = 4x - 8$, by the transitive property.',
    teach: 'Line 2: the transitive property.',
    ask: 'Why does 7 + x = 4x − 8 follow?',
    answer: '7 + x = 4(x − 2) and 4(x − 2) = 4x − 8, so by the transitive property 7 + x = 4x − 8.',
  }, async (ctx) => {
    tints(ctx, TT.eq, TT.line1);
    ctx.say();
    // = 4x − 8 comes down from line 1, 4(x − 2) drops out, and 7 + x comes in from the equation
    await morphRow(ctx, S.tbl, 'trans', { prev: 'distrib', key: [['4(x-2)', null]], extra: [S.solveEq] });
    await ctx.play(S.tbl.flash('trans'));
  });

  beat('gather', {
    learn: 'Now $x$ is on both sides of line 2. To get $x$ alone, first clear it from one side. What could we take away from both sides?',
    teach: 'What could we take away from both sides?',
    ask: 'How can we clear x from the left side of 7 + x = 4x − 8?',
    answer: 'Take x away from each side: 7 + x − x is 7, and 4x − 8 − x is 3x − 8.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(Indicate(cellOf(S.tbl, 'trans', 's'), { scale: 1.12, runTime: 0.9 }));
    await ctx.wait(0.6);
    await ctx.play(Indicate([S.bt, S.bg], { scale: 1.06, runTime: 0.9 }));
    await ctx.wait(1.2);
  });

  beat('subtract', {
    learn: 'Take $x$ from each side: both bars lose the same piece, so they stay equal. Line 3, $7 = 3x - 8$, has the reason *subtraction property*.',
    teach: 'Line 3: the subtraction property.',
    ask: 'Why are the two sides still equal after x is taken from each?',
    answer: 'Equal amounts minus the same piece stay equal: the subtraction property.',
  }, async (ctx) => {
    tints(ctx, TT.line3);
    ctx.say();
    const xs = [piece(7, 12, 14), piece(7, 12, 48)];
    const xl = pieceLabel(7, 12, 48, 'x');
    await ctx.play(FadeIn([...xs, xl], { runTime: 0.5 }));
    await ctx.play(Indicate([...xs, xl], { scale: 1.1, runTime: 0.7 }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 7 }, { runTime: 1.1 }), S.bg.moveTo({ b: 7 }, { runTime: 1.1 }), FadeOut([...xs, xl], { runTime: 1.1 })]));
    // the "+ x" drops out of the left side and 4x becomes 3x
    await morphRow(ctx, S.tbl, 'sub', { prev: 'trans', key: [['+x', null], ['4', '3']] });
  });

  beat('which-property', {
    learn: 'Line 4 is $15 = 3x$. Watch what happens to both bars. Then tap its reason: Addition, Subtraction or Symmetric, below.',
    teach: 'Tap the box with line 4’s reason.',
    ask: 'Which property takes 7 = 3x − 8 to 15 = 3x?',
    answer: 'The addition property: 8 is added to each side.',
  }, async (ctx) => {
    // line 4's two sides are tinted as the table draws them (15 teal, 3x gold); that gives nothing of the reason away
    tints(ctx, TT.line4);
    ctx.say();
    // line 4: an 8-piece is added to each side; its reason is left blank
    await morphRow(ctx, S.tbl, 'add', { prev: 'sub', key: [['7', null], ['-8', null]], blank: true });
    S.p8 = [piece(7, 15, 14), piece(7, 15, 48)];
    dyn(S.p8);
    S.p8l = dyn(pieceLabel(7, 15, 48, '8'));
    await ctx.play(FadeIn([...S.p8, S.p8l], { runTime: 0.5 }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 15 }, { runTime: 1.1 }), S.bg.moveTo({ b: 15 }, { runTime: 1.1 })]));
    const w = (S.opts = options(ctx, [{ id: 'add', text: 'Addition' }, { id: 'sub', text: 'Subtraction' }, { id: 'sym', text: 'Symmetric' }]));
    await ctx.play(cam(ctx, Object.assign({ ins: Object.assign({}, S.ins, w.inset()) }, SOLVE), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'add' });
    ctx.say(g === 'add'
      ? 'Addition: 8 was added to each side. $7 + 8 = 15$ and $3x - 8 + 8 = 3x$, so they stay equal: the *addition property*.'
      : g === 'sym'
        ? 'Symmetric only turns a line around. Here 8 was added to each side: $7 + 8 = 15$, and $3x - 8 + 8 = 3x$.'
        : 'Addition: 8 was added to each side. The “− 8” tempts you toward subtraction, but this step adds 8 to both bars.', 'The fourth line’s reason.');
    await ctx.play(w.reveal('add'));
    await ctx.play(S.tbl.fill('add', 'r', Q.STEPS[3].why));
    await ctx.play(Indicate([...S.p8, S.p8l], { scale: 1.15, runTime: 0.9 }));
  });

  beat('divide', {
    learn: 'Line 5 divides each side by 3 (never by 0: that has no answer). Cut each bar in 3 equal parts, keep one: the *division property*.',
    teach: 'Line 5: the division property.',
    ask: 'Why may we divide both sides by 3?',
    answer: 'Equal numbers divided by the same number stay equal: the division property. Never by 0, since dividing by 0 has no answer. Both bars end at 5.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the full table replaces the four-line one: the first four lines are put straight back where they were
    S.tbl.destroy();
    const tbl = (S.tbl = W.proof(ctx.scene, ROWS, {}));
    ctx.scene.add(tbl.mobs.slice(0, 12), tbl.mobs.slice(18));
    tbl.set('add', 'r', Q.STEPS[3].why);
    S.ins = tbl.inset();
    const gone = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([gone, FadeOut([...(S.p8 || []), S.p8l].filter((m) => m && m.scene), { runTime: 0.6 }), cam(ctx, Object.assign({ ins: S.ins }, SOLVE), { runTime: 1 })].filter(Boolean)));
    S.dyn = [];
    // each side divided by 3: three equal parts, keep one
    const cuts = [5, 10].flatMap((c) => [14, 48].map((lift) => piece(c - 0.02, c + 0.02, lift)));
    await ctx.play(FadeIn(cuts, { runTime: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 5 }, { runTime: 1.2 }), S.bg.moveTo({ b: 5 }, { runTime: 1.2 }), FadeOut(cuts, { runTime: 1.2 })]));
    // 15 and the 3 drop out; = x stays
    await morphRow(ctx, tbl, 'div', { prev: 'add', key: [['15', null], ['3', null]] });
  });

  beat('solution', {
    learn: 'Line 6 turns $5 = x$ around to $x = 5$: the symmetric property. Each line follows from the last, so only $x = 5$ makes the sides equal.',
    teach: 'Line 6: the symmetric property.',
    ask: 'Why is the last step, x = 5, needed, and what does the whole chain show?',
    answer: 'Only to put x first; it uses the symmetric property. Since each line follows from the one before, any x that makes the two sides equal must be 5.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the x and the 5 trade places
    await morphRow(ctx, S.tbl, 'sym', { prev: 'div' });
    await ctx.play(S.tbl.flash('sym'));
    const same = dyn(new Label('=', { at: [5, 0], dx: 14 * ctx.uiScale, dy: -31 * ctx.uiScale, size: 18, color: K.text, z: 30 }));
    await ctx.play(Write(same, { runTime: 0.6 }));
  });

  // ================================================================== the same to both sides, for any number
  // the two laws, both starting at one left edge, so the morph from + to × keeps the part that does not change still
  const ADD_LAW = `\\text{if }${L('a')}=${R('b')}\\text{, then }${L('a')}+c=${R('b')}+c`;
  const MUL_LAW = `\\text{if }${L('a')}=${R('b')}\\text{, then }${L('a')}c=${R('b')}c`;
  // the same law for two equations: "and c = d" comes in, and the c on the right becomes d
  const MUL2_LAW = `\\text{if }${L('a')}=${R('b')}\\text{ and }c=d\\text{, then }${L('a')}c=${R('b')}d`;
  beat('any-number', {
    learn: 'Lines 3 to 5 did the same to both sides. Does that work for every number $c$? Watch both bars get the same piece $c$ as it changes.',
    teach: 'The same piece $c$ on both bars, for any $c$.',
    ask: 'If a = b, is a + c = b + c for every number c? And a − c = b − c?',
    answer: 'Yes: whatever c is, both bars grow (or shrink) by the same piece and stay equal. These are the addition and subtraction properties.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    // the equation and the equals sign give way; a piece c sits on the end of each bar, then c glides through many values
    const st = (S.addC = { c: 0 });
    const box = (lift) => {
      const p = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: K.text, width: 1.5, dash: '4 3', z: 20 });
      p.addUpdater((m, sc) => { const k = (sc.uiScale || 1) / sc.cam.s, y = lift * k, h = 6 * k, a = Math.min(5, 5 + st.c), b = Math.max(5, 5 + st.c); m.pts = [[a, y - h], [b, y - h], [b, y + h], [a, y + h]]; });
      return p;
    };
    const pcs = dyn([box(14), box(48)]);
    const cl = dyn(new Label('c', { at: [5, 0], size: 17, color: K.text, z: 30 }));
    cl.addUpdater((m, sc) => { m.at = [5 + st.c / 2, 0]; m.dy = -(48 + 18) * (sc.uiScale || 1); });
    await ctx.play(FadeOut([S.solveEq, ...S.dyn.filter((m) => m.scene && !pcs.includes(m) && m !== cl)], { runTime: 0.6 }));
    S.dyn = [...pcs, cl];
    const set = (v) => { st.c = Math.round(v * 10) / 10; S.bt.setBar({ b: 5 + st.c }); S.bg.setBar({ b: 5 + st.c }); };
    await ctx.play(FadeIn([...pcs, cl], { runTime: 0.5 }));
    await glide(ctx, [0, 4, -3, 2.5], set, 1.3);
    // the law, above the bars where the equation was
    const sz = n ? 18 : 20, x0 = 6 - W.measure(ADD_LAW, { tex: true, size: sz * ui }).w / 2 / ctx.scene.cam.s;
    S.law = dyn(new Label(ADD_LAW, { at: [x0, 0], dy: -86 * ui, size: sz, align: 'left', z: 30 }));
    S.lawX = x0;
    await ctx.play(Write(S.law, { runTime: 1.2 }));
    await ctx.play(Indicate([S.lt, S.lg], { scale: 1.15, runTime: 0.8 }));
  });

  beat('multiply', {
    learn: 'Stretch both bars by the same number $c$, and they stay equal too. That is the *multiplication property*.',
    teach: 'Both bars stretched by the same factor $c$.',
    ask: 'If a = b, why is ac = bc?',
    answer: 'Both sides are one number, so multiplying each by c gives one number again: the multiplication property. Dividing works the same way, except never by 0. (The bars show only positive factors; the property holds for every c.)',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    // the pieces go and both bars come back to 5; then they stretch together
    const pcs = S.dyn.filter((m) => m.scene && m !== S.law);
    await ctx.play(AnimGroup([FadeOut(pcs, { runTime: 0.6 }), S.bt.moveTo({ b: 5 }, { runTime: 0.9 }), S.bg.moveTo({ b: 5 }, { runTime: 0.9 })]));
    S.dyn = [S.law];
    const set = (v) => { const k = Math.round(v * 20) / 20; S.bt.setBar({ b: 5 * k }); S.bg.setBar({ b: 5 * k }); };
    await glide(ctx, [1, 2.6, 0.5, 2], set, 1.3);
    // the + signs drop out: a + c becomes ac, the rest of the line stays still
    const law2 = dyn(new Label(MUL_LAW, { at: [S.lawX, 0], dy: -86 * ui, size: S.law.size, align: 'left', z: 30 }));
    await ctx.play(TransformMatchingTex(S.law, law2, { runTime: 1.2 }));
    S.law = law2;
    await ctx.play(Indicate([law2, S.lt, S.lg], { scale: 1.1, runTime: 0.8 }));
  });

  beat('c-equals-d', {
    learn: 'If $c = d$ too, $c$ and $d$ name one number, so stretching $a$ by $c$ and $b$ by $d$ keeps them equal. Likewise $a + c = b + d$.',
    teach: 'If $c = d$ as well.',
    ask: 'If a = b and c = d, why is ac = bd, and why is a + c = b + d?',
    answer: 'c and d are two names for one number, so multiplying (or adding) by c and by d does the same thing to two names of one number. The results name one number too.',
  }, async (ctx) => {
    tints(ctx, TT.a, TT.b);
    ctx.say();
    const ui = ctx.uiScale;
    // the stretch of the last beat (by 2) is c on the teal bar and d on the gold bar: one number, two names
    const law3 = dyn(new Label(MUL2_LAW, { at: [S.lawX, 0], dy: -86 * ui, size: S.law.size, align: 'left', z: 30 }));
    // a narrow stage: the longer line shrinks so it still fits between the side insets
    const lo = ctx.insets.left + 8, hi = ctx.size.w - ctx.insets.right - 8;
    const lw = W.measure(MUL2_LAW, { tex: true, size: S.law.size * ui }).w, k = Math.min(1, (hi - lo) / lw);
    law3.size = S.law.size * k;
    const left = ctx.scene.cam.toScreen([S.lawX, 0])[0];
    law3.dx = Math.max(0, lo - left) + Math.min(0, hi - (left + lw * k));
    await ctx.play(TransformMatchingTex(S.law, law3, { runTime: 1.3 }));
    S.law = law3;
    await ctx.play(Indicate([S.bt, S.lt], { scale: 1.08, runTime: 0.7 }));
    await ctx.play(Indicate([S.bg, S.lg], { scale: 1.08, runTime: 0.7 }));
  });

  // ================================================================== substitution
  // the three rows: the equation, what we are told, and the equation with 3 in y's place
  const subRows = (ctx) => {
    const n = ctx.narrow, i = ctx.insets, ui = ctx.uiScale;
    const mid = (i.top + ctx.size.h - i.bottom) / 2, gap = (n ? 58 : 62) * ui;
    return { sz: n ? 24 : 30, ys: [mid - gap, mid, mid + gap] };
  };
  beat('substitution', {
    learn: 'A new equation: $x - y = 10$. We are also told that $y = 3$. Since $y$ and 3 name the same number, what does the equation become?',
    teach: 'Given $x - y = 10$ and $y = 3$.',
    ask: 'If y = 3, what does x − y = 10 become?',
    answer: 'x − 3 = 10: 3 takes the place of y.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.y3);
    ctx.say();
    const r = subRows(ctx);
    S.subEq = dyn(M(`x-${L('y')}=10`, [cx(ctx), r.ys[0]], { size: r.sz }));
    S.given = dyn(M(`\\text{if }${L('y')}=${R('3')}`, [cx(ctx), r.ys[1]], { size: r.sz }));
    await ctx.play(Write(S.subEq, { runTime: 1 }));
    await ctx.play(Write(S.given, { runTime: 1 }));
    await ctx.wait(0.3);
    await ctx.play(Indicate([S.subEq, S.given], { scale: 1.08, runTime: 0.8 }));
    await ctx.wait(1.2);
  });

  beat('substitute', {
    learn: 'So 3 can take $y$’s place: $x - 3 = 10$. Putting one name of a number in place of another is the *substitution property*.',
    teach: 'The substitution property.',
    ask: 'Which property lets 3 replace y in x − y = 10?',
    answer: 'The substitution property: since y = 3, the 3 may stand wherever y stands.',
  }, async (ctx) => {
    tints(ctx, TT.y3);
    ctx.say();
    const r = subRows(ctx);
    const then = dyn(M(`\\text{then }x-${R('3')}=10`, [cx(ctx), r.ys[2]], { size: r.sz }));
    // a copy of the equation comes down: y drops out, and the gold 3 flies in from "if y = 3"
    await ctx.play(TransformMatchingTex(ghost(ctx, S.subEq), then, { key: [['y', null]], extra: [S.given], runTime: 1.4 }));
    await ctx.play(Indicate(then, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== squares and square roots
  beat('square', {
    learn: '$3^2$, said “3 squared”, is $3 \\times 3 = 9$. A number whose square is 9 is a *square root* of 9, so 3 is one.',
    teach: '$3^2 = 3 \\times 3 = 9$: 3 is a square root of 9.',
    ask: 'What is a square root of 9?',
    answer: 'A number whose square is 9; 3 is one, since 3 × 3 = 9.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const mid = (i.top + ctx.size.h - i.bottom) / 2;
    const eq = dyn(M('3^2=3\\times 3=9', [cx(ctx), mid - 24 * ui], { size: n ? 30 : 38 }));
    const root9 = dyn(T('3 is a square root of 9', [cx(ctx), mid + 34 * ui], { size: n ? 17 : 20, color: K.muted }));
    await ctx.play(Write(eq, { runTime: 1.2 }));
    await ctx.wait(0.4);
    await ctx.play(Indicate(eq, { scale: 1.08, runTime: 0.8 }));
    await ctx.play(Write(root9, { runTime: 1 }));
  });

  beat('root-rule', {
    learn: 'One more property: if two numbers are equal, so are their square roots. Next, we test it.',
    teach: 'Equal numbers, equal roots.',
    ask: 'What does this new property say?',
    answer: 'If two numbers are equal, their square roots are equal too. The next step puts it to a test.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const mid = (i.top + ctx.size.h - i.bottom) / 2, w = ctx.size.w - i.left - i.right - 40;
    const rule = dyn(T('Equal numbers have equal square roots.', [cx(ctx), mid], { size: n ? 20 : 26, width: Math.min(w, 560 * ui) }));
    await ctx.play(Write(rule, { runTime: 1.6 }));
  });

  beat('squares', {
    learn: 'Test it: $x^2$ and 9 are equal, so the rule says their roots, $x$ and 3, are equal. Must $x$ be 3? Tap Yes or No below.',
    teach: 'Tap Yes or No: if $x^2 = 9$, is $x = 3$?',
    ask: 'If x² = 9, what can x be?',
    answer: '3 or −3: a negative times a negative is positive, so (−3) × (−3) = 9 as well.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    S.x2 = dyn(M('x^2=9', [cx(ctx), ins.top + 34], { size: n ? 32 : 38 }));
    camNow(ctx, { x0: -5.4, x1: 5.4, top: 3.9, topPx: 10, botPx: 70, ins: { top: 70, bottom: w.inset().bottom } });
    await ctx.play(Write(S.x2, { runTime: 1.2 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no' ? 'No: a negative times a negative is positive, so $(-3) \\times (-3) = 9$ too. $x$ could be 3 or −3.'
      : 'Not necessarily: a negative times a negative is positive, so $(-3) \\times (-3) = 9$ too. $x$ could be 3 or −3.', 'Two numbers square to 9.');
    await ctx.play(w.reveal('no'));
    // on a phone only −3, 0 and 3 are labeled, so the labels never run together
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [-4, 4], ticks: { every: 1, label: n ? [-3, 0, 3] : 1 }, id: 'roots' });
    const p3 = S.nl.point('p3', { c: 3 }, { name: '', color: K.truth, r: 6 }), m3 = S.nl.point('m3', { c: -3 }, { name: '', color: K.truth, r: 6 });
    const arc = (sx) => F.curve([[sx * 3, 0.2], [sx * 2.9, 1.5], [sx * 1.9, 2.8], [sx * 0.55, 3.45]], { stroke: K.truth, width: 2 });
    const a1 = dyn(arc(1)), a2 = dyn(arc(-1));
    const nine = dyn(new Label('9', { at: [0, 3.6], size: 26, color: K.text, z: 30 }));
    const t1 = dyn(new Label('3^2', { at: [2.6, 2.2], dx: 18 * ui, size: 18, color: K.truth, z: 30 })), t2 = dyn(new Label('(-3)^2', { at: [-2.6, 2.2], dx: -22 * ui, size: 18, color: K.truth, z: 30 }));
    S.pts3 = [p3, m3];
    await ctx.play(S.nl.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([p3.show(), m3.show()]));
    await ctx.play(AnimGroup([Create(a1, { runTime: 1.1 }), Create(a2, { runTime: 1.1 })]));
    await ctx.play(AnimGroup([Write(nine, { runTime: 0.6 }), Write(t1, { runTime: 0.8 }), Write(t2, { runTime: 0.8 })]));
  });

  beat('root-sign', {
    learn: 'So 3 and −3 are both square roots of 9. The sign √ names only the one that isn’t negative: $\\sqrt{9} = 3$.',
    teach: '$\\sqrt{9} = 3$, not −3.',
    ask: 'What does √9 mean?',
    answer: 'The square root of 9 that is not negative: 3.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await hideOpts(ctx);
    await swapTex(ctx, S.x2, '\\sqrt{9}=3\\textcolor{#888888}{\\text{, not }{-}3}');
    await ctx.play(Indicate(S.pts3[0].mobs || [], { scale: 1.6, runTime: 0.9 }));
  });

  // the square roots property, with its fine print underlined
  const PROP = '\\text{if }a=b\\,\\underline{\\ \\ge 0\\ }\\text{, then }\\sqrt{a}=\\sqrt{b}';
  beat('confess', {
    learn: 'I have to confess: my rule was loose. 9 has two roots, so the *square roots property* uses √, the one that isn’t negative.',
    teach: 'The square roots property.',
    ask: 'Why does the square roots property use √, and why does it need a = b ≥ 0?',
    answer: 'Both 3 and −3 square to 9; √ picks the one that is not negative, so the property gives one answer. “≥ 0” means 0 or more: no number times itself is negative, so a negative number has no square root.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ins = ctx.insets;
    const title = dyn(T('square roots property', [cx(ctx), ins.top + 18], { size: n ? 17 : 19 }));
    const prop = dyn(M(PROP, [cx(ctx), ins.top + 54], { size: n ? 19 : 26 }));
    // what "≥ 0" means and why it is there: one line on a wide stage, three on a phone; each shrinks to keep a margin on a
    // narrow stage (teaching mode draws everything larger)
    const noteFs = n ? 15 : 18, ui = ctx.uiScale;
    const noteLines = n ? ['\\ge 0\\text{ means 0 or more: a negative}', '\\text{number has no square root, since no}', '\\text{number times itself is negative}']
      : ['\\ge 0\\text{ means 0 or more: a negative number has no square root, since no number times itself is negative}'];
    const note = noteLines.map((t, k) => dyn(M(t, [cx(ctx), ins.top + (n ? 84 + 21 * k * ui : 100)], {
      size: noteFs * Math.min(1, (ctx.size.w - 64) / W.measure(t, { tex: true, size: noteFs * ui }).w), color: K.muted })));
    await ctx.play(Write(title, { runTime: 0.8 }));
    await ctx.play(Write(prop, { runTime: 2 }));
    await ctx.wait(0.4);
    await ctx.play(Indicate(prop, { scale: 1.06, runTime: 0.8 }));
    await ctx.play(LaggedStart(note.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
  });

  beat('mtal-points', {
    learn: 'Points $M$, $T$, $A$, $L$ lie on a line, and $MT^2 = AL^2$: length $MT$ squared is $AL$ squared. Does that force $MT = AL$?',
    teach: 'Given: $MT^2 = AL^2$.',
    ask: 'What does MT² mean, and does MT² = AL² force MT = AL?',
    answer: 'MT² is the length MT, the distance from M to T, squared: MT times MT. Yes, here it does force MT = AL, unlike x² = 9, because lengths are never negative (the next step shows how).',
  }, async (ctx) => {
    tints(ctx, TT.mtal);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, pts = Q.MTAL;
    // four points M, T, A, L with MT and AL as bars; the property stays above them
    camNow(ctx, { x0: -1.2, x1: 7.2, topPx: 52, botPx: 190, ins: { top: n ? 160 : 134 } }); // under the property and its note
    const axis = dyn(Line([-0.8, 0], [6.8, 0], { stroke: K.text, width: 2, z: 10 }));
    const heads = dyn([W.chevron(() => [-0.8, 0], [-1, 0], { stroke: K.text, width: 2, z: 10 }), W.chevron(() => [6.8, 0], [1, 0], { stroke: K.text, width: 2, z: 10 })]);
    const dots = Object.entries(pts).map(([, x]) => dyn(new Dot([x, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 20 })));
    const names = Object.entries(pts).map(([l, x]) => dyn(new Label(l, { at: [x, 0], dy: 24 * ui, size: 21, color: K.text, z: 30 })));
    const mt = dyn(makeBar(K.left, pts.M, pts.T, 16)), al = dyn(makeBar(K.right, pts.A, pts.L, 16));
    await ctx.play(AnimGroup([Create(axis, { runTime: 0.9 }), FadeIn(heads, { runTime: 0.7 })]));
    await ctx.play(LaggedStart(dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(names[k], { runTime: 0.5 })])), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Create(mt, { runTime: 0.8 }), Create(al, { runTime: 0.8 })], { lagRatio: 0.3 }));
    const e1 = dyn(new Label(`\\text{given: }${L('MT^2')}=${R('AL^2')}`, { at: [3, 0], dy: 70 * ui, size: n ? 22 : 26, z: 30 }));
    S.mtal = { mt, al, e1 };
    await ctx.play(Write(e1, { runTime: 1 }));
  });

  beat('mtal', {
    learn: '$MT$ and $AL$ are lengths, never negative, so $\\sqrt{MT^2}$ is $MT$ and $\\sqrt{AL^2}$ is $AL$. The square roots property gives $MT = AL$.',
    teach: 'Lengths, so $MT = AL$.',
    ask: 'Why may we conclude MT = AL from MT² = AL²?',
    answer: 'The square roots property gives √(MT²) = √(AL²). MT and AL are lengths, never negative, so those roots are MT and AL themselves.',
  }, async (ctx) => {
    tints(ctx, TT.mtal);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, w = ctx.size.w - ctx.insets.left - ctx.insets.right - 24;
    await ctx.play(Indicate([S.mtal.mt, S.mtal.al], { scale: 1.08, runTime: 0.8 }));
    const e2 = dyn(new Label(`${L('MT')}=${R('AL')}`, { at: [3, 0], dy: 112 * ui, size: n ? 22 : 26, z: 30 }));
    // a copy of the given line comes down: "given:" and both squares drop out, MT = AL stays
    await ctx.play(TransformMatchingTex(ghost(ctx, S.mtal.e1), e2, { runTime: 1.3 }));
    await ctx.wait(0.4);
    // closing the loop with the test: x was not known to be non-negative
    // one line on a wide stage, two on a phone
    const fs = n ? 15 : 18, lines = n ? ['x\\text{ could be }{-3}\\text{,}', '\\text{which is why }x^2=9\\text{ didn’t force }x=3.']
      : ['x\\text{ could be }{-3}\\text{, which is why }x^2=9\\text{ didn’t force }x=3.'];
    const back = lines.map((t, k) => dyn(new Label(t, { at: [3, 0], dy: (150 + 22 * k) * ui, size: fs * Math.min(1, w / W.measure(t, { tex: true, size: fs * ui }).w), color: K.muted, z: 30 })));
    await ctx.play(LaggedStart(back.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
  });

  // ================================================================== snails and equivalence relations
  const SENT = [
    ['reflexive property', 'A is as slow as A.'],
    ['symmetric property', 'When A is as slow as B, B is just as slow as A.'],
    ['transitive property', 'When A is as slow as B and B is as slow as C, A is as slow as C too.'],
  ];
  beat('snails', {
    learn: 'Three snails, $A$, $B$ and $C$, crawl side by side at exactly the same pace. Each one is as slow as each of the others.',
    teach: 'Three snails at the same pace.',
    ask: 'Is snail A as slow as snail C?',
    answer: 'Yes: all three crawl at the same pace.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    // the text block (written in the next two beats): beside the snails on a wide stage, above them on a phone
    const fs = n ? 15 : 17, nameFs = n ? 14 : 16;
    const x0 = n ? ins.left + 12 : Math.round(ctx.size.w * 0.5), bw = (n ? ctx.size.w - ins.left - ins.right - 24 : ctx.size.w - ins.right - 12 - x0);
    const hs = SENT.map(([nm, s]) => W.measure(s, { size: fs * ui, width: bw }).h + W.measure(nm, { size: nameFs * ui }).h + 6 * ui);
    const gap = (n ? 10 : 20) * ui;
    let y = ins.top + (n ? 6 : 14);
    S.rows = SENT.map(([nm, s], k) => {
      const top = y; y += hs[k] + gap;
      const nameM = dyn(T(nm, [x0, top + 8 * ui], { size: nameFs, align: 'left', color: K.text, text: true }));
      const sentM = dyn(T(s, [x0, top + 20 * ui], { size: fs, align: 'left', valign: 'top', width: bw, color: K.text }));
      return { nameM, sentM, top };
    });
    S.eqv = dyn(T('equivalence relation', [x0, y + 8 * ui], { size: n ? 17 : 21, align: 'left', color: K.text }));
    // wide: the figure takes the left half; narrow: it sits under the text block
    const ex = n ? { top: Math.ceil(y + 34 * ui - ins.top) } : { right: Math.ceil(ctx.size.w - x0 + 8) };
    camNow(ctx, { x0: -1.5, x1: 9.2, top: 5.0, bot: 0.4, ins: ex });
    const tracks = [[3.7, 'A', 0.3], [1.85, 'B', 1.3], [0.0, 'C', 0.8]];
    const snails = tracks.map(([yy, nm, sx]) => ({ nm, art: F.snail(sx, yy + 0.04, 1.15) }));
    const lines = tracks.map(([yy]) => dyn(Line([-0.2, yy], [8.8, yy], { stroke: K.muted, width: 1.5, z: 3 })));
    const nm = tracks.map(([yy, t]) => dyn(new Label(t, { at: [-1.0, yy + 0.45], size: 22, color: K.text, z: 30 })));
    dyn(snails.flatMap((s) => s.art));
    S.crawlAll = snails.flatMap((s) => s.art);
    await ctx.play(AnimGroup([LaggedStart(lines.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), Write(nm, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(snails.map((s) => LaggedStart(s.art.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 })), { lagRatio: 0.3 }));
    // all three crawl at exactly the same pace
    await ctx.play(crawl(S.crawlAll, 2.0, 3.2));
  });

  beat('snail-laws', {
    learn: '“Is as slow as” obeys the same three properties as “=”: reflexive, symmetric and transitive. Read the three sentences.',
    teach: 'Three sentences about the snails.',
    ask: 'Which property does “A is as slow as A” show?',
    answer: 'The reflexive property.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const rows = S.rows;
    await ctx.play(Write(rows[0].nameM, { runTime: 0.5 }));
    await ctx.play(Write(rows[0].sentM, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Write(rows[1].nameM, { runTime: 0.5 }), crawl(S.crawlAll, 1.4, 2.2)]));
    await ctx.play(Write(rows[1].sentM, { runTime: 1.5 }));
    await ctx.play(Write(rows[2].nameM, { runTime: 0.5 }));
    await ctx.play(Write(rows[2].sentM, { runTime: 2 }));
  });

  beat('equivalence', {
    learn: 'A phrase linking two things, like “is as slow as” or “=”, is a *relation*. One with all three properties is an *equivalence relation*.',
    teach: 'An equivalence relation.',
    ask: 'What makes a relation an equivalence relation?',
    answer: 'It is reflexive, symmetric and transitive, so it behaves like equals.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(Write(S.eqv, { runTime: 1 }));
    await ctx.play(Indicate(S.eqv, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== your turn
  const CARDS = [
    { id: 'r1', text: 'is the same color as', tag: 'same color' },
    { id: 'r2', text: 'is older than', tag: 'older than' },
    { id: 'r3', text: 'is a friend of', tag: 'friend of' },
  ];
  beat('your-turn', {
    learn: 'Your turn. Which relations act like equals, with all three properties? Drag each card onto “acts like equals” or “doesn’t”.',
    teach: 'Drag each card into one of the two boxes.',
    ask: 'Which of the three is an equivalence relation? Why not the others?',
    answer: '“Is the same color as”. “Is older than” is neither reflexive nor symmetric; “is a friend of” is not transitive (and usually not reflexive either).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const w = (S.sort = W.sorter(ctx.scene, CARDS, [{ id: 'like', text: 'acts like equals' }, { id: 'not', text: 'doesn’t' }], { size: n ? 14 : 16, markWrong: true }));
    // after the answer: why "is the same color as" has each property. Beside the "acts like equals" box, where the same-color
    // card lands, when the list fits there at a readable size; otherwise (a phone, or teaching mode's larger text) one line
    // under each of the three words
    const WHY = ['matches itself', 'matching goes both ways', 'a match of a match matches'];
    const lines = ['is the same color as:', ...WHY];
    const box = w.mobs.find((m) => m.attrs && m.attrs['data-bin'] === 'like');
    const right = box ? box.pts[0][0] - 14 * ui : 0, room = right - ins.left - 12;
    const fit = box && !n ? room / Math.max(...lines.map((t) => W.measure(t, { size: 15 * ui }).w)) : 0;
    const beside = fit >= 0.92;
    const wordsY = ins.top + 28;
    const sp = n ? Math.min(104 * ui, (ctx.size.w - 24) / 3) : (beside ? 150 : 190) * ui;
    const words = ['reflexive', 'symmetric', 'transitive'].map((s, k) => dyn(T(s, [cx(ctx) + (k - 1) * sp, wordsY], { size: n ? 17 : 20, color: K.text })));
    let why, whyHead, picTop;
    if (beside) {
      const fs = 15 * Math.min(1, fit), by = box.pts[0][1];
      [whyHead, ...why] = lines.map((t, k) => dyn(T(t, [right, by + 12 * ui + k * 20 * ui], { size: fs, color: k ? K.text : K.muted, align: 'right' })));
      picTop = 52;
    } else if (n) {
      const whyFs = 13, whyY = wordsY + 44 * ui;
      why = WHY.map((s, k) => dyn(T(s, [cx(ctx) + (k - 1) * sp, whyY], { size: whyFs, color: K.text, valign: 'top', width: sp - 8 * ui })));
      whyHead = dyn(T(lines[0], [cx(ctx), wordsY + 24 * ui], { size: whyFs, color: K.muted }));
      picTop = Math.ceil(whyY - ins.top + 46 * ui);
    } else {
      const whyFs = 15, whyY = wordsY + 26 * ui;
      why = WHY.map((s, k) => dyn(T(s, [cx(ctx) + (k - 1) * sp, whyY], { size: whyFs, color: K.text, valign: 'top' })));
      whyHead = dyn(T('same color:', [cx(ctx) - sp - W.measure(WHY[0], { size: whyFs * ui }).w / 2 - 14 * ui, whyY + 9 * ui], { size: whyFs, color: K.muted, align: 'right' }));
      picTop = Math.ceil(whyY - ins.top + 24 * ui);
    }
    // the picture area above the sorter, empty until the answer
    const pic = camNow(ctx, n ? { x0: -0.4, x1: 10.4, top: 7.5, bot: 0, botPx: 46, ins: { top: picTop, bottom: w.inset().bottom } } : { x0: -1.0, x1: 14.2, top: 4.3, bot: 0, botPx: 46, ins: { top: picTop, bottom: w.inset().bottom } });
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const draft = await ctx.ask(w, { default: Q.KEY });
    const dr = draft || Q.KEY;
    const friendsWrong = dr.r3 === 'like';
    const allRight = Object.keys(Q.KEY).every((k) => dr[k] === Q.KEY[k]);
    ctx.say(allRight
      ? 'Right. Same color has all three. No one is older than themselves, and a friend’s friend can be a stranger.'
      : friendsWrong
        ? 'Friendship goes both ways, so it looks like equals. But your friend’s friend can be a stranger: not transitive.'
        : 'Older than fails: no one is older than themselves, and it only goes one way. Same color has all three.', 'The three relations, sorted.');
    await ctx.play(w.reveal(Q.KEY));
    await ctx.play(LaggedStart([Write(whyHead, { runTime: 0.5 }), ...why.map((m) => Write(m, { runTime: 0.8 }))], { lagRatio: 0.6 }));
    // a friend of: A and B are friends, B and C are friends, A and C are strangers
    const ox = n ? 1.2 : 7.2, oy = 0.2;
    const pa = dyn(F.person(ox + 0.8, oy, 1.8)), pb = dyn(F.person(ox + 3.6, oy, 1.8)), pc = dyn(F.person(ox + 6.4, oy, 1.8));
    const nmA = ['A', 'B', 'C'].map((t, k) => dyn(new Label(t, { at: [ox + 0.8 + 2.8 * k, oy], dy: 20 * ui, size: 18, color: K.text, z: 30 })));
    const link = (xa, xb) => dyn(F.curve([[xa, oy + 1.9], [(xa + xb) / 2, oy + 2.9], [xb, oy + 1.9]], { stroke: K.text, width: 2 }));
    const l1 = link(ox + 0.8, ox + 3.6), l2 = link(ox + 3.6, ox + 6.4);
    const q = dyn(new Label('?', { at: [ox + 3.6, oy + 3.2], size: 26, color: K.muted, z: 30 }));
    const gap = dyn(F.curve([[ox + 0.8, oy + 2.1], [ox + 3.6, oy + 3.8], [ox + 6.4, oy + 2.1]], { stroke: K.muted, width: 1.5, dash: '4 4' }));
    await ctx.play(LaggedStart([...pa, ...pb, ...pc].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.02 }));
    await ctx.play(AnimGroup([Write(nmA, { runTime: 0.5 }), Create(l1, { runTime: 0.8 }), Create(l2, { runTime: 0.8 })]));
    const notT = dyn(new Label('not transitive', { at: [ox + 3.6, oy], dy: 38 * ui, size: n ? 13 : 15, color: K.muted, z: 30, text: true }));
    await ctx.play(AnimGroup([Create(gap, { runTime: 0.8 }), Write(q, { runTime: 0.6 })]));
    await ctx.play(Write(notT, { runTime: 0.6 }));
    // older than: one person, and "older than myself?" struck through
    // wide: the person stands far left, so its words have room before the friends start at x = 8
    // the words start a few px right of the figure, whatever the zoom; the strike covers "older than myself"
    const askFs = n ? 15 : 17, tdx = 8 * ui, strikeW = W.measure('older than myself', { size: askFs * ui }).w;
    const askW = W.measure('older than myself?', { size: askFs * ui }).w;
    const ex0 = n ? 1.4 : ox + 0.3 - 0.6 - (tdx + askW + 36 * ui) / pic.s, ey = n ? 5.3 : 0.2;
    const tx = ex0 + 0.6;
    const me = dyn(F.person(ex0, ey, 1.8));
    const ask = dyn(new Label('older than myself?', { at: [tx, ey + 1.0], dx: tdx, size: askFs, color: K.text, z: 30, text: true, align: 'left' }));
    await ctx.play(LaggedStart(me.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.05 }));
    await ctx.play(Write(ask, { runTime: 0.8 }));
    const cross = Poly([[0, 0], [0, 0]], { stroke: K.muted, width: 2.5, z: 25 });
    cross.addUpdater((m, sc) => { const k = 1 / sc.cam.s, a = tx + tdx * k; m.pts = [[a, ey + 1.0], [a + strikeW * k, ey + 1.0]]; });
    dyn(cross);
    await ctx.play(Create(cross, { runTime: 0.6 }));
    const notR = dyn(new Label('not reflexive', { at: [tx, ey + 1.0], dx: tdx, dy: 22 * ui, size: n ? 13 : 15, color: K.muted, z: 30, text: true, align: 'left' }));
    await ctx.play(Write(notR, { runTime: 0.6 }));
  });

  // ================================================================== back to the students
  beat('resolve', {
    learn: 'Back to our student. Every line of the solution has a reason everyone accepts, so $x = 5$ is certain, not a matter of opinion.',
    teach: 'Back to the student.',
    ask: 'What makes x = 5 certain rather than an opinion?',
    answer: 'Each step follows from an accepted property of equality, and the bars confirm the result.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    ctx.frameNow(ctx.narrow ? [0.2, -0.4, 12.8, 4.9] : [-0.6, -0.4, 13.6, 4.9], { pad: ctx.narrow ? 10 : 18 });
    const c = classroom();
    const sheet = ctx.narrow ? F.paper(4.6, 8.4, 1.05, 3.9, 3) : F.paper(5.1, 7.9, 1.05, 3.9, 3);
    sheet.lines.forEach((l) => l.set({ opacity: 0.9 }));
    const res = new Label('x=5', { at: [6.5, 1.65], size: ctx.narrow ? 15 : 30, color: K.truth, z: 30 });
    await ctx.play(LaggedStart([...c.desk, ...c.left, ...c.right].map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.03 }));
    await ctx.play(Create(sheet.sheet, { runTime: 0.8 }));
    await ctx.play(LaggedStart(sheet.lines.map((l) => Create(l, { runTime: 0.4 })), { lagRatio: 0.2 }));
    await ctx.play(Write(res, { runTime: 0.9 }));
    await ctx.play(Indicate(res, { scale: 1.35, runTime: 1.2 }));
  });

  // ================================================================== what to take away
  const KEEP = [
    ['reflexive', 'a=a'],
    ['symmetric', '\\text{if }a=b\\text{, then }b=a'],
    ['transitive', '\\text{if }a=b\\text{ and }b=c\\text{, then }a=c'],
    ['substitution', '\\text{if }a=b\\text{, then }a\\text{ can replace }b'],
    // a third entry is a second line for the same row
    ['addition, subtraction, multiplication, division', '\\text{do the same to both sides (never divide by 0)}', '\\text{and if }c=d\\text{: }a+c=b+d\\text{ and }ac=bd'],
    ['square roots', '\\text{if }a=b\\ge 0\\text{, then }\\sqrt{a}=\\sqrt{b}'],
  ];
  beat('takeaway', {
    learn: 'Keep these properties of equality. All come from one idea: $a = b$ means one number. Each step of a solution has one as its reason.',
    teach: 'The properties of equality.',
    ask: 'Name the properties of equality from this lesson and say what each allows.',
    answer: 'Reflexive (a = a), symmetric (a = b gives b = a), transitive, substitution, addition, subtraction, multiplication and division (the same to both sides, never dividing by 0; and with c = d, a + c = b + d and ac = bd), and square roots (for a = b ≥ 0).',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 10 : 40) * ui;
    // wide: names and laws shrink together if the longest row would not fit; narrow (law under name): each line fits on its own
    const avW = ctx.size.w - i.right - left - 12, colGap = 28 * ui, nm0 = n ? 14 : 18, law0 = n ? 16 : 21;
    const nameWs = KEEP.map(([nm]) => W.measure(nm, { size: nm0 * ui }).w);
    const lawWs = KEEP.map(([, ...ls]) => ls.map((law) => W.measure(law, { tex: true, size: law0 * ui }).w));
    const nameW = Math.max(...nameWs), fit = n ? 1 : Math.min(1, avW / (nameW + colGap + Math.max(...lawWs.flat())));
    const nameFs = (k) => nm0 * (n ? Math.min(1, avW / nameWs[k]) : fit), lawFs = (k, j) => law0 * (n ? Math.min(1, avW / lawWs[k][j]) : fit);
    // a row with a second law line is 1.6 rows tall
    const units = KEEP.reduce((a, r) => a + 1 + 0.6 * (r.length - 2), 0);
    const rowH = (n ? 50 : 40) * ui, top0 = i.top + (n ? 14 : 10) * ui;
    const avail = ctx.size.h - i.bottom - top0;
    const gap = Math.min(rowH * 1.3, avail / units);
    const top = top0 + Math.max(0, (avail - gap * units) / 2);
    const lawX = n ? left : left + nameW * fit + colGap, lineStep = Math.min(gap * 0.6, (n ? 22 : 28) * ui);
    let at = top;
    const rows = KEEP.map(([nm, ...ls], k) => {
      const y = at + (n ? 0 : gap / 2 - 10 * ui);
      at += gap * (1 + 0.6 * (ls.length - 1));
      return [
        dyn(T(nm, [left, y], { align: 'left', size: nameFs(k), color: K.text, text: true })),
        ...ls.map((law, j) => dyn(M(law, [lawX, y + (n ? 22 * ui : 0) + j * lineStep], { align: 'left', size: lawFs(k, j) }))),
      ];
    });
    await ctx.play(LaggedStart(rows.map(([nm, ...ls]) => AnimGroup([Write(nm, { runTime: 0.5 }), ...ls.map((l) => Write(l, { runTime: 0.9 }))])), { lagRatio: 0.5 }));
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'Next: an upside-down map of the United States. Which of the three cities lies between the other two? What does between mean?',
    teach: 'Next: Betweenness of Points.',
    ask: 'Which city is between the other two?',
    answer: 'Las Vegas, nearly. The next lesson makes “between” exact.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    if (n) camNow(ctx, { x0: 0.6, x1: 10.2, top: 2.6, bot: 1.6, pad: 8 });
    else camNow(ctx, { x0: -7.9, x1: 7.9, top: 4.6, bot: 3.5, pad: 20 });
    const pts = F.usUpsideDown(0.3);
    const outline = F.ink(pts, { closed: true, width: 2, stroke: K.text });
    await ctx.play(Create(outline, { runTime: 2.2 }));
    const c = F.CITY, at = (k) => F.flip(c[k][0], c[k][1], 0.3);
    // Las Vegas under its dot; Santa Fe above it on a wide stage, to its left on a phone, so no label meets the outline
    const cities = [['sf', 'San Francisco', 'left'], ['lv', 'Las Vegas', 'center'], ['sfe', 'Santa Fe', n ? 'right' : 'center']];
    const labDy = n ? [0, 24, 0] : [0, 24, -22];
    const dots = cities.map(([k]) => new Dot(at(k), { r: 6, style: { fill: K.text, stroke: 'none' }, z: 20 }));
    const labs = cities.map(([k, name, al], i) => new Label(name, { at: at(k), dy: labDy[i] * ui, dx: al === 'left' ? 12 * ui : al === 'right' ? -12 * ui : 0, size: n ? 14 : 18, color: K.text, z: 30, text: true, align: al }));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(labs.map((l) => Write(l, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(Indicate(dots, { scale: 1.8, runTime: 1.1 }));
  });

  root.LESSON = { title: 'Properties of Equality', beats };
})(window);
