// "Proving Triangles Congruent": the opening quote, then 36 beats, written for someone meeting the topic for the first time:
// every object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (names) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): the words and letters for "side" gold and for "angle" teal; equal pairs of sides gold, pink
// (1, 2 ticks); equal pairs of angles teal, lavender (1, 2 arcs); the learner's guess yellow, the truth blue; green and red
// only mean right and wrong.
// A caption names a part in its on-screen color only while the figure shows it in that color (ctx.tint, beat by beat, at most
// three tinted symbols in a caption): Winkel and côté like their words, AC and AD gold, ∠CAB and ∠DAB teal, the shared AB pink;
// GH and GF gold, ∠H and ∠F teal, ∠1 and ∠2 lavender; CI and MS gold, ∠H and ∠E teal. White points and labels stay white in the words.
(function (root) {
  const { Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // caption colors (ctx.tint): a side's name in words and in TeX alike; an angle as ∠X / ∡X in words and \angle X / \measuredangle X
  // in TeX; color null takes the color off again
  const sideT = (k, c) => [k, c];
  const angT = (v, c) => [[`∠${v}`, c, 'text'], [`∡${v}`, c, 'text'], [`\\angle ${v}`, c, 'tex'], [`\\measuredangle ${v}`, c, 'tex']];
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
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const rotV = (v, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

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
  const merge = (...ins) => { const o = {}; for (const x of ins) if (x) for (const k in x) o[k] = (o[k] || 0) + x[k]; return o; };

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
  // a label beside a side, outside the figure, `px` from the side's middle
  const besideSide = (ctx, fig, key, s, o = {}) => {
    const part = fig.part(key), px = (o.px ?? 22) * ctx.uiScale;
    const L = new Label(s, { at: () => { const [a, b] = part.ends(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, size: o.size || (ctx.narrow ? 16 : 18), color: o.color || K.text, z: 26 });
    L.addUpdater(() => { const u = part.out(); L.dx = u[0] * px; L.dy = -u[1] * px; });
    return L;
  };
  // a label at a world point, pushed `px` along a heading (degrees, y up)
  const atHeading = (ctx, s, p, deg, px, o = {}) => new Label(s, Object.assign({ at: p.slice(), dx: Math.cos(deg * Math.PI / 180) * px * ctx.uiScale, dy: -Math.sin(deg * Math.PI / 180) * px * ctx.uiScale, size: LBL(ctx), color: K.text, z: 26 }, o));
  const headingOf = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  const bisectorDeg = (v, p, q) => { const b = add(unit(sub(p, v)), unit(sub(q, v))); return Math.atan2(b[1], b[0]) * 180 / Math.PI; };
  // angle marks with handles, so a proof row can flash them: n arcs (or a square) at v between the rays to p and q
  const arcMark = (ctx, v, p, q, n, color, o = {}) => CH4.arcs(ctx.scene, v, p, q, n, Object.assign({ color, width: 2.5, rpx: ctx.narrow ? 22 : 26 }, o));
  // a point on the ray from v toward p, turned `deg` about v (to keep two marks that share a ray apart)
  const turnedFrom = (v, p, deg) => () => add(v, rotV(sub(p, v), deg));

  // A block of lines beside the figure: on the right of a wide stage, on top of a narrow one. lines [{ tex, color } | { gap }].
  // Returns the line mobs (null for gaps; none are in the scene yet) and the insets the camera must keep free.
  function panel(ctx, lines, o = {}) {
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const avail = n ? stageW(ctx) - 8 * ui : Math.min(0.42 * ctx.size.w, (o.maxW ?? 440) * ui);
    let size = o.size || (n ? 15 : 18);
    const meas = (sz) => lines.map((l) => (l.tex === undefined ? { w: 0, h: (l.gap ?? 8) * ui } : W.measure(l.tex, { tex: true, size: sz * ui })));
    let ms = meas(size);
    while (size > 11 && Math.max(...ms.map((m) => m.w)) > avail) { size -= 0.5; ms = meas(size); }
    const gap = 6 * ui, wMax = Math.max(...ms.map((m) => m.w));
    const x0 = n ? centerX(ctx) - wMax / 2 : ctx.size.w - i.right - 16 * ui - wMax;
    let y = i.top + (n ? 6 : 22) * ui;
    const mobs = lines.map((l, k) => {
      const m = l.tex === undefined ? null : new Label(l.tex, { space: 'hud', at: [x0, y], align: 'left', valign: 'top', size, color: l.color || K.text, z: 30 });
      y += ms[k].h + gap;
      return m;
    });
    return { mobs, ins: n ? { top: Math.ceil(y - i.top + 4 * ui) } : { right: Math.ceil(wMax + 32 * ui) } };
  }
  const GIVEN = (s) => `${tc(K.muted, '\\text{Given: }')}${s}`;
  const AND = (s) => `\\phantom{\\text{Given: }}${s}`;
  const PROVE = (s) => `${tc(K.muted, '\\text{Prove: }')}${s}`;

  // CH4.pick that remembers how each part looked, so clear() puts the figure back the way it was before the picking
  function makePick(ctx, items, o = {}) {
    const orig = items.map((it) => {
      const p = it.fig.part(it.part);
      if (p.kind === 'side') return { side: p.mob, stroke: p.mob.style.stroke, width: p.mob.style.width };
      const arc = p.arc();
      return { arc, shown: !!arc.scene, color: arc.style.stroke, width: arc.style.width };
    });
    const w = CH4.pick(ctx.scene, items, o);
    w.clear = () => {
      w.destroy();
      for (const r of orig) {
        if (r.side) r.side.set({ stroke: r.stroke, width: r.width });
        else { r.arc.set({ color: r.color, width: r.width }); if (!r.shown && r.arc.scene) ctx.scene.remove(r.arc); }
      }
    };
    return w;
  }

  // ================================================================== the six names: letters, words, layout
  // one abbreviation as separate letters and dots, so each letter can take its own color; roles: end (side), mid
  function abbr(ctx, letters, at, size, colors) {
    const ui = ctx.uiScale, pieces = [];
    letters.forEach((l, k) => { pieces.push({ t: l, role: k === 1 ? 'mid' : 'end' }); pieces.push({ t: '.', role: 'dot' }); });
    const ws = pieces.map((p) => W.measure(p.t, { size: size * ui }).w);
    const total = ws.reduce((a, b) => a + b, 0);
    let x = at[0] - total / 2;
    const mobs = pieces.map((p, k) => { const m = T(p.t, [x + ws[k] / 2, at[1]], { size, color: (colors && colors[p.role]) || K.text }); x += ws[k]; return m; });
    return { mobs, letters: mobs.filter((_, k) => k % 2 === 0), w: total };
  }
  const SAS_COLORS = { end: K.gold, mid: K.teal, dot: K.text };
  const ASA_COLORS = { end: K.teal, mid: K.gold, dot: K.text };
  // where the four names, their words and the summary line sit (2 by 2 on a phone); a band is kept free for the boxes below
  function hookLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const size = n ? 26 : 34, wordSize = n ? 14 : 16, lettersH = size * 1.3 * ui, wordH = (n ? 19 : 22) * ui;
    const cols = n ? 2 : 4, rows = n ? 2 : 1, colW = n ? stageW(ctx) / 2 : Math.min(stageW(ctx) / 4, 200 * ui);
    const cellH = lettersH + 10 * ui + 3 * wordH, rowGap = (n ? 22 : 0) * ui, sumH = 44 * ui;
    const blockH = rows * cellH + (rows - 1) * rowGap + sumH;
    const top = i.top + 8 * ui, bottom = ctx.size.h - i.bottom - 72 * ui;
    const y0 = top + Math.max(0, (bottom - top - blockH) / 2), cx = centerX(ctx);
    const cells = FIG.NAMES.map((nm, k) => {
      const c = k % cols, r = Math.floor(k / cols);
      const x = cx + (c - (cols - 1) / 2) * colW, yl = y0 + r * (cellH + rowGap) + lettersH / 2;
      const yw = [0, 1, 2].map((j) => yl + lettersH / 2 + 10 * ui + (j + 0.5) * wordH);
      return { x, yl, yw };
    });
    return { size, wordSize, cells, ySum: y0 + rows * cellH + (rows - 1) * rowGap + sumH / 2 + 6 * ui };
  }

  beat('names', {
    learn: 'Last lesson gave us two postulates, S.A.S. and A.S.A. Students in other countries learn them under other letters, like these.',
    teach: 'Look at the four abbreviations',
    ask: 'What might S.W.S., L.A.L., K.A.K. and Π.Γ.Π. stand for?',
    answer: 'They are names of a congruence postulate in other languages; the next steps work out which one.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const L = (S.hook = hookLayout(ctx));
    S.abbrs = FIG.NAMES.map((nm, k) => abbr(ctx, nm.letters, [L.cells[k].x, L.cells[k].yl], L.size));
    await ctx.play(LaggedStart(S.abbrs.map((a) => Write(a.mobs, { runTime: 0.8 })), { lagRatio: 0.6 }));
  });

  const SAY_NAME = {
    sas: 'Yes: Seite, Winkel, Seite means side, angle, side. The angle sits in the middle, between two sides.',
    asa: 'W, the angle, sits in the middle of S.W.S., between two S\'s, and Seite means side. So it\'s side-angle-side: S.A.S.',
  };
  beat('name-guess', {
    learn: 'A clue: in German, *Winkel* means angle. Is S.W.S. their name for S.A.S. or for A.S.A.? Tap one of the two boxes below, then ›.',
    teach: 'Tap S.A.S. or A.S.A., then the › arrow',
    ask: 'In German, Winkel means angle. Is S.W.S. the German S.A.S. or the German A.S.A.?',
    answer: 'S.A.S.: Seite-Winkel-Seite is side-angle-side; the W, the angle, sits between the two S\'s.',
  }, async (ctx) => {
    ctx.tint([['Winkel', K.teal, 'text']]); // like the clue under S.W.S.
    ctx.say();
    const L = S.hook, c = L.cells[0];
    const others = S.abbrs.slice(1).flatMap((a) => a.mobs);
    S.clue = new Label(`${tc(K.teal, '\\text{Winkel}')} = \\text{angle}`, { space: 'hud', at: [c.x, c.yw[0]], size: L.wordSize + 2, z: 30 });
    await ctx.play(AnimGroup(others.map((m) => E.Transform(m, { opacity: 0.25 }, { runTime: 0.6 }))));
    await ctx.play(Indicate(S.abbrs[0].mobs, { scale: 1.3 }));
    await ctx.play(Write(S.clue, { runTime: 0.8 }));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    ctx.say(SAY_NAME[g], 'S.W.S. is side-angle-side: S.A.S.');
    await ctx.play(w.reveal('sas'));
    await ctx.play(Indicate(S.abbrs[0].mobs, { scale: 1.2 })); // a tail after the reveal: S.W.S. once more
  });

  beat('meanings', {
    learn: 'All four say side-angle-side, in German, Italian, Turkish and Greek. Different letters, one idea: our S.A.S. Postulate.',
    teach: 'Read the words under the letters',
    ask: 'What do the letters of each name stand for?',
    answer: 'Side, angle, side in four languages: Seite-Winkel-Seite, lato-angolo-lato, kenar-açı-kenar, πλευρά-γωνία-πλευρά. All four are the S.A.S. Postulate.',
  }, async (ctx) => {
    ctx.tint([['Winkel', null], ['side', K.gold, 'text'], ['angle', K.teal, 'text']]); // like the words under the letters
    ctx.say();
    const L = S.hook;
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(S.clue, { runTime: 0.5 })]));
    S.opts = null;
    const others = S.abbrs.slice(1).flatMap((a) => a.mobs);
    await ctx.play(AnimGroup(others.map((m) => E.Transform(m, { opacity: 1 }, { runTime: 0.5 }))));
    S.words = FIG.NAMES.map((nm, k) => nm.words.map((wd, j) => T(wd, [L.cells[k].x, L.cells[k].yw[j]], { size: L.wordSize, color: j === 1 ? K.teal : K.gold })));
    for (let k = 0; k < 4; k++) {
      const a = S.abbrs[k];
      a.letters.forEach((m, j) => m.set({ color: j === 1 ? K.teal : K.gold }));
      await ctx.play(AnimGroup([Indicate(a.letters, { scale: 1.2 }), LaggedStart(S.words[k].map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 })]));
    }
    S.sum = new Label(`${tc(K.gold, '\\text{side}')}\\text{-}${tc(K.teal, '\\text{angle}')}\\text{-}${tc(K.gold, '\\text{side}')}\\;=\\;\\text{S.A.S.}`, { space: 'hud', at: [centerX(ctx), L.ySum], size: ctx.narrow ? 19 : 22, z: 30 });
    await ctx.play(Write(S.sum, { runTime: 1 }));
  });

  const SAS_TEXT = 'If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent.';
  const ASA_TEXT = 'If two angles and the included side of one triangle are equal to two angles and the included side of another triangle, the triangles are congruent.';
  beat('full', {
    learn: 'Each name is short for a full sentence. In a proof we write only the letters, but they stand for all of this.',
    teach: 'Read both postulates in full',
    ask: 'State the S.A.S. Postulate and the A.S.A. Postulate as complete sentences.',
    answer: 'S.A.S.: if two sides and the included angle of one triangle are equal to two sides and the included angle of another, the triangles are congruent. A.S.A.: the same with two angles and the included side.',
  }, async (ctx) => {
    await wipe(ctx);
    S.hook = S.abbrs = S.words = S.sum = S.clue = null;
    ctx.tint([['side', null], ['angle', null]]); // the words are off the stage: "side" and "angle" are plain words again
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const width = Math.min(stageW(ctx), 640 * ui), hs = n ? 17 : 20, ts = n ? 15 : 18;
    const blocks = [['S.A.S. Postulate', SAS_TEXT], ['A.S.A. Postulate', ASA_TEXT]].map(([nm, tx]) => ({ nm, tx, hn: W.measure(nm, { size: hs * ui }).h, ht: W.measure(tx, { size: ts * ui, width }).h }));
    const gap = (n ? 22 : 28) * ui, inner = 6 * ui;
    const total = blocks.reduce((a, b) => a + b.hn + inner + b.ht, 0) + gap;
    let y = i.top + Math.max(8 * ui, (ctx.size.h - i.top - i.bottom - total) / 2);
    S.full = blocks.map((b) => {
      const nm = T(b.nm, [centerX(ctx), y + b.hn / 2], { size: hs });
      const tx = T(b.tx, [centerX(ctx), y + b.hn + inner + b.ht / 2], { size: ts, width, color: K.text });
      y += b.hn + inner + b.ht + gap;
      return { nm, tx };
    });
    for (const b of S.full) {
      await ctx.play(Write(b.nm, { runTime: 0.6 }));
      await ctx.play(Write(b.tx, { runTime: 2 }));
    }
    await ctx.play(AnimGroup([LG.highlight(S.full[0].tx, 'included angle', { color: K.teal }), LG.highlight(S.full[1].tx, 'included side', { color: K.gold })]));
  });

  // ================================================================== the first proof: △ABC and △ABD share AB
  const X1 = FIG.EX1;
  const EX1_SPEC = (ins) => ({ x0: -3, x1: 3, y0: -2.5, y1: 3, lp: 30, rp: 30, tp: 30, bp: 30, ins });
  const ex1Lines = () => [
    { tex: GIVEN('AC = AD;') },
    { tex: AND('\\overline{AB}\\text{ bisects }\\angle CAD.') },
    { tex: PROVE('\\triangle ABC \\cong \\triangle ABD.') },
    { gap: 10 },
    { tex: '\\text{2 pairs marked}' },
    { tex: tc(K.muted, '\\text{S.A.S. and A.S.A. need 3}') },
    { tex: tc(K.pink, 'AB = AB') },
  ];

  beat('ex1-fig', {
    learn: 'Here\'s a figure: two triangles, △ABC and △ABD. They share the side $\\overline{AB}$, drawn once down the middle.',
    teach: 'Look at the two triangles sharing AB',
    ask: 'Which side belongs to both triangles?',
    answer: '$\\overline{AB}$: it is a side of △ABC and a side of △ABD, drawn once.',
  }, async (ctx) => {
    await wipe(ctx);
    S.full = null;
    ctx.say();
    S.p1 = panel(ctx, ex1Lines());
    camNow(ctx, EX1_SPEC(S.p1.ins));
    S.abc = tri(ctx, { A: X1.A, B: X1.B, C: X1.C });
    S.abd = tri(ctx, { A: X1.A, B: X1.B, D: X1.D }, { omit: ['BA'], labels: { A: '', B: '' } });
    await ctx.play(S.abc.show({ runTime: 1.4 }));
    await ctx.play(S.abd.show({ runTime: 1 }));
    await ctx.play(AnimGroup([S.abc.glow('AB')]));
  });

  beat('given-prove', {
    learn: 'As in earlier proofs, the *given* is what we\'re told, and the *prove* is what we must show, using only reasons we already have.',
    teach: 'Read the given and the prove',
    ask: 'What are we told, and what must we show?',
    answer: 'Told: AC = AD and AB bisects ∠CAD. To show: △ABC ≅ △ABD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.p1.mobs.slice(0, 3).map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  const SIDE_ITEMS = () => [
    { id: 'AB', fig: S.abc, part: 'AB' }, { id: 'BC', fig: S.abc, part: 'BC' }, { id: 'AC', fig: S.abc, part: 'CA' },
    { id: 'BD', fig: S.abd, part: 'BD' }, { id: 'AD', fig: S.abd, part: 'DA' },
  ];
  const sameSet = (g, ids) => Array.isArray(g) && g.length === ids.length && ids.every((x) => g.includes(x));
  beat('mark-sides', {
    learn: 'First, mark the given on the figure. It says ${AC = AD}$: tap the two sides it says are equal, then the › arrow.',
    teach: 'Tap two of the five sides, then the › arrow',
    ask: 'Which two sides does AC = AD say are equal?',
    answer: '$\\overline{AC}$ and $\\overline{AD}$: the side from A to C and the side from A to D. They get matching marks.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.pick = makePick(ctx, SIDE_ITEMS(), { need: 2 }));
    const g = await ctx.ask(w, { default: ['AC', 'AD'] });
    ctx.say(sameSet(g, ['AC', 'AD'])
      ? 'Yes: ${AC = AD}$, so $\\overline{AC}$ and $\\overline{AD}$ will get matching marks.'
      : '${AC = AD}$ names the side from A to C and the side from A to D. Those two get the matching marks.', 'AC and AD are equal');
    await ctx.play(w.reveal(['AC', 'AD']));
    await ctx.play(AnimGroup([S.abc.glow('CA'), S.abd.glow('DA')])); // a tail after the reveal
  });

  beat('bisect-meaning', {
    learn: '∠CAD is the whole angle at A, from $\\overline{AC}$ around to $\\overline{AD}$. To *bisect* an angle is to cut it into two equal angles.',
    teach: 'Look at the whole angle CAD',
    ask: 'Which angle is ∠CAD, and what does it mean to bisect it?',
    answer: 'The whole angle at A between AC and AD. To bisect it is to cut it into two equal angles.',
  }, async (ctx) => {
    ctx.tint([sideT('AC', K.gold), sideT('AD', K.gold)]); // their ticks turn gold here
    ctx.say();
    S.pick.clear(); S.pick = null;
    await ctx.play(AnimGroup([S.abc.mark('CA', { n: 1, color: K.gold }), S.abd.mark('DA', { n: 1, color: K.gold })]));
    S.cad = AN.arc(ctx.scene, X1.A, X1.C, X1.D, { color: K.text, width: 2.5, rpx: ctx.narrow ? 40 : 48, label: '' });
    await ctx.play(S.cad.show());
    await ctx.play(S.cad.flash());
  });

  // the two halves of ∠CAD, each trimmed 9° on the AB side so they show as two separate equal arcs, not one
  // (they read C and D from the figures, so they follow when C is dragged)
  const halfArcs = (ctx) => [arcMark(ctx, () => X1.A, () => S.abc.p('C'), turnedFrom(X1.A, X1.B, -9), 1, K.teal), arcMark(ctx, () => X1.A, turnedFrom(X1.A, X1.B, 9), () => S.abd.p('D'), 1, K.teal)];

  const ANGLE_ITEMS = () => [
    { id: 'CAB', fig: S.abc, part: 'A' }, { id: 'DAB', fig: S.abd, part: 'A' }, { id: 'C', fig: S.abc, part: 'C' },
    { id: 'D', fig: S.abd, part: 'D' }, { id: 'ABC', fig: S.abc, part: 'B' }, { id: 'ABD', fig: S.abd, part: 'B' },
  ];
  beat('mark-angles', {
    learn: 'The second fact: $\\overline{AB}$ bisects ∠CAD. Tap inside the two angles it makes equal, then the › arrow.',
    teach: 'Tap two angles inside the corners, then ›',
    ask: 'Which two angles does "AB bisects ∠CAD" make equal?',
    answer: '∠CAB and ∠DAB, the two halves of ∠CAD on either side of AB.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.cad, 0.4);
    S.cad = null;
    const w = (S.pick = makePick(ctx, ANGLE_ITEMS(), { need: 2 }));
    const g = await ctx.ask(w, { default: ['CAB', 'DAB'] });
    ctx.tint([...angT('CAB', K.teal), ...angT('DAB', K.teal)]); // their teal arcs draw with this reveal
    ctx.say(sameSet(g, ['CAB', 'DAB'])
      ? 'Yes: a bisector cuts ∠CAD into two equal halves, ∠CAB and ∠DAB. They get matching teal arcs.'
      : 'A bisector cuts the angle it bisects, ∠CAD at A, into two equal halves. Those halves, ∠CAB and ∠DAB, are the equal ones.', '∠CAB and ∠DAB are equal');
    await ctx.play(w.reveal(['CAB', 'DAB']));
    // the two halves draw one after the other, with a gap at AB, so they read as two equal angles and not the whole of ∠CAD
    S.halves = halfArcs(ctx);
    await ctx.play(LaggedStart(S.halves.map((a) => a.show()), { lagRatio: 0.8 }));
  });

  beat('two-not-enough', {
    learn: 'Two pairs are marked. Both postulates need three pairs, so two are not enough: we need one more.',
    teach: 'Count the marked pairs',
    ask: 'How many pairs of equal parts are marked, and how many do S.A.S. and A.S.A. need?',
    answer: 'Two pairs (a pair of sides and a pair of angles); each postulate needs three.',
  }, async (ctx) => {
    ctx.say();
    S.pick.clear(); S.pick = null;
    const m = S.p1.mobs;
    await ctx.play(Write(m[4], { runTime: 0.7 }));
    await ctx.play(Write(m[5], { runTime: 0.8 }));
    await ctx.play(Indicate(m[4], { scale: 1.15 }));
  });

  const SAY_THIRD = {
    AB: 'Yes: $\\overline{AB}$ is a side of both triangles, and ${AB = AB}$. No given is needed for that.',
    BC: 'BC and BD look equal, but nothing given says so. $\\overline{AB}$ is safe: it\'s in both triangles, and ${AB = AB}$.',
    C: '∠C and ∠D look equal, but nothing given says so. $\\overline{AB}$ is safe: it\'s in both triangles, and ${AB = AB}$.',
    ABC: '∠ABC and ∠ABD look equal, but nothing given says so. $\\overline{AB}$ is safe: it\'s in both triangles, and ${AB = AB}$.',
  };
  beat('third-guess', {
    learn: 'Which unmarked part of △ABC do we already know equals a part of △ABD? Tap one side or angle of △ABC, then ›.',
    teach: 'Tap an unmarked part of △ABC, then ›',
    ask: 'Which unmarked part of △ABC do we already know equals a part of △ABD, with no given about it?',
    answer: 'Side AB: it belongs to both triangles, so AB = AB, with no given needed.',
  }, async (ctx) => {
    ctx.say();
    const items = [{ id: 'AB', fig: S.abc, part: 'AB' }, { id: 'BC', fig: S.abc, part: 'BC' }, { id: 'C', fig: S.abc, part: 'C' }, { id: 'ABC', fig: S.abc, part: 'B' }];
    const w = (S.pick = makePick(ctx, items));
    const g = await ctx.ask(w, { default: 'AB' });
    ctx.say(SAY_THIRD[g], 'The shared side: AB = AB');
    await ctx.play(w.reveal('AB'));
    await ctx.play(S.abc.glow('AB')); // a tail after the reveal
  });

  beat('reflexive', {
    learn: 'AB = AB by the *reflexive property*: anything equals itself. A shared side is a *free pair*: no given needed, but a proof must still say it.',
    teach: 'Watch AB get its marks',
    ask: 'Why is AB = AB, and why write it down?',
    answer: 'By the reflexive property, anything equals itself. A shared side is a free pair: equal with no given needed. A proof may use only what it states, so even this must be written.',
  }, async (ctx) => {
    ctx.tint(sideT('AB', K.pink)); // AB turns pink in this beat
    ctx.say();
    S.pick.clear(); S.pick = null;
    await ctx.play(S.abc.glow('AB'));
    await ctx.play(S.abc.mark('AB', { n: 2, color: K.pink }));
    const m = S.p1.mobs;
    m[4].setContent('\\text{3 pairs marked}');
    await ctx.play(AnimGroup([Write(m[6], { runTime: 0.8 }), Indicate(m[4], { scale: 1.15 })]));
  });

  const SAY_POST1 = {
    sas: 'Yes: ∠CAB lies between AC and AB, the two marked sides of △ABC. Two sides and the included angle: S.A.S.',
    asa: 'A.S.A. needs two pairs of angles; only one pair is marked. And ∠CAB lies between AC and AB: that\'s S.A.S.',
    neither: 'Check where the angle sits: ∠CAB is between AC and AB, the marked sides. It\'s included, so S.A.S. fits.',
  };
  const THREE_OPTS = [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }, { id: 'neither', text: 'Neither' }];
  beat('post-guess', {
    learn: 'Two pairs of sides and one pair of angles. Which postulate fits? Tap S.A.S., A.S.A. or Neither below, then the › arrow.',
    teach: 'Tap S.A.S., A.S.A. or Neither, then ›',
    ask: 'AC = AD, ∡CAB = ∡DAB and AB = AB. Which postulate shows △ABC ≅ △ABD?',
    answer: 'S.A.S.: the equal angles lie between the equal sides (∠CAB between AC and AB, ∠DAB between AD and AB).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, THREE_OPTS));
    await ctx.play(cam(ctx, EX1_SPEC(merge(S.p1.ins, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    ctx.say(SAY_POST1[g], 'S.A.S.: the angles are included');
    await ctx.play(w.reveal('sas'));
    await ctx.play(AnimGroup(S.halves.map((a) => Indicate(a.mobs, { scale: 1.25 })))); // a tail: the included angles
  });

  // ---- the proof tables: right of the figure on a wide stage, on top of a narrow one
  const PROOF1 = () => [
    { id: 'r1', s: tc(K.gold, 'AC = AD'), r: 'Given' },
    { id: 'r2', s: '\\overline{AB}\\text{ bisects }\\angle CAD', r: 'Given' },
    { id: 'r3', s: tc(K.teal, '\\measuredangle CAB = \\measuredangle DAB'), r: 'Definition of angle bisector' },
    { id: 'r4', s: tc(K.pink, 'AB = AB'), r: 'Reflexive property' },
    { id: 'r5', s: '\\triangle ABC \\cong \\triangle ABD', r: 'S.A.S. Postulate' },
  ];
  const ARROW_ROOM = 40;
  // a table, with `room` px kept free on its left for arrows between rows
  function table(ctx, rows, room = 0) {
    const ui = ctx.uiScale, keep = ctx.scene.baseInsets;
    if (ctx.narrow && room) ctx.scene.baseInsets = Object.assign({}, keep, { left: keep.left + room * ui });
    const p = W.proof(ctx.scene, rows, ctx.narrow ? { place: 'top', size: 14 } : { place: 'right', width: Math.round(0.5 * ctx.size.w), size: 16 });
    ctx.scene.baseInsets = keep;
    const ins = p.inset();
    if (!ctx.narrow && room) ins.right += room * ui;
    return { p, ins };
  }

  beat('proof1', {
    learn: 'Written as a proof: each statement comes with its reason, and the last statement is what we had to prove.',
    teach: 'Read the proof row by row',
    ask: 'What is the reason for each row of the proof?',
    answer: 'Given; given; definition of angle bisector; reflexive property; S.A.S. Postulate.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.p1.mobs), { runTime: 0.5 })]));
    S.opts = null;
    const t = (S.t1 = table(ctx, PROOF1(), ARROW_ROOM));
    await ctx.play(cam(ctx, EX1_SPEC(t.ins), { runTime: 1 }));
    const glow = {
      r1: [S.abc.glow('CA'), S.abd.glow('DA')], r2: [S.abc.glow('AB')], r3: S.halves.map((a) => Indicate(a.mobs, { scale: 1.2 })),
      r4: [S.abc.glow('AB')], r5: [Indicate([...S.abc.mobs, ...S.abd.mobs].filter((m) => m.scene), { scale: 1.04 })],
    };
    for (const r of PROOF1()) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
  });

  // a curved arrow in the margin left of the table, from one row to another: it leaves the row going left, bends down
  // `bulge` px out and comes back in level with the target row, so arrows into one row nest like brackets and never cross
  // (endDy px moves the arrowhead up or down, so several arrows into one row land apart)
  function rowArrow(ctx, p, fromId, toId, bulge, endDy = 0) {
    const ui = ctx.uiScale, a = p.rowBox(fromId), b = p.rowBox(toId);
    const yc = (r) => r.y + Math.min(r.h, 20 * ui) / 2;
    const x = a.x - 6 * ui, P0 = [x, yc(a)], P3 = [x, yc(b) + endDy * ui];
    const C1 = [x - bulge * ui, P0[1]], C2 = [x - bulge * ui, P3[1]];
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      pts.push([k0 * P0[0] + k1 * C1[0] + k2 * C2[0] + k3 * P3[0], k0 * P0[1] + k1 * C1[1] + k2 * C2[1] + k3 * P3[1]]);
    }
    const line = new PathMob(pts, { space: 'hud', stroke: K.text, width: 1.8 * ui, z: 31 });
    const d = unit(sub(P3, pts[29])), L = 7 * ui, wing = (deg) => sub(P3, mul(rotV(d, deg), L));
    const head = new PathMob([wing(28), P3, wing(-28)], { space: 'hud', stroke: K.text, width: 1.8 * ui, z: 31 });
    return { mobs: [line, head], anim: Succession([Create(line, { runTime: 0.7 }), Create(head, { runTime: 0.2 })]) };
  }

  beat('proof1-order', {
    learn: 'Each row uses only the given or earlier rows. Row 5 needs rows 1, 3 and 4, and row 3 comes from row 2.',
    teach: 'Watch rows 1, 3 and 4 point to row 5',
    ask: 'Which earlier rows does row 5 use? Where does row 3 come from?',
    answer: 'Row 5 uses rows 1, 3 and 4 (side, angle, side). Row 3 follows from row 2 by the definition of angle bisector.',
  }, async (ctx) => {
    ctx.say();
    const p = S.t1.p;
    const a23 = rowArrow(ctx, p, 'r2', 'r3', 12, -6); // lands above where the arrow out of row 3 leaves
    await ctx.play(AnimGroup([a23.anim, p.flash('r2'), Succession([E.Wait(0.5), p.flash('r3')])]));
    S.arrows = [...a23.mobs];
    // three arrows into row 5, nested like brackets 9 px apart; the outer ones land lower (heads 7 px apart), so none cross
    for (const [id, bulge, dy] of [['r4', 12, -7], ['r3', 24, 0], ['r1', 36, 7]]) {
      const ar = rowArrow(ctx, p, id, 'r5', bulge, dy);
      S.arrows.push(...ar.mobs);
      await ctx.play(AnimGroup([ar.anim, p.flash(id)]));
    }
    await ctx.play(p.flash('r5'));
  });

  // ================================================================== the proof covers every figure: drag C
  // C moves inside a box left of AB; D is always C's mirror image across line AB, so AC = AD and ray AB still bisects ∠CAD
  const DRAG_BOX = [-3.4, -2.1, -0.9, 2.3];
  const DRAG_SPEC = (ins) => ({ x0: -3.4, x1: 3.4, y0: -2.5, y1: 3, lp: 30, rp: 30, tp: 30, bp: 30, ins });
  const mirrorC = (c) => [-c[0], c[1]];
  // the parts the proof never mentioned, read live: each with its partner in △ABD
  const readings = (c) => {
    const A = X1.A, B = X1.B, D = mirrorC(c), f1 = (v) => v.toFixed(1), f0 = (v) => Math.round(v);
    return [
      `BC = ${f1(FIG.dist(B, c))},\\ \\ BD = ${f1(FIG.dist(B, D))}`,
      `\\measuredangle C = ${f0(FIG.angleAt(c, A, B))}^{\\circ},\\ \\ \\measuredangle D = ${f0(FIG.angleAt(D, A, B))}^{\\circ}`,
      `\\measuredangle ABC = ${f0(FIG.angleAt(B, A, c))}^{\\circ},\\ \\ \\measuredangle ABD = ${f0(FIG.angleAt(B, A, D))}^{\\circ}`,
    ];
  };
  beat('proof1-drag', {
    learn: 'The proof measured nothing, so it covers every figure with this given. Drag the white dot at C: D moves to keep the given true.',
    teach: 'Drag the white dot at C around',
    ask: 'Does the proof still hold when C moves? What do the readings show?',
    answer: 'Yes: D moves so that AC = AD and AB still bisects ∠CAD, and every time BC = BD, ∡C = ∡D and ∡ABC = ∡ABD. The proof covers every figure that fits the given, not only the one drawn.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.t1.p.hide(), FadeOut(live(S.arrows), { runTime: 0.5 })]));
    S.t1.p.destroy();
    for (const m of live(S.arrows)) m.scene.remove(m);
    S.t1 = S.arrows = null;
    const start = X1.C.slice();
    const pr = (S.read = panel(ctx, readings(start).map((tex) => ({ tex }))));
    await ctx.play(cam(ctx, DRAG_SPEC(pr.ins), { runTime: 0.8 }));
    await ctx.play(LaggedStart(pr.mobs.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    let far = 0, told = false;
    const w = (S.drag = W.dragPoint(ctx.scene, start, { bounds: DRAG_BOX, label: 'The white dot at C: drag it to reshape the triangles' }));
    w.on((v) => {
      if (!v) return;
      S.abc.setVerts({ C: v.slice() });
      S.abd.setVerts({ D: mirrorC(v) });
      readings(v).forEach((tex, k) => pr.mobs[k].setContent(tex));
      far = Math.max(far, FIG.dist(v, start));
      if (!told && far >= 1.5) {
        told = true;
        try { ctx.say('Wherever C goes, BC = BD, ∡C = ∡D and ∡ABC = ∡ABD: the triangles stay congruent, just as the proof promised.', 'They stay congruent. Continue.'); } catch (e) { /* the beat changed */ }
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    await ctx.explore({ done: () => far >= 1.5, progress: () => Math.min(1, far / 1.5) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the second proof: △GHI and △GFE meet at G
  const X2 = FIG.EX2;
  const EX2_SPEC = (ins) => ({ x0: -4, x1: 4, y0: -3, y1: 3, lp: 30, rp: 30, tp: 30, bp: 30, ins });
  const ex2Lines = () => [
    { tex: GIVEN('\\angle 1\\text{ and }\\angle 2\\text{ are vertical angles;}') },
    { tex: AND('G\\text{ is the midpoint of }\\overline{HF};') },
    { tex: AND('\\measuredangle H = \\measuredangle F.') },
    { tex: PROVE('\\triangle GHI \\cong \\triangle GFE.') },
  ];
  beat('ex2-fig', {
    learn: 'A second figure: $\\overline{HF}$ and $\\overline{IE}$ cross at G, making two triangles, △GHI and △GFE.',
    teach: 'Look at the two triangles meeting at G',
    ask: 'Which two triangles meet at G?',
    answer: '△GHI (on the left) and △GFE (on the right); they share only the point G.',
  }, async (ctx) => {
    await wipe(ctx);
    S.abc = S.abd = S.p1 = S.t1 = S.halves = S.arrows = S.read = S.drag = null;
    ctx.tint([sideT('AC', null), sideT('AD', null), sideT('AB', null), ...angT('CAB', null), ...angT('DAB', null)]); // a new figure: its own colors
    ctx.say();
    S.p2 = panel(ctx, ex2Lines());
    camNow(ctx, EX2_SPEC(S.p2.ins));
    const fillO = { fill: K.text, fillOpacity: 0.1 };
    S.ghi = tri(ctx, { G: X2.G, H: X2.H, I: X2.I }, Object.assign({ labels: { G: '' } }, fillO));
    S.gfe = tri(ctx, { G: X2.G, F: X2.F, E: X2.E }, Object.assign({ labels: { G: '' } }, fillO));
    // G sits where four angles meet: its letter goes in the gap between I and F, clear of ∠1 and ∠2
    S.gLab = atHeading(ctx, 'G', X2.G, bisectorDeg(X2.G, X2.I, X2.F), 22);
    await ctx.play(LaggedStart([S.ghi.show({ runTime: 1.2 }), S.gfe.show({ runTime: 1.2 })], { lagRatio: 0.7 }));
    await ctx.play(Write(S.gLab, { runTime: 0.4 }));
  });

  beat('ex2-angles', {
    learn: 'Four angles meet at G, so the letter G alone can\'t name one. Small numbers do: ∠1 lies in △GHI and ∠2 in △GFE.',
    teach: 'Find ∠1 and ∠2 at G',
    ask: 'Why are the two angles at G named with numbers?',
    answer: 'Four angles share the vertex G, so "∠G" would not say which one; a number written inside an angle names it.',
  }, async (ctx) => {
    ctx.say();
    S.n1 = atHeading(ctx, '1', X2.G, bisectorDeg(X2.G, X2.H, X2.I), ctx.narrow ? 38 : 52, { size: ctx.narrow ? 16 : 18 });
    S.n2 = atHeading(ctx, '2', X2.G, bisectorDeg(X2.G, X2.F, X2.E), ctx.narrow ? 38 : 52, { size: ctx.narrow ? 16 : 18 });
    await ctx.play(Write(S.n1, { runTime: 0.5 }));
    await ctx.play(Indicate(S.ghi.mobs.filter((m) => m.scene), { scale: 1.03 }));
    await ctx.play(Write(S.n2, { runTime: 0.5 }));
    await ctx.play(Indicate(S.gfe.mobs.filter((m) => m.scene), { scale: 1.03 }));
  });

  beat('given2', {
    learn: 'This time the given has three facts. Each will become one equal pair, and the prove asks for △GHI ≅ △GFE.',
    teach: 'Read the given and the prove',
    ask: 'What are we told about the figure, and what must we show?',
    answer: 'Told: ∠1 and ∠2 are vertical angles, G is the midpoint of HF, and ∡H = ∡F. To show: △GHI ≅ △GFE.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.p2.mobs.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  beat('marks2', {
    learn: 'Start with the middle fact: G is the midpoint of $\\overline{HF}$. A midpoint cuts a segment in half, so ${GH = GF}$.',
    teach: 'Watch GH and GF get matching marks',
    ask: 'Which pair of equal sides does the midpoint give?',
    answer: 'GH = GF: the midpoint G cuts HF into two equal halves.',
  }, async (ctx) => {
    ctx.tint([sideT('GH', K.gold), sideT('GF', K.gold)]); // their ticks turn gold here
    ctx.say();
    const m = S.p2.mobs;
    await ctx.play(Indicate(m[1], { scale: 1.08 }));
    await ctx.play(AnimGroup([S.ghi.mark('GH', { n: 1, color: K.gold }), S.gfe.mark('GF', { n: 1, color: K.gold })]));
  });

  beat('mark-hf', {
    learn: 'The third fact needs no work: $\\measuredangle H = \\measuredangle F$ is given as it is, so the angles at H and F get matching arcs.',
    teach: 'Watch ∠H and ∠F get matching arcs',
    ask: 'Which pair of equal parts does the third fact give?',
    answer: '∡H = ∡F, just as it is given; the angles at H and at F get matching arcs.',
  }, async (ctx) => {
    ctx.tint([...angT('H', K.teal), ...angT('F', K.teal)]); // their arcs draw teal here
    ctx.say();
    const m = S.p2.mobs;
    await ctx.play(Indicate(m[2], { scale: 1.08 }));
    S.hf = [arcMark(ctx, () => X2.H, () => X2.G, () => X2.I, 1, K.teal), arcMark(ctx, () => X2.F, () => X2.G, () => X2.E, 1, K.teal)];
    await ctx.play(AnimGroup(S.hf.map((a) => a.show())));
    await ctx.play(AnimGroup(S.hf.map((a) => Indicate(a.mobs, { scale: 1.2 }))));
  });

  beat('vertical', {
    learn: 'Last, the first fact: vertical angles ∠1 and ∠2 are equal (Vertical Angle Theorem). Crossing segments always give this pair free.',
    teach: 'Watch ∠1 and ∠2 get matching marks',
    ask: 'Why is ∡1 = ∡2?',
    answer: '∠1 and ∠2 sit across from each other where HF and IE cross, so they are vertical angles, and the Vertical Angle Theorem says vertical angles are equal. Crossing segments always give this free pair.',
  }, async (ctx) => {
    ctx.tint([...angT('1', K.lav), ...angT('2', K.lav)]); // their arcs draw lavender here
    ctx.say();
    const m = S.p2.mobs;
    await ctx.play(Indicate(m[0], { scale: 1.08 }));
    const vr = { rpx: ctx.narrow ? 17 : 26 }; // on a phone the triangles are small: the arcs stay inside the numbers
    S.v12 = [arcMark(ctx, () => X2.G, () => X2.H, () => X2.I, 2, K.lav, vr), arcMark(ctx, () => X2.G, () => X2.F, () => X2.E, 2, K.lav, vr)];
    await ctx.play(AnimGroup(S.v12.map((a) => a.show())));
  });

  const SAY_POST2 = {
    asa: 'Yes: in △GHI the marked side GH lies between the two marked angles, ∠H and ∠1. Two angles and the included side.',
    sas: 'Only one pair of sides is marked, GH = GF, and it lies between two pairs of equal angles: A.S.A.',
    neither: 'Look where GH sits: between ∠H and ∠1, both marked. The side is included, so A.S.A. works.',
  };
  beat('post-guess2', {
    learn: 'Three pairs are marked. Which postulate fits now? Tap S.A.S., A.S.A. or Neither below, then the › arrow.',
    teach: 'Tap S.A.S., A.S.A. or Neither, then ›',
    ask: 'GH = GF, ∡H = ∡F and ∡1 = ∡2. Which postulate shows △GHI ≅ △GFE?',
    answer: 'A.S.A.: the equal sides GH and GF lie between the pairs of equal angles (∠H and ∠1, ∠F and ∠2).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, THREE_OPTS));
    await ctx.play(cam(ctx, EX2_SPEC(merge(S.p2.ins, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'asa' });
    ctx.say(SAY_POST2[g], 'A.S.A.: the side is included');
    await ctx.play(w.reveal('asa'));
    await ctx.play(AnimGroup([S.ghi.glow('GH'), S.gfe.glow('GF')])); // a tail: the included side
  });

  const ROW6 = (k) => {
    const u = (s, j) => (j === k ? `\\underline{${s}}` : s);
    return `\\triangle ${u('G', 0)}${u('H', 1)}${u('I', 2)} \\cong \\triangle ${u('G', 0)}${u('F', 1)}${u('E', 2)}`;
  };
  const PROOF2 = () => [
    { id: 'r1', s: '\\angle 1\\text{ and }\\angle 2\\text{ are vertical angles}', r: 'Given' },
    { id: 'r2', s: tc(K.lav, '\\measuredangle 1 = \\measuredangle 2'), r: 'Vertical Angle Theorem' },
    { id: 'r3', s: 'G\\text{ is the midpoint of }\\overline{HF}', r: 'Given' },
    { id: 'r4', s: tc(K.gold, 'GH = GF'), r: 'Definition of midpoint' },
    { id: 'r5', s: tc(K.teal, '\\measuredangle H = \\measuredangle F'), r: 'Given' },
    { id: 'r6', s: ROW6(-1), r: 'A.S.A. Postulate' },
  ];
  beat('proof2', {
    learn: 'The proof: each given fact becomes an equal pair, and the A.S.A. Postulate finishes it in row 6.',
    teach: 'Read the proof row by row',
    ask: 'Which rows give the three pairs that row 6 uses?',
    answer: 'Row 2 (∡1 = ∡2, by the Vertical Angle Theorem), row 4 (GH = GF, by the definition of midpoint) and row 5 (∡H = ∡F, given).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.p2.mobs), { runTime: 0.5 })]));
    S.opts = null;
    const t = (S.t2 = table(ctx, PROOF2()));
    await ctx.play(cam(ctx, EX2_SPEC(t.ins), { runTime: 1 }));
    const pulse = (a) => Indicate(a.mobs, { scale: 1.2 });
    const glow = {
      r1: [Indicate(live(S.n1, S.n2), { scale: 1.4 })], r2: S.v12.map(pulse), r3: [S.ghi.glow('GH'), S.gfe.glow('GF')],
      r4: [S.ghi.glow('GH'), S.gfe.glow('GF')], r5: S.hf.map(pulse), r6: [Indicate([...S.ghi.mobs, ...S.gfe.mobs].filter((m) => m.scene), { scale: 1.04 })],
    };
    for (const r of PROOF2()) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
  });

  beat('name-order', {
    learn: 'In row 6 the letters match up: G with G, H with F, I with E. The order says which parts correspond.',
    teach: 'Match the letters in row 6',
    ask: 'In △GHI ≅ △GFE, which vertex corresponds to H? Which side corresponds to HI?',
    answer: 'H ↔ F (both second), so side HI corresponds to FE: the order of the letters pairs the vertices.',
  }, async (ctx) => {
    ctx.say();
    const p = S.t2.p;
    const lab = (v) => (v === 'G' ? S.gLab : (S.ghi.label(v) || S.gfe.label(v)));
    for (const [k, a, b] of [[0, 'G', 'G'], [1, 'H', 'F'], [2, 'I', 'E']]) {
      p.set('r6', 's', ROW6(k), { color: K.text });
      await ctx.play(AnimGroup([p.flash('r6'), Indicate(lab(a), { scale: 1.6 }), Succession([E.Wait(0.3), Indicate(lab(b), { scale: 1.6 })])]));
      await ctx.wait(0.3);
    }
    p.set('r6', 's', ROW6(-1), { color: K.text });
  });

  // ================================================================== your turn: △CHI ≅ △MES with algebra
  const YT_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -3.15, x1: 3.15, y0: -4.6, y1: 4.6, lp: 44, rp: 44, tp: 34, bp: 34, ins } // room for C and M clear of the Back and Continue zones
    : { x0: -7, x1: 7, y0: -1.14, y1: 1.14, lp: 20, rp: 20, tp: 40, bp: 40, ins });
  // a working line rewritten in place of another: the new line takes row k's place
  const rowLike = (ctx, row, tex, color) => new Label(tex, { space: 'hud', at: row.at.slice(), size: row.size, color: color || K.text, z: 30 });
  // the congruence on the first line at the top, then three lines of working under it
  const ytTop = (ctx) => lineH(ctx) * 4;
  const working = (ctx, texs, colors = []) => {
    const plan = rowsPlan(ctx, texs.map((t, k) => ({ tex: t, color: colors[k] })), { stack: true, size: ctx.narrow ? 16 : 19 });
    return rowsMake(ctx, plan, topY(ctx) + lineH(ctx));
  };
  beat('yt-fig', {
    learn: '△CHI ≅ △MES. Side $\\overline{CI}$ is 2x + 3 long, and side $\\overline{MS}$ is 30 − x long.',
    teach: 'Read the two side lengths',
    ask: 'What do we know about the two triangles and the two sides?',
    answer: 'They are congruent, with C ↔ M, H ↔ E, I ↔ S; CI = 2x + 3 and MS = 30 − x.',
  }, async (ctx) => {
    await wipe(ctx);
    S.ghi = S.gfe = S.gLab = S.n1 = S.n2 = S.p2 = S.t2 = S.hf = S.v12 = null;
    // a new figure: the second figure's colors come off; CI and MS are gold like their sides
    ctx.tint([sideT('GH', null), sideT('GF', null), ...angT('H', null), ...angT('F', null), ...angT('1', null), ...angT('2', null), sideT('CI', K.gold), sideT('MS', K.gold)]);
    ctx.say();
    const Y = FIG.YT(ctx.narrow);
    S.top = rowsMake(ctx, rowsPlan(ctx, [{ tex: '\\triangle CHI \\cong \\triangle MES' }], { size: ctx.narrow ? 18 : 22 }), topY(ctx));
    camNow(ctx, YT_SPEC(ctx, topIns(ctx, ytTop(ctx))));
    S.chi = tri(ctx, Y.chi);
    S.mes = tri(ctx, Y.mes);
    await ctx.play(Write(S.top[0], { runTime: 0.8 }));
    await ctx.play(LaggedStart([S.chi.show(), S.mes.show()], { lagRatio: 0.6 }));
    S.ciLab = besideSide(ctx, S.chi, 'IC', '2x + 3', { color: K.gold });
    S.msLab = besideSide(ctx, S.mes, 'MS', '30 - x', { color: K.gold });
    await ctx.play(AnimGroup([S.chi.color('IC', K.gold), Write(S.ciLab, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([S.mes.color('MS', K.gold), Write(S.msLab, { runTime: 0.7 })]));
  });

  const SAY_YT = {
    n21: 'Yes: C ↔ M and I ↔ S, so MS = CI. Then 30 − x = 2x + 3 gives x = 9, and CI = 2·9 + 3 = 21.',
    n9: 'Close: 30 − x = 2x + 3 does give x = 9. But 9 is x, not the length of $\\overline{CI}$; the next steps put it back.',
    n30: '30 appears in 30 − x, but x isn\'t 0. C ↔ M and I ↔ S, so MS = CI: 30 − x = 2x + 3, so x = 9 and CI = 21.',
  };
  beat('your-turn', {
    learn: 'Your turn: how long is $\\overline{CI}$? Tap 9, 21 or 30 below, then the › arrow.',
    teach: 'Tap 9, 21 or 30 below, then the › arrow',
    ask: '△CHI ≅ △MES, CI = 2x + 3 and MS = 30 − x. How long is CI?',
    answer: '21: C ↔ M and I ↔ S, so MS = CI; 30 − x = 2x + 3 gives x = 9, and CI = 2·9 + 3 = 21. (9 is x, not the length.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'n9', text: '9' }, { id: 'n21', text: '21' }, { id: 'n30', text: '30' }], { markWrong: true }));
    await ctx.play(cam(ctx, YT_SPEC(ctx, merge(topIns(ctx, ytTop(ctx)), { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'n21' }));
    ctx.say(SAY_YT[g], 'MS = CI, so x = 9 and CI = 21');
    await ctx.play(w.reveal('n21'));
    // MS = CI (they correspond); then each length flies up from its side into its place. Written this way round, each
    // expression has just one place it can land: in 2x + 3 = 30 − x the 3 of 2x + 3 could as well take the 3 of 30.
    // The rows under it (27 = 3x, x = 9) are written by the next beat, which solves the equation.
    S.work = working(ctx, [`${tc(K.gold, '30 - x')} = ${tc(K.gold, '2x + 3')}`, '27 = 3x', 'x = 9']);
    const pair = new Label(tc(K.gold, 'MS = CI'), { space: 'hud', at: S.work[0].at.slice(), size: S.work[0].size, z: 30 });
    await ctx.play(Write(pair, { runTime: 0.6 }));
    await ctx.play(TransformMatchingTex(pair, S.work[0], { runTime: 1.3, extra: [S.ciLab, S.msLab], key: [['MS', null], ['CI', null]] }));
  });

  beat('your-turn-solve', {
    learn: 'Solve it: add x to both sides and subtract 3 from both. Then ${27 = 3x}$, so ${x = 9}$.',
    teach: 'Move the x\'s to one side and solve for x',
    ask: 'Solve 30 − x = 2x + 3.',
    answer: 'Add x and subtract 3 on both sides: 30 − 3 = 2x + x, so 27 = 3x and x = 9.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, YT_SPEC(ctx, topIns(ctx, ytTop(ctx))), { runTime: 0.8 })]));
    S.opts = null;
    const [r0, r1, r2] = S.work;
    // x and 3 trade sides in place: the −x on the left becomes +x on the right, the +3 on the right becomes −3 on the left
    const moved = rowLike(ctx, r0, '30 - 3 = 2x + x');
    await ctx.play(TransformMatchingTex(r0, moved, { runTime: 1.3, key: [['x', 'x'], ['3', '3']] }));
    S.work = [moved, r1, r2];
    await ctx.play(LaggedStart([r1, r2].map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.8 }));
  });

  // a blue line just outside a side, to show the side's length is now known
  const sideGlow = (ctx, fig, key) => {
    const part = fig.part(key);
    const m = new PathMob([[0, 0], [0, 0]], { stroke: K.truth, width: 4 * ctx.uiScale, z: 16, cap: 'round' });
    m.addUpdater(() => { const [a, b] = part.ends(), sh = mul(part.out(), 7 * ctx.uiScale / ctx.scene.cam.s); m.pts = [add(a, sh), add(b, sh)]; });
    return m;
  };
  beat('your-turn-why', {
    learn: 'Check it: CI = 2·9 + 3 = 21 and MS = 30 − 9 = 21. Corresponding sides agree, as they must.',
    teach: 'Substitute x = 9 into both lengths',
    ask: 'Put x = 9 back into both lengths. What do you get, and why must they agree?',
    answer: 'CI = 2·9 + 3 = 21 and MS = 30 − 9 = 21. CI and MS are corresponding sides of congruent triangles, so they must be equal.',
  }, async (ctx) => {
    if (S.ytPick === 'n9') ctx.say('Put x = 9 back: CI = 2·9 + 3 = 21, and MS = 30 − 9 = 21. They agree, as they must.', 'Substitute x = 9 into both lengths');
    else ctx.say();
    // on side CI, x gives way and the 9 comes down from the working line that found it (x = 9); then both lengths are worked
    // out (the "= 21" is not in the working line, so it is added after the morph, not flown in)
    const ci = besideSide(ctx, S.chi, 'IC', '2 \\cdot 9 + 3', { color: K.gold });
    await ctx.play(TransformMatchingTex(S.ciLab, ci, { runTime: 1.3, extra: [S.work[2]] }));
    S.ciLab = ci;
    ci.setContent('2 \\cdot 9 + 3 = 21');
    S.msLab.setContent('30 - 9 = 21');
    await ctx.play(AnimGroup([Indicate(ci, { scale: 1.3 }), Indicate(S.msLab, { scale: 1.3 })]));
    S.glows = [sideGlow(ctx, S.chi, 'IC'), sideGlow(ctx, S.mes, 'MS')];
    await ctx.play(LaggedStart(S.glows.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
  });

  beat('angles-too', {
    learn: 'Angles work the same way. ∡H = (36 − 5y)° and ∡E = (3y + 148)°, and H ↔ E, so 36 − 5y = 3y + 148.',
    teach: 'Set the two matching angles equal',
    ask: 'Why may we write 36 − 5y = 3y + 148?',
    answer: 'H ↔ E in △CHI ≅ △MES (both second letters), so ∡H = ∡E: corresponding angles of congruent triangles are equal.',
  }, async (ctx) => {
    ctx.tint([...angT('H', K.teal), ...angT('E', K.teal)]); // the angles' arcs draw teal here
    ctx.say();
    await fadeAway(ctx, [S.work, S.glows], 0.5);
    S.work = S.glows = null;
    S.ciLab.setContent('2x + 3'); S.msLab.setContent('30 - x');
    S.hE = [arcMark(ctx, () => S.chi.p('H'), () => S.chi.p('C'), () => S.chi.p('I'), 1, K.teal), arcMark(ctx, () => S.mes.p('E'), () => S.mes.p('M'), () => S.mes.p('S'), 1, K.teal)];
    await ctx.play(AnimGroup(S.hE.map((a) => a.show())));
    S.work = working(ctx, [tc(K.teal, '\\measuredangle H = (36 - 5y)^{\\circ}'), tc(K.teal, '\\measuredangle E = (3y + 148)^{\\circ}'), '36 - 5y = 3y + 148']);
    await ctx.play(Write(S.work[0], { runTime: 0.7 }));
    await ctx.play(Write(S.work[1], { runTime: 0.7 }));
    // H ↔ E gives ∡H = ∡E; then each measure flies down from its line into its place
    const pair = new Label(tc(K.teal, '\\measuredangle H = \\measuredangle E'), { space: 'hud', at: S.work[2].at.slice(), size: S.work[2].size, z: 30 });
    await ctx.play(AnimGroup([Indicate(S.top[0], { scale: 1.1 }), Write(pair, { runTime: 0.7 })]));
    // ∡E's line goes first: its 3y + 148 has only one place to land (3y right of the equals sign), so ∡H's 36 − 5y then fills
    // the left side, its y included (listed the other way round, that y would take the nearer y of 3y)
    await ctx.play(TransformMatchingTex(pair, S.work[2], { runTime: 1.4, extra: [S.work[1], S.work[0]], key: [['\\measuredangle H', null], ['\\measuredangle E', null]] }));
  });

  beat('angles-solve', {
    learn: 'Solve it: add 5y to both sides and subtract 148 from both. The y\'s gather on one side: ${-112 = 8y}$, so ${y = -14}$.',
    teach: 'Move the y\'s to one side and solve for y',
    ask: 'Solve 36 − 5y = 3y + 148.',
    answer: 'Add 5y and subtract 148 on both sides: 36 − 148 = 3y + 5y, so −112 = 8y and y = −14.',
  }, async (ctx) => {
    ctx.say();
    const [r0, r1, r2] = S.work;
    await fadeAway(ctx, [r0, r1], 0.5);
    // the line moves up to the first row while 5y and 148 trade sides
    const moved = rowLike(ctx, r0, '36 - 148 = 3y + 5y');
    await ctx.play(TransformMatchingTex(r2, moved, { runTime: 1.4, key: [['5y', '5y']] }));
    const next = [rowLike(ctx, r1, '-112 = 8y'), rowLike(ctx, r2, 'y = -14')];
    S.work = [moved, ...next];
    await ctx.play(LaggedStart(next.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.8 }));
  });

  beat('angles-check', {
    learn: 'A negative y is fine: y is not an angle. Put ${y = -14}$ back, and both angles come out 106°, as they must.',
    teach: 'Put y = −14 back into both angles',
    ask: 'Is a negative answer a problem? What are ∡H and ∡E?',
    answer: 'No: y is only a number in the expressions; the angles themselves are ∡H = 36 − 5(−14) = 36 + 70 = 106° and ∡E = 3(−14) + 148 = −42 + 148 = 106°.',
  }, async (ctx) => {
    ctx.say();
    const [r0, r1, r2] = S.work;
    // y = −14 moves up to the first row; ∡H's measure takes the row under it, and −14 flies down into the place of its y
    const hBefore = rowLike(ctx, r1, tc(K.teal, '\\measuredangle H = 36 - 5y'));
    const checks = [rowLike(ctx, r1, tc(K.teal, '\\measuredangle H = 36 - 5(-14) = 106^{\\circ}')), rowLike(ctx, r2, tc(K.teal, '\\measuredangle E = 3(-14) + 148 = 106^{\\circ}'))];
    await fadeAway(ctx, [r0, r1], 0.5);
    await ctx.play(E.Transform(r2, { at: r0.at.slice() }, { runTime: 0.6 }));
    S.work = [r2, ...checks];
    await ctx.play(Write(hBefore, { runTime: 0.6 }));
    await ctx.play(TransformMatchingTex(hBefore, checks[0], { runTime: 1.3, extra: [r2], key: [['y', null]] }));
    await ctx.play(Write(checks[1], { runTime: 0.8 }));
    await ctx.play(AnimGroup(S.hE.map((a) => Indicate(a.mobs, { scale: 1.3 }))));
  });

  // ================================================================== the French name and the six names
  function frenchLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const size = n ? 22 : 30, cx = centerX(ctx), top = i.top + 10 * ui;
    const row = n
      ? FIG.NAMES.map((nm, k) => [cx + (k % 2 ? 1 : -1) * stageW(ctx) / 4, top + 16 * ui + Math.floor(k / 2) * 40 * ui])
      : FIG.NAMES.map((nm, k) => [cx + (k - 1.5) * Math.min(stageW(ctx) / 4, 190 * ui), top + 20 * ui]);
    const slotY = (n ? top + 120 * ui : top + 96 * ui) + 10 * ui;
    return { size, row, slot: [cx, slotY], clue: [slotY + 44 * ui, slotY + 70 * ui] };
  }
  const SAY_FR = {
    cac: 'Yes: côté, angle, côté. C.A.C. is side-angle-side, and A.C.A. is their A.S.A.',
    aca: 'A.C.A. puts the side, côté, in the middle: angle-side-angle, their A.S.A. Side-angle-side is C.A.C.',
  };
  beat('french', {
    learn: 'Back to the names: in French, *côté* means side and *angle* means angle. How would they write S.A.S.? Tap C.A.C. or A.C.A., then ›.',
    teach: 'Tap C.A.C. or A.C.A., then the › arrow',
    ask: 'In French, côté means side and angle means angle. What is the French name for S.A.S.?',
    answer: 'C.A.C.: côté-angle-côté is side-angle-side. A.C.A. would be angle-side-angle, the French A.S.A.',
  }, async (ctx) => {
    await wipe(ctx);
    S.chi = S.mes = S.top = S.ciLab = S.msLab = S.work = S.hE = null;
    ctx.tint([sideT('CI', null), sideT('MS', null), ...angT('H', null), ...angT('E', null), ['côté', K.gold, 'text']]); // côté is gold like its clue
    ctx.say();
    const L = (S.fr = frenchLayout(ctx));
    S.abbrs = FIG.NAMES.map((nm, k) => abbr(ctx, nm.letters, L.row[k], L.size, SAS_COLORS));
    await ctx.play(LaggedStart(S.abbrs.map((a) => Write(a.mobs, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.slot = abbr(ctx, ['?', '?', '?'], L.slot, L.size + 6, { end: K.muted, mid: K.muted, dot: K.muted });
    S.clues = [
      new Label(`${tc(K.gold, '\\text{côté}')} = \\text{side}`, { space: 'hud', at: [L.slot[0], L.clue[0]], size: ctx.narrow ? 16 : 18, z: 30 }),
      new Label(`${tc(K.teal, '\\text{angle}')} = \\text{angle}`, { space: 'hud', at: [L.slot[0], L.clue[1]], size: ctx.narrow ? 16 : 18, z: 30 }),
    ];
    await ctx.play(Write(S.slot.mobs, { runTime: 0.6 }));
    await ctx.play(LaggedStart(S.clues.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.6 }));
    const w = (S.opts = options(ctx, [{ id: 'cac', text: 'C.A.C.' }, { id: 'aca', text: 'A.C.A.' }]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'cac' });
    ctx.say(SAY_FR[g], 'C.A.C.: côté, angle, côté');
    await ctx.play(w.reveal('cac'));
    const fill = abbr(ctx, FIG.FRENCH.right, L.slot, L.size + 6, SAS_COLORS);
    await ctx.play(FadeOut(S.slot.mobs, { runTime: 0.4 }));
    S.slot = fill;
    await ctx.play(Write(fill.mobs, { runTime: 0.7 }));
  });

  const SIX = () => [{ letters: ['S', 'A', 'S'], lang: 'English' }, ...FIG.NAMES.map((nm) => ({ letters: nm.letters, lang: nm.lang })), { letters: FIG.FRENCH.right, lang: 'French' }];
  beat('resolve', {
    learn: 'Six spellings, one postulate: every one of these names means two sides and the angle between them.',
    teach: 'Read the row of names',
    ask: 'What do all six names have in common?',
    answer: 'Each is side-angle-side: two sides and the included angle, the S.A.S. Postulate, in six languages.',
  }, async (ctx) => {
    await wipe(ctx);
    S.abbrs = S.slot = S.clues = S.opts = S.fr = null;
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets, cx = centerX(ctx);
    const six = SIX(), size = n ? 22 : 26, tagSize = n ? 13 : 14;
    const midY = (i.top + ctx.size.h - i.bottom) / 2;
    const ab = [], tags = [], eqs = [];
    if (n) {
      const rowH = 42 * ui, y0 = midY - 2.5 * rowH;
      six.forEach((s, k) => {
        const y = y0 + k * rowH;
        ab.push(abbr(ctx, s.letters, [cx - 10 * ui, y], size, SAS_COLORS));
        tags.push(T(s.lang, [cx + 62 * ui, y], { size: tagSize, color: K.muted, align: 'left' }));
        if (k) eqs.push(T('=', [cx - 70 * ui, y], { size, color: K.muted }));
      });
    } else {
      const colW = Math.min(stageW(ctx) / 6, 150 * ui);
      six.forEach((s, k) => {
        const x = cx + (k - 2.5) * colW;
        ab.push(abbr(ctx, s.letters, [x, midY - 10 * ui], size, SAS_COLORS));
        tags.push(T(s.lang, [x, midY + 26 * ui], { size: tagSize, color: K.muted }));
        if (k) eqs.push(T('=', [x - colW / 2, midY - 10 * ui], { size, color: K.muted }));
      });
    }
    S.six = [...ab.flatMap((a) => a.mobs), ...tags, ...eqs];
    await ctx.play(LaggedStart(ab.map((a, k) => AnimGroup([Write(a.mobs, { runTime: 0.6 }), FadeIn(tags[k], { runTime: 0.5 }), ...(k ? [FadeIn(eqs[k - 1], { runTime: 0.4 })] : [])])), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup(ab.map((a) => Indicate(a.letters[1], { scale: 1.3 }))));
  });

  const KEEP = [
    'S.A.S.: two sides and the included angle. A.S.A.: two angles and the included side.',
    'Start a proof by marking the given on the figure.',
    'Look for free pairs: a shared side (by the reflexive property) and vertical angles.',
    'Find three pairs, name the postulate they fit, and write the letters in matching order.',
  ];
  beat('takeaway', {
    learn: 'What to keep: mark what\'s given, look for free pairs like shared sides and vertical angles, then name the postulate the three pairs fit.',
    teach: 'What to keep from this lesson',
    ask: 'What are the steps for proving two triangles congruent?',
    answer: 'Mark the given; add free pairs (a shared side by the reflexive property, vertical angles); find three pairs; name S.A.S. or A.S.A. by where the angle or side sits; write the congruence with the letters in corresponding order.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.six = null;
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

  // ================================================================== teaser: the canyon
  // the height of the near rim at x (world units), so each horse's hooves stand on the rim
  const rimY = (rim, x) => {
    for (let k = 1; k < rim.length; k++) {
      const [p, q] = [rim[k - 1], rim[k]];
      if (x <= q[0]) return p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, (x - p[0]) / (q[0] - p[0])));
    }
    return rim[rim.length - 1][1];
  };
  // a cowboy on a horse, facing right, standing on the rim at p (world units), drawn in horse units (the hooves at y = 0):
  // the horse's body, neck and head, an ear, a tail and four legs down to the rim; the cowboy's body, leg, arm, head and hat
  function rider(ctx, p, rim, s) {
    const w = 1.8 * ctx.uiScale;
    p = [p[0], (rimY(rim, p[0] - 0.55 * s) + rimY(rim, p[0] + 0.5 * s)) / 2]; // the body level over where the hooves meet the rim
    const at = (x, y) => [p[0] + x * s, p[1] + y * s];
    const o = { stroke: K.text, width: w, z: 12, join: 'round', cap: 'round' };
    const path = (pts, extra) => new PathMob(pts.map(([x, y]) => at(x, y)), Object.assign({}, o, extra));
    const leg = (x) => new PathMob([at(x, 0.97), [p[0] + x * s, rimY(rim, p[0] + x * s)]], o);
    const headR = 0.18;
    return [
      path([[-0.7, 0.95], [-0.95, 1.05], [-1.0, 1.25], [-0.8, 1.5], [0.5, 1.5], [0.75, 1.35], [0.8, 1.05], [0.55, 0.95]], { closed: true }), // the body
      path([[0.5, 1.5], [0.85, 2.1], [1.0, 2.25], [1.45, 1.95], [1.4, 1.8], [0.95, 1.85], [0.75, 1.35]]), // the neck and head
      path([[0.92, 2.2], [0.95, 2.42], [1.04, 2.24]]),                     // an ear
      path([[-0.95, 1.35], [-1.25, 1.05], [-1.3, 0.62]]),                  // the tail
      leg(-0.65), leg(-0.45), leg(0.4), leg(0.6),                          // legs, down to the rim
      path([[-0.1, 1.5], [-0.1, 2.5 - headR]]),                            // the cowboy's body
      path([[-0.1, 1.55], [0.12, 1.25], [0.06, 1.0]]),                     // his leg, over the horse's side
      path([[-0.1, 2.1], [0.3, 1.9], [0.6, 1.95]]),                        // his arm, on the reins
      new E.Dot(at(-0.1, 2.5), { r: Math.max(2.5, headR * s * ctx.scene.cam.s / ctx.uiScale), style: { fill: K.text, stroke: 'none' }, z: 12 }),
      path([[-0.48, 2.5 + headR], [0.28, 2.5 + headR]]),                   // the hat's brim
      path([[-0.28, 2.5 + headR], [-0.24, 2.8], [0.04, 2.8], [0.08, 2.5 + headR]], { closed: true, fill: K.text }), // its crown
    ];
  }
  const TEASE = {
    learn: 'Next: two cowboys want the distance across a canyon to a drive-in movie screen, without crossing. Congruent triangles can tell them.',
    teach: 'Next: Proving Corresponding Parts Equal',
    ask: 'How could you find the distance across a canyon without crossing it?',
    answer: 'By building, on your own side, a triangle congruent to one that reaches across; the next lesson shows how.',
  };
  beat('teaser', TEASE, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    // a phone's direction line holds about 16 characters: the next lesson's name goes on the stage instead
    ctx.say(TEASE.learn, ctx.narrow ? 'Next: two cowboys and a canyon' : TEASE.teach);
    const ui = ctx.uiScale, n = ctx.narrow, C = n ? Object.assign({}, FIG.CANYON, FIG.CANYON.narrow) : FIG.CANYON;
    const name = 'Next: Proving Corresponding Parts Equal', size = n ? 17 : 20, width = Math.min(stageW(ctx), 640 * ui);
    // a laptop in teaching mode already shows the name as its direction: no second copy on the stage
    const titled = n || ui === 1;
    const th = titled ? W.measure(name, { size: size * ui, width }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th / 2], { size, width }) : null;
    // a tall narrow stage: a narrower scene (rims, riders and screen closer in) with deeper walls, so the picture fills the stage
    camNow(ctx, n ? { x0: -C.halfW, x1: C.halfW, y0: C.deepY, y1: 2.6, lp: 8, rp: 8, tp: 16, bp: 8, ins: topIns(ctx, th + 8 * ui) }
      : { x0: -7, x1: 7, y0: -4.2, y1: 2.6, lp: 10, rp: 10, tp: 16, bp: 10, ins: topIns(ctx, th + 8 * ui) });
    if (S.next) await ctx.play(Write(S.next, { runTime: 1 }));
    const o = { stroke: K.text, width: sw(ctx) * ui, z: 10, join: 'round', cap: 'round' };
    const nearDrop = n ? [...C.nearDrop, ...C.nearDeep] : C.nearDrop, farDrop = n ? [...C.farDrop, ...C.farDeep] : C.farDrop;
    const rims = [new PathMob(C.near, o), new PathMob(nearDrop, o), new PathMob(C.far, o), new PathMob(farDrop, o)];
    const sc = C.screen, base = [sc.x - sc.w / 2, sc.y + sc.post];
    const screen = [
      new PathMob([base, [base[0] + sc.w, base[1]], [base[0] + sc.w, base[1] + sc.h], [base[0], base[1] + sc.h]], Object.assign({ closed: true }, o)),
      Line([base[0] + 0.4, sc.y], [base[0] + 0.4, base[1]], o), Line([base[0] + sc.w - 0.4, sc.y], [base[0] + sc.w - 0.4, base[1]], o),
    ];
    const riders = C.riders.flatMap((p) => rider(ctx, p, C.near, C.s));
    S.canyon = [...rims, ...screen, ...riders];
    await ctx.play(LaggedStart(rims.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([LaggedStart(screen.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }), LaggedStart(riders.map((m) => (m instanceof E.Dot ? FadeIn(m, { runTime: 0.3 }) : Create(m, { runTime: 0.4 }))), { lagRatio: 0.12 })]));
  });

  root.LESSON = { title: 'Proving Triangles Congruent', beats };
})(window);
