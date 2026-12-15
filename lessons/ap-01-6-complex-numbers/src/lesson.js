// "Complex Numbers": the opening quote, then the beats, written for someone meeting the ideas for the first time: a quadratic
// whose formula needs √−16, a real line on which x² − 6x + 13 never reaches 0, the new number i with i² = −1, and arithmetic
// with a + bi that keeps every old rule. One idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (stuck) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white numbers, signs, the real line and settled results; gold every real part (the a of
// a + bi); pink every imaginary part with its i (the bi); violet (periwinkle) the exponent of a power of i; lavender the value
// x² − 6x + 13 beside x on the line (only there, where no complex number is on stage); gray notes, the "never reached" brace,
// struck candidates and the "× i" arcs. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // boxes that hold only a formula are drawn larger: a small i or exponent must read at a glance
  const optSize = (ctx, items) => (!items.every((it) => it.tex) ? sz(ctx, 17, 15) : sz(ctx, 22, items.some((it) => it.text.length > 18) ? 17 : 20));
  // short boxes stay in one row on a phone too, when the row fits between the Back and Continue zones at this mode's type size
  // (W.options' own padding and gaps); otherwise they stack there
  const rowFits = (ctx, items, size) => {
    const u = ctx.uiScale, w = items.reduce((t, it) => t + W.measure(it.text, { tex: !!it.tex, size: size * u }).w + 24 * u, 0) + 10 * u * (items.length - 1);
    return w <= ctx.size.w - ctx.insets.left - ctx.insets.right - 24;
  };
  const options = (ctx, items, o = {}) => {
    const size = optSize(ctx, items), short = items.length <= 2 || items.every((it) => it.text.length <= 7);
    return W.options(ctx.scene, items, Object.assign({ size, layout: short && (!ctx.narrow || rowFits(ctx, items, size)) ? 'row' : 'auto' }, o));
  };
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  // a power of i with its exponent violet
  const ip = (n) => `i^{${vio(n)}}`;
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['real part', 'imaginary part', 'i² = −1', '−6', '3 ± 2i', 'x² − 6x + 13'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure. A beat with a
  // card on a short stage (a phone held sideways) starts its lines higher, so the card at the bottom has the room (S.lift).
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  // A short stage (a phone held sideways) writes its lines smaller, as a phone does.
  const short = (ctx) => ctx.narrow || ctx.size.h < 450;
  const topEqs = (ctx, o = {}) => {
    S.lift = o.card && ctx.size.h < 600 ? (ctx.size.h < 450 ? 0.04 : 0.06) : null;
    return CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: short(ctx) ? 24 : 30, gap: short(ctx) ? 8 : 12, offset: { top: () => (S.lift ?? 0.22) * ctx.size.h } }, o));
  };
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // A worked chain that stays on screen: each step writes "= new" after the line instead of replacing it, so the whole working
  // is there at rest. wrap starts a new line "= new" under another (at most three lines in all), its glyphs flying from the line
  // above; swap rewrites the last term in place (only where a phone has no room). Marks on a line a step rewrites leave with it.
  const wrapLine = (eq, fromId, id, tex, o = {}) => Succession([
    eq.add('\\,', { id, runTime: 0.01 }).anim,
    eq.replace(id, tex, { extra: [fromId, ...(o.extra || [])], key: o.key || [], runTime: o.runTime ?? 1.2 }),
  ]);
  function chainOf(eq, id, ...first) {
    const lines = [{ id, parts: first, cont: false }];
    const texOf = (l) => (l.cont ? '= ' : '') + l.parts.join(' = ');
    const headOf = (l) => ((l.cont ? '= ' : '') + l.parts.slice(0, -1).map((p) => `${p} = `).join('')).trim();
    return {
      add: (o = {}) => eq.add(texOf(lines[0]), Object.assign({}, o, { id })).anim,
      last: () => lines[lines.length - 1].id,
      step(tex, o = {}) {
        const l = lines[lines.length - 1], rt = o.runTime ?? 1.2;
        if (o.wrap) {
          const nl = { id: o.wrap, parts: [tex], cont: true };
          lines.push(nl);
          return wrapLine(eq, l.id, o.wrap, texOf(nl), Object.assign({}, o, { runTime: rt }));
        }
        const last = l.parts[l.parts.length - 1], head = headOf(l);
        l.parts = [...l.parts, tex];
        const key = [...(head ? [[head, head]] : []), [null, `${last} =`], ...(o.key || [])];
        return eq.replace(l.id, texOf(l), { key, extra: o.extra || [], runTime: rt });
      },
      swap(tex, o = {}) {
        const l = lines[lines.length - 1], head = headOf(l);
        l.parts = [...l.parts.slice(0, -1), tex];
        return eq.replace(l.id, texOf(l), { key: [...(head ? [[head, head]] : []), ...(o.key || [])], extra: o.extra || [], runTime: o.runTime ?? 1.2 });
      },
    };
  }
  // a chain step that goes on the same line on a wide stage and on a new line ("= …") on an upright phone
  const stepOr = (ctx, ch, tex, wrapId, o = {}) => ch.step(tex, ctx.narrow ? Object.assign({}, o, { wrap: wrapId }) : o);
  // a struck candidate: a gray slash across its own glyphs only, so the gray note after it on the line stays readable
  const strikeFrag = (ctx, eq, id, frag) => {
    const g = eq.glyph(id, frag), u = ctx.uiScale;
    const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 2.5, z: 41, attrs: { 'data-ap': 'strike' } });
    m.addUpdater(() => { const r = g(), p = 5 * u; m.pts = [[r.x - p, r.y + r.h * 0.72], [r.x + r.w + p, r.y + r.h * 0.28]]; });
    return Create(m, { runTime: 0.6 });
  };
  // a guess's boxes under the lines of a beat with no figure
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  // complex numbers in the lesson's colors: the real part gold, the imaginary part (with its i and sign) pink
  const Z = (a, b) => `${gold(a)} ${pink(b)}`;

  const CARD_CX = { name: 'Complex numbers', text: '$i$ is a number with ${i^2 = -1}.$ A complex number is ${a + bi}$ with $a$, $b$ real: $a$ is its real part and $b$ its imaginary part. Two complex numbers are equal when both parts are equal.' };
  const CARD_NEG = { name: 'Square roots of negative numbers', text: 'For ${r > 0}{:}$ ${\\sqrt{-r} = i\\sqrt{r}}.$ The two square roots of $-r$ are $i\\sqrt{r}$ and ${-i\\sqrt{r}}.$ Write the $i$ in front: $i\\sqrt{3}$, not $\\sqrt{3}\\,i$.' };
  // the product formula may break after its "=" on a narrow card
  const CARD_ARITH = { name: 'Arithmetic with complex numbers', text: 'Add or subtract the real parts and the imaginary parts. Multiply like binomials, then use ${i^2 = -1}{:}$ $(a + bi)(c + di) = (ac - bd) + (ad + bc)i.$' };
  const CARD_CONJ = { name: 'Complex conjugate', text: 'The conjugate of ${z = a + bi}$ is ${\\overline{z} = a - bi}.$ Their product is a real number: ${(a + bi)(a - bi)} = {a^2 + b^2}.$' };
  // on an upright phone the cards' long names do not fit, and the multiply card leaves out its general formula (in teaching
  // mode its larger type would cover the last line of working)
  const NARROW_CARDS = new Map([[CARD_NEG, { name: 'Roots of negatives' }],
    [CARD_ARITH, { name: 'Complex arithmetic', text: 'Add or subtract the real parts and the imaginary parts. Multiply like binomials, then use ${i^2 = -1}.$' }]]);
  const cardFor = (ctx, c) => (ctx.narrow && NARROW_CARDS.has(c) ? Object.assign({}, c, NARROW_CARDS.get(c)) : c);
  // the card from Exponents and Radicals, with the clause this lesson takes back and, on a line of its own, the amended one
  const CARD_ROOTS = { name: 'Properties of roots', text: '${\\sqrt[n]{ab} = \\sqrt[n]{a}\\,\\sqrt[n]{b}},$ ${\\sqrt[n]{a/b} = \\sqrt[n]{a}/\\sqrt[n]{b}},$ and ${\\sqrt{a^2} = \\lvert a \\rvert}.$ (Whenever the roots exist.)$\\\\$For square roots, only when ${a, b \\ge 0}.$' };

  // ================================================================== the hook: the formula gets stuck
  const HOOK = 'x^2 - 6x + 13 = 0';
  // the formula's lines: x = (6 ± √(36 − 52))/2 = (6 ± √−16)/2 on one line, or two on an upright phone
  async function stuckLines(ctx) {
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(HOOK, { id: 'q' }).anim);
    await ctx.play(wrapLine(S.eq, 'q', 'f', 'x = \\dfrac{6 \\pm \\sqrt{36 - 52}}{2}', { key: [['6', '6']], runTime: 1.4 }));
    const fc = chainOf(S.eq, 'f', 'x = \\dfrac{6 \\pm \\sqrt{36 - 52}}{2}');
    await ctx.play(stepOr(ctx, fc, '\\dfrac{6 \\pm \\sqrt{-16}}{2}', 'f2', { runTime: 1.2 }));
    S.rootLine = ctx.narrow ? 'f2' : 'f';
  }
  // a gray question mark rises over √−16 (on an upright phone, where the lines sit close, just right of its line)
  function riseQ(ctx) {
    const g = S.eq.glyph(S.rootLine, '-16'), u = ctx.uiScale, id = S.rootLine;
    const at = ctx.narrow ? () => { const r = S.eq.rect(id); return [r.x + r.w + 16 * u, r.y + r.h / 2]; } : () => { const r = g(); return [r.x + r.w / 2, r.y - 20 * u]; };
    S.q = new Label('?', { space: 'hud', at, size: ctx.narrow ? 28 : 34, color: K.muted, z: 20 });
    return FadeIn(S.q, { runTime: 0.6, shift: [0, 14 * u] });
  }

  beat('stuck', {
    learn: 'Solve x² − 6x + 13 = 0 with the quadratic formula and you reach √−16. No real number squared gives −16.',
    teach: 'Watch the formula get stuck.',
    ask: 'Where does the quadratic formula get stuck on x² − 6x + 13 = 0?',
    answer: 'At √−16: the discriminant 36 − 52 is −16, and no real number has a negative square.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    await stuckLines(ctx);
    await ctx.play(riseQ(ctx));
  });

  const COUNT = [{ id: 'n0', text: 'None' }, { id: 'n1', text: 'One' }, { id: 'n2', text: 'Two' }];
  beat('count-guess', {
    learn: 'So how many solutions does x² − 6x + 13 = 0 have?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How many solutions does x² − 6x + 13 = 0 have?',
    answer: 'Held until the end: none among the real numbers, but two complex solutions, 3 + 2i and 3 − 2i.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const { g } = await ask(ctx, COUNT, 'n2');
    S.cGuess = g;
    ctx.say('Saved. First let\'s see why no real number works, and then what we can do about it.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== no real x works: the explore on the real line
  const L0 = FIG.line;
  const valsText = () => `values: ${S.vals.size} of ${L0.need}`;
  const NEVER_DONE = 'The lavender value never gets below 4. It is lowest at x = 3, and even there it\'s 4, not 0.';
  // the line with x on it and the value x² − 6x + 13 beside it (lavender, its name below so the two never touch)
  function lineParts(ctx) {
    S.L = AP.line(ctx.scene, { span: L0.span });
    S.vp = S.L.point('v', () => FIG.v(S.x), { side: 'below', name: 'x^2 - 6x + 13', color: K.lav });
    const seg = CH10.onSegment([L0.x0, 0], [L0.x1, 0], { snapT: L0.snap / (L0.x1 - L0.x0) });
    S.h = CH10.handle(ctx.scene, [S.x, 0], { id: 'x', label: 'x', labelDir: 90, project: seg, valueText: (p) => `x = ${CH10.num(Math.round(p[0] * 10) / 10)}` });
    S.h.on('change', (ev) => { S.x = ev.p[0]; });
  }
  beat('never-zero', {
    learn: 'Drag x along the line. Can you make x² − 6x + 13 land on 0?',
    teach: 'Drag the white dot on the line.',
    ask: 'Can a real x make x² − 6x + 13 equal 0?',
    answer: 'No: its smallest value is 4, at x = 3, so it never reaches 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('x² − 6x + 13')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.x = L0.start;
    S.vals = new Set();
    S.ro = readoutOf(ctx, [
      { id: 'x', tex: 'x', value: () => S.x, dp: 1 },
      { id: 'v', tex: 'x^2 - 6x + 13', value: () => FIG.v(S.x), dp: 1, color: K.lav },
    ]);
    S.count = counter(ctx, valsText());
    camNow(ctx, WD.line, ins(S.ro.inset(), counterIns(ctx)));
    lineParts(ctx);
    await ctx.play(S.L.show({ runTime: 0.8 }));
    S.h.on('release', () => {
      S.x = Math.round(S.h.p()[0] * 10) / 10;
      S.vals.add(S.x);
      S.count.setContent(valsText());
      Object.assign(ctx.store, { x: S.x, vals: [...S.vals] });
      if (S.vals.size >= L0.need) { try { ctx.say(NEVER_DONE, 'Never below 4: never 0.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.vp.show(), S.h.show(), S.ro.show(), FadeIn(S.count, { runTime: 0.4 })]));
    const done = () => S.vals.size >= L0.need;
    if (ctx.rebuilding) {
      if (ctx.store.vals) for (const v of ctx.store.vals) S.vals.add(v);
      if (ctx.store.x !== undefined) { S.x = ctx.store.x; S.h.setDraft([S.x, 0]); }
      S.count.setContent(valsText());
      if (done()) ctx.say(NEVER_DONE, 'Never below 4: never 0.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.vals.size });
    S.h.lock();
    await moveOn(ctx);
  });

  beat('why-never', {
    learn: 'x² − 6x + 13 = (x − 3)² + 4. A real square is never negative, so the left side is at least 4. It can\'t be 0.',
    teach: 'Read the brace under the line.',
    ask: 'Why is x² − 6x + 13 never 0 for a real x?',
    answer: 'It equals (x − 3)² + 4; a real square is at least 0, so the sum is at least 4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('x² − 6x + 13')]);
    ctx.say();
    S.h.lock();
    S.eq = topEqs(ctx, { maxNarrow: 2 });
    const x0 = S.x;
    await ctx.play(AnimGroup([S.ro.hide(), FIG.fade(S.count, 0.4), cam(ctx, WD.line, S.eq.inset(), 0.8),
      anim(1, (t) => S.h.setDraft([x0 + (3 - x0) * t, 0]), E.rate.smooth)]));
    const wc = chainOf(S.eq, 'w', lav('x^2 - 6x + 13'));
    await ctx.play(wc.add());
    await ctx.play(wc.step('x^2 - 6x + 9 + 4', { key: [['x^2 - 6x', 'x^2 - 6x']] }));
    await ctx.play(wc.step('(x - 3)^2 + 4', { wrap: 'w2', key: [['+ 4', '+ 4']] }));
    S.gap = S.L.brace('gap', 0, 4, { side: 'below', color: K.muted, label: '\\text{never reached}', gap: 62 });
    await ctx.play(S.gap.show());
  });

  // ================================================================== a new number, i
  beat('invent-i', {
    learn: 'So we invent a number i with i² = −1. A complex number is a + bi: a is its real part, b its imaginary part.',
    teach: 'Read the card.',
    ask: 'What is i, and what is a complex number?',
    answer: 'i is a number with i² = −1. A complex number is a + bi with a and b real: a is the real part, b the imaginary part.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('i² = −1'), TG('real part'), TP('imaginary part')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const size = sz(ctx, 40, 32), ls = sz(ctx, 16, 14), texI = `${pink('i')}^2 = -1`, texZ = `${gold('a')} \\quad + \\quad ${pink('bi')}`;
    // on a phone the card can be tall: the two lines go up until they and the braces' names end 8 px above it
    let card = null;
    const top = () => {
      const u = ctx.uiScale, base = (S.lift ?? 0.22) * ctx.size.h;
      if (!card) return base;
      const need = W.measure(texI, { tex: true, size: size * u }).h + 8 * u + W.measure(texZ, { tex: true, size: size * u }).h
        + 19 * u + W.measure('\\text{imaginary part}', { tex: true, size: ls * u }).h;
      return Math.max(0, Math.min(base, card.rect().y - 8 * u - need - (ctx.scene.baseInsets?.top || 0) - 8 * u));
    };
    S.eq = topEqs(ctx, Object.assign({ size, card: true }, ctx.narrow ? { offset: { top } } : {}));
    card = cardOf(ctx, CARD_CX, true);
    await ctx.play(S.eq.add(texI, { id: 'i', runTime: 1 }).anim);
    await ctx.play(S.eq.add(texZ, { id: 'z' }).anim);
    const tags = [AP.sym.brace(S.eq, 'z', ['a', 0], ['a', 0], { color: K.muted, label: '\\text{real part}', size: ls }),
      AP.sym.brace(S.eq, 'z', ['b', 0], ['b', 0], { color: K.muted, label: '\\text{imaginary part}', size: ls })];
    await ctx.play(LaggedStart(tags.map((b) => b.show()), { lagRatio: 0.4 }));
    await ctx.play(card.show());
  });

  const PARTS = [{ id: 'm7', text: '−7' }, { id: 'm7i', text: '−7i' }, { id: 'p4', text: '4' }];
  const PARTS_SAY = {
    m7: 'Right: the imaginary part is the real number b in a + bi, here −7. The i is not part of it.',
    m7i: '−7i is the imaginary term. The imaginary part is just its number, b = −7, a real number.',
    p4: '4 is the real part. The imaginary part is the number in front of i: −7.',
  };
  beat('parts-guess', {
    learn: 'What is the imaginary part of 4 − 7i?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the real and imaginary parts of 4 − 7i?',
    answer: 'The real part is 4 and the imaginary part is −7; both parts of a complex number are real numbers.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('imaginary part')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { size: sz(ctx, 44, 34) });
    await ctx.play(S.eq.add(Z('4', '- 7i'), { id: 'z' }).anim);
    const { w, g } = await ask(ctx, PARTS, 'm7');
    ctx.say(PARTS_SAY[g] || PARTS_SAY.m7, 'Imaginary part −7: a real number.');
    await ctx.play(w.reveal('m7'));
  });

  // the table: each number writes, then its two parts fly out of it to their places
  beat('parts', {
    learn: '5i has real part 0: it\'s pure imaginary. −9 has imaginary part 0: every real number is a complex number too.',
    teach: 'Read the table row by row.',
    ask: 'What are the parts of 5i and of −9?',
    answer: '5i: real part 0, imaginary part 5 (a pure imaginary number). −9: real part −9, imaginary part 0 (a real number is a complex number with b = 0).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('real part'), TP('imaginary part')]);
    ctx.say();
    await wipe(ctx, 0.5);
    const P = FIG.parts, ns = sz(ctx, 26, 24);
    const fly = (lab, from, runTime = 0.8) => { const to = lab.at; lab.at = from; return AnimGroup([FadeIn(lab, { runTime: 0.3 }), anim(runTime, (t) => { lab.at = lerp2(from, to, t); }, E.rate.smooth)]); };
    const rows = [];
    if (ctx.narrow) {
      camNow(ctx, WD.partsTall);
      // the imaginary column ends just inside the Continue zone, whatever the type's scale: its widest label ("imaginary −7")
      // is about 5.9 em; it keeps clear of the real column's widest label ("real −3/4", about 3.3 em)
      const T = P.tall, c = ctx.scene.cam, u = ctx.uiScale, ps = 18;
      const imX = Math.max(c.toWorld([ctx.size.w - ctx.insets.right - 6 * u, 0])[0] - (5.9 * ps * u) / c.s, T.dx + (3.6 * ps * u) / c.s);
      P.rows.forEach((r, k) => {
        const y = T.rows[k];
        rows.push({ num: wl(r.tex, [0, y], ns, K.text, { align: 'left' }),
          re: wl(`\\text{real } {${r.re}}`, [T.dx, y - T.dy], ps, K.gold, { align: 'left' }),
          im: wl(`\\text{imaginary } {${r.im}}`, [imX, y - T.dy], ps, K.pink, { align: 'left' }) });
      });
    } else {
      camNow(ctx, WD.parts);
      const T = P.wide;
      const heads = [['\\text{number}', K.text], ['\\text{real part}', K.gold], ['\\text{imaginary part}', K.pink]].map(([t, c], j) => wl(t, [T.cols[j], T.head], 16, c));
      await ctx.play(LaggedStart(heads.map((h) => Write(h, { runTime: 0.4 })), { lagRatio: 0.3 }));
      P.rows.forEach((r, k) => {
        const y = T.rows[k];
        rows.push({ num: wl(r.tex, [T.cols[0], y], ns), re: wl(r.re, [T.cols[1], y], ns, K.gold), im: wl(r.im, [T.cols[2], y], ns, K.pink) });
      });
    }
    for (const r of rows) {
      await ctx.play(Write(r.num, { runTime: 0.5 }));
      const from = r.num.at.slice();
      await ctx.play(AnimGroup([fly(r.re, from), fly(r.im, from, 1)]));
    }
  });

  // ================================================================== square roots of negative numbers
  const SOLVE = [{ id: 'p5i', text: '5i' }, { id: 'm5', text: '−5' }, { id: 'p25i', text: '25i' }];
  const SOLVE_SAY = {
    p5i: 'Right: (5i)² = 25i² = 25 · (−1) = −25, and −25 + 25 = 0.',
    m5: '(−5)² = 25, not −25: a real square is never negative. Try 5i: (5i)² = 25i² = −25.',
    p25i: '(25i)² = 625i² = −625. We need a square of −25: (5i)² = 25i² = −25.',
  };
  beat('solve-guess', {
    learn: 'Which of these is a solution of x² + 25 = 0?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which number solves x² + 25 = 0?',
    answer: '5i, because (5i)² = 25i² = −25 (and so does −5i).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add('x^2 + 25 = 0', { id: 'q' }).anim);
    const { w, g } = await ask(ctx, SOLVE, 'p5i');
    ctx.say(SOLVE_SAY[g] || SOLVE_SAY.p5i, 'x = 5i: its square is −25.');
    await ctx.play(w.reveal('p5i'));
    await ctx.play(wrapLine(S.eq, 'q', 'q2', 'x^2 = -25', { key: [['x^2', 'x^2']] }));
  });

  beat('two-roots', {
    learn: 'Like 25, −25 has two square roots: 5i and −5i. We call 5i the principal one and write √−25 = 5i.',
    teach: 'Read the card.',
    ask: 'What are the square roots of −25, and what does √−25 mean?',
    answer: '5i and −5i, since each squares to 25i² = −25; √−25 means the principal one, 5i = i√25.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { card: true });
    const card = cardOf(ctx, cardFor(ctx, CARD_NEG), true);
    const ac = chainOf(S.eq, 'a', `(${pink('5i')})^2`);
    await ctx.play(ac.add());
    await ctx.play(ac.step('25i^2', { runTime: 1 }));
    await ctx.play(AnimGroup([ac.step('-25', { runTime: 1 }), S.eq.note('i^2 = -1', { id: 'n', near: 'a' }).anim]));
    await ctx.play(S.eq.add(`(${pink('-5i')})^2 = 25i^2 = -25`, { id: 'b' }).anim);
    await ctx.play(card.show());
  });

  // ================================================================== adding, subtracting, multiplying
  const A1 = `(${Z('2', '+ 6i')})`, A2 = `(${Z('5', '- 3i')})`;
  beat('add', {
    learn: 'To add, add the real parts and add the imaginary parts: (2 + 6i) + (5 − 3i) = 7 + 3i.',
    teach: 'Watch gold and pink gather.',
    ask: 'What is (2 + 6i) + (5 − 3i)?',
    answer: '7 + 3i: real parts 2 + 5 = 7, imaginary parts 6 − 3 = 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(`${A1} + ${A2}`, { id: 'a' }).anim);
    // the gold parts gather on the left, the pink ones on the right
    const B = `= (${gold('2 + 5')}) + ${pink('(6 - 3)i')}`;
    await ctx.play(wrapLine(S.eq, 'a', 'b', B, { runTime: 1.4 }));
    await ctx.play(stepOr(ctx, chainOf(S.eq, 'b', B), blue('7 + 3i'), 'b2', { runTime: 1 }));
  });

  const SUB = [{ id: 'r', text: '-3 + 9i', tex: true }, { id: 'w', text: '-3 + 3i', tex: true }, { id: 'w2', text: '3 - 9i', tex: true }];
  const SUB_SAY = {
    r: 'Right: 2 − 5 = −3, and 6i − (−3i) = 9i. The minus reaches both parts of 5 − 3i.',
    w: 'That keeps the −3i. Subtracting −3i adds 3i: the imaginary part is 6 + 3 = 9.',
    w2: 'That\'s (5 − 3i) − (2 + 6i), the other order. Subtraction keeps its order: −3 + 9i.',
  };
  beat('subtract-guess', {
    learn: 'Now subtract: what is (2 + 6i) − (5 − 3i)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (2 + 6i) − (5 − 3i)?',
    answer: '−3 + 9i: subtract the real parts (2 − 5) and the imaginary parts (6 − (−3)).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(`${A1} - ${A2}`, { id: 'a' }).anim);
    const { w, g } = await ask(ctx, SUB, 'r');
    ctx.say(SUB_SAY[g] || SUB_SAY.r, '−3 + 9i: the minus reaches both parts.');
    await ctx.play(w.reveal('r'));
    // the minus reaches both parts of 5 − 3i: arcs from it to 5 and to −3i, then each sign flips
    const arcs = [['5', 0.35], ['3i', 0.5]].map(([f, bend]) => AP.sym.arrow(S.eq, { id: 'a', frag: '-', nth: 0 }, { id: 'a', frag: f, nth: 0 }, { bend }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(wrapLine(S.eq, 'a', 'b', `= (${gold('2 - 5')}) + ${pink('(6 + 3)i')}`, { runTime: 1.4 }));
    await ctx.play(stepOr(ctx, chainOf(S.eq, 'b', `= (${gold('2 - 5')}) + ${pink('(6 + 3)i')}`), blue('-3 + 9i'), 'b2', { runTime: 1 }));
  });

  const MUL = [{ id: 'r', text: '28 + 24i', tex: true }, { id: 'w1', text: '-8 + 24i', tex: true }, { id: 'w2', text: '10 - 18i', tex: true }];
  const MUL_SAY = {
    r: 'Right: 10 − 6i + 30i − 18i², and −18i² = +18. So 28 + 24i.',
    w1: 'Close, but −18i² is −18 · (−1) = +18, not −18. That makes the real part 10 + 18 = 28.',
    w2: 'Parts don\'t multiply part by part. Every term times every term: 10 − 6i + 30i − 18i² = 28 + 24i.',
  };
  beat('multiply-guess', {
    learn: 'Multiply them like binomials. What is (2 + 6i)(5 − 3i)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (2 + 6i)(5 − 3i)?',
    answer: '28 + 24i: FOIL gives 10 − 6i + 30i − 18i², and i² = −1 turns −18i² into +18.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { card: true, maxNarrow: 5 });
    await ctx.play(S.eq.add(`${A1}${A2}`, { id: 'm' }).anim);
    const { w, g } = await ask(ctx, MUL, 'r');
    S.mW = w;
    ctx.say(MUL_SAY[g] || MUL_SAY.r, '28 + 24i: −18i² is +18.');
    await ctx.play(w.reveal('r'));
  });

  beat('multiply', {
    learn: 'Every term times every term, as with binomials. The only new step: i² = −1, so −18i² becomes +18.',
    teach: 'Follow the four arcs.',
    ask: 'How do you multiply two complex numbers?',
    answer: 'Like two binomials (FOIL), then replace i² with −1 and gather the real parts and the imaginary parts.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('i² = −1')]);
    ctx.say();
    await ctx.play(S.mW.hide());
    const card = cardOf(ctx, cardFor(ctx, CARD_ARITH), true);
    // F 2·5, O 2·(−3i) above the line; I 6i·5, L 6i·(−3i) below it
    const arcs = [[['2', 0], ['5', 0], 'above', 0.45, 'F'], [['2', 0], ['3i', 0], 'above', 0.3, 'O'], [['6i', 0], ['5', 0], 'below', 0.3, 'I'], [['6i', 0], ['3i', 0], 'below', 0.45, 'L']]
      .map(([a, b, sd, bend, lab]) => AP.sym.arrow(S.eq, { id: 'm', frag: a[0], nth: a[1] }, { id: 'm', frag: b[0], nth: b[1] }, { side: sd, bend, color: K.muted, label: `\\text{${lab}}` }));
    // a blank row under the product keeps the I and L arcs clear of the next line
    await ctx.play(S.eq.note('\\rule{0pt}{1.1em}', { id: 'gap', near: 'm' }).anim);
    for (const a of arcs) await ctx.play(a.show());
    const T1 = `${gold('10')} ${pink('- 6i')} ${pink('+ 30i')}`;
    await ctx.play(wrapLine(S.eq, 'm', 'm2', `= ${T1} ${gold('- 18i^2')}`, { runTime: 1.4 }));
    const mc = chainOf(S.eq, 'm2', `= ${T1} ${gold('- 18i^2')}`);
    const swapped = `${T1} ${gold('+ 18')}`;
    await ctx.play(AnimGroup([ctx.narrow ? mc.swap(`= ${swapped}`) : mc.step(swapped), S.eq.note('i^2 = -1', { id: 'n', near: 'm2' }).anim]));
    await ctx.play(wrapLine(S.eq, 'm2', 'm3', `= ${blue('28 + 24i')}`, { runTime: 1.2 }));
    await ctx.play(card.show());
  });

  // ================================================================== powers of i: the loop
  const LP = FIG.loop;
  const stackTex = (list) => list.map((n) => ip(n)).join(',\\ ');
  // a small arrowhead at the end of a world path, in screen px so it keeps its size
  const arrowHead = (ctx, pts) => {
    const m = E.Poly([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: K.muted, fillOpacity: 1, z: 6 });
    m.addUpdater(() => {
      const a = pts[pts.length - 2], b = pts[pts.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, L = (9 * ctx.uiScale) / ctx.scene.cam.s, Wd = (5 * ctx.uiScale) / ctx.scene.cam.s;
      m.pts = [b, [b[0] - ux * L - uy * Wd, b[1] - uy * L + ux * Wd], [b[0] - ux * L + uy * Wd, b[1] - uy * L - ux * Wd]];
    });
    return m;
  };
  function loopParts(ctx) {
    const P = {};
    P.spots = LP.spots.map((s) => wl(s.tex, s.p, sz(ctx, 30, 24)));
    P.arcs = LP.arcs.map((a) => E.Poly(a.pts, { stroke: K.muted, width: 2, z: 5 }));
    P.heads = LP.arcs.map((a) => arrowHead(ctx, a.pts));
    P.times = LP.arcs.map((a) => wl('\\times i', a.label, sz(ctx, 16, 14), K.muted));
    S.ptr = S.ptr ?? 0;
    P.dot = new E.Dot(LP.at(S.ptr), { r: 6, z: 12, style: { fill: K.text, stroke: 'none', width: 0 } });
    P.dot.addUpdater((m) => { m.p = LP.at(S.ptr); });
    P.stacks = [null, null, null, null];
    S.lp = P;
    return P;
  }
  const loopShow = (P) => LaggedStart([LaggedStart(P.spots.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }),
    AnimGroup([Create(P.arcs, { runTime: 0.8 }), FadeIn(P.heads, { runTime: 0.8 })]), LaggedStart(P.times.map((l) => FadeIn(l, { runTime: 0.3 })), { lagRatio: 0.2 }),
    FadeIn(P.dot, { runTime: 0.3 })], { lagRatio: 0.6 });
  // spot k's stack shows these exponents: made the first time, rewritten after
  const setStack = (ctx, k, list) => {
    const P = S.lp, s = LP.spots[k];
    if (!P.stacks[k]) {
      P.stacks[k] = ctx.narrow ? wl(stackTex(list), LP.narrowStack[k], 15, K.text) : wl(stackTex(list), s.stackAt, 18, K.text, { align: s.align });
      return FadeIn(P.stacks[k], { runTime: 0.3 });
    }
    P.stacks[k].setContent(stackTex(list));
    return Indicate(P.stacks[k], { runTime: 0.4, scale: 1.15 });
  };

  beat('powers', {
    learn: 'Multiplying by i again and again: i, then i² = −1, i³ = −i, i⁴ = 1, and around again. The powers repeat every 4.',
    teach: 'Watch the dot go around twice.',
    ask: 'What are i, i², i³, i⁴, and what comes next?',
    answer: 'i, −1, −i, 1; then i⁵ = i again, because i⁴ = 1. The powers of i repeat in fours.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx, { maxNarrow: 3, align: 'center', size: sz(ctx, 28, 22) });
    S.ptr = 0;
    S.loopBox = ctx.narrow ? WD.loopNarrow : WD.loop;
    camNow(ctx, S.loopBox, ctx.narrow ? {} : { right: Math.round(300 * ctx.uiScale) });
    const P = loopParts(ctx);
    await ctx.play(loopShow(P));
    for (let k = 1; k <= 8; k++) {
      await ctx.play(anim(0.6, (t) => { S.ptr = k - 1 + t; }, E.rate.smooth));
      await ctx.play(setStack(ctx, k % 4, LP.stack(k)[k % 4]));
    }
  });

  const POW = [{ id: 'm1', text: '−1' }, { id: 'p1', text: '1' }, { id: 'mi', text: '−i' }];
  const POW_SAY = {
    m1: 'Right: 28 steps is 7 full turns, back at 1. Two more steps land on −1.',
    p1: 'Even powers alternate: i² = −1, i⁴ = 1. 30 is 28 + 2, and i²⁸ = 1, so i³⁰ = i² = −1.',
    mi: 'That\'s i³, three steps past a full turn. 30 = 28 + 2: two steps, so −1.',
  };
  beat('power-guess', {
    learn: 'Where does the dot land after 30 steps? What is i³⁰?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is i³⁰?',
    answer: '−1: i³⁰ = (i⁴)⁷ · i² = 1 · (−1). Divide the exponent by 4 and use the remainder.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = options(ctx, POW);
    await ctx.play(AnimGroup([S.eq.add(ip(30), { id: 'p' }).anim, cam(ctx, S.loopBox, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm1' });
    ctx.say(POW_SAY[g] || POW_SAY.m1, 'i³⁰ = i² = −1.');
    await ctx.play(w.reveal('m1'));
    const p0 = S.ptr;
    await ctx.play(anim(2.4, (t) => { S.ptr = p0 + (30 - p0) * t; }, E.rate.smooth));
    await ctx.play(setStack(ctx, 2, LP.stack(8, [30])[2]));
    const pc = chainOf(S.eq, 'p', ip(30));
    await ctx.play(pc.step(`${ip(28)} \\cdot ${ip(2)}`));
    await ctx.play(pc.step(`(${ip(4)})^{${vio(7)}} \\cdot ${ip(2)}`, { wrap: 'p2' }));
    await ctx.play(pc.step(`1 \\cdot (-1) = ${blue('-1')}`, { wrap: 'p3' }));
  });

  // ================================================================== conjugates and division
  const C1 = `(${Z('3', '+ 4i')})`, C2 = `(${Z('3', '- 4i')})`;
  const CONJ = [{ id: 'r', text: '25', tex: true }, { id: 'w1', text: '-7', tex: true }, { id: 'w2', text: '9 - 16i', tex: true }];
  const CONJ_SAY = {
    r: 'Right: the i-terms cancel, −12i + 12i = 0, and −16i² = +16. So 9 + 16 = 25, a real number.',
    w1: 'That\'s 9 − 16, as if i² were +1. Here −16i² = +16, so 9 + 16 = 25.',
    w2: 'Every term times every term: 9 − 12i + 12i − 16i². The middle terms cancel, and −16i² = 16: 25.',
  };
  beat('conj-guess', {
    learn: '3 + 4i and 3 − 4i differ only in the sign of i. What is their product?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (3 + 4i)(3 − 4i)?',
    answer: '25: it is 3² − (4i)² = 9 − 16i² = 9 + 16, a real number.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { card: true });
    await ctx.play(S.eq.add(`${C1}${C2}`, { id: 'c' }).anim);
    const { w, g } = await ask(ctx, CONJ, 'r');
    S.cjW = w;
    ctx.say(CONJ_SAY[g] || CONJ_SAY.r, '25: a real number.');
    await ctx.play(w.reveal('r'));
  });

  beat('conjugate', {
    learn: '3 − 4i is the conjugate of 3 + 4i. As (A + B)(A − B) = A² − B², their product is a² + b², always a real number.',
    teach: 'Read the card.',
    ask: 'Why is a complex number times its conjugate always real?',
    answer: '(a + bi)(a − bi) = a² − (bi)² = a² − b²i² = a² + b², with no i left.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.cjW.hide());
    const card = cardOf(ctx, CARD_CONJ, true);
    const cc = chainOf(S.eq, 'c', `${C1}${C2}`);
    await ctx.play(AnimGroup([cc.step(`${gold('3')}^2 - (${pink('4i')})^2`, { runTime: 1.2 }), S.eq.note('(A + B)(A - B) = A^2 - B^2', { id: 'n', near: 'c' }).anim]));
    await ctx.play(cc.step('9 - 16i^2', { wrap: 'c2' }));
    await ctx.play(cc.step('9 + 16', { runTime: 1 }));
    await ctx.play(cc.step(blue('25'), { runTime: 0.8 }));
    await ctx.play(S.eq.add(`(${gold('a')} + ${pink('bi')})(${gold('a')} - ${pink('bi')}) = ${gold('a')}^2 + ${pink('b')}^2`, { id: 'g' }).anim);
    await ctx.play(card.show());
  });

  const DQ = `\\dfrac{${Z('4', '+ 3i')}}{${Z('1', '+ 2i')}}`;
  const DIV = [{ id: 'c', text: '1 - 2i', tex: true }, { id: 's', text: '1 + 2i', tex: true }, { id: 'i', text: 'i', tex: true }];
  const DIV_SAY = {
    c: 'Right: the conjugate. (1 + 2i)(1 − 2i) = 1² + 2² = 5, a real number.',
    s: '(1 + 2i)² = −3 + 4i still has an i. The conjugate 1 − 2i gives 1² + 2² = 5.',
    i: '(1 + 2i) · i = −2 + i, still with an i. The conjugate 1 − 2i gives the real 5.',
  };
  beat('divide-guess', {
    learn: 'To divide, we want no i in the bottom. Multiply top and bottom by what?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What do you multiply top and bottom of (4 + 3i)/(1 + 2i) by?',
    answer: 'The conjugate of the bottom, 1 − 2i, because (1 + 2i)(1 − 2i) = 5 is real.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { maxNarrow: 4 });
    await ctx.play(S.eq.add(DQ, { id: 'd' }).anim);
    const { w, g } = await ask(ctx, DIV, 'c');
    S.dW = w;
    ctx.say(DIV_SAY[g] || DIV_SAY.c, 'The conjugate 1 − 2i.');
    await ctx.play(w.reveal('c'));
  });

  beat('divide', {
    learn: 'Like clearing a root from a denominator: the bottom becomes 5, the top 10 − 5i, and (10 − 5i)/5 = 2 − i.',
    teach: 'Watch the bottom turn real.',
    ask: 'What is (4 + 3i)/(1 + 2i)?',
    answer: '2 − i: times (1 − 2i)/(1 − 2i), the top is 4 − 8i + 3i − 6i² = 10 − 5i and the bottom 5. Check: (2 − i)(1 + 2i) = 4 + 3i.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.dW.hide());
    const dc = chainOf(S.eq, 'd', DQ);
    const cj = `(${Z('1', '- 2i')})`;
    await ctx.play(stepOr(ctx, dc, `\\dfrac{(${Z('4', '+ 3i')})${cj}}{(${Z('1', '+ 2i')})${cj}}`, 'd1', { runTime: 1.4 }));
    await ctx.play(AnimGroup([dc.step(`\\dfrac{${Z('10', '- 5i')}}{5}`, { wrap: 'd2' }), S.eq.note('1^2 + 2^2 = 5', { id: 'n', near: 'd2' }).anim]));
    await ctx.play(dc.step(blue('2 - i'), { runTime: 1 }));
  });

  // ================================================================== a rule that breaks: √a · √b
  const RQ = '\\sqrt{-4}\\cdot\\sqrt{-9}';
  const ROOT = [{ id: 'm6', text: '−6' }, { id: 'p6', text: '6' }, { id: 'i6', text: '6i' }];
  const ROOT_SAY = {
    m6: 'Right: √−4 = 2i and √−9 = 3i, so the product is 6i² = −6.',
    p6: 'That multiplies under one root first: √36 = 6. But √−4 = 2i and √−9 = 3i, and 2i · 3i = 6i² = −6.',
    i6: '2i · 3i has two i\'s: 6i², and i² = −1. So −6.',
  };
  beat('root-guess', {
    learn: 'What is √−4 · √−9?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is √−4 · √−9?',
    answer: '−6: 2i · 3i = 6i² = −6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { card: true });
    await ctx.play(S.eq.add(RQ, { id: 'r' }).anim);
    const { w, g } = await ask(ctx, ROOT, 'm6');
    S.rW = w;
    ctx.say(ROOT_SAY[g] || ROOT_SAY.m6, '2i · 3i = 6i² = −6.');
    await ctx.play(w.reveal('m6'));
  });

  // the old clause of the roots card turns gray and struck (S.cs.strike, 0 to 1); the amended clause fades in (S.cs.amend)
  function amendCard(card) {
    const lab = card.mobs[card.mobs.length - 1];
    S.cs = { strike: 0, amend: 0 };
    lab.addUpdater(() => {
      const el = lab.el;
      if (!el) return;
      const kids = [...el.children], i0 = kids.findIndex((s) => s.textContent === '(Whenever');
      if (i0 < 0) return;
      const g = (a) => `rgba(136, 136, 136, ${a})`;
      kids.forEach((s, j) => {
        if (j < i0) return;
        if (j < i0 + 7) {
          s.style.color = S.cs.strike > 0 ? E.lerpColor(K.text, K.muted, S.cs.strike) : '';
          s.style.textDecoration = S.cs.strike > 0.3 ? 'line-through' : '';
        } else s.style.color = g(S.cs.amend);
      });
    });
  }
  beat('confess', {
    learn: 'I have to confess: I said √a · √b = √(ab) whenever the roots exist. √−4 exists, and the rule fails: −6, not 6.',
    teach: 'Compare the two results.',
    ask: 'Why doesn\'t √a · √b = √(ab) work for √−4 · √−9?',
    answer: 'The rule holds when a, b ≥ 0. With both negative, √−4 · √−9 = 2i · 3i = −6, while √36 = 6. Write each root as i√r first.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('−6')]);
    ctx.say();
    await ctx.play(S.rW.hide());
    const card = cardOf(ctx, CARD_ROOTS, true);
    amendCard(card);
    const rc = chainOf(S.eq, 'r', RQ);
    await ctx.play(rc.step(`${pink('2i')} \\cdot ${pink('3i')}`));
    await ctx.play(stepOr(ctx, rc, '6i^2', 'r2', { runTime: 1 }));
    await ctx.play(rc.step(blue('-6'), { runTime: 0.8 }));
    await ctx.play(S.eq.add(`${gray('\\sqrt{(-4)(-9)} = \\sqrt{36} = 6')} \\;${gray('\\ne')}\\; ${blue('-6')}`, { id: 's' }).anim);
    await ctx.play(card.show());
    await ctx.play(anim(0.8, (t) => { S.cs.strike = t; }));
    await ctx.play(anim(0.6, (t) => { S.cs.amend = t; }));
  });

  beat('mixed', {
    learn: 'So take i out of each root first: √−2 = i√2, √−9 = 3i. Then multiply as usual: 5√2 + 5i√2.',
    teach: 'Watch i come out first.',
    ask: 'What is (√8 − √−2)(1 + √−9)?',
    answer: '5√2 + 5i√2: write it as (2√2 − i√2)(1 + 3i) = 2√2 + 6i√2 − i√2 − 3i²√2 = 5√2 + 5i√2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { maxNarrow: 4 });
    const X0 = '(\\sqrt{8} - \\sqrt{-2})(1 + \\sqrt{-9})';
    const X1 = `(${gold('2\\sqrt{2}')} ${pink('- i\\sqrt{2}')})(${gold('1')} ${pink('+ 3i')})`;
    const xc = chainOf(S.eq, 'x', X0);
    await ctx.play(xc.add());
    await ctx.play(stepOr(ctx, xc, X1, 'x1', { runTime: 1.4 }));
    await ctx.play(S.eq.note('\\text{take out } i \\text{ first}', { id: 'n', near: ctx.narrow ? 'x1' : 'x' }).anim);
    // on an upright phone a fourth line takes the problem's place (three lines at most)
    const out = ctx.narrow ? [S.eq.remove('x')] : [];
    await ctx.play(AnimGroup([xc.step(`${gold('2\\sqrt{2}')} ${pink('+ 6i\\sqrt{2}')} ${pink('- i\\sqrt{2}')} ${gold('- 3i^2\\sqrt{2}')}`, { wrap: 'x2', runTime: 1.4 }), ...out]));
    await ctx.play(xc.step(blue('5\\sqrt{2} + 5i\\sqrt{2}'), { wrap: 'x3' }));
  });

  // ================================================================== complex solutions come in conjugate pairs
  const PAIR = [{ id: 'c', text: '-2 - 3i', tex: true }, { id: 'n', text: '2 - 3i', tex: true }, { id: 's', text: '2 + 3i', tex: true }];
  const PAIR_SAY = {
    c: 'Right: the conjugate. The quadratic formula gives −2 ± 3i: the same real part, opposite imaginary parts.',
    n: 'That flips both signs. The ± in the formula sits only in front of the root, so only 3i flips: −2 − 3i.',
    s: 'That changes the real part. Both solutions share the real part −2; the other is −2 − 3i.',
  };
  beat('pair-guess', {
    learn: 'One solution of x² + 4x + 13 = 0 is −2 + 3i. What is the other?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If −2 + 3i solves x² + 4x + 13 = 0, what is the other solution?',
    answer: '−2 − 3i, its conjugate: x = (−4 ± √−36)/2 = −2 ± 3i.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add('x^2 + 4x + 13 = 0', { id: 'q' }).anim);
    await ctx.play(S.eq.add(`\\text{one solution: } ${Z('{-2}', '+ 3i')}`, { id: 'o' }).anim);
    const { w, g } = await ask(ctx, PAIR, 'c');
    S.pW = w;
    ctx.say(PAIR_SAY[g] || PAIR_SAY.c, 'The other one is −2 − 3i.');
    await ctx.play(w.reveal('c'));
  });

  beat('pairs', {
    learn: 'A negative discriminant gives √ of a negative: ± an imaginary number. So the two solutions are conjugates.',
    teach: 'Watch ± make two answers.',
    ask: 'Why are the complex solutions of a quadratic with real coefficients conjugates?',
    answer: 'The formula gives −b/(2a) ± √(b² − 4ac)/(2a); when b² − 4ac < 0 the second part is imaginary, so the two solutions differ only in its sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.pW.hide(), S.eq.remove('o')]));
    const P0 = 'x = \\dfrac{-4 \\pm \\sqrt{16 - 52}}{2}';
    await ctx.play(wrapLine(S.eq, 'q', 'p', P0, { runTime: 1.4 }));
    const pc = chainOf(S.eq, 'p', P0);
    await ctx.play(stepOr(ctx, pc, '\\dfrac{-4 \\pm \\sqrt{-36}}{2}', 'p2', { runTime: 1.2 }));
    // on an upright phone the equation gives its place to the fourth line (three lines at most)
    const out = ctx.narrow ? [S.eq.remove('q')] : [];
    await ctx.play(AnimGroup([pc.step(`\\dfrac{${gold('-4')} ${pink('\\pm 6i')}}{2}`, { wrap: 'p3' }), ...out]));
    await ctx.play(pc.step(blue('-2 \\pm 3i'), { runTime: 1 }));
    await ctx.play(Indicate(S.eq.line('p3'), { runTime: 0.8, scale: 1.08 }));
  });

  // ================================================================== your turn
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. Write (7 + i)/(1 − i) in the form a + bi.',
    teach: 'Type the answer, then press Check.',
    ask: 'Write (7 + i)/(1 − i) as a + bi.',
    answer: '3 + 4i: times (1 + i)/(1 + i), the top is 7 + 7i + i + i² = 6 + 8i and the bottom 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Write (7 + i)/(1 − i) in the form a + bi.', answer: '3+4i', vars: [], complex: true, form: ['exact', 'aPlusBi'],
      keys: { drop: ['x', 'π', '√', '^'], add: ['i'] },
      hints: [['7-i', 'That divides part by part, but a quotient mixes the parts. Multiply top and bottom by 1 + i.'],
        ['4+4i', 'Check i²: the top is (7 + i)(1 + i) = 7 + 8i + i², and i² = −1, so it’s 6 + 8i.']],
      fallback: 'Multiply top and bottom by the conjugate of the bottom, 1 + i. The bottom becomes 1² + 1² = 2.',
    }));
    // the quotient asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label('\\dfrac{7 + i}{1 - i}', { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 34 : 44, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: '7 − i divides part by part: 7 by 1, and 1 by −1. Multiply back: (7 − i)(1 − i) = 6 − 8i, not 7 + i. 3 + 4i checks out.',
    teach: 'Compare the two products.',
    ask: 'Why is (7 + i)/(1 − i) not 7 − i?',
    answer: 'Dividing complex numbers doesn\'t work part by part: (7 − i)(1 − i) = 6 − 8i, not 7 + i. The conjugate method gives 3 + 4i, and (3 + 4i)(1 − i) = 7 + i.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(`(7 - i)(1 - i) = 6 - 8i \\quad ${gray('\\text{not } 7 + i')}`, { id: 'w' }).anim);
    await ctx.play(strikeFrag(ctx, S.eq, 'w', '(7 - i)(1 - i) = 6 - 8i'));
    const rc = chainOf(S.eq, 'r', `(${Z('3', '+ 4i')})(${Z('1', '- i')})`);
    await ctx.play(rc.add());
    await ctx.play(rc.step('3 - 3i + 4i - 4i^2'));
    await ctx.play(stepOr(ctx, rc, blue('7 + i'), 'r2', { runTime: 1 }));
  });

  // ================================================================== the hook again
  const RESOLVE_SAY = {
    n2: 'You picked Two: right. No real number works, but two complex numbers do: 3 + 2i and its conjugate 3 − 2i.',
    n0: 'You picked None: right for the real numbers. With i there are two: (6 ± 4i)/2 = 3 ± 2i, a conjugate pair.',
    n1: 'You picked One, but the ± gives two different numbers: (6 ± 4i)/2 is 3 + 2i and 3 − 2i, a conjugate pair.',
  };
  beat('resolve', {
    learn: 'x = (6 ± 4i)/2 = 3 ± 2i. No real number works, but two complex numbers do: 3 + 2i and its conjugate 3 − 2i.',
    teach: 'Compare your guess with the blue.',
    ask: 'How many solutions does x² − 6x + 13 = 0 have, and what are they?',
    answer: 'Two complex solutions, 3 + 2i and 3 − 2i (none real). If you said none, you were right about the real numbers; with i, every quadratic has solutions.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('3 ± 2i')]);
    ctx.say();
    S.eq = topEqs(ctx, { maxNarrow: 4 });
    const w = (S.cW = options(ctx, COUNT));
    w.setDraft(S.cGuess); w.lock();
    const R0 = 'x = \\dfrac{6 \\pm \\sqrt{-16}}{2}';
    const rc = chainOf(S.eq, 'r', R0);
    await ctx.play(rc.add());
    await ctx.play(stepOr(ctx, rc, `\\dfrac{${gold('6')} ${pink('\\pm 4i')}}{2}`, 'r2', { runTime: 1.2 }));
    await ctx.play(rc.step(blue('3 \\pm 2i'), { wrap: 'r3' }));
    await ctx.play(S.eq.note('(3 + 2i)^2 - 6(3 + 2i) + 13 = 0', { id: 'n', near: rc.last() }).anim);
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.cGuess] || RESOLVE_SAY.n2, 'Two: 3 + 2i and 3 − 2i.');
    await ctx.play(w.reveal('n2'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'i is a number with i² = −1. A complex number a + bi has real part a and imaginary part b; real numbers are the ones with b = 0.',
    'Add, subtract and multiply like binomials, using i² = −1. To divide, multiply top and bottom by the bottom\'s conjugate.',
    '√−r = i√r: take out i before multiplying roots. A quadratic with a negative discriminant has two conjugate solutions.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'i² = −1 and complex numbers a + bi; arithmetic like binomials, with conjugates for division; square roots of negatives as i√r, which give every quadratic solutions in conjugate pairs.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // the next lesson's reservoir, in gray outline: the bank, the floor, the dam with its two gates, the water line
  beat('teaser', {
    learn: 'Next: turning words into equations. One spillway lowers a reservoir 1 foot in 3 hours, another in 6. Both open?',
    teach: 'Next: Modeling with Equations',
    ask: 'What question does the next lesson start from?',
    answer: 'How long two spillways that take 3 hours and 6 hours on their own need together, and how to write an equation that answers it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const R = FIG.resOf(ctx.narrow), ls = sz(ctx, 17, 13), st = { stroke: K.muted, width: 2, z: 5 };
    camNow(ctx, R.box);
    const rect = (b) => E.Poly(FIG.pts(b), Object.assign({ closed: true, fill: K.black, fillOpacity: 1 }, st));
    const bank = E.Poly(R.bank, st), floor = E.Line(R.floor[0], R.floor[1], st);
    const water = E.Line([R.bankX(R.level), R.level], [R.dam[0], R.level], st);
    const dam = rect(R.dam), gA = rect(R.gateA), gB = rect(R.gateB);
    const tx = (s) => `\\text{${s}}`;
    const lA = wl(tx('A: 3 h'), R.labA, ls, K.muted, { align: 'left' }), lB = wl(tx('B: 6 h'), R.labB, ls, K.muted, { align: 'left' });
    const tog = wl(tx('together: ?'), R.together, ls, K.muted, { valign: 'bottom' });
    await ctx.play(LaggedStart([Create([bank, floor], { runTime: 0.8 }), Create(dam, { runTime: 0.6 }), Create(water, { runTime: 0.5 }),
      Create([gA, gB], { runTime: 0.5 }), Write(lA, { runTime: 0.4 }), Write(lB, { runTime: 0.4 }), Write(tog, { runTime: 0.5 })], { lagRatio: 0.3 }));
  });

  root.LESSON = { title: 'Complex Numbers', beats, tint: [] };
})(window);
