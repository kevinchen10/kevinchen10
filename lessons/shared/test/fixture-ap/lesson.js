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

  // typed answers with forms (AP.answer's vars, form, keys and ledger), no world figure: the expression asked about sits in the
  // free area the block leaves
  const typed = (id, tex, spec) => beat(id, async (ctx) => {
    ctx.say('Your turn.', 'Type the answer, then press Check.');
    const ans = AP.answer(ctx, spec);
    const ins = E.mergeInsets(ctx.scene.baseInsets, ans.insets), sz = ctx.scene.size;
    const at = [ins.left + (sz.w - ins.left - ins.right) / 2, ins.top + (sz.h - ins.top - ins.bottom) / 2];
    const lab = new E.Label(tex, { space: 'hud', at, size: sz.w < 700 ? 30 : 40, attrs: { 'data-fx': 'expr' } });
    ctx.scene.add(lab);
    window.__t = { ans, result: null };
    ans.then((r) => { window.__t.result = r; ctx.poke(); });
    await ctx.explore({ done: () => !!(window.__t && window.__t.result && window.__t.result.right) });
  });
  typed('ans-abs', '\\lvert \\sqrt{5} - 3 \\rvert', {
    prompt: 'Write |√5 − 3| without the absolute value bars.', answer: '3-√5', vars: [], form: ['exact', 'noAbs'],
    keys: { drop: ['x', 'π', '±', '^'] },
    hints: [['√5-3', 'That’s negative: √5 ≈ 2.24 is less than 3. Bars never give a negative.'], ['3+√5', 'That’s the distance from −√5 to 3. Which is bigger, √5 or 3?']],
    fallback: 'Decide the sign of √5 − 3 first. If it’s negative, |a| = −a.',
  });
  typed('ans-root', '\\sqrt{12} + \\sqrt{75}', {
    prompt: 'Write √12 + √75 in simplest radical form.', answer: '7√3', vars: [], form: ['exact', 'simplestRadical'],
    keys: { drop: ['x'], add: ['|'] },
    hints: [['√87', 'Roots don’t add like that: √12 + √75 isn’t √(12 + 75). Take the squares out first.']],
    fallback: 'Find the biggest square factor under each root.',
  });
  typed('ans-fac', '6x^2 + x - 12', {
    prompt: 'Factor 6x² + x − 12.', answer: '(3x-4)(2x+3)', lo: -6, hi: 6, form: ['exact', 'factored'], id: 'fac-ledger', preview: '',
    formMsg: { factored: 'Right value; now write it as a product.' },
    hints: [['(3x+4)(2x-3)', 'Check the middle term: that gives −9x + 8x = −x. Swap the signs.']],
    fallback: 'Look for two factors of 6 · (−12) that add to 1.',
  });
  typed('ans-frac', '\\dfrac{2}{x + 1} + \\dfrac{1}{x - 3}', {
    prompt: 'Write 2/(x + 1) + 1/(x − 3) as one fraction.', answer: '(3x-5)/((x+1)(x-3))', lo: -6, hi: 6, form: ['exact', 'oneFraction'],
    preview: '', keys: { drop: ['π', '√', '±'] },
    hints: [['3/(2x-2)', 'That adds the tops and adds the bottoms. Rewrite both over (x + 1)(x − 3) first, then add the tops.']],
    fallback: 'Use the LCD (x + 1)(x − 3): the tops become 2(x − 3) and x + 1. Add them over it.',
  });
  typed('ans-cx', '\\dfrac{7 + i}{1 - i}', {
    prompt: 'Write (7 + i)/(1 − i) in the form a + bi.', answer: '3+4i', vars: ['x'], complex: true, form: ['exact', 'aPlusBi'],
    keys: { drop: ['x', 'π', '√', '^'], add: ['i'] },
    hints: [['7-i', 'That divides part by part, but a quotient mixes the parts. Multiply top and bottom by 1 + i.'],
      ['4+4i', 'Check i²: the top is (7 + i)(1 + i) = 7 + 8i + i², and i² = −1, so it’s 6 + 8i.']],
    fallback: 'Multiply top and bottom by the conjugate of the bottom, 1 + i. The bottom becomes 1² + 1² = 2.',
  });
  typed('ans-eq', '3x - 2y = 8', {
    prompt: 'Find an equation of the line through (3, 1) perpendicular to 3x − 2y = 8.', answer: 'y=-2/3x+3', kind: 'equation',
    vars: ['x', 'y'], lo: -6, hi: 6, form: ['exact'], keys: { add: ['y', '='], drop: ['π', '√'] },
    hints: [['y=2/3x-1', 'That’s the reciprocal 2/3, but perpendicular slopes also have opposite signs.'],
      ['y=-3/2x+11/2', '−3/2 flips the sign but not the fraction. Use the negative reciprocal of 3/2.'],
      ['y=-2/3x+1', 'Right slope, but check (3, 1): this line gives y = −1 at x = 3.']],
    fallback: 'Find the slope of 3x − 2y = 8, take its negative reciprocal, then use the point (3, 1).',
  });
  typed('ans-iv', 'x^2 \\ge x + 12', {
    prompt: 'Solve x² ≥ x + 12. Write the answer in interval notation.', answer: '(-∞,-3]∪[4,∞)', kind: 'interval',
    hints: [['[4,∞)', 'x = −5 works too: 25 ≥ 7. Look at the left side of the line.'],
      ['[-3,4]', 'That’s where (x + 3)(x − 4) is negative. ≥ asks where it’s positive or 0.']],
    fallback: 'Move everything to one side, factor, and test one number in each piece of the line.',
  });
  typed('ans-iv3', 'x^3 - 2x^2 - x \\le -2', {
    prompt: 'Solve x³ − 2x² − x ≤ −2. Type the solution as intervals.', answer: '(−∞,−1]∪[1,2]', kind: 'interval', form: [],
    hints: [['[−1,2]', 'Test x = 0: 0 ≤ −2 is false. A cubic isn’t a U: between −1 and 1 this one is above the axis.'],
      ['[1,2]', 'That stretch is right, but left of −1 the cubic is below the axis too: it rises from far below.'],
      ['[−1,1]∪[2,∞)', 'Those are the stretches on or above the axis (≥ 0). We want on or below.']],
    fallback: 'Move −2 across: x³ − 2x² − x + 2 ≤ 0. Sketch the cubic through −1, 1 and 2; keep where it’s on or below the axis.',
  });

  window.LESSON = { title: 'AP Fixture', beats };
})();
