// "Secant Angles": the opening quote, then the beats, written for someone meeting secant angles for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before each proof's chord a beat on what we need and a question on how to get it. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (escher) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.pick and judged near the end (escher-back).
// Colors, one per quantity: lavender the angle in focus (the hook's 60° angle, ∠APB, ∠FXL); teal the angle's own arc
// (the front arc, arc AB, arc FL); pink the second arc (the back arc, arc CD, arc SA). Circles, points, secant lines,
// chords and the inscribed angles of the proofs are white; the stand-in's small triangles and the teaser are gray.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, tc } = FIG;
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
  // a number held in S, tweened
  const tweenS = (key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = at0(S[key]); }, update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  };

  // the camera: a world box framed with the given HUD insets
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));

  // a live segment between two (function) points
  function segMob(p, q, color, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color: K.muted, z: 18 }, o));
  // an angle mark at v from the direction of p to that of q (the short way)
  const angMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'short', color: K.lav, rpx: ctx.narrow ? 24 : 30, width: 2.5, label: '', labelColor: o.color || K.lav, size: ctx.narrow ? 15 : 17, right: false, z: 13 }, o));
  // a live fill of the polygon through the (function) points
  function fillMob(pts, color, opacity = 0.14) {
    const m = new PathMob(pts().map(at0), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: color, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts().map(at0); });
    return m;
  }
  const dot = (p, z = 14) => { const d = new Dot(at0(p), { r: 4, style: { fill: K.text, stroke: 'none' }, z }); if (typeof p === 'function') d.addUpdater((m) => { m.p = p(); }); return d; };
  const name = (ctx, s, p, off) => new Label(`\\mathrm{${s}}`, { at: () => { const q = at0(p); return [q[0] + off[0], q[1] + off[1]]; }, size: ctx.narrow ? 17 : 18, color: K.text, z: 18 });

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Secant Angle Theorem'))), wait]); } catch (e) { /* measure anyway */ }
  }
  // a card on top, below or beside the equations when they are on stage
  async function showCard(ctx, spec, box, extra) {
    await cardFonts();
    const Q = S.eqs, qi = Q ? Q.inset() : {};
    // a card is centered on the whole stage: beside a column of equations on the right it would run under them, so it goes to the bottom
    const C = CH6.card(ctx, spec, { place: qi.right ? 'bottom' : 'top', insets: qi });
    // the card's own inset already counts the equations' top inset: only a right-hand column is added again
    await ctx.play(cam(ctx, box, merge(C.inset(), qi.right ? { right: qi.right } : {}, extra), 0.7));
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
      if (st.spots.length < SPOTS && [start, ...st.spots].every((q) => FIG.dist(p, q) >= gap - 1e-9)) st.spots.push(p.slice());
      st.p = p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.spots.length >= SPOTS) { told = true; onDone(); }
    });
    return () => st.spots.length >= SPOTS;
  }
  const counter = (ctx) => ({ id: 'n', text: () => `spots: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted });

  // ---- KaTeX bits
  const og = (s) => `\\overgroup{${s}}`;
  const mA = (s) => `m${og(s)}`;
  const deg = (v) => `${v}^\\circ`;
  const ma = (s) => `\\measuredangle ${s}`;
  const half = '\\tfrac{1}{2}';

  // ---- cards (our wording)
  const CARDS = {
    secant: { name: 'Secant', text: 'A secant is a line that crosses a circle at two points.' },
    angle: { name: 'Secant angle', text: 'A secant angle’s sides lie on two secants, and each side meets the circle at some point besides the vertex.' },
    inside: { name: 'Inside Secant Angle Theorem', text: 'A secant angle with its vertex inside the circle measures half the sum of its own arc and its vertical angle’s arc.' },
    outside: { name: 'Outside Secant Angle Theorem', text: 'A secant angle with its vertex outside the circle measures half the difference of its two arcs: the far arc minus the near arc.' },
  };

  // ================================================================== the hook: a 60° angle in a circular woodcut
  const HK = WD.HOOK;
  const V = () => FIG.hookV(S.t || 0);
  const hk = (h, k) => () => FIG.hits(O, HK.R, V(), h)[k].p;        // the hook's crossings: k = 1 ahead (front), 0 behind
  const F1 = hk(HK.H1, 1), F2 = hk(HK.H2, 1), B1 = hk(HK.H1, 0), B2 = hk(HK.H2, 0);
  async function drawStandIn(ctx, runTime = 1) {
    const st = (S.si = FIG.standIn(ctx));
    await ctx.play(Create(st.ring, { runTime: 0.9 * runTime }));
    await ctx.play(LaggedStart(st.center.map((m) => Create(m, { runTime: 0.5 * runTime })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(st.rows.map((row) => AnimGroup(row.map((m) => FadeIn(m, { runTime: 0.5 * runTime })))), { lagRatio: 0.5 }));
    return st;
  }
  const dimStandIn = (center, rows, runTime = 0.6) => {
    const st = S.si;
    return group([...st.center.map((m) => Transform(m, { opacity: center }, { runTime })), ...st.rows.flat().map((m) => Transform(m, { opacity: rows }, { runTime }))]);
  };
  // the hook's angle at V: its lavender sides and mark, and (made on first use) the front and back arcs
  function hookCircle(ctx) {
    const c = (S.hc = CH12.circle(ctx.scene, { r: HK.R, center: false, width: lw(ctx), points: {
      F1: { at: F1, name: false, dot: false }, F2: { at: F2, name: false, dot: false },
      B1: { at: B1, name: false, dot: false }, B2: { at: B2, name: false, dot: false } } }));
    return c;
  }
  const hookFront = (ctx) => S.hc.arc('F1', 'F2', { color: K.teal, width: 5, label: 'measure', size: ctx.narrow ? 16 : 18 });
  const hookBack = (ctx) => S.hc.arc('B1', 'B2', { color: K.pink, width: 5, label: 'measure', size: ctx.narrow ? 16 : 18 });
  async function hookAngle(ctx) {
    S.vDot = dot(V, 15);
    S.hSides = [segMob(V, F1, K.lav, 2.5, 9), segMob(V, F2, K.lav, 2.5, 9)];
    S.hMark = angMark(ctx, V, F1, F2, { label: deg(60), rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(AnimGroup([FadeIn(S.vDot, { runTime: 0.4 }), ...S.hSides.map((m) => Create(m, { runTime: 0.7 })), S.hMark.show()]));
  }
  const hookEqs = (ctx) => CH12.eqs(ctx.scene, { maxNarrow: 1, size: ctx.narrow ? 24 : 26 });
  const sumTex = (a, b, s = 120) => `${tc(K.teal, deg(a))} + ${tc(K.pink, deg(b))} = ${deg(s)}`;
  const SUM_ITEMS = [{ id: 'less', text: 'Less than 120°' }, { id: 'same', text: 'Exactly 120°' }, { id: 'more', text: 'More than 120°' }];
  const sumOptions = (ctx) => options(ctx, SUM_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });

  beat('escher', {
    learn: 'M. C. Escher’s woodcut *Circle Limit IV* fits angels and devils into a disk, ever smaller toward the rim. Here is our simple stand-in.',
    teach: 'Watch the rows shrink.',
    ask: 'What does the woodcut do as its figures near the edge of the circle?',
    answer: 'They get smaller and more numerous, row after row, so an endless pattern seems to fit inside one finite circle. Our stand-in shows the same with plain triangles.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, HK.BOX);
    S.t = 0;
    await drawStandIn(ctx);
  });

  beat('six-triangles', {
    learn: 'In the woodcut, lines joining the wing tips of the six big figures in the middle make these six equilateral triangles, so every angle is 60°.',
    teach: 'Look at one center angle.',
    ask: 'Why is each angle of the six triangles 60°?',
    answer: 'The triangles are equilateral, and every angle of an equilateral triangle measures 60° (the Equilateral Triangle Corollary).',
  }, async (ctx) => {
    ctx.say();
    const st = S.si;
    await ctx.play(dimStandIn(1, 0.35));
    await ctx.play(LaggedStart(st.center.map((m) => ShowPassingFlash(m, { color: K.text, runTime: 0.6, strokeWidth: 5 })), { lagRatio: 0.35 }));
    S.hMark0 = angMark(ctx, O, polar(O, HK.TIP, HK.H1), polar(O, HK.TIP, HK.H2), { label: deg(60), rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(S.hMark0.show());
  });

  beat('center-60', {
    learn: 'Extend that angle’s sides to the circle. It’s a central angle, so the arc between its sides, its front arc, measures 60° too.',
    teach: 'Look at the teal front arc.',
    ask: 'Why does the front arc of the 60° angle at the center measure 60°?',
    answer: 'The angle is a central angle, and a minor arc measures the same as its central angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(dimStandIn(0.3, 0.2));
    kill(S.hMark0); S.hMark0 = null;
    hookCircle(ctx);
    await hookAngle(ctx);
    S.front = hookFront(ctx);
    await ctx.play(S.front.show({ runTime: 0.8 }));
    await ctx.play(S.front.flash());
  });

  beat('behind-60', {
    learn: 'Its sides also run backward through the vertex. The vertical angle across from it is 60° as well, so it cuts off a back arc of 60°.',
    teach: 'Look at the back arc and the sum.',
    ask: 'Why is the back arc 60°, and what do the two arcs add up to?',
    answer: 'The angle across from the 60° angle is its vertical angle, so it is also 60° (Vertical Angle Theorem); as a central angle it cuts off 60°. Together the arcs make 120°.',
  }, async (ctx) => {
    ctx.say();
    S.hBack = [segMob(V, B1, K.text, 2, 8), segMob(V, B2, K.text, 2, 8)];
    await ctx.play(AnimGroup(S.hBack.map((m) => Create(m, { runTime: 0.7 }))));
    S.vMark = angMark(ctx, V, B1, B2, { color: K.muted, rpx: ctx.narrow ? 18 : 22 });
    await ctx.play(S.vMark.show());
    S.back = hookBack(ctx);
    await ctx.play(S.back.show({ runTime: 0.8 }));
    const Q = (S.eqs = hookEqs(ctx));
    await ctx.play(cam(ctx, HK.BOX, Q.inset(), 0.7));
    await ctx.play(Q.add(sumTex(60, 60), { id: 'sum' }).anim);
  });

  beat('on-circle', {
    learn: 'Now the vertex slides down to the circle, still 60°. It’s inscribed, so the front arc is 120°, and no back arc is left: still 120° in all.',
    teach: 'Watch the vertex slide down.',
    ask: 'With the vertex on the circle, what are the front and back arcs, and why?',
    answer: 'It is an inscribed angle, which measures half its arc, so the front arc is 120°; the sides meet the circle only at the vertex behind it, so the back arc is 0°. Still 120° in all.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.vMark], 0.4));
    S.vMark = null;
    await ctx.play(tweenS('t', 1, 2.2));
    await ctx.play(AnimGroup([S.front.flash(), S.hMark.flash()]));
    await ctx.play(S.eqs.replace('sum', sumTex(120, 0), { key: [[deg(60), deg(120)], [deg(60), deg(0)]], runTime: 1.3 }));
  });

  beat('sum-guess', {
    learn: 'Guess now: with the vertex halfway down, do the front and back arcs still add up to 120°? We’ll check at the end of the lesson.',
    teach: 'Tap one of the three boxes below.',
    ask: 'With the 60° angle’s vertex halfway between the center and the circle, do its front and back arcs add up to less than, exactly, or more than 120°?',
    answer: 'Held until the end of the lesson: exactly 120° (about 89° + 31°), because a secant angle with its vertex inside the circle is half the sum of its two arcs.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideEqs()]));
    S.front.set({ label: '?' }); S.back.set({ label: '?' });
    // dimmer than in the opening: the vertex slides up into the triangles, and its 60° must read over them
    await ctx.play(dimStandIn(0.15, 0.2));
    await ctx.play(tweenS('t', HK.HALF, 1.4));
    const w = (S.opts = sumOptions(ctx));
    await ctx.play(cam(ctx, HK.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    S.pick = await ctx.ask(w, { default: 'same' });
    say(ctx, 'Saved. Your guess waits in its box while we look at lines that cross a circle.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== secants and secant angles
  const IN = WD.IN;
  const inBox = IN.BOX;
  // the vertex P of the secant angle: the plain dot of the first beats, then the secants' P (a handle while dragged)
  const Pf = () => (S.sec ? S.sec.pt('P')() : IN.P);
  // the farther crossing of each side: A on the line at 120°, B on the line at 60°
  const Af = () => FIG.exit(O, IN.R, Pf(), IN.H1), Bf = () => FIG.exit(O, IN.R, Pf(), IN.H2);
  const clip = (p, h) => G.clipLine(p, [p[0] + Math.cos(h * Math.PI / 180), p[1] + Math.sin(h * Math.PI / 180)], inBox);

  beat('secant-def', {
    learn: 'Here is a circle O and a line that crosses it at two points. A line that crosses a circle at two points is called a *secant*.',
    teach: 'Read the card: Secant.',
    ask: 'What is a secant?',
    answer: 'A line that crosses a circle at two points (a tangent touches it at only one).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    await wipe(ctx, 0.6);
    keepPick();
    camNow(ctx, inBox);
    const circ = (S.circ = CH12.circle(ctx.scene, { r: IN.R, width: lw(ctx) }));
    await ctx.play(circ.show({ runTime: 0.9 }));
    const [a, b] = clip(IN.P, IN.H1);
    S.l1 = new PathMob([a, b], { stroke: K.text, width: 2, z: 7, cap: 'round' });
    await ctx.play(Create(S.l1, { runTime: 0.9 }));
    S.l1Dots = FIG.hits(O, IN.R, IN.P, IN.H1).map((h) => dot(h.p, 12));
    await ctx.play(LaggedStart(S.l1Dots.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.5 }));
    S.card = await showCard(ctx, CARDS.secant, inBox);
  });

  beat('secant-angle', {
    learn: 'Two secants cross at P. An angle whose sides lie on them, each side meeting the circle past P, is a *secant angle*.',
    teach: 'Read the card: Secant angle.',
    ask: 'What is a secant angle?',
    answer: 'An angle whose sides lie on two secants of a circle, each side meeting the circle at a point other than the vertex. Here its vertex P is inside the circle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, inBox, {}, 0.7)]));
    const [a, b] = clip(IN.P, IN.H2);
    S.l2 = new PathMob([a, b], { stroke: K.text, width: 2, z: 7, cap: 'round' });
    await ctx.play(Create(S.l2, { runTime: 0.9 }));
    S.l2Dots = FIG.hits(O, IN.R, IN.P, IN.H2).map((h) => dot(h.p, 12));
    S.p0 = [dot(IN.P, 15), name(ctx, 'P', IN.P, [0.38, 0])];
    await ctx.play(LaggedStart([...S.l2Dots, ...S.p0].map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.mark = angMark(ctx, Pf, Af, Bf, { rpx: ctx.narrow ? 24 : 30 });
    await ctx.play(S.mark.show());
    S.card = await showCard(ctx, CARDS.angle, inBox);
  });

  // the arcs of ∠APB: AB (its own, teal) and CD (pink: the vertical angle's arc inside, the near arc outside)
  const arcAB = (ctx) => S.circ.arc('B', 'A', { color: K.teal, width: 5, size: ctx.narrow ? 16 : 18 });
  const arcCD = (ctx) => S.circ.arc('C', 'D', { color: K.pink, width: 5, size: ctx.narrow ? 16 : 18 });
  const cP = (id) => S.circ.pt(id);

  beat('inside-fig', {
    learn: 'With the points named, $\\angle APB$ cuts off arc AB, and its vertical angle ∠CPD cuts off arc CD on the other side of P.',
    teach: 'Compare arc AB and arc CD.',
    ask: 'Which arcs belong to ∠APB, with its vertex P inside the circle?',
    answer: 'Arc AB, the arc inside ∠APB, and arc CD, the arc inside its vertical angle ∠CPD, on the other side of P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, inBox, {}, 0.7)]));
    // the plain lines become the secants, which name their crossings A, D (line at 120°) and B, C (line at 60°)
    const sec = (S.sec = CH12.secants(ctx.scene, S.circ, { P: IN.P, lines: [{ h: IN.H1, names: ['A', 'D'] }, { h: IN.H2, names: ['B', 'C'] }], box: inBox }));
    const names = ['A', 'B', 'C', 'D'].flatMap((n) => S.circ._entry(n).mobs());
    kill(S.l1, S.l2, S.l1Dots, S.l2Dots, S.p0);
    S.l1 = S.l2 = S.l1Dots = S.l2Dots = S.p0 = null;
    ctx.scene.add(...sec.mobs.filter((m) => !names.includes(m)));
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((n) => AnimGroup(S.circ._entry(n).mobs().map((m) => (m instanceof Label ? Write(m, { runTime: 0.5 }) : FadeIn(m, { runTime: 0.4 }))))), { lagRatio: 0.4 }));
    S.mark.set({ label: deg(60) });
    S.arcAB = arcAB(ctx);
    await ctx.play(AnimGroup([S.arcAB.show({ runTime: 0.8 }), S.mark.flash()]));
    S.vMark = angMark(ctx, Pf, cP('C'), cP('D'), { color: K.muted, rpx: ctx.narrow ? 18 : 22 });
    S.arcCD = arcCD(ctx);
    await ctx.play(AnimGroup([S.vMark.show(), S.arcCD.show({ runTime: 0.8 })]));
  });

  beat('inside-need', {
    learn: 'We can measure an inscribed angle by its arc: it’s half. But $\\angle APB$ isn’t inscribed, because its vertex P isn’t on the circle.',
    teach: 'Compare the gray angle to $\\angle APB$.',
    ask: 'Why can’t we use the Inscribed Angle Theorem on ∠APB directly?',
    answer: 'Its vertex P is inside the circle, not on it, so ∠APB is not an inscribed angle.',
  }, async (ctx) => {
    ctx.say();
    // a reminder: a gray inscribed angle on arc AB, with "half of arc AB"
    const g = polar(O, IN.R, IN.GHOST);
    const gs = [segMob(g, cP('A'), K.muted, 1.5, 8), segMob(g, cP('B'), K.muted, 1.5, 8)];
    const gm = angMark(ctx, g, cP('A'), cP('B'), { color: K.muted, rpx: ctx.narrow ? 26 : 32 });
    const gl = gnote(ctx, '½ arc AB', [g[0] - 0.65, g[1] - 0.58]);
    const gd = dot(g, 12);
    await ctx.play(AnimGroup([FadeIn(gd, { runTime: 0.4 }), ...gs.map((m) => Create(m, { runTime: 0.7 })), gm.show(), Write(gl, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([gm.flash(), S.arcAB.flash()]));
    await ctx.wait(0.6);
    await ctx.play(S.mark.flash());
    await ctx.play(FadeOut(live([gd, gs, gm, gl]), { runTime: 0.6 }));
  });

  beat('inside-idea', {
    learn: 'Idea: make $\\angle APB$ an exterior angle of a triangle with its other two corners on the circle. Which chord, joining two points, does it?',
    teach: 'Ask: which chord would help?',
    ask: 'Which chord, joining two of A, B, C and D, makes ∠APB an exterior angle of a triangle whose other two corners lie on the circle?',
    answer: 'Chord BD (or AC). It makes △BPD, whose corners B and D lie on the circle, so its angles there are inscribed angles. A, P and D lie on one line, so ∠APB sits just outside the triangle at P: an exterior angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((n) => Indicate(S.circ._entry(n).label, { scale: 1.3, runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(S.mark.flash());
  });

  // a white flash running along the line from p to q: a triangle's side running on through a point
  const runOn = (p, q) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: K.text, width: 3 }), { color: K.text, strokeWidth: 6, runTime: 0.9, width: 0.4 });
  beat('inside-chord', {
    learn: 'Draw chord BD to make △BPD. Its angle at D has sides DP and DB, and DP runs on to A, so it is ∠ADB, which intercepts arc AB.',
    teach: 'Watch chord BD, then the angle at D.',
    ask: 'Chord BD makes △BPD. Which inscribed angle is the triangle’s angle at D, and which arc does it intercept?',
    answer: 'Its sides are DP and DB, and DP runs on through P to A, so the angle at D is ∠ADB, an inscribed angle that intercepts arc AB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim([S.vMark], 0.4));
    S.vMark = null;
    S.chord = segMob(cP('B'), cP('D'), K.text, 2, 9);
    await ctx.play(Create(S.chord, { runTime: 0.8 }));
    S.tri = fillMob(() => [cP('B')(), Pf(), cP('D')()], K.text, 0.1);
    await ctx.play(FadeIn(S.tri, { runTime: 0.5 }));
    await ctx.play(runOn(cP('D'), cP('A')));
    S.angD = angMark(ctx, cP('D'), cP('A'), cP('B'), { color: K.text, width: 2, rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(AnimGroup([S.angD.show(), S.arcAB.flash()]));
  });

  beat('inside-at-b', {
    learn: 'Its angle at B has sides BP and BD, and BP runs on to C, so it is ∠CBD, which intercepts arc CD.',
    teach: 'Look at the angle at B.',
    ask: 'Which inscribed angle is the angle of △BPD at B, and which arc does it intercept?',
    answer: 'Its sides are BP and BD, and BP runs on through P to C, so the angle at B is ∠CBD, an inscribed angle that intercepts arc CD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(runOn(cP('B'), cP('C')));
    S.angB = [angMark(ctx, cP('B'), cP('C'), cP('D'), { color: K.text, width: 2, rpx: ctx.narrow ? 20 : 24 }), angMark(ctx, cP('B'), cP('C'), cP('D'), { color: K.text, width: 2, rpx: ctx.narrow ? 25 : 30 })];
    await ctx.play(AnimGroup([...S.angB.map((m) => m.show()), S.arcCD.flash()]));
  });

  const EXT_SAY = {
    sum: 'The sum: by the Exterior Angle Sum Theorem, an exterior angle equals the two angles of the triangle away from it.',
    diff: 'Not a difference: by the Exterior Angle Sum Theorem, an exterior angle is the sum of the triangle’s two far angles.',
    inner: 'Not ∡BPD, the triangle’s own angle at P. An exterior angle is the sum of the two far angles (Exterior Angle Sum Theorem).',
  };
  beat('ext-guess', {
    learn: 'A, P and D lie on one line, so $\\angle APB$ is an exterior angle of △BPD, at P. What does $\\measuredangle APB$ equal?',
    teach: 'Tap one of the three boxes below.',
    ask: 'A, P and D lie on one line, so ∠APB is an exterior angle of △BPD. What does ∡APB equal: ∡ADB + ∡CBD, ∡ADB − ∡CBD, or ∡BPD?',
    answer: '∡ADB + ∡CBD: by the Exterior Angle Sum Theorem an exterior angle of a triangle equals the sum of the two remote interior angles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([runOn(cP('A'), cP('D')), S.mark.flash()]));
    const items = [{ id: 'sum', text: `${ma('ADB')} + ${ma('CBD')}`, tex: true }, { id: 'diff', text: `${ma('ADB')} - ${ma('CBD')}`, tex: true }, { id: 'inner', text: ma('BPD'), tex: true }];
    const w = (S.opts = options(ctx, items, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, inBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sum' });
    say(ctx, EXT_SAY[g] || EXT_SAY.sum, '∡APB = ∡ADB + ∡CBD.');
    await ctx.play(w.reveal('sum'));
    await ctx.play(AnimGroup([S.angD.flash(), ...S.angB.map((m) => m.flash()), S.mark.flash()]));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('inside-sum', {
    learn: 'So $\\measuredangle APB = \\measuredangle ADB + \\measuredangle CBD$: the angle at P is the sum of two inscribed angles, each intercepting one of the arcs.',
    teach: 'Read the equation.',
    ask: 'What equation does the Exterior Angle Sum Theorem give for ∡APB?',
    answer: '∡APB = ∡ADB + ∡CBD, where ∠ADB intercepts arc AB and ∠CBD intercepts arc CD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts()]));
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(cam(ctx, inBox, Q.inset(), 0.7));
    await ctx.play(Q.add(`${ma('APB')} = ${ma('ADB')} + ${ma('CBD')}`, { id: 'e' }).anim);
    await ctx.play(Q.note(`\\text{exterior angle of }\\triangle BPD`, { id: 'why', near: 'e' }).anim);
    await ctx.play(AnimGroup([S.angD.flash(), S.arcAB.flash()]));
    await ctx.play(AnimGroup([...S.angB.map((m) => m.flash()), S.arcCD.flash()]));
  });

  beat('inside-tmt', {
    learn: 'By the Inscribed Angle Theorem, an inscribed angle is half its arc. So $\\measuredangle ADB$ becomes half of arc AB, and $\\measuredangle CBD$ half of arc CD.',
    teach: 'Watch the angles become half-arcs.',
    ask: 'What does ∡APB = ∡ADB + ∡CBD become when each inscribed angle is replaced by half its arc?',
    answer: '∡APB = ½ mAB + ½ mCD (arcs AB and CD), by the Inscribed Angle Theorem.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('why'));
    await ctx.play(Q.note('\\text{Inscribed Angle Theorem}', { id: 'why', near: 'e' }).anim);
    await ctx.play(Q.replace('e', `${ma('APB')} = ${half}\\,${mA('AB')} + ${half}\\,${mA('CD')}`, { key: [[ma('ADB'), mA('AB')], [ma('CBD'), mA('CD')]], runTime: 1.4 }));
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
  });

  beat('inside-card', {
    learn: 'Take the half out of both terms: $\\measuredangle APB$ is half the sum of arc AB and arc CD. That’s the Inside Secant Angle Theorem.',
    teach: 'Read the Inside Secant card.',
    ask: 'What does the Inside Secant Angle Theorem say?',
    answer: 'A secant angle with its vertex inside the circle measures half the sum of its own arc and its vertical angle’s arc: ∡APB = ½(mAB + mCD).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('why'));
    await ctx.play(Q.replace('e', `${ma('APB')} = ${half}(${mA('AB')} + ${mA('CD')})`, { runTime: 1.3 }));
    S.card = await showCard(ctx, CARDS.inside, inBox);
  });

  // ---- the drags: P is a handle; the readout shows the two arcs and what the theorem makes of them
  const arcs = () => FIG.arcs(O, IN.R, Pf(), IN.H1, IN.H2);
  beat('inside-drag', {
    learn: 'Drag the white dot P to three spots inside the circle. The angle stays 60°. Watch arc AB, arc CD and half their sum.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'As P moves around inside the circle with the angle kept at 60°, what happens to the two arcs and to half their sum?',
    answer: 'The arcs change, one growing as the other shrinks, but their sum stays 120° and half of it stays 60°, the angle.',
  }, async (ctx) => {
    ctx.say();
    // the center's dot and name fade too: with P just below O, the 60° above P would sit on them
    const center = S.circ.mobs.filter((m) => (m instanceof Dot && FIG.dist(m.p, O) < 1e-6) || (m instanceof Label && m.content === '\\mathrm{O}'));
    await ctx.play(group([hideCard(), hideEqs(), fadeAnim([S.chord, S.tri, S.angD, ...S.angB, ...center], 0.5)]));
    S.chord = S.tri = S.angD = S.angB = null;
    const proj = CH12.inDisk(O, IN.R, { margin: IN.MARGIN, snap: IN.SNAP });
    const h = (S.hP = CH12.handle(ctx.scene, IN.P, { id: 'P', label: '', project: proj }));
    S.sec.setP(h.p);
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ab', label: mA('AB'), value: () => arcs().own, unit: '°', color: K.teal },
      { id: 'cd', label: mA('CD'), value: () => arcs().other, unit: '°', color: K.pink },
      { id: 'sum', label: '\\text{sum}', sum: ['ab', 'cd'], unit: '°', total: 120 },
      { id: 'half', label: `${half}\\,\\text{sum}`, value: () => (arcs().own + arcs().other) / 2, unit: '°', color: K.lav },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, inBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, IN.P, IN.GAP,
      () => say(ctx, 'The arcs trade sizes, but half their sum stays 60°. With P at the center, it’s ½(60° + 60°): just a central angle.', 'Half the sum stays 60°.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== the vertex outside
  const OUT = WD.OUT;
  const outBox = OUT.BOX;
  const entryMobs = (...ids) => ids.flatMap((n) => S.circ._entry(n).mobs());
  beat('outside-fig', {
    learn: 'Now P slides outside the circle, the angle still 60°. Each side crosses the circle twice: near at C and D, far at A and B.',
    teach: 'Find the far and near arcs.',
    ask: 'With P outside the circle, where do the sides of ∠APB cross it, and which arcs lie inside the angle?',
    answer: 'Each side crosses twice: C and D near P, A and B far from it. Both arcs, the far arc AB and the near arc CD, lie inside the angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideRead()]));
    const now = Pf();
    kill(S.hP.mobs); S.hP = null;
    S.sec.setP(now);
    await ctx.play(group([fadeAnim([S.vMark, S.arcCD.mobs, entryMobs('C', 'D')], 0.5)]));
    S.vMark = null;
    // outside, the near arc sits just above P, with no room for the 60° inside the angle: a tighter mark, and its
    // measure moves out to the right of P
    S.mark.set({ rpx: ctx.narrow ? 16 : 20, label: '' });
    S.outLab = new Label(deg(60), { at: () => { const q = Pf(); return [q[0] + (ctx.narrow ? 0.7 : 0.6), q[1] - 0.1]; }, size: ctx.narrow ? 15 : 17, color: K.lav, z: 13 });
    await ctx.play(AnimGroup([S.sec.moveTo(OUT.P, { runTime: 2 }), cam(ctx, outBox, {}, 2)]));
    await ctx.play(FadeIn(S.outLab, { runTime: 0.4 }));
    // the near crossings take their names: C on A's line, D on B's line
    S.sec.rename(0, ['A', 'C']);
    // C and D sit close above P: set their names off to the sides so they clear P's name
    S.circ._entry('C').nameDir = 210;
    S.circ._entry('D').nameDir = 330;
    await ctx.play(LaggedStart(['C', 'D'].map((n) => AnimGroup(S.circ._entry(n).mobs().map((m) => (m instanceof Label ? Write(m, { runTime: 0.5 }) : FadeIn(m, { runTime: 0.4 }))))), { lagRatio: 0.4 }));
    await ctx.play(S.arcCD.show({ runTime: 0.7 }));
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash(), S.mark.flash(), Indicate([S.outLab], { scale: 1.25 })]));
  });

  const OUT_SAY = {
    diff: 'Half the difference of the arcs, the far arc minus the near arc. Here’s why.',
    sum: 'Not this time: the near arc takes away from the far one. It’s half the difference. Here’s why.',
    far: 'Close, but the near arc takes some away. It’s half the difference of the arcs. Here’s why.',
  };
  beat('outside-guess', {
    learn: 'With P outside, both arcs lie inside the angle: the far arc AB and the near arc CD. Which do you think $\\measuredangle APB$ equals?',
    teach: 'Tap one of the three boxes below.',
    ask: 'With P outside the circle, does ∡APB equal half the far arc minus the near arc, half the sum of the arcs, or half the far arc alone?',
    answer: 'Half the far arc minus the near arc, ½(mAB − mCD); the proof that follows shows why.',
  }, async (ctx) => {
    ctx.say();
    // the arcs by their new names, so the boxes stay one line wide on a phone
    const far = '\\text{far}', near = '\\text{near}';
    const items = [{ id: 'diff', text: `${half}(${far} - ${near})`, tex: true }, { id: 'sum', text: `${half}(${far} + ${near})`, tex: true }, { id: 'far', text: `${half}\\,${far}`, tex: true }];
    const w = (S.opts = options(ctx, items, { layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, outBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'diff' });
    say(ctx, OUT_SAY[g] || OUT_SAY.diff, '∡APB = ½(far arc − near arc).');
    await ctx.play(w.reveal('diff'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('outside-idea', {
    learn: 'Now find a triangle with $\\angle APB$ inside it and an inscribed angle as its exterior angle. Which chord, joining two points, makes it?',
    teach: 'Ask: which chord helps now?',
    ask: 'With P outside the circle, which chord makes a triangle with ∠APB as one of its own angles and an inscribed angle as an exterior angle?',
    answer: 'Chord AD (or BC). It makes △PAD, with ∠APB as its angle at P. P, D and B lie on one line, so the inscribed angle ∠ADB is an exterior angle of △PAD at D.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), cam(ctx, outBox, {}, 0.7)]));
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((n) => Indicate(S.circ._entry(n).label, { scale: 1.3, runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(S.mark.flash());
  });

  beat('outside-chord', {
    learn: 'Draw chord AD: △PAD. Its angle at A has sides AP and AD, and AP passes through C, so it is ∠CAD, which intercepts the near arc CD.',
    teach: 'Watch chord AD, then the angle at A.',
    ask: 'Chord AD makes △PAD. Which inscribed angle is the triangle’s angle at A, and which arc does it intercept?',
    answer: 'Its sides are AP and AD, and AP passes through C, so the angle at A is ∠CAD, an inscribed angle that intercepts the near arc CD.',
  }, async (ctx) => {
    ctx.say();
    S.chord = segMob(cP('A'), cP('D'), K.text, 2, 9);
    await ctx.play(Create(S.chord, { runTime: 0.8 }));
    S.tri = fillMob(() => [Pf(), cP('A')(), cP('D')()], K.text, 0.1);
    await ctx.play(FadeIn(S.tri, { runTime: 0.5 }));
    await ctx.play(runOn(cP('A'), Pf));
    S.angB = [angMark(ctx, cP('A'), cP('C'), cP('D'), { color: K.text, width: 2, rpx: ctx.narrow ? 30 : 38 }), angMark(ctx, cP('A'), cP('C'), cP('D'), { color: K.text, width: 2, rpx: ctx.narrow ? 35 : 44 })];
    await ctx.play(AnimGroup([...S.angB.map((m) => m.show()), S.arcCD.flash()]));
  });

  beat('outside-at-d', {
    learn: 'One more inscribed angle: ∠ADB, with its vertex D on the circle and its sides running to A and B. It intercepts the far arc AB.',
    teach: 'Look at the angle at D.',
    ask: 'Which arc does ∠ADB, with its vertex D on the circle, intercept?',
    answer: 'The far arc AB: its vertex D is on the circle and its sides run to A and B.',
  }, async (ctx) => {
    ctx.say();
    S.angD = angMark(ctx, cP('D'), cP('A'), cP('B'), { color: K.text, width: 2, rpx: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([S.angD.show(), S.arcAB.flash()]));
  });

  beat('outside-do', {
    learn: 'P, D and B lie on one line, so ∠ADB is an exterior angle of △PAD: it equals $\\angle APB$ + ∠CAD (Exterior Angle Sum Theorem).',
    teach: 'Read the equation.',
    ask: 'Why is ∡ADB = ∡APB + ∡CAD?',
    answer: 'P, D and B are on one line, so ∠ADB is an exterior angle of △PAD; by the Exterior Angle Sum Theorem it equals the sum of the two remote interior angles, ∠APB and ∠CAD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([runOn(Pf, cP('B')), S.angD.flash()]));
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(cam(ctx, outBox, Q.inset(), 0.7));
    await ctx.play(Q.add(`${ma('ADB')} = ${ma('APB')} + ${ma('CAD')}`, { id: 'o' }).anim);
    await ctx.play(Q.note(`\\text{exterior angle of }\\triangle PAD`, { id: 'why', near: 'o' }).anim);
    await ctx.play(AnimGroup([S.mark.flash(), ...S.angB.map((m) => m.flash())]));
  });

  beat('outside-sub', {
    learn: 'We want $\\measuredangle APB$ by itself, so subtract $\\measuredangle CAD$ from both sides of the equation.',
    teach: 'Watch ∡CAD cross over.',
    ask: 'What does subtracting ∡CAD from both sides of ∡ADB = ∡APB + ∡CAD give?',
    answer: '∡APB = ∡ADB − ∡CAD (subtraction property of equality, with the sides turned around).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('why'));
    await ctx.play(Q.replace('o', `${ma('APB')} = ${ma('ADB')} - ${ma('CAD')}`, { runTime: 1.5 }));
  });

  beat('outside-tmt', {
    learn: 'Each inscribed angle is half its arc. Swap $\\measuredangle ADB$ for half of arc AB and $\\measuredangle CAD$ for half of arc CD.',
    teach: 'Watch the angles become half-arcs.',
    ask: 'What does ∡APB = ∡ADB − ∡CAD become when each inscribed angle is replaced by half its arc?',
    answer: '∡APB = ½ mAB − ½ mCD (the far arc AB and the near arc CD), by the Inscribed Angle Theorem.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.note('\\text{Inscribed Angle Theorem}', { id: 'why', near: 'o' }).anim);
    await ctx.play(Q.replace('o', `${ma('APB')} = ${half}\\,${mA('AB')} - ${half}\\,${mA('CD')}`, { key: [[ma('ADB'), mA('AB')], [ma('CAD'), mA('CD')]], runTime: 1.4 }));
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
  });

  beat('outside-card', {
    learn: 'Take the half out: $\\measuredangle APB$ is half the difference of the arcs, the far arc minus the near one: the Outside Secant Angle Theorem.',
    teach: 'Read the Outside Secant card.',
    ask: 'What does the Outside Secant Angle Theorem say?',
    answer: 'A secant angle with its vertex outside the circle measures half the difference of its arcs, the far arc minus the near arc: ∡APB = ½(mAB − mCD).',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('why'));
    await ctx.play(Q.replace('o', `${ma('APB')} = ${half}(${mA('AB')} - ${mA('CD')})`, { runTime: 1.3 }));
    S.card = await showCard(ctx, CARDS.outside, outBox);
  });

  beat('outside-drag', {
    learn: 'Drag the white dot P to three spots outside the circle. The angle stays 60°. Watch the two arcs and half their difference.',
    teach: 'Drag the white dot P to 3 spots.',
    ask: 'As P moves outside the circle with the angle kept at 60°, what happens to the arcs and to half their difference?',
    answer: 'Both arcs change, but the far arc stays 120° more than the near arc, so half their difference stays 60°, the angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), hideEqs(), fadeAnim([S.chord, S.tri, S.angD, ...S.angB], 0.5)]));
    S.chord = S.tri = S.angD = S.angB = null;
    const proj = CH12.outDisk(O, IN.R, { margin: OUT.MARGIN, box: OUT.DRAG, snap: OUT.SNAP });
    const h = (S.hP = CH12.handle(ctx.scene, OUT.P, { id: 'P', label: '', project: proj }));
    S.sec.setP(h.p);
    // whole degrees that keep far − near = 120 exactly (the true difference is 120 wherever P is)
    const far = () => Math.round(arcs().own);
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ab', label: `\\text{far } ${mA('AB')}`, value: far, unit: '°', color: K.teal },
      { id: 'cd', label: `\\text{near } ${mA('CD')}`, value: () => far() - 120, unit: '°', color: K.pink },
      { id: 'diff', label: '\\text{difference}', value: () => 120, unit: '°' },
      { id: 'half', label: `${half}\\,\\text{difference}`, value: () => (arcs().own - arcs().other) / 2, unit: '°', color: K.lav },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, outBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, OUT.P, OUT.GAP,
      () => say(ctx, 'Both arcs change as P moves, but half their difference stays 60°, the angle.', 'Half the difference stays 60°.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== your turn: chords LS and FA cross at X
  const YT = WD.YT;
  const YTP = FIG.yt();
  const YT_SAY = {
    r90: 'Yes, 90°: X is inside the circle, so the angle is half of 180°. The chords are perpendicular.',
    r180: '180° is the sum of the arcs. The angle at X is half of that sum. Here’s the step.',
    r45: '45° is a quarter of the arcs’ sum. The angle at X is half of it. Here’s the step.',
  };
  beat('your-turn', {
    learn: 'Your turn. Chords LS and FA cross at X, and arc FL and arc SA add up to 180°. What angle do the chords make at X?',
    teach: 'Tap 90°, 180° or 45° below.',
    ask: 'Chords LS and FA cross at X inside the circle, and arcs FL and SA add up to 180°. What is ∡FXL?',
    answer: '90°: X is inside the circle, so by the Inside Secant Angle Theorem ∡FXL = ½(mFL + mSA) = ½ · 180° = 90°, and LS ⊥ FA.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideRead()]));
    await wipe(ctx);
    keepPick();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    const w = (S.opts = options(ctx, [{ id: 'r90', text: '90°' }, { id: 'r180', text: '180°' }, { id: 'r45', text: '45°' }], { layout: 'row', markWrong: true }));
    camNow(ctx, YT.BOX, merge(w.inset(), Q.inset()));
    const pts = {};
    for (const n of ['F', 'A', 'L', 'S']) pts[n] = FIG.degOf(YTP[n]);
    const circ = (S.circ = CH12.circle(ctx.scene, { r: YT.R, center: false, width: lw(ctx), points: pts }));
    await ctx.play(circ.show({ runTime: 0.9 }));
    S.chords = [segMob(circ.pt('F'), circ.pt('A'), K.text, 2, 8), segMob(circ.pt('L'), circ.pt('S'), K.text, 2, 8)];
    await ctx.play(AnimGroup(S.chords.map((m) => Create(m, { runTime: 0.7 }))));
    S.x = [dot(YT.X, 14), name(ctx, 'X', YT.X, [-0.25, -0.55])];
    await ctx.play(AnimGroup(S.x.map((m) => FadeIn(m, { runTime: 0.4 }))));
    S.arcFL = circ.arc('L', 'F', { color: K.teal, width: 5 });
    S.arcSA = circ.arc('S', 'A', { color: K.pink, width: 5 });
    await ctx.play(AnimGroup([S.arcFL.show({ runTime: 0.8 }), S.arcSA.show({ runTime: 0.8 })]));
    S.mark = angMark(ctx, YT.X, circ.pt('F'), circ.pt('L'), { label: '?', rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(S.mark.show());
    await ctx.play(Q.add(`${mA('FL')} + ${mA('SA')} = ${deg(180)}`, { id: 'g' }).anim);
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'r90' });
    say(ctx, YT_SAY[pick] || YT_SAY.r90, '∡FXL is 90°, half of 180°.');
    await ctx.play(w.reveal('r90'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'X is inside the circle, so $\\measuredangle FXL$ is half the sum of arc FL and arc SA (its vertical angle’s arc): ½ · 180° = 90°. So LS ⊥ FA.',
    teach: 'Watch 180° fly in.',
    ask: 'Why is ∡FXL = 90°?',
    answer: 'By the Inside Secant Angle Theorem, ∡FXL = ½(mFL + mSA), and the given says the arcs add to 180°, so ∡FXL = ½ · 180° = 90°: LS ⊥ FA.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs, circ = S.circ;
    await ctx.play(group([hideOpts(), cam(ctx, YT.BOX, Q.inset(), 0.7)]));
    S.vMark = angMark(ctx, YT.X, circ.pt('A'), circ.pt('S'), { color: K.muted, rpx: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([S.vMark.show(), S.mark.flash(), S.arcFL.flash(), S.arcSA.flash()]));
    await ctx.play(Q.add(`${ma('FXL')} = ${half}(${mA('FL')} + ${mA('SA')})`, { id: 'y' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('y', `${ma('FXL')} = ${half} \\cdot ${deg(180)}`, { extra: ['g'], key: [[`(${mA('FL')} + ${mA('SA')})`, null]], runTime: 1.4 }));
    await ctx.play(Q.append('y', `= ${tc(K.lav, deg(90))}`, { runTime: 0.8 }));
    S.mark.set({ label: 'measure', right: 'auto' });
    await ctx.play(S.mark.flash());
  });

  // ================================================================== the hook resolved
  const BACK_SAY = {
    same: 'Right: exactly 120°, wherever the vertex sits inside. The front arc grows just as much as the back arc shrinks.',
    more: 'The front arc does grow, but the back arc shrinks just as much. Still exactly 120°: twice the 60° angle.',
    less: 'The back arc does shrink, but the front arc grows just as much. Still exactly 120°: twice the 60° angle.',
  };
  beat('escher-back', {
    learn: 'Back to the stand-in. Halfway down, the front arc is 89° and the back arc 31°: 120°, twice 60°, by the Inside Secant Angle Theorem.',
    teach: 'Compare your guess with the arcs.',
    ask: 'With the 60° angle’s vertex halfway down, what do the front and back arcs add up to? (The guess from the start is judged here.)',
    answer: 'Exactly 120° (89° + 31°): by the Inside Secant Angle Theorem the angle is half the sum of its two arcs, so the arcs always add up to twice 60°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideEqs()]));
    await wipe(ctx);
    keepPick();
    const w = (S.opts = sumOptions(ctx));
    w.setDraft(S.pick || 'same');
    w.lock();
    camNow(ctx, HK.BOX, w.inset());
    S.t = 0;
    await drawStandIn(ctx, 0.5);
    await ctx.play(w.show());
    // dimmer than in the opening: the vertex slides up into the triangles, and its 60° must read over them
    await ctx.play(dimStandIn(0.15, 0.2));
    hookCircle(ctx);
    await hookAngle(ctx);
    S.hBack = [segMob(V, B1, K.text, 2, 8), segMob(V, B2, K.text, 2, 8)];
    S.front = hookFront(ctx); S.back = hookBack(ctx);
    await ctx.play(AnimGroup([...S.hBack.map((m) => Create(m, { runTime: 0.6 })), S.front.show({ runTime: 0.7 }), S.back.show({ runTime: 0.7 })]));
    const Q = (S.eqs = hookEqs(ctx));
    await ctx.play(cam(ctx, HK.BOX, merge(w.inset(), Q.inset()), 0.7));
    await ctx.play(Q.add(sumTex(60, 60), { id: 'sum' }).anim);
    await ctx.play(tweenS('t', HK.HALF, 2));
    const a = FIG.arcs(O, HK.R, V(), HK.H2, HK.H1);
    await ctx.play(Q.replace('sum', sumTex(Math.round(a.own), Math.round(a.other)), { key: [[deg(60), deg(Math.round(a.own))], [deg(60), deg(Math.round(a.other))]], runTime: 1.3 }));
    say(ctx, BACK_SAY[S.pick] || BACK_SAY.same, 'Still 120°: 89° + 31°.');
    await ctx.play(w.reveal('same'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    { row: 'Vertex at the center: the angle equals its arc.', icon: (b) => FIG.icon(b, 'center') },
    { row: 'Vertex on the circle: half of its arc.', icon: (b) => FIG.icon(b, 'on') },
    { row: 'Vertex inside: half the sum of its arc and its vertical angle’s arc.', icon: (b) => FIG.icon(b, 'inside') },
    { row: 'Vertex outside: half the difference, far arc minus near arc.', icon: (b) => FIG.icon(b, 'outside') },
  ];
  beat('takeaway', {
    learn: 'What to keep: an angle whose sides cross a circle is measured by the arcs it cuts off. Where its vertex sits decides how.',
    teach: 'Read the four rows.',
    ask: 'How is an angle whose sides cross a circle measured, for each place its vertex can sit?',
    answer: 'At the center it equals its arc; on the circle it is half its arc; inside, half the sum of its arc and its vertical angle’s arc; outside, half the far arc minus the near arc.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideOpts(), hideEqs()]));
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: in an eclipse, lines touching both the sun and the moon edge the moon’s shadow. Are the two pieces from E to the moon equal?',
    teach: 'Next: Tangent Segments',
    ask: 'From the point E where the shadow’s edges meet, two tangent lines reach the moon’s circle. Are the two pieces from E to the circle equal?',
    answer: 'The next lesson shows they are: the two tangent segments from a point outside a circle always have equal lengths.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    const T = FIG.teaser(ctx);
    const sz = ctx.narrow ? 12 : 14;
    // "moon" sits below the lower shadow line, which passes just under the moon
    const words = [gnote(ctx, 'sun', [TZ.SUN[0], TZ.SUN[1] - TZ.SR - 0.45], { size: sz }), gnote(ctx, 'moon', [TZ.MOON[0], TZ.MOON[1] - TZ.MR - (ctx.narrow ? 0.95 : 0.7)], { size: sz }),
      gnote(ctx, 'earth', [T.E[0] + 0.8, -2.6], { size: sz, align: 'left' }), gnote(ctx, 'not to scale', [TZ.BOX[0] + 0.2, TZ.BOX[1] + 0.3], { size: ctx.narrow ? 11 : 13, align: 'left' })];
    await ctx.play(AnimGroup([Create(T.sun, { runTime: 0.8 }), Create(T.moon, { runTime: 0.6 }), Create(T.earth, { runTime: 0.8 })]));
    await ctx.play(AnimGroup(words.map((m) => FadeIn(m, { runTime: 0.5 }))));
    await ctx.play(LaggedStart(T.lines.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }));
    const e = [dot(T.E, 14), name(ctx, 'E', T.E, [ctx.narrow ? 0.75 : 0.4, 0])]; // a phone draws this wide figure small: the name sits further off
    await ctx.play(AnimGroup(e.map((m) => FadeIn(m, { runTime: 0.4 }))));
    const qs = T.moonPts.map((p) => {
      const m = [(p[0] + T.E[0]) / 2, (p[1] + T.E[1]) / 2], s = Math.sign(p[1]);
      return gnote(ctx, '?', [m[0], m[1] + s * (ctx.narrow ? 0.8 : 0.5)], { size: ctx.narrow ? 18 : 22 });
    });
    await ctx.play(AnimGroup(qs.map((m) => Write(m, { runTime: 0.5 }))));
  });

  root.LESSON = { title: 'Secant Angles', beats,
    tint: [['front arc', K.teal, 'text'], ['back arc', K.pink, 'text'], ['secant angle', K.lav, 'text'],
      ['\\angle APB', K.lav, 'tex'], ['\\measuredangle APB', K.lav, 'tex'], [og('AB'), K.teal, 'tex'], [og('CD'), K.pink, 'tex'],
      ['arc AB', K.teal, 'text'], ['arc CD', K.pink, 'text'],
      ['\\measuredangle FXL', K.lav, 'tex'], [og('FL'), K.teal, 'tex'], [og('SA'), K.pink, 'tex'], ['arc FL', K.teal, 'text'], ['arc SA', K.pink, 'text']] };
})(window);
