// One beat per chapter 4 widget: the browser tests jump to a beat with player.goTo(i) and drive it with real input.
// Handles are left on window.__t (by beat id) for the tests to inspect.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { if (id === 'poly') ctx.scene.clear(); return run(ctx); } });
  window.__t = {};
  window.__rel = { frames: [], turn: [] };
  const TRI = { A: [-4.5, -2], B: [0.5, -2], C: [-3, 2] };

  beat('poly', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Figures.', 'Look.');
    ctx.frameNow([-6, -4, 9, 4]);
    const abc = CH4.poly(ctx.scene, TRI, { labels: { C: 'C′' } });
    // a turned-over copy on the right (mirror of ABC across x = 2), and a turned copy (ABC turned 90 degrees, shifted)
    const m = CH4.reflect([TRI.A, TRI.B, TRI.C], [2, 0], [2, 1]);
    const def = CH4.poly(ctx.scene, { D: m[0], E: m[1], F: m[2] }, { color: '#888888' });
    const rot = [TRI.A, TRI.B, TRI.C].map((p) => G.add(G.rotate(p, [0, 0], 90), [5, 0.5]));
    const pqr = CH4.poly(ctx.scene, { P: rot[0], Q: rot[1], R: rot[2] }, { labels: false, dash: [6, 4] });
    await ctx.play(abc.show(), def.show());
    await ctx.play(abc.mark('AB', { n: 1, color: '#f0ac5f' }), abc.mark('BC', { n: 2, color: '#ee8fc6' }), abc.mark('C', { n: 2, color: '#c08ce8' }));
    const len = abc.measure('AB', { digits: 2 });
    const ang = abc.measure('B');
    await ctx.play(E.Write(len), E.Write(ang), abc.angle('A', { color: '#5cd0b3' }).show());
    const copy = abc.copy();
    const copy2 = abc.copy({ labels: true });
    await ctx.play(copy.show(), copy2.show());
    await ctx.play(copy.moveOnto(def, 'ABC'));        // turned over
    await ctx.play(copy2.moveOnto(pqr, 'ABC'));       // turned only
    window.__t.poly = { abc, def, pqr, copy, copy2, len, ang };
  });

  beat('pick1', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Pick one.', 'Tap a side or an angle.');
    ctx.frameNow([-6, -4, 2, 4]);
    const f = CH4.poly(ctx.scene, TRI);
    await ctx.play(f.show());
    const ids = ['AB', 'BC', 'CA', 'A', 'B', 'C'];
    const w = CH4.pick(ctx.scene, ids.map((id) => ({ id, fig: f, part: id })));
    window.__t.pick1 = { f, w };
    await ctx.ask(w, { default: 'BC' });
    await ctx.play(w.reveal(window.__right1 || 'BC'));
  });

  beat('pick2', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Pick two.', 'Tap two sides.');
    ctx.frameNow([-6, -4, 2, 4]);
    const f = CH4.poly(ctx.scene, TRI);
    await ctx.play(f.show());
    const w = CH4.pick(ctx.scene, ['AB', 'BC', 'CA'].map((id) => ({ id, fig: f, part: id })), { need: 2, markWrong: true });
    window.__t.pick2 = { f, w };
    await ctx.ask(w, { default: ['AB', 'CA'] });
    await ctx.play(w.reveal(['AB', 'CA']));
  });

  beat('tools', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Tools.', 'Watch.');
    ctx.frameNow([-8, -4, 8, 5]);
    const A = [-6, 2], B = [-2, 3], C = [-4, -2];
    const ab = CH4.poly(ctx.scene, { A, B, X: [-4, 4.5] }, { labels: false });
    const se = CH4.straightedge(ctx.scene, { at: [2, 4], len: 6 });
    const c = CH4.compass(ctx.scene, { at: [3, -1.5], r: 2, heading: 60 });
    await ctx.play(se.show(), c.show());
    const l = se.draw([-7, -2], [7, -2], { extend: 0.5 });
    await ctx.play(l.anim);
    await ctx.play(c.setTo(A, B));
    await ctx.play(c.glow('#f0ac5f'));
    await ctx.play(c.moveTo(C));
    const arc = c.arc(-25, 25);
    await ctx.play(arc.anim);
    const circ = c.circle({ color: '#888888', dash: [5, 4] });
    await ctx.play(circ.anim);
    const ray = se.draw(C, [-2, 0], { ray: true, extend: 1, color: '#58c4dd' });
    await ctx.play(ray.anim);
    const rusty = CH4.compass(ctx.scene, { at: [5, 2], r: 1.5, heading: 0, rust: true });
    await ctx.play(rusty.show());
    await ctx.play(rusty.open(3));
    window.__t.tools = { ab, se, c, l, arc, circ, ray, rusty };
  });

  beat('frames', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Push them.', 'Drag the white dots.');
    ctx.frameNow([-7, -2.5, 4, 3.5]);
    const tri = CH4.frame(ctx.scene, { pts: [[-6, -1.5], [-4, -1.5], [-5, 1.098]], pins: [0, 1], drag: 2 });
    const sq = CH4.frame(ctx.scene, { pts: [[-1, -1.5], [2, -1.5], [2, 1.5], [-1, 1.5]], pins: [0, 1], drag: 3, colors: ['#f0ac5f', '#ee8fc6', '#8c93f5', '#5cd0b3'] });
    await ctx.play(tri.show(), sq.show());
    const pushed = ctx.store.pushed || (ctx.store.pushed = {});
    tri.onRelease((r) => { window.__rel.frames.push(['tri', r.moved]); if (r.moved >= 0.5) pushed.tri = true; ctx.poke(); });
    sq.onRelease((r) => { window.__rel.frames.push(['sq', r.moved]); ctx.store.sqAngle = sq.angle(); if (r.moved >= 0.5) pushed.sq = true; ctx.poke(); });
    window.__t.frames = { tri, sq };
    await ctx.explore({ done: () => !!(pushed.tri && pushed.sq) });
    if (ctx.store.sqAngle !== undefined) sq.setAngle(ctx.store.sqAngle);
    tri.lock(); sq.lock();
  });

  beat('bend', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Turn and bend.', 'Drag the white dot.');
    ctx.frameNow([-6, -3, 6, 4]);
    const P = [-2, -1.5], U = [2, -1.5];
    const s0 = CH4.fourBar(P, U, 3, 3.5, 2.5, 100);
    const puma = CH4.frame(ctx.scene, { pts: [P, U, s0.p3, s0.p4], pins: [0, 1], drag: 2, range: [40, 160] });
    const turn = CH4.frame(ctx.scene, { pts: [[-5, 2], [-3.5, 2], [-4.5, 3.2]], pins: [0], drag: 1 });
    await ctx.play(puma.show(), turn.show());
    await ctx.play(puma.bendTo(70));
    await ctx.play(puma.bendTo(115, { runTime: 0.6 }));
    turn.onRelease((r) => { window.__rel.turn.push(r.moved); ctx.store.turnAngle = turn.angle(); ctx.poke(); });
    window.__t.bend = { puma, turn, s0 };
    await ctx.explore({ done: () => window.__rel.turn.length > 0 || ctx.store.turnAngle !== undefined });
    if (ctx.store.turnAngle !== undefined) turn.setAngle(ctx.store.turnAngle);
  });

  beat('proof', async (ctx) => {
    ctx.scene.clear();
    ctx.say('A proof, page two.', 'Read.');
    const pr = CH4.proof(ctx.scene, [
      { id: 'a', s: '\\angle DAB = \\angle ECB', r: 'Equal Right Angles Theorem' },
      { id: 'b', s: 'CB = BA', r: 'Given' },
      { id: 'c', s: '\\triangle ABD \\cong \\triangle CBE', r: 'A.S.A. Postulate' },
      { id: 'd', s: 'AD = CE', r: 'Corresponding parts of congruent triangles are equal' },
    ], { start: 5 });
    pr.blank('d', 's');
    await ctx.play(pr.show());
    await ctx.play(pr.fill('d', 's', 'AD = CE'));
    window.__t.proof = { pr };
  });

  // small figures on a phone: triangle FEB and two triangles sharing AB, framed wide so a unit is about 20 px at 360 px
  beat('febPick', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Pick an angle.', 'Tap an angle.');
    ctx.frameNow(window.__febFrame || [-8, -4.5, 8, 4.5]);
    const f = CH4.poly(ctx.scene, { F: [-3.5, -1], E: [3.5, -1], B: [-1.5, 0.9] });
    await ctx.play(f.show());
    const w = CH4.pick(ctx.scene, ['F', 'E', 'B'].map((id) => ({ id, fig: f, part: id })));
    window.__t.febPick = { f, w };
    await ctx.ask(w, { default: 'B' });
  });

  beat('ex1Pick', async (ctx) => {
    ctx.scene.clear();
    ctx.say('Pick an angle.', 'Tap an angle.');
    ctx.frameNow(window.__ex1Frame || [-8, -4.5, 8, 4.5]);
    const A = [0, 3], B = [0, -2.5];
    const abc = CH4.poly(ctx.scene, { A, B, C: [-3, -0.5] });
    const abd = CH4.poly(ctx.scene, { A, B, D: [3, -0.5] }, { omit: ['BA'], labels: false });
    await ctx.play(abc.show(), abd.show());
    const ids = { CAB: abc, DAB: abd, C: abc, D: abd, ABC: abc, ABD: abd };
    const w = CH4.pick(ctx.scene, Object.keys(ids).map((id) => ({ id, fig: ids[id], part: id })));
    window.__t.ex1Pick = { abc, abd, w };
    await ctx.ask(w, { default: 'CAB' });
  });

  beat('end', async (ctx) => { ctx.say('The end.', 'Done.'); });

  window.LESSON = { title: 'Chapter 4 Fixture', beats };
})();
