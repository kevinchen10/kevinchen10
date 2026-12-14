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

  window.LESSON = { title: 'AP Fixture', beats };
})();
