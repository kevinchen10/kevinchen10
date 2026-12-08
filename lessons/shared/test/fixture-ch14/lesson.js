// One beat per Chapter 14 widget: the browser tests jump to a beat with player.goTo(i) and drive it with real mouse and touch
// input. Handles are left on window.__t for the tests to inspect; every beat ends in an explore, so it stays on screen.
(function () {
  const C = CH14.COLORS;
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  window.__on = [];
  window.__rel = [];
  const hold = (ctx) => ctx.explore({ done: () => false });

  beat('ngon', async (ctx) => {
    ctx.say('A regular pentagon with its parts.', 'Watch the pentagon.');
    const ng = CH14.ngon(ctx.scene, { n: 5, r: 3.5, circle: true, center: true, radii: 'all', apothem: 0, central: [0], names: ['A', 'B', 'C', 'D', 'E'],
      centralLabel: (n) => `\\tfrac{360^\\circ}{${n}}` });
    ctx.frameNow(ng.region());
    await ctx.play(ng.show());
    window.__t = { ng };
    await hold(ctx);
  });

  // a slider through numbers of sides; what the explore keeps across rebuilds lives in ctx.store
  beat('slider', async (ctx) => {
    ctx.say('Slide to give the polygon more sides.', 'Tap a stop or drag the white handle.');
    const st = ctx.store;
    st.seen = st.seen || [];
    const ng = CH14.ngon(ctx.scene, { n: 3, r: 3.5, circle: true, center: true, radii: 'all', central: 'all' });
    const sl = CH14.slider(ctx.scene, { id: 'n', values: [3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24], start: 3 });
    if (st.n) { sl.setDraft(st.n); ng.setN(st.n); }
    ctx.frameNow(ng.region(), { insets: sl.inset() });
    await ctx.play(ng.show({ runTime: 0.4 }), sl.show({ runTime: 0.3 }));
    sl.on(({ value }) => { window.__on.push(value); st.n = value; if (!st.seen.includes(value)) st.seen.push(value); ctx.scene.play(ng.toN(value)); ctx.poke(); });
    sl.onRelease(({ value }) => { window.__rel.push(value); });
    window.__t = { ng, sl };
    await ctx.explore({ done: () => st.seen.length >= 3 });
  });

  beat('arrows', async (ctx) => {
    ctx.say('Step through the terms.', 'Use the arrows.');
    const sl = CH14.slider(ctx.scene, { id: 'k', values: Array.from({ length: 30 }, (_, i) => i + 1), start: 1, arrows: true });
    ctx.frameNow([-4, -3, 4, 3], { insets: sl.inset() });
    await ctx.play(sl.show({ runTime: 0.3 }));
    sl.on(({ value }) => { window.__on.push(value); });
    window.__t = { sl };
    await hold(ctx);
  });

  beat('log', async (ctx) => {
    ctx.say('Many more sides.', 'Tap a stop.');
    const ng = CH14.ngon(ctx.scene, { n: 3, r: 3.4, circle: { color: C.GRAY, dash: '6 5' } });
    const sl = CH14.slider(ctx.scene, { id: 'n', values: [3, 6, 12, 24, 100, 1000, 10000], start: 3, log: true, place: 'top' });
    ctx.frameNow(ng.region(), { insets: sl.inset() });
    await ctx.play(ng.show({ runTime: 0.4 }), sl.show({ runTime: 0.3 }));
    sl.on(({ value }) => { window.__on.push(value); ctx.scene.play(ng.toN(value)); });
    window.__t = { ng, sl };
    await hold(ctx);
  });

  beat('table', async (ctx) => {
    ctx.say('The perimeters, row by row.', 'Watch the table fill.');
    const ng = CH14.ngon(ctx.scene, { n: 5, r: 3.4, circle: true, center: true });
    const tb = CH14.table(ctx.scene, { title: '\\rho = 2Nr', reserve: 5, cols: [
      { id: 'n', head: 'n' },
      { id: 'half', head: '\\tfrac{180^\\circ}{n}', color: C.LAVENDER, fmt: (v) => CH14.fmt(v, 1) + '°' },
      { id: 'N', head: 'N', fmt: (v) => CH14.fmt(v, 4) },
      { id: 'rho', head: '\\rho', color: C.PINK, fmt: (v) => CH14.fmt(v, 2) },
    ], narrowCols: ['n', 'N', 'rho'] });
    ctx.frameNow(ng.region(), { insets: tb.inset() });
    await ctx.play(ng.show({ runTime: 0.4 }), tb.show());
    const row = (n) => ({ n, half: 180 / n, N: CH14.N(n), rho: CH14.perimeter(n, 10) });
    await ctx.play(tb.addRow(row(5)));
    await ctx.play(tb.addRow(row(10)), ng.toN(10));
    await ctx.play(tb.note(0, '+3.02', { color: C.PINK }));
    await ctx.play(tb.limitLine('N', '\\pi = 3.14159\\ldots'));
    await ctx.play(tb.highlight(1));
    window.__t = { ng, tb, row };
    await hold(ctx);
  });

  beat('turtle', async (ctx) => {
    ctx.say('The turtle walks a pentagon.', 'Watch the turtle.');
    const tu = CH14.turtle(ctx.scene, { at: [-2.25, -3], heading: 0 });
    ctx.frameNow([-5, -4, 5, 4.2]);
    await ctx.play(tu.show({ runTime: 0.4 }));
    await ctx.play(tu.run([['fd', 10], ['lt', 72]], { repeat: 5, speed: 30, turn: { runTime: 0.1 } }));
    window.__t = { tu };
    await hold(ctx);
  });

  // the HUD parts together: on a wide stage the table right, the equations left, the card on top and the slider at the bottom;
  // on a narrow one the card and then the table on top, the equations and then the slider at the bottom
  beat('fit', async (ctx) => {
    ctx.say('Everything at once.', 'Look.');
    const n = ctx.narrow;
    const card = CH8.card(ctx.scene, { title: 'Regular Polygon Perimeter Theorem', text: 'The perimeter of a regular polygon is $\\rho = 2Nr$.', place: 'top', width: n ? null : 260 });
    const tb = CH14.table(ctx.scene, { cols: [{ id: 'n', head: 'n' }, { id: 'N', head: 'N', fmt: (v) => CH14.fmt(v, 4) }], reserve: 4, insets: n ? card.inset() : null });
    const eqs = CH8.eqs(ctx.scene, { place: n ? 'bottom' : 'left', width: n ? null : 240 });
    eqs.add('a', '\\rho = 2Nr').add('b', 'N = n \\sin\\tfrac{180^\\circ}{n}');
    const sl = CH14.slider(ctx.scene, { id: 'n', values: [5, 10, 20, 40], start: 5, insets: n ? eqs.inset() : null });
    await ctx.play(card.show(), eqs.show(), sl.show({ runTime: 0.3 }), tb.show());
    await ctx.play(tb.addRow({ n: 5, N: CH14.N(5) }), tb.addRow({ n: 10, N: CH14.N(10) }), tb.addRow({ n: 20, N: CH14.N(20) }), tb.addRow({ n: 40, N: CH14.N(40) }));
    window.__t = { card, tb, eqs, sl };
    await hold(ctx);
  });

  window.LESSON = { title: 'Chapter 14 Fixture', beats };
})();
