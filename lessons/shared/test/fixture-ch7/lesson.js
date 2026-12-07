// One beat per Chapter 7 figure or widget, with the numbers the Chapter 7 plan uses. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Handles are left on window.__t for the tests to inspect.
// Interactive beats follow the rebuild rule: on ctx.rebuilding the learner's answer or explored state comes back with setDraft,
// then the widget is locked (and revealed where the beat reveals).
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', LAV = '#b39ddb', VIOLET = '#8C93F5';
  const ABCD = { A: [-3.6, -2.2], B: [3.4, -2.6], C: [2.2, 2.6], D: [-1.8, 1.8] };
  const verts = (m) => Object.keys(m).map((id) => ({ id, p: m[id] }));
  // an explore: play it, or on a rebuild put back what was explored and lock it
  const explore = async (ctx, S, done) => {
    if (ctx.rebuilding) { if (ctx.store.state) S.setDraft(ctx.store.state); S.lock(); return; }
    S.on(() => { ctx.store.state = S.draft; ctx.poke(); });
    await ctx.explore({ done });
    S.lock();
  };

  // 0: the 7.1 quadrilateral with its marks
  beat('poly', async (ctx) => {
    ctx.say('A quadrilateral.', 'Look.');
    ctx.frameNow([-5, -3.6, 5, 3.6]);
    const T = CH7.poly(ctx.scene, verts(ABCD), { sides: { DA: { color: GOLD } } });
    await ctx.play(T.show());
    const AC = T.seg('A', 'C', { color: VIOLET, dash: '6 5' });
    const E2 = T.point('E', T.meet('A', 'C', 'B', 'D'));
    const BD = T.seg('B', 'D');
    const mA = T.mark('A', { color: GOLD, label: 'measure' });
    const tk = T.ticks('AB', 2);
    const pr = T.par('BC', 2, { color: TEAL });
    const sh = T.shade('ABC', { color: TEAL });
    await ctx.play(AC.show(), BD.show(), E2.show(), mA.show(), tk.show(), pr.show(), sh.show());
    window.__t = { T, AC, BD, E: E2, mA, tk, pr, sh };
  });

  // 1: pick one side
  beat('pick1', async (ctx) => {
    ctx.say('Which side?', 'Tap a side.');
    ctx.frameNow([-5, -3.6, 5, 3.6]);
    const T = CH7.poly(ctx.scene, verts(ABCD));
    await ctx.play(T.show());
    const w = CH7.pick(ctx.scene, T.items({ sides: ['AB', 'BC', 'CD', 'DA'] }));
    window.__t = { T, w };
    const v = await ctx.ask(w, { default: 'AB' });
    await ctx.play(w.reveal('DA'));
    window.__t.v = v;
  });

  // 2: pick two sides (OKAY's legs)
  beat('pick2', async (ctx) => {
    ctx.say('Which two sides?', 'Tap two sides.');
    ctx.frameNow([-4.4, -2.6, 4.4, 2.6]);
    const T = CH7.poly(ctx.scene, verts({ O: [-3.4, -1.8], K: [3.4, -1.8], A: [1.6, 1.8], Y: [-1.4, 1.8] }));
    await ctx.play(T.show());
    const w = CH7.pick(ctx.scene, T.items({ sides: ['OK', 'KA', 'AY', 'YO'] }), { need: 2, markWrong: true });
    window.__t = { T, w };
    await ctx.ask(w, { default: ['OK', 'AY'] });
    await ctx.play(w.reveal(['KA', 'YO']));
  });

  // 3: pick an angle or a point
  beat('pickAngle', async (ctx) => {
    ctx.say('Which angle?', 'Tap an angle.');
    ctx.frameNow([-5, -3.6, 5, 3.6]);
    const T = CH7.poly(ctx.scene, verts(ABCD));
    const E2 = T.point('E', T.meet('A', 'C', 'B', 'D'));
    await ctx.play(T.show(), E2.show());
    const w = CH7.pick(ctx.scene, T.items({ angles: ['A', 'B', 'C', 'D'], points: ['E'] }));
    window.__t = { T, w, E: E2 };
    await ctx.ask(w, { default: 'A' });
    await ctx.play(w.reveal('D'));
  });

  // 4: free quadrilateral with the angle readout (sum 360)
  beat('free', async (ctx) => {
    ctx.say('Reshape it.', 'Drag the corners.');
    const S = CH7.shape(ctx.scene, ABCD, { mode: 'free', bounds: [-4.8, -3.4, 4.8, 3.4], minSide: 1.2, minAngle: 20 });
    const colors = { A: GOLD, B: PINK, C: TEAL, D: LAV };
    const R = CH7.readout(ctx.scene, [
      ...['A', 'B', 'C', 'D'].map((v) => ({ id: v, label: `\\angle ${v}`, value: () => S.poly.angle(v), unit: '°', color: colors[v] })),
      { id: 'sum', label: '\\text{sum}', sum: ['A', 'B', 'C', 'D'], unit: '°', total: 360 },
      { id: 'n', text: () => `corners moved: ${Math.min(2, S.moved())} of 2` },
    ]);
    ctx.frameNow([-5, -3.6, 5, 3.6], { insets: R.inset() });
    await ctx.play(S.show(), R.show());
    window.__t = { S, R };
    await explore(ctx, S, () => S.moved() >= 2);
  });

  // 5-8: the four rule modes
  beat('para', async (ctx) => {
    ctx.say('A parallelogram.', 'Drag B and D.');
    ctx.frameNow([-4.6, -2.6, 4.6, 2.8]);
    const S = CH7.shape(ctx.scene, { A: [-3, -1.6], B: [2, -1.6], C: [3.4, 1.8], D: [-1.6, 1.8] }, { mode: 'parallelogram', bounds: [-4.4, -2.6, 4.4, 2.8], minSide: 1.5, minAngle: 25 });
    await ctx.play(S.show());
    window.__t = { S };
    await explore(ctx, S, () => S.moved() >= 2);
  });
  beat('rect', async (ctx) => {
    ctx.say('A rectangle.', 'Drag B and D.');
    ctx.frameNow([-3.8, -2.6, 4.6, 3.0]);
    const S = CH7.shape(ctx.scene, { A: [-3, -1.8], B: [3, -1.8], C: [3, 1.8], D: [-3, 1.8] }, { mode: 'rectangle', range: { B: [0, 4.2], D: [-0.4, 2.6] } });
    await ctx.play(S.show());
    window.__t = { S };
    await explore(ctx, S, () => S.moved() >= 2);
  });
  beat('hinge', async (ctx) => {
    ctx.say('A rhombus on a hinge.', 'Drag D.');
    ctx.frameNow([-3.4, -2.4, 3.8, 2.4]);
    const S = CH7.shape(ctx.scene, { A: [-2.6, -1.4], B: [0.9, -1.4], C: [2.908, 1.467], D: [-0.592, 1.467] }, { mode: 'hinge', range: { angle: [30, 150] } });
    await ctx.play(S.show());
    window.__t = { S };
    await explore(ctx, S, () => S.turned() >= 20);
  });
  beat('iso', async (ctx) => {
    ctx.say('An isosceles trapezoid.', 'Drag D.');
    ctx.frameNow([-4.2, -2.6, 4.2, 2.6]);
    const S = CH7.shape(ctx.scene, { A: [-3.2, -1.6], B: [3.2, -1.6], C: [1.8, 1.6], D: [-1.8, 1.6] }, { mode: 'isoTrapezoid', range: { x: [-2.9, -0.4], y: [0.6, 2.6] } });
    await ctx.play(S.show());
    window.__t = { S };
    await explore(ctx, S, () => S.travel() >= 1);
  });

  // 9: a free triangle (the midsegment explore)
  beat('tri', async (ctx) => {
    ctx.say('A triangle.', 'Drag the corners.');
    ctx.frameNow([-4.6, -2.6, 5.8, 3.8]);
    const S = CH7.shape(ctx.scene, { P: [-1.2, 3.2], Q: [-3.6, -1.8], R: [3.6, -1.8] }, { mode: 'free', bounds: [-4.6, -2.6, 4.6, 3.8], minSide: 1.5, minAngle: 20 });
    await ctx.play(S.show());
    window.__t = { S };
    await explore(ctx, S, () => S.moved() >= 2);
  });

  // 10-13: crossing diagonals under each lock
  const crossBeat = (id, opts, frame) => beat(id, async (ctx) => {
    ctx.say('Two diagonals.', 'Drag the dots.');
    ctx.frameNow(frame);
    const X = CH7.cross(ctx.scene, opts);
    await ctx.play(X.show());
    if (opts.sides) await ctx.play(X.showSides());
    window.__t = { X };
    await explore(ctx, X, () => X.moved() >= 2);
  });
  crossBeat('crossBisect', { at: [0.2, 0.1], locks: { bisect: true }, a: { deg: 208, ea: 3.62, ec: 3.62 }, b: { deg: 316.6, eb: 2.48, ed: 2.48 }, range: { a: [1.2, 4.2], b: [1.0, 3.2], between: [25, 155] }, sides: true }, [-4.6, -3.4, 4.6, 3.6]);
  crossBeat('crossPerp', { at: [0, 0], locks: { perp: true }, a: { deg: 180, ea: 3, ec: 3 }, b: { deg: 270, eb: 1.8, ed: 1.8 }, range: { a: [0.8, 4.0], b: [0.8, 2.6] }, sides: true }, [-4.4, -3, 4.4, 3]);
  crossBeat('crossEqual', { at: [0, 0], locks: { bisect: true, equal: true }, a: { deg: 20, ea: 2.5 }, b: { deg: 130, eb: 2.5 }, range: { a: [1, 3.5], b: [1, 3.5], between: [30, 150] }, sides: true }, [-4, -3.6, 4, 3.6]);
  crossBeat('crossAll', { at: [0, 0], locks: { bisect: true, perp: true, equal: true }, a: { deg: 30, ea: 2.2 }, b: { eb: 2.2 }, range: { a: [1, 3], b: [1, 3] }, sides: { color: GOLD } }, [-3.6, -3.6, 3.6, 3.6]);

  // 14: the family diagram, all regions, with a choice
  beat('family', async (ctx) => {
    ctx.say('Where does it go?', 'Tap a region.');
    const F = CH7.family(ctx.scene);
    ctx.frameNow(F.region());
    await ctx.play(F.show());
    const w = F.choice({ ids: ['quad', 'para', 'rect', 'rhom', 'square', 'trap', 'iso'], markWrong: true });
    window.__t = { F, w };
    await ctx.ask(w, { default: 'quad' });
    await ctx.play(w.reveal('square'));
  });

  // 15: the family without the trapezoid circles
  beat('familyNoTrap', async (ctx) => {
    ctx.say('Where does it go?', 'Tap a region.');
    const F = CH7.family(ctx.scene, { show: ['quad', 'para', 'rect', 'rhom', 'square'] });
    ctx.frameNow(F.region());
    await ctx.play(F.show());
    const w = F.choice({ ids: ['quad', 'para', 'rect', 'rhom', 'square'] });
    window.__t = { F, w };
    await ctx.ask(w, { default: 'para' });
    await ctx.play(w.reveal('quad'));
  });

  // 16: a theorem card over a figure, with a readout
  beat('card', async (ctx) => {
    ctx.say('A theorem.', 'Read it.');
    const C = CH7.card(ctx.scene, { name: 'Rectangle Diagonals Theorem', text: 'The diagonals of a rectangle are equal: $AC = DB$.' });
    const T = CH7.poly(ctx.scene, verts({ A: [-3, -1.8], B: [3, -1.8], C: [3, 1.8], D: [-3, 1.8] }));
    const R = CH7.readout(ctx.scene, [{ id: 'AC', label: 'AC', value: () => T.length('A', 'C'), color: VIOLET }, { id: 'DB', label: 'DB', value: () => T.length('D', 'B') }], { place: 'top', offset: C.inset().top });
    ctx.frameNow(T.region(), { insets: R.inset() });   // R.inset().top already counts the card (R sits at offset C.inset().top)
    await ctx.play(T.show(), C.show(), R.show());
    window.__t = { C, T, R };
  });

  // 17: keeps the previous beat's picture (the replayed picture)
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // 18: an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6.6, -6.4, 6.6, 4.6]); });

  window.LESSON = { title: 'Chapter 7 Fixture', beats };
})();
