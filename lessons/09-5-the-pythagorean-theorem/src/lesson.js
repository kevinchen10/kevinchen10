// "The Pythagorean Theorem": the opening quote, then the beats, written for someone meeting the theorem for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (mars) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold leg a and its square a² (and x, the leg asked for in the your turn), lavender leg b and b²,
// violet the hypotenuse c and c² (and c′, shown equal to it), teal one copy of the triangle, T; white outlines, Mars, the
// Earth and letters; gray grid lines, tree lanes and construction. The learner's guess yellow, the truth blue; green and red
// only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Arc, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, tween } = E;
  const PT = root.PT;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', gold: '#F0AC5F', lav: '#C08CE8', violet: '#8C93F5' };
  // Colors in the words (inside $...$ only): a and a² gold, b and b² lavender, c, c² and c′ violet, T teal, x and x² gold.
  const TINT = [['a', K.gold, 'tex'], ['a^2', K.gold, 'tex'], ['b', K.lav, 'tex'], ['b^2', K.lav, 'tex'], ['c', K.violet, 'tex'], ['c^2', K.violet, 'tex'],
    ["c'", K.violet, 'tex'], ["c'^2", K.violet, 'tex'], ['T', K.teal, 'tex'], ['4T', K.teal, 'tex'], ['x', K.gold, 'tex'], ['x^2', K.gold, 'tex']];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const pt = (p) => (typeof p === 'function' ? p() : p);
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
  const seg = (p, q, color, o = {}) => { const m = Line(pt(p), pt(q), Object.assign({ stroke: color, width: 4, z: 14 }, o)); if (typeof p === 'function' || typeof q === 'function') m.addUpdater(() => { m.pts = [pt(p), pt(q)]; }); return m; };
  const livePoly = (fn, o = {}) => { const m = Poly(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'round' }, o)); m.addUpdater(() => { m.pts = fn(); }); return m; };
  const labSize = (ctx) => (ctx.narrow ? 16 : 18);
  // a label beside a world point (or a function giving one): below, above, left or right of it, or at a heading in degrees
  const lab = (ctx, tex, at, where, o = {}) => {
    const g = (o.gap ?? 10) * ctx.uiScale;
    const op = { at, size: o.size || labSize(ctx), color: o.color || K.text, z: o.z || 26 };
    if (where === 'below') Object.assign(op, { valign: 'top', dy: g });
    else if (where === 'above') Object.assign(op, { valign: 'bottom', dy: -g });
    else if (where === 'left') Object.assign(op, { align: 'right', dx: -g });
    else if (where === 'right') Object.assign(op, { align: 'left', dx: g });
    else if (typeof where === 'number') { const a = where * Math.PI / 180, k = g * 1.6; Object.assign(op, { dx: Math.cos(a) * k, dy: -Math.sin(a) * k }); }
    return new Label(tex, op);
  };
  // a label beside side pq of a triangle with third corner r: inside the triangle (default) or outside it, `gap` px from the side,
  // at the fraction `t` of the way from p to q (default the midpoint)
  const sideLab = (ctx, tex, p, q, r, o = {}) => new Label(tex, {
    at: () => {
      const P = pt(p), Q = pt(q), R = pt(r), t = o.t ?? 0.5, d = PT.sub(Q, P), m = [P[0] + d[0] * t, P[1] + d[1] * t], L = Math.hypot(...d);
      let n = [-d[1] / L, d[0] / L];
      if ((R[0] - m[0]) * n[0] + (R[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];
      if (o.out) n = [-n[0], -n[1]];
      const g = (o.gap ?? 15) * ctx.uiScale / ctx.scene.cam.s;
      return [m[0] + n[0] * g, m[1] + n[1] * g];
    },
    size: o.size || labSize(ctx) + 1, color: o.color || K.text, z: 26,
  });
  const center = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rightMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 11 : 14, color: K.text, width: 2, right: true, fill: 0, label: '', z: 15 }, o));
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), violet = (s) => col(K.violet, s);
  const A2 = gold('a^2'), B2 = lav('b^2'), C2 = violet('c^2'), TT = teal('T'), T4 = teal('4T');
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 3 : undefined }, o));
  const cardOf = (ctx, content, place) => CH9.card(ctx.scene, content, Object.assign({ place, size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right - 8 } : {}));
  // where the explore counter sits: just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a copy of line `fromId` slides down into a new line `id` and turns into `tex` (TransformMatchingTex)
  function morphDown(ctx, eq, fromId, id, tex, o = {}) {
    const src = eq.line(fromId), at = typeof src.at === 'function' ? src.at() : src.at;
    const copy = new Label(src.content, { space: 'hud', at: at.slice(), align: src.align, valign: src.valign, size: src.size, color: src.color, z: 30 });
    ctx.scene.add(copy);
    const { label } = eq.add(tex, { id });
    return E.TransformMatchingTex(copy, label, Object.assign({ runTime: 1.3 }, o));
  }
  const region = (ctx, pts, o = {}) => CH9.region(ctx.scene, pts, Object.assign({ color: K.text, width: 2, fill: K.text, fillOpacity: 0, z: 6 }, o));
  // a fill-only region (no outline on stage)
  const fillOnly = (ctx, pts, color, opacity, z = 5) => CH9.region(ctx.scene, pts, { color, width: 0, fill: color, fillOpacity: opacity, z });
  // move a world point held in an object field (a tween of its two numbers)
  const slidePts = (obj, key, to, runTime = 1.2) => {
    let from = null;
    return new E.Anim({ runTime }, {
      begin: () => { from = obj[key].map((p) => p.slice()); },
      update: (a) => { obj[key] = from.map((p, i) => [p[0] + (to[i][0] - p[0]) * a, p[1] + (to[i][1] - p[1]) * a]); },
      finish: () => { obj[key] = to.map((p) => p.slice()); },
    });
  };
  // the takeaway list: numbered lines, measured and stacked in the middle of the stage
  function listLines(ctx, lines) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 14) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== Mars and the Earth (hook)
  function buildMars(ctx) {
    const c = PT.planets(ctx.narrow).mars, R = PT.PLANET_R, at = (p) => PT.add(c, p);
    const m = (S.mars = {});
    m.disc = new Arc(c, R, 90, 450, { stroke: K.text, width: 2.5, z: 10 });
    m.patches = PT.MARS.patches.map((P) => Poly(P.map(at), { closed: true, stroke: 'none', width: 0, fill: K.muted, fillOpacity: 0.4, z: 8 }));
    m.cap = Poly(PT.MARS.cap.map(at), { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.55, z: 9 });
    m.canals = PT.MARS.canals.map((P) => Poly(P.map(at), { closed: false, stroke: K.text, width: 1.3, z: 11 }));
    m.name = Text('Mars', { at: [c[0], c[1] - R], valign: 'top', dy: 8 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 20 });
    return m;
  }
  function buildEarth(ctx) {
    const c = PT.planets(ctx.narrow).earth, R = PT.PLANET_R, at = (p) => PT.add(c, p);
    const e = (S.earth = {});
    e.disc = new Arc(c, R, 90, 450, { stroke: K.text, width: 2.5, z: 10 });
    e.land = ['africa', 'europe', 'asia'].map((k) => Poly(PT.EARTH[k].map(at), { closed: true, stroke: K.text, width: 1.5, fill: K.text, fillOpacity: 0.08, z: 9 }));
    e.trees = Poly(PT.EARTH.trees.map(at), { closed: true, stroke: K.muted, width: 3.5, dash: '2 5', z: 12 });
    e.fire = Poly(PT.EARTH.sahara.map(at), { closed: true, stroke: K.text, width: 2.5, z: 12 });
    e.name = Text('Earth', { at: [c[0], c[1] - R], valign: 'top', dy: 8 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 20 });
    return e;
  }
  // a flicker: the canals' fires blink a few times and stay lit
  const flicker = (m, runTime = 2) => new E.Anim({ runTime, rateFunc: E.rate.linear }, {
    begin: () => { m.style.opacity = 0; },
    update: (a) => { m.style.opacity = a >= 1 ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(a * 19)) * Math.min(1, a * 1.6); },
    finish: () => { m.style.opacity = 1; },
  });

  beat('mars', {
    learn: 'In the early 1900s, some scientists wondered whether Mars had thinking inhabitants. One was the American astronomer Percival Lowell.',
    teach: 'Watch Mars appear.',
    ask: 'Who, in the early 1900s, wondered whether Mars had thinking inhabitants?',
    answer: 'Some scientists of the time, among them the American astronomer Percival Lowell.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const m = buildMars(ctx);
    camNow(ctx, PT.marsBox(ctx.narrow));
    await ctx.play(Create(m.disc, { runTime: 1.6 }));
    await ctx.play(AnimGroup([LaggedStart(m.patches.map((p) => FadeIn(p, { runTime: 0.6 })), { lagRatio: 0.3 }), FadeIn(m.cap, { runTime: 0.6 }), FadeIn(m.name, { runTime: 0.6 })]));
  });

  beat('canals', {
    learn: 'Through his telescope, Lowell believed he saw canals on Mars, dug perhaps by Martians to bring water from the melting polar ice.',
    teach: 'Watch the canals draw across Mars.',
    ask: 'What did Lowell believe he saw on Mars, and what did he think it was for?',
    answer: 'Canals, perhaps dug by Martians to carry water from the melting polar ice to their dry land.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.mars.canals.map((l) => Create(l, { runTime: 1.2 })), { lagRatio: 0.35 }));
  });

  beat('signal', {
    learn: 'To signal the Martians, one plan was lanes of trees in Siberia forming a giant right triangle; another, Sahara canals of burning kerosene.',
    teach: 'Watch the giant triangle appear.',
    ask: 'How did people propose to signal the Martians?',
    answer: 'With giant figures they could see: lanes of trees in Siberia forming a huge right triangle, or canals in the Sahara filled with water and kerosene and set alight at night.',
  }, async (ctx) => {
    ctx.say();
    const e = buildEarth(ctx);
    await ctx.play(cam(ctx, PT.bothBox(ctx.narrow), null, 1.2));
    await ctx.play(Create(e.disc, { runTime: 1.2 }));
    await ctx.play(AnimGroup([LaggedStart(e.land.map((l) => Create(l, { runTime: 1 })), { lagRatio: 0.3 }), FadeIn(e.name, { runTime: 0.6 })]));
    await ctx.play(Create(e.trees, { runTime: 1.2 }));
    ctx.scene.add(e.fire);
    await ctx.play(flicker(e.fire, 2));
  });

  // ================================================================== the hook figure: a right triangle with a square on each side
  const HK = PT.HOOK;
  // the square on side pq standing outward (away from r), grown to the fraction g of its full size
  const grown = (p, q, r, g) => { const s = PT.squareOn(p, q, r); return [s[0], s[1], PT.add(s[1], [(s[2][0] - s[1][0]) * g, (s[2][1] - s[1][1]) * g]), PT.add(s[0], [(s[3][0] - s[0][0]) * g, (s[3][1] - s[0][1]) * g])]; };
  function buildHook(ctx, o = {}) {
    const h = (S.hk = { a: o.a ?? HK.a, b: o.b ?? HK.b, g: { a: o.grown ? 1 : 0, b: o.grown ? 1 : 0, c: o.grown ? 1 : 0 } });
    const P = () => PT.hookPts(h.a, h.b);
    h.P = P;
    const C = () => P().C, B = () => P().B, A = () => P().A;
    h.sqPts = { a: () => grown(C(), B(), A(), h.g.a), b: () => grown(A(), C(), B(), h.g.b), c: () => grown(A(), B(), C(), h.g.c) };
    h.sq = {
      a: region(ctx, h.sqPts.a, { fill: K.gold }),
      b: region(ctx, h.sqPts.b, { fill: K.lav }),
      c: region(ctx, h.sqPts.c, { fill: K.violet }),
    };
    h.tri = livePoly(() => [C(), B(), A()], { width: 2.5, z: 12 });
    h.right = rightMark(ctx, C, B, A);
    h.side = { a: seg(C, B, K.gold), b: seg(C, A, K.lav), c: seg(A, B, K.violet) };
    // on a phone the triangle is small, so the leg labels sit just outside it, on the edge of their squares
    const legOut = { out: ctx.narrow, gap: ctx.narrow ? 10 : 15 };
    h.lab = { a: sideLab(ctx, gold('a'), C, B, A, { t: 0.45, ...legOut }), b: sideLab(ctx, lav('b'), C, A, B, { t: 0.32, ...legOut }), c: sideLab(ctx, violet('c'), A, B, C, { t: ctx.narrow ? 0.5 : 0.64, gap: ctx.narrow ? 11 : 15 }) };
    const sqC = (k) => () => center(h.sqPts[k]());
    h.area = { a: lab(ctx, A2, sqC('a'), null, { size: labSize(ctx) + 2 }), b: lab(ctx, B2, sqC('b'), null, { size: labSize(ctx) + 2 }), c: lab(ctx, C2, sqC('c'), null, { size: labSize(ctx) + 2 }) };
    return h;
  }
  const sqMobs = (r) => [r.fillMob, r.line];

  beat('figure', {
    learn: 'One figure seemed best of all: a right triangle with a square built outward on each of its three sides.',
    teach: 'Watch a square grow on each side.',
    ask: 'What figure was thought best for the signal?',
    answer: 'A right triangle with a square built outward on each of its three sides.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mars, e = S.earth;
    await ctx.play(fadeOf([m.disc, m.patches, m.cap, m.canals, m.name, e.disc, e.land, e.trees, e.fire, e.name], 0.7));
    const h = buildHook(ctx);
    camNow(ctx, HK.box);
    await ctx.play(Create(h.tri, { runTime: 1 }));
    await ctx.play(h.right.show());
    ctx.scene.add(...sqMobs(h.sq.a), ...sqMobs(h.sq.b), ...sqMobs(h.sq.c));
    for (const k of ['a', 'b', 'c']) await ctx.play(tween(h.g, { [k]: 1 }, { runTime: 0.8 }));
  });

  beat('names', {
    learn: 'Call the legs $a$ and $b$, and the hypotenuse $c$: the side across from the right angle. Each square takes the color of its side.',
    teach: 'Watch a, b and c label the sides.',
    ask: 'Which sides are a, b and c?',
    answer: 'a and b are the legs, the two sides that form the right angle; c is the hypotenuse, the side across from the right angle.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    for (const [k, color] of [['a', K.gold], ['b', K.lav], ['c', K.violet]]) {
      await ctx.play(AnimGroup([Create(h.side[k], { runTime: 0.6 }), Write(h.lab[k], { runTime: 0.5 })]));
      await ctx.play(h.sq[k].fill(color, { opacity: 0.25, runTime: 0.5 }));
    }
  });

  beat('square-areas', {
    learn: 'By the Square Corollary, a square\'s area is its side squared, the side times itself. So the square on $a$ has area $a^2$.',
    teach: 'Watch each square get its area.',
    ask: 'What is the area of the square on side a?',
    answer: 'a², the side times itself (the Square Corollary). Likewise the squares on b and c have areas b² and c².',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    for (const k of ['a', 'b', 'c']) await ctx.play(AnimGroup([h.sq[k].flash({ runTime: 0.7 }), Write(h.area[k], { runTime: 0.6 })]));
  });

  const COMPARE_OPTS = [{ id: 'bigger', text: 'The big square is bigger' }, { id: 'smaller', text: 'The big square is smaller' }, { id: 'equal', text: 'They\'re equal' }];
  beat('compare-guess', {
    learn: 'Compare the big square on $c$ with the two small squares together. Guess now; we\'ll check at the end.',
    teach: 'Tap bigger, smaller or equal below.',
    ask: 'How does the square on the hypotenuse compare with the two squares on the legs together?',
    answer: 'Held until the end of the lesson. (They\'re equal: c² = a² + b², the Pythagorean Theorem.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, COMPARE_OPTS));
    await ctx.play(cam(ctx, HK.box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    S.compare = await ctx.ask(w, { default: 'equal' });
    tell(ctx, 'Your guess is kept. To check it, start with one triangle whose squares we can count.', 'Your guess is kept for the end.');
    await ctx.wait(1.5);
  });

  // ---------------------------------------------------------------- the simplest case: legs 3 and 4, counted
  beat('simplest', {
    learn: 'Start simple: legs 3 and 4. Flip it across the leg of 4: base 6, altitude 4, the 5, 5, 6 triangle we measured. So $c$ is 5.',
    teach: 'Count the grid units along each leg.',
    ask: 'How long is the hypotenuse when the legs are 3 and 4?',
    answer: '5. Flipped across the leg of 4, the triangle and its mirror image make a triangle with base 3 + 3 = 6 and altitude 4: the 5, 5, 6 triangle measured in the triangle-area lesson. Its slanted sides are 5, and one of them is c.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk, P = h.P();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, HK.box, null, 0.8), FadeOut([h.area.a, h.area.b, h.area.c], { runTime: 0.5 })]));
    S.gA = CH9.grid(ctx.scene, [P.C[0], P.C[1] - 3], [1, 0], [0, 1], 3, 3, { color: K.muted, width: 1, fill: K.gold, fillOpacity: 0.35, z: 4,
      counter: { place: 'world', at: center(h.sqPts.a()), size: ctx.narrow ? 20 : 24, tex: (n) => gold(CH9.num(n, { dp: 0, tex: true })) } });
    S.gB = CH9.grid(ctx.scene, [P.C[0] - 4, P.C[1]], [1, 0], [0, 1], 4, 4, { color: K.muted, width: 1, fill: K.lav, fillOpacity: 0.35, z: 4,
      counter: { place: 'world', at: center(h.sqPts.b()), size: ctx.narrow ? 20 : 24, tex: (n) => lav(CH9.num(n, { dp: 0, tex: true })) } });
    await ctx.play(AnimGroup([S.gA.showLines({ runTime: 1 }), S.gB.showLines({ runTime: 1 })]));
    const sz = labSize(ctx) + 1;
    // on a phone the legs' numbers go on the squares' far sides (each as long as its leg), clear of the counts inside them
    h.num = ctx.narrow
      ? { a: lab(ctx, gold('3'), [P.C[0] + HK.a / 2, P.C[1] - HK.a], 'below', { gap: 6, size: sz }), b: lab(ctx, lav('4'), [P.C[0] - HK.b, P.C[1] + HK.b / 2], 'left', { gap: 8, size: sz }) }
      : { a: sideLab(ctx, gold('3'), P.C, P.B, P.A, { size: sz, t: 0.45, gap: 15 }), b: sideLab(ctx, lav('4'), P.C, P.A, P.B, { size: sz, t: 0.32, gap: 15 }) };
    h.num.c = sideLab(ctx, violet('5'), P.A, P.B, P.C, { size: sz, t: ctx.narrow ? 0.5 : 0.64, gap: ctx.narrow ? 11 : 15 });
    await ctx.play(AnimGroup([FadeOut([h.lab.a, h.lab.b], { runTime: 0.4 }), Write(h.num.a, { runTime: 0.5 }), Write(h.num.b, { runTime: 0.5 })]));
    // the mirror image across the leg of 4: the 5, 5, 6 triangle
    const M = HK.mirrorB;
    S.mirror = Poly([P.A, P.C, M], { closed: true, stroke: K.text, width: 2, dash: '7 6', z: 13 });
    S.mirror5 = sideLab(ctx, violet('5'), M, P.A, P.C, { size: sz, out: true, gap: 12 });
    await ctx.play(Create(S.mirror, { runTime: 1 }));
    // the base of the 5, 5, 6 triangle: 3 + 3 = 6, with the leg of 4 as its altitude
    await ctx.play(AnimGroup([ShowPassingFlash(Line(M, P.B, { stroke: K.text, width: 3, z: 14 }), { color: K.text, strokeWidth: 7, runTime: 1 }),
      ShowPassingFlash(h.side.b, { color: K.lav, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(Write(S.mirror5, { runTime: 0.5 }));
    await ctx.play(AnimGroup([FadeOut(h.lab.c, { runTime: 0.4 }), Write(h.num.c, { runTime: 0.5 }), ShowPassingFlash(h.side.c, { color: K.violet, strokeWidth: 8, runTime: 1 })]));
  });

  beat('count', {
    learn: 'Now count: ${a^2 = 3 \\cdot 3 = 9}$ unit squares, and ${b^2 = 4 \\cdot 4 = 16}$. The tilted square won\'t fit the grid, but ${c^2 = 5 \\cdot 5 = 25}$.',
    teach: 'Watch the small squares fill and count.',
    ask: 'What are the areas of the three squares when the sides are 3, 4 and 5?',
    answer: '9 and 16 on the legs (counted on the grid, or 3 · 3 and 4 · 4), and 5 · 5 = 25 on the hypotenuse.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    // the mirror image has done its job
    await ctx.play(FadeOut([S.mirror, S.mirror5], { runTime: 0.5 }));
    await ctx.play(S.gA.fill({ by: 'cell', lag: 0.12 }));
    await ctx.play(S.gB.fill({ by: 'cell', lag: 0.09 }));
    S.c25 = lab(ctx, violet('5 \\cdot 5 = 25'), center(h.sqPts.c()), null, { size: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([h.sq.c.flash({ runTime: 0.8 }), Write(S.c25, { runTime: 0.8 })]));
  });

  beat('add', {
    learn: `And $${gold('9')} + ${lav('16')} = ${violet('25')}$. For this triangle, the big square equals the two small squares together, exactly.`,
    teach: 'Watch the small squares\' bars add up.',
    ask: 'How do 9 and 16 compare with 25?',
    answer: '9 + 16 = 25: the square on the hypotenuse equals the two squares on the legs together.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 's', tex: 'a^2', color: K.gold, dp: 2, value: () => h.a * h.a, bar: { max: 32 }, max: 99.99 },
      { id: 'sb', stack: 's', tex: 'b^2', color: K.lav, value: () => h.b * h.b },
      { id: 'c2', tex: 'c^2', color: K.violet, dp: 2, value: () => PT.hyp(h.P().A, h.P().B) ** 2, bar: { max: 32 }, max: 99.99 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    // on a phone it ends just left of the gold square, under the lavender one
    S.sum = ctx.narrow ? lab(ctx, `${gold('9')} + ${lav('16')} = ${violet('25')}`, [HK.C[0] - 0.15, -2.7], 'left', { gap: 4, size: 18 })
      : lab(ctx, `${gold('9')} + ${lav('16')} = ${violet('25')}`, [3.9, -2.7], null, { size: 24 });
    await ctx.play(cam(ctx, HK.box, ro.inset(), 0.8));
    await ctx.play(ro.show());
    await ctx.play(Write(S.sum, { runTime: 0.8 }));
    await ctx.play(AnimGroup([ro.flash('s'), ro.flash('c2')]));
  });

  // ---------------------------------------------------------------- move it and watch: other legs, the right angle kept
  const SHAPES = 3;
  beat('drag', {
    learn: 'Change the legs, keeping the right angle: drag the white dots at the ends of the legs. Compare $a^2 + b^2$ with $c^2$ each time.',
    teach: 'Drag either white dot; try 3 shapes.',
    ask: 'Does a² + b² = c² hold for other right triangles?',
    answer: 'Every shape tried gives a² + b² equal to c² exactly: legs 4 and 2.5 give 16 + 6.25 = 22.25, for example.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.sum, S.c25, S.gA.mobs, S.gB.mobs, h.num.a, h.num.b, h.num.c], 0.5)]));
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'a2', tex: 'a^2', color: K.gold, dp: 2, value: () => h.a * h.a, max: 99.99 },
      { id: 'b2', tex: 'b^2', color: K.lav, dp: 2, value: () => h.b * h.b, max: 99.99 },
      { id: 's', tex: 'a^2', color: K.gold, dp: 2, value: () => h.a * h.a, bar: { max: 32 }, max: 99.99 },
      { id: 'sb', stack: 's', tex: 'b^2', color: K.lav, value: () => h.b * h.b },
      { id: 'c2', tex: 'c^2', color: K.violet, dp: 2, value: () => PT.hyp(h.P().A, h.P().B) ** 2, bar: { max: 32 }, max: 99.99 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    S.counter = T(`shapes tried: 0 of ${SHAPES}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(cam(ctx, HK.dragBox, ins(ro.inset(), counterIns(ctx)), 0.8));
    // no side letters while dragging: small triangles have no room for them, and the squares' labels name the sides
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.5 }), FadeIn([h.area.a, h.area.b, h.area.c], { runTime: 0.5 })]));
    const seen = new Set();
    const key = () => `${h.a},${h.b}`;
    const done = () => seen.size >= SHAPES;
    const C = HK.C;
    const release = () => {
      if (key() !== `${HK.a},${HK.b}`) seen.add(key());
      ctx.store.a = h.a; ctx.store.b = h.b; ctx.store.n = seen.size;
      S.counter.setContent(`shapes tried: ${Math.min(seen.size, SHAPES)} of ${SHAPES}`);
      try {
        if (done()) tell(ctx, 'Every shape: $a^2 + b^2$ came out exactly equal to $c^2$. It wasn\'t luck with 3 and 4.', 'a² + b² matched c² every time.');
      } catch (e) { /* the beat has moved on */ }
      ctx.poke();
    };
    const hB = (S.hB = CH9.handle(ctx.scene, h.P().B, {
      id: 'B', label: 'The white dot at the end of leg a: drag it along the bottom line', project: (q) => [q[0], C[1]],
      bounds: [C[0] + HK.aMin, C[1], C[0] + HK.aMax, C[1]], snap: HK.snap, keyStep: HK.snap, onRelease: release,
    }));
    const hA = (S.hA = CH9.handle(ctx.scene, h.P().A, {
      id: 'A', label: 'The white dot at the end of leg b: drag it up or down its line', project: (q) => [C[0], q[1]],
      bounds: [C[0], C[1] + HK.bMin, C[0], C[1] + HK.bMax], snap: HK.snap, keyStep: HK.snap, onRelease: release,
    }));
    hB.on((v) => { h.a = v[0] - C[0]; ctx.scene.requestRender(); ctx.poke(); });
    hA.on((v) => { h.b = v[1] - C[1]; ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.a) hB.setDraft([C[0] + ctx.store.a, C[1]]);
      if (ctx.store.b) hA.setDraft([C[0], C[1] + ctx.store.b]);
      S.counter.setContent(`shapes tried: ${Math.min(ctx.store.n || 0, SHAPES)} of ${SHAPES}`);
      hA.lock(); hB.lock();
      return;
    }
    await ctx.explore({ done, progress: () => seen.size });
    hA.lock(); hB.lock();
    await moveOn(ctx);
  });

  const THM_WORDS = 'the square of the hypotenuse\'s length equals the squares of the two legs\' lengths added together';
  const PY_THM = { name: 'The Pythagorean Theorem', text: `In a right triangle, ${THM_WORDS}: $${C2} = ${A2} + ${B2}$.` };
  beat('pythagoras', {
    learn: 'What we just saw is geometry\'s best-known theorem, the *Pythagorean Theorem*: for any right triangle, ${c^2 = a^2 + b^2}$.',
    teach: 'Read the theorem on the card.',
    ask: 'What does the Pythagorean Theorem say?',
    answer: `In a right triangle, ${THM_WORDS}: c² = a² + b².`,
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.hA.hide(), S.hB.hide(), FadeOut(S.counter, { runTime: 0.4 })]));
    const card = (S.card = cardOf(ctx, PY_THM, 'bottom'));
    await ctx.play(cam(ctx, HK.dragBox, ins(S.ro.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  beat('confess', {
    learn: 'I have to confess: trying a few shapes isn\'t a proof. There are infinitely many right triangles, and we need a reason that covers them all.',
    teach: 'Watch the readouts fade.',
    ask: 'Why don\'t the checks with the dragged triangles prove the theorem?',
    answer: 'They test only a few right triangles, and there are infinitely many. A proof has to give a reason that covers every one.',
  }, async (ctx) => {
    ctx.say();
    const ro = S.ro;
    await ctx.play(AnimGroup(ro.mobs.map((m) => tween(m.style, { opacity: 0.35 }, { runTime: 0.8 }))));
    await ctx.wait(0.6);
    await ctx.play(AnimGroup([ro.hide(), S.card.hide()]));
    await ctx.play(cam(ctx, HK.dragBox, null, 0.8));
  });

  // ================================================================== the proof: one square of side a + b, filled two ways
  const PR = PT.PR;
  // a copy of the triangle: teal inside (its area T), leg a gold, leg b lavender, hypotenuse violet; obj.pts = [R, Pa, Pb]
  function makeTri(ctx, pts) {
    const t = { pts: pts.map((p) => p.slice()) };
    const R = () => t.pts[0], Pa = () => t.pts[1], Pb = () => t.pts[2];
    t.fill = fillOnly(ctx, () => t.pts, K.teal, 0.3, 8);
    t.la = seg(R, Pa, K.gold, { width: 3, z: 12 });
    t.lb = seg(R, Pb, K.lav, { width: 3, z: 12 });
    t.lc = seg(Pa, Pb, K.violet, { width: 3, z: 12 });
    t.T = lab(ctx, TT, () => center(t.pts), null, { size: ctx.narrow ? 15 : 17 });
    t.mobs = [t.fill.fillMob, t.la, t.lb, t.lc, t.T];
    t.show = (rt = 0.8) => AnimGroup([FadeIn(t.fill.fillMob, { runTime: rt }), Create(t.la, { runTime: rt }), Create(t.lb, { runTime: rt }), Create(t.lc, { runTime: rt }), Write(t.T, { runTime: rt })]);
    t.add = () => ctx.scene.add(...t.mobs);
    return t;
  }
  const at1 = (ctx, list) => list.map((tri) => PT.shift(tri, PT.proofAt(ctx.narrow).o1));
  const at2 = (ctx, list) => list.map((tri) => PT.shift(tri, PT.proofAt(ctx.narrow).o2));
  const sqFrame = (ctx, o) => Poly([o, [o[0] + PR.s, o[1]], [o[0] + PR.s, o[1] + PR.s], [o[0], o[1] + PR.s]], { closed: true, stroke: K.text, width: 2.5, z: 13, join: 'miter' });

  beat('need', {
    learn: 'Idea: fill one big square two ways with the same four triangles, leaving $c^2$ uncovered once, $a^2$ and $b^2$ the other. Would those match?',
    teach: 'Watch the squares on c, a and b.',
    ask: 'What idea could prove the theorem for every right triangle at once?',
    answer: 'Fill one big square in two ways with the same four copies of the triangle, once leaving the square on c uncovered and once the squares on a and b. Same square minus the same four triangles: the uncovered parts must have equal areas.',
  }, async (ctx) => {
    ctx.say();
    const h = S.hk;
    await ctx.play(h.sq.c.flash({ runTime: 1 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([h.sq.a.flash({ runTime: 1 }), h.sq.b.flash({ runTime: 1 })]));
  });

  beat('copies', {
    learn: 'Make four copies of one right triangle, legs and hypotenuse colored as before. Call each copy\'s area $T$.',
    teach: 'Watch four copies of the triangle appear.',
    ask: 'What does the proof start from?',
    answer: 'Four copies of one right triangle with legs a and b and hypotenuse c; each copy has area T.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const spread = at2(ctx, PT.spread());
    S.tris = spread.map((p) => makeTri(ctx, p));
    camNow(ctx, PT.pad(PT.box(spread.flat()), 1));
    const t0 = S.tris[0];
    await ctx.play(t0.show(0.9));
    S.t0lab = [sideLab(ctx, gold('a'), t0.pts[0], t0.pts[1], t0.pts[2], { out: true, gap: 13 }), sideLab(ctx, lav('b'), t0.pts[0], t0.pts[2], t0.pts[1], { out: true, gap: 13 }),
      sideLab(ctx, violet('c'), t0.pts[1], t0.pts[2], t0.pts[0], { out: true, gap: 13 })];
    await ctx.play(LaggedStart(S.t0lab.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(S.tris.slice(1).map((t) => t.show(0.7)), { lagRatio: 0.5 }));
  });

  const SIDE_OPTS = [{ id: 'apb', text: 'a + b', tex: true }, { id: 'c', text: 'c', tex: true }, { id: 'twoa', text: '2a', tex: true }];
  const SIDE_SAY = {
    apb: 'Right: each side of the big square holds one leg of each kind, end to end, so its length is $a + b$.',
    c: '$c$ is the hypotenuse, and it ends up inside the square. Along each side lie one leg of each kind: $a + b$.',
    twoa: 'Neighboring corners put different legs on a side, so each side holds one leg of each kind: $a + b$.',
  };
  beat('idea-guess', {
    learn: 'Put one copy in each corner of a big square, legs along its sides. How long must the big square\'s side be?',
    teach: 'Tap a + b, c or 2a in the boxes below.',
    ask: 'Four copies sit in the corners of a big square, legs along its sides. How long is the big square\'s side?',
    answer: 'a + b: each side holds one leg a and one leg b, end to end. c ends up inside the square; 2a would need two a legs on one side.',
  }, async (ctx) => {
    ctx.say();
    const o1 = PT.proofAt(ctx.narrow).o1;
    S.frame1 = sqFrame(ctx, o1);
    const w = (S.opts = options(ctx, SIDE_OPTS));
    await ctx.play(cam(ctx, PT.proofBox(ctx.narrow, 'both'), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(Create(S.frame1, { runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'apb' });
    tell(ctx, SIDE_SAY[g] || SIDE_SAY.apb, 'The big square\'s side is a + b.');
    await ctx.play(w.reveal('apb'));
    await ctx.wait(1.5);
  });

  beat('square1', {
    learn: 'So the copies fit the corners of a square with side $a + b$. The hole left in the middle has four sides, each a hypotenuse $c$.',
    teach: 'Watch the copies settle into the corners.',
    ask: 'What is left in the middle when the four copies fill the corners?',
    answer: 'A hole with four sides, each a hypotenuse c, tilted inside the big square of side a + b.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(S.t0lab, { runTime: 0.4 }), cam(ctx, PT.proofBox(ctx.narrow, 'both'), null, 0.8)]));
    const target = at1(ctx, PT.pinwheel());
    await ctx.play(LaggedStart(S.tris.map((t, k) => slidePts(t, 'pts', target[k], 1.2)), { lagRatio: 0.3 }));
    const o1 = PT.proofAt(ctx.narrow).o1;
    S.sideA = lab(ctx, gold('a'), [o1[0] + PR.a / 2, o1[1]], 'below', { gap: 8 });
    S.sideB = lab(ctx, lav('b'), [o1[0] + PR.a + PR.b / 2, o1[1]], 'below', { gap: 8 });
    await ctx.play(cam(ctx, PT.proofBox(ctx.narrow, 1), null, 0.8));
    await ctx.play(AnimGroup([Write(S.sideA, { runTime: 0.5 }), Write(S.sideB, { runTime: 0.5 })]));
    const hole = PT.hole().map((p) => PT.add(p, o1));
    S.holeLine = Poly(hole, { closed: true, stroke: K.violet, width: 3, z: 13 });
    await ctx.play(ShowPassingFlash(S.holeLine, { color: K.violet, strokeWidth: 7, runTime: 1.4 }));
  });

  beat('square1-why', {
    learn: 'At a hole corner, the hole\'s angle and two acute angles of the triangle fill 180°. Those two add to 90° (Right Triangle Corollary), leaving 90°.',
    teach: 'Watch three angles fill a straight line.',
    ask: 'Why is each angle of the hole a right angle?',
    answer: 'At a hole corner on a side of the big square, the hole\'s angle sits between the two different acute angles of the triangle, and the three make a straight angle, 180°. The acute angles add to 90° (the Right Triangle Corollary), so the hole\'s angle is 180° − 90° = 90°.',
  }, async (ctx) => {
    ctx.say();
    const o1 = PT.proofAt(ctx.narrow).o1;
    const [t0, t1] = [S.tris[0], S.tris[1]];
    const v = t0.pts[1]; // on the bottom side, a from the corner
    const left = t0.pts[0], right = t1.pts[0], up0 = t0.pts[2], up1 = t1.pts[1];
    const r = ctx.narrow ? 20 : 26;
    S.ang = [
      AN.arc(ctx.scene, v, up0, left, { rpx: r, color: K.text, width: 2.5, fill: 0.2, label: '', z: 16 }),
      AN.arc(ctx.scene, v, right, up1, { rpx: r, color: K.text, width: 2.5, fill: 0.2, label: '', z: 16 }),
    ];
    S.straight = Line([o1[0] - 0.3, o1[1]], [o1[0] + PR.s + 0.3, o1[1]], { stroke: K.text, width: 2, z: 11 });
    await ctx.play(S.ang[0].show());
    await ctx.play(S.ang[1].show());
    await ctx.play(ShowPassingFlash(S.straight, { color: K.text, strokeWidth: 6, runTime: 1.1 }));
    S.holeAng = AN.arc(ctx.scene, v, up1, up0, { rpx: ctx.narrow ? 12 : 15, color: K.text, width: 2, right: true, fill: 0, label: '', z: 16 });
    await ctx.play(S.holeAng.show());
    await ctx.play(S.holeAng.flash());
  });

  beat('hole', {
    learn: 'Four equal sides and four right angles: the hole is a square, of area $c^2$. By the Area Postulate, the big square\'s area is $4T + c^2$.',
    teach: 'Watch the hole fill as a square.',
    ask: 'What is the area of the first big square, in terms of T and c?',
    answer: 'The hole is a square of side c (four sides c, four right angles), so its area is c²; with the four triangles, the big square\'s area is 4T + c² (the Area Postulate).',
  }, async (ctx) => {
    ctx.say();
    const o1 = PT.proofAt(ctx.narrow).o1;
    const hole = PT.hole().map((p) => PT.add(p, o1));
    await ctx.play(AnimGroup(S.ang.map((a) => a.hide())));
    S.holeMarks = [1, 2, 3].map((k) => rightMark(ctx, hole[k], hole[(k + 1) % 4], hole[(k + 3) % 4], { rpx: ctx.narrow ? 10 : 13 }));
    await ctx.play(AnimGroup(S.holeMarks.map((m) => m.show())));
    S.holeR = fillOnly(ctx, hole, K.violet, 0.25, 7);
    S.holeLab = lab(ctx, C2, center(hole), null, { size: labSize(ctx) + 2 });
    await ctx.play(AnimGroup([FadeIn(S.holeR.fillMob, { runTime: 0.7 }), Write(S.holeLab, { runTime: 0.6 })]));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, PT.proofBox(ctx.narrow, 1), eq.inset(), 0.8));
    await ctx.play(eq.add(`\\text{area of first square} = ${T4} + ${C2}`, { id: 'one' }).anim);
  });

  beat('square2', {
    learn: 'Now the second way: slide copies of the four triangles into a second square of side $a + b$, as two rectangles. What\'s left uncovered?',
    teach: 'Watch the triangles form two rectangles.',
    ask: 'What is left uncovered when the same four triangles form two rectangles in a second square of side a + b?',
    answer: 'Two gaps, which the next step shows are squares: one with side a and one with side b.',
  }, async (ctx) => {
    ctx.say();
    const o2 = PT.proofAt(ctx.narrow).o2;
    S.frame2 = sqFrame(ctx, o2);
    await ctx.play(cam(ctx, PT.proofBox(ctx.narrow, 'both'), S.eqs.inset(), 0.8));
    await ctx.play(Create(S.frame2, { runTime: 0.9 }));
    S.tris2 = S.tris.map((t) => makeTri(ctx, t.pts));
    for (const t of S.tris2) t.add();
    const target = at2(ctx, PT.rects());
    await ctx.play(LaggedStart(S.tris2.map((t, k) => slidePts(t, 'pts', target[k], 1.4)), { lagRatio: 0.35 }));
    // the side lengths, as on the first square: a then b along the bottom, b then a up the left side
    S.side2 = [lab(ctx, gold('a'), [o2[0] + PR.a / 2, o2[1]], 'below', { gap: 8 }), lab(ctx, lav('b'), [o2[0] + PR.a + PR.b / 2, o2[1]], 'below', { gap: 8 }),
      lab(ctx, lav('b'), [o2[0], o2[1] + PR.b / 2], 'left', { gap: 8 }), lab(ctx, gold('a'), [o2[0], o2[1] + PR.b + PR.a / 2], 'left', { gap: 8 })];
    await ctx.play(LaggedStart(S.side2.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  beat('square2-why', {
    learn: 'Two gaps. Up the left side, $a + b$ minus the rectangle\'s $b$ leaves $a$, so that gap is a square of side $a$. Likewise the other has side $b$.',
    teach: 'Watch each gap fill as a square.',
    ask: 'Why are the two uncovered gaps squares of side a and side b?',
    answer: 'Each side of the big square is a + b. Up the left side the lower rectangle takes b, leaving a, and the rectangle below the gap is a wide, so that gap is a square of side a (area a²). Along the bottom the rectangle takes a, leaving b, so the other gap is a square of side b (area b²).',
  }, async (ctx) => {
    ctx.say();
    const o2 = PT.proofAt(ctx.narrow).o2;
    const left = PT.leftovers();
    S.sqA = fillOnly(ctx, PT.shift(left.a, o2), K.gold, 0.3, 7);
    S.sqB = fillOnly(ctx, PT.shift(left.b, o2), K.lav, 0.3, 7);
    S.sqALab = lab(ctx, A2, center(PT.shift(left.a, o2)), null, { size: labSize(ctx) + 2 });
    S.sqBLab = lab(ctx, B2, center(PT.shift(left.b, o2)), null, { size: labSize(ctx) + 2 });
    const upA = Line([o2[0], o2[1] + PR.b], [o2[0], o2[1] + PR.s], { stroke: K.gold, width: 3, z: 14 });
    const alongB = Line([o2[0] + PR.a, o2[1]], [o2[0] + PR.s, o2[1]], { stroke: K.lav, width: 3, z: 14 });
    await ctx.play(ShowPassingFlash(upA, { color: K.gold, strokeWidth: 7, runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(S.sqA.fillMob, { runTime: 0.6 }), Write(S.sqALab, { runTime: 0.5 })]));
    await ctx.play(ShowPassingFlash(alongB, { color: K.lav, strokeWidth: 7, runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(S.sqB.fillMob, { runTime: 0.6 }), Write(S.sqBLab, { runTime: 0.5 })]));
  });

  beat('square2-area', {
    learn: 'By the Area Postulate again, the second square\'s area is the four triangles plus the two squares: ${4T + a^2 + b^2}$.',
    teach: 'Watch the second square\'s area add up.',
    ask: 'What is the area of the second big square?',
    answer: '4T + a² + b²: four triangles of area T, the square on a and the square on b (the Area Postulate).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([...S.tris2.map((t) => t.fill.flash({ runTime: 0.8 })), S.sqA.flash({ runTime: 0.8 }), S.sqB.flash({ runTime: 0.8 })]));
    await ctx.play(S.eqs.add(`\\text{area of second square} = ${T4} + ${A2} + ${B2}`, { id: 'two' }).anim);
  });

  beat('equal', {
    learn: 'Both big squares have side $a + b$, so they have the same area. That makes the two sums equal.',
    teach: 'Watch the two sums meet in one equation.',
    ask: 'Why are 4T + c² and 4T + a² + b² equal?',
    answer: 'Both are the area of a square of side a + b, and squares with equal sides have equal areas.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([ShowPassingFlash(S.frame1, { color: K.text, strokeWidth: 6, runTime: 1.2 }), ShowPassingFlash(S.frame2, { color: K.text, strokeWidth: 6, runTime: 1.2 })]));
    // 4T + c² slides down from the first line, and 4T + a² + b² flies in from the second
    await ctx.play(morphDown(ctx, S.eqs, 'one', 'both', `${T4} + ${C2} = ${T4} + ${A2} + ${B2}`,
      { extra: [S.eqs.line('two')], key: [['\\text{area of first square}', null], ['4T + c^2', '4T + c^2']] }));
  });

  beat('subtract', {
    learn: 'Take $4T$ from both sides, by the subtraction property. What\'s left is the theorem, and it holds for every right triangle, whatever its legs.',
    teach: 'Watch the four triangles drop away.',
    ask: 'What is left when 4T is taken from both sides of 4T + c² = 4T + a² + b²?',
    answer: 'c² = a² + b² (the subtraction property of equality). Since a and b stood for any legs, this proves the Pythagorean Theorem for every right triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([...S.tris.map((t) => t.fill.flash({ runTime: 0.8 })), ...S.tris2.map((t) => t.fill.flash({ runTime: 0.8 }))]));
    await ctx.play(S.eqs.replace('both', `${C2} = ${A2} + ${B2}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([S.holeR.flash({ runTime: 1 }), S.sqA.flash({ runTime: 1 }), S.sqB.flash({ runTime: 1 })]));
  });

  // ================================================================== the converse: unlock the right angle
  const AG = PT.ANG;
  beat('angle-drag', {
    learn: 'Now unlock the right angle: sides 3 and 4 stay, the angle between them changes. Drag the white dot. When does $c^2$ match $a^2 + b^2 = 25$?',
    teach: 'Drag the white dot until the bars match.',
    ask: 'With sides 3 and 4 hinged, at what angle does c² equal a² + b² = 25?',
    answer: 'Only at 90°. Wider than 90° makes c² more than 25; narrower makes it less.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const g = (S.hinge = { deg: AG.start });
    const A = () => PT.angA(g.deg), C = AG.C, B = AG.B;
    g.A = A;
    g.a = seg(C, B, K.gold); g.b = seg(C, A, K.lav); g.c = seg(A, B, K.violet);
    g.la = sideLab(ctx, gold('a = 3'), C, B, A, { out: true, gap: 13 });
    g.lb = sideLab(ctx, lav('b = 4'), C, A, B, { out: true, gap: ctx.narrow ? 26 : 30 });
    g.lc = sideLab(ctx, violet('c'), A, B, C, { out: true, gap: 13 });
    g.arc = AN.arc(ctx.scene, C, B, A, { rpx: ctx.narrow ? 24 : 30, color: K.text, width: 2, right: false, fill: 0, label: 'measure', size: ctx.narrow ? 14 : 16, z: 15 });
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 's', tex: 'a^2', color: K.gold, dp: 1, value: () => 9, bar: { max: 42 }, max: 99.9 },
      { id: 'sb', stack: 's', tex: 'b^2', color: K.lav, value: () => 16 },
      { id: 'c2', tex: 'c^2', color: K.violet, dp: 1, value: () => PT.angC2(g.deg), bar: { max: 42 }, max: 99.9 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    // it opens at 120°, so the bars start apart; a release at exactly 90° matches them
    let tried = false, matched = false;
    const cnt = () => `bars matched: ${matched ? 'yes' : 'not yet'}`;
    S.counter = T(cnt(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camNow(ctx, AG.box, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(LaggedStart([Create(g.a, { runTime: 0.6 }), Create(g.b, { runTime: 0.6 }), Create(g.c, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([Write(g.la, { runTime: 0.5 }), Write(g.lb, { runTime: 0.5 }), Write(g.lc, { runTime: 0.5 }), g.arc.show(), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const RAD = Math.PI / 180;
    const degOf = (q) => Math.max(AG.min, Math.min(AG.max, Math.round(Math.atan2(q[1] - C[1], q[0] - C[0]) / RAD)));
    const done = () => matched;
    const h = (S.handle = CH9.handle(ctx.scene, A(), {
      id: 'A', label: 'The white dot at the end of side b: drag it around the angle', project: CH9.onCircle(C, AG.b, { from: AG.min, to: AG.max }),
      snap: (q) => PT.angA(degOf(q)), keyStep: 0.1, valueText: (q) => `${degOf(q)} degrees`,
      onRelease: (v) => {
        const d = degOf(v);
        tried = true;
        if (d === 90) matched = true;
        ctx.store.deg = d; ctx.store.matched = matched;
        S.counter.setContent(cnt());
        try {
          if (matched) tell(ctx, 'They match only at 90°. Open the angle wider and $c^2$ grows past 25; close it and $c^2$ shrinks below.', 'They match only at 90°.');
          else tell(ctx, `At ${d}° the bars don't match. Keep looking for the angle where they do.`, 'Find the angle where the bars match.');
        } catch (e) { /* the beat has moved on */ }
        ctx.poke();
      },
    }));
    h.on((v) => { g.deg = degOf(v); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.deg) h.setDraft(PT.angA(ctx.store.deg));
      matched = !!ctx.store.matched; tried = matched;
      S.counter.setContent(cnt());
      h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (tried ? 1 : 0) + (matched ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  const CV_WORDS = 'when one side\'s length squared equals the other two sides\' lengths squared and added, the triangle is a right triangle, with its right angle across from that side';
  const CV_THM = { name: 'Converse of the Pythagorean Theorem', text: `In any triangle: ${CV_WORDS}.` };
  beat('converse', {
    learn: 'Only at 90°. That\'s the *Converse of the Pythagorean Theorem*: when $c^2 = a^2 + b^2$, the triangle must be a right triangle.',
    teach: 'Read the converse on the card.',
    ask: 'What does the Converse of the Pythagorean Theorem say?',
    answer: `It swaps the theorem's two parts: ${CV_WORDS}.`,
  }, async (ctx) => {
    ctx.say();
    const g = S.hinge;
    await ctx.play(AnimGroup([S.handle.hide(), FadeOut(S.counter, { runTime: 0.4 }), tween(g, { deg: 90 }, { runTime: 0.6 })]));
    const card = (S.card = cardOf(ctx, CV_THM, 'bottom'));
    await ctx.play(cam(ctx, AG.box, ins(S.ro.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(AnimGroup([card.flash(), g.arc.flash()]));
  });

  // why the converse holds: a right triangle built from sides a and b, then S.S.S.
  function buildConverse(ctx) {
    const v = PT.cvPts(ctx.narrow), q = (S.cv = { v });
    const G = v.given, R = v.built;
    q.given = Poly([G.G, G.P, G.Q], { closed: true, stroke: K.text, width: 2, z: 10, join: 'round' });
    q.gSides = [seg(G.G, G.P, K.gold, { width: 3.5 }), seg(G.G, G.Q, K.lav, { width: 3.5 }), seg(G.P, G.Q, K.violet, { width: 3.5 })];
    q.gLabs = [sideLab(ctx, gold('a'), G.G, G.P, G.Q, { out: true, gap: 12, t: 0.68 }), sideLab(ctx, lav('b'), G.G, G.Q, G.P, { out: true, gap: 12, t: 0.68 }), sideLab(ctx, violet('c'), G.P, G.Q, G.G, { out: true, gap: 24 })];
    q.q = lab(ctx, '?', G.G, 27, { color: K.muted, size: ctx.narrow ? 20 : 24, gap: 14 });
    q.bSides = [seg(R.G, R.P, K.gold, { width: 3.5 }), seg(R.G, R.Q, K.lav, { width: 3.5 }), seg(R.P, R.Q, K.violet, { width: 3.5 })];
    q.bLabs = [sideLab(ctx, gold('a'), R.G, R.P, R.Q, { out: true, gap: 12, t: 0.68 }), sideLab(ctx, lav('b'), R.G, R.Q, R.P, { out: true, gap: 12, t: 0.68 }), sideLab(ctx, violet("c'"), R.P, R.Q, R.G, { out: true, gap: 24 })];
    q.bRight = rightMark(ctx, R.G, R.P, R.Q);
    return q;
  }
  beat('converse-why', {
    learn: 'Why is it true? Our triangle has $c^2 = a^2 + b^2$, but we can\'t measure its ? angle. We can build a triangle we know is right, to compare.',
    teach: 'Watch our triangle appear.',
    ask: 'We can\'t measure the ? angle. What can we do instead?',
    answer: 'Build a second triangle that we know is right, from the same a and b, and compare the two triangles.',
  }, async (ctx) => {
    await ctx.play(AnimGroup([S.ro.hide(), S.card.hide()]));
    await wipe(ctx);
    ctx.say();
    const q = buildConverse(ctx);
    const eq = (S.eqs = eqsOf(ctx, { place: 'top', align: 'center', reserve: 2 }));
    camNow(ctx, PT.cvBox(ctx.narrow), eq.inset());
    await ctx.play(AnimGroup([Create(q.given, { runTime: 0.8 }), ...q.gSides.map((s) => Create(s, { runTime: 0.8 }))]));
    await ctx.play(AnimGroup([...q.gLabs.map((l) => Write(l, { runTime: 0.5 })), Write(q.q, { runTime: 0.5 })]));
    await ctx.play(eq.add(`${C2} = ${A2} + ${B2}`, { id: 'given' }).anim);
  });

  beat('converse-build', {
    learn: 'Beside it, put sides $a$ and $b$ around a right angle. Call the new third side $c\'$, read "c prime," as we don\'t know its length yet.',
    teach: 'Watch a right triangle get built.',
    ask: 'What triangle is built beside the given one?',
    answer: 'A right triangle whose two sides around the right angle are a and b; its third side, the hypotenuse, is called c′ (c prime) until we know its length.',
  }, async (ctx) => {
    ctx.say();
    const q = S.cv;
    await ctx.play(Create(q.bSides[0], { runTime: 0.6 }));
    await ctx.play(AnimGroup([q.bRight.show(), Create(q.bSides[1], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Write(q.bLabs[0], { runTime: 0.4 }), Write(q.bLabs[1], { runTime: 0.4 })]));
    await ctx.play(Create(q.bSides[2], { runTime: 0.7 }));
    await ctx.play(Write(q.bLabs[2], { runTime: 0.5 }));
  });

  beat('converse-equal', {
    learn: 'Ours has ${c^2 = a^2 + b^2}$. The new one is right, so the Pythagorean Theorem gives ${c\'^2 = a^2 + b^2}$ too. So ${c\'^2 = c^2}$.',
    teach: 'Watch c² take the place of a² + b².',
    ask: 'Why is c′² equal to c²?',
    answer: 'The built triangle is a right triangle, so c′² = a² + b² (the Pythagorean Theorem); the given triangle has a² + b² = c², so c′² = c² (substitution).',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([ShowPassingFlash(S.cv.bSides[2], { color: K.violet, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(eq.add(`${violet("c'^2")} = ${A2} + ${B2}`, { id: 'built' }).anim);
    await ctx.wait(0.3);
    // a² + b² fades, and c² flies down from the given line into its place
    await ctx.play(eq.replace('built', `${violet("c'^2")} = ${C2}`, { extra: [eq.line('given')], key: [[null, 'c^2']], runTime: 1.4 }));
  });

  beat('converse-sss', {
    learn: 'So $c\' = c$, as equal numbers have equal square roots. With three pairs of equal sides, the two triangles are congruent by S.S.S.',
    teach: 'Watch the matching sides get their marks.',
    ask: 'Why are the two triangles congruent?',
    answer: 'c′² = c² gives c′ = c (the square roots property; lengths are positive). The legs match by construction, so all three pairs of sides are equal and the triangles are congruent by S.S.S.',
  }, async (ctx) => {
    ctx.say();
    const q = S.cv, G = q.v.given, R = q.v.built;
    // c′² = c² slides down and its two squares drop away: c′ = c
    await ctx.play(morphDown(ctx, S.eqs, 'built', 'root', `${violet("c'")} = ${violet('c')}`));
    q.ticks = [
      CH5.ticks(ctx.scene, G.G, G.P, 1, { color: K.text }), CH5.ticks(ctx.scene, R.G, R.P, 1, { color: K.text }),
      CH5.ticks(ctx.scene, G.G, G.Q, 2, { color: K.text }), CH5.ticks(ctx.scene, R.G, R.Q, 2, { color: K.text }),
      CH5.ticks(ctx.scene, G.P, G.Q, 3, { color: K.text }), CH5.ticks(ctx.scene, R.P, R.Q, 3, { color: K.text }),
    ];
    for (let k = 0; k < 3; k++) await ctx.play(AnimGroup([q.ticks[2 * k].show(), q.ticks[2 * k + 1].show()]));
  });

  beat('converse-angle', {
    learn: 'Congruent triangles have equal matching angles. So the angle across from $c$ equals the right angle across from $c\'$: our triangle is right.',
    teach: 'Watch the ? become a right-angle mark.',
    ask: 'Why is the angle across from c a right angle?',
    answer: 'The triangles are congruent, so corresponding angles are equal: the angle across from c matches the right angle across from c′.',
  }, async (ctx) => {
    ctx.say();
    const q = S.cv, G = q.v.given;
    await ctx.play(q.bRight.flash());
    q.gRight = rightMark(ctx, G.G, G.P, G.Q);
    await ctx.play(AnimGroup([FadeOut(q.q, { runTime: 0.4 }), q.gRight.show()]));
    await ctx.play(AnimGroup([q.gRight.flash(), q.bRight.flash()]));
  });

  // ---------------------------------------------------------------- 7, 24, 25: is it right?
  const T7 = PT.T7;
  const RIGHT_OPTS = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'cant', text: 'Can\'t tell' }];
  const RIGHT_SAY = {
    yes: 'Yes: ${7^2 + 24^2 = 25^2}$. By the converse, the angle across from the side of 25 is a right angle.',
    no: 'Check the squares: ${49 + 576 = 625}$, which is $25^2$. They match, so by the converse it is a right triangle.',
    cant: 'The three sides are enough: ${49 + 576 = 625 = 25^2}$, so the converse says it is a right triangle.',
  };
  beat('converse-guess', {
    learn: 'A triangle has sides 7, 24 and 25. Is it a right triangle?',
    teach: 'Tap Yes, No or Can\'t tell below.',
    ask: 'A triangle has sides 7, 24 and 25. Is it a right triangle?',
    answer: 'Yes: 7² + 24² = 49 + 576 = 625 = 25², so by the converse the angle across from 25 is a right angle.',
  }, async (ctx) => {
    await ctx.play(fadeOf([S.eqs.mobs], 0.4));
    S.eqs = null;
    await wipe(ctx);
    ctx.say();
    const t = (S.t7 = {});
    t.tri = Poly([T7.P, T7.Q, T7.R], { closed: true, stroke: K.text, width: 2.5, z: 10, join: 'round' });
    t.labs = [sideLab(ctx, '24', T7.P, T7.Q, T7.R, { out: true, gap: 12 }), sideLab(ctx, '7', T7.P, T7.R, T7.Q, { out: true, gap: 12 }), sideLab(ctx, '25', T7.Q, T7.R, T7.P, { out: true, gap: 12 })];
    const w = (S.opts = options(ctx, RIGHT_OPTS));
    camNow(ctx, T7.box, { bottom: w.inset().bottom });
    await ctx.play(Create(t.tri, { runTime: 1 }));
    await ctx.play(LaggedStart(t.labs.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    tell(ctx, RIGHT_SAY[g] || RIGHT_SAY.yes, 'Yes, it is a right triangle.');
    await ctx.play(w.reveal('yes'));
    await ctx.wait(1.5);
  });

  beat('converse-check', {
    learn: 'Square each side: ${49 + 576 = 625}$. The two smaller squares add up to the largest exactly, so the angle across from 25 is right.',
    teach: 'Watch each side get squared.',
    ask: 'How does squaring the sides 7, 24 and 25 decide the question?',
    answer: '7² = 49, 24² = 576 and 25² = 625, and 49 + 576 = 625; by the converse, the angle across from the side of 25 is a right angle.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { place: 'top', align: 'center', reserve: 1 }));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, T7.box, eq.inset(), 0.8)]));
    await ctx.play(eq.add('7^2 + 24^2 \\overset{?}{=} 25^2', { id: 'sq' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('sq', '49 + 576 = 625', { key: [['7^2', '49'], ['24^2', '576'], ['25^2', '625']], runTime: 1.4 }));
    S.t7.right = rightMark(ctx, T7.P, T7.Q, T7.R);
    await ctx.play(S.t7.right.show());
    await ctx.play(S.t7.right.flash());
  });

  // ================================================================== your turn: squares 225 and 289, the 289 on the hypotenuse
  const YT = PT.YT;
  const YT_OPTS = [{ id: 'n8', text: '8' }, { id: 'n22', text: 'about 22.7' }, { id: 'n64', text: '64' }];
  const YT_SAY = {
    n8: '8. The square on the hypotenuse equals the other two together: $x^2 + 225 = 289$, so $x^2 = 64$ and $x = 8$.',
    n22: '22.7 is about $\\sqrt{514}$, from adding 225 + 289. That treats the hypotenuse\'s square like a leg\'s. Next: why that fails.',
    n64: '64 is the third square\'s area, $x^2$. The side $x$ is its square root: $x = \\sqrt{64} = 8$.',
  };
  beat('your-turn', {
    learn: 'Your turn. The squares on two sides of this right triangle are 225 and 289, and the 289 is on the hypotenuse. How long is $x$?',
    teach: 'Tap 8, 22.7 or 64 in the boxes below.',
    ask: 'The squares on two sides of a right triangle are 225 (on a leg) and 289 (on the hypotenuse). How long is the third side, x?',
    answer: '8: x² + 225 = 289, so x² = 64 and x = 8. About 22.7 = √514 comes from adding the two squares as if 289 were on a leg.',
  }, async (ctx) => {
    await ctx.play(fadeOf([S.eqs.mobs], 0.4));
    S.eqs = null;
    await wipe(ctx);
    ctx.say();
    const y = (S.yt = {});
    y.tri = Poly([YT.C, YT.B, YT.A], { closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    y.right = rightMark(ctx, YT.C, YT.B, YT.A);
    y.sq = { x: region(ctx, YT.sq.x, { fill: K.gold, fillOpacity: 0.25 }), b: region(ctx, YT.sq.b, { fill: K.lav, fillOpacity: 0.25 }), c: region(ctx, YT.sq.c, { fill: K.violet, fillOpacity: 0.25 }) };
    y.side = seg(YT.C, YT.B, K.gold);
    y.x = sideLab(ctx, gold('x'), YT.C, YT.B, YT.A, { gap: 13 });
    const big = ctx.narrow ? 18 : 22;
    y.lb = lab(ctx, '225', center(YT.sq.b), null, { size: big });
    y.lc = lab(ctx, '289', center(YT.sq.c), null, { size: big });
    y.lx = lab(ctx, '?', center(YT.sq.x), null, { size: big });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, YT.box, { bottom: w.inset().bottom });
    await ctx.play(Create(y.tri, { runTime: 0.9 }));
    await ctx.play(AnimGroup([y.right.show(), Create(y.side, { runTime: 0.6 }), Write(y.x, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(['b', 'c', 'x'].map((k) => y.sq[k].show({ runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([Write(y.lb, { runTime: 0.5 }), Write(y.lc, { runTime: 0.5 }), Write(y.lx, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n8' });
    tell(ctx, YT_SAY[g] || YT_SAY.n8, 'x is 8.');
    await ctx.play(w.reveal('n8'));
    await ctx.wait(2);
  });

  beat('your-turn-why', {
    learn: 'Adding 225 and 289 treats 289 as a leg\'s square. It sits on the hypotenuse, so the other two squares add up to it: $x^2 + 225 = 289$.',
    teach: 'Watch two squares add up to 289.',
    ask: 'Why is adding 225 + 289 wrong here?',
    answer: 'The theorem adds the squares on the legs to get the square on the hypotenuse. 289 is on the hypotenuse, so it is the total: x² + 225 = 289.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt;
    const eq = (S.eqs = eqsOf(ctx, ctx.narrow ? { place: 'top', align: 'center', reserve: 2 } : {}));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, YT.box, eq.inset(), 0.8)]));
    await ctx.play(AnimGroup([y.sq.c.flash({ runTime: 1.2 }), ShowPassingFlash(y.sq.c.line, { color: K.violet, strokeWidth: 7, runTime: 1.2 })]));
    await ctx.play(AnimGroup([y.sq.x.flash({ runTime: 0.8 }), y.sq.b.flash({ runTime: 0.8 })]));
    await ctx.play(eq.add(`${gold('x^2')} + 225 = 289`, { id: 'yt' }).anim);
  });

  beat('your-turn-solve', {
    learn: 'Take 225 from both sides: ${x^2 = 289 - 225 = 64}$. A side is the square root that isn\'t negative, so ${x = \\sqrt{64} = 8}$.',
    teach: 'Watch 225 move across the equals sign.',
    ask: 'How do you get x from x² + 225 = 289?',
    answer: 'Subtract 225 from both sides: x² = 64 (the third square\'s area). Then x is the square root that isn\'t negative: x = √64 = 8.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt, eq = S.eqs;
    await ctx.play(eq.replace('yt', `${gold('x^2')} = 289 - 225 = 64`, { runTime: 1.4 }));
    y.l64 = lab(ctx, '64', center(YT.sq.x), null, { size: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([FadeOut(y.lx, { runTime: 0.4 }), Write(y.l64, { runTime: 0.6 })]));
    await ctx.play(eq.add(`${gold('x')} = \\sqrt{64} = 8`, { id: 'x' }).anim);
    // beside the left side of the small square (also of length x), where there is room on a phone too
    y.x8 = lab(ctx, gold('x = 8'), [YT.C[0], YT.C[1] - YT.x * YT.k / 2], 'left', { gap: 9, size: labSize(ctx) + 1 });
    await ctx.play(AnimGroup([FadeOut(y.x, { runTime: 0.4 }), Write(y.x8, { runTime: 0.6 })]));
  });

  // ================================================================== back to the signal (hook resolved)
  const RESOLVE_SAY = {
    equal: 'Your guess was right: the big square equals the two small ones together, for every right triangle. That\'s the message.',
    bigger: 'The big square isn\'t bigger: it equals the two small ones together, exactly, for every right triangle. That\'s the message.',
    smaller: 'The big square isn\'t smaller: it equals the two small ones together, exactly, for every right triangle. That\'s the message.',
  };
  const BA = PT.BARS;
  const bar = (x0, y, len, color) => Poly([[x0, y - BA.h / 2], [x0 + len, y - BA.h / 2], [x0 + len, y + BA.h / 2], [x0, y + BA.h / 2]], { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: 0.9, z: 20 });
  beat('resolve', {
    learn: 'Back to the signal: the big square always equals the two small ones together. Anyone who knew geometry would read the message.',
    teach: 'Watch the small squares fill the big one.',
    ask: 'How does the square on the hypotenuse compare with the two squares on the legs together?',
    answer: 'They are always equal: c² = a² + b², here 9 + 16 = 25. The figure says "we know the Pythagorean Theorem" to anyone who knows geometry.',
  }, async (ctx) => {
    await ctx.play(fadeOf([S.eqs && S.eqs.mobs], 0.4));
    S.eqs = null;
    await wipe(ctx);
    ctx.say();
    const h = buildHook(ctx, { grown: true });
    for (const k of ['a', 'b', 'c']) h.sq[k].set({ fillOpacity: 0.25 });
    const w = (S.opts = options(ctx, COMPARE_OPTS));
    w.setDraft(S.compare || 'equal');
    w.lock();
    camNow(ctx, ctx.narrow ? HK.resolveBoxNarrow : HK.resolveBox, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([Create(h.tri, { runTime: 0.8 }), ...['a', 'b', 'c'].map((k) => h.sq[k].show({ runTime: 0.9 })), h.right.show()]));
    ctx.scene.add(h.side.a, h.side.b, h.side.c);
    await ctx.play(AnimGroup([Write(h.area.a, { runTime: 0.5 }), Write(h.area.b, { runTime: 0.5 }), Write(h.area.c, { runTime: 0.5 }), w.show()]));
    const x0 = BA.x0, k = BA.k;
    const bars = (S.bars = { a: { pts: [[x0, BA.y.a]] }, b: { pts: [[x0, BA.y.b]] } });
    const ba = bar(x0, BA.y.a, 9 * k, K.gold), bb = bar(x0, BA.y.b, 16 * k, K.lav), bc = bar(x0, BA.y.c, 25 * k, K.violet);
    ba.addUpdater(() => { const [x, y] = bars.a.pts[0]; ba.pts = [[x, y - BA.h / 2], [x + 9 * k, y - BA.h / 2], [x + 9 * k, y + BA.h / 2], [x, y + BA.h / 2]]; });
    bb.addUpdater(() => { const [x, y] = bars.b.pts[0]; bb.pts = [[x, y - BA.h / 2], [x + 16 * k, y - BA.h / 2], [x + 16 * k, y + BA.h / 2], [x, y + BA.h / 2]]; });
    S.barMobs = [ba, bb, bc];
    await ctx.play(LaggedStart([FadeIn(ba, { runTime: 0.5 }), FadeIn(bb, { runTime: 0.5 }), FadeIn(bc, { runTime: 0.5 })], { lagRatio: 0.4 }));
    await ctx.play(Succession([slidePts(bars.a, 'pts', [[x0, BA.y.top]], 0.9), slidePts(bars.b, 'pts', [[x0 + 9 * k, BA.y.top]], 0.9)]));
    const sz = ctx.narrow ? 16 : 19;
    // on a phone the two rows sit too close for a label each: one sum goes under the bars
    S.barLabs = ctx.narrow ? [lab(ctx, `${gold('9')} + ${lav('16')} = ${violet('25')}`, [x0 + 12.5 * k, BA.y.c - BA.h / 2], 'below', { gap: 8, size: sz })]
      : [lab(ctx, `${gold('9')} + ${lav('16')}`, [x0 + 25 * k, BA.y.top], 'right', { gap: 10, size: sz }), lab(ctx, violet('25'), [x0 + 25 * k, BA.y.c], 'right', { gap: 10, size: sz })];
    await ctx.play(LaggedStart(S.barLabs.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([h.sq.c.flash({ runTime: 1 }), Indicate([ba, bb, bc], { scale: 1.04, runTime: 1 })]));
    await ctx.play(w.reveal('equal'));
    const g = S.compare || 'equal';
    if (!ctx.rebuilding) { await ctx.wait(1.2); tell(ctx, RESOLVE_SAY[g] || RESOLVE_SAY.equal, 'They\'re equal, every time.'); }
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `The Pythagorean Theorem: for any right triangle, ${THM_WORDS}, c²\u00a0=\u00a0a²\u00a0+\u00a0b².`,
    'The hypotenuse c is the side across from the right angle; a and b are the legs.',
    'Its converse: if c² = a² + b², the angle across from c is a right angle.',
  ];
  beat('takeaway', {
    learn: 'Keep these: in a right triangle, the hypotenuse\'s square equals the legs\' squares together. And when they\'re equal, the triangle is right.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'The Pythagorean Theorem (c² = a² + b² in a right triangle), that c is the hypotenuse, across from the right angle, and the converse (if c² = a² + b², the angle across from c is right).',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = listLines(ctx, KEEP);
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  const TE = PT.TEASE;
  beat('teaser', {
    learn: 'Next: a triangle of ocean where ships are said to vanish. Only its three sides are known. Is that enough to find its area?',
    teach: 'Next: Heron\'s Theorem',
    ask: 'Can the area of a triangle be found from its three sides alone?',
    answer: 'Yes; the next lesson\'s theorem (Heron\'s) does it, using the Pythagorean Theorem along the way.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, TE.box);
    const coast = ['florida', 'cuba', 'hispaniola', 'puertoRico'].map((k) => Poly(TE[k], { closed: k !== 'florida', stroke: K.muted, width: 1.5, fill: k === 'florida' ? 'none' : K.muted, fillOpacity: 0.15, z: 8 }));
    await ctx.play(LaggedStart(coast.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    const pts = [TE.miami, TE.bermuda, TE.sanJuan];
    const dots = pts.map((p) => new Dot(p, { r: 5, z: 14 }));
    const sz = ctx.narrow ? 14 : 16;
    const names = [Text('Florida', { at: TE.miami, align: 'right', dx: -10, dy: 12, size: sz, color: K.muted, z: 16 }), Text('Bermuda', { at: TE.bermuda, align: 'right', dx: -10, size: sz, color: K.muted, z: 16 }),
      Text('Puerto Rico', { at: TE.sanJuan, valign: 'top', dy: 14, size: sz, color: K.muted, z: 16 })];
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(names.map((n) => FadeIn(n, { runTime: 0.5 }))));
    const tri = Poly(pts, { closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    await ctx.play(Create(tri, { runTime: 1.4 }));
    await ctx.play(ShowPassingFlash(tri, { color: K.text, strokeWidth: 5, runTime: 1.2 }));
  });

  root.LESSON = { title: 'The Pythagorean Theorem', beats, tint: TINT };
})(window);
