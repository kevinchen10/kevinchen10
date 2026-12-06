// "A Deductive System": the opening quote, then 40 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Written for a first-time reader: every picture is on screen before it is named or asked about, each name gets its own
// beat after the picture, and each guess is set up by a beat that shows what the guess is about.
// Colors: undefined terms are lavender, postulates teal, theorems gold, definitions white, the supposition in an indirect proof
// periwinkle; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Dice rules and outcomes are plain white words. A beat that changes the whole picture wipes the stage itself, and the
// beats in between only add to what the beat before left (kept in S), so replaying the beats up to any step always rebuilds
// the same picture. Everything is drawn in screen pixels, placed inside the free area the player leaves.
(function (root) {
  const { Text, Dot, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Shift, MoveAlong, Anim, Track } = E;
  const { K, ART, hart, hline, hpath, hbox, rectPts, arrow, die } = root.FIG;
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const live = (list) => list.flat(Infinity).filter(Boolean);
  // the free part of the stage in px, between the side zones and the caption and top bands (ex: more px taken at the top or bottom)
  function area(ctx, ex = {}) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    const x0 = i.left + 8, x1 = w - i.right - 8, y0 = i.top + 6 + (ex.top || 0), y1 = h - i.bottom - 6 - (ex.bottom || 0);
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const measure = (ctx, s, size, width) => W.measure(s, { size: size * ctx.uiScale, width });
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, color: K.text, size: 16, z: 30 }, o));
  const to = (m, props, runTime = 0.6) => Transform(m, props, { runTime });
  const show = (list, runTime = 0.5, lag = 0.15) => LaggedStart(live([list]).map((m) => FadeIn(m, { runTime })), { lagRatio: lag });
  const drawAll = (list, runTime = 0.7, lag = 0.15) => LaggedStart(live([list]).map((m) => Create(m, { runTime })), { lagRatio: lag });
  // the band a row of answer boxes will take, read before the boxes exist: a throwaway widget is built, measured and removed
  function optionsInset(ctx, items, opts) {
    const probe = W.options(ctx.scene, items, opts);
    const inset = probe.inset();
    probe.destroy();
    return inset;
  }
  // a labeled box: a frame and one or two lines of words centered in it
  function card(ctx, cx, cy, w, h, word, def, o = {}) {
    const n = ctx.narrow;
    const frame = hbox(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, { stroke: o.stroke || K.text, width: 2, z: 6 });
    const wd = T(word, [cx, def || o.blank ? cy - h * 0.2 : cy], { size: o.size || (n ? 18 : 22), color: o.color || K.text });
    const df = def ? T(def, [cx, cy + h * 0.2], { size: n ? 12.5 : 15, color: '#cccccc', width: w - 14 }) : (o.blank ? T('… cycle …', [cx, cy + h * 0.2], { size: n ? 12.5 : 15, color: K.muted }) : null);
    return { frame, word: wd, def: df, mobs: live([frame, wd, df]), cx, cy, w, h };
  }
  const drawCard = (c) => AnimGroup([Create(c.frame, { runTime: 0.8 }), Write(live([c.word, c.def]), { runTime: 0.9 })]);

  // ---------------------------------------------------------------- the ecology loop (the hook, and the resolve)
  const LOOP = [['ecology', null], ['cycle', 'a circle of repeating events'], ['circle', 'a round cycle']];
  // positions of the three entries, the way back, and the place a block of known words will go
  function loopLayout(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, A = area(ctx);
    const readerH = (n ? 72 : 96) * ui, blockH = (n ? 40 : 44) * ui;
    const L = { n, ui, readerH, blockH };
    if (!n) {
      const gap = 64 * ui, cw = Math.min(260 * ui, (A.w - 2 * gap) / 3), ch = 86 * ui;
      const total = readerH + 14 * ui + ch + 64 * ui + blockH;
      const top = Math.max(A.y0, A.cy - total / 2);
      L.cw = cw; L.ch = ch;
      L.reader = [A.cx, top + readerH / 2];
      const cy = top + readerH + 14 * ui + ch / 2;
      L.centers = [0, 1, 2].map((k) => [A.cx + (k - 1) * (cw + gap), cy]);
      const rb = cy + ch / 2;
      L.back = [[L.centers[2][0], rb], [L.centers[2][0], rb + 30 * ui], [L.centers[1][0], rb + 30 * ui], [L.centers[1][0], rb]];
      L.block = [L.centers[2][0], rb + 64 * ui + blockH / 2];
      L.blockW = cw;
      L.down = [[L.centers[2][0], rb], [L.centers[2][0], rb + 64 * ui - 3]];
      L.dotPath = [L.centers[0], L.centers[1], L.centers[2], L.back[1], L.back[2], L.centers[1], L.centers[2]];
      L.nameAt = [A.cx, rb + 30 * ui + 26 * ui];
    } else {
      const cw = Math.min(A.w - 34 * ui, 232 * ui), ch = 58 * ui, gv = 36 * ui;
      const total = readerH + 10 * ui + 3 * ch + 2 * gv + gv + blockH;
      const top = Math.max(A.y0, A.cy - total / 2);
      const cx = A.cx - 12 * ui;
      L.cw = cw; L.ch = ch;
      L.reader = [cx, top + readerH / 2];
      const y0 = top + readerH + 10 * ui + ch / 2;
      L.centers = [0, 1, 2].map((k) => [cx, y0 + k * (ch + gv)]);
      const xr = cx + cw / 2;
      L.back = [[xr, L.centers[2][1]], [xr + 22 * ui, L.centers[2][1]], [xr + 22 * ui, L.centers[1][1]], [xr, L.centers[1][1]]];
      const rb = L.centers[2][1] + ch / 2;
      L.block = [cx, rb + gv + blockH / 2];
      L.blockW = cw;
      L.down = [[cx, rb], [cx, rb + gv - 3]];
      L.dotPath = [L.centers[0], L.centers[1], L.centers[2], L.back[1], L.back[2], L.centers[1], L.centers[2]];
      L.nameAt = [cx, rb + gv + blockH / 2];
    }
    L.link = (k) => {
      const a = L.centers[k], b = L.centers[k + 1], h = L.ch / 2 + 3;
      return L.n ? [[a[0], a[1] + h], [b[0], b[1] - h - 2]] : [[a[0] + L.cw / 2 + 3, a[1]], [b[0] - L.cw / 2 - 5, b[1]]];
    };
    return L;
  }
  function buildLoop(ctx) {
    const L = loopLayout(ctx), ui = ctx.uiScale;
    const cards = LOOP.map(([w, d], k) => card(ctx, L.centers[k][0], L.centers[k][1], L.cw, L.ch, w, d, { blank: d === null }));
    const links = [0, 1].map((k) => arrow(L.link(k), { ui }));
    const back = arrow(L.back, { ui });
    const reader = [...hart(ART.reader, { at: L.reader, h: L.readerH, w: L.readerH * 1.15 })];
    return { L, cards, links, back, reader };
  }

  // 2 ---------------------------------------------------------------
  const S = {};
  beat('dictionary', {
    learn: 'Someone wants to know what “ecology” means. Its dictionary entry (shortened here) uses the word “cycle”, so they look up “cycle”.',
    teach: 'Looking up “ecology” in a dictionary.',
    ask: 'Why does the reader look up “cycle” next?',
    answer: 'The definition of “ecology” uses the word “cycle”, and the reader doesn’t know what “cycle” means.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    await wipe(ctx, 0.5);
    ctx.say();
    const lp = (S.loop = buildLoop(ctx));
    await ctx.play(drawAll(lp.reader, 0.6, 0.12));
    await ctx.play(drawCard(lp.cards[0]));
    await ctx.play(Create(lp.links[0], { runTime: 0.6 }));
    await ctx.play(drawCard(lp.cards[1]));
  });

  // 3 ---------------------------------------------------------------
  beat('loop', {
    learn: '“Cycle” is defined with the word “circle”, so they look up “circle”. Its entry uses “cycle” again, so the trail leads back to “cycle”.',
    teach: 'The entries lead back to “cycle”.',
    ask: 'Did the reader learn what “ecology” means?',
    answer: 'No: “circle” sends them back to “cycle”, which sends them to “circle” again, so they never learn what any of the three words mean.',
  }, async (ctx) => {
    ctx.say();
    const { L, cards, links, back } = S.loop;
    await ctx.play(Create(links[1], { runTime: 0.6 }));
    await ctx.play(drawCard(cards[2]));
    await ctx.play(Create(back, { runTime: 1.0 }));
    // a dot runs once around the loop
    const dot = new Dot(L.dotPath[0], { space: 'hud', r: 6, style: { fill: K.text, stroke: 'none' }, z: 40 });
    await ctx.play(FadeIn(dot, { runTime: 0.3 }));
    await ctx.play(MoveAlong(dot, L.dotPath, { runTime: 4.2, rateFunc: E.rate.smooth }));
    await ctx.play(FadeOut(dot, { runTime: 0.4 }));
  });

  // 4 ---------------------------------------------------------------
  beat('circular', {
    learn: 'Definitions that lead back to a word already looked up are *circular*. Follow them as long as you like: you never learn the first word.',
    teach: 'Circular definitions.',
    ask: 'What makes a set of definitions circular?',
    answer: 'Following them leads back to a word you already looked up, so you never reach a word you already understand.',
  }, async (ctx) => {
    ctx.say();
    const { L, links, back } = S.loop, n = ctx.narrow;
    const name = (S.loopName = T('circular definitions', L.nameAt, { size: n ? 16 : 19 }));
    await ctx.play(LaggedStart([...links, back].map((a) => E.ShowPassingFlash(a, { color: K.text, runTime: 0.9 })), { lagRatio: 0.6 }));
    await ctx.play(Write(name, { runTime: 0.9 }));
  });

  // 5 ---------------------------------------------------------------
  const IT_OPTS = [
    { id: 'keep', text: 'Yes, if I keep looking.' },
    { id: 'known', text: 'Not unless I already know some words.' },
  ];
  // the two Italian entries, the arrows between them, and the block of known words, laid out above the answer boxes
  function italianLayout(ctx, inset) {
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx, inset);
    const names = [['sorprendere', 'meravigliare'], ['meravigliare', 'sorprendere']];
    const labelH = (n ? 20 : 24) * ui, bookH = (n ? 44 : 56) * ui;
    let cards, arrows, block, lines, lab;
    if (!n) {
      const gap = 120 * ui, cw = Math.min(250 * ui, (A.w - gap) / 2 - 10), ch = 80 * ui;
      const total = Math.max(bookH, labelH) + 18 * ui + ch + 74 * ui + 44 * ui;
      const top = Math.max(A.y0, A.cy - total / 2);
      const cy = top + Math.max(bookH, labelH) + 18 * ui + ch / 2;
      const xs = [A.cx - (cw + gap) / 2, A.cx + (cw + gap) / 2];
      cards = names.map(([wd, df], k) => card(ctx, xs[k], cy, cw, ch, wd, df, { size: 20 }));
      const ya = cy - 14 * ui, yb = cy + 14 * ui, xa = xs[0] + cw / 2 + 4, xb = xs[1] - cw / 2 - 4;
      arrows = [arrow([[xa, ya], [xb, ya]], { ui }), arrow([[xb, yb], [xa, yb]], { ui })];
      const by = cy + ch / 2 + 74 * ui + 22 * ui;
      block = [A.cx, by, Math.min(300 * ui, A.w)];
      lines = [hline([A.cx - 30 * ui, by - 22 * ui], [xs[0], cy + ch / 2], { stroke: K.lav, width: 2 }), hline([A.cx + 30 * ui, by - 22 * ui], [xs[1], cy + ch / 2], { stroke: K.lav, width: 2 })];
      lab = [A.cx - 8 * ui, top + Math.max(bookH, labelH) / 2];
    } else {
      const cw = Math.min(A.w - 8, 232 * ui), ch = 62 * ui, gv = 56 * ui;
      const total = bookH + 14 * ui + 2 * ch + gv + 46 * ui + 40 * ui;
      const top = Math.max(A.y0, A.cy - total / 2);
      const y1 = top + bookH + 14 * ui + ch / 2, y2 = y1 + ch + gv;
      cards = names.map(([wd, df], k) => card(ctx, A.cx, k ? y2 : y1, cw, ch, wd, df, { size: 19 }));
      const xl = A.cx - cw / 4, xr = A.cx + cw / 4;
      arrows = [arrow([[xl, y1 + ch / 2 + 3], [xl, y2 - ch / 2 - 5]], { ui }), arrow([[xr, y2 - ch / 2 - 3], [xr, y1 + ch / 2 + 5]], { ui })];
      const by = y2 + ch / 2 + 46 * ui + 20 * ui;
      block = [A.cx, by, cw];
      lines = [hline([A.cx, by - 20 * ui], [A.cx, y2 + ch / 2], { stroke: K.lav, width: 2 })];
      lab = [A.cx - 6 * ui, top + bookH / 2];
    }
    const book = hart(ART.dict, { at: [lab[0] - (n ? 82 : 118) * ui, lab[1]], h: bookH, w: bookH * 0.8 });
    const title = T('an all-Italian dictionary', [lab[0] + (n ? 18 : 30) * ui, lab[1]], { size: n ? 14 : 17, color: K.muted });
    return { cards, arrows, block, lines, book, title };
  }
  beat('italian-dict', {
    learn: 'An all-Italian dictionary defines “sorprendere” as “meravigliare”, and “meravigliare” as “sorprendere”.',
    teach: 'Two Italian words that define each other.',
    ask: 'What does each of the two entries say?',
    answer: '“sorprendere” is defined as “meravigliare”, and “meravigliare” as “sorprendere”.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const n = ctx.narrow;
    const it = (S.it = italianLayout(ctx, optionsInset(ctx, IT_OPTS, { size: n ? 15 : 17 })));
    await ctx.play(AnimGroup([drawAll(it.book, 0.6, 0.1), Write(it.title, { runTime: 0.9 })]));
    await ctx.play(LaggedStart(it.cards.map(drawCard), { lagRatio: 0.35 }));
  });

  // 6 ---------------------------------------------------------------
  beat('italian', {
    learn: 'Suppose you know no Italian at all. Could this dictionary teach you what “sorprendere” means? Pick one of the two answers below.',
    teach: 'Pick one of the two answers below.',
    ask: 'Why can’t the dictionary teach you the word?',
    answer: 'Every definition uses other words; without some starting words you already understand, you only go around in circles.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, it = S.it;
    const w = (S.opts = W.options(ctx.scene, IT_OPTS, { size: n ? 15 : 17 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'known' });
    ctx.say(pick === 'known' ? 'Right. Unless you already know some words, you just go around in circles. (Yellow marks your pick, blue the right answer.)'
      : 'Not quite: without words you already know, definitions just go around in circles. (Yellow is your pick, blue the right answer.)', 'It needs words you already know.');
    await ctx.play(w.reveal('known'));
    await ctx.play(LaggedStart(it.arrows.map((a) => Create(a, { runTime: 0.7 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(it.arrows.map((a) => E.ShowPassingFlash(a, { color: K.text, runTime: 1.1 }))));
    const [bx, by, bw] = it.block, bh = (n ? 40 : 44) * ui;
    const box = hbox(bx - bw / 2, by - bh / 2, bx + bw / 2, by + bh / 2, { stroke: K.lav, width: 2.2, fill: K.lav, fillOpacity: 0.12 });
    const bt = T('a word you already know', [bx, by], { size: n ? 14 : 17, color: K.lav, width: bw - 12 });
    await ctx.play(AnimGroup([FadeIn(box, { runTime: 0.7, shift: [0, 16] }), Write(bt, { runTime: 0.9 })]));
    await ctx.play(drawAll(it.lines, 0.7, 0.2));
  });

  // 14 --------------------------------------------------------------
  const CARDS = [
    { id: 'c1', tag: 'finance charge', text: 'A “finance charge” is what you pay each time a new advance goes on your account.' },
    { id: 'c2', tag: 'limit rule', text: 'If your balance goes past your credit limit, you are charged a fee.' },
    { id: 'c3', tag: 'supercheck', text: 'A “supercheck” is a special check you can write against your credit-card account.' },
    { id: 'c4', tag: 'fee rule', text: 'If a fee is charged to you, it goes onto your new balance.' },
  ];
  const CARD_KEY = { c1: 'def', c2: 'post', c3: 'def', c4: 'post' };
  const THEOREM = 'If you go over your limit, the fee is added to your new balance.';
  // a credit card and its agreement, side by side and centered in `A`
  function cardArt(ctx, A, big) {
    const ui = ctx.uiScale;
    const h = big ? Math.min(150 * ui, A.h * 0.62, A.w / 2.6) : Math.min(110 * ui, A.h * 0.7, A.w / 2.5);
    const left = A.cx - 1.15 * h;
    return [...hart(ART.card, { at: [left + 0.65 * h, A.cy], h: h * 0.8, w: h * 1.3 }), ...hart(ART.agreement, { at: [left + 1.9 * h, A.cy], h, w: h * 0.8 })];
  }
  beat('card', {
    learn: 'Real life has this trouble too. A credit card comes with an agreement that defines its own words, like “finance charge”.',
    teach: 'A credit card and its agreement.',
    ask: 'What kinds of statements would you expect in a credit-card agreement?',
    answer: 'Definitions of its words (what a finance charge or a supercheck is) and rules the customer agrees to.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const art = (S.cardArt = cardArt(ctx, area(ctx), true));
    await ctx.play(drawAll(art, 0.8, 0.1));
  });

  // ---------------------------------------------------------------- two small trees: definitions and statements
  // rows: [[id, ...], ...]; edges: [[from, to], ...]; kind 'words' (text boxes) or 'lines' (a box with two strokes of "text")
  function buildTree(ctx, spec) {
    const ui = ctx.uiScale, n = ctx.narrow, { cx, cy, width, kind } = spec;
    const bh = (n ? 30 : 32) * ui, rowGap = (n ? 38 : 50) * ui, rows = spec.rows;
    const totalH = rows.length * bh + (rows.length - 1) * rowGap;
    const maxCols = Math.max(...rows.map((r) => r.length));
    const gx = (n ? 8 : 14) * ui;
    const bwMax = (n ? 124 : 130) * ui;
    const top = cy - totalH / 2;
    const box = {};
    rows.forEach((r, ri) => {
      const bw = Math.min(bwMax, (width - gx * (r.length - 1)) / r.length);
      const span = Math.min(width, maxCols * Math.min(bwMax, (width - gx * (maxCols - 1)) / maxCols) + (maxCols - 1) * gx);
      r.forEach((id, k) => {
        const x = r.length === 1 ? cx : cx - span / 2 + bw / 2 + k * ((span - bw) / (r.length - 1));
        const y = top + ri * (bh + rowGap) + bh / 2;
        const frame = hbox(x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2, { stroke: K.text, width: 2, z: 6 });
        let label, extra = [];
        if (kind === 'words') label = T(spec.words[id], [x, y], { size: n ? 13.5 : 16 });
        else {
          const lw = bw * 0.62, ly = bh * 0.2;
          extra = [hline([x - lw / 2, y - ly], [x + lw / 2, y - ly], { stroke: K.muted, width: 2, z: 7 }), hline([x - lw / 2, y + ly], [x + lw / 4, y + ly], { stroke: K.muted, width: 2, z: 7 })];
        }
        box[id] = { id, x, y, w: bw, h: bh, frame, label, extra, row: ri };
      });
    });
    const arrows = spec.edges.map(([a, b]) => {
      const p = box[a], q = box[b];
      return { from: a, to: b, mob: arrow([[p.x, p.y + bh / 2 + 3], [q.x, q.y - bh / 2 - 5]], { ui, head: 7, stroke: '#aaaaaa', width: 1.6 }) };
    });
    const T0 = { box, arrows, rows, bh, rowGap, top, bottom: top + totalH };
    T0.all = () => live([Object.values(box).map((b) => [b.frame, b.label, b.extra]), arrows.map((a) => a.mob)]);
    T0.rowMobs = (ri) => live(Object.values(box).filter((b) => b.row === ri).map((b) => [b.frame, b.label, b.extra]));
    T0.arrowsInto = (ri) => arrows.filter((a) => box[a.to].row === ri).map((a) => a.mob);
    T0.recolor = (ri, color) => Object.values(box).filter((b) => b.row === ri).flatMap((b) => [to(b.frame, { stroke: color }, 0.8), b.label && to(b.label, { color }, 0.8), ...b.extra.map((e) => to(e, { stroke: color }, 0.8))]).filter(Boolean);
    return T0;
  }
  const WORD_TREE = {
    kind: 'words',
    rows: [['supercheck', 'charge'], ['check', 'account', 'advance'], ['money', 'pay']],
    words: { supercheck: 'supercheck', charge: 'finance charge', check: 'check', account: 'account', advance: 'advance', money: 'money', pay: 'pay' },
    edges: [['supercheck', 'check'], ['supercheck', 'account'], ['charge', 'account'], ['charge', 'advance'], ['check', 'money'], ['account', 'money'], ['account', 'pay'], ['advance', 'pay']],
  };
  const STATEMENT_TREE = {
    kind: 'lines',
    rows: [['p'], ['q', 'r'], ['a', 'b', 'c']],
    edges: [['p', 'q'], ['p', 'r'], ['q', 'a'], ['q', 'b'], ['r', 'b'], ['r', 'c']],
  };
  // where the two trees sit: side by side on a wide stage, one above the other on a narrow one
  function treeSpots(ctx) {
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    if (!n) {
      const width = Math.min(A.w / 2 - 28 * ui, 440 * ui);
      return { width, wordCenter: [A.cx, A.cy - 10 * ui], stmt: [A.x0 + A.w * 3 / 4, A.cy - 10 * ui], shift: [-A.w / 4, 0], A };
    }
    const width = Math.min(A.w, 250 * ui);
    return { width, wordCenter: [A.cx, A.cy], stmt: [A.cx, A.y0 + A.h * 3 / 4 - 8 * ui], shift: [0, -A.h / 4 - 8 * ui], A };
  }
  // a tree draws on row by row, top down, each row's arrows first
  async function growRows(ctx, tr) {
    for (let ri = 0; ri < tr.rows.length; ri++) {
      const calls = [];
      if (ri > 0) calls.push(drawAll(tr.arrowsInto(ri), 0.7, 0.08));
      calls.push(LaggedStart(Object.values(tr.box).filter((b) => b.row === ri).map((b) => AnimGroup([Create(b.frame, { runTime: 0.6 }), b.label && Write(b.label, { runTime: 0.7 }), ...b.extra.map((e) => Create(e, { runTime: 0.6 }))].filter(Boolean))), { lagRatio: 0.2 }));
      await ctx.play(AnimGroup(calls));
    }
  }
  // the bottom row takes its color and its name
  async function nameRow(ctx, tr, ri, color, labelMob) {
    await ctx.play(AnimGroup([...tr.recolor(ri, color), Write(labelMob, { runTime: 1 })]));
  }

  // 7 ---------------------------------------------------------------
  beat('words-tree', {
    learn: 'Some words, or *terms*, from the agreement. Each arrow points from a word to the simpler words used to define it.',
    teach: 'Follow each word’s arrows downward.',
    ask: 'Which words are the bottom words defined with?',
    answer: 'They aren’t defined here: they are the simplest words, with no arrows leaving them.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const sp = treeSpots(ctx);
    const tr = (S.words = buildTree(ctx, Object.assign({ cx: sp.wordCenter[0], cy: sp.wordCenter[1], width: sp.width }, WORD_TREE)));
    await growRows(ctx, tr);
  });

  // 7b -----------------------------------------------------------------
  beat('supercheck', {
    learn: 'Look at “supercheck”, a special check you write against your card account. Its two arrows point to “check” and “account”.',
    teach: 'Follow the two arrows from “supercheck”.',
    ask: 'Which words is “supercheck” defined with?',
    answer: '“check” and “account”: its two arrows point to them.',
  }, async (ctx) => {
    ctx.say();
    const tr = S.words;
    await ctx.play(Indicate([tr.box.supercheck.frame, tr.box.supercheck.label], { scale: 1.15, runTime: 0.8 }));
    await ctx.play(LaggedStart(tr.arrows.filter((a) => a.from === 'supercheck').map((a) => E.ShowPassingFlash(a.mob, { color: K.text, runTime: 0.9 })), { lagRatio: 0.4 }));
  });

  // 8 ---------------------------------------------------------------
  beat('undefined', {
    learn: 'Each word is defined by simpler ones, and that can’t go on forever. So the bottom words get no definition: *undefined terms*.',
    teach: 'The bottom words: undefined terms.',
    ask: 'Why leave some words undefined?',
    answer: 'Otherwise the chain of definitions never ends, or goes around in circles. Every other word can be defined from the undefined ones and from words defined earlier.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, sp = treeSpots(ctx), tr = S.words;
    const lab = (S.wordLab = T('undefined terms', [sp.wordCenter[0], tr.bottom + (n ? 22 : 28) * ui], { size: n ? 15 : 19, color: K.lav }));
    await nameRow(ctx, tr, 2, K.lav, lab);
  });

  // 9 ---------------------------------------------------------------
  beat('proofs', {
    learn: 'Proofs have the same problem. Each box is a statement (gray strokes stand for its words); arrows point to what it is proved from.',
    teach: 'Follow each statement’s arrows.',
    ask: 'What does an arrow from one statement to another mean?',
    answer: 'The first statement is proved from the second one (and from the others its arrows point to).',
  }, async (ctx) => {
    ctx.say();
    const sp = treeSpots(ctx);
    await ctx.play(Shift([...S.words.all(), S.wordLab], sp.shift, { runTime: 1 }));
    const st = (S.stmt = buildTree(ctx, Object.assign({ cx: sp.stmt[0], cy: sp.stmt[1], width: sp.width }, STATEMENT_TREE)));
    await growRows(ctx, st);
  });

  // 10 --------------------------------------------------------------
  beat('postulates', {
    learn: 'Each statement is proved from others, and that can’t go on forever. So the bottom statements are accepted without proof: *postulates*.',
    teach: 'The bottom row: postulates.',
    ask: 'What is a postulate?',
    answer: 'A statement we accept as true without proving it.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, sp = treeSpots(ctx), st = S.stmt;
    const lab = T('postulates: accepted without proof', [sp.stmt[0], st.bottom + (n ? 24 : 30) * ui], { size: n ? 14 : 18, color: K.a, width: Math.min(sp.width, n ? 240 : 360) });
    await nameRow(ctx, st, 2, K.a, lab);
  });

  // ---------------------------------------------------------------- the building of a deductive system
  const SIZES = [['undefined terms', K.lav], ['postulates', K.a], ['definitions', K.text], ['theorems', K.b]];
  // blocks: [id, kind, col0, col1, row]
  const BLOCKS = [['u1', 'u', 0, 0, 0], ['u2', 'u', 1, 1, 0], ['u3', 'u', 2, 2, 0], ['p1', 'p', 3, 3, 0], ['p2', 'p', 4, 4, 0], ['p3', 'p', 5, 5, 0],
    ['d1', 'd', 0, 1, 1], ['d2', 'd', 2, 2, 1], ['t1', 't', 3, 4, 1], ['t2', 't', 2, 3, 2]];
  const KIND_COLOR = { u: K.lav, p: K.a, d: K.text, t: K.b };
  function buildingLayout(ctx) {
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const L = { n, ui, A };
    if (!n) {
      const bw = Math.min(A.w * 0.52, 470 * ui), bh = Math.min(54 * ui, (A.h - 20 * ui) / 3.4);
      const total = 3 * bh, left = A.x0 + (A.w - bw - 50 * ui - 220 * ui) / 2;
      L.x0 = Math.max(A.x0, left); L.bw = bw; L.bh = bh; L.base = A.cy + total / 2;
      L.titleAt = [L.x0 + bw + 50 * ui + 4 * ui, A.cy - 62 * ui]; L.titleAlign = 'left'; L.titleSize = 28;
      L.legendX = L.x0 + bw + 50 * ui + 4 * ui; L.legendY = A.cy - 20 * ui; L.legendStep = 30 * ui;
    } else {
      const bw = Math.min(A.w, 260 * ui), bh = Math.min(44 * ui, (A.h - 120 * ui) / 3);
      const total = 36 * ui + 14 * ui + 3 * bh + 16 * ui + 4 * 26 * ui;
      const top = Math.max(A.y0, A.cy - total / 2);
      L.x0 = A.cx - bw / 2; L.bw = bw; L.bh = bh;
      L.titleAt = [A.cx, top + 16 * ui]; L.titleAlign = 'center'; L.titleSize = 24;
      L.base = top + 36 * ui + 14 * ui + 3 * bh;
      L.legendX = A.cx - 70 * ui; L.legendY = L.base + 16 * ui + 12 * ui; L.legendStep = 26 * ui;
    }
    return L;
  }
  // the blocks, each a frame filled lightly with its color
  function buildBlocks(ctx, L) {
    const u = L.bw / 6, g = 2.5, out = {};
    for (const [id, kind, c0, c1, row] of BLOCKS) {
      const x0 = L.x0 + c0 * u + g, x1 = L.x0 + (c1 + 1) * u - g, y1 = L.base - row * L.bh - g, y0 = y1 - L.bh + 2 * g;
      const col = KIND_COLOR[kind];
      out[id] = { id, kind, row, mob: hbox(x0, y0, x1, y1, { stroke: col, width: 2.2, fill: col, fillOpacity: kind === 'd' ? 0.1 : 0.2, z: 6 }), x0, x1, y0, y1 };
    }
    return out;
  }
  // one legend row per kind of piece: a small block of its color and its name
  function buildLegend(ctx, L) {
    const n = L.n, ui = L.ui;
    return SIZES.map(([name, col], k) => {
      const x = L.legendX, y = L.legendY + k * L.legendStep;
      const sw = hbox(x, y - 7 * ui, x + 14 * ui, y + 7 * ui, { stroke: col, width: 2, fill: col, fillOpacity: 0.25 });
      const tx = T(name, [x + 22 * ui, y], { size: n ? 14 : 18, color: col, align: 'left' });
      return [sw, tx];
    });
  }
  async function raiseBlocks(ctx, blocks, order) {
    for (const ids of order) await ctx.play(LaggedStart(ids.map((id) => FadeIn(blocks[id].mob, { runTime: 0.6, shift: [0, 18] })), { lagRatio: 0.15 }));
  }

  // 11 --------------------------------------------------------------
  beat('base', {
    learn: 'Now picture it all as one building of blocks. Undefined terms (lavender) and postulates (teal) go at the bottom: the rest rests on them.',
    teach: 'Watch the blocks rise.',
    ask: 'Why do undefined terms and postulates go at the bottom?',
    answer: 'Nothing comes before them: everything else is built on them. They are the base.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const L = (S.bl = buildingLayout(ctx));
    const blocks = (S.blocks = buildBlocks(ctx, L));
    const legend = (S.legend = buildLegend(ctx, L));
    await raiseBlocks(ctx, blocks, [['u1', 'u2', 'u3']]);
    await ctx.play(show(legend[0], 0.5, 0.1));
    await raiseBlocks(ctx, blocks, [['p1', 'p2', 'p3']]);
    await ctx.play(show(legend[1], 0.5, 0.1));
  });

  // 12 --------------------------------------------------------------
  beat('build', {
    learn: 'On these we build *definitions* (white): each says what a new word means, using undefined terms and earlier definitions.',
    teach: 'Watch the white definition blocks rise.',
    ask: 'What is a definition built from?',
    answer: 'From undefined terms and from words that were defined earlier.',
  }, async (ctx) => {
    ctx.say();
    const blocks = S.blocks, legend = S.legend;
    await raiseBlocks(ctx, blocks, [['d1', 'd2']]);
    await ctx.play(show(legend[2], 0.5, 0.1));
  });

  // 12b -------------------------------------------------------------
  beat('theorems', {
    learn: 'On top go *theorems* (gold): statements proved from postulates, definitions or earlier theorems. Gold, because white means definitions.',
    teach: 'Watch the gold theorem blocks rise.',
    ask: 'What are theorems proved from?',
    answer: 'From postulates, definitions and theorems that were proved earlier.',
  }, async (ctx) => {
    ctx.say();
    const blocks = S.blocks, legend = S.legend;
    await raiseBlocks(ctx, blocks, [['t1'], ['t2']]);
    await ctx.play(show(legend[3], 0.5, 0.1));
  });

  // 13 --------------------------------------------------------------
  beat('system', {
    learn: 'The whole structure is a *deductive system*. “Deductive” means each piece must be true if the pieces under it are, by logic.',
    teach: 'A deductive system.',
    ask: 'What are the four kinds of pieces in a deductive system?',
    answer: 'Undefined terms, definitions, postulates and theorems.',
  }, async (ctx) => {
    ctx.say();
    const L = S.bl;
    const title = T('deductive system', L.titleAt, { size: L.titleSize, align: L.titleAlign });
    await ctx.play(Write(title, { runTime: 1 }));
    await ctx.play(Indicate(Object.values(S.blocks).map((b) => b.mob), { scale: 1.04, runTime: 0.9 }));
  });

  // 15 --------------------------------------------------------------
  // two sentences from an agreement, one of each kind, each in a frame with what it is called
  beat('card-kinds', {
    learn: 'A sentence that says what a word means is a *definition*. A rule we accept without proof is a postulate.',
    teach: 'Compare the two example sentences.',
    ask: 'How can you tell a definition from a postulate?',
    answer: 'A definition says what a new word means. A postulate is a rule about what happens, accepted without proof.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const width = Math.min(A.w, 640 * ui), fs = n ? 15 : 19, ls = n ? 13.5 : 16;
    const rows = [
      { color: K.text, said: 'Your “balance” is the total you owe the card company.', label: 'a definition: it says what the word “balance” means' },
      { color: K.a, said: 'If your card is lost or stolen, you agree to report it right away.', label: 'a postulate: a rule we accept, not a meaning' },
    ];
    const pad = 12 * ui, lh = 26 * ui;
    const hs = rows.map((r) => measure(ctx, r.said, fs, width - 2 * pad).h + 2 * pad);
    const ll = rows.map((r) => measure(ctx, r.label, ls, width).h);
    const total = hs[0] + ll[0] + hs[1] + ll[1] + 2 * 8 * ui + 26 * ui;
    let y = A.y0 + Math.max(0, (A.h - total) / 2);
    const mobs = [];
    rows.forEach((r, k) => {
      const frame = hbox(A.cx - width / 2, y, A.cx + width / 2, y + hs[k], { stroke: r.color, width: 2.2 });
      const t = T(r.said, [A.cx, y + hs[k] / 2], { size: fs, width: width - 2 * pad });
      y += hs[k] + 8 * ui;
      const lab = T(r.label, [A.cx, y + ll[k] / 2], { size: ls, color: r.color, width });
      y += ll[k] + 26 * ui;
      mobs.push([frame, t, lab]);
    });
    void lh;
    for (const [frame, t, lab] of mobs) {
      await ctx.play(AnimGroup([Create(frame, { runTime: 0.7 }), Write(t, { runTime: 1 })]));
      await ctx.play(Write(lab, { runTime: 0.8 }));
    }
  });

  // 16 --------------------------------------------------------------
  beat('card-terms', {
    learn: 'Four sentences come one at a time. Drag each card onto “definition” or “postulate”; a placed card shrinks to a tag.',
    teach: 'Drag to “definition” or “postulate”.',
    ask: 'Which statements are definitions, and which words do they define?',
    answer: 'The first and the third: they define “finance charge” and “supercheck”. The other two are rules: postulates.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    ctx.say();
    const n = ctx.narrow;
    const w = (S.sort = W.sorter(ctx.scene, CARDS, [{ id: 'def', text: 'definition' }, { id: 'post', text: 'postulate' }], { size: n ? 14 : 16 }));
    // the credit card and its agreement, small, above the bins
    S.cardArt = cardArt(ctx, area(ctx, w.inset()), false);
    await ctx.play(drawAll(S.cardArt, 0.6, 0.1));
    await ctx.play(w.show());
    await ctx.ask(w, { default: CARD_KEY });
    const sc = w.score(CARD_KEY);
    ctx.say(sc.right === 4 ? 'Two definitions name things: a finance charge and a supercheck. Two postulates are rules the customer accepts without proof.'
      : 'Blue shows the right bins; yellow tags are your picks. Two definitions say what a word means; the two rules are postulates.', 'Two definitions, two postulates.');
    await ctx.play(w.reveal(CARD_KEY));
  });

  // 17 --------------------------------------------------------------
  beat('card-theorem', {
    learn: 'Link the two postulates: past the limit means a fee, and a fee goes on your balance. Together they prove a theorem.',
    teach: 'Two postulates prove a theorem.',
    ask: 'Which two postulates are linked, and what do they prove?',
    answer: '“Go over the limit, and you are charged a fee” and “a fee goes onto your new balance” prove the theorem: if you go over your credit limit, the fee is added to your new balance.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow;
    const ch = LG.chain(ctx.scene, [
      { id: 'p1', text: 'Postulate: If your balance goes past your credit limit, you are charged a fee.', color: K.a },
      { id: 'p2', text: 'Postulate: If a fee is charged to you, it goes onto your new balance.', color: K.a },
      { id: 'thm', text: `Theorem: ${THEOREM}`, color: K.b },
    ], { layout: n ? 'column' : 'row', place: 'center', size: n ? 14 : 16 });
    await ctx.play(ch.show({ upTo: 'p2' }));
    await ctx.wait(0.5);
    // the two postulates stay and lead to the theorem they prove
    await ctx.play(ch.show());
  });

  // 17 --------------------------------------------------------------
  beat('game', {
    learn: 'A deductive system is a lot like a game. To play American football you learn its words and rules; one rulebook listed 197 rules.',
    teach: 'A game has words and rules.',
    ask: 'What do you have to learn to play a game?',
    answer: 'What its words mean and what its rules are.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const h = Math.min((n ? 96 : 150) * ui, A.h * (n ? 0.26 : 0.55));
    let g1, g2, labAt, labAlign;
    if (!n) { g1 = [A.x0 + A.w * 0.17, A.cy]; g2 = [A.x0 + A.w * 0.47, A.cy - 14 * ui]; labAt = [A.x0 + A.w * 0.64, A.cy - 20 * ui]; labAlign = 'left'; }
    else {
      const top = A.cy - (h * 2 + 120 * ui) / 2;
      g1 = [A.cx, top + h / 2]; g2 = [A.cx, top + h + 20 * ui + h / 2]; labAt = [A.cx, top + 2 * h + 20 * ui + 70 * ui]; labAlign = 'center';
    }
    S.game = { labAt, labAlign };
    const posts = hart(ART.goalposts, { at: g1, h, w: h * 0.9 });
    const ball = hart(ART.ball, { at: [g1[0] + h * 0.46, g1[1] + h * 0.3], h: h * 0.4, w: h * 0.5 });
    const book = hart(ART.rulebook, { at: g2, h: h * 0.9, w: h * 1.3, stroke: K.a });
    const counter = T('0 rules', [g2[0], g2[1] + h * 0.45 + 22 * ui], { size: n ? 24 : 30 });
    await ctx.play(drawAll([...posts, ...ball], 0.7, 0.1));
    await ctx.play(drawAll(book, 0.7, 0.1));
    await ctx.play(FadeIn(counter, { runTime: 0.3 }));
    await ctx.play(Track((a) => { counter.setContent(`${Math.round(197 * a)} rules`); }, { runTime: 2.4, rateFunc: E.rate.smooth }));
  });

  // 18 --------------------------------------------------------------
  beat('game-map', {
    learn: 'A game’s special words are its *terms*: some defined (“touchdown”), basic ones (“ball”) just known. Its rules are like postulates.',
    teach: 'Words are terms; rules are postulates.',
    ask: 'In a deductive system, what plays the part of a game’s rules?',
    answer: 'The postulates. Its terms are the defined words and the undefined terms.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, { labAt, labAlign } = S.game;
    const step = (n ? 30 : 36) * ui;
    const l1 = T('its words: terms, defined or not', labAt, { size: n ? 17 : 21, align: labAlign });
    const l2 = T('its rules: postulates', [labAt[0], labAt[1] + step], { size: n ? 17 : 21, color: K.a, align: labAlign });
    await ctx.play(LaggedStart([Write(l1, { runTime: 0.9 }), Write(l2, { runTime: 0.9 })], { lagRatio: 0.5 }));
  });

  // ---------------------------------------------------------------- two dice and their rules
  // a row of cells that can be tapped: returns the widget and the geometry
  function tapCells(ctx, items, attr) {
    // items: [{ id, x, y, w, h, text }]
    const n = ctx.narrow;
    const frames = items.map((it) => W.rectMob([it.x, it.y, it.w, it.h], { z: 50, attrs: { [attr]: it.id } }));
    const labels = items.map((it) => (it.text ? T(it.text, [it.x + it.w / 2, it.y + it.h / 2], { size: it.size || (n ? 15 : 18), z: 51 }) : null));
    const w = W.choice(ctx.scene, items.map((it, i) => ({ id: it.id, mob: frames[i], label: it.label || it.id })), { pickWidth: 2.5 });
    frames.forEach((f) => { f.set({ opacity: 0, hit: false }); f.el.style.cursor = ''; });
    w.frames = frames; w.labels = labels;
    const on = (i) => { frames[i].set({ opacity: 1, hit: w.locked ? false : 'all' }); frames[i].el.style.cursor = w.locked ? '' : 'pointer'; };
    w.show = () => LaggedStart(items.map((it, i) => AnimGroup(live([
      new Anim({ runTime: 0.05 }, { begin: () => on(i) }),
      Create(frames[i], { runTime: 0.5 }), labels[i] && Write(labels[i], { runTime: 0.5 }),
    ]))), { lagRatio: 0.06 });
    // all at once, already drawn (the cells take the place of a grid already on screen)
    w.showNow = () => new Anim({ runTime: 0.05 }, { begin: () => items.forEach((it, i) => on(i)) });
    return w;
  }
  const shade = (it, color, o = {}) => hpath(rectPts(it.x, it.y, it.x + it.w, it.y + it.h), { closed: true, stroke: o.stroke || 'none', width: o.width || 2.5, fill: color, fillOpacity: o.fillOpacity ?? 0.28, z: 20 });
  // the dice, rolled onto the stage with a short hop and a few faces; they rest showing the given faces
  async function rollDice(ctx, dice, faces) {
    const seq = [[3, 5], [6, 2], [1, 4], [5, 3], [2, 6], faces];
    await ctx.play(FadeIn(dice.flatMap((d) => d.mobs), { runTime: 0.4 }));
    await ctx.play(Track((a) => {
      const k = Math.min(seq.length - 1, Math.floor(a * seq.length));
      dice.forEach((d, i) => { d.show(seq[k][i]); const hop = Math.sin(Math.min(1, a * 1.3) * Math.PI) * 14 * (1 - a) * ctx.uiScale; d.mobs.forEach((m) => { m.offset = [0, -hop]; }); });
    }, { runTime: 1.3, rateFunc: E.rate.linear }));
    dice.forEach((d, i) => { d.show(faces[i]); d.mobs.forEach((m) => { m.offset = [0, 0]; }); });
  }

  // the first dice game: two dice, two rules, and a strip of the sums 2 to 12 below them
  const COVERED = { 2: 'lose', 3: 'lose', 7: 'win', 11: 'win', 12: 'lose' };
  const SUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const R1 = 'Rule 1: on a sum of 7 or 11, you win.', R2 = 'Rule 2: on a sum of 2, 3 or 12, you lose.';
  function sumLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const dsz = (n ? 46 : 58) * ui, fs = n ? 15 : 18;
    const gap = 4 * ui;
    const cell = n ? Math.min(44 * ui, (A.w - 5 * gap) / 6) : Math.min(66 * ui, (A.w - 10 * gap) / 11);
    const labelRow = 22 * ui;
    const rowsN = n ? 2 : 1;
    const stripH = rowsN * (cell + labelRow) + (rowsN - 1) * 8 * ui;
    const rulesH = n ? measure(ctx, R2, fs, A.w).h * 2 + 8 * ui : 0;
    const topH = n ? dsz + 14 * ui + rulesH : Math.max(dsz, 2 * measure(ctx, R1, fs, A.w).h + 10 * ui);
    const total = topH + 26 * ui + stripH;
    const top = Math.max(A.y0, A.cy - total / 2);
    const items = [], pos = {};
    SUMS.forEach((v, i) => {
      let x, y;
      if (!n) { x = A.cx - (11 * cell + 10 * gap) / 2 + i * (cell + gap); y = top + topH + 26 * ui; }
      else {
        const row = i < 6 ? 0 : 1, cols = row ? 5 : 6, k = row ? i - 6 : i;
        x = A.cx - (cols * cell + (cols - 1) * gap) / 2 + k * (cell + gap); y = top + topH + 26 * ui + row * (cell + labelRow + 8 * ui);
      }
      pos[v] = { id: String(v), x, y, w: cell, h: cell, text: String(v), label: `sum ${v}` };
      items.push(pos[v]);
    });
    let dice, rules;
    if (!n) {
      const dx = A.cx - 230 * ui;
      dice = [die([dx, top + topH / 2], dsz, { face: 1 }), die([dx + dsz * 1.4, top + topH / 2], dsz, { face: 1 })];
      const rx = dx + dsz * 2.4 + 20 * ui;
      rules = [T(R1, [rx, top + topH / 2 - 14 * ui], { size: fs + 2, align: 'left' }), T(R2, [rx, top + topH / 2 + 16 * ui], { size: fs + 2, align: 'left' })];
    } else {
      dice = [die([A.cx - dsz * 0.75, top + dsz / 2], dsz, { face: 1 }), die([A.cx + dsz * 0.75, top + dsz / 2], dsz, { face: 1 })];
      const y1 = top + dsz + 14 * ui;
      const h1 = measure(ctx, R1, fs, A.w).h, h2 = measure(ctx, R2, fs, A.w).h;
      rules = [T(R1, [A.cx, y1 + h1 / 2], { size: fs, width: A.w }), T(R2, [A.cx, y1 + h1 + 8 * ui + h2 / 2], { size: fs, width: A.w })];
    }
    return { items, pos, dice, rules };
  }

  // 19 --------------------------------------------------------------
  beat('dice', {
    learn: 'A dice game: roll two dice (one is a die) and add their dots. Two rules decide what happens on a roll. Here 5 + 6 = 11, so by rule 1 you win.',
    teach: 'Two dice and two rules.',
    ask: 'The dice show 5 and 6. What happens?',
    answer: 'The sum is 11, so by rule 1 the player who rolled them wins.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const D = (S.sum = sumLayout(ctx));
    await rollDice(ctx, D.dice, [5, 6]);
    await ctx.play(LaggedStart(D.rules.map((r) => Write(r, { runTime: 1 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(D.rules[0], { scale: 1.1, runTime: 0.9 }));
  });

  // 20 --------------------------------------------------------------
  beat('sufficient', {
    learn: 'The sum of a roll can be any number from 2 to 12. Pick a number in the strip below that neither rule covers.',
    teach: 'Tap a sum in the strip that no rule covers.',
    ask: 'Why are these rules not sufficient?',
    answer: 'They don’t say what happens on a sum of 4, 5, 6, 8, 9 or 10.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, { items, pos } = S.sum;
    const w = (S.sumW = tapCells(ctx, items, 'data-sum'));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: '5' });
    const ok = !COVERED[pick];
    ctx.say(ok ? 'Right. The rules say nothing about 4, 5, 6, 8, 9 or 10 (the blue ?). On those sums, nobody knows what happens.'
      : 'That one is covered. But 4, 5, 6, 8, 9 and 10 aren’t (the blue ?). On those sums, nobody knows what happens.', 'Six sums left out.');
    const words = [], shades = [], qs = [], extra = [];
    for (const v of SUMS) {
      const p = pos[v], cx = p.x + p.w / 2, wy = p.y + p.h + 12 * ui;
      if (COVERED[v]) words.push(T(COVERED[v], [cx, wy], { size: n ? 12.5 : 15 }));
      else { shades.push(shade(p, K.truth)); const q = T('?', [cx, wy], { size: n ? 16 : 20, color: K.truth }); words.push(q); qs.push(q); }
    }
    S.sumQ = qs;
    if (ok) extra.push(W.mark([pos[pick].x + pos[pick].w - 3, pos[pick].y - 4], true, { space: 'hud', size: 20, mobOpts: { z: 60 } }));
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.08 }));
    await ctx.play(AnimGroup([FadeIn(shades, { runTime: 0.7 }), ...extra.map((m) => FadeIn(m, { runTime: 0.5 }))]));
  });

  // 21 --------------------------------------------------------------
  beat('sufficient-name', {
    learn: 'Rules that say what to do in every possible case are called *sufficient*. These two are not sufficient: six sums are missing.',
    teach: 'Not sufficient: six sums left out.',
    ask: 'What does it mean for rules to be sufficient?',
    answer: 'They cover every case: for any roll, some rule says what happens.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.sumQ, { scale: 1.5, runTime: 1.0 }));
  });

  // the second dice game: three rules beside (or above) a six-by-six grid of throws
  const outcome = (r, c) => (r === c ? ['win', 'lose'] : (r + c) % 2 === 0 ? ['lose'] : ['again']);
  const RULES2 = ['Rule 1: on a double, you win.', 'Rule 2: on an even sum, you lose.', 'Rule 3: on an odd sum, roll again.'];
  function gridLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const head = (n ? 18 : 24) * ui, gap = 2 * ui;
    let cell, gx, gy, rulesAt;
    if (!n) {
      cell = Math.min(54 * ui, (A.h - head - 6 * gap) / 6);
      const gw = head + 6 * cell + 5 * gap, ruleW = 300 * ui, tot = ruleW + 40 * ui + gw;
      const left = A.cx - tot / 2;
      gx = left + ruleW + 40 * ui + head; gy = A.cy - (head + 6 * cell + 5 * gap) / 2 + head;
      rulesAt = { x: left, y: A.cy - 52 * ui, step: 34 * ui, align: 'left', width: ruleW };
    } else {
      cell = Math.min(44 * ui, (A.w - head - 5 * gap) / 6);
      const rulesH = 3 * 24 * ui;
      const tot = rulesH + 26 * ui + head + 6 * cell + 5 * gap;
      const top = Math.max(A.y0, A.cy - tot / 2);
      gx = A.cx - (head + 6 * cell + 5 * gap) / 2 + head;
      gy = top + rulesH + 26 * ui + head;
      rulesAt = { x: A.cx, y: top + 12 * ui, step: 24 * ui, align: 'center', width: A.w };
    }
    const items = [], pos = {};
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
      const it = { id: `${r}-${c}`, x: gx + (c - 1) * (cell + gap), y: gy + (r - 1) * (cell + gap), w: cell, h: cell, text: null, label: `first die ${r}, second die ${c}` };
      pos[it.id] = it; items.push(it);
    }
    const gw6 = 6 * cell + 5 * gap;
    return { n, ui, head, gap, cell, gx, gy, gw6, rulesAt, items, pos };
  }

  // 22 --------------------------------------------------------------
  beat('rules2', {
    learn: 'A second game, with three new rules that replace the old ones. A *double* is a roll where both dice show the same number, like 3 and 3.',
    teach: 'Read the new rules; spot a double.',
    ask: 'Is a 4 and a 4 a double? What about a 4 and a 5?',
    answer: 'A 4 and a 4 is a double: both dice match. A 4 and a 5 is not.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const G = (S.grid = gridLayout(ctx)), n = G.n, ui = G.ui;
    const fs = n ? 14.5 : 17;
    const rules = RULES2.map((s, k) => T(s, [G.rulesAt.x, G.rulesAt.y + k * G.rulesAt.step], { size: n ? fs : fs + 2, align: G.rulesAt.align, width: G.rulesAt.align === 'left' ? G.rulesAt.width : null }));
    // a double, drawn where the grid will go
    const dsz = (n ? 44 : 56) * ui, cx = G.gx + G.gw6 / 2, cy = G.gy + G.gw6 / 2;
    const pair = [die([cx - dsz * 0.7, cy], dsz, { face: 3 }), die([cx + dsz * 0.7, cy], dsz, { face: 3 })];
    S.pair = pair.flatMap((d) => d.mobs);
    S.rules2 = rules;
    await ctx.play(LaggedStart(rules.map((r) => Write(r, { runTime: 0.9 })), { lagRatio: 0.4 }));
    await ctx.play(FadeIn(S.pair, { runTime: 0.6 }));
    await ctx.play(Indicate(rules[0], { scale: 1.1, runTime: 0.8 }));
  });

  // 23 --------------------------------------------------------------
  beat('grid', {
    learn: 'Each square is one roll: its row is the first die, its column the second. This one is a 2 and a 5: 2 + 5 = 7, an odd sum, so roll again.',
    teach: 'Each square of the grid is one roll.',
    ask: 'Which square is a first die of 4 and a second die of 1?',
    answer: 'The square in row 4, column 1. Its sum, 5, is odd, so the player rolls again.',
  }, async (ctx) => {
    ctx.say();
    const G = S.grid, n = G.n, ui = G.ui;
    const plain = (S.plainGrid = G.items.map((it) => W.rectMob([it.x, it.y, it.w, it.h], { z: 49 })));
    const hdrs = [];
    for (let k = 1; k <= 6; k++) {
      hdrs.push(T(String(k), [G.gx + (k - 1) * (G.cell + G.gap) + G.cell / 2, G.gy - G.head / 2 - 2 * ui], { size: n ? 13 : 15, color: K.muted }));
      hdrs.push(T(String(k), [G.gx - G.head / 2 - 2 * ui, G.gy + (k - 1) * (G.cell + G.gap) + G.cell / 2], { size: n ? 13 : 15, color: K.muted }));
    }
    // each square shows its sum, small and gray (the example square makes room for the word under it)
    S.sums = G.items.map((it) => { const [r, c] = it.id.split('-').map(Number); return T(String(r + c), [it.x + it.w / 2, it.y + it.h / 2 - (it.id === '2-5' ? 8 * ui : 0)], { size: n ? 11 : 14, color: K.muted, z: 40 }); });
    const axis = [T('down: first die · across: second die', [G.gx + G.gw6 / 2, G.gy - G.head - 12 * ui], { size: n ? 12 : 14, color: K.muted })];
    await ctx.play(FadeOut(S.pair, { runTime: 0.5 }));
    await ctx.play(LaggedStart(plain.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.03 }));
    await ctx.play(AnimGroup([FadeIn(hdrs, { runTime: 0.6 }), FadeIn(axis, { runTime: 0.6 }), FadeIn(S.sums, { runTime: 0.6 })]));
    // one roll as an example: first die 2, second die 5
    const it = G.pos['2-5'], p = 3 * ui;
    const ring = hpath(rectPts(it.x - p, it.y - p, it.x + it.w + p, it.y + it.h + p), { closed: true, stroke: K.text, width: 2.5, z: 19 });
    const word = T('again', [it.x + it.w / 2, it.y + it.h / 2 + 8 * ui], { size: n ? 10.5 : 13 });
    S.example = [ring, word];
    await ctx.play(Create(ring, { runTime: 0.7 }));
    await ctx.play(Write(word, { runTime: 0.6 }));
  });

  // 23b -------------------------------------------------------------
  beat('grid-cover', {
    learn: 'Every sum is either even or odd, so every roll gets an answer: these rules are sufficient. But do two rules ever give different answers?',
    teach: 'Rules 2 and 3 cover every sum.',
    ask: 'Why do these three rules cover every roll?',
    answer: 'Every sum is even or odd: rule 2 covers the even sums, rule 3 the odd ones. So no roll is left out.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate([S.rules2[1], S.rules2[2]], { scale: 1.1, runTime: 1.0 }));
  });

  // 24 --------------------------------------------------------------
  beat('consistent', {
    learn: 'Do these rules ever disagree? Pick a square in the grid where two rules give different answers. Work out the sum first: is it even or odd?',
    teach: 'Pick a square where rules disagree.',
    ask: 'Which rolls get two different answers from the rules?',
    answer: 'The doubles: each has an even sum (a number plus itself), so Rule 1 says it wins and Rule 2 says it loses.',
  }, async (ctx) => {
    ctx.say();
    const G = S.grid, n = G.n, ui = G.ui, { items, pos } = G;
    const w = (S.gridW = tapCells(ctx, items, 'data-cell'));
    // the tappable squares take the place of the drawn grid; the example leaves
    await ctx.play(AnimGroup([w.showNow(), FadeOut([...S.plainGrid, ...S.example], { runTime: 0.4 }), Shift(S.sums[G.items.findIndex((it) => it.id === '2-5')], [0, 8 * ui], { runTime: 0.4 })]));
    const pick = await ctx.ask(w, { default: '3-3' });
    const [pr, pc] = pick.split('-').map(Number), ok = pr === pc;
    ctx.say(ok ? 'Right. A double always has an even sum (3 + 3 = 6: a number plus itself), so rule 1 says it wins and rule 2 says it loses, both at once.'
      : 'That roll gets one clear answer. Try a double: its sum is even (3 + 3 = 6), so it wins and loses at once. The rules clash.', 'Doubles win and lose.');
    const words = [];
    for (const it of items) {
      const [r, c] = it.id.split('-').map(Number), o = outcome(r, c), cy = it.y + it.h / 2, cx = it.x + it.w / 2, sz = n ? 10.5 : 13;
      if (o.length === 2) { words.push(T(o[0], [cx, cy - sz * 0.62 * ui], { size: sz - 0.5 }), T(o[1], [cx, cy + sz * 0.62 * ui], { size: sz - 0.5 })); }
      else words.push(T(o[0], [cx, cy], { size: sz }));
    }
    const diag = (S.diag = [1, 2, 3, 4, 5, 6].map((k) => { const it = pos[`${k}-${k}`], p = 3 * ui; return hpath(rectPts(it.x - p, it.y - p, it.x + it.w + p, it.y + it.h + p), { closed: true, stroke: K.truth, width: 2.5, z: 19 }); }));
    await ctx.play(FadeOut(S.sums, { runTime: 0.4 }));
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.03 }));
    const extra = ok ? [W.mark([pos[pick].x + pos[pick].w, pos[pick].y - 2], true, { space: 'hud', size: 20, mobOpts: { z: 60 } })] : [];
    await ctx.play(AnimGroup([LaggedStart(diag.map((d) => Create(d, { runTime: 0.6 })), { lagRatio: 0.12 }), ...extra.map((m) => FadeIn(m, { runTime: 0.5 }))]));
  });

  // 25 --------------------------------------------------------------
  beat('consistent-name', {
    learn: 'Rules that never contradict each other, or lead to a contradiction, are *consistent*. These are not: every double both wins and loses.',
    teach: 'Not consistent: doubles win and lose.',
    ask: 'Why are these rules not consistent?',
    answer: 'Every double has an even sum (a number plus itself), so Rule 1 says it wins and Rule 2 says it loses.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.diag.map((d) => E.ShowPassingFlash(d, { color: K.truth, runTime: 0.8 })), { lagRatio: 0.2 }));
  });

  // the building of blocks again, all at once, with its title and legend
  async function showBuilding(ctx, runTime) {
    const L = buildingLayout(ctx);
    const blocks = buildBlocks(ctx, L);
    const title = T('deductive system', L.titleAt, { size: L.titleSize, align: L.titleAlign });
    const legend = buildLegend(ctx, L);
    S.bld = { L, blocks };
    await ctx.play(show([...Object.values(blocks).map((b) => b.mob), title, ...legend], runTime, 0.05));
    return S.bld;
  }

  // 26 --------------------------------------------------------------
  beat('confess', {
    learn: 'Back to the blocks. We agree to postulates, like a game’s rules. And like a game’s rules, they can change: football’s have.',
    teach: 'Postulates are agreed on, not proved.',
    ask: 'Can a postulate be proved?',
    answer: 'No: it is accepted without proof, the way players agree to a game’s rules. And, like a game’s rules, it can be changed.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const { blocks } = await showBuilding(ctx, 0.7);
    await ctx.wait(0.3);
    await ctx.play(Indicate(['p1', 'p2', 'p3'].map((id) => blocks[id].mob), { scale: 1.12, runTime: 0.9 }));
  });

  // 26b -------------------------------------------------------------
  beat('swap-dice', {
    learn: 'Change a postulate, and the theorems change. Rule 1 proves that 5 and 6 wins. Change it to “7 or 9”, and 4 and 5 wins instead.',
    teach: 'Watch rule 1 change, then the result.',
    ask: 'What happens to the result when rule 1 changes?',
    answer: 'A different result follows: with “7 or 9” a roll of 5 and 6 no longer wins, and a roll of 4 and 5 does.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow;
    const ch = LG.chain(ctx.scene, [
      { id: 'p', text: 'Rule 1: on a sum of 7 or 11, you win.', color: K.a },
      { id: 'q', text: 'The roll 5 and 6 has the sum 11.' },
      { id: 't', text: '[#f0ac5f|So the roll 5 and 6 wins.]' },
    ], { layout: n ? 'column' : 'row', place: 'center', size: n ? 15 : 17 });
    await ctx.play(ch.show());
    await ctx.wait(0.8);
    await ctx.play(ch.relabel({ p: { text: 'Rule 1: on a sum of 7 or 9, you win.' }, q: { text: 'The roll 4 and 5 has the sum 9.' }, t: { text: '[#f0ac5f|So the roll 4 and 5 wins.]' } }));
  });

  // 27 --------------------------------------------------------------
  beat('swap', {
    learn: 'It is the same in the blocks. Swap one postulate (dashed), and the theorems resting on it are replaced by different ones.',
    teach: 'Swap a postulate; theorems change.',
    ask: 'What happens to the theorems if a postulate changes?',
    answer: 'The theorems that rest on it change too: a different set of postulates builds a different system.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    ctx.say();
    const { L, blocks } = await showBuilding(ctx, 0.4), ui = ctx.uiScale;
    await ctx.wait(0.3);
    const teal = ['p1', 'p2', 'p3'].map((id) => blocks[id].mob);
    await ctx.play(Shift(teal, [0, -12 * ui], { runTime: 0.6 }));
    // one postulate is swapped for a different one: dashed
    const o = blocks.p2;
    const swap = hbox(o.x0, o.y0 - 12 * ui, o.x1, o.y1 - 12 * ui, { stroke: K.a, width: 2.2, fill: K.a, fillOpacity: 0.2, dash: '6 4', z: 6 });
    await ctx.play(AnimGroup([FadeOut(o.mob, { runTime: 0.6 }), FadeIn(swap, { runTime: 0.8 })]));
    // the theorems above it rearrange
    const u = L.bw / 6;
    const t2 = blocks.t2.mob, t1 = blocks.t1;
    const half = [t1.x0, (t1.x0 + t1.x1) / 2];
    const small = [0, 1].map((k) => hbox(half[k] + (k ? 1.25 : 0), t1.y0, (k ? t1.x1 : (t1.x0 + t1.x1) / 2 - 1.25), t1.y1, { stroke: K.b, width: 2.2, fill: K.b, fillOpacity: 0.2, z: 6 }));
    await ctx.play(AnimGroup([FadeOut(t1.mob, { runTime: 0.6 }), FadeIn(small, { runTime: 0.8 }), Shift(t2, [u, 0], { runTime: 0.9 })]));
    await ctx.play(Shift([...teal.filter((m) => m !== o.mob), swap], [0, 12 * ui], { runTime: 0.6 }));
  });

  // 28 --------------------------------------------------------------
  const FACTS = ['If Miss Scarlet was the killer, a revolver was used.', 'No bullet was fired.', 'If it wasn’t Colonel Mustard, it was Miss Scarlet.', 'Using a revolver means a bullet was fired.'];
  const YT_OPTS = [{ id: 'scarlet', text: 'Miss Scarlet.' }, { id: 'mustard', text: 'Colonel Mustard.' }, { id: 'unknown', text: 'We can’t tell.' }];
  beat('boddy', {
    learn: 'Your turn: a murder mystery. Someone has killed Mr. Boddy, and four facts are known for sure. Read each one.',
    teach: 'Your turn: Mr. Boddy and four facts.',
    ask: 'Which of the four facts are if-then statements?',
    answer: 'Facts 1, 3 and 4. Fact 2 simply says that no bullet was fired.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const A = area(ctx, optionsInset(ctx, YT_OPTS, { size: n ? 15 : 17, markWrong: true }));
    const fs = n ? 13.5 : 16.5, hs = n ? 17 : 21;
    const head = 'Someone has killed Mr. Boddy.';
    let artAt, factsX, factsW;
    const aw = (n ? 70 : 100) * ui;
    if (!n) {
      const totalW = 3 * aw + 2 * 12 * ui + 36 * ui + Math.min(A.w - 3 * aw - 72 * ui, 560 * ui);
      const left = A.cx - totalW / 2;
      artAt = [0, 1, 2].map((k) => [left + aw / 2 + k * (aw + 12 * ui), A.cy - 10 * ui]);
      factsX = left + 3 * aw + 2 * 12 * ui + 36 * ui; factsW = totalW - (factsX - left);
    } else {
      artAt = [0, 1, 2].map((k) => [A.cx + (k - 1) * (aw + 8 * ui), 0]);
      factsX = A.x0; factsW = A.w;
    }
    const hH = measure(ctx, head, hs, factsW || A.w).h;
    const factH = FACTS.map((f, k) => measure(ctx, `${k + 1}. ${f}`, fs, factsW).h);
    const listH = hH + 10 * ui + factH.reduce((a, b) => a + b, 0) + (FACTS.length - 1) * 8 * ui;
    let y0;
    if (!n) y0 = Math.max(A.y0, A.cy - listH / 2);
    else { const tot = aw * 0.9 + 12 * ui + listH; y0 = Math.max(A.y0, A.cy - tot / 2); artAt.forEach((p) => { p[1] = y0 + aw * 0.45; }); y0 += aw * 0.9 + 12 * ui; }
    const hm = T(head, [n ? A.cx : factsX, y0 + hH / 2], { size: hs, align: n ? 'center' : 'left', width: n ? A.w : factsW });
    let y = y0 + hH + 10 * ui;
    const factMobs = (S.facts = FACTS.map((f, k) => { const m = T(`${k + 1}. ${f}`, [factsX, y + factH[k] / 2], { size: fs, align: 'left', width: factsW }); y += factH[k] + 8 * ui; return m; }));
    const art = [...hart(ART.room, { at: artAt[0], h: aw * 0.9, w: aw }), ...hart(ART.revolver, { at: artAt[1], h: aw * 0.8, w: aw * 0.9 }), ...hart(ART.bullets, { at: artAt[2], h: aw * 0.8, w: aw * 0.9 })];
    await ctx.play(drawAll(art, 0.7, 0.05));
    await ctx.play(Write(hm, { runTime: 1 }));
    await ctx.play(LaggedStart(factMobs.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.45 }));
  });

  // 28b -------------------------------------------------------------
  beat('boddy-hint', {
    learn: 'A way in: an indirect proof, as in the last lesson. Suppose the opposite of what you want to show. If the facts then clash, it was wrong.',
    teach: 'Read fact 3: it is about Colonel Mustard.',
    ask: 'How could you use fact 3 to start an indirect proof?',
    answer: 'Suppose Colonel Mustard did not do it. Fact 3 then says Miss Scarlet did.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.facts[2], { scale: 1.08, runTime: 1.2 }));
  });

  // 29 --------------------------------------------------------------
  beat('your-turn', {
    learn: 'Who killed Mr. Boddy? Use the four facts. Pick Miss Scarlet, Colonel Mustard or “We can’t tell” below.',
    teach: 'Pick a suspect, or “We can’t tell”.',
    ask: 'Who did it, and how do the facts show it?',
    answer: 'Colonel Mustard. Suppose he didn’t. Then Miss Scarlet did (fact 3), so a revolver was used (fact 1), so a bullet was fired (fact 4). That contradicts fact 2, so Colonel Mustard did it.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const before = new Set(ctx.scene.mobs);
    const w = (S.opts = W.options(ctx.scene, YT_OPTS, { size: n ? 15 : 17, markWrong: true }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'mustard' });
    const say = { mustard: 'Right. Suppose he didn’t: fact 3 gives Scarlet, fact 1 a revolver, fact 4 a bullet. But fact 2 says none was fired, so it was Mustard.',
      scarlet: 'She is named most, which tempts you. But if she did it, a revolver was used and a bullet fired (facts 1, 4), and none was (fact 2).',
      unknown: 'The facts do decide it. Suppose Mustard didn’t: fact 3 gives Scarlet, fact 1 a revolver, fact 4 a bullet. Fact 2 says none was fired, so it was Mustard.' };
    ctx.say(say[pick], 'Suppose not Mustard: a contradiction.');
    await ctx.play(w.reveal('mustard'));
    await ctx.wait(1.6);
    // on a wide stage the answer boxes (the pick, the cross, the blue answer) stay below the proof; on a narrow one they leave
    const rest = n ? ctx.scene.mobs.slice() : ctx.scene.mobs.filter((m) => before.has(m));
    if (rest.length) await ctx.play(FadeOut(rest, { runTime: 0.7 }));
    const ch = (S.chain = LG.chain(ctx.scene, [
      { id: 'sup', text: n ? 'Suppose Mustard didn’t do it.' : 'Suppose Colonel Mustard didn’t do it.', color: K.suppose },
      { id: 's2', text: 'Then Miss Scarlet did it (fact 3).' },
      { id: 's3', text: 'So a revolver was used (fact 1).' },
      { id: 's4', text: 'So a bullet was fired (fact 4).' },
    ], { layout: n ? 'column' : undefined, place: n ? 'center' : 'top', size: n ? 15 : 17 }));
    await ctx.play(ch.show());
    await ctx.wait(0.3);
    await ctx.play(ch.contradiction('s4', 'This contradicts fact 2: no bullet was fired.'));
    await ctx.wait(0.3);
    await ctx.play(ch.strike('sup'));
    await ctx.play(ch.append({ id: 'end', text: 'So Colonel Mustard did it.', color: K.b }));
  });

  // 30 --------------------------------------------------------------
  beat('boddy-marks', {
    learn: 'Reading the proof: periwinkle is the supposition, the zigzag is the clash with fact 2, and the line crosses the supposition out.',
    teach: 'Watch for the zigzag and the line.',
    ask: 'Why is the supposition crossed out?',
    answer: 'It led to a clash with fact 2, so it cannot be true.',
  }, async (ctx) => {
    ctx.say();
    const p = 5 * ctx.uiScale;
    for (const [id, color] of [['sup', K.suppose], ['_contradiction', K.text], ['sup', K.suppose]]) {
      const r = S.chain.box(id);
      const f = hbox(r.x - p, r.y - p, r.x + r.w + p, r.y + r.h + p, { stroke: color, width: 2.5, z: 32 });
      await ctx.play(Create(f, { runTime: 0.6 }));
      await ctx.wait(0.3);
      await ctx.play(FadeOut(f, { runTime: 0.4 }));
    }
  });

  // 30b -------------------------------------------------------------
  beat('boddy-system', {
    learn: 'The four facts play the part of postulates: we accept them without proof. “Mustard did it” is a theorem, proved from them.',
    teach: 'Facts: postulates. Conclusion: theorem.',
    ask: 'In this puzzle, what plays the part of the postulates, and what is the theorem?',
    answer: 'The four facts are accepted without proof, like postulates; “Colonel Mustard did it” is the theorem, proved indirectly from them.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const width = Math.min(A.w, 620 * ui), fs = n ? 14 : 17, hs = n ? 15 : 18, pad = 10 * ui, gap = 6 * ui;
    const head = 'postulates: the four facts';
    const hh = measure(ctx, head, hs, width).h;
    const fh = FACTS.map((f, k) => measure(ctx, `${k + 1}. ${f}`, fs, width - 2 * pad).h);
    const listH = fh.reduce((a, b) => a + b, 0) + gap * (FACTS.length - 1) + 2 * pad;
    const thmText = 'theorem: Colonel Mustard did it.';
    const th = measure(ctx, thmText, fs + 2, width - 2 * pad).h + 2 * pad;
    const arrowH = 34 * ui;
    const total = hh + 6 * ui + listH + arrowH + th;
    let y = A.y0 + Math.max(0, (A.h - total) / 2);
    const x0 = A.cx - width / 2;
    const hm = T(head, [A.cx, y + hh / 2], { size: hs, color: K.a, width });
    y += hh + 6 * ui;
    const frame = hbox(x0, y, x0 + width, y + listH, { stroke: K.a, width: 2.2 });
    let fy = y + pad;
    const facts = FACTS.map((f, k) => { const m = T(`${k + 1}. ${f}`, [x0 + pad, fy + fh[k] / 2], { size: fs, align: 'left', width: width - 2 * pad }); fy += fh[k] + gap; return m; });
    y += listH;
    const ar = arrow([[A.cx, y + 3], [A.cx, y + arrowH - 3]], { ui });
    y += arrowH;
    const tf = hbox(x0, y, x0 + width, y + th, { stroke: K.b, width: 2.2 });
    const tt = T(thmText, [A.cx, y + th / 2], { size: fs + 2, color: K.b, width: width - 2 * pad });
    await ctx.play(AnimGroup([Write(hm, { runTime: 0.8 }), Create(frame, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(facts.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(Create(ar, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(tf, { runTime: 0.7 }), Write(tt, { runTime: 0.9 })]));
  });

  // 31 --------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the dictionary. Take “circle” as already known, and the loop breaks. Geometry starts the same way: from a few undefined terms.',
    teach: 'The loop breaks at a known word.',
    ask: 'How does geometry avoid circular definitions?',
    answer: 'It leaves a few terms undefined, taken as known, and defines everything else from them.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const { L, cards, links, back, reader } = buildLoop(ctx);
    const base = [...reader, ...cards.flatMap((c) => c.mobs), ...links, back];
    await ctx.play(show(base, 0.8, 0.04));
    await ctx.wait(0.5);
    const [bx, by] = L.block, bw = L.blockW, bh = L.blockH;
    const box = hbox(bx - bw / 2, by - bh / 2, bx + bw / 2, by + bh / 2, { stroke: K.lav, width: 2.2, fill: K.lav, fillOpacity: 0.12 });
    const bt = T('a word you already know', [bx, by], { size: n ? 14 : 17, color: K.lav, width: bw - 12 });
    await ctx.play(AnimGroup([FadeIn(box, { runTime: 0.9, shift: [0, 30] }), Write(bt, { runTime: 1 })]));
    await ctx.play(AnimGroup([FadeOut(back, { runTime: 0.8 }), FadeOut(cards[2].def, { runTime: 0.8 })]));
    const down = arrow(L.down, { ui, stroke: K.lav });
    await ctx.play(Create(down, { runTime: 0.8 }));
  });

  // 31b -------------------------------------------------------------
  // the opening quote, read again: each half names the part of a deductive system it describes
  beat('quote-again', {
    learn: 'The opening quote now makes sense: undefined terms are never defined, postulates never proved. We know only what follows.',
    teach: 'Match each quote half to its part.',
    ask: 'Which part of a deductive system is “we never know what we are talking about”, and which is “nor whether what we are saying is true”?',
    answer: 'The undefined terms are never defined, so we never fully know what we are talking about. The postulates are never proved, so we never know they are true; we only know what follows from them.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const width = Math.min(A.w, 700 * ui), fs = n ? 18 : 25, ls = n ? 15 : 19;
    const rows = [
      { said: '“…we never know what we are talking about…”', label: 'undefined terms: never defined', color: K.lav },
      { said: '“…nor whether what we are saying is true.”', label: 'postulates: never proved', color: K.a },
    ];
    const sh = rows.map((r) => measure(ctx, r.said, fs, width).h), lh = rows.map((r) => measure(ctx, r.label, ls, width).h);
    const gap = 10 * ui, between = 34 * ui;
    const total = sh[0] + gap + lh[0] + between + sh[1] + gap + lh[1];
    let y = A.y0 + Math.max(0, (A.h - total) / 2);
    const mobs = rows.map((r, k) => {
      const q = T(r.said, [A.cx, y + sh[k] / 2], { size: fs, width, color: K.text });
      y += sh[k] + gap;
      const l = T(r.label, [A.cx, y + lh[k] / 2], { size: ls, width, color: r.color });
      y += lh[k] + between;
      return [q, l];
    });
    for (const [q, l] of mobs) {
      await ctx.play(Write(q, { runTime: 1.2 }));
      await ctx.play(Write(l, { runTime: 0.8 }));
    }
  });

  // 32 --------------------------------------------------------------
  // what to keep: the pieces of a deductive system, and what its postulates need
  const TAKE = [
    ['undefined terms', K.lav, 'Words left undefined, so definitions never go around in circles. Every other word is defined from them.'],
    ['postulates', K.a, 'Statements accepted without proof. Theorems are proved from them, from definitions and from earlier theorems.'],
    ['deductive system', K.text, 'Undefined terms and postulates at the base, with definitions and theorems built on them by logic.'],
    ['good postulates', K.a, 'Like a game’s rules, they should be sufficient (cover every case) and consistent (never contradict each other or lead to a contradiction).'],
  ];
  beat('takeaway', {
    learn: 'What to keep from this lesson: the pieces of a deductive system, and what its postulates need.',
    teach: 'The pieces of a deductive system.',
    ask: 'What are the parts of a deductive system, and what should its postulates be?',
    answer: 'Undefined terms and postulates at the base; definitions and theorems built on them by logic. Its postulates should be sufficient and consistent.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const width = Math.min(A.w, 760 * ui), x0 = A.cx - width / 2;
    const hs = n ? 18 : 23, bs = n ? 15 : 18, gap = (n ? 12 : 14) * ui, inner = 4 * ui;
    const rows = TAKE.map(([head, col, body]) => ({ head, col, body, hh: measure(ctx, head, hs, width).h, bh: measure(ctx, body, bs, width).h }));
    const total = rows.reduce((s, r) => s + r.hh + inner + r.bh, 0) + gap * (rows.length - 1);
    let y = A.y0 + Math.max(0, (A.h - total) / 2);
    const mobs = rows.map((r) => {
      const h = T(r.head, [x0, y + r.hh / 2], { size: hs, color: r.col, align: 'left' });
      y += r.hh + inner;
      const b = T(r.body, [x0, y + r.bh / 2], { size: bs, align: 'left', width });
      y += r.bh + gap;
      return [h, b];
    });
    for (const [h, b] of mobs) await ctx.play(AnimGroup([Write(h, { runTime: 0.6 }), Write(b, { runTime: 1.0 })]));
  });

  // 33 --------------------------------------------------------------
  beat('teaser', {
    learn: 'Next lesson: a desert in Peru, crossed by long straight lines and a giant bird that people drew on the ground long ago.',
    teach: 'Next: Points, Lines, and Planes.',
    ask: 'How might people have drawn such long straight lines without machines?',
    answer: 'One likely way: a string pulled tight between posts. The next lesson starts there.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const wordsH = 34 * ui;
    const fw = Math.min(A.w, 440 * ui), fh = Math.min((n ? 230 : 250) * ui, A.h - wordsH - 24 * ui);
    const cx = A.cx, cy = A.y0 + (A.h - wordsH - 14 * ui) / 2;
    S.desert = { fw, fh, cx, cy };
    const x0 = cx - fw / 2, y0 = cy - fh / 2;
    const frame = hbox(x0, y0, x0 + fw, y0 + fh, { stroke: K.muted, width: 1.6 });
    const lines = [[0.0, 0.2, 1.0, 0.12], [0.0, 0.62, 1.0, 0.9], [0.18, 0.0, 0.3, 1.0], [0.72, 0.0, 0.58, 1.0], [0.0, 0.92, 1.0, 0.42]]
      .map(([a, b, c, d]) => hline([x0 + fw * a, y0 + fh * b], [x0 + fw * c, y0 + fh * d], { stroke: '#aaaaaa', width: 1.6 }));
    const bh = fh * 0.62;
    const bird = hart(ART.bird, { at: [cx - fw * 0.02, cy + fh * 0.02], h: bh, w: bh * 1.1 });
    S.desert.mobs = [frame, ...lines, ...bird];
    await ctx.play(Create(frame, { runTime: 0.7 }));
    await ctx.play(drawAll(lines, 1.2, 0.2));
    await ctx.play(drawAll(bird, 0.7, 0.08));
  });

  // 34 --------------------------------------------------------------
  beat('teaser-words', {
    learn: 'Posts and a string pulled tight lead to geometry’s undefined terms: *point* (a post’s top), *line* (the string) and *plane* (the ground).',
    teach: 'Next: geometry’s undefined terms.',
    ask: 'How few posts does it take to fix the direction of a string?',
    answer: 'Two. The next lesson turns that into geometry’s first postulates.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx), { fw, fh, cx, cy, mobs } = S.desert;
    await ctx.play(FadeOut(mobs, { runTime: 0.8 }));
    // close up: two posts and a string pulled tight between them
    const px = [cx - fw * 0.3, cx + fw * 0.3], foot = cy + fh * 0.36, tops = [cy - fh * 0.2, cy + fh * 0.02];
    const posts = px.map((x, k) => hline([x, foot], [x, tops[k]], { width: 3.5 }));
    const feet = px.map((x) => hline([x - 14 * ui, foot], [x + 14 * ui, foot], { width: 2, stroke: K.muted }));
    const knots = px.map((x, k) => new Dot([x, tops[k]], { space: 'hud', r: 5, style: { fill: K.text, stroke: 'none' }, z: 9 }));
    const cord = hline([px[0], tops[0]], [px[1], tops[1]], { width: 2 });
    await ctx.play(AnimGroup([drawAll(feet, 0.5, 0.1), drawAll(posts, 0.7, 0.2)]));
    await ctx.play(AnimGroup([FadeIn(knots, { runTime: 0.4 }), Create(cord, { runTime: 0.9 })]));
    // each word sits by the part of the picture it names: a knot, the string, the flat ground
    // the ground is a flat sheet that goes on in every direction: drawn as a slanted four-sided patch under the posts
    const ground = hpath([[px[0] - 50 * ui, foot - 6 * ui], [Math.min(px[1] + 50 * ui, A.x1), foot - 6 * ui], [Math.min(px[1] + 84 * ui, A.x1), foot + 22 * ui], [px[0] - 16 * ui, foot + 22 * ui]], { closed: true, stroke: K.muted, width: 2, fill: K.lav, fillOpacity: 0.08 });
    await ctx.play(Create(ground, { runTime: 0.6 }));
    const wsz = n ? 21 : 27, mid = (tops[0] + tops[1]) / 2;
    const words = [
      T('point', [px[0], tops[0] - 22 * ui], { size: wsz, color: K.lav }),
      T('line', [cx, mid - 24 * ui], { size: wsz, color: K.lav }),
      T('plane', [cx + 17 * ui, Math.min(A.y1 - 10 * ui, foot + 22 * ui + 22 * ui)], { size: wsz, color: K.lav }),
    ];
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.45 }));
  });

  root.LESSON = { title: 'A Deductive System', beats };
})(window);
