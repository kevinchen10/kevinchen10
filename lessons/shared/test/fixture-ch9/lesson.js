// One beat per Chapter 9 builder, with numbers the Chapter 9 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', LAV = '#b39ddb';
  window.__rel = [];

  // a triangle region with its live area, then a rigid motion and a reshaping (replayed by the next beat)
  beat('region', async (ctx) => {
    ctx.say('A region.', 'Look.');
    ctx.frameNow([-6, -4.5, 6, 4.5]);
    const R = CH9.region(ctx.scene, [[-3, -2], [1, -2], [-1, 1.5]], { color: TEAL, label: 'area' });
    window.__t = { R };
    await ctx.play(R.show());
  });
  beat('regionMove', async (ctx) => {
    ctx.say('It moves.', 'Watch.');
    ctx.frameNow([-6, -4.5, 6, 4.5]);
    const R = CH9.region(ctx.scene, [[-3, -2], [1, -2], [-1, 1.5]], { color: TEAL, label: 'area' });
    const K = R.copy({ color: LAV, label: '' });
    window.__t = { R, K };
    await ctx.play(R.show());
    await ctx.play(K.show());
    await ctx.play(K.isometry({ flip: [[1, -2], [-1, 1.5]], turn: 30, shift: [0.5, 0.5] }));
    await ctx.play(R.moveTo([[-4, -3], [0, -3], [-2, 0.5]]), R.fill(GOLD, { opacity: 0.4 }));
  });
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // unit squares: 7.5 by 7.5 counted cell by cell, 8 by 5 counted row by row
  beat('grid75', async (ctx) => {
    ctx.say('Count the squares.', 'Watch.');
    ctx.frameNow([-4.5, -4.5, 4.5, 5]);
    const g = CH9.grid(ctx.scene, [-3.75, -3.75], [1, 0], [0, 1], 7.5, 7.5, { fill: TEAL, counter: { place: 'world', at: [0, 4.4] }, order: 'cell' });
    window.__t = { g };
    await ctx.play(g.showLines({ runTime: 0.5 }));
    await ctx.play(g.fill({ lag: 0.01 }));
  });
  beat('grid85', async (ctx) => {
    ctx.say('Count by rows.', 'Watch.');
    ctx.frameNow([-5, -3.5, 5, 3.5]);
    const g = CH9.grid(ctx.scene, [-4, -2.5], [1, 0], [0, 1], 8, 5, { fill: GOLD });
    window.__t = { g };
    await ctx.play(g.showLines({ runTime: 0.5 }));
  });

  // the altitude of an obtuse triangle from a corner the learner drags
  beat('alt', async (ctx) => {
    ctx.say('Drag the top corner.', 'Drag C.');
    ctx.frameNow([-4, -3.5, 5, 3]);
    const hC = CH9.handle(ctx.scene, [3.5, 2], { id: 'C', label: 'Drag C', bounds: [-3.5, -1, 4.5, 2.5], onRelease: () => ctx.poke() });
    const T = CH5.tri(ctx.scene, [{ id: 'A', p: [-3, -2] }, { id: 'B', p: [1.5, -2] }, { id: 'C', p: () => hC.p() }]);
    const alt = CH9.altitude(ctx.scene, () => hC.p(), [-3, -2], [1.5, -2], { color: PINK, foot: { name: 'D', dot: true }, label: 'length' });
    hC.on(() => ctx.poke());
    window.__t = { T, alt, hC };
    await ctx.play(T.show());
    await ctx.play(alt.show());
    await ctx.explore({ done: () => hC.releases.length >= 1 });
  });

  // handles: one kept on a slanted line, one snapped to halves
  beat('handle', async (ctx) => {
    ctx.say('Drag the points.', 'Drag both points.');
    ctx.frameNow([-5, -4, 5, 3.5]);
    const line = E.Line([-4, -1.5], [4, 2.5], { stroke: '#888888', width: 1.5, dash: '6 5' });
    ctx.scene.add(line);
    const hA = CH9.handle(ctx.scene, [0, 0.5], { id: 'A', label: 'Drag A along the dashed line', project: CH9.onLine([-4, -1.5], [4, 2.5]), onRelease: (v) => { window.__rel.push(v); ctx.poke(); } });
    const hB = CH9.handle(ctx.scene, [-2, -3], { id: 'B', label: 'Drag B', snap: 0.5, bounds: [-4.5, -3.5, 4.5, -2], valueText: (q) => `x ${q[0]}` });
    const hR = CH9.handle(ctx.scene, [3, -3], { id: 'R', label: 'Drag R round the circle', project: CH9.onCircle([2.5, -2.5], 1, { from: -90, to: 90 }) });
    const hF = CH9.handle(ctx.scene, [-3.5, 2.5], { id: 'F', label: 'Drag F' });
    window.__t = { hA, hB, hR, hF };
    await ctx.explore({ done: () => hA.releases.length >= 3 });
  });

  // live readout: a squared length that follows a handle, a fixed one stacked after it, and their sum
  beat('readout', async (ctx) => {
    ctx.say('Watch the bars.', 'Drag P.');
    const hP = CH9.handle(ctx.scene, [3, 0], { id: 'P', label: 'Drag P along the line', project: CH9.onLine([0, 0], [5, 0]) });
    const ro = CH9.readout(ctx.scene, [
      { id: 'a', tex: 'a^2', value: () => hP.p()[0] ** 2, color: GOLD, bar: { max: 40 }, max: 40 },
      { id: 'b', tex: 'b^2', value: () => 9, color: PINK, bar: true, stack: 'a' },
      { id: 'c', tex: 'c^2', value: () => hP.p()[0] ** 2 + 9, color: TEAL, bar: { max: 40 } },
      { id: 'n', tex: '\\alpha\\triangle ABC', value: () => 6, color: LAV, text: false, bar: { max: 12 } },
    ], { title: 'Squares' });
    ctx.frameNow([-0.5, -1, 5.5, 1], { insets: ro.inset() });
    const seg = E.Line([0, 0], [5, 0], { stroke: '#888888', width: 1.5 });
    ctx.scene.add(seg);
    window.__t = { ro, hP };
    await ctx.play(ro.show());
    await ctx.explore({ done: () => hP.releases.length >= 1 });
  });

  // a column of equation lines and a rewrite whose 25 flies in from the figure
  beat('eqs', async (ctx) => {
    ctx.say('Write it down.', 'Watch.');
    const q = CH9.eqs(ctx.scene);
    ctx.frameNow([-3, -2, 3, 2], { insets: q.inset() });
    const sq = new E.Label('25', { at: [0, 0], size: 26, color: TEAL });
    ctx.scene.add(sq);
    const l1 = q.add('a^2 + b^2 = c^2', { id: 'pyth' });
    await ctx.play(l1.anim);
    const l2 = q.add('9 + 16 = c^2', { id: 'nums' });
    await ctx.play(l2.anim);
    window.__t = { q, sq };
    await ctx.play(q.replace('nums', '25 = c^2', { extra: [sq] }));
  });

  // a statement card
  beat('card', async (ctx) => {
    ctx.say('Read the card.', 'Read it aloud.');
    const c = CH9.card(ctx.scene, { name: 'The Pythagorean Theorem', text: 'In a right triangle, the square of the hypotenuse is equal to the sum of the squares of the legs: $a^2 + b^2 = c^2$ (a).' });
    ctx.frameNow([-3, -2, 3, 2], { insets: c.inset() });
    window.__t = { c };
    await ctx.play(c.show());
    await ctx.play(c.highlight('hypotenuse', TEAL));
  });

  // an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -6, 7, 8]); });

  window.LESSON = { title: 'Chapter 9 Fixture', beats };
})();
