// One beat per Chapter 12 widget (shared/test/ch12.test.mjs): the browser tests jump to a beat with player.goTo(i) and drive it
// with real mouse and touch input. Objects are left on window.__t for the tests to inspect. Built in a temp folder next to a
// link to lessons/shared, the way a Chapter 12 lesson loads "../shared/src/ch6.js".
(function () {
  const GOLD = '#f0ac5f', TEAL = '#5cd0b3', PINK = '#ee8fc6', LAV = '#c08ce8';
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  window.__rel = [];

  // a handle on a circle: point A follows it, arc AB and radius OA stay live; the explore keeps its release in ctx.store
  beat('circle-handle', async (ctx) => {
    ctx.say('Drag A around the circle.', 'Drag the white point A around the circle.');
    const circ = CH12.circle(ctx.scene, { r: 3, points: { B: 200 } });
    ctx.frameNow(circ.region(0.6));
    const h = CH12.handle(ctx.scene, CH12.onCircle([0, 0], 3).at(30), { id: 'A', label: 'A', project: CH12.onCircle(circ.c, circ.r, { snapDeg: 5 }),
      valueText: (p) => `${Math.round(CH12.norm(Math.atan2(p[1], p[0]) * 180 / Math.PI))} degrees` });
    circ.add('A', h.p, { name: false });
    const seg = circ.seg('O', 'A', { color: TEAL, label: 'r' });
    const arc = circ.arc('A', 'B', { color: GOLD, label: 'measure' });
    window.__t = { circ, h, seg, arc };
    await ctx.play(circ.show());
    await ctx.play(seg.show(), arc.show());
    if (ctx.store.p) h.setDraft(ctx.store.p);
    h.on('release', (ev) => { ctx.store.p = ev.p; window.__rel.push(ev); ctx.poke(); });
    await ctx.explore({ done: () => !!ctx.store.p });
    h.lock();
  });

  // the other three tracks and a free snapped handle
  beat('tracks', async (ctx) => {
    ctx.say('Drag the four points.', 'Drag each white point.');
    ctx.frameNow([-3, -4.6, 7.4, 3]);
    const circ = CH12.circle(ctx.scene, { c: [4, 0], r: 1.5, center: 'C' });
    const segS = CH12.handle(ctx.scene, [0, 0], { id: 'S', label: 'S', project: CH12.onSegment([0, 0], [0, -3.2], { snapT: 1 / 32 }), value: (p) => -p[1] });
    const inD = CH12.handle(ctx.scene, [4, 0.5], { id: 'D', label: 'D', project: CH12.inDisk(circ.c, circ.r, { margin: 0.3 }) });
    const outD = CH12.handle(ctx.scene, [4, -2.5], { id: 'X', label: 'X', project: CH12.outDisk(circ.c, circ.r, { margin: 0.3, box: [1.5, -4.4, 6.5, 2.8] }) });
    const free = CH12.handle(ctx.scene, [-2, 2], { id: 'F', bounds: [-2.5, -2, -0.5, 2.5], snap: 0.5 });
    window.__t = { circ, segS, inD, outD, free };
    await ctx.play(circ.show());
    for (const x of [segS, inD, outD, free]) x.on('release', (ev) => { window.__rel.push(Object.assign({ id: x.id }, ev)); ctx.poke(); });
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  // scripted motion: the circle slides and grows, points travel, arcs through a point, a handle's scripted move
  beat('anim', async (ctx) => {
    ctx.say('Watch the circle.', 'Watch.');
    const circ = CH12.circle(ctx.scene, { r: 2, center: 'H', points: { P: 0, Q: 90, R: { deg: 200, name: 'R' }, S: { deg: 95 } } });
    ctx.frameNow([-5, -4.5, 5, 4.5]);
    const major = circ.arc('P', 'Q', { via: 'R', color: LAV, label: 'measure', width: 4 });
    const minor = circ.arc('Q', 'S', { color: PINK, label: 'measure' });
    const cw = circ.arc('P', 'Q', { dir: 'cw', color: GOLD });
    const h = CH12.handle(ctx.scene, [0, -3], { id: 'M', project: CH12.onCircle(circ.c, circ.r, { from: 180, to: 360 }) });
    window.__t = { circ, major, minor, cw, h };
    await ctx.play(circ.show({ runTime: 0.6 }));
    await ctx.play(major.show(), minor.show(), cw.show());
    await ctx.play(circ.to({ c: [0.5, -0.5], r: 3 }, { runTime: 0.6 }));
    await ctx.play(circ.moveTo('P', 330, { runTime: 0.6, dir: 'cw' }));
    await ctx.play(h.moveTo([3, -2.5], { runTime: 0.4 }));
  });

  // two lines through a point inside the circle, then outside
  beat('secants', async (ctx) => {
    ctx.say('Drag P.', 'Drag the white point P inside the circle.');
    const circ = CH12.circle(ctx.scene, { r: 3 });
    ctx.frameNow([-4.6, -5.2, 4.6, 4.2]);
    const h = CH12.handle(ctx.scene, [0.8, -0.5], { id: 'P', project: CH12.inDisk(circ.c, circ.r, { margin: 0.4 }) });
    const sec = CH12.secants(ctx.scene, circ, { P: h.p, pName: 'P', lines: [{ h: 120, names: ['A', 'B'] }, { h: 20, names: ['C', 'D'] }],
      colors: { A: GOLD, B: TEAL, C: PINK, D: LAV } });
    const pieces = ['A', 'B', 'C', 'D'].map((n) => sec.piece(n));
    const arc = circ.arc('B', 'D', { color: GOLD, label: 'measure' });
    const chord = circ.seg('A', 'C', { color: TEAL });
    window.__t = { circ, h, sec, pieces, arc, chord };
    await ctx.play(circ.show());
    await ctx.play(sec.show());
    await ctx.play(arc.show(), chord.show());
    h.on('release', (ev) => { window.__rel.push(ev); ctx.poke(); });
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  // the HUD column of equations, with a tint
  beat('eqs', async (ctx) => {
    ctx.tint([['x', TEAL]]);
    ctx.say('Rewrite the line.', 'Watch.');
    const circ = CH12.circle(ctx.scene, { r: 3 });
    const Q = CH12.eqs(ctx.scene);
    ctx.frameNow(circ.region(0.6), { insets: Q.inset() });
    window.__t = { circ, Q };
    await ctx.play(circ.show({ runTime: 0.5 }));
    const a = Q.add('x \\cdot 4 = 2 \\cdot 6', { id: 'prod' });
    await ctx.play(a.anim);
    const n = Q.note('OL = 9 + 24 = 33', { id: 'src', near: 'prod' });
    await ctx.play(n.anim);
    await ctx.play(Q.replace('prod', 'x = 3', { extra: ['src'] }));
    await ctx.play(Q.append('prod', '\\text{ units}'));
    const b = Q.add('y = 33', { id: 'y' });
    await ctx.play(b.anim);
    await ctx.play(Q.merge(['prod', 'y'], 'x + y = 36', { id: 'sum' }));
    for (let i = 0; i < 4; i++) await ctx.play(Q.add(`z_${i} = ${i}`, { id: `z${i}` }).anim);
  });

  window.LESSON = { title: 'Chapter 12 Fixture', beats };
})();
