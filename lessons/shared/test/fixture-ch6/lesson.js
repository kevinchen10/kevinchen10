// One beat per Chapter 6 widget: the browser tests jump to a beat with player.goTo(i) and drive it with real mouse and touch input.
// Handles are left on window.__t for the tests to inspect. Built in a temp folder next to a link to lessons/shared, as a lesson is.
(function () {
  const { Create, FadeIn, Line } = E;
  const C = CH6.COLORS;
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  window.__rel = [];
  window.__pay = [];
  const BOX = [-6.5, -3.4, 6.5, 3.4];
  const crossFig = (ctx, o = {}) => CH6.cross(ctx.scene, Object.assign({ A: [0.746, 1.6], B: [-0.746, -1.6], t: 65, h1: 0, h2: 0, box: BOX, colors: { t: C.LAVENDER } }, o));

  beat('pick', async (ctx) => {
    ctx.say('Which angle at B corresponds to angle 3?', 'Tap one of the angles at B.');
    const X = crossFig(ctx);
    ctx.frameNow(X.region(0.2));
    await ctx.play(X.show());
    await ctx.play(X.angles());
    const w = X.pick({ ids: [5, 6, 7, 8], markWrong: true });
    window.__t = { X, w };
    await ctx.ask(w, { default: 7 });
    await ctx.play(w.reveal(7));
  });

  beat('turn', async (ctx) => {
    ctx.say('Turn line two.', 'Drag the white handle on line two.');
    const X = crossFig(ctx);
    ctx.frameNow(X.region(0.2));
    await ctx.play(X.show());
    await ctx.play(X.angles({ ids: [2, 6], color: C.GOLD, label: 'measure' }));
    const mm = X.meetMark();
    await ctx.play(mm.show());
    const w = X.turn('l2', { handleAt: 6, onRelease: (p) => { window.__rel.push(p); ctx.poke(); } });
    w.on((p) => window.__pay.push(p));
    window.__t = { X, w, mm };
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  beat('compass', async (ctx) => {
    ctx.say('Construct the perpendicular.', 'Watch.');
    ctx.frameNow([-5, -1.2, 5, 3.6]);
    const P = [0, 0];
    const ell = CH6.line(ctx.scene, [-5, 0], [5, 0], { box: [-5, -1.2, 5, 3.6], name: '\\ell' });
    await ctx.play(ell.show());
    const kit = CH6.compass(ctx.scene);
    await ctx.play(kit.dot(P, 'P', { dir: -90 }));
    await ctx.play(kit.arc(P, 2, 150, 210, { runTime: 0.8 }), kit.arc(P, 2, -30, 30, { runTime: 0.8 }));
    const [Cpt] = CH6.circles([-2, 0], 3.2, [2, 0], 3.2);
    await ctx.play(kit.measure([-2, 0], Cpt));
    await ctx.play(kit.arc([-2, 0], 3.2, 40, 70, { runTime: 0.8 }), kit.arc([2, 0], 3.2, 140, 110, { dir: 'cw', runTime: 0.8 }));
    await ctx.play(kit.dot(Cpt, 'C', { dir: 45 }));
    const se = kit.straightedge(P, Cpt, { box: [-5, -1.2, 5, 3.6] });
    await ctx.play(se.anim);
    window.__t = { kit, se, ell, Cpt };
  });

  beat('slider', async (ctx) => {
    ctx.say('Slide F.', 'Drag the white point F along the line.');
    const box = [-6.5, -1.2, 6.5, 4.2];
    ctx.frameNow(box);
    const ell = CH6.line(ctx.scene, [-6.5, 0], [6.5, 0], { box, name: '\\ell' });
    await ctx.play(ell.show());
    const s = CH6.slider(ctx.scene, [-5, 0], [5, 0], { snap: 0.1, start: [-3, 0], id: 'F', onRelease: (p) => { window.__rel.push(p); ctx.poke(); } });
    s.on((p) => window.__pay.push(p));
    const P = [0.6, 3];
    const seg = Line(P, s.point(), { stroke: C.WHITE, width: 2, z: 5 });
    seg.addUpdater((m) => { m.pts = [P, s.point()]; });
    ctx.scene.add(seg);
    const arc = AN.arc(ctx.scene, () => s.point(), [7, 0], P, { color: C.GOLD, label: 'measure' });
    await ctx.play(arc.show());
    window.__t = { s, arc };
    await ctx.explore({ done: () => window.__rel.length >= 1 });
  });

  beat('triangle', async (ctx) => {
    ctx.say('A triangle.', 'Look.');
    const tri = CH6.triangle(ctx.scene, { pts: { A: [-3, 0], B: [3, 0], C: [1.046, 3.468] } });
    ctx.frameNow(tri.region(1));
    await ctx.play(tri.show());
    const arcs = { A: tri.angle('A', { color: C.GOLD }), B: tri.angle('B', { color: C.PINK }), C: tri.angle('C', { color: C.PERIWINKLE, digits: 1 }) };
    const tk = tri.ticks('BA', 2);
    await ctx.play(arcs.A.show(), arcs.B.show(), arcs.C.show(), tk.show());
    window.__t = { tri, arcs, tk };
  });

  beat('card', async (ctx) => {
    ctx.say('A card and a list.', 'Read.');
    const card = CH6.card(ctx, { name: 'Corresponding Angles Test', text: 'If two lines form equal corresponding angles with a transversal, then the lines are parallel: $\\ell_1 \\parallel \\ell_2$.' });
    await ctx.play(card.show());
    await ctx.play(card.flash());
    const icon = (b) => [new E.PathMob([[b[0], b[1] + b[3]], [b[0] + b[2], b[1]]], { space: 'hud', stroke: C.GOLD, width: 2, z: 30 })];
    const keep = CH6.keep(ctx, [
      'A transversal crosses two lines at two points, making 8 angles.',
      { row: 'Corresponding equal → parallel.', icon },
      [['Alternate interior ', C.PINK], ['equal → parallel.', C.WHITE]],
      'Same-side interior add to $180^\\circ$ → parallel.',
      'Two lines ⊥ a third (in a plane) → parallel.',
    ], { insets: card.inset() });
    await ctx.play(keep.show({ lag: 0.3 }));
    window.__t = { card, keep };
  });

  beat('lines', async (ctx) => {
    ctx.say('Lines and marks.', 'Look.');
    const box = [-6, -3, 6, 3];
    ctx.frameNow(box);
    const a = CH6.line(ctx.scene, [-5, 1.5], [5, 1.5], { box, name: 'a' });
    const b = CH6.line(ctx.scene, [-5, -1.5], [5, -1.5], { span: [1, 9], name: 'b', nameAt: 0.5, dash: [6, 4] });
    const pm = [CH6.parallelMarks(ctx.scene, [-5, 1.5], [5, 1.5], 2, { at: 0.3 }), CH6.parallelMarks(ctx.scene, [-5, -1.5], [5, -1.5], 2, { at: 0.3, dash: true })];
    const tk = CH6.ticks(ctx.scene, [-4, 0], [0, 0], 3);
    const seg = Line([-4, 0], [0, 0], { stroke: C.WHITE, width: 2, z: 5 });
    await ctx.play(a.show(), b.show());
    await ctx.play(Create(seg), ...pm.map((m) => m.show()), tk.show());
    window.__t = { a, b, pm, tk };
  });

  // a tilting line n through P over the line l through D, PD perpendicular to l: where n meets l is off the stage to the left
  beat('meet-tilt', async (ctx) => {
    ctx.say('Where does n meet the line?', 'Look at the arrow.');
    const X = CH6.cross(ctx.scene, { A: [0, 2], B: [0, 0], t: 90, h1: 12, h2: 0, box: [-6.5, -1, 6.5, 3.6],
      names: { A: 'P', B: 'D', l1: 'n', l2: '\\ell', t: '' } });
    ctx.frameNow(X.region(0.2));
    await ctx.play(X.show());
    const mm = X.meetMark({ name: 'C', from: 'B' });
    await ctx.play(mm.show());
    window.__t = { X, mm };
  });

  window.LESSON = { title: 'Chapter 6 Fixture', beats };
})();
