// "The A.A. Similarity Theorem": the opening quote, then the beats, written for someone meeting the theorem for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (redwoods) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity. The tree and the mirror: gold the mirror angles ∡AMB and ∡CMD, pink the third angles ∡A and ∡C (one beat),
// teal the tree's height AB, violet MB = 115 ft, lavender MD = 2 ft; CD and the right-angle marks white; the light ray gray dashed.
// The theorem: gold ∡A, ∡D and the copy's ∡EGH, pink ∡B and ∡E, violet ∡C and ∡F, lavender the copy's third side GH (and the
// second copy's). The shadows: teal the tree AB, violet its shadow BE, lavender DE, gold the shared ∡E. White letters and
// sides, gray scenery. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Poly, Dot, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const AA = root.AA, FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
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
  const pt = (p) => (typeof p === 'function' ? p() : p);
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), vio = (s) => col(K.vio, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  const mA = (v) => `\\measuredangle ${v}`;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption)
  const PATTERNS = ['AB', 'MB', 'MD', 'GH', 'BE', 'DE', '50^\\circ', '70^\\circ', ...['AMB', 'CMD', 'A', 'B', 'C', 'D', 'E', 'F', 'EGH'].map(mA)];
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
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // a world label with a halo
  const wlab = (tex, at, o = {}) => FIG.halo(new Label(tex, Object.assign({ at, size: 17, color: K.text, z: 22 }, o)));
  const lsz = (ctx) => (ctx.narrow ? 15 : 17);
  const flash = (mob, color = K.text) => ShowPassingFlash(mob, { color, strokeWidth: 7, runTime: 0.9 });

  // ================================================================== the redwood (hook)
  beat('redwoods', {
    learn: 'Redwoods are the tallest trees on Earth; they grow in northern California and southern Oregon. How could anyone measure one?',
    teach: 'Watch the redwood grow.',
    ask: 'How could anyone measure the height of a redwood, the tallest kind of tree on Earth?',
    answer: 'Not by climbing it with a tape measure; the lesson finds a way with a small mirror and similar triangles.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    const R = AA.REDWOOD;
    camNow(ctx, AA.REDWOOD_BOX);
    const coast = FIG.coast(ctx, R.ground, AA.REDWOOD_BOX[0], R.coast, AA.REDWOOD_BOX[2]);
    const tree = FIG.tree(ctx, R.foot, R.top, { boughs: 10, spread: 0.1 });
    const person = FIG.person(ctx, R.person, R.personH, { width: 1.6, eyeR: 1.4 });
    S.hook = [coast.mobs, tree.mobs, person.mobs];
    await ctx.play(coast.show());
    await ctx.play(person.show(0.4));
    await ctx.play(tree.show(2));
  });

  // ================================================================== the mirror scene (not to scale)
  const MI = AA.MIRROR;
  // every part of the tree-and-mirror picture, made once per visit (not yet on stage); S.walk.x is where the person stands
  const makeMirror = (ctx) => {
    const u = ctx.uiScale, n = ctx.narrow, sz = lsz(ctx);
    const Mr = {};
    Mr.ground = FIG.ground(AA.MIRROR_BOX[0] + 0.2, AA.MIRROR_BOX[2] - 0.1, MI.B[1]);
    Mr.tree = FIG.tree(ctx, MI.B, MI.A, { boughs: 8, spread: 0.12 });
    Mr.person = FIG.person(ctx, () => [S.walk.x, MI.D[1]], MI.C[1] - MI.D[1]);
    Mr.mirror = FIG.mirror(ctx, MI.M);
    Mr.note = wlab('\\text{not to scale}', [AA.MIRROR_BOX[2] - 0.2, AA.MIRROR_BOX[3] - 0.3], { align: 'right', size: n ? 12 : 13, color: K.muted });
    Mr.glint = new Dot([MI.M[0], MI.M[1] + 0.08], { r: 3, style: { fill: K.muted, stroke: 'none', width: 0 }, z: 16 });
    Mr.names = {
      A: FIG.name(ctx, MI.A, 'A', 90), B: FIG.name(ctx, MI.B, 'B', 230), M: FIG.name(ctx, MI.M, 'M', 90, { gap: 10 }),
      C: FIG.name(ctx, MI.C, 'C', 150), D: FIG.name(ctx, MI.D, 'D', 300),
    };
    Mr.ray = FIG.ray(ctx, [MI.A, MI.M, MI.C]);
    const rpx = n ? 22 : 28;
    Mr.arcM1 = AN.arc(ctx.scene, MI.M, MI.A, MI.B, { color: K.gold, rpx, label: '', z: 12 });
    Mr.arcM2 = AN.arc(ctx.scene, MI.M, MI.C, MI.D, { color: K.gold, rpx, label: '', z: 12 });
    Mr.sides = {
      BM: Line(MI.B, MI.M, { stroke: K.text, width: 2.5, z: 7 }), MD: Line(MI.M, MI.D, { stroke: K.text, width: 2.5, z: 7 }),
      CD: Line(MI.D, MI.C, { stroke: K.text, width: 2.5, z: 8 }),
      AM: Line(MI.A, MI.M, { stroke: K.text, width: 2.2, z: 10 }), MC: Line(MI.M, MI.C, { stroke: K.text, width: 2.2, z: 10 }),
    };
    Mr.sq = [FIG.square(ctx, MI.B, MI.A, MI.M), FIG.square(ctx, MI.D, MI.C, MI.M)];
    Mr.labels = {
      AB: wlab('?', [MI.B[0], MI.B[1] + 0.95], { align: 'right', dx: -9 * u, color: K.teal, size: sz + 2 }),
      CD: wlab('6\\text{ ft}', [MI.D[0], (MI.D[1] + MI.C[1]) / 2], { align: 'left', dx: (n ? 12 : 16) * u, color: K.text, size: sz }),
      MB: wlab('115\\text{ ft}', [(MI.B[0] + MI.M[0]) / 2, MI.B[1]], { valign: 'top', dy: 7 * u, color: K.vio, size: sz }),
      MD: wlab('2\\text{ ft}', [(MI.M[0] + MI.D[0]) / 2, MI.M[1]], { valign: 'top', dy: 7 * u, color: K.lav, size: sz }),
    };
    Mr.fill = [FIG.region([MI.A, MI.B, MI.M], K.text, 0.1), FIG.region([MI.C, MI.D, MI.M], K.text, 0.1)];
    Mr.dotC = FIG.dot(MI.C, { r: 3 });
    return Mr;
  };
  const MB_ = AA.MIRROR_BOX;

  beat('mirror', {
    learn: 'One way uses a small mirror laid faceup on level ground. Step back from the mirror until you can see the top of the tree in it.',
    teach: 'Watch the person step back.',
    ask: 'How is the mirror set up, and where does the person stand?',
    answer: 'The mirror lies faceup on level ground between the tree and the person, who steps back until the treetop shows in it.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, MB_);
    S.walk = { x: MI.start };
    const Mr = (S.mir = makeMirror(ctx));
    await ctx.play(AnimGroup([Create(Mr.ground, { runTime: 0.6 }), FadeIn(Mr.note, { runTime: 0.6 })]));
    await ctx.play(Mr.tree.show(1.2));
    await ctx.play(Mr.mirror.show());
    await ctx.play(Mr.person.show(0.4));
    await ctx.play(E.tween(S.walk, { x: MI.D[0] }, { runTime: 1.6 }));
    await ctx.play(FadeIn(Mr.glint, { runTime: 0.4 }));
    await ctx.play(Indicate(Mr.glint, { scale: 2, runTime: 0.8 }));
  });

  beat('points', {
    learn: 'Name the points: A is the treetop and B the foot of the tree, M is the mirror, C is the person\'s eye, and D is where the person stands.',
    teach: 'Read the five letters.',
    ask: 'What do the letters A, B, M, C and D mark?',
    answer: 'A the treetop, B the foot of the tree, M the mirror, C the eye, D the person\'s feet.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const Mr = S.mir;
    await ctx.play(FadeIn(Mr.dotC, { runTime: 0.3 }));
    await ctx.play(LaggedStart(['A', 'B', 'M', 'C', 'D'].map((k) => Write(Mr.names[k], { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  beat('light-path', {
    learn: 'Light from the treetop A bounces off the mirror at M into the eye at C. It leaves at the angle it arrives: $\\measuredangle AMB = \\measuredangle CMD$.',
    teach: 'Watch the ray bounce off the mirror.',
    ask: 'Why is ∡AMB = ∡CMD?',
    answer: 'Light leaves a mirror at the same angle at which it arrives, so the ray A → M makes the same angle with the ground as M → C.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('AMB')), TG(mA('CMD'))]);
    ctx.say();
    const Mr = S.mir;
    await ctx.play(fadeOf([Mr.glint], 0.3));
    await ctx.play(Mr.ray.show(1.4));
    await ctx.play(AnimGroup([Mr.arcM1.show(), Mr.arcM2.show()]));
  });

  beat('three-lengths', {
    learn: 'The eye is 6 feet up ($CD$ = 6), $MD$ = 2 feet and $MB$ = 115 feet. Tree and person both stand at right angles to the ground.',
    teach: 'Read the three lengths.',
    ask: 'Which lengths are known, and which angles are right angles?',
    answer: 'CD = 6 ft (the eye height), MD = 2 ft, MB = 115 ft; the angles at B and D are right angles.',
  }, async (ctx) => {
    paint(ctx, [TL('MD'), TV('MB')]);
    ctx.say();
    const Mr = S.mir;
    await ctx.play(fadeOf(Mr.mirror.word, 0.3));
    await ctx.play(AnimGroup([Create(Mr.sides.CD, { runTime: 0.5 }), Write(Mr.labels.CD, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(Mr.sides.MD, { runTime: 0.4 }), Write(Mr.labels.MD, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(Mr.sides.BM, { runTime: 0.7 }), Write(Mr.labels.MB, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Mr.sq[0].show(), Mr.sq[1].show()]));
    await ctx.play(Write(Mr.labels.AB, { runTime: 0.5 }));
  });

  const H_OPTS = [{ id: 'h123', text: '123 ft' }, { id: 'h345', text: '345 ft' }, { id: 'h690', text: '690 ft' }];
  beat('height-guess', {
    learn: 'How tall is the tree, $AB$? Make a guess now; at the end of the lesson we\'ll find it for sure.',
    teach: 'Tap 123 ft, 345 ft or 690 ft below.',
    ask: 'Guess: how tall is the tree?',
    answer: 'Held until the end: AB = 345 ft, found with the A.A. Similarity Theorem.',
  }, async (ctx) => {
    paint(ctx, [TT('AB')]);
    ctx.say();
    const w = (S.opts = options(ctx, H_OPTS));
    await ctx.play(cam(ctx, MB_, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hGuess = await ctx.ask(w, { default: 'h345' });
    ctx.say('Saved. Your guess comes back at the end of the lesson.', 'Guess saved for the end.');
    // point back at the "?" the guess is about; this also gives the saved answer a moment before Continue moves on
    await ctx.play(Indicate(S.mir.labels.AB, { scale: 1.6, runTime: 1.2 }));
    await ctx.wait(1.2);
  });

  beat('triangles', {
    learn: 'Two triangles: △ABM with the tree, △CDM with the person. If they\'re similar, their proportional sides give the tree\'s height.',
    teach: 'Watch the two triangles fill.',
    ask: 'Which two triangles does the mirror make?',
    answer: '△ABM (the tree, the ground to the mirror, the ray down) and △CDM (the person, the ground to the mirror, the ray up).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const Mr = S.mir;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, MB_, null, 0.6)]));
    await ctx.play(AnimGroup([Create(Mr.sides.AM, { runTime: 0.7 }), Create(Mr.sides.MC, { runTime: 0.7 })]));
    await ctx.play(LaggedStart(Mr.fill.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('angles-equal', {
    learn: 'Two pairs of angles are equal already: the mirror angles $\\measuredangle AMB$ and $\\measuredangle CMD$, and the right angles at B and D.',
    teach: 'Watch the equal angles pulse.',
    ask: 'Which pairs of angles in △ABM and △CDM are known to be equal?',
    answer: 'The mirror angles ∡AMB = ∡CMD, and the right angles ∡B = ∡D.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('AMB')), TG(mA('CMD'))]);
    ctx.say();
    const Mr = S.mir;
    await ctx.play(AnimGroup([Mr.arcM1.flash(), Mr.arcM2.flash()]));
    await ctx.play(AnimGroup([Indicate(Mr.sq[0], { scale: 1.5, runTime: 0.8 }), Indicate(Mr.sq[1], { scale: 1.5, runTime: 0.8 })]));
  });

  const THIRD_OPTS = [{ id: 'equal', text: 'Equal too' }, { id: 'maybe', text: 'Not necessarily' }];
  const THIRD_SAY = {
    equal: 'Equal. Each triangle\'s angles add to 180°, so when two pairs match, the third pair does too: that is the Third Angles Corollary.',
    maybe: 'They must be equal: in each triangle the third angle is 180° minus the other two, and those two match.',
  };
  beat('third-angle', {
    learn: 'What about the third pair of angles, $\\measuredangle A$ and $\\measuredangle C$?',
    teach: 'Tap Equal too or Not necessarily below.',
    ask: 'In △ABM and △CDM, two pairs of angles are equal. What about the third pair, ∡A and ∡C?',
    answer: 'They are equal too: each triangle\'s angles add to 180°, so the third angle is 180° minus the other two (the Third Angles Corollary).',
  }, async (ctx) => {
    paint(ctx, [TP(mA('A')), TP(mA('C'))]);
    ctx.say();
    const rpx = ctx.narrow ? 22 : 28;
    S.arcA = AN.arc(ctx.scene, MI.A, MI.B, MI.M, { color: K.pink, rpx, label: '?', labelColor: K.pink, size: ctx.narrow ? 14 : 16, z: 12 });
    // on a phone the small triangle has no room for a "?" beside M, D and the lengths: the pink arc and the pink ∡C in the caption
    // mark it there
    S.arcC = AN.arc(ctx.scene, MI.C, MI.D, MI.M, { color: K.pink, rpx: ctx.narrow ? 18 : rpx, label: ctx.narrow ? '' : '?', labelColor: K.pink, size: 16, z: 12 });
    await ctx.play(AnimGroup([S.arcA.show(), S.arcC.show()]));
    const w = (S.opts = options(ctx, THIRD_OPTS));
    await ctx.play(cam(ctx, MB_, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    paint(ctx);
    ctx.say(THIRD_SAY[g] || THIRD_SAY.equal, 'The third angles are equal too.');
    await ctx.play(w.reveal('equal'));
    S.arcA.set({ label: '' }); S.arcC.set({ label: '' });
    await ctx.play(AnimGroup([S.arcA.flash(), S.arcC.flash()]));
  });

  beat('sides-question', {
    learn: 'All three pairs of angles match. But similar triangles need proportional sides as well. Do equal angles force that?',
    teach: 'Read the question in gray.',
    ask: 'Equal angles are half of being similar. What is the other half, and is it automatic?',
    answer: 'Proportional sides, such as AB/CD = MB/MD. Whether equal angles force them is the question the rest of the lesson answers.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, MB_, eq.inset(), 0.6)]));
    await ctx.play(eq.add(gray('\\dfrac{AB}{CD} = \\dfrac{MB}{MD}\\;?'), { id: 'q' }).anim);
  });

  // ================================================================== the theorem: △ABC and △DEF with two pairs of equal angles
  const triBox = (ctx) => (ctx.narrow ? AA.TRI_BOX_NARROW : AA.TRI_BOX);
  const defPt = (k) => () => AA.def(S.st.ef)[k];
  const makeTheorem = (ctx) => {
    const A = AA.abc(ctx.narrow), sz = ctx.narrow ? 17 : 19;
    S.abcPts = A;
    S.ABC = CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: A[id] })), { nameSize: sz });
    S.DEF = CH10.poly(ctx.scene, ['D', 'E', 'F'].map((id) => ({ id, p: defPt(id) })), { nameSize: sz });
  };
  const arcR = (ctx) => (ctx.narrow ? 20 : 26);
  const markAngles = (ctx, labels) => {
    const r = arcR(ctx), s = ctx.narrow ? 13 : 15;
    const o = (c, l) => ({ color: c, radius: r, label: labels ? l : '' });
    S.arcs = {
      A: S.ABC.mark('A', o(K.gold, '50^\\circ')), D: S.DEF.mark('D', o(K.gold, '50^\\circ')),
      B: S.ABC.mark('B', o(K.pink, '70^\\circ')), E: S.DEF.mark('E', o(K.pink, '70^\\circ')),
    };
    for (const m of Object.values(S.arcs)) m.set({ size: s, labelColor: m === S.arcs.A || m === S.arcs.D ? K.gold : K.pink });
  };

  beat('two-triangles', {
    learn: 'Leave the tree for a moment. △ABC has angles of $50^\\circ$ at A and $70^\\circ$ at B; △DEF has the same two angles at D and E.',
    teach: 'Watch two new triangles draw on.',
    ask: 'What do △ABC and △DEF have in common?',
    answer: 'Two pairs of equal angles: 50° at A and at D, 70° at B and at E.',
  }, async (ctx) => {
    paint(ctx, [TG('50^\\circ'), TP('70^\\circ')]);
    await wipe(ctx);
    ctx.say();
    S.st = { ef: AA.EF_START };
    camNow(ctx, triBox(ctx));
    makeTheorem(ctx);
    await ctx.play(S.ABC.show());
    await ctx.play(S.DEF.show());
    markAngles(ctx, true);
    await ctx.play(LaggedStart([S.arcs.A, S.arcs.D, S.arcs.B, S.arcs.E].map((m) => m.show()), { lagRatio: 0.3 }));
  });

  const SIZE_TODO = (k) => `sizes tried: ${Math.min(k, 2)} of 2`;
  // each value is a full-size fraction, as large as the ratio it belongs to
  const bigRatio = (v) => CH10.ratioTex(v).replace('\\tfrac', '\\dfrac');
  // every value sits in a slot as wide as the widest fraction it can show (10/13), so the readout keeps one layout from the first
  // frame (a phone never reflows from one row into two); on a laptop the slot also reaches down, which spaces the stacked rows
  const slotted = (ctx, v) => `\\mathrlap{${bigRatio(v)}}\\rule[${ctx.narrow ? 0 : -1.25}em]{1.35em}{0em}`;
  const sideRatios = () => {
    const P = AA.def(S.st.ef), A = S.abcPts;
    return { ba: AA.dist(A.B, A.A) / AA.dist(P.E, P.D), bc: AA.dist(A.B, A.C) / AA.dist(P.E, P.F), ac: AA.dist(A.A, A.C) / AA.dist(P.D, P.F) };
  };
  beat('fixed-shape', {
    learn: 'Drag the white dot at F to resize △DEF; its angles at D and E stay $50^\\circ$ and $70^\\circ$. Watch the three side ratios as it changes size.',
    teach: 'Drag the white dot at F, twice.',
    ask: 'As △DEF changes size with ∡D = ∡A and ∡E = ∡B, what happens to BA/ED, BC/EF and AC/DF?',
    answer: 'They change together and stay equal to each other: the sides stay proportional, so the triangles stay similar.',
  }, async (ctx) => {
    paint(ctx, [TG('50^\\circ'), TP('70^\\circ')]);
    ctx.say();
    const n = ctx.narrow;
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'ba', tex: '\\dfrac{BA}{ED}', value: () => slotted(ctx, sideRatios().ba) },
      { id: 'bc', tex: '\\dfrac{BC}{EF}', value: () => slotted(ctx, sideRatios().bc) },
      { id: 'ac', tex: '\\dfrac{AC}{DF}', value: () => slotted(ctx, sideRatios().ac) },
    ], { size: n ? 15 : 19, place: n ? 'top' : 'right' }));
    const sizes = new Set();
    S.counter = T(SIZE_TODO(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    // the angle labels go while the triangle changes size (a small △DEF has no room for them); the arcs stay
    for (const m of Object.values(S.arcs)) m.set({ label: '' });
    await ctx.play(AnimGroup([cam(ctx, triBox(ctx), ins(ro.inset(), counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const [lo, hi] = AA.EF_RANGE;
    const proj = CH10.onSegment([AA.E[0] + lo, AA.E[1]], [AA.E[0] + hi, AA.E[1]], { snapT: AA.EF_SNAP / (hi - lo) });
    const h = (S.hF = CH10.handle(ctx.scene, defPt('F')(), { id: 'F', project: proj, valueText: (p) => `side EF is ${CH10.num(p[0] - AA.E[0], { dp: 1 })} units` }));
    const finish = () => {
      S.counter.setContent(SIZE_TODO(sizes.size));
      if (sizes.size >= 2) {
        try { ctx.say('At both sizes you tried, the three ratios stayed equal: △DEF\'s sides stayed proportional to △ABC\'s.', 'The three ratios stayed equal.'); } catch (e) { /* moved on */ }
      }
      ctx.store.ef = S.st.ef; ctx.store.sizes = [...sizes];
      ctx.poke();
    };
    h.on('change', (v) => { S.st.ef = Math.round((v.p[0] - AA.E[0]) * 1000) / 1000; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) sizes.add(Math.round(S.st.ef * 10));
      finish();
    });
    if (ctx.rebuilding) {
      if (ctx.store.ef !== undefined) { S.st.ef = ctx.store.ef; h.setDraft(defPt('F')()); }
      for (const x of ctx.store.sizes || []) sizes.add(x);
      S.counter.setContent(SIZE_TODO(sizes.size));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => sizes.size >= 2, progress: () => sizes.size });
    h.lock();
    await moveOn(ctx);
  });

  const AA_CARD = { name: 'The A.A. Similarity Theorem', text: 'If two angles of one triangle equal two angles of another, the two triangles are similar.' };
  beat('theorem', {
    learn: 'So two pairs of equal angles fix a triangle\'s shape. This is the *A.A. Similarity Theorem*; A.A. stands for "angle, angle."',
    teach: 'Read the theorem card.',
    ask: 'What does the A.A. Similarity Theorem say?',
    answer: 'If two angles of one triangle equal two angles of another, the triangles are similar.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.hF.mobs, S.counter], 0.4)]));
    const c = (S.card = cardOf(ctx, AA_CARD.name, AA_CARD.text));
    await ctx.play(cam(ctx, triBox(ctx), ins(S.ro.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== the proof
  beat('proof-need', {
    learn: 'Two sizes are not a proof. To prove the theorem, we must show these three ratios are equal at every size.',
    teach: 'Read the goal in gray.',
    ask: 'Why isn\'t dragging F enough, and what must a proof show?',
    answer: 'Trying two sizes is not a proof; a proof must show BA/ED = BC/EF = AC/DF for any two triangles with two pairs of equal angles.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), S.ro.hide()]));
    // △DEF goes back to its first size, 1.6 times △ABC
    await ctx.play(E.tween(S.st, { ef: AA.EF_START }, { runTime: 0.8 }));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.6));
    await ctx.play(eq.add(gray('\\dfrac{BA}{ED} = \\dfrac{BC}{EF} = \\dfrac{AC}{DF}\\;?'), { id: 'goal' }).anim);
  });

  const sketchSpec = (ctx) => (ctx.narrow ? AA.SKETCH_NARROW : AA.SKETCH);
  const sketchBox = (ctx) => (ctx.narrow ? [-3, -2.2, 3.4, 9.6] : AA.SKETCH_BOX);
  beat('tool', {
    learn: 'One result gives proportional sides: the Side-Splitter Corollary. A line parallel to a side cuts off pieces proportional to the whole sides.',
    teach: 'Watch the Side-Splitter sketch flash.',
    ask: 'Which earlier result gives proportional sides, and what does it need?',
    answer: 'The Side-Splitter Corollary: in a triangle cut by a line parallel to one side, the pieces cut off are proportional to the whole sides.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.sketch = FIG.sketch(ctx, sketchSpec(ctx));
    await ctx.play(cam(ctx, sketchBox(ctx), S.eqs.inset(), 0.8));
    await ctx.play(S.sketch.show());
    await ctx.play(Indicate(S.sketch.cut, { scale: 1.2, color: K.text, runTime: 1 }));
  });

  const IDEA_OPTS = [{ id: 'par', text: 'Parallel to DF' }, { id: 'cross', text: 'Crossing DF' }, { id: 'on', text: 'On top of DF' }];
  const IDEA_SAY = {
    par: 'Parallel. The copy\'s top angle is a copy of $\\measuredangle A$, which equals $\\measuredangle D$: equal corresponding angles make parallel lines.',
    cross: 'It can\'t cross DF: the copy\'s top angle equals $\\measuredangle A$, which equals $\\measuredangle D$, so its third side runs parallel to DF.',
    on: 'Only if the triangles were the same size. △ABC is smaller, so the copy\'s third side sits inside △DEF, parallel to DF.',
  };
  // on a phone the boxes shrink the figure, and D's name above the apex would sit in line between B and C ("B D C"): while the
  // boxes are up, it moves round to the right of the apex, level with it (S.dHead.k blends from its own place, 0, to the new heading, 1)
  const steerD = (ctx) => {
    const lab = S.DEF.mobs.find((m) => m.content === '\\mathrm{D}');
    if (!lab) return;
    const u = ctx.uiScale;
    lab.addUpdater(() => {
      const st = S.dHead;
      if (!st || !st.k) return;
      const h = st.deg * Math.PI / 180, ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = 12 * u + Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
      lab.dx += (ux * off - lab.dx) * st.k; lab.dy += (-uy * off - lab.dy) * st.k;
    });
  };
  beat('proof-idea', {
    learn: 'But △DEF has no line parallel to a side. Picture this copy of △ABC in the corner at E: how will its side across from E lie?',
    teach: 'Tap Parallel, Crossing or On top of DF.',
    ask: 'A copy of △ABC is to be fitted into the corner of △DEF at E. How will its side across from E lie, compared with DF?',
    answer: 'Parallel to DF: the copy\'s top angle equals ∡A, which equals ∡D, and equal corresponding angles make parallel lines.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const A = S.abcPts, cp = AA.copyE();
    await ctx.play(AnimGroup([S.sketch ? FIG.fade(S.sketch.mobs, 0.4) : E.Wait(0.01), S.eqs.clear()]));
    await ctx.play(cam(ctx, triBox(ctx), S.eqs.inset(), 0.6));
    const ghost = (S.ghost = S.ABC.copy({ color: K.muted }));
    for (const s of ['AB', 'BC', 'CA']) ghost.side(s).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.4 }));
    // the copy only lifts off △ABC: where its side lands in the corner is the question, so it slides there after the guess
    const lift = ctx.narrow ? [0.55, 0.2] : [0.6, 0.45], up = (p) => [p[0] + lift[0], p[1] + lift[1]];
    await ctx.play(ghost.moveTo(CH10.sim(A.B, A.C, up(A.B), up(A.C)), { runTime: 0.8 }));
    const w = (S.opts = options(ctx, IDEA_OPTS));
    if (ctx.narrow) { S.dHead = { deg: -5, k: 0 }; steerD(ctx); }
    await ctx.play(AnimGroup([cam(ctx, triBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6),
      ctx.narrow ? E.tween(S.dHead, { k: 1 }, { runTime: 0.6 }) : E.Wait(0.01)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par' });
    paint(ctx, g === 'on' ? [] : [TG(mA('A')), TG(mA('D'))]);
    ctx.say(IDEA_SAY[g] || IDEA_SAY.par, 'The copy\'s third side is parallel to DF.');
    await ctx.play(ghost.moveTo(CH10.sim(up(A.B), up(A.C), AA.E, cp.H), { runTime: 1.4 }));
    await ctx.play(w.reveal('par'));
    await ctx.play(flash(ghost.side('AC').line));
  });

  beat('copy-points', {
    learn: 'The copy\'s sides along ED and EF are BA and BC, the lengths in our goal. Mark G with EG = BA, H with EH = BC, and draw GH.',
    teach: 'Watch the compass mark G and H.',
    ask: 'How are G and H chosen?',
    answer: 'G on ED with EG = BA and H on EF with EH = BC, measured off with a compass; then GH is drawn.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const A = S.abcPts, cp = AA.copyE(), D = AA.def(AA.EF_START);
    await ctx.play(AnimGroup([S.opts.hide(), FIG.fade(S.ghost.mobs, 0.5), S.dHead ? E.tween(S.dHead, { k: 0 }, { runTime: 0.5 }) : E.Wait(0.01)]));
    await ctx.play(cam(ctx, triBox(ctx), S.eqs.inset(), 0.5));
    // one tick on BA and EG, two on BC and EH
    S.tk = [CH5.ticks(ctx.scene, A.B, A.A, 1), CH5.ticks(ctx.scene, A.B, A.C, 2)];
    await ctx.play(AnimGroup(S.tk.map((t) => t.show())));
    S.cmp = [
      CH5.compass(ctx.scene, D.E, AA.AB, { from: AA.ANG.B - 10, to: AA.ANG.B + 10, keepArm: false }),
      CH5.compass(ctx.scene, D.E, AA.BC, { from: -10, to: 10, keepArm: false }),
    ];
    S.G = FIG.dot(cp.G); S.H = FIG.dot(cp.H);
    // G's name sits up and left, clear of the compass arc, which crosses ED at G
    S.Gn = FIG.name(ctx, cp.G, 'G', 115); S.Hn = FIG.name(ctx, cp.H, 'H', 270);
    S.tk.push(CH5.ticks(ctx.scene, D.E, cp.G, 1), CH5.ticks(ctx.scene, D.E, cp.H, 2));
    await ctx.play(S.cmp[0].swing({ runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(S.G, { runTime: 0.3 }), Write(S.Gn, { runTime: 0.4 }), S.tk[2].show()]));
    await ctx.play(S.cmp[1].swing({ runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(S.H, { runTime: 0.3 }), Write(S.Hn, { runTime: 0.4 }), S.tk[3].show()]));
    S.GH = Line(cp.G, cp.H, { stroke: K.text, width: 2.5, z: 11 });
    await ctx.play(Create(S.GH, { runTime: 0.7 }));
  });

  beat('sas', {
    learn: 'EG = BA, EH = BC, and the angles between those sides match: $\\measuredangle E = \\measuredangle B$. So △GEH ≅ △ABC by S.A.S.',
    teach: 'Watch the copy fill.',
    ask: 'Why is △GEH congruent to △ABC?',
    answer: 'EG = BA and EH = BC by construction, and the included angles ∡E = ∡B are given: S.A.S.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('E')), TP(mA('B'))]);
    ctx.say();
    const cp = AA.copyE();
    S.gehFill = FIG.region([cp.G, AA.E, cp.H], K.text, 0.12);
    await ctx.play(FadeIn(S.gehFill, { runTime: 0.6 }));
    await ctx.play(AnimGroup([S.arcs.E.flash(), S.arcs.B.flash()]));
    await ctx.play(AnimGroup(S.tk.map((t) => Indicate(t.mob || t.mobs, { scale: 1.4, runTime: 0.7 }))));
  });

  beat('parallel', {
    learn: 'Matching parts of congruent triangles are equal, so $\\measuredangle EGH = \\measuredangle A$. And $\\measuredangle A = \\measuredangle D$ was given, so $\\measuredangle EGH = \\measuredangle D$.',
    teach: 'Watch ∡A give way to ∡D.',
    ask: 'Why is ∡EGH = ∡D?',
    answer: '∡EGH = ∡A because △GEH ≅ △ABC, and ∡A = ∡D is given; substituting gives ∡EGH = ∡D.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('EGH')), TG(mA('A')), TG(mA('D'))]);
    ctx.say();
    const cp = AA.copyE(), eq = S.eqs;
    S.arcG = AN.arc(ctx.scene, cp.G, AA.E, cp.H, { color: K.gold, rpx: arcR(ctx), label: '', z: 12 });
    await ctx.play(S.arcG.show());
    await ctx.play(AnimGroup([S.arcG.flash(), S.arcs.A.flash()]));
    await ctx.play(eq.add(`${gold(mA('A'))} = ${gold(mA('D'))}`, { id: 'ad' }).anim);
    await ctx.play(eq.add(`${gold(mA('EGH'))} = ${gold(mA('A'))}`, { id: 'ga' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('ga', `${gold(mA('EGH'))} = ${gold(mA('D'))}`, { extra: ['ad'], key: [[mA('A'), null]], runTime: 1.3 }));
    await ctx.play(AnimGroup([S.arcG.flash(), S.arcs.D.flash()]));
  });

  beat('gh-parallel', {
    learn: 'Where ED crosses GH and DF, $\\measuredangle EGH$ and $\\measuredangle D$ are corresponding angles. They\'re equal, so $GH \\parallel DF$: the Corresponding Angles Test.',
    teach: 'Watch GH turn lavender.',
    ask: 'Why is GH parallel to DF?',
    answer: '∡EGH and ∡EDF are corresponding angles of GH and DF cut by ED, and they are equal, so GH ∥ DF (Corresponding Angles Test).',
  }, async (ctx) => {
    paint(ctx, [TG(mA('EGH')), TG(mA('D')), TL('GH')]);
    ctx.say();
    const cp = AA.copyE(), D = AA.def(AA.EF_START);
    await ctx.play(flash(Line(D.E, D.D, { stroke: K.text, width: 2, z: 2 })));
    await ctx.play(E.Transform(S.GH, { stroke: K.lav }, { runTime: 0.6 }));
    S.GH.set({ stroke: K.lav });
    S.ch1 = [FIG.chevrons(ctx, cp.G, cp.H, 1, { color: K.text }), FIG.chevrons(ctx, D.D, D.F, 1, { color: K.text })];
    await ctx.play(AnimGroup(S.ch1.map((c) => c.show())));
  });

  beat('split', {
    learn: 'With $GH \\parallel DF$, the Side-Splitter Corollary applies in △DEF: the pieces from E are proportional to the whole sides, $\\tfrac{EG}{ED} = \\tfrac{EH}{EF}$.',
    teach: 'Read the new proportion.',
    ask: 'What does the Side-Splitter Corollary give in △DEF?',
    answer: 'Because GH ∥ DF, the pieces cut off are proportional to the whole sides: EG/ED = EH/EF.',
  }, async (ctx) => {
    paint(ctx, [TL('GH')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.clear());
    await ctx.play(eq.add(gray('EG = BA'), { id: 'eg' }).anim);
    await ctx.play(eq.add(gray('EH = BC'), { id: 'eh' }).anim);
    await ctx.play(eq.add('\\dfrac{EG}{ED} = \\dfrac{EH}{EF}', { id: 'p1' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
  });

  beat('swap-in', {
    learn: 'Substitute $EG = BA$ and $EH = BC$: $\\tfrac{BA}{ED} = \\tfrac{BC}{EF}$. Two pairs of matching sides of △ABC and △DEF are proportional.',
    teach: 'Watch BA and BC take their places.',
    ask: 'What does substituting EG = BA and EH = BC give?',
    answer: 'BA/ED = BC/EF: two pairs of corresponding sides are proportional.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.wait(0.3);
    await ctx.play(S.eqs.replace('p1', '\\dfrac{BA}{ED} = \\dfrac{BC}{EF}', { extra: ['eg', 'eh'], key: [['EG', null], ['EH', null]], runTime: 1.4 }));
  });

  beat('second-copy', {
    learn: '$\\tfrac{AC}{DF}$ is still missing. Fit a copy at D, AB on DE and AC on DF: its third side is parallel to EF, and the same steps give $\\tfrac{BA}{ED} = \\tfrac{AC}{DF}$.',
    teach: 'Watch a second copy fit at D.',
    ask: 'Which ratio is still missing, and how is it found?',
    answer: 'AC/DF. A second copy of △ABC in the corner at D (DG₂ = AB along DE, DH₂ = AC along DF) has its third side parallel to EF; the same steps give BA/ED = AC/DF.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = S.eqs, A = S.abcPts, c2 = AA.copyD(), D = AA.def(AA.EF_START);
    await ctx.play(AnimGroup([eq.remove('eg'), eq.remove('eh'), FIG.fade([S.G, S.H, S.Gn, S.Hn, S.GH, S.gehFill, S.ch1.map((c) => c.mobs),
      S.tk.map((t) => t.mobs), S.cmp.map((c) => c.mobs)], 0.6), S.arcG.hide()]));
    const ghost = (S.ghost2 = S.ABC.copy({ color: K.muted }));
    for (const s of ['AB', 'BC', 'CA']) ghost.side(s).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.4 }));
    await ctx.play(ghost.moveTo(CH10.sim(A.A, A.B, D.D, c2.G2), { runTime: 1.6 }));
    // one tick on AB and DG₂, three on AC and DH₂: the copy's sides along DE and DF
    S.tk2 = [CH5.ticks(ctx.scene, A.A, A.B, 1), CH5.ticks(ctx.scene, D.D, c2.G2, 1), CH5.ticks(ctx.scene, A.A, A.C, 3), CH5.ticks(ctx.scene, D.D, c2.H2, 3)];
    await ctx.play(LaggedStart(S.tk2.map((t) => t.show()), { lagRatio: 0.3 }));
    S.G2H2 = Line(c2.G2, c2.H2, { stroke: K.lav, width: 2.5, z: 11 });
    await ctx.play(Create(S.G2H2, { runTime: 0.6 }));
    S.ch2 = [FIG.chevrons(ctx, c2.G2, c2.H2, 2, { color: K.text }), FIG.chevrons(ctx, D.E, D.F, 2, { color: K.text })];
    await ctx.play(AnimGroup(S.ch2.map((c) => c.show())));
    await ctx.play(eq.add('\\dfrac{BA}{ED} = \\dfrac{AC}{DF}', { id: 'p2' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
  });

  beat('chain', {
    learn: 'All three pairs of sides are proportional, and the third angles match by the Third Angles Corollary, $\\measuredangle C = \\measuredangle F$. So △ABC ∼ △DEF.',
    teach: 'Watch the two proportions join.',
    ask: 'How do the two proportions finish the proof?',
    answer: 'They share BA/ED, so BA/ED = BC/EF = AC/DF; with ∡C = ∡F (third angles), all angles are equal and all sides proportional: △ABC ∼ △DEF.',
  }, async (ctx) => {
    paint(ctx, [TV(mA('C')), TV(mA('F'))]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([FIG.fade([S.ghost2.mobs, S.G2H2, S.ch2.map((c) => c.mobs), S.tk2.map((t) => t.mobs)], 0.5)]));
    await ctx.play(eq.merge(['p1', 'p2'], '\\dfrac{BA}{ED} = \\dfrac{BC}{EF} = \\dfrac{AC}{DF}', { runTime: 1.4 }));
    const r = arcR(ctx);
    S.arcs.C = S.ABC.mark('C', { color: K.vio, radius: r, label: '' });
    S.arcs.F = S.DEF.mark('F', { color: K.vio, radius: r, label: '' });
    await ctx.play(AnimGroup([S.arcs.C.show(), S.arcs.F.show()]));
    await ctx.play(eq.add('\\triangle ABC \\sim \\triangle DEF', { id: 'sim' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
  });

  // ================================================================== the corollary
  const COR = { name: 'Third Triangle Similarity Corollary', text: 'If two triangles are each similar to a third triangle, they are similar to each other.' };
  const coroBox = (ctx) => (ctx.narrow ? AA.CORO_BOX_NARROW : AA.CORO_BOX);
  beat('corollary', {
    learn: 'If two triangles are each similar to a third, both have its angles; by A.A. they\'re similar: the *Third Triangle Similarity Corollary*.',
    teach: 'Read the corollary card.',
    ask: 'If two triangles are each similar to a third, why are they similar to each other?',
    answer: 'Each has the third triangle\'s angles, so they have two pairs of equal angles with each other; by A.A. they are similar.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const T3 = AA.coro(ctx.narrow), r = ctx.narrow ? 16 : 20;
    const c = (S.card = cardOf(ctx, COR.name, COR.text));
    camNow(ctx, coroBox(ctx), c.inset());
    S.coro = T3.map((t) => CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: t[id] })), { names: false }));
    await ctx.play(LaggedStart(S.coro.map((p) => p.show({ runTime: 0.7 })), { lagRatio: 0.3 }));
    const arcs = S.coro.flatMap((p) => [p.mark('A', { color: K.gold, radius: r }), p.mark('B', { color: K.pink, radius: r })]);
    await ctx.play(LaggedStart(arcs.map((m) => m.show()), { lagRatio: 0.1 }));
    // a gray copy of each smaller triangle grows onto the largest; then a copy of the smallest grows onto the middle one
    const onto = async (i, j) => {
      const g = S.coro[i].copy({ color: K.muted });
      for (const s of ['AB', 'BC', 'CA']) g.side(s).set({ dash: '6 5' });
      await ctx.play(g.show({ runTime: 0.3 }));
      await ctx.play(g.moveTo(CH10.sim(T3[i].B, T3[i].C, T3[j].B, T3[j].C), { runTime: 1.2 }));
      await ctx.play(S.coro[j].flash());
      await ctx.play(FIG.fade(g.mobs, 0.3));
    };
    await onto(0, 2);
    await onto(1, 2);
    await onto(0, 1);
    await ctx.play(c.show());
  });

  // ================================================================== back to the tree (hook resolved)
  beat('resolve', {
    learn: 'Back to the tree: $\\measuredangle AMB = \\measuredangle CMD$ and the right angles at B and D match, so △ABM ∼ △CDM by A.A. So $\\tfrac{AB}{CD} = \\tfrac{MB}{MD}$.',
    teach: 'Read the tree\'s proportion.',
    ask: 'Why are △ABM and △CDM similar, and what proportion follows?',
    answer: 'Two pairs of equal angles (the mirror angles and the right angles), so △ABM ∼ △CDM by A.A.; then AB/CD = MB/MD.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('AMB')), TG(mA('CMD')), TT('AB')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, MB_, eq.inset());
    S.walk = { x: MI.D[0] };
    const Mr = (S.mir = makeMirror(ctx));
    await ctx.play(AnimGroup([Create(Mr.ground, { runTime: 0.5 }), FadeIn(Mr.note, { runTime: 0.5 }), Mr.tree.show(0.8), Mr.person.show(0.4), Create(Mr.mirror.strip, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([FadeIn(Mr.dotC, { runTime: 0.3 }), ...Object.values(Mr.names).map((m) => Write(m, { runTime: 0.4 })),
      ...Object.values(Mr.sides).map((m) => Create(m, { runTime: 0.6 })), ...Mr.fill.map((m) => FadeIn(m, { runTime: 0.6 }))]));
    await ctx.play(AnimGroup([Mr.arcM1.show(), Mr.arcM2.show(), Mr.sq[0].show(), Mr.sq[1].show(), ...Object.values(Mr.labels).map((m) => Write(m, { runTime: 0.5 }))]));
    await ctx.play(eq.add(gray('\\dfrac{AB}{CD} = \\dfrac{MB}{MD}\\;?'), { id: 'p' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', `\\dfrac{${teal('AB')}}{CD} = \\dfrac{${vio('MB')}}{${lav('MD')}}`, { runTime: 1.2 }));
  });

  beat('resolve-solve', {
    learn: 'Put in the lengths from the figure, $CD$ = 6, $MB$ = 115 and $MD$ = 2: the proportion becomes $\\tfrac{AB}{6} = \\tfrac{115}{2}$.',
    teach: 'Watch the lengths fly into the proportion.',
    ask: 'What does AB/CD = MB/MD become with CD = 6, MB = 115 and MD = 2?',
    answer: 'AB/6 = 115/2.',
  }, async (ctx) => {
    paint(ctx, [TV('MB'), TL('MD')]);
    ctx.say();
    const eq = S.eqs, L = S.mir.labels;
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', `\\dfrac{${teal('AB')}}{6} = \\dfrac{${vio('115')}}{${lav('2')}}`,
      { extra: [L.CD, L.MB, L.MD], key: [['CD', null], ['MB', null], ['MD', null]], runTime: 1.4 }));
  });

  beat('resolve-times', {
    learn: 'Multiply both sides by 6: the 6 under $AB$ moves across to multiply 115. So $AB$ = 6 · 115 ÷ 2 = 345: the tree is 345 feet tall.',
    teach: 'Watch the 6 move across the equals sign.',
    ask: 'Solve AB/6 = 115/2.',
    answer: 'Multiplying both sides by 6 gives AB = 6 · 115 ÷ 2 = 345 ft.',
  }, async (ctx) => {
    paint(ctx, [TT('AB')]);
    ctx.say();
    const eq = S.eqs, L = S.mir.labels;
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p', `${teal('AB')} = \\dfrac{6 \\cdot ${vio('115')}}{${lav('2')}}`, { runTime: 1.3 }));
    await ctx.play(eq.add(`${teal('AB')} = ${teal('345')}`, { id: 'ab' }).anim);
    await ctx.play(cam(ctx, MB_, eq.inset(), 0.4));
    const lab = L.AB;
    await ctx.play(FadeOut(lab, { runTime: 0.3 }));
    lab.setContent('345\\text{ ft}');
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  const BACK_SAY = {
    h345: 'You guessed 345 feet: right. The tree is $\\tfrac{115}{2}$ = 57.5 times as tall as the eye is high, because 115 feet is 57.5 times 2 feet.',
    h123: '123 just adds the lengths. Similar triangles scale: 115 is 57.5 times 2, so the tree is 57.5 times 6 feet.',
    h690: '690 is 6 · 115: it forgets to divide by the 2 feet between the person and the mirror. 690 ÷ 2 = 345.',
  };
  beat('guess-back', {
    learn: 'Here is the guess you saved at the start, beside the answer we found: the tree is 345 feet tall.',
    teach: 'Compare your saved guess with 345 ft.',
    ask: 'How did your guess for the tree\'s height compare with 345 ft?',
    answer: '345 ft. 123 ft adds the lengths instead of using a proportion; 690 ft forgets to divide by the 2 ft.',
  }, async (ctx) => {
    paint(ctx, [TT('AB')]);
    ctx.say();
    const w = (S.opts = options(ctx, H_OPTS));
    w.setDraft(S.hGuess); w.lock();
    await ctx.play(cam(ctx, MB_, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    ctx.say(BACK_SAY[S.hGuess] || BACK_SAY.h345, 'The tree is 345 ft tall.');
    await ctx.play(w.reveal('h345'));
  });

  // ================================================================== your turn: the tree measured by shadows
  const SH = AA.SHADOW;
  const makeShadow = (ctx) => {
    const u = ctx.uiScale, n = ctx.narrow, sz = lsz(ctx);
    const Sh = {};
    Sh.ground = FIG.ground(AA.SHADOW_BOX[0] + 0.1, AA.SHADOW_BOX[2] - 0.1, SH.B[1]);
    Sh.shade = [Line([SH.B[0], SH.B[1] - 0.05], [SH.E[0], SH.E[1] - 0.05], { stroke: K.dim, width: 8, z: 3 })];
    Sh.tree = FIG.tree(ctx, SH.B, SH.A, { boughs: 6, spread: 0.13 });
    Sh.person = FIG.person(ctx, SH.D, (SH.C[1] - SH.D[1]) / 1.15);
    Sh.sun = FIG.sun(ctx, AA.SUN);
    const s0 = FIG.lerp(SH.E, AA.SUN, 0.93);
    Sh.ray = FIG.ray(ctx, [s0, SH.E]);
    Sh.sides = {
      BD: Line(SH.B, SH.D, { stroke: K.text, width: 2.5, z: 7 }), DE: Line(SH.D, SH.E, { stroke: K.lav, width: 2.5, z: 7 }),
      CD: Line(SH.D, SH.C, { stroke: K.text, width: 2.5, z: 8 }),
    };
    Sh.names = {
      A: FIG.name(ctx, SH.A, 'A', 90), B: FIG.name(ctx, SH.B, 'B', 230), C: FIG.name(ctx, SH.C, 'C', 60),
      D: FIG.name(ctx, SH.D, 'D', 270), E: FIG.name(ctx, SH.E, 'E', 0),
    };
    Sh.labels = {
      // the tree's '?' (later 18 ft) sits low on the trunk, below the lowest bough
      AB: wlab('?', [SH.B[0], SH.B[1] + 0.65], { align: 'right', dx: -9 * u, color: K.teal, size: sz + 2 }),
      CD: wlab('6\\text{ ft}', [SH.D[0], (SH.D[1] + SH.C[1]) / 2], { align: 'left', dx: (n ? 12 : 15) * u, color: K.text, size: sz }),
      BD: wlab('20\\text{ ft}', [(SH.B[0] + SH.D[0]) / 2, SH.B[1]], { valign: 'top', dy: 8 * u, color: K.text, size: sz }),
      DE: wlab('10\\text{ ft}', [(SH.D[0] + SH.E[0]) / 2 + 0.15, SH.D[1]], { valign: 'top', dy: 8 * u, color: K.lav, size: sz }),
    };
    Sh.dotC = FIG.dot(SH.C, { r: 3 });
    return Sh;
  };
  beat('shadow', {
    learn: 'Another way uses the sun: stand so your shadow\'s tip E meets the tree\'s. One sun ray then passes the treetop A and your head C.',
    teach: 'Read the three lengths.',
    ask: 'How is the shadow method set up, and what do the letters mark?',
    answer: 'The person stands so that the tips of the two shadows meet at E; one sun ray then passes the treetop A and the head C on its way to E. The person is 6 ft tall, 20 ft from the tree and 10 ft from E.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, AA.SHADOW_BOX);
    const Sh = (S.sh = makeShadow(ctx));
    await ctx.play(AnimGroup([Create(Sh.ground, { runTime: 0.5 }), Sh.sun.show()]));
    await ctx.play(AnimGroup([Sh.tree.show(1), Sh.person.show(0.4)]));
    await ctx.play(Sh.ray.show(1));
    await ctx.play(AnimGroup([...Sh.shade.map((m) => Create(m, { runTime: 0.6 })), FadeIn(Sh.dotC, { runTime: 0.3 }), ...Object.values(Sh.names).map((m) => Write(m, { runTime: 0.4 }))]));
    await ctx.play(AnimGroup([Create(Sh.sides.CD, { runTime: 0.5 }), Create(Sh.sides.BD, { runTime: 0.6 }), Create(Sh.sides.DE, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(['CD', 'BD', 'DE', 'AB'].map((k) => Write(Sh.labels[k], { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  beat('shadow-sim', {
    learn: 'You\'re 6 feet tall, 20 feet from the tree; $DE$ = 10 feet. △ABE and △CDE share $\\measuredangle E$ and right angles at B and D, so they\'re similar by A.A.',
    teach: 'Watch the two triangles outline.',
    ask: 'Why is △ABE similar to △CDE?',
    answer: 'They share ∡E, and ∡B = ∡D are both right angles: two pairs of equal angles, so they are similar by A.A.',
  }, async (ctx) => {
    paint(ctx, [TL('DE'), TG(mA('E'))]);
    ctx.say();
    const rpx = ctx.narrow ? 24 : 30;
    S.arcE = AN.arc(ctx.scene, SH.E, SH.A, SH.B, { color: K.gold, rpx, label: '', z: 12 });
    S.shSq = [FIG.square(ctx, SH.B, SH.A, SH.E), FIG.square(ctx, SH.D, SH.C, SH.E)];
    await ctx.play(AnimGroup([S.arcE.show(), ...S.shSq.map((m) => m.show())]));
    const big = Poly([SH.A, SH.B, SH.E], { closed: true, stroke: K.text, width: 2, z: 2 });
    const small = Poly([SH.C, SH.D, SH.E], { closed: true, stroke: K.text, width: 2, z: 2 });
    await ctx.play(flash(big, K.text));
    await ctx.play(flash(small, K.text));
  });

  const YT_OPTS = [{ id: 't12', text: '12 ft' }, { id: 't18', text: '18 ft' }, { id: 't30', text: '30 ft' }];
  const YT_SAY = {
    t18: ['Right, 18 feet: $\\tfrac{AB}{CD} = \\tfrac{BE}{DE}$, where $BE$ = 20 + 10 = 30. So $\\tfrac{AB}{6} = \\tfrac{30}{10}$, and $AB$ = 18.', [TT('AB'), TV('BE'), TL('DE')]],
    t12: ['12 uses $BD$ = 20 feet as if it were the tree\'s shadow. But the tree\'s shadow runs from B all the way to the tip E: 30 feet.', []],
    t30: ['30 feet is the shadow $BE$, not the tree. $\\tfrac{AB}{6} = \\tfrac{30}{10}$ gives $AB$ = 18.', [TV('BE'), TT('AB')]],
  };
  beat('your-turn', {
    learn: 'Your turn: how tall is the tree, $AB$?',
    teach: 'Tap 12 ft, 18 ft or 30 ft below.',
    ask: 'The person is 6 ft tall, 20 ft from the tree and 10 ft from the shadows\' tip. How tall is the tree?',
    answer: '18 ft: AB/CD = BE/DE with BE = 20 + 10 = 30, so AB/6 = 30/10 and AB = 18.',
  }, async (ctx) => {
    paint(ctx, [TT('AB')]);
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, AA.SHADOW_BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't18' });
    const a = YT_SAY[g] || YT_SAY.t18;
    paint(ctx, a[1]);
    ctx.say(a[0], 'The tree is 18 ft tall.');
    await ctx.play(w.reveal('t18'));
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 2 }));
    await ctx.play(cam(ctx, AA.SHADOW_BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(eq.add(`\\dfrac{${teal('AB')}}{6} = \\dfrac{${vio('30')}}{${lav('10')}}`, { id: 'y' }).anim);
    await ctx.play(eq.add(`${teal('AB')} = ${teal('18')}`, { id: 'y2' }).anim);
  });

  beat('your-turn-why', {
    learn: 'Match whole sides: in △ABE the side on the ground is $BE$ = 20 + 10 = 30 feet, and it pairs with $DE$ in △CDE. $BD$ is only part of it.',
    teach: 'Watch BE light up end to end.',
    ask: 'Why must the proportion use BE = 30 rather than BD = 20?',
    answer: 'The side of △ABE along the ground runs from the tree\'s foot B to the tip E: 20 + 10 = 30 ft. BD is only a piece of it; BE pairs with DE.',
  }, async (ctx) => {
    paint(ctx, [TV('BE'), TL('DE')]);
    ctx.say();
    await ctx.play(S.opts.hide());
    await ctx.play(cam(ctx, AA.SHADOW_BOX, S.eqs.inset(), 0.5));
    // the bar sits a fixed number of pixels under the ground, below the length labels (8 px down) and D's name (7 px down), at
    // every zoom; the world offset is read from the camera each frame
    const u = ctx.uiScale, sz = lsz(ctx);
    const labH = W.measure('20\\text{ ft}', { tex: true, size: sz * u }).h, nameH = W.measure('D', { tex: true, size: (ctx.narrow ? 17 : 19) * u }).h;
    const px = Math.max(8 * u + labH, 7 * u + nameH) + 9 * u;
    const k = () => 1 / (ctx.scene.cam.s || 40), off = () => px * k();
    const at = (p, dy = 0) => () => [p[0], p[1] - off() + dy * k()];
    const be = (S.be = FIG.live([at(SH.B), at(SH.E)], { stroke: K.vio, width: 3, z: 9 }));
    const ends = [SH.B, SH.E].map((p) => FIG.live([at(p, 6 * u), at(p, -6 * u)], { stroke: K.vio, width: 2, z: 9 }));
    S.beLab = wlab(`${vio('BE')} = 20 + 10 = 30\\text{ ft}`, at([(SH.B[0] + SH.E[0]) / 2, SH.B[1]]), { valign: 'top', dy: 6 * u, size: sz });
    S.beMobs = [be, ...ends, S.beLab];
    await ctx.play(AnimGroup([Create(be, { runTime: 1 }), ...ends.map((m) => Create(m, { runTime: 0.3 }))]));
    await ctx.play(Write(S.beLab, { runTime: 0.6 }));
    await ctx.play(flash(S.sh.sides.DE, K.lav));
    const lab = S.sh.labels.AB;
    await ctx.play(FadeOut(lab, { runTime: 0.3 }));
    lab.setContent('18\\text{ ft}');
    await ctx.play(Write(lab, { runTime: 0.5 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    '\\text{Two pairs of equal angles: the triangles are similar (A.A.)}',
    '\\text{Then their matching sides are proportional}',
    '\\begin{aligned}&\\text{If two triangles are each similar to a third triangle,}\\\\ &\\text{they are similar to each other}\\end{aligned}',
  ];
  // on a phone the long lines break short, so all three can share one large size
  const KEEP_NARROW = [
    '\\begin{aligned}&\\text{Two pairs of equal angles: the}\\\\ &\\text{triangles are similar (A.A.)}\\end{aligned}',
    '\\begin{aligned}&\\text{Then their matching sides}\\\\ &\\text{are proportional}\\end{aligned}',
    '\\begin{aligned}&\\text{If two triangles are each similar}\\\\ &\\text{to a third triangle, they are}\\\\ &\\text{similar to each other}\\end{aligned}',
  ];
  beat('takeaway', {
    learn: 'Keep this: for triangles, two pairs of equal angles are enough for similarity, and then the matching sides are proportional.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Two pairs of equal angles make triangles similar (A.A.); then their matching sides are proportional; if two triangles are each similar to a third triangle, they are similar to each other.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 760 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 19 : 25;
    const keep = n ? KEEP_NARROW : KEEP;
    // one size for all three lines: the largest at which every line fits
    const fit = keep.map((s) => { const m = W.measure(s, { tex: true, size: base * u }); return m.w > width - numW ? base * (width - numW) / m.w : base; });
    const size = Math.min(...fit);
    const hs = keep.map((s) => W.measure(s, { tex: true, size: size * u }).h);
    const gap = (n ? 16 : 20) * u;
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
    learn: 'Next: a camera made from a closed box with a pinhole in one side. Why is its picture upside down, and what sets its size?',
    teach: 'Next: The S.A.S. Similarity Theorem',
    ask: 'Why does a pinhole in a box make an upside-down picture?',
    answer: 'The next lesson shows that the light through the pinhole makes two similar triangles, which turns the picture over and sets its size.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const cam0 = (S.cam = FIG.camera(ctx));
    camNow(ctx, AA.TEASER_BOX);
    await ctx.play(cam0.show());
  });

  root.LESSON = { title: 'The A.A. Similarity Theorem', beats, tint: [] };
})(window);
