// "Conditional Statements": the opening quote, then 12 beats.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (promise, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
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
    const tooWide = (px) => [spec.a, spec.b].some((t) => W.measure(t, { size: px * ctx.uiScale }).w > width);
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
  function legend(ctx, y, words = ['hypothesis', 'conclusion']) {
    const ins = ctx.insets, cx = midX(ins, ctx.size.w), ui = ctx.uiScale, size = (ctx.narrow ? 16 : 19);
    const w = words.map((s) => W.measure(s, { size: size * ui }).w), gap = 34 * ui;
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
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  const RENTAL = { a: 'we’re out of cars', b: 'we’ll get you one from our competition', colors: { a: K.hyp, b: K.con } };

  // 2 ------------------------------------------------------------------
  beat('promise', {
    learn: 'A car-rental company once advertised: if we’re out of cars, we’ll get you one from our competition. What exactly is it promising?',
    teach: 'A car-rental promise.',
    ask: 'What is the company promising?',
    answer: 'Only this: on a day it runs out of cars, it will find you a car from a competitor.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets;
    const { size, width } = fit(ctx, RENTAL, sizeOf(ctx), 14);
    // The sign is the ad. It is written left-aligned at the spot where the finished if-then will be centered, so that "parts" can
    // add the word "then" without moving "If" or the hypothesis.
    const probe = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at: [0, 0], size, align: 'left', width });
    S.signX = midX(ins, ctx.size.w) - probe.bounds().w / 2;
    S.signY = ins.top + 14;
    S.size = size; S.width = width;
    const it = LG.ifThen(sc, Object.assign({ form: 'plain', text: 'If {a}, {b}.' }, RENTAL), { at: [S.signX, S.signY], size, align: 'left', width });
    for (const k of ['a', 'b']) it.phrase(k).color = K.text;
    S.it = it;
    const bb = it.bounds();
    ctx.frameNow(REG.counter, { pad: 14, insets: { top: below(it, 34) } });
    // the rental counter, the clerk and the key rack with every hook empty
    const white = { stroke: K.text, width: 2.5, z: 5 };
    const hooks = [];
    for (const x of [12.4, 13.5, 14.6]) for (const y of [4.6, 3.4, 2.2]) hooks.push(new Arc([x, y], 0.14, 0, 360, { stroke: K.text, width: 1.8, n: 24, z: 5 }));
    S.counter = [
      Poly([[1.8, 0.2], [1.8, 2.6], [10.2, 2.6], [10.2, 0.2]], white),
      Line([1.3, 2.6], [10.7, 2.6], Object.assign({}, white, { width: 3.5 })),
      new Arc([6, 4.95], 0.52, 0, 360, { stroke: K.text, width: 2.5, n: 48, z: 5 }),
      Line([6, 4.43], [6, 2.6], white), Line([6, 3.95], [4.9, 3.1], white), Line([6, 3.95], [7.1, 3.3], white),
      Poly([[11.6, 1.0], [15.4, 1.0], [15.4, 5.6], [11.6, 5.6]], Object.assign({ closed: true }, white)),
      ...hooks,
    ];
    await ctx.play(LaggedStart(S.counter.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.12 }));
    S.signBox = W.rectMob([bb.x - 14, bb.y - 8, bb.w + 28, bb.h + 16], { stroke: K.text, width: 2, z: 4 });
    await ctx.play(Create(S.signBox, { runTime: 0.8 }));
    await ctx.play(it.show());
  });

  // 3 ------------------------------------------------------------------
  beat('four-days', {
    learn: 'Four customers, four days. On which day did the company break its promise? Tap it.',
    teach: 'Tap the day the promise is broken.',
    ask: 'On which of the four days is the promise broken?',
    answer: 'Day 2: out of cars and no car found. On days with cars the promise makes no claim.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.counter, { runTime: 0.7 }));
    const items = [
      { id: 'd1', day: 'day 1', icon: 'carDrivingOff', text: 'Out of cars. You drive off in a rival’s car.' },
      { id: 'd2', day: 'day 2', icon: 'walkHome', text: 'Out of cars. You walk home with no car.' },
      { id: 'd3', day: 'day 3', icon: 'carsOnLot', text: 'Cars on the lot. You rent one of theirs.' },
      { id: 'd4', day: 'day 4', icon: 'sentAcross', text: 'Cars on the lot. They send you to a rival anyway.' },
    ];
    const cards = root.FIG.dayCards(ctx.scene, items, { top: ctx.insets.top + below(S.it, 20) });
    await ctx.play(cards.show());
    await ctx.ask(cards, { default: 'd1' });
    S.cards = cards;
    const right = cards.draft === 'd2';
    ctx.say(right
      ? 'Yes, day 2. The promise covers only the days they’re out of cars. On days 3 and 4 it says nothing, so nothing breaks.'
      : 'Only day 2 breaks it. The promise covers days they’re out of cars. On days with cars it promises nothing, so none of those breaks it.',
    'Broken only on day 2.');
    await ctx.play(cards.reveal('d2'));
  });

  // 4 ------------------------------------------------------------------
  beat('parts', {
    learn: 'After “if” comes the hypothesis; after “then” (often left unsaid) comes the conclusion. Name them $a$ and $b$, and write $a \\to b$.',
    teach: 'Hypothesis and conclusion.',
    ask: 'In the rental promise, which part is the hypothesis?',
    answer: '“We’re out of cars.” The conclusion is “we’ll get you one from our competition.”',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, ui = ctx.uiScale, size = S.size, width = S.width, cx = midX(ins, ctx.size.w);
    const it0 = S.it;
    // the cards and the sign's frame go; the two halves of the sentence take their colors
    await ctx.play(S.cards.hide(), FadeOut(S.signBox, { runTime: 0.6 }),
      Transform(it0.phrase('a'), { color: K.hyp }, { runTime: 0.9 }), Transform(it0.phrase('b'), { color: K.con }, { runTime: 0.9 }));
    // the same sentence with the word "then" in it: "If" and the hypothesis stay exactly where they are
    const at = [S.signX, S.signY];
    const it1 = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at, size, align: 'left', width });
    const [m0, m1, mThen, m3, m4] = it1.mobs, [o0, o1, o2, o3, o4] = it0.mobs;
    sc.add(m0, m1);
    sc.remove(o0, o1, o2);
    S.it = it1;
    await ctx.play(FadeOut([o3, o4], { runTime: 0.35 }));
    await ctx.play(Write(mThen, { runTime: 0.7 }));
    await ctx.play(FadeIn([m3, m4], { runTime: 0.6 }));
    // the sentence settles in the middle of the stage, with room for the words beneath it
    const h1 = it1.bounds().h, gap = 22 * ui, legH = 26 * ui, symH = 34 * ui;
    const total = h1 + gap + legH + gap + 2 * symH;
    const free = ctx.size.h - ins.bottom - ins.top;
    const yT = ins.top + Math.max(10, (free - total) / 2 - 6);
    const y0 = at[1];
    await ctx.play(Track((a) => { at[1] = lerp(y0, yT, a); }, { runTime: 1.1 }));
    const legY = yT + h1 + gap + legH / 2;
    const [lh, lc] = legend(ctx, legY);
    await ctx.play(LaggedStart([Write(lh), Write(lc)], { lagRatio: 0.5 }));
    await ctx.wait(0.4);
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
    const legY2 = yT + bigH + 6 * ui + legH / 2;
    await ctx.play(Transform(lh, { at: [cx - 1.72 * em, legY2] }, { runTime: 0.9 }), Transform(lc, { at: [cx + 1.75 * em, legY2] }, { runTime: 0.9 }));
    const tex = (s, y) => new Label(s, { space: 'hud', at: [cx, y], size: ctx.narrow ? 19 : 24, z: 30 });
    const l1 = tex(`\\text{if }${c(K.hyp, 'a')}\\text{, then }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH / 2);
    const l2 = tex(`${c(K.hyp, 'a')}\\text{ implies }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH * 1.5);
    await ctx.play(LaggedStart([Write(l1), Write(l2)], { lagRatio: 0.5 }));
  });

  // 5 ------------------------------------------------------------------
  beat('mars', {
    learn: 'An airline’s ad: if life is discovered on Mars, it will come as news to you. Tap its conclusion.',
    teach: 'Tap the conclusion.',
    ask: 'Which part of the airline’s ad is the conclusion?',
    answer: '“It will come as news to you.” The hypothesis is “life is discovered on Mars.”',
  }, async (ctx) => {
    ctx.say();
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
    const w = it.askPart();
    await ctx.ask(w, { default: 'a' });
    ctx.say('The conclusion is “it will come as news to you”: what follows once the hypothesis, life on Mars, comes true.', 'Hypothesis teal, conclusion gold.');
    await revealPart(ctx, w, 'b');
    const ins = ctx.insets;
    const lg = legend(ctx, ins.top + 14 + it.bounds().h + 26 * ctx.uiScale);
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.play(LaggedStart(lg.map((m) => Write(m)), { lagRatio: 0.5 }));
  });

  // 6 ------------------------------------------------------------------
  beat('euler', {
    learn: 'Draw an if-then as circles: the Ozarks circle sits inside the United States circle. Anyone inside the small one is inside the big one.',
    teach: 'The Ozarks statement as circles.',
    ask: 'Why must the Ozarks circle sit inside the other one?',
    answer: 'Everyone who lives in the Ozarks lives in the United States, so every point of the small circle must be in the big one.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const sc = ctx.scene;
    const it = sentence(ctx, { a: 'you live in the Ozarks', b: 'you live in the United States', colors: { a: K.hyp, b: K.con }, form: 'if-then' });
    S.it = it;
    await ctx.play(it.show());
    const eu = euler(ctx, [{ id: 'b', label: 'the United States', color: K.con }, { id: 'a', label: 'the Ozarks', color: K.hyp }]);
    S.eu = eu;
    ctx.frameNow(REG.eu, { pad: 12, insets: { top: below(it, 8) } });
    await ctx.play(eu.show());
    const p0 = [R * 1.1, -R * 0.95], p1 = eu.anchor('a');
    const person = walker(p0, ctx.narrow ? 46 : 58);
    sc.add(person);
    await ctx.play(FadeIn(person, { runTime: 0.5 }));
    await ctx.play(MoveAlong(person, [p0, p1], { runTime: 2.2 }));
    await ctx.play(ShowPassingFlash(eu.circle('b'), { color: K.text, runTime: 1.1, strokeWidth: 5 }));
    S.euWord = txt(ctx, 'Euler diagram', [0, -R * 1.2 - 0.35], { size: ctx.narrow ? 17 : 20 });
    await ctx.play(Write(S.euWord));
    S.person = person;
  });

  // 7 ------------------------------------------------------------------
  beat('place-people', {
    learn: 'Place three people in the diagram. Tap the region where each one belongs.',
    teach: 'Tap a region for each person.',
    ask: 'Which region is inside the big circle but outside the small one?',
    answer: 'Region 2: people in the United States who don’t live in the Ozarks, such as someone in Ohio.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, eu = S.eu;
    await ctx.play(FadeOut([S.person, S.euWord], { runTime: 0.6 }));
    const cards = [
      { id: 'p1', text: 'lives in the Ozarks', tag: 'Ozarks' },
      { id: 'p2', text: 'lives in Ohio', tag: 'Ohio' },
      { id: 'p3', text: 'lives in Canada', tag: 'Canada' },
    ];
    // on a phone the tag for the people outside both circles hangs below the circle, clear of the edge zone
    const regs = eu.regions().map((r) => { const o = Object.assign({}, r); if (ctx.narrow && r.id === 'out') o.anchor = [0.82 * R, -0.98 * R]; return o; });
    const w = W.sorter(sc, cards, regs, { size: ctx.narrow ? 14 : 17, counter: false });
    await ctx.play(frameOf(ctx, plainRegion(ctx), { top: below(S.it, 8), bottom: w.inset().bottom }));
    await ctx.play(w.show());
    const key = { p1: 'a', p2: 'b', p3: 'out' };
    await ctx.ask(w, { default: { p1: 'a', p2: 'b', p3: 'out' } });
    const sc3 = w.score(key);
    ctx.say(sc3.right === 3
      ? 'Ozarks: inside both circles. Ohio: in the big one only. Canada: outside both. Three regions, numbered 1, 2 and 3.'
      : 'Blue shows where each belongs. Ozarks: inside both circles. Ohio: big one only. Canada: outside both. Regions 1, 2, 3.',
    'Three regions, numbered.');
    await ctx.play(w.reveal(key));
    // the region numbers sit at free spots: not on a circle's outline, not under a tag
    const spot = { a: [-0.28 * R, 0.1 * R], b: [0.22 * R, -0.7 * R], out: [-1.15 * R, -0.9 * R] };
    const nums = [['1', 'a'], ['2', 'b'], ['3', 'out']].map(([n, r]) => Text(n, Object.assign({ size: ctx.narrow ? 16 : 20, color: K.muted, z: 31 },
      ctx.narrow ? { at: spot[r] } : { at: eu.anchor(r), dy: -22 })));
    await ctx.play(LaggedStart(nums.map((m) => Write(m)), { lagRatio: 0.3 }));
  });

  // 8 ------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: many if-then statements hide. “All leap years have 366 days” means: if a year is a leap year, then it has 366 days.',
    teach: 'Three sentences with no “if”.',
    ask: 'Rewrite “Koala bears eat nothing but eucalyptus leaves” as an if-then.',
    answer: 'If an animal is a koala bear, then it eats only eucalyptus leaves.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w), size = sizeOf(ctx);
    const width = fit(ctx, { a: 'x', b: 'x' }, size, size).width;
    const lines = ['All leap years have 366 days.', 'No ghost has a shadow.', 'Koala bears eat nothing but eucalyptus leaves.'];
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width }).h);
    const spec = { a: 'a year is a leap year', b: 'it has 366 days', colors: { a: K.hyp, b: K.con }, form: 'if-then' };
    const hI = LG.ifThen(ctx.scene, spec, { at: [0, 0], size, width }).bounds().h;
    const gap = 30 * ui, rows = [Math.max(hs[0], hI), hs[1], hs[2]];
    const total = rows[0] + rows[1] + rows[2] + 2 * gap;
    const free = ctx.size.h - ins.bottom - ins.top;
    const y0 = ins.top + Math.max(8, (free - total) / 2);
    const ys = [y0, y0 + rows[0] + gap, y0 + rows[0] + rows[1] + 2 * gap];
    S.sents = lines.map((s, i) => Text(s, { space: 'hud', at: [cx, ys[i]], valign: 'top', width, size, z: 30 }));
    await ctx.play(LaggedStart(S.sents.map((m) => Write(m)), { lagRatio: 0.6 }));
    await ctx.wait(0.5);
    const it = LG.ifThen(ctx.scene, spec, { at: [cx, ys[0]], size, width });
    await ctx.play(FadeOut(S.sents[0], { runTime: 0.5 }));
    await ctx.play(it.show());
    S.leap = it;
  });

  // 9 ------------------------------------------------------------------
  beat('ghost', {
    learn: '“No ghost has a shadow.” Which if-then means the same thing? Tap one.',
    teach: 'Tap the matching if-then.',
    ask: 'Which if-then means the same as “No ghost has a shadow”?',
    answer: '“If a creature is a ghost, it has no shadow.” The other turns the statement around and says something different.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, cx = midX(ins, ctx.size.w);
    const line = S.sents[1];
    await wipe(ctx, 0.6, [line]);
    await ctx.play(Transform(line, { at: [cx, ins.top + 14] }, { runTime: 1.0 }));
    const w = W.options(sc, [
      { id: 'g1', text: 'If a creature is a ghost, it has no shadow.' },
      { id: 'g2', text: 'If a creature has no shadow, it is a ghost.' },
    ], { size: ctx.narrow ? 15 : 17 });
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'g2' });
    ctx.say('If it’s a ghost, it has no shadow. The other one claims every shadowless thing is a ghost, which the sentence never said.', 'Ghosts inside “no shadow”.');
    await ctx.play(w.reveal('g1'));
    const eu = euler(ctx, [{ id: 'b', label: 'no shadow', color: K.con }, { id: 'a', label: 'ghosts', color: K.hyp }]);
    S.eu = eu;
    const topIns = Math.ceil(14 + sizeOf(ctx) * ctx.uiScale * 1.6 + 8);
    await ctx.play(frameOf(ctx, plainRegion(ctx), { top: topIns, bottom: w.inset().bottom + 28 * ctx.uiScale }));
    await ctx.play(eu.show());
  });

  // 10 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. “It is cold outside if it is snowing.” Tap the hypothesis.',
    teach: 'Your turn: tap the hypothesis.',
    ask: 'What is the hypothesis of “It is cold outside if it is snowing”?',
    answer: '“It is snowing.” The word “if” marks the hypothesis even when it comes second.',
  }, async (ctx) => {
    ctx.say();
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
    await ctx.ask(w, { default: 'b' });
    const right = w.draft === 'a';
    ctx.say(right
      ? 'Right: “if” marks the hypothesis, wherever it sits. Rearranged: if it is snowing, then it is cold outside.'
      : 'It comes first, so it’s tempting. But “if” marks the hypothesis wherever it sits: snowing. Cold is the conclusion.',
    'If it is snowing, then it is cold.');
    await revealPart(ctx, w, 'a', { above: true });
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.play(it.toForm('if-then'));
  });

  // 11 -----------------------------------------------------------------
  beat('texas', {
    learn: 'Here’s a true statement and its diagram. Which of these three does the diagram also show? Sort them.',
    teach: 'Sort: shown by the diagram, or not.',
    ask: 'Which of the three statements does the diagram show?',
    answer: 'The second and third. The first claims everyone who pays no state income tax lives in Texas; the ring holds people elsewhere who pay none.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const sc = ctx.scene;
    const it = sentence(ctx, { a: 'you live in Texas', b: 'you do not have to pay any state income tax', colors: { a: K.hyp, b: K.con }, form: 'plain', text: 'If {a}, {b}.' }, { size: ctx.narrow ? 15 : 19, min: ctx.narrow ? 14 : 16 });
    S.it = it;
    const eu = euler(ctx, [{ id: 'b', label: 'pays no state income tax', color: K.con }, { id: 'a', label: 'Texas', color: K.hyp }]);
    S.eu = eu;
    const cards = [
      { id: 'x1', text: 'If you pay no state income tax, you live in Texas.', tag: 'no tax, so Texas' },
      { id: 'x2', text: 'If you have to pay state income tax, you don’t live in Texas.', tag: 'tax, so not Texas' },
      { id: 'x3', text: 'You pay no state income tax if you live in Texas.', tag: 'Texas, so no tax' },
    ];
    const w = W.sorter(sc, cards, [{ id: 'shows', text: 'the diagram shows it' }, { id: 'not', text: 'it doesn’t' }], { size: ctx.narrow ? 14 : 15, counter: true });
    ctx.frameNow(ctx.narrow ? REG.euNarrowWide : plainRegion(ctx), { pad: 10, insets: { top: below(it, 6), bottom: w.inset().bottom } });
    await ctx.play(it.show());
    await ctx.play(eu.show());
    await ctx.play(w.show());
    const key = { x1: 'not', x2: 'shows', x3: 'shows' };
    await ctx.ask(w, { default: { x1: 'shows', x2: 'not', x3: 'shows' } });
    const score = w.score(key);
    ctx.say(score.right === 3
      ? 'Shown: the original reworded, and “pay the tax, so not Texas”. Not shown: someone outside Texas can skip the tax too.'
      : 'Blue shows the right bin. Shown: the original reworded, and “pay the tax, so not Texas”. Not shown: others can skip the tax too.',
    'Two shown, one not.');
    await ctx.play(w.reveal(key));
    // two people the diagram has room for: one in the gold ring (elsewhere, pays none), one outside both circles (pays the tax)
    const person = (p, label, leadTo) => {
      const dot = new Dot(p, { r: 6, z: 50 });
      const t = Text(label, { at: leadTo || p, dx: leadTo ? 8 : 10, align: 'left', size: ctx.narrow ? 14 : 16, z: 51 });
      return leadTo ? [Line(p, leadTo, { stroke: K.muted, width: 1.4, z: 49 }), dot, t] : [dot, t];
    };
    const inRing = person([0.62 * R, 0.05 * R], ctx.narrow ? 'elsewhere' : 'lives elsewhere, pays none', [1.1 * R, 0.05 * R]);
    const outside = person([1.1 * R, -0.8 * R], ctx.narrow ? 'pays tax' : 'pays the tax');
    ctx.scene.add(...inRing, ...outside);
    await ctx.play(LaggedStart([FadeIn(inRing, { runTime: 0.7 }), FadeIn(outside, { runTime: 0.7 })], { lagRatio: 0.5 }));
  });

  // 12 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back at the counter. Out of cars means inside “a rival’s car”. Day 2 is out of cars with no car: no spot fits. The rest break nothing.',
    teach: 'The four days, placed.',
    ask: 'Why does day 4 not break the promise?',
    answer: 'The promise only speaks about days they are out of cars. Day 4 had cars, so the promise makes no claim about it.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const sc = ctx.scene;
    const it = sentence(ctx, Object.assign({ form: 'if-then' }, RENTAL), { size: ctx.narrow ? 15 : 19 });
    S.it = it;
    await ctx.play(it.show());
    const eu = euler(ctx, [{ id: 'b', label: 'days you get a rival’s car', color: K.con }, { id: 'a', label: 'days out of cars', color: K.hyp }]);
    ctx.frameNow(REG.eu, { pad: 12, insets: { top: below(it, 8) } });
    await ctx.play(eu.show());
    // four days arrive from the right edge and look for their place
    const lab = (n) => (ctx.narrow ? String(n) : `day ${n}`);
    const x0 = 4.9;
    const mk = (n, from) => {
      const dot = new Dot(from, { r: 6, z: 50 });
      const t = Text(lab(n), { at: () => dot.p, dx: 10, dy: -9, align: 'left', size: ctx.narrow ? 14 : 16, z: 51 });
      return { dot, t, from, n };
    };
    const D = [mk(1, [x0, 0.9]), mk(2, [5.0, 3.5]), mk(3, [x0, -1.2]), mk(4, [x0, -3.0])];
    sc.add(...D.flatMap((d) => [d.dot, d.t]));
    await ctx.play(LaggedStart(D.flatMap((d) => [FadeIn(d.dot, { runTime: 0.5 }), FadeIn(d.t, { runTime: 0.5 })]), { lagRatio: 0.1 }));
    const to = { 1: eu.anchor('a'), 4: [0.45 * R, -0.55 * R], 3: [R * 1.15, -R * 0.85 - 0.2] };
    await ctx.play(LaggedStart([1, 4, 3].map((n) => { const d = D[n - 1]; return MoveAlong(d.dot, [d.from, to[n]], { runTime: 2.0 }); }), { lagRatio: 0.35 }));
    // day 2 heads for the small circle and is stopped at the edge of the big one
    const d2 = D[1], c = [-0.28 * R, -0.18 * R];
    let stop = d2.from;
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, p = [lerp(d2.from[0], c[0], t), lerp(d2.from[1], c[1], t)];
      if (Math.hypot(p[0], p[1]) >= R + 0.32) stop = p; else break;
    }
    // its path is drawn as a grey dashed line, and the spot it was heading for flashes as an empty ring that it never reaches
    const trail = Poly([d2.from, stop], { stroke: K.muted, width: 1.6, dash: '4 6', z: 49 });
    const hope = new Dot(c, { r: 6, style: { fill: 'none', stroke: K.muted, width: 1.5, dash: '3 3' }, z: 48 });
    sc.add(hope);
    await ctx.play(AnimGroup([MoveAlong(d2.dot, [d2.from, stop], { runTime: 1.2 }), Create(trail, { runTime: 1.2 }), FadeIn(hope, { runTime: 1.0 })]));
    await ctx.play(Indicate(d2.dot, { scale: 1.8, runTime: 0.7 }), FadeOut(hope, { runTime: 0.9 }));
    const verdict = txt(ctx, ctx.narrow ? 'day 2 breaks the promise' : 'day 2 has no place: it breaks the promise', [0, -R * 1.2 - 0.4], { color: K.muted, size: ctx.narrow ? 15 : 17 });
    await ctx.play(Write(verdict));
  });

  // 13 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: swap the two halves of an if-then. Is it still the same statement? A tea party in Wonderland has opinions.',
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
