// "Perimeters and Areas of Similar Polygons": the opening quote, then the beats, written for someone meeting the idea for the first
// time: every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the
// first real beat (diamonds) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold the larger figure's sides (the 90-foot diamond, △ABC, the big trapezoid, LING),
// pink the smaller figure's (the 60-foot diamond, △DEF, the small trapezoid, HURD), violet the perimeter ρ and its values (360,
// 240, 46, 115), teal the area α, its values (8,100, 3,600, 108, 270, 675) and the area fills, lavender the ratio of the sides
// (r, k, 2.5). White letters, the altitudes (dashed) and the 3-4-5 triangle; gray the bases, the tiling copies and the notes.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong. On a stage narrower than 700 px two
// figures side by side stack top to bottom.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const PA = root.PA, FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), vio = (s) => col(K.vio, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  const RHO = vio('\\rho'), ALPHA = teal('\\alpha');
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption)
  const PATTERNS = ['90', '60', '360', '240', '8,100', '3,600', '\\rho', '\\alpha', 'r', 'k', '46', '115', '108', '270', '675', '2.5', '1.5', '√2', 'LING', 'HURD'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TV = (p) => [p, K.vio], TT = (p) => [p, K.teal], TL = (p) => [p, K.lav, 'tex'];
  // the side ratios written as numbers (2.5, 1.5, √2) are lavender in words and formulas alike, as on screen
  const TN = (p) => [p, K.lav];
  const TRHO = [`\\rho`, K.vio, 'tex'], TALPHA = [`\\alpha`, K.teal, 'tex'];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the equation column beside a figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = o.width || (ctx.narrow ? 360 : 600);
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const flash = (mob, color = K.text) => ShowPassingFlash(mob, { color, strokeWidth: 7, runTime: 0.9 });
  const fmt = (v, dp = 2) => CH10.num(v, { dp });

  // ================================================================== the hook: two ball diamonds
  const diamondsAt = (ctx) => (ctx.narrow ? PA.DIAMONDS.narrow : PA.DIAMONDS.wide);
  // both diamonds, with their side labels (made once per visit, not yet on stage)
  const makeDiamonds = (ctx) => {
    const at = diamondsAt(ctx), d = {};
    d.ball = FIG.diamond(ctx, PA.diamond(at.ball, 6), K.gold, 'baseball');
    d.soft = FIG.diamond(ctx, PA.diamond(at.soft, 4), K.pink, 'softball');
    const lab = (dm, tex, color) => FIG.sideLabel(ctx, dm.corners[0], dm.corners[1], tex, dm.c, { color, gap: 10 });
    d.l90 = lab(d.ball, '90\\text{ ft}', K.gold);
    d.l60 = lab(d.soft, '60\\text{ ft}', K.pink);
    d.box = at.box;
    return d;
  };
  // the words inside a diamond, a row under its name
  const inside = (ctx, dm, tex, color, row = 1) => FIG.wlab(tex, dm.c, { size: ctx.narrow ? 14 : 17, color, dy: (row * 22 - 14) * ctx.uiScale });

  beat('diamonds', {
    learn: 'Baseball began in the 1830s; softball about 50 years later. Both use a square "diamond": 90-foot sides in baseball, 60 in softball.',
    teach: 'Watch the two diamonds draw on.',
    ask: 'What shapes are baseball and softball played on, and how long are their sides?',
    answer: 'Both are played on a square called a diamond: a baseball diamond has sides of 90 feet, a softball diamond sides of 60 feet. Baseball has been played since the 1830s; softball came about 50 years later.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx, [TG('90'), TP('60')]);
    ctx.say();
    const d = (S.dia = makeDiamonds(ctx));
    camNow(ctx, d.box);
    await ctx.play(d.ball.show(1.2));
    await ctx.play(Write(d.l90, { runTime: 0.5 }));
    await ctx.play(d.soft.show(1));
    await ctx.play(Write(d.l60, { runTime: 0.5 }));
  });

  beat('run', {
    learn: 'To score, a runner circles all four bases: the perimeter. That\'s 4 · 90 = 360 feet in baseball and 4 · 60 = 240 feet in softball.',
    teach: 'Watch the runners circle the bases.',
    ask: 'How far does a runner go to score in each game?',
    answer: 'All the way around the diamond, its perimeter: 4 · 90 = 360 feet in baseball and 4 · 60 = 240 feet in softball.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('360'), TV('240')]);
    ctx.say();
    const d = S.dia;
    S.run = { t: 0 };
    // each runner goes round just inside its diamond, leaving a violet trail
    const path = (dm) => dm.corners.map((p) => PA.lerp(dm.c, p, 0.88));
    const trail = (dm) => FIG.live(() => {
      const P = path(dm), n = 48, out = [];
      for (let i = 0; i <= n; i++) out.push(PA.around(P, S.run.t * i / n));
      return out;
    }, { stroke: K.vio, width: 2.5, z: 5 });
    const runner = (dm) => FIG.dot(() => PA.around(path(dm), S.run.t), { r: 5, z: 16 });
    S.trails = [trail(d.ball), trail(d.soft)];
    S.runners = [runner(d.ball), runner(d.soft)];
    await ctx.play(AnimGroup([...S.trails.map((m) => FadeIn(m, { runTime: 0.1 })), ...S.runners.map((m) => FadeIn(m, { runTime: 0.3 }))]));
    await ctx.play(E.tween(S.run, { t: 0.9999 }, { runTime: 3 }));
    S.lRun = [inside(ctx, d.ball, '360\\text{ ft}', K.vio), inside(ctx, d.soft, '240\\text{ ft}', K.vio)];
    await ctx.play(AnimGroup([fadeOf(S.runners, 0.4), ...S.lRun.map((m) => Write(m, { runTime: 0.6 }))]));
  });

  beat('ratio-sides', {
    learn: 'Compare the two runs by dividing. Each run is 4 sides, so the 4s cancel: the runs have the same ratio as the sides, $\\tfrac{90}{60}$.',
    teach: 'Watch the 4s cancel.',
    ask: 'How does the ratio of the runs compare with the ratio of the sides?',
    answer: 'They are equal: 360/240 = (4 · 90)/(4 · 60) = 90/60, because each run is 4 sides and the 4s cancel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('90'), TP('60')]);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, S.dia.box, eq.inset(), 0.6));
    await ctx.play(eq.add(`\\dfrac{${vio('360')}}{${vio('240')}} = \\dfrac{4 \\cdot ${gold('90')}}{4 \\cdot ${pink('60')}}`, { id: 'runs' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('runs', `\\dfrac{${vio('360')}}{${vio('240')}} = \\dfrac{${gold('90')}}{${pink('60')}}`, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Indicate(S.dia.l90, { scale: 1.3, runTime: 0.8 }), Indicate(S.dia.l60, { scale: 1.3, runTime: 0.8 })]));
  });

  beat('squares-similar', {
    learn: 'Both diamonds are squares: all their corners are right angles, and every pair of matching sides has ratio $\\tfrac{90}{60}$. So the squares are similar.',
    teach: 'Watch the corners and sides light up.',
    ask: 'Why are the two diamonds similar polygons?',
    answer: 'Their corresponding angles are all equal (every corner of a square is a right angle) and their corresponding sides are proportional (every pair has ratio 90/60). That is the definition of similar polygons; any two squares are similar.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('90'), TP('60')]);
    ctx.say();
    const d = S.dia;
    // the gray bases and home plates sit on the corners: they step aside while the right-angle marks are shown
    S.baseMarks = [d.ball.bases, d.ball.home, d.soft.bases, d.soft.home].flat();
    await ctx.play(fadeOf([S.trails, S.lRun, S.baseMarks], 0.5));
    const sq = (dm, color) => dm.corners.map((v, i) => AN.arc(ctx.scene, v, dm.corners[(i + 3) % 4], dm.corners[(i + 1) % 4], { color, rpx: ctx.narrow ? 11 : 14, width: 1.8, label: '', z: 9 }));
    S.rightMarks = [...sq(d.ball, K.text), ...sq(d.soft, K.text)];
    await ctx.play(LaggedStart(S.rightMarks.map((m) => m.show()), { lagRatio: 0.12 }));
    await ctx.play(AnimGroup([flash(d.ball.edge, K.gold), flash(d.soft.edge, K.pink)]));
  });

  const AREA_OPTS = [{ id: 'a15', text: '1.5 times' }, { id: 'a225', text: '2.25 times' }, { id: 'a3', text: '3 times' }];
  beat('area-guess', {
    learn: 'Their sides have ratio $\\tfrac{90}{60} = 1.5$. The baseball diamond\'s area is how many times the softball diamond\'s? Tap 1.5, 2.25 or 3 times below.',
    teach: 'Tap 1.5, 2.25 or 3 times below.',
    ask: 'The sides have ratio 90/60 = 1.5. How many times the softball diamond\'s area is the baseball diamond\'s area?',
    answer: 'Held until the end: 2.25 times. The areas are 8,100 and 3,600 square feet, and 8,100/3,600 = (90/60)² = 1.5² = 2.25.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('90'), TP('60'), TL('1.5')]);
    ctx.say();
    const d = S.dia, eq = S.eqs;
    await ctx.play(AnimGroup([...S.rightMarks.map((m) => m.hide()), ...S.baseMarks.map((m) => FadeIn(m, { runTime: 0.4 })), d.ball.showFill(), d.soft.showFill()]));
    await ctx.play(eq.add(`\\dfrac{${gold('90')}}{${pink('60')}} = ${lav('1.5')}`, { id: 'r15' }).anim);
    const w = (S.opts = options(ctx, AREA_OPTS));
    await ctx.play(cam(ctx, d.box, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.areaGuess = await ctx.ask(w, { default: 'a225' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.play(AnimGroup([Indicate(d.ball.fill, { scale: 1.04, runTime: 0.8 }), Indicate(d.soft.fill, { scale: 1.04, runTime: 0.8 })]));
    await ctx.wait(1);
  });

  // ================================================================== the simplest case: doubled sides
  beat('simplest', {
    learn: 'Simplest case first: double a square\'s sides. The big square holds two rows of two small ones, so doubled sides give 4 times the area.',
    teach: 'Watch four copies fill the big square.',
    ask: 'When a square\'s sides are doubled, what happens to its area?',
    answer: 'It is multiplied by 4: the big square holds two rows of two copies of the small one, 2 · 2 = 4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, PA.SQ.box);
    const sq = (pts, color) => E.Poly(pts, { closed: true, stroke: color, width: 2.5, z: 8 });
    S.sqSmall = sq(PA.SQ.small, K.pink);
    S.sqBig = sq(PA.SQ.big, K.gold);
    await ctx.play(LaggedStart([Create(S.sqSmall, { runTime: 0.7 }), Create(S.sqBig, { runTime: 1 })], { lagRatio: 0.5 }));
    // a gray tick at the middle of each of the big square's bottom and left sides: each is two small sides
    const tick = (p, q) => FIG.live([p, q], { stroke: K.muted, width: 2, z: 9 });
    S.sqTicks = [tick([4.5, -0.15], [4.5, 0.15]), tick([2.85, 1.5], [3.15, 1.5])];
    await ctx.play(AnimGroup(S.sqTicks.map((m) => Create(m, { runTime: 0.4 }))));
    S.copies = PA.SQ.slots.map(() => {
      const st = { x: 0, y: 0 };
      const m = FIG.live(() => PA.SQ.small.map((p) => [p[0] + st.x, p[1] + st.y]), { closed: true, stroke: K.muted, width: 1.6, fill: K.teal, fillOpacity: 0.18, z: 6 });
      return { st, m };
    });
    await ctx.play(AnimGroup(S.copies.map((c) => FadeIn(c.m, { runTime: 0.3 }))));
    await ctx.play(LaggedStart(S.copies.map((c, i) => E.tween(c.st, { x: PA.SQ.slots[i][0], y: PA.SQ.slots[i][1] }, { runTime: 0.9 })), { lagRatio: 0.45 }));
    // count the copies in reading order: 1 and 2 on the top row, 3 and 4 below
    const centers = [[3.75, 2.25], [5.25, 2.25], [3.75, 0.75], [5.25, 0.75]];
    S.sqCount = centers.map((c, i) => FIG.wlab(String(i + 1), c, { size: ctx.narrow ? 20 : 26, color: K.text }));
    await ctx.play(LaggedStart(S.sqCount.map((m) => Write(m, { runTime: 0.35 })), { lagRatio: 0.6 }));
  });

  // ================================================================== the triangle grown k times: live
  const X = PA.EXP;
  const xP = {
    D: () => X.D, E: () => X.E, F: () => S.F,
    A: () => [0, 0], B: () => [2 * S.k, 0], C: () => [S.F[0] * S.k, S.F[1] * S.k],
  };
  const ratios = () => {
    const small = [X.D, X.E, S.F], big = [xP.A(), xP.B(), xP.C()];
    return { p: PA.perim(big) / PA.perim(small), a: PA.area(big) / PA.area(small) };
  };
  const rayDeg = () => Math.atan2(S.F[1], S.F[0]) * 180 / Math.PI;
  const makeGrow = (ctx) => {
    const g = {};
    g.abcFill = FIG.region([xP.A, xP.B, xP.C], K.teal, 0.1, 2);
    g.defFill = FIG.region([xP.D, xP.E, xP.F], K.teal, 0.16, 3);
    g.abc = FIG.live([xP.A, xP.B, xP.C], { closed: true, stroke: K.gold, width: 2.5, z: 7 });
    g.def = FIG.live([xP.D, xP.E, xP.F], { closed: true, stroke: K.pink, width: 2.5, z: 8 });
    g.tiles = FIG.tiling(9, () => {
      const k = S.k, n = Math.round(k);
      if (Math.abs(k - n) > 1e-6 || n < 2) return null;
      const t = PA.tiles(X.E, S.F, n);
      return [...t.up, ...t.down];
    });
    g.names = {
      AD: FIG.name(ctx, xP.A, 'A,\\,D', 225),
      E: FIG.name(ctx, xP.E, 'E', 270),
      B: FIG.name(ctx, xP.B, 'B', 300),
      F: FIG.name(ctx, xP.F, 'F', () => rayDeg() + 90),
      C: FIG.name(ctx, xP.C, 'C', () => rayDeg() + 40),
    };
    return g;
  };
  const growRows = () => [
    { id: 'k', tex: lav('k'), value: () => S.k, dp: 2 },
    { id: 'p', tex: `\\dfrac{${RHO}\\triangle ABC}{${RHO}\\triangle DEF}`, value: () => ratios().p, dp: 2 },
    { id: 'a', tex: `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF}`, value: () => ratios().a, dp: 2 },
  ];

  beat('scale-setup', {
    learn: 'Now triangles. Pink △DEF grows from D into gold △ABC: same angles, each side $k$ times as long, so △ABC ∼ △DEF. Here $k = 1.5$.',
    teach: 'Watch △DEF grow into △ABC.',
    ask: 'How is △ABC made from △DEF, and what is k?',
    answer: '△ABC is △DEF grown from the corner D (which is also A): every side of △ABC is k times as long as the matching side of △DEF. Here k = 1.5, so the two triangles are similar with sides in the ratio k.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('k'), TL('1.5')]);
    await wipe(ctx);
    ctx.say();
    S.F = X.F0.slice(); S.k = 1;
    const g = (S.grow = makeGrow(ctx));
    const ro = (S.ro = CH10.readout(ctx.scene, [growRows()[0]], { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' }));
    camNow(ctx, X.box, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(AnimGroup([Create(g.def, { runTime: 0.8 }), FadeIn(g.defFill, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(['AD', 'E', 'F'].map((k) => Write(g.names[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    ctx.scene.add(...g.tiles.mobs);
    await ctx.play(AnimGroup([FadeIn(g.abc, { runTime: 0.3 }), FadeIn(g.abcFill, { runTime: 0.3 }), ro.show()]));
    await ctx.play(E.tween(S, { k: X.k0 }, { runTime: 1.6 }));
    await ctx.play(AnimGroup(['B', 'C'].map((k) => Write(g.names[k], { runTime: 0.4 }))));
    await ctx.play(ro.flash('k'));
  });

  const dot = (on) => (on ? '●' : '○');
  const steps = (s) => `${dot(s.whole)} k = 2 or 3     ${dot(s.another)} one more k     ${dot(s.reshape)} reshape`;
  const exploreState = () => {
    const seen = S.seen || [];
    return { whole: seen.some((k) => Math.abs(k - 2) < 1e-6 || Math.abs(k - 3) < 1e-6), another: seen.length >= 2, reshape: !!S.reshaped };
  };
  const exploreDone = () => { const s = exploreState(); return s.whole && s.another && s.reshape; };
  const DONE_SAY = 'Every time, the perimeters\' ratio was $k$ and the areas\' ratio $k^2$. At $k = 2$, 4 gray copies of △DEF fill △ABC: 2 · 2. At $k = 3$, 9: 3 · 3.';
  beat('scale-explore', {
    learn: 'Drag the white dot at B to $k$ = 2 or 3, then to one more $k$, and drag the dot at F to reshape. Watch the $\\rho$ and $\\alpha$ ratios in the readout.',
    teach: 'Drag the white dots at B and F.',
    ask: 'As k and the shape change, how do the perimeters\' ratio and the areas\' ratio compare with k?',
    answer: 'The perimeters\' ratio always equals k, and the areas\' ratio always equals k², whatever the shape. At k = 2, four copies of △DEF tile △ABC; at k = 3, nine.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('k'), TRHO, TALPHA]);
    ctx.say();
    const n = ctx.narrow, ro = S.ro;
    S.seen = []; S.reshaped = false;
    S.counter = T(steps(exploreState()), counterAt(ctx), { size: n ? 13 : 16, color: K.muted });
    const rows = growRows();
    await ctx.play(AnimGroup([ro.add(rows[1]), ro.add(rows[2]), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.play(cam(ctx, X.box, ins(ro.inset(), counterIns(ctx)), 0.5));
    const proj = CH10.onSegment(X.track[0], X.track[1], { snapT: 0.125 });
    const hB = (S.hB = CH10.handle(ctx.scene, xP.B(), { id: 'B', project: proj, valueText: (p) => `k = ${fmt(PA.kOf(p))}` }));
    const hF = (S.hF = CH10.handle(ctx.scene, S.F.slice(), { id: 'F', bounds: X.Fbounds, snap: 0.05, valueText: (p) => `F at ${fmt(p[0], 1)}, ${fmt(p[1], 1)}` }));
    let told = false;
    const update = () => {
      S.counter.setContent(steps(exploreState()));
      ctx.store.k = S.k; ctx.store.F = S.F.slice(); ctx.store.seen = S.seen.slice(); ctx.store.reshaped = S.reshaped;
      if (exploreDone() && !told) {
        told = true;
        try {
          paint(ctx, [TL('k')]);
          ctx.say(DONE_SAY, 'Perimeters: ratio k. Areas: ratio k².');
        } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    hB.on('change', (v) => { S.k = PA.kOf(v.p); ctx.scene.requestRender(); });
    hF.on('change', (v) => { S.F = v.p.slice(); ctx.scene.requestRender(); });
    hB.on('release', () => {
      const last = hB.releases[hB.releases.length - 1];
      if (last && last.moved !== false && !S.seen.some((k) => Math.abs(k - S.k) < 1e-6) && Math.abs(S.k - X.k0) > 1e-6) S.seen.push(S.k);
      update();
    });
    hF.on('release', () => {
      if (PA.dist(S.F, X.F0) >= 0.3) S.reshaped = true;
      update();
    });
    if (ctx.rebuilding) {
      if (ctx.store.F) { S.F = ctx.store.F.slice(); hF.setDraft(S.F); }
      if (ctx.store.k) { S.k = ctx.store.k; hB.setDraft(xP.B()); }
      S.seen = (ctx.store.seen || []).slice(); S.reshaped = !!ctx.store.reshaped;
      S.counter.setContent(steps(exploreState()));
      if (exploreDone()) { paint(ctx, [TL('k')]); ctx.say(DONE_SAY, 'Perimeters: ratio k. Areas: ratio k².'); }
      hB.lock(); hF.lock();
      return;
    }
    await ctx.play(AnimGroup([hB.show(), hF.show()]));
    await ctx.explore({ done: exploreDone, progress: () => { const s = exploreState(); return [s.whole, s.another, s.reshape].filter(Boolean).length; } });
    hB.lock(); hF.lock();
    await moveOn(ctx);
  });

  const PERIM_CARD = { name: 'Perimeter Ratio Theorem', text: 'For two similar polygons, the ratio of their perimeters equals the ratio of their corresponding sides.' };
  const AREA_CARD = { name: 'Area Ratio Theorem', text: 'For two similar polygons, the ratio of their areas equals the square of the ratio of their corresponding sides.' };
  beat('perimeter-theorem', {
    learn: 'The perimeters\' ratio always equaled $k$, the sides\' ratio. That is the *Perimeter Ratio Theorem*, and it holds for any two similar polygons.',
    teach: 'Read the theorem card.',
    ask: 'What does the Perimeter Ratio Theorem say?',
    answer: 'For two similar polygons, the ratio of their perimeters equals the ratio of their corresponding sides: grow the sides k times and the perimeter grows k times.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('k')]);
    ctx.say();
    S.lastK = S.k;
    const c = (S.card = cardOf(ctx, PERIM_CARD.name, PERIM_CARD.text));
    await ctx.play(AnimGroup([fadeOf([S.hB.mobs, S.hF.mobs, S.counter], 0.4)]));
    await ctx.play(cam(ctx, X.box, ins(S.ro.inset(), c.inset()), 0.6));
    await ctx.play(AnimGroup([S.ro.flash('k'), S.ro.flash('p')]));
    await ctx.play(c.show());
  });

  // ================================================================== why the perimeters go with r
  const PF = PA.PROOF;
  const proofPts = (narrow) => {
    const sh = narrow ? PF.narrowShift : [0, 0], m = (p) => PA.add(p, sh);
    return { A: PF.A, B: PF.B, C: PF.C, G: PF.G, D: m(PF.D), E: m(PF.E), F: m(PF.F), H: m(PF.H) };
  };
  const proofBox = (ctx) => (ctx.narrow ? PF.narrowBox : PF.box);
  const makeProof = (ctx) => {
    const f = {}, P = (f.P = proofPts(ctx.narrow)), sc = ctx.scene;
    const tri = (ids, color) => CH10.poly(sc, ids.map((id) => ({ id, p: P[id] })), { color, width: 2.5, names: false, z: 7 });
    f.abc = tri(['A', 'B', 'C'], K.gold); f.def = tri(['D', 'E', 'F'], K.pink);
    const nm = (id, deg) => FIG.name(ctx, P[id], id, deg);
    f.names = { A: nm('A', 90), B: nm('B', 225), C: nm('C', 315), D: nm('D', 90), E: nm('E', 225), F: nm('F', 315), G: nm('G', 160), H: nm('H', 160) };
    f.CG = FIG.live([P.C, P.G], { stroke: K.text, width: 2, dash: '6 5', z: 9 });
    f.FH = FIG.live([P.F, P.H], { stroke: K.text, width: 2, dash: '6 5', z: 9 });
    const r = ctx.narrow ? 9 : 12;
    f.rG = AN.arc(sc, P.G, P.C, P.A, { color: K.text, rpx: r, width: 1.6, label: '', z: 10 });
    f.rH = AN.arc(sc, P.H, P.F, P.D, { color: K.text, rpx: r, width: 1.6, label: '', z: 10 });
    f.dG = FIG.dot(P.G); f.dH = FIG.dot(P.H);
    return f;
  };
  const showTris = (f, rt = 0.8) => AnimGroup([f.abc.show({ runTime: rt }), f.def.show({ runTime: rt }),
    ...['A', 'B', 'C', 'D', 'E', 'F'].map((k) => Write(f.names[k], { runTime: 0.4 }))]);

  beat('perim-setup', {
    learn: 'Why? Similar triangles △ABC ∼ △DEF have proportional sides: all three side ratios are one number. Call it $r$, as $k$ was in the drag.',
    teach: 'Read the three ratios equal to r.',
    ask: 'In similar triangles △ABC ∼ △DEF, what is r?',
    answer: 'The common value of the three side ratios: AB/DE = BC/EF = CA/FD = r. Similar polygons have proportional corresponding sides, so the three ratios are one number (here 1.6).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r'), TL('k')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { width: 420 }));
    camNow(ctx, proofBox(ctx), eq.inset());
    const f = (S.pf = makeProof(ctx));
    await ctx.play(showTris(f));
    await ctx.play(eq.add('\\triangle ABC \\sim \\triangle DEF', { id: 'sim' }).anim);
    await ctx.play(eq.add(`\\dfrac{AB}{DE} = \\dfrac{BC}{EF} = \\dfrac{CA}{FD} = ${lav('r')}`, { id: 'rat' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.play(LaggedStart([['AB', 'DE'], ['BC', 'EF'], ['CA', 'FD']].map(([a, b]) => AnimGroup([
      flash(f.abc.side(a).line, K.gold), flash(f.def.side(b).line, K.pink)])), { lagRatio: 0.6 }));
  });

  beat('perim-times', {
    learn: 'Multiply both sides of $\\tfrac{AB}{DE} = r$ by DE: $AB = r \\cdot DE$. In the same way, $BC = r \\cdot EF$ and $CA = r \\cdot FD$.',
    teach: 'Watch DE cross the equals sign.',
    ask: 'How do we get AB = r · DE from AB/DE = r?',
    answer: 'Multiply both sides by DE (the multiplication property of equality). The same step gives BC = r · EF and CA = r · FD.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r')]);
    ctx.say();
    const eq = S.eqs, f = S.pf;
    await ctx.play(eq.remove('sim'));
    await ctx.play(eq.add(`\\dfrac{AB}{DE} = ${lav('r')}`, { id: 't1' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('t1', `AB = ${lav('r')} \\cdot DE`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([flash(f.abc.side('AB').line, K.gold), flash(f.def.side('DE').line, K.pink)]));
    await ctx.play(eq.add(`BC = ${lav('r')} \\cdot EF`, { id: 't2' }).anim);
    await ctx.play(eq.add(`CA = ${lav('r')} \\cdot FD`, { id: 't3' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
  });

  beat('perim-add', {
    learn: 'A perimeter is the sum of the sides: $\\rho\\triangle ABC = AB + BC + CA$. Now substitute the three products for AB, BC and CA.',
    teach: 'Watch the three products move in.',
    ask: 'What is ρ△ABC in terms of the sides of △DEF?',
    answer: 'ρ△ABC = AB + BC + CA, and substituting AB = r · DE, BC = r · EF and CA = r · FD gives ρ△ABC = r · DE + r · EF + r · FD.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TRHO]);
    ctx.say();
    const eq = S.eqs, f = S.pf;
    await ctx.play(eq.remove('rat'));
    await ctx.play(eq.add(`${RHO}\\triangle ABC = AB + BC + CA`, { id: 'P' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.play(f.abc.flash());
    // on a phone the long line takes two rows, so it keeps its full size
    const sum = ctx.narrow
      ? `\\begin{aligned}${RHO}\\triangle ABC &= ${lav('r')} \\cdot DE + ${lav('r')} \\cdot EF\\\\ &\\quad + ${lav('r')} \\cdot FD\\end{aligned}`
      : `${RHO}\\triangle ABC = ${lav('r')} \\cdot DE + ${lav('r')} \\cdot EF + ${lav('r')} \\cdot FD`;
    await ctx.play(eq.replace('P', sum, {
      extra: ['t1', 't2', 't3'],
      key: [['AB', null], ['BC', null], ['CA', null], [null, 'r \\cdot DE'], [null, 'r \\cdot EF'], [null, 'r \\cdot FD']], runTime: 1.5,
    }));
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));   // the two-row line on a phone needs room
  });

  beat('perim-factor', {
    learn: 'Every term has the factor $r$, so the distributive property, read backward, puts $r$ once in front of a bracket.',
    teach: 'Watch r move out front.',
    ask: 'How does r · DE + r · EF + r · FD become r(DE + EF + FD)?',
    answer: 'Each term has the factor r; the distributive property, read backward, writes the sum as r times (DE + EF + FD).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r'), TRHO]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([eq.remove('t1'), eq.remove('t2'), eq.remove('t3')]));
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('P', `${RHO}\\triangle ABC = ${lav('r')}(DE + EF + FD)`, { runTime: 1.4 }));
  });

  beat('perim-sub', {
    learn: 'But DE + EF + FD is the perimeter of △DEF. So $\\rho\\triangle ABC = r \\cdot \\rho\\triangle DEF$; dividing, $\\tfrac{\\rho\\triangle ABC}{\\rho\\triangle DEF} = r$.',
    teach: 'Watch the bracket become ρ△DEF.',
    ask: 'Why is ρ△ABC / ρ△DEF = r?',
    answer: 'DE + EF + FD is the perimeter of △DEF, so by substitution ρ△ABC = r · ρ△DEF; dividing both sides by ρ△DEF gives ρ△ABC / ρ△DEF = r, the ratio of the sides.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r'), TRHO]);
    ctx.say();
    const eq = S.eqs, f = S.pf;
    await ctx.play(eq.note(`DE + EF + FD = ${RHO}\\triangle DEF`, { id: 'nd', near: 'P' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.play(f.def.flash());
    await ctx.play(eq.replace('P', `${RHO}\\triangle ABC = ${lav('r')} \\cdot ${RHO}\\triangle DEF`, {
      extra: ['nd'], key: [['(DE + EF + FD)', null], [null, '\\rho\\triangle DEF']], runTime: 1.4,
    }));
    await ctx.play(eq.remove('nd'));
    await ctx.play(eq.add(`\\dfrac{${RHO}\\triangle ABC}{${RHO}\\triangle DEF} = ${lav('r')}`, { id: 'P2' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
  });

  // ================================================================== why the areas go with r²
  beat('area-theorem', {
    learn: 'And the areas\' ratio was always $k^2$, the square of the sides\' ratio. That is the *Area Ratio Theorem*, again for any similar polygons.',
    teach: 'Read the theorem card.',
    ask: 'What does the Area Ratio Theorem say?',
    answer: 'For two similar polygons, the ratio of their areas equals the square of the ratio of their corresponding sides: grow the sides k times and the area grows k² times.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('k')]);
    ctx.say();
    const k = S.lastK || X.k0;
    const ro = (S.ro2 = CH10.readout(ctx.scene, [
      { id: 'k', tex: `${gray('\\text{last }')}${lav('k')}`, value: k, dp: 2 },
      { id: 'a', tex: `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF}`, value: k * k, dp: 2 },
    ], { size: ctx.narrow ? 16 : 19, place: 'top' }));
    const c = (S.card = cardOf(ctx, AREA_CARD.name, AREA_CARD.text));
    await ctx.play(AnimGroup([S.eqs.clear(), S.pf.abc.fill(K.teal, { opacity: 0.18 }), S.pf.def.fill(K.teal, { opacity: 0.22 })]));
    await ctx.play(AnimGroup([cam(ctx, proofBox(ctx), ins(ro.inset(), c.inset()), 0.6), ro.show()]));
    await ctx.play(ro.flash('a'));
    await ctx.play(c.show());
  });

  beat('area-need', {
    learn: 'Why the square? A triangle\'s area is ½ · base · altitude. The bases AB and DE have ratio $r$. What about the altitudes to them?',
    teach: 'Watch the bases, then the altitudes.',
    ask: 'An area is ½ · base · altitude. We know the bases AB and DE have ratio r. What else do we need?',
    answer: 'The ratio of the altitudes to those bases, CG and FH. Areas use both a base and an altitude, so we need both ratios.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r')]);
    ctx.say();
    const f = S.pf, eq = (S.eqs = eqsOf(ctx, { width: 420 }));
    await ctx.play(AnimGroup([S.card.hide(), S.ro2.hide()]));
    await ctx.play(eq.add(`\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF} = \\;?`, { id: 'A0', color: K.muted }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.6));
    await ctx.play(AnimGroup([flash(f.abc.side('AB').line, K.gold), flash(f.def.side('DE').line, K.pink)]));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([Create(f.CG, { runTime: 0.8 }), Create(f.FH, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([f.rG.show(), f.rH.show(), FadeIn(f.dG, { runTime: 0.3 }), FadeIn(f.dH, { runTime: 0.3 }), Write(f.names.G, { runTime: 0.4 }), Write(f.names.H, { runTime: 0.4 })]));
  });

  const ALT_OPTS = [{ id: 'same', text: 'Ratio r' }, { id: 'eq', text: 'They\'re equal' }, { id: 'sq', text: 'Ratio r²' }];
  const ALT_SAY = {
    same: ['Ratio $r$. The Corresponding Altitudes Theorem: matching altitudes of similar triangles have the ratio of matching sides.', [TL('r')]],
    eq: ['△ABC is taller too: $\\tfrac{CG}{FH} = \\tfrac{AB}{DE} = r$, by the Corresponding Altitudes Theorem.', [TL('r')]],
    sq: ['$r^2$ is what we hope to find for the areas. An altitude is a length: by the Corresponding Altitudes Theorem, $\\tfrac{CG}{FH} = r$.', [TL('r')]],
  };
  beat('area-idea', {
    learn: 'The altitudes CG and FH are drawn dashed, each meeting its base at a right angle. How does CG compare with FH? Tap a box below.',
    teach: 'Tap ratio r, equal or ratio r² below.',
    ask: 'CG and FH are matching altitudes in the two similar triangles. How do their lengths compare?',
    answer: 'CG/FH = AB/DE = r, by the Corresponding Altitudes Theorem: in similar triangles, corresponding altitudes have the same ratio as corresponding sides.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const f = S.pf, eq = S.eqs;
    await ctx.play(AnimGroup([flash(f.CG), flash(f.FH)]));
    const w = (S.opts = options(ctx, ALT_OPTS));
    await ctx.play(cam(ctx, proofBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    const a = ALT_SAY[g] || ALT_SAY.same;
    paint(ctx, a[1]);
    ctx.say(a[0], 'Same ratio as the sides: r.');
    await ctx.play(w.reveal('same'));
    await ctx.play(eq.add('\\dfrac{CG}{FH} = \\dfrac{AB}{DE}', { id: 'alt' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.wait(1);
  });

  const HALF = '\\tfrac12';
  beat('area-divide', {
    learn: '△ABC\'s area is ½ · AB · CG, and △DEF\'s is ½ · DE · FH. To compare them, divide the first by the second.',
    teach: 'Watch the two area formulas merge.',
    ask: 'What is α△ABC / α△DEF, written with the bases and altitudes?',
    answer: 'α△ABC = ½ · AB · CG and α△DEF = ½ · DE · FH, so α△ABC / α△DEF = (½ · AB · CG)/(½ · DE · FH).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([S.opts.hide(), eq.remove('A0')]));
    await ctx.play(eq.add(`${ALPHA}\\triangle ABC = ${HALF} \\cdot AB \\cdot CG`, { id: 'fA' }).anim);
    await ctx.play(eq.add(`${ALPHA}\\triangle DEF = ${HALF} \\cdot DE \\cdot FH`, { id: 'fD' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.5));
    await ctx.wait(0.4);
    await ctx.play(eq.merge(['fA', 'fD'], `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF} = \\dfrac{${HALF} \\cdot AB \\cdot CG}{${HALF} \\cdot DE \\cdot FH}`, { id: 'A1', runTime: 1.4 }));
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
  });

  beat('area-cancel', {
    learn: 'The ½s cancel, and what is left splits into two ratios: $\\tfrac{AB}{DE}$ times $\\tfrac{CG}{FH}$.',
    teach: 'Watch the ½s cancel.',
    ask: 'What is left of (½ · AB · CG)/(½ · DE · FH) once the ½s cancel?',
    answer: '(AB · CG)/(DE · FH), which is the product of two ratios: (AB/DE) · (CG/FH).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eqs;
    await ctx.wait(0.3);
    await ctx.play(eq.replace('A1', `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF} = \\dfrac{AB}{DE} \\cdot \\dfrac{CG}{FH}`, { runTime: 1.4 }));
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
  });

  beat('area-swap', {
    learn: 'The Corresponding Altitudes Theorem says $\\tfrac{CG}{FH} = \\tfrac{AB}{DE}$, so $\\tfrac{AB}{DE}$ can take the place of $\\tfrac{CG}{FH}$.',
    teach: 'Watch AB/DE replace CG/FH.',
    ask: 'Why may we put AB/DE in place of CG/FH?',
    answer: 'The two ratios are equal by the Corresponding Altitudes Theorem, so the substitution property lets either replace the other.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eqs, f = S.pf;
    await ctx.play(AnimGroup([flash(f.CG), flash(f.FH)]));
    await ctx.play(eq.replace('A1', `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF} = \\dfrac{AB}{DE} \\cdot \\dfrac{AB}{DE}`, {
      extra: ['alt'], key: [['\\dfrac{AB}{DE}', '\\dfrac{AB}{DE}'], ['\\dfrac{CG}{FH}', null], [null, '\\dfrac{AB}{DE}']], runTime: 1.4,
    }));
  });

  beat('area-sq', {
    learn: 'A number times itself is its square: $\\tfrac{\\alpha\\triangle ABC}{\\alpha\\triangle DEF} = \\left(\\tfrac{AB}{DE}\\right)^2 = r^2$. That proves the Area Ratio Theorem.',
    teach: 'Watch the product become a square.',
    ask: 'How does (AB/DE) · (AB/DE) become r²?',
    answer: 'A number multiplied by itself is its square, so (AB/DE) · (AB/DE) = (AB/DE)², and AB/DE = r, so the areas have ratio r².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r'), TALPHA]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('alt'));
    await ctx.play(eq.replace('A1', `\\dfrac{${ALPHA}\\triangle ABC}{${ALPHA}\\triangle DEF} = \\Bigl(\\dfrac{AB}{DE}\\Bigr)^2`, { runTime: 1.3 }));
    await ctx.play(eq.add(`\\phantom{\\dfrac{A}{A}} = ${lav('r')}^2`, { id: 'A2' }).anim);
    await ctx.play(cam(ctx, proofBox(ctx), eq.inset(), 0.4));
    await ctx.play(AnimGroup([S.pf.abc.flash(), S.pf.def.flash()]));
  });

  // ================================================================== the confession: only triangles were proved
  const pentAt = (ctx) => (ctx.narrow
    ? { small: PA.PENT.map((p) => [0.7 + 0.6 * p[0], 4.3 + 0.6 * p[1]]), big: PA.PENT.map((p) => [p[0], p[1] - 0.2]), q: [1.6, 3.55], box: [-0.6, -0.8, 3.6, 6.6] }
    : { small: PA.PENT.map((p) => [0.6 * p[0], 0.6 + 0.6 * p[1]]), big: PA.PENT.map((p) => [4.6 + p[0], p[1]]), q: [3.0, 1.5], box: [-0.6, -0.6, 8.2, 3.6] });
  beat('confess', {
    learn: 'I have to confess: we proved both theorems only for triangles. They do hold for every pair of similar polygons, but that proof is longer.',
    teach: 'Watch the two pentagons appear.',
    ask: 'What did the two proofs actually cover?',
    answer: 'Only triangles. Both theorems are true for any two similar polygons (pentagons, hexagons, ...), but that longer proof is skipped here.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const at = pentAt(ctx);
    camNow(ctx, at.box);
    const pent = (pts, color) => E.Poly(pts, { closed: true, stroke: color, width: 2.5, fill: K.teal, fillOpacity: 0.15, z: 7 });
    S.pents = [pent(at.small, K.pink), pent(at.big, K.gold)];
    S.pq = FIG.wlab('?', at.q, { size: ctx.narrow ? 30 : 38, color: K.muted });
    await ctx.play(LaggedStart(S.pents.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
    await ctx.play(Write(S.pq, { runTime: 0.5 }));
    await ctx.play(Indicate(S.pq, { scale: 1.3, runTime: 0.8 }));
  });

  // ================================================================== the trapezoid
  const TR = PA.TRAP;
  const trapAt = (ctx) => (ctx.narrow
    ? { small: PA.shift(TR.small, TR.narrowShift), big: TR.big, box: TR.narrowBox }
    : { small: TR.small, big: TR.big, box: TR.box });
  const makeTrap = (ctx) => {
    const at = trapAt(ctx), t = { at }, sc = ctx.scene;
    const poly = (pts, color) => CH10.poly(sc, pts.map((p, i) => ({ id: 'abcd'[i], p })), { color, width: 2.5, names: false, fill: null, z: 7 });
    t.small = poly(at.small, K.pink); t.big = poly(at.big, K.gold);
    const c = (pts) => PA.centroid(pts), sz = ctx.narrow ? 14 : 17, u = ctx.uiScale;
    // inside the big one; the small one is too small for them, so they sit above it (at its right on a phone)
    const two = (pts, rho, alpha, where) => {
      if (where === 'above') {
        const top = [c(pts)[0], pts[2][1]];
        return [
          FIG.wlab(`${RHO} = ${rho}`, top, { size: sz, color: K.vio, valign: 'bottom', dy: -32 * u }),
          FIG.wlab(`${ALPHA} = ${alpha}`, top, { size: sz, color: K.teal, valign: 'bottom', dy: -9 * u }),
        ];
      }
      const at = where === 'right' ? [pts[1][0], c(pts)[1]] : c(pts), o = where === 'right' ? { align: 'left', dx: 10 * u } : {};
      return [
        FIG.wlab(`${RHO} = ${rho}`, at, Object.assign({ size: sz, color: K.vio, dy: -11 * u }, o)),
        FIG.wlab(`${ALPHA} = ${alpha}`, at, Object.assign({ size: sz, color: K.teal, dy: 11 * u }, o)),
      ];
    };
    t.sl = two(at.small, vio('46'), teal('108'), ctx.narrow ? 'right' : 'above');
    t.bl = two(at.big, '{?}', '{?}');                 // braced, so KaTeX spaces "= ?" like an equation
    const b = at.big;
    t.times = FIG.wlab(`${gray('\\text{sides }')}${lav('\\times 2.5')}`, [(b[0][0] + b[1][0]) / 2, b[0][1]], { size: ctx.narrow ? 14 : 16, color: K.text, valign: 'top', dy: 8 * u });
    return t;
  };
  const trapBox = (ctx, extra = 0) => { const b = trapAt(ctx).box; return [b[0], b[1] - extra, b[2], b[3]]; };

  beat('trap', {
    learn: 'A trapezoid has perimeter 46 and area 108. A similar trapezoid has every side 2.5 times as long.',
    teach: 'Read the perimeter and the area.',
    ask: 'What do we know about the two trapezoids?',
    answer: 'The small one has perimeter 46 and area 108. The big one is similar to it, with every side 2.5 times as long.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('46'), TT('108'), TN('2.5')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 3 }));
    camNow(ctx, trapBox(ctx, 0.6), eq.inset());
    const t = (S.trap = makeTrap(ctx));
    await ctx.play(t.small.show({ runTime: 0.8 }));
    await ctx.play(LaggedStart(t.sl.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(t.big.show({ runTime: 1 }));
    await ctx.play(AnimGroup([Write(t.times, { runTime: 0.5 }), ...t.bl.map((m) => Write(m, { runTime: 0.5 }))]));
  });

  beat('trap-perim', {
    learn: 'By the Perimeter Ratio Theorem, the big perimeter is 2.5 times the small one: 2.5 · 46 = 115.',
    teach: 'Read the big trapezoid\'s perimeter.',
    ask: 'What is the big trapezoid\'s perimeter?',
    answer: '115: by the Perimeter Ratio Theorem the perimeters have the ratio of the sides, 2.5, and 2.5 · 46 = 115.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('46'), TV('115'), TN('2.5')]);
    ctx.say();
    const t = S.trap, eq = S.eqs;
    await ctx.play(eq.add(`${RHO} = ${lav('2.5')} \\cdot ${vio('46')} = ${vio('115')}`, { id: 'tp' }).anim);
    await ctx.play(cam(ctx, trapBox(ctx, 0.6), eq.inset(), 0.4));
    t.bl[0].setContent(`${RHO} = ${vio('115')}`);
    await ctx.play(Indicate(t.bl[0], { scale: 1.3, runTime: 0.8 }));
  });

  const YT_OPTS = [{ id: 'a270', text: '270' }, { id: 'a675', text: '675' }, { id: 'a115', text: '115' }];
  const YT_SAY = {
    a675: ['675. By the Area Ratio Theorem the areas\' ratio is $2.5^2$, which is 6.25, and 6.25 · 108 = 675.', [TT('675'), TT('108'), TN('2.5')]],
    a270: ['270 = 2.5 · 108 grows the area like a length. Areas take the square of the ratio: $2.5^2$ · 108 = 675.', [TT('108'), TT('675'), TN('2.5')]],
    a115: ['115 is the perimeter, a length. The area takes the square of the ratio: $2.5^2$ · 108 = 675.', [TV('115'), TT('675'), TN('2.5')]],
  };
  beat('your-turn', {
    learn: 'Your turn: what is the big trapezoid\'s area? Tap 270, 675 or 115 below.',
    teach: 'Tap 270, 675 or 115 below.',
    ask: 'A trapezoid has perimeter 46 and area 108. A similar trapezoid has sides 2.5 times as long. What is its area?',
    answer: '675. By the Area Ratio Theorem the areas have the ratio 2.5² = 6.25, and 6.25 · 108 = 675.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const t = S.trap, eq = S.eqs;
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, trapBox(ctx, 0.6), ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a675' });
    const s = YT_SAY[g] || YT_SAY.a675;
    paint(ctx, s[1]);
    ctx.say(s[0], 'The big trapezoid\'s area is 675.');
    await ctx.play(w.reveal('a675'));
    await ctx.play(eq.add(`${ALPHA} = ${lav('2.5')}^2 \\cdot ${teal('108')} = ${teal('675')}`, { id: 'ta' }).anim);
    await ctx.play(cam(ctx, trapBox(ctx, 0.6), ins(eq.inset(), { bottom: w.inset().bottom }), 0.4));
    t.bl[1].setContent(`${ALPHA} = ${teal('675')}`);
    await ctx.play(Indicate(t.bl[1], { scale: 1.3, runTime: 0.8 }));
    await ctx.wait(1);
  });

  // the gray copy of the small trapezoid that is stretched onto the big one: S.st.go moves it to the big one's lower left corner,
  // S.st.sx and S.st.sy stretch it across and up from there
  const stretched = () => {
    const sm = S.trap.at.small, big = S.trap.at.big, o = sm[0], st = S.st;
    const anchor = PA.lerp(o, big[0], st.go);
    return sm.map((p) => [anchor[0] + (p[0] - o[0]) * st.sx, anchor[1] + (p[1] - o[1]) * st.sy]);
  };
  const STRETCH_ACROSS = `${gray('\\text{across }')}${lav('\\times 2.5')}`;
  const stretchArea = () => `${ALPHA} = ${teal(fmt(108 * S.st.sx * S.st.sy, 0))}`;
  beat('your-turn-why', {
    learn: 'Why the square? Stretch the small trapezoid 2.5 times across: both bases grow 2.5 times, the height doesn\'t, so ½ · h(a + b) is 2.5 · 108 = 270.',
    teach: 'Watch the copy stretch across.',
    ask: 'Stretched 2.5 times across only, what does the small trapezoid\'s area become?',
    answer: '2.5 · 108 = 270: by the Trapezoid Area Theorem the area is ½ · h(a + b); the bases a and b each grow 2.5 times and the height h stays, so the area grows 2.5 times. But this shape is not yet similar to the big one: it is only as tall as the small one.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('108'), TT('270'), TN('2.5')]);
    ctx.say();
    const t = S.trap, eq = S.eqs, u = ctx.uiScale;
    await ctx.play(AnimGroup([S.opts.hide(), eq.remove('tp'), eq.remove('ta')]));
    await ctx.play(cam(ctx, trapBox(ctx, 0.6), eq.inset(), 0.5));
    S.st = { go: 0, sx: 1, sy: 1 };
    S.copy = FIG.live(stretched, { closed: true, stroke: K.muted, width: 2, fill: K.teal, fillOpacity: 0.2, z: 9 });
    S.copyLab = FIG.wlab(stretchArea(), () => PA.centroid(stretched()), { size: ctx.narrow ? 14 : 17, color: K.teal, dy: 11 * u });
    S.copyLab.addUpdater(() => { const s = stretchArea(); if (s !== S.copyLab.content) S.copyLab.setContent(s); });
    await ctx.play(AnimGroup([fadeOf([t.bl, t.times], 0.4), FadeIn(S.copy, { runTime: 0.4 })]));
    await ctx.play(E.tween(S.st, { go: 1 }, { runTime: 1.2 }));
    await ctx.play(FadeIn(S.copyLab, { runTime: 0.3 }));
    await ctx.play(E.tween(S.st, { sx: TR.k }, { runTime: 1.6 }));
    const big = t.at.big;
    S.stretchLab = FIG.wlab(STRETCH_ACROSS, [(big[0][0] + big[1][0]) / 2, big[0][1]], { size: ctx.narrow ? 14 : 16, color: K.text, valign: 'top', dy: 8 * u });
    await ctx.play(Write(S.stretchLab, { runTime: 0.4 }));
  });

  beat('your-turn-up', {
    learn: 'Now stretch it 2.5 times up: the height grows 2.5 times, so the area grows 2.5 times again: 2.5 · 270 = 675. That\'s $2.5^2$ in all.',
    teach: 'Watch the copy stretch up.',
    ask: 'Stretched 2.5 times up as well, what does the area become, and why is that 2.5²?',
    answer: '2.5 · 270 = 675. In ½ · h(a + b) the height h grows 2.5 times and the bases stay, so the area is multiplied by 2.5 again: 2.5 · 2.5 · 108 = 2.5² · 108 = 675. A length gets only one of the two stretches, which is why the perimeter is only 2.5 times as long.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('270'), TT('675'), TN('2.5')]);
    ctx.say();
    const t = S.trap;
    await ctx.play(E.tween(S.st, { sy: TR.k }, { runTime: 1.6 }));
    S.stretchLab.setContent(`${STRETCH_ACROSS}${gray(',\\;\\text{up }')}${lav('\\times 2.5')}`);
    await ctx.play(Indicate(S.stretchLab, { scale: 1.2, runTime: 0.6 }));
    await ctx.play(AnimGroup([t.big.flash(), Indicate(S.copyLab, { scale: 1.3, runTime: 0.8 })]));
  });

  // ================================================================== going back: from areas to sides
  const RECT_OPTS = [{ id: 's2', text: '2 times' }, { id: 'sr2', text: '√2 times' }, { id: 's4', text: '4 times' }];
  const RECT_SAY = {
    sr2: '√2 times, about 1.41. The areas\' ratio is the sides\' ratio squared, and (√2)² = 2.',
    s2: 'Doubling the sides would make the area 2² = 4 times as big. We need a ratio whose square is 2: that\'s √2, about 1.41.',
    s4: 'Sides 4 times as long would give 4² = 16 times the area. We need a ratio whose square is 2: √2, about 1.41.',
  };
  beat('double-area', {
    learn: 'LING and HURD are similar rectangles; LING\'s area is twice HURD\'s. LING\'s sides are how many times as long as HURD\'s? Tap a box.',
    teach: 'Tap 2, √2 or 4 times below.',
    ask: 'Similar rectangles LING and HURD: LING\'s area is twice HURD\'s. How many times as long are LING\'s sides?',
    answer: '√2 times, about 1.41: the areas\' ratio, 2, is the square of the sides\' ratio, and the positive number whose square is 2 is √2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('LING'), TP('HURD')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 3 })), sc = ctx.scene;
    // side by side on a laptop; on a phone HURD stacks above LING
    const hurd = ctx.narrow ? PA.RECT_NARROW.HURD : PA.HURD, box = ctx.narrow ? PA.RECT_NARROW.box : PA.RECT_BOX;
    camNow(ctx, box, eq.inset());
    const rect = (o, color) => CH10.poly(sc, Object.keys(o).map((id) => ({ id, p: o[id] })), { color, width: 2.5, names: false, fill: K.teal, fillOpacity: 0.2, z: 7 });
    S.hurd = rect(hurd, K.pink); S.ling = rect(PA.LING, K.gold);
    const c = (o) => PA.centroid(Object.values(o));
    const names = (o) => Object.keys(o).map((id) => { const p = o[id], m = c(o); return FIG.name(ctx, p, id, Math.atan2(p[1] - m[1], p[0] - m[0]) * 180 / Math.PI); });
    S.rectNames = [...names(hurd), ...names(PA.LING)];
    await ctx.play(LaggedStart([S.hurd.show({ runTime: 0.8 }), S.ling.show({ runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup(S.rectNames.map((m) => Write(m, { runTime: 0.4 }))));
    await ctx.play(eq.add(`${ALPHA}\\,${gold('\\mathrm{LING}')} = 2 \\cdot ${ALPHA}\\,${pink('\\mathrm{HURD}')}`, { id: 'two' }).anim);
    const w = (S.opts = options(ctx, RECT_OPTS));
    await ctx.play(cam(ctx, box, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sr2' });
    paint(ctx, [TG('LING'), TP('HURD'), TN('√2')]);
    ctx.say(RECT_SAY[g] || RECT_SAY.sr2, 'LING\'s sides are √2 times as long.');
    await ctx.play(w.reveal('sr2'));
    await ctx.play(eq.add(`(${lav('\\sqrt{2}')})^2 = 2`, { id: 'sq2' }).anim);
    await ctx.play(cam(ctx, box, ins(eq.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.wait(1);
  });

  // ================================================================== similar shapes on the sides of a right triangle
  const TRI = PA.TRI;
  const shapeArea = (i) => PA.area(PA.shapes(S.shape.s)[i]);
  const makeRight = (ctx) => {
    const r = {}, sc = ctx.scene;
    r.tri = E.Poly([TRI.P, TRI.Q, TRI.R], { closed: true, stroke: K.text, width: 2.5, z: 8 });
    r.right = AN.arc(sc, TRI.P, TRI.Q, TRI.R, { color: K.text, rpx: ctx.narrow ? 10 : 13, width: 1.6, label: '', z: 9 });
    const cen = [4 / 3, 1];
    // spread along their sides so the three stay apart even when the triangle is small on a phone
    r.side = [FIG.sideLabel(ctx, TRI.P, TRI.Q, '4', cen, { gap: 4, at: 0.3 }), FIG.sideLabel(ctx, TRI.R, TRI.P, '3', cen, { gap: 4, at: 0.55 }), FIG.sideLabel(ctx, TRI.Q, TRI.R, '5', cen, { gap: 4, at: 0.35 })];
    // the side lengths sit inside the triangle, so the shapes outside keep their area labels to themselves
    r.side.forEach((m) => { m.addUpdater(() => { m.dx = -m.dx; m.dy = -m.dy; }); });
    r.shapes = [0, 1, 2].map((i) => FIG.live(() => PA.shapes(S.shape.s)[i], { closed: true, stroke: K.text, width: 2, fill: K.teal, fillOpacity: 0.2, z: 6 }));
    r.areas = [0, 1, 2].map((i) => {
      const lab = FIG.wlab('', () => PA.centroid(PA.shapes(S.shape.s)[i].slice(1)), { size: ctx.narrow ? 13 : 16, color: K.teal });
      const text = () => fmt(shapeArea(i), 1);
      lab.setContent(text());
      lab.addUpdater(() => { const s = text(); if (s !== lab.content) lab.setContent(s); });
      return lab;
    });
    return r;
  };

  const PY_OPTS = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'sq', text: 'Only squares do that' }];
  const PY_SAY = {
    yes: 'Yes. Each has 3², 4² or 5² times the area of the equilateral triangle on a side of 1 (Area Ratio Theorem), and 9 + 16 = 25.',
    no: 'They do. Each has 3², 4² or 5² times the area of the equilateral triangle on a side of 1 (Area Ratio Theorem), and 9 + 16 = 25.',
    sq: 'Not only squares. Each has 3², 4² or 5² times the area of the equilateral triangle on a side of 1 (Area Ratio Theorem), and 9 + 16 = 25.',
  };
  beat('pythagoras-guess', {
    learn: 'Equilateral triangles stand on the sides 3, 4 and 5 of a right triangle. Do the two smaller areas add up to the biggest? Tap a box below.',
    teach: 'Tap Yes, No or Only squares below.',
    ask: 'Equilateral triangles stand on the three sides of a 3-4-5 right triangle. Do the two smaller ones\' areas add up to the biggest one\'s?',
    answer: 'Yes. All equilateral triangles are similar: compared with the one on a side of 1, by the Area Ratio Theorem the three are 3², 4² and 5² times its area (about 3.9, 6.9 and 10.8), and 9 + 16 = 25.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.shape = { s: 0 };
    const r = (S.right = makeRight(ctx));
    camNow(ctx, PA.TRI_BOX);
    await ctx.play(Create(r.tri, { runTime: 0.9 }));
    await ctx.play(AnimGroup([r.right.show(), ...r.side.map((m) => Write(m, { runTime: 0.4 }))]));
    await ctx.play(LaggedStart(r.shapes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    const w = (S.opts = options(ctx, PY_OPTS));
    await ctx.play(cam(ctx, PA.TRI_BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(PY_SAY[g] || PY_SAY.yes, 'Yes: 9 + 16 = 25 (Area Ratio Theorem).');
    await ctx.play(w.reveal('yes'));
    await ctx.play(AnimGroup(r.areas.map((m) => Write(m, { runTime: 0.5 }))));
    await ctx.wait(1);
  });

  beat('pythagoras-why', {
    learn: 'Any similar shapes work: each has 9, 16 or 25 times the area of the same shape on a side of 1. And 9 + 16 = 25 is the Pythagorean Theorem.',
    teach: 'Watch the shapes on the sides change.',
    ask: 'Why do the two smaller areas keep adding up to the biggest as the shapes change?',
    answer: 'At every moment the three shapes are similar, so by the Area Ratio Theorem each is its side squared (9, 16 and 25) times the same shape on a side of 1, and 9 + 16 = 25 by the Pythagorean Theorem. Squares are just the case where the shape on a side of 1 has area 1.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const n = ctx.narrow;
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'sum', tex: `${ALPHA}\\text{ on 3} + ${ALPHA}\\text{ on 4}`, value: () => shapeArea(0) + shapeArea(1), dp: 1 },
      { id: 'big', tex: `${ALPHA}\\text{ on 5}`, value: () => shapeArea(2), dp: 1 },
    ], { size: n ? 16 : 19, place: n ? 'top' : 'right' }));
    const all = PA.union(PA.triBox(0), PA.triBox(1), PA.triBox(2));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, all, ro.inset(), 0.8), ro.show()]));
    await ctx.play(E.tween(S.shape, { s: 1 }, { runTime: 2 }));
    await ctx.play(AnimGroup([ro.flash('sum'), ro.flash('big')]));
    await ctx.play(E.tween(S.shape, { s: 2 }, { runTime: 2 }));
    await ctx.play(AnimGroup([ro.flash('sum'), ro.flash('big')]));
  });

  // ================================================================== back to the diamonds
  const BACK_SAY = {
    a225: ['You guessed 2.25 times: right. The sides\' ratio, 1.5, is used twice: 1.5 · 1.5 = 2.25.', [TN('1.5')]],
    a15: ['1.5 is the ratio of the sides and of the perimeters. Areas take that ratio twice: 1.5 · 1.5 = 2.25.', [TN('1.5')]],
    a3: ['3 is 1.5 + 1.5. Areas multiply the ratio by itself instead: 1.5 · 1.5 = 2.25.', [TN('1.5')]],
  };
  beat('resolve', {
    learn: 'Back to the diamonds. Their areas are 90² = 8,100 and 60² = 3,600 square feet, so the ratio of the areas is $\\tfrac{90^2}{60^2}$.',
    teach: 'Watch the areas become squares.',
    ask: 'What are the diamonds\' areas, and their ratio?',
    answer: 'A square\'s area is its side squared: 90² = 8,100 and 60² = 3,600 square feet. Their ratio 8,100/3,600 can be written 90²/60².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('8,100'), TT('3,600')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    const d = (S.dia = makeDiamonds(ctx));
    camNow(ctx, d.box, eq.inset());
    await ctx.play(AnimGroup([d.ball.show(0.8), d.soft.show(0.8), Write(d.l90, { runTime: 0.4 }), Write(d.l60, { runTime: 0.4 }), d.ball.showFill(), d.soft.showFill()]));
    S.lArea = [inside(ctx, d.ball, `${teal('8{,}100')}\\text{ sq ft}`, K.text), inside(ctx, d.soft, `${teal('3{,}600')}\\text{ sq ft}`, K.text)];
    await ctx.play(AnimGroup(S.lArea.map((m) => Write(m, { runTime: 0.5 }))));
    await ctx.play(eq.add(`${gold('90')}^2 = ${teal('8{,}100')}`, { id: 'b2' }).anim);
    await ctx.play(eq.add(`${pink('60')}^2 = ${teal('3{,}600')}`, { id: 's2' }).anim);
    await ctx.play(eq.add(`\\dfrac{${teal('8{,}100')}}{${teal('3{,}600')}}`, { id: 'q' }).anim);
    await ctx.play(cam(ctx, d.box, eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('q', `\\dfrac{${gold('90')}^2}{${pink('60')}^2}`, {
      extra: ['b2', 's2'], key: [['8{,}100', null], ['3{,}600', null], [null, '90^2'], [null, '60^2']], runTime: 1.4,
    }));
  });

  beat('resolve-square', {
    learn: 'That\'s $\\left(\\tfrac{90}{60}\\right)^2 = 1.5^2 = 2.25$: the baseball diamond has 2.25 times the softball diamond\'s area. Now your guess.',
    teach: 'Watch your saved guess return.',
    ask: 'How many times the softball diamond\'s area is the baseball diamond\'s area, and how did your guess compare?',
    answer: '2.25 times: 90²/60² = (90/60)² = 1.5² = 2.25. The sides and the perimeters have ratio 1.5; the areas have its square.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('90'), TP('60'), TL('1.5')]);
    ctx.say();
    const eq = S.eqs, d = S.dia;
    await ctx.play(AnimGroup([eq.remove('b2'), eq.remove('s2')]));
    await ctx.play(eq.replace('q', `\\Bigl(\\dfrac{${gold('90')}}{${pink('60')}}\\Bigr)^2`, { runTime: 1.3 }));
    await ctx.play(eq.replace('q', `\\Bigl(\\dfrac{${gold('90')}}{${pink('60')}}\\Bigr)^2 = ${lav('1.5')}^2 = 2.25`, { runTime: 0.8 }));
    const w = (S.opts = options(ctx, AREA_OPTS));
    w.setDraft(S.areaGuess); w.lock();
    await ctx.play(cam(ctx, d.box, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const a = BACK_SAY[S.areaGuess] || BACK_SAY.a225;
    paint(ctx, a[1]);
    ctx.say(a[0], 'Baseball: 2.25 times the area.');
    await ctx.play(w.reveal('a225'));
  });

  // ================================================================== takeaway and teaser
  const KEEP_NARROW = [
    `\\begin{aligned}&\\text{Similar polygons with sides in}\\\\ &\\text{ratio } ${lav('r')} \\text{ have perimeters in}\\\\ &\\text{ratio } ${lav('r')}\\text{: } \\dfrac{${RHO}_{\\text{big}}}{${RHO}_{\\text{small}}} = ${lav('r')}\\end{aligned}`,
    `\\begin{aligned}&\\text{and areas in ratio } ${lav('r')}^2\\text{:}\\\\ &\\dfrac{${ALPHA}_{\\text{big}}}{${ALPHA}_{\\text{small}}} = ${lav('r')}^2\\end{aligned}`,
  ];
  const KEEP_WIDE = [
    `\\text{Similar polygons with sides in ratio } ${lav('r')} \\text{ have perimeters in ratio } ${lav('r')}\\text{.}`,
    `\\text{Their areas are in ratio } ${lav('r')}^2 \\text{, the square of the sides' ratio.}`,
  ];
  beat('takeaway', {
    learn: 'Keep this: when similar polygons have sides in ratio $r$, their perimeters are in ratio $r$ and their areas in ratio $r^2$.',
    teach: 'Read the two lines on screen.',
    ask: 'What is the one thing to keep from this lesson?',
    answer: 'For similar polygons with sides in ratio r, the perimeters are in ratio r (the Perimeter Ratio Theorem) and the areas in ratio r² (the Area Ratio Theorem). Going back, an area ratio of 2 means sides in ratio √2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('r')]);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 760 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 19 : 25;
    const keep = n ? KEEP_NARROW : KEEP_WIDE;
    const fit = keep.map((s) => { const m = W.measure(s, { tex: true, size: base * u }); return m.w > width - numW ? base * (width - numW) / m.w : base; });
    const size = Math.min(...fit);
    const hs = keep.map((s) => W.measure(s, { tex: true, size: size * u }).h);
    const gap = (n ? 18 : 24) * u;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (keep.length - 1);
    let y = Math.max(i.top + 10 * u, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = keep.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y + hs[k] / 2], { align: 'left', size: base - 2, color: K.muted }),
        new Label(s, { space: 'hud', at: [left + numW, y + hs[k] / 2], align: 'left', size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: in a right triangle, the altitude to the hypotenuse makes two smaller triangles. Are they similar to the big one, and to each other?',
    teach: 'Next: Proportions in a Right Triangle',
    ask: 'The altitude to the hypotenuse of a right triangle cuts it into two smaller triangles. Are they similar to it and to each other?',
    answer: 'The next lesson shows that they are: all three triangles are similar, and that gives a set of proportions in a right triangle.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const P = PA.TEASE, sc = ctx.scene;
    camNow(ctx, [-0.8, -0.8, 4.8, 3.8]);
    S.tz = {
      tri: E.Poly([P.A, P.B, P.C], { closed: true, stroke: K.text, width: 2.5, z: 8 }),
      right: AN.arc(sc, P.C, P.B, P.A, { color: K.text, rpx: 13, width: 1.6, label: '', z: 9 }),
      alt: E.Line(P.C, P.D, { stroke: K.text, width: 2, dash: '6 5', z: 8 }),
      rD: AN.arc(sc, P.D, P.C, P.B, { color: K.text, rpx: 11, width: 1.6, label: '', z: 9 }),
      f1: FIG.region([P.A, P.C, P.D], K.muted, 0.25, 3), f2: FIG.region([P.D, P.C, P.B], K.text, 0.12, 3),
    };
    await ctx.play(AnimGroup([Create(S.tz.tri, { runTime: 1 }), S.tz.right.show()]));
    await ctx.play(AnimGroup([Create(S.tz.alt, { runTime: 0.8 }), S.tz.rD.show()]));
    await ctx.play(LaggedStart([FadeIn(S.tz.f1, { runTime: 0.6 }), FadeIn(S.tz.f2, { runTime: 0.6 })], { lagRatio: 0.5 }));
  });

  root.LESSON = { title: 'Perimeters and Areas of Similar Polygons', beats, tint: [] };
})(window);
