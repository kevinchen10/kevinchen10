// "Arguments with Two Premises": the opening quote, then 36 beats, written for someone meeting the topic for the first time:
// every sentence, picture and word is on screen before a caption names it or asks about it, and each idea gets its own beat. Every beat carries its own guide {learn, teach, ask, answer};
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
      // split on plain spaces only, so a no-break space (U+00A0) keeps a name like New Zealand on one line
      for (const piece of txt.match(/[ \t\n]+|[^ \t\n]+/g) || []) {
        if (/^[ \t\n]+$/.test(piece)) { cur = null; continue; }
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
  const M2 = ifs('you live in Auckland', 'you live in New\u00a0Zealand', K.b, K.c);
  const M3 = [['So: if ', W_], ['you live in Whangamata', K.a], [', ', W_], ['you live in New\u00a0Zealand', K.c], ['.', W_]];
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
  const GARDEN = [-0.3, -0.95, 14.3, 6.8];
  function garden(ctx) {
    const g = {};
    g.ground = [FG.line([0.2, 0], [14.0, 0], { stroke: K.muted, width: 1.6 })];
    g.girl = art(FG.ART.kneel, { at: [1.8, 1.7], h: 3.4 });
    const xs = [4.3, 6.5, 8.7, 10.9, 13.1];
    g.flowers = xs.map((x, i) => (i === 2 ? art(FG.ART.lily, { at: [x, 2.8], h: 5.6, w: 3.4 }) : art(FG.ART.flower, { at: [x, 2.1], h: 4.2 })));
    g.girlTip = [1.4, 3.1];
    g.lilyTip = [8.7, 5.8];
    // the names under the two speakers, in gray
    const nameSize = ctx.narrow ? 13 : 15;
    g.alice = Text('Alice', { at: [1.8, -0.5], size: nameSize, color: K.muted, z: 30 });
    g.lily = Text('Tiger-Lily', { at: [8.7, -0.5], size: nameSize, color: K.muted, z: 30 });
    g.all = () => live([g.ground, g.girl, g.flowers, g.alice, g.lily]);
    return g;
  }
  // what the speech balloons say, in order
  const TALK = [
    { who: 'girl', s: 'How can you all talk? Flowers never talk in other gardens.' },
    { who: 'lily', s: 'Feel the ground.' },
    { who: 'girl', s: 'It’s very hard. So?' },
    { who: 'lily', s: 'Most gardens make the beds too soft. The flowers there are always asleep.' },
  ];
  const bubbleSize = (ctx) => (ctx.narrow ? 15 : 17);
  const bubbleW = (ctx) => Math.min(area(ctx).w, (ctx.narrow ? 340 : 600) * ctx.uiScale);
  // one balloon at the top of the stage, its tail pointing at the speaker
  function balloon(ctx, k) {
    const A = area(ctx), ui = ctx.uiScale, size = bubbleSize(ctx), bw = bubbleW(ctx), pad = 11 * ui;
    const h = W.measure(TALK[k].s, { size: size * ui, width: bw - 2 * pad }).h + 2 * pad;
    const x0 = A.cx - bw / 2, x1 = A.cx + bw / 2, y0 = A.y0 + 2, y1 = y0 + h;
    const tip = ctx.scene.cam.toScreen(TALK[k].who === 'girl' ? S.g.girlTip : S.g.lilyTip);
    const outline = new PathMob(FG.bubblePts(x0, y0, x1, y1, 12 * ui, [tip[0], tip[1]]), { space: 'hud', closed: true, stroke: K.text, width: 2, z: 29 });
    const words = Text(TALK[k].s, { space: 'hud', at: [A.cx, (y0 + y1) / 2], size, width: bw - 2 * pad, color: K.text, z: 30 });
    return [outline, words];
  }
  // play the balloons from..to in turn, each replacing the one before
  async function talk(ctx, from, to) {
    for (let k = from; k <= to; k++) {
      const b = balloon(ctx, k);
      if (S.bubble) await ctx.play(FadeOut(S.bubble, { runTime: 0.4 }));
      await ctx.play(Create(b[0], { runTime: 0.6 }), Write(b[1], { runTime: Math.max(0.8, TALK[k].s.length * 0.025) }));
      await ctx.wait(k === to ? 0.2 : 0.5);
      S.bubble = b;
    }
  }

  // 2 --------------------------------------------------------------------
  beat('garden', {
    learn: 'In a story, Alice steps through a mirror into a garden of talking flowers. She asks how they can talk, when other flowers never do.',
    teach: 'Alice in a garden of talking flowers.',
    ask: 'What does Alice want to know?',
    answer: 'How these flowers can talk, when flowers in other gardens never do.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const ui = ctx.uiScale, size = bubbleSize(ctx), bw = bubbleW(ctx), pad = 11 * ui;
    const g = (S.g = garden(ctx));
    const hs = TALK.map((l) => W.measure(l.s, { size: size * ui, width: bw - 2 * pad }).h + 2 * pad);
    S.top = Math.ceil(Math.max(...hs) + 34 * ui);
    ctx.frameNow(GARDEN, { insets: { top: S.top }, pad: 10 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.5 }), Create(g.flowers, { runTime: 1.2 }), Create(g.girl, { runTime: 1 }), Write(g.alice, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await talk(ctx, 0, 0);
  });

  // 3 --------------------------------------------------------------------
  beat('ground', {
    learn: 'The tallest flower, the Tiger-Lily, tells Alice to feel the ground. It’s hard. In most gardens the beds are too soft, so flowers sleep.',
    teach: 'The Tiger-Lily’s explanation.',
    ask: 'What is the Tiger-Lily’s explanation?',
    answer: 'Soft beds keep flowers asleep, and sleeping flowers don’t talk. This bed is hard, so these flowers are awake.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.g.lily, { runTime: 0.6 }));
    await talk(ctx, 1, 3);
  });

  // 4 --------------------------------------------------------------------
  beat('lily-argument', {
    learn: 'Her reasoning as two if-thens, like those in earlier lessons; the second she leaves unsaid. Each phrase keeps its color.',
    teach: 'The Lily’s reasoning as two if-thens.',
    ask: 'What are the two if-then sentences?',
    answer: 'If the bed is too soft, the flowers are asleep. If the flowers are asleep, they don’t talk.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const rows = (S.rows = layoutRows(ctx, [{ parts: L1 }, { parts: L2 }], { size: n ? 17 : 22, gap: 14, width: Math.min(area(ctx).w, 760 * ui) }));
    const top = Math.ceil(rows.bottom - area(ctx).y0 + 14 * ui);
    await ctx.play(FadeOut(S.bubble, { runTime: 0.5 }), ctx.frame(GARDEN, { insets: { top }, pad: 8, runTime: 1 }));
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
  });

  // 5 --------------------------------------------------------------------
  beat('link', {
    learn: 'The gold words are in both. They end the first if-then (its conclusion) and start the second (its hypothesis): one leads into the other.',
    teach: 'The gold phrase is in both sentences.',
    ask: 'Which phrase appears in both statements?',
    answer: '“The flowers are asleep”: the conclusion of the first and the hypothesis of the second.',
  }, async (ctx) => {
    ctx.say();
    const rows = S.rows;
    await ctx.wait(0.3);
    await ctx.play(Indicate(goldOf(rows[0]), { runTime: 1.0 }));
    await ctx.play(Indicate(goldOf(rows[1]), { runTime: 1.0 }));
  });

  // 6 --------------------------------------------------------------------
  beat('third', {
    learn: 'Join the start of the first to the end of the second, skipping the gold, and you get a third if-then, written under the line.',
    teach: 'A third if-then: soft bed, no talking.',
    ask: 'What does the third if-then say?',
    answer: 'If the bed is too soft, the flowers don’t talk.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const rows = S.rows;
    await ctx.play(FadeOut(S.g.all(), { runTime: 0.6 }));
    const y = rows.bottom + 12 * ui;
    const rule = hline(ctx, rows.cx - rows.width / 2, rows.cx + rows.width / 2, y, { stroke: K.text, width: 1.6 });
    const third = (S.third = rich(ctx, L3, [rows.cx, y + 12 * ui], { size: n ? 17 : 22, width: rows.width }));
    await ctx.play(Create(rule, { runTime: 0.5 }), third.show());
  });

  // 7 --------------------------------------------------------------------
  beat('follows-guess', {
    learn: 'Suppose the first two are true. Must the third be true too? Tap one of the two boxes below, then the arrow at right (check).',
    teach: 'Tap a box below: must the third be true?',
    ask: 'If both premises are true, must the conclusion be true?',
    answer: 'Yes.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'must', text: 'It must be true.' }, { id: 'not-necessarily', text: 'Not necessarily.' }], { size: n ? 15 : 17 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'must' });
    const ok = pick === 'must';
    ctx.say(ok ? 'It must. Circles will show why.' : 'It feels like a leap, but it’s forced. Circles will show why.', 'It must hold. Now the circles.');
    await ctx.play(w.reveal('must'));
  });

  // 8 --------------------------------------------------------------------
  // the circles of the Lily's argument. Two pictures side by side: soft inside asleep, and asleep inside silence.
  // The two gold circles are the same circle, so the pictures merge, and the gold one that only connects the others goes.
  const SPLIT = { g: { c: [-0.62, 0], r: 0.54 }, a: { c: [-0.65, 0.12], r: 0.25 }, c: { c: [0.62, 0], r: 0.54 }, h: { c: [0.63, 0.12], r: 0.26 } };
  const MERGED = { c: { c: [0, 0], r: 1 }, g: { c: [-0.2, -0.14], r: 0.7 }, h: { c: [-0.2, -0.14], r: 0.7 }, a: { c: [-0.36, -0.26], r: 0.36 } };
  beat('circles', {
    learn: 'Draw each if-then as an Euler diagram, as in earlier lessons: a small circle for the hypothesis inside a big one for the conclusion.',
    teach: 'Each if-then as an Euler diagram.',
    ask: 'In each picture, which circle stands for the hypothesis?',
    answer: 'The small one inside: “soft bed” in the left picture, “asleep” in the right one.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    // the two premises small at the top, with room kept for the third under them
    const legend = (S.legend = layoutRows(ctx, [{ parts: L1 }, { parts: L2 }, { parts: L3 }], { size: n ? 14 : 17, gap: 6, width: Math.min(A.w, 760 * ui) }));
    const top = Math.ceil(legend.bottom - A.y0 + 12 * ui);
    const R = (S.R = n ? 2.9 : 2.8);
    const circles = [
      { id: 'g', label: 'asleep', color: K.b, angle: 90 },
      { id: 'a', label: 'soft bed', color: K.a, angle: 270 },
      { id: 'c', label: 'don’t talk', color: K.c, angle: 90 },
      { id: 'h', label: 'asleep', color: K.b, angle: 270 },
    ];
    const eu = (S.eu = euler(ctx, circles, SPLIT, [0, 0], R));
    ctx.frameNow(eu.region(), { insets: { top }, pad: 6 });
    await ctx.play(legend[0].show(), legend[1].show());
    await ctx.play(eu.show());
  });

  // 9 --------------------------------------------------------------------
  beat('combine', {
    learn: 'Both gold circles mean the same thing: flowers that are asleep. So they can be one circle, and the two pictures fit together.',
    teach: 'The two gold circles become one.',
    ask: 'Why can the two pictures be put together?',
    answer: 'Both gold circles stand for the same thing, sleeping flowers, so they are the same circle.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.wait(0.3);
    await ctx.play(eu.morph(MERGED), FadeOut(eu.label('h'), { runTime: 0.4 }));
    await ctx.wait(0.3);
    // the teal name moves from under its circle (where it would run into the circle's outline) to the middle of it
    const R = S.R, soft = Text('soft bed', { at: [R * MERGED.a.c[0], R * MERGED.a.c[1]], size: ctx.narrow ? 11 : 15, color: K.a, z: 30 });
    await ctx.play(eu.remove('h'), FadeOut(eu.label('a'), { runTime: 0.4 }), FadeIn(soft, { runTime: 0.6 }));
  });

  // 10 -------------------------------------------------------------------
  beat('drop-middle', {
    learn: 'Teal is inside gold, and gold is inside pink, so teal is inside pink. With gold hidden, what’s left draws the third if-then.',
    teach: 'Without gold: teal inside pink.',
    ask: 'Why can the gold circle be removed?',
    answer: 'It only connects the other two. Teal inside gold inside pink means teal is inside pink, and that is the third if-then.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu, R = S.R;
    const gc = [R * MERGED.g.c[0], R * MERGED.g.c[1]];
    const ghost = FG.ring(gc, R * MERGED.g.r, { stroke: K.muted, dash: '5 6', width: 1.8, z: 9 });
    await ctx.play(AnimGroup([eu.remove('g'), FadeIn(ghost, { runTime: 0.8 })]));
    await ctx.wait(0.5);
    await ctx.play(FadeOut(ghost, { runTime: 0.8 }), S.legend[2].show());
  });

  // 11 -------------------------------------------------------------------
  // the Lily's three sentences with their names, then the same three in letters
  beat('premises', {
    learn: 'These form an *argument* (last lesson): it starts from two *premises*; what follows is its *conclusion*, a second use of that word.',
    teach: 'Two premises and a conclusion.',
    ask: 'What are the premises of the Lily’s argument, and what is its conclusion?',
    answer: 'Premises: if the bed is too soft, the flowers are asleep; if they are asleep, they don’t talk. Conclusion: if the bed is too soft, they don’t talk.',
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
    S.syl = { rows, tags, rule, lets, word, big };
    await ctx.play(rows[0].show(), Write(tags[0], { runTime: 0.5 }));
    await ctx.play(rows[1].show(), Write(tags[1], { runTime: 0.5 }));
    await ctx.play(Create(rule, { runTime: 0.4 }), rows[2].show(), Write(tags[2], { runTime: 0.6 }));
  });

  // 12 -------------------------------------------------------------------
  beat('letters', {
    learn: 'The circles used only how the phrases nest, not their words. So write teal as $a$, gold $b$, pink $c$, and → for “if … then”, as before.',
    teach: 'The argument in letters.',
    ask: 'Why write the argument in letters?',
    answer: 'The pattern works for any phrases at all: a → b and b → c give a → c, whatever a, b and c say.',
  }, async (ctx) => {
    ctx.say();
    const { rows, lets } = S.syl;
    await ctx.wait(0.3);
    await ctx.play(FadeOut(inked(rows.map((r) => r.mobs)), { runTime: 0.5 }));
    await ctx.play(LaggedStart(lets.map((l) => l.show()), { lagRatio: 0.35 }));
  });

  // 13 -------------------------------------------------------------------
  beat('syllogism', {
    learn: 'An argument of this form is called a *syllogism* (say “SILL-uh-jiz-um”): $a \\to b$ and $b \\to c$, so $a \\to c$.',
    teach: 'This form is called a syllogism.',
    ask: 'What is a syllogism?',
    answer: 'An argument of the form a → b, b → c, therefore a → c.',
  }, async (ctx) => {
    ctx.say();
    await ctx.wait(0.2);
    await ctx.play(Write(S.syl.word, { runTime: 1 }));
  });

  // 14 -------------------------------------------------------------------
  beat('chain-rule', {
    learn: 'Rule: two premises *chain*, like links, when the conclusion of one is the hypothesis of the other. Here $b$ ends one and starts the next.',
    teach: 'The rule for two premises to chain.',
    ask: 'What must be true of two premises for them to form a syllogism?',
    answer: 'The conclusion of one must be the hypothesis of the other.',
  }, async (ctx) => {
    ctx.say();
    const { lets, big } = S.syl;
    const bs = [lets[0], lets[1]].flatMap((l) => l.tokens.filter((t) => t.mob.content === 'b'));
    const rings = bs.map((t) => ringAt(ctx, t, big * 0.62));
    await ctx.play(Create(rings, { runTime: 0.7 }));
    await ctx.play(Indicate(bs.map((t) => t.mob), { runTime: 1 }));
  });

  // 15 -------------------------------------------------------------------
  const PAIRS = [
    { id: 'p1', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b},\\ \\ \\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→b, b→c' },
    { id: 'p2', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b},\\ \\ \\textcolor{#5cd0b3}{a}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→b, a→c' },
    { id: 'p3', text: '\\textcolor{#5cd0b3}{a}\\to\\textcolor{#ee8fc6}{c},\\ \\ \\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c}', tag: 'a→c, b→c' },
    { id: 'p4', text: '\\textcolor{#f0ac5f}{b}\\to\\textcolor{#ee8fc6}{c},\\ \\ \\textcolor{#5cd0b3}{a}\\to\\textcolor{#f0ac5f}{b}', tag: 'b→c, a→b' },
  ].map((c) => Object.assign(c, { tex: true }));
  const PAIR_BINS = [{ id: 'syl', text: 'chains' }, { id: 'no', text: 'doesn’t chain' }];
  const PAIR_KEY = { p1: 'syl', p2: 'no', p3: 'no', p4: 'syl' };
  beat('which-pairs', {
    learn: 'Four cards, each a pair of premises in letters. Which pairs chain? Drag each card onto a bin below, then the arrow at right (check).',
    teach: 'Drag each card onto a bin below.',
    ask: 'Which pairs chain, and why does the last one count?',
    answer: 'a → b with b → c, and b → c with a → b: the order the two premises are written in does not matter.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.sorter = W.sorter(ctx.scene, PAIRS.map((c) => Object.assign({}, c)), PAIR_BINS, {}));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, PAIR_KEY) });
    ctx.say('A pair chains only when one’s conclusion is the other’s hypothesis. The last pair does, once you read it in the other order.', 'Pairs that chain.');
    await ctx.play(w.reveal(PAIR_KEY));
    // above the sorter: the last pair turned around (here), and the shared letter of each pair that does not chain (next step)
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
    // a short gray line under each shared letter (a ring would cover the comma beside it)
    const under = (t) => hline(ctx, t.x - 7 * ui, t.x + 7 * ui, t.y + 13 * ui, { stroke: K.muted, width: 2 });
    S.notes = { i2, i3, rings2: i2.r.tokens.filter((t) => t.mob.content === 'a').map(under), rings3: i3.r.tokens.filter((t) => t.mob.content === 'c').map(under) };
    await ctx.play(i1.r.show(), Write(i1.t, { runTime: 0.8 }));
    await ctx.wait(0.3);
    await ctx.play(FadeOut(i1.r.mobs, { runTime: 0.4 }));
    await ctx.play(i1b.show());
  });

  // 16 -------------------------------------------------------------------
  beat('no-link', {
    learn: 'The other two share a letter at the same end: both start at $a$, or both end at $c$. Neither leads into the other, so nothing follows.',
    teach: 'Why the other two pairs don’t chain.',
    ask: 'Why do a → b and a → c not chain?',
    answer: 'They share a hypothesis, not a link from one conclusion to the next hypothesis; nothing follows about b and c.',
  }, async (ctx) => {
    ctx.say();
    const { i2, i3, rings2, rings3 } = S.notes;
    await ctx.play(LaggedStart([i2.r.show(), Create(rings2, { runTime: 0.6 }), Write(i2.t, { runTime: 0.6 }), i3.r.show(), Create(rings3, { runTime: 0.6 }), Write(i3.t, { runTime: 0.6 })], { lagRatio: 0.3 }));
  });

  // 17 -------------------------------------------------------------------
  // three nested outlines (Whangamata inside Auckland inside New Zealand) and the argument beside (wide) or above (narrow) them
  const MAP = [-5.1, -3.4, 5.1, 4.2];
  const MAPSHAPES = { nz: [[0, 0], 4.3, 2.9, 0.3], auck: [[-1.0, -0.1], 2.4, 1.8, 1.1], wh: [[-1.5, -0.5], 0.8, 0.6, 2.0] };
  function places(ctx) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 15 : 18, gutter = 30 * ui;
    const colW = n ? A.w : Math.min(A.w * 0.46, 480 * ui);
    const cx = (n ? A.cx : A.x1 - colW / 2) + gutter / 2, width = colW - gutter;
    const validRoom = (n ? 52 : 60) * ui;
    const rows = layoutRows(ctx, [{ parts: M1 }, { parts: M2 }, { parts: M3 }], { cx, width, size, gaps: [12, 26], extra: validRoom, center: !n });
    const ruleY = rows[1].y + rows[1].hh + 13 * ui;
    const P = { rows, colW, lampX: cx - width / 2 - 14 * ui, validAt: [cx, rows[2].y + rows[2].hh + validRoom / 2 + 2 * ui] };
    P.rule = hline(ctx, cx - width / 2, cx + width / 2, ruleY, { stroke: K.text });
    const sh = (key, color) => FG.blob(MAPSHAPES[key][0], MAPSHAPES[key][1], MAPSHAPES[key][2], { phase: MAPSHAPES[key][3], stroke: color, width: 2.5 });
    P.nz = sh('nz', K.c); P.auck = sh('auck', K.b); P.wh = sh('wh', K.a);
    const lab = (s, at, color) => Text(s, { at, size: n ? 11 : 16, color, z: 30 });
    P.lnz = lab('New Zealand', [0, 3.65], K.c);
    P.lauck = lab('Auckland', n ? [-0.9, 0.75] : [-1.0, 1.3], K.b);
    P.lwh = lab('Whangamata', n ? [-1.15, -2.2] : [-1.5, 0.7], K.a);
    P.insets = n ? { top: Math.ceil(rows.bottom - A.y0 + 10 * ui) } : { right: Math.ceil(colW + 12 * ui) };
    return P;
  }
  beat('map', {
    learn: 'A new argument, about places. This is New Zealand, a country in the Pacific. Auckland is a region of it; Whangamata is a small town.',
    teach: 'A map of three places.',
    ask: 'As drawn, which outline sits inside which?',
    answer: 'Whangamata sits inside Auckland, and Auckland inside New Zealand.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const P = (S.pl = places(ctx));
    ctx.frameNow(MAP, { insets: P.insets, pad: 6 });
    await ctx.play(LaggedStart([Create(P.nz, { runTime: 1 }), Write(P.lnz, { runTime: 0.6 }), Create(P.auck, { runTime: 1 }), Write(P.lauck, { runTime: 0.6 }), Create(P.wh, { runTime: 0.9 }), Write(P.lwh, { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  // 18 -------------------------------------------------------------------
  beat('whangamata', {
    learn: 'The argument. The first premise ends in Auckland and the second starts there, so the two premises chain: it is a syllogism.',
    teach: 'A syllogism about places.',
    ask: 'Do the two premises chain?',
    answer: 'Yes: “you live in Auckland” ends the first and starts the second. The form is a → b, b → c, therefore a → c.',
  }, async (ctx) => {
    ctx.say();
    const P = S.pl;
    await ctx.play(P.rows[0].show());
    await ctx.play(P.rows[1].show());
    await ctx.play(Create(P.rule, { runTime: 0.4 }), P.rows[2].show());
  });

  // 19 -------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: I drew the map wrong. Whangamata is not in Auckland, so the first premise is false: its dot is hollow.',
    teach: 'The first premise is false.',
    ask: 'Which sentence is false, and how do you know?',
    answer: 'The first: an atlas puts Whangamata outside the Auckland region. The second premise and the conclusion are true.',
  }, async (ctx) => {
    ctx.say();
    const P = S.pl, n = ctx.narrow, ui = ctx.uiScale;
    const lamps = (S.lamps = P.rows.map((r) => LG.truth(ctx.scene, [Math.max(area(ctx).x0 + 8, P.lampX), r.tokens[0].y], null, { space: 'hud', size: 13, label: false })));
    const page = new PathMob([[-4.95, -3.3], [4.95, -3.3], [4.95, 3.5], [4.1, 4.05], [-4.95, 4.05]], { closed: true, stroke: K.muted, width: 1.6, z: 2 });
    const fold = new PathMob([[4.1, 4.05], [4.1, 3.5], [4.95, 3.5]], { stroke: K.muted, width: 1.6, z: 2 });
    // what the lamps mean, under the argument
    const key = Text('○ false   ● true', { space: 'hud', at: [P.validAt[0], P.validAt[1] + 16 * ui], size: n ? 13 : 15, color: K.muted, z: 30 });
    await ctx.play(Create([page, fold], { runTime: 0.9 }), FadeIn(lamps, { runTime: 0.6 }));
    await ctx.wait(0.3);
    const dx = 4.5, dy = 0.3;
    await ctx.play(AnimGroup([Shift(P.wh, [dx, dy], { runTime: 1.6 }), Shift(P.lwh, n ? [3.85, 3.15] : [dx, dy], { runTime: 1.6 }), lamps[0].set(false), lamps[1].set(true), lamps[2].set(true)]));
    await ctx.play(Write(key, { runTime: 0.5 }));
  });

  // 20 -------------------------------------------------------------------
  beat('still-valid', {
    learn: 'Still, the argument is *valid*: if both premises were true, the conclusion would have to be. Its *form*, the letter pattern, sees to that.',
    teach: 'A false premise, a valid argument.',
    ask: 'Can a valid argument have a false premise?',
    answer: 'Yes. Valid means the conclusion follows; whether it is true depends on the premises too. Here the conclusion happens to be true anyway.',
  }, async (ctx) => {
    ctx.say();
    const P = S.pl, ui = ctx.uiScale, n = ctx.narrow;
    const valid = Text('valid', { space: 'hud', at: [P.validAt[0], P.validAt[1] - 10 * ui], size: n ? 24 : 30, color: K.text, z: 30 });
    await ctx.wait(0.2);
    await ctx.play(Write(valid, { runTime: 0.8 }));
  });

  // 21 -------------------------------------------------------------------
  beat('true-premises', {
    learn: 'So in a valid argument, true premises always give a true conclusion. A false premise can let a false one through; here it’s true anyway.',
    teach: 'True premises, true conclusion.',
    ask: 'If a premise is false, must the conclusion be false?',
    answer: 'No. It may be false or true. Here it is true: Whangamata is in New Zealand.',
  }, async (ctx) => {
    ctx.say();
    await ctx.wait(0.3);
    await ctx.play(Indicate([S.lamps[2], ...S.pl.rows[2].mobs], { runTime: 1 }));
  });

  // 22 -------------------------------------------------------------------
  const WHO = 'your name is in Who’s Who', KNOW = 'you know what’s what', SURE = 'you’re sure of where’s where';
  const WHO1 = [['If ', W_], [WHO, K.a], [', then ', W_], [KNOW, K.b], ['.', W_]];
  const WHO2 = [['If you’re ', W_], ['not', W_], [' sure of where’s where', K.c], [', then you ', W_], ['don’t', W_], [' know what’s what', K.b], ['.', W_]];
  // the second premise with its halves swapped (still with its two "not"s), then with both halves denied
  const WHO2S = [['If you ', W_], ['don’t', W_], [' know what’s what', K.b], [', then you’re ', W_], ['not', W_], [' sure of where’s where', K.c], ['.', W_]];
  const WHO2B = [['If ', W_], [KNOW, K.b], [', then ', W_], [SURE, K.c], ['.', W_]];
  const WHO3 = [['So: if ', W_], [WHO, K.a], [', ', W_], [SURE, K.c], ['.', W_]];
  beat('who', {
    learn: 'Two new premises. *Who’s Who* is a book of famous people. To *know what’s what* is to be well informed; *where’s where*, to know places.',
    teach: 'Two premises about Who’s Who.',
    ask: 'What does each premise say in plain words?',
    answer: 'If you are famous enough for Who’s Who, you are well informed. If you don’t know your way around, you are not well informed.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const size = n ? 16 : 20, width = Math.min(A.w, 780 * ui);
    const rows = layoutRows(ctx, [{ parts: WHO1 }, { parts: WHO2 }], { size, width, gap: 24, top: A.y0 + 14 * ui });
    // on a phone the rewritten rows are a little narrower, to leave room at their left for the turn arrow
    const rw = n ? width - 56 * ui : width;
    const rowS = rich(ctx, WHO2S, [rows.cx, rows[1].y], { size, width: rw });
    const rowB = rich(ctx, WHO2B, [rows.cx, rows[1].y], { size, width: rw });
    S.who = { rows, rowS, rowB, size, width };
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
  });

  // 23 -------------------------------------------------------------------
  beat('who-guess', {
    learn: 'Does one premise end where the other begins? Is there any conclusion? Tap a box below, then the arrow at right (check).',
    teach: 'Tap a box below: is there a conclusion?',
    ask: 'Can the two premises be made to chain?',
    answer: 'Yes, by rewriting the second premise as its contrapositive, which says the same thing.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'none', text: 'No conclusion.' }, { id: 'flip', text: 'Yes, after rewriting one.' }], { size: n ? 15 : 17 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'flip' });
    const ok = pick === 'flip';
    ctx.say(ok ? 'Yes. As written, the second doesn’t begin where the first ends. Rewrite the second, keeping its meaning, and they chain.'
      : 'There is one. As written, the second doesn’t begin where the first ends. Rewrite the second, keeping its meaning, and they chain.', 'Rewrite the second premise.');
    await ctx.play(w.reveal('flip'));
  });

  // 24 -------------------------------------------------------------------
  beat('who-swap', {
    learn: 'Step one: swap the halves of the second premise. What came after “then” now comes after “if”.',
    teach: 'Swap the halves of the second premise.',
    ask: 'What do you get when you swap the two halves of the second premise?',
    answer: 'If you don’t know what’s what, then you’re not sure of where’s where.',
  }, async (ctx) => {
    ctx.say();
    const { rows, rowS, size } = S.who, A = area(ctx), ui = ctx.uiScale;
    const t0 = rowS.tokens[0];
    const swap = (S.who.swap = Text('↺', { space: 'hud', at: [Math.max(A.x0 + 10, t0.x - W.measure('If', { size: size * ui }).w / 2 - 16 * ui), t0.y], size: 24, color: K.text, z: 30 }));
    // the answer boxes have done their job; the sentences get the stage
    await ctx.play(S.opts.hide());
    await ctx.play(FadeOut(rows[1].mobs, { runTime: 0.5 }), FadeIn(swap, { runTime: 0.5 }));
    await ctx.play(rowS.show());
  });

  // 25 -------------------------------------------------------------------
  beat('who-flip', {
    learn: 'Now deny both halves. Denying a phrase that has “not” takes the “not” away: “don’t know” becomes “know”.',
    teach: 'Deny both halves: each “not” goes.',
    ask: 'What is “you don’t know what’s what”, denied?',
    answer: '“You know what’s what.” With both halves denied: if you know what’s what, then you’re sure of where’s where.',
  }, async (ctx) => {
    ctx.say();
    const { rowS, rowB } = S.who;
    const nots = rowS.tokens.filter((t) => ['don’t', 'not'].includes(String(t.mob.content))).map((t) => t.mob);
    await ctx.wait(0.3);
    await ctx.play(Indicate(nots, { runTime: 1 }));
    await ctx.play(FadeOut(nots, { runTime: 0.6 }));
    // the turn arrow belonged to the swap; it goes with the swapped sentence
    await ctx.play(FadeOut(inked(rowS.mobs.filter((m) => !nots.includes(m)), S.who.swap), { runTime: 0.4 }), rowB.show());
  });

  // 26 -------------------------------------------------------------------
  beat('who-contra', {
    learn: 'Swap the halves, deny both: that makes the *contrapositive*, as in an earlier lesson. It means the same thing, so it may stand in.',
    teach: 'The contrapositive: it means the same.',
    ask: 'Why may the contrapositive stand in for the second premise?',
    answer: 'A statement and its contrapositive mean the same thing: one is true exactly when the other is.',
  }, async (ctx) => {
    ctx.say();
    const { rows, rowB } = S.who, ui = ctx.uiScale, n = ctx.narrow;
    const tag = (S.who.tag = Text('contrapositive of the second premise', { space: 'hud', at: [rows.cx, rows[1].y + rowB.h + 12 * ui], size: n ? 13 : 15, color: K.muted, z: 30 }));
    await ctx.wait(0.2);
    await ctx.play(Write(tag, { runTime: 0.7 }));
  });

  // 27 -------------------------------------------------------------------
  beat('who-chain', {
    learn: 'Now the first premise ends where the second begins, in gold. They chain, so Who’s Who leads straight to where’s where.',
    teach: 'They chain: the conclusion.',
    ask: 'What does the pair prove?',
    answer: 'If your name is in Who’s Who, then you are sure of where’s where.',
  }, async (ctx) => {
    ctx.say();
    const { rows, rowB, tag, size, width } = S.who, ui = ctx.uiScale;
    const midY = (rows[0].y + rows[0].hh + rows[1].y) / 2;
    const link = arrow([rows.cx, midY - 9 * ui], [rows.cx, midY + 9 * ui], { ui, color: K.text });
    await ctx.play(Create(link, { runTime: 0.7 }));
    await ctx.wait(0.5);
    // the two premises stay, dimmed, over a rule; the conclusion writes on under it
    const y = rows[1].y + rowB.h + 12 * ui;
    const rule = hline(ctx, rows.cx - width / 2, rows.cx + width / 2, y, { stroke: K.text, width: 1.6 });
    const rowC = rich(ctx, WHO3, [rows.cx, y + 12 * ui], { size, width });
    await ctx.play(FadeOut(inked(link, tag), { runTime: 0.6 }), Transform(inked(rows[0].mobs, rowB.mobs), { opacity: 0.45 }, { runTime: 0.6 }));
    await ctx.play(Create(rule, { runTime: 0.5 }), rowC.show());
  });

  // 28 -------------------------------------------------------------------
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
    j.all = () => live([j.ground, j.leaves, j.eyes, j.helmet, j.fan]);
    return j;
  }
  beat('spaulding', {
    learn: 'Two premises about Captain Spaulding, an explorer in an old film. In the second, “if” sits mid-sentence but still marks the hypothesis.',
    teach: 'Captain Spaulding’s two premises.',
    ask: 'What is the hypothesis of the second premise?',
    answer: '“There are too many cheetahs.” The word “if” marks it even in the middle of the sentence.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const rows = layoutRows(ctx, [{ parts: SP1 }, { parts: SP2 }], { size: n ? 15 : 18, gap: 10, width: Math.min(A.w, 780 * ui), top: A.y0 + 2 });
    const top = (S.spTop = Math.ceil(rows.bottom - A.y0 + 16 * ui));
    const j = (S.jungle = jungle());
    ctx.frameNow(JUNGLE, { insets: { top }, pad: 8 });
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.play(LaggedStart([Create(j.ground, { runTime: 0.4 }), Create(j.leaves, { runTime: 1 }), Create(j.eyes, { runTime: 0.8 }), Create(j.helmet, { runTime: 0.8 }), Create(j.fan, { runTime: 0.8 })], { lagRatio: 0.3 }));
  });

  // 29 -------------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. What follows from these two premises? Tap one of the three boxes below, then the arrow at right (check).',
    teach: 'Your turn: tap one of the three boxes below.',
    ask: 'Can a conclusion be drawn?',
    answer: 'No. The premises have the form a → c, b → c; there is no link from a to b or from b to a. (The cheetahs are a pun on “cheaters”.)',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [
      { id: 'o1', text: 'If he’s in the jungle, there are too many cheetahs.' },
      { id: 'o2', text: 'If there are too many cheetahs, he’s in the jungle.' },
      { id: 'o3', text: 'No conclusion.' },
    ], { size: n ? 15 : 17, markWrong: true }));
    await ctx.play(ctx.frame(JUNGLE, { insets: Object.assign({ top: S.spTop }, w.inset()), pad: 8, runTime: 0.8 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'o3' });
    const say = { o3: 'Right. Both premises end in the same place, “can’t play cards”. Neither leads into the other, so nothing follows.',
      o1: 'Tempting: they share a phrase. But both premises end there, so neither leads into the other. Nothing follows.',
      o2: 'That reads a link that isn’t there. Both premises end in “can’t play cards”; neither leads into the other. Nothing follows.' }[pick];
    ctx.say(say, 'Both end in the same place.');
    await ctx.play(w.reveal('o3'));
  });

  // 30 -------------------------------------------------------------------
  beat('spaulding-circles', {
    learn: 'In circles: “jungle” and “cheetahs” both sit inside “can’t play cards”. They may sit apart or overlap, so neither must hold the other.',
    teach: 'The circles: apart or overlapping.',
    ask: 'Why does nothing follow about the jungle and the cheetahs?',
    answer: 'Both circles must sit inside “can’t play cards”, but they may sit apart or overlap, so neither has to be inside the other.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    // the jungle and the answer boxes go, so the circles have room (on a phone the boxes fill half the stage)
    await ctx.play(FadeOut(S.jungle.all(), { runTime: 0.6 }), S.opts.hide());
    const R = n ? 2.6 : 2.5;
    const eu = euler(ctx, [{ id: 'c', label: 'can’t play cards', color: K.c, angle: 90 }, { id: 'a', label: 'jungle', color: K.a, angle: 270 }, { id: 'b', label: 'cheetahs', color: K.b, angle: 90 }], 'side', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: { top: S.spTop }, pad: 6 });
    await ctx.play(eu.show());
    await ctx.wait(0.3);
    await ctx.play(eu.morph(OVERLAP));
    await ctx.wait(0.2);
    await ctx.play(eu.morph(LG.layout('side', ['c', 'a', 'b'])));
  });

  // 31 -------------------------------------------------------------------
  const BC1 = [['Breadcrumbs are better than ', W_], ['nothing', W_], ['.', W_]];
  const BC2 = [['Nothing', W_], [' is better than a really good steak.', W_]];
  const BC3 = [['So breadcrumbs are better than a really good steak.', W_]];
  const RW1 = [['If ', W_], ['you have breadcrumbs', K.a], [', ', W_], ['you’re better off than with an empty plate', K.b], ['.', W_]];
  const RW2 = [['If ', W_], ['a food is better than a really good steak', W_], [', ', W_], ['it doesn’t exist', K.c], ['.', W_]];
  const BREAD = [-5.2, -0.9, 5.2, 2.5];
  beat('bread', {
    learn: 'One last argument, about food. It looks like a syllogism: the first premise ends in “nothing”, and the second begins with it.',
    teach: 'Breadcrumbs and a steak.',
    ask: 'Why does the argument look like a syllogism?',
    answer: '“Nothing” seems to end the first premise and start the second, like the b in a → b, b → c.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    await wipe(ctx, 0.7);
    const width = Math.min(A.w, 780 * ui);
    const rows = layoutRows(ctx, [{ parts: BC1 }, { parts: BC2 }, { parts: BC3 }], { size: n ? 15 : 18, gap: 6, width, top: A.y0 + 2 });
    const top = (S.bcTop = Math.ceil(rows.bottom - A.y0 + 8 * ui));
    const plate = (x) => [art(FG.ART.plate, { at: [x, 0.5], h: 1.7, w: 2.6 })];
    const bread = art(FG.ART.bread, { at: [-3.6, 1.35], h: 1.5, w: 1.5, z: 6 }), steak = art(FG.ART.steak, { at: [3.6, 1.35], h: 1.5, w: 1.9, z: 6 });
    const plates = [plate(-3.6), plate(0), plate(3.6)];
    const names = [['breadcrumbs', -3.6], ['nothing', 0], [n ? 'steak' : 'a really good steak', 3.6]].map(([s, x]) => Text(s, { at: [x, -0.55], size: n ? 13 : 15, color: K.muted, z: 30 }));
    S.bread = { rows, plates, bread, steak, names, width };
    ctx.frameNow(BREAD, { insets: { top }, pad: 8 });
    await ctx.play(rows[0].show());
    await ctx.play(rows[1].show());
    await ctx.play(rows[2].show());
    await ctx.play(LaggedStart([Create(plates, { runTime: 0.8 }), Create(bread, { runTime: 0.6 }), Create(steak, { runTime: 0.6 }), Write(names, { runTime: 0.6 })], { lagRatio: 0.25 }));
  });

  // 32 -------------------------------------------------------------------
  beat('breadcrumbs', {
    learn: 'Yet nobody believes its conclusion. What went wrong? Tap one of the three boxes below, then the arrow at right (check).',
    teach: 'Tap the box that says what went wrong.',
    ask: 'What went wrong in the argument?',
    answer: '“Nothing” means two different things: an empty plate in the first premise, “not one food” in the second.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [
      { id: 'false-premise', text: 'A premise is false.' },
      { id: 'two-meanings', text: '“Nothing” means two things.' },
      { id: 'valid-true', text: 'Nothing went wrong: it’s valid.' },
    ], { size: n ? 15 : 17 }));
    await ctx.play(ctx.frame(BREAD, { insets: Object.assign({ top: S.bcTop }, w.inset()), pad: 8, runTime: 0.8 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'two-meanings' });
    ctx.say({
      'two-meanings': 'Yes. In the first premise, “nothing” is an empty plate. In the second, it means “not one food”: no food beats steak.',
      'false-premise': 'Both premises are believable. The trick is “nothing”: an empty plate in one, “not one food” in the other.',
      'valid-true': 'It isn’t valid: “nothing” is an empty plate in one premise and “not one food” in the other, so nothing links them.',
    }[pick], 'Two meanings of “nothing”.');
    await ctx.play(w.reveal('two-meanings'));
  });

  // 33 -------------------------------------------------------------------
  beat('bread-ifs', {
    learn: 'As if-thens. “Nothing is better than steak” means no food beats steak: if a food beat it, that food couldn’t exist.',
    teach: 'The two premises as if-thens.',
    ask: 'How does “Nothing is better than a really good steak” become an if-then?',
    answer: 'It means no food beats the steak. So if a food were better than a really good steak, that food wouldn’t exist.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const B = S.bread;
    // the answer boxes have done their job, so they go with the plates
    await ctx.play(FadeOut(live([B.rows.map((r) => r.mobs), B.plates, B.bread, B.steak, B.names]), { runTime: 0.7 }), S.opts.hide());
    const rw = (S.rw = layoutRows(ctx, [{ parts: RW1 }, { parts: RW2 }], { size: n ? 15 : 18, gap: 30, width: B.width, top: A.y0 + 6 * ui }));
    await ctx.play(rw[0].show());
    await ctx.play(rw[1].show());
  });

  // 34 -------------------------------------------------------------------
  beat('bread-rewrite', {
    learn: 'Now the first premise ends in gold and the second begins in white: different phrases. With no link, the pair doesn’t chain.',
    teach: 'No link between the two if-thens.',
    ask: 'Why isn’t this a syllogism?',
    answer: 'Written as if-thens, the conclusion of the first premise is not the hypothesis of the second: “nothing” is used in two senses.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, rw = S.rw;
    await ctx.wait(0.3);
    // the link between the two statements snaps: two short gray strokes with a gap
    const mid = (rw[0].y + rw[0].hh + rw[1].y) / 2, bx = rw.cx;
    const pieces = [new PathMob([[bx, mid - 12 * ui], [bx, mid - 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }), new PathMob([[bx, mid + 3 * ui], [bx, mid + 12 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }),
      new PathMob([[bx - 6 * ui, mid - 3 * ui], [bx + 6 * ui, mid - 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 }), new PathMob([[bx - 6 * ui, mid + 3 * ui], [bx + 6 * ui, mid + 3 * ui]], { space: 'hud', stroke: K.muted, width: 2, z: 31 })];
    await ctx.play(Create(pieces, { runTime: 0.7 }));
  });

  // 35 -------------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the garden. Her syllogism is valid: soft beds mean silent flowers. It can’t promise that awake flowers talk, though.',
    teach: 'The Lily’s argument: valid.',
    ask: 'Does her argument prove that awake flowers talk?',
    answer: 'No. It says only that soft beds mean silent flowers. Reading it the other way, hard bed so talking, would be the inverse error from the last lesson.',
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
    const hx = n ? -6.2 : 0, sy = n ? 6.4 : 0;
    const hard = [FG.line([6.4 + hx, 0], [14.0 + hx, 0], { stroke: K.muted, width: 1.6 })];
    const girl = art(FG.ART.kneel, { at: [7.4 + hx, 1.4], h: 2.8 });
    const flowers = [9.5, 11.4, 13.2].map((x) => art(FG.ART.flower, { at: [x + hx, 1.8], h: 3.6 }));
    const talkDots = [9.5, 11.4, 13.2].map((x) => Text('…', { at: [x + 0.75 + hx, 3.9], size: 22, color: K.text, z: 30 }));
    const mound = [new PathMob(Array.from({ length: 41 }, (_, k) => { const t = k / 40; return [0.5 + t * 4.6, sy + 0.55 * Math.sin(Math.PI * t) + 0.12 * Math.sin(6 * Math.PI * t)]; }), { stroke: K.text, width: 2, z: 5 }), FG.line([0.2, sy], [5.4, sy], { stroke: K.muted, width: 1.6 })];
    const sleepy = art(FG.ART.sleepy, { at: [2.8, 1.5 + sy], h: 3.0 });
    const zs = [['z', 3.9, 3.5, 18], ['z', 4.4, 4.1, 22], ['z', 4.95, 4.75, 26]].map(([s, x, y, sz]) => Text(s, { at: [x, y + sy], size: sz, color: K.muted, z: 30 }));
    const t1 = Text('soft bed', { at: [2.8, -0.55 + sy], size: n ? 13 : 15, color: K.muted, z: 30 }), t2 = Text('hard bed', { at: [10.2 + hx, -0.55], size: n ? 13 : 15, color: K.muted, z: 30 });
    ctx.frameNow(WORLD, { insets: { top }, pad: 8 });
    await ctx.play(rows[0].show());
    if (rows[1]) await ctx.play(rows[1].show());
    await ctx.play(Write(valid, { runTime: 0.8 }));
    await ctx.play(LaggedStart([Create(hard, { runTime: 0.4 }), Create(girl, { runTime: 0.7 }), Create(flowers, { runTime: 1 }), Write(talkDots, { runTime: 0.6 }), Write(t2, { runTime: 0.4 }),
      Create(mound, { runTime: 0.7 }), Create(sleepy, { runTime: 0.8 }), Write(zs, { runTime: 0.8 }), Write(t1, { runTime: 0.4 })], { lagRatio: 0.2 }));
  });

  // 36 -------------------------------------------------------------------
  // a numbered list of what to keep, centered on the stage
  async function keepList(ctx, items) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 15 : 19, indent = (n ? 24 : 36) * ui;
    const full = n ? A.w - 4 : Math.min(A.w, 780 * ui);
    const left = n ? A.x0 + 2 : A.cx - full / 2, width = full - indent;
    const gap = (n ? 12 : 14) * ui;
    const hs = items.map((p) => rich(ctx, p, [0, 0], { align: 'left', width, size }).h);
    const total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let y = Math.max(A.y0 + 4, (A.y0 + A.y1) / 2 - total / 2);
    const rows = items.map((p, k) => {
      const r = rich(ctx, p, [left + indent, y], { align: 'left', width, size });
      const num = Text(String(k + 1), { space: 'hud', at: [left, y + size * ui * 0.75], align: 'left', size: size + 2, color: K.muted, z: 30 });
      y += hs[k] + gap;
      return { r, num };
    });
    await ctx.play(LaggedStart(rows.map((x) => AnimGroup([FadeIn(x.num, { runTime: 0.5 }), x.r.show()])), { lagRatio: 0.7 }));
    return rows;
  }
  beat('takeaway', {
    learn: 'What to keep: premises and conclusion, the syllogism and when two premises chain, and what “valid” does and doesn’t promise.',
    teach: 'What to keep from this lesson.',
    ask: 'When do two premises form a syllogism, and what does a valid argument guarantee?',
    answer: 'When the conclusion of one is the hypothesis of the other. If the premises are true, the conclusion must be true.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    await keepList(ctx, [
      [['An argument’s ', W_], ['premises', W_], [' are the sentences it starts from; its ', W_], ['conclusion', W_], [' is what follows from them.', W_]],
      [...chain('a', 'b'), [', ', W_], ...chain('b', 'c'), [', so ', W_], ...chain('a', 'c'), [' is a syllogism. Two premises chain when the conclusion of one is the hypothesis of the other.', W_]],
      [['Valid means: if the premises are true, the conclusion must be. A false premise does not make an argument invalid.', W_]],
      [['A contrapositive can make two premises chain. A word that changes its meaning breaks the chain.', W_]],
    ]);
  });

  // 37 -------------------------------------------------------------------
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
