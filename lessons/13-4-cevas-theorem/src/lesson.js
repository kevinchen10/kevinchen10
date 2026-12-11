// "Ceva's Theorem": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and
// before each proof trick (the parallels through B and C, the extra cevian AY′) a beat on what we need and a beat that
// poses the idea. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (euclid-known) resets it, so replaying the beats up to any step
// always rebuilds the same picture.
// Colors, one per quantity: gold side AB's pieces and the ratio AX/XB, pink side BC's and BY/YC, lavender side CA's and
// CZ/ZA (PE/EO, OR/RI and IA/AP in the your turn); teal the live product. Triangles, cevians, points, names, marks and
// length labels white; the gap between missing cevians, the parallels and the earlier figures gray. The learner's guess
// yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Transform, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { mid, dist, lerp, tc, rm, heading } = FIG;
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  // Every beat lasts at least MIN_BEAT seconds of animation time: on a phone, a tap on Continue that comes too soon
  // after the one that started the beat reads as a double tap and is ignored.
  const MIN_BEAT = 1.5;
  // letter fractions in captions are set upright, like the point names and the equation lines: \tfrac{AX}{XB} becomes
  // \tfrac{\mathrm{AX}}{\mathrm{XB}} (number fractions such as \tfrac42 are left alone)
  const up = (s) => (typeof s === 'string' ? s.replace(/\\tfrac\{([A-Za-z']+)\}\{([A-Za-z']+)\}/g, (_, a, b) => `\\tfrac{\\mathrm{${a}}}{\\mathrm{${b}}}`) : s);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: up(guide.learn) }), run: async (ctx) => {
    const t0 = performance.now();
    await run(ctx);
    if (ctx.rebuilding) return;
    const spent = (performance.now() - t0) / 1000 / (ctx.scene.timeScale || 1);
    if (spent < MIN_BEAT) await ctx.wait(MIN_BEAT - spent);
  } });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const merge = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const at0 = (p) => (typeof p === 'function' ? p() : p);
  const fn = (p) => (typeof p === 'function' ? p : () => p);
  const lw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const say = (ctx, learn, teach) => { try { ctx.say(up(learn), teach); } catch (e) { /* the beat changed */ } };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAnim = (mobs, runTime = 0.6) => { const list = live(mobs); return list.length ? FadeOut(list, { runTime }) : null; };
  const group = (anims) => AnimGroup(anims.filter(Boolean));
  const kill = (...ms) => { const l = live(ms); if (l.length) l[0].scene.remove(...l); };
  const segFlash = (p, q, color = K.white, runTime = 0.8) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a tween of a point held in S[key]
  const tweenS = (key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = S[key].slice(); },
      update: (a) => { S[key] = lerp(from, to, a); },
      finish: () => { S[key] = to.slice(); },
    });
  };

  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(name.replace(/^([A-Za-z]+)('*)$/, (_, a, p) => `\\mathrm{${a}}${p}`), { at: P, size, color: o.nameColor || K.white, z: 17 });
      lab.addUpdater(() => {
        const d = at0(o.dir ?? 90) * RAD, off = (11 + 0.42 * size + (o.off || 0)) * ui;
        lab.dx = Math.cos(d) * off; lab.dy = -Math.sin(d) * off;
      });
    }
    const mobs = [dot, lab].filter(Boolean);
    return {
      dot, lab, mobs, p: P,
      show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt * 0.8 }), lab && Write(lab, { runTime: rt })].filter(Boolean)),
      flash: () => Indicate(mobs, { scale: 1.5, runTime: 0.8 }),
    };
  }
  function segMob(p, q, color = K.white, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash, cap: 'round' });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  function shade(pts, opacity = 0.16) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.white, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.white) => AN.arc(ctx.scene, v, p, q, { right: true, rpx: ctx.narrow ? 10 : 12, color, width: 1.8, label: '', z: 13 });
  // an angle mark of n nested arcs at v between the directions to p and q; a thin angle (under THIN degrees) gets bigger
  // arcs, or its nested arcs would read as a tiny "="
  const THIN = 27;
  const angleAt = (v, p, q) => { const d = Math.abs(heading(at0(v), at0(p)) - heading(at0(v), at0(q))) % 360; return d > 180 ? 360 - d : d; };
  const amark = (ctx, v, p, q, n = 1, rpx) => {
    const r0 = rpx || (angleAt(v, p, q) < THIN ? (ctx.narrow ? 36 : 44) : (ctx.narrow ? 18 : 22));
    return Array.from({ length: n }, (_, i) => AN.arc(ctx.scene, v, p, q, { rpx: r0 + 5 * i, color: K.white, width: 1.8, label: '', z: 13, right: false }));
  };
  const ticks = (ctx, p, q, n = 1, at = 0.5) => CH5.ticks(ctx.scene, p, q, n, { color: K.white, len: 10, at, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 16 : 19, color: K.white, z: 18 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => E.Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color, z: 18 }, o));
  const qmark = (ctx, at, color = K.muted, size) => new Label('?', { at, size: size || (ctx.narrow ? 20 : 24), color, z: 18 });
  // a label beside the middle of segment pq, `off` world units out, on the side away from g
  const besideAt = (p, q, g, off) => {
    const P = at0(p), Q = at0(q), m = mid(P, Q), d = [Q[0] - P[0], Q[1] - P[1]], L = Math.hypot(d[0], d[1]) || 1;
    const n = [d[1] / L, -d[0] / L], s = (m[0] - g[0]) * n[0] + (m[1] - g[1]) * n[1] > 0 ? 1 : -1;
    return [m[0] + n[0] * off * s, m[1] + n[1] * off * s];
  };

  // ---- KaTeX bits: the three side ratios in their colors
  const fr = (a, b) => `\\dfrac{${rm(a)}}{${rm(b)}}`;
  const gold = (s) => tc(K.gold, s), pink = (s) => tc(K.pink, s), lav = (s) => tc(K.lav, s);
  const R1 = gold(fr('AX', 'XB')), R2 = pink(fr('BY', 'YC')), R3 = lav(fr('CZ', 'ZA'));
  const PRODUCT = `${R1}\\cdot${R2}\\cdot${R3}`;
  const RP = `${fr("BY'", "Y'C")}`; // BY′/Y′C stays white

  // ---- cards (our wording)
  const CARD = { title: 'Ceva’s Theorem', text: 'Cevians AY, BZ and CX of △ABC are concurrent if and only if $\\tfrac{AX}{XB}\\cdot\\tfrac{BY}{YC}\\cdot\\tfrac{CZ}{ZA} = 1$.' };
  function showCard(ctx, spec) {
    const C = CH8.card(ctx.scene, Object.assign({ place: ctx.narrow ? 'bottom' : 'right' }, spec));
    S.card = C;
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

  // ---- tints: each side's ratio in its side's color
  const TINT = [[up('\\tfrac{AX}{XB}'), K.gold, 'tex'], [up('\\tfrac{BY}{YC}'), K.pink, 'tex'], [up('\\tfrac{CZ}{ZA}'), K.lav, 'tex']];

  // ================================================================== the hook: what Euclid knew, and what came later
  const EU = WD.EUCLID;
  const euLayout = (ctx) => (ctx.narrow ? EU.NARROW : EU.WIDE);
  const polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  // one earlier figure: 0 a triangle and its circumcircle, 1 a cyclic quadrilateral, 2 a triangle and its incircle
  function panel(ctx, i, c) {
    const R = EU.R, st = {};
    let pts, circle;
    if (i === 0) { pts = [215, 330, 95].map((a) => polar(c, R, a)); circle = { c, r: R }; }
    if (i === 1) { pts = [200, 285, 10, 125].map((a) => polar(c, R, a)); circle = { c, r: R }; }
    if (i === 2) {
      pts = [[-1.45, -1.0], [1.45, -1.0], [0.25, 1.3]].map((p) => [c[0] + p[0], c[1] + p[1]]);
      circle = { c: CH13.incenter(...pts), r: CH13.inradius(...pts) };
    }
    st.sides = pts.map((p, k) => segMob(p, pts[(k + 1) % pts.length], K.white, lw(ctx), 9));
    st.circ = CH13.circle(ctx.scene, circle, { color: K.white, width: lw(ctx), z: 4 });
    st.note = words(ctx, EU.NOTES[i], [c[0], c[1] - 1.72]);
    st.mobs = [...st.sides, st.circ.mob, st.note];
    st.show = () => E.Succession([
      LaggedStart(st.sides.map((m) => Create(m, { runTime: 0.45 })), { lagRatio: 0.3 }),
      AnimGroup([st.circ.show({ runTime: 0.8 }), Write(st.note, { runTime: 0.6 })]),
    ]);
    return st;
  }
  beat('euclid-known', {
    learn: 'Euclid knew most theorems so far, these three too, and wrote them in his *Elements*. Greek geometry grew from 600 to 200 B.C.',
    teach: 'Look at the three earlier figures.',
    ask: 'Who knew the theorems behind these three figures, and when did Greek geometry grow?',
    answer: 'Euclid knew most of the theorems proved so far, these three among them (the circle through a triangle’s corners, the cyclic quadrilateral, the circle inside a triangle), and gathered them in his Elements; Greek geometry grew between about 600 and 200 B.C.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const L = euLayout(ctx);
    camNow(ctx, L.BOX);
    S.panels = L.centers.map((c, i) => panel(ctx, i, c));
    await ctx.play(LaggedStart(S.panels.map((p) => p.show()), { lagRatio: 0.45 }));
  });

  // ================================================================== the main triangle
  const M = WD.MAIN;
  const fA = () => M.A, fB = () => M.B, fC = () => M.C;
  const fX = () => S.pX, fY = () => S.pY, fZ = () => S.pZ;
  const G = [(M.A[0] + M.B[0] + M.C[0]) / 3, (M.A[1] + M.B[1] + M.C[1]) / 3];
  const away = (p) => () => heading(G, at0(p));
  // on a phone the width limits the figure: a tighter box gives it more pixels
  const mBox = (ctx) => (ctx.narrow ? [-3.4, -2.6, 3.2, 4.3] : M.BOX);
  const setFeet = (r) => { const f = FIG.feet(M, r); S.pX = f.X; S.pY = f.Y; S.pZ = f.Z; };
  const feetTween = (r, runTime = 1) => { const f = FIG.feet(M, r); return AnimGroup([tweenS('pX', f.X, runTime), tweenS('pY', f.Y, runTime), tweenS('pZ', f.Z, runTime)]); };
  const SIDE_OUT = { X: 225, Y: -90, Z: -20 }; // outward from sides AB, BC, CA, turned off the dashed extensions past X and Z
  // while the parallels and D, E are drawn (d-and-e to cancel-right) the names X and Z move into the free wedges at X
  // (between XA and XD) and at Z (between ZA and ZE), clear of the four similar triangles' angle marks
  const WEDGE = { X: 120, Z: 75 };
  const footDir = (k) => () => S['dir' + k] ?? SIDE_OUT[k];
  const tweenN = (key, from, to, runTime = 0.8) => new Anim({ runTime }, { update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  // the triangle, its six colored pieces, the feet X, Y, Z, the three cevians, the gray gap and the meeting dot; nothing is shown yet
  function mainFig(ctx) {
    S.cor = { A: ptMob(ctx, M.A, 'A', { dir: away(M.A) }), B: ptMob(ctx, M.B, 'B', { dir: away(M.B) }), C: ptMob(ctx, M.C, 'C', { dir: away(M.C) }) };
    S.sides = [segMob(fA, fB, K.white, lw(ctx), 9), segMob(fB, fC, K.white, lw(ctx), 9), segMob(fC, fA, K.white, lw(ctx), 9)];
    const pw = ctx.narrow ? 3.5 : 4.5;
    S.pieces = {
      AX: segMob(fA, fX, K.gold, pw, 10), XB: segMob(fX, fB, K.gold, pw, 10),
      BY: segMob(fB, fY, K.pink, pw, 10), YC: segMob(fY, fC, K.pink, pw, 10),
      CZ: segMob(fC, fZ, K.lav, pw, 10), ZA: segMob(fZ, fA, K.lav, pw, 10),
    };
    S.feet = { X: ptMob(ctx, fX, 'X', { dir: footDir('X') }), Y: ptMob(ctx, fY, 'Y', { dir: SIDE_OUT.Y }), Z: ptMob(ctx, fZ, 'Z', { dir: footDir('Z') }) };
    S.cev = { A: segMob(fA, fY, K.white, lw(ctx), 8), B: segMob(fB, fZ, K.white, lw(ctx), 8), C: segMob(fC, fX, K.white, lw(ctx), 8) };
    const gap = () => FIG.gapOf(M, S.pX, S.pY, S.pZ);
    S.gap = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: 6, style: { fill: K.muted, fillOpacity: 0.55 } });
    S.gap.addUpdater((m) => { const g = gap(); if (g.spread >= 0.02 && Number.isFinite(g.spread)) { m.pts = g.pts; m.style.fillOpacity = 0.55; } else m.style.fillOpacity = 0; });
    S.meet = new Dot([0, 0], { r: 5.5, style: { fill: K.white, stroke: 'none' }, z: 18 });
    S.meet.addUpdater((m) => { const g = gap(); m.r = g.spread < 0.02 ? 5.5 : 0; if (g.pts[0]) m.p = g.pts[0]; });
  }
  const sidesShow = (rt = 0.5) => LaggedStart(S.sides.map((m) => Create(m, { runTime: rt })), { lagRatio: 0.3 });
  const piecesOf = (keys) => keys.map((k) => S.pieces[k]);
  const PIECES = ['AX', 'XB', 'BY', 'YC', 'CZ', 'ZA'];

  beat('ceva-new', {
    learn: 'New theorems were rare until the 1600s, when Italian mathematician and engineer Giovanni Ceva found one about lines like these.',
    teach: 'Watch the three lines from the corners.',
    ask: 'What happened after Greek geometry, and who found a new theorem in the 1600s?',
    answer: 'Very few important new theorems appeared for many centuries. In the 1600s the Italian mathematician and engineer Giovanni Ceva found one about three lines drawn from the corners of a triangle to the sides across, like the three on screen.',
  }, async (ctx) => {
    ctx.say();
    setFeet(M.MEET2);
    mainFig(ctx);
    const old = S.panels.flatMap((p) => p.mobs);
    // the earlier figures turn gray and slide up out of view as the camera comes down to the new triangle (on a phone the tall frame would still show the last one, so they fade out)
    await ctx.play(AnimGroup([cam(ctx, mBox(ctx), {}, 1.4), Transform(old, { opacity: ctx.narrow ? 0 : 0.35 }, { runTime: 1 })]));
    await ctx.play(AnimGroup([sidesShow(), ...Object.values(S.cor).map((c) => FadeIn(c.dot, { runTime: 0.5 }))]));
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((k) => Create(S.cev[k], { runTime: 0.6 })), { lagRatio: 0.5 }));
    ctx.scene.add(S.meet);
    await ctx.play(Indicate(S.meet, { scale: 2, runTime: 0.8 }));
  });

  beat('cevian-word', {
    learn: 'Ceva’s Theorem is about segments like AY, BZ and CX. Each is a *cevian*: it runs from a corner of a triangle to a point on the side across.',
    teach: 'Watch the three cevians draw.',
    ask: 'What is a cevian?',
    answer: 'A segment from a corner (vertex) of a triangle to a point on the side across from that corner. Here AY, BZ and CX are cevians of △ABC.',
  }, async (ctx) => {
    ctx.say();
    const old = S.panels.flatMap((p) => p.mobs); S.panels = null;
    await ctx.play(group([fadeAnim([...old, ...Object.values(S.cev)], 0.5)]));
    kill(old, Object.values(S.cev), S.meet);
    setFeet(M.MISS);
    S.cev = { A: segMob(fA, fY, K.white, lw(ctx), 8), B: segMob(fB, fZ, K.white, lw(ctx), 8), C: segMob(fC, fX, K.white, lw(ctx), 8) };
    await ctx.play(AnimGroup(Object.values(S.cor).map((c) => Write(c.lab, { runTime: 0.6 }))));
    for (const [k, f] of [['A', 'Y'], ['B', 'Z'], ['C', 'X']]) {
      await ctx.play(AnimGroup([Create(S.cev[k], { runTime: 0.7 }), S.feet[f].show(0.6)]));
    }
  });

  // ================================================================== which segments are cevians?
  const N = WD.NWR;
  const WHICH_ITEMS = [{ id: 'nywk', text: 'NY and WK' }, { id: 'all', text: 'All three' }, { id: 'oe', text: 'Only OE' }];
  const WHICH_SAY = {
    nywk: 'Right. NY and WK each run from a corner to the side across from it. OE starts at O, which is not a corner.',
    other: 'A cevian must start at a corner. NY and WK do; OE starts at O on side WR, which is not a corner, so it isn’t one.',
  };
  beat('which-cevian', {
    learn: 'In △NWR, NY looks like an altitude, WK bisects $\\angle W$, and OE is the perpendicular bisector of WN. Which of them are cevians?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'In △NWR, NY looks like an altitude, WK bisects ∠W and OE is the perpendicular bisector of WN. Which of them are cevians?',
    answer: 'NY and WK: each runs from a corner to a point on the side across from it. OE is not a cevian, because it starts at O on side WR, not at a corner.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    for (const k of ['cor', 'sides', 'pieces', 'feet', 'cev', 'gap', 'meet']) S[k] = null;
    camNow(ctx, N.BOX);
    const tri = [segMob(N.N, N.W, K.white, lw(ctx)), segMob(N.W, N.R, K.white, lw(ctx)), segMob(N.R, N.N, K.white, lw(ctx))];
    const P = { N: ptMob(ctx, N.N, 'N', { dir: 90 }), W: ptMob(ctx, N.W, 'W', { dir: 215 }), R: ptMob(ctx, N.R, 'R', { dir: -35 }) };
    await ctx.play(AnimGroup([LaggedStart(tri.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...Object.values(P).map((p) => p.show())]));
    const small = { r: 3.5, size: ctx.narrow ? 15 : 17 };
    const segs = { NY: segMob(N.N, N.Y), WK: segMob(N.W, N.K), OE: segMob(N.O, N.E) };
    const pts = { Y: ptMob(ctx, N.Y, 'Y', Object.assign({ dir: -90 }, small)), K: ptMob(ctx, N.K, 'K', Object.assign({ dir: 90 }, small)),
      O: ptMob(ctx, N.O, 'O', Object.assign({ dir: -90 }, small)), E: ptMob(ctx, N.E, 'E', Object.assign({ dir: 150 }, small)) };
    await ctx.play(AnimGroup([Create(segs.NY, { runTime: 0.6 }), pts.Y.show(), rightMark(ctx, N.Y, N.N, N.R).show()]));
    await ctx.play(AnimGroup([Create(segs.WK, { runTime: 0.6 }), pts.K.show(), ...amark(ctx, N.W, N.R, N.K).map((m) => m.show()), ...amark(ctx, N.W, N.K, N.N).map((m) => m.show())]));
    await ctx.play(AnimGroup([Create(segs.OE, { runTime: 0.6 }), pts.O.show(), pts.E.show(), rightMark(ctx, N.E, N.O, N.N).show(), ticks(ctx, N.W, N.E).show(), ticks(ctx, N.E, N.N).show()]));
    const w = (S.whichW = options(ctx, WHICH_ITEMS));
    await ctx.play(group([cam(ctx, N.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'nywk' });
    say(ctx, g === 'nywk' ? WHICH_SAY.nywk : WHICH_SAY.other, 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('nywk'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // ================================================================== six pieces; meeting and missing
  beat('six-pieces', {
    learn: 'Back to △ABC. Its three cevians cut the sides into six pieces. Going around from A: AX and XB, then BY and YC, then CZ and ZA.',
    teach: 'Follow the colors around the triangle.',
    ask: 'Into which six pieces do the cevians AY, BZ and CX cut the sides of △ABC?',
    answer: 'Going around from A: AX and XB on side AB, BY and YC on side BC, CZ and ZA on side CA. Each piece runs from a corner or a foot to the next one around the triangle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.whichW = null;
    camNow(ctx, mBox(ctx));
    setFeet(M.MISS);
    mainFig(ctx);
    await ctx.play(AnimGroup([sidesShow(0.4), ...Object.values(S.cor).map((c) => c.show()), ...Object.values(S.cev).map((m) => FadeIn(m, { runTime: 0.6 })),
      ...Object.values(S.feet).map((f) => f.show())]));
    await ctx.play(LaggedStart(PIECES.map((k) => Create(S.pieces[k], { runTime: 0.5 })), { lagRatio: 0.6 }));
  });

  beat('meet-or-miss', {
    learn: 'Often three cevians miss each other and leave a small gray triangle between them. Watch Z slide along its side: at one spot, all three meet.',
    teach: 'Watch the gray triangle shrink.',
    ask: 'Do three cevians always meet at one point?',
    answer: 'No. Usually they cross in three different places, leaving a small triangle between them; as Z slides along CA, that triangle shrinks to a point at exactly one spot, where all three meet.',
  }, async (ctx) => {
    ctx.say();
    ctx.scene.add(S.gap);
    await ctx.play(FadeIn(S.gap, { runTime: 0.6 }));
    await ctx.play(Indicate(S.gap, { scale: 1.6, runTime: 0.9 }));
    ctx.scene.add(S.meet);
    const f = FIG.feet(M, M.MEET2);
    await ctx.play(tweenS('pZ', f.Z, 2));
    await ctx.play(Indicate(S.meet, { scale: 2, runTime: 0.8 }));
  });

  // ================================================================== the hook: six lengths, held guess
  const LENS = { AX: ['A', 'X', '4'], XB: ['X', 'B', '2'], BY: ['B', 'Y', '2'], YC: ['Y', 'C', '3'], CZ: ['C', 'Z', '3'], ZA: ['Z', 'A', '4'] };
  const ptOf = (k) => (k === 'X' ? S.pX : k === 'Y' ? S.pY : k === 'Z' ? S.pZ : M[k]);
  const lenOff = (ctx) => (ctx.narrow ? 0.5 : 0.42);
  function lenLabels(ctx) {
    const out = {};
    for (const [k, [p, q, v]] of Object.entries(LENS)) out[k] = glabel(ctx, v, besideAt(ptOf(p), ptOf(q), G, lenOff(ctx)));
    return out;
  }
  const HOOK_ITEMS = [{ id: 'yes', text: 'Yes, they meet' }, { id: 'no', text: 'No, they miss' }, { id: 'cant', text: 'Can’t tell without drawing' }];
  const hookOptions = (ctx) => options(ctx, HOOK_ITEMS);
  beat('hook-q', {
    learn: 'Here are only the six lengths: 4, 2, 2, 3, 3, 4, going around from A. Without drawing them, would the three cevians meet at one point?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'The six pieces are AX = 4, XB = 2, BY = 2, YC = 3, CZ = 3, ZA = 4. Without drawing them, would the cevians AY, BZ and CX meet at one point?',
    answer: 'Held until the end of the lesson: yes. The product of the three ratios is 4/2 · 2/3 · 3/4 = 1, so by Ceva’s Theorem they meet.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([Object.values(S.cev), S.gap, S.meet], 0.5));
    kill(Object.values(S.cev), S.gap, S.meet);
    await ctx.play(feetTween(M.HOOK, 1));
    S.lens = lenLabels(ctx);
    await ctx.play(LaggedStart(Object.values(S.lens).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.5 }));
    const w = (S.hookW = hookOptions(ctx));
    await ctx.play(group([cam(ctx, mBox(ctx), w.inset(), 0.7), w.show()]));
    S.hookPick = await ctx.ask(w, { default: 'yes' });
    say(ctx, 'Saved. Your guess waits in its box. By the end, you’ll be able to tell from the numbers alone.', 'Your guess is saved for later.');
    await ctx.wait(1.5);
  });

  // ================================================================== the three ratios, then the live figure
  // a zero-width strut keeps the stacked fractions of the readout from touching
  const STRUT = '\\rule[-0.9em]{0pt}{2.45em}';
  const ratioRows = () => [
    { id: 'r1', label: fr('AX', 'XB') + STRUT, value: () => FIG.ratioOf(M.A, M.B, S.pX), dp: 2, color: K.gold },
    { id: 'r2', label: fr('BY', 'YC') + STRUT, value: () => FIG.ratioOf(M.B, M.C, S.pY), dp: 2, color: K.pink },
    { id: 'r3', label: fr('CZ', 'ZA') + STRUT, value: () => FIG.ratioOf(M.C, M.A, S.pZ), dp: 2, color: K.lav },
  ];
  beat('three-ratios', {
    learn: 'On each side, divide the first piece by the second, going around: $\\tfrac{AX}{XB}$, $\\tfrac{BY}{YC}$ and $\\tfrac{CZ}{ZA}$. Each ratio tells how a cevian splits its side.',
    teach: 'Read the three colored ratios.',
    ask: 'Which three ratios describe how the cevians split the sides?',
    answer: 'On each side, the first piece over the second, going around the triangle: AX/XB, BY/YC and CZ/ZA. For example, a ratio of 1 means the cevian hits the middle of its side.',
  }, async (ctx) => {
    ctx.say();
    const w = S.hookW; S.hookW = null;
    await ctx.play(group([w && w.hide(), fadeAnim(Object.values(S.lens), 0.5)]));
    S.lens = null;
    S.cev = { A: segMob(fA, fY, K.white, lw(ctx), 8), B: segMob(fB, fZ, K.white, lw(ctx), 8), C: segMob(fC, fX, K.white, lw(ctx), 8) };
    await ctx.play(feetTween(M.MISS, 0.8));
    ctx.scene.add(S.gap, S.meet);
    await ctx.play(AnimGroup([...Object.values(S.cev).map((m) => Create(m, { runTime: 0.6 })), FadeIn(S.gap, { runTime: 0.6 })]));
    const R = (S.read = CH7.readout(ctx.scene, ratioRows()));
    await ctx.play(group([cam(ctx, mBox(ctx), R.inset(), 0.7), R.show()]));
    for (const [k, id] of [[['AX', 'XB'], 'r1'], [['BY', 'YC'], 'r2'], [['CZ', 'ZA'], 'r3']]) {
      await ctx.play(AnimGroup([R.flash(id), ...piecesOf(k).map((m) => Indicate(m, { scale: 1.02, runTime: 0.7 }))]));
    }
  });

  const MEET_TOL = 0.01;
  const handleTs = { X: [M.A, M.B], Y: [M.B, M.C], Z: [M.C, M.A] };
  // the spot on handle k's side that makes the product exactly 1, given the other two feet (null when it is too near a corner)
  const exactSpot = (k) => {
    const r = { X: FIG.ratioOf(M.A, M.B, S.pX), Y: FIG.ratioOf(M.B, M.C, S.pY), Z: FIG.ratioOf(M.C, M.A, S.pZ) };
    const others = Object.keys(r).filter((j) => j !== k).reduce((a, j) => a * r[j], 1), need = 1 / others, t = need / (1 + need);
    if (t < M.T[0] || t > M.T[1]) return null;
    return lerp(handleTs[k][0], handleTs[k][1], t);
  };
  const product = () => FIG.product(M, S.pX, S.pY, S.pZ);
  const meets = () => Math.abs(product() - 1) < MEET_TOL;
  const sameSet = (a, b) => ['X', 'Y', 'Z'].reduce((s, k) => s + dist(a[k], b[k]), 0) < 0.6;
  const EXPLORE_SAY = {
    one: 'They meet, and the product reads 1.00. Now make them meet a second, different way.',
    done: 'Each time they met, the product of the ratios was exactly 1. When they missed, it wasn’t.',
  };
  beat('ratio-explore', {
    learn: 'Drag the white dots X, Y and Z along the sides until the three cevians meet, and watch the product. Do it twice, in two different ways.',
    teach: 'Drag the white dots so cevians meet.',
    ask: 'What is the product of the three ratios whenever the three cevians meet?',
    answer: 'Exactly 1, every time they meet, wherever the meeting point is; whenever they miss, the product is not 1.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    if (!st.meets) st.meets = [];
    const old = S.read; S.read = null;
    await ctx.play(group([old && old.hide(), AnimGroup(Object.values(S.feet).map((f) => FadeOut(f.mobs, { runTime: 0.4 })))]));
    kill(Object.values(S.feet).map((f) => f.mobs));
    if (st.pts) { S.pX = st.pts.X.slice(); S.pY = st.pts.Y.slice(); S.pZ = st.pts.Z.slice(); }
    const hs = (S.handles = {});
    for (const k of ['X', 'Y', 'Z']) {
      const [p, q] = handleTs[k];
      hs[k] = CH13.handle(ctx.scene, S['p' + k], { id: k, label: k, labelDir: SIDE_OUT[k], project: CH13.onSegment(p, q, { t0: M.T[0], t1: M.T[1] }),
        magnet: [{ onto: () => exactSpot(k), within: ctx.narrow ? 0.4 : 0.3 }], aria: `Drag point ${k} along its side` });
    }
    const R = (S.read = CH7.readout(ctx.scene, [...ratioRows(),
      { id: 'prod', label: '\\text{product}', value: product, dp: 2, color: K.teal },
      { id: 'meets', text: () => `meetings: ${st.meets.length} of 2`, color: K.muted }]));
    await ctx.play(group([cam(ctx, mBox(ctx), R.inset(), 0.6), R.show(), ...Object.values(hs).map((h) => h.show())]));
    const done = () => st.meets.length >= 2;
    if (done()) say(ctx, EXPLORE_SAY.done, 'Two meetings found.');
    else if (st.meets.length === 1) say(ctx, EXPLORE_SAY.one, 'Now a second, different meeting.');
    if (ctx.rebuilding) { Object.values(hs).forEach((h) => h.lock()); return; }
    for (const k of ['X', 'Y', 'Z']) {
      hs[k].on((e) => {
        if (e.restored) return;
        S['p' + k] = e.p.slice();
        st.pts = { X: S.pX.slice(), Y: S.pY.slice(), Z: S.pZ.slice() };
        if (e.released && !done() && meets()) {
          const now = { X: S.pX.slice(), Y: S.pY.slice(), Z: S.pZ.slice() };
          if (!st.meets.length || !sameSet(st.meets[0], now)) {
            st.meets.push(now);
            say(ctx, done() ? EXPLORE_SAY.done : EXPLORE_SAY.one, done() ? 'Two meetings found.' : 'Now a second, different meeting.');
          }
        }
        ctx.poke(); ctx.scene.requestRender();
      });
    }
    await ctx.explore({ done });
    Object.values(hs).forEach((h) => h.lock());
    await leave(ctx);
  });

  beat('ceva-card', {
    learn: 'That’s Ceva’s Theorem: three cevians meet at one point exactly when the product of the three ratios, read going around, is 1.',
    teach: 'Read the theorem card.',
    ask: 'What does Ceva’s Theorem say?',
    answer: 'Cevians AY, BZ and CX of △ABC are concurrent (meet at one point) if and only if AX/XB · BY/YC · CZ/ZA = 1, the ratios read going around the triangle.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    const hs = Object.values(S.handles); S.handles = null;
    mainFeet(ctx);
    await ctx.play(group([R && R.hide(), FadeOut(hs.flatMap((h) => h.mobs), { runTime: 0.4 }), ...Object.values(S.feet).map((f) => FadeIn(f.mobs, { runTime: 0.4 }))]));
    kill(hs.flatMap((h) => h.mobs));
    const C = showCard(ctx, CARD);
    await ctx.play(group([cam(ctx, mBox(ctx), C.inset(), 0.7), C.show()]));
  });
  // the white feet X, Y, Z where they are now
  function mainFeet(ctx) {
    S.feet = { X: ptMob(ctx, fX, 'X', { dir: footDir('X') }), Y: ptMob(ctx, fY, 'Y', { dir: SIDE_OUT.Y }), Z: ptMob(ctx, fZ, 'Z', { dir: footDir('Z') }) };
    for (const f of Object.values(S.feet)) ctx.scene.add(...f.mobs);
  }

  const PROMISES = ['If the three cevians meet, the product is 1.', 'If the product is 1, the three cevians meet.'];
  beat('two-ways', {
    learn: '“If and only if” makes two promises, one in each direction. To prove the theorem, we prove both, starting with the first.',
    teach: 'Read the two promises.',
    ask: 'What two things does the “if and only if” in Ceva’s Theorem promise?',
    answer: 'If the three cevians meet, the product of the ratios is 1; and if the product is 1, the three cevians meet. A proof of the theorem has to prove both.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(hideCard());
    const L = (S.promises = CH8.list(ctx.scene, PROMISES, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : 460 }));
    await ctx.play(cam(ctx, mBox(ctx), L.inset(), 0.7));
    await ctx.play(L.show({ lag: 0.8 }));
  });

  // ================================================================== the first promise: parallels and similar triangles
  const fP = () => M.P;
  const P_DIR = 120;
  beat('proof-need', {
    learn: 'First promise: say the cevians meet at P. Why must the product be 1? Its three ratios lie on three different sides and share no lengths at all.',
    teach: 'Look at the three colored sides.',
    ask: 'Why is it not obvious that the product is 1 when the cevians meet?',
    answer: 'The three ratios sit on three different sides of the triangle and share no lengths, so nothing yet ties them together. The proof needs a way to connect them.',
  }, async (ctx) => {
    ctx.say();
    const L = S.promises; S.promises = null;
    await ctx.play(group([L && L.hide(), cam(ctx, mBox(ctx), {}, 0.7), fadeAnim([S.gap], 0.4), feetTween(M.HOOK, 1)]));
    kill(S.gap);
    S.P = ptMob(ctx, fP, 'P', { dir: P_DIR, z: 19 });
    await ctx.play(S.P.show());
    for (const k of [['AX', 'XB'], ['BY', 'YC'], ['CZ', 'ZA']]) {
      await ctx.play(AnimGroup(piecesOf(k).map((m) => Indicate(m, { scale: 1.03, runTime: 0.7 }))));
    }
  });

  const IDEA_ITEMS = [{ id: 'sim', text: 'Similar triangles' }, { id: 'cong', text: 'Congruent triangles' }, { id: 'pyth', text: 'The Pythagorean Theorem' }];
  const IDEA_SAY = {
    sim: 'Right. Similar triangles have proportional sides, so they turn one ratio of lengths into another.',
    cong: 'Congruent triangles give equal lengths, not ratios. Similar triangles have proportional sides, which is what we need.',
    pyth: 'The Pythagorean Theorem gives squares of lengths, not ratios. Similar triangles have proportional sides.',
  };
  beat('proof-idea', {
    learn: 'We need a tool that ties lengths on different lines together through equal ratios. Which tool does that?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Which tool ties lengths on different lines together through equal ratios?',
    answer: 'Similar triangles: their matching sides are proportional, so a ratio of two sides of one equals the ratio of the matching sides of the other. Congruent triangles give equal lengths and the Pythagorean Theorem gives squares, not ratios.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.ideaW = options(ctx, IDEA_ITEMS));
    await ctx.play(group([cam(ctx, mBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'sim' });
    say(ctx, IDEA_SAY[g] || IDEA_SAY.cong, 'Read the idea in the caption.');
    await ctx.play(w.reveal('sim'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // the two parallels to AY: through B (to beyond D) and through C (to beyond E)
  const UA = (() => { const d = [M.Y[0] - M.A[0], M.Y[1] - M.A[1]], L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; })();
  const along = (p, s) => [p[0] + UA[0] * s, p[1] + UA[1] * s];
  beat('parallels', {
    learn: 'Parallel lines make equal angles. A line through B parallel to AY copies △AXP’s angles at X; one through C does the same at Z.',
    teach: 'Watch the two parallel lines draw.',
    ask: 'Why draw lines through B and C parallel to AY?',
    answer: 'Similar triangles need equal angles, and parallel lines give them (alternate interior and corresponding angles). A line through B parallel to AY makes a triangle at X with the same angles as △AXP; a line through C does the same with △AZP at Z.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ideaW; S.ideaW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, mBox(ctx), {}, 0.7)]));
    await ctx.play(segFlash(fA, fY, K.white, 0.9));
    const sB = dist(M.B, M.D), sC = dist(M.C, M.E);
    S.parB = segMob(along(M.B, 0.35), along(M.B, -(sB + 0.6)), K.muted, lw(ctx), 5, '7 6');
    S.parC = segMob(along(M.C, 0.35), along(M.C, -(sC + 0.6)), K.muted, lw(ctx), 5, '7 6');
    await ctx.play(LaggedStart([Create(S.parB, { runTime: 0.9 }), Create(S.parC, { runTime: 0.9 })], { lagRatio: 0.5 }));
    S.arrows = [CH7.par(ctx.scene, M.A, M.Y, 1, { at: 0.3, color: K.white, len: 9 }),
      CH7.par(ctx.scene, along(M.B, -sB), M.B, 1, { at: 0.5, color: K.white, len: 9 }),
      CH7.par(ctx.scene, along(M.C, -sC), M.C, 1, { at: 0.5, color: K.white, len: 9 })];
    await ctx.play(AnimGroup(S.arrows.map((a) => a.show())));
  });

  beat('d-and-e', {
    learn: 'Extend CX past X to meet the line through B at a point D. Likewise, extend BZ past Z to meet the line through C at E.',
    teach: 'Watch CX reach D and BZ reach E.',
    ask: 'Where are the points D and E?',
    answer: 'D is where line CX, extended past X, meets the line through B parallel to AY; E is where line BZ, extended past Z, meets the line through C parallel to AY.',
  }, async (ctx) => {
    ctx.say();
    const small = { r: 4, size: ctx.narrow ? 16 : 18 };
    S.extD = segMob(fX, () => M.D, K.white, 1.6, 7, '5 5');
    S.extE = segMob(fZ, () => M.E, K.white, 1.6, 7, '5 5');
    S.D = ptMob(ctx, M.D, 'D', Object.assign({ dir: 150 }, small));
    S.E = ptMob(ctx, M.E, 'E', Object.assign({ dir: 20 }, small));
    await ctx.play(AnimGroup([Create(S.extD, { runTime: 0.8 }), S.D.show(0.8), tweenN('dirX', SIDE_OUT.X, WEDGE.X)]));
    await ctx.play(AnimGroup([Create(S.extE, { runTime: 0.8 }), S.E.show(0.8), tweenN('dirZ', SIDE_OUT.Z, WEDGE.Z)]));
  });

  // the four proportions, each from a pair of similar triangles
  const SIM = {
    1: { tris: [['A', 'X', 'P'], ['B', 'X', 'D']], eq: `${R1} = ${fr('AP', 'BD')}` },
    2: { tris: [['C', 'Z', 'E'], ['A', 'Z', 'P']], eq: `${R3} = ${fr('CE', 'AP')}` },
    3: { tris: [['B', 'Y', 'P'], ['B', 'C', 'E']], eq: `${fr('BY', 'BC')} = ${fr('YP', 'CE')}` },
    4: { tris: [['B', 'C', 'D'], ['Y', 'C', 'P']], eq: `${fr('BC', 'YC')} = ${fr('BD', 'YP')}` },
  };
  const PT = (k) => () => (k === 'X' ? S.pX : k === 'Y' ? S.pY : k === 'Z' ? S.pZ : M[k]);
  const eqsOpts = (ctx) => ({ slots: 4, width: 330, size: 19, narrowSize: 15 });
  async function simStep(ctx, n, marks) {
    const old = [S.sh, S.marks]; S.sh = null; S.marks = null;
    if (!S.eqs) S.eqs = FIG.eqs(ctx, eqsOpts(ctx));
    const Q = S.eqs;
    S.sh = [shade(SIM[n].tris[0].map(PT), 0.2), shade(SIM[n].tris[1].map(PT), 0.12)];
    await ctx.play(group([fadeAnim(old, 0.4), cam(ctx, mBox(ctx), Q.inset(), 0.7), LaggedStart(S.sh.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 })]));
    S.marks = [];
    for (const pair of marks) {
      const ms = pair.flatMap(([v, p, q, k]) => amark(ctx, PT(v), PT(p), PT(q), k));
      S.marks.push(...ms);
      await ctx.play(AnimGroup(ms.map((m) => m.show())));
      await ctx.play(AnimGroup(ms.map((m) => m.flash())));
    }
    await ctx.play(Q.write('l' + n, SIM[n].eq, n - 1));
  }
  beat('sim-1', {
    learn: '△AXP ∼ △BXD by the A.A. Similarity Theorem: vertical angles at X, and alternate interior angles at A and B. So ${\\tfrac{AX}{XB} = \\tfrac{AP}{BD}}$.',
    teach: 'Watch the matching angles flash.',
    ask: 'Why is △AXP ∼ △BXD, and which proportion follows?',
    answer: 'The angles at X are vertical angles, and ∠XAP = ∠XBD are alternate interior angles of the parallels AP and BD, so the triangles are similar (A.A.). Matching sides are proportional: AX/XB = AP/BD.',
  }, async (ctx) => {
    ctx.say();
    await simStep(ctx, 1, [[['X', 'A', 'P', 1], ['X', 'B', 'D', 1]], [['A', 'X', 'P', 2], ['B', 'X', 'D', 2]]]);
  });
  beat('sim-2', {
    learn: 'Likewise △CZE ∼ △AZP: vertical angles at Z, and alternate interior angles at C and A. So ${\\tfrac{CZ}{ZA} = \\tfrac{CE}{AP}}$.',
    teach: 'Watch the second pair of triangles.',
    ask: 'Why is △CZE ∼ △AZP, and which proportion follows?',
    answer: 'The angles at Z are vertical angles, and ∠ZCE = ∠ZAP are alternate interior angles of the parallels CE and AP, so the triangles are similar (A.A.): CZ/ZA = CE/AP.',
  }, async (ctx) => {
    ctx.say();
    await simStep(ctx, 2, [[['Z', 'C', 'E', 1], ['Z', 'A', 'P', 1]], [['C', 'Z', 'E', 2], ['A', 'Z', 'P', 2]]]);
  });
  beat('sim-3', {
    learn: '△BYP ∼ △BCE: they share $\\angle B$, and since YP ∥ CE, the corresponding angles at Y and C are equal. So ${\\tfrac{BY}{BC} = \\tfrac{YP}{CE}}$.',
    teach: 'Watch the shared angle at B.',
    ask: 'Why is △BYP ∼ △BCE, and which proportion follows?',
    answer: 'They share ∠B, and because YP ∥ CE the corresponding angles ∠BYP and ∠BCE are equal, so the triangles are similar (A.A.): BY/BC = YP/CE.',
  }, async (ctx) => {
    ctx.say();
    await simStep(ctx, 3, [[['B', 'Y', 'P', 1]], [['Y', 'B', 'P', 2], ['C', 'B', 'E', 2]]]);
  });
  beat('sim-4', {
    learn: '△BCD ∼ △YCP: they share $\\angle C$, and BD ∥ YP makes corresponding angles B and Y equal. So ${\\tfrac{BC}{YC} = \\tfrac{BD}{YP}}$.',
    teach: 'Watch the shared angle at C.',
    ask: 'Why is △BCD ∼ △YCP, and which proportion follows?',
    answer: 'They share ∠C, and because BD ∥ YP the corresponding angles ∠CBD and ∠CYP are equal, so the triangles are similar (A.A.): BC/YC = BD/YP. That makes four proportions.',
  }, async (ctx) => {
    ctx.say();
    await simStep(ctx, 4, [[['C', 'B', 'P', 1]], [['B', 'C', 'D', 2], ['Y', 'C', 'P', 2]]]);
  });

  const PROD_LONG = `${R1}\\cdot${fr('BY', 'BC')}\\cdot${fr('BC', 'YC')}\\cdot${R3} = ${fr('AP', 'BD')}\\cdot${fr('YP', 'CE')}\\cdot${fr('BD', 'YP')}\\cdot${fr('CE', 'AP')}`;
  const PROD_LEFT = `${R1}\\cdot${R2}\\cdot${R3} = ${fr('AP', 'BD')}\\cdot${fr('YP', 'CE')}\\cdot${fr('BD', 'YP')}\\cdot${fr('CE', 'AP')}`;
  beat('multiply', {
    learn: 'Multiply the four left sides together, and the four right sides together. Equal numbers times equal numbers give equal products.',
    teach: 'Watch the four lines gather into one.',
    ask: 'How are the four proportions combined?',
    answer: 'Their left sides are multiplied together and their right sides are multiplied together; since each left side equals its right side, the two products are equal.',
  }, async (ctx) => {
    ctx.say();
    const old = [S.sh, S.marks]; S.sh = null; S.marks = null;
    await ctx.play(fadeAnim(old, 0.5));
    const Q = S.eqs, ls = ['l2', 'l3', 'l4'].map((id) => Q.drop(id));
    await ctx.play(AnimGroup([Q.morph('l1', PROD_LONG, { slot: 1, extra: ls, runTime: 1.5 }), FadeOut(ls, { runTime: 0.8 })]));
    kill(ls);
  });

  beat('cancel-left', {
    learn: 'On the left, BC is on top once and on the bottom once, so it cancels. What’s left is exactly the product in Ceva’s Theorem.',
    teach: 'Watch the two BC cancel.',
    ask: 'What cancels on the left, and what remains?',
    answer: 'BC appears once in a numerator and once in a denominator, so it cancels, leaving AX/XB · BY/YC · CZ/ZA, the product in Ceva’s Theorem.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('l1', PROD_LEFT, { runTime: 1.3 }));
  });

  beat('cancel-right', {
    learn: 'On the right, AP, BD, YP and CE are each on top once and on the bottom once. They all cancel, leaving 1. The first promise holds.',
    teach: 'Watch the right side cancel to 1.',
    ask: 'What is left on the right side, and what does that prove?',
    answer: 'Each of AP, BD, YP and CE appears once on top and once on the bottom, so the right side is 1. So AX/XB · BY/YC · CZ/ZA = 1 whenever the cevians meet: the first promise.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('l1', `${PRODUCT} = 1`, { runTime: 1.3 }));
    await ctx.play(Indicate(S.eqs.line('l1'), { scale: 1.06, runTime: 0.8 }));
  });

  // ================================================================== the second promise: the extra cevian AY′
  const fYp = () => M.Y; // Y′, where AP meets BC
  beat('converse-need', {
    learn: 'Second promise: say the product is 1. CX and BZ cross at P. Must AY pass through P too? Y is gray: we can’t trust its spot yet.',
    teach: 'Watch two cevians cross at P.',
    ask: 'In the second promise, what do we know and what must we show?',
    answer: 'We know the product AX/XB · BY/YC · CZ/ZA is 1 (Y is a given point). Two of the cevians, CX and BZ, cross at a point P; we must show that the third, AY, passes through P too. Y is drawn gray only because the drawing cannot yet show where Y must sit.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    const gone = [Q && Q.mobs, S.parB, S.parC, S.arrows && S.arrows.map((a) => a.mobs), S.extD, S.extE, S.D && S.D.mobs, S.E && S.E.mobs,
      Object.values(S.cev), S.P && S.P.mobs, S.feet.Y.mobs];
    await ctx.play(group([fadeAnim(gone, 0.6), cam(ctx, mBox(ctx), {}, 0.7), tweenN('dirX', WEDGE.X, SIDE_OUT.X, 0.6), tweenN('dirZ', WEDGE.Z, SIDE_OUT.Z, 0.6)]));
    kill(gone);
    for (const k of ['parB', 'parC', 'arrows', 'extD', 'extE', 'D', 'E', 'P']) S[k] = null;
    // the given Y stands in gray away from where AP will land
    S.pY = M.GHOST.slice();
    S.ghost = ptMob(ctx, fY, 'Y', { dir: -90, color: K.muted, nameColor: K.muted });
    await ctx.play(S.ghost.show());
    S.cev = { B: segMob(fB, fZ, K.white, lw(ctx), 8), C: segMob(fC, fX, K.white, lw(ctx), 8) };
    await ctx.play(LaggedStart([Create(S.cev.C, { runTime: 0.7 }), Create(S.cev.B, { runTime: 0.7 })], { lagRatio: 0.6 }));
    S.P = ptMob(ctx, fP, 'P', { dir: P_DIR, z: 19 });
    await ctx.play(S.P.show());
    await ctx.play(S.P.flash());
  });

  beat('converse-idea', {
    learn: 'Which cevian from A surely passes through P? The one we draw through it: extend AP to BC, call that point Y′. Is Y′ the point Y?',
    teach: 'Watch AP reach side BC at Y′.',
    ask: 'Which cevian from A surely passes through P, and what must we then show?',
    answer: 'The one drawn from A through P to side BC; its end is called Y′. Then AY′, BZ and CX meet at P, and it remains to show that Y′ is the same point as Y.',
  }, async (ctx) => {
    ctx.say();
    await ctx.wait(1);
    S.cev.A = segMob(fA, fYp, K.white, lw(ctx), 8);
    S.Yp = ptMob(ctx, fYp, "Y'", { dir: -90 });
    await ctx.play(Create(S.cev.A, { runTime: 1.1 }));
    await ctx.play(S.Yp.show());
    await ctx.play(AnimGroup([S.Yp.flash(), S.ghost.flash()]));
  });

  const LINE_YP = `${R1}\\cdot${RP}\\cdot${R3} = 1`;
  beat('two-products', {
    learn: 'AY′, BZ and CX do meet, at P, so by the first promise their product is 1. Our product is 1 too: that’s what we assumed.',
    teach: 'Read the two products.',
    ask: 'Which two products are both equal to 1, and why?',
    answer: 'AX/XB · BY′/Y′C · CZ/ZA = 1 by the first promise, because the cevians AY′, BZ and CX meet at P; and AX/XB · BY/YC · CZ/ZA = 1 because that is the assumption of the second promise.',
  }, async (ctx) => {
    ctx.say();
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 300, size: 19, narrowSize: 15 }));
    await ctx.play(cam(ctx, mBox(ctx), Q.inset(), 0.7));
    await ctx.play(Q.write('a', LINE_YP, 0));
    await ctx.play(Q.write('b', `${PRODUCT} = 1`, 1));
  });

  beat('divide', {
    learn: 'So the two products are equal. Divide both by $\\tfrac{AX}{XB}$ and by $\\tfrac{CZ}{ZA}$, which they share, and what’s left is ${\\tfrac{BY\'}{Y\'C} = \\tfrac{BY}{YC}}$.',
    teach: 'Watch the shared ratios drop out.',
    ask: 'Why is BY′/Y′C = BY/YC?',
    answer: 'Both products equal 1, so they equal each other; they share the factors AX/XB and CZ/ZA, and dividing both sides by those leaves BY′/Y′C = BY/YC.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, b = Q.drop('b');
    await ctx.play(AnimGroup([Q.morph('a', `${RP} = ${R2}`, { extra: [b], runTime: 1.3 }), FadeOut(b, { runTime: 0.7 })]));
    kill(b);
  });

  beat('add-one', {
    learn: 'Each top lacks its bottom piece to make all of BC. So add 1 to each side: $\\tfrac{Y\'C}{Y\'C}$ on the left, $\\tfrac{YC}{YC}$ on the right.',
    teach: 'Watch each 1 join its fraction.',
    ask: 'Why add 1 to each side, and what does it give?',
    answer: 'Each numerator is missing its denominator piece to make the whole side BC, and adding 1 supplies it: BY′/Y′C + Y′C/Y′C = (BY′ + Y′C)/Y′C on the left and BY/YC + YC/YC = (BY + YC)/YC on the right, and the two sides stay equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('a', `\\dfrac{${rm("BY' + Y'C")}}{${rm("Y'C")}} = ${pink(`\\dfrac{${rm('BY + YC')}}{${rm('YC')}}`)}`, { runTime: 1.2 }));
  });

  beat('bc', {
    learn: 'Y′ and Y both lie between B and C, so BY′ + Y′C and BY + YC are each the whole side BC. So ${\\tfrac{BC}{Y\'C} = \\tfrac{BC}{YC}}$.',
    teach: 'Watch BC fly in from the side.',
    ask: 'Why do both numerators become BC?',
    answer: 'Y′ and Y both lie between B and C, so the two pieces of each add up to the whole side: BY′ + Y′C = BC and BY + YC = BC. The equation becomes BC/Y′C = BC/YC.',
  }, async (ctx) => {
    ctx.say();
    S.bcLab = glabel(ctx, rm('BC'), [1.45, -2.5]);
    await ctx.play(Write(S.bcLab, { runTime: 0.6 }));
    await ctx.play(AnimGroup([segFlash(fB, fC, K.white, 0.8), Indicate(S.bcLab, { scale: 1.3, runTime: 0.8 })]));
    await ctx.play(S.eqs.morph('a', `\\dfrac{${rm('BC')}}{${rm("Y'C")}} = \\dfrac{${rm('BC')}}{${rm('YC')}}`, { extra: [S.bcLab], runTime: 1.3 }));
  });

  beat('means-extremes', {
    learn: 'By the Means-Extremes Property, the product of the extremes equals the product of the means: BC · YC = BC · Y′C.',
    teach: 'Watch YC and Y′C cross over.',
    ask: 'What does the Means-Extremes Property turn BC/Y′C = BC/YC into?',
    answer: 'In a proportion the product of the extremes equals the product of the means, so BC/Y′C = BC/YC gives BC · YC = BC · Y′C: each bottom crosses over to multiply the other side’s top.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('a', `${rm('BC')}\\cdot${rm('YC')} = ${rm('BC')}\\cdot${rm("Y'C")}`, { runTime: 1.3 }));
  });

  beat('same-length', {
    learn: 'BC is a length, so it isn’t 0, and we may divide both sides by it. That leaves Y′C = YC.',
    teach: 'Watch the two BC drop out.',
    ask: 'How does BC · YC = BC · Y′C give Y′C = YC?',
    answer: 'BC is a length, so it is not 0, and both sides can be divided by it: BC · YC = BC · Y′C becomes YC = Y′C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.morph('a', `${rm("Y'C")} = ${rm('YC')}`, { runTime: 1.2 }));
    await ctx.play(AnimGroup([segFlash(fYp, fC, K.white, 0.8), segFlash(fY, fC, K.muted, 0.8)]));
  });

  beat('same-point', {
    learn: 'Y′ and Y lie on BC at the same distance from C. By the Ruler Postulate that’s one point: Y′ is Y, so AY passes through P.',
    teach: 'Watch Y slide onto Y′.',
    ask: 'Why are Y′ and Y the same point, and what does that prove?',
    answer: 'They lie on the same side of C along BC at the same distance from C; by the Ruler Postulate each distance belongs to exactly one point, so Y′ = Y. Then AY is the segment AY′, which passes through P: the three cevians meet, the second promise.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(tweenS('pY', M.Y, 1.4));
    S.feet.Y = ptMob(ctx, fY, 'Y', { dir: SIDE_OUT.Y });
    await ctx.play(AnimGroup([fadeAnim([S.ghost.mobs, S.Yp.mobs], 0.6), S.feet.Y.show(0.6)]));
    kill(S.ghost.mobs, S.Yp.mobs); S.ghost = null; S.Yp = null;
    await ctx.play(AnimGroup([segFlash(fA, fY, K.white, 0.9), S.P.flash()]));
  });

  // ================================================================== the hook resolved
  const HOOK_SAY = {
    yes: 'Right. The product is 1, so the cevians meet, and the drawing agrees.',
    other: 'The numbers decide it: $\\tfrac42 \\cdot \\tfrac23 \\cdot \\tfrac34 = 1$, so by Ceva’s Theorem the cevians meet.',
  };
  beat('hook-resolved', {
    learn: 'Back to 4, 2, 2, 3, 3, 4. The product is ${\\tfrac42 \\cdot \\tfrac23 \\cdot \\tfrac34 = 1}$, so by Ceva’s Theorem the cevians meet. No drawing needed.',
    teach: 'Compare your guess with the answer.',
    ask: 'Do the cevians with AX = 4, XB = 2, BY = 2, YC = 3, CZ = 3, ZA = 4 meet? (The guess from the start is judged here.)',
    answer: 'Yes. AX/XB · BY/YC · CZ/ZA = 4/2 · 2/3 · 3/4 = 1, so by Ceva’s Theorem the cevians meet; the drawing then confirms it.',
  }, async (ctx) => {
    ctx.tint([['\\tfrac42', K.gold], ['\\tfrac23', K.pink], ['\\tfrac34', K.lav]]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    const gone = [Q && Q.mobs, S.bcLab, Object.values(S.cev), S.P && S.P.mobs];
    await ctx.play(fadeAnim(gone, 0.6));
    kill(gone); S.bcLab = null; S.P = null;
    S.lens = lenLabels(ctx);
    const w = (S.hookW = hookOptions(ctx));
    w.setDraft(S.hookPick || 'yes');
    w.lock();
    const E2 = (S.eqs = FIG.eqs(ctx, { slots: 1, width: 300, size: 20, narrowSize: 16, place: 'top' }));
    await ctx.play(group([cam(ctx, mBox(ctx), merge(w.inset(), E2.inset()), 0.7), w.show(), LaggedStart(Object.values(S.lens).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(E2.write('h', PRODUCT, 0));
    const L = S.lens;
    // the numbers fly in from their labels, and "= 1" writes on the same row
    await ctx.play(E2.morph('h', `${gold('\\dfrac{4}{2}')}\\cdot${pink('\\dfrac{2}{3}')}\\cdot${lav('\\dfrac{3}{4}')} = 1`, { extra: [L.AX, L.XB, L.BY, L.YC, L.CZ, L.ZA], runTime: 1.4 }));
    S.cev = { A: segMob(fA, fY, K.white, lw(ctx), 8), B: segMob(fB, fZ, K.white, lw(ctx), 8), C: segMob(fC, fX, K.white, lw(ctx), 8) };
    await ctx.play(LaggedStart(['A', 'B', 'C'].map((k) => Create(S.cev[k], { runTime: 0.6 })), { lagRatio: 0.5 }));
    S.P = ptMob(ctx, fP, 'P', { dir: P_DIR, z: 19 });
    await ctx.play(S.P.show());
    say(ctx, S.hookPick === 'yes' ? HOOK_SAY.yes : HOOK_SAY.other, 'Compare your guess with the blue answer.');
    await ctx.play(w.reveal('yes'));
  });

  // ================================================================== your turn: △POI
  const YT = WD.YT;
  const YG = [(YT.P[0] + YT.O[0] + YT.I[0]) / 3, (YT.P[1] + YT.O[1] + YT.I[1]) / 3];
  const YT_ITEMS = [{ id: 'n5', text: '5' }, { id: 'n6', text: '6' }, { id: 'n16', text: '1/6' }, { id: 'n15', text: '1.5' }];
  const YT_SAY = {
    n6: 'Right: IA = 6 · AP. The next step shows why.',
    n5: '5 comes from adding 2 and 3. But Ceva’s Theorem multiplies the ratios, so the 2 and the 3 multiply.',
    n16: 'That’s $\\tfrac{AP}{IA}$, upside down. Read each ratio going around in one direction, and $\\tfrac{IA}{AP}$ comes out 6.',
    n15: 'That divides 3 by 2. Ceva’s Theorem multiplies: ${\\tfrac12 \\cdot \\tfrac13 \\cdot \\tfrac{IA}{AP} = 1}$, so ${\\tfrac{IA}{AP} = 6}$.',
  };
  const ytBox = (ctx) => (ctx.narrow ? [-3.6, -2.7, 3.6, 3.5] : YT.BOX);
  beat('your-turn', {
    learn: 'Your turn. Cevians PR, OA and IE of △POI meet at one point. EO = 2 · PE and RI = 3 · OR. IA is how many times AP?',
    teach: 'Tap one of the four number boxes below.',
    ask: 'Cevians PR, OA and IE of △POI meet at one point; EO = 2 · PE and RI = 3 · OR. IA is how many times AP?',
    answer: '6. Going around, PE/EO = 1/2 and OR/RI = 1/3; by Ceva’s Theorem 1/2 · 1/3 · IA/AP = 1, so IA/AP = 6. The tempting 5 adds 2 and 3, but the ratios multiply.',
  }, async (ctx) => {
    ctx.tint([[up('\\tfrac{PE}{EO}'), K.gold], [up('\\tfrac{OR}{RI}'), K.pink], [up('\\tfrac{IA}{AP}'), K.lav]]);
    ctx.say();
    await wipe(ctx, 0.6);
    for (const k of ['cor', 'sides', 'pieces', 'feet', 'cev', 'gap', 'meet', 'P', 'eqs', 'lens', 'hookW']) S[k] = null;
    camNow(ctx, ytBox(ctx));
    const away2 = (p) => heading(YG, p);
    S.yP = { P: ptMob(ctx, YT.P, 'P', { dir: away2(YT.P) }), O: ptMob(ctx, YT.O, 'O', { dir: away2(YT.O) }), I: ptMob(ctx, YT.I, 'I', { dir: 90 }) };
    const small = { r: 4, size: ctx.narrow ? 16 : 18 };
    S.yF = { E: ptMob(ctx, YT.E, 'E', Object.assign({ dir: -90 }, small)), R: ptMob(ctx, YT.R, 'R', Object.assign({ dir: 60 }, small)), A: ptMob(ctx, YT.A, 'A', Object.assign({ dir: 160 }, small)) };
    const pw = ctx.narrow ? 3.5 : 4.5;
    S.yPieces = [segMob(YT.P, YT.E, K.gold, pw, 10), segMob(YT.E, YT.O, K.gold, pw, 10), segMob(YT.O, YT.R, K.pink, pw, 10),
      segMob(YT.R, YT.I, K.pink, pw, 10), segMob(YT.I, YT.A, K.lav, pw, 10), segMob(YT.A, YT.P, K.lav, pw, 10)];
    S.yCev = [segMob(YT.P, YT.R, K.white, lw(ctx), 8), segMob(YT.O, YT.A, K.white, lw(ctx), 8), segMob(YT.I, YT.E, K.white, lw(ctx), 8)];
    S.yMeet = new Dot(YT.M, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 18 });
    await ctx.play(AnimGroup([LaggedStart(S.yPieces.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }), ...Object.values(S.yP).map((p) => p.show())]));
    await ctx.play(AnimGroup([LaggedStart(S.yCev.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }), ...Object.values(S.yF).map((p) => p.show())]));
    await ctx.play(FadeIn(S.yMeet, { runTime: 0.4 }));
    const off = ctx.narrow ? 0.5 : 0.42;
    S.yL = {
      PE: glabel(ctx, rm('PE'), besideAt(YT.P, YT.E, YG, off)), EO: glabel(ctx, `2\\cdot${rm('PE')}`, besideAt(YT.E, YT.O, YG, off)),
      OR: glabel(ctx, rm('OR'), (([x, y]) => [x + 0.08, y - 0.12])(besideAt(YT.O, YT.R, YG, off))), RI: glabel(ctx, `3\\cdot${rm('OR')}`, besideAt(YT.R, YT.I, YG, off + 0.3)),
      IA: glabel(ctx, '?', besideAt(YT.I, YT.A, YG, off)),
    };
    await ctx.play(LaggedStart(Object.values(S.yL).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    const w = (S.ytW = options(ctx, YT_ITEMS, { layout: 'row', markWrong: true }));
    await ctx.play(group([cam(ctx, ytBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'n6' });
    say(ctx, YT_SAY[g] || YT_SAY.n5, g === 'n6' ? 'IA is 6 times AP.' : 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('n6'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  const fry = (a, b) => `\\dfrac{${rm(a)}}{${rm(b)}}`;
  beat('your-turn-why', {
    learn: 'Going around: ${\\tfrac{PE}{EO} = \\tfrac12}$ and ${\\tfrac{OR}{RI} = \\tfrac13}$. Their product with $\\tfrac{IA}{AP}$ is 1, so ${\\tfrac{IA}{AP} = 2 \\cdot 3 = 6}$. Ratios multiply; they don’t add.',
    teach: 'Watch 1/2 and 1/3 fly into the product.',
    ask: 'How does Ceva’s Theorem give IA = 6 · AP?',
    answer: 'Read the ratios going around △POI: PE/EO = 1/2 (since EO = 2 · PE) and OR/RI = 1/3 (since RI = 3 · OR). The cevians meet, so 1/2 · 1/3 · IA/AP = 1, and IA/AP = 6. Adding 2 and 3 to get 5 treats the ratios as if they added; they multiply.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 280, size: 19, narrowSize: 15 }));
    await ctx.play(group([w && w.hide(), cam(ctx, ytBox(ctx), Q.inset(), 0.7)]));
    for (const [a, b, c] of [['P', 'E', 'O'], ['O', 'R', 'I'], ['I', 'A', 'P']]) {
      await ctx.play(LaggedStart([segFlash(YT[a], YT[b], K.white, 0.5), segFlash(YT[b], YT[c], K.white, 0.5)], { lagRatio: 0.7 }));
    }
    await ctx.play(Q.write('y', `${gold(fry('PE', 'EO'))}\\cdot${pink(fry('OR', 'RI'))}\\cdot${lav(fry('IA', 'AP'))} = 1`, 0));
    await ctx.play(Q.morph('y', `${gold('\\dfrac{1}{2}')}\\cdot${pink('\\dfrac{1}{3}')}\\cdot${lav(fry('IA', 'AP'))} = 1`, { extra: [S.yL.EO, S.yL.RI], runTime: 1.3 }));
    await ctx.play(Q.write('six', `${lav(fry('IA', 'AP'))} = 2 \\cdot 3 = 6`, 1));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A cevian runs from a corner of a triangle to a point on the side across from it.',
    'Three cevians meet exactly when the three side ratios, read going around, multiply to 1.',
    'The proof: parallels make similar triangles, and the lengths cancel.',
    'So you can test whether cevians meet from lengths alone.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. Ceva’s Theorem turns a question about lines meeting into a little arithmetic.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'A cevian runs from a corner to a point on the side across from it; three cevians meet exactly when the three side ratios, read going around, multiply to 1 (Ceva’s Theorem); the proof uses parallels to make similar triangles whose lengths cancel; so concurrency can be tested from lengths alone.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    for (const k of ['yP', 'yF', 'yPieces', 'yCev', 'yMeet', 'yL', 'eqs']) S[k] = null;
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'A stick rests on a support at its midpoint. Where would a triangle cut from a board balance? Where three special cevians meet.',
    teach: 'Next: the balance point of a triangle.',
    ask: 'Where would a triangle cut from a board balance on a support?',
    answer: 'The next lesson answers it: at the point where three special cevians of the triangle meet.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.keep = null;
    camNow(ctx, TZ.BOX);
    const [s0, s1] = TZ.STICK, m = mid(s0, s1);
    const stick = new PathMob([s0, s1], { stroke: K.muted, width: ctx.narrow ? 5 : 7, z: 6, cap: 'round' });
    const wedge = (tip) => new PathMob([[tip[0] - 0.3, tip[1] - 0.5], [tip[0] + 0.3, tip[1] - 0.5], tip], { closed: true, stroke: K.muted, width: 1.8, z: 5 });
    const sup = wedge([m[0], m[1] - 0.08]);
    await ctx.play(Create(sup, { runTime: 0.6 }));
    await ctx.play(Create(stick, { runTime: 0.8 }));
    const tri = new PathMob([TZ.A, TZ.B, TZ.C], { closed: true, stroke: K.muted, width: 2, z: 6, style: { fill: K.muted, fillOpacity: 0.15 } });
    const below = wedge([0, -1.85]);
    const q = qmark(ctx, [0, -1.45], K.muted);
    await ctx.play(Create(tri, { runTime: 0.9 }));
    await ctx.play(AnimGroup([Create(below, { runTime: 0.6 }), FadeIn(q, { runTime: 0.6 })]));
  });

  root.LESSON = { title: 'Ceva\'s Theorem', beats, tint: TINT };
})(window);
