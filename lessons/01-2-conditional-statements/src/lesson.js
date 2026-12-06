// "Conditional Statements": the opening quote, then 35 beats. Written for a first-time reader: each thing is drawn before a caption
// names it or asks about it, and each new word (hypothesis, conclusion, conditional statement, Euler diagram, region) gets its own beat.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (counter, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, Create, Write, FadeIn, FadeOut, Transform, Indicate, LaggedStart, Succession, AnimGroup, Anim, Track, MoveAlong, ShowPassingFlash, Shift } = E;
  const { GLY } = root.FIG;
  const K = { text: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd', hyp: '#5cd0b3', con: '#f0ac5f' };
  const S = {};
  const lerp = (a, b, t) => a + (b - a) * t;
  const R = 4; // radius of every Euler diagram, in world units; they all sit at the origin
  const REG = {
    counter: [0, 0, 16, 7],
    mars: [0, 0, 12, 5],
    eu: [-5.8, -5.6, 5.8, 5.3],        // the diagram, its labels above and a line of words below
    euPlain: [-4.2, -4.1, 4.2, 4.6],   // the circles and their labels above (wider on a phone: a tag at the outside anchor must clear the edge zone)
    euNarrow: [-5.4, -4.6, 5.4, 4.6],
    euNarrowWide: [-6.9, -4.1, 6.9, 4.6], // Texas: a label runs out to the right of the circles
    snow: [0, 0, 10, 5],
    tea: [0, 0, 16, 8],
    teaNarrow: [0, 0, 16, 12],
  };

  // ---------------------------------------------------------------- helpers
  const midX = (ins, w) => (ins.left + w - ins.right) / 2;
  const sizeOf = (ctx) => (ctx.narrow ? 17 : 22);
  // How wide a banner may be, and the largest font size (at most `base`, at least `min`) at which each half of the sentence stays on one line.
  // A half that has to wrap makes the library push the closing period out to the right edge.
  function fit(ctx, spec, base, min) {
    if (ctx.narrow) min = Math.min(min, 11);
    const ins = ctx.insets, width = Math.min(ctx.size.w - ins.left - ins.right - (ctx.narrow ? 6 : 24), 760 * ctx.uiScale);
    const tooWide = (px) => [spec.a, spec.b].some((t) => W.measure(t, { size: px * ctx.uiScale }).w > width - 16 * ctx.uiScale); // a margin: a half that fits exactly still wraps
    let size = base;
    while (size > min && tooWide(size)) size -= 0.5;
    return { size, width, wraps: tooWide(size) };
  }
  // the statement at the top of the stage, written in the HUD
  function sentence(ctx, spec, o = {}) {
    const ins = ctx.insets;
    const f = fit(ctx, o.fitSpec || spec, o.size || sizeOf(ctx), o.min || (ctx.narrow ? 14 : 18));
    if (f.wraps && spec.form === 'plain') spec = Object.assign({}, spec, { text: spec.text.replace(/\.$/, '') });
    const at = o.at || [midX(ins, ctx.size.w), ins.top + 14];
    const it = LG.ifThen(ctx.scene, spec, { at, size: f.size, align: o.align, width: f.width });
    if (o.white) for (const k of ['a', 'b']) it.phrase(k).color = K.text;
    return it;
  }
  // reveal the right phrase of an askPart widget and fade the frame of the other one. On a narrow stage the library's check or cross
  // would sit on the line above the phrase, so it goes beside the picked phrase instead.
  async function revealPart(ctx, w, right, o = {}) {
    const had = new Set(ctx.scene.mobs);
    const picked = w.mobs[w.draft === 'a' ? 0 : 1], other = w.mobs[w.draft === 'a' ? 1 : 0];
    const playing = ctx.play(w.reveal(right), FadeOut(other, { runTime: 0.6 }));
    if (ctx.narrow && !o.above) for (const m of ctx.scene.mobs) if (!had.has(m) && m instanceof Glyph) m.addUpdater((mm) => { const p = picked.pts; mm.at = [p[1][0] + 18, (p[1][1] + p[2][1]) / 2]; });
    await playing;
  }
  // camera inset that clears a banner of this height (the chrome's own insets are added by the camera)
  const below = (it, extra = 0) => Math.ceil(14 + it.bounds().h + extra);
  // fade out everything on the stage except `keep`
  async function wipe(ctx, runTime = 0.6, keep = []) {
    const ms = ctx.scene.mobs.filter((m) => !keep.includes(m));
    if (ms.length) await ctx.play(FadeOut(ms, { runTime }));
  }
  const plainRegion = (ctx) => (ctx.narrow ? REG.euNarrow : REG.euPlain);
  const frameOf = (ctx, region, insets, o = {}) => ctx.frame(region, Object.assign({ pad: 12, insets, runTime: 1.1 }, o));
  const txt = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 15 : 17, color: K.text, z: 30 }, o));
  // two colored words side by side under a sentence: the hypothesis (teal) and the conclusion (gold)
  // When the sentence `it` stands on one line, each word is centered under its own half; when it wraps (a phone), the pair is centered.
  function legend(ctx, y, words = ['hypothesis', 'conclusion'], it = null) {
    const ins = ctx.insets, cx = midX(ins, ctx.size.w), ui = ctx.uiScale, size = (ctx.narrow ? 16 : 19);
    const w = words.map((s) => W.measure(s, { size: size * ui }).w), gap = 34 * ui;
    if (it) {
      const span = (k) => {
        const lab = it.phrase(k), el = lab && lab.el;
        if (!el || !el.offsetWidth) return null;
        const at = lab.at();
        return { x: at[0] + el.offsetWidth / 2, y: at[1], h: el.offsetHeight };
      };
      const sa = span('a'), sb = span('b');
      if (sa && sb && Math.abs(sa.y - sb.y) < 4 && sa.h < 2 * size * ui && sb.h < 2 * size * ui && sb.x - sa.x > (w[0] + w[1]) / 2 + 12 * ui) {
        return [
          Text(words[0], { space: 'hud', at: [sa.x, y], size, color: K.hyp, z: 30 }),
          Text(words[1], { space: 'hud', at: [sb.x, y], size, color: K.con, z: 30 }),
        ];
      }
    }
    const x0 = cx - (w[0] + w[1] + gap) / 2;
    return [
      Text(words[0], { space: 'hud', at: [x0 + w[0] / 2, y], size, color: K.hyp, z: 30 }),
      Text(words[1], { space: 'hud', at: [x0 + w[0] + gap + w[1] / 2, y], size, color: K.con, z: 30 }),
    ];
  }
  // a person-figure mob: its feet stand at `at`
  const walker = (at, size) => new Glyph(GLY.person, { at, size, dy: -size * 0.38, style: { stroke: K.text, width: 2 }, z: 35 });
  const euler = (ctx, circles) => LG.euler(ctx.scene, {
    circles: circles.map((c, i) => Object.assign({}, c, ctx.narrow && i === 0 ? { angle: 90 } : {})),
    layout: 'nested', R, center: [0, 0], labelSize: ctx.narrow ? 12 : 16,
  });

  // ---------------------------------------------------------------- the beats
  const taxPerson = (ctx, p, label, leadTo) => {
    const dot = new Dot(p, { r: 6, z: 50 });
    const t = Text(label, { at: leadTo || p, dx: leadTo ? 8 : 10, align: 'left', size: ctx.narrow ? 14 : 16, z: 51 });
    return leadTo ? [Line(p, leadTo, { stroke: K.muted, width: 1.4, z: 49 }), dot, t] : [dot, t];
  };

  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote
  // the quote's two hard words are explained in its caption and direction
  Object.assign(beats[0].guide, {
    learn: 'An assertion is a claim; a proposition is a statement. Russell says math is built from one shape of claim: if this, then that.',
    teach: 'Read it. Assertion means claim.',
    ask: 'Russell says mathematics is built from one kind of sentence. Which kind? (An assertion is a claim; a proposition is a statement.)',
  });

  const LEAP = { a: 'a year is a leap year', b: 'it has 366 days', colors: { a: K.hyp, b: K.con }, form: 'if-then' };
  const TEXAS = { a: 'you live in Texas', b: 'you do not have to pay any state income tax', colors: { a: K.hyp, b: K.con }, form: 'plain', text: 'If {a}, {b}.' };
  const RENTAL = { a: 'we’re out of cars', b: 'we’ll get you one from our competition', colors: { a: K.hyp, b: K.con } };

  // 2 ------------------------------------------------------------------
  beat('counter', {
    learn: 'A car-rental counter: a clerk, and a rack where the car keys hang. Today every hook is empty, so every car is out on the road.',
    teach: 'A rental counter with no cars left today.',
    ask: 'What does the empty key rack tell you?',
    answer: 'Every car is rented out: today the company has no car of its own to give you.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets;
    const { size, width } = fit(ctx, RENTAL, sizeOf(ctx), 14);
    // The sign is the ad. It is written left-aligned at the spot where the finished if-then will be centered, so that "then" can
    // be added later without moving "If" or the hypothesis. It is built here (not shown) so the counter can leave room for it.
    const probe = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at: [0, 0], size, align: 'left', width });
    S.signX = midX(ins, ctx.size.w) - probe.bounds().w / 2;
    S.signY = ins.top + 14;
    S.size = size; S.width = width;
    const it = LG.ifThen(sc, Object.assign({ form: 'plain', text: 'If {a}, {b}.' }, RENTAL), { at: [S.signX, S.signY], size, align: 'left', width });
    for (const k of ['a', 'b']) it.phrase(k).color = K.text;
    S.it = it;
    ctx.frameNow(REG.counter, { pad: 14, insets: { top: below(it, 34) } });
    // the rental counter, the clerk and the key rack with every hook empty
    const white = { stroke: K.text, width: 2.5, z: 5 };
    const hooks = [];
    for (const x of [12.4, 13.5, 14.6]) for (const y of [4.6, 3.4, 2.2]) hooks.push(new Arc([x, y], 0.14, 0, 360, { stroke: K.text, width: 1.8, n: 24, z: 5 }));
    const rack = Poly([[11.6, 1.0], [15.4, 1.0], [15.4, 5.6], [11.6, 5.6]], Object.assign({ closed: true }, white));
    S.counter = [
      Poly([[1.8, 0.2], [1.8, 2.6], [10.2, 2.6], [10.2, 0.2]], white),
      Line([1.3, 2.6], [10.7, 2.6], Object.assign({}, white, { width: 3.5 })),
      new Arc([6, 4.95], 0.52, 0, 360, { stroke: K.text, width: 2.5, n: 48, z: 5 }),
      Line([6, 4.43], [6, 2.6], white), Line([6, 3.95], [4.9, 3.1], white), Line([6, 3.95], [7.1, 3.3], white),
      rack, ...hooks,
    ];
    await ctx.play(LaggedStart(S.counter.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.12 }));
    // the empty hooks are the point: they pulse once
    await ctx.play(Indicate(hooks, { scale: 1.6, runTime: 0.9 }));
  });

  // 3 ------------------------------------------------------------------
  beat('promise', {
    learn: 'The company hung up a sign with a promise. Its *competition* means the other car-rental companies: its rivals.',
    teach: 'The company’s promise, on a sign.',
    ask: 'What is the company promising?',
    answer: 'Only this: on a day it runs out of cars, it will find you a car from a competitor.',
  }, async (ctx) => {
    ctx.say();
    const it = S.it, bb = it.bounds();
    S.signBox = W.rectMob([bb.x - 14, bb.y - 8, bb.w + 28, bb.h + 16], { stroke: K.text, width: 2, z: 4 });
    await ctx.play(Create(S.signBox, { runTime: 0.8 }));
    await ctx.play(it.show());
  });

  // 4 ------------------------------------------------------------------
  beat('four-days', {
    learn: 'On which day did the company break its promise? Tap one day card (it turns yellow), then press the arrow at right (check).',
    teach: 'Tap the broken-promise day card.',
    ask: 'On which of the four days is the promise broken?',
    answer: 'Day 2: out of cars and no car found. On days with cars the promise makes no claim.',
  }, async (ctx) => {
    ctx.say('Now four different days at this counter. On some days it is out of cars; on others, cars sit on the lot.', 'Four different days at the counter.');
    await ctx.play(FadeOut(S.counter, { runTime: 0.7 }));
    const items = [
      { id: 'd1', day: 'day 1', icon: 'carDrivingOff', text: 'Out of cars. You drive off in a rival’s car.' },
      { id: 'd2', day: 'day 2', icon: 'walkHome', text: 'Out of cars. You walk home with no car.' },
      { id: 'd3', day: 'day 3', icon: 'carsOnLot', text: 'Cars on the lot. You rent one of theirs.' },
      { id: 'd4', day: 'day 4', icon: 'sentAcross', text: 'Cars on the lot. They get you a rival’s car anyway.' },
    ];
    const cards = root.FIG.dayCards(ctx.scene, items, { top: ctx.insets.top + below(S.it, 20) });
    await ctx.play(cards.show());
    ctx.say();
    await ctx.ask(cards, { default: 'd1' });
    S.cards = cards;
    const right = cards.draft === 'd2';
    ctx.say(right
      ? 'Yes, day 2: out of cars and no car found. Day 1 kept the promise; days 3 and 4 had cars, so it says nothing about them.'
      : 'Blue marks the answer, day 2: out of cars and no car found. Day 1 kept the promise; on days 3 and 4 it says nothing.',
    'Broken only on day 2.');
    await ctx.play(cards.reveal('d2'));
  });

  // 5 ------------------------------------------------------------------
  beat('then', {
    learn: 'A promise like this is an *if-then*: “if …, then …”. The sign leaves out *then*, but a reader hears it anyway. Here it is, put back.',
    teach: 'Put back the missing word “then”.',
    ask: 'Where does the word “then” belong in the sign?',
    answer: 'Where the comma is: “If we’re out of cars, then we’ll get you one from our competition.”',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, ui = ctx.uiScale, size = S.size, width = S.width;
    const it0 = S.it;
    await ctx.play(S.cards.hide(), FadeOut(S.signBox, { runTime: 0.6 }));
    // the same sentence with the word "then" in it: "If" and the hypothesis stay exactly where they are
    const at = [S.signX, S.signY];
    const it1 = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at, size, align: 'left', width });
    for (const k of ['a', 'b']) it1.phrase(k).color = K.text;
    const [m0, m1, mThen, m3, m4] = it1.mobs, [o0, o1, o2, o3, o4] = it0.mobs;
    sc.add(m0, m1);
    sc.remove(o0, o1, o2);
    S.it = it1; S.at = at; S.m = it1.mobs;
    await ctx.play(FadeOut([o3, o4], { runTime: 0.35 }));
    await ctx.play(Write(mThen, { runTime: 0.7 }));
    await ctx.play(FadeIn([m3, m4], { runTime: 0.6 }));
    await ctx.play(Indicate(mThen, { scale: 1.3, runTime: 0.8 }));
    // the sentence settles in the middle of the stage, with room for the words beneath it
    const h1 = it1.bounds().h, gap = 22 * ui, legH = 26 * ui, symH = 34 * ui;
    const total = h1 + gap + legH + gap + 2 * symH;
    const free = ctx.size.h - ins.bottom - ins.top;
    const yT = ins.top + Math.max(10, (free - total) / 2 - 6);
    Object.assign(S, { yT, h1, gap, legH, symH });
    const y0 = at[1];
    await ctx.play(Track((a) => { at[1] = lerp(y0, yT, a); }, { runTime: 1.1 }));
  });

  // 6 ------------------------------------------------------------------
  beat('parts', {
    learn: 'After “if” comes the *hypothesis*: the condition. After “then” comes the *conclusion*: what is promised when the condition is true.',
    teach: 'Hypothesis and conclusion.',
    ask: 'In the rental promise, which part is the hypothesis?',
    answer: '“We’re out of cars.” The conclusion is “we’ll get you one from our competition.”',
  }, async (ctx) => {
    ctx.say();
    const it1 = S.it;
    await ctx.play(Transform(it1.phrase('a'), { color: K.hyp }, { runTime: 0.9 }));
    const legY = S.yT + S.h1 + S.gap + S.legH / 2;
    const [lh, lc] = legend(ctx, legY, undefined, it1);
    S.leg = [lh, lc]; S.legY = legY;
    await ctx.play(Write(lh));
    await ctx.play(Transform(it1.phrase('b'), { color: K.con }, { runTime: 0.9 }));
    await ctx.play(Write(lc));
  });

  // 7 ------------------------------------------------------------------
  beat('conditional', {
    learn: 'An “if …, then …” sentence is a *conditional statement*: it promises the conclusion only when the hypothesis is true.',
    teach: 'This is a conditional statement.',
    ask: 'Why is it called “conditional”?',
    answer: 'It promises the conclusion only on a condition: when the hypothesis is true.',
  }, async (ctx) => {
    ctx.say();
    const cx = midX(ctx.insets, ctx.size.w);
    S.condWord = Text('a conditional statement', { space: 'hud', at: [cx, S.legY + S.legH / 2 + S.gap + S.symH / 2], size: ctx.narrow ? 17 : 21, color: K.text, z: 30 });
    await ctx.play(Write(S.condWord, { runTime: 0.9 }));
  });

  // 8 ------------------------------------------------------------------
  beat('symbols', {
    learn: 'To talk about every if-then at once, call the hypothesis $a$ and the conclusion $b$. The arrow stands for “if … then”: $a \\to b$.',
    teach: 'Hypothesis a, conclusion b: a → b.',
    ask: 'In the rental promise, what does $a$ stand for, and what does $b$?',
    answer: '$a$ is “we’re out of cars”; $b$ is “we’ll get you one from our competition”.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, ui = ctx.uiScale, size = S.size, width = S.width, cx = midX(ins, ctx.size.w);
    const it1 = S.it, at = S.at, [m0, m1, mThen, m3, m4] = S.m, [lh, lc] = S.leg, yT = S.yT;
    await ctx.play(FadeOut(S.condWord, { runTime: 0.5 }));
    // The words shrink to symbols. (LG.ifThen deletes the position of a word it drops while that word is still fading out, which
    // crashes the next frame in a live run, so the two words that go are first pinned where they stand.)
    for (const m of [m0, m4]) { const p = m.at(); m.at = () => p; }
    const probe = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at: [0, 0], size, align: 'left', width });
    probe.toSymbols();
    const xSym = cx - probe.bounds().w / 2, xWords = at[0];
    await ctx.play(it1.toSymbols(), Track((a) => { at[0] = lerp(xWords, xSym, a); }, { runTime: 1.2 }));
    it1.phrase('a').setContent('a'); // the library capitalizes the first piece of a sentence; a bare letter stays small
    const c = (k, t) => `\\textcolor{${k}}{${t}}`;
    // the small symbols give way to a larger a → b, and the two words slide to stand right under the letters they name
    const bigPx = (ctx.narrow ? 19 : 24) * 1.4, em = bigPx * ui, bigH = em * 1.35;
    const big = new Label(`${c(K.hyp, 'a')}\\quad\\to\\quad ${c(K.con, 'b')}`, { space: 'hud', at: [cx, yT + bigH / 2], size: bigPx, z: 30 });
    await ctx.play(FadeOut([m1, mThen, m3], { runTime: 0.6 }), Write(big, { runTime: 0.8 }));
    const legY2 = yT + bigH + 6 * ui + S.legH / 2;
    S.legY2 = legY2;
    await ctx.play(Transform(lh, { at: [cx - 1.72 * em, legY2] }, { runTime: 0.9 }), Transform(lc, { at: [cx + 1.75 * em, legY2] }, { runTime: 0.9 }));
  });

  // 9 ------------------------------------------------------------------
  beat('implies', {
    learn: 'Say $a \\to b$ aloud either way: “if $a$, then $b$” or “$a$ implies $b$”. *Implies* means “brings along”: when $a$ is true, so is $b$.',
    teach: 'Read it “if a, then b” or “a implies b”.',
    ask: 'How do you read $a \\to b$ aloud?',
    answer: '“If $a$, then $b$”, or “$a$ implies $b$”.',
  }, async (ctx) => {
    ctx.say();
    const ins = ctx.insets, cx = midX(ins, ctx.size.w), legY2 = S.legY2, gap = S.gap, symH = S.symH, legH = S.legH;
    const c = (k, t) => `\\textcolor{${k}}{${t}}`;
    const tex = (s, y) => new Label(s, { space: 'hud', at: [cx, y], size: ctx.narrow ? 19 : 24, z: 30 });
    const l1 = tex(`\\text{if }${c(K.hyp, 'a')}\\text{, then }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH / 2);
    const l2 = tex(`${c(K.hyp, 'a')}\\text{ implies }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH * 1.5);
    await ctx.play(LaggedStart([Write(l1), Write(l2)], { lagRatio: 0.5 }));
  });

  // 10 -----------------------------------------------------------------
  beat('mars', {
    learn: 'Each half of the ad sits in a gray box. Tap the box with the conclusion, then press the arrow at right (check).',
    teach: 'Tap the boxed half that is the conclusion.',
    ask: 'Which part of the airline’s ad is the conclusion?',
    answer: '“It will come as news to you.” The hypothesis is “life is discovered on Mars.”',
  }, async (ctx) => {
    ctx.say('An airline’s ad, an if-then with “then” left out. It is a joke: a discovery on Mars would be news to everyone.', 'An airline’s ad: another if-then.');
    await wipe(ctx);
    const it = sentence(ctx, { a: 'life is discovered on Mars', b: 'it will come as news to you', colors: { a: K.hyp, b: K.con }, form: 'plain', text: 'If {a}, {b}.' }, { white: true });
    S.it = it;
    const top = below(it, 52);
    ctx.frameNow(REG.mars, { pad: 14, insets: { top } });
    const px = ctx.narrow ? 64 : 100;
    const rocket = new Glyph(GLY.rocket, { at: [2.6, 1.7], size: px, dy: 0, style: { stroke: K.text, width: 2.2 }, z: 5 });
    const planet = new Glyph(GLY.planet, { at: [9.4, 2.6], size: px * 1.25, style: { stroke: K.text, width: 2.2 }, z: 5 });
    const arc = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; arc.push([lerp(3.6, 7.6, t), 1.7 + 2.0 * Math.sin(Math.PI * t * 0.95)]); }
    const path = Poly(arc, { stroke: K.muted, width: 1.6, dash: '4 6', z: 4 });
    await ctx.play(LaggedStart([Create(rocket, { runTime: 1.0 }), Create(path, { runTime: 1.2 }), Create(planet, { runTime: 1.2 })], { lagRatio: 0.35 }));
    await ctx.play(it.show());
    const w = it.askPart({ markWrong: true });
    ctx.say();
    await ctx.ask(w, { default: 'a' });
    ctx.say(w.draft === 'b'
      ? 'Yes: the conclusion is “it will come as news to you”, what follows if the hypothesis, life on Mars, is true.'
      : 'Not quite: blue marks the conclusion, what follows: “it will come as news to you”. The hypothesis is life on Mars.',
    'Hypothesis teal, conclusion gold.');
    await revealPart(ctx, w, 'b');
    const ins = ctx.insets;
    const lg = legend(ctx, ins.top + 14 + it.bounds().h + 26 * ctx.uiScale, undefined, it);
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.play(LaggedStart(lg.map((m) => Write(m)), { lagRatio: 0.5 }));
  });

  // 11 -----------------------------------------------------------------
  beat('ozarks', {
    learn: 'A new if-then. The *Ozarks* are a hilly part of the United States, so anyone who lives in the Ozarks lives in the United States.',
    teach: 'A new if-then: the Ozarks.',
    ask: 'What are the hypothesis and the conclusion?',
    answer: 'Hypothesis: “you live in the Ozarks”. Conclusion: “you live in the United States”.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    // sized so that "If", the hypothesis and "then" share one line (in teaching mode on a phone the plain size left "If" alone)
    const it = sentence(ctx, { a: 'you live in the Ozarks', b: 'you live in the United States', colors: { a: K.hyp, b: K.con }, form: 'if-then' },
      { fitSpec: { a: 'If you live in the Ozarks, then', b: 'you live in the United States.' } });
    S.it = it;
    await ctx.play(it.show());
    const lg = legend(ctx, ctx.insets.top + 14 + it.bounds().h + 26 * ctx.uiScale, undefined, it);
    S.leg = lg;
    await ctx.play(LaggedStart(lg.map((m) => Write(m)), { lagRatio: 0.5 }));
  });

  // 12 -----------------------------------------------------------------
  beat('euler', {
    learn: 'Now draw it. A circle holds the people it names: gold, everyone in the United States; teal, inside it, everyone in the Ozarks.',
    teach: 'Ozarks circle inside the big circle.',
    ask: 'Why must the Ozarks circle sit inside the other one?',
    answer: 'Everyone who lives in the Ozarks lives in the United States, so every point of the small circle must be in the big one.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.leg, { runTime: 0.5 }));
    const eu = euler(ctx, [{ id: 'b', label: 'people in the United States', color: K.con }, { id: 'a', label: 'people in the Ozarks', color: K.hyp }]);
    S.eu = eu;
    ctx.frameNow(REG.eu, { pad: 12, insets: { top: below(S.it, 8) } });
    await ctx.play(eu.show());
  });

  // 13 -----------------------------------------------------------------
  beat('walk-in', {
    learn: 'Someone walks into the small circle. That circle lies wholly inside the big one, so they are in the big circle too.',
    teach: 'Inside small circle: inside big one.',
    ask: 'Can anyone be inside the small circle but outside the big one?',
    answer: 'No. The small circle lies wholly inside the big one, just as the Ozarks lie inside the United States.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, eu = S.eu;
    const p0 = [R * 1.1, -R * 0.95], p1 = eu.anchor('a');
    const person = walker(p0, ctx.narrow ? 46 : 58);
    sc.add(person);
    await ctx.play(FadeIn(person, { runTime: 0.5 }));
    await ctx.play(MoveAlong(person, [p0, p1], { runTime: 2.2 }));
    await ctx.play(ShowPassingFlash(eu.circle('a'), { color: K.text, runTime: 1.0, strokeWidth: 5 }));
    await ctx.play(ShowPassingFlash(eu.circle('b'), { color: K.text, runTime: 1.1, strokeWidth: 5 }));
    S.person = person;
  });

  // 14 -----------------------------------------------------------------
  beat('euler-name', {
    learn: 'A drawing like this, one circle inside another, is an *Euler diagram* (say “OY-ler”), after the Swiss mathematician Leonhard Euler.',
    teach: 'This drawing is an Euler diagram.',
    ask: 'What is a drawing of one circle inside another called?',
    answer: 'An Euler diagram, named after Leonhard Euler, a Swiss mathematician who used such circles in the 1700s.',
  }, async (ctx) => {
    ctx.say();
    S.euWord = txt(ctx, 'Euler diagram', [0, -R * 1.2 - 0.35], { size: ctx.narrow ? 17 : 20 });
    await ctx.play(Write(S.euWord));
  });

  // 15 -----------------------------------------------------------------
  beat('circle-rule', {
    learn: 'The rule for drawing any if-then: the hypothesis gets the small circle, the conclusion the big circle around it, just as here.',
    teach: 'Small: hypothesis. Big: conclusion.',
    ask: 'Which circle stands for the hypothesis, and which for the conclusion?',
    answer: 'The small inside circle is the hypothesis (the Ozarks); the big one around it is the conclusion (the United States).',
  }, async (ctx) => {
    ctx.say();
    const it = S.it, eu = S.eu;
    // each half of the sentence lights up with its own circle: teal with the small one, gold with the big one
    await ctx.play(Indicate(it.phrase('a'), { scale: 1.12, runTime: 0.9 }), ShowPassingFlash(eu.circle('a'), { color: K.hyp, runTime: 1.1, strokeWidth: 6 }));
    await ctx.play(Indicate(it.phrase('b'), { scale: 1.12, runTime: 0.9 }), ShowPassingFlash(eu.circle('b'), { color: K.con, runTime: 1.2, strokeWidth: 6 }));
  });

  // 15b ----------------------------------------------------------------
  beat('circle-why', {
    learn: 'Why? A circle holds everything its half is true of, and whatever the hypothesis is true of, the conclusion is true of too.',
    teach: 'Why the small circle sits inside the big one.',
    ask: 'Why does the hypothesis circle sit inside the conclusion circle?',
    answer: 'Whatever the hypothesis is true of, the conclusion is true of too, so everything in the small circle is also in the big one.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(Indicate(eu.label('a'), { scale: 1.25, runTime: 0.8 }));
    await ctx.play(Indicate(eu.label('b'), { scale: 1.25, runTime: 0.8 }));
  });

  // 17 -----------------------------------------------------------------
  beat('regions', {
    learn: 'The circles split the drawing into three *regions*: 1, inside both circles; 2, the gold ring, inside the big one only; 3, outside both.',
    teach: 'Three regions, numbered 1, 2, 3.',
    ask: 'Which region is inside the big circle but outside the small one?',
    answer: 'Region 2, the gold ring: people in the United States who don’t live in the Ozarks.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(FadeOut([S.person, S.euWord], { runTime: 0.6 }));
    // the region numbers sit at free spots: not on a circle's outline, not under a tag
    const spot = { a: [-0.28 * R, 0.1 * R], b: [-0.28 * R, -0.83 * R], out: [-1.15 * R, -0.9 * R] };
    const nums = [['1', 'a'], ['2', 'b'], ['3', 'out']].map(([n, r]) => Text(n, Object.assign({ size: ctx.narrow ? 16 : 20, color: K.muted, z: 31 },
      ctx.narrow ? { at: spot[r] } : { at: eu.anchor(r), dy: -22 })));
    for (const m of nums) {
      await ctx.play(Write(m, { runTime: 0.5 }));
      await ctx.play(Indicate(m, { scale: 1.5, runTime: 0.6 }));
    }
  });

  // 16 -----------------------------------------------------------------
  beat('place-people', {
    learn: 'A card below names each person in turn. Tap the region where that person belongs; after the last, press the arrow at right (check).',
    teach: 'Tap the region for each person.',
    ask: 'Where does someone from Ohio go?',
    answer: 'Inside the big circle but outside the small one: in the United States, but not in the Ozarks.',
  }, async (ctx) => {
    ctx.say('Three people to place, one card at a time. Each card says where a person lives.', 'Three people to place.');
    const sc = ctx.scene, eu = S.eu;
    const cards = [
      { id: 'p1', text: 'lives in the Ozarks', tag: ctx.narrow ? 'Ozarks' : 'Ozarks resident' },
      { id: 'p2', text: 'lives in Ohio, a state far from the Ozarks', tag: ctx.narrow ? 'Ohio' : 'Ohio resident' },
      { id: 'p3', text: 'lives in Canada, north of the United States', tag: ctx.narrow ? 'Canada' : 'Canada resident' },
    ];
    // on a phone the tag for the people outside both circles hangs below the circle, clear of the edge zone
    // a tap anywhere on the stage that is not in a circle counts as "outside both" (the library's own outside area is only the box around the circles)
    const wide = Poly([[-40, -40], [40, -40], [40, 40], [-40, 40]], { closed: true, stroke: 'none', width: 0, z: 3, hit: false, style: { fill: '#000000', fillOpacity: 0 } });
    const regs = eu.regions().map((r) => {
      const o = Object.assign({}, r, { anchor: r.anchor });
      if (r.id === 'out') { o.hit = wide; if (ctx.narrow) o.anchor = [0.82 * R, -0.98 * R]; }
      if (r.id === 'a' && ctx.narrow) o.anchor = [-0.28 * R, -0.18 * R + 0.25]; // stacked tags sit inside the small circle
      return o;
    });
    const w = W.sorter(sc, cards, regs, { size: ctx.narrow ? 12 : 17, counter: false, markWrong: true });
    await ctx.play(frameOf(ctx, plainRegion(ctx), { top: below(S.it, 8), bottom: w.inset().bottom }));
    await ctx.play(w.show());
    ctx.say();
    const key = { p1: 'a', p2: 'b', p3: 'out' };
    await ctx.ask(w, { default: { p1: 'a', p2: 'b', p3: 'out' } });
    const sc3 = w.score(key);
    ctx.say(sc3.right === 3
      ? 'Ozarks: region 1, inside both circles. Ohio: region 2, since Ohio is in the United States. Canada: region 3, outside both.'
      : 'Blue shows where each belongs. Ohio is in the United States but not the Ozarks, so region 2. Canada is outside both: region 3.',
    'Each person in place.');
    await ctx.play(w.reveal(key));
  });

  // 18 -----------------------------------------------------------------
  beat('hidden', {
    learn: 'Not every if-then says “if”. Each of these three sentences makes an if-then promise in other words.',
    teach: 'Three sentences with no “if”.',
    ask: 'What does “All leap years have 366 days” promise about a year?',
    answer: 'If a year is a leap year, then it has 366 days.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w), size = sizeOf(ctx);
    const width = fit(ctx, { a: 'x', b: 'x' }, size, size).width;
    const lines = ['All leap years have 366 days.', 'No ghost has a shadow.', 'Koala bears eat nothing but eucalyptus leaves.'];
    const hs = lines.map((t) => W.measure(t, { size: size * ui, width }).h);
    const hI = LG.ifThen(ctx.scene, LEAP, { at: [0, 0], size, width }).bounds().h;
    const gap = 30 * ui, rows = [Math.max(hs[0], hI), hs[1], hs[2]];
    const total = rows[0] + rows[1] + rows[2] + 2 * gap;
    const free = ctx.size.h - ins.bottom - ins.top;
    const y0 = ins.top + Math.max(8, (free - total) / 2);
    S.ys = [y0, y0 + rows[0] + gap, y0 + rows[0] + rows[1] + 2 * gap];
    S.lineW = width;
    S.sents = lines.map((t, i) => Text(t, { space: 'hud', at: [cx, S.ys[i]], valign: 'top', width, size, z: 30 }));
    await ctx.play(LaggedStart(S.sents.map((m) => Write(m)), { lagRatio: 0.6 }));
  });

  // 19 -----------------------------------------------------------------
  beat('confess', {
    learn: 'A *leap year* has one extra day, February 29. “All leap years have 366 days” means: if a year is a leap year, then it has 366 days.',
    teach: 'The first one, as an if-then.',
    ask: 'Rewrite “All leap years have 366 days” as an if-then.',
    answer: 'If a year is a leap year, then it has 366 days.',
  }, async (ctx) => {
    ctx.say();
    const cx = midX(ctx.insets, ctx.size.w);
    const it = LG.ifThen(ctx.scene, LEAP, { at: [cx, S.ys[0]], size: sizeOf(ctx), width: S.lineW });
    await ctx.play(Indicate(S.sents[0], { scale: 1.08, runTime: 0.7 }));
    await ctx.play(FadeOut(S.sents[0], { runTime: 0.5 }));
    await ctx.play(it.show());
    S.leap = it;
  });

  // 20 -----------------------------------------------------------------
  beat('ghost', {
    learn: 'Tap the boxed if-then that means the same as “No ghost has a shadow”, then press the arrow at right (check).',
    teach: 'Tap the boxed if-then that means the same.',
    ask: 'Which if-then means the same as “No ghost has a shadow”?',
    answer: '“If a creature is a ghost, it has no shadow.” The other turns the statement around and says something different.',
  }, async (ctx) => {
    ctx.say('“No ghost has a shadow.” Two if-thens are coming. Only one means the same thing.', 'Which if-then means the same?');
    const sc = ctx.scene, ins = ctx.insets, cx = midX(ins, ctx.size.w);
    const line = S.sents[1];
    await wipe(ctx, 0.6, [line]);
    await ctx.play(Transform(line, { at: [cx, ins.top + 14] }, { runTime: 1.0 }));
    const w = W.options(sc, [
      { id: 'g1', text: 'If a creature is a ghost, it has no shadow.' },
      { id: 'g2', text: 'If a creature has no shadow, it is a ghost.' },
    ], { size: ctx.narrow ? 15 : 17, markWrong: true });
    await ctx.play(w.show());
    ctx.say();
    await ctx.ask(w, { default: 'g2' });
    S.ghostW = w;
    ctx.say(w.draft === 'g1'
      ? 'Yes: if it’s a ghost, it has no shadow. The other turns it around: every shadowless thing would be a ghost.'
      : 'Blue marks the answer. Yours says every shadowless thing is a ghost, but a stone in the dark has no shadow and is no ghost.',
    'Ghost means no shadow.');
    await ctx.play(w.reveal('g1'));
  });

  // 21 -----------------------------------------------------------------
  beat('ghost-circles', {
    learn: 'Ghosts sit inside “no shadow”: every ghost has none. The gold ring holds other shadowless things, like a stone in the dark.',
    teach: 'Ghosts inside “no shadow”.',
    ask: 'Which circle stands for the hypothesis?',
    answer: 'The small one, “ghosts”: the hypothesis is “a creature is a ghost”.',
  }, async (ctx) => {
    ctx.say();
    const eu = euler(ctx, [{ id: 'b', label: 'things with no shadow', color: K.con }, { id: 'a', label: 'ghosts', color: K.hyp }]);
    S.eu = eu;
    const topIns = Math.ceil(14 + sizeOf(ctx) * ctx.uiScale * 1.6 + 8);
    await ctx.play(frameOf(ctx, plainRegion(ctx), { top: topIns, bottom: S.ghostW.inset().bottom + 28 * ctx.uiScale }));
    await ctx.play(eu.show());
    const stone = taxPerson(ctx, [0.62 * R, 0.05 * R], ctx.narrow ? 'a stone' : 'a stone in the dark', [1.1 * R, 0.05 * R]);
    ctx.scene.add(...stone);
    await ctx.play(FadeIn(stone, { runTime: 0.7 }));
    await ctx.play(Indicate(stone[1], { scale: 1.8, runTime: 0.7 }));
  });

  // 22 -----------------------------------------------------------------
  beat('koala', {
    learn: 'The last one, as an if-then. “Koala bear” is the common name, though koalas are not true bears. Eucalyptus is one kind of tree.',
    teach: 'The koala sentence, as an if-then.',
    ask: 'Rewrite “Koala bears eat nothing but eucalyptus leaves” as an if-then.',
    answer: 'If an animal is a koala bear, then it eats nothing but eucalyptus leaves.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, cx = midX(ins, ctx.size.w), size = sizeOf(ctx);
    const width = fit(ctx, { a: 'x', b: 'x' }, size, size).width;
    const plain = Text('Koala bears eat nothing but eucalyptus leaves.', { space: 'hud', at: [cx, ins.top + 30], valign: 'top', width, size, z: 30 });
    await ctx.play(Write(plain));
    // the if-then gets the largest size at which each half stays on one line (on a phone the plain size wraps the conclusion)
    const fs = fit(ctx, { a: 'If an animal is a koala bear, then', b: 'it eats nothing but eucalyptus leaves.' }, size, ctx.narrow ? 13 : 18).size;
    const it = LG.ifThen(ctx.scene, { a: 'an animal is a koala bear', b: 'it eats nothing but eucalyptus leaves', colors: { a: K.hyp, b: K.con }, form: 'if-then' },
      { at: [cx, ins.top + 30 + W.measure(plain.content, { size: size * ctx.uiScale, width }).h + 40 * ctx.uiScale], size: fs, width });
    await ctx.play(it.show());
    S.it = it;
  });

  // 23a ----------------------------------------------------------------
  beat('if-middle', {
    learn: 'The Ozarks if-then, said in another order: “if” sits in the middle. Wherever it sits, “if” marks the hypothesis.',
    teach: 'The “if” can come in the middle.',
    ask: 'Which half of “You live in the United States if you live in the Ozarks” is the hypothesis?',
    answer: '“You live in the Ozarks”: it follows the word “if”. The sentence says the same as “If you live in the Ozarks, then you live in the United States.”',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const colors = { a: K.hyp, b: K.con };
    const it = sentence(ctx, { a: 'you live in the Ozarks', b: 'you live in the United States', colors, form: 'b-if-a' },
      { white: true, fitSpec: { a: 'You live in the United States if', b: 'you live in the Ozarks.' } });
    S.it = it;
    await ctx.play(it.show());
    await ctx.wait(0.6);
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.wait(0.4);
    await ctx.play(it.toForm('if-then'));
  });

  // 23 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Which half is the hypothesis? Tap one gray box, then press the arrow at right (check).',
    teach: 'Your turn: tap the boxed hypothesis.',
    ask: 'What is the hypothesis of “It is cold outside if it is snowing”?',
    answer: '“It is snowing.” The word “if” marks the hypothesis even when it comes second.',
  }, async (ctx) => {
    ctx.say('Your turn. “It is cold outside if it is snowing.” Which half is the hypothesis?', 'Your turn: find the hypothesis.');
    await wipe(ctx);
    // one size for the whole beat: the size at which the rearranged sentence, "If it is snowing, then it is cold outside.", fits on one line
    const full = 'If it is snowing, then it is cold outside.';
    const it = sentence(ctx, { a: 'it is snowing', b: 'it is cold outside', colors: { a: K.hyp, b: K.con }, form: 'b-if-a' }, { white: true, fitSpec: { a: full, b: full } });
    S.it = it;
    ctx.frameNow(REG.snow, { pad: 14, insets: { top: below(it, 20) } });
    const flakes = [[1.0, 3.8], [2.4, 1.7], [3.6, 3.3], [4.9, 1.2], [5.6, 4.0], [6.9, 2.1], [8.0, 3.6], [9.0, 1.4], [7.7, 0.8]]
      .map(([x, y]) => new Glyph(GLY.snow, { at: [x, y + 3], size: ctx.narrow ? 22 : 28, style: { stroke: K.text, width: 1.8 }, z: 5 }));
    await ctx.play(it.show());
    const fall = flakes.map((m) => new AnimGroup([FadeIn(m, { runTime: 0.8 }), Shift(m, [0, -3], { runTime: 2.2 })]));
    ctx.scene.add(...flakes);
    await ctx.play(LaggedStart(fall, { lagRatio: 0.12 }));
    const w = it.askPart({ markWrong: true });
    ctx.say();
    await ctx.ask(w, { default: 'b' });
    const right = w.draft === 'a';
    ctx.say(right
      ? 'Right: “if” marks the hypothesis, wherever it sits. Rearranged: if it is snowing, then it is cold outside.'
      : '“It is cold” comes first, but “if” marks the hypothesis: “it is snowing”. Cold is the conclusion.',
    'If it is snowing, then it is cold.');
    await revealPart(ctx, w, 'a', { above: true });
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.play(it.toForm('if-then'));
  });

  // 24 -----------------------------------------------------------------
  beat('texas-fact', {
    learn: 'Many states tax what people earn: a *state income tax*. Texas has none. So if you live in Texas, you pay no state income tax.',
    teach: 'Texas: no state income tax.',
    ask: 'What are the hypothesis and the conclusion?',
    answer: 'Hypothesis: “you live in Texas”. Conclusion: “you do not have to pay any state income tax”.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const it = sentence(ctx, TEXAS, { size: ctx.narrow ? 15 : 19, min: ctx.narrow ? 14 : 16 });
    S.it = it;
    await ctx.play(it.show());
  });

  // 25 -----------------------------------------------------------------
  beat('texas-diagram', {
    learn: 'Its Euler diagram: the Texas circle, the hypothesis, sits inside the circle of everyone who pays no state income tax.',
    teach: 'Texas inside “pays no state income tax”.',
    ask: 'Why does the Texas circle sit inside the other one?',
    answer: 'Everyone who lives in Texas pays no state income tax, so every point of the Texas circle is inside the big one.',
  }, async (ctx) => {
    ctx.say();
    const eu = euler(ctx, [{ id: 'b', label: 'people who pay no state income tax', color: K.con }, { id: 'a', label: 'people in Texas', color: K.hyp }]);
    S.eu = eu;
    ctx.frameNow(ctx.narrow ? REG.euNarrowWide : plainRegion(ctx), { pad: 10, insets: { top: below(S.it, 6) } });
    await ctx.play(eu.show());
  });

  // 26a ----------------------------------------------------------------
  beat('texas-shows', {
    learn: 'A diagram *shows* a sentence if the sentence is true for anyone, wherever they could stand in it. Next, three sentences to test.',
    teach: 'Shown: true wherever anyone stands.',
    ask: 'When does a diagram show a sentence?',
    answer: 'When the sentence is true for anyone, anywhere in the diagram.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(ShowPassingFlash(eu.circle('a'), { color: K.hyp, runTime: 1.0, strokeWidth: 6 }), ShowPassingFlash(eu.circle('b'), { color: K.con, runTime: 1.0, strokeWidth: 6 }));
  });

  // 26 -----------------------------------------------------------------
  beat('texas', {
    learn: 'Drag each numbered card onto the box “the diagram shows it” or “it doesn’t”, then press the arrow at right (check).',
    teach: 'Drag each card onto “shows it” or “doesn’t”.',
    ask: 'Which of the three statements does the diagram show?',
    answer: 'Cards 2 and 3. Card 1 claims everyone who pays no state income tax lives in Texas; the gold ring holds people elsewhere who pay none.',
  }, async (ctx) => {
    ctx.say('Three sentences to test, on numbered cards, one at a time.', 'Three numbered cards to sort.');
    const sc = ctx.scene;
    const cards = [
      { id: 'x1', text: '1. If you pay no state income tax, you live in Texas.', tag: '1: no tax, so Texas' },
      { id: 'x2', text: '2. If you have to pay state income tax, you don’t live in Texas.', tag: '2: tax, so not Texas' },
      { id: 'x3', text: '3. You pay no state income tax if you live in Texas.', tag: '3: Texas, so no tax' },
    ];
    const w = W.sorter(sc, cards, [{ id: 'shows', text: 'the diagram shows it' }, { id: 'not', text: 'it doesn’t' }], { size: ctx.narrow ? 14 : 15, counter: true });
    await ctx.play(frameOf(ctx, ctx.narrow ? REG.euNarrowWide : plainRegion(ctx), { top: below(S.it, 6), bottom: w.inset().bottom }, { pad: 10 }));
    await ctx.play(w.show());
    ctx.say();
    const key = { x1: 'not', x2: 'shows', x3: 'shows' };
    await ctx.ask(w, { default: { x1: 'shows', x2: 'not', x3: 'shows' } });
    const score = w.score(key);
    ctx.say(score.right === 3
      ? 'Yes. Cards 2 and 3 are shown. Card 1 is not: someone outside Texas may also pay no state income tax.'
      : 'Blue marks the right bin. Cards 2 and 3 are shown; card 1 is not, since people elsewhere may pay no state income tax too.',
    'Two shown, one not.');
    await ctx.play(w.reveal(key));
  });

  // 27 -----------------------------------------------------------------
  beat('texas-out', {
    learn: 'Why card 2 is shown: whoever pays the tax is outside the gold circle, so outside the Texas circle too.',
    teach: 'Card 2: pays the tax, so outside gold.',
    ask: 'Where does someone who pays state income tax stand in the diagram?',
    answer: 'Outside the gold circle, and so outside the Texas circle too: they do not live in Texas.',
  }, async (ctx) => {
    ctx.say();
    const outside = taxPerson(ctx, [1.1 * R, -0.8 * R], ctx.narrow ? 'pays tax' : 'pays the tax');
    ctx.scene.add(...outside);
    await ctx.play(FadeIn(outside, { runTime: 0.7 }));
    await ctx.play(Indicate(outside[0], { scale: 1.8, runTime: 0.7 }));
  });

  // 28 -----------------------------------------------------------------
  beat('texas-ring', {
    learn: 'Why is card 1 not shown? A few other states take no income tax either. Their people stand in the gold ring: no tax, yet not Texas.',
    teach: 'Card 1: the gold ring, no tax but not Texas.',
    ask: 'Who stands in the gold ring, outside the Texas circle?',
    answer: 'People who pay no state income tax but live somewhere other than Texas.',
  }, async (ctx) => {
    ctx.say();
    const inRing = taxPerson(ctx, [0.62 * R, 0.05 * R], ctx.narrow ? 'elsewhere' : 'lives elsewhere, pays none', [1.1 * R, 0.05 * R]);
    ctx.scene.add(...inRing);
    await ctx.play(FadeIn(inRing, { runTime: 0.7 }));
    await ctx.play(Indicate(inRing[1], { scale: 1.8, runTime: 0.7 }));
  });

  // 29 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'The rental promise as circles. If it is kept, every day out of cars is also a day you get a rival’s car: teal inside gold.',
    teach: 'The rental promise as circles.',
    ask: 'Why does the teal circle sit inside the gold one?',
    answer: 'The promise says every day they are out of cars is a day you get a rival’s car.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const it = sentence(ctx, Object.assign({ form: 'if-then' }, RENTAL), { size: ctx.narrow ? 15 : 19 });
    S.it = it;
    await ctx.play(it.show());
    const eu = euler(ctx, [{ id: 'b', label: 'days you get a rival’s car', color: K.con }, { id: 'a', label: 'days out of cars', color: K.hyp }]);
    S.eu = eu;
    ctx.frameNow(REG.eu, { pad: 12, insets: { top: below(it, 8) } });
    await ctx.play(eu.show());
  });

  // 30 -----------------------------------------------------------------
  beat('days-placed', {
    learn: 'Day 1 (out of cars, rival’s car): both circles. Day 4 (had cars, rival’s car anyway): gold ring. Day 3 (had cars, own car): outside.',
    teach: 'Watch days 1, 3 and 4 find their places.',
    ask: 'Why does day 4 not break the promise?',
    answer: 'The promise only speaks about days they are out of cars. Day 4 had cars, so the promise makes no claim about it.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, eu = S.eu;
    // four days arrive from the right edge and look for their place
    const lab = (n) => (ctx.narrow ? String(n) : `day ${n}`);
    const x0 = 4.9;
    const mk = (n, from) => {
      const dot = new Dot(from, { r: 6, z: 50 });
      const t = Text(lab(n), { at: () => dot.p, dx: 10, dy: n === 2 ? 15 : -9, align: 'left', size: ctx.narrow ? 14 : 16, z: 51 });
      return { dot, t, from, n };
    };
    const D = [mk(1, [x0, 0.9]), mk(2, [5.0, 3.5]), mk(3, [x0, -1.2]), mk(4, [x0, -3.0])];
    S.days = D;
    sc.add(...D.flatMap((d) => [d.dot, d.t]));
    await ctx.play(LaggedStart(D.flatMap((d) => [FadeIn(d.dot, { runTime: 0.5 }), FadeIn(d.t, { runTime: 0.5 })]), { lagRatio: 0.1 }));
    const to = { 1: eu.anchor('a'), 4: [0.45 * R, -0.55 * R], 3: [R * 1.15, -R * 0.85 - 0.2] };
    await ctx.play(LaggedStart([1, 4, 3].map((n) => { const d = D[n - 1]; return MoveAlong(d.dot, [d.from, to[n]], { runTime: 2.0 }); }), { lagRatio: 0.35 }));
  });

  // 31 -----------------------------------------------------------------
  beat('day2', {
    learn: 'Day 2: out of cars (teal), but no rival’s car (outside gold). No spot is inside teal but outside gold, so day 2 breaks the promise.',
    teach: 'Day 2 has no place: the broken promise.',
    ask: 'Where would day 2 have to go?',
    answer: 'Inside the teal circle but outside the gold one. The diagram has no such spot: that day breaks the promise.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene;
    // day 2 heads for the small circle and is stopped at the edge of the big one
    const d2 = S.days[1], c = [-0.28 * R, -0.18 * R];
    let stop = d2.from;
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, p = [lerp(d2.from[0], c[0], t), lerp(d2.from[1], c[1], t)];
      if (Math.hypot(p[0], p[1]) >= R + 0.7) stop = p; else break;
    }
    // its path is drawn as a gray dashed line, and the spot it was heading for flashes as an empty ring that it never reaches
    const trail = Poly([d2.from, stop], { stroke: K.muted, width: 1.6, dash: '4 6', z: 49 });
    const hope = new Dot(c, { r: 6, style: { fill: 'none', stroke: K.muted, width: 1.5, dash: '3 3' }, z: 48 });
    sc.add(hope);
    await ctx.play(AnimGroup([MoveAlong(d2.dot, [d2.from, stop], { runTime: 1.2 }), Create(trail, { runTime: 1.2 }), FadeIn(hope, { runTime: 1.0 })]));
    await ctx.play(Indicate(d2.dot, { scale: 1.8, runTime: 0.7 }), FadeOut(hope, { runTime: 0.9 }));
    const verdict = txt(ctx, ctx.narrow ? 'day 2 breaks the promise' : 'day 2 has no place: it breaks the promise', [0, -R * 1.2 - 0.4], { color: K.muted, size: ctx.narrow ? 15 : 17 });
    await ctx.play(Write(verdict));
  });

  // 32 -----------------------------------------------------------------
  // A line of text in which [#rrggbb|word] pieces take that color (the letters a and b keep the colors of their parts).
  class Tinted extends Label {
    constructor(content, o) { super(content, Object.assign({}, o, { text: true })); }
    render(el) {
      el = el || this.el;
      el.innerHTML = '';
      const re = /\[(#[0-9a-fA-F]{3,6})\|([^\]]+)\]/g, s = String(this.content), segs = [];
      let last = 0, m;
      while ((m = re.exec(s))) { if (m.index > last) segs.push({ t: s.slice(last, m.index) }); segs.push({ t: m[2], color: m[1] }); last = re.lastIndex; }
      if (last < s.length) segs.push({ t: s.slice(last) });
      for (const seg of segs) for (const word of seg.t.split(/(\s+)/)) {
        if (!word) continue;
        const sp = document.createElement('span');
        sp.textContent = word;
        if (seg.color) sp.style.color = seg.color;
        el.appendChild(sp);
      }
      this.leaves = null;
    }
  }
  beat('takeaway', {
    learn: 'What to keep from this lesson: the two parts of an if-then, when it is broken, and how to draw it.',
    teach: 'What to keep: if-then statements.',
    ask: 'When is an if-then statement broken?',
    answer: 'Only when its hypothesis is true and its conclusion is not, like day 2 at the rental counter.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const A = `[${K.hyp}|a]`, B = `[${K.con}|b]`;
    const items = [
      `A conditional statement: if ${A}, then ${B}, written ${A} → ${B}, where ${A} is the hypothesis and ${B} the conclusion.`,
      '“If” marks the hypothesis, wherever it sits in the sentence.',
      `It is broken only when ${A} is true and ${B} is not.`,
      `Euler diagram: the ${A} circle sits inside the ${B} circle.`,
    ];
    const left = i.left + (n ? 8 : 40) * ui, width = ctx.size.w - i.right - left - 8, indent = (n ? 28 : 40) * ui;
    const size = n ? 17 : 21;
    const hs = items.map((t) => W.measure(t.replace(/\[#[0-9a-fA-F]+\|([^\]]+)\]/g, '$1'), { size: size * ui, width: width - indent }).h);
    const gap = (n ? 18 : 16) * ui, total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = items.map((t, k) => {
      const r = [
        Text(`${k + 1}`, { space: 'hud', at: [left, y], valign: 'top', align: 'left', size: n ? 19 : 23, color: K.muted, z: 30 }),
        new Tinted(t, { space: 'hud', at: [left + indent, y], valign: 'top', align: 'left', width: width - indent, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // 33 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: the tea party in Alice in Wonderland, where guests swap the halves of a sentence. Do these two say the same thing?',
    teach: 'Next: Equivalent Statements.',
    ask: 'Do “I see what I eat” and “I eat what I see” mean the same?',
    answer: 'No. The next lesson shows why with circles.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const sc = ctx.scene;
    ctx.frameNow(ctx.narrow ? REG.teaNarrow : REG.tea, { pad: 14 });
    const white = { stroke: K.text, width: 2.5, z: 5 };
    const thin = { stroke: K.text, width: 2, z: 5 };
    const px = ctx.narrow ? 70 : 110;
    const parts = [
      Line([2.2, 3.0], [13.8, 3.0], Object.assign({}, white, { width: 3.5 })),
      Line([3.0, 3.0], [3.0, 0.6], white), Line([13.0, 3.0], [13.0, 0.6], white),
      new Glyph(GLY.person, { at: [0.9, 1.6], size: px, style: thin, z: 5 }),
      new Glyph(GLY.person, { at: [15.1, 1.6], size: px, style: thin, z: 5, flip: true }),
      new Glyph(GLY.teapot, { at: [8, 3.0], size: px * 0.62, dy: -px * 0.31, style: thin, z: 5 }),
      new Glyph(GLY.cup, { at: [5.2, 3.0], size: px * 0.45, dy: -px * 0.225, style: thin, z: 5 }),
      new Glyph(GLY.cup, { at: [10.8, 3.0], size: px * 0.45, dy: -px * 0.225, style: thin, z: 5 }),
    ];
    await ctx.play(LaggedStart(parts.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.15 }));
    const sz = ctx.narrow ? 16 : 21;
    const s1 = ctx.narrow ? [8, 11] : [3.6, 5.6], s2 = ctx.narrow ? [8, 6.8] : [12.4, 5.6], mid = ctx.narrow ? [8, 8.9] : [8, 5.6];
    const a = Text('I see what I eat', { at: s1, size: sz, z: 30 }), b = Text('I eat what I see', { at: s2, size: sz, z: 30 });
    const q = Text('same?', { at: mid, size: sz, color: K.muted, z: 30 });
    await ctx.play(Write(a), Write(b));
    await ctx.play(Write(q));
  });

  root.LESSON = { title: 'Conditional Statements', beats };
})(window);
