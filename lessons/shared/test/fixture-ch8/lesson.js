// One beat per Chapter 8 part, with numbers the Chapter 8 lessons use. The browser tests jump to a beat with player.goTo(i)
// and drive it with real input. Handles are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  window.__rel = [];
  const LAV = '#C08CE8', GOLD = '#f0ac5f', PINK = '#ee8fc6', PERI = '#8f9ff0';
  const TRI = { id: 'abc', paths: [{ pts: ['A', 'B', 'C'], closed: true }, { pts: [[-4.4, -2.2], [-1.6, -2.2]] }], points: { A: { p: null }, B: { p: [-2.2, 0.4] }, C: { p: [-3.8, -1.4], nameDeg: 200 } } };

  // a live image: A follows one drag handle, the mirror's top end another
  beat('live', async (ctx) => {
    ctx.say('Drag A or the mirror.', 'Drag A or the mirror.');
    ctx.frameNow([-6, -3.2, 6, 3.4]);
    let Av = [-4.5, 1.6], Mv = [0, 2.5];
    const spec = JSON.parse(JSON.stringify(TRI));
    spec.points.A.p = () => Av;
    const fig = CH8.figure(ctx.scene, spec);
    const line = () => [[0, -2.5], Mv];
    const m = CH8.mirror(ctx.scene, line, { name: 'ℓ', color: LAV });
    const T = CH8.reflector(line);
    const img = fig.image(T, { color: GOLD });
    await ctx.play(fig.show());
    await ctx.play(m.show());
    await ctx.play(img.arrive());
    const dA = W.dragPoint(ctx.scene, Av, { bounds: [-5.5, -2.8, -0.5, 3], label: 'Drag A', onRelease: (v) => { window.__rel.push(['A', v]); ctx.poke(); } });
    dA.on((v) => { Av = v; ctx.poke(); });
    const dM = W.dragPoint(ctx.scene, Mv, { bounds: [-1.5, 2.5, 1.5, 2.5], label: 'Drag the mirror', onRelease: (v) => { window.__rel.push(['M', v]); ctx.poke(); } });
    dM.on((v) => { Mv = v; ctx.poke(); });
    window.__t = { fig, m, T, img, dA, dM };
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  // a composite arrival, a slide and a turn of a tracing
  beat('moves', async (ctx) => {
    ctx.say('Two mirrors.', 'Watch.');
    ctx.frameNow([-6, -3, 10, 3]);
    const spec = JSON.parse(JSON.stringify(TRI));
    spec.points.A.p = [-4.5, 1.6];
    const fig = CH8.figure(ctx.scene, spec);
    const l1 = [[0, -2], [0, 2]], l2 = [[6, -2], [6, 2]];
    const m1 = CH8.mirror(ctx.scene, l1, { name: 'ℓ₁', color: LAV }), m2 = CH8.mirror(ctx.scene, l2, { name: 'ℓ₂', color: PERI });
    const T = CH8.then(CH8.reflector(l1), CH8.reflector(l2));
    const img = fig.image(T, { color: PINK, prime: '″' });
    const tr = fig.copy({ look: 'tracing', names: false, id: 'tracing' });
    await ctx.play(fig.show(), m1.show(), m2.show());
    await ctx.play(img.arrive());
    await ctx.play(tr.show({ runTime: 0 }));
    await ctx.play(tr.moveBy(CH8.slider([12, 0])));
    await ctx.play(tr.moveBy(CH8.turner([7.5, 1.6], 90)));
    window.__t = { fig, m1, m2, T, img, tr };
  });

  // a point guess: the learner taps where the image of P lands
  beat('guess', async (ctx) => {
    ctx.say('Where does P land?', 'Tap.');
    ctx.frameNow([-11, -1, 11, 7]);
    const fig = CH8.figure(ctx.scene, { id: 'p', paths: [], points: { P: { p: [-3.8, 3.4] } } });
    const m = CH8.mirror(ctx.scene, [[0, 0], [0, 1]], { color: LAV });
    await ctx.play(fig.show(), m.show());
    const g = CH8.pointGuess(ctx.scene, { bounds: [0.5, 0, 10.5, 6.5], snap: window.__snap || 0 });
    window.__events = { draft: 0, commit: 0 };
    g.onDraft(() => window.__events.draft++);
    g.onCommit(() => window.__events.commit++);
    window.__t = { fig, m, g };
    await ctx.ask(g, { default: [3.8, 3.4] });
    const rev = window.__rev || { tol: 0.9, markWrong: true, name: "P'" };
    await ctx.play(g.reveal(CH8.reflect([-3.8, 3.4], [[0, 0], [0, 1]]), rev));
  });

  // the HUD parts: a card, an equation stack with a morph, a takeaway list
  beat('hud', async (ctx) => {
    ctx.tint([['A', GOLD, 'tex']]);
    ctx.say('A card and a stack.', 'Read.');
    const card = CH8.card(ctx.scene, { title: 'Reflection Distance Theorem', text: 'A reflection through a line keeps the distance between any two points: $AB = A\'B\'$.' });
    const eq = CH8.eqs(ctx.scene, { place: ctx.narrow ? 'top' : 'left' });
    eq.add('one', 'A G = 2s + 2(d - s)', { num: '(1)' });
    eq.add('two', 'A G = 2d', { num: '(2)' });
    ctx.frameNow([-3, -3, 3, 3], { insets: card.inset() });
    await ctx.play(card.show());
    await ctx.play(eq.show());
    await ctx.play(card.highlight('distance', PERI));
    await ctx.play(eq.morph('one', 'A G = 2s + 2d - 2s'));
    window.__t = { card, eq };
  });

  beat('list', async (ctx) => {
    ctx.say('Keep this.', 'Keep this.');
    const L = CH8.list(ctx.scene, [
      'A reflection through a line is found by folding the plane along that line.',
      'Every point and its image are the same distance from the mirror, on opposite sides: $d(A, \\ell) = d(A\', \\ell)$.',
      'Two reflections through parallel lines make a slide, twice the gap between the lines.',
    ]);
    await ctx.play(L.show());
    window.__t = { L };
  });

  // tap a figure: W.choice over two pickable figures
  beat('pick', async (ctx) => {
    ctx.say('Which one is the reflection?', 'Tap one.');
    ctx.frameNow([-6, -3, 8.5, 3]);
    const spec = JSON.parse(JSON.stringify(TRI));
    spec.points.A.p = [-4.5, 1.6];
    const fig = CH8.figure(ctx.scene, spec);
    const a = fig.image(CH8.reflector([[0, 0], [0, 1]]), { id: 'refl', names: false });
    const b = fig.image(CH8.slider([9.5, 0]), { id: 'slid', names: false });
    await ctx.play(fig.show(), a.arrive({ how: 'fade' }), b.arrive({ how: 'fade' }));
    const pa = a.pickable(), pb = b.pickable();
    const w = W.choice(ctx.scene, [{ id: 'refl', mob: pa.mob, hit: pa.hit, label: 'The first' }, { id: 'slid', mob: pb.mob, hit: pb.hit, label: 'The second' }]);
    window.__t = { fig, a, b, w };
    await ctx.ask(w, { default: 'refl' });
  });

  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -6, 8, 8]); });

  window.LESSON = { title: 'Chapter 8 Fixture', beats };
})();
