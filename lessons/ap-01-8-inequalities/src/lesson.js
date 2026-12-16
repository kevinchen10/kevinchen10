// "Inequalities": the opening quote, then the beats, written for someone meeting the ideas for the first time: an inequality's
// solution is a set of numbers, usually intervals. Linear ones are solved like equations, except that multiplying or dividing
// by a negative number reverses the sign (it mirrors the line); products and quotients are solved by their signs (the zeros
// cut the line and one test value settles each piece); absolute value inequalities are distances. One idea per beat, a reason
// after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S
// holds what later beats reuse; the first real beat (fence) resets it, so replaying the beats up to any step always rebuilds
// the same picture.
// Colors, for the whole lesson: white the real line, the inequality being solved, the first factor and its zero, Plan A and
// settled results; lavender the second factor and its zero, the squared factor, the denominator 3 − x, Plan B and Leo's
// home; violet (periwinkle) every exponent; gold the fence's length x and the distance 3 either side of 4; pink the fence's
// width 50 − x; gray tick numbers, notes, test values, "no" in the table and the dashed zero lines. The learner's guess
// yellow, the truth blue; green and red only mean right and wrong (the sign charts' + and − are white: a sign is not a
// verdict).
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate, Transform } = E;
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
  // On an upright phone the fence, the tickets, the street grid and some lines are framed by their world points plus room in px for
  // what is drawn in px round them (names, costs, tick numbers, braces), scaled with the type: the figure then spans the width
  // between the Back and Continue zones, GAP px clear of each, whatever the mode's type size.
  const GAP = 6;
  // the scale the width allows (sw) and the one the room allows (s, no more than sw), and the world box that gives it
  function pxFit(ctx, [x0, y0, x1, y1], px, extra) {
    const i = ins(ctx.insets, extra), u = ctx.uiScale;
    const l = (px.l || 0) * u, r = (px.r || 0) * u, t = (px.t || 0) * u, b = (px.b || 0) * u;
    const w = ctx.size.w - i.left - i.right - 2 * GAP, h = ctx.size.h - i.top - i.bottom - 2 * GAP;
    const sw = (w - l - r) / (x1 - x0), s = Math.min(sw, Math.max(1, h - t - b) / (y1 - y0));
    return { s, sw, box: [x0 - l / s, y0 - b / s, x1 + r / s, y1 + t / s] };
  }
  const camPx = (ctx, box, px, extra, runTime = 1) => ctx.frame(pxFit(ctx, box, px, extra).box, { insets: extra || {}, pad: GAP, runTime });
  const camPxNow = (ctx, box, px, extra) => ctx.frameNow(pxFit(ctx, box, px, extra).box, { insets: extra || {}, pad: GAP });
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
  const fr = (a, b) => `\\dfrac{${a}}{${b}}`;
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  // a lift of n px above the line, at whatever scale the camera has
  const pxLift = (ctx, n) => { const sc = ctx.scene; return { valueOf: () => (n * (sc.uiScale || 1)) / sc.cam.s }; };
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // a sideways phone: wide but short, so the lines of a beat are smaller and start higher
  const short = (ctx) => !ctx.narrow && ctx.size.h < 450;
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const wt = (text, at, size, color = K.text, o = {}) => Text(text, Object.assign({ at, size, color, z: 20 }, o));
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['x', '50 − x', 'x − 4', '(x − 2)²', '3 − x', '3 - x', '3', 'Plan B', '[−2, 4]', '[20, 30]', '20 ≤ x ≤ 30', 'x − 2'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // a guess's boxes
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  // ---------------------------------------------------------------- equation lines (never more than three at once)
  // Lines sit above the picture on every stage (centered, near the top, so on an upright phone the figure under them has the
  // height to span the width; higher still on a short stage), or in a column beside it on a wide stage (col). band() says how
  // much of the top they will take once all of a beat's rows are there, so the camera frames the figure once, under them:
  // 'n' a plain row, 'f' a row with a \dfrac.
  const TOP = (ctx) => (short(ctx) ? 0.02 : 0.06);
  function eqsFor(ctx, colOnWide = false) {
    const right = colOnWide && !ctx.narrow;
    const size = right ? (short(ctx) ? 19 : 24) : ctx.narrow ? 22 : short(ctx) ? 20 : 27;
    const gap = ctx.narrow ? 8 : short(ctx) ? 5 : 10;
    const eq = right
      ? CH10.eqs(ctx.scene, { place: 'right', size, gap, width: 320, maxNarrow: 9 })
      : CH10.eqs(ctx.scene, { place: 'top', align: 'center', size, gap, maxNarrow: 9, offset: { top: () => TOP(ctx) * ctx.size.h } });
    eq.band = (rows) => {
      if (right) return eq.inset();
      const u = ctx.uiScale;
      let h = 18 * u + TOP(ctx) * ctx.size.h;
      rows.forEach((r, k) => { h += (r === 'f' ? 2.5 : r === 's' ? 0.95 : 1.3) * size * u + (k ? gap * u : 0); });
      return { top: Math.round(h) };
    };
    S.eq = eq;
    return eq;
  }
  // a new line under `from`, its glyphs flying from it; the old line stays, so the whole working is on screen
  const next = (eq, from, id, tex, o = {}) => Succession([
    eq.add('\\,', { id, runTime: 0.01 }).anim,
    eq.replace(id, tex, { extra: [from, ...(o.extra || [])], key: o.key || [], runTime: o.runTime ?? 1.2 }),
  ]);
  // a line rewritten in place (the shown operation done)
  const swap = (eq, id, tex, o = {}) => eq.replace(id, tex, { key: o.key || [], extra: o.extra || [], runTime: o.runTime ?? 1.1 });
  const flash = (eq, id) => Indicate(eq.line(id), { runTime: 0.8, scale: 1.12 });

  // ---------------------------------------------------------------- the real line
  const LIFT = 14; // px: the solution bars sit just above the line
  // A real line. On a phone with a list of numbers (nl) the line draws none of its own; each listed number comes from a bare
  // companion line (no stroke, no arrows) one point long, so it looks, pops in and fades like the line's own numbers.
  const realLine = (ctx, d, o = {}) => {
    const t = ctx.narrow ? d.tn || d.ticks : d.ticks, list = ctx.narrow && d.nl;
    const L = AP.line(ctx.scene, Object.assign({ span: (ctx.narrow && d.sn) || d.span, y: d.y || 0, ticks: { every: t[0], label: t[1] }, numbers: !list }, o));
    if (!list) return L;
    const nums = list.map((v) => AP.line(ctx.scene, { span: [v, v], y: o.y ?? d.y ?? 0, ticks: { every: 1, label: 1 }, color: 'none', arrows: false }));
    const R = Object.create(L);
    R.show = (so) => AnimGroup([L.show(so), ...nums.map((n) => n.show(so))]);
    R.hide = () => AnimGroup([L.hide(), ...nums.map((n) => n.hide())]);
    Object.defineProperty(R, 'mobs', { get: () => [...L.mobs, ...nums.flatMap((n) => n.mobs)] });
    return R;
  };
  const lineOf = (ctx, key, o = {}) => realLine(ctx, FIG.lines[key], o);
  const chartLine = (ctx, c) => realLine(ctx, { span: c.span, ticks: [1, 1], tn: c.tn, nl: c.nl });
  // a blue solution bar (made only when it is shown: an interval is on stage from the moment it is made)
  const ivShow = (ctx, L, id, ends, open, runTime = 1) => L.interval(id, ends, { open, color: K.truth, lift: pxLift(ctx, LIFT), width: 6 }).show({ runTime });
  // a label just above a world point (px above it)
  const above = (ctx, tex, x, dyPx, color, size, cls) => wl(tex, [x, 0], size ?? sz(ctx, 19, 15), color, { dy: -dyPx * ctx.uiScale, ...(cls ? { cls } : {}) });
  // a black ground under a label (ap.css), so the lines it sits on do not run through its words
  const PLATE = 'ap-eq', PLATE_PAD = 8; // its padding at the sides (px): a label aligned left or right moves out by it to keep its words in place

  // ---------------------------------------------------------------- cards (a card's lines are 1.3 em apart: \tfrac only)
  // A card's name is one line: where it would run past the frame (the kit's width, padding and letter spacing), the card
  // takes its short name (teaching type on a small phone)
  const cardOf = (ctx, c, eqsAbove = false) => {
    const u = ctx.uiScale, b = ctx.scene.baseInsets, width = ctx.narrow ? 560 : 640;
    const tw = Math.min(width * u, ctx.size.w - b.left - b.right - 16 * u) - 28 * u;
    const fits = W.measure(c.name, { size: 15 * u }).w + 0.04 * 15 * u * c.name.length <= tw;
    return CH10.card(ctx.scene, { name: fits || !c.short ? c.name : c.short, text: c.text.replace(/\\dfrac/g, '\\tfrac') },
      { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width });
  };
  const CARD_RULES = { name: 'Rules for Inequalities', text: 'Add or subtract the same number on both sides: the sign stays. Multiply or divide both sides by a positive number: it stays; by a negative number: it reverses.' };
  const CARD_SIGN = { name: 'The sign of a product', text: 'A product or quotient with an even number of negative factors is positive; with an odd number, negative. A factor changes sign only where it is 0.' };
  const CARD_ABS = { name: 'Absolute value inequalities', short: 'Absolute value rules', text: 'For ${c > 0}$: ${\\lvert x - a \\rvert < c}$ means ${a - c < x < a + c}$ (within c of a); ${\\lvert x - a \\rvert > c}$ means ${x < a - c}$ or ${x > a + c}.$ The same with ≤ and ≥.' };

  // ================================================================== the hook: a fence round a garden
  const FC = FIG.fence;
  // the rectangle x by 50 − x (S.fx), its gray posts every 5 ft, x (gold) under it, 50 − x (pink) left of it, "100 ft of fence"
  // above it, and (when asked) a gray note inside
  function fenceParts(ctx, inner) {
    const u = ctx.uiScale, ls = sz(ctx, 20, 16), P = {};
    P.rect = E.Poly(FIG.rect(S.fx), { closed: true, stroke: K.text, width: 2, z: 6 });
    P.rect.addUpdater((m) => { m.pts = FIG.rect(S.fx); });
    P.posts = FIG.posts().map((s) => {
      const m = E.Line([0, 0], [0, 0], { stroke: K.muted, width: 2, z: 5 });
      m.addUpdater(() => { const a = FIG.along(S.fx, s), o = px(ctx, 7), i = px(ctx, 3); m.pts = [[a.p[0] - a.n[0] * i, a.p[1] - a.n[1] * i], [a.p[0] + a.n[0] * o, a.p[1] + a.n[1] * o]]; });
      return m;
    });
    P.x = wl('x', () => [S.fx / 2, 0], ls, K.gold, { valign: 'top', dy: 12 * u });
    P.w = wl('50 - x', () => [0, (50 - S.fx) / 2], ls, K.pink, { align: 'right', dx: -12 * u });
    P.top = wt('100 ft of fence', () => [S.fx / 2, 50 - S.fx], sz(ctx, 16, 13), K.muted, { valign: 'bottom', dy: -12 * u });
    P.in = inner ? wl(inner(), () => [S.fx / 2, (50 - S.fx) / 2], sz(ctx, 17, 12), K.muted) : null;
    if (P.in) P.in.addUpdater((m) => m.setContent(inner()));
    P.mobs = [P.rect, ...P.posts, P.x, P.w, P.top, ...(P.in ? [P.in] : [])];
    P.show = (fast = 1) => Succession([
      Create(P.rect, { runTime: 0.9 * fast }),
      AnimGroup([LaggedStart(P.posts.map((m) => FadeIn(m, { runTime: 0.15 })), { lagRatio: 0.15 }), Write(P.x, { runTime: 0.5 * fast }), Write(P.w, { runTime: 0.5 * fast }), FadeIn(P.top, { runTime: 0.5 * fast }), ...(P.in ? [FadeIn(P.in, { runTime: 0.5 })] : [])]),
    ]);
    return P;
  }
  const toX = (x, runTime = 0.8) => { const a = S.fx; return anim(runTime, (k) => { S.fx = a + (x - a) * k; }, E.rate.smooth); };
  // on an upright phone: the room the fence's names and posts take round it (px), the box every shape of the morph fits
  // (x from 10 to 40), and the square at rest
  const FENCE_PX = { l: 64, r: 10, t: 32, b: 32 }, FENCE_MORPH = [0, 0, 40, 40], FENCE_SQ = [0, 0, 25, 25];
  const FENCE_TINT = () => [TP('50 − x'), TG('x')];

  beat('fence', {
    learn: 'A gardener has 100 feet of fence for a rectangle. If it\'s x feet long, it\'s 50 − x feet wide: longer means narrower.',
    teach: 'Watch the fence change shape.',
    ask: 'Why is the width 50 − x?',
    answer: 'The four sides use all 100 ft: x + x + w + w = 100, so w = 50 − x. A longer garden is a narrower one.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, FENCE_TINT());
    ctx.say();
    S.fx = FC.start;
    if (ctx.narrow) camPxNow(ctx, FENCE_MORPH, FENCE_PX); else camNow(ctx, WD.fence);
    S.F = fenceParts(ctx);
    await ctx.play(S.F.show());
    // long and thin, short and wide, and back: the fence keeps its 100 ft
    for (const x of FC.morph.slice(1)) await ctx.play(toX(x, 0.8));
    // on a phone the camera then closes in on the square
    if (ctx.narrow) await ctx.play(camPx(ctx, FENCE_SQ, FENCE_PX, {}, 0.8));
  });

  const FENCE_OPTS = [{ id: 'r', text: 'From 20 to 30 feet long' }, { id: 'w1', text: '20 feet long or more' }, { id: 'w2', text: 'Exactly 20 or 30 feet long' }];
  beat('fence-guess', {
    learn: 'She wants at least 600 square feet inside. Which lengths x work?',
    teach: 'Tap one of the three boxes below.',
    ask: 'For which lengths is x(50 − x) at least 600?',
    answer: 'Held until the end: every length from 20 ft to 30 ft. At 20 and 30 the area is exactly 600; in between it\'s more; outside it\'s less.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, FENCE_TINT());
    ctx.say();
    const w = (S.fW = options(ctx, FENCE_OPTS));
    const need = wl('\\text{area} \\ge 600\\text{ ft}^2', () => [S.fx / 2, (50 - S.fx) / 2], sz(ctx, 17, 13), K.muted);
    const room = { bottom: w.inset().bottom };
    await ctx.play(AnimGroup([ctx.narrow ? camPx(ctx, FENCE_SQ, FENCE_PX, room, 0.6) : cam(ctx, WD.fence, room, 0.6), FadeIn(need, { runTime: 0.6 })]));
    await ctx.play(w.show());
    S.fg = await ctx.ask(w, { default: 'r' });
    ctx.say('Saved. We\'ll find out how to solve this kind of question, and check at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== solutions are sets of numbers
  // the table of 3x + 5 ≤ 17 for x = 1 … 5: upright columns on a wide stage; on a phone it lies on its side (one column per x)
  function tableOf(ctx, top) {
    const u = ctx.uiScale, cx = centerX(ctx), R = { cells: [] };
    const cell = (tex, at, color = K.text, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: (ctx.narrow ? 16 : 22), color, z: 30 }, o));
    const yes = (ok) => (ok ? '\\text{yes}' : '\\text{no}');
    const heads = ['x', '3x + 5', '\\le 17\\,?'];
    if (!ctx.narrow) {
      const xs = [cx - 150 * u, cx, cx + 150 * u], rh = (short(ctx) ? 30 : 38) * u, y0 = top + 18 * u;
      R.head = heads.map((h, j) => cell(h, [xs[j], y0]));
      R.rule = E.Line([cx - 220 * u, y0 + rh * 0.6], [cx + 220 * u, y0 + rh * 0.6], { space: 'hud', stroke: K.muted, width: 1, z: 30 });
      R.rows = FIG.table.map((r, i) => [cell(`${r.x}`, [xs[0], y0 + rh * (i + 1.2)]), cell(`${r.v}`, [xs[1], y0 + rh * (i + 1.2)]), cell(yes(r.ok), [xs[2], y0 + rh * (i + 1.2)], r.ok ? K.text : K.muted)]);
    } else {
      const L = ctx.insets.left + 8 * u, Rt = ctx.size.w - ctx.insets.right - 8 * u, hw = 62 * u, cw = (Rt - L - hw) / 5, rh = 34 * u, y0 = top + 20 * u;
      R.head = heads.map((h, j) => cell(h, [L + hw - 6 * u, y0 + rh * j], K.text, { align: 'right', size: 15 }));
      R.rule = E.Line([L + hw, y0 - rh * 0.45], [L + hw, y0 + rh * 2.45], { space: 'hud', stroke: K.muted, width: 1, z: 30 });
      R.rows = FIG.table.map((r, i) => { const x = L + hw + cw * (i + 0.5); return [cell(`${r.x}`, [x, y0]), cell(`${r.v}`, [x, y0 + rh]), cell(yes(r.ok), [x, y0 + 2 * rh], r.ok ? K.text : K.muted, { size: 14 })]; });
    }
    R.mobs = [...R.head, R.rule, ...R.rows.flat()];
    R.show = () => Succession([AnimGroup([...R.head.map((m) => Write(m, { runTime: 0.5 })), Create(R.rule, { runTime: 0.5 })]),
      ...R.rows.map((row) => LaggedStart(row.map((m) => FadeIn(m, { runTime: 0.35 })), { lagRatio: 0.6 }))]);
    return R;
  }

  beat('table', {
    learn: 'An inequality is true for some numbers and false for others. 1, 2, 3 and 4 work in 3x + 5 ≤ 17; 5 doesn\'t.',
    teach: 'Watch each number get tested.',
    ask: 'Which of 1, 2, 3, 4, 5 satisfy 3x + 5 ≤ 17?',
    answer: '1, 2, 3 and 4 (4 gives 17, and ≤ allows equal); 5 gives 20, too big.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    await ctx.play(eq.add('3x + 5 \\le 17', { id: 'r1', runTime: 0.8 }).anim);
    const r1 = eq.rect('r1');
    S.tab = tableOf(ctx, r1.y + r1.h + (ctx.narrow ? 16 : 12) * ctx.uiScale);
    await ctx.play(S.tab.show());
  });

  beat('ray', {
    learn: '3x + 5 = 17 has one answer, 4. But 3x + 5 ≤ 17 holds for every number up to 4, fractions too: the interval (−∞, 4].',
    teach: 'Compare the dot with the whole ray.',
    ask: 'How does the solution of 3x + 5 ≤ 17 differ from that of 3x + 5 = 17?',
    answer: 'The equation has one solution, 4; the inequality has infinitely many, every x ≤ 4: the interval (−∞, 4].',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eq;
    await ctx.play(FIG.fade(S.tab.mobs, 0.5));
    // − 5 from both sides, then ÷ 3: each operation is written in gray before it is done
    await ctx.play(next(eq, 'r1', 'r2', `3x + 5 ${gray('- 5')} \\le 17 ${gray('- 5')}`));
    await ctx.play(swap(eq, 'r2', '3x \\le 12'));
    await ctx.play(next(eq, 'r2', 'r3', `${fr(`3x`, gray('3'))} \\le ${fr('12', gray('3'))}`));
    await ctx.play(swap(eq, 'r3', 'x \\le 4'));
    camNow(ctx, WD.ray, eq.band(['n', 'n', 'f']));
    const L = (S.L = lineOf(ctx, 'ray'));
    await ctx.play(L.show({ runTime: 0.8 }));
    // the equation's one answer, then the inequality's ray
    const p = L.point('eq4', 4, { color: K.truth, name: '3x + 5 = 17', r: 6 });
    await ctx.play(p.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(p.hide());
    const lab = above(ctx, blue(AP.intervalTex([-Infinity, 4], [true, false])), 1.2, 42);
    await ctx.play(ivShow(ctx, L, 'ray', [-Infinity, 4], [true, false], 1.2));
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  // ================================================================== multiplying by a negative number
  const FLIP_LINES = () => ({ l1: `2 < ${lav('5')}`, l2: `${gray('-2 \\cdot')}\\, 2 \\;\\;?\\;\\; ${gray('-2 \\cdot')}\\, ${lav('5')}`, l3: `-4 \\;\\;?\\;\\; ${lav('-10')}` });
  // the two points, as our own dots (they leave the line along their arcs) with their names above
  function flipDots(ctx) {
    const u = ctx.uiScale;
    S.fp = [0, 0];
    S.fd = FIG.flip.pts.map((c, k) => {
      const d = new E.Dot([c, 0], { r: 6, style: { fill: k ? K.lav : K.text, stroke: 'none', width: 0 }, z: 14 });
      d.addUpdater((m) => { const t = S.fp[k], h = k ? 2.3 : 1.5; m.p = FIG.arcAt(c, FIG.flip.k * c, h, t); });
      return d;
    });
    S.fn = FIG.flip.pts.map((c, k) => above(ctx, `${c}`, c, 20, k ? K.lav : K.text));
    void u;
  }
  const FLIP_OPTS = [{ id: 'gt', text: '-4 > -10', tex: true }, { id: 'lt', text: '-4 < -10', tex: true }];
  const FLIP_SAY = {
    gt: 'Right: −10 is farther left than −4, so −4 > −10. Multiplying by a negative turned the order around.',
    lt: '−10 is left of −4 on the line, so −4 is the larger: −4 > −10. The sign had to turn around.',
  };
  beat('flip-guess', {
    learn: '2 < 5. Multiply both sides by −2. Which sign belongs between −4 and −10?',
    teach: 'Tap one of the two boxes below.',
    ask: 'If 2 < 5, how do −2 · 2 and −2 · 5 compare?',
    answer: '−4 > −10: multiplying both sides by a negative number reverses the inequality.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx, true), T = FLIP_LINES();
    const w = (S.flW = options(ctx, FLIP_OPTS));
    camNow(ctx, WD.flip, ins(eq.band(['n', 'n', 'n']), { bottom: w.inset().bottom }));
    S.L = lineOf(ctx, 'flip');
    flipDots(ctx);
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([...S.fd.map((d) => FadeIn(d, { runTime: 0.4 })), ...S.fn.map((n) => Write(n, { runTime: 0.4 }))]));
    await ctx.play(eq.add(T.l1, { id: 'f1' }).anim);
    await ctx.play(next(eq, 'f1', 'f2', T.l2));
    await ctx.play(next(eq, 'f2', 'f3', T.l3));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'gt' });
    ctx.say(FLIP_SAY[g] || FLIP_SAY.gt, 'The order turned around.');
    await ctx.play(w.reveal('gt'));
  });

  beat('flip', {
    learn: 'Times a negative, the line flips over 0: the right one lands on the left. So a negative factor reverses the sign.',
    teach: 'Watch the two points swap sides.',
    ask: 'Which moves keep an inequality\'s direction, and which reverse it?',
    answer: 'Adding or subtracting anything, and multiplying or dividing by a positive, keep it; multiplying or dividing by a negative reverses it, because it mirrors the line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eq, card = cardOf(ctx, CARD_RULES, true);
    await ctx.play(AnimGroup([S.flW.hide(), cam(ctx, WD.flip, ins(eq.band(['n', 'n', 'n']), card.inset()), 0.6), FIG.fade(S.fn, 0.3)]));
    // each point swings over 0 along a gray arc: 2 to −4, 5 to −10
    const arcs = FIG.flip.pts.map((c, k) => {
      const pts = Array.from({ length: 41 }, (_, i) => FIG.arcAt(c, FIG.flip.k * c, k ? 2.3 : 1.5, i / 40));
      return E.Poly(pts, { closed: false, stroke: K.muted, width: 1.5, dash: '5 5', z: 4 });
    });
    await ctx.play(AnimGroup([...arcs.map((a) => Create(a, { runTime: 1.6 })), anim(1.6, (t) => { S.fp = [t, t]; }, E.rate.smooth)]));
    // on a black ground (ap-eq), so the dashed arc from 5 to −10 does not run through −4
    S.fn = FIG.flip.pts.map((c, k) => above(ctx, `${FIG.flip.k * c}`, FIG.flip.k * c, 20, k ? K.lav : K.text, undefined, PLATE));
    await ctx.play(AnimGroup(S.fn.map((n) => Write(n, { runTime: 0.4 }))));
    await ctx.play(swap(eq, 'f3', `-4 ${blue('>')} ${lav('-10')}`, { runTime: 0.9 }));
    await ctx.play(flash(eq, 'f3'));
    await ctx.play(card.show());
  });

  const LIN_OPTS = [{ id: 'r', text: 'x > -2', tex: true }, { id: 'w1', text: 'x < -2', tex: true }, { id: 'w2', text: 'x > 2', tex: true }];
  const LIN_SAY = {
    r: 'Right: dividing by −5 reverses the sign. Check x = 0: 0 < 10, true.',
    w1: 'Dividing by −5 reverses the sign: x > −2. Check x = 0: 0 < 10 is true, and 0 isn\'t below −2.',
    w2: '10 ÷ (−5) is −2, not 2, and the sign reverses: x > −2.',
  };
  beat('linear-guess', {
    learn: 'Solve 2x < 7x + 10. Subtracting 7x leaves −5x < 10. What\'s the solution?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve 2x < 7x + 10.',
    answer: 'x > −2: subtract 7x to get −5x < 10, then divide by −5 and reverse the inequality.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    const w = (S.lW = options(ctx, LIN_OPTS));
    camNow(ctx, WD.linear, ins(eq.band(['n', 'n', 'f']), { bottom: w.inset().bottom }));
    S.L = lineOf(ctx, 'linear');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(eq.add('2x < 7x + 10', { id: 'n1' }).anim);
    await ctx.play(next(eq, 'n1', 'n2', `2x ${gray('- 7x')} < 7x + 10 ${gray('- 7x')}`));
    await ctx.play(swap(eq, 'n2', '-5x < 10'));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(LIN_SAY[g] || LIN_SAY.r, 'Divide by −5: the sign reverses.');
    await ctx.play(w.reveal('r'));
  });

  beat('linear', {
    learn: 'Same steps as an equation, until we divide by −5. That flips < to >. The answer is every number above −2: (−2, ∞).',
    teach: 'Watch the sign turn around.',
    ask: 'Why is the dot at −2 hollow?',
    answer: 'x > −2 does not include −2 (at x = −2 both sides equal −4, and −4 < −4 is false), so the interval (−2, ∞) leaves that end out.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eq;
    await ctx.play(AnimGroup([S.lW.hide(), cam(ctx, WD.linear, eq.band(['n', 'n', 'f']), 0.6)]));
    await ctx.play(next(eq, 'n2', 'n3', `${fr('-5x', gray('-5'))} ${blue('>')} ${fr('10', gray('-5'))}`));
    await ctx.play(flash(eq, 'n3'));
    await ctx.play(swap(eq, 'n3', blue('x > -2')));
    const lab = above(ctx, blue(AP.intervalTex([-2, Infinity], [true, true])), 1.2, 42);
    await ctx.play(ivShow(ctx, S.L, 'lin', [-2, Infinity], [true, true], 1.2));
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  beat('between', {
    learn: 'Two inequalities at once: 1 ≤ 2x + 3 < 11. Do each step to all three parts: subtract 3, divide by 2. So [−1, 4).',
    teach: 'Watch each step reach every part.',
    ask: 'Solve 1 ≤ 2x + 3 < 11.',
    answer: '−1 ≤ x < 4, the interval [−1, 4): subtract 3 from all three parts, then divide all three by 2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    camNow(ctx, WD.between, eq.band(['n', 'n', 'f']));
    S.L = lineOf(ctx, 'between');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(eq.add('1 \\le 2x + 3 < 11', { id: 'b1' }).anim);
    await ctx.play(next(eq, 'b1', 'b2', `1 ${gray('- 3')} \\le 2x + 3 ${gray('- 3')} < 11 ${gray('- 3')}`));
    await ctx.play(swap(eq, 'b2', '-2 \\le 2x < 8'));
    await ctx.play(next(eq, 'b2', 'b3', `${fr('-2', gray('2'))} \\le ${fr('2x', gray('2'))} < ${fr('8', gray('2'))}`));
    await ctx.play(swap(eq, 'b3', blue('-1 \\le x < 4')));
    const lab = above(ctx, blue(AP.intervalTex([-1, 4], [false, true])), 1.5, 42);
    await ctx.play(ivShow(ctx, S.L, 'bt', [-1, 4], [false, true], 1));
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  // ================================================================== signs of products: sign charts
  beat('signs', {
    learn: 'A product is positive when it has an even number of negative factors, and negative when it has an odd number.',
    teach: 'Count the negative factors in each.',
    ask: 'Why is (−3)(−2)(5) positive and (−3)(2)(5) negative?',
    answer: 'Two negative factors make a positive; one makes a negative. Only the count of negative factors decides the sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    eq.gap0 = 0;
    const u = ctx.uiScale, ts = sz(ctx, 18, 15);
    // a gray tally under a glyph of a line
    const tally = (id, frag, nth, n) => {
      const g = eq.glyph(id, frag, { nth });
      return new Label(`${n}`, { space: 'hud', at: () => { const r = g(); return [r.x + r.w / 2, r.y + r.h + 4 * u]; }, valign: 'top', size: ts, color: K.muted, z: 30 });
    };
    await ctx.play(eq.add('(-3)(-2)(5) = 30', { id: 's1' }).anim);
    const t1 = [tally('s1', '-3', 0, 1), tally('s1', '-2', 0, 2)];
    await ctx.play(LaggedStart(t1.map((t) => FadeIn(t, { runTime: 0.4 })), { lagRatio: 0.6 }));
    // a blank row keeps the tallies clear of the next line
    await ctx.play(eq.note('\\rule{0pt}{1.2em}', { id: 'gap' }).anim);
    await ctx.play(eq.add('(-3)(2)(5) = -30', { id: 's2' }).anim);
    const t2 = [tally('s2', '-3', 0, 1)];
    await ctx.play(FadeIn(t2, { runTime: 0.4 }));
    const card = cardOf(ctx, CARD_SIGN, true);
    await ctx.play(card.show());
  });

  // the chart's world box on this stage, and the line, the zeros (dots in their colors) and the chart of `c`
  const chartBox = (ctx, key) => (ctx.narrow ? WD[`chart_${key}N`] : WD[`chart_${key}`]);
  // a phone's guess frames the line alone (the boxes need the room under it); the chart's cuts come with the chart there
  const guessBox = (ctx, key) => (ctx.narrow ? WD[`line_${key}`] : chartBox(ctx, key));
  const cutsBack = () => (S.ch.cuts.some((m) => !m.scene) ? [S.ch.showCuts()] : []);
  const chartSizes = (ctx) => (short(ctx) ? { signSize: 19, labelSize: 16 } : {});
  function chartStart(ctx, key) {
    const c = FIG.charts[key];
    S.c = c;
    S.L = chartLine(ctx, c);
    S.ch = FIG.signChart(ctx, c, chartSizes(ctx));
  }
  const zerosShow = (ctx) => {
    const c = S.c;
    S.zp = c.zeros.map((z, k) => S.L.point(`z${k}`, z, { color: K[c.zc[k]], r: 6 }));
    return LaggedStart(S.zp.map((p) => p.show()), { lagRatio: 0.4 });
  };
  const QUAD = FIG.charts.quad;
  const QUAD_TEX = `(x + 2)${lav('(x - 4)')} \\le 0`;
  const QUAD_TINT = () => [TL('x − 4')];

  beat('quad-setup', {
    learn: 'Get 0 on one side and factor: (x + 2)(x − 4) ≤ 0. Each factor is 0 at one point, −2 or 4. Those cut the line in three.',
    teach: 'Watch the two zeros cut the line.',
    ask: 'Why move everything to one side before factoring?',
    answer: 'Then the question is about the sign of a product compared with 0, and a product\'s sign depends only on its factors\' signs.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, QUAD_TINT());
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx, true);
    camNow(ctx, chartBox(ctx, 'quad'), eq.band(['n', 'n', 'n']));
    await ctx.play(eq.add(ex('x^2 \\le 2x + 8'), { id: 'q1' }).anim);
    await ctx.play(next(eq, 'q1', 'q2', ex('x^2 - 2x - 8 \\le 0'), { key: [['2x', '2x'], ['8', '8']] }));
    await ctx.play(next(eq, 'q2', 'q3', QUAD_TEX));
    chartStart(ctx, 'quad');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(zerosShow(ctx));
    await ctx.play(S.ch.showCuts());
  });

  const QUAD_OPTS = [{ id: 'r', text: '[-2,\\ 4]', tex: true }, { id: 'w1', text: '(-\\infty,\\ -2] \\cup [4,\\ \\infty)', tex: true }, { id: 'w2', text: '(-\\infty,\\ 4]', tex: true }];
  const QUAD_SAY = {
    r: 'Right: between −2 and 4 the factors have opposite signs, so the product is negative. Let\'s see why.',
    w1: 'Outside, both factors share a sign, so the product is positive. It\'s [−2, 4]. Let\'s test it.',
    w2: 'Far left, at x = −3, it\'s (−1)(−7) = 7, positive. It\'s [−2, 4]. Let\'s test it.',
  };
  beat('quad-guess', {
    learn: 'Where is (x + 2)(x − 4) negative or 0?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Where is (x + 2)(x − 4) ≤ 0?',
    answer: 'On [−2, 4]: there x + 2 ≥ 0 and x − 4 ≤ 0, so the product is negative or 0. Outside, both factors share a sign.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, QUAD_TINT());
    ctx.say();
    const w = (S.qW = options(ctx, QUAD_OPTS));
    await ctx.play(AnimGroup([cam(ctx, guessBox(ctx, 'quad'), ins(S.eq.band(['n', 'n', 'n']), { bottom: w.inset().bottom }), 0.6), ...(ctx.narrow ? [FIG.fade(S.ch.cuts, 0.4)] : [])]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    paint(ctx, [...QUAD_TINT(), TB('[−2, 4]')]);
    ctx.say(QUAD_SAY[g] || QUAD_SAY.r, 'The product is ≤ 0 on [−2, 4].');
    S.qBar = true;
    await ctx.play(AnimGroup([w.reveal('r'), ivShow(ctx, S.L, 'q', [-2, 4], [false, false], 1)]));
  });

  // the explore: a test point on the line, the factors' values and the product's, the piece under it lit
  const PIECE_NAMES = ['left of −2', 'between', 'right of 4'];
  const pieceOf = (x) => (x < -2 ? 0 : x > 4 ? 2 : x > -2 && x < 4 ? 1 : -1);
  const tpText = () => PIECE_NAMES.map((n, i) => `${S.tpSeen.has(i) ? '●' : '○'} ${n}`).join(' ');
  const TP_DONE = 'Inside a piece no factor changes sign, so one test value tells the sign of the whole piece.';
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  beat('test-point', {
    learn: 'Drag the point into each piece of the line. Watch the signs of the two factors and of their product.',
    teach: 'Drag the white dot along the line.',
    ask: 'Why is one test value enough for each piece?',
    answer: 'A factor like x + 2 changes sign only at its zero, −2. Between zeros no factor changes sign, so the product\'s sign is the same all through a piece.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, QUAD_TINT());
    ctx.say();
    S.tx = 0; S.tpSeen = new Set();
    const keep = ctx.scene.mobs.filter((m) => S.L.mobs.includes(m) || S.zp.some((p) => p.mobs.includes(m)) || S.ch.cuts.includes(m));
    const gone = ctx.scene.mobs.filter((m) => !keep.includes(m));
    const val = (f) => () => f(S.tx);
    S.ro = CH10.readout(ctx.scene, [
      { id: 'x', tex: 'x', value: () => S.tx, dp: 1 },
      { id: 'a', tex: 'x + 2', value: val((x) => x + 2), dp: 1 },
      { id: 'b', tex: lav('x - 4'), value: val((x) => x - 4), dp: 1 },
      { id: 'prod', tex: QUAD.product.tex.replace('(x - 4)', lav('(x - 4)')), value: val(QUAD.product.f), dp: 2 },
    ], { size: ctx.narrow ? 16 : short(ctx) ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
    S.count = counter(ctx, tpText());
    await ctx.play(AnimGroup([FIG.fade(gone, 0.5), cam(ctx, guessBox(ctx, 'quad'), ins(S.ro.inset(), counterIns(ctx)), 0.6)]));
    // the piece under the point lights
    const P = FIG.pieces(QUAD.span, QUAD.zeros);
    S.light = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.25, z: 1 });
    S.light.addUpdater((m) => {
      const i = pieceOf(S.tx), h = px(ctx, 10);
      if (i < 0) { m.pts = [[0, 0], [0, 0], [0, 0], [0, 0]]; return; }
      const [a, b] = P[i];
      m.pts = [[a, -h], [b, -h], [b, h], [a, h]];
    });
    const seg = CH10.onSegment([QUAD.span[0], 0], [QUAD.span[1], 0], { snapT: 0.5 / (QUAD.span[1] - QUAD.span[0]) });
    S.h = CH10.handle(ctx.scene, [S.tx, 0], { id: 't', project: seg, valueText: (p) => `x = ${Math.round(p[0] * 2) / 2}` });
    S.h.on('change', (ev) => { S.tx = Math.round(ev.p[0] * 2) / 2; });
    const done = () => S.tpSeen.size === 3;
    S.h.on('release', () => {
      S.tx = Math.round(S.h.p()[0] * 2) / 2;
      const i = pieceOf(S.tx);
      if (i >= 0) S.tpSeen.add(i);
      S.count.setContent(tpText());
      Object.assign(ctx.store, { x: S.tx, seen: [...S.tpSeen] });
      if (done()) { try { ctx.say(TP_DONE, 'One test value per piece.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), FadeIn(S.light, { runTime: 0.4 }), S.h.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.seen) for (const v of ctx.store.seen) S.tpSeen.add(v);
      if (ctx.store.x !== undefined) { S.tx = ctx.store.x; S.h.setDraft([S.tx, 0]); }
      S.count.setContent(tpText());
      if (done()) ctx.say(TP_DONE, 'One test value per piece.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.tpSeen.size });
    S.h.lock();
    await moveOn(ctx);
  });

  // the chart builds: test values, each factor's row, the product's row; the chosen pieces frame blue
  const buildChart = () => Succession([S.ch.showTests(), ...S.c.rows.map((_, k) => S.ch.showRow(k)), S.ch.showProduct()]);
  beat('sign-chart', {
    learn: 'The sign chart: one row per factor, one test value per piece. The product is negative on (−2, 4); ≤ adds the ends: [−2, 4].',
    teach: 'Read the chart row by row.',
    ask: 'How does the chart give the solution of (x + 2)(x − 4) ≤ 0?',
    answer: 'Its last row shows the product\'s sign on each piece: negative only between −2 and 4. The zeros satisfy ≤ 0 too, so the solution is [−2, 4].',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...QUAD_TINT(), TB('[−2, 4]')]);
    ctx.say();
    await ctx.play(AnimGroup([FIG.fade([S.ro.mobs, S.count, S.light, S.h.mobs], 0.5)]));
    const eq = eqsFor(ctx, true);
    await ctx.play(AnimGroup([cam(ctx, chartBox(ctx, 'quad'), eq.band(['n', 'n']), 0.6), eq.add(QUAD_TEX, { id: 'c1' }).anim]));
    await ctx.play(Succession([...cutsBack(), buildChart()]));
    // the bar from the guess is still there; it is grown here only if it is not
    await ctx.play(AnimGroup([S.ch.showPicks(), ...(S.qBar ? [] : [ivShow(ctx, S.L, 'q', [-2, 4], [false, false], 1)])]));
    await ctx.play(eq.add(blue(`x \\in ${AP.intervalTex([-2, 4])}`), { id: 'c2' }).anim);
  });

  const REP_TEX = ex(`x${lav('(x - 2)^2')}(x - 5) < 0`);
  const REP_TINT = () => [TL('(x − 2)²'), TL('x − 2')];
  const REP_OPTS = [{ id: 'r', text: '(0,\\ 2) \\cup (2,\\ 5)', tex: true }, { id: 'w1', text: '(0,\\ 5)', tex: true }, { id: 'w2', text: '(0,\\ 2) \\cup (5,\\ \\infty)', tex: true }];
  const REP_SAY = {
    r: 'Right: (x − 2)² is never negative, so it doesn\'t change the sign, and at 2 the product is 0, not below 0.',
    w1: 'At x = 2 the product is 0, and 0 < 0 is false. So 2 is left out: (0, 2) ∪ (2, 5).',
    w2: 'Signs don\'t always alternate: (x − 2)² stays positive, so at 3 it\'s (3)(1)(−2) = −6. It\'s (0, 2) ∪ (2, 5).',
  };
  beat('repeated-guess', {
    learn: 'Solve x(x − 2)²(x − 5) < 0. Careful with the squared factor.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve x(x − 2)²(x − 5) < 0.',
    answer: '(0, 2) ∪ (2, 5): the product is negative from 0 to 5, except at 2, where the squared factor makes it 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, REP_TINT());
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx, true);
    const w = (S.rW = options(ctx, REP_OPTS));
    camNow(ctx, guessBox(ctx, 'repeated'), ins(eq.band(['n', 'n']), { bottom: w.inset().bottom }));
    chartStart(ctx, 'repeated');
    await ctx.play(eq.add(REP_TEX, { id: 'p1' }).anim);
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(zerosShow(ctx));
    if (!ctx.narrow) await ctx.play(S.ch.showCuts());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(REP_SAY[g] || REP_SAY.r, '2 is left out.');
    await ctx.play(w.reveal('r'));
  });

  beat('repeated', {
    learn: 'A squared factor is never negative, so the sign doesn\'t change at 2. But the product is 0 there, so 2 stays out.',
    teach: 'Find the row that never changes sign.',
    ask: 'Why doesn\'t the sign change at 2, and why is 2 still excluded?',
    answer: '(x − 2)² is positive on both sides of 2, so the product keeps its sign. At x = 2 the product equals 0, which is not < 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, REP_TINT());
    ctx.say();
    await ctx.play(AnimGroup([S.rW.hide(), cam(ctx, chartBox(ctx, 'repeated'), S.eq.band(['n', 'n']), 0.6)]));
    await ctx.play(Succession([...cutsBack(), buildChart()]));
    await ctx.play(AnimGroup([S.ch.showPicks(), ivShow(ctx, S.L, 'r1', [0, 2], [true, true], 1), ivShow(ctx, S.L, 'r2', [2, 5], [true, true], 1)]));
    await ctx.play(S.eq.add(blue(`x \\in ${AP.intervalTex([0, 2], [true, true])} \\cup ${AP.intervalTex([2, 5], [true, true])}`), { id: 'p2' }).anim);
  });

  const Q_TEX = fr('3 + x', lav('3 - x'));
  const Q_TINT = () => [TL('3 − x'), TL('3 - x')];
  const Q_OPTS = [{ id: 'r', text: '[0,\\ 3)', tex: true }, { id: 'w1', text: '[0,\\ \\infty)', tex: true }, { id: 'w2', text: '[0,\\ 3]', tex: true }];
  const Q_SAY = {
    r: 'Right: at 3 the fraction is undefined, and past 3 the bottom is negative, so the fraction is too.',
    w1: 'At x = 4 it\'s 7/(−1) = −7, not ≥ 1. Multiplying both sides by 3 − x fails: past 3 it\'s negative.',
    w2: 'At x = 3 the bottom is 0, so the fraction isn\'t defined there. 3 is left out: [0, 3).',
  };
  beat('quotient-guess', {
    learn: 'Solve $\\tfrac{3 + x}{3 - x} \\ge 1$. Which is the solution?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve (3 + x)/(3 − x) ≥ 1.',
    answer: '[0, 3): rewritten as 2x/(3 − x) ≥ 0, it holds where top and bottom share a sign, from 0 up to (not including) 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, Q_TINT());
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx, true);
    const w = (S.uW = options(ctx, Q_OPTS));
    camNow(ctx, guessBox(ctx, 'quotient'), ins(eq.band(['f', 'f', 'f']), { bottom: w.inset().bottom }));
    chartStart(ctx, 'quotient');
    await ctx.play(eq.add(`${Q_TEX} \\ge 1`, { id: 'u1' }).anim);
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(Q_SAY[g] || Q_SAY.r, '3 makes the bottom 0.');
    await ctx.play(w.reveal('r'));
  });

  beat('quotient', {
    learn: 'Don\'t multiply by 3 − x: its sign is unknown. Subtract 1 instead: $\\tfrac{2x}{3 - x} \\ge 0$. The chart gives [0, 3); 3 makes it undefined.',
    teach: 'Read the chart, then check both ends.',
    ask: 'Why not just multiply both sides by 3 − x?',
    answer: '3 − x is positive for x < 3 and negative for x > 3; we can\'t know whether to reverse the sign. Getting 0 on one side avoids the question.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, Q_TINT());
    ctx.say();
    const eq = S.eq;
    await ctx.play(AnimGroup([S.uW.hide(), cam(ctx, chartBox(ctx, 'quotient'), eq.band(['f', 'f', 'f']), 0.6)]));
    await ctx.play(next(eq, 'u1', 'u2', `${Q_TEX} - 1 \\ge 0`));
    // the 1 becomes (3 − x)/(3 − x), then the two fractions share one bar
    await ctx.play(next(eq, 'u2', 'u3', `${Q_TEX} - ${fr(lav('3 - x'), lav('3 - x'))} \\ge 0`));
    await ctx.play(swap(eq, 'u3', `${fr(`3 + x - ${lav('(3 - x)')}`, lav('3 - x'))} \\ge 0`));
    await ctx.play(eq.remove('u1'));
    await ctx.play(next(eq, 'u3', 'u4', `${fr('2x', lav('3 - x'))} \\ge 0`));
    await ctx.play(zerosShow(ctx));
    await ctx.play(S.ch.showCuts());
    await ctx.play(buildChart());
    await ctx.play(AnimGroup([S.ch.showPicks(), ivShow(ctx, S.L, 'u', [0, 3], [false, true], 1)]));
    await ctx.play(eq.remove('u2'));
    await ctx.play(eq.add(blue(`x \\in ${AP.intervalTex([0, 3], [false, true])}`), { id: 'u5' }).anim);
  });

  // ================================================================== absolute value: distances
  // on a phone the line (0 to 9 there) is framed with just the room its braces and tick numbers take
  const ABS_LINE = [FIG.lines.abs.sn[0] - 0.6, 0, FIG.lines.abs.sn[1] + 0.6, 0], ABS_PX = { l: 8, r: 8, t: 58, b: 30 };
  const ABS_OPTS = [{ id: 'r', text: '(1,\\ 7)', tex: true }, { id: 'w1', text: '(-\\infty,\\ 7)', tex: true }, { id: 'w2', text: '(-3,\\ 3)', tex: true }];
  const ABS_SAY = {
    r: 'Right: within 3 of 4 means from 1 to 7, ends left out.',
    w1: 'That drops the bars. x = −10 is 14 away from 4, not within 3. Within 3 of 4 is (1, 7).',
    w2: 'That\'s within 3 of 0. Here the center is 4: (1, 7).',
  };
  beat('abs-guess', {
    learn: '|x − 4| is the distance from x to 4. Which numbers have |x − 4| < 3?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Solve |x − 4| < 3.',
    answer: '(1, 7): the numbers less than 3 away from 4, that is −3 < x − 4 < 3, so 1 < x < 7.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx, true);
    const w = (S.aW = options(ctx, ABS_OPTS));
    const room = ins(eq.band(['n', 'n', 'n']), { bottom: w.inset().bottom });
    if (ctx.narrow) camPxNow(ctx, ABS_LINE, ABS_PX, room); else camNow(ctx, WD.abs, room);
    S.L = lineOf(ctx, 'abs');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    S.c4 = S.L.point('c4', 4, { r: 6 });
    await ctx.play(S.c4.show());
    await ctx.play(eq.add('|x - 4| < 3', { id: 'a1' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(ABS_SAY[g] || ABS_SAY.r, 'Within 3 of 4.');
    await ctx.play(w.reveal('r'));
  });

  beat('abs-distance', {
    learn: 'Less than 3 from 4: one interval, 4 − 3 to 4 + 3. More than 3 from 4 would be two rays pointing away.',
    teach: 'Read the card.',
    ask: 'What do |x − a| < c and |x − a| > c mean on the line?',
    answer: '|x − a| < c: within c of a, the interval (a − c, a + c). |x − a| > c: farther than c from a, x < a − c or x > a + c.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    const eq = S.eq, card = cardOf(ctx, CARD_ABS, true);
    // on a phone the line is framed with just the room its braces and tick numbers take, between the lines and the card
    const room = ins(eq.band(['n', 'n', 'n']), card.inset());
    await ctx.play(AnimGroup([S.aW.hide(), ctx.narrow ? camPx(ctx, ABS_LINE, ABS_PX, room, 0.6) : cam(ctx, WD.abs, room, 0.6)]));
    // two gold braces of 3 grow out of 4, then the blue interval between their far ends
    const gap = sz(ctx, 38, 32);
    const br = [S.L.brace('d1', 1, 4, { label: '3', gap }), S.L.brace('d2', 4, 7, { label: '3', gap })];
    await ctx.play(LaggedStart(br.map((b) => b.show()), { lagRatio: 0.5 }));
    await ctx.play(ivShow(ctx, S.L, 'a', [1, 7], [true, true], 1));
    await ctx.play(next(eq, 'a1', 'a2', `${gold('-3')} < x - 4 < ${gold('3')}`));
    await ctx.play(next(eq, 'a2', 'a3', `${gold('-3')} ${gray('+ 4')} < x - 4 ${gray('+ 4')} < ${gold('3')} ${gray('+ 4')}`));
    await ctx.play(swap(eq, 'a3', blue('1 < x < 7')));
    await ctx.play(card.show());
  });

  beat('abs-outside', {
    learn: '|2x − 1| ≥ 5 means 2x − 1 is at least 5 from 0: 2x − 1 ≤ −5 or 2x − 1 ≥ 5. So x ≤ −2 or x ≥ 3.',
    teach: 'Watch the bars split it in two.',
    ask: 'Solve |2x − 1| ≥ 5.',
    answer: '(−∞, −2] ∪ [3, ∞): 2x − 1 ≤ −5 gives x ≤ −2, and 2x − 1 ≥ 5 gives x ≥ 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    camNow(ctx, WD.absOut, eq.band(['n', 'n', 'n']));
    S.L = lineOf(ctx, 'absOut');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(eq.add('|2x - 1| \\ge 5', { id: 'o1' }).anim);
    await ctx.play(next(eq, 'o1', 'o2', '2x - 1 \\le -5 \\;\\text{ or }\\; 2x - 1 \\ge 5', { key: [['2x - 1', '2x - 1']] }));
    await ctx.play(next(eq, 'o2', 'o3', blue('x \\le -2 \\;\\text{ or }\\; x \\ge 3')));
    await ctx.play(AnimGroup([ivShow(ctx, S.L, 'o1', [-Infinity, -2], [true, false], 1.2), ivShow(ctx, S.L, 'o2', [3, Infinity], [false, true], 1.2)]));
  });

  // ================================================================== modeling: two ticket plans, a storage range
  const TK = FIG.tickets;
  function ticketsOf(ctx) {
    const lay = ctx.narrow ? TK.narrow : TK.wide, u = ctx.uiScale, ts = sz(ctx, 18, 15), hs = sz(ctx, 20, 17);
    const one = (b, name, l1, l2, color) => {
      const cx = (b[0] + b[2]) / 2, h = b[3] - b[1];
      const out = E.Poly(FIG.ticket(b), { closed: true, stroke: color, width: 2, z: 6 });
      const n = wl(`\\text{${name}}`, [cx, b[3] - h * 0.22], hs, color);
      const a = wl(l1, [cx, b[1] + h * 0.5], ts, color);
      const c = wl(l2, [cx, b[1] + h * 0.24], ts, color);
      return { out, words: [n, a, c] };
    };
    const A = one(lay.A, 'Plan A', '\\$6\\text{ to enter}', '\\$0.25\\text{ a ride}', K.text);
    const B = one(lay.B, 'Plan B', '\\$2\\text{ to enter}', '\\$0.50\\text{ a ride}', K.lav);
    const cost = (b, tex, color) => wl(tex, [(b[0] + b[2]) / 2, b[1] + TK.costDy], sz(ctx, 22, 18), color);
    const R = { A, B };
    R.costA = cost(lay.A, '6 + 0.25x', K.text);
    R.costB = cost(lay.B, '2 + 0.50x', K.lav);
    R.note = ctx.narrow ? wl('x = \\text{number of rides}', [5, -2.3], 13, K.muted) : wl('x = \\text{rides}', [11, TK.costDy], 16, K.muted);
    R.mobs = [A.out, ...A.words, B.out, ...B.words, R.costA, R.costB, R.note];
    R.show = () => Succession([
      LaggedStart([Create(A.out, { runTime: 0.8 }), Create(B.out, { runTime: 0.8 })], { lagRatio: 0.4 }),
      LaggedStart([...A.words, ...B.words].map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }),
      AnimGroup([Write(R.costA, { runTime: 0.7 }), Write(R.costB, { runTime: 0.7 }), FadeIn(R.note, { runTime: 0.6 })]),
    ]);
    void u;
    return R;
  }
  // the tickets' camera: on a phone their world points (down to the note under Plan B's cost) and a little room in px
  const tixCam = (ctx, extra, runTime) => (ctx.narrow ? (runTime ? camPx(ctx, WD.ticketsN, { l: 4, r: 4, t: 4, b: 10 }, extra, runTime) : camPxNow(ctx, WD.ticketsN, { l: 4, r: 4, t: 4, b: 10 }, extra))
    : (runTime ? cam(ctx, WD.tickets, extra, runTime) : camNow(ctx, WD.tickets, extra)));
  const CAR_TINT = () => [TL('Plan B')];
  beat('carnival', {
    learn: 'Plan A: 6 dollars to enter and 25 cents a ride. Plan B: 2 dollars to enter and 50 cents a ride. Here is each cost for x rides.',
    teach: 'Compare the two tickets.',
    ask: 'What does each plan cost for x rides?',
    answer: 'Plan A costs 6 + 0.25x dollars and Plan B costs 2 + 0.50x dollars.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, CAR_TINT());
    ctx.say();
    await wipe(ctx, 0.6);
    tixCam(ctx);
    S.tix = ticketsOf(ctx);
    await ctx.play(S.tix.show());
  });

  const CAR_OPTS = [{ id: 'more16', text: 'More than 16 rides' }, { id: 'fewer16', text: 'Fewer than 16 rides' }, { id: 'more8', text: 'More than 8 rides' }];
  const CAR_SAY = {
    more16: 'Right: A starts 4 dollars higher but gains back 25 cents a ride. After 16 rides it has caught up.',
    fewer16: 'With few rides B is cheaper: its entry is 4 dollars less. A wins only after 16 rides.',
    more8: 'At 8 rides A costs 8 dollars and B 6. A saves 25 cents a ride, so it needs 16 rides to make up 4 dollars.',
  };
  beat('carnival-guess', {
    learn: 'For how many rides is Plan A cheaper?',
    teach: 'Tap one of the three boxes below.',
    ask: 'When is 6 + 0.25x < 2 + 0.50x?',
    answer: 'When x > 16: Plan A costs 4 dollars more to enter and 25 cents less per ride, so it is cheaper after 16 rides.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, CAR_TINT());
    ctx.say();
    const w = (S.cW = options(ctx, CAR_OPTS));
    await ctx.play(tixCam(ctx, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'more16' });
    ctx.say(CAR_SAY[g] || CAR_SAY.more16, 'Plan A is cheaper after 16 rides.');
    await ctx.play(w.reveal('more16'));
  });

  beat('carnival-solve', {
    learn: 'Solve it like an equation: 4 < 0.25x, so x > 16. At exactly 16 rides both cost 10 dollars, so Plan A wins from 17 rides on.',
    teach: 'Watch each step, then find 16.',
    ask: 'Why is 16 itself not included?',
    answer: 'At 16 rides both plans cost 10 dollars; the question asks when A is less, so 16 is out. Rides are whole numbers: 17 or more.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, CAR_TINT());
    ctx.say();
    const T = S.tix;
    const eq = eqsFor(ctx);
    // the two costs fly up into the inequality
    await ctx.play(AnimGroup([S.cW.hide(), FIG.fade([T.A.out, ...T.A.words, T.B.out, ...T.B.words, T.note], 0.5)]));
    await ctx.play(AnimGroup([eq.add('\\,', { id: 'k1', runTime: 0.01 }).anim]));
    await ctx.play(AnimGroup([eq.replace('k1', `6 + 0.25x < ${lav('2 + 0.50x')}`, { extra: [T.costA, T.costB], runTime: 1.2 }), FIG.fade([T.costA, T.costB], 0.6)]));
    camNow(ctx, WD.carnival, eq.band(['n', 'n', 'n']));
    S.L = lineOf(ctx, 'carnival');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(next(eq, 'k1', 'k2', `4 < 0.25x \\qquad ${gray('\\scriptstyle -\\,2,\\ \\ -\\,0.25x')}`));
    await ctx.play(next(eq, 'k2', 'k3', `${blue('16 < x')} \\qquad ${gray('\\scriptstyle \\div\\, 0.25')}`));
    const C = FIG.carnival;
    const note = above(ctx, gray(`\\text{A } \\$${C.A(C.note)},\\ \\text{B } \\$${C.B(C.note)}`), C.note, 40, K.muted, sz(ctx, 16, 13));
    await ctx.play(ivShow(ctx, S.L, 'k', [16, Infinity], [true, true], 1.2));
    await ctx.play(FadeIn(note, { runTime: 0.5 }));
  });

  beat('medicine', {
    learn: 'Store at 10 °C to 25 °C. With C = $\\tfrac{5}{9}$(F − 32), do each step to all three parts: 50 °F to 77 °F.',
    teach: 'Watch each step reach every part.',
    ask: 'What Fahrenheit range matches 10 °C to 25 °C?',
    answer: '50 °F to 77 °F: multiply 10 ≤ 5/9(F − 32) ≤ 25 by 9/5 to get 18 ≤ F − 32 ≤ 45, then add 32.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    camNow(ctx, WD.medicine, eq.band(['s', 'n', 'n', 'n']));
    await ctx.play(eq.note('\\text{Store between } 10\\,{}^\\circ\\text{C and } 25\\,{}^\\circ\\text{C}', { id: 'm0' }).anim);
    await ctx.play(eq.add('10 \\le \\tfrac{5}{9}(F - 32) \\le 25', { id: 'm1' }).anim);
    S.L = lineOf(ctx, 'medicine');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(next(eq, 'm1', 'm2', `18 \\le F - 32 \\le 45 \\qquad ${gray('\\scriptstyle \\cdot\\, 9/5')}`));
    await ctx.play(next(eq, 'm2', 'm3', `${blue('50 \\le F \\le 77')} \\qquad ${gray('\\scriptstyle +\\, 32')}`));
    const tags = [[50, '10'], [77, '25']].map(([f, c]) => above(ctx, `${c}\\,{}^\\circ\\text{C}`, f, 40, K.muted, sz(ctx, 16, 13)));
    await ctx.play(ivShow(ctx, S.L, 'm', [50, 77], [false, false], 1));
    await ctx.play(LaggedStart(tags.map((t) => FadeIn(t, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  // ================================================================== the method, and the your turn
  const YT = ex('x^2 \\ge x + 12');
  const STEPS = ['move', 'factor', 'cut', 'test', 'check the ends'];
  beat('steps', {
    learn: 'Every nonlinear inequality runs the same way: 0 on one side, factor, cut the line at the zeros, test each piece, check the ends.',
    teach: 'Read the five steps.',
    ask: 'What are the steps for a nonlinear inequality?',
    answer: 'Move everything to one side, factor, find the zeros, test one value in each piece, and check whether the ends belong.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const eq = eqsFor(ctx);
    await ctx.play(eq.add(YT, { id: 'y1' }).anim);
    // five chips under the line: in one row on a wide stage; on a phone in as many rows as keep each row clear of the Back and
    // Continue zones at this mode's type size (3 + 2, or 2 + 2 + 1 in teaching type on a small phone); gray, then white
    const y1 = eq.rect('y1'), u = ctx.uiScale, cs = sz(ctx, 19, 16), top = y1.y + y1.h + 34 * u, cx = centerX(ctx);
    const widths = STEPS.map((s) => (s.length * 0.55 + 2.2) * cs * u), room = ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
    const rows = [[]];
    STEPS.forEach((_, i) => {
      const r = rows[rows.length - 1], w = r.reduce((t, k) => t + widths[k] + 14 * u, 0) + widths[i];
      if (ctx.narrow && r.length && w > room) rows.push([i]); else r.push(i);
    });
    S.chips = [];
    rows.forEach((r, j) => {
      const gapX = 14 * u, total = r.reduce((t, i) => t + widths[i], 0) + gapX * (r.length - 1);
      let x = cx - total / 2;
      for (const i of r) {
        S.chips[i] = new Label(`\\boxed{\\text{${i + 1}. ${STEPS[i]}}}`, { space: 'hud', at: [x + widths[i] / 2, top + j * 52 * u], size: cs, color: K.muted, z: 30 });
        x += widths[i] + gapX;
      }
    });
    await ctx.play(LaggedStart(S.chips.map((c) => FadeIn(c, { runTime: 0.4 })), { lagRatio: 0.3 }));
    for (const c of S.chips) await ctx.play(Transform(c, { color: K.text }, { runTime: ctx.rebuilding ? 0.01 : 0.45 }));
  });

  beat('your-turn', {
    learn: 'Your turn. Solve x² ≥ x + 12 and write the answer with intervals.',
    teach: 'Type the answer, then press Check.',
    ask: 'Solve x² ≥ x + 12.',
    answer: '(−∞, −3] ∪ [4, ∞): x² − x − 12 = (x + 3)(x − 4) ≥ 0, which holds where both factors share a sign, ends included.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' for the summary; a half-written interval gets its gray message, not a cross
    const ans = (S.ans = AP.answer(ctx, {
      kind: 'interval', prompt: 'Solve x² ≥ x + 12. Write the answer in interval notation.', answer: '(-∞,-3]∪[4,∞)',
      hints: [
        ['[4,∞)', 'x = −5 works too: 25 ≥ 7. Look at the left side of the line.'],
        ['[-3,4]', 'That’s where (x + 3)(x − 4) is negative. ≥ asks where it’s positive or 0.'],
        ['(-∞,-3)∪(4,∞)', 'Check the ends: at x = 4 both sides are 16, and ≥ allows equal.'],
      ],
      fallback: 'Move everything to one side, factor, and test one number in each piece of the line.',
    }));
    // the inequality asked about, large, in the middle of the part of the stage the keypad leaves free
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
    learn: '[4, ∞) is tempting: big x make x² big. But very negative x do too: x = −5 gives 25 ≥ 7. Test every piece.',
    teach: 'Watch the test value on the left.',
    ask: 'Why isn\'t [4, ∞) the whole answer?',
    answer: 'Squares of negative numbers are large too: (x + 3)(x − 4) is positive left of −3 as well, so (−∞, −3] belongs to the solution.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, QUAD_TINT());
    await wipe(ctx, 0.5);
    ctx.say();
    const eq = eqsFor(ctx);
    camNow(ctx, chartBox(ctx, 'yourTurn'), eq.band(['n', 'n', 'n']));
    await ctx.play(eq.add(YT, { id: 'w1' }).anim);
    await ctx.play(next(eq, 'w1', 'w2', ex('x^2 - x - 12 \\ge 0'), { key: [['x', 'x'], ['12', '12']] }));
    await ctx.play(next(eq, 'w2', 'w3', `(x + 3)${lav('(x - 4)')} \\ge 0`));
    chartStart(ctx, 'yourTurn');
    await ctx.play(S.L.show({ runTime: 0.8 }));
    await ctx.play(zerosShow(ctx));
    await ctx.play(S.ch.showCuts());
    // the left piece first: −5 drops, and the inequality holds there
    await ctx.play(S.ch.showTests());
    const note = above(ctx, '25 \\ge 7', -5, 60, K.muted, sz(ctx, 16, 13));
    await ctx.play(FadeIn(note, { runTime: 0.5 }));
    await ctx.play(Succession([...S.c.rows.map((_, k) => S.ch.showRow(k)), S.ch.showProduct()]));
    await ctx.play(AnimGroup([S.ch.showPicks(), ivShow(ctx, S.L, 'y1', [-Infinity, -3], [true, false], 1.2), ivShow(ctx, S.L, 'y2', [4, Infinity], [false, true], 1.2)]));
  });

  // ================================================================== the hook again: which lengths give 600 square feet?
  const RES_TINT = () => [TP('50 − x'), TG('x'), TB('20 ≤ x ≤ 30')];
  const areaTex = () => {
    const x = Math.round(S.fx), a = FIG.area(x);
    return `${x} \\cdot ${50 - x} = ${a}${a < FC.min ? ' < 600' : ''}`;
  };
  const RESOLVE_SAY = {
    r: 'You picked 20 to 30 feet: right. The area grows until x = 25 and then shrinks, so it reaches 600 only from 20 to 30.',
    w1: 'You picked 20 feet or more. But a longer garden is narrower: at 35 feet it\'s 35 · 15 = 525. Only 20 to 30 feet works.',
    w2: 'You picked exactly 20 or 30. Those give exactly 600, and every length between gives more: 25 gives 625. It\'s 20 to 30.',
  };
  // On a phone the gold x under the fence (its foot 32 px under it) must clear the fence's line: its ticks reach 5 px above the
  // line, and the blue bar from 20 sits beside x (at 15 once the fence is 30 long). Where 10 ft under the fence is under RES_DROP
  // px, the line goes RES_DROP px (scaled with the type) under the fence instead, if the figure keeps the width that leaves x
  // clear of the bar's end dot; otherwise (teaching type on a small phone) the line stays and the x fades as it comes, the gold
  // dot on the line showing x from then on.
  const RES_BOX = [0, FIG.lines.fence.y, 50, 30], RES_TOP = [0, 0, 50, 30], RES_PX = { l: 64, r: 14, t: 30, b: 30 }, RES_DROP = 42;
  beat('resolve', {
    learn: 'x(50 − x) ≥ 600 becomes (x − 20)(x − 30) ≤ 0 (times −1 reversed it), so 20 ≤ x ≤ 30. At 35 feet it\'s too narrow.',
    teach: 'Compare your guess with the answer.',
    ask: 'Which lengths give at least 600 ft², and why not every length over 20?',
    answer: '20 ≤ x ≤ 30. The area x(50 − x) grows until x = 25 and then shrinks; at 35 ft it\'s 35 · 15 = 525 ft², too small.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, RES_TINT());
    ctx.say();
    const eq = eqsFor(ctx, true);
    const w = (S.fW = options(ctx, FENCE_OPTS));
    w.setDraft(S.fg); w.lock();
    const room = ins(eq.band(['n', 'n', 'n']), { bottom: w.inset().bottom });
    // on a phone: the fence's line (0 to 50, 10 ft under the fence) and the tallest fence tried (20 by 30), framed above the
    // boxes only when they come; where three lines and the boxes leave too little height (teaching type on a small phone), the
    // ×(−1) line leaves with them, so the figure keeps the width
    const fit3 = pxFit(ctx, RES_BOX, RES_PX, room), keep3 = !ctx.narrow || fit3.s >= fit3.sw - 1e-6;
    const endRoom = keep3 ? room : ins(eq.band(['n', 'n']), { bottom: w.inset().bottom });
    const u = ctx.uiScale, s0 = pxFit(ctx, RES_BOX, RES_PX, endRoom).s, s1 = pxFit(ctx, RES_TOP, Object.assign({}, RES_PX, { b: RES_PX.b + RES_DROP }), endRoom).s;
    const xGap = 20 - FC.tries[FC.tries.length - 1] / 2; // ft from x (under the last fence) to the bar's start
    const lay = !ctx.narrow || -FIG.lines.fence.y * s0 >= RES_DROP * u ? 'keep' : xGap * s1 >= 12 * u + 2 ? 'drop' : 'fade';
    const lineY = lay === 'drop' ? -RES_DROP * u / s1 : FIG.lines.fence.y, resBox = [0, lineY, 50, 30];
    if (ctx.narrow) camPxNow(ctx, resBox, RES_PX, eq.band(['n', 'n', 'n'])); else camNow(ctx, WD.resolve, room);
    S.fx = FC.tooLong;
    S.F = fenceParts(ctx, areaTex);
    await ctx.play(S.F.show(0.6));
    // x(50 − x) ≥ 600: x reaches both terms, 600 moves over, ×(−1) reverses, factor, read the solution
    await ctx.play(eq.add(`${gold('x')}(50 - x) \\ge 600`, { id: 'v1' }).anim);
    const arcs = [['50', 0], ['x', 1]].map(([f, n]) => AP.sym.arrow(eq, { id: 'v1', frag: 'x', nth: 0 }, { id: 'v1', frag: f, nth: n }, { side: 'above', bend: 0.4, color: K.gold }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(next(eq, 'v1', 'v2', ex('50x - x^2 - 600 \\ge 0'), { key: [['600', '600']] }));
    await ctx.play(next(eq, 'v2', 'v3', `${ex('x^2 - 50x + 600')} ${blue('\\le')} 0 \\qquad ${gray('\\scriptstyle \\times(-1)')}`));
    await ctx.play(flash(eq, 'v3'));
    await ctx.play(AnimGroup([eq.remove('v1'), next(eq, 'v3', 'v4', '(x - 20)(x - 30) \\le 0')]));
    await ctx.play(AnimGroup([eq.remove('v2'), next(eq, 'v4', 'v5', blue('20 \\le x \\le 30'))]));
    // the fence's line under it: x on it in gold, the solution in blue
    S.L = lineOf(ctx, 'fence', { y: lineY });
    const gx = S.L.point('gx', () => S.fx, { color: K.gold, r: 5 });
    await ctx.play(AnimGroup([S.L.show({ runTime: 0.8 }), gx.show(), ...(lay === 'fade' ? [E.FadeOut(S.F.x, { runTime: 0.8 })] : [])]));
    await ctx.play(ivShow(ctx, S.L, 'f', [20, 30], [false, false], 1));
    for (const x of FC.tries) { await ctx.play(toX(x, 0.9)); await ctx.wait(ctx.rebuilding ? 0 : 0.4); }
    if (ctx.narrow) await ctx.play(AnimGroup([...(keep3 ? [] : [eq.remove('v3')]), camPx(ctx, resBox, RES_PX, endRoom, 0.6)]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.5);
    ctx.say(RESOLVE_SAY[S.fg] || RESOLVE_SAY.r, '20 ≤ x ≤ 30.');
    await ctx.play(w.reveal('r'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Solve an inequality like an equation, but multiplying or dividing by a negative number reverses it.',
    'For products and quotients: get 0 on one side, factor, test one value in each piece the zeros make, then check the ends.',
    '|x − a| < c is one interval around a; |x − a| > c is two rays pointing away from it.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'A negative multiplier reverses an inequality; a sign chart solves products and quotients; absolute value inequalities are distances from a center.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // the next lesson's city: a gray street grid one block apart, the café, Mia's home and Leo's
  const CITY = FIG.city;
  beat('teaser', {
    learn: 'Next: on a street grid, Mia lives 5 blocks from a café in a straight line. How many corners are exactly 5 blocks from it?',
    teach: 'Next: The Coordinate Plane',
    ask: 'What question does the next lesson start from?',
    answer: 'How many street corners are exactly 5 blocks from the café in a straight line: corners become pairs of numbers, distances come from the Pythagorean Theorem, and the answer is a circle.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('Leo')]);
    await wipe(ctx);
    ctx.say();
    // on a phone: the grid and its numbers (at 0.1 left of and under it), and a little room in px
    if (ctx.narrow) camPxNow(ctx, WD.teaserN, { l: 10, r: 4, t: 4, b: 10 }); else camNow(ctx, WD.teaser);
    const u = ctx.uiScale, ns = sz(ctx, 14, 12), lines = [], nums = [];
    for (let v = CITY.lo; v <= CITY.hi; v++) {
      lines.push(E.Line([v, 0.5], [v, 11.5], { stroke: K.muted, width: 1, strokeOpacity: 0.5, z: 1 }));
      lines.push(E.Line([0.5, v], [11.5, v], { stroke: K.muted, width: 1, strokeOpacity: 0.5, z: 1 }));
      if (!ctx.narrow || v % 2) nums.push(wl(`${v}`, [v, -0.1], ns, K.muted, { z: 2 }), wl(`${v}`, [0.1, v], ns, K.muted, { z: 2 }));
    }
    await ctx.play(Succession([LaggedStart(lines.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.05 }), FadeIn(nums, { runTime: 0.5 })]));
    const c = FIG.cup(CITY.cafe);
    const body = E.Poly(c.body, { stroke: K.text, width: 2, fill: K.black, fillOpacity: 1, z: 12 });
    const handle = new E.Arc(c.handle.c, c.handle.r, -80, 80, { stroke: K.text, width: 2, z: 12, n: 24 });
    // the names sit on black grounds (PLATE), so the streets do not run through them
    const cafe = wt('café', [CITY.cafe[0] + 0.45, CITY.cafe[1] + 0.5], sz(ctx, 16, 13), K.muted, { align: 'left', cls: PLATE, dx: -PLATE_PAD });
    await ctx.play(AnimGroup([Create(body, { runTime: 0.5 }), Create(handle, { runTime: 0.5 }), Write(cafe, { runTime: 0.4 })]));
    const home = (p, name, color, below) => {
      const hs = E.Poly(FIG.house(p), { closed: true, stroke: color, width: 2, fill: K.black, fillOpacity: 1, z: 12 });
      const lab = wt(name, p, sz(ctx, 16, 13), color, { dy: (below ? 22 : -24) * u, cls: PLATE });
      return AnimGroup([Create(hs, { runTime: 0.5 }), Write(lab, { runTime: 0.4 })]);
    };
    await ctx.play(LaggedStart([home(CITY.mia, 'Mia', K.text, true), home(CITY.leo, 'Leo', K.lav, false)], { lagRatio: 0.5 }));
    const seg = E.Line(CITY.mia, CITY.cafe, { stroke: K.text, width: 2.5, z: 8 });
    const segL = wt('5 blocks', [3.55, 5.05], sz(ctx, 15, 12), K.muted, { align: 'right', cls: PLATE, dx: PLATE_PAD });
    await ctx.play(Succession([Create(seg, { runTime: 0.8 }), Write(segL, { runTime: 0.4 })]));
    const q = wl('?', [CITY.cafe[0] + 0.75, CITY.cafe[1] - 0.45], sz(ctx, 26, 20), K.muted);
    await ctx.play(FadeIn(q, { runTime: 0.5 }));
  });

  root.LESSON = { title: 'Inequalities', beats, tint: [] };
})(window);
