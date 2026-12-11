// "Line Segments": the opening quote, then 36 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (net) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Written for a first-time learner: every object is drawn before it is named or asked about, each name (endpoint,
// segment, length, equal segments, midpoint, bisect, trisect) gets its own beat, the proof is walked one step per beat,
// and a takeaway beat lists what to keep before the teaser. The three symbols are guessed (the JO cards) right after the
// line with arrowheads is drawn and before any is explained; notation and length then confirm them on A and B.
// The net of the hook is our own bird; the caption names the famous computer net of Marilyn Monroe it stands in for.
// Colors: coordinates teal, the parts (halves, thirds) gold, the whole segment's length pink, bisectors periwinkle,
// the net white; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a quantity drawn in color is that color in the words while
// its picture is up, never more than three tinted names in one caption.
// Before the Midpoint Theorem the learner drags C and watches each gold part stay half the pink whole; before step 3 the
// lesson asks which earlier result ties the parts to the whole. One line turns all the way around M to show that every
// line through it bisects. Each rewritten equation of the proof moves its symbols (TransformMatchingTex): AB flies down from
// step 2 to take the place of BC, the two AB's become 2 AB, the 2 moves under the 1 as the sides are halved, and BC flies
// down from step 2 to take the place of AB.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Anim, TransformMatchingTex } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', part: '#f0ac5f', whole: '#ee8fc6', bis: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);    // a coordinate
  const gd = (s) => tc(K.part, s);     // a part: half or third
  const pk = (s) => tc(K.whole, s);    // the whole segment's length
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const dot = (p, r = 6, color = K.text, z = 15) => new Dot(p, { r, style: { fill: color, stroke: 'none' }, z });
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    len: [['AB', K.whole, 'tex']],
    mid: [['AM', K.part, 'tex'], ['MB', K.part, 'tex']],
    amyC: [['7', K.coord], ['15', K.coord]],
    AY: [['AY', K.whole, 'tex']],
    bis: [['bisector', K.bis, 'text']],
    halv: [['9', K.coord], ['8', K.coord], ['7.5', K.coord]],
    IA: [['IA', K.whole, 'tex']],
    parts: [['AB', K.part, 'tex'], ['BC', K.part, 'tex']],
    whole: [['AC', K.whole, 'tex']],
    lisaC: [['30', K.coord], ['6', K.coord]],
    LA: [['LA', K.whole, 'tex']],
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
  // an unseen copy of one fragment of a table cell, laid exactly over it (after the cell's `prefix`): the glyphs a
  // TransformMatchingTex should take from that fragment, and from no other place in the row, fly in from here
  function overlay(ctx, cell, prefix, frag) {
    const w = W.measure(prefix, { tex: true, size: cell.size * ctx.uiScale }).w;
    const o = new Label(frag, { space: 'hud', at: [cell.at[0] + w, cell.at[1]], align: 'left', valign: 'top', size: cell.size, color: cell.color, z: cell.z });
    o.style.opacity = 0;
    ctx.scene.add(o);
    return o;
  }
  // the label of one cell of a statements-and-reasons table ('n' its number, 's' the statement, 'r' the reason)
  const cellOf = (tbl, id, part) => tbl.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === part);
  // the length or name written over a number-line bar (the label the bar made right after itself)
  const barLab = (nl, bar) => nl.mobs[nl.mobs.indexOf(bar) + 1];

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a HUD row's tex, shrunk until it fits the width
  function fitTex(tex, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(tex, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  function line(ctx, tex, y, size = 20, o = {}) {
    const px = fitTex(tex, ctx, ctx.narrow ? Math.min(size, 17) : size, o.maxW || stageW(ctx));
    return M(tex, [o.x ?? centerX(ctx), y], Object.assign({ size: px }, o));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of labels,
  // so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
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
  // the world box the camera shows right now, minus a margin in px (what a line through a point is clipped to)
  function visible(ctx, margin = 10, extra = {}) {
    const i = merge(ctx.scene.baseInsets, extra), c = ctx.scene.cam;
    const a = c.toWorld([i.left + margin, i.top + margin]), b = c.toWorld([ctx.size.w - i.right - margin, ctx.size.h - i.bottom - margin]);
    return [a[0], b[1], b[0], a[1]];
  }
  const viaPts = (p, deg, box) => { const t = deg * Math.PI / 180; return G.clipLine(p, [p[0] + Math.cos(t), p[1] + Math.sin(t)], box); };
  const lineVia = (p, deg, box, o = {}) => { const [a, b] = viaPts(p, deg, box); return Line(a, b, Object.assign({ stroke: K.bis, width: 2, z: 6 }, o)); };
  // a tick mark across the middle of the segment pq (world units; h is half its length)
  const tick = (p, q, h = 0.17, o = {}) => {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    return Line([m[0] - nx * h, m[1] - ny * h], [m[0] + nx * h, m[1] + ny * h], Object.assign({ stroke: K.text, width: 2.5, z: 9 }, o));
  };
  // a curly brace in HUD pixels from x - w/2 to x + w/2 at height y: tips down and cusp up, or (flip) tips up and cusp down
  function braceHud(x, y, w, color, minHalf = 0, flip = false) {
    const r = 5, h = 8, n = 6, pts = [], lerp = (a, b, t) => a + (b - a) * t;
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); } };
    const half = Math.max(w / 2, 2 * r + 2, minHalf);
    pts.push([0, 0]);
    arc(r, h - r, Math.PI, Math.PI / 2);
    arc(half - r, h + r, -Math.PI / 2, 0);
    pts.push([half, h + r]);
    const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
    const all = [...pts, ...left.slice(1), [2 * half, 0]];
    return Poly(all.map((p) => [x - half + p[0], flip ? y + p[1] : y - p[1]]), { space: 'hud', stroke: color, width: 2, z: 30 });
  }

  // ---------------------------------------------------------------- the net
  const NETBOX = [-0.8, -0.3, 11, 9.8];
  const NETROWS = () => (S.netRows = S.netRows || NET.rows({ tooth: 0.3 }));
  const CREDIT = 'Our bird stands in for a famous net portrait of Marilyn Monroe by the Computer Technique Group of Japan.';
  const creditSize = (ctx) => (ctx.narrow ? 12 : 13);
  const creditH = (ctx) => W.measure(CREDIT, { size: creditSize(ctx) * ctx.uiScale, width: stageW(ctx) }).h;
  // the camera of the hook: the net, with room under it for the gray credit
  const netCam = (ctx) => ctx.frameNow(NETBOX, { insets: { bottom: Math.ceil(creditH(ctx) + 10 * ctx.uiScale) }, pad: ctx.narrow ? 10 : 16 });
  const netStrokes = (ctx, bent = true) => NETROWS().map((pts) => Poly(bent ? pts : [pts[0], pts[pts.length - 1]], { stroke: K.text, width: ctx.narrow ? 1 : 1.2, z: 3, join: 'miter', cap: 'butt' }));

  // ---------------------------------------------------------------- the number lines
  const AMY = { A: 7, Y: 15, M: 11 };
  const amyLine = (ctx, id) => NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 20], ticks: { every: 1, label: [0, 5, 10, 20] }, id });
  const amySpec = (o = {}) => Object.assign({ x0: -1, x1: 21, y0: 0, y1: 0, topPx: 70, botPx: 74 }, o);
  const amyZoom = (o = {}) => Object.assign({ x0: 4.6, x1: 17.4, y0: 0, y1: 0, topPx: 118, botPx: 118 }, o);
  const tag = (ctx, at, tex, color, dy, o = {}) => new Label(tex, Object.assign({ at, dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 25 }, o));
  const bigName = (ctx, at, n, dy = -22) => tag(ctx, at, `\\mathit{${n}}`, K.text, dy, { size: ctx.narrow ? 20 : 24 });

  // ================================================================== net
  beat('net', {
    learn: 'A 1960s computer drew a famous portrait, named below, as a net of straight strokes. Ours is a bird. What is one stroke, exactly?',
    teach: 'Our bird stands in for a famous net.',
    ask: 'What is the whole picture made of?',
    answer: 'Only straight strokes, each with two ends: line segments, as this lesson will call them.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    // a gray credit under the picture names the original it stands in for (teaching mode shows no subtitle); the caption
    // points to it and asks the hook's question instead of repeating it
    const ui = ctx.uiScale, ch = creditH(ctx);
    netCam(ctx);
    S.credit = dyn(Text(CREDIT, { space: 'hud', at: [centerX(ctx), ctx.size.h - ctx.insets.bottom - 6 * ui - ch / 2], size: creditSize(ctx), width: stageW(ctx), color: K.muted, z: 30 }));
    const flat = netStrokes(ctx, false);
    // rows of plain strokes first, then each row bends where the picture is dark
    flat.forEach((m, k) => { m.pts = NETROWS()[k].map((p) => [p[0], NETROWS()[k][0][1]]); });
    await ctx.play(LaggedStart(flat.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 }));
    await ctx.wait(0.3);
    S.net = flat;
    await ctx.play(LaggedStart(flat.map((m, k) => Transform(m, { pts: NETROWS()[k] }, { runTime: 1.2 })), { lagRatio: 0.05 }));
    await ctx.play(FadeIn(S.credit, { runTime: 0.8 }));
  });

  // ================================================================== stroke
  beat('stroke', {
    learn: 'One stroke lifts out and grows. It is straight and stops at two ends, points $A$ and $B$: its *endpoints*.',
    teach: 'One stroke, enlarged: endpoints $A$ and $B$.',
    ask: 'What are the endpoints of the stroke?',
    answer: 'The two points where it stops, here A and B.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const all = NET.pieces(NETROWS());
    let best = all[0], bd = 1e9;
    for (const [p, q] of all) { const m = NET.midpoint(p, q), d = Math.hypot(m[0] - 5.2, m[1] - 4.6); if (d < bd) { bd = d; best = [p, q]; } }
    const A = (S.pA = [1.3, best[0][1]]), B = (S.pB = [9.3, best[0][1]]);
    S.seg = dyn(Line(best[0], best[1], { stroke: K.text, width: 3, z: 12 }));
    S.dyn = S.dyn.filter((m) => m !== S.credit);
    await ctx.play(AnimGroup([Transform(S.net, { opacity: 0.12 }, { runTime: 0.8 }), FadeOut(live(S.credit), { runTime: 0.6 }), Create(S.seg, { runTime: 0.6 })]));
    await ctx.play(Transform(S.seg, { pts: [A, B], width: 2.5 }, { runTime: 1.6 }));
    S.dA = dot(A); S.dB = dot(B);
    S.nA = bigName(ctx, A, 'A'); S.nB = bigName(ctx, B, 'B');
    dyn(S.dA, S.dB, S.nA, S.nB);
    await ctx.play(LaggedStart([FadeIn(S.dA, { runTime: 0.5 }), Write(S.nA, { runTime: 0.6 }), FadeIn(S.dB, { runTime: 0.5 }), Write(S.nB, { runTime: 0.6 })], { lagRatio: 0.3 }));
    await ctx.play(Indicate([S.dA, S.dB], { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== endpoints: the points between, and the name
  beat('endpoints', {
    learn: 'Between $A$ and $B$ lie endlessly many points. The two endpoints and all the points between them make a *line segment*.',
    teach: 'Definition: a line segment.',
    ask: 'What is a line segment?',
    answer: 'Two points, its endpoints, and all the points between them.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const A = S.pA, B = S.pB;
    const mk = (n, w) => Array.from({ length: n }, (_, k) => dot([A[0] + (B[0] - A[0]) * (k + 0.5) / n, A[1]], w, K.text, 14));
    S.fill = [];
    // more and more points between the endpoints, until they merge into the stroke
    for (const [n, r] of [[3, 4], [9, 3.6], [27, 3.2], [81, 2.8]]) {
      const ds = mk(n, r);
      S.fill.push(...ds);
      await ctx.play(LaggedStart(ds.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: n > 20 ? 0.02 : 0.1 }));
    }
    S.segWord = dyn(Text('line segment', { at: [(A[0] + B[0]) / 2, A[1]], dy: 34 * ctx.uiScale, size: ctx.narrow ? 18 : 22, color: K.text, z: 30 }));
    await ctx.play(Write(S.segWord, { runTime: 0.9 }));
  });

  // ================================================================== seg-line: the line through A and B runs on
  beat('seg-line', {
    learn: 'The *line* through $A$ and $B$ goes on forever both ways, as its arrowheads show. The segment is only the piece from $A$ to $B$.',
    teach: 'Line $AB$ runs on; segment $AB$ stops.',
    ask: 'How is segment AB different from line AB?',
    answer: 'The segment stops at A and B; the line goes on forever both ways. The segment is part of the line.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const A = S.pA, B = S.pB;
    S.seg.set({ width: 4 });
    // the line through A and B runs past both ends, gray, with arrowheads; the segment stays white on top
    const [p, q] = G.clipLine(A, B, visible(ctx, 6));
    S.lnEnds = [p, q];
    S.ln = dyn(Line(p, q, { stroke: K.muted, width: 2, z: 8 }));
    S.heads = dyn([W.chevron(q, [1, 0], { stroke: K.muted, width: 2, z: 8 }), W.chevron(p, [-1, 0], { stroke: K.muted, width: 2, z: 8 })]);
    await ctx.play(AnimGroup([FadeOut(live(S.fill), { runTime: 0.8 }), Create(S.ln, { runTime: 1.2 }), FadeIn(S.heads, { runTime: 1 })]));
    await ctx.play(Indicate(S.heads, { scale: 1.5, runTime: 0.8 }));
  });

  // ================================================================== symbols (guess)
  const SYM = [
    { id: 's1', text: '\\overleftrightarrow{JO}', tex: true },
    { id: 's2', text: '\\overline{JO}', tex: true },
    { id: 's3', text: 'JO', tex: true },
  ];
  const SYM_KEY = { s1: 'line', s2: 'seg', s3: 'num' };
  beat('symbols', {
    learn: 'Two new points, $J$ and $O$. Each card names something made from them. Guess: drag each card onto a line, a segment or a number.',
    teach: 'Guess: drag each $JO$ card onto a box.',
    ask: 'What does JO, with no mark over it, stand for?',
    answer: 'A number: the distance from J to O, which the next steps call the length of segment JO.',
  }, async (ctx) => {
    // line and segment AB step aside for the two new points; notation brings them back
    S.ab = ctx.scene.mobs.filter((m) => m !== S.segWord);
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.sorter = W.sorter(ctx.scene, SYM.map((c) => Object.assign({}, c)), [{ id: 'line', text: 'a line' }, { id: 'seg', text: 'a segment' }, { id: 'num', text: 'a number' }], { size: ctx.narrow ? 14 : 16, counter: true }));
    const band = Math.ceil(w.inset().bottom + 74 * ui);
    ctx.frameNow([-2.4, -0.8, 2.4, 0.8], { insets: { bottom: band }, pad: 10 });
    S.J = dot([-1.6, 0]); S.O = dot([1.6, 0]);
    S.JL = bigName(ctx, [-1.6, 0], 'J'); S.OL = bigName(ctx, [1.6, 0], 'O');
    dyn(S.J, S.O, S.JL, S.OL);
    await ctx.play(LaggedStart([FadeIn(S.J, { runTime: 0.5 }), Write(S.JL, { runTime: 0.6 }), FadeIn(S.O, { runTime: 0.5 }), Write(S.OL, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, SYM_KEY) });
    ctx.say('Arrowheads, like the line we drew: a line. A bar that stops: a segment. No mark: the distance from $J$ to $O$, a number.', 'Each card in its box.');
    await ctx.play(w.reveal(SYM_KEY));
    // a tiny picture above each bin
    const svg = ctx.scene.svg.getBoundingClientRect();
    const rect = (id) => { const r = document.querySelector(`[data-bin="${id}"]`).getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; };
    const cardTop = ctx.size.h - ctx.insets.bottom - 6 * ui - (w.inset().bottom - 14 * ui);
    const y = cardTop - 30 * ui;
    const c = (id) => rect(id).x + rect(id).w / 2;
    const hw = Math.min(rect('line').w * 0.34, 70 * ui);
    const arrow = (x, d) => Poly([[x - d * 9 * ui, y - 6 * ui], [x, y], [x - d * 9 * ui, y + 6 * ui]], { space: 'hud', stroke: K.text, width: 2, z: 30 });
    const pics = [
      Line([c('line') - hw, y], [c('line') + hw, y], { space: 'hud', stroke: K.text, width: 2, z: 30 }),
      arrow(c('line') + hw, 1), arrow(c('line') - hw, -1),
      Line([c('seg') - hw, y], [c('seg') + hw, y], { space: 'hud', stroke: K.text, width: 2, z: 30 }),
      new Dot([c('seg') - hw, y], { space: 'hud', r: 5, style: { fill: K.text, stroke: 'none' }, z: 31 }),
      new Dot([c('seg') + hw, y], { space: 'hud', r: 5, style: { fill: K.text, stroke: 'none' }, z: 31 }),
      ...(ctx.narrow
        ? [Line([c('num') - hw, y], [c('num') + hw, y], { space: 'hud', stroke: K.whole, width: 2, z: 30 }),
          ...[-1, 1].map((d) => Line([c('num') + d * hw, y - 6 * ui], [c('num') + d * hw, y + 6 * ui], { space: 'hud', stroke: K.whole, width: 2, z: 30 }))]
        : [braceHud(c('num'), y + 6 * ui, 2 * hw, K.whole)]),
      T('distance', [c('num'), y - 22 * ui], { size: ctx.narrow ? 14 : 16, color: K.whole }),
    ];
    dyn(pics);
    await ctx.play(AnimGroup([FadeOut(live(S.J, S.O, S.JL, S.OL), { runTime: 0.6 }), LaggedStart(pics.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.7 }))), { lagRatio: 0.12 })]));
  });

  // ================================================================== notation: a bar for the segment, arrows for the line
  beat('notation', {
    learn: 'Back to $A$ and $B$. As the cards showed, a bar, $\\overline{AB}$, names the segment: it stops. Arrows, $\\overleftrightarrow{AB}$, name the line: it runs on.',
    teach: 'Bar: the segment. Arrows: the line.',
    ask: 'Why a bar for the segment and arrows for the line?',
    answer: 'The bar stops at both ends, like the segment; the arrows keep going, like the line.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    // the figure of A and B comes back as it was, in the hook's camera
    netCam(ctx);
    dyn(S.ab);
    await ctx.play(FadeIn(S.ab, { runTime: 0.8 }));
    const ui = ctx.uiScale, A = S.pA, B = S.pB, [p, q] = S.lnEnds;
    S.lnLab = dyn(new Label('\\overleftrightarrow{AB}', { at: ctx.narrow ? [p[0] + 0.9, A[1]] : [q[0] - 1.2, A[1]], dy: (ctx.narrow ? 34 : -40) * ui, size: ctx.narrow ? 20 : 24, color: K.muted, z: 30 }));
    S.segLab = dyn(new Label('\\overline{AB}', { at: [(A[0] + B[0]) / 2, A[1]], dy: 34 * ui, size: ctx.narrow ? 20 : 24, color: K.text, z: 30 }));
    S.dyn = S.dyn.filter((m) => m !== S.segWord);
    await ctx.play(AnimGroup([FadeOut(live(S.segWord), { runTime: 0.5 }), Write(S.segLab, { runTime: 0.8 })]));
    await ctx.play(Write(S.lnLab, { runTime: 0.8 }));
  });

  // ================================================================== length: a number, written with no mark
  beat('length', {
    learn: 'The segment is the points themselves. Its *length* is one number, the distance from $A$ to $B$: $AB$ with no mark, like the third card.',
    teach: 'Length $AB$: a number, no mark.',
    ask: 'What is the difference between segment AB and AB with no mark?',
    answer: 'The segment (with a bar) is a set of points; AB with no mark is its length, a number: the distance between the endpoints.',
  }, async (ctx) => {
    tints(ctx, TT.len);
    ctx.say();
    const ui = ctx.uiScale, c = ctx.scene.cam;
    const a = c.toScreen(S.pA), b = c.toScreen(S.pB);
    const y = a[1] + 58 * ui;
    S.lenBrace = dyn(braceHud((a[0] + b[0]) / 2, y, b[0] - a[0], K.whole, 0, true));
    S.lenLab = dyn(M('\\text{length }AB', [(a[0] + b[0]) / 2, y + 34 * ui], { size: ctx.narrow ? 18 : 22, color: K.whole }));
    await ctx.play(Create(S.lenBrace, { runTime: 0.9 }));
    await ctx.play(Write(S.lenLab, { runTime: 0.8 }));
  });

  // ================================================================== equal segments and tick marks
  // JO level and OY slanted, sharing the point O: the same length, pointing different ways
  const EQ = { J: [-3.6, -0.8], O: [0, -0.8], Y: [3.6 * Math.cos(0.7), -0.8 + 3.6 * Math.sin(0.7)] };
  beat('equal', {
    learn: '$\\overline{JO}$ and $\\overline{OY}$ point different ways, but $JO = OY$: *equal segments*. Matching tick marks, small dashes across them, show it.',
    teach: 'Equal segments: matching tick marks.',
    ask: 'What do matching tick marks on two segments tell you?',
    answer: 'That the two segments have the same length: they are equal segments, whichever way they point, like JO and OY.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    ctx.frameNow([-4.2, -1.5, 3.4, 2.1], { pad: ctx.narrow ? 14 : 24 });
    const pairs = [[EQ.J, EQ.O], [EQ.O, EQ.Y]];
    const segs = pairs.map(([p, q]) => Line(p, q, { stroke: K.text, width: 2.5, z: 8 }));
    const ends = [EQ.J, EQ.O, EQ.Y].map((p) => dot(p, 5));
    const names = [tag(ctx, EQ.J, '\\mathit{J}', K.text, 24), tag(ctx, EQ.O, '\\mathit{O}', K.text, 24), tag(ctx, EQ.Y, '\\mathit{Y}', K.text, -22, { dx: 12 * ctx.uiScale })];
    const ticks = pairs.map(([p, q]) => tick(p, q));
    dyn(segs, ends, names, ticks);
    await ctx.play(LaggedStart([...segs.map((m) => Create(m, { runTime: 0.9 })), FadeIn(ends, { runTime: 0.5 }), Write(names, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(ticks.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(ticks, { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== the midpoint, on a plain segment
  const MIDSEG = { A: [-4, 0], M: [0, 0], B: [4, 0] };
  beat('midpoint', {
    learn: 'A point that cuts a segment into two equal segments is called its *midpoint*. Here $M$ is the midpoint of $\\overline{AB}$: $AM = MB$.',
    teach: 'The midpoint $M$: $AM = MB$.',
    ask: 'What does it mean for M to be the midpoint of segment AB?',
    answer: 'M cuts AB into two equal segments, AM and MB. (A few steps on, the full definition adds that M lies between A and B.)',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.mid);
    ctx.say();
    ctx.frameNow([-4.8, -1.2, 4.8, 1.0], { pad: ctx.narrow ? 14 : 24 });
    const seg = Line(MIDSEG.A, MIDSEG.B, { stroke: K.text, width: 2.5, z: 8 });
    const ends = [dot(MIDSEG.A), dot(MIDSEG.B)];
    const names = [bigName(ctx, MIDSEG.A, 'A'), bigName(ctx, MIDSEG.B, 'B')];
    dyn(seg, ends, names);
    await ctx.play(AnimGroup([Create(seg, { runTime: 0.8 }), FadeIn(ends, { runTime: 0.5 }), Write(names, { runTime: 0.6 })]));
    const m = dot(MIDSEG.M, 6.5), mn = bigName(ctx, MIDSEG.M, 'M');
    const ticks = [tick(MIDSEG.A, MIDSEG.M, 0.17, { z: 11 }), tick(MIDSEG.M, MIDSEG.B, 0.17, { z: 11 })];
    const eq = tag(ctx, MIDSEG.M, `${gd('AM')}=${gd('MB')}`, K.text, 52, { size: ctx.narrow ? 20 : 24 });
    const halves = [Line(MIDSEG.A, MIDSEG.M, { stroke: K.part, width: 5, z: 10 }), Line(MIDSEG.M, MIDSEG.B, { stroke: K.part, width: 5, z: 10 })];
    dyn(m, mn, ticks, eq, halves);
    await ctx.play(AnimGroup([FadeIn(m, { runTime: 0.5 }), Write(mn, { runTime: 0.6 })]));
    await ctx.play(LaggedStart([...halves.map((h) => Create(h, { runTime: 0.7 })), ...ticks.map((t) => Create(t, { runTime: 0.4 }))], { lagRatio: 0.3 }));
    await ctx.play(Write(eq, { runTime: 0.8 }));
  });

  // ================================================================== amy-line: the segment on a number line
  beat('amy-line', {
    learn: 'Now a segment on a number line. $A$ is at 7 and $Y$ at 15, their *coordinates*, as in the Ruler Postulate. The pink bar is $\\overline{AY}$.',
    teach: 'Segment $AY$: from 7 to 15.',
    ask: 'What are the coordinates of A and Y?',
    answer: '7 and 15.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.amyC, TT.AY);
    ctx.say();
    camNow(ctx, amySpec());
    S.nl = amyLine(ctx, 'amy');
    S.A = S.nl.point('A', { c: AMY.A }, { coord: true });
    S.Y = S.nl.point('Y', { c: AMY.Y }, { coord: true });
    S.whole = S.nl.bar(AMY.A, AMY.Y, { color: K.whole, width: 6 });
    // the numbers 0 and 20 at the ends: they leave when the camera zooms in, where they would sit under the edge buttons
    S.endNums = S.nl.mobs.filter((m) => m instanceof Label && (m.content === '0' || m.content === '20'));
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([S.A.show(), S.Y.show()], { lagRatio: 0.3 }));
    await ctx.play(S.whole.grow());
  });

  // ================================================================== amy (guess)
  beat('amy', {
    learn: 'Where is the midpoint $M$ of $\\overline{AY}$? Tap the number line there, or slide the gray marker along it.',
    teach: 'Slide the gray marker to where $M$ goes.',
    ask: 'Find AY, AM and the coordinate of M.',
    answer: 'AY = 8, AM = 4, and M is at 11.',
  }, async (ctx) => {
    tints(ctx, TT.AY, TT.amyC);
    ctx.say();
    const w = (S.marker = S.nl.marker({ id: 'm', range: [0, 20], snap: 1, start: 10, label: 'Your guess for M: slide along the line' }));
    const g = await ctx.ask(w, { default: 11 });
    ctx.say(g === 11 ? '$M$ is at 11. $AY = 15 - 7 = 8$, so each half is 4, and $7 + 4 = 11$.'
      : g === 4 ? '4 is the length of each half, not where $M$ sits. Count 4 from $A$ at 7: $M$ is at 11.'
        : `$M$ is at 11. $AY = 15 - 7 = 8$, so each half is 4, and $7 + 4 = 11$. You tapped ${NL.fmt(g)}.`, '$A$, $M$ and $Y$.');
    const before = new Set(S.nl.mobs);
    await ctx.play(w.reveal(11, { label: '\\mathit{M}=11' }));
    S.truth = S.nl.mobs.filter((m) => !before.has(m)).slice(0, 2);
    S.guessMobs = w.mobs.concat(S.nl.mobs.filter((m) => !before.has(m)).slice(2));
    // on a phone the halves are short, so they read just 4 and 4 (the names would run into each other)
    S.halves = [S.nl.bar(AMY.A, AMY.M, { color: K.part, width: 6, lift: 62, label: ctx.narrow ? '4' : '\\mathit{AM}=4' }), S.nl.bar(AMY.M, AMY.Y, { color: K.part, width: 6, lift: 62, label: ctx.narrow ? '4' : '\\mathit{MY}=4' })];
    S.brace = S.nl.brace(AMY.A, AMY.Y, { side: 'below', color: K.whole, gap: 66, label: '\\mathit{AY}=8' });
    // frame the zoom so the learner's yellow guess stays on screen next to the truth
    const zx0 = Math.min(4.6, g - 1.2), zx1 = Math.max(17.4, g + 1.2);
    await ctx.play(AnimGroup([cam(ctx, amyZoom({ x0: zx0, x1: zx1 }), { runTime: 1.4 }), FadeOut(live(S.endNums), { runTime: 0.6 })]));
    await ctx.play(LaggedStart([S.halves[0].grow(), S.halves[1].grow()], { lagRatio: 0.4 }));
    await ctx.play(S.brace.show());
  });

  // ================================================================== bisect: one line through M, and the words
  const FAN = [68, 80, 92, 104, 116, 128, 140, 152, 56, 44, 32, 20];
  const bisAt = (ctx) => (ctx.narrow ? [centerX(ctx), ctx.insets.top + 14 * ctx.uiScale] : [ctx.insets.left + 90 * ctx.uiScale, ctx.insets.top + 120 * ctx.uiScale]);
  beat('bisect', {
    learn: 'This line crosses $\\overline{AY}$ at its midpoint $M$, cutting it into two equal parts. To *bisect* means just that; the line is a *bisector*.',
    teach: 'A line through $M$ bisects $\\overline{AY}$.',
    ask: 'Why does this line bisect AY?',
    answer: 'It crosses AY at its midpoint M, so the two parts, AM and MY, are equal.',
  }, async (ctx) => {
    tints(ctx, TT.AY, TT.bis);
    ctx.say();
    const gone = live(S.halves, S.brace, S.guessMobs, S.truth[1]);
    S.mName = tag(ctx, [AMY.M, 0], '\\mathit{M}', K.truth, 24, { dx: 14 * ctx.uiScale, size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), cam(ctx, amyZoom({ topPx: 40, botPx: 40 }), { runTime: 1.2 }), Write(S.mName, { runTime: 0.8 })]));
    S.fan0 = lineVia([AMY.M, 0], FAN[0], visible(ctx, 8, ctx.narrow ? { top: 30 * ctx.uiScale } : {}));
    await ctx.play(Create(S.fan0, { runTime: 1 }));
    S.bisWord = T('bisector', bisAt(ctx), { size: ctx.narrow ? 18 : 24, color: K.bis });
    await ctx.play(Write(S.bisWord, { runTime: 0.9 }));
  });

  // ================================================================== bisectors (guess)
  beat('bisectors', {
    learn: 'How many different lines bisect $\\overline{AY}$? Tap 1, 2 or Infinitely many below.',
    teach: 'Tap the number of bisectors below.',
    ask: 'How many bisectors does a segment have?',
    answer: 'Infinitely many: every line through its midpoint (and every segment through it too). One line turning all the way around M shows it.',
  }, async (ctx) => {
    tints(ctx, TT.AY);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'many', text: 'Infinitely many' }]));
    await ctx.play(cam(ctx, amyZoom({ topPx: 40, botPx: 40, ins: w.inset() }), { runTime: 1 }));
    const M0 = [AMY.M, 0];
    const box = visible(ctx, 8, ctx.narrow ? merge(w.inset(), { top: 30 * ctx.uiScale }) : w.inset());
    await ctx.play(AnimGroup([Transform(S.fan0, { pts: viaPts(M0, FAN[0], box) }, { runTime: 0.5 }), w.show()]));
    const g = await ctx.ask(w, { default: 'many' });
    ctx.say(g === 'many' ? 'Infinitely many: any line through $M$ cuts $\\overline{AY}$ at $M$, into two equal parts. Watch one turn around ${M.}$ Every position works.'
      : 'Infinitely many. Watch one line turn around ${M.}$ In every position it still cuts $\\overline{AY}$ at $M$, into two equal parts.', 'One line turns around $M$.');
    await ctx.play(w.reveal('many'));
    // a brighter line turns half a turn about M, back onto itself, so it passes through every line through M; a faint
    // copy stays wherever it passes one of the fan's angles
    const rest = FAN.slice(1).map((deg) => lineVia(M0, deg, box));
    for (const m of rest) { m.style.opacity = 0; ctx.scene.add(m); }
    S.fan = [S.fan0, ...rest];
    const turn = Line(...viaPts(M0, FAN[0], box), { stroke: K.bis, width: 3.5, z: 7 });
    ctx.scene.add(turn);
    const past = (deg) => (deg < FAN[0] ? deg + 180 : deg);
    await ctx.play(new Anim({ runTime: 4.5, rateFunc: (t) => t }, {
      update: (a) => {
        const d = FAN[0] + 180 * a;
        turn.pts = viaPts(M0, d, box);
        rest.forEach((m, k) => { m.style.opacity = Math.max(0, Math.min(1, (d - past(FAN[k + 1])) / 8)); });
      },
      finish: () => { if (turn.scene) turn.scene.remove(turn); },
    }));
    // the fan dims so the blue M and the coordinates read clearly through it
    await ctx.play(AnimGroup([Transform(S.fan, { opacity: 0.45 }, { runTime: 0.6 }), Indicate(S.mName, { scale: 1.5, runTime: 0.7 })]));
  });

  // ================================================================== midpoints (guess)
  beat('midpoints', {
    learn: 'Lots of bisectors. Now how many midpoints does $\\overline{AY}$ have? Tap 1, 2 or Infinitely many below.',
    teach: 'Tap the number of midpoints below.',
    ask: 'How many midpoints does a segment have?',
    answer: 'Only one. Away from it, one part is longer than the other.',
  }, async (ctx) => {
    tints(ctx, TT.AY);
    ctx.say();
    const old = S.opts.hide();
    const w = (S.opts = options(ctx, [{ id: 'one', text: '1' }, { id: 'two', text: '2' }, { id: 'many', text: 'Infinitely many' }]));
    await ctx.play(AnimGroup([FadeOut(live(S.fan, S.bisWord), { runTime: 0.6 }), old]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(g === 'one' ? 'Just one. Slide a point away from 11 and one part grows while the other shrinks: they are equal only at 11.'
      : 'Only one, unlike the bisectors. Slide a point away from 11 and one part grows while the other shrinks.', 'One midpoint: only 11 works.');
    await ctx.play(w.reveal('one'));
    // a white point slides along AY; the gold parts on either side show their lengths
    const P = (S.P = S.nl.point('P', { c: AMY.M }, { name: '', r: 6 }));
    const len = (ca, cb) => `${NL.fmt(Math.abs(cb - ca))}`;
    S.parts = [S.nl.bar(S.A, P, { color: K.part, width: 6, lift: 34, label: len }), S.nl.bar(P, S.Y, { color: K.part, width: 6, lift: 34, label: len })];
    await ctx.play(AnimGroup([P.show(), ...S.parts.map((b) => b.grow())]));
    for (const c of [9, 14, AMY.M]) await ctx.play(P.moveTo(c, { runTime: 1.1 }));
  });

  // ================================================================== one-midpoint: the postulate
  const HALVES = [9, 8, 7.5, 7.25, 7.125];
  const halfSpec = (hi) => { const L = hi - AMY.A; return amyZoom({ x0: AMY.A - 0.35 * L, x1: hi + 0.35 * L, topPx: 96, botPx: 60 }); };
  beat('one-midpoint', {
    learn: 'The sliding makes it believable, but we don’t prove it. We accept it as a *postulate*, a starting rule: the *Midpoint Postulate*.',
    teach: 'Midpoint Postulate: one midpoint.',
    ask: 'How many midpoints does a segment have, and why do we not prove it?',
    answer: 'One, and only one. We accept it as a postulate, a starting rule, because it is so plain: the Midpoint Postulate.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([FadeOut(live(S.P && S.P.mobs, S.parts), { runTime: 0.6 }), boxes, cam(ctx, amyZoom({ topPx: 96, botPx: 60 }), { runTime: 1.2 })].filter(Boolean)));
    const ui = ctx.uiScale;
    S.post = [
      T('Midpoint Postulate', [centerX(ctx), ctx.insets.top + 16 * ui], { size: ctx.narrow ? 17 : 20 }),
      T('Every segment has one midpoint, and only one.', [centerX(ctx), ctx.insets.top + 42 * ui], { size: ctx.narrow ? 15 : 18, color: K.text, width: stageW(ctx) }),
    ];
    await ctx.play(Indicate(S.truth[0], { scale: 1.8, runTime: 0.8 }));
    await ctx.play(LaggedStart(S.post.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  // ================================================================== halving, again and again
  beat('halving', {
    learn: '$\\overline{AM}$ is a segment too, so it has its own midpoint, at 9. Its left half, 7 to 9, has one at 8; then 7.5, and so on, never stopping.',
    teach: 'Halving, again and again.',
    ask: 'Can you keep halving a segment forever?',
    answer: 'Yes: every half is a segment again, and every segment has one midpoint, and only one.',
  }, async (ctx) => {
    tints(ctx, TT.halv);
    ctx.say();
    await ctx.play(FadeOut(live(S.post), { runTime: 0.5 }));
    S.cut = S.nl.bar(AMY.A, AMY.M, { color: K.part, width: 6, lift: 34 });
    await ctx.play(S.cut.grow());
    let hi = AMY.M;
    // a teal row at the top keeps the whole sequence in view, one entry more per step
    const rowTex = (n) => ['11', ...HALVES.slice(0, n).map((v) => NL.fmt(v))].map(co).join('\\,\\rightarrow\\,');
    const row = (S.row = M(rowTex(0), [centerX(ctx), ctx.insets.top + 18 * ctx.uiScale], { size: fitTex(rowTex(HALVES.length), ctx, 18, stageW(ctx)) }));
    await ctx.play(FadeIn(row, { runTime: 0.6 }));
    for (const m of HALVES) {
      const d = dot([m, 0], 5, K.coord, 16);
      const lab = tag(ctx, [m, 0], co(NL.fmt(m)), K.coord, -22, { size: ctx.narrow ? 15 : 17 });
      await ctx.play(AnimGroup([cam(ctx, halfSpec(m === 9 ? hi : m), { runTime: 1.1 }), FadeIn(d, { runTime: 0.6 }), Write(lab, { runTime: 0.7 })]));
      await ctx.play(S.cut.moveTo({ b: m }, { runTime: 0.8 }));
      row.setContent(rowTex(HALVES.indexOf(m) + 1));
      hi = m;
    }
  });

  // ================================================================== ina (guess)
  const INA = { I: [-4, 0], N: [0, 1.6], A: [4, 0] };
  beat('ina', {
    learn: '$I$, $N$ and $A$ are not on one line, and the tick marks say $IN = NA$. Is $N$ the midpoint of ${\\overline{IA}?}$ Tap Yes or No below.',
    teach: 'Tap Yes or No: is $N$ the midpoint of $\\overline{IA}$?',
    ask: 'IN = NA here. Why is N still not the midpoint of IA?',
    answer: 'A midpoint must be between the endpoints, so on the segment. Here I, N and A are not collinear.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    ctx.frameNow([-5, -0.3, 5, 2.1], { insets: w.inset(), pad: ctx.narrow ? 14 : 24 });
    const dots = Object.fromEntries(['I', 'N', 'A'].map((k) => [k, dot(INA[k])]));
    const labs = { I: tag(ctx, INA.I, '\\mathit{I}', K.text, 24), N: tag(ctx, INA.N, '\\mathit{N}', K.text, -24), A: tag(ctx, INA.A, '\\mathit{A}', K.text, 24) };
    const sides = [Line(INA.I, INA.N, { stroke: K.text, width: 2.5, z: 8 }), Line(INA.N, INA.A, { stroke: K.text, width: 2.5, z: 8 })];
    const tk = [tick(INA.I, INA.N), tick(INA.N, INA.A)];
    // segment IA, thin and gray, so the question is about something on screen
    const iaGray = Line(INA.I, INA.A, { stroke: K.muted, width: 1.5, z: 6 });
    S.ina = [...Object.values(dots), ...Object.values(labs), ...sides, ...tk, iaGray];
    dyn(S.ina);
    await ctx.play(LaggedStart([...Object.keys(dots).map((k) => AnimGroup([FadeIn(dots[k], { runTime: 0.5 }), Write(labs[k], { runTime: 0.6 })])), Create(sides[0], { runTime: 0.9 }), Create(sides[1], { runTime: 0.9 }), Create(tk[0], { runTime: 0.4 }), Create(tk[1], { runTime: 0.4 }), Create(iaGray, { runTime: 0.8 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    tints(ctx, TT.IA); // segment IA turns pink with the reveal
    ctx.say(g === 'no' ? 'No. $N$ is the same distance from $I$ and $A$, but it isn’t on segment $IA$ at all. The midpoint is down here.'
      : 'Tempting, with $IN = NA$. But $N$ isn’t on segment $IA$, so it doesn’t cut it at all. The midpoint is down here.', '$I$, $N$, $A$ and segment $IA$.');
    await ctx.play(w.reveal('no'));
    const ia = Line(INA.I, INA.A, { stroke: K.whole, width: 5, z: 7 });
    const mid = dot([0, 0], 7, K.truth, 16);
    const ml = tag(ctx, [0, 0], '\\mathit{M}', K.truth, 26);
    dyn(ia, mid, ml);
    await ctx.play(Create(ia, { runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(mid, { runTime: 0.6 }), Write(ml, { runTime: 0.6 })]));
  });

  // ================================================================== confess: every midpoint so far sat on a straight line
  const DEFN = 'M is a midpoint of segment AB when M lies between A and B and AM\u00a0=\u00a0MB.';
  const defSize = (ctx) => (ctx.narrow ? 18 : 22);
  const defWidth = (ctx) => Math.min(stageW(ctx), 640 * ctx.uiScale);
  const defH = (ctx) => W.measure(DEFN, { size: defSize(ctx) * ctx.uiScale, width: defWidth(ctx) }).h;
  beat('confess', {
    learn: 'I have to confess: I never said a midpoint must lie on its segment. Every one I drew did, so it never mattered until $N$.',
    teach: 'Every midpoint so far was on its segment.',
    ask: 'Why did it never matter, before N, that a midpoint must lie on its segment?',
    answer: 'Every midpoint we drew already lay on its segment, between the endpoints, so nothing went wrong until N.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const narrow = ctx.narrow;
    // three small pictures from this lesson, each a straight run of points
    const rows = [
      { pts: [['A', 0], ['M', 4], ['B', 8]] },
      { pts: [['A', 0], ['M', 4], ['Y', 8]] },
      { pts: [['A', 0], ['', 4], ['', 2], ['', 1], ['', 0.5], ['', 0.25]] },
    ];
    const off = (k) => (narrow ? [0, -k * 2.6] : [(k - 1) * 11, 0]);
    const x0 = -4;
    const mobs = [];
    rows.forEach((r, k) => {
      const [ox, oy] = off(k);
      mobs.push(Line([x0 + ox, oy], [x0 + 8 + ox, oy], { stroke: K.text, width: 2, z: 8 }));
      r.pts.forEach(([n, x], j) => {
        mobs.push(dot([x0 + x + ox, oy], 4.5, j === 1 ? K.truth : K.text, 10));
        if (n) mobs.push(tag(ctx, [x0 + x + ox, oy], `\\mathit{${n}}`, j === 1 ? K.truth : K.text, 22, { size: narrow ? 15 : 17 }));
      });
    });
    S.mini = dyn(mobs);
    // room at the top for the definition of the next step
    const ins = { top: Math.ceil(defH(ctx) + 24 * ctx.uiScale) };
    const spec = narrow ? { x0: -4.6, x1: 4.6, y0: -5.4, y1: 0, topPx: 18, botPx: 36, ins } : { x0: -15.5, x1: 15.5, y0: 0, y1: 0, topPx: 28, botPx: 36, ins };
    camNow(ctx, spec);
    await ctx.play(LaggedStart(mobs.map((m) => (m instanceof Label ? Write(m, { runTime: 0.5 }) : m instanceof E.PathMob ? Create(m, { runTime: 0.8 }) : FadeIn(m, { runTime: 0.4 }))), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(Indicate(mobs.filter((m) => m instanceof E.PathMob), { scale: 1.05, runTime: 0.8 }));
  });

  beat('midpoint-def', {
    learn: 'The missing word is “between”. *Definition of midpoint:* $M$ lies between $A$ and $B$, and $AM = MB$. $N$ is not between $I$ and $A$.',
    teach: 'The full definition of midpoint.',
    ask: 'Which word in the definition of midpoint rules out N?',
    answer: '“Between”: the midpoint has to lie between the two endpoints, and the two pieces have to be equal.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const top = ctx.insets.top + 14 * ctx.uiScale;
    S.def = dyn(Text(DEFN, { space: 'hud', at: [centerX(ctx), top + defH(ctx) / 2], size: defSize(ctx), width: defWidth(ctx), color: K.text, z: 30 }));
    await ctx.play(Write(S.def, { runTime: 2.4 }));
    await ctx.play(LG.highlight(S.def, 'between', { color: K.text, runTime: 0.8 }));
    await ctx.play(Indicate(S.def, { scale: 1.04, runTime: 0.7 }));
  });

  // ================================================================== the Midpoint Theorem and its proof, one step per beat
  const LIFT = { part: 28, whole: 62 };
  // step 2's statement up to its AB, and up to its BC: where the AB and BC of "AB = BC" sit in the row
  const S2PRE_AB = `A\\text{-}B\\text{-}C\\text{ and }`;
  const S2PRE_BC = `${S2PRE_AB}${gd('AB')}=\;`;
  const PROOF = () => [
    { id: 's1', s: `B\\text{ is the midpoint of }${pk('\\overline{AC}')}`, r: 'Given' },
    { id: 's2', s: `${S2PRE_AB}${gd('AB')}=${gd('BC')}`, r: 'Definition of midpoint' },
    { id: 's3', s: `${gd('AB')}+${gd('BC')}=${pk('AC')}`, r: 'Betweenness of Points Theorem' },
    { id: 's4', s: `${gd('AB')}+${gd('AB')}=${pk('AC')}\\text{, so }2\\,${gd('AB')}=${pk('AC')}`, r: 'Substitution property (steps 2 and 3)' },
    { id: 's5', s: `${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Multiplication property (both sides by ½)' },
    { id: 's6', s: `${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`, r: 'Substitution property (steps 2 and 5)' },
  ];
  // step 4 before the two AB's are added up
  const S4A = `${gd('AB')}+${gd('AB')}=${pk('AC')}`;
  // the theorem's two rows (if-part, then-part), and the same rows as where the proof starts and where it must arrive: only
  // the words around each row's core change
  const CORE = [`B\\text{ is the midpoint of }${pk('\\overline{AC}')}`, `${gd('AB')}=\\tfrac{1}{2}\\,${pk('AC')}\\text{ and }${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`];
  const THM_AROUND = [['\\text{If }', '\\text{, then}'], ['', '']];
  const GP_AROUND = [['\\text{Given: }', ''], ['\\text{Prove: }', '']];
  const THM = CORE.map((c, k) => THM_AROUND[k][0] + c + THM_AROUND[k][1]);
  const GP = CORE.map((c, k) => GP_AROUND[k][0] + c + GP_AROUND[k][1]);
  // Where each row of the theorem and of given-prove starts (left-aligned HUD x), so that a row's core sits at the same place
  // in both: the morph then moves only the words around it. The two versions of a row share the room of the wider of them,
  // centered on the box. Returns { fs, thm: [x0, x1], gp: [x0, x1] }.
  function thmLayout(ctx, box) {
    const unions = CORE.map((c, k) => [THM_AROUND[k][0], GP_AROUND[k][0]].sort((a, b) => b.length - a.length)[0] + c + [THM_AROUND[k][1], GP_AROUND[k][1]].sort((a, b) => b.length - a.length)[0]);
    const fs = Math.min(...unions.map((t) => fitTex(t, ctx, ctx.narrow ? 17 : 20, box.w)));
    const wd = (t) => (t ? W.measure(t, { tex: true, size: fs * ctx.uiScale }).w : 0);
    const out = { fs, thm: [], gp: [] };
    CORE.forEach((c, k) => {
      const core = wd(c);
      const preT = wd(THM[k]) - wd(c + THM_AROUND[k][1]), preG = wd(GP[k]) - wd(c + GP_AROUND[k][1]);
      const post = Math.max(wd(c + THM_AROUND[k][1]), wd(c + GP_AROUND[k][1])) - core;
      const pre = Math.max(preT, preG);
      const x = box.cx - (pre + core + post) / 2 + pre; // where the core starts
      out.thm.push(x - preT);
      out.gp.push(x - preG);
    });
    return out;
  }
  // tight: only the room the bars, their labels and the point names need (a phone with answer boxes under the figure)
  const thmSpec = (ctx, ins, tight = false) => ({ x0: -0.5, x1: 8.5, y0: 0, y1: 0, topPx: tight ? LIFT.whole + 46 : LIFT.whole + 90, botPx: tight ? 48 : 52, ins });

  // ---------------------------------------------------------------- stretch: drag C, and B stays the midpoint
  // A stays at 0; C follows the white handle (S.live.c, a whole number from 3 to 8) and B sits halfway, at c / 2. The bars
  // read the points every frame; while S.names is false their labels are the lengths, from the theorem on their names.
  // The number line itself stays black (unseen): a plain white segment from A to C, with no arrowheads, carries the points.
  const LIVE = { start: 8, lo: 3, hi: 8 };
  const setX = (pt, x) => pt.moveTo(x, { runTime: 0 }).finish(); // put a point of the unseen line at x at once
  const barText = (name) => (ca, cb) => (S.names ? `\\mathit{${name}}` : NL.fmt(Math.abs(cb - ca)));
  function buildThm(ctx) {
    const ui = ctx.uiScale;
    // the table is made now (and written step by step later) so the camera keeps its room from the start
    const p = (S.proof = W.proof(ctx.scene, PROOF(), { size: ctx.narrow ? 14 : 16 }));
    const ins = p.inset();
    // on a wide stage the table will sit at the left: until the theorem is stated, the figure has the whole stage
    S.wideThm = !!ins.left;
    camNow(ctx, thmSpec(ctx, S.wideThm ? {} : ins));
    const nl = (S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 8], arrows: false, color: '#000000', ticks: { every: 100, label: 0 }, id: 'thm' }));
    const pts = (S.pts = [['A', 0], ['B', 4], ['C', 8]].map(([n, x]) => nl.point(n, { x }, { name: n, nameSide: 'below' })));
    S.acSeg = dyn(Line([0, 0], [8, 0], { stroke: K.text, width: 2, z: 11 }));
    S.acSeg.addUpdater((m) => { m.pts = [[0, 0], [pts[2].x(), 0]]; });
    S.whole = nl.bar(pts[0], pts[2], { color: K.whole, width: 7, lift: LIFT.whole, label: barText('AC') });
    S.halfA = nl.bar(pts[0], pts[1], { color: K.part, width: 7, lift: LIFT.part, label: barText('AB') });
    S.halfB = nl.bar(pts[1], pts[2], { color: K.part, width: 7, lift: LIFT.part, label: barText('BC') });
    // the theorem's words sit where the table will write: beside the figure on a wide stage, above it on a phone
    const i = ctx.insets;
    const box = ins.left ? { x: i.left + 12 * ui, w: ins.left - 24 * ui, y: i.top + 30 * ui } : { x: i.left + 8, w: ctx.size.w - i.left - i.right - 16, y: i.top + 14 * ui };
    S.box = Object.assign(box, { cx: box.x + box.w / 2 });
  }
  beat('stretch', {
    learn: 'Now $B$ is the midpoint of $\\overline{AC}$. Drag the white dot at $C$ to make $AC$ three new lengths. Compare each gold part with the pink whole.',
    teach: 'Drag the white dot at $C$ to new lengths.',
    ask: 'As C moves and B stays the midpoint, how does each gold part compare with the pink whole?',
    answer: 'Each gold part is always half of the pink whole: AC = 6 gives parts of 3, AC = 5 gives parts of 2.5.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    S.names = false;
    buildThm(ctx);
    await ctx.play(AnimGroup([S.nl.show(), Create(S.acSeg, { runTime: 0.8 }), ...S.pts.map((q) => q.show())]));
    await ctx.play(S.whole.grow());
    await ctx.play(LaggedStart([S.halfA.grow(), S.halfB.grow()], { lagRatio: 0.4 }));
    const st = (S.live = { c: LIVE.start, tried: [] });
    const count = () => `${Math.min(st.tried.length, 3)} of 3 lengths tried`;
    S.counter = dyn(T(count(), [S.wideThm ? centerX(ctx) : S.box.cx, S.box.y], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    const w = (S.drag = W.dragPoint(ctx.scene, [LIVE.start, 0], { bounds: [LIVE.lo, 0, LIVE.hi, 0], label: 'The white dot at C: drag it along the line to make AC longer or shorter',
      onRelease: () => place() }));
    dyn(w.mobs);
    await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    let told = false;
    const place = () => {
      if (st.c === LIVE.start || st.tried.includes(st.c)) return;
      st.tried.push(st.c);
      S.counter.setContent(count());
      try {
        if (st.tried.length >= 3 && !told) {
          told = true;
          ctx.say('Every time, each gold part is half the pink whole. The definition promised only that the two parts are equal.', 'Each part: half the whole.');
        }
      } catch (e) { /* the beat changed */ }
      ctx.poke();
    };
    w.on((v) => {
      // C snaps to whole numbers: the handle is put back on the snapped place, and B follows to halfway
      const c = NL.snap(v[0], 1, [LIVE.lo, LIVE.hi]);
      if (Math.abs(c - v[0]) > 1e-9) { w.setDraft([c, 0]); return; }
      st.c = c;
      setX(S.pts[2], c);
      setX(S.pts[1], c / 2);
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => st.tried.length >= 3, progress: () => st.tried.length });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('theorem2', {
    learn: 'This is the *Midpoint Theorem*: the midpoint cuts a segment into halves. A few lengths tried are no proof, so we will prove it.',
    teach: 'The Midpoint Theorem.',
    ask: 'State the Midpoint Theorem.',
    answer: 'If B is the midpoint of AC, then AB = ½ AC and BC = ½ AC.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const ui = ctx.uiScale, box = S.box;
    if (S.drag) S.drag.lock();
    const gone = [S.counter, ...(S.drag ? S.drag.mobs : [])].filter(hasKid);
    S.dyn = S.dyn.filter((m) => !gone.includes(m));
    // C glides back to 8 (B to 4), and the lengths over the bars give way to the bars' names
    let f = LIVE.start;
    const glide = new Anim({ runTime: 1 }, { begin: () => { f = S.live ? S.live.c : LIVE.start; }, update: (k) => { const c = f + (LIVE.start - f) * k; setX(S.pts[2], c); setX(S.pts[1], c / 2); } });
    const labs = [S.whole, S.halfA, S.halfB].map((b) => barLab(S.nl, b));
    // on a wide stage the figure slides right, out of the way of the words that come at the left
    const slide = S.wideThm ? cam(ctx, thmSpec(ctx, S.proof.inset()), { runTime: 1 }) : null;
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.5 }), glide, Transform(labs, { opacity: 0 }, { runTime: 0.5 }), slide].filter(Boolean)));
    S.names = true;
    if (S.live) S.live.c = LIVE.start;
    await ctx.play(Transform(labs, { opacity: 1 }, { runTime: 0.5 }));
    const lay = (S.thmLay = thmLayout(ctx, box)), fs = lay.fs;
    S.thmY = [box.y + 36 * ui, box.y + (36 + fs * 1.7) * ui];
    S.thm = dyn([
      T('Midpoint Theorem', [box.cx, box.y], { size: ctx.narrow ? 18 : 22 }),
      ...THM.map((t, k) => M(t, [lay.thm[k], S.thmY[k]], { size: fs, align: 'left' })),
    ]);
    await ctx.play(LaggedStart(S.thm.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
  });

  beat('given-prove', {
    learn: 'The if-part, $B$ is the midpoint of $\\overline{AC}$, is the *given*: where we start. The then-part is what we must *prove*.',
    teach: 'What is given, and what we must prove.',
    ask: 'In the Midpoint Theorem, what is given and what must be proved?',
    answer: 'Given: B is the midpoint of AC (the hypothesis, the if-part). Prove: AB = ½ AC and BC = ½ AC (the conclusion, the then-part).',
  }, async (ctx) => {
    tints(ctx, TT.whole);
    ctx.say();
    const old = S.thm.slice(1), lay = S.thmLay;
    const rows = GP.map((t, k) => M(t, [lay.gp[k], S.thmY[k]], { size: lay.fs, align: 'left' }));
    S.dyn = S.dyn.filter((m) => !old.includes(m));
    dyn(rows);
    S.thm = [S.thm[0], ...rows];
    // each row keeps its middle still: "If" and ", then" fade, "Given:" and "Prove:" fade in
    await ctx.play(AnimGroup(old.map((m, k) => TransformMatchingTex(m, rows[k], { runTime: 1.3 }))));
    await ctx.play(Indicate(S.pts[1].mobs, { scale: 1.5, runTime: 0.8 }));
    await ctx.play(Indicate([S.halfA, S.halfB], { scale: 1.1, runTime: 0.8 }));
  });

  beat('proof-1', {
    learn: 'A proof is a list of statements, each with its reason. Step 1 is the given, where we start: $B$ is the midpoint of $\\overline{AC}$.',
    teach: 'Step 1, given: $B$ is the midpoint of $\\overline{AC}$.',
    ask: 'Why is step 1 true?',
    answer: 'It is given: the theorem starts by supposing that B is the midpoint of AC.',
  }, async (ctx) => {
    tints(ctx, TT.whole);
    ctx.say();
    S.dyn = S.dyn.filter((m) => !S.thm.includes(m));
    await ctx.play(FadeOut(live(S.thm), { runTime: 0.6 }));
    await ctx.play(S.proof.show({ from: 's1', upTo: 's1' }));
    await ctx.play(Indicate(S.pts[1].mobs, { scale: 1.5, runTime: 0.8 }));
  });

  beat('proof-2', {
    learn: 'Step 2, by the definition of midpoint: $B$ is between $A$ and $C$, written $A\\text{-}B\\text{-}C$, and ${AB = BC}$.',
    teach: 'Step 2: $A\\text{-}B\\text{-}C$ and $AB = BC$.',
    ask: 'What two facts does the definition of midpoint give in step 2?',
    answer: 'B is between A and C (A-B-C), and AB = BC.',
  }, async (ctx) => {
    tints(ctx, TT.parts);
    ctx.say();
    await ctx.play(S.proof.show({ from: 's2', upTo: 's2' }));
    await ctx.play(Indicate([S.halfA, S.halfB], { scale: 1.1, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- proof-idea: what ties the parts to the whole?
  const IDEA = [{ id: 'btw', text: 'Betweenness of Points Theorem' }, { id: 'post', text: 'Midpoint Postulate' }, { id: 'refl', text: 'Reflexive property' }];
  beat('proof-idea', {
    learn: 'Step 2 says nothing of the pink whole $AC$. Which earlier result ties the gold parts to a whole? Tap one of the three names below.',
    teach: 'Tap one of the three names below.',
    ask: 'Step 2 gives AB = BC. Which earlier result connects AB and BC to AC?',
    answer: 'The Betweenness of Points Theorem: since B is between A and C (step 2), AB + BC = AC.',
  }, async (ctx) => {
    tints(ctx, TT.whole);
    ctx.say();
    const w = (S.opts = options(ctx, IDEA));
    // on a phone the boxes stack under the figure, so the figure keeps clear only of the two rows written so far, not of
    // the room the whole table will need
    const r2 = S.proof.rowBox('s2');
    const top = ctx.narrow ? { top: Math.ceil(r2.y + r2.h + 20 * ctx.uiScale - ctx.insets.top) } : S.proof.inset();
    await ctx.play(AnimGroup([cam(ctx, thmSpec(ctx, merge(top, w.inset()), ctx.narrow), { runTime: 0.8 }), w.show()]));
    await ctx.play(Indicate(S.whole, { scale: 1.06, runTime: 0.8 }));
    const g = await ctx.ask(w, { default: 'btw' });
    ctx.say(g === 'btw' ? 'Yes. Step 2 says $B$ is between $A$ and $C$, and that theorem adds the two parts into the whole.'
      : g === 'post' ? 'The Midpoint Postulate only says there is one midpoint, not how long the parts are. The Betweenness of Points Theorem adds them up.'
        : 'The reflexive property only says a number equals itself. The Betweenness of Points Theorem adds the two parts into the whole.', 'The Betweenness of Points Theorem.');
    await ctx.play(w.reveal('btw'));
    await ctx.play(Indicate([S.halfA, S.halfB, S.whole], { scale: 1.08, runTime: 0.8 }));
  });

  beat('proof-3', {
    learn: 'Step 3: $A\\text{-}B\\text{-}C$, so the Betweenness of Points Theorem gives ${AB + BC = AC}$. The gold parts cover the pink whole.',
    teach: 'Step 3: ${AB + BC = AC}$.',
    ask: 'Which earlier theorem does step 3 use?',
    answer: 'The Betweenness of Points Theorem: A-B-C gives AB + BC = AC.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([boxes, cam(ctx, thmSpec(ctx, S.proof.inset()), { runTime: 0.8 })].filter(Boolean)));
    await ctx.play(S.proof.show({ from: 's3', upTo: 's3' }));
    // the two gold halves lay end to end over the pink whole
    await ctx.play(AnimGroup([S.halfA.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 }), S.halfB.moveTo({ lift: LIFT.whole + 46 }, { runTime: 1.2 })]));
  });

  beat('proof-4', {
    learn: 'Step 4: to keep only $AB$ and $AC$, swap $BC$ for $AB$. Step 2 says they are equal (substitution): ${AB + AB = AC}$.',
    teach: 'Step 4: $AB$ takes the place of $BC$.',
    ask: 'Why may AB replace BC in step 4?',
    answer: 'Step 2 says AB = BC, and the substitution property lets equal numbers take each other’s place.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const p = S.proof, st = cellOf(p, 's4', 's');
    st.setContent(S4A);
    await ctx.play(Write(cellOf(p, 's4', 'n'), { runTime: 0.4 }));
    // step 3 comes down a row; its BC fades, and the AB of step 2's "AB = BC" flies down into the gap
    const from = ghost(ctx, cellOf(p, 's3', 's'));
    const ab = overlay(ctx, cellOf(p, 's2', 's'), S2PRE_AB, gd('AB'));
    await ctx.play(TransformMatchingTex(from, st, { extra: [ab], key: [['BC', null]], runTime: 1.4 }));
    ctx.scene.remove(ab);
    await ctx.play(Write(cellOf(p, 's4', 'r'), { runTime: 0.8 }));
    await ctx.play(AnimGroup([p.flash('s2'), p.flash('s3')]));
  });

  beat('proof-double', {
    learn: '$AB$ plus $AB$ is twice $AB$, so step 4 ends: ${2\\,AB = AC}$. The pink whole is two gold parts.',
    teach: 'Step 4 ends: ${2\\,AB = AC}$.',
    ask: 'Why is AB + AB the same as 2 AB?',
    answer: 'Adding a number to itself doubles it: AB + AB = 2 AB. So 2 AB = AC: the whole is two of the equal parts.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const p = S.proof, st = cellOf(p, 's4', 's');
    // the row keeps "AB + AB = AC" where it is; a copy of its AB = AC slides right, and ", so 2" joins it
    const from = ghost(ctx, st), src = ghost(ctx, st);
    src.style.opacity = 0;
    st.setContent(PROOF()[3].s);
    await ctx.play(TransformMatchingTex(from, st, { extra: [src], runTime: 1.3 }));
    ctx.scene.remove(src);
    await ctx.play(AnimGroup([p.flash('s4'), Indicate([S.halfA, S.halfB], { scale: 1.1, runTime: 0.8 })]));
  });

  beat('proof-5', {
    learn: 'Step 5: multiply both sides by ½, the multiplication property. Half of $2\\,AB$ is $AB$, so $AB = \\tfrac12 AC$.',
    teach: 'Step 5: $AB = \\tfrac12 AC$.',
    ask: 'Why may we multiply both sides of 2 AB = AC by ½?',
    answer: 'By the multiplication property of equality: multiplying equal numbers by the same number gives equal results. Half of 2 AB is AB.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const p = S.proof;
    await ctx.play(Write(cellOf(p, 's5', 'n'), { runTime: 0.4 }));
    // the end of step 4, 2 AB = AC, comes down a row: the 2 moves across to stand under a 1, as AC's half
    const from = ghost(ctx, cellOf(p, 's4', 's'));
    await ctx.play(TransformMatchingTex(from, cellOf(p, 's5', 's'), { key: [['AB+AB=AC', null]], runTime: 1.4 }));
    await ctx.play(Write(cellOf(p, 's5', 'r'), { runTime: 0.8 }));
    await ctx.play(Indicate([S.halfA, S.whole], { scale: 1.08, runTime: 0.8 }));
  });

  beat('proof-6', {
    learn: 'Step 6: step 2 says $AB = BC$, so $BC$ may take $AB$’s place in step 5 (substitution): ${BC = \\tfrac12 AC}$. Proved.',
    teach: 'Step 6: $BC = \\tfrac12 AC$. Proved.',
    ask: 'Why is BC = ½ AC in step 6?',
    answer: 'BC = AB (step 2) and AB = ½ AC (step 5), so substitution gives BC = ½ AC.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const p = S.proof;
    await ctx.play(Write(cellOf(p, 's6', 'n'), { runTime: 0.4 }));
    // step 5 comes down a row; its AB fades, and the BC of step 2's "AB = BC" flies down into its place
    const from = ghost(ctx, cellOf(p, 's5', 's'));
    const bc = overlay(ctx, cellOf(p, 's2', 's'), S2PRE_BC, gd('BC'));
    await ctx.play(TransformMatchingTex(from, cellOf(p, 's6', 's'), { extra: [bc], key: [['AB', null]], runTime: 1.4 }));
    ctx.scene.remove(bc);
    await ctx.play(Write(cellOf(p, 's6', 'r'), { runTime: 0.8 }));
    await ctx.play(Indicate([S.halfA, S.halfB, S.whole], { scale: 1.08, runTime: 0.8 }));
  });

  // ================================================================== your turn: trisecting LA
  const LISA = { L: 30, A: 6, I: 22, S: 14 };
  const lisaLine = (ctx, id) => NL.line(ctx.scene, { at: LISA.L, dir: -1, unit: 1, span: [4, 32], ticks: { every: 1, label: [12, 18, 24] }, id });
  const lisaSpec = (o = {}) => Object.assign({ x0: -3, x1: 27, y0: 0, y1: 0, topPx: 118, botPx: 118 }, o);
  beat('lisa-line', {
    learn: 'A new number line, and this one counts backwards: $L$ is at 30 on the left, $A$ at 6 on the right. The pink bar is $\\overline{LA}$.',
    teach: 'Segment $LA$: from 30 down to 6.',
    ask: 'Which way do the numbers grow on this line?',
    answer: 'To the left: L at 30 is on the left and A at 6 on the right.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.lisaC, TT.LA);
    ctx.say();
    camNow(ctx, lisaSpec());
    S.nl = lisaLine(ctx, 'lisa');
    S.L = S.nl.point('L', { c: LISA.L }, { coord: true });
    S.A = S.nl.point('A', { c: LISA.A }, { coord: true });
    S.whole = S.nl.bar(LISA.L, LISA.A, { color: K.whole, width: 6 });
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart([S.L.show(), S.A.show()], { lagRatio: 0.3 }));
    await ctx.play(S.whole.grow());
  });

  beat('trisect', {
    learn: 'To *trisect* is to cut into three equal parts. Two points, $I$ and $S$, trisect $\\overline{LA}$: $LI = IS = SA$, with $I$ next to $L$.',
    teach: '$I$ and $S$ trisect $\\overline{LA}$: three equal parts.',
    ask: 'What does trisect mean?',
    answer: 'To divide into three equal parts.',
  }, async (ctx) => {
    tints(ctx, TT.LA);
    ctx.say();
    S.note = line(ctx, `\\mathit{I}\\text{ and }\\mathit{S}\\text{ trisect }${pk('\\overline{LA}')}`, ctx.insets.top + 20 * ctx.uiScale, 22);
    await ctx.play(Write(S.note, { runTime: 1.2 }));
  });

  beat('your-turn', {
    learn: 'Your turn. Where does $I$ go? Tap the number line there, or slide the gray marker along it.',
    teach: 'Slide the gray marker to where $I$ goes.',
    ask: 'Find LA, LI, and the coordinates of I and S.',
    answer: 'LA = 24, LI = 8, I is at 22 and S at 14.',
  }, async (ctx) => {
    tints(ctx, TT.LA, TT.lisaC);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.marker = S.nl.marker({ id: 'i', range: [6, 30], snap: 1, start: 18, label: 'Your guess for I: slide along the line' }));
    const g = await ctx.ask(w, { default: 22 });
    ctx.say(g === 22 ? '$I$ is at 22. $LA = 30 - 6 = 24$, so each third is 8: from 30 count down 8 to 22, then 8 more to $S$ at 14.'
      : g === 8 ? '8 is how long each third is, not where $I$ sits. From $L$ at 30, count down 8: $I$ is at 22, and $S$ at 14.'
        : g === 14 ? '14 is $S$, the point next to $A$: 8 up from 6. $I$ is next to $L$: from 30 count down 8, to 22.'
        : '$I$ is at 22. $LA = 24$, so each third is 8: count down from 30 to 22, then on to 14 for $S$.', '$L$, $I$, $S$ and $A$.');
    const seen = new Set(S.nl.mobs);
    const rv = w.reveal(22, { markWrong: true, label: '22' });
    // a guess near A: put the cross on the far side so it does not land on A's name
    const mark = S.nl.mobs.filter((m) => !seen.has(m))[2];
    if (mark && Math.abs(g - LISA.A) <= 3) mark.dx = -28 * ui;
    await ctx.play(rv);
    const xs = LISA.L - LISA.S;
    const sd = dot([xs, 0], 7, K.truth, 20);
    const sl = new Label('14', { at: [xs, 0], dy: 36 * ui, size: 18, color: K.truth, z: 25 });
    const nI = tag(ctx, [LISA.L - LISA.I, 0], '\\mathit{I}', K.truth, -52);
    const nS = tag(ctx, [xs, 0], '\\mathit{S}', K.truth, -52);
    const thirds = [[LISA.L, LISA.I, 'LI'], [LISA.I, LISA.S, 'IS'], [LISA.S, LISA.A, 'SA']].map(([a, b, n]) => [a, b, ctx.narrow ? '8' : `\\mathit{${n}}=8`]).map(([a, b, lab]) => S.nl.bar(a, b, { color: K.part, width: 6, lift: 66, label: lab }));
    const brace = S.nl.brace(LISA.L, LISA.A, { side: 'below', color: K.whole, gap: 70, label: '\\mathit{LA}=24' });
    S.thirds = [sd, sl, nI, nS, ...thirds, brace];
    await ctx.play(AnimGroup([FadeIn(sd, { runTime: 0.6 }), Write(sl, { runTime: 0.7 }), Write(nI, { runTime: 0.6 }), Write(nS, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(thirds.map((b) => b.grow()), { lagRatio: 0.4 }));
    await ctx.play(brace.show());
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back to our bird. Each straight stroke is a line segment, so by the Midpoint Postulate it has one midpoint. Here they all are.',
    teach: 'The bird’s segments and their midpoints.',
    ask: 'What is one stroke of the net, and how many midpoints does the whole net have?',
    answer: 'Each straight stroke is a line segment: two endpoints and the points between. There is one midpoint for each segment, no more.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const top = ctx.insets.top + 4 * ui;
    ctx.frameNow(NETBOX, { insets: { top: Math.ceil(26 * ui) }, pad: ctx.narrow ? 10 : 14 });
    const strokes = netStrokes(ctx, true);
    S.net = strokes;
    const pcs = NET.pieces(NETROWS());
    const dots = pcs.map(([p, q]) => dot(NET.midpoint(p, q), ctx.narrow ? 1.6 : 2.2, K.truth, 20));
    S.mids = dots;
    const n = pcs.length;
    const count = (S.count = T(`${n} segments, ${n} midpoints`, [centerX(ctx), top + 8 * ui], { size: ctx.narrow ? 16 : 18, color: K.truth }));
    await ctx.play(LaggedStart(strokes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.03 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.004 }), Write(count, { runTime: 1.6 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    ['A line segment is two endpoints and all the points between them.', `\\overline{AB}\\text{: the segment; }AB\\text{: its length}`],
    ['Definition of midpoint', `M\\text{ is between }A\\text{ and }B\\text{, and }${gd('AM')}=${gd('MB')}`],
    ['Midpoint Postulate: every segment has one midpoint, and only one.', null],
    ['Midpoint Theorem: if B is the midpoint of segment AC, it cuts AC into halves.', `${gd('AB')}=${gd('BC')}=\\tfrac{1}{2}\\,${pk('AC')}`],
  ];
  beat('takeaway', {
    learn: 'Four things to keep: what a segment is, the definition of midpoint, the Midpoint Postulate and the Midpoint Theorem.',
    teach: 'What to keep from this lesson.',
    ask: 'State the definition of midpoint, the Midpoint Postulate and the Midpoint Theorem.',
    answer: 'M is the midpoint of AB when M is between A and B and AM = MB. Every segment has one midpoint, and only one. If B is the midpoint of AC, then AB = BC = ½ AC.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 12 : 40) * ui, width = ctx.size.w - i.right - left - 12;
    const ind = (n ? 24 : 34) * ui, nameW = width - ind;
    const nameFs = n ? 15 : 18, lawFs = n ? 16 : 20;
    // each row: its name (which may wrap), then its formula just under the name's measured height; on a phone the formula
    // starts at the row's left edge, so it keeps a readable size
    const lawX = n ? left : left + ind, lawW = n ? width : nameW;
    const spec = KEEP.map(([nm, law]) => {
      const nameH = W.measure(nm, { size: nameFs * ui, width: nameW }).h;
      const px = law ? fitTex(law, ctx, lawFs, lawW) : 0;
      const lawH = law ? W.measure(law, { tex: true, size: px * ui }).h : 0;
      return { nm, law, nameH, px, h: nameH + (law ? 6 * ui + lawH : 0) };
    });
    const avail = ctx.size.h - i.top - i.bottom - 24 * ui;
    const sum = spec.reduce((t, r) => t + r.h, 0);
    const between = Math.max(10 * ui, Math.min((n ? 30 : 20) * ui, (avail - sum) / (spec.length - 1)));
    const total = sum + between * (spec.length - 1);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom - total) / 2);
    const rows = spec.map((r, k) => {
      const y0 = y;
      y += r.h + between;
      return [
        dyn(T(`${k + 1}`, [left, y0], { align: 'left', valign: 'top', size: n ? 18 : 20, color: K.muted })),
        dyn(Text(r.nm, { space: 'hud', at: [left + ind, y0], align: 'left', valign: 'top', width: nameW, size: nameFs, color: K.text, z: 30 })),
        r.law ? dyn(M(r.law, [lawX, y0 + r.nameH + 6 * ui], { align: 'left', valign: 'top', size: r.px })) : null,
      ].filter(Boolean);
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 0.9 })))), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  // the next lesson's 33 points, which some see as a rabbit and some as a duck (the same points as its own figure; each
  // lesson is its own page, so they are copied here)
  const RABBIT_DUCK = [
    [1.4, -5.0], [3.8, -5.0], [3.9, -3.8], [5.5, -3.3], [6.9, -2.4], [7.8, -1.1], [6.9, 0.0], [8.2, 0.9],
    [8.1, 2.5], [7.2, 3.9], [5.6, 4.9], [3.6, 5.3], [1.4, 5.0], [-1.0, 4.5], [-3.6, 4.2], [-6.2, 3.8],
    [-8.3, 3.1], [-9.0, 2.3], [-8.4, 1.6], [-6.0, 1.9], [-3.6, 1.8], [-1.2, 1.3], [-3.6, 0.9], [-6.0, 0.8],
    [-8.3, 0.4], [-9.0, -0.4], [-8.4, -1.2], [-6.0, -1.2], [-3.6, -1.7], [-1.6, -2.4], [-0.2, -3.2], [1.0, -3.7],
    [1.3, -4.4],
  ];
  beat('teaser', {
    learn: 'Next: 33 points joined in order by segments, the last back to the first. The shape they make looks like two different animals.',
    teach: 'Next: Polygons.',
    ask: 'What do we call a figure made by joining points in order?',
    answer: 'A polygon. The next lesson names them by their number of sides.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    camNow(ctx, { x0: -9.5, x1: 8.6, y0: -5.2, y1: 5.6, topPx: 10, botPx: 30 });
    const P = RABBIT_DUCK;
    const dots = P.map((p) => dot(p, ctx.narrow ? 3 : 4));
    // the first three names: two under the bottom edge, the third just inside, up and to the left, clear of the other points
    const nOff = [[-10, 22], [6, 22], [-12, -14]];
    const names = [0, 1, 2].map((k) => tag(ctx, P[k], `P_{${k + 1}}`, K.muted, nOff[k][1], { size: ctx.narrow ? 14 : 16, dx: nOff[k][0] * ctx.uiScale }));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.05 }));
    await ctx.play(LaggedStart(names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    // the drawing stops about halfway: the next lesson finishes it
    const sides = [];
    for (let k = 0; k < 16; k++) sides.push(Line(P[k], P[k + 1], { stroke: K.text, width: 2, z: 8 }));
    await ctx.play(LaggedStart(sides.map((s, k) => Create(s, { runTime: Math.max(0.25, 0.7 - 0.03 * k) })), { lagRatio: 0.5 }));
  });

  root.LESSON = { title: 'Line Segments', beats };
})(window);
