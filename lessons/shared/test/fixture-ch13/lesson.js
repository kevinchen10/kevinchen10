// One beat per Chapter 13 part, with numbers the Chapter 13 lessons use. The browser tests jump to a beat with player.goTo(i)
// and drive it with real input. Parts are left on window.__t for the tests to inspect; explore beats keep their drafts in
// ctx.store and restore them with setDraft, as a lesson does, so a resize rebuild can be checked.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  const { LAVENDER, TEAL } = CH13.COLORS;
  window.__ev = [];

  // two handles: P rides an arc of a circle (5 degree steps, a magnet at 150 degrees); Q is free in a box with a magnet at a stone
  beat('handle', async (ctx) => {
    ctx.say('Drag P or Q.', 'Drag P or Q.');
    ctx.frameNow([-5, -3.6, 5, 3.6]);
    const st = ctx.store;
    const circ = CH13.circle(ctx.scene, { c: [0, 0], r: 3, color: TEAL });
    const on = CH13.onCircle([0, 0], 3, { from: 25, to: 185, snapDeg: 5 });
    const stone = [-3, -2];
    const P = CH13.handle(ctx.scene, on([0, 3]), { id: 'P', label: 'P', project: on, magnet: [{ onto: on([-1, Math.tan(150 * Math.PI / 180) * -1]), within: 0.5 }] });
    const Q = CH13.handle(ctx.scene, [2, -2], { id: 'Q', label: 'Q', labelDir: -45, bounds: [-4, -3, 4, -0.5], magnet: [{ onto: stone, within: 0.5 }],
      onRelease: (p) => window.__ev.push(['Q', p]) });
    const stoneDot = new E.Dot(stone, { r: 5, style: { fill: '#888888', stroke: 'none' } });
    ctx.scene.add(stoneDot);
    await ctx.play(circ.show({ runTime: 0.4 }));
    await ctx.play(P.show(), Q.show());
    for (const H of [P, Q]) H.on((e) => { st[H.id] = e.p; if (e.released) st.released = true; window.__ev.push([H.id, e.released ? 'release' : e.restored ? 'restored' : 'move']); ctx.poke(); });
    if (st.P) P.setDraft(st.P);
    if (st.Q) Q.setDraft(st.Q);
    window.__t = { circ, P, Q, on };
    // progress lives in ctx.store: releases() counts from the last rebuild
    await ctx.explore({ done: () => !!st.released });
  });

  // a triangle whose corners drag, with its circumcircle and perpendicular bisectors live; right and equilateral snaps
  beat('tri', async (ctx) => {
    ctx.say('Drag a corner.', 'Drag a corner.');
    ctx.frameNow([-5, -3.2, 5, 4.4]);
    const st = ctx.store;
    const T = CH13.tri(ctx.scene, { A: [-3, -1.6], B: [3.2, -1.6], C: [0.4, 2.8] }, { bounds: [-4.5, -2.6, 4.5, 4.2], snap: { right: 4, equilateral: 0.3 } });
    const circ = CH13.circle(ctx.scene, { through: [T.p('A'), T.p('B'), T.p('C')], color: TEAL });
    const fam = CH13.family(ctx.scene, T, 'perpBisector', { meet: { name: 'P' } });
    await ctx.play(T.show());
    await ctx.play(fam.show());
    await ctx.play(circ.show(), fam.showMeet());
    if (st.tri) { T.setDraft(st.tri); if (st.lockTri) T.lock(); }
    T.on((e) => { st.tri = T.draft; if (e.released) { st.released = true; window.__ev.push(['tri', e.id]); } ctx.poke(); });
    window.__t = { T, circ, fam };
    await ctx.explore({ done: () => !!st.released });
  });

  // a fixed triangle with its medians, altitudes and angle bisectors, an incircle; it morphs to an obtuse triangle
  beat('centers', async (ctx) => {
    ctx.say('Four families.', 'Watch.');
    ctx.frameNow([-5.2, -4.6, 5.2, 3.2]);
    const T = CH13.tri(ctx.scene, { A: [-4, -2], B: [3, -2], C: [2, 2.4] }, { handles: [] });
    const med = CH13.family(ctx.scene, T, 'median', { meet: { name: 'G' } });
    const alt = CH13.family(ctx.scene, T, 'altitude', { meet: { name: 'H' } });
    const bis = CH13.family(ctx.scene, T, 'angleBisector', { meet: { name: 'I' } });
    const inc = CH13.circle(ctx.scene, { inscribed: [T.p('A'), T.p('B'), T.p('C')], color: '#f0ac5f', dash: [6, 5] });
    await ctx.play(T.show());
    await ctx.play(med.show(), alt.show(), bis.show());
    await ctx.play(med.showMeet(), alt.showMeet(), bis.showMeet(), inc.show());
    await ctx.play(T.morphTo({ C: [3.8, 1.6] }, { runTime: 1 }));
    window.__t = { T, med, alt, bis, inc };
  });

  // cevians from three handles on the sides, with the gray gap while they miss
  beat('cevians', async (ctx) => {
    ctx.say('Drag the feet.', 'Drag the feet.');
    ctx.frameNow([-3.4, -2.8, 3.4, 4.4]);
    const st = ctx.store;
    const A = [-1.3, 3.879], B = [-2.5, -2], C = [2.5, -2];
    const T = CH13.tri(ctx.scene, { A, B, C }, { handles: [] });
    const X = CH13.handle(ctx.scene, [-2.1, -0.04], { id: 'X', label: 'X', labelDir: 180, project: CH13.onSegment(A, B, { t0: 0.12, t1: 0.88 }) });
    const Y = CH13.handle(ctx.scene, [-0.5, -2], { id: 'Y', label: 'Y', labelDir: -90, project: CH13.onSegment(B, C, { t0: 0.12, t1: 0.88 }) });
    const Z = CH13.handle(ctx.scene, [0.871, 0.52], { id: 'Z', label: 'Z', labelDir: 0, project: CH13.onSegment(C, A, { t0: 0.12, t1: 0.88 }) });
    const fam = CH13.family(ctx.scene, T, 'cevian', { feet: { A: Y.p, B: Z.p, C: X.p }, gap: true, meet: { name: 'P' } });
    await ctx.play(T.show());
    await ctx.play(X.show(), Y.show(), Z.show());
    await ctx.play(fam.show(), fam.showMeet());
    for (const H of [X, Y, Z]) { if (st[H.id]) H.setDraft(st[H.id]); H.on((e) => { st[H.id] = e.p; if (e.released) st.released = true; ctx.poke(); }); }
    window.__t = { T, X, Y, Z, fam, ceva: () => CH13.ceva(A, B, C, X.pt(), Y.pt(), Z.pt()) };
    await ctx.explore({ done: () => !!st.released });
  });

  // straightedge and compass: a perpendicular bisector, an equilateral triangle, a circle, marks
  beat('construct', async (ctx) => {
    ctx.say('Construct.', 'Watch.');
    ctx.frameNow([-5, -6.2, 5, 4.4]);
    const K = CH13.construct(ctx.scene);
    const A = [-2.4, -1.4], B = [2.6, -1.4];
    await ctx.play(K.mark(A, 'A', { dir: 200 }), K.mark(B, 'B', { dir: -20 }));
    const pb = K.perpBisector(A, B);
    await ctx.play(pb.anim);
    await ctx.play(pb.line.recolor(LAVENDER));
    const eq = K.equilateral(A, B, { side: -1 });
    await ctx.play(eq.anim);
    const ci = K.circle(pb.mid, A);
    await ctx.play(ci.anim);
    window.__t = { K, pb, eq, ci, A, B };
  });

  // more recipes: an angle bisector, a perpendicular from a point and at a point, a copied length; then the arcs clear
  beat('construct2', async (ctx) => {
    ctx.say('Construct more.', 'Watch.');
    ctx.frameNow([-5, -3.6, 5, 4.2]);
    const K = CH13.construct(ctx.scene);
    const V = [-3.5, -2], a = [3, -2], b = [0.5, 3.2], P = [1.5, 3], Q = [-1, -2];
    await ctx.play(K.line(V, a, { segment: true }).anim, K.line(V, b, { segment: true }).anim, K.mark(P, 'P'), K.mark(Q, 'Q', { dir: -90 }));
    const ab = K.angleBisector(V, a, b);
    await ctx.play(ab.anim);
    const pf = K.perpFrom(P, V, a);
    await ctx.play(pf.anim);
    const pa = K.perpAt(Q, V, a, { len: 1.5 });
    await ctx.play(pa.anim);
    const cp = K.copy([V, Q], a, { line: [V, a] }, { name: ['E', 'F'] });
    await ctx.play(cp.anim);
    const nArcs = K.compass.marks.length;
    await ctx.play(K.clear());
    window.__t = { K, ab, pf, pa, cp, V, a, b, P, Q, nArcs };
  });

  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-5, -3.6, 5, 3.6]); });

  window.LESSON = { title: 'Chapter 13 Fixture', beats };
})();
