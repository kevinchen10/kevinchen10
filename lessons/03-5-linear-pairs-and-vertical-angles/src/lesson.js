// "Linear Pairs and Vertical Angles": the opening quote, then 35 beats, written for someone meeting the topic for the first time:
// every ray and angle is shown before it is named or asked about, one idea per beat, a reason after each reveal, and each theorem
// named where it appears. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (page) resets it, so replaying the beats up to any step always rebuilds
// the same picture.
// Colors: one angle of each equal pair gold, its neighbors pink, protractor readings teal (b included), lines white, the
// page frame and its Chinese words gray; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): an angle or number drawn in color is that color in the
// words while its picture is up, never more than three tinted symbols in one caption.
// Rewritten lines move their symbols (TransformMatchingTex): (180 - b) + b collapses to 180, ∡AOB takes the place of ∡BOC
// and the two ∡AOB combine, and in the last problem ∡1 takes the place of ∡2. Two live figures back the "always" claims:
// ray OB dragged around a linear pair, and line RT turned across line SY. Before the vertical-angle argument, a beat asks
// which angle links ∠1 and ∠3 and ends on that question; the next beat draws ∠2, so the steps through it have a reason
// the learner already holds.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, TransformMatchingTex } = E;
  const P = PAIRS, PG = P.PAGE;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', gold: '#f0ac5f', pink: '#ee8fc6', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the
  // rest off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays agree.
  const ang = (n, color) => [[`∠${n}`, color, 'text'], [`∡${n}`, color, 'text'], [`\\angle ${n}`, color, 'tex'], [`\\measuredangle ${n}`, color, 'tex']];
  const deg_ = (n, color) => [[`${n}°`, color, 'text'], [`${n}^\\circ`, color, 'tex']];
  const TT = {
    AOD: ang('AOD', K.gold), BOC: ang('BOC', K.gold), AOC: ang('AOC', K.pink), AOB: ang('AOB', K.pink),
    b: [['b', K.coord]], // one entry for words and formulas: a second entry with the same pattern would replace the first
    SOT: ang('SOT', K.gold), TOY: ang('TOY', K.pink),
    p1: ang('1', K.gold), p2: ang('2', K.pink), p3: ang('3', K.gold), y2: ang('2', K.gold),
    d23: deg_(23, K.gold), d157: deg_(157, K.pink), d45: deg_(45, K.gold), d135: deg_(135, K.pink),
  };
  const ALLT = Object.values(TT).flat();
  // numbers a live figure draws in color, tinted while the learner drags (tintNow); the next tints() call clears them
  const DYN = new Set();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    const all = new Set([...ALLT.map(([p]) => p), ...DYN]);
    DYN.clear();
    ctx.tint([...[...all].filter((p) => !keep.has(p)).map((p) => [p, null]), ...on]);
  }
  function tintNow(ctx, list) {
    for (const [p] of list) DYN.add(p);
    ctx.tint(list);
  }

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const gd = (s) => tc(K.gold, s);
  const pk = (s) => tc(K.pink, s);
  const tl = (s) => tc(K.coord, s);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const tex = (n) => String(n).replace(/-/g, '−');
  const deg = (n) => `${tex(n)}°`;
  const padOf = (ctx) => (ctx.narrow ? 12 : 20);
  // an equation in a caption, set as KaTeX in braces so it never breaks across lines
  const nb = (t) => `\${${t.replace(/ /g, '').replace(/−/g, '-').replace(/×/g, '\\times ').replace(/°/g, '^\\circ ').replace(/∡/g, '\\measuredangle ')}}$`;

  // a locked drag handle (its gray ring) fades once its beat is over, so it never looks like a control that still works
  async function dropHandle(ctx) {
    const w = S.dragW;
    delete S.dragW;
    if (w) { const ms = w.mobs.filter(hasKid); if (ms.length) await ctx.play(FadeOut(ms, { runTime: 0.3 })); }
  }
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // a HUD row's tex, shrunk until it fits the width
  function fitTex(t, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(t, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const rowY = (ctx, k) => ctx.insets.top + (16 + 30 * k) * ctx.uiScale;
  const hline = (ctx, t, y, size = 20) => M(t, [centerX(ctx), y], { size: fitTex(t, ctx, ctx.narrow ? Math.min(size, 18) : size, stageW(ctx)) });
  // a name beside a world point: dx, dy in px
  const tag = (p, t, dx, dy, color = K.text, size = 18) => new Label(t, { at: p, dx, dy, size, color, z: 25 });
  const away = (ctx, from, to, px) => { // a label offset pointing away from `from`
    const a = P.heading(from, to) * P.RAD;
    return [Math.cos(a) * px * ctx.uiScale, -Math.sin(a) * px * ctx.uiScale];
  };
  const dotAt = (p, r = 4, fill = K.text, z = 15) => new Dot(p, { r, style: { fill, stroke: 'none' }, z });

  // A block of equations: a column at the left of the figure on a wide stage, rows on top when narrow. Every row starts at
  // one left edge, so a row rewritten in place (TransformMatchingTex) keeps the symbols it shares where they were.
  // `also` lists the later contents of the rows, so the one size fits them all. Returns { labs, inset, make(i, tex) }.
  function eqBlock(ctx, rows, o = {}) {
    const ui = ctx.uiScale, narrow = ctx.narrow, gap = (narrow ? 30 : 36) * ui;
    const colW = o.width || 300, all = [...rows, ...(o.also || [])];
    const size = Math.min(...all.map((r) => fitTex(r, ctx, narrow ? 17 : 20, narrow ? stageW(ctx) : colW * ui)));
    const wOf = (r) => W.measure(r, { tex: true, size: size * ui }).w;
    let x0, ys, inset;
    if (narrow) {
      x0 = centerX(ctx) - Math.max(...all.map(wOf)) / 2;
      ys = rows.map((r, i) => ctx.insets.top + 14 * ui + i * gap);
      inset = { top: Math.ceil(rows.length * gap + 14 * ui) };
    } else {
      const avail = ctx.size.h - ctx.insets.top - ctx.insets.bottom - (o.bottom || 0);
      const y0 = ctx.insets.top + Math.max(0, (avail - rows.length * gap) / 2) + gap / 2;
      x0 = ctx.insets.left + 18 * ui;
      ys = rows.map((r, i) => y0 + i * gap);
      inset = { left: Math.ceil(colW * ui + 40 * ui) };
    }
    const make = (i, tex) => M(tex, [x0, ys[i]], { size, align: 'left' });
    const labs = rows.map((r, i) => make(i, r));
    return { labs, inset, make };
  }

  // ---------------------------------------------------------------- the page in Chinese
  const pageHW = (ctx) => (ctx.narrow ? PG.halfNarrow : PG.halfWide);
  // The page as drawn at the camera now: a frame, the figure, and the text lines (math white, Chinese gray).
  // Each piece of a row is anchored at the row's left edge and pushed right by px, so the lines stay tight at any zoom.
  // On a narrow screen the two longest lines wrap into two rows (the page is taller then).
  const pageBottom = (ctx) => (ctx.narrow ? PG.bottomNarrow : PG.bottom);
  function buildPage(ctx, o = {}) {
    const sc = ctx.scene, ui = ctx.uiScale, s = sc.cam.s, hw = pageHW(ctx), upTo = o.upTo ?? 7, narrow = ctx.narrow;
    // a page cropped by the camera has no bottom edge
    const frame = o.crop === undefined
      ? Poly([[-hw, pageBottom(ctx)], [hw, pageBottom(ctx)], [hw, PG.top], [-hw, PG.top]], { closed: true, stroke: K.muted, width: 1.5, z: 2 })
      : Poly([[-hw, o.crop], [-hw, PG.top], [hw, PG.top], [hw, o.crop]], { stroke: K.muted, width: 1.5, z: 2 });
    const halves = ['A', 'B', 'C', 'D'].map((k) => Line(PG.O, PG[k], { stroke: K.text, width: 2, z: 6 }));
    const dots = [dotAt(PG.O, 3.5, K.text, 8), ...['A', 'B', 'C', 'D'].map((k) => dotAt(PG[k], 3.5, K.text, 8))];
    const names = ['A', 'B', 'C', 'D'].map((k) => { const [dx, dy] = away(ctx, PG.O, PG[k], 16); return tag(PG[k], `\\mathit{${k}}`, dx, dy, K.text, 18); });
    names.push(tag(PG.O, '\\mathit{O}', 0, 18 * ui, K.text, 18));
    const x0 = -(hw - 0.55);
    // a math piece is followed by a small gap, so the full-width punctuation after it starts clear of its last letter
    const measureAt = (pc, size) => W.measure(pc.tex !== undefined ? pc.tex : pc.zh, { tex: pc.tex !== undefined, size: size * ui }).w + (pc.tex !== undefined ? 0.12 * size * ui : 0);
    const rows = PG.rows(narrow, upTo);
    const indentOf = (r, size) => (r.indent ? 3 * size * ui : 0);
    const widths = rows.map((r) => indentOf(r, 16) + r.pieces.reduce((a, pc) => a + measureAt(pc, 16), 0));
    const avail = (2 * hw - 1.4) * s;
    const size = Math.max(9, Math.min(18, 16 * avail / Math.max(...widths), 0.7 * 0.9 * s / ui));
    const lines = PG.lines.slice(0, upTo).map(() => []);
    const span = PG.lines.slice(0, upTo).map(() => ({ y0: null, y1: null }));
    rows.forEach((r, ri) => {
      let cum = indentOf(r, size);
      const y = PG.rowY(ri);
      if (span[r.k].y0 === null) span[r.k].y0 = y;
      span[r.k].y1 = y;
      for (const pc of r.pieces) {
        const w = measureAt(pc, size); // the gap after a math piece included
        const m = pc.tex !== undefined
          ? new Label(pc.tex, { at: [x0, y], dx: cum, align: 'left', size, color: K.text, z: 20 })
          : Text(pc.zh, { at: [x0, y], dx: cum, align: 'left', size, color: K.muted, z: 20 });
        cum += w;
        lines[r.k].push(m);
      }
    });
    return { frame, halves, dots, names, lines, span, size, hw, rows: rows.length, all: [frame, ...halves, ...dots, ...names, ...lines.flat()] };
  }
  const pageBox = (ctx, y0 = pageBottom(ctx), y1 = PG.top) => [-pageHW(ctx), y0, pageHW(ctx), y1];
  // draw a built page on, fast (the page was seen whole before)
  const drawPage = (pg, t = 0.7) => AnimGroup([Create(pg.frame, { runTime: t }), LaggedStart(pg.halves.map((m) => Create(m, { runTime: t })), { lagRatio: 0.15 }),
    ...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 })),
    LaggedStart(pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: t })))), { lagRatio: 0.2 })]);

  // Text at the top of the stage, under the direction zone: centered, wrapped to the stage, shrunk until it fits maxH px.
  function topNote(ctx, s, o = {}) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), 760 * ui);
    let size = o.size || (ctx.narrow ? 15 : 18);
    if (o.maxH) while (size > 11 && W.measure(s, { size: size * ui, width }).h > o.maxH * ui) size -= 1;
    return T(s, [centerX(ctx), ctx.insets.top + (o.dy ?? 8) * ui], { size, width, valign: 'top', color: o.color || K.text });
  }
  // the three theorems of the lesson, worded the same everywhere
  const THM = {
    pair: 'Linear Pair Theorem: if two angles are a linear pair, then they are supplementary.',
    equal: 'Equal Pair Theorem: if the two angles of a linear pair are equal, then each is a right angle.',
    vert: 'Vertical Angle Theorem: if two angles are vertical angles, then they are equal.',
  };

  // ================================================================== page
  beat('page', {
    learn: 'A page from a geometry book in Chinese. You may not read a word of it, but the figure and the math speak a language you know.',
    teach: 'A geometry page in Chinese.',
    ask: 'Which parts of the page can you read?',
    answer: 'The figure, the letters, the angle names and the equations.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    ctx.frameNow(pageBox(ctx, pageBottom(ctx) - 0.1, PG.top + 0.1), { pad: ctx.narrow ? 10 : 14 });
    // the page's lines are laid out by measuring their math, so the math fonts must be in before the first page is built
    // (measured in a fallback font, the math comes out narrower than drawn and runs into the punctuation after it)
    if (document.fonts && document.fonts.load) {
      try { await Promise.all(['16px KaTeX_Main', 'italic 16px KaTeX_Math', '16px KaTeX_AMS'].map((f) => document.fonts.load(f, '∠AOD=∴+2R'))); } catch (e) { /* measure anyway */ }
    }
    const pg = (S.page = buildPage(ctx));
    await ctx.play(Create(pg.frame, { runTime: 1.2 }));
    await ctx.play(LaggedStart(pg.halves.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(LaggedStart(pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 1.1 })))), { lagRatio: 0.4 }));
  });

  // ================================================================== figure: a closer look
  const CROPS = { claim: [-2.65, -3.75], two: [-3.45, -4.65] };
  const crop = (ctx, k) => CROPS[k][ctx.narrow ? 1 : 0];
  const cropBox = (ctx) => pageBox(ctx, crop(ctx, 'claim'), PG.top + 0.15);
  const arcOf = (O, a, b, color, o = {}) => AN.arc(S.sc, O, a, b, Object.assign({ color, labelColor: color, rpx: 34, label: '' }, o));
  // halves of the page's figure: 0 OA, 1 OB, 2 OC, 3 OD
  beat('figure', {
    learn: 'Look closer at the figure. Two straight lines, AB and CD, cross at one point, O. Around O they make four angles.',
    teach: 'Two lines, AB and CD, cross at O.',
    ask: 'How many angles do two crossing lines make around the point where they cross?',
    answer: 'Four: one between each two neighboring rays from O.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    S.sc = ctx.scene;
    await wipe(ctx, 0.5);
    // the boxes of the next step are made now (still hidden), so the camera keeps their band free from the start
    const w = (S.opts = options(ctx, [
      { id: 'vertical', text: 'Angles across O are equal' },
      { id: 'perp', text: 'The lines meet at right angles' },
      { id: 'pair', text: 'Side-by-side angles are equal' },
    ]));
    ctx.frameNow(cropBox(ctx), { insets: w.inset(), pad: ctx.narrow ? 8 : 14 });
    const pg = (S.page = buildPage(ctx, { upTo: 3, crop: crop(ctx, 'claim') }));
    await ctx.play(drawPage(pg, 0.8));
    await ctx.play(Indicate([pg.halves[0], pg.halves[1]], { scale: 1.1, runTime: 0.8 }));
    await ctx.play(Indicate([pg.halves[2], pg.halves[3]], { scale: 1.1, runTime: 0.8 }));
    await ctx.play(Indicate([pg.dots[0], pg.names[4]], { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== angle-name: how an angle is named
  beat('angle-name', {
    learn: '∠AOD (say “angle AOD”) is the angle at O between rays OA and OD. The middle letter always names the vertex, the corner point.',
    teach: 'Angle AOD: its vertex O is the middle letter.',
    ask: 'Which letter of ∠AOD names its vertex, and what are its sides?',
    answer: 'The middle letter, O. Its sides are the rays OA and OD.',
  }, async (ctx) => {
    tints(ctx, TT.AOD);
    ctx.say();
    const pg = S.page;
    const aod = arcOf(PG.O, PG.A, PG.D, K.gold);
    S.pageArcs = [aod];
    await ctx.play(aod.show());
    await ctx.play(Indicate([pg.halves[0], pg.halves[3]], { scale: 1.1, runTime: 0.8 }));
    await ctx.play(Indicate([pg.dots[0], pg.names[4]], { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== claim
  beat('claim', {
    learn: 'The glowing text says what the page will prove: ∠AOD = ∠BOC and ∠AOC = ∠BOD. What does it claim? Tap one of the boxes below.',
    teach: 'Tap the box that says what the page claims.',
    ask: 'Which angles does the page claim are equal?',
    answer: '∠AOD = ∠BOC and ∠AOC = ∠BOD: in each pair the two angles sit across O from each other.',
  }, async (ctx) => {
    tints(ctx, TT.AOD); // only ∠AOD has its arc yet; ∠BOC is tinted once its arc comes with the answer
    ctx.say();
    const pg = S.page, w = S.opts;
    await ctx.play(AnimGroup([w.show(), Indicate(pg.lines[2], { scale: 1.06, runTime: 1.2 })]));
    const g = await ctx.ask(w, { default: 'vertical' });
    const said = {
      vertical: 'Yes. ∠AOD and ∠BOC sit across O, and so do the other two. The page writes ∠ where we write ∡: their measures are equal.',
      perp: 'No right angles here. The glowing text pairs angles across O, ∠AOD with ∠BOC, and writes ∠ where we write ∡: their measures are equal.',
      pair: 'Not side by side: the glowing text pairs angles across O, ∠AOD with ∠BOC, and writes ∠ where we write ∡: their measures are equal.',
    };
    tints(ctx, TT.AOD, TT.BOC);
    ctx.say(said[g], 'Angles across O are equal.');
    await ctx.play(w.reveal('vertical'));
    const more = [arcOf(PG.O, PG.B, PG.C, K.gold), arcOf(PG.O, PG.A, PG.C, K.pink), arcOf(PG.O, PG.B, PG.D, K.pink)];
    S.pageArcs.push(...more);
    await ctx.play(LaggedStart(more.map((a) => a.show()), { lagRatio: 0.4 }));
  });

  // ================================================================== opposite-rays
  beat('opposite-rays', {
    learn: 'OA and OB start at O and point opposite ways on one line: *opposite rays*, as we saw with rays and angles. So are OC and OD.',
    teach: 'Opposite rays: OA and OB, OC and OD.',
    ask: 'What makes two rays opposite rays?',
    answer: 'They share their endpoint and point in opposite directions, so together they make a straight line.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const pg = S.page;
    if (S.opts) await ctx.play(S.opts.hide());
    await ctx.play(Indicate([pg.halves[0], pg.halves[1], pg.names[0], pg.names[1]], { scale: 1.12, runTime: 1 }));
    await ctx.wait(0.3);
    await ctx.play(Indicate([pg.halves[2], pg.halves[3], pg.names[2], pg.names[3]], { scale: 1.12, runTime: 1 }));
  });

  // ================================================================== vertical
  beat('vertical', {
    learn: 'Remember: ∠AOD and ∠BOC are *vertical angles* (from “vertex”, not “upright”): their sides are opposite rays, OA and OB, OD and OC.',
    teach: 'Vertical angles: ∠AOD and ∠BOC.',
    ask: 'Why are ∠AOD and ∠BOC vertical angles? Name another pair.',
    answer: 'Side OA is opposite OB, and side OD is opposite OC. ∠AOC and ∠BOD are vertical angles too.',
  }, async (ctx) => {
    tints(ctx, TT.AOD, TT.BOC);
    ctx.say();
    const arcs = S.pageArcs;
    // sized from the camera, so it stays inside the page frame however small the page is drawn
    S.vword = Text('vertical angles', { at: [0, PG.top - 0.45], size: Math.min(ctx.narrow ? 20 : 24, 0.58 * ctx.scene.cam.s / ctx.uiScale), color: K.text, z: 30 });
    await ctx.play(Write(S.vword, { runTime: 0.9 }));
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[1].flash()]));
    await ctx.play(AnimGroup([arcs[2].flash(), arcs[3].flash()]));
  });

  // ================================================================== pair-line: a simpler picture
  const PS = { start: 60, range: [5, 175], need: 3 };
  const LP = { at: [0, 0], box: [-5, -1, 5, 4.7], boxN: [-3.6, -0.9, 3.6, 3.7] };
  beat('pair-line', {
    learn: 'A simpler picture: the same letters now name new points. Line AC makes opposite rays OA and OC; ray OB starts at O too.',
    teach: 'One line, and a third ray OB.',
    ask: 'Which two rays here are opposite rays?',
    answer: 'OA and OC: they start at O and point opposite ways along one line.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale, nr = ctx.narrow;
    S.sc = sc;
    ctx.frameNow(nr ? LP.boxN : LP.box, { insets: { top: Math.ceil(72 * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: LP.at, name: '\\mathit{O}', nameDeg: 270, len: nr ? 3.4 : 4.4, rays: [
      { id: 'A', deg: 180, name: '\\mathit{A}', at: nr ? 3.0 : 3.7 }, { id: 'C', deg: 0, opposite: 'A', name: '\\mathit{C}', at: nr ? 3.0 : 3.7 },
      { id: 'B', deg: PS.start, len: nr ? 3.2 : 4, name: '\\mathit{B}', at: nr ? 2.9 : 3.5 }] }));
    const vO = fan.mobs[fan.mobs.length - 1]; // the vertex name, O (fan.show with ids leaves it out)
    await ctx.play(AnimGroup([fan.show({ ids: ['A', 'C'] }), Write(vO, { runTime: 0.6 })]));
    await ctx.play(Indicate([...fan.ray('A').mobs, ...fan.ray('C').mobs], { scale: 1.08, runTime: 0.9 }));
    await ctx.play(fan.show({ ids: ['B'] }));
  });

  // ================================================================== linear: the name
  beat('linear', {
    learn: '∠AOB and ∠BOC share side OB, and their other sides are opposite rays: a *linear pair*, as we saw with rays and angles.',
    teach: 'A linear pair: angles AOB and BOC.',
    ask: 'What two things make ∠AOB and ∠BOC a linear pair?',
    answer: 'They share a side, OB, and their other sides, OA and OC, are opposite rays.',
  }, async (ctx) => {
    tints(ctx, TT.AOB, TT.BOC);
    ctx.say();
    const fan = S.fan;
    const arcAB = fan.arc('A', 'B', { color: K.pink, labelColor: K.pink, rpx: 42, label: 'measure' });
    const arcBC = fan.arc('B', 'C', { color: K.gold, labelColor: K.gold, rpx: 42, label: 'measure' });
    S.arcs = [arcAB, arcBC];
    await ctx.play(LaggedStart([arcAB.show(), arcBC.show()], { lagRatio: 0.5 }));
    await ctx.play(Indicate(fan.ray('B').mobs, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== pair-sum
  beat('pair-sum', {
    learn: 'Drag the gray ring at the tip of ray OB to three different places. Watch the two measures, and their sum at the top.',
    teach: 'Drag the gray ring on OB to 3 places.',
    ask: 'What do the two angles of a linear pair always add up to?',
    answer: '180°, wherever the shared side OB points.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const sc = ctx.scene, fan = S.fan;
    const live = (S.live = M('', [centerX(ctx), rowY(ctx, 0)], { size: ctx.narrow ? 22 : 26 }));
    const counter = (S.counter = T('places 0 of 3', [centerX(ctx), rowY(ctx, 1)], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    live.addUpdater(() => { live.setContent(`${pk(Math.round(fan.angle('A', 'B')))}+${gd(Math.round(fan.angle('B', 'C')))}=180`); });
    await ctx.play(LaggedStart([Write(live, { runTime: 0.8 }), Write(counter, { runTime: 0.6 })], { lagRatio: 0.4 }));
    const places = (S.places = []);
    const tell = () => {
      const n = places.length, p = Math.round(fan.angle('A', 'B')), q = Math.round(fan.angle('B', 'C'));
      counter.setContent(`places ${n} of ${PS.need}`);
      if (n >= PS.need) ctx.say('Always 180, wherever ray OB points. Tap the › arrow to see why.', 'Three places. Continue.');
      else if (n > 0) {
        tintNow(ctx, p === q ? [] : [[`${p}`, K.pink], [`${q}`, K.gold]]); // the numbers in the colors of their arcs
        ctx.say(`${p} + ${q} = 180. Try another place.`, `Drag ${PS.need - n} more times.`);
      }
    };
    const w = (S.dragW = fan.drag('B', { range: PS.range, snap: 5, label: 'Ray OB: drag to turn it',
      onRelease: ({ deg: d }) => {
        if (d === PS.start || places.includes(d) || places.length >= PS.need) return;
        places.push(d);
        tell();
        ctx.poke();
      } }));
    if (ctx.rebuilding) {
      PS_FINAL.forEach((d) => places.push(d)); fan.set('B', PS_FINAL[PS_FINAL.length - 1]); counter.setContent('places 3 of 3');
      w.lock();
      return;
    }
    await ctx.explore({ done: () => places.length >= PS.need });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });
  const PS_FINAL = [45, 100, 150];

  // ================================================================== pair-why: the protractor readings
  beat('pair-why', {
    learn: 'Why 180? We need numbers to add. Center a protractor on O: OC reads 0, OA reads 180, and OB reads some number b.',
    teach: 'Why: a protractor on O, with OB at b.',
    ask: 'What does each ray read on a protractor centered on O?',
    answer: 'OC reads 0 and OA reads 180, because they are opposite rays; OB reads some number b between them.',
  }, async (ctx) => {
    tints(ctx, TT.b);
    ctx.say();
    const sc = ctx.scene, fan = S.fan;
    if (ctx.narrow && S.arcs) S.arcs.forEach((a) => a.set({ label: '' }));
    const prot = (S.prot = AN.protractor(sc, { fan, r: ctx.narrow ? 2.8 : 3, kind: 'half', base: 0, dir: 1, id: 'prot' }));
    const ro = prot.readout(fan, ['A', 'B', 'C'], { color: K.coord });
    S.protMobs = [prot, ro];
    await dropHandle(ctx);
    await ctx.play(FadeOut(S.counter, { runTime: 0.4 }));
    await ctx.play(AnimGroup([prot.show({ runTime: 1.4 }), ro.show()]));
  });

  // ================================================================== pair-measures: the Protractor Postulate
  beat('pair-measures', {
    learn: `By the Protractor Postulate, a measure is the larger reading minus the smaller: ${nb('∡BOC = b')} and ${nb('∡AOB = 180 − b')}. Add them.`,
    teach: 'The two measures: b and 180 − b.',
    ask: 'Why do the two angles of a linear pair always add to 180°?',
    answer: 'Their outer sides are opposite rays, at 0 and 180 on a protractor; with the shared side at b, the measures are 180 − b and b (Protractor Postulate), which add to 180.',
  }, async (ctx) => {
    tints(ctx, TT.AOB, TT.BOC, TT.b);
    ctx.say();
    const ui = ctx.uiScale;
    // the live sum gives its row to the readings; then the b's cancel: the line drops a row and collapses to 180
    const lhs = `${pk('\\measuredangle AOB')}+${gd('\\measuredangle BOC')}`;
    const t0 = `${lhs}=(180-${tl('b')})+${tl('b')}`, t1 = `${lhs}=180`;
    const size = fitTex(t0, ctx, ctx.narrow ? 18 : 22, stageW(ctx));
    const x0 = centerX(ctx) - W.measure(t0, { tex: true, size: size * ui }).w / 2;
    const f0 = (S.formula = M(t0, [x0, rowY(ctx, 0)], { size, align: 'left' }));
    const f1 = (S.formula2 = M(t1, [x0, rowY(ctx, 1)], { size, align: 'left' }));
    await ctx.play(AnimGroup([FadeOut([S.live].filter(hasKid), { runTime: 0.4 }), Write(f0, { runTime: 1.1 })]));
    if (S.arcs) await ctx.play(AnimGroup(S.arcs.map((a) => a.flash())));
    await ctx.wait(0.3);
    const ghost = M(t0, [x0, rowY(ctx, 0)], { size, align: 'left' });
    ctx.scene.add(ghost);
    await ctx.play(TransformMatchingTex(ghost, f1, { runTime: 1.3 }));
    await ctx.play(Indicate(f1, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== pair-theorem
  beat('pair-theorem', {
    learn: 'A statement that has been proved is a *theorem*. Angles adding up to 180° are *supplementary*. So: the Linear Pair Theorem.',
    teach: 'The Linear Pair Theorem.',
    ask: 'State the Linear Pair Theorem. What does supplementary mean?',
    answer: 'If two angles are a linear pair, then they are supplementary: their measures add up to 180°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(FadeOut([S.live, S.formula, S.formula2].filter(hasKid), { runTime: 0.5 }));
    const t = (S.thmPair = topNote(ctx, THM.pair, { maxH: 64 }));
    await ctx.play(Write(t, { runTime: 1.4 }));
  });

  // ================================================================== equal-pair
  const MA = (n) => `\\measuredangle ${n}`;
  const EQ = {
    r0: `${pk(MA('AOB'))}=${gd(MA('BOC'))}`,
    r1: `${pk(MA('AOB'))}+${gd(MA('BOC'))}=180^\\circ`,
    r1b: `${pk(MA('AOB'))}+${pk(MA('AOB'))}=180^\\circ`,
    r1c: `2${pk(MA('AOB'))}=180^\\circ`,
    r2: `${pk(MA('AOB'))}=${gd(MA('BOC'))}=90^\\circ`,
  };
  beat('equal-pair', {
    learn: 'Where must the gray ray OB point so ∠AOB and ∠BOC are equal? Drag its gray dot or tap a spot, then tap the › arrow.',
    teach: 'Drag the gray dot so the angles match.',
    ask: 'If the two angles of a linear pair are equal, what are they?',
    answer: 'Right angles: each is 90°.',
  }, async (ctx) => {
    tints(ctx, TT.AOB, TT.BOC);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const nr = ctx.narrow, rg = nr ? 3.2 : 3.6;
    // the equations of the next two steps are made now (hidden), so the camera keeps their room from the start
    const eq = (S.eqb = eqBlock(ctx, [EQ.r0, EQ.r1, EQ.r2], { width: 250, also: [EQ.r1b, EQ.r1c] }));
    ctx.frameNow(nr ? [-4.3, -0.9, 4.3, 4.1] : [-4.6, -0.9, 4.6, 4.7], { insets: merge(eq.inset, { top: Math.ceil((nr ? 8 : 46) * ui) }), pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], name: '\\mathit{O}', nameDeg: 270, len: nr ? 3.9 : 4.4, rays: [
      { id: 'A', deg: 180, name: '\\mathit{A}', at: nr ? 3.3 : 3.7 }, { id: 'C', deg: 0, opposite: 'A', name: '\\mathit{C}', at: nr ? 3.3 : 3.7 }] }));
    await ctx.play(fan.show());
    const w = (S.guessW = AN.rayGuess(sc, { at: [0, 0], base: 0, dir: 1, range: [5, 175], snap: 1, start: 40, r: rg, id: 'eq', label: 'Your guess for ray OB: drag to set it' }));
    S.rg = rg;
    // thin pink and gold arcs follow the guess ray, so “∠AOB” and “∠BOC” in the words point at something drawn
    const dirG = () => AN.polar([0, 0], 1, w.draft === undefined ? 40 : w.draft);
    const follow = (S.eqFollow = [
      AN.arc(sc, [0, 0], [-1, 0], dirG, { dir: 'cw', color: K.pink, width: 1.5, rpx: 30, label: '' }),
      AN.arc(sc, [0, 0], dirG, [1, 0], { dir: 'cw', color: K.gold, width: 1.5, rpx: 30, label: '' }),
    ]);
    await ctx.play(LaggedStart(follow.map((a) => a.show()), { lagRatio: 0.4 }));
    const g = await ctx.ask(w, { default: 90 });
    const near = Math.abs(g - 90) <= 2;
    ctx.say(near ? 'Straight up, at 90°: the two angles are equal, and each one is a right angle, like the corner of a page.'
      : `At ${g}° the angles are ${g}° and ${180 - g}°, not equal. They are equal only straight up, at 90°: two right angles.`, 'An equal linear pair.');
    await ctx.play(AnimGroup([w.reveal(90, { tol: 2, label: near ? '' : undefined }), ...follow.map((a) => a.hide())]));
    // ∠AOB pink and ∠BOC gold, as in the linear pair before
    const sq = [AN.arc(sc, [0, 0], [-1, 0], [0, 1], { right: true, color: K.pink, rpx: 34 }), AN.arc(sc, [0, 0], [0, 1], [1, 0], { right: true, color: K.gold, rpx: 34 })];
    S.sq = sq;
    await ctx.play(LaggedStart([sq[0].show(), sq[1].show()], { lagRatio: 0.4 }));
  });

  // ================================================================== equal-why: the substitution
  beat('equal-why', {
    learn: `Why 90? The Linear Pair Theorem gives ${nb('∡AOB + ∡BOC = 180°')}. The two are equal, so ∡AOB can take the place of ∡BOC.`,
    teach: 'Put ∡AOB in place of its equal, ∡BOC.',
    ask: 'Why may ∡AOB take the place of ∡BOC in the sum?',
    answer: 'The two measures are equal, so either may stand for the other (substitution): ∡AOB + ∡AOB = 180°.',
  }, async (ctx) => {
    tints(ctx, TT.AOB, TT.BOC);
    ctx.say();
    const eq = S.eqb, ui = ctx.uiScale;
    const nameB = (S.nameB = tag([0, S.rg], '\\mathit{B}', 16 * ui, -8 * ui));
    await ctx.play(AnimGroup([Write(nameB, { runTime: 0.5 }), Write(eq.labs[0], { runTime: 0.9 })]));
    await ctx.play(Write(eq.labs[1], { runTime: 1 }));
    await ctx.play(AnimGroup(S.sq.map((q) => q.flash())));
    // ∡BOC fades from the sum and a copy of ∡AOB flies down from the line above into its slot
    const sub = (S.eqSub = eq.make(1, EQ.r1b));
    await ctx.play(TransformMatchingTex(eq.labs[1], sub, {
      extra: [eq.labs[0]],
      key: [[MA('AOB'), MA('AOB')], [MA('BOC'), null], [null, MA('AOB')]],
      runTime: 1.3,
    }));
    await ctx.play(S.sq[0].flash());
  });

  // ================================================================== equal-solve: combine, then halve
  beat('equal-solve', {
    learn: `Two ∡AOB make 180°: ${nb('2∡AOB = 180°')}. So one is half of 180, 90°, and its equal partner ∡BOC is 90° too.`,
    teach: 'Two of them make 180°, so each is 90°.',
    ask: 'From ∡AOB + ∡AOB = 180°, find ∡AOB and ∡BOC.',
    answer: '2∡AOB = 180°, so ∡AOB = 90° (divide by 2), and ∡BOC equals it: 90°.',
  }, async (ctx) => {
    tints(ctx, TT.AOB, TT.BOC);
    ctx.say();
    const eq = S.eqb;
    const two = (S.eqTwo = eq.make(1, EQ.r1c));
    await ctx.play(TransformMatchingTex(S.eqSub, two, { runTime: 1.2 }));
    await ctx.wait(0.3);
    await ctx.play(Write(eq.labs[2], { runTime: 1 }));
    await ctx.play(AnimGroup(S.sq.map((q) => q.flash())));
  });

  // ================================================================== equal-theorem
  beat('equal-theorem', {
    learn: 'That works for any linear pair, so it is a theorem too: the Equal Pair Theorem. A right angle is exactly 90°.',
    teach: 'The Equal Pair Theorem.',
    ask: 'State the Equal Pair Theorem.',
    answer: 'If the two angles of a linear pair are equal, then each is a right angle.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const eq = S.eqb;
    await ctx.play(FadeOut([eq.labs[0], S.eqTwo, S.eqSub, eq.labs[1], eq.labs[2]].filter(hasKid), { runTime: 0.5 }));
    const t = (S.thmEqual = topNote(ctx, THM.equal, { maxH: ctx.narrow ? 70 : 40 }));
    await ctx.play(Write(t, { runTime: 1.4 }));
    await ctx.play(AnimGroup(S.sq.map((s) => s.flash())));
  });

  // ================================================================== lines: two whole lines
  const CR = { S: 160, T: 50, range: [-5, 145], need: 3, box: [-4.4, -4.4, 4.4, 4.4], ghosts: [20, 80, 120] };
  const crArcs = (fan, o = {}) => ([
    fan.arc('S', 'T', Object.assign({ color: K.gold, labelColor: K.gold, rpx: 40, label: 'measure' }, o)),
    fan.arc('Y', 'R', Object.assign({ color: K.gold, labelColor: K.gold, rpx: 40, label: 'measure' }, o)),
    fan.arc('T', 'Y', Object.assign({ color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }, o)),
    fan.arc('R', 'S', Object.assign({ color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }, o)),
  ]);
  beat('lines', {
    learn: 'Now two whole lines cross at O: line SY and line RT. They make four angles. The two gold ones sit across O from each other.',
    teach: 'Lines SY and RT cross at O.',
    ask: 'Which angles sit across from each other here?',
    answer: '∠SOT and ∠YOR (gold), and ∠TOY and ∠ROS (pink).',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    ctx.frameNow(CR.box, { insets: { top: Math.ceil(34 * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], name: '\\mathit{O}', nameDeg: 270, len: 4, rays: [
      { id: 'S', deg: CR.S, name: '\\mathit{S}', at: 3.5 }, { id: 'Y', deg: CR.S + 180, opposite: 'S', name: '\\mathit{Y}', at: 3.5 },
      { id: 'T', deg: CR.T, name: '\\mathit{T}', at: 3.5 }, { id: 'R', deg: CR.T + 180, opposite: 'T', name: '\\mathit{R}', at: 3.5 }] }));
    const arcs = (S.crArcs = crArcs(fan));
    await ctx.play(fan.show());
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[1].flash()]));
  });

  // ================================================================== cross
  beat('cross', {
    learn: 'Line SY stays put. Drag the gray ring at T to turn line RT to three different places, and watch the four angles.',
    teach: 'Drag the gray ring at T to three places.',
    ask: 'What do you notice about the four angles?',
    answer: 'The angles across from each other (vertical angles) are always equal, and any two neighbors (a linear pair) add to 180°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const fan = S.fan;
    const counter = (S.counter = T('places 0 of 3', [centerX(ctx), rowY(ctx, 0)], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    await ctx.play(Write(counter, { runTime: 0.6 }));
    const places = (S.cross = []);
    const tell = () => {
      const n = places.length, p = Math.round(fan.angle('S', 'T')), q = Math.round(fan.angle('T', 'Y'));
      counter.setContent(`places ${n} of ${CR.need}`);
      if (n >= CR.need) ctx.say('Every time: angles across from each other match, and neighbors add to 180. Tap the › arrow to continue.', 'Three places. Continue.');
      else if (n > 0) {
        tintNow(ctx, p === q ? [] : [[`${p}`, K.gold], [`${q}`, K.pink]]); // ∠SOT gold, ∠TOY pink, as their arcs
        // each number once, so the caption holds at most two tinted numbers
        ctx.say(`The angles across from each other match: ${p} twice, ${q} twice. Try another place.`, `Drag ${CR.need - n} more times.`);
      }
    };
    const w = (S.dragW = fan.drag('T', { range: CR.range, snap: 5, label: 'Point T: drag to turn line RT',
      onRelease: ({ deg: d }) => {
        if (d === CR.T || places.includes(d) || places.length >= CR.need) return;
        places.push(d);
        tell();
        ctx.poke();
      } }));
    if (ctx.rebuilding) { CR.ghosts.forEach((d) => places.push(d)); fan.set('T', CR.ghosts[2]); counter.setContent('places 3 of 3'); w.lock(); return; }
    await ctx.explore({ done: () => places.length >= CR.need });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== cross-pairs: why neighbors add to 180
  beat('cross-pairs', {
    learn: 'Why do neighbors add to 180? Two side by side, like ∠SOT and ∠TOY, are a linear pair, and the Linear Pair Theorem says so.',
    teach: 'Neighbors: a linear pair, 180°.',
    ask: 'Why do ∠SOT and ∠TOY add to 180°?',
    answer: 'They share side OT, and OS and OY are opposite rays: a linear pair, so they are supplementary.',
  }, async (ctx) => {
    tints(ctx, TT.SOT, TT.TOY);
    ctx.say();
    const arcs = S.crArcs, fan = S.fan;
    await dropHandle(ctx);
    await ctx.play(FadeOut(S.counter, { runTime: 0.4 }));
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[2].flash()]));
    await ctx.play(Indicate([...fan.ray('S').mobs, ...fan.ray('Y').mobs], { scale: 1.08, runTime: 0.9 }));
  });

  // ================================================================== why-setup: the page's lines, angles by number
  const FIG = { fanLen: 3.5, box: [-3.9, 0.45, 3.9, 5.35] };
  const whyRows = () => [
    { id: 'r1', s: '\\mathit{OA},\\mathit{OB}\\text{ opposite; }\\mathit{OC},\\mathit{OD}\\text{ opposite}', r: 'Two lines cross at O' },
    { id: 'r2', s: `${gd('\\angle1')}\\text{ and }${pk('\\angle2')}\\text{; }${pk('\\angle2')}\\text{ and }${gd('\\angle3')}\\text{ are linear pairs}`, r: 'Definition of linear pair' },
    { id: 'r3', s: `${gd('\\angle1')},\\ ${gd('\\angle3')}\\text{ are supplements of }${pk('\\angle2')}`, r: 'Linear Pair Theorem' },
    { id: 'r4', s: `${gd('\\measuredangle1')}=${gd('\\measuredangle3')}`, r: 'Supplement Theorem' },
  ];
  // the page's lines without the page: the proof figure
  function buildProofFigure(ctx) {
    const sc = ctx.scene;
    const fan = AN.fan(sc, { at: PG.O, name: '\\mathit{O}', nameDeg: 270, len: FIG.fanLen, rays: [
      { id: 'A', deg: PG.h.A, name: '\\mathit{A}', at: 3.2 }, { id: 'B', deg: PG.h.A + 180, opposite: 'A', name: '\\mathit{B}', at: 3.2 },
      { id: 'D', deg: PG.h.D, name: '\\mathit{D}', at: 3.2 }, { id: 'C', deg: PG.h.D + 180, opposite: 'D', name: '\\mathit{C}', at: 3.2 }] });
    const arcs = [
      fan.arc('A', 'D', { color: K.gold, labelColor: K.gold, rpx: 36, label: '1' }),
      fan.arc('D', 'B', { color: K.pink, labelColor: K.pink, rpx: 36, label: '2' }),
      fan.arc('B', 'C', { color: K.gold, labelColor: K.gold, rpx: 36, label: '3' }),
    ];
    return { fan, arcs };
  }
  const proofOf = (ctx, o = {}) => W.proof(ctx.scene, whyRows(), Object.assign({ place: ctx.narrow ? 'top' : 'right', size: ctx.narrow ? 14 : 16, width: ctx.narrow ? undefined : Math.min(520, 0.5 * ctx.size.w) }, o));
  beat('why-setup', {
    learn: 'Back to the page’s lines. Each angle is named by a number written inside it. ∠1 and ∠3 are vertical angles. Why must they be equal?',
    teach: 'Vertical angles ∠1 and ∠3.',
    ask: 'Which two numbered angles are vertical angles, and why?',
    answer: '∠1 and ∠3: the sides of one are opposite rays to the sides of the other.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p3);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene;
    S.sc = sc;
    // the proof table and the reason boxes come later; they are made now (hidden) so the camera keeps their room
    const p = (S.proof = proofOf(ctx));
    const w = (S.opts = options(ctx, [
      { id: 'supp', text: 'Supplements of one angle are equal' },
      { id: 'comp', text: 'Complements of one angle are equal' },
      { id: 'subst', text: 'Substitution' },
    ]));
    ctx.frameNow(FIG.box, { insets: merge(p.inset(), w.inset()), pad: padOf(ctx) });
    const { fan, arcs } = (S.pfig = buildProofFigure(ctx));
    p.blank('r4', 'r');
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([arcs[0].show(), arcs[2].show()], { lagRatio: 0.35 }));
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[2].flash()]));
  });

  // ================================================================== why-idea: the angle that links them
  // The beat ends on the question: the answer, ∠2, waits for the next step, so the learner has all the time they need.
  beat('why-idea', {
    learn: '∠1 and ∠3 share no side, so the Linear Pair Theorem can’t join them. Is there an angle that shares a side with each?',
    teach: 'Which angle borders both ∠1 and ∠3?',
    ask: 'Which angle shares a side with ∠1 and also a side with ∠3? Why does that help?',
    answer: '∠2: it shares side OD with ∠1 and side OB with ∠3. So it makes a linear pair with each, and linear pairs have a theorem.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p3);
    ctx.say();
    const { arcs } = S.pfig;
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[2].flash()]));
  });

  // ================================================================== why-link: the answer, ∠2
  beat('why-link', {
    learn: '∠2: it shares side OD with ∠1 and side OB with ∠3, so it makes a linear pair with each. And linear pairs have a theorem.',
    teach: 'The angle between them: ∠2.',
    ask: 'Which sides does ∠2 share with ∠1 and with ∠3?',
    answer: 'Side OD with ∠1 and side OB with ∠3.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p2, TT.p3);
    ctx.say();
    const { fan, arcs } = S.pfig;
    await ctx.play(arcs[1].show());
    await ctx.play(AnimGroup([arcs[0].flash(), Indicate([...fan.ray('D').mobs], { scale: 1.1, runTime: 0.8 })]));
    await ctx.play(AnimGroup([arcs[2].flash(), Indicate([...fan.ray('B').mobs], { scale: 1.1, runTime: 0.8 })]));
  });

  // ================================================================== why-steps: steps 1 and 2
  beat('why-steps', {
    learn: 'Step 1: lines AB and CD give opposite rays OA, OB and OC, OD. Step 2: so ∠1 and ∠3 each form a linear pair with ∠2.',
    teach: 'Steps 1 and 2 of the argument.',
    ask: 'Why are ∠1 and ∠2 a linear pair?',
    answer: 'They share side OD, and their other sides, OA and OB, are opposite rays because AB is one line through O.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p2, TT.p3);
    ctx.say();
    const p = S.proof, arcs = S.pfig.arcs;
    await ctx.play(p.show({ from: 'r1', upTo: 'r1' }));
    await ctx.play(AnimGroup([p.show({ from: 'r2', upTo: 'r2' }), arcs[0].flash(), arcs[1].flash()]));
    await ctx.play(AnimGroup([arcs[1].flash(), arcs[2].flash()]));
  });

  // ================================================================== why-step3
  beat('why-step3', {
    learn: `Step 3: by the Linear Pair Theorem, ${nb('∡1 + ∡2 = 180°')} and ${nb('∡2 + ∡3 = 180°')}. So ∠1 and ∠3 are both supplements of ∠2.`,
    teach: 'Step 3: the Linear Pair Theorem.',
    ask: 'Why are ∠1 and ∠3 both supplements of ∠2?',
    answer: 'Each forms a linear pair with ∠2, and the angles of a linear pair are supplementary.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p2, TT.p3);
    ctx.say();
    const p = S.proof, arcs = S.pfig.arcs;
    await ctx.play(p.show({ from: 'r3', upTo: 'r3' }));
    await ctx.play(AnimGroup([arcs[0].flash(), arcs[2].flash()]));
  });

  // ================================================================== why
  beat('why', {
    learn: `Step 4 says ${nb('∡1 = ∡3')}: the two measures are equal. Which reason gives step 4? Tap one of the three reasons below.`,
    teach: 'Tap the reason for step 4 below.',
    ask: 'Explain why vertical angles are equal.',
    answer: 'Each one forms a linear pair with the same angle between them, so each is a supplement of that angle; supplements of the same angle are equal (Supplement Theorem).',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.p2, TT.p3);
    ctx.say();
    const p = S.proof, w = S.opts, arcs = S.pfig.arcs;
    await ctx.play(p.show({ from: 'r4', upTo: 'r4' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'supp' });
    ctx.say(g === 'supp' ? `Yes: the Supplement Theorem from last lesson. ∠1 and ∠3 are supplements of the same angle, ∠2, so ${nb('∡1 = ∡3')}.`
      : g === 'comp' ? `Close, but these pairs add to 180°, not 90°: supplements. The Supplement Theorem says they’re equal, so ${nb('∡1 = ∡3')}.`
        : `Substitution only gets ${nb('∡1 + ∡2 = ∡3 + ∡2')}. The Supplement Theorem finishes it: supplements of ∠2 are equal.`, 'Supplements of ∠2: equal.');
    await ctx.play(w.reveal('supp'));
    await ctx.play(AnimGroup([p.fill('r4', 'r', 'Supplement Theorem'), arcs[1].flash()]));
  });

  // ================================================================== confess
  const GH = { y: -3.3, xs: [-2.4, 0, 2.4], r: 0.62, main: [0, 0.7], half: 3.1 };
  beat('confess', {
    learn: 'I have to confess: after three crossings I said “every time”. Three drags can’t tell us about the endlessly many other crossings.',
    teach: 'Three crossings, or all of them?',
    ask: 'Why do three drags not prove that vertical angles are always equal?',
    answer: 'Dragging checks only the positions tried; there are endlessly many others.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const p = (S.proof = proofOf(ctx));
    p.set('r4', 'r', 'Supplement Theorem', { color: K.truth });
    const extra = ctx.narrow ? { top: Math.ceil(40 * ui) } : {};
    ctx.frameNow([-3.8, -4.5, 3.8, 4.1], { insets: merge(p.inset(), extra), pad: padOf(ctx) });
    const places = S.cross && S.cross.length ? S.cross : CR.ghosts;
    const lineThrough = (c, h, len, color, width) => Line(AN.polar(c, -len, h), AN.polar(c, len, h), { stroke: color, width, z: 5 });
    const ghosts = places.map((d, i) => {
      const c = [GH.xs[i], GH.y];
      const a = P.crossing(CR.S, d);
      return {
        lines: [lineThrough(c, CR.S, GH.r, K.muted, 1.5), lineThrough(c, d, GH.r, K.muted, 1.5)],
        lab: new Label(`${tex(Math.round(a.SOT))}^{\\circ},\\ ${tex(Math.round(a.TOY))}^{\\circ}`, { at: c, dy: 0.0, size: ctx.narrow ? 13 : 15, color: K.muted, z: 25 }),
        c,
      };
    });
    ghosts.forEach((g) => { g.lab.dy = (GH.r * sc.cam.s + 16) * 1; });
    await ctx.play(p.show({ from: 'r1', upTo: 'r4' }));
    await ctx.play(LaggedStart(ghosts.map((g) => AnimGroup([...g.lines.map((m) => Create(m, { runTime: 0.8 })), Write(g.lab, { runTime: 0.8 })])), { lagRatio: 0.5 }));
    // one fixed line, and another turning through dozens of positions
    const main = lineThrough(GH.main, CR.S, GH.half, K.text, 2.5);
    await ctx.play(Create(main, { runTime: 0.8 }));
    const spokes = [];
    for (let d = 0; d < 180; d += 5) { if (Math.abs(d - (CR.S - 180)) < 1) continue; spokes.push(lineThrough(GH.main, d, GH.half, K.muted, 1)); }
    S.spokes = spokes;
    await ctx.play(AnimGroup([LaggedStart(spokes.map((m) => Create(m, { runTime: 0.25 })), { lagRatio: 0.12 })]));
  });

  // ================================================================== any-size
  beat('any-size', {
    learn: 'But the argument never used the size of ∠2, so it covers every crossing at once. That is what a proof gives and drags can’t.',
    teach: 'The argument works for any size of angle 2.',
    ask: 'Why is the argument better evidence than the drags?',
    answer: 'Dragging checks only the positions tried; the argument works for any size of ∠2, so for every pair of crossing lines.',
  }, async (ctx) => {
    tints(ctx, TT.p2);
    ctx.say();
    const ui = ctx.uiScale, p = S.proof;
    const any = (S.any = T('∠2: any size', [0, 0], { size: ctx.narrow ? 17 : 20, color: K.pink, align: 'left' }));
    const box = p.rowBox('r4');
    any.at = ctx.narrow ? [centerX(ctx) - 40 * ui, box.y + box.h + 22 * ui] : [box.x, box.y + box.h + 30 * ui];
    await ctx.play(Write(any, { runTime: 0.8 }));
    await ctx.play(Indicate(any, { scale: 1.25, runTime: 0.9 }));
  });

  // ================================================================== vertical-theorem
  beat('vertical-theorem', {
    learn: 'So it is a theorem: the Vertical Angle Theorem. Wherever two lines cross, the angles across from each other are equal.',
    teach: 'The Vertical Angle Theorem.',
    ask: 'State the Vertical Angle Theorem.',
    answer: 'If two angles are vertical angles, then they are equal.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const t = (S.thmVert = topNote(ctx, THM.vert, { maxH: ctx.narrow ? 70 : 48 }));
    ctx.frameNow([-3.6, -3.2, 3.6, 3.2], { insets: { top: Math.ceil((ctx.narrow ? 80 : 60) * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], len: 3.2, rays: [
      { id: 'S', deg: CR.S }, { id: 'Y', deg: CR.S + 180, opposite: 'S' },
      { id: 'T', deg: CR.T }, { id: 'R', deg: CR.T + 180, opposite: 'T' }] }));
    const arcs = (S.vtArcs = [
      fan.arc('S', 'T', { color: K.gold, labelColor: K.gold, rpx: 36, label: 'measure' }),
      fan.arc('Y', 'R', { color: K.gold, labelColor: K.gold, rpx: 36, label: 'measure' }),
    ]);
    await ctx.play(fan.show());
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(Write(t, { runTime: 1.4 }));
  });

  // ================================================================== converse
  const ST1 = 'If two angles are a linear pair, then they are supplementary.';
  const ST2 = 'If two angles are supplementary, then they are a linear pair.';
  const RB = [-1, -0.7, 10.3, 3.9];
  beat('converse', {
    learn: 'Swap the “if” and “then” parts of the Linear Pair Theorem to get its *converse*, the statement below it. Is it true? Tap True or False.',
    teach: 'Tap True or False: is the converse true?',
    ask: 'State the converse of “linear pairs are supplementary”. Is it true?',
    answer: '“If two angles are supplementary, then they are a linear pair.” False: two supplementary angles can be far apart, with no common side.',
  }, async (ctx) => {
    tints(ctx, TT.d23, TT.d157);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale, narrow = ctx.narrow;
    S.sc = sc;
    const size = narrow ? 17 : 21, width = Math.min(stageW(ctx), 760 * ui);
    const h1 = W.measure(ST1, { size: size * ui, width }).h, h2 = W.measure(ST2, { size: size * ui, width }).h;
    const top = ctx.insets.top + 10 * ui;
    const s1 = T(ST1, [centerX(ctx), top + h1 / 2], { size, width });
    const s2 = T(ST2, [centerX(ctx), top + h1 + 12 * ui + h2 / 2], { size, width, color: K.text });
    const w = (S.opts = options(ctx, [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }]));
    ctx.frameNow(RB, { insets: merge(w.inset(), { top: Math.ceil(h1 + h2 + 30 * ui + (narrow ? 60 * ui : 0)) }), pad: padOf(ctx) });
    await ctx.play(Write(s1, { runTime: 1.6 }));
    await ctx.play(Write(s2, { runTime: 1.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'false' });
    ctx.say(g === 'false' ? 'False. The ramp’s 23° from last lesson and a lone 157° angle add to 180°, but they share no side: no linear pair.'
      : 'Supplementary angles needn’t touch: the ramp’s 23° and a lone 157° angle make 180°, with no common side.', 'Supplementary, but not a linear pair.');
    await ctx.play(w.reveal('false'));
    // the ramp, the side of the house and the ground, as last lesson drew them; off to the side, a lone 157° angle
    const R = P.RAMP, L = (a, b, wd = 2) => Line(a, b, { stroke: K.text, width: wd, z: 6 });
    const ground = L([-0.6, 0], [R.wallX + 0.8, 0]);
    const ramp = L(R.foot, R.top, 2.5);
    const wall = L([R.wallX, 0], R.top);
    const lone = [L(R.lone.V, R.lone.P), L(R.lone.V, R.lone.Q)];
    const a23 = AN.arc(sc, R.foot, [1, 0], R.top, { color: K.gold, labelColor: K.gold, rpx: 44, label: '23^{\\circ}' });
    const a157 = AN.arc(sc, R.lone.V, R.lone.P, R.lone.Q, { color: K.pink, labelColor: K.pink, rpx: narrow ? 22 : 30, label: '157^{\\circ}' });
    S.ramp = [ground, ramp, wall, ...lone, a23, a157];
    const sum = new Label(`${gd('23^{\\circ}')}+${pk('157^{\\circ}')}=180^{\\circ}`, narrow
      ? { space: 'hud', at: [centerX(ctx), top + h1 + h2 + 24 * ui], size: 19, z: 30 }
      : { at: [2.4, 3.15], size: 22, z: 30 });
    const none = Text('no common side', narrow
      ? { space: 'hud', at: [centerX(ctx), top + h1 + h2 + 52 * ui], size: 15, color: K.muted, z: 30 }
      : { at: [2.4, 2.45], size: 17, color: K.muted, z: 30 });
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.8 }), Create(ramp, { runTime: 1 }), Create(wall, { runTime: 0.7 }), ...lone.map((m) => Create(m, { runTime: 0.8 }))], { lagRatio: 0.35 }));
    await ctx.play(LaggedStart([a23.show(), a157.show()], { lagRatio: 0.5 }));
    await ctx.play(Write(sum, { runTime: 1.1 }));
    await ctx.play(Write(none, { runTime: 0.8 }));
  });

  // ================================================================== your-turn
  const YT = {
    r0: `\\text{vertical: }${gd(MA(1))}=${gd(MA(2))}`,
    r1: `\\text{complementary: }${gd(MA(1))}+${gd(MA(2))}=90^\\circ`,
    r2: `${gd(MA(1))}+${gd(MA(1))}=90^\\circ`,
    r3: `${gd(MA(1))}=${gd(MA(2))}=45^\\circ`,
  };
  beat('your-turn', {
    learn: 'Your turn. Vertical angles ∠1 and ∠2 are also complementary: they add up to 90°. How big is each? Tap 45°, 90° or 135° below.',
    teach: 'Tap 45°, 90° or 135° below.',
    ask: 'Two vertical angles are complementary. How big is each?',
    answer: 'They are equal and add to 90°: ∡1 + ∡1 = 90°, so 45° each.',
  }, async (ctx) => {
    tints(ctx, TT.p1, TT.y2);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene;
    S.sc = sc;
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd90', text: '90°' }, { id: 'd135', text: '135°' }], { markWrong: true }));
    const eq = (S.eqb = eqBlock(ctx, [YT.r0, YT.r1, YT.r2, YT.r3], { width: 330, bottom: w.inset().bottom }));
    ctx.frameNow([-4.5, -4.3, 4.5, 4.3], { insets: merge(w.inset(), eq.inset), pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], len: 4, rays: [
      { id: 'p1', deg: 0 }, { id: 'p2', deg: 180, opposite: 'p1' },
      { id: 'q1', deg: 70 }, { id: 'q2', deg: 250, opposite: 'q1' }] }));
    const a1 = fan.arc('p1', 'q1', { color: K.gold, labelColor: K.gold, rpx: 40, label: '\\angle1=\\,?' });
    const a2 = fan.arc('p2', 'q2', { color: K.gold, labelColor: K.gold, rpx: 40, label: '\\angle2=\\,?' });
    // the lines are drawn at 70°, so the picture must not pass for a measurement of the answer
    const note = (S.ytNote = Text('not to scale', { at: [3.2, -3.7], size: ctx.narrow ? 14 : 16, color: K.muted, z: 25 }));
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([a1.show(), a2.show(), FadeIn(note, { runTime: 0.5 }), w.show()], { lagRatio: 0.4 }));
    const g = await ctx.ask(w, { default: 'd45' });
    ctx.say(g === 'd45' ? `45°: vertical angles are equal, so ∡1 may take the place of ∡2. Then ${nb('∡1 + ∡1 = 90')}, and half of 90 is 45.`
      : g === 'd90' ? '“Vertical” here doesn’t mean upright: it means across from each other. They’re equal and add to 90°: 45° each.'
        : '135° is each of the other two angles. ∠1 and ∠2 are equal and add to 90°, so each is 45°.', '45° each.');
    await ctx.play(w.reveal('d45'));
    await ctx.play(Write(eq.labs[0], { runTime: 0.9 }));
    await ctx.play(Write(eq.labs[1], { runTime: 1.1 }));
    // as with the equal linear pair: ∡2 gives way, and a copy of ∡1 flies down from the first line into its slot
    const from = eq.make(1, YT.r1);
    sc.add(from);
    await ctx.play(TransformMatchingTex(from, eq.labs[2], {
      extra: [eq.labs[0]],
      key: [[MA(1), MA(1)], [MA(2), null], [null, MA(1)]],
      runTime: 1.3,
    }));
    // now drawn to scale: the note goes as the line turns to 45°
    await ctx.play(AnimGroup([fan.turn('q1', 45, { runTime: 1.4 }), Write(eq.labs[3], { runTime: 1.1 }), FadeOut(note, { runTime: 0.6 })]));
    a1.set({ label: '45^{\\circ}' }); a2.set({ label: '45^{\\circ}' });
    await ctx.play(AnimGroup([a1.flash(), a2.flash()]));
  });

  // ================================================================== your-turn-why: the other two angles
  beat('your-turn-why', {
    learn: `And the other two angles? Each makes a linear pair with a 45° angle, so each is ${nb('180 − 45 = 135°')}.`,
    teach: 'The other two angles: 135° each.',
    ask: 'Two vertical angles are complementary. Find all four angles at the crossing.',
    answer: 'The pair: ∡1 + ∡1 = 90°, so 45° each; the other two are their supplements, 135° each.',
  }, async (ctx) => {
    tints(ctx, TT.d45, TT.d135);
    ctx.say();
    const fan = S.fan;
    const other = (S.ytOther = [fan.arc('q1', 'p2', { color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }), fan.arc('q2', 'p1', { color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' })]);
    await ctx.play(LaggedStart(other.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(other.map((a) => a.flash())));
  });

  // ================================================================== two-r
  beat('two-r', {
    learn: 'On the page, ${\\angle AOD+\\angle AOC=2\\angle R}$ glows, but no point is named R. What could 2∠R mean? Tap a box below.',
    teach: 'Tap the box that says what 2∠R means.',
    ask: 'What does 2∠R mean on the page? Why does ∠AOD + ∠AOC equal it?',
    answer: 'Two right angles, 180°. ∠AOD and ∠AOC are a linear pair, so they are supplementary.',
  }, async (ctx) => {
    tints(ctx); // the page has no arcs yet; ∠AOD and ∠AOC are tinted when theirs come with the answer
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene;
    S.sc = sc;
    const w = (S.opts = options(ctx, [
      { id: 'right2', text: 'Two right angles: 180°' },
      { id: 'straight2', text: 'Two straight angles: 360°' },
      { id: 'twiceAOD', text: 'Twice ∠AOD' },
    ]));
    // on a phone the formula sits above the page frame, so the camera keeps a band for it there
    ctx.frameNow(pageBox(ctx, crop(ctx, 'two'), PG.top + (ctx.narrow ? 1.0 : 0.15)), { insets: w.inset(), pad: ctx.narrow ? 8 : 14 });
    const pg = (S.page = buildPage(ctx, { upTo: 4, crop: crop(ctx, 'two') }));
    await ctx.play(drawPage(pg, 0.9));
    await ctx.play(AnimGroup([w.show(), Indicate(pg.lines[3], { scale: 1.06, runTime: 1.2 })]));
    const g = await ctx.ask(w, { default: 'right2' });
    tints(ctx, TT.AOD, TT.AOC);
    ctx.say(g === 'right2' ? 'Yes: R stands for a right angle, so 2∠R is two right angles, 180°. ∠AOD and ∠AOC are a linear pair.'
      : 'R stands for a right angle: 2∠R is two right angles, 180°, what a linear pair adds to.', '2∠R: two right angles.');
    await ctx.play(w.reveal('right2'));
    // the linear pair AOD + AOC lights up; two right angles fill the same straight angle
    const rr = ctx.narrow ? 40 : 50;
    const aD = AN.arc(sc, PG.O, PG.A, PG.D, { color: K.gold, rpx: rr, label: '' });
    const aC = AN.arc(sc, PG.O, PG.A, PG.C, { color: K.pink, rpx: rr, label: '' });
    const perpH = PG.h.D + 90, perp = AN.polar(PG.O, 2.6, perpH), dirD = AN.polar(PG.O, 1, PG.h.D), dirC = AN.polar(PG.O, 1, PG.h.C), dirP = AN.polar(PG.O, 1, perpH);
    const helper = Line(PG.O, perp, { stroke: K.muted, width: 1.5, z: 5 });
    helper.style.dash = '6 5';
    const sq1 = AN.arc(sc, PG.O, dirD, dirP, { right: true, color: K.text, rpx: 30, label: '' });
    const sq2 = AN.arc(sc, PG.O, dirP, dirC, { right: true, color: K.text, rpx: 30, label: '' });
    const ft = '2\\angle R=2\\times90^{\\circ}=180^{\\circ}';
    const f = (S.tworF = new Label(ft, { at: [0, ctx.narrow ? PG.top + 0.5 : 5.75], size: ctx.narrow ? fitTex(ft, ctx, 18, (2 * pageHW(ctx) - 1.2) * sc.cam.s) : 24, z: 30 }));
    S.tworMobs = [aD, aC, helper, sq1, sq2, f];
    await ctx.play(LaggedStart([aD.show(), aC.show()], { lagRatio: 0.5 }));
    await ctx.play(Create(helper, { runTime: 0.7 }));
    await ctx.play(LaggedStart([sq1.show(), sq2.show()], { lagRatio: 0.5 }));
    await ctx.play(Write(f, { runTime: 1.2 }));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Now you can read the whole page: ∠AOD and ∠BOC are equal because both are supplements of the same angle, ∠AOC.',
    teach: 'The page, decoded.',
    ask: 'Retell the page’s proof in English.',
    answer: 'AB and CD meet at O. ∠AOD + ∠AOC = 180° and ∠BOC + ∠AOC = 180° (linear pairs), so ∠AOD = ∠BOC; in the same way ∠AOC = ∠BOD. Vertical angles are equal.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale, narrow = ctx.narrow;
    S.sc = sc;
    const ins = narrow ? { bottom: Math.ceil(64 * ui) } : { right: Math.ceil(330 * ui) };
    ctx.frameNow(pageBox(ctx, pageBottom(ctx) - 0.1, PG.top + 0.1), { insets: ins, pad: narrow ? 10 : 14 });
    const pg = (S.page = buildPage(ctx));
    const cam = sc.cam, hw = pg.hw;
    const boxes = PG.lines.map((ln, k) => {
      const x0 = -(hw - 0.4), x1 = hw - 0.4, h = 0.42, a = pg.span[k].y0 + h, b = pg.span[k].y1 - h;
      return Poly([[x0, b], [x1, b], [x1, a], [x0, a]], { closed: true, stroke: K.truth, width: 1.5, z: 15 });
    });
    const glossAt = (k) => {
      const y = (pg.span[k].y0 + pg.span[k].y1) / 2;
      if (narrow) return { at: [centerX(ctx), cam.toScreen([0, pageBottom(ctx)])[1] + 30 * ui], align: 'center', width: stageW(ctx) };
      const x = cam.toScreen([hw, y])[0] + 18 * ui;
      return { at: [x, cam.toScreen([0, y])[1]], align: 'left', width: Math.max(160, ctx.size.w - ctx.insets.right - x - 10) };
    };
    const glosses = PG.lines.map((ln, k) => { const g = glossAt(k); return T(ln.gloss, g.at, { size: narrow ? 16 : 15, align: g.align, width: g.width, color: K.text }); });
    S.resolve = { pg, boxes, glosses };
    await ctx.play(Create(pg.frame, { runTime: 0.8 }));
    await ctx.play(AnimGroup([LaggedStart(pg.halves.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.2 }), ...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 })), ...pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 0.8 }))))]));
    for (let k = 0; k < boxes.length; k++) {
      const prev = narrow && k > 0 ? [boxes[k - 1], glosses[k - 1]] : [];
      await ctx.play(AnimGroup([prev.length ? FadeOut(prev, { runTime: 0.4 }) : null, Create(boxes[k], { runTime: 0.6 }), Write(glosses[k], { runTime: 0.9 })].filter(Boolean)));
      await ctx.wait(0.35);
    }
  });

  // ================================================================== takeaway
  const KEEP = [
    THM.pair,
    THM.equal,
    THM.vert,
    'The converse of the first is false: two supplementary angles need not be a linear pair.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep: three theorems about linear pairs and vertical angles, and one converse that is false.',
    teach: 'What to keep from this lesson.',
    ask: 'State the three theorems of this lesson, and the converse that is false.',
    answer: 'Linear pairs are supplementary; an equal linear pair is two right angles; vertical angles are equal. Supplementary angles need not be a linear pair.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = 14 * ui;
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

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: a cube that can’t exist, like the one in Escher’s 1958 print Belvedere. Its two crossings disagree on which square is in front.',
    teach: 'Next: Parallel and Perpendicular Lines.',
    ask: 'What looks wrong with this cube?',
    answer: 'At the two crossings, the edges pass in front of each other in a way no real cube allows. The next lesson starts there.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene;
    S.sc = sc;
    const { s, off, gap } = P.CUBE;
    ctx.frameNow([-0.5, -0.5, s + off + 0.5, s + off + 0.5], { pad: padOf(ctx) });
    const seg = (a, b) => Line(a, b, { stroke: K.text, width: 2.5, z: 6 });
    const F = [[0, 0], [s, 0], [s, s], [0, s]], B = F.map(([x, y]) => [x + off, y + off]);
    const edges = [
      seg(F[0], F[1]), seg(F[1], [s, off - gap]), seg([s, off + gap], F[2]), seg(F[2], F[3]), seg(F[3], F[0]),
      seg(B[0], B[1]), seg(B[1], B[2]), seg(B[2], B[3]), seg(B[3], [off, s + gap]), seg([off, s - gap], B[0]),
      seg(F[0], B[0]), seg(F[1], B[1]), seg(F[2], B[2]), seg(F[3], B[3]),
    ];
    // the first crossing: the back edge passes behind the front one (a gap in x = off at y = s); the second: the front edge passes behind the back one (a gap at x = s, y = off)
    const rings = [[off, s], [s, off]].map((p) => new Dot(p, { r: 14, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 20 }));
    await ctx.play(LaggedStart(edges.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.35 }));
    await ctx.play(LaggedStart(rings.map((r) => FadeIn(r, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(rings, { scale: 1.4, runTime: 0.9 }));
  });

  root.LESSON = { title: 'Linear Pairs and Vertical Angles', beats };
})(window);
