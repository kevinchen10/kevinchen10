// One beat per angle widget: the browser tests jump to a beat with player.goTo(i) and drive the widget with real input.
// Handles are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  window.__rel = [];

  beat('arc', async (ctx) => {
    ctx.say('Marks.', 'Look.');
    ctx.frameNow([-6, -4, 6, 4]);
    const pb = [2.5, 1.5];
    const V1 = [-3.5, -1];
    const a1 = AN.arc(ctx.scene, V1, [-1.5, -1], () => pb, { label: 'measure', color: '#f0ac5f', rpx: 40 });
    const V2 = [2, 1];
    const aR = AN.arc(ctx.scene, V2, [4, 1], [2, 3], { label: 'measure' });      // 90 degrees: the square
    const aNo = AN.arc(ctx.scene, V2, [4, 1], [2, 3], { label: '', right: false, rpx: 58, color: '#ee8fc6' });
    const V3 = [-2, 2.5];
    const aC = AN.arc(ctx.scene, V3, [-3, 2.5], [-1, 2.5], { dir: 'ccw', label: 'measure', color: '#5cd0b3' });  // straight angle, below the line
    const aW = AN.arc(ctx.scene, V3, [-3, 2.5], [-1, 2.5], { dir: 'cw', label: (m) => `x=${m}`, color: '#ee8fc6', rpx: 46 });  // straight angle, above the line
    window.__t = { a1, aR, aNo, aC, aW, pb, V1 };
    await ctx.play(a1.show(), aR.show(), aNo.show(), aC.show(), aW.show());
  });
  beat('fan', async (ctx) => {
    ctx.say('Rays.', 'Tap a wedge.');
    ctx.frameNow([-5, -4.5, 5, 4.5]);
    const fan = AN.fan(ctx.scene, { name: 'O', rays: [{ id: 'a', deg: 20, name: 'A' }, { id: 'b', deg: 100, name: 'B', color: '#5cd0b3' }, { id: 'c', deg: 190, name: 'C', at: 4.8 }, { id: 'd', deg: 0, opposite: 'b', len: 3, arrow: false }] });
    await ctx.play(fan.show());
    const arcAB = fan.arc('a', 'b', { label: 'measure', color: '#f0ac5f' });
    const arcBC = fan.arc('b', 'c', { label: 'measure', color: '#ee8fc6', rpx: 46 });
    await ctx.play(arcAB.show(), arcBC.show());
    const w = W.choice(ctx.scene, [{ id: 'ab', mob: arcAB, hit: fan.sector('a', 'b'), label: 'Angle AOB' }, { id: 'bc', mob: arcBC, hit: fan.sector('b', 'c'), label: 'Angle BOC' }]);
    window.__t = { fan, arcAB, arcBC, w };
    await ctx.ask(w, { default: 'ab' });
  });
  beat('fan-drag', async (ctx) => {
    ctx.say('Turn it.', 'Drag the ray.');
    ctx.frameNow([-5, -4.5, 5, 4.5]);
    const fan = AN.fan(ctx.scene, { name: 'O', rays: [{ id: 'base', deg: 0 }, { id: 'r', deg: 40, color: '#f0ac5f', name: 'R' }, { id: 'e', deg: 0, opposite: 'r', color: '#f0ac5f', arrow: false, len: 3 }] });
    await ctx.play(fan.show());
    const arc = fan.arc('base', 'r', { label: 'measure', color: '#f0ac5f' });
    await ctx.play(arc.show());
    const dr = fan.drag('r', { range: [-20, 150], snap: 5, onRelease: (s) => { window.__rel.push(s); ctx.poke(); } });
    window.__t = { fan, dr, arc };
    dr.on(() => ctx.poke());
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });
  beat('prot', async (ctx) => {
    ctx.say('A protractor.', 'Turn it.');
    ctx.frameNow([-5, -1.5, 5, 5]);
    const fan = AN.fan(ctx.scene, { rays: [{ id: 'a', deg: 30, color: '#f0ac5f' }, { id: 'b', deg: 100, color: '#5cd0b3' }, { id: 'c', deg: 200, color: '#ee8fc6' }] });
    const prot = AN.protractor(ctx.scene, { fan, spokes: 10 });
    await ctx.play(prot.show(), fan.show());
    const ro = prot.readout(fan, ['a', 'b', 'c']);
    await ctx.play(ro.show());
    const rot = prot.rotate({ snap: 5, bounds: [-30, 40], onRelease: (s) => { window.__rel.push(s); ctx.poke(); } });
    rot.on(() => ctx.poke());
    window.__t = { fan, prot, ro, rot };
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });
  beat('guess', async (ctx) => {
    ctx.say('Where?', 'Tap.');
    ctx.frameNow([-5, -1, 5, 5]);
    const g = AN.rayGuess(ctx.scene, { at: [0, 0], range: [0, 180], snap: 1, arc: true, r: 3.6 });
    window.__t = { g };
    await ctx.ask(g, { default: 60 });
    const rev = window.__rev || { truth: 75, tol: 5, markWrong: true };
    await ctx.play(g.reveal(rev.truth, rev));
  });
  beat('guess-prot', async (ctx) => {
    ctx.say('Where on the scale?', 'Tap.');
    ctx.frameNow([-5, -1.5, 5, 5]);
    const prot = AN.protractor(ctx.scene, { at: [0, 0], base: 20, dir: 1, r: 3.6 });
    await ctx.play(prot.show());
    const g = prot.marker({ snap: 1 });
    window.__t = { prot, g };
    await ctx.ask(g, { default: 70 });
    await ctx.play(g.reveal([60, 80], { markWrong: true }));
  });

  window.LESSON = { title: 'Angles Fixture', beats };
})();
