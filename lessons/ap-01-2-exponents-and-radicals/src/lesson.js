// "Exponents and Radicals": the opening quote, then the beats, written for someone meeting the ideas for the first time: each
// rule comes from counting factors or from keeping an earlier law working, one idea per beat, a reason after each reveal. Every
// beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats
// reuse; the first real beat (skid) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white bases, the first power or factor, speeds and the line; lavender the second power or
// factor being combined; violet (periwinkle) every exponent and root index and the braces that count factors; gold the skid
// lengths and, in confess only, distances from 0; pink the common root √2 of the area picture (combine-area only); gray notes,
// canceled factors and the road. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession } = E;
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
  const optSize = (ctx, items) => (items.every((it) => it.tex) ? (ctx.narrow ? 20 : 22) : ctx.narrow ? 15 : 17);
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: optSize(ctx, items), layout: items.length <= 2 ? 'row' : 'auto' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no number sits under an arrow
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
  // every exponent and root index violet: ^{…} and ^x become ^{\textcolor{violet}{…}}, \sqrt[n] gets a violet n (an exponent
  // already colored is left alone)
  const ex = (t) => t
    .replace(/\\sqrt\[([^\]]+)\]/g, (m, n) => `\\sqrt[${vio(n)}]`)
    .replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['exponent', '30 feet', '120 feet', '2⁴', '|a|', '√2', '7√3', '270 feet'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TV = (p) => [p, K.violet], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  const SKID_TINT = () => [TG('30 feet'), TG('120 feet')];
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const topEqs = (ctx, top = 0.22) => CH10.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, offset: { top: () => top * ctx.size.h } });
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // A worked chain that stays on screen: each step writes "= new" after the line instead of replacing it, so the whole working
  // is there at rest. The old last term morphs into the new one while a copy of it stays behind. A step with { wrap: id }
  // starts a new line "= new" under the last one (at most three lines in all), its glyphs flying from the line above.
  // Marks (braces, arcs) on a line that a step rewrites leave with it; the beat shows them again on the new line.
  const wrapLine = (eq, fromId, id, tex, o = {}) => Succession([
    eq.add('\\,', { id, runTime: 0.01 }).anim,
    eq.replace(id, tex, { extra: [fromId, ...(o.extra || [])], key: o.key || [], runTime: o.runTime ?? 1.2 }),
  ]);
  function chainOf(eq, id, ...first) {
    const lines = [{ id, parts: first, cont: false }];
    const texOf = (l) => (l.cont ? '= ' : '') + l.parts.join(' = ');
    return {
      add: (o = {}) => eq.add(texOf(lines[0]), Object.assign({}, o, { id })).anim,
      step(tex, o = {}) {
        const l = lines[lines.length - 1], rt = o.runTime ?? 1.2;
        if (o.wrap) {
          const nl = { id: o.wrap, parts: [tex], cont: true };
          lines.push(nl);
          return wrapLine(eq, l.id, o.wrap, texOf(nl), Object.assign({}, o, { runTime: rt }));
        }
        const last = l.parts[l.parts.length - 1];
        const head = ((l.cont ? '= ' : '') + l.parts.slice(0, -1).map((p) => `${p} = `).join('')).trim();
        l.parts = [...l.parts, tex];
        const key = [...(head ? [[head, head]] : []), [null, `${last} =`], ...(o.key || [])];
        return eq.replace(l.id, texOf(l), { key, extra: o.extra || [], runTime: rt });
      },
      // rewrite the last term in place (a step too wide to keep on an upright phone)
      swap(tex, o = {}) {
        const l = lines[lines.length - 1];
        const head = ((l.cont ? '= ' : '') + l.parts.slice(0, -1).map((p) => `${p} = `).join('')).trim();
        l.parts = [...l.parts.slice(0, -1), tex];
        return eq.replace(l.id, texOf(l), { key: [...(head ? [[head, head]] : []), ...(o.key || [])], extra: o.extra || [], runTime: o.runTime ?? 1.2 });
      },
    };
  }
  // a guess's boxes under the lines of a beat with no figure
  async function ask(ctx, items, def) {
    const w = options(ctx, items);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  const CARD_POW = { name: 'Powers', text: '$a^n = a \\cdot a \\cdots a$, with $n$ factors. $a$ is the base and $n$ the exponent.' };
  const CARD_ZERO = { name: 'Zero and negative exponents', text: 'For $a \\ne 0$ and a whole number $n$: $a^0 = 1$ and $a^{-n} = \\dfrac{1}{a^n}$.' };
  const CARD_LAWS = { name: 'Laws of Exponents', text: ex('$a^m a^n = a^{m+n}$, $\\dfrac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $(ab)^n = a^n b^n$, $\\left(\\dfrac{a}{b}\\right)^n = \\dfrac{a^n}{b^n}$.') };
  const CARD_SCI = { name: 'Scientific notation', text: 'A positive number written as $a \\times 10^n$, with $1 \\le a < 10$ and $n$ an integer.' };
  const CARD_ROOT = { name: 'nth root', text: ex('$\\sqrt[n]{a} = b$ means $b^n = a$. When $n$ is even, $a$ and $b$ must both be at least 0.') };
  const CARD_ROOTS = { name: 'Properties of roots', text: '$\\sqrt[n]{ab} = \\sqrt[n]{a}\\,\\sqrt[n]{b}$, $\\sqrt[n]{a/b} = \\sqrt[n]{a}/\\sqrt[n]{b}$, and $\\sqrt{a^2} = \\lvert a \\rvert$. (Whenever the roots exist.)' };
  const CARD_RAT = { name: 'Rational exponents', text: '$a^{1/n} = \\sqrt[n]{a}$ and $a^{m/n} = (\\sqrt[n]{a})^m = \\sqrt[n]{a^m}$.' };
  const CARD_SRF = { name: 'Simplest radical form', text: 'No square factor left under a square root, like roots combined, and no root in a denominator.' };

  // ================================================================== the hook: two skids on one road
  const circ = (c, r, n = 18) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + r * Math.sin((2 * Math.PI * i) / n)]);
  // a lane: a gray strip 16 ft wide from x = −10 to x1
  const lane = (base, x1 = 130) => E.Poly([[-10, base], [x1, base], [x1, base + FIG.lanes.h], [-10, base + FIG.lanes.h]], { closed: true, stroke: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.15, z: 3 });
  // a car whose rear wheel is at x = dFn() (read every frame), and its two gold skid marks from x = 0 to that wheel
  const makeCar = (base, dFn) => {
    const g = () => FIG.car(dFn(), base);
    const body = E.Poly(g().body, { closed: true, stroke: K.text, width: 2, fill: K.black, fillOpacity: 1, z: 8 });
    body.addUpdater(() => { body.pts = g().body; });
    const wheels = [0, 1].map((k) => {
      const m = E.Poly(circ(g().wheels[k], 2), { closed: true, stroke: K.text, width: 2, fill: K.black, fillOpacity: 1, z: 9 });
      m.addUpdater(() => { m.pts = circ(g().wheels[k], 2); });
      return m;
    });
    const marks = FIG.track(base).map((y) => {
      const m = E.Line([0, y], [0.001, y], { stroke: K.gold, width: 3, z: 5 });
      m.addUpdater(() => { m.pts = [[0, y], [Math.max(0.001, dFn()), y]]; });
      return m;
    });
    return { body, wheels, marks, car: [body, ...wheels], mobs: [body, ...wheels, ...marks] };
  };
  // a car drives in at a steady speed, locks its wheels at x = 0 and slows evenly to a stop with its rear wheel at d
  const drive = (d, set, runTime) => {
    const xs = -24, t1 = -xs, t2 = 2 * d, T = t1 + t2;
    return anim(runTime, (t) => {
      const u = t * T;
      if (u < t1) { set(xs + u); return; }
      const v = u - t1;
      set(Math.min(d, v - (v * v) / (4 * d)));
    });
  };
  // the skid labels sit outside the road: car A's above lane A, car B's below lane B
  const skidLabel = (ctx, tex, x, base, above, color = K.gold, size) => wl(tex, [x, base + (above ? FIG.lanes.h : 0)], size || sz(ctx, 19, 14), color, { dy: (above ? -13 : 13) * ctx.uiScale });
  function drawRoad(ctx, x1 = 130) {
    S.lanes = [lane(FIG.lanes.A, x1), lane(FIG.lanes.B, x1)];
    S.scale = wl('\\text{not to scale across}', [x1, FIG.lanes.A + FIG.lanes.h], sz(ctx, 14, 11), K.muted, { align: 'right', dy: -13 * ctx.uiScale });
    return LaggedStart([...S.lanes.map((m) => FadeIn(m, { runTime: 0.6 })), Write(S.scale, { runTime: 0.5 })], { lagRatio: 0.3 });
  }

  beat('skid', {
    learn: 'Accident investigators estimate speed from skid marks: s = √(30fd) miles per hour. This car skidded 30 feet on a dry road, where f = 1.',
    teach: 'Watch the car brake and skid.',
    ask: 'How do investigators estimate a car\'s speed from its skid marks?',
    answer: 'With s = √(30fd): d is the skid length in feet and f the road\'s grip. On this dry road f = 1, so s = √(30d).',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, SKID_TINT());
    ctx.say();
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.road, S.eq.inset());
    await ctx.play(drawRoad(ctx));
    S.dA = -24;
    S.carA = makeCar(FIG.lanes.A, () => S.dA);
    ctx.scene.add(...S.carA.marks);
    await ctx.play(AnimGroup([FadeIn(S.carA.car, { runTime: 0.3 }), drive(FIG.skidA, (x) => { S.dA = x; }, 1.8)]));
    S.lA = skidLabel(ctx, '30\\text{ ft}', FIG.skidA / 2, FIG.lanes.A, true);
    await ctx.play(Write(S.lA, { runTime: 0.5 }));
    await ctx.play(S.eq.add('s = \\sqrt{30fd}', { id: 'f' }).anim);
    await ctx.play(S.eq.note('d\\text{: skid length in feet}', { near: 'f' }).anim);
    await ctx.play(S.eq.note('f\\text{: grip of the road (1 on this dry road)}').anim);
  });

  const SKID = [{ id: 'x2', text: '2 times as fast' }, { id: 'x4', text: '4 times as fast' }, { id: 'x16', text: '16 times as fast' }];
  beat('skid-guess', {
    learn: 'A second car on the same road skidded 120 feet, four times as far. How many times as fast was it going?',
    teach: 'Tap one of the three boxes below.',
    ask: 'One car skids 30 ft, another 120 ft on the same road. How many times as fast was the second?',
    answer: 'Held until the end of the lesson: 2 times. √(30 · 4d) = √4 · √(30d) = 2√(30d).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, SKID_TINT());
    ctx.say();
    S.dB = -24;
    S.carB = makeCar(FIG.lanes.B, () => S.dB);
    ctx.scene.add(...S.carB.marks);
    await ctx.play(AnimGroup([FadeIn(S.carB.car, { runTime: 0.3 }), drive(FIG.skidB, (x) => { S.dB = x; }, 2.4)]));
    S.lB = skidLabel(ctx, '120\\text{ ft}', FIG.skidB / 2, FIG.lanes.B, false);
    S.x4 = skidLabel(ctx, '4 \\times \\text{ as long}', FIG.skidB + 4, FIG.lanes.B, false, K.muted);
    await ctx.play(LaggedStart([Write(S.lB, { runTime: 0.5 }), Write(S.x4, { runTime: 0.5 })], { lagRatio: 0.5 }));
    const w = (S.sW = options(ctx, SKID));
    await ctx.play(cam(ctx, WD.road, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.sGuess = await ctx.ask(w, { default: 'x2' });
    ctx.say('Saved. Roots and powers will settle it at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== powers and their laws
  beat('power', {
    learn: 'Repeated multiplication gets a short form: 5 · 5 · 5 = 5³. The 5 is the base; the small 3, the exponent, counts the factors.',
    teach: 'Read the card.',
    ask: 'What do the base and the exponent of 5³ mean?',
    answer: '5³ = 5 · 5 · 5: the base 5 is the factor, and the exponent 3 says how many times it appears.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('exponent')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = topEqs(ctx);
    const card = (S.card = cardOf(ctx, CARD_POW, true));
    const pc = chainOf(S.eq, 'p', '5 \\cdot 5 \\cdot 5');
    await ctx.play(pc.add());
    const brace = () => AP.sym.brace(S.eq, 'p', ['5', 0], ['5', 2], { label: '\\text{3 factors}' });
    const br = brace();
    await ctx.play(br.show());
    // the 3 flies from the brace's label; the brace comes back under the three 5s it counts
    await ctx.play(pc.step(ex('5^3'), { extra: [br.label] }));
    await ctx.play(brace().show());
    await ctx.play(card.show());
  });

  const SIGN = [{ id: 'diff', text: 'No: 16 and −16' }, { id: 'same16', text: 'Yes, both are 16' }, { id: 'samem', text: 'Yes, both are −16' }];
  const SIGN_SAY = {
    diff: 'Right: in (−2)⁴ the base is −2, four negatives make 16. In −2⁴ the base is 2, and the minus waits outside: −16.',
    same16: 'Look at what the exponent touches: in −2⁴ it\'s only the 2. That\'s −(2 · 2 · 2 · 2) = −16.',
    samem: 'In (−2)⁴ the parentheses make −2 the base: four negatives multiply to +16.',
  };
  beat('sign-guess', {
    learn: 'Are (−2)⁴ and −2⁴ the same number?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are (−2)⁴ and −2⁴?',
    answer: '(−2)⁴ = 16, because the base is −2 and an even number of negatives is positive; −2⁴ = −16, because the exponent applies only to 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const ac = chainOf(S.eq, 'a', ex('(-2)^4')), bc = chainOf(S.eq, 'b', ex('-2^4'));
    await ctx.play(ac.add());
    await ctx.play(bc.add());
    const { w, g } = await ask(ctx, SIGN, 'diff');
    ctx.say(SIGN_SAY[g] || SIGN_SAY.diff, 'They differ: 16 and −16.');
    await ctx.play(w.reveal('diff'));
    await ctx.play(AnimGroup([ac.step('(-2)(-2)(-2)(-2)'), bc.step('-(2 \\cdot 2 \\cdot 2 \\cdot 2)', { key: [['-', '-']] })]));
    await ctx.play(AnimGroup([ac.step(blue('16'), { runTime: 1 }), bc.step(blue('-16'), { runTime: 1 })]));
  });

  const PRODUCT = [{ id: 'p7', text: '2^7', tex: true }, { id: 'p12', text: '2^{12}', tex: true }, { id: 'f7', text: '4^7', tex: true }];
  const PRODUCT_SAY = {
    p7: 'Right. Let\'s count the factors to see why.',
    p12: 'Multiplying the exponents is tempting. Count the factors instead.',
    f7: 'The base stays 2: no 2 gets multiplied into a 4. Count the factors.',
  };
  const P34 = () => `${ex('2^3')} \\cdot ${lav('2')}^{${vio('4')}}`;
  beat('product-guess', {
    learn: 'Multiply two powers of the same base. What is 2³ · 2⁴?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is 2³ · 2⁴?',
    answer: '2⁷: three 2s times four more 2s is seven 2s.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('2⁴')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(P34(), { id: 'p' }).anim);
    const { w, g } = await ask(ctx, PRODUCT, 'p7');
    S.pW = w;
    ctx.say(PRODUCT_SAY[g] || PRODUCT_SAY.p7, 'It is 2⁷. Count the factors.');
    await ctx.play(w.reveal('p7'));
  });

  beat('product-why', {
    learn: 'Three 2s, then four more: seven 2s in a row. To multiply powers of the same base, add the exponents: aᵐ · aⁿ = aᵐ⁺ⁿ.',
    teach: 'Watch the factors get counted.',
    ask: 'Why is aᵐ · aⁿ = aᵐ⁺ⁿ?',
    answer: 'aᵐ is m factors of a and aⁿ is n more; together they are m + n factors of a.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('2⁴')]);
    ctx.say();
    await ctx.play(S.pW.hide());
    // line 1: 2³ · 2⁴ = (2 · 2 · 2)(2 · 2 · 2 · 2), its braces above (the two bases are the first 2s); line 2: = 2 · … · 2 = 2⁷,
    // its brace below; a blank row keeps that brace clear of the law under it
    const pc = chainOf(S.eq, 'p', P34());
    await ctx.play(pc.step(`(2 \\cdot 2 \\cdot 2)${lav('(2 \\cdot 2 \\cdot 2 \\cdot 2)')}`));
    const b3 = AP.sym.brace(S.eq, 'p', ['2', 2], ['2', 4], { side: 'above', label: '3' });
    const b4 = AP.sym.brace(S.eq, 'p', ['2', 5], ['2', 8], { side: 'above', label: '4' });
    await ctx.play(LaggedStart([b3.show(), b4.show()], { lagRatio: 0.5 }));
    await ctx.play(pc.step(`2 \\cdot 2 \\cdot 2 \\cdot ${lav('2 \\cdot 2 \\cdot 2 \\cdot 2')}`, { wrap: 'p2', runTime: 1 }));
    const b7 = () => AP.sym.brace(S.eq, 'p2', ['2', 0], ['2', 6], { label: '7' });
    const b7a = b7();
    await ctx.play(b7a.show());
    await ctx.play(pc.step(blue('2^{7}'), { extra: [b7a.label] }));
    await ctx.play(AnimGroup([b7().show(), S.eq.note('\\phantom{0}', { id: 'gap' }).anim]));
    await ctx.play(S.eq.add(ex('a^m \\cdot a^n = a^{m+n}'), { id: 'law' }).anim);
  });

  // x⁸ over x³ written out: the three x's below sit under the first three above (a phantom keeps the bar's width), so the
  // glyphs' reading order pairs them: top, bottom, top, bottom, …
  const XS = (n) => Array(n).fill('x').join('\\,');
  beat('quotient', {
    learn: 'Dividing, each x below cancels one above: x⁸/x³ leaves 8 − 3 = 5 x\'s. To divide powers of one base, subtract the exponents.',
    teach: 'Watch the x\'s cancel in pairs.',
    ask: 'What is x⁸/x³, and why?',
    answer: 'x⁵: the three x\'s in the denominator cancel three of the eight on top, leaving 8 − 3 = 5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const qc = chainOf(S.eq, 'q', ex('\\dfrac{x^8}{x^3}'));
    await ctx.play(qc.add());
    await ctx.play(qc.step(`\\dfrac{${XS(8)}}{${XS(3)}\\,\\phantom{${XS(5)}}}`));
    // the x's of x⁸/x³ are the first two; then the written-out ones pair top, bottom, top, bottom, …
    for (let k = 1; k <= 3; k++) await ctx.play(AP.sym.cancel(S.eq, 'q', [['x', 2 * k], ['x', 2 * k + 1]], { runTime: 0.4 }));
    await ctx.play(qc.step(ex('x^5'), { wrap: 'q2', runTime: 1 }));
    await ctx.play(S.eq.note('8 - 3 = 5', { near: 'q2' }).anim);
  });

  const POWER = [{ id: 'p12', text: 'x^{12}', tex: true }, { id: 'p7', text: 'x^{7}', tex: true }, { id: 'p81', text: 'x^{81}', tex: true }];
  const POWER_SAY = {
    p12: 'Right: four copies of x³ is four groups of three x\'s, 12 in all. Multiply the exponents.',
    p7: 'Adding is for x³ · x⁴. Here there are four groups of three x\'s: 3 · 4 = 12.',
    p81: '3⁴ = 81 would raise the exponent to a power. It\'s four groups of three x\'s: x¹².',
  };
  beat('power-guess', {
    learn: 'Now a power of a power: (x³)⁴ = ?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (x³)⁴?',
    answer: 'x¹²: four factors of x³ hold 4 · 3 = 12 factors of x, so (aᵐ)ⁿ = aᵐⁿ.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const wc = chainOf(S.eq, 'w', ex('(x^3)^4'));
    await ctx.play(wc.add());
    const { w, g } = await ask(ctx, POWER, 'p12');
    ctx.say(POWER_SAY[g] || POWER_SAY.p12, 'It is x¹²: multiply the exponents.');
    await ctx.play(w.reveal('p12'));
    await ctx.play(wc.step(ex('x^3 \\cdot x^3 \\cdot x^3 \\cdot x^3')));
    await ctx.play(AnimGroup([wc.step(ex('x^{12}'), { runTime: 1 }), S.eq.note('3 \\cdot 4 = 12', { near: 'w' }).anim]));
  });

  const ZERO = [{ id: 'one', text: '1' }, { id: 'zero', text: '0' }, { id: 'seven', text: '7' }];
  const ZERO_SAY = {
    one: 'Right: multiplying 7² by 7⁰ leaves it unchanged, and only 1 does that. So a⁰ = 1.',
    zero: 'Then 7⁰ · 7² would be 0, not 7². Only multiplying by 1 leaves 7² unchanged: 7⁰ = 1.',
    seven: 'Then 7⁰ · 7² would be 7³. Only 1 leaves 7² unchanged: 7⁰ = 1.',
  };
  beat('zero-guess', {
    learn: '7⁰ means zero factors of 7, which sounds like nothing. If adding exponents is to keep working, 7⁰ · 7² = 7². So what must 7⁰ be?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why is 7⁰ = 1?',
    answer: 'The product law needs 7⁰ · 7² = 7⁰⁺² = 7², and the only number that leaves 7² unchanged when it multiplies it is 1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(ex('7^0 \\cdot 7^2'), { id: 'z' }).anim);
    await ctx.play(S.eq.replace('z', ex('7^0 \\cdot 7^2 = 7^{0+2}'), { runTime: 1 }));
    await ctx.play(S.eq.replace('z', ex('7^0 \\cdot 7^2 = 7^{0+2} = 7^2'), { runTime: 1 }));
    const { w, g } = await ask(ctx, ZERO, 'one');
    S.zW = w;
    ctx.say(ZERO_SAY[g] || ZERO_SAY.one, '7⁰ = 1.');
    await ctx.play(AnimGroup([w.reveal('one'), S.eq.add(`${ex('7^0')} = ${blue('1')}`, { id: 'z1' }).anim]));
  });

  beat('negative', {
    learn: 'The same idea: 3⁴ · 3⁻⁴ = 3⁰ = 1, so 3⁻⁴ must be 1/3⁴. A negative exponent means "one over".',
    teach: 'Read the card.',
    ask: 'What does 3⁻⁴ mean, and why?',
    answer: '1/3⁴ = 1/81. The product law gives 3⁴ · 3⁻⁴ = 3⁰ = 1, so 3⁻⁴ is the number that multiplies 3⁴ to 1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.zW.hide(), S.eq.clear()]));
    const card = (S.card = cardOf(ctx, CARD_ZERO, true));
    const nc = chainOf(S.eq, 'n', ex('3^4 \\cdot 3^{-4}'));
    await ctx.play(nc.add());
    await ctx.play(nc.step(ex('3^{4 + (-4)}')));
    await ctx.play(nc.step(ex('3^0'), { runTime: 1 }));
    await ctx.play(nc.step('1', { runTime: 0.8 }));
    const mc = chainOf(S.eq, 'm', ex('3^{-4}'));
    await ctx.play(mc.add());
    await ctx.play(mc.step(ex('\\dfrac{1}{3^4}')));
    await ctx.play(card.show());
  });

  beat('laws', {
    learn: 'Here are the laws together. They hold for every integer exponent, positive, zero or negative. We\'ve seen the first three.',
    teach: 'Read the card.',
    ask: 'What are the Laws of Exponents?',
    answer: 'aᵐaⁿ = aᵐ⁺ⁿ, aᵐ/aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, (ab)ⁿ = aⁿbⁿ and (a/b)ⁿ = aⁿ/bⁿ, for integers m and n and nonzero bases where needed.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.lawCard = CH10.card(ctx.scene, CARD_LAWS, { place: 'top', width: ctx.narrow ? 560 : 640, offset: { top: () => 0.14 * ctx.size.h } });
    await ctx.play(S.lawCard.show());
    await ctx.play(S.lawCard.flash());
  });

  const SQ = '(3a^2b)';
  beat('square-it', {
    learn: 'Simplify (3a²b)(2ab³)². First the square: it reaches every factor inside, (ab)ⁿ = aⁿbⁿ, and multiplies each exponent by 2.',
    teach: 'Watch the 2 reach each factor.',
    ask: 'What is (2ab³)²?',
    answer: '4a²b⁶: squaring a product squares each factor, 2² = 4, (a¹)² = a², (b³)² = b⁶.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // the card is too small to read in a corner, so it leaves; the square's three arcs stay on the first line
    await ctx.play(S.lawCard.hide());
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(`${ex(SQ)}${lav(ex('(2ab^3)'))}^{${vio('2')}}`, { id: 's' }).anim);
    const arcs = [['2', 1], ['a', 1], ['b', 1]].map(([f, n]) => AP.sym.arrow(S.eq, { id: 's', frag: '2', nth: 2 }, { id: 's', frag: f, nth: n }, { color: K.violet, bend: 0.4 }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(wrapLine(S.eq, 's', 's2', `= ${ex(SQ)}${lav(ex('(2^2a^2b^6)'))}`, { runTime: 1.4 }));
    await ctx.play(wrapLine(S.eq, 's2', 's3', `= ${ex(SQ)}${lav(ex('(4a^2b^6)'))}`, { runTime: 1 }));
  });

  const GROUP = [{ id: 'r', text: '12a^4b^7', tex: true }, { id: 'w1', text: '12a^4b^6', tex: true }, { id: 'w2', text: '7a^4b^7', tex: true }];
  const GROUP_SAY = {
    r: 'Right: 3 · 4 = 12, a² · a² = a⁴, and b · b⁶ = b⁷ (b alone is b¹).',
    w1: 'b by itself is b¹, so b · b⁶ = b⁷: 12a⁴b⁷.',
    w2: 'The numbers 3 and 4 multiply; only exponents add. 3 · 4 = 12: 12a⁴b⁷.',
  };
  beat('group-guess', {
    learn: 'Now put like bases together and use the first law. What is (3a²b)(4a²b⁶)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Simplify (3a²b)(4a²b⁶).',
    answer: '12a⁴b⁷: multiply the numbers (12), then add the exponents of each base (a²⁺² = a⁴, b¹⁺⁶ = b⁷).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const { w, g } = await ask(ctx, GROUP, 'r');
    ctx.say(GROUP_SAY[g] || GROUP_SAY.r, 'It is 12a⁴b⁷.');
    await ctx.play(w.reveal('r'));
    // three lines at most: the 2² line leaves, the last line regroups, and the result goes under it
    await ctx.play(AnimGroup([
      S.eq.remove('s2'),
      S.eq.replace('s3', `= 3 \\cdot ${lav('4')} \\cdot ${ex('a^2')}${lav(ex('a^2'))} \\cdot b\\,${lav(ex('b^6'))}`, { key: [['=', '=']], runTime: 1.4 }),
    ]));
    await ctx.play(wrapLine(S.eq, 's3', 's4', `= ${blue('12a^{4}b^{7}')}`));
  });

  beat('cross-bar', {
    learn: 'A factor may cross the fraction bar if its exponent changes sign. So y⁻³ drops down as y³ and x⁻² rises as x²: 5x³/y⁵.',
    teach: 'Watch two factors cross the bar.',
    ask: 'Simplify 10xy⁻³ / (2x⁻²y²) with only positive exponents.',
    answer: '5x³/y⁵. y⁻³ = 1/y³ moves to the bottom as y³ and x⁻² = 1/x² moves to the top as x²; then 10/2 = 5, x · x² = x³, y² · y³ = y⁵.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const cc = chainOf(S.eq, 'c', ex('\\dfrac{10xy^{-3}}{2x^{-2}y^{2}}'));
    await ctx.play(cc.add());
    await ctx.play(cc.step(ex('\\dfrac{10x\\,x^{2}}{2y^{2}y^{3}}'), { key: [['y^{-3}', 'y^{3}'], ['x^{-2}', 'x^{2}']], runTime: 1.4 }));
    await ctx.play(cc.step(ex('\\dfrac{5x^{3}}{y^{5}}')));
  });

  // ================================================================== scientific notation: the decimal point hops
  // The decimal point hops along a line's digits. `digits` are [frag, nth] glyphs of the line, left to right; `plan(R)` turns
  // their stage rects into segments { x0, x1, n, arc }: an arc is one hop (n = 1), a flat glide counts n places at once (the
  // places hidden in an ellipsis). A gray trail of arcs follows the white point under the digits; a violet counter counts.
  const rightOf = (r) => r.x + r.w, mid = (R, j) => (rightOf(R[j - 1]) + R[j].x) / 2;
  function hops(ctx, eq, id, digits, plan, runTime) {
    const u = ctx.uiScale, fns = digits.map(([f, n]) => eq.glyph(id, f, { nth: n }));
    let segs = [], y = 0, depth = 0, total = 0;
    const trail = new E.PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 1.5, z: 41 });
    const dot = new E.Dot([0, 0], { space: 'hud', r: 3.5, z: 42, style: { fill: K.text, stroke: 'none', width: 0 } });
    const count = new Label('0', { space: 'hud', at: [0, 0], size: sz(ctx, 22, 18), color: K.violet, z: 42 });
    const weight = (s) => (s.arc ? 1 : 4);
    const at = (t) => {
      let left = t * total, c = 0;
      for (const s of segs) {
        const w = weight(s);
        if (left > w) { left -= w; c += s.n; continue; }
        const f = left / w;
        return { s, f, c: c + (s.arc ? (f >= 0.5 ? 1 : 0) : Math.floor(s.n * f + 1e-9)) };
      }
      return { s: segs[segs.length - 1], f: 1, c };
    };
    const pt = (s, f) => [s.x0 + (s.x1 - s.x0) * f, y + (s.arc ? depth * Math.sin(Math.PI * f) : 0)];
    const update = (t) => {
      const a = at(t), pts = [];
      for (const s of segs) {
        const last = s === a.s, m = last ? Math.max(1, Math.ceil(10 * a.f)) : 10;
        for (let k = 0; k <= m; k++) pts.push(pt(s, last ? (a.f * k) / m : k / m));
        if (last) break;
      }
      trail.pts = pts.length > 1 ? pts : [pts[0], pts[0]];
      dot.p = pt(a.s, a.f);
      count.content !== String(a.c) && count.setContent(String(a.c));
      count.at = [dot.p[0], y + depth + 18 * u];
      ctx.scene.requestRender();
    };
    const A = new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: () => {
        const R = fns.map((f) => f());
        segs = plan(R);
        y = Math.max(...R.map((r) => r.y + r.h)) - 0.12 * R[0].h;
        depth = 0.35 * R[0].h;
        total = segs.reduce((t, s) => t + weight(s), 0);
        update(0);
        ctx.scene.add(trail, dot, count);
      },
      update,
      finish: () => update(1),
    });
    return { anim: A, count, mobs: [trail, dot, count] };
  }
  const arcsOf = (xs) => xs.slice(1).map((x, i) => ({ x0: xs[i], x1: x, n: 1, arc: true }));
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const SIRIUS = '81{,}000{,}000{,}000{,}000';
  const SIRIUS_DIGITS = [['8', 0], ['1', 0], ...range(0, 11).map((k) => ['0', k])];
  // 9.11 × 10⁻²⁸ written out: 0. then 27 zeros (five, an ellipsis for nineteen, three) then 911
  const TINY = '0.00000\\ldots000911';
  const TINY_DIGITS = [['0', 0], ...range(1, 8).map((k) => ['0', k]), ['9', 0], ['1', 0], ['1', 1]];
  beat('sci', {
    learn: 'Sirius is about 81,000,000,000,000 km away: the point hops 13 places, giving 8.1 × 10¹³. Tiny numbers get negative exponents.',
    teach: 'Count the hops of the decimal point.',
    ask: 'How do you write 81,000,000,000,000 and 0.000…000911 (27 zeros) in scientific notation?',
    answer: '8.1 × 10¹³ (the point moves 13 places left) and 9.11 × 10⁻²⁸ (it moves 28 places right): a number from 1 to 10 times a power of 10.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    // higher than usual: the brace under the second number needs room above the card
    S.eq = topEqs(ctx, 0.12);
    const card = (S.card = cardOf(ctx, CARD_SCI, true));
    await ctx.play(S.eq.note('\\text{Sirius, from Earth (km)}', { id: 'n1' }).anim);
    const ac = chainOf(S.eq, 'a', SIRIUS);
    await ctx.play(ac.add());
    const h1 = hops(ctx, S.eq, 'a', SIRIUS_DIGITS, (R) => arcsOf([rightOf(R[13]) + 1, ...range(1, 13).reverse().map((j) => mid(R, j))]), 1.6);
    await ctx.play(h1.anim);
    await ctx.play(ac.step(`8.1 \\times 10^{${vio('13')}}`, { extra: [h1.count] }));
    await ctx.play(FIG.fade(h1.mobs, 0.4));
    await ctx.play(S.eq.note('\\text{an electron\'s mass (g)}', { id: 'n2' }).anim);
    const ec = chainOf(S.eq, 'e', TINY);
    await ctx.play(ec.add());
    // below the line: above it the note's row would sit on the label
    const zeros = () => AP.sym.brace(S.eq, 'e', ['0', 1], ['0', 8], { side: 'below', color: K.muted, label: '\\text{27 zeros}' });
    await ctx.play(zeros().show());
    const h2 = hops(ctx, S.eq, 'e', TINY_DIGITS, (R) => [
      ...arcsOf([mid(R, 1), mid(R, 2), mid(R, 3), mid(R, 4), mid(R, 5), rightOf(R[5]) + 1]),
      { x0: rightOf(R[5]) + 1, x1: R[6].x - 1, n: 19, arc: false },
      ...arcsOf([R[6].x - 1, mid(R, 7), mid(R, 8), mid(R, 9), mid(R, 10)]),
    ], 2.4);
    await ctx.play(h2.anim);
    await ctx.play(ec.step(`9.11 \\times 10^{${vio('-28')}}`, { extra: [h2.count] }));
    await ctx.play(AnimGroup([FIG.fade(h2.mobs, 0.4), zeros().show()]));
    await ctx.play(card.show());
  });

  const SCI = [{ id: 'r', text: '4.7 \\times 10^{-5}', tex: true }, { id: 'w1', text: '4.7 \\times 10^{5}', tex: true }, { id: 'w2', text: '47 \\times 10^{-6}', tex: true }];
  const SCI_SAY = {
    r: 'Right: the point moves 5 places right to make 4.7, and a small number gets a negative exponent.',
    w1: '4.7 × 10⁵ is 470,000, a huge number. 0.000047 is tiny: its exponent is negative, 4.7 × 10⁻⁵.',
    w2: '47 × 10⁻⁶ has the right value, but scientific notation needs a number from 1 to 10 in front: 4.7 × 10⁻⁵.',
  };
  beat('sci-guess', {
    learn: 'Write 0.000047 in scientific notation.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Write 0.000047 in scientific notation.',
    answer: '4.7 × 10⁻⁵: 4.7 is between 1 and 10, and the decimal point moves 5 places, toward the right, so the exponent is −5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const gc = chainOf(S.eq, 'g', '0.000047');
    await ctx.play(gc.add());
    const { w, g } = await ask(ctx, SCI, 'r');
    ctx.say(SCI_SAY[g] || SCI_SAY.r, 'It is 4.7 × 10⁻⁵.');
    await ctx.play(w.reveal('r'));
    const h = hops(ctx, S.eq, 'g', [['0', 0], ['0', 1], ['0', 2], ['0', 3], ['0', 4], ['4', 0], ['7', 0]], (R) => arcsOf(range(1, 6).map((j) => mid(R, j))), 1.2);
    await ctx.play(h.anim);
    await ctx.play(gc.step(blue('4.7 \\times 10^{-5}'), { extra: [h.count] }));
    await ctx.play(FIG.fade(h.mobs, 0.4));
  });

  // ================================================================== roots
  beat('root', {
    learn: '√49 = 7 because 7² = 49 and 7 isn\'t negative. −7 squares to 49 too, but √ means the root that isn\'t negative. ∛(−125) = −5.',
    teach: 'Read the card.',
    ask: 'Why is √49 = 7 and not −7, and what is ∛(−125)?',
    answer: '√ names the root that is not negative: 7² = 49 and 7 ≥ 0. A cube root can be negative: (−5)³ = −125, so ∛(−125) = −5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const card = (S.card = cardOf(ctx, CARD_ROOT, true));
    await ctx.play(S.eq.add('\\sqrt{49} = 7', { id: 'r' }).anim);
    await ctx.play(S.eq.note(`${ex('7^2')} = 49 \\text{ and } 7 \\ge 0`, { near: 'r' }).anim);
    await ctx.play(S.eq.add(ex('\\sqrt{49} = -7 \\quad ((-7)^2 = 49)'), { id: 'g', color: K.muted }).anim);
    await ctx.play(S.eq.strike('g'));
    await ctx.wait(0.4);
    await ctx.play(S.eq.remove('g'));
    await ctx.play(S.eq.add(ex('\\sqrt[3]{-125} = -5'), { id: 'c' }).anim);
    await ctx.play(S.eq.note(ex('(-5)^3 = -125'), { near: 'c' }).anim);
    await ctx.play(card.show());
  });

  const ROOTQ = [{ id: 'f4', text: '\\sqrt[4]{-16}', tex: true }, { id: 'c3', text: '\\sqrt[3]{-125}', tex: true }, { id: 'f5', text: '\\sqrt[5]{-1}', tex: true }, { id: 'z', text: '\\sqrt{0}', tex: true }];
  const ROOTQ_SAY = {
    f4: 'Right: any real number to the 4th power is 0 or positive, so nothing gives −16. Even roots of negatives don\'t exist.',
    c3: '(−5)³ = −125, so ∛(−125) = −5 exists. The 4th root of −16 doesn\'t: 4th powers are never negative.',
    f5: '(−1)⁵ = −1, so the 5th root of −1 is −1. The 4th root of −16 doesn\'t exist: 4th powers are never negative.',
    z: '√0 = 0, since 0² = 0. The 4th root of −16 doesn\'t exist: 4th powers are never negative.',
  };
  beat('root-guess', {
    learn: 'Which of these is not a real number?',
    teach: 'Tap one of the four boxes below.',
    ask: 'Which of ⁴√(−16), ∛(−125), ⁵√(−1), √0 is not a real number?',
    answer: '⁴√(−16): an even power of a real number is never negative. Odd roots of negatives exist (−5 and −1), and √0 = 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const { w, g } = await ask(ctx, ROOTQ.map((o) => Object.assign({}, o, { text: ex(o.text) })), 'f4');
    ctx.say(ROOTQ_SAY[g] || ROOTQ_SAY.f4, '⁴√(−16) is not a real number.');
    await ctx.play(w.reveal('f4'));
    await ctx.play(S.eq.add(ex('2^4 = 16, \\quad (-2)^4 = 16'), { id: 'f' }).anim);
    await ctx.play(S.eq.note('\\text{no real number to the 4th power is } {-16}', { near: 'f' }).anim);
  });

  beat('undo', {
    learn: 'Taking the square root undoes squaring: √(6²) = 6 and √(2.5²) = 2.5. It seems that √(a²) = a.',
    teach: 'Watch the root undo the square.',
    ask: 'What happens when you take the square root of a square, as in √(6²)?',
    answer: 'You get back the number: √(6²) = √36 = 6. (The next steps show this needs a correction for negative numbers.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(ex('\\sqrt{6^2}'), { id: 'u1' }).anim);
    await ctx.play(S.eq.replace('u1', ex('\\sqrt{6^2} = \\sqrt{36}'), { runTime: 1 }));
    await ctx.play(S.eq.replace('u1', ex('\\sqrt{6^2} = \\sqrt{36} = 6'), { runTime: 0.9 }));
    await ctx.play(S.eq.add(ex('\\sqrt{2.5^2}'), { id: 'u2' }).anim);
    await ctx.play(S.eq.replace('u2', ex('\\sqrt{2.5^2} = \\sqrt{6.25}'), { runTime: 1 }));
    await ctx.play(S.eq.replace('u2', ex('\\sqrt{2.5^2} = \\sqrt{6.25} = 2.5'), { runTime: 0.9 }));
    await ctx.play(S.eq.add(ex('\\sqrt{a^2} = a'), { id: 'rule' }).anim);
  });

  const UNDO = [{ id: 'p6', text: '6', tex: true }, { id: 'm6', text: '-6', tex: true }];
  const UNDO_SAY = {
    p6: 'Right: (−6)² = 36, and √36 = 6. The root of a square didn\'t give back −6.',
    m6: '(−6)² is 36, and √36 is 6, never −6: the root isn\'t negative. So the root didn\'t give back −6.',
  };
  beat('undo-guess', {
    learn: 'Then what is √((−6)²)?',
    teach: 'Tap one of the two boxes below.',
    ask: 'What is √((−6)²)?',
    answer: '6: (−6)² = 36 and √36 = 6, because √ gives the root that is not negative.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.eq.remove('u1'), S.eq.remove('u2')]));
    await ctx.play(S.eq.add(`${ex('\\sqrt{(-6)^2}')} = \\;?`, { id: 'q' }).anim);
    const { w, g } = await ask(ctx, UNDO, 'p6');
    ctx.say(UNDO_SAY[g] || UNDO_SAY.p6, 'It is 6, not −6.');
    await ctx.play(w.reveal('p6'));
  });

  beat('confess', {
    learn: 'I have to confess: √(a²) = a is wrong when a is negative. −6 and 6 square to the same 36, and √36 is 6. The truth: √(a²) = |a|.',
    teach: 'Compare the old rule with the new.',
    ask: 'What is wrong with √(a²) = a, and what is right?',
    answer: 'For negative a, √(a²) is positive while a is negative: √((−6)²) = 6. The correct rule is √(a²) = |a|, the distance of a from 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('|a|')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.confess, S.eq.inset());
    S.L = AP.line(ctx.scene, { span: [-8, 8], ticks: { every: 1, label: ctx.narrow ? 2 : 1 } });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const pm = S.L.point('m6', -6), pp = S.L.point('p6', 6);
    await ctx.play(AnimGroup([pm.show(), pp.show()]));
    S.n36 = wl('36', [0, 2.75], sz(ctx, 22, 17), K.text, { dy: -13 * ctx.uiScale });
    S.arrows = [-6, 6].map((c) => FIG.arrow([c * 0.97, 0.25], [Math.sign(c) * 0.55, 2.75]));
    await ctx.play(AnimGroup([...S.arrows.map((a) => a.show(0.8)), Write(S.n36, { runTime: 0.6 })]));
    await ctx.play(S.eq.add(ex('\\sqrt{a^2} = a'), { id: 'rule' }).anim);
    const nc = chainOf(S.eq, 'n', ex('\\sqrt{(-6)^2}'));
    await ctx.play(nc.add());
    await ctx.play(nc.step('\\sqrt{36}', { runTime: 1 }));
    await ctx.play(nc.step('6', { runTime: 0.8 }));
    const bm = S.L.brace('bm', -6, 0, { side: 'below', label: gold('6') }), bp = S.L.brace('bp', 0, 6, { side: 'below', label: gold('6') });
    await ctx.play(AnimGroup([bm.show(), bp.show()]));
    await ctx.play(nc.step(gold('\\lvert -6 \\rvert'), { runTime: 1 }));
    await ctx.play(S.eq.strike('rule'));
    await ctx.play(S.eq.add(`${ex('\\sqrt{a^2}')} = ${gold('\\lvert a \\rvert')}`, { id: 'abs' }).anim);
  });

  beat('root-product', {
    learn: 'Roots split over products: √(4 · 9) = √4 · √9 = 2 · 3 = 6, the same as √36. That\'s what will settle the skid marks.',
    teach: 'Read the card.',
    ask: 'Is √(4 · 9) equal to √4 · √9?',
    answer: 'Yes: both are 6. In general ⁿ√(ab) = ⁿ√a · ⁿ√b, and the same for quotients, whenever the roots exist.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const card = (S.rootCard = cardOf(ctx, CARD_ROOTS, true));
    const pc = chainOf(S.eq, 'p', '\\sqrt{4 \\cdot 9}');
    await ctx.play(pc.add());
    await ctx.play(pc.step('\\sqrt{4}\\,\\sqrt{9}', { key: [['4', '4'], ['9', '9']] }));
    await ctx.play(pc.step('2 \\cdot 3', { runTime: 1 }));
    await ctx.play(pc.step('6', { runTime: 0.8 }));
    await ctx.play(S.eq.add('\\sqrt{36} = 6', { id: 'q' }).anim);
    await ctx.play(card.show());
  });

  beat('combine', {
    learn: '√18 + √50: take out the largest square from each. 18 = 9 · 2 and 50 = 25 · 2, so the sum is 3√2 + 5√2.',
    teach: 'Watch each square leave its root.',
    ask: 'How do you rewrite √18 and √50?',
    answer: '√18 = √9 · √2 = 3√2 and √50 = √25 · √2 = 5√2, using the root of a product and the largest square factor of each.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // the card is too small to read in a corner, so it leaves
    await ctx.play(AnimGroup([S.rootCard.hide(), S.eq.clear()]));
    S.eq = topEqs(ctx);
    const cc = chainOf(S.eq, 'c', '\\sqrt{18} + \\sqrt{50}');
    await ctx.play(cc.add());
    await ctx.play(cc.step('\\sqrt{9 \\cdot 2} + \\sqrt{25 \\cdot 2}', { wrap: 'c2' }));
    await ctx.play(cc.step('\\sqrt{9}\\,\\sqrt{2} + \\sqrt{25}\\,\\sqrt{2}', { wrap: 'c3' }));
    await ctx.play(cc.step('3\\sqrt{2} + 5\\sqrt{2}', { key: [['+', '+']] }));
  });

  beat('combine-area', {
    learn: '3√2 + 5√2 is a strip √2 high and 3 + 5 long: (3 + 5)√2 = 8√2. Like roots combine just like like terms.',
    teach: 'Watch the two tiles become one.',
    ask: 'What is 3√2 + 5√2, and why?',
    answer: '8√2, by the Distributive Property: 3√2 + 5√2 = (3 + 5)√2. The result is in simplest radical form: no square factor under the root.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('√2')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const card = cardOf(ctx, CARD_SRF, true);
    camNow(ctx, WD.area, ins(S.eq.inset(), card.inset()));
    const R2 = pink('\\sqrt{2}');
    S.A = AP.area(ctx.scene, { at: [0, 0], across: [{ tex: '3', len: 3 }, { tex: '5', len: 5 }], up: [{ tex: '\\sqrt2', len: Math.SQRT2 }], tile: (i) => (i ? '5\\sqrt2' : '3\\sqrt2') });
    await ctx.play(S.A.show());
    const ac = chainOf(S.eq, 'a', `${gold('3')}${R2} + ${gold('5')}${R2}`);
    await ctx.play(ac.add());
    await ctx.play(ac.step(`(${gold('3 + 5')})${R2}`, { extra: [S.A.tile(0, 0).label, S.A.tile(1, 0).label], runTime: 1.4 }));
    await ctx.play(AnimGroup([S.A.merge([[0, 0], [1, 0]], '8\\sqrt2', { runTime: 1.2 }), ac.step(blue('8\\sqrt{2}'))]));
    await ctx.play(card.show());
  });

  // ================================================================== rational exponents and rationalizing
  const THIRD = [{ id: 'two', text: '2', tex: true }, { id: 'eight3', text: '\\dfrac{8}{3}', tex: true }, { id: 'ttf', text: '24', tex: true }];
  const THIRD_SAY = {
    two: 'Right: 2³ = 8, so $8^{1/3}$ = ∛8 = 2. In general $a^{1/n}$ = ⁿ√a.',
    eight3: '(8/3)³ is about 19, not 8. The number whose cube is 8 is 2: $8^{1/3}$ = ∛8 = 2.',
    ttf: '24 is 8 · 3. We need the number whose cube is 8: 2. So $8^{1/3}$ = ∛8 = 2.',
  };
  beat('third-guess', {
    learn: 'What could $8^{1/3}$ mean? If powers of powers still multiply, $(8^{1/3})^3$ = 8. So $8^{1/3}$ is the number whose cube is 8:',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is 8^(1/3), and why?',
    answer: '2. For the law (aᵐ)ⁿ = aᵐⁿ to hold, (8^(1/3))³ = 8¹ = 8, so 8^(1/3) is the cube root of 8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(ex('(8^{1/3})^3'), { id: 't' }).anim);
    await ctx.play(S.eq.replace('t', ex('(8^{1/3})^3 = 8^{(1/3) \\cdot 3}'), { runTime: 1 }));
    await ctx.play(S.eq.replace('t', ex('(8^{1/3})^3 = 8^{(1/3) \\cdot 3} = 8^1 = 8'), { runTime: 1 }));
    const { w, g } = await ask(ctx, THIRD, 'two');
    S.tW = w;
    ctx.say(THIRD_SAY[g] || THIRD_SAY.two, '$8^{1/3}$ = ∛8 = 2.');
    await ctx.play(AnimGroup([w.reveal('two'), S.eq.add(`${ex('8^{1/3} = \\sqrt[3]{8}')} = ${blue('2')}`, { id: 't2' }).anim]));
  });

  beat('m-over-n', {
    learn: 'Then $27^{2/3}$: the 3 below takes a cube root, the 2 above squares. (∛27)² = 3² = 9.',
    teach: 'Read the card.',
    ask: 'What is 27^(2/3)?',
    answer: '9: 27^(2/3) = (∛27)² = 3² = 9. The denominator of the exponent is the root\'s index, the numerator the power.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.tW.hide(), S.eq.clear()]));
    const card = cardOf(ctx, CARD_RAT, true);
    const mc = chainOf(S.eq, 'm', ex('27^{2/3}'));
    await ctx.play(mc.add());
    await ctx.play(mc.step(ex('(\\sqrt[3]{27})^2'), { key: [['27', '27'], ['3', '3'], ['2', '2']], runTime: 1.4 }));
    await ctx.play(mc.step(ex('3^2'), { runTime: 1 }));
    await ctx.play(mc.step(blue('9'), { runTime: 0.8 }));
    await ctx.play(card.show());
  });

  beat('rationalize', {
    learn: 'To clear a root from a denominator, multiply by a form of 1: 3/√5 · √5/√5 = 3√5/5. Same value, no root below.',
    teach: 'Watch the root leave the bottom.',
    ask: 'How do you rewrite 3/√5 with no root in the denominator?',
    answer: 'Multiply top and bottom by √5, which multiplies by 1: 3√5/(√5 · √5) = 3√5/5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = topEqs(ctx);
    const rc = chainOf(S.eq, 'r', '\\dfrac{3}{\\sqrt{5}}');
    await ctx.play(rc.add());
    await ctx.play(AnimGroup([rc.step('\\dfrac{3}{\\sqrt{5}} \\cdot \\dfrac{\\sqrt{5}}{\\sqrt{5}}', { key: [['3', '3']] }), S.eq.note('\\dfrac{\\sqrt{5}}{\\sqrt{5}} = 1', { near: 'r' }).anim]));
    // four fractions in a row would shrink past reading on an upright phone: there the chain goes on under the note
    await ctx.play(rc.step('\\dfrac{3\\sqrt{5}}{\\sqrt{5} \\cdot \\sqrt{5}}', ctx.narrow ? { wrap: 'r2' } : {}));
    await ctx.play(rc.step('\\dfrac{3\\sqrt{5}}{5}', { runTime: 1 }));
  });

  // ================================================================== your turn
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. Write √12 + √75 as one term in simplest radical form.',
    teach: 'Type the answer, then press Check.',
    ask: 'Simplify √12 + √75.',
    answer: '7√3: √12 = √4 · √3 = 2√3 and √75 = √25 · √3 = 5√3, and 2√3 + 5√3 = 7√3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Write √12 + √75 in simplest radical form.', answer: '7√3', vars: [], form: ['exact', 'simplestRadical'],
      keys: { drop: ['x', 'π', '±', '^'] },
      hints: [['√87', 'Roots don’t add under one sign: √12 + √75 isn’t √87. Take a square out of each first.']],
      fallback: 'Find the largest square in 12 and in 75: 4 and 25.',
    }));
    // the expression asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label('\\sqrt{12} + \\sqrt{75}', { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 34 : 44, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'Adding under one root is tempting, but √(36 + 64) = 10 while √36 + √64 = 14. Roots split over products, not sums.',
    teach: 'Compare 10 with 14.',
    ask: 'Why isn\'t √12 + √75 equal to √87?',
    answer: 'The root of a sum is not the sum of roots: √(36 + 64) = 10 but √36 + √64 = 14. Only products split: √12 = 2√3 and √75 = 5√3, so the sum is 7√3 ≈ 12.1, while √87 ≈ 9.3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('7√3')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = topEqs(ctx);
    const sc = chainOf(S.eq, 's', '\\sqrt{36 + 64}'), tc = chainOf(S.eq, 't', '\\sqrt{36} + \\sqrt{64}');
    await ctx.play(sc.add());
    await ctx.play(tc.add());
    await ctx.play(AnimGroup([sc.step('\\sqrt{100}', { runTime: 1 }), tc.step('6 + 8', { runTime: 1 })]));
    await ctx.play(AnimGroup([sc.step('10', { runTime: 0.8 }), tc.step(`14 \\;${gray('\\ne 10')}`, { runTime: 0.8 })]));
    const yc = chainOf(S.eq, 'y', '\\sqrt{12} + \\sqrt{75}');
    await ctx.play(yc.add());
    // three lines at most (D2): on an upright phone the whole chain would shrink past reading, so √4 √3 + √25 √3 becomes
    // 2√3 + 5√3 in place there
    await ctx.play(yc.step('\\sqrt{4}\\,\\sqrt{3} + \\sqrt{25}\\,\\sqrt{3}'));
    await ctx.play(ctx.narrow ? yc.swap('2\\sqrt{3} + 5\\sqrt{3}') : yc.step('2\\sqrt{3} + 5\\sqrt{3}'));
    await ctx.play(yc.step(blue('7\\sqrt{3}')));
  });

  // ================================================================== the skids again: slide the second car's skid
  const STOPS = FIG.slideStops;
  const stopsText = () => STOPS.map((d) => `${S.hits.has(d) ? '●' : '○'} ${d} ft`).join('    ');
  const SLIDE_DONE = '120 ft, four times the skid, gives 60 mi/h, twice the speed. 270 ft, nine times the skid, gives 90 mi/h, three times.';
  beat('skid-slide', {
    learn: 'Back to the skids. Drag the end of the second car\'s skid. Stop at 120 feet, then at 270 feet, and read the speeds.',
    teach: 'Drag the white dot along the road.',
    ask: 'How does the speed change when the skid is 4 or 9 times as long?',
    answer: 'It doubles at 4 times (30 → 60 mi/h) and triples at 9 times (30 → 90 mi/h): the speed grows like the square root of the skid length.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('120 feet'), TG('270 feet')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.hits = new Set();
    S.d = FIG.skidA;
    S.ro = readoutOf(ctx, [
      { id: 'd', tex: gold('d'), value: () => S.d, dp: 0, unit: 'ft' },
      { id: 's', tex: 's = \\sqrt{30d}', value: () => FIG.speed(S.d), dp: 1, unit: 'mi/h' },
    ]);
    S.count = counter(ctx, stopsText());
    camNow(ctx, WD.slide, ins(S.ro.inset(), counterIns(ctx)));
    const { x0, x1, snap, y } = FIG.slide;
    S.road = lane(FIG.lanes.B, 300);
    S.first = Text('first car: 30 ft, 30 mi/h', { at: [-10, FIG.lanes.h + px(ctx, 16)], align: 'left', size: sz(ctx, 16, 12), color: K.muted, z: 20 });
    S.carS = makeCar(FIG.lanes.B, () => S.d);
    await ctx.play(AnimGroup([FadeIn(S.road, { runTime: 0.5 }), FadeIn(S.carS.mobs, { runTime: 0.5 }), Write(S.first, { runTime: 0.6 })]));
    // the track snaps every 10 ft, and within 14 px of 120 or 270 it pulls onto the stop: on an upright phone 10 ft is about
    // 5 px, too fine for a finger
    const seg = CH10.onSegment([x0, y], [x1, y], { snapT: snap / (x1 - x0) }), magnet = px(ctx, 14);
    const param = (p) => {
      const t = seg.param(p), d = x0 + t * (x1 - x0), hit = STOPS.find((c) => Math.abs(c - d) <= magnet);
      return hit === undefined ? t : (hit - x0) / (x1 - x0);
    };
    const track = Object.assign((p) => seg.at(param(p)), seg, { t: param, param });
    S.h = CH10.handle(ctx.scene, [S.d, y], { id: 'd', project: track, valueText: (p) => `skid ${Math.round(p[0])} feet` });
    S.h.on('change', (ev) => { S.d = ev.p[0]; });
    S.h.on('release', () => {
      S.d = Math.round(S.h.p()[0]);
      if (STOPS.includes(S.d)) S.hits.add(S.d);
      S.count.setContent(stopsText());
      Object.assign(ctx.store, { d: S.d, hits: [...S.hits] });
      if (S.hits.size >= STOPS.length) { try { ctx.say(SLIDE_DONE, 'Four times as far: twice as fast.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.hits.size >= STOPS.length;
    if (ctx.rebuilding) {
      if (ctx.store.hits) for (const v of ctx.store.hits) S.hits.add(v);
      if (ctx.store.d !== undefined) { S.d = ctx.store.d; S.h.setDraft([S.d, y]); }
      S.count.setContent(stopsText());
      if (done()) ctx.say(SLIDE_DONE, 'Four times as far: twice as fast.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.hits.size });
    S.h.lock();
    await moveOn(ctx);
  });

  const RESOLVE_SAY = {
    x2: 'You picked 2 times: right. Four times the skid is √4 = 2 times the speed: 30 mi/h became 60 mi/h.',
    x4: 'You picked 4 times, but the speed is a root: √(30 · 4d) = √4 · √(30d), so four times the skid is twice the speed.',
    x16: 'You picked 16 times, squaring the 4. The root does the opposite: √4 = 2, so four times the skid is twice the speed.',
  };
  beat('resolve', {
    learn: 'Four times the skid: √(30 · 4 · 30) = √4 · √(30 · 30) = 2 · 30. The root turns 4 times as far into 2 times as fast.',
    teach: 'Compare your guess with the blue.',
    ask: 'Why was the second car going exactly twice as fast?',
    answer: 'Its skid was 4 times as long, and the root of a product splits: √(30 · 4d) = √4 · √(30d) = 2√(30d). 30 mi/h became 60 mi/h.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, SKID_TINT());
    ctx.say();
    S.eq = eqsOf(ctx);
    const w = (S.sW = options(ctx, SKID));
    w.setDraft(S.sGuess); w.lock();
    camNow(ctx, WD.road, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    S.dA = FIG.skidA; S.dB = FIG.skidB;
    S.carA = makeCar(FIG.lanes.A, () => S.dA);
    S.carB = makeCar(FIG.lanes.B, () => S.dB);
    S.lA = skidLabel(ctx, '30\\text{ ft}', FIG.skidA / 2, FIG.lanes.A, true);
    S.lB = skidLabel(ctx, '120\\text{ ft}', FIG.skidB / 2, FIG.lanes.B, false);
    await ctx.play(AnimGroup([drawRoad(ctx), FadeIn([...S.carA.mobs, ...S.carB.mobs], { runTime: 0.6 }), Write(S.lA, { runTime: 0.5 }), Write(S.lB, { runTime: 0.5 })]));
    // the first car's speed, then the second car's whole chain on two lines
    await ctx.play(S.eq.add('s_1 = \\sqrt{30 \\cdot 30} = 30', { id: 'a' }).anim);
    const bc = chainOf(S.eq, 'b', 's_2', '\\sqrt{30 \\cdot 120}');
    await ctx.play(bc.add());
    await ctx.play(bc.step('\\sqrt{4 \\cdot 30 \\cdot 30}', { key: [['30', '30']] }));
    await ctx.play(bc.step('\\sqrt{4} \\cdot \\sqrt{30 \\cdot 30}', { wrap: 'b2' }));
    await ctx.play(bc.step('2 \\cdot 30', { runTime: 1 }));
    await ctx.play(bc.step(blue('60'), { runTime: 0.9 }));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.sGuess] || RESOLVE_SAY.x2, 'Twice as fast: 60 mi/h.');
    await ctx.play(w.reveal('x2'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Exponents count factors: add them to multiply powers, subtract to divide, multiply for a power of a power; a⁰ = 1 and a⁻ⁿ = 1/aⁿ.',
    'ⁿ√a is the number whose nth power is a; $a^{m/n} = (\\sqrt[n]{a})^m$, and √(a²) = |a|.',
    'Roots split over products, never over sums: take squares out and combine like roots.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'The Laws of Exponents with zero and negative exponents; roots and rational exponents, with √(a²) = |a|; roots split over products, not sums, which gives simplest radical form.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a square field is mowed only around its edge. How much grass gets cut? Factoring will find out without counting corners twice.',
    teach: 'Next: Algebraic Expressions',
    ask: 'What question does the next lesson start from?',
    answer: 'The area of a strip mowed around the edge of a square field; factoring a difference of two squares answers it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, WD.field);
    const s = FIG.field.side;
    S.field = E.Poly([[0, 0], [s, 0], [s, s], [0, s]], { closed: true, stroke: K.text, width: 2, fill: K.muted, fillOpacity: 0.15, z: 4 });
    await ctx.play(Create(S.field, { runTime: 1 }));
    S.mow = 0;
    S.strip = [0, 1, 2, 3].map((k) => {
      const m = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: K.muted, fillOpacity: 0.5, z: 5 });
      m.addUpdater(() => { const r = FIG.strip(S.mow)[k]; m.pts = r ? [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]] : [[0, 0], [0, 0], [0, 0], [0, 0]]; });
      return m;
    });
    S.mower = new E.Dot(FIG.mower(0), { r: 6, z: 12, style: { fill: K.text, stroke: 'none', width: 0 } });
    S.mower.addUpdater((m) => { m.p = FIG.mower(S.mow); });
    ctx.scene.add(...S.strip);
    await ctx.play(FadeIn(S.mower, { runTime: 0.3 }));
    await ctx.play(anim(3, (t) => { S.mow = 4 * t; }, E.rate.smooth));
    S.q = wl('?', [s / 2, s - FIG.field.strip / 2], sz(ctx, 20, 15), K.text);
    await ctx.play(AnimGroup([FIG.fade([S.mower], 0.4), Write(S.q, { runTime: 0.5 })]));
  });

  root.LESSON = { title: 'Exponents and Radicals', beats, tint: [] };
})(window);
