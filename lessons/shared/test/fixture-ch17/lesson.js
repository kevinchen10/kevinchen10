// One beat per Chapter 17 figure, with the numbers the Chapter 17 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', LAV = '#c7b8f5';
  window.__ev = [];

  // the whole plane: grid, numbered axes, quadrant numerals, A(3, 4) with colored coordinates and B(−5, 2)
  beat('plane', async (ctx) => {
    ctx.say('The plane.', 'Look.');
    const pl = CH17.plane(ctx.scene, { x: [-6, 6], y: [-5, 5], grid: true, quadrants: true });
    ctx.frameNow(pl.region());
    const A = pl.point('A', [3, 4], { coords: true, xColor: GOLD, yColor: PINK });
    const B = pl.point('B', [-5, 2], { coords: true });
    const C = pl.point('P₁', [-3, -2], { coords: '(x_1,\\ y_1)', color: TEAL });
    await ctx.play(pl.show());
    await ctx.play(A.show(), B.show(), C.show());
    window.__t = { pl, A, B, C };
  });

  // the replayed picture: this beat keeps the previous beat's figure
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // the x-axis alone, then a copy of it swings up into the y-axis
  beat('swing', async (ctx) => {
    ctx.say('Swing.', 'Watch.');
    const pl = CH17.plane(ctx.scene, { x: [-6, 6], y: [-5, 5] });
    ctx.frameNow(pl.region());
    await ctx.play(pl.show({ parts: ['x', 'ticks', 'numbers'] }));
    await ctx.play(pl.swingY());
    await ctx.play(pl.show({ parts: ['names', 'origin'] }));
    window.__t = { pl };
  });

  // a point on a handle, its drops to both axes with values and foot names
  beat('drops', async (ctx) => {
    ctx.say('Drop.', 'Drag P.');
    const pl = CH17.plane(ctx.scene, { x: [-6, 6], y: [-5, 5], grid: true });
    ctx.frameNow(pl.region());
    await ctx.play(pl.show());
    const h = CH10.handle(ctx.scene, [2, 3], { id: 'P', bounds: [-5, -4, 5, 4], snap: 1 });
    const P = pl.point('P', h.p, { coords: true, xColor: GOLD, yColor: PINK });
    const dr = pl.drops(P, { colorX: GOLD, colorY: PINK, values: true, footNames: { x: 'E', y: 'G' } });
    await ctx.play(P.show(), dr.show());
    h.on('release', (e) => { __ev.push(['release', e.p]); ctx.poke(); });
    window.__t = { pl, h, P, dr };
    if (ctx.store.saved) { h.setDraft(ctx.store.saved); h.lock(); return; }
    await ctx.explore({ done: () => h.releases.length >= 1 });
    ctx.store.saved = h.p();
  });

  // run and rise between two handles, with a live slope readout
  beat('legs', async (ctx) => {
    ctx.say('Legs.', 'Drag Q.');
    const pl = CH17.plane(ctx.scene, { x: [-6, 6], y: [-5, 5], grid: true });
    const hp = CH10.handle(ctx.scene, [-3, -1], { id: 'p', label: 'A', bounds: [-5, -4, 5, 4], snap: 1 });
    const hq = CH10.handle(ctx.scene, [1, 2], { id: 'q', label: 'B', bounds: [-5, -4, 5, 4], snap: 1 });
    const lg = CH17.legs(ctx.scene, hp.p, hq.p, { colorRun: GOLD, colorRise: PINK, labels: { run: 'value', rise: 'value' }, arrows: true });
    const rd = CH10.readout(ctx.scene, [{ id: 'm', tex: 'm', value: () => { try { return CH17.slope(hp.p(), hq.p()).tex; } catch (e) { return '?'; } }, color: TEAL }]);
    ctx.frameNow(pl.region(), { insets: rd.inset() });
    await ctx.play(pl.show(), lg.show(), rd.show());
    for (const x of [hp, hq]) x.on('release', () => ctx.poke());
    window.__t = { pl, hp, hq, lg, rd };
    await ctx.explore({ done: () => hq.releases.length + hp.releases.length >= 1 });
  });

  // a point guess on the plane (tap to place)
  beat('guess', async (ctx) => {
    ctx.say('Plot it.', 'Tap where the point goes.');
    const pl = CH17.plane(ctx.scene, { x: [-6, 6], y: [-5, 5], grid: true });
    ctx.frameNow(pl.region());
    await ctx.play(pl.show());
    const g = CH8.pointGuess(ctx.scene, { bounds: [-6, -5, 6, 5], snap: 1 });
    window.__t = { pl, g };
    await ctx.ask(g, { default: [0, 0] });
  });

  // a first-quadrant plane (no half-axes at O) and a line through two handles
  beat('line', async (ctx) => {
    ctx.say('A line.', 'Drag the points.');
    const pl = CH17.plane(ctx.scene, { x: [0, 16], y: [0, 11], ticks: { every: 1, label: 5 }, origin: 'O' });
    ctx.frameNow(pl.region());
    await ctx.play(pl.show());
    const ha = CH10.handle(ctx.scene, [0, 7], { id: 'a', bounds: [0, 0, 16, 11], snap: 1 });
    const hb = CH10.handle(ctx.scene, [15, 10], { id: 'b', bounds: [0, 0, 16, 11], snap: 1 });
    const ln = pl.line(ha.p, hb.p, { color: LAV, name: 'ℓ' });
    await ctx.play(ln.show());
    for (const x of [ha, hb]) x.on('release', () => ctx.poke());
    window.__t = { pl, ha, hb, ln };
    await ctx.explore({ done: () => ha.releases.length + hb.releases.length >= 1 });
  });

  // an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-7, -6, 7, 6]); });

  window.LESSON = { title: 'Chapter 17 Fixture', beats };
})();
