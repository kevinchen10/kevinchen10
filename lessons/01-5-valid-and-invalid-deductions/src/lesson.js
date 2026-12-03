// "Valid and Invalid Deductions": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: "guilty" is quantity a (teal) and "color-blind" is quantity b (gold) in the fact, the circles and the pattern letters.
// The same two colors carry the classroom: "the class is boring" is teal, "the students stop paying attention" is gold.
// "valid" is white and "invalid" is grey; green and red only ever mean right and wrong.
// Each beat clears the stage itself, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Text, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote
  const W_ = K.text;

  // ---------------------------------------------------------------- the words of the lesson
  const FACT = [['If a person is ', W_], ['guilty', K.guilty], [', then he or she is ', W_], ['color-blind', K.blind], ['.', W_]];
  const CONVERSE = [['If a person is ', W_], ['color-blind', K.blind], [', then he or she is ', W_], ['guilty', K.guilty], ['.', W_]];
  const CONTRA = [['If a person is ', W_], ['not ', W_], ['color-blind', K.blind], [', then he or she is ', W_], ['not ', W_], ['guilty', K.guilty], ['.', W_]];
  const BLACK = [[['Mr. Black is ', W_], ['color-blind', K.blind], ['.', W_]], [['So Mr. Black is ', W_], ['guilty', K.guilty], ['.', W_]]];
  const WHITE = [[['Miss White is ', W_], ['not ', W_], ['color-blind', K.blind], ['.', W_]], [['So Miss White is ', W_], ['not ', W_], ['guilty', K.guilty], ['.', W_]]];
  const CLASS_ARG = [
    [['The students will ', W_], ['stop paying attention', K.blind], [' if the class is ', W_], ['boring', K.guilty], ['.', W_]],
    [['The class isn’t ', W_], ['boring', K.guilty], ['.', W_]],
    [['So the students will pay attention.', W_]],
  ];
  const BINS = [{ id: 'valid', text: 'valid' }, { id: 'converse', text: 'converse error' }, { id: 'inverse', text: 'inverse error' }];
  const CARDS = [
    { id: 'a1', text: 'If you see spots before your eyes, you’re looking at a leopard. You’re looking at a leopard. So you see spots.', tag: 'leopard' },
    { id: 'a2', text: 'All moths are drawn to candle flames. This insect isn’t a moth. So it isn’t drawn to candle flames.', tag: 'moths' },
    { id: 'a3', text: 'No White Elephant Memory School graduate ever forgets. Eloise forgets everything. So she never graduated there.', tag: 'Eloise' },
    { id: 'a4', text: 'If you forgot your pencil, you may borrow mine. You forgot your pencil. So you may borrow mine.', tag: 'pencil' },
  ];
  const ARG_KEY = { a1: 'converse', a2: 'inverse', a3: 'valid', a4: 'valid' };
  // the four patterns: premises and conclusion in KaTeX (a teal, b gold), where the dot starts, where it may really sit, the verdict
  const TA = '\\textcolor{#5cd0b3}{a}', TB = '\\textcolor{#f0ac5f}{b}';
  const NOT = '\\text{not }', SO = '\\text{so }';
  // a pattern as two lines (the premises, then the conclusion) or as one line
  const pat2 = (prem, concl) => `\\begin{array}{c}${prem}\\\\ ${SO}${concl}\\end{array}`;
  const pat1 = (prem, concl) => `${prem},\\ ${SO}${concl}`;
  const FORMS = {
    p1: [`${TA}\\to ${TB},\\ ${TA}`, TB], p2: [`${TA}\\to ${TB},\\ ${TB}`, TA],
    p3: [`${TA}\\to ${TB},\\ ${NOT}${TA}`, `${NOT}${TB}`], p4: [`${TA}\\to ${TB},\\ ${NOT}${TB}`, `${NOT}${TA}`],
  };
  const PATTERNS = [
    { id: 'p1', tex: pat2(...FORMS.p1), start: 'a', move: null, word: 'valid' },
    { id: 'p2', tex: pat2(...FORMS.p2), start: 'a', move: 'b', word: 'converse error' },
    { id: 'p3', tex: pat2(...FORMS.p3), start: 'out', move: 'b', word: 'inverse error' },
    { id: 'p4', tex: pat2(...FORMS.p4), start: 'out', move: null, word: 'valid' },
  ];

  // ---------------------------------------------------------------- helpers
  const fs = (ctx) => (ctx.narrow ? 15 : 18); // body text, in px before teaching mode scales it
  // the free part of the stage in px, between the side zones and the caption and top bands
  function area(ctx) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    return { x0: i.left + 8, x1: w - i.right - 8, y0: i.top + 6, y1: h - i.bottom - 6, cx: (i.left + w - i.right) / 2, w: w - i.left - i.right - 16 };
  }
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.6, keep = []) {
    const kept = new Set(keep.flat(Infinity));
    const list = ctx.scene.mobs.filter((m) => !kept.has(m));
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const live = (list) => list.flat(Infinity).filter(Boolean);
  const hide = (list) => { for (const m of live(list)) m.style.opacity = 0; };
  const px2w = (ctx, px) => px / ctx.scene.cam.s;
  // A colored sentence of wrapped words, placed with its top edge at at[1] (centered on at[0], or from at[0] when align is 'left').
  // parts: [[text, color], ...]; a part that starts without a space is glued to the word before it ("guilty" + ", then").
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
    const mobs = [];
    let minX = Infinity, maxX = -Infinity;
    lines.forEach((ln, i) => {
      let x = align === 'left' ? at[0] : at[0] - ln.w / 2;
      const yc = at[1] + i * lh + lh / 2;
      ln.units.forEach((u, k) => {
        if (k) x += space;
        for (const t of u) {
          const m = Text(t.text, { space: 'hud', at: [x + t.w / 2, yc], size, color: t.color, z: 30 });
          mobs.push(m);
          minX = Math.min(minX, x); maxX = Math.max(maxX, x + t.w);
          x += t.w;
        }
      });
    });
    const it = { mobs, h: lines.length * lh, lines: lines.length, x0: minX, x1: maxX };
    it.show = () => LaggedStart(mobs.map((m) => Write(m, { runTime: 0.45 })), { lagRatio: Math.min(0.3, 1.6 / Math.max(1, mobs.length)) });
    return it;
  }
  // a plain text row, centered, with its top edge at y (px)
  const row = (ctx, s, y, o = {}) => {
    const px = (o.size ?? fs(ctx)) * ctx.uiScale, h = W.measure(s, { size: px }).h;
    const m = Text(s, { space: 'hud', at: [o.x ?? area(ctx).cx, y + h / 2], size: o.size ?? fs(ctx), color: o.color || W_, z: 30 });
    return { m, h };
  };
  const euler = (ctx, circles, layout, center, R, size) => LG.euler(ctx.scene, { circles, layout, center, R, labelSize: size ?? (ctx.narrow ? 14 : 16) });
  // a person marker in a diagram: a white dot and its name beside it (right-aligned below the dot, so it stays inside the stage)
  function person(ctx, eu, id, region, name, o = {}) {
    const dot = eu.token(id, region, { label: '' });
    const lab = name ? Text(name, { at: () => dot.p, dx: o.dx ?? 14, dy: o.dy ?? 14, align: o.align || 'right', valign: 'top', size: o.size ?? (ctx.narrow ? 14 : 16), z: 51 }) : null;
    if (lab) ctx.scene.add(lab);
    dot.set({ opacity: 0 }); if (lab) lab.set({ opacity: 0 });
    return { dot, lab, all: live([dot, lab]), show: () => FadeIn(live([dot, lab]), { runTime: 0.8 }) };
  }
  // a dashed white ring, "might be here" (the same dashed look in every picture: a place that is possible, not settled).
  // A label of "?" sits inside the ring; any other label sits beside it.
  function maybe(ctx, eu, region, label, o = {}) {
    const ui = ctx.uiScale, r = 10 * ui, size = o.size ?? fs(ctx);
    const where = () => (o.at ? (typeof o.at === 'function' ? o.at() : o.at.slice()) : eu.anchor(region));
    const dot = new Dot(where(), { r, style: { fill: 'none', stroke: K.text, width: 2, dash: '4 3' }, z: 50 });
    dot.addUpdater((m) => { m.p = where(); });
    const inside = label === '?';
    const lab = label ? Text(label, { at: () => dot.p, dx: inside ? 0 : o.dx ?? r + 6, dy: inside ? 1 : o.dy ?? 0, align: inside ? 'center' : o.align || 'left', valign: o.valign || 'middle', width: o.width, size, color: K.text, z: 51 }) : null;
    ctx.scene.add(dot); if (lab) ctx.scene.add(lab);
    dot.set({ opacity: 0 }); if (lab) lab.set({ opacity: 0 });
    return { dot, lab, all: live([dot, lab]), show: () => FadeIn(live([dot, lab]), { runTime: 0.7 }) };
  }

  // ---------------------------------------------------------------- the courtroom
  // a suspect card: frame, head and shoulders, name (the stamp goes between the head and the name)
  function card(x, yc, name, w, ctx) {
    const n = ctx.narrow;
    return {
      x, yc, w, frame: [FG.rect(x - w / 2, yc - 2.0, x + w / 2, yc + 2.1, { stroke: K.text, width: 2, z: 5 })],
      bust: art(FG.ART.bust, { at: [x, yc + 1.1], h: 1.9 }),
      name: Text(name, { at: [x, yc - 1.4], size: n ? 14 : 16, color: K.text, z: 30 }),
    };
  }
  // a stamp of colored words in a gold frame, centered on `at` (or starting at `at` with align left); sizes follow the camera
  function stamp(ctx, at, parts, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? (ctx.narrow ? 13 : 14), px = size * ui, s = ctx.scene.cam.s;
    const ws = parts.map(([t]) => W.measure(t, { size: px }).w), gap = px * 0.3;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    let x = o.align === 'left' ? 0 : -total / 2;
    const mobs = parts.map(([t, c], i) => { const m = Text(t, { at: [at[0] + (x + ws[i] / 2) / s, at[1]], size, color: c, z: 30 }); x += ws[i] + gap; return m; });
    const x0 = at[0] + ((o.align === 'left' ? 0 : -total / 2) - 8 * ui) / s, x1 = x0 + (total + 16 * ui) / s, hh = (px * 0.95 + 8 * ui) / s;
    const frame = FG.rect(x0, at[1] - hh / 2, x1, at[1] + hh / 2, { stroke: K.blind, width: 2, z: 6 });
    return { mobs, frame, parts: [...mobs, frame] };
  }
  // the px width a stamp of these words takes at the chip's size (the words, the gaps and the frame's padding)
  function stampWidth(ctx, parts) {
    const px = (ctx.narrow ? 13 : 14) * ctx.uiScale;
    return parts.reduce((a, [t]) => a + W.measure(t, { size: px }).w, 0) + px * 0.3 * (parts.length - 1) + 16 * ctx.uiScale;
  }
  const STAMP_BLACK = [['color-blind', K.blind]];
  const STAMP_WHITE = [['not', W_], ['color-blind', K.blind]];
  // the whole courtroom: the bench and the judge, the jury box, two suspect cards (and the wording below them when `verdicts`)
  function court(ctx, verdicts) {
    const n = ctx.narrow, g = {};
    const line = (p, q) => FG.line(p, q, { width: 2.5 });
    if (!n) {
      g.bench = [line([-2.4, 1.35], [2.4, 1.35]), line([-2.4, 1.35], [-2.4, 0]), line([2.4, 1.35], [2.4, 0]), line([-2.4, 0], [2.4, 0])];
      g.judge = art(FG.ART.bust, { at: [0, 2.5], h: 2.2 });
      g.gavel = art(FG.ART.gavel, { at: [1.5, 1.8], h: 0.8, stroke: K.muted });
      g.jury = [FG.rect(-9.6, 0, -5.6, 3.2, { stroke: K.muted, width: 2, z: 5 })];
      [[-8.6, 2.35], [-6.6, 2.35], [-8.6, 0.95], [-6.6, 0.95]].forEach((p) => g.jury.push(art(FG.ART.bust, { at: p, h: 1.3 })));
      g.juryName = Text('jury', { at: [-7.6, -0.4], size: 14, color: K.muted, z: 30 });
      g.black = card(4.8, 1.2, 'Mr. Black', 2.8, ctx);
      g.white = card(8.2, 1.2, 'Miss White', 2.8, ctx);
      g.box = [-10, verdicts ? -2.9 : -0.9, 9.8, 4.1];
    } else {
      g.bench = [line([-2.2, 2.8], [2.2, 2.8]), line([-2.2, 2.8], [-2.2, 1.6]), line([2.2, 2.8], [2.2, 1.6]), line([-2.2, 1.6], [2.2, 1.6])];
      g.judge = art(FG.ART.bust, { at: [0, 3.9], h: 2.0 });
      g.gavel = art(FG.ART.gavel, { at: [1.4, 3.12], h: 0.75, stroke: K.muted });
      g.jury = [FG.rect(-3.2, 0, 3.2, 1.4, { stroke: K.muted, width: 2, z: 5 })];
      [-2.4, -0.8, 0.8, 2.4].forEach((x) => g.jury.push(art(FG.ART.bust, { at: [x, 0.7], h: 1.0 })));
      g.juryName = Text('jury', { at: [0, -0.4], size: 13, color: K.muted, z: 30 });
      g.black = card(-1.75, -3.3, 'Mr. Black', 3.1, ctx);
      g.white = card(1.75, -3.3, 'Miss White', 3.1, ctx);
      g.box = [-3.4, verdicts ? -7.4 : -5.5, 3.4, 5.0];
    }
    return g;
  }
  const courtParts = (g) => live([g.bench, g.judge, g.gavel, g.jury, g.juryName, g.black.frame, g.black.bust, g.black.name, g.white.frame, g.white.bust, g.white.name]);
  // the fact on a board along the top
  function board(ctx) {
    const A = area(ctx), ui = ctx.uiScale;
    const t = rich(ctx, [['Whoever committed the crime is ', W_], ['color-blind', K.blind], ['.', W_]], [A.cx, A.y0 + 14], { size: ctx.narrow ? 16 : 20, width: Math.min(A.w - 30, 620 * ui) });
    const frame = W.rectMob([t.x0 - 14, A.y0 + 4, t.x1 - t.x0 + 28, t.h + 20], { z: 50, stroke: K.text });
    return { text: t, frame, h: t.h + 20 };
  }

  // 2 ------------------------------------------------------------------
  beat('trial', {
    learn: 'A trial. One fact is proved: whoever committed the crime is color-blind. Two main suspects: Mr. Black and Miss White.',
    teach: 'The trial and its one fact.',
    ask: 'What has the court established?',
    answer: 'If a person is guilty, then he or she is color-blind.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const g = court(ctx, false), b = board(ctx);
    ctx.frameNow(g.box, { insets: { top: Math.ceil(b.h + 18) }, pad: 10 });
    await ctx.play(LaggedStart([Create(g.bench, { runTime: 0.9 }), Create(g.judge, { runTime: 0.9 }), Create(g.gavel, { runTime: 0.5 }), Create(g.jury, { runTime: 1 }), Write(g.juryName, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(LaggedStart([Create(g.black.frame, { runTime: 0.6 }), Create(g.black.bust, { runTime: 0.7 }), Write(g.black.name, { runTime: 0.5 }),
      Create(g.white.frame, { runTime: 0.6 }), Create(g.white.bust, { runTime: 0.7 }), Write(g.white.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(Create(b.frame, { runTime: 0.6 }), b.text.show());
  });

  // 3 ------------------------------------------------------------------
  beat('black-guess', {
    learn: 'The prosecutor proves Mr. Black is color-blind. Must the jury find him guilty? Tap your verdict.',
    teach: 'Tap a verdict for Mr. Black.',
    ask: 'Must the jury find Mr. Black guilty?',
    answer: 'No. Being color-blind is consistent with guilt but does not prove it.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'guilty', text: 'Yes, he must be guilty.' }, { id: 'not-necessarily', text: 'Not necessarily.' }], { size: n ? 15 : 17 }));
    const b = board(ctx);
    const cb = card(-2.0, 0, 'Mr. Black', 3.3, ctx), cw = card(2.0, 0, 'Miss White', 3.3, ctx);
    ctx.frameNow([-4.0, -2.2, 4.0, 2.3], { insets: Object.assign({ top: Math.ceil(b.h + 18) }, w.inset()), pad: 8 });
    const st = stamp(ctx, [cb.x, -0.45], STAMP_BLACK);
    await ctx.play(Create(b.frame, { runTime: 0.5 }), b.text.show());
    await ctx.play(LaggedStart([Create(cb.frame, { runTime: 0.6 }), Create(cb.bust, { runTime: 0.7 }), Write(cb.name, { runTime: 0.5 }),
      Create(cw.frame, { runTime: 0.6 }), Create(cw.bust, { runTime: 0.7 }), Write(cw.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'not-necessarily' });
    const ok = pick === 'not-necessarily';
    ctx.say(ok ? 'Not necessarily. Plenty of innocent people are color-blind too. Let’s draw it.'
      : 'Most juries would lean that way. But plenty of innocent people are color-blind too. Let’s draw it.', 'Mr. Black: let’s draw it.');
    await ctx.play(w.reveal('not-necessarily'));
  });

  // The fact as circles: color-blind (gold) outside, guilty (teal) inside. On a wide stage the person's card sits left of the diagram,
  // on a phone above it. `who`: null, or { name, stamp } for a card; the card is wide enough for its stamp at the stage's real scale.
  // The scene frames itself (the card's width depends on the camera); `o.top` is the top band in px (default: the sentence).
  function eulerScene(ctx, parts, who, o = {}) {
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const sent = parts ? rich(ctx, parts, [A.cx, A.y0 + 4], { size: n ? 15 : 18 }) : { mobs: [], h: -14, show: () => E.Wait(0) };
    const top = o.top ?? Math.ceil(sent.h + 14);
    const R = 3, c = who ? (n ? [0, -0.6] : [3.9, 0]) : [0, 0];
    const eu = euler(ctx, [{ id: 'b', label: o.outer || 'color-blind', color: o.outerColor || K.blind, angle: 130 }, { id: 'a', label: o.inner || 'guilty', color: o.innerColor || K.guilty, angle: 90 }], 'nested', c, R);
    let box = eu.region();
    const chip = {};
    if (who) {
      const at = n ? [0, 4.3] : [-3.65, 0], ch = 1.9, stampPx = stampWidth(ctx, who.stamp);
      let cw = 5.5;
      const boxFor = () => (n ? [-Math.max(4.4, cw / 2 + 0.15), box[1], Math.max(4.4, cw / 2 + 0.15), at[1] + ch / 2] : [at[0] - cw / 2, box[1], box[2], box[3]]);
      for (let k = 0; k < 4; k++) {
        ctx.frameNow(boxFor(), { insets: { top }, pad: 8 });
        cw = Math.max(5.5, 1.9 + (stampPx + 24 * ui) / ctx.scene.cam.s);
      }
      chip.at = at; chip.cw = cw;
      chip.frame = [FG.rect(at[0] - cw / 2, at[1] - ch / 2, at[0] + cw / 2, at[1] + ch / 2, { stroke: K.text, width: 2, z: 5 })];
      chip.bust = art(FG.ART.bust, { at: [at[0] - cw / 2 + 0.95, at[1] - 0.05], h: 1.55 });
      chip.name = Text(who.name, { at: [at[0] - cw / 2 + 1.9, at[1] + 0.5], align: 'left', size: n ? 14 : 16, color: K.text, z: 30 });
      box = boxFor();
    }
    ctx.frameNow(box, { insets: { top }, pad: 8 });
    return { sent, top, eu, chip, R, c, box, ui };
  }
  // a spot in the gold ring (outside the teal circle), clear of the tap spot a learner or the checker would use
  const ringSpot = (sc) => [sc.c[0] + sc.R * 0.05, sc.c[1] + sc.R * 0.62];
  // the stamp of a chip, after the camera is set
  function chipStamp(ctx, sc, parts) {
    const n = ctx.narrow, at = sc.chip.at, cw = sc.chip.cw;
    return stamp(ctx, [at[0] - cw / 2 + 1.9, at[1] - 0.4], parts, { align: 'left', size: n ? 13 : 14 });
  }
  async function drawScene(ctx, sc, opts = {}) {
    await ctx.play(sc.sent.show());
    await ctx.play(AnimGroup([sc.eu.show(), ...(opts.chip === false ? [] : [Create(sc.chip.frame, { runTime: 0.6 }), Create(sc.chip.bust, { runTime: 0.7 }), Write(sc.chip.name, { runTime: 0.5 })])]));
  }

  // 4 ------------------------------------------------------------------
  beat('euler', {
    learn: 'Draw the fact. Everyone guilty is color-blind, so the guilty circle sits inside the color-blind circle.',
    teach: 'The fact as circles.',
    ask: 'Why does “guilty” go inside?',
    answer: 'It is the hypothesis: whoever is guilty is also color-blind.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const sc = (S.sc = eulerScene(ctx, FACT, null));
    ctx.frameNow(sc.box, { insets: { top: sc.top }, pad: 8 });
    await ctx.play(sc.sent.show());
    await ctx.play(sc.eu.show());
  });

  // 5 ------------------------------------------------------------------
  beat('place-black', {
    learn: 'Mr. Black is color-blind. Tap where he belongs in the diagram.',
    teach: 'Tap where Mr. Black belongs.',
    ask: 'Where does Mr. Black belong?',
    answer: 'Somewhere in the color-blind circle; the diagram cannot say whether he is in the guilty circle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const sc = (S.sc = eulerScene(ctx, FACT, { name: 'Mr. Black', stamp: STAMP_BLACK }));
    const st = chipStamp(ctx, sc, STAMP_BLACK);
    await drawScene(ctx, sc);
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
    const w = sc.eu.regionChoice();
    const pick = await ctx.ask(w, { default: 'b' });
    const ok = pick === 'a' || pick === 'b';
    ctx.say(ok ? 'He’s somewhere inside the color-blind circle. Inside “guilty”, or just outside it? The diagram allows both. No verdict.'
      : 'Not outside: he is color-blind, so he’s in that circle. Inside “guilty”, or just outside it? The diagram allows both.', 'Two places he could be.');
    await ctx.play(w.reveal(['a', 'b']));
    const m1 = maybe(ctx, sc.eu, 'a', '?'), m2 = maybe(ctx, sc.eu, 'b', '?', { at: ringSpot(sc) });
    await ctx.play(m1.show(), m2.show());
  });

  // 6 ------------------------------------------------------------------
  beat('place-white', {
    learn: 'Miss White’s lawyer proves she is not color-blind. Tap where she belongs.',
    teach: 'Tap where Miss White belongs.',
    ask: 'Where does Miss White belong?',
    answer: 'Outside both circles, so she is not guilty.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const sc = (S.sc = eulerScene(ctx, FACT, { name: 'Miss White', stamp: STAMP_WHITE }));
    const st = chipStamp(ctx, sc, STAMP_WHITE);
    await drawScene(ctx, sc);
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
    const w = sc.eu.regionChoice();
    const pick = await ctx.ask(w, { default: 'out' });
    const ok = pick === 'out';
    ctx.say(ok ? 'Outside the color-blind circle, so outside the guilty circle too. Miss White is not guilty: that verdict is forced.'
      : 'Not inside: she isn’t color-blind. Outside the big circle means outside “guilty” too. Miss White is not guilty.', 'Miss White: outside both.');
    const me = person(ctx, sc.eu, 'white', 'out', 'Miss White');
    await ctx.play(w.reveal('out'));
    await ctx.play(me.show());
    await ctx.play(Indicate(sc.eu.circle('a'), { scale: 1.12, runTime: 0.9 }));
  });

  // 7 ------------------------------------------------------------------
  beat('two-arguments', {
    learn: 'Mr. Black’s argument folds into the converse, which may be false: not valid. Miss White’s folds into the contrapositive: valid.',
    teach: 'Each argument folded into one.',
    ask: 'Which argument rests on a statement equivalent to the fact?',
    answer: 'Miss White’s: the contrapositive is equivalent. Mr. Black’s rests on the converse, which may be false.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? 14 : 19, gap = (n ? 5 : 10) * ui, y0 = A.y0 + (n ? 18 : 46) * ui;
    const colW = n ? A.w : (A.w - 36 * ui) / 2;
    const blocks = [{ name: 'Mr. Black', lines: BLACK, folded: CONVERSE, tag: 'converse', note: 'may be false: not valid', noteColor: K.muted },
      { name: 'Miss White', lines: WHITE, folded: CONTRA, tag: 'contrapositive', note: 'equivalent: valid', noteColor: W_ }];
    let ny = y0;
    const made = blocks.map((b, k) => {
      const x0 = n ? A.x0 : A.x0 + k * (colW + 36 * ui);
      let y = n ? ny : y0;
      const head = row(ctx, b.name, y, { x: x0 + colW / 2, size: n ? 16 : 21 });
      y += head.h + gap * 1.5;
      const l1 = rich(ctx, FACT, [x0 + colW / 2, y], { size, width: colW });
      y += l1.h + gap;
      const l2 = rich(ctx, b.lines[0], [x0 + colW / 2, y], { size, width: colW });
      const y2 = y;
      y += l2.h + gap;
      const l3 = rich(ctx, b.lines[1], [x0 + colW / 2, y], { size, width: colW });
      const fold = rich(ctx, b.folded, [x0 + colW / 2, y2], { size, width: colW });
      const tag = row(ctx, b.tag, y2 + fold.h + gap, { x: x0 + colW / 2, size: n ? 16 : 21 });
      const note = row(ctx, b.note, y2 + fold.h + gap + tag.h + gap * 0.6, { x: x0 + colW / 2, size: n ? 14 : 18, color: b.noteColor });
      const end = Math.max(y + l3.h, y2 + fold.h + gap + tag.h + gap * 0.6 + note.h);
      ny = end + (n ? 14 : 0) * ui;
      return { head, l1, l2, l3, fold, tag, note };
    });
    S.args = made;
    await ctx.play(AnimGroup(made.map((m) => Write(m.head.m, { runTime: 0.6 }))));
    await ctx.play(AnimGroup(made.map((m) => LaggedStart([m.l1.show(), m.l2.show(), m.l3.show()], { lagRatio: 0.7 }))));
    await ctx.wait(0.4);
    // lines two and three fold into one if-then
    await ctx.play(FadeOut(made.flatMap((m) => [m.l2.mobs, m.l3.mobs]).flat(), { runTime: 0.6 }));
    await ctx.play(AnimGroup(made.map((m) => m.fold.show())));
    await ctx.play(AnimGroup(made.map((m) => Write(m.tag.m, { runTime: 0.8 }))));
    await ctx.play(AnimGroup(made.map((m) => Write(m.note.m, { runTime: 0.8 }))));
  });

  // 8 ------------------------------------------------------------------
  beat('patterns', {
    learn: 'Four patterns. Two always work: a, so b; and not b, so not a. The other two make the converse error and the inverse error.',
    teach: 'Four patterns of argument.',
    ask: 'Which pattern did the prosecutor use against Mr. Black?',
    answer: 'a → b, b, therefore a: the converse error.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow, ui = ctx.uiScale, R = n ? 2.3 : 2.0;
    const fsT = n ? 14 : 16, fsW = n ? 15 : 18;
    // the formula and its verdict word sit below each circle at measured pixel sizes, so they never meet at any text size
    const th = Math.max(...PATTERNS.map((p) => W.measure(p.tex, { tex: true, size: fsT * ui }).h));
    const wh = Math.max(...PATTERNS.map((p) => W.measure(p.word, { size: fsW * ui }).h));
    const g1 = 8 * ui, g2 = 6 * ui, block = g1 + th + g2 + wh;
    const cx = R + 0.25;
    let centers, box;
    const layout = () => {
      const s = ctx.scene.cam.s;
      if (n) {
        const dy = 2 * R + (block + 18 * ui) / s;
        centers = [[-cx, dy / 2], [cx, dy / 2], [-cx, -dy / 2], [cx, -dy / 2]];
        box = [-cx - R - 0.15, -dy / 2 - R - block / s - 0.1, cx + R + 0.15, dy / 2 + R + 0.35];
      } else {
        centers = [[-9, 0], [-3, 0], [3, 0], [9, 0]];
        box = [-12.2, -R - block / s - 0.2, 12.2, R + 0.9];
      }
    };
    for (let k = 0; k < 5; k++) { layout(); ctx.frameNow(box, { pad: 8 }); }
    layout();
    const cells = PATTERNS.map((p, i) => {
      const c = centers[i];
      const eu = euler(ctx, [{ id: 'b', label: 'b', color: K.blind, angle: 130 }, { id: 'a', label: 'a', color: K.guilty, angle: 90 }], 'nested', c, R, n ? 13 : 15);
      const sc = () => ctx.scene.cam.s;
      const tex = new E.Label(p.tex, { at: () => [c[0], c[1] - R - (g1 + th / 2) / sc()], size: fsT, color: W_, z: 30 });
      const word = Text(p.word, { at: () => [c[0], c[1] - R - (g1 + th + g2 + wh / 2) / sc()], size: fsW, color: p.word === 'valid' ? W_ : K.muted, z: 30 });
      const dot = person(ctx, eu, p.id, p.start, '');
      const alt = p.move ? maybe(ctx, eu, p.start, '') : null;
      return { p, eu, tex, word, dot, alt };
    });
    S.cells = cells;
    for (const c of cells) {
      await ctx.play(c.eu.show(), Write(c.tex, { runTime: 0.9 }));
      await ctx.play(c.dot.show());
      if (c.p.move) await ctx.play(c.alt.show(), c.eu.moveToken(c.p.id, c.p.move));
      await ctx.play(Write(c.word, { runTime: 0.6 }));
    }
  });

  // 9 ------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: “invalid” doesn’t mean Mr. Black is innocent. He might be guilty. This evidence just can’t prove it.',
    teach: 'Invalid is not the same as false.',
    ask: 'If an argument is invalid, is its conclusion false?',
    answer: 'Not necessarily. Invalid means the conclusion doesn’t follow from the premises; it may still happen to be true.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), ui = ctx.uiScale;
    const r1 = row(ctx, 'Invalid does not mean innocent.', A.y0 + 6, { size: ctx.narrow ? 17 : 21 });
    const r2 = rich(ctx, [['He might still be ', W_], ['guilty', K.guilty], ['.', W_]], [A.cx, A.y0 + 6 + r1.h + 6 * ui], { size: ctx.narrow ? 16 : 19 });
    const top = Math.ceil(r1.h + r2.h + 28 * ui);
    const sc = (S.sc = eulerScene(ctx, null, { name: 'Mr. Black', stamp: STAMP_BLACK }, { top }));
    const st = chipStamp(ctx, sc, STAMP_BLACK);
    const m1 = maybe(ctx, sc.eu, 'a', '?'), m2 = maybe(ctx, sc.eu, 'b', '?', { at: ringSpot(sc) });
    const glow = new Dot(sc.eu.anchor('a'), { r: 4.5 * ui, style: { fill: K.text, stroke: 'none' }, z: 52 });
    glow.addUpdater((m) => { m.p = sc.eu.anchor('a'); });
    glow.set({ opacity: 0 }); ctx.scene.add(glow);
    await ctx.play(Write(r1.m, { runTime: 1 }));
    await ctx.play(AnimGroup([sc.eu.show(), Create(sc.chip.frame, { runTime: 0.6 }), Create(sc.chip.bust, { runTime: 0.7 }), Write(sc.chip.name, { runTime: 0.5 })]));
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
    await ctx.play(m1.show(), m2.show());
    await ctx.wait(0.3);
    await ctx.play(FadeIn(glow, { runTime: 0.8 }), Indicate(m1.dot, { scale: 1.6, runTime: 0.9 }));
    await ctx.play(r2.show());
  });

  // 10 -----------------------------------------------------------------
  beat('sort-args', {
    learn: 'Judge four arguments. Is each valid, or does it make the converse error or the inverse error? Sort them.',
    teach: 'Sort each argument.',
    ask: 'Which pattern does the Eloise argument follow?',
    answer: 'a → b, not b, therefore not a (graduate → never forgets; she forgets; so not a graduate): valid.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const w = (S.sorter = W.sorter(ctx.scene, CARDS, BINS, {}));
    ctx.frameNow([-5, -2.5, 5, 2.5], { insets: w.inset(), pad: 8 });
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, ARG_KEY) });
    ctx.say('The leopard swaps the statement: converse error. The moth denies the hypothesis: inverse error. Eloise and the pencil are valid.', 'Each argument sorted.');
    await ctx.play(w.reveal(ARG_KEY));
    // each argument's pattern, in symbols, above the bins
    const n = ctx.narrow, pos = n ? [[0, 1.5], [0, 0.6], [0, -0.3], [0, -1.2]] : [[-3.4, 0.7], [3.4, 0.7], [-3.4, -0.5], [3.4, -0.5]];
    const labs = ARG_PATTERNS.map(([name, tex], i) => new E.Label(`\\text{${name}: }${tex}`, { at: pos[i], size: n ? 15 : 17, color: W_, z: 30 }));
    await ctx.play(LaggedStart(labs.map((l) => FadeIn(l, { runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // the four sorted arguments written as patterns
  const ARG_PATTERNS = [['leopard', pat1(...FORMS.p2)], ['moths', pat1(...FORMS.p3)], ['Eloise', pat1(...FORMS.p4)], ['pencil', pat1(...FORMS.p1)]];
  // the classroom: three pupils at desks and a clock at ten to twelve
  function classroom(ctx) {
    const n = ctx.narrow, g = {};
    const xs = n ? [-2.9, 0, 2.9] : [-4.2, -1.4, 1.4];
    g.pupils = xs.map((x) => art(FG.ART.pupil, { at: [x, 0.3], h: 2.6, w: 2.8 }));
    g.clock = art(FG.ART.clock, { at: n ? [0, 3.3] : [4.2, 2.3], h: n ? 2.2 : 2.4 });
    g.floor = [FG.line(n ? [-4.4, -1.0] : [-5.8, -1.0], n ? [4.4, -1.0] : [5.8, -1.0], { stroke: K.muted, width: 1.6 })];
    g.box = n ? [-4.6, -1.3, 4.6, 4.7] : [-5.8, -1.3, 5.8, 3.8];
    return g;
  }
  const argLines = (ctx, y, width) => {
    const A = area(ctx), size = ctx.narrow ? 15 : 17, gap = 4 * ctx.uiScale;
    const out = [];
    let yy = y;
    for (const parts of CLASS_ARG) { const r = rich(ctx, parts, [A.cx, yy], { size, width }); out.push(r); yy += r.h + gap; }
    return { lines: out, h: yy - y - gap };
  };

  // 11 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. Students stop paying attention if the class is boring. This class isn’t boring. So they’ll pay attention. Valid?',
    teach: 'Your turn: judge the classroom argument.',
    ask: 'Is the argument valid?',
    answer: 'No. Its pattern is a → b, not a, therefore not b: the inverse error. A class that isn’t boring can still lose attention.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'valid', text: 'Valid: they will pay attention.' }, { id: 'converse', text: 'Invalid: the converse error.' }, { id: 'inverse', text: 'Invalid: the inverse error.' }], { size: n ? 15 : 17, markWrong: true }));
    const arg = argLines(ctx, A.y0 + 4, Math.min(A.w, 760 * ctx.uiScale));
    const top = Math.ceil(arg.h + 18);
    const g = classroom(ctx);
    ctx.frameNow(g.box, { insets: Object.assign({ top }, w.inset()), pad: 8 });
    await ctx.play(LaggedStart(arg.lines.map((r) => r.show()), { lagRatio: 0.6 }));
    await ctx.play(LaggedStart([Create(g.floor, { runTime: 0.5 }), Create(g.pupils, { runTime: 1 }), Create(g.clock, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'inverse' });
    const ok = pick === 'inverse';
    ctx.say(ok ? 'Right: the inverse error. Not boring doesn’t rule out drifting off. It could be just before lunch.'
      : pick === 'valid' ? 'It sounds fair, which is why it’s tempting. But students drift for other reasons. Not boring doesn’t force attention: inverse error.'
        : 'Invalid, yes, but it denies the hypothesis rather than swapping: “not boring, so not drifting”. That’s the inverse error.', 'The inverse error.');
    const before = new Set(ctx.scene.mobs);
    await ctx.play(w.reveal('inverse'));
    const added = ctx.scene.mobs.filter((m) => !before.has(m));
    await wipe(ctx, 0.6, [w.mobs, added, arg.lines.map((r) => r.mobs)]);
    const R = n ? 2.9 : 2.6;
    const eu = euler(ctx, [{ id: 'b', label: 'stop paying attention', color: K.blind, angle: 90 }, { id: 'a', label: '', color: K.guilty, angle: 90 }], 'nested', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: Object.assign({ top }, w.inset()), pad: 6 });
    // the teal circle's name sits inside it, wrapped to fit, so it never crosses a stroke
    const nsz = n ? 13 : 16, nw = Math.ceil(W.measure('class is', { size: nsz * ctx.uiScale }).w + 6);
    const name = Text('class is boring', { at: [R * -0.28, R * -0.18], size: nsz, width: nw, color: K.guilty, z: 40 });
    ctx.scene.add(name); name.set({ opacity: 0 });
    await ctx.play(eu.show(), FadeIn(name, { runTime: 0.8 }));
    const me = maybe(ctx, eu, 'out', 'this class?', { dx: 14, dy: 22, align: 'right', valign: 'top' });
    const alt = maybe(ctx, eu, 'b', 'before lunch?', { at: [R * 0.57, R * 0.4], dx: 0, dy: 10 * ctx.uiScale + 3, align: 'center', valign: 'top', width: Math.ceil(Math.max(W.measure('before', { size: (n ? 15 : 18) * ctx.uiScale }).w, W.measure('lunch?', { size: (n ? 15 : 18) * ctx.uiScale }).w) + 4) });
    await ctx.play(me.show());
    await ctx.play(alt.show());
  });

  // 12 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'The verdicts. Miss White is cleared, because that deduction is valid. Mr. Black’s color blindness proves nothing on its own.',
    teach: 'The two verdicts.',
    ask: 'What more would the prosecutor need?',
    answer: 'Evidence that singles Mr. Black out; color blindness only puts him in a crowd.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow, ui = ctx.uiScale;
    const g = court(ctx, true);
    ctx.frameNow(g.box, { pad: 10 });
    const wd = (n ? 3.0 : 2.7) * ctx.scene.cam.s;
    const py = g.black.yc - 2.0 - (n ? 1.0 : 1.0);
    const vb = Text('no verdict from this evidence', { at: [g.black.x, py], size: n ? 14 : 15, width: wd, color: K.muted, z: 30 });
    const vw = Text('not guilty: it follows', { at: [g.white.x, py], size: n ? 14 : 15, width: wd, color: W_, z: 30 });
    for (const m of courtParts(g)) ctx.scene.add(m);
    S.verdicts = [vb, vw];
    await ctx.play(LaggedStart([Create(g.bench, { runTime: 0.6 }), Create(g.judge, { runTime: 0.6 }), Create(g.gavel, { runTime: 0.4 }), Create(g.jury, { runTime: 0.8 }), Write(g.juryName, { runTime: 0.4 })], { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Create(g.black.frame, { runTime: 0.5 }), Create(g.black.bust, { runTime: 0.6 }), Write(g.black.name, { runTime: 0.4 }),
      Create(g.white.frame, { runTime: 0.5 }), Create(g.white.bust, { runTime: 0.6 }), Write(g.white.name, { runTime: 0.4 })], { lagRatio: 0.2 }));
    await ctx.wait(0.3);
    await ctx.play(Write(vw, { runTime: 1.2 }));
    await ctx.wait(0.3);
    await ctx.play(Write(vb, { runTime: 1.2 }));
  });

  // 13 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: chain two if-thens together. A talking flower in a looking-glass garden explains why other gardens are so quiet.',
    teach: 'Next: Arguments with Two Premises.',
    ask: 'If soft beds make flowers sleepy and sleepy flowers don’t talk, what follows?',
    answer: 'Flowers in soft beds don’t talk. The next lesson shows why that must follow.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? 16 : 20, gap = 8 * ui;
    const l1 = rich(ctx, [['too-soft bed', K.soft], [' → ', W_], ['sleepy flowers', K.sleepy]], [A.cx, A.y0 + 6], { size });
    const l2 = rich(ctx, [['sleepy flowers', K.sleepy], [' → ', W_], ['silent flowers', K.silent]], [A.cx, A.y0 + 6 + l1.h + gap], { size });
    const q = row(ctx, '?', A.y0 + 6 + l1.h + l2.h + 2 * gap, { size: n ? 26 : 32 });
    const top = Math.ceil(l1.h + l2.h + q.h + 3 * gap + 14);
    const xs = n ? [-2.8, -1.4, 0, 1.4, 2.8] : [-4.4, -2.2, 0, 2.2, 4.4], hs = n ? [1.7, 1.7, 2.5, 1.7, 1.7] : [2.4, 2.4, 3.4, 2.4, 2.4];
    const tulips = xs.map((x, i) => art(FG.ART.tulip, { at: [x, -0.3 + hs[i] / 2], h: hs[i], w: hs[i] * 0.9 }));
    const ground = [FG.line([n ? -3.4 : -5.6, -0.3], [n ? 3.4 : 5.6, -0.3], { stroke: K.muted, width: 1.6 })];
    ctx.frameNow([n ? -3.5 : -5.8, -0.5, n ? 3.5 : 5.8, n ? 2.4 : 3.3], { insets: { top }, pad: 8 });
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.5 }), ...tulips.map((t) => Create(t, { runTime: 0.9 }))], { lagRatio: 0.2 }));
    await ctx.play(l1.show());
    await ctx.play(l2.show());
    await ctx.play(Write(q.m, { runTime: 0.8 }));
  });

  root.LESSON = { title: 'Valid and Invalid Deductions', beats };
})(window);
