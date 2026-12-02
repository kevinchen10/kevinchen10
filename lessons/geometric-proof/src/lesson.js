// The lesson, part 1: steps 1–11 of the design (hook, guesses, the proof of Elements I.20).
// Every beat is an async function. Objects that later beats reuse live in S, which beat 1
// resets, so replaying beats 1..n from scratch always rebuilds the same picture.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, VGroup, Create, Uncreate, Write, FadeIn, FadeOut,
    Transform, Rotate, MoveAlong, ShowPassingFlash, Indicate, LaggedStart, Succession, AnimGroup, Track, rate } = E;
  const K = {
    text: '#ffffff', muted: '#888888', faint: '#333333', guess: '#ffff00', truth: '#58c4dd',
    right: '#83c167', wrong: '#fc6255', a: '#5cd0b3', b: '#f0ac5f', c: '#ee8fc6', x: '#8c93f5', y: '#c08ce8',
  };
  const { A, C, B, D } = G.LAWN;
  const S = {};
  const col = (k, s) => `\\textcolor{${K[k]}}{${s}}`;
  const T = { a: col('a', 'a'), b: col('b', 'b'), c: col('c', 'c'), x: col('x', 'x'), y: col('y', 'y') };
  const REG = {
    lawn: [-6, -6, 46, 36],
    swing: [-6, -8, 102, 36],
    abd: [-6, -9, 76, 36],
    panel: [-2, -104, 66, -54],
  };
  const fs = (ctx) => (ctx.narrow ? 16 : 18);
  const fmt = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
  const ptLabel = (name, p, dx, dy) => new Label(`\\mathit{${name}}`, { at: p, dx, dy, size: 19, color: K.text });
  const hudText = (s, at, o = {}) => Text(s, Object.assign({ at, space: 'hud', size: 15, color: K.text }, o));
  const arcAt = (v, p, q, o = {}) => {
    // Arc at vertex v sweeping from ray v->p to ray v->q the short way.
    let h0 = G.heading(v, p), h1 = G.heading(v, q);
    let d = ((h1 - h0) % 360 + 540) % 360 - 180;
    return new Arc(v, 0, h0, h0 + d, Object.assign({ rpx: 34, stroke: K.x, width: 2.5 }, o));
  };
  const arcMid = (v, p, q, px) => () => {
    const h0 = G.heading(v, p), h1 = G.heading(v, q);
    const d = ((h1 - h0) % 360 + 540) % 360 - 180;
    const a = (h0 + d / 2) * Math.PI / 180, r = px / root.scene.cam.s;
    return [v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)];
  };
  // World-space point to hud px.
  const toHud = (p) => root.scene.cam.toScreen(p);
  // Hide or show stored objects without removing them.
  const hide = (...ms) => ms.flat().filter(Boolean).map((m) => Transform(m, { opacity: 0 }, { runTime: 0.6 }));

  // The score line at the top of the stage: the learner's guess in yellow beside the truth in blue.
  function scoreLine(ctx, y = 20) {
    const lbl = new Label('', { space: 'hud', at: [ctx.size.w / 2, y], size: ctx.narrow ? 16 : 18, opacity: 0, z: 40 });
    ctx.scene.add(lbl);
    let mk = null;
    return {
      lbl,
      you(s) { lbl.setContent(`\\textcolor{${K.guess}}{\\text{you: ${s}}}`); lbl.set({ opacity: 1 }); },
      both(you, truth, verdict) {
        lbl.setContent(`\\textcolor{${K.guess}}{\\text{you: ${you}}}\\qquad\\textcolor{${K.truth}}{\\text{truth: ${truth}}}`);
        lbl.set({ opacity: 1 });
        if (verdict === true || verdict === false) {
          const wpx = lbl.el ? lbl.el.getBoundingClientRect().width : 160;
          mk = W.mark([ctx.size.w / 2 + wpx / 2 + 18, y], verdict, { space: 'hud', size: 20 });
          return Create(mk, { runTime: 0.5 });
        }
        return null;
      },
      mobs: () => [lbl, mk].filter(Boolean),
    };
  }
  // A bracket under segment p-q, drawn a fixed number of pixels below it, with a label.
  function bracket(p, q, tex, opts = {}) {
    const off = opts.off ?? 40, tick = 7;
    const br = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { space: 'hud', stroke: opts.color || K.text, width: 1.6, z: 6 });
    br.addUpdater((m) => { const a = toHud(p), b = toHud(q), y = Math.max(a[1], b[1]) + off; m.pts = [[a[0], y - tick], [a[0], y], [b[0], y], [b[0], y - tick]]; });
    const lbl = new Label(tex, { space: 'hud', at: () => { const a = toHud(p), b = toHud(q); return [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + off + 16]; }, size: opts.size || 18 });
    return { br, lbl };
  }
  root.LESSON_KIT = { K, S, T, REG, fs, fmt, ptLabel, hudText, arcAt, arcMid, toHud, hide, col, scoreLine, bracket };

  const beats = [];
  const beat = (id, run, extra = {}) => beats.push(Object.assign({ id, run }, extra));

  // ------------------------------------------------------------------ 1. the lawn
  beat('lawn', async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.caption('Almost every lawn with a corner has one: a bare line worn across the grass, where people stopped walking the long way round.');
    ctx.frameNow(REG.lawn, { pad: 30 });
    const rnd = G.mulberry32(7);
    S.grass = [];
    while (S.grass.length < 170) {
      const p = [1 + rnd() * 38, 1 + rnd() * 28];
      const t = G.projectToPath([A, B], p);
      if (G.dist(t.point, p) < 2.2) continue; // the worn line is bare
      const ang = (70 + rnd() * 40) * Math.PI / 180, L = 0.9 + rnd() * 0.5;
      S.grass.push(Line(p, [p[0] + L * Math.cos(ang), p[1] + L * Math.sin(ang)], { stroke: K.faint, width: 1.4 }));
    }
    await ctx.play(LaggedStart(S.grass.map((g) => FadeIn(g, { runTime: 0.6 })), { lagRatio: 0.012 }));
    S.legA = Line(A, C, { stroke: K.a, width: 4, z: 5 });
    S.legB = Line(C, B, { stroke: K.b, width: 4, z: 5 });
    await ctx.play(Succession([Create(S.legA, { runTime: 0.9 }), Create(S.legB, { runTime: 0.7 })]));
    const walkers = [0, 1, 2].map(() => new Dot(A, { r: 4, z: 8 }));
    await ctx.play(LaggedStart(walkers.map((w) => MoveAlong(w, [A, C, B], { runTime: 2.2 })), { lagRatio: 0.3 }));
    await ctx.play(FadeOut(walkers, { runTime: 0.3 }));
    S.worn = Line(A, B, { stroke: K.c, width: 10, opacity: 0.22, z: 3 });
    S.short = Line(A, B, { stroke: K.c, width: 2.5, z: 4 });
    const cutters = [0, 1, 2, 3, 4].map(() => new Dot(A, { r: 4, z: 8 }));
    await ctx.play(
      LaggedStart(cutters.map((w) => MoveAlong(w, [A, B], { runTime: 1.5 })), { lagRatio: 0.25 }),
      Create(S.worn, { runTime: 2.4 }), Create(S.short, { runTime: 2.6 }),
    );
    await ctx.play(FadeOut(cutters, { runTime: 0.3 }));
  });

  // ------------------------------------------------------------------ 2. rope guess
  beat('rope', async (ctx) => {
    ctx.caption('Lay a rope as long as the shortcut along the paved path. Where would it run out? Drag the marker to your guess.');
    S.la = new Label('40\\text{ m}', { at: [20, 0], dy: 22, color: K.a, size: fs(ctx) });
    S.lb = new Label('30\\text{ m}', { at: [40, 15], dx: 34, color: K.b, size: fs(ctx) });
    S.lc = new Label('?', { at: [20, 15], dx: -12, dy: -14, color: K.c, size: fs(ctx) + 2 });
    await ctx.play(LaggedStart([Write(S.la), Write(S.lb), Write(S.lc)], { lagRatio: 0.3 }));
    const path = [A, C, B];
    await ctx.play(ctx.frame(REG.lawn, { pad: 26, insets: { top: 40 } }));
    const w = W.pathMarker(ctx.scene, path, { start: 18, label: 'Your guess: where the rope runs out, in meters along the path' });
    const score = scoreLine(ctx);
    w.on((v) => { if (v !== undefined) score.you(`${fmt(v)} m along`); });
    const v = await ctx.ask(w, { default: 62 });
    S.ropeW = w; S.ropeYou = score;
    const rope = Poly([A, G.lerpPt(A, B, 0.5), B], { stroke: K.c, width: 3, z: 6 });
    ctx.scene.add(rope);
    await ctx.play(Transform(rope, { pts: G.slicePath(path, 0, 50) }, { runTime: 1.6 }));
    const truth = new Dot([40, 10], { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 31 });
    await ctx.play(Create(truth, { runTime: 0.4 }), score.both(`${fmt(v)} m`, '50 m', Math.abs(v - 50) <= 5 ? true : null));
    S.rope = rope; S.ropeTruth = [truth];
    ctx.caption(`You said ${fmt(v)} m along. The rope runs out at 50 m, 10 m up the gold side: the shortcut is 50 m, the paved path 70 m.`);
  }, { testDraft: 62 });

  // ------------------------------------------------------------------ 3. why? the donkey
  beat('why', async (ctx) => {
    ctx.caption('You knew the shortcut would be shorter. But why must it be, on every lawn, for every corner?');
    const gone = [S.rope, ...(S.ropeTruth || []), ...(S.ropeYou ? S.ropeYou.mobs() : []), ...(S.ropeW ? S.ropeW.mobs : []), S.lc].filter(Boolean);
    await ctx.play(FadeOut(gone, { runTime: 0.6 }), ctx.frame(REG.lawn, { pad: 26 }));
  });
  beat('because', async (ctx) => {
    ctx.caption('“Because a straight line is the shortest path.” Fine. But why is *that* true?');
    await ctx.play(ShowPassingFlash(S.short, { runTime: 1.2, color: K.text }));
  });
  beat('donkey', async (ctx) => {
    ctx.caption('Euclid proved this for triangles 2,300 years ago. Epicureans scoffed: even a donkey knows that! It walks straight to its food.');
    S.food = new Glyph(GLYPH.food, { at: B, size: 40, dy: -18, style: { stroke: K.text, width: 1.5 } });
    S.donkey = new Glyph(GLYPH.donkey, { at: A, size: 64, dy: -28, style: { stroke: K.text, width: 1.6 } });
    S.proclus = hudText('as reported by Proclus, 5th century AD', [16, ctx.size.h - 16], { align: 'left', size: 13, color: K.muted });
    await ctx.play(Create(S.food, { runTime: 0.8 }), Create(S.donkey, { runTime: 1.2 }), FadeIn(S.proclus));
    await ctx.play(MoveAlong(S.donkey, [A, G.lerpPt(A, B, 0.93)], { runTime: 2.6, rateFunc: rate.smooth }));
  });

  // ------------------------------------------------------------------ 4. three ways of knowing; the surveyor
  function waysRow(ctx) {
    const w = ctx.size.w, y = 44, size = ctx.narrow ? 46 : 56;
    const xs = [w / 6, w / 2, (5 * w) / 6];
    const names = [['donkey', 'instinct'], ['tape', 'measurement'], ['chain', 'proof']];
    return names.map(([g, word], i) => ({
      glyph: new Glyph(GLYPH[g], { at: [xs[i], y], space: 'hud', size, style: { stroke: K.text, width: 1.6 } }),
      label: hudText(word, [xs[i], y + size / 2 + 16], { size: ctx.narrow ? 14 : 16, color: K.muted }),
    }));
  }
  beat('ways', async (ctx) => {
    ctx.caption('So there are three ways of knowing it: the donkey’s instinct, a surveyor’s measurements, and a mathematician’s proof.');
    S.ways = waysRow(ctx);
    await ctx.play(
      FadeOut([S.donkey, S.food, S.proclus], { runTime: 0.6 }),
      ctx.frame(REG.lawn, { pad: 26, insets: { top: 116 } }),
    );
    await ctx.play(LaggedStart(S.ways.map((r) => new AnimGroup([Create(r.glyph, { runTime: 1 }), FadeIn(r.label)])), { lagRatio: 0.35 }));
  });
  beat('survey', async (ctx) => {
    ctx.caption('A surveyor would measure. Try it: drag the corner to 4 different spots and compare the bent path with the straight one.');
    const h = ctx.size.h, wd = ctx.size.w;
    const all = S.ways.flatMap((r) => [r.glyph, r.label]);
    await ctx.play(FadeOut(all, { runTime: 0.5 }), ctx.frame([-6, -8, 50, 38], { pad: 22, insets: { bottom: 96 } }));
    const k = Math.min(5, (wd - 200) / 80);
    const x0 = 16, yA = h - 58, yC = h - 28;
    const barA = Poly([[x0, yA], [x0 + 40 * k, yA]], { space: 'hud', stroke: K.a, width: 9, cap: 'butt' });
    const barB = Poly([[x0 + 40 * k, yA], [x0 + 70 * k, yA]], { space: 'hud', stroke: K.b, width: 9, cap: 'butt' });
    const barC = Poly([[x0, yC], [x0 + 50 * k, yC]], { space: 'hud', stroke: K.c, width: 9, cap: 'butt' });
    const tA = new Label('', { at: [x0 + 70 * k + 12, yA], space: 'hud', align: 'left', size: 16, color: K.text });
    const tC = new Label('', { at: [x0 + 50 * k + 12, yC], space: 'hud', align: 'left', size: 16, color: K.text });
    const count = hudText('', [x0, h - 86], { align: 'left', size: 14, color: K.muted });
    const st = ctx.store; // survives a resize, cleared when the beat is entered afresh
    st.tried = st.tried || []; st.corner = st.corner || C.slice();
    const tried = st.tried;
    let shorter = 0;
    const NEED = 4;
    const WORDS = ['', 'one', 'two', 'three', 'four'];
    const onLineAt = (p) => G.dist(G.projectToPath([A, B], p).point, p) < 0.9;
    // After every release the caption says what happened and how many corners are left,
    // so Continue is never locked without the reason on screen.
    const say = (p, counted) => {
      const left = NEED - tried.length;
      const next = left > 0 ? `Try ${WORDS[left]} more corner${left === 1 ? '' : 's'}.` : 'Continue when you’re ready.';
      let lead = '';
      if (onLineAt(p)) lead = 'Right on the straight line, they tie. Anywhere else, the bent path loses. ';
      else if (!counted) lead = 'That’s close to a corner you already tried. ';
      else if (left <= 0) lead = 'Every corner you tried, the bent path lost. ';
      try { ctx.caption(lead + next); } catch (e) { /* beat changed */ }
    };
    const corner = W.dragPoint(ctx.scene, st.corner, { bounds: [-4, -6, 48, 36], label: 'Drag the corner of the paved path',
      onRelease: (p) => {
        const counted = tried.every((q) => G.dist(p, q) >= 5);
        if (counted) tried.push(p.slice());
        update(p);
        say(p, counted);
        ctx.poke();
      } });
    function update(p) {
      st.corner = p.slice();
      const a = G.dist(A, p), b = G.dist(p, B), c = 50;
      S.legA.pts = [A, p]; S.legB.pts = [p, B];
      barA.pts = [[x0, yA], [x0 + a * k, yA]]; barB.pts = [[x0 + a * k, yA], [x0 + (a + b) * k, yA]];
      tA.setContent(`${T.a}+${T.b} = ${fmt(a + b, 1)}\\text{ m}`); tA.at = [x0 + (a + b) * k + 12, yA];
      tC.setContent(`${T.c} = ${fmt(c, 1)}\\text{ m}`);
      const n = tried.length;
      count.setContent(`corners tried: ${n < NEED ? `${n} of ${NEED}` : n} · bent path shorter: ${shorter}`);
      ctx.scene.requestRender();
    }
    corner.on((p) => update(p));
    ctx.scene.add(barA, barB, barC, tA, tC, count);
    update(st.corner);
    await ctx.play(Create(VGroup([barA, barB, barC]), { runTime: 0.8 }), FadeIn([tA, tC, count]));
    S.survey = [barA, barB, barC, tA, tC, count, ...corner.mobs];
    await ctx.explore({
      done: () => tried.length >= NEED,
      progress: () => tried.length,
      autoComplete: () => { for (const p of [[20, 10], [30, 25], [10, 30], [45, -4]]) { corner.setDraft(p); tried.push(p); } update([45, -4]); ctx.poke(); },
    });
  });

  // ------------------------------------------------------------------ 5. measuring is not proving
  beat('not-proof', async (ctx) => {
    ctx.caption('Every corner you tried lost. But you tried a few, not every one. A mathematician wants one reason that covers them all.');
    await ctx.play(
      FadeOut(S.survey || [], { runTime: 0.5 }),
      Transform(S.legA, { pts: [A, C] }), Transform(S.legB, { pts: [C, B] }),
      ctx.frame(REG.lawn, { pad: 26, insets: { top: 112 } }),
    );
  });
  beat('promise', async (ctx) => {
    ctx.caption('Euclid’s answer is one move, and you could have found it yourself. It leads to three ideas much bigger than lawns.');
    const lines = ['what a proof actually is', 'why every proof has to start from something unproved', 'what happens when a starting point is false'];
    const w = ctx.size.w;
    S.ideas = lines.map((s, i) => hudText(s, [w / 2, 22 + i * 30], { size: ctx.narrow ? 14 : 17 }));
    await ctx.play(LaggedStart(S.ideas.map((t) => Write(t)), { lagRatio: 0.5 }));
  });

  // ------------------------------------------------------------------ 6. the swing
  beat('swing', async (ctx) => {
    ctx.caption('Here’s the move. Swing a copy of the gold side around the corner, like a gate, until it lines up with the teal side. Where will its end land?');
    S.pA = ptLabel('A', A, -14, 16); S.pC = ptLabel('C', C, -4, 20); S.pB = ptLabel('B', B, -16, -10);
    S.ext = Line(C, [100, 0], { stroke: K.muted, width: 1.5, dash: '6 7', z: 2 });
    await ctx.play(FadeOut(S.ideas || [], { runTime: 0.5 }), ctx.frame(REG.swing, { pad: 24, insets: { top: 40 } }));
    await ctx.play(LaggedStart([Write(S.pA), Write(S.pC), Write(S.pB), Create(S.ext, { runTime: 1 })], { lagRatio: 0.25 }));
    const w = W.pathMarker(ctx.scene, [C, [100, 0]], { start: 8, label: 'Your guess: meters past the corner' });
    const score = scoreLine(ctx);
    w.on((v) => { if (v !== undefined) score.you(`${fmt(v)} m past the corner`); });
    const v = await ctx.ask(w, { default: 26 });
    S.swingW = w; S.swingYou = score;
    S.cd = Line(C, B, { stroke: K.b, width: 4, z: 6 });
    S.trace = new Arc(C, 30, 90, 0, { stroke: K.muted, width: 1.5, dash: '4 6', z: 2 });
    ctx.scene.add(S.cd, S.trace);
    S.trace.partial = [0, 0];
    const rot = Rotate(S.cd, -90, C, { runTime: 1.8 });
    await ctx.play(new AnimGroup([rot, Track((a) => { S.trace.partial = [0, a]; }, { runTime: 1.8 })]));
    S.pD = ptLabel('D', D, 6, 20);
    const truth = new Dot(D, { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 31 });
    await ctx.play(Create(truth, { runTime: 0.4 }), Write(S.pD), score.both(`${fmt(v)} m`, '30 m', Math.abs(v - 30) <= 3 ? true : null));
    S.swingTruth = [truth];
    ctx.caption(`You said ${fmt(v)} m past the corner. It lands exactly one gold side past it, 30 m. Of course: swinging doesn’t change a length.`);
  }, { testDraft: 26 });
  beat('unrolled', async (ctx) => {
    ctx.caption(`So the whole paved path is now one straight line, from A to D, and exactly as long as before: $AD = ${T.a} + ${T.b}$.`);
    const gone = [...(S.swingYou ? S.swingYou.mobs() : []), ...(S.swingTruth || []), ...(S.swingW ? S.swingW.mobs : []), S.la, S.lb].filter(Boolean);
    const brk = bracket(A, D, `${T.a}+${T.b}`, { size: fs(ctx) + 2 });
    S.sum = brk.lbl; S.sumBr = brk.br;
    S.ext2 = Line([70, 0], [100, 0], { stroke: K.muted, width: 1.5, dash: '6 7', z: 2 });
    await ctx.play(FadeOut(gone, { runTime: 0.5 }), Transform(S.trace, { opacity: 0.5 }));
    ctx.scene.remove(S.ext);
    const flat = Line(A, D, { stroke: K.text, width: 4, z: 7 });
    await ctx.play(ShowPassingFlash(flat, { runTime: 1.2, color: K.text, width: 0.3 }), Create(S.sumBr, { runTime: 0.8 }), Write(S.sum), ctx.frame(REG.abd, { pad: 24, insets: { bottom: 60 } }));
  });

  // ------------------------------------------------------------------ 7. a new question
  beat('abd', async (ctx) => {
    ctx.caption(`So “is ${'$' + T.a + '+' + T.b + '$'} longer than ${'$' + T.c + '$'}?” has become: in triangle ABD, is side AD longer than side AB?`);
    S.bd = Line(B, D, { stroke: K.text, width: 2.5, z: 5 });
    S.abdFill = Poly([A, B, D], { closed: true, stroke: 'none', fill: K.text, fillOpacity: 0.06, z: 1 });
    await ctx.play(Create(S.bd, { runTime: 0.9 }), FadeIn(S.abdFill, { runTime: 1.2 }));
  });
  beat('eyes', async (ctx) => {
    ctx.caption('Your eyes say yes. But eyes are exactly what we’re trying to get past. We need a reason that can’t be wrong.');
    await ctx.play(Indicate(S.bd, { scale: 1.04 }));
  });

  // ------------------------------------------------------------------ 8. angles and sides
  beat('hinge', async (ctx) => {
    ctx.caption('First, something you can feel. Open and close this hinge. The wider the angle, the farther apart the two ends.');
    await ctx.play(ctx.frame(REG.panel, { pad: 26 }));
    const H = [14, -92], L1 = 34, L2 = 28;
    const end1 = [H[0] + L1, H[1]];
    const st = ctx.store, SWING = 40;
    let th = st.th ?? 40;
    const tip = () => [H[0] + L2 * Math.cos(th * Math.PI / 180), H[1] + L2 * Math.sin(th * Math.PI / 180)];
    const arm1 = Line(H, end1, { stroke: K.text, width: 3 });
    const arm2 = Line(H, tip(), { stroke: K.text, width: 3 });
    const far = Line(end1, tip(), { stroke: K.muted, width: 2, dash: '5 5' });
    const ang = new Arc(H, 0, 0, th, { rpx: 26, stroke: K.text, width: 2 });
    const angT = new Label('', { at: () => { const a = th / 2 * Math.PI / 180, r = 46 / root.scene.cam.s; return [H[0] + r * Math.cos(a), H[1] + r * Math.sin(a)]; }, size: 16 });
    const farT = new Label('', { at: () => G.lerpPt(end1, tip(), 0.5), dx: 30, dy: -10, size: 16, color: K.text, align: 'left' });
    const handle = new Dot(tip(), { r: 8, style: { fill: K.text, stroke: 'none' }, z: 20 });
    const hit = new Dot(tip(), { r: 26, style: { fill: '#000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 21, attrs: { tabindex: 0, role: 'slider', 'aria-label': 'Open or close the hinge' } });
    let lo = st.lo ?? th, hi = st.hi ?? th;
    const set = (deg) => {
      th = Math.max(5, Math.min(175, deg)); lo = Math.min(lo, th); hi = Math.max(hi, th);
      st.th = th; st.lo = lo; st.hi = hi;
      if (hi - lo >= SWING && !st.toldDone) { st.toldDone = true; try { ctx.caption('Wider angle, longer far side. Narrower angle, shorter far side. Continue when you’re ready.'); } catch (e) { /* beat changed */ } }
      const t = tip(); arm2.pts = [H, t]; far.pts = [end1, t]; ang.deg1 = th; handle.p = t; hit.p = t;
      angT.setContent(`${fmt(th)}^\\circ`); farT.setContent(`${fmt(G.dist(end1, t), 1)}\\text{ m}`);
      ctx.scene.requestRender(); ctx.poke();
    };
    S.hinge = [arm1, arm2, far, ang, angT, farT, handle, hit];
    await ctx.play(Create(VGroup([arm1, arm2, far, ang]), { runTime: 0.9 }), FadeIn([angT, farT]), Create(handle, { runTime: 0.5 }));
    ctx.scene.add(hit);
    set(th);
    // Continue unlocks after a swing of SWING degrees; until then each release says what to do.
    const nudge = () => { if (hi - lo < SWING) { try { ctx.caption('Swing it further: open it wide, then close it right down, and watch the far side.'); } catch (e) { /* beat changed */ } } };
    W.draggable(hit.el, { move: (e) => set(G.heading(H, ctx.scene.cam.toWorld(W.local(ctx.scene, e)))), end: nudge });
    hit.el.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 2 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -2 : 0;
      if (d) { e.preventDefault(); e.stopPropagation(); set(th + (e.shiftKey ? 5 * d : d)); nudge(); }
    });
    await ctx.explore({ done: () => hi - lo >= SWING, autoComplete: () => { set(100); set(40); } });
  });
  // A right triangle (angles 32°, 58°, 90°) turned a little, with its sides hidden.
  function hiddenTriangle() {
    const R0 = [10, -96], P0 = [50, -96], Q0 = [10, -96 + 40 * Math.tan(32 * Math.PI / 180)];
    const cen = [(R0[0] + P0[0] + Q0[0]) / 3, (R0[1] + P0[1] + Q0[1]) / 3];
    const [R, P, Q] = [R0, P0, Q0].map((p) => G.rotate(p, cen, 18));
    return { R, P, Q, cen: [cen[0] + 4, cen[1]] };
  }
  beat('longest', async (ctx) => {
    ctx.caption('Now the side lengths are hidden. You can only see the angles. Which side do you think is longest? Tap it.');
    await ctx.play(FadeOut(S.hinge || [], { runTime: 0.5 }));
    const { R, P, Q } = hiddenTriangle();
    const sides = { PQ: [P, Q], QR: [Q, R], RP: [R, P] };
    S.tri8 = {};
    const mobs = [];
    for (const id in sides) {
      const m = Line(...sides[id], { stroke: K.muted, width: 2.2, dash: '6 6', z: 4 });
      const hit = Line(...sides[id], { stroke: '#000', strokeOpacity: 0, width: 34, z: 9 });
      S.tri8[id] = { m, hit, ends: sides[id] };
      mobs.push(m);
    }
    const arcs = [arcAt(R, P, Q, { stroke: K.text }), arcAt(P, Q, R, { stroke: K.text }), arcAt(Q, R, P, { stroke: K.text })];
    const labs = [[R, P, Q, 90], [P, Q, R, 32], [Q, R, P, 58]].map(([v, p, q, d]) => new Label(`${d}^\\circ`, { at: arcMid(v, p, q, 56), size: 16 }));
    S.tri8.extra = [...arcs, ...labs];
    await ctx.play(Create(VGroup(mobs), { runTime: 0.9 }), LaggedStart([...arcs.map((a) => Create(a)), ...labs.map((l) => FadeIn(l))], { lagRatio: 0.15 }));
    const items = Object.keys(sides).map((id) => ({ id, mob: S.tri8[id].m, hit: S.tri8[id].hit, label: `side ${id}`, hitMode: 'stroke' }));
    const w = W.choice(ctx.scene, items);
    const pick = await ctx.ask(w, { default: 'RP' });
    S.tri8.w = w;
    const cam = ctx.scene.cam;
    const truthSide = sides.PQ;
    const out = (ends, px) => { // offset a side outward from the triangle by px
      const m = G.lerpPt(ends[0], ends[1], 0.5), c = hiddenTriangle().cen;
      const v = G.sub(m, c), n = G.len(v), k = px / cam.s / n;
      return ends.map((p) => [p[0] + v[0] * k, p[1] + v[1] * k]);
    };
    const blue = Line(...out(truthSide, 7), { stroke: K.truth, width: 3.5, z: 6 });
    const lens = Object.keys(sides).map((id) => new Label(`${fmt(G.dist(...sides[id]), 1)}\\text{ m}`, { at: G.lerpPt(...out(sides[id], 22), 0.5), size: 15, color: K.text }));
    const ok = pick === 'PQ';
    const mk = W.mark(G.lerpPt(...out(sides[pick], 44), 0.5), ok);
    await ctx.play(Create(blue, { runTime: 0.7 }), LaggedStart(lens.map((l) => FadeIn(l)), { lagRatio: 0.2 }), Create(mk, { runTime: 0.5 }));
    S.tri8.extra.push(blue, mk, ...lens);
    ctx.caption('The longest side sits across from the biggest angle, the 90°. And the shortest faces the smallest, the 32°. That’s no accident.');
  }, { testDraft: 'RP' });
  beat('name-rule', async (ctx) => {
    ctx.caption('In every triangle, **the bigger angle faces the bigger side**. We’ll come back to what that rests on. First, back to our lawn.');
    const { cen } = hiddenTriangle();
    S.ruleLbl = new Label('\\text{bigger angle} \\;\\longleftrightarrow\\; \\text{bigger side}', { at: [cen[0], -60], size: ctx.narrow ? 15 : 18 });
    await ctx.play(Write(S.ruleLbl));
  });

  // ------------------------------------------------------------------ 9. two gold sides (guess)
  beat('gold', async (ctx) => {
    ctx.caption('Look at triangle CBD. Two gold sides, equal in length. The angle at B is 45°. Drag to set what you think the angle at D is.');
    const t8 = S.tri8 || {};
    const old = [...(t8.extra || []), ...['PQ', 'QR', 'RP'].flatMap((k) => (t8[k] ? [t8[k].m, t8[k].hit] : [])), S.ruleLbl].filter(Boolean);
    await ctx.play(FadeOut(old, { runTime: 0.4 }), ctx.frame(REG.abd, { pad: 24, insets: { top: 40, bottom: 60 } }));
    S.cbdFill = Poly([C, B, D], { closed: true, stroke: 'none', fill: K.b, fillOpacity: 0.1, z: 1 });
    S.arcB = arcAt(B, C, D, { z: 8 });
    S.arcBT = new Label(`${col('x', '45^\\circ')}`, { at: arcMid(B, C, D, 58), size: 16 });
    await ctx.play(FadeIn(S.cbdFill), Create(S.arcB), FadeIn(S.arcBT));
    const w = W.angleMarker(ctx.scene, D, 180, { dir: -1, start: 12, max: 120, rpx: 40, rayPx: 96, label: 'Your guess: the angle at D, in degrees' });
    const score = scoreLine(ctx);
    w.on((v) => { if (v !== undefined) score.you(`${fmt(v)}°`); });
    const v = await ctx.ask(w, { default: 38 });
    S.goldW = w; S.goldYou = score;
    const tArc = new Arc(D, 0, 180, 135, { rpx: 54, stroke: K.truth, width: 3, z: 9 });
    await ctx.play(Create(tArc), score.both(`${fmt(v)}°`, '45°', Math.abs(v - 45) <= 3));
    S.goldTruth = [tArc];
    ctx.caption(`You said ${fmt(v)}°. It’s exactly 45°, the same as the angle at B. Two equal sides always come with two equal angles. But why?`);
  }, { testDraft: 38 });

  // ------------------------------------------------------------------ 10. the flip
  beat('flip', async (ctx) => {
    ctx.caption('Here’s why they must match. Pick the triangle up and flip it over.');
    await ctx.play(FadeOut([...(S.goldW ? S.goldW.mobs : []), ...(S.goldYou ? S.goldYou.mobs() : []), ...(S.goldTruth || [])].filter(Boolean), { runTime: 0.4 }), ctx.frame(REG.abd, { pad: 24, insets: { bottom: 60 } }));
    const M = G.lerpPt(B, D, 0.5);
    const axis = Line(G.lerpPt(C, M, -0.25), G.lerpPt(C, M, 1.35), { stroke: K.muted, width: 1.2, dash: '3 5', z: 2 });
    // the copy: outline and the angle mark at B, as plain polylines so they can be reflected
    const r = 34 / ctx.scene.cam.s;
    const h0 = G.heading(B, C), h1 = G.heading(B, D);
    const arcPts = []; for (let i = 0; i <= 24; i++) { const a = (h0 + (h1 - h0) * i / 24) * Math.PI / 180; arcPts.push([B[0] + r * Math.cos(a), B[1] + r * Math.sin(a)]); }
    const tri0 = [C, B, D];
    const copy = Poly(tri0, { closed: true, stroke: K.text, width: 2.5, z: 12 });
    const arcCopy = Poly(arcPts, { stroke: K.x, width: 3, z: 13 });
    await ctx.play(Create(axis, { runTime: 0.6 }), Create(copy, { runTime: 0.8 }), Create(arcCopy, { runTime: 0.5 }));
    const reflect = (p, s) => { const q = G.reflectAcrossLine(p, C, M); const foot = G.lerpPt(p, q, 0.5); return [foot[0] + s * (p[0] - foot[0]), foot[1] + s * (p[1] - foot[1])]; };
    await ctx.play(Track((a) => {
      const s = Math.cos(Math.PI * a);
      copy.pts = tri0.map((p) => reflect(p, s));
      arcCopy.pts = arcPts.map((p) => reflect(p, s));
      copy.scale = arcCopy.scale = 1 + 0.06 * Math.sin(Math.PI * a);
    }, { runTime: 2.2 }));
    copy.scale = arcCopy.scale = 1;
    S.arcD = arcAt(D, C, B, { z: 8 });
    S.arcDT = new Label(`${col('x', '45^\\circ')}`, { at: arcMid(D, C, B, 58), size: 16 });
    await ctx.play(Create(S.arcD, { runTime: 0.5 }), FadeIn(S.arcDT), FadeOut([copy, arcCopy, axis], { runTime: 0.8 }));
    ctx.caption('It lands exactly on itself. B and D trade places, so the angle at B lands right on the angle at D.');
  });
  beat('sas', async (ctx) => {
    ctx.caption('Why must it land on itself? The flip keeps the same two sides and the same angle between them, and those three things fix a triangle.');
    S.sasLbl = new Label('\\textbf{SAS}\\;\\; \\text{side–angle–side}', { at: [62, 30], size: ctx.narrow ? 15 : 18 });
    await ctx.play(Write(S.sasLbl));
  });
  beat('euclid-sas', async (ctx) => {
    ctx.caption('Euclid justified SAS by laying one triangle on another. But “moving doesn’t stretch it” is an assumption too, so SAS is now just stated.');
    await ctx.play(Indicate(S.sasLbl, { scale: 1.08 }));
  });

  // ------------------------------------------------------------------ 11. finish the proof
  beat('split', async (ctx) => {
    ctx.caption(`At B, the whole angle is ${'$' + T.x + '$'} plus a bit more, ${'$' + T.y + '$'}. At D, it’s only ${'$' + T.x + '$'}. A whole is bigger than its part, so B’s angle is bigger.`);
    S.arcY = arcAt(B, A, C, { rpx: 46, stroke: K.y, z: 8 });
    const xB = new Label(T.x, { at: arcMid(B, C, D, 52), size: 18 });
    const xD = new Label(T.x, { at: arcMid(D, C, B, 52), size: 18 });
    const yB = new Label(T.y, { at: arcMid(B, A, C, 64), size: 18 });
    await ctx.play(FadeOut([S.arcBT, S.arcDT, S.sasLbl].filter(Boolean), { runTime: 0.4 }));
    await ctx.play(Create(S.arcY), LaggedStart([FadeIn(xB), FadeIn(xD), FadeIn(yB)], { lagRatio: 0.3 }));
    S.xyLbl = [xB, xD, yB];
  });
  beat('conclude', async (ctx) => {
    ctx.caption('Bigger angle faces bigger side. So AD, across from B, is longer than AB, across from D. And AD is the whole paved path.');
    S.result = new Label(`${T.a}+${T.b} > ${T.c}`, { space: 'hud', at: () => { const p = toHud([35, 0]); return [p[0], p[1] + 96]; }, size: ctx.narrow ? 26 : 32 });
    await ctx.play(ShowPassingFlash(Line(A, D, { width: 4 }), { runTime: 1, color: K.text, width: 0.35 }), ShowPassingFlash(Line(A, B, { width: 4 }), { runTime: 1, color: K.text, width: 0.35 }));
    await ctx.play(Write(S.result, { runTime: 1.4 }), ctx.frame(REG.abd, { pad: 22, insets: { bottom: 130 } }));
  });
  beat('named', async (ctx) => {
    ctx.caption('That’s the triangle inequality: Euclid’s Elements, Book I, Proposition 20. Not because it looks true. Because it follows.');
    S.i20 = Text('Elements I.20', { space: 'hud', at: () => { const p = toHud([35, 0]); return [p[0], p[1] + 128]; }, size: 15, color: K.muted });
    await ctx.play(FadeIn(S.i20, { shift: [0, 8] }));
  });

  root.LESSON = beats;
})(window);
