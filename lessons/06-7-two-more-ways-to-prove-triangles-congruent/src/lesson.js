// "Two More Ways to Prove Triangles Congruent": the opening quote, then the beats, written for someone meeting the topic for
// the first time: every triangle, side and angle is on screen before it is named or asked about, one idea per beat, and a
// reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from
// them. S holds what later beats reuse; the first real beat (glider) resets it, so replaying the beats up to any step
// rebuilds the same picture.
// Colors: in each figure the matching pairs of angles, in the order the caption names them, are gold, pink, periwinkle;
// hypotenuses lavender, legs teal; triangles, right-angle squares and equal-side ticks white; idle marks and notes gray.
// The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Captions take the colors of what they name on screen (tint); an equal pair shares one color, and no caption tints more
// than three such quantities.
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
  // insets side by side: the larger of each side wins
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 1) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const merge = (...xs) => Object.assign({}, ...xs);
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const M = (s) => `\\measuredangle ${s}`;
  // An expression in a caption stays on one line: it is typeset as one KaTeX group, which never breaks.
  // (A no-break space would not do: the player's caption splits words at every \s, U+00A0 included.)
  const TEXOF = [['∡', '\\measuredangle '], ['∠', '\\angle '], ['△', '\\triangle '], ['≅', '\\cong '], ['−', '-'], ['°', '^{\\circ}']];
  const nb = (t) => `\${${TEXOF.reduce((x, [u, v]) => x.split(u).join(v), t)}}\$`;
  const AG = (s) => `\\angle ${s}`;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  const poly = (ps, o = {}) => {
    const m = new PathMob(ps.map(pt), Object.assign({ stroke: K.white, width: 2, z: 5, closed: true, join: 'round' }, o));
    if (ps.some((p) => typeof p === 'function')) m.addUpdater((mm) => { mm.pts = ps.map(pt); });
    return m;
  };
  // a right-angle square at V between the directions toward P and toward Q, 12 screen px on a side whatever the camera
  function square(ctx, V, P, Q, o = {}) {
    const m = new PathMob([[0, 0], [0, 0], [0, 0]], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
    m.addUpdater((mm, sc) => {
      const v = pt(V), a = pt(P), b = pt(Q), k = (o.px || 12) * (sc.uiScale || 1) / sc.cam.s;
      const la = FIG.len(v, a) || 1, lb = FIG.len(v, b) || 1;
      const u = [(a[0] - v[0]) / la, (a[1] - v[1]) / la], w = [(b[0] - v[0]) / lb, (b[1] - v[1]) / lb];
      const A = [v[0] + k * u[0], v[1] + k * u[1]];
      mm.pts = [A, [A[0] + k * w[0], A[1] + k * w[1]], [v[0] + k * w[0], v[1] + k * w[1]]];
    });
    return m;
  }
  // a corner's name, px screen pixels out from the corner V along the bisector of the outside, away from corners P and Q
  function vname(ctx, s, V, P, Q, px = 15) {
    const lab = tex(s, () => pt(V), { size: ctx.narrow ? 16 : 18 });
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
    dir: 'short', color, rpx: ctx.narrow ? 24 : 30, width: 2.5, fill: 0.15, label: '', right: false, z: 12, size: ctx.narrow ? 14 : 16,
  }, o));
  const sides3 = (P) => { const ids = Object.keys(P); return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => seg(P[ids[i]], P[ids[j]], { z: 6 })); };
  const drawSides = (ms) => LaggedStart(ms.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 });
  const writeAll = (ms) => LaggedStart([ms].flat(Infinity).filter(Boolean).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.25 });
  const ticks = (ctx, p, q, n) => CH6.ticks(ctx.scene, p, q, n, { len: ctx.narrow ? 9 : 10 });
  const showAll = (xs) => AnimGroup(xs.map((x) => x.show()));
  // a row of words over the figure (hud), centered, under the top inset
  function topWords(ctx, s, o = {}) {
    const ui = ctx.uiScale, y = ctx.insets.top + (o.row || 0) * 30 * ui + 18 * ui, size = o.size || (ctx.narrow ? 16 : 19);
    // a row given its left edge (o.left, HUD px) stays there; else it is centered and remembers where its left edge is
    const left = o.left != null ? o.left : midX(ctx) - W.measure(s, { tex: true, size: size * ui }).w / 2;
    const m = new Label(s, { space: 'hud', at: [left, y], align: 'left', size, color: o.color || K.white, z: 30 });
    m.left = left;
    return m;
  }
  // a row rewritten in place: it keeps the left edge of the row it replaces, so the symbols both share stay put
  const sameLeft = (ctx, from, s, row) => topWords(ctx, s, { row, left: from.left });
  const wordsIns = (ctx, rows = 1) => ({ top: Math.ceil(rows * 30 * ctx.uiScale + 10 * ctx.uiScale) });
  // a word label beside the middle of segment pq, px screen pixels to its left (side 1) or right (side -1)
  function sideWord(ctx, s, p, q, o = {}) {
    const lab = (o.text ? Text : (a, b) => new Label(a, b))(s, { at: () => FIG.mid(pt(p), pt(q)), size: o.size || (ctx.narrow ? 14 : 16), color: o.color || K.white, z: 14 });
    lab.addUpdater((m, sc) => {
      const a = pt(p), b = pt(q), L = FIG.len(a, b) || 1, side = o.side || 1;
      const n = [-(b[1] - a[1]) / L * side, (b[0] - a[0]) / L * side], k = (o.px || 14) * (sc.uiScale || 1);
      m.dx = n[0] * k; m.dy = -n[1] * k;
    });
    return lab;
  }
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- caption colors
  // The tints in force are exactly those of the last call: entries from earlier beats are removed.
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }
  // ∠X and ∡X in one color
  const ang = (ids, c) => ids.flatMap((id) => [[`∠${id}`, c], [`∡${id}`, c]]);
  const segs = (ids, c) => ids.map((id) => [id, c]);
  // ∠X and ∡X in words, and \measuredangle X in a formula, in one color
  const angT = (id, c) => [...ang([id], c), [`\\measuredangle ${id}`, c, 'tex']];

  // ---------------------------------------------------------------- the rule tag at the top left (AAS?, AAS ✓, AAA ✗, ...)
  const tagAt = (ctx) => [ctx.insets.left + (ctx.narrow ? 22 : 12) * ctx.uiScale, ctx.insets.top + 16 * ctx.uiScale];
  const tagIns = (ctx) => ({ top: Math.ceil(30 * ctx.uiScale) });
  const mkTag = (ctx, s, color = K.muted) => Text(s, { space: 'hud', at: tagAt(ctx), align: 'left', size: ctx.narrow ? 16 : 18, color, z: 30 });
  function setTag(ctx, s, color) {
    const old = S.tag;
    S.tag = s ? mkTag(ctx, s, color) : null;
    return AnimGroup([old ? fadeAll([old], 0.3) : Wait(0), S.tag ? Write(S.tag, { runTime: 0.5 }) : Wait(0)]);
  }

  // ================================================================== glider: the hook
  const GL = FIG.GL;
  const gliderBox = (ctx) => FIG.gliderBox(ctx.narrow);
  function gliderNames(ctx) {
    const ui = ctx.uiScale, sz = ctx.narrow ? 16 : 18;
    return {
      A: tex('A', GL.A, { dy: -16 * ui, size: sz }), B: tex('B', GL.B, { dx: -14 * ui, dy: 4 * ui, size: sz }),
      C: tex('C', GL.C, { dx: -20 * ui, dy: 17 * ui, size: sz }), D: tex('D', GL.D, { dx: 14 * ui, dy: 4 * ui, size: sz }),
    };
  }
  beat('glider', {
    learn: 'Francis Rogallo invented this hang glider’s sail in the 1940s. NASA later tested his design for bringing spacecraft home.',
    teach: 'A Rogallo hang glider.',
    ask: 'What is a Rogallo glider, and what did NASA later test it for?',
    answer: 'A hang glider whose sail is the shape Francis Rogallo invented in the 1940s; NASA later tested it as a way to bring spacecraft back to Earth.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, gliderBox(ctx));
    const dx = ctx.narrow ? 2.4 : 4.2;
    const g = (S.gl = FIG.glider([-dx, 0.5]));
    await ctx.play(LaggedStart([g.left, g.right, g.keel, g.bar, ...g.pilot].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.25 }));
    await ctx.play(E.Shift(g.all, [dx, -0.5], { runTime: 2.2 }));
  });

  // ================================================================== two-halves
  beat('two-halves', {
    learn: 'Its sail is two triangles, ABC and ADC, sharing side AC down the middle. They are congruent: exact copies of each other.',
    teach: 'Two triangles sharing side AC.',
    ask: 'What two triangles make up the sail, and how are they related?',
    answer: '△ABC and △ADC, which share side AC. They are congruent: every side and angle of one matches the other.',
  }, async (ctx) => {
    ctx.say();
    S.glNames = gliderNames(ctx);
    await ctx.play(writeAll(Object.values(S.glNames)));
    await ctx.play(flashSeg(GL.A, GL.C));
    await ctx.play(E.Transform(S.gl.left, { fillOpacity: 0.14 }, { runTime: 0.6 }));
    await ctx.play(E.Transform(S.gl.right, { fillOpacity: 0.14 }, { runTime: 0.6 }));
  });

  // ================================================================== sas-recall
  const glArc = (ctx, k) => {
    const spec = { 1: [GL.A, GL.B, GL.C, K.gold], 2: [GL.A, GL.C, GL.D, K.gold], 3: [GL.C, GL.B, GL.A, K.pink], 4: [GL.C, GL.A, GL.D, K.pink],
      B: [GL.B, GL.C, GL.A, K.pink], D: [GL.D, GL.A, GL.C, K.pink] }[k];
    const label = /\d/.test(k) ? String(k) : '';
    return arc(ctx, spec[0], spec[1], spec[2], spec[3], { label, rpx: ctx.narrow ? 26 : 34, labelGap: ctx.narrow ? 8 : 10 });
  };
  beat('sas-recall', {
    learn: 'We already know ways to prove it. If AB = AD and ∠1 = ∠2, then with side AC shared, the halves are congruent by SAS (side, angle, side).',
    teach: 'SAS: AB = AD, ∠1 = ∠2.',
    ask: 'Which known postulate proves the halves congruent if AB = AD and ∠1 = ∠2?',
    answer: 'SAS (side, angle, side): AB = AD, the angles ∠1 = ∠2 between the sides, and the shared side AC.',
  }, async (ctx) => {
    tints(ctx, ang(['1', '2'], K.gold));
    ctx.say();
    await ctx.play(AnimGroup([E.Transform([S.gl.left, S.gl.right], { fillOpacity: 0 }, { runTime: 0.5 })]));
    S.tk = [ticks(ctx, GL.A, GL.B, 1), ticks(ctx, GL.A, GL.D, 1)];
    await ctx.play(showAll(S.tk));
    S.ga = { 1: glArc(ctx, 1), 2: glArc(ctx, 2) };
    await ctx.play(LaggedStart([S.ga[1].show(), S.ga[2].show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([setTag(ctx, 'SAS', K.white), flashSeg(GL.A, GL.C)]));
  });

  // ================================================================== asa-recall
  beat('asa-recall', {
    learn: 'Or keep ∠1 = ∠2 and add ∠3 = ∠4 at C: equal angles at both ends of the shared side AC. That’s ASA (angle, side, angle).',
    teach: 'ASA: ∠1 = ∠2, ∠3 = ∠4.',
    ask: 'Which postulate proves the halves congruent if ∠1 = ∠2 and ∠3 = ∠4?',
    answer: 'ASA: two pairs of equal angles, ∠1 = ∠2 at A and ∠3 = ∠4 at C, with the shared side AC between them.',
  }, async (ctx) => {
    tints(ctx, [...ang(['1', '2'], K.gold), ...ang(['3', '4'], K.pink)]);
    ctx.say();
    await ctx.play(fadeAll(S.tk.flatMap((t) => t.mobs), 0.4));
    S.tk = null;
    S.ga[3] = glArc(ctx, 3); S.ga[4] = glArc(ctx, 4);
    await ctx.play(LaggedStart([S.ga[3].show(), S.ga[4].show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([setTag(ctx, 'ASA', K.white), flashSeg(GL.A, GL.C)]));
  });

  // ================================================================== sss-recall
  beat('sss-recall', {
    learn: 'Or if AB = AD and BC = DC, then with AC shared, all three pairs of sides match. That’s SSS (side, side, side).',
    teach: 'SSS: all three sides.',
    ask: 'Which theorem proves the halves congruent if AB = AD and BC = DC?',
    answer: 'SSS: AB = AD, BC = DC and the shared side AC = AC.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup(['1', '2', '3', '4'].map((k) => S.ga[k].hide())));
    S.ga = {};
    S.tk = [ticks(ctx, GL.A, GL.B, 1), ticks(ctx, GL.A, GL.D, 1), ticks(ctx, GL.B, GL.C, 2), ticks(ctx, GL.D, GL.C, 2)];
    await ctx.play(LaggedStart([showAll(S.tk.slice(0, 2)), showAll(S.tk.slice(2))], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([setTag(ctx, 'SSS', K.white), flashSeg(GL.A, GL.C)]));
  });

  // ================================================================== question: four sets to test
  const TESTS = ['AAS?', 'AAA?', 'SSA?', '?'];
  beat('question', {
    learn: 'Are there other sets of three parts that prove triangles congruent? We’ll test four, named by their parts like SAS. Some work, some don’t.',
    teach: 'Test four more sets of parts.',
    ask: 'Are SAS, ASA and SSS the only sets of three parts that prove triangles congruent?',
    answer: 'No. The lesson tests four more sets: two of them work (AAS for any triangles, HL for right triangles) and two don’t (AAA and SSA).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.tk.flatMap((t) => t.mobs), Object.values(S.glNames)], 0.5), setTag(ctx, null)]));
    S.tk = null; S.glNames = null;
    // the glider shrinks into the top left corner
    const b = gliderBox(ctx), w = b[2] - b[0], h = b[3] - b[1];
    await ctx.play(frame(ctx, [b[0] - 0.3 * w, b[3] - 3.4 * h, b[0] + 2.7 * w, b[3] + 0.1 * h], {}, 1.2));
    const ui = ctx.uiScale, sz = ctx.narrow ? 18 : 26, step = (ctx.narrow ? 64 : 130) * ui, cx = midX(ctx), cy = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) * 0.55;
    S.tests = TESTS.map((s, i) => Text(s, { space: 'hud', at: [cx + (i - 1.5) * step, cy], size: sz, color: K.muted, z: 30 }));
    await ctx.play(LaggedStart(S.tests.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  // ================================================================== AAS: the figure
  // △ABC with B fixed and the shape set by S.aas = { a, b } (∡A, ∡B); △DEF is the same triangle moved by `off`
  function aasFigure(ctx) {
    const L = FIG.aasLayout(ctx.narrow);
    S.aasL = L;
    S.aas = { a: 50, b: 70, deg: false };
    const P = (k) => () => { const s = FIG.aasShape(S.aas.a, S.aas.b, L.B); return s[k]; };
    const Q = (k) => () => { const p = P(k)(); return [p[0] + L.off[0], p[1] + L.off[1]]; };
    const T1 = { A: P('A'), B: P('B'), C: P('C') }, T2 = { D: Q('A'), E: Q('B'), F: Q('C') };
    const o = { rpx: ctx.narrow ? 24 : 30, labelGap: ctx.narrow ? 7 : 9, label: (m) => (S.aas.deg ? `${Math.round(m)}^{\\circ}` : '') };
    const f = {
      T1, T2,
      sides: [...sides3(T1), ...sides3(T2)],
      names: [...Object.values(names3(ctx, T1)), ...Object.values(names3(ctx, T2))],
      arcs: {
        A: arc(ctx, T1.A, T1.B, T1.C, K.gold, o), B: arc(ctx, T1.B, T1.C, T1.A, K.pink, o),
        D: arc(ctx, T2.D, T2.E, T2.F, K.gold, o), E: arc(ctx, T2.E, T2.F, T2.D, K.pink, o),
      },
      tk: [ticks(ctx, T1.B, T1.C, 1), ticks(ctx, T2.E, T2.F, 1)],
    };
    return f;
  }
  const aasBox = (ctx) => FIG.aasLayout(ctx.narrow).box;
  beat('aas-setup', {
    learn: 'In △ABC and △DEF, ∠A = ∠D, ∠B = ∠E and BC = EF. This time the side isn’t between the two angles: BC lies across from the angle at A.',
    teach: 'Two angles and a side not between them.',
    ask: 'Which parts of △ABC and △DEF are given equal, and where is the side?',
    answer: '∠A = ∠D, ∠B = ∠E and BC = EF. Side BC is not between ∠A and ∠B: it is opposite ∠A.',
  }, async (ctx) => {
    await wipe(ctx);
    S.tests = null; S.gl = null; S.tag = null;
    tints(ctx, [...ang(['A', 'D'], K.gold), ...ang(['B', 'E'], K.pink)]);
    ctx.say();
    frameNow(ctx, aasBox(ctx), tagIns(ctx));
    await ctx.play(setTag(ctx, 'AAS?'));
    const f = (S.af = aasFigure(ctx));
    await ctx.play(drawSides(f.sides));
    await ctx.play(writeAll(f.names));
    await ctx.play(AnimGroup([f.arcs.A.show(), f.arcs.D.show()]));
    await ctx.play(AnimGroup([f.arcs.B.show(), f.arcs.E.show()]));
    await ctx.play(AnimGroup([showAll(f.tk), flashSeg(f.T1.B, f.T1.C), flashSeg(f.T2.E, f.T2.F)]));
    await ctx.play(AnimGroup([f.arcs.A.flash(), f.arcs.D.flash()]));
  });

  // ================================================================== aas-guess
  const AAS_SAY = {
    yes: 'Yes, always. Why? We already have ASA. Let’s see how to use it.',
    no: 'They must be congruent. Why? We already have ASA. Let’s see how to use it.',
  };
  beat('aas-guess', {
    learn: 'Two angles and a side across from one of them: must the triangles be congruent? Tap Yes, always or Not always below.',
    teach: 'Tap Yes, always or Not always below.',
    ask: 'If two angles and the side opposite one of them match, must the triangles be congruent?',
    answer: 'Yes, always: two pairs of equal angles make the third pair equal too, and then the side lies between two pairs of equal angles (ASA).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'Not always' }]));
    await ctx.play(frame(ctx, aasBox(ctx), ins(tagIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(AAS_SAY[g] || AAS_SAY.yes, 'Yes: congruent.');
    await ctx.play(w.reveal('yes'));
    // the two pairs of equal angles we are given
    const f = S.af;
    await ctx.play(LaggedStart([AnimGroup([f.arcs.A.flash(), f.arcs.D.flash()]), AnimGroup([f.arcs.B.flash(), f.arcs.E.flash()])], { lagRatio: 0.5 }));
    await ctx.wait(0.4);
  });

  // ================================================================== aas-idea: what ASA would need
  beat('aas-idea', {
    learn: 'ASA would need equal angles at both ends of side BC. At B we have ∠B = ∠E. What about the other end: ∠C and ∠F?',
    teach: 'ASA needs the angles at both ends of BC.',
    ask: 'To use ASA with side BC, which angles must be equal, and which pair is still unknown?',
    answer: 'The angles at both ends of BC: ∠B = ∠E is given; ∠C and ∠F, at the other end, are not given yet.',
  }, async (ctx) => {
    tints(ctx, ang(['B', 'E'], K.pink));
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, aasBox(ctx), tagIns(ctx), 0.6)]));
    S.opts = null;
    const f = S.af, o = { rpx: ctx.narrow ? 24 : 30, labelGap: ctx.narrow ? 7 : 9, size: ctx.narrow ? 15 : 17 };
    f.arcs.C = arc(ctx, f.T1.C, f.T1.A, f.T1.B, K.muted, merge(o, { label: '?' }));
    f.arcs.F = arc(ctx, f.T2.F, f.T2.D, f.T2.E, K.muted, merge(o, { label: '?' }));
    await ctx.play(AnimGroup([flashSeg(f.T1.B, f.T1.C), flashSeg(f.T2.E, f.T2.F), f.arcs.B.flash(), f.arcs.E.flash()]));
    await ctx.play(AnimGroup([f.arcs.C.show(), f.arcs.F.show()]));
    await ctx.wait(1);
  });

  // ================================================================== aas-why
  beat('aas-why', {
    learn: 'Two pairs of angles match, so the Third Angles Corollary gives ∠C = ∠F. Now BC = EF has equal angles at both its ends: ASA.',
    teach: 'Third angles, then ASA.',
    ask: 'Why are △ABC and △DEF congruent?',
    answer: '∠A = ∠D and ∠B = ∠E, so ∠C = ∠F (Third Angles Corollary). Then BC = EF is between two pairs of equal angles, ∠B = ∠E and ∠C = ∠F: ASA.',
  }, async (ctx) => {
    // the two given pairs keep their gold and pink on screen; the words name only the new pair, in periwinkle
    tints(ctx, ang(['C', 'F'], K.peri));
    ctx.say();
    const f = S.af;
    await ctx.play(AnimGroup([f.arcs.A.flash(), f.arcs.D.flash(), f.arcs.B.flash(), f.arcs.E.flash()]));
    f.arcs.C.set({ color: K.peri, label: '' }); f.arcs.F.set({ color: K.peri, label: '' });
    S.cf = topWords(ctx, `${col(K.peri, `${AG('C')} = ${AG('F')}`)}`, { row: ctx.narrow ? 1 : 0 });
    await ctx.play(AnimGroup([frame(ctx, aasBox(ctx), ins(tagIns(ctx), wordsIns(ctx, ctx.narrow ? 2 : 1)), 0.5), f.arcs.C.flash(), f.arcs.F.flash(), Write(S.cf, { runTime: 0.6 })]));
    // BC with the equal angles at both its ends
    await ctx.play(AnimGroup([flashSeg(f.T1.B, f.T1.C), f.arcs.B.flash(), f.arcs.C.flash()]));
    await ctx.play(AnimGroup([flashSeg(f.T2.E, f.T2.F), f.arcs.E.flash(), f.arcs.F.flash()]));
  });

  // ================================================================== aas-name: the theorem, for any shape
  const AAS_THM = { name: 'AAS Congruence Theorem', text: 'If two angles of one triangle and the side opposite one of them equal the matching parts of another triangle, the triangles are congruent.' };
  beat('aas-name', {
    learn: 'This is the AAS (angle, angle, side) Congruence Theorem. Like SAS, ASA and SSS, it works for any triangles. Watch.',
    teach: 'The AAS Congruence Theorem.',
    ask: 'State the AAS Congruence Theorem. Which triangles does it apply to?',
    answer: 'If two angles of one triangle and the side opposite one of them equal the matching parts of another triangle, the triangles are congruent. It applies to all triangles, like SAS, ASA and SSS.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAll([S.cf], 0.4));
    S.cf = null;
    // the theorem's card takes the place of the tag
    const card = (S.card = CH6.card(ctx, AAS_THM));
    await ctx.play(AnimGroup([frame(ctx, aasBox(ctx), { top: card.inset().top }, 0.8), card.show(), setTag(ctx, null)]));
    // the pair changes shape together: whatever the angles, the third pair matches and the triangles stay copies
    S.aas.deg = true;
    const f = S.af;
    for (const a of Object.values(f.arcs)) a.set({ label: (m) => `${Math.round(m)}^{\\circ}`, size: ctx.narrow ? 13 : 15 });
    for (const k of ['C', 'F']) f.arcs[k].set({ labelColor: K.peri });
    const steps = FIG.AAS_SHAPES.slice(1).map(([a, b]) => E.tween(S.aas, { a, b }, { runTime: 1.6 }));
    await ctx.play(new Succession(steps));
    await ctx.play(card.flash());
  });

  // ================================================================== AAA
  const aaaL = (ctx) => FIG.aaaLayout(ctx.narrow);
  function aaaFigure(ctx) {
    const L = aaaL(ctx);
    const T1 = L.P1, big = L.P2;
    S.aaaT = { s: 0, fly: 0 };
    // △DEF slides and shrinks onto △ABC as s goes from 0 to 1 (every corner moves straight, so the shape never changes)
    const T2 = { D: () => FIG.lerp(big.D, T1.A, S.aaaT.s), E: () => FIG.lerp(big.E, T1.B, S.aaaT.s), F: () => FIG.lerp(big.F, T1.C, S.aaaT.s) };
    const g = [(big.D[0] + big.E[0] + big.F[0]) / 3, (big.D[1] + big.E[1] + big.F[1]) / 3];
    const loose = (p) => FIG.lerp(g, p, 0.85);
    // a loose arc: its corner flies from beside the centroid to the corner of △DEF as fly goes 0 to 1
    const flyV = (k) => () => FIG.lerp(loose(big[k]), pt(T2[k]), S.aaaT.fly);
    const o = { rpx: ctx.narrow ? 20 : 28, labelGap: ctx.narrow ? 4 : 8, size: ctx.narrow ? 13 : 16 };
    const lab = (d, c) => merge(o, { label: `${d}^{\\circ}`, labelColor: c });
    const toward = (k, other) => () => { const v = flyV(k)(); return [v[0] + big[other][0] - big[k][0], v[1] + big[other][1] - big[k][1]]; };
    return {
      L, T1, T2,
      sides1: sides3(T1), names1: Object.values(names3(ctx, T1)),
      sides2: sides3(T2), names2: Object.values(names3(ctx, T2)),
      arcs1: { A: arc(ctx, T1.A, T1.B, T1.C, K.gold, lab(50, K.gold)), B: arc(ctx, T1.B, T1.C, T1.A, K.pink, lab(60, K.pink)), C: arc(ctx, T1.C, T1.A, T1.B, K.peri, lab(70, K.peri)) },
      arcs2: {
        D: arc(ctx, flyV('D'), toward('D', 'E'), toward('D', 'F'), K.gold, lab(50, K.gold)),
        E: arc(ctx, flyV('E'), toward('E', 'F'), toward('E', 'D'), K.pink, lab(60, K.pink)),
        F: arc(ctx, flyV('F'), toward('F', 'D'), toward('F', 'E'), K.peri, lab(70, K.peri)),
      },
      g,
    };
  }
  beat('aaa-setup', {
    learn: 'Now three angles. △ABC has angles of 50°, 60° and 70°. A second triangle, △DEF, has the same three angles.',
    teach: 'Three pairs of equal angles.',
    ask: 'What is given about △ABC and △DEF?',
    answer: 'Only their angles: both have angles of 50°, 60° and 70°.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.af = null; S.tag = null;
    tints(ctx, [['50°', K.gold], ['60°', K.pink], ['70°', K.peri]]);
    ctx.say();
    const f = (S.aaa = aaaFigure(ctx));
    frameNow(ctx, f.L.box, tagIns(ctx));
    await ctx.play(setTag(ctx, 'AAA?'));
    await ctx.play(drawSides(f.sides1));
    await ctx.play(writeAll(f.names1));
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((k) => f.arcs1[k].show()), { lagRatio: 0.4 }));
    S.defQ = Text('△DEF ?', { at: [f.g[0], f.T2.D()[1]], dy: (ctx.narrow ? 24 : 28) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.muted, z: 14 });
    await ctx.play(AnimGroup([LaggedStart(['D', 'E', 'F'].map((k) => f.arcs2[k].show()), { lagRatio: 0.4 }), Write(S.defQ, { runTime: 0.6 })]));
  });

  // ================================================================== aaa-guess
  const AAA_SAY = {
    no: 'Not always. Here △DEF has the same three angles but is 1.5 times as big: not congruent.',
    yes: 'Not so: here △DEF has the same three angles but is 1.5 times as big. Same angles, different triangles.',
  };
  beat('aaa-guess', {
    learn: 'If all three pairs of angles match, must the triangles be congruent? Tap Yes, always or Not always below.',
    teach: 'Tap Yes, always or Not always below.',
    ask: 'If all three angles of △DEF match those of △ABC, must the two triangles be congruent?',
    answer: 'Not always: △DEF can have the same three angles and be bigger, here 1.5 times as big.',
  }, async (ctx) => {
    ctx.say();
    const f = S.aaa;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'Not always' }]));
    await ctx.play(frame(ctx, f.L.box, ins(tagIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(AAA_SAY[g] || AAA_SAY.no, 'Not always: same angles, bigger.');
    await ctx.play(w.reveal('no'));
    await ctx.play(AnimGroup([fadeAll([S.defQ], 0.3), E.tween(S.aaaT, { fly: 1 }, { runTime: 1.2 })]));
    S.defQ = null;
    await ctx.play(drawSides(f.sides2));
    await ctx.play(writeAll(f.names2));
  });

  // ================================================================== aaa-why: same shape, any size
  beat('aaa-why', {
    learn: 'Equal angles fix a triangle’s shape, not its size. So three pairs of equal angles don’t prove triangles congruent.',
    teach: 'AAA: same shape, not same size.',
    ask: 'Why don’t three pairs of equal angles prove two triangles congruent?',
    answer: 'The angles fix the shape but not the size: a triangle with the same angles can be any size, as △DEF shrinking onto △ABC and growing back shows.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = S.aaa;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, f.L.box, tagIns(ctx), 0.6)]));
    S.opts = null;
    // the bottom sides' lengths, live: 3 and 4.5 (DE shrinks to 3 on top of AB and grows back)
    const sz = ctx.narrow ? 14 : 16;
    S.abLen = sideWord(ctx, '3', f.T1.A, f.T1.B, { side: -1, size: sz, color: K.muted });
    S.deLen = sideWord(ctx, '4.5', f.T2.D, f.T2.E, { side: -1, size: sz, color: K.muted });
    S.deLen.addUpdater((m) => m.setContent(CH6.fmt(Math.round(FIG.len(pt(f.T2.D), pt(f.T2.E)) * 10) / 10)));
    await ctx.play(AnimGroup([Write(S.abLen, { runTime: 0.5 }), Write(S.deLen, { runTime: 0.5 })]));
    await ctx.play(E.tween(S.aaaT, { s: 1 }, { runTime: 1.8 }));
    await ctx.wait(0.4);
    await ctx.play(E.tween(S.aaaT, { s: 0 }, { runTime: 1.8 }));
    await ctx.play(setTag(ctx, 'AAA ✗'));
  });

  // ================================================================== SSA
  const SA = FIG.SSA;
  function ssaBase(ctx) {
    const o = {};
    o.ray = seg(SA.A, polar(SA.A, SA.rayLen, SA.rayDeg), { z: 5 });
    const tip = polar(SA.A, SA.rayLen, SA.rayDeg);
    o.head = W.chevron(tip, [Math.cos(SA.rayDeg * FIG.RAD), Math.sin(SA.rayDeg * FIG.RAD)], { stroke: K.white, width: 2, z: 5 });
    o.ab = seg(SA.A, SA.B, { z: 6 });
    o.dots = [new E.Dot(SA.A, { r: 4, z: 13 }), new E.Dot(SA.B, { r: 4, z: 13 })];
    o.nA = tex('A', SA.A, { dx: -14 * ctx.uiScale, dy: 6 * ctx.uiScale, size: ctx.narrow ? 16 : 18 });
    o.nB = tex('B', SA.B, { dx: 12 * ctx.uiScale, dy: 12 * ctx.uiScale, size: ctx.narrow ? 16 : 18 });
    o.five = sideWord(ctx, '5', SA.A, SA.B, { side: -1, size: ctx.narrow ? 15 : 17 });
    o.arcA = arc(ctx, SA.A, SA.B, tip, K.gold, { rpx: ctx.narrow ? 30 : 38, label: '35^{\\circ}', labelColor: K.gold, labelGap: 8 });
    return o;
  }
  beat('ssa-setup', {
    learn: 'Now two sides and an angle not between them. Take ∡A = 35° (the measure of ∠A), ${AB = 5}$, and a side ${BC = 3.4}$ that swings around B.',
    teach: '∡A = 35°, AB = 5, BC = 3.4.',
    ask: 'Which three parts are given, and where is the angle?',
    answer: '∡A = 35°, AB = 5 and BC = 3.4, with BC free to swing around B. The angle at A is not between the two given sides.',
  }, async (ctx) => {
    await wipe(ctx);
    S.aaa = null; S.abLen = null; S.deLen = null; S.tag = null;
    tints(ctx, ang(['A'], K.gold));
    ctx.say();
    frameNow(ctx, FIG.ssaBox, tagIns(ctx));
    await ctx.play(setTag(ctx, 'SSA?'));
    const o = (S.ssa = ssaBase(ctx));
    await ctx.play(AnimGroup([FadeIn(o.dots, { runTime: 0.3 }), Write(o.nA, { runTime: 0.4 }), Write(o.nB, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([Create(o.ab, { runTime: 0.7 }), Write(o.five, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(o.ray, { runTime: 0.9 }), FadeIn(o.head, { runTime: 0.4 }), o.arcA.show()]));
    // side BC: a fan ray at B, 3.4 long, with a white dot at its free end C
    const fan = (S.fan = AN.fan(ctx.scene, { at: SA.B, rays: [{ id: 'bc', deg: SA.start, len: SA.bc, arrow: false, color: K.white }] }));
    const tipC = () => fan.ray('bc').tip();
    S.cDot = new E.Dot(tipC(), { r: 6, z: 14, style: { fill: K.white, stroke: 'none', width: 0 } });
    S.cDot.addUpdater((m) => { m.p = tipC(); });
    S.nC = tex('C', tipC, { size: ctx.narrow ? 16 : 18 });
    S.nC.addUpdater((m) => { const d = fan.ray('bc').deg() * FIG.RAD, k = 18 * ctx.uiScale; m.dx = Math.cos(d) * k; m.dy = -Math.sin(d) * k; });
    S.bcLen = sideWord(ctx, '3.4', SA.B, tipC, { side: -1, size: ctx.narrow ? 15 : 17 });
    await ctx.play(AnimGroup([fan.show({ ids: ['bc'] }), FadeIn(S.cDot, { runTime: 0.4 }), Write(S.nC, { runTime: 0.4 }), Write(S.bcLen, { runTime: 0.5 })]));
    await ctx.play(o.arcA.flash());
  });

  // ================================================================== ssa-explore
  const SSA_SAY = {
    start: 'Swing side BC around B by its white end. Find every spot where C lands on the ray from A: each spot closes a triangle.',
    one: 'One triangle. Is there another spot? Keep swinging side BC by its white end.',
    done: 'Two spots, two different triangles.',
  };
  function landing(ctx, i) {
    const C = i === 0 ? SA.C1 : SA.C2;
    const fill = poly([SA.A, SA.B, C], { stroke: 'none', width: 0, z: 3, style: { fill: K.white, fillOpacity: 0.1 } });
    const ac = seg(SA.A, C, { width: 3, z: 6 });
    const dot = new E.Dot(C, { r: 5, z: 13, style: { fill: K.truth, stroke: 'none', width: 0 } });
    // the low landing (C₂) is named above-left of its dot, the high one (C₁) below-left
    const nm = tex(`C_${i + 1}`, C, i === 1 ? { dx: -17 * ctx.uiScale, dy: -27 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.truth } : { dx: -10 * ctx.uiScale, dy: 28 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.truth });
    return { fill, ac, dot, nm, all: [fill, ac, dot, nm] };
  }
  beat('ssa-explore', {
    learn: SSA_SAY.start,
    teach: 'Drag the white end of side BC.',
    ask: 'Swing side BC (3.4 long) around B. Where can its end C land on the ray from A?',
    answer: 'In two places, C₁ and C₂: both close a triangle with ∡A = 35°, AB = 5 and BC = 3.4.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    S.lands = [];
    const show = (i, instant) => {
      const l = landing(ctx, i);
      S.lands[i] = l;
      if (instant) { ctx.scene.add(...l.all); return Wait(0); }
      return AnimGroup([FadeIn(l.fill, { runTime: 0.4 }), Create(l.ac, { runTime: 0.4 }), FadeIn(l.dot, { runTime: 0.3 }), Write(l.nm, { runTime: 0.4 })]);
    };
    if (ctx.rebuilding) {
      S.fan.set('bc', SA.land[1]);
      show(0, true); show(1, true);
      if (live(S.nC)) ctx.scene.remove(S.nC);
      say(ctx, SSA_SAY.done, 'Two spots: two triangles.');
      return;
    }
    st.found = [false, false];
    const w = (S.drag = S.fan.drag('bc', { range: SA.range, snap: SA.snap, label: 'The end C of side BC: drag to swing it around B' }));
    w.on(({ deg }) => {
      for (let i = 0; i < 2; i++) {
        if (st.found[i] || Math.abs(deg - SA.land[i]) > 1) continue;
        st.found[i] = true;
        ctx.scene.play(show(i, false)); // plays alongside the drag
        // once both spots are found, the moving C label goes: C₁ and C₂ name them now
        if (st.found[0] && st.found[1]) { if (live(S.nC)) ctx.scene.play(FadeOut(S.nC, { runTime: 0.4 })); say(ctx, SSA_SAY.done, 'Two spots: two triangles.'); }
        else say(ctx, SSA_SAY.one, 'Is there another spot? Keep swinging.');
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!(st.found[0] && st.found[1]) });
    w.lock();
    await leave(ctx);
  });

  // ================================================================== ssa-not
  beat('ssa-not', {
    learn: 'Both triangles have ∡A = 35°, ${AB = 5}$ and ${BC = 3.4}$, yet they differ. So two sides and an angle not between them aren’t enough.',
    teach: 'SSA: not enough.',
    ask: 'Do two sides and an angle not between them prove triangles congruent?',
    answer: 'No: △ABC₁ and △ABC₂ both have ∡A = 35°, AB = 5 and BC = 3.4, but they are different triangles.',
  }, async (ctx) => {
    tints(ctx, ang(['A'], K.gold));
    ctx.say();
    if (S.drag) { S.drag.lock(); await ctx.play(fadeAll(S.drag.mobs, 0.3)); S.drag = null; }
    // the swinging side goes; both landings keep a side BC of 3.4
    await ctx.play(AnimGroup([S.fan.hide(), fadeAll([S.cDot, S.nC, S.bcLen], 0.4)]));
    S.fan = null; S.cDot = null; S.nC = null; S.bcLen = null;
    const sz = ctx.narrow ? 14 : 16;
    S.bcs = [SA.C1, SA.C2].map((C) => seg(SA.B, C, { z: 6 }));
    S.bcw = [sideWord(ctx, '3.4', SA.B, SA.C1, { side: -1, size: sz }), sideWord(ctx, '3.4', SA.C2, SA.B, { side: -1, size: sz })];
    await ctx.play(AnimGroup([...S.bcs.map((m) => Create(m, { runTime: 0.6 })), ...S.bcw.map((m) => Write(m, { runTime: 0.5 }))]));
    for (let i = 0; i < 2; i++) {
      const l = S.lands[i];
      await ctx.play(AnimGroup([Indicate(l.fill, { scale: 1, runTime: 0.8 }), E.Transform(l.fill, { fillOpacity: 0.22 }, { runTime: 0.4 }), flashSeg(SA.B, i ? SA.C2 : SA.C1), S.ssa.arcA.flash()]));
      await ctx.play(E.Transform(l.fill, { fillOpacity: 0.1 }, { runTime: 0.3 }));
    }
    await ctx.play(setTag(ctx, 'SSA ✗'));
  });

  // ================================================================== legs-hyp
  const LH = FIG.LH;
  beat('legs-hyp', {
    learn: 'Recall: in a right triangle, the side across from the right angle is the *hypotenuse*, and the other two sides are the *legs*.',
    teach: 'Hypotenuse and legs.',
    ask: 'In a right triangle, which side is the hypotenuse and which are the legs?',
    answer: 'The hypotenuse is the side opposite the right angle (the longest side); the legs are the two sides that form the right angle.',
  }, async (ctx) => {
    await wipe(ctx);
    S.ssa = null; S.lands = null; S.bcs = null; S.bcw = null; S.tag = null;
    tints(ctx, [['hypotenuse', K.lav, 'text'], ['legs', K.teal, 'text']]);
    ctx.say();
    frameNow(ctx, FIG.lhBox, tagIns(ctx));
    S.lh = {
      legs: [seg(LH.P, LH.Q), seg(LH.P, LH.R)], hyp: seg(LH.Q, LH.R),
      sq: square(ctx, LH.P, LH.Q, LH.R),
    };
    const sz = ctx.narrow ? 15 : 17;
    S.lh.words = [Text('hypotenuse', { at: FIG.mid(LH.Q, LH.R), dx: 52 * ctx.uiScale, dy: -12 * ctx.uiScale, size: sz, color: K.lav, z: 14 }),
      Text('leg', { at: FIG.mid(LH.P, LH.Q), dy: 18 * ctx.uiScale, size: sz, color: K.teal, z: 14 }),
      Text('leg', { at: FIG.mid(LH.P, LH.R), dx: -22 * ctx.uiScale, size: sz, color: K.teal, z: 14 })];
    await ctx.play(AnimGroup([drawSides([...S.lh.legs, S.lh.hyp]), Create(S.lh.sq, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([E.Transform(S.lh.hyp, { stroke: K.lav }, { runTime: 0.5 }), Write(S.lh.words[0], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([E.Transform(S.lh.legs, { stroke: K.teal }, { runTime: 0.5 }), Write(S.lh.words[1], { runTime: 0.5 }), Write(S.lh.words[2], { runTime: 0.5 })]));
    await ctx.play(Indicate(S.lh.sq, { scale: 1.5, runTime: 0.6 }));
  });

  // ================================================================== the HL figure
  const hlP = (ctx) => FIG.hl(ctx.narrow);
  const hlBox = (ctx) => FIG.hlBox(ctx.narrow);
  function hlFigure(ctx) {
    const P = hlP(ctx), f = {};
    f.P = P;
    f.sides = {
      AB: seg(P.A, P.B, { stroke: K.lav }), BC: seg(P.B, P.C, { stroke: K.teal }), CA: seg(P.C, P.A),
      DE: seg(P.D, P.E, { stroke: K.lav }), EF: seg(P.E, P.F, { stroke: K.teal }), FD: seg(P.F, P.D),
    };
    f.names = [vname(ctx, 'A', P.A, P.B, P.C), vname(ctx, 'B', P.B, P.A, P.C), vname(ctx, 'C', P.C, P.A, P.B),
      vname(ctx, 'D', P.D, P.E, P.F), vname(ctx, 'E', P.E, P.D, P.F), vname(ctx, 'F', P.F, P.D, P.E)];
    f.sq = [square(ctx, P.C, P.A, P.B), square(ctx, P.F, P.D, P.E)];
    f.tk = [ticks(ctx, P.A, P.B, 1), ticks(ctx, P.D, P.E, 1), ticks(ctx, P.B, P.C, 2), ticks(ctx, P.E, P.F, 2)];
    return f;
  }
  function hlShowNow(ctx, f) {
    ctx.scene.add(...Object.values(f.sides), ...f.names, ...f.sq, ...f.tk.flatMap((t) => t.mobs));
  }
  const HL_SAY = {
    yes: 'Yes, always. It looks like SSA, since the right angle isn’t between the two sides, but a right angle changes things. Watch.',
    no: 'They must be congruent. It looks like SSA, since the right angle isn’t between the two sides, but a right angle changes things.',
  };
  beat('hl-guess', {
    learn: 'Two right triangles have equal hypotenuses (H) and a pair of equal legs (L). Must they be congruent? Tap Yes, always or Not always.',
    teach: 'Tap Yes, always or Not always below.',
    ask: 'If two right triangles have equal hypotenuses and one pair of equal legs, must they be congruent?',
    answer: 'Yes, always. It looks like SSA, but the angle known is a right angle, which leaves only one way for the triangle to close.',
  }, async (ctx) => {
    await wipe(ctx);
    S.lh = null; S.tag = null;
    tints(ctx, [['hypotenuses', K.lav, 'text'], ['legs', K.teal, 'text']]);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'Not always' }]));
    frameNow(ctx, hlBox(ctx), ins(tagIns(ctx), { bottom: w.inset().bottom }));
    await ctx.play(setTag(ctx, 'HL?'));
    const f = (S.hl = hlFigure(ctx));
    await ctx.play(drawSides([f.sides.CA, f.sides.FD, f.sides.BC, f.sides.EF, f.sides.AB, f.sides.DE]));
    await ctx.play(AnimGroup([writeAll(f.names), ...f.sq.map((m) => Create(m, { runTime: 0.4 }))]));
    await ctx.play(LaggedStart([showAll(f.tk.slice(0, 2)), showAll(f.tk.slice(2))], { lagRatio: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(HL_SAY[g] || HL_SAY.yes, 'Yes, always.');
    await ctx.play(w.reveal('yes'));
    // the right angles: the one difference from SSA
    await ctx.play(AnimGroup(f.sq.map((m) => E.ShowPassingFlash(m, { color: K.white, strokeWidth: 4, runTime: 1 }))));
    await ctx.wait(0.4);
  });

  // ================================================================== right-case: the swing with a right angle
  const RC = FIG.RC;
  beat('right-case', {
    learn: 'With a right angle at A, hypotenuse BC lands on the ray once, however long it is. Its other crossing is below A, off the angle.',
    teach: 'A right angle leaves one spot.',
    ask: 'With a right angle at A, AB = 5 and BC = 5.8, how many triangles can BC close?',
    answer: 'One: BC is now the hypotenuse, and its swing around B meets the ray up from A only once; its other crossing is on the opposite ray below A, which is not part of the angle.',
  }, async (ctx) => {
    await wipe(ctx);
    S.hl = null; S.opts = null; S.tag = null;
    tints(ctx, [['BC', K.lav], ['hypotenuse', K.lav, 'text']]);
    ctx.say();
    frameNow(ctx, FIG.rcBox, tagIns(ctx));
    await ctx.play(setTag(ctx, 'HL?'));
    const ui = ctx.uiScale, sz = ctx.narrow ? 16 : 18;
    // r: the length of BC; deg: its heading from B
    const o = (S.rc = { r: RC.bc, deg: RC.from });
    const up = polar(RC.A, RC.up, 90), dn = polar(RC.A, 3.4, -90);
    const m = {
      up: seg(RC.A, up, { z: 5 }), head: W.chevron(up, [0, 1], { stroke: K.white, width: 2, z: 5 }),
      down: seg(RC.A, dn, { stroke: K.muted, width: 1.5, z: 4, style: { dash: '6 5' } }),
      ab: seg(RC.A, RC.B, { stroke: K.teal, z: 6 }), sq: square(ctx, RC.A, RC.B, up),
      dots: [new E.Dot(RC.A, { r: 4, z: 13 }), new E.Dot(RC.B, { r: 4, z: 13 })],
      nA: tex('A', RC.A, { dx: -14 * ui, dy: 12 * ui, size: sz }), nB: tex('B', RC.B, { dx: 12 * ui, dy: 12 * ui, size: sz }),
      five: sideWord(ctx, '5', RC.A, RC.B, { side: -1, size: sz - 1 }),
    };
    // the gray arc of the spots BC's end has swept, from RC.from to hs.to
    const hs = { from: RC.from, to: RC.from };
    const arcPts = () => { const n = 48, out = []; for (let i = 0; i <= n; i++) out.push(polar(RC.B, o.r, hs.from + (hs.to - hs.from) * i / n)); return out; };
    m.swing = new PathMob(arcPts(), { stroke: K.muted, width: 1.5, z: 4 });
    m.swing.addUpdater((mm) => { mm.pts = arcPts(); });
    const end = () => polar(RC.B, o.r, o.deg);
    m.bc = seg(RC.B, end, { stroke: K.lav, z: 6 });
    m.bcW = sideWord(ctx, '', RC.B, end, { side: -1, px: 30, size: sz - 1, color: K.lav });
    m.bcW.addUpdater((mm) => mm.setContent(`BC = ${CH6.fmt(Math.round(o.r * 10) / 10)}`));
    // where the swing meets the line through A: up (blue, on the angle) and down (gray, off it)
    const h = () => Math.sqrt(Math.max(0, o.r * o.r - 25));
    const hit = (s) => [0, s * h()];
    const topDeg = () => 180 - Math.asin(h() / o.r) / FIG.RAD, lowDeg = () => 360 - topDeg();
    const past = 3.5; // how far past the lower crossing the arc runs, in degrees
    m.top = new E.Dot(hit(1), { r: 5, z: 13, style: { fill: K.truth, stroke: 'none', width: 0 } });
    m.top.addUpdater((mm) => { mm.p = hit(1); });
    m.low = new E.Dot(hit(-1), { r: 5, z: 13, style: { fill: 'none', stroke: K.muted, width: 1.5 } });
    m.low.addUpdater((mm) => { mm.p = hit(-1); });
    m.fill = poly([RC.A, RC.B, () => hit(1)], { stroke: 'none', width: 0, z: 3, style: { fill: K.white, fillOpacity: 0.1 } });
    // the landing is BC's end C, named in blue at its dot
    m.nC = tex('C', () => hit(1), { dx: -14 * ui, dy: -4 * ui, size: sz, color: K.truth });
    S.rcm = m;
    await ctx.play(AnimGroup([FadeIn(m.dots, { runTime: 0.3 }), Write(m.nA, { runTime: 0.4 }), Write(m.nB, { runTime: 0.4 }), Create(m.ab, { runTime: 0.6 }), Write(m.five, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(m.up, { runTime: 0.7 }), FadeIn(m.head, { runTime: 0.4 }), Create(m.sq, { runTime: 0.4 })]));
    ctx.scene.add(m.swing, m.bc);
    // the swing: BC sweeps down from 118° and lands on the ray once
    const land = topDeg();
    await ctx.play(AnimGroup([Write(m.bcW, { runTime: 0.4 }), E.tween(o, { deg: land }, { runTime: 1.4 }), E.tween(hs, { to: land }, { runTime: 1.4 })]));
    await ctx.play(AnimGroup([FadeIn(m.top, { runTime: 0.3 }), Write(m.nC, { runTime: 0.4 }), FadeIn(m.fill, { runTime: 0.4 })]));
    // on past A: the other crossing is on the dashed ray below A
    const far = lowDeg() + past;
    await ctx.play(AnimGroup([Create(m.down, { runTime: 0.6 }), E.tween(o, { deg: far }, { runTime: 1.2 }), E.tween(hs, { to: far }, { runTime: 1.2 })]));
    await ctx.play(FadeIn(m.low, { runTime: 0.3 }));
    await ctx.play(E.tween(o, { deg: land }, { runTime: 0.9 }));
    // any length longer than AB: still one spot on the angle; the arc keeps reaching both crossings
    const keep = () => { o.deg = topDeg(); hs.to = lowDeg() + past; };
    m.bc.addUpdater(keep);
    await ctx.play(E.tween(o, { r: RC.long }, { runTime: 1.2 }));
    await ctx.play(E.tween(o, { r: RC.short }, { runTime: 1.4 }));
    await ctx.play(E.tween(o, { r: RC.bc }, { runTime: 0.8 }));
  });

  // ================================================================== hl-need: what the proof needs
  // rebuild the HL figure (without its question) after the right case
  async function hlBack(ctx, i) {
    await wipe(ctx);
    S.rc = null; S.rcm = null; S.tag = null;
    frameNow(ctx, hlBox(ctx), i);
    const f = (S.hl = hlFigure(ctx));
    hlShowNow(ctx, f);
    const ms = [...Object.values(f.sides), ...f.names, ...f.sq, ...f.tk.flatMap((t) => t.mobs)];
    ctx.scene.remove(...ms);
    await ctx.play(FadeIn(ms, { runTime: 0.6 }));
    return f;
  }
  beat('hl-need', {
    learn: `To prove it, use a rule we know. This looks like SSA, which fails. SAS would need ${nb('AC = DF')}, and we don’t know that.`,
    teach: 'SAS would need AC = DF: unknown.',
    ask: 'Why can’t we prove the right triangles congruent with SAS, ASA or SSS right away?',
    answer: 'We know a hypotenuse, a leg and a right angle that is not between them, the shape of SSA. SAS would need the other legs AC and DF equal, and we don’t know that.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = await hlBack(ctx, {});
    const P = f.P, sz = ctx.narrow ? 15 : 17;
    S.qs = [sideWord(ctx, '?', P.C, P.A, { side: -1, size: sz, color: K.muted, text: true }), sideWord(ctx, '?', P.F, P.D, { side: -1, size: sz, color: K.muted, text: true })];
    await ctx.play(AnimGroup([flashSeg(P.C, P.A), flashSeg(P.F, P.D), ...S.qs.map((m) => Write(m, { runTime: 0.5 }))]));
  });

  // ================================================================== hl-goal: AAS needs one more pair of angles
  beat('hl-goal', {
    learn: `AAS is closer: the right angles and the hypotenuses across from them already match. One more pair, ${nb('∠A = ∠D')}, would finish it.`,
    teach: 'AAS is one pair short: ∠A = ∠D.',
    ask: 'Which rule could finish the proof with just one more fact, and what fact?',
    answer: 'AAS: the right angles ∠C = ∠F and the hypotenuses AB = DE across from them are already known; one more pair of equal angles, such as ∠A = ∠D, would complete it.',
  }, async (ctx) => {
    tints(ctx, [['hypotenuses', K.lav, 'text']]);
    ctx.say();
    const P = S.hl.P;
    await ctx.play(fadeAll(S.qs, 0.3));
    S.qs = null;
    await ctx.play(AnimGroup(S.hl.sq.map((m) => Indicate(m, { scale: 1.6, runTime: 0.6 }))));
    await ctx.play(AnimGroup([flashSeg(P.A, P.B, K.lav), flashSeg(P.D, P.E, K.lav)]));
    // the missing pair: gray arcs with "?" at A and D
    const o = { rpx: ctx.narrow ? 24 : 30, labelGap: ctx.narrow ? 7 : 9, size: ctx.narrow ? 15 : 17, label: '?' };
    S.qA = arc(ctx, P.A, P.B, P.C, K.muted, o);
    S.qD = arc(ctx, P.D, P.E, P.F, K.muted, o);
    await ctx.play(LaggedStart([S.qA.show(), S.qD.show()], { lagRatio: 0.4 }));
    await ctx.wait(0.6);
  });

  // ================================================================== hl-idea
  beat('hl-idea', {
    learn: `How can equal sides give equal angles? ${nb('AB = DE')}, but they sit in separate triangles. What if they were sides of one triangle?`,
    teach: 'What if AB and DE were in one triangle?',
    ask: 'If the two equal hypotenuses were two sides of one triangle, what would we know about that triangle?',
    answer: 'It would be isosceles, so the angles opposite the equal sides would be equal (the Isosceles Triangle Theorem).',
  }, async (ctx) => {
    tints(ctx, segs(['AB', 'DE'], K.lav));
    ctx.say();
    const P = S.hl.P;
    await ctx.play(AnimGroup([flashSeg(P.A, P.B, K.lav), ...S.hl.tk.slice(0, 2).map((t) => Indicate(t.mobs, { scale: 1.6, runTime: 0.7 }))]));
    await ctx.play(flashSeg(P.D, P.E, K.lav));
    await ctx.wait(1.2);
  });

  // ================================================================== hl-copy: a copy of △ABC flips over against EF
  beat('hl-copy', {
    learn: 'Equal sides face equal angles (Isosceles Triangle Theorem). So picture a copy of △ABC flipped so BC lies on EF: its hypotenuse meets DE at E.',
    teach: 'Flip a copy of △ABC: BC on EF.',
    ask: 'How can we bring the two equal hypotenuses into one triangle?',
    answer: 'Picture a copy of △ABC flipped over so its leg BC lies on the equal leg EF. The copy’s hypotenuse and DE would then meet at E, two equal sides of one triangle, where the Isosceles Triangle Theorem gives equal angles. This is only a picture so far: the proof still has to build it.',
  }, async (ctx) => {
    tints(ctx, [...segs(['BC', 'EF'], K.teal), ['DE', K.lav]]);
    ctx.say();
    await ctx.play(AnimGroup([S.qA.hide(), S.qD.hide()]));
    S.qA = null; S.qD = null;
    const P = S.hl.P, t = { s: 0 };
    await ctx.play(AnimGroup([flashSeg(P.B, P.C, K.teal), flashSeg(P.E, P.F, K.teal)]));
    const V = (a, b) => () => FIG.lerp(P[a], P[b], t.s);
    S.ghost = poly([V('A', 'G'), V('B', 'E'), V('C', 'F')], { stroke: K.muted, width: 2, z: 8, style: { dash: '7 5' } });
    await ctx.play(Create(S.ghost, { runTime: 0.6 }));
    await ctx.play(E.tween(t, { s: 1 }, { runTime: 1.8 }));
    // the copy's hypotenuse and DE meet at E
    await ctx.play(AnimGroup([flashSeg(P.G, P.E), flashSeg(P.D, P.E, K.lav)]));
  });

  // ================================================================== hl-proof-1: the construction
  beat('hl-proof-1', {
    learn: `A proof can’t just move a triangle, so build the spot: extend DF past F to G with ${nb('FG = AC')} (Ruler Postulate). Draw GE.`,
    teach: 'Extend DF to G: FG = AC. Draw GE.',
    ask: 'How is point G chosen, and why may we choose it?',
    answer: 'Mark G on DF extended past F, at distance AC from F: the Ruler Postulate gives exactly one such point. Then draw GE. A proof can’t simply move a triangle, so it builds the spot where the flipped copy’s corner would be.',
  }, async (ctx) => {
    tints(ctx, segs(['FG', 'AC'], K.teal));
    ctx.say();
    const P = S.hl.P, ui = ctx.uiScale;
    // the real segment FG draws as the pictured copy fades
    S.fg = seg(P.F, P.G, { z: 6 });
    S.gDot = new E.Dot(P.G, { r: 4, z: 13 });
    S.nG = tex('G', P.G, { dy: 18 * ui, size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([Create(S.fg, { runTime: 0.9 }), fadeAll([S.ghost], 0.9)]));
    S.ghost = null;
    await ctx.play(AnimGroup([FadeIn(S.gDot, { runTime: 0.3 }), Write(S.nG, { runTime: 0.4 })]));
    S.tk3 = [ticks(ctx, P.C, P.A, 3), ticks(ctx, P.F, P.G, 3)];
    await ctx.play(AnimGroup([E.Transform([S.hl.sides.CA, S.fg], { stroke: K.teal }, { runTime: 0.5 }), showAll(S.tk3)]));
    S.ge = seg(P.G, P.E, { stroke: K.muted, z: 6 });
    await ctx.play(Create(S.ge, { runTime: 0.8 }));
  });

  // ================================================================== hl-right-g: ∠GFE is a right angle too (linear pair)
  const GFE0 = `${M('GFE')} + ${M('DFE')} = 180^{\\circ}`;
  beat('hl-right-g', {
    learn: `∠GFE and ∠DFE form a linear pair, so they add to 180°: ${nb('∡GFE = 180° − 90° = 90°')}, a right angle too.`,
    teach: 'Linear pair: ∡GFE = 180° − 90° = 90°.',
    ask: 'Why is ∠GFE a right angle?',
    answer: '∠GFE and ∠DFE form a linear pair, so they are supplementary (Linear Pair Theorem): ∡GFE + ∡DFE = 180°. ∠DFE is a right angle, so ∡GFE = 180° − 90° = 90°.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const P = S.hl.P;
    await ctx.play(frame(ctx, hlBox(ctx), wordsIns(ctx, 1), 0.6));
    // the line through D, F and G, and the right angle already at F
    await ctx.play(AnimGroup([flashSeg(P.D, P.G), Indicate(S.hl.sq[1], { scale: 1.6, runTime: 0.8 })]));
    S.rg = topWords(ctx, GFE0, { row: 0 });
    await ctx.play(Write(S.rg, { runTime: 0.7 }));
    // ∡DFE is 90°: it gives way to 90°
    const to = sameLeft(ctx, S.rg, `${M('GFE')} + 90^{\\circ} = 180^{\\circ}`, 0);
    await ctx.play(TransformMatchingTex(S.rg, to, { key: [['\\measuredangle DFE', null], [null, '90^{\\circ}']], runTime: 1.2 }));
    S.rg = to;
    await ctx.wait(0.3);
    const done = topWords(ctx, `${M('GFE')} = 90^{\\circ}`, { row: 0 });
    await ctx.play(AnimGroup([FadeOut(S.rg, { runTime: 0.4 }), Write(done, { runTime: 0.6 })]));
    S.rg = done;
    S.sqG = square(ctx, P.F, P.G, P.E);
    await ctx.play(Create(S.sqG, { runTime: 0.5 }));
    await ctx.play(Indicate(S.sqG, { scale: 1.6, runTime: 0.6 }));
  });

  // ================================================================== hl-proof-2: △ABC ≅ △GEF by SAS
  const HL2_SAY = {
    sas: `SAS: two legs and the right angle between them. So △ABC ≅ △GEF, and their hypotenuses match too: ${nb('GE = AB')}.`,
    asa: `ASA needs two pairs of angles; we know only the right angles, between two pairs of legs. That’s SAS, so ${nb('GE = AB')}.`,
    sss: `SSS needs ${nb('GE = AB')}, which we don’t know yet. Two legs and the right angle between them: SAS, so ${nb('GE = AB')}.`,
  };
  beat('hl-proof-2', {
    learn: 'Is △GEF really a copy of △ABC? Two pairs of legs match, with right angles between. Tap SAS, ASA or SSS.',
    teach: 'Tap SAS, ASA or SSS below.',
    ask: 'In △ABC and △GEF, AC = GF, BC = EF, and ∠C and ∠EFG are right angles. Is △GEF really a copy of △ABC, and by which postulate?',
    answer: 'Yes, by SAS: the two legs and the right angle between them. So △ABC ≅ △GEF, and the hypotenuses correspond: GE = AB.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const P = S.hl.P;
    await ctx.play(fadeAll([S.rg], 0.3));
    S.rg = null;
    S.gef = poly([P.G, P.E, P.F], { stroke: K.white, width: 3.5, z: 4, style: { strokeOpacity: 0.35 } });
    await ctx.play(Create(S.gef, { runTime: 0.8 }));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'SAS' }, { id: 'asa', text: 'ASA' }, { id: 'sss', text: 'SSS' }]));
    await ctx.play(frame(ctx, hlBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    tints(ctx, segs(['GE', 'AB'], K.lav));
    ctx.say(HL2_SAY[g] || HL2_SAY.sas, 'SAS: so GE = AB.');
    await ctx.play(w.reveal('sas'));
    S.tkGE = ticks(ctx, P.G, P.E, 1);
    await ctx.play(AnimGroup([E.Transform(S.ge, { stroke: K.lav }, { runTime: 0.6 }), S.tkGE.show(), flashSeg(P.A, P.B, K.lav)]));
  });

  // ================================================================== hl-ge-de: GE = DE (moving equation)
  const lavT = (s) => col(K.lav, s);
  beat('hl-ge-de', {
    learn: 'GE = AB, and AB = DE was given. Put GE in place of AB: GE = DE. These two sides meet at E, in one triangle: △DEG.',
    teach: 'GE = AB and AB = DE, so GE = DE.',
    ask: 'Why is GE = DE?',
    answer: 'GE = AB (corresponding sides of △ABC ≅ △GEF) and AB = DE (given), so GE = DE (substitution, or the transitive property).',
  }, async (ctx) => {
    tints(ctx, segs(['GE', 'AB', 'DE'], K.lav));
    ctx.say();
    const rows = 2;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, hlBox(ctx), wordsIns(ctx, rows), 0.6)]));
    S.opts = null;
    S.r1 = topWords(ctx, `${lavT('GE')} = ${lavT('AB')}`, { row: 0 });
    S.r2 = topWords(ctx, `${lavT('AB')} = ${lavT('DE')}`, { row: 1 });
    await ctx.play(LaggedStart([Write(S.r1, { runTime: 0.5 }), Write(S.r2, { runTime: 0.5 })], { lagRatio: 0.6 }));
    const to = sameLeft(ctx, S.r2, `${lavT('GE')} = ${lavT('DE')}`, 1);
    await ctx.play(TransformMatchingTex(S.r2, to, { extra: [S.r1], key: [['AB', null], [null, 'GE']], runTime: 1.3 }));
    S.r2 = to;
    const P = S.hl.P;
    await ctx.play(AnimGroup([flashSeg(P.G, P.E, K.lav), flashSeg(P.D, P.E, K.lav)]));
    // the triangle the two equal sides belong to
    S.deg = poly([P.D, P.E, P.G], { stroke: K.white, width: 4, z: 4, style: { strokeOpacity: 0.3 } });
    await ctx.play(AnimGroup([fadeAll([S.gef], 0.3), Create(S.deg, { runTime: 0.9 })]));
    S.gef = null;
  });

  // ================================================================== hl-proof-3: isosceles △DEG
  beat('hl-proof-3', {
    learn: '△DEG has two equal sides, GE and DE. By the Isosceles Triangle Theorem, the angles across from them are equal: ∡G = ∡D.',
    teach: 'Isosceles △DEG: ∡G = ∡D.',
    ask: 'Why is ∡G = ∡D?',
    answer: 'In △DEG, GE = DE, so the angles opposite those sides, ∠D and ∠G, are equal (the Isosceles Triangle Theorem).',
  }, async (ctx) => {
    tints(ctx, [...segs(['GE', 'DE'], K.lav), ...ang(['G', 'D'], K.gold)]);
    ctx.say();
    const P = S.hl.P;
    await ctx.play(Indicate(S.deg, { scale: 1, runTime: 0.6 }));
    const o = { rpx: ctx.narrow ? 24 : 30, fill: 0.2 };
    S.aG = arc(ctx, P.G, P.D, P.E, K.gold, o);
    S.aD = arc(ctx, P.D, P.E, P.G, K.gold, o);
    await ctx.play(AnimGroup([S.aG.show(), S.aD.show()]));
    // "GE = DE" moves up into the first row; the second row takes the new fact
    const old = S.r1, up = topWords(ctx, `${lavT('GE')} = ${lavT('DE')}`, { row: 0 });
    await ctx.play(AnimGroup([fadeAll([old], 0.3), TransformMatchingTex(S.r2, up, { runTime: 0.8 })]));
    S.r1 = up;
    S.r2 = topWords(ctx, col(K.gold, `${M('G')} = ${M('D')}`), { row: 1 });
    await ctx.play(Write(S.r2, { runTime: 0.6 }));
    await ctx.play(AnimGroup([S.aG.flash(), S.aD.flash()]));
  });

  // ================================================================== hl-proof-4: ∡A = ∡G, so ∡A = ∡D
  beat('hl-proof-4', {
    learn: `And △ABC ≅ △GEF, so ${nb('∡A = ∡G')}: they are corresponding angles. With ${nb('∡G = ∡D')}, put ∡A in place of ∡G: ${nb('∡A = ∡D')}.`,
    teach: '∡A = ∡G and ∡G = ∡D, so ∡A = ∡D.',
    ask: 'Why is ∡A = ∡D?',
    answer: '∡A = ∡G, because they are corresponding angles of △ABC ≅ △GEF. And ∡G = ∡D (isosceles △DEG). Putting ∡A in place of ∡G gives ∡A = ∡D.',
  }, async (ctx) => {
    tints(ctx, [...angT('A', K.gold), ...angT('G', K.gold), ...angT('D', K.gold)]);
    ctx.say();
    const P = S.hl.P, o = { rpx: ctx.narrow ? 24 : 30, fill: 0.2 };
    S.aA = arc(ctx, P.A, P.B, P.C, K.gold, o);
    await ctx.play(S.aA.show());
    // a copy of ∠A flips over with the triangle and lands on ∠G
    const t = { s: 0 };
    const V = (a, b) => () => FIG.lerp(P[a], P[b], t.s);
    const fly = arc(ctx, V('A', 'G'), V('B', 'E'), V('C', 'F'), K.gold, merge(o, { fill: 0.4, z: 13 }));
    await ctx.play(fly.show({ runTime: 0.3 }));
    await ctx.play(E.tween(t, { s: 1 }, { runTime: 1.5 }));
    await ctx.play(AnimGroup([fly.hide(), S.aG.flash()]));
    const old = S.r1;
    S.r1 = topWords(ctx, col(K.gold, `${M('A')} = ${M('G')}`), { row: 0 });
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.r1, { runTime: 0.5 })]));
    // ∡G in the second row gives way to ∡A, flying down from the first
    const to = sameLeft(ctx, S.r2, col(K.gold, `${M('A')} = ${M('D')}`), 1);
    await ctx.play(TransformMatchingTex(S.r2, to, { extra: [S.r1], key: [['\\measuredangle G', null], [null, '\\measuredangle A']], runTime: 1.3 }));
    S.r2 = to;
    await ctx.play(AnimGroup([S.aA.flash(), S.aD.flash()]));
  });

  // ================================================================== hl-aas: AAS finishes it
  beat('hl-aas', {
    learn: `Now AAS: ∠A = ∠D, the right angles at C and F, and AB = DE across from the right angles. So ${nb('△ABC ≅ △DEF')}.`,
    teach: 'AAS: △ABC ≅ △DEF.',
    ask: 'Which three pairs of parts give AAS here?',
    answer: 'The angles ∠A = ∠D, the right angles ∠C = ∠F, and the hypotenuses AB = DE, which lie across from the right angles. AAS proves △ABC ≅ △DEF.',
  }, async (ctx) => {
    tints(ctx, [...ang(['A', 'D'], K.gold), ...segs(['AB', 'DE'], K.lav)]);
    ctx.say();
    const P = S.hl.P;
    // the three pairs, one after another: the gold angles, the right angles, the hypotenuses across from them
    await ctx.play(AnimGroup([S.aA.flash(), S.aD.flash()]));
    await ctx.play(AnimGroup(S.hl.sq.map((m) => Indicate(m, { scale: 1.6, runTime: 0.6 }))));
    await ctx.play(AnimGroup([flashSeg(P.A, P.B, K.lav), flashSeg(P.D, P.E, K.lav)]));
    const old = S.r1;
    S.r1 = topWords(ctx, '\\triangle ABC \\cong \\triangle DEF', { row: 0 });
    await ctx.play(AnimGroup([fadeAll([old], 0.3), Write(S.r1, { runTime: 0.6 })]));
    await ctx.play(Indicate(S.r1, { scale: 1.1, runTime: 0.6 }));
  });

  // ================================================================== hl-name
  const HL_THM = { name: 'HL Congruence Theorem', text: 'If two right triangles have equal hypotenuses and one pair of equal legs, the triangles are congruent.' };
  beat('hl-name', {
    learn: 'So a hypotenuse and a leg are enough, but only in right triangles. This is the HL Congruence Theorem: H for hypotenuse, L for leg.',
    teach: 'The HL Congruence Theorem.',
    ask: 'State the HL Congruence Theorem. Which triangles does it apply to?',
    answer: 'If two right triangles have equal hypotenuses and one pair of equal legs, the triangles are congruent. It applies only to right triangles.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const P = S.hl.P;
    await ctx.play(fadeAll([S.r1, S.r2, S.deg, S.aG, S.aG && S.aG.parts && S.aG.parts.wedge, S.aD && S.aD.parts && S.aD.parts.wedge, S.aD, S.aA && S.aA.parts && S.aA.parts.wedge, S.aA, S.ge, S.tkGE && S.tkGE.mobs, S.fg, S.tk3 && S.tk3.flatMap((t) => t.mobs), S.gDot, S.nG, S.sqG], 0.5));
    S.hl.sides.CA.set({ stroke: K.white });
    S.r1 = null; S.r2 = null; S.deg = null; S.aG = null; S.aD = null; S.aA = null; S.ge = null; S.tkGE = null; S.fg = null; S.tk3 = null; S.gDot = null; S.nG = null; S.sqG = null;
    const card = (S.card = CH6.card(ctx, HL_THM));
    await ctx.play(AnimGroup([frame(ctx, hlBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(AnimGroup([card.flash(), flashSeg(P.A, P.B, K.lav), flashSeg(P.D, P.E, K.lav), flashSeg(P.B, P.C, K.teal), flashSeg(P.E, P.F, K.teal)]));
  });

  // ================================================================== five-setup: five equal parts
  const fiveL = (ctx) => FIG.fiveLayout(ctx.narrow);
  const fiveIns = (ctx) => (ctx.narrow ? wordsIns(ctx, 1) : {});
  beat('five-setup', {
    learn: '△ABC has sides 5.4, 3.6, 2.4 cm; △DEF, 8.1, 5.4, 3.6 cm. Their angles match (about 21°, 32°, 127°), as do two pairs of sides.',
    teach: 'Five pairs of equal parts.',
    ask: 'Which parts of △ABC and △DEF are equal?',
    answer: 'All three pairs of angles (about 21°, 32° and 127°) and two pairs of sides: AB = DF = 5.4 cm and AC = EF = 3.6 cm.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.hl = null; S.r1 = null; S.r2 = null; S.aA = null; S.aD = null; S.aG = null;
    tints(ctx, [['21°', K.gold], ['32°', K.pink], ['127°', K.peri]]);
    ctx.say();
    const L = fiveL(ctx), A = L.P1, D = L.P2;
    frameNow(ctx, L.box, fiveIns(ctx));
    const sz = ctx.narrow ? 13 : 15, ui = ctx.uiScale;
    const f = (S.five = { L });
    f.sides = [...sides3(A), ...sides3(D)];
    f.names = [...Object.values(names3(ctx, A, 13)), ...Object.values(names3(ctx, D, 13))];
    const g1 = [(A.A[0] + A.B[0] + A.C[0]) / 3, (A.A[1] + A.B[1] + A.C[1]) / 3], g2 = [(D.D[0] + D.E[0] + D.F[0]) / 3, (D.D[1] + D.E[1] + D.F[1]) / 3];
    const out = (p, q, g) => { const m = FIG.mid(p, q), c = (q[0] - p[0]) * (g[1] - p[1]) - (q[1] - p[1]) * (g[0] - p[0]); return c > 0 ? -1 : 1; };
    const lenW = (s, p, q, g, px = 21) => sideWord(ctx, s, p, q, { side: out(p, q, g), size: sz, color: K.muted, px, text: true });
    f.lens = [lenW('5.4', A.A, A.B, g1), lenW('3.6', A.A, A.C, g1, 19), lenW('2.4', A.C, A.B, g1, 19),
      lenW('8.1', D.D, D.E, g2), lenW('5.4', D.D, D.F, g2), lenW('3.6', D.F, D.E, g2)];
    const o = (r) => ({ rpx: (ctx.narrow ? 0.85 : 1) * r, labelGap: 6, size: sz, fill: 0.15 });
    // on a phone the triangles are small: the angle sizes go in one row at the top instead of beside the arcs
    const lb = (t) => (ctx.narrow ? '' : t);
    f.arcs = [
      arc(ctx, A.A, A.B, A.C, K.gold, merge(o(48), { label: lb('21^{\\circ}'), labelColor: K.gold })), arc(ctx, D.D, D.E, D.F, K.gold, merge(o(48), { label: lb('21^{\\circ}'), labelColor: K.gold })),
      arc(ctx, A.B, A.C, A.A, K.pink, merge(o(34), { label: lb('32^{\\circ}'), labelColor: K.pink })), arc(ctx, D.E, D.F, D.D, K.pink, merge(o(34), { label: lb('32^{\\circ}'), labelColor: K.pink })),
      arc(ctx, A.C, A.A, A.B, K.peri, merge(o(16), { label: lb('127^{\\circ}'), labelColor: K.peri, labelGap: 12 })), arc(ctx, D.F, D.D, D.E, K.peri, merge(o(20), { label: lb('127^{\\circ}'), labelColor: K.peri, labelGap: 26 })),
    ];
    f.tk = [ticks(ctx, A.A, A.B, 1), ticks(ctx, D.D, D.F, 1), ticks(ctx, A.A, A.C, 2), ticks(ctx, D.F, D.E, 2)];
    void ui;
    await ctx.play(drawSides(f.sides));
    await ctx.play(AnimGroup([writeAll(f.names), writeAll(f.lens)]));
    f.row = ctx.narrow ? topWords(ctx, `\\text{Angles in both: } ${col(K.gold, '21^{\\circ}')}, ${col(K.pink, '32^{\\circ}')}, ${col(K.peri, '127^{\\circ}')}`, { row: 0 }) : null;
    await ctx.play(LaggedStart([AnimGroup(f.arcs.slice(0, 2).map((a) => a.show())), AnimGroup(f.arcs.slice(2, 4).map((a) => a.show())), AnimGroup(f.arcs.slice(4).map((a) => a.show()))], { lagRatio: 0.5 }));
    if (f.row) await ctx.play(Write(f.row, { runTime: 0.8 }));
    await ctx.play(LaggedStart([showAll(f.tk.slice(0, 2)), showAll(f.tk.slice(2))], { lagRatio: 0.5 }));
  });

  // ================================================================== five-guess
  const FIVE_SAY = {
    no: 'No: △DEF is 1.5 times as big. AB = DF, but AB is across from ∠C and DF across from ∠E. Equal parts in different places.',
    yes: 'No: △DEF is 1.5 times as big. AB = DF, yet AB is across from ∠C and DF across from ∠E. The parts must correspond.',
  };
  beat('five-guess', {
    learn: 'That’s five pairs of equal parts: three angles and two sides. Must △ABC and △DEF be congruent? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'With five pairs of equal parts (three angles and two sides), must △ABC and △DEF be congruent?',
    answer: 'No: △DEF is 1.5 times as big. The equal sides are not corresponding parts: AB is opposite ∠C, but DF is opposite ∠E.',
  }, async (ctx) => {
    tints(ctx, [...ang(['C'], K.peri), ...ang(['E'], K.pink)]);
    ctx.say();
    const L = S.five.L;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(frame(ctx, L.box, ins(fiveIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(FIVE_SAY[g] || FIVE_SAY.no, 'No: the parts don’t correspond.');
    await ctx.play(w.reveal('no'));
    const A = L.P1, D = L.P2, a = S.five.arcs;
    await ctx.play(AnimGroup([flashSeg(A.A, A.B), a[4].flash()]));
    await ctx.play(AnimGroup([flashSeg(D.D, D.F), a[3].flash()]));
  });

  // ================================================================== the kite IMTN
  const IM = FIG.IMT;
  const imtTop = (ctx) => (ctx.narrow ? 2 : 1);
  const NIT0 = `${M('NIT')} = (x^2 + 10x)^{\\circ}`, ITN0 = `${M('ITN')} = (50 - x^2)^{\\circ}`;
  // the angles' rows: centered, or at the left edges of the rows they rewrite (`like`)
  function imtRows(ctx, a, b, like) {
    const at = (i) => (like ? { left: like[i].left } : {});
    if (ctx.narrow) return [topWords(ctx, col(K.gold, a), merge({ row: 0 }, at(0))), topWords(ctx, col(K.pink, b), merge({ row: 1 }, at(1)))];
    return [topWords(ctx, `${col(K.gold, a)}, \\quad ${col(K.pink, b)}`, merge({ row: 0 }, at(0)))];
  }
  beat('imt-setup', {
    learn: 'Here ∡M = ∡N = 90° and IM = IN. In right △INT, ${\\measuredangle NIT = (x^2 + 10x)^{\\circ}}$ and ${\\measuredangle ITN = (50 - x^2)^{\\circ}}$.',
    teach: 'Right triangles IMT and INT.',
    ask: 'What is given in the figure IMTN?',
    answer: 'IM ⊥ MT and IN ⊥ NT (right angles at M and N), IM = IN, ∡NIT = (x² + 10x)° and ∡ITN = (50 − x²)°.',
  }, async (ctx) => {
    await wipe(ctx);
    S.five = null; S.opts = null;
    tints(ctx, [...segs(['IM', 'IN'], K.teal), ...angT('NIT', K.gold), ...angT('ITN', K.pink)]);
    ctx.say();
    frameNow(ctx, FIG.imtBox, wordsIns(ctx, imtTop(ctx) + 1));
    const f = (S.imt = {});
    f.sides = { IM: seg(IM.I, IM.M, { stroke: K.teal }), MT: seg(IM.M, IM.T), IN: seg(IM.I, IM.N, { stroke: K.teal }), NT: seg(IM.N, IM.T), IT: seg(IM.I, IM.T, { stroke: K.lav }) };
    f.names = [vname(ctx, 'I', IM.I, IM.M, IM.N), vname(ctx, 'T', IM.T, IM.M, IM.N), vname(ctx, 'M', IM.M, IM.I, IM.T), vname(ctx, 'N', IM.N, IM.I, IM.T)];
    f.sq = [square(ctx, IM.M, IM.I, IM.T), square(ctx, IM.N, IM.I, IM.T)];
    f.tk = [ticks(ctx, IM.I, IM.M, 1), ticks(ctx, IM.I, IM.N, 1)];
    const o = { rpx: ctx.narrow ? 26 : 32, fill: 0.2 };
    f.nit = arc(ctx, IM.I, IM.T, IM.N, K.gold, o);
    f.itn = arc(ctx, IM.T, IM.N, IM.I, K.pink, o);
    await ctx.play(drawSides([f.sides.IM, f.sides.MT, f.sides.NT, f.sides.IN]));
    await ctx.play(AnimGroup([writeAll(f.names), ...f.sq.map((m) => Create(m, { runTime: 0.4 })), showAll(f.tk)]));
    await ctx.play(Create(f.sides.IT, { runTime: 0.7 }));
    S.defs = imtRows(ctx, NIT0, ITN0);
    await ctx.play(LaggedStart([AnimGroup([f.nit.show(), Write(S.defs[0], { runTime: 0.7 })]), AnimGroup([f.itn.show(), ...(S.defs[1] ? [Write(S.defs[1], { runTime: 0.7 })] : [])])], { lagRatio: 0.6 }));
  });

  // ================================================================== imt-sum: the acute angles add to 90°
  beat('imt-sum', {
    learn: 'Right Triangle Corollary: the acute angles add to 90°. So ${(x^2 + 10x) + (50 - x^2) = 90}$, and $x^2$ cancels.',
    teach: 'Acute angles add to 90°: 10x + 50 = 90.',
    ask: 'Which equation do the two acute angles of △INT give, and what does it simplify to?',
    answer: '(x² + 10x) + (50 − x²) = 90, by the Right Triangle Corollary. The x² terms cancel: 10x + 50 = 90.',
  }, async (ctx) => {
    // the two expressions keep their angles' colors in the words, as in the row
    tints(ctx, [['x^2 + 10x', K.gold, 'tex'], ['50 - x^2', K.pink, 'tex']]);
    ctx.say();
    const row = imtTop(ctx);
    S.eq = topWords(ctx, `(${col(K.gold, 'x^2 + 10x')}) + (${col(K.pink, '50 - x^2')}) = 90`, { row });
    await ctx.play(AnimGroup([S.imt.nit.flash(), S.imt.itn.flash(), Write(S.eq, { runTime: 0.9 })]));
    await ctx.wait(0.4);
    // the x² terms cancel; what stays keeps its place from the left edge of the line
    const to = sameLeft(ctx, S.eq, `${col(K.gold, '10x')} + ${col(K.pink, '50')} = 90`, row);
    await ctx.play(TransformMatchingTex(S.eq, to, { runTime: 1.4 }));
    S.eq = to;
  });

  // ================================================================== imt-x: x = 4
  beat('imt-x', {
    learn: 'Take 50 from both sides: ${10x = 40}$. Divide both sides by 10: ${x = 4}$.',
    teach: '10x = 40, then x = 4.',
    ask: 'Solve 10x + 50 = 90.',
    answer: 'Subtract 50 from both sides: 10x = 40. Divide both sides by 10: x = 4.',
  }, async (ctx) => {
    tints(ctx, [['10x', K.gold]]);
    ctx.say();
    const row = imtTop(ctx);
    const to = sameLeft(ctx, S.eq, `${col(K.gold, '10x')} = 40`, row);
    await ctx.play(TransformMatchingTex(S.eq, to, { key: [['+', null], [col(K.pink, '50'), null]], runTime: 1.2 }));
    S.eq = to;
    await ctx.wait(0.3);
    // the answer fades in centered: nothing moves between it and the line it replaces
    const x4 = topWords(ctx, 'x = 4', { row });
    await ctx.play(AnimGroup([FadeOut(S.eq, { runTime: 0.4 }), Write(x4, { runTime: 0.6 })]));
    S.eq = x4;
  });

  // ================================================================== imt-sub: x = 4 into both angles
  const NIT4 = `${M('NIT')} = (4^2 + 10 \\cdot 4)^{\\circ}`, ITN4 = `${M('ITN')} = (50 - 4^2)^{\\circ}`;
  beat('imt-sub', {
    learn: 'Put ${x = 4}$ into both angles: ${\\measuredangle NIT = 4^2 + 10 \\cdot 4 = 56^{\\circ}}$ and ${\\measuredangle ITN = 50 - 4^2 = 34^{\\circ}}$.',
    teach: 'Put x = 4 in: ∡NIT = 56°, ∡ITN = 34°.',
    ask: 'With x = 4, find ∡NIT and ∡ITN.',
    answer: '∡NIT = 4² + 10·4 = 16 + 40 = 56° and ∡ITN = 50 − 4² = 50 − 16 = 34°; check: 56 + 34 = 90.',
  }, async (ctx) => {
    tints(ctx, [...angT('NIT', K.gold), ...angT('ITN', K.pink)]);
    ctx.say();
    // each x becomes a 4 that flies up from "x = 4"
    const old = S.defs, sub = imtRows(ctx, NIT4, ITN4, old);
    // one "x = 4" per 4 in the row: each 4 flies from it, in reading order
    const fours = (m) => Array(String(m.content).replace(/\\textcolor\{[^}]*\}/g, '').split('4').length - 1).fill(S.eq);
    await ctx.play(AnimGroup(old.map((m, i) => TransformMatchingTex(m, sub[i], { extra: fours(sub[i]), runTime: 1.3 }))));
    await ctx.wait(0.4);
    // the short final rows are centered: nothing moves between them and the rows they replace
    S.defs = imtRows(ctx, `${M('NIT')} = 56^{\\circ}`, `${M('ITN')} = 34^{\\circ}`);
    await ctx.play(AnimGroup([fadeAll(sub, 0.4), ...S.defs.map((m) => Write(m, { runTime: 0.7 }))]));
    S.imt.nit.set({ label: '56^{\\circ}', labelColor: K.gold, size: ctx.narrow ? 14 : 16, labelGap: 8 });
    S.imt.itn.set({ label: '34^{\\circ}', labelColor: K.pink, size: ctx.narrow ? 14 : 16, labelGap: 8 });
    await ctx.play(AnimGroup([S.imt.nit.flash(), S.imt.itn.flash()]));
  });

  // ================================================================== your-turn: ∡MIN
  const YT_SAY = {
    d112: '112°: △IMT ≅ △INT by HL (shared hypotenuse IT, legs IM = IN), so ∡MIT = 56° too, and 56 + 56 = 112.',
    d56: '56° is only ∡NIT, the lower half. By HL, △IMT ≅ △INT, so the upper half is 56° too: ∡MIN = 112°.',
    d68: '68° doubles ∡ITN, the angle at T. The two halves at I are 56° each, by HL: ∡MIN = 112°.',
    d124: '124° is 180 − 56, but ∠MIN isn’t a supplement of ∠NIT. By HL both halves at I are 56°: ∡MIN = 112°.',
  };
  beat('your-turn', {
    learn: 'Your turn. How big is ∡MIN, the whole angle at I? Tap 56°, 68°, 112° or 124° below.',
    teach: 'Tap 56°, 68°, 112° or 124°.',
    ask: 'In the figure IMTN, how big is ∡MIN?',
    answer: '112°: △IMT ≅ △INT by HL (shared hypotenuse IT, equal legs IM = IN), so ∡MIT = ∡NIT = 56°, and 56 + 56 = 112. The tempting 56° is only the lower half.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = S.imt;
    await ctx.play(fadeAll([S.eq], 0.3));
    S.eq = null;
    // the whole angle at I: a wide gray arc outside the 56° labels, and its question in the row the equation used
    f.min = arc(ctx, IM.I, IM.M, IM.N, K.muted, { rpx: ctx.narrow ? 62 : 78, fill: 0, width: 2, z: 11 });
    f.minRow = topWords(ctx, '\\measuredangle MIN = {?}', { row: imtTop(ctx) });
    const w = (S.opts = options(ctx, [{ id: 'd56', text: '56°' }, { id: 'd68', text: '68°' }, { id: 'd112', text: '112°' }, { id: 'd124', text: '124°' }], { markWrong: true }));
    await ctx.play(AnimGroup([frame(ctx, FIG.imtBox, ins(wordsIns(ctx, imtTop(ctx) + 1), { bottom: w.inset().bottom }), 0.6), f.min.show(), Write(f.minRow, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd112' });
    tints(ctx, g === 'd56' ? ang(['NIT'], K.gold) : g === 'd68' ? ang(['ITN'], K.pink) : g === 'd124' ? ang(['NIT'], K.gold)
      : [...ang(['MIT', 'NIT'], K.gold), ['IT', K.lav], ...segs(['IM', 'IN'], K.teal)]);
    ctx.say(YT_SAY[g] || YT_SAY.d112, '∡MIN = 112°.');
    await ctx.play(w.reveal('d112'));
    const tri = (a, b, c) => poly([a, b, c], { stroke: K.white, width: 4, z: 4, style: { strokeOpacity: 0.35 } });
    const t1 = tri(IM.I, IM.M, IM.T), t2 = tri(IM.I, IM.N, IM.T);
    await ctx.play(AnimGroup([Create(t1, { runTime: 0.6 }), Create(t2, { runTime: 0.6 }), flashSeg(IM.I, IM.T, K.lav)]));
    f.mit = arc(ctx, IM.I, IM.M, IM.T, K.gold, { rpx: ctx.narrow ? 26 : 32, fill: 0.2, label: '56^{\\circ}', labelColor: K.gold, size: ctx.narrow ? 14 : 16, labelGap: 8 });
    await ctx.play(AnimGroup([f.mit.show(), fadeAll([t1, t2], 0.6)]));
    const to = sameLeft(ctx, f.minRow, `\\measuredangle MIN = ${col(K.truth, '112^{\\circ}')}`, imtTop(ctx));
    await ctx.play(AnimGroup([TransformMatchingTex(f.minRow, to, { runTime: 1 }), f.min.flash()]));
    f.minRow = to;
  });

  // ================================================================== resolve: back to the glider
  // the three sets of parts from the start, then the two new ones (blue: the answer to the opening question)
  const RULES = [['SAS', K.white], ['ASA', K.white], ['SSS', K.white], ['AAS', K.truth], ['HL', K.truth]];
  beat('resolve', {
    learn: 'Back to the glider: SAS, ASA or SSS proves its halves congruent. And other sets do work: AAS for any triangles, HL for right ones.',
    teach: 'SAS, ASA, SSS; and now AAS and HL too.',
    ask: 'Which sets of parts prove the two halves of the sail congruent? Are there other sets that prove triangles congruent?',
    answer: 'SAS (AB = AD, ∠1 = ∠2), ASA (∠1 = ∠2, ∠3 = ∠4) or SSS (AB = AD, BC = DC), each with the shared side AC. And yes, there are others: AAS for any triangles, and HL for right triangles.',
  }, async (ctx) => {
    await wipe(ctx);
    S.imt = null; S.defs = null; S.opts = null; S.eq = null;
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, gliderBox(ctx), wordsIns(ctx, 1));
    const g = (S.gl = FIG.glider([0, 0]));
    await ctx.play(LaggedStart(g.all.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.12 }));
    S.glNames = gliderNames(ctx);
    await ctx.play(writeAll(Object.values(S.glNames)));
    // every part the three sets use: AB = AD and BC = DC (ticks), ∠1 = ∠2 (gold) and ∠3 = ∠4 (pink)
    S.tk = [ticks(ctx, GL.A, GL.B, 1), ticks(ctx, GL.A, GL.D, 1), ticks(ctx, GL.B, GL.C, 2), ticks(ctx, GL.D, GL.C, 2)];
    S.ga = { 1: glArc(ctx, 1), 2: glArc(ctx, 2), 3: glArc(ctx, 3), 4: glArc(ctx, 4) };
    await ctx.play(LaggedStart([showAll(S.tk), AnimGroup([S.ga[1].show(), S.ga[2].show()]), AnimGroup([S.ga[3].show(), S.ga[4].show()])], { lagRatio: 0.5 }));
    // the rule names in a row on top; each of the first three lights the parts it uses
    const ui = ctx.uiScale, step = (ctx.narrow ? 58 : 92) * ui, y = ctx.insets.top + 18 * ui;
    S.rules = RULES.map(([t, c], i) => Text(t, { space: 'hud', at: [midX(ctx) + (i - 2) * step, y], size: ctx.narrow ? 16 : 19, color: c, z: 30 }));
    const tk = (a, b) => AnimGroup(S.tk.slice(a, b).map((t) => Indicate(t.mobs, { scale: 1.6, runTime: 0.7 })));
    const arcs = (...ks) => AnimGroup(ks.map((k) => S.ga[k].flash()));
    const lights = [AnimGroup([tk(0, 2), arcs(1, 2)]), arcs(1, 2, 3, 4), tk(0, 4)];
    for (let i = 0; i < 3; i++) await ctx.play(AnimGroup([Write(S.rules[i], { runTime: 0.5 }), lights[i], flashSeg(GL.A, GL.C)]));
    await ctx.play(LaggedStart(S.rules.slice(3).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.rules.slice(3).map((m) => Indicate(m, { scale: 1.2, runTime: 0.8 }))));
  });

  // ================================================================== takeaway
  const KEEP = [
    'AAS Congruence Theorem: two angles and the side opposite one of them prove triangles congruent. Like SAS, ASA and SSS, it works for any triangles.',
    'HL Congruence Theorem: the hypotenuse and a leg prove right triangles congruent, and only right triangles.',
    'Not enough: AAA. Three pairs of equal angles fix the shape, not the size.',
    'Not enough: SSA. The side across from the angle can land in two places.',
    'Equal parts must correspond: five equal pairs in different places don’t prove it.',
  ];
  beat('takeaway', {
    learn: 'What to keep: SAS, ASA, SSS and AAS prove any triangles congruent, and HL proves right triangles congruent. AAA and SSA don’t.',
    teach: 'Five ways that work; two that don’t.',
    ask: 'Which sets of three parts prove triangles congruent, and which don’t?',
    answer: 'SAS, ASA, SSS and AAS for any triangles; HL (hypotenuse and leg) for right triangles. AAA and SSA do not, and the equal parts must correspond.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    // the marks go, and the glider flies off
    if (S.gl && !ctx.rebuilding) {
      await ctx.play(fadeAll([Object.values(S.ga || {}).flatMap((a) => [a, a.parts && a.parts.wedge, a.parts && a.parts.label]), Object.values(S.glNames || {}), (S.tk || []).map((t) => t.mobs), S.rules, S.tag], 0.4));
      await ctx.play(E.Shift(S.gl.all, [ctx.narrow ? 6 : 10, 1.2], { runTime: 1.6 }));
    }
    await wipe(ctx, 0.4);
    S.gl = null; S.tag = null; S.ga = {}; S.glNames = null; S.tk = null; S.rules = null;
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: a René Magritte painting of a half-open window, sky on the glass and darkness behind. Its frames are four-sided figures.',
    teach: 'Next chapter: Quadrilaterals.',
    ask: 'What shape are the frames of the window’s two panes?',
    answer: 'Four-sided figures: quadrilaterals, the subject of the next chapter.',
  }, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    ctx.say();
    frameNow(ctx, FIG.windowBox(ctx.narrow));
    const wdw = (S.win = FIG.window());
    await ctx.play(LaggedStart([wdw.opening, ...wdw.frames, ...wdw.inner].map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(wdw.clouds.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    for (const fr of wdw.frames) await ctx.play(Indicate(fr, { scale: 1, runTime: 0.6 }));
    await ctx.play(LaggedStart(wdw.frames.map((fr) => flashSeg(fr.pts[0], fr.pts[1])), { lagRatio: 0.4 }));
  });

  root.LESSON = { title: 'Two More Ways to Prove Triangles Congruent', beats };
})(window);
