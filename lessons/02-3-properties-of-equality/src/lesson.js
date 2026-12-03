// "Properties of Equality": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (opinion) resets it, so replaying
// the beats up to any step always rebuilds the same picture.
// Colors: the left side of an equation teal, the right side gold, property names white, the learner's guess yellow and the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Shift, Anim } = E;
  const Q = root.EQ, F = root.EQF;
  const K = { text: '#ffffff', muted: '#888888', left: '#5cd0b3', right: '#f0ac5f', truth: '#58c4dd' };
  const fmt = NL.fmt;
  const S = {};
  const beats = [];
  // keep "15 = 3x" together on one line: no line break around an operator, outside the $...$ math
  const nb = (t) => (typeof t !== 'string' ? t : t.split(/(\$[^$]*\$)/).map((p, i) => (i % 2 ? p : p.replace(/ ([=+−≥]) /g, '\u00a0$1\u00a0'))).join(''));
  const beat = (id, guide, run) => {
    const g = Object.assign({}, guide, { learn: nb(guide.learn) });
    beats.push({ id, guide: g, run: (ctx) => run(Object.create(ctx, { say: { value: (l, t) => ctx.say(l === undefined && t === undefined ? l : nb(l), t) } })) });
  };
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const L = (s) => tc(K.left, s);    // the left side of an equation
  const R = (s) => tc(K.right, s);   // the right side
  const lerp = (a, b, t) => a + (b - a) * t;
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const tex = (n) => String(n).replace('-', '−');

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out the temporary mobs, the answer boxes of the last guess and anything else passed in
  async function clearDyn(ctx, runTime = 0.6, extra = []) {
    const list = [...S.dyn.splice(0).filter((m) => m.scene), ...extra.filter((m) => m && m.scene)];
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (list.length || boxes) await ctx.play(AnimGroup([list.length ? FadeOut(list, { runTime }) : null, boxes].filter(Boolean)));
  }
  // a red cross appears only on the "your turn" beat (the sorter); the other guesses mark only a right pick, in green
  const options = (ctx, items) => {
    const size = ctx.narrow ? 15 : 17, ui = ctx.uiScale, i = ctx.insets;
    // on a phone, short answers go side by side when they fit, which leaves more room for the picture
    const rowW = items.reduce((a, it) => a + W.measure(it.text, { size: size * ui }).w + 24 * ui, 0) + 10 * ui * (items.length - 1);
    const layout = ctx.narrow && rowW <= ctx.size.w - i.left - i.right - 24 ? 'row' : 'auto';
    return W.options(ctx.scene, items, { size, layout });
  };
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

  // ---------------------------------------------------------------- 2 opinion
  beat('opinion', {
    learn: 'A student finds arithmetic hardest. “But it’s precise!” says a friend. “That’s the trouble. I like answers that are opinions.”',
    teach: 'A student who likes opinions.',
    ask: 'Why is the answer to an equation not a matter of opinion?',
    answer: 'It follows step by step from rules everyone has accepted. This lesson lists those rules.',
  }, async (ctx) => {
    reset();
    ctx.say();
    ctx.frameNow(classBox(ctx), { pad: ctx.narrow ? 10 : 18 });
    const c = classroom();
    S.art = [...c.desk, ...c.left, ...c.right];
    await ctx.play(LaggedStart(c.desk.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.1 }));
    await ctx.play(LaggedStart([...c.left, ...c.right].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.04 }));
    const half = ctx.narrow ? 6.3 : 6.1;
    const b1 = balloon(ctx, 'Arithmetic is my worst subject.', { x0: 0.0, x1: half, y0: 5.0, tip: [3.2, 4.15] });
    const b2 = balloon(ctx, 'But it’s so precise!', { x0: 13.2 - half, x1: 13.2, y0: 5.0, tip: [9.8, 4.15] });
    const b3 = balloon(ctx, 'That’s the trouble. I like subjects where my answer is as good as yours.', { x0: 0.0, x1: ctx.narrow ? 11.6 : 9.6, y0: 5.0, tip: [3.2, 4.15] });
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

  // ---------------------------------------------------------------- 3 bars
  const EQ_TEX = `${L('7+x')}=${R('4(x-2)')}`;
  beat('bars', {
    learn: 'Draw the equation as two bars: 7 + x and 4(x − 2). Drag x until the bars are the same length. Is there more than one answer?',
    teach: 'Drag x until the bars match.',
    ask: 'For which x are the bars equal?',
    answer: 'Only x = 5: 7 + 5 = 12 and 4(5 − 2) = 12.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const pl = camNow(ctx, { x0: -1.2, x1: 26.4, topPx: 66, botPx: 176, ins: { top: 48 } });
    const yx = -(84 * ui) / pl.s; // the x-line hangs 84 px under the bars' line, whatever the zoom
    Q.live = { yx };
    S.eq = dyn(M(EQ_TEX, [cx(ctx), ins.top + 26], { size: n ? 22 : 26 }));
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [0, 24], ticks: { every: 1, label: n ? [12, 24] : 4 }, id: 'bars' });
    S.xl = NL.line(ctx.scene, { y: yx, at: -8, unit: 4, span: [2, 8], ticks: { every: 0.5, label: 1 }, arrows: false, id: 'x' });
    S.bt = makeBar(K.left, 0, Q.left(3), 14); S.bg = makeBar(K.right, 0, Q.right(3), 48);
    S.lt = valLabel(S.bt, K.left); S.lg = valLabel(S.bg, K.right);
    const xName = dyn(new Label('x', { at: [-0.9, yx], dy: -22 * ui, size: 22, z: 30 }));
    await ctx.play(Write(S.eq, { runTime: 1.4 }));
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([Create(S.bt, { runTime: 0.8 }), Create(S.bg, { runTime: 0.8 }), Write(S.lt, { runTime: 0.5 }), Write(S.lg, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([S.xl.show(), Write(xName, { runTime: 0.6 })]));
    S.mk = S.xl.marker({ id: 'x', range: Q.RANGE, snap: 0.5, start: 3, label: 'x: drag along the line' });
    S.mk.on((v) => { if (v === undefined) return; S.bt.setBar({ b: Q.left(v) }); S.bg.setBar({ b: Q.right(v) }); });
    const g = await ctx.ask(S.mk, { default: Q.ANSWER });
    const l = fmt(Q.left(g)), r = fmt(Q.right(g));
    ctx.say(g === Q.ANSWER
      ? 'x = 5: both bars are 12. Move x either way and one bar outgrows the other. One answer, not an opinion.'
      : `At x = ${fmt(g)} the bars are ${l} and ${r}. They match only at x = 5, both 12. One answer, not an opinion.`, 'The bars at x = 5.');
    await ctx.play(S.mk.reveal(Q.ANSWER, { label: '5' }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 12 }, { runTime: 1.3 }), S.bg.moveTo({ b: 12 }, { runTime: 1.3 })]));
    S.eqSign = dyn(new Label('=', { at: [12, 0], dx: 14 * ui, dy: -31 * ui, size: 18, color: K.text, z: 30 }));
    await ctx.play(Write(S.eqSign, { runTime: 0.6 }));
  });

  // ---------------------------------------------------------------- 4 same-number
  // three small pictures, one for each law: a bar beside a copy of itself, one bar read both ways, three bars in a row
  const LAW = (nm) => ({
    reflexive: `${L('a')}=${R('a')}`,
    symmetric: `\\text{if }${L('a')}=${R('b')}\\text{, then }${L('b')}=${R('a')}`,
    transitive: `\\text{if }${L('a')}=b\\text{ and }b=${R('c')}\\text{, then }${L('a')}=${R('c')}`,
  })[nm];
  function panelBox(ctx, k) {
    return ctx.narrow ? { x0: 0, y0: (2 - k) * 6.7, w: 10 } : { x0: k * 10.5, y0: 0, w: 9.8 };
  }
  beat('same-number', {
    learn: '$a = b$ means $a$ and $b$ name the same number. So $a = a$; $a = b$ gives $b = a$; $a = b$ and $b = c$ give $a = c$.',
    teach: 'One number, three pictures.',
    ask: 'Which property says that if a = b, then b = a?',
    answer: 'The symmetric property.',
  }, async (ctx) => {
    ctx.say();
    // the two bars merge into one
    await ctx.play(AnimGroup([S.xl.hide(), FadeOut([S.eq, ...S.dyn.filter((m) => m !== S.eq)], { runTime: 0.7 })]));
    S.dyn = [];
    await ctx.play(S.bg.moveTo({ lift: 14 }, { runTime: 1.3 }));
    await ctx.play(AnimGroup([Transform([S.bt, S.bg], { stroke: K.text }, { runTime: 0.6 }), Transform([S.lt, S.lg], { color: K.text }, { runTime: 0.6 })]));
    await ctx.play(FadeOut([S.bg, S.lg], { runTime: 0.4 }));
    await ctx.play(Indicate([S.bt, S.lt], { scale: 1.12, runTime: 0.9 }));
    await ctx.wait(0.4);
    await wipe(ctx, 0.7);
    // the three pictures
    const n = ctx.narrow;
    camNow(ctx, n ? { x0: -0.3, x1: 10.3, top: 20.1, pad: 10 } : { x0: -0.3, x1: 30.4, top: 6.6, pad: 14 });
    const fs = n ? 16 : 18;
    const rowY = (b, r) => b.y0 + 4.2 - r;               // bar rows run down from 4.2
    const mkBar = (b, r, color) => { const m = makeBar(color, b.x0 + 1.9, b.x0 + b.w - 1.4, 0, { y: rowY(b, r), width: n ? 6 : 8 }); return dyn(m); };
    const mkName = (b, r, s, color) => dyn(new Label(s, { at: [b.x0 + 1.0, rowY(b, r)], size: 20, color, z: 30 }));
    const mkEnds = (b, r0, r1) => [b.x0 + 1.9, b.x0 + b.w - 1.4].map((x) => dyn(Poly([[x, rowY(b, r0)], [x, rowY(b, r1)]], { stroke: K.muted, width: 1.5, dash: '3 4', z: 8 })));
    const mkLaw = (b, nm) => dyn(new Label(LAW(nm), { at: [b.x0 + b.w / 2 + 0.2, b.y0 + 0.9], size: n ? 17 : 19, z: 30 }));
    const mkTitle = (b, s) => dyn(T(s, [0, 0], { size: n ? 17 : 19 }));
    const place = (ctx2, mob, b, y) => { mob.at = [b.x0 + b.w / 2 + 0.2, b.y0 + y]; return mob; };
    const names = ['reflexive property', 'symmetric property', 'transitive property'];
    const titles = names.map((s, k) => { const b = panelBox(ctx, k); return dyn(new Label(s, { at: [b.x0 + b.w / 2 + 0.2, b.y0 + 5.7], size: n ? 17 : 19, color: K.text, z: 30, text: true })); });
    void place; void mkTitle;
    // 1 reflexive: a bar beside a copy of itself
    let b = panelBox(ctx, 0);
    const r1 = [mkBar(b, 0, K.left), mkBar(b, 1, K.right)];
    await ctx.play(LaggedStart(r1.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.35 }));
    const n1 = [mkName(b, 0, 'a', K.left), mkName(b, 1, 'a', K.right)];
    await ctx.play(AnimGroup([Write(n1, { runTime: 0.5 }), LaggedStart(mkEnds(b, 0, 1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(mkLaw(b, 'reflexive'), { runTime: 1 }));
    // 2 symmetric: one bar read from either end
    b = panelBox(ctx, 1);
    const r2 = [mkBar(b, 0, K.left), mkBar(b, 1, K.right)];
    await ctx.play(LaggedStart(r2.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.35 }));
    const n2 = [mkName(b, 0, 'a', K.left), mkName(b, 1, 'b', K.right)];
    await ctx.play(AnimGroup([Write(n2, { runTime: 0.5 }), LaggedStart(mkEnds(b, 0, 1).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(mkLaw(b, 'symmetric'), { runTime: 1.6 }));
    await ctx.play(AnimGroup([Transform(n2[0], { opacity: 0 }, { runTime: 0.3 }), Transform(n2[1], { opacity: 0 }, { runTime: 0.3 })]));
    n2[0].setContent('b'); n2[1].setContent('a'); n2.forEach((m) => m.set({ opacity: 1 }));
    await ctx.play(Write(n2, { runTime: 0.6 }));
    // 3 transitive: three bars; a slides down next to c
    b = panelBox(ctx, 2);
    const r3 = [mkBar(b, 0, K.left), mkBar(b, 1, K.text), mkBar(b, 2, K.right)];
    await ctx.play(LaggedStart(r3.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    const n3 = [mkName(b, 0, 'a', K.left), mkName(b, 1, 'b', K.text), mkName(b, 2, 'c', K.right)];
    await ctx.play(AnimGroup([Write(n3, { runTime: 0.5 }), LaggedStart(mkEnds(b, 0, 2).map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(Write(mkLaw(b, 'transitive'), { runTime: 2 }));
    await ctx.play(FadeOut([r3[1], n3[1]], { runTime: 0.5 }));
    await ctx.play(AnimGroup([r3[0].moveTo({ lift: -ctx.scene.cam.s / ctx.uiScale }, { runTime: 1.1 }), Shift([n3[0]], [0, -1], { runTime: 1.1 })]));
    // the names come last
    await ctx.play(LaggedStart(titles.map((t) => Write(t, { runTime: 1 })), { lagRatio: 0.5 }));
    S.panels = true;
  });

  // ---------------------------------------------------------------- the solution table and its two bars
  const ROWS = Q.STEPS.map((t) => ({ id: t.id, s: `${L(t.l)}=${R(t.r)}`, r: t.why }));
  // the bars' line, its two bars and their values; both start at 12 (x = 5, step "transitive")
  function solutionBars(ctx, ins) {
    const n = ctx.narrow;
    const pl = camNow(ctx, { x0: -0.9, x1: 17.2, topPx: 76, botPx: 44, ins });
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [0, 16], ticks: { every: 1, label: n ? [0, 8, 16] : 4 }, id: 'solve' });
    S.bt = makeBar(K.left, 0, 12, 14); S.bg = makeBar(K.right, 0, 12, 48);
    S.lt = valLabel(S.bt, K.left); S.lg = valLabel(S.bg, K.right);
    return pl;
  }
  const rowFlash = (tbl, id) => tbl.flash(id);

  // ---------------------------------------------------------------- 5 which-property
  beat('which-property', {
    learn: 'Now solve it with reasons. Each step does the same thing to both bars. From 7 = 3x − 8 to 15 = 3x: which property? Tap it.',
    teach: 'Tap the reason for 15 = 3x.',
    ask: 'Which property takes 7 = 3x − 8 to 15 = 3x?',
    answer: 'The addition property: 8 is added to each side.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const tbl = (S.tbl = W.proof(ctx.scene, ROWS.slice(0, 4), {})); // only the four lines written so far, so the picture gets the room
    const w = (S.opts = options(ctx, [{ id: 'add', text: 'Addition' }, { id: 'sub', text: 'Subtraction' }, { id: 'sym', text: 'Symmetric' }]));
    const ins = Object.assign({}, tbl.inset(), w.inset());
    S.ins = tbl.inset();
    tbl.blank('add', 'r');
    solutionBars(ctx, ins);
    await ctx.play(S.nl.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([Create(S.bt, { runTime: 0.8 }), Create(S.bg, { runTime: 0.8 }), Write(S.lt, { runTime: 0.5 }), Write(S.lg, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await ctx.play(tbl.show({ upTo: 'trans' }));
    await ctx.wait(0.3);
    // step three: take x from each side (5 from each bar)
    await ctx.play(tbl.show({ from: 'sub', upTo: 'sub' }));
    const xs = [piece(7, 12, 14), piece(7, 12, 48)];
    S.xp = dyn(xs, dyn(pieceLabel(7, 12, 48, 'x')));
    await ctx.play(FadeIn([...xs, S.xp], { runTime: 0.5 }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 7 }, { runTime: 1.1 }), S.bg.moveTo({ b: 7 }, { runTime: 1.1 }), FadeOut([...xs, S.xp], { runTime: 1.1 })]));
    // step four: add an 8-piece to each side; its reason is left blank
    await ctx.play(tbl.show({ from: 'add', upTo: 'add' }));
    S.p8 = [piece(7, 15, 14), piece(7, 15, 48)];
    S.p8l = dyn(pieceLabel(7, 15, 48, '8'));
    dyn(S.p8);
    await ctx.play(FadeIn([...S.p8, S.p8l], { runTime: 0.5 }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 15 }, { runTime: 1.1 }), S.bg.moveTo({ b: 15 }, { runTime: 1.1 })]));
    await ctx.play(camera(ctx, ins));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'add' });
    ctx.say(g === 'add'
      ? 'Addition: 8 was added to each side. Equal bars plus equal pieces stay equal.'
      : 'Addition: 8 was added to each side. The “− 8” tempts you toward subtraction, but this step adds 8 to both bars.', 'The fourth step’s reason.');
    await ctx.play(w.reveal('add'));
    await ctx.play(tbl.fill('add', 'r', Q.STEPS[3].why));
    await ctx.play(Indicate([...S.p8, S.p8l], { scale: 1.15, runTime: 0.9 }));
  });
  // a no-op camera nudge so the picture keeps its place once the answer boxes are on screen
  const camera = (ctx, ins) => cam(ctx, { x0: -0.9, x1: 17.2, topPx: 76, botPx: 44, ins }, { runTime: 0.01 });

  // ---------------------------------------------------------------- 6 solution
  beat('solution', {
    learn: 'Divide each side by 3: 5 = x. Read it the other way: x = 5. Every step has a reason anyone can check.',
    teach: 'The finished solution.',
    ask: 'Why is the last step, x = 5, needed?',
    answer: 'Only to put x first; it uses the symmetric property.',
  }, async (ctx) => {
    ctx.say();
    // the full table replaces the four-line one: the first four lines are put straight back where they were
    S.tbl.destroy();
    const tbl = (S.tbl = W.proof(ctx.scene, ROWS, {}));
    ctx.scene.add(tbl.mobs.slice(0, 12), tbl.mobs.slice(18));
    tbl.set('add', 'r', Q.STEPS[3].why);
    S.ins = tbl.inset();
    const gone = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([gone, FadeOut([...S.p8, S.p8l].filter((m) => m && m.scene), { runTime: 0.6 }), cam(ctx, { x0: -0.9, x1: 17.2, topPx: 76, botPx: 44, ins: S.ins }, { runTime: 1 })].filter(Boolean)));
    S.dyn = [];
    await ctx.play(tbl.show({ from: 'div', upTo: 'div' }));
    // each side divided by 3: three equal parts, keep one
    const cuts = [5, 10].flatMap((c) => [14, 48].map((lift) => dyn(piece(c - 0.02, c + 0.02, lift))));
    await ctx.play(FadeIn(cuts, { runTime: 0.5 }));
    await ctx.play(AnimGroup([S.bt.moveTo({ b: 5 }, { runTime: 1.2 }), S.bg.moveTo({ b: 5 }, { runTime: 1.2 }), FadeOut(cuts, { runTime: 1.2 })]));
    await ctx.play(tbl.show({ from: 'sym', upTo: 'sym' }));
    await ctx.play(rowFlash(tbl, 'sym'));
    const same = dyn(new Label('=', { at: [5, 0], dx: 14 * ctx.uiScale, dy: -31 * ctx.uiScale, size: 18, color: K.text, z: 30 }));
    await ctx.play(Write(same, { runTime: 0.6 }));
  });

  // ---------------------------------------------------------------- 7 soda
  beat('soda', {
    learn: 'S, O, D, A are on a line, with SO = OD and OD + DA = OA. Why must SO + DA = OA? Tap the reason.',
    teach: 'Tap the reason for SO + DA = OA.',
    ask: 'Which facts and which property prove SO + DA = OA?',
    answer: 'Facts 1 and 2 with the substitution property: SO = OD, so SO may replace OD in OD + DA = OA.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const w = (S.opts = options(ctx, [{ id: 'subst', text: 'Facts 1 and 2, substitution' }, { id: 'sym', text: 'Fact 1, symmetric' }, { id: 'add', text: 'Fact 2, addition' }]));
    const ex = n ? { top: 124, bottom: w.inset().bottom } : { left: 360, bottom: w.inset().bottom };
    const pts = Q.SODA;
    const pl = camNow(ctx, { x0: -1.4, x1: 11.4, topPx: 96, botPx: 60, ins: ex });
    const sz = n ? 19 : 22, x0 = ins.left + 16, y0 = ins.top + (n ? 20 : 40), dy = n ? 34 : 54;
    const f1 = M(`\\text{Fact 1: }${L('SO')}=${R('OD')}`, [x0, y0], { align: 'left', size: sz });
    const f2 = M(`\\text{Fact 2: }${L('OD+DA')}=${R('OA')}`, [x0, y0 + dy], { align: 'left', size: sz });
    const f3 = M(`\\text{Claim: }${L('SO+DA')}=${R('OA')}`, [x0, y0 + 2 * dy], { align: 'left', size: sz });
    S.f2 = f2;
    dyn(f1, f2, f3);
    // the line, its four points, and the bars for the three pieces
    const axis = dyn(Line([-1.0, 0], [10.9, 0], { stroke: K.text, width: 2, z: 10 }));
    const heads = dyn([W.chevron(() => [-1.0, 0], [-1, 0], { stroke: K.text, width: 2, z: 10 }), W.chevron(() => [10.9, 0], [1, 0], { stroke: K.text, width: 2, z: 10 })]);
    const dots = Object.entries(pts).map(([l, x]) => dyn(new Dot([x, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 20 })));
    const names = Object.entries(pts).map(([l, x]) => dyn(new Label(l, { at: [x, 0], dy: 26 * ui, size: 21, color: K.text, z: 30 })));
    S.so = dyn(makeBar(K.left, pts.S, pts.O, 18)); S.od = dyn(makeBar(K.right, pts.O, pts.D, 18)); S.da = dyn(makeBar(K.muted, pts.D, pts.A, 18));
    // matching marks on SO and OD: two short slashes at each middle
    const slashes = [1.5, 4.5].flatMap((mx) => [-0.07, 0.07].map((d) => {
      const m = Poly([[0, 0], [0, 0]], { stroke: K.text, width: 2, z: 14 });
      m.addUpdater((mm, sc) => { const k = (sc.uiScale || 1) / sc.cam.s; mm.pts = [[mx + d - 4 * k, -7 * k], [mx + d + 4 * k, 7 * k]]; });
      return dyn(m);
    }));
    await ctx.play(AnimGroup([Create(axis, { runTime: 1 }), FadeIn(heads, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(names[k], { runTime: 0.5 })])), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([S.so, S.od, S.da].map((b) => Create(b, { runTime: 0.8 })), { lagRatio: 0.25 }));
    await ctx.play(FadeIn(slashes, { runTime: 0.6 }));
    await ctx.play(LaggedStart([f1, f2, f3].map((m) => Write(m, { runTime: 1.1 })), { lagRatio: 0.55 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'subst' });
    ctx.say(g === 'subst'
      ? 'Substitution. SO and OD are the same number, so SO can take OD’s place in Fact 2: SO + DA = OA.'
      : 'It’s substitution: SO equals OD, so SO can take OD’s place in Fact 2, which gives SO + DA = OA.', 'SO in place of OD.');
    await ctx.play(w.reveal('subst'));
    await ctx.play(S.so.moveTo({ a: pts.O, b: pts.D, lift: 40 }, { runTime: 1.4 }));
    await ctx.wait(0.3);
    await swapTex(ctx, S.f2, `\\text{Fact 2: }${L('SO+DA')}=${R('OA')}`);
    await ctx.play(Indicate(S.f2, { scale: 1.08, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- 8 squares
  beat('squares', {
    learn: 'One more property: if two numbers are equal, so are their square roots. Test it: if x² = 9, must x be 3? Tap your answer.',
    teach: 'Tap: if x² = 9, is x = 3?',
    ask: 'If x² = 9, what can x be?',
    answer: '3 or −3.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    const eq = dyn(M('x^2=9', [cx(ctx), ins.top + 34], { size: n ? 32 : 38 }));
    const pl = camNow(ctx, { x0: -5.4, x1: 5.4, top: 3.9, topPx: 10, botPx: 70, ins: { top: 70, bottom: w.inset().bottom } });
    await ctx.play(Write(eq, { runTime: 1.2 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no' ? 'No: (−3)² is 9 too. x could be 3 or −3.' : 'Not necessarily: (−3)² is also 9. x could be 3 or −3.', 'Two numbers square to 9.');
    await ctx.play(w.reveal('no'));
    S.nl = NL.line(ctx.scene, { y: 0, at: 0, unit: 1, span: [-4, 4], ticks: { every: 1, label: 1 }, id: 'roots' });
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

  // ---------------------------------------------------------------- 9 confess
  const PROP = `\\text{if }${'a'}=b\\,\\underline{\\ \\ge 0\\ }\\text{, then }\\sqrt{a}=\\sqrt{b}`;
  beat('confess', {
    learn: 'I have to confess: that property has fine print. It needs $a = b \\ge 0$, and √ means the positive root: $\\sqrt{9}$ is 3. Lengths qualify.',
    teach: 'The square roots property.',
    ask: 'Why may we conclude MT = AL from MT² = AL²?',
    answer: 'Distances are never negative, so the square roots property applies.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const prop = dyn(M(PROP, [cx(ctx), ins.top + 26], { size: n ? 19 : 26 }));
    const root9 = dyn(M('\\sqrt{9}=3', [cx(ctx), ins.top + (n ? 78 : 84)], { size: n ? 24 : 30 }));
    await ctx.play(Write(prop, { runTime: 2 }));
    await ctx.wait(0.4);
    await ctx.play(Indicate(prop, { scale: 1.06, runTime: 0.8 }));
    await ctx.play(Write(root9, { runTime: 1 }));
    await ctx.wait(1.0);
    // four points M, T, A, L with MT and AL as bars
    await ctx.play(FadeOut(root9, { runTime: 0.5 }));
    const pts = Q.MTAL;
    const pl = camNow(ctx, { x0: -1.2, x1: 7.2, topPx: 52, botPx: 130, ins: { top: n ? 52 : 56 } });
    const axis = dyn(Line([-0.8, 0], [6.8, 0], { stroke: K.text, width: 2, z: 10 }));
    const heads = dyn([W.chevron(() => [-0.8, 0], [-1, 0], { stroke: K.text, width: 2, z: 10 }), W.chevron(() => [6.8, 0], [1, 0], { stroke: K.text, width: 2, z: 10 })]);
    const dots = Object.entries(pts).map(([l, x]) => dyn(new Dot([x, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 20 })));
    const names = Object.entries(pts).map(([l, x]) => dyn(new Label(l, { at: [x, 0], dy: 24 * ui, size: 21, color: K.text, z: 30 })));
    const mt = dyn(makeBar(K.left, pts.M, pts.T, 16)), al = dyn(makeBar(K.right, pts.A, pts.L, 16));
    await ctx.play(AnimGroup([Create(axis, { runTime: 0.9 }), FadeIn(heads, { runTime: 0.7 })]));
    await ctx.play(LaggedStart(dots.map((d, k) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(names[k], { runTime: 0.5 })])), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Create(mt, { runTime: 0.8 }), Create(al, { runTime: 0.8 })], { lagRatio: 0.3 }));
    const e1 = dyn(new Label(`${L('MT^2')}=${R('AL^2')}`, { at: [3, 0], dy: 70 * ui, size: n ? 22 : 26, z: 30 }));
    const e2 = dyn(new Label(`${L('MT')}=${R('AL')}`, { at: [3, 0], dy: 112 * ui, size: n ? 22 : 26, z: 30 }));
    await ctx.play(Write(e1, { runTime: 1 }));
    await ctx.wait(0.4);
    await ctx.play(Write(e2, { runTime: 1 }));
  });

  // ---------------------------------------------------------------- 10 snails
  const SENT = [
    ['reflexive property', 'Snail A is as slow as itself.'],
    ['symmetric property', 'If A is as slow as B, then B is as slow as A.'],
    ['transitive property', 'If A is as slow as B and B is as slow as C, then A is as slow as C.'],
  ];
  beat('snails', {
    learn: '“Is as slow as” behaves like equals: reflexive, symmetric and transitive. A relation with all three is an equivalence relation.',
    teach: 'Three snails.',
    ask: 'Which property does “snail A is as slow as itself” show?',
    answer: 'The reflexive property.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    // the text block: beside the snails on a wide stage, above them on a phone
    const fs = n ? 15 : 17, nameFs = n ? 14 : 16;
    const x0 = n ? ins.left + 12 : Math.round(ctx.size.w * 0.5), bw = (n ? ctx.size.w - ins.left - ins.right - 24 : ctx.size.w - ins.right - 12 - x0);
    const hs = SENT.map(([nm, s]) => W.measure(s, { size: fs * ui, width: bw }).h + W.measure(nm, { size: nameFs * ui }).h + 6 * ui);
    const gap = (n ? 10 : 20) * ui, block = hs.reduce((a, b) => a + b, 0) + gap * 3 + 30 * ui;
    let y = ins.top + (n ? 6 : 14);
    const rows = SENT.map(([nm, s], k) => {
      const top = y; y += hs[k] + gap;
      const nameM = dyn(T(nm, [x0, top + 8 * ui], { size: nameFs, align: 'left', color: K.text, text: true }));
      const sentM = dyn(T(s, [x0, top + 20 * ui], { size: fs, align: 'left', valign: 'top', width: bw, color: K.text }));
      return { nameM, sentM, top };
    });
    const eqv = dyn(T('equivalence relation', [x0, y + 8 * ui], { size: n ? 17 : 21, align: 'left', color: K.text }));
    const exr = n ? { top: Math.ceil(block + 8) } : { left: Math.max(0, x0 - ins.left - 0) };
    // wide: the figure takes the left half, so push the free area's left edge over the text instead
    const ex = n ? { top: Math.ceil(y + 34 * ui - ins.top) } : { right: Math.ceil(ctx.size.w - x0 + 8) };
    void exr;
    const pl = camNow(ctx, { x0: -1.5, x1: 9.2, top: 5.0, bot: 0.4, ins: ex });
    const tracks = [[3.7, 'A', 0.3], [1.85, 'B', 1.3], [0.0, 'C', 0.8]];
    const snails = tracks.map(([yy, nm, sx]) => ({ nm, art: F.snail(sx, yy + 0.04, 1.15) }));
    const lines = tracks.map(([yy]) => dyn(Line([-0.2, yy], [8.8, yy], { stroke: K.muted, width: 1.5, z: 3 })));
    const nm = tracks.map(([yy, t]) => dyn(new Label(t, { at: [-1.0, yy + 0.45], size: 22, color: K.text, z: 30 })));
    dyn(snails.flatMap((s) => s.art));
    await ctx.play(AnimGroup([LaggedStart(lines.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), Write(nm, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(snails.map((s) => LaggedStart(s.art.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 })), { lagRatio: 0.3 }));
    // all three crawl at exactly the same pace
    const crawlAll = snails.flatMap((s) => s.art);
    await ctx.play(crawl(crawlAll, 2.0, 3.2));
    await ctx.play(Write(rows[0].nameM, { runTime: 0.5 }));
    await ctx.play(Write(rows[0].sentM, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Write(rows[1].nameM, { runTime: 0.5 }), crawl(crawlAll, 1.4, 2.2)]));
    await ctx.play(Write(rows[1].sentM, { runTime: 1.5 }));
    await ctx.play(Write(rows[2].nameM, { runTime: 0.5 }));
    await ctx.play(Write(rows[2].sentM, { runTime: 2 }));
    await ctx.wait(0.4);
    await ctx.play(Write(eqv, { runTime: 1 }));
  });

  // ---------------------------------------------------------------- 11 your-turn
  const CARDS = [
    { id: 'r1', text: 'is the same color as', tag: 'same color' },
    { id: 'r2', text: 'is older than', tag: 'older than' },
    { id: 'r3', text: 'is a friend of', tag: 'friend of' },
  ];
  beat('your-turn', {
    learn: 'Your turn. Which of these act like equals, with all three properties? Sort each card.',
    teach: 'Your turn: sort the three relations.',
    ask: 'Which of the three is an equivalence relation? Why not the others?',
    answer: '“Is the same color as”. “Is older than” is neither reflexive nor symmetric; “is a friend of” is not transitive (and usually not reflexive either).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const w = (S.sort = W.sorter(ctx.scene, CARDS, [{ id: 'like', text: 'acts like equals' }, { id: 'not', text: 'doesn’t' }], { size: n ? 14 : 16, markWrong: true }));
    const wordsY = ins.top + 28;
    const words = ['reflexive', 'symmetric', 'transitive'].map((s, k) => dyn(T(s, [cx(ctx) + (k - 1) * (n ? 100 : 150), wordsY], { size: n ? 17 : 20, color: K.text })));
    // the picture area above the sorter, empty until the answer
    camNow(ctx, n ? { x0: -0.4, x1: 10.4, top: 7.5, bot: 0.7, ins: { top: 52, bottom: w.inset().bottom } } : { x0: -0.6, x1: 13.6, top: 4.7, bot: 0.7, ins: { top: 52, bottom: w.inset().bottom } });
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
    // a friend of: A and B are friends, B and C are friends, A and C are strangers
    const ox = n ? 1.2 : 7.2, oy = 0.2;
    const pa = dyn(F.person(ox + 0.8, oy, 1.8)), pb = dyn(F.person(ox + 3.6, oy, 1.8)), pc = dyn(F.person(ox + 6.4, oy, 1.8));
    const nmA = ['A', 'B', 'C'].map((t, k) => dyn(new Label(t, { at: [ox + 0.8 + 2.8 * k, oy], dy: 20 * ui, size: 18, color: K.text, z: 30 })));
    const link = (xa, xb) => dyn(F.curve([[xa, oy + 1.9], [(xa + xb) / 2, oy + 2.9], [xb, oy + 1.9]], { stroke: K.text, width: 2 }));
    const l1 = link(ox + 0.8, ox + 3.6), l2 = link(ox + 3.6, ox + 6.4);
    const q = dyn(new Label('?', { at: [ox + 3.6, oy + 3.45], size: 26, color: K.muted, z: 30 }));
    const gap = dyn(F.curve([[ox + 0.8, oy + 2.1], [ox + 3.6, oy + 4.1], [ox + 6.4, oy + 2.1]], { stroke: K.muted, width: 1.5, dash: '4 4' }));
    await ctx.play(LaggedStart([...pa, ...pb, ...pc].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.02 }));
    await ctx.play(AnimGroup([Write(nmA, { runTime: 0.5 }), Create(l1, { runTime: 0.8 }), Create(l2, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(gap, { runTime: 0.8 }), Write(q, { runTime: 0.6 })]));
    // older than: one person, and "older than myself?" struck through
    const ex0 = n ? 1.4 : 0.8, ey = n ? 5.3 : 0.2;
    const me = dyn(F.person(ex0, ey, 1.8));
    const ask = dyn(new Label('older than myself?', { at: [ex0 + (n ? 3.9 : 3.5), ey + 1.0], size: n ? 15 : 17, color: K.text, z: 30, text: true }));
    await ctx.play(LaggedStart(me.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.05 }));
    await ctx.play(Write(ask, { runTime: 0.8 }));
    const cross = dyn(Line([ex0 + (n ? 1.6 : 1.5), ey + 1.0], [ex0 + (n ? 6.2 : 5.5), ey + 1.0], { stroke: K.muted, width: 2.5, z: 25 }));
    await ctx.play(Create(cross, { runTime: 0.6 }));
  });

  // ---------------------------------------------------------------- 12 resolve
  beat('resolve', {
    learn: 'Back to our student. Arithmetic isn’t opinion: each step has a reason everyone accepts. That makes it precise, and certain.',
    teach: 'Back to the student.',
    ask: 'What makes x = 5 certain rather than an opinion?',
    answer: 'Each step follows from an accepted property of equality, and the bars confirm the result.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow(ctx.narrow ? [0.2, -0.4, 12.8, 4.9] : [-0.6, -0.4, 13.6, 4.9], { pad: ctx.narrow ? 10 : 18 });
    const c = classroom();
    const sheet = F.paper(5.1, 7.9, 1.05, 3.9, 3);
    sheet.lines.forEach((l) => l.set({ opacity: 0.9 }));
    const res = new Label('x=5', { at: [6.5, 1.65], size: ctx.narrow ? 22 : 30, color: K.truth, z: 30 });
    await ctx.play(LaggedStart([...c.desk, ...c.left, ...c.right].map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.03 }));
    await ctx.play(Create(sheet.sheet, { runTime: 0.8 }));
    await ctx.play(LaggedStart(sheet.lines.map((l) => Create(l, { runTime: 0.4 })), { lagRatio: 0.2 }));
    await ctx.play(Write(res, { runTime: 0.9 }));
    await ctx.play(Indicate(res, { scale: 1.35, runTime: 1.2 }));
  });

  // ---------------------------------------------------------------- 13 teaser
  beat('teaser', {
    learn: 'Next: an upside-down map. Of San Francisco, Las Vegas and Santa Fe, which city is between the other two? What does between mean?',
    teach: 'Next: Betweenness of Points.',
    ask: 'Which city is between the other two?',
    answer: 'Las Vegas, nearly. The next lesson makes “between” exact.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    camNow(ctx, { x0: -7.9, x1: n ? 12.6 : 7.9, top: 4.6, bot: 3.5, pad: n ? 8 : 20 });
    const pts = F.usUpsideDown(0.3);
    const outline = F.ink(pts, { closed: true, width: 2, stroke: K.text });
    await ctx.play(Create(outline, { runTime: 2.2 }));
    const c = F.CITY, at = (k) => F.flip(c[k][0], c[k][1], 0.3);
    const cities = [['sf', 'San Francisco', 'left'], ['lv', 'Las Vegas', 'center'], ['sfe', 'Santa Fe', 'center']];
    const dots = cities.map(([k]) => new Dot(at(k), { r: 6, style: { fill: K.text, stroke: 'none' }, z: 20 }));
    const labs = cities.map(([k, name, al], i) => new Label(name, { at: at(k), dy: (i === 0 ? 0 : i === 1 ? 24 : -22) * ui, dx: al === 'left' ? 12 * ui : 0, size: n ? 14 : 18, color: K.text, z: 30, text: true, align: al }));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(labs.map((l) => Write(l, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(Indicate(dots, { scale: 1.8, runTime: 1.1 }));
  });

  root.LESSON = { title: 'Properties of Equality', beats };
})(window);
