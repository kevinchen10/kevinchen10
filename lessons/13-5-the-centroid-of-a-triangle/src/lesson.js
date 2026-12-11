// "The Centroid of a Triangle": the opening quote, then the beats, written for someone meeting the topic for the first
// time: every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each
// reveal, and before each proof trick (using Ceva's Theorem for the medians, the bigger triangle for the altitudes) a
// beat on what we need and a beat that poses the idea. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (stick) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: pink the medians and the centroid's dot; violet (periwinkle) the altitudes, their lines and
// the orthocenter's dot; lavender the circumcenter and the sides' perpendicular bisectors; gold the incenter and the
// angle bisectors; teal live readouts and equal distances. Triangles, points, names and marks white; the stick, the
// board's fill and the supports gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Transform, Succession } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { mid, dist, lerp, rm, heading } = FIG;
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  // Every beat lasts at least MIN_BEAT seconds of animation time: on a phone, a tap on Continue that comes too soon
  // after the one that started the beat reads as a double tap and is ignored.
  const MIN_BEAT = 1.5;
  // letter fractions in captions are set upright, like the point names and the equation lines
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
  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(name.replace(/^([A-Za-z]+)('*)$/, (_, a, q) => `\\mathrm{${a}}${q}`), { at: P, size, color: o.nameColor || K.white, z: 17 });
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
  function shade(pts, opacity = 0.16, color = K.white, z = 2) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z, style: { fill: color, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.white) => AN.arc(ctx.scene, v, p, q, { right: true, rpx: ctx.narrow ? 10 : 12, color, width: 1.8, label: '', z: 13 });
  const amark = (ctx, v, p, q, n = 1) => Array.from({ length: n }, (_, i) => AN.arc(ctx.scene, v, p, q, { rpx: (ctx.narrow ? 26 : 32) + 5 * i, color: K.white, width: 1.8, label: '', z: 13, right: false }));
  const ticks = (ctx, p, q, n = 1, at = 0.5) => CH5.ticks(ctx.scene, p, q, n, { color: K.white, len: 10, at, z: 14 });
  const words = (ctx, s, at, color = K.muted, o = {}) => E.Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color, z: 18 }, o));
  const qmark = (ctx, at, color = K.muted) => new Label('?', { at, size: ctx.narrow ? 16 : 19, color, z: 18 });
  // words beside point p, gap px away along heading deg (or a function returning one), aligned so they grow away from p
  function tag(ctx, s, p, deg, color, o = {}) {
    const t = words(ctx, s, fn(p), color, o);
    t.addUpdater(() => {
      const d = at0(deg) * RAD, c = Math.cos(d), sn = Math.sin(d), g = (o.gap ?? 14) * ctx.uiScale;
      t.dx = c * g; t.dy = -sn * g;
      t.align = c > 0.35 ? 'left' : c < -0.35 ? 'right' : 'center';
      t.valign = sn > 0.35 ? 'bottom' : sn < -0.35 ? 'top' : 'middle';
    });
    return t;
  }
  // the line through p and q, clipped to a box
  const clipped = (p, q, box) => G.clipLine(p, q, box) || [p, q];

  // ---- cards (our wording)
  const MEDIANS_CARD = { title: 'Medians Theorem', text: 'The three medians of a triangle are concurrent, at its centroid.' };
  const ALT_CARD = { title: 'Altitudes Theorem', text: 'The lines containing a triangle’s three altitudes are concurrent, at its orthocenter.' };
  function showCard(ctx, spec) {
    const C = CH8.card(ctx.scene, Object.assign({ place: ctx.narrow ? 'bottom' : 'right' }, spec));
    S.card = C;
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

  // ---- tints: one color per family of lines, in the words too
  const TINT = [['median', K.pink, 'text'], ['medians', K.pink, 'text'], ['centroid', K.pink, 'text'],
    ['altitude', K.violet, 'text'], ['altitudes', K.violet, 'text'], ['orthocenter', K.violet, 'text']];
  const CENTER_TINT = [['circumcenter', K.lav, 'text'], ['incenter', K.gold, 'text']];

  // ================================================================== the hook: a stick, then a board
  const ST = WD.STICK;
  beat('stick', {
    learn: 'Where should you hold up a wooden stick so that it balances? If it’s equally thick all along, the answer is clear: right at its midpoint, M.',
    teach: 'Look at where the stick rests.',
    ask: 'Where must a stick of even thickness be held up so that it balances?',
    answer: 'At its midpoint: the two halves are alike, so neither side is heavier.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, ST.BOX);
    const h = ST.T / 2;
    S.bar = new PathMob([[ST.L[0], -h], [ST.R[0], -h], [ST.R[0], h], [ST.L[0], h]], { closed: true, stroke: K.muted, width: 1.5, z: 8, style: { fill: K.muted, fillOpacity: 0.55 } });
    S.wedge = new PathMob([[-0.45, -1.05], [0.45, -1.05], [0, -h]], { closed: true, stroke: K.muted, width: 1.8, z: 7, style: { fill: K.muted, fillOpacity: 0.2 } });
    S.M = ptMob(ctx, ST.M, 'M', { dir: 90, off: 4 });
    await ctx.play(Create(S.bar, { runTime: 1 }));
    await ctx.play(Create(S.wedge, { runTime: 0.7 }));
    await ctx.play(S.M.show(0.6));
  });

  beat('segment-cg', {
    learn: 'That balance point is the stick’s *center of gravity*. A segment weighs nothing, but we call its midpoint its center of gravity too.',
    teach: 'Read the label at M.',
    ask: 'What is a center of gravity, and where is a segment’s?',
    answer: 'The point where an object can be held up and balance. A stick of even thickness balances at its midpoint, so we say a segment’s center of gravity is its midpoint, though a segment has no weight.',
  }, async (ctx) => {
    ctx.say();
    S.seg = segMob(ST.L, ST.R, K.white, lw(ctx), 10);
    S.ends = [ST.L, ST.R].map((p) => new Dot(p, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 16 }));
    await ctx.play(AnimGroup([fadeAnim([S.bar, S.wedge], 0.8), Create(S.seg, { runTime: 0.9 }), ...S.ends.map((d) => FadeIn(d, { runTime: 0.6 }))]));
    kill(S.bar, S.wedge); S.bar = null; S.wedge = null;
    S.cg = words(ctx, 'center of gravity', [0, -0.75], K.white);
    await ctx.play(Write(S.cg, { runTime: 0.8 }));
    await ctx.play(S.M.flash());
  });

  // ---- the board: its outline, fill and corner names
  const BD = WD.BOARD;
  const PTS = { A: BD.A, B: BD.B, C: BD.C };
  const bBox = (ctx) => (ctx.narrow ? [-4.8, -2.7, 3.8, 3.2] : BD.BOX);
  const away = (p) => heading(BD.CEN, p);
  function boardFig(ctx, fill = true) {
    S.fill = fill ? shade([BD.A, BD.B, BD.C], 0.3, K.muted, 2) : null;
    S.sides = [segMob(BD.A, BD.B, K.white, lw(ctx)), segMob(BD.B, BD.C, K.white, lw(ctx)), segMob(BD.C, BD.A, K.white, lw(ctx))];
    S.cor = { A: ptMob(ctx, BD.A, 'A', { dir: away(BD.A) }), B: ptMob(ctx, BD.B, 'B', { dir: away(BD.B) }), C: ptMob(ctx, BD.C, 'C', { dir: 90 }) };
  }
  const boardShow = () => Succession([
    AnimGroup([LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...Object.values(S.cor).map((c) => c.show())]),
    S.fill && FadeIn(S.fill, { runTime: 0.6 }),
  ].filter(Boolean));
  const boardMobs = () => [S.fill, S.sides, S.cor && Object.values(S.cor).map((c) => c.mobs)];
  // is p on the board △ABC (edges included)? and the nearest point a little inside it
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const onBoard = (p) => { const s = [cross(BD.A, BD.B, p), cross(BD.B, BD.C, p), cross(BD.C, BD.A, p)]; return s.every((x) => x >= -1e-9) || s.every((x) => x <= 1e-9); };
  function intoBoard(p) {
    let best = null, bd = Infinity;
    for (const [a, b] of [[BD.A, BD.B], [BD.B, BD.C], [BD.C, BD.A]]) {
      const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])));
      const q = [a[0] + t * d[0], a[1] + t * d[1]], e = dist(p, q);
      if (e < bd) { bd = e; best = q; }
    }
    const q = lerp(best, BD.CEN, 0.12 / Math.max(0.12, dist(best, BD.CEN)));
    return [Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000];
  }

  beat('board', {
    learn: 'Now cut a board of even thickness into a triangle whose three sides are all different. Where would it balance on a single point?',
    teach: 'Look at the triangular board.',
    ask: 'Where would a triangular board of even thickness, with three different sides, balance on a single point?',
    answer: 'That is the question of the lesson; it is answered later: at the point where the triangle’s three medians meet, its centroid.',
  }, async (ctx) => {
    ctx.say();
    const old = [S.seg, S.ends, S.cg, S.M && S.M.mobs];
    await ctx.play(fadeAnim(old, 0.6));
    kill(old); S.seg = null; S.ends = null; S.cg = null; S.M = null;
    await ctx.play(cam(ctx, bBox(ctx), {}, 0.6));
    boardFig(ctx);
    await ctx.play(boardShow());
  });

  beat('board-guess', {
    learn: 'Tap the spot on the board where you think it would balance. We’ll find the true spot later in the lesson.',
    teach: 'Tap one spot on the gray board.',
    ask: 'Where do you think the triangular board balances?',
    answer: 'Held until later in the lesson: at the centroid, the point where the three medians meet, about (0.33, −0.53) here.',
  }, async (ctx) => {
    ctx.say();
    const g = (S.pg = CH8.pointGuess(ctx.scene, { id: 'board', bounds: [BD.A[0], BD.A[1], BD.B[0], BD.C[1]], label: 'Tap the board where you think it balances' }));
    // the guess must sit on the board: a tap outside △ABC moves to the nearest point just inside it
    let fixing = false;
    g.onDraft((p) => {
      if (fixing || onBoard(p)) return;
      fixing = true;
      try { g.setDraft(intoBoard(p)); } finally { fixing = false; }
    });
    S.boardPick = await ctx.ask(g, { default: BD.CEN });
    g.lock();
    say(ctx, 'Saved. Your yellow dot stays on the board. First, let’s test the two centers we already know.', 'Your guess is saved for later.');
    await ctx.wait(1.2);
  });

  // ================================================================== not the circumcenter, not the incenter
  // a center found earlier: its family drawn thin, its dot, its name and the gray words "not here"
  // On a phone the board is small, so the two words keep their learning-mode size in teaching mode too (12 px, `gap` px out),
  // and `nudge` px slides them sideways.
  async function notHere(ctx, kind, color, at, name, deg, gap, nudge = 0) {
    const fam = CH13.family(ctx.scene, PTS, kind, { color, width: 1.6, marks: false, box: bBox(ctx), meet: { color, r: 6 } });
    await ctx.play(fam.show({ lag: 0.3, runTime: 0.7 }));
    await ctx.play(fam.showMeet());
    const ui = ctx.uiScale, so = ctx.narrow ? { size: 12 / ui, gap: gap / ui } : { gap };
    const nm = tag(ctx, name, at, deg, color, so);
    const no = tag(ctx, 'not here', at, deg, K.muted, Object.assign({ dy: 0 }, so));
    nm.addUpdater(() => { nm.dx += nudge; });
    no.addUpdater(() => { no.dx += nudge; no.dy += ctx.narrow ? 13 : 19 * ctx.uiScale; });
    await ctx.play(Write(nm, { runTime: 0.6 }));
    await ctx.play(Write(no, { runTime: 0.5 }));
    await ctx.play(AnimGroup(['A', 'B', 'C'].map((k) => fam.line(k).hide())));
    return { fam, labs: [nm, no] };
  }
  beat('not-circum', {
    learn: 'Is it the circumcenter? A real board won’t balance there, and for some triangles that point even lies outside the board.',
    teach: 'Look at the circumcenter.',
    ask: 'Does a triangular board balance at its circumcenter?',
    answer: 'No. Tried with a real board, it does not balance there; and for some triangles the circumcenter lies outside the triangle, where no board is at all.',
  }, async (ctx) => {
    ctx.tint(CENTER_TINT);
    ctx.say();
    // on a phone, smaller and just below, a little left: clear of the sides and of a guess's crosshair at the centroid
    S.circ = await notHere(ctx, 'perpBisector', K.lav, BD.CIRC, 'circumcenter', ctx.narrow ? 252 : 270, ctx.narrow ? 18 : 10, ctx.narrow ? -7 : 0);
  });

  beat('not-in', {
    learn: 'Is it the incenter? A real board won’t balance there either. A third set of lines decides where it balances.',
    teach: 'Look at the incenter.',
    ask: 'Does a triangular board balance at its incenter?',
    answer: 'No. Tried with a real board, it does not balance at the incenter either; a third set of lines decides the balance point.',
  }, async (ctx) => {
    ctx.say();
    S.inc = await notHere(ctx, 'angleBisector', K.gold, BD.INC, 'incenter', ctx.narrow ? -58 : 40, ctx.narrow ? 14 : 10, ctx.narrow ? -5 : 0); // on a phone, below and right, inside BC
  });

  // ================================================================== the medians
  const ME = { A: ['Y', BD.Y, -20], B: ['Z', BD.Z, 150], C: ['X', BD.X, -90] };
  beat('median-word', {
    learn: 'A cevian from a corner to the midpoint of the side across from it is called a *median*. Here AY is the median from A.',
    teach: 'Watch the median from A draw.',
    ask: 'What is a median of a triangle?',
    answer: 'A cevian from a corner to the midpoint of the side across from it. Here Y is the midpoint of BC, and AY is the median from A.',
  }, async (ctx) => {
    ctx.say();
    const gone = [S.circ && S.circ.fam.mobs, S.circ && S.circ.labs, S.inc && S.inc.fam.mobs, S.inc && S.inc.labs];
    await ctx.play(fadeAnim(gone, 0.6));
    kill(gone); S.circ = null; S.inc = null;
    S.med = CH13.family(ctx.scene, PTS, 'median', { color: K.pink, width: lw(ctx) + 0.4, marks: true, meet: { color: K.pink, r: 6 } });
    S.mids = {};
    for (const k of ['A', 'B', 'C']) { const [n, p, d] = ME[k]; S.mids[n] = ptMob(ctx, p, n, { dir: d, r: 4 }); }
    await ctx.play(S.mids.Y.show(0.6));
    await ctx.play(S.med.show({ ids: ['A'], runTime: 1 }));
  });

  beat('three-medians', {
    learn: 'Z and X are the midpoints of CA and AB, so BZ and CX are medians too. Every triangle has three medians, one from each corner.',
    teach: 'Watch the other two medians draw.',
    ask: 'How many medians does a triangle have?',
    answer: 'Three, one from each corner: here AY, BZ and CX, ending at the midpoints Y, Z and X of the opposite sides.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.mids.Z.show(0.6), S.mids.X.show(0.6)]));
    await ctx.play(S.med.show({ ids: ['B', 'C'], runTime: 0.9, lag: 0.6 }));
  });

  const MEET_ITEMS = [{ id: 'always', text: 'Yes, always' }, { id: 'some', text: 'Only in some triangles' }, { id: 'never', text: 'Never exactly' }];
  const MEET_SAY = {
    always: 'Right, always. A theorem about three cevians proves it in one line.',
    other: 'They always meet, in every triangle. A theorem about three cevians proves it in one line.',
  };
  beat('concurrent-guess', {
    learn: 'In this triangle, the three medians seem to cross at one point. Do the three medians of every triangle meet at one point?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Do the three medians of every triangle meet at one point?',
    answer: 'Yes, always: in every triangle the three medians pass through one point. A theorem about three cevians (Ceva’s Theorem) proves it in one line.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.meetW = options(ctx, MEET_ITEMS));
    await ctx.play(group([cam(ctx, bBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'always' });
    say(ctx, g === 'always' ? MEET_SAY.always : MEET_SAY.other, 'Watch the proof over the next steps.');
    await ctx.play(w.reveal('always'));
    await ctx.wait(1.2);
  });

  // ---- the proof by Ceva's Theorem
  const fr = (a, b) => `\\dfrac{${rm(a)}}{${rm(b)}}`;
  const PRODUCT = `${fr('AX', 'XB')}\\cdot${fr('BY', 'YC')}\\cdot${fr('CZ', 'ZA')}`;
  const eqsOpts = () => ({ slots: 2, width: 280, size: 21, narrowSize: 17 });
  beat('ceva-idea', {
    learn: 'Each median is a cevian, so Ceva’s Theorem applies: they meet exactly when ${\\tfrac{AX}{XB}\\cdot\\tfrac{BY}{YC}\\cdot\\tfrac{CZ}{ZA} = 1}$. What is each ratio here?',
    teach: 'Read the product of the three ratios.',
    ask: 'Which theorem can decide whether the three medians meet, and what does it need?',
    answer: 'Ceva’s Theorem, because each median is a cevian: the three meet exactly when AX/XB · BY/YC · CZ/ZA = 1. So we need the three ratios.',
  }, async (ctx) => {
    ctx.say();
    const w = S.meetW; S.meetW = null;
    const Q = (S.eqs = FIG.eqs(ctx, eqsOpts()));
    await ctx.play(group([w && w.hide(), cam(ctx, bBox(ctx), Q.inset(), 0.7)]));
    await ctx.play(Q.write('p', PRODUCT, 0));
    await ctx.wait(1.5); // a moment to think before the next step answers it
  });

  beat('ceva-do', {
    learn: 'X, Y and Z are midpoints, so AX = XB, BY = YC and CZ = ZA: each ratio is 1. The product is ${1\\cdot 1\\cdot 1 = 1}$, so the medians meet.',
    teach: 'Watch each ratio become 1.',
    ask: 'Why is the product of the three ratios 1 for the medians?',
    answer: 'X, Y and Z are midpoints, so each side is cut into two equal pieces and each ratio is 1; the product is 1 · 1 · 1 = 1, so by Ceva’s Theorem the three medians meet.',
  }, async (ctx) => {
    ctx.say();
    const pairs = [[BD.A, BD.X, BD.B], [BD.B, BD.Y, BD.C], [BD.C, BD.Z, BD.A]];
    for (const [p, m, q] of pairs) {
      await ctx.play(LaggedStart([segFlash(p, m, K.white, 0.5), segFlash(m, q, K.white, 0.5)], { lagRatio: 0.6 }));
    }
    await ctx.play(S.eqs.morph('p', '1\\cdot 1\\cdot 1 = 1', { runTime: 1.3 }));
  });

  beat('centroid-word', {
    learn: 'The point where the three medians of a triangle meet is called its *centroid*. Here it’s the pink dot.',
    teach: 'Read the label by the pink dot.',
    ask: 'What is the centroid of a triangle?',
    answer: 'The point where its three medians meet (the pink dot).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && fadeAnim(Q.mobs, 0.5), cam(ctx, bBox(ctx), {}, 0.7)]));
    if (Q) kill(Q.mobs);
    await ctx.play(S.med.showMeet());
    // on a phone, under the median from A, at its learning-mode size in teaching mode too (the board is small)
    S.cenLab = tag(ctx, 'centroid', BD.CEN, ctx.narrow ? 218 : 172, K.pink, ctx.narrow ? { gap: 24 / ctx.uiScale, size: 13 / ctx.uiScale } : { gap: 24 });
    await ctx.play(Write(S.cenLab, { runTime: 0.7 }));
    await ctx.play(Indicate(S.med.mobs.filter((m) => m instanceof Dot), { scale: 1.8, runTime: 0.8 }));
  });

  beat('medians-card', {
    learn: 'That’s the Medians Theorem: the three medians of any triangle are concurrent, at its centroid.',
    teach: 'Read the theorem card.',
    ask: 'What does the Medians Theorem say?',
    answer: 'The three medians of a triangle are concurrent: they all pass through one point, the centroid.',
  }, async (ctx) => {
    ctx.say();
    const C = showCard(ctx, MEDIANS_CARD);
    await ctx.play(group([cam(ctx, bBox(ctx), C.inset(), 0.7), C.show()]));
  });

  const BOARD_SAY = {
    right: 'Right on it: your yellow dot is on the centroid, where the board rests level on its support.',
    wrong: 'Your yellow dot is off. The board rests level on a support at the blue dot, the centroid.',
  };
  beat('board-resolved', {
    learn: 'Archimedes, the ancient Greek scientist, showed that the centroid is the board’s center of gravity. It balances right there.',
    teach: 'Compare your yellow dot with the blue one.',
    ask: 'Where does the triangular board balance? (The tap from the start is judged here.)',
    answer: 'At its centroid, where the three medians meet, here about (0.33, −0.53): Archimedes showed that a board of even thickness balances at its centroid. Not the circumcenter, not the incenter. A tap within 0.4 of it counts as right.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, bBox(ctx), {}, 0.7)]));
    // the support: a gray disc under the board at the centroid, wider than the guess's dot so its rim shows
    S.support = new Dot(BD.CEN, { r: ctx.narrow ? 17 : 20, style: { fill: K.muted, fillOpacity: 0.45, stroke: K.muted, width: 2 }, z: 1 });
    await ctx.play(AnimGroup([Indicate(S.fill, { scale: 1.02, runTime: 0.7 }), FadeIn(S.support, { runTime: 0.7 })]));
    const g = S.pg;
    if (g) {
      if (!g.draft) g.setDraft(S.boardPick || BD.CEN);
      g.lock();
      await ctx.play(g.reveal(BD.CEN, { tol: BD.TOL }));
      say(ctx, g.judged() === 'right' ? BOARD_SAY.right : BOARD_SAY.wrong, 'Compare your yellow dot with the blue one.');
    }
    await ctx.wait(0.8);
  });

  // ================================================================== drag the board's corner C
  const DR = WD.DRAG;
  const KIND_WORD = { acute: 'acute', right: 'right', obtuse: 'obtuse' };
  const inBox = (p, b, pad = 0) => p && p[0] >= b[0] + pad && p[0] <= b[2] - pad && p[1] >= b[1] + pad && p[1] <= b[3] - pad;
  // the drag triangle and one family of its lines, following C
  function dragFig(ctx, kind) {
    const altitude = kind === 'altitude';
    const T = (S.dtri = CH13.tri(ctx.scene, { A: BD.A, B: BD.B, C: DR.START }, {
      handles: ['C'], bounds: DR.C_BOX, minAngle: 18, snap: { right: 4 }, poly: { width: lw(ctx) },
      valid: altitude ? (m) => inBox(FIG.orthocenter(m.A, m.B, m.C), DR.OBOX, 0.3) : undefined,
    }));
    const color = altitude ? K.violet : K.pink;
    S.dfam = CH13.family(ctx.scene, T, kind, { color, width: lw(ctx) + 0.4, marks: true, box: DR.OBOX, meet: { name: altitude ? 'O' : '', color, r: 6, nameDir: altitude ? oNameDir(ctx, T) : 45 } });
    return T;
  }
  // where O's name goes as the triangle changes: the heading at O farthest from every altitude line through it, keeping a
  // wider berth from a right-angle square at a foot close by and from a corner's name when O sits at that corner
  function oNameDir(ctx, T) {
    let last = 105;
    const ang = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };
    return () => {
      const A = T.pt('A'), B = T.pt('B'), C = T.pt('C'), O = FIG.orthocenter(A, B, C);
      if (!O) return last;
      const px = ctx.scene.cam.s / ctx.uiScale, obs = [], g = FIG.centroid(A, B, C);
      for (const [v, p, q] of [[A, B, C], [B, C, A], [C, A, B]]) {
        const f = FIG.foot(v, p, q);
        if (dist(O, v) * px > 2) obs.push([heading(O, v), 0]);
        if (dist(O, f) * px > 2) obs.push([heading(O, f), dist(O, f) * px < 40 ? 30 : 0]);
        if (dist(O, v) * px < 40) obs.push([heading(g, v), 40]);
      }
      const score = (t) => Math.min(...obs.map(([h, m]) => ang(t, h) - m));
      let best = last, bs = -Infinity;
      for (let t = 0; t < 360; t += 5) { const sc = score(t); if (sc > bs) { bs = sc; best = t; } }
      if (bs > score(last) + 8) last = best; // a small gain is not worth a jump
      return last;
    };
  }
  const dBox = (ctx, kind) => (kind === 'altitude' ? DR.OBOX : DR.BOX);
  function readRows(ctx, T, st) {
    const ang = (k) => () => T.angles()[k];
    return [
      { id: 'kind', text: () => `kind: ${KIND_WORD[T.kind()] || T.kind()}`, color: K.white },
      { id: 'A', label: '\\measuredangle A', value: ang('A'), unit: '°', dp: 0 },
      { id: 'B', label: '\\measuredangle B', value: ang('B'), unit: '°', dp: 0 },
      { id: 'C', label: '\\measuredangle C', value: ang('C'), unit: '°', dp: 0 },
      { id: 'shapes', text: () => `shapes: ${st.kinds.length} of 3`, color: K.muted },
    ];
  }
  // the explore shared by both drags: acute is where it starts; right and obtuse are left to find
  async function dragExplore(ctx, kind, doneSay, doneTeach) {
    const st = ctx.store;
    if (!st.kinds) st.kinds = ['acute'];
    await wipe(ctx, 0.6);
    for (const k of ['pg', 'fill', 'sides', 'cor', 'med', 'mids', 'cenLab', 'support', 'alt', 'feet', 'Ocor', 'Olab', 'card', 'yt', 'ytW']) S[k] = null;
    const T = dragFig(ctx, kind);
    camNow(ctx, dBox(ctx, kind));
    const R = (S.read = CH7.readout(ctx.scene, readRows(ctx, T, st)));
    if (st.tri) T.setDraft(st.tri);
    await ctx.play(group([cam(ctx, dBox(ctx, kind), R.inset(), 0.5), T.show(), R.show()]));
    await ctx.play(AnimGroup([S.dfam.show({ lag: 0.2, runTime: 0.6 }), S.dfam.showMeet()]));
    if (st.kinds.length >= 3) say(ctx, doneSay, doneTeach);
    if (ctx.rebuilding) { T.lock(); return; }
    T.unlock();
    T.on((e) => {
      if (e.restored) return;
      st.tri = T.draft;
      if (e.released) {
        const k = T.kind();
        if (!st.kinds.includes(k)) {
          st.kinds.push(k);
          if (st.kinds.length === 3) say(ctx, doneSay, doneTeach);
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.kinds.length >= 3 });
    T.lock();
    await leave(ctx);
  }
  beat('drag-centroid', {
    learn: 'It’s acute now. Drag the white dot C to make the triangle right, then obtuse, and watch where the centroid goes.',
    teach: 'Drag the white dot C: right, then obtuse.',
    ask: 'As the triangle changes from acute to right to obtuse, where does the centroid go?',
    answer: 'It stays inside the triangle every time: each median runs from a corner into the triangle, to a point of the opposite side, so where they meet is inside.',
  }, async (ctx) => {
    ctx.say();
    await dragExplore(ctx, 'median', 'The centroid stays inside every time: each median runs from a corner into the triangle, so they meet inside it.', 'The centroid is always inside.');
  });

  // ================================================================== the altitudes
  // E's name inside △ABC (off the big triangle's line IH), F's down-left (clear of the extended line CF)
  const FEET = { D: [BD.D, -15], E: [BD.E, -20], F: [BD.F, -125] };
  beat('alt-recall', {
    learn: 'An *altitude* runs from a corner to the line of the side across, meeting it at a right angle. Every triangle has three.',
    teach: 'Watch the three altitudes draw.',
    ask: 'What is an altitude of a triangle, and how many does a triangle have?',
    answer: 'A segment from a corner (vertex) to the line through the opposite side, meeting it at a right angle. There are three: here AD, BE and CF, landing at D, E and F.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), fadeAnim([S.dtri && S.dtri.mobs, S.dfam && S.dfam.mobs], 0.6)]));
    kill(S.dtri && S.dtri.mobs, S.dfam && S.dfam.mobs, R && R.mobs);
    S.dtri = null; S.dfam = null;
    camNow(ctx, bBox(ctx));
    boardFig(ctx, false);
    await ctx.play(boardShow());
    S.alt = CH13.family(ctx.scene, PTS, 'altitude', { color: K.violet, width: lw(ctx) + 0.4, marks: true, meet: { color: K.violet, r: 6 } });
    S.feet = {};
    for (const [k, n] of [['A', 'D'], ['B', 'E'], ['C', 'F']]) {
      S.feet[n] = ptMob(ctx, FEET[n][0], n, { dir: FEET[n][1], r: 4 });
      await ctx.play(AnimGroup([S.alt.show({ ids: [k], runTime: 0.8 }), S.feet[n].show(0.7)]));
    }
  });

  const ALT_ITEMS = [{ id: 'always', text: 'Yes, always' }, { id: 'acute', text: 'Only if the triangle is acute' }, { id: 'never', text: 'No' }];
  const ALT_SAY = {
    always: 'Right. The lines always meet, though in some triangles you must extend them past the sides. Next: why.',
    other: 'The lines always meet. In some triangles you must extend them past the sides to see it. Next: why.',
  };
  beat('alt-guess', {
    learn: 'The three violet altitudes here seem to meet. Do the lines containing the three altitudes of every triangle meet at one point?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Do the lines containing the three altitudes of every triangle meet at one point?',
    answer: 'Yes, always, though in some triangles the lines must be extended past the sides to reach their meeting point.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.altW = options(ctx, ALT_ITEMS));
    await ctx.play(group([cam(ctx, bBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'always' });
    say(ctx, g === 'always' ? ALT_SAY.always : ALT_SAY.other, 'Read why over the next steps.');
    await ctx.play(w.reveal('always'));
    await ctx.wait(1.2);
  });

  beat('alt-need', {
    learn: 'Ceva’s Theorem needs the ratios of the six pieces that D, E and F, where the altitudes land, cut from the sides. Nothing tells us those.',
    teach: 'Look at where D, E and F land.',
    ask: 'Why is Ceva’s Theorem not handy for the altitudes?',
    answer: 'It needs the ratios of the six pieces that D, E and F (where the altitudes land) cut from the sides, and nothing we know tells us those ratios. We need a different way in.',
  }, async (ctx) => {
    ctx.say();
    const w = S.altW; S.altW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, bBox(ctx), {}, 0.7)]));
    await ctx.play(AnimGroup(Object.values(S.feet).map((f) => f.flash())));
    const pieces = [[BD.A, BD.F], [BD.F, BD.B], [BD.B, BD.D], [BD.D, BD.C], [BD.C, BD.E], [BD.E, BD.A]];
    const off = ctx.narrow ? 0.42 : 0.36;
    S.qs = pieces.map(([p, q]) => {
      const m = mid(p, q), d = heading(BD.CEN, m) * RAD;
      return qmark(ctx, [m[0] + Math.cos(d) * off, m[1] + Math.sin(d) * off]);
    });
    await ctx.play(LaggedStart(S.qs.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  const IDEA_ITEMS = [{ id: 'pb', text: 'Perpendicular bisectors of sides' }, { id: 'ab', text: 'Angle bisectors' }, { id: 'md', text: 'Medians' }];
  const IDEA_SAY = {
    pb: 'Right: they’re perpendicular to the sides and always meet. Could the altitudes be some triangle’s perpendicular bisectors?',
    other: 'Those aren’t perpendicular to the sides. Perpendicular bisectors are. Could the altitudes be some triangle’s perpendicular bisectors?',
  };
  beat('alt-idea', {
    learn: 'Each altitude is perpendicular to a side. Which lines that we know always meet are also perpendicular to sides?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Which lines that always meet are also perpendicular to the sides of a triangle?',
    answer: 'The perpendicular bisectors of the sides (they meet at the circumcenter). So the idea is to find a bigger triangle whose sides’ perpendicular bisectors are exactly the altitudes.',
  }, async (ctx) => {
    ctx.say();
    const qs = S.qs; S.qs = null;
    await ctx.play(fadeAnim(qs, 0.4));
    kill(qs);
    const w = (S.ideaW = options(ctx, IDEA_ITEMS));
    await ctx.play(group([cam(ctx, bBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'pb' });
    say(ctx, g === 'pb' ? IDEA_SAY.pb : IDEA_SAY.other, 'Continue to test that idea.');
    await ctx.play(w.reveal('pb'));
    await ctx.wait(1.2);
  });

  // ---- △ABC's own perpendicular bisectors won't do: AC's misses B
  beat('alt-misses', {
    learn: 'But they aren’t △ABC’s own perpendicular bisectors: BE is perpendicular to AC but misses its midpoint. We need a new triangle.',
    teach: 'Look at the lavender line beside BE.',
    ask: 'Why aren’t the altitudes simply △ABC’s own perpendicular bisectors?',
    answer: 'AC’s perpendicular bisector (lavender) and the altitude BE are both perpendicular to AC, so they are parallel, but BE runs through B and meets AC at E, not at the midpoint of AC. So we need a new triangle whose sides have their midpoints at A, B and C.',
  }, async (ctx) => {
    ctx.tint([['AD', K.violet, 'text'], ['BE', K.violet, 'text'], ['CF', K.violet, 'text']]);
    ctx.say();
    const w = S.ideaW; S.ideaW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, bBox(ctx), {}, 0.7)]));
    const Mac = BD.Z, d = [BD.C[0] - BD.A[0], BD.C[1] - BD.A[1]];
    const [s0, s1] = clipped(Mac, [Mac[0] - d[1], Mac[1] + d[0]], ctx.narrow ? [-4.6, -2.5, 3.6, 3] : [-4.8, -2.6, 3.8, 3.2]);
    S.pbAC = {
      line: segMob(s0, s1, K.lav, 1.6, 7),
      mid: new Dot(Mac, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 16 }),
      tk: [ticks(ctx, BD.A, Mac, 1, 0.75), ticks(ctx, Mac, BD.C, 1, 0.25)], // near the midpoint, clear of E
      sq: rightMark(ctx, Mac, BD.C, s1, K.lav),
    };
    await ctx.play(AnimGroup([FadeIn(S.pbAC.mid, { runTime: 0.5 }), ...S.pbAC.tk.map((t) => t.show())]));
    await ctx.play(AnimGroup([Create(S.pbAC.line, { runTime: 0.9 }), S.pbAC.sq.show()]));
    await ctx.play(S.alt.flash(['B']));
    await ctx.play(AnimGroup([S.feet.E.flash(), Indicate(S.pbAC.mid, { scale: 1.8, runTime: 0.8 })]));
  });
  const pbACMobs = () => S.pbAC && [S.pbAC.line, S.pbAC.mid, S.pbAC.tk.map((t) => t.mobs), S.pbAC.sq];

  // ---- the bigger triangle GHI
  const BG = WD.BIG;
  // on a phone the big figure is small: the feet D and F (names and right-angle squares) step aside until all-three
  const footSquare = (f) => S.alt.mobs.filter((m) => m instanceof PathMob && m.pts && m.pts.length === 3 && /^#fff(fff)?$/i.test(String(m.style.stroke || ''))
    && dist(m.pts[0], f) < 0.8).sort((a, b) => dist(a.pts[0], f) - dist(b.pts[0], f))[0];
  const asideDF = () => ['D', 'F'].flatMap((n) => [S.feet[n].lab, footSquare(FEET[n][0])]).filter(Boolean);
  const xt = (p, q, s = 0.8) => { const d = dist(p, q), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return [[p[0] - u[0] * s, p[1] - u[1] * s], [q[0] + u[0] * s, q[1] + u[1] * s]]; };
  const bigBox = (ctx) => (ctx.narrow ? [-5.8, -7, 9.8, 3] : BG.BOX);
  beat('big-triangle', {
    learn: 'Each altitude passes through its corner, so make each corner the middle of a new side: through it, a parallel to the side across.',
    teach: 'Watch the three parallel lines draw.',
    ask: 'How is the bigger triangle GHI made, and why that way?',
    answer: 'Through each corner of △ABC draw the line parallel to the opposite side (through A parallel to BC, through B parallel to CA, through C parallel to AB). Each altitude already passes through its corner, which is to become the midpoint of a new side; and each altitude is perpendicular to a side, so it is perpendicular to the parallel line too, which is what a perpendicular bisector needs.',
  }, async (ctx) => {
    ctx.say();
    const pb = pbACMobs(); S.pbAC = null;
    S.aside = ctx.narrow ? asideDF() : [];
    await ctx.play(group([fadeAnim(pb, 0.5), fadeAnim(S.aside, 0.5), cam(ctx, bigBox(ctx), {}, 1)]));
    kill(pb);
    const lines = [[BG.G, BG.I, BD.B, BD.C, 1], [BG.H, BG.G, BD.C, BD.A, 2], [BG.I, BG.H, BD.A, BD.B, 3]];
    S.big = { lines: [], par: [] };
    for (const [p, q, a, b, n] of lines) {
      const [s, e] = xt(p, q);
      const L = segMob(s, e, K.white, lw(ctx), 6);
      S.big.lines.push(L);
      const pa = CH7.par(ctx.scene, a, b, n, { at: 0.5, color: K.white, len: 8 }), pb = CH7.par(ctx.scene, p, q, n, { at: 0.3, color: K.white, len: 8 });
      S.big.par.push(pa, pb);
      await ctx.play(Create(L, { runTime: 0.8 }));
      await ctx.play(AnimGroup([pa.show(), pb.show()]));
    }
    S.big.pts = { G: ptMob(ctx, BG.G, 'G', { dir: 160 }), H: ptMob(ctx, BG.H, 'H', { dir: 108 }), I: ptMob(ctx, BG.I, 'I', { dir: 141 }) };
    await ctx.play(AnimGroup(Object.values(S.big.pts).map((p) => p.show())));
  });

  beat('parallelograms', {
    learn: 'In GBCA both pairs of opposite sides are parallel, as we drew them, so it’s a parallelogram. So is BHCA.',
    teach: 'Watch the two parallelograms shade.',
    ask: 'Why are GBCA and BHCA parallelograms?',
    answer: 'Each has both pairs of opposite sides parallel: GB ∥ AC and GA ∥ BC in GBCA, BH ∥ CA and HC ∥ AB in BHCA, because the new lines were drawn parallel to the sides. That is what a parallelogram is.',
  }, async (ctx) => {
    ctx.say();
    S.sh1 = shade([BG.G, BD.B, BD.C, BD.A], 0.2);
    await ctx.play(FadeIn(S.sh1, { runTime: 0.6 }));
    await ctx.play(LaggedStart([segFlash(BG.G, BD.B), segFlash(BD.A, BD.C), segFlash(BG.G, BD.A), segFlash(BD.B, BD.C)], { lagRatio: 0.5 }));
    S.sh2 = shade([BD.B, BG.H, BD.C, BD.A], 0.12);
    await ctx.play(FadeIn(S.sh2, { runTime: 0.6 }));
    await ctx.play(LaggedStart([segFlash(BD.B, BG.H), segFlash(BD.C, BD.A), segFlash(BG.H, BD.C), segFlash(BD.A, BD.B)], { lagRatio: 0.5 }));
    // on a phone the arrow marks crowd the small △ABC: they did their job, so they go
    if (ctx.narrow) { await ctx.play(AnimGroup(S.big.par.map((p) => p.hide()))); S.big.parGone = true; }
  });

  beat('midpoint-b', {
    learn: 'By the Parallelogram Sides Property, GB = AC and BH = AC. So GB = BH, and B is the midpoint of GH.',
    teach: 'Watch the two equal sides become one.',
    ask: 'Why is B the midpoint of GH?',
    answer: 'By the Parallelogram Sides Property, GB = AC in GBCA and BH = AC in BHCA. So GB = BH, and B, which lies on GH, is its midpoint.',
  }, async (ctx) => {
    ctx.say();
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 220, size: 21, narrowSize: 17 }));
    await ctx.play(cam(ctx, bigBox(ctx), Q.inset(), 0.7));
    await ctx.play(Q.write('a', `${rm('GB')} = ${rm('AC')}`, 0));
    await ctx.play(Q.write('b', `${rm('BH')} = ${rm('AC')}`, 1));
    S.tk = [ticks(ctx, BG.G, BD.B, 1), ticks(ctx, BD.B, BG.H, 1)];
    const b = Q.drop('b');
    await ctx.play(AnimGroup([Q.morph('a', `${rm('GB')} = ${rm('BH')}`, { extra: [b], runTime: 1.3 }), FadeOut(b, { runTime: 0.7 })]));
    kill(b);
    await ctx.play(AnimGroup([...S.tk.map((t) => t.show()), Indicate(S.big.lines[1], { scale: 1.02, runTime: 0.8 })]));
  });

  // the line of an altitude, drawn through the big triangle
  const altLine = (ctx, p, q) => { const [s, e] = clipped(p, q, BG.BOX); return segMob(s, e, K.violet, ctx.narrow ? 1.6 : 1.8, 4); };
  beat('perp', {
    learn: 'BE ⊥ AC and GH ∥ AC, so BE ⊥ GH (Perpendicular to Parallels Property). B is GH’s midpoint, so BE is GH’s perpendicular bisector.',
    teach: 'Watch the right angle copy to GH.',
    ask: 'Why is line BE the perpendicular bisector of GH?',
    answer: 'BE ⊥ AC (it is an altitude) and GH ∥ AC, so by the Perpendicular to Parallels Property BE ⊥ GH. It passes through B, the midpoint of GH, so it is GH’s perpendicular bisector.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && fadeAnim(Q.mobs, 0.5), fadeAnim([S.sh1, S.sh2], 0.5), cam(ctx, bigBox(ctx), {}, 0.7)]));
    if (Q) kill(Q.mobs);
    kill(S.sh1, S.sh2); S.sh1 = null; S.sh2 = null;
    S.altLines = { B: altLine(ctx, BD.B, BD.E) };
    await ctx.play(Create(S.altLines.B, { runTime: 0.9 }));
    S.rB = rightMark(ctx, BD.B, BG.H, BD.E);
    await ctx.play(S.rB.show());
    await ctx.play(S.rB.flash());
  });

  beat('all-three', {
    learn: 'Likewise, lines CF and AD are the perpendicular bisectors of HI and GI. So all three meet (Perpendicular Bisectors Corollary).',
    teach: 'Watch the three violet lines meet.',
    ask: 'Why do the lines of the three altitudes meet?',
    answer: 'In the same way, C is the midpoint of HI and A of GI, and CF ⊥ HI, AD ⊥ GI. So the three altitude lines are the perpendicular bisectors of △GHI’s sides, which meet at one point (Perpendicular Bisectors Corollary).',
  }, async (ctx) => {
    ctx.say();
    // the arrows on the big lines sit where the new ticks go; they did their job
    const bigPar = S.big.parGone ? [] : S.big.par.filter((_, i) => i % 2 === 1);
    if (bigPar.length) await ctx.play(AnimGroup(bigPar.map((p) => p.hide())));
    S.tk.push(ticks(ctx, BG.H, BD.C, 2), ticks(ctx, BD.C, BG.I, 2), ticks(ctx, BG.I, BD.A, 3), ticks(ctx, BD.A, BG.G, 3));
    S.altLines.C = altLine(ctx, BD.C, BD.F);
    S.altLines.A = altLine(ctx, BD.A, BD.D);
    S.rC = rightMark(ctx, BD.C, BG.H, BD.F);
    S.rA = rightMark(ctx, BD.A, BG.I, BD.D);
    await ctx.play(AnimGroup([Create(S.altLines.C, { runTime: 0.8 }), S.tk[2].show(), S.tk[3].show(), S.rC.show()]));
    await ctx.play(AnimGroup([Create(S.altLines.A, { runTime: 0.8 }), S.tk[4].show(), S.tk[5].show(), S.rA.show()]));
    // the feet D and F come back now that CF and AD are named
    const back = S.aside || []; S.aside = null;
    await ctx.play(group([back.length && FadeIn(back, { runTime: 0.5 }), S.alt.showMeet()]));
    await ctx.play(Indicate(S.alt.mobs.filter((m) => m instanceof Dot), { scale: 2, runTime: 0.8 }));
  });

  beat('orthocenter', {
    learn: 'Their meeting point, O, is the triangle’s *orthocenter*, named for the altitudes, which stand at right angles to the sides.',
    teach: 'Read the label at O.',
    ask: 'What is the orthocenter of a triangle?',
    answer: 'The point where the lines containing its three altitudes meet; here it is named O. (“Ortho-” means upright, at right angles, like the altitudes.)',
  }, async (ctx) => {
    ctx.say();
    const gone = [S.big && S.big.lines, S.big && S.big.par.map((p) => p.mobs), S.big && Object.values(S.big.pts).map((p) => p.mobs), S.tk && S.tk.map((t) => t.mobs),
      S.altLines && Object.values(S.altLines), S.rA, S.rB, S.rC];
    await ctx.play(group([fadeAnim(gone, 0.6), cam(ctx, bBox(ctx), {}, 1)]));
    kill(gone);
    for (const k of ['big', 'tk', 'altLines', 'rA', 'rB', 'rC']) S[k] = null;
    S.Ocor = ptMob(ctx, BD.O, 'O', { dir: 108, off: 8, r: 0, size: ctx.narrow ? 16 : 18 }); // straight up, between CF and BE, clear of D's square
    S.Olab = tag(ctx, 'orthocenter', BD.O, 160, K.violet, { gap: 16 });
    await ctx.play(Write(S.Ocor.lab, { runTime: 0.5 }));
    await ctx.play(Write(S.Olab, { runTime: 0.7 }));
  });

  beat('alt-card', {
    learn: 'That’s the Altitudes Theorem: the lines containing a triangle’s three altitudes are concurrent, in every triangle, at its orthocenter.',
    teach: 'Read the theorem card.',
    ask: 'What does the Altitudes Theorem say?',
    answer: 'The lines containing the three altitudes of any triangle are concurrent: they all pass through one point, the orthocenter.',
  }, async (ctx) => {
    ctx.say();
    const C = showCard(ctx, ALT_CARD);
    await ctx.play(group([cam(ctx, bBox(ctx), C.inset(), 0.7), C.show()]));
  });

  // ================================================================== your turn: right △PQR
  const YT = WD.YT;
  const ytBox = (ctx) => (ctx.narrow ? [-4.2, -2.7, 4.2, 3.1] : YT.BOX);
  const YT_ITEMS = [{ id: 'q', text: 'At Q, the right-angle corner' }, { id: 'mid', text: 'At the midpoint of PR' }, { id: 'inside', text: 'Inside, near the middle' }, { id: 'out', text: 'Outside the triangle' }];
  const YT_SAY = {
    q: 'Right: at Q. The next step shows why.',
    mid: 'That’s the circumcenter: for a right triangle, the midpoint of the longest side. The orthocenter is a different point.',
    other: 'Look at the legs PQ and RQ: each is perpendicular to the other, so each one is an altitude. See the next step.',
  };
  beat('your-turn', {
    learn: 'Your turn. △PQR has a right angle at Q. Where is its orthocenter?',
    teach: 'Tap one of the four answer boxes below.',
    ask: '△PQR has a right angle at Q. Where is its orthocenter?',
    answer: 'At Q, the right-angle corner: each leg is perpendicular to the other, so each leg is an altitude, and both pass through Q. The tempting midpoint of PR is the circumcenter, not the orthocenter.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    for (const k of ['fill', 'sides', 'cor', 'alt', 'feet', 'Ocor', 'Olab', 'card', 'pg']) S[k] = null;
    camNow(ctx, ytBox(ctx));
    const yg = FIG.centroid(YT.P, YT.Q, YT.R);
    S.yt = {
      sides: [segMob(YT.P, YT.Q, K.white, lw(ctx)), segMob(YT.Q, YT.R, K.white, lw(ctx)), segMob(YT.R, YT.P, K.white, lw(ctx))],
      pts: { P: ptMob(ctx, YT.P, 'P', { dir: heading(yg, YT.P) }), Q: ptMob(ctx, YT.Q, 'Q', { dir: heading(yg, YT.Q) }), R: ptMob(ctx, YT.R, 'R', { dir: heading(yg, YT.R) }) },
      right: rightMark(ctx, YT.Q, YT.R, YT.P),
    };
    await ctx.play(AnimGroup([LaggedStart(S.yt.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), ...Object.values(S.yt.pts).map((p) => p.show())]));
    await ctx.play(S.yt.right.show());
    const w = (S.ytW = options(ctx, YT_ITEMS, { markWrong: true }));
    await ctx.play(group([cam(ctx, ytBox(ctx), w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'q' });
    say(ctx, YT_SAY[g] || YT_SAY.other, g === 'q' ? 'The orthocenter is at Q.' : 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('q'));
    await ctx.wait(1.2);
  });

  beat('your-turn-why', {
    learn: 'Leg PQ is perpendicular to line QR, so it’s the altitude from P; leg RQ is the altitude from R. Both pass through Q, so the orthocenter is Q.',
    teach: 'Watch the two legs act as altitudes.',
    ask: 'Why is the orthocenter of right △PQR at Q?',
    answer: 'PQ ⊥ QR, so PQ is the altitude from P; RQ ⊥ PQ, so RQ is the altitude from R. Both altitudes pass through Q, so the lines of all three altitudes meet there; the third, from Q to PR, passes through Q too.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, ytBox(ctx), {}, 0.7)]));
    const wv = ctx.narrow ? 3 : 3.5;
    S.yt.legs = [segMob(YT.P, YT.Q, K.violet, wv, 11), segMob(YT.R, YT.Q, K.violet, wv, 11)];
    await ctx.play(Create(S.yt.legs[0], { runTime: 0.8 }));
    await ctx.play(Create(S.yt.legs[1], { runTime: 0.8 }));
    const f = FIG.foot(YT.Q, YT.P, YT.R);
    S.yt.third = segMob(YT.Q, f, K.violet, lw(ctx) + 0.4, 11);
    S.yt.r3 = rightMark(ctx, f, YT.R, YT.Q);
    await ctx.play(AnimGroup([Create(S.yt.third, { runTime: 0.8 }), S.yt.r3.show()]));
    S.yt.O = new Dot(YT.Q, { r: 7, style: { fill: K.violet, stroke: 'none' }, z: 18 });
    await ctx.play(FadeIn(S.yt.O, { runTime: 0.5 }));
    await ctx.play(Indicate(S.yt.O, { scale: 1.8, runTime: 0.8 }));
  });

  beat('your-turn-trap', {
    learn: 'The midpoint of PR is tempting, but it’s the circumcenter, equally far from P, Q and R. The altitudes meet at Q instead.',
    teach: 'Look at the circumcenter on PR.',
    ask: 'Why is the midpoint of PR not the orthocenter of right △PQR?',
    answer: 'The midpoint of the hypotenuse PR is the circumcenter: it is equally far from all three corners (the circle through P, Q and R has PR as a diameter). That answers a different question; the altitudes meet at Q.',
  }, async (ctx) => {
    ctx.say();
    const dash = `${6 * ctx.uiScale} ${5 * ctx.uiScale}`;
    // the three distances, teal dashes drawn over the sides (MP and MR lie on PR), each with one equal-length tick
    S.yt.radii = [YT.P, YT.Q, YT.R].map((p) => segMob(YT.M, p, K.teal, 2, 12, dash));
    S.yt.M = new Dot(YT.M, { r: 6, style: { fill: K.lav, stroke: 'none' }, z: 18 });
    S.yt.Mlab = tag(ctx, 'circumcenter', YT.M, 60, K.lav, { gap: 12 });
    await ctx.play(AnimGroup([FadeIn(S.yt.M, { runTime: 0.5 }), Write(S.yt.Mlab, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(S.yt.radii.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.yt.tk = [YT.P, YT.Q, YT.R].map((p) => ticks(ctx, YT.M, p, 1));
    await ctx.play(AnimGroup(S.yt.tk.map((t) => t.show())));
    await ctx.play(Indicate(S.yt.O, { scale: 1.6, runTime: 0.8 }));
  });

  beat('drag-ortho', {
    learn: 'It’s acute now. Drag the white dot C to make it right, then obtuse, and watch the orthocenter O.',
    teach: 'Drag the white dot C: right, then obtuse.',
    ask: 'As the triangle changes from acute to right to obtuse, where does the orthocenter go?',
    answer: 'Acute: O is inside. Right: O is at the right-angle corner. Obtuse: O is outside, and the altitudes and a side must be extended to find it.',
  }, async (ctx) => {
    ctx.say();
    await dragExplore(ctx, 'altitude', 'Acute: O is inside. Right: O is at the right-angle corner. Obtuse: O is outside; extend the altitudes to find it.', 'O can be inside, at a corner or outside.');
  });

  // ================================================================== the equilateral triangle
  const EQ = WD.EQ;
  const eqBox = (ctx) => (ctx.narrow ? [-4.8, -2.7, 3.8, 4.5] : EQ.BOX);
  // the four centers, largest dot underneath, so that when they land together they show as rings
  const FOUR = [['perpBisector', K.lav, 10, 'circumcenter'], ['angleBisector', K.gold, 7.5, 'incenter'], ['median', K.pink, 5, 'centroid'], ['altitude', K.violet, 3, 'orthocenter']];
  const eqDone = (T) => dist(T.pt('C'), EQ.APEX) < 1e-6;
  beat('equilateral', {
    learn: 'Now watch all four centers at once. Drag the white dot C until the triangle is equilateral, with all three sides equal.',
    teach: 'Drag the white dot C to the top.',
    ask: 'What happens to the four centers when the triangle becomes equilateral?',
    answer: 'They slide together and land on one single point: in an equilateral triangle the circumcenter, incenter, centroid and orthocenter are the same point.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    const R0 = S.read; S.read = null;
    await wipe(ctx, 0.6);
    for (const k of ['yt', 'dtri', 'dfam']) S[k] = null;
    if (R0) kill(R0.mobs);
    const T = (S.dtri = CH13.tri(ctx.scene, { A: BD.A, B: BD.B, C: DR.START }, {
      handles: ['C'], bounds: EQ.C_BOX, minAngle: 18, snap: { equilateral: EQ.SNAP }, poly: { width: lw(ctx) },
      valid: (m) => inBox(FIG.orthocenter(m.A, m.B, m.C), EQ.BOX, 0.2) && inBox(FIG.circumcenter(m.A, m.B, m.C), EQ.BOX, 0.2),
    }));
    S.four = FOUR.map(([kind, color, r], i) => CH13.family(ctx.scene, T, kind, { color, marks: false, meet: { color, r, z: 20 + i } }));
    const len = (a, b) => () => dist(T.pt(a), T.pt(b));
    const rows = [
      ...FOUR.map(([, color, , name]) => ({ id: name, text: () => `● ${name}`, color })),
      { id: 'AB', label: rm('AB'), value: len('A', 'B'), dp: 2, color: K.teal },
      { id: 'BC', label: rm('BC'), value: len('B', 'C'), dp: 2, color: K.teal },
      { id: 'CA', label: rm('CA'), value: len('C', 'A'), dp: 2, color: K.teal },
    ];
    const R = (S.read = CH7.readout(ctx.scene, rows));
    if (st.tri) T.setDraft(st.tri);
    camNow(ctx, eqBox(ctx), R.inset());
    await ctx.play(AnimGroup([T.show(), R.show()]));
    await ctx.play(LaggedStart(S.four.map((f) => f.showMeet()), { lagRatio: 0.4 }));
    const DONE = 'At the equilateral shape the four centers land on one single point.';
    if (st.eq) say(ctx, DONE, 'The four centers are one point.');
    if (ctx.rebuilding) { T.lock(); return; }
    T.unlock();
    T.on((e) => {
      if (e.restored) return;
      st.tri = T.draft;
      if (e.released && !st.eq && eqDone(T)) { st.eq = true; say(ctx, DONE, 'The four centers are one point.'); }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => !!st.eq });
    T.lock();
    await leave(ctx);
  });

  const EX = mid(BD.A, BD.B); // X, the midpoint of AB
  beat('equilateral-why', {
    learn: 'X is AB’s midpoint. C and X are each equally far from A and B, so CX is AB’s perpendicular bisector (Equidistant Points Theorem).',
    teach: 'Watch CX meet AB at a right angle.',
    ask: 'In equilateral △ABC with X the midpoint of AB, why is CX a perpendicular bisector, an altitude and a median?',
    answer: 'CA = CB and XA = XB, so C and X are both equidistant from A and B; by the Equidistant Points Theorem line CX is the perpendicular bisector of AB. So CX is perpendicular to AB through C (an altitude) and goes to the midpoint of AB (a median).',
  }, async (ctx) => {
    ctx.say();
    const T = S.dtri, R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), AnimGroup(S.four.map((f) => f.hideMeet())), cam(ctx, eqBox(ctx), {}, 0.7)]));
    if (dist(T.pt('C'), EQ.APEX) > 1e-6) await ctx.play(T.morphTo({ C: EQ.APEX }, { runTime: 0.8 }));
    S.X = ptMob(ctx, EX, 'X', { dir: -90, r: 4 });
    S.eqTk = [ticks(ctx, BD.A, EQ.APEX, 2), ticks(ctx, BD.B, EQ.APEX, 2)];
    await ctx.play(AnimGroup([S.X.show(0.6), ...S.eqTk.map((t) => t.show())]));
    S.eqTk.push(ticks(ctx, BD.A, EX, 1), ticks(ctx, EX, BD.B, 1));
    await ctx.play(AnimGroup([S.eqTk[2].show(), S.eqTk[3].show()]));
    S.CX = segMob(EQ.APEX, EX, K.white, lw(ctx) + 0.6, 11);
    await ctx.play(Create(S.CX, { runTime: 0.9 }));
    S.rX = rightMark(ctx, EX, BD.B, EQ.APEX);
    await ctx.play(S.rX.show());
    await ctx.play(S.rX.flash());
  });

  beat('equilateral-roles', {
    learn: 'So CX is also the altitude from C, since it’s perpendicular to AB, and the median from C, since X is the midpoint of AB.',
    teach: 'Watch CX act as altitude and median.',
    ask: 'Why is CX also an altitude and a median of the equilateral triangle?',
    answer: 'As the perpendicular bisector of AB through C, it is perpendicular to AB (so it is the altitude from C) and it ends at X, the midpoint of AB (so it is the median from C).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.rX.flash(), segFlash(EQ.APEX, EX, K.violet, 0.9)]));
    await ctx.play(AnimGroup([...S.eqTk.slice(2).map((t) => Indicate(t.mobs, { scale: 1.4, runTime: 0.8 })), segFlash(EQ.APEX, EX, K.pink, 0.9)]));
  });

  beat('equilateral-angle', {
    learn: 'And △ACX ≅ △BCX by S.S.S., so CX bisects $\\angle C$ too. The same holds from A and from B, so the four centers are one point.',
    teach: 'Watch the two halves of angle C.',
    ask: 'Why does CX bisect ∠C, and why does that make the four centers one point?',
    answer: '△ACX ≅ △BCX by S.S.S. (CA = CB, XA = XB, CX shared), so ∠ACX = ∠BCX. The same holds from every corner, so each perpendicular bisector is also an angle bisector, a median and an altitude: the four sets of lines are the same three lines, and they meet at one point.',
  }, async (ctx) => {
    ctx.say();
    S.eqSh = [shade([BD.A, EQ.APEX, EX], 0.2), shade([BD.B, EQ.APEX, EX], 0.1)];
    await ctx.play(LaggedStart(S.eqSh.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    S.eqArcs = [...amark(ctx, EQ.APEX, BD.A, EX, 1), ...amark(ctx, EQ.APEX, EX, BD.B, 1)];
    await ctx.play(AnimGroup(S.eqArcs.map((a) => a.show())));
    await ctx.play(AnimGroup(S.eqArcs.map((a) => a.flash())));
    await ctx.play(LaggedStart(S.four.map((f) => f.showMeet()), { lagRatio: 0.3 }));
  });

  // ================================================================== four kinds of lines, four centers
  const GR = WD.GRID;
  const NOTES = { perpBisector: 'equally far from the corners', angleBisector: 'equally far from the sides', median: 'the balance point', altitude: 'where the altitudes meet' };
  beat('four-centers', {
    learn: 'Four kinds of lines, four centers. The gray note under each says what makes that center special.',
    teach: 'Read the four small triangles.',
    ask: 'Which four centers of a triangle has this chapter met, and what is each one?',
    answer: 'The circumcenter (perpendicular bisectors; equally far from the corners), the incenter (angle bisectors; equally far from the sides), the centroid (medians; the balance point) and the orthocenter (where the lines of the altitudes meet).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    for (const k of ['dtri', 'four', 'X', 'eqTk', 'CX', 'rX', 'eqSh', 'eqArcs']) S[k] = null;
    const narrow = ctx.narrow;
    const at = (i) => (narrow ? [0, -i * GR.DY] : GR.at(i));
    camNow(ctx, narrow ? GR.NARROW : GR.BOX);
    S.grid = [];
    for (let i = 0; i < 4; i++) {
      const o = at(i), sh = (p) => [p[0] + o[0], p[1] + o[1]];
      const P = { A: sh(BD.A), B: sh(BD.B), C: sh(BD.C) };
      const kind = GR.ORDER[i], [, color, , name] = FOUR.find((f) => f[0] === kind);
      const sides = [segMob(P.A, P.B, K.white, 1.6), segMob(P.B, P.C, K.white, 1.6), segMob(P.C, P.A, K.white, 1.6)];
      const fam = CH13.family(ctx.scene, P, kind, { color, width: 1.6, marks: false, reach: 'segment', meet: { color, r: 5 } });
      const nm = words(ctx, name, [o[0] - 0.5, o[1] - 2.55], color, { size: narrow ? 14 : 17 });
      const note = words(ctx, NOTES[kind], [o[0] - 0.5, o[1] - 3.25], K.muted, { size: narrow ? 12 : 14 });
      S.grid.push({ sides, fam, nm, note });
      await ctx.play(LaggedStart(sides.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.3 }));
      await ctx.play(AnimGroup([fam.show({ lag: 0.15, runTime: 0.5 }), fam.showMeet()]));
      await ctx.play(AnimGroup([Write(nm, { runTime: 0.5 }), Write(note, { runTime: 0.5 })]));
    }
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A median joins a corner to the midpoint of the side across from it.',
    'The medians always meet, at the centroid: the balance point, always inside.',
    'The lines of the altitudes always meet, at the orthocenter: inside, at a corner, or outside.',
    'In an equilateral triangle all four centers are one point.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. Each center answers its own question; in an equilateral triangle all four agree.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'A median joins a corner to the midpoint of the side across from it; the medians always meet at the centroid, the balance point, which is always inside; the lines of the altitudes always meet at the orthocenter, which can be inside, at a corner or outside; in an equilateral triangle all four centers are one point.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    S.grid = null;
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Many of these lines can be drawn with only a straightedge and compass. Next: Euclid’s first construction, and how to plan your own.',
    teach: 'Next: planning constructions.',
    ask: 'What comes next?',
    answer: 'Constructions with straightedge and compass alone: Euclid’s first one, the equilateral triangle, and how to plan a construction of your own.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.keep = null;
    camNow(ctx, TZ.BOX);
    const T = (S.build = CH13.construct(ctx.scene, { color: K.muted }));
    const base = T.line(TZ.P, TZ.Q, { segment: true, color: K.muted });
    await ctx.play(base.anim);
    const eq = T.equilateral(TZ.P, TZ.Q, { side: 1, color: K.muted });
    await ctx.play(eq.anim);
  });

  root.LESSON = { title: 'The Centroid of a Triangle', beats, tint: TINT };
})(window);
