// "The Angle Bisector Theorem": the opening quote, then the beats, written for someone meeting the theorem for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (contest) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity. The plane and the proof: gold the first side beside the bisected angle (BA = 7 in), pink the second (BC =
// 8 in, and BE once it is shown equal to BC), violet the piece AD of the back edge (it touches BA), teal the other piece DC,
// lavender the two halves ∡1 and ∡2 of the nose angle and their copies ∡3 and ∡4. The problems use the same roles: in △AON gold
// ON (then AO), pink NA, violet OR (then OU), teal RA (then UN); in △OER gold RO, pink RE, violet OV, teal VE. White letters,
// the bisectors and the added lines; gray paper, paths and sketches. The learner's guess yellow, the truth blue; green and red
// only mean right and wrong. On a stage narrower than 700 px the plane figures turn a quarter turn so the nose points up.
(function (root) {
  const { Line, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const BIS = root.BIS, FIG = root.FIG, K = FIG.K;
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
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), vio = (s) => col(K.vio, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  const mA = (v) => `\\measuredangle ${v}`;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption)
  const PATTERNS = ['AB', 'BA', 'BC', 'AD', 'DC', 'BE', 'ON', 'NA', 'OR', 'RA', 'AO', 'AN', 'OU', 'UN', 'RO', 'RE', 'OV', 'VE', ...[1, 2, 3, 4].map(mA)];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list.map(([p, c]) => [p, c, 'tex'])]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TV = (p) => [p, K.vio], TT = (p) => [p, K.teal], TL = (p) => [p, K.lav];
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
  const arcR = (ctx) => (ctx.narrow ? 22 : 30);
  const arcSize = (ctx) => (ctx.narrow ? 13 : 15);
  const deg0 = (v) => `${Math.round(v)}^{\\circ}`;

  // ---------------------------------------------------------------- the plane, the triangle and the proof figure
  // Model points (y up, nose B on the left); S.nw turns them a quarter turn on a narrow stage. B moves in the reshaping; A and C
  // morph between the symmetric plane (S.sh.t = 0) and the lopsided one (S.sh.t = 1).
  const model = (k) => {
    const t = S.sh ? S.sh.t : 1;
    const B = [S.bx, S.by], A = BIS.lerp(BIS.SYM.A, BIS.PLANE.A, t), C = BIS.lerp(BIS.SYM.C, BIS.PLANE.C, t);
    if (k === 'B') return B;
    if (k === 'A') return A;
    if (k === 'C') return C;
    if (k === 'D') return BIS.bisectFoot(B, A, C);
    if (k === 'E') return BIS.beyond(A, B, BIS.dist(B, C));
    throw new Error(`no point ${k}`);
  };
  const wp = (k) => () => BIS.rot(model(k), S.nw);
  const toW = (p) => BIS.rot(p, S.nw);
  const hd = (deg) => () => BIS.rotDeg(deg, S.nw);
  const box = (b) => BIS.rotBox(b, S.nw);
  const stNow = () => BIS.state(model('B'), model('A'), model('C'));
  const begin = (ctx) => { S.nw = ctx.narrow; };

  // every part of the plane and proof figure, made once per visit (not yet on stage)
  const makeFig = (ctx) => {
    const f = {}, sc = ctx.scene, r = arcR(ctx), as = arcSize(ctx);
    const P = { B: wp('B'), A: wp('A'), C: wp('C'), D: wp('D'), E: wp('E') };
    f.P = P;
    const cen = () => { const a = P.A(), b = P.B(), c = P.C(); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
    f.paper = FIG.region([P.B, P.A, P.C], K.muted, 0.2, 2);
    const seg = (p, q, o = {}) => CH5.seg(sc, p, q, Object.assign({ color: K.text, width: 2, z: 8 }, o));
    f.BA = seg(P.B, P.A); f.BC = seg(P.B, P.C); f.AD = seg(P.A, P.D); f.DC = seg(P.D, P.C); f.BD = seg(P.B, P.D);
    f.tk = [CH5.ticks(sc, P.B, P.A, 1), CH5.ticks(sc, P.B, P.C, 1)];
    f.tkBack = [CH5.ticks(sc, P.A, P.D, 2), CH5.ticks(sc, P.D, P.C, 2)];
    const arc = (v, p, q, o = {}) => AN.arc(sc, v, p, q, Object.assign({ color: K.lav, rpx: r, label: '', labelColor: K.lav, size: as, labelGap: 10, z: 12 }, o));
    f.arc1 = arc(P.B, P.A, P.D); f.arc2 = arc(P.B, P.D, P.C);
    f.half12 = FIG.arcTicks([f.arc1, f.arc2]); // one tick across each half: the two halves are equal
    f.lBA = FIG.sideLabel(ctx, P.B, P.A, '7\\text{ in}', cen, { color: K.gold });
    f.lBC = FIG.sideLabel(ctx, P.B, P.C, '8\\text{ in}', cen, { color: K.pink });
    f.names = {
      B: FIG.name(ctx, P.B, 'B', hd(180), { gap: 9 }), A: FIG.name(ctx, P.A, 'A', hd(60)), C: FIG.name(ctx, P.C, 'C', hd(-60)),
      D: FIG.name(ctx, P.D, 'D', hd(-25), { gap: 6 }), E: FIG.name(ctx, P.E, 'E', hd(225)),
    };
    f.dD = FIG.dot(P.D, { r: 3.5 }); f.dE = FIG.dot(P.E, { r: 3.5 });
    // the proof's additions
    f.BE = seg(P.B, P.E, { dash: '6 5' }); f.CE = seg(P.C, P.E);
    f.aec = FIG.region([P.A, P.E, P.C], K.text, 0.12, 2);
    f.bce = FIG.region([P.B, P.C, P.E], K.text, 0.14, 3);
    f.arc3 = arc(P.E, P.B, P.C); f.arc4 = arc(P.C, P.B, P.E);
    f.ch = [FIG.chevrons(ctx, P.B, P.D, 1, { color: K.text }), FIG.chevrons(ctx, P.E, P.C, 1, { color: K.text })];
    f.tkIso = [CH5.ticks(sc, P.B, P.E, 1, { color: K.pink }), CH5.ticks(sc, P.B, P.C, 1, { color: K.pink })];
    return f;
  };
  // the lopsided plane at once (later visits): paper, colored edges, labels, names, the center line and its arcs
  const planeAll = (f, o = {}) => AnimGroup([
    FadeIn(f.paper, { runTime: 0.4 }), f.BA.show({ runTime: 0.5 }), f.BC.show({ runTime: 0.5 }), f.AD.show({ runTime: 0.5 }), f.DC.show({ runTime: 0.5 }),
    f.BD.show({ runTime: 0.5 }), f.arc1.show(), f.arc2.show(), ...f.half12.map((m) => Create(m, { runTime: 0.5 })), FadeIn(f.dD, { runTime: 0.3 }),
    ...['B', 'A', 'C', 'D'].map((k) => Write(f.names[k], { runTime: 0.4 })),
    ...(o.labels === false ? [] : [Write(f.lBA, { runTime: 0.4 }), Write(f.lBC, { runTime: 0.4 })]),
  ]);
  const colorPlane = (f) => {
    f.BA.set({ color: K.gold }); f.BC.set({ color: K.pink }); f.AD.set({ color: K.vio }); f.DC.set({ color: K.teal });
  };

  // ================================================================== the hook: the contest
  beat('contest', {
    learn: 'A science magazine, *Scientific American*, once ran a paper airplane contest. More than 11,000 paper airplanes were entered.',
    teach: 'Watch the paper airplanes fly.',
    ask: 'What contest does the lesson open with?',
    answer: 'A paper airplane contest run by the magazine Scientific American, with more than 11,000 planes entered.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    camNow(ctx, BIS.CONTEST_BOX);
    S.fly = { t: 0 };
    const sc = ctx.narrow ? 1.3 : 1;
    const prog = (i) => Math.max(0, Math.min(1, (S.fly.t - 0.1 * i) / 0.6));
    S.flight = BIS.PATHS.map((path, i) => {
      const trail = E.Poly([path[0], path[0]], { stroke: K.muted, width: 1.4, dash: '5 6', z: 4 });
      trail.addUpdater((m) => { const p = prog(i), n = 30; m.pts = Array.from({ length: n + 1 }, (_, k) => BIS.along(path, p * k / n).p); });
      const d = FIG.dart(() => BIS.along(path, prog(i)).p, () => BIS.along(path, prog(i)).deg, { scale: sc });
      return { trail, d };
    });
    await ctx.play(AnimGroup(S.flight.flatMap((x) => [FadeIn(x.trail, { runTime: 0.1 }), x.d.show(0.1)])));
    await ctx.play(E.tween(S.fly, { t: 1 }, { runTime: 4, rateFunc: E.rate.linear }));
  });

  beat('symmetric', {
    learn: 'Most paper airplanes are *symmetric*, so they fly straight: equal wings at equal angles to the center line (the fold).',
    teach: 'Watch the two wings match.',
    ask: 'What makes a paper airplane symmetric?',
    answer: 'Its two wings are equally long (the tick marks) and make equal angles with the center line, the fold down the middle (the lavender arcs, each with one tick); folding along the center line lays one wing exactly on the other. Planes are made this way so that they fly straight.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.bx = -4; S.by = 0; S.sh = { t: 0 };
    camNow(ctx, box(BIS.SYM_BOX));
    const f = (S.f = makeFig(ctx));
    await ctx.play(AnimGroup([f.BA.show({ runTime: 0.9 }), f.BC.show({ runTime: 0.9 })]));
    await ctx.play(AnimGroup([f.AD.show({ runTime: 0.5 }), f.DC.show({ runTime: 0.5 }), FadeIn(f.paper, { runTime: 0.6 })]));
    await ctx.play(f.BD.show({ runTime: 0.7 }));
    await ctx.play(AnimGroup([f.tk[0].show(), f.tk[1].show()]));
    await ctx.play(AnimGroup([f.arc1.show(), f.arc2.show()]));
    await ctx.play(AnimGroup(f.half12.map((m) => Create(m, { runTime: 0.4 }))));
  });

  beat('lopsided', {
    learn: 'This plane is lopsided: front edge $BA$ is 7 inches, $BC$ is 8. Yet its center line still splits the nose angle at B into equal halves.',
    teach: 'Read the two front edge lengths.',
    ask: 'How is the lopsided plane different from a symmetric one, and what stays the same?',
    answer: 'Its front edges differ, BA = 7 in and BC = 8 in, but its center line BD still cuts the angle at the nose B into two equal angles.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('BA'), TP('BC')]);
    ctx.say();
    const f = S.f;
    await ctx.play(AnimGroup([f.tk[0].hide(), f.tk[1].hide(), cam(ctx, box(BIS.PLANE_BOX), null, 1.4), E.tween(S.sh, { t: 1 }, { runTime: 1.4 })]));
    f.BA.set({ color: K.gold }); f.BC.set({ color: K.pink });
    await ctx.play(AnimGroup([flash(f.BA.line, K.gold), flash(f.BC.line, K.pink), Write(f.lBA, { runTime: 0.6 }), Write(f.lBC, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(['B', 'A', 'C'].map((k) => Write(f.names[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([f.arc1.flash(), f.arc2.flash()]));
  });

  beat('flat', {
    learn: 'Take the back edge AC to be one straight line, so both wings lie flat. The center line meets it at D, cutting it into $AD$ and $DC$.',
    teach: 'Watch D appear on the back edge.',
    ask: 'Where is D, and what are AD and DC?',
    answer: 'We take the back edge AC to be one straight line (that is what lets both wings lie flat). D is where the center line meets it; it cuts the back edge into the pieces AD (next to A) and DC (next to C).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('AD'), TT('DC')]);
    ctx.say();
    const f = S.f;
    await ctx.play(AnimGroup([flash(f.AD.line), flash(f.DC.line)]));
    await ctx.play(AnimGroup([FadeIn(f.dD, { runTime: 0.3 }), Write(f.names.D, { runTime: 0.4 }), Indicate(f.dD, { scale: 1.8, runTime: 0.8 })]));
    f.AD.set({ color: K.vio, width: 3 }); f.DC.set({ color: K.teal, width: 3 });
    await ctx.play(AnimGroup([flash(f.AD.line, K.vio), flash(f.DC.line, K.teal)]));
  });

  const EDGE_OPTS = [
    { id: 'equal', text: 'AD = DC', tex: true },
    { id: 'r78', text: '\\dfrac{AD}{DC} = \\dfrac{7}{8}', tex: true },
    { id: 'r87', text: '\\dfrac{AD}{DC} = \\dfrac{8}{7}', tex: true },
  ];
  beat('edges-guess', {
    learn: 'How does D divide the back edge? Make a guess now; we will check it at the end of the lesson.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Guess: how does D divide the back edge: equally, in the ratio 7/8, or in the ratio 8/7?',
    answer: 'Held until the end: AD/DC = 7/8. The center line bisects the nose angle, and the Angle Bisector Theorem gives AD/DC = AB/BC = 7/8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, EDGE_OPTS));
    await ctx.play(cam(ctx, box(BIS.PLANE_BOX), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.edgeGuess = await ctx.ask(w, { default: 'r78' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.play(Indicate(S.f.dD, { scale: 1.8, runTime: 1 }));
    await ctx.wait(1);
  });

  beat('bisects', {
    learn: 'Seen as a triangle, △ABC: BD *bisects* ∠ABC, cutting it into two equal angles. Call their measures $\\measuredangle 1$ and $\\measuredangle 2$ for short.',
    teach: 'Watch the plane become a triangle.',
    ask: 'What does the plane look like as a triangle, and what are ∡1 and ∡2?',
    answer: 'Triangle ABC with BD inside it from B to the side AC. BD bisects ∠ABC: it splits it into two equal angles, whose measures are called ∡1 and ∡2, so ∡1 = ∡2.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL(mA(1)), TL(mA(2))]);
    ctx.say();
    const f = S.f;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(f.paper, 0.8), cam(ctx, box(BIS.PLANE_BOX), null, 0.6)]));
    f.arc1.set({ label: '1' }); f.arc2.set({ label: '2' });
    await ctx.play(AnimGroup([f.arc1.flash(), f.arc2.flash()]));
  });

  // ================================================================== the reshaping: B moves, BD keeps bisecting ∠B
  const tries = (n) => `tries: ${Math.min(n, 3)} of 3`;
  beat('drag-apex', {
    learn: 'Drag the white dot at B to three different places; D moves so BD keeps bisecting ∠B. Watch the two ratios in the readout.',
    teach: 'Drag the white dot at B to 3 places.',
    ask: 'As B moves and BD keeps bisecting ∠B, how do AD/DC and AB/BC compare?',
    answer: 'They change with the shape but are always equal: at the start both are 0.875 (7/8), and both are 1 exactly when AB = BC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const f = S.f, n = ctx.narrow;
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'pieces', tex: `\\dfrac{${vio('AD')}}{${teal('DC')}}`, value: () => stNow().pieces, dp: 3 },
      { id: 'sides', tex: `\\dfrac{${gold('AB')}}{${pink('BC')}}`, value: () => stNow().sides, dp: 3 },
    ], { size: n ? 16 : 19, place: n ? 'top' : 'right' }));
    const places = (S.places = []);
    S.counter = T(tries(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([fadeOf([f.lBA, f.lBC], 0.4), cam(ctx, box(BIS.DRAG_BOX), ins(ro.inset(), counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const h = (S.hB = CH10.handle(ctx.scene, wp('B')(), { id: 'B', label: '', bounds: box(BIS.B_BOUNDS),
      valueText: (p) => { const m = BIS.unrot(p, S.nw); return `B at ${CH10.num(m[0])}, ${CH10.num(m[1])}`; } }));
    const finish = () => {
      S.counter.setContent(tries(places.length));
      if (places.length >= 3) {
        try { ctx.say('In every shape, $\\tfrac{AD}{DC}$ and $\\tfrac{AB}{BC}$ came out equal, even as both changed.', 'The two ratios always matched.'); } catch (e) { /* moved on */ }
      }
      ctx.store.B = [S.bx, S.by]; ctx.store.places = places.length;
      ctx.poke();
    };
    h.on('change', (v) => { const m = BIS.unrot(v.p, S.nw); S.bx = m[0]; S.by = m[1]; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) {
        const m = BIS.unrot(last.p, S.nw);
        if (places.every((q) => BIS.dist(q, m) >= BIS.SPREAD) && BIS.dist(m, BIS.PLANE.B) >= BIS.SPREAD) places.push(m);
      }
      finish();
    });
    if (ctx.rebuilding) {
      if (ctx.store.B) { S.bx = ctx.store.B[0]; S.by = ctx.store.B[1]; h.setDraft(wp('B')()); }
      for (let k = 0; k < (ctx.store.places || 0); k++) places.push([k, k]);
      S.counter.setContent(tries(places.length));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => places.length >= 3, progress: () => Math.min(places.length, 3) });
    h.lock();
    await moveOn(ctx);
  });

  const CARD = { name: 'The Angle Bisector Theorem (in a triangle)',
    text: `In a triangle, the bisector of an angle cuts the opposite side into two pieces whose ratio equals the ratio of the other two sides: $\\tfrac{${vio('AD')}}{${teal('DC')}} = \\tfrac{${gold('AB')}}{${pink('BC')}}$.` };
  beat('theorem', {
    learn: 'They always match. The *Angle Bisector Theorem*: an angle\'s bisector cuts the opposite side in the ratio of the other two sides.',
    teach: 'Read the theorem card.',
    ask: 'What does the Angle Bisector Theorem say?',
    answer: 'In a triangle, the bisector of an angle cuts the opposite side into two pieces whose ratio equals the ratio of the other two sides: in △ABC with BD bisecting ∠B, AD/DC = AB/BC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const f = S.f;
    const c = (S.card = cardOf(ctx, CARD.name, CARD.text));
    await ctx.play(AnimGroup([fadeOf([S.hB.mobs, S.counter], 0.4), S.ro.hide()]));
    await ctx.play(AnimGroup([E.tween(S, { bx: BIS.PLANE.B[0], by: BIS.PLANE.B[1] }, { runTime: 1 }), cam(ctx, box(BIS.PLANE_BOX), c.inset(), 1)]));
    await ctx.play(AnimGroup([Write(f.lBA, { runTime: 0.5 }), Write(f.lBC, { runTime: 0.5 })]));
    await ctx.play(c.show());
  });

  beat('name', {
    learn: 'Earlier, this name went to a simpler fact: each half of a bisected angle is half the whole. Here it means the theorem on the card.',
    teach: 'Compare the gray note with the card.',
    ask: 'The course used the name "Angle Bisector Theorem" before. What did it mean then, and what does it mean here?',
    answer: 'Before, it was the fact that each of the two equal angles made by a bisector is half of the whole angle. Here it is the theorem about the opposite side: AD/DC = AB/BC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), S.card.inset(), 0.8));
    const note = (S.note = FIG.halvesNote(ctx, BIS.NOTE_ANGLE, toW, '\\text{each half is half the whole}'));
    await ctx.play(note.show());
    await ctx.play(AnimGroup([Indicate(note.text, { scale: 1.15, runTime: 0.8 }), S.card.flash()]));
  });

  // ================================================================== why it is true: the obvious attempts first
  const SIM_OPTS = [{ id: 'no', text: 'Not necessarily' }, { id: 'aa', text: 'Yes, by A.A.' }, { id: 'sas', text: 'Yes, by S.A.S. Similarity' }];
  const SIM_SAY = {
    no: ['Not necessarily: only $\\measuredangle 1 = \\measuredangle 2$ is sure. Here △ABD\'s other angles are 73° and 82°, and △DBC\'s are 57° and 98°.', [TL(mA(1)), TL(mA(2))]],
    aa: ['A.A. needs two pairs of equal angles. $\\measuredangle 1 = \\measuredangle 2$ is one, but the others differ: 73° and 82° against 57° and 98°.', [TL(mA(1)), TL(mA(2))]],
    sas: ['S.A.S. Similarity needs the sides around $\\measuredangle 1$ and $\\measuredangle 2$ in proportion. Nothing gives us that, and the angles at A and C differ: 73° and 57°.', [TL(mA(1)), TL(mA(2))]],
  };
  beat('similar-try', {
    learn: 'Why is it true? Proportional sides often come from similar triangles. BD splits △ABC into △ABD and △DBC. Are they similar?',
    teach: 'Tap one of the three boxes below.',
    ask: 'BD cuts △ABC into △ABD and △DBC. Are those two triangles similar?',
    answer: 'Not necessarily: they share only one pair of equal angles (∡1 = ∡2). Here △ABD has angles 25°, 73° and 82°, and △DBC has 25°, 57° and 98°.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const f = S.f, P = f.P;
    await ctx.play(AnimGroup([S.card.hide(), fadeOf(S.note.mobs, 0.4)]));
    S.halves = [FIG.region([P.A, P.B, P.D], K.text, 0.1, 3), FIG.region([P.D, P.B, P.C], K.muted, 0.24, 3)];
    await ctx.play(LaggedStart(S.halves.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    const w = (S.opts = options(ctx, SIM_OPTS));
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const a = SIM_SAY[g] || SIM_SAY.no;
    paint(ctx, a[1]);
    ctx.say(a[0], 'Not necessarily similar.');
    await ctx.play(w.reveal('no'));
    // the other angles, in gray: 73° at A and 57° at C; 82° and 98° on either side of D
    const r = arcR(ctx) + 4, s = arcSize(ctx);
    // a phone draws the plane small, so A's and D's labels would meet: the angles at D sit farther out, those at A and C closer in
    const rA = ctx.narrow ? r - 8 : r, rD = ctx.narrow ? r + 22 : r;
    const g4 = (v, p, q) => AN.arc(ctx.scene, v, p, q, { color: K.muted, rpx: v === P.D ? rD : rA, width: 2, label: (v) => deg0(v), labelColor: K.text, size: s, labelGap: 8, z: 12 });
    S.others = [g4(P.A, P.B, P.D), g4(P.C, P.D, P.B), g4(P.D, P.A, P.B), g4(P.D, P.B, P.C)];
    await ctx.play(LaggedStart(S.others.map((m) => m.show()), { lagRatio: 0.3 }));
    await ctx.wait(1.2);
  });

  beat('need-parallel', {
    learn: 'The Side-Splitter Theorem also gives ratios like $\\tfrac{AD}{DC}$, but only with a line parallel to a side of a triangle. No line here is.',
    teach: 'Watch the Side-Splitter sketch appear.',
    ask: 'Why can\'t we use the Side-Splitter Theorem on △ABC as it is?',
    answer: 'The Side-Splitter Theorem only works when some line runs parallel to a side of a triangle and crosses its other two sides. BD runs parallel to no side of △ABC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('AD'), TT('DC')]);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.halves, 0.5), ...S.others.map((m) => m.hide()), cam(ctx, box(BIS.PROOF_BOX), eq.inset(), 0.8)]));
    const sk = (S.sketch = FIG.splitSketch(ctx, BIS.SKETCH, toW));
    await ctx.play(sk.show());
    await ctx.play(AnimGroup([flash(sk.cut, K.text), flash(sk.tri, K.muted)]));
    await ctx.play(AnimGroup([flash(S.f.BD.line), flash(S.f.AD.line, K.vio), flash(S.f.DC.line, K.teal)]));
  });

  // the sweeping parallel to BD (model: a level line at height S.sw.y, across the proof box)
  const PAR_X = [-11.7, 3.95];
  beat('idea', {
    learn: 'BD cuts AC into $AD$ and $DC$. If BD were parallel to a side of some triangle, the Side-Splitter Theorem would apply. Which parallel helps?',
    teach: 'Watch the parallels sweep and stop at C.',
    ask: 'Which line parallel to BD helps, and why that one?',
    answer: 'The one through C. A new triangle with a corner at C has side AC, which BD cuts into exactly the two pieces we care about, AD and DC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('AD'), TT('DC')]);
    ctx.say();
    await ctx.play(fadeOf(S.sketch.mobs, 0.5));
    await ctx.wait(1.5);
    S.sw = { y: 3.3 };
    const ln = (S.par = FIG.seg(() => toW([PAR_X[0], S.sw.y]), () => toW([PAR_X[1], S.sw.y]), { stroke: K.muted, width: 1.8, dash: '7 5', z: 6 }));
    await ctx.play(Create(ln, { runTime: 0.5 }));
    await ctx.play(E.tween(S.sw, { y: -1.6 }, { runTime: 1.6 }));
    await ctx.play(E.tween(S.sw, { y: BIS.PLANE.C[1] }, { runTime: 1 }));
    await ctx.play(AnimGroup([Indicate(S.f.names.C, { scale: 1.5, runTime: 0.8 }), flash(ln, K.text)]));
    paint(ctx, [TV('AD'), TT('DC')]);
    ctx.say('The one through C. A new triangle with a corner at C has side AC, which BD cuts into $AD$ and $DC$.', 'The parallel through C.');
    await ctx.wait(1.2);
  });

  beat('extend', {
    learn: 'BD also passes through B, so extend AB past B until it meets that line, at E. Now △AEC has BD parallel to its side EC.',
    teach: 'Watch AB extend to meet the line at E.',
    ask: 'How is the point E made, and what triangle does it give?',
    answer: 'BD passes through B, so the new triangle\'s other side should run through B: side AB is extended past B until it meets the line through C parallel to BD, at E. In △AEC, BD is parallel to the side EC, with B on AE and D on AC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const f = S.f;
    await ctx.play(f.BE.show({ runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(f.dE, { runTime: 0.3 }), Write(f.names.E, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([f.CE.show({ runTime: 0.4 }), fadeOf(S.par, 0.6)]));
    await ctx.play(AnimGroup(f.ch.map((c) => c.show())));
    await ctx.play(FadeIn(f.aec, { runTime: 0.6 }));
    await ctx.play(Indicate([f.names.A, f.names.E, f.names.C], { scale: 1.3, runTime: 0.8 }));
  });

  beat('split', {
    learn: 'So the Side-Splitter Theorem works in △AEC: $\\tfrac{AD}{DC} = \\tfrac{AB}{BE}$. We know AB is 7, but how long is BE?',
    teach: 'Read the new proportion.',
    ask: 'What does the Side-Splitter Theorem give in △AEC?',
    answer: 'BD is parallel to EC and meets AE at B and AC at D, so it cuts those sides in the same ratio: AD/DC = AB/BE. BE is still unknown.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('AD'), TT('DC'), TG('AB')]);
    ctx.say();
    await ctx.play(S.eqs.add(`\\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('AB')}}{BE}`, { id: 'p' }).anim);
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), S.eqs.inset(), 0.4));
    await ctx.play(AnimGroup([fadeOf(S.f.aec, 0.5), flash(S.f.BE.line)]));
  });

  const ISO_OPTS = [{ id: 'iso', text: 'Isosceles' }, { id: 'equi', text: 'Equilateral' }, { id: 'right', text: 'Right' }];
  const ISO_SAY = {
    iso: 'Isosceles. The next steps show why: its angles at E and at C turn out to be equal.',
    equi: 'Its angle at B is clearly wider than 90°, far from the 60° of an equilateral triangle. Its angles at E and C turn out equal: it\'s isosceles.',
    right: 'Its angle at B is wider than 90°, the other two narrower: none is a right angle. Its angles at E and C turn out equal: isosceles.',
  };
  beat('isosceles-guess', {
    learn: 'BE and $BC$ (8 in) are both sides of △BCE, the triangle with corners B, C and E. What kind of triangle is it?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What kind of triangle is △BCE?',
    answer: 'Isosceles: its angles at E and C are equal (25° each here), so the sides facing them, BC and BE, are equal.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('BC')]);
    ctx.say();
    const f = S.f;
    await ctx.play(FadeIn(f.bce, { runTime: 0.6 }));
    await ctx.play(Indicate([f.names.B, f.names.C, f.names.E], { scale: 1.3, runTime: 0.7 }));
    const w = (S.opts = options(ctx, ISO_OPTS));
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'iso' });
    ctx.say(ISO_SAY[g] || ISO_SAY.iso, 'Isosceles.');
    await ctx.play(w.reveal('iso'));
    await ctx.wait(1.2);
  });

  beat('corr', {
    learn: 'BD ∥ EC, and line AE crosses both. So $\\measuredangle 3 = \\measuredangle 1$, by the Corresponding Angles Property.',
    teach: 'Watch ∡3 and ∡1 light up.',
    ask: 'Why is ∡3 = ∡1?',
    answer: 'BD and EC are parallel and line AE crosses both; ∡3 (at E) and ∡1 (at B) are corresponding angles, so they are equal by the Corresponding Angles Property.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL(mA(3)), TL(mA(1))]);
    ctx.say();
    const f = S.f;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, box(BIS.PROOF_BOX), S.eqs.inset(), 0.6)]));
    await ctx.play(AnimGroup([flash(f.BE.line), flash(f.BA.line, K.gold)]));
    f.arc3.set({ label: '3' });
    await ctx.play(f.arc3.show());
    await ctx.play(AnimGroup([f.arc3.flash(), f.arc1.flash()]));
  });

  beat('alt', {
    learn: 'Line BC crosses the same two parallels. So $\\measuredangle 4 = \\measuredangle 2$, by the Alternate Interior Angles Property.',
    teach: 'Watch ∡4 and ∡2 light up.',
    ask: 'Why is ∡4 = ∡2?',
    answer: 'BC crosses the parallels BD and EC; ∡4 (at C) and ∡2 (at B) are alternate interior angles, so they are equal by the Alternate Interior Angles Property.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL(mA(4)), TL(mA(2))]);
    ctx.say();
    const f = S.f;
    await ctx.play(flash(f.BC.line, K.pink));
    f.arc4.set({ label: '4' });
    await ctx.play(f.arc4.show());
    await ctx.play(AnimGroup([f.arc4.flash(), f.arc2.flash()]));
  });

  beat('angles-chain', {
    learn: 'The halves at B are equal, so by substitution their copies are equal too: $\\measuredangle 3 = \\measuredangle 4$. △BCE has two equal angles.',
    teach: 'Watch ∡3 and ∡4 take their places.',
    ask: 'How do ∡3 = ∡1, ∡4 = ∡2 and ∡1 = ∡2 give ∡3 = ∡4?',
    answer: 'Start from ∡1 = ∡2 (BD bisects ∠B) and substitute ∡3 for ∡1 and ∡4 for ∡2: ∡3 = ∡4. So △BCE has equal angles at E and C.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL(mA(3)), TL(mA(4))]);
    ctx.say();
    const eq = S.eqs, f = S.f;
    await ctx.play(eq.note(`${mA(3)} = ${mA(1)}`, { id: 'n3', near: 'p' }).anim);
    await ctx.play(eq.note(`${mA(4)} = ${mA(2)}`, { id: 'n4', near: 'n3' }).anim);
    await ctx.play(eq.add(`${lav(mA(1))} = ${lav(mA(2))}`, { id: 'ang' }).anim);
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('ang', `${lav(mA(3))} = ${lav(mA(4))}`, { extra: ['n3', 'n4'], key: [[mA(1), null], [mA(2), null], [null, mA(3)], [null, mA(4)]], runTime: 1.4 }));
    await ctx.play(AnimGroup([f.arc3.flash(), f.arc4.flash()]));
  });

  beat('iso-sides', {
    learn: 'Equal angles face equal sides: the Isosceles Triangle Converse. ∡3 faces $BC$ and ∡4 faces $BE$, so the two are equal.',
    teach: 'Watch BE turn pink like BC.',
    ask: 'Why is BE = BC?',
    answer: 'In △BCE the angles at E and C are equal (∡3 = ∡4). The side facing ∡3 is BC and the side facing ∡4 is BE, so by the Isosceles Triangle Converse, BE = BC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('BE'), TP('BC')]);
    ctx.say();
    const eq = S.eqs, f = S.f;
    await ctx.play(AnimGroup([eq.remove('n3'), eq.remove('n4')]));
    await ctx.play(AnimGroup([flash(f.BC.line, K.pink), f.arc3.flash()]));
    await ctx.play(AnimGroup([flash(f.BE.line), f.arc4.flash()]));
    f.BE.set({ color: K.pink, dash: null, width: 2 });
    await ctx.play(AnimGroup([f.tkIso[0].show(), f.tkIso[1].show()]));
    await ctx.play(eq.add(`${pink('BE')} = ${pink('BC')}`, { id: 'be' }).anim);
    await ctx.play(cam(ctx, box(BIS.PROOF_BOX), eq.inset(), 0.4));
  });

  beat('substitute', {
    learn: 'Now put $BC$ in place of $BE$ in the proportion. That proves the Angle Bisector Theorem; no step used this triangle\'s shape.',
    teach: 'Watch BC take BE\'s place.',
    ask: 'How does BE = BC finish the proof?',
    answer: 'Substituting BC for BE in AD/DC = AB/BE gives AD/DC = AB/BC, the Angle Bisector Theorem. Every step works for any triangle and any angle bisector.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('BE'), TP('BC')]);
    ctx.say();
    const eq = S.eqs, f = S.f;
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', `\\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('AB')}}{${pink('BC')}}`, { extra: ['be'], key: [['BE', null], [null, 'BC']], runTime: 1.4 }));
    await ctx.play(AnimGroup([fadeOf([f.BE.mobs, f.CE.mobs, f.dE, f.names.E, f.bce,
      f.ch.map((c) => c.mobs), f.tkIso.map((t) => t.mobs)], 0.6), f.arc3.hide(), f.arc4.hide(), eq.remove('be'), eq.remove('ang')]));
    await ctx.play(AnimGroup([flash(f.AD.line, K.vio), flash(f.DC.line, K.teal), flash(f.BA.line, K.gold), flash(f.BC.line, K.pink)]));
  });

  // ================================================================== using it: △AON
  const AON = BIS.AON;
  const aonCen = () => [(AON.O[0] + AON.N[0] + AON.A[0]) / 3, (AON.O[1] + AON.N[1] + AON.A[1]) / 3];
  beat('aon', {
    learn: 'Let\'s use it. In △AON, NR bisects ∠ONA. In millimeters, $OR = 15$, $RA = 20$ and $ON = 30$.',
    teach: 'Read the three lengths.',
    ask: 'What do we know about △AON?',
    answer: 'NR bisects the angle at N, cutting the opposite side OA at R. OR = 15 mm, RA = 20 mm and ON = 30 mm; NA is unknown.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('OR'), TT('RA'), TG('ON')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 3 }));
    camNow(ctx, BIS.AON_BOX, eq.inset());
    const sc = ctx.scene, seg = (p, q, c, o = {}) => CH5.seg(sc, p, q, Object.assign({ color: c, width: 2.5, z: 8 }, o));
    const lab = (p, q, tex, c) => FIG.sideLabel(ctx, p, q, tex, aonCen, { color: c });
    const a = (S.aon = {});
    a.ON = seg(AON.O, AON.N, K.gold); a.OR = seg(AON.O, AON.R, K.vio); a.RA = seg(AON.R, AON.A, K.teal); a.NA = seg(AON.N, AON.A, K.pink);
    a.NR = seg(AON.N, AON.R, K.text, { width: 2 });
    a.l = { ON: lab(AON.O, AON.N, '30', K.gold), OR: lab(AON.O, AON.R, '15', K.vio), RA: lab(AON.R, AON.A, '20', K.teal), NA: lab(AON.N, AON.A, '?', K.pink) };
    a.names = { O: FIG.name(ctx, AON.O, 'O', 225), N: FIG.name(ctx, AON.N, 'N', 315), A: FIG.name(ctx, AON.A, 'A', 90), R: FIG.name(ctx, AON.R, 'R', 160, { gap: 9 }) };
    a.dR = FIG.dot(AON.R);
    const r = arcR(ctx);
    a.arcs = [AN.arc(sc, AON.N, AON.O, AON.R, { color: K.lav, rpx: r, label: '', z: 12 }), AN.arc(sc, AON.N, AON.R, AON.A, { color: K.lav, rpx: r, label: '', z: 12 })];
    a.arcs.push(...FIG.arcTicks(a.arcs));
    await ctx.play(LaggedStart([a.ON, a.OR, a.RA, a.NA].map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([FadeIn(a.dR, { runTime: 0.3 }), ...Object.values(a.names).map((m) => Write(m, { runTime: 0.4 }))]));
    await ctx.play(a.NR.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup(a.arcs.map((m) => (m.show ? m.show() : Create(m, { runTime: 0.5 })))));
    await ctx.play(LaggedStart(['ON', 'OR', 'RA', 'NA'].map((k) => Write(a.l[k], { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  const AON_OPTS = [{ id: 'a40', text: '40' }, { id: 'a225', text: '22.5' }, { id: 'a35', text: '35' }];
  const AON_SAY = {
    a40: ['40. The theorem gives $\\tfrac{15}{20} = \\tfrac{30}{NA}$, and the Means-Extremes Property turns that into 15 · NA = 600, so NA = 40.', [TP('NA')]],
    a225: ['22.5 pairs $OR$ with NA, the side it doesn\'t touch. Each piece goes with the side it touches: $OR$ with $ON$, so NA = 40.', [TV('OR'), TG('ON')]],
    a35: ['35 adds 5, as $RA$ adds 5 to $OR$. But a proportion multiplies, it doesn\'t add: $\\tfrac{15}{20} = \\tfrac{30}{NA}$ gives NA = 40.', [TT('RA'), TV('OR')]],
  };
  beat('aon-guess', {
    learn: 'How long is $NA$?',
    teach: 'Tap 40, 22.5 or 35 below.',
    ask: 'In △AON, NR bisects ∠ONA, OR = 15, RA = 20 and ON = 30. How long is NA?',
    answer: '40 mm. The Angle Bisector Theorem gives OR/RA = ON/NA, so 15/20 = 30/NA; the Means-Extremes Property gives 15 · NA = 20 · 30 = 600, so NA = 40.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('NA')]);
    ctx.say();
    const eq = S.eqs, a = S.aon;
    const w = (S.opts = options(ctx, AON_OPTS));
    await ctx.play(cam(ctx, BIS.AON_BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a40' });
    const s = AON_SAY[g] || AON_SAY.a40;
    paint(ctx, s[1]);
    ctx.say(s[0], 'NA = 40 mm.');
    await ctx.play(w.reveal('a40'));
    await ctx.play(eq.add(`\\dfrac{${vio('OR')}}{${teal('RA')}} = \\dfrac{${gold('ON')}}{${pink('NA')}}`, { id: 'q' }).anim);
    await ctx.play(cam(ctx, BIS.AON_BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.play(eq.replace('q', `\\dfrac{${vio('15')}}{${teal('20')}} = \\dfrac{${gold('30')}}{${pink('NA')}}`,
      { extra: [a.l.OR, a.l.RA, a.l.ON], key: [['OR', null], ['RA', null], ['ON', null], [null, '15'], [null, '20'], [null, '30']], runTime: 1.4 }));
    await ctx.play(eq.add(`15 \\cdot ${pink('NA')} = 600`, { id: 'q2' }).anim);
    await ctx.play(eq.add(`${pink('NA')} = ${pink('40')}`, { id: 'q3' }).anim);
    a.l.NA.setContent('40');
    await ctx.play(Indicate(a.l.NA, { scale: 1.4, runTime: 0.8 }));
    await ctx.wait(1);
  });

  beat('aon-second', {
    learn: 'Now let AU bisect ∠OAN instead. Then $\\tfrac{OU}{UN} = \\tfrac{AO}{AN} = \\tfrac{35}{40} = \\tfrac{7}{8}$.',
    teach: 'Watch AU bisect ∠A and split ON.',
    ask: 'In the same triangle, AU bisects ∠OAN. In what ratio does U split ON?',
    answer: 'The sides beside the angle at A are AO = 15 + 20 = 35 and AN = 40, so by the Angle Bisector Theorem OU/UN = AO/AN = 35/40 = 7/8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('OU'), TT('UN')]);
    ctx.say();
    const eq = S.eqs, a = S.aon, sc = ctx.scene, r = arcR(ctx);
    await ctx.play(AnimGroup([S.opts.hide(), eq.clear(), fadeOf([a.NR.mobs, a.dR, a.names.R, a.arcs], 0.5)]));
    await ctx.play(cam(ctx, BIS.AON_BOX, eq.inset(), 0.5));
    // AO is one side now: gold, 35
    const seg = (p, q, c, o = {}) => CH5.seg(sc, p, q, Object.assign({ color: c, width: 2.5, z: 9 }, o));
    a.AO = seg(AON.O, AON.A, K.gold);
    a.l.AO = FIG.sideLabel(ctx, AON.O, AON.A, '35', aonCen, { color: K.gold });
    await ctx.play(AnimGroup([fadeOf([a.l.OR, a.l.RA, a.OR.mobs, a.RA.mobs], 0.4), a.AO.show({ runTime: 0.6 }), Write(a.l.AO, { runTime: 0.5 })]));
    await ctx.play(eq.add(`${gold('AO')} = 15 + 20 = ${gold('35')}`, { id: 'ao' }).anim);
    // the bisector from A, its two equal halves ticked
    a.AU = seg(AON.A, AON.U, K.text, { width: 2 });
    a.dU = FIG.dot(AON.U); a.nU = FIG.name(ctx, AON.U, 'U', 45, { gap: 6 }); // above ON, inside the triangle: the 30 and later the 14 and 16 sit below
    a.arcsA = [AN.arc(sc, AON.A, AON.O, AON.U, { color: K.lav, rpx: r + 6, label: '', z: 12 }), AN.arc(sc, AON.A, AON.U, AON.N, { color: K.lav, rpx: r + 6, label: '', z: 12 })];
    a.tickA = FIG.arcTicks(a.arcsA);
    await ctx.play(a.AU.show({ runTime: 0.7 }));
    await ctx.play(AnimGroup([FadeIn(a.dU, { runTime: 0.3 }), Write(a.nU, { runTime: 0.4 }), ...a.arcsA.map((m) => m.show()), ...a.tickA.map((m) => Create(m, { runTime: 0.5 }))]));
    // ON splits at U into OU (violet) and UN (teal); the 30 stays for the next step
    a.OU = seg(AON.O, AON.U, K.vio); a.UN = seg(AON.U, AON.N, K.teal);
    await ctx.play(AnimGroup([a.OU.show({ runTime: 0.6 }), a.UN.show({ runTime: 0.6 })]));
    await ctx.play(eq.add(`\\dfrac{${vio('OU')}}{${teal('UN')}} = \\dfrac{${gold('AO')}}{${pink('AN')}} = \\dfrac{7}{8}`, { id: 'r' }).anim);
    await ctx.play(cam(ctx, BIS.AON_BOX, eq.inset(), 0.4));
  });

  beat('aon-parts', {
    learn: 'So $OU$ is 7 parts and $UN$ is 8 parts of one size. ON = 30 is 7 + 8 = 15 parts of 2 mm: OU = 7 · 2 = 14 and UN = 8 · 2 = 16.',
    teach: 'Watch ON split into 15 equal parts.',
    ask: 'OU/UN = 7/8 and ON = 30. How long are OU and UN?',
    answer: 'OU/UN = 7/8 means OU is 7 and UN is 8 parts of one size, so ON = 30 is 7 + 8 = 15 equal parts of 30 ÷ 15 = 2 mm: OU = 7 · 2 = 14 mm and UN = 8 · 2 = 16 mm.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('OU'), TT('UN')]);
    ctx.say();
    const eq = S.eqs, a = S.aon, sc = ctx.scene;
    await ctx.play(eq.remove('ao'));
    // 15 equal parts of ON: gray ticks, the 7th at U
    a.parts = Array.from({ length: 14 }, (_, k) => CH5.ticks(sc, AON.O, AON.N, 1, { at: (k + 1) / 15, len: 9, color: K.muted, width: 1.6, z: 10 }));
    await ctx.play(LaggedStart(a.parts.map((t) => t.show({ runTime: 0.25 })), { lagRatio: 0.25 }));
    await ctx.play(AnimGroup([flash(a.ON.line, K.gold), Indicate(a.l.ON, { scale: 1.4, runTime: 0.8 })]));
    await ctx.play(eq.add(`${gold('30')} \\div 15 = 2`, { id: 'unit' }).anim);
    await ctx.play(AnimGroup([flash(a.OU.line, K.vio)]));
    await ctx.play(eq.add(`${vio('OU')} = 7 \\cdot 2 = 14`, { id: 'r2' }).anim);
    await ctx.play(AnimGroup([flash(a.UN.line, K.teal)]));
    await ctx.play(eq.add(`${teal('UN')} = 8 \\cdot 2 = 16`, { id: 'r3' }).anim);
    await ctx.play(cam(ctx, BIS.AON_BOX, eq.inset(), 0.4));
    a.l.OU = FIG.sideLabel(ctx, AON.O, AON.U, '14', aonCen, { color: K.vio }); a.l.UN = FIG.sideLabel(ctx, AON.U, AON.N, '16', aonCen, { color: K.teal });
    await ctx.play(AnimGroup([fadeOf([a.l.ON, a.ON.mobs], 0.4), Write(a.l.OU, { runTime: 0.5 }), Write(a.l.UN, { runTime: 0.5 })]));
  });

  // ================================================================== your turn: △OER
  const OER = BIS.OER;
  const oerCen = () => [(OER.O[0] + OER.E[0] + OER.R[0]) / 3, (OER.O[1] + OER.E[1] + OER.R[1]) / 3];
  const YT_OPTS = [{ id: 'r30', text: 'RO\u00a0=\u00a030, RE\u00a0=\u00a045' }, { id: 'r45', text: 'RO\u00a0=\u00a045, RE\u00a0=\u00a030' }, { id: 'r375', text: 'Both 37.5' }];
  const YT_SAY = {
    r30: ['Right. $\\tfrac{RO}{RE} = \\tfrac{18}{27} = \\tfrac{2}{3}$, and RO + RE = 120 − 18 − 27 = 75, which is 2 + 3 = 5 parts of 15: RO = 30 and RE = 45.', [TG('RO'), TP('RE')]],
    r45: ['That swaps them. $OV$ touches RO, so RO goes with the shorter piece: $\\tfrac{RO}{RE} = \\tfrac{18}{27}$, so RO = 30 and RE = 45.', [TV('OV'), TG('RO'), TP('RE')]],
    r375: ['Equal sides would put V at the middle of OE, but 18 ≠ 27. Instead $\\tfrac{RO}{RE} = \\tfrac{18}{27} = \\tfrac{2}{3}$: RO = 30 and RE = 45.', [TG('RO'), TP('RE')]],
  };
  beat('your-turn', {
    learn: 'Your turn. △OER has perimeter 120 mm, and RV bisects ∠ORE. $OV = 18$ and $VE = 27$. Find RO and RE.',
    teach: 'Tap one of the three boxes below.',
    ask: 'In △OER the perimeter is 120 mm, RV bisects ∠ORE, OV = 18 and VE = 27. How long are RO and RE?',
    answer: 'RO = 30 mm and RE = 45 mm. RO/RE = OV/VE = 18/27 = 2/3, so RO is 2 parts and RE 3 parts of one size; RO + RE + 45 = 120 gives RO + RE = 75, which is 2 + 3 = 5 parts of 15: RO = 2 · 15 = 30, RE = 3 · 15 = 45.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TV('OV'), TT('VE')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 3 }));
    camNow(ctx, BIS.OER_BOX, eq.inset());
    const sc = ctx.scene, seg = (p, q, c, o = {}) => CH5.seg(sc, p, q, Object.assign({ color: c, width: 2.5, z: 8 }, o));
    const lab = (p, q, tex, c) => FIG.sideLabel(ctx, p, q, tex, oerCen, { color: c });
    const y = (S.oer = {});
    y.RO = seg(OER.R, OER.O, K.gold); y.RE = seg(OER.R, OER.E, K.pink); y.OV = seg(OER.O, OER.V, K.vio); y.VE = seg(OER.V, OER.E, K.teal);
    y.RV = seg(OER.R, OER.V, K.text, { width: 2 });
    y.l = { RO: lab(OER.R, OER.O, '?', K.gold), RE: lab(OER.R, OER.E, '?', K.pink), OV: lab(OER.O, OER.V, '18', K.vio), VE: lab(OER.V, OER.E, '27', K.teal) };
    y.names = { O: FIG.name(ctx, OER.O, 'O', 225), E: FIG.name(ctx, OER.E, 'E', 315), R: FIG.name(ctx, OER.R, 'R', 90), V: FIG.name(ctx, OER.V, 'V', 270, { gap: 24 }) };
    y.dV = FIG.dot(OER.V);
    const r = arcR(ctx);
    y.arcs = [AN.arc(sc, OER.R, OER.O, OER.V, { color: K.lav, rpx: r, label: '', z: 12 }), AN.arc(sc, OER.R, OER.V, OER.E, { color: K.lav, rpx: r, label: '', z: 12 })];
    y.tickR = FIG.arcTicks(y.arcs);
    await ctx.play(LaggedStart([y.RO, y.RE, y.OV, y.VE].map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([FadeIn(y.dV, { runTime: 0.3 }), ...Object.values(y.names).map((m) => Write(m, { runTime: 0.4 }))]));
    await ctx.play(AnimGroup([y.RV.show({ runTime: 0.6 }), ...y.arcs.map((m) => m.show()), ...y.tickR.map((m) => Create(m, { runTime: 0.5 }))]));
    await ctx.play(LaggedStart(['OV', 'VE', 'RO', 'RE'].map((k) => Write(y.l[k], { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(eq.add(gray('\\rho\\,\\triangle OER = 120'), { id: 'rho' }).anim);
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, BIS.OER_BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r30' });
    const s = YT_SAY[g] || YT_SAY.r30;
    paint(ctx, s[1]);
    ctx.say(s[0], 'RO = 30 mm, RE = 45 mm.');
    await ctx.play(w.reveal('r30'));
    await ctx.play(eq.add(`\\dfrac{${gold('RO')}}{${pink('RE')}} = \\dfrac{${vio('18')}}{${teal('27')}} = \\dfrac{2}{3}`, { id: 'yr' }).anim);
    // the perimeter, less the 18 + 27 of OE: 45 and 120 leave, 75 arrives
    await ctx.play(eq.add(`${gold('RO')} + ${pink('RE')} + 45 = 120`, { id: 'ys' }).anim);
    await ctx.play(cam(ctx, BIS.OER_BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('ys', `${gold('RO')} + ${pink('RE')} = 75`, { key: [['+ 45', null], ['120', null], [null, '75']], runTime: 1.3 }));
    y.l.RO.setContent('30'); y.l.RE.setContent('45');
    await ctx.play(AnimGroup([Indicate(y.l.RO, { scale: 1.4, runTime: 0.8 }), Indicate(y.l.RE, { scale: 1.4, runTime: 0.8 })]));
    await ctx.wait(1);
  });

  beat('your-turn-why', {
    learn: 'Each side goes with the piece it touches: $RO$ and $OV$ meet at O, RE and VE meet at E. So the shorter side, RO, gets the shorter piece.',
    teach: 'Watch each side pair with its piece.',
    ask: 'Why is RO = 45, RE = 30 wrong?',
    answer: 'It pairs each side with the far piece. In OV/VE = RO/RE, each piece goes with the side it touches: OV and RO share the corner O, VE and RE share E. The shorter piece (18) sits next to the shorter side (30).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('RO'), TV('OV')]);
    ctx.say();
    const y = S.oer;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, BIS.OER_BOX, S.eqs.inset(), 0.5)]));
    await ctx.play(AnimGroup([flash(y.RO.line, K.gold), flash(y.OV.line, K.vio), Indicate(y.names.O, { scale: 1.5, runTime: 0.9 })]));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([flash(y.RE.line, K.pink), flash(y.VE.line, K.teal), Indicate(y.names.E, { scale: 1.5, runTime: 0.9 })]));
  });

  beat('oer-kind', {
    learn: 'Notice one more thing: OE = 18 + 27 = 45, the same length as RE. So △OER is isosceles.',
    teach: 'Watch the equal sides get their ticks.',
    ask: 'What kind of triangle is △OER, and why?',
    answer: 'Isosceles: OE = OV + VE = 18 + 27 = 45 mm, the same as RE = 45 mm.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = S.eqs, sc = ctx.scene, y = S.oer, u = ctx.uiScale;
    await ctx.play(eq.add(`OE = 18 + 27 = 45 = ${pink('RE')}`, { id: 'oe' }).anim);
    await ctx.play(cam(ctx, BIS.OER_BOX_UNDER, eq.inset(), 0.6));
    // the whole of OE: a gray bracket under it (below the 18, the 27 and the name V), labeled 45, with the tick on it
    const down = (px) => px * u / sc.cam.s;
    const deep = ctx.narrow ? 46 : 52, hook = 7;
    const bO = () => [OER.O[0], OER.O[1] - down(deep)], bE = () => [OER.E[0], OER.E[1] - down(deep)];
    const br = FIG.live([() => [OER.O[0], OER.O[1] - down(deep - hook)], bO, bE, () => [OER.E[0], OER.E[1] - down(deep - hook)]], { stroke: K.muted, width: 1.6, z: 8 });
    const l45 = FIG.wlab('45', () => FIG.lerp(bO(), bE(), 0.5), { valign: 'top', dy: 6 * u, size: ctx.narrow ? 15 : 17, color: K.muted });
    S.oerTicks = [CH5.ticks(sc, bO, bE, 1), CH5.ticks(sc, OER.R, OER.E, 1)];
    S.oerBracket = [br, l45];
    await ctx.play(AnimGroup([flash(y.OV.line), flash(y.VE.line)]));
    await ctx.play(AnimGroup([Create(br, { runTime: 0.6 }), Write(l45, { runTime: 0.5 })]));
    await ctx.play(AnimGroup(S.oerTicks.map((t) => t.show())));
    await ctx.play(AnimGroup([Indicate(l45, { scale: 1.3, runTime: 0.8 }), Indicate(y.l.RE, { scale: 1.3, runTime: 0.8 })]));
  });

  // ================================================================== back to the plane
  const BACK_SAY = {
    r78: ['You guessed $\\tfrac{AD}{DC} = \\tfrac{7}{8}$: right. The 7-inch edge gets the shorter piece of the back edge.', [TV('AD'), TT('DC')]],
    equal: ['AD = DC would need equal front edges. These are 7 and 8 inches, so $\\tfrac{AD}{DC} = \\tfrac{7}{8}$: D sits a little nearer A.', [TV('AD'), TT('DC')]],
    r87: ['8/7 pairs each piece with the far edge. $AD$ touches the 7-inch edge $BA$, so $\\tfrac{AD}{DC} = \\tfrac{7}{8}$.', [TV('AD'), TG('BA')]],
  };
  beat('resolve', {
    learn: 'Back to the plane. Its center line BD bisects the nose angle, so the theorem fixes how D cuts the back edge. Here\'s your saved guess.',
    teach: 'Watch 7 and 8 drop in; compare your saved guess.',
    ask: 'How does D divide the lopsided plane\'s back edge, and how did your guess compare?',
    answer: 'AD/DC = AB/BC = 7/8, by the Angle Bisector Theorem: the center line bisects the angle at the nose. The data fix only this ratio, not the two lengths.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.bx = BIS.PLANE.B[0]; S.by = BIS.PLANE.B[1]; S.sh = { t: 1 };
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, box(BIS.PLANE_BOX), eq.inset());
    const f = (S.f = makeFig(ctx));
    colorPlane(f); f.AD.set({ width: 3 }); f.DC.set({ width: 3 });
    f.arc1.set({ label: '1' }); f.arc2.set({ label: '2' });
    await ctx.play(planeAll(f));
    await ctx.play(eq.add(`\\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('AB')}}{${pink('BC')}}`, { id: 'r' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('r', `\\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('7')}}{${pink('8')}}`,
      { extra: [f.lBA, f.lBC], key: [['AB', null], ['BC', null], [null, '7'], [null, '8']], runTime: 1.4 }));
    const w = (S.opts = options(ctx, EDGE_OPTS));
    w.setDraft(S.edgeGuess); w.lock();
    await ctx.play(cam(ctx, box(BIS.PLANE_BOX), ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const a = BACK_SAY[S.edgeGuess] || BACK_SAY.r78;
    paint(ctx, a[1]);
    ctx.say(a[0], 'The back edge is cut 7 to 8.');
    await ctx.play(w.reveal('r78'));
  });

  beat('midpoint', {
    learn: 'On a symmetric plane the front edges are equal, so $\\tfrac{AB}{BC} = 1$. Then AD = DC too: the center line meets the back edge at its midpoint.',
    teach: 'Watch the plane turn symmetric.',
    ask: 'Where does the center line of a symmetric plane meet the back edge?',
    answer: 'At its midpoint: the front edges are equal, so AB/BC = 1, and the Angle Bisector Theorem gives AD/DC = 1, so AD = DC.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('AB'), TP('BC')]);
    ctx.say();
    const f = S.f, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.clear(), fadeOf([f.lBA, f.lBC], 0.4)]));
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'pieces', tex: `\\dfrac{${vio('AD')}}{${teal('DC')}}`, value: () => stNow().pieces, dp: 3 },
      { id: 'sides', tex: `\\dfrac{${gold('AB')}}{${pink('BC')}}`, value: () => stNow().sides, dp: 3 },
    ], { size: n ? 16 : 19, place: n ? 'top' : 'right' }));
    await ctx.play(AnimGroup([cam(ctx, box(BIS.SYM_BOX), ro.inset(), 0.8), ro.show()]));
    await ctx.play(E.tween(S.sh, { t: 0 }, { runTime: 2.2 }));
    await ctx.play(AnimGroup([f.tk[0].show(), f.tk[1].show(), f.tkBack[0].show(), f.tkBack[1].show()]));
    await ctx.play(AnimGroup([ro.flash('pieces'), ro.flash('sides'), Indicate(f.dD, { scale: 1.8, runTime: 0.9 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP_NARROW = [
    `\\begin{aligned}&\\text{A bisector of a triangle's angle}\\\\ &\\text{cuts the opposite side in the}\\\\ &\\text{ratio of the other two sides:}\\\\ &\\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('AB')}}{${pink('BC')}}\\end{aligned}`,
    '\\begin{aligned}&\\text{Each piece goes with}\\\\ &\\text{the side it touches.}\\end{aligned}',
  ];
  const KEEP_WIDE = [
    `\\begin{aligned}&\\text{A bisector of a triangle's angle cuts the opposite side}\\\\ &\\text{in the ratio of the other two sides: } \\dfrac{${vio('AD')}}{${teal('DC')}} = \\dfrac{${gold('AB')}}{${pink('BC')}}\\end{aligned}`,
    '\\text{Each piece goes with the side it touches.}',
  ];
  beat('takeaway', {
    learn: 'Keep this: a bisector splits the opposite side in the ratio of the two sides beside the angle, each piece with the side it touches.',
    teach: 'Read the two lines on screen.',
    ask: 'What is the one thing to keep from this lesson?',
    answer: 'The Angle Bisector Theorem: in a triangle, the bisector of an angle cuts the opposite side into two pieces whose ratio equals the ratio of the other two sides (AD/DC = AB/BC), and each piece goes with the side it touches.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 760 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 19 : 25;
    const keep = n ? KEEP_NARROW : KEEP_WIDE;
    // one size for both lines: the largest at which every line fits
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
    learn: 'Next: a baseball diamond and a softball diamond are both squares, with sides of 90 and 60 feet. How do their areas compare?',
    teach: 'Next: Perimeters and Areas',
    ask: 'A baseball diamond is a square 90 feet on a side; a softball diamond is a square 60 feet on a side. How do their areas compare?',
    answer: 'The next lesson shows that the ratio of their areas is the square of the ratio of their sides: (90/60)² = 2.25.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow;
    const big = n ? [0, 2.6] : [-3.6, 0], small = n ? [0, -3.6] : [3.8, 0];
    camNow(ctx, n ? [-3.4, -5.6, 3.4, 6] : [-7.2, -3.4, 6.6, 3.6]);
    const d1 = FIG.diamond(ctx, big, 4.5), d2 = FIG.diamond(ctx, small, 3);
    const l1 = FIG.wlab('90\\text{ ft}', [big[0] + 4.5 / Math.SQRT2 / 2, big[1] - 4.5 / Math.SQRT2 / 2], { align: 'left', valign: 'top', dx: 10 * ctx.uiScale, size: n ? 14 : 16, color: K.muted });
    const l2 = FIG.wlab('60\\text{ ft}', [small[0] + 3 / Math.SQRT2 / 2, small[1] - 3 / Math.SQRT2 / 2], { align: 'left', valign: 'top', dx: 10 * ctx.uiScale, size: n ? 14 : 16, color: K.muted });
    S.teaser = [d1, d2, l1, l2];
    await ctx.play(d1.show());
    await ctx.play(AnimGroup([d2.show(), Write(l1, { runTime: 0.5 }), Write(l2, { runTime: 0.5 })]));
  });

  root.LESSON = { title: 'The Angle Bisector Theorem', beats, tint: [] };
})(window);
