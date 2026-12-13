// "Coordinate Proofs": the opening quote, then the beats, written for someone meeting the idea for the first time: every object is
// on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (descartes) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold a (the length along the x-axis), pink the height (b in the rectangle, c in the
// triangle and the parallelogram), lavender b as the top corner's offset (only in scenes without the rectangle), teal the results
// (the diagonals AC and DB of the rectangle, the slopes m_MN and m_AB, the shared midpoint of the parallelogram's diagonals). White
// the points, their names, the sides and the axes; gray the page, notes, ticks and counters. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, Dot, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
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
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no name sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lavender, s), gray = (s) => col(K.muted, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const ptSize = (ctx) => sizeOf(ctx, 19, 15);
  // moves a corner's label a little further from the y-axis that runs through it (runs after the plane's own placement)
  const nudge = (ctx, pt, dx, dy = 0) => { const lab = pt.mobs[pt.mobs.length - 1], u = ctx.uiScale; lab.addUpdater((m) => { m.dx += dx * u; m.dy += dy * u; }); };
  const flash = (m) => ShowPassingFlash(m, { color: '#ffffff', runTime: 0.9 });
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted quantities in any caption). Single letters are tinted only inside formulas, never the word "a".
  const PATTERNS = ['a', 'b', 'c', 'AC', 'DB', 'm_{MN}', 'm_{AB}'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TA = ['a', K.gold, 'tex'], TBr = ['b', K.pink, 'tex'], TBt = ['b', K.lavender, 'tex'], TC = ['c', K.pink, 'tex'];
  const TAC = ['AC', K.teal], TDB = ['DB', K.teal], TMN = ['m_{MN}', K.teal, 'tex'], TAB = ['m_{AB}', K.teal, 'tex'];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the column beside the figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 320 }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  const solid = (at, color, o = {}) => new Dot(at, Object.assign({ r: 5, style: { fill: color, stroke: 'none', width: 0 }, z: 12 }, o));
  const degOf = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
  // the heading, in degrees, of the side of segment pq that faces away from point r (where a name on pq's midpoint should go)
  const awayFrom = (p, q, r) => () => {
    const P = p(), Q = q(), R = r(), d = [Q[0] - P[0], Q[1] - P[1]], n = [-d[1], d[0]], m = FIG.mid(P, Q);
    const s = (R[0] - m[0]) * n[0] + (R[1] - m[1]) * n[1];
    return degOf(s > 0 ? [-n[0], -n[1]] : n);
  };

  // ---------------------------------------------------------------- formulas (KaTeX), colored like the figure
  const DFN = `P_1P_2 = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`;
  const DF = `P_1P_2 = \\sqrt{(${gold('x_2')} - ${gold('x_1')})^2 + (${pink('y_2')} - ${pink('y_1')})^2}`;
  const DIST = (name, ax, ay) => `${teal(name)} = \\sqrt{${ax} + ${ay}}`;
  const XAY = `(${pink('y_2')} - ${pink('y_1')})^2`;
  const ACX = DIST('AC', `(${gold('a')} - 0)^2`, XAY);
  const ACY = DIST('AC', `(${gold('a')} - 0)^2`, `(${pink('b')} - 0)^2`);
  const ROOT = `\\sqrt{${gold('a')}^2 + ${pink('b')}^2}`;
  const ACS = `${teal('AC')} = ${ROOT}`;
  const DBX = DIST('DB', `(${gold('a')} - 0)^2`, XAY);
  const DBY = DIST('DB', `(${gold('a')} - 0)^2`, `(0 - ${pink('b')})^2`);
  const DBS = `${teal('DB')} = ${ROOT}`;
  const EQ = `${teal('AC')} = ${teal('DB')}`;
  const SLN = '\\text{slope: } m = \\dfrac{y_2 - y_1}{x_2 - x_1}';
  const SL = 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}';
  const half = (s) => `\\tfrac{${s}}{2}`;
  const MNT = teal('m_{MN}');
  const SL1 = `${MNT} = \\dfrac{${half(pink('c'))} - ${half(pink('c'))}}{x_2 - x_1}`;
  const SL2 = `${MNT} = \\dfrac{${half(pink('c'))} - ${half(pink('c'))}}{${half(`${gold('a')} + ${lav('b')}`)} - ${half(lav('b'))}}`;
  const SLT = `${MNT} = \\dfrac{0}{${half(`${gold('a')} + ${lav('b')}`)} - ${half(lav('b'))}}`;
  const SL3 = `${MNT} = \\dfrac{0}{${half(gold('a'))}} = ${teal('0')}`;
  const SLAB = `${teal('m_{AB}')} = \\dfrac{0 - 0}{${gold('a')} - 0} = ${teal('0')}`;
  // the Midpoint Formula (17.5's form), then N found from it
  const MFN = '\\text{midpoint: } \\left(\\tfrac{x_1 + x_2}{2},\\ \\tfrac{y_1 + y_2}{2}\\right)';
  const NF0 = '\\mathrm{N} = \\left(\\tfrac{x_1 + x_2}{2},\\ \\tfrac{y_1 + y_2}{2}\\right)';
  const NF1 = `\\mathrm{N} = \\left(${half(`${gold('a')} + ${lav('b')}`)},\\ ${half(`0 + ${pink('c')}`)}\\right)`;
  const MIDP = teal(`\\left(\\tfrac{a + b}{2},\\ \\tfrac{c}{2}\\right)`);

  // the points' coordinates in letters
  const LAB = {
    A: '(0,\\ 0)', Ba: `(${gold('a')},\\ 0)`, Cab: `(${gold('a')},\\ ${pink('b')})`, Db: `(0,\\ ${pink('b')})`,
    Cbc: `(${lav('b')},\\ ${pink('c')})`, M: `\\left(${half(lav('b'))},\\ ${half(pink('c'))}\\right)`,
    N: `\\left(${half(`${gold('a')} + ${lav('b')}`)},\\ ${half(pink('c'))}\\right)`,
    Dbc: `(${lav('b')},\\ ${pink('c')})`, Cabc: `(${gold('a')} + ${lav('b')},\\ ${pink('c')})`,
    q: gray('(?,\\ ?)'),
  };
  const MLINE = `\\mathrm{M} = ${LAB.M}`, NLINE = `\\mathrm{N} = ${LAB.N}`;

  // ================================================================== the hook: Descartes's page
  beat('descartes', {
    learn: 'In 1637 René Descartes published a work that joined algebra and geometry into one subject. Today we call it coordinate geometry.',
    teach: 'Watch the page draw on.',
    ask: 'What did René Descartes publish in 1637?',
    answer: 'A work that joined algebra and geometry into one subject, coordinate geometry. The page on screen is our stand-in for its first page.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    S.page = FIG.page(ctx);
    camNow(ctx, WD.pageBox);
    await ctx.play(S.page.show());
  });

  beat('idea', {
    learn: 'His idea: let algebra find facts that took cleverness, like the congruent triangles we used to prove a rectangle\'s diagonals equal.',
    teach: 'Find the two gray triangles.',
    ask: 'What cleverness did our earlier proof that a rectangle\'s diagonals are equal need?',
    answer: 'It had to spot the overlapping triangles DAB and CBA, which contain the two diagonals, and prove them congruent by S.A.S. Descartes\'s idea was to let coordinates and algebra find such facts instead.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.old = FIG.oldRect(ctx, FIG.shift(ctx));
    await ctx.play(cam(ctx, FIG.pairBox(ctx), {}, 0.8));
    await ctx.play(S.old.show());
  });

  const PROOF = [{ id: 'all', text: 'Yes, for every rectangle at once' }, { id: 'one', text: 'No, it checks one rectangle' }, { id: 'grid', text: 'Only whole-number rectangles' }];
  beat('proof-guess', {
    learn: 'A *coordinate proof* writes each corner\'s coordinates in letters, like (a, b), then computes. Can that cover every rectangle?',
    teach: 'Tap one of the three boxes below.',
    ask: 'A coordinate proof writes each corner\'s coordinates in letters, then computes. Can one computation cover every rectangle?',
    answer: 'Held until the end of the lesson: yes. Letters such as a and b stand for any lengths, so one computation with them covers every rectangle at once.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.proofW = options(ctx, PROOF));
    await ctx.play(cam(ctx, FIG.pairBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.proofG = await ctx.ask(w, { default: 'all' });
    ctx.say('Saved. Let\'s try it on a theorem we already know, and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  const STEPS = ['Place a coordinate system on the figure.', 'Write the coordinates of its corners.', 'Let algebra show what we want.'];
  beat('procedure', {
    learn: 'The method has three steps: place a coordinate system on the figure, write its corners\' coordinates, then let algebra show the rest.',
    teach: 'Read the three steps.',
    ask: 'What are the three steps of a coordinate proof?',
    answer: 'Place a coordinate system on the figure, write the coordinates of its corners, then use algebra (distances, slopes, midpoints) to show the relation.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.steps = CH8.list(ctx.scene, STEPS, { numbered: true, size: ctx.narrow ? 17 : 20, width: ctx.narrow ? undefined : 560 });
    await ctx.play(S.steps.show({ lag: 0.5 }));
  });

  // ================================================================== the rectangle: AC = DB
  // C's position (dragged in any-rect); B and D follow it, A stays at the origin
  const rA = () => WD.A, rB = () => [S.rc.x, 0], rC = () => [S.rc.x, S.rc.y], rD = () => [0, S.rc.y];
  const rectFig = (ctx) => {
    S.rc = { x: WD.C[0], y: WD.C[1] };
    S.rp = CH17.plane(ctx.scene, { x: WD.rectPlane.x, y: WD.rectPlane.y, numbers: false, origin: false, z: 2 });
    const so = { color: K.text, width: 2.5, z: 8 };
    S.rs = [[rA, rB], [rB, rC], [rC, rD], [rD, rA]].map(([p, q]) => CH5.seg(ctx.scene, p, q, so));
    S.dac = CH5.seg(ctx.scene, rA, rC, { color: K.teal, width: 2.5, z: 7 });
    S.ddb = CH5.seg(ctx.scene, rD, rB, { color: K.teal, width: 2.5, z: 7 });
    const o = (deg) => ({ dot: false, nameDeg: deg, size: ptSize(ctx), z: 14 });
    S.pt = { A: S.rp.point('A', rA, o(225)), B: S.rp.point('B', rB, o(-45)), C: S.rp.point('C', rC, o(45)), D: S.rp.point('D', rD, o(135)) };
    nudge(ctx, S.pt.A, -13, 3); nudge(ctx, S.pt.D, -13);
    const u = ctx.uiScale;
    S.la = new Label(gold('a'), { at: () => [S.rc.x / 2, 0], dy: 20 * u, size: sizeOf(ctx, 20, 16), color: K.gold, z: 14 });
    S.lb = new Label(pink('b'), { at: () => [0, S.rc.y / 2], dx: 16 * u, size: sizeOf(ctx, 20, 16), color: K.pink, z: 14 });
  };
  const rectBox = () => WD.rectBox;

  beat('rect-given', {
    learn: 'First, an old friend: the Rectangle Diagonals Theorem. Given rectangle ABCD, prove that its diagonals are equal: AC = DB.',
    teach: 'Read what is given and what to prove.',
    ask: 'What does the Rectangle Diagonals Theorem say, as given and prove?',
    answer: 'Given rectangle ABCD; prove that its diagonals are equal, AC = DB.',
  }, async (ctx) => {
    paint(ctx, [TAC, TDB]);
    await wipe(ctx);
    ctx.say();
    rectFig(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, rectBox(), S.eqs.inset());
    await ctx.play(LaggedStart(S.rs.map((s) => s.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.pt.A.show(), S.pt.B.show(), S.pt.C.show(), S.pt.D.show()]));
    await ctx.play(LaggedStart([S.dac.show({ runTime: 0.6 }), S.ddb.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(S.eqs.add(`\\text{Given: rectangle } \\mathrm{ABCD}`, { id: 'given', color: K.muted }).anim);
    await ctx.play(S.eqs.add(`\\text{Prove: } ${EQ}`, { id: 'prove' }).anim);
  });

  const PLACE = [{ id: 'corner', text: 'Origin at A, x-axis along AB' }, { id: 'center', text: 'Origin at the rectangle\'s center' }, { id: 'off', text: 'Origin outside the rectangle' }];
  const PLACE_SAY = {
    corner: 'Right: with O at A and the x-axis along AB, three corners touch an axis, and four of their coordinates are 0.',
    center: 'Centered axes keep every corner off both axes, so no coordinate is 0. With O at A and the x-axis along AB, four are 0.',
    off: 'Then at most one side can lie on an axis, so few coordinates are 0. With O at A and the x-axis along AB, four of them are.',
  };
  beat('place-guess', {
    learn: 'Step 1: where should the axes go? Zeros make algebra short, so we want as many coordinates as possible to be 0. Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Where should the axes go on rectangle ABCD, to make as many coordinates 0 as possible?',
    answer: 'The origin at a corner, A, and the x-axis along a side, AB. Then A, B and D touch the axes and four coordinates are 0.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.placeW = options(ctx, PLACE));
    await ctx.play(cam(ctx, rectBox(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'corner' });
    ctx.say(PLACE_SAY[g] || PLACE_SAY.corner, 'Origin at A, x-axis along AB.');
    await ctx.play(w.reveal('corner'));
    await ctx.play(S.rp.show({ runTime: 1 }));
    await ctx.wait(1);
  });

  beat('letters', {
    learn: 'Step 2: name the corners. Let the rectangle be $a$ wide and $b$ tall (any positive numbers): A is (0, 0), B is $(a,\\ 0)$, D is $(0,\\ b)$.',
    teach: 'Read the labels at A, B and D.',
    ask: 'With the origin at A and the x-axis along AB, what are the coordinates of A, B and D?',
    answer: 'If the rectangle is a wide and b tall (any positive numbers), A is (0, 0), B is (a, 0), a along the x-axis, and D is (0, b), b up the y-axis.',
  }, async (ctx) => {
    paint(ctx, [TA, TBr]);
    ctx.say();
    await ctx.play(S.placeW.hide());
    await ctx.play(cam(ctx, rectBox(), S.eqs.inset(), 0.5));
    await ctx.play(AnimGroup([Write(S.la, { runTime: 0.5 }), Write(S.lb, { runTime: 0.5 })]));
    S.pt.A.setLabel(LAB.A); S.pt.B.setLabel(LAB.Ba); S.pt.D.setLabel(LAB.Db);
    await ctx.play(AnimGroup([Indicate(S.pt.A.label, { scale: 1.2, runTime: 0.6 }), Indicate(S.pt.B.label, { scale: 1.2, runTime: 0.6 }), Indicate(S.pt.D.label, { scale: 1.2, runTime: 0.6 })]));
  });

  const CQ = [{ id: 'ab', text: '(a,\\ b)', tex: true }, { id: 'ba', text: '(b,\\ a)', tex: true }, { id: 'apb', text: '(a + b,\\ b)', tex: true }];
  const CQ_SAY = {
    ab: 'Right: C is straight above B, so its x-coordinate is $a$, and level with D, so its y-coordinate is $b$.',
    ba: 'The x-coordinate comes first. C is straight above B, so x is $a$, and level with D, so y is $b$: C is $(a,\\ b)$.',
    apb: 'C is straight above B, not farther right, so x is $a$. It is level with D, so y is $b$: C is $(a,\\ b)$.',
  };
  beat('c-guess', {
    learn: 'Step 2 needs one more corner. What are the coordinates of C? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Rectangle ABCD has A(0, 0), B(a, 0) and D(0, b). What are the coordinates of C?',
    answer: '(a, b): C is straight above B, so its x-coordinate is a, and level with D, so its y-coordinate is b.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.pt.C.setLabel(LAB.q);
    const w = (S.cW = options(ctx, CQ));
    await ctx.play(cam(ctx, rectBox(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ab' });
    paint(ctx, [TA, TBr]);
    ctx.say(CQ_SAY[g] || CQ_SAY.ab, 'C is (a, b).');
    await ctx.play(w.reveal('ab'));
    S.pt.C.setLabel(LAB.Cab);
    await ctx.play(Indicate(S.pt.C.label, { scale: 1.2, runTime: 0.6 }));
    await ctx.wait(1);
  });

  // ---------------------------------------------------------------- any rectangle: drag C
  const shapeText = () => `moves: ${Math.min(S.moves || 0, 3)} of 3     ${dotMark(S.wide)} wider than tall     ${dotMark(S.tall)} taller than wide`;
  const shapesDone = () => (S.moves || 0) >= 3 && S.wide && S.tall;
  const RECT_DONE = 'One picture with letters stands for every one of these rectangles. Now let algebra measure the diagonals.';
  beat('any-rect', {
    learn: 'C is now a white dot you can drag. Make the rectangle wider than tall, then taller than wide: its corners keep the same letters.',
    teach: 'Drag the white dot at C.',
    ask: 'When the rectangle changes shape, do the letter coordinates A(0, 0), B(a, 0), C(a, b), D(0, b) still describe it?',
    answer: 'Yes: a and b just take new values (the readout shows them), so one picture with letters stands for every rectangle. AC and DB stay equal in every shape.',
  }, async (ctx) => {
    paint(ctx, [TA, TBr]);
    ctx.say();
    S.moves = 0; S.wide = false; S.tall = false;
    await ctx.play(AnimGroup([S.cW.hide(), S.eqs.clear()]));
    const dist = (p, q) => FIG.dist(p(), q());
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'a', tex: gold('a'), value: () => S.rc.x, color: K.gold },
      { id: 'b', tex: pink('b'), value: () => S.rc.y, color: K.pink },
      { id: 'ac', tex: teal('AC'), value: () => dist(rA, rC), color: K.teal },
      { id: 'db', tex: teal('DB'), value: () => dist(rD, rB), color: K.teal },
    ]));
    S.counter = T(shapeText(), counterAt(ctx), { size: ctx.narrow ? 12 : 16, color: K.muted });
    await ctx.play(cam(ctx, rectBox(), ins(ro.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const vt = (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}`;
    S.hc = CH10.handle(ctx.scene, rC(), { id: 'c', bounds: WD.rectBounds, snap: 0.5, valueText: vt });
    let told = false;
    const update = () => {
      S.counter.setContent(shapeText());
      Object.assign(ctx.store, { c: [S.rc.x, S.rc.y], moves: S.moves, wide: S.wide, tall: S.tall });
      if (shapesDone() && !told) {
        told = true;
        try { ctx.say(RECT_DONE, 'Letters stand for every rectangle.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.hc.on('change', (v) => { S.rc.x = v.p[0]; S.rc.y = v.p[1]; ctx.scene.requestRender(); });
    S.hc.on('release', () => {
      const last = S.hc.releases[S.hc.releases.length - 1];
      if (last && last.moved !== false) {
        S.moves += 1;
        if (S.rc.x > S.rc.y) S.wide = true;
        if (S.rc.y > S.rc.x) S.tall = true;
      }
      update();
    });
    await ctx.play(S.hc.show());
    if (ctx.rebuilding) {
      if (ctx.store.c) { S.hc.setDraft(ctx.store.c); S.rc.x = ctx.store.c[0]; S.rc.y = ctx.store.c[1]; }
      S.moves = ctx.store.moves || 0; S.wide = !!ctx.store.wide; S.tall = !!ctx.store.tall;
      S.counter.setContent(shapeText());
      if (shapesDone()) ctx.say(RECT_DONE, 'Letters stand for every rectangle.');
      S.hc.lock();
      return;
    }
    await ctx.explore({ done: shapesDone, progress: () => Math.min(S.moves, 3) + (S.wide ? 1 : 0) + (S.tall ? 1 : 0) });
    S.hc.lock();
    await moveOn(ctx);
  });

  // ---------------------------------------------------------------- the computation
  beat('ac-x', {
    learn: 'Step 3: compute. Put $\\mathrm{A}(0,\\ 0)$ as P₁ and $\\mathrm{C}(a,\\ b)$ as P₂ in the Distance Formula. The x part, $x_2 - x_1$, is C\'s minus A\'s: $a - 0$.',
    teach: 'Watch a and 0 fly into the formula.',
    ask: 'In the Distance Formula for AC, with A(0, 0) as P₁ and C(a, b) as P₂, what is x₂ − x₁?',
    answer: 'a − 0: C\'s x-coordinate minus A\'s.',
  }, async (ctx) => {
    paint(ctx, [TA, TBr]);
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.counter, ...S.hc.mobs], 0.4), E.tween(S.rc, { x: WD.C[0], y: WD.C[1] }, { runTime: 0.8 })]));
    S.eqs = eqsOf(ctx);
    const a1 = S.eqs.add(`\\text{Prove: } ${EQ}`, { id: 'prove', runTime: 0.5 }).anim;
    const a2 = S.eqs.note(DFN, { id: 'df', runTime: 0.5 }).anim;
    await ctx.play(cam(ctx, rectBox(), S.eqs.inset(), 0.6));
    await ctx.play(AnimGroup([a1, a2]));
    await ctx.play(S.eqs.add(DF, { id: 'ac', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('ac', ACX, { extra: [S.pt.C.label, S.pt.A.label], key: [['P_1P_2', null], [null, 'AC'], ['x_2', null], ['x_1', null], [null, 'a'], [null, '0']], runTime: 1.3 }));
  });

  beat('ac-y', {
    learn: 'The y part, $y_2 - y_1$, is C\'s minus A\'s: $b - 0$.',
    teach: 'Watch b and 0 fly into the formula.',
    ask: 'In the Distance Formula for AC, what is y₂ − y₁?',
    answer: 'b − 0: C\'s y-coordinate minus A\'s.',
  }, async (ctx) => {
    paint(ctx, [TBr, ['y_2', K.pink, 'tex'], ['y_1', K.pink, 'tex']]);
    ctx.say();
    await ctx.play(S.eqs.replace('ac', ACY, { extra: [S.pt.C.label, S.pt.A.label], key: [['0', '0'], ['y_2', null], ['y_1', null], [null, 'b'], [null, '0']], runTime: 1.3 }));
  });

  beat('ac-simplify', {
    learn: 'Subtracting 0 changes nothing, so the zeros go: $AC = \\sqrt{a^2 + b^2}$.',
    teach: 'Watch the zeros disappear.',
    ask: 'What does AC = √((a − 0)² + (b − 0)²) simplify to?',
    answer: 'AC = √(a² + b²), since subtracting 0 changes nothing.',
  }, async (ctx) => {
    paint(ctx, [TAC, TA, TBr]);
    ctx.say();
    await ctx.play(S.eqs.replace('ac', ACS, { runTime: 1.1 }));
    await ctx.play(flash(S.dac.line));
  });

  beat('db-x', {
    learn: 'Now DB, with $\\mathrm{D}(0,\\ b)$ as P₁ and $\\mathrm{B}(a,\\ 0)$ as P₂. The x part is B\'s minus D\'s: $a - 0$ again.',
    teach: 'Watch a and 0 fly into the formula.',
    ask: 'In the Distance Formula for DB, with D(0, b) as P₁ and B(a, 0) as P₂, what is x₂ − x₁?',
    answer: 'a − 0: B\'s x-coordinate minus D\'s.',
  }, async (ctx) => {
    paint(ctx, [TDB, TA, TBr]);
    ctx.say();
    await ctx.play(S.eqs.add(DF, { id: 'db', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('db', DBX, { extra: [S.pt.D.label, S.pt.B.label], key: [['P_1P_2', null], [null, 'DB'], ['x_2', null], ['x_1', null], [null, 'a'], [null, '0']], runTime: 1.3 }));
  });

  beat('db-y', {
    learn: 'For y, B\'s y-coordinate minus D\'s is $0 - b$. It\'s negative, because B is lower than D.',
    teach: 'Watch 0 and b fly into the formula.',
    ask: 'In the Distance Formula for DB, what is y₂ − y₁, and why is it negative?',
    answer: '0 − b, B\'s y-coordinate minus D\'s. It is negative because B is lower than D.',
  }, async (ctx) => {
    paint(ctx, [TBr]);
    ctx.say();
    await ctx.play(S.eqs.replace('db', DBY, { extra: [S.pt.B.label, S.pt.D.label], key: [['0', '0'], ['y_2', null], ['y_1', null], [null, '0'], [null, 'b']], runTime: 1.3 }));
  });

  beat('db-simplify', {
    learn: 'But $(0 - b)^2 = (-b)^2 = b^2$, because squaring makes a negative number positive. So $DB = \\sqrt{a^2 + b^2}$ too.',
    teach: 'Watch (0 − b)² become b².',
    ask: 'Why does (0 − b)² become b²?',
    answer: '0 − b is −b, and (−b)² = b², since the square of a negative number is positive. So DB = √(a² + b²).',
  }, async (ctx) => {
    paint(ctx, [TDB, TA, TBr]);
    ctx.say();
    await ctx.play(S.eqs.replace('db', DBS, { runTime: 1.1 }));
    await ctx.play(flash(S.ddb.line));
  });

  beat('equal', {
    learn: 'Both diagonals equal $\\sqrt{a^2 + b^2}$, so $AC = DB$, by substitution. No clever triangles this time: the algebra did the work.',
    teach: 'Watch the two lines become AC = DB.',
    ask: 'Why does AC = DB follow?',
    answer: 'AC = √(a² + b²) and DB = √(a² + b²), so substituting one for the other gives AC = DB (the substitution property). The Rectangle Diagonals Theorem is proved by coordinates.',
  }, async (ctx) => {
    paint(ctx, [TAC, TDB]);
    ctx.say();
    await ctx.play(S.eqs.merge(['ac', 'db'], EQ, { id: 'eq', runTime: 1.3 }));
    await ctx.play(AnimGroup([flash(S.dac.line), flash(S.ddb.line), Indicate(S.eqs.line('eq'), { scale: 1.15, runTime: 0.8 })]));
  });

  // ================================================================== the triangle: MN ∥ AB
  const tA = () => WD.tA, tB = () => WD.tB, tC = () => [S.tc.x, S.tc.y];
  const tM = () => FIG.mid(tA(), tC()), tN = () => FIG.mid(tB(), tC());
  const triFig = (ctx) => {
    S.tc = { x: WD.tC[0], y: WD.tC[1] };
    S.tp = CH17.plane(ctx.scene, { x: WD.triPlane.x, y: WD.triPlane.y, numbers: false, origin: false, z: 2 });
    const so = { color: K.text, width: 2.5, z: 8 };
    S.ts = [[tA, tB], [tB, tC], [tC, tA]].map(([p, q]) => CH5.seg(ctx.scene, p, q, so));
    S.mn = CH5.seg(ctx.scene, tM, tN, { color: K.text, width: 2.5, z: 8 });
    const to = { width: 2, color: K.text, len: 11, z: 9 };
    S.tk = [CH5.ticks(ctx.scene, tA, tM, 1, to), CH5.ticks(ctx.scene, tM, tC, 1, to), CH5.ticks(ctx.scene, tB, tN, 2, to), CH5.ticks(ctx.scene, tN, tC, 2, to)];
    const o = (deg, dot = false) => ({ dot, r: 4, nameDeg: deg, size: ptSize(ctx), z: 14 });
    // M sits near the y-axis: with its coordinates (and on phones always), its label goes inside the triangle, below MN
    S.mIn = false;
    const mAway = awayFrom(tA, tC, tB), mDeg = () => (S.mIn || ctx.narrow ? -35 : mAway());
    const cDeg = () => { const c = tC(), g = [(tA()[0] + tB()[0] + c[0]) / 3, (tA()[1] + tB()[1] + c[1]) / 3]; return degOf([c[0] - g[0], c[1] - g[1]]); };
    S.tpt = {
      A: S.tp.point('A', tA, o(225)), B: S.tp.point('B', tB, o(-45)), C: S.tp.point('C', tC, o(cDeg)),
      M: S.tp.point('M', tM, o(mDeg, true)), N: S.tp.point('N', tN, o(awayFrom(tB, tC, tA), true)),
    };
    nudge(ctx, S.tpt.A, -13, 3);
    // on a phone M's coordinates go in the band between MN and AB, starting just right of M (left-aligned)
    const mLab = S.tpt.M.mobs[S.tpt.M.mobs.length - 1];
    mLab.addUpdater((m, sc) => {
      if (!(ctx.narrow && S.mIn)) { m.align = 'center'; return; }
      m.align = 'left'; m.dx = 6 * ctx.uiScale; m.dy = (tM()[1] / 2) * sc.cam.s;
    });
    S.parQ = new Label(gray('\\parallel ?'), { at: () => FIG.lerp(FIG.mid(tM(), tN()), FIG.mid(tA(), tB()), 0.55), size: sizeOf(ctx, 20, 16), color: K.muted, z: 9 });
  };
  const triBox = () => WD.triBox;

  beat('mid-given', {
    learn: 'Now a triangle. M and N are the midpoints of AC and BC. Prove that MN ∥ AB: the first part of the Midsegment Theorem.',
    teach: 'Read what is given and what to prove.',
    ask: 'In △ABC, M and N are the midpoints of AC and BC. What are we going to prove?',
    answer: 'That the midsegment MN is parallel to the third side AB, the first part of the Midsegment Theorem.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    triFig(ctx);
    S.eqs = eqsOf(ctx);
    camNow(ctx, triBox(), S.eqs.inset());
    await ctx.play(LaggedStart(S.ts.map((s) => s.show({ runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.tpt.A.show(), S.tpt.B.show(), S.tpt.C.show()]));
    await ctx.play(AnimGroup([S.tpt.M.show(), S.tpt.N.show(), ...S.tk.map((k) => k.show())]));
    await ctx.play(AnimGroup([S.mn.show({ runTime: 0.6 }), FadeIn(S.parQ, { runTime: 0.5 })]));
    await ctx.play(S.eqs.add('\\text{Given: } \\triangle \\mathrm{ABC}\\text{, midpoints } \\mathrm{M},\\ \\mathrm{N}', { id: 'given', color: K.muted }).anim);
    await ctx.play(S.eqs.add('\\text{Prove: } \\mathrm{MN} \\parallel \\mathrm{AB}', { id: 'prove' }).anim);
  });

  beat('place2', {
    learn: 'Same placement: A is (0, 0), B is $(a,\\ 0)$. C can be anywhere above: call it $(b,\\ c)$, new letters, $b$ across and $c$ up.',
    teach: 'Read the labels at A, B and C.',
    ask: 'With the origin at A and the x-axis along AB, what coordinates do A, B and C get?',
    answer: 'A(0, 0) and B(a, 0) as before. C can be anywhere above the x-axis, so it needs two new letters: C(b, c), b across and c up. (This b is a new letter, not the rectangle\'s height.)',
  }, async (ctx) => {
    paint(ctx, [TA, TBt, TC]);
    ctx.say();
    await ctx.play(S.tp.show({ runTime: 1 }));
    S.tpt.A.setLabel(LAB.A); S.tpt.B.setLabel(LAB.Ba); S.tpt.C.setLabel(LAB.Cbc);
    await ctx.play(LaggedStart([S.tpt.A.label, S.tpt.B.label, S.tpt.C.label].map((l) => Indicate(l, { scale: 1.2, runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  const MQ = [{ id: 'half', text: '\\left(\\tfrac{b}{2},\\ \\tfrac{c}{2}\\right)', tex: true }, { id: 'bc', text: '\\left(b,\\ \\tfrac{c}{2}\\right)', tex: true }, { id: 'ac', text: '\\left(\\tfrac{a}{2},\\ \\tfrac{c}{2}\\right)', tex: true }];
  const MQ_SAY = {
    half: 'Right: the Midpoint Formula averages $\\mathrm{A}(0,\\ 0)$ and $\\mathrm{C}(b,\\ c)$. That gives $\\left(\\tfrac{0 + b}{2},\\ \\tfrac{0 + c}{2}\\right) = \\left(\\tfrac{b}{2},\\ \\tfrac{c}{2}\\right)$.',
    bc: 'Both coordinates are averaged, not only y. Averaging $\\mathrm{A}(0,\\ 0)$ and $\\mathrm{C}(b,\\ c)$ gives $\\left(\\tfrac{b}{2},\\ \\tfrac{c}{2}\\right)$.',
    ac: 'M is on AC, not on AB. Averaging $\\mathrm{A}(0,\\ 0)$ and $\\mathrm{C}(b,\\ c)$ gives $\\left(\\tfrac{b}{2},\\ \\tfrac{c}{2}\\right)$.',
  };
  beat('m-guess', {
    learn: 'Where is M, the midpoint of AC? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'In △ABC with A(0, 0), B(a, 0) and C(b, c), what are the coordinates of M, the midpoint of AC?',
    answer: '(b/2, c/2): the Midpoint Formula averages A(0, 0) and C(b, c), giving ((0 + b)/2, (0 + c)/2).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.mIn = true;
    S.tpt.M.setLabel(LAB.q);
    // on a phone, or a short screen (a phone held sideways with its browser bar), the gray question mark has no room beside M's
    // coordinates; the Prove line still asks it
    if (ctx.narrow || ctx.size.h < 520) await ctx.play(fadeOf([S.parQ], 0.3));
    const w = (S.mW = options(ctx, MQ));
    await ctx.play(cam(ctx, triBox(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    paint(ctx, [TBt, TC]);
    ctx.say(MQ_SAY[g] || MQ_SAY.half, 'M is (b/2, c/2).');
    await ctx.play(w.reveal('half'));
    if (ctx.narrow) {
      // on a phone the figure keeps only the name; the coordinates go in the column, at its full size
      S.mIn = false; S.tpt.M.setLabel(false);
      await ctx.play(S.eqs.add(MLINE, { id: 'mc', runTime: 0.6 }).anim);
    } else {
      S.tpt.M.setLabel(LAB.M);
      await ctx.play(Indicate(S.tpt.M.label, { scale: 1.2, runTime: 0.6 }));
    }
    await ctx.wait(1);
  });

  beat('n-mid', {
    learn: 'N is the midpoint of BC, so the Midpoint Formula averages $\\mathrm{B}(a,\\ 0)$ and $\\mathrm{C}(b,\\ c)$: x with x, y with y.',
    teach: 'Watch B\'s and C\'s coordinates fly in.',
    ask: 'What does the Midpoint Formula give for N, the midpoint of BC, with B(a, 0) and C(b, c)?',
    answer: '((a + b)/2, (0 + c)/2): B\'s and C\'s x-coordinates added and halved, and their y-coordinates added and halved.',
  }, async (ctx) => {
    paint(ctx, [TA, TBt, TC]);
    ctx.say();
    await ctx.play(S.mW.hide());
    const a1 = S.eqs.note(MFN, { id: 'mf', runTime: 0.5 }).anim;
    await ctx.play(cam(ctx, triBox(), S.eqs.inset(), 0.5));
    await ctx.play(a1);
    await ctx.play(S.eqs.add(NF0, { id: 'nc', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('nc', NF1, { extra: [S.tpt.B.label, S.tpt.C.label], key: [['x_1', null], ['x_2', null], ['y_1', null], ['y_2', null], [null, 'a'], [null, 'b'], [null, '0'], [null, 'c']], runTime: 1.4 }));
  });

  beat('n-same', {
    learn: 'Adding 0 changes nothing, so N is $\\left(\\tfrac{a + b}{2},\\ \\tfrac{c}{2}\\right)$. M and N have the same y-coordinate, $\\tfrac{c}{2}$.',
    teach: 'Watch 0 + c become just c.',
    ask: 'What are the coordinates of N, and what do M and N have in common?',
    answer: 'N = ((a + b)/2, c/2). M = (b/2, c/2), so M and N have the same y-coordinate, c/2.',
  }, async (ctx) => {
    paint(ctx, [TA, TBt, TC]);
    ctx.say();
    await ctx.play(S.eqs.replace('nc', NLINE, { key: [['0 +', null]], runTime: 1.1 }));
    const mLab = ctx.narrow ? S.eqs.line('mc') : S.tpt.M.label;
    if (!ctx.narrow) { S.tpt.N.setLabel(LAB.N); await ctx.play(Indicate(S.tpt.N.label, { scale: 1.2, runTime: 0.6 })); }
    const nLab = ctx.narrow ? S.eqs.line('nc') : S.tpt.N.label;
    await ctx.play(AnimGroup([Indicate(mLab, { scale: 1.15, runTime: 0.7 }), Indicate(nLab, { scale: 1.15, runTime: 0.7 })]));
  });

  // the idea before the computation: what shows "parallel" in algebra? The question alone first (it waits for Continue), then
  // the tool, named
  beat('slopes-idea', {
    learn: 'How can algebra show that MN ∥ AB? Think of the number, from earlier in this chapter, that measures a line\'s direction.',
    teach: 'Think: what gives a line\'s direction?',
    ask: 'Which number from coordinate geometry measures a line\'s direction, and could show that MN ∥ AB?',
    answer: 'Slope. The next step names the theorem that links equal slopes to parallel lines.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([flash(S.mn.line), flash(S.ts[0].line)]));
  });

  beat('slopes-tool', {
    learn: 'Slopes do it. By the Parallel Slopes Theorem, lines that aren\'t vertical are parallel exactly when their slopes are equal.',
    teach: 'Read the slope formula in gray.',
    ask: 'Which tool shows that two lines are parallel, and why does it work?',
    answer: 'Slope. By the Parallel Slopes Theorem, two lines that aren\'t vertical are parallel exactly when their slopes are equal, so we compare the slopes of MN and AB.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    // the Midpoint Formula has done its work; on a laptop N's coordinates now sit on the figure, so its line goes too
    await ctx.play(AnimGroup([S.eqs.remove('mf'), ...(ctx.narrow ? [] : [S.eqs.remove('nc')])]));
    await ctx.play(S.eqs.note(SLN, { id: 'sl' }).anim);
  });

  // where M's and N's coordinates are written: on the figure on a laptop, in the column on a phone
  const mnSources = (ctx) => (ctx.narrow ? ['nc', 'mc'] : [S.tpt.N.label, S.tpt.M.label]);
  beat('slope-mn', {
    learn: 'Write MN\'s slope as $m_{MN}$. Its rise is N\'s y-coordinate minus M\'s: $\\tfrac{c}{2} - \\tfrac{c}{2}$.',
    teach: 'Watch the two y-coordinates fly in.',
    ask: 'What is the rise from M to N?',
    answer: 'N\'s y-coordinate minus M\'s: c/2 − c/2.',
  }, async (ctx) => {
    paint(ctx, [TMN, TC]);
    ctx.say();
    await ctx.play(S.eqs.add(SL, { id: 'mn', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('mn', SL1, { extra: mnSources(ctx), key: [['m', 'm'], [null, 'MN'], ['y_2 - y_1', null], [null, '\\tfrac{c}{2} - \\tfrac{c}{2}']], runTime: 1.3 }));
  });

  beat('slope-run', {
    learn: 'Its run is N\'s x-coordinate minus M\'s: $\\tfrac{a + b}{2} - \\tfrac{b}{2}$.',
    teach: 'Watch the two x-coordinates fly in.',
    ask: 'What is the run from M to N?',
    answer: 'N\'s x-coordinate minus M\'s: (a + b)/2 − b/2.',
  }, async (ctx) => {
    paint(ctx, [TA, TBt]);
    ctx.say();
    await ctx.play(S.eqs.replace('mn', SL2, { extra: mnSources(ctx), key: [['x_2 - x_1', null], [null, '\\tfrac{a + b}{2} - \\tfrac{b}{2}']], runTime: 1.3 }));
  });

  beat('slope-top', {
    learn: 'The rise is 0: M and N are at the same height, so $\\tfrac{c}{2} - \\tfrac{c}{2} = 0$.',
    teach: 'Watch the top of the fraction become 0.',
    ask: 'Why is the rise from M to N equal to 0?',
    answer: 'M and N have the same y-coordinate, c/2, so c/2 − c/2 = 0.',
  }, async (ctx) => {
    paint(ctx, [TC]);
    ctx.say();
    await ctx.play(S.eqs.replace('mn', SLT, { key: [['\\tfrac{c}{2} - \\tfrac{c}{2}', null]], runTime: 1.2 }));
  });

  beat('slope-bottom', {
    learn: 'On the bottom, $\\tfrac{a + b}{2} = \\tfrac{a}{2} + \\tfrac{b}{2}$, so taking away $\\tfrac{b}{2}$ leaves $\\tfrac{a}{2}$: not 0, as B isn\'t at A. So $m_{MN} = 0$.',
    teach: 'Watch the bottom become a/2.',
    ask: 'What is the run from M to N, and why is the slope of MN equal to 0?',
    answer: 'The run (a + b)/2 − b/2 is a/2, since (a + b)/2 = a/2 + b/2. It is not 0, because B is not at A, and 0 divided by a nonzero number is 0.',
  }, async (ctx) => {
    paint(ctx, [TA, TBt, TMN]);
    ctx.say();
    await ctx.play(S.eqs.replace('mn', SL3, { runTime: 1.3 }));
  });

  beat('parallel', {
    learn: 'AB lies on the x-axis, so its slope, $m_{AB}$, is 0 too. The slopes are equal, so by the Parallel Slopes Theorem, MN ∥ AB.',
    teach: 'Find the arrow marks on MN and AB.',
    ask: 'Why is MN ∥ AB?',
    answer: 'AB lies on the x-axis, so its slope is 0, the same as MN\'s. Equal slopes give parallel lines (the Parallel Slopes Theorem), so MN ∥ AB.',
  }, async (ctx) => {
    paint(ctx, [TAB]);
    ctx.say();
    await ctx.play(AnimGroup([flash(S.ts[0].line), S.eqs.add(SL, { id: 'ab', runTime: 0.6 }).anim]));
    await ctx.play(S.eqs.replace('ab', SLAB, { extra: [S.tpt.B.label, S.tpt.A.label], key: [['m', 'm'], ['y_2', null], ['y_1', null], ['x_2', null], ['x_1', null]], runTime: 1.3 }));
    S.par = [CH7.par(ctx.scene, tM, tN, 1, { color: K.text, len: 11, z: 14 }), CH7.par(ctx.scene, tA, tB, 1, { color: K.text, len: 11, z: 14 })];
    await ctx.play(AnimGroup([fadeOf([S.parQ], 0.4), ...S.par.map((p) => p.show())]));
  });

  // ---------------------------------------------------------------- any triangle: drag C
  const triText = () => `moves: ${Math.min(S.moves || 0, 3)} of 3     ${dotMark(S.left)} C left of A     ${dotMark(S.right)} C right of B`;
  const trisDone = () => (S.moves || 0) >= 3 && S.left && S.right;
  const TRI_DONE = 'The slope of MN is always 0: M and N always sit at the same height, $\\tfrac{c}{2}$. One computation covered all these triangles.';
  const slopeOf = (p, q) => { const P = p(), Q = q(); return Math.abs(Q[0] - P[0]) < 1e-9 ? '\\text{undefined}' : CH10.num((Q[1] - P[1]) / (Q[0] - P[0]) + 0, { tex: true }); };
  beat('drag-c', {
    learn: 'C is now a white dot. Drag it anywhere above the x-axis, even past A or B: M and N follow. Watch the slope of MN.',
    teach: 'Drag the white dot at C around the plane.',
    ask: 'When C moves anywhere above the x-axis, what happens to the slope of MN?',
    answer: 'It stays 0, like AB\'s: M and N always share the y-coordinate c/2. The letters covered every triangle at once.',
  }, async (ctx) => {
    paint(ctx, [TC]);
    ctx.say();
    S.moves = 0; S.left = false; S.right = false;
    await ctx.play(S.eqs.clear());
    // during the drag the midpoints keep only their names; their letter coordinates would run off the plane
    S.mIn = false; S.tpt.M.setLabel(false); S.tpt.N.setLabel(false);
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'c', tex: `${half(pink('c'))}`, value: () => S.tc.y / 2, color: K.pink },
      { id: 'mn', tex: teal('m_{MN}'), value: () => slopeOf(tM, tN), color: K.teal },
      { id: 'ab', tex: teal('m_{AB}'), value: () => slopeOf(tA, tB), color: K.teal },
    ]));
    S.counter = T(triText(), counterAt(ctx), { size: ctx.narrow ? 12 : 16, color: K.muted });
    await ctx.play(cam(ctx, triBox(), ins(ro.inset(), counterIns(ctx)), 0.6));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const vt = (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}`;
    S.ht = CH10.handle(ctx.scene, tC(), { id: 'c', bounds: WD.triBounds, snap: 0.5, valueText: vt });
    let told = false;
    const update = () => {
      S.counter.setContent(triText());
      Object.assign(ctx.store, { c: [S.tc.x, S.tc.y], moves: S.moves, left: S.left, right: S.right });
      if (trisDone() && !told) {
        told = true;
        try { ctx.say(TRI_DONE, 'The slope of MN is always 0.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.ht.on('change', (v) => { S.tc.x = v.p[0]; S.tc.y = v.p[1]; ctx.scene.requestRender(); });
    S.ht.on('release', () => {
      const last = S.ht.releases[S.ht.releases.length - 1];
      if (last && last.moved !== false) {
        S.moves += 1;
        if (S.tc.x < WD.tA[0]) S.left = true;
        if (S.tc.x > WD.tB[0]) S.right = true;
      }
      update();
    });
    await ctx.play(S.ht.show());
    if (ctx.rebuilding) {
      if (ctx.store.c) { S.ht.setDraft(ctx.store.c); S.tc.x = ctx.store.c[0]; S.tc.y = ctx.store.c[1]; }
      S.moves = ctx.store.moves || 0; S.left = !!ctx.store.left; S.right = !!ctx.store.right;
      S.counter.setContent(triText());
      if (trisDone()) ctx.say(TRI_DONE, 'The slope of MN is always 0.');
      S.ht.lock();
      return;
    }
    await ctx.explore({ done: trisDone, progress: () => Math.min(S.moves, 3) + (S.left ? 1 : 0) + (S.right ? 1 : 0) });
    S.ht.lock();
    await moveOn(ctx);
  });

  // ================================================================== your turn: the parallelogram
  const pA = () => WD.pA, pB = () => WD.pB, pD = () => [S.pd.x, S.pd.y], pC = () => [S.pd.x + WD.pB[0], S.pd.y];
  const pM = () => FIG.mid(pA(), pC());
  const pgFig = (ctx) => {
    S.pd = { x: WD.pD[0], y: WD.pD[1] };
    S.pp = CH17.plane(ctx.scene, { x: WD.pgPlane.x, y: WD.pgPlane.y, numbers: false, origin: false, z: 2 });
    const so = { color: K.text, width: 2.5, z: 8 };
    S.ps = [[pA, pB], [pB, pC], [pC, pD], [pD, pA]].map(([p, q]) => CH5.seg(ctx.scene, p, q, so));
    const dO = { color: K.text, width: 2, z: 7 };
    S.pac = CH5.seg(ctx.scene, pA, pC, dO); S.pdb = CH5.seg(ctx.scene, pD, pB, dO);
    const o = (deg) => ({ dot: false, nameDeg: deg, size: ptSize(ctx), z: 14 });
    S.ppt = { A: S.pp.point('A', pA, o(225)), B: S.pp.point('B', pB, o(-45)), C: S.pp.point('C', pC, o(45)), D: S.pp.point('D', pD, o(ctx.narrow ? 45 : 135)) };
    nudge(ctx, S.ppt.A, -13, 3);
    S.pmid = solid(pM(), K.teal, { r: 6, z: 13 });
    S.pmid.addUpdater((m) => { m.p = pM(); });
  };
  const pgBox = () => WD.pgBox;

  beat('pgram', {
    learn: 'Parallelogram ABCD has $\\mathrm{A}(0,\\ 0)$, $\\mathrm{B}(a,\\ 0)$, $\\mathrm{D}(b,\\ c)$. Opposite sides are equal and parallel, so C is $a$ right of D: $(a + b,\\ c)$.',
    teach: 'Read the labels at the four corners.',
    ask: 'Parallelogram ABCD has A(0, 0), B(a, 0) and D(b, c). Why is C at (a + b, c)?',
    answer: 'Opposite sides of a parallelogram are parallel and equal, so DC is level, like AB, and a long: C is a to the right of D, at (a + b, c).',
  }, async (ctx) => {
    paint(ctx, [TA, TBt, TC]);
    await wipe(ctx);
    ctx.say();
    pgFig(ctx);
    camNow(ctx, pgBox());
    await ctx.play(S.pp.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart(S.ps.map((s) => s.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    S.ppt.A.setLabel(LAB.A); S.ppt.B.setLabel(LAB.Ba); S.ppt.D.setLabel(LAB.Dbc);
    await ctx.play(AnimGroup([S.ppt.A.show(), S.ppt.B.show(), S.ppt.D.show()]));
    S.ppt.C.setLabel(LAB.Cabc);
    await ctx.play(S.ppt.C.show());
  });

  const YT = [{ id: 'bisect', text: 'Its diagonals bisect each other' }, { id: 'equal', text: 'Its diagonals are equal' }, { id: 'perp', text: 'Its diagonals are perpendicular' }];
  const YT_SAY = {
    bisect: 'Right: the shared midpoint cuts each diagonal into two equal halves. That\'s the Parallelogram Diagonals Property, proved by algebra.',
    equal: 'Tempting, but no. The next step shows why.',
    perp: 'Nothing here measures an angle. A shared midpoint cuts each diagonal in half: the diagonals bisect each other.',
  };
  beat('your-turn', {
    learn: 'Your turn. By the Midpoint Formula, diagonals AC and DB have the same midpoint. Which theorem does that prove? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'In parallelogram ABCD with A(0, 0), B(a, 0), D(b, c) and C(a + b, c), both diagonals have the midpoint ((a + b)/2, c/2). Which theorem does that prove?',
    answer: 'The Parallelogram Diagonals Property: the diagonals bisect each other. One point is the midpoint of both, so it cuts each diagonal into two equal halves.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.eqs = eqsOf(ctx);
    const ea = [
      S.eqs.add(`\\text{midpoint of } \\mathrm{AC} = ${MIDP}`, { id: 'mac', runTime: 0.5 }).anim,
      S.eqs.note(`\\text{average } (0,\\ 0) \\text{ and } (a + b,\\ c)`, { id: 'nac', near: 'mac', runTime: 0.5 }).anim,
      S.eqs.add(`\\text{midpoint of } \\mathrm{DB} = ${MIDP}`, { id: 'mdb', runTime: 0.5 }).anim,
      S.eqs.note(`\\text{average } (b,\\ c) \\text{ and } (a,\\ 0)`, { id: 'ndb', near: 'mdb', runTime: 0.5 }).anim,
    ];
    const w = (S.ytW = options(ctx, YT, { markWrong: true }));
    await ctx.play(cam(ctx, pgBox(), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(LaggedStart([S.pac.show({ runTime: 0.6 }), S.pdb.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(ea, { lagRatio: 0.4 }));
    await ctx.play(FadeIn(S.pmid, { runTime: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'bisect' });
    ctx.say(YT_SAY[g] || YT_SAY.bisect, 'The diagonals bisect each other.');
    await ctx.play(w.reveal('bisect'));
    await ctx.wait(1);
  });

  beat('your-turn-why', {
    learn: 'A shared midpoint isn\'t equal lengths. Only with D straight above A, a rectangle, are AC and DB equal; slide on and they differ.',
    teach: 'Watch the diagonals\' lengths as D slides.',
    ask: 'Why doesn\'t a shared midpoint prove that the diagonals are equal?',
    answer: 'A shared midpoint says each diagonal is cut into two equal halves; it says nothing about one diagonal compared with the other. With D straight above A the figure is a rectangle and AC = DB; as D slides on, AC and DB differ, yet the midpoint stays shared.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.ytW.hide(), S.eqs.clear()]));
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'ac', tex: '\\mathrm{AC}', value: () => FIG.dist(pA(), pC()) },
      { id: 'db', tex: '\\mathrm{DB}', value: () => FIG.dist(pD(), pB()) },
      { id: 'mid', tex: '\\text{midpoint}', value: () => CH17.pairTex(pM()), color: K.teal },
    ]));
    await ctx.play(cam(ctx, pgBox(), ro.inset(), 0.6));
    await ctx.play(ro.show());
    const [x0, x1, x2] = WD.pgSlide;
    S.ppt.D.setLabel(false); S.ppt.C.setLabel(false);
    await ctx.play(E.tween(S.pd, { x: x0 }, { runTime: 1.2 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(E.tween(S.pd, { x: x1 }, { runTime: 1.2 }));
    await ctx.wait(ctx.rebuilding ? 0 : 0.4);
    await ctx.play(E.tween(S.pd, { x: x2 }, { runTime: 1.2 }));
    await ctx.play(Indicate(S.pmid, { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== back to the hook
  const RES_SAY = {
    all: 'Your pick was right: $a$ and $b$ stood for every width and height at once, so one computation covered every rectangle.',
    one: 'A check with numbers covers one rectangle. But $a$ and $b$ stood for every width and height, so one computation covered them all.',
    grid: 'Nothing needed whole numbers: $a$ and $b$ stood for any positive lengths, so one computation covered every rectangle.',
  };
  beat('resolve', {
    learn: 'Because $a$ and $b$ stood for any lengths, one computation proved the theorem for every rectangle, with no clever triangles: Descartes\'s idea.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'Did one computation prove the Rectangle Diagonals Theorem for every rectangle?',
    answer: 'Yes. The letters a and b stood for any width and height, so AC = √(a² + b²) = DB holds for every rectangle at once, with no clever choice of triangles.',
  }, async (ctx) => {
    paint(ctx, [TA, TBr]);
    await wipe(ctx);
    ctx.say();
    const sh = FIG.shift(ctx), u = ctx.uiScale;
    S.page = FIG.page(ctx);
    // the rectangle of the proof, beside the page, with its letter coordinates and teal diagonals
    const P = { A: FIG.add(WD.old.A, sh), B: FIG.add(WD.old.B, sh), C: FIG.add(WD.old.C, sh), D: FIG.add(WD.old.D, sh) };
    const so = { color: K.text, width: 2.5, z: 8 };
    S.fs = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([p, q]) => CH5.seg(ctx.scene, P[p], P[q], so));
    S.fd = [CH5.seg(ctx.scene, P.A, P.C, { color: K.teal, width: 2.5, z: 7 }), CH5.seg(ctx.scene, P.D, P.B, { color: K.teal, width: 2.5, z: 7 })];
    const sz = sizeOf(ctx, 17, 13);
    const lab = (k, tex, dir) => new Label(`\\mathrm{${k}}${tex}`, { at: P[k], dx: dir[0] * 8 * u, dy: -dir[1] * 12 * u, align: dir[0] < 0 ? 'right' : 'left', size: sz, color: K.text, z: 14 });
    S.fl = [lab('A', LAB.A, [-1, -1]), lab('B', LAB.Ba, [1, -1]), lab('C', LAB.Cab, [1, 1]), lab('D', LAB.Db, [-1, 1])];
    S.fe = new Label(`${EQ} = ${ROOT}`, { at: FIG.add([0, -1.5], sh), dy: 40 * u, size: sizeOf(ctx, 19, 15), color: K.text, z: 14 });
    const w = (S.proofW = options(ctx, PROOF));
    w.setDraft(S.proofG); w.lock();
    // on phones the equation hangs below the stacked rectangle: leave room for it above the answer boxes
    const pb = FIG.pairBox(ctx), box = ctx.narrow ? [pb[0], pb[1] - 1.5, pb[2], pb[3]] : pb;
    camNow(ctx, box, { bottom: w.inset().bottom });
    await ctx.play(S.page.show());
    await ctx.play(AnimGroup([...S.fs.map((s) => s.show({ runTime: 0.5 })), ...S.fd.map((s) => s.show({ runTime: 0.6 }))]));
    await ctx.play(AnimGroup([...S.fl.map((l) => Write(l, { runTime: 0.5 })), Write(S.fe, { runTime: 0.6 })]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1);
    ctx.say(RES_SAY[S.proofG] || RES_SAY.all, 'One computation, every rectangle.');
    await ctx.play(w.reveal('all'));
  });

  // ================================================================== takeaway and closing teaser
  const KEEP = [
    'Place the axes well: the origin at a corner and the x-axis along a side, so many coordinates are 0.',
    'Name the corners with letters, so one computation covers every figure of the kind.',
    'The Distance Formula, slopes and the Midpoint Formula turn lengths, parallels and midpoints into algebra.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep: where to place the axes, why to use letters, and which formulas do the work.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Put the origin at a corner and the x-axis along a side, so many coordinates are 0; name the corners with letters, so one computation covers every figure of the kind; the Distance Formula, slopes and the Midpoint Formula turn lengths, parallels and midpoints into algebra.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 720 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Coordinates reach circles too. Put O at a circle\'s center and B(a, b) on it: slopes and the Distance Formula show an angle in a semicircle is right.',
    teach: 'The end of the chapter.',
    ask: 'How could coordinates show that the angle at B, which stands on a diameter, is right?',
    answer: 'Put the origin at the center of a circle of radius r: A(−r, 0), C(r, 0) and B(a, b) with a² + b² = r². The slopes of BA and BC multiply to b²/(a² − r²) = −1, so BA ⊥ BC (the Perpendicular Slopes Theorem).',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const c = (S.circ = FIG.circle(ctx));
    camNow(ctx, WD.circleBox);
    const u = ctx.uiScale, sz = ptSize(ctx);
    const o = solid([0, 0], K.text, { r: 4 });
    const oL = new Label('\\mathrm{O}', { at: [0, 0], dy: 18 * u, size: sz, color: K.text, z: 14 });
    const dA = solid(WD.cA, K.text, { r: 4 }), dB = solid(WD.cB, K.text, { r: 4 }), dC = solid(WD.cC, K.text, { r: 4 });
    const aL = new Label('\\mathrm{A}', { at: WD.cA, dx: -16 * u, size: sz, color: K.text, z: 14 });
    const cL = new Label('\\mathrm{C}', { at: WD.cC, dx: 16 * u, size: sz, color: K.text, z: 14 });
    const bL = new Label('\\mathrm{B}(a,\\ b)', { at: WD.cB, dx: 14 * u, dy: -14 * u, align: 'left', size: sz, color: K.text, z: 14 });
    await ctx.play(Create(c.circ, { runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(o, { runTime: 0.3 }), FadeIn(oL, { runTime: 0.3 }), FadeIn(dA, { runTime: 0.3 }), FadeIn(dC, { runTime: 0.3 }), FadeIn(aL, { runTime: 0.3 }), FadeIn(cL, { runTime: 0.3 })]));
    await ctx.play(AnimGroup([FadeIn(dB, { runTime: 0.3 }), Write(bL, { runTime: 0.5 })]));
    await ctx.play(Create(c.tri, { runTime: 1 }));
    S.rt = AN.arc(ctx.scene, WD.cB, WD.cA, WD.cC, { color: K.text, width: 2, right: true, rpx: 16, label: '' });
    await ctx.play(S.rt.show());
  });

  root.LESSON = { title: 'Coordinate Proofs', beats, tint: [] };
})(window);
