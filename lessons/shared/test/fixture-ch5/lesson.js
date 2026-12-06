// One beat per Chapter 5 figure, with the numbers the Chapter 5 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Handles are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  window.__rel = [];
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', PERI = '#8f9ff0';

  // the exterior-angle proof figure: C follows a W.dragPoint; M, P, D, E, N, Q are added to the triangle
  beat('tri', async (ctx) => {
    ctx.say('A triangle.', 'Drag C.');
    ctx.frameNow([-5.5, -5.2, 6.5, 5.4]);
    let Cv = [-2, 4.4];
    const T = CH5.tri(ctx.scene, [{ id: 'A', p: [-4.5, 0] }, { id: 'B', p: [1.5, 0] }, { id: 'C', p: () => Cv }], { sides: { CA: { label: 'length', color: GOLD } } });
    const mid = () => { const c = T.p('C'), b = T.p('B'); return [(c[0] + b[0]) / 2, (c[1] + b[1]) / 2]; };
    const M = T.point('M', mid);
    const P = T.point('P', () => { const m = mid(), a = T.p('A'); return [2 * m[0] - a[0], 2 * m[1] - a[1]]; });
    const AP = T.seg('A', 'P', { color: PERI });
    const D = T.extend('B', 'A', 4, { name: 'D' });
    const E2 = T.extend('B', 'C', 3.5, { name: 'E' });
    const tk1 = CH5.ticks(ctx.scene, () => T.p('C'), () => T.p('M'), 1);
    const tk2 = CH5.ticks(ctx.scene, () => T.p('M'), () => T.p('B'), 1);
    const tk3 = CH5.ticks(ctx.scene, () => T.p('A'), () => T.p('M'), 2);
    const aA = T.mark('A', { color: GOLD, label: 'measure' });
    const aX = T.markAt('B', 'C', 'D', { color: PINK, rpx: 30 });
    await ctx.play(T.show());
    await ctx.play(M.show(), P.show(), AP.show(), D.show(), E2.show(), tk1.show(), tk2.show(), tk3.show());
    await ctx.play(aA.show(), aX.show());
    const dp = W.dragPoint(ctx.scene, Cv, { bounds: [-5, 1, 5, 5.2], label: 'Drag C', onRelease: (v) => { window.__rel.push(v); ctx.poke(); } });
    dp.on((v) => { Cv = v; ctx.poke(); });
    window.__t = { T, M, P, D, E: E2, AP, tk1, tk2, tk3, aA, aX, dp };
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  // the unequal-sides proof: CA swung onto CB
  beat('compass3', async (ctx) => {
    ctx.say('Swing CA onto CB.', 'Watch.');
    ctx.frameNow([-4.4, -0.9, 5, 4.3]);
    const T = CH5.tri(ctx.scene, [{ id: 'A', p: [-3.5, 0] }, { id: 'B', p: [4, 0] }, { id: 'C', p: [-2, 3.4] }], { sides: { BC: { color: GOLD }, CA: { color: PERI } } });
    await ctx.play(T.show());
    const K = CH5.compass(ctx.scene, T.p('C'), T.length('C', 'A'), { from: T.p('A'), to: T.p('B') });
    await ctx.play(K.swing());
    const D = T.point('D', K.tip());
    const AD = T.seg('A', 'D');
    const tk = [CH5.ticks(ctx.scene, T.p('C'), T.p('A'), 1), CH5.ticks(ctx.scene, T.p('C'), D.p(), 1)];
    await ctx.play(D.show(), AD.show(), ...tk.map((t) => t.show()));
    window.__t = { T, K, D, AD, tk };
  });

  // the triangle inequality proof: BC swung onto AB extended
  beat('compass4', async (ctx) => {
    ctx.say('Swing BC onto AB extended.', 'Watch.');
    ctx.frameNow([-5, -1.2, 5, 7.6]);
    const T = CH5.tri(ctx.scene, [{ id: 'A', p: [-4, 0] }, { id: 'C', p: [4, 0] }, { id: 'B', p: [-1.2, 2.8] }]);
    await ctx.play(T.show());
    const K = CH5.compass(ctx.scene, T.p('B'), T.length('B', 'C'), { from: T.p('C'), to: 45, keepArm: false });
    const arc = K.trailArc({ sweep: 20 });
    await ctx.play(K.swing());
    await ctx.play(arc.show());
    const ext = T.extend('B', 'A', 5.906, { name: 'D' });
    const exact = T.extend('B', 'A', T.length('B', 'C'), { id: 'Dx', name: '' });
    await ctx.play(ext.show());
    const tk = [CH5.ticks(ctx.scene, T.p('B'), T.p('C'), 1), CH5.ticks(ctx.scene, T.p('B'), T.p('D'), 1)];
    await ctx.play(...tk.map((t) => t.show()));
    window.__t = { T, K, ext, exact, arc, tk };
  });

  const builder = (id, P, Q, rP, rQ, names) => beat(id, async (ctx) => {
    ctx.say(`Build ${names.P}${names.X}${names.Q}.`, 'Watch.');
    ctx.frameNow([-4.8, -1.4, 4.8, 3.4]);
    const b = CH5.build(ctx.scene, P, Q, rP, rQ, { names, colors: [WHITE_, GOLD, PINK] });
    window.__t = { b };
    await ctx.play(b.show());
  });
  const WHITE_ = '#FFFFFF';
  builder('ale', [-2.5, 0], [2.5, 0], 4, 3, { P: 'A', Q: 'E', X: 'L' });
  builder('ted', [-3.5, 0], [3.5, 0], 4, 4, { P: 'T', Q: 'E', X: 'D' });
  builder('roy', [-3.5, 0], [3.5, 0], 3, 4, { P: 'R', Q: 'Y', X: 'O' });
  builder('ken', [-4, 0], [4, 0], 2, 5, { P: 'K', Q: 'E', X: 'N' });

  // the replayed picture: this beat keeps the previous beat's figure
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // taps on a figure: W.choice over three sides and one angle mark
  beat('choice', async (ctx) => {
    ctx.say('Which side is longest?', 'Tap a side.');
    ctx.frameNow([-3.6, -1, 3.6, 3.4]);
    const T = CH5.tri(ctx.scene, [{ id: 'A', p: [-2.5, 0] }, { id: 'L', p: [0.7, 2.4] }, { id: 'E', p: [2.5, 0] }]);
    await ctx.play(T.show());
    const mL = T.mark('L', { color: TEAL });
    await ctx.play(mL.show());
    const band = (S, id) => {
      const m = new E.PathMob(S.ends(), { stroke: '#000000', strokeOpacity: 0, width: 30, hit: 'stroke', z: 30, attrs: { 'data-side': id } });
      m.addUpdater(() => { m.pts = S.ends(); });
      return m;
    };
    const items = [['AL', 'A', 'L'], ['LE', 'L', 'E'], ['AE', 'A', 'E']].map(([id, a, b]) => ({ id, mob: T.seg(a, b).line, hit: band(T.seg(a, b), id), label: 'Side ' + id }));
    const dot = new E.Dot(mL.mid(0.7), { r: 20, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, z: 31, attrs: { 'data-angle': 'L' } });
    items.push({ id: 'L', mob: mL, hit: dot, label: 'Angle L' });
    const w = W.choice(ctx.scene, items);
    window.__t = { T, mL, w };
    await ctx.ask(w, { default: 'AE' });
  });

  // an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -6, 7, 8]); });

  window.LESSON = { title: 'Chapter 5 Fixture', beats };
})();
