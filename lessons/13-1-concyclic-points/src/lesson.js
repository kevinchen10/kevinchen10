// "Concyclic Points": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and
// before each trick (finding the center from stones, the S.A.S. proof, the third bisector, the construction) a beat on
// what we need and a question on how to get it. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (stonehenge) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: lavender the perpendicular bisectors l1, l2, l3 and the circumcenter's dot (OE in the your
// turn); teal the equal distances PA, PB, PC from the center (OK in the your turn) and their readouts. Triangles,
// circles, points, names and marks white; the stones, trial circles and helpers gray. The learner's guess yellow, the
// truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim, Wait } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { mid, dist, lerp, tc, rm, polar } = FIG;
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  // Every beat lasts at least MIN_BEAT seconds of animation time: on a phone, a tap on Continue that comes too soon
  // after the one that started the beat reads as a double tap and is ignored.
  const MIN_BEAT = 1.5;
  const beat = (id, guide, run) => beats.push({ id, guide, run: async (ctx) => {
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
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAnim = (mobs, runTime = 0.6) => { const list = live(mobs); return list.length ? FadeOut(list, { runTime }) : null; };
  const group = (anims) => AnimGroup(anims.filter(Boolean));
  const kill = (...ms) => { const l = live(ms); if (l.length) l[0].scene.remove(...l); };
  const tween = (obj, key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = obj[key].slice(); }, update: (a) => { obj[key] = lerp(from, to, a); }, finish: () => { obj[key] = to.slice(); } });
  };
  const segFlash = (p, q, color = K.white, runTime = 0.8) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // a named point: a dot and its name, pushed `dir` (a heading, or a function returning one) away from the point, `off` px further
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? rm(name) : name, { at: P, size, color: K.white, z: 17 });
      lab.addUpdater(() => {
        const d = at0(o.dir ?? 90), ux = Math.cos(d * RAD), uy = Math.sin(d * RAD), off = (11 + 0.42 * size + (o.off || 0)) * ui;
        lab.dx = ux * off; lab.dy = -uy * off;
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
  function shade(pts, opacity = 0.13) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.white, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.white) => AN.arc(ctx.scene, v, p, q, { right: true, rpx: ctx.narrow ? 11 : 13, color, width: 1.8, label: '', z: 13 });
  const ticks = (ctx, p, q, n = 1, at = 0.5) => CH5.ticks(ctx.scene, p, q, n, { color: K.white, len: 10, at, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 16 : 19, color: K.white, z: 18 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 16, color, z: 18 }, o));
  // a gray "?" sign
  const qmark = (ctx, at) => new Label('?', { at, size: ctx.narrow ? 20 : 24, color: K.muted, z: 18 });

  // ---- KaTeX bits
  const te = (s) => tc(K.teal, rm(s));
  const la = (s) => tc(K.lav, s);

  // ---- cards (our wording)
  const CARDS = {
    circum: { title: 'Circumcircle Theorem', text: 'Every triangle is cyclic: it has a circumcircle.' },
    corollary: { title: 'Perpendicular Bisectors Corollary', text: 'The perpendicular bisectors of a triangle’s three sides are concurrent, at its circumcenter.' },
  };
  function showCard(ctx, spec) {
    const C = CH8.card(ctx.scene, Object.assign({ place: ctx.narrow ? 'bottom' : 'right' }, spec));
    S.card = C;
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

  // ================================================================== the proof figure, built in steps and kept in S
  // S.T holds the corners (the confession moves C); everything else follows them live.
  const TRI = WD.TRI;
  const fA = () => S.T.A, fB = () => S.T.B, fC = () => S.T.C;
  const centroid = () => [(S.T.A[0] + S.T.B[0] + S.T.C[0]) / 3, (S.T.A[1] + S.T.B[1] + S.T.C[1]) / 3];
  const away = (p) => () => { const q = at0(p), g = centroid(); return Math.atan2(q[1] - g[1], q[0] - g[0]) / RAD; };
  const fP = () => CH13.circumcenter(S.T.A, S.T.B, S.T.C) || TRI.P;
  const fM = () => mid(S.T.A, S.T.B), fN = () => mid(S.T.B, S.T.C), fL = () => mid(S.T.C, S.T.A);
  function initTri() { S.T = { A: TRI.A.slice(), B: TRI.B.slice(), C: TRI.C.slice() }; S.lbox = TRI.BOX; }
  // the three perpendicular bisectors: member C is l1 (of AB, one tick), A is l2 (of BC, two), B is l3 (of CA, three)
  function family(ctx) {
    if (S.fam) return S.fam;
    S.fam = CH13.family(ctx.scene, { C: fC, A: fA, B: fB }, 'perpBisector', { color: K.lav, width: lw(ctx), box: () => S.lbox });
    return S.fam;
  }
  // a line's name, beside its upper end, inside the box
  function ellName(ctx, k, tex) {
    const ui = ctx.uiScale;
    const lab = new Label(tex, { at: () => { const e = S.fam.line(k).ends(); return e[0][1] > e[1][1] ? e[0] : e[1]; }, size: ctx.narrow ? 16 : 18, color: K.lav, z: 18 });
    lab.addUpdater(() => {
      const e = S.fam.line(k).ends(), top = e[0][1] > e[1][1] ? 0 : 1, a = e[top], b = e[1 - top];
      const u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(u[0], u[1]) || 1, s = S.ellSide?.[k] ?? 1;
      // 22 px back along the line, 14 px to its side (screen y is down)
      lab.dx = (u[0] / L * 22 + s * u[1] / L * 16) * ui; lab.dy = (-u[1] / L * 22 + s * u[0] / L * 16) * ui;
    });
    return lab;
  }
  const corner = (ctx, id) => ptMob(ctx, () => S.T[id], id, { dir: away(() => S.T[id]) });
  // P's name sits below P, between PA and l1 (upper left it would sit on side CA)
  const P_NAME_DIR = 250;
  function centerDot(ctx, p = fP, name = 'P', dir = P_NAME_DIR) {
    return ptMob(ctx, p, name, { color: K.lav, r: 5.5, z: 19, dir });
  }
  const tealSegs = (ctx, P = fP) => ['A', 'B', 'C'].map((k) => segMob(P, () => S.T[k], K.teal, 2.5, 8));

  // ---- tints: the circumcenter and the bisectors lavender, the equal distances teal
  const TINT = [['perpendicular bisector', K.lav, 'text'], ['perpendicular bisectors', K.lav, 'text'], ['circumcenter', K.lav, 'text'],
    ['ℓ₁', K.lav, 'text'], ['ℓ₂', K.lav, 'text'], ['ℓ₃', K.lav, 'text'],
    ['PA', K.teal], ['PB', K.teal], ['PC', K.teal], ['PL', K.lav, 'text']]; // PA, PB, PC in words and in $...$

  // ================================================================== Stonehenge: the hook
  const PLAN = WD.PLAN;
  beat('stonehenge', {
    learn: 'Stonehenge is a ring of huge stones on Salisbury Plain, England, set up from 2000 to 1500 B.C., maybe to track seasons and eclipses.',
    teach: 'Watch the stones appear.',
    ask: 'What is Stonehenge, and what might it have been used for?',
    answer: 'A ring of huge stones in England, set up on Salisbury Plain sometime from 2000 to 1500 B.C. Where the stones stand suggests it was used to tell when each season began and when the sun or moon would be eclipsed.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const n = (S.note = FIG.note(ctx, 'our plan, seen from above, of the stones still standing'));
    camNow(ctx, PLAN.BOX, n.inset);
    S.plan = FIG.plan(ctx);
    await ctx.play(AnimGroup([S.plan.show(), FadeIn(n.lab, { runTime: 0.8 })]));
  });

  beat('concyclic', {
    learn: 'Mark the middle of each stone with a dot. All the dots lie on one circle. Points that lie on one circle are called *concyclic*.',
    teach: 'Watch the circle pass through the stones.',
    ask: 'What do the dots at the stones’ middles have in common, and what are such points called?',
    answer: 'They all lie on one circle. Points on one circle are called concyclic (“co-” means together: on a circle together).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.plan.showDots());
    S.ring = CH13.circle(ctx.scene, { c: [0, 0], r: PLAN.R, color: K.white, width: lw(ctx), dash: [7, 6], z: 5 });
    await ctx.play(S.ring.show({ runTime: 1.6 }));
    S.cWord = words(ctx, 'concyclic', [0, 0], K.white, { size: ctx.narrow ? 17 : 21 });
    await ctx.play(Write(S.cWord, { runTime: 0.8 }));
  });

  const HOW_ITEMS = [{ id: 'two', text: '2' }, { id: 'three', text: '3' }, { id: 'four', text: '4' }, { id: 'all', text: 'Every stone' }];
  const howOptions = (ctx) => options(ctx, HOW_ITEMS, { layout: 'row' });
  beat('how-many', {
    learn: 'Now the circle is gone. Using only where the stones stand, how many would you need to find the ring’s center? Guess now; we’ll check later.',
    teach: 'Tap 2, 3, 4 or Every stone below.',
    ask: 'Using only where the stones stand, how many stones would you need to find the center of the ring?',
    answer: 'Held for a few steps: three stones are enough (checked after the third stone is placed).',
  }, async (ctx) => {
    ctx.say();
    const note = S.note; S.note = null;
    const w = (S.howW = howOptions(ctx));
    const q = qmark(ctx, [0, 0]);
    await ctx.play(group([fadeAnim([S.ring.mob, S.cWord, note && note.lab], 0.6), cam(ctx, PLAN.BOX, w.inset(), 0.7)]));
    await ctx.play(FadeIn(q, { runTime: 0.4 }));
    await ctx.play(FadeOut(q, { runTime: 0.6 }));
    await ctx.play(w.show());
    S.howMany = await ctx.ask(w, { default: 'three' });
    say(ctx, 'Saved. Your guess waits in its box. Let’s start with the simplest case: just one stone.', 'Your guess is saved for later.');
    await ctx.wait(1.5);
  });

  // ================================================================== one stone, two stones, three stones
  const ONE = WD.ONE;
  beat('one-stone', {
    learn: 'With one stone, A, the center could be almost anywhere: each of these circles passes through A, and each has its own center.',
    teach: 'Watch the circles through A.',
    ask: 'Is one stone enough to find the center?',
    answer: 'No. Many different circles pass through one point A, each with its own center, so the center could be almost anywhere.',
  }, async (ctx) => {
    ctx.say();
    const w = S.howW; S.howW = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.plan.mobs, 0.6)]));
    await wipe(ctx, 0.1);
    initTri();
    camNow(ctx, ONE.BOX);
    S.A = ptMob(ctx, () => S.T.A, 'A', { dir: 180, off: 8 }); // left of A, in the gap between the circles (and clear of the triangle later)
    await ctx.play(S.A.show());
    S.trial = [];
    for (const c of ONE.CENTERS) {
      const circ = CH13.circle(ctx.scene, { c, r: dist(c, ONE.A), color: K.muted, width: 1.6, z: 3 });
      const d = new Dot(c, { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 4 });
      S.trial.push(circ, d);
      await ctx.play(AnimGroup([circ.show({ runTime: 0.8 }), FadeIn(d, { runTime: 0.4 })]));
    }
  });

  // two stones: drag a trial center P until its circle through A also passes through B
  const l1Foot = (p) => CH13.foot(p, mid(TRI.A, TRI.B), [mid(TRI.A, TRI.B)[0] - (TRI.B[1] - TRI.A[1]), mid(TRI.A, TRI.B)[1] + (TRI.B[0] - TRI.A[0])]);
  // P stays between y = −1 and 1.4, so every circle with its center on l1 fits the taller frame (CHORD_BOX); within that
  // stretch of l1 two spots 1 unit apart can always be found
  const SPOT_GAP = 1.0, SPOT_TOL = 0.03, TWO_BOUNDS = [-4.4, -1.0, 3.4, 1.4];
  const ON_L1 = [-0.6, 0.8, 1.9], CHORD_BOX = [-5.0, -3.5, 4.0, 4.5]; // a taller frame, so every circle stays whole
  const TWO_SAY = {
    one: 'That’s one spot. Now find another, farther along, where PA = PB too.',
    same: 'That’s the same spot as before. Try one farther along.',
    done: 'Both spots work, and so do many more. A circle through A and B can have many centers, but not just anywhere.',
  };
  beat('two-stones', {
    learn: 'Now a second stone, B, and a trial center P with a gray circle through A. Drag P until the circle also passes through B, so PA = PB.',
    teach: 'Drag the white dot P until PA = PB, twice.',
    ask: 'Where can the center of a circle through two points A and B be?',
    answer: 'At many spots, each equally far from A and B (PA = PB). They all lie along one line.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.trial.flatMap((m) => m.mobs || [m]), 0.6));
    S.trial = null;
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    S.B = corner(ctx, 'B');
    const h = (S.hP = CH13.handle(ctx.scene, TRI.P0, { id: 'P', label: 'P', labelDir: -45, bounds: TWO_BOUNDS, magnet: [{ onto: l1Foot, within: 0.3 }] }));
    S.trialCirc = CH13.circle(ctx.scene, { c: h.p, r: () => dist(h.p(), TRI.A), color: K.muted, width: 1.6, z: 3 });
    S.pa = segMob(h.p, TRI.A, K.teal, 2.5, 8); S.pb = segMob(h.p, TRI.B, K.teal, 2.5, 8);
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'PA', label: rm('PA'), value: () => dist(h.p(), TRI.A), dp: 2, color: K.teal },
      { id: 'PB', label: rm('PB'), value: () => dist(h.p(), TRI.B), dp: 2, color: K.teal },
      { id: 'spots', text: () => `spots: ${Math.min(2, st.spots.length)} of 2`, color: K.muted },
    ]));
    S.spotDots = [];
    const addSpot = (p) => { const d = new Dot(p, { r: 5, style: { fill: K.lav, stroke: 'none' }, z: 12 }); ctx.scene.add(d); S.spotDots.push(d); };
    await ctx.play(AnimGroup([S.B.show(), cam(ctx, CHORD_BOX, R.inset(), 0.7)]));
    await ctx.play(AnimGroup([h.show(), S.trialCirc.show({ runTime: 0.8 }), Create(S.pa, { runTime: 0.6 }), Create(S.pb, { runTime: 0.6 }), R.show()]));
    for (const p of st.spots) addSpot(p);
    if (st.p) h.setDraft(st.p);
    if (st.spots.length >= 2) say(ctx, TWO_SAY.done, 'Two spots found.');
    if (ctx.rebuilding) { h.lock(); return; }
    h.on((e) => {
      if (e.restored) return;
      st.p = e.p;
      if (e.released && st.spots.length < 2) {
        const p = h.pt();
        if (Math.abs(dist(p, TRI.A) - dist(p, TRI.B)) < SPOT_TOL) {
          if (st.spots.every((s) => dist(s, p) >= SPOT_GAP)) {
            st.spots.push(p.slice()); addSpot(p);
            if (st.spots.length === 1) say(ctx, TWO_SAY.one, 'Drag the white dot P until PA = PB, again.');
            else say(ctx, TWO_SAY.done, 'Two spots found.');
          } else say(ctx, TWO_SAY.same, 'Drag the white dot P farther along.');
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.spots.length >= 2 });
    h.lock();
    await leave(ctx);
  });

  beat('two-line', {
    learn: 'Each spot is as far from A as from B, and two such points fix AB’s perpendicular bisector (Equidistant Points Theorem). Call it ℓ₁.',
    teach: 'Watch the line pass through your spots.',
    ask: 'Which line do the two spots fix, and why?',
    answer: 'The perpendicular bisector of AB: two points each equidistant from A and B determine it (Equidistant Points Theorem). It is named ℓ₁.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), fadeAnim([S.hP.mobs, S.trialCirc.mob, S.pa, S.pb], 0.6), cam(ctx, CHORD_BOX, {}, 0.7)]));
    S.hP = null; S.trialCirc = null; S.pa = null; S.pb = null;
    S.sAB = segMob(fA, fB, K.white, lw(ctx), 9);
    await ctx.play(Create(S.sAB, { runTime: 0.7 }));
    const F = family(ctx);
    S.ellSide = { C: -1, A: 1, B: 1 };
    S.l1 = ellName(ctx, 'C', '\\ell_1');
    await ctx.play(F.show({ ids: ['C'], runTime: 1 }));
    await ctx.play(Write(S.l1, { runTime: 0.5 }));
  });

  // every circle through A and B has its center on l1
  beat('chord-centers', {
    learn: 'AB is a chord of each circle, and a chord’s perpendicular bisector holds the center (Chord Bisector Theorem): all on ℓ₁.',
    teach: 'Watch each circle’s center land on ℓ₁.',
    ask: 'Why must the center of any circle through A and B lie on ℓ₁?',
    answer: 'AB is a chord of every such circle, and the perpendicular bisector of a chord passes through the circle’s center (Chord Bisector Theorem). So every center is on ℓ₁.',
  }, async (ctx) => {
    ctx.say();
    const M = mid(TRI.A, TRI.B), d = [-(TRI.B[1] - TRI.A[1]), TRI.B[0] - TRI.A[0]], L = Math.hypot(d[0], d[1]);
    S.chordC = [];
    await ctx.play(cam(ctx, CHORD_BOX, {}, 0.7));
    for (const t of ON_L1) {
      const c = [M[0] + d[0] / L * t, M[1] + d[1] / L * t];
      const circ = CH13.circle(ctx.scene, { c, r: dist(c, TRI.A), color: K.muted, width: 1.5, z: 3 });
      const dot = new Dot(c, { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 11 });
      S.chordC.push(circ.mob, dot);
      await ctx.play(AnimGroup([circ.show({ runTime: 0.7 }), FadeIn(dot, { runTime: 0.4 })]));
    }
  });

  beat('third-stone', {
    learn: 'Add a third stone, C. BC is a chord too, so the center is also on its perpendicular bisector, ℓ₂. The lines cross at one point, P.',
    teach: 'Watch the second line cross the first.',
    ask: 'What does a third stone C add, and where must the center be?',
    answer: 'A second chord, BC, whose perpendicular bisector ℓ₂ must also hold the center. Two lines cross at only one point, P, so that is the center.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim([...S.chordC, ...(S.spotDots || [])], 0.6), cam(ctx, TRI.BOX, {}, 0.7)]));
    S.chordC = null; S.spotDots = null;
    S.C = corner(ctx, 'C');
    S.sBC = segMob(fB, fC, K.white, lw(ctx), 9); S.sCA = segMob(fC, fA, K.white, lw(ctx), 9);
    await ctx.play(S.C.show());
    await ctx.play(LaggedStart([Create(S.sBC, { runTime: 0.6 }), Create(S.sCA, { runTime: 0.6 })], { lagRatio: 0.5 }));
    S.l2 = ellName(ctx, 'A', '\\ell_2');
    await ctx.play(S.fam.show({ ids: ['A'], runTime: 1 }));
    await ctx.play(Write(S.l2, { runTime: 0.5 }));
    S.P = centerDot(ctx);
    await ctx.play(S.P.show(0.6));
    await ctx.play(S.P.flash());
  });

  const HOW_SAY = {
    three: 'Right. Three stones give two chords, two lines, and one crossing: the center. The circle around P passes through all three.',
    two: 'Two stones leave a whole line of possible centers. A third stone gives a second line, and the lines cross at the center.',
    four: 'More stones would agree, but three already pin down the center: two lines, one crossing.',
  };
  beat('three-stones', {
    learn: 'Three stones are enough: each pair gives a line that holds the center, and two lines pin it down. Compare your guess.',
    teach: 'Compare your guess with the answer.',
    ask: 'How many stones were needed to find the center? (The guess from earlier is judged here.)',
    answer: 'Three: two pairs give two lines that each hold the center, and the lines cross at one point. The circle centered there passes through all three stones.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.howW = howOptions(ctx));
    w.setDraft(S.howMany || 'three');
    w.lock();
    await ctx.play(cam(ctx, TRI.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    await ctx.play(w.reveal('three'));
    say(ctx, HOW_SAY[S.howMany] || HOW_SAY.four, 'Three stones are enough.');
    S.circ = CH13.circle(ctx.scene, { through: [fA, fB, fC], color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(S.circ.show({ runTime: 1.4 }));
  });

  // ================================================================== why the circle hits all three: S.A.S. twice
  beat('prove-need', {
    learn: 'That used a ring we knew was there. For any three points, is the crossing P equally far from all three? We need PA = PB = PC.',
    teach: 'Look at the three teal segments.',
    ask: 'What has to be shown to be sure the circle passes through A, B and C?',
    answer: 'That P is equally far from all three corners: PA = PB = PC. Then one circle centered at P reaches all of them.',
  }, async (ctx) => {
    ctx.say();
    const w = S.howW; S.howW = null;
    await ctx.play(group([w && w.hide(), S.circ.hide(), cam(ctx, TRI.BOX, {}, 0.7)]));
    S.teal = tealSegs(ctx);
    await ctx.play(LaggedStart(S.teal.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.Mn = ptMob(ctx, fM, 'M', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: away(fM) });
    S.Nn = ptMob(ctx, fN, 'N', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: away(fN) });
    await ctx.play(AnimGroup([S.Mn.show(), S.Nn.show()]));
  });

  const SAS_ITEMS = [{ id: 'sas', text: '△PAM ≅ △PBM by S.A.S.' }, { id: 'sss', text: '△PAM ≅ △PBM by S.S.S.' }, { id: 'radii', text: 'PA and PB are radii of the circle' }];
  const SAS_SAY = {
    // an equation in braces inside $...$ is one unit, so the line never breaks inside it
    sas: 'Right. AM = MB, the right angles at M are equal, and PM is shared. So the triangles are congruent, and ${\\mathrm{PA} = \\mathrm{PB}}$.',
    sss: 'S.S.S. needs PA = PB already, and that is what we want to show. Use AM = MB, the right angles and the shared side PM: S.A.S.',
    radii: 'That assumes the very circle we are trying to prove exists. Use AM = MB, the right angles and the shared PM: S.A.S.',
  };
  beat('prove-idea', {
    learn: 'M is the midpoint of AB. Look at the two shaded triangles beside ℓ₁. Which reason shows that PA = PB?',
    teach: 'Tap one of the three reason boxes below.',
    ask: 'Which reason shows that PA = PB?',
    answer: '△PAM ≅ △PBM by S.A.S.: AM = MB, the right angles at M are equal, and PM is a shared side. S.S.S. would need PA = PB already, and calling them radii assumes the circle exists.',
  }, async (ctx) => {
    ctx.say();
    S.sh1 = [shade([fP, fA, fM]), shade([fP, fB, fM])];
    await ctx.play(LaggedStart(S.sh1.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    const w = (S.sasW = options(ctx, SAS_ITEMS));
    await ctx.play(group([cam(ctx, TRI.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'sas' });
    say(ctx, SAS_SAY[g] || SAS_SAY.sas, 'Read the reason under the figure.');
    await ctx.play(w.reveal('sas'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  const sasTex = (a, b) => `${te(a)} = ${te(b)}`;
  beat('sas-ab', {
    learn: 'Two sides and the angle between them match, so △PAM ≅ △PBM by S.A.S. Their matching sides PA and PB are equal.',
    teach: 'Watch the matching parts flash.',
    ask: 'Why is △PAM ≅ △PBM, and what follows?',
    answer: 'AM = MB (M is the midpoint), the right angles at M are equal, and PM is shared: S.A.S. So the matching sides PA and PB are equal.',
  }, async (ctx) => {
    ctx.say();
    const w = S.sasW; S.sasW = null;
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2 }));
    await ctx.play(group([w && w.hide(), cam(ctx, TRI.BOX, Q.inset(), 0.7)]));
    await ctx.play(AnimGroup([segFlash(fA, fM, K.white, 0.8), segFlash(fM, fB, K.white, 0.8)]));
    await ctx.play(segFlash(fP, fM, K.white, 0.8));
    await ctx.play(AnimGroup([Indicate(S.teal[0], { scale: 1.04, runTime: 0.7 }), Indicate(S.teal[1], { scale: 1.04, runTime: 0.7 })]));
    await ctx.play(Q.write('l1', sasTex('PA', 'PB'), 0));
  });

  beat('sas-bc', {
    learn: 'Same at ℓ₂, with N the midpoint of BC: BN = NC, right angles at N, and the shared side PN. So ${\\triangle \\mathrm{PBN} \\cong \\triangle \\mathrm{PCN}}$, and PB = PC.',
    teach: 'Watch the second pair of triangles.',
    ask: 'How does the same reason give PB = PC?',
    answer: 'At ℓ₂: BN = NC, the right angles at N are equal and PN is shared, so △PBN ≅ △PCN by S.A.S., and PB = PC.',
  }, async (ctx) => {
    ctx.say();
    const old = S.sh1; S.sh1 = null;
    S.sh2 = [shade([fP, fB, fN]), shade([fP, fC, fN])];
    await ctx.play(AnimGroup([fadeAnim(old, 0.5), LaggedStart(S.sh2.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 })]));
    await ctx.play(AnimGroup([segFlash(fB, fN, K.white, 0.8), segFlash(fN, fC, K.white, 0.8)]));
    await ctx.play(segFlash(fP, fN, K.white, 0.8));
    await ctx.play(S.eqs.write('l2', sasTex('PB', 'PC'), 1));
  });

  beat('chain', {
    learn: 'Put them together: PA = PB = PC. So the circle with center P that passes through A passes through B and C as well.',
    teach: 'Watch the two lines join into one.',
    ask: 'What do PA = PB and PB = PC give together, and what does that mean for the circle?',
    answer: 'PA = PB = PC: P is equally far from A, B and C, so the circle with center P and radius PA passes through all three.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, l2 = Q.drop('l2');
    await ctx.play(AnimGroup([Q.morph('l1', `${te('PA')} = ${te('PB')} = ${te('PC')}`, { extra: [l2], runTime: 1.2 }), FadeOut(l2, { runTime: 0.6 })]));
    kill(l2);
    await ctx.play(fadeAnim(S.sh2, 0.5));
    S.sh2 = null;
    S.circ = CH13.circle(ctx.scene, { through: [fA, fB, fC], color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(S.circ.show({ runTime: 1.4 }));
  });

  // ================================================================== names: cyclic, circumcircle, circumcenter
  beat('cyclic', {
    learn: 'So one circle passes through all three corners of the triangle. A polygon is called *cyclic* when some circle passes through all its corners.',
    teach: 'See the circle through A, B and C.',
    ask: 'What does it mean for a polygon to be cyclic?',
    answer: 'Some circle passes through all of its vertices (corners). The triangle ABC is cyclic.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([fadeAnim([Q.mobs, S.teal, S.fam.mobs, S.l1, S.l2, S.Mn.mobs, S.Nn.mobs], 0.6), cam(ctx, TRI.BOX, {}, 0.7)]));
    S.teal = null; S.Mn = null; S.Nn = null;
    await ctx.play(AnimGroup([S.circ.flash(), S.A.flash(), S.B.flash(), S.C.flash()]));
  });

  // where the words sit: "circumcircle" above the circle's top right, "circumcenter" beside P
  beat('words', {
    learn: 'The triangle is *inscribed* in the circle, and the circle is *circumscribed* about it. It is the *circumcircle*; its center P is the *circumcenter*.',
    teach: 'Read the new labels.',
    ask: 'What are the circumcircle and the circumcenter of a triangle?',
    answer: 'The circumcircle is the circle through all three vertices (circumscribed about the triangle, which is inscribed in it); its center is the circumcenter.',
  }, async (ctx) => {
    ctx.say();
    const c = TRI.P, r = dist(TRI.P, TRI.A);
    // wide: the circle's name beside it and the center's under P; a phone's triangle is too small for a word inside, so
    // there the circle's name goes over the circle and the center's (lavender, like the dot) under it
    S.wCircle = words(ctx, 'circumcircle', ctx.narrow ? [c[0] - 1.0, c[1] + r + 0.45] : polar(c, r + 0.75, 140), K.white);
    S.wCenter = words(ctx, 'circumcenter', ctx.narrow ? [c[0], c[1] - r - 0.5] : [c[0] + 1.25, c[1] + 0.05], K.lav);
    await ctx.play(Write(S.wCircle, { runTime: 0.7 }));
    await ctx.play(S.circ.flash());
    await ctx.play(Write(S.wCenter, { runTime: 0.7 }));
    await ctx.play(S.P.flash());
  });

  beat('theorem', {
    learn: 'The proof never used this triangle’s exact shape, so every triangle has a circumcircle. That’s the Circumcircle Theorem.',
    teach: 'Read the theorem card.',
    ask: 'Does every triangle have a circumcircle? Why?',
    answer: 'Yes. The S.A.S. proof used nothing about this triangle’s particular shape, so it works for every triangle: the Circumcircle Theorem says every triangle is cyclic.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.wCircle, S.wCenter], 0.5));
    S.wCircle = null; S.wCenter = null;
    S.teal = tealSegs(ctx);
    await ctx.play(LaggedStart(S.teal.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    for (const C of [...WD.MORPH, TRI.C]) await ctx.play(tween(S.T, 'C', C, 1.2));
    const C = showCard(ctx, CARDS.circum);
    await ctx.play(group([cam(ctx, TRI.BOX, C.inset(), 0.7), C.show()]));
  });

  // ================================================================== the third bisector
  const L_NAME_DIR = 190;
  const THIRD_ITEMS = [{ id: 'through', text: 'Through P too' }, { id: 'near', text: 'Close to P, but missing it' }, { id: 'depends', text: 'It depends on the triangle' }];
  const THIRD_SAY = {
    through: 'Right. It passes through P, for every triangle. Next: why.',
    near: 'It always passes through P exactly, in every triangle. Next: why.',
    depends: 'It always passes through P exactly, in every triangle. Next: why.',
  };
  beat('third-guess', {
    learn: 'We used only two sides’ perpendicular bisectors. L is the midpoint of the third side, CA. Where does its perpendicular bisector go?',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'Where does the third side’s perpendicular bisector (of CA) go?',
    answer: 'Through P too, for every triangle (shown on the next step).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim([S.teal, S.circ.mob], 0.5)]));
    S.teal = null;
    S.Ln = ptMob(ctx, fL, 'L', { r: 3.5, size: ctx.narrow ? 15 : 17, dir: L_NAME_DIR }); // left of L: away from P and from line PL
    S.tCL = ticks(ctx, fC, fL, 3); S.tLA = ticks(ctx, fL, fA, 3);
    S.q3 = qmark(ctx, () => { const L = fL(), g = centroid(), d = [L[0] - g[0], L[1] - g[1]], n = Math.hypot(d[0], d[1]); return [L[0] + d[0] / n * 1.1 - 0.3, L[1] + d[1] / n * 1.1 + 0.4]; });
    await ctx.play(S.fam.show({ ids: ['C', 'A'], runTime: 0.8 }));
    await ctx.play(AnimGroup([Write(S.l1, { runTime: 0.4 }), Write(S.l2, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([S.Ln.show(), S.tCL.show(), S.tLA.show(), FadeIn(S.q3, { runTime: 0.5 })]));
    const w = (S.thirdW = options(ctx, THIRD_ITEMS));
    await ctx.play(group([cam(ctx, TRI.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'through' });
    say(ctx, THIRD_SAY[g] || THIRD_SAY.through, 'Read why on the next step.');
    await ctx.play(w.reveal('through'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  // a closer frame around C, A and P, so the short segment PL is big enough to see; the lines' clip box follows it
  // (a phone's frame is width-bound: there it reaches right to B, so B is never cut in half by the edge)
  const THIRD_BOX = [-3.0, -1.4, 1.2, 3.4], THIRD_BOX_NARROW = [-2.9, -1.4, 2.5, 3.4];
  const thirdBox = (ctx) => (ctx.narrow ? THIRD_BOX_NARROW : THIRD_BOX);
  const boxTo = (to, runTime = 0.7) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = S.lbox.slice(); }, update: (a) => { S.lbox = from.map((v, i) => v + (to[i] - v) * a); }, finish: () => { S.lbox = to.slice(); } });
  };
  // the ray from P through L, on 1 unit past L
  const rayEnd = () => { const P = fP(), L = fL(), d = [L[0] - P[0], L[1] - P[1]], n = Math.hypot(d[0], d[1]) || 1; return [L[0] + d[0] / n, L[1] + d[1] / n]; };
  beat('third-why', {
    learn: 'CA is a chord of the circle, not a diameter, and L is its midpoint. So line PL ⊥ CA (Chord Midpoint Theorem): PL is ℓ₃.',
    teach: 'Watch the line from P through L.',
    ask: 'Why does the perpendicular bisector of CA pass through P?',
    answer: 'CA is a chord of the circumcircle, centered at P; it is not a diameter, and L is its midpoint. A line through the center and the midpoint of a chord that isn’t a diameter is perpendicular to it (Chord Midpoint Theorem), so line PL is the perpendicular bisector of CA: it is ℓ₃.',
  }, async (ctx) => {
    ctx.say();
    const w = S.thirdW; S.thirdW = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.q3, 0.4), cam(ctx, thirdBox(ctx), {}, 0.8), boxTo(thirdBox(ctx), 0.8)]));
    S.q3 = null;
    S.circ = CH13.circle(ctx.scene, { through: [fA, fB, fC], color: K.white, width: lw(ctx), z: 4 });
    await ctx.play(S.circ.show({ runTime: 1 }));
    S.PL = segMob(fP, rayEnd, K.lav, lw(ctx) + 2, 7);
    await ctx.play(Create(S.PL, { runTime: 0.9 }));
    S.rL = rightMark(ctx, fL, fC, fP);
    await ctx.play(S.rL.show());
    S.l3 = ellName(ctx, 'B', '\\ell_3');
    await ctx.play(S.fam.show({ ids: ['B'], marks: false, runTime: 0.9 }));
    await ctx.play(Write(S.l3, { runTime: 0.4 }));
  });

  beat('concurrent', {
    learn: 'Lines through one point are *concurrent*. Perpendicular Bisectors Corollary: a triangle’s three are concurrent, at its circumcenter.',
    teach: 'Watch the three lines follow C.',
    ask: 'What does “concurrent” mean, and what does the corollary say?',
    answer: 'Lines are concurrent when they all pass through one point. Perpendicular Bisectors Corollary: the perpendicular bisectors of a triangle’s three sides are concurrent, at its circumcenter. As C slides, the three lines keep meeting at P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim([S.PL], 0.4), cam(ctx, TRI.BOX, {}, 0.8), boxTo(TRI.BOX, 0.8)]));
    S.PL = null;
    for (const C of [...WD.MORPH, TRI.C]) await ctx.play(tween(S.T, 'C', C, 1.2));
    await ctx.play(AnimGroup([S.fam.flash(), S.P.flash()]));
    const C = showCard(ctx, CARDS.corollary);
    await ctx.play(group([cam(ctx, TRI.BOX, C.inset(), 0.7), C.show()]));
  });

  // ================================================================== where the circumcenter sits: drag the triangle
  const DRAG = WD.DRAG;
  // the whole circumcircle stays in the box (1 unit in from it), so the circle and the center never leave the screen
  const circleInside = (m) => {
    const c = CH13.circleThrough(m.A, m.B, m.C), b = DRAG.BOX;
    return !!c && c.c[0] - c.r >= b[0] - 1e-9 && c.c[0] + c.r <= b[2] + 1e-9 && c.c[1] - c.r >= b[1] - 1e-9 && c.c[1] + c.r <= b[3] + 1e-9;
  };
  const RIGHT_ITEMS = [{ id: 'inside', text: 'Inside the triangle' }, { id: 'mid', text: 'On the longest side, at its midpoint' }, { id: 'outside', text: 'Outside the triangle' }];
  const rightOptions = (ctx) => options(ctx, RIGHT_ITEMS);
  beat('right-guess', {
    learn: 'In this triangle the circumcenter P sits inside. Where do you think it sits when the triangle has a right angle, like the gray one?',
    teach: 'Tap one of the three place boxes below.',
    ask: 'Where is the circumcenter of a right triangle?',
    answer: 'Held for one step: on the longest side (the hypotenuse), at its midpoint.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.fam = null; S.card = null;
    const T = (S.dtri = CH13.tri(ctx.scene, { A: DRAG.A, B: DRAG.B, C: DRAG.C }, {
      handles: ['C'], bounds: DRAG.BOX, minAngle: 20, valid: circleInside, snap: { right: 4 }, poly: { width: lw(ctx) },
    }));
    S.dfam = CH13.family(ctx.scene, T, 'perpBisector', { color: K.lav, width: lw(ctx), box: DRAG.BOX, marks: false, meet: { name: 'P', color: K.lav, nameDir: 200 } });
    S.dcirc = CH13.circle(ctx.scene, { through: [T.p('A'), T.p('B'), T.p('C')], color: K.white, width: lw(ctx), z: 4 });
    camNow(ctx, DRAG.BOX);
    await ctx.play(T.show());
    T.lock();
    await ctx.play(S.dfam.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.dfam.showMeet(), S.dcirc.show({ runTime: 1 })]));
    // a small gray right triangle in the top right corner
    const g0 = [3.0, 2.9], g1 = [4.5, 2.9], g2 = [3.0, 4.2];
    const sk = new PathMob([g0, g1, g2], { closed: true, stroke: K.muted, width: 1.6, z: 3 });
    const sq = rightMark(ctx, g0, g1, g2, K.muted);
    S.sketch = [sk, sq];
    await ctx.play(Create(sk, { runTime: 0.7 }));
    await ctx.play(sq.show());
    const w = (S.rightW = rightOptions(ctx));
    await ctx.play(group([cam(ctx, DRAG.BOX, w.inset(), 0.7), w.show()]));
    S.rightPick = await ctx.ask(w, { default: 'mid' });
    say(ctx, 'Saved. Now test it: drag C to make every kind of triangle.', 'Your guess is saved for the next step.');
    await ctx.wait(1.2);
  });

  const SHAPE_SAY = {
    mid: 'Right. Acute: P is inside. Right: P is the midpoint of the longest side. Obtuse: P is outside, beyond the longest side.',
    other: 'For a right triangle P lands exactly on the midpoint of the longest side. Acute puts it inside; obtuse, outside.',
  };
  const KIND_WORD = { acute: 'acute', right: 'right', obtuse: 'obtuse' };
  beat('drag-shape', {
    learn: 'It’s acute now. Drag C to make the triangle right, then obtuse, and watch where the circumcenter P goes each time.',
    teach: 'Drag the white dot C into all three shapes.',
    ask: 'As the triangle changes from acute to right to obtuse, where does the circumcenter go?',
    answer: 'Acute: inside the triangle. Right: exactly at the midpoint of the longest side. Obtuse: outside, beyond the longest side. (The guess from the step before is judged here.)',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, T = S.dtri;
    if (!st.kinds) st.kinds = ['acute'];
    const w = S.rightW;
    await ctx.play(fadeAnim(S.sketch || [], 0.5));
    const ang = (k) => () => T.angles()[k];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'kind', text: () => `kind: ${KIND_WORD[T.kind()] || T.kind()}`, color: K.white },
      { id: 'A', label: '\\measuredangle A', value: ang('A'), unit: '°', dp: 0 },
      { id: 'B', label: '\\measuredangle B', value: ang('B'), unit: '°', dp: 0 },
      { id: 'C', label: '\\measuredangle C', value: ang('C'), unit: '°', dp: 0 },
      { id: 'shapes', text: () => `shapes: ${st.kinds.length} of 3`, color: K.muted },
    ]));
    await ctx.play(group([cam(ctx, DRAG.BOX, merge(w.inset(), R.inset()), 0.7), R.show()]));
    const judge = () => {
      say(ctx, S.rightPick === 'mid' ? SHAPE_SAY.mid : SHAPE_SAY.other, 'Right triangle: P at the midpoint.');
      ctx.scene.play(w.reveal('mid'));
    };
    if (st.tri) T.setDraft(st.tri);
    if (ctx.rebuilding) { T.lock(); if (st.kinds.length >= 3) judge(); return; }
    if (st.kinds.length >= 3) judge();
    T.unlock();
    T.on((e) => {
      if (e.restored) return;
      st.tri = T.draft;
      if (e.released) {
        const k = T.kind();
        if (!st.kinds.includes(k)) {
          st.kinds.push(k);
          if (st.kinds.length === 3) judge();
        }
      }
      ctx.poke(); ctx.scene.requestRender();
    });
    await ctx.explore({ done: () => st.kinds.length >= 3 });
    T.lock();
    await leave(ctx);
  });

  // ================================================================== why the midpoint: the rectangle
  const RECT = WD.RECT;
  const SHAPE_ITEMS = [{ id: 'rect', text: 'Rectangle' }, { id: 'rhombus', text: 'Rhombus' }, { id: 'trap', text: 'Trapezoid' }];
  const SHAPE_PICK_SAY = {
    rect: 'Right: a rectangle’s diagonals are equal and cut each other in half. So let’s build one with AC as a diagonal.',
    rhombus: 'A rhombus’s diagonals cut each other in half, but they needn’t be equal. A rectangle’s are equal and cut each other in half.',
    trap: 'A trapezoid’s diagonals don’t cut each other in half. A rectangle’s are equal and cut each other in half.',
  };
  beat('right-need', {
    learn: 'Why the midpoint? M is AC’s midpoint, so MA = MC. But is MB the same? What shape has equal diagonals that cut each other in half?',
    teach: 'Tap one of the three shape boxes below.',
    ask: 'In right △ABC, M is the midpoint of AC, so MA = MC. Which shape has equal diagonals that bisect each other, and could show MB is equal too?',
    answer: 'A rectangle: its diagonals are equal (Rectangle Diagonals Theorem) and, as in every parallelogram, bisect each other. A rhombus’s diagonals bisect each other but need not be equal; a trapezoid’s don’t bisect each other.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.dtri = null; S.dfam = null; S.read = null; S.rightW = null;
    camNow(ctx, RECT.BOX);
    const nm = (p, n, dir) => ptMob(ctx, p, n, { dir });
    S.rA = nm(RECT.A, 'A', 135); S.rB = nm(RECT.B, 'B', 225); S.rC = nm(RECT.C, 'C', -45); S.rM = nm(RECT.M, 'M', 100);
    S.rSides = [segMob(RECT.A, RECT.B), segMob(RECT.B, RECT.C), segMob(RECT.C, RECT.A)];
    S.rSq = rightMark(ctx, RECT.B, RECT.C, RECT.A);
    await ctx.play(AnimGroup([LaggedStart(S.rSides.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }), S.rA.show(), S.rB.show(), S.rC.show()]));
    await ctx.play(S.rSq.show());
    S.rTicks = [ticks(ctx, RECT.A, RECT.M, 1), ticks(ctx, RECT.M, RECT.C, 1)];
    await ctx.play(AnimGroup([S.rM.show(), ...S.rTicks.map((t) => t.show())]));
    S.rBM = segMob(RECT.B, RECT.M, K.white, lw(ctx), 9);
    S.rQ = qmark(ctx, [-0.6, -1.1]); // beside BM, below it
    await ctx.play(AnimGroup([Create(S.rBM, { runTime: 0.6 }), FadeIn(S.rQ, { runTime: 0.5 })]));
    const w = (S.shapeW = options(ctx, SHAPE_ITEMS, { layout: 'row' }));
    await ctx.play(group([cam(ctx, RECT.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'rect' });
    say(ctx, SHAPE_PICK_SAY[g] || SHAPE_PICK_SAY.rect, 'The answer: a rectangle.');
    await ctx.play(w.reveal('rect'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('right-why', {
    learn: 'Make one: extend BM past M to D, with MD = BM. Now AC and BD cut each other in half at M.',
    teach: 'Watch BM extend to D.',
    ask: 'How is the point D made from the right triangle ABC?',
    answer: 'Segment BM is extended past M to D so that MD = BM. Then M is the midpoint of both AC and BD.',
  }, async (ctx) => {
    ctx.say();
    const w = S.shapeW; S.shapeW = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.rQ], 0.4), cam(ctx, RECT.BOX, {}, 0.7)]));
    S.rQ = null;
    S.rMD = segMob(RECT.M, RECT.D, K.white, lw(ctx), 9, '6 5');
    S.rD = ptMob(ctx, RECT.D, 'D', { dir: 45 });
    S.rTicks.push(ticks(ctx, RECT.B, RECT.M, 2), ticks(ctx, RECT.M, RECT.D, 2));
    await ctx.play(Create(S.rMD, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.rD.show(), S.rTicks[2].show(), S.rTicks[3].show()]));
  });

  beat('right-rect', {
    learn: 'Draw DA and DC. ABCD’s diagonals bisect each other at M, so it’s a parallelogram (Diagonals Test).',
    teach: 'Watch DA and DC close the shape.',
    ask: 'What kind of figure is ABCD, and why?',
    answer: 'A parallelogram: its diagonals AC and BD bisect each other at M (Diagonals Test).',
  }, async (ctx) => {
    ctx.say();
    S.rMD.style.dash = null;
    S.rMore = [segMob(RECT.D, RECT.A), segMob(RECT.D, RECT.C)];
    await ctx.play(LaggedStart(S.rMore.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.rFill = shade([RECT.A, RECT.B, RECT.C, RECT.D], 0.1);
    await ctx.play(FadeIn(S.rFill, { runTime: 0.6 }));
    await ctx.play(S.rM.flash());
  });

  beat('right-angles', {
    learn: 'Parallelogram Angles Property: consecutive angles add to 180°, opposite ones are equal. So ∡B = 90° makes all four 90°: a rectangle.',
    teach: 'Watch the other three right angles appear.',
    ask: 'Why is the parallelogram ABCD a rectangle?',
    answer: 'In a parallelogram consecutive angles add to 180° and opposite angles are equal (Parallelogram Angles Property). ∡B = 90°, so ∡A = ∡C = 180° − 90° = 90° and ∡D = ∡B = 90°: all four are right angles, so ABCD is a rectangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.rSq.flash());
    S.rSq2 = [rightMark(ctx, RECT.A, RECT.B, RECT.D), rightMark(ctx, RECT.C, RECT.D, RECT.B), rightMark(ctx, RECT.D, RECT.A, RECT.C)];
    await ctx.play(LaggedStart(S.rSq2.map((m) => m.show()), { lagRatio: 0.4 }));
  });

  const half = (s) => `\\tfrac{1}{2}${rm(s)}`;
  beat('right-equal', {
    learn: 'Rectangle diagonals are equal (Rectangle Diagonals Theorem). M halves both: ${\\mathrm{MA} = \\mathrm{MB}}$. M halves AC, so MA = MC too.',
    teach: 'Watch the equal halves turn teal.',
    ask: 'Why is M equally far from A, B and C?',
    answer: 'The diagonals of a rectangle are equal: AC = BD (Rectangle Diagonals Theorem). M is the midpoint of both, so MA = ½AC = ½BD = MB. And MA = MC because M is the midpoint of AC.',
  }, async (ctx) => {
    ctx.tint([['MA', K.teal], ['MB', K.teal], ['MC', K.teal]]); // in words and in $...$
    ctx.say();
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 250 }));
    await ctx.play(cam(ctx, RECT.BOX, Q.inset(), 0.7));
    await ctx.play(AnimGroup([Indicate(S.rSides[2], { scale: 1.03, runTime: 0.7 }), Indicate([S.rBM, S.rMD], { scale: 1.03, runTime: 0.7 })]));
    await ctx.play(Q.write('d', `${rm('AC')} = ${rm('BD')}`, 0));
    await ctx.wait(0.3);
    await ctx.play(Q.morph('d', `${te('MA')} = ${half('AC')} = ${half('BD')} = ${te('MB')}`, { runTime: 1.3 }));
    await ctx.play(Q.write('mc', `${te('MA')} = ${te('MC')}`, 1));
    S.rTeal = [segMob(RECT.M, RECT.A, K.teal, 3, 10), segMob(RECT.M, RECT.B, K.teal, 3, 10), segMob(RECT.M, RECT.C, K.teal, 3, 10)];
    await ctx.play(LaggedStart(S.rTeal.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  beat('right-circle', {
    learn: 'So MA = MB = MC, and the circle centered at M through A passes through B and C too: M is the circumcenter.',
    teach: 'Watch the circle around M.',
    ask: 'Why can a circle centered at M pass through A, B and C?',
    answer: 'MA = MB = MC, so the circle with center M and radius MA reaches B and C as well. M, the midpoint of the longest side, is the circumcenter of the right triangle.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.morph('mc', `${te('MA')} = ${te('MB')} = ${te('MC')}`, { extra: [Q.line('d')], runTime: 1.2 }));
    S.rM.dot.style.fill = K.lav;
    await ctx.play(S.rM.flash());
    const circ = (S.rCirc = CH13.circle(ctx.scene, { c: RECT.M, r: dist(RECT.M, RECT.A), color: K.white, width: lw(ctx), dash: [7, 6], z: 4 }));
    await ctx.play(circ.show({ runTime: 1.2 }));
  });

  // ================================================================== the confession: P drawn inside
  beat('confess', {
    learn: 'I have to confess: I drew P inside the triangle. For an obtuse triangle it lands outside, yet no step used where P was.',
    teach: 'Watch P move outside the triangle.',
    ask: 'Does the S.A.S. proof still work when P is outside the triangle?',
    answer: 'Yes. Each step used only the midpoints, the right angles and the shared sides PM and PN, never where P sits. When the triangle is obtuse, P is outside and the shaded pairs stay congruent.',
  }, async (ctx) => {
    ctx.tint([['MA', null], ['MB', null], ['MC', null]]);
    ctx.say();
    await wipe(ctx, 0.6);
    initTri();
    S.lbox = WD.CONFESS_BOX;
    camNow(ctx, WD.CONFESS_BOX);
    S.fam = null;
    const F = family(ctx);
    S.A = corner(ctx, 'A'); S.B = corner(ctx, 'B'); S.C = corner(ctx, 'C');
    S.sAB = segMob(fA, fB, K.white, lw(ctx), 9); S.sBC = segMob(fB, fC, K.white, lw(ctx), 9); S.sCA = segMob(fC, fA, K.white, lw(ctx), 9);
    S.P = centerDot(ctx, fP, 'P', 160); // P ends above the triangle: its name goes left, clear of PA
    S.teal = tealSegs(ctx);
    S.shades = [shade([fP, fA, fM]), shade([fP, fB, fM]), shade([fP, fB, fN], 0.2), shade([fP, fC, fN], 0.2)];
    await ctx.play(AnimGroup([Create(S.sAB, { runTime: 0.5 }), Create(S.sBC, { runTime: 0.5 }), Create(S.sCA, { runTime: 0.5 }), S.A.show(), S.B.show(), S.C.show()]));
    await ctx.play(F.show({ ids: ['C', 'A'], runTime: 0.7 }));
    await ctx.play(AnimGroup([S.P.show(), ...S.teal.map((m) => Create(m, { runTime: 0.5 })), ...S.shades.map((m) => FadeIn(m, { runTime: 0.5 }))]));
    await ctx.play(tween(S.T, 'C', WD.OBTUSE, 2));
    await ctx.play(S.P.flash());
  });

  // ================================================================== the construction
  const EYE = WD.EYE;
  beat('build-need', {
    learn: 'Now construct the circumcircle with straightedge and compass. A center guessed by eye won’t do: the circle must hit every corner.',
    teach: 'Watch the eyeballed circle miss B.',
    ask: 'Why can’t we just guess the center by eye?',
    answer: 'A guessed circle comes close but misses: here it passes through A and C and misses B. The circle has to pass through all three corners exactly.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    initTri();
    S.fam = null;
    camNow(ctx, TRI.BOX);
    S.A = corner(ctx, 'A'); S.B = corner(ctx, 'B'); S.C = corner(ctx, 'C');
    S.sides = [segMob(fA, fB, K.white, lw(ctx), 9), segMob(fB, fC, K.white, lw(ctx), 9), segMob(fC, fA, K.white, lw(ctx), 9)];
    await ctx.play(AnimGroup([LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }), S.A.show(), S.B.show(), S.C.show()]));
    const eye = (S.eye = CH13.circle(ctx.scene, { c: EYE.c, r: EYE.r, color: K.muted, width: 1.6, dash: [3, 5], z: 3 }));
    S.eyeQ = qmark(ctx, EYE.c);
    await ctx.play(AnimGroup([eye.show({ runTime: 1.2 }), FadeIn(S.eyeQ, { runTime: 0.6 })]));
    await ctx.play(S.B.flash());
  });

  const BUILD_ITEMS = [{ id: 'pb', text: 'Perpendicular bisectors of two sides' }, { id: 'ab', text: 'Bisectors of two angles' }, { id: 'perp', text: 'A perpendicular from each corner' }];
  const BUILD_SAY = {
    pb: 'Right. Two perpendicular bisectors cross at the circumcenter; the third would pass through it anyway.',
    other: 'Those lines don’t keep equal distances from the corners. The center lies on the perpendicular bisectors of the sides, and two are enough.',
  };
  beat('build-idea', {
    learn: 'What should we construct first, to find the center exactly?',
    teach: 'Tap one of the three line boxes below.',
    ask: 'What must be constructed first to find the center of the circumscribed circle?',
    answer: 'The perpendicular bisectors of two sides: they cross at the circumcenter, and the third would pass through it anyway.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.eye.mob, S.eyeQ], 0.5));
    S.eye = null; S.eyeQ = null;
    const w = (S.buildW = options(ctx, BUILD_ITEMS));
    await ctx.play(group([cam(ctx, TRI.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'pb' });
    say(ctx, g === 'pb' ? BUILD_SAY.pb : BUILD_SAY.other, 'Read the plan in the caption.');
    await ctx.play(w.reveal('pb'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  const lineBox = () => [TRI.BOX[0] + 0.2, TRI.BOX[1] + 0.2, TRI.BOX[2] - 0.2, TRI.BOX[3] - 0.2];
  beat('build-1', {
    learn: 'Step 1: with one compass opening, swing arcs from A and B. The line through the two crossings is AB’s perpendicular bisector.',
    teach: 'Watch the compass and the straightedge.',
    ask: 'How is the perpendicular bisector of AB constructed?',
    answer: 'With the same opening (more than half of AB), swing an arc from A and one from B; the straightedge joins the two points where they cross.',
  }, async (ctx) => {
    ctx.say();
    const w = S.buildW; S.buildW = null;
    await ctx.play(group([w && w.hide(), cam(ctx, TRI.BOX, {}, 0.7)]));
    const Kc = (S.K = CH13.construct(ctx.scene));
    const b1 = (S.b1 = Kc.perpBisector(TRI.A, TRI.B, { r: 3.0, box: lineBox(), color: K.lav }));
    await ctx.play(b1.anim);
  });

  beat('build-2', {
    learn: 'Step 2: do the same for BC. The two lines cross at the circumcenter P, equally far from all three corners.',
    teach: 'Watch the second line cross the first.',
    ask: 'Where do the two constructed lines cross, and what is that point?',
    answer: 'At the circumcenter P, which is equally far from A, B and C.',
  }, async (ctx) => {
    ctx.say();
    const b2 = (S.b2 = S.K.perpBisector(TRI.B, TRI.C, { r: 2.4, box: lineBox(), color: K.lav }));
    await ctx.play(b2.anim);
    S.P = centerDot(ctx, TRI.P);
    await ctx.play(S.P.show(0.6));
    await ctx.play(S.P.flash());
  });

  beat('build-3', {
    learn: 'Step 3: put the compass point on P, open it to A, and draw. The circle passes through B and C too, because PA = PB = PC.',
    teach: 'Watch the circle, then PA, PB and PC.',
    ask: 'How is the circle finished, and why does it pass through B and C?',
    answer: 'With the compass point on P and the pencil on A, draw the circle; it passes through B and C because PA = PB = PC.',
  }, async (ctx) => {
    ctx.say();
    const c = S.K.circle(TRI.P, TRI.A);
    await ctx.play(c.anim);
    S.teal = tealSegs(ctx); // the three equal distances the caption names
    await ctx.play(LaggedStart(S.teal.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.B.flash(), S.C.flash()]));
  });

  // ================================================================== back to Stonehenge
  beat('stonehenge-back', {
    learn: 'Back to Stonehenge: for any three stones, two perpendicular bisectors cross at the ring’s center, and that circle meets every stone.',
    teach: 'Watch the two lines find the center.',
    ask: 'How can the center of Stonehenge’s ring be found from its stones?',
    answer: 'Pick any three stones A, B, C. The perpendicular bisector of chord AB and that of chord BC cross at the ring’s center, and the circle centered there passes through every stone.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    S.fam = null; S.K = null;
    const n = (S.note = FIG.note(ctx, 'our plan, seen from above, of the stones still standing'));
    camNow(ctx, PLAN.BOX, merge(n.inset, ctx.narrow ? { left: 20, right: 20 } : {})); // room for the names outside the ring
    S.plan = FIG.plan(ctx);
    await ctx.play(AnimGroup([S.plan.show(), FadeIn(n.lab, { runTime: 0.6 })]));
    S.T = { A: FIG.stonePt(PLAN.NAMED.A), B: FIG.stonePt(PLAN.NAMED.B), C: FIG.stonePt(PLAN.NAMED.C) };
    S.lbox = PLAN.BOX;
    const nm = (id) => ptMob(ctx, () => S.T[id], id, { dir: FIG.stoneHeading(PLAN.NAMED[id]), off: 16 }); // past the stone block
    S.A = nm('A'); S.B = nm('B'); S.C = nm('C');
    await ctx.play(LaggedStart([S.A.show(), S.B.show(), S.C.show()], { lagRatio: 0.4 }));
    S.sides = [segMob(fA, fB, K.white, 1.6, 7), segMob(fB, fC, K.white, 1.6, 7)];
    await ctx.play(LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    const F = family(ctx);
    await ctx.play(F.show({ ids: ['C', 'A'], marks: false, runTime: 1 }));
    S.P = centerDot(ctx, [0, 0], 'P', 90);
    await ctx.play(S.P.show(0.6));
    const ring = CH13.circle(ctx.scene, { c: [0, 0], r: PLAN.R, color: K.white, width: lw(ctx), z: 5 });
    await ctx.play(ring.show({ runTime: 1.5 }));
    await ctx.play(S.plan.showDots());
  });

  // ================================================================== your turn: OK in △PKR
  const YT = WD.YT;
  const YT_ITEMS = [{ id: 'three', text: '3' }, { id: 'four', text: '4' }, { id: 'five', text: '5' }, { id: 'rt73', text: '√73 ≈ 8.5' }];
  const YT_SAY = {
    five: 'Right: OK = 5. See why on the next step.',
    rt73: 'That used all of KR = 8 as a leg. The right triangle with OK as its longest side has KE as a leg, which is only half of KR.',
    short: 'OK is the longest side of a right triangle whose legs are 3 and 4, so it must be longer than both. See the next step.',
  };
  const YT_TINT = [['OK', K.teal, 'text'], ['OE', K.lav]]; // OE in words and in $...$
  beat('your-turn', {
    learn: 'Your turn. O is the circumcenter of △PKR, and E is the midpoint of KR. KR = 8 and OE = 3. How long is OK?',
    teach: 'Tap one of the four length boxes below.',
    ask: 'O is the circumcenter of △PKR and E is the midpoint of KR; KR = 8, OE = 3. How long is OK?',
    answer: 'OK = 5. OE ⊥ KR (Chord Midpoint Theorem), so △OKE is a right triangle with legs KE = 4 (half of 8) and OE = 3: OK² = 16 + 9 = 25. The tempting √73 ≈ 8.5 uses all of KR = 8 as a leg.',
  }, async (ctx) => {
    ctx.tint(YT_TINT);
    ctx.say();
    await wipe(ctx, 0.6);
    S.fam = null; S.plan = null; S.note = null;
    camNow(ctx, YT.BOX);
    const nm = (p, n, dir) => ptMob(ctx, p, n, { dir });
    S.yK = nm(YT.K, 'K', 180); S.yR = nm(YT.R, 'R', 0); S.yP = nm(YT.P, 'P', 100);
    S.yE = nm(YT.E, 'E', 140); // above KR, clear of the 8 below it and of the right-angle mark at its upper right
    S.yO = centerDot(ctx, YT.O, 'O', 160);
    S.yCirc = CH13.circle(ctx.scene, { c: YT.O, r: 5, color: K.white, width: lw(ctx), z: 4 });
    S.ySides = [segMob(YT.P, YT.K), segMob(YT.K, YT.R), segMob(YT.R, YT.P)];
    await ctx.play(AnimGroup([S.yCirc.show({ runTime: 1 }), LaggedStart(S.ySides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    await ctx.play(AnimGroup([S.yK.show(), S.yR.show(), S.yP.show(), S.yO.show()]));
    S.yOE = segMob(YT.O, YT.E, K.lav, lw(ctx) + 0.5, 8);
    S.yTicks = [ticks(ctx, YT.K, YT.E, 1), ticks(ctx, YT.E, YT.R, 1)];
    await ctx.play(AnimGroup([Create(S.yOE, { runTime: 0.6 }), S.yE.show(), ...S.yTicks.map((t) => t.show())]));
    S.y8 = glabel(ctx, '8', [0, -1.15]);
    S.y8b = new PathMob([[-4, -0.75], [4, -0.75]], { stroke: K.muted, width: 1.2, z: 3 });
    S.y3 = glabel(ctx, '3', [0.45, 1.5]);
    S.yOK = segMob(YT.O, YT.K, K.teal, 2.5, 8);
    S.yQ = glabel(ctx, '?', [-2.35, 1.95], { color: K.teal });
    await ctx.play(AnimGroup([Create(S.y8b, { runTime: 0.5 }), Write(S.y8, { runTime: 0.5 }), Write(S.y3, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(S.yOK, { runTime: 0.6 }), Write(S.yQ, { runTime: 0.4 })]));
    const w = (S.ytW = options(ctx, YT_ITEMS, { layout: 'row', markWrong: true }));
    await ctx.play(group([cam(ctx, YT.BOX, w.inset(), 0.7), w.show()]));
    const g = await ctx.ask(w, { default: 'five' });
    say(ctx, YT_SAY[g] || YT_SAY.short, g === 'five' ? 'OK = 5.' : 'Compare your pick with the blue answer.');
    await ctx.play(w.reveal('five'));
    await ctx.wait(1.2); // a moment with the answer before Continue
  });

  beat('your-turn-why', {
    learn: 'OE joins O to chord KR’s midpoint, so ${\\mathrm{OE} \\perp \\mathrm{KR}}$ (Chord Midpoint Theorem). Right △OKE has legs KE = 4 (half of 8) and OE = 3.',
    teach: 'Watch 4 and 3 fly into the equation.',
    ask: 'Why is △OKE a right triangle, and what are its legs?',
    answer: 'OE passes through the center O and the midpoint E of chord KR, which is not a diameter (O is 3 away from it), so OE ⊥ KR (Chord Midpoint Theorem). The legs are KE = 4 (half of KR = 8) and OE = 3, so OK² = 4² + 3².',
  }, async (ctx) => {
    ctx.say();
    const w = S.ytW; S.ytW = null;
    const Q = (S.eqs = FIG.eqs(ctx, { slots: 2, width: 220 }));
    await ctx.play(group([w && w.hide(), fadeAnim([S.yQ], 0.4), cam(ctx, YT.BOX, Q.inset(), 0.7)]));
    S.yQ = null;
    S.ySq = rightMark(ctx, YT.E, YT.R, YT.O);
    S.yFill = shade([YT.O, YT.K, YT.E], 0.14);
    await ctx.play(S.ySq.show());
    S.yKE = glabel(ctx, '4', [-2.7, 0.42]); // KE's length, just above KE (like the 3 beside OE)
    await ctx.play(AnimGroup([FadeIn(S.yFill, { runTime: 0.6 }), Write(S.yKE, { runTime: 0.7 })]));
    await ctx.play(Q.write('py', `${te('OK')}^2 = ${rm('KE')}^2 + ${tc(K.lav, rm('OE'))}^2`, 0));
    await ctx.wait(0.3);
    await ctx.play(Q.morph('py', `${te('OK')}^2 = 4^2 + 3^2`, { extra: [S.yKE, S.y3], runTime: 1.3 }));
  });

  beat('your-turn-done', {
    learn: 'So OK² = 25, and OK = 5. Every radius of the circle is 5, so the other two radii, OR and OP, are 5 as well.',
    teach: 'Watch the three radii appear.',
    ask: 'How long is OK, and what else does that tell us?',
    answer: 'OK² = 4² + 3² = 16 + 9 = 25, so OK = 5. OK is a radius of the circumcircle, so the other radii OR and OP are 5 as well.',
  }, async (ctx) => {
    ctx.tint([['OR', K.teal, 'text'], ['OP', K.teal, 'text']]);
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.morph('py', `${te('OK')}^2 = 25`, { runTime: 1.1 }));
    await ctx.play(Q.write('ok', `${te('OK')} = 5`, 1));
    S.yRad = [segMob(YT.O, YT.R, K.teal, 2.5, 8), segMob(YT.O, YT.P, K.teal, 2.5, 8)];
    await ctx.play(LaggedStart(S.yRad.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.y5 = [glabel(ctx, '5', [-2.3, 1.95], { color: K.teal }), glabel(ctx, '5', [2.3, 1.95], { color: K.teal }), glabel(ctx, '5', [-1.15, 5.5], { color: K.teal })];
    await ctx.play(LaggedStart(S.y5.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Every triangle is cyclic: one circle passes through its three corners.',
    'Its center, the circumcenter, is where the perpendicular bisectors of the sides meet.',
    'Acute: inside. Right: the midpoint of the longest side. Obtuse: outside.',
    'To draw the circle: construct two perpendicular bisectors, then open the compass from their crossing to a corner.',
  ];
  beat('takeaway', {
    learn: 'Keep these four. Any three points not on one line share exactly one circle, and its center is where the perpendicular bisectors cross.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Every triangle is cyclic; its circumcenter is where the perpendicular bisectors of the sides meet; it is inside an acute triangle, at the midpoint of a right triangle’s longest side, outside an obtuse one; to draw the circumcircle, construct two perpendicular bisectors and open the compass from their crossing to a corner.',
  }, async (ctx) => {
    ctx.tint([['OK', null], ['OE', null], ['OR', null], ['OP', null]]);
    ctx.say();
    await wipe(ctx, 0.7);
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined }); // on a phone, clear of the edge zones
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const TEASE = WD.TEASE;
  beat('teaser', {
    learn: 'Three points not on one line always share a circle. What about four? Some sets of four lie on one circle and some don’t. Next: how to tell.',
    teach: 'Next: Cyclic Quadrilaterals.',
    ask: 'Do four points always lie on one circle?',
    answer: 'No: three points not on a line always do, but a fourth may sit on the circle or off it. The next lesson finds a test for four corners.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TEASE.BOX);
    const circ = CH13.circle(ctx.scene, { c: TEASE.c, r: TEASE.r, color: K.white, width: lw(ctx), z: 4 });
    const pts = TEASE.pts.map((d) => { const m = new Dot(polar(TEASE.c, TEASE.r, d), { r: 5, style: { fill: K.white, stroke: 'none' }, z: 10 }); return m; });
    ctx.scene.add(...pts);
    await ctx.play(AnimGroup([circ.show({ runTime: 1 }), ...pts.map((m) => FadeIn(m, { runTime: 0.5 }))]));
    const [deg, r0, r1] = TEASE.fourth;
    S.r4 = [r0];
    const d4 = new Dot(polar(TEASE.c, r0, deg), { r: 5.5, style: { fill: K.white, stroke: 'none' }, z: 10 });
    d4.addUpdater((m) => { m.p = polar(TEASE.c, S.r4[0], deg); });
    await ctx.play(FadeIn(d4, { runTime: 0.5 }));
    await ctx.play(Indicate(d4, { scale: 1.6, runTime: 0.7 }));
    const tw = new Anim({ runTime: 1.4 }, { update: (a) => { S.r4[0] = r0 + (r1 - r0) * a; }, finish: () => { S.r4[0] = r1; } });
    await ctx.play(tw);
  });

  root.LESSON = { title: 'Concyclic Points', beats, tint: TINT };
})(window);
