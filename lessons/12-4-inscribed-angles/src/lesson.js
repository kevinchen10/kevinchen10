// "Inscribed Angles": the opening quote, then the beats, written for someone meeting inscribed angles for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before the proof's trick (radius OB) a beat on what we need and a question on how to get it. Every beat carries its
// own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (theater) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.pick and judged near the end (theater-back).
// Colors, one per quantity: lavender the inscribed angle in focus (and each seat's screen angle); teal the arc it
// intercepts; violet the arc it is inscribed in (one beat), then the diameters; pink the central angle on the same arc;
// gold the radii of the proof. Circles, points and the theater are white and gray. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, P3, degOf, tc } = FIG;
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
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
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
  const segFlash = (p, q, color = K.text, runTime = 0.8, width = 6) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: width, runTime, width: 0.4 });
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
  const ticks = (ctx, p, q, n = 1, color = K.text) => CH5.ticks(ctx.scene, p, q, n, { color, len: 11, z: 14 });
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color: K.muted, z: 18 }, o));
  // an angle mark at v from the direction of p to that of q (the short way)
  const angMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'short', color: K.lav, rpx: ctx.narrow ? 26 : 32, width: 2.5, label: '', labelColor: o.color || K.lav, size: ctx.narrow ? 15 : 17, right: false, z: 13 }, o));
  // the center's name keeps off this mark's number (the way it keeps off a handle's name): with A opposite arc BC, the
  // number sits on the line from A to O
  const keepOff = (mark) => { mark.parts.label.ch12HandleLabel = true; return mark; };
  // a live fill of the polygon through the (function) points
  function fillMob(pts, color, opacity = 0.16) {
    const m = new PathMob(pts().map(at0), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: color, fillOpacity: opacity } });
    m.addUpdater(() => { m.pts = pts().map(at0); });
    return m;
  }

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Inscribed Angle Theorem'))), wait]); } catch (e) { /* measure anyway */ }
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
  // count a release as a new spot when it lands somewhere not tried yet (nor the start); value() rounds it
  const SPOTS = 3;
  function spotCounter(ctx, h, value, start, n, onDone) {
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    let told = st.spots.length >= n;
    h.on('release', (ev) => {
      const v = value(ev.p);
      if (st.spots.length < n && v !== start && !st.spots.includes(v)) st.spots.push(v);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.spots.length >= n) { told = true; onDone(); }
    });
    return () => st.spots.length >= n;
  }
  const counter = (ctx, word = 'spots') => ({ id: 'n', text: () => `${word}: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted });

  // ---- KaTeX bits
  const og = (s) => `\\overgroup{${s}}`;
  const mA = (s) => `m${og(s)}`;
  const deg = (v) => `${v}^\\circ`;
  const ma = (s) => `\\measuredangle ${s}`;

  // ---- cards (our wording)
  const CARDS = {
    inscribed: { name: 'Inscribed angle', text: 'An inscribed angle has its vertex on a circle, and each of its sides crosses the circle at a second point.' },
    theorem: { name: 'Inscribed Angle Theorem', text: 'An inscribed angle measures half of the arc it intercepts.' },
    same: { name: 'Same Arc Corollary', text: 'Inscribed angles that intercept one arc, or arcs of equal measure, are equal.' },
    semi: { name: 'Semicircle Corollary', text: 'If an inscribed angle’s sides pass through the two ends of a diameter, the angle is 90°.' },
  };

  // ---- tints (each quantity in the color it is drawn in)
  const T_A = [['\\angle A', K.lav, 'tex'], ['\\measuredangle A', K.lav, 'tex']];
  const T_BC = [['arc BC', K.teal, 'text'], ['Arc BC', K.teal, 'text'], [og('BC'), K.teal, 'tex']];
  const T_BOC = [['\\angle BOC', K.pink, 'tex'], ['\\measuredangle BOC', K.pink, 'tex']];
  const off = (list) => list.map(([p]) => [p, null]);

  // ================================================================== the hook: a theater, seen from above
  const TH = WD.TH;
  const thP = (d) => polar(O, TH.R, d);
  const tL = thP(TH.L), tH = thP(TH.H);
  // two gray sight lines from a seat to the screen's ends
  const sight = (p, color = K.muted) => [segMob(p, tL, color, 1.5, 7), segMob(p, tH, color, 1.5, 7)];
  const screenAngle = (ctx, p, o = {}) => angMark(ctx, p, tL, tH, Object.assign({ rpx: ctx.narrow ? 24 : 30 }, o));
  async function drawTheater(ctx, runTime = 1) {
    const T = (S.th = FIG.theater(ctx));
    await ctx.play(AnimGroup([Create(T.room, { runTime: 0.7 * runTime }), Create(T.booth, { runTime: 0.5 * runTime }), Write(T.boothLab, { runTime: 0.5 * runTime })]));
    await ctx.play(LaggedStart(T.rows.map((row) => AnimGroup(row.map((m) => FadeIn(m, { runTime: 0.4 * runTime })))), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([Create(T.screen, { runTime: 0.6 * runTime }), Write(T.nameL, { runTime: 0.5 * runTime }), Write(T.nameH, { runTime: 0.5 * runTime }), Write(T.screenLab, { runTime: 0.5 * runTime }), FadeIn(T.note, { runTime: 0.5 * runTime })]));
    return T;
  }
  async function lightSeat(ctx, p, name, dir, o = {}) {
    const st = FIG.seat(ctx, p, name, dir);
    const lines = sight(p);
    const mark = screenAngle(ctx, p, o);
    await ctx.play(AnimGroup(st.mobs.map((m) => FadeIn(m, { runTime: 0.4 }))));
    await ctx.play(AnimGroup(lines.map((m) => Create(m, { runTime: 0.7 }))));
    await ctx.play(mark.show());
    return { seat: st, lines, mark, mobs: [...st.mobs, ...lines, mark] };
  }
  const SEAT_ITEMS = [{ id: 'larger', text: 'A’s is larger' }, { id: 'same', text: 'They’re equal' }, { id: 'smaller', text: 'A’s is smaller' }];
  const seatOptions = (ctx) => options(ctx, SEAT_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });
  // seat names: F to its right, P to its right (the booth is below it), A to its left
  const DIR = { F: [0.45, -0.2], P: [0.45, -0.2], A: [-0.45, 0] };

  beat('theater', {
    learn: 'Sit close to the front of a theater, and a wide screen is hard to take in at once. The angle it makes at your eyes, the *screen angle*, is huge.',
    teach: 'Look at the angle at the front seat F.',
    ask: 'Why is a wide screen hard to take in from a seat near the front?',
    answer: 'The angle the screen’s two ends make at your eyes, the screen angle, is very large there (about 106° in the drawing).',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.tint([['screen angle', K.lav, 'text'], ['screen angles', K.lav, 'text']]);
    ctx.say();
    camNow(ctx, TH.BOX);
    await drawTheater(ctx);
    S.seatF = await lightSeat(ctx, TH.F, 'F', DIR.F, { rpx: ctx.narrow ? 20 : 26 });
  });

  beat('back-row', {
    learn: 'From P, the middle seat in the last row, right under the projection booth, the screen angle is much smaller.',
    teach: 'Compare the angles at F and at P.',
    ask: 'How does the screen angle at P, in the back row, compare with the one at the front seat F?',
    answer: 'It is much smaller (40° against about 106° in the drawing): the screen looks narrower from the back.',
  }, async (ctx) => {
    ctx.say();
    S.seatP = await lightSeat(ctx, thP(TH.P), 'P', DIR.P, { rpx: ctx.narrow ? 30 : 38 });
    await ctx.play(AnimGroup([S.seatF.mark.flash(), S.seatP.mark.flash()]));
  });

  beat('farther', {
    learn: 'So it’s tempting to think the screen angle shrinks at every seat farther back. Let’s test that idea with one more seat.',
    teach: 'Ask: smaller at every seat farther back?',
    ask: 'Does the screen angle get smaller at every seat that is farther from the screen?',
    answer: 'That is the tempting idea; the lesson tests it with seat A and finds it is not so.',
  }, async (ctx) => {
    ctx.say();
    // the front seat dims: only P's angle stays in focus
    await ctx.play(AnimGroup(S.seatF.mobs.filter((m) => m !== S.seatF.seat.dot && m !== S.seatF.seat.lab).map((m) => Transform(m, { opacity: 0.3 }, { runTime: 0.6 }))));
    await ctx.play(S.seatP.mark.flash());
  });

  beat('seat-a', {
    learn: 'Here’s seat A. It’s closer to the screen than P is, but off to one side.',
    teach: 'Look at seat A, left of P.',
    ask: 'Where is seat A compared with P?',
    answer: 'Closer to the screen than P, but off to the left side.',
  }, async (ctx) => {
    ctx.say();
    S.seatA = await lightSeat(ctx, thP(TH.A), 'A', DIR.A, { color: K.muted, label: '?', labelColor: K.muted, rpx: ctx.narrow ? 30 : 38 });
  });

  beat('seat-guess', {
    learn: 'Guess now: how does A’s screen angle compare with P’s? We’ll check at the end of the lesson.',
    teach: 'Tap one of the three boxes below.',
    ask: 'How does the screen angle at seat A compare with the one at P: larger, equal or smaller?',
    answer: 'Held until the end of the lesson: they are equal (both 40°), because A and P lie on one circle through the screen’s ends.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = seatOptions(ctx));
    await ctx.play(cam(ctx, TH.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    S.pick = await ctx.ask(w, { default: 'same' });
    say(ctx, 'Saved. Your guess waits in its box while we study angles whose vertex sits on a circle.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== inscribed angles and their arcs
  const CI = WD.CIRC;
  const ciBox = CI.BOX;
  const pA = () => S.circ.pt('A')(), pB = () => S.circ.pt('B')(), pC = () => S.circ.pt('C')();
  const angA = () => FIG.angleAt(pA(), pB(), pC());

  beat('inscribed-def', {
    learn: 'When an angle’s vertex sits on a circle and each of its sides crosses the circle again, it’s called an *inscribed angle*. $\\angle A$ is one.',
    teach: 'Read the card: Inscribed angle.',
    ask: 'What is an inscribed angle?',
    answer: 'An angle with its vertex on a circle whose two sides each cross the circle at a second point, like ∠A here.',
  }, async (ctx) => {
    ctx.tint([['screen angle', null], ['screen angles', null], ['inscribed angle', K.lav, 'text'], ['inscribed angles', K.lav, 'text'], ...T_A]);
    ctx.say();
    await ctx.play(group([hideOpts()]));
    await wipe(ctx, 0.6);
    for (const k of Object.keys(S)) if (k !== 'pick') delete S[k];
    camNow(ctx, ciBox);
    const circ = (S.circ = CH12.circle(ctx.scene, { r: 3, width: lw(ctx), points: { A: CI.A, B: CI.B, C: CI.C } }));
    await ctx.play(circ.show({ runTime: 1 }));
    S.sideB = segMob(circ.pt('A'), circ.pt('B'), K.lav, 2.5, 9);
    S.sideC = segMob(circ.pt('A'), circ.pt('C'), K.lav, 2.5, 9);
    S.angA = keepOff(angMark(ctx, circ.pt('A'), circ.pt('B'), circ.pt('C'), { rpx: ctx.narrow ? 28 : 36 }));
    await ctx.play(LaggedStart([Create(S.sideB, { runTime: 0.6 }), Create(S.sideC, { runTime: 0.6 }), S.angA.show()], { lagRatio: 0.5 }));
    S.card = await showCard(ctx, CARDS.inscribed, ciBox);
  });

  beat('intercept', {
    learn: 'The arc inside the angle, between the points where its sides cross the circle, is arc BC. We say $\\angle A$ *intercepts* arc BC.',
    teach: 'Look at the teal arc BC inside the angle.',
    ask: 'Which arc does ∠A intercept?',
    answer: 'Arc BC: the arc that lies inside the angle, between the points B and C where its sides cross the circle.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', null], ...T_BC]);
    ctx.say();
    await ctx.play(group([hideCard(), cam(ctx, ciBox, {}, 0.7)]));
    S.arcBC = S.circ.arc('B', 'C', { color: K.teal, width: 5 });
    await ctx.play(S.arcBC.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.arcBC.flash(), S.angA.flash()]));
  });

  beat('inscribed-in', {
    learn: 'The rest of the circle, arc BAC, holds the vertex: $\\angle A$ is *inscribed in* arc BAC. The two arcs together make the whole circle.',
    teach: 'Compare the teal and violet arcs.',
    ask: 'In which arc is ∠A inscribed, and what do its two arcs make together?',
    answer: 'In arc BAC, the arc through its vertex A. That arc and the intercepted arc BC together make the whole circle.',
  }, async (ctx) => {
    ctx.tint([['arc BAC', K.violet, 'text']]);
    ctx.say();
    S.arcCB = S.circ.arc('C', 'B', { color: K.violet, width: 5 });
    await ctx.play(S.arcCB.show({ runTime: 1.3 }));
    await ctx.play(AnimGroup([S.arcBC.flash(), S.arcCB.flash()]));
  });

  const HALF_SAY = {
    a50: '50°: half of the arc. Next, move A along the big arc and test it.',
    a100: '$\\angle A$ is narrower than the central angle $\\angle BOC$: it’s 50°, half of the arc. Next, move A and test it.',
    a200: '200° is more than a straight angle, and $\\angle A$ is narrow. It’s 50°, half of the arc. Next, move A and test it.',
  };
  beat('half-guess', {
    learn: 'Arc BC measures 100°, the same as its central angle $\\angle BOC$. What do you think $\\angle A$ measures?',
    teach: 'Tap 50°, 100° or 200° below.',
    ask: 'Arc BC and its central angle ∠BOC measure 100°. What does the inscribed angle ∠A measure?',
    answer: '50°: half of arc BC. The drag that follows shows it stays 50° wherever A sits on the big arc.',
  }, async (ctx) => {
    ctx.tint([['arc BAC', null], ...T_BOC]);
    ctx.say();
    await ctx.play(S.arcCB.hide());
    const circ = S.circ;
    S.rOB = segMob(O, circ.pt('B'), K.pink, 2.5, 8);
    S.rOC = segMob(O, circ.pt('C'), K.pink, 2.5, 8);
    S.angBOC = angMark(ctx, O, circ.pt('B'), circ.pt('C'), { dir: 'ccw', color: K.pink, label: 'measure', rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(LaggedStart([Create(S.rOB, { runTime: 0.5 }), Create(S.rOC, { runTime: 0.5 }), S.angBOC.show()], { lagRatio: 0.4 }));
    S.arcBC.set({ label: 'measure' });
    await ctx.play(S.arcBC.flash());
    S.angA.set({ label: '?' });
    await ctx.play(S.angA.flash());
    const w = (S.opts = options(ctx, [{ id: 'a50', text: '50°' }, { id: 'a100', text: '100°' }, { id: 'a200', text: '200°' }], { layout: 'row' }));
    await ctx.play(cam(ctx, ciBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a50' });
    say(ctx, HALF_SAY[g] || HALF_SAY.a50, '∠A is 50°, half of arc BC.');
    await ctx.play(w.reveal('a50'));
    S.angA.set({ label: 'measure' });
    await ctx.play(S.angA.flash());
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('drag-a', {
    learn: 'Drag A anywhere along the big arc. The readout gives $\\measuredangle A$ and the measure of arc BC. Watch $\\measuredangle A$.',
    teach: 'Drag the white dot A to 3 spots.',
    ask: 'As A moves along the big arc, what happens to ∡A?',
    answer: 'Nothing: ∡A stays 50°, half of arc BC (100°), wherever A sits on the big arc.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ...off(T_BOC)]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideOpts(), fadeAnim([S.rOB, S.rOC, S.angBOC], 0.5)]));
    S.rOB = S.rOC = S.angBOC = null;
    const proj = CH12.onCircle(O, 3, { from: CI.FROM, to: CI.TO, snapDeg: CI.SNAP });
    const h = (S.hA = CH12.handle(ctx.scene, P3(CI.A), { id: 'A', label: 'A', project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    circ.add('A', h.p, { name: false });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'a', label: ma('A'), value: angA, unit: '°', color: K.lav },
      { id: 'bc', label: mA('BC'), value: () => S.arcBC.measure(), unit: '°', color: K.teal },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ciBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(degOf(p)), CI.A, SPOTS,
      () => say(ctx, 'Wherever A sits on the big arc, $\\measuredangle A$ stays 50°: half of arc BC.', '∡A stays 50°.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== the proof, first case: the center on a side
  const CS = WD.CASES;
  beat('cases', {
    learn: 'Arcs are measured by central angles, so the proof will use the center O. O can sit on a side of $\\angle A$, inside it, or outside it.',
    teach: 'Look at the three small pictures.',
    ask: 'Where can the center of the circle sit, compared with an inscribed angle?',
    answer: 'On a side of the angle, inside the angle, or outside it. The proof needs O because arcs are measured by central angles, with their vertex at O.',
  }, async (ctx) => {
    ctx.tint(off(T_BC));
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideRead(), S.hA.moveTo(P3(CI.A), { runTime: 0.8 })]));
    kill(S.hA.mobs); S.hA = null;
    circ.add('A', CI.A);
    S.angA.set({ label: '' }); S.arcBC.set({ label: '' });
    const at = ctx.narrow ? CS.TALL : CS.WIDE, box = ctx.narrow ? CS.TBOX : CS.WBOX;
    const words = ['center on a side', 'center inside', 'center outside'];
    S.cases = at.map((c, i) => FIG.caseFig(ctx, c, CS.R, CS.A[i], WD.SIDE.B, WD.SIDE.C, words[i]));
    await ctx.play(cam(ctx, box, {}, 1));
    await ctx.play(LaggedStart(S.cases.map((f) => AnimGroup([Create(f.ring, { runTime: 0.7 }), FadeIn(f.center, { runTime: 0.4 }), ...f.sides.map((m) => Create(m, { runTime: 0.6 })), FadeIn(f.wedge, { runTime: 0.6 }), Write(f.lab, { runTime: 0.5 })])), { lagRatio: 0.5 }));
  });

  const SD = WD.SIDE;
  beat('case-side', {
    learn: 'Simplest first: O lies on side AC, so that side is already a diameter, drawn violet. $\\angle A$ still intercepts arc BC.',
    teach: 'Look at the violet diameter AC.',
    ask: 'In the first case, where is the center, and what is side AC?',
    answer: 'The center O lies on side AC, so AC is a diameter. It is the simplest case because one side already passes through the center. ∠A still intercepts arc BC.',
  }, async (ctx) => {
    ctx.tint([['AC', K.violet, 'text'], ...T_BC]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([fadeAnim((S.cases || []).flatMap((f) => f.mobs), 0.5), cam(ctx, ciBox, {}, 1)]));
    S.cases = null;
    await ctx.play(AnimGroup([circ.moveTo('A', SD.A, { runTime: 1.4 }), circ.moveTo('B', SD.B, { runTime: 1.4 }), circ.moveTo('C', SD.C, { runTime: 1.4 })]));
    await ctx.play(Transform(S.sideC, { stroke: K.violet, width: 3 }, { runTime: 0.8 }));
    await ctx.play(AnimGroup([segFlash(pA, pC, K.violet, 1), S.arcBC.flash()]));
  });

  beat('side-need', {
    learn: 'We know how to measure arc BC: by its central angle. So we need a central angle on arc BC, to compare with $\\angle A$.',
    teach: 'Look at arc BC and the center O.',
    ask: 'What do we need in order to compare ∠A with arc BC?',
    answer: 'A central angle on arc BC: a minor arc measures the same as its central angle, so that angle would carry the arc’s measure.',
  }, async (ctx) => {
    ctx.tint([['AC', null], ['central angle', K.pink, 'text']]);
    ctx.say();
    // below and right of O, where a central angle on arc BC would open, clear of O's name
    S.q = gnote(ctx, '?', [0.75, -0.6], { size: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([S.arcBC.flash(), Write(S.q, { runTime: 0.6 })]));
    await ctx.play(Indicate(S.q, { runTime: 0.8 }));
  });

  beat('side-idea', {
    learn: 'Which segment from the center O would give us that central angle? Think for a moment.',
    teach: 'Ask: which segment from O would help?',
    ask: 'Which segment from the center makes a central angle on arc BC?',
    answer: 'Radius OB. It makes the central angle ∠BOC on arc BC, and a triangle AOB whose sides OA and OB are both radii.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.q, { runTime: 0.8 }));
  });

  beat('side-do', {
    learn: 'Draw radius OB. It makes the central angle $\\angle BOC$, and a triangle AOB whose sides OA and OB are both radii.',
    teach: 'Watch radius OB draw on.',
    ask: 'What does radius OB give us?',
    answer: 'The central angle ∠BOC on arc BC, and a triangle AOB whose sides OA and OB are both radii of the circle.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ['arc BC', null], ['OB', K.gold, 'text'], ['OA', K.gold, 'text'], ...T_BOC]);
    ctx.say();
    await ctx.play(fadeAnim([S.q], 0.4));
    S.q = null;
    const circ = S.circ;
    S.rOB = segMob(O, circ.pt('B'), K.gold, 3, 10);
    S.rOA = segMob(O, circ.pt('A'), K.gold, 3, 10);
    await ctx.play(Create(S.rOB, { runTime: 0.8 }));
    S.angBOC = angMark(ctx, O, circ.pt('B'), circ.pt('C'), { dir: 'ccw', color: K.pink, rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(S.angBOC.show());
    S.triFill = fillMob(() => [pA(), O, pB()], K.gold, 0.12);
    await ctx.play(AnimGroup([Create(S.rOA, { runTime: 0.6 }), FadeIn(S.triFill, { runTime: 0.6 })]));
    S.tOA = ticks(ctx, O, pA(), 1, K.gold);
    S.tOB = ticks(ctx, O, pB(), 1, K.gold);
    await ctx.play(AnimGroup([S.tOA.show(), S.tOB.show()]));
  });

  const ISO_SAY = {
    abo: '$\\angle ABO$. By the Isosceles Triangle Theorem, the angles across from the equal sides OB and OA are equal: $\\angle A$ and $\\angle ABO$.',
    boc: '$\\angle BOC$ isn’t even inside the triangle. Across from the equal sides OB and OA sit $\\angle A$ and $\\angle ABO$: that’s the equal pair.',
    aob: '$\\angle AOB$ sits between the equal sides. The angles across from them, $\\angle A$ and $\\angle ABO$, are the equal pair.',
  };
  beat('iso-guess', {
    learn: 'OA = OB, since every radius of a circle has the same length. So △AOB is isosceles. Which angle must equal $\\angle A$?',
    teach: 'Tap ∠ABO, ∠BOC or ∠AOB below.',
    ask: 'OA = OB, so △AOB is isosceles. Which angle must equal ∠A: ∠ABO, ∠BOC or ∠AOB?',
    answer: '∠ABO: by the Isosceles Triangle Theorem, the angles across from the equal sides OB and OA are equal.',
  }, async (ctx) => {
    ctx.tint([...off(T_BOC), ['\\angle A', K.lav, 'tex']]);
    ctx.say();
    const circ = S.circ;
    S.angABO = angMark(ctx, circ.pt('B'), circ.pt('A'), O, { color: K.text, rpx: ctx.narrow ? 24 : 30 });
    S.angAOB = angMark(ctx, O, circ.pt('A'), circ.pt('B'), { color: K.text, rpx: ctx.narrow ? 16 : 20 });
    await ctx.play(AnimGroup([S.angABO.show(), S.angAOB.show()]));
    const items = [{ id: 'abo', text: '\\angle ABO', tex: true }, { id: 'boc', text: '\\angle BOC', tex: true }, { id: 'aob', text: '\\angle AOB', tex: true }];
    const w = (S.opts = options(ctx, items, { layout: 'row' }));
    await ctx.play(cam(ctx, ciBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'abo' });
    say(ctx, ISO_SAY[g] || ISO_SAY.abo, 'Watch ∠ABO and ∠A flash together.');
    await ctx.play(w.reveal('abo'));
    await ctx.play(AnimGroup([S.angABO.flash(), S.angA.flash()]));
    await ctx.play(AnimGroup([S.angABO.flash(), S.angA.flash()]));
    await ctx.play(fadeAnim([S.angAOB], 0.5));
    S.angAOB = null;
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('exterior', {
    learn: 'AC is straight, so $\\angle BOC$ makes a linear pair with △AOB’s angle at O. That makes $\\angle BOC$ an exterior angle of △AOB.',
    teach: 'Look at ∠BOC beside △AOB’s angle at O.',
    ask: 'Why is ∠BOC an exterior angle of △AOB?',
    answer: 'A, O and C lie on one line (the diameter AC), so ∠BOC and ∠AOB form a linear pair: ∠BOC is an exterior angle of △AOB at O.',
  }, async (ctx) => {
    ctx.tint([['\\angle A', null], ['OA', null], ['OB', null], ['AC', K.violet, 'text'], ...T_BOC]);
    ctx.say();
    await ctx.play(group([hideOpts(), cam(ctx, ciBox, {}, 0.7)]));
    const circ = S.circ;
    // △AOB's own angle at O comes back, white, beside the pink ∠BOC
    S.angAOB = angMark(ctx, O, circ.pt('A'), circ.pt('B'), { color: K.text, rpx: ctx.narrow ? 16 : 20 });
    await ctx.play(S.angAOB.show());
    await ctx.play(segFlash(pA, pC, K.violet, 1));
    await ctx.play(AnimGroup([S.angBOC.flash(), S.angAOB.flash()]));
  });

  beat('exterior-sum', {
    learn: 'By the Exterior Angle Sum Theorem, $\\angle BOC$ equals the sum of the two remote interior angles of △AOB: $\\angle A$ and $\\angle ABO$.',
    teach: 'Read the two equations.',
    ask: 'How is ∡BOC related to the angles of △AOB?',
    answer: '∠BOC is an exterior angle of △AOB, so by the Exterior Angle Sum Theorem ∡BOC = ∡A + ∡ABO, the two remote interior angles.',
  }, async (ctx) => {
    ctx.tint([['AC', null], ...T_A]);
    ctx.say();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([fadeAnim([S.angAOB], 0.5), cam(ctx, ciBox, Q.inset(), 0.7)]));
    S.angAOB = null;
    await ctx.play(Q.add(`${ma('ABO')} = ${ma('A')}`, { id: 'iso' }).anim);
    await ctx.play(S.angBOC.flash());
    await ctx.play(Q.add(`${ma('BOC')} = ${ma('A')} + ${ma('ABO')}`, { id: 'ext' }).anim);
    await ctx.play(Q.note('\\text{exterior angle}', { id: 'extWhy', near: 'ext' }).anim);
    await ctx.play(AnimGroup([S.angA.flash(), S.angABO.flash()]));
  });

  beat('substitute', {
    learn: 'The line above says $\\measuredangle ABO = \\measuredangle A$. Swap it in: the sum becomes $\\measuredangle A$ twice.',
    teach: 'Watch ∡A fly in for ∡ABO.',
    ask: 'What does ∡BOC = ∡A + ∡ABO become when ∡ABO is replaced by ∡A?',
    answer: '∡BOC = ∡A + ∡A, since ∡ABO = ∡A (substitution).',
  }, async (ctx) => {
    ctx.say(); // the tints stay: the new line keeps ∡BOC pink and ∡A lavender
    const Q = S.eqs;
    await ctx.play(AnimGroup([S.angABO.flash(), S.angA.flash()]));
    await ctx.play(Q.replace('ext', `${ma('BOC')} = ${ma('A')} + ${ma('A')}`, { extra: ['iso'], key: [[ma('ABO'), null]], runTime: 1.3 }));
  });

  beat('double', {
    learn: '$\\measuredangle A + \\measuredangle A$ is $2\\measuredangle A$. So the central angle is double the inscribed angle.',
    teach: 'Watch ∡A + ∡A fold into 2∡A.',
    ask: 'Why is ∡BOC = 2∡A?',
    answer: 'Because ∡ABO = ∡A, the sum ∡A + ∡ABO is ∡A twice: the central angle is double the inscribed angle.',
  }, async (ctx) => {
    ctx.tint([['central angle', K.pink, 'text'], ['inscribed angle', K.lav, 'text']]);
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.replace('ext', `${ma('BOC')} = 2${ma('A')}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([S.angBOC.flash(), S.angA.flash()]));
  });

  beat('half', {
    learn: 'Halve both sides, and turn the equation around: $\\measuredangle A$ is half of $\\measuredangle BOC$.',
    teach: 'Watch the equation halve.',
    ask: 'What does halving both sides of ∡BOC = 2∡A give?',
    answer: '∡A = ½∡BOC: the inscribed angle is half of the central angle on the same arc.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ['inscribed angle', null]]);
    ctx.say();
    const Q = S.eqs;
    await ctx.play(Q.remove('extWhy'));
    await ctx.play(Q.replace('ext', `${ma('A')} = \\tfrac{1}{2}${ma('BOC')}`, { runTime: 1.3 }));
  });

  beat('half-arc', {
    learn: 'Arc BC measures the same as its central angle $\\angle BOC$. Swap one for the other: $\\measuredangle A$ is half of arc BC.',
    teach: 'Watch ∡BOC become the arc BC.',
    ask: 'How does ∡A = ½∡BOC become a statement about arc BC?',
    answer: 'A minor arc measures the same as its central angle, so mBC (with an arc sign) can replace ∡BOC: ∡A = ½ mBC.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ...T_BC]);
    ctx.say();
    const Q = S.eqs;
    await ctx.play(AnimGroup([S.angBOC.flash(), S.arcBC.flash()]));
    await ctx.play(Q.note('\\text{a minor arc measures its central angle}', { id: 'arcWhy', near: 'ext' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('ext', `${ma('A')} = \\tfrac{1}{2}\\,${mA('BC')}`, { key: [[ma('BOC'), mA('BC')]], runTime: 1.3 }));
    await ctx.play(S.arcBC.flash());
  });

  beat('iat-card', {
    learn: 'That’s the Inscribed Angle Theorem: an inscribed angle measures half of the arc it intercepts.',
    teach: 'Read the theorem card.',
    ask: 'What does the Inscribed Angle Theorem say?',
    answer: 'An inscribed angle measures half of the arc it intercepts.',
  }, async (ctx) => {
    ctx.tint([...off(T_BOC), ['inscribed angle', K.lav, 'text']]);
    ctx.say();
    await ctx.play(group([hideEqs()]));
    S.card = await showCard(ctx, CARDS.theorem, ciBox);
  });

  // where O sits against ∠A, in words, live
  const where = () => {
    const a = pA(), b = pB(), c = pC();
    const onSide = Math.abs(Math.abs(FIG.norm(degOf(a) - degOf(c))) - 180) < 0.5 || Math.abs(Math.abs(FIG.norm(degOf(a) - degOf(b))) - 180) < 0.5;
    if (onSide) return 'the center is on a side';
    return FIG.inside(a, b, c, O) ? 'the center is inside the angle' : 'the center is outside the angle';
  };
  beat('confess', {
    learn: 'I have to confess: we proved only the case with O on a side. The other two cases follow from that one, and the drag showed all three.',
    teach: 'Watch O end up inside, then outside.',
    ask: 'Which cases of the Inscribed Angle Theorem did the proof cover?',
    answer: 'Only the case with the center on a side. The cases with the center inside or outside the angle follow from it; the drag already showed the rule holding in all three.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', null]]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideCard(), cam(ctx, ciBox, {}, 0.7), fadeAnim([S.rOB, S.rOA, S.angBOC, S.angABO, S.triFill, ...(S.tOA ? S.tOA.mobs : []), ...(S.tOB ? S.tOB.mobs : [])], 0.6)]));
    S.rOB = S.rOA = S.angBOC = S.angABO = S.triFill = S.tOA = S.tOB = null;
    await ctx.play(Transform(S.sideC, { stroke: K.lav, width: 2.5 }, { runTime: 0.6 }));
    // the angle's inside, shaded within the circle, so we can see whether O falls in it
    S.wedge = fillMob(() => { const b = degOf(pB()), c = degOf(pC()); return [pA(), pB(), ...FIG.arcPts(O, 3, b, b + FIG.ccw(b, c), 4), pC()]; }, K.lav, 0.15);
    S.where = gnote(ctx, where(), [0, 3.5]);
    S.where.addUpdater((m) => { const t = where(); if (m.content !== t) m.setContent(t); });
    S.angA.set({ label: 'measure' }); S.arcBC.set({ label: 'measure' });
    await ctx.play(AnimGroup([FadeIn(S.wedge, { runTime: 0.6 }), Write(S.where, { runTime: 0.6 }), S.angA.flash(), S.arcBC.flash()]));
    await ctx.play(circ.moveTo('A', SD.IN, { runTime: 1.6 }));
    await ctx.wait(0.8);
    await ctx.play(circ.moveTo('A', SD.OUT, { runTime: 2 }));
    await ctx.wait(0.8);
    await ctx.play(circ.moveTo('A', SD.A, { runTime: 1.2 }));
  });

  // ================================================================== corollaries
  beat('same-arc', {
    learn: 'Every inscribed angle that intercepts arc BC measures half of it, 50°. So they’re all equal, wherever their vertices sit on the big arc.',
    teach: 'Look at the three equal angles.',
    ask: 'What do all the inscribed angles that intercept arc BC have in common?',
    answer: 'They all measure half of arc BC, 50°, so they are all equal, wherever their vertices sit.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', K.lav, 'text'], ...T_BC]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(fadeAnim([S.wedge, S.where], 0.5));
    S.wedge = S.where = null;
    await ctx.play(AnimGroup([circ.moveTo('A', CI.A, { runTime: 1.2 }), circ.moveTo('B', CI.B, { runTime: 1.2 }), circ.moveTo('C', CI.C, { runTime: 1.2 })]));
    // two more vertices on the big arc, with their sides and marks
    S.more = [];
    for (const [i, d] of [[2, CI.SAME[0]], [3, CI.SAME[2]]]) {
      const id = `A${i}`;
      circ.add(id, d, { name: false });
      const v = circ.pt(id);
      const sides = [segMob(v, circ.pt('B'), K.lav, 2, 8), segMob(v, circ.pt('C'), K.lav, 2, 8)];
      const mark = keepOff(angMark(ctx, v, circ.pt('B'), circ.pt('C'), { label: 'measure', rpx: ctx.narrow ? 24 : 30 }));
      S.more.push({ id, sides, mark });
    }
    await ctx.play(LaggedStart(S.more.map((m) => AnimGroup([...circ._entry(m.id).mobs().map((x) => FadeIn(x, { runTime: 0.4 })), ...m.sides.map((x) => Create(x, { runTime: 0.6 })), m.mark.show()])), { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([S.angA.flash(), ...S.more.map((m) => m.mark.flash()), S.arcBC.flash()]));
  });

  beat('same-arc-card', {
    learn: 'That’s the Same Arc Corollary. It holds for equal arcs too, since equal arcs have equal halves.',
    teach: 'Read the card: Same Arc Corollary.',
    ask: 'What does the Same Arc Corollary say, and why does it follow from the theorem?',
    answer: 'Inscribed angles that intercept one arc, or arcs of equal measure, are equal: each is half of its arc, and equal arcs have equal halves.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', null], ...off(T_BC)]);
    ctx.say();
    S.card = await showCard(ctx, CARDS.same, ciBox);
  });

  const SM = WD.SEMI;
  const SEMI_SAY = {
    r90: '90°: half of 180°. So $\\angle A$ is a right angle.',
    r180: '180° is the arc. The inscribed angle is half of it: 90°, a right angle.',
    r45: '45° would be a quarter of the arc. The inscribed angle is half of it: 90°, a right angle.',
  };
  beat('semicircle-guess', {
    learn: 'Now B slides to the far end of a diameter through C, so the teal arc is a semicircle, 180°. What does $\\angle A$ measure now?',
    teach: 'Tap 90°, 180° or 45° below.',
    ask: 'When B and C are the ends of a diameter, the arc ∠A intercepts is a 180° semicircle. What does the inscribed angle ∠A measure?',
    answer: '90°: half of 180°. An inscribed angle that intercepts a semicircle is a right angle.',
  }, async (ctx) => {
    ctx.tint([...T_A, ...off(T_BC), ['diameter', K.violet, 'text'], ['semicircle', K.teal, 'text']]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideCard(), cam(ctx, ciBox, {}, 0.7), fadeAnim(S.more.flatMap((m) => [...m.sides, m.mark, ...circ._entry(m.id).mobs()]), 0.5)]));
    for (const m of S.more) circ.remove(m.id);
    S.more = null;
    S.angA.set({ label: '' });
    await ctx.play(circ.moveTo('B', SM.B, { runTime: 1.4 }));
    S.dia = segMob(circ.pt('B'), circ.pt('C'), K.violet, 3, 8);
    await ctx.play(Create(S.dia, { runTime: 0.8 }));
    await ctx.play(S.arcBC.flash());
    S.angA.set({ label: '?' });
    await ctx.play(S.angA.flash());
    const w = (S.opts = options(ctx, [{ id: 'r90', text: '90°' }, { id: 'r180', text: '180°' }, { id: 'r45', text: '45°' }], { layout: 'row' }));
    await ctx.play(cam(ctx, ciBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r90' });
    say(ctx, SEMI_SAY[g] || SEMI_SAY.r90, '∠A is 90°, a right angle.');
    await ctx.play(w.reveal('r90'));
    S.angA.set({ label: 'measure', right: 'auto' });
    await ctx.play(S.angA.flash());
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('semicircle-drag', {
    learn: 'Drag A anywhere along the other half of the circle. Watch $\\measuredangle A$ in the readout.',
    teach: 'Drag the white dot A to 3 spots.',
    ask: 'As A moves along the semicircle, what happens to ∡A?',
    answer: 'It stays 90°: every such angle intercepts the 180° semicircle, and half of 180° is 90°.',
  }, async (ctx) => {
    ctx.tint([['diameter', null], ['semicircle', null]]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideOpts()]));
    const proj = CH12.onCircle(O, 3, { from: SM.FROM, to: SM.TO, snapDeg: CI.SNAP });
    const h = (S.hA = CH12.handle(ctx.scene, P3(CI.A), { id: 'A', label: 'A', project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    circ.add('A', h.p, { name: false });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'a', label: ma('A'), value: angA, unit: '°', color: K.lav },
      // a semicircle's name needs a third point (two letters cannot tell the two halves apart), so the row says what it is
      { id: 'bc', label: '\\text{semicircle}', value: () => S.arcBC.measure(), unit: '°', color: K.teal },
      counter(ctx),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ciBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(degOf(p)), CI.A, SPOTS,
      () => say(ctx, 'Always 90°: from anywhere on that half, the sides reach the two ends of the diameter, and half of 180° is 90°.', '∡A stays 90°.'));
    await runExplore(ctx, h, done);
  });

  beat('semicircle-card', {
    learn: 'So an inscribed angle whose sides pass through the two ends of a diameter is a right angle. That’s the Semicircle Corollary.',
    teach: 'Read the card: Semicircle Corollary.',
    ask: 'What does the Semicircle Corollary say?',
    answer: 'If an inscribed angle’s sides pass through the two ends of a diameter, the angle is 90°: it intercepts a 180° semicircle.',
  }, async (ctx) => {
    ctx.tint([...off(T_A), ['inscribed angle', K.lav, 'text']]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideRead(), S.hA.moveTo(P3(CI.A), { runTime: 0.8 })]));
    kill(S.hA.mobs); S.hA = null;
    circ.add('A', CI.A);
    S.card = await showCard(ctx, CARDS.semi, ciBox);
  });

  // ================================================================== your turn: center R, arc IT = 140°
  const YT = WD.YT;
  // on a phone the figure is framed tighter, so the angle at D and the center's name have room apart
  const ytBox = (ctx) => (ctx.narrow ? YT.NARROW : YT.BOX);
  const YT_SAY = {
    d70: 'Yes, 70°: $\\angle D$ is inscribed, so it measures half of arc IT.',
    d140: '140° is $\\angle R$, the central angle. $\\angle D$ has its vertex on the circle, so it’s half the arc. Here’s the step.',
    d280: '280° doubles the arc, but an inscribed angle halves it. Here’s the step.',
  };
  beat('your-turn', {
    learn: 'Your turn. R is the center, and arc IT measures 140°. Both $\\angle R$ and $\\angle D$ intercept arc IT. What does $\\angle D$ measure?',
    teach: 'Tap 70°, 140° or 280° below.',
    ask: 'R is the center of the circle and arc IT measures 140°. ∠R and ∠D both intercept arc IT. What does ∠D measure?',
    answer: '70°: ∠D has its vertex on the circle, so it is an inscribed angle and measures half of arc IT. Only the central angle ∠R measures 140°.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', null], ['\\angle R', K.pink, 'tex'], ['\\measuredangle R', K.pink, 'tex'], ['\\angle D', K.lav, 'tex'], ['\\measuredangle D', K.lav, 'tex'], ['arc IT', K.teal, 'text'], [og('IT'), K.teal, 'tex']]);
    ctx.say();
    await ctx.play(group([hideCard()]));
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'pick') delete S[k];
    const w = (S.opts = options(ctx, [{ id: 'd70', text: '70°' }, { id: 'd140', text: '140°' }, { id: 'd280', text: '280°' }], { layout: 'row', markWrong: true }));
    camNow(ctx, ytBox(ctx), w.inset());
    const circ = (S.circ = CH12.circle(ctx.scene, { r: YT.R, center: 'R', width: lw(ctx), centerDir: 270, points: { I: YT.I, T: YT.T, D: YT.D } }));
    await ctx.play(circ.show({ runTime: 0.9 }));
    S.arcIT = circ.arc('I', 'T', { color: K.teal, width: 5, label: deg(140) });
    await ctx.play(S.arcIT.show());
    S.rI = segMob(O, circ.pt('I'), K.pink, 2.5, 8);
    S.rT = segMob(O, circ.pt('T'), K.pink, 2.5, 8);
    S.angR = angMark(ctx, O, circ.pt('I'), circ.pt('T'), { dir: 'ccw', color: K.pink, rpx: ctx.narrow ? 20 : 26 });
    await ctx.play(LaggedStart([Create(S.rI, { runTime: 0.5 }), Create(S.rT, { runTime: 0.5 }), S.angR.show()], { lagRatio: 0.4 }));
    S.dI = segMob(circ.pt('D'), circ.pt('I'), K.lav, 2.5, 8);
    S.dT = segMob(circ.pt('D'), circ.pt('T'), K.lav, 2.5, 8);
    S.angD = angMark(ctx, circ.pt('D'), circ.pt('I'), circ.pt('T'), { rpx: ctx.narrow ? 22 : 36 });
    await ctx.play(LaggedStart([Create(S.dI, { runTime: 0.5 }), Create(S.dT, { runTime: 0.5 }), S.angD.show()], { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd70' });
    say(ctx, YT_SAY[g] || YT_SAY.d70, '∠D is 70°, half of arc IT.');
    await ctx.play(w.reveal('d70'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'Only a central angle measures the same as its arc: $\\measuredangle R = 140^\\circ$. $\\angle D$ is inscribed, so by the Inscribed Angle Theorem it’s half: 70°.',
    teach: 'Watch 140° fly in from the arc.',
    ask: 'Why is ∡D = 70° and not 140°?',
    answer: '∠R is the central angle, so ∡R = mIT = 140°. ∠D is inscribed, so by the Inscribed Angle Theorem ∡D = ½ mIT = ½ · 140° = 70°.',
  }, async (ctx) => {
    ctx.tint([['arc IT', null], [og('IT'), K.teal, 'tex']]);
    ctx.say();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([hideOpts(), cam(ctx, ytBox(ctx), Q.inset(), 0.7)]));
    S.angR.set({ label: 'measure', labelColor: K.pink });
    await ctx.play(S.angR.flash());
    await ctx.play(Q.add(`${ma('D')} = \\tfrac{1}{2}\\,${mA('IT')}`, { id: 'd' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('d', `${ma('D')} = \\tfrac{1}{2} \\cdot ${tc(K.teal, deg(140))}`, { extra: [S.arcIT.lab], key: [[mA('IT'), null]], runTime: 1.3 }));
    await ctx.play(Q.append('d', `= ${tc(K.lav, deg(70))}`, { runTime: 0.8 }));
    S.angD.set({ label: 'measure' });
    await ctx.play(S.angD.flash());
  });

  // ================================================================== the hook resolved
  const TH_SAY = {
    same: 'Right: equal, by the Same Arc Corollary. Both are 40°, half of arc LH, even though A is closer to the screen.',
    larger: 'Closer seemed bigger, but A is on the circle with P. Same arc, so by the Same Arc Corollary the angles are equal: 40°.',
    smaller: 'A is on the circle with P, so its angle intercepts the same arc LH. By the Same Arc Corollary the angles are equal: 40°.',
  };
  beat('theater-again', {
    learn: 'Back to the theater. P’s screen angle has its sides through the screen’s ends, L and H. What would make it an inscribed angle?',
    teach: 'Ask: what makes P’s angle inscribed?',
    ask: 'P’s screen angle has its sides through the screen’s ends, L and H. What would make it an inscribed angle?',
    answer: 'A circle through P, L and H: then P’s vertex is on that circle and each side crosses it again, at L and at H.',
  }, async (ctx) => {
    ctx.tint([['\\angle R', null], ['\\measuredangle R', null], ['\\angle D', null], ['\\measuredangle D', null], [og('IT'), null],
      ['screen angle', K.lav, 'text'], ['inscribed angle', K.lav, 'text']]);
    ctx.say();
    await ctx.play(group([hideEqs()]));
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'pick') delete S[k];
    const w = (S.opts = seatOptions(ctx));
    w.setDraft(S.pick || 'same');
    w.lock();
    camNow(ctx, TH.BOX, w.inset());
    await drawTheater(ctx, 0.6);
    await ctx.play(w.show());
    S.seatP = await lightSeat(ctx, thP(TH.P), 'P', DIR.P, { rpx: ctx.narrow ? 30 : 38 });
    S.seatA = await lightSeat(ctx, thP(TH.A), 'A', DIR.A, { rpx: ctx.narrow ? 30 : 38 });
    // P's two sides, out to the screen's ends
    const pP = thP(TH.P);
    await ctx.play(AnimGroup([segFlash(pP, tL, K.lav, 0.9), segFlash(pP, tH, K.lav, 0.9), Indicate(S.th.nameL, { runTime: 0.9 }), Indicate(S.th.nameH, { runTime: 0.9 })]));
    await ctx.play(S.seatP.mark.flash());
  });

  beat('theater-back', {
    learn: 'Here’s the circle through P, L and H. Seat A lies on it too, so both screen angles are inscribed angles that intercept arc LH.',
    teach: 'Compare your guess with the two angles.',
    ask: 'Seats A and P lie on one circle through the screen’s ends L and H. How do their screen angles compare? (The guess from the start is judged here.)',
    answer: 'They are equal, 40° each: both are inscribed angles that intercept arc LH (80°), so by the Same Arc Corollary they are equal, though A is closer.',
  }, async (ctx) => {
    ctx.tint([['inscribed angle', null], ['screen angles', K.lav, 'text'], ['inscribed angles', K.lav, 'text'], ['arc LH', K.teal, 'text']]);
    ctx.say();
    const w = S.opts;
    const circ = (S.circ = CH12.circle(ctx.scene, { r: TH.R, center: false, width: lw(ctx), points: {
      L: { deg: TH.L, name: false, dot: false }, H: { deg: TH.H, name: false, dot: false } } }));
    await ctx.play(circ.show({ runTime: 1.4 }));
    S.arcLH = circ.arc('H', 'L', { color: K.teal, width: 5, label: 'measure', size: ctx.narrow ? 15 : 17 });
    await ctx.play(S.arcLH.show());
    S.seatP.mark.set({ label: 'measure' }); S.seatA.mark.set({ label: 'measure' });
    await ctx.play(AnimGroup([S.seatP.mark.flash(), S.seatA.mark.flash()]));
    say(ctx, TH_SAY[S.pick] || TH_SAY.same, 'Same arc, same angle: 40° at A and at P.');
    await ctx.play(w.reveal('same'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('theater-drag', {
    learn: 'Drag the seat S around the circle, through the rows, and watch its screen angle in the readout.',
    teach: 'Drag the white dot S to 3 spots.',
    ask: 'As a seat moves around the circle through L, H and P, what happens to its screen angle?',
    answer: 'It stays 40°, half of arc LH: every seat on that circle sees the screen at the same angle.',
  }, async (ctx) => {
    ctx.tint([['inscribed angles', null], ['screen angles', null], ['arc LH', K.teal, 'text']]);
    ctx.say();
    await ctx.play(group([hideOpts(), ...[S.seatP, S.seatA].flatMap((s) => [...s.lines, s.mark]).map((m) => Transform(m, { opacity: 0.25 }, { runTime: 0.5 }))]));
    S.seatP.mark.set({ label: '' }); S.seatA.mark.set({ label: '' });
    const proj = CH12.onCircle(O, TH.R, { from: TH.FROM, to: TH.TO, snapDeg: TH.SNAP });
    const h = (S.hS = CH12.handle(ctx.scene, thP(TH.S), { id: 'S', label: 'S', project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    S.sLines = sight(h.p);
    // on a phone a smaller mark keeps its number clear of the gray word "screen" when S nears L
    S.sMark = screenAngle(ctx, h.p, { label: 'measure', rpx: ctx.narrow ? 22 : 38 });
    await ctx.play(AnimGroup([...S.sLines.map((m) => Create(m, { runTime: 0.6 })), S.sMark.show()]));
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 's', label: '\\text{screen angle}', value: () => FIG.angleAt(h.p(), tL, tH), unit: '°', color: K.lav },
      { id: 'lh', label: mA('LH'), value: () => S.arcLH.measure(), unit: '°', color: K.teal },
      counter(ctx, 'seats'),
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, TH.BOX, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(degOf(p)), TH.S, SPOTS,
      () => say(ctx, 'Every seat on that circle sees the screen at the same 40°: half of arc LH.', 'Every seat on the circle: 40°.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'An inscribed angle measures half of the arc it intercepts; a central angle measures all of it.',
    'Same Arc Corollary: inscribed angles that intercept one arc, or equal arcs, are equal.',
    'Semicircle Corollary: an inscribed angle whose sides pass through a diameter’s ends is 90°.',
  ];
  beat('takeaway', {
    learn: 'What to keep: a central angle measures its whole arc, an inscribed angle half of it, so one that intercepts a semicircle is 90°.',
    teach: 'Read the three rows.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'An inscribed angle measures half of its intercepted arc (a central angle all of it); inscribed angles that intercept one arc or equal arcs are equal (Same Arc Corollary); an inscribed angle whose sides pass through the ends of a diameter is 90° (Semicircle Corollary).',
  }, async (ctx) => {
    ctx.tint([['screen angle', null], ['arc LH', null]]);
    ctx.say();
    await ctx.play(group([hideRead()]));
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: at the center, a 60° angle cuts off 60° of the circle; on the circle, 120°. What happens with the vertex in between, or outside?',
    teach: 'Next: Secant Angles',
    ask: 'A 60° angle cuts off a 60° arc from the center and a 120° arc from the circle. What about a vertex in between, or outside the circle?',
    answer: 'The next lesson measures angles whose vertex is inside or outside the circle, using both arcs their sides cut off.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    S.t = 0;
    const V = () => [0, -TZ.R * S.t];
    const X = () => FIG.exit(O, TZ.R, V(), 90 - TZ.HALF), Y = () => FIG.exit(O, TZ.R, V(), 90 + TZ.HALF);
    const ring = new PathMob(FIG.arcPts(O, TZ.R, 0, 360, 4), { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    const arc = new PathMob(FIG.arcPts(O, TZ.R, 60, 120), { stroke: K.teal, width: 5, z: 6 });
    arc.addUpdater((m) => { const a = degOf(X()), b = degOf(Y()); m.pts = FIG.arcPts(O, TZ.R, a, a + FIG.ccw(a, b)); });
    const sides = [segMob(V, X, K.lav, 2.5, 8), segMob(V, Y, K.lav, 2.5, 8)];
    const vDot = new Dot(V(), { r: 4, style: { fill: K.text, stroke: 'none' }, z: 10 });
    vDot.addUpdater((m) => { m.p = V(); });
    const mark = angMark(ctx, V, X, Y, { label: deg(60), rpx: ctx.narrow ? 24 : 30 });
    const arcLab = new Label(deg(60), { at: [0, TZ.R + 0.5], size: ctx.narrow ? 16 : 18, color: K.teal, z: 18 });
    arcLab.addUpdater((m) => { const s = S.t > 0.05 && S.t < 0.95 ? '?' : deg(Math.round(FIG.ccw(degOf(X()), degOf(Y())))); if (m.content !== s) m.setContent(s); });
    await ctx.play(Create(ring, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(vDot, { runTime: 0.4 }), ...sides.map((m) => Create(m, { runTime: 0.6 })), mark.show()]));
    await ctx.play(AnimGroup([Create(arc, { runTime: 0.6 }), Write(arcLab, { runTime: 0.5 })]));
    await ctx.wait(0.4);
    await ctx.play(tweenS('t', 1, 1.6));
    await ctx.wait(0.6);
    await ctx.play(tweenS('t', 0.5, 1.2));
  });

  root.LESSON = { title: 'Inscribed Angles', beats };
})(window);
