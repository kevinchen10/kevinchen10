// "Definitions": the opening quote, then 34 beats (35 steps in all). Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: quantity a is teal and quantity b gold in every sentence and every circle. In a definition a is the word being defined
// and b its definition. In the birthday pair a is "you get presents" and b "it's your birthday" ("you get presents only if it's
// your birthday" is "a only if b"), so each birthday picture matches its letter picture; in the lodge "member" is teal and
// "crazy about chocolate" gold.
// S holds what later beats reuse; the first real beat (duck, step 2) resets it, so replaying the beats up to any step always
// rebuilds the same picture. A beat that starts a new picture wipes the stage; a beat that adds to the picture before it builds on S.
(function (root) {
  const { Text, Dot, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, MoveAlong, Indicate } = E;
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
  // the parts of "If a, then b."
  const ifThen = (a, b, ca, cb) => [['If ', W_], [a, ca], [', then ', W_], [b, cb], ['.', W_]];
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const hgt = (it) => it.h;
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

  // ================================================================== "Duck!": one word, two meanings
  beat('duck', {
    learn: 'Three friends. A ball flies at them and one shouts “Duck!” The friend in the middle drops low. The one on the right looks for a bird.',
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

  beat('two-meanings', {
    learn: '“Duck” has two meanings: get down fast (a verb), or a kind of bird (a noun). The middle friend heard one, the right friend the other.',
    teach: 'Two meanings: get down, or a bird.',
    ask: 'What are the two meanings of “duck”?',
    answer: 'To get down quickly (the verb), and a water bird (the noun).',
  }, async (ctx) => {
    ctx.say();
    const g = S.g, n = ctx.narrow;
    // over the crouching friend, under the ball's path; over the one looking up, above the path
    const verb = Text('get down', { at: [g.xs[1], 3.4], size: n ? 14 : 17, color: K.text, z: 30 });
    const noun = Text('a bird', { at: [g.xs[2], 5.6], size: n ? 14 : 17, color: K.text, z: 30 });
    S.tags = [verb, noun];
    await ctx.play(LaggedStart([Write(verb, { runTime: 0.8 }), Write(noun, { runTime: 0.8 })], { lagRatio: 0.6 }));
  });

  beat('context', {
    learn: 'Usually the situation shows which meaning is meant. A ball flying at your head means “get down”, not “look for a bird”.',
    teach: 'The situation usually picks the meaning.',
    ask: 'How do we usually know which meaning someone means?',
    answer: 'From the situation around the word: a ball flying at you means get down.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.g.ball, { runTime: 0.9, scale: 1.8 }));
    await ctx.play(Indicate(S.tags[0], { runTime: 0.9, scale: 1.25 }));
  });

  beat('why-define', {
    learn: 'In everyday talk, mix-ups like this get sorted out. In careful reasoning they cause mistakes, so each word needs one exact meaning.',
    teach: 'Careful reasoning needs exact meanings.',
    ask: 'Why do mathematicians define their words?',
    answer: 'So everyone means exactly the same thing. Small differences in meaning do not matter in conversation, but they break careful reasoning.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.tags, { runTime: 0.9, scale: 1.2 }));
  });

  // ================================================================== the duck, and its definition
  // a duck floating on a line of water, with tags for its bill and its webbed feet
  function duckPicture(n) {
    const h = n ? 3.6 : 4, k = h / 100;
    const P = (x, y) => [(x - 50) * k, -(y - 50) * k];
    const duck = art(FG.ART.duck, { at: [0, 0], h });
    // the water line: gentle waves on both sides of the body (it is drawn in strokes, so the line stops at the body)
    const wave = (x0, x1) => { const pts = []; for (let i = 0; i <= 24; i++) { const x = x0 + (x1 - x0) * i / 24; pts.push([P(x, 72)[0], P(x, 72)[1] + 0.05 * Math.sin(i * 1.3)]); } return new PathMob(pts, { stroke: K.muted, width: 1.6, z: 3 }); };
    const water = [wave(n ? -22 : -34, 15), wave(80, n ? 122 : 134)];
    const size = n ? 14 : 17, ptr = (p, q) => FG.line(p, q, { stroke: K.muted, width: 1.4 });
    const bill = P(100, 36), foot = P(32, 95), wl = P(n ? -22 : -34, 72);
    const tags = [
      { ptr: ptr([bill[0] + 0.1, bill[1]], [bill[0] + 0.6, bill[1] + 0.35]), t: Text('flat bill', { at: [bill[0] + 0.7, bill[1] + 0.35], align: 'left', size, color: K.text, z: 30 }) },
      { ptr: ptr([foot[0] - 0.08, foot[1] - 0.04], [foot[0] - 0.55, foot[1] - 0.3]), t: Text('webbed feet', { at: [foot[0] - 0.65, foot[1] - 0.3], align: 'right', size, color: K.text, z: 30 }) },
      { ptr: null, t: Text('water', { at: [wl[0] - 0.15, wl[1]], align: 'right', size, color: K.muted, z: 30 }) },
    ];
    const box = n ? [-3.9, -2.7, 3.9, 2.1] : [-5.4, -2.6, 5.2, 2.2];
    return { duck, water, tags, box };
  }
  // the definition card: the word, "means exactly the same as", the definition
  const defRows = (ctx) => {
    const A = area(ctx), n = ctx.narrow;
    return [
      { s: 'duck', size: n ? 24 : 28, color: K.word },
      { s: 'means exactly the same as', size: n ? 14 : 15, color: K.muted },
      { s: DEF, size: n ? 17 : 21, width: Math.min(A.w, 640 * ctx.uiScale), color: K.defn },
    ];
  };

  beat('duck-bird', {
    learn: 'Now the bird. A duck lives on water, has a flat bill (its beak), and has *webbed feet*: toes joined by skin, for swimming.',
    teach: 'A duck: water bird, flat bill, webbed feet.',
    ask: 'What three things does every duck have?',
    answer: 'It is a bird that lives on water, it has a flat bill, and it has webbed feet.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const d = (S.bird = duckPicture(ctx.narrow));
    ctx.frameNow(d.box, { pad: 10 });
    await ctx.play(Create(d.water, { runTime: 0.8 }));
    await ctx.play(Create(d.duck, { runTime: 1.4 }));
    await ctx.play(LaggedStart(d.tags.map((t) => AnimGroup(live([t.ptr && Create(t.ptr, { runTime: 0.4 }), Write(t.t, { runTime: 0.7 })]))), { lagRatio: 0.6 }));
  });

  beat('definition', {
    learn: 'A *definition* says exactly what a word means. Here is one for “duck”. *Aquatic* means living on or in water.',
    teach: 'A definition of “duck”.',
    ask: 'What is a definition?',
    answer: 'A statement of exactly what a word means. Here: a duck is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx);
    const card = (S.card = stack(ctx, defRows(ctx), A.y1, 'bottom', 6));
    await ctx.play(ctx.frame(S.bird.box, { insets: { bottom: card.h + 16 }, pad: 8, runTime: 1.0 }));
    await ctx.play(Write(card.mobs[0], { runTime: 0.8 }));
    await ctx.play(Write(card.mobs[2], { runTime: 1.8 }));
  });

  beat('same-meaning', {
    learn: 'In geometry a word and its definition mean exactly the same thing. So wherever one appears, the other can take its place.',
    teach: 'Word and definition mean the same.',
    ask: 'In geometry, how are a word and its definition related?',
    answer: 'They mean exactly the same thing, so either can always replace the other.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.card.mobs[1], { runTime: 1 }));
    await ctx.play(Indicate(S.card.mobs[1], { runTime: 0.9, scale: 1.15 }));
  });

  // ================================================================== both ways
  beat('as-if-then', {
    learn: 'The definition as an if-then, like last lesson. After “if” comes the word, “duck” (teal); after “then”, its definition (gold).',
    teach: 'The definition as an if-then.',
    ask: 'What are the hypothesis and the conclusion?',
    answer: 'Hypothesis: an animal is a duck. Conclusion: it is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const w = W.options(ctx.scene, [{ id: 'must', text: 'Yes, it must be true.' }, { id: 'might-not', text: 'No, it might be false.' }], { size: ctx.narrow ? 15 : 17 });
    const f = rich(ctx, ifThen(FWD.a, FWD.b, K.word, K.defn), [A.cx + 12 * ui, A.y0 + 4], { width: A.w - 30 * ui });
    const y2 = A.y0 + 4 + hgt(f) + 22 * ui;
    const c = rich(ctx, ifThen(BACK.a, BACK.b, K.defn, K.word), [A.cx + 12 * ui, y2], { width: A.w - 30 * ui });
    c.dim(0.55);
    const q = LG.truth(ctx.scene, [c.tokens[0].x - 18 * ui, c.tokens[0].y], null, { space: 'hud', size: 14, label: false });
    S.flip = { w, f, c, q, top: Math.ceil(4 + hgt(f) + 22 * ui + hgt(c) + 14) };
    await ctx.play(f.show());
  });

  beat('turn-around', {
    learn: 'Swap the two halves and you get its *converse*, as last lesson. The dashed ring beside it means: true or false, not decided yet.',
    teach: 'Swap the halves: the converse.',
    ask: 'What is the converse of the duck sentence?',
    answer: 'If an animal is an aquatic bird with a flat bill and webbed feet, then it is a duck.',
  }, async (ctx) => {
    ctx.say();
    const { c, q } = S.flip;
    await ctx.play(c.show(), FadeIn(q, { runTime: 0.6 }));
    await ctx.play(Indicate(q, { runTime: 0.8, scale: 1.4 }));
  });

  beat('flip-guess', {
    learn: 'Last lesson, a true if-then had a false converse. Must this converse be true? Tap a box below, then the arrow at right (check).',
    teach: 'Tap a box: must the converse be true?',
    ask: 'Must the converse of a definition be true?',
    answer: 'Yes. The word and its definition are interchangeable, so either can be the hypothesis.',
  }, async (ctx) => {
    ctx.say();
    const { w, q } = S.flip;
    S.opts = w;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'must' });
    const ok = pick === 'must';
    ctx.say(ok ? 'Yes, for a definition. The word and its definition mean exactly the same, so it works both ways. The ring fills: true.'
      : 'Usually a converse can fail, but not here: a word and its definition mean the same, so it works both ways. The ring fills: true.', 'Both ways: the converse is true.');
    await ctx.play(w.reveal('must'), q.set(true));
    S.flip.c.dim(1); // true now: the converse is no longer dimmed
    ctx.scene.render();
  });

  beat('one-circle', {
    learn: 'As circles: every duck is inside the definition’s circle, and everything inside it is a duck. So the two circles are one.',
    teach: 'Both ways: one circle.',
    ask: 'Why do the two circles become one?',
    answer: 'Every duck fits the definition and everything that fits it is a duck, so the two circles hold exactly the same animals.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.flip.w.hide());
    const R = ctx.narrow ? 2.6 : 2.5;
    const eu = (S.eu = euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 200 }], 'nested', [0, 0], R));
    ctx.frameNow(eu.region(), { insets: { top: S.flip.top }, pad: 6 });
    await ctx.play(eu.show());
    await ctx.wait(0.5);
    await ctx.play(eu.morph('same'));
  });

  // the calendar for the New Year beats, drawn at a spot in the world
  function calendar(at, h, day, color) {
    const g = {};
    g.page = art(FG.ART.calendar, { at, h, w: h * 0.9 });
    g.day = Text(day, { at: [at[0], at[1] - h * 0.14], size: 17, color, z: 30 });
    g.head = Text(day === 'Jan 1' ? 'January' : 'July', { at: [at[0], at[1] + h * 0.22], size: 14, color: K.muted, z: 30 });
    return g;
  }

  // ================================================================== testing a definition by its converse
  beat('new-year', {
    learn: 'To test a definition, check its converse. “New Year’s Day is January 1” passes: January 1 is always New Year’s Day.',
    teach: 'A good definition: true both ways.',
    ask: 'Is “If it is January 1, then it is New Year’s Day” true?',
    answer: 'Yes. The statement and its converse are both true, so it is a good definition.',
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
    // the calendar: January 1 first, then (next step) a summer date with fireworks
    const cal = calendar([0, 0], 3.2, 'Jan 1', K.text);
    const fire = [FG.burst([-1.9, 1.1], 0.28, 0.9, 10), FG.burst([1.2, 1.9], 0.22, 0.7, 10, { turn: 0.3 }), FG.burst([1.9, 0.2], 0.18, 0.55, 8)].flat();
    const rightBox = [-2.8, -2.2, 2.8, 2.9];
    const calJuly = calendar([0, 0], 3.2, 'Jul 4', K.text);
    const halfW = n ? 0 : colW + 24 * ui;
    ctx.frameNow(rightBox, { insets: n ? { top: Math.ceil(y - A.y0 + 14 * ui) } : { left: Math.ceil(halfW) }, pad: 10 });
    S.ny = { rows, cal, calJuly, fire };
    await ctx.play(rows[0].s1.show());
    await ctx.play(rows[0].s2.show());
    await ctx.play(AnimGroup([FadeIn(rows[0].lamp, { runTime: 0.5 }), Write(rows[0].tag, { runTime: 1 }), Create(cal.page, { runTime: 0.9 }), Write(cal.day, { runTime: 0.5 }), Write(cal.head, { runTime: 0.5 })]));
  });

  beat('holiday', {
    learn: 'Now “New Year’s Day is a holiday”. True, but its converse fails: July 4 is a holiday too. The empty ring means false.',
    teach: 'Not a definition: the converse fails.',
    ask: 'Why isn’t “New Year’s Day is a holiday” a definition?',
    answer: 'Its converse is false: there are other holidays, so a holiday is not always New Year’s Day.',
  }, async (ctx) => {
    ctx.say();
    const { rows, cal, calJuly, fire } = S.ny;
    await ctx.play(rows[1].s1.show());
    await ctx.play(rows[1].s2.show());
    await ctx.play(FadeOut([cal.day, cal.head], { runTime: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(rows[1].lamp, { runTime: 0.5 }), Write(rows[1].tag, { runTime: 1 }), Write(calJuly.day, { runTime: 0.5 }), Write(calJuly.head, { runTime: 0.5 }), LaggedStart(fire.map((f) => Create(f, { runTime: 0.4 })), { lagRatio: 0.05 })]));
  });

  beat('test-defs', {
    learn: 'Four more. For each card, ask: is its converse true too? Drag each card onto a bin below, then the arrow at right (check).',
    teach: 'Drag each card onto a bin: good or not.',
    ask: 'Which of the four are good definitions?',
    answer: 'Dry ice and the extraterrestrial. The skunk and the ukulele fail, because their converses are false.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n0 = ctx.narrow;
    const w = (S.sorter = W.sorter(ctx.scene, forScreen(ctx), BINS, {}));
    ctx.frameNow(n0 ? [-3.7, -1.6, 3.7, 3.7] : [-5, -2.5, 5, 2.5], { insets: w.inset(), pad: 8 });
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, DEF_KEY) });
    ctx.say('Frozen carbon dioxide is always dry ice, and a being from another world is an extraterrestrial. Those two work both ways.', 'Two good definitions, two not.');
    await ctx.play(w.reveal(DEF_KEY));
  });

  beat('counter', {
    learn: 'Why not? A spotted dog has black and white fur, but it is no skunk. A violin has four strings, but it is no ukulele.',
    teach: 'What breaks the two converses.',
    ask: 'What makes the skunk definition fail?',
    answer: 'Its converse is false: other animals, such as a Dalmatian, also have black and white fur.',
  }, async (ctx) => {
    ctx.say();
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
    // presents is a (teal), birthday is b (gold): the first picture is "a if b" (b inside a), the second "a only if b" (a inside b)
    const a = [{ id: 'presents', label: 'presents', color: K.word }, { id: 'birthday', label: 'birthday', color: K.defn }];
    const b = [{ id: 'birthday', label: 'birthday', color: K.defn }, { id: 'presents', label: 'presents', color: K.word }];
    const e1 = euler(ctx, a, 'nested', cL, R), e2 = euler(ctx, b, 'nested', cR, R);
    const c1 = Text('the “if” sentence', { at: [cL[0], cL[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const c2 = Text('the “only if” sentence', { at: [cR[0], cR[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const region = n ? [-3.6, -6.9, 3.6, 5.5] : [-6.2, -3.9, 6.2, 3.0];
    return { e1, e2, c1, c2, region, cL, R };
  }
  const birthdayText = (ctx, y) => {
    const A = area(ctx), ui = ctx.uiScale;
    const s1 = rich(ctx, [['If ', W_], ['it’s your birthday', K.defn], [', then ', W_], ['you get presents', K.word], ['.', W_]], [A.cx, y]);
    const y2 = y + s1.h + 8 * ui;
    const s2 = rich(ctx, [['Only if ', W_], ['it’s your birthday', K.defn], [' do ', W_], ['you get presents', K.word], ['.', W_]], [A.cx, y2]);
    // the second sentence said with presents first, written later in the same spot
    const s2b = rich(ctx, [['You get presents', K.word], [' only if ', W_], ['it’s your birthday', K.defn], ['.', W_]], [A.cx, y2]);
    return { s1, s2, s2b, h: s1.h + 8 * ui + Math.max(s2.h, s2b.h) };
  };

  // ================================================================== "if" and "only if"
  beat('gift', {
    learn: 'A new if-then: “If it’s your birthday, then you get presents.” For most people, that is true.',
    teach: 'An if-then about birthdays.',
    ask: 'Is “If it’s your birthday, then you get presents” true for you?',
    answer: 'For most people, yes.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx);
    await wipe(ctx, 0.7);
    const w = W.options(ctx.scene, [{ id: 'same', text: 'They mean the same.' }, { id: 'different', text: 'They mean different things.' }], { size: ctx.narrow ? 15 : 17 });
    const t = birthdayText(ctx, A.y0 + 4);
    const top = Math.ceil(t.h + 14);
    const gift = art(FG.ART.box, { at: [0, 0], h: 2.2 });
    ctx.frameNow([-2, -1.6, 2, 1.6], { insets: Object.assign({ top }, w.inset()), pad: 10 });
    S.bd = { w, t, top, gift };
    await ctx.play(t.s1.show(), Create(gift, { runTime: 1.1 }));
  });

  beat('birthday', {
    learn: 'Now one with *only if*: “Only if it’s your birthday do you get presents.” Same meaning? Tap a box below, then the arrow at right (check).',
    teach: 'Tap a box: same meaning, or different?',
    ask: 'Do the two sentences mean the same thing?',
    answer: 'No. The first allows presents on other days; the second says presents come only on your birthday.',
  }, async (ctx) => {
    ctx.say();
    const { w, t } = S.bd;
    S.opts = w;
    await ctx.play(t.s2.show());
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'different' });
    const ok = pick === 'different';
    ctx.say(ok ? 'Different. The first allows presents on other days too. The second says: no birthday, no presents.'
      : 'They differ. The first allows presents on other days too. The second says: no birthday, no presents.', '“If” and “only if” say different things.');
    await ctx.play(w.reveal('different'));
  });

  beat('if-picture', {
    learn: 'Draw the first sentence as circles: every birthday brings presents, so the birthday circle sits inside the presents circle.',
    teach: '“If”: birthday inside presents.',
    ask: 'In the first picture, which circle is inside the other?',
    answer: 'Birthday, inside presents: every birthday comes with presents, but presents can come on other days too.',
  }, async (ctx) => {
    ctx.say();
    const { w, gift, top } = S.bd;
    await ctx.play(w.hide(), FadeOut(gift, { runTime: 0.6 }));
    const d = (S.pair = birthdayPair(ctx));
    ctx.frameNow(d.region, { insets: { top }, pad: 6 });
    await ctx.play(d.e1.show());
    await ctx.play(Write(d.c1, { runTime: 0.6 }));
  });

  beat('only-if-picture', {
    learn: 'The second says presents come only on your birthday. So the presents circle sits inside the birthday circle: the other way around.',
    teach: '“Only if”: presents inside birthday.',
    ask: 'What does “only if” do to the diagram?',
    answer: '“a only if b” means a → b, so a goes inside b. “Presents only if birthday” says presents → birthday, the converse of the first sentence.',
  }, async (ctx) => {
    ctx.say();
    const d = S.pair;
    await ctx.play(d.e2.show());
    await ctx.play(Write(d.c2, { runTime: 0.6 }));
  });

  beat('holiday-gift', {
    learn: 'A gift on a holiday fits the first picture: presents, but no birthday. The second picture has no place for it.',
    teach: 'A holiday gift fits only the first picture.',
    ask: 'Which sentence does a holiday gift break?',
    answer: 'The second, which says presents come only on your birthday. The first allows presents on other days.',
  }, async (ctx) => {
    ctx.say();
    const d = S.pair;
    const tok = d.e1.token('holiday', 'presents', { label: 'holiday' });
    pinToken(tok, d.cL, d.R, [0.48, -0.1]);
    tok.set({ opacity: 0 });
    const tl = d.e1.mobs.filter((m) => m && m.content === 'holiday');
    for (const m of tl) m.set({ align: 'center', valign: 'bottom', dx: 0, dy: -12 });
    await ctx.play(FadeIn([tok, ...tl], { runTime: 0.8 }));
    await ctx.play(Indicate(tok, { runTime: 0.8, scale: 1.5 }));
  });

  beat('reword', {
    learn: 'Same meaning, new order: “You get presents only if it’s your birthday.” Presents comes first, and its circle sits inside birthday.',
    teach: 'Reword it: presents only if birthday.',
    ask: 'Say the second sentence with “you get presents” first.',
    answer: '“You get presents only if it’s your birthday.” Presents comes first, and its circle sits inside the birthday circle.',
  }, async (ctx) => {
    ctx.say();
    const { t } = S.bd, d = S.pair;
    await ctx.play(FadeOut(t.s2.mobs, { runTime: 0.5 }));
    await ctx.play(t.s2b.show());
    const lab = d.e2.mobs.filter((m) => m && m.content === 'presents');
    await ctx.play(Indicate(live([t.s2b.mobs.slice(0, 3), lab]), { runTime: 0.9, scale: 1.2 }));
  });

  // ================================================================== letters, and "if and only if"
  beat('letters', {
    learn: 'Now in letters, as last lesson. Like presents and birthday, “$a$ only if $b$” means if $a$, then $b$: $a \\to b$. Circle $a$ sits inside $b$.',
    teach: 'a only if b: a inside b.',
    ask: 'What does “a only if b” mean?',
    answer: 'If a, then b (a → b): circle a sits inside circle b, as presents sits inside birthday in the “only if” picture.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    await wipe(ctx, 0.7);
    const y0 = A.y0 + 4, lsz = n ? 20 : 26;
    // the three sentences in letters, each written in the same spot (a teal, b gold, as everywhere: presents is a, birthday b)
    const say3 = (mid, x, y) => rich(ctx, [[x, x === 'a' ? K.word : K.defn], [mid, W_], [y, y === 'a' ? K.word : K.defn], ['.', W_]], [A.cx, y0], { size: lsz });
    const s1 = say3(' only if ', 'a', 'b'), s2 = say3(' if ', 'a', 'b'), s3 = say3(' if and only if ', 'a', 'b');
    const s3b = rich(ctx, [['a', K.word], [' iff ', W_], ['b', K.defn], ['.', W_]], [A.cx, y0], { size: lsz });
    // the double arrow stays on screen under the circle, with what it means
    const note = 'also written “a\u00a0iff\u00a0b”; it means a\u00a0→\u00a0b and b\u00a0→\u00a0a'; // no-break spaces: a formula never splits across lines
    const mh = W.measure(note, { size: (n ? 13 : 15) * ui, width: A.w }).h;
    const sh = hgt(s3); // the double arrow is one line, like the sentence it replaces
    const mean = Text(note, { space: 'hud', at: [A.cx, A.y1 - mh / 2], size: n ? 13 : 15, width: A.w, color: K.muted, z: 30 });
    const s4b = rich(ctx, [['a', K.word], [' ↔ ', W_], ['b', K.defn]], [A.cx, A.y1 - mh - 8 * ui - sh], { size: lsz });
    const top = Math.ceil(hgt(s3) + 22), bottom = Math.ceil(mh + 8 * ui + sh + 12 * ui);
    const R = n ? 2.8 : 2.7;
    const eu = euler(ctx, [{ id: 'b', label: 'b', color: K.defn, angle: 90 }, { id: 'a', label: 'a', color: K.word, angle: 270 }], 'nested', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: { top, bottom }, pad: 8 });
    S.ab = { s1, s2, s3, s3b, s4b, mean, eu, y0 };
    await ctx.play(s1.show(), eu.show());
  });

  beat('a-if-b', {
    learn: '“$a$ if $b$” puts the “if” before $b$: if $b$, then $a$ ($b \\to a$). Like “you get presents if it’s your birthday”: $b$ sits inside $a$.',
    teach: 'a if b: b inside a.',
    ask: 'What does “a if b” mean?',
    answer: 'If b, then a (b → a): circle b sits inside circle a, as birthday sits inside presents in the “if” picture. It is the converse of “a only if b”.',
  }, async (ctx) => {
    ctx.say();
    const { s1, s2, eu } = S.ab;
    await ctx.play(FadeOut(s1.mobs, { runTime: 0.5 }), eu.morph({ a: { c: [0, 0], r: 1 }, b: { c: [-0.28, -0.18], r: 0.48 } }));
    await ctx.play(s2.show());
  });

  beat('iff', {
    learn: 'When both are true, $a$ is inside $b$ and $b$ is inside $a$: the circles are one. Then we say “$a$ *if and only if* $b$”.',
    teach: 'Both at once: a if and only if b.',
    ask: 'When can we say “a if and only if b”?',
    answer: 'When a → b and b → a are both true: the two circles are one.',
  }, async (ctx) => {
    ctx.say();
    const { s2, s3, eu } = S.ab;
    await ctx.play(FadeOut(s2.mobs, { runTime: 0.5 }), eu.morph('same'));
    await ctx.play(s3.show());
  });

  beat('iff-short', {
    learn: 'Two short forms: “$a$ iff $b$”, read “a if and only if b”, and $a \\leftrightarrow b$. The double arrow means $a \\to b$ and $b \\to a$.',
    teach: 'Short forms: iff, and the double arrow.',
    ask: 'What does a ↔ b mean?',
    answer: 'Both a → b and b → a.',
  }, async (ctx) => {
    ctx.say();
    const { s3, s3b, s4b, mean } = S.ab;
    await ctx.play(FadeOut(s3.mobs, { runTime: 0.5 }));
    await ctx.play(s3b.show());
    await ctx.wait(0.7);
    await ctx.play(FadeOut(s3b.mobs, { runTime: 0.5 }));
    await ctx.play(s4b.show(), Write(mean, { runTime: 0.9 }));
  });

  beat('duck-iff', {
    learn: 'A definition’s converse is always true, so definitions are written with “if and only if”. Here is the duck’s, written out.',
    teach: 'A definition, written with iff.',
    ask: 'Why are definitions written as iff statements?',
    answer: 'Because a definition and its converse are always both true, so it holds in both directions.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx);
    const { y0 } = S.ab;
    const duck = rich(ctx, [[cap(IFF.a), K.word], [' if and only if ', W_], [IFF.b, K.defn], ['.', W_]], [A.cx, y0], { size: ctx.narrow ? 16 : 20 });
    await ctx.play(duck.show());
  });

  // ================================================================== the goose
  // the duck circle, one circle for the word and its definition, in the world
  function duckCircle(ctx, c, R) {
    return euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 270 }], 'same', c, R);
  }

  beat('goose', {
    learn: 'Here is a goose, beside our duck circle. Is it an aquatic bird? Yes. Does it have a flat bill? Yes. Webbed feet? Yes.',
    teach: 'A goose, checked against the definition.',
    ask: 'Does a goose fit our definition of a duck?',
    answer: 'Yes: a goose is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const R = n ? 2.45 : 2.2;
    const cc = n ? [0, 3.1] : [-3.6, 0.2], gooseAt = n ? [2.9, -2.3] : [6.4, -0.3], gh = n ? 1.9 : 2.0;
    // where the goose lands in the circle (confess): on a phone the circle is bigger and the goose sits higher, so its name clears the line
    const land = n ? [cc[0] + 0.8, cc[1] + 0.25] : [cc[0] + 0.95, cc[1] - 0.1];
    const eu = duckCircle(ctx, cc, R);
    const duckArt = art(FG.ART.duck, { at: [cc[0] - (n ? 1.05 : 0.95), cc[1] - 0.1], h: n ? 1.5 : 1.7 }); // the duck sits in its circle first, so the two birds can be compared
    const goose = art(FG.ART.goose, { at: gooseAt, h: gh, flip: false });
    const name = Text('goose', { at: [gooseAt[0], gooseAt[1] - gh * 0.5 - 0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    const ws = [['aquatic bird', 1.5], ['flat bill', 0.75], ['webbed feet', 0]];
    const wx = n ? -3.9 : 0.8, wy = n ? -1.0 : 0.2;
    const words = ws.map(([s, dy]) => Text(s, { at: [wx, wy + dy - (n ? 0.5 : 0)], size: n ? 15 : 18, color: K.text, align: 'left', z: 30 }));
    const yes = ws.map(([s, dy]) => Text('yes', { at: [wx + (n ? 3.0 : 3.5), wy + dy - (n ? 0.5 : 0)], size: n ? 15 : 18, color: K.text, align: 'left', z: 30 }));
    const box = n ? [-4.6, -4.8, 4.6, 6.5] : [-7.4, -2.6, 9.0, 3.0];
    ctx.frameNow(box, { pad: 6 });
    S.goose = { goose, name, words, yes, land, gooseAt };
    await ctx.play(eu.show());
    await ctx.play(Create(duckArt, { runTime: 1 }));
    await ctx.play(AnimGroup([Create(goose, { runTime: 1.2 }), Write(name, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(live(words.map((w, i) => [Write(w, { runTime: 0.6 }), Write(yes[i], { runTime: 0.4 })])), { lagRatio: 0.45 }));
  });

  beat('confess', {
    learn: 'I have to confess: by the definition I gave you, a goose counts as a duck. But a goose is not a duck, so my definition is too loose.',
    teach: 'A goose fits: it counts as a duck.',
    ask: 'Is the definition wrong, or is the goose a duck?',
    answer: 'As a description of the real bird it is too loose. But in geometry a defined word means exactly its definition, so by this definition the goose counts as a duck.',
  }, async (ctx) => {
    ctx.say();
    const { goose, name, words, yes, land, gooseAt } = S.goose;
    const dx = land[0] - gooseAt[0], dy = land[1] - gooseAt[1];
    await ctx.play(FadeOut([...words, ...yes], { runTime: 0.5 }), E.Shift(goose, [dx, dy], { runTime: 1.8 }), E.Shift(name, [dx, dy], { runTime: 1.8 }));
  });

  beat('exactly', {
    learn: 'A defined word means its definition, no more and no less, even when that surprises us. So definitions are chosen with great care.',
    teach: 'A defined word means exactly its definition.',
    ask: 'What does the goose teach us about writing definitions?',
    answer: 'Choose them with care: whatever fits the definition counts, and nothing else does.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(live([S.goose.goose, S.goose.name]), { runTime: 0.9, scale: 1.1 }));
  });

  // ================================================================== your turn: the lodge
  beat('lodge', {
    learn: 'A *lodge* is a club. The Chocolate Moose Lodge has one rule about who can join. It is written at the top.',
    teach: 'The lodge and its joining rule.',
    ask: 'What does the lodge rule say?',
    answer: 'Someone becomes a member only if they are crazy about chocolate.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = W.options(ctx.scene, [{ id: 'must', text: 'They must let him in.' }, { id: 'may-refuse', text: 'They may say no.' }], { size: n ? 15 : 17, markWrong: true });
    const plaque = rich(ctx, [['Someone becomes ', W_], ['a member', K.word], [' only if they are ', W_], ['crazy about chocolate', K.defn], ['.', W_]], [A.cx, A.y0 + 4], { size: n ? 15 : 18 });
    const top = Math.ceil(hgt(plaque) + 18);
    ctx.frameNow([-4.4, -0.8, 4.4, 6.1], { insets: Object.assign({ top }, w.inset()), pad: 8 });
    // the sign is wider than the door: on a narrow stage the door, moose and sign move right until the sign keeps 24 px from the edge
    const SIGN = 'Lodge of the Chocolate Moose', ssz = n ? 13 : 15, cam = ctx.scene.cam;
    const signLeft = (x) => cam.toScreen([x, 5.7])[0] - W.measure(SIGN, { size: ssz * ctx.uiScale }).w / 2;
    const lx = -2.4 + Math.max(0, (24 - signLeft(-2.4)) / cam.s);
    const door = art(FG.ART.door, { at: [lx, 1.8], h: 3.6, w: 2.6 });
    const moose = art(FG.ART.moose, { at: [lx, 4.4], h: 1.9 });
    const sign = Text(SIGN, { at: [lx, 5.7], size: ssz, color: K.muted, z: 30 });
    S.lodge = { w, top, door, moose, sign };
    await ctx.play(LaggedStart([Create(door, { runTime: 0.9 }), Create(moose, { runTime: 0.9 }), Write(sign, { runTime: 0.8 })], { lagRatio: 0.3 }));
    await ctx.play(plaque.show());
  });

  beat('your-turn', {
    learn: 'Your turn. Kermit is crazy about chocolate. Must the lodge let him in? Tap a box below, then the arrow at right (check).',
    teach: 'Your turn: tap a box. Must Kermit get in?',
    ask: 'Must the lodge accept Kermit?',
    answer: 'No. The lodge rule says member → crazy about chocolate. Kermit meets the conclusion, not the hypothesis; “must admit him” reads the rule backwards.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const { w, top, door, moose, sign } = S.lodge;
    S.opts = w;
    const kermit = art(FG.ART.holder, { at: [2.4, 1.5], h: 3.0 });
    const bar = art(FG.ART.bar, { at: [3.05, 3.15], h: 0.95, w: 0.55 });
    const kname = Text('Kermit', { at: [2.4, -0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    await ctx.play(LaggedStart([Create(kermit, { runTime: 0.9 }), Create(bar, { runTime: 0.5 }), Write(kname, { runTime: 0.5 })], { lagRatio: 0.3 }));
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

  // ================================================================== back to "Duck!", and what to keep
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
    const verb = Text('duck (verb): get\u00a0down', { at: [g.xs[1], 4.3], size: n ? 14 : 16, width: tw, color: K.text, z: 30 });
    const noun = Text('duck (noun): a bird', { at: NOUN_AT, size: n ? 14 : 16, width: tw, color: K.word, z: 30 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.4 }), Create(g.left, { runTime: 0.6 }), Create(g.crouch, { runTime: 0.6 }), Create(g.right, { runTime: 0.6 })], { lagRatio: 0.2 }));
    await ctx.play(Write(verb, { runTime: 0.9 }), Write(noun, { runTime: 0.9 }));
    const p = ctx.scene.cam.toScreen(NOUN_AT), xs = card.tokens.map((t) => t.x), q = [Math.max(Math.min(...xs) + 10, Math.min(Math.max(...xs) - 10, p[0])), A.y0 + 4 + hgt(card) + 6];
    const link = arrow([p[0], p[1] - 24 * ui], q, { ui, color: K.word });
    await ctx.play(card.show(), Create(link, { runTime: 0.9 }));
    S.base = base;
  });

  // numbered rows of colored sentences, centered in the free area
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
    learn: 'What to keep from this lesson: what a definition is, how to test one, and what “only if”, “if” and “iff” mean.',
    teach: 'What to keep from this lesson.',
    ask: 'How do you test whether a statement is a good definition?',
    answer: 'Check its converse. A definition works both ways, so its converse must be true too.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const a = ['a', K.word], b = ['b', K.defn];
    await keepList(ctx, [
      [['In geometry a ', W_], ['word', K.word], [' and its ', W_], ['definition', K.defn], [' mean exactly the same thing.', W_]],
      [['So a definition works both ways: its converse is true too. If the converse can be false, it is not a definition.', W_]],
      [['“', W_], a, [' only if ', W_], b, ['” means ', W_], a, [' → ', W_], b, ['. “', W_], a, [' if ', W_], b, ['” means ', W_], b, [' → ', W_], a, ['.', W_]],
      [['Both at once: “', W_], a, [' if and only if ', W_], b, ['”, or “', W_], a, [' iff ', W_], b, ['”, or ', W_], a, [' ↔ ', W_], b, ['. Definitions are written this way.', W_]],
    ]);
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'Next: a trial. The *culprit*, whoever did the crime, is color-blind. Mr. Black is color-blind too. Does that prove he did it?',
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
