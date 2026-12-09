// One beat per group of Chapter 15 widgets. The browser tests jump to a beat with player.goTo(i) and drive it with real
// input; objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  const GOLD = '#f0ac5f', PINK = '#ee8fc6', VIOLET = '#b28fe8', GRAY = '#888888';
  window.__ev = [];

  // every solid, side by side, at the default view
  beat('solids', async (ctx) => {
    ctx.say('Six solids.', 'Look.');
    const sp = CH15.space(ctx.scene, { scale: 0.8 });
    const box = sp.box([-11, -1, 0], [2, 3, 1.5], { names: true });
    const prism = sp.prism([[-7, -1, 0], [-5, -1, 0], [-7, 1.5, 0]], [0.5, 0.3, 2.2], { fill: GOLD });
    const pyr = sp.pyramid(CH15.ngon(4, 1.3, 45, [-2.5, 0, 0]), [-2, 0.4, 2.6]);
    const cyl = sp.cylinder({ c: [1.5, 0, 0], r: 1, h: 2.4, sides: 6, lateralFill: VIOLET });
    const cone = sp.cone({ c: [5, 0, 0], r: 1.2, apex: [5, 0, 2.6], sides: 8, baseFill: GOLD });
    const ball = sp.sphere({ c: [8.8, 0, 1.3], r: 1.3, fill: PINK });
    const objs = [box, prism, pyr, cyl, cone, ball];
    ctx.frameNow(sp.region(0.5));
    await ctx.play(...objs.map((o) => o.show()));
    window.__t = { sp, box, prism, pyr, cyl, cone, ball };
  });

  // a box the learner turns by dragging across it
  beat('turn', async (ctx) => {
    ctx.say('Turn the box.', 'Drag across the picture to turn it.');
    const sp = CH15.space(ctx.scene, { scale: 1 });
    const box = sp.box([-1, -1.5, -1], [2, 3, 2], { names: true });
    const diag = sp.seg(() => box.vertex3('A'), () => box.vertex3('G'), { color: GOLD, label: 'd' });
    ctx.frameNow(sp.region(0.4, { anyView: true }));
    await ctx.play(box.show(), diag.show());
    const ob = sp.orbit({ id: 'box', yaw: [-120, 60], pitch: [5, 45] });
    ob.on('change', (d) => { __ev.push(['change', d.yaw, d.pitch]); ctx.poke(); });
    ob.on('release', (d) => { __ev.push(['release', d.yaw, d.pitch]); ctx.poke(); });
    window.__t = { sp, box, diag, ob };
    if (ctx.store.view) { ob.setDraft(ctx.store.view); ob.lock(); }
    await ctx.explore({ done: () => ob.turned() >= 20 });
    ctx.store.view = ob.draft();
  });

  // handles riding a circle, a segment and a plane disk
  beat('handles', async (ctx) => {
    ctx.say('Three handles.', 'Drag them.');
    const sp = CH15.space(ctx.scene, { scale: 1 });
    const ring = sp.circle3([0, 0, 0], [0, 0, 1], 2, { color: GRAY });
    const post = sp.seg([3.5, 0, 0], [3.5, 0, 3], { color: GRAY });
    const floor = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: [-2.5, 2.5], b: [-2.5, 2.5] }, { name: 'P' });
    const circ = sp.track.circle([0, 0, 0], [1, 0, 0], [0, 1, 0], 2, { snaps: [0, 90, 180, 270] });
    const segT = sp.track.segment([3.5, 0, 0], [3.5, 0, 3], { snaps: [1 / 3, 2 / 3] });
    const disk = sp.onPlane([0, 0, 0], [1, 0, 0], [0, 1, 0], { disk: 2 });
    for (const [id, p] of [['c90', [0, 2, 0]], ['c180', [-2, 0, 0]], ['s2', [3.5, 0, 2.05]], ['far', [2.4, -2.4, 0]], ['near', [0.5, -0.5, 0]]]) sp.spot(id, p);
    ctx.frameNow(sp.region(0.6, { anyView: true }));
    await ctx.play(floor.show(), ring.show(), post.show());
    const hc = CH10.handle(ctx.scene, circ.at(0), { id: 'c', label: 'P', project: circ });
    const hs = CH10.handle(ctx.scene, segT.at(0), { id: 's', label: 'Q', project: segT });
    const hp = CH10.handle(ctx.scene, disk([0, 0]), { id: 'p', label: 'R', project: disk });
    for (const h of [hc, hs, hp]) h.on('release', () => ctx.poke());
    window.__t = { sp, ring, post, floor, circ, segT, disk, hc, hs, hp };
    await ctx.explore({ done: () => hc.releases.length >= 1 });
  });

  // a slicer through a prism, a sphere and a carved cylinder
  beat('slicer', async (ctx) => {
    ctx.say('Cut them.', 'Look.');
    const sp = CH15.space(ctx.scene, { scale: 0.7 });
    const prism = sp.prism([[-9, -1, 0], [-6, -1, 0], [-9, 2, 0]], [1.5, 0.5, 4]);
    const ball = sp.sphere({ c: [-1, 0, 2], r: 2 });
    const cv = sp.carve({ c: [5, 0, 0], r: 2, h: 4 });
    const sl = sp.slicer({ solids: [prism, ball, cv], z: 1, patch: { x: [-10.5, 8], y: [-3, 3] } });
    ctx.frameNow(sp.region(0.5));
    await ctx.play(prism.show(), ball.show(), cv.show(), sl.show());
    window.__t = { sp, prism, ball, cv, sl };
  });

  // a box filled with unit cubes, a leaning deck of slabs, and a net
  beat('machines', async (ctx) => {
    ctx.say('Fill, lean, unfold.', 'Look.');
    const sp = CH15.space(ctx.scene, { scale: 0.75 });
    const cb = sp.cubes({ origin: [-9, -1, 0], n: [4, 2, 3] });
    const st = sp.stack({ base: [[-3, -1, 0], [0, -1, 0], [0, 1, 0], [-3, 1, 0]], h: 2.5, count: 12, shear: [1.2, 0, 0] });
    const disks = sp.stack({ base: { circle: 1, c: [3, 0, 0] }, h: 2.5, count: 10, shear: [0.8, 0, 0] });
    const b2 = sp.box([6, -1, 0], [2, 2, 2]);
    ctx.frameNow(sp.region(0.5));
    await ctx.play(cb.show(), st.show(), disks.show(), b2.show());
    await ctx.play(cb.fill({ by: 'layer' }));
    const nt = sp.net(b2, { root: 'bottom' });
    await ctx.play(nt.unfold({ turnView: false }));
    await ctx.play(nt.rule('front', 2, 2));
    window.__t = { sp, cb, st, disks, b2, nt };
  });

  // a stepper with a readout, equations and a card on stage
  beat('stepper', async (ctx) => {
    ctx.say('Step through.', 'Tap the arrows.');
    const sp = CH15.space(ctx.scene, { scale: 0.8 });
    const cyl = sp.cylinder({ c: [0, 0, 0], r: 1.5, h: 2.5, sides: 6 });
    const S = CH15.stepper(ctx.scene, { id: 'k', values: [6, 12, 24, 48], start: 6 });
    const rd = CH10.readout(ctx.scene, [{ id: 'a', tex: 'B', value: () => CH15.ngonArea(S.value(), 1.5), color: GOLD }], { place: 'top' });
    const card = CH10.card(ctx.scene, { name: 'Fixture card', text: 'The base area of a prism inside a cylinder: $B$.' }, { place: 'top', width: 420, offset: { top: () => rd.inset().top } });
    const Q = CH10.eqs(ctx.scene, { place: 'auto', offset: ctx.narrow ? { top: () => card.inset().top } : null });
    const ins = E.mergeInsets(S.inset(), ctx.narrow ? {} : { right: Q.inset().right });
    ins.top = ctx.narrow ? Q.inset().top : card.inset().top;
    ctx.frameNow(sp.region(0.4), { insets: ins });
    await ctx.play(cyl.show(), S.show(), rd.show(), card.show());
    await ctx.play(Q.add('B = \\tfrac{n}{2} r^2 \\sin\\tfrac{360^\\circ}{n}').anim);
    S.on((e) => { __ev.push(['step', e.value, e.index]); cyl.placeSides(e.value); ctx.poke(); });
    window.__t = { sp, cyl, S, rd, Q, card };
    if (ctx.store.k) { S.setDraft(ctx.store.k); cyl.placeSides(ctx.store.k); S.lock(); }
    await ctx.explore({ done: () => S.visited().size >= 3 });
    ctx.store.k = S.value();
  });

  // an empty stage for the tests' own figures
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -4, 6, 4]); window.__t = {}; });

  window.LESSON = { title: 'Chapter 15 Fixture', beats };
})();
