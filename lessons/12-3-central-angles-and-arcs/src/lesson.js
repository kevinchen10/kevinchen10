// "Central Angles and Arcs": the opening quote, then the beats, written for someone meeting arcs for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before each proof trick (the triangles around the central angles) a beat on what we need and a question on how to
// get it. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (rainbow) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.pick and judged near the end (rainbow-resolve).
// Colors, one per quantity: lavender the central angle in focus; teal the minor arc it cuts off (arc AC in drag-c); violet
// the major arc; pink the chords (and arc CB in drag-c, while no chord is on screen); gold the radii of the proofs.
// Circles, points, the rainbow and its sun are white and gray. The learner's guess yellow, the truth blue; green and red
// only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, P3, mid, degOf, tc } = FIG;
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
  // tween a number held in S
  const tweenS = (key, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, { begin: () => { from = at0(S[key]); }, update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  };
  const segFlash = (p, q, color = K.text, runTime = 0.8, width = 6) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: width, runTime, width: 0.4 });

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
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }, o));
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 13 : 15, color: K.muted, z: 18 }, o));
  const fill = (pts, color = K.text, opacity = 0.14) => new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: color, fillOpacity: opacity } });
  // a central angle's mark at O, from the direction of p to that of q (counterclockwise)
  const angMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'ccw', color: K.lav, rpx: ctx.narrow ? 26 : 32, width: 2.5, label: '', size: ctx.narrow ? 15 : 17, right: false, z: 13 }, o));
  // a short stroke across a circle's arc at angle deg (an equal-arcs mark)
  const arcTick = (ctx, c, r, deg, color = K.text) => CH5.ticks(ctx.scene, polar(c, r, deg - 3), polar(c, r, deg + 3), 1, { color, len: 12, z: 14 });

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Degree measure of an arc'))), wait]); } catch (e) { /* measure anyway */ }
  }
  async function showCard(ctx, spec, box, extra) {
    await cardFonts();
    const C = CH6.card(ctx, spec, { place: 'top' });
    await ctx.play(cam(ctx, box, merge(C.inset(), extra), 0.7));
    await ctx.play(C.show());
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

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

  // ---- KaTeX bits
  const og = (s) => `\\overgroup{${s}}`;
  const mA = (s) => `m${og(s)}`;
  const deg = (v) => `${v}^\\circ`;

  // ---- cards (our wording)
  const CARDS = {
    central: { name: 'Central angle', text: 'A central angle is an angle with its vertex at the circle’s center.' },
    degree: { name: 'Degree measure of an arc', text: 'A minor arc measures the same as its central angle. A semicircle measures 180°, a major arc 360° minus its minor arc, a whole circle 360°.' },
    addition: { name: 'The Arc Addition Postulate', text: `If C lies on arc AB, then $${mA('AC')} + ${mA('CB')} = ${mA('ACB')}$.` },
    chords: { name: 'Equal Chords Theorem', text: 'In one circle, chords of equal length have minor arcs of equal measure.' },
    arcs: { name: 'Equal Arcs Theorem', text: 'In one circle, minor arcs of equal measure have chords of equal length.' },
  };

  // ---- tints: each quantity in the color it is drawn in, from the beat where it is first drawn so
  const T_CENTRAL = [['central angle', K.lav, 'text'], ['central angles', K.lav, 'text'], ['\\angle AOB', K.lav, 'tex'], ['\\measuredangle AOB', K.lav, 'tex']];
  const T_ARCS = [['minor arc', K.teal, 'text'], ['minor arcs', K.teal, 'text'], ['major arc', K.violet, 'text'], [og('AB'), K.teal, 'tex'], [og('ACB'), K.violet, 'tex']];
  const T_ARC_WORDS_OFF = [['minor arc', null], ['minor arcs', null], ['major arc', null]];
  const T_CHORDS = [['chord', K.pink, 'text'], ['chords', K.pink, 'text']];

  // ================================================================== the hook: a rainbow over the horizon
  const BW = WD.BOW;
  function bowFigure(ctx) { S.bow = FIG.bow(ctx, S); return S.bow; }
  // the "not to scale" note: beside the sun on a laptop; on a phone the bands come close to the sun's side, so the note
  // sits above the sun, left-aligned at the frame's edge, clear of the outer band at every depth
  const scaleNote = (ctx) => (ctx.narrow
    ? gnote(ctx, 'not to scale', [BW.BOX[0], BW.SUN_UP + 1], { size: 12, align: 'left' })
    : gnote(ctx, 'not to scale', [BW.SUN + 0.3, -0.5], { size: 13 }));
  const BOW_ITEMS = [{ id: 'less', text: 'Less than half' }, { id: 'half', text: 'Exactly half' }, { id: 'more', text: 'More than half' }];
  const bowOptions = (ctx) => options(ctx, BOW_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });

  beat('rainbow', {
    learn: 'A rainbow’s bands are *arcs*: pieces of circles that share one center. With the sun on the horizon, half of each circle shows.',
    teach: 'Watch the rainbow rise over the horizon.',
    ask: 'What shape are a rainbow’s bands, and how much of each circle shows when the sun is on the horizon?',
    answer: 'Arcs of circles that share one center (concentric circles). When the sun sits on the horizon, the upper half of each circle shows.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, BW.BOX);
    S.depth = 0; S.sunY = 0;
    const b = bowFigure(ctx);
    await ctx.play(Create(b.horizon, { runTime: 0.7 }));
    await ctx.play(AnimGroup(b.sun.map((m) => FadeIn(m, { runTime: 0.6 }))));
    await ctx.play(LaggedStart(b.bands.map((m) => Create(m, { runTime: 1.3 })), { lagRatio: 0.3 }));
  });

  beat('semicircle', {
    learn: 'Half of a circle is a *semicircle*. Here the circles’ center lies on the horizon, and a line through the center cuts a circle into two equal halves.',
    teach: 'Look at the hidden halves, dashed.',
    ask: 'What is a semicircle, and why does the rainbow show exactly one when the sun is on the horizon?',
    answer: 'Half of a circle. The horizon passes through the circles’ center, and a line through the center cuts a circle into two equal halves: the upper semicircle shows, the lower one is hidden.',
  }, async (ctx) => {
    ctx.say();
    const b = S.bow;
    S.cLab = gnote(ctx, 'center', [0, 0.45]);
    await ctx.play(AnimGroup([FadeIn(b.center, { runTime: 0.5 }), Write(S.cLab, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(b.hidden.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([ShowPassingFlash(new PathMob(FIG.arcPts(O, BW.RADII[0], 0, 180), { stroke: K.text, width: 4 }), { color: K.text, strokeWidth: 8, runTime: 1.2, width: 0.35 }), segFlash([-3.6, 0], [3.6, 0], K.text, 1.2)]));
  });

  beat('sun-up', {
    learn: 'Now the sun climbs higher. Then the rainbow’s center sinks below the horizon, and its circles sink with it. Picture them lower.',
    teach: 'Watch the sun climb.',
    ask: 'What happens to the rainbow’s center when the sun is above the horizon?',
    answer: 'It sinks below the horizon, and the rainbow’s circles sink with it.',
  }, async (ctx) => {
    ctx.say();
    const b = S.bow;
    await ctx.play(AnimGroup([...b.bands, ...b.hidden].map((m) => Transform(m, { opacity: 0.25 }, { runTime: 0.8 }))));
    S.scaleNote = scaleNote(ctx);
    await ctx.play(AnimGroup([tweenS('sunY', BW.SUN_UP, 1.4), FadeOut(S.cLab, { runTime: 0.4 }), Write(S.scaleNote, { runTime: 0.6 })]));
    S.cLab = null;
    // a gray arrow down from the center, with a gray note
    S.arrow = [new PathMob([[0, -0.2], [0, -1.35]], { stroke: K.muted, width: 2, z: 12 }), new PathMob([[-0.17, -1.12], [0, -1.35], [0.17, -1.12]], { stroke: K.muted, width: 2, z: 12 })];
    S.sinkLab = gnote(ctx, 'the center sinks', [0, -1.8]);
    await ctx.play(LaggedStart([...S.arrow.map((m) => Create(m, { runTime: 0.6 })), Write(S.sinkLab, { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  beat('rainbow-guess', {
    learn: 'With the center below the horizon, how much of each circle can we see? Guess now; we’ll check at the end of the lesson.',
    teach: 'Tap one of the three boxes below.',
    ask: 'With the rainbow’s center below the horizon, how much of each circle shows: less than half, exactly half, or more than half?',
    answer: 'Held until the end of the lesson: less than half, a minor arc.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.bowW = bowOptions(ctx));
    await ctx.play(cam(ctx, BW.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    S.pick = await ctx.ask(w, { default: 'less' });
    say(ctx, 'Saved. Your guess waits in its box while we learn how arcs are measured.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== central angles and the arcs they cut off
  const CI = WD.CIRC;
  const ciBox = CI.BOX;
  beat('central', {
    learn: 'An angle with its vertex at a circle’s center is called a *central angle*. $\\angle AOB$, with its vertex at O, is a central angle of circle O.',
    teach: 'Read the card: Central angle.',
    ask: 'What is a central angle?',
    answer: 'An angle with its vertex at the center of a circle, like ∠AOB in circle O.',
  }, async (ctx) => {
    ctx.tint(T_CENTRAL);
    ctx.say();
    const w = S.bowW; S.bowW = null;
    await ctx.play(group([w && w.hide()]));
    await wipe(ctx, 0.6);
    S.bow = null;
    camNow(ctx, ciBox);
    S.oDir = CI.O_DIR;
    const circ = (S.circ = CH12.circle(ctx.scene, { r: 3, width: lw(ctx), centerDir: () => S.oDir || CI.O_DIR, points: { A: CI.A, B: CI.B } }));
    await ctx.play(circ.show({ runTime: 1 }));
    S.sideA = segMob(O, circ.pt('A'), K.lav, 2.5, 9);
    S.sideB = segMob(O, circ.pt('B'), K.lav, 2.5, 9);
    S.ang = angMark(ctx, O, circ.pt('A'), circ.pt('B'));
    await ctx.play(LaggedStart([Create(S.sideA, { runTime: 0.6 }), Create(S.sideB, { runTime: 0.6 }), S.ang.show()], { lagRatio: 0.5 }));
    S.card = await showCard(ctx, CARDS.central, ciBox);
  });

  beat('arc-grows', {
    learn: 'The arc between the angle’s sides grows as the angle opens and shrinks as it closes. So the angle can tell us how big the arc is.',
    teach: 'Watch the arc follow the angle.',
    ask: 'How does the arc between a central angle’s sides change as the angle opens or closes?',
    answer: 'It grows as the angle opens and shrinks as it closes, so the central angle is a natural way to measure the arc.',
  }, async (ctx) => {
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideCard(), cam(ctx, ciBox, {}, 0.7)]));
    S.arcAB = circ.arc('A', 'B', { color: K.teal, width: 5 });
    await ctx.play(S.arcAB.show({ runTime: 0.8 }));
    await ctx.play(circ.moveTo('B', CI.SMALL, { runTime: 1.2 }));
    await ctx.play(circ.moveTo('B', CI.BIG, { runTime: 1.4 }));
    await ctx.play(circ.moveTo('B', CI.B, { runTime: 0.8 }));
  });

  beat('measure-arc', {
    learn: 'So we measure an arc by its central angle: ${\\measuredangle AOB = 120^\\circ}$, so arc AB measures 120°. We write ${m\\overgroup{AB} = 120^\\circ}$, “the measure of arc AB”.',
    teach: 'Watch the angle become its arc.',
    ask: 'How is an arc measured, and what does arc AB measure when ∡AOB = 120°?',
    answer: 'By its central angle: since ∡AOB = 120°, arc AB measures 120°. We write mAB = 120° (with an arc sign over AB), read “the measure of arc AB”.',
  }, async (ctx) => {
    ctx.tint([[og('AB'), K.teal, 'tex']]);
    ctx.say();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(cam(ctx, ciBox, Q.inset(), 0.7));
    S.ang.set({ label: 'measure', labelColor: K.lav });
    await ctx.play(S.ang.flash());
    await ctx.play(Q.add(`\\measuredangle AOB = ${deg(120)}`, { id: 'ab' }).anim);
    await ctx.wait(0.3);
    S.arcAB.set({ label: 'measure' });
    await ctx.play(S.arcAB.flash());
    await ctx.play(Q.replace('ab', `${mA('AB')} = ${deg(120)}`, { key: [['\\measuredangle AOB', mA('AB')]], runTime: 1.3 }));
  });

  beat('two-arcs', {
    learn: 'But A and B cut the circle into two arcs. The smaller one is called a *minor arc*; the larger one, a *major arc*.',
    teach: 'Compare the teal and violet arcs.',
    ask: 'Into how many arcs do two points cut a circle, and what are they called?',
    answer: 'Two: the smaller is a minor arc (the teal top arc AB), the larger a major arc (the violet arc around the bottom).',
  }, async (ctx) => {
    ctx.tint(T_ARCS);
    ctx.say();
    S.arcBA = S.circ.arc('B', 'A', { color: K.violet, width: 5 });
    await ctx.play(S.arcBA.show({ runTime: 1.4 }));
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcBA.flash()]));
  });

  beat('naming', {
    learn: 'Both arcs end at A and B, so two letters can’t tell them apart. $\\overgroup{AB}$ names the minor arc; the major arc adds a point on it: $\\overgroup{ACB}$.',
    teach: 'Read the two arc names.',
    ask: 'How is a minor arc named, and how is a major arc named? Why the extra letter?',
    answer: 'A minor arc by its two endpoints, AB (with an arc sign over them). Both arcs end at A and B, so two letters can’t tell them apart: the major arc gets a third letter between them, a point on that arc: ACB.',
  }, async (ctx) => {
    ctx.tint(T_ARC_WORDS_OFF); // the two symbols carry the colors here
    ctx.say();
    S.circ.add('C', CI.C);
    // on a phone the angle's 120° would sit on the arc's name: it steps aside while the names show (the teal arc and the
    // equation still give 120°) and comes back in semi-arc
    if (ctx.narrow) S.ang.set({ label: '' });
    S.nameAB = glabel(ctx, tc(K.teal, og('AB')), [0, ctx.narrow ? 2.25 : 2.1]);
    S.nameACB = glabel(ctx, tc(K.violet, og('ACB')), [0, -2.05]);
    await ctx.play(AnimGroup(S.circ._entry('C').mobs().map((m) => FadeIn(m, { runTime: 0.5 }))));
    await ctx.play(AnimGroup([Write(S.nameAB, { runTime: 0.7 }), S.arcAB.flash()]));
    await ctx.play(AnimGroup([Write(S.nameACB, { runTime: 0.7 }), S.arcBA.flash()]));
  });

  const MAJOR_SAY = {
    m240: '240°. Together the two arcs make the whole circle, all the way around: 360°.',
    m120: 'The violet arc is clearly the bigger one. Together the two arcs make the whole circle, 360°, so it gets the rest.',
    m180: '180° is half a circle, and this arc is more than half. Together the two arcs make the whole circle: 360°.',
  };
  beat('major-guess', {
    learn: 'Arc AB measures 120°. What should the major arc ACB measure? Tap 240°, 120° or 180° below.',
    teach: 'Tap 240°, 120° or 180° below.',
    ask: 'Arc AB measures 120°. What should the major arc ACB measure?',
    answer: '240°: the two arcs together make the whole circle, 360°, so the major arc gets 360° − 120°.',
  }, async (ctx) => {
    ctx.tint([['major arc', K.violet, 'text']]);
    ctx.say();
    S.arcBA.set({ label: '?' });
    await ctx.play(S.arcBA.flash());
    const w = (S.opts = options(ctx, [{ id: 'm240', text: '240°' }, { id: 'm120', text: '120°' }, { id: 'm180', text: '180°' }], { layout: 'row' }));
    await ctx.play(cam(ctx, ciBox, merge(S.eqs.inset(), w.inset()), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm240' });
    say(ctx, MAJOR_SAY[g] || MAJOR_SAY.m240, 'The two arcs make 360°.');
    await ctx.play(w.reveal('m240'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('major-tmt', {
    learn: 'So a major arc measures 360° minus its minor arc: here 360° − 120° = 240°.',
    teach: 'Watch 120° fly in from the teal arc.',
    ask: 'How do we find the measure of the major arc ACB?',
    answer: 'Take the minor arc from the whole circle: mACB = 360° − mAB = 360° − 120° = 240°.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts; S.opts = null;
    const Q = S.eqs;
    await ctx.play(group([w && w.hide(), cam(ctx, ciBox, Q.inset(), 0.7)]));
    await ctx.play(Q.add(`${mA('ACB')} = ${deg(360)} - ${mA('AB')}`, { id: 'maj' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('maj', `${mA('ACB')} = ${deg(360)} - ${tc(K.teal, deg(120))}`, { extra: [S.arcAB.lab], key: [[mA('AB'), null]], runTime: 1.3 }));
    await ctx.play(Q.append('maj', `= ${tc(K.violet, deg(240))}`, { runTime: 0.8 }));
    S.arcBA.set({ label: 'measure' });
    await ctx.play(S.arcBA.flash());
  });

  beat('semi-arc', {
    learn: 'Now B slides straight across from A. So $\\angle AOB$ is a straight angle, 180°, and A and B cut the circle into two semicircles of 180° each.',
    teach: 'Watch B slide straight across from A.',
    ask: 'What does a semicircle measure, and why?',
    answer: '180°: when A and B are the ends of a diameter, ∠AOB is a straight angle, 180°, and each of the two arcs is half of 360°.',
  }, async (ctx) => {
    ctx.tint([[og('AB'), null], [og('ACB'), null], ['major arc', null], ['minor arc', null]]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && Q.clear(), fadeAnim([S.nameAB, S.nameACB], 0.5), cam(ctx, ciBox, {}, 0.8)]));
    S.nameAB = S.nameACB = null;
    if (ctx.narrow) S.ang.set({ label: 'measure', labelColor: K.lav });
    await ctx.play(S.circ.moveTo('B', CI.SEMI, { runTime: 1.6 }));
    await ctx.play(AnimGroup([S.ang.flash(), S.arcAB.flash(), S.arcBA.flash()]));
  });

  beat('semi-name', {
    learn: 'Two letters can’t tell the two halves apart either, so a semicircle’s name adds a point on it too. The lower one, through C, is $\\overgroup{ACB}$.',
    teach: 'Read the lower semicircle’s name.',
    ask: 'How is a semicircle named, and why does it need three letters?',
    answer: 'Like a major arc: its two ends with a point on it between them. Both halves end at A and B, so two letters can’t tell them apart; the lower one here, through C, is ACB.',
  }, async (ctx) => {
    ctx.tint([[og('ACB'), K.violet, 'tex']]); // the lower half is still drawn violet
    ctx.say();
    S.nameACB = glabel(ctx, tc(K.violet, og('ACB')), [0, -2.05]);
    await ctx.play(Indicate(S.circ._entry('C').mobs(), { runTime: 0.8 })); // the point on it
    await ctx.play(AnimGroup([Write(S.nameACB, { runTime: 0.7 }), S.arcBA.flash()]));
  });

  beat('degree-card', {
    learn: 'Together these rules give the *degree measure* of any arc. Each one comes from the central angle and the 360° of a full turn.',
    teach: 'Read the card: Degree measure of an arc.',
    ask: 'What does each kind of arc measure: a minor arc, a semicircle, a major arc, a whole circle?',
    answer: 'A minor arc: its central angle. A semicircle: 180°. A major arc: 360° minus its minor arc. A whole circle: 360°.',
  }, async (ctx) => {
    ctx.tint(T_ARCS);
    ctx.say();
    await ctx.play(group([fadeAnim([S.nameACB], 0.5)]));
    S.nameACB = null;
    await ctx.play(S.circ.moveTo('B', CI.B, { runTime: 1 }));
    S.card = await showCard(ctx, CARDS.degree, ciBox);
  });

  const SPOTS = 3;
  beat('drag-arc', {
    learn: 'Drag B around to make other arcs. The readout gives the minor arc, the major arc and their total. Watch the total.',
    teach: 'Drag the white dot B to 3 spots.',
    ask: 'As B moves, what happens to the two arcs and to their total?',
    answer: 'The minor and the major arc both change, but their total is always 360°, the whole circle.',
  }, async (ctx) => {
    ctx.tint([['minor arc', K.teal, 'text'], ['major arc', K.violet, 'text']]);
    ctx.say();
    await ctx.play(hideCard());
    const circ = S.circ;
    const proj = CH12.onCircle(O, 3, { from: CI.FROM, to: CI.TO, snapDeg: CI.SNAP });
    const h = (S.hB = CH12.handle(ctx.scene, P3(CI.B), { id: 'B', label: 'B', project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    circ.add('B', h.p, { name: false });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ab', label: mA('AB'), value: () => S.arcAB.measure(), unit: '°', color: K.teal },
      { id: 'acb', label: mA('ACB'), value: () => S.arcBA.measure(), unit: '°', color: K.violet },
      { id: 'tot', label: '\\text{total}', sum: ['ab', 'acb'], unit: '°', total: 360 },
      { id: 'n', text: () => `spots: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ciBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(degOf(p)), CI.B, SPOTS,
      () => say(ctx, 'However you split the circle, the two arcs always total 360°.', 'The total stays 360°.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== the Arc Addition Postulate
  const AD = WD.ADD;
  beat('addition-q', {
    learn: 'C moves onto arc AB, splitting it into $\\overgroup{AC}$ and $\\overgroup{CB}$. A three-letter name runs from A through C to B: here $\\overgroup{ACB}$ is the top arc.',
    teach: 'Look at the two pieces of arc AB.',
    ask: 'What happens when a point C lies on arc AB, and what does the name ACB mean then?',
    answer: 'C splits arc AB into two smaller arcs, AC and CB. The name ACB means the arc from A through C to B: here the whole arc AB.',
  }, async (ctx) => {
    // ACB now names the top arc, drawn teal and pink: its violet (the faded major arc) goes
    ctx.tint([['minor arc', null], ['major arc', null], [og('ACB'), null], [og('AC'), K.teal, 'tex'], [og('CB'), K.pink, 'tex']]);
    ctx.say();
    const circ = S.circ, R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hB.moveTo(P3(CI.B), { runTime: 0.8 }), cam(ctx, ciBox, {}, 0.7)]));
    kill(S.hB.mobs);
    S.hB = null;
    circ.add('B', CI.B);
    await ctx.play(S.arcBA.hide());
    await ctx.play(circ.moveTo('C', AD.C, { runTime: 1.4, dir: 'cw' }));
    S.arcAC = circ.arc('A', 'C', { color: K.teal, width: 5, label: 'measure' });
    S.arcCB = circ.arc('C', 'B', { color: K.pink, width: 5, label: 'measure' });
    await ctx.play(S.arcAB.hide());
    await ctx.play(AnimGroup([S.arcAC.show({ runTime: 0.7 }), S.arcCB.show({ runTime: 0.7 })]));
  });

  beat('drag-c', {
    learn: 'Slide C along arc AB. The readout gives the two pieces and their sum. Watch the sum.',
    teach: 'Drag the white dot C to 3 spots.',
    ask: 'As C slides along arc AB, what happens to arcs AC and CB and to their sum?',
    answer: 'The two pieces change, but their sum stays 120°, the measure of the whole arc AB.',
  }, async (ctx) => {
    ctx.say();
    const circ = S.circ;
    const proj = CH12.onCircle(O, 3, { from: AD.FROM, to: AD.TO, snapDeg: CI.SNAP });
    const h = (S.hC = CH12.handle(ctx.scene, P3(AD.C), { id: 'C', label: 'C', project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    circ.add('C', h.p, { name: false });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ac', label: mA('AC'), value: () => S.arcAC.measure(), unit: '°', color: K.teal },
      { id: 'cb', label: mA('CB'), value: () => S.arcCB.measure(), unit: '°', color: K.pink },
      { id: 'sum', label: '\\text{sum}', sum: ['ac', 'cb'], unit: '°', total: 120 },
      { id: 'n', text: () => `spots: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ciBox, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(degOf(p)), AD.C, SPOTS,
      () => say(ctx, 'The pieces change, but they always add up to the whole arc: 120°.', 'The sum stays 120°.'));
    await runExplore(ctx, h, done);
  });

  beat('addition-card', {
    learn: 'Adding arcs looks like betweenness of points. But that theorem needs points on one line, and A, C and B aren’t on one.',
    teach: 'Compare the arc with A, C and B in a row.',
    ask: 'Why is the Arc Addition Postulate taken as a postulate here?',
    answer: 'It looks like betweenness of points (AC + CB = AB when C is between A and B on a line), but A, C and B are not on one line, so that theorem does not apply. We accept the arc version without proof.',
  }, async (ctx) => {
    ctx.tint([[og('AC'), null], [og('CB'), null]]);
    ctx.say();
    const R = S.read; S.read = null;
    // three gray points in a row, as in betweenness of points, beside the circle (below it on a phone)
    const y = ctx.narrow ? -4.7 : 0, x0 = ctx.narrow ? -2.2 : -7.6, x1 = ctx.narrow ? 2.2 : -5.0;
    const box = ctx.narrow ? [-4.2, -5.9, 4.2, 3.8] : [-8.2, -3.8, 4.2, 3.8];
    await ctx.play(group([R && R.hide(), cam(ctx, box, {}, 0.8)]));
    const xs = [x0, x0 + (x1 - x0) * 0.4, x1], names = ['A', 'C', 'B'];
    S.row = [new PathMob([[x0 - 0.3, y], [x1 + 0.3, y]], { stroke: K.muted, width: 1.5, z: 6 }),
      ...xs.map((x) => new Dot([x, y], { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 7 })),
      ...xs.map((x, i) => glabel(ctx, `\\mathrm{${names[i]}}`, [x, y + 0.42], { color: K.muted, size: ctx.narrow ? 15 : 17 })),
      gnote(ctx, 'AC + CB = AB', [(x0 + x1) / 2, y - 0.5])];
    await ctx.play(LaggedStart(S.row.map((m) => (m instanceof PathMob ? Create(m, { runTime: 0.5 }) : FadeIn(m, { runTime: 0.5 }))), { lagRatio: 0.15 }));
    await ctx.wait(1.2);
    await ctx.play(fadeAnim(S.row, 0.5));
    S.row = null;
    say(ctx, 'So that theorem can’t be used here. We accept the arc version unproved: the Arc Addition Postulate.', 'Read the card: the Arc Addition Postulate.');
    S.card = await showCard(ctx, CARDS.addition, ciBox);
  });

  // ================================================================== equal chords and equal arcs
  const CHD = WD.CH;
  const ptA = () => P3(CHD.A), ptB = () => P3(CHD.B);
  // C and D are read from the circle, so chord CD and its tick follow them when they slide (chords-slide)
  const ptC = () => (S.circ && S.circ.has('C') ? S.circ.pt('C')() : P3(CHD.C));
  const ptD = () => (S.circ && S.circ.has('D') ? S.circ.pt('D')() : P3(CHD.D));
  beat('chords-q', {
    learn: 'A new picture: two chords of circle O, AB and CD. One tick on each means the chords have equal lengths.',
    teach: 'Look at the two chords and their ticks.',
    ask: 'What do the single ticks on AB and CD tell us?',
    answer: 'That the two chords have equal lengths: AB = CD.',
  }, async (ctx) => {
    ctx.tint([...T_CENTRAL.map(([p]) => [p, null]), ...T_CHORDS]);
    ctx.say();
    const circ = S.circ;
    await ctx.play(group([hideCard(), S.arcAC.hide(), S.arcCB.hide(), fadeAnim([S.sideA, S.sideB, S.ang], 0.5), cam(ctx, ciBox, {}, 0.7)]));
    S.sideA = S.sideB = null;
    if (S.ang) { kill(S.ang); S.ang = null; }
    const c = degOf(S.hC.p());
    kill(S.hC.mobs); S.hC = null;
    circ.add('C', c);
    await ctx.play(AnimGroup([circ.moveTo('A', CHD.A, { runTime: 1.2 }), circ.moveTo('B', CHD.B, { runTime: 1.2 }), circ.moveTo('C', CHD.C, { runTime: 1.2, dir: 'cw' })]));
    circ.add('D', CHD.D);
    S.oDir = CHD.O_DIR; // in the widest gap between the four radii to come
    S.chAB = segMob(ptA, ptB, K.pink, 3, 10);
    S.chCD = segMob(ptC, ptD, K.pink, 3, 10);
    await ctx.play(AnimGroup([Create(S.chAB, { runTime: 0.8 }), Create(S.chCD, { runTime: 0.8 })]));
    S.tAB = ticks(ctx, ptA(), ptB(), 1, K.pink);
    S.tCD = ticks(ctx, ptC, ptD, 1, K.pink);
    await ctx.play(AnimGroup([S.tAB.show(), S.tCD.show()]));
  });

  const CHORD_SAY = {
    same: 'Equal, it seems. But looking isn’t proving. Next, why it must be so.',
    diff: 'Where the chords sit doesn’t matter: the arcs have equal measures. Next, why it must be so.',
    never: 'They are equal, in fact. Next, why it must be so.',
  };
  beat('chords-guess', {
    learn: 'Chords AB and CD have equal lengths. How do the measures of their minor arcs compare? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Chords AB and CD of circle O have equal lengths. How do the measures of their minor arcs compare?',
    answer: 'They are equal, wherever the chords sit: the next beats prove it with congruent triangles.',
  }, async (ctx) => {
    ctx.tint([['minor arcs', K.teal, 'text'], ['minor arc', K.teal, 'text']]);
    ctx.say();
    S.arcAB = S.circ.arc('A', 'B', { color: K.teal, width: 5 });
    S.arcCD = S.circ.arc('C', 'D', { color: K.teal, width: 5 });
    await ctx.play(AnimGroup([S.arcAB.show(), S.arcCD.show()]));
    const w = (S.opts = options(ctx, [{ id: 'same', text: 'Equal measures' }, { id: 'diff', text: 'It depends where they are' }, { id: 'never', text: 'They can’t be equal' }]));
    await ctx.play(cam(ctx, ciBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    say(ctx, CHORD_SAY[g] || CHORD_SAY.same, 'The arcs are equal. Next, why.');
    await ctx.play(w.reveal('same'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('chords-slide', {
    learn: 'Watch chord CD slide around the circle, keeping its length. Wherever it sits, its minor arc measures 60°, the same as arc AB.',
    teach: 'Watch chord CD slide around the circle.',
    ask: 'As chord CD slides around the circle, keeping its length, what happens to the measure of its minor arc?',
    answer: 'It stays 60°, the same as arc AB: wherever a chord of that length sits in this circle, its minor arc measures the same.',
  }, async (ctx) => {
    ctx.tint([['minor arcs', null]]);
    ctx.say();
    const w = S.opts; S.opts = null;
    await ctx.play(group([w && w.hide(), cam(ctx, ciBox, {}, 0.7)]));
    S.arcAB.set({ label: 'measure' }); S.arcCD.set({ label: 'measure' });
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
    // C and D ride together, 60° apart, round past the bottom and the right to the top right, then back
    const span = CHD.D - CHD.C, slide = (to, dir) => AnimGroup([S.circ.moveTo('C', to, { runTime: 2.4, dir }), S.circ.moveTo('D', to + span, { runTime: 2.4, dir })]);
    await ctx.play(slide(CHD.SLIDE, 'ccw'));
    await ctx.wait(0.4);
    await ctx.play(slide(CHD.C, 'cw'));
  });

  beat('chords-need', {
    learn: 'Each minor arc measures its central angle, so we need $\\measuredangle AOB = \\measuredangle COD$. Measuring a few cases won’t prove that.',
    teach: 'Look at the two central angles.',
    ask: 'What must we show to prove that the two minor arcs are equal?',
    answer: 'That their central angles are equal, ∡AOB = ∡COD, since each minor arc measures the same as its central angle.',
  }, async (ctx) => {
    ctx.tint([['minor arc', K.teal, 'text'], ['\\measuredangle AOB', K.lav, 'tex'], ['\\measuredangle COD', K.lav, 'tex'], ['\\angle AOB', K.lav, 'tex'], ['\\angle COD', K.lav, 'tex']]);
    ctx.say();
    S.arcAB.set({ label: '?' }); S.arcCD.set({ label: '?' });
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
    S.sides = [ptA, ptB, ptC, ptD].map((p) => segMob(O, p, K.lav, 2, 8));
    S.angAB = angMark(ctx, O, ptA, ptB, { label: '?', labelColor: K.lav });
    S.angCD = angMark(ctx, O, ptC, ptD, { label: '?', labelColor: K.lav });
    await ctx.play(LaggedStart(S.sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([S.angAB.show(), S.angCD.show()]));
  });

  beat('chords-idea', {
    learn: 'How do we usually prove that two angles are equal? Think back to triangles for a moment.',
    teach: 'Ask: what proves two angles equal?',
    ask: 'How can we prove that ∡AOB = ∡COD?',
    answer: 'Make the angles corresponding parts of congruent triangles: the radii OA and OB with chord AB make △AOB around ∠AOB, and OC, OD with CD make △COD around ∠COD. If the triangles are congruent, the angles are equal.',
  }, async (ctx) => {
    // the follow-up names both angles, lavender like their marks; the chord stays plain, so three tints at most
    ctx.tint([['radii', K.gold, 'text'], ['chord', null], ['\\angle AOB', K.lav, 'tex'], ['\\angle COD', K.lav, 'tex']]);
    ctx.say();
    await ctx.wait(2.2);
    say(ctx, 'Put each angle in a triangle: radii OA, OB and chord AB make △AOB around $\\angle AOB$; OC, OD and CD make △COD around $\\angle COD$.', 'Watch the radii close two triangles.');
    S.angAB.set({ label: '' }); S.angCD.set({ label: '' });
    await ctx.play(AnimGroup(S.sides.map((m) => Transform(m, { stroke: K.gold, width: 3 }, { runTime: 0.8 }))));
    S.fills = [fill([O, ptA(), ptB()]), fill([O, ptC(), ptD()])];
    await ctx.play(LaggedStart(S.fills.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  beat('chords-sss', {
    learn: 'By the Equal Radii Corollary, OA = OC and OB = OD. Together with AB = CD, that makes △AOB ≅ △COD by S.S.S.',
    teach: 'Watch the matching sides flash.',
    ask: 'Why is △AOB congruent to △COD?',
    answer: 'OA = OC and OB = OD because every radius of a circle has the same length (Equal Radii Corollary), and AB = CD is given: three pairs of equal sides, so the triangles are congruent by S.S.S.',
  }, async (ctx) => {
    ctx.tint([['\\angle AOB', null], ['\\angle COD', null]]);
    ctx.say();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(cam(ctx, ciBox, Q.inset(), 0.7));
    S.rt = [ptA, ptB, ptC, ptD].map((p) => ticks(ctx, O, p(), 2, K.gold));
    await ctx.play(AnimGroup([segFlash(O, ptA, K.gold), segFlash(O, ptC, K.gold), S.rt[0].show(), S.rt[2].show()]));
    await ctx.play(AnimGroup([segFlash(O, ptB, K.gold), segFlash(O, ptD, K.gold), S.rt[1].show(), S.rt[3].show()]));
    await ctx.play(AnimGroup([segFlash(ptA, ptB, K.pink), segFlash(ptC, ptD, K.pink)]));
    await ctx.play(Q.add('\\triangle AOB \\cong \\triangle COD', { id: 'tri' }).anim);
    await ctx.play(Q.note('\\text{S.S.S.}', { id: 'sss', near: 'tri' }).anim);
  });

  beat('chords-do', {
    learn: 'Corresponding parts of congruent triangles are equal, so $\\measuredangle AOB = \\measuredangle COD$.',
    teach: 'Watch the two central angles flash.',
    ask: 'How does ∡AOB = ∡COD give equal arcs?',
    answer: 'A minor arc measures the same as its central angle, so each angle can be replaced by its arc: mAB = mCD (substitution).',
  }, async (ctx) => {
    ctx.tint([['minor arc', K.teal, 'text'], ['radii', null], [og('AB'), K.teal, 'tex'], [og('CD'), K.teal, 'tex']]);
    ctx.say();
    const Q = S.eqs;
    await ctx.play(AnimGroup([S.angAB.flash(), S.angCD.flash()]));
    await ctx.play(Q.add('\\measuredangle AOB = \\measuredangle COD', { id: 'ang' }).anim);
    await ctx.wait(0.6);
    say(ctx, 'Each minor arc measures its central angle, so the arcs are equal too.', 'Watch the angles turn into their arcs.');
    await ctx.play(Q.note('\\text{a minor arc measures its central angle}', { id: 'why', near: 'ang' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('ang', `${mA('AB')} = ${mA('CD')}`, { key: [['\\measuredangle AOB', mA('AB')], ['\\measuredangle COD', mA('CD')]], runTime: 1.3 }));
    S.arcAB.set({ label: '' }); S.arcCD.set({ label: '' });
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
  });

  beat('chords-card', {
    learn: 'That’s the Equal Chords Theorem. Arcs with equal measures are called *equal arcs*, so: in one circle, equal chords have equal minor arcs.',
    teach: 'Read the card: Equal Chords Theorem.',
    ask: 'What does the Equal Chords Theorem say?',
    answer: 'In one circle, chords of equal length have minor arcs of equal measure (equal arcs).',
  }, async (ctx) => {
    ctx.tint([['minor arc', null], ['minor arcs', K.teal, 'text'], [og('AB'), null], [og('CD'), null]]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && Q.clear()]));
    S.card = await showCard(ctx, CARDS.chords, ciBox);
  });

  const SAS_SAY = {
    sas: 'S.A.S.: radius, central angle, radius. So the triangles are congruent, and AB = CD.',
    sss: 'S.S.S. would need AB = CD, which is what we want to prove. Radius, central angle, radius: that’s S.A.S.',
    hl: 'HL needs right triangles, and these have no right angle. Radius, central angle, radius: that’s S.A.S.',
  };
  beat('arcs-guess', {
    learn: 'Now the converse: equal minor arcs give equal central angles. Which congruence test then proves the chords equal? Tap a box.',
    teach: 'Tap S.A.S., S.S.S. or HL below.',
    ask: 'If the minor arcs AB and CD are equal, which congruence shows that the chords AB and CD are equal?',
    answer: 'S.A.S.: OA = OC and OB = OD (radii), with the equal central angles ∡AOB = ∡COD between them.',
  }, async (ctx) => {
    ctx.tint([['chords', null], ['chord', null], ['minor arcs', K.teal, 'text'], ['central angles', K.lav, 'text']]);
    ctx.say();
    await ctx.play(group([hideCard(), S.tAB.hide(), S.tCD.hide(), cam(ctx, ciBox, {}, 0.7)]));
    S.aTicks = [arcTick(ctx, O, 3, (CHD.A + CHD.B) / 2, K.teal), arcTick(ctx, O, 3, (CHD.C + CHD.D) / 2, K.teal)];
    await ctx.play(AnimGroup([...S.aTicks.map((t) => t.show()), S.arcAB.flash(), S.arcCD.flash()]));
    await ctx.play(AnimGroup([S.angAB.flash(), S.angCD.flash()]));
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'sss', text: 'S.S.S.' }, { id: 'hl', text: 'HL' }], { layout: 'row' }));
    await ctx.play(cam(ctx, ciBox, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    say(ctx, SAS_SAY[g] || SAS_SAY.sas, 'S.A.S.: radius, angle, radius.');
    await ctx.play(w.reveal('sas'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('arcs-sas', {
    learn: 'Equal minor arcs give equal central angles, $\\measuredangle AOB = \\measuredangle COD$. Radius, angle, radius: △AOB ≅ △COD by S.A.S., so ${AB = CD}$.',
    teach: 'Watch the arcs turn back into their angles.',
    ask: 'How do equal minor arcs AB and CD give equal chords?',
    answer: 'Each minor arc measures its central angle, so mAB = mCD gives ∡AOB = ∡COD. With OA = OC and OB = OD (radii) on either side, △AOB ≅ △COD by S.A.S., and AB = CD as corresponding parts.',
  }, async (ctx) => {
    ctx.tint([['central angles', null], ['minor arcs', K.teal, 'text']]);
    ctx.say();
    const w = S.opts; S.opts = null;
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([w && w.hide(), cam(ctx, ciBox, Q.inset(), 0.7)]));
    await ctx.play(AnimGroup([S.arcAB.flash(), S.arcCD.flash()]));
    await ctx.play(Q.add(`${mA('AB')} = ${mA('CD')}`, { id: 'arc' }).anim);
    await ctx.wait(0.3);
    // the arcs' names turn back into their angles' (chords-do, run the other way)
    await ctx.play(Q.replace('arc', '\\measuredangle AOB = \\measuredangle COD', { key: [[mA('AB'), '\\measuredangle AOB'], [mA('CD'), '\\measuredangle COD']], runTime: 1.3 }));
    // radius, angle, radius
    await ctx.play(AnimGroup([segFlash(O, ptA, K.gold), segFlash(O, ptC, K.gold), S.angAB.flash(), S.angCD.flash(), segFlash(O, ptB, K.gold), segFlash(O, ptD, K.gold)]));
    await ctx.play(Q.add('\\triangle AOB \\cong \\triangle COD', { id: 'tri' }).anim);
    await ctx.play(Q.note('\\text{S.A.S.}', { id: 'sas', near: 'tri' }).anim);
    await ctx.play(Q.add('AB = CD', { id: 'ch' }).anim);
    S.tAB = ticks(ctx, ptA(), ptB(), 1, K.pink);
    S.tCD = ticks(ctx, ptC, ptD, 1, K.pink);
    await ctx.play(AnimGroup([segFlash(ptA, ptB, K.pink), segFlash(ptC, ptD, K.pink), S.tAB.show(), S.tCD.show()]));
  });

  beat('arcs-card', {
    learn: 'So equal minor arcs have equal chords: the Equal Arcs Theorem. In one circle, chords and their minor arcs go together, both ways.',
    teach: 'Read the card: Equal Arcs Theorem.',
    ask: 'What does the Equal Arcs Theorem say?',
    answer: 'In one circle, minor arcs of equal measure have chords of equal length. With the Equal Chords Theorem: in one circle, chords and their minor arcs are equal together, both ways.',
  }, async (ctx) => {
    ctx.tint([['minor arcs', K.teal, 'text'], ...T_CHORDS]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && Q.clear()]));
    S.card = await showCard(ctx, CARDS.arcs, ciBox);
  });

  // ================================================================== your turn: two circles centered at B
  const YT = WD.YT;
  const YT_SAY = {
    equal: 'Yes: both arcs measure 60°, even though chord RE is longer than chord UL. Next, why.',
    re: 'Chord RE is longer, 6 to 4. But degree measure comes from the central angle, and both arcs share one. Here’s why.',
    ul: 'Arc UL looks smaller on the page. But degree measure comes from the central angle, and both arcs share one. Here’s why.',
  };
  const yP = (r, d) => polar(YT.B, r, d);
  // the two circles sit close together: on a phone their names and lengths are a size smaller
  const ytSize = (ctx) => (ctx.narrow ? 15 : 19);
  beat('your-turn', {
    learn: 'Your turn. Both circles have center B. △BUL and △BRE are equilateral, BU = 4 and UR = 2. How do $\\overgroup{UL}$ and $\\overgroup{RE}$ compare in measure?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Both circles have center B; △BUL and △BRE are equilateral, BU = 4 and UR = 2. How do arcs UL and RE compare in measure?',
    answer: 'They are equal: each measures 60°, because the angle at B, 60° in an equilateral triangle, is the central angle of both arcs.',
  }, async (ctx) => {
    ctx.tint([['minor arcs', null], ['chords', null], ['chord', null], [og('UL'), K.teal, 'tex'], [og('RE'), K.teal, 'tex']]);
    ctx.say();
    await ctx.play(group([hideCard()]));
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'pick') delete S[k];
    const w = (S.opts = options(ctx, [{ id: 'equal', text: 'They’re equal' }, { id: 're', text: 'Arc RE is larger' }, { id: 'ul', text: 'Arc UL is larger' }], { markWrong: true }));
    camNow(ctx, YT.BOX, w.inset());
    // U's and L's names sit halfway between the small circle and the rays, the only clear side of each
    const small = (S.c1 = CH12.circle(ctx.scene, { c: YT.B, r: YT.R1, center: 'B', width: lw(ctx), nameSize: ytSize(ctx), points: { U: { deg: YT.U, nameDir: 15 }, L: { deg: YT.L, nameDir: 165 } } }));
    const big = (S.c2 = CH12.circle(ctx.scene, { c: YT.B, r: YT.R2, center: false, width: lw(ctx), nameSize: ytSize(ctx), points: { R: YT.U, E: YT.L } }));
    S.rays = [segMob(YT.B, yP(YT.R2, YT.U), K.text, lw(ctx), 8), segMob(YT.B, yP(YT.R2, YT.L), K.text, lw(ctx), 8)];
    S.chUL = segMob(yP(YT.R1, YT.U), yP(YT.R1, YT.L), K.pink, 3, 10);
    S.chRE = segMob(yP(YT.R2, YT.U), yP(YT.R2, YT.L), K.pink, 3, 10);
    S.lab4 = glabel(ctx, '4', polar(mid(YT.B, yP(YT.R1, YT.U)), 0.32, -30), { size: ytSize(ctx) });
    S.lab2 = glabel(ctx, '2', polar(mid(yP(YT.R1, YT.U), yP(YT.R2, YT.U)), 0.32, 150), { size: ytSize(ctx) }); // inside the wedge, clear of U's name
    await ctx.play(AnimGroup([small.show({ runTime: 0.8 }), big.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([...S.rays.map((m) => Create(m, { runTime: 0.6 })), Create(S.chUL, { runTime: 0.7 }), Create(S.chRE, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([Write(S.lab4, { runTime: 0.5 }), Write(S.lab2, { runTime: 0.5 })]));
    S.arcUL = small.arc('U', 'L', { color: K.teal, width: 5 });
    S.arcRE = big.arc('R', 'E', { color: K.teal, width: 5 });
    await ctx.play(AnimGroup([S.arcUL.show(), S.arcRE.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    say(ctx, YT_SAY[g] || YT_SAY.equal, 'Both arcs measure 60°.');
    await ctx.play(w.reveal('equal'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'Each triangle is equilateral, so each of its angles is 60°. The angle at B is the central angle of both arcs, so each arc measures 60°.',
    teach: 'Watch two equations become one.',
    ask: 'Why does each arc measure 60°?',
    answer: 'An equilateral triangle’s angles are all 60° (Equilateral Triangle Corollary), so ∡B = 60°. The angle at B is the central angle of arc UL and of arc RE, so each measures 60°.',
  }, async (ctx) => {
    ctx.tint([['central angle', K.lav, 'text'], ['\\measuredangle B', K.lav, 'tex']]);
    ctx.say();
    const w = S.opts; S.opts = null;
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([w && w.hide(), cam(ctx, YT.BOX, Q.inset(), 0.7)]));
    S.angB = angMark(ctx, YT.B, yP(1, YT.U), yP(1, YT.L), { label: 'measure', labelColor: K.lav, rpx: ctx.narrow ? 16 : 26, labelGap: ctx.narrow ? 8 : 14, size: ctx.narrow ? 14 : 17 });
    await ctx.play(S.angB.show());
    await ctx.play(Q.add(`${mA('UL')} = \\measuredangle B = ${deg(60)}`, { id: 'ul' }).anim);
    await ctx.play(Q.add(`${mA('RE')} = \\measuredangle B = ${deg(60)}`, { id: 're' }).anim);
    await ctx.wait(0.4);
    await ctx.play(Q.merge(['ul', 're'], `${mA('UL')} = ${mA('RE')} = ${deg(60)}`, { runTime: 1.3 }));
  });

  beat('your-turn-length', {
    learn: 'UL = BU = 4 and RE = BR = 4 + 2 = 6 (equilateral triangles). The chords differ, yet each arc is one sixth of its circle: 60° of 360°.',
    teach: 'Compare the chords, then the sixths.',
    ask: 'How do chords UL and RE compare in length, and why are the arcs’ measures still equal?',
    answer: 'UL = 4 and RE = 6 (sides of equilateral triangles), so RE is longer. Degree measure says what part of its circle an arc is, not how long it is: each arc is one sixth of its circle, 60° of 360°.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ['\\measuredangle B', null], ['UL', K.pink, 'text'], ['RE', K.pink, 'text']]);
    ctx.say();
    // the chord's length would sit on the angle's 60°; the equation above still gives it
    if (S.angB) S.angB.set({ label: '' });
    S.lab4c = glabel(ctx, tc(K.pink, '4'), [0, YT.R1 * Math.sin(60 * Math.PI / 180) - 0.38]);
    S.lab6c = glabel(ctx, tc(K.pink, '6'), [0, YT.R2 + 0.38]);
    await ctx.play(AnimGroup([segFlash(yP(YT.R1, YT.U), yP(YT.R1, YT.L), K.pink), Write(S.lab4c, { runTime: 0.5 })]));
    // RE = BR = BU + UR, then 4 and 2 fly in from their labels on the figure
    const Q = S.eqs;
    if (Q) {
      const re = tc(K.pink, 'RE'); // the chord's name in its color, as in the caption
      await ctx.play(Q.add(`${re} = BR = BU + UR`, { id: 'len' }).anim);
      await ctx.wait(0.3);
      await ctx.play(Q.replace('len', `${re} = BR = 4 + 2`, { extra: [S.lab4, S.lab2], key: [['BU', null], ['UR', null]], runTime: 1.3 }));
      await ctx.play(Q.append('len', `= ${tc(K.pink, '6')}`, { runTime: 0.8 }));
    }
    await ctx.play(AnimGroup([segFlash(yP(YT.R2, YT.U), yP(YT.R2, YT.L), K.pink), Write(S.lab6c, { runTime: 0.5 })]));
    // gray dashed rays every 60°: they cut both circles into six equal slices
    S.sixths = [0, 180, 240, 300].map((d) => new PathMob([YT.B, yP(YT.R2, d)], { stroke: K.muted, width: 1.5, dash: '6 5', z: 7 }));
    await ctx.play(LaggedStart(S.sixths.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    S.slices = [fill([YT.B, ...FIG.arcPts(YT.B, YT.R1, YT.U, YT.L, 4)], K.teal, 0.22), fill([YT.B, ...FIG.arcPts(YT.B, YT.R2, YT.U, YT.L, 4)], K.teal, 0.12)];
    await ctx.play(LaggedStart(S.slices.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.arcUL.flash(), S.arcRE.flash()]));
  });

  // ================================================================== the hook resolved
  const BOW_SAY = {
    less: 'Right: we see a minor arc, 120° in this drawing, and the hidden major arc is 240°.',
    half: 'Half shows only while the center is on the horizon. Below it, we see less: a minor arc, 120° here.',
    more: 'More than half would need the center above the horizon. It’s below, so we see a minor arc, 120° here.',
  };
  // the outer band's highlights: its visible arc teal and its hidden arc violet, their measures, and the angle at the center
  function bowMarks(ctx) {
    const b = S.bow, R0 = b.R0, size = ctx.narrow ? 16 : 18;
    S.visLab = new Label(deg(120), { at: () => [0, -b.depth() + R0 + 0.5], size, color: K.teal, z: 18 });
    S.visLab.addUpdater((m) => { const c = deg(Math.round(b.visDeg())); if (m.content !== c) m.setContent(c); });
    S.hidLab = new Label(deg(240), { at: () => [0, -b.depth() - R0 - 0.5], size, color: K.violet, z: 18 });
    S.hidLab.addUpdater((m) => { const c = deg(Math.round(b.hidDeg())); if (m.content !== c) m.setContent(c); });
    S.bowAng = angMark(ctx, () => b.C(), () => b.ends()[0], () => b.ends()[1], { rpx: ctx.narrow ? 18 : 22 });
  }
  beat('rainbow-resolve', {
    learn: 'Back to the rainbow. With its center below the horizon, we see less than half of each circle: a minor arc. The major arc stays hidden.',
    teach: 'Compare your guess with the rainbow.',
    ask: 'With the sun above the horizon, how much of each rainbow circle can be seen? (The guess from the start is judged here.)',
    answer: 'Less than half: the center is below the horizon, so the visible part is a minor arc (120° in the drawing) and the hidden part a major arc (240°).',
  }, async (ctx) => {
    ctx.tint([['UL', null], ['RE', null], [og('UL'), null], [og('RE'), null], ['minor arc', K.teal, 'text'], ['major arc', K.violet, 'text']]);
    ctx.say();
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'pick') delete S[k];
    const w = (S.bowW = bowOptions(ctx));
    w.setDraft(S.pick || 'less');
    w.lock();
    camNow(ctx, BW.LOW, w.inset());
    S.depth = 0; S.sunY = BW.SUN_UP;
    const b = bowFigure(ctx);
    S.scaleNote = scaleNote(ctx);
    await ctx.play(AnimGroup([Create(b.horizon, { runTime: 0.6 }), ...b.sun.map((m) => FadeIn(m, { runTime: 0.6 })), FadeIn(S.scaleNote, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(b.bands.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.25 }));
    await ctx.play(w.show());
    ctx.scene.add(b.center);
    await ctx.play(AnimGroup([...b.hidden.map((m) => Create(m, { runTime: 0.8 }))]));
    // the circles sink until their center is 1.8 below the horizon
    await ctx.play(tweenS('depth', BW.DEEP, 1.8));
    await ctx.play(AnimGroup([Create(b.vis, { runTime: 0.8 }), Create(b.hid, { runTime: 1.2 })]));
    bowMarks(ctx);
    await ctx.play(AnimGroup([...b.radii.map((m) => Create(m, { runTime: 0.6 })), S.bowAng.show(), Write(S.visLab, { runTime: 0.6 }), Write(S.hidLab, { runTime: 0.6 })]));
    say(ctx, BOW_SAY[S.pick] || BOW_SAY.less, 'Less than half: a minor arc.');
    await ctx.play(w.reveal('less'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('rainbow-drag', {
    learn: 'Drag the rainbow’s center up and down. The readout gives the arc we see, the arc that’s hidden and their total.',
    teach: 'Drag the white center dot to 3 spots.',
    ask: 'How does the visible part of the rainbow change as its center moves down?',
    answer: 'It shrinks: the lower the center, the smaller the visible minor arc. At the horizon it is a semicircle, 180°, and visible plus hidden is always 360°.',
  }, async (ctx) => {
    ctx.tint([['minor arc', null], ['major arc', null]]);
    ctx.say();
    const w = S.bowW; S.bowW = null;
    await ctx.play(group([w && w.hide()]));
    const b = S.bow;
    const proj = CH12.onSegment([0, 0], [0, -BW.MAX], { snapT: BW.SNAP });
    const h = (S.hK = CH12.handle(ctx.scene, [0, -BW.DEEP], { id: 'K', project: proj, valueText: (p) => `${(-p[1]).toFixed(1)} below the horizon` }));
    S.depth = () => -h.p()[1];
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'vis', label: '\\text{visible arc}', value: () => b.visDeg(), unit: '°', color: K.teal },
      { id: 'hid', label: '\\text{hidden arc}', value: () => b.hidDeg(), unit: '°', color: K.violet },
      { id: 'tot', label: '\\text{total}', sum: ['vis', 'hid'], unit: '°', total: 360 },
      { id: 'n', text: () => `spots: ${Math.min(SPOTS, (ctx.store.spots || []).length)} of ${SPOTS}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([h.show(), R.show(), cam(ctx, BW.LOW, R.inset(), 0.7)]));
    const done = spotCounter(ctx, h, (p) => Math.round(-p[1] * 10), Math.round(BW.DEEP * 10), SPOTS,
      () => say(ctx, 'The lower the center, the smaller the arc we see. With the center on the horizon it would be a semicircle, 180°.', 'Lower center, smaller visible arc.'));
    await runExplore(ctx, h, done);
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A minor arc measures its central angle; a major arc measures 360° minus that.',
    'Arc Addition Postulate: the pieces of an arc add up to the whole arc.',
    'In one circle, equal chords have equal minor arcs, and equal minor arcs have equal chords.',
  ];
  beat('takeaway', {
    learn: 'What to keep: an arc is measured by its central angle, arcs add up like pieces, and equal chords go with equal arcs.',
    teach: 'Read the three rows.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'A minor arc measures its central angle and a major arc 360° minus that; the pieces of an arc add up to the whole arc (Arc Addition Postulate); in one circle, equal chords have equal minor arcs and equal minor arcs have equal chords.',
  }, async (ctx) => {
    ctx.tint([['central angle', null], ['minor arc', null], ['major arc', null]]);
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide()]));
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: the angle a movie screen makes at your eyes. Does it really shrink at every seat farther back?',
    teach: 'Next: Inscribed Angles',
    ask: 'Does the angle a movie screen makes at your eyes always get smaller as you sit farther back?',
    answer: 'Not always: the next lesson finds seats that see the screen at the same angle, all on one circle through the screen’s ends.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    const [x0, y0, x1, y1] = TZ.ROOM;
    const room = new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    const screen = new PathMob([TZ.L, TZ.H], { stroke: K.muted, width: 4, z: 6 });
    const sLab = gnote(ctx, 'screen', [0, TZ.L[1] - 0.4]);
    const seat = new Dot(TZ.P, { r: 5, style: { fill: K.muted, stroke: 'none' }, z: 8 });
    const sight = [new PathMob([TZ.P, TZ.L], { stroke: K.muted, width: 1.5, z: 6 }), new PathMob([TZ.P, TZ.H], { stroke: K.muted, width: 1.5, z: 6 })];
    const q = angMark(ctx, TZ.P, TZ.H, TZ.L, { label: '?', labelColor: K.lav, rpx: ctx.narrow ? 30 : 38 });
    await ctx.play(Create(room, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Create(screen, { runTime: 0.6 }), Write(sLab, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeIn(seat, { runTime: 0.4 }), ...sight.map((m) => Create(m, { runTime: 0.7 }))]));
    await ctx.play(q.show());
  });

  root.LESSON = { title: 'Central Angles and Arcs', beats };
})(window);
