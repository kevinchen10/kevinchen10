// "Squares and Rectangles": the opening quote, then the beats, written for someone meeting area formulas for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (court) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the base b and a square's side s (and their numbers), pink the altitude h (and its numbers),
// teal the area α and the filled unit squares, violet the perimeter ρ; white outlines, gray grid lines, court lines and cuts.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, TransformMatchingTex, Anim } = E;
  const RX = root.RECTS;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', gold: '#F0AC5F', pink: '#EE8FC6', violet: '#8C93F5', truth: '#58C4DD' };
  // Colors in the words: b and s gold, h pink, α teal, ρ violet, inside $...$ TeX only (a plain "a" or "s" stays white).
  const TINT = [['b', K.gold, 'tex'], ['s', K.gold, 'tex'], ['h', K.pink, 'tex'], ['\\alpha', K.teal, 'tex'], ['\\rho', K.violet, 'tex']];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set(mobs.flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function fadeAway(ctx, mobs, runTime = 0.5) {
    const list = [...new Set(mobs.flat(Infinity).filter(hasKid))];
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const outline = (pts, o = {}) => Poly(pts, Object.assign({ closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' }, o));
  const labSize = (ctx) => (ctx.narrow ? 16 : 18);
  // a label beside a world point: below, above, left or right of it, a few px away
  const lab = (ctx, tex, at, where, o = {}) => {
    const g = (o.gap ?? 10) * ctx.uiScale;
    const op = { at, size: o.size || labSize(ctx), color: o.color || K.text, z: o.z || 26 };
    if (where === 'below') Object.assign(op, { valign: 'top', dy: g });
    else if (where === 'above') Object.assign(op, { valign: 'bottom', dy: -g });
    else if (where === 'left') Object.assign(op, { align: 'right', dx: -g });
    else if (where === 'right') Object.assign(op, { align: 'left', dx: g });
    return new Label(tex, op);
  };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // TeX for the quantities, colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const A = col(K.teal, '\\alpha'), B = col(K.gold, 'b'), H = col(K.pink, 'h'), SS = col(K.gold, 's'), RHO = col(K.violet, '\\rho');
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s);
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 2 : undefined }, o));
  const counterTex = (n) => CH9.num(n, { dp: 2, tex: true });
  const gridOf = (ctx, origin, u, nu, nv, o = {}) => CH9.grid(ctx.scene, origin, [u, 0], [0, u], nu, nv, Object.assign({ color: K.muted, width: 1, fill: K.teal, fillOpacity: 0.35, z: 3 }, o));
  const worldCounter = (ctx) => ({ place: 'world', size: ctx.narrow ? 18 : 20, color: K.teal, tex: counterTex });
  // where the explore counter sits: just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // a guess beat's reveal caption: the learn text, and the teach line that follows a reveal
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);
  // a box around points, padded more on the sides that carry labels
  const padBox = (pts, p = {}) => { const b = RX.box(pts); return [b[0] - (p.l ?? 0.6), b[1] - (p.b ?? 0.6), b[2] + (p.r ?? 0.6), b[3] + (p.t ?? 0.6)]; };
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ================================================================== the court (hook)
  // the court with its labels; a phone gets more room on the left so "15 yd" clears the Back arrow
  const courtBox = (ctx) => [ctx.narrow ? -20.6 : -18.4, -9.8, ctx.narrow ? 16.2 : 15.2, 8.6];
  function buildCourt(ctx) {
    const c = RX.court();
    const ln = { stroke: K.muted, width: 1.5, z: 11 };
    const court = {
      outline: outline(c.outline, { width: 2.5 }),
      inner: [Line(c.center[0], c.center[1], ln), Poly(c.circle, ln), Poly(c.laneL, ln), Poly(c.laneR, ln)],
      fill: CH9.region(ctx.scene, c.outline, { color: K.text, width: 0, fill: K.teal, fillOpacity: 0, z: 4 }),
    };
    const C = RX.COURT;
    court.lab28 = lab(ctx, '28\\,\\text{yd}', [0, C.y0], 'below');
    court.lab15 = lab(ctx, '15\\,\\text{yd}', [C.x0, 0], 'left');
    S.court = court;
    return court;
  }
  const courtMobs = (c) => [c.outline, ...c.inner, c.lab28, c.lab15];
  beat('court', {
    learn: 'Volleyball, tennis and basketball are all played on rectangles. This basketball court is 28 yards long and 15 yards wide.',
    teach: 'Watch the basketball court draw on.',
    ask: 'What shape are the courts for volleyball, tennis and basketball?',
    answer: 'Rectangles. The basketball court here is 28 yards long and 15 yards wide.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const ui = ctx.uiScale, y = ctx.insets.top + 16 * ui, w = ctx.size.w - ctx.insets.left - ctx.insets.right, cx = centerX(ctx);
    const gapX = Math.min(170 * ui, 0.31 * w), sz = ctx.narrow ? 16 : 19;
    S.words = [T('volleyball', [cx - gapX, y], { size: sz, color: K.muted }), T('tennis', [cx, y], { size: sz, color: K.muted }), T('basketball', [cx + gapX, y], { size: sz, color: K.text })];
    const c = buildCourt(ctx);
    camNow(ctx, courtBox(ctx), { top: Math.round(34 * ui) });
    await ctx.play(LaggedStart(S.words.map((t) => FadeIn(t, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(Create(c.outline, { runTime: 1.6 }));
    await ctx.play(LaggedStart(c.inner.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    ctx.scene.add(...c.fill.mobs.filter((m) => m !== c.fill.label));
    await ctx.play(AnimGroup([FadeOut([S.words[0], S.words[1]], { runTime: 0.6 }), Write(c.lab28, { runTime: 0.6 }), Write(c.lab15, { runTime: 0.6 })]));
  });

  beat('square-yard', {
    learn: 'A floor is measured in *square yards*. A square yard is a square 1 yard on each side; for short we write sq yd.',
    teach: 'Watch one square yard fill in the corner.',
    ask: 'What is a square yard?',
    answer: 'A square 1 yard on each side, written sq yd. A floor is measured by how many of them it takes to cover it.',
  }, async (ctx) => {
    ctx.say();
    const c = S.court, Y = RX.YARD;
    S.yard = CH9.region(ctx.scene, Y, { color: K.teal, fill: K.teal, fillOpacity: 0.55, width: 2, z: 14 });
    const sz = ctx.narrow ? 15 : 17;
    S.yd = [lab(ctx, '1\\,\\text{yd}', mid(Y[0], Y[1]), 'below', { size: sz }), lab(ctx, '1\\,\\text{yd}', mid(Y[0], Y[3]), 'left', { size: sz })];
    S.yardLab = lab(ctx, '1\\,\\text{sq yd}', [Y[2][0], Y[2][1]], 'right', { color: K.teal, size: sz, gap: 6 });
    S.yardLab.valign = 'bottom';
    await ctx.play(AnimGroup([fadeOf(S.words, 0.5), fadeOf([c.lab28, c.lab15], 0.5), cam(ctx, RX.YARD_BOX, null, 1.4)]));
    await ctx.play(S.yard.show({ runTime: 1 }));
    await ctx.play(LaggedStart(S.yd.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(Write(S.yardLab, { runTime: 0.6 }));
    await ctx.play(S.yard.flash());
    await ctx.play(AnimGroup([fadeOf(S.yd, 0.4), cam(ctx, courtBox(ctx), null, 1.4)]));
    await ctx.play(AnimGroup([FadeIn(c.lab28, { runTime: 0.5 }), FadeIn(c.lab15, { runTime: 0.5 })]));
  });

  const COURT_OPTS = [{ id: 'n43', text: '43 sq yd' }, { id: 'n86', text: '86 sq yd' }, { id: 'n420', text: '420 sq yd' }];
  const courtQBox = (ctx) => { const b = courtBox(ctx); return [b[0], b[1], b[2], 10.6]; };
  beat('court-guess', {
    learn: 'How many square yards cover the whole court? That number is its area, $\\alpha$. Guess now; we\'ll check it at the end.',
    teach: 'Tap 43, 86 or 420 in the boxes below.',
    ask: 'How many square yards does the court cover?',
    answer: 'Held until the end of the lesson. (It is 420 square yards: 28 · 15.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, COURT_OPTS));
    S.aQ = lab(ctx, `${A} = \\,?`, [0, RX.COURT.y0 + RX.COURT.H], 'above', { size: ctx.narrow ? 20 : 24 });
    await ctx.play(cam(ctx, courtQBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(Write(S.aQ, { runTime: 0.6 }));
    await ctx.play(w.show());
    S.courtGuess = await ctx.ask(w, { default: 'n420' });
    tell(ctx, 'Your guess is kept. Once we know how to measure area, we\'ll come back to this court and check it.', 'Your guess is kept for the end.');
    await ctx.wait(1.5);
  });

  // ================================================================== counting unit squares
  beat('three-squared', {
    learn: 'Start small. A *unit square* is 1 unit on each side, as a square yard is 1 yard. A square 3 units on a side holds ${3 \\cdot 3 = 9}$ of them.',
    teach: 'Watch the nine unit squares fill and count.',
    ask: 'How many unit squares fill a square 3 units on a side?',
    answer: '3 rows of 3: 3 · 3 = 9.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const P = RX.THREE;
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, padBox(P, { l: 1.2, b: 1.1, t: 1.3 }), eq.inset());
    S.sq3 = outline(P);
    S.g3 = gridOf(ctx, P[0], 1, 3, 3, { order: 'cell', counter: worldCounter(ctx) });
    S.l3 = [lab(ctx, '3', mid(P[0], P[1]), 'below'), lab(ctx, '3', mid(P[0], P[3]), 'left')];
    await ctx.play(Create(S.sq3, { runTime: 1 }));
    await ctx.play(AnimGroup([S.g3.showLines({ runTime: 0.8 }), ...S.l3.map((l) => Write(l, { runTime: 0.5 }))]));
    await ctx.play(S.g3.fill({ by: 'cell', lag: 0.3 }));
    await ctx.play(eq.add('3 \\cdot 3 = 9', { id: 'sq' }).anim);
  });

  beat('squared', {
    learn: 'As in the lesson on equality, 3 · 3 is written $3^2$, "3 squared": it counts the unit squares in a square of side 3.',
    teach: 'Watch 3 · 3 become 3².',
    ask: 'Why is 3 · 3 called "3 squared"?',
    answer: 'It counts the unit squares in a square 3 units on a side. It is written 3².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('sq', '3^2 = 9', { runTime: 1.3 }));
    await ctx.play(ShowPassingFlash(S.sq3, { color: K.text, strokeWidth: 5, runTime: 1 }));
  });

  // ================================================================== the 8-by-5 rectangle
  const SM = RX.SMALL;
  const smallBox = (ctx) => padBox(SM, { l: ctx.narrow ? 2.4 : 1.1, b: 1.1, t: 1.4, r: ctx.narrow ? 1.2 : 0.6 });
  beat('small', {
    learn: 'Now a rectangle that isn\'t a square: 8 units long and 5 units high. The gray lines mark off its unit squares.',
    teach: 'Watch the 8-by-5 rectangle draw on.',
    ask: 'How long and how high is the rectangle?',
    answer: '8 units long and 5 units high.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, smallBox(ctx));
    const s = (S.sm = {});
    s.line = outline(SM);
    s.grid = gridOf(ctx, SM[0], 1, 8, 5, { counter: worldCounter(ctx) });
    s.l8 = lab(ctx, '8', mid(SM[0], SM[1]), 'below');
    s.l5 = lab(ctx, '5', mid(SM[0], SM[3]), 'left');
    await ctx.play(Create(s.line, { runTime: 1.2 }));
    await ctx.play(AnimGroup([s.grid.showLines({ runTime: 1 }), Write(s.l8, { runTime: 0.5 }), Write(s.l5, { runTime: 0.5 })]));
  });

  const SMALL_OPTS = [{ id: 'n13', text: '13' }, { id: 'n26', text: '26' }, { id: 'n40', text: '40' }];
  const SMALL_SAY = {
    n40: '40 is right: five rows of 8 squares each.',
    n26: '26 is the distance around, 8 + 5 + 8 + 5: the perimeter. Area counts the squares inside: five rows of 8, so 40.',
    n13: '13 = 8 + 5 adds two sides. Area counts the squares inside: five rows of 8, so 40.',
  };
  beat('small-guess', {
    learn: 'How many unit squares cover the 8-by-5 rectangle?',
    teach: 'Tap 13, 26 or 40 in the boxes below.',
    ask: 'How many unit squares cover the 8-by-5 rectangle?',
    answer: '40: five rows of 8 squares.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SMALL_OPTS));
    await ctx.play(cam(ctx, smallBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n40' });
    tell(ctx, SMALL_SAY[g] || SMALL_SAY.n40, 'The count: 40.');
    await ctx.play(w.reveal('n40'));
    await ctx.wait(2);
  });

  beat('rows', {
    learn: 'Row by row: 8, 16, 24, 32, 40. The squares don\'t overlap, so part (b) of the Area Postulate adds them: area 40 *square units*.',
    teach: 'Watch the rows fill and count.',
    ask: 'Why is the count 5 · 8, and why is it the area?',
    answer: 'Five rows, each of 8 squares: 5 · 8 = 40. The squares don\'t overlap, so part (b) of the Area Postulate adds their areas: 40 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, smallBox(ctx), eq.inset(), 0.8)]));
    await ctx.play(S.sm.grid.fill({ by: 'row', lag: 0.12 }));
    await ctx.play(eq.add('5 \\cdot 8 = 40', { id: 'rows' }).anim);
  });

  beat('base-altitude', {
    learn: 'Two sides that meet, like the bottom and the left, can be the *base* $b$ and the *altitude* $h$ (h for height). Here ${b = 8}$ and ${h = 5}$.',
    teach: 'Watch b and h get their colors.',
    ask: 'What are the base and the altitude of a rectangle?',
    answer: 'Any two sides that meet at a corner (at a right angle): here the base b along the bottom and the altitude h up the left side, b = 8 and h = 5.',
  }, async (ctx) => {
    ctx.say();
    const s = S.sm;
    await ctx.play(AnimGroup([S.eqs.clear(), cam(ctx, smallBox(ctx), null, 0.8)]));
    s.base = Line(SM[0], SM[1], { stroke: K.gold, width: 5, z: 14 });
    s.alt = Line(SM[0], SM[3], { stroke: K.pink, width: 5, z: 14 });
    s.right = AN.arc(ctx.scene, SM[0], SM[1], SM[3], { rpx: ctx.narrow ? 14 : 18, color: K.text, width: 2, right: true, fill: 0, label: '', z: 15 });
    s.lb = lab(ctx, `b = 8`, mid(SM[0], SM[1]), 'below', { color: K.gold });
    s.lh = lab(ctx, `h = 5`, mid(SM[0], SM[3]), 'left', { color: K.pink });
    await ctx.play(s.right.show());
    await ctx.play(AnimGroup([Create(s.base, { runTime: 0.8 }), FadeOut(s.l8, { runTime: 0.4 }), Write(s.lb, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(s.alt, { runTime: 0.8 }), FadeOut(s.l5, { runTime: 0.4 }), Write(s.lh, { runTime: 0.8 })]));
  });

  beat('formula', {
    learn: 'Each of the $h$ rows holds $b$ squares, so a rectangle\'s area is its base times its altitude: $\\alpha = b\\,h$. Here that is ${8 \\cdot 5 = 40}$.',
    teach: 'Watch 8 and 5 fly into the formula.',
    ask: 'What formula gives the area of a rectangle?',
    answer: 'α = b h, base times altitude: here α = 8 · 5 = 40 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, smallBox(ctx), eq.inset(), 0.8));
    await ctx.play(eq.add(`${A} = ${B}\\,${H}`, { id: 'f' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('f', `${A} = ${gold('8')} \\cdot ${pink('5')}`, { extra: [S.sm.lb, S.sm.lh], runTime: 1.4 }));
    await ctx.play(eq.add(`${A} = ${teal('40')}`, { id: 'f40' }).anim);
  });

  // ================================================================== drag the corner (live: the count is always b h)
  const DR = RX.DRAG;
  const SIZES_NEEDED = 3;
  beat('drag-rect', {
    learn: 'Does that hold for every rectangle? Drag the white dot at the corner to 3 other sizes, and compare $\\alpha$ with $b$ and $h$.',
    teach: 'Drag the white dot to 3 new sizes.',
    ask: 'For each new rectangle, how does the count of unit squares compare with base times altitude?',
    answer: 'It always equals b · h: h rows of b squares each.',
  }, async (ctx) => {
    ctx.say();
    const s = S.sm;
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf([s.line, s.grid.mobs, s.base, s.alt, s.right, s.lb, s.lh], 0.5)]));
    // the same 8-by-5 rectangle, now with a corner to drag; the grid and the readout follow it
    const d = (S.dr = { P: DR.P0.slice() });
    const O = DR.O, P = () => d.P;
    const size = () => RX.dragSize(d.P);
    d.rect = CH9.region(ctx.scene, () => [O, [P()[0], O[1]], P(), [O[0], P()[1]]], { color: K.text, width: 2.5, fillOpacity: 0, z: 12 });
    d.grid = gridOf(ctx, O, 1, 8, 5);
    d.lb = new Label('b', { at: () => [(O[0] + P()[0]) / 2, O[1]], valign: 'top', dy: 8 * ctx.uiScale, size: labSize(ctx), color: K.gold, z: 26 });
    d.lh = new Label('h', { at: () => [O[0], (O[1] + P()[1]) / 2], align: 'right', dx: -10 * ctx.uiScale, size: labSize(ctx), color: K.pink, z: 26 });
    const ro = (S.dro = CH9.readout(ctx.scene, [
      { id: 'b', tex: 'b', color: K.gold, dp: 0, value: () => size().b, max: 12 },
      { id: 'h', tex: 'h', color: K.pink, dp: 0, value: () => size().h, max: 12 },
      { id: 'a', tex: '\\alpha', color: K.teal, dp: 0, value: () => d.grid.count(), max: 120 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    S.counter = T(`sizes tried: 0 of ${SIZES_NEEDED}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camNow(ctx, DR.box, ins(ro.inset(), counterIns(ctx)));
    d.grid.set({ upTo: 'all' });
    ctx.scene.add(...d.rect.mobs.filter((m) => m !== d.rect.label), d.grid.lines);
    await ctx.play(AnimGroup([FadeIn([d.lb, d.lh], { runTime: 0.5 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const seen = new Set(['8x5']);
    let tried = 0;
    const h = (S.handle = CH9.handle(ctx.scene, DR.P0, {
      id: 'corner', label: 'The white dot at the corner: drag it to resize the rectangle', bounds: DR.bounds, snap: 1, keyStep: 1,
      onRelease: (v) => {
        const z = RX.dragSize(v), key = `${z.b}x${z.h}`;
        if (!seen.has(key)) { seen.add(key); tried++; }
        ctx.store.P = v.slice(); ctx.store.n = tried;
        S.counter.setContent(`sizes tried: ${Math.min(tried, SIZES_NEEDED)} of ${SIZES_NEEDED}`);
        if (tried === SIZES_NEEDED) { try { tell(ctx, 'Every size agrees: $h$ rows of $b$ squares make $b\\,h$ unit squares, so $\\alpha = b\\,h$.', 'Area is always b h.'); } catch (e) { /* the beat has moved on */ } }
        ctx.poke();
      },
    }));
    h.on((v) => { d.P = v.slice(); const z = size(); d.grid.set({ nu: z.b, nv: z.h, upTo: 'all' }); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.P) h.setDraft(ctx.store.P);
      S.counter.setContent(`sizes tried: ${Math.min(ctx.store.n || 0, SIZES_NEEDED)} of ${SIZES_NEEDED}`);
      h.lock();
      return;
    }
    await ctx.explore({ done: () => tried >= SIZES_NEEDED, progress: () => tried });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== sides that aren't whole numbers
  const HF = RX.HALF;
  const HALF_BOX = padBox(HF, { l: 1.4, b: 1.2, t: 1.4 });
  beat('half', {
    learn: 'Sides don\'t have to be whole numbers. This 7.5‑by‑7.5 square holds 49 whole squares, 14 half squares and one quarter square.',
    teach: 'Watch whole, half and quarter squares fill.',
    ask: 'What pieces fill a 7.5-by-7.5 square?',
    answer: '49 whole unit squares (7 rows of 7), 14 half squares along two sides (7 + 7), and one quarter square in the corner.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, HALF_BOX);
    const hf = (S.hf = {});
    hf.line = outline(HF);
    hf.grid = gridOf(ctx, HF[0], 1, 7.5, 7.5, { counter: worldCounter(ctx) });
    hf.lb = lab(ctx, '7.5', mid(HF[0], HF[1]), 'below', { color: K.gold });
    hf.lh = lab(ctx, '7.5', mid(HF[0], HF[3]), 'left', { color: K.pink });
    await ctx.play(Create(hf.line, { runTime: 1 }));
    await ctx.play(AnimGroup([hf.grid.showLines({ runTime: 1 }), Write(hf.lb, { runTime: 0.5 }), Write(hf.lh, { runTime: 0.5 })]));
    await ctx.play(hf.grid.fill({ only: (c) => c.frac === 1, by: 'row', lag: 0.1 }));
    await ctx.wait(0.4);
    await ctx.play(hf.grid.fill({ only: (c) => c.frac === 0.5, by: 'cell', lag: 0.1 }));
    await ctx.wait(0.4);
    await ctx.play(hf.grid.fill({ only: (c) => c.frac === 0.25, by: 'cell' }));
  });

  beat('half-sum', {
    learn: '14 halves make 7 and a quarter is 0.25: ${49 + 7 + 0.25 = 56.25}$. And ${7.5 \\cdot 7.5 = 56.25}$ too, so base times altitude still counts.',
    teach: 'Watch the pieces add up.',
    ask: 'Do the pieces agree with 7.5 · 7.5?',
    answer: 'Yes: 49 + 14 · ½ + ¼ = 49 + 7 + 0.25 = 56.25, and 7.5 · 7.5 = 56.25.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    await ctx.play(cam(ctx, HALF_BOX, eq.inset(), 0.8));
    await ctx.play(eq.add(`${A} = 49 + 14 \\cdot \\tfrac{1}{2} + \\tfrac{1}{4}`, { id: 'h1' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('h1', `${A} = 49 + 7 + 0.25`, { runTime: 1.3 }));
    await ctx.play(eq.add(`${A} = ${teal('56.25')}`, { id: 'h2' }).anim);
    await ctx.play(eq.add(`${gold('7.5')} \\cdot ${pink('7.5')} = ${teal('56.25')}`, { id: 'h3' }).anim);
  });

  // ================================================================== the √6 square (confession)
  const R6 = RX.ROOT6;
  const R6_BOX = padBox(R6.pts, { l: 1.3, b: 1.1, t: 0.8, r: 0.8 });
  beat('confess', {
    learn: 'I have to confess: counting squares doesn\'t prove the rule. Take a square whose sides are $\\sqrt{6}$ units long, about 2.45.',
    teach: 'Watch the grid miss the square\'s sides.',
    ask: 'Why can\'t counting squares prove the rule for every rectangle?',
    answer: 'A side like √6 (about 2.45) does not end on a grid line, so the square cannot be filled with whole and half squares.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, R6_BOX);
    const r = (S.r6 = {});
    r.reg = CH9.region(ctx.scene, R6.pts, { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0, z: 12 });
    r.grid = gridOf(ctx, R6.pts[0], R6.k, R6.s, R6.s);
    r.lb = lab(ctx, '\\sqrt{6}', mid(R6.pts[0], R6.pts[1]), 'below', { color: K.gold });
    r.lh = lab(ctx, '\\sqrt{6}', mid(R6.pts[0], R6.pts[3]), 'left', { color: K.pink });
    await ctx.play(r.grid.showLines({ runTime: 1.2 }));
    await ctx.play(Create(r.reg.line, { runTime: 1.2 }));
    ctx.scene.add(r.reg.fillMob);
    await ctx.play(AnimGroup([Write(r.lb, { runTime: 0.5 }), Write(r.lh, { runTime: 0.5 })]));
  });

  beat('strips', {
    learn: 'Four whole squares fit, leaving strips about 0.45 wide. No size of small square fits $\\sqrt{6}$ exactly, so no count gives the exact area.',
    teach: 'Watch the strips that are left over.',
    ask: 'What is left after the whole squares fill the √6 square?',
    answer: 'Strips about 0.45 of a unit wide. No size of small square fits a side of √6 exactly (no fraction times itself makes 6), so counting cannot reach the exact area.',
  }, async (ctx) => {
    ctx.say();
    const r = S.r6, st = RX.root6Strips();
    await ctx.play(r.grid.fill({ only: (c) => c.frac === 1, by: 'cell', lag: 0.25 }));
    r.strips = [st.right, st.top, st.corner].map((p) => CH9.region(ctx.scene, p, { color: K.muted, width: 0, fill: K.muted, fillOpacity: 0.5, z: 6 }));
    r.w = lab(ctx, '\\approx 0.45', mid(st.right[0], st.right[1]), 'below', { color: K.muted, size: ctx.narrow ? 14 : 16, gap: 30 });
    await ctx.play(LaggedStart(r.strips.map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(Write(r.w, { runTime: 0.5 }));
    await ctx.play(AnimGroup(r.strips.map((s) => s.flash())));
  });

  const POSTULATE = { name: 'Rectangle Area Postulate', text: `Every rectangle's area equals the length of its base multiplied by the length of its altitude: $${A} = ${B}\\,${H}$.` };
  const cardOf = (ctx, content, place) => CH9.card(ctx.scene, content, Object.assign({ place, size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right - 8 } : {}));
  beat('postulate', {
    learn: 'We accept the rule without proof as a second postulate, beside the Area Postulate: the *Rectangle Area Postulate*.',
    teach: 'Read the postulate on the card.',
    ask: 'What does the Rectangle Area Postulate say?',
    answer: 'Every rectangle\'s area equals the length of its base multiplied by the length of its altitude: α = b h.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, POSTULATE, 'top'));
    await ctx.play(cam(ctx, R6_BOX, card.inset(), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  beat('root6', {
    learn: 'Now the $\\sqrt{6}$ square has area $\\sqrt{6} \\cdot \\sqrt{6} = 6$ exactly, since $\\sqrt{6}$ times itself is 6. No count of squares could show that.',
    teach: 'Watch √6 · √6 become 6.',
    ask: 'What is the area of the square with side √6?',
    answer: '√6 · √6 = 6 square units, by the postulate: √6 is the number that times itself makes 6.',
  }, async (ctx) => {
    ctx.say();
    const r = S.r6, eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([S.card.hide(), fadeOf([r.strips.map((s) => s.mobs), r.w, r.grid.mobs], 0.5), cam(ctx, R6_BOX, eq.inset(), 0.8)]));
    await ctx.play(r.reg.fill(null, { opacity: 0.35, runTime: 0.8 }));
    await ctx.play(eq.add(`${A} = ${gold('\\sqrt{6}')} \\cdot ${pink('\\sqrt{6}')}`, { id: 'r6' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('r6', `${A} = ${teal('6')}`, { runTime: 1.3 }));
    await ctx.play(r.reg.flash());
  });

  // ================================================================== the square
  const SQ = RX.SQ;
  const SQ_BOX = padBox(SQ, { l: 1, b: 1, t: 0.6, r: 0.6 });
  const SQ_OPTS = [{ id: 'four-s', text: '4s', tex: true }, { id: 's-sq', text: 's^2', tex: true }, { id: 'two-s', text: '2s', tex: true }];
  const SQ_SAY = {
    's-sq': '$s^2$ is right: base $s$ times altitude $s$ is $s \\cdot s$, written $s^2$ and read "s squared".',
    'four-s': '$4\\,s$ is the perimeter, the distance around. Area is base times altitude: $s \\cdot s = s^2$.',
    'two-s': '$2\\,s$ is $s + s$, the sum of two sides. Area multiplies them: $s \\cdot s = s^2$.',
  };
  beat('square-guess', {
    learn: 'In a square, base and altitude have the same length: its side $s$. A square is a rectangle, so what is its area?',
    teach: 'Tap 4s, s² or 2s in the boxes below.',
    ask: 'What is the area of a square with side s?',
    answer: 's², which is s · s: base s times altitude s.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const q = (S.sq = {});
    q.line = outline(SQ);
    q.lb = lab(ctx, 's', mid(SQ[0], SQ[1]), 'below', { color: K.gold });
    q.lh = lab(ctx, 's', mid(SQ[0], SQ[3]), 'left', { color: K.gold });
    const eq = (S.eqs = eqsOf(ctx));
    const w = (S.opts = options(ctx, SQ_OPTS, { size: ctx.narrow ? 18 : 20 }));
    camNow(ctx, SQ_BOX, ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(Create(q.line, { runTime: 1 }));
    await ctx.play(AnimGroup([Write(q.lb, { runTime: 0.5 }), Write(q.lh, { runTime: 0.5 })]));
    await ctx.play(eq.add(`${A} = ${B}\\,${H}`, { id: 'sq' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's-sq' });
    tell(ctx, SQ_SAY[g] || SQ_SAY['s-sq'], 'Area of a square: s · s.');
    await ctx.play(w.reveal('s-sq'));
    await ctx.play(eq.replace('sq', `${A} = ${SS} \\cdot ${SS}`, { key: [['b', 's'], ['h', 's']], runTime: 1.3 }));
    await ctx.wait(1.5);
  });

  const COROLLARY = { name: 'Square Corollary', text: `Every square's area equals the length of its side multiplied by itself, the square of its side: $${A} = ${SS}^2$.` };
  beat('corollary', {
    learn: 'That\'s the *Square Corollary*, a result that follows at once from the postulate: a square\'s area is its side squared.',
    teach: 'Read the corollary on the card.',
    ask: 'What does the Square Corollary say?',
    answer: 'Every square\'s area equals its side times itself, the square of its side: α = s².',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, COROLLARY, 'bottom'));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, SQ_BOX, ins(S.eqs.inset(), card.inset()), 0.8)]));
    await ctx.play(S.eqs.replace('sq', `${A} = ${SS}^2`, { runTime: 1.3 }));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  const FV = RX.FIVE;
  const FIVE_BOX = padBox(FV, { l: 1, b: 1, t: 1.3 });
  beat('five-squared', {
    learn: 'Try it on a 5‑by‑5 square: 5 rows of 5 unit squares, so its area is $5^2 = 25$ square units.',
    teach: 'Watch the 5-by-5 square fill.',
    ask: 'What is the area of a square with sides 5 units long?',
    answer: '5² = 25 square units.',
  }, async (ctx) => {
    ctx.tint([['5', K.gold, 'tex'], ['25', K.teal, 'tex']]); // like the gold sides and the teal count; the table removes them
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([S.card.hide(), eq.clear(), fadeOf([S.sq.line, S.sq.lb, S.sq.lh], 0.5)]));
    const eq2 = (S.eqs = eqsOf(ctx));
    const f = (S.five = {});
    f.line = outline(FV);
    f.grid = gridOf(ctx, FV[0], 1, 5, 5, { counter: worldCounter(ctx) });
    f.lb = lab(ctx, '5', mid(FV[0], FV[1]), 'below', { color: K.gold });
    f.lh = lab(ctx, '5', mid(FV[0], FV[3]), 'left', { color: K.gold });
    await ctx.play(cam(ctx, FIVE_BOX, eq2.inset(), 0.8));
    await ctx.play(Create(f.line, { runTime: 0.8 }));
    await ctx.play(AnimGroup([f.grid.showLines({ runTime: 0.8 }), Write(f.lb, { runTime: 0.5 }), Write(f.lh, { runTime: 0.5 })]));
    await ctx.play(f.grid.fill({ by: 'row', lag: 0.1 }));
    await ctx.play(eq2.add(`${gold('5')}^2 = ${teal('25')}`, { id: 'five' }).anim);
  });

  // ================================================================== perimeter and area side by side
  beat('table', {
    learn: 'Perimeter adds the sides: $s$ four times, or $b$ twice and $h$ twice. Area multiplies base by altitude. Don\'t mix them up.',
    teach: 'Read the table of ρ and α.',
    ask: 'What are the perimeter and the area of a square and of a rectangle?',
    answer: 'Square with side s: ρ = 4s and α = s². Rectangle: ρ = 2b + 2h and α = b h.',
  }, async (ctx) => {
    ctx.tint([['5', null], ['25', null]]);
    await wipe(ctx);
    ctx.say();
    const i = ctx.insets, ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 16 : 20, rowH = (n ? 46 : 54) * ui;
    const avail = ctx.size.w - i.left - i.right, width = Math.min(avail - 16 * ui, (n ? 340 : 560) * ui);
    const x0 = i.left + (avail - width) / 2, c1 = x0 + width * 0.42, c2 = x0 + width * 0.74;
    const y0 = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom) / 2 - 1.5 * rowH);
    const L = (tex, x, y, o = {}) => new Label(tex, Object.assign({ space: 'hud', at: [x, y], size, color: K.text, z: 30 }, o));
    const head = [
      L(`${RHO}\\ \\text{perimeter}`, (c1 + c2) / 2 - (c2 - c1) * 0.02, y0 + rowH / 2, { size: size - 2 }),
      L(`${A}\\ \\text{area}`, (c2 + x0 + width) / 2, y0 + rowH / 2, { size: size - 2 }),
    ];
    const rows = [
      [L(`\\text{square, side } ${SS}`, x0 + 6 * ui, y0 + 1.5 * rowH, { align: 'left' }), L(`4${SS}`, (c1 + c2) / 2, y0 + 1.5 * rowH), L(`${SS}^2`, (c2 + x0 + width) / 2, y0 + 1.5 * rowH)],
      [L('\\text{rectangle}', x0 + 6 * ui, y0 + 2.5 * rowH, { align: 'left' }), L(`2${B} + 2${H}`, (c1 + c2) / 2, y0 + 2.5 * rowH), L(`${B}\\,${H}`, (c2 + x0 + width) / 2, y0 + 2.5 * rowH)],
    ];
    const lines = [
      Line([x0, y0 + rowH], [x0 + width, y0 + rowH], { space: 'hud', stroke: K.muted, width: 1.5, z: 29 }),
      Line([c1, y0 + 8 * ui], [c1, y0 + 3 * rowH], { space: 'hud', stroke: K.muted, width: 1.5, z: 29 }),
      Line([c2, y0 + 8 * ui], [c2, y0 + 3 * rowH], { space: 'hud', stroke: K.muted, width: 1.5, z: 29 }),
    ];
    S.table = { head, rows, lines };
    await ctx.play(LaggedStart(lines.map((l) => Create(l, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(head.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.4 }));
    for (const r of rows) await ctx.play(LaggedStart(r.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.35 }));
  });

  // ================================================================== a rectangle with perimeter 20 and altitude 4 (need, idea, do)
  const PR = RX.PER;
  const P64 = RX.rect(PR.O[0], PR.O[1], 6, 4);
  const P64_BOX = padBox(P64, { l: 1.2, b: 1.1, t: 1.4, r: 0.8 });
  beat('perim-20', {
    learn: 'This rectangle has perimeter $\\rho = 20$ and altitude 4. Its area needs its base $b$, which isn\'t marked. Can the perimeter tell us $b$?',
    teach: 'Look at ρ = 20 and the altitude 4.',
    ask: 'What do we need for the area, and what do we know?',
    answer: 'We need the base b. We know ρ = 20 and h = 4, and ρ = 2b + 2h ties them together.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, P64_BOX);
    const p = (S.p = {});
    p.reg = CH9.region(ctx.scene, P64, { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0, z: 12 });
    p.alt = Line(P64[0], P64[3], { stroke: K.pink, width: 5, z: 14 });
    p.base = Line(P64[0], P64[1], { stroke: K.gold, width: 5, z: 14 });
    p.lh = lab(ctx, '4', mid(P64[0], P64[3]), 'left', { color: K.pink });
    p.lb = lab(ctx, `${B} = \\,?`, mid(P64[0], P64[1]), 'below');
    p.rho = lab(ctx, `${RHO} = ${col(K.violet, '20')}`, mid(P64[2], P64[3]), 'above', { size: ctx.narrow ? 18 : 20 });
    await ctx.play(Create(p.reg.line, { runTime: 1 }));
    ctx.scene.add(p.reg.fillMob);
    await ctx.play(ShowPassingFlash(p.reg.line, { color: K.violet, strokeWidth: 6, runTime: 1.2 }));
    await ctx.play(Write(p.rho, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Create(p.alt, { runTime: 0.6 }), Write(p.lh, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(p.base, { runTime: 0.6 }), Write(p.lb, { runTime: 0.5 })]));
  });

  beat('perim-sub', {
    learn: 'The table says $\\rho = 2\\,b + 2\\,h$. Put in what we know, 20 for $\\rho$ and 4 for $h$: that gives $20 = 2\\,b + 8$.',
    teach: 'Watch 20 and 4 fly into ρ = 2b + 2h.',
    ask: 'What equation do ρ = 20 and h = 4 give?',
    answer: '20 = 2b + 2 · 4, that is, 20 = 2b + 8.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    await ctx.play(cam(ctx, P64_BOX, eq.inset(), 0.8));
    await ctx.play(eq.add(`${RHO} = 2${B} + 2${H}`, { id: 'p1' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p1', `${col(K.violet, '20')} = 2${B} + 2 \\cdot ${pink('4')}`, { extra: [S.p.rho, S.p.lh], runTime: 1.4 }));
    await ctx.play(eq.add(`${col(K.violet, '20')} = 2${B} + 8`, { id: 'p2' }).anim);
  });

  beat('perim-solve', {
    learn: 'Take 8 from both sides: $12 = 2\\,b$. Half of 12 is 6, so the base is $b = 6$.',
    teach: 'Watch the equation give the base.',
    ask: 'What is the base?',
    answer: 'Subtracting 8 from both sides gives 12 = 2b; dividing by 2 gives b = 6.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.replace('p2', `12 = 2${B}`, { runTime: 1.3 }));
    await ctx.play(eq.add(`${B} = ${gold('6')}`, { id: 'p3' }).anim);
  });

  beat('perim-area', {
    learn: 'Now its area: $\\alpha = b\\,h = 6 \\cdot 4 = 24$ square units.',
    teach: 'Watch 6 and 4 fly into the formula.',
    ask: 'What is the area of the rectangle?',
    answer: 'α = 6 · 4 = 24 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, p = S.p;
    p.l6 = lab(ctx, '6', mid(P64[0], P64[1]), 'below', { color: K.gold });
    await ctx.play(AnimGroup([eq.remove('p1'), eq.remove('p2'), FadeOut(p.lb, { runTime: 0.4 }), Write(p.l6, { runTime: 0.6 })]));
    await ctx.play(eq.add(`${A} = ${B}\\,${H}`, { id: 'p4' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p4', `${A} = ${gold('6')} \\cdot ${pink('4')}`, { extra: [eq.line('p3'), p.lh], key: [['b', null], ['h', null]], runTime: 1.4 }));
    await ctx.play(AnimGroup([eq.add(`${A} = ${teal('24')}`, { id: 'p5' }).anim, p.reg.fill(null, { opacity: 0.35, runTime: 0.8 })]));
  });

  // ================================================================== keep ρ = 20, change the shape (live)
  beat('perimeter-drag', {
    learn: 'Keep the perimeter at 20: along the dashed line $b + h$ is always 10. Drag the white dot along it. Which shape gives the most area?',
    teach: 'Drag the white dot along the dashed line.',
    ask: 'With the perimeter fixed at 20, which rectangle has the most area?',
    answer: 'The 5-by-5 square, with area 25. The ρ bar never moves while the α bar does.',
  }, async (ctx) => {
    ctx.say();
    const p = S.p;
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf([p.reg.mobs, p.alt, p.base, p.lh, p.l6, p.rho], 0.5)]));
    const d = (S.pd = { P: PR.P0.slice() });
    const O = PR.O, P = () => d.P, size = () => RX.perSize(d.P);
    d.track = Line(RX.perCorner(PR.bMin), RX.perCorner(PR.bMax), { stroke: K.muted, width: 1.5, dash: '6 5', z: 8 });
    d.rect = CH9.region(ctx.scene, () => [O, [P()[0], O[1]], P(), [O[0], P()[1]]], { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0.3, z: 10 });
    d.base = Line(O, [P()[0], O[1]], { stroke: K.gold, width: 5, z: 14 });
    d.alt = Line(O, [O[0], P()[1]], { stroke: K.pink, width: 5, z: 14 });
    d.base.addUpdater(() => { d.base.pts = [O, [P()[0], O[1]]]; });
    d.alt.addUpdater(() => { d.alt.pts = [O, [O[0], P()[1]]]; });
    // live side lengths
    d.lb = new Label(CH9.num(6), { at: () => [(O[0] + P()[0]) / 2, O[1]], valign: 'top', dy: 8 * ctx.uiScale, size: labSize(ctx), color: K.gold, z: 26 });
    d.lh = new Label(CH9.num(4), { at: () => [O[0], (O[1] + P()[1]) / 2], align: 'right', dx: -10 * ctx.uiScale, size: labSize(ctx), color: K.pink, z: 26 });
    d.lb.addUpdater(() => { const s = CH9.num(size().b); if (s !== d.lb.content) d.lb.setContent(s); });
    d.lh.addUpdater(() => { const s = CH9.num(size().h); if (s !== d.lh.content) d.lh.setContent(s); });
    const ro = (S.pro = CH9.readout(ctx.scene, [
      { id: 'r', tex: '\\rho', color: K.violet, dp: 2, value: () => RX.perimeter(size().b, size().h), bar: { max: 20 }, max: 20 },
      { id: 'a', tex: '\\alpha', color: K.teal, dp: 2, value: () => RX.area(size().b, size().h), bar: { max: 25 }, max: 25 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    let best = 24, rel = 0;
    S.counter = T('largest so far: 24', counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(cam(ctx, PR.box, ins(ro.inset(), counterIns(ctx)), 0.8));
    ctx.scene.add(d.rect.fillMob, d.rect.line, d.base, d.alt);
    await ctx.play(AnimGroup([Create(d.track, { runTime: 0.8 }), FadeIn([d.lb, d.lh], { runTime: 0.5 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const h = (S.handle = CH9.handle(ctx.scene, PR.P0, {
      id: 'corner', label: 'The white dot at the corner: drag it along the dashed line', bounds: [RX.perCorner(PR.bMin)[0], RX.perCorner(PR.bMax)[1], RX.perCorner(PR.bMax)[0], RX.perCorner(PR.bMin)[1]],
      snap: RX.perSnap, keyStep: 0.5,
      onRelease: (v) => {
        const z = RX.perSize(v);
        rel++; best = Math.max(best, z.b * z.h);
        ctx.store.P = v.slice(); ctx.store.best = best; ctx.store.rel = rel;
        S.counter.setContent(`largest so far: ${CH9.num(best, { dp: 2 })}`);
        // the starting 6 by 4 (24) is already a comparison, so the first release on the 5-by-5 square opens Continue
        if (z.b * z.h >= 25 - 1e-9) { try { tell(ctx, 'Found it: $b = h = 5$, a square, gives 25, the most. And all the while $\\rho$ stayed 20.', 'The most area: the 5‑by‑5 square.'); } catch (e) { /* the beat has moved on */ } }
        ctx.poke();
      },
    }));
    h.on((v) => { d.P = v.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.P) h.setDraft(ctx.store.P);
      S.counter.setContent(`largest so far: ${CH9.num(ctx.store.best || 24, { dp: 2 })}`);
      h.lock();
      return;
    }
    await ctx.explore({ done: () => best >= 25 - 1e-9, progress: () => rel });
    h.lock();
    await moveOn(ctx);
  });

  beat('perim-why', {
    learn: 'All three have perimeter 20, yet 6 by 4 gives 24, 8 by 2 only 16, and the 5-by-5 square 25. Equal perimeters don\'t mean equal areas.',
    teach: 'Compare the three rectangles on screen.',
    ask: 'Do rectangles with equal perimeters have equal areas?',
    answer: 'No. With perimeter 20, the 6-by-4 has area 24, the 8-by-2 has 16, and the 5-by-5 square has the most, 25.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const gs = RX.ghostLayout(ctx.narrow);
    const box = RX.join(...gs.map((g) => padBox(g.pts, { l: 0.4, r: 0.4, t: 0.4, b: ctx.narrow ? 1.9 : 1.7 })));
    camNow(ctx, box);
    const sz = ctx.narrow ? 15 : 17;
    S.ghosts = gs.map((g) => ({
      reg: CH9.region(ctx.scene, g.pts, { color: K.text, width: 2, fill: K.teal, fillOpacity: 0.3, z: 10 }),
      lab: lab(ctx, `${gold(CH9.num(g.b))} \\cdot ${pink(CH9.num(g.h))} = ${teal(CH9.num(g.b * g.h))}`, mid(g.pts[0], g.pts[1]), 'below', { size: sz }),
      g,
    }));
    await ctx.play(LaggedStart(S.ghosts.map((x) => AnimGroup([x.reg.show({ runTime: 0.8 }), Write(x.lab, { runTime: 0.6 })])), { lagRatio: 0.5 }));
    const top = gs[2].pts, k = 0.3, kb = ctx.narrow ? 1.45 : 1.3; // the frame takes in the 5 · 5 = 25 label below the square
    S.best = Poly([[top[0][0] - k, top[0][1] - kb], [top[1][0] + k, top[1][1] - kb], [top[2][0] + k, top[2][1] + k], [top[3][0] - k, top[3][1] + k]], { closed: true, stroke: K.truth, width: 2.5, z: 13 });
    await ctx.play(Create(S.best, { runTime: 0.8 }));
    await ctx.play(S.ghosts[2].reg.flash());
  });

  // ================================================================== the boxing ring
  const RG = RX.RING;
  const RING_BOX = padBox(RG.pts, { l: 0.6, b: 1.1, t: 0.6, r: 0.6 });
  const RING_OPTS = [{ id: 'n20', text: '20 ft' }, { id: 'n100', text: '100 ft' }, { id: 'n200', text: '200 ft' }];
  const RING_SAY = {
    n20: '20 feet is right: $s^2 = 400$ and 20 · 20 = 400, so $s = \\sqrt{400} = 20$.',
    n100: '100 is 400 ÷ 4, which treats 400 as a perimeter. Here 400 is the area, $s^2$, and 20 · 20 = 400, so the side is 20 feet.',
    n200: '200 is 400 ÷ 2. The area is $s \\cdot s$, so we need a number that times itself makes 400: 20 feet.',
  };
  beat('ring-guess', {
    learn: 'A boxing ring is a square of 400 square feet (sq ft: squares 1 foot on a side). How long is each side?',
    teach: 'Tap 20, 100 or 200 in the boxes below.',
    ask: 'How long is each side of a square of 400 square feet?',
    answer: '20 feet: s² = 400 and 20 · 20 = 400.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const r = (S.ring = {});
    const P = RG.pts, ps = 0.16;
    r.floor = CH9.region(ctx.scene, P, { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0.25, z: 10 });
    r.rope = outline(RX.rect(P[0][0] + 0.2, P[0][1] + 0.2, 3.6, 3.6), { stroke: K.muted, width: 1.5, z: 11 });
    r.posts = RG.posts.map((c) => Poly(RX.rect(c[0] - ps, c[1] - ps, 2 * ps, 2 * ps), { closed: true, stroke: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.8, z: 13 }));
    r.area = new Label(`${A} = 400\\,\\text{sq ft}`, { at: [0, 0], size: ctx.narrow ? 16 : 19, color: K.text, z: 26 });
    r.side = lab(ctx, `${SS} = \\,?`, mid(P[0], P[1]), 'below');
    const eq = (S.eqs = eqsOf(ctx));
    const w = (S.opts = options(ctx, RING_OPTS));
    camNow(ctx, RING_BOX, ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(r.floor.show({ runTime: 1 }));
    await ctx.play(AnimGroup([Create(r.rope, { runTime: 0.8 }), LaggedStart(r.posts.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.3 })]));
    await ctx.play(AnimGroup([Write(r.area, { runTime: 0.6 }), Write(r.side, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n20' });
    tell(ctx, RING_SAY[g] || RING_SAY.n20, 'Each side: 20 feet.');
    await ctx.play(w.reveal('n20'));
    await ctx.play(eq.add(`${SS}^2 = 400`, { id: 'ring' }).anim);
    await ctx.play(eq.replace('ring', `${SS} = 20`, { runTime: 1.2 }));
    // the side's "?" gives way to its length, gold like s
    r.s20 = lab(ctx, '20\\,\\text{ft}', mid(P[0], P[1]), 'below', { color: K.gold });
    await ctx.play(AnimGroup([FadeOut(r.side, { runTime: 0.4 }), Write(r.s20, { runTime: 0.6 })]));
    await ctx.wait(1.5);
  });

  // ================================================================== the court again (hook resolved)
  beat('resolve', {
    learn: 'Back to the court: $\\alpha = 28 \\cdot 15 = 420$ square yards. 86 is its perimeter, and 43 just adds two sides.',
    teach: 'Watch 28 and 15 fly into α = b h.',
    ask: 'How many square yards does the court cover?',
    answer: '420: base 28 times altitude 15. 86 is the perimeter (28 + 15 + 28 + 15) and 43 adds just two sides.',
  }, async (ctx) => {
    ctx.tint([['28', K.gold, 'tex'], ['15', K.pink, 'tex']]);
    await wipe(ctx);
    ctx.say();
    const c = buildCourt(ctx);
    c.lab28.color = K.gold; c.lab15.color = K.pink;
    const w = (S.opts = options(ctx, COURT_OPTS));
    w.setDraft(S.courtGuess || 'n420');
    w.lock();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, courtBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([Create(c.outline, { runTime: 1 }), ...c.inner.map((m) => Create(m, { runTime: 1 }))]));
    ctx.scene.add(...c.fill.mobs.filter((m) => m !== c.fill.label));
    await ctx.play(AnimGroup([Write(c.lab28, { runTime: 0.6 }), Write(c.lab15, { runTime: 0.6 })]));
    await ctx.play(w.show());
    await ctx.play(eq.add(`${A} = ${B}\\,${H}`, { id: 'c1' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('c1', `${A} = ${gold('28')} \\cdot ${pink('15')}`, { extra: [c.lab28, c.lab15], runTime: 1.4 }));
    await ctx.play(AnimGroup([eq.add(`${A} = ${teal('420')}\\,\\text{sq yd}`, { id: 'c2' }).anim, c.fill.fill(null, { opacity: 0.3, runTime: 1 })]));
    await ctx.play(w.reveal('n420'));
  });

  // ================================================================== your turn: the court in square feet
  const FT_OPTS = [{ id: 'n140', text: '140 sq ft' }, { id: 'n1260', text: '1,260 sq ft' }, { id: 'n3780', text: '3,780 sq ft' }];
  const FT_SAY = {
    n3780: '3,780 is right: in feet the court is 84 by 45, and 84 · 45 = 3,780. Each square yard holds 9 square feet.',
    n1260: '1,260 = 420 · 3 multiplies by 3 only once. The next picture shows why a square yard holds 9 square feet, not 3.',
    n140: 'Feet are shorter than yards, so it takes more square feet, not fewer: 420 · 9 = 3,780.',
  };
  beat('your-turn', {
    learn: 'Your turn. A yard is 3 feet. How many square feet does the same court cover?',
    teach: 'Tap 140, 1,260 or 3,780 below.',
    ask: 'How many square feet does the court cover?',
    answer: '3,780 square feet: each of the 420 square yards holds 9 square feet.',
  }, async (ctx) => {
    ctx.tint([['28', null], ['15', null]]);
    ctx.say();
    const c = S.court;
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.clear(), c.fill.fill(null, { opacity: 0, runTime: 0.6 })]));
    const eq = (S.eqs = eqsOf(ctx));
    const w = (S.opts = options(ctx, FT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, courtBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(eq.add(`${A} = ${teal('420')}\\,\\text{sq yd}`, { id: 'y1' }).anim);
    await ctx.play(eq.add(`${A} = \\,?\\,\\text{sq ft}`, { id: 'y2' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n3780' });
    tell(ctx, FT_SAY[g] || FT_SAY.n3780, 'The court: 3,780 square feet.');
    await ctx.play(w.reveal('n3780'));
    await ctx.wait(2);
  });

  beat('your-turn-why', {
    learn: 'Multiplying by 3 is the tempting mistake. A square yard is 3 feet by 3 feet, so it holds ${3 \\cdot 3 = 9}$ square feet, not 3.',
    teach: 'Watch one square yard split up.',
    ask: 'How many square feet are in one square yard, and why?',
    answer: '9: a square yard is 3 feet by 3 feet, and 3 · 3 = 9.',
  }, async (ctx) => {
    ctx.say();
    const Y = RX.YARD;
    // close in on the corner yard; the court's outline dims to gray and its inner lines fade, so only the yard stands out
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.clear(), fadeOf([S.court.lab28, S.court.lab15, S.court.inner], 0.4),
      E.Transform(S.court.outline, { stroke: K.muted }, { runTime: 0.8 }), cam(ctx, RX.YARD_BOX, null, 1.6)]));
    const y = (S.ysplit = {});
    y.cell = outline(Y, { width: 2.5, z: 16 });
    y.grid = gridOf(ctx, Y[0], 1 / 3, 3, 3, { order: 'cell', z: 14, counter: worldCounter(ctx) });
    const sz = ctx.narrow ? 15 : 17;
    y.ft = [lab(ctx, '3\\,\\text{ft}', mid(Y[0], Y[1]), 'below', { size: sz }), lab(ctx, '3\\,\\text{ft}', mid(Y[0], Y[3]), 'left', { size: sz })];
    await ctx.play(Create(y.cell, { runTime: 0.8 }));
    await ctx.play(AnimGroup([y.grid.showLines({ runTime: 0.8 }), ...y.ft.map((l) => Write(l, { runTime: 0.5 }))]));
    await ctx.play(y.grid.fill({ by: 'cell', lag: 0.25 }));
  });

  beat('feet-check', {
    learn: 'So the court covers ${420 \\cdot 9 = 3{,}780}$ square feet. In feet it is $84$ by $45$ (28 · 3 by 15 · 3), and ${84 \\cdot 45 = 3{,}780}$ too.',
    teach: 'Watch 84 and 45 fly into the formula.',
    ask: 'How can we check 3,780 square feet a second way?',
    answer: 'In feet the court is 84 by 45 (28 · 3 and 15 · 3), and 84 · 45 = 3,780.',
  }, async (ctx) => {
    ctx.tint([['84', K.gold, 'tex'], ['45', K.pink, 'tex']]);
    ctx.say();
    const c = S.court, C = RX.COURT;
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    await ctx.play(AnimGroup([fadeOf([...S.ysplit.ft, S.ysplit.grid.counter].filter((m) => m && m.scene), 0.4), cam(ctx, courtBox(ctx), eq.inset(), 1.4),
      E.Transform(c.outline, { stroke: K.text }, { runTime: 0.8 }), FadeIn(c.inner, { runTime: 0.8 })]));
    await ctx.play(eq.add(`420 \\cdot 9 = ${teal('3{,}780')}`, { id: 'k1' }).anim);
    await ctx.play(eq.add(`${A} = ${gold('28')} \\cdot ${pink('15')}`, { id: 'k2' }).anim);
    c.lab84 = lab(ctx, '84\\,\\text{ft}', [0, C.y0], 'below', { color: K.gold });
    c.lab45 = lab(ctx, '45\\,\\text{ft}', [C.x0, 0], 'left', { color: K.pink });
    await ctx.play(AnimGroup([Write(c.lab84, { runTime: 0.6 }), Write(c.lab45, { runTime: 0.6 })]));
    await ctx.play(eq.replace('k2', `${A} = ${gold('84')} \\cdot ${pink('45')}`, { extra: [c.lab84, c.lab45], runTime: 1.4 }));
    await ctx.play(AnimGroup([eq.add(`${A} = ${teal('3{,}780')}\\,\\text{sq ft}`, { id: 'k3' }).anim, c.fill.fill(null, { opacity: 0.3, runTime: 1 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Rectangle Area Postulate: a rectangle\'s area is its base times its altitude, α = b h.',
    'Square Corollary: a square\'s area is the square of its side, α = s².',
    'Area multiplies lengths, so its units are squared too: 1 square yard = 3 · 3 = 9 square feet.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a rectangle\'s area is $b\\,h$ and a square\'s is $s^2$. Area multiplies lengths, so its units are squared too.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The Rectangle Area Postulate (α = b h), the Square Corollary (α = s²), and that area units are squared: 1 square yard is 9 square feet.',
  }, async (ctx) => {
    ctx.tint([['84', null], ['45', null]]);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = 14 * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  const SL = RX.SAIL;
  beat('teaser', {
    learn: 'Next: cut a rectangle along its diagonal. A racing yacht\'s mainsail is shaped like one of the two halves.',
    teach: 'Next: Triangles',
    ask: 'How might the area of half a rectangle be found?',
    answer: 'The next lesson shows a right triangle is half a rectangle, so its area is half of base times altitude.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, [-5, -5.4, 5.4, 4.4]);
    const t = (S.sail = {});
    t.rect = outline(SL.rect, { width: 2.5 });
    t.diag = Line(SL.rect[1], SL.rect[3], { stroke: K.muted, width: 2, dash: '6 5', z: 13 });
    t.low = CH9.region(ctx.scene, SL.low, { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0.3, z: 10 });
    t.high = CH9.region(ctx.scene, SL.high, { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0.15, z: 10 });
    t.mast = Line(SL.mast[0], SL.mast[1], { stroke: K.text, width: 3, z: 14 });
    t.hull = outline(SL.hull, { width: 2.5 });
    await ctx.play(Create(t.rect, { runTime: 1 }));
    await ctx.play(Create(t.diag, { runTime: 0.8 }));
    ctx.scene.add(...t.low.mobs.filter((m) => m !== t.low.label), ...t.high.mobs.filter((m) => m !== t.high.label));
    ctx.scene.remove(t.rect);
    await ctx.play(AnimGroup([t.high.isometry({ shift: [3, 0.6] }, { runTime: 1.2 }), FadeOut(t.diag, { runTime: 0.6 })]));
    await ctx.play(t.high.hide());
    await ctx.play(LaggedStart([Create(t.mast, { runTime: 0.8 }), Create(t.hull, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(t.low.flash());
  });

  root.LESSON = { title: 'Squares and Rectangles', beats, tint: TINT };
})(window);
