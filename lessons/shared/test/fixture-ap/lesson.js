// One beat per check of the AP graph kit (src/ap-*.js). The browser tests jump to a beat with player.goTo(i) and drive it
// with real input. Objects are left on window.__t for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  const HOME = [-4, -2, 4, 7];
  window.__HOME = HOME;

  // the plane, x² in white, and pan and zoom
  beat('plane', async (ctx) => {
    ctx.say('The plane.', 'Look.');
    ctx.frameNow(HOME);
    const pl = AP.plane(ctx.scene);
    const C = AP.curve(ctx.scene, (x) => x * x, { color: '#FFFFFF' });
    const pan = AP.pan(ctx.scene, { home: HOME, minUnit: 4 });
    window.__t = { pl, C, pan };
  });

  // a lavender copy of x² slides 2 right
  beat('tween', async (ctx) => {
    ctx.say('Slide.', 'Watch.');
    ctx.frameNow(HOME);
    const pl = AP.plane(ctx.scene);
    const C = AP.curve(ctx.scene, (x) => x * x, { color: '#C08CE8' });
    window.__t = { pl, C };
    await ctx.play(C.to({ h: 2 }, { runTime: 0.6 }));
  });

  // a text box whose keys stay its own (AP.keepKeys): the player never sees them
  beat('input', async (ctx) => {
    ctx.say('Type.', 'Type.');
    ctx.frameNow(HOME);
    const inp = document.createElement('input');
    inp.id = 'fx-in';
    inp.style.pointerEvents = 'auto';
    ctx.scene.labels.appendChild(inp);
    AP.keepKeys(inp);
    window.__t = { inp };
  });

  // 1/x: two pieces, nothing across the asymptote
  beat('recip', async (ctx) => {
    ctx.say('One over x.', 'Look.');
    ctx.frameNow([-5, -5, 5, 5]);
    const pl = AP.plane(ctx.scene);
    const C = AP.curve(ctx.scene, (x) => 1 / x, { color: '#58C4DD' });
    window.__t = { pl, C };
  });

  // the expression answer: type a formula for the periwinkle curve y = 2 − √(x + 3); Continue opens when it is right
  beat('answer', async (ctx) => {
    ctx.say('Your turn.', 'Type the formula.');
    const ans = AP.answer(ctx, {
      prompt: 'Type a formula for this curve.', answer: '2-√(x+3)', lo: -3, hi: 10,
      hints: [['2-√(x-3)', 'It starts at x = −3. What number inside makes √( ) zero there?'], ['2+√(x+3)', 'That one rises. This curve falls: what flips heights?']],
      fallback: 'Find where it starts, (−3, 2), then ask which way it goes.',
    });
    ctx.frameNow([-4, -1, 3, 3], { insets: ans.insets });
    const pl = AP.plane(ctx.scene);
    const C = AP.curve(ctx.scene, (x) => 2 - Math.sqrt(x + 3), { color: '#8C93F5' });
    window.__t = { ans, pl, C, result: null };
    ans.then((r) => { window.__t.result = r; ctx.poke(); });
    await ctx.explore({ done: () => !!(window.__t && window.__t.result && window.__t.result.right) });
  });
  beat('after', async (ctx) => { ctx.say('Next.', 'Next.'); });

  // a drag handle on the plane (as the lessons' explores have): the wheel over its hit circle still zooms the plane
  beat('handle', async (ctx) => {
    ctx.say('Drag.', 'Drag.');
    ctx.frameNow(HOME);
    const pl = AP.plane(ctx.scene);
    const pan = AP.pan(ctx.scene, { home: HOME, minUnit: 4 });
    const H = CH10.handle(ctx.scene, [1, 2], { id: 'fx' });
    window.__t = { pl, pan, H };
  });

  window.LESSON = { title: 'AP Fixture', beats };
})();
