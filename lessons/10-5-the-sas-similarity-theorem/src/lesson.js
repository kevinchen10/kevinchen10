// "The S.A.S. Similarity Theorem": the opening quote, then the beats, written for someone meeting the theorem for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (pinhole-box) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity. The camera: gold the vertical angles ∡APB and ∡CPD, pink the second pair ∡A and ∡C, teal the flame's
// distance PX, lavender the image's distance PY; the flame, the image and the triangles' sides white; the box, the card, the wall
// and the light rays gray. The explore: gold the given 70° at B and E, pink ∡A and ∡D, violet ∡C and ∡F. The proof: gold ∡B and
// ∡E, pink ∡A, ∡EGH and ∡D, lavender the parallel GH; the altitude proof teal BK and lavender EL. The your-turn: gold the vertical
// angles at R, pink ∡T and ∡I once revealed. White letters and sides, gray scenery. The learner's guess yellow, the truth blue;
// green and red only mean right and wrong.
(function (root) {
  const { Line, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const SAS = root.SAS, FIG = root.FIG, K = FIG.K;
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
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), gray = (s) => col(K.muted, s);
  const mA = (v) => `\\measuredangle ${v}`;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption)
  const PATTERNS = ['PX', 'PY', 'GH', '70^\\circ', ...['APB', 'CPD', 'A', 'B', 'C', 'D', 'E', 'F', 'EGH', 'T', 'I'].map(mA)];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list.map(([p, c]) => [p, c, 'tex'])]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TT = (p) => [p, K.teal], TL = (p) => [p, K.lav];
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
    const u = ctx.uiScale, width = o.width || (ctx.narrow ? 360 : 560);
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // a world label with a halo
  const wlab = (tex, at, o = {}) => FIG.halo(new Label(tex, Object.assign({ at, size: 17, color: K.text, z: 22 }, o)));
  const lsz = (ctx) => (ctx.narrow ? 15 : 17);
  const flash = (mob, color = K.text) => ShowPassingFlash(mob, { color, strokeWidth: 7, runTime: 0.9 });
  const arcR = (ctx) => (ctx.narrow ? 18 : 24);

  // ================================================================== the box camera (hook)
  beat('pinhole-box', {
    learn: 'You can build a working camera from a closed box. Just prick one tiny hole, a *pinhole*, in the middle of one side.',
    teach: 'Watch the box and its pinhole draw on.',
    ask: 'What is a pinhole camera made of?',
    answer: 'A closed box with one tiny hole, the pinhole, in the middle of one side; nothing else.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    camNow(ctx, SAS.BOX_VIEW);
    const bc = (S.box = FIG.boxCamera(ctx, SAS.BOX, SAS.boxLand));
    await ctx.play(bc.showBox());
    await ctx.play(bc.showCandle());
  });

  beat('upside-down', {
    learn: 'Light from the flame\'s top passes the pinhole and lands low; light from its bottom lands high. So the picture is upside down.',
    teach: 'Watch the light rays cross at the pinhole.',
    ask: 'Why is the picture in a pinhole camera upside down?',
    answer: 'Light travels in straight lines through the hole: from the top of the flame it slopes down to the bottom of the back wall, and from the bottom it slopes up, so the rays cross at the pinhole.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const bc = S.box;
    await ctx.play(LaggedStart(bc.rays.map((m) => Create(m, { runTime: 1.2 })), { lagRatio: 0.5 }));
    await ctx.play(Create(bc.image, { runTime: 0.8 }));
    await ctx.play(Indicate(bc.image, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== the candle, the card and the wall (1 unit = 1 inch)
  const FL = SAS.FLAME;
  const camOf = () => SAS.cam(S.p);
  const cpt = (k) => () => camOf()[k];
  const X = [0, SAS.AXIS], Y = [SAS.WALL, SAS.AXIS];
  const DIM_Y = -1.4;
  const cardView = () => SAS.CARD_VIEW;
  // every part of the candle-card-wall picture, made once per visit (not yet on stage); S.p is the card's distance from the candle
  const makeCam = (ctx) => {
    const u = ctx.uiScale, sz = lsz(ctx), rpx = arcR(ctx);
    const C = {};
    C.floor = Line([-1, -1], [SAS.WALL, -1], { stroke: K.muted, width: 1.6, z: 4 });
    C.candle = FIG.candle(ctx, [SAS.CANDLE[0], SAS.CANDLE[1], SAS.CANDLE[2], FL.B[1] - 0.12], FL.B[1]);
    C.flame = FIG.drop(FL.B, FL.A, { color: K.muted, fill: K.text, fillOpacity: 0.1, z: 6 });
    C.wall = FIG.wall(ctx, SAS.WALL, SAS.WALL_Y[0], SAS.WALL_Y[1]);
    C.card = FIG.card(ctx, () => S.p, SAS.CARD_Y[0], SAS.CARD_Y[1], SAS.AXIS);
    C.image = FIG.drop(cpt('D'), cpt('C'), { color: K.muted, fill: K.text, fillOpacity: 0.1, dash: '4 3', z: 6 });
    C.AB = FIG.seg(FL.A, FL.B, { width: 2.5, z: 8 });
    C.CD = FIG.seg(cpt('C'), cpt('D'), { width: 2.5, z: 8 });
    const rayLook = { stroke: K.muted, width: 1.4, dash: '6 4', z: 4 };
    C.rays = [FIG.live([FL.A, cpt('P'), cpt('C')], rayLook), FIG.live([FL.B, cpt('P'), cpt('D')], rayLook)];
    C.sides = [FIG.seg(cpt('P'), FL.A), FIG.seg(cpt('P'), FL.B), FIG.seg(cpt('P'), cpt('C')), FIG.seg(cpt('P'), cpt('D'))];
    C.fills = [FIG.region([FL.A, cpt('P'), FL.B], K.text, 0.1), FIG.region([cpt('C'), cpt('P'), cpt('D')], K.text, 0.1)];
    C.pin = FIG.dot(cpt('P'), { r: 3 });
    // on a phone the flame and the image are small: A and B lean up and down, D and C too, so X (left of the flame) and Y
    // (right of the image) keep their own room
    const n = ctx.narrow;
    C.names = {
      A: FIG.name(ctx, FL.A, 'A', n ? 110 : 180, { gap: n ? 5 : 14 }), B: FIG.name(ctx, FL.B, 'B', n ? 250 : 180, { gap: n ? 5 : 14 }),
      P: FIG.name(ctx, cpt('P'), 'P', 62, { gap: 9 }),
      C: FIG.name(ctx, cpt('C'), 'C', n ? 290 : -38, { gap: n ? 5 : 9 }), D: FIG.name(ctx, cpt('D'), 'D', n ? 70 : 38, { gap: n ? 5 : 9 }),
    };
    C.arcP = [AN.arc(ctx.scene, cpt('P'), FL.A, FL.B, { color: K.gold, rpx, label: '', z: 12 }),
      AN.arc(ctx.scene, cpt('P'), cpt('C'), cpt('D'), { color: K.gold, rpx, label: '', z: 12 })];
    C.arcA = AN.arc(ctx.scene, FL.A, FL.B, cpt('P'), { color: K.pink, rpx: rpx + 4, label: '', z: 12 });
    C.arcC = AN.arc(ctx.scene, cpt('C'), cpt('D'), cpt('P'), { color: K.pink, rpx: rpx + 4, label: '', z: 12 });
    C.PX = FIG.seg(cpt('P'), X, { stroke: K.teal, width: 3, z: 9 });
    C.PY = FIG.seg(cpt('P'), Y, { stroke: K.lav, width: 3, z: 9 });
    C.sq = [FIG.square(ctx, X, FL.A, cpt('P')), FIG.square(ctx, Y, cpt('D'), cpt('P'))];
    C.xy = { X: FIG.name(ctx, X, 'X', 180, { gap: 14 }), Y: FIG.name(ctx, Y, 'Y', 0, { gap: 12 }) };
    // a gray dimension line under the floor: candle to wall, 6 inches
    const tick = (x, color) => Line([x, DIM_Y - 0.12], [x, DIM_Y + 0.12], { stroke: color, width: 1.6, z: 5 });
    C.dim = [Line([0, DIM_Y], [SAS.WALL, DIM_Y], { stroke: K.muted, width: 1.6, z: 5 }), tick(0, K.muted), tick(SAS.WALL, K.muted),
      wlab('6\\text{ in}', [SAS.WALL / 2, DIM_Y], { valign: 'top', dy: 6 * u, size: sz, color: K.muted })];
    // the same line split at the card: PX (teal) and PY (lavender), their lengths live
    const liveLab = (txt, at, color) => {
      const lab = wlab(txt(), at, { valign: 'top', dy: 6 * u, size: sz, color });
      let last = lab.content;
      lab.addUpdater(() => { const c = txt(); if (c !== last) { last = c; lab.setContent(c); } });
      return lab;
    };
    const inches = (v) => `${CH10.num(v, { dp: 2, tex: true })}\\text{ in}`;
    C.dimX = [FIG.seg([0, DIM_Y], () => [S.p, DIM_Y], { stroke: K.teal, width: 2.5, z: 6 }), tick(0, K.teal),
      liveLab(() => inches(S.p), () => [S.p / 2, DIM_Y], K.teal)];
    C.dimY = [FIG.seg(() => [S.p, DIM_Y], [SAS.WALL, DIM_Y], { stroke: K.lav, width: 2.5, z: 6 }), tick(SAS.WALL, K.lav),
      liveLab(() => inches(SAS.WALL - S.p), () => [(S.p + SAS.WALL) / 2, DIM_Y], K.lav)];
    C.dimMid = FIG.live([() => [S.p, DIM_Y - 0.12], () => [S.p, DIM_Y + 0.12]], { stroke: K.text, width: 1.6, z: 7 });
    return C;
  };
  // the whole scene at once (later visits): candle, card, wall, image, triangles, names and the vertical angles, and (dim) the
  // gray 6-inch line under the floor
  const camAll = (C, o = {}) => AnimGroup([Create(C.floor, { runTime: 0.4 }), C.candle.show(0.4), Create(C.flame, { runTime: 0.4 }), C.wall.show(0.4),
    C.card.show(0.4), Create(C.image, { runTime: 0.4 }), Create(C.AB, { runTime: 0.4 }), Create(C.CD, { runTime: 0.4 }),
    ...C.sides.map((m) => Create(m, { runTime: 0.5 })), ...C.fills.map((m) => FadeIn(m, { runTime: 0.5 })), FadeIn(C.pin, { runTime: 0.3 }),
    ...Object.values(C.names).map((m) => Write(m, { runTime: 0.4 })), ...C.arcP.map((m) => m.show()),
    ...(o.dim ? [...C.dim.slice(0, 3).map((m) => Create(m, { runTime: 0.4 })), Write(C.dim[3], { runTime: 0.4 })] : [])]);

  beat('card', {
    learn: 'Now picture the box opened up: a candle 6 inches from a wall, and a card with a pinhole P between them. AB is the flame; CD is its image.',
    teach: 'Read the letters A, B, P, C and D.',
    ask: 'What are A, B, P, C and D in the opened-up camera?',
    answer: 'AB is the candle flame (A its top, B its bottom), P the pinhole in the card, and CD the flame\'s upside-down image on the wall (C the image of A, D the image of B). The wall is 6 inches from the candle.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.p = SAS.P_START;
    camNow(ctx, cardView());
    const C = (S.cm = makeCam(ctx));
    await ctx.play(AnimGroup([Create(C.floor, { runTime: 0.5 }), C.candle.show(0.5), C.wall.show(0.6)]));
    await ctx.play(AnimGroup([Create(C.flame, { runTime: 0.5 }), Create(C.AB, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([C.dim.slice(0, 3).map((m) => Create(m, { runTime: 0.5 })), Write(C.dim[3], { runTime: 0.5 })].flat()));
    await ctx.play(AnimGroup([C.card.show(0.6), FadeIn(C.pin, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(C.rays.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([Create(C.image, { runTime: 0.5 }), Create(C.CD, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(['A', 'B', 'P', 'C', 'D'].map((k) => Write(C.names[k], { runTime: 0.4 })), { lagRatio: 0.35 }));
  });

  const MOVE_OPTS = [{ id: 'grows', text: 'It grows' }, { id: 'shrinks', text: 'It shrinks' }, { id: 'same', text: 'Same size' }];
  beat('move-guess', {
    learn: 'Picture the card sliding closer to the candle. Will the image on the wall grow, shrink, or keep its size? We\'ll check at the end.',
    teach: 'Tap It grows, It shrinks or Same size.',
    ask: 'Guess: if the card moves closer to the candle, does the picture on the wall get bigger, get smaller, or keep its size?',
    answer: 'Held until the end: it grows. CD = AB · PY/PX, and toward the candle PX shrinks while PY grows.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.arrow = FIG.arrow(ctx, [S.p - 0.25, -0.55], [1.1, -0.55]);
    await ctx.play(S.arrow.show());
    const w = (S.opts = options(ctx, MOVE_OPTS));
    await ctx.play(cam(ctx, cardView(), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.moveGuess = await ctx.ask(w, { default: 'grows' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.play(Indicate(S.cm.image, { scale: 1.3, runTime: 1.2 }));
    await ctx.wait(1);
  });

  beat('two-triangles', {
    learn: 'The light rays make two triangles that meet at the pinhole: △APB on the candle\'s side and △CPD on the wall\'s side.',
    teach: 'Watch the two triangles fill.',
    ask: 'Which two triangles do the light rays make?',
    answer: '△APB, with the flame AB and the pinhole P, and △CPD, with the image CD and the pinhole P.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const C = S.cm;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.arrow.mobs, 0.4), cam(ctx, cardView(), null, 0.6)]));
    await ctx.play(AnimGroup(C.sides.map((m) => Create(m, { runTime: 0.7 }))));
    await ctx.play(AnimGroup([fadeOf(C.rays, 0.4), ...C.fills.map((m) => FadeIn(m, { runTime: 0.6 }))]));
  });

  beat('vertical', {
    learn: '$\\measuredangle APB$ and $\\measuredangle CPD$ are vertical angles, made by the same two lines crossing at P. By the Vertical Angle Theorem, they\'re equal.',
    teach: 'Watch the two angles at P light up.',
    ask: 'Why is ∡APB = ∡CPD?',
    answer: 'They are vertical angles (the rays AC and BD cross at P), and vertical angles are equal by the Vertical Angle Theorem.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('APB')), TG(mA('CPD'))]);
    ctx.say();
    const C = S.cm;
    await ctx.play(AnimGroup(C.arcP.map((m) => m.show())));
    await ctx.play(AnimGroup(C.arcP.map((m) => m.flash())));
  });

  beat('one-pair', {
    learn: 'That\'s one pair of equal angles. A.A. would need a second pair. Could the sides around the equal angles do that job instead?',
    teach: 'Watch the four sides around P glow.',
    ask: 'We have one pair of equal angles at P. What else might be enough to show the triangles are similar?',
    answer: 'Instead of a second pair of angles, the sides that form the equal angles: PA and PB in one triangle, PC and PD in the other. If they are in proportion, the next theorem says the triangles are similar.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const C = S.cm;
    for (const m of C.sides) await ctx.play(flash(m));
  });

  // ================================================================== the explore: one equal angle, two sides that can change
  const exView = (ctx) => (ctx.narrow ? SAS.EX_VIEW_NARROW : SAS.EX_VIEW);
  const efRange = (ctx) => (ctx.narrow ? SAS.EF_RANGE_NARROW : SAS.EF_RANGE);
  const exPt = (k) => () => SAS.exDEF(S.ex.ed, S.ex.ef)[k];
  const deg1 = (m) => `${CH10.num(m, { dp: 1, tex: true })}^{\\circ}`;
  const makeExplore = (ctx) => {
    const A = SAS.exABC(ctx.narrow), sz = ctx.narrow ? 17 : 19, r = arcR(ctx), ls = ctx.narrow ? 14 : 16;
    S.exA = A;
    const len = (L) => CH10.num(L, { dp: 2, tex: true });
    S.xABC = CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: A[id] })), { nameSize: sz, sides: { BA: { label: '2' }, BC: { label: '3' } } });
    S.xDEF = CH10.poly(ctx.scene, ['D', 'E', 'F'].map((id) => ({ id, p: exPt(id) })), { nameSize: sz, sides: { ED: { label: len }, EF: { label: len } } });
    // gray tracks: the two sides of the 70° angle at E, as far as D and F can go
    const E0 = SAS.EX_E, d70 = SAS.dir(SAS.EX_B);
    S.tracks = [Line(E0, [E0[0] + d70[0] * 6.4, E0[1] + d70[1] * 6.4], { stroke: K.dim, width: 1.6, z: 2 }), Line(E0, [E0[0] + efRange(ctx)[1] + 0.4, E0[1]], { stroke: K.dim, width: 1.6, z: 2 })];
    const o = (c, l) => ({ color: c, radius: r, label: l });
    S.xArcs = {
      B: S.xABC.mark('B', o(K.gold, '70^{\\circ}')), E: S.xDEF.mark('E', o(K.gold, '70^{\\circ}')),
      A: S.xABC.mark('A', o(K.pink, '')), D: S.xDEF.mark('D', o(K.pink, deg1)),
      C: S.xABC.mark('C', o(K.vio, '')), F: S.xDEF.mark('F', o(K.vio, deg1)),
    };
    // △ABC is small: its two measures sit just outside it, right of A and above-right of C, clear of the arcs inside
    const u = ctx.uiScale, st = SAS.exState(SAS.ED_START, SAS.EF_START);
    S.xOut = [wlab(deg1(st.A), () => A.A, { align: 'left', dx: 10 * u, size: ls, color: K.pink }),
      wlab(deg1(st.C), () => A.C, { align: 'left', dx: 6 * u, dy: -16 * u, size: ls, color: K.vio })];
    for (const [k, m] of Object.entries(S.xArcs)) m.set({ size: ls, labelColor: { B: K.gold, E: K.gold, A: K.pink, D: K.pink, C: K.vio, F: K.vio }[k] });
    // on a phone △ABC is small: the 70° at B sits closer to its arc and smaller, clear of side AC
    if (ctx.narrow) S.xArcs.B.set({ rpx: 14, labelGap: 2, size: 12 });
  };

  beat('sas-setup', {
    learn: 'Leave the camera for a moment. △ABC has a $70^\\circ$ angle at B, with BA = 2 and BC = 3. △DEF has the same $70^\\circ$ angle at E.',
    teach: 'Watch two new triangles draw on.',
    ask: 'What do △ABC and △DEF have in common, and what is still free to change?',
    answer: 'The same 70° angle at B and at E. In △ABC the sides around it are BA = 2 and BC = 3; in △DEF the sides ED and EF can have any length.',
  }, async (ctx) => {
    paint(ctx, [TG('70^\\circ')]);
    await wipe(ctx);
    ctx.say();
    S.ex = { ed: SAS.ED_START, ef: SAS.EF_START };
    camNow(ctx, exView(ctx));
    makeExplore(ctx);
    await ctx.play(S.xABC.show());
    await ctx.play(S.xArcs.B.show());
    await ctx.play(AnimGroup(S.tracks.map((m) => Create(m, { runTime: 0.6 }))));
    await ctx.play(S.xDEF.show());
    await ctx.play(S.xArcs.E.show());
  });

  const seenText = (s) => `ratios equal: ${s.eq ? 'seen' : 'not yet'} · unequal: ${s.ne ? 'seen' : 'not yet'}`;
  beat('sas-explore', {
    learn: 'Drag the dots at D and F. Make $\\tfrac{ED}{BA}$ equal $\\tfrac{EF}{BC}$, then make them unequal. Each time, compare the angles at D and A, and at F and C.',
    teach: 'Drag the white dots at D and F.',
    ask: 'Keeping ∡E = ∡B, when do ∡D and ∡F match ∡A and ∡C?',
    answer: 'Exactly when ED/BA = EF/BC: then ∡D = ∡A (70.9°) and ∡F = ∡C (39.1°), and the triangles are similar. When the two ratios differ, the angles differ too.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const n = ctx.narrow;
    for (const k of ['D', 'F']) S.xArcs[k].set({ label: deg1 });
    for (const k of ['B', 'E']) S.xArcs[k].set({ label: '' }); // the 70° was shown in the setup; four measures are enough here
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'ba', tex: '\\dfrac{ED}{BA}', value: () => S.ex.ed / SAS.EX_BA, dp: 2 },
      { id: 'bc', tex: '\\dfrac{EF}{BC}', value: () => S.ex.ef / SAS.EX_BC, dp: 2 },
    ], { size: n ? 16 : 19, place: n ? 'top' : 'right' }));
    const seen = (S.seen = { eq: false, ne: false });
    S.counter = T(seenText(seen), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, exView(ctx), ins(ro.inset(), counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 }),
      ...['A', 'C'].map((k) => S.xArcs[k].show()), ...S.xOut.map((m) => Write(m, { runTime: 0.5 }))]));
    await ctx.play(AnimGroup(['D', 'F'].map((k) => S.xArcs[k].show())));
    const E0 = SAS.EX_E;
    const pD = CH10.onRay(E0, SAS.dir(SAS.EX_B), { min: SAS.ED_RANGE[0], max: SAS.ED_RANGE[1], snap: SAS.ED_SNAP });
    const pF = CH10.onRay(E0, [1, 0], { min: efRange(ctx)[0], max: efRange(ctx)[1], snap: SAS.EF_SNAP });
    const hD = (S.hD = CH10.handle(ctx.scene, exPt('D')(), { id: 'D', label: '', project: pD, valueText: (p) => `side ED is ${CH10.num(pD.s(p))} units` }));
    const hF = (S.hF = CH10.handle(ctx.scene, exPt('F')(), { id: 'F', label: '', project: pF, valueText: (p) => `side EF is ${CH10.num(pF.s(p))} units` }));
    const finish = () => {
      S.counter.setContent(seenText(seen));
      if (seen.eq && seen.ne) {
        try { ctx.say('When the ratios were equal, the angles matched: ∡D = ∡A and ∡F = ∡C. When the ratios differed, so did the angles.', 'Equal ratios gave equal angles.'); } catch (e) { /* moved on */ }
      }
      ctx.store.ex = Object.assign({}, S.ex); ctx.store.seen = Object.assign({}, seen);
      ctx.poke();
    };
    const round = (v) => Math.round(v * 1000) / 1000;
    hD.on('change', (v) => { S.ex.ed = round(pD.s(v.p)); ctx.scene.requestRender(); });
    hF.on('change', (v) => { S.ex.ef = round(pF.s(v.p)); ctx.scene.requestRender(); });
    const rel = (h) => () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (SAS.equalRatios(S.ex.ed, S.ex.ef)) seen.eq = true; else seen.ne = true; }
      finish();
    };
    hD.on('release', rel(hD));
    hF.on('release', rel(hF));
    if (ctx.rebuilding) {
      if (ctx.store.ex) { Object.assign(S.ex, ctx.store.ex); S.ex.ef = Math.min(S.ex.ef, efRange(ctx)[1]); hD.setDraft(exPt('D')()); hF.setDraft(exPt('F')()); }
      Object.assign(seen, ctx.store.seen || {});
      S.counter.setContent(seenText(seen));
      hD.lock(); hF.lock();
      return;
    }
    await ctx.play(AnimGroup([hD.show(), hF.show()]));
    await ctx.explore({ done: () => seen.eq && seen.ne, progress: () => (seen.eq ? 1 : 0) + (seen.ne ? 1 : 0) });
    hD.lock(); hF.lock();
    await moveOn(ctx);
  });

  beat('including', {
    learn: 'BA and BC form $\\measuredangle B$, so we say they *include* $\\measuredangle B$. Likewise ED and EF include $\\measuredangle E$.',
    teach: 'Watch each 70° angle\'s two sides glow.',
    ask: 'Which sides include ∡B, and which include ∡E?',
    answer: 'BA and BC include ∡B, because they are the two sides that form it; ED and EF include ∡E.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('B')), TG(mA('E'))]);
    ctx.say();
    for (const k of ['D', 'F']) S.xArcs[k].set({ label: '' });
    for (const k of ['B', 'E']) S.xArcs[k].set({ label: '70^{\\circ}' });
    await ctx.play(AnimGroup([fadeOf([S.hD.mobs, S.hF.mobs, S.counter, S.xOut], 0.4), ...['A', 'C', 'D', 'F'].map((k) => S.xArcs[k].hide())]));
    await ctx.play(AnimGroup([flash(S.xABC.side('BA').line), flash(S.xABC.side('BC').line), S.xArcs.B.flash()]));
    await ctx.play(AnimGroup([flash(S.xDEF.side('ED').line), flash(S.xDEF.side('EF').line), S.xArcs.E.flash()]));
  });

  const SAS_CARD = { name: 'The S.A.S. Similarity Theorem', text: 'If one angle of a triangle equals one angle of another, and the two sides including those angles are in proportion, the triangles are similar.' };
  const SAS_POST = { name: 'S.A.S. Postulate', text: 'If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent.' };
  beat('theorem', {
    learn: 'Back to equal ratios. One equal angle, with the sides including it in proportion, makes triangles similar: the *S.A.S. Similarity Theorem*.',
    teach: 'Read the theorem card.',
    ask: 'What does the S.A.S. Similarity Theorem say?',
    answer: 'If one angle of a triangle equals one angle of another, and the two sides including those angles are in proportion, the triangles are similar.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, SAS_CARD.name, SAS_CARD.text));
    // back to a similar pair (ED = 3, EF = 4.5: both ratios 1.5) while the card makes room
    await ctx.play(AnimGroup([cam(ctx, exView(ctx), ins(S.ro.inset(), c.inset()), 0.8), E.tween(S.ex, { ed: 3, ef: 4.5 }, { runTime: 0.8 })]));
    await ctx.play(c.show());
  });

  beat('sas-compare', {
    learn: 'Like the S.A.S. Postulate, it uses two sides and their included angle. Equal sides mean congruent; proportional sides mean similar.',
    teach: 'Compare the two cards.',
    ask: 'How is the S.A.S. Similarity Theorem like the S.A.S. Postulate, and how is it different?',
    answer: 'Both use two sides and the angle they include (side, angle, side). The postulate needs the sides equal and gives congruent triangles; the theorem needs them only proportional and gives similar triangles.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    // the two cards get the whole stage: the triangles have done their job
    await wipe(ctx, 0.5);
    let a, b;
    if (ctx.narrow) {
      a = cardOf(ctx, SAS_POST.name, SAS_POST.text, { place: 'top' });
      b = cardOf(ctx, SAS_CARD.name, SAS_CARD.text, { place: 'top', offset: { top: () => a.inset().top } });
    } else {
      const u = ctx.uiScale;
      a = cardOf(ctx, SAS_POST.name, SAS_POST.text, { place: 'top', width: 380, offset: { x: -200 * u, top: 100 * u } });
      b = cardOf(ctx, SAS_CARD.name, SAS_CARD.text, { place: 'top', width: 380, offset: { x: 200 * u, top: 100 * u } });
    }
    S.cards = [a, b];
    await ctx.play(b.show());
    await ctx.play(a.show());
    await ctx.play(AnimGroup([a.flash(), b.flash()]));
  });

  // ================================================================== the proof
  const triBox = (ctx) => (ctx.narrow ? SAS.TRI_BOX_NARROW : SAS.TRI_BOX);
  const makeProof = (ctx) => {
    const A = SAS.abc(ctx.narrow), D = SAS.def(), sz = ctx.narrow ? 17 : 19, r = arcR(ctx);
    S.pA = A; S.pD = D;
    S.ABC = CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: A[id] })), { nameSize: sz });
    S.DEF = CH10.poly(ctx.scene, ['D', 'E', 'F'].map((id) => ({ id, p: D[id] })), { nameSize: sz });
    S.arcs = { B: S.ABC.mark('B', { color: K.gold, radius: r }), E: S.DEF.mark('E', { color: K.gold, radius: r }) };
  };

  beat('proof-need', {
    learn: 'Now a proof. Given: $\\measuredangle B = \\measuredangle E$ and $\\tfrac{BA}{ED} = \\tfrac{BC}{EF}$ (the explore\'s ratios, flipped). A second pair of equal angles would finish it by A.A.',
    teach: 'Read what we are given.',
    ask: 'What are we given, and what would finish the proof?',
    answer: 'Given ∡B = ∡E and BA/ED = BC/EF (the same condition as ED/BA = EF/BC in the explore, with each ratio turned over). A second pair of equal angles would make the triangles similar by the A.A. Similarity Theorem.',
  }, async (ctx) => {
    paint(ctx, [TG(mA('B')), TG(mA('E'))]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, triBox(ctx), eq.inset());
    makeProof(ctx);
    await ctx.play(S.ABC.show());
    await ctx.play(S.DEF.show());
    await ctx.play(AnimGroup([S.arcs.B.show(), S.arcs.E.show()]));
    await ctx.play(eq.add('\\dfrac{BA}{ED} = \\dfrac{BC}{EF}', { id: 'given' }).anim);
  });

  // the obvious attempt first: the A.A. proof's copy of △ABC in the corner at E, and why it stalls here
  beat('proof-recall', {
    learn: 'In the A.A. proof we marked G and H with EG = BA and EH = BC; $\\measuredangle A = \\measuredangle D$ then made GH ∥ DF. Here $\\measuredangle A = \\measuredangle D$ is the goal, not a given.',
    teach: 'Watch G and H mark the A.A. proof\'s copy.',
    ask: 'Why can\'t this proof copy the A.A. proof step for step?',
    answer: 'The A.A. proof marked G and H with EG = BA and EH = BC, then used the given ∡A = ∡D to show GH ∥ DF. Here ∡A = ∡D is what we want to prove, so that step is not available.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const A = S.pA, D = S.pD, g = SAS.gh();
    S.tk = [CH5.ticks(ctx.scene, A.B, A.A, 1), CH5.ticks(ctx.scene, D.E, g.G, 1)];
    S.G = FIG.dot(g.G); S.Gn = FIG.name(ctx, g.G, 'G', 160, { gap: 9 });
    await ctx.play(S.tk[0].show());
    await ctx.play(AnimGroup([FadeIn(S.G, { runTime: 0.3 }), Write(S.Gn, { runTime: 0.4 }), S.tk[1].show()]));
    // H the old way, with a gray dashed GH: only a guess at where the parallel would be
    const oldH = (S.oldH = { dot: FIG.dot(g.H), name: FIG.name(ctx, g.H, 'H', 270, { gap: 7 }),
      tk: [CH5.ticks(ctx.scene, A.B, A.C, 2), CH5.ticks(ctx.scene, SAS.E, g.H, 2)],
      gh: Line(g.G, g.H, { stroke: K.muted, width: 1.8, dash: '6 5', z: 10 }) });
    await ctx.play(AnimGroup([oldH.tk[0].show(), oldH.tk[1].show(), FadeIn(oldH.dot, { runTime: 0.3 }), Write(oldH.name, { runTime: 0.4 })]));
    await ctx.play(Create(oldH.gh, { runTime: 0.8 }));
    await ctx.play(AnimGroup([flash(S.DEF.side('DF').line), flash(oldH.gh, K.muted)]));
  });

  const IDEA_OPTS = [{ id: 'par', text: 'Parallel to DF' }, { id: 'gf', text: 'Segment GF' }, { id: 'perp', text: 'Perpendicular to ED' }];
  const IDEA_SAY = {
    par: 'Parallel to DF. Then the Side-Splitter Corollary can cut △DEF\'s sides in proportion, and the angle the line makes at G will equal ∡D.',
    gf: 'GF isn\'t parallel to a side, so nothing gets split in proportion. A line through G parallel to DF does that, and copies ∡D at G.',
    perp: 'A perpendicular makes right angles, which △ABC may not have. A line through G parallel to DF copies ∡D at G instead.',
  };
  beat('proof-idea', {
    learn: 'Keep G on ED with EG = BA, as before, but let H go. Which line through G could make an angle equal to $\\measuredangle D$?',
    teach: 'Tap Parallel, Segment GF or Perpendicular.',
    ask: 'G is on ED with EG = BA. Which line through G could make an angle equal to ∡D and help finish the proof?',
    answer: 'The line through G parallel to DF: its corresponding angle at G equals ∡D, and the Side-Splitter Corollary gives proportional pieces of △DEF\'s sides.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const o = S.oldH;
    await ctx.play(AnimGroup([o.tk[0].hide(), o.tk[1].hide(), fadeOf([o.dot, o.name, o.gh], 0.4)]));
    await ctx.play(Indicate([S.Gn, S.tk[0].mob, S.tk[1].mob], { scale: 1.3, runTime: 0.8 }));
    const w = (S.opts = options(ctx, IDEA_OPTS));
    await ctx.play(cam(ctx, triBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const gs = await ctx.ask(w, { default: 'par' });
    ctx.say(IDEA_SAY[gs] || IDEA_SAY.par, 'The line through G parallel to DF.');
    await ctx.play(w.reveal('par'));
    // DF is the side the new line will copy; a moment to read the reason before Continue
    await ctx.play(flash(S.DEF.side('DF').line));
    await ctx.wait(1.5);
  });

  beat('construct', {
    learn: 'Through G there is exactly one line parallel to DF: that\'s the Parallel Postulate. We draw it; it meets EF at a point we name H.',
    teach: 'Watch GH draw on, parallel to DF.',
    ask: 'Why can we draw the line through G parallel to DF, and where does it end?',
    answer: 'By the Parallel Postulate there is exactly one line through G parallel to DF; it meets EF at H.',
  }, async (ctx) => {
    paint(ctx, [TL('GH')]);
    ctx.say();
    const g = SAS.gh(), D = S.pD;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, triBox(ctx), S.eqs.inset(), 0.6)]));
    S.GH = Line(g.G, g.H, { stroke: K.lav, width: 2.5, z: 11 });
    await ctx.play(Create(S.GH, { runTime: 0.9 }));
    S.H = FIG.dot(g.H); S.Hn = FIG.name(ctx, g.H, 'H', 270, { gap: 7 });
    await ctx.play(AnimGroup([FadeIn(S.H, { runTime: 0.3 }), Write(S.Hn, { runTime: 0.4 })]));
    S.ch = [FIG.chevrons(ctx, g.G, g.H, 1, { color: K.text }), FIG.chevrons(ctx, D.D, D.F, 1, { color: K.text })];
    await ctx.play(AnimGroup(S.ch.map((c) => c.show())));
  });

  beat('split', {
    learn: 'Since $GH \\parallel DF$, the Side-Splitter Corollary gives $\\tfrac{EG}{ED} = \\tfrac{EH}{EF}$. And EG = BA, so BA can take EG\'s place.',
    teach: 'Watch BA replace EG.',
    ask: 'What does the Side-Splitter Corollary give in △DEF, and what does EG = BA change?',
    answer: 'Because GH ∥ DF, the pieces from E are proportional to the whole sides: EG/ED = EH/EF. Substituting EG = BA gives BA/ED = EH/EF.',
  }, async (ctx) => {
    paint(ctx, [TL('GH')]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.note('EG = BA', { id: 'eg', near: 'given' }).anim);
    await ctx.play(eq.add('\\dfrac{EG}{ED} = \\dfrac{EH}{EF}', { id: 'p1' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('p1', '\\dfrac{BA}{ED} = \\dfrac{EH}{EF}', { extra: ['eg'], key: [['EG', null]], runTime: 1.3 }));
  });

  beat('given', {
    learn: 'We were given $\\tfrac{BA}{ED} = \\tfrac{BC}{EF}$. So $\\tfrac{BC}{EF}$ and $\\tfrac{EH}{EF}$ both equal $\\tfrac{BA}{ED}$, which makes them equal to each other.',
    teach: 'Watch the two proportions join.',
    ask: 'How do BA/ED = BC/EF and BA/ED = EH/EF combine?',
    answer: 'Both BC/EF and EH/EF equal BA/ED, so BC/EF = EH/EF (the transitive property).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.wait(0.3);
    await ctx.play(S.eqs.merge(['given', 'p1'], '\\dfrac{BC}{EF} = \\dfrac{EH}{EF}', { id: 'p2', runTime: 1.4 }));
  });

  beat('cancel', {
    learn: 'Multiply both sides by EF, by the multiplication property of equality: BC = EH. Two ticks mark the equal lengths.',
    teach: 'Watch EF cancel from both sides.',
    ask: 'What does BC/EF = EH/EF give?',
    answer: 'Multiplying both sides by EF gives BC = EH.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const A = S.pA, g = SAS.gh();
    await ctx.wait(0.3);
    await ctx.play(S.eqs.replace('p2', 'BC = EH', { runTime: 1.2 }));
    S.tk.push(CH5.ticks(ctx.scene, A.B, A.C, 2), CH5.ticks(ctx.scene, SAS.E, g.H, 2));
    await ctx.play(AnimGroup([S.tk[2].show(), S.tk[3].show()]));
  });

  beat('congruent', {
    learn: 'So △GEH ≅ △ABC by S.A.S.: EG = BA, EH = BC, and the angles between them are equal. Their angles at G and A match: $\\measuredangle EGH = \\measuredangle A$.',
    teach: 'Watch a copy of △ABC cover △GEH.',
    ask: 'Why is △GEH congruent to △ABC, and what follows?',
    answer: 'EG = BA, EH = BC, and the included angles ∡E = ∡B, so △GEH ≅ △ABC by S.A.S. Matching angles of congruent triangles are equal, so ∡EGH = ∡A.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('EGH')), TP(mA('A'))]);
    ctx.say();
    const A = S.pA, g = SAS.gh(), r = arcR(ctx);
    S.gehFill = FIG.region([g.G, SAS.E, g.H], K.text, 0.12);
    await ctx.play(FadeIn(S.gehFill, { runTime: 0.5 }));
    const ghost = (S.ghost = S.ABC.copy({ color: K.muted }));
    for (const s of ['AB', 'BC', 'CA']) ghost.side(s).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.4 }));
    await ctx.play(ghost.moveTo(CH10.sim(A.B, A.A, SAS.E, g.G), { runTime: 1.5 }));
    await ctx.play(FIG.fade(ghost.mobs, 0.4));
    S.arcA = S.ABC.mark('A', { color: K.pink, radius: r });
    S.arcG = AN.arc(ctx.scene, g.G, SAS.E, g.H, { color: K.pink, rpx: r, label: '', z: 12 });
    await ctx.play(AnimGroup([S.arcA.show(), S.arcG.show()]));
  });

  beat('second-angle', {
    learn: 'GH ∥ DF, so $\\measuredangle EGH = \\measuredangle D$: the Corresponding Angles Property. Substitute it: $\\measuredangle A = \\measuredangle D$.',
    teach: 'Watch ∡D replace ∡EGH.',
    ask: 'Why is ∡A = ∡D?',
    answer: 'GH ∥ DF with ED crossing both, so the corresponding angles ∡EGH and ∡D are equal (Corresponding Angles Property). Substituting into ∡A = ∡EGH gives ∡A = ∡D.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('EGH')), TP(mA('D')), TP(mA('A'))]);
    ctx.say();
    const eq = S.eqs, r = arcR(ctx);
    S.arcD = S.DEF.mark('D', { color: K.pink, radius: r });
    await ctx.play(AnimGroup([S.arcD.show(), flash(S.GH, K.lav)]));
    await ctx.play(AnimGroup([S.arcG.flash(), S.arcD.flash()]));
    await ctx.play(eq.remove('eg'));
    await ctx.play(eq.note(`${mA('EGH')} = ${mA('D')}`, { id: 'gd', near: 'p2' }).anim);
    await ctx.play(eq.add(`${pink(mA('A'))} = ${pink(mA('EGH'))}`, { id: 'ag' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('ag', `${pink(mA('A'))} = ${pink(mA('D'))}`, { extra: ['gd'], key: [[mA('EGH'), null]], runTime: 1.3 }));
  });

  beat('proof-done', {
    learn: 'Now two pairs of angles match: the given pair at B and E, and $\\measuredangle A = \\measuredangle D$. By the A.A. Similarity Theorem, △ABC ∼ △DEF.',
    teach: 'Read the conclusion.',
    ask: 'How does the proof end?',
    answer: '∡B = ∡E (given) and ∡A = ∡D (just shown): two pairs of equal angles, so △ABC ∼ △DEF by the A.A. Similarity Theorem.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('A')), TP(mA('D'))]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([S.arcs.B.flash(), S.arcs.E.flash()]));
    await ctx.play(AnimGroup([S.arcA.flash(), S.arcD.flash()]));
    await ctx.play(eq.add('\\triangle ABC \\sim \\triangle DEF', { id: 'sim' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
  });

  // ================================================================== back to the camera: its triangles are similar
  beat('upright', {
    learn: 'A second pair is easy here: AB ∥ CD (both are vertical), so across line AC, $\\measuredangle A = \\measuredangle C$ by the Alternate Interior Angles Property.',
    teach: 'Watch AB, CD, then line AC light up.',
    ask: 'Why is ∡A = ∡C in the camera?',
    answer: 'The flame AB and its image CD are both vertical, so they are parallel; line AC crosses them, and ∡A and ∡C are alternate interior angles, so they are equal (the Alternate Interior Angles Property).',
  }, async (ctx) => {
    paint(ctx, [TP(mA('A')), TP(mA('C'))]);
    await wipe(ctx);
    ctx.say();
    S.p = SAS.P_START;
    camNow(ctx, cardView());
    const C = (S.cm = makeCam(ctx));
    await ctx.play(camAll(C, { dim: true }));
    await ctx.play(AnimGroup([flash(C.AB), flash(C.CD)]));
    // A, P and C lie on one ray of light: the sides PA and PC together are line AC, the line that crosses AB and CD
    await ctx.play(AnimGroup([flash(C.sides[0]), flash(C.sides[2])]));
    await ctx.play(AnimGroup([C.arcA.show(), C.arcC.show()]));
  });

  beat('camera-similar', {
    learn: 'With the vertical angles at P, that\'s two equal pairs. So △APB ∼ △CPD by the A.A. Similarity Theorem, A with C and B with D.',
    teach: 'Read the similarity.',
    ask: 'Why is △APB similar to △CPD, and which corners match?',
    answer: '∡APB = ∡CPD (vertical angles) and ∡A = ∡C (alternate interior angles): two pairs of equal angles, so △APB ∼ △CPD by A.A., with A matching C, P matching P and B matching D.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const C = S.cm;
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, cardView(), eq.inset(), 0.6));
    await ctx.play(AnimGroup([...C.arcP.map((m) => m.flash()), C.arcA.flash(), C.arcC.flash()]));
    await ctx.play(eq.add('\\triangle APB \\sim \\triangle CPD', { id: 'sim' }).anim);
  });

  beat('altitudes-show', {
    learn: 'Each triangle\'s altitude from P is the perpendicular segment from P to the opposite side: $PX$ to the flame and $PY$ to the image.',
    teach: 'Watch the two altitudes draw on.',
    ask: 'What are the altitudes PX and PY?',
    answer: 'PX is the perpendicular segment from P to the flame AB (the altitude of △APB from P); PY is the perpendicular segment from P to the image CD (the altitude of △CPD from P).',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    ctx.say();
    const C = S.cm;
    await ctx.play(Create(C.PX, { runTime: 0.8 }));
    await ctx.play(AnimGroup([C.sq[0].show(), Write(C.xy.X, { runTime: 0.4 })]));
    await ctx.play(Create(C.PY, { runTime: 0.8 }));
    await ctx.play(AnimGroup([C.sq[1].show(), Write(C.xy.Y, { runTime: 0.4 })]));
  });

  beat('distances', {
    learn: '$PX$ runs level from the flame to the card, so it is the card\'s distance from the candle. $PY$ is its distance from the wall. Together, 6 inches.',
    teach: 'Watch PX and PY slide down.',
    ask: 'What distances do PX and PY measure?',
    answer: 'PX is the card\'s distance from the candle and PY the card\'s distance from the wall; together they make the 6 inches from candle to wall, so PX + PY = 6.',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    ctx.say();
    const C = S.cm, k = { t: 0 };
    // copies of PX and PY slide straight down onto the gray 6-inch line, end to end, then fade (their lengths wait for the question)
    const yAt = () => SAS.AXIS + (DIM_Y - SAS.AXIS) * k.t;
    const drop = [FIG.seg(() => [0, yAt()], () => [S.p, yAt()], { stroke: K.teal, width: 3, z: 9 }),
      FIG.seg(() => [S.p, yAt()], () => [SAS.WALL, yAt()], { stroke: K.lav, width: 3, z: 9 })];
    S.drop = drop;
    await ctx.play(AnimGroup([flash(C.PX, K.teal), flash(C.PY, K.lav)]));
    await ctx.play(AnimGroup(drop.map((m) => FadeIn(m, { runTime: 0.2 }))));
    await ctx.play(E.tween(k, { t: 1 }, { runTime: 1.2 }));
    await ctx.play(Indicate(C.dim[3], { scale: 1.3, runTime: 0.8 }));
    await ctx.wait(0.4);
    await ctx.play(fadeOf(drop, 0.5));
  });

  const ALT_OPTS = [{ id: 'third', text: 'PY is one third of PX' }, { id: 'eq', text: 'PY = PX' }, { id: 'ninth', text: 'PY is one ninth of PX' }];
  const ALT_SAY = {
    third: ['One third: $PX$ = 4.5 inches and $PY$ = 1.5. The altitudes have the same ratio as the image to the flame.', [TT('PX'), TL('PY')]],
    eq: ['$PX$ = 4.5 inches and $PY$ = 1.5: not equal. The smaller triangle\'s altitude is smaller too, one third as long.', [TT('PX'), TL('PY')]],
    ninth: ['One ninth is one third of one third. In similar triangles every length shrinks by the same ratio, so $PY$ is one third of $PX$.', [TT('PX'), TL('PY')]],
  };
  beat('altitude-guess', {
    learn: 'The card moves to 4.5 inches from the candle; now the image is one third as tall as the flame. How does $PY$ compare with $PX$?',
    teach: 'Tap one third, PY = PX or one ninth.',
    ask: 'With the card 4.5 inches from the candle, the image is one third as tall as the flame. How does PY compare with PX?',
    answer: 'PY is one third of PX: PX = 4.5 in and PY = 1.5 in, the same ratio as the image to the flame.',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    ctx.say();
    const C = S.cm;
    // the angle marks have done their job; at 4.5 inches they would crowd the small image
    await ctx.play(AnimGroup([E.tween(S, { p: SAS.P_GUESS }, { runTime: 1.4 }), C.arcA.hide(), C.arcC.hide(), ...C.arcP.map((m) => m.hide())]));
    // the image's height goes in the equation column, where it cannot be mistaken for a label of P
    await ctx.play(S.eqs.add('CD = \\tfrac{1}{3}\\,AB', { id: 'third' }).anim);
    const w = (S.opts = options(ctx, ALT_OPTS));
    await ctx.play(cam(ctx, cardView(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'third' });
    const a = ALT_SAY[g] || ALT_SAY.third;
    paint(ctx, a[1]);
    ctx.say(a[0], 'PY is one third of PX.');
    await ctx.play(w.reveal('third'));
    await ctx.play(fadeOf(C.dim, 0.3));
    await ctx.play(AnimGroup([...C.dimX.map((m) => (m.content !== undefined ? Write(m, { runTime: 0.5 }) : Create(m, { runTime: 0.5 }))),
      ...C.dimY.map((m) => (m.content !== undefined ? Write(m, { runTime: 0.5 }) : Create(m, { runTime: 0.5 }))), Create(C.dimMid, { runTime: 0.3 })]));
    await ctx.wait(1.5);
  });

  // one card position is not all similar triangles: the card glides near the candle and back, with both ratios live
  beat('alt-sweep', {
    learn: 'Only at 4.5 inches? Watch the card glide toward the candle and back: $\\tfrac{PY}{PX}$ and $\\tfrac{CD}{AB}$ change, but always together.',
    teach: 'Watch the two ratios as the card glides.',
    ask: 'As the card moves, how do PY/PX and CD/AB compare?',
    answer: 'They change as the card moves but stay equal at every position: at 4.5 inches both are 1/3, at 3 inches both are 1, at 2 inches both are 2.',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    ctx.say();
    const n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.remove('third')]));
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'r', tex: `\\dfrac{${lav('PY')}}{${teal('PX')}}`, value: () => (SAS.WALL - S.p) / S.p },
      { id: 'cd', tex: '\\dfrac{CD}{AB}', value: () => { const c = camOf(); return SAS.dist(c.C, c.D) / SAS.dist(c.A, c.B); } },
    ], { size: n ? 16 : 19, place: 'bottom' }));
    await ctx.play(AnimGroup([cam(ctx, cardView(), ins(S.eqs.inset(), ro.inset()), 0.6), ro.show()]));
    await ctx.play(E.tween(S, { p: 2 }, { runTime: 2.4 }));
    await ctx.wait(0.6);
    await ctx.play(E.tween(S, { p: SAS.P_GUESS }, { runTime: 2.4 }));
    await ctx.play(AnimGroup([ro.flash('r'), ro.flash('cd')]));
  });

  const ALT_CARD = { name: 'Corresponding Altitudes Theorem', text: 'In similar triangles, the ratio of two corresponding altitudes equals the ratio of corresponding sides.' };
  beat('alt-theorem', {
    learn: 'This is the *Corresponding Altitudes Theorem*, true for all similar triangles. Corresponding altitudes start at matching corners.',
    teach: 'Read the theorem card.',
    ask: 'What does the Corresponding Altitudes Theorem say, and what makes two altitudes "corresponding"?',
    answer: 'In similar triangles, the ratio of two corresponding altitudes equals the ratio of corresponding sides. Corresponding altitudes are drawn from matching corners (here PX and PY, both from P).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.ro.hide());
    const c = (S.card = cardOf(ctx, ALT_CARD.name, ALT_CARD.text));
    await ctx.play(cam(ctx, cardView(), ins(S.eqs.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== why corresponding altitudes keep the ratio
  beat('alt-proof', {
    learn: 'Why: in △ABC ∼ △DEF, $\\measuredangle A = \\measuredangle D$. Altitudes BK and EL make △ABK and △DEL with right angles at K and L, so those are similar by A.A.',
    teach: 'Watch the two small right triangles fill.',
    ask: 'Why are △ABK and △DEL similar?',
    answer: 'Each has a right angle (at K and at L, where the altitudes meet the sides), and ∡A = ∡D because △ABC ∼ △DEF: two pairs of equal angles, so they are similar by A.A.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('A')), TP(mA('D'))]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, triBox(ctx), eq.inset());
    makeProof(ctx);
    const A = S.pA, D = S.pD, al = SAS.alt(ctx.narrow), r = arcR(ctx);
    await ctx.play(AnimGroup([S.ABC.show({ runTime: 0.7 }), S.DEF.show({ runTime: 0.7 })]));
    await ctx.play(eq.add('\\triangle ABC \\sim \\triangle DEF', { id: 'sim' }).anim);
    S.arcA = S.ABC.mark('A', { color: K.pink, radius: r }); S.arcD = S.DEF.mark('D', { color: K.pink, radius: r });
    await ctx.play(AnimGroup([S.arcA.show(), S.arcD.show()]));
    S.BK = Line(A.B, al.K, { stroke: K.teal, width: 3, z: 11 }); S.EL = Line(D.E, al.L, { stroke: K.lav, width: 3, z: 11 });
    await ctx.play(AnimGroup([Create(S.BK, { runTime: 0.8 }), Create(S.EL, { runTime: 0.8 })]));
    S.sq = [FIG.square(ctx, al.K, A.A, A.B), FIG.square(ctx, al.L, D.D, D.E)];
    S.KL = [FIG.name(ctx, al.K, 'K', 25, { gap: 8 }), FIG.name(ctx, al.L, 'L', 30, { gap: 8 })];
    await ctx.play(AnimGroup([...S.sq.map((m) => m.show()), ...S.KL.map((m) => Write(m, { runTime: 0.4 }))]));
    S.small = [FIG.region([A.A, A.B, al.K], K.text, 0.16), FIG.region([D.D, D.E, al.L], K.text, 0.16)];
    await ctx.play(LaggedStart(S.small.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('alt-ratio', {
    learn: 'So $\\tfrac{BK}{EL} = \\tfrac{AB}{DE}$. And in △ABC ∼ △DEF every side ratio equals $\\tfrac{AB}{DE}$, so the altitudes have the ratio of every pair of sides.',
    teach: 'Watch the two proportions join.',
    ask: 'How does △ABK ∼ △DEL give the Corresponding Altitudes Theorem?',
    answer: 'The similar right triangles give BK/EL = AB/DE; since △ABC ∼ △DEF, AB/DE = BC/EF = AC/DF, so BK/EL equals all three (transitive property).',
  }, async (ctx) => {
    paint(ctx, [['BK', K.teal, 'tex'], ['EL', K.lav, 'tex']]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.add(`\\dfrac{${teal('BK')}}{${lav('EL')}} = \\dfrac{AB}{DE}`, { id: 'r1' }).anim);
    await ctx.play(eq.note('\\dfrac{AB}{DE} = \\dfrac{BC}{EF} = \\dfrac{AC}{DF}', { id: 'sides', near: 'sim' }).anim);
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.4));
    await ctx.wait(0.3);
    await ctx.play(eq.replace('r1', `\\dfrac{${teal('BK')}}{${lav('EL')}} = \\dfrac{AB}{DE} = \\dfrac{BC}{EF} = \\dfrac{AC}{DF}`, { extra: ['sides'], runTime: 1.4 }));
  });

  beat('confess', {
    learn: 'I have to confess: I drew the altitudes inside. The obtuse angle at A pushes BK outside; the proof changes a bit, but the theorem holds.',
    teach: 'Watch an altitude fall outside the triangle.',
    ask: 'What did the drawings so far quietly assume, and does the theorem still hold without it?',
    answer: 'That each altitude lands inside its triangle. In a triangle with an obtuse angle (here the angle at A, about 132°) the altitude can land on the extension of a side; the proof needs small changes there, and the theorem still holds.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const o = SAS.obtuse(ctx.narrow), sz = ctx.narrow ? 17 : 19;
    camNow(ctx, ctx.narrow ? SAS.OB_VIEW_NARROW : SAS.OB_VIEW);
    const t1 = CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: o[id] })), { nameSize: sz });
    const t2 = CH10.poly(ctx.scene, ['D', 'E', 'F'].map((id) => ({ id, p: o[id] })), { nameSize: sz });
    S.ob = [t1, t2];
    await ctx.play(AnimGroup([t1.show({ runTime: 0.7 }), t2.show({ runTime: 0.7 })]));
    // gray arcs mark the obtuse angles at A and D (about 132°)
    const r = arcR(ctx);
    S.obArcs = [t1.mark('A', { color: K.muted, radius: r }), t2.mark('D', { color: K.muted, radius: r })];
    await ctx.play(AnimGroup(S.obArcs.map((m) => m.show())));
    const ext = [Line(o.A, o.K, { stroke: K.muted, width: 1.6, dash: '6 5', z: 4 }), Line(o.D, o.L, { stroke: K.muted, width: 1.6, dash: '6 5', z: 4 })];
    await ctx.play(AnimGroup(ext.map((m) => Create(m, { runTime: 0.6 }))));
    const alts = [Line(o.B, o.K, { stroke: K.teal, width: 3, z: 11 }), Line(o.E, o.L, { stroke: K.lav, width: 3, z: 11 })];
    await ctx.play(AnimGroup(alts.map((m) => Create(m, { runTime: 0.9 }))));
    const sq = [FIG.square(ctx, o.K, o.B, o.A), FIG.square(ctx, o.L, o.E, o.D)];
    const nm = [FIG.name(ctx, o.K, 'K', 225, { gap: 6 }), FIG.name(ctx, o.L, 'L', 225, { gap: 6 })];
    await ctx.play(AnimGroup([...sq.map((m) => m.show()), ...nm.map((m) => Write(m, { runTime: 0.4 }))]));
    S.obExtra = [ext, alts, sq.map((m) => m.mobs), nm];
  });

  // ================================================================== your turn: two segments crossing at R
  const YT = SAS.YT;
  const YT_OPTS = [{ id: 'i', text: '\\measuredangle I', tex: true }, { id: 'n', text: '\\measuredangle N', tex: true }, { id: 'u', text: '\\measuredangle U', tex: true }];
  const YT_SAY = {
    i: ['$\\measuredangle I$. The vertical angles at R are equal and the sides including them are proportional, so △TRU ∼ △IRN, with T matching I.', [TP(mA('I'))]],
    n: ['$\\measuredangle N$ is across R from $\\measuredangle T$, like the flame\'s top and its image. But the ratio pairs RT with RI, so T goes with I.', [TP(mA('T'))]],
    u: ['$\\measuredangle U$ is in the same triangle as $\\measuredangle T$. The angle that matches $\\measuredangle T$ is in the other triangle: $\\measuredangle I$.', [TP(mA('T')), TP(mA('I'))]],
  };
  beat('your-turn', {
    learn: 'Your turn: segments TN and UI cross at R, and $\\tfrac{RT}{RI} = \\tfrac{RU}{RN}$. Which angle must equal $\\measuredangle T$?',
    teach: 'Tap ∡I, ∡N or ∡U below.',
    ask: 'TN and UI cross at R, with RT/RI = RU/RN. Which angle must equal ∡T?',
    answer: '∡I. ∡TRU = ∡IRN (vertical angles) and the sides including them are proportional (RT/RI = RU/RN), so △TRU ∼ △IRN (the S.A.S. Similarity Theorem); T matches I.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 2 }));
    camNow(ctx, SAS.YT_VIEW, eq.inset());
    const sz = ctx.narrow ? 17 : 19, r = arcR(ctx);
    S.tru = CH10.poly(ctx.scene, ['T', 'R', 'U'].map((id) => ({ id, p: YT[id] })), { nameSize: sz, names: false });
    S.irn = CH10.poly(ctx.scene, ['I', 'R', 'N'].map((id) => ({ id, p: YT[id] })), { nameSize: sz, names: false });
    S.ytNames = {
      T: FIG.name(ctx, YT.T, 'T', 150), U: FIG.name(ctx, YT.U, 'U', 210), R: FIG.name(ctx, YT.R, 'R', 90, { gap: 10 }),
      I: FIG.name(ctx, YT.I, 'I', 30), N: FIG.name(ctx, YT.N, 'N', -30),
    };
    await ctx.play(AnimGroup([S.tru.show({ runTime: 0.8 }), S.irn.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup(Object.values(S.ytNames).map((m) => Write(m, { runTime: 0.4 }))));
    S.ytArcs = { R1: S.tru.mark('R', { color: K.gold, radius: r }), R2: S.irn.mark('R', { color: K.gold, radius: r }) };
    await ctx.play(AnimGroup([S.ytArcs.R1.show(), S.ytArcs.R2.show()]));
    await ctx.play(eq.add('\\dfrac{RT}{RI} = \\dfrac{RU}{RN}', { id: 'yt' }).anim);
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, SAS.YT_VIEW, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'i' });
    const a = YT_SAY[g] || YT_SAY.i;
    paint(ctx, a[1]);
    ctx.say(a[0], '∡T = ∡I.');
    await ctx.play(w.reveal('i'));
    S.ytArcs.T = S.tru.mark('T', { color: K.pink, radius: r }); S.ytArcs.I = S.irn.mark('I', { color: K.pink, radius: r });
    await ctx.play(AnimGroup([S.ytArcs.T.show(), S.ytArcs.I.show()]));
    await ctx.play(eq.add('\\triangle TRU \\sim \\triangle IRN', { id: 'ytsim' }).anim);
  });

  beat('your-turn-why', {
    learn: 'Let the ratio pair the letters: RT with RI, RU with RN. Turn △IRN over and enlarge it onto △TRU: I lands on T, and N lands on U.',
    teach: 'Watch △IRN turn over onto △TRU.',
    ask: 'Why does ∡T match ∡I and not ∡N, the angle in its "upside-down" place?',
    answer: 'The proportion RT/RI = RU/RN pairs RT with RI and RU with RN, so T goes with I and U with N. Turning △IRN over and enlarging it by 1.5 lands I on T and N on U.',
  }, async (ctx) => {
    paint(ctx, [TP(mA('T')), TP(mA('I'))]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, SAS.YT_VIEW, S.eqs.inset(), 0.5)]));
    const ghost = (S.ghost = S.irn.copy({ color: K.muted }));
    for (const s of ['IR', 'RN', 'NI']) ghost.side(s).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.4 }));
    await ctx.play(ghost.moveTo(CH10.sim(YT.I, YT.R, YT.T, YT.R, { flip: true }), { runTime: 2 }));
    await ctx.play(S.tru.flash());
    await ctx.play(AnimGroup([S.ytArcs.T.flash(), S.ytArcs.I.flash()]));
  });

  // ================================================================== back to the camera: slide the card
  const placeTodo = (s) => `near the candle: ${s.near ? 'done' : 'not yet'} · near the wall: ${s.far ? 'done' : 'not yet'}`;
  beat('card-explore', {
    learn: 'Back to the camera. Drag the white dot at P to slide the card near the candle, then near the wall. Watch $PX$, $PY$ and the image.',
    teach: 'Drag the white dot at the pinhole P.',
    ask: 'As the card moves between candle and wall, how do PX, PY and the image change?',
    answer: 'PX is the card\'s distance from the candle and PY = 6 − PX. Near the candle PX is small and PY large, so PY/PX and the image are large; near the wall the image is small. CD/AB always equals PY/PX.',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow;
    S.p = SAS.P_START;
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'px', tex: 'PX', value: () => S.p, color: K.teal, unit: 'in' },
      { id: 'py', tex: 'PY', value: () => SAS.WALL - S.p, color: K.lav, unit: 'in' },
      { id: 'r', tex: `\\dfrac{${lav('PY')}}{${teal('PX')}}`, value: () => (SAS.WALL - S.p) / S.p },
      { id: 'cd', tex: '\\dfrac{CD}{AB}', value: () => { const c = camOf(); return SAS.dist(c.C, c.D) / SAS.dist(c.A, c.B); } },
    ], { size: n ? 15 : 19, place: n ? 'top' : 'right' }));
    const todo = (S.todo = { near: false, far: false });
    S.counter = T(placeTodo(todo), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    camNow(ctx, cardView(), ins(ro.inset(), counterIns(ctx)));
    const C = (S.cm = makeCam(ctx));
    await ctx.play(camAll(C));
    await ctx.play(AnimGroup([Create(C.PX, { runTime: 0.5 }), Create(C.PY, { runTime: 0.5 }), ...C.sq.map((m) => m.show()),
      ...Object.values(C.xy).map((m) => Write(m, { runTime: 0.4 })),
      ...C.dimX.concat(C.dimY).map((m) => (m.content !== undefined ? Write(m, { runTime: 0.5 }) : Create(m, { runTime: 0.5 }))), Create(C.dimMid, { runTime: 0.3 }),
      ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const [lo, hi] = SAS.P_RANGE;
    const proj = CH10.onSegment([lo, SAS.AXIS], [hi, SAS.AXIS], { snapT: SAS.P_SNAP / (hi - lo) });
    const h = (S.hP = CH10.handle(ctx.scene, cpt('P')(), { id: 'P', label: '', project: proj, valueText: (p) => `the card is ${CH10.num(p[0])} inches from the candle` }));
    const finish = () => {
      S.counter.setContent(placeTodo(todo));
      if (todo.near && todo.far) {
        try { ctx.say('Near the candle the image grew taller than the flame; near the wall it shrank. $\\tfrac{CD}{AB}$ stayed equal to $\\tfrac{PY}{PX}$.', 'The image grew near the candle.'); } catch (e) { /* moved on */ }
      }
      ctx.store.p = S.p; ctx.store.todo = Object.assign({}, todo);
      ctx.poke();
    };
    h.on('change', (v) => { S.p = Math.round(v.p[0] * 1000) / 1000; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (S.p <= SAS.P_NEAR + 1e-9) todo.near = true; if (S.p >= SAS.P_FAR - 1e-9) todo.far = true; }
      finish();
    });
    if (ctx.rebuilding) {
      if (ctx.store.p !== undefined) { S.p = ctx.store.p; h.setDraft(cpt('P')()); }
      Object.assign(todo, ctx.store.todo || {});
      S.counter.setContent(placeTodo(todo));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => todo.near && todo.far, progress: () => (todo.near ? 1 : 0) + (todo.far ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  beat('resolve', {
    learn: 'By the Corresponding Altitudes Theorem, $\\tfrac{CD}{AB} = \\tfrac{PY}{PX}$. Multiply both sides by AB: the image\'s height is $CD = AB \\cdot \\tfrac{PY}{PX}$.',
    teach: 'Watch AB move across the equals sign.',
    ask: 'What does the Corresponding Altitudes Theorem say about the image CD?',
    answer: 'CD/AB = PY/PX (the ratio of corresponding altitudes equals the ratio of corresponding sides), so CD = AB · PY/PX.',
  }, async (ctx) => {
    paint(ctx, [TL('PY'), TT('PX')]);
    ctx.say();
    await ctx.play(fadeOf([S.hP.mobs, S.counter], 0.4));
    await ctx.play(S.ro.hide());
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, cardView(), eq.inset(), 0.6));
    await ctx.play(eq.add(`\\dfrac{CD}{AB} = \\dfrac{${lav('PY')}}{${teal('PX')}}`, { id: 'cd' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('cd', `CD = AB \\cdot \\dfrac{${lav('PY')}}{${teal('PX')}}`, { runTime: 1.3 }));
  });

  const BACK_SAY = {
    grows: ['You guessed it grows: right. At 2 inches from the candle, $\\tfrac{PY}{PX}$ = 4 ÷ 2 = 2: the image is twice as tall as the flame.', [TT('PX'), TL('PY')]],
    shrinks: ['Toward the candle, $PX$ gets smaller and $PY$ bigger, so $\\tfrac{PY}{PX}$ grows, and the image $CD = AB \\cdot \\tfrac{PY}{PX}$ grows with it.', [TT('PX'), TL('PY')]],
    same: ['The image is $AB \\cdot \\tfrac{PY}{PX}$ tall, and $\\tfrac{PY}{PX}$ changes as the card moves. Toward the candle it grows, and so does the image.', [TT('PX'), TL('PY')]],
  };
  beat('guess-back', {
    learn: 'Toward the candle, $PX$ shrinks and $PY$ grows, so $\\tfrac{PY}{PX}$ grows. Here is the guess you saved at the start.',
    teach: 'Compare your saved guess with the answer.',
    ask: 'What does the image do as the card nears the candle, and how did your guess compare?',
    answer: 'It grows: PX shrinks and PY grows, so PY/PX and CD = AB · PY/PX grow. At 2 inches from the candle the image is twice as tall as the flame.',
  }, async (ctx) => {
    paint(ctx, [TT('PX'), TL('PY')]);
    ctx.say();
    await ctx.play(E.tween(S, { p: 2 }, { runTime: 1.8 }));
    const w = (S.opts = options(ctx, MOVE_OPTS));
    w.setDraft(S.moveGuess); w.lock();
    await ctx.play(cam(ctx, cardView(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const a = BACK_SAY[S.moveGuess] || BACK_SAY.grows;
    paint(ctx, a[1]);
    ctx.say(a[0], 'The image grows toward the candle.');
    await ctx.play(w.reveal('grows'));
  });

  // ================================================================== takeaway and teaser
  const KEEP_NARROW = [
    '\\begin{aligned}&\\text{One equal angle, with the sides}\\\\ &\\text{including it in proportion:}\\\\ &\\text{the triangles are similar}\\end{aligned}',
    '\\begin{aligned}&\\text{In similar triangles, the ratio of}\\\\ &\\text{corresponding altitudes equals}\\\\ &\\text{the ratio of corresponding sides}\\end{aligned}',
  ];
  const KEEP_WIDE = [
    '\\begin{aligned}&\\text{One equal angle, with the sides including it}\\\\ &\\text{in proportion: the triangles are similar (S.A.S.)}\\end{aligned}',
    '\\begin{aligned}&\\text{In similar triangles, the ratio of corresponding altitudes}\\\\ &\\text{equals the ratio of corresponding sides}\\end{aligned}',
  ];
  beat('takeaway', {
    learn: 'Keep these two: an equal angle with proportional sides including it means similar; similar triangles\' altitudes keep the sides\' ratio.',
    teach: 'Read the two lines on screen.',
    ask: 'What are the two things to keep from this lesson?',
    answer: 'One equal angle with the sides including it in proportion makes two triangles similar (the S.A.S. Similarity Theorem); in similar triangles, the ratio of two corresponding altitudes equals the ratio of corresponding sides (the Corresponding Altitudes Theorem).',
  }, async (ctx) => {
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
    learn: 'Next: a paper airplane with one wing longer. Its center line halves the angle at the nose. Where does it meet the back edge?',
    teach: 'Next: The Angle Bisector Theorem',
    ask: 'On a lopsided paper airplane, where does the center line meet the back edge?',
    answer: 'The next lesson shows that it cuts the back edge into two pieces in the same ratio as the two front edges.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, SAS.PLANE_VIEW);
    const pl = (S.plane = FIG.plane(ctx, SAS.PLANE));
    await ctx.play(pl.show());
  });

  root.LESSON = { title: 'The S.A.S. Similarity Theorem', beats, tint: [] };
})(window);
