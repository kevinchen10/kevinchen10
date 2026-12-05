// "Valid and Invalid Deductions": the opening quote, then 34 beats (35 steps in all). Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them.
// Colors: "guilty" is quantity a (teal) and "color-blind" is quantity b (gold) in the fact, the circles and the pattern letters.
// The same two colors carry the classroom ("the class is boring" teal, "the students stop paying attention" gold) and the
// rewritten "All …" and "No …" sentences (hypothesis teal, conclusion gold).
// "valid" is white and "invalid" is gray; green and red only ever mean right and wrong.
// S holds what later beats reuse; the first real beat (trial, step 2) resets it, so replaying the beats up to any step always
// rebuilds the same picture. A beat that starts a new picture wipes the stage; a beat that adds to the picture before it builds on S.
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
  // A label of "?" sits inside the ring; any other label sits beside it. o.r: the ring's radius in px (default 10, scaled).
  function maybe(ctx, eu, region, label, o = {}) {
    const ui = ctx.uiScale, r = o.r ?? 10 * ui, size = o.size ?? fs(ctx);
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

  // ================================================================== the trial
  beat('trial', {
    learn: 'A trial. Mr. Black and Miss White are *suspects*: one may have done the crime. The *jury*, in the box, decides who is guilty.',
    teach: 'A courtroom, a jury and two suspects.',
    ask: 'Who are the suspects, and who decides?',
    answer: 'Mr. Black and Miss White. The jury decides whether a suspect is guilty.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const g = court(ctx, false), b = board(ctx);
    S.board = b; // written in the next step; the courtroom already leaves room for it
    ctx.frameNow(g.box, { insets: { top: Math.ceil(b.h + 18) }, pad: 10 });
    await ctx.play(LaggedStart([Create(g.bench, { runTime: 0.9 }), Create(g.judge, { runTime: 0.9 }), Create(g.gavel, { runTime: 0.5 }), Create(g.jury, { runTime: 1 }), Write(g.juryName, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(LaggedStart([Create(g.black.frame, { runTime: 0.6 }), Create(g.black.bust, { runTime: 0.7 }), Write(g.black.name, { runTime: 0.5 }),
      Create(g.white.frame, { runTime: 0.6 }), Create(g.white.bust, { runTime: 0.7 }), Write(g.white.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
  });

  beat('fact', {
    learn: 'The court has proved one fact, now on the board. *Color-blind* people can’t tell some colors apart, such as red from green.',
    teach: 'The one fact the court has proved.',
    ask: 'What has the court established?',
    answer: 'Whoever committed the crime is color-blind: if a person is guilty, then he or she is color-blind.',
  }, async (ctx) => {
    ctx.say();
    const b = S.board;
    await ctx.play(Create(b.frame, { runTime: 0.6 }), b.text.show());
  });

  beat('black-evidence', {
    learn: 'The *prosecutor*, the lawyer who tries to show a suspect is guilty, proves that Mr. Black is color-blind: see the stamp on his card.',
    teach: 'Proof: Mr. Black is color-blind.',
    ask: 'What has the prosecutor proved?',
    answer: 'That Mr. Black is color-blind, like whoever committed the crime.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    // the two answer boxes are built now (and shown in the next step), so the picture leaves room for them
    const w = (S.opts = W.options(ctx.scene, [{ id: 'guilty', text: 'Yes, he must be guilty.' }, { id: 'not-necessarily', text: 'Not necessarily.' }], { size: n ? 15 : 17 }));
    const b = board(ctx);
    const cb = card(-2.0, 0, 'Mr. Black', 3.3, ctx), cw = card(2.0, 0, 'Miss White', 3.3, ctx);
    ctx.frameNow([-4.0, -2.2, 4.0, 2.3], { insets: Object.assign({ top: Math.ceil(b.h + 18) }, w.inset()), pad: 8 });
    const st = stamp(ctx, [cb.x, -0.45], STAMP_BLACK);
    await ctx.play(Create(b.frame, { runTime: 0.5 }), b.text.show());
    await ctx.play(LaggedStart([Create(cb.frame, { runTime: 0.6 }), Create(cb.bust, { runTime: 0.7 }), Write(cb.name, { runTime: 0.5 }),
      Create(cw.frame, { runTime: 0.6 }), Create(cw.bust, { runTime: 0.7 }), Write(cw.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.wait(0.3);
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
  });

  beat('black-guess', {
    learn: 'Must the jury decide that Mr. Black is guilty? Tap one of the two boxes below, then the arrow at right (it says “check”).',
    teach: 'Tap a box below: must Mr. Black be guilty?',
    ask: 'Must the jury find Mr. Black guilty?',
    answer: 'No. Being color-blind is consistent with guilt but does not prove it.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'not-necessarily' });
    const ok = pick === 'not-necessarily';
    ctx.say(ok ? 'Not necessarily. Plenty of innocent people are color-blind too. Let’s draw the fact to see why.'
      : 'Tempting: he matches the fact. But plenty of innocent people are color-blind too. Let’s draw the fact to see why.', 'Mr. Black: let’s draw it.');
    await ctx.play(w.reveal('not-necessarily'));
  });

  // The fact as circles: color-blind (gold) outside, guilty (teal) inside, in a gray box (the "outside both" place).
  // On a phone the outer name sits higher on its circle (120 degrees), so it stays inside the gray box.
  // On a wide stage the person's card sits left of the diagram, on a phone above it. `who`: null, or { name, stamp } for a card;
  // the card is wide enough for its stamp at the stage's real scale.
  // The scene frames itself (the card's width depends on the camera); `o.top` is the top band in px (default: the sentence).
  function eulerScene(ctx, parts, who, o = {}) {
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const sent = parts ? rich(ctx, parts, [A.cx, A.y0 + 4], { size: n ? 15 : 18 }) : { mobs: [], h: -14, show: () => E.Wait(0) };
    const top = o.top ?? Math.ceil(sent.h + 14);
    const R = 3, c = who ? (n ? [0, -0.6] : [3.9, 0]) : [0, 0];
    const eu = euler(ctx, [{ id: 'b', label: o.outer || 'color-blind', color: o.outerColor || K.blind, angle: n ? 120 : 130 }, { id: 'a', label: o.inner || 'guilty', color: o.innerColor || K.guilty, angle: 90 }], 'nested', c, R);
    let box = eu.region();
    const gray = [FG.rect(box[0], box[1], box[2], box[3], { stroke: K.muted, width: 1.5, z: 2 })];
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
    return { sent, top, eu, gray, chip, R, c, box, ui };
  }
  // a spot in the gold ring (outside the teal circle), clear of the tap spot a learner or the checker would use
  const ringSpot = (sc) => [sc.c[0] + sc.R * 0.05, sc.c[1] + sc.R * 0.62];
  // the stamp of a chip, after the camera is set
  function chipStamp(ctx, sc, parts) {
    const n = ctx.narrow, at = sc.chip.at, cw = sc.chip.cw;
    return stamp(ctx, [at[0] - cw / 2 + 1.9, at[1] - 0.4], parts, { align: 'left', size: n ? 13 : 14 });
  }
  const chipIn = (sc) => [Create(sc.chip.frame, { runTime: 0.6 }), Create(sc.chip.bust, { runTime: 0.7 }), Write(sc.chip.name, { runTime: 0.5 })];
  async function drawScene(ctx, sc) {
    await ctx.play(sc.sent.show());
    await ctx.play(AnimGroup([sc.eu.show(), Create(sc.gray, { runTime: 0.8 }), ...chipIn(sc)]));
  }
  const DIRECT_TAP = 'Tap a spot in the circles or the gray box, then the arrow at right (check).';

  // ================================================================== the fact as circles
  beat('as-if-then', {
    learn: 'First, as an if-then. “Whoever committed the crime” is the guilty person, so: if a person is guilty, then he or she is color-blind.',
    teach: 'The fact as an if-then.',
    ask: 'How does the fact read as an if-then?',
    answer: 'If a person is guilty, then he or she is color-blind.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const sc = (S.sc = eulerScene(ctx, FACT, null));
    await ctx.play(sc.sent.show());
  });

  beat('euler', {
    learn: 'Draw it as circles, as in earlier lessons: “guilty” (teal) inside “color-blind” (gold), because every guilty person is color-blind.',
    teach: 'The fact as circles.',
    ask: 'Why does “guilty” go inside?',
    answer: 'Every guilty person is color-blind, so the guilty circle lies inside the color-blind circle. Guilty is the hypothesis.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.sc.eu.show());
  });

  beat('regions', {
    learn: 'Anyone fits in one of three places: 1, inside both circles; 2, in the big circle only; 3, outside both, in the gray box.',
    teach: 'Three places: 1, 2 and 3.',
    ask: 'Where could a person be in this diagram?',
    answer: 'Inside both circles, in the color-blind circle only, or outside both circles.',
  }, async (ctx) => {
    ctx.say();
    const sc = S.sc, eu = sc.eu, size = ctx.narrow ? 18 : 22;
    const nums = [['1', 'a'], ['2', 'b'], ['3', 'out']].map(([t, r]) => Text(t, { at: eu.anchor(r), size, color: K.muted, z: 40 }));
    await ctx.play(Create(sc.gray, { runTime: 0.8 }));
    await ctx.play(LaggedStart(nums.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  beat('place-black', {
    learn: 'Mr. Black is color-blind. Where does he belong? ' + DIRECT_TAP,
    teach: 'Tap the diagram for Mr. Black.',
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
    S.marks = [m1, m2];
    await ctx.play(m1.show(), m2.show());
  });

  beat('black-why', {
    learn: 'Each dashed ring is a place he might be. The fact says the guilty are color-blind. It never says the color-blind are guilty.',
    teach: 'Why Mr. Black could be in either place.',
    ask: 'Why can’t the diagram place Mr. Black in one region?',
    answer: 'The fact puts every guilty person in the color-blind circle, but nothing keeps innocent color-blind people out of it: they fill the ring.',
  }, async (ctx) => {
    ctx.say();
    const [m1, m2] = S.marks;
    await ctx.play(Indicate(m1.dot, { scale: 1.6, runTime: 0.9 }));
    await ctx.play(Indicate(m2.dot, { scale: 1.6, runTime: 0.9 }));
  });

  beat('white-evidence', {
    learn: 'Now Miss White. Her lawyer, who speaks for her in court, proves that she is not color-blind: see the stamp on her card.',
    teach: 'Proof: Miss White is not color-blind.',
    ask: 'What has Miss White’s lawyer proved?',
    answer: 'That she is not color-blind.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const sc = (S.sc = eulerScene(ctx, FACT, { name: 'Miss White', stamp: STAMP_WHITE }));
    const st = chipStamp(ctx, sc, STAMP_WHITE);
    await drawScene(ctx, sc);
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
  });

  beat('place-white', {
    learn: 'Where does Miss White belong? ' + DIRECT_TAP,
    teach: 'Tap the diagram for Miss White.',
    ask: 'Where does Miss White belong?',
    answer: 'Outside both circles, so she is not guilty.',
  }, async (ctx) => {
    ctx.say();
    const sc = S.sc;
    const w = sc.eu.regionChoice();
    const pick = await ctx.ask(w, { default: 'out' });
    const ok = pick === 'out';
    ctx.say(ok ? 'Outside the color-blind circle, so outside the guilty circle inside it. Miss White is not guilty: that verdict is forced.'
      : 'Not inside: she isn’t color-blind. Outside the big circle means outside “guilty” too. Miss White is not guilty.', 'Miss White: outside both.');
    const me = person(ctx, sc.eu, 'white', 'out', 'Miss White');
    await ctx.play(w.reveal('out'));
    await ctx.play(me.show());
    await ctx.play(Indicate(sc.eu.circle('a'), { scale: 1.12, runTime: 0.9 }));
  });

  // ================================================================== arguments, deductions, valid
  // Both arguments as two columns (one above the other on a phone): a name, the fact, then two more lines. Lines two and three later
  // fold into one if-then with a tag and a note under it. Everything is placed at once and shown step by step.
  function argScene(ctx) {
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? 14 : 19, gap = (n ? 5 : 10) * ui, y0 = A.y0 + (n ? 10 : 46) * ui;
    const colW = n ? A.w : (A.w - 36 * ui) / 2, headSize = n ? 16 : 21;
    const blocks = [{ name: 'Mr. Black', lines: BLACK, folded: CONVERSE, tag: 'converse', note: 'may be false: not valid', noteColor: K.muted, word: 'invalid', wordColor: K.muted },
      { name: 'Miss White', lines: WHITE, folded: CONTRA, tag: 'contrapositive', note: 'equivalent: valid', noteColor: W_, word: 'valid', wordColor: W_ }];
    let ny = y0;
    return blocks.map((b, k) => {
      const x0 = n ? A.x0 : A.x0 + k * (colW + 36 * ui), xc = x0 + colW / 2;
      let y = n ? ny : y0;
      const head = row(ctx, b.name, y, { x: xc, size: headSize });
      // the circles' verdict, written beside the name
      const hw = W.measure(b.name, { size: headSize * ui }).w;
      const word = Text(b.word, { space: 'hud', at: [xc + hw / 2 + 12 * ui, y + head.h / 2], align: 'left', size: n ? 14 : 17, color: b.wordColor, z: 30 });
      y += head.h + gap * 1.5;
      const l1 = rich(ctx, FACT, [xc, y], { size, width: colW });
      y += l1.h + gap;
      const l2 = rich(ctx, b.lines[0], [xc, y], { size, width: colW });
      const y2 = y;
      y += l2.h + gap;
      const l3 = rich(ctx, b.lines[1], [xc, y], { size, width: colW });
      const fold = rich(ctx, b.folded, [xc, y2], { size, width: colW });
      const tag = row(ctx, b.tag, y2 + fold.h + gap, { x: xc, size: headSize });
      const note = row(ctx, b.note, y2 + fold.h + gap + tag.h + gap * 0.6, { x: xc, size: n ? 14 : 18, color: b.noteColor });
      const end = Math.max(y + l3.h, y2 + fold.h + gap + tag.h + gap * 0.6 + note.h);
      ny = end + (n ? 14 : 0) * ui;
      return { head, word, l1, l2, l3, fold, tag, note };
    });
  }
  const showArg = (m) => AnimGroup([Write(m.head.m, { runTime: 0.6 }), LaggedStart([m.l1.show(), m.l2.show(), m.l3.show()], { lagRatio: 0.7 })]);
  async function foldArg(ctx, m) {
    await ctx.play(FadeOut([...m.l2.mobs, ...m.l3.mobs], { runTime: 0.6 }));
    await ctx.play(m.fold.show());
  }

  beat('argument', {
    learn: 'The prosecutor’s case as three sentences: the fact, what he proved, and what he says follows. Together they form an *argument*.',
    teach: 'Mr. Black’s argument in three sentences.',
    ask: 'What are the three sentences of the prosecutor’s argument?',
    answer: 'If a person is guilty, then he or she is color-blind. Mr. Black is color-blind. So Mr. Black is guilty.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const made = (S.args = argScene(ctx));
    await ctx.play(showArg(made[0]));
  });

  beat('deduction', {
    learn: 'Here is Miss White’s lawyer’s argument too. Getting the last sentence from the ones before it is called a *deduction*.',
    teach: 'Miss White’s argument beside it.',
    ask: 'What is a deduction?',
    answer: 'Getting the last sentence of an argument from the sentences before it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(showArg(S.args[1]));
  });

  beat('valid', {
    learn: 'A deduction is *valid* if its conclusion, the last sentence, must be true whenever the sentences before it are true. If not, *invalid*.',
    teach: 'Valid: the last sentence is forced.',
    ask: 'What makes a deduction valid?',
    answer: 'Whenever the statements before it are true, its conclusion has to be true as well.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup(S.args.map((m) => Indicate(m.l3.mobs, { scale: 1.08, runTime: 1 }))));
  });

  beat('which-valid', {
    learn: 'The circles already showed it. Miss White had only one place, so her deduction is valid. Mr. Black had two, so his is invalid.',
    teach: 'Hers is valid; his is invalid.',
    ask: 'Which of the two deductions is valid?',
    answer: 'Miss White’s. Mr. Black’s conclusion does not have to be true, so his deduction is invalid.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.args[1].word, { runTime: 0.7 }));
    await ctx.play(Write(S.args[0].word, { runTime: 0.7 }));
  });

  beat('fold-black', {
    learn: 'A second check. To get from “color-blind” to “guilty”, his case needs a rule: if a person is color-blind, then he or she is guilty.',
    teach: 'The rule Mr. Black’s case needs.',
    ask: 'What rule does Mr. Black’s case need to get from “color-blind” to “guilty”?',
    answer: 'If a person is color-blind, then he or she is guilty.',
  }, async (ctx) => {
    ctx.say();
    await foldArg(ctx, S.args[0]);
  });

  beat('black-converse', {
    learn: 'It swaps the fact’s two halves, so it is the fact’s *converse*. A converse may be false even when the fact is true: invalid.',
    teach: 'The converse: it may be false.',
    ask: 'How is this if-then related to the fact?',
    answer: 'It is the converse: the hypothesis and the conclusion are swapped. A converse may be false even when the statement is true.',
  }, async (ctx) => {
    ctx.say();
    const m = S.args[0];
    await ctx.play(Write(m.tag.m, { runTime: 0.8 }));
    await ctx.play(Write(m.note.m, { runTime: 0.8 }));
  });

  beat('fold-white', {
    learn: 'Miss White’s case needs a rule the same way: if a person is not color-blind, then he or she is not guilty.',
    teach: 'The rule Miss White’s case needs.',
    ask: 'What rule does Miss White’s case need to get from “not color-blind” to “not guilty”?',
    answer: 'If a person is not color-blind, then he or she is not guilty.',
  }, async (ctx) => {
    ctx.say();
    await foldArg(ctx, S.args[1]);
  });

  beat('two-arguments', {
    learn: 'Swapped, with both halves denied: the *contrapositive*. It is logically equivalent to the fact, so it is true too. Valid.',
    teach: 'The contrapositive: equivalent, so valid.',
    ask: 'Which argument rests on a statement equivalent to the fact?',
    answer: 'Miss White’s: the contrapositive is equivalent. Mr. Black’s rests on the converse, which may be false.',
  }, async (ctx) => {
    ctx.say();
    const m = S.args[1];
    await ctx.play(Write(m.tag.m, { runTime: 0.8 }));
    await ctx.play(Write(m.note.m, { runTime: 0.8 }));
  });

  // ================================================================== the four patterns
  beat('letters', {
    learn: 'Now in letters, as before: guilty is $a$, color-blind is $b$. Mr. Black’s argument becomes $a \\to b$, then $b$, so $a$.',
    teach: 'Mr. Black’s argument in letters.',
    ask: 'How is Mr. Black’s argument written in letters?',
    answer: 'a → b; b; so a.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? 15 : 19, tsz = n ? 18 : 22, gap = (n ? 10 : 14) * ui;
    const key = rich(ctx, [['a', K.guilty], [' stands for ', W_], ['guilty', K.guilty], [', and ', W_], ['b', K.blind], [' for ', W_], ['color-blind', K.blind], ['.', W_]], [A.cx, A.y0 + 6], { size });
    const lines = [FACT, BLACK[0], BLACK[1]], texs = [`${TA}\\to ${TB}`, TB, `${SO}${TA}`];
    const th = W.measure(texs[0], { tex: true, size: tsz * ui }).h;
    let y = A.y0 + 6 + key.h + gap * 2;
    const rows = [];
    if (n) {
      for (let k = 0; k < 3; k++) {
        const r = rich(ctx, lines[k], [A.cx, y], { size });
        const t = new E.Label(texs[k], { space: 'hud', at: [A.cx, y + r.h + 4 * ui + th / 2], size: tsz, color: W_, z: 30 });
        rows.push({ r, t });
        y += r.h + 4 * ui + th + gap;
      }
    } else {
      // the sentence in a column left of center, its letters to its right
      const colW = Math.min(A.w - 260 * ui, 520 * ui), lx = A.cx - 80 * ui, tx = lx + colW / 2 + 90 * ui;
      for (let k = 0; k < 3; k++) {
        const r = rich(ctx, lines[k], [lx, y], { size, width: colW });
        const t = new E.Label(texs[k], { space: 'hud', at: [tx, y + r.h / 2], size: tsz, color: W_, z: 30 });
        rows.push({ r, t });
        y += Math.max(r.h, th) + gap;
      }
    }
    await ctx.play(key.show());
    for (const x of rows) {
      await ctx.play(x.r.show());
      await ctx.play(Write(x.t, { runTime: 0.7 }));
    }
  });

  // The four pattern diagrams: a row on a wide stage, a two-by-two block on a phone. Each sits in its own gray box (the "outside
  // both" place, as in the trial's diagram), with its pattern in symbols below the box and its verdict word under that, at measured
  // pixel sizes so they never meet at any text size. Placed at once, shown one per step.
  function patternScene(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, R = n ? 2.3 : 2.0;
    const fsT = n ? 14 : 16, fsW = n ? 15 : 18;
    const th = Math.max(...PATTERNS.map((p) => W.measure(p.tex, { tex: true, size: fsT * ui }).h));
    const wh = Math.max(...PATTERNS.map((p) => W.measure(p.word, { size: fsW * ui }).h));
    const g1 = 8 * ui, g2 = 6 * ui, block = g1 + th + g2 + wh;
    const gx = 1.45 * R, gy = 1.2 * R; // the half-size of a gray box (as eu.region() gives it)
    let centers, box;
    const layout = () => {
      const s = ctx.scene.cam.s;
      if (n) {
        const cx = gx + 0.12, dy = 2 * gy + (block + 16 * ui) / s;
        centers = [[-cx, dy / 2], [cx, dy / 2], [-cx, -dy / 2], [cx, -dy / 2]];
        box = [-cx - gx - 0.05, -dy / 2 - gy - block / s - 0.1, cx + gx + 0.05, dy / 2 + gy + 0.05];
      } else {
        const st = 2 * gx + 0.4;
        centers = [-1.5, -0.5, 0.5, 1.5].map((k) => [k * st, 0]);
        box = [-1.5 * st - gx - 0.1, -gy - block / s - 0.2, 1.5 * st + gx + 0.1, gy + 0.1];
      }
    };
    for (let k = 0; k < 5; k++) { layout(); ctx.frameNow(box, { pad: 8 }); }
    layout();
    return PATTERNS.map((p, i) => {
      const c = centers[i];
      const eu = euler(ctx, [{ id: 'b', label: 'b', color: K.blind, angle: n ? 155 : 130 }, { id: 'a', label: 'a', color: K.guilty, angle: 90 }], 'nested', c, R, n ? 13 : 15);
      const sc = () => ctx.scene.cam.s;
      // on a phone the outer name sits on the circle's left side, clear of the box's top edge
      const r = eu.region(), gray = [FG.rect(r[0], r[1], r[2], r[3], { stroke: K.muted, width: 1.5, z: 2 })];
      const tex = new E.Label(p.tex, { at: () => [c[0], c[1] - gy - (g1 + th / 2) / sc()], size: fsT, color: W_, z: 30 });
      const word = Text(p.word, { at: () => [c[0], c[1] - gy - (g1 + th + g2 + wh / 2) / sc()], size: fsW, color: p.word === 'valid' ? W_ : K.muted, z: 30 });
      const dot = person(ctx, eu, p.id, p.start, '');
      // the dashed ring stays small enough to fit between the circle and its gray box, even on a phone in teaching mode
      const alt = p.move ? maybe(ctx, eu, p.start, '', { r: Math.min(10 * ui, 0.22 * R * ctx.scene.cam.s) }) : null;
      return { p, eu, gray, tex, word, dot, alt };
    });
  }
  async function showPattern(ctx, c) {
    await ctx.play(c.eu.show(), Create(c.gray, { runTime: 0.8 }), Write(c.tex, { runTime: 0.9 }));
    await ctx.play(c.dot.show());
    if (c.p.move) await ctx.play(c.alt.show(), c.eu.moveToken(c.p.id, c.p.move));
    await ctx.play(Write(c.word, { runTime: 0.6 }));
  }

  beat('pattern-1', {
    learn: 'Four patterns start from $a \\to b$. Simplest: the white dot, a person, is in $a$. Circle $a$ is inside $b$, so the dot is too: *valid*.',
    teach: 'Pattern one: a, so b. Valid.',
    ask: 'If the dot is in circle a, where else must it be?',
    answer: 'In circle b too, because circle a lies inside circle b.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const cells = (S.cells = patternScene(ctx));
    await showPattern(ctx, cells[0]);
  });

  beat('pattern-2', {
    learn: 'Mr. Black’s: $b$, so $a$. In $b$, the dot may be in $a$ (dashed) or not. Not forced: it leans on the converse, the *converse error*.',
    teach: 'Pattern two: b, so a. The converse error.',
    ask: 'Which pattern did the prosecutor use against Mr. Black?',
    answer: 'a → b, b, so a: the converse error.',
  }, async (ctx) => {
    ctx.say();
    await showPattern(ctx, S.cells[1]);
  });

  beat('pattern-3', {
    learn: 'Now not $a$, so not $b$. Outside $a$, the dot may still be in $b$. It leans on the inverse, not $a \\to$ not $b$: the *inverse error*.',
    teach: 'Pattern three: the inverse error.',
    ask: 'Why is “not a, so not b” an error?',
    answer: 'A point outside circle a can still be inside circle b. The pattern relies on the inverse, which may be false.',
  }, async (ctx) => {
    ctx.say();
    await showPattern(ctx, S.cells[2]);
  });

  beat('pattern-4', {
    learn: 'Miss White’s pattern: not $b$, so not $a$. Outside $b$, the dot is outside $a$ too. Forced: *valid*. It is the contrapositive.',
    teach: 'Pattern four: not b, so not a. Valid.',
    ask: 'Why is “not b, so not a” valid?',
    answer: 'Circle a lies inside circle b, so a point outside b is outside a too. It is the contrapositive of a → b.',
  }, async (ctx) => {
    ctx.say();
    await showPattern(ctx, S.cells[3]);
  });

  beat('patterns', {
    learn: 'So, four patterns. Two always work: $a$, so $b$; and not $b$, so not $a$. The other two are the converse error and the inverse error.',
    teach: 'Four patterns of argument.',
    ask: 'Which two patterns are valid?',
    answer: 'a → b, a, so b; and a → b, not b, so not a.',
  }, async (ctx) => {
    ctx.say();
    const c = S.cells;
    await ctx.play(Indicate(c[0].word, { scale: 1.25, runTime: 0.9 }), Indicate(c[3].word, { scale: 1.25, runTime: 0.9 }));
    await ctx.play(Indicate(c[1].word, { scale: 1.15, runTime: 0.9 }), Indicate(c[2].word, { scale: 1.15, runTime: 0.9 }));
  });

  beat('confess', {
    learn: '“Invalid” doesn’t mean Mr. Black is innocent. He might be guilty. This evidence just can’t prove it.',
    teach: 'Invalid is not the same as false.',
    ask: 'If an argument is invalid, is its conclusion false?',
    answer: 'Not necessarily. Invalid means the conclusion doesn’t follow from the sentences before it; it may still happen to be true.',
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
    await ctx.play(AnimGroup([sc.eu.show(), Create(sc.gray, { runTime: 0.8 }), ...chipIn(sc)]));
    await ctx.play(Create(st.frame, { runTime: 0.4 }), Write(st.mobs, { runTime: 0.6 }));
    await ctx.play(m1.show(), m2.show());
    await ctx.wait(0.3);
    await ctx.play(FadeIn(glow, { runTime: 0.8 }), Indicate(m1.dot, { scale: 1.6, runTime: 0.9 }));
    await ctx.play(r2.show());
  });

  // ================================================================== practice
  beat('hidden-if', {
    learn: 'Some if-thens are written without “if”. A sentence starting “All …” or “No …” can be rewritten as an if-then, as shown here.',
    teach: '“All …” and “No …” sentences as if-thens.',
    ask: 'How does “All moths are drawn to candle flames” read as an if-then?',
    answer: 'If it is a moth, then it is drawn to candle flames.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? 15 : 19, width = Math.min(A.w, 720 * ui), gap = (n ? 6 : 8) * ui;
    const pairs = [
      [[['All moths are drawn to candle flames.', W_]],
        [['If it is a ', W_], ['moth', K.guilty], [', then it is ', W_], ['drawn to candle flames', K.blind], ['.', W_]]],
      [[['No White Elephant Memory School graduate ever forgets.', W_]],
        [['If someone is a ', W_], ['graduate of that school', K.guilty], [', then he or she ', W_], ['never forgets', K.blind], ['.', W_]]],
    ];
    const hs = pairs.map(([p, q]) => [rich(ctx, p, [0, 0], { size, width }).h, rich(ctx, q, [0, 0], { size, width }).h]);
    const mh = W.measure('means', { size: (n ? 13 : 15) * ui }).h;
    const total = hs.reduce((s, [a, b]) => s + a + b + mh + 2 * gap, 0) + 28 * ui;
    let y = Math.max(A.y0 + 6, (A.y0 + A.y1) / 2 - total / 2);
    const made = pairs.map(([p, q], k) => {
      const r1 = rich(ctx, p, [A.cx, y], { size, width });
      y += r1.h + gap;
      const mean = row(ctx, 'means', y, { size: n ? 13 : 15, color: K.muted });
      y += mh + gap;
      const r2 = rich(ctx, q, [A.cx, y], { size, width });
      y += r2.h + 28 * ui;
      return { r1, mean, r2 };
    });
    for (const m of made) {
      await ctx.play(m.r1.show());
      await ctx.play(Write(m.mean.m, { runTime: 0.5 }));
      await ctx.play(m.r2.show());
    }
  });

  beat('sort-args', {
    learn: 'Four arguments. Is each valid, a converse error or an inverse error? Drag each card onto a bin below, then the arrow at right (check).',
    teach: 'Drag each card onto a bin below.',
    ask: 'Which pattern does the Eloise argument follow?',
    answer: 'a → b, not b, so not a (graduate → never forgets; she forgets; so not a graduate): valid.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const w = (S.sorter = W.sorter(ctx.scene, CARDS, BINS, {}));
    ctx.frameNow([-5, -2.5, 5, 2.5], { insets: w.inset(), pad: 8 });
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, ARG_KEY) });
    ctx.say('Leopard: $b$, so $a$, the converse error. Moths: not $a$, so not $b$, the inverse error. Eloise and the pencil are valid.', 'Each argument sorted.');
    await ctx.play(w.reveal(ARG_KEY));
    // each argument's pattern, in symbols, above the bins; the leopard and the pencil also say what a and b stand for
    // (after the key on a wide stage, on a second line on a phone). Placed from measured sizes, so no two meet.
    const n = ctx.narrow, ui = ctx.uiScale, size = n ? 15 : 17, s = ctx.scene.cam.s;
    const texs = ARG_PATTERNS.map(([name, tex, key]) => (!key ? `\\text{${name}: }${tex}`
      : n ? `\\begin{array}{c}\\text{${name}: }${tex}\\\\ ${key}\\end{array}` : `\\text{${name}: }${tex}\\quad ${key}`));
    const dims = texs.map((t) => W.measure(t, { tex: true, size: size * ui }));
    let pos;
    if (n) {
      const gap = 8 * ui, total = dims.reduce((a, d) => a + d.h, 0) + gap * (dims.length - 1);
      let y = 0.3 + total / 2 / s;
      pos = dims.map((d) => { const c = y - d.h / 2 / s; y -= (d.h + gap) / s; return [0, c]; });
    } else {
      const gx = 28 * ui, xl = -(Math.max(dims[0].w, dims[2].w) / 2 + gx) / s, xr = (Math.max(dims[1].w, dims[3].w) / 2 + gx) / s;
      pos = [[xl, 0.7], [xr, 0.7], [xl, -0.5], [xr, -0.5]];
    }
    const labs = (S.labs = texs.map((t, i) => new E.Label(t, { at: pos[i], size, color: W_, z: 30 })));
    await ctx.play(LaggedStart(labs.map((l) => FadeIn(l, { runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  beat('sort-why', {
    learn: 'Why is Eloise’s valid? She forgets, so “never forgets” is false for her, and so is “graduate”: not $b$, so not $a$, like Miss White.',
    teach: 'Why the Eloise argument is valid.',
    ask: 'Why is the Eloise argument valid?',
    answer: 'She forgets, so “never forgets” is false for her. Every graduate never forgets, so “graduate” is false for her too: not b, so not a.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.labs[2], { scale: 1.2, runTime: 1.1 }));
  });

  // the four sorted arguments written as patterns; the leopard and the pencil carry a key to their letters
  // (the moths and Eloise had theirs in the "All …" and "No …" step, hypothesis teal and conclusion gold)
  const keyOf = (a, b) => `(${TA}\\text{: ${a}, }${TB}\\text{: ${b}})`;
  const ARG_PATTERNS = [['leopard', pat1(...FORMS.p2), keyOf('spots', 'leopard')], ['moths', pat1(...FORMS.p3)], ['Eloise', pat1(...FORMS.p4)],
    ['pencil', pat1(...FORMS.p1), keyOf('forgot', 'borrow')]];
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

  beat('classroom', {
    learn: 'A classroom, and an argument about it. Here “if” sits in the middle: “the class is boring” (teal) is the hypothesis.',
    teach: 'The classroom and its argument.',
    ask: 'What is the hypothesis of the first sentence?',
    answer: 'The class is boring. The conclusion is that the students will stop paying attention.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow;
    // the three answer boxes are built now (and shown in the next step), so the picture leaves room for them
    const w = (S.opts = W.options(ctx.scene, [{ id: 'valid', text: 'Valid: they will pay attention.' }, { id: 'converse', text: 'Invalid: the converse error.' }, { id: 'inverse', text: 'Invalid: the inverse error.' }], { size: n ? 15 : 17, markWrong: true }));
    const arg = argLines(ctx, A.y0 + 4, Math.min(A.w, 760 * ctx.uiScale));
    const top = Math.ceil(arg.h + 18);
    const g = classroom(ctx);
    S.room = { arg, top };
    ctx.frameNow(g.box, { insets: Object.assign({ top }, w.inset()), pad: 8 });
    await ctx.play(LaggedStart([Create(g.floor, { runTime: 0.5 }), Create(g.pupils, { runTime: 1 }), Create(g.clock, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(arg.lines.map((r) => r.show()), { lagRatio: 0.6 }));
  });

  beat('your-turn', {
    learn: 'Your turn. Is this argument valid, or which error does it make? Tap one of the three boxes below, then the arrow at right (check).',
    teach: 'Your turn: tap one of the three boxes below.',
    ask: 'Is the argument valid?',
    answer: 'No. Its pattern is a → b, not a, so not b: the inverse error. A class that isn’t boring can still lose attention.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, w = S.opts, { arg, top } = S.room;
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
    const R = n ? 2.9 : 2.6, ui = ctx.uiScale;
    const eu = euler(ctx, [{ id: 'b', label: 'stop paying attention', color: K.blind, angle: 90 }, { id: 'a', label: '', color: K.guilty, angle: 90 }], 'nested', [0, 0], R);
    // the gray box ("outside both") is eu.region(), grown down so "this class?" (under its ring) sits inside it, and up so the
    // gold circle's name does; it is framed whole, so neither label meets the answer boxes
    const tagDy = 10 * ui + 8, tagH = W.measure('this class?', { size: fs(ctx) * ui }).h, nameH = W.measure('stop paying attention', { size: (n ? 14 : 16) * ui }).h;
    const boxFor = () => {
      const r = eu.region(), sc = ctx.scene.cam.s;
      return [r[0], Math.min(r[1], -0.85 * R - (tagDy + tagH + 6) / sc), r[2], Math.max(r[3], R + (6 + nameH + 6) / sc)];
    };
    let box = boxFor();
    for (let k = 0; k < 4; k++) { ctx.frameNow(box, { insets: Object.assign({ top }, w.inset()), pad: 6 }); box = boxFor(); }
    ctx.frameNow(box, { insets: Object.assign({ top }, w.inset()), pad: 6 });
    const gray = [FG.rect(box[0], box[1], box[2], box[3], { stroke: K.muted, width: 1.5, z: 2 })];
    // the teal circle's name sits inside it, wrapped to fit, so it never crosses a stroke
    const nsz = n ? 13 : 16, nw = Math.ceil(W.measure('class is', { size: nsz * ctx.uiScale }).w + 6);
    const name = Text('class is boring', { at: [R * -0.28, R * -0.18], size: nsz, width: nw, color: K.guilty, z: 40 });
    ctx.scene.add(name); name.set({ opacity: 0 });
    await ctx.play(eu.show(), Create(gray, { runTime: 0.8 }), FadeIn(name, { runTime: 0.8 }));
    const me = maybe(ctx, eu, 'out', 'this class?', { dx: 14, dy: tagDy, align: 'right', valign: 'top' });
    // the ring's label is a size smaller on a phone, so it fits between the two circles now that the gray box takes some room
    const lsz = n ? 13 : 18;
    const alt = maybe(ctx, eu, 'b', 'before lunch?', { at: [R * 0.57, R * 0.4], dx: 0, dy: 10 * ctx.uiScale + 3, align: 'center', valign: 'top', size: lsz, width: Math.ceil(Math.max(W.measure('before', { size: lsz * ctx.uiScale }).w, W.measure('lunch?', { size: lsz * ctx.uiScale }).w) + 4) });
    await ctx.play(me.show());
    await ctx.play(alt.show());
  });

  // ================================================================== back to the trial
  beat('resolve', {
    learn: 'The verdicts. Miss White is cleared, because that deduction is valid. Mr. Black’s color blindness proves nothing on its own.',
    teach: 'The two verdicts.',
    ask: 'What more would the prosecutor need?',
    answer: 'Evidence that singles Mr. Black out; color blindness only puts him in a crowd.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const g = court(ctx, true);
    ctx.frameNow(g.box, { pad: 10 });
    const wd = (n ? 3.0 : 2.7) * ctx.scene.cam.s;
    const py = g.black.yc - 3.0;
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
    learn: 'What to keep: when a deduction is valid, the two patterns that always work, the two errors, and that invalid isn’t false.',
    teach: 'What to keep from this lesson.',
    ask: 'From a → b, which two patterns are valid, and what are the other two called?',
    answer: 'a, so b; and not b, so not a, are valid. b, so a is the converse error; not a, so not b is the inverse error.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const a = ['a', K.guilty], b = ['b', K.blind], arrow = [' → ', W_];
    await keepList(ctx, [
      [['A deduction is ', W_], ['valid', W_], [' if its conclusion must be true whenever the sentences before it are true.', W_]],
      [['From ', W_], a, arrow, b, [': “', W_], a, [', so ', W_], b, ['” and “not ', W_], b, [', so not ', W_], a, ['” are valid.', W_]],
      [['“', W_], b, [', so ', W_], a, ['” is the converse error. “not ', W_], a, [', so not ', W_], b, ['” is the inverse error.', W_]],
      [['Invalid does not mean false: the conclusion may be true, but it does not follow.', W_]],
    ]);
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'Next: two if-thens in a row. In a story, a talking flower explains why the flowers in other gardens never talk.',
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
