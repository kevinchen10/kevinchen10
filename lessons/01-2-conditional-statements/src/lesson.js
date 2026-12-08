// "Conditional Statements": the opening quote, then 34 beats. Written for a first-time reader: each thing is drawn before a caption
// names it or asks about it, and each new word (hypothesis, conclusion, conditional statement, Euler diagram, region) gets its own beat.
// The lesson opens on an old car-rental ad and asks when its promise applies; the ad's headline, drawn as circles, answers it at the end.
// The Euler diagram is found, not announced (two circles apart, a dot that shows why that fails, the question, then the slide inside),
// and a dot the learner drags shows that every point inside the small circle is inside the big one.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (ad, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Line, Dot, Glyph, Label, Text, Create, Write, FadeIn, FadeOut, Transform, TransformMatchingTex, Indicate, LaggedStart, AnimGroup, Track, ShowPassingFlash } = E;
  const { GLY } = root.FIG;
  const K = { text: '#ffffff', muted: '#888888', faint: '#555555', guess: '#ffff00', truth: '#58c4dd', hyp: '#5cd0b3', con: '#f0ac5f' };
  // Caption colors (LESSON.tint), added by the beat that first draws each in color: the words hypothesis and conclusion and the
  // letters a and b (teal and gold, like the two halves of every sentence), then the names on each Euler diagram's circles.
  const TINT = {
    parts: [['hypothesis', K.hyp, 'text'], ['conclusion', K.con, 'text'], ['Hypothesis', K.hyp, 'text'], ['Conclusion', K.con, 'text'], ['a', K.hyp, 'tex'], ['b', K.con, 'tex']],
    ozarks: [['Ozarks', K.hyp, 'text'], ['United States', K.con, 'text']],
    ghost: [['Ghosts', K.hyp, 'text'], ['ghosts', K.hyp, 'text'], ['ghost', K.hyp, 'text'], ['no shadow', K.con, 'text']],
    texas: [['Texas', K.hyp, 'text'], ['no state income tax', K.con, 'text']],
    ad: [['out of cars', K.hyp, 'text'], ['rival’s car', K.con, 'text']],
    leap: [['a year is a leap year', K.hyp, 'text'], ['it has 366 days', K.con, 'text']],
    snow: [['it is snowing', K.hyp, 'text']],
  };
  const S = {};
  const lerp = (a, b, t) => a + (b - a) * t;
  const R = 4; // radius of every Euler diagram, in world units; they all sit at the origin
  const REG = {
    eu: [-5.8, -5.6, 5.8, 5.3],        // the diagram, its labels above and a line of words below
    apart: [-6.9, -5.0, 7.1, 5.3],     // the two circles side by side, before the teal one slides in
    apartNarrow: [-6.4, -4.6, 6.7, 4.8],
    euPlain: [-4.2, -4.1, 4.2, 4.6],   // the circles and their labels above (wider on a phone: a tag at the outside anchor must clear the edge zone)
    euNarrow: [-5.4, -4.6, 5.4, 4.6],
    euNarrowWide: [-6.9, -4.1, 6.9, 4.6], // Texas: a label runs out to the right of the circles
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
  // The small circle's name sits above it, inside the gold ring. Where the drawing is small it slides sideways, and if need be shrinks
  // a little, so that the gold outline never cuts it. While the circles stand apart it keeps its place (f blends the two during a slide).
  function tuck(eu) {
    const lab = eu.label('a'), base = lab.at, size0 = lab.size, ring = eu.circle('b');
    lab.at = () => {
      const p = base(), P = ring.pts, sc = lab.scene, el = lab.el;
      if (!sc || !el || !el.offsetWidth || !P || P.length < 12) return p;
      const k = sc.cam.s, n = P.length;
      let cx = 0, cy = 0;
      for (const q of P) { cx += q[0]; cy += q[1]; }
      cx /= n; cy /= n;
      const r = Math.hypot(P[0][0] - cx, P[0][1] - cy);
      const f = Math.max(0, Math.min(1, (r - Math.hypot(p[0] - cx, p[1] - cy)) / (0.3 * r)));
      if (!f) { lab.size = size0; return p; }
      const px = parseFloat(el.style.fontSize) || size0 * (sc.uiScale || 1);
      let s = 1, x = cx;
      for (; s >= 0.749; s -= 0.05) {
        const q = (size0 * s * (sc.uiScale || 1)) / px, hw = (el.offsetWidth * q / 2 + 4) / k;
        const top = p[1] + (6 + el.offsetHeight * q) / k - cy; // the label's bottom is 6 px above the small circle
        if (Math.abs(top) >= r) continue;
        const half = Math.sqrt(r * r - top * top);
        if (hw > half) continue;
        x = Math.min(Math.max(p[0], cx - half + hw), cx + half - hw);
        break;
      }
      s = Math.max(s, 0.75);
      lab.size = size0 * (1 - f * (1 - s));
      return [p[0] + f * (x - p[0]), p[1]];
    };
    return eu;
  }
  // On a laptop the Texas diagram is drawn small (the sorting bins need the room), and no spot inside the gold ring is wide enough
  // for "people in Texas": the name goes to the left of the gold circle, with a short teal line to its circle.
  function sideLabel(eu) {
    const lab = eu.label('a');
    Object.assign(lab, { at: [-1.1 * R, -0.18 * R], align: 'right', valign: 'middle', dx: -4, dy: 0 });
    return Line([-1.08 * R, -0.18 * R], [-0.79 * R, -0.18 * R], { stroke: K.hyp, width: 1.4, z: 39 });
  }
  const euler = (ctx, circles) => tuck(LG.euler(ctx.scene, {
    circles: circles.map((c, i) => Object.assign({}, c, ctx.narrow && i === 0 ? { angle: 90 } : {})),
    layout: 'nested', R, center: [0, 0], labelSize: ctx.narrow ? 12 : 16,
  }));
  // A stand-in page for a print ad: a frame around the headline (its box b, in px), and the small print below it, from y = yPrint,
  // drawn as two short paragraphs of gray lines. Returns [frame, ...lines].
  function adPage(ctx, b, yPrint) {
    const ins = ctx.insets, ui = ctx.uiScale, pad = 14 * ui, lineGap = 11 * ui;
    const x0 = Math.max(ins.left + 2, b.x - pad), x1 = Math.min(ctx.size.w - ins.right - 2, b.x + b.w + pad);
    const rows = [[0, 1], [1, 0.94], [2, 0.97], [3, 0.55], [4.6, 1], [5.6, 0.9], [6.6, 0.72]];
    const y0 = b.y - 16 * ui, y1 = yPrint + 6.6 * lineGap + pad;
    const page = W.rectMob([x0, y0, x1 - x0, y1 - y0], { stroke: K.text, width: 2, z: 4 });
    const lw = x1 - x0 - 2 * pad;
    const print = rows.map(([k, f]) => new E.PathMob([[x0 + pad, yPrint + k * lineGap], [x0 + pad + lw * f, yPrint + k * lineGap]], { space: 'hud', stroke: K.faint, width: 2, z: 4 }));
    return [page, ...print];
  }

  // ---------------------------------------------------------------- the beats
  // A white dot with its name: beside it, beside the end of a gray line (o.lead), under that line's end (o.lead and o.below),
  // or right under the dot (o.below alone). The dot is always the item at index 1 when there is a line, else index 0.
  const taxPerson = (ctx, p, label, o = {}) => {
    const dot = new Dot(p, { r: 6, z: 50 }), size = ctx.narrow ? 14 : 16;
    const t = o.below
      ? Text(label, { at: o.lead || p, dy: o.lead ? 4 : 10, align: 'center', valign: 'top', size, z: 51 })
      : Text(label, { at: o.lead || p, dx: o.lead ? 8 : 10, align: 'left', size, z: 51 });
    return o.lead ? [Line(p, o.lead, { stroke: K.muted, width: 1.4, z: 49 }), dot, t] : [dot, t];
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
  // The hook is the print ad itself: a stand-in page (the headline, and the small print as gray lines), not the original artwork.
  beat('ad', {
    learn: 'An old magazine ad from Avis, a car-rental company, redrawn here as plain lines. Its headline makes a promise.',
    teach: 'An old car-rental ad, and its headline.',
    ask: 'What is the headline promising?',
    answer: 'A car from a rival company, on a day this company has run out of cars of its own.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, ui = ctx.uiScale;
    const { size, width } = fit(ctx, RENTAL, sizeOf(ctx), 14);
    // The headline is written left-aligned at the spot where the finished if-then will be centered, so that "then" can
    // be added later without moving "If" or the hypothesis.
    const probe = LG.ifThen(sc, Object.assign({ form: 'if-then' }, RENTAL), { at: [0, 0], size, align: 'left', width });
    const pw = probe.bounds().w;
    S.signX = midX(ins, ctx.size.w) - pw / 2;
    S.signY = ins.top + 14 + 18 * ui;
    S.size = size; S.width = width;
    const it = LG.ifThen(sc, Object.assign({ form: 'plain', text: 'If {a}, {b}.' }, RENTAL), { at: [S.signX, S.signY], size, align: 'left', width });
    for (const k of ['a', 'b']) it.phrase(k).color = K.text;
    S.it = it;
    // the page: a frame around the headline, with the small print below it drawn as gray lines
    const hb = it.bounds().h;
    S.page = adPage(ctx, { x: S.signX, y: S.signY, w: pw, h: hb }, S.signY + hb + 22 * ui);
    const [page, ...print] = S.page;
    await ctx.play(Create(page, { runTime: 0.8 }));
    await ctx.play(it.show(), LaggedStart(print.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.2 }));
  });

  // 3 ------------------------------------------------------------------
  beat('promise', {
    learn: 'In the headline, *competition* means the other car-rental companies: the rivals. So the ad promises you a rival’s car.',
    teach: '“Competition” means the rival companies.',
    ask: 'What does “competition” mean in the headline?',
    answer: 'The other car-rental companies: the rivals of this one.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LG.highlight(S.it.phrase('b'), 'competition', { color: K.text, runTime: 0.7 }));
    await ctx.play(Indicate(S.it.phrase('b'), { scale: 1.06, runTime: 0.8 }));
  });

  // 4 ------------------------------------------------------------------
  // the hook's question: the promise does not hold every day; which half says when? (resolved at the end, with the circles)
  beat('when', {
    learn: 'Tap the gray box around the half that says when the promise applies, then press the arrow at right (check).',
    teach: 'Tap the boxed half that says when.',
    ask: 'Which half of the headline says when the promise applies?',
    answer: '“We’re out of cars.” The promise applies only on a day the company has run out of cars.',
  }, async (ctx) => {
    ctx.say('Not on every day, though. One half of the headline says when the promise applies.', 'One half says when the promise applies.');
    const it = S.it;
    LG.highlight.clear(it.phrase('b'));
    await ctx.play(Indicate(it.mobs, { scale: 1.04, runTime: 0.7 }));
    const w = it.askPart();
    ctx.say();
    await ctx.ask(w, { default: 'b' });
    ctx.say(w.draft === 'a'
      ? 'Yes: only on a day they are out of cars. The ad’s small print says they own 35,000 cars, so that day is rare.'
      : 'That half is what you get. Blue marks the half that says when: only on a day they are out of cars.',
    'Only on a day they are out of cars.');
    await revealPart(ctx, w, 'a');
    // a tail after the reveal: the half that says when pulses, then the small print it is backed by
    await ctx.play(Indicate(it.phrase('a'), { scale: 1.1, runTime: 1.2 }));
    await ctx.play(LaggedStart(S.page.slice(1).map((l) => Indicate(l, { scale: 1.03, runTime: 0.7 })), { lagRatio: 0.3 }));
  });

  // 5 ------------------------------------------------------------------
  beat('then', {
    learn: 'A promise like this is an *if-then*: “if …, then …”. The headline leaves out *then*, but a reader hears it. Here it is, put back.',
    teach: 'Put back the missing word “then”.',
    ask: 'Where does the word “then” belong in the headline?',
    answer: 'Where the comma is: “If we’re out of cars, then we’ll get you one from our competition.”',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, ins = ctx.insets, ui = ctx.uiScale, size = S.size, width = S.width;
    const it0 = S.it;
    // the page, the small print, the gray boxes and the marks go; the headline stays where it is
    await wipe(ctx, 0.6, it0.mobs);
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
    learn: 'After “if” comes the *hypothesis*: the condition. After “then” comes the *conclusion*: the part the promise leads to.',
    teach: 'Hypothesis and conclusion.',
    ask: 'In the rental promise, which part is the hypothesis?',
    answer: '“We’re out of cars.” The conclusion is “we’ll get you one from our competition.”',
  }, async (ctx) => {
    // from here on the two names, and the letters a and b, are teal and gold in the captions too, as on screen
    ctx.tint(TINT.parts);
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
    await ctx.play(Indicate(S.condWord, { scale: 1.12, runTime: 0.9 }));
  });

  // 8 ------------------------------------------------------------------
  beat('symbols', {
    learn: 'Shorter still: give the two parts letters, $a$ and $b$, and write “if … then” as an arrow: $a \\to b$.',
    teach: 'Letters for the two parts: $a \\to b$.',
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
    S.bigSpec = [`${c(K.hyp, 'a')}\\quad\\to\\quad ${c(K.con, 'b')}`, { space: 'hud', at: [cx, yT + bigH / 2], size: bigPx, z: 30 }];
    const big = new Label(...S.bigSpec);
    await ctx.play(FadeOut([m1, mThen, m3], { runTime: 0.6 }), Write(big, { runTime: 0.8 }));
    const legY2 = yT + bigH + 6 * ui + S.legH / 2;
    S.legY2 = legY2;
    await ctx.play(Transform(lh, { at: [cx - 1.72 * em, legY2] }, { runTime: 0.9 }), Transform(lc, { at: [cx + 1.75 * em, legY2] }, { runTime: 0.9 }));
  });

  // 9 ------------------------------------------------------------------
  beat('implies', {
    learn: 'Read $a \\to b$ aloud as “if $a$, then $b$”, or as “$a$ implies $b$”. *Implies* means “brings along”: when $a$ is true, so is $b$.',
    teach: 'Read $a \\to b$: “if $a$, then $b$”, “$a$ implies $b$”.',
    ask: 'How do you read $a \\to b$ aloud?',
    answer: '“If $a$, then $b$”, or “$a$ implies $b$”.',
  }, async (ctx) => {
    ctx.say();
    const ins = ctx.insets, cx = midX(ins, ctx.size.w), legY2 = S.legY2, gap = S.gap, symH = S.symH, legH = S.legH;
    const c = (k, t) => `\\textcolor{${k}}{${t}}`;
    const tex = (s, y) => new Label(s, { space: 'hud', at: [cx, y], size: ctx.narrow ? 19 : 24, z: 30 });
    const l1 = tex(`\\text{if }${c(K.hyp, 'a')}\\text{, then }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH / 2);
    const l2 = tex(`${c(K.hyp, 'a')}\\text{ implies }${c(K.con, 'b')}`, legY2 + legH / 2 + gap + symH * 1.5);
    // the letters of the big a → b fly down into the first reading; the arrow's words, "if" and ", then", come in around them
    const from = new Label(S.bigSpec[0], Object.assign({}, S.bigSpec[1], { at: S.bigSpec[1].at.slice() })); // a copy of the big a → b: the big one stays
    ctx.scene.add(from);
    await ctx.play(TransformMatchingTex(from, l1, { runTime: 1.3 }));
    await ctx.play(Write(l2));
  });

  // 10 -----------------------------------------------------------------
  beat('mars', {
    learn: 'Each half of the ad sits in a gray box. Tap the box with the conclusion, then press the arrow at right (check).',
    teach: 'Tap the boxed half that is the conclusion.',
    ask: 'Which part of the airline’s ad is the conclusion?',
    answer: '“It will come as news to you.” The hypothesis is “life is discovered on Mars.”',
  }, async (ctx) => {
    ctx.say('Another old ad, this one from the airline Qantas. It is an if-then too, with the word “then” left out.', 'Another ad: an if-then too.');
    await wipe(ctx);
    // the same kind of stand-in page as the first ad: a frame, the headline inside it, and gray lines for the small print.
    // The headline sits a little lower than a plain sentence, to leave room for the frame above it; the small print starts
    // below the spot where "hypothesis" and "conclusion" are written after the reveal.
    const ins = ctx.insets, ui = ctx.uiScale, top = ins.top + 14 + 18 * ui;
    const it = sentence(ctx, { a: 'life is discovered on Mars', b: 'it will come as news to you', colors: { a: K.hyp, b: K.con }, form: 'plain', text: 'If {a}, {b}.' },
      { white: true, at: [midX(ins, ctx.size.w), top] });
    S.it = it;
    const hb = it.bounds();
    const [page, ...print] = adPage(ctx, { x: hb.x, y: top, w: hb.w, h: hb.h }, top + hb.h + 52 * ui);
    await ctx.play(Create(page, { runTime: 0.8 }));
    await ctx.play(it.show(), LaggedStart(print.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.2 }));
    const w = it.askPart();
    ctx.say();
    await ctx.ask(w, { default: 'a' });
    ctx.say(w.draft === 'b'
      ? 'Yes: the conclusion is “it will come as news to you”, what follows if the hypothesis, life on Mars, is true.'
      : 'Not quite. Blue marks the conclusion, the part that follows: “it will come as news to you”. Life on Mars is the hypothesis.',
    'Hypothesis teal, conclusion gold.');
    await revealPart(ctx, w, 'b');
    const lg = legend(ctx, top + hb.h + 26 * ui, undefined, it);
    await ctx.play(Transform(it.phrase('a'), { color: K.hyp }, { runTime: 0.8 }), Transform(it.phrase('b'), { color: K.con }, { runTime: 0.8 }));
    await ctx.play(LaggedStart(lg.map((m) => Write(m)), { lagRatio: 0.5 }));
  });

  // 11 -----------------------------------------------------------------
  beat('ozarks', {
    learn: 'A new if-then. The *Ozarks* are a hilly part of the United States, so anyone who lives there lives in that country.',
    teach: 'A new if-then: the Ozarks.',
    ask: 'What are the hypothesis and the conclusion?',
    answer: 'Hypothesis: “you live in the Ozarks”. Conclusion: “you live in the United States”.',
  }, async (ctx) => {
    ctx.tint(TINT.ozarks);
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
  // How to draw an if-then is found, not announced: one circle per half, drawn apart (the obvious try); a dot from the Ozarks
  // shows that try is wrong; the question where the teal circle must go; and only then the teal circle slides inside the gold one.
  const OZ = [{ id: 'b', label: 'people in the United States', color: K.con }, { id: 'a', label: 'people in the Ozarks', color: K.hyp }];
  const APART = { b: { c: [-0.5, 0], r: 1 }, a: { c: [1.08, -0.12], r: 0.48 } }; // units of R: the two circles side by side
  beat('draw-it', {
    learn: 'Can a drawing say this? Try one circle for each half: gold holds everyone in the United States, teal everyone in the Ozarks.',
    teach: 'One circle for each half of the sentence.',
    ask: 'What does each circle hold?',
    answer: 'The gold circle holds everyone who lives in the United States; the teal circle holds everyone who lives in the Ozarks.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.leg, { runTime: 0.5 }));
    const eu = tuck(LG.euler(ctx.scene, {
      circles: OZ.map((c, i) => Object.assign({}, c, ctx.narrow && i === 0 ? { angle: 90 } : {})),
      geom: APART, R, center: [0, 0], labelSize: ctx.narrow ? 12 : 16,
    }));
    S.eu = eu;
    ctx.frameNow(ctx.narrow ? REG.apartNarrow : REG.apart, { pad: 12, insets: { top: below(S.it, 8) } });
    await ctx.play(eu.show());
  });

  // 12b ----------------------------------------------------------------
  beat('apart', {
    learn: 'This white dot is someone who lives in the Ozarks. Drawn apart, the circles put that person outside the United States.',
    teach: 'A dot in the Ozarks lands outside gold.',
    ask: 'What is wrong with this drawing?',
    answer: 'It puts someone from the Ozarks outside the United States circle, but everyone in the Ozarks lives in the United States.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    // the dot rides with the teal circle when it moves
    const dot = new Dot(eu.anchor('a'), { r: 7, z: 50 });
    dot.addUpdater((m) => { m.p = eu.anchor('a'); });
    S.dot = dot;
    ctx.scene.add(dot);
    await ctx.play(FadeIn(dot, { runTime: 0.6 }));
    await ctx.play(Indicate(dot, { scale: 1.8, runTime: 0.7 }));
    await ctx.play(ShowPassingFlash(eu.circle('b'), { color: K.con, runTime: 1.2, strokeWidth: 6 }));
  });

  // 12c ----------------------------------------------------------------
  beat('where-teal', {
    learn: 'So where should the teal circle go, so that every dot inside it is inside the gold circle too? Think, then go on.',
    teach: 'Ask: where must the teal circle go?',
    ask: 'Where must the teal circle go, so that every point inside it is also inside the gold one?',
    answer: 'Wholly inside the gold circle.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(Indicate(eu.circle('a'), { scale: 1.08, runTime: 0.9 }));
    await ctx.wait(1.2);
  });

  // 13 -----------------------------------------------------------------
  beat('euler', {
    learn: 'Inside it. Watch the teal circle slide into the gold one: now the person from the Ozarks is inside the United States circle too.',
    teach: 'The teal circle slides inside the gold one.',
    ask: 'Why must the Ozarks circle sit inside the other one?',
    answer: 'Everyone who lives in the Ozarks lives in the United States, so every point of the small circle must be in the big one.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(eu.morph('nested'), frameOf(ctx, REG.eu, { top: below(S.it, 8) }, { runTime: 1.4 }));
    await ctx.play(ShowPassingFlash(eu.circle('b'), { color: K.con, runTime: 1.1, strokeWidth: 6 }));
  });

  // 14 -----------------------------------------------------------------
  // Every point, not just one: the learner drags the dot anywhere, and two lines under the circles say where it is.
  const where = (p) => {
    const inA = Math.hypot(p[0] + 0.28 * R, p[1] + 0.18 * R) <= 0.48 * R, inB = Math.hypot(p[0], p[1]) <= R;
    return { inA, inB, key: inA ? 'a' : inB ? 'b' : 'out' };
  };
  beat('walk-in', {
    learn: 'Drag the white dot anywhere: into teal, into gold only, outside both. The two lines under the circles follow it.',
    teach: 'Drag the white dot to each part.',
    ask: 'Can the dot be inside the teal circle but outside the gold one?',
    answer: 'No. Wherever it is inside teal, both lines say yes: the small circle lies wholly inside the big one.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, eu = S.eu, sz = ctx.narrow ? 14 : 17;
    const p0 = eu.anchor('a');
    sc.remove(S.dot);
    const w = (S.drag = W.dragPoint(sc, p0.slice(), { bounds: [-1.38 * R, -1.02 * R, 1.38 * R, 1.12 * R], label: 'The white dot: drag it around the circles' }));
    const yn = (v) => (v ? 'yes' : 'no');
    // the second line sits one text height below the first (in world units), so the two never touch at any size or text scale
    const yA = ctx.narrow ? -4.7 : -4.5;
    const lineA = Text('', { at: [0, yA], size: sz, color: K.hyp, z: 30 });
    const lineB = Text('', { at: () => [0, yA - Math.max(0.65, (sz * ctx.uiScale * 1.45) / sc.cam.s)], size: sz, color: K.con, z: 30 });
    const show = (p) => {
      const r = where(p);
      lineA.setContent(`lives in the Ozarks: ${yn(r.inA)}`);
      lineB.setContent(`lives in the United States: ${yn(r.inB)}`);
      return r.key;
    };
    S.lines = [lineA, lineB];
    const seen = new Set([show(p0)]);
    if (ctx.rebuilding) { sc.add(lineA, lineB); w.lock(); return; }
    await ctx.play(AnimGroup([FadeIn(lineA, { runTime: 0.6 }), FadeIn(lineB, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    let told = false;
    w.on((v) => {
      seen.add(show(v));
      if (!told && seen.size >= 3) {
        told = true;
        ctx.say('Inside teal, both lines always say yes: no spot is inside teal but outside gold. The drawing says the if-then.', 'Inside teal is always inside gold.');
      }
      sc.requestRender();
      ctx.poke();
    });
    await ctx.explore({ done: () => seen.size >= 3 });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // 15 -----------------------------------------------------------------
  beat('euler-name', {
    learn: 'A drawing like this, one circle inside another, is an *Euler diagram* (say “OY-ler”), after the Swiss mathematician Leonhard Euler.',
    teach: 'This drawing is an Euler diagram.',
    ask: 'What is a drawing of one circle inside another called?',
    answer: 'An Euler diagram, named after Leonhard Euler, a Swiss mathematician who used such circles in the 1700s.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut([...S.lines, ...S.drag.mobs], { runTime: 0.6 }));
    S.euWord = txt(ctx, 'Euler diagram', [0, -R * 1.2 - 0.35], { size: ctx.narrow ? 17 : 20 });
    await ctx.play(Write(S.euWord));
  });

  // 16 -----------------------------------------------------------------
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

  // 17 -----------------------------------------------------------------
  beat('regions', {
    learn: 'The circles split the drawing into three *regions*: 1, inside both circles; 2, the gold ring, inside the big one only; 3, outside both.',
    teach: 'Three regions, numbered 1, 2, 3.',
    ask: 'Which region is inside the big circle but outside the small one?',
    answer: 'Region 2, the gold ring: people in the United States who don’t live in the Ozarks.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(FadeOut(S.euWord, { runTime: 0.6 }));
    // the region numbers sit at free spots: not on a circle's outline, not under a label
    const spot = { a: [-0.28 * R, 0.1 * R], b: [-0.28 * R, -0.83 * R], out: [-1.15 * R, -0.9 * R] };
    const nums = [['1', 'a'], ['2', 'b'], ['3', 'out']].map(([n, r]) => Text(n, Object.assign({ size: ctx.narrow ? 16 : 20, color: K.muted, z: 31 },
      ctx.narrow ? { at: spot[r] } : { at: eu.anchor(r), dy: -22 })));
    for (const m of nums) {
      await ctx.play(Write(m, { runTime: 0.5 }));
      await ctx.play(Indicate(m, { scale: 1.5, runTime: 0.6 }));
    }
  });

  // 18 -----------------------------------------------------------------
  beat('hidden', {
    learn: 'Not every if-then says “if”. Each of these two sentences makes an if-then promise in other words.',
    teach: 'Two sentences with no “if”.',
    ask: 'What does “All leap years have 366 days” promise about a year?',
    answer: 'If a year is a leap year, then it has 366 days.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w), size = sizeOf(ctx);
    const width = fit(ctx, { a: 'x', b: 'x' }, size, size).width;
    const lines = ['All leap years have 366 days.', 'No ghost has a shadow.'];
    const hs = lines.map((t) => W.measure(t, { size: size * ui, width }).h);
    const hI = LG.ifThen(ctx.scene, LEAP, { at: [0, 0], size, width }).bounds().h;
    const gap = 36 * ui, rows = [Math.max(hs[0], hI), hs[1]];
    const total = rows[0] + rows[1] + gap;
    const free = ctx.size.h - ins.bottom - ins.top;
    const y0 = ins.top + Math.max(8, (free - total) / 2);
    S.ys = [y0, y0 + rows[0] + gap];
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
    ctx.tint(TINT.leap);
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
    ], { size: ctx.narrow ? 15 : 17 });
    await ctx.play(w.show());
    ctx.say();
    await ctx.ask(w, { default: 'g2' });
    S.ghostW = w;
    ctx.say(w.draft === 'g1'
      ? 'Yes: if it’s a ghost, it has no shadow. The other turns it around: every shadowless thing would be a ghost.'
      : 'Blue marks the answer. Yours says every shadowless thing is a ghost, but a stone in the dark has no shadow and is no ghost.',
    'Ghost means no shadow.');
    await ctx.play(w.reveal('g1'));
    await ctx.play(Indicate(line, { scale: 1.06, runTime: 0.8 })); // a tail after the reveal: the sentence the right box rewrites
  });

  // 21 -----------------------------------------------------------------
  beat('ghost-circles', {
    learn: 'Ghosts sit inside “no shadow”: every ghost has none. The gold ring holds other shadowless things, like a stone in the dark.',
    teach: 'Ghosts inside “no shadow”.',
    ask: 'Which circle stands for the hypothesis?',
    answer: 'The small one, “ghosts”: the hypothesis is “a creature is a ghost”.',
  }, async (ctx) => {
    ctx.tint(TINT.ghost);
    ctx.say();
    const eu = euler(ctx, [{ id: 'b', label: 'things with no shadow', color: K.con }, { id: 'a', label: 'ghosts', color: K.hyp }]);
    S.eu = eu;
    const topIns = Math.ceil(14 + sizeOf(ctx) * ctx.uiScale * 1.6 + 8);
    await ctx.play(frameOf(ctx, plainRegion(ctx), { top: topIns, bottom: S.ghostW.inset().bottom + 28 * ctx.uiScale }));
    await ctx.play(eu.show());
    // on a phone the name goes right under the dot, inside the gold ring, clear of the arrow at the right edge
    const stone = ctx.narrow ? taxPerson(ctx, [0.62 * R, 0.05 * R], 'a stone', { below: true })
      : taxPerson(ctx, [0.62 * R, 0.05 * R], 'a stone in the dark', { lead: [1.1 * R, 0.05 * R] });
    ctx.scene.add(...stone);
    await ctx.play(FadeIn(stone, { runTime: 0.7 }));
    await ctx.play(Indicate(stone.find((m) => m instanceof Dot), { scale: 1.8, runTime: 0.7 }));
  });

  // 23a ----------------------------------------------------------------
  beat('if-middle', {
    learn: 'The Ozarks if-then, said in another order: now “if” sits in the middle. Watch which half turns teal.',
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
    // one size for the whole beat: the size at which the rearranged sentence, "If it is snowing, then it is cold outside.", fits on one line.
    // The sentence stands alone in the middle of the stage, with room above it for the check or cross.
    const full = 'If it is snowing, then it is cold outside.', ins = ctx.insets;
    const at = [midX(ins, ctx.size.w), ins.top + 14];
    // (one line on a phone too: a sentence on two lines would put the check or cross, drawn above the picked half, on the line above)
    const it = sentence(ctx, { a: 'it is snowing', b: 'it is cold outside', colors: { a: K.hyp, b: K.con }, form: 'b-if-a' },
      { white: true, fitSpec: { a: full, b: full }, at, size: ctx.narrow ? 19 : 26 });
    at[1] = ins.top + Math.max(40 * ctx.uiScale, (ctx.size.h - ins.top - ins.bottom - it.bounds().h) / 2);
    S.it = it;
    await ctx.play(it.show());
    const w = it.askPart({ markWrong: true });
    ctx.say();
    await ctx.ask(w, { default: 'b' });
    ctx.tint(TINT.snow); // only now, after the guess: "it is snowing" is teal in the words too, as on screen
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
    ctx.tint(TINT.texas);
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
    const lead = ctx.narrow ? null : sideLabel(eu);
    ctx.frameNow(ctx.narrow ? REG.euNarrowWide : plainRegion(ctx), { pad: 10, insets: { top: below(S.it, 6) } });
    if (lead) ctx.scene.add(lead);
    await ctx.play(eu.show(), ...(lead ? [Create(lead, { runTime: 1.2 })] : []));
  });

  // 26a ----------------------------------------------------------------
  beat('texas-shows', {
    learn: 'A diagram *shows* a sentence when the sentence is true for every person, wherever their dot sits. Next: three sentences to test.',
    teach: 'Shown: true wherever a dot sits.',
    ask: 'When does a diagram show a sentence?',
    answer: 'When the sentence is true for every person, wherever their dot sits in the diagram.',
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
    // on a phone the name goes under the circles, at the end of a line from the dot, clear of the arrow at the right edge
    const inRing = ctx.narrow ? taxPerson(ctx, [0.55 * R, -0.45 * R], 'lives elsewhere, pays none', { lead: [0.3 * R, -1.08 * R], below: true })
      : taxPerson(ctx, [0.62 * R, 0.05 * R], 'lives elsewhere, pays none', { lead: [1.1 * R, 0.05 * R] });
    ctx.scene.add(...inRing);
    await ctx.play(FadeIn(inRing, { runTime: 0.7 }));
    await ctx.play(Indicate(inRing[1], { scale: 1.8, runTime: 0.7 }));
  });

  // 29 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the ad. Its headline as circles: every day out of cars sits inside the days you get a rival’s car.',
    teach: 'The ad’s headline as an Euler diagram.',
    ask: 'Why does the teal circle sit inside the gold one?',
    answer: 'The promise says every day they are out of cars is a day you get a rival’s car.',
  }, async (ctx) => {
    ctx.tint(TINT.ad);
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
  // the hook's answer: the promise speaks only about the teal circle; outside it, it promises nothing
  beat('only-teal', {
    learn: 'So when does the promise apply? Only on days out of cars, inside teal. On any other day it promises nothing at all.',
    teach: 'The promise covers teal days only.',
    ask: 'What does the ad promise on a day the company still has cars?',
    answer: 'Nothing: the promise applies only on days it is out of cars, the teal circle. On those days it puts you inside gold.',
  }, async (ctx) => {
    ctx.say();
    const eu = S.eu;
    await ctx.play(eu.shade('a', K.hyp));
    await ctx.play(ShowPassingFlash(eu.circle('a'), { color: K.hyp, runTime: 1.0, strokeWidth: 6 }));
    const note = txt(ctx, ctx.narrow ? 'outside teal: no promise' : 'outside teal, the promise says nothing', [0, -R * 1.2 - 0.4], { color: K.muted, size: ctx.narrow ? 15 : 17 });
    await ctx.play(Write(note));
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
    learn: 'What to keep from this lesson: the two parts of an if-then, when it promises something, and how to draw it.',
    teach: 'What to keep: if-then statements.',
    ask: 'When does an if-then statement promise its conclusion?',
    answer: 'Only when its hypothesis is true, like the ad, whose promise applies only on a day the company is out of cars.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const A = `[${K.hyp}|a]`, B = `[${K.con}|b]`;
    const items = [
      `A conditional statement: if ${A}, then ${B}, written ${A} → ${B}, where ${A} is the hypothesis and ${B} the conclusion.`,
      '“If” marks the hypothesis, wherever it sits in the sentence.',
      `It promises ${B} only when ${A} is true.`,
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
