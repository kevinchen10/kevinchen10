// "Geometry on a Sphere": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its
// own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (globe) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: gold ℓ (and, while ℓ is away, the one line through A and B); teal m and the other lines through a point;
// violet (periwinkle) the circles that are not lines (the small circles, k); lavender ∠P and its measure. Points, O, triangle
// sides and right-angle marks white; back curves, planes, axes and helpers gray. The learner's guess yellow, the truth blue;
// green and red only mean right and wrong.
(function (root) {
  const { Line, Dot, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate } = E;
  const FIG = root.FIG, K = FIG.K, ll = CH16.ll, RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  const hideAll = (objs, runTime = 0.5) => AnimGroup(objs.filter(Boolean).map((o) => (o.hide ? o.hide({ runTime }) : fadeOf(o.mobs || o, runTime))));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    if (S.sp) { S.sp.destroy(); S.sp = null; }
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const mA = (v) => `\\measuredangle ${v}`;
  // every object on the sphere gets a fresh id (ids may not repeat on one sphere; S resets with the first beat)
  const uid = (base) => `${base}-${(S.n = (S.n || 0) + 1)}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // a gray counter just above the caption band, and a line of words at the top of the stage
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const topAt = (ctx) => [centerX(ctx), ctx.insets.top + 16 * ctx.uiScale];
  const topIns = (ctx) => ({ top: Math.round(34 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const readout = (ctx, rows, o = {}) => CH10.readout(ctx.scene, rows, Object.assign({ place: 'top', size: ctx.narrow ? 16 : 19 }, o));
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 23, gap: ctx.narrow ? 6 : 10, width: 330, place: ctx.narrow ? 'top' : 'right' }, o));

  // ---------------------------------------------------------------- the sphere
  const newSphere = (ctx, view = FIG.VIEW) => { if (S.sp) S.sp.destroy(); S.sp = CH16.sphere(ctx.scene, { R: FIG.R, yaw: view.yaw, pitch: view.pitch }); return S.sp; };
  // the center O: a white dot and its name below-left (O is inside the sphere, so it is drawn by hand)
  const makeO = (ctx) => {
    const at = S.sp.at([0, 0, 0]);
    const dot = FIG.dot(at, { r: 4, z: 16 });
    const name = FIG.name(ctx, at, 'O', 235, { gap: 5 });
    return { mobs: [dot, name], show: () => AnimGroup([FadeIn(dot, { runTime: 0.4 }), Write(name, { runTime: 0.4 })]), hide: () => fadeOf([dot, name], 0.4), dot, name };
  };
  // a point drawn by hand at a 3D point (white on either half, for the rim points of the polar pair)
  const rimPoint = (ctx, p3, nm, head) => {
    const at = S.sp.at(p3);
    const dot = FIG.dot(at, { r: 4, z: 16 });
    const name = FIG.name(ctx, at, nm, head, { gap: 8 });
    return { mobs: [dot, name], show: () => AnimGroup([FadeIn(dot, { runTime: 0.4 }), Write(name, { runTime: 0.4 })]), hide: () => fadeOf([dot, name], 0.4) };
  };
  // on a phone a table or a list takes the figure's place: the sphere and what is drawn on it fade, and come back after
  const sphereAway = (objs) => hideAll([S.sp.outline, ...objs]);
  const sphereBack = (objs) => AnimGroup([S.sp.outline.show({ runTime: 0.6 }), ...objs.filter(Boolean).map((o) => o.show({ runTime: 0.6 }))]);
  const box = (ctx) => FIG.BOX;

  // ================================================================== the explorer (hook)
  const NOTE = { wide: 'Standing in for a cartoon of an explorer setting off around the globe', narrow: 'Standing in for a cartoon of an explorer' };
  const makeNote = (ctx) => T(ctx.narrow ? NOTE.narrow : NOTE.wide, topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
  beat('globe', {
    learn: 'A cartoon explorer announces a trip all the way around the globe. He means to prove, once and for all, that parallel lines never meet.',
    teach: 'An explorer’s trip around the globe.',
    ask: 'What does the explorer in the cartoon set out to do, and why?',
    answer: 'To travel all the way around the globe, to prove once and for all that parallel lines never meet.',
  }, async (ctx) => {
    reset();
    if (S.sp) S.sp.destroy();
    ctx.say();
    const sp = newSphere(ctx);
    camNow(ctx, FIG.BOX, topIns(ctx));
    S.walk = { lon: 0 };
    S.route = sp.great(uid('route'), FIG.NORTH, { color: K.text, width: 2.5 });
    S.route.near.style.dash = '2 7';
    S.walker = sp.point(uid('walker'), () => ll(0, S.walk.lon));
    S.note = makeNote(ctx);
    await ctx.play(sp.outline.show({ runTime: 1 }));
    await ctx.play(S.route.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.walker.show({ runTime: 0.4 }), FadeIn(S.note, { runTime: 0.6 })]));
  });

  beat('straight-path', {
    learn: 'Walk straight ahead on a sphere, never turning left or right, and the path runs all the way around and closes up. Call this path $\\ell$.',
    teach: 'A straight path on a sphere closes up.',
    ask: 'Where does a path go that runs straight ahead on a sphere, never turning?',
    answer: 'All the way around the sphere and back to where it started: it closes up. The lesson calls this path ℓ.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.l = sp.great(uid('l'), FIG.NORTH, { color: K.gold, width: 2.5, zero: FIG.WALK0, from: 0, to: 360 });
    S.lName = sp.label(uid('lname'), ll(0, -80), '\\ell', { color: K.gold, size: 24, dir: 195 });
    await ctx.play(AnimGroup([S.l.sweep({ runTime: 4 }), E.tween(S.walk, { lon: 360 }, { runTime: 4 })]));
    await ctx.play(AnimGroup([S.route.hide({ runTime: 0.4 }), S.lName.show({ runTime: 0.5 })]));
  });

  // ================================================================== the Parallel Postulate, and the question
  const PP = { name: 'Parallel Postulate', text: 'Through a point not on a line, there is exactly one line parallel to the line.' };
  const sketchBox = (ctx) => (ctx.narrow ? FIG.SKETCH_BOX_NARROW : [FIG.BOX[0], FIG.BOX[1], FIG.SKETCH_BOX[2], FIG.BOX[3]]);
  beat('flat-recall', {
    learn: 'On a flat plane, recall the Parallel Postulate: through a point off a line there is exactly one parallel. The explorer trusts it.',
    teach: 'Recall: the Parallel Postulate.',
    ask: 'What does the Parallel Postulate say?',
    answer: 'Through a point not on a line, there is exactly one line parallel to the line. The explorer counts on it.',
  }, async (ctx) => {
    ctx.say();
    S.sketch = FIG.sketch(ctx);
    const c = (S.ppCard = cardOf(ctx, PP.name, PP.text));
    await ctx.play(AnimGroup([fadeOf([S.note, S.walker.mobs], 0.4), ctx.narrow ? sphereAway([S.l, S.lName]) : E.Wait(0.01)]));
    await ctx.play(cam(ctx, sketchBox(ctx), c.inset(), 1));
    await ctx.play(S.sketch.show());
    await ctx.play(c.show());
  });

  const HOOK_OPTS = [{ id: 'none', text: 'None' }, { id: 'one', text: 'Exactly one' }, { id: 'many', text: 'More than one' }];
  beat('hook-q', {
    learn: 'Now on the sphere: P is off $\\ell$. How many straight paths through P never cross $\\ell$? Pick one below. We will come back to it.',
    teach: 'Tap one of the three boxes below.',
    ask: 'P is a point off the straight path ℓ on the sphere. How many straight paths through P never cross ℓ?',
    answer: 'Held until later: none. Straight paths on a sphere are great circles, and every two great circles cross.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, HOOK_OPTS));
    await ctx.play(AnimGroup([S.ppCard.shrink(), fadeOf(S.sketch.mobs, 0.5)]));
    if (ctx.narrow) await ctx.play(sphereBack([S.l, S.lName]));
    await ctx.play(cam(ctx, FIG.BOX, ins({ bottom: w.inset().bottom }, ctx.narrow ? S.ppCard.inset() : null), 1));
    S.P = sp.point(uid('P'), FIG.P, { name: 'P' });
    await ctx.play(S.P.show());
    await ctx.play(w.show());
    S.hookGuess = await ctx.ask(w, { default: 'none' });
    ctx.say('Your guess is saved. First we need to know exactly what a straight path on a sphere is.', 'Guess saved; we return to it soon.');
    await ctx.play(S.P.flash());
    await ctx.play(S.l.flash());
  });

  // ================================================================== great circles
  beat('cut', {
    learn: 'Here is what makes $\\ell$ special: it lies in a plane through the sphere’s center O. That plane cuts the sphere exactly along $\\ell$.',
    teach: '$\\ell$ lies in a plane through the center O.',
    ask: 'What is special about the path ℓ?',
    answer: 'It lies in a plane through the sphere’s center O: that plane cuts the sphere exactly along ℓ.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), S.ppCard.hide(), S.P.hide({ runTime: 0.4 })]));
    S.O = makeO(ctx);
    // the plane carries its own cut circle (violet), kept invisible until the plane leaves O in `small`
    S.plane = sp.plane(uid('cut'), FIG.NORTH, 0.6, { size: 3.6, cut: true, cutColor: K.peri });
    S.plane.near.style.opacity = 0; S.plane.far.style.opacity = 0;
    S.plane.near.z = 5.5;
    await ctx.play(cam(ctx, FIG.BOX_PLANE, null, 0.8));
    await ctx.play(S.O.show());
    await ctx.play(S.plane.show({ runTime: 0.6 }));
    await ctx.play(S.plane.to(0, { runTime: 1.4 }));
    await ctx.play(S.l.flash());
  });

  const GC = { name: 'Great circle (definition)', text: 'A great circle is the circle where a sphere meets a plane through its center.' };
  beat('great-def', {
    learn: 'A circle cut out by a plane through the center is a *great circle*. Its radius is the sphere’s radius r, as large as a circle on it can be.',
    teach: 'Great circle: cut by a plane through O.',
    ask: 'What is a great circle?',
    answer: 'The circle where a sphere meets a plane through its center. Its radius is the sphere’s radius, the largest a circle on the sphere can have.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, end = ll(0, 62);
    S.radius = sp.seg3(uid('r'), [0, 0, 0], end, { color: K.muted });
    const mid = () => { const a = sp.at([0, 0, 0])(), b = sp.at(end)(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    S.rLab = FIG.name(ctx, mid, 'r = 3', 275, { color: K.text, size: ctx.narrow ? 15 : 17, gap: 6 });
    const c = (S.gcCard = cardOf(ctx, GC.name, GC.text));
    await ctx.play(AnimGroup([S.radius.show({ runTime: 0.6 }), Write(S.rLab, { runTime: 0.5 })]));
    await ctx.play(cam(ctx, FIG.BOX_PLANE, c.inset(), 0.8));
    await ctx.play(c.show());
  });

  beat('small', {
    learn: 'Slide the plane off O and it cuts a smaller circle, a *small circle*: radius 2.4, not 3. Great circles are the largest.',
    teach: 'Off-center planes cut smaller circles.',
    ask: 'What happens to the circle a plane cuts from the sphere as the plane moves away from the center?',
    answer: 'It shrinks: 0.6 of the radius from O, the cut circle’s radius is 2.4 instead of 3. Only planes through O cut great circles.',
  }, async (ctx) => {
    ctx.say();
    const ro = (S.ro = readout(ctx, [{ id: 'r', tex: '\\text{radius of the cut circle}', value: () => S.plane.cutRadius(), dp: 2, color: K.peri }]));
    await ctx.play(AnimGroup([S.gcCard.hide(), fadeOf([S.radius.mobs, S.rLab], 0.4)]));
    await ctx.play(AnimGroup([cam(ctx, FIG.BOX_PLANE, ro.inset(), 0.6), ro.show()]));
    S.plane.near.style.opacity = 1; S.plane.far.style.opacity = 1;
    await ctx.play(S.plane.to(0.6, { runTime: 2.2 }));
    await ctx.play(ro.flash('r'));
  });

  beat('straightest', {
    learn: 'Two routes from A to B: along a small circle, and along the great circle. The great circle’s is shorter, as a straight path is on flat ground.',
    teach: 'Compare the two routes from A to B.',
    ask: 'Which route from A to B is shorter: along the small circle or along the great circle?',
    answer: 'The great circle’s: 4.35 against 4.81. Shortest routes on a sphere run along great circles, as straight paths do on a flat plane.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, R = FIG.ROUTE;
    await ctx.play(AnimGroup([S.ro.hide(), S.plane.hide(), S.l.hide(), S.lName.hide(), S.O.hide()]));
    await ctx.play(cam(ctx, FIG.BOX, null, 0.6));
    S.rA = sp.point(uid('A'), R.A, { name: 'A' });
    S.rB = sp.point(uid('B'), R.B, { name: 'B' });
    await ctx.play(AnimGroup([S.rA.show({ runTime: 0.4 }), S.rB.show({ runTime: 0.4 })]));
    S.smallRoute = FIG.latArc(sp, R.lat, R.lon[0], R.lon[1], { color: K.peri, width: 2.5 });
    S.greatRoute = sp.arc(uid('ab'), R.A, R.B, { color: K.gold, width: 2.5 });
    const ro = (S.ro2 = readout(ctx, [
      { id: 's', tex: '\\text{small circle route}', value: FIG.smallRouteLen(), dp: 2, color: K.peri },
      { id: 'g', tex: '\\text{great circle route}', value: FIG.greatRouteLen(), dp: 2, color: K.gold, hidden: true },
    ]));
    await ctx.play(cam(ctx, FIG.BOX, ro.inset(), 0.5));
    await ctx.play(Create(S.smallRoute, { runTime: 1.4 }));
    await ctx.play(ro.show());
    await ctx.play(S.greatRoute.show({ runTime: 1.4 }));
    await ctx.play(ro.showRow('g'));
    await ctx.play(ro.flash('g'));
  });

  // ================================================================== sphere geometry
  const DICT_COLS = ['Euclidean geometry', 'sphere geometry'];
  const DICT_ROWS = [
    { id: 'point', label: 'point', cells: ['\\text{position, no size}', null] },
    { id: 'line', label: 'line', cells: ['\\text{straight, endless}', '\\text{a great circle}'] },
    { id: 'plane', label: 'plane', cells: ['\\text{flat, endless}', '\\text{the sphere’s surface}'] },
  ];
  const makeTable = (ctx, o = {}) => CH16.table(ctx.scene, Object.assign({ cols: DICT_COLS, rows: DICT_ROWS, size: ctx.narrow ? 15 : 17 }, o));
  beat('dictionary', {
    learn: 'Great circles act as the sphere’s “lines” and its surface as its “plane”: *sphere geometry*. Our flat geometry is *Euclidean geometry*.',
    teach: 'Sphere geometry: lines are great circles.',
    ask: 'In sphere geometry, what plays the part of a line, and what plays the part of a plane?',
    answer: 'A great circle is a line, and the sphere’s surface is the plane. What a point is waits for a moment. Euclidean geometry is the flat geometry of the course so far.',
  }, async (ctx) => {
    ctx.say();
    const tb = (S.table = makeTable(ctx));
    await ctx.play(AnimGroup([S.ro2.hide(), fadeOf(S.smallRoute, 0.5), S.greatRoute.hide(), S.rA.hide(), S.rB.hide()]));
    if (ctx.narrow) await ctx.play(sphereAway([]));
    else {
      await ctx.play(AnimGroup([S.l.show({ runTime: 0.6 }), S.lName.show({ runTime: 0.6 })]));
      await ctx.play(cam(ctx, FIG.BOX, tb.inset(), 0.6));
    }
    await ctx.play(tb.show({ lag: 0.4 }));
  });

  const TWO_OPTS = [{ id: 'one', text: 'Exactly one' }, { id: 'two', text: 'Two' }, { id: 'none', text: 'None' }];
  const TWO_SAY = {
    one: 'Yes. A, B and the center O fix exactly one plane, and that plane cuts exactly one great circle: one line through A and B.',
    two: 'A second line through A and B would need a second plane through A, B and O. But three points fix just one plane.',
    none: 'There is always one: the plane through A, B and the center O cuts a great circle through both.',
  };
  // on a laptop the shrunk table sits in the corner, clear of the sphere; on a phone the figure keeps below it
  const tableIns = (ctx) => (ctx.narrow && S.table && !S.tableAway ? S.table.inset() : null);
  beat('two-pts-q', {
    learn: 'In a plane, two points determine a line. How many lines on the sphere pass through both A and B? Pick one below.',
    teach: 'Tap Exactly one, Two or None below.',
    ask: 'How many lines (great circles) pass through both A and B?',
    answer: 'Exactly one: A, B and the center O fix exactly one plane, and that plane cuts exactly one great circle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, P2 = FIG.TWO;
    const w = (S.opts = options(ctx, TWO_OPTS));
    // on a phone the shrunk table would be too small to read and would crowd the readouts: it goes until `agree`
    S.tableAway = ctx.narrow;
    await ctx.play(AnimGroup([ctx.narrow ? S.table.hide() : S.table.shrink(), ctx.narrow ? E.Wait(0.01) : hideAll([S.l, S.lName])]));
    if (ctx.narrow) await ctx.play(sphereBack([]));
    await ctx.play(cam(ctx, FIG.BOX, ins({ bottom: w.inset().bottom }, tableIns(ctx)), 0.8));
    S.tA = sp.point(uid('A'), P2.A, { name: 'A' });
    S.tB = sp.point(uid('B'), P2.B, { name: 'B' });
    await ctx.play(AnimGroup([S.tA.show({ runTime: 0.4 }), S.tB.show({ runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(TWO_SAY[g] || TWO_SAY.one, 'One plane through A, B and O: one line.');
    S.abPlane = sp.plane(uid('abp'), CH16.pole(P2.A, P2.B), 0, { size: 3.2, cut: false });
    S.ab = sp.great(uid('abl'), [P2.A, P2.B], { color: K.gold, width: 2.5, zero: P2.A, from: 0, to: 360 });
    await ctx.play(AnimGroup([S.O.show(), S.abPlane.show({ runTime: 0.8 })]));
    await ctx.play(S.ab.sweep({ runTime: 1.4 }));
    await ctx.play(w.reveal('one'));
  });

  // ================================================================== the case left out: polar points
  const PO = FIG.POLAR;
  beat('confess', {
    learn: 'I have to confess: that reason skipped a case. Three points fix one plane only if they are not on one line. What if A, B and O lie on one line?',
    teach: 'Confession: a case was left out.',
    ask: 'When do three points fail to fix just one plane, and can A, B and O do that?',
    answer: 'When the three points lie on one line, endless planes contain them. A, B and O can lie on one line: when B is straight across the sphere from A.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), S.abPlane.hide(), S.ab.hide(), S.tA.hide(), S.tB.hide()]));
    await ctx.play(cam(ctx, FIG.BOX, tableIns(ctx), 0.6));
    S.polarLine = sp.great(uid('pl'), FIG.POLAR_N, { color: K.gold, width: 2.5, zero: PO.A, from: 0, to: 360 });
    S.pA = rimPoint(ctx, PO.A, 'A', 180);
    S.bPt = sp.point(uid('Bp'), CH16.greatPt(FIG.POLAR_N, PO.start, PO.A), { name: 'B' });
    await ctx.play(S.polarLine.sweep({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.pA.show(), S.bPt.show({ runTime: 0.4 })]));
    S.axisSeg = sp.seg3(uid('axis'), PO.A, PO.A2, { color: K.muted, dash: true });
    S.qMark = new Label('?', { at: sp.at(PO.A2), dx: 18 * ctx.uiScale, dy: -20 * ctx.uiScale, size: 26, color: K.muted, z: 12 });
    await ctx.play(S.axisSeg.show({ runTime: 1 }));
    await ctx.play(Write(S.qMark, { runTime: 0.5 }));
  });

  // the track B rides: the gold line from 20° past A to the point straight across; it snaps to that point within 3°
  const polarTrack = () => {
    const tr = S.sp.onGreat(FIG.POLAR_N, { zero: PO.A, from: PO.from, to: PO.end });
    const param = (p) => { const d = tr.param(p); return d > PO.end - 3 ? PO.end : d; };
    const proj = (p) => tr.at(param(p));
    return Object.assign(proj, { param, at: tr.at, p3: tr.p3, tangent: tr.tangent, away: tr.away, snapWorld: () => 0 });
  };
  const atFar = (h) => h && h.value() >= PO.end - 1e-9;
  const POLAR_TODO = (done) => (done ? 'B is straight across from A' : 'drag B to the right edge');
  const showFan = (ctx, instant) => {
    const sp = S.sp;
    S.fan = FIG.FAN.map((n) => sp.great(uid('fan'), n, { color: K.teal, width: 2, zero: PO.A, from: 0, to: 360 }));
    const a = LaggedStart(S.fan.map((g) => g.sweep({ runTime: 0.9 })), { lagRatio: 0.35 });
    if (instant) { ctx.scene.play(a); return null; }
    return a;
  };
  beat('polar-drag', {
    learn: 'Drag B along the gold line, all the way to the point straight across the sphere from A. Watch how many lines pass through both.',
    teach: 'Drag the white dot B to the right edge.',
    ask: 'As B moves to the point straight across the sphere from A, how many lines pass through A and B?',
    answer: 'One, until B is straight across from A. There every plane through the line A, O, B cuts a great circle through both: endlessly many lines.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    const tr = polarTrack();
    sp.spot('mid', tr.p3(PO.mid));
    sp.spot('far', tr.p3(PO.end));
    const far = () => S.hB && S.hB.value() >= PO.end - 1e-9;
    const ro = (S.roP = readout(ctx, [{ id: 'n', tex: '\\text{lines through A and B}', value: () => (far() ? '\\text{endlessly many}' : '1') }]));
    S.counter = T(POLAR_TODO(false), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([fadeOf([S.bPt.mobs, S.qMark], 0.3), cam(ctx, FIG.BOX, ins(ro.inset(), counterIns(ctx), tableIns(ctx)), 0.6), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const h = (S.hB = CH10.handle(ctx.scene, tr.at(PO.start), { id: 'B', label: 'B', labelDir: 90, project: tr, value: (p) => tr.param(p), valueText: (p) => (tr.param(p) >= PO.end ? 'straight across from A' : `${Math.round(tr.param(p))} degrees from A`) }));
    let fanOn = false;
    const arrive = (instant) => {
      if (fanOn || !atFar(h)) return null;
      fanOn = true;
      S.counter.setContent(POLAR_TODO(true));
      return showFan(ctx, instant);
    };
    h.on('change', () => ctx.scene.requestRender());
    h.on('release', () => {
      ctx.store.param = h.value();
      if (atFar(h)) {
        arrive(true);
        sayNow(ctx, 'Straight across from A, every great circle through A passes through B as well: endlessly many lines pass through A and B.', 'Endlessly many lines through A and B.');
      }
      ctx.poke();
    });
    if (ctx.rebuilding) {
      h.setDraft(tr.at(ctx.store.param ?? PO.end));
      if (atFar(h)) await ctx.play(arrive(false));
      h.lock();
      return;
    }
    await ctx.explore({ done: () => atFar(h) && h.releases.length > 0 });
    h.lock();
    await moveOn(ctx);
  });

  const POLAR_CARD = { name: 'Polar points (definition)', text: 'Polar points are the two points where a line through a sphere’s center crosses the sphere.' };
  beat('polar-def', {
    learn: 'Now A, B and O lie on one line, and every plane through it cuts a great circle through A and B. Such points are *polar points*.',
    teach: 'Polar points: ends of a line through O.',
    ask: 'What are polar points?',
    answer: 'The two points where a line through the sphere’s center crosses the sphere, like A and B here.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.roP.hide(), fadeOf(S.counter, 0.3)]));
    S.axisSeg.set({ dash: null });
    const c = (S.polarCard = cardOf(ctx, POLAR_CARD.name, POLAR_CARD.text));
    await ctx.play(cam(ctx, FIG.BOX, ins(c.inset(), tableIns(ctx)), 0.6));
    await ctx.play(S.axisSeg.flash());
    await ctx.play(c.show());
  });

  beat('agree', {
    learn: 'The repair: count a pair of polar points as one point. Then A and B are not two points but one, and any two points lie on exactly one line.',
    teach: 'A polar pair counts as one point.',
    ask: 'How does sphere geometry rescue “two points determine a line”?',
    answer: 'It agrees to count a pair of polar points as a single point. Then any two points lie on exactly one line.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.polarCard.hide(), hideAll(S.fan || [])]));
    S.loop = FIG.cradle(sp.at([0, 0, 0]), sp.at(PO.A), sp.at(PO.A2), 0.32);
    await ctx.play(cam(ctx, FIG.BOX, tableIns(ctx), 0.4));
    await ctx.play(Create(S.loop, { runTime: 1 }));
    if (ctx.narrow) await ctx.play(sphereAway([S.polarLine, S.axisSeg, S.pA, S.O, { hide: () => fadeOf([S.loop, ...S.hB.mobs], 0.5) }]));
    if (S.tableAway) { S.tableAway = false; await ctx.play(S.table.show({ lag: 0.2 })); } else await ctx.play(S.table.grow());
    if (!ctx.narrow) await ctx.play(cam(ctx, FIG.BOX, S.table.inset(), 0.6));
    await ctx.play(S.table.fill('point', 1, '\\text{a pair of polar points}'));
    S.table.mark('point', 1);
  });

  // ================================================================== no parallels
  const noteParallel = (ctx) => T('parallel: in one plane, never meet', topAt(ctx), { size: ctx.narrow ? 14 : 16, color: K.muted });
  beat('parallel-def', {
    learn: 'Back to P and $\\ell$. Parallel lines lie in one plane and never meet. On the sphere, every line lies in the same “plane”: the surface.',
    teach: 'Parallel: one plane, never meet.',
    ask: 'What would a line through P parallel to ℓ have to do?',
    answer: 'Lie in one plane with ℓ (on the sphere every line does: the surface) and never meet ℓ.',
  }, async (ctx) => {
    ctx.say();
    S.table.unmark('point', 1);
    const gone = [S.table.hide(), hideAll([S.polarLine, S.axisSeg, S.pA]), fadeOf([S.loop, ...S.hB.mobs], 0.5)];
    if (ctx.narrow) gone.push(sphereBack([S.O]));
    await ctx.play(AnimGroup(gone));
    S.note = noteParallel(ctx);
    await ctx.play(cam(ctx, FIG.BOX, topIns(ctx), 0.6));
    await ctx.play(AnimGroup([S.l.show({ runTime: 0.8 }), S.lName.show({ runTime: 0.8 }), S.P.show({ runTime: 0.6 })]));
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  // m: the great circle through P and the handle, which rides the small circle 45° about P
  const SP_ = FIG.SPIN;
  const spinTrack = () => S.sp.onSmall(FIG.P, SP_.rad, { from: SP_.from, to: SP_.to });
  const mPole = () => CH16.pole(FIG.P, CH16.smallPt(FIG.P, SP_.rad, S.theta));
  const crossing = (i) => () => CH16.meet(mPole(), FIG.NORTH)[i];
  const SIDES = (k) => `turned each way: ${Math.min(k, 2)} of 2`;
  beat('spin', {
    learn: 'Here is a line $m$ through P. Drag the big white dot to turn $m$ one way, then the other. Can you aim it to miss $\\ell$?',
    teach: 'Drag the big white dot on $m$ both ways.',
    ask: 'Can a line m through P be turned so that it never crosses ℓ?',
    answer: 'No. Whichever way m points, it crosses ℓ at a polar pair, which counts as one point of sphere geometry.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    S.theta = SP_.start;
    const tr = spinTrack();
    S.m = sp.great(uid('m'), [FIG.P, () => CH16.smallPt(FIG.P, SP_.rad, S.theta)], { color: K.teal, width: 2.5 });
    S.cross = [sp.point(uid('x0'), crossing(0)), sp.point(uid('x1'), crossing(1))];
    const ro = (S.roS = readout(ctx, [{ id: 'c', tex: `\\text{crossings of } ${col(K.teal, 'm')} \\text{ and } ${col(K.gold, '\\ell')}`, value: '\\text{1 polar pair}' }]));
    S.counter = T(SIDES(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    sp.spot('left', tr.p3(SP_.left));
    sp.spot('right', tr.p3(SP_.right));
    await ctx.play(AnimGroup([fadeOf(S.note, 0.4), cam(ctx, FIG.BOX, ins(ro.inset(), counterIns(ctx)), 0.6)]));
    await ctx.play(S.m.show({ runTime: 1 }));
    await ctx.play(AnimGroup([...S.cross.map((c) => c.show({ runTime: 0.4 })), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const h = (S.hT = CH10.handle(ctx.scene, tr.at(S.theta), { id: 'turn', project: tr, value: (p) => tr.param(p), valueText: (p) => `aimed ${Math.round(tr.param(p))} degrees from straight up` }));
    const sides = new Set();
    const count = () => { S.counter.setContent(SIDES(sides.size)); };
    h.on('change', (v) => { S.theta = v.value; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (S.theta < -SP_.need) sides.add('l'); if (S.theta > SP_.need) sides.add('r'); }
      ctx.store.theta = S.theta; ctx.store.sides = [...sides];
      count();
      if (sides.size >= 2) sayNow(ctx, 'However you turn it, $m$ crosses $\\ell$. Every aim gives a crossing.', '$m$ always crosses $\\ell$.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      for (const s of ctx.store.sides || ['l', 'r']) sides.add(s);
      S.theta = ctx.store.theta ?? SP_.right;
      h.setDraft(tr.at(S.theta));
      count();
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => sides.size >= 2 });
    h.lock();
    await moveOn(ctx);
  });

  const MEET_OPTS = [{ id: 'o', text: 'The center O' }, { id: 'p', text: 'The point P' }, { id: 'none', text: 'Nothing; they could miss' }];
  const MEET_SAY = {
    o: 'Yes. Every line on a sphere is cut out by a plane through O, so the two planes both contain O.',
    p: 'P is on the plane of $m$, but not on the plane of $\\ell$. The point both planes always contain is the center O.',
    none: 'They can’t miss: each plane passes through the center O, so O is on both of them.',
  };
  beat('meet-idea', {
    learn: '$m$ always crosses $\\ell$. Why? Look at the two planes that cut them out of the sphere. What point must both planes contain?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The planes of ℓ and m cut them out of the sphere. What point must both planes contain?',
    answer: 'The center O: every line on a sphere is cut out by a plane through O.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, MEET_OPTS));
    await ctx.play(AnimGroup([S.roS.hide(), fadeOf([S.counter, ...S.hT.mobs], 0.4)]));
    S.plL = sp.plane(uid('pL'), FIG.NORTH, 0, { size: 3.4, cut: false });
    S.plM = sp.plane(uid('pM'), mPole(), 0, { size: 3.2, cut: false });
    await ctx.play(cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(LaggedStart([S.plL.show({ runTime: 0.7 }), S.plM.show({ runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'o' });
    ctx.say(MEET_SAY[g] || MEET_SAY.o, 'Both planes pass through O.');
    await ctx.play(AnimGroup([Indicate(S.O.dot, { scale: 2, runTime: 1.4 }), Indicate(S.O.name, { scale: 1.4, runTime: 1.4 })]));
    await ctx.play(w.reveal('o'));
  });

  const IPP = { name: 'Intersecting Planes Postulate', text: 'If two planes meet, the points they share make up a line.' };
  beat('meet-why', {
    learn: 'Planes that meet share a line (Intersecting Planes Postulate). It lies in both, so where it pierces the sphere it is on both $\\ell$ and $m$.',
    teach: 'The planes share a line through O.',
    ask: 'Why must ℓ and m cross?',
    answer: 'Their planes both contain O, so they meet. Two planes that meet share a line; it runs through O and pierces the sphere at a polar pair that lies on both ℓ and m.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    S.meetSeg = sp.seg3(uid('meet'), crossing(0), crossing(1), { color: K.text, dash: '5 5' });
    const c = (S.ipCard = cardOf(ctx, IPP.name, IPP.text));
    await ctx.play(cam(ctx, FIG.BOX, c.inset(), 0.6));
    await ctx.play(S.meetSeg.show({ runTime: 1 }));
    await ctx.play(AnimGroup(S.cross.map((x) => x.flash())));
    await ctx.play(c.show());
    await ctx.play(c.shrink());
    await ctx.play(cam(ctx, FIG.BOX, ctx.narrow ? c.inset() : null, 0.8));
  });

  const NOPAR_SAY = {
    right: 'Right: none. Every two lines on a sphere meet, so through P there is no line parallel to $\\ell$ at all.',
    other: 'So every two lines on a sphere meet. Through P there is no line parallel to $\\ell$ at all: the answer is none.',
  };
  const PAR_ROW = { id: 'par', label: 'parallels to $\\ell$ through P', cells: ['\\text{exactly one}', '\\text{none}'] };
  beat('no-parallel', {
    learn: 'So every two lines on a sphere meet. Through P there is no line parallel to $\\ell$ at all: the answer is none.',
    teach: 'Through P: no parallel to $\\ell$.',
    ask: 'Back to the opening question: how many straight paths (lines) through P never cross ℓ?',
    answer: 'None. Every two lines on a sphere meet, so no line through P is parallel to ℓ.',
  }, async (ctx) => {
    const g = S.hookGuess;
    ctx.say(g === 'none' ? NOPAR_SAY.right : NOPAR_SAY.other, 'Through P: no parallel to $\\ell$.');
    await ctx.play(AnimGroup([S.ipCard.hide(), S.plL.hide(), S.plM.hide(), S.meetSeg.hide()]));
    const w = (S.opts = options(ctx, HOOK_OPTS));
    w.setDraft(g); w.lock();
    // the table comes back (now with the polar pair as a point) just above the boxes, in the figure's place
    S.table.destroy();
    const rows = DICT_ROWS.map((r) => (r.id === 'point' ? Object.assign({}, r, { cells: [r.cells[0], '\\text{a pair of polar points}'] }) : r));
    S.table = makeTable(ctx, { rows, offset: { bottom: () => (w.inset().bottom || 0) + 16 * ctx.uiScale } });
    S.table.addRow(PAR_ROW).finish();
    // the table and the boxes fill the stage, so the sphere steps aside until the next beat
    await ctx.play(sphereAway([S.l, S.lName, S.P, S.m, ...S.cross, S.O]));
    await ctx.play(w.show());
    await ctx.play(w.reveal('none'));
    await ctx.play(S.table.show({ lag: 0.15 }));
    S.table.mark('par', 1);
    await ctx.play(S.table.flash('par'));
  });

  beat('not-a-line', {
    learn: 'This circle $k$ through P never meets $\\ell$. But its plane misses O, so $k$ is a small circle, not a line. It doesn’t count.',
    teach: '$k$ misses $\\ell$, but $k$ is not a line.',
    ask: 'The circle k through P never meets ℓ. Why isn’t it a line through P parallel to ℓ?',
    answer: 'Its plane does not pass through O, so k is a small circle, not a line of sphere geometry.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.table.unmark('par', 1);
    await ctx.play(AnimGroup([S.opts.hide(), S.table.shrink()]));
    await ctx.play(sphereBack([S.l, S.lName, S.P, S.O]));
    await ctx.play(cam(ctx, FIG.BOX_PLANE, ctx.narrow ? S.table.inset() : null, 0.6));
    const d = Math.sin(FIG.K_LAT * RAD);
    S.k = sp.small(uid('k'), FIG.NORTH, 90 - FIG.K_LAT, { color: K.peri, width: 2.5 });
    S.kName = sp.label(uid('kname'), ll(FIG.K_LAT, -90), 'k', { color: K.peri, size: 22, dir: 180 });
    S.kPlane = sp.plane(uid('kp'), FIG.NORTH, d + 0.25, { size: 3.4, cut: false });
    S.gap = sp.seg3(uid('gap'), [0, 0, 0], [0, 0, d], { color: K.muted, dash: '3 4' });
    await ctx.play(AnimGroup([S.k.show({ runTime: 1.2 }), S.kName.show({ runTime: 0.8 })]));
    await ctx.play(S.kPlane.show({ runTime: 0.6 }));
    await ctx.play(S.kPlane.to(d, { runTime: 1 }));
    await ctx.play(S.gap.show({ runTime: 0.6 }));
    await ctx.play(Indicate(S.O.dot, { scale: 2, runTime: 0.9 }));
  });

  beat('non-euclid', {
    learn: 'So the Parallel Postulate fails, which makes sphere geometry *non-Euclidean*. Its theorems will clash with ours, yet agree with each other.',
    teach: 'Sphere geometry is non-Euclidean.',
    ask: 'What kind of geometry is sphere geometry, and why?',
    answer: 'Non-Euclidean: the Parallel Postulate fails in it, since through a point off a line there is no parallel at all.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.k.hide(), S.kName.hide(), S.kPlane.hide(), S.gap.hide()]));
    const c = (S.ppCard = cardOf(ctx, PP.name, PP.text));
    await ctx.play(cam(ctx, FIG.BOX, ins(c.inset(), ctx.narrow ? S.table.inset() : null), 0.6));
    await ctx.play(c.show());
    S.strike = FIG.strikeWords(ctx, c, 'exactly', 'one');
    await ctx.play(Create(S.strike, { runTime: 0.6 }));
    await ctx.play(S.table.flash('par'));
  });

  // ================================================================== more of sphere geometry: length, betweenness, angles
  beat('finite', {
    learn: 'Like a straight line, $\\ell$ has no endpoints and splits the sphere’s surface in two. Unlike one, it has a finite length: $2\\pi r$, once around.',
    teach: 'No endpoints, yet a length of $2\\pi r$.',
    ask: 'How is ℓ like a straight line, and how is it different?',
    answer: 'Like one, it has no endpoints and divides its “plane” into two regions. Unlike one, it has a finite length: its circumference, 2πr.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.ppCard.hide(), fadeOf(S.strike, 0.4), S.table.hide(), S.P.hide()]));
    await ctx.play(cam(ctx, FIG.BOX, null, 0.6));
    S.run = { lon: 0 };
    S.runner = sp.point(uid('run'), () => ll(0, S.run.lon));
    await ctx.play(S.runner.show({ runTime: 0.3 }));
    await ctx.play(E.tween(S.run, { lon: 360 }, { runTime: 3 }));
    S.len = sp.label(uid('len'), FIG.WALK0, '2\\pi r', { dir: 270, size: 22 });
    await ctx.play(S.len.show({ runTime: 0.6 }));
    S.capU = sp.cap(uid('up'), FIG.NORTH, { opacity: 0.18 });
    S.capD = sp.cap(uid('down'), [0, 0, -1], { opacity: 0.18 });
    await ctx.play(S.capU.show({ runTime: 0.6 }));
    await ctx.play(S.capU.hide({ runTime: 0.6 }));
    await ctx.play(S.capD.show({ runTime: 0.6 }));
    await ctx.play(S.capD.hide({ runTime: 0.6 }));
  });

  const BTW_OPTS = [{ id: 'yes', text: 'Yes, exactly one' }, { id: 'no', text: 'No' }];
  const BTW_SAY = {
    no: 'Right. Going from A to C one way you pass B; going the other way you don’t. Each point is between the others along some arc.',
    yes: 'B looks between, but go from A to C the other way around $\\ell$ and you never pass B. Each point is between the others along some arc.',
  };
  beat('between-q', {
    learn: 'On a straight line, exactly one of three points is between the other two. On $\\ell$, is exactly one of A, B and C between the others?',
    teach: 'Tap Yes, exactly one or No below.',
    ask: 'A, B and C lie on ℓ. Is exactly one of them between the other two?',
    answer: 'No. Going from A to C one way passes B, the other way does not; each of the three is between the others along some arc.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, Bt = FIG.BETWEEN;
    const w = (S.opts = options(ctx, BTW_OPTS));
    await ctx.play(AnimGroup([S.runner.hide({ runTime: 0.3 }), S.len.hide(), cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6)]));
    S.abc = [['A', Bt.A], ['B', Bt.B], ['C', Bt.C]].map(([nm, p]) => sp.point(uid(nm), p, { name: nm, labelDir: 270 }));
    await ctx.play(LaggedStart(S.abc.map((p) => p.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(BTW_SAY[g] || BTW_SAY.no, 'On a circle, “between” breaks down.');
    S.trip = { lon: -50 };
    S.tripper = sp.point(uid('trip'), () => ll(0, S.trip.lon), { color: K.truth });
    await ctx.play(S.tripper.show({ runTime: 0.3 }));
    await ctx.play(E.tween(S.trip, { lon: 50 }, { runTime: 1.6 }));
    await ctx.play(AnimGroup([S.abc[1].flash()]));
    S.trip.lon = -50;
    await ctx.play(E.tween(S.trip, { lon: -310 }, { runTime: 2.6 }));
    await ctx.play(w.reveal('no'));
  });

  beat('angle', {
    learn: 'Where two lines cross, they make angles, measured between their directions there. This $m$ crosses $\\ell$ at four right angles.',
    teach: 'Lines on a sphere make angles.',
    ask: 'How is the angle between two lines on a sphere measured?',
    answer: 'Between the directions of the two lines where they cross. Here m (along a line through the top) crosses ℓ at four right angles.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, X = FIG.ANGLE_AT, lon = 35;
    await ctx.play(AnimGroup([S.opts.hide(), S.tripper.hide({ runTime: 0.3 }), ...S.abc.map((p) => p.hide()), cam(ctx, FIG.BOX, null, 0.6)]));
    // m runs through the top and crosses ℓ at longitude 35, off the line of sight, so it shows as a curve on the surface
    S.m2 = sp.great(uid('m2'), FIG.ANGLE_POLE, { color: K.teal, width: 2.5, zero: [0, 0, 1], from: 0, to: 360 });
    S.m2Name = sp.label(uid('m2n'), ll(55, lon), 'm', { color: K.teal, size: 22, dir: 0 });
    const dirs = [ll(0, lon + 20), ll(20, lon), ll(0, lon - 20), ll(-20, lon)];
    S.rights = dirs.map((d, i) => sp.angle(uid('rt'), X, d, dirs[(i + 1) % 4], { color: K.text, radius: 0.32 }));
    await ctx.play(AnimGroup([S.m2.sweep({ runTime: 1.4 }), S.m2Name.show({ runTime: 0.8 })]));
    await ctx.play(LaggedStart(S.rights.map((r) => r.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  // ================================================================== the pole and a triangle on the sphere
  beat('pole', {
    learn: 'To build a triangle, slide P to the *pole* of $\\ell$: the top of the axis through O perpendicular to the plane of $\\ell$.',
    teach: 'P slides to the pole of $\\ell$.',
    ask: 'What is the pole of ℓ?',
    answer: 'The end of the axis through O perpendicular to the plane of ℓ: here the top of the sphere. P moves there to be a corner of a triangle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.m2.hide(), S.m2Name.hide(), ...S.rights.map((r) => r.hide())]));
    S.P.set(FIG.P);
    await ctx.play(S.P.show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.P.moveTo(FIG.TOP, { runTime: 1.2 }), sp.turnTo(FIG.VIEW_TRI, { runTime: 1.2 })]));
    S.axis = sp.axis(uid('ax'), FIG.NORTH, { extend: 1 });
    await ctx.play(S.axis.show({ runTime: 0.8 }));
  });

  // the triangle ABP: A and B ride ℓ (their longitudes live in S.tri), P is the pole
  const triPts = () => [() => ll(0, S.tri.a), () => ll(0, S.tri.b), FIG.TOP];
  const deg = (v) => `${Math.round(v)}^{\\circ}`;
  // one line through the pole swings around it; its right-angle mark rides along where it meets ℓ, measuring as it goes
  const SW = FIG.SWING;
  beat('pole-lines', {
    learn: 'Swing a line through the pole around it: wherever it meets $\\ell$, the mark reads 90°. Every line through the pole meets $\\ell$ at a right angle.',
    teach: 'A line through the pole meets $\\ell$ at 90°.',
    ask: 'A line through the pole swings around it. What angle does it make with ℓ where they meet?',
    answer: 'A right angle, wherever it meets ℓ: every line through the pole meets ℓ at a right angle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.swing = { lon: SW.from };
    const foot = () => ll(0, S.swing.lon);
    S.spokes = [sp.arc(uid('sp'), FIG.TOP, foot, { color: K.teal, width: 2.5 })];
    const mk = sp.angle(uid('ft'), foot, FIG.TOP, () => ll(0, S.swing.lon + 30), { color: K.text, radius: 0.3, label: deg });
    if (mk.label) { mk.label.size = ctx.narrow ? 15 : 17; FIG.halo(mk.label); }
    S.feet = [mk];
    await ctx.play(S.spokes[0].show({ runTime: 0.8 }));
    await ctx.play(mk.show({ runTime: 0.4 }));
    await ctx.play(E.tween(S.swing, { lon: SW.to }, { runTime: 3 }));
    await ctx.play(E.tween(S.swing, { lon: SW.end }, { runTime: 1.2 }));
    await ctx.play(mk.flash());
  });

  beat('tri', {
    learn: 'Join P to two points A and B of $\\ell$ along lines: a *triangle on a sphere*. Measure its angles: right angles at A and B, and 60° at P.',
    teach: 'Triangle ABP: 90°, 90° and 60°.',
    ask: 'What are the angles of the triangle ABP?',
    answer: 'Right angles at A and at B (lines through the pole meet ℓ at right angles), and 60° at P.',
  }, async (ctx) => {
    ctx.tint([['60°', K.lav, 'text']]); // ∡P's measure, lavender like its mark (also in sum-q's feedback)
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([...S.spokes.map((a) => a.hide()), ...S.feet.map((a) => a.hide()), S.axis.hide(), S.O.hide()]));
    S.tri = { a: FIG.TRI.A, b: FIG.TRI.B };
    S.poly = sp.poly(uid('tri'), triPts(), { color: K.text, width: 2.5, names: ['A', 'B', null] });
    await ctx.play(S.poly.show({ runTime: 1.2 }));
    const sz = ctx.narrow ? 15 : 17;
    S.mk = [
      S.poly.mark(0, { color: K.text, label: deg, radius: 0.3 }),
      S.poly.mark(1, { color: K.text, label: deg, radius: 0.3 }),
      S.poly.mark(2, { color: K.lav, label: deg, radius: 0.55 }),
    ];
    // a black halo keeps each measure readable where ℓ's back curve runs behind it
    for (const m of S.mk) { m.label.size = sz; FIG.halo(m.label); }
    await ctx.play(LaggedStart(S.mk.map((m) => m.show({ runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  const EXT_OPTS = [{ id: 'big', text: '∠PBX is larger' }, { id: 'eq', text: 'They are equal' }, { id: 'small', text: '∠PBX is smaller' }];
  const EXT_SAY = {
    eq: 'Yes. Both are right angles. In a plane the Exterior Angle Theorem makes $\\angle PBX$ larger. On a sphere that theorem fails.',
    big: 'The Exterior Angle Theorem says so in a plane, but here both are right angles: equal. That theorem fails on a sphere.',
    small: 'Both are right angles, so they are equal. In a plane $\\angle PBX$ would be larger (Exterior Angle Theorem); on a sphere it fails.',
  };
  beat('ext-q', {
    learn: '$\\angle PBX$ is an exterior angle of the triangle, and $\\angle A$ is a remote interior angle. How do they compare? Pick one below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'How does the exterior angle ∠PBX compare with the remote interior angle ∠A?',
    answer: 'They are equal: both are right angles. In a plane the Exterior Angle Theorem would make ∠PBX larger; on a sphere that theorem fails.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, EXT_OPTS));
    await ctx.play(cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6));
    S.X = sp.point(uid('X'), ll(0, FIG.TRI.X), { name: 'X', labelDir: 270 });
    S.ext = sp.angle(uid('ext'), () => ll(0, S.tri.b), FIG.TOP, ll(0, FIG.TRI.X), { color: K.text, right: false, radius: 0.42 });
    S.ext.label.size = ctx.narrow ? 15 : 17;
    await ctx.play(S.X.show({ runTime: 0.4 }));
    await ctx.play(S.ext.show({ runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.say(EXT_SAY[g] || EXT_SAY.eq, '∠PBX = ∠A: the theorem fails here.');
    S.ext.set({ right: 'auto', label: '90^{\\circ}' });
    await ctx.play(S.ext.flash());
    await ctx.play(S.mk[0].flash());
    await ctx.play(w.reveal('eq'));
  });

  const SUM_OPTS = [{ id: 's180', text: '180°' }, { id: 's240', text: '240°' }, { id: 's150', text: 'Less than 180°' }];
  const SUM_SAY = {
    s240: 'Yes: 90° + 90° + 60° = 240°, more than 180°. The Triangle Angle Sum Theorem fails on a sphere.',
    s180: 'That is the Triangle Angle Sum Theorem for a plane. Here 90° + 90° + 60° = 240°, more than 180°.',
    s150: 'Add them: 90° + 90° + 60° = 240°. The sum is more than 180°, not less.',
  };
  const SUM_L = `${mA('A')} + ${mA('B')} + ${col(K.lav, mA('P'))}`;
  beat('sum-q', {
    learn: 'In a plane, a triangle’s angles always add to 180°. What do the angles of triangle ABP add to? Pick one below.',
    teach: 'Tap 180°, 240° or Less than 180° below.',
    ask: 'In a plane a triangle’s angles add to 180°. What do the angles of the triangle ABP on the sphere add to?',
    answer: '240°: 90° + 90° + 60°, more than 180°. The Triangle Angle Sum Theorem fails on a sphere.',
  }, async (ctx) => {
    ctx.say();
    const was = S.opts;
    const w = (S.opts = options(ctx, SUM_OPTS));
    await ctx.play(AnimGroup([was.hide(), S.X.hide(), S.ext.hide(), cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's240' });
    ctx.say(SUM_SAY[g] || SUM_SAY.s240, '90° + 90° + 60° = 240°.');
    await ctx.play(w.reveal('s240'));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, FIG.BOX, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(eq.add(SUM_L, { id: 's' }).anim);
    // the three measures fly in from the figure's labels, then add up
    await ctx.play(eq.replace('s', `${SUM_L} = 90^{\\circ} + 90^{\\circ} + ${col(K.lav, '60^{\\circ}')}`, { extra: S.mk.map((m) => m.label), runTime: 1.2 }));
    await ctx.wait(0.4);
    await ctx.play(eq.replace('s', `${SUM_L} = 240^{\\circ}`, { runTime: 1.2 }));
  });

  const TR = FIG.TRI;
  const POS = (k) => `positions: ${Math.min(k, 2)} of 2`;
  beat('sum-drag', {
    learn: 'Drag B along $\\ell$. The angles at A and B stay right angles, while $\\angle P$ and the sum change. Does the sum ever come down to 180°?',
    teach: 'Drag the white dot B along $\\ell$.',
    ask: 'As B slides along ℓ, what happens to ∠P and to the angle sum?',
    answer: 'The angles at A and B stay 90°, so the sum is always 180° + ∡P: always more than 180°.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(AnimGroup([S.opts.hide(), S.eqs.clear ? S.eqs.clear() : E.Wait(0.01)]));
    const tr = sp.onGreat(FIG.NORTH, { from: TR.bFrom, to: TR.bTo });
    sp.spot('p30', ll(0, TR.near));
    sp.spot('p75', ll(0, TR.far));
    const ro = (S.roT = readout(ctx, [
      { id: 'p', tex: col(K.lav, mA('P')), value: () => S.poly.angle(2), unit: '°', dp: 0 },
      { id: 's', tex: '\\text{sum}', value: () => S.poly.sum(), unit: '°', dp: 0 },
    ]));
    S.counter = T(POS(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, FIG.BOX, ins(ro.inset(), counterIns(ctx)), 0.6), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const h = (S.hS = CH10.handle(ctx.scene, tr.at(S.tri.b), { id: 'b', project: tr, value: (p) => tr.param(p), valueText: () => `angle P is ${Math.round(S.poly.angle(2))} degrees` }));
    const seen = [];
    const got = () => (seen.length && seen.some((a) => seen.some((b) => Math.abs(a - b) >= 30 - 1e-6)) ? 2 : seen.length ? 1 : 0);
    h.on('change', (v) => { S.tri.b = v.value; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) seen.push(Math.round(S.poly.angle(2)));
      ctx.store.b = S.tri.b; ctx.store.seen = seen.slice();
      S.counter.setContent(POS(got()));
      if (got() >= 2) sayNow(ctx, 'The sum is always 180° plus $\\measuredangle P$, so it is always more than 180°.', 'The sum stays above 180°.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      seen.push(...(ctx.store.seen || [30, 75]));
      S.tri.b = ctx.store.b ?? TR.far;
      h.setDraft(tr.at(S.tri.b));
      S.counter.setContent(POS(got()));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => got() >= 2 });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== your turn
  const YT_OPTS = [{ id: 'one', text: 'Only one' }, { id: 'two', text: 'Two, like this one' }, { id: 'three', text: 'Three' }];
  const YT_SAY = {
    three: 'Yes. Open $\\angle P$ up to 90° and all three angles are right angles: 90° + 90° + 90° = 270°.',
    two: 'Two is the most we’ve seen, but $\\angle P$ can open up to 90° as well. Then all three angles are right angles: 270°.',
    one: 'That holds in a plane. Here A and B already give two right angles, and $\\angle P$ can be a third.',
  };
  beat('your-turn', {
    learn: 'Your turn. In a plane, a triangle has at most one right angle. What is the most right angles one triangle on a sphere can have?',
    teach: 'Tap Only one, Two or Three below.',
    ask: 'In a plane a triangle has at most one right angle. What is the most right angles a triangle on a sphere can have?',
    answer: 'Three: open ∠P to 90° (A and B a quarter of the way around ℓ apart) and all three angles are right angles, 270° in all.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(AnimGroup([S.roT.hide(), fadeOf([S.counter, ...S.hS.mobs], 0.4), E.tween(S.tri, { b: TR.B }, { runTime: 0.8 })]));
    await ctx.play(cam(ctx, FIG.BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'three' });
    ctx.say(YT_SAY[g] || YT_SAY.three, 'Up to three right angles.');
    // A and B already give two right angles; the angle at P is the one that can open to a third
    await ctx.play(AnimGroup([S.mk[0].flash(), S.mk[1].flash()]));
    await ctx.play(S.mk[2].flash());
    await ctx.play(w.reveal('three'));
  });

  beat('your-turn-why', {
    learn: '“Two” is tempting: it is all we have seen. Slide A and B apart until $\\angle P$ is right too: three right angles, 270° in all.',
    teach: 'Three right angles: 270°.',
    ask: 'Why is “two” tempting, and how can a triangle on a sphere have three right angles?',
    answer: 'Every triangle so far had two. With A and B a quarter of the way around ℓ apart, ∠P is 90° too: three right angles, 270° in all.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts;
    await ctx.play(w.hide());
    await ctx.play(AnimGroup([E.tween(S.tri, { a: -TR.wide, b: TR.wide }, { runTime: 1.4 })]));
    S.poly.set({ fill: K.muted, fillOpacity: 0.15 });
    await ctx.play(FadeIn(S.poly.fillMob, { runTime: 0.6 }));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, FIG.BOX, eq.inset(), 0.6));
    await ctx.play(eq.add('90^{\\circ} + 90^{\\circ}', { id: 't' }).anim);
    await ctx.play(eq.replace('t', `90^{\\circ} + 90^{\\circ} + ${col(K.lav, '90^{\\circ}')}`, { extra: [S.mk[2].label], runTime: 1.2 }));
    await ctx.wait(0.4);
    await ctx.play(eq.replace('t', `90^{\\circ} + 90^{\\circ} + ${col(K.lav, '90^{\\circ}')} = 270^{\\circ}`, { runTime: 1.2 }));
  });

  // ================================================================== back to the explorer (hook resolved)
  beat('resolve', {
    learn: 'Back to the explorer: his route is a line on the globe, and every other line crosses it. The globe has no parallels for him to test.',
    teach: 'On a globe, every two lines meet.',
    ask: 'Back to the explorer: can his trip around the globe show that parallel lines never meet?',
    answer: 'No. His route is a great circle, a line of sphere geometry, and every other line on the globe crosses it: on a globe there are no parallels at all.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.eqs.clear ? S.eqs.clear() : E.Wait(0.01), S.poly.hide(), ...S.mk.map((m) => m.hide()), S.P.hide()]));
    await ctx.play(AnimGroup([sp.turnTo(FIG.VIEW, { runTime: 1.2 }), cam(ctx, FIG.BOX, topIns(ctx), 1.2)]));
    S.note = makeNote(ctx);
    S.walk.lon = 0;
    await ctx.play(AnimGroup([FadeIn(S.note, { runTime: 0.6 }), S.walker.show({ runTime: 0.4 })]));
    S.mR = sp.great(uid('mr'), FIG.RESOLVE.through, { color: K.teal, width: 2.5 });
    await ctx.play(S.mR.show({ runTime: 1.4 }));
    S.xR = sp.point(uid('xr'), FIG.RESOLVE.cross);
    await ctx.play(S.xR.show({ runTime: 0.3 }));
    await ctx.play(S.xR.flash());
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'On a sphere, lines are great circles, and a pair of polar points counts as one point.',
    'Every two lines meet: no line has a parallel, so the Parallel Postulate fails.',
    'A triangle’s angles add to more than 180°, and it can have three right angles.',
  ];
  beat('takeaway', {
    learn: 'Keep these: great circles are the sphere’s lines, no line there has a parallel, and a triangle’s angles add to more than 180°.',
    teach: 'Takeaway: the three things to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'On a sphere lines are great circles and a polar pair counts as one point; every two lines meet, so there are no parallels and the Parallel Postulate fails; a triangle’s angles add to more than 180°, and it can have three right angles.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: in 1733 a priest wrote a book to prove that Euclid’s geometry is the only one possible. Instead, he began a new one.',
    teach: 'Next: The Saccheri Quadrilateral.',
    ask: 'What did the priest’s book of 1733 set out to prove, and what did it do instead?',
    answer: 'That Euclid’s geometry is the only one possible; instead it began a new, non-Euclidean geometry. The next lesson meets its quadrilateral.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const b = (S.book = FIG.book(ctx));
    camNow(ctx, FIG.BOOK_BOX);
    await ctx.play(b.show());
  });

  root.LESSON = {
    title: 'Geometry on a Sphere',
    beats,
    tint: [['\\ell', K.gold, 'tex'], ['m', K.teal, 'tex'], ['k', K.peri, 'tex'], ['\\angle P', K.lav], ['\\measuredangle P', K.lav]],
  };
})(window);
