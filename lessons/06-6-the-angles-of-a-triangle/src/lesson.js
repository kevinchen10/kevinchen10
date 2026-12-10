// "The Angles of a Triangle": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every point, line and angle is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (meades) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors: in each triangle the angles in the order named are gold, pink, periwinkle (∡A, ∡B, ∡C in △ABC, and their
// copies); exterior angles lavender; triangles, lines, right-angle squares and equal-side ticks white; idle marks and notes
// gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Colors in the words (ctx.tint): an angle named in a caption takes its arc's color, set where the arc gets it, and changed
// or dropped where a new figure reuses the letter (∠A is gold in △ABC, pink in △TAC). Gray "?" marks and white arcs stay
// untinted, and no caption names more than three tinted angles.
(function (root) {
  const { Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, TransformMatchingTex } = E;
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
  // rows of math over the figure (hud), left-aligned so that a row rewritten in place (TransformMatchingTex) keeps its
  // left edge and the symbols that stay do not slide; top0 starts the rows under a card
  const ROW = 34;
  const rowSize = (ctx) => (ctx.narrow ? 17 : 20);
  const texW = (ctx, s, size) => W.measure(s, { tex: true, size: size * ctx.uiScale }).w;
  function row(ctx, s, r = 0, o = {}) {
    const ui = ctx.uiScale, size = o.size || rowSize(ctx), top0 = o.top0 || 0;
    const left = o.left != null ? o.left : midX(ctx) - texW(ctx, s, size) / 2;
    const m = new Label(s, { space: 'hud', at: [left, ctx.insets.top + top0 + r * ROW * ui + 20 * ui], align: 'left', size, color: K.white, z: 30 });
    Object.assign(m, { left, r, top0, sz: size });
    return m;
  }
  const rowsIns = (ctx, rows, top0 = 0) => ({ top: Math.ceil(top0 + rows * ROW * ctx.uiScale + 12 * ctx.uiScale) });
  // rewrite a row in place: the symbols that stay keep their places, the rest fade out or fly in from the `extra` rows
  async function rewrite(ctx, from, s, o = {}) {
    const to = row(ctx, s, from.r, { left: from.left, top0: from.top0, size: from.sz });
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }
  // an angle's color in the words: ∠X and ∡X as plain text and in TeX; null drops it
  const tintAngles = (ctx, map) => ctx.tint(Object.entries(map).flatMap(([n, c]) => [
    [`∠${n}`, c, 'text'], [`∡${n}`, c, 'text'], [`\\angle ${n}`, c, 'tex'], [`\\measuredangle ${n}`, c, 'tex']]));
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
    learn: 'To check their work, surveyors add up each triangle’s three angles and see whether the sum comes out right.',
    teach: 'They check each triangle’s angle sum.',
    ask: 'How can surveyors check a triangle they have measured?',
    answer: 'Add up its three angles and see whether the sum comes out right. What that sum should be is the next question.',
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
    learn: 'What should the three angles of every triangle add up to? Tap 90°, 180°, 360° or “It depends on the triangle”.',
    teach: 'Tap 90°, 180°, 360° or “It depends”.',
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
    await ctx.play(LaggedStart(S.q.map((a) => a.flash()), { lagRatio: 0.25 }));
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
    tintAngles(ctx, { A: K.gold, B: K.pink, C: K.peri }); // the angles of △ABC: gold, pink, periwinkle, in the words too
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
  const confessBox = (ctx) => (ctx.narrow ? [-3.9, -0.8, 3.9, 4.1] : [-4.2, -0.8, 4.2, 4.1]); // on a phone, A and B stay clear of the side zones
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
  const PA = FIG.ABC;
  beat('need-proof', {
    learn: 'What measuring can’t show, a proof can: that the sum is exactly 180° for every triangle, all at once. How could we prove it?',
    teach: 'A proof, for every triangle.',
    ask: 'What can a proof show that measuring cannot?',
    answer: 'That the sum is exactly 180°, and for every triangle at once, not just for the ones measured.',
  }, async (ctx) => {
    ctx.say();
    S.showDeg = false;
    // two rows of math will sit over the proof figure
    await ctx.play(AnimGroup([fadeAll(S.row, 0.5), S.tri.morphTo(FIG.ABC, { runTime: 1.2 }), frame(ctx, proofBox(ctx), wordsIns(ctx, 2), 1.2)]));
    S.row = null; S.digits = 0;
  });

  // ================================================================== gather: what the proof needs
  beat('gather', {
    learn: 'The three angles sit at three different corners, so we can’t see their sum. Copies of ∠A and ∠B placed at C, beside ∠C, would help.',
    teach: 'Wanted: copies of ∠A and ∠B at C.',
    ask: 'Why would copies of ∠A and ∠B at corner C help?',
    answer: 'Side by side with ∠C at one point, the three angles could be compared with a straight angle, which measures 180°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([S.arcs.A.flash(), S.arcs.B.flash()], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([S.arcs.C.flash(), Indicate(S.names.C, { scale: 1.6, runTime: 0.8 })]));
  });

  // ================================================================== which-tool: what makes an equal angle somewhere else?
  const TOOL_SAY = {
    par: 'Yes. When a transversal cuts two parallel lines, the alternate interior angles are equal, and they sit at two different points.',
    vert: 'Vertical angles are equal, but they share one corner, so they can’t carry ∠A from A to C. A transversal of two parallel lines can.',
    pair: 'A linear pair shares one corner, and its angles add to 180° instead of matching. A transversal of two parallel lines makes equal angles apart.',
  };
  beat('which-tool', {
    learn: 'What do you already know that makes two equal angles at two different points? Tap vertical angles, a linear pair, or parallel lines.',
    teach: 'Tap one of the three facts below.',
    ask: 'Which known fact makes two equal angles at two different points: vertical angles, a linear pair, or parallel lines cut by a transversal?',
    answer: 'Parallel lines and a transversal: a transversal of two parallel lines makes equal alternate interior angles (Alternate Interior Angles Property), one at each line. Vertical angles and a linear pair share one corner.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'vert', text: 'Vertical angles' }, { id: 'pair', text: 'A linear pair' }, { id: 'par', text: 'Parallel lines and a transversal' }]));
    await ctx.play(frame(ctx, proofBox(ctx), merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par' });
    ctx.say(TOOL_SAY[g] || TOOL_SAY.par, 'Parallel lines and a transversal.');
    await ctx.play(w.reveal('par'));
    // side AB is already one line; side AC already runs from it up to C
    await ctx.play(flashSeg(PA.A, PA.B));
    await ctx.play(flashSeg(PA.A, PA.C));
  });

  // ================================================================== draw-de: the parallel through C
  beat('draw-de', {
    learn: 'AC runs from line AB up to C. Through C, draw the one line parallel to AB that the Parallel Postulate allows: line DE.',
    teach: 'Through C: the one line DE ∥ AB.',
    ask: 'Why draw a line through C parallel to AB, and why is there exactly one?',
    answer: 'With it, sides AC and BC become transversals of two parallel lines, which copy angles from A and B to C. The Parallel Postulate: through a point not on a line, there is exactly one line parallel to the line.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, proofBox(ctx), wordsIns(ctx, 2), 0.6)]));
    S.opts = null;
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
  beat('three-at-c', {
    learn: 'Line DE makes three angles at C: ∠1, then ∠2, the triangle’s own angle at C, then ∠3. Together they fill the straight angle along line DE.',
    teach: 'Three angles at C: ∠1, ∠2, ∠3.',
    ask: 'Which three angles does line DE make at C?',
    answer: '∠1 between CD and CA, ∠2 = ∠ACB (the triangle’s angle at C), and ∠3 between CB and CE. Side by side, they fill the straight angle along line DE.',
  }, async (ctx) => {
    tintAngles(ctx, { 2: K.peri }); // ∠2 is the triangle's periwinkle ∠C; ∠1 and ∠3 stay gray until they are matched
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
    1: '∠1. AC cuts across DE ∥ AB, so ∠1 and ∠A are alternate interior angles: equal, by the Alternate Interior Angles Property.',
    3: '∠3 sits by side CB, not AC. Along AC, ∠1 and ∠A are alternate interior angles: equal (Alternate Interior Angles Property).',
    2: '∠2 is the triangle’s own angle at C. Along AC, ∠1 and ∠A are alternate interior angles: equal (Alternate Interior Angles Property).',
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
  // the two equalities of the proof, side by side in the top row, centered together
  const EQ = [`${col(K.gold, M(1))} = ${col(K.gold, M('A'))},`, `${col(K.pink, M(3))} = ${col(K.pink, M('B'))}`];
  const eqLefts = (ctx) => {
    const sz = rowSize(ctx), gap = 18 * ctx.uiScale, w0 = texW(ctx, EQ[0], sz), w1 = texW(ctx, EQ[1], sz);
    const x0 = midX(ctx) - (w0 + gap + w1) / 2;
    return [x0, x0 + w0 + gap];
  };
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
    tintAngles(ctx, { 1: K.gold }); // ∠1 is about to take ∠A's gold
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
    S.eqA = row(ctx, EQ[0], 0, { left: eqLefts(ctx)[0] });
    await ctx.play(AnimGroup([Write(S.eqA, { runTime: 0.6 }), S.a1.flash()]));
  });

  // ================================================================== match-b
  beat('match-b', {
    learn: 'In the same way, side BC is a transversal of DE ∥ AB, and ∠3 and ∠B are alternate interior angles, so they are equal.',
    teach: '∡3 = ∡B: alternate interior angles.',
    ask: 'Which angle at C is equal to ∠B, and why?',
    answer: '∠3: BC is a transversal of DE ∥ AB, and ∠3 and ∠B are alternate interior angles, so ∡3 = ∡B.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.pink }); // ∠3 takes ∠B's pink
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
    S.eqB = row(ctx, EQ[1], 0, { left: eqLefts(ctx)[1] });
    await ctx.play(AnimGroup([Write(S.eqB, { runTime: 0.6 }), S.a3.flash()]));
  });

  // ================================================================== straight
  const STRAIGHT = `${col(K.gold, M(1))} + ${col(K.peri, M(2))} + ${col(K.pink, M(3))} = 180^{\\circ}`;
  beat('straight', {
    learn: 'Side by side, the three angles at C fill the straight angle along line DE, so together they make 180°, as the second row says.',
    teach: '∡1 + ∡2 + ∡3 = 180°.',
    ask: 'Why is ∡1 + ∡2 + ∡3 = 180°?',
    answer: 'The three angles sit side by side at C and fill the straight angle along line DE, which measures 180°.',
  }, async (ctx) => {
    ctx.say();
    const three = [S.a1, S.arcs.C, S.a3];
    for (const a of three) a.set({ fill: 0.35 });
    await ctx.play(AnimGroup([flashSeg(...FIG.DE(ctx.narrow)), LaggedStart(three.map((a) => a.flash()), { lagRatio: 0.3 })]));
    S.eq = row(ctx, STRAIGHT, 1);
    await ctx.play(Write(S.eq, { runTime: 0.8 }));
  });

  // ================================================================== substitute: the copies fly down into the sum
  beat('substitute', {
    learn: 'Swap each copy for the angle it copies, from the top row. And ∠2 is just the triangle’s own ∠C. So the three angles of △ABC add to 180°.',
    teach: 'Substitute: △ABC’s angles add to 180°.',
    ask: 'How does ∡1 + ∡2 + ∡3 = 180° become a fact about the triangle?',
    answer: 'Substitute ∡A for ∡1 and ∡B for ∡3 (alternate interior angles), and ∠2 is ∠C: so ∡A + ∡C + ∡B = 180°, that is, ∡A + ∡B + ∡C = 180°.',
  }, async (ctx) => {
    ctx.say();
    for (const a of [S.a1, S.arcs.C, S.a3]) a.set({ fill: 0.15 });
    await ctx.play(AnimGroup([S.arcs.A.flash(), S.a1.flash(), S.arcs.B.flash(), S.a3.flash()]));
    // ∡1 and ∡3 give way to ∡A and ∡B, which fly down from the top row; ∡2 becomes ∡C in place
    S.eq = await rewrite(ctx, S.eq, `${col(K.gold, M('A'))} + ${col(K.peri, M('C'))} + ${col(K.pink, M('B'))} = 180^{\\circ}`,
      { extra: [S.eqA, S.eqB], key: [['\\measuredangle 2', '\\measuredangle C']] });
    await ctx.play(Indicate(S.eq, { scale: 1.15, runTime: 0.6 }));
  });

  // ================================================================== proof-table
  const PROOF = [
    { id: 'p', s: '\\text{line } DE \\parallel AB', r: 'The Parallel Postulate' },
    { id: 'a', s: `${col(K.gold, M(1) + ' = ' + M('A'))},\\ ${col(K.pink, M(3) + ' = ' + M('B'))}`, r: 'Alternate Interior Angles Property' },
    { id: 's', s: `${col(K.gold, M(1))} + ${col(K.peri, M(2))} + ${col(K.pink, M(3))} = 180^{\\circ}`, r: 'Betweenness of Rays; a straight angle is 180°' },
    { id: 'c', s: `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M('C'))} = 180^{\\circ}`, r: 'Substitution (∠2 is ∠C)' },
  ];
  beat('proof-table', {
    learn: 'Here is the same argument as a two-column proof: each statement, with the reason it’s true.',
    teach: 'The proof in two columns.',
    ask: 'What are the steps of the proof that ∡A + ∡B + ∡C = 180°, and the reason for each?',
    answer: 'Line DE ∥ AB (the Parallel Postulate); ∡1 = ∡A and ∡3 = ∡B (Alternate Interior Angles Property); ∡1 + ∡2 + ∡3 = 180° (Betweenness of Rays: together they make the straight angle DCE, and a straight angle is 180°); ∡A + ∡B + ∡C = 180° (substitution, since ∠2 is ∠C).',
  }, async (ctx) => {
    ctx.say();
    const p = (S.proof = W.proof(ctx.scene, PROOF, ctx.narrow ? { place: 'top', size: 14 } : { place: 'left', size: 16 }));
    await ctx.play(AnimGroup([fadeAll([S.eq, S.eqA, S.eqB], 0.4), frame(ctx, proofBox(ctx), p.inset(), 0.9)]));
    S.eq = null; S.eqA = null; S.eqB = null;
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

  // ================================================================== corollary-word
  beat('corollary-word', {
    learn: 'Three quick results follow from this theorem. As before, each is a *corollary*: a theorem that follows easily from another.',
    teach: 'Three corollaries of the theorem.',
    ask: 'What is a corollary?',
    answer: 'A theorem that follows easily from another theorem; here, three follow from the Triangle Angle Sum Theorem.',
  }, async (ctx) => {
    ctx.say();
    // the proof figure goes; the theorem's card stays
    const keep = new Set(S.card.mobs);
    const gone = ctx.scene.mobs.filter((m) => !keep.has(m));
    if (gone.length) await ctx.play(FadeOut(gone, { runTime: 0.6 }));
    ctx.scene.remove(...gone.filter(live));
    await ctx.play(S.card.flash());
  });

  // ================================================================== two-triangles: TAC and KLE
  const takl = (ctx) => FIG.TAKL(ctx.narrow);
  const taklBox = (ctx) => { const T = takl(ctx); return FIG.box(Object.values(T), ctx.narrow ? 0.7 : 0.8); };
  beat('two-triangles', {
    learn: 'Here are △TAC and △KLE. Matching colors mark two pairs of equal angles. What about the third angles, ∠C and ∠E?',
    teach: 'Two pairs of equal angles match.',
    ask: 'In triangles TAC and KLE, ∡T = ∡K and ∡A = ∡L. What can you say about ∠C and ∠E?',
    answer: 'They are equal too, as the next steps explain.',
  }, async (ctx) => {
    // new triangles: ∠T and ∠K gold, ∠A and ∠L pink; ∠C and ∠E are gray "?" marks for now
    tintAngles(ctx, { T: K.gold, K: K.gold, A: K.pink, L: K.pink, C: null, E: null });
    ctx.say();
    const T = takl(ctx), card = S.card;
    await ctx.play(frame(ctx, taklBox(ctx), rowsIns(ctx, 2, card.inset().top), 0.6));
    const P1 = { T: T.T, A: T.A, C: T.C }, P2 = { K: T.K, L: T.L, E: T.E };
    S.tSides = [...sides3(P1), ...sides3(P2)];
    S.tNames = [...Object.values(names3(ctx, P1)), ...Object.values(names3(ctx, P2))];
    const o = { rpx: ctx.narrow ? 22 : 28, size: ctx.narrow ? 15 : 17, labelGap: ctx.narrow ? 6 : 8 };
    S.tArc = {
      T: arc(ctx, T.T, T.A, T.C, K.gold, o), A: arc(ctx, T.A, T.C, T.T, K.pink, o), C: arc(ctx, T.C, T.T, T.A, K.muted, merge(o, { label: '?' })),
      K: arc(ctx, T.K, T.L, T.E, K.gold, o), L: arc(ctx, T.L, T.E, T.K, K.pink, o), E: arc(ctx, T.E, T.K, T.L, K.muted, merge(o, { label: '?' })),
    };
    await ctx.play(drawSides(S.tSides));
    await ctx.play(writeAll(S.tNames));
    await ctx.play(AnimGroup([S.tArc.T.show(), S.tArc.K.show()]));
    await ctx.play(AnimGroup([S.tArc.A.show(), S.tArc.L.show()]));
    await ctx.play(AnimGroup([S.tArc.C.show(), S.tArc.E.show()]));
  });

  // ================================================================== third-sums: each third angle is 180° minus the other two
  const thirdRow = (third, a, b) => `${col(K.muted, M(third))} = 180^{\\circ} - (${col(K.gold, M(a))} + ${col(K.pink, M(b))})`;
  beat('third-sums', {
    learn: 'A triangle’s angles add to 180°, so each third angle is 180° minus the other two. The two rows at the top say this for each triangle.',
    teach: 'Third angle: 180° minus the other two.',
    ask: 'How can you write ∡C and ∡E using the other angles of their triangles?',
    answer: '∡C = 180° − (∡T + ∡A) and ∡E = 180° − (∡K + ∡L), by the Triangle Angle Sum Theorem.',
  }, async (ctx) => {
    ctx.say();
    const top0 = S.card.inset().top;
    S.th = [row(ctx, thirdRow('C', 'T', 'A'), 0, { top0 }), row(ctx, thirdRow('E', 'K', 'L'), 1, { top0 })];
    await ctx.play(AnimGroup([Write(S.th[0], { runTime: 0.8 }), S.tArc.C.flash(), S.tArc.T.flash(), S.tArc.A.flash()]));
    await ctx.play(AnimGroup([Write(S.th[1], { runTime: 0.8 }), S.tArc.E.flash(), S.tArc.K.flash(), S.tArc.L.flash()]));
  });

  // ================================================================== third-angles: substitute, and the third angles match
  beat('third-angles', {
    learn: 'But the gold angles are equal, and so are the pink ones. So the second row subtracts the very same sum: the third angles are equal, ∡C = ∡E.',
    teach: '∡C = ∡E.',
    ask: 'Why is ∡C = ∡E?',
    answer: '∡C = 180° − (∡T + ∡A) and ∡E = 180° − (∡K + ∡L); since ∡K = ∡T and ∡L = ∡A, the two sums are equal, so ∡C = ∡E.',
  }, async (ctx) => {
    tintAngles(ctx, { C: K.peri, E: K.peri }); // the third angles, now known to be equal, take one color
    ctx.say();
    await ctx.play(AnimGroup([S.tArc.T.flash(), S.tArc.K.flash(), S.tArc.A.flash(), S.tArc.L.flash()]));
    // ∡K and ∡L give way to their equals ∡T and ∡A, flying down from the first row
    S.th[1] = await rewrite(ctx, S.th[1], `${col(K.muted, M('E'))} = 180^{\\circ} - (${col(K.gold, M('T'))} + ${col(K.pink, M('A'))})`, { extra: [S.th[0]] });
    S.tArc.C.set({ label: '', color: K.peri }); S.tArc.E.set({ label: '', color: K.peri });
    S.th[0].setContent(thirdRow('C', 'T', 'A').replace(K.muted, K.peri));
    S.th[1].setContent(`${col(K.peri, M('E'))} = 180^{\\circ} - (${col(K.gold, M('T'))} + ${col(K.pink, M('A'))})`);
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
    await ctx.play(AnimGroup([S.card.hide(), fadeAll(S.th, 0.4)]));
    S.th = null;
    const card = (S.card = CH6.card(ctx, THIRD));
    await ctx.play(AnimGroup([frame(ctx, taklBox(ctx), { top: card.inset().top }, 0.6), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== right-tri: JIB
  const RIGHT = { name: 'Right Triangle Corollary', text: 'The acute angles of a right triangle are complementary.' };
  const JB = FIG.JIB;
  const jibBox = [-1, -0.8, 5.4, 3.7];
  beat('right-tri', {
    learn: 'In right △JIB, the right angle at J measures 90°, and the three angles add to 180°, as the row at the top says.',
    teach: 'Right △JIB: 90° and two acute angles.',
    ask: 'In right triangle JIB with the right angle at J, what do the three angles add to?',
    answer: '180°, like every triangle: 90° + ∡I + ∡B = 180°.',
  }, async (ctx) => {
    tintAngles(ctx, { I: K.gold, B: K.pink });
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), fadeAll([S.tSides, S.tNames, S.ce], 0.5), ...Object.values(S.tArc).map((a) => a.hide())]));
    S.tSides = null; S.tNames = null; S.ce = null; S.tArc = null;
    // the corollary's card shows in the next beat; the figure leaves room for it and for one row under it
    const card = (S.card = CH6.card(ctx, RIGHT));
    frameNow(ctx, jibBox, rowsIns(ctx, 1, card.inset().top));
    const P = { J: JB.J, I: JB.I, B: JB.B };
    S.jSides = sides3(P);
    S.jNames = Object.values(names3(ctx, P));
    S.jSq = square(ctx, JB.J, 0, 90);
    const o = { rpx: ctx.narrow ? 26 : 32 };
    S.jArc = [arc(ctx, JB.I, JB.J, JB.B, K.gold, o), arc(ctx, JB.B, JB.I, JB.J, K.pink, o)];
    await ctx.play(drawSides(S.jSides));
    await ctx.play(AnimGroup([writeAll(S.jNames), Create(S.jSq, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(S.jArc.map((a) => a.show()), { lagRatio: 0.4 }));
    S.jSum = row(ctx, `90^{\\circ} + ${col(K.gold, M('I'))} + ${col(K.pink, M('B'))} = 180^{\\circ}`, 0, { top0: card.inset().top });
    await ctx.play(AnimGroup([Write(S.jSum, { runTime: 0.8 }), Indicate(S.jSq, { scale: 1.6, runTime: 0.6 })]));
  });

  // ================================================================== right-cor: take 90° from both sides
  beat('right-cor', {
    learn: `Take 90° from both sides: ${nb('∡I + ∡B = 90°')}. The two acute angles are complementary. This is the Right Triangle Corollary.`,
    teach: 'The Right Triangle Corollary.',
    ask: 'Why are the acute angles of a right triangle complementary?',
    answer: 'The three angles add to 180° and the right angle takes 90°, so the other two add to 90°: they are complementary (the Right Triangle Corollary).',
  }, async (ctx) => {
    ctx.say();
    // "90° +" leaves the left side, and 180° on the right drops to 90°
    S.jSum = await rewrite(ctx, S.jSum, `${col(K.gold, M('I'))} + ${col(K.pink, M('B'))} = 90^{\\circ}`, { key: [['90^{\\circ} +', null]] });
    await ctx.play(AnimGroup([S.card.show(), ...S.jArc.map((a) => a.flash())]));
    await ctx.play(S.card.flash());
  });

  // ================================================================== run-guess: RUN
  const RN = FIG.RUN;
  const runBox = (ctx) => (ctx.narrow ? [-4.2, -1.1, 4.2, 3.8] : [-4.6, -1.1, 5.2, 3.8]);
  const RUN_SAY = {
    x13: `x = 13. The acute angles add to 90°: ${nb('(3x + 5) + (4x − 6) = 90')}, so ${nb('7x − 1 = 90')} and x = 13. Then ∡R = 44° and ∡U = 46°.`,
    x11: `That makes ∡R = ∡U, but nothing says they’re equal. They’re complementary: ${nb('(3x + 5) + (4x − 6) = 90')}, so ${nb('7x = 91')}, x = 13.`,
    x26: `That makes them add to 180°, but the right angle already takes 90°: ${nb('(3x + 5) + (4x − 6) = 90')}, so ${nb('7x = 91')}, x = 13.`,
  };
  const RUN_EQ = `(${col(K.gold, '3x + 5')}) + (${col(K.pink, '4x - 6')}) = 90`;
  beat('run-guess', {
    learn: `The right angle of △RUN is at N. ${nb('∡R = (3x + 5)°')}, ${nb('∡U = (4x − 6)°')}. Tap ${nb('x = 13')}, ${nb('x = 11')} or ${nb('x ≈ 25.9')}.`,
    teach: 'Tap x = 13, x = 11 or x ≈ 25.9 below.',
    ask: 'In triangle RUN, UN ⊥ RN, ∡R = (3x + 5)° and ∡U = (4x − 6)°. Find x.',
    answer: 'x = 13: the acute angles are complementary, so (3x + 5) + (4x − 6) = 90, 7x − 1 = 90, x = 13. Then ∡R = 44° and ∡U = 46°, so the triangle is not isosceles.',
  }, async (ctx) => {
    tintAngles(ctx, { I: null, B: null, R: K.gold, U: K.pink });
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.jSides, S.jNames, S.jSq, S.jSum], 0.5), ...S.jArc.map((a) => a.hide())]));
    S.jSides = null; S.jNames = null; S.jSq = null; S.jSum = null; S.jArc = null;
    const w = (S.opts = options(ctx, [{ id: 'x13', text: 'x = 13' }, { id: 'x11', text: 'x = 11' }, { id: 'x26', text: 'x ≈ 25.9' }]));
    const top0 = S.card.inset().top;
    await ctx.play(frame(ctx, runBox(ctx), merge(rowsIns(ctx, 1, top0), { bottom: w.inset().bottom }), 0.6));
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
    // the two acute angles add to 90°; like terms combine: 3x and 4x make 7x, +5 and −6 make −1
    S.rEq = row(ctx, RUN_EQ, 0, { top0, left: midX(ctx) - texW(ctx, RUN_EQ, rowSize(ctx)) / 2 });
    await ctx.play(Write(S.rEq, { runTime: 0.7 }));
    S.rEq = await rewrite(ctx, S.rEq, '7x - 1 = 90', { key: [['3x', '7x'], ['- 6', '- 1']] });
    S.rVal = [tex(col(K.truth, '= 44^{\\circ}'), RN.R, { dx: 14 * ui, dy: 50 * ui, size: sz, align: 'right' }),
      tex(col(K.truth, '= 46^{\\circ}'), RN.U, { dx: -20 * ui, dy: 36 * ui, size: sz, align: 'right' })];
    await ctx.play(LaggedStart(S.rVal.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  // ================================================================== equilateral: BOW
  const EQUI = { name: 'Equilateral Triangle Corollary', text: 'Each angle of an equilateral triangle has a measure of 60°.' };
  const BW = FIG.BOW;
  const bowBox = [-0.9, -1.2, 4.9, 4.1];
  beat('equilateral', {
    learn: 'An *equilateral* triangle, like △BOW, has three equal sides, so it is equiangular too: its three angles are equal.',
    teach: '△BOW: equal sides, so equal angles.',
    ask: 'Why are the three angles of an equilateral triangle equal?',
    answer: 'Equal sides face equal angles (the Isosceles Triangle Theorem), so a triangle with three equal sides is equiangular: its three angles are equal.',
  }, async (ctx) => {
    tintAngles(ctx, { R: null, U: null, B: null }); // △BOW's arcs are white, so ∠B in the words is white too
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.card.hide(), fadeAll([S.rSides, S.rNames, S.rSq, S.rTxt, S.rVal, S.rEq], 0.5), ...S.rArc.map((a) => a.hide())]));
    S.opts = null; S.rSides = null; S.rNames = null; S.rSq = null; S.rTxt = null; S.rVal = null; S.rArc = null; S.rEq = null;
    // the corollary's card and one row under it come in the next beat; the figure leaves room for them
    const card = (S.card = CH6.card(ctx, EQUI));
    frameNow(ctx, bowBox, rowsIns(ctx, 1, card.inset().top));
    const P = { B: BW.B, O: BW.O, W: BW.W };
    S.bSides = sides3(P);
    S.bNames = Object.values(names3(ctx, P));
    S.bTicks = [[BW.B, BW.O], [BW.O, BW.W], [BW.W, BW.B]].map(([p, q]) => CH6.ticks(ctx.scene, p, q, 1));
    const o = { rpx: ctx.narrow ? 24 : 30, fill: 0.1 };
    S.bArc = [arc(ctx, BW.B, BW.W, BW.O, K.white, o), arc(ctx, BW.O, BW.B, BW.W, K.white, o), arc(ctx, BW.W, BW.O, BW.B, K.white, o)];
    await ctx.play(drawSides(S.bSides));
    await ctx.play(AnimGroup([writeAll(S.bNames), ...S.bTicks.map((t) => t.show())]));
    await ctx.play(LaggedStart(S.bArc.map((a) => a.show()), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.bArc.map((a) => a.flash()), { lagRatio: 0.2 }));
  });

  // ================================================================== sixty: three equal angles share 180°
  beat('sixty', {
    learn: 'Each angle has the size of ∠B, so the sum is three equal parts of 180°: 60° each. This is the Equilateral Triangle Corollary.',
    teach: 'Equilateral: 60° each.',
    ask: 'Why does each angle of an equilateral triangle measure 60°?',
    answer: 'Its three angles are equal and add to 180°, so ∡B + ∡B + ∡B = 180° and ∡B = 180° ÷ 3 = 60° (the Equilateral Triangle Corollary).',
  }, async (ctx) => {
    ctx.say();
    const top0 = S.card.inset().top, b = M('B');
    S.bTxt = row(ctx, `${b} + ${b} + ${b} = 180^{\\circ}`, 0, { top0 });
    await ctx.play(AnimGroup([Write(S.bTxt, { runTime: 0.8 }), LaggedStart(S.bArc.map((a) => a.flash()), { lagRatio: 0.2 })]));
    // the three equal terms become one, and 180° is shared three ways
    S.bTxt = await rewrite(ctx, S.bTxt, `${b} = 180^{\\circ} \\div 3 = 60^{\\circ}`);
    await ctx.play(S.card.show());
    await ctx.play(S.card.flash());
  });

  // ================================================================== exterior-recall
  const EX = FIG.EXT;
  // corner B of the exterior-angle figure can move (exterior-any); everything drawn from it follows
  const xB = () => S.xB || EX.B;
  beat('exterior-recall', {
    learn: 'Here is a new △ABC. Extend side AC past C, to D. The new angle, ∠2, is an *exterior angle*: it forms a linear pair with the triangle’s ∠1.',
    teach: 'Exterior angle ∠2 at C.',
    ask: 'What is an exterior angle of a triangle?',
    answer: 'An angle that forms a linear pair with an angle of the triangle, made by extending one side: here ∠2 = ∠BCD, beside the triangle’s ∠1 = ∠ACB.',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null; S.card = null; S.bTxt = null;
    // a new figure: ∠A gold, ∠B pink, the triangle's ∠1 periwinkle, the exterior ∠2 lavender
    tintAngles(ctx, { A: K.gold, B: K.pink, 1: K.peri, 2: K.lav, 3: null, C: null, E: null, T: null, K: null, L: null });
    ctx.say();
    frameNow(ctx, FIG.extBox, wordsIns(ctx, 2));
    S.xB = EX.B.slice();
    const P = { A: EX.A, B: xB, C: EX.C };
    S.xSides = sides3(P);
    S.xNames = names3(ctx, P);
    S.xNames.C.addUpdater((m) => { m.dx = 0; m.dy = 20 * ctx.uiScale; });
    const o = { rpx: ctx.narrow ? 26 : 32, size: ctx.narrow ? 15 : 17, labelGap: ctx.narrow ? 7 : 9 };
    S.xArc = { A: arc(ctx, EX.A, EX.C, xB, K.gold, o), B: arc(ctx, xB, EX.A, EX.C, K.pink, o), 1: arc(ctx, EX.C, xB, EX.A, K.peri, merge(o, { label: '1' })) };
    await ctx.play(drawSides(S.xSides));
    await ctx.play(writeAll(Object.values(S.xNames)));
    await ctx.play(LaggedStart([S.xArc.A.show(), S.xArc.B.show(), S.xArc[1].show()], { lagRatio: 0.4 }));
    S.xExt = seg(EX.C, EX.D);
    S.xD = tex('D', EX.D, { dy: 20 * ctx.uiScale, size: ctx.narrow ? 17 : 18 });
    S.xDot = new E.Dot(EX.D, { r: 4, z: 13 });
    await ctx.play(Create(S.xExt, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.xDot, { runTime: 0.3 }), Write(S.xD, { runTime: 0.4 })]));
    S.xArc[2] = arc(ctx, EX.C, EX.D, xB, K.lav, merge(o, { label: '2' }));
    await ctx.play(S.xArc[2].show());
    await ctx.play(AnimGroup([S.xArc[1].flash(), S.xArc[2].flash(), flashSeg(EX.A, EX.D)]));
  });

  // ================================================================== remote
  beat('remote', {
    learn: '∠A and ∠B are the *remote interior angles* of ∠2. The Exterior Angle Theorem says the exterior angle is larger than each.',
    teach: '∠A, ∠B: remote interior angles.',
    ask: 'What are the remote interior angles of ∠2, and what does the Exterior Angle Theorem say about them?',
    answer: '∠A and ∠B, the triangle’s angles not next to ∠2. The Exterior Angle Theorem: an exterior angle is larger than either remote interior angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([S.xArc.A.flash(), S.xArc.B.flash()], { lagRatio: 0.5 }));
    await ctx.play(S.xArc[2].flash());
  });

  // ================================================================== two-sums
  const sumSize = (ctx) => (ctx.narrow ? 15 : 19);
  const SUMS = [
    `${col(K.peri, M(1))} + ${col(K.lav, M(2))} = 180^{\\circ}\\ \\ ${col(K.muted, '\\text{(a linear pair)}')}`,
    `${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M(1))} = 180^{\\circ}\\ \\ ${col(K.muted, '\\text{(angle sum)}')}`,
  ];
  beat('two-sums', {
    learn: 'Two facts, written at the top: ∠1 and ∠2 form a linear pair, so they add to 180°. And the triangle’s three angles add to 180° too.',
    teach: 'Two sums, each 180°.',
    ask: 'What two sums of 180° do you know in this figure?',
    answer: '∡1 + ∡2 = 180° (a linear pair) and ∡A + ∡B + ∡1 = 180° (the Triangle Angle Sum Theorem).',
  }, async (ctx) => {
    ctx.say();
    S.sums = SUMS.map((s, i) => row(ctx, s, i, { size: sumSize(ctx) }));
    await ctx.play(AnimGroup([Write(S.sums[0], { runTime: 0.8 }), S.xArc[1].flash(), S.xArc[2].flash()]));
    await ctx.play(AnimGroup([Write(S.sums[1], { runTime: 0.8 }), S.xArc.A.flash(), S.xArc.B.flash(), S.xArc[1].flash()]));
  });

  // ================================================================== exterior-guess
  const EXG_SAY = {
    sum: 'Yes. Both sums are 180°, so they equal each other, as the top row now shows. Then take ∡1 away from both sides.',
    one: `${nb('180° − ∡A − ∡B')} is ∡1, the angle inside at C. Both sums are 180°, so they equal each other, as the top row now shows.`,
    a: '∡2 is larger than ∡A alone. Both sums are 180°, so they equal each other, as the top row now shows.',
  };
  const CHAIN = `${col(K.peri, M(1))} + ${col(K.lav, M(2))} = ${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} + ${col(K.peri, M(1))}`;
  beat('exterior-guess', {
    learn: 'So how big is the exterior angle ∠2, exactly? Tap the box below that equals ∡2.',
    teach: 'Tap the box that equals ∡2.',
    ask: 'Given ∡1 + ∡2 = 180° and ∡A + ∡B + ∡1 = 180°, what does ∡2 equal?',
    answer: '∡2 = ∡A + ∡B: both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1; take ∡1 from both sides.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sum', text: `${M('A')} + ${M('B')}`, tex: true }, { id: 'one', text: `{180^{\\circ} - ${M('A')} - ${M('B')}}`, tex: true }, { id: 'a', text: M('A'), tex: true }]));
    await ctx.play(frame(ctx, FIG.extBox, merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sum' });
    ctx.say(EXG_SAY[g] || EXG_SAY.sum, '∡2 = ∡A + ∡B.');
    await ctx.play(w.reveal('sum'));
    // both sums are 180°: the second row's left side flies up in place of the first row's 180°
    S.sums[0] = await rewrite(ctx, S.sums[0], CHAIN, { extra: [S.sums[1]], key: [['180^{\\circ}', null]] });
    await ctx.play(Indicate(S.sums[0], { scale: 1.1, runTime: 0.6 }));
  });

  // ================================================================== exterior-cancel: take ∡1 from both sides
  beat('exterior-cancel', {
    learn: 'Take ∡1 away from both sides: the exterior angle equals its two remote interior angles together. Watch their copies fill it.',
    teach: 'Take ∡1 from both sides.',
    ask: 'How does ∡1 + ∡2 = ∡A + ∡B + ∡1 become ∡2 = ∡A + ∡B?',
    answer: 'Subtract ∡1 from each side of the equation. A copy of ∠A slid to C and a copy of ∠B turned about the middle of BC fill ∠2 exactly.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.sums[1]], 0.4), frame(ctx, FIG.extBox, wordsIns(ctx, 2), 0.6)]));
    S.opts = null; S.sums[1] = null;
    S.sums[0] = await rewrite(ctx, S.sums[0], `${col(K.lav, M(2))} = ${col(K.gold, M('A'))} + ${col(K.pink, M('B'))}`,
      { key: [['\\measuredangle 1 +', null], ['+ \\measuredangle 1', null]] });
    // ∠A slides along AC to C; ∠B turns half a turn about the middle of BC; together they fill ∠2
    const rp = ctx.narrow ? 26 : 32;
    const fa = mover(ctx, EX.A, EX.C, EX.B, K.gold, rp, { by: [EX.C[0] - EX.A[0], EX.C[1] - EX.A[1]] });
    const fb = mover(ctx, EX.B, EX.A, EX.C, K.pink, rp, { about: FIG.mid(EX.B, EX.C) });
    await ctx.play(fa.run(1.3));
    await ctx.play(fb.run(1.5));
    await ctx.play(S.xArc[2].flash());
  });

  // ================================================================== exterior-any: B moves, the two measures stay equal
  const extRead = () => {
    const m = CH6.angles3(EX.A, xB(), EX.C), n = Math.round(m.A + m.B);
    return `${col(K.lav, M(2))} = ${n}^{\\circ},\\quad ${col(K.gold, M('A'))} + ${col(K.pink, M('B'))} = ${n}^{\\circ}`;
  };
  // where B goes: far left (∠2 wide), far right (∠2 narrow), lower, and home
  const B_PATH = [EX.B, [-1.6, 2.4], [4.2, 2.2], [1.4, 1.6], EX.B];
  const along = (path, a) => {
    const k = Math.min(path.length - 2, Math.floor(a * (path.length - 1))), t = a * (path.length - 1) - k;
    const e = t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2; // quintic easing on each leg
    return [path[k][0] + (path[k + 1][0] - path[k][0]) * e, path[k][1] + (path[k + 1][1] - path[k][1]) * e];
  };
  beat('exterior-any', {
    learn: 'Watch B move: the exterior angle and the two remote angles change, but ∡2 still equals ∡A + ∡B. The shape never mattered.',
    teach: 'Any triangle: ∡2 = ∡A + ∡B.',
    ask: 'Does ∡2 = ∡A + ∡B hold only for this triangle?',
    answer: 'No: the argument used only the two sums of 180°, which hold for every triangle, so it works whatever the shape. As B moves, both readouts change together.',
  }, async (ctx) => {
    ctx.say();
    const sz = sumSize(ctx), left = midX(ctx) - texW(ctx, extRead(), sz) / 2;
    S.xRead = row(ctx, extRead(), 1, { size: sz, left });
    S.xRead.addUpdater((m) => m.setContent(extRead()));
    await ctx.play(Write(S.xRead, { runTime: 0.6 }));
    await ctx.play(new Anim({ runTime: 6 }, { update: (a) => { S.xB = along(B_PATH, a); }, finish: () => { S.xB = EX.B.slice(); } }));
    await ctx.play(AnimGroup([Indicate(S.xRead, { scale: 1.1, runTime: 0.6 }), S.xArc[2].flash()]));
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
    await ctx.play(fadeAll([...S.sums, S.xRead], 0.4));
    S.sums = null; S.xRead = null;
    const card = (S.card = CH6.card(ctx, EXT_THM));
    await ctx.play(AnimGroup([frame(ctx, FIG.extBox, { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([card.flash(), S.xArc[2].flash()]));
  });

  // ================================================================== your-turn: S-A-I, the exterior angle SAL of △ALI
  const SL = FIG.SAIL;
  const SAL_AT = [-1.75, 0]; // ∡SAL's label, under SA and clear of A's name
  // where the labels of ∡SAL and ∡I and their values go (screen px from the anchor). On a phone the two labels are wider
  // than SI, so ∡SAL's starts under S and ∡I's drops one row, beside the value of ∡SAL.
  const sailAt = (ctx) => {
    const ui = ctx.uiScale;
    if (!ctx.narrow) return { sal: [SAL_AT, { dy: 24 * ui }], salV: [SAL_AT, { dy: 48 * ui }], i: [SL.I, { dx: 10 * ui, dy: 24 * ui, align: 'right' }], iV: [SL.I, { dx: 10 * ui, dy: 48 * ui, align: 'right' }] };
    const l = { dx: -26 * ui, align: 'left' }, r = { dx: 26 * ui, align: 'right' };
    return { sal: [SL.S, merge(l, { dy: 24 * ui })], salV: [SL.S, merge(l, { dy: 48 * ui })], i: [SL.I, merge(r, { dy: 48 * ui })], iV: [SL.I, merge(r, { dy: 72 * ui })] };
  };
  const sailBox = (ctx) => (ctx.narrow ? [FIG.sailBox[0], FIG.sailBox[1] - 1.1, FIG.sailBox[2], FIG.sailBox[3]] : FIG.sailBox);
  const YT_SAY = {
    xm4: `x = −4. ∠SAL is an exterior angle of △ALI, so it equals the two remote interior angles together: ${nb('−25x = (35 − x) + (x + 65)')}.`,
    x4: `Check the sign: with x = 4, ∡SAL would be −100°, and no angle is negative. Instead, ${nb('−25x = 100')}, so x = −4.`,
    none: `The x’s cancel on the right: ${nb('(35 − x) + (x + 65) = 100')}. But the left side, ${nb('(−25x)°')}, still has x: ${nb('−25x = 100')}, so x = −4.`,
  };
  const YT_EQ = `${col(K.lav, '-25x')} = (${col(K.gold, '35 - x')}) + (${col(K.pink, 'x + 65')})`;
  function sail(ctx) {
    const P = { S: SL.S, A: SL.A, I: SL.I, L: SL.L };
    S.sSides = [seg(SL.S, SL.I), seg(SL.S, SL.L), seg(SL.A, SL.L), seg(SL.I, SL.L)];
    const sz = ctx.narrow ? 17 : 18, ui = ctx.uiScale;
    S.sNames = [tex('S', SL.S, { dx: -14 * ui, dy: 4 * ui, size: sz }), tex('A', SL.A, { dx: 15 * ui, dy: -12 * ui, size: sz }),
      tex('I', SL.I, { dx: 14 * ui, dy: 4 * ui, size: sz }), tex('L', SL.L, { dy: -18 * ui, size: sz })];
    S.sDots = [P.S, P.A, P.I].map((p) => new E.Dot(p, { r: 3.5, z: 9 }));
    const o = { rpx: ctx.narrow ? 24 : 30, fill: 0.2 };
    S.sArc = { SAL: arc(ctx, SL.A, SL.S, SL.L, K.lav, o), ALI: arc(ctx, SL.L, SL.A, SL.I, K.gold, merge(o, { rpx: ctx.narrow ? 34 : 42 })), I: arc(ctx, SL.I, SL.L, SL.A, K.pink, o) };
    const ts = ctx.narrow ? 15 : 17, at = sailAt(ctx);
    S.sTxt = {
      SAL: tex(`${M('SAL')} = (-25x)^{\\circ}`, at.sal[0], merge(at.sal[1], { size: ts, color: K.lav })),
      ALI: tex(`${M('ALI')} = (35 - x)^{\\circ}`, SL.L, ctx.narrow ? { dx: -24 * ui, dy: 2 * ui, size: ts, color: K.gold, align: 'right' } : { dx: 26 * ui, dy: 2 * ui, size: ts, color: K.gold, align: 'left' }),
      I: tex(`${M('I')} = (x + 65)^{\\circ}`, at.i[0], merge(at.i[1], { size: ts, color: K.pink })),
    };
  }
  beat('your-turn', {
    learn: 'Your turn. S, A and I lie on one line. Using the three angles marked, find x. Tap x = −4, x = 4 or “x can’t be found” below.',
    teach: 'Your turn: tap one of the boxes for x.',
    ask: 'S, A and I lie on one line; ∡SAL = (−25x)°, ∡ALI = (35 − x)° and ∡I = (x + 65)°. Write an equation relating the three angles and find x.',
    answer: '∠SAL is an exterior angle of △ALI, so −25x = (35 − x) + (x + 65) = 100 and x = −4. The tempting “x can’t be found” comes from the x’s canceling on the right; the left side still has x.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.opts = null;
    tintAngles(ctx, { A: null, B: null, 1: null, 2: null, SAL: K.lav, ALI: K.gold, I: K.pink });
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'xm4', text: 'x = −4' }, { id: 'x4', text: 'x = 4' }, { id: 'none', text: 'x can’t be found' }], { markWrong: true }));
    frameNow(ctx, sailBox(ctx), merge(wordsIns(ctx, 2), { bottom: w.inset().bottom }));
    sail(ctx);
    await ctx.play(drawSides(S.sSides));
    await ctx.play(AnimGroup([writeAll(S.sNames), FadeIn(S.sDots, { runTime: 0.4 })]));
    await ctx.play(LaggedStart(['SAL', 'ALI', 'I'].map((k) => AnimGroup([S.sArc[k].show(), Write(S.sTxt[k], { runTime: 0.5 })])), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'xm4' });
    ctx.say(YT_SAY[g] || YT_SAY.xm4, 'x = −4: ∡SAL = ∡ALI + ∡I.');
    await ctx.play(w.reveal('xm4'));
    // the exterior angle equals the two remote interior angles together
    S.yEq = row(ctx, YT_EQ, 0);
    await ctx.play(AnimGroup([Write(S.yEq, { runTime: 0.8 }), S.sArc.SAL.flash()]));
    await ctx.play(AnimGroup([S.sArc.ALI.flash(), S.sArc.I.flash()]));
  });

  // ================================================================== your-turn-why: the x's cancel on the right only
  beat('your-turn-why', {
    learn: 'On the right the x’s cancel, leaving 100, but the left side still has x. So x = −4, and ∡I = 61°. Is △SIL equilateral? No: then ∡I would be 60°.',
    teach: 'x = −4; △SIL is not equilateral.',
    ask: 'Find ∡SAL, ∡ALI and ∡I. Is triangle SIL equilateral?',
    answer: '−25x = 100, so x = −4: ∡SAL = 100°, ∡ALI = 39°, ∡I = 61°. △SIL is not equilateral: each angle of an equilateral triangle is 60° (Equilateral Triangle Corollary), and ∡I = 61°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, sailBox(ctx), wordsIns(ctx, 2), 0.6)]));
    S.opts = null;
    // −x and +x cancel; 35 and 65 make 100
    S.yEq = await rewrite(ctx, S.yEq, `${col(K.lav, '-25x')} = 100`, { key: [['- x', null], ['x +', null]] });
    S.yX = row(ctx, 'x = -4', 1, { left: S.yEq.left });
    await ctx.play(Write(S.yX, { runTime: 0.6 }));
    const ui = ctx.uiScale, ts = ctx.narrow ? 15 : 17;
    const at = sailAt(ctx);
    S.sVal = [tex(col(K.truth, '= 100^{\\circ}'), at.salV[0], merge(at.salV[1], { size: ts })),
      tex(col(K.truth, '= 39^{\\circ}'), SL.L, ctx.narrow ? { dx: -44 * ui, dy: 26 * ui, size: ts, align: 'right' } : { dx: 26 * ui, dy: 26 * ui, size: ts, align: 'left' }),
      tex(col(K.truth, '= 61^{\\circ}'), at.iV[0], merge(at.iV[1], { size: ts }))];
    await ctx.play(LaggedStart(S.sVal.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    // the big triangle SIL: its angle at I is 61°, not 60°
    await ctx.play(AnimGroup([E.ShowPassingFlash(new PathMob([SL.S, SL.I, SL.L, SL.S], { stroke: K.white, width: 3 }), { color: K.white, strokeWidth: 5, runTime: 1.2 }), S.sArc.I.flash()]));
  });

  // ================================================================== resolve: back to Kansas
  const resolveTo = (ctx) => (ctx.narrow
    ? { a: liftTo(FIG.LIFT, [0, 2.2], 1.45), b: liftTo(FIG.LIFT2, [0, -2.6], 1.45) }
    : { a: liftTo(FIG.LIFT, [-3.4, 0.2], 1.5), b: liftTo(FIG.LIFT2, [3.4, 0.2], 1.6) });
  const resolveBox = (ctx) => { const t = resolveTo(ctx); return FIG.box([...Object.values(t.a), ...Object.values(t.b)], ctx.narrow ? 1.2 : 1.4); };
  beat('resolve', {
    learn: 'Back to Kansas. Every triangle’s angles add to exactly 180°, so if a triangle’s measured angles add to much more or less, a measurement is off.',
    teach: 'Exactly 180°: the surveyors’ check.',
    ask: 'How does the Triangle Angle Sum Theorem help the surveyors?',
    answer: 'Every triangle’s angles add to exactly 180°. Measured angles are rounded, so their sum may miss by a little; a triangle whose measured angles add to much more or less than 180° shows that a measurement is off and must be redone.',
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
    await ctx.play(AnimGroup(flat(k.all).map((m) => E.Transform(m, { opacity: gone.includes(m) ? 0 : 0.08 }, { runTime: 0.8 }))));
    await ctx.play(AnimGroup([a.morphTo(t.a, { runTime: 1.2 }), b.morphTo(t.b, { runTime: 1.2 }), frame(ctx, resolveBox(ctx), {}, 1.2)]));
    const qa = qmarks(ctx, a, ''), qb = qmarks(ctx, b, '');
    await ctx.play(LaggedStart(qa.map((m) => m.show()), { lagRatio: 0.3 }));
    const cen = (P) => { const v = Object.values(P); return [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3]; };
    S.ok = tex('180^{\\circ}', cen(t.a), { size: ctx.narrow ? 17 : 20 });
    await ctx.play(Write(S.ok, { runTime: 0.6 }));
    await ctx.play(LaggedStart(qb.map((m) => m.show()), { lagRatio: 0.3 }));
    S.bad = tex('\\neq 180^{\\circ}', cen(t.b), { size: ctx.narrow ? 17 : 20 });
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
    learn: 'What to keep: a triangle’s angles always add to exactly 180°. The corollaries and the Exterior Angle Sum Theorem follow from it.',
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
