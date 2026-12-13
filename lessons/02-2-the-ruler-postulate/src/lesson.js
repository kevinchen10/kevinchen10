// "The Ruler Postulate": the opening quote, then 36 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (mouth) resets it, so replaying
// the beats up to any step always rebuilds the same picture.
// Written for a first-time reader: every object is on screen before a caption names it or asks about it, each new word
// (coordinate, negative, absolute value, AB, postulate) gets its own beat, and the Ruler Postulate comes one part per beat.
// Colors: coordinates teal, distances gold, the ruler's own numbers gray, points and people white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a coordinate drawn teal or a distance drawn gold is that
// color in the words while its picture is up, never more than three tinted names in one caption.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, TransformMatchingTex } = E;
  const R = root.RUL;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', dist: '#f0ac5f' };
  const fmt = NL.fmt;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);   // a coordinate
  const di = (s) => tc(K.dist, s);    // a distance
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  // a label hung under a world point, `dy` px below it
  const under = (tex, x, dy, o = {}) => new Label(tex, Object.assign({ at: [x, 0], dy, size: 20, z: 30 }, o));
  const tex = (n) => String(n).replace('-', '−');
  // the world x where a row of math `widest` (KaTeX, `size` px before scaling) must start so that it is centered on `cx`;
  // a row that is rewritten in place keeps this left edge, so the part that does not change stays still
  const leftOf = (ctx, widest, cx, size) => cx - W.measure(widest, { tex: true, size: size * ctx.uiScale }).w / 2 / ctx.scene.cam.s;
  const rowL = (t, x, dy, size) => new Label(t, { at: [x, 0], dy, size, align: 'left', z: 30 });

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    lips: [['6', K.coord, 'text'], ['9', K.coord, 'text']],
    three: [['3', K.dist, 'text']],
    word: [['coordinate', K.coord, 'text']],
    now: [['4', K.coord], ['7', K.coord]],
    sb: [['13', K.coord], ['8', K.coord]],
    five: [['5', K.dist, 'text']],
    AB: [['AB', K.dist, 'tex']],
    ab: [['a', K.coord, 'tex'], ['b', K.coord, 'tex']],
    mantis: [['MA', K.dist, 'tex'], ['AT', K.dist, 'tex']],
    MA: [['MA', K.dist, 'tex']],
    sums: [['13', K.dist], ['14', K.dist]],
    absv: [['-5', K.coord, 'tex'], ['5', K.dist, 'tex']],
    dec: [['0.7', K.coord], ['0.07', K.coord]],
    gap: [['0.63', K.dist]],
    thirty: [['30', K.dist]],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = [];
    S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out the temporary mobs, the answer boxes of the last guess and anything else passed in
  async function clearDyn(ctx, runTime = 0.6, extra = []) {
    const list = [...S.dyn.splice(0).filter((m) => m.scene), ...extra.filter((m) => m && m.scene)];
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (list.length || boxes) await ctx.play(AnimGroup([list.length ? FadeOut(list, { runTime }) : null, boxes].filter(Boolean)));
  }
  // only the answer boxes of the last guess
  async function hideBoxes(ctx) {
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (boxes) await ctx.play(boxes);
  }
  // the numbers a ruler or number line prints, found by value
  const numLabels = (nl, cs) => cs.map((c) => nl.mobs.find((m) => m instanceof Label && m.content === fmt(c))).filter(Boolean);
  const tint = (nl, cs, color, runTime = 0.6) => Transform(numLabels(nl, cs), { color }, { runTime });

  // The camera region for a picture that has `top`/`bot` world units above/below the line and `topPx`/`botPx` screen pixels of
  // labels around it, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, a text block).
  function fit(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = o.pad ?? (ctx.narrow ? 12 : 24), ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad;
    const bh = ctx.size.h - i.top - i.bottom - (ex.top || 0) - (ex.bottom || 0) - 2 * pad;
    let tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    const wh = (o.top || 0) + (o.bot || 0);
    // a short window (a phone held sideways with its browser bar showing) can't spare all the room asked for above and below the
    // figure: give it at most 60% of the height, shared in the same proportion
    if (tp + bp > 0.6 * bh) { const k = (0.6 * bh) / (tp + bp); tp *= k; bp *= k; }
    let s = bw / (o.x1 - o.x0);
    if (wh > 0) s = Math.min(s, (bh - tp - bp) / wh);
    else s = Math.min(s, (bh - tp - bp) / 0.01);
    return [o.x0, -((o.bot || 0) + bp / s), o.x1, (o.top || 0) + tp / s];
  }
  const HOOK = { x0: -0.9, x1: 12.9, top: 5.6, bot: 0.9, topPx: 0, botPx: 100 };
  // the hook scene is cropped a little on a phone so the dog is as large as it can be. Once the ruler slides (`slid`), a phone
  // frames only the dog and the ruler (the girl drops out on the left; the ruler's 0, always off that frame, is hidden), with
  // room on the right for the ruler to slide (at most 3 inches there), so the points, their numbers and the band to drag are
  // larger and the 12 stays inside the nav arrows. `girl` keeps her in the slid frame (the closing beat, where she writes).
  const SLIDE_MAX_NARROW = 3;
  const hookSpec = (ctx, ins, slid, girl) => Object.assign({}, HOOK,
    ctx.narrow ? { x0: slid && !girl ? 2.6 : -0.3, x1: slid ? (girl ? 14.5 : 12.5 + SLIDE_MAX_NARROW) : 12.5, bot: hookBand(ctx) } : {}, { ins });
  // set or animate the camera for a spec (the spec's own extra insets go to the camera too, so the picture centers in the free part)
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: o.pad ?? (ctx.narrow ? 12 : 24) }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fit(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fit(ctx, o), camOpts(ctx, o, extra));
  // the free rows at the bottom-left of the stage, for counters and the stack of sums
  const rowY = (ctx, k) => ctx.size.h - ctx.insets.bottom - (14 + 27 * k) * ctx.uiScale;
  const rowX = (ctx) => ctx.insets.left + 8;

  // a phone shows the hook ruler small, so its band is drawn thicker (a finger can grab it) and it labels every third inch
  const hookBand = (ctx) => (ctx.narrow ? 1.8 : 0.9);
  const ruler12 = (ctx, id = 'ruler') => NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: [0, 12], ticks: ctx.narrow ? { every: 1, label: 3, minor: 0 } : { every: 1, label: 1, minor: 0.5 }, band: hookBand(ctx), id });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ markWrong: true, size: ctx.narrow ? 15 : 17 }, o));

  // the gaps between points flash one after another, in gold
  const flashBars = async (ctx, nl, cs, step = 1) => {
    const bars = [];
    for (const c of cs) {
      const b = nl.bar(c, c + step, { color: K.dist, width: 7 });
      bars.push(b);
      await ctx.play(Create(b, { runTime: 0.3 }));
    }
    await ctx.wait(0.15);
    await ctx.play(FadeOut(bars, { runTime: 0.6 }));
  };

  // ================================================================ the hook: a dog's mouth
  beat('mouth', {
    learn: 'After a Peanuts strip: a girl’s homework is to measure something. She holds a ruler under her dog’s open mouth; long marks are 1 inch apart.',
    teach: 'A girl, her dog and a ruler.',
    ask: 'What could she measure about the dog’s mouth?',
    answer: 'How wide it is: how far one lip is from the other.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    camNow(ctx, hookSpec(ctx));
    S.nl = ruler12(ctx);
    S.girl = R.girl(); S.dog = R.dog();
    S.art = [...S.girl, ...S.dog];
    await ctx.play(LaggedStart(S.girl.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.1 }));
    await ctx.play(LaggedStart(S.dog.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.08 }));
    await ctx.play(S.nl.show());
  });

  beat('lips', {
    learn: 'One lip sits at the 6, the other at the 9. Call these two points $A$ and $B$: points are named with capital letters.',
    teach: 'The lips: points A and B, at 6 and 9.',
    ask: 'Where on the ruler are the two lips?',
    answer: 'One at the 6 and one at the 9. We call these points A and B.',
  }, async (ctx) => {
    tints(ctx, TT.lips);
    ctx.say();
    S.lips = [6, 9].map((c) => new Dot([c, 0], { r: 6, style: { fill: K.text, stroke: 'none' }, z: 40 }));
    await ctx.play(LaggedStart(S.lips.map((d) => FadeIn(d, { runTime: 0.5 })), { lagRatio: 0.4 }));
    S.nums = numLabels(S.nl, [6, 9]);
    await ctx.play(AnimGroup([Transform(S.nums, { color: K.coord }, { runTime: 0.6 }), Indicate(S.nums, { scale: 1.6, runTime: 1 })]));
    await ctx.wait(0.3);
    // the dog fades to a thin outline; the lips become the points A and B, their numbers written above them in teal
    S.A = S.nl.point('A', { x: 6 }, { coord: true });
    S.B = S.nl.point('B', { x: 9 }, { coord: true });
    await ctx.play(AnimGroup([
      Transform(S.art, { opacity: 0.2 }, { runTime: 0.9 }),
      Transform(S.nums, { color: K.muted }, { runTime: 0.6 }),
      FadeOut(S.lips, { runTime: 0.5 }),
      S.A.show(), S.B.show(),
    ]));
    await ctx.play(Indicate([S.A.mobs[1], S.B.mobs[1]], { scale: 1.5, runTime: 0.8 }));
  });

  beat('point-numbers', {
    learn: 'The 6 and the 9 now show twice: gray on the ruler, and teal above each point, copying the ruler number it sits on.',
    teach: 'Gray on the ruler; teal copies over A and B.',
    ask: 'Why do the 6 and the 9 show twice?',
    answer: 'The gray numbers belong to the ruler. The teal number above a point is the ruler number that the point sits on.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(Indicate(S.nums, { scale: 1.6, runTime: 1 }));
    await ctx.play(Indicate([S.A.mobs[1], S.B.mobs[1]], { scale: 1.6, runTime: 1 }));
  });

  beat('how-wide', {
    learn: 'How wide is the mouth, from $A$ to $B$? Tap 3, 9 or 15 inches below. Your pick turns yellow; the right answer gets a blue frame.',
    teach: 'Tap 3, 9 or 15 inches below.',
    ask: 'How wide is the mouth?',
    answer: '3 inches: 9 − 6 = 3.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'three', text: '3 inches' }, { id: 'nine', text: '9 inches' }, { id: 'fifteen', text: '15 inches' }]));
    await ctx.play(cam(ctx, hookSpec(ctx, w.inset()), { runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'three' });
    tints(ctx, TT.lips, TT.three); // only now, so the question never hints at the answer
    ctx.say(g === 'three'
      ? 'Yes, 3 inches. From 6 to 9 there are three one-inch gaps, the spaces between long marks. The 9 only says where one lip is.'
      : 'Not quite: 3 inches, the three one-inch gaps from 6 to 9. The 9 only says where one lip sits; 15 comes from adding 6 and 9.', 'From 6 to 9.');
    await ctx.play(w.reveal('three'));
    S.brace = S.nl.brace(S.A, S.B, { side: 'below', label: (a, b) => `${co(fmt(b))}-${co(fmt(a))}=${di(fmt(b - a))}` });
    await ctx.play(S.brace.show());
    await flashBars(ctx, S.nl, [6, 7, 8]);
  });

  // ---------------------------------------------------------------- slide the ruler
  beat('slide', {
    learn: 'The ruler could sit anywhere. Drag the outlined ruler strip left or right and watch the teal numbers over $A$ and $B$. Try three places.',
    teach: 'Drag the outlined ruler 3 times.',
    ask: 'What changes when the ruler moves, and what doesn’t?',
    answer: 'The two numbers change (6 and 9, then 4 and 7, and so on); their difference, the width, stays 3.',
  }, async (ctx) => {
    const st = ctx.store;
    st.places = st.places || [];
    tints(ctx);
    // a phone lets the ruler slide right only (its frame has room on that side), so it is told which way to drag
    if (ctx.narrow) ctx.say('The ruler could sit anywhere. Drag the outlined ruler strip to the right and watch the teal numbers over $A$ and $B$. Try three places.', 'Drag the outlined ruler right, 3 times.');
    else ctx.say();
    const gone = S.opts ? S.opts.hide() : null;
    S.opts = null;
    const zero = ctx.narrow ? Transform(numLabels(S.nl, [0]), { opacity: 0 }, { runTime: 0.6 }) : null; // off a phone's slid frame
    await ctx.play(AnimGroup([gone, zero, cam(ctx, hookSpec(ctx, undefined, true), { runTime: 1 })].filter(Boolean)));
    if (st.at !== undefined) S.nl.set({ at: st.at });
    const count = dyn(T(`${st.places.length} of 3 places tried`, [rowX(ctx), rowY(ctx, 0)], { align: 'left' }));
    const [x0, x1] = [-0.3, 12.3];
    const pulse = Poly([[x0, 0], [x1, 0], [x1, -hookBand(ctx)], [x0, -hookBand(ctx)]], { closed: true, stroke: K.text, width: 3, z: 12 });
    const first = !st.places.length;
    await ctx.play(FadeIn(count, { runTime: first ? 0.6 : 0.1 }), first ? FadeIn(pulse, { runTime: 0.4 }) : null);
    if (first) await ctx.play(FadeOut(pulse, { runTime: 0.6 }));
    const tell = (at) => {
      const n = st.places.length, left = 3 - n;
      count.setContent(`${Math.min(n, 3)} of 3 places tried`);
      try {
        if (n >= 3) ctx.say('Three places, and the width never changed. Click or tap the > arrow on the right to continue.', 'Three places. Continue.');
        else ctx.say(`Now ${tex(6 - at)} and ${tex(9 - at)}: still 3 apart. ${left} more to go.`, `Drag the ruler strip ${left} more ${left === 1 ? 'time' : 'times'}.`);
      } catch (e) { /* the beat changed */ }
    };
    const place = (at) => {
      st.at = at;
      if (at === 0 || st.places.includes(at)) {
        try { ctx.say(at === 0 ? 'Back at the start. Try a new spot.' : 'You have been there. Try a new spot.', 'Try a new spot.'); } catch (e) { /* ignore */ }
        return;
      }
      st.places.push(at);
      tell(at);
      ctx.poke();
    };
    const r = S.nl.ruler({ snap: 1, bounds: ctx.narrow ? [0, SLIDE_MAX_NARROW] : [-3, 6], label: 'Ruler: drag it sideways', onRelease: (s) => place(s.at) });
    // the ruler's own drag does not ask for a redraw, so every move asks for one here
    r.on(() => { ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { r.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const at of [2, 1, 3]) { S.nl.set({ at }); place(at); } },
    });
    r.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('coordinate', {
    learn: 'The number at a point is its *coordinate*. $A$ and $B$ started at 6 and 9; the ruler slides once more, and now they are 4 and 7.',
    teach: 'Those numbers are coordinates.',
    ask: 'What is the coordinate of B now?',
    answer: '7. It started at 9, before the ruler moved: once the ruler is placed, a point has one coordinate, but a new placement gives new numbers.',
  }, async (ctx) => {
    tints(ctx, TT.word, TT.now);
    ctx.say();
    await clearDyn(ctx, 0.5);
    // the ruler always visibly slides: if the last drag already left A at 4, it steps one inch away and back
    const at = S.nl.state().at;
    if (Math.abs(at - 2) < 1e-6) {
      await ctx.play(S.nl.slide(-1, { runTime: 0.8 }));
      await ctx.play(S.nl.slide(1, { runTime: 0.8 }));
    } else await ctx.play(S.nl.slide(2 - at, { runTime: 1.4 }));
    const fs = ctx.narrow ? 14 : 15, dy = -66 * ctx.uiScale;
    const words = ctx.narrow
      ? [Text('coordinates', { at: [7.5, 0], dy, size: fs, color: K.coord, z: 30 })]
      : [6, 9].map((x) => Text('coordinate', { at: [x, 0], dy, size: fs, color: K.coord, z: 30 }));
    dyn(words);
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate([S.A.mobs[2], S.B.mobs[2]], { scale: 1.5, runTime: 0.8 }));
  });

  beat('difference', {
    learn: 'The width stayed 3. A width is a distance, like the paths the spotter and surfer added up; here it is the larger coordinate minus the smaller.',
    teach: 'Distance: larger minus smaller.',
    ask: 'A and B have coordinates 4 and 7. What is the distance between them?',
    answer: '7 − 4 = 3: the smaller coordinate subtracted from the larger.',
  }, async (ctx) => {
    tints(ctx, TT.three);
    ctx.say();
    const size = ctx.narrow ? 18 : 20;
    const [s1, s2] = [`${co(9)}-${co(6)}=${di(3)}`, `${co(7)}-${co(4)}=${di(3)}`].map((t, k) => dyn(M(t, [rowX(ctx), rowY(ctx, 1 - k)], { align: 'left', size })));
    await ctx.play(Write(s1, { runTime: 0.9 }));
    await ctx.wait(0.3);
    // the second sum is built from the first: the minus, the equals sign and the gold 3 come down unchanged, only the coordinates are new
    await ctx.play(TransformMatchingTex(M('', [rowX(ctx), rowY(ctx, 1)], { align: 'left', size }), s2, { extra: [s1], runTime: 1.2 }));
    await ctx.play(Indicate([s1, s2], { scale: 1.08, runTime: 0.8 }));
  });

  beat('why-subtract', {
    learn: 'Both numbers count from the ruler’s 0, so subtracting leaves just the stretch between. Sliding shifts both equally, so it stays 3.',
    teach: 'Why the difference stays 3.',
    ask: 'Why does sliding the ruler not change the difference?',
    answer: 'Sliding adds the same amount to both coordinates, so it cancels when we subtract: 9 − 6 and 7 − 4 both leave 3.',
  }, async (ctx) => {
    tints(ctx, TT.three);
    ctx.say();
    await ctx.play(Indicate(S.dyn.filter((m) => m.scene), { scale: 1.08, runTime: 1 }));
  });

  // ================================================================ a ruler numbered backwards
  const LET = ['S', 'T', 'I', 'N', 'K', 'B', 'U', 'G'];
  // a phone frames the STINKBUG line tightly (shorter line ends, little padding) so its points sit about 30 px apart, with larger numbers
  const SB = (ctx, o) => Object.assign({ topPx: 150, botPx: 150 }, o, ctx.narrow ? { x0: -0.8, x1: 7.8, pad: 4 } : { x0: -1.7, x1: 8.7 });
  const lineNum = (ctx) => (ctx.narrow ? { size: 15 } : {});
  // the STINKBUG line: numbered from 13 at the left down to 6, with a point named by each letter
  function stinkbug(ctx) {
    // a backwards numbering turns the line's own arrowheads inward, so this line gets its own two, pointing outward
    const e = ctx.narrow ? 0.5 : 0;
    S.nl = NL.line(ctx.scene, Object.assign({ at: 13, unit: 1, dir: -1, span: [5.5 + e, 13.5 - e], ticks: { every: 1, label: 1 }, arrows: false, id: 'stinkbug' }, lineNum(ctx)));
    S.heads = [W.chevron(() => [-1.1 + e, 0], [-1, 0], { stroke: K.text, width: 2, z: 10 }), W.chevron(() => [8.1 - e, 0], [1, 0], { stroke: K.text, width: 2, z: 10 })];
    S.pts = LET.map((l, k) => S.nl.point(l, { c: 13 - k }, { name: l }));
  }

  beat('stinkbug', {
    learn: 'A *line*: its arrowheads mean it goes on forever both ways. Eight new points spell STINKBUG; this $B$ is not the dog’s lip.',
    teach: 'A new line with eight points.',
    ask: 'What do the arrowheads on the line mean?',
    answer: 'The line goes on forever in both directions. The letters are only names for points, reused in each new picture: this B is not the dog’s lip.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    camNow(ctx, SB(ctx));
    stinkbug(ctx);
    await ctx.play(AnimGroup([S.nl.show(), FadeIn(S.heads, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(S.pts.map((p) => p.show()), { lagRatio: 0.12 }));
  });

  beat('stinkbug-numbers', {
    learn: 'This line is numbered like a ruler, but backwards: 13 at the left, counting down to 6. These numbers are the points’ coordinates.',
    teach: 'The numbers count down from 13 to 6.',
    ask: 'Which way do the numbers grow on this line?',
    answer: 'To the left: 13 is at the left end and the numbers count down to 6 at the right.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the numbers light up one by one from the left: 13, 12, ... 6
    const nums = numLabels(S.nl, [13, 12, 11, 10, 9, 8, 7, 6]);
    await ctx.play(LaggedStart(nums.map((m) => Indicate(m, { scale: 1.5, runTime: 0.5 })), { lagRatio: 0.35 }));
  });

  beat('negative', {
    learn: '$S$ sits at 13 and $B$ at 8. Going from $S$ to $B$, end minus start gives 8 − 13 = −5. A number below zero is *negative*.',
    teach: 'S is at 13, B at 8: ${8 - 13}$ is negative.',
    ask: 'What is 8 − 13?',
    answer: '−5, five below zero: a negative number.',
  }, async (ctx) => {
    tints(ctx, TT.sb);
    ctx.say();
    const sz = ctx.narrow ? 18 : 20, d1 = 66 * ctx.uiScale;
    await ctx.play(AnimGroup([tint(S.nl, [13, 8], K.coord), Indicate([S.pts[0].mobs[0], S.pts[5].mobs[0]], { scale: 1.8, runTime: 1 })]));
    S.eq1 = dyn(under(`${co(8)}-${co(13)}=-5`, 2.5, d1, { size: sz }));
    await ctx.play(Write(S.eq1, { runTime: 1 }));
  });

  beat('backwards', {
    learn: 'How far is it from $S$ to $B$? Tap −5, 5 or 21 below. Your pick turns yellow; the right answer, blue.',
    teach: 'Tap −5, 5 or 21: the distance from S to B.',
    ask: 'How far is S from B?',
    answer: '5: subtract the smaller coordinate from the larger, 13 − 8 = 5.',
  }, async (ctx) => {
    tints(ctx, TT.sb);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'm5', text: '−5' }, { id: 'p5', text: '5' }, { id: 'p21', text: '21' }]));
    const glow = [S.pts[0].mobs[0], S.pts[5].mobs[0]];
    await ctx.play(AnimGroup([cam(ctx, SB(ctx, { ins: w.inset() }), { runTime: 0.8 }), Indicate(glow, { scale: 1.8, runTime: 1 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p5' });
    ctx.say(g === 'p5'
      ? 'Yes, 5. Doing 8 − 13 gives −5, but a distance counts gaps, so it can’t be negative. Count the gaps from S to B: five.'
      : g === 'm5'
        ? 'Not quite. 8 − 13 is −5, but a distance counts gaps, so it can’t be negative. Take the bigger minus the smaller: 13 − 8 = 5.'
        : 'Not quite. 21 adds the coordinates, but a distance is how far apart they are. Count the gaps from S to B: five, and 13 − 8 = 5.', 'From S to B.');
    await ctx.play(w.reveal('p5'));
    S.brace = dyn(S.nl.brace(S.pts[0], S.pts[5], { side: 'above', gap: 58, label: '5' }));
    await ctx.play(S.brace.show());
    await flashBars(ctx, S.nl, [8, 9, 10, 11, 12]);
    const sz = ctx.narrow ? 18 : 20, d2 = 100 * ctx.uiScale;
    S.eq2 = dyn(under(`${co(13)}-${co(8)}=${di(5)}`, 2.5, d2, { size: sz }));
    S.eq1.setContent('\\cancel{8-13=-5}');
    await ctx.play(Transform(S.eq1, { color: K.muted }, { runTime: 0.6 }));
    await ctx.play(Write(S.eq2, { runTime: 1 }));
  });

  // ---------------------------------------------------------------- absolute value
  beat('one-step', {
    learn: 'Bigger minus smaller works, but only after we check which number is bigger. Is there one step that turns −5 into 5 and leaves 5 alone?',
    teach: 'Pause: one step that turns −5 into 5?',
    ask: 'What could turn −5 into 5, but leave 5 as it is?',
    answer: 'Asking how far each number is from 0: −5 and 5 are both 5 from 0. That step has a name, next.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await hideBoxes(ctx);
    await ctx.play(Indicate(S.eq1, { scale: 1.2, runTime: 0.9 }));
    await ctx.play(Indicate(S.eq2, { scale: 1.2, runTime: 0.9 }));
    await ctx.wait(0.6);
  });

  beat('abs-value', {
    learn: 'A line through 0: numbers left of 0 are negative. The *absolute value* of a number is its distance from 0, written with bars: ${|{-5}| = 5}$.',
    teach: 'Absolute value: the distance from 0.',
    ask: 'What are |5| and |−5|?',
    answer: 'Both are 5: 5 and −5 are each 5 gaps from 0. An absolute value is never negative, because it is a distance.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.absv); // −5 teal like the point's number, 5 gold like the brace's distance
    ctx.say();
    // on a phone the two brace labels would sit side by side and read as one expression, so the 0 to 5 brace hangs below the line
    camNow(ctx, { x0: -7.4, x1: 7.4, topPx: 130, botPx: ctx.narrow ? 120 : 60 });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [-6, 6], ticks: ctx.narrow ? { every: 1, label: [-5, 0, 5] } : { every: 1, label: 1 }, id: 'abs' });
    await ctx.play(S.nl.show());
    const pm = S.nl.point('m', { c: -5 }, { name: '' }), pp = S.nl.point('p', { c: 5 }, { name: '' });
    await ctx.play(AnimGroup([pm.show(), pp.show(), tint(S.nl, [-5, 5], K.coord), Indicate(numLabels(S.nl, [0]), { scale: 1.6, runTime: 0.9 })]));
    const bm = S.nl.brace(-5, 0, { side: 'above', gap: 40, label: `\\left|${co('-5')}\\right|=${di(5)}` });
    await ctx.play(bm.show());
    await flashBars(ctx, S.nl, [-5, -4, -3, -2, -1]);
    const bp = S.nl.brace(0, 5, { side: ctx.narrow ? 'below' : 'above', gap: 40, label: `\\left|${co(5)}\\right|=${di(5)}` });
    await ctx.play(bp.show());
  });

  beat('absolute', {
    learn: 'Back to $S$ and $B$: no need to pick the bigger number. Subtract in either order; the bars drop any minus sign, so both give 5.',
    teach: 'Either order, then the bars.',
    ask: 'What is |4 − 7|?',
    answer: '|−3| = 3, the same as |7 − 4|.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.five);
    ctx.say();
    camNow(ctx, SB(ctx, { topPx: 100, botPx: 200 }));
    stinkbug(ctx);
    await ctx.play(AnimGroup([S.nl.show({ runTime: 0.6 }), FadeIn(S.heads, { runTime: 0.6 }), ...S.pts.map((p) => p.show())]));
    await ctx.play(tint(S.nl, [13, 8], K.coord));
    const sz = ctx.narrow ? 18 : 20, ui = ctx.uiScale;
    const bars = [
      `\\left|${co(8)}-${co(13)}\\right|=\\left|-5\\right|=${di(5)}`,
      `\\left|${co(13)}-${co(8)}\\right|=\\left|5\\right|=${di(5)}`,
    ];
    // both rows start at one left edge, so in the rewrite 8 − 13 stays put while the bars close around it
    const x0 = leftOf(ctx, bars[0], 2.5, sz);
    const plain = dyn(rowL(`${co(8)}-${co(13)}=-5`, x0, 66 * ui, sz));
    await ctx.play(Write(plain, { runTime: 0.8 }));
    await ctx.wait(0.4);
    const [r1, r2] = bars.map((t, k) => dyn(rowL(t, x0, (66 + 34 * k) * ui, sz)));
    await ctx.play(TransformMatchingTex(plain, r1, { runTime: 1.3 }));
    await ctx.wait(0.3);
    await ctx.play(Write(r2, { runTime: 0.9 }));
    await ctx.play(Indicate([r1, r2], { scale: 1.1, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- the names AB, a and b, and the rule
  beat('names', {
    learn: 'Written alone, $AB$ means the distance from $A$ to $B$; segment $\\textcolor{#ffffff}{AB}$ was the piece of line. Small $a$ and $b$ are their coordinates.',
    teach: 'AB is a distance; a and b are coordinates.',
    ask: 'What does AB stand for, and what do a and b stand for?',
    answer: 'AB is the distance from point A to point B. The small letters a and b are their coordinates, whatever numbers they are; here they are not names of lines.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.AB, TT.ab);
    ctx.say();
    // room under the line for the letters, their numbers (from the next steps), the rule and its live numbers
    camNow(ctx, { x0: -1.2, x1: 11.2, topPx: 120, botPx: 185 });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 10], ticks: { every: 1, label: 0 }, id: 'letters' });
    await ctx.play(S.nl.show());
    const pa = (S.pa = S.nl.point('A', { c: 2 })), pb = (S.pb = S.nl.point('B', { c: 7 }));
    await ctx.play(AnimGroup([pa.show(), pb.show()]));
    const ui = ctx.uiScale, fs = ctx.narrow ? 20 : 22;
    const brace = dyn(S.nl.brace(pa, pb, { side: 'above', gap: 58, label: 'AB' }));
    await ctx.play(brace.show());
    // the small letters ride under their points (they move in the any-two step)
    const ls = [pa, pb].map((p, k) => dyn(new Label(co(k ? 'b' : 'a'), { at: () => [p.x(), 0], dy: 30 * ui, size: fs, z: 30 })));
    await ctx.play(LaggedStart(ls.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
  });

  beat('formula', {
    learn: 'So for any two points, ${AB = |a - b| = |b - a|}$: subtract the coordinates in either order, then take the absolute value.',
    teach: 'The rule: AB = |a − b| = |b − a|.',
    ask: 'Points A and B have coordinates 1 and 100. What is AB?',
    answer: '|1 − 100| = |−99| = 99, or |100 − 1| = 99.',
  }, async (ctx) => {
    tints(ctx, TT.AB, TT.ab);
    ctx.say();
    const sz = ctx.narrow ? 22 : 26;
    const general = dyn(under(`${di('AB')}=\\left|${co('a')}-${co('b')}\\right|=\\left|${co('b')}-${co('a')}\\right|`, 4.5, 96 * ctx.uiScale, { size: sz }));
    await ctx.play(Write(general, { runTime: 1.4 }));
  });

  // the rule claims to work for any two points: the points glide through the cases (B left of A, the two close together)
  // while their numbers and both orders of the rule update live
  beat('any-two', {
    learn: 'Watch the points move: $B$ slides left past $A$, then $A$ runs right. The numbers change, but ${|a - b|}$ and ${|b - a|}$ always agree.',
    teach: 'Watch A and B move along the line.',
    ask: 'When B is left of A, b − a is negative. Does the rule still give the distance?',
    answer: 'Yes: the bars drop the minus sign, so |a − b| and |b − a| are the same number, the distance, wherever the points are.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    const ui = ctx.uiScale, sz = ctx.narrow ? 18 : 22;
    const r = (p) => Math.round(p.c());
    // each point's coordinate, live, in teal under its letter
    const nums = [S.pa, S.pb].map((p) => {
      const m = dyn(new Label(co(fmt(r(p))), { at: () => [p.x(), 0], dy: 58 * ui, size: 16, z: 30 }));
      return m.addUpdater((mm) => mm.setContent(co(fmt(r(p)))));
    });
    const row = () => { const a = r(S.pa), b = r(S.pb); return `${di('AB')}=\\left|${co(fmt(a))}-${co(fmt(b))}\\right|=\\left|${co(fmt(b))}-${co(fmt(a))}\\right|=${di(fmt(Math.abs(a - b)))}`; };
    const live = dyn(under(row(), 4.5, 140 * ui, { size: sz }));
    live.addUpdater((m) => m.setContent(row()));
    await ctx.play(AnimGroup([...nums.map((m) => Write(m, { runTime: 0.7 })), Write(live, { runTime: 1.0 })]));
    await ctx.wait(0.5);
    await ctx.play(S.pb.moveTo(0, { runTime: 2.6 }));
    await ctx.wait(0.5);
    await ctx.play(S.pa.moveTo(9, { runTime: 2.6 }));
    await ctx.wait(0.5);
    await ctx.play(S.pb.moveTo(6, { runTime: 2 }));
    await ctx.play(Indicate(live, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================ negative coordinates: MANTIS
  const BUG = [['M', -20], ['A', -7], ['N', 0], ['T', 7], ['I', 11], ['S', 32]];
  const BUGC = BUG.map((b) => b[1]);
  // a phone frames the MANTIS line as tightly as it can (shorter ends, little padding), so the points spread as far apart as the screen allows
  const MT = (ctx, o) => Object.assign({ topPx: 150, botPx: 215 }, o, ctx.narrow ? { x0: -22.2, x1: 34.2, pad: 4 } : { x0: -24, x1: 36 });
  // the MANTIS line's numbers. A phone shows a tick every 5 only (unit ticks there merge into a solid comb), so the coordinates
  // that are not multiples of 5 are written as labels of their own, placed and sized like the line's numbers.
  const mantisNums = (cs) => [...numLabels(S.nl, cs), ...(S.mextra || []).filter((m) => cs.includes(m.c))];

  beat('mantis-line', {
    learn: 'A longer line, with new points. As before, left of 0 the coordinates are negative. Six points spell MANTIS; $M$ is at −20.',
    teach: 'Negative coordinates, left of 0.',
    ask: 'Where on this line are the negative coordinates?',
    answer: 'Left of 0: M at −20 and A at −7. The farther left, the more negative.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    camNow(ctx, MT(ctx));
    const n = ctx.narrow;
    S.nl = NL.line(ctx.scene, Object.assign({ at: 0, unit: 1, span: n ? [-21, 33] : [-22, 34], ticks: n ? { every: 5, label: [-20, 0] } : { every: 1, label: BUGC }, id: 'mantis' }, lineNum(ctx)));
    S.mextra = n ? BUGC.filter((c) => c % 5).map((c) => Object.assign(dyn(under(fmt(c), c, 18 * ctx.uiScale, { size: 15, color: K.muted, z: 11 })), { c })) : [];
    S.pts = BUG.map(([l, c]) => S.nl.point(l, { c }, { name: l }));
    await ctx.play(AnimGroup([S.nl.show(), ...S.mextra.map((m) => Write(m, { runTime: 0.7 }))]));
    await ctx.play(Transform(mantisNums(BUGC), { color: K.coord }, { runTime: 0.6 }));
    await ctx.play(Indicate(mantisNums([0, -7, -20]), { scale: 1.6, runTime: 1 }));
    await ctx.play(LaggedStart(S.pts.map((p) => p.show()), { lagRatio: 0.12 }));
  });

  beat('mantis', {
    learn: '$MA$ is the distance from $M$ to $A$, and $AT$ from $A$ to $T$. The two gold braces look equal. Are they? Tap yes or no below.',
    teach: 'Tap yes or no: is MA equal to AT?',
    ask: 'Is MA = AT?',
    answer: 'No: MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14.',
  }, async (ctx) => {
    tints(ctx, TT.mantis);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, MA = AT.' }, { id: 'no', text: 'No.' }]));
    S.bl = { ma: '', at: '' };
    const [pm, pa, , pt] = S.pts;
    S.bMA = dyn(S.nl.brace(pm, pa, { side: 'above', gap: 58, label: () => S.bl.ma }));
    S.bAT = dyn(S.nl.brace(pa, pt, { side: 'above', gap: 58, label: () => S.bl.at }));
    await ctx.play(cam(ctx, MT(ctx, { ins: w.inset() }), { runTime: 0.8 }));
    await ctx.play(LaggedStart([S.bMA.show(), S.bAT.show()], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(g === 'no'
      ? 'Right: close, but not equal. Lined up below, $MA$ is 13 gaps long and $AT$ is 14. Numbers settle what eyes can’t.'
      : 'Not quite: they look equal, but lined up below, $MA$ is 13 gaps long and $AT$ is 14. Numbers settle what eyes can’t.', 'MA and AT, measured.');
    await ctx.play(w.reveal('no'));
    S.bl.ma = '13'; S.bl.at = '14';
    ctx.scene.requestRender();
    // copies of the two gaps slide one under the other, flush at the left
    const ui = ctx.uiScale, sc = ctx.scene.cam.s, y3 = -(134 * ui) / sc, y4 = -(152 * ui) / sc;
    const c1 = dyn(Line([-20, 0], [-7, 0], { stroke: K.dist, width: 6, z: 25, cap: 'butt' }));
    const c2 = dyn(Line([-7, 0], [7, 0], { stroke: K.dist, width: 6, z: 25, cap: 'butt' }));
    await ctx.play(FadeIn([c1, c2], { runTime: 0.4 }));
    await ctx.play(AnimGroup([Transform(c1, { pts: [[-20, y3], [-7, y3]] }, { runTime: 1.4 }), Transform(c2, { pts: [[-20, y4], [-6, y4]] }, { runTime: 1.4 })]));
    const n1 = dyn(Text('13', { at: [-7, y3], dx: 18 * ui, size: 15, color: K.dist, z: 30 }));
    const n2 = dyn(Text('14', { at: [-6, y4], dx: 18 * ui, size: 15, color: K.dist, z: 30 }));
    await ctx.play(LaggedStart([Write(n1), Write(n2)], { lagRatio: 0.4 }));
  });

  beat('mantis-sums', {
    learn: 'The distance rule agrees: subtracting a negative adds, so ${-7 - (-20) = -7 + 20 = 13}$, and ${7 - (-7) = 7 + 7 = 14}$.',
    teach: 'MA and AT by the rule.',
    ask: 'Why is −7 − (−20) equal to 13?',
    answer: 'Subtracting a negative number adds it: −7 − (−20) = −7 + 20 = 13. Counting the steps from −20 to −7 gives 13 too.',
  }, async (ctx) => {
    tints(ctx, TT.sums);
    ctx.say();
    await hideBoxes(ctx);
    const sz = ctx.narrow ? 17 : 20, ui = ctx.uiScale, cx = 6;
    const t1 = `${di('MA')}=\\left|${co(-7)}-(${co(-20)})\\right|=${di(13)}`, t2 = `${di('AT')}=\\left|${co(7)}-(${co(-7)})\\right|=${di(14)}`;
    // both rows start at one left edge, so when MA's row is rewritten, MA = |−7 stays put
    const x0 = leftOf(ctx, t1, cx, sz);
    const e1 = dyn(rowL(t1, x0, 66 * ui, sz)), e2 = dyn(rowL(t2, x0, 100 * ui, sz));
    await ctx.play(LaggedStart([Write(e1, { runTime: 1.1 }), Write(e2, { runTime: 1.1 })], { lagRatio: 0.5 }));
    await ctx.wait(0.5);
    // subtracting −20 becomes adding 20: the "− (−" folds into one plus sign and the 20 slides left
    const e1b = dyn(rowL(`${di('MA')}=\\left|${co(-7)}+${co(20)}\\right|=${di(13)}`, x0, 66 * ui, sz));
    await ctx.play(TransformMatchingTex(e1, e1b, { runTime: 1.3 }));
    await ctx.play(Indicate(e1b, { scale: 1.1, runTime: 0.8 }));
    S.ma = { row: e1b, x0, sz };
  });

  beat('mantis-why', {
    learn: 'Why does subtracting −20 add 20? From −20 up to 0 is 20 gaps, and −7 sits 7 gaps short of 0. So $MA$ is 20 − 7 = 13, which is −7 + 20.',
    teach: 'Why subtracting a negative adds.',
    ask: 'Why is MA equal to 20 − 7?',
    answer: 'From −20 to 0 is 20 gaps, but the trip stops 7 gaps short of 0, at −7. That leaves 20 − 7 = 13 gaps.',
  }, async (ctx) => {
    tints(ctx, TT.MA, TT.sums);
    ctx.say();
    // the camera makes room under the lined-up copies for two braces: −20 to 0, then −7 to 0
    const n = ctx.narrow;
    await ctx.play(cam(ctx, MT(ctx, { topPx: 100, botPx: n ? 258 : 226 }), { runTime: 0.8 }));
    await ctx.play(Indicate(mantisNums([-20, -7, 0]), { scale: 1.6, runTime: 1.2 }));
    const b20 = dyn(S.nl.brace(-20, 0, { side: 'below', gap: 160, label: di(20) }));
    await ctx.play(b20.show());
    // just under the 20-brace; on a laptop it shares the depth of the 20 label, far to its left at −10 (a phone, short of
    // width but not of height, hangs it below that label, so the 20 never reads as part of it)
    const b7 = dyn(S.nl.brace(-7, 0, { side: 'below', gap: n ? 214 : 184, label: di(7) }));
    await ctx.play(b7.show());
    await ctx.wait(0.3);
    // MA's row is rewritten in place, from the left edge it already has: |−7 + 20| becomes 20 − 7
    const { row, x0, sz } = S.ma, ui = ctx.uiScale;
    const row2 = dyn(rowL(`${di('MA')}=${di(20)}-${di(7)}=${di(13)}`, x0, 66 * ui, sz));
    await ctx.play(TransformMatchingTex(row, row2, { runTime: 1.2 }));
    await ctx.play(Indicate(row2, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================ a point for every number
  const R1 = { x0: -0.12, x1: 1.12, topPx: 110, botPx: 80 }, R2 = { x0: -0.012, x1: 0.112, topPx: 110, botPx: 80 };
  beat('every-number', {
    learn: 'We zoom in from 0 to 1: a point sits at 0.7. We zoom again: one sits at 0.07. However far we zoom, there is room for more points.',
    teach: 'Watch the picture zoom in on its own.',
    ask: 'Is there a point between the marks at 0 and 0.1?',
    answer: 'Yes: such as 0.07. However far you zoom in, there is always room for more points.',
  }, async (ctx) => {
    tints(ctx, TT.dec);
    ctx.say();
    // the MANTIS points leave, and the line's numbers (N's 0 among them) go back to the ruler's gray
    await ctx.play(tint(S.nl, BUGC, K.muted, 0.6));
    await clearDyn(ctx, 0.6, S.pts.flatMap((p) => p.mobs));
    S.t = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 1], ticks: { every: 0.1, label: [0.5, 1] }, arrows: false, id: 'tenths' });
    S.h = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 0.12], ticks: { every: 0.01, label: [0.05, 0.1] }, arrows: false, id: 'hundredths' });
    await ctx.play(cam(ctx, R1, { runTime: 2.4 }));
    await ctx.play(S.t.show({ runTime: 0.8 }));
    S.p7 = S.t.point('p7', { c: 0.7 }, { name: '', nameSide: 'below', coord: true });
    await ctx.play(S.p7.show());
    await ctx.wait(0.3);
    await ctx.play(cam(ctx, R2, { runTime: 2.4 }));
    await ctx.play(S.h.show({ runTime: 0.8 }));
    S.p07 = S.t.point('p07', { c: 0.07 }, { name: '', nameSide: 'below', coord: true });
    await ctx.play(S.p07.show());
  });

  beat('decimals', {
    learn: 'The same rule measures decimals: the points at 0.7 and 0.07 are ${|0.7 - 0.07| = 0.63}$ apart.',
    teach: '0.7 and 0.07 are 0.63 apart.',
    ask: 'How far apart are the points at 0.7 and 0.07?',
    answer: '|0.7 − 0.07| = 0.63.',
  }, async (ctx) => {
    tints(ctx, TT.dec, TT.gap);
    ctx.say();
    await ctx.play(AnimGroup([cam(ctx, R1, { runTime: 2.2 }), S.h.hide()]));
    S.brace = S.t.brace(S.p07, S.p7, { side: 'above', gap: 62, label: `\\left|${co(0.7)}-${co(0.07)}\\right|=${di(0.63)}` });
    await ctx.play(S.brace.show());
  });

  // ================================================================ a real ruler, a perfect one, and the postulate
  beat('confess', {
    learn: 'I have to confess: I let a ruler number points, but it ends at 0 and 12, with only so many marks. What ruler could number every point?',
    teach: 'A real ruler has ends. What ruler would do?',
    ask: 'What would a ruler need, to give every point on a line its own number?',
    answer: 'No ends, and a number for every point, however close together: no real ruler has that, and we could never check every point by measuring.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const narrow = ctx.narrow, band = narrow ? 1.7 : 0.9; // a phone shows the stretched ruler small, so its band is drawn thicker
    const ticks = { every: 1, label: narrow ? 3 : 1, minor: narrow ? 0 : 0.5 }; // labeled like the hook ruler
    S.cf = { band, ye: -(band + 1.0) }; // the endless ruler will hang under the real one
    camNow(ctx, { x0: -0.9, x1: 12.9, bot: band, topPx: 60, botPx: 50 });
    S.real = NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: [0, 12], ticks, band, id: 'real' });
    await ctx.play(S.real.show());
    // the end bars sit just outside the band's ends, so they never cover the 0 or the 12
    const off = 2 * ctx.uiScale / ctx.scene.cam.s;
    S.ends = [-0.3 - off, 12.3 + off].map((x) => dyn(Line([x, 0.25], [x, -band - 0.25], { stroke: K.text, width: 4, z: 14 })));
    await ctx.play(FadeIn(S.ends, { runTime: 0.5 }));
    await ctx.play(Indicate(S.ends, { scale: 1.3, runTime: 0.9 }));
  });

  beat('perfect', {
    learn: 'So geometry imagines a perfect ruler: endless, with a number for every point. We can’t build one, but geometry needs it, so we assume it.',
    teach: 'A perfect ruler, endless both ways.',
    ask: 'Can anyone build the perfect ruler?',
    answer: 'No. We assume it exists because geometry needs a number for every point.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const { band, ye } = S.cf;
    // the endless ruler keeps a mark at every unit but labels fewer of them, so its numbers never run together; its band and
    // marks run off both edges, but only numbers clear of the Back and Continue arrows are printed
    const label = ctx.narrow ? [-5, 0, 5, 10, 15] : Array.from({ length: 15 }, (_, k) => -8 + 2 * k);
    const ticks = { every: 1, label, minor: ctx.narrow ? 0 : 0.5 };
    const r1 = ctx.narrow ? { x0: -6, x1: 18, top: 0.4, bot: 2 * band + 1.0, topPx: 30, botPx: 60 } : { x0: -8, x1: 20, top: 0.4, bot: 2 * band + 1.0, topPx: 30, botPx: 50 };
    // the real ruler stays (dimmed, ends and all) while an endless one grows under it
    S.nl = NL.line(ctx.scene, { look: 'ruler', y: ye, at: 0, unit: 1, span: [0, 12], ticks, band, id: 'endless-ruler' });
    await ctx.play(AnimGroup([S.nl.show({ runTime: 1 }), cam(ctx, r1, { runTime: 2.4 }), Transform([...S.real.mobs, ...S.ends], { opacity: 0.4 }, { runTime: 1.4 })]));
    await ctx.play(S.nl.extend([-12, 24], { runTime: 2.4 }));
    await ctx.wait(0.2);
    // the ruler's own line stays put while its band grows, so a long line is drawn across the stage for the band to hang from
    const long = dyn(Line([-40, ye], [52, ye], { stroke: K.text, width: 2, z: 11, cap: 'butt' }));
    await ctx.play(AnimGroup([Create(long, { runTime: 1.6 }), S.nl.extend([-30, 42], { runTime: 2 })]));
  });

  const POST = [
    'Once the ruler is placed, every point on the line has exactly one number, its coordinate.',
    'Every real number belongs to exactly one point.',
    'Any two points are exactly one distance apart.',
    'That distance is the absolute value of the difference of their coordinates.',
  ];
  beat('postulate-def', {
    learn: 'Like the rules last lesson, a rule we agree to start from, without proof, is a *postulate*. Examples can’t prove a rule always works.',
    teach: 'A postulate: a rule we start from.',
    ask: 'What is a postulate?',
    answer: 'A rule we agree to start from, without proving it, like the rules about points and lines last lesson. Examples alone cannot prove that a rule always works.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the endless ruler is the thing we agree to assume: its numbers pulse once
    await ctx.play(Indicate(S.nl.mobs.filter((m) => m instanceof Label), { scale: 1.25, runTime: 1.2 }));
    await ctx.wait(0.4);
  });

  beat('postulate', {
    learn: 'The perfect ruler’s rules are the *Ruler Postulate*, in four parts. Each part comes next, one at a time.',
    teach: 'The Ruler Postulate, in four parts.',
    ask: 'What does the Ruler Postulate describe?',
    answer: 'What the perfect ruler does, in four parts.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    const fs = n ? 15 : 19, gap = (n ? 7 : 10) * ui, width = ctx.size.w - ins.left - ins.right - 20;
    const hs = POST.map((s, k) => W.measure(`${k + 1}.  ${s}`, { size: fs * ui, width }).h);
    const block = hs.reduce((a, b) => a + b, 0) + gap * (POST.length - 1);
    let y = ins.top + 8;
    S.lines = POST.map((s, k) => { const m = T(`${k + 1}.  ${s}`, [ins.left + 10, y + hs[k] / 2], { align: 'left', size: fs, width }); y += hs[k] + gap; return dyn(m); });
    // a phone shows a shorter stretch of the line, so the points and their numbers are large enough to read
    camNow(ctx, n ? { x0: -1.4, x1: 10.4, topPx: 130, botPx: 80, ins: { top: block + 14 } } : { x0: -4.2, x1: 10.2, topPx: 130, botPx: 80, ins: { top: block + 14 } });
    // every unit is labeled at both sizes, so A's 4 and B's 7 are the line's own numbers, tinted teal (not a second copy)
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: n ? [0, 9] : [-3, 9], ticks: { every: 1, label: 1 }, id: 'endless' });
    await ctx.play(S.nl.show({ runTime: 1 }));
  });

  beat('part1', {
    learn: 'Part 1: once the ruler is placed, each point gets exactly one number, its coordinate. Here $A$ gets 4.',
    teach: 'Part 1: one number for each point.',
    ask: 'Can a point on the line have two coordinates?',
    answer: 'No: once the ruler is placed, each point has exactly one coordinate.',
  }, async (ctx) => {
    tints(ctx, [['4', K.coord]]);
    ctx.say();
    await ctx.play(Write(S.lines[0], { runTime: 1.2 }));
    S.p = S.nl.point('p', { c: 4 }, { name: 'A' });
    await ctx.play(AnimGroup([S.p.show(), tint(S.nl, [4], K.coord)]));
    await ctx.play(Indicate([...S.p.mobs, ...numLabels(S.nl, [4])], { scale: 1.4, runTime: 0.8 }));
  });

  beat('part2', {
    learn: 'Part 2: every number, decimals too (any *real number*), belongs to exactly one point, like 0.7 and 0.07. Here $7$ belongs to $B$.',
    teach: 'Part 2: one point for each number.',
    ask: 'Is there a point with coordinate 0.07?',
    answer: 'Yes, exactly one: we saw it when we zoomed in. Every real number, decimals too, belongs to exactly one point.',
  }, async (ctx) => {
    tints(ctx, [['7', K.coord, 'tex']]); // only B's 7 is on this figure (in TeX, so the 7 of 0.7 stays white)
    ctx.say();
    await ctx.play(Write(S.lines[1], { runTime: 1.2 }));
    S.q = S.nl.point('q', { c: 7 }, { name: 'B' });
    await ctx.play(AnimGroup([S.q.show(), tint(S.nl, [7], K.coord)]));
    await ctx.play(Indicate([...S.q.mobs, ...numLabels(S.nl, [7])], { scale: 1.4, runTime: 0.8 }));
  });

  beat('part3', {
    learn: 'Part 3: any two points are exactly one distance apart. Sliding the ruler never changed the 3; this part promises one distance for every pair.',
    teach: 'Part 3: one distance for two points.',
    ask: 'Can A and B be two different distances apart?',
    answer: 'No: any two points have exactly one distance between them, wherever the ruler sits.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(Write(S.lines[2], { runTime: 1.2 }));
    S.bl = { t: 'AB' };
    S.brace = S.nl.brace(S.p, S.q, { side: 'above', gap: 62, label: () => S.bl.t });
    await ctx.play(S.brace.show());
  });

  beat('part4', {
    learn: 'Part 4: that distance is the absolute value of the difference of their coordinates, the rule we used all along: ${AB = |4 - 7| = 3}$.',
    teach: 'Part 4: AB = |a − b|.',
    ask: 'State the four parts of the Ruler Postulate in your own words.',
    answer: 'Every point has exactly one coordinate; every number belongs to exactly one point; every two points have exactly one distance; and that distance is the absolute value of the difference of their coordinates.',
  }, async (ctx) => {
    tints(ctx, TT.AB, [['4', K.coord, 'tex'], ['7', K.coord, 'tex']]); // only in the formula: the 4 of "Part 4" stays white
    ctx.say();
    await ctx.play(Write(S.lines[3], { runTime: 1.4 }));
    S.bl.t = `${di('AB')}=\\left|${co(4)}-${co(7)}\\right|=${di(3)}`;
    ctx.scene.requestRender();
    const gen = dyn(under(`${di('AB')}=\\left|${co('a')}-${co('b')}\\right|`, ctx.narrow ? 1.5 : 0, 62 * ctx.uiScale, { size: ctx.narrow ? 20 : 24 }));
    await ctx.play(Write(gen, { runTime: 1.2 }));
  });

  // ================================================================ your turn
  beat('your-turn', {
    learn: 'Your turn. Two points sit at 15 and −15. How far apart are they? Tap 0, 15 or 30 below.',
    teach: 'Tap 0, 15 or 30: from −15 to 15.',
    ask: 'How far apart are points with coordinates 15 and −15?',
    answer: '|15 − (−15)| = 30.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'n0', text: '0' }, { id: 'n15', text: '15' }, { id: 'n30', text: '30' }]));
    camNow(ctx, { x0: -22, x1: 22, topPx: 175, botPx: 60, ins: w.inset() });
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [-20, 20], ticks: ctx.narrow ? { every: 5, label: [-15, 0, 15] } : { every: 1, label: 5 }, id: 'turn' });
    await ctx.play(S.nl.show());
    S.pa = S.nl.point('P', { c: 15 }, { name: '' });
    S.pb = S.nl.point('Q', { c: -15 }, { name: '' });
    await ctx.play(AnimGroup([S.pa.show(), S.pb.show(), tint(S.nl, [15, -15], K.coord)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n30' });
    tints(ctx, TT.thirty);
    // a phone marks this line every 5 only, so there the steps are counted in fives; the braces in ${...}$ keep the sum on one line
    const [up, more, rest] = ctx.narrow ? ['three steps of 5 up to 0', 'three more', 'three more steps of 5'] : ['fifteen gaps up to 0', 'fifteen more', 'fifteen more gaps'];
    const sum = '${|15 - (-15)|}$';
    ctx.say(g === 'n30'
      ? `Yes, 30. Subtracting a negative adds: ${sum} = 30. That is ${up}, then ${more}.`
      : g === 'n0'
        ? `Not quite. 0 comes from 15 − 15, dropping the minus on −15. But one point is at −15: ${up}, ${more}: 30.`
        : `Not quite. 15 only gets you from −15 to 0. Add ${rest} from 0 to 15: ${sum} = 30.`, 'From −15 to 15.');
    await ctx.play(w.reveal('n30'));
    const ui = ctx.uiScale, sz = ctx.narrow ? 18 : 22, dy = -140 * ui;
    const big = dyn(S.nl.brace(S.pb, S.pa, { side: 'above', gap: 58, label: di(30) }));
    await ctx.play(big.show());
    // the sum is written above, and later rewritten from the same left edge, so its first part stays still
    const lhs = `\\left|${co(15)}-(${co(-15)})\\right|`, wide = `${lhs}=${di(15)}+${di(15)}=${di(30)}`;
    const x0 = leftOf(ctx, wide, 0, sz);
    const row = dyn(rowL(`${lhs}=${di(30)}`, x0, dy, sz));
    await ctx.play(Write(row, { runTime: 1.1 }));
    await ctx.wait(0.5);
    // the brace splits at 0 into two braces of 15; their labels are drawn here, where a brace above the line puts its label
    const halves = [[-15, 0], [0, 15]].map(([a, b]) => dyn(S.nl.brace(a, b, { side: 'above', gap: 58 })));
    const hl = [-7.5, 7.5].map((x) => dyn(new Label(di(15), { at: [x, 0], dy: -(58 + 30) * ui, size: 18, z: 30 })));
    await ctx.play(AnimGroup([FadeOut(big, { runTime: 0.6 }), LaggedStart(halves.map((h) => h.show()), { lagRatio: 0.3 }), LaggedStart(hl.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.3 })], { lagRatio: 0 }));
    await ctx.wait(0.3);
    // = 30 slides right, and the two gold 15s fly up from the braces into 15 + 15
    const row2 = dyn(rowL(wide, x0, dy, sz));
    await ctx.play(TransformMatchingTex(row, row2, { extra: hl, runTime: 1.3 }));
  });

  // ================================================================ back to the dog, what to keep, and next
  beat('resolve', {
    learn: 'Back to the dog. The ruler slid again: the lips are now at 4 and 7, and 7 − 4 = 3, the same width as before. She writes: 3 inches wide.',
    teach: 'Back to the dog.',
    ask: 'How should the girl write the width?',
    answer: 'As a distance: |9 − 6| = |7 − 4| = 3 inches wide, the same wherever the ruler is placed.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.now, TT.three);
    ctx.say();
    camNow(ctx, hookSpec(ctx, undefined, true, true)); // she writes the answer, so a phone keeps the girl in the frame
    S.nl = ruler12(ctx);
    S.girl = R.girl(); S.dog = R.dog();
    S.art = [...S.girl, ...S.dog];
    S.art.forEach((m) => m.set({ opacity: 0.45 }));
    S.A = S.nl.point('A', { x: 6 }, { name: '', coord: true });
    S.B = S.nl.point('B', { x: 9 }, { name: '', coord: true });
    await ctx.play(LaggedStart(S.art.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.03 }));
    await ctx.play(AnimGroup([S.nl.show(), S.A.show(), S.B.show()]));
    S.brace = S.nl.brace(S.A, S.B, { side: 'below', label: (a, b) => `${co(fmt(b))}-${co(fmt(a))}=${di(fmt(b - a))}` });
    await ctx.play(S.brace.show());
    await ctx.play(S.nl.slide(2, { runTime: 2 }));
    await ctx.wait(0.4);
    // her card: under the left end of the ruler on a laptop, under the brace label on a phone (there the two would meet)
    const sc = ctx.scene.cam.s, ui = ctx.uiScale, fs = ctx.narrow ? 16 : 19, band = hookBand(ctx);
    const m1 = W.measure('mouth:', { size: fs * ui }), m2 = W.measure('3 inches wide', { size: fs * ui });
    const w = (Math.max(m1.w, m2.w) + 34 * ui) / sc, h = (2 * m1.h + 18 * ui) / sc;
    let x0 = -0.6, y1 = -band - 16 * ui / sc;
    if (ctx.narrow) {
      const lh = W.measure('7 − 4 = 3', { size: 18 * ui }).h;
      y1 = -(band * sc + (32 + 30) * ui + lh / 2 + 24 * ui) / sc; // the brace label's bottom edge, then 24 px of air
      x0 = 7.5 - w / 2;
    }
    const y0 = y1 - h;
    const card = Poly([[x0, y1], [x0 + w, y1], [x0 + w, y0], [x0, y0]], { closed: true, stroke: K.text, width: 2, z: 20 });
    const cx = x0 + w / 2;
    S.card = card;
    const t1 = Text('mouth:', { at: [cx, y1 - h * 0.3], size: fs, color: K.text, z: 30 });
    const t2 = new Label(`${di('\\text{3 inches}')}\\text{ wide}`, { at: [cx, y1 - h * 0.72], size: fs + 1, color: K.text, z: 30 });
    await ctx.play(Create(card, { runTime: 0.7 }));
    await ctx.play(LaggedStart([Write(t1, { runTime: 0.9 }), Write(t2, { runTime: 0.9 })], { lagRatio: 0.6 }));
  });

  // each row is a sentence, and the distance row also writes its rule, in KaTeX, under its words
  const KEEP = [
    { s: 'Coordinate: a point’s number on the ruler. It changes when the ruler moves.' },
    { s: 'Distance: never negative, and the same wherever the ruler sits. Its rule:', tex: `${di('AB')}=\\left|${co('a')}-${co('b')}\\right|` },
    { s: 'The Ruler Postulate: we assume a perfect ruler. Each point gets exactly one number, each number exactly one point, and any two points are exactly one distance apart, found by that rule.' },
  ];
  beat('takeaway', {
    learn: 'Three things to keep. Coordinates depend on where the ruler sits; distances don’t. The Ruler Postulate assumes a perfect ruler.',
    teach: 'What to keep from this lesson.',
    ask: 'What is the difference between a coordinate and a distance?',
    answer: 'A coordinate is one point’s number and changes with the ruler; a distance, AB = |a − b|, is between two points and never changes.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 8 : 40) * ui, width = ctx.size.w - i.right - left - 8;
    const num = (n ? 30 : 40) * ui, fs = n ? 17 : 21, gap = (n ? 16 : 22) * ui;
    const th = KEEP.map((r) => W.measure(r.s, { size: fs * ui, width: width - num }).h);
    const fh = (fs + 4) * 1.5 * ui; // the room for a row's rule
    const hs = KEEP.map((r, k) => th[k] + (r.tex ? fh : 0));
    const block = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom - block) / 2);
    const rows = KEEP.map((r, k) => {
      const yc = y + th[k] / 2, yf = y + th[k] + fh / 2;
      y += hs[k] + gap;
      return [
        T(`${k + 1}`, [left, yc], { align: 'left', size: n ? 21 : 25, color: K.muted }),
        Text(r.s, { space: 'hud', at: [left + num, yc], align: 'left', width: width - num, size: fs, color: K.text, z: 30 }),
        r.tex ? M(r.tex, [left + num, yf], { align: 'left', size: fs + 4 }) : null,
      ].filter(Boolean);
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), ...r.slice(1).map((m) => Write(m, { runTime: 1.0 }))])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next, after another Peanuts strip: a student who likes answers that are opinions. In mathematics, what makes an answer certain?',
    teach: 'Next: Properties of Equality.',
    ask: 'Can an answer in arithmetic be a matter of opinion?',
    answer: 'No: each step follows from rules everyone accepts. The next lesson lists those rules for equations.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    ctx.frameNow([-0.5, 0.6, 12.5, 7.4], { pad: 14 });
    const sc = ctx.scene.cam.s, ui = ctx.uiScale, fs = ctx.narrow ? 15 : 19;
    const folks = [...R.student(2.8, { hair: 'long' }), ...R.student(6.0, { speaks: true })];
    await ctx.play(LaggedStart(folks.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 }));
    const say = 'I like answers that are opinions.';
    const bw = Math.min(8.4 * sc, ctx.size.w - 2 * ctx.insets.left - 20), tm = W.measure(say, { size: fs * ui, width: bw - 26 * ui });
    const wW = (bw) / sc, hW = (tm.h + 22 * ui) / sc, x1 = 12.2, x0 = x1 - wW, y0 = 4.9, y1 = y0 + hW;
    const balloon = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.text, width: 2, z: 20 });
    const tail = Poly([[6.2, 3.9], [x0 + wW * 0.25, y0], [x0 + wW * 0.4, y0]], { stroke: K.text, width: 2, z: 20 });
    const words = Text(say, { at: [(x0 + x1) / 2, (y0 + y1) / 2], size: fs, color: K.text, width: bw - 26 * ui, z: 30 });
    await ctx.play(AnimGroup([Create(balloon, { runTime: 0.9 }), Create(tail, { runTime: 0.9 })]));
    await ctx.play(Write(words, { runTime: 2 }));
  });

  root.LESSON = { title: 'The Ruler Postulate', beats };
})(window);
