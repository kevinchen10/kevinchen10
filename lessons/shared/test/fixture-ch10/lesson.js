// One beat per Chapter 10 figure, with the numbers the Chapter 10 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', VIOLET = '#b28fe8', LAV = '#c7b8f5';
  window.__ev = [];

  // two similar pentagons: ABCDE and its image at scale 1.5, turned 160 degrees, moved by (9.6, 3.2)
  beat('poly', async (ctx) => {
    ctx.say('Two pentagons.', 'Look.');
    const P0 = [[0, 0], [3.0, 0.9], [2.9, 2.3], [1.6, 3.0], [0.5, 2.2]];
    ctx.frameNow([-0.8, -1.2, 10.6, 4.4]);
    const small = CH10.poly(ctx.scene, ['A', 'B', 'C', 'D', 'E'].map((id, i) => ({ id, p: P0[i] })), { color: PINK, fill: PINK, sides: { AB: { label: 'AB', ticks: 1 }, EA: { color: TEAL } } });
    const s = CH10.sim([0, 0], [3.0, 0.9], [9.6, 3.2], [4.91, 3.471]);
    const big = CH10.poly(ctx.scene, ['H', 'I', 'J', 'F', 'G'].map((id, i) => ({ id, p: s.map(P0[i]), dot: i === 0 })), { color: GOLD });
    await ctx.play(small.show(), big.show());
    const mA = small.mark('A', { color: GOLD, label: 'measure' });
    await ctx.play(mA.show());
    window.__t = { small, big, s, mA, P0 };
  });

  // a triangle that turns over onto its image (the your-turn figure): RTU -> R I N
  beat('flip', async (ctx) => {
    ctx.say('Turn it over.', 'Watch.');
    ctx.frameNow([-4.2, -2.2, 3, 1.8]);
    const tri = CH10.poly(ctx.scene, [{ id: 'R', p: [0, 0] }, { id: 'I', p: [2.263, 1.131] }, { id: 'N', p: [2.263, -0.754] }], { color: TEAL });
    await ctx.play(tri.show());
    const c = tri.copy({ color: VIOLET });
    await ctx.play(c.show());
    const s = CH10.sim([2.263, 1.131], [0, 0], [-3.6, 1.2], [0, 0], { flip: true });
    await ctx.play(c.moveTo(s));
    window.__t = { tri, c, s };
  });

  // the side splitter: D slides along AB (in tenths), E follows, the readout shows both ratios
  beat('splitter', async (ctx) => {
    ctx.say('Slide D.', 'Drag D along AB.');
    const A = [-0.8, 4.4], B = [-4, -1.6], C = [4.2, -1.6];
    const ro = { place: 'auto' };
    let t = () => 0.4;
    const D = () => CH10.split(A, B, C, t()).D, Ept = () => CH10.split(A, B, C, t()).E;
    const tri = CH10.poly(ctx.scene, [{ id: 'A', p: A }, { id: 'B', p: B }, { id: 'C', p: C }]);
    const de = CH5.seg(ctx.scene, D, Ept, { color: LAV });
    const rd = CH10.readout(ctx.scene, [
      { id: 'ad', tex: '\\tfrac{AD}{DB}', value: () => Math.hypot(D()[0] - A[0], D()[1] - A[1]) / Math.hypot(B[0] - D()[0], B[1] - D()[1]), color: GOLD, frac: true },
      { id: 'ae', tex: '\\tfrac{AE}{EC}', value: () => Math.hypot(Ept()[0] - A[0], Ept()[1] - A[1]) / Math.hypot(C[0] - Ept()[0], C[1] - Ept()[1]), color: VIOLET, frac: true },
      { id: 'ab', tex: 'AB', value: () => Math.hypot(B[0] - A[0], B[1] - A[1]), unit: 'cm', dp: 1 },
    ], ro);
    ctx.frameNow([-4.6, -2.2, 4.8, 5], { insets: rd.inset() });
    await ctx.play(tri.show(), de.show(), rd.show());
    const h = CH10.handle(ctx.scene, D(), { id: 'D', label: 'D', project: CH10.onSegment(A, B, { t0: 0.1, t1: 0.9, snapT: 0.1 }), value: (p) => CH10.onSegment(A, B).t(p) });
    t = () => h.value();
    h.on('change', (e) => { __ev.push(['change', e.value]); ctx.poke(); });
    h.on('release', (e) => { __ev.push(['release', e.value]); ctx.poke(); });
    await ctx.play(h.show());
    window.__t = { tri, de, rd, h, A, B, C, D, E: Ept };
    if (ctx.store.saved) { h.setDraft(ctx.store.saved); }
    await ctx.explore({ done: () => h.releases.length >= 1 });
    ctx.store.saved = h.p();
  });

  // handles on a ray, on a circle, and a free one in a box (snapped)
  beat('handles', async (ctx) => {
    ctx.say('Three handles.', 'Drag them.');
    ctx.frameNow([-3, -4.3, 7.6, 2.6]);
    const ray = CH10.onRay([-2.5, -1.5], [1, 0], { min: 1.5, max: 9, snap: 0.75 });
    const circ = CH10.onCircle([0.5, -1], 3, { from: 30, to: 135, snapDeg: 5 });
    const track = [
      E.Line([-2.5, -1.5], [6.5, -1.5], { stroke: '#888888', width: 1.5 }),
      new E.Arc([0.5, -1], 3, 30, 135, { stroke: '#888888', width: 1.5 }),
      W.rectMob([0, 0, 1, 1], { space: 'world' }),
    ];
    track[2].pts = [[4, 0], [7, 0], [7, 2], [4, 2]]; track[2].closed = true;
    ctx.scene.add(...track);
    const hr = CH10.handle(ctx.scene, [-1, -1.5], { id: 'r', label: 'X', project: ray, value: (p) => ray.s(p) });
    const hc = CH10.handle(ctx.scene, circ.at(60), { id: 'c', label: 'D', project: circ, value: (p) => circ.deg(p), valueText: (p) => `${CH10.num(circ.deg(p))} degrees` });
    const hf = CH10.handle(ctx.scene, [5, 1], { id: 'f', bounds: [4, 0, 7, 2], snap: 0.5 });
    for (const x of [hr, hc, hf]) x.on('release', () => ctx.poke());
    window.__t = { hr, hc, hf, ray, circ };
    await ctx.explore({ done: () => hr.releases.length + hc.releases.length + hf.releases.length >= 1 });
  });

  // equation lines: write, note, replace with a note flying in, merge two lines
  beat('eqs', async (ctx) => {
    ctx.say('Means and extremes.', 'Watch.');
    const Q = CH10.eqs(ctx.scene);
    ctx.frameNow([-2, -2, 2, 2], { insets: Q.inset() });
    const tri = CH10.poly(ctx.scene, [{ id: 'P', p: [-1.5, -1.5] }, { id: 'Q', p: [1.5, -1.5] }, { id: 'S', p: [0, 1.5] }]);
    await ctx.play(tri.show());
    await ctx.play(Q.add('\\frac{a}{b} = \\frac{c}{d}', { id: 'p' }).anim);
    await ctx.play(Q.note('\\times\\; b\\,d', { id: 'n', near: 'p' }).anim);
    await ctx.play(Q.replace('p', 'a\\,d = b\\,c', { extra: ['n'] }));
    await ctx.play(Q.add('\\frac{560}{28} = 20', { id: 'x' }).anim);
    await ctx.play(Q.add('\\frac{200}{10} = 20', { id: 'y' }).anim);
    await ctx.play(Q.merge(['x', 'y'], '\\frac{560}{28} = \\frac{200}{10}', { id: 'xy' }));
    window.__t = { Q, tri };
  });

  // the replayed picture: this beat keeps the previous beat's figure
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // many lines: a narrow stage keeps the last four
  beat('eqsMany', async (ctx) => {
    ctx.say('Many lines.', 'Watch.');
    const Q = CH10.eqs(ctx.scene, { maxNarrow: 4 });
    ctx.frameNow([-2, -2, 2, 2], { insets: Q.inset() });
    for (let i = 1; i <= 6; i++) await ctx.play(Q.add(`x_{${i}} = ${i}`, { id: 'e' + i }).anim);
    window.__t = { Q };
  });

  // a statement card, then it shrinks to the corner
  beat('card', async (ctx) => {
    ctx.say('A card.', 'Read the card.');
    const K = CH10.card(ctx.scene, { name: 'Side-Splitter Theorem', text: 'A line that crosses two sides of a triangle and runs parallel to the third, $DE \\parallel BC$, cuts those two sides into proportional pieces.' });
    ctx.frameNow([-2, -2, 2, 2], { insets: K.inset() });
    const tri = CH10.poly(ctx.scene, [{ id: 'A', p: [0, 1.6] }, { id: 'B', p: [-1.8, -1.6] }, { id: 'C', p: [1.8, -1.6] }]);
    await ctx.play(tri.show(), K.show());
    window.__t = { K, tri };
  });
  beat('shrink', async (ctx) => {
    ctx.say('Shrunk.', 'Look.');
    await ctx.play(window.__t.K.shrink({ to: 'corner' }));
  }, true);

  // an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -6, 11, 8]); });

  window.LESSON = { title: 'Chapter 10 Fixture', beats };
})();
