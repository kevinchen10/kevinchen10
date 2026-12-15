// "Rational Expressions": the opening quote, then the beats, written for someone meeting the ideas for the first time: a
// fraction of polynomials follows the rules of number fractions. Cancel common factors (never terms) and keep out the x that
// makes a bottom 0; multiply straight across and divide by turning the divisor over; add over a common bottom, the LCD; clear
// a fraction of fractions with the LCD of its parts and a root below with its conjugate. One idea per beat, a reason after
// each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds
// what later beats reuse; the first real beat (circuit) resets it, so replaying the beats up to any step always rebuilds the
// same picture.
// Colors, for the whole lesson: white the first fraction, R₁ and its 3 Ω, the wires, the real line and settled results;
// lavender the second fraction being combined, R₂ and its 6 Ω; pink the common factor, wherever it is: the factor that
// cancels, the factor a fraction is missing from the LCD, and the multiplier that clears a compound fraction or a root (x²,
// R₁R₂, 3 − √5); violet (periwinkle) exponents; gold the excluded numbers and the domain's end on the real line; gray notes,
// tags, tick numbers, current chevrons and canceled factors. The learner's guess yellow, the truth blue; green and red only
// mean right and wrong.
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
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, o));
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
  // every exponent violet: ^{…} and ^n become ^{\textcolor{violet}{…}} (an exponent already colored is left alone)
  const ex = (t) => t.replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  const fr = (a, b) => `\\dfrac{${a}}{${b}}`;
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // a sideways phone: wide but short, so the lines of a beat are smaller and start higher
  const short = (ctx) => !ctx.narrow && ctx.size.h < 450;
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['x − 3', 'x − 2', 'x²', '3 − √5', 'R₁R₂', '2 ohms', '6 ohms'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // the column beside a figure (right on a wide stage, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow || short(ctx) ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 320, maxNarrow: 3 }, o));
  const TOP = (ctx) => (short(ctx) ? 0.04 : ctx.narrow ? 0.16 : 0.14);
  // (maxNarrow 4 is for the wide top stack; worked chains on a phone pass PHONE3: at most three lines, the oldest fading)
  const PHONE3 = (ctx) => (ctx.narrow ? { maxNarrow: 3 } : {});
  const topEqs = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : short(ctx) ? 22 : 28, gap: ctx.narrow ? 10 : short(ctx) ? 6 : 12, maxNarrow: 4, offset: { top: () => (S.lift ?? TOP(ctx)) * ctx.size.h } }, o));
  // a card at the bottom needs the room: the lines rise (S.lift, a fraction of the stage height; eqStart puts them back)
  const liftTo = (v, runTime = 0.6) => { const a = S.lift ?? v; return anim(runTime, (k) => { S.lift = a + (v - a) * k; }, E.rate.smooth); };
  const eqStart = (eq) => { S.lift = null; S.eq = eq; return eq; };
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : short(ctx) ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  // (a card's lines are 1.3 em apart, so its fractions are \tfrac: an inline \dfrac reaches into the next line; a name too
  // long for a phone's card is shortened: the kit's name is one line that does not wrap, so on a phone the longest form that
  // fits inside the frame is taken (as the kit sizes a card: its width at most the room between the Back and Continue zones
  // less 16 px, the name 14 px in from the left, 15 px with 0.04 em letter spacing, all × uiScale, teaching mode 1.25; the
  // name may take the right padding but keeps 4 px from the frame)
  const SHORT_NAME = { 'Multiplying and dividing fractions': ['Multiplying & dividing fractions', 'Multiplying & dividing'] };
  const nameOf = (ctx, name, width) => {
    const list = ctx.narrow && SHORT_NAME[name];
    if (!list) return name;
    const u = ctx.scene.uiScale || 1, b = ctx.scene.baseInsets, room = Math.min(width * u, ctx.size.w - b.left - b.right - 16 * u) - 18 * u;
    const wide = (t) => W.measure(t, { size: 15 * u }).w + 0.04 * 15 * u * t.length;
    return list.find((t) => wide(t) <= room) || list[list.length - 1];
  };
  const cardOf = (ctx, c, eqsAbove = false) => {
    const width = ctx.narrow ? 560 : 640;
    return CH10.card(ctx.scene, { name: nameOf(ctx, c.name, width), text: c.text.replace(/\\dfrac/g, '\\tfrac') },
      { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width });
  };
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // a guess's boxes under the lines of a beat with no figure
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }
  // A worked chain that stays on screen: each step writes "= new" after the line instead of replacing it, so the whole working
  // is there at rest. The old last term morphs into the new one while a copy of it stays behind. A wrap starts a new line
  // "= new" under another (at most three lines: where a phone needs a fourth, the oldest fades, rule D2), its glyphs flying
  // from the line above; swap rewrites the last term in
  // place (only where a phone has no room). Marks (cancels, arcs, braces) on a line that a step rewrites leave with it; the
  // beat draws them again on the new line.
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
  // where the n occurrences of a fragment sit in a line (reading order, as eqs.glyph and AP.sym count them): each one's nth,
  // its center, and whether it is above the line's middle (a fraction's top) or below it (its bottom)
  const spots = (eq, id, frag, n) => {
    const box = eq.rect(id), mid = box.y + box.h / 2;
    return Array.from({ length: n }, (_, k) => { const r = eq.glyph(id, frag, { nth: k })(); const y = r.y + r.h / 2; return { k, x: r.x + r.w / 2, y, top: y < mid }; });
  };
  const byX = (l) => l.slice().sort((a, b) => a.x - b.x);
  const tops = (l) => byX(l.filter((s) => s.top)), bottoms = (l) => byX(l.filter((s) => !s.top));
  // the k occurrences furthest right, as cancel picks
  const rightmost = (eq, id, frag, n, k) => byX(spots(eq, id, frag, n)).slice(-k).map((s) => [frag, s.k]);
  const cancel = (eq, id, picks) => AP.sym.cancel(eq, id, picks, { runTime: 0.7 });
  // a label that writes as copies of its glyphs fly from another (a note's numbers flying down to the line)
  const flyFrom = (lab, src, runTime = 1) => E.TransformMatchingTex(new Label('\\,', { at: [0, 0], size: 10 }), lab, { extra: [src], runTime });

  const CARD_DOMAIN = { name: 'Domain of an expression', text: 'The set of real numbers the variable may take. No denominator may be 0, and no square root (or other even root) may be of a negative number.' };
  // each formula is one group with its comma inside, so a narrow card breaks lines only between formulas
  const CARD_CANCEL = { name: 'Canceling common factors', text: `\${\\dfrac{A${pink('C')}}{B${pink('C')}} = \\dfrac{A}{B}}$ when \${${pink('C')} \\ne 0}.$ A factor of the whole top and the whole bottom cancels. Factor both first: only factors cancel, never terms.` };
  const CARD_MULDIV = { name: 'Multiplying and dividing fractions', text: '${\\dfrac{A}{B} \\cdot \\dfrac{C}{D} = \\dfrac{AC}{BD}}$ and ${\\dfrac{A}{B} \\div \\dfrac{C}{D} = \\dfrac{A}{B} \\cdot \\dfrac{D}{C}}.$ Factor everything, then cancel common factors.' };
  const CARD_ADD = { name: 'Adding fractions', text: '${\\dfrac{A}{C} + \\dfrac{B}{C} = \\dfrac{A + B}{C}}.$ Rewrite each fraction over a common denominator, best the least one (LCD: each factor at its highest power), then add the tops.' };

  // ================================================================== the hook: two resistors side by side
  const R2 = lav('R_2');
  const R_EQ = `R = ${fr('1', `${fr('1', 'R_1')} + ${fr('1', R2)}`)}`;
  const HOOK_TINT = () => [TL('6 ohms')];
  // the circuit of FIG.circuit: wires, the white and lavender zigzags, terminals, the nodes A and B, the labels, the current's
  // gray chevrons and the bracket "R = ?" under it all
  function circuitParts(ctx) {
    const C = FIG.circuit, P = {};
    const path = (pts, color = K.text, w = 2) => E.Poly(pts, { closed: false, stroke: color, width: w, z: 5 });
    P.wires = [...C.leads, C.top.in, C.top.out, C.bottom.in, C.bottom.out].map((p) => path(p));
    P.zig1 = path(C.top.zig);
    P.zig2 = path(C.bottom.zig, K.lav);
    P.terms = C.terminals.map((p) => new E.Dot(p, { r: 5, style: { fill: K.black, stroke: K.text, width: 2 }, z: 6 }));
    P.nodes = C.nodes.map((p) => new E.Dot(p, { r: 4, style: { fill: K.text, stroke: 'none', width: 0 }, z: 6 }));
    const ls = sz(ctx, 22, 18);
    P.l1 = wl('3\\ \\Omega', C.labels.r1, ls, K.text, { valign: 'bottom' });
    P.l2 = wl('6\\ \\Omega', C.labels.r2, ls, K.lav, { valign: 'top' });
    P.lead = C.lead.map((p) => path(FIG.chevron(p), K.muted));
    P.split = C.branches.map((p) => path(FIG.chevron(p), K.muted));
    P.bracket = path(C.bracket, K.muted);
    P.R = wl('R = \\mathord{?}', C.bracketLabel, sz(ctx, 24, 19), K.text, { valign: 'top' });
    P.all = [...P.wires, P.zig1, P.zig2, ...P.terms, ...P.nodes, P.l1, P.l2, ...P.lead, ...P.split, P.bracket, P.R];
    // wires, then the zigzags, then the labels; the current runs along the lead and splits at A
    P.show = (fast = 1) => LaggedStart([
      Create(P.wires, { runTime: 0.9 * fast }), AnimGroup([FadeIn([...P.terms, ...P.nodes], { runTime: 0.4 * fast })]),
      Create([P.zig1, P.zig2], { runTime: 0.8 * fast }),
      AnimGroup([Write(P.l1, { runTime: 0.5 * fast }), Write(P.l2, { runTime: 0.5 * fast })]),
      LaggedStart(P.lead.map((m) => FadeIn(m, { runTime: 0.3 * fast, shift: [12, 0] })), { lagRatio: 0.5 }),
      AnimGroup(P.split.map((m) => FadeIn(m, { runTime: 0.4 * fast, shift: [12, 0] }))),
      AnimGroup([Create(P.bracket, { runTime: 0.5 * fast }), Write(P.R, { runTime: 0.5 * fast })]),
    ], { lagRatio: 0.55 });
    return P;
  }

  beat('circuit', {
    learn: 'Two resistors, 3 ohms and 6 ohms, sit side by side, so current can take either path. Their total resistance R is this fraction of fractions.',
    teach: 'Watch the current split in two.',
    ask: 'What does the picture show?',
    answer: 'Two resistors of 3 Ω and 6 Ω joined in parallel, and the formula R = 1/(1/R₁ + 1/R₂) for their total resistance.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, HOOK_TINT());
    ctx.say();
    eqStart(eqsOf(ctx));
    camNow(ctx, WD.circuit, S.eq.inset());
    S.P = circuitParts(ctx);
    await ctx.play(S.P.show());
    await ctx.play(S.eq.add(R_EQ, { id: 'r', runTime: 1 }).anim);
  });

  const CIRCUIT = [{ id: 'a2', text: '2 ohms' }, { id: 'a9', text: '9 ohms' }, { id: 'a45', text: '4.5 ohms' }];
  beat('circuit-guess', {
    learn: 'What is the total resistance R of the two together?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is R when R₁ = 3 Ω and R₂ = 6 Ω?',
    answer: 'Held until the end of the lesson: 2 Ω, since 1/3 + 1/6 = 1/2, or R₁R₂/(R₁ + R₂) = 18/9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, HOOK_TINT());
    ctx.say();
    const w = (S.cW = options(ctx, CIRCUIT));
    await ctx.play(cam(ctx, WD.circuit, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.cg = await ctx.ask(w, { default: 'a2' });
    ctx.say('Saved. Fractions of fractions are this lesson\'s last stop; we\'ll check your pick there.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== rational expressions and their domains
  beat('rational', {
    learn: 'A rational expression is a fraction whose top and bottom are both polynomials. √x/(x + 1) isn\'t one: √x is not a polynomial.',
    teach: 'Compare the three fractions.',
    ask: 'What makes a fraction a rational expression?',
    answer: 'Its numerator and denominator are both polynomials; (2x − 1)/(x² + 4) is one, √x/(x + 1) is not, because √x is not a polynomial.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    eqStart(topEqs(ctx, { gap: ctx.narrow ? 40 : 46 }));
    const gap = ctx.narrow ? '\\qquad' : '\\qquad\\quad';
    await ctx.play(S.eq.add(ex(`${fr('2x - 1', 'x^2 + 4')} ${gap} ${fr('x^3 + x', 'x - 5')} ${gap} ${fr('\\sqrt{x}', 'x + 1')}`), { id: 'f', runTime: 1.2 }).anim);
    // a gray tag under each bottom
    const u = ctx.uiScale, ts = sz(ctx, 17, 13);
    const tag = (frag, tex) => {
      const g = S.eq.glyph('f', frag);
      return new Label(tex, { space: 'hud', at: () => { const r = g(); return [r.x + r.w / 2, r.y + r.h + 10 * u]; }, valign: 'top', size: ts, color: K.muted, z: 30 });
    };
    // (on a phone the row fills the room between the Back and Continue zones, so the third tag, centered under its bottom,
    // breaks into three short lines to stay clear of Continue)
    const not = ctx.narrow ? '\\begin{matrix}\\text{not}\\\\ \\text{rational:}\\\\ \\sqrt{x}\\end{matrix}' : '\\text{not rational: }\\sqrt{x}';
    S.tags = [tag('x^2 + 4', '\\text{rational}'), tag('x - 5', '\\text{rational}'), tag('x + 1', not)];
    await ctx.play(LaggedStart(S.tags.map((t) => FadeIn(t, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  const DOM = [{ id: 'r', text: 'all x except 3 and −2' }, { id: 'w1', text: 'all x except −1' }, { id: 'w2', text: 'all real numbers' }];
  const DOM_SAY = {
    r: 'Right: x² − x − 6 = (x − 3)(x + 2) is 0 at x = 3 and x = −2, and we can\'t divide by 0.',
    w1: 'At x = −1 the top is 0, and 0 divided by −4 is just 0. Only a zero bottom is a problem: x = 3 and x = −2.',
    w2: 'A polynomial is defined for every x, but a fraction isn\'t: here the bottom is 0 at x = 3 and at x = −2.',
  };
  const DOM_EQ = ex(fr('x + 1', 'x^2 - x - 6'));
  beat('domain-guess', {
    learn: 'Which numbers may x be in (x + 1)/(x² − x − 6)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the domain of (x + 1)/(x² − x − 6)?',
    answer: 'Every real number except 3 and −2, where the bottom (x − 3)(x + 2) is 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx, { maxNarrow: 4 }));
    const w = (S.dW = options(ctx, DOM));
    camNow(ctx, WD.domain, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    S.dL = lineOf(ctx, FIG.lines.domain.span);
    S.dc = chainOf(S.eq, 'd', DOM_EQ);
    await ctx.play(AnimGroup([S.dL.show({ runTime: 0.8 }), S.dc.add()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(DOM_SAY[g] || DOM_SAY.r, 'Holes where the bottom is 0.');
    await ctx.play(w.reveal('r'));
  });

  // the real line of a domain: the line, its white open intervals and the gold labels (with leaders) at the left-out numbers
  // (AP.line puts what it makes on stage at once, so the intervals are made only when they are shown)
  // with the working in a right column, frame room above the line so it sits below the column's last row (an interval to
  // ∞ runs to the stage's edge, under the column)
  const under = (box, up) => (S.eq.inset().right ? [box[0], box[1], box[2], box[3] + up] : box);
  const lineOf = (ctx, span) => AP.line(ctx.scene, { span, ticks: { every: 1, label: ctx.size.w >= 700 ? 1 : 2 } });
  function domainLine(ctx, L, pieces, golds) {
    const ivs = pieces.map(([a, b, open], k) => L.interval(`d${k}`, [a, b], { open, lift: FIG.ivLift }));
    const u = ctx.uiScale;
    const labs = golds.map((c) => wl(c < 0 ? `-${-c}` : `${c}`, [c, FIG.goldLift], sz(ctx, 20, 16), K.gold, { valign: 'bottom' }));
    const leads = golds.map((c) => {
      const m = E.Line([c, FIG.ivLift], [c, FIG.goldLift], { stroke: K.gold, width: 1, z: 6 });
      m.addUpdater(() => { m.pts = [[c, FIG.ivLift + px(ctx, 8)], [c, FIG.goldLift - px(ctx, 3)]]; });
      return m;
    });
    void u;
    return { ivs, labs, leads };
  }
  // the two gray notes of a domain beat (the numbers that are left out): on a phone each is a gray line at full size (a
  // note's 70% is too small to read there), and both leave once their numbers are on the real line, so the beat ends on
  // two rows, the expression and the domain
  const domNote = (ctx, tex, id) => (ctx.narrow ? S.eq.add(gray(tex), { id, runTime: 0.6 }) : S.eq.note(tex, { id }));
  const dropNotes = async (ctx) => { if (ctx.narrow) await ctx.play(AnimGroup([S.eq.remove('n1'), S.eq.remove('n2')])); };

  beat('domain', {
    learn: 'Factor the bottom: (x − 3)(x + 2). Those two numbers are cut out, and the domain is the whole line minus two holes.',
    teach: 'Find the two holes on the line.',
    ask: 'How do you find the domain of a rational expression?',
    answer: 'Factor the denominator and leave out every x that makes it 0; here x = 3 and x = −2, so the domain is (−∞, −2) ∪ (−2, 3) ∪ (3, ∞).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.dW.hide(), cam(ctx, WD.domain, S.eq.inset(), 0.6)]));
    await ctx.play(S.dc.step(fr('x + 1', '(x - 3)(x + 2)'), { key: [['x + 1', 'x + 1']], runTime: 1.3 }));
    const n1 = domNote(ctx, 'x - 3 = 0 \\text{ at } x = 3', 'n1'), n2 = domNote(ctx, 'x + 2 = 0 \\text{ at } x = -2', 'n2');
    await ctx.play(n1.anim);
    await ctx.play(n2.anim);
    const D = domainLine(ctx, S.dL, [[-Infinity, -2, [true, true]], [-2, 3, [true, true]], [3, Infinity, [true, true]]], [-2, 3]);
    // (all at once: an interval is on stage from the moment it is made)
    await ctx.play(AnimGroup(D.ivs.map((iv) => iv.show({ runTime: 1 }))));
    await ctx.play(AnimGroup([flyFrom(D.labs[0], n2.label), flyFrom(D.labs[1], n1.label), Create(D.leads, { runTime: 0.6 })]));
    await dropNotes(ctx);
    const iv = [[-Infinity, -2], [-2, 3], [3, Infinity]].map((e) => AP.intervalTex(e, [true, true])).join(' \\cup ');
    await ctx.play(S.eq.add(iv, { id: 'iv', runTime: 1 }).anim);
  });

  beat('domain-root', {
    learn: 'With a root on top there are two rules: √x needs x ≥ 0, and the bottom x − 4 can\'t be 0. The domain is [0, 4) ∪ (4, ∞).',
    teach: 'Read the card.',
    ask: 'What is the domain of √x/(x − 4)?',
    answer: '[0, 4) ∪ (4, ∞): x must be at least 0 for the square root, and x ≠ 4 so the bottom is not 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx, { maxNarrow: 4 }));
    const card = cardOf(ctx, CARD_DOMAIN, true);
    camNow(ctx, under(WD.root, 1.6), ins(S.eq.inset(), card.inset()));
    await ctx.play(S.eq.add(fr('\\sqrt{x}', 'x - 4'), { id: 'f' }).anim);
    const n1 = domNote(ctx, '\\sqrt{x} \\text{ needs } x \\ge 0', 'n1'), n2 = domNote(ctx, 'x - 4 \\ne 0', 'n2');
    await ctx.play(n1.anim);
    await ctx.play(n2.anim);
    const L = lineOf(ctx, FIG.lines.root.span);
    await ctx.play(L.show({ runTime: 0.8 }));
    const D = domainLine(ctx, L, [[0, 4, [false, true]], [4, Infinity, [true, true]]], [0, 4]);

    // (all at once: an interval is on stage from the moment it is made)
    await ctx.play(AnimGroup(D.ivs.map((iv) => iv.show({ runTime: 1 }))));
    await ctx.play(AnimGroup([flyFrom(D.labs[0], n1.label), flyFrom(D.labs[1], n2.label), Create(D.leads, { runTime: 0.6 })]));
    await dropNotes(ctx);
    await ctx.play(S.eq.add(`${AP.intervalTex([0, 4], [false, true])} \\cup ${AP.intervalTex([4, Infinity], [true, true])}`, { id: 'iv', runTime: 1 }).anim);
    await ctx.play(card.show());
  });

  // ================================================================== canceling common factors
  const HOLE_TINT = () => [TP('x − 3')];
  beat('hole', {
    learn: 'Factor the top: (x + 3)(x − 3). The x − 3 above and below cancel, leaving x + 3, for every x but 3, where the fraction was undefined.',
    teach: 'Watch the common factor cancel.',
    ask: 'Simplify (x² − 9)/(x − 3).',
    answer: 'x + 3, for x ≠ 3: the top factors as (x + 3)(x − 3), and the common factor x − 3 cancels, as AC/BC = A/B. At x = 3 the original fraction is undefined.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, HOLE_TINT());
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    const card = cardOf(ctx, CARD_CANCEL, true);
    const hc = chainOf(S.eq, 'h', ex(fr('x^2 - 9', 'x - 3')));
    await ctx.play(hc.add());
    await ctx.play(hc.step(fr(`(x + 3)${pink('(x - 3)')}`, pink('x - 3')), { runTime: 1.4 }));
    await ctx.play(cancel(S.eq, 'h', rightmost(S.eq, 'h', 'x - 3', 3, 2)));
    await ctx.play(hc.step(`x + 3 \\qquad ${gray('x \\ne 3')}`, { wrap: 'h2', key: [], runTime: 1.2 }));
    await ctx.play(AnimGroup([liftTo(short(ctx) ? 0.02 : ctx.narrow ? 0.08 : 0.05), card.show()]));
  });

  const nearText = () => `${S.met3 ? '●' : '○'} x = 3 ${S.others.size >= 2 ? '●' : '○'} two other values`;
  const NEAR_DONE = 'They agree at every x but 3. There the fraction is 0/0, undefined, while x + 3 is 6. Canceling is fine if we keep x ≠ 3.';
  beat('near-three', {
    learn: 'Drag x along the line and compare the fraction with x + 3. Try x = 3 too.',
    teach: 'Drag the white dot along the line.',
    ask: 'Are (x² − 9)/(x − 3) and x + 3 the same?',
    answer: 'For every x except 3 they give the same number; at x = 3 the fraction is 0/0, undefined, while x + 3 = 6. So (x² − 9)/(x − 3) = x + 3 with x ≠ 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, HOLE_TINT());
    await wipe(ctx, 0.5);
    ctx.say();
    const N = FIG.lines.near;
    S.x = N.start; S.met3 = false; S.others = new Set();
    const UNDEF = gray('\\text{undefined}');
    S.ro = readoutOf(ctx, [
      { id: 'x', tex: 'x', value: () => S.x, dp: 1 },
      { id: 'fr', tex: ex(fr('x^2 - 9', 'x - 3')), value: () => (Math.abs(S.x - 3) < 1e-9 ? UNDEF : FIG.hole(S.x)), dp: 1 },
      { id: 'sum', tex: 'x + 3', value: () => S.x + 3, dp: 1 },
    ]);
    S.count = counter(ctx, nearText());
    camNow(ctx, WD.near, ins(S.ro.inset(), counterIns(ctx)));
    S.L = AP.line(ctx.scene, { span: N.span, ticks: { every: 1, label: 1 } });
    await ctx.play(S.L.show({ runTime: 0.8 }));
    const seg = CH10.onSegment([N.track[0], 0], [N.track[1], 0], { snapT: N.snap / (N.track[1] - N.track[0]) });
    S.h = CH10.handle(ctx.scene, [S.x, 0], { id: 'x', project: seg, valueText: (p) => `x = ${Math.round(p[0] * 2) / 2}` });
    S.h.on('change', (ev) => { S.x = Math.round(ev.p[0] * 2) / 2; });
    const record = (x) => { if (x === 3) S.met3 = true; else S.others.add(x); };
    S.h.on('release', () => {
      S.x = Math.round(S.h.p()[0] * 2) / 2;
      record(S.x);
      S.count.setContent(nearText());
      Object.assign(ctx.store, { x: S.x, met3: S.met3, others: [...S.others] });
      if (S.met3 && S.others.size >= 2) { try { ctx.say(NEAR_DONE, 'Equal everywhere but x = 3.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.met3 && S.others.size >= 2;
    if (ctx.rebuilding) {
      if (ctx.store.met3) S.met3 = true;
      if (ctx.store.others) for (const v of ctx.store.others) S.others.add(v);
      if (ctx.store.x !== undefined) { S.x = ctx.store.x; S.h.setDraft([S.x, 0]); }
      S.count.setContent(nearText());
      if (done()) ctx.say(NEAR_DONE, 'Equal everywhere but x = 3.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (S.met3 ? 1 : 0) + Math.min(2, S.others.size) });
    S.h.lock();
    await moveOn(ctx);
  });

  const CAN = [{ id: 'r', text: '\\dfrac{x + 2}{x + 1}', tex: true }, { id: 'w1', text: '\\dfrac{4}{x + 2}', tex: true }, { id: 'w2', text: '\\dfrac{x - 2}{x - 1}', tex: true }];
  const CAN_SAY = {
    r: 'Right: (x − 2)(x + 2) over (x − 2)(x + 1). The common factor x − 2 cancels.',
    w1: 'That cancels the x²\'s, but x² is a term here, not a factor. Factor first: the common factor is x − 2.',
    w2: 'Check the bottom: (x + 2)(x − 1) is x² + x − 2. It\'s (x − 2)(x + 1), so x − 2 is what cancels.',
  };
  beat('cancel-guess', {
    learn: 'Simplify (x² − 4)/(x² − x − 2). Which is it?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is (x² − 4)/(x² − x − 2) in lowest terms?',
    answer: '(x + 2)/(x + 1): the top is (x − 2)(x + 2), the bottom (x − 2)(x + 1), and x − 2 cancels.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    S.tc = chainOf(S.eq, 't', ex(fr('x^2 - 4', 'x^2 - x - 2')));
    await ctx.play(S.tc.add());
    const { w, g } = await ask(ctx, CAN, 'r');
    S.tW = w;
    paint(ctx, [TP('x − 2')]);
    ctx.say(CAN_SAY[g] || CAN_SAY.r, 'x − 2 is the common factor.');
    await ctx.play(w.reveal('r'));
  });

  beat('terms-not-factors', {
    learn: 'Only factors cancel, never terms. Test x = 1: the fraction is −3/−2 = 3/2, but 4/(x + 2) gives 4/3. Factor first, then cancel.',
    teach: 'Compare the two values at x = 1.',
    ask: 'Why can\'t the x²\'s in (x² − 4)/(x² − x − 2) cancel?',
    answer: 'x² is a term, added to the rest, not a factor multiplying it; only a factor of the whole top and the whole bottom cancels. At x = 1 the fraction is 3/2, and 4/(x + 2) is 4/3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('x − 2')]);
    ctx.say();
    await ctx.play(S.tW.hide());
    await ctx.play(S.tc.step(fr(`${pink('(x - 2)')}(x + 2)`, `${pink('(x - 2)')}(x + 1)`), { runTime: 1.4 }));
    await ctx.play(cancel(S.eq, 't', rightmost(S.eq, 't', 'x - 2', 3, 2)));
    await ctx.play(S.tc.step(blue(fr('x + 2', 'x + 1')), { wrap: 't2', runTime: 1.2 }));
    await ctx.play(S.eq.add(gray(`x = 1{:}\\ \\ ${fr('-3', '-2')} = ${fr('3', '2')},\\ \\ ${fr('4', '3')} \\ne ${fr('3', '2')}`), { id: 'c', runTime: 1 }).anim);
  });

  // ================================================================== multiplying and dividing
  beat('multiply', {
    learn: 'To multiply, put tops over bottoms and factor everything. Then x − 2 and one x + 5 cancel: 2(x + 3)/(x + 5).',
    teach: 'Watch the common factors cancel.',
    ask: 'What is (x² + x − 6)/(x² + 10x + 25) · (2x + 10)/(x − 2)?',
    answer: '2(x + 3)/(x + 5): it is (x + 3)(x − 2) · 2(x + 5) over (x + 5)²(x − 2), and x − 2 and one x + 5 cancel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    const mc = chainOf(S.eq, 'm', ex(`${fr('x^2 + x - 6', 'x^2 + 10x + 25')} \\cdot ${lav(fr('2x + 10', 'x - 2'))}`));
    await ctx.play(mc.add());
    await ctx.play(mc.step(fr(`(x + 3)${pink('(x - 2)')} \\cdot ${lav('2')}${pink('(x + 5)')}`, `${pink('(x + 5)')}(x + 5)${pink('(x - 2)')}`), { wrap: 'm2', runTime: 1.4 }));
    // x − 2 above and below; the x + 5 above and the first one below
    const f5 = spots(S.eq, 'm2', 'x + 5', 3);
    S.mPicks = [...spots(S.eq, 'm2', 'x - 2', 2).map((s) => ['x - 2', s.k]), ['x + 5', tops(f5)[0].k], ['x + 5', bottoms(f5)[0].k]];
    await ctx.play(cancel(S.eq, 'm2', S.mPicks));
    await ctx.play(mc.step(blue(fr('2(x + 3)', 'x + 5')), { wrap: 'm3', runTime: 1.2 }));
  });

  const DIV = [{ id: 'r', text: 'Flip the second fraction, then multiply' }, { id: 'w1', text: 'Flip the first fraction, then multiply' }, { id: 'w2', text: 'Multiply them straight across' }];
  const DIV_SAY = {
    r: 'Right: dividing by a fraction is multiplying by its reciprocal. Turn the divisor over and multiply.',
    w1: 'That gives the answer upside down. Turn over the divisor, the fraction you divide by: here, the second.',
    w2: 'That multiplies them instead. To divide, turn the second fraction over first, then multiply.',
  };
  const DIV_EQ = ex(`${fr('x - 5', 'x^2 - 9')} \\div ${lav(fr('x^2 - 4x - 5', 'x^2 + 5x + 6'))}`);
  beat('divide-guess', {
    learn: 'Dividing by a fraction. What\'s the first move?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How do you divide one rational expression by another?',
    answer: 'Invert the divisor (the second fraction) and multiply: A/B ÷ C/D = A/B · D/C.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, PHONE3(ctx)));
    S.vc = chainOf(S.eq, 'v', DIV_EQ);
    await ctx.play(S.vc.add());
    const { w, g } = await ask(ctx, DIV, 'r', { layout: 'auto' });
    S.vW = w;
    ctx.say(DIV_SAY[g] || DIV_SAY.r, 'Turn the divisor over, then multiply.');
    await ctx.play(w.reveal('r'));
  });

  beat('divide', {
    learn: 'Turn the second fraction over and multiply. Factor, and x − 5 and x + 3 cancel: (x + 2)/((x − 3)(x + 1)).',
    teach: 'Read the card.',
    ask: 'What is (x − 5)/(x² − 9) ÷ (x² − 4x − 5)/(x² + 5x + 6)?',
    answer: '(x + 2)/((x − 3)(x + 1)): invert and multiply, factor every polynomial, then cancel x − 5 and x + 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.vW.hide());
    const card = cardOf(ctx, CARD_MULDIV, true);
    const n = ctx.narrow;
    // the divisor turns over: its top and bottom trade places, and ÷ becomes ·
    await ctx.play(S.vc.step(ex(`${fr('x - 5', 'x^2 - 9')} \\cdot ${lav(fr('x^2 + 5x + 6', 'x^2 - 4x - 5'))}`),
      { wrap: n ? 'v2' : undefined, key: [['x^2 - 4x - 5', 'x^2 - 4x - 5'], ['x^2 + 5x + 6', 'x^2 + 5x + 6']], runTime: 1.4 }));
    const fid = n ? 'v3' : 'v2';
    await ctx.play(S.vc.step(fr(`${pink('(x - 5)')}${lav('(x + 2)')}${pink('(x + 3)')}`, `(x - 3)${pink('(x + 3)')}${pink('(x - 5)')}${lav('(x + 1)')}`), { wrap: fid, runTime: 1.4 }));
    S.vPicks = [...spots(S.eq, fid, 'x - 5', 2).map((s) => ['x - 5', s.k]), ...spots(S.eq, fid, 'x + 3', 2).map((s) => ['x + 3', s.k])];
    await ctx.play(cancel(S.eq, fid, S.vPicks));
    const res = blue(fr('x + 2', '(x - 3)(x + 1)'));
    // (a phone's column is too narrow for the factored fraction and the result on one line: the result gets its own line
    // and the problem's line, the oldest, fades: the last three lines stay, ending on the result)
    await ctx.play(S.vc.step(res, { wrap: n ? 'v4' : 'v3', runTime: 1.2 }));
    await ctx.play(AnimGroup([liftTo(short(ctx) ? 0.01 : 0.02), card.show()]));
  });

  // ================================================================== adding over a common bottom
  const ADD = [{ id: 'r', text: '\\dfrac{5}{6}', tex: true }, { id: 'w1', text: '\\dfrac{1}{5}', tex: true }, { id: 'w2', text: '\\dfrac{2}{5}', tex: true }];
  const ADD_SAY = {
    r: 'Right: 1/2 = 3/6 and 1/3 = 2/6, so the sum is 5/6. Same bottoms first, then add the tops.',
    w1: '1/5 adds the bottoms, but the sum must be more than 1/2 and 1/5 is less. Over 6: 3/6 + 2/6 = 5/6.',
    w2: '2/5 adds tops and bottoms, and it\'s less than 1/2 alone, so it can\'t be. Over 6: 3/6 + 2/6 = 5/6.',
  };
  beat('add-guess', {
    learn: 'Before letters, numbers. What is 1/2 + 1/3?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is 1/2 + 1/3?',
    answer: '5/6: rewrite both over 6, 3/6 + 2/6, and add the tops.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx));
    S.ac = chainOf(S.eq, 'a', `${fr('1', '2')} + ${lav(fr('1', '3'))}`);
    await ctx.play(S.ac.add());
    const { w, g } = await ask(ctx, ADD, 'r');
    S.aW = w;
    ctx.say(ADD_SAY[g] || ADD_SAY.r, '3/6 + 2/6 = 5/6.');
    await ctx.play(w.reveal('r'));
  });

  beat('common-bottom', {
    learn: 'Tops add only over a common bottom. 6 is the smallest number 2 and 3 both go into: the least common denominator, the LCD.',
    teach: 'Read the card.',
    ask: 'Why is the LCD of 1/2 and 1/3 equal to 6?',
    answer: '6 is the smallest number that both 2 and 3 divide; multiplying 1/2 by 3/3 and 1/3 by 2/2 puts both over 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.aW.hide());
    const card = cardOf(ctx, CARD_ADD, true);
    await ctx.play(S.ac.step(`${fr(`1 \\cdot ${pink('3')}`, `2 \\cdot ${pink('3')}`)} + ${lav(fr(`1 \\cdot ${pink('2')}`, `3 \\cdot ${pink('2')}`))}`, { runTime: 1.4 }));
    await ctx.play(S.ac.step(`${fr('3', '6')} + ${lav(fr('2', '6'))}`, { wrap: 'a2', runTime: 1.2 }));
    await ctx.play(S.ac.step(blue(fr('5', '6')), { runTime: 1 }));
    await ctx.play(AnimGroup([liftTo(short(ctx) ? 0.02 : ctx.narrow ? 0.1 : 0.06), card.show()]));
  });

  beat('lcd', {
    learn: 'Same idea with letters. The LCD is (x + 3)(x − 1): each fraction gets the factor it\'s missing, then the tops add.',
    teach: 'Watch each fraction get its factor.',
    ask: 'What is 2/(x + 3) + x/(x − 1)?',
    answer: '(x² + 5x − 2)/((x + 3)(x − 1)): over the LCD the tops are 2(x − 1) and x(x + 3), which add to x² + 5x − 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, Object.assign({ gap: ctx.narrow ? 24 : short(ctx) ? 22 : 24 }, PHONE3(ctx))));
    const lc = chainOf(S.eq, 'l', `${fr('2', 'x + 3')} + ${lav(fr('x', 'x - 1'))}`);
    await ctx.play(lc.add());
    await ctx.play(lc.step(`${fr(`2${pink('(x - 1)')}`, `(x + 3)${pink('(x - 1)')}`)} + ${fr(`${lav('x')}${pink('(x + 3)')}`, `${lav('(x - 1)')}${pink('(x + 3)')}`)}`, { wrap: 'l2', runTime: 1.4 }));
    // the 2 and the x multiply the factor beside them
    const x1 = tops(spots(S.eq, 'l2', 'x - 1', 3))[0], x3 = tops(spots(S.eq, 'l2', 'x + 3', 3))[0], xs = tops(spots(S.eq, 'l2', 'x', 7));
    const arcs = [
      AP.sym.arrow(S.eq, { id: 'l2', frag: '2', nth: 0 }, { id: 'l2', frag: 'x - 1', nth: x1.k }, { side: 'above', bend: 0.45 }),
      AP.sym.arrow(S.eq, { id: 'l2', frag: 'x', nth: xs[1].k }, { id: 'l2', frag: 'x + 3', nth: x3.k }, { side: 'above', bend: 0.45 }),
    ];
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(lc.step(fr(ex('2x - 2 + x^2 + 3x'), '(x + 3)(x - 1)'), { wrap: 'l3', runTime: 1.4 }));
    await ctx.play(lc.step(blue(fr('x^{2} + 5x - 2', '(x + 3)(x - 1)')), { wrap: ctx.narrow ? 'l4' : undefined, runTime: 1.3 }));
  });

  const LCD = [{ id: 'r', text: '(x - 2)(x + 2)^2', tex: true }, { id: 'w1', text: '(x - 2)(x + 2)^3', tex: true }, { id: 'w2', text: '(x + 2)^2', tex: true }];
  const LCD_SAY = {
    r: 'Right: take each factor once, at its highest power: x − 2 once, x + 2 squared.',
    w1: 'That multiplies the two bottoms. It works, but it\'s bigger than needed: x + 2 only needs its highest power, 2.',
    w2: '(x + 2)² isn\'t a multiple of (x − 2)(x + 2): the factor x − 2 is missing. The LCD is (x − 2)(x + 2)².',
  };
  const SQ = `(x + 2)^{${vio('2')}}`;
  beat('lcd-guess', {
    learn: 'The bottoms are (x − 2)(x + 2) and (x + 2)². Which is their least common denominator?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the LCD of (x − 2)(x + 2) and (x + 2)²?',
    answer: '(x − 2)(x + 2)²: every factor that appears, each at the highest power it has in either bottom.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, Object.assign({ gap: ctx.narrow ? 24 : short(ctx) ? 22 : 24 }, PHONE3(ctx))));
    S.sc = chainOf(S.eq, 's', `${ex(fr('1', 'x^2 - 4'))} - ${lav(fr('3', SQ))}`);
    await ctx.play(S.sc.add());
    await ctx.play(S.sc.step(`${fr('1', '(x - 2)(x + 2)')} - ${lav(fr('3', SQ))}`, { wrap: ctx.narrow ? 's2' : undefined, runTime: 1.3 }));
    const { w, g } = await ask(ctx, LCD, 'r');
    S.sW = w;
    ctx.say(LCD_SAY[g] || LCD_SAY.r, 'Each factor once, at its highest power.');
    await ctx.play(w.reveal('r'));
  });

  const LCD_BOT = `(x - 2)(x + 2)^{${vio('2')}}`;
  beat('subtract', {
    learn: 'Over the LCD the minus reaches the whole second top: −3(x − 2) is −3x + 6. Gather: (−2x + 8) over (x − 2)(x + 2)²; nothing cancels.',
    teach: 'Watch the minus reach both terms.',
    ask: 'What is 1/(x² − 4) − 3/(x + 2)²?',
    answer: '(−2x + 8)/((x − 2)(x + 2)²): the tops over the LCD are (x + 2) and 3(x − 2); subtracting gives x + 2 − 3x + 6 = −2x + 8, and −2(x − 4) shares no factor with the bottom.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.sW.hide());
    const n = ctx.narrow, id = n ? 's3' : 's2';
    await ctx.play(S.sc.step(fr(`${pink('(x + 2)')} - ${lav('3')}${pink('(x - 2)')}`, LCD_BOT), { wrap: id, runTime: 1.4 }));
    // the minus with the 3 reaches both terms of x − 2
    const xs = tops(spots(S.eq, id, 'x', 4)), m2 = tops(spots(S.eq, id, '- 2', 2))[0];
    const arcs = [
      AP.sym.arrow(S.eq, { id, frag: '- 3', nth: 0 }, { id, frag: 'x', nth: xs[1].k }, { side: 'above', bend: 0.5 }),
      AP.sym.arrow(S.eq, { id, frag: '- 3', nth: 0 }, { id, frag: '- 2', nth: m2.k }, { side: 'above', bend: 0.4 }),
    ];
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.wait(0.3);
    const exp = fr('x + 2 - 3x + 6', LCD_BOT);
    if (n) await ctx.play(S.sc.swap(exp, { runTime: 1.3 }));
    else await ctx.play(S.sc.step(exp, { wrap: 's3', runTime: 1.3 }));
    await ctx.play(n ? S.sc.swap(blue(fr('-2x + 8', '(x - 2)(x + 2)^{2}')), { runTime: 1.2 }) : S.sc.step(blue(fr('-2x + 8', '(x - 2)(x + 2)^{2}')), { runTime: 1.2 }));
    await ctx.play(S.sc.step(gray(fr('-2(x - 4)', '(x - 2)(x + 2)^{2}')), { runTime: 1.2 }));
    // (a phone has room for three rows: "nothing cancels" is in the caption there, not a fourth row)
    if (!n) await ctx.play(S.eq.note('\\text{nothing cancels}', { id: 'nc', near: 's3' }).anim);
  });

  // ================================================================== fractions of fractions, and a root below
  const X2 = `${pink('x')}^{${vio('2')}}`;
  beat('compound', {
    learn: 'A compound fraction has fractions inside it. Multiply its top and bottom by x², the LCD of the small ones, and they clear: x/(x − 2).',
    teach: 'Watch the small fractions clear.',
    ask: 'Simplify (1 + 2/x)/(1 − 4/x²).',
    answer: 'x/(x − 2): multiplying top and bottom by x² gives (x² + 2x)/(x² − 4) = x(x + 2)/((x − 2)(x + 2)), and x + 2 cancels.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('x²')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, PHONE3(ctx)));
    const n = ctx.narrow;
    const cc = chainOf(S.eq, 'c', fr(`1 + ${fr('2', 'x')}`, `1 - ${fr('4', 'x^{2}')}`));
    await ctx.play(cc.add());
    await ctx.play(cc.step(fr(`\\Bigl(1 + ${fr('2', 'x')}\\Bigr)${X2}`, `\\Bigl(1 - ${fr('4', 'x^{2}')}\\Bigr)${X2}`), { wrap: n ? 'c2' : undefined, runTime: 1.4 }));
    const fid = n ? 'c3' : 'c2';
    await ctx.play(cc.step(fr(ex('x^2 + 2x'), ex('x^2 - 4')), { wrap: fid, runTime: 1.3 }));
    await ctx.play(cc.step(fr(`x${pink('(x + 2)')}`, `(x - 2)${pink('(x + 2)')}`), { runTime: 1.3 }));
    S.cPicks = rightmost(S.eq, fid, 'x + 2', 2, 2);
    await ctx.play(cancel(S.eq, fid, S.cPicks));
    const res = blue(fr('x', 'x - 2'));
    await ctx.play(cc.step(res, { wrap: n ? 'c4' : 'c3', runTime: 1.1 }));
  });

  const CONJ = [{ id: 'r', text: '3 - \\sqrt{5}', tex: true }, { id: 'w1', text: '\\sqrt{5}', tex: true }, { id: 'w2', text: '3 + \\sqrt{5}', tex: true }];
  const CONJ_SAY = {
    r: 'Right: (3 + √5)(3 − √5) = 9 − 5 = 4, a difference of squares from the last lesson. No root is left.',
    w1: 'That makes the bottom 3√5 + 5: still a root. The conjugate 3 − √5 makes a difference of squares.',
    w2: '(3 + √5)² is 14 + 6√5: still a root. Change the sign: 3 − √5 makes a difference of squares.',
  };
  beat('conjugate-guess', {
    learn: 'To clear the root from the bottom of 4/(3 + √5), multiply top and bottom by what?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What do you multiply by to rationalize the denominator of 4/(3 + √5)?',
    answer: 'Its conjugate 3 − √5, top and bottom: (3 + √5)(3 − √5) = 3² − (√5)² = 4 has no root.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, Object.assign({ gap: ctx.narrow ? 48 : short(ctx) ? 40 : 46 }, PHONE3(ctx))));
    S.jc = chainOf(S.eq, 'j', fr('4', '3 + \\sqrt{5}'));
    // room under the first lines for the brace's tag
    await ctx.play(S.jc.add());
    const { w, g } = await ask(ctx, CONJ, 'r');
    S.jW = w;
    paint(ctx, [TP('3 − √5')]);
    ctx.say(CONJ_SAY[g] || CONJ_SAY.r, 'Multiply by the conjugate 3 − √5.');
    await ctx.play(w.reveal('r'));
  });

  const C5 = pink('(3 - \\sqrt{5})');
  beat('conjugate', {
    learn: '3 + √5 and 3 − √5 are conjugates; their product is 9 − 5 = 4. So 4/(3 + √5) = 4(3 − √5)/4 = 3 − √5.',
    teach: 'Watch the root leave the bottom.',
    ask: 'What is 4/(3 + √5) with a rational denominator?',
    answer: '3 − √5: multiplying top and bottom by 3 − √5 gives 4(3 − √5)/(9 − 5), and the 4s cancel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('3 − √5')]);
    ctx.say();
    await ctx.play(S.jW.hide());
    const n = ctx.narrow, bid = n ? 'j2' : 'j';
    await ctx.play(S.jc.step(fr(`4${C5}`, `(3 + \\sqrt{5})${C5}`), { wrap: n ? 'j2' : undefined, runTime: 1.4 }));
    // the bottom is a difference of squares: a gray tag under it
    const par = (f, n2) => spots(S.eq, bid, f, n2);
    const lp = bottoms(par('(', 3))[0], rp = bottoms(par(')', 3)).slice(-1)[0];
    const br = AP.sym.brace(S.eq, bid, ['(', lp.k], [')', rp.k], { side: 'below', color: K.muted, label: ex('A^2 - B^2'), size: sz(ctx, 16, 13) });
    await ctx.play(br.show());
    const fid = n ? 'j3' : 'j2';
    await ctx.play(S.jc.step(fr(`4${C5}`, '9 - 5'), { wrap: fid, runTime: 1.3 }));
    await ctx.play(S.jc.step(fr(`4${C5}`, '4'), { runTime: 1.1 }));
    S.jPicks = rightmost(S.eq, fid, '4', 3, 2);
    await ctx.play(cancel(S.eq, fid, S.jPicks));
    const res = blue('3 - \\sqrt{5}');
    await ctx.play(S.jc.step(res, { wrap: n ? 'j4' : 'j3', runTime: 1 }));
  });

  // ================================================================== common errors
  const ERR = [{ id: 'r', text: '\\sqrt{ab} = \\sqrt{a}\\,\\sqrt{b}', tex: true }, { id: 'w1', text: '\\sqrt{a + b} = \\sqrt{a} + \\sqrt{b}', tex: true }, { id: 'w2', text: '\\dfrac{1}{a} + \\dfrac{1}{b} = \\dfrac{1}{a + b}', tex: true }];
  const ERR_SAY = {
    r: 'Right: roots split over a product, as in Exponents and Radicals, but never over a sum.',
    w1: 'Try a = 9 and b = 16: √25 = 5, but √9 + √16 = 7. Roots split over products, not sums.',
    w2: 'Try a = b = 2: 1/2 + 1/2 = 1, but 1/(2 + 2) = 1/4. Fractions add over a common bottom.',
  };
  beat('errors-guess', {
    learn: 'Which of these is true for all positive numbers a and b?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which is true for all positive a and b: √(ab) = √a√b, √(a + b) = √a + √b, or 1/a + 1/b = 1/(a + b)?',
    answer: 'Only √(ab) = √a√b. Numbers break the other two: √(9 + 16) = 5 but √9 + √16 = 7; 1/2 + 1/2 = 1 but 1/(2 + 2) = 1/4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    const { w, g } = await ask(ctx, ERR, 'r', { layout: 'auto', size: ctx.narrow ? 17 : 20 });
    ctx.say(ERR_SAY[g] || ERR_SAY.r, 'Roots split over products, not sums.');
    await ctx.play(w.reveal('r'));
  });

  const ERRS = [[ex('(a + b)^2'), ex('a^2 + b^2')], ['\\sqrt{a + b}', '\\sqrt{a} + \\sqrt{b}'], [`${fr('1', 'a')} + ${fr('1', 'b')}`, fr('1', 'a + b')]];
  beat('errors', {
    learn: 'Rules for multiplying don\'t carry over to adding. Each of these fails: try a = b = 1 in the first, (1 + 1)² = 4, not 2.',
    teach: 'Read the three warnings.',
    ask: 'Why are (a + b)² = a² + b², √(a + b) = √a + √b and 1/a + 1/b = 1/(a + b) wrong?',
    answer: 'Each applies a rule for products to a sum. One set of numbers is enough to break each: a = b = 1 gives 4 ≠ 2; a = 9, b = 16 gives 5 ≠ 7; a = b = 2 gives 1 ≠ 1/4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(topEqs(ctx, { gap: ctx.narrow ? 22 : short(ctx) ? 10 : 22 }));
    // each line writes with room for its sign, and the ≠ is drawn last
    for (let k = 0; k < ERRS.length; k++) {
      const [a, b] = ERRS[k];
      await ctx.play(S.eq.add(`${a} \\mathrel{\\phantom{\\ne}} ${b}`, { id: `e${k}`, runTime: 0.9 }).anim);
      await ctx.play(S.eq.replace(`e${k}`, `${a} \\ne ${b}`, { runTime: 0.6 }));
    }
  });

  // ================================================================== your turn
  const YT = `${fr('2', 'x + 1')} + ${lav(fr('1', 'x - 3'))}`;
  beat('your-turn', {
    learn: 'Your turn. Write 2/(x + 1) + 1/(x − 3) as a single fraction.',
    teach: 'Type the answer, then press Check.',
    ask: 'What is 2/(x + 1) + 1/(x − 3) as one fraction?',
    answer: '(3x − 5)/((x + 1)(x − 3)): over the LCD the tops are 2(x − 3) = 2x − 6 and x + 1, which add to 3x − 5. (x² − 2x − 3 as the bottom is also right.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' for the summary; the unadded sum and an uncanceled factor get the form's own
    // "Right value; now …" message (a right value never reaches the hints)
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Write 2/(x + 1) + 1/(x − 3) as one fraction.', answer: '(3x-5)/((x+1)(x-3))', vars: ['x'], lo: -6, hi: 6,
      form: ['exact', 'oneFraction'], preview: '', keys: { drop: ['π', '√', '±'] },
      hints: [
        ['3/(2x-2)', 'That adds the tops and adds the bottoms. Rewrite both over (x + 1)(x − 3) first, then add the tops.'],
        ['(3x-2)/((x+1)(x-3))', 'Close: 2(x − 3) is 2x − 6, not 2x − 3. The top is 2x − 6 + x + 1.'],
        ['3/((x+1)(x-3))', 'Each top must be multiplied by the factor its bottom is missing: 2(x − 3) and 1(x + 1).'],
      ],
      fallback: 'Use the LCD (x + 1)(x − 3): the tops become 2(x − 3) and x + 1. Add them over it.',
    }));
    // the sum asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label(YT, { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 30 : short(ctx) ? 32 : 40, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: '3/(2x − 2) adds tops and bottoms. Test x = 0: the sum is 2 − 1/3 = 5/3, but 3/(−2) = −3/2. Over the LCD: (3x − 5)/((x + 1)(x − 3)).',
    teach: 'Compare the two values at x = 0.',
    ask: 'Why is 2/(x + 1) + 1/(x − 3) not 3/(2x − 2)?',
    answer: 'Fractions don\'t add top to top and bottom to bottom. At x = 0 the sum is 5/3 while 3/(2x − 2) is −3/2; over the LCD the sum is (3x − 5)/((x + 1)(x − 3)), which is 5/3 at x = 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    eqStart(topEqs(ctx, { gap: ctx.narrow ? 14 : short(ctx) ? 8 : 18 }));
    await ctx.play(S.eq.add(`${YT} \\overset{?}{=} ${fr('3', '2x - 2')}`, { id: 'q', runTime: 1 }).anim);
    await ctx.play(S.eq.add(gray(`x = 0{:}\\ \\ 2 - \\tfrac{1}{3} = \\tfrac{5}{3},\\ \\ \\tfrac{3}{-2} = -\\tfrac{3}{2}`), { id: 'z', runTime: 1 }).anim);
    await ctx.play(S.eq.replace('q', `${YT} \\ne ${fr('3', '2x - 2')}`, { runTime: 0.8 }));
    const yc = chainOf(S.eq, 'y', fr(`2(x - 3) + ${lav('(x + 1)')}`, '(x + 1)(x - 3)'));
    await ctx.play(yc.add({ runTime: 1 }));
    await ctx.play(yc.step(blue(fr('3x - 5', '(x + 1)(x - 3)')), { runTime: 1.2 }));
  });

  // ================================================================== the hook again: clearing the fraction of fractions
  const RR = `${pink(`R_1${R2}`)}`;
  beat('parallel', {
    learn: 'R is a compound fraction. Multiply its top and bottom by R₁R₂, the LCD of the small fractions: R = R₁R₂ over R₁ + R₂.',
    teach: 'Watch the small fractions clear.',
    ask: 'Why is 1/(1/R₁ + 1/R₂) equal to R₁R₂/(R₁ + R₂)?',
    answer: 'Multiplying top and bottom by R₁R₂ turns 1 into R₁R₂ and 1/R₁ + 1/R₂ into R₂ + R₁; a compound fraction clears when multiplied by the LCD of its parts.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('R₁R₂')]);
    ctx.say();
    await wipe(ctx, 0.5);
    eqStart(eqsOf(ctx, { gap: ctx.narrow ? 22 : short(ctx) ? 26 : 30 }));
    camNow(ctx, WD.circuit, S.eq.inset());
    S.P = circuitParts(ctx);
    await ctx.play(S.P.show(0.5));
    const pc = chainOf(S.eq, 'p', R_EQ);
    await ctx.play(pc.add());
    await ctx.play(pc.step(fr(`1 \\cdot ${RR}`, `\\Bigl(${fr('1', 'R_1')} + ${fr('1', R2)}\\Bigr)${RR}`), { wrap: 'p2', runTime: 1.4 }));
    // the bottom's R₁R₂ reaches each small fraction
    const low = (f, n) => spots(S.eq, 'p2', f, n).sort((a, b) => b.y - a.y)[0];
    const rr = bottoms(spots(S.eq, 'p2', 'R_1R_2', 2))[0];
    const arcs = ['R_1', 'R_2'].map((f, k) => AP.sym.arrow(S.eq, { id: 'p2', frag: 'R_1R_2', nth: rr.k }, { id: 'p2', frag: f, nth: low(f, 3).k }, { side: 'below', bend: 0.35 + 0.12 * k }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(pc.step(fr(`R_1${R2}`, `${R2} + R_1`), { wrap: 'p3', runTime: 1.3 }));
  });

  const RESOLVE_SAY = {
    a2: 'You picked 2 ohms: right. R = 18/9 = 2, less than either resistor: two paths let more current through than one.',
    a9: 'You picked 9 ohms: that treats 1/3 + 1/6 as 1/9, adding the bottoms. It\'s 1/2, so R = 2 ohms, less than either one.',
    a45: 'You picked 4.5 ohms, the average. But two paths let more current through than either alone: R = 18/9 = 2 ohms.',
  };
  beat('resolve', {
    learn: 'R = (3 · 6)/(3 + 6) = 18/9 = 2 ohms, less than either resistor: two paths let more current through. 9 Ω treats 1/3 + 1/6 as 1/9.',
    teach: 'Compare your guess with the answer.',
    ask: 'What is the total resistance, and why isn\'t it 9 Ω or 4.5 Ω?',
    answer: '2 Ω: R = R₁R₂/(R₁ + R₂) = 18/9. 9 Ω comes from 1/3 + 1/6 = 1/9, adding the bottoms; 4.5 Ω is the average. Two paths make R smaller than either resistor.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('2 ohms')]);
    ctx.say();
    eqStart(eqsOf(ctx));
    const w = (S.cW = options(ctx, CIRCUIT));
    w.setDraft(S.cg); w.lock();
    camNow(ctx, WD.circuit, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    S.P = circuitParts(ctx);
    await ctx.play(S.P.show(0.5));
    const rc = chainOf(S.eq, 'r', `R = ${fr(`R_1${R2}`, `${R2} + R_1`)}`);
    await ctx.play(rc.add());
    // 3 and 6 fly from the resistors' labels
    await ctx.play(rc.step(fr(`3 \\cdot ${lav('6')}`, `${lav('6')} + 3`), { extra: [S.P.l1, S.P.l2], runTime: 1.4 }));
    await ctx.play(rc.step(fr('18', '9'), { wrap: 'r2', runTime: 1.2 }));
    await ctx.play(rc.step(blue('2\\ \\Omega'), { runTime: 1 }));
    // the bracket's "?" becomes the answer
    const P = S.P, nl = wl(`R = ${blue('2\\ \\Omega')}`, FIG.circuit.bracketLabel, sz(ctx, 24, 19), K.text, { valign: 'top' });
    await ctx.play(E.TransformMatchingTex(P.R, nl, { runTime: 1 }));
    P.R = nl;
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.cg] || RESOLVE_SAY.a2, '2 ohms: R = R₁R₂/(R₁ + R₂) = 18/9.');
    await ctx.play(w.reveal('a2'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Factor first, then cancel only common factors, never terms. Keep out every x that makes a bottom 0.',
    'Multiply tops and bottoms; to divide, turn the divisor over and multiply. To add, rewrite over the LCD, then add the tops.',
    'Clear a compound fraction by multiplying top and bottom by the LCD of its parts; clear a root below with its conjugate.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Cancel only common factors, after factoring, and track the domain; multiply straight across, divide by inverting, add over the LCD; clear compound fractions with the LCD and roots with the conjugate.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // the arrow (FIG.arrow's strokes), following state() → { tip, d } every frame
  function arrowMob(state) {
    const sh = E.Line([0, 0], [0, 1], { stroke: K.text, width: 2.5, z: 8 });
    const hd = E.Poly([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: K.text, width: 1, fill: K.text, fillOpacity: 1, z: 8 });
    const f1 = E.Line([0, 0], [0, 1], { stroke: K.text, width: 2, z: 8 }), f2 = E.Line([0, 0], [0, 1], { stroke: K.text, width: 2, z: 8 });
    const upd = () => { const { tip, d } = state(), a = FIG.arrow(tip, d); sh.pts = a.shaft; hd.pts = a.head; f1.pts = a.fletch[0]; f2.pts = a.fletch[1]; };
    upd();
    const mobs = [sh, hd, f1, f2];
    for (const m of mobs) m.addUpdater(upd);
    return mobs;
  }
  beat('teaser', {
    learn: 'Next: equations. An arrow shot straight up at 160 feet per second: how high does it go before it falls back?',
    teach: 'Next: Equations',
    ask: 'What question does the next lesson start from?',
    answer: 'How high an arrow shot straight up at 160 ft/s rises, when its height after t seconds is h = −16t² + 160t.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    eqStart(CH10.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 24 : 28, maxNarrow: 2, offset: { top: () => 0.04 * ctx.size.h } }));
    camNow(ctx, WD.teaser, S.eq.inset());
    const u = ctx.uiScale;
    const ground = E.Line(FIG.ground[0], FIG.ground[1], { stroke: K.muted, width: 2, z: 3 });
    const bow = [E.Poly(FIG.bow.limb, { closed: false, stroke: K.text, width: 2, z: 5 }), E.Line(FIG.bow.string[0], FIG.bow.string[1], { stroke: K.text, width: 1, z: 5 })];
    S.tip = 1;
    const A = arrowMob(() => ({ tip: [0, S.tip], d: [0, 1] }));
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.6 }), Create(bow, { runTime: 0.6 }), FadeIn(A, { runTime: 0.4 })], { lagRatio: 0.5 }));
    await ctx.play(S.eq.add(ex('h = -16t^2 + 160t'), { id: 't', runTime: 1 }).anim);
    // the arrow leaves the top of the frame
    await ctx.play(anim(1.4, (k) => { S.tip = 1 + 3 * k; for (const m of A) m.style.opacity = Math.max(0, Math.min(1, (3.4 - S.tip) / 0.9)); }, E.rate.smooth));
    const q = wl('\\text{how high}\\ ?', [0.2, 1.5], sz(ctx, 22, 18), K.muted, { align: 'left', dx: 6 * u });
    await ctx.play(FadeIn(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Rational Expressions', beats, tint: [] };
})(window);
