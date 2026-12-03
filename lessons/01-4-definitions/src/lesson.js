// "Definitions": the opening quote, then 11 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: the word being defined is teal (quantity a) and its definition is gold (quantity b) in every sentence and every circle:
// in the birthday pair "birthday" is teal and "presents" gold; in the lodge "member" is teal and "crazy about chocolate" gold.
// Each beat clears the stage itself, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Text, Dot, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, MoveAlong, Indicate } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- the words of the lesson
  const DEF = 'an aquatic bird with a flat bill and webbed feet';
  const FWD = { a: 'an animal is a duck', b: 'it is ' + DEF, colors: { a: K.word, b: K.defn } };
  const BACK = { a: 'an animal is ' + DEF, b: 'it is a duck', colors: { a: K.defn, b: K.word } };
  const IFF = { a: 'an animal is a duck', b: 'it is ' + DEF, colors: { a: K.word, b: K.defn } };
  const LETTERS = { a: 'a', b: 'b', colors: { a: K.word, b: K.defn } };
  const NY = { a: 'it is New Year’s Day', b: 'it is January 1', colors: { a: K.word, b: K.defn } };
  const NY_BACK = { a: 'it is January 1', b: 'it is New Year’s Day', colors: { a: K.defn, b: K.word } };
  const HOL = { a: 'it is New Year’s Day', b: 'it is a holiday', colors: { a: K.word, b: K.defn } };
  const HOL_BACK = { a: 'it is a holiday', b: 'it is New Year’s Day', colors: { a: K.defn, b: K.word } };
  const BINS = [{ id: 'good', text: 'good definition' }, { id: 'not', text: 'not a definition' }];
  const CARDS = [
    { id: 'k1', text: 'Dry ice is frozen carbon dioxide.', tag: 'dry ice' },
    { id: 'k2', text: 'A skunk is an animal with black and white fur.', tag: 'skunk' },
    { id: 'k3', text: 'A ukulele is a musical instrument with four strings.', tag: 'ukulele' },
    { id: 'k4', text: 'An extraterrestrial is a being from somewhere other than Earth.', tag: 'extraterrestrial', tagN: 'alien' },
  ];
  const DEF_KEY = { k1: 'good', k2: 'not', k3: 'not', k4: 'good' };
  const forScreen = (ctx) => CARDS.map((c) => ({ id: c.id, text: c.text, tag: ctx.narrow && c.tagN ? c.tagN : c.tag }));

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
    return LG.euler(ctx.scene, { circles, layout, center, R, labelSize: ctx.narrow ? 12 : 16 });
  }

  // keep a token at a chosen spot of a diagram (a point in units of R from its center), clear of the circle lines and labels
  const pinToken = (tok, center, R, rel) => { tok.p = [center[0] + R * rel[0], center[1] + R * rel[1]]; tok.addUpdater((m) => { m.p = [center[0] + R * rel[0], center[1] + R * rel[1]]; }); };

  // ---------------------------------------------------------------- the three friends
  const FRIENDS = (n) => [-0.3, -0.5, n ? 10.1 : 14.3, 7.2];
  function friends(n) {
    const g = {}, xs = (g.xs = n ? [1.9, 4.9, 7.9] : [2.4, 7.0, 11.6]), Wd = n ? 9.8 : 14;
    g.ground = [FG.line([0.2, 0], [Wd - 0.2, 0], { stroke: K.muted, width: 1.6 })];
    g.left = art(FG.ART.shout, { at: [xs[0], 2.1], h: 4.2 });
    g.mid = art(FG.ART.stand, { at: [xs[1], 2.1], h: 4.2 });
    g.crouch = art(FG.ART.crouch, { at: [xs[1], 1.6], h: 3.2 });
    g.right = art(FG.ART.scan, { at: [xs[2], 2.1], h: 4.2 });
    const by = n ? 6.1 : 6.3, bx = xs[0] + 2.3; // on a phone the camera is small, so the balloon is bigger in world units
    g.balloon = [FG.balloon([bx, by], n ? 1.8 : 1.25, n ? 0.95 : 0.72, [xs[0] + 0.7, 4.4])];
    g.duck = [Text('Duck!', { at: [bx, by], size: n ? 17 : 22, color: K.text, z: 30 })];
    const pts = FG.arcPts([0.2, 5.0], [Wd - 0.2, 4.9], -0.6);
    g.trail = [new PathMob(pts, { stroke: K.muted, width: 1.6, dash: '5 6', z: 3 })];
    g.ball = new Dot(pts[0], { r: 7, z: 12 });
    g.pts = pts;
    return g;
  }

  // 2 ------------------------------------------------------------------
  beat('duck', {
    learn: 'Someone shouts “Duck!” One friend drops low. Another scans the sky for a bird. Same word, two meanings, two reactions.',
    teach: 'One word, two reactions.',
    ask: 'Which meaning of “duck” did the shouter intend?',
    answer: 'The verb: get down, because a ball is flying at them. The friend who looks for a bird heard the noun.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const g = (S.g = friends(ctx.narrow));
    ctx.frameNow(FRIENDS(ctx.narrow), { pad: 12 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.6 }), Create(g.left, { runTime: 1 }), Create(g.mid, { runTime: 1 }), Create(g.right, { runTime: 1 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(g.balloon, { runTime: 0.6 }), Write(g.duck, { runTime: 0.8 })], { lagRatio: 0.4 }));
    await ctx.play(Create(g.trail, { runTime: 0.8 }), FadeIn(g.ball, { runTime: 0.4 }));
    await ctx.play(AnimGroup([MoveAlong(g.ball, g.pts, { runTime: 1.6 }), Succession([E.Wait(0.5), AnimGroup([FadeOut(g.mid, { runTime: 0.4 }), Create(g.crouch, { runTime: 0.8 })])])]));
  });

  // the definition card: the word, "means exactly the same as", the definition
  const defRows = (ctx, color = true) => {
    const A = area(ctx), n = ctx.narrow;
    return [
      { s: 'duck', size: n ? 24 : 28, color: color ? K.word : K.text },
      { s: 'means exactly the same as', size: n ? 14 : 15, color: K.muted },
      { s: DEF, size: n ? 17 : 21, width: Math.min(A.w, 640 * ctx.uiScale), color: color ? K.defn : K.text },
    ];
  };

  // 3 ------------------------------------------------------------------
  beat('definition', {
    learn: 'Reasoning needs words that mean one thing to everyone. So we define them: a duck is an aquatic bird with a flat bill and webbed feet.',
    teach: 'A definition of “duck”.',
    ask: 'Why do mathematicians define their words?',
    answer: 'So everyone means exactly the same thing. Small differences in meaning do not matter in conversation, but they break careful reasoning.',
  }, async (ctx) => {
    ctx.say();
    const g = S.g || (S.g = friends(ctx.narrow));
    const A = area(ctx);
    const card = stack(ctx, defRows(ctx, false), A.y1, 'bottom', 6);
    S.card = card;
    // the scene shrinks up into the corner above the card
    if (!g.ground[0].scene) { ctx.scene.add(...live([g.ground, g.left, g.right, g.crouch, g.balloon, g.duck, g.trail, g.ball])); g.ball.p = g.pts[g.pts.length - 1]; }
    await ctx.play(ctx.frame(FRIENDS(ctx.narrow), { insets: { bottom: card.h + 16 }, pad: 8, runTime: 1.2 }));
    await ctx.play(Write(card.mobs[0], { runTime: 0.8 }));
    await ctx.play(Write(card.mobs[2], { runTime: 1.8 }));
    await ctx.wait(0.2);
    await ctx.play(Transform(card.mobs[0], { color: K.word }, { runTime: 0.8 }), Transform(card.mobs[2], { color: K.defn }, { runTime: 0.8 }), Write(card.mobs[1], { runTime: 1 }));
  });

  // 4 ------------------------------------------------------------------
  beat('flip-guess', {
    learn: 'Turn it around: an aquatic bird with a flat bill and webbed feet is a duck. Must that be true too? Tap one.',
    teach: 'Tap: must the converse be true?',
    ask: 'Must the converse of a definition be true?',
    answer: 'Yes. The word and its definition are interchangeable, so either can be the hypothesis.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'must', text: 'Yes, it must be true.' }, { id: 'might-not', text: 'No, it might be false.' }], { size: ctx.narrow ? 15 : 17 }));
    const f = rich(ctx, ifThen(FWD.a, FWD.b, K.word, K.defn), [A.cx + 12 * ui, A.y0 + 4], { width: A.w - 30 * ui });
    const y2 = A.y0 + 4 + hgt(f) + 22 * ui;
    const c = rich(ctx, ifThen(BACK.a, BACK.b, K.defn, K.word), [A.cx + 12 * ui, y2], { width: A.w - 30 * ui });
    c.dim(0.55);
    const q = LG.truth(ctx.scene, [c.tokens[0].x - 18 * ui, c.tokens[0].y], null, { space: 'hud', size: 14, label: false });
    await ctx.play(f.show());
    await ctx.play(c.show(), FadeIn(q, { runTime: 0.6 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'must' });
    const ok = pick === 'must';
    ctx.say(ok ? 'For a definition, yes. A word and its definition mean exactly the same thing, so the statement works both ways.'
      : 'Usually a converse can fail, but not here. A word and its definition mean exactly the same, so it works both ways.', 'Both ways: one circle.');
    await ctx.play(w.reveal('must'), q.set(true));
    await ctx.wait(0.5);
    // the two circles slide together and coincide
    await ctx.play(FadeOut(c.mobs.concat(q).concat(f.mobs), { runTime: 0.5 }));
    const R = ctx.narrow ? 2.6 : 2.5;
    const eu = (S.eu = euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 200 }], 'nested', [0, 0], R));
    ctx.frameNow(eu.region(), { insets: Object.assign({}, w.inset()), pad: 6 });
    await ctx.play(eu.show());
    await ctx.wait(0.3);
    await ctx.play(eu.morph('same'));
  });

  // the calendar for the New Year beat, drawn at a spot in the world
  function calendar(at, h, day, color) {
    const g = {};
    g.page = art(FG.ART.calendar, { at, h, w: h * 0.9 });
    g.day = Text(day, { at: [at[0], at[1] - h * 0.14], size: 17, color, z: 30 });
    g.head = Text(day === 'Jan 1' ? 'January' : 'July', { at: [at[0], at[1] + h * 0.22], size: 14, color: K.muted, z: 30 });
    return g;
  }

  // 5 ------------------------------------------------------------------
  beat('new-year', {
    learn: 'Test a definition by its converse. “January 1” works both ways. “A holiday” fails: other days are holidays too.',
    teach: 'Testing two definitions.',
    ask: 'Why isn’t “New Year’s Day is a holiday” a definition?',
    answer: 'Its converse is false: there are other holidays, so a holiday is not always New Year’s Day.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    await wipe(ctx, 0.7);
    const colW = n ? A.w : Math.min(A.w * 0.6, 600 * ui);
    const left = A.x0;
    const size = n ? 15 : 19;
    const mk = (sp, y) => rich(ctx, ifThen(sp.a, sp.b, sp.colors.a, sp.colors.b), [left, y], { align: 'left', width: colW, size });
    const gap = 6 * ui, lampH = 30 * ui, blockGap = (n ? 14 : 22) * ui;
    // a dry run measures the four sentences, so the block can be centered
    const hs = [NY, NY_BACK, HOL, HOL_BACK].map((sp) => hgt(mk(sp, 0)));
    const total = hs[0] + gap + hs[1] + lampH + blockGap + hs[2] + gap + hs[3] + lampH;
    let y = n ? A.y0 : A.y0 + Math.max(0, (A.y1 - A.y0 - total) / 2);
    const y00 = y;
    const rows = [];
    for (const [fw, bk, good, k] of [[NY, NY_BACK, true, 0], [HOL, HOL_BACK, false, 2]]) {
      const s1 = mk(fw, y); y += hs[k] + gap;
      const s2 = mk(bk, y);
      const lampY = y + hs[k + 1] + 15 * ui;
      const lamp = LG.truth(ctx.scene, [left + 8, lampY], good, { space: 'hud', size: 13, label: false });
      const tag = hudText(ctx, good ? 'true both ways: a good definition' : 'false: not a definition', [left + 26 * ui, lampY], { align: 'left', size: n ? 14 : 17, color: K.text });
      y = lampY + 15 * ui + blockGap;
      rows.push({ s1, s2, lamp, tag, good });
    }
    y = y00 + total;
    S.ny = rows;
    // the calendar: January 1 first, then a summer date with fireworks
    const cal = calendar([0, 0], 3.2, 'Jan 1', K.text);
    const fire = [FG.burst([-1.9, 1.1], 0.28, 0.9, 10), FG.burst([1.2, 1.9], 0.22, 0.7, 10, { turn: 0.3 }), FG.burst([1.9, 0.2], 0.18, 0.55, 8)].flat();
    const rightBox = [-2.8, -2.2, 2.8, 2.9];
    const calJuly = calendar([0, 0], 3.2, 'Jul 4', K.text);
    const halfW = n ? 0 : colW + 24 * ui;
    ctx.frameNow(rightBox, { insets: n ? { top: Math.ceil(y - A.y0 + 14 * ui) } : { left: Math.ceil(halfW) }, pad: 10 });
    await ctx.play(rows[0].s1.show());
    await ctx.play(rows[0].s2.show());
    await ctx.play(AnimGroup([FadeIn(rows[0].lamp, { runTime: 0.5 }), Write(rows[0].tag, { runTime: 1 }), Create(cal.page, { runTime: 0.9 }), Write(cal.day, { runTime: 0.5 }), Write(cal.head, { runTime: 0.5 })]));
    await ctx.wait(0.3);
    await ctx.play(rows[1].s1.show());
    await ctx.play(rows[1].s2.show());
    await ctx.play(FadeOut([cal.day, cal.head], { runTime: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(rows[1].lamp, { runTime: 0.5 }), Write(rows[1].tag, { runTime: 1 }), Write(calJuly.day, { runTime: 0.5 }), Write(calJuly.head, { runTime: 0.5 }), LaggedStart(fire.map((f) => Create(f, { runTime: 0.4 })), { lagRatio: 0.05 })]));
  });

  // 6 ------------------------------------------------------------------
  beat('test-defs', {
    learn: 'Sort four definitions. For each, ask: is its converse true too? Tap a bin for each card.',
    teach: 'Sort: good definition, or not.',
    ask: 'What makes the skunk definition fail?',
    answer: 'Its converse is false: other animals, such as a Dalmatian, also have black and white fur.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n0 = ctx.narrow;
    const w = (S.sorter = W.sorter(ctx.scene, forScreen(ctx), BINS, {}));
    ctx.frameNow(n0 ? [-3.7, -1.6, 3.7, 3.7] : [-5, -2.5, 5, 2.5], { insets: w.inset(), pad: 8 });
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, DEF_KEY) });
    ctx.say('A spotted dog has black and white fur, and a violin has four strings. Those converses fail. Dry ice and the extraterrestrial pass.', 'Counterexamples for the two that fail.');
    await ctx.play(w.reveal(DEF_KEY));
    // a counterexample beside each failing definition
    const n = ctx.narrow;
    const ah = n ? 3.6 : 2.8, ui = ctx.uiScale;
    const dogAt = n ? [-2.2, 1.7] : [-3.1, 0.5], vioAt = n ? [2.3, 1.7] : [3.1, 0.5];
    const dog = art(FG.ART.dog, { at: dogAt, h: ah }), k = ah / 100, spots = [[30, 52], [44, 58], [56, 51], [64, 60], [36, 60], [84, 36]].map(([x, y]) => FG.ring([dogAt[0] + (x - 50) * k, dogAt[1] - (y - 50) * k], n ? 0.08 : 0.09, { stroke: K.text, width: 2 }));
    const vio = art(FG.ART.violin, { at: vioAt, h: ah });
    const lw = (n ? 118 : 220) * ui, ly = ah / 2 + (n ? 0.65 : 0.35);
    const dl = Text('a spotted dog: also black and white fur', { at: [dogAt[0], dogAt[1] - ly], width: lw, size: n ? 14 : 15, color: K.muted, z: 30 });
    const vl = Text('a violin: also four strings', { at: [vioAt[0], vioAt[1] - ly], width: lw, size: n ? 14 : 15, color: K.muted, z: 30 });
    await ctx.play(LaggedStart([Create(dog, { runTime: 0.9 }), Create(spots, { runTime: 0.5 }), Write(dl, { runTime: 0.7 }), Create(vio, { runTime: 0.9 }), Write(vl, { runTime: 0.7 })], { lagRatio: 0.3 }));
  });

  // two Euler diagrams of the birthday pair: wide stage side by side, narrow stage stacked
  function birthdayPair(ctx) {
    const n = ctx.narrow, R = n ? 2.0 : 2.4;
    const cL = n ? [0, 3.1] : [-3.5, 0], cR = n ? [0, -3.1] : [3.5, 0];
    const a = [{ id: 'presents', label: 'presents', color: K.defn }, { id: 'birthday', label: 'birthday', color: K.word }];
    const b = [{ id: 'birthday', label: 'birthday', color: K.word }, { id: 'presents', label: 'presents', color: K.defn }];
    const e1 = euler(ctx, a, 'nested', cL, R), e2 = euler(ctx, b, 'nested', cR, R);
    const c1 = Text('the “if” sentence', { at: [cL[0], cL[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const c2 = Text('the “only if” sentence', { at: [cR[0], cR[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const region = n ? [-3.6, -6.9, 3.6, 5.5] : [-6.2, -3.9, 6.2, 3.0];
    return { e1, e2, c1, c2, region, cL, R };
  }
  const birthdayText = (ctx, y) => {
    const A = area(ctx), ui = ctx.uiScale;
    const s1 = rich(ctx, [['If ', W_], ['it’s your birthday', K.word], [', then ', W_], ['you get presents', K.defn], ['.', W_]], [A.cx, y]);
    const s2 = rich(ctx, [['Only if ', W_], ['it’s your birthday', K.word], [' do ', W_], ['you get presents', K.defn], ['.', W_]], [A.cx, y + s1.h + 8 * ui]);
    return { s1, s2, h: s1.h + 8 * ui + s2.h };
  };

  // 7 ------------------------------------------------------------------
  beat('birthday', {
    learn: '“If it’s your birthday, you get presents.” “Only if it’s your birthday do you get presents.” Same meaning? Tap one.',
    teach: 'Tap: same or different.',
    ask: 'What does “only if” do to the diagram?',
    answer: '“a only if b” means a → b, so a goes inside b. “Presents only if birthday” says presents → birthday, the converse of the first sentence.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx);
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'same', text: 'They mean the same.' }, { id: 'different', text: 'They mean different things.' }], { size: ctx.narrow ? 15 : 17 }));
    const t = birthdayText(ctx, A.y0 + 4);
    const top = Math.ceil(t.h + 14);
    const gift = art(FG.ART.box, { at: [0, 0], h: 2.2 });
    ctx.frameNow([-2, -1.6, 2, 1.6], { insets: Object.assign({ top }, w.inset()), pad: 10 });
    await ctx.play(t.s1.show());
    await ctx.play(t.s2.show(), Create(gift, { runTime: 1.1 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'different' });
    const ok = pick === 'different';
    ctx.say(ok ? 'Different. “If birthday, presents” puts birthday inside presents. “Presents only if birthday” puts presents inside birthday.'
      : 'They differ. “If birthday, presents” puts birthday inside presents. “Presents only if birthday” puts presents inside birthday.', '“If” and “only if” are converses.');
    await ctx.play(w.reveal('different'), FadeOut(gift, { runTime: 0.6 }));
    const d = (S.pair = birthdayPair(ctx));
    ctx.frameNow(d.region, { insets: Object.assign({ top }, w.inset()), pad: 6 });
    await ctx.play(AnimGroup([d.e1.show(), Succession([E.Wait(0.4), d.e2.show()])]));
    await ctx.play(Write(d.c1, { runTime: 0.6 }), Write(d.c2, { runTime: 0.6 }));
    const tok = d.e1.token('holiday', 'presents', { label: 'holiday' });
    pinToken(tok, d.cL, d.R, [0.48, -0.1]);
    tok.set({ opacity: 0 });
    const tl = d.e1.mobs.filter((m) => m && m.content === 'holiday');
    for (const m of tl) m.set({ align: 'center', valign: 'bottom', dx: 0, dy: -12 });
    await ctx.play(FadeIn([tok, ...tl], { runTime: 0.8 }));
  });

  // 8 ------------------------------------------------------------------
  beat('iff', {
    learn: 'When both hold, say “a if and only if b”, shorten it to “a iff b”, and write a ↔ b. Definitions are written this way.',
    teach: 'If and only if: iff, and ↔.',
    ask: 'What does a ↔ b mean?',
    answer: 'Both a → b and b → a.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const y0 = A.y0 + 4;
    const mkAt = (form, swap, at = [A.cx, y0]) => {
      const it = sentence(ctx, Object.assign({ form }, LETTERS), at, { size: ctx.narrow ? 20 : 26 });
      if (swap) settle(ctx, it.converse());
      return it;
    };
    const s1 = mkAt('only-if'), s2 = mkAt('b-if-a', true), s3 = mkAt('iff');
    const lsz = ctx.narrow ? 20 : 26;
    const s3b = rich(ctx, [['a', K.word], [' iff ', W_], ['b', K.defn], ['.', W_]], [A.cx, y0], { size: lsz });
    // the double arrow stays on screen under the circle, with what it means
    const nt = ctx.narrow, mh = W.measure('also written “a iff b”; it means a → b and b → a', { size: (nt ? 13 : 15) * ui, width: A.w }).h;
    const sh = ihgt(s3); // the double arrow is one line, like the sentence it replaces
    const mean = Text('also written “a iff b”; it means a → b and b → a', { space: 'hud', at: [A.cx, A.y1 - mh / 2], size: nt ? 13 : 15, width: A.w, color: K.muted, z: 30 });
    const yS = A.y1 - mh - 8 * ui - sh;
    const s4b = rich(ctx, [['a', K.word], [' ↔ ', W_], ['b', K.defn]], [A.cx, yS], { size: lsz });
    const top = Math.ceil(ihgt(s3) + 22), bottom = Math.ceil(mh + 8 * ui + sh + 12 * ui);
    const R = ctx.narrow ? 2.8 : 2.7;
    const eu = (S.eu = euler(ctx, [{ id: 'b', label: 'b', color: K.defn, angle: 90 }, { id: 'a', label: 'a', color: K.word, angle: 270 }], 'nested', [0, 0], R));
    ctx.frameNow(eu.region(), { insets: { top, bottom }, pad: 8 });
    await ctx.play(s1.show(), eu.show());
    await ctx.wait(0.5);
    await ctx.play(FadeOut(s1.mobs, { runTime: 0.5 }), eu.morph({ a: { c: [0, 0], r: 1 }, b: { c: [-0.28, -0.18], r: 0.48 } }));
    await ctx.play(s2.show());
    await ctx.wait(0.5);
    await ctx.play(FadeOut(s2.mobs, { runTime: 0.5 }), eu.morph('same'));
    await ctx.play(s3.show());
    await ctx.wait(0.6);
    // the words shorten to "iff", then the double arrow settles under the circle
    await ctx.play(FadeOut(s3.mobs, { runTime: 0.5 }));
    await ctx.play(s3b.show());
    await ctx.wait(0.7);
    await ctx.play(FadeOut(s3b.mobs, { runTime: 0.5 }));
    await ctx.play(s4b.show(), Write(mean, { runTime: 0.9 }));
    // the duck definition, written the same way
    await ctx.wait(0.5);
    const duck = rich(ctx, [[cap(IFF.a), K.word], [' if and only if ', W_], [IFF.b, K.defn], ['.', W_]], [A.cx, y0], { size: ctx.narrow ? 16 : 20 });
    await ctx.play(duck.show());
  });

  // the duck circle, one circle for the word and its definition, in the world
  function duckCircle(ctx, c, R) {
    return euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 270 }], 'same', c, R);
  }

  // 9 ------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: by our definition, a goose is a duck: aquatic bird, flat bill, webbed feet. A defined word means its definition.',
    teach: 'A goose meets the definition.',
    ask: 'Is the definition wrong, or is the goose a duck?',
    answer: 'As a description of the real bird it is too loose. In geometry a defined word means exactly its definition, so definitions are chosen with great care.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const R = n ? 2.1 : 2.2;
    const cc = n ? [0, 3.1] : [-3.6, 0.2], gooseAt = n ? [2.9, -2.3] : [6.4, -0.3], gh = n ? 1.9 : 2.0;
    const eu = duckCircle(ctx, cc, R);
    const duckArt = art(FG.ART.duck, { at: [cc[0] - 0.95, cc[1] - 0.1], h: n ? 1.5 : 1.7 }); // the duck sits in its circle first, so the two birds can be compared
    const goose = art(FG.ART.goose, { at: gooseAt, h: gh, flip: false });
    const name = Text('goose', { at: [gooseAt[0], gooseAt[1] - gh * 0.5 - 0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    const ws = [['aquatic bird', 1.5], ['flat bill', 0.75], ['webbed feet', 0]];
    const wx = n ? -3.9 : 0.8, wy = n ? -1.0 : 0.2;
    const words = ws.map(([s, dy]) => Text(s, { at: [wx, wy + dy - (n ? 0.5 : 0)], size: n ? 15 : 18, color: K.text, align: 'left', z: 30 }));
    const yes = ws.map(([s, dy]) => Text('yes', { at: [wx + (n ? 3.0 : 3.5), wy + dy - (n ? 0.5 : 0)], size: n ? 15 : 18, color: K.text, align: 'left', z: 30 }));
    const box = n ? [-4.6, -4.8, 4.6, 6.1] : [-7.4, -2.6, 9.0, 3.0];
    ctx.frameNow(box, { pad: 6 });
    await ctx.play(eu.show());
    await ctx.play(Create(duckArt, { runTime: 1 }));
    await ctx.play(AnimGroup([Create(goose, { runTime: 1.2 }), Write(name, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(live(words.map((w, i) => [Write(w, { runTime: 0.6 }), Write(yes[i], { runTime: 0.4 })])), { lagRatio: 0.45 }));
    await ctx.wait(0.4);
    const dx = cc[0] + 0.95 - gooseAt[0], dy = cc[1] - 0.1 - gooseAt[1];
    await ctx.play(FadeOut([...words, ...yes], { runTime: 0.5 }), E.Shift(goose, [dx, dy], { runTime: 1.8 }), E.Shift(name, [dx, dy], { runTime: 1.8 }));
    S.goose = [goose, name];
  });

  // 10 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. The Chocolate Moose Lodge takes a member only if they’re crazy about chocolate. Kermit is. Must they let him in?',
    teach: 'Your turn: must they let Kermit in?',
    ask: 'Must the lodge accept Kermit?',
    answer: 'No. The lodge rule says member → crazy about chocolate. Kermit meets the conclusion, not the hypothesis; “must admit him” reads the rule backwards.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'must', text: 'They must let him in.' }, { id: 'may-refuse', text: 'They may say no.' }], { size: n ? 15 : 17, markWrong: true }));
    const plaque = rich(ctx, [['Someone becomes ', W_], ['a member', K.word], [' only if they are ', W_], ['crazy about chocolate', K.defn], ['.', W_]], [A.cx, A.y0 + 4], { size: n ? 15 : 18 });
    const top = Math.ceil(hgt(plaque) + 18);
    const door = art(FG.ART.door, { at: [-2.4, 1.8], h: 3.6, w: 2.6 });
    const moose = art(FG.ART.moose, { at: [-2.4, 4.4], h: 1.9 });
    const sign = Text('Lodge of the Chocolate Moose', { at: [-2.4, 5.7], size: n ? 13 : 15, color: K.muted, z: 30 });
    const kermit = art(FG.ART.holder, { at: [2.4, 1.5], h: 3.0 });
    const bar = art(FG.ART.bar, { at: [3.05, 3.15], h: 0.95, w: 0.55 });
    const kname = Text('Kermit', { at: [2.4, -0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    ctx.frameNow([-4.4, -0.8, 4.4, 6.1], { insets: Object.assign({ top }, w.inset()), pad: 8 });
    await ctx.play(plaque.show());
    await ctx.play(LaggedStart([Create(door, { runTime: 0.9 }), Create(moose, { runTime: 0.9 }), Write(sign, { runTime: 0.8 }), Create(kermit, { runTime: 0.9 }), Create(bar, { runTime: 0.5 }), Write(kname, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'may-refuse' });
    const ok = pick === 'may-refuse';
    ctx.say(ok ? 'Right. “Only if” puts members inside chocolate lovers. Kermit loves chocolate, but that alone doesn’t make him a member.'
      : 'Tempting, but “only if” is one-way: every member loves chocolate, not every chocolate lover is a member. They may say no.', 'Members sit inside chocolate lovers.');
    await ctx.play(w.reveal('may-refuse'));
    await ctx.play(FadeOut(live([door, moose, sign, kermit, bar, kname]), { runTime: 0.6 }));
    const R = n ? 2.5 : 2.6;
    const eu = euler(ctx, [{ id: 'choc', label: 'crazy about chocolate', color: K.defn, angle: n ? 90 : 130 }, { id: 'member', label: 'member', color: K.word, angle: 90 }], 'nested', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: Object.assign({ top }, w.inset()), pad: 6 });
    await ctx.play(eu.show());
    const tok = eu.token('kermit', 'choc', { label: 'Kermit' });
    pinToken(tok, [0, 0], R, [0.5, -0.15]);
    tok.set({ opacity: 0 });
    const kl = eu.mobs.filter((m) => m && m.content === 'Kermit');
    for (const m of kl) m.set({ align: 'center', valign: 'top', dx: 0, dy: 12 });
    await ctx.play(FadeIn([tok, ...kl], { runTime: 0.8 }));
    const maybe = eu.ghost('maybe', ['member'], { label: 'member?' });
    for (const m of eu.mobs.filter((m) => m && m.content === 'member?')) m.set({ align: 'center', valign: 'top', dx: 0, dy: 10 });
    await ctx.play(maybe);
  });

  // 11 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to “Duck!”: one word, two meanings, two reactions. Geometry won’t allow that. Each word gets one meaning, written as an iff.',
    teach: 'The two meanings, labeled.',
    ask: 'Why does geometry write definitions as iff statements?',
    answer: 'The word and its definition must be interchangeable, so a proof can use either direction.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const g = friends(n);
    const card = rich(ctx, [[cap(IFF.a), K.word], [' if and only if ', W_], [IFF.b, K.defn], ['.', W_]], [A.cx, A.y0 + 4], { size: n ? 15 : 18 });
    const top = Math.ceil(hgt(card) + 56 * ui);
    const base = live([g.ground, g.left, g.right, g.crouch]);
    ctx.frameNow(FRIENDS(n), { insets: { top }, pad: 8 });
    if (n) { // a tall phone: keep the scene close under the card instead of centered in the free space
      const box = FRIENDS(n), s0 = ctx.scene.cam.s, free = ctx.size.h - ctx.insets.top - ctx.insets.bottom - top - 16;
      const extra = Math.max(0, free / s0 - (box[3] - box[1]));
      ctx.frameNow([box[0], box[1] - extra, box[2], box[3]], { insets: { top }, pad: 8 });
    }
    const tw = (n ? 112 : 150) * ui;
    const NOUN_AT = [g.xs[2], 5.6];
    const verb = Text('duck (verb): get down', { at: [g.xs[1], 4.3], size: n ? 14 : 16, width: tw, color: K.text, z: 30 });
    const noun = Text('duck (noun): a bird', { at: NOUN_AT, size: n ? 14 : 16, width: tw, color: K.word, z: 30 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.4 }), Create(g.left, { runTime: 0.6 }), Create(g.crouch, { runTime: 0.6 }), Create(g.right, { runTime: 0.6 })], { lagRatio: 0.2 }));
    await ctx.play(Write(verb, { runTime: 0.9 }), Write(noun, { runTime: 0.9 }));
    const p = ctx.scene.cam.toScreen(NOUN_AT), xs = card.tokens.map((t) => t.x), q = [Math.max(Math.min(...xs) + 10, Math.min(Math.max(...xs) - 10, p[0])), A.y0 + 4 + hgt(card) + 6];
    const link = arrow([p[0], p[1] - 24 * ui], q, { ui, color: K.word });
    await ctx.play(card.show(), Create(link, { runTime: 0.9 }));
    S.base = base;
  });

  // 12 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: a trial. The culprit is color-blind, and so is one suspect. Must the jury convict? Some deductions hold; some only seem to.',
    teach: 'Next: Valid and Invalid Deductions.',
    ask: 'Does it follow that a color-blind suspect is the culprit?',
    answer: 'No. The next lesson shows which deductions hold and which only seem to.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const size = n ? 17 : 22;
    const board = stack(ctx, [{ s: 'The culprit is color-blind.', size, width: Math.min(A.w - 24, 520 * ui) }], A.y0 + 10, 'top');
    const bw = Math.min(A.w, (n ? A.w : 440 * ui)), bx = A.cx - bw / 2;
    const frame = W.rectMob([bx, board.top - 8, bw, board.h + 16], { z: 50, stroke: K.text });
    const by = n ? 1.3 : 0.9, jy = n ? 2.4 : 2.0;
    const bench = [FG.line([-2.4, by], [2.4, by], { width: 2.5 }), FG.line([-2.4, by], [-2.4, by - 1.3], { width: 2.5 }), FG.line([2.4, by], [2.4, by - 1.3], { width: 2.5 }), FG.line([-2.4, by - 1.3], [2.4, by - 1.3], { width: 2.5 })];
    const judge = art(FG.ART.bust, { at: [0, jy + 0.4], h: 2.2 });
    const gavel = art(FG.ART.gavel, { at: [1.5, by + 0.6], h: 0.8, stroke: K.muted });
    const cx = n ? 1.6 : 4.6, cyy = n ? -2.2 : 0;
    const card = (x, name) => ({
      frame: [FG.rect(x - 1.4, cyy - 1.6, x + 1.4, cyy + 1.8, { stroke: K.text, width: 2, z: 5 })],
      bust: art(FG.ART.bust, { at: [x, cyy + 0.5], h: 2.2 }),
      name: Text(name, { at: [x, cyy - 1.1], size: n ? 14 : 16, color: K.text, z: 30 }),
    });
    const c1 = card(-cx, 'Mr. Black'), c2 = card(cx, 'Miss White');
    ctx.frameNow(n ? [-3.2, -4.0, 3.2, jy + 1.8] : [-(cx + 1.8), -2.0, cx + 1.8, 3.3], { insets: { top: Math.ceil(board.h + 36) }, pad: 8 });
    await ctx.play(Create(frame, { runTime: 0.6 }), Write(board.mobs[0], { runTime: 1.4 }));
    await ctx.play(LaggedStart([Create(bench, { runTime: 0.9 }), Create(judge, { runTime: 0.9 }), Create(gavel, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(c1.frame, { runTime: 0.6 }), Create(c1.bust, { runTime: 0.7 }), Write(c1.name, { runTime: 0.5 }), Create(c2.frame, { runTime: 0.6 }), Create(c2.bust, { runTime: 0.7 }), Write(c2.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
  });

  root.LESSON = { title: 'Definitions', beats };
})(window);
