// "The Angles of a Triangle": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every point, line and angle is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (meades) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors: in each triangle the angles in the order named are gold, pink, periwinkle (∡A, ∡B, ∡C in △ABC, and their
// copies); exterior angles lavender; triangles, lines, right-angle squares and equal-side ticks white; idle marks and notes
// gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6;
  const { polar } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, ins) => ctx.frameNow(region, { insets: ins || {}, pad: pad(ctx) });
  const frame = (ctx, region, ins, runTime = 1) => ctx.frame(region, { insets: ins || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const gray = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 15, color: K.muted, z: 14 }, o));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const merge = (...xs) => Object.assign({}, ...xs);
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const M = (s) => `\\measuredangle ${s}`;
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // An expression in a caption stays on one line: it is typeset as one KaTeX group, which never breaks.
  // (A no-break space would not do: the player's caption splits words at every \s, U+00A0 included.)
  const TEXOF = [['∡', '\\measuredangle '], ['∠', '\\angle '], ['∥', '\\parallel '], ['⊥', '\\perp '], ['△', '\\triangle '], ['−', '-'], ['÷', '\\div '], ['≈', '\\approx '], ['°', '^{\\circ}']];
  const nb = (s) => `\${${TEXOF.reduce((t, [u, x]) => t.split(u).join(x), s)}}\$`;
  // a right-angle square at V between headings d1 and d2, 13 screen px on a side whatever the camera
  function square(ctx, V, d1, d2, o = {}) {
    const m = FIG.square(pt(V), d1, d2, 1, o);
    m.addUpdater((mm, sc) => {
      const v0 = pt(V), k = (o.px || 13) * (sc.uiScale || 1) / sc.cam.s;
      const u = [Math.cos(d1 * FIG.RAD), Math.sin(d1 * FIG.RAD)], v = [Math.cos(d2 * FIG.RAD), Math.sin(d2 * FIG.RAD)];
      const A = [v0[0] + k * u[0], v0[1] + k * u[1]];
      mm.pts = [A, [A[0] + k * v[0], A[1] + k * v[1]], [v0[0] + k * v[0], v0[1] + k * v[1]]];
    });
    return m;
  }
  // a corner's name, px screen pixels out from the corner V along the bisector of the outside, away from corners P and Q
  function vname(ctx, s, V, P, Q, px = 16) {
    const lab = tex(s, () => pt(V), { size: ctx.narrow ? 17 : 18 });
    lab.addUpdater((m, sc) => {
      const v = pt(V), a = pt(P), b = pt(Q);
      const la = FIG.len(v, a) || 1, lb = FIG.len(v, b) || 1;
      let d = [-((a[0] - v[0]) / la + (b[0] - v[0]) / lb), -((a[1] - v[1]) / la + (b[1] - v[1]) / lb)];
      const L = Math.hypot(d[0], d[1]);
      d = L < 1e-6 ? [0, 1] : [d[0] / L, d[1] / L];
      const k = px * (sc.uiScale || 1);
      m.dx = d[0] * k; m.dy = -d[1] * k;
    });
    return lab;
  }
  // the names of a triangle's three corners { id: point or function }
  const names3 = (ctx, P, px) => {
    const ids = Object.keys(P), out = {};
    for (const k of ids) { const [b, c] = ids.filter((x) => x !== k); out[k] = vname(ctx, k, P[k], P[b], P[c], px); }
    return out;
  };
  // an angle mark at V from the direction of P to the direction of Q
  const arc = (ctx, V, P, Q, color, o = {}) => AN.arc(ctx.scene, V, P, Q, Object.assign({
    dir: 'short', color, rpx: ctx.narrow ? 26 : 32, width: 2.5, fill: 0.15, label: '', right: false, z: 12, size: ctx.narrow ? 15 : 17,
  }, o));
  // a triangle's three sides as white segments, and their draw-on
  const sides3 = (P) => { const ids = Object.keys(P); return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => seg(P[ids[i]], P[ids[j]], { z: 6 })); };
  const drawSides = (ms) => LaggedStart(ms.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 });
  const writeAll = (ms) => LaggedStart(ms.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.25 });
  // a row of words over the figure (hud), centered, under the top inset
  function topWords(ctx, s, o = {}) {
    const ui = ctx.uiScale, y = ctx.insets.top + (o.row || 0) * 34 * ui + 20 * ui;
    return new Label(s, { space: 'hud', at: [midX(ctx), y], size: o.size || (ctx.narrow ? 17 : 20), color: o.color || K.white, z: 30 });
  }
  const wordsIns = (ctx, rows = 1) => ({ top: Math.ceil(rows * 34 * ctx.uiScale + 12 * ctx.uiScale) });
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a copy of an angle mark that turns half a turn about the point `about` (alternate interior angles change places
  // this way), or slides by `by` (corresponding angles), landing on another angle; run(rt) is its Anim
  function mover(ctx, V, P, Q, color, rpx, how) {
    const st = { t: 0 };
    const at = (p) => {
      if (how.about) {
        const a = st.t * Math.PI, c = how.about, dx = p[0] - c[0], dy = p[1] - c[1];
        return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
      }
      return [p[0] + st.t * how.by[0], p[1] + st.t * how.by[1]];
    };
    const m = arc(ctx, () => at(V), () => at(P), () => at(Q), color, { rpx, fill: 0.4, z: 13 });
    return { arc: m, run: (rt = 1.4) => new Succession([m.show({ runTime: 0.4 }), E.tween(st, { t: 1 }, { runTime: rt }), m.hide()]) };
  }
  // the green check beside a mark, along its bisector
  const checkAt = (ctx, a, t = 2.7) => W.mark(a.mid(t), true, { size: 20 });
  // a blue arc just outside a mark: the truth
  const truthArc = (ctx, V, P, Q, rpx) => arc(ctx, V, P, Q, K.truth, { rpx, fill: 0, width: 2.5, z: 11 });

  // ================================================================== meades: the hook
  const ranchBox = (ctx) => FIG.ranchBox(ctx.narrow);
  beat('meades', {
    learn: 'In a pasture at Meades Ranch, Kansas, a bronze disk with a small cross sits on a concrete block. North America was mapped from it.',
    teach: 'A survey mark in Kansas.',
    ask: 'What is special about the small cross on the disk at Meades Ranch?',
    answer: 'It is the starting point from which the whole North American continent was mapped.',
  }, async (ctx) => {
    reset();
    ctx.say();
    frameNow(ctx, ranchBox(ctx));
    const r = FIG.ranch(ctx.narrow);
    await ctx.play(AnimGroup([Create(r.ground, { runTime: 0.8 }), LaggedStart(r.tufts.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(LaggedStart([...r.posts, ...r.wires].map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.15 }));
    ctx.scene.add(r.face);
    await ctx.play(LaggedStart(r.block.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(r.disk.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.place = gray(ctx, 'Meades Ranch, Kansas', [0, 0], { dy: 22 * ctx.uiScale });
    await ctx.play(AnimGroup([Write(S.place, { runTime: 0.7 }), new Succession([FadeIn(r.glint, { runTime: 0.3 }), Indicate(r.glint, { scale: 1.6, runTime: 0.6 }), FadeOut(r.glint, { runTime: 0.4 })])]));
  });

  // ================================================================== triangulation: the net over Kansas
  function kansas(ctx) {
    const o = {};
    o.outline = new PathMob(FIG.KANSAS, { stroke: K.white, width: 2, z: 5, closed: true, join: 'round' });
    o.tris = FIG.TRIS.map((ids) => new PathMob(ids.map((k) => FIG.NET[k]), { stroke: K.white, width: 1.5, z: 6, closed: true, join: 'round' }));
    o.dot = new E.Dot(FIG.NET.M, { r: 4.5, z: 9 });
    const from = [-2.3, 3.45], to = polar(FIG.NET.M, 0.25, FIG.heading(FIG.NET.M, from));
    o.arrow = [new PathMob([from, to], { stroke: K.white, width: 2, z: 8, cap: 'round' }),
      W.chevron(to, [to[0] - from[0], to[1] - from[1]], { stroke: K.white, width: 2, z: 8 })];
    o.arrowLab = gray(ctx, 'Meades Ranch', from, { dx: -8 * ctx.uiScale, align: 'right' });
    o.state = gray(ctx, 'Kansas', [-6.5, -2.8], { align: 'left', dx: 7 * ctx.uiScale, dy: -12 * ctx.uiScale }); // inside the bottom-left corner at any zoom
    o.all = [o.outline, ...o.tris, o.dot, ...o.arrow, o.arrowLab, o.state];
    return o;
  }
  beat('triangulation', {
    learn: 'From that point, surveyors covered the land with a net of triangles, measuring their angles to locate places. This is called *triangulation*.',
    teach: 'Triangulation: a net of triangles.',
    ask: 'What is triangulation?',
    answer: 'Locating places by means of a net of triangles whose angles are measured, spreading out from a starting point such as Meades Ranch.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, FIG.kansasBox);
    const k = (S.ks = kansas(ctx));
    await ctx.play(AnimGroup([Create(k.outline, { runTime: 1.4 }), Write(k.state, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([LaggedStart(k.arrow.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }), Write(k.arrowLab, { runTime: 0.6 }), FadeIn(k.dot, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(k.tris.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.22 }));
  });

  // ================================================================== check-idea: one triangle lifts out
  // a triangle of the net (no names), and its three gray "?" marks
  function liftTri(ctx, ids) {
    const ps = ids.map((k) => FIG.NET[k].slice());
    const P = { X: ps[0], Y: ps[1], Z: ps[2] };
    const tri = CH6.triangle(ctx.scene, { pts: P, labels: { X: '', Y: '', Z: '' }, width: 2.5, z: 10 });
    return tri;
  }
  const liftTo = (ids, to, k) => { const q = FIG.lift(ids, to, k); return { X: q[0], Y: q[1], Z: q[2] }; };
  const qmarks = (ctx, tri, label = '?') => ['X', 'Y', 'Z'].map((k) => tri.angle(k, { color: K.muted, label, rpx: ctx.narrow ? 22 : 28, size: ctx.narrow ? 15 : 17, fill: 0 }));
  beat('check-idea', {
    learn: 'To check their work, surveyors add each triangle’s three angles. For every triangle, the sum should be the same exact number.',
    teach: 'They check each triangle’s angle sum.',
    ask: 'How can surveyors check a triangle they have measured?',
    answer: 'Add its three angles: for every triangle the sum should be the same exact number (the lesson shows it is 180°).',
  }, async (ctx) => {
    ctx.say();
    const tri = (S.lift = liftTri(ctx, FIG.LIFT));
    ctx.scene.add(...tri.mobs);
    await ctx.play(AnimGroup(flat(S.ks.all).map((m) => E.Transform(m, { opacity: 0.22 }, { runTime: 0.8 }))));
    await ctx.play(tri.morphTo(liftTo(FIG.LIFT, [0.4, 0.3], ctx.narrow ? 2.6 : 2.2), { runTime: 1.2 }));
    S.q = qmarks(ctx, tri);
    await ctx.play(LaggedStart(S.q.map((a) => a.show()), { lagRatio: 0.3 }));
  });

  // ================================================================== sum-guess
  const SUM_SAY = {
    d180: '180°, the same as a straight angle. Next, test it on triangles of your own.',
    dep: 'It doesn’t depend: every triangle’s angles add to 180°, the same as a straight angle. Next, test it on triangles of your own.',
    d360: '360° is a full turn. A triangle’s three angles add to half of that, 180°. Next, test it on triangles of your own.',
    d90: '90° is a right angle, and one angle of a triangle can be that big all alone. The three add to 180°. Next, test it yourself.',
  };
  beat('sum-guess', {
    learn: 'What should the three angles of every triangle add up to? Tap 90°, 180°, 360° or It depends on the triangle below.',
    teach: 'Tap 90°, 180°, 360° or It depends below.',
    ask: 'What should the three angles of every triangle add up to: 90°, 180°, 360°, or does it depend on the triangle?',
    answer: '180°, the measure of a straight angle, for every triangle. The lesson first tests it, then proves it.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd90', text: '90°' }, { id: 'd180', text: '180°' }, { id: 'd360', text: '360°' }, { id: 'dep', text: 'It depends on the triangle' }]));
    await ctx.play(frame(ctx, FIG.kansasBox, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd180' });
    ctx.say(SUM_SAY[g] || SUM_SAY.d180, 'Next: try your own triangles.');
    await ctx.play(w.reveal('d180'));
  });

  // ================================================================== meet-abc: triangle ABC with its readouts
  const dragBounds = (ctx) => FIG.dragBounds(ctx.narrow);
  const abcBox = (ctx) => { const b = dragBounds(ctx); return [b[0] - 0.3, b[1] - 0.3, b[2] + 0.3, b[3] + 0.3]; };
  const fmtDeg = (v, d) => (d ? v.toFixed(1) : String(v));
  // the three readouts rounded (to whole degrees, or tenths), and their sum
  function readouts(d) {
    const m = S.tri.measures(), f = d ? 10 : 1;
    const r = ['A', 'B', 'C'].map((k) => Math.round(m[k] * f));
    return { nums: r.map((v) => fmtDeg(v / f, d)), sum: fmtDeg(r.reduce((s, v) => s + v, 0) / f, d) };
  }
  const NAMES_TEX = `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M('C'))} =`;
  function numsTex() {
    const r = readouts(S.digits || 0);
    return `${col(K.gold, r.nums[0])} + ${col(K.pink, r.nums[1])} + ${col(K.peri, r.nums[2])} = ${S.sumGray ? col(K.muted, r.sum) : r.sum}`;
  }
  // the top row: "∡A + ∡B + ∡C = 46 + 57 + 77 = 180", live; on a phone the names and the numbers take a row each
  function sumRow(ctx) {
    const rows = ctx.narrow ? [topWords(ctx, NAMES_TEX), topWords(ctx, '', { row: 1 })] : [topWords(ctx, '')];
    const liveRow = rows[rows.length - 1];
    liveRow.addUpdater((m) => m.setContent(ctx.narrow ? numsTex() : `${NAMES_TEX} ${numsTex()}`));
    liveRow.setContent(ctx.narrow ? numsTex() : `${NAMES_TEX} ${numsTex()}`);
    return rows;
  }
  const rowIns = (ctx) => wordsIns(ctx, ctx.narrow ? 2 : 1);
  const measureLabel = (m) => `${fmtDeg(Math.round(m * (S.digits ? 10 : 1)) / (S.digits ? 10 : 1), S.digits || 0)}^{\\circ}`;
  function abcTriangle(ctx, P, px) {
    S.P = { A: P.A.slice(), B: P.B.slice(), C: P.C.slice() };
    const tri = (S.tri = CH6.triangle(ctx.scene, { pts: S.P, labels: { A: '', B: '', C: '' }, z: 6 }));
    const live = { A: () => S.tri.pts().A, B: () => S.tri.pts().B, C: () => S.tri.pts().C };
    S.live = live;
    S.names = names3(ctx, live, px);
    const o = { rpx: ctx.narrow ? 26 : 32, fill: 0.15, label: (m) => (S.showDeg === false ? '' : measureLabel(m)), size: ctx.narrow ? 14 : 16, labelGap: ctx.narrow ? 8 : 12, right: false };
    S.arcs = { A: tri.angle('A', merge(o, { color: K.gold })), B: tri.angle('B', merge(o, { color: K.pink })), C: tri.angle('C', merge(o, { color: K.peri })) };
    return tri;
  }
  beat('meet-abc', {
    learn: 'Here is a triangle, △ABC, with its angles measured in degrees. ∡A means the measure of ∠A. The top row adds the three measures.',
    teach: 'Triangle ABC, its angles measured.',
    ask: 'What does ∡A mean, and what does the top row show?',
    answer: '∡A is the measure of ∠A in degrees. The row adds ∡A, ∡B and ∡C: here 46 + 57 + 77 = 180.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null; S.ks = null;
    ctx.say();
    frameNow(ctx, abcBox(ctx), rowIns(ctx));
    S.digits = 0; S.sumGray = false; S.showDeg = true;
    const tri = abcTriangle(ctx, FIG.ABC, 28);
    await ctx.play(tri.show());
    await ctx.play(writeAll(Object.values(S.names)));
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((k) => S.arcs[k].show()), { lagRatio: 0.4 }));
    S.row = sumRow(ctx);
    await ctx.play(LaggedStart(S.row.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  // ================================================================== drag-explore
  const DRAG = {
    left: (n) => `Drag the white dots at the corners of △ABC to make all kinds of triangles, and watch the sum in the top row. ${n === 1 ? '1 shape' : `${n} shapes`} to try.`,
    done: 'Wide or narrow, tall or flat: the readouts add to 180, or come within a degree of it. Is the sum exactly 180 every time?',
  };
  const tooThin = (P) => { const m = CH6.angles3(P.A, P.B, P.C); return Math.min(m.A, m.B, m.C) < FIG.MIN_ANGLE; };
  beat('drag-explore', {
    learn: DRAG.left(3),
    teach: 'Drag the white dots at the corners of △ABC.',
    ask: 'Reshape the triangle in many ways. What happens to the sum of its three angles?',
    answer: 'The readouts change, but their sum stays at 180 (or within a degree of it, because each readout is rounded).',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    const doneSay = () => ctx.say(DRAG.done, 'The sum stays near 180.');
    if (ctx.rebuilding) { S.tri.set(FIG.ABC); doneSay(); return; }
    st.count = 0;
    const last = { A: FIG.ABC.A.slice(), B: FIG.ABC.B.slice(), C: FIG.ABC.C.slice() };
    S.handles = ['A', 'B', 'C'].map((k) => {
      const w = W.dragPoint(ctx.scene, S.tri.pts()[k], {
        bounds: dragBounds(ctx), label: `Corner ${k} of triangle ABC: drag it`,
        onRelease: (q) => {
          if (st.done || FIG.len(q, last[k]) < 0.3) return;
          last[k] = q.slice(); st.count += 1;
          try {
            if (st.count >= 3) { st.done = true; doneSay(); } else ctx.say(DRAG.left(3 - st.count), 'Drag the white dots at the corners of △ABC.');
          } catch (e) { /* the beat changed */ }
          ctx.poke();
        },
      });
      let ok = S.tri.pts()[k];
      w.on((q) => {
        const P = S.tri.pts(); P[k] = q;
        if (tooThin(P)) { if (FIG.len(q, ok) > 1e-9) w.setDraft(ok.slice()); return; }
        ok = q.slice();
        S.tri.set({ [k]: q });
      });
      return w;
    });
    const hm = S.handles.flatMap((w) => w.mobs);
    ctx.scene.remove(...hm);
    await ctx.play(FadeIn(hm, { runTime: 0.5 }));
    await ctx.explore({ done: () => !!st.done });
    for (const w of S.handles) w.lock();
    await leave(ctx);
  });

  // ================================================================== confess: the readouts were rounded
  const confessBox = (ctx) => (ctx.narrow ? [-3.5, -0.8, 3.5, 4.1] : [-4.2, -0.8, 4.2, 4.1]);
  beat('confess', {
    learn: 'I have to confess: those readouts were rounded to whole degrees. In this triangle they add to 181, not 180.',
    teach: 'Rounded readouts can add to 181.',
    ask: 'Why can the readouts of a triangle’s angles add to 181?',
    answer: 'Each readout is rounded to a whole degree. Here the angles are 40.6°, 60.6° and 78.8°, shown as 41, 61 and 79, which add to 181.',
  }, async (ctx) => {
    ctx.say();
    if (S.handles) { const hm = S.handles.flatMap((w) => w.mobs); for (const w of S.handles) w.lock(); await ctx.play(fadeAll(hm, 0.4)); S.handles = null; }
    await ctx.play(AnimGroup([S.tri.morphTo(FIG.CONFESS, { runTime: 1.4 }), frame(ctx, confessBox(ctx), rowIns(ctx), 1.4)]));
    S.sumGray = true;
    await ctx.play(Indicate(S.row[S.row.length - 1], { scale: 1.2, runTime: 0.8 }));
  });

  // ================================================================== decimals
  beat('decimals', {
    learn: 'Shown to a tenth of a degree, they add to 180.0. But those readouts are rounded too. Measuring can never show “exactly 180”.',
    teach: 'Measuring can’t show exactly 180.',
    ask: 'Do the readouts to a tenth of a degree prove that the sum is exactly 180°?',
    answer: 'No: 40.6 + 60.6 + 78.8 = 180.0, but each of those is rounded too. No measurement is exact, so measuring can only suggest the sum.',
  }, async (ctx) => {
    ctx.say();
    S.digits = 1; S.sumGray = false;
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((k) => Indicate(S.arcs[k].parts.label, { scale: 1.3, runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate(S.row[S.row.length - 1], { scale: 1.2, runTime: 0.8 }));
  });

  // ================================================================== need-proof
  const proofBox = (ctx) => FIG.proofBox(ctx.narrow);
  beat('need-proof', {
    learn: 'What measuring can’t show, a proof can: that the sum is exactly 180° for every triangle, all at once. Here’s the proof.',
    teach: 'A proof, for every triangle.',
    ask: 'What can a proof show that measuring cannot?',
    answer: 'That the sum is exactly 180°, and for every triangle at once, not just for the ones measured.',
  }, async (ctx) => {
    ctx.say();
    S.showDeg = false;
    await ctx.play(AnimGroup([fadeAll(S.row, 0.5), S.tri.morphTo(FIG.ABC, { runTime: 1.2 }), frame(ctx, proofBox(ctx), wordsIns(ctx), 1.2)]));
    S.row = null; S.digits = 0;
  });

  // ================================================================== draw-de: the parallel through C
  beat('draw-de', {
    learn: 'The Parallel Postulate says that through C there is exactly one line parallel to side AB. Draw it, and call it line DE.',
    teach: 'Through C: line DE ∥ AB.',
    ask: 'Why can we draw exactly one line through C parallel to AB?',
    answer: 'The Parallel Postulate: through a point not on a line, there is exactly one line parallel to the line.',
  }, async (ctx) => {
    ctx.say();
    const [dP, eP] = FIG.DE(ctx.narrow);
    S.de = CH6.line(ctx.scene, dP, eP, { span: [0, FIG.len(dP, eP)], z: 5 });
    await ctx.play(S.de.show({ runTime: 1.2 }));
    const sz = ctx.narrow ? 16 : 18;
    S.dLab = tex('D', polar(dP, 0.45, 0), { dy: -16 * ctx.uiScale, size: sz });
    S.eLab = tex('E', polar(eP, -0.45, 0), { dy: -16 * ctx.uiScale, size: sz });
    const xm = -2.6, xa = -1.2;
    S.pm = [CH6.parallelMarks(ctx.scene, [xm - 0.1, FIG.D[1]], [xm + 0.1, FIG.D[1]], 1), CH6.parallelMarks(ctx.scene, [xa - 0.1, FIG.ABC.A[1]], [xa + 0.1, FIG.ABC.A[1]], 1)];
    await ctx.play(AnimGroup([Write(S.dLab, { runTime: 0.5 }), Write(S.eLab, { runTime: 0.5 }), ...S.pm.map((m) => m.show())]));
  });

  // ================================================================== three-at-c
  const PA = FIG.ABC;
  beat('three-at-c', {
    learn: 'Line DE makes three angles at C: ∠1, then ∠2, the triangle’s own angle at C, then ∠3. Together they fill the straight line DE.',
    teach: 'Three angles at C: ∠1, ∠2, ∠3.',
    ask: 'Which three angles does line DE make at C?',
    answer: '∠1 between CD and CA, ∠2 = ∠ACB (the triangle’s angle at C), and ∠3 between CB and CE. Side by side, they fill the straight line DE.',
  }, async (ctx) => {
    ctx.say();
    const o = { rpx: ctx.narrow ? 26 : 32, fill: 0.15, size: ctx.narrow ? 15 : 17, labelGap: ctx.narrow ? 8 : 10 };
    S.a1 = arc(ctx, PA.C, FIG.D, PA.A, K.muted, merge(o, { label: '1' }));
    S.a3 = arc(ctx, PA.C, PA.B, FIG.E, K.muted, merge(o, { label: '3' }));
    S.arcs.C.set({ label: '2', labelGap: o.labelGap, size: o.size });
    await ctx.play(LaggedStart([S.a1.show(), S.arcs.C.flash(), S.a3.show()], { lagRatio: 0.5 }));
  });

  // ================================================================== ac-transversal
  beat('ac-transversal', {
    learn: 'Side AC runs from line AB up to line DE, crossing both parallel lines. So AC is a transversal of the parallel lines DE and AB.',
    teach: 'Side AC: a transversal of DE ∥ AB.',
    ask: 'Why is side AC a transversal of DE and AB?',
    answer: 'It is a line that crosses both of the parallel lines, at A and at C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([flashSeg(PA.A, PA.C), Indicate(S.pm.flatMap((m) => m.mobs), { scale: 1.6, runTime: 0.8 })]));
    await ctx.play(flashSeg(PA.A, PA.C));
  });

  // ================================================================== match-a
  const MA_SAY = {
    1: '∠1. AC cuts across DE ∥ AB, and ∠1 and ∠A are alternate interior angles. By the Alternate Interior Angles Property, ∡1 = ∡A.',
    3: '∠3 sits by side CB, not AC. Along AC, ∠1 and ∠A are alternate interior angles, so ∡1 = ∡A (Alternate Interior Angles Property).',
    2: '∠2 is the triangle’s own angle at C. Along AC, ∠1 and ∠A are alternate interior angles, so ∡1 = ∡A (Alternate Interior Angles Property).',
  };
  // an invisible wedge at C over one of its angles: what a tap hits
  function sectorHit(ctx, V, P, Q, id) {
    const h0 = FIG.heading(V, P), h1 = FIG.heading(V, Q);
    let sw = ((h1 - h0) % 360 + 540) % 360 - 180;
    const r = 1.15, n = 16, pts = [V];
    for (let i = 0; i <= n; i++) pts.push(polar(V, r, h0 + sw * i / n));
    return new PathMob(pts, { closed: true, stroke: 'none', width: 0, z: 20, attrs: { 'data-sector': id }, style: { fill: '#000000', fillOpacity: 0 } });
  }
  const CPT = { 1: [FIG.D, PA.A], 2: [PA.A, PA.B], 3: [PA.B, FIG.E] };
  beat('match-a', {
    learn: '∠A is gold. One of the three angles at C is equal to ∠A. Which one? Tap inside ∠1, ∠2 or ∠3 at C.',
    teach: 'Tap inside ∠1, ∠2 or ∠3 at C.',
    ask: 'Which angle at C is equal to ∠A: ∠1, ∠2 or ∠3?',
    answer: '∠1: AC is a transversal of DE ∥ AB, and ∠1 and ∠A are alternate interior angles, so ∡1 = ∡A (Alternate Interior Angles Property).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.arcs.A.flash());
    const mobs = { 1: S.a1, 2: S.arcs.C, 3: S.a3 };
    const items = ['1', '2', '3'].map((id) => ({ id, mob: mobs[id], hit: sectorHit(ctx, PA.C, CPT[id][0], CPT[id][1], id), label: `angle ${id}` }));
    const w = W.choice(ctx.scene, items, { pickWidth: 3 });
    const g = await ctx.ask(w, { default: '1' });
    S.maPick = g;
    ctx.say(MA_SAY[g] || MA_SAY[1], '∡1 = ∡A: alternate interior angles.');
    const rp = (ctx.narrow ? 26 : 32) + 9;
    S.maTruth = truthArc(ctx, PA.C, FIG.D, PA.A, rp);
    const anims = [S.maTruth.show({ runTime: 0.6 })];
    if (String(g) === '1') { S.maMark = W.mark(S.maTruth.mid(2.2), true, { size: 20 }); anims.push(FadeIn(S.maMark, { runTime: 0.4 })); }
    await ctx.play(AnimGroup(anims));
    // a gold copy of ∠A turns half a turn about the middle of AC and lands on ∠1
    const fly = mover(ctx, PA.A, PA.B, PA.C, K.gold, ctx.narrow ? 26 : 32, { about: FIG.mid(PA.A, PA.C) });
    await ctx.play(fly.run(1.6));
    S.a1.set({ color: K.gold, width: 2.5 });
    S.eq = topWords(ctx, `${col(K.gold, M(1))} = ${col(K.gold, M('A'))}`);
    await ctx.play(AnimGroup([Write(S.eq, { runTime: 0.6 }), S.a1.flash()]));
  });

  // ================================================================== match-b
  beat('match-b', {
    learn: `In the same way, side BC is a transversal of DE ∥ AB, and ∠3 and ∠B are alternate interior angles. So ${nb('∡3 = ∡B')}.`,
    teach: '∡3 = ∡B: alternate interior angles.',
    ask: 'Which angle at C is equal to ∠B, and why?',
    answer: '∠3: BC is a transversal of DE ∥ AB, and ∠3 and ∠B are alternate interior angles, so ∡3 = ∡B.',
  }, async (ctx) => {
    ctx.say();
    // the pick, the blue arc and the check go; each mark has its own color again
    S.arcs.C.set({ color: K.peri, width: 2.5 });
    S.a3.set({ color: K.muted, width: 2.5 });
    S.a1.set({ color: K.gold, width: 2.5 });
    await ctx.play(fadeAll([S.maTruth, S.maTruth && S.maTruth.parts.wedge, S.maMark], 0.4));
    S.maTruth = null; S.maMark = null;
    await ctx.play(AnimGroup([flashSeg(PA.B, PA.C), S.arcs.B.flash()]));
    const fly = mover(ctx, PA.B, PA.C, PA.A, K.pink, ctx.narrow ? 26 : 32, { about: FIG.mid(PA.B, PA.C) });
    await ctx.play(fly.run(1.6));
    S.a3.set({ color: K.pink, width: 2.5 });
    const old = S.eq;
    S.eq = topWords(ctx, `${col(K.gold, M(1))} = ${col(K.gold, M('A'))},\\quad ${col(K.pink, M(3))} = ${col(K.pink, M('B'))}`);
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.eq, { runTime: 0.6 }), S.a3.flash()]));
  });

  // ================================================================== straight
  beat('straight', {
    learn: `Side by side, ∠1, ∠2 and ∠3 fill the straight angle along line DE, so together they make 180°: ${nb('∡1 + ∡2 + ∡3 = 180°')}.`,
    teach: '∡1 + ∡2 + ∡3 = 180°.',
    ask: 'Why is ∡1 + ∡2 + ∡3 = 180°?',
    answer: 'The three angles sit side by side at C and fill the straight angle along line DE, which measures 180°.',
  }, async (ctx) => {
    ctx.say();
    const three = [S.a1, S.arcs.C, S.a3];
    for (const a of three) a.set({ fill: 0.35 });
    await ctx.play(AnimGroup([flashSeg(...FIG.DE(ctx.narrow)), LaggedStart(three.map((a) => a.flash()), { lagRatio: 0.3 })]));
    const old = S.eq;
    S.eq = topWords(ctx, `${col(K.gold, M(1))} + ${col(K.peri, M(2))} + ${col(K.pink, M(3))} = 180^{\\circ}`);
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.eq, { runTime: 0.8 })]));
  });

  // ================================================================== substitute
  beat('substitute', {
    learn: `Now swap in the copies: ∡1 = ∡A and ∡3 = ∡B, and ∠2 is the triangle’s own ∠C. So ${nb('∡A + ∡B + ∡C = 180°')}.`,
    teach: '∡A + ∡B + ∡C = 180°.',
    ask: 'How does ∡1 + ∡2 + ∡3 = 180° become a fact about the triangle?',
    answer: 'Substitute ∡A for ∡1 and ∡B for ∡3 (alternate interior angles), and ∠2 is ∠C: so ∡A + ∡B + ∡C = 180°.',
  }, async (ctx) => {
    ctx.say();
    for (const a of [S.a1, S.arcs.C, S.a3]) a.set({ fill: 0.15 });
    await ctx.play(AnimGroup([S.arcs.A.flash(), S.a1.flash()]));
    await ctx.play(AnimGroup([S.arcs.B.flash(), S.a3.flash()]));
    const old = S.eq;
    S.eq = topWords(ctx, `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M('C'))} = 180^{\\circ}`);
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.eq, { runTime: 0.8 })]));
    await ctx.play(Indicate(S.eq, { scale: 1.15, runTime: 0.6 }));
  });

  // ================================================================== proof-table
  const PROOF = [
    { id: 'p', s: '\\text{line } DE \\parallel AB', r: 'The Parallel Postulate' },
    { id: 'a', s: `${col(K.gold, M(1) + ' = ' + M('A'))},\\ ${col(K.pink, M(3) + ' = ' + M('B'))}`, r: 'Alternate Interior Angles Property' },
    { id: 's', s: `${col(K.gold, M(1))} + ${col(K.peri, M(2))} + ${col(K.pink, M(3))} = 180^{\\circ}`, r: 'Together they fill a straight angle' },
    { id: 'c', s: `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M('C'))} = 180^{\\circ}`, r: 'Substitution (∠2 is ∠C)' },
  ];
  beat('proof-table', {
    learn: 'Here is the same argument as a two-column proof: each statement, with the reason it’s true beside it.',
    teach: 'The proof in two columns.',
    ask: 'What are the steps of the proof that ∡A + ∡B + ∡C = 180°, and the reason for each?',
    answer: 'Line DE ∥ AB (the Parallel Postulate); ∡1 = ∡A and ∡3 = ∡B (Alternate Interior Angles Property); ∡1 + ∡2 + ∡3 = 180° (together they fill a straight angle); ∡A + ∡B + ∡C = 180° (substitution, since ∠2 is ∠C).',
  }, async (ctx) => {
    ctx.say();
    const p = (S.proof = W.proof(ctx.scene, PROOF, ctx.narrow ? { place: 'top', size: 14 } : { place: 'left', size: 16 }));
    await ctx.play(AnimGroup([fadeAll([S.eq], 0.4), frame(ctx, proofBox(ctx), p.inset(), 0.9)]));
    S.eq = null;
    await ctx.play(p.show({ from: 'p', upTo: 'c' }));
  });

  // ================================================================== sum-theorem
  const SUM_THM = { name: 'Triangle Angle Sum Theorem', text: 'The sum of the measures of the angles of a triangle is 180°.' };
  beat('sum-theorem', {
    learn: 'Nothing in the argument depends on this triangle’s shape, so it works for every triangle. This is the Triangle Angle Sum Theorem.',
    teach: 'The Triangle Angle Sum Theorem.',
    ask: 'State the Triangle Angle Sum Theorem. What does its proof rest on?',
    answer: 'The sum of the measures of the angles of a triangle is 180°. The proof rests on the Parallel Postulate: one line through C parallel to AB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.proof.hide());
    S.proof = null;
    const card = (S.card = CH6.card(ctx, SUM_THM));
    await ctx.play(AnimGroup([frame(ctx, proofBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([card.flash(), flashSeg(...FIG.DE(ctx.narrow))]));
  });

  // ================================================================== triangle OAR
  const OR = FIG.OAR;
  // on a phone the flat triangle fills more of the width
  const oarBox = (ctx) => (ctx.narrow ? [-5, -1.2, 5.4, 2.2] : FIG.oarBox);
  function oar(ctx) {
    const P = { O: OR.O, A: OR.A, R: OR.R };
    S.oSides = sides3(P);
    S.oNames = names3(ctx, P, 14);
    S.oArc = {
      O: arc(ctx, OR.O, OR.A, OR.R, K.gold, { rpx: ctx.narrow ? 60 : 80 }),
      A: arc(ctx, OR.A, OR.R, OR.O, K.pink, { rpx: ctx.narrow ? 34 : 44 }),
      R: arc(ctx, OR.R, OR.O, OR.A, K.peri, { rpx: ctx.narrow ? 16 : 20 }),
    };
    const ui = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    S.oTxt = {
      O: tex(`${M('O')} = 5^{\\circ}`, OR.O, { dx: (ctx.narrow ? 50 : 62) * ui, dy: 22 * ui, size: sz, color: K.gold }),
      A: tex(`${M('A')} = 25^{\\circ}`, OR.A, ctx.narrow ? { dx: 14 * ui, dy: 22 * ui, size: sz, color: K.pink, align: 'right' } : { dx: -34 * ui, dy: 22 * ui, size: sz, color: K.pink }),
      R: tex(`${M('R')} = {?}`, OR.R, { dx: 16 * ui, dy: -44 * ui, size: sz, color: K.peri }),
    };
  }
  async function showOar(ctx) {
    await ctx.play(drawSides(S.oSides));
    await ctx.play(writeAll(Object.values(S.oNames)));
    await ctx.play(LaggedStart(['O', 'A', 'R'].map((k) => AnimGroup([S.oArc[k].show(), Write(S.oTxt[k], { runTime: 0.5 })])), { lagRatio: 0.5 }));
  }
  const OAR_SAY = {
    d150: '150°: the three angles add to 180°, so ∡R = 180 − (5 + 25) = 150°.',
    d30: '30° is ∡O + ∡A. The three angles add to 180°, so ∡R = 180 − 30 = 150°.',
    d60: '60° is a third of 180°, as if all three angles were equal. They aren’t: ∡R = 180 − (5 + 25) = 150°.',
  };
  beat('oar', {
    learn: 'Triangle OAR is very flat: ∡O = 5° and ∡A = 25°. How big is ∡R? Tap 30°, 60° or 150° below.',
    teach: 'Tap 30°, 60° or 150° below.',
    ask: 'In triangle OAR, ∡O = 5° and ∡A = 25°. How big is ∡R?',
    answer: '150°: the three angles add to 180°, so ∡R = 180 − (5 + 25) = 150°.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd30', text: '30°' }, { id: 'd60', text: '60°' }, { id: 'd150', text: '150°' }]));
    frameNow(ctx, oarBox(ctx), { bottom: w.inset().bottom });
    oar(ctx);
    await showOar(ctx);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd150' });
    ctx.say(OAR_SAY[g] || OAR_SAY.d150, '∡R = 180 − 30 = 150°.');
    await ctx.play(w.reveal('d150'));
    const old = S.oTxt.R;
    S.oTxt.R = tex(`${M('R')} = ${col(K.truth, '150^{\\circ}')}`, OR.R, { dx: 16 * ctx.uiScale, dy: -44 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.peri });
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.oTxt.R, { runTime: 0.6 }), S.oArc.R.flash()]));
  });

  // ================================================================== oar-kind
  beat('oar-kind', {
    learn: 'At 150°, ∠R is obtuse, larger than 90°, so △OAR is an *obtuse triangle*. No triangle can have two obtuse angles: they’d pass 180° alone.',
    teach: '△OAR: an obtuse triangle.',
    ask: 'What kind of triangle is OAR, and can a triangle have two obtuse angles?',
    answer: 'An obtuse triangle: ∠R (150°) is larger than 90°. A triangle has at most one obtuse angle, since two would already add to more than 180°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, oarBox(ctx), { bottom: ctx.narrow ? 90 : 60 }, 0.6)]));
    S.opts = null;
    S.obtuse = Text('an obtuse triangle', { at: [0, -0.7], dy: (ctx.narrow ? 44 : 6) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.white, z: 14 });
    await ctx.play(AnimGroup([Indicate(S.oArc.R, { scale: 1.6, runTime: 0.8 }), Write(S.obtuse, { runTime: 0.8 })]));
  });

  // ================================================================== corollary-word
  beat('corollary-word', {
    learn: 'Three quick results follow from this theorem. Each one is a *corollary*: a theorem that follows easily from another theorem.',
    teach: 'Three corollaries of the theorem.',
    ask: 'What is a corollary?',
    answer: 'A theorem that follows easily from another theorem; here, three follow from the Triangle Angle Sum Theorem.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    S.card = CH6.card(ctx, SUM_THM);
    await ctx.play(S.card.show());
    // three empty frames under the card: the corollaries to come
    const ui = ctx.uiScale, cb = S.card.box(), gap = 12 * ui, bw = Math.min(150 * ui, (cb[2] - 2 * gap) / 3), bh = 44 * ui;
    const x0 = ctx.size.w / 2 - (3 * bw + 2 * gap) / 2, y = cb[1] + cb[3] + 24 * ui;
    S.slots = [0, 1, 2].map((i) => W.rectMob([x0 + i * (bw + gap), y, bw, bh], { stroke: K.muted, width: 1.5, z: 30 }));
    S.slotNums = [0, 1, 2].map((i) => Text(String(i + 1), { space: 'hud', at: [x0 + i * (bw + gap) + bw / 2, y + bh / 2], size: ctx.narrow ? 16 : 18, color: K.muted, z: 31 }));
    await ctx.play(LaggedStart(S.slots.map((m, i) => AnimGroup([Create(m, { runTime: 0.6 }), FadeIn(S.slotNums[i], { runTime: 0.5 })])), { lagRatio: 0.4 }));
  });

  // ================================================================== two-triangles: TAC and KLE
  const takl = (ctx) => FIG.TAKL(ctx.narrow);
  const taklBox = (ctx) => { const T = takl(ctx); return FIG.box(Object.values(T), ctx.narrow ? 0.7 : 0.8); };
  beat('two-triangles', {
    learn: 'Here are △TAC and △KLE. Matching colors mark equal angles: ∡T = ∡K and ∡A = ∡L. What about the third angles, ∠C and ∠E?',
    teach: 'Two pairs match: ∡T = ∡K, ∡A = ∡L.',
    ask: 'In triangles TAC and KLE, ∡T = ∡K and ∡A = ∡L. What can you say about ∠C and ∠E?',
    answer: 'They are equal too, as the next step explains.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.slots, S.slotNums], 0.4)]));
    S.slots = null; S.slotNums = null;
    const T = takl(ctx), card = S.card;
    await ctx.play(frame(ctx, taklBox(ctx), { top: card.inset().top }, 0.6));
    const P1 = { T: T.T, A: T.A, C: T.C }, P2 = { K: T.K, L: T.L, E: T.E };
    S.tSides = [...sides3(P1), ...sides3(P2)];
    S.tNames = [...Object.values(names3(ctx, P1)), ...Object.values(names3(ctx, P2))];
    const o = { rpx: ctx.narrow ? 22 : 28, size: ctx.narrow ? 15 : 17, labelGap: ctx.narrow ? 6 : 8 };
    S.tArc = {
      T: arc(ctx, T.T, T.A, T.C, K.gold, o), A: arc(ctx, T.A, T.C, T.T, K.pink, o), C: arc(ctx, T.C, T.T, T.A, K.peri, merge(o, { label: '?' })),
      K: arc(ctx, T.K, T.L, T.E, K.gold, o), L: arc(ctx, T.L, T.E, T.K, K.pink, o), E: arc(ctx, T.E, T.K, T.L, K.peri, merge(o, { label: '?' })),
    };
    await ctx.play(drawSides(S.tSides));
    await ctx.play(writeAll(S.tNames));
    await ctx.play(AnimGroup([S.tArc.T.show(), S.tArc.K.show()]));
    await ctx.play(AnimGroup([S.tArc.A.show(), S.tArc.L.show()]));
    await ctx.play(AnimGroup([S.tArc.C.show(), S.tArc.E.show()]));
  });

  // ================================================================== third-angles
  beat('third-angles', {
    learn: 'Each third angle is 180° minus the other two, and those sums match: ∡T + ∡A = ∡K + ∡L. So ∡C = ∡E: the third angles are equal too.',
    teach: '∡C = ∡E.',
    ask: 'Why is ∡C = ∡E?',
    answer: '∡C = 180° − (∡T + ∡A) and ∡E = 180° − (∡K + ∡L), and the two sums are equal, so ∡C = ∡E.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.tArc.T.flash(), S.tArc.A.flash(), S.tArc.K.flash(), S.tArc.L.flash()]));
    S.tArc.C.set({ label: '' }); S.tArc.E.set({ label: '' });
    S.ce = tex(`${col(K.peri, M('C'))} = ${col(K.peri, M('E'))}`, ctx.narrow ? [0.3, 2.95] : [-0.6, 3.9], { size: ctx.narrow ? 17 : 19 });
    await ctx.play(AnimGroup([S.tArc.C.flash(), S.tArc.E.flash(), Write(S.ce, { runTime: 0.7 })]));
  });

  // ================================================================== third-cor
  const THIRD = { name: 'Third Angles Corollary', text: 'If two angles of one triangle are equal to two angles of another triangle, then the third pair of angles are equal.' };
  beat('third-cor', {
    learn: 'The Third Angles Corollary: when two angles of one triangle equal two angles of another, the third angles are equal too.',
    teach: 'The Third Angles Corollary.',
    ask: 'State the Third Angles Corollary.',
    answer: 'If two angles of one triangle are equal to two angles of another triangle, then the third pair of angles are equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.card.hide());
    const card = (S.card = CH6.card(ctx, THIRD));
    await ctx.play(AnimGroup([frame(ctx, taklBox(ctx), { top: card.inset().top }, 0.6), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== right-tri: JIB
  const RIGHT = { name: 'Right Triangle Corollary', text: 'The acute angles of a right triangle are complementary.' };
  const JB = FIG.JIB;
  const jibBox = [-1, -0.8, 5.4, 3.7];
  beat('right-tri', {
    learn: 'In right △JIB, the right angle at J takes 90° of the 180°, leaving 90° for ∠I and ∠B. So the two acute angles are complementary.',
    teach: 'The Right Triangle Corollary.',
    ask: 'Why are the acute angles of a right triangle complementary?',
    answer: 'The three angles add to 180° and the right angle takes 90°, so the other two add to 90°: they are complementary (the Right Triangle Corollary).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), fadeAll([S.tSides, S.tNames, S.ce], 0.5), ...Object.values(S.tArc).map((a) => a.hide())]));
    S.tSides = null; S.tNames = null; S.ce = null; S.tArc = null;
    const card = (S.card = CH6.card(ctx, RIGHT));
    frameNow(ctx, jibBox, { top: card.inset().top });
    const P = { J: JB.J, I: JB.I, B: JB.B };
    S.jSides = sides3(P);
    S.jNames = Object.values(names3(ctx, P));
    S.jSq = square(ctx, JB.J, 0, 90);
    const o = { rpx: ctx.narrow ? 26 : 32 };
    S.jArc = [arc(ctx, JB.I, JB.J, JB.B, K.gold, o), arc(ctx, JB.B, JB.I, JB.J, K.pink, o)];
    await ctx.play(AnimGroup([card.show(), new Succession([drawSides(S.jSides), AnimGroup([writeAll(S.jNames), Create(S.jSq, { runTime: 0.4 })])])]));
    await ctx.play(LaggedStart(S.jArc.map((a) => a.show()), { lagRatio: 0.4 }));
    S.jSum = tex(`${col(K.gold, M('I'))} + ${col(K.pink, M('B'))} = 90^{\\circ}`, [3.1, 2.5], { size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([Write(S.jSum, { runTime: 0.7 }), Indicate(S.jSq, { scale: 1.6, runTime: 0.6 })]));
  });

  // ================================================================== run-guess: RUN
  const RN = FIG.RUN;
  const runBox = (ctx) => (ctx.narrow ? [-4.2, -1.1, 4.2, 3.8] : [-4.6, -1.1, 5.2, 3.8]);
  const RUN_SAY = {
    x13: 'x = 13. The acute angles add to 90°: (3x + 5) + (4x − 6) = 90, so 7x − 1 = 90 and x = 13. Then ∡R = 44° and ∡U = 46°.',
    x11: `That makes ∡R = ∡U, but nothing says they’re equal. They’re complementary: ${nb('7x − 1 = 90')}, so x = 13, giving 44° and 46°.`,
    x26: `That makes them add to 180°, but the right angle at N already takes 90°. They add to 90°: ${nb('7x − 1 = 90')}, so x = 13.`,
  };
  beat('run-guess', {
    learn: `In △RUN, ${nb('UN ⊥ RN')}, so the right angle is at N. ${nb('∡R = (3x + 5)°')} and ${nb('∡U = (4x − 6)°')}. Find x: tap a value below.`,
    teach: 'Tap x = 13, x = 11 or x ≈ 25.9 below.',
    ask: 'In triangle RUN, UN ⊥ RN, ∡R = (3x + 5)° and ∡U = (4x − 6)°. Find x.',
    answer: 'x = 13: the acute angles are complementary, so (3x + 5) + (4x − 6) = 90, 7x − 1 = 90, x = 13. Then ∡R = 44° and ∡U = 46°, so the triangle is not isosceles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.jSides, S.jNames, S.jSq, S.jSum], 0.5), ...S.jArc.map((a) => a.hide())]));
    S.jSides = null; S.jNames = null; S.jSq = null; S.jSum = null; S.jArc = null;
    const w = (S.opts = options(ctx, [{ id: 'x13', text: 'x = 13' }, { id: 'x11', text: 'x = 11' }, { id: 'x26', text: 'x ≈ 25.9' }]));
    await ctx.play(frame(ctx, runBox(ctx), { top: S.card.inset().top, bottom: w.inset().bottom }, 0.6));
    const P = { R: RN.R, U: RN.U, N: RN.N };
    S.rSides = sides3(P);
    S.rNames = Object.values(names3(ctx, P));
    S.rSq = square(ctx, RN.N, 0, 90);
    const o = { rpx: ctx.narrow ? 26 : 32 };
    S.rArc = [arc(ctx, RN.R, RN.U, RN.N, K.gold, o), arc(ctx, RN.U, RN.N, RN.R, K.pink, o)];
    const ui = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    S.rTxt = [tex(`${M('R')} = (3x + 5)^{\\circ}`, RN.R, { dx: 14 * ui, dy: 26 * ui, size: sz, color: K.gold, align: 'right' }),
      tex(`${M('U')} = (4x - 6)^{\\circ}`, RN.U, { dx: -20 * ui, dy: 12 * ui, size: sz, color: K.pink, align: 'right' })];
    await ctx.play(drawSides(S.rSides));
    await ctx.play(AnimGroup([writeAll(S.rNames), Create(S.rSq, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(S.rArc.map((a, i) => AnimGroup([a.show(), Write(S.rTxt[i], { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x13' });
    ctx.say(RUN_SAY[g] || RUN_SAY.x13, 'x = 13: ∡R = 44°, ∡U = 46°.');
    await ctx.play(w.reveal('x13'));
    S.rVal = [tex(col(K.truth, '= 44^{\\circ}'), RN.R, { dx: 14 * ui, dy: 50 * ui, size: sz, align: 'right' }),
      tex(col(K.truth, '= 46^{\\circ}'), RN.U, { dx: -20 * ui, dy: 36 * ui, size: sz, align: 'right' })];
    await ctx.play(LaggedStart(S.rVal.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  // ================================================================== equilateral: BOW
  const EQUI = { name: 'Equilateral Triangle Corollary', text: 'Each angle of an equilateral triangle has a measure of 60°.' };
  const BW = FIG.BOW;
  const bowBox = [-0.9, -1.2, 4.9, 4.1];
  beat('equilateral', {
    learn: 'An *equilateral* triangle has all three sides equal, so, as in isosceles triangles, its three angles are equal too. Each is 180° ÷ 3 = 60°.',
    teach: 'Equilateral: 60° each.',
    ask: 'Why does each angle of an equilateral triangle measure 60°?',
    answer: 'Its sides are all equal, so its angles are all equal (equal sides lie across from equal angles), and three equal angles that add to 180° are 60° each: the Equilateral Triangle Corollary.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.card.hide(), fadeAll([S.rSides, S.rNames, S.rSq, S.rTxt, S.rVal], 0.5), ...S.rArc.map((a) => a.hide())]));
    S.opts = null; S.rSides = null; S.rNames = null; S.rSq = null; S.rTxt = null; S.rVal = null; S.rArc = null;
    const card = (S.card = CH6.card(ctx, EQUI));
    frameNow(ctx, bowBox, { top: card.inset().top });
    const P = { B: BW.B, O: BW.O, W: BW.W };
    S.bSides = sides3(P);
    S.bNames = Object.values(names3(ctx, P));
    S.bTicks = [[BW.B, BW.O], [BW.O, BW.W], [BW.W, BW.B]].map(([p, q]) => CH6.ticks(ctx.scene, p, q, 1));
    const o = { rpx: ctx.narrow ? 24 : 30, fill: 0.1 };
    S.bArc = [arc(ctx, BW.B, BW.W, BW.O, K.white, o), arc(ctx, BW.O, BW.B, BW.W, K.white, o), arc(ctx, BW.W, BW.O, BW.B, K.white, o)];
    await ctx.play(drawSides(S.bSides));
    await ctx.play(AnimGroup([writeAll(S.bNames), ...S.bTicks.map((t) => t.show())]));
    await ctx.play(LaggedStart(S.bArc.map((a) => a.show()), { lagRatio: 0.3 }));
    S.bTxt = tex('180^{\\circ} \\div 3 = 60^{\\circ}', [2, -0.75], { size: ctx.narrow ? 17 : 19 });
    await ctx.play(AnimGroup([card.show(), Write(S.bTxt, { runTime: 0.8 })]));
  });

  // ================================================================== rig: RIG
  const RG = FIG.RIG;
  const rigBox = [-4.4, -1.1, 4.6, 3.8]; // on a phone ∡I's label sits a row below ∡R's, so the two never meet
  const RIG_SAY = {
    d75: '75°: ∡G = 180 − (30 + 75) = 75. So ∡G = ∡I: two of the triangle’s angles are equal.',
    d105: '105° is 30 + 75. The three angles add to 180°, so ∡G = 180 − 105 = 75°.',
    d45: '45° would make the sum 150°, not 180°. ∡G = 180 − (30 + 75) = 75°.',
  };
  beat('rig', {
    learn: 'Triangle RIG has ∡R = 30° and ∡I = 75°. How big is ∡G? Tap 45°, 75° or 105° below.',
    teach: 'Tap 45°, 75° or 105° below.',
    ask: 'In triangle RIG, ∡R = 30° and ∡I = 75°. How big is ∡G?',
    answer: '75°: ∡G = 180 − (30 + 75) = 75°, the same as ∡I.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd75', text: '75°' }, { id: 'd105', text: '105°' }]));
    frameNow(ctx, rigBox, { bottom: w.inset().bottom });
    const P = { R: RG.R, I: RG.I, G: RG.G };
    S.gSides = sides3(P);
    S.gNames = names3(ctx, P);
    const o = { rpx: ctx.narrow ? 28 : 34 };
    S.gArc = { R: arc(ctx, RG.R, RG.I, RG.G, K.gold, o), I: arc(ctx, RG.I, RG.G, RG.R, K.pink, o), G: arc(ctx, RG.G, RG.R, RG.I, K.peri, o) };
    const ui = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    S.gTxt = {
      R: tex(`${M('R')} = 30^{\\circ}`, RG.R, { dx: (ctx.narrow ? 36 : 56) * ui, dy: 22 * ui, size: sz, color: K.gold }),
      I: tex(`${M('I')} = 75^{\\circ}`, RG.I, { dx: (ctx.narrow ? 10 : -20) * ui, dy: (ctx.narrow ? 50 : 24) * ui, size: sz, color: K.pink, align: 'right' }),
      G: tex(`${M('G')} = {?}`, RG.G, { dx: 22 * ui, dy: -6 * ui, size: sz, color: K.peri, align: 'left' }),
    };
    await ctx.play(drawSides(S.gSides));
    await ctx.play(writeAll(Object.values(S.gNames)));
    await ctx.play(LaggedStart(['R', 'I', 'G'].map((k) => AnimGroup([S.gArc[k].show(), Write(S.gTxt[k], { runTime: 0.5 })])), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd75' });
    ctx.say(RIG_SAY[g] || RIG_SAY.d75, '∡G = 75° = ∡I.');
    await ctx.play(w.reveal('d75'));
    const old = S.gTxt.G;
    S.gTxt.G = tex(`${M('G')} = ${col(K.truth, '75^{\\circ}')}`, RG.G, { dx: 22 * ui, dy: -6 * ui, size: sz, color: K.peri, align: 'left' });
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.gTxt.G, { runTime: 0.6 }), S.gArc.G.flash()]));
  });

  // ================================================================== rig-sides
  beat('rig-sides', {
    learn: `When two angles of a triangle are equal, the sides across from them are equal, as in isosceles triangles: ${nb('RG = RI')}. So △RIG is isosceles.`,
    teach: 'RG = RI: △RIG is isosceles.',
    ask: 'Why is triangle RIG isosceles?',
    answer: '∡I = ∡G = 75°, and the sides across from equal angles are equal: RG (across from ∠I) = RI (across from ∠G).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, rigBox, { bottom: ctx.narrow ? 40 : 50 }, 0.6)]));
    S.opts = null;
    // ∠G takes ∠I's color: one color, one measure
    S.gArc.G.set({ color: K.pink });
    await ctx.play(AnimGroup([S.gArc.I.flash(), S.gArc.G.flash()]));
    S.gTicks = [CH6.ticks(ctx.scene, RG.R, RG.G, 1), CH6.ticks(ctx.scene, RG.R, RG.I, 1)];
    await ctx.play(AnimGroup([flashSeg(RG.R, RG.G), S.gTicks[0].show()]));
    await ctx.play(AnimGroup([flashSeg(RG.R, RG.I), S.gTicks[1].show()]));
  });

  // ================================================================== exterior-recall
  const EX = FIG.EXT;
  beat('exterior-recall', {
    learn: 'Extend side AC of △ABC past C, to D. The new angle, ∠2, is an *exterior angle*: it forms a linear pair with the triangle’s ∠1.',
    teach: 'Exterior angle ∠2 at C.',
    ask: 'What is an exterior angle of a triangle?',
    answer: 'An angle that forms a linear pair with an angle of the triangle, made by extending one side: here ∠2 = ∠BCD, beside the triangle’s ∠1 = ∠ACB.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    frameNow(ctx, FIG.extBox, wordsIns(ctx, 2));
    const P = { A: EX.A, B: EX.B, C: EX.C };
    S.xSides = sides3(P);
    S.xNames = names3(ctx, P);
    S.xNames.C.addUpdater((m) => { m.dx = 0; m.dy = 20 * ctx.uiScale; });
    const o = { rpx: ctx.narrow ? 26 : 32, size: ctx.narrow ? 15 : 17, labelGap: ctx.narrow ? 7 : 9 };
    S.xArc = { A: arc(ctx, EX.A, EX.C, EX.B, K.gold, o), B: arc(ctx, EX.B, EX.A, EX.C, K.pink, o), 1: arc(ctx, EX.C, EX.B, EX.A, K.peri, merge(o, { label: '1' })) };
    await ctx.play(drawSides(S.xSides));
    await ctx.play(writeAll(Object.values(S.xNames)));
    await ctx.play(LaggedStart([S.xArc.A.show(), S.xArc.B.show(), S.xArc[1].show()], { lagRatio: 0.4 }));
    S.xExt = seg(EX.C, EX.D);
    S.xD = tex('D', EX.D, { dy: 20 * ctx.uiScale, size: ctx.narrow ? 17 : 18 });
    S.xDot = new E.Dot(EX.D, { r: 4, z: 13 });
    await ctx.play(Create(S.xExt, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.xDot, { runTime: 0.3 }), Write(S.xD, { runTime: 0.4 })]));
    S.xArc[2] = arc(ctx, EX.C, EX.D, EX.B, K.lav, merge(o, { label: '2' }));
    await ctx.play(S.xArc[2].show());
    await ctx.play(AnimGroup([S.xArc[1].flash(), S.xArc[2].flash(), flashSeg(EX.A, EX.D)]));
  });

  // ================================================================== remote
  beat('remote', {
    learn: 'The triangle’s other two angles, ∠A and ∠B, are the *remote interior angles* of ∠2. The Exterior Angle Theorem says ∠2 is larger than each.',
    teach: '∠A, ∠B: remote interior angles.',
    ask: 'What are the remote interior angles of ∠2, and what does the Exterior Angle Theorem say about them?',
    answer: '∠A and ∠B, the triangle’s angles not next to ∠2. The Exterior Angle Theorem: an exterior angle is larger than either remote interior angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([S.xArc.A.flash(), S.xArc.B.flash()], { lagRatio: 0.5 }));
    await ctx.play(S.xArc[2].flash());
  });

  // ================================================================== two-sums
  const SUMS = () => [
    `${col(K.peri, M(1))} + ${col(K.lav, M(2))} = 180^{\\circ}\\ \\ ${col(K.muted, '\\text{(a linear pair)}')}`,
    `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M(1))} = 180^{\\circ}\\ \\ ${col(K.muted, '\\text{(angle sum)}')}`,
  ];
  beat('two-sums', {
    learn: `Two facts: ∠1 and ∠2 form a linear pair, so ${nb('∡1 + ∡2 = 180°')}. And by the Triangle Angle Sum Theorem, ${nb('∡A + ∡B + ∡1 = 180°')}.`,
    teach: 'Two sums, each 180°.',
    ask: 'What two sums of 180° do you know in this figure?',
    answer: '∡1 + ∡2 = 180° (a linear pair) and ∡A + ∡B + ∡1 = 180° (the Triangle Angle Sum Theorem).',
  }, async (ctx) => {
    ctx.say();
    S.sums = SUMS().map((s, i) => topWords(ctx, s, { row: i, size: ctx.narrow ? 15 : 19 }));
    await ctx.play(AnimGroup([Write(S.sums[0], { runTime: 0.8 }), S.xArc[1].flash(), S.xArc[2].flash()]));
    await ctx.play(AnimGroup([Write(S.sums[1], { runTime: 0.8 }), S.xArc.A.flash(), S.xArc.B.flash(), S.xArc[1].flash()]));
  });

  // ================================================================== exterior-guess
  const EXG_SAY = {
    sum: 'Both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1. Take ∡1 away from both sides: ∡2 = ∡A + ∡B.',
    one: '180° − ∡A − ∡B is ∡1, the triangle’s own angle at C. Take ∡1 from both equal sums: ∡2 = ∡A + ∡B.',
    a: '∡2 is larger than ∡A alone. Both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1, and ∡2 = ∡A + ∡B.',
  };
  beat('exterior-guess', {
    learn: `So how big is the exterior angle ∠2, exactly? Tap ${nb('∡A + ∡B')}, ${nb('180° − ∡A − ∡B')} or ∡A below.`,
    teach: 'Tap the box that equals ∡2.',
    ask: 'Given ∡1 + ∡2 = 180° and ∡A + ∡B + ∡1 = 180°, what does ∡2 equal?',
    answer: '∡2 = ∡A + ∡B: both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1; take ∡1 from both sides.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sum', text: `${M('A')} + ${M('B')}`, tex: true }, { id: 'one', text: `180^{\\circ} - ${M('A')} - ${M('B')}`, tex: true }, { id: 'a', text: M('A'), tex: true }]));
    await ctx.play(frame(ctx, FIG.extBox, merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sum' });
    ctx.say(EXG_SAY[g] || EXG_SAY.sum, '∡2 = ∡A + ∡B.');
    await ctx.play(w.reveal('sum'));
    // ∠A slides along AC to C; ∠B turns half a turn about the middle of BC; together they fill ∠2
    const rp = ctx.narrow ? 26 : 32;
    const fa = mover(ctx, EX.A, EX.C, EX.B, K.gold, rp, { by: [EX.C[0] - EX.A[0], EX.C[1] - EX.A[1]] });
    const fb = mover(ctx, EX.B, EX.A, EX.C, K.pink, rp, { about: FIG.mid(EX.B, EX.C) });
    await ctx.play(fa.run(1.3));
    await ctx.play(fb.run(1.5));
    await ctx.play(S.xArc[2].flash());
  });

  // ================================================================== exterior-theorem
  const EXT_THM = { name: 'Exterior Angle Sum Theorem', text: 'An exterior angle of a triangle is equal in measure to the sum of the measures of the remote interior angles.' };
  beat('exterior-theorem', {
    learn: 'So an exterior angle isn’t just larger than each remote interior angle: it equals their sum. This is the Exterior Angle Sum Theorem.',
    teach: 'The Exterior Angle Sum Theorem.',
    ask: 'State the Exterior Angle Sum Theorem.',
    answer: 'An exterior angle of a triangle is equal in measure to the sum of the measures of the remote interior angles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll(S.sums, 0.4)]));
    S.opts = null; S.sums = null;
    const card = (S.card = CH6.card(ctx, EXT_THM));
    await ctx.play(AnimGroup([frame(ctx, FIG.extBox, { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([card.flash(), S.xArc[2].flash()]));
  });

  // ================================================================== your-turn
  const YT_SAY = {
    e30: '30°: the sum of the remote interior angles, 5 + 25. It also forms a linear pair with the 150° angle: 180 − 150 = 30.',
    e150: '150° is the triangle’s own angle at R. The exterior angle is its linear-pair partner: 180 − 150 = 30°, which is also 5 + 25.',
    e180: '180° is the whole straight line at R. The exterior angle is only the part outside the triangle: 180 − 150 = 30°.',
  };
  beat('your-turn', {
    learn: 'Your turn. Back in △OAR, side AR is extended past R. How big is the lavender exterior angle at R? Tap 30°, 150° or 180° below.',
    teach: 'Your turn: tap 30°, 150° or 180° below.',
    ask: 'In triangle OAR, ∡O = 5°, ∡A = 25° and ∡R = 150°. How big is the exterior angle at R?',
    answer: '30°: by the Exterior Angle Sum Theorem it is 5 + 25 = 30°; it also forms a linear pair with the 150° angle, 180 − 150 = 30°. The tempting 150° is the triangle’s own angle at R.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'e30', text: '30°' }, { id: 'e150', text: '150°' }, { id: 'e180', text: '180°' }], { markWrong: true }));
    frameNow(ctx, oarBox(ctx), { bottom: w.inset().bottom });
    oar(ctx);
    S.oTxt.R = tex(`${M('R')} = 150^{\\circ}`, OR.R, { dx: 16 * ctx.uiScale, dy: -44 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.peri });
    await showOar(ctx);
    S.oExt = seg(OR.R, OR.X);
    await ctx.play(Create(S.oExt, { runTime: 0.7 }));
    S.oArcX = arc(ctx, OR.R, OR.X, OR.O, K.lav, { rpx: ctx.narrow ? 34 : 44, label: '?', size: ctx.narrow ? 15 : 17, labelGap: 8, fill: 0.2 });
    await ctx.play(S.oArcX.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'e30' });
    ctx.say(YT_SAY[g] || YT_SAY.e30, 'The exterior angle at R: 30°.');
    await ctx.play(w.reveal('e30'));
    S.oArcX.set({ label: '30^{\\circ}', labelColor: K.truth });
    await ctx.play(AnimGroup([S.oArcX.flash(), S.oArc.O.flash(), S.oArc.A.flash()]));
  });

  // ================================================================== resolve: back to Kansas
  const resolveTo = (ctx) => (ctx.narrow
    ? { a: liftTo(FIG.LIFT, [0, 2.2], 1.45), b: liftTo(FIG.LIFT2, [0, -2.6], 1.45) }
    : { a: liftTo(FIG.LIFT, [-3.4, 0.2], 1.5), b: liftTo(FIG.LIFT2, [3.4, 0.2], 1.6) });
  const resolveBox = (ctx) => { const t = resolveTo(ctx); return FIG.box([...Object.values(t.a), ...Object.values(t.b)], ctx.narrow ? 1.2 : 1.4); };
  beat('resolve', {
    learn: 'Back to Kansas. Every triangle’s angles add to exactly 180°, so if a triangle’s measured angles don’t, a measurement is off.',
    teach: 'Exactly 180°: the surveyors’ check.',
    ask: 'How does the Triangle Angle Sum Theorem help the surveyors?',
    answer: 'Every triangle’s angles add to exactly 180°, so a measured triangle whose angles don’t add to 180° shows that a measurement is off and must be redone.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    frameNow(ctx, FIG.kansasBox);
    const k = (S.ks = kansas(ctx));
    await ctx.play(AnimGroup([Create(k.outline, { runTime: 1 }), FadeIn([...k.tris, k.dot, ...k.arrow, k.arrowLab, k.state], { runTime: 0.8 })]));
    const t = resolveTo(ctx);
    const a = (S.liftA = liftTri(ctx, FIG.LIFT)), b = (S.liftB = liftTri(ctx, FIG.LIFT2));
    ctx.scene.add(...a.mobs, ...b.mobs);
    // on a phone the camera then moves in past the map's edges, so its two labels go entirely
    const gone = ctx.narrow ? [k.arrowLab, k.state] : [];
    await ctx.play(AnimGroup(flat(k.all).map((m) => E.Transform(m, { opacity: gone.includes(m) ? 0 : 0.18 }, { runTime: 0.8 }))));
    await ctx.play(AnimGroup([a.morphTo(t.a, { runTime: 1.2 }), b.morphTo(t.b, { runTime: 1.2 }), frame(ctx, resolveBox(ctx), {}, 1.2)]));
    const qa = qmarks(ctx, a, ''), qb = qmarks(ctx, b, '');
    await ctx.play(LaggedStart(qa.map((m) => m.show()), { lagRatio: 0.3 }));
    const cen = (P) => { const v = Object.values(P); return [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3]; };
    S.ok = tex('180^{\\circ}', cen(t.a), { size: ctx.narrow ? 17 : 20 });
    await ctx.play(Write(S.ok, { runTime: 0.6 }));
    await ctx.play(LaggedStart(qb.map((m) => m.show()), { lagRatio: 0.3 }));
    S.bad = tex(col(K.muted, '\\neq 180^{\\circ}'), cen(t.b), { size: ctx.narrow ? 17 : 20 });
    S.redo = gray(ctx, 'measure again', cen(t.b), { dy: (ctx.narrow ? 62 : 72) * ctx.uiScale });
    await ctx.play(Write(S.bad, { runTime: 0.6 }));
    await ctx.play(AnimGroup([LaggedStart(qb.map((m) => m.flash()), { lagRatio: 0.2 }), Write(S.redo, { runTime: 0.6 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Triangle Angle Sum Theorem: the sum of the measures of the angles of a triangle is 180°. Its proof rests on the Parallel Postulate.',
    'Third Angles Corollary: if two angles of one triangle are equal to two angles of another triangle, the third pair are equal.',
    'Right Triangle Corollary: the acute angles of a right triangle are complementary.',
    'Equilateral Triangle Corollary: each angle of an equilateral triangle has a measure of 60°.',
    'Exterior Angle Sum Theorem: an exterior angle of a triangle is equal in measure to the sum of the measures of the remote interior angles.',
  ];
  beat('takeaway', {
    learn: 'What to keep: a triangle’s three angles always add to exactly 180°. The corollaries and the exterior angle rule all follow from that.',
    teach: '180°, and what follows from it.',
    ask: 'What do the angles of a triangle add to, and what follows from it?',
    answer: 'Exactly 180° (proved with the Parallel Postulate). From it: the Third Angles, Right Triangle and Equilateral Triangle Corollaries, and the Exterior Angle Sum Theorem.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.ks = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: a hang glider whose sail is two matching triangles. Which parts must match to prove two triangles are exact copies?',
    teach: 'Next: proving triangles congruent.',
    ask: 'Which parts of two triangles must match to prove they are congruent?',
    answer: 'SAS, ASA and SSS are known; the next lesson adds two more ways, AAS and HL.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    frameNow(ctx, ctx.narrow ? [-3.2, -2.6, 3.2, 2.4] : [-5.5, -2.6, 5.5, 2.4]);
    const gl = FIG.glider([0, 0], ctx.narrow ? 1 : 1.1);
    const dx = ctx.narrow ? 2.2 : 3.6;
    for (const m of gl) m.pts = m.pts.map((p) => [p[0] - dx, p[1] - 0.5]);
    await ctx.play(LaggedStart(gl.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(E.Shift(gl, [dx, 0.5], { runTime: 2 }));
    await ctx.play(flashSeg(gl[1].pts[0], gl[1].pts[1]));
  });

  root.LESSON = { title: 'The Angles of a Triangle', beats };
})(window);
