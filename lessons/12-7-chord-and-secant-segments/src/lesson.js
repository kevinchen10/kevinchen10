// "Chord and Secant Segments": the opening quote, then the beats, written for someone meeting these products for the
// first time: every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after
// each reveal, and before each proof a beat on what we need and a question on how to get it. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (tunnels) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.pick and judged near the end (tunnel-back).
// Colors, one per quantity: PA teal, PB pink, PC lavender, PD violet (inside: the four pieces from P; outside: the two
// whole secant segments, drawn as brackets beside their lines, and their outside parts); in the your turn OL, OC, OA, ON
// take the same four colors. Circles, points, chords and inside parts are white; the cities, tunnels, inset, notes and
// arc highlights gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, dist, tc } = FIG;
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
  const tweenS = (key, to, runTime = 1, rateFunc) => {
    let from = null;
    return new Anim({ runTime, rateFunc }, { begin: () => { from = S[key]; }, update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  };
  // a passing flash along a world segment
  const segFlash = (p, q, color = K.text, runTime = 0.8, width = 7) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: width, runTime, width: 0.4 });

  // the camera: a world box framed with the given HUD insets
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));

  // a named point: a white dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  // by 12 px plus half the name's size (or by `gap` px times the ui scale; a function `gap` gives screen px itself); with no dir the name sits outward from `from` (default O)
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
        const ux = Math.cos(d * RAD), uy = Math.sin(d * RAD), off = typeof o.gap === 'function' ? o.gap() : (o.gap ?? 10 + 0.42 * size) * ui;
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
  // a live polygon fill through (function) points
  function fillMob(pts, color = K.text, opacity = 0.1, z = 3) {
    const m = new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z, style: { fill: color, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts.map(at0); });
    return m;
  }
  const ringMob = (c, r, color = K.muted, width = 1.5, z = 5, from = 0, to = 360) => new PathMob(FIG.arcPts(c, r, from, to, 3), { closed: to - from >= 360, stroke: color, width, z });
  const angMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'short', color: K.text, rpx: ctx.narrow ? 20 : 26, width: 2, label: '', labelColor: K.muted, size: ctx.narrow ? 15 : 17, right: false, z: 13 }, o));
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color: K.muted, z: 18 }, o));
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }, o));
  // the unit normal on one side of p -> q (side 1: left)
  const normal = (p, q, side) => { const d = dist(p, q) || 1; return [-(q[1] - p[1]) / d * side, (q[0] - p[0]) / d * side]; };
  // a label beside the middle of segment pq, `off` world units out on `side`
  const sideAt = (p, q, side, off) => () => { const a = at0(p), b = at0(q), n = normal(a, b, side), m = FIG.mid(a, b); return [m[0] + n[0] * off, m[1] + n[1] * off]; };
  const sideLabel = (ctx, tex, p, q, side, color, off = 0.34) => glabel(ctx, tex, sideAt(p, q, side, off), { color });
  // a bracket beside segment pq on `side`, `off` world units out, with its ends turned back toward the segment: it marks
  // a whole secant segment whose outside part lies on the same line in another color
  function bracket(p, q, side, color, off = 0.3, tick = 0.14) {
    const pts = () => {
      const a = at0(p), b = at0(q), n = normal(a, b, side), o1 = off - tick;
      return [[a[0] + n[0] * o1, a[1] + n[1] * o1], [a[0] + n[0] * off, a[1] + n[1] * off], [b[0] + n[0] * off, b[1] + n[1] * off], [b[0] + n[0] * o1, b[1] + n[1] * o1]];
    };
    const m = new PathMob(pts(), { stroke: color, width: 2.5, z: 9, join: 'round' });
    m.addUpdater(() => { m.pts = pts(); });
    return m;
  }

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Intersecting Chords Theorem'))), wait]); } catch (e) { /* measure anyway */ }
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

  // ---- KaTeX bits: each length in its color
  const tl = (s) => tc(K.teal, s), pk = (s) => tc(K.pink, s), lv = (s) => tc(K.lav, s), vi = (s) => tc(K.violet, s);
  const TINT4 = (a, b, c, d) => [[a, K.teal, 'tex'], [b, K.pink, 'tex'], [c, K.lav, 'tex'], [d, K.violet, 'tex']];

  // ---- cards (our wording)
  const CARDS = {
    ic: { name: 'The Intersecting Chords Theorem', text: 'When two chords cross inside a circle, the two pieces of one chord have the same product as the two pieces of the other.' },
    seg: { name: 'Secant segment', text: 'A secant segment meets the circle at two points, and only one of them is its endpoint.' },
    ss: { name: 'The Secant Segments Theorem', text: 'For two secant segments from one outside point, each whole segment times its outside part gives the same product.' },
  };

  // ================================================================== the figures: two lines through P
  // Inside: two chords crossing at P in circle O (radius 3). On the earth the same figure is scaled by S.k (WD.K), so the
  // earth's tunnels are these chords; P is the handle S.hP once the learner drags it.
  const CR = WD.CROSS, OU = WD.OUT;
  const kk = () => S.k ?? 1;
  const Rin = () => CR.R * kk();
  const Pin = () => (S.hP ? S.hP.p() : [CR.P[0] * kk(), CR.P[1] * kk()]);
  let lastIn = FIG.four(CR.P, CR.H1, CR.H2, CR.R);
  const gIn = () => { const g = FIG.four(Pin(), CR.H1, CR.H2, Rin()); if (g) lastIn = g; return lastIn; };
  const IN = { P: Pin, A: () => gIn().A, B: () => gIn().B, C: () => gIn().C, D: () => gIn().D, g: gIn };
  // Outside: two secant segments from P outside the same circle; P is the handle S.hQ once dragged
  const Pout = () => (S.hQ ? S.hQ.p() : OU.P);
  let lastOut = FIG.four(OU.P, OU.H1, OU.H2, OU.R);
  const gOut = () => { const g = FIG.four(Pout(), OU.H1, OU.H2, OU.R); if (g) lastOut = g; return lastOut; };
  const OUT = { P: Pout, A: () => gOut().A, B: () => gOut().B, C: () => gOut().C, D: () => gOut().D, g: gOut };

  // the circle, with A, B, C, D added (no dots or names: the lesson draws those) so its arcs can use them
  function circleFor(ctx, r, F) {
    const c = CH12.circle(ctx.scene, { r, center: false, width: lw(ctx) });
    for (const n of ['A', 'B', 'C', 'D']) c.add(n, F[n], { name: false, dot: false });
    return c;
  }
  // the named points of a figure; P's name sits in the widest gap between its lines
  // `place` sets chosen names' direction and gap (e.g. out past a bracket); the rest point away from O
  function pointsFor(ctx, F, pDir, place = {}) {
    const out = {};
    for (const n of ['A', 'B', 'C', 'D']) out[n] = ptMob(ctx, F[n], n, place[n] || {});
    out.P = ptMob(ctx, F.P, 'P', { dir: pDir, z: 21 });
    return out;
  }
  const showPts = (pts, names, lag = 0.25) => LaggedStart(names.map((n) => pts[n].show(0.4)), { lagRatio: lag });
  // the inside figure's four colored pieces from P
  const piecesIn = () => ({
    PA: segMob(IN.P, IN.A, K.teal, 3.5, 10), PB: segMob(IN.P, IN.B, K.pink, 3.5, 10),
    PC: segMob(IN.P, IN.C, K.lav, 3.5, 10), PD: segMob(IN.P, IN.D, K.violet, 3.5, 10),
  });
  // which side of line P -> X is away from the other line (for brackets and labels)
  const awaySide = (P, X, Y) => { const p = at0(P), x = at0(X), y = at0(Y), n = normal(p, x, 1); return (n[0] * (y[0] - p[0]) + n[1] * (y[1] - p[1])) > 0 ? -1 : 1; };

  // ================================================================== the hook: gravity tunnels
  const EA = WD.EARTH, INS = EA.INSET;
  const LON = polar(O, EA.R, EA.LON);
  const earthBox = (ctx) => (ctx.narrow ? EA.BOXN : EA.BOX);
  const dotG = (p, r = 4) => new Dot(p, { r, style: { fill: K.muted, stroke: 'none' }, z: 12 });
  function cityMobs(ctx, which = ['LA', 'NY']) {
    const sz = ctx.narrow ? 12 : 14, out = [];
    if (which.includes('LA')) out.push(dotG(EA.LA), gnote(ctx, 'Los Angeles', [EA.LA[0] - 0.1, EA.LA[1] + 0.42], { size: sz, align: 'right' }));
    if (which.includes('NY')) out.push(dotG(EA.NY), gnote(ctx, 'New York', [EA.NY[0] + 0.1, EA.NY[1] + 0.42], { size: sz, align: 'left' }));
    if (which.includes('LON')) out.push(dotG(LON), gnote(ctx, 'London', [LON[0] + 0.3, LON[1] + 0.12], { size: sz, align: 'left' }));
    return out;
  }
  // the inset: the tunnel's middle magnified 4 times, with the 188-mile dip; a gray ring marks the spot on the earth
  function insetMobs(ctx) {
    const c = ctx.narrow ? INS.CN : INS.C, k = INS.K, w = INS.W / 2, h = INS.H / 2;
    const map = (p) => [c[0] + k * p[0], c[1] + k * (p[1] - INS.MID)];
    const frame = new PathMob([[c[0] - w, c[1] - h], [c[0] + w, c[1] - h], [c[0] + w, c[1] + h], [c[0] - w, c[1] + h]], { closed: true, stroke: K.muted, width: 1.2, z: 6 });
    const a = Math.asin(INS.HALF / EA.R) / RAD;
    const surf = new PathMob(FIG.arcPts(O, EA.R, 90 + a, 90 - a, 0.5).map(map), { stroke: K.text, width: 2, z: 7 });
    const tun = new PathMob([map([-INS.HALF, EA.LA[1]]), map([INS.HALF, EA.LA[1]])], { stroke: K.muted, width: 2.5, z: 7 });
    const top = map([0, EA.R]), bot = map([0, EA.LA[1]]), ah = 0.1;
    const arrow = new PathMob([top, bot], { stroke: K.muted, width: 1.4, z: 7 });
    const heads = [new PathMob([[top[0] - ah, top[1] - ah * 1.4], top, [top[0] + ah, top[1] - ah * 1.4]], { stroke: K.muted, width: 1.4, z: 7 }),
      new PathMob([[bot[0] - ah, bot[1] + ah * 1.4], bot, [bot[0] + ah, bot[1] + ah * 1.4]], { stroke: K.muted, width: 1.4, z: 7 })];
    // on a phone the text is large next to the frame, so the depth sits just outside it, level with the arrow
    const lab = gnote(ctx, '188 mi', [c[0] + (ctx.narrow ? w + 0.15 : 0.16), (top[1] + bot[1]) / 2], { align: 'left', color: K.text });
    const times = gnote(ctx, '× 4', [c[0] - w + 0.12, c[1] - h + 0.22], { align: 'left', size: ctx.narrow ? 11 : 13 });
    const ring = ringMob([0, INS.MID], 0.3, K.muted, 1.2, 6);
    return { ring, rest: [frame, surf, tun, arrow, ...heads, lab, times] };
  }
  // the clock under the tunnels
  function clockMob(ctx) {
    const m = gnote(ctx, '0.0 min', [0, ctx.narrow ? 2.1 : 2.55], { size: ctx.narrow ? 14 : 16 });
    m.addUpdater(() => m.setContent(`${(EA.MINUTES * (S.tt ?? 0)).toFixed(1)} min`));
    return m;
  }
  function trainMob(a, b) {
    const d = new Dot(FIG.train(a, b, 0), { r: 5.5, style: { fill: K.text, stroke: 'none' }, z: 15 });
    d.addUpdater((m) => { m.p = FIG.train(a, b, S.tt ?? 0); });
    return d;
  }

  beat('tunnels', {
    learn: 'Imagine big cities joined by straight tunnels through the earth. Trains could run through them, pulled by gravity alone.',
    teach: 'Watch the tunnel draw on.',
    ask: 'What could carry a train through a straight tunnel between two cities?',
    answer: 'Gravity alone: the train falls toward the middle of the tunnel, then coasts up the far half.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    await wipe(ctx, 0.3);
    ctx.say();
    S.k = WD.K;
    camNow(ctx, earthBox(ctx));
    S.circ = circleFor(ctx, Rin, IN);
    await ctx.play(S.circ.show({ runTime: 1.2 }));
    S.cities = cityMobs(ctx);
    await ctx.play(LaggedStart(S.cities.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    S.t1 = new PathMob([EA.LA, EA.NY], { stroke: K.muted, width: 2.5, z: 8 });
    await ctx.play(Create(S.t1, { runTime: 1.2 }));
  });

  beat('la-ny', {
    learn: 'Los Angeles to New York: a straight tunnel 2,412 miles long. At its middle (the gray ring) it dips 188 miles deep; the box zooms in 4 times.',
    teach: 'Read the two numbers.',
    ask: 'How long would a straight tunnel between Los Angeles and New York be, and how deep would it go?',
    answer: '2,412 miles long, and 188 miles below the surface at its middle.',
  }, async (ctx) => {
    ctx.say();
    S.len = gnote(ctx, '2,412 mi', [0, ctx.narrow ? 2.95 : 3.2], { color: K.text, size: ctx.narrow ? 14 : 16 });
    await ctx.play(Write(S.len, { runTime: 0.7 }));
    const ins = (S.inset = insetMobs(ctx));
    await ctx.play(Create(ins.ring, { runTime: 0.6 }));
    await ctx.play(LaggedStart(ins.rest.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.15 }));
  });

  beat('ride', {
    learn: 'A train would speed up falling to the middle, then coast up to the far end, arriving 42.2 minutes after it left.',
    teach: 'Watch the train ride through.',
    ask: 'How does a gravity train move through the tunnel, and how long does the trip take?',
    answer: 'It speeds up as it falls toward the middle and slows as it coasts up the far half, arriving after 42.2 minutes.',
  }, async (ctx) => {
    ctx.say();
    S.tt = 0;
    S.train1 = trainMob(EA.LA, EA.NY);
    S.clock = clockMob(ctx);
    await ctx.play(AnimGroup([FadeIn(S.train1, { runTime: 0.4 }), FadeIn(S.clock, { runTime: 0.4 })]));
    await ctx.play(tweenS('tt', 1, EA.TRIP, E.rate.linear));
  });

  beat('london', {
    learn: 'Strangely, every straight tunnel takes 42.2 minutes. Send one train to New York and one to London at once: they arrive together.',
    teach: 'Watch both trains arrive.',
    ask: 'Two trains leave Los Angeles at the same moment, one for New York and one for London. Which arrives first?',
    answer: 'Neither: every straight gravity tunnel takes the same 42.2 minutes, so they arrive together.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.len, S.inset.ring, S.inset.rest], 0.5));
    kill(S.len, S.inset.ring, S.inset.rest);
    S.len = S.inset = null;
    S.tt = 0;
    S.lon = cityMobs(ctx, ['LON']);
    S.t2 = new PathMob([EA.LA, LON], { stroke: K.muted, width: 2.5, z: 8 });
    S.slice = gnote(ctx, 'London moved into this slice of the earth for the picture', [0, -4.25], { size: ctx.narrow ? 11 : 13 });
    await ctx.play(AnimGroup([...S.lon.map((m) => FadeIn(m, { runTime: 0.5 })), Create(S.t2, { runTime: 1 }), FadeIn(S.slice, { runTime: 0.5 })]));
    S.train2 = trainMob(EA.LA, LON);
    await ctx.play(FadeIn(S.train2, { runTime: 0.4 }));
    await ctx.play(tweenS('tt', 1, EA.TRIP, E.rate.linear));
  });

  // the inside figure on stage: chords AB and CD, the colored pieces, the points
  async function showCrossing(ctx, rt = 1) {
    S.chords = [segMob(IN.A, IN.B, K.text, 2, 8), segMob(IN.C, IN.D, K.text, 2, 8)];
    await ctx.play(LaggedStart(S.chords.map((m) => Create(m, { runTime: rt })), { lagRatio: 0.4 }));
    S.pts = pointsFor(ctx, IN, 245);
    await ctx.play(showPts(S.pts, ['A', 'B', 'C', 'D', 'P'], 0.2));
    S.pc = piecesIn();
    await ctx.play(LaggedStart(['PA', 'PB', 'PC', 'PD'].map((n) => Create(S.pc[n], { runTime: 0.6 })), { lagRatio: 0.4 }));
  }

  beat('crossing', {
    learn: 'That needs physics. But here’s a fact we can prove: when two straight tunnels cross at P, one rule links the four distances from P.',
    teach: 'Look at the four colored pieces.',
    ask: 'Two straight tunnels, AB and CD, cross at P. Which four distances does the rule link?',
    answer: 'PA, PB, PC and PD: the distances from the crossing point to the four ends of the tunnels on the surface.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.train1, S.train2, S.clock, S.t1, S.t2, S.cities, S.lon, S.slice], 0.6));
    kill(S.train1, S.train2, S.clock, S.t1, S.t2, S.cities, S.lon, S.slice);
    S.train1 = S.train2 = S.clock = S.t1 = S.t2 = S.cities = S.lon = S.slice = null;
    await ctx.play(cam(ctx, EA.FIG, {}, 0.7));
    await showCrossing(ctx);
  });

  // the three rules in white: W.options takes at most 70 characters of TeX, too few for four \\textcolor groups
  const HOOK_ITEMS = [
    { id: 'prod', text: 'PA \\cdot PB = PC \\cdot PD', tex: true },
    { id: 'sum', text: 'PA + PB = PC + PD', tex: true },
    { id: 'same', text: 'PA = PC \\text{ and } PB = PD', tex: true },
  ];
  // on a phone a rule would wrap at an equals sign; each is set as two lines instead
  const HOOK_NARROW = [
    { id: 'prod', text: '\\begin{gathered}PA \\cdot PB\\\\ = PC \\cdot PD\\end{gathered}', tex: true },
    { id: 'sum', text: '\\begin{gathered}PA + PB\\\\ = PC + PD\\end{gathered}', tex: true },
    { id: 'same', text: '\\begin{gathered}PA = PC\\\\ \\text{and } PB = PD\\end{gathered}', tex: true },
  ];
  const hookOptions = (ctx) => options(ctx, ctx.narrow ? HOOK_NARROW : HOOK_ITEMS, { layout: ctx.narrow ? 'column' : 'auto' });
  beat('tunnel-guess', {
    learn: 'Guess now: which rule holds wherever two straight tunnels cross? We’ll check at the end.',
    teach: 'Tap one of the three rules below.',
    ask: 'When two straight tunnels AB and CD cross at P, which rule always holds: PA · PB = PC · PD, PA + PB = PC + PD, or PA = PC and PB = PD?',
    answer: 'Held until the end of the lesson: PA · PB = PC · PD, the Intersecting Chords Theorem.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = hookOptions(ctx));
    await ctx.play(cam(ctx, EA.FIG, w.inset(), 0.7));
    await ctx.play(w.show());
    S.pick = await ctx.ask(w, { default: 'prod' });
    say(ctx, 'Saved. Your guess waits in its box. Now let’s test the rules.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== crossing chords
  beat('drag-cross', {
    learn: 'The tunnels are chords of a circle. Drag the white dot P to three spots inside it, one near the edge. Watch the sums and the products.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'As the crossing point P moves, which stay equal: the sums PA + PB and PC + PD, or the products PA · PB and PC · PD?',
    answer: 'The products. The sums drift apart, but PA · PB and PC · PD match at every spot, even as they change.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    // the earth shrinks to circle O of radius 3, the chords with it
    await ctx.play(AnimGroup([tweenS('k', 1, 1.2), cam(ctx, CR.BOX, {}, 1.2)]));
    const proj = CH12.inDisk(O, CR.R, { margin: CR.MARGIN, snap: 0.05 });
    kill(S.pts.P.dot);
    const h = (S.hP = CH12.handle(ctx.scene, CR.P, { id: 'P', label: '', project: proj }));
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 's1', label: `${tl('PA')} + ${pk('PB')}`, value: () => gIn().PA + gIn().PB, dp: 2 },
      { id: 's2', label: `${lv('PC')} + ${vi('PD')}`, value: () => gIn().PC + gIn().PD, dp: 2 },
      { id: 'p1', label: `${tl('PA')} \\cdot ${pk('PB')}`, value: () => gIn().p1, dp: 2 },
      { id: 'p2', label: `${lv('PC')} \\cdot ${vi('PD')}`, value: () => gIn().p2, dp: 2 },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, CR.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, CR.P, CR.GAP,
      () => say(ctx, 'The sums drift apart, but the two products match at every spot, even as they change.', 'The products match every time.'));
    await runExplore(ctx, h, done);
  });

  beat('need', {
    learn: 'Why equal products? By the Means-Extremes Property, a proportion gives them, and similar triangles give proportions.',
    teach: 'Look at the four pieces.',
    ask: 'Where could equal products come from?',
    answer: 'From a proportion: by the Means-Extremes Property its means multiplied equal its extremes multiplied. And proportions come from the matching sides of similar triangles, so we look for similar triangles with these pieces as sides.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideRead(), S.hP.moveTo(CR.P, { runTime: 0.8 })]));
    await ctx.play(cam(ctx, CR.BOX, {}, 0.6));
    await ctx.play(LaggedStart(['PA', 'PB', 'PC', 'PD'].map((n) => Indicate(S.pc[n], { scale: 1.06, runTime: 0.7 })), { lagRatio: 0.3 }));
  });

  beat('idea', {
    learn: 'So we want two triangles, each with two of our pieces as sides. Which two segments, joining A, B, C and D, would close them?',
    teach: 'Which segments close two triangles?',
    ask: 'Which two segments, each joining two of A, B, C and D, would make two triangles with the pieces from P as sides?',
    answer: 'CB and AD. They make △PCB (sides PC and PB) and △PAD (sides PA and PD). (AC and BD work too: they make △PAC and △PDB, which give the same rule.)',
  }, async (ctx) => {
    ctx.say();
    S.q = gnote(ctx, '?', [-1.4, 1.6], { size: ctx.narrow ? 22 : 26 });
    await ctx.play(Write(S.q, { runTime: 0.5 }));
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((n) => S.pts[n].flash()), { lagRatio: 0.3 }));
    await ctx.wait(0.8);
  });

  beat('chords', {
    learn: 'Join C to B and A to D (A to C with B to D works too). That makes △PAD and △PCB, each with two of our pieces as sides.',
    teach: 'Watch chords CB and AD draw on.',
    ask: 'Which triangles do chords CB and AD make, and which pieces are their sides?',
    answer: '△PAD, with sides PA and PD, and △PCB, with sides PC and PB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.q], 0.4));
    kill(S.q); S.q = null;
    S.CB = segMob(IN.C, IN.B, K.text, 2, 8); S.AD = segMob(IN.A, IN.D, K.text, 2, 8);
    await ctx.play(LaggedStart([Create(S.CB, { runTime: 0.8 }), Create(S.AD, { runTime: 0.8 })], { lagRatio: 0.5 }));
    S.fills = [fillMob([IN.P, IN.A, IN.D]), fillMob([IN.P, IN.C, IN.B])];
    await ctx.play(LaggedStart(S.fills.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  const ANGLE_SAY = {
    eq: 'Equal: both are inscribed angles intercepting arc BD, so they’re equal by the Same Arc Corollary.',
    supp: 'Both intercept arc BD, so each is half of it: they’re equal, by the Same Arc Corollary.',
    none: 'We can: both intercept arc BD, so each is half of it. They’re equal, by the Same Arc Corollary.',
  };
  beat('angle-guess', {
    learn: 'The angle of △PAD at A has its vertex on the circle and intercepts arc BD. So does the angle of △PCB at C. How do they compare?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The angle of △PAD at A and the angle of △PCB at C are inscribed angles that both intercept arc BD. Are they equal, supplementary, or can’t we tell?',
    answer: 'Equal: two inscribed angles that intercept one arc are equal (the Same Arc Corollary), since each is half of arc BD.',
  }, async (ctx) => {
    ctx.say();
    S.arcBD = S.circ.arc('B', 'D', { color: K.muted, width: 5 });
    await ctx.play(S.arcBD.show({ runTime: 0.8 }));
    S.mA = angMark(ctx, IN.A, IN.B, IN.D, { label: '?' });
    S.mC = angMark(ctx, IN.C, IN.D, IN.B, { label: '?' });
    await ctx.play(AnimGroup([S.mA.show(), S.mC.show()]));
    const w = (S.opts = options(ctx, [{ id: 'eq', text: 'They’re equal' }, { id: 'supp', text: 'They add to 180°' }, { id: 'none', text: 'We can’t tell' }], { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, CR.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, ANGLE_SAY[g] || ANGLE_SAY.eq, 'Equal: the Same Arc Corollary.');
    await ctx.play(w.reveal('eq'));
    S.mA.set({ label: '' }); S.mC.set({ label: '' });
    await ctx.play(AnimGroup([S.mA.flash(), S.mC.flash(), S.arcBD.flash()]));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('similar', {
    learn: 'Likewise the angles at D and at B both intercept arc AC, so they’re equal too. Two pairs of equal angles: by A.A., △PAD ∼ △PCB.',
    teach: 'Read the similarity.',
    ask: 'Why is △PAD similar to △PCB?',
    answer: 'The angles at A and C are equal (both intercept arc BD), and the angles at D and B are equal (both intercept arc AC). Two pairs of equal angles make the triangles similar, by the A.A. Similarity Theorem.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), S.arcBD.hide()]));
    S.arcAC = S.circ.arc('A', 'C', { color: K.muted, width: 5 });
    await ctx.play(S.arcAC.show({ runTime: 0.8 }));
    const r = ctx.narrow ? 20 : 26;
    S.mD = [angMark(ctx, IN.D, IN.C, IN.A, { rpx: r }), angMark(ctx, IN.D, IN.C, IN.A, { rpx: r + 5 })];
    S.mB = [angMark(ctx, IN.B, IN.A, IN.C, { rpx: r }), angMark(ctx, IN.B, IN.A, IN.C, { rpx: r + 5 })];
    await ctx.play(AnimGroup([...S.mD, ...S.mB].map((m) => m.show())));
    await ctx.play(S.arcAC.flash());
    // four rows by the end (the similarity, A.A., the products, Means-Extremes): on a phone all four fit above the figure
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 4 }));
    await ctx.play(cam(ctx, CR.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add('\\triangle PAD \\sim \\triangle PCB', { id: 'sim' }).anim);
    await ctx.play(Q.note('\\text{A.A.}', { id: 'aa', near: 'sim' }).anim);
  });

  const PROP = '\\dfrac{PA}{PC} = \\dfrac{PD}{PB}', PROD = 'PA \\cdot PB = PC \\cdot PD';
  const PROD_KEY = [['PA', 'PA'], ['PB', 'PB'], ['PC', 'PC'], ['PD', 'PD']];
  beat('proportion', {
    learn: 'Matching sides of similar triangles are proportional. In △PAD ∼ △PCB, P matches P, A matches C and D matches B.',
    teach: 'Watch the matching sides pulse.',
    ask: 'Since △PAD ∼ △PCB, which sides are proportional?',
    answer: 'Matching sides, in the letter order: PA matches PC, and PD matches PB (and AD matches CB). So PA/PC = PD/PB.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.add(PROP, { id: 'pr' }).anim);
    await ctx.play(AnimGroup([segFlash(IN.P, IN.A, K.teal), segFlash(IN.P, IN.C, K.lav)]));
    await ctx.play(AnimGroup([segFlash(IN.P, IN.D, K.violet), segFlash(IN.P, IN.B, K.pink)]));
  });

  beat('products', {
    learn: 'By the Means-Extremes Property, the extremes multiplied equal the means multiplied. That’s the product rule the readout showed.',
    teach: 'Watch the fractions become products.',
    ask: 'What does the Means-Extremes Property turn PA/PC = PD/PB into?',
    answer: 'PA · PB = PC · PD: the extremes PA and PB multiplied equal the means PC and PD multiplied.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.replace('pr', PROD, { key: PROD_KEY, runTime: 1.4 }));
    await ctx.play(Q.note('\\text{Means-Extremes Property}', { id: 'me', near: 'pr' }).anim);
  });

  beat('ic-card', {
    learn: 'That’s the Intersecting Chords Theorem: the two pieces of one chord have the same product as the two pieces of the other.',
    teach: 'Read the theorem card.',
    ask: 'What does the Intersecting Chords Theorem say?',
    answer: 'When two chords cross inside a circle, the two pieces of one chord have the same product as the two pieces of the other: PA · PB = PC · PD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideEqs()]));
    S.card = await showCard(ctx, CARDS.ic, CR.BOX);
  });

  // ================================================================== secant segments from an outside point
  beat('outside-q', {
    learn: 'Now take two chords that don’t cross, AB and CD. Extend them past B and D until their lines meet at a point P outside the circle.',
    teach: 'Watch the two chords extend to P.',
    ask: 'What happens when two chords that don’t cross are extended past B and D?',
    answer: 'Their lines meet at a point P outside the circle, and each runs from P through the circle: P to A through B, and P to C through D.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, OU.BOX);
    S.circ = circleFor(ctx, OU.R, OUT);
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    // B's and D's names sit out past the brackets (0.3 world units from their lines) and off the circle: the gap is the
    // bracket's offset in px, a little more for the slant, plus half a name
    const past = () => 0.3 * ctx.scene.cam.s * 1.1 + (12 + 0.42 * (ctx.narrow ? 16 : 18)) * ctx.uiScale;
    S.pts = pointsFor(ctx, OUT, 0, { B: { dir: 55, gap: past }, D: { dir: 305, gap: past } });
    S.chords = [segMob(OUT.A, OUT.B, K.text, 2, 8), segMob(OUT.C, OUT.D, K.text, 2, 8)];
    await ctx.play(LaggedStart(S.chords.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(showPts(S.pts, ['A', 'B', 'C', 'D'], 0.2));
    S.ext = [segMob(OUT.B, OUT.P, K.text, 2, 8), segMob(OUT.D, OUT.P, K.text, 2, 8)];
    await ctx.play(AnimGroup(S.ext.map((m) => Create(m, { runTime: 1 }))));
    await ctx.play(S.pts.P.show());
    S.pc = { PB: segMob(OUT.P, OUT.B, K.pink, 3.5, 10), PD: segMob(OUT.P, OUT.D, K.violet, 3.5, 10) };
    S.br = { PA: bracket(OUT.P, OUT.A, awaySide(OUT.P, OUT.A, OUT.C), K.teal), PC: bracket(OUT.P, OUT.C, awaySide(OUT.P, OUT.C, OUT.A), K.lav) };
    await ctx.play(AnimGroup([Create(S.br.PA, { runTime: 0.9 }), Create(S.br.PC, { runTime: 0.9 })]));
  });

  beat('secant-seg', {
    learn: '$PA$ and $PC$, marked by the brackets, each meet the circle twice and end at the far crossing. They’re *secant segments*.',
    teach: 'Read the card: Secant segment.',
    ask: 'What is a secant segment? Name the two here.',
    answer: 'A segment that meets the circle at two points, only one of which is its endpoint. PA and PC are secant segments from P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate(S.br.PA, { scale: 1.04, runTime: 0.8 }), Indicate(S.br.PC, { scale: 1.04, runTime: 0.8 })]));
    S.card = await showCard(ctx, CARDS.seg, OU.BOX);
  });

  beat('parts', {
    learn: 'Each secant segment has an *outside part*, from P to the circle, like $PB$, and an *inside part*, a chord, like AB.',
    teach: 'Look at the outside and inside parts.',
    ask: 'What are the outside part and the inside part of secant segment PA?',
    answer: 'The outside part is PB, from P to where the segment enters the circle; the inside part is the chord AB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, OU.BOX, {}, 0.7)]));
    await ctx.play(AnimGroup([Create(S.pc.PB, { runTime: 0.7 }), Create(S.pc.PD, { runTime: 0.7 })]));
    // "outside part" sits above P, clear of B's name; "inside part" sits inside the circle, under the chord
    const side = awaySide(OUT.P, OUT.A, OUT.C);
    const up = ctx.narrow ? 1.15 : 0.85, along = ctx.narrow ? 0.1 : 0.15; // a phone's text is larger next to the figure
    const overP = () => { const p = OUT.P(), b = OUT.B(), n = normal(p, b, side), d = dist(p, b) || 1;
      return [p[0] + n[0] * up + (p[0] - b[0]) / d * along, p[1] + n[1] * up + (p[1] - b[1]) / d * along]; };
    S.partLabs = [gnote(ctx, 'outside part', overP), gnote(ctx, 'inside part', sideAt(OUT.B, OUT.A, -side, ctx.narrow ? 0.9 : 0.4))];
    await ctx.play(AnimGroup([FadeIn(S.partLabs[0], { runTime: 0.5 }), segFlash(OUT.P, OUT.B, K.pink)]));
    await ctx.play(AnimGroup([FadeIn(S.partLabs[1], { runTime: 0.5 }), segFlash(OUT.B, OUT.A, K.text)]));
  });

  const OUT_SAY = {
    whole: 'Whole segment times its outside part. Drag P and see it hold.',
    inner: 'Close, but the rule uses the whole segment, not just the inside part. Drag P to compare the two.',
    none: 'There is one: each whole segment times its outside part. Drag P and see it hold.',
  };
  beat('outside-guess', {
    learn: 'Is there a product rule out here too? Which product do you think is the same for both secant segments?',
    teach: 'Tap one of the three boxes below.',
    ask: 'For two secant segments from P, which product is the same for both: whole segment × outside part, inside part × outside part, or neither?',
    answer: 'Whole segment × outside part: PA · PB = PC · PD.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'whole', text: 'Whole segment × outside part' }, { id: 'inner', text: 'Inside part × outside part' }, { id: 'none', text: 'No product rule outside' }], { layout: ctx.narrow ? 'column' : 'auto' }));
    await ctx.play(cam(ctx, OU.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'whole' });
    say(ctx, OUT_SAY[g] || OUT_SAY.whole, 'Whole segment × outside part.');
    await ctx.play(w.reveal('whole'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('drag-out', {
    learn: 'Drag the white dot P to three spots outside the circle. Compare whole × outside part with inside × outside part.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'As P moves outside the circle, which products stay equal?',
    answer: 'PA · PB and PC · PD (whole × outside part) match at every spot; AB · PB and CD · PD (inside × outside part) do not.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), fadeAnim(S.partLabs, 0.4)]));
    kill(S.partLabs); S.partLabs = null;
    const proj = CH12.outDisk(O, OU.R, { margin: OU.MARGIN, box: OU.DRAG, snap: 0.05 });
    kill(S.pts.P.dot);
    const h = (S.hQ = CH12.handle(ctx.scene, OU.P, { id: 'P', label: '', project: proj }));
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'p1', label: `${tl('PA')} \\cdot ${pk('PB')}`, value: () => gOut().p1, dp: 2 },
      { id: 'p2', label: `${lv('PC')} \\cdot ${vi('PD')}`, value: () => gOut().p2, dp: 2 },
      { id: 'i1', label: `AB \\cdot ${pk('PB')}`, value: () => gOut().AB * gOut().PB, dp: 2 },
      { id: 'i2', label: `CD \\cdot ${vi('PD')}`, value: () => gOut().CD * gOut().PD, dp: 2 },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, OU.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, OU.P, OU.GAP,
      () => say(ctx, 'Whole × outside part matches at every spot. Inside × outside part doesn’t.', 'Whole × outside part matches.'));
    await runExplore(ctx, h, done);
  });

  // a faint triangle fill glows brighter for a moment, as its triangle is named
  const fillPulse = (m, to = 0.38, runTime = 0.9) => new Anim({ runTime, rateFunc: E.rate.thereAndBack }, {
    update: (a) => { m.style.fillOpacity = 0.1 + (to - 0.1) * a; }, finish: () => { m.style.fillOpacity = 0.1; },
  });
  beat('out-idea', {
    learn: 'Same idea: join C to B and A to D. That makes △PAD and △PCB, which share the angle at P.',
    teach: 'Look at the two triangles.',
    ask: 'With chords CB and AD drawn, which two triangles do we get, and what angle do they share?',
    answer: '△PAD and △PCB. Both have their vertex at P between the two secant segments, so they share the angle at P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideRead(), S.hQ.moveTo(OU.P, { runTime: 0.8 })]));
    await ctx.play(cam(ctx, OU.BOX, {}, 0.6));
    S.CB = segMob(OUT.C, OUT.B, K.text, 2, 8); S.AD = segMob(OUT.A, OUT.D, K.text, 2, 8);
    await ctx.play(LaggedStart([Create(S.CB, { runTime: 0.8 }), Create(S.AD, { runTime: 0.8 })], { lagRatio: 0.5 }));
    S.fills = [fillMob([OUT.P, OUT.A, OUT.D]), fillMob([OUT.P, OUT.C, OUT.B])];
    await ctx.play(AnimGroup(S.fills.map((m) => FadeIn(m, { runTime: 0.6 }))));
    // the two shaded triangles overlap: each glows in turn as the caption names it (△PAD, then △PCB)
    await ctx.play(fillPulse(S.fills[0]));
    await ctx.play(fillPulse(S.fills[1]));
    const r = ctx.narrow ? 30 : 38;
    S.mP = [angMark(ctx, OUT.P, OUT.A, OUT.C, { rpx: r }), angMark(ctx, OUT.P, OUT.A, OUT.C, { rpx: r + 5 })];
    await ctx.play(AnimGroup(S.mP.map((m) => m.show())));
    await ctx.play(AnimGroup(S.mP.map((m) => m.flash())));
  });

  beat('out-do', {
    learn: 'The angles at A and C both intercept arc BD, so they’re equal. With the shared angle at P, △PAD ∼ △PCB by A.A.',
    teach: 'Look at the equal angles at A and C.',
    ask: 'Why are △PAD and △PCB similar?',
    answer: 'The angles at A and C are inscribed angles that intercept arc BD, so they are equal (Same Arc Corollary), and the two triangles share the angle at P. Two pairs of equal angles: A.A.',
  }, async (ctx) => {
    ctx.say();
    S.arcBD = S.circ.arc('D', 'B', { color: K.muted, width: 5 });
    const thin = { rpx: ctx.narrow ? 46 : 62 }; // the angles at A and C are narrow: a wider arc shows them
    S.mA = angMark(ctx, OUT.A, OUT.B, OUT.D, thin);
    S.mC = angMark(ctx, OUT.C, OUT.D, OUT.B, thin);
    await ctx.play(AnimGroup([S.arcBD.show({ runTime: 0.8 }), S.mA.show(), S.mC.show()]));
    await ctx.play(AnimGroup([S.mA.flash(), S.mC.flash(), S.arcBD.flash()]));
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 3 }));
    await ctx.play(cam(ctx, OU.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add('\\triangle PAD \\sim \\triangle PCB', { id: 'sim' }).anim);
    await ctx.play(Q.note('\\text{A.A.}', { id: 'aa', near: 'sim' }).anim);
  });

  beat('out-prod', {
    learn: 'Matching sides give the same proportion as before, and the Means-Extremes Property turns it into the same product rule.',
    teach: 'Watch the fractions become products.',
    ask: 'How does △PAD ∼ △PCB give PA · PB = PC · PD outside the circle?',
    answer: 'Matching sides give PA/PC = PD/PB, and multiplying means and extremes (the Means-Extremes Property) gives PA · PB = PC · PD.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.add(PROP, { id: 'pr' }).anim);
    await ctx.wait(0.4);
    await ctx.play(Q.replace('pr', PROD, { key: PROD_KEY, runTime: 1.4 }));
  });

  beat('ss-card', {
    learn: 'That’s the Secant Segments Theorem: from one outside point, each whole secant segment times its outside part gives the same product.',
    teach: 'Read the theorem card.',
    ask: 'What does the Secant Segments Theorem say?',
    answer: 'For two secant segments from one outside point, each whole segment times its outside part gives the same product: PA · PB = PC · PD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideEqs()]));
    S.card = await showCard(ctx, CARDS.ss, OU.BOX);
  });

  // ================================================================== the worked example
  const EX = WD.EX;
  beat('example', {
    learn: 'An example. One secant segment’s outside part is 3 and its inside part is x. The other’s are 4 and 8. Find x.',
    teach: 'Read the four labels.',
    ask: 'Two secant segments from P: the first has outside part 3 and inside part x; the second has outside part 4 and inside part 8. What is x?',
    answer: 'The next beats find it with the Secant Segments Theorem: x = 13.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, EX.BOX);
    S.circ = CH12.circle(ctx.scene, { r: EX.R, center: false, width: lw(ctx) });
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    S.lines = [segMob(EX.P, EX.A, K.text, 2, 8), segMob(EX.P, EX.C, K.text, 2, 8)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.9 }))));
    S.pts = { P: ptMob(ctx, EX.P, 'P', { dir: 180 }), A: ptMob(ctx, EX.A, 'A'), B: ptMob(ctx, EX.B, 'B', { dir: -40 }), C: ptMob(ctx, EX.C, 'C'), D: ptMob(ctx, EX.D, 'D', { dir: 5 }) };
    await ctx.play(showPts(S.pts, ['P', 'B', 'A', 'D', 'C'], 0.2));
    S.pc = { PB: segMob(EX.P, EX.B, K.pink, 3.5, 10), PD: segMob(EX.P, EX.D, K.violet, 3.5, 10) };
    await ctx.play(AnimGroup([Create(S.pc.PB, { runTime: 0.6 }), Create(S.pc.PD, { runTime: 0.6 })]));
    S.lab = {
      b3: sideLabel(ctx, pk('3'), EX.P, EX.B, 1, K.pink), x: sideLabel(ctx, 'x', EX.B, EX.A, 1, K.text),
      d4: sideLabel(ctx, vi('4'), EX.P, EX.D, -1, K.violet), c8: sideLabel(ctx, '8', EX.D, EX.C, -1, K.text),
    };
    await ctx.play(LaggedStart(Object.values(S.lab).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  beat('example-tmt', {
    learn: 'Each whole segment is its outside part plus its inside part: 3 + x and 4 + 8. Multiply each by its outside part.',
    teach: 'Watch the numbers fly in.',
    ask: 'What equation does the Secant Segments Theorem give here?',
    answer: '(3 + x) · 3 = (4 + 8) · 4: each whole segment (outside part plus inside part) times its outside part.',
  }, async (ctx) => {
    ctx.say();
    S.br = [bracket(EX.P, EX.A, 1, K.teal, ctx.narrow ? 0.92 : 0.72), bracket(EX.P, EX.C, -1, K.lav, ctx.narrow ? 0.92 : 0.72)];
    await ctx.play(AnimGroup(S.br.map((m) => Create(m, { runTime: 0.8 }))));
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 3 }));
    await ctx.play(cam(ctx, EX.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add(PROD, { id: 'e' }).anim);
    await ctx.wait(0.4);
    const L = S.lab;
    await ctx.play(Q.replace('e', `${tl('(3 + x)')} \\cdot ${pk('3')} = ${lv('(4 + 8)')} \\cdot ${vi('4')}`,
      { extra: [L.b3, L.x, L.d4, L.c8], key: [['PA', null], ['PB', null], ['PC', null], ['PD', null]], runTime: 1.5 }));
  });

  beat('example-solve', {
    learn: 'Multiply out: 9 + 3x = 48. Take 9 from both sides, then divide by 3: x = 13.',
    teach: 'Watch the equation solve.',
    ask: 'Solve (3 + x) · 3 = (4 + 8) · 4.',
    answer: '9 + 3x = 48, so 3x = 39 and x = 13.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.replace('e', '9 + 3x = 48', { key: [['(4 + 8) \\cdot 4', null]], runTime: 1.3 })); // 48 fades in: its digits are not the 4 and 8 of (4 + 8)
    await ctx.play(Q.add('3x = 39', { id: 'e2' }).anim);
    await ctx.play(Q.add('x = 13', { id: 'e3', color: K.truth }).anim);
    const lx = S.lab.x, x13 = glabel(ctx, '13', lx.at, { color: K.truth });
    await ctx.play(AnimGroup([FadeOut(lx, { runTime: 0.5 }), Write(x13, { runTime: 0.6 })]));
    S.lab.x = x13;
  });

  // ================================================================== your turn
  const YT = WD.YT;
  const YT_SAY = {
    n16: 'Yes, 16. The whole segments make it work. Here’s how.',
    n196: 'That multiplies the outside part 9 by the inside part 24. The rule uses the whole segment, 33. Here’s the fix.',
    n27: '27 is the whole segment $OA$, not NA. Take away the outside part 11. Here’s how.',
  };
  beat('your-turn', {
    learn: 'Your turn. Two secant segments start at O. The labels give $OC = 9$, $CL = 24$ and $ON = 11$. How long is NA?',
    teach: 'Tap 16, about 19.6, or 27 below.',
    ask: 'Two secant segments from O: OC = 9 and CL = 24 on one, ON = 11 on the other. How long is NA?',
    answer: '16. OL = 9 + 24 = 33 and OA = 11 + NA, so 33 · 9 = (11 + NA) · 11: 297 = 121 + 11 · NA, 11 · NA = 176, NA = 16.',
  }, async (ctx) => {
    ctx.tint([['OL', K.teal, 'tex'], ['OC', K.pink, 'tex'], ['OA', K.lav, 'tex'], ['ON', K.violet, 'tex']]);
    ctx.say();
    await ctx.play(group([hideEqs()]));
    await wipe(ctx, 0.6);
    keepPick();
    const w = (S.opts = options(ctx, [{ id: 'n16', text: '16' }, { id: 'n196', text: 'about 19.6' }, { id: 'n27', text: '27' }], { layout: 'row', markWrong: true }));
    camNow(ctx, YT.BOX, w.inset());
    S.circ = CH12.circle(ctx.scene, { r: YT.R, center: false, width: lw(ctx) });
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    S.lines = [segMob(YT.O, YT.L, K.text, 2, 8), segMob(YT.O, YT.A, K.text, 2, 8)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.9 }))));
    S.pts = { O: ptMob(ctx, YT.O, 'O', { dir: 180 }), C: ptMob(ctx, YT.C, 'C', { dir: -40 }), L: ptMob(ctx, YT.L, 'L'), N: ptMob(ctx, YT.N, 'N', { dir: 5 }), A: ptMob(ctx, YT.A, 'A') };
    await ctx.play(showPts(S.pts, ['O', 'C', 'L', 'N', 'A'], 0.2));
    S.pc = { OC: segMob(YT.O, YT.C, K.pink, 3.5, 10), ON: segMob(YT.O, YT.N, K.violet, 3.5, 10) };
    await ctx.play(AnimGroup([Create(S.pc.OC, { runTime: 0.6 }), Create(S.pc.ON, { runTime: 0.6 })]));
    S.lab = {
      c9: sideLabel(ctx, pk('9'), YT.O, YT.C, 1, K.pink), l24: sideLabel(ctx, '24', YT.C, YT.L, 1, K.text),
      n11: sideLabel(ctx, vi('11'), YT.O, YT.N, -1, K.violet), q: sideLabel(ctx, '?', YT.N, YT.A, -1, K.muted),
    };
    await ctx.play(LaggedStart(Object.values(S.lab).map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n16' });
    say(ctx, YT_SAY[pick] || YT_SAY.n16, 'NA is 16.');
    await ctx.play(w.reveal('n16'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'The Secant Segments Theorem uses each whole segment: $OL = 9 + 24 = 33$, and $OA = 11 + NA$.',
    teach: 'Watch the numbers fly in.',
    ask: 'Which whole segments go into the Secant Segments Theorem here?',
    answer: 'OL = OC + CL = 9 + 24 = 33 and OA = ON + NA = 11 + NA, so OL · OC = OA · ON becomes 33 · 9 = (11 + NA) · 11.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    S.br = [bracket(YT.O, YT.L, 1, K.teal, ctx.narrow ? 0.92 : 0.72), bracket(YT.O, YT.A, -1, K.lav, ctx.narrow ? 0.92 : 0.72)];
    await ctx.play(AnimGroup(S.br.map((m) => Create(m, { runTime: 0.8 }))));
    const Q = (S.eqs = CH12.eqs(ctx.scene, { maxNarrow: 4 }));
    await ctx.play(cam(ctx, YT.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add('OL \\cdot OC = OA \\cdot ON', { id: 'y' }).anim);
    await ctx.play(Q.note('OL = 9 + 24 = 33', { id: 'ol', near: 'y' }).anim);
    await ctx.wait(0.3);
    const L = S.lab;
    await ctx.play(Q.replace('y', `${tl('33')} \\cdot ${pk('9')} = ${lv('(11 + NA)')} \\cdot ${vi('11')}`,
      { extra: ['ol', L.c9, L.n11], key: [['OL', null], ['OC', null], ['OA', null], ['ON', null]], runTime: 1.5 }));
  });

  beat('your-turn-solve', {
    learn: 'Multiply out: 297 = 121 + 11 · NA. Take 121 from both sides: 11 · NA = 176. Divide by 11: $NA = 16$.',
    teach: 'Watch NA come out to 16.',
    ask: 'Solve 33 · 9 = (11 + NA) · 11 for NA.',
    answer: '297 = 121 + 11 · NA, so 11 · NA = 176 and NA = 16.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('ol'));
    await ctx.play(Q.replace('y', '297 = 121 + 11 \\cdot NA', { key: [['33 \\cdot 9', null]], runTime: 1.3 })); // 297 fades in, not built from 33's and 9's digits
    await ctx.play(Q.add('11 \\cdot NA = 176', { id: 'y2' }).anim);
    await ctx.play(Q.add('NA = 16', { id: 'y3', color: K.truth }).anim);
    const q = S.lab.q, n16 = glabel(ctx, '16', q.at, { color: K.truth });
    await ctx.play(AnimGroup([FadeOut(q, { runTime: 0.5 }), Write(n16, { runTime: 0.6 })]));
    S.lab.q = n16;
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    prod: 'Right: the products match, by the Intersecting Chords Theorem. You saw it as you dragged P.',
    sum: 'The sums drifted apart when you dragged P. The products matched: the Intersecting Chords Theorem.',
    same: 'The pieces themselves differ. Their products match: the Intersecting Chords Theorem.',
  };
  beat('tunnel-back', {
    learn: 'Back to the tunnels. However two straight tunnels cross, the two pieces of one multiply to the same number as the two pieces of the other.',
    teach: 'Compare your guess with the readout.',
    ask: 'When two straight tunnels cross at P, which rule links the four distances from P? (The guess from the start is judged here.)',
    answer: 'PA · PB = PC · PD: the tunnels are chords of the earth’s circle, so the Intersecting Chords Theorem applies wherever they cross.',
  }, async (ctx) => {
    ctx.tint([['OL', null], ['OC', null], ['OA', null], ['ON', null]]);
    ctx.say();
    await ctx.play(group([hideEqs()]));
    await wipe(ctx);
    keepPick();
    S.k = WD.K;
    const w = (S.opts = hookOptions(ctx));
    w.setDraft(S.pick || 'prod');
    w.lock();
    // on the earth 1 unit is 1,000 miles, so a product of two lengths is in millions of square miles
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'p1', label: `${tl('PA')} \\cdot ${pk('PB')}`, value: () => gIn().p1, dp: 2, unit: 'million square miles' },
      { id: 'p2', label: `${lv('PC')} \\cdot ${vi('PD')}`, value: () => gIn().p2, dp: 2, unit: 'million square miles' },
    ]));
    camNow(ctx, EA.FIG, merge(w.inset(), R.inset()));
    S.circ = circleFor(ctx, Rin, IN);
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    await showCrossing(ctx, 0.7);
    await ctx.play(w.show());
    await ctx.play(R.show());
    say(ctx, BACK_SAY[S.pick] || BACK_SAY.prod, 'The two products match.');
    await ctx.play(w.reveal('prod'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    { row: 'Chords crossing inside: the two pieces of one chord have the same product as the two pieces of the other.', icon: (b) => FIG.icon(b, 'inside') },
    { row: 'Secant segments from one outside point: whole segment × outside part is the same for both.', icon: (b) => FIG.icon(b, 'outside') },
  ];
  beat('takeaway', {
    learn: 'What to keep: inscribed angles make similar triangles, and similar triangles turn the pieces of crossing lines into equal products.',
    teach: 'Read the two rows.',
    ask: 'What are the two rules to keep from this lesson, and where do they come from?',
    answer: 'Crossing chords: PA · PB = PC · PD for the pieces (Intersecting Chords Theorem). Secant segments from one outside point: whole × outside part is the same for both (Secant Segments Theorem). Both come from similar triangles made by inscribed angles on the same arc.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), hideRead()]));
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: Stonehenge, a great ring of standing stones. From just three of its stones, can we find the center of the circle?',
    teach: 'Next: Concyclic Points',
    ask: 'Given only three stones of a ring, how could we find the center of the circle they stand on?',
    answer: 'The next lesson shows how: think of the segments between the stones as chords of the circle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    // standing stones seen from above: small gray blocks around a ring, set along it
    const stone = (i, color) => {
      const a = (i / TZ.N) * 360 + 4, c = polar(O, TZ.R, a), t = [-Math.sin(a * RAD), Math.cos(a * RAD)], n = [Math.cos(a * RAD), Math.sin(a * RAD)];
      const w = 0.22, h = 0.12, pt = (s, u) => [c[0] + t[0] * w * s + n[0] * h * u, c[1] + t[1] * w * s + n[1] * h * u];
      return new PathMob([pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)], { closed: true, stroke: color, width: 1.5, z: 6, style: { fill: color, fillOpacity: 0.25 } });
    };
    const stones = Array.from({ length: TZ.N }, (_, i) => stone(i, K.muted));
    await ctx.play(LaggedStart(stones.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.08 }));
    const lit = TZ.LIT.map((i) => stone(i, K.text));
    await ctx.play(LaggedStart(lit.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
    const at = (i) => polar(O, TZ.R, (i / TZ.N) * 360 + 4);
    const chords = [new PathMob([at(TZ.LIT[0]), at(TZ.LIT[1])], { stroke: K.muted, width: 1.5, z: 5, dash: '6 5' }), new PathMob([at(TZ.LIT[1]), at(TZ.LIT[2])], { stroke: K.muted, width: 1.5, z: 5, dash: '6 5' })];
    await ctx.play(AnimGroup(chords.map((m) => Create(m, { runTime: 0.8 }))));
    const q = gnote(ctx, '?', [0, 0], { size: ctx.narrow ? 24 : 30 });
    await ctx.play(Write(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Chord and Secant Segments', beats, tint: TINT4('PA', 'PB', 'PC', 'PD') };
})(window);
