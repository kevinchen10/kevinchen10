// "Arguments with Two Premises": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: quantity a (the first term of a chain) is teal, b (the middle term) gold, c (the last term) pink, in every sentence,
// every circle and every map outline: in the Tiger-Lily's argument a is "the bed is too soft", b "the flowers are asleep",
// c "they don't talk"; in the map argument a is Whangamata, b Auckland, c New Zealand.
// Each beat clears the stage itself (or keeps what it says it keeps), so replaying the beats up to any step rebuilds the same picture.
(function (root) {
  const { Text, Dot, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Shift } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const fs = (ctx) => (ctx.narrow ? 15 : 18); // body text, in px before teaching mode scales it
  const hudText = (ctx, s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: fs(ctx), color: K.text, z: 30 }, o));
  // the free part of the stage in px, between the side zones and the caption and top bands
  function area(ctx) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    return { x0: i.left + 8, x1: w - i.right - 8, y0: i.top + 6, y1: h - i.bottom - 6, cx: (i.left + w - i.right) / 2, w: w - i.left - i.right - 16 };
  }
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.6, ...alongside) {
    const list = ctx.scene.mobs.slice();
    if (list.length || alongside.length) await ctx.play(FadeOut(list, { runTime }), ...alongside);
  }
  const live = (list) => list.flat(Infinity).filter(Boolean);
  const hide = (list) => { for (const m of live(list)) m.style.opacity = 0; };
  // run an animation to its end at once
  function settle(ctx, anim) { anim.begin(ctx.scene); anim.finish(); ctx.scene.render(); }
  // LG.ifThen forgets the position of a word it drops while that word is still fading out, which crashes the next frame in a live run:
  // pin the words that are about to go where they stand
  const pin = (it, words) => { for (const m of it.mobs) if (m.scene && words.includes(String(m.content))) { const p = m.at(); m.at = () => p; } };
  // a stack of centered text rows. from 'top' starts at y; from 'bottom' ends at y (px). Returns the mobs, the top and bottom edge.
  function stack(ctx, rows, y, from = 'top', gap = 8) {
    const ui = ctx.uiScale, A = area(ctx);
    const hs = rows.map((r) => W.measure(r.s, { size: r.size * ui, width: r.width }).h);
    const total = hs.reduce((a, b) => a + b, 0) + gap * ui * (rows.length - 1);
    let t = from === 'top' ? y : y - total;
    const mobs = rows.map((r, k) => {
      const m = Text(r.s, { space: 'hud', at: [A.cx, t + hs[k] / 2], size: r.size, width: r.width, color: r.color || K.text, z: 30 });
      t += hs[k] + gap * ui;
      return m;
    });
    return { mobs, top: from === 'top' ? y : y - total, bottom: from === 'top' ? y + total : y, h: total };
  }
  const arrow = (from, to, o = {}) => {
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]), h = (o.head || 8) * (o.ui || 1);
    const w = (o.color || K.text);
    return [new PathMob([from, to], { space: 'hud', stroke: w, width: 2.5, z: 31 }),
      new PathMob([[to[0] - h * Math.cos(ang - 0.5), to[1] - h * Math.sin(ang - 0.5)], to, [to[0] - h * Math.cos(ang + 0.5), to[1] - h * Math.sin(ang + 0.5)]], { space: 'hud', stroke: w, width: 2.5, z: 31 })];
  };
  // A colored sentence of wrapped words, placed with its top edge at at[1] (centered on at[0], or from at[0] when align is 'left').
  // parts: [[text, color], ...]; a part that starts without a space is glued to the word before it ("duck" + ", then").
  function rich(ctx, parts, at, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? fs(ctx), px = size * ui, width = o.width ?? area(ctx).w, align = o.align || 'center';
    const space = px * 0.3, lh = px * 1.5;
    const units = [];
    let cur = null;
    for (const [txt, color] of parts) {
      for (const piece of txt.match(/\s+|\S+/g) || []) {
        if (/^\s+$/.test(piece)) { cur = null; continue; }
        const tok = { text: piece, color, w: W.measure(piece, { size: px }).w };
        if (cur) cur.push(tok); else { cur = [tok]; units.push(cur); }
      }
    }
    const lines = [];
    let line = null;
    for (const u of units) {
      const uw = u.reduce((a, t) => a + t.w, 0);
      if (!line || line.w + space + uw > width) { line = { units: [], w: 0 }; lines.push(line); }
      line.w += (line.units.length ? space : 0) + uw;
      line.units.push(u);
    }
    const mobs = [], words = [], tokens = [];
    lines.forEach((ln, i) => {
      let x = align === 'left' ? at[0] : at[0] - ln.w / 2;
      const yc = at[1] + i * lh + lh / 2;
      ln.units.forEach((u, k) => {
        if (k) x += space;
        for (const t of u) {
          const m = Text(t.text, { space: 'hud', at: [x + t.w / 2, yc], size, color: t.color, z: 30 });
          mobs.push(m); tokens.push({ mob: m, x: x + t.w / 2, y: yc, color: t.color });
          x += t.w;
        }
      });
    });
    const it = { mobs, h: lines.length * lh, lines: lines.length, tokens };
    it.show = () => LaggedStart(mobs.map((m) => Write(m, { runTime: 0.45 })), { lagRatio: Math.min(0.3, 1.6 / Math.max(1, mobs.length)) });
    it.dim = (a) => { for (const m of mobs) m.style.opacity = a; };
    return it;
  }
  const W_ = K.text;
  // the parts of "If a, then b." and of a sentence with a middle phrase
  const ifThen = (a, b, ca, cb) => [['If ', W_], [a, ca], [', then ', W_], [b, cb], ['.', W_]];
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const hgt = (it) => it.h;
  // LG.ifThen, used only where a sentence rearranges itself (the letters a and b)
  const sentence = (ctx, spec, at, o = {}) => LG.ifThen(ctx.scene, Object.assign({ form: o.form || 'if-then' }, spec), { at, space: 'hud', size: o.size ?? fs(ctx), width: o.width ?? Math.min(area(ctx).w, 760 * ctx.uiScale), align: o.align });
  const ihgt = (it) => it.bounds().h;
  // one Euler diagram in the world, its labels at the angles that keep them on the stage
  function euler(ctx, circles, layout, center, R) {
    return LG.euler(ctx.scene, { circles, layout, center, R, labelSize: ctx.narrow ? 14 : 16 });
  }


  // ---------------------------------------------------------------- the words of the lesson
  const SOFT = 'the bed is too soft', ASL = 'the flowers are asleep', QUIET = 'they don’t talk';
  // "If x, y." with no "then", in the colors of its two phrases
  const ifs = (x, y, cx, cy) => [['If ', W_], [x, cx], [', ', W_], [y, cy], ['.', W_]];
  const L1 = ifs(SOFT, ASL, K.a, K.b);
  const L2 = ifs(ASL, QUIET, K.b, K.c);
  const L3 = [['So: if ', W_], [SOFT, K.a], [', ', W_], ['the flowers don’t talk', K.c], ['.', W_]];
  const M1 = ifs('you live in Whangamata', 'you live in Auckland', K.a, K.b);
  const M2 = ifs('you live in Auckland', 'you live in New Zealand', K.b, K.c);
  const M3 = [['So: if ', W_], ['you live in Whangamata', K.a], [', ', W_], ['you live in New Zealand', K.c], ['.', W_]];
  // the letters, colored by what they stand for
  const lt = (x) => [x, { a: K.a, b: K.b, c: K.c }[x]];
  const ARR = [' → ', W_];
  const chain = (...xs) => xs.flatMap((x, k) => (k ? [ARR, lt(x)] : [lt(x)]));
  const pair = (p, q) => [...chain(...p), [', ', W_], ...chain(...q)];

  // stacked rows of colored text, centered in a column. o: cx, width, size, gap | gaps[], center (vertically in the free area) | top, extra (room kept below)
  function layoutRows(ctx, list, o = {}) {
    const A = area(ctx), ui = ctx.uiScale;
    const cx = o.cx ?? A.cx, width = o.width ?? A.w;
    const gapAt = (k) => (o.gaps ? o.gaps[k] : o.gap ?? 16) * ui;
    const mk = (it, y) => rich(ctx, it.parts, [cx, y], { size: it.size ?? o.size, width: it.width ?? width });
    const hs = list.map((it) => hgt(mk(it, 0)));
    let total = hs.reduce((a, b) => a + b, 0) + (o.extra || 0);
    for (let k = 0; k < list.length - 1; k++) total += gapAt(k);
    const top = o.top ?? (o.center ? A.y0 + Math.max(0, (A.y1 - A.y0 - total) / 2) : A.y0 + 4);
    let y = top;
    const out = list.map((it, k) => { const r = mk(it, y); r.y = y; r.hh = hs[k]; y += hs[k] + (k < list.length - 1 ? gapAt(k) : 0); return r; });
    out.top = top; out.bottom = top + total; out.cx = cx; out.width = width;
    return out;
  }
  const hline = (ctx, x0, x1, y, o = {}) => new PathMob([[x0, y], [x1, y]], { space: 'hud', stroke: o.stroke || K.muted, width: o.width || 1.6, dash: o.dash || null, z: 31 });
  const goldOf = (r) => r.tokens.filter((t) => t.color === K.b).map((t) => t.mob);
  const inked = (...lists) => live(lists);
  const ringAt = (ctx, t, r = 8) => FG.ring([t.x, t.y], r * ctx.uiScale, { space: 'hud', stroke: K.muted, width: 2, z: 32 });

  // ---------------------------------------------------------------- the garden
  const GARDEN = [-0.3, -0.5, 14.3, 6.8];
  function garden() {
    const g = {};
    g.ground = [FG.line([0.2, 0], [14.0, 0], { stroke: K.muted, width: 1.6 })];
    g.girl = art(FG.ART.kneel, { at: [1.8, 1.7], h: 3.4 });
    const xs = [4.3, 6.5, 8.7, 10.9, 13.1];
    g.flowers = xs.map((x, i) => (i === 2 ? art(FG.ART.lily, { at: [x, 2.8], h: 5.6, w: 3.4 }) : art(FG.ART.flower, { at: [x, 2.1], h: 4.2 })));
    g.girlTip = [1.4, 3.1];
    g.lilyTip = [8.7, 5.8];
    g.all = () => live([g.ground, g.girl, g.flowers]);
    return g;
  }

  // 2 ------------------------------------------------------------------
  beat('garden', {
    learn: 'In a looking-glass garden, Alice asks why the flowers can talk. Feel the ground, says the Tiger-Lily. Other gardens’ beds are too soft.',
    teach: 'Alice and the talking flowers.',
    ask: 'What is the Tiger-Lily’s explanation?',
    answer: 'Soft beds keep flowers asleep, and sleeping flowers don’t talk; this bed is hard.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const g = (S.g = garden());
    const size = n ? 15 : 17, bw = Math.min(A.w, (n ? 340 : 600) * ui), pad = 11 * ui;
    const talk = [
      { who: 'girl', s: 'How can you all talk? Flowers never talk in other gardens.' },
      { who: 'lily', s: 'Feel the ground.' },
      { who: 'girl', s: 'It’s very hard. So?' },
      { who: 'lily', s: 'Most gardens make the beds too soft. The flowers there are always asleep.' },
    ];
    const hs = talk.map((l) => W.measure(l.s, { size: size * ui, width: bw - 2 * pad }).h + 2 * pad);
    S.top = Math.ceil(Math.max(...hs) + 34 * ui);
    ctx.frameNow(GARDEN, { insets: { top: S.top }, pad: 10 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.5 }), Create(g.flowers, { runTime: 1.2 }), Create(g.girl, { runTime: 1 })], { lagRatio: 0.3 }));
    let prev = null;
    for (let k = 0; k < talk.length; k++) {
      const x0 = A.cx - bw / 2, x1 = A.cx + bw / 2, y0 = A.y0 + 2, y1 = y0 + hs[k];
      const tip = ctx.scene.cam.toScreen(talk[k].who === 'girl' ? g.girlTip : g.lilyTip);
      const outline = new PathMob(FG.bubblePts(x0, y0, x1, y1, 12 * ui, [tip[0], tip[1]]), { space: 'hud', closed: true, stroke: K.text, width: 2, z: 29 });
      const words = Text(talk[k].s, { space: 'hud', at: [A.cx, (y0 + y1) / 2], size, width: bw - 2 * pad, color: K.text, z: 30 });
      if (prev) await ctx.play(FadeOut(prev, { runTime: 0.4 }));
      await ctx.play(Create(outline, { runTime: 0.6 }), Write(words, { runTime: Math.max(0.8, talk[k].s.length * 0.025) }));
      await ctx.wait(k === talk.length - 1 ? 0.2 : 0.5);
      prev = [outline, words];
    }
    S.bubble = prev;
  });

  // 3 ------------------------------------------------------------------
  beat('lily-argument', {
    learn: 'Her reasoning, as two if-thens. If the bed is too soft, the flowers are asleep. If the flowers are asleep, they don’t talk.',
    teach: 'The Lily’s two if-thens.',
    ask: 'Which phrase appears in both statements?',
    answer: '“The flowers are asleep”: the conclusion of the first and the hypothesis of the second.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const g = S.g;
    const rows = (S.rows = layoutRows(ctx, [{ parts: L1 }, { parts: L2 }], { size: n ? 17 : 22, gap: 14, width: Math.min(area(ctx).w, 760 * ui) }));
    const top = Math.ceil(rows.bottom - area(ctx).y0 + 14 * ui);
    await ctx.play(FadeOut(S.bubble, { runTime: 0.5 }), ctx.frame(GARDEN, { insets: { top }, pad: 8, runTime: 1 }));
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.wait(0.2);
    await ctx.play(Indicate(goldOf(rows[0]).concat(goldOf(rows[1])), { runTime: 1.1 }));
  });

  // 4 ------------------------------------------------------------------
  beat('follows-guess', {
    learn: 'Suppose both if-thens are true. Must this third one be true too? Tap your answer.',
    teach: 'Tap: must the third one hold?',
    ask: 'If both premises are true, must the conclusion be true?',
    answer: 'Yes.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const g = S.g, rows = S.rows;
    await ctx.play(FadeOut(g.all(), { runTime: 0.6 }));
    const w = (S.opts = W.options(ctx.scene, [{ id: 'must', text: 'It must be true.' }, { id: 'not-necessarily', text: 'Not necessarily.' }], { size: n ? 15 : 17 }));
    const y = rows.bottom + 12 * ui;
    const rule = hline(ctx, rows.cx - rows.width / 2, rows.cx + rows.width / 2, y, { stroke: K.text, width: 1.6 });
    const third = rich(ctx, L3, [rows.cx, y + 12 * ui], { size: n ? 17 : 22, width: rows.width });
    S.third = third;
    await ctx.play(Create(rule, { runTime: 0.5 }), third.show());
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'must' });
    const ok = pick === 'must';
    ctx.say(ok ? 'It must. Let’s see why with circles.' : 'It feels like a leap, but it’s forced. Let’s see why with circles.', 'It must hold. Now the circles.');
    await ctx.play(w.reveal('must'));
  });

  // 5 ------------------------------------------------------------------
  // the circles of the Lily's argument. Two pictures side by side: soft inside asleep, and asleep inside silence.
  // The two gold circles are the same circle, so the pictures merge, and the gold one that only connects the others goes.
  const SPLIT = { g: { c: [-0.52, 0], r: 0.42 }, a: { c: [-0.55, 0.1], r: 0.19 }, c: { c: [0.52, 0], r: 0.42 }, h: { c: [0.53, 0.1], r: 0.2 } };
  const MERGED = { c: { c: [0, 0], r: 1 }, g: { c: [-0.2, -0.14], r: 0.7 }, h: { c: [-0.2, -0.14], r: 0.7 }, a: { c: [-0.36, -0.26], r: 0.36 } };
  beat('combine', {
    learn: 'Draw each if-then. The asleep circles are the same circle, so the pictures merge. Remove the middle one: soft beds sit inside silence.',
    teach: 'Two diagrams merge; the middle goes.',
    ask: 'Why can the gold circle be removed?',
    answer: 'It only connects the other two. Teal inside gold inside pink means teal is inside pink.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const legend = layoutRows(ctx, [{ parts: L1 }, { parts: L2 }], { size: n ? 14 : 17, gap: 6, width: Math.min(A.w, 760 * ui) });
    const top = Math.ceil(legend.bottom - A.y0 + 12 * ui);
    const R = n ? 2.9 : 2.8;
    const circles = [
      { id: 'g', label: 'asleep', color: K.b, angle: 90 },
      { id: 'a', label: 'soft bed', color: K.a, angle: 270 },
      { id: 'c', label: 'don’t talk', color: K.c, angle: 90 },
      { id: 'h', label: '', color: K.b, angle: 270 },
    ];
    const eu = (S.eu = euler(ctx, circles, SPLIT, [0, 0], R));
    ctx.frameNow(eu.region(), { insets: { top }, pad: 6 });
    await ctx.play(legend[0].show(), legend[1].show());
    await ctx.play(eu.show());
    await ctx.wait(0.5);
    await ctx.play(eu.morph(MERGED));
    await ctx.wait(0.3);
    await ctx.play(eu.remove('h'));
    const gc = [R * MERGED.g.c[0], R * MERGED.g.c[1]];
    const ghost = FG.ring(gc, R * MERGED.g.r, { stroke: K.muted, dash: '5 6', width: 1.8, z: 9 });
    await ctx.play(AnimGroup([eu.remove('g'), FadeIn(ghost, { runTime: 0.8 })]));
    await ctx.wait(0.5);
    await ctx.play(FadeOut(ghost, { runTime: 0.8 }));
  });

  // 6 ------------------------------------------------------------------
  beat('syllogism', {
    learn: 'Two premises, one conclusion. When one premise ends where the next begins, a → b and b → c give a → c. That’s a syllogism.',
    teach: 'Premises, conclusion, syllogism.',
    ask: 'What must be true of two premises for them to form a syllogism?',
    answer: 'The conclusion of one must be the hypothesis of the other.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const size = n ? 16 : 20, tagPx = n ? 13 : 15, tagH = (tagPx + 8) * ui, width = Math.min(A.w, 720 * ui);
    const rows = layoutRows(ctx, [{ parts: L1 }, { parts: L2 }, { parts: L3 }], { size, width, gaps: [tagH + 6, tagH + 26], extra: tagH + 6 + (n ? 54 : 62), center: true });
    const tag = (s, r) => Text(s, { space: 'hud', at: [rows.cx, r.y + r.hh + tagH / 2 + 1], size: tagPx, color: K.muted, z: 30 });
    const tags = [tag('premise', rows[0]), tag('premise', rows[1]), tag('conclusion', rows[2])];
    const ry = rows[1].y + rows[1].hh + tagH + 13 * ui;
    const rule = hline(ctx, rows.cx - width / 2, rows.cx + width / 2, ry, { stroke: K.text });
    const big = n ? 24 : 30;
    const lets = [chain('a', 'b'), chain('b', 'c'), chain('a', 'c')].map((p, k) => {
      const probe = rich(ctx, p, [rows.cx, 0], { size: big, width });
      return rich(ctx, p, [rows.cx, rows[k].y + (rows[k].hh - probe.h) / 2], { size: big, width });
    });
    const word = Text('syllogism', { space: 'hud', at: [rows.cx, rows.bottom - (n ? 18 : 22) * ui], size: n ? 28 : 34, color: K.text, z: 30 });
    S.syl = { rows, tags, rule, lets, word };
    await ctx.play(rows[0].show(), Write(tags[0], { runTime: 0.5 }));
    await ctx.play(rows[1].show(), Write(tags[1], { runTime: 0.5 }));
    await ctx.play(Create(rule, { runTime: 0.4 }), rows[2].show(), Write(tags[2], { runTime: 0.6 }));
    await ctx.wait(0.6);
    await ctx.play(FadeOut(inked(rows.map((r) => r.mobs)), { runTime: 0.5 }));
    await ctx.play(LaggedStart(lets.map((l) => l.show()), { lagRatio: 0.35 }));
    await ctx.wait(0.4);
    await ctx.play(Write(word, { runTime: 1 }));
  });

  // 7 ------------------------------------------------------------------
  const PAIRS = [
    { id: 'p1', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b},\\ \\ \\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→b, b→c' },
    { id: 'p2', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b},\\ \\ \\textcolor{#5cd0b3}{a}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→b, a→c' },
    { id: 'p3', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#ee8fc6}{c},\\ \\ \\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→c, b→c' },
    { id: 'p4', text: '\\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c},\\ \\ \\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b}', tag: 'b→c, a→b' },
  ].map((c) => Object.assign(c, { tex: true }));
  const PAIR_BINS = [{ id: 'syl', text: 'chains' }, { id: 'no', text: 'doesn’t chain' }];
  const PAIR_KEY = { p1: 'syl', p2: 'no', p3: 'no', p4: 'syl' };
  beat('which-pairs', {
    learn: 'Which pairs of premises chain into a syllogism? Sort them.',
    teach: 'Sort the pairs.',
    ask: 'Why do a → b and a → c not chain?',
    answer: 'They share a hypothesis, not a link from one conclusion to the next hypothesis; nothing follows about b and c.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.sorter = W.sorter(ctx.scene, PAIRS.map((c) => Object.assign({}, c)), PAIR_BINS, {}));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, PAIR_KEY) });
    ctx.say('A pair chains only when one conclusion is the other’s hypothesis. The last pair does, read in the other order.', 'Pairs that chain.');
    await ctx.play(w.reveal(PAIR_KEY));
    // beside the sorter: the last pair turned around, and the shared letter of each pair that does not chain
    const size = n ? 17 : 19, noteSize = n ? 13 : 14, colW = n ? A.w : A.w / 3;
    const free0 = A.y0 + 6, free1 = A.y1 - w.inset().bottom - 40 * ui, blockH = n ? 3 * 58 * ui : 62 * ui;
    const yTop = free0 + Math.max(0, (free1 - free0 - blockH) / 2);
    const place = (k) => (n ? [A.cx, yTop + k * 58 * ui] : [A.x0 + colW * (k + 0.5), yTop]);
    const mkItem = (k, parts, note) => {
      const at = place(k);
      const r = rich(ctx, parts, at, { size, width: colW - 12 });
      const t = Text(note, { space: 'hud', at: [at[0], at[1] + r.h + 12 * ui], size: noteSize, color: K.muted, z: 30 });
      return { r, t };
    };
    const i1 = mkItem(0, pair(['b', 'c'], ['a', 'b']), 'the last pair, read the other way');
    const i1b = rich(ctx, pair(['a', 'b'], ['b', 'c']), place(0), { size, width: colW - 12 });
    const i2 = mkItem(1, pair(['a', 'b'], ['a', 'c']), 'both start at a');
    const i3 = mkItem(2, pair(['a', 'c'], ['b', 'c']), 'both end at c');
    const rings2 = i2.r.tokens.filter((t) => t.mob.content === 'a').map((t) => ringAt(ctx, t));
    const rings3 = i3.r.tokens.filter((t) => t.mob.content === 'c').map((t) => ringAt(ctx, t));
    await ctx.play(i1.r.show(), Write(i1.t, { runTime: 0.8 }));
    await ctx.wait(0.3);
    await ctx.play(FadeOut(i1.r.mobs, { runTime: 0.4 }));
    await ctx.play(i1b.show());
    await ctx.play(LaggedStart([i2.r.show(), Create(rings2, { runTime: 0.6 }), Write(i2.t, { runTime: 0.6 }), i3.r.show(), Create(rings3, { runTime: 0.6 }), Write(i3.t, { runTime: 0.6 })], { lagRatio: 0.3 }));
  });

  // 8 ------------------------------------------------------------------
  // three nested outlines (Whangamata inside Auckland inside New Zealand) and the argument beside (wide) or above (narrow) them
  const MAP = [-5.1, -3.4, 5.1, 4.2];
  const MAPSHAPES = { nz: [[0, 0], 4.3, 2.9, 0.3], auck: [[-1.0, -0.1], 2.4, 1.8, 1.1], wh: [[-1.5, -0.5], 0.8, 0.6, 2.0] };
  function places(ctx) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 15 : 18, gutter = 30 * ui;
    const colW = n ? A.w : Math.min(A.w * 0.46, 480 * ui);
    const cx = (n ? A.cx : A.x1 - colW / 2) + gutter / 2, width = colW - gutter;
    const validRoom = (n ? 52 : 42) * ui;
    const rows = layoutRows(ctx, [{ parts: M1 }, { parts: M2 }, { parts: M3 }], { cx, width, size, gaps: [12, 26], extra: validRoom, center: !n });
    const ruleY = rows[1].y + rows[1].hh + 13 * ui;
    const P = { rows, colW, lampX: cx - width / 2 - 14 * ui, validAt: [cx, rows[2].y + rows[2].hh + validRoom / 2 + 2 * ui] };
    P.rule = hline(ctx, cx - width / 2, cx + width / 2, ruleY, { stroke: K.text });
    const sh = (key, color, stroke) => FG.blob(MAPSHAPES[key][0], MAPSHAPES[key][1], MAPSHAPES[key][2], { phase: MAPSHAPES[key][3], stroke: color, width: 2.5 });
    P.nz = sh('nz', K.c); P.auck = sh('auck', K.b); P.wh = sh('wh', K.a);
    const lab = (s, at, color) => Text(s, { at, size: n ? 11 : 16, color, z: 30 });
    P.lnz = lab('New Zealand', [0, 3.65], K.c);
    P.lauck = lab('Auckland', n ? [-0.9, 0.75] : [-1.0, 1.3], K.b);
    P.lwh = lab('Whangamata', n ? [-1.15, -2.2] : [-1.5, 0.7], K.a);
    P.insets = n ? { top: Math.ceil(rows.bottom - A.y0 + 10 * ui) } : { right: Math.ceil(colW + 12 * ui) };
    return P;
  }
  beat('whangamata', {
    learn: 'A syllogism about places. Whangamata is in Auckland, Auckland is in New Zealand, so Whangamata is in New Zealand.',
    teach: 'A syllogism about places.',
    ask: 'Is this argument valid?',
    answer: 'Yes: it has the form a → b, b → c, therefore a → c.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const P = (S.pl = places(ctx));
    ctx.frameNow(MAP, { insets: P.insets, pad: 6 });
    await ctx.play(LaggedStart([Create(P.nz, { runTime: 1 }), Write(P.lnz, { runTime: 0.6 }), Create(P.auck, { runTime: 1 }), Write(P.lauck, { runTime: 0.6 }), Create(P.wh, { runTime: 0.9 }), Write(P.lwh, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(P.rows[0].show());
    await ctx.play(P.rows[1].show());
    await ctx.play(Create(P.rule, { runTime: 0.4 }), P.rows[2].show());
  });

  // 9 ------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: the first premise is false; Whangamata isn’t in Auckland. The argument is still valid: validity is about form.',
    teach: 'A false premise, a valid argument.',
    ask: 'Can a valid argument have a false premise?',
    answer: 'Yes. Valid means the conclusion follows; whether it is true depends on the premises too. Here the conclusion happens to be true anyway.',
  }, async (ctx) => {
    ctx.say();
    const P = S.pl, n = ctx.narrow, ui = ctx.uiScale;
    const lamps = P.rows.map((r) => LG.truth(ctx.scene, [Math.max(area(ctx).x0 + 8, P.lampX), r.tokens[0].y], null, { space: 'hud', size: 13, label: false }));
    const page = new PathMob([[-4.95, -3.3], [4.95, -3.3], [4.95, 3.5], [4.1, 4.05], [-4.95, 4.05]], { closed: true, stroke: K.muted, width: 1.6, z: 2 });
    const fold = new PathMob([[4.1, 4.05], [4.1, 3.5], [4.95, 3.5]], { stroke: K.muted, width: 1.6, z: 2 });
    const valid = Text('valid', { space: 'hud', at: n ? [P.validAt[0], P.validAt[1] - 10 * ui] : P.validAt, size: n ? 24 : 30, color: K.text, z: 30 });
    const key = n ? Text('○ false   ● true', { space: 'hud', at: [P.validAt[0], P.validAt[1] + 16 * ui], size: 13, color: K.muted, z: 30 }) : null;
    S.lamps = lamps;
    await ctx.play(Create([page, fold], { runTime: 0.9 }), FadeIn(lamps, { runTime: 0.6 }));
    await ctx.wait(0.3);
    const dx = 4.5, dy = 0.3;
    await ctx.play(AnimGroup([Shift(P.wh, [dx, dy], { runTime: 1.6 }), Shift(P.lwh, n ? [3.85, 3.15] : [dx, dy], { runTime: 1.6 }), lamps[0].set(false), lamps[1].set(true), lamps[2].set(true)]));
    await ctx.wait(0.3);
    await ctx.play(Write(valid, { runTime: 0.8 }));
    if (key) await ctx.play(Write(key, { runTime: 0.5 }));
  });

  // 10 -----------------------------------------------------------------
  const WHO = 'your name is in Who’s Who', KNOW = 'you know what’s what', SURE = 'you’re sure of where’s where';
  const WHO1 = [['If ', W_], [WHO, K.a], [', then ', W_], [KNOW, K.b], ['.', W_]];
  const WHO2 = [['If you’re ', W_], ['not', W_], [' sure of where’s where', K.c], [', then you ', W_], ['don’t', W_], [' know what’s what', K.b], ['.', W_]];
  const WHO2B = [['If ', W_], [KNOW, K.b], [', then ', W_], [SURE, K.c], ['.', W_]];
  const WHO3 = [['So: if ', W_], [WHO, K.a], [', ', W_], [SURE, K.c], ['.', W_]];
  beat('who-guess', {
    learn: 'These two don’t chain as written: the second ends with the opposite of the first’s ending. Is there any conclusion? Tap your answer.',
    teach: 'Tap: is there a conclusion?',
    ask: 'What does the pair prove?',
    answer: 'If your name is in Who’s Who, then you are sure of where’s where.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'none', text: 'No conclusion.' }, { id: 'flip', text: 'Yes, after rewriting one.' }], { size: n ? 15 : 17 }));
    const size = n ? 16 : 20, width = Math.min(A.w, 780 * ui);
    const rows = layoutRows(ctx, [{ parts: WHO1 }, { parts: WHO2 }], { size, width, gap: 24, top: A.y0 + 14 * ui });
    const rowB = rich(ctx, WHO2B, [rows.cx, rows[1].y], { size, width });
    const rowC = rich(ctx, WHO3, [rows.cx, rows[0].y + 4], { size, width });
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'flip' });
    const ok = pick === 'flip';
    ctx.say(ok ? 'Yes. Swap the second for its contrapositive, which says the same thing, and now they chain.'
      : 'There is one. Swap the second for its contrapositive, which says the same thing, and now they chain.', 'The contrapositive makes them chain.');
    await ctx.play(w.reveal('flip'));
    await ctx.wait(0.3);
    const t0 = rowB.tokens[0], swap = Text('↺', { space: 'hud', at: [Math.max(A.x0 + 10, t0.x - W.measure('If', { size: size * ui }).w / 2 - 16 * ui), t0.y], size: 24, color: K.text, z: 30 });
    await ctx.play(FadeOut(rows[1].mobs, { runTime: 0.5 }), FadeIn(swap, { runTime: 0.5 }));
    await ctx.play(rowB.show());
    const midY = (rows[0].y + rows[0].hh + rows[1].y) / 2;
    const link = arrow([rows.cx, midY - 9 * ui], [rows.cx, midY + 9 * ui], { ui, color: K.text });
    await ctx.play(Create(link, { runTime: 0.7 }));
    await ctx.wait(0.5);
    await ctx.play(FadeOut(inked(rows[0].mobs, rowB.mobs, swap, link), { runTime: 0.6 }));
    await ctx.play(rowC.show());
  });

  // 11 -----------------------------------------------------------------
  const JUNGLE = [-4.6, -0.3, 4.6, 3.5];
  const SP1 = [['If ', W_], ['Captain Spaulding is in the jungle', K.a], [', ', W_], ['he can’t play cards', K.c], ['.', W_]];
  const SP2 = [['Captain Spaulding ', W_], ['can’t play cards', K.c], [' if ', W_], ['there are too many cheetahs', K.b], ['.', W_]];
  const OVERLAP = { c: { c: [0, 0], r: 1 }, a: { c: [-0.2, -0.12], r: 0.36 }, b: { c: [0.2, -0.12], r: 0.36 } };
  function jungle() {
    const j = {};
    j.ground = [FG.line([-4.4, 0], [4.4, 0], { stroke: K.muted, width: 1.6 })];
    j.leaves = [art(FG.ART.leaf, { at: [-3.9, 1.7], h: 3.3, w: 1.8 }), art(FG.ART.leaf, { at: [-2.9, 1.4], h: 2.7, w: 1.5 }), art(FG.ART.leaf, { at: [-4.4, 2.8], h: 2.2, w: 1.2 }), art(FG.ART.leaf, { at: [-2.3, 2.6], h: 2.0, w: 1.2 })];
    j.eyes = art(FG.ART.eyes, { at: [-3.3, 2.4], h: 1.1, w: 1.5, stroke: K.text, width: 1.8, z: 7, fill: '#000000' });
    j.helmet = art(FG.ART.helmet, { at: [0, 0.95], h: 1.7 });
    j.fan = FG.cardFan([3.0, 0.1], 1.9, 3, 0.55);
    return j;
  }
  beat('your-turn', {
    learn: 'Your turn. In the jungle, Captain Spaulding can’t play cards. With too many cheetahs, he can’t play cards. What follows?',
    teach: 'Your turn: what follows?',
    ask: 'Can a conclusion be drawn?',
    answer: 'No. The premises have the form a → c, b → c; there is no link from a to b or from b to a. (The cheetahs are a pun on “cheaters”.)',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [
      { id: 'o1', text: 'If he’s in the jungle, there are too many cheetahs.' },
      { id: 'o2', text: 'If there are too many cheetahs, he’s in the jungle.' },
      { id: 'o3', text: 'No conclusion.' },
    ], { size: n ? 15 : 17, markWrong: true }));
    const rows = layoutRows(ctx, [{ parts: SP1 }, { parts: SP2 }], { size: n ? 15 : 18, gap: 10, width: Math.min(A.w, 780 * ui), top: A.y0 + 2 });
    const top = Math.ceil(rows.bottom - A.y0 + 16 * ui);
    const j = jungle();
    ctx.frameNow(JUNGLE, { insets: Object.assign({ top }, w.inset()), pad: 8 });
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.play(LaggedStart([Create(j.ground, { runTime: 0.4 }), Create(j.leaves, { runTime: 1 }), Create(j.eyes, { runTime: 0.8 }), Create(j.helmet, { runTime: 0.8 }), Create(j.fan, { runTime: 0.8 })], { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'o3' });
    const say = { o3: 'Right. Both premises end in the same place; neither leads into the other. The circles can sit apart or overlap. Nothing follows.',
      o1: 'Tempting: they share a phrase. But both end there, so neither leads into the other. The circles can sit apart. Nothing follows.',
      o2: 'That reads a link that isn’t there. Both premises end in “can’t play cards”; neither leads into the other. Nothing follows.' }[pick];
    ctx.say(say, 'Both end in the same place.');
    await ctx.play(w.reveal('o3'));
    await ctx.play(FadeOut(live([j.ground, j.leaves, j.eyes, j.helmet, j.fan]), { runTime: 0.6 }));
    const R = n ? 2.6 : 2.5;
    const eu = euler(ctx, [{ id: 'c', label: 'can’t play cards', color: K.c, angle: 90 }, { id: 'a', label: 'jungle', color: K.a, angle: 270 }, { id: 'b', label: 'cheetahs', color: K.b, angle: 90 }], 'side', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: Object.assign({ top }, w.inset()), pad: 6 });
    await ctx.play(eu.show());
    await ctx.wait(0.3);
    await ctx.play(eu.morph(OVERLAP));
    await ctx.wait(0.2);
    await ctx.play(eu.morph(LG.layout('side', ['c', 'a', 'b'])));
  });

  // 12 -----------------------------------------------------------------
  const BC1 = [['Breadcrumbs are better than ', W_], ['nothing', W_], ['.', W_]];
  const BC2 = [['Nothing', W_], [' is better than a really good steak.', W_]];
  const BC3 = [['So breadcrumbs are better than a really good steak.', W_]];
  const RW1 = [['If ', W_], ['you have breadcrumbs', K.a], [', ', W_], ['you’re better off than with an empty plate', K.b], ['.', W_]];
  const RW2 = [['If ', W_], ['a food is better than a really good steak', W_], [', ', W_], ['it doesn’t exist', K.c], ['.', W_]];
  beat('breadcrumbs', {
    learn: 'It has a syllogism’s shape, yet nobody believes the conclusion. What went wrong? Tap your answer.',
    teach: 'Tap what went wrong.',
    ask: 'Why isn’t this a syllogism?',
    answer: 'Written as if-thens, the conclusion of the first premise is not the hypothesis of the second: “nothing” is used in two senses.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [
      { id: 'false-premise', text: 'A premise is false.' },
      { id: 'two-meanings', text: '“Nothing” means two things.' },
      { id: 'valid-true', text: 'Nothing: it’s valid, so it’s true.' },
    ], { size: n ? 15 : 17 }));
    const width = Math.min(A.w, 780 * ui);
    const rows = layoutRows(ctx, [{ parts: BC1 }, { parts: BC2 }, { parts: BC3 }], { size: n ? 15 : 18, gap: 6, width, top: A.y0 + 2 });
    const top = Math.ceil(rows.bottom - A.y0 + 8 * ui);
    const plate = (x) => [art(FG.ART.plate, { at: [x, 0.5], h: 1.7, w: 2.6 })];
    const bread = art(FG.ART.bread, { at: [-3.6, 1.35], h: 1.5, w: 1.5, z: 6 }), steak = art(FG.ART.steak, { at: [3.6, 1.35], h: 1.5, w: 1.9, z: 6 });
    const plates = [plate(-3.6), plate(0), plate(3.6)];
    const names = [['breadcrumbs', -3.6], ['nothing', 0], ['a really good steak', 3.6]].map(([s, x]) => Text(s, { at: [x, -0.55], size: n ? 13 : 15, color: K.muted, z: 30 }));
    ctx.frameNow([-5.2, -0.9, 5.2, 2.5], { insets: Object.assign({ top }, w.inset()), pad: 8 });
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.play(rows[2].show());
    await ctx.play(LaggedStart([Create(plates, { runTime: 0.8 }), Create(bread, { runTime: 0.6 }), Create(steak, { runTime: 0.6 }), Write(names, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'two-meanings' });
    ctx.say(pick === 'two-meanings' ? 'Yes. In one, “nothing” is an empty plate. In the other, it means no food at all beats steak. The middle terms don’t match.'
      : 'Both premises are believable. The trick is “nothing”: an empty plate in one, “no food at all” in the other. The terms differ.', 'Two meanings of “nothing”.');
    await ctx.play(w.reveal('two-meanings'));
    await ctx.play(FadeOut(live([rows.map((r) => r.mobs), plates, bread, steak, names]), { runTime: 0.7 }));
    const rw = layoutRows(ctx, [{ parts: RW1 }, { parts: RW2 }], { size: n ? 15 : 18, gap: 30, width, top: A.y0 + 6 * ui });
    await ctx.play(rw[0].show());
    await ctx.play(rw[1].show());
    // the link between the two statements snaps: two short grey strokes with a gap
    const mid = (rw[0].y + rw[0].hh + rw[1].y) / 2, bx = rw.cx;
    const pieces = [new PathMob([[bx, mid - 12 * ui], [bx, mid - 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }), new PathMob([[bx, mid + 3 * ui], [bx, mid + 12 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }),
      new PathMob([[bx - 6 * ui, mid - 3 * ui], [bx + 6 * ui, mid - 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }), new PathMob([[bx - 6 * ui, mid + 3 * ui], [bx + 6 * ui, mid + 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 })];
    await ctx.play(Create(pieces, { runTime: 0.7 }));
  });

  // 13 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the garden. The Tiger-Lily’s argument is a syllogism, so it’s valid. Whether soft beds keep flowers quiet is another story.',
    teach: 'The Lily’s argument: valid.',
    ask: 'Does a valid argument make its conclusion true?',
    answer: 'Only if its premises are true.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const rows = n ? layoutRows(ctx, [{ parts: pair(['a', 'b'], ['b', 'c']), size: 22 }, { parts: [['so ', W_], ...chain('a', 'c')], size: 22 }], { gap: 6, width: A.w, top: A.y0 + 6 * ui })
      : layoutRows(ctx, [{ parts: [...pair(['a', 'b'], ['b', 'c']), [',   so  ', W_], ...chain('a', 'c')], size: 28 }], { width: A.w, top: A.y0 + 6 * ui });
    const valid = Text('valid', { space: 'hud', at: [rows.cx, rows.bottom + 24 * ui], size: n ? 24 : 30, color: K.text, z: 30 });
    const top = Math.ceil(rows.bottom + 50 * ui - A.y0);
    // a soft bed far away with a sleeping flower, and the hard bed with its talking flowers (stacked on a phone: soft above hard)
    const WORLD = n ? [-0.3, -1.0, 8.3, 11.6] : [-0.3, -1.0, 14.3, 5.2];
    const hx = n ? -6.2 : 0, sx = 0, sy = n ? 6.4 : 0;
    const hard = [FG.line([6.4 + hx, 0], [14.0 + hx, 0], { stroke: K.muted, width: 1.6 })];
    const girl = art(FG.ART.kneel, { at: [7.4 + hx, 1.4], h: 2.8 });
    const flowers = [9.5, 11.4, 13.2].map((x) => art(FG.ART.flower, { at: [x + hx, 1.8], h: 3.6 }));
    const talk = [9.5, 11.4, 13.2].map((x) => Text('…', { at: [x + 0.75 + hx, 3.9], size: 22, color: K.text, z: 30 }));
    const mound = [new PathMob(Array.from({ length: 41 }, (_, k) => { const t = k / 40; return [0.5 + t * 4.6, sy + 0.55 * Math.sin(Math.PI * t) + 0.12 * Math.sin(6 * Math.PI * t)]; }), { stroke: K.text, width: 2, z: 5 }), FG.line([0.2, sy], [5.4, sy], { stroke: K.muted, width: 1.6 })];
    const sleepy = art(FG.ART.sleepy, { at: [2.8, 1.5 + sy], h: 3.0 });
    const zs = [['z', 3.9, 3.5, 18], ['z', 4.4, 4.1, 22], ['z', 4.95, 4.75, 26]].map(([s, x, y, sz]) => Text(s, { at: [x, y + sy], size: sz, color: K.muted, z: 30 }));
    const t1 = Text('soft bed', { at: [2.8, -0.55 + sy], size: n ? 13 : 15, color: K.muted, z: 30 }), t2 = Text('hard bed', { at: [10.2 + hx, -0.55], size: n ? 13 : 15, color: K.muted, z: 30 });
    ctx.frameNow(WORLD, { insets: { top }, pad: 8 });
    await ctx.play(rows[0].show());
    if (rows[1]) await ctx.play(rows[1].show());
    await ctx.play(Write(valid, { runTime: 0.8 }));
    await ctx.play(LaggedStart([Create(hard, { runTime: 0.4 }), Create(girl, { runTime: 0.7 }), Create(flowers, { runTime: 1 }), Write(talk, { runTime: 0.6 }), Write(t2, { runTime: 0.4 }),
      Create(mound, { runTime: 0.7 }), Create(sleepy, { runTime: 0.8 }), Write(zs, { runTime: 0.8 }), Write(t1, { runTime: 0.4 })], { lagRatio: 0.2 }));
  });

  // 14 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: not two premises but six, each setting off the next, like the parts of a ridiculous machine.',
    teach: 'Next: Direct Proof.',
    ask: 'How many links can a chain of if-thens have?',
    answer: 'As many as you like; the next lesson builds a long one.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const pos = n ? { barrow: [4, 13.4], pulley: [4, 9.9], boot: [4, 6.4], dots: [4, 4.0], fan: [4, 1.6] } : { barrow: [1.9, 2.2], pulley: [5.1, 2.2], boot: [8.3, 2.2], dots: [10.9, 2.0], fan: [13, 2.2] };
    const h = n ? 2.8 : 3.0;
    const parts = [art(FG.ART.barrow, { at: pos.barrow, h }), art(FG.ART.pulley, { at: pos.pulley, h }), art(FG.ART.bootwheel, { at: pos.boot, h })];
    const dots = Text('…', { at: pos.dots, size: n ? 34 : 40, color: K.text, z: 30 });
    const fan = art(FG.ART.fan, { at: pos.fan, h });
    const rope = n ? [FG.line([4, 11.4], [4, 11.9], { stroke: K.muted, dash: '4 6' }), FG.line([4, 7.9], [4, 8.4], { stroke: K.muted, dash: '4 6' }), FG.line([4, 4.9], [4, 5.2], { stroke: K.muted, dash: '4 6' }), FG.line([4, 3.4], [4, 3.1], { stroke: K.muted, dash: '4 6' })] : [FG.line([3.5, 2.2], [3.8, 2.2], { stroke: K.muted, dash: '4 6' }), FG.line([6.7, 2.2], [7.0, 2.2], { stroke: K.muted, dash: '4 6' }), FG.line([9.5, 2.1], [9.9, 2.1], { stroke: K.muted, dash: '4 6' }), FG.line([11.8, 2.1], [11.4, 2.1], { stroke: K.muted, dash: '4 6' })];
    ctx.frameNow(n ? [0.5, 0, 7.5, 15] : [0, 0.3, 14.4, 4.2], { pad: 10 });
    await ctx.play(LaggedStart([Create(parts[0], { runTime: 0.9 }), Create(rope.slice(0, 1), { runTime: 0.3 }), Create(parts[1], { runTime: 0.9 }), Create(rope.slice(1, 2), { runTime: 0.3 }), Create(parts[2], { runTime: 0.9 }),
      Write(dots, { runTime: 0.7 }), Create(rope.slice(2), { runTime: 0.3 }), Create(fan, { runTime: 1 })], { lagRatio: 0.3 }));
  });

  root.LESSON = { title: 'Arguments with Two Premises', beats };
})(window);
