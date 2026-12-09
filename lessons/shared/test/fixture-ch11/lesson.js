// One beat per Chapter 11 figure, with the numbers the Chapter 11 lessons use. The browser tests jump to a beat with
// player.goTo(i) and drive it with real input. Objects are left on window.__t for the tests to inspect.
// Built in a temp folder next to a link to lessons/shared, the way a Chapter 11 lesson loads "../shared/src/ch11.js".
(function () {
  const beats = [];
  const beat = (id, run, keep) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (!keep) ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3', VIOLET = '#b28fe8', LAV = '#c7b8f5', GRAY = '#888888';
  window.__ev = [];

  // C rides the half circle on AB (center O, radius 4, from 30 to 150 degrees in steps of 2); the altitude and the readout follow
  beat('cut', async (ctx) => {
    ctx.say('Drag C.', 'Drag C along the half circle.');
    const A = [-4, -1.5], B = [4, -1.5], O = [0, -1.5];
    const track = CH11.onCircle(O, 4, { from: 30, to: 150, snapDeg: 2 });
    let Cf = () => track.at(70);
    const T = CH11.right(ctx.scene, { A, B, C: () => Cf() }, { sides: { BC: { color: GOLD, label: 'a' }, CA: { color: PINK, label: 'b' }, AB: { label: 'c' } } });
    const alt = T.altitude({ h: { color: TEAL, label: 'h' }, x: { color: VIOLET, label: 'x' }, y: { color: LAV, label: 'y' } });
    const rd = CH11.readout(ctx.scene, [
      { id: 'h2', tex: 'h^2', value: () => alt.info().h ** 2, color: TEAL },
      { id: 'xy', tex: 'x \\cdot y', value: () => alt.info().x * alt.info().y, color: VIOLET },
      { id: 'C', tex: '\\measuredangle C', value: () => T.angle('C'), dp: 0, unit: '°' },
    ]);
    ctx.frameNow([-4.8, -2.6, 4.8, 2.9], { insets: rd.inset() });
    await ctx.play(T.show(), rd.show());
    await ctx.play(alt.show());
    const h = CH11.handle(ctx.scene, Cf(), { id: 'C', project: track, value: (p) => track.deg(p), valueText: (p) => `${CH11.num(track.deg(p))} degrees` });
    Cf = () => h.p();
    h.on('change', (e) => { __ev.push(['change', e.value]); });
    h.on('release', (e) => { __ev.push(['release', e.value]); ctx.store.saved = e.p; ctx.poke(); });
    window.__t = { T, alt, rd, h, track, A, B, O };
    if (ctx.store.saved) h.setDraft(ctx.store.saved);
    if (ctx.rebuilding) { h.lock(); return; }
    await ctx.explore({ done: () => h.releases.length >= 1 });
  });

  // a handle along a segment (tenths of it, kept to 0.1..0.9) and a free one in a box (halves)
  beat('segment', async (ctx) => {
    ctx.say('Slide X.', 'Drag X along the line.');
    const P = [-3, -1], Q = [5, -1];
    const seg = CH11.onSegment(P, Q, { t0: 0.1, t1: 0.9, snapT: 0.1 });
    ctx.frameNow([-3.6, -1.8, 5.6, 3.2]);
    const line = CH5.seg(ctx.scene, P, Q, { color: GRAY });
    const box = W.rectMob([0, 0, 1, 1], { space: 'world', stroke: GRAY });
    box.pts = [[-3, 0.5], [0, 0.5], [0, 3], [-3, 3]];
    ctx.scene.add(box);
    await ctx.play(line.show());
    const hs = CH11.handle(ctx.scene, seg.at(0.5), { id: 's', label: 'X', project: seg, value: (p) => seg.t(p), valueText: (p) => CH11.num(seg.t(p)) });
    const hf = CH11.handle(ctx.scene, [-2, 2], { id: 'f', bounds: [-3, 0.5, 0, 3], snap: 0.5 });
    const rd = CH11.readout(ctx.scene, [{ id: 'px', tex: 'PX', value: () => Math.hypot(hs.p()[0] - P[0], hs.p()[1] - P[1]), dp: 1, fixed: true, unit: ' ft', color: GOLD }], { place: 'bottom' });
    await ctx.play(hs.show(), hf.show(), rd.show());
    for (const x of [hs, hf]) x.on('release', () => ctx.poke());
    window.__t = { hs, hf, seg, rd, P, Q };
    await ctx.explore({ done: () => hs.releases.length + hf.releases.length >= 1 });
  });

  // the side roles for the angle at A, then at B; marks with one and two arcs; framed with T.region, which takes in the words
  beat('roles', async (ctx) => {
    ctx.say('Opposite and adjacent.', 'Look.');
    const T = CH11.right(ctx.scene, { A: [-2.5, -1.5], B: [2.5, 2], C: [2.5, -1.5] }, { sides: { BC: { color: GOLD, label: 'a' }, CA: { color: PINK, label: 'b' }, AB: { label: 'c' } } });
    const R = T.roles('A');
    ctx.frameNow(T.region(0.4));
    await ctx.play(T.show());
    const mA = T.mark('A', { label: '35^{\\circ}' });
    await ctx.play(mA.show());
    await ctx.play(R.show());
    await ctx.play(R.set('B'));
    const mB = T.mark('B', { arcs: 2 });
    await ctx.play(mB.show());
    window.__t = { T, R, mA, mB };
  });

  // equation lines: write, a note as a source, replace with the note flying in, merge two lines
  beat('eqs', async (ctx) => {
    ctx.say('Leg by leg.', 'Watch.');
    const Q = CH11.eqs(ctx.scene);
    ctx.frameNow([-2.6, -1.6, 2.6, 1.8], { insets: Q.inset() });
    const T = CH11.right(ctx.scene, { A: [-2.5, -1.5], B: [2.5, -1.5], C: [0.7, 0.9] });
    await ctx.play(T.show());
    await ctx.play(Q.add('h^2 = x \\cdot y', { id: 'hm' }).anim);
    await ctx.play(Q.note('x = 1.8', { id: 'n1', near: 'hm' }).anim);
    await ctx.play(Q.replace('hm', 'h^2 = 1.8 \\cdot y', { extra: ['n1'] }));
    await ctx.play(Q.add('a^2 = x c', { id: 'a' }).anim);
    await ctx.play(Q.add('b^2 = y c', { id: 'b' }).anim);
    await ctx.play(Q.merge(['a', 'b'], 'a^2 + b^2 = x c + y c', { id: 'ab' }));
    window.__t = { Q, T };
  });

  // the table of ratios: scroll to 35, highlight its tangent, and use that cell in an equation
  beat('table', async (ctx) => {
    ctx.say('A table.', 'Find 35 degrees.');
    const tb = CH11.table(ctx.scene, { kinds: ['sin', 'cos', 'tan'] });
    const Q = CH11.eqs(ctx.scene, { place: 'bottom', size: 22 });
    ctx.frameNow([-2, -2, 2, 2], { insets: E.mergeInsets(tb.inset(), Q.inset()) });
    await ctx.play(tb.show());
    await ctx.play(tb.scrollTo(35));
    await ctx.play(tb.highlight(35, { kind: 'tan' }));
    await ctx.play(Q.add('\\tan 35^{\\circ} = x', { id: 't' }).anim);
    await ctx.play(Q.replace('t', '\\tan 35^{\\circ} = 0.700', { extra: [tb.cell('tan', 35)] }));
    window.__t = { tb, Q };
  });

  // the replayed picture: this beat keeps the previous beat's figures
  beat('keep', async (ctx) => { ctx.say('Same picture.', 'Look.'); }, true);

  // an empty stage for the instant-replay tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -4, 6, 4]); });

  window.LESSON = { title: 'Chapter 11 Fixture', beats };
})();
