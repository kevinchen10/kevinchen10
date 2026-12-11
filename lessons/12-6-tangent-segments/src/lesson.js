// "Tangent Segments": the opening quote, then the beats, written for someone meeting tangent segments for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before the proof and each construction a beat on what we need and a question on how to get it. Every beat
// carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (eclipse) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.pick and judged near the end (eclipse-back).
// Colors, one per quantity: teal tangent lines and tangent segments; gold the radii to the points of contact (and OP in
// the tangent at a point, YE = 1); lavender ∡Y in the two meanings, later the triangle whose perimeter is asked (never on
// screen together). Circles, points, PO and the marks are white; the sun, moon, earth, shadow, compass marks and the
// helper circle gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, dist, degOf, tc } = FIG;
  const RAD = Math.PI / 180;
  const O = [0, 0];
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
  const keepPick = () => { for (const k of Object.keys(S)) if (k !== 'pick') delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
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
  // tween a number held in S
  const tweenS = (key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = S[key]; }, update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  };
  // a passing flash along a world segment
  const segFlash = (p, q, color = K.text, runTime = 0.8, width = 6) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: width, runTime, width: 0.4 });

  // the camera: a world box framed with the given HUD insets
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));

  // a named point: a white dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  // by 12 px plus half the name's size; with no dir the name sits outward from `from` (default O)
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 18), st = { dir: o.dir };
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.text, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? `\\mathrm{${name}}` : name, { at: P, size, color: o.labColor || o.color || K.text, z: 17 });
      lab.addUpdater(() => {
        const q = P(), c = at0(o.from || O);
        const d = st.dir != null ? at0(st.dir) : (Math.hypot(q[0] - c[0], q[1] - c[1]) < 1e-6 ? -135 : Math.atan2(q[1] - c[1], q[0] - c[0]) / RAD);
        const ux = Math.cos(d * RAD), uy = Math.sin(d * RAD), off = (o.gap ?? 10 + 0.42 * size) * ui;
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
  // a live segment between two (function) points
  function segMob(p, q, color, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  // a live line through p and q, clipped to box
  function lineMob(p, q, box, color, width = 2, z = 8, dash = null) {
    const ends = () => G.clipLine(at0(p), at0(q), box) || [at0(p), at0(p)];
    const m = new PathMob(ends(), { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = ends(); });
    return m;
  }
  // a live polygon fill through (function) points
  function fillMob(pts, color = K.text, opacity = 0.12, z = 3) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z, style: { fill: color, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const ringMob = (c, r, color = K.muted, width = 1.5, z = 5, from = 0, to = 360) => new PathMob(FIG.arcPts(c, r, from, to, 3), { closed: to - from >= 360, stroke: color, width, z });
  const rightMark = (ctx, v, p, q, color = K.text, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ right: true, rpx: ctx.narrow ? 12 : 14, color, width: 2, label: '', z: 13 }, o));
  const angMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'short', color: K.lav, rpx: ctx.narrow ? 26 : 32, width: 2.5, label: '', labelColor: o.color || K.lav, size: ctx.narrow ? 15 : 17, right: false, z: 13 }, o));
  const ticks = (ctx, p, q, n = 1, color = K.text) => CH5.ticks(ctx.scene, p, q, n, { color, len: 11, z: 14 });
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color: K.muted, z: 18 }, o));
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }, o));

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Tangent Segments Theorem'))), wait]); } catch (e) { /* measure anyway */ }
  }
  async function showCard(ctx, spec, box, extra) {
    await cardFonts();
    const C = CH6.card(ctx, spec, { place: 'top' });
    await ctx.play(cam(ctx, box, merge(C.inset(), extra), 0.7));
    await ctx.play(C.show());
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };
  const hideOpts = () => { const w = S.opts; S.opts = null; return w ? w.hide() : null; };
  const hideRead = () => { const r = S.read; S.read = null; return r ? r.hide() : null; };
  const hideEqs = () => { const q = S.eqs; S.eqs = null; return q ? q.clear() : null; };

  // explores: Continue stays locked until done(); on a rebuild the explored state comes back and the handle is locked;
  // leaving an explore moves straight on to the next beat
  async function runExplore(ctx, h, done) {
    if (ctx.rebuilding) { if (ctx.store.p) h.setDraft(ctx.store.p); h.lock(); return; }
    await ctx.explore({ done });
    h.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a release counts as a new spot when it lands at least `gap` from the start and from every spot so far
  const SPOTS = 3;
  function spotCounter(ctx, h, start, gap, onDone) {
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    let told = st.spots.length >= SPOTS;
    h.on('release', (ev) => {
      const p = ev.p;
      if (st.spots.length < SPOTS && [start, ...st.spots].every((q) => dist(p, q) >= gap - 1e-9)) st.spots.push(p.slice());
      st.p = p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.spots.length >= SPOTS) { told = true; onDone(); }
    });
    return () => st.spots.length >= SPOTS;
  }
  const counter = (ctx) => ({ id: 'n', text: () => `spots: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted });

  // ---- KaTeX bits
  const rm = (s) => `\\mathrm{${s}}`;
  const tl = (s) => tc(K.teal, s);
  const gd = (s) => tc(K.gold, s);

  // ---- cards (our wording)
  const CARDS = {
    seg: { name: 'Tangent segment', text: 'A tangent segment is a piece of a tangent line that has the point of contact as one end.' },
    thm: { name: 'Tangent Segments Theorem', text: 'From a point outside a circle, the two tangent segments to the circle have equal lengths.' },
  };

  // ================================================================== the hook: a total eclipse of the sun
  const EC = WD.ECL;
  const ECG = FIG.eclipse();
  // the moon's center: S.mt runs from 0 (above, out of line) to 1 (in line between the sun and the earth)
  const moonC = () => { const t = S.mt ?? 1; return [EC.MOON0[0] + (EC.MOON[0] - EC.MOON0[0]) * t, EC.MOON0[1] + (EC.MOON[1] - EC.MOON0[1]) * t]; };
  const sunMob = () => ringMob(EC.SUN, EC.SR, K.muted, 1.5, 5);
  function moonMob() {
    const m = ringMob(moonC(), EC.MR, K.muted, 1.5, 6);
    m.addUpdater(() => { m.pts = FIG.arcPts(moonC(), EC.MR, 0, 360, 6); });
    return m;
  }
  // the words beside the bodies and the "not to scale" note
  const eclWords = (ctx) => {
    const sz = ctx.narrow ? 12 : 14;
    return [gnote(ctx, 'sun', ctx.narrow ? [EC.SUN[0] - 1.4, EC.SUN[1] - EC.SR - 0.8] : [EC.SUN[0], EC.SUN[1] - EC.SR - 0.95], { size: sz }),
      gnote(ctx, 'moon', ctx.narrow ? [EC.MOON[0] - 1.7, -1.8] : [EC.MOON[0] - 0.2, EC.MOON[1] - EC.MR - 1.0], { size: sz }),
      gnote(ctx, 'earth', [ECG.E[0] + 1.0, -2.7], { size: sz, align: 'left' }),
      gnote(ctx, 'not to scale', [EC.BOX[0] + 0.2, ctx.narrow ? EC.BOX[3] + 0.5 : EC.BOX[3] - 0.3], { size: ctx.narrow ? 11 : 13, align: 'left' })];
  };
  const stars = () => EC.STARS.map((p) => new Dot(p, { r: 1.8, style: { fill: K.muted, stroke: 'none' }, z: 4 }));
  // the outer shadow lines (A to E, C to E) and the cone from the moon to E
  function shadowMobs() {
    const lines = [new PathMob([ECG.A, ECG.E], { stroke: K.muted, width: 1.5, z: 6 }), new PathMob([ECG.C, ECG.E], { stroke: K.muted, width: 1.5, z: 6 })];
    const b = degOf(ECG.B, EC.MOON), d = degOf(ECG.D, EC.MOON) - 360;
    const cone = new PathMob([ECG.B, ECG.E, ECG.D, ...FIG.arcPts(EC.MOON, EC.MR, d, b, 6)], { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.muted, fillOpacity: 0.3 } });
    return { lines, cone };
  }
  // the inner lines (crossing between the sun and the moon) and the band of the partial eclipse on the earth
  function partialMobs() {
    const inner = ECG.inner.map(([a, b]) => new PathMob([a, b], { stroke: K.muted, width: 1.2, z: 6, dash: '5 5' }));
    const band = new PathMob(FIG.arcPts(EC.EARTH, EC.ER, ECG.band[0], ECG.band[1], 1), { stroke: K.muted, width: 8, z: 4, style: { strokeOpacity: 0.5 } });
    return { inner, band };
  }
  // the whole eclipse at once (for the end of the lesson)
  function eclipseNow(ctx) {
    S.mt = 1;
    const sun = sunMob(), moon = moonMob(), earth = new PathMob(FIG.arcPts(EC.EARTH, EC.ER, EC.ARC[0], EC.ARC[1], 2), { stroke: K.muted, width: 1.5, z: 5 });
    const sh = shadowMobs(), pa = partialMobs(), words = eclWords(ctx);
    return [sun, moon, earth, ...sh.lines, sh.cone, ...pa.inner, pa.band, ...words];
  }
  const eclPoints = (ctx) => {
    const small = ctx.narrow ? 14 : 16;
    return {
      E: ptMob(ctx, ECG.E, 'E', { dir: 0, size: small + 1 }),
      A: ptMob(ctx, ECG.A, 'A', { from: EC.SUN, size: small, r: 3.5 }),
      C: ptMob(ctx, ECG.C, 'C', { from: EC.SUN, size: small, r: 3.5 }),
      B: ptMob(ctx, ECG.B, 'B', { dir: 100, size: small, r: 3.5 }),
      D: ptMob(ctx, ECG.D, 'D', { dir: -100, size: small, r: 3.5 }),
    };
  };

  beat('eclipse', {
    learn: 'In a total eclipse of the sun, the sky goes dark, stars come out, flowers close and birds act as if it’s night, for a few minutes at most.',
    teach: 'Watch the moon slide into line.',
    ask: 'What happens during a total eclipse of the sun, and how long does it last?',
    answer: 'The moon passes exactly between the earth and the sun. The sky darkens, stars appear, flowers close and birds behave as if night had come, for a few minutes (about seven at most).',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, EC.BOX);
    S.mt = 0;
    const sun = sunMob();
    S.earth = new PathMob(FIG.arcPts(EC.EARTH, EC.ER, EC.ARC[0], EC.ARC[1], 2), { stroke: K.muted, width: 1.5, z: 5 });
    await ctx.play(AnimGroup([Create(sun, { runTime: 0.9 }), Create(S.earth, { runTime: 0.9 })]));
    S.moon = moonMob();
    await ctx.play(Create(S.moon, { runTime: 0.6 }));
    S.words = eclWords(ctx);
    await ctx.play(AnimGroup(S.words.slice(0, 3).map((m) => FadeIn(m, { runTime: 0.5 }))));
    await ctx.play(tweenS('mt', 1, 2.2));
    S.stars = stars();
    await ctx.play(LaggedStart(S.stars.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  beat('shadow', {
    learn: 'The moon’s shadow is a cone whose edges are tangent to both circles. Where its tip meets the earth, at E, the eclipse is total.',
    teach: 'Follow the two shadow lines to E.',
    ask: 'What shape is the moon’s shadow, and where is the eclipse total?',
    answer: 'A cone whose edges are lines tangent to both the sun’s and the moon’s circles. The eclipse is total where the tip of the cone touches the earth, at E.',
  }, async (ctx) => {
    ctx.say();
    const sh = (S.shadow = shadowMobs());
    await ctx.play(LaggedStart(sh.lines.map((m) => Create(m, { runTime: 1.1 })), { lagRatio: 0.3 }));
    await ctx.play(FadeIn(sh.cone, { runTime: 0.7 }));
    S.pts = eclPoints(ctx);
    await ctx.play(S.pts.E.show());
    await ctx.play(FadeIn(S.words[3], { runTime: 0.5 }));
  });

  beat('partial', {
    learn: 'Two more lines, crossing between the circles, mark a wider band around E. There the moon hides only part of the sun: a partial eclipse.',
    teach: 'Look at the wider band around E.',
    ask: 'Where can a partial eclipse be seen?',
    answer: 'Over a much larger region around the spot of totality, between the two inner lines that touch both circles and cross between the sun and the moon. There the moon covers only part of the sun.',
  }, async (ctx) => {
    ctx.say();
    const pa = (S.partial = partialMobs());
    await ctx.play(LaggedStart(pa.inner.map((m) => Create(m, { runTime: 1.1 })), { lagRatio: 0.3 }));
    await ctx.play(FadeIn(pa.band, { runTime: 0.7 }));
    await ctx.play(S.pts.E.flash());
  });

  beat('tangent-segs', {
    learn: '$EA$ and $EC$ are pieces of tangents that end at the points of contact: *tangent segments* from E to the sun’s circle. EB and ED go to the moon’s.',
    teach: 'Read the card: Tangent segment.',
    ask: 'What is a tangent segment? Name the tangent segments from E.',
    answer: 'A piece of a tangent line with the point of contact as one end. EA and EC are tangent segments from E to the sun’s circle; EB and ED play the same part for the moon’s circle.',
  }, async (ctx) => {
    ctx.say();
    const P = S.pts;
    await ctx.play(LaggedStart(['A', 'C', 'B', 'D'].map((n) => P[n].show(0.4)), { lagRatio: 0.3 }));
    S.segEA = segMob(ECG.E, ECG.A, K.teal, 3, 8);
    S.segEC = segMob(ECG.E, ECG.C, K.teal, 3, 8);
    await ctx.play(AnimGroup([Create(S.segEA, { runTime: 0.9 }), Create(S.segEC, { runTime: 0.9 })]));
    await ctx.play(AnimGroup([segFlash(ECG.E, ECG.B, K.teal, 0.8, 8), segFlash(ECG.E, ECG.D, K.teal, 0.8, 8)]));
    S.card = await showCard(ctx, CARDS.seg, EC.BOX);
  });

  const HOOK_ITEMS = [{ id: 'always', text: 'Equal, wherever the point is' }, { id: 'sym', text: 'Equal only when lined up like this' }, { id: 'never', text: 'Usually not equal' }];
  const hookOptions = (ctx) => options(ctx, HOOK_ITEMS, { layout: ctx.narrow ? 'column' : 'auto' });
  beat('eclipse-guess', {
    learn: '$EA$ and $EC$ look equal here. Guess: from any point outside a circle, are the two tangent segments always equal? We’ll check at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'From a point outside a circle, are the two tangent segments to the circle always equal, equal only in a lined-up picture like this one, or usually not equal?',
    answer: 'Held until the end of the lesson: always equal, wherever the point is (the Tangent Segments Theorem).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard()]));
    const w = (S.opts = hookOptions(ctx));
    await ctx.play(cam(ctx, EC.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    S.pick = await ctx.ask(w, { default: 'always' });
    say(ctx, 'Saved. Your guess waits in its box while we look at one circle and one point outside it.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== one circle, one outside point
  const ONE = WD.ONE;
  // P: the handle while dragged, else the fixed start; A and B where the tangents from P touch
  const Pf = () => (S.hP ? S.hP.p() : S.P0 || ONE.P);
  const tp = (k) => () => { const t = FIG.tangentPoints(O, ONE.R, Pf()); return t ? t[k] : polar(O, ONE.R, k ? -60 : 60); };
  const Af = tp(0), Bf = tp(1);

  beat('simplest', {
    learn: 'Here is circle O and a point P outside it, an *external point*. From P, tangents touch at A and B: tangent segments $PA$ and $PB$.',
    teach: 'Look at the two tangent segments.',
    ask: 'From an external point P, how many tangents touch circle O, and what are the tangent segments?',
    answer: 'Two tangents, touching at A and at B. The tangent segments are PA and PB, each running from P to a point of contact.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, ONE.BOX);
    S.P0 = ONE.P;
    S.circ = CH12.circle(ctx.scene, { r: ONE.R, width: lw(ctx) });
    await ctx.play(S.circ.show({ runTime: 0.9 }));
    S.pP = ptMob(ctx, Pf, 'P');
    await ctx.play(S.pP.show());
    // the two tangent lines, run on a little past their points of contact
    const past = (a) => () => { const p = Pf(), q = a(), d = dist(p, q); return [q[0] + (q[0] - p[0]) / d * 1.1, q[1] + (q[1] - p[1]) / d * 1.1]; };
    S.tLines = [segMob(Pf, past(Af), K.text, 1.5, 7), segMob(Pf, past(Bf), K.text, 1.5, 7)];
    await ctx.play(AnimGroup(S.tLines.map((m) => Create(m, { runTime: 0.9 }))));
    S.pA = ptMob(ctx, Af, 'A'); S.pB = ptMob(ctx, Bf, 'B');
    await ctx.play(AnimGroup([S.pA.show(), S.pB.show()]));
    S.PA = segMob(Pf, Af, K.teal, 3, 9); S.PB = segMob(Pf, Bf, K.teal, 3, 9);
    await ctx.play(AnimGroup([Create(S.PA, { runTime: 0.8 }), Create(S.PB, { runTime: 0.8 })]));
  });

  beat('tseg-need', {
    learn: 'To prove $PA = PB$, we could show they’re matching sides of congruent triangles. But $PA$ and $PB$ aren’t sides of any triangles yet.',
    teach: 'Look at PA and PB.',
    ask: 'How have we usually proved two segments equal, and what is missing here?',
    answer: 'By showing they are corresponding sides of congruent triangles. Here PA and PB are not yet sides of any triangles, so we must draw some.',
  }, async (ctx) => {
    ctx.say();
    S.q = gnote(ctx, '?', [3.0, 0], { size: ctx.narrow ? 20 : 24 });
    await ctx.play(Write(S.q, { runTime: 0.5 }));
    await ctx.play(AnimGroup([segFlash(Pf, Af, K.teal, 0.9, 7), segFlash(Pf, Bf, K.teal, 0.9, 7)]));
  });

  beat('tseg-idea', {
    learn: 'Idea: what do we already know about a tangent where it touches the circle? Think back to the lesson on tangents.',
    teach: 'Think: what is true at a point of contact?',
    ask: 'What do we know about a tangent at its point of contact that could give us triangles?',
    answer: 'A radius to a point of contact meets the tangent there at a right angle (the Tangent Radius Theorem). Radii OA and OB, with PO, make two right triangles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.q], 0.4));
    S.q = null;
    await ctx.play(LaggedStart([S.pA.flash(), S.pB.flash()], { lagRatio: 0.4 }));
    await ctx.wait(1);
  });

  beat('tseg-radii', {
    learn: 'The radius! Radii $OA$ and $OB$ meet the tangents at right angles, by the Tangent Radius Theorem. Then PO closes two triangles.',
    teach: 'Watch the radii and PO draw on.',
    ask: 'Why are the angles at A and at B right angles?',
    answer: 'A tangent meets the radius to its point of contact at a right angle (the Tangent Radius Theorem); OA goes to A and OB goes to B.',
  }, async (ctx) => {
    ctx.say();
    S.OA = segMob(O, Af, K.gold, 3, 10); S.OB = segMob(O, Bf, K.gold, 3, 10);
    await ctx.play(AnimGroup([Create(S.OA, { runTime: 0.8 }), Create(S.OB, { runTime: 0.8 })]));
    S.rA = rightMark(ctx, Af, O, Pf); S.rB = rightMark(ctx, Bf, O, Pf);
    await ctx.play(AnimGroup([S.rA.show(), S.rB.show()]));
    S.PO = segMob(Pf, O, K.text, 2, 8);
    await ctx.play(Create(S.PO, { runTime: 0.8 }));
  });

  const HL_SAY = {
    hl: 'HL: the hypotenuse and a leg of one right triangle equal the hypotenuse and a leg of the other. So they’re congruent.',
    sas: 'S.A.S. needs the angle between the two sides, and the right angle isn’t between $OA$ and PO. A hypotenuse and a leg match: it’s HL.',
    aa: 'A.A. gives the same shape, not the same size, so it proves similar, not congruent. A hypotenuse and a leg match: it’s HL.',
  };
  beat('hl-guess', {
    learn: '△PAO and △PBO are right triangles with equal legs $OA$ and $OB$ (radii) and the same hypotenuse PO. What proves them congruent?',
    teach: 'Tap one of the three boxes below.',
    ask: '△PAO and △PBO are right triangles with equal legs OA and OB and the same hypotenuse PO. Which theorem proves them congruent: HL, S.A.S. or A.A.?',
    answer: 'HL: two right triangles with equal hypotenuses and one pair of equal legs are congruent. (S.A.S. would need the angle between the two sides; A.A. only proves similarity.)',
  }, async (ctx) => {
    ctx.say();
    S.fills = [fillMob([Pf, Af, O]), fillMob([Pf, Bf, O])];
    await ctx.play(AnimGroup(S.fills.map((m) => FadeIn(m, { runTime: 0.6 }))));
    S.tkO = [ticks(ctx, O, Af, 1), ticks(ctx, O, Bf, 1)];
    await ctx.play(AnimGroup(S.tkO.map((t) => t.show())));
    await ctx.play(segFlash(Pf, O, K.text, 0.8, 7));
    const w = (S.opts = options(ctx, [{ id: 'hl', text: 'HL' }, { id: 'sas', text: 'S.A.S.' }, { id: 'aa', text: 'A.A.' }], { layout: 'row' }));
    await ctx.play(cam(ctx, ONE.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'hl' });
    say(ctx, HL_SAY[g] || HL_SAY.hl, 'HL: hypotenuse PO and legs OA, OB.');
    await ctx.play(w.reveal('hl'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('tseg-do', {
    learn: 'So △PAO ≅ △PBO, and matching sides of congruent triangles are equal: $PA = PB$. Two ticks on each show it.',
    teach: 'Watch the ticks land on PA and PB.',
    ask: 'Once △PAO ≅ △PBO, why is PA = PB?',
    answer: 'PA and PB are corresponding sides of the congruent triangles, so they are equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), cam(ctx, ONE.BOX, {}, 0.7)]));
    await ctx.play(AnimGroup(S.fills.map((m) => Indicate(m, { scale: 1.04, runTime: 0.8 }))));
    S.tkP = [ticks(ctx, Pf, Af, 2), ticks(ctx, Pf, Bf, 2)];
    await ctx.play(AnimGroup(S.tkP.map((t) => t.show())));
  });

  beat('tseg-card', {
    learn: 'That’s the Tangent Segments Theorem: from a point outside a circle, the two tangent segments to the circle are equal.',
    teach: 'Read the theorem card.',
    ask: 'What does the Tangent Segments Theorem say?',
    answer: 'From a point outside a circle, the two tangent segments to the circle have equal lengths.',
  }, async (ctx) => {
    ctx.say();
    S.card = await showCard(ctx, CARDS.thm, ONE.BOX);
  });

  beat('drag-p', {
    learn: 'Does it hold wherever P is? Drag the white dot P to three spots outside the circle, near and far, and watch $PA$ and $PB$.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'As P moves anywhere outside the circle, how do PA and PB compare?',
    answer: 'They change as P moves, but they always match: the proof used nothing about where P is.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim([S.fills, S.tkO.map((t) => t.mobs), S.tkP.map((t) => t.mobs), S.PO, S.OA, S.OB, S.rA, S.rB, S.tLines], 0.5)]));
    kill(S.fills, S.PO, S.OA, S.OB, S.tLines);
    S.fills = S.PO = S.OA = S.OB = S.tLines = null;
    const proj = CH12.outDisk(O, ONE.R, { margin: ONE.MARGIN, box: ONE.DRAG, snap: 0.05 });
    kill(S.pP.dot);
    const h = (S.hP = CH12.handle(ctx.scene, ONE.P, { id: 'P', label: '', project: proj }));
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'pa', label: 'PA', value: () => dist(Pf(), Af()), dp: 2, color: K.teal },
      { id: 'pb', label: 'PB', value: () => dist(Pf(), Bf()), dp: 2, color: K.teal },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ONE.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, ONE.P, ONE.GAP,
      () => say(ctx, '$PA$ and $PB$ match everywhere: near or far, on any side of the circle. The proof never used where P was.', 'PA = PB every time.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== the tangent at a point of the circle
  const C9 = WD.C9, C9G = FIG.c9();
  beat('c9-need', {
    learn: 'How do we draw a tangent? Start with a point P on the circle. We need the one line through P that touches the circle only there.',
    teach: 'Look at the point P on the circle.',
    ask: 'What are we trying to construct?',
    answer: 'The tangent to circle O at a given point P of the circle: the line through P that meets the circle only at P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideRead()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, C9.BOX);
    S.circ = CH12.circle(ctx.scene, { r: C9.R, width: lw(ctx) });
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    S.pP = ptMob(ctx, C9G.P, 'P', { dir: 15 });
    await ctx.play(S.pP.show());
    // a gray trial line through P, turning: which way does the tangent go?
    S.h9 = 95;
    const dir = () => [C9G.P[0] + Math.cos(S.h9 * RAD), C9G.P[1] + Math.sin(S.h9 * RAD)];
    S.trial = lineMob(C9G.P, dir, [-2.6, -0.2, 4.0, 3.3], K.muted, 1.5, 7, '6 5');
    S.trialQ = gnote(ctx, '?', () => polar(C9G.P, 1.3, S.h9 + 180 + 12), { size: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([Create(S.trial, { runTime: 0.7 }), FadeIn(S.trialQ, { runTime: 0.5 })]));
    await ctx.play(tweenS('h9', 160, 1.2));
    await ctx.play(tweenS('h9', 112, 1.0));
  });

  beat('c9-idea', {
    learn: 'Idea: we know what angle a tangent makes with the radius to its point of contact. What if we draw radius $OP$ and build that angle at P?',
    teach: 'Watch radius OP extend past P.',
    ask: 'What angle does a tangent make with the radius to its point of contact, and how could that help us draw it?',
    answer: 'A right angle. So draw radius OP and build a right angle at P: the line perpendicular to OP at P.',
  }, async (ctx) => {
    ctx.tint([['OP', K.gold, 'tex']]);
    ctx.say();
    S.OP = segMob(O, C9G.P, K.gold, 3, 10);
    await ctx.play(Create(S.OP, { runTime: 0.8 }));
    S.OPx = segMob(C9G.P, polar(O, 3.1, C9.DEG), K.muted, 1.5, 7, '6 5');
    await ctx.play(Create(S.OPx, { runTime: 0.6 }));
    await ctx.wait(0.8);
    S.ghost = rightMark(ctx, C9G.P, O, C9G.X1, K.muted, { rpx: ctx.narrow ? 14 : 16 });
    await ctx.play(S.ghost.show());
  });

  beat('c9-why', {
    learn: 'By the Converse of the Tangent Radius Theorem, a line that meets radius $OP$ at 90° at its outer end P is the tangent.',
    teach: 'Look at the right angle at P.',
    ask: 'Why is the line perpendicular to OP at P a tangent?',
    answer: 'A line at right angles to a radius, through the radius’s end on the circle, meets the circle only there (the Converse of the Tangent Radius Theorem).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.trial, S.trialQ], 0.4));
    kill(S.trial, S.trialQ); S.trial = S.trialQ = null;
    await ctx.play(S.ghost.flash());
  });

  beat('c9-do', {
    learn: 'The compass builds that perpendicular the way we built perpendiculars in the constructions lessons.',
    teach: 'Watch the compass build the tangent.',
    ask: 'How do we construct the perpendicular to OP at P?',
    answer: 'As any perpendicular at a point of a line: mark two points of line OP equally far from P, swing equal arcs from them, and join P to where the arcs cross.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.ghost], 0.4));
    const cp = (S.comp = CH6.compass(ctx.scene, { color: K.muted }));
    // two points on line OP, equally far from P
    await ctx.play(cp.arc(C9G.P, C9.MARK, C9.DEG - 14, C9.DEG + 14, { runTime: 0.8 }));
    await ctx.play(cp.arc(C9G.P, C9.MARK, C9.DEG + 166, C9.DEG + 194, { runTime: 0.8 }));
    // equal arcs from each that cross on both sides of the line
    for (const Q of [C9G.Q1, C9G.Q2]) {
      const a = degOf(C9G.X1, Q), b = degOf(C9G.X2, Q);
      await ctx.play(cp.arc(Q, C9.SWING, a - 12, a + 12, { runTime: 0.6 }));
      await ctx.play(cp.arc(Q, C9.SWING, b - 12, b + 12, { runTime: 0.6 }));
    }
    const se = cp.straightedge(C9G.X1, C9G.X2, { box: [-2.6, -0.6, 4.0, 3.3], color: K.teal });
    S.tan9 = se.line;
    await ctx.play(se.anim);
    S.r9 = rightMark(ctx, C9G.P, O, C9G.X1, K.text, { rpx: ctx.narrow ? 14 : 16 });
    await ctx.play(S.r9.show());
  });

  // ================================================================== the tangents from an outside point
  const C10 = WD.C10;
  const P10 = () => (S.hP ? S.hP.p() : C10.P);
  const g10 = () => FIG.c10(P10());
  const A10 = () => g10().A, B10 = () => g10().B, M10 = () => g10().M;
  beat('c10-need', {
    learn: 'Harder: tangents from P outside. Where one touches, at A, the Tangent Radius Theorem makes ∠OAP right. Where are such points?',
    teach: 'Look at P and the circle.',
    ask: 'What must be true at a point A where a tangent from P touches circle O?',
    answer: 'By the Tangent Radius Theorem the radius OA is perpendicular to the tangent there, so ∠OAP = 90°. We must find the points of the circle where that happens.',
  }, async (ctx) => {
    ctx.tint([['OP', null]]);
    ctx.say();
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, C10.BOX);
    S.circ = CH12.circle(ctx.scene, { r: C10.R, width: lw(ctx) });
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    S.pP = ptMob(ctx, P10, 'P');
    await ctx.play(S.pP.show());
    // a gray trial point A on the circle, with its angle OAP: not right yet
    S.tr = polar(O, C10.R, 80);
    const tA = ptMob(ctx, S.tr, 'A', { color: K.muted, r: 4, z: 12 });
    const legs = [segMob(O, S.tr, K.muted, 1.5, 7), segMob(S.tr, P10, K.muted, 1.5, 7)];
    S.trial = [...legs, ...tA.mobs];
    await ctx.play(AnimGroup([...legs.map((m) => Create(m, { runTime: 0.7 })), tA.show(0.5)]));
    S.trialA = angMark(ctx, S.tr, O, P10, { color: K.muted, width: 2, label: '?', rpx: ctx.narrow ? 22 : 26, labelColor: K.muted });
    await ctx.play(S.trialA.show());
  });

  const C10_SAY = {
    semi: 'Yes: by the Semicircle Corollary, every point of the circle with diameter OP sees O and P at a right angle.',
    perp: 'On the bisector the angle changes from point to point. The Semicircle Corollary says: the circle with diameter OP.',
    line: 'On line OP the angle is flat or zero, never right. The Semicircle Corollary says: the circle with diameter OP.',
  };
  beat('c10-guess', {
    learn: 'Here is segment OP. Which curve passes through every point A where ∠OAP = 90°? Think back to inscribed angles.',
    teach: 'Tap one of the three boxes below.',
    ask: 'With O and P fixed, which curve passes through every point A where ∠OAP = 90°: the circle with diameter OP, OP’s perpendicular bisector, or the line OP?',
    answer: 'The circle with diameter OP: by the Semicircle Corollary, an inscribed angle whose sides pass through a diameter’s ends is 90°, so every point of that circle (except O and P) makes ∠OAP = 90°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.trial, S.trialA], 0.4));
    kill(S.trial); S.trial = null;
    S.OP = segMob(O, P10, K.text, 2, 8);
    await ctx.play(Create(S.OP, { runTime: 0.8 }));
    const w = (S.opts = options(ctx, [{ id: 'semi', text: 'The circle with diameter OP' }, { id: 'perp', text: 'OP’s perpendicular bisector' }, { id: 'line', text: 'The line OP itself' }], { layout: ctx.narrow ? 'column' : 'auto' }));
    await ctx.play(cam(ctx, C10.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'semi' });
    say(ctx, C10_SAY[g] || C10_SAY.semi, 'The circle with diameter OP.');
    await ctx.play(w.reveal('semi'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('c10-mid', {
    learn: 'That circle’s center is the midpoint of its diameter OP. So bisect OP with the compass to find the midpoint, M.',
    teach: 'Watch the compass bisect OP.',
    ask: 'Where is the center of the circle with diameter OP, and how do we find it?',
    answer: 'At the midpoint M of OP, since the center of a circle is the midpoint of every diameter. Bisect OP with the compass: equal arcs from O and from P cross above and below OP, and the line through the crossings cuts OP at M.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), cam(ctx, C10.BOX, {}, 0.7)]));
    const G0 = g10(), cp = (S.comp = CH6.compass(ctx.scene, { color: K.muted }));
    for (const c of [O, C10.P]) {
      const a = degOf(G0.X1, c), b = degOf(G0.X2, c);
      await ctx.play(cp.arc(c, C10.SWING, a - 13, a + 13, { runTime: 0.6 }));
      await ctx.play(cp.arc(c, C10.SWING, b - 13, b + 13, { runTime: 0.6 }));
    }
    const se = cp.straightedge(G0.X1, G0.X2, { span: [-0.4, 0.4 + dist(G0.X1, G0.X2)], color: K.muted, arrows: false });
    await ctx.play(se.anim);
    // M's name sits below OP, clear of OP and of the gray bisector: on P's side on wide screens; on phones, where PB runs
    // close under M, just inside circle O
    const mTurn = ctx.narrow ? -150 : -35;
    S.pM = ptMob(ctx, M10, 'M', { dir: () => degOf(M10(), O) + mTurn, r: 4, gap: ctx.narrow ? 22 : 28 });
    await ctx.play(S.pM.show());
  });

  beat('c10-do', {
    learn: 'Now draw a *helper circle* centered at M through O and P. It crosses circle O at two points, A and B.',
    teach: 'Watch the helper circle find A and B.',
    ask: 'How do we construct the points where the tangents from P touch circle O?',
    answer: 'Draw the helper circle with center M through O and P (its diameter is OP); the two points where it crosses circle O are the points of contact A and B.',
  }, async (ctx) => {
    ctx.say();
    S.helper = CH12.circle(ctx.scene, { c: M10, r: () => g10().r, color: K.muted, width: 1.5, center: false });
    await ctx.play(S.helper.show({ runTime: 1.2 }));
    S.pA = ptMob(ctx, A10, 'A'); S.pB = ptMob(ctx, B10, 'B');
    await ctx.play(LaggedStart([S.pA.show(), S.pB.show()], { lagRatio: 0.4 }));
  });

  beat('c10-join', {
    learn: 'Join P to A and to B. Are $PA$ and $PB$ really tangents? Each angle at A and B must be right.',
    teach: 'Watch PA and PB draw on.',
    ask: 'After finding A and B, what do we draw, and what must we check?',
    answer: 'Draw PA and PB. They are tangents only if ∠OAP and ∠OBP are right angles, which the next step checks.',
  }, async (ctx) => {
    ctx.say();
    S.PA = segMob(P10, A10, K.teal, 3, 9); S.PB = segMob(P10, B10, K.teal, 3, 9);
    await ctx.play(AnimGroup([Create(S.PA, { runTime: 0.8 }), Create(S.PB, { runTime: 0.8 })]));
  });

  beat('c10-why', {
    learn: 'Draw radii $OA$ and $OB$. ∠OAP and ∠OBP are inscribed in semicircles of the helper circle, so they’re right angles (Semicircle Corollary).',
    teach: 'Look at the right angles at A and B.',
    ask: 'Why are ∠OAP and ∠OBP right angles, and why does that make PA and PB tangents?',
    answer: 'Each is inscribed in a semicircle of the helper circle, whose diameter is OP, so each is 90° (Semicircle Corollary). So PA ⊥ OA and PB ⊥ OB at the radii’s outer ends, and by the Converse of the Tangent Radius Theorem PA and PB are tangents.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.comp.mobs, 0.5));
    S.OA = segMob(O, A10, K.gold, 3, 10); S.OB = segMob(O, B10, K.gold, 3, 10);
    await ctx.play(AnimGroup([Create(S.OA, { runTime: 0.8 }), Create(S.OB, { runTime: 0.8 })]));
    S.rA = rightMark(ctx, A10, O, P10); S.rB = rightMark(ctx, B10, O, P10);
    await ctx.play(AnimGroup([S.rA.show(), S.rB.show()]));
    // the two halves of the helper circle, from O to P through A and through B
    const half = (s) => { const G0 = g10(), a = degOf(O, G0.M); return new PathMob(FIG.arcPts(G0.M, G0.r, a, a - s * 180, 3), { stroke: K.text, width: 3 }); };
    await ctx.play(AnimGroup([ShowPassingFlash(half(1), { color: K.text, strokeWidth: 5, runTime: 1, width: 0.5 }), S.rA.flash()]));
    await ctx.play(AnimGroup([ShowPassingFlash(half(-1), { color: K.text, strokeWidth: 5, runTime: 1, width: 0.5 }), S.rB.flash()]));
  });

  beat('c10-tangent', {
    learn: '$PA$ and $PB$ each meet a radius at a right angle at its outer end, so by the Converse of the Tangent Radius Theorem they’re tangents.',
    teach: 'Look at the finished tangents from P.',
    ask: 'Which theorem makes PA and PB tangents once the angles at A and B are right?',
    answer: 'The Converse of the Tangent Radius Theorem: a line at right angles to a radius, through the radius’s end on the circle, is a tangent.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([segFlash(P10, A10, K.teal, 0.9, 7), segFlash(P10, B10, K.teal, 0.9, 7)]));
    await ctx.play(AnimGroup([S.rA.flash(), S.rB.flash()]));
  });

  beat('c10-drag', {
    learn: 'Drag the white dot P to three spots. M and the helper circle follow, and it always crosses circle O right where the tangents touch.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'Does the construction work wherever P is outside the circle?',
    answer: 'Yes: the circle with diameter OP always crosses circle O at the two points of contact, and the angles there stay right.',
  }, async (ctx) => {
    ctx.say();
    // P stays 2.6 to 4.4 from O with |y| <= 2.4, so the helper circle stays on screen
    const snap = (v) => Math.round(v / 0.05) * 0.05;
    const proj = Object.assign((p) => FIG.c10Clamp([snap(p[0]), snap(p[1])]), { kind: 'outdisk', away: (p) => degOf(p, O), snapWorld: () => 0.05 });
    kill(S.pP.dot);
    const h = (S.hP = CH12.handle(ctx.scene, C10.P, { id: 'P', label: '', project: proj }));
    const R = (S.read = CH7.readout(ctx.scene, [counter(ctx)]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, C10.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, C10.P, ONE.GAP,
      () => say(ctx, 'Wherever P is, the circle with diameter OP finds both points of contact, and the construction gives both tangents.', 'It works wherever P is.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== the two meanings of "tangent"
  const TW = WD.TWO;
  const Y = [0, 0], Ept = [TW.U, 0];
  const Nf = () => (S.hN ? S.hN.p() : TW.N0);
  beat('two-meanings', {
    learn: 'The word *tangent* has two meanings: a line touching a circle once, and a ratio of two legs in a right triangle. Here is where they meet.',
    teach: 'Look at circle Y and triangle YEN.',
    ask: 'What two things does the word tangent name?',
    answer: 'A line in a circle’s plane that touches the circle at exactly one point, and, in a right triangle, the ratio of the leg opposite an acute angle to the leg beside it.',
  }, async (ctx) => {
    ctx.tint([['EN', K.teal, 'tex'], ['YE', K.gold, 'tex'], ['\\tan Y', K.lav, 'tex'], ['\\angle Y', K.lav, 'tex'], ['\\measuredangle Y', K.lav, 'tex']]);
    ctx.say();
    await ctx.play(group([hideRead()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, TW.BOX);
    S.circ = CH12.circle(ctx.scene, { r: TW.U, width: lw(ctx), center: 'Y', centerDir: 200 });
    await ctx.play(S.circ.show({ runTime: 0.9 }));
    S.YE = segMob(Y, Ept, K.gold, 3, 10);
    await ctx.play(Create(S.YE, { runTime: 0.7 }));
    S.one = glabel(ctx, gd('1'), [TW.U / 2, -0.42], { color: K.gold });
    S.pE = ptMob(ctx, Ept, 'E', { dir: -45 });
    S.pN = ptMob(ctx, Nf, 'N', { dir: 0 });
    await ctx.play(AnimGroup([Write(S.one, { runTime: 0.5 }), S.pE.show(), S.pN.show()]));
    S.EN = segMob(Ept, Nf, K.text, 2, 9); S.YN = segMob(Y, Nf, K.text, 2, 8);
    await ctx.play(AnimGroup([Create(S.EN, { runTime: 0.7 }), Create(S.YN, { runTime: 0.7 })]));
    S.rE = rightMark(ctx, Ept, Y, Nf);
    await ctx.play(S.rE.show());
  });

  beat('en-tangent', {
    learn: '$EN$ meets the radius $YE = 1$ at 90° at E, on the circle. By the Converse of the Tangent Radius Theorem, it lies on a tangent.',
    teach: 'Watch the tangent at E draw on.',
    ask: 'Why does EN lie on a tangent to circle Y?',
    answer: 'EN is perpendicular to the radius YE at E, the radius’s outer end, so by the Converse of the Tangent Radius Theorem the line EN is tangent to circle Y.',
  }, async (ctx) => {
    ctx.say();
    S.tanLine = new PathMob([[TW.U, -2.6], [TW.U, 3.0]], { stroke: K.teal, width: 1.6, z: 7 });
    await ctx.play(Create(S.tanLine, { runTime: 0.9 }));
    S.ENt = segMob(Ept, Nf, K.teal, 3.5, 10);
    await ctx.play(Create(S.ENt, { runTime: 0.6 }));
    await ctx.play(segFlash(Ept, Nf, K.teal, 0.8, 7));
  });

  const TAN_SAY = {
    en: 'Yes: the leg opposite $\\angle Y$ is EN and the leg beside it is $YE = 1$, so $\\tan Y$ = EN ÷ 1 = EN.',
    yn: 'YN is the hypotenuse; the tangent ratio uses the two legs. Opposite over adjacent is EN ÷ 1, which is just EN.',
    one: 'Only $YE$ is 1, and it’s the leg beside $\\angle Y$. Opposite over adjacent is EN ÷ 1, which is just EN.',
  };
  beat('tan-guess', {
    learn: 'The tangent ratio of $\\angle Y$ is the leg opposite it over the leg beside it. With $YE = 1$, which length equals $\\tan Y$?',
    teach: 'Tap one of the three boxes below.',
    ask: 'In right △YEN with YE = 1, which length equals tan Y: EN, YN, or is it always 1?',
    answer: 'EN: tan Y = opposite ÷ adjacent = EN ÷ YE = EN ÷ 1 = EN.',
  }, async (ctx) => {
    ctx.say();
    S.angY = angMark(ctx, Y, Ept, Nf, { rpx: ctx.narrow ? 30 : 36 });
    await ctx.play(S.angY.show());
    const w = (S.opts = options(ctx, [{ id: 'en', text: 'The length EN' }, { id: 'yn', text: 'The length YN' }, { id: 'one', text: 'Always 1' }], { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, TW.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'en' });
    say(ctx, TAN_SAY[g] || TAN_SAY.en, 'tan Y is the length EN.');
    await ctx.play(w.reveal('en'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('tan-tmt', {
    learn: 'Put in $YE = 1$: dividing by 1 changes nothing. So $\\tan Y$ is just the tangent segment’s length.',
    teach: 'Watch 1 fly in from the radius.',
    ask: 'What does tan Y = EN ÷ YE become when YE = 1, and what does that link?',
    answer: 'tan Y = EN ÷ 1 = EN. On a circle of radius 1, the tangent ratio of the central angle equals the length of the tangent segment EN: the two meanings of tangent meet.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 2 }));
    await ctx.play(cam(ctx, TW.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add('\\tan Y = \\frac{EN}{YE}', { id: 't' }).anim);
    await ctx.wait(0.4);
    await ctx.play(Q.replace('t', `\\tan Y = \\frac{EN}{${gd('1')}}`, { extra: [S.one], key: [['YE', null]], runTime: 1.3 }));
    await ctx.play(Q.append('t', '= EN', { runTime: 0.8 }));
  });

  beat('tan-drag', {
    learn: 'Slide the white dot N up and down the tangent to three heights. Watch $EN$ and the tangent of $\\angle Y$.',
    teach: 'Drag the white dot N to 3 heights.',
    ask: 'As N slides along the tangent, how do EN and tan ∡Y compare?',
    answer: 'They change together and always match: on a circle of radius 1, tan Y is the length EN at every angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideEqs()]));
    const proj = CH12.onSegment(TW.LO, TW.HI, { snapT: TW.STEP });
    kill(S.pN.dot);
    const h = (S.hN = CH12.handle(ctx.scene, TW.N0, { id: 'N', label: '', project: proj }));
    const two = () => FIG.two(Nf());
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'deg', label: '\\measuredangle Y', value: () => two().deg, unit: '°', dp: 0, color: K.lav },
      { id: 'en', label: 'EN', value: () => two().en, dp: 3, color: K.teal },
      { id: 'tan', label: '\\tan Y', value: () => Math.tan(two().deg * RAD), dp: 3, color: K.lav },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, TW.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, TW.N0, 0.3,
      () => say(ctx, '$EN$ and $\\tan Y$ match at every angle. When the radius is 1, the tangent ratio is a length on a tangent line.', 'EN = tan Y every time.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== your turn: a third tangent cuts off △ABC
  const YT = WD.YT, YTP = FIG.yt();
  // F (and with it B, C and the third tangent) can slide along the near arc: S.fdeg, FDEG when unset
  const ytG = () => FIG.yt(S.fdeg ?? YT.FDEG);
  const Bq = () => ytG().B, Cq = () => ytG().C, Fq = () => ytG().F;
  const ytLabel = (ctx, s, p, q, side) => {
    const m = FIG.mid(p, q), d = dist(p, q), n = [-(q[1] - p[1]) / d * side, (q[0] - p[0]) / d * side];
    return glabel(ctx, tl(s), [m[0] + n[0] * 0.38, m[1] + n[1] * 0.38], { color: K.teal, size: ctx.narrow ? 16 : 18 });
  };
  const YT_SAY = {
    p16: 'Yes, 16, wherever BC touches. Tangent segments let the sides trade lengths. Here’s how.',
    pcant: 'It seems we need to know where B and C are, but we don’t: equal tangent segments let the sides trade lengths. Here’s how.',
    p24: '24 counts an 8 three times, as if BC were 8 too. Tangent segments trade lengths so the 8s are used just twice. Here’s how.',
  };
  beat('your-turn', {
    learn: 'Your turn. $AD$ and $AE$ are tangent segments, each 8 long. BC touches the circle at F. What is the perimeter of △ABC?',
    teach: 'Tap 16, 24 or “It can’t be found” below.',
    ask: 'AD and AE are tangent segments of length 8; BC touches the circle at F, with B on AD and C on AE. What is the perimeter of △ABC?',
    answer: '16. BF = BD and FC = CE (tangent segments from B and from C), so AB + BC + CA = AB + BD + CE + CA = AD + AE = 8 + 8 = 16, wherever F is.',
  }, async (ctx) => {
    ctx.tint([['EN', null], ['YE', null], ['\\tan Y', null], ['\\angle Y', null], ['\\measuredangle Y', null],
      ['AD', K.teal, 'tex'], ['AE', K.teal, 'tex'], ['perimeter', K.lav, 'text'], ['p', K.lav, 'tex']]);
    ctx.say();
    await ctx.play(group([hideRead()]));
    await wipe(ctx, 0.6);
    keepPick();
    const w = (S.opts = options(ctx, [{ id: 'p16', text: '16' }, { id: 'p24', text: '24' }, { id: 'pcant', text: 'It can’t be found' }], { layout: 'row', markWrong: true }));
    camNow(ctx, YT.BOX, w.inset());
    S.circ = CH12.circle(ctx.scene, { c: YT.C, r: YT.R, width: lw(ctx), center: false });
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    const P = YTP;
    S.tri = fillMob([P.A, Bq, Cq], K.lav, 0.22, 3);
    S.yAD = segMob(P.A, P.D, K.teal, 2.5, 9); S.yAE = segMob(P.A, P.E, K.teal, 2.5, 9);
    await ctx.play(AnimGroup([Create(S.yAD, { runTime: 0.8 }), Create(S.yAE, { runTime: 0.8 })]));
    S.ytPts = {
      A: ptMob(ctx, P.A, 'A', { dir: 180 }), D: ptMob(ctx, P.D, 'D', { dir: 80 }), E: ptMob(ctx, P.E, 'E', { dir: -80 }),
      B: ptMob(ctx, Bq, 'B', { dir: 110 }), C: ptMob(ctx, Cq, 'C', { dir: -65 }), F: ptMob(ctx, Fq, 'F', { dir: -5, gap: 13 }),
    };
    await ctx.play(LaggedStart(['A', 'D', 'E'].map((n) => S.ytPts[n].show(0.4)), { lagRatio: 0.3 }));
    S.eight = [ytLabel(ctx, '8', P.A, P.D, 1), ytLabel(ctx, '8', P.A, P.E, -1)];
    await ctx.play(AnimGroup(S.eight.map((m) => Write(m, { runTime: 0.5 }))));
    // the third tangent, run a little past B and C (it follows F when F slides)
    const ext = (p, q, k) => [p[0] + (p[0] - q[0]) * k, p[1] + (p[1] - q[1]) * k];
    const bcEnds = () => { const b = Bq(), c = Cq(); return [ext(b, c, 0.25), ext(c, b, 0.25)]; };
    S.yBC = new PathMob(bcEnds(), { stroke: K.teal, width: 2.5, z: 9 });
    S.yBC.addUpdater((m) => { m.pts = bcEnds(); });
    await ctx.play(Create(S.yBC, { runTime: 0.8 }));
    await ctx.play(LaggedStart(['B', 'C', 'F'].map((n) => S.ytPts[n].show(0.4)), { lagRatio: 0.3 }));
    await ctx.play(FadeIn(S.tri, { runTime: 0.6 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'p16' });
    say(ctx, YT_SAY[pick] || YT_SAY.p16, 'The perimeter is 16.');
    await ctx.play(w.reveal('p16'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'Call the perimeter $p$. Side BC is BF + FC. By the Tangent Segments Theorem BF = BD and FC = CE, so BC becomes BD + CE.',
    teach: 'Watch BC split into BD and CE.',
    ask: 'Why can side BC of the perimeter be replaced by BD + CE?',
    answer: 'BC = BF + FC. BF and BD are tangent segments from B, so BF = BD; FC and CE are tangent segments from C, so FC = CE (Tangent Segments Theorem). So BC = BD + CE.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    const P = YTP;
    S.tkB = [ticks(ctx, Bq, Fq, 1), ticks(ctx, Bq, P.D, 1)];
    S.tkC = [ticks(ctx, Cq, Fq, 2), ticks(ctx, Cq, P.E, 2)];
    await ctx.play(AnimGroup([...S.tkB.map((t) => t.show()), segFlash(P.B, P.F, K.text, 0.8), segFlash(P.B, P.D, K.text, 0.8)]));
    await ctx.play(AnimGroup([...S.tkC.map((t) => t.show()), segFlash(P.C, P.F, K.text, 0.8), segFlash(P.C, P.E, K.text, 0.8)]));
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 3 }));
    await ctx.play(cam(ctx, YT.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add('p = AB + BC + CA', { id: 'p' }).anim);
    await ctx.play(Q.note('BF = BD,\\ \\ FC = CE', { id: 'why', near: 'p' }).anim);
    await ctx.play(Q.replace('p', 'p = AB + BD + CE + CA', { extra: ['why'], key: [['BC', null]], runTime: 1.4 }));
  });

  beat('your-turn-sum', {
    learn: 'Since B lies on $AD$, AB and BD make up all of it. Since C lies on $AE$, CE and CA make up all of it.',
    teach: 'Watch the pieces join into AD and AE.',
    ask: 'Why is AB + BD + CE + CA the same as AD + AE?',
    answer: 'B lies between A and D, so AB + BD = AD; C lies between A and E, so CE + CA = AE (Betweenness of Points).',
  }, async (ctx) => {
    ctx.say();
    const P = YTP, Q = S.eqs;
    await ctx.play(Q.remove('why'));
    await ctx.play(AnimGroup([segFlash(P.A, P.B, K.text, 0.9), segFlash(P.B, P.D, K.text, 0.9)]));
    await ctx.play(AnimGroup([segFlash(P.A, P.C, K.text, 0.9), segFlash(P.C, P.E, K.text, 0.9)]));
    await ctx.play(Q.replace('p', 'p = AD + AE', { runTime: 1.4 }));
  });

  beat('your-turn-16', {
    learn: '$AD$ and $AE$ are each 8, so the perimeter is 8 + 8 = 16. We never needed to know where B and C are: it’s 16 wherever BC touches.',
    teach: 'Watch the 8s fly in, then F slide.',
    ask: 'What is the perimeter of △ABC, and why doesn’t it depend on where BC touches the circle?',
    answer: '8 + 8 = 16. The perimeter always equals AD + AE, whatever the position of F, so B and C never need to be found. As F slides along the near arc, the live perimeter stays 16.00.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.replace('p', `p = ${tl('8')} + ${tl('8')}`, { extra: S.eight, key: [['AD', null], ['AE', null]], runTime: 1.3 }));
    await ctx.play(Q.append('p', '= 16', { runTime: 0.8 }));
    // move it and watch: F slides along the near arc, B, C and the triangle follow, and the live perimeter stays 16
    const perTex = () => `\\text{perimeter} = ${ytG().per.toFixed(2)}`;
    S.perLab = glabel(ctx, perTex(), [-2.2, -1.85], { color: K.lav, size: ctx.narrow ? 15 : 17 });
    S.perLab.addUpdater((m) => m.setContent(perTex()));
    await ctx.play(FadeIn(S.perLab, { runTime: 0.5 }));
    S.fdeg = YT.FDEG;
    await ctx.play(tweenS('fdeg', 130, 1.0));
    await ctx.play(tweenS('fdeg', 230, 2.2));
    await ctx.play(tweenS('fdeg', YT.FDEG, 1.0));
    await ctx.play(Indicate(S.tri, { scale: 1.05, runTime: 0.8 }));
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    always: 'Right: equal for every point outside every circle, by the Tangent Segments Theorem. You saw it as you dragged P around.',
    sym: 'Lining up doesn’t matter: you dragged P all around one circle and $PA = PB$ every time. The theorem holds for any external point.',
    never: 'They’re always equal: you dragged P all around one circle and $PA = PB$ every time. The theorem holds for any external point.',
  };
  beat('eclipse-back', {
    learn: 'Back to the eclipse: $EA = EC$, and EB = ED. By the Tangent Segments Theorem, that holds from any point outside any circle.',
    teach: 'Compare your guess with the readout.',
    ask: 'From E, how do the tangent segments to the sun’s circle compare, and those to the moon’s? (The guess from the start is judged here.)',
    answer: 'EA = EC and EB = ED. By the Tangent Segments Theorem the two tangent segments from any point outside a circle are equal, wherever the point is.',
  }, async (ctx) => {
    ctx.tint([['AD', null], ['AE', null], ['perimeter', null], ['p', null]]);
    ctx.say();
    await ctx.play(group([hideEqs()]));
    await wipe(ctx);
    keepPick();
    const w = (S.opts = hookOptions(ctx));
    w.setDraft(S.pick || 'always');
    w.lock();
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ea', label: 'EA', value: () => dist(ECG.E, ECG.A), dp: 2, color: K.teal },
      { id: 'ec', label: 'EC', value: () => dist(ECG.E, ECG.C), dp: 2, color: K.teal },
      { id: 'eb', label: 'EB', value: () => dist(ECG.E, ECG.B), dp: 2, color: K.teal },
      { id: 'ed', label: 'ED', value: () => dist(ECG.E, ECG.D), dp: 2, color: K.teal },
    ]));
    camNow(ctx, EC.BOX, merge(w.inset(), R.inset()));
    const ms = eclipseNow(ctx);
    await ctx.play(AnimGroup(ms.map((m) => FadeIn(m, { runTime: 0.6 }))));
    S.pts = eclPoints(ctx);
    S.segEA = segMob(ECG.E, ECG.A, K.teal, 3, 8); S.segEC = segMob(ECG.E, ECG.C, K.teal, 3, 8);
    await ctx.play(AnimGroup([...['E', 'A', 'C', 'B', 'D'].map((n) => S.pts[n].show(0.4)), Create(S.segEA, { runTime: 0.7 }), Create(S.segEC, { runTime: 0.7 })]));
    await ctx.play(w.show());
    await ctx.play(R.show());
    // on phones the cone's tip is too small for ticks on EB and ED: the readout shows EB = ED
    S.tk = [ticks(ctx, ECG.A, ECG.B, 1), ticks(ctx, ECG.C, ECG.D, 1), ...(ctx.narrow ? [] : [ticks(ctx, ECG.B, ECG.E, 2), ticks(ctx, ECG.D, ECG.E, 2)])];
    await ctx.play(AnimGroup(S.tk.map((t) => t.show())));
    say(ctx, BACK_SAY[S.pick] || BACK_SAY.always, 'Always equal: EA = EC and EB = ED.');
    await ctx.play(w.reveal('always'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'From a point outside a circle, the two tangent segments are equal.',
    'The tangent at a point P of the circle is the perpendicular to radius OP at P.',
    'From an outside point P, the circle with diameter OP crosses circle O at the points of contact.',
  ];
  beat('takeaway', {
    learn: 'What to keep: two tangent segments from one point are equal, and the right angle at each point of contact is how we construct tangents.',
    teach: 'Read the three rows.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The two tangent segments from an outside point are equal (Tangent Segments Theorem); the tangent at P is the perpendicular to radius OP at P; the tangents from an outside point P touch where the circle with diameter OP crosses circle O.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), hideRead()]));
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: straight tunnels through the earth. When two of them cross, a surprising rule links the four distances from the crossing.',
    teach: 'Next: Chord and Secant Segments',
    ask: 'When two straight tunnels through the earth cross, what might link the four distances from the crossing point?',
    answer: 'The next lesson shows that the two pieces of one tunnel have the same product as the two pieces of the other.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    const earth = ringMob(O, TZ.R, K.muted, 1.5, 5);
    await ctx.play(Create(earth, { runTime: 1 }));
    const la = polar(O, TZ.R, TZ.LA), ny = polar(O, TZ.R, TZ.NY), x1 = polar(O, TZ.R, TZ.X1), x2 = polar(O, TZ.R, TZ.X2);
    const sz = ctx.narrow ? 12 : 14;
    const cities = [new Dot(la, { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 8 }), new Dot(ny, { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 8 }),
      gnote(ctx, 'Los Angeles', [la[0] - 0.15, la[1] + 0.4], { size: sz, align: 'right' }), gnote(ctx, 'New York', [ny[0] + 0.15, ny[1] + 0.4], { size: sz, align: 'left' })];
    await ctx.play(AnimGroup(cities.map((m) => FadeIn(m, { runTime: 0.5 }))));
    const t1 = new PathMob([la, ny], { stroke: K.muted, width: 2, z: 6 });
    await ctx.play(Create(t1, { runTime: 0.9 }));
    const t2 = new PathMob([x1, x2], { stroke: K.muted, width: 2, z: 6 });
    await ctx.play(Create(t2, { runTime: 0.9 }));
    const X = FIG.meet(la, ny, x1, x2);
    const xd = [new Dot(X, { r: 4.5, style: { fill: K.muted, stroke: 'none' }, z: 9 }), new Label(rm('P'), { at: [X[0] + 0.4, X[1] + 0.38], size: ctx.narrow ? 16 : 18, color: K.muted, z: 9 })];
    await ctx.play(AnimGroup(xd.map((m) => FadeIn(m, { runTime: 0.5 }))));
  });

  root.LESSON = { title: 'Tangent Segments', beats,
    tint: [['tangent segment', K.teal, 'text'], ['tangent segments', K.teal, 'text'], ['PA', K.teal, 'tex'], ['PB', K.teal, 'tex'],
      ['EA', K.teal, 'tex'], ['EC', K.teal, 'tex'], ['OA', K.gold, 'tex'], ['OB', K.gold, 'tex'], ['radius', K.gold, 'text'], ['radii', K.gold, 'text']] };
})(window);
