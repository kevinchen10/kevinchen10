// "Algebraic Expressions": the opening quote, then the beats, written for someone meeting the ideas for the first time: like
// terms gather, products are the tiles of a rectangle, and factoring finds a rectangle's sides from its area. One idea per beat,
// a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from
// them. S holds what later beats reuse; the first real beat (field) resets it, so replaying the beats up to any step always
// rebuilds the same picture.
// Colors, for the whole lesson: white the first polynomial, tile labels, the field's outline and settled results; lavender the
// second polynomial being added or subtracted and the field's unmowed inner square; violet (periwinkle) every exponent; gold the
// across side of an area picture and its factor; pink the up side and its factor (a common factor wherever it is pulled out);
// gray notes, struck candidates and the corners counted twice. The learner's guess yellow, the truth blue; green and red only
// mean right and wrong.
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
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit. Boxes
  // that hold only a formula are drawn larger: a small exponent must read at a glance
  // (on a phone a long formula drops to 17 px, so its box never breaks it over two lines)
  const optSize = (ctx, items) => (!items.every((it) => it.tex) ? sz(ctx, 17, 15) : sz(ctx, 22, items.some((it) => it.text.length > 18) ? 17 : 20));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: optSize(ctx, items), layout: items.length <= 2 ? 'row' : 'auto' }, o));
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
  // every exponent violet: ^{…} and ^n become ^{\textcolor{violet}{…}}
  const ex = (t) => t.replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['degree', '2x³ − x² + 5x', '2x + 3', 'x + 4', '5x', 'x + 3', 'x − 3', 'x + 2', '900'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TV = (p) => [p, K.violet], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  const topEqs = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, offset: { top: () => 0.22 * ctx.size.h } }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // A worked chain that stays on screen: each step writes "= new" after the line instead of replacing it, so the whole working
  // is there at rest. The old last term morphs into the new one while a copy of it stays behind. wrapLine starts a new line
  // "= new" under another (at most three lines in all), its glyphs flying from the line above; swap rewrites the last term in
  // place. Marks (braces, arcs) on a line that a step rewrites leave with it; the beat shows them again on the new line.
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
  // a struck candidate: a gray slash across its own glyphs only, so the gray note after it on the line stays readable
  // (eqs.strike crosses the whole line). It stays while the line does; the lines it is used on are never rewritten.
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
  // a rectangle [x0, y0, x1, y1] as a closed path
  const rect = (b, o = {}) => E.Poly(FIG.pts(b), Object.assign({ closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0, z: 4 }, o));
  // a piece of area slides (and turns) from box a to box b, its label riding at its center
  const slide = (m, lab, a, b, turn, runTime = 1) => anim(runTime, (t) => {
    m.pts = FIG.slide(a, b, turn, t);
    if (lab) { const c0 = FIG.center(a), c1 = FIG.center(b); lab.at = [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t]; }
  }, E.rate.smooth);
  // a tile lights up: a white wash over its box comes and goes, and its label pulses
  const glow = (b, lab) => {
    const g = rect(b, { stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.28, z: 3 });
    return AnimGroup([Succession([FadeIn(g, { runTime: 0.35 }), E.FadeOut(g, { runTime: 0.45 })]), ...(lab ? [Indicate(lab, { runTime: 0.8, scale: 1.25 })] : [])]);
  };
  // the area pictures (AP.area), from the lesson's figures: tile (i, j) is across part i times up part j
  const areaOf = (ctx, f, o = {}) => AP.area(ctx.scene, Object.assign({ at: [0, 0], across: f.across, up: f.up, tile: (i, j) => f.tiles[i][j] }, o));
  const SIDES = (A) => [A.side('across', 0), A.side('across', 1), A.side('up', 0), A.side('up', 1)].filter(Boolean);

  const CARD_POLY = { name: 'Polynomial', text: ex('A sum of terms $a x^k$, each $k$ a whole number. Its degree is the highest power of $x$ with a nonzero coefficient.') };
  // each formula is one group with its comma inside, so a narrow card breaks lines only between formulas
  const CARD_SPP = { name: 'Special Product Formulas', text: ex('${(A + B)^2 = A^2 + 2AB + B^2},$ ${(A - B)^2 = A^2 - 2AB + B^2},$ and ${(A + B)(A - B) = A^2 - B^2}.$') };
  const CARD_SPF = { name: 'Special Factoring Formulas', text: ex('${A^2 - B^2 = (A - B)(A + B)}$ and ${A^2 \\pm 2AB + B^2 = (A \\pm B)^2}.$ Any expression may stand in for $A$ and $B$.') };

  // ================================================================== the hook: a strip mowed round a square field
  const FS = FIG.field.side, FW = FIG.field.strip;
  // the field's outline, its unmowed inner square (lavender) and the labels 50 ft (gold across, pink up) and 5 ft
  function fieldParts(ctx, letters = false) {
    const ls = sz(ctx, 17, 13), u = ctx.uiScale;
    S.fOut = rect([0, 0, FS, FS], { z: 6 });
    S.fIn = rect(FIG.inner(), { stroke: K.lav, width: 2, fill: K.muted, fillOpacity: 0.08, z: 5 });
    S.fAcross = wl(letters ? 'b' : '50\\text{ ft}', [FS / 2, 0], ls, K.gold, { dy: 14 * u });
    S.fUp = wl(letters ? 'b' : '50\\text{ ft}', [0, FS / 2], ls, K.pink, { align: 'right', dx: -8 * u });
    S.fStripL = wl(letters ? 'x' : '5\\text{ ft}', [FS / 2, FW / 2], sz(ctx, 15, 12), K.text);
  }
  // the mowed strip, all of it (white, 0.2)
  const stripFill = () => FIG.strip(4).map((b) => rect(b, { stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.2, z: 3 }));

  beat('field', {
    learn: 'A park mows a strip 5 feet wide around the edge of a square field 50 feet on a side. The middle stays wild for birds.',
    teach: 'Watch the mower go around the field.',
    ask: 'What does the picture show?',
    answer: 'A square field 50 ft on a side with a 5 ft strip mowed around its edge and an unmowed square in the middle.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    camNow(ctx, WD.field);
    fieldParts(ctx);
    await ctx.play(LaggedStart([Create(S.fOut, { runTime: 1 }), FadeIn(S.fIn, { runTime: 0.6 }), Write(S.fAcross, { runTime: 0.5 }), Write(S.fUp, { runTime: 0.5 })], { lagRatio: 0.35 }));
    S.mow = 0;
    S.strip = [0, 1, 2, 3].map((k) => {
      const m = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.2, z: 3 });
      m.addUpdater(() => { const r = FIG.strip(S.mow)[k]; m.pts = r ? FIG.pts(r) : [[0, 0], [0, 0], [0, 0], [0, 0]]; });
      return m;
    });
    ctx.scene.add(...S.strip);
    // our mower from above: a box ahead of its handle
    S.mower = [
      E.Poly(FIG.mower(0).box, { closed: true, stroke: K.text, width: 2, fill: K.black, fillOpacity: 1, z: 12 }),
      E.Poly(FIG.mower(0).handle, { closed: false, stroke: K.text, width: 2, z: 12 }),
    ];
    S.mower[0].addUpdater((m) => { m.pts = FIG.mower(S.mow).box; });
    S.mower[1].addUpdater((m) => { m.pts = FIG.mower(S.mow).handle; });
    await ctx.play(FadeIn(S.mower, { runTime: 0.3 }));
    await ctx.play(anim(3.2, (t) => { S.mow = 4 * t; }, E.rate.smooth));
    await ctx.play(AnimGroup([FIG.fade(S.mower, 0.4), Write(S.fStripL, { runTime: 0.5 })]));
  });

  const FIELD = [{ id: 'a900', text: '900 square feet' }, { id: 'a1000', text: '1000 square feet' }, { id: 'a250', text: '250 square feet' }];
  beat('field-guess', {
    learn: 'How many square feet does the mower cut each week?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the area of the 5 ft strip around a 50 ft square field?',
    answer: 'Held until the end of the lesson: 900 ft², which is 50² − 40², the whole field minus the unmowed middle.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.fW = options(ctx, FIELD));
    await ctx.play(cam(ctx, WD.field, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.fGuess = await ctx.ask(w, { default: 'a900' });
    ctx.say('Saved. We\'ll find a way to count it exactly, and check at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== polynomials: terms and degree
  beat('terms', {
    learn: 'A polynomial is a sum of terms like 4x³, −x², 7x and −2: a number times a whole-number power of x. The highest power, 3, is its degree.',
    teach: 'Read the card.',
    ask: 'What are the terms and the degree of 4x³ − x² + 7x − 2?',
    answer: 'The terms are 4x³, −x², 7x and −2; the degree is 3, the highest power of x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('degree')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = topEqs(ctx);
    const card = cardOf(ctx, CARD_POLY, true);
    await ctx.play(S.eq.add(ex('4x^3 - x^2 + 7x - 2'), { id: 't' }).anim);
    await ctx.play(S.eq.replace('t', ex('4x^3 \\quad -x^2 \\quad +7x \\quad -2'), { runTime: 1 }));
    const tags = [['4x^3', 0], ['-x^2', 0], ['7x', 0], ['-2', 0]].map(([f, n]) => AP.sym.brace(S.eq, 't', [f, n], [f, n], { color: K.muted, label: '\\text{term}', size: sz(ctx, 16, 13) }));
    await ctx.play(LaggedStart(tags.map((b) => b.show()), { lagRatio: 0.3 }));
    await ctx.play(card.show());
  });

  const DEG = [{ id: 'd5', text: '5' }, { id: 'd4', text: '4' }, { id: 'd0', text: '0' }];
  const DEG_SAY = {
    d5: 'Right: the highest power is x⁵, even though it isn\'t written first. In descending order: −x⁵ + 3x² + 2x + 9.',
    d4: '4 is the number of terms. The degree is the highest power: x⁵, so 5.',
    d0: 'The first term, 9, has degree 0, but the polynomial\'s degree is its highest power: 5.',
  };
  beat('degree-guess', {
    learn: 'What is the degree of 9 + 2x − x⁵ + 3x²?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the degree of 9 + 2x − x⁵ + 3x²?',
    answer: '5, the highest power of x; written in descending order it is −x⁵ + 3x² + 2x + 9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('degree')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(ex('9 + 2x - x^5 + 3x^2'), { id: 'd' }).anim);
    const { w, g } = await ask(ctx, DEG, 'd5');
    ctx.say(DEG_SAY[g] || DEG_SAY.d5, 'Degree 5: the highest power.');
    await ctx.play(w.reveal('d5'));
    await ctx.play(S.eq.add(ex('9 + 2x - x^5 + 3x^2'), { id: 'o', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('o', `= ${ex('-x^5 + 3x^2 + 2x + 9')}`, { key: [['-x^5', '-x^5'], ['3x^2', '3x^2'], ['2x', '2x'], ['9', '9']], runTime: 1.4 }));
  });

  // ================================================================== adding and subtracting
  const P1 = ex('x^3 + 4x^2 - 3x + 1'), P2 = lav(ex('2x^3 - x^2 + 5x'));
  // the two polynomials and the sign between them: one line 'a', or on a narrow stage two ('a', then 'a2' from the sign on), so
  // they keep a readable size; the working line 'b' takes its terms from them
  const PROB = (ctx) => (ctx.narrow ? ['a', 'a2'] : ['a']);
  const probLines = (ctx, op) => (ctx.narrow
    ? Succession([S.eq.add(`(${P1})`, { id: 'a' }).anim, S.eq.add(`${op} (${P2})`, { id: 'a2' }).anim])
    : S.eq.add(`(${P1}) ${op} (${P2})`, { id: 'a' }).anim);
  const BRACE_GAP = '\\rule{0pt}{1em}';
  beat('add', {
    learn: 'To add polynomials, gather like terms, the ones with the same power, and add their numbers: x³ + 2x³ = 3x³, 4x² − x² = 3x².',
    teach: 'Watch like terms slide together.',
    ask: 'What is (x³ + 4x² − 3x + 1) + (2x³ − x² + 5x)?',
    answer: '3x³ + 3x² + 2x + 1: like terms, with the same power of x, combine by the Distributive Property.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('2x³ − x² + 5x')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(probLines(ctx, '+'));
    await ctx.play(S.eq.add('=', { id: 'b', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('b', `= (${ex('x^3')} + ${lav(ex('2x^3'))}) + (${ex('4x^2')} ${lav(ex('- x^2'))}) + (-3x + ${lav('5x')}) + 1`,
      { key: [['=', '=']], extra: PROB(ctx), runTime: 1.4 }));
    const pw = ['x^3', 'x^2', 'x'];
    const br = [0, 1, 2].map((k) => AP.sym.brace(S.eq, 'b', ['(', k], [')', k], { label: ex(pw[k]), size: sz(ctx, 17, 14) }));
    await ctx.play(LaggedStart(br.map((b) => b.show()), { lagRatio: 0.3 }));
    await ctx.wait(0.4);
    // three lines at most: on a laptop the sum goes under the gathered line and its braces; on a phone the two problem lines
    // hold the top, so the sum takes the gathered line's place
    const SUM = `= ${blue('3x^{3} + 3x^{2} + 2x + 1')}`;
    // (a blank row keeps the braces' labels clear of the sum)
    await ctx.play(ctx.narrow ? S.eq.replace('b', SUM, { runTime: 1.2 }) : Succession([S.eq.note(BRACE_GAP, { id: 'gap', runTime: 0.01 }).anim, wrapLine(S.eq, 'b', 'b2', SUM)]));
  });

  const SUB = [{ id: 'r', text: '-x^3 + 5x^2 - 8x + 1', tex: true }, { id: 'w', text: '-x^3 + 3x^2 + 2x + 1', tex: true }];
  const SUB_SAY = {
    r: 'Right: the minus changes the sign of every term in the second polynomial before you gather like terms.',
    w: 'That changes only the first sign. The minus is −1 times the whole second polynomial: every term flips.',
  };
  beat('subtract-guess', {
    learn: 'Now subtract the same two. What is the difference?',
    teach: 'Tap one of the two boxes below.',
    ask: 'What is (x³ + 4x² − 3x + 1) − (2x³ − x² + 5x)?',
    answer: '−x³ + 5x² − 8x + 1: flip every sign in the second polynomial, then gather like terms.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('2x³ − x² + 5x')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(probLines(ctx, '-'));
    // the two long boxes stack on a phone
    const { w, g } = await ask(ctx, SUB, 'r', { layout: 'auto' });
    S.subW = w;
    ctx.say(SUB_SAY[g] || SUB_SAY.r, 'Every sign of the second one flips.');
    await ctx.play(w.reveal('r'));
  });

  beat('subtract', {
    learn: 'The minus reaches every term, as in the last lesson\'s −(a − b) = b − a: −x² becomes +x² and 5x becomes −5x. Then gather.',
    teach: 'Watch each lavender sign flip.',
    ask: 'Why does −x² become +x² here?',
    answer: 'Subtracting a polynomial is adding −1 times it, and −1 · (−x²) = +x²; every term of the second polynomial changes sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('2x³ − x² + 5x')]);
    ctx.say();
    await ctx.play(S.subW.hide());
    // the minus is the second one of line a, or the first of line a2 on a narrow stage
    const L2 = ctx.narrow ? 'a2' : 'a', mn = ctx.narrow ? 0 : 1, nx = ctx.narrow ? 0 : 1;
    const arcs = [['2x^3', 0], ['x^2', nx], ['5x', 0]].map(([f, n], k) => AP.sym.arrow(S.eq, { id: L2, frag: '-', nth: mn }, { id: L2, frag: f, nth: n }, { bend: 0.3 + 0.12 * k }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(S.eq.add('=', { id: 'b', runTime: 0.3 }).anim);
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()),
      S.eq.replace('b', `= ${P1} ${lav(ex('- 2x^3 + x^2 - 5x'))}`, { key: [['=', '=']], extra: PROB(ctx), runTime: 1.4 })]));
    await ctx.play(S.eq.replace('b', `= (${ex('x^3')} ${lav(ex('- 2x^3'))}) + (${ex('4x^2')} ${lav(ex('+ x^2'))}) + (-3x ${lav('- 5x')}) + 1`,
      { key: [['2x^3', '2x^3'], ['5x', '5x']], runTime: 1.4 }));
    // as in add: the difference under the gathered line on a laptop, in its place on a phone (three lines at most)
    const DIFF_ = `= ${blue('-x^{3} + 5x^{2} - 8x + 1')}`;
    await ctx.play(ctx.narrow ? S.eq.replace('b', DIFF_, { runTime: 1.2 }) : wrapLine(S.eq, 'b', 'b2', DIFF_));
  });

  // ================================================================== multiplying: the tiles of a rectangle
  const PQ = `${gold('(2x + 3)')}${pink('(x + 4)')}`;
  const PROD_TINT = () => [TG('2x + 3'), TP('x + 4')];
  beat('product-area', {
    learn: 'Multiplying two sums: a rectangle 2x + 3 across and x + 4 up has area (2x + 3)(x + 4), and it splits into four tiles.',
    teach: 'Find the rectangle\'s four tiles.',
    ask: 'How does a rectangle show (2x + 3)(x + 4)?',
    answer: 'Its sides are 2x + 3 and x + 4, so its area is the product; splitting the sides splits it into four tiles: 2x², 3x, 8x and 12.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, PROD_TINT());
    ctx.say();
    await wipe(ctx, 0.5);
    // three equation lines and, in foil, a blank row under the arcs; a little lower than usual, so foil's arcs above the
    // first line stay clear of the top bar
    S.eq = eqsOf(ctx, { maxNarrow: 4, offset: { top: () => 40 * ctx.uiScale } });
    camNow(ctx, WD.product, S.eq.inset());
    S.A = areaOf(ctx, FIG.product);
    await ctx.play(S.A.show({ runTime: 1.6 }));
    await ctx.play(S.eq.add('\\text{area}', { id: 'p', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('p', `\\text{area} = ${PQ}`, { key: [['\\text{area}', '\\text{area}']], extra: SIDES(S.A), runTime: 1.2 }));
  });

  const PG = [{ id: 'r', text: '2x^2 + 11x + 12', tex: true }, { id: 'w1', text: '2x^2 + 12', tex: true }, { id: 'w2', text: '2x^2 + 7x + 12', tex: true }];
  const PG_SAY = {
    r: 'Right: 2x² + 8x + 3x + 12, and the two x-tiles combine into 11x.',
    w1: 'That leaves out two tiles, 8x and 3x. All four count: 2x² + 11x + 12.',
    w2: '7 is 3 + 4, but the x-tiles are 2x · 4 = 8x and 3 · x = 3x: 11x in all.',
  };
  beat('product-guess', {
    learn: 'Add up the four tiles. What is (2x + 3)(x + 4)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (2x + 3)(x + 4)?',
    answer: '2x² + 11x + 12: the four tiles are 2x², 8x, 3x and 12, and 8x + 3x = 11x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, PROD_TINT());
    ctx.say();
    const w = (S.pW = options(ctx, PG));
    await ctx.play(cam(ctx, WD.product, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(PG_SAY[g] || PG_SAY.r, '2x² + 8x + 3x + 12 = 2x² + 11x + 12.');
    await ctx.play(w.reveal('r'));
  });

  const FOIL_GAP = '\\rule{0pt}{1.6em}';
  beat('foil', {
    learn: 'Each term of one factor times each term of the other: First, Outer, Inner, Last. FOIL is the four tiles, in order.',
    teach: 'Follow the arcs to the four tiles.',
    ask: 'What does FOIL stand for?',
    answer: 'First, Outer, Inner, Last: the four products of a term of the first binomial with a term of the second, one per tile.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.pW.hide(), cam(ctx, WD.product, S.eq.inset(), 0.6)]));
    const A = S.A, t = (i, j) => A.tile(i, j);
    // F 2x·x, O 2x·4, I 3·x, L 3·4: F and O above the line, I and L below
    const arcs = [
      [['2x', 0], ['x', 1], 'above', 0.45, 'F', [0, 0]], [['2x', 0], ['4', 0], 'above', 0.32, 'O', [0, 1]],
      [['3', 0], ['x', 1], 'below', 0.5, 'I', [1, 0]], [['3', 0], ['4', 0], 'below', 0.3, 'L', [1, 1]],
    ].map(([a, b, sd, bend, lab, tl]) => ({ arc: AP.sym.arrow(S.eq, { id: 'p', frag: a[0], nth: a[1] }, { id: 'p', frag: b[0], nth: b[1] }, { side: sd, bend, label: `\\text{${lab}}` }), tl }));
    for (const { arc, tl } of arcs) await ctx.play(AnimGroup([arc.show(), glow(t(...tl).region(), t(...tl).label)]));
    // the four arcs stay; a blank row keeps the two below the line clear of the sum
    await ctx.play(S.eq.note(FOIL_GAP, { id: 'gap', runTime: 0.01 }).anim);
    await ctx.play(S.eq.add('=', { id: 'q', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('q', ex('= 2x^2 + 8x + 3x + 12'), { key: [['=', '=']], extra: [t(0, 0).label, t(0, 1).label, t(1, 0).label, t(1, 1).label], runTime: 1.4 }));
    await ctx.play(AnimGroup([glow(t(0, 1).region(), t(0, 1).label), glow(t(1, 0).region(), t(1, 0).label)]));
    await ctx.play(wrapLine(S.eq, 'q', 'q2', `= ${blue('2x^{2} + 11x + 12')}`));
  });

  // the explore: x is any number
  const valsText = () => `values tried: ${S.vals.size} of ${FIG.slider.need}`;
  const ANYX_DONE = 'Every x gives the same number both ways: the product and the expanded form are equal for all x.';
  beat('any-x', {
    learn: 'Drag x and watch the rectangle change. Compare the two ways of computing its area.',
    teach: 'Drag the white dot along the slider.',
    ask: 'Is (2x + 3)(x + 4) = 2x² + 11x + 12 true for every x?',
    answer: 'Yes: it is the Distributive Property used twice, which holds for all real numbers; every value of x gives the same area both ways.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, PROD_TINT());
    await wipe(ctx, 0.5);
    ctx.say();
    const { x0, x1, snap, y, start, need } = FIG.slider;
    S.x = start;
    S.vals = new Set();
    S.ro = readoutOf(ctx, [
      { id: 'x', tex: 'x', value: () => S.x, dp: 1 },
      { id: 'prod', tex: PQ, value: () => FIG.prod(S.x), dp: 2 },
      { id: 'exp', tex: ex('2x^2 + 11x + 12'), value: () => FIG.expd(S.x), dp: 2 },
    ]);
    S.count = counter(ctx, valsText());
    camNow(ctx, WD.anyx, ins(S.ro.inset(), counterIns(ctx)));
    const P = FIG.product;
    S.A = areaOf(ctx, { across: [{ tex: '2x', len: () => 2 * S.x }, P.across[1]], up: [{ tex: 'x', len: () => S.x }, P.up[1]], tiles: P.tiles });
    S.track = E.Line([x0, y], [x1, y], { stroke: K.muted, width: 2, z: 3 });
    S.trackL = wl('x', [x0, y], sz(ctx, 17, 14), K.muted, { align: 'right', dx: -12 * ctx.uiScale });
    await ctx.play(AnimGroup([S.A.show({ runTime: 1.2 }), Create(S.track, { runTime: 0.6 }), Write(S.trackL, { runTime: 0.4 })]));
    const seg = CH10.onSegment([x0, y], [x1, y], { snapT: snap / (x1 - x0) });
    S.h = CH10.handle(ctx.scene, [S.x, y], { id: 'x', project: seg, valueText: (p) => `x = ${Math.round(p[0] * 10) / 10}` });
    S.h.on('change', (ev) => { S.x = ev.p[0]; });
    S.h.on('release', () => {
      S.x = Math.round(S.h.p()[0] * 10) / 10;
      S.vals.add(S.x);
      S.count.setContent(valsText());
      Object.assign(ctx.store, { x: S.x, vals: [...S.vals] });
      if (S.vals.size >= need) { try { ctx.say(ANYX_DONE, 'Same area both ways, for every x.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.vals.size >= need;
    if (ctx.rebuilding) {
      if (ctx.store.vals) for (const v of ctx.store.vals) S.vals.add(v);
      if (ctx.store.x !== undefined) { S.x = ctx.store.x; S.h.setDraft([S.x, y]); }
      S.count.setContent(valsText());
      if (done()) ctx.say(ANYX_DONE, 'Same area both ways, for every x.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.vals.size });
    S.h.lock();
    await moveOn(ctx);
  });

  // ================================================================== special products
  const SQ = [{ id: 'r', text: '4x^2 + 20x + 25', tex: true }, { id: 'w1', text: '4x^2 + 25', tex: true }, { id: 'w2', text: '2x^2 + 20x + 25', tex: true }];
  const SQ_SAY = {
    r: 'Right: it\'s (2x + 5)(2x + 5), four tiles: 4x², 10x, 10x and 25.',
    w1: 'That drops the two middle tiles. (2x + 5)² is a square with four tiles: 4x² + 20x + 25.',
    w2: '(2x)² is 4x², not 2x²: both the 2 and the x get squared. 4x² + 20x + 25.',
  };
  beat('square-guess', {
    learn: 'A square of a sum: what is (2x + 5)²?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (2x + 5)²?',
    answer: '4x² + 20x + 25: (2x)² + 2(2x)(5) + 5²; squaring a sum leaves two middle tiles, not none.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(ex('(2x + 5)^2'), { id: 's' }).anim);
    const { g, w } = await ask(ctx, SQ, 'r');
    ctx.say(SQ_SAY[g] || SQ_SAY.r, '(2x + 5)² = 4x² + 20x + 25.');
    await ctx.play(w.reveal('r'));
  });

  beat('square-area', {
    learn: 'The square has two equal middle tiles, so (A + B)² = A² + 2AB + B². Leaving them out is the classic mistake.',
    teach: 'Read the card.',
    ask: 'Why is (A + B)² = A² + 2AB + B² and not A² + B²?',
    answer: 'A square with side A + B splits into A², B² and two A-by-B rectangles; those two middle tiles give 2AB.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const card = cardOf(ctx, CARD_SPP, true);
    camNow(ctx, WD.square, ins(S.eq.inset(), card.inset()));
    const A = (S.A = areaOf(ctx, FIG.square)), t = (i, j) => A.tile(i, j);
    await ctx.play(A.show({ runTime: 1.4 }));
    const pc = chainOf(S.eq, 'p', `${gold('(2x + 5')}${gold(')')}^{${vio('2')}}`);
    await ctx.play(pc.add());
    await ctx.play(pc.step(`${gold('(2x + 5)')}${pink('(2x + 5)')}`, { runTime: 1 }));
    await ctx.play(AnimGroup([glow(t(1, 0).region(), t(1, 0).label), glow(t(0, 1).region(), t(0, 1).label)]));
    await ctx.play(pc.step(ex('4x^2 + 10x + 10x + 25'), { wrap: 'q', extra: [t(0, 0).label, t(1, 0).label, t(0, 1).label, t(1, 1).label], runTime: 1.4 }));
    await ctx.play(pc.step(blue('4x^{2} + 20x + 25'), { wrap: 'q2' }));
    await ctx.play(card.show());
  });

  beat('corner-cut', {
    learn: 'Cut a 3 by 3 corner from an x by x square: x² − 9 is left. Move one piece and it\'s a rectangle x + 3 by x − 3.',
    teach: 'Watch the leftover piece move.',
    ask: 'Why is (x + 3)(x − 3) = x² − 9?',
    answer: 'The L-shape left after cutting a 3 × 3 corner from an x × x square has area x² − 9, and it rearranges into an (x + 3)-by-(x − 3) rectangle. In general (A + B)(A − B) = A² − B².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x + 3'), TP('x − 3')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.cut, S.eq.inset());
    const C = FIG.cut, u = ctx.uiScale, ls = sz(ctx, 19, 15);
    const fill = { fill: K.text, fillOpacity: 0.12 };
    const low = rect(C.low, fill), high = rect(C.high, fill), corner = rect(C.corner, { stroke: K.muted, fill: K.muted, fillOpacity: 0.2, z: 5 });
    const xA = wl('x', [C.x / 2, 0], ls, K.text, { dy: 14 * u }), xU = wl('x', [0, C.x / 2], ls, K.text, { align: 'right', dx: -9 * u });
    const c3a = wl('3', [5.5, 7], ls, K.muted, { dy: -13 * u }), c3b = wl('3', [7, 5.5], ls, K.muted, { align: 'left', dx: 8 * u });
    const nine = wl('9', FIG.center(C.corner), ls, K.muted);
    await ctx.play(LaggedStart([Create([low, high], { runTime: 1 }), Create(corner, { runTime: 0.6 }), Write(xA, { runTime: 0.4 }), Write(xU, { runTime: 0.4 }),
      Write(c3a, { runTime: 0.4 }), Write(c3b, { runTime: 0.4 }), Write(nine, { runTime: 0.4 })], { lagRatio: 0.3 }));
    // the corner lifts away
    await ctx.play(AnimGroup([
      anim(0.9, (k) => { corner.pts = FIG.pts(FIG.shift(C.corner, 1.4 * k, 1.4 * k)); nine.at = FIG.center(FIG.shift(C.corner, 1.4 * k, 1.4 * k)); }, E.rate.smooth),
      Succession([E.Wait(0.4), FIG.fade([corner, nine, c3a, c3b], 0.6)]),
    ]));
    const L = (S.cutL = wl(ex('x^2 - 9'), FIG.center(C.low), ls, K.text));
    await ctx.play(AnimGroup([Write(L, { runTime: 0.6 }), S.eq.add(ex('x^2 - 9'), { id: 'c' }).anim]));
    // the upper piece turns a quarter turn and slides beside the lower one
    await ctx.play(AnimGroup([FIG.fade([xA, xU], 0.4), slide(high, null, C.high, C.highTo, -90, 1.4),
      anim(1.4, (k) => { const a = FIG.center(C.low), b = FIG.center(C.rect); L.at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }, E.rate.smooth)]));
    const sA = (S.cutA = wl('x + 3', [C.rect[2] / 2, 0], ls, K.gold, { dy: 14 * u })), sU = (S.cutU = wl('x - 3', [0, C.rect[3] / 2], ls, K.pink, { align: 'right', dx: -9 * u }));
    await ctx.play(LaggedStart([Write(sA, { runTime: 0.5 }), Write(sU, { runTime: 0.5 })], { lagRatio: 0.5 }));
    await ctx.play(S.eq.replace('c', `${gold('(x + 3)')}${pink('(x - 3)')}`, { extra: [sA, sU], runTime: 1.4 }));
    await ctx.play(S.eq.replace('c', `${gold('(x + 3)')}${pink('(x - 3)')} = ${ex('x^2 - 9')}`, { extra: [L], runTime: 1 }));
  });

  // ================================================================== factoring: back from the area to the sides
  beat('backwards', {
    learn: 'Expanding goes from sides to area. Factoring goes back: from x² − 9 to its factors (x + 3)(x − 3), the rectangle\'s sides.',
    teach: 'Follow the arrows both ways.',
    ask: 'What does it mean to factor x² − 9?',
    answer: 'To write it as a product of simpler expressions, (x + 3)(x − 3): the reverse of expanding.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x + 3'), TP('x − 3')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { gap: ctx.narrow ? 40 : 50 });
    await ctx.play(S.eq.add(`${gold('(x + 3)')}${pink('(x - 3)')} \\qquad\\quad ${ex('x^2 - 9')}`, { id: 'b' }).anim);
    const L = '(x + 3)(x - 3)', R = 'x^2 - 9';
    const exp = AP.sym.arrow(S.eq, { id: 'b', frag: L }, { id: 'b', frag: R }, { side: 'above', bend: 0.3, label: '\\text{expand}' });
    const fac = AP.sym.arrow(S.eq, { id: 'b', frag: R }, { id: 'b', frag: L }, { side: 'below', bend: 0.3, label: '\\text{factor}' });
    await ctx.play(exp.show());
    await ctx.wait(0.4);
    await ctx.play(fac.show());
  });

  beat('common', {
    learn: '5x² + 15x: both tiles are 5x tall. That shared factor is the up side, and what\'s left, x + 3, runs across: 5x(x + 3).',
    teach: 'Watch the common factor come out.',
    ask: 'Factor 5x² + 15x.',
    answer: '5x(x + 3): 5x is the greatest common factor of 5x² and 15x; dividing it out leaves x and 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('5x'), TG('x + 3')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.common, S.eq.inset());
    const A = (S.A = areaOf(ctx, FIG.common));
    await ctx.play(A.show({ runTime: 1.2 }));
    const cc = chainOf(S.eq, 'c', ex('5x^2 + 15x'));
    await ctx.play(cc.add());
    await ctx.play(cc.step(`${pink('5x')} \\cdot x + ${pink('5x')} \\cdot 3`, { extra: [A.side('up', 0)], runTime: 1.4 }));
    await ctx.play(cc.step(`${pink('5x')}${gold('(x + 3)')}`, { wrap: 'c2', extra: [A.side('across', 0), A.side('across', 1)], runTime: 1.4 }));
  });

  const PAIR = [{ id: '35', text: '3 and 5' }, { id: '115', text: '1 and 15' }, { id: '44', text: '4 and 4' }];
  const PAIR_SAY = {
    35: 'Right: 3 · 5 = 15 and 3 + 5 = 8. So x² + 8x + 15 = (x + 3)(x + 5).',
    115: '1 · 15 = 15, but 1 + 15 = 16, not 8. The pair is 3 and 5.',
    44: '4 + 4 = 8, but 4 · 4 = 16, not 15. The pair is 3 and 5.',
  };
  beat('pair-guess', {
    learn: 'To factor x² + 8x + 15 we need two numbers that multiply to 15 and add to 8. Which pair?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which two numbers multiply to 15 and add to 8?',
    answer: '3 and 5, so x² + 8x + 15 = (x + 3)(x + 5): multiplying out gives x² + (3 + 5)x + 3 · 5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(`${ex('x^2 + 8x + 15')} = (x + \\square)(x + \\square)`, { id: 'p' }).anim);
    const { g, w } = await ask(ctx, PAIR, '35');
    ctx.say(PAIR_SAY[g] || PAIR_SAY[35], '3 · 5 = 15 and 3 + 5 = 8.');
    await ctx.play(AnimGroup([w.reveal('35'), S.eq.replace('p', `${ex('x^2 + 8x + 15')} = (x + ${blue('3')})(x + ${blue('5')})`, { runTime: 1.2 })]));
  });

  beat('tiles', {
    learn: 'As tiles: one x², eight x-strips and fifteen units fit a rectangle only one way, x + 5 across and x + 3 up.',
    teach: 'Watch the tiles form a rectangle.',
    ask: 'Why does the 8x split as 3x + 5x?',
    answer: 'In (x + 3)(x + 5) the strips come from x · 5 and 3 · x; arranging the tiles into a rectangle puts 5 strips on one side and 3 on the other, with 3 · 5 = 15 units in the corner.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.tiles, S.eq.inset());
    const T = FIG.tiles, u = ctx.uiScale;
    const make = (t, tex) => {
      const m = rect(t.from, { width: 1.5, fill: K.text, fillOpacity: 0.12 });
      const lab = tex ? wl(tex, FIG.center(t.from), sz(ctx, 17, 12), K.text) : null;
      return { t, m, lab };
    };
    const big = make(T.big, ex('x^2')), strips = T.strips.map((t) => make(t, 'x')), units = T.units.map((t) => make(t, null));
    const all = [big, ...strips, ...units];
    await ctx.play(AnimGroup([LaggedStart(all.map((p) => FadeIn(p.m, { runTime: 0.4 })), { lagRatio: 0.04 }),
      Succession([E.Wait(0.6), LaggedStart(all.filter((p) => p.lab).map((p) => Write(p.lab, { runTime: 0.3 })), { lagRatio: 0.1 })])]));
    const tc = chainOf(S.eq, 't', ex('x^2 + 8x + 15'));
    await ctx.play(tc.add());
    const go = (p, runTime = 1) => slide(p.m, p.lab, p.t.from, p.t.to, p.t.turn, runTime);
    await ctx.play(go(big));
    // the eight strips part: three lie down under the x², five stand beside it
    await ctx.play(AnimGroup([...strips.map((p) => go(p, 1.4)), tc.step(ex('x^2 + 3x + 5x + 15'), { runTime: 1.4 })]));
    await ctx.play(LaggedStart(units.map((p) => go(p, 0.8)), { lagRatio: 0.06 }));
    await ctx.play(cam(ctx, WD.tilesEnd, S.eq.inset(), 1));
    const ls = sz(ctx, 18, 14);
    S.tA = T.across.map(([a, b, tex]) => wl(tex, [(a + b) / 2, 0], ls, K.gold, { dy: 14 * u }));
    S.tU = T.up.map(([a, b, tex]) => wl(tex, [0, (a + b) / 2], ls, K.pink, { align: 'right', dx: -9 * u }));
    await ctx.play(LaggedStart([...S.tA, ...S.tU].map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(tc.step(`${pink('(x + 3)')}${gold('(x + 5)')}`, { wrap: 't2', extra: [...S.tA, ...S.tU], runTime: 1.4 }));
  });

  beat('trial', {
    learn: 'With 2x² in front, try factor pairs and check the middle term. (2x + 3)(x + 1) gives 5x; (2x + 1)(x + 3) gives 7x. That\'s it.',
    teach: 'Compare the two middle terms.',
    ask: 'Factor 2x² + 7x + 3.',
    answer: '(2x + 1)(x + 3): the first terms must make 2x² and the last 3; of the arrangements, only this one gives outer + inner = 6x + x = 7x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { gap: ctx.narrow ? 26 : 30 });
    await ctx.play(S.eq.add(ex('2x^2 + 7x + 3'), { id: 'q' }).anim);
    // a candidate: its outer product above, its inner one below, then the middle term they make
    const tryOne = async (id, cand, outer, inner, note, right) => {
      await ctx.play(S.eq.add(cand, { id }).anim);
      const o = AP.sym.arrow(S.eq, { id, frag: '2x', nth: 0 }, { id, frag: outer, nth: 0 }, { side: 'above', bend: 0.3 });
      const i = AP.sym.arrow(S.eq, { id, frag: inner, nth: 0 }, { id, frag: 'x', nth: 1 }, { side: 'below', bend: 0.45 });
      await ctx.play(LaggedStart([o.show(), i.show()], { lagRatio: 0.6 }));
      await ctx.play(S.eq.replace(id, `${right ? blue(cand) : cand} \\quad ${gray(note)}`, { key: [[cand, cand]], runTime: 1 }));
      if (!right) await ctx.play(strikeFrag(ctx, S.eq, id, cand));
    };
    await tryOne('c1', '(2x + 3)(x + 1)', '1', '3', '2x + 3x = 5x', false);
    await tryOne('c2', '(2x + 1)(x + 3)', '3', '1', '6x + x = 7x', true);
    await ctx.play(S.eq.replace('q', `${ex('2x^2 + 7x + 3')} = (2x + 1)(x + 3)`, { key: [[null, '= (2x + 1)(x + 3)']], runTime: 1 }));
  });

  const DIFF = [{ id: 'r', text: '(3x - 4)(3x + 4)', tex: true }, { id: 'w1', text: '(3x - 4)^2', tex: true }, { id: 'w2', text: '(9x - 16)(x + 1)', tex: true }];
  const DIFF_SAY = {
    r: 'Right: 9x² = (3x)² and 16 = 4², so it\'s A² − B² with A = 3x, B = 4.',
    w1: '(3x − 4)² = 9x² − 24x + 16 has a middle term. A difference of squares factors as (A − B)(A + B).',
    w2: 'That multiplies to 9x² − 7x − 16. Write 9x² − 16 as (3x)² − 4²; then it\'s (3x − 4)(3x + 4).',
  };
  beat('squares-guess', {
    learn: '9x² − 16 is a difference of two squares. Which is its factored form?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Factor 9x² − 16.',
    answer: '(3x − 4)(3x + 4), because 9x² − 16 = (3x)² − 4² and A² − B² = (A − B)(A + B).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    // on a phone special goes on to a second line, under the braces of the first
    S.eq = topEqs(ctx, ctx.narrow ? { gap: 44 } : {});
    await ctx.play(S.eq.add(ex('9x^2 - 16'), { id: 's' }).anim);
    const { g, w } = await ask(ctx, DIFF, 'r');
    S.dW = w;
    ctx.say(DIFF_SAY[g] || DIFF_SAY.r, '9x² − 16 = (3x − 4)(3x + 4).');
    await ctx.play(w.reveal('r'));
  });

  beat('special', {
    learn: 'Read the formulas backward to factor. A and B can be anything: here A = 3x and B = 4 slot right in.',
    teach: 'Read the card.',
    ask: 'How do you use the Special Factoring Formulas?',
    answer: 'Match the expression to a pattern, A² − B² or A² ± 2AB + B², decide what A and B are (here 3x and 4), and write the factors.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.dW.hide());
    const card = cardOf(ctx, CARD_SPF, true);
    const sc = chainOf(S.eq, 's', ex('9x^2 - 16'));
    await ctx.play(sc.step(ex('(3x)^2 - 4^2')));
    // (3x) is the line's first parenthesis and the 4 of 4² its first 4, before and after the last step
    const ts = sz(ctx, 17, 14);
    const braces = () => [AP.sym.brace(S.eq, 's', ['(', 0], [')', 0], { color: K.muted, label: 'A = 3x', size: ts }),
      AP.sym.brace(S.eq, 's', ['4', 0], ['4', 0], { color: K.muted, label: 'B = 4', size: ts })];
    const [bA, bB] = braces();
    await ctx.play(LaggedStart([bA.show(), bB.show()], { lagRatio: 0.5 }));
    // one line on a laptop (the braces come back under the rewritten line); on a phone the factors go on a second line
    await ctx.play(sc.step('(3x - 4)(3x + 4)', { wrap: ctx.narrow ? 's2' : undefined, extra: [bA.label, bB.label], runTime: 1.4 }));
    if (!ctx.narrow) await ctx.play(AnimGroup(braces().map((b) => b.show())));
    await ctx.play(card.show());
  });

  beat('completely', {
    learn: 'Take out the common factor first, then look again: 3x⁴ − 12x² = 3x²(x² − 4), and x² − 4 is a difference of squares.',
    teach: 'Watch it factor in two moves.',
    ask: 'Factor 3x⁴ − 12x² completely.',
    answer: '3x²(x − 2)(x + 2): the common factor 3x² first, then x² − 4 = (x − 2)(x + 2). Nothing left can be factored.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx, { maxNarrow: 4 }); // on a phone three equation lines and the gray note
    await ctx.play(S.eq.add(ex('3x^4 - 12x^2'), { id: 'c' }).anim);
    await ctx.play(S.eq.add(ex('3x^4 - 12x^2'), { id: 'd', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('d', `= ${pink(ex('3x^2'))}${gold(ex('(x^2 - 4)'))}`, { key: [['3x^2', '3x^2']], runTime: 1.4 }));
    const dc = chainOf(S.eq, 'd', `= ${pink(ex('3x^2'))}${gold(ex('(x^2 - 4)'))}`);
    await ctx.play(S.eq.note(ex('x^2 - 4 = x^2 - 2^2'), { id: 'n', near: 'd' }).anim);
    // on a phone the full factoring goes on a line of its own, so neither line shrinks to fit the width
    await ctx.play(dc.step(`${pink(ex('3x^2'))}${gold('(x - 2)(x + 2)')}`, { key: [['3x^2', '3x^2']], wrap: ctx.narrow ? 'd2' : undefined, runTime: 1.4 }));
  });

  beat('grouping', {
    learn: 'Four terms? Group them in pairs: x²(x + 2) + 3(x + 2). Now x + 2 is a common factor: (x² + 3)(x + 2).',
    teach: 'Watch the shared x + 2 come out.',
    ask: 'Factor x³ + 2x² + 3x + 6.',
    answer: '(x² + 3)(x + 2): grouping gives x²(x + 2) + 3(x + 2), and the common factor x + 2 comes out of both.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('x + 2')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const G = ex('x^3 + 2x^2 + 3x + 6');
    await ctx.play(S.eq.add(G, { id: 'g' }).anim);
    await ctx.play(S.eq.add(G, { id: 'h', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('h', `= (${ex('x^3 + 2x^2')}) + (3x + 6)`, { runTime: 1.2 }));
    const H2 = `${gold(ex('x^2'))}${pink('(x + 2)')} + ${gold('3')}${pink('(x + 2)')}`, F = `${gold(ex('(x^2 + 3)'))}${pink('(x + 2)')}`;
    if (ctx.narrow) {
      // a phone has room for three full-size lines: each pair factors in place, and the common factor comes out on line three
      const hc = chainOf(S.eq, 'h', `= (${ex('x^3 + 2x^2')}) + (3x + 6)`);
      await ctx.play(hc.swap(`= ${H2}`, { runTime: 1.4 }));
      await ctx.play(hc.step(F, { wrap: 'h2', key: [['(x + 2)', '(x + 2)']], runTime: 1.4 }));
      return;
    }
    const hc = chainOf(S.eq, 'h2', `= ${H2}`);
    await ctx.play(wrapLine(S.eq, 'h', 'h2', `= ${H2}`, { runTime: 1.4 }));
    await ctx.play(hc.step(F, { key: [['(x + 2)', '(x + 2)']], runTime: 1.4 }));
  });

  // ================================================================== your turn
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. Factor 6x² + x − 12 into two binomials.',
    teach: 'Type the answer, then press Check.',
    ask: 'Factor 6x² + x − 12.',
    answer: '(3x − 4)(2x + 3): first terms 3x · 2x = 6x², last terms −4 · 3 = −12, middle 9x − 8x = x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Factor 6x² + x − 12.', answer: '(3x-4)(2x+3)', vars: ['x'], lo: -6, hi: 6, form: ['exact', 'factored'], preview: '',
      // the form's own words fit no answer here: (6x − 8)(x + 1.5) has the right value but a decimal and a common factor 2
      formMsg: {
        exact: 'Right value, but use whole numbers, not decimals: two binomials like (ax + b)(cx + d).',
        factored: 'Right value, but not fully factored: whole numbers, and no common factor left in either binomial.',
      },
      keys: { drop: ['π', '√', '±'] },
      hints: [['(3x+4)(2x-3)', 'Close: that multiplies to 6x² − x − 12. The middle sign is flipped; swap the signs.']],
      fallback: 'Try factors (3x ± …)(2x ± …) whose last terms multiply to −12, and check the middle term.',
    }));
    // the expression asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label(ex('6x^2 + x - 12'), { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 34 : 44, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: '(3x + 4)(2x − 3) is tempting: the first and last terms are right. But its middle is −9x + 8x = −x. Swap the signs to get +x.',
    teach: 'Compare the two middle terms.',
    ask: 'Why is (3x + 4)(2x − 3) not a factorization of 6x² + x − 12?',
    answer: 'It multiplies to 6x² − x − 12: the outer and inner products are −9x and 8x. Swapping the signs, (3x − 4)(2x + 3), gives 9x − 8x = +x.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = topEqs(ctx, { gap: ctx.narrow ? 26 : 30 });
    await ctx.play(S.eq.add(ex('6x^2 + x - 12'), { id: 'p' }).anim);
    const W1 = '(3x + 4)(2x - 3)', R1 = '(3x - 4)(2x + 3)';
    await ctx.play(S.eq.add(W1, { id: 'a' }).anim);
    // outer: 3x to the last number (the 3 of (2x + 3) is the second 3 of its line, after the one in 3x); inner: the 4 to 2x
    const arcs = (id, outer, inner) => [
      AP.sym.arrow(S.eq, { id, frag: '3x', nth: 0 }, { id, frag: outer[0], nth: outer[1] }, { side: 'above', bend: 0.3 }),
      AP.sym.arrow(S.eq, { id, frag: inner, nth: 0 }, { id, frag: '2x', nth: 0 }, { side: 'below', bend: 0.45 }),
    ];
    const a1 = arcs('a', ['-3', 0], '4');
    await ctx.play(LaggedStart(a1.map((a) => a.show()), { lagRatio: 0.6 }));
    await ctx.play(S.eq.replace('a', `${W1} \\quad ${gray('-9x + 8x = -x')}`, { key: [[W1, W1]], runTime: 1 }));
    await ctx.play(strikeFrag(ctx, S.eq, 'a', W1));
    await ctx.play(S.eq.add(W1, { id: 'b' }).anim);
    await ctx.play(S.eq.replace('b', R1, { runTime: 1.2 }));
    const a2 = arcs('b', ['3', 1], '-4');
    await ctx.play(LaggedStart(a2.map((a) => a.show()), { lagRatio: 0.6 }));
    await ctx.play(S.eq.replace('b', `${blue(R1)} \\quad ${gray('9x - 8x =')}\\ ${blue('x')}`, { key: [[R1, R1]], runTime: 1 }));
  });

  // ================================================================== the field again: four strips, then the numbers
  beat('four-strips', {
    learn: 'Call the side b and the strip x. The strip is b² − (b − 2x)², a difference of squares, which factors to 4x(b − x): four strips.',
    teach: 'Watch the strip split into four.',
    ask: 'Why is the mowed area 4x(b − x)?',
    answer: 'It is b² − (b − 2x)², a difference of squares: (b − (b − 2x))(b + (b − 2x)) = 2x(2b − 2x) = 4x(b − x). The picture shows the same four x-by-(b − x) strips.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.strips, S.eq.inset());
    fieldParts(ctx, true);
    const fill = stripFill();
    await ctx.play(AnimGroup([Create(S.fOut, { runTime: 0.8 }), FadeIn([S.fIn, ...fill], { runTime: 0.8 }),
      Succession([E.Wait(0.5), LaggedStart([Write(S.fAcross), Write(S.fUp), Write(S.fStripL)].map((a) => a), { lagRatio: 0.3 })])]));
    const ls = sz(ctx, 19, 15), c = FIG.center(FIG.inner());
    const inL = wl(lav(ex('(b - 2x)^2')), c, ls), allL = wl(ex('b^2'), [FS / 2, FS], ls, K.text, { dy: -14 * ctx.uiScale });
    await ctx.play(LaggedStart([Write(allL, { runTime: 0.5 }), Write(inL, { runTime: 0.5 })], { lagRatio: 0.6 }));
    const ac = chainOf(S.eq, 'a', `${ex('b^2')} - ${lav(ex('(b - 2x)^2'))}`);
    await ctx.play(ac.add());
    await ctx.play(AnimGroup([FIG.fade([inL, allL], 0.5), ac.step(`(b - ${lav('(b - 2x)')})(b + ${lav('(b - 2x)')})`, { wrap: 'a2', runTime: 1.4 })]));
    await ctx.play(ac.step('2x(2b - 2x)', { wrap: 'a3' }));
    await ctx.play(ac.step('4x(b - x)', { runTime: 1 }));
    // the strip splits into four x-by-(b − x) pieces, which pull apart
    const pins = FIG.pinwheel(), out = FIG.pinOut, pl = FIG.stripLabel();
    const pieces = pins.map((b) => rect(b, { width: 2, fill: K.text, fillOpacity: 0.2, z: 4 }));
    // each label on its own piece, upright: the strips across hold theirs; a standing strip is too narrow, so its label sits
    // just beyond its free end (the right one's below, the left one's above) on a short gray leader
    const u = ctx.uiScale, ps = sz(ctx, 16, 12), gap = 16 * u;
    const labs = pl.map((p, k) => {
      if (k === 0 || k === 2) return wl('x(b - x)', p, ps, K.text);
      return wl('x(b - x)', p, ps, K.text, { dy: k === 1 ? gap : -gap });
    });
    const leaders = [1, 3].map((k) => {
      const e = pl[k], sgn = k === 1 ? -1 : 1, m = E.Line(e, e, { stroke: K.muted, width: 1.5, z: 6, attrs: { 'data-ap': 'leader' } });
      m.addUpdater(() => { const a = FIG.pinEnd(k), d = px(ctx, gap - 8 * u); m.pts = [a, [a[0] + (e[0] - a[0]), a[1] + sgn * d]]; });
      return m;
    });
    await ctx.play(AnimGroup([FIG.fade([S.fAcross, S.fUp, S.fStripL], 0.4), Create(pieces, { runTime: 0.8 }), FIG.fade([...fill, S.fOut], 0.8)]));
    await ctx.play(AnimGroup([...pieces.map((m, k) => anim(1, (t) => { m.pts = FIG.pts(FIG.shift(pins[k], out[k][0] * t, out[k][1] * t)); }, E.rate.smooth)),
      LaggedStart(labs.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(AnimGroup(leaders.map((m) => Create(m, { runTime: 0.4 }))));
  });

  const RESOLVE_SAY = {
    a900: 'You picked 900 square feet: right. 50² − 40² = (50 − 40)(50 + 40) = 10 · 90 = 900, the same as four 5-by-45 strips.',
    a1000: 'You picked 1000: four strips 5 by 50. But they overlap at the corners, 4 · 25 = 100 counted twice: 1000 − 100 = 900.',
    a250: 'You picked 250, which is 5 · 50, one side\'s strip. There are four sides, and the corners count once: 900 square feet.',
  };
  beat('resolve', {
    learn: '50² − 40² = (50 − 40)(50 + 40) = 10 · 90 = 900 square feet. Four 50-foot strips would make 1000, but count each corner twice.',
    teach: 'Compare your guess with the blue.',
    ask: 'How many square feet are mowed, and why isn\'t it 4 · 50 · 5?',
    answer: '900 ft²: 50² − 40² = 10 · 90 = 900, or four strips of 5 × 45. Four strips of 5 × 50 make 1000 but count the four 5 × 5 corners twice.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('900')]);
    ctx.say();
    S.eq = eqsOf(ctx, { maxNarrow: 4 }); // three equation lines and the corners note
    const w = (S.fW = options(ctx, FIELD));
    w.setDraft(S.fGuess); w.lock();
    camNow(ctx, WD.field, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    fieldParts(ctx);
    const pins = FIG.pinwheel().map((b) => rect(b, { width: 2, fill: K.text, fillOpacity: 0.2, z: 4 }));
    const labs = FIG.pinLabel().map((p) => wl('5 \\cdot 45', p, sz(ctx, 16, 12), K.text));
    await ctx.play(AnimGroup([Create(S.fOut, { runTime: 0.8 }), FadeIn(S.fIn, { runTime: 0.6 }), Create(pins, { runTime: 0.8 }),
      Succession([E.Wait(0.4), LaggedStart([S.fAcross, S.fUp, S.fStripL, ...labs].map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.15 })])]));
    const rc = chainOf(S.eq, 'r', ex('50^2 - 40^2'));
    await ctx.play(rc.add());
    await ctx.play(rc.step('(50 - 40)(50 + 40)'));
    await ctx.play(rc.step('10 \\cdot 90', { wrap: 'r2', runTime: 1 }));
    await ctx.play(rc.step(blue('900'), { runTime: 0.8 }));
    await ctx.play(S.eq.add('4 \\cdot 5 \\cdot 45 = 900', { id: 's' }).anim);
    // four strips 5 by 50 would hold each corner twice
    const corners = FIG.corners().map((b) => rect(b, { stroke: K.muted, width: 2, fill: K.muted, fillOpacity: 0.55, z: 7 }));
    await ctx.play(AnimGroup([LaggedStart(corners.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.2 }), S.eq.note('\\text{corners: } 4 \\cdot 25 = 100', { id: 'n', near: 's' }).anim]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.fGuess] || RESOLVE_SAY.a900, '900 square feet: 50² − 40².');
    await ctx.play(w.reveal('a900'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Add and subtract polynomials by gathering like terms, with the same power; a minus flips every sign it reaches.',
    'To multiply, every term times every term: the tiles of a rectangle. (A + B)² = A² + 2AB + B²; (A + B)(A − B) = A² − B².',
    'To factor, run it backward: a common factor first, then trial pairs, special formulas or grouping. Check by multiplying.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Like terms combine; products expand term by term (with the special product formulas); factoring reverses expanding, common factor first, and is checked by multiplying back.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: fractions with polynomials in them. When the top factors, can a factor on top cancel one below, and when can\'t it?',
    teach: 'Next: Rational Expressions',
    ask: 'What question does the next lesson start from?',
    answer: 'Whether a common factor of a polynomial fraction\'s top and bottom can be canceled, such as x − 3 in (x² − 9)/(x − 3), and what happens at x = 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.eq = topEqs(ctx);
    const tc = chainOf(S.eq, 't', `\\dfrac{${ex('x^2 - 9')}}{x - 3}`);
    await ctx.play(tc.add());
    await ctx.play(tc.step('\\dfrac{(x + 3)(x - 3)}{x - 3}', { key: [['x - 3', 'x - 3']], runTime: 1.4 }));
    // a gray question mark just right of the whole line, clear of its last parenthesis; on a phone the right of the line is
    // the Continue zone, so it goes centered under the line
    const at = () => { const r = S.eq.rect('t'); return ctx.narrow ? [r.x + r.w / 2, r.y + r.h + 26 * ctx.uiScale] : [r.x + r.w + 14 * ctx.uiScale, r.y + r.h / 2]; };
    const q = new Label('?', { space: 'hud', align: ctx.narrow ? 'center' : 'left', at, size: ctx.narrow ? 30 : 38, color: K.muted, z: 20 });
    await ctx.play(Write(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Algebraic Expressions', beats, tint: [] };
})(window);
