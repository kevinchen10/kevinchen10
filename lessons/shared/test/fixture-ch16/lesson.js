// One beat per Chapter 16 figure, with the numbers the Chapter 16 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', LAV = '#c7b8f5';
  const { ll } = CH16;
  window.__ev = [];

  // the sphere: the equator, a point, the triangle with two right angles, a plane, an axis; a handle rides the equator
  beat('sphere', async (ctx) => {
    ctx.say('A sphere.', 'Drag the point along the equator.');
    const sp = CH16.sphere(ctx.scene, { at: [0, 0], R: 3, yaw: 0, pitch: 20 });
    const l = sp.great('l', [0, 0, 1], { color: TEAL });
    const tri = sp.poly('tri', [ll(0, -30), ll(0, 30), ll(90, 0)], { color: GOLD, fill: GOLD, names: ['A', 'B', 'P'] });
    const mA = tri.mark(0, { color: PINK }), mB = tri.mark(1, { color: PINK }), mP = tri.mark(2, { color: LAV, label: 'measure' });
    const pt = sp.point('Q', ll(40, 20), { name: 'Q' });
    const back = sp.point('X', ll(10, 160), { name: 'X' });
    const ax = sp.axis('ax', [0, 0, 1]);
    const lab = sp.label('o', [0, 0, 0], 'O', { dir: 200 });
    const rd = CH10.readout(ctx.scene, [{ id: 'sum', tex: '\\text{sum}', value: () => tri.sum(), unit: '°', dp: 1, color: GOLD }]);
    ctx.frameNow(sp.region(0.5), { insets: rd.inset() });
    await ctx.play(sp.show(), rd.show());
    const track = sp.onGreat([0, 0, 1], { from: -20, to: 50 });
    const h = CH10.handle(ctx.scene, sp.at(ll(0, 10))(), { id: 'g', label: 'G', project: track, value: (p) => track.param(p) });
    sp.spot('a', ll(0, 0)); sp.spot('b', ll(0, 40));
    h.on('release', (e) => { __ev.push(['release', e.value]); ctx.poke(); });
    window.__t = { sp, l, tri, mA, mB, mP, pt, back, ax, lab, rd, h, track };
    if (ctx.store.saved) { h.setDraft(ctx.store.saved); }
    await ctx.explore({ done: () => h.releases.length >= 1 });
    ctx.store.saved = h.p();
  });

  // a biperpendicular quadrilateral whose right leg the learner stretches: the summit angles follow
  beat('quad', async (ctx) => {
    ctx.say('Stretch a leg.', 'Drag C up or down.');
    const B = [3, -1.5];
    const seg = CH10.onSegment([3, 0], [3, 4], { snapT: 0.125 });
    let hB = () => 3;
    const q = CH16.quad(ctx.scene, { A: [-3, -1.5], B, hA: 3, hB: () => hB(), measures: 'measure', colors: { legB: GOLD, angleD: PINK, angleC: TEAL } });
    const rd = CH10.readout(ctx.scene, [
      { id: 'd', tex: '\\angle D', value: () => q.angle('D'), unit: '°', dp: 1, color: PINK },
      { id: 'c', tex: '\\angle C', value: () => q.angle('C'), unit: '°', dp: 1, color: TEAL },
    ]);
    ctx.frameNow([-4, -2.4, 4, 4.6], { insets: rd.inset() });
    await ctx.play(q.show(), rd.show());
    const h = CH10.handle(ctx.scene, q.p('C')(), { id: 'C', project: seg, value: (p) => p[1] - B[1] });
    hB = () => h.value();
    h.on('release', () => ctx.poke());
    window.__t = { q, rd, h };
    if (ctx.store.saved) { h.setDraft(ctx.store.saved); h.lock(); }
    await ctx.explore({ done: () => h.releases.length >= 1 });
    ctx.store.saved = h.p();
  });

  // the three cases: summits bowed 0, +0.08 and -0.08; a bowed segment with ticks; a shaded half and the midline
  beat('bow', async (ctx) => {
    ctx.say('Three summits.', 'Look.');
    const mk = (x, b, kind) => CH16.quad(ctx.scene, { A: [x - 1.6, -1], B: [x + 1.6, -1], hA: 2.2, hB: 2.2, bow: b, measures: kind, names: { A: '', B: '', C: '', D: '' }, colors: { summit: GOLD } });
    const q0 = mk(-4, 0, 'kind'), q1 = mk(0, 0.08, 'kind'), q2 = mk(4, -0.08, 'kind');
    const ml = q1.midline({ color: LAV });
    const bw = CH16.bow(ctx.scene, [-3, -2.6], [3, -2.6], { bow: 0.08, color: PINK, ticks: 2, label: 'a' });
    ctx.frameNow([-6.2, -3.4, 6.2, 2]);
    await ctx.play(q0.show(), q1.show(), q2.show(), bw.show());
    await ctx.play(ml.show(), q1.shade(TEAL, { half: 'left' }));
    window.__t = { q0, q1, q2, ml, bw };
  });

  // the midsegment construction of 16.3, stage by stage, with its six angles
  beat('midfig', async (ctx) => {
    ctx.say('The construction.', 'Watch.');
    const m = CH16.midfig(ctx.scene, { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06, colors: { de: GOLD, bc: PINK, fh: GOLD, ag: TEAL, legs: LAV } });
    ctx.frameNow(m.region(0.6));
    for (const s of ['tri', 'mid', 'foot', 'ends', 'legs', 'quad']) await ctx.play(m.stage(s, { runTime: 0.3 }));
    const marks = [1, 2, 3, 4, 5, 6].map((n) => m.angle(n, { color: n < 4 ? PINK : TEAL }));
    await ctx.play(marks.map((a) => a.show()));
    window.__t = { m, marks };
  });

  // the comparison table with a readout and a question on the same stage
  beat('table', async (ctx) => {
    ctx.say('Three geometries.', 'Pick one.');
    const rd = CH10.readout(ctx.scene, [{ id: 'a', tex: '\\angle A', value: 90, unit: '°' }, { id: 'b', tex: '\\angle B', value: 90, unit: '°' }], { place: 'top' });
    const opts = W.options(ctx.scene, [{ id: 'e', text: 'Euclidean' }, { id: 'l', text: 'Lobachevskian' }, { id: 'r', text: 'Riemannian' }]);
    const tb = CH16.table(ctx.scene, {
      cols: ['Euclidean', 'Lobachevskian', 'Riemannian'],
      rows: [
        { id: 'par', label: 'parallels through a point off a line', cells: ['\\text{exactly one}', '\\text{more than one}', '\\text{none}'] },
        { id: 'sum', label: 'summit angles of a Saccheri quadrilateral', cells: ['\\text{right}', '\\text{acute}', null] },
        { id: 'tri', label: 'angle sum of a triangle', cells: ['180^{\\circ}', '< 180^{\\circ}', '> 180^{\\circ}'] },
      ],
      offset: { top: () => rd.inset().top || 0, bottom: () => opts.inset().bottom || 0 },
    });
    await ctx.play(rd.show(), tb.show(), opts.show());
    window.__t = { rd, opts, tb };
    await ctx.ask(opts, { default: 'l' });
  });

  // an empty stage for the instant-replay and number tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -4, 6, 4]); });

  window.LESSON = { title: 'Chapter 16 Fixture', beats };
})();
