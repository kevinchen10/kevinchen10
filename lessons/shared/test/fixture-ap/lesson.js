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

  // option boxes and a card over the plane, with a two-line subtitle: the plane's numbers go under the boxes and the card, and
  // never into the subtitle band
  beat('boxes', async (ctx) => {
    ctx.say('Boxes and a card over the plane, with a subtitle long enough to need two lines on the smaller screens.', 'Pick.');
    ctx.frameNow([-5, -6, 5, 6]);
    const pl = AP.plane(ctx.scene);
    const w = W.options(ctx.scene, [{ id: 'a', text: 'Different curves' }, { id: 'b', text: 'The same curve' }], { layout: 'row' });
    await ctx.play(w.show());
    const card = CH10.card(ctx.scene, { name: 'A card', text: 'A card over the plane, two lines of text on a small screen.' }, { place: 'top' });
    await ctx.play(card.show());
    window.__t = { pl, w, card };
  });

  // the real line (AP.line), zoomed toward 0 by the tests: the interval (0, 1) lifted, both ends hollow
  beat('line-zoom', async (ctx) => {
    ctx.say('The real line.', 'Look.');
    ctx.frameNow([-0.4, -1, 1.4, 1.6]);
    const L = AP.line(ctx.scene, { span: [-0.5, 1.5] });
    await ctx.play(L.show());
    const iv = L.interval('u', [0, 1], { open: [true, true], lift: 0.3 });
    await ctx.play(iv.show());
    window.__t = { L, iv };
  });

  // intervals, a point and a brace on the line [−3, 8]: S = (−1, 4] lifted 1.2, T = [2, ∞) lavender lifted 2.2
  beat('line-iv', async (ctx) => {
    ctx.say('Two intervals.', 'Look.');
    ctx.frameNow([-3.6, -1.4, 8.6, 3.2]);
    const L = AP.line(ctx.scene, { span: [-3, 8] });
    await ctx.play(L.show());
    const S = L.interval('S', [-1, 4], { open: [true, false], lift: 1.2 });
    const T = L.interval('T', [2, Infinity], { color: '#C08CE8', lift: 2.2 });
    const P = L.point('p', 6, { name: 'p' });
    const B = L.brace('d', 0, 6, { side: 'below', label: '6' });
    await ctx.play(S.show(), T.show(), P.show(), B.show());
    window.__t = { L, S, T, P, B, to: null };
  });

  // marks over equation lines (AP.sym): three lines with no world figure; the tests cancel, draw arrows and braces on them
  beat('sym', async (ctx) => {
    ctx.say('Marks.', 'Look.');
    ctx.frameNow([0, 0, 1, 1]);
    const Q = CH10.eqs(ctx.scene, { place: 'top', size: 30 });
    const a = Q.add('\\frac{x\\,x\\,x}{x\\,x}', { id: 'frac' });
    const b = Q.add('12(25 + x)', { id: 'dist' });
    const c = Q.add('2 \\cdot 2 \\cdot 2 \\cdot 2', { id: 'pow' });
    await ctx.play(a.anim, b.anim, c.anim);
    window.__t = { Q };
  });

  // an arrow from the 12 to the x of 12(25 + x), built in the beat, so a resize rebuilds it
  beat('sym-arrow', async (ctx) => {
    ctx.say('Distribute.', 'Look.');
    ctx.frameNow([0, 0, 1, 1]);
    const Q = CH10.eqs(ctx.scene, { place: 'top', size: 30 });
    const a = Q.add('12(25 + x)', { id: 'dist' });
    await ctx.play(a.anim);
    const arr = AP.sym.arrow(Q, { id: 'dist', frag: '12' }, { id: 'dist', frag: 'x' }, { color: '#EE8FC6', label: 'F' });
    await ctx.play(arr.show());
    window.__t = { Q, arr };
  });

  // AP.area: (2x + 3)(x + 4) as a rectangle, x drawn as 2.5
  beat('area', async (ctx) => {
    ctx.say('An area.', 'Look.');
    ctx.frameNow([-2, -2, 10, 8.4]);
    const TILE = [['2x^2', '8x'], ['3x', '12']];
    const A = AP.area(ctx.scene, { at: [0, 0], across: [{ tex: '2x', len: 5 }, { tex: '3', len: 3 }], up: [{ tex: 'x', len: 2.5 }, { tex: '4', len: 4 }], tile: (i, j) => TILE[i][j] });
    await ctx.play(A.show());
    window.__t = { A };
  });

  // AP.area: √2 · (3 + 5), to merge into 8√2
  beat('area-root', async (ctx) => {
    ctx.say('Like roots.', 'Look.');
    ctx.frameNow([-1.6, -1.6, 9.6, 3.2]);
    const A = AP.area(ctx.scene, { up: [{ tex: '\\sqrt2', len: 1.414 }], across: [{ tex: '3', len: 3 }, { tex: '5', len: 5 }], tile: (i) => (i ? '5\\sqrt2' : '3\\sqrt2') });
    await ctx.play(A.show());
    window.__t = { A };
  });

  window.LESSON = { title: 'AP Fixture', beats };
})();
