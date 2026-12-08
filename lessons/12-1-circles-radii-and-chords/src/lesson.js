// "Circles, Radii, and Chords": the opening quote, then the beats, written for someone meeting circles for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before each proof trick (the radii OA and OB, the two equidistant points, the "suppose" line) a beat on what we
// need and a question on how to get it. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's
// guide is built from them. S holds what later beats reuse; the first real beat (ants) resets it, so replaying the beats
// up to any step always rebuilds the same picture.
// Colors, one per quantity: gold a radius and its length r; pink the chord in focus and its halves; violet a diameter
// and its length d; lavender the line through the center. Circles, points, marks and the constructed bisector are white;
// the ants, the compass and the "suppose" line gray. The learner's guess yellow, the truth blue; green and red only mean
// right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, P3, mid, dist, degOf, gap, tc } = FIG;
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
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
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
  const instant = (f) => new Anim({ runTime: 0.01 }, { finish: f });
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
  // by 12 px plus half the name's size; with no dir the name sits outward from O
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = ctx.narrow ? 17 : 19, st = { dir: o.dir };
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.text, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? `\\mathrm{${name}}` : name, { at: P, size, color: o.labColor || K.text, z: 17 });
      lab.addUpdater(() => {
        const q = P();
        const d = st.dir != null ? at0(st.dir) : (Math.hypot(q[0], q[1]) < 1e-6 ? -135 : Math.atan2(q[1], q[0]) / RAD);
        const ux = Math.cos(d * RAD), uy = Math.sin(d * RAD), off = (12 + 0.42 * size) * ui;
        lab.dx = ux * off; lab.dy = -uy * off;
      });
    }
    const mobs = [dot, lab].filter(Boolean);
    return {
      dot, lab, mobs, p: P,
      setDir: (d) => { st.dir = d; },
      show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt * 0.8 }), lab && Write(lab, { runTime: rt })].filter(Boolean)),
      hide: () => fadeAnim(mobs, 0.4) || instant(() => {}),
      flash: () => Indicate(mobs, { scale: 1.5, runTime: 0.8 }),
    };
  }
  // a live segment between two (function) points
  function segMob(p, q, color, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  // a live line through point p at heading h (a number or a function), clipped to box
  function lineMob(p, h, box, color, width = 2, z = 8, dash = null) {
    const ends = () => { const P = at0(p), d = at0(h) * RAD; return G.clipLine(P, [P[0] + Math.cos(d), P[1] + Math.sin(d)], box) || [P, P]; };
    const m = new PathMob(ends(), { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = ends(); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.text, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ right: true, rpx: ctx.narrow ? 13 : 15, color, width: 2, label: '', z: 13 }, o));
  const ticks = (ctx, p, q, n = 1, color = K.text) => CH5.ticks(ctx.scene, p, q, n, { color, len: 11, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }, o));

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Equal Radii Corollary Chord Midpoint Theorem'))), wait]); } catch (e) { /* measure anyway */ }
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
  const onCircle = (from, to) => CH12.onCircle(O, 3, { from, to, snapDeg: 5 });
  const handle = (ctx, deg, id, proj) => CH12.handle(ctx.scene, P3(deg), { id, label: id, project: proj, valueText: (p) => `${Math.round(degOf(p))} degrees` });

  // ---- KaTeX bits
  const rm = (s) => `\\mathrm{${s}}`;
  const gd = (s) => tc(K.gold, s);
  const pk = (s) => tc(K.pink, s);
  const vi = (s) => tc(K.violet, s);

  // ---- cards (our wording)
  const CARDS = {
    circle: { name: 'Circle', text: 'A circle is every point of a plane that lies one fixed distance from one fixed point, its center.' },
    radius: { name: 'Radius', text: 'A radius is a segment from the center to a point of the circle. Its length is also called the radius.' },
    concentric: { name: 'Concentric', text: 'Circles in one plane are concentric when they share the same center.' },
    radii: { name: 'Equal Radii Corollary', text: 'Every radius of a circle has the same length.' },
    chord: { name: 'Chord, diameter', text: 'A chord is a segment whose two ends lie on the circle. A diameter is a chord through the center.' },
    perp: { name: 'Perpendicular Chord Theorem', text: 'A line through the center that is perpendicular to a chord cuts that chord into two equal halves.' },
    mid: { name: 'Chord Midpoint Theorem', text: 'A line through the center and the midpoint of a chord that isn’t a diameter is perpendicular to the chord.' },
    bis: { name: 'Chord Bisector Theorem', text: 'The perpendicular bisector of any chord passes through the circle’s center.' },
  };

  // ---- tints: each quantity in the color it is drawn in, from the beat where it is first drawn so
  const TINT_RADIUS = [['radius', K.gold, 'text'], ['radii', K.gold, 'text'], ['r', K.gold, 'tex']];
  const TINT_CHORD = [['chord', K.pink, 'text']];
  const TINT_DIAM = [['diameter', K.violet, 'text'], ['d', K.violet, 'tex']];
  const TINT_HALVES = [['AC', K.pink], ['CB', K.pink]];
  const NO_HALVES = [['AC', null], ['CB', null]];
  const TINT_OAOB = [['OA', K.gold], ['OB', K.gold]];
  const NO_OAOB = [['OA', null], ['OB', null]];

  // ================================================================== the ants
  const ANT_BOX = WD.ANT_BOX, BOX = WD.BOX;
  beat('ants', {
    learn: 'Army ants are blind. Each one follows the scent trail of the ant ahead, and a group cut off from its path can start marching in circles.',
    teach: 'Watch the ants march.',
    ask: 'How do army ants find their way, and what can happen when a group is cut off from its path?',
    answer: 'They are blind and follow the scent trail of the ant ahead. Cut off from their usual path, a group can start marching around in circles.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, ANT_BOX);
    const a = (S.ants = FIG.ants(ctx));
    await ctx.play(a.show());
    if (!ctx.rebuilding) a.spin();
  });

  beat('ants-hours', {
    learn: 'A drawing kept by the American Museum of Natural History shows real army ants that circled for over thirty hours, until all died.',
    teach: 'Keep watching the rings.',
    ask: 'How long did the ants in the museum’s drawing keep circling?',
    answer: 'For more than thirty hours, until every one of them had died.',
  }, async (ctx) => {
    ctx.say();
    const n = (S.note = FIG.note(ctx, 'after a drawing kept by the American Museum of Natural History'));
    await ctx.play(group([cam(ctx, ANT_BOX, n.inset, 0.7), FadeIn(n.lab, { runTime: 0.8 })]));
    if (!ctx.rebuilding) S.ants.spin();
  });

  const RING_ITEMS = [{ id: 'center', text: 'The same center' }, { id: 'length', text: 'The same length around' }, { id: 'none', text: 'Nothing in particular' }];
  const ringOptions = (ctx) => options(ctx, RING_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });
  beat('ring-guess', {
    learn: 'The ants walk in rings, one inside another. What might all the rings share? Tap a box below; we’ll check soon.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'The ants walk in rings, one inside another. What might all the rings share?',
    answer: 'Held for a few steps: they share one center (they are concentric).',
  }, async (ctx) => {
    ctx.say();
    const note = S.note; S.note = null;
    const w = (S.ringW = ringOptions(ctx));
    await ctx.play(group([fadeAnim(note && note.lab, 0.4), cam(ctx, ANT_BOX, w.inset(), 0.7)]));
    await ctx.play(w.show());
    if (!ctx.rebuilding) S.ants.spin();
    S.ring = await ctx.ask(w, { default: 'center' });
    say(ctx, 'Saved. Your guess waits in its box while we look at one ring.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== circle O: center, radius
  const O_DIR = -135;
  beat('compass', {
    learn: 'Recall the compass: it marks every point at one distance from a fixed point. That set of points is a circle, and the fixed point is its center.',
    teach: 'Watch the compass draw the circle.',
    ask: 'What does a compass draw, and what is the fixed point called?',
    answer: 'Every point at one distance from a fixed point: a circle. The fixed point is its center.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ringW; S.ringW = null;
    await ctx.play(group([w && w.hide(), S.ants && S.ants.hide(), cam(ctx, BOX, {}, 0.9)]));
    S.ants = null;
    const circ = (S.circ = CH12.circle(ctx.scene, { r: 3, center: false, width: lw(ctx) }));
    S.O = ptMob(ctx, O, 'O', { dir: O_DIR });
    await ctx.play(S.O.show());
    const comp = CH6.compass(ctx.scene);
    await ctx.play(AnimGroup([comp.arc(O, 3, 0, 360, { runTime: 2.4 }), Succession([E.Wait(0.72), circ.show({ runTime: 1.32 })])]));
    await ctx.play(comp.clear());
  });

  const SPOT_GAP = 40;
  beat('drag-p', {
    learn: 'Drag P to three spots far apart on the circle. The readout shows OP, the distance from P to the center.',
    teach: 'Drag the white dot P to three far spots.',
    ask: 'As P moves around the circle, what happens to OP?',
    answer: 'OP stays 3.00 wherever P is: every point of the circle is the same distance from the center, and no other point is.',
  }, async (ctx) => {
    ctx.tint([['OP', K.gold]]);
    ctx.say();
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    const h = (S.hP = handle(ctx, WD.P0, 'P', onCircle(0, 360)));
    S.pAt = h.p;
    S.OP = segMob(O, h.p, K.gold, 3, 10);
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'OP', label: rm('OP'), value: () => dist(h.p(), O), dp: 2, color: K.gold },
      { id: 'spots', text: () => `spots: ${Math.min(3, st.spots.length)} of 3`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([Create(S.OP, { runTime: 0.7 }), h.show(), R.show(), cam(ctx, BOX, R.inset(), 0.7)]));
    let told = st.spots.length >= 3;
    h.on('release', (ev) => {
      const d = degOf(ev.p);
      if (st.spots.length < 3 && [WD.P0, ...st.spots].every((s) => gap(s, d) >= SPOT_GAP)) st.spots.push(d);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.spots.length >= 3) { told = true; say(ctx, 'OP never changes. Every point of the circle is the same distance from its center, and no other point is.', 'OP stays 3.00.'); }
    });
    await runExplore(ctx, h, () => st.spots.length >= 3);
  });

  beat('circle-card', {
    learn: 'That is the definition: one fixed distance from one fixed point, in one plane. We name a circle by its center, so this is circle O.',
    teach: 'Read the card: this is circle O.',
    ask: 'What is a circle, and how is it named?',
    answer: 'Every point of a plane that lies one fixed distance from one fixed point, the center. A circle is named by its center: circle O.',
  }, async (ctx) => {
    ctx.say();
    S.hP.lock();
    const R = S.read; S.read = null;
    await ctx.play(R.hide());
    // below the circle, or above it when P sits in the lower half
    S.circName = Text('circle O', { at: [0, S.pAt()[1] < 0 ? 3.45 : -3.45], size: ctx.narrow ? 16 : 18, color: K.text, z: 18 });
    S.card = await showCard(ctx, CARDS.circle, BOX);
    await ctx.play(AnimGroup([Write(S.circName, { runTime: 0.8 }), S.circ.flash()]));
  });

  beat('radius', {
    learn: 'The word *radius* names two things: the distance, $r = 3$ here, and the segment OP itself. The sentence makes clear which is meant.',
    teach: 'Read the card: the radius r = 3.',
    ask: 'What two things does the word “radius” name?',
    answer: 'The distance from the center to the circle (here r = 3) and any segment from the center to a point of the circle, such as OP.',
  }, async (ctx) => {
    ctx.tint(TINT_RADIUS);
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim(S.circName, 0.4)]));
    S.circName = null;
    // beside OP, on the upper side, far enough that the wide label clears the segment at any slope
    const p = S.pAt(), d = degOf(p), n = Math.sin((d + 90) * RAD) >= 0 ? d + 90 : d - 90;
    const off = 0.25 + 0.65 * Math.abs(Math.cos(n * RAD)) + 0.22 * Math.abs(Math.sin(n * RAD));
    S.rLab = glabel(ctx, `${gd('r')} = 3`, polar(mid(O, p), off, n));
    await ctx.play(segFlash(O, p, K.gold, 1));
    await ctx.play(Write(S.rLab, { runTime: 0.7 }));
    S.card = await showCard(ctx, CARDS.radius, BOX);
  });

  // ================================================================== concentric: the hook resolved
  const RING_RADII = [35, 125, 215, 305];
  const RING_SAY = {
    center: 'Right: all four rings share one center. Each ant keeps its own distance from that one point.',
    length: 'The inner rings are shorter around, so their lengths differ. What all four share is one center, marked here.',
    none: 'They do share something: one center, marked here. Each ant keeps its own distance from that point.',
  };
  beat('concentric', {
    learn: 'Here are the rings again, with their center marked. Compare your guess: all four rings share that one center.',
    teach: 'Compare your guess with the rings.',
    ask: 'What do the ants’ rings share? (The guess from earlier is judged here.)',
    answer: 'One center: a gold radius runs from the marked center to each ring. The inner rings are shorter around, so their lengths differ.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim([S.circ.mobs, S.OP, S.hP.mobs, S.rLab], 0.6)]));
    S.hP = null; S.OP = null; S.rLab = null;
    const w = (S.ringW = ringOptions(ctx));
    w.setDraft(S.ring || 'center');
    w.lock();
    await ctx.play(cam(ctx, ANT_BOX, w.inset(), 0.7));
    const a = (S.ants = FIG.ants(ctx));
    S.O.setDir(260);
    S.ringRadii = WD.RINGS.map(([r], k) => segMob(O, polar(O, r, RING_RADII[k]), K.gold, 2.5, 6));
    await ctx.play(a.show());
    if (!ctx.rebuilding) a.spin();
    await ctx.play(AnimGroup([S.O.flash(), LaggedStart(S.ringRadii.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    say(ctx, RING_SAY[S.ring] || RING_SAY.center, 'They share one center.');
    await ctx.play(w.reveal('center'));
  });

  beat('concentric-card', {
    learn: 'Circles in one plane that share a center are called *concentric*. The ants walked concentric circles, each its own distance from the center.',
    teach: 'Read the card: concentric circles.',
    ask: 'What are concentric circles?',
    answer: 'Circles in one plane that share the same center, like the ants’ rings.',
  }, async (ctx) => {
    ctx.say();
    const w = S.ringW; S.ringW = null;
    await ctx.play(w.hide());
    if (!ctx.rebuilding) S.ants.spin();
    S.card = await showCard(ctx, CARDS.concentric, ANT_BOX);
  });

  beat('ripples', {
    learn: 'Drop a pebble in a lake and the ripples do the same thing: concentric circles, spreading from the spot where it fell.',
    teach: 'Watch the ripples spread.',
    ask: 'What other everyday picture shows concentric circles?',
    answer: 'The ripples from a pebble dropped in a lake: circles that share the center where it fell.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([hideCard(), S.ants.hide(), fadeAnim([S.ringRadii, S.O.mobs], 0.6), cam(ctx, ANT_BOX, {}, 0.7)]));
    S.ants = null; S.ringRadii = null;
    const rp = (S.ripples = FIG.ripples(ctx));
    await ctx.play(rp.play());
  });

  beat('radii-equal', {
    learn: 'Every point of the circle is 3 from O, so every radius is 3 long. That follows straight from the definition: the Equal Radii Corollary.',
    teach: 'Read the card: all radii are equal.',
    ask: 'Why are all the radii of a circle equal?',
    answer: 'Every point of the circle is the same distance (here 3) from the center, by the definition of a circle, so every radius has that length: the Equal Radii Corollary.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([S.ripples.hide(), cam(ctx, BOX, {}, 0.7)]));
    S.ripples = null;
    kill(S.O.mobs);
    S.O.setDir(240);
    S.circ = CH12.circle(ctx.scene, { r: 3, center: false, width: lw(ctx) });
    await ctx.play(AnimGroup([S.circ.show({ runTime: 0.9 }), S.O.show()]));
    const angs = [30, 90, 150, 210, 270, 330];
    S.fan = angs.map((d) => segMob(O, P3(d), K.gold, 2.5, 9));
    S.fanLab = angs.map((d) => glabel(ctx, gd('3'), polar(polar(O, 1.85, d), 0.3, d + 90), { size: ctx.narrow ? 14 : 16 }));
    await ctx.play(LaggedStart(S.fan.map((m, k) => AnimGroup([Create(m, { runTime: 0.5 }), Write(S.fanLab[k], { runTime: 0.4 })])), { lagRatio: 0.3 }));
    S.card = await showCard(ctx, CARDS.radii, BOX);
  });

  // ================================================================== chords and the diameter
  const BOT_DIR = (p) => () => degOf(at0(p));
  beat('chord', {
    learn: 'A segment with both ends on the circle is a *chord*. Chords can be short or long, depending on where their ends sit.',
    teach: 'Look at the chord AB.',
    ask: 'What is a chord?',
    answer: 'A segment whose two ends both lie on the circle, like AB.',
  }, async (ctx) => {
    ctx.tint(TINT_CHORD);
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim([S.fan, S.fanLab], 0.5), cam(ctx, BOX, {}, 0.7)]));
    S.fan = S.fanLab = null;
    S.O.setDir(290);
    S.aAt = () => P3(WD.CHORD.A);
    S.bAt = () => P3(WD.CHORD.B);
    S.A = ptMob(ctx, () => S.aAt(), 'A');
    S.B = ptMob(ctx, () => S.bAt(), 'B');
    S.AB = segMob(() => S.aAt(), () => S.bAt(), K.pink, 3, 10);
    await ctx.play(LaggedStart([S.A.show(), S.B.show()], { lagRatio: 0.5 }));
    await ctx.play(Create(S.AB, { runTime: 0.8 }));
  });

  beat('through-center', {
    learn: 'Drag B around the circle until chord AB passes right through the center O. Watch the readout.',
    teach: 'Drag the white dot at B until AB crosses O.',
    ask: 'Where must B be for chord AB to pass through the center, and how long is AB then?',
    answer: 'Straight across from A, at 20°. Then AB = 6.00: one radius on each side of O.',
  }, async (ctx) => {
    ctx.say();
    // B rides the circle anywhere except the stretch next to A
    const h = (S.hB = handle(ctx, WD.CHORD.B, 'B', onCircle(WD.CHORD.A + 15, WD.CHORD.A + 345)));
    kill(S.B.mobs);
    S.bAt = h.p;
    const thru = () => gap(degOf(h.p()), WD.CHORD.DIAM) < 1;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'AB', label: rm('AB'), value: () => dist(S.aAt(), h.p()), dp: 2, color: K.pink },
      { id: 'thru', text: () => `through O: ${thru() ? 'yes' : 'not yet'}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, BOX, R.inset(), 0.7)]));
    await ctx.play(S.O.flash());
    let told = false;
    h.on('release', (ev) => {
      ctx.store.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && thru()) { told = true; say(ctx, 'Now AB runs through the center. It’s 6.00 long: a radius on each side of O.', 'AB passes through O: 6.00 long.'); }
    });
    await runExplore(ctx, h, thru);
  });

  beat('diameter', {
    learn: 'A chord through the center is a *diameter*. Like radius, the word names both the segment and its length, $d$.',
    teach: 'Read the card: chord and diameter.',
    ask: 'What is a diameter?',
    answer: 'A chord that passes through the center. The word also names its length, d.',
  }, async (ctx) => {
    ctx.tint(TINT_DIAM);
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hB.moveTo(P3(WD.CHORD.DIAM), { runTime: 0.6 })]));
    kill(S.hB.mobs);
    S.hB = null;
    S.bAt = () => P3(WD.CHORD.DIAM);
    S.B = ptMob(ctx, () => S.bAt(), 'B');
    ctx.scene.add(...S.B.mobs);
    await ctx.play(Transform(S.AB, { stroke: K.violet }, { runTime: 0.7 }));
    await ctx.play(S.O.flash());
    await ctx.play(AnimGroup([segFlash(O, S.aAt(), K.gold, 0.9), segFlash(O, S.bAt(), K.gold, 0.9)]));
    S.card = await showCard(ctx, CARDS.chord, BOX);
  });

  beat('d-2r', {
    learn: 'A diameter is two radii end to end, so ${d = r + r}$. In short, ${d = 2 r}$: here ${6 = 2 \\cdot 3}$.',
    teach: 'Watch r + r become 2r.',
    ask: 'Why is a diameter twice the radius?',
    answer: 'It runs from the circle through the center to the circle again: one radius on each side of O, so d = r + r = 2r. Here 6 = 2 · 3.',
  }, async (ctx) => {
    ctx.say();
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([hideCard(), cam(ctx, BOX, Q.inset(), 0.7)]));
    // two gold bars beside the diameter, one radius each, and a violet d on the other side
    const A0 = S.aAt(), B0 = S.bAt(), h = degOf(B0) + 90, off = (p) => polar(p, 0.2, h);
    S.bars = [segMob(off(A0), off(O), K.gold, 3, 11), segMob(off(O), off(B0), K.gold, 3, 11)];
    S.barLab = [glabel(ctx, gd('r'), polar(mid(A0, O), 0.55, h)), glabel(ctx, gd('r'), polar(mid(O, B0), 0.55, h))];
    S.dLab = glabel(ctx, vi('d'), polar(polar(O, 1.3, degOf(B0)), 0.45, h + 180));
    await ctx.play(LaggedStart(S.bars.map((m, k) => AnimGroup([Create(m, { runTime: 0.6 }), Write(S.barLab[k], { runTime: 0.5 })])), { lagRatio: 0.6 }));
    await ctx.play(Write(S.dLab, { runTime: 0.5 }));
    const a = Q.add('d = r + r', { id: 'd' });
    await ctx.play(a.anim);
    await ctx.wait(0.4);
    await ctx.play(Q.replace('d', 'd = 2 r', { runTime: 1.2 }));
    await ctx.play(Q.note('6 = 2 \\cdot 3', { id: 'num', near: 'd' }).anim);
  });

  // ================================================================== a line through the center meets a chord
  const L = WD.LEVEL;
  // C, the midpoint of AB, names itself between the ray toward A and the ray pointing away from O
  const cDir = () => {
    const A = S.aAt(), C = S.cAt(), u = [A[0] - C[0], A[1] - C[1]], lu = Math.hypot(u[0], u[1]) || 1;
    let v = [C[0], C[1]], lv = Math.hypot(v[0], v[1]);
    if (lv < 1e-6) return degOf(A, C) + 45;
    const s = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv];
    return Math.atan2(s[1], s[0]) / RAD;
  };
  // set up the level chord, its midpoint C and the lavender line through O (headings in S.h)
  function levelChord(ctx) {
    S.degA = L.A; S.degB = L.B; S.h = 90;
    S.aAt = () => P3(S.degA);
    S.bAt = () => P3(S.degB);
    S.cAt = () => mid(S.aAt(), S.bAt());
    S.A = ptMob(ctx, () => S.aAt(), 'A');
    S.B = ptMob(ctx, () => S.bAt(), 'B');
    S.C = ptMob(ctx, () => S.cAt(), 'C', { dir: cDir });
    S.AB = segMob(() => S.aAt(), () => S.bAt(), K.pink, 3, 10);
    S.line = lineMob(O, () => S.h, BOX, K.lav, 2.5, 8);
    S.lineTip = () => polar(S.cAt(), 1, S.h);
    S.rmC = rightMark(ctx, () => S.cAt(), () => S.bAt(), () => polar(S.cAt(), 1, S.h));
  }
  beat('line-meets', {
    learn: 'Now let a line through the center cross a chord at a right angle. Call the crossing point C.',
    teach: 'Watch the line cross the chord at C.',
    ask: 'What is drawn now?',
    answer: 'A chord AB and a line through the center O that crosses it at C, at a right angle.',
  }, async (ctx) => {
    ctx.tint([['OC', K.lav]]);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([Q && Q.clear(), fadeAnim([S.bars, S.barLab, S.dLab, S.AB, S.A.mobs, S.B.mobs], 0.6), cam(ctx, BOX, {}, 0.7)]));
    S.bars = S.barLab = S.dLab = null;
    levelChord(ctx);
    S.O.setDir(O_DIR);
    await ctx.play(AnimGroup([S.A.show(), S.B.show()]));
    await ctx.play(Create(S.AB, { runTime: 0.7 }));
    await ctx.play(Create(S.line, { runTime: 1 }));
    await ctx.play(AnimGroup([S.C.show(), S.rmC.show()]));
  });

  const PERP_SAY = {
    always: 'Always. Let’s see why it has to happen.',
    sometimes: 'It works for every chord. Let’s see why it has to happen.',
    never: 'It always does. Let’s see why it has to happen.',
  };
  beat('perp-guess', {
    learn: 'This line through O is perpendicular to chord AB. Does it cut AB into two equal halves? Tap a box below.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'A line through the center is perpendicular to chord AB. Does it cut AB into two equal halves?',
    answer: 'Yes, always: the next steps prove it.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'always', text: 'Yes, always' }, { id: 'sometimes', text: 'Only for some chords' }, { id: 'never', text: 'Never' }]));
    await ctx.play(cam(ctx, BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'always' });
    say(ctx, PERP_SAY[g] || PERP_SAY.always, 'Always. Next: why.');
    await ctx.play(w.reveal('always'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('perp-need', {
    learn: 'To show AC = CB, we want two triangles to compare. But so far nothing joins O to A or to B.',
    teach: 'Look at the two halves of the chord.',
    ask: 'What would help us show that AC = CB?',
    answer: 'Two triangles to compare, one with side AC and one with side CB. As drawn, nothing joins O to A or to B, so there are no triangles yet.',
  }, async (ctx) => {
    ctx.tint(TINT_HALVES);
    ctx.say();
    const w = S.opts; S.opts = null;
    // the claim to prove sits in the equation column at the top, clear of the figure's labels
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([w && w.hide(), cam(ctx, BOX, Q.inset(), 0.7)]));
    const a = Q.add('\\mathrm{AC} \\overset{?}{=} \\mathrm{CB}', { id: 'q' });
    await ctx.play(AnimGroup([segFlash(S.aAt(), S.cAt(), K.pink, 1), segFlash(S.cAt(), S.bAt(), K.pink, 1), a.anim]));
    await ctx.play(LaggedStart([S.O.flash(), S.A.flash(), S.B.flash()], { lagRatio: 0.3 }));
  });

  beat('perp-idea', {
    learn: 'What could join O to A and to B with two equal lengths? Think for a moment.',
    teach: 'Ask: what could join O to A and to B?',
    ask: 'What can we draw to join O to A and to B, and why is it useful?',
    answer: 'The radii OA and OB. They are equal (all radii are), and they make two right triangles, △OCA and △OCB, with the right angles at C.',
  }, async (ctx) => {
    ctx.tint([...NO_HALVES, ...TINT_OAOB]);
    ctx.say();
    await ctx.wait(2);
    say(ctx, 'Radii! Draw OA and OB. Now there are two right triangles, △OCA and △OCB.', 'Watch the two radii draw on.');
    S.OA = segMob(O, () => S.aAt(), K.gold, 2.5, 9);
    S.OB = segMob(O, () => S.bAt(), K.gold, 2.5, 9);
    await ctx.play(LaggedStart([Create(S.OA, { runTime: 0.7 }), Create(S.OB, { runTime: 0.7 })], { lagRatio: 0.5 }));
  });

  beat('perp-do', {
    learn: 'Equal hypotenuses OA and OB, a shared leg OC: by the HL Congruence Theorem the two triangles are congruent, so AC = CB.',
    teach: 'Watch the triangles match.',
    ask: 'Why are △OCA and △OCB congruent, and what does that give?',
    answer: 'Both are right triangles; their hypotenuses OA and OB are equal radii, and they share the leg OC. By HL they are congruent, so the corresponding sides AC and CB are equal.',
  }, async (ctx) => {
    ctx.say();
    const fill = (pts) => new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: 0.14 } });
    S.fills = [fill([O, S.cAt(), S.aAt()]), fill([O, S.cAt(), S.bAt()])];
    await ctx.play(LaggedStart(S.fills.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([segFlash(O, S.aAt(), K.gold, 0.9), segFlash(O, S.bAt(), K.gold, 0.9)]));
    await ctx.play(segFlash(O, S.cAt(), K.lav, 0.9));
    S.hl = glabel(ctx, '\\text{HL}', [0.8, 1.02], { color: K.muted, size: ctx.narrow ? 15 : 17 });
    await ctx.play(Write(S.hl, { runTime: 0.5 }));
    S.tAC = ticks(ctx, () => S.aAt(), () => S.cAt());
    S.tCB = ticks(ctx, () => S.cAt(), () => S.bAt());
    await ctx.play(AnimGroup([S.tAC.show(), S.tCB.show(), S.eqs.replace('q', `${pk(rm('AC'))} = ${pk(rm('CB'))}`, { runTime: 1 })]));
  });

  beat('perp-card', {
    learn: 'That’s the Perpendicular Chord Theorem: a line through the center that’s perpendicular to a chord cuts it into equal halves.',
    teach: 'Read the new theorem card aloud.',
    ask: 'What does the Perpendicular Chord Theorem say?',
    answer: 'A line through the center that is perpendicular to a chord cuts that chord into two equal halves.',
  }, async (ctx) => {
    ctx.tint(NO_OAOB);
    ctx.say();
    const Q = S.eqs; S.eqs = null;
    await ctx.play(group([fadeAnim([S.fills, S.hl], 0.5), Q && Q.clear()]));
    S.fills = S.hl = null;
    S.card = await showCard(ctx, CARDS.perp, BOX);
  });

  // the line through O stays perpendicular to AB while A moves: its heading is halfway between the ends' directions
  const CHORDS_N = 3;
  beat('drag-chord', {
    learn: 'Drag A to make other chords. The line through O stays perpendicular to AB. Watch AC and CB.',
    teach: 'Drag the white dot at A to three new spots.',
    ask: 'For other chords, does the perpendicular line through the center still cut the chord into equal halves?',
    answer: 'Yes: AC and CB stay equal for every chord, as the theorem says.',
  }, async (ctx) => {
    ctx.tint(TINT_HALVES);
    ctx.say();
    const st = ctx.store;
    if (!st.degs) st.degs = [];
    await ctx.play(group([hideCard(), fadeAnim([S.OA, S.OB], 0.5)]));
    S.OA = S.OB = null;
    const h = (S.hA = handle(ctx, L.A, 'A', onCircle(40, 340)));
    kill(S.A.mobs);
    S.aAt = h.p;
    S.hOf = () => FIG.bisHeading(degOf(h.p()), L.B);
    S.h = S.hOf();
    h.on('change', () => { S.h = S.hOf(); });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'AC', label: rm('AC'), value: () => dist(S.aAt(), S.cAt()), dp: 2, color: K.pink },
      { id: 'CB', label: rm('CB'), value: () => dist(S.cAt(), S.bAt()), dp: 2, color: K.pink },
      { id: 'n', text: () => `chords: ${Math.min(CHORDS_N, st.degs.length)} of ${CHORDS_N}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, BOX, R.inset(), 0.7)]));
    let told = st.degs.length >= CHORDS_N;
    h.on('release', (ev) => {
      const d = Math.round(degOf(ev.p));
      if (st.degs.length < CHORDS_N && d !== L.A && !st.degs.includes(d)) st.degs.push(d);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.degs.length >= CHORDS_N) { told = true; say(ctx, 'AC and CB match for every chord, just as the theorem says.', 'AC and CB always match.'); }
    });
    await runExplore(ctx, h, () => st.degs.length >= CHORDS_N);
  });

  beat('turn-around', {
    learn: 'Now the converse: a line through O passes through the midpoint C of chord AB. Must it be perpendicular to AB?',
    teach: 'Look at the line through O and C.',
    ask: 'If a line through the center passes through the midpoint of a chord, must it be perpendicular to the chord?',
    answer: 'The next beats answer it: yes, unless the chord is a diameter.',
  }, async (ctx) => {
    ctx.tint(NO_HALVES);
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hA.moveTo(P3(L.A), { runTime: 0.7 }), S.rmC.hide(), cam(ctx, BOX, {}, 0.7)]));
    kill(S.hA.mobs);
    S.hA = null;
    S.degA = L.A; S.h = 90;
    S.aAt = () => P3(S.degA);
    S.A = ptMob(ctx, () => S.aAt(), 'A');
    ctx.scene.add(...S.A.mobs);
    S.cq = glabel(ctx, '?', () => polar(S.cAt(), 0.55, -45), { color: K.muted, size: ctx.narrow ? 20 : 24 });
    await ctx.play(AnimGroup([Indicate(S.tAC.mob, { scale: 1.6, runTime: 0.8 }), Indicate(S.tCB.mob, { scale: 1.6, runTime: 0.8 }), S.C.flash()]));
    await ctx.play(AnimGroup([segFlash(O, S.cAt(), K.lav, 1), FadeIn(S.cq, { runTime: 0.6 })]));
  });

  const EQUI_SAY = {
    bis: 'Yes: two points each equidistant from A and B fix AB’s perpendicular bisector (the Equidistant Points Theorem). So OC ⊥ AB.',
    par: 'OC crosses AB, so it can’t be parallel. Two points each equidistant from A and B fix AB’s perpendicular bisector.',
    rad: 'A radius ends on the circle; line OC runs on past it. Two points equidistant from A and B fix AB’s perpendicular bisector.',
  };
  beat('equi-guess', {
    learn: 'O is the same distance from A and B (radii), and so is C (the midpoint). What does that make line OC? Tap a box.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'O is equidistant from A and B (radii), and so is the midpoint C. What does that make line OC?',
    answer: 'AB’s perpendicular bisector: two points each equidistant from the ends of a segment fix its perpendicular bisector (the Equidistant Points Theorem). So OC ⊥ AB.',
  }, async (ctx) => {
    ctx.tint(TINT_OAOB);
    ctx.say();
    await ctx.play(fadeAnim(S.cq, 0.4));
    S.cq = null;
    S.OA = segMob(O, () => S.aAt(), K.gold, 2.5, 9);
    S.OB = segMob(O, () => S.bAt(), K.gold, 2.5, 9);
    await ctx.play(LaggedStart([Create(S.OA, { runTime: 0.6 }), Create(S.OB, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([Indicate(S.tAC.mob, { scale: 1.6, runTime: 0.8 }), Indicate(S.tCB.mob, { scale: 1.6, runTime: 0.8 })]));
    const w = (S.opts = options(ctx, [{ id: 'bis', text: 'AB’s perpendicular bisector' }, { id: 'par', text: 'A line parallel to AB' }, { id: 'rad', text: 'Just another radius' }]));
    await ctx.play(cam(ctx, BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'bis' });
    say(ctx, EQUI_SAY[g] || EQUI_SAY.bis, 'OC is AB’s ⊥ bisector.');
    await ctx.play(w.reveal('bis'));
    await ctx.play(S.rmC.show());
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== the confession: a diameter breaks the proof
  const F2 = WD.FLAT;
  beat('confess', {
    learn: 'I have to confess: that proof needs O and C to be two points. If AB is a diameter, C is O, and every line through O halves it.',
    teach: 'Watch the chord become a diameter.',
    ask: 'Which chord breaks the proof, and why?',
    answer: 'A diameter. Its midpoint C is O itself, so “line OC” is not one line: every line through O cuts a diameter in half, and most of them are not perpendicular to it.',
  }, async (ctx) => {
    ctx.tint(NO_OAOB);
    ctx.say();
    const w = S.opts; S.opts = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.OA, S.OB], 0.5), S.rmC.hide(), cam(ctx, BOX, {}, 0.7)]));
    S.OA = S.OB = null;
    S.O.setDir(300);
    await ctx.play(AnimGroup([tweenS('degA', F2.A, 2), tweenS('degB', F2.B, 2), fadeAnim(S.C.mobs, 1.8)].filter(Boolean)));
    await ctx.play(AnimGroup([Transform(S.AB, { stroke: K.violet }, { runTime: 0.6 }), S.O.flash()]));
    S.ang = AN.arc(ctx.scene, O, () => S.bAt(), () => polar(O, 1, S.h), { color: K.text, rpx: ctx.narrow ? 30 : 36, width: 2, label: 'measure', size: ctx.narrow ? 15 : 17, right: false, z: 13 });
    await ctx.play(S.ang.show());
    await ctx.play(tweenS('h', F2.TURN, 1.6));
    await ctx.play(AnimGroup([Indicate(S.tAC.mob, { scale: 1.6, runTime: 0.8 }), Indicate(S.tCB.mob, { scale: 1.6, runTime: 0.8 })]));
  });

  beat('mid-card', {
    learn: 'Every line through O halves a diameter, at any angle. So the fact holds for every chord except a diameter: the Chord Midpoint Theorem.',
    teach: 'Read the card: Chord Midpoint Theorem.',
    ask: 'What does the Chord Midpoint Theorem say, and which chords does it leave out?',
    answer: 'A line through the center and the midpoint of a chord that isn’t a diameter is perpendicular to the chord. Diameters are left out.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim(S.ang, 0.4), tweenS('h', 90, 1)]));
    S.ang = null;
    await ctx.play(AnimGroup([tweenS('degA', L.A, 1.4), tweenS('degB', L.B, 1.4), Transform(S.AB, { stroke: K.pink }, { runTime: 1.4 })]));
    S.O.setDir(O_DIR);
    await ctx.play(AnimGroup([S.C.show(), S.rmC.show()]));
    S.card = await showCard(ctx, CARDS.mid, BOX);
  });

  // ================================================================== the perpendicular bisector of a chord
  const BI = WD.BIS;
  const bisMid = () => mid(S.aAt(), S.bAt());
  const bisH = () => FIG.bisHeading(degOf(S.aAt()), degOf(S.bAt()) < degOf(S.aAt()) ? degOf(S.bAt()) + 360 : degOf(S.bAt()));
  beat('bisector', {
    learn: 'Where does a chord’s perpendicular bisector go? Compass arcs from A and B draw it, as in the constructions lesson. Watch.',
    teach: 'Watch the arcs and the dashed line.',
    ask: 'How is the perpendicular bisector of chord AB constructed, and where does it go?',
    answer: 'Arcs of one radius from A and from B cross at two points, each equidistant from A and B; the line through them is the perpendicular bisector. It runs right through the center O.',
  }, async (ctx) => {
    ctx.tint([['diameter', null]]); // no diameter is drawn from here on
    ctx.say();
    await ctx.play(group([hideCard(), fadeAnim([S.line, S.AB, S.A.mobs, S.B.mobs, S.C.mobs, S.tAC.mobs, S.tCB.mobs], 0.6), S.rmC && S.rmC.scene ? S.rmC.hide() : null, cam(ctx, BOX, {}, 0.7)]));
    S.line = S.tAC = S.tCB = S.rmC = null;
    S.aAt = () => P3(BI.A);
    S.bAt = () => P3(BI.B);
    S.cAt = bisMid;
    S.A = ptMob(ctx, () => S.aAt(), 'A');
    S.B = ptMob(ctx, () => S.bAt(), 'B');
    S.AB = segMob(() => S.aAt(), () => S.bAt(), K.pink, 3, 10);
    S.O.setDir(10); // O's name sits right of O, clear of the arcs that cross just below-left of it
    await ctx.play(AnimGroup([S.A.show(), S.B.show()]));
    await ctx.play(Create(S.AB, { runTime: 0.7 }));
    // the two crossings of the arcs, on the bisector, 1.503 from C each way
    const A0 = S.aAt(), B0 = S.bAt(), C0 = bisMid(), hh = bisH(), k = Math.sqrt(BI.ARC ** 2 - (dist(A0, B0) / 2) ** 2);
    const X = [polar(C0, k, hh), polar(C0, -k, hh)];
    const comp = (S.comp = CH6.compass(ctx.scene));
    const sw = 13;
    for (const c of [A0, B0]) {
      for (const x of X) { const d = degOf(x, c); await ctx.play(comp.arc(c, BI.ARC, d - sw, d + sw, { runTime: 0.8 })); }
    }
    S.bisH = bisH;
    S.bis = lineMob(() => S.cAt(), () => S.bisH(), BOX, K.text, 2, 8, '7 6');
    await ctx.play(Create(S.bis, { runTime: 1 }));
    await ctx.play(S.O.flash());
  });

  beat('bisector-drag', {
    learn: 'Drag B to make other chords. The dashed line is always that chord’s perpendicular bisector. Watch how far it passes from O.',
    teach: 'Drag the white dot at B to three new spots.',
    ask: 'For other chords, how far from the center does the perpendicular bisector pass?',
    answer: 'Always 0.00 away: every chord’s perpendicular bisector passes through the center.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    if (!st.degs) st.degs = [];
    const comp = S.comp; S.comp = null;
    await ctx.play(comp.clear());
    S.O.setDir(145);
    const h = (S.hB = handle(ctx, BI.B, 'B', onCircle(200, 350)));
    kill(S.B.mobs);
    S.bAt = h.p;
    S.C = ptMob(ctx, () => S.cAt(), 'C', { dir: () => bisH() - 45 });
    S.tAC = ticks(ctx, () => S.aAt(), () => S.cAt());
    S.tCB = ticks(ctx, () => S.cAt(), () => S.bAt());
    S.rmC = rightMark(ctx, () => S.cAt(), () => S.bAt(), () => polar(S.cAt(), 1, bisH()));
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'dist', text: () => `O to dashed line: ${FIG.lineDist(O, S.cAt(), bisH()).toFixed(2)}`, color: K.text },
      { id: 'n', text: () => `chords: ${Math.min(CHORDS_N, st.degs.length)} of ${CHORDS_N}`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([S.C.show(), S.tAC.show(), S.tCB.show(), S.rmC.show(), R.show(), cam(ctx, BOX, R.inset(), 0.7)]));
    let told = st.degs.length >= CHORDS_N;
    h.on('release', (ev) => {
      const d = Math.round(degOf(ev.p));
      if (st.degs.length < CHORDS_N && d !== BI.B && !st.degs.includes(d)) st.degs.push(d);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.degs.length >= CHORDS_N) { told = true; say(ctx, 'The distance stays 0.00: every chord’s perpendicular bisector passes through the center.', 'Always through the center.'); }
    });
    await runExplore(ctx, h, () => st.degs.length >= CHORDS_N);
  });

  beat('suppose', {
    learn: 'Why must it pass through O? Try the opposite: suppose the bisector missed O, like this gray line. What would follow?',
    teach: 'Look at the gray line that misses O.',
    ask: 'How can we show that the perpendicular bisector must pass through the center?',
    answer: 'Suppose it doesn’t and follow where that leads, an indirect proof. The gray line plays the bisector that misses O.',
  }, async (ctx) => {
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hB.moveTo(P3(BI.B), { runTime: 0.7 }), cam(ctx, BOX, {}, 0.7)]));
    kill(S.hB.mobs);
    S.hB = null;
    S.bAt = () => P3(BI.B);
    S.B = ptMob(ctx, () => S.bAt(), 'B');
    ctx.scene.add(...S.B.mobs);
    // the dashed line turns about C until it misses O: the impossible "suppose" picture, in gray. Heading bisH() - 180
    // is the same line as bisH(), and from there the turn to BI.GHOST is short and never crosses the chord.
    S.gh = bisH() - 180;
    S.bisH = () => S.gh;
    S.O.setDir(10); // the gray line will pass to the left of O
    await ctx.play(AnimGroup([S.rmC.hide(), Transform(S.bis, { stroke: K.muted }, { runTime: 0.6 })]));
    S.rmGhost = rightMark(ctx, () => S.cAt(), () => S.aAt(), () => polar(S.cAt(), 1, S.gh), K.muted);
    await ctx.play(tweenS('gh', BI.GHOST, 1.2));
    // the word sits past the gray line's top end, outside the circle, to the right of the line
    const top = polar(S.cAt(), 5.25, BI.GHOST);
    S.supLab = Text('suppose', { at: [top[0] + 0.25, top[1]], align: 'left', size: ctx.narrow ? 14 : 15, color: K.muted, z: 18 });
    await ctx.play(AnimGroup([S.rmGhost.show(), Write(S.supLab, { runTime: 0.6 })]));
  });

  beat('suppose-oc', {
    learn: 'The gray line passes through C but misses O, so C isn’t O: AB isn’t a diameter. By the Chord Midpoint Theorem, OC ⊥ AB too.',
    teach: 'Watch segment OC draw on.',
    ask: 'Suppose the perpendicular bisector missed the center. What else would be perpendicular to AB at C?',
    answer: 'The line OC. The bisector passes through C but not O, so C isn’t O and AB isn’t a diameter; by the Chord Midpoint Theorem, OC is perpendicular to AB as well.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([S.C.flash(), S.O.flash()], { lagRatio: 0.5 }));
    S.OC = segMob(O, () => S.cAt(), K.lav, 2.5, 9);
    S.rmOC = rightMark(ctx, () => S.cAt(), () => S.bAt(), O, K.text);
    await ctx.play(Create(S.OC, { runTime: 0.8 }));
    await ctx.play(S.rmOC.show());
  });

  beat('two-perps', {
    learn: 'Two perpendiculars to AB at C? Through a point on a line there is exactly one (Perpendicular Through a Point on a Line).',
    teach: 'Look at the two right-angle marks at C.',
    ask: 'What is wrong with having two perpendiculars to AB at C?',
    answer: 'Through a point on a line there is exactly one perpendicular to the line (Perpendicular Through a Point on a Line), so the gray line and OC can’t both be perpendicular to AB at C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.rmGhost.flash(), S.rmOC.flash()]));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([S.rmGhost.flash(), S.rmOC.flash()]));
  });

  beat('bisector-card', {
    learn: 'So the supposition is false: the perpendicular bisector passes through O. That’s the Chord Bisector Theorem.',
    teach: 'Read the card: Chord Bisector Theorem.',
    ask: 'Why can’t the perpendicular bisector miss the center?',
    answer: 'Then the bisector and OC would be two different lines perpendicular to AB at C, but through a point on a line there is exactly one perpendicular. So the supposition is false: the bisector passes through O.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim([S.supLab, S.rmGhost], 0.5), tweenS('gh', bisH() - 180, 1.2)]));
    S.supLab = S.rmGhost = null;
    S.O.setDir(145);
    await ctx.play(AnimGroup([Transform(S.bis, { stroke: K.text }, { runTime: 0.5 }), S.O.flash()]));
    S.card = await showCard(ctx, CARDS.bis, BOX);
  });

  // ================================================================== your turn: circle H
  const YT = WD.YT;
  const TINT_YT = [['diameter', null], ['chord', null], ['HU', K.gold], ['BU', K.pink], ['MU', K.pink], ['RA', K.violet]];
  const YT_SAY = {
    b8: 'Yes, 8. Half of BU is 4, and BU is twice that. Next, where the 4 comes from.',
    b4: '4 is only MU, half of the chord. BU is twice as long. Here’s where the 4 comes from.',
    b10: '10 is the diameter RA, twice HU. BU is shorter than a diameter. Here’s how to find it.',
  };
  beat('your-turn', {
    learn: 'Your turn. In circle H, diameter RA cuts chord BU in half at M. HU = 5 and HM = 3. How long is BU? Tap 4, 8 or 10.',
    teach: 'Tap 4, 8 or 10 below.',
    ask: 'In circle H, diameter RA cuts chord BU into two equal halves at M; HU = 5 and HM = 3. How long is BU?',
    answer: 'BU = 8. BU isn’t a diameter, so RA ⊥ BU (Chord Midpoint Theorem), and in right △HMU, MU² = 5² − 3² = 16 and MU = 4; M is the midpoint, so BU = 2 · 4 = 8.',
  }, async (ctx) => {
    ctx.tint(TINT_YT);
    ctx.say();
    await ctx.play(hideCard());
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'ring') delete S[k];
    const w = (S.opts = options(ctx, [{ id: 'b4', text: '4' }, { id: 'b8', text: '8' }, { id: 'b10', text: '10' }], { layout: 'row', markWrong: true }));
    camNow(ctx, YT.BOX, w.inset());
    S.circ = CH12.circle(ctx.scene, { r: 3, center: false, width: lw(ctx) });
    const P = (S.yt = {
      H: ptMob(ctx, YT.H, 'H', { dir: 150 }), R: ptMob(ctx, YT.R, 'R', { dir: 90 }), A: ptMob(ctx, YT.A, 'A', { dir: 270 }),
      B: ptMob(ctx, YT.B, 'B'), U: ptMob(ctx, YT.U, 'U'), M: ptMob(ctx, YT.M, 'M', { dir: 225 }),
    });
    S.RA = segMob(YT.R, YT.A, K.violet, 3, 9);
    S.BU = segMob(YT.B, YT.U, K.pink, 3, 10);
    S.HU = segMob(YT.H, YT.U, K.gold, 2.5, 9);
    S.lab5 = glabel(ctx, gd('5'), [1.55, -0.55]);
    S.lab3 = glabel(ctx, '3', [-0.4, -0.9]);
    S.ytTicks = [ticks(ctx, YT.B, YT.M), ticks(ctx, YT.M, YT.U)];
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([P.H.show(), P.R.show(), P.A.show(), Create(S.RA, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([P.B.show(), P.U.show(), Create(S.BU, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([P.M.show(), ...S.ytTicks.map((t) => t.show())]));
    await ctx.play(AnimGroup([Create(S.HU, { runTime: 0.6 }), Write(S.lab5, { runTime: 0.5 }), Write(S.lab3, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'b8' });
    say(ctx, YT_SAY[g] || YT_SAY.b8, 'BU = 8.');
    await ctx.play(w.reveal('b8'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'RA halves BU, not a diameter, so RA ⊥ BU (Chord Midpoint Theorem); the Pythagorean Theorem in △HMU gives MU = 4.',
    teach: 'Watch the numbers fly into the equation.',
    ask: 'Why is △HMU a right triangle, and how long is MU?',
    answer: 'RA passes through the center and the midpoint M of BU, which is not a diameter, so RA ⊥ BU (Chord Midpoint Theorem). Then HM² + MU² = HU²: 3² + MU² = 5², MU² = 25 − 9 = 16, MU = 4.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts; S.opts = null;
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([w && w.hide(), cam(ctx, YT.BOX, Q.inset(), 0.7)]));
    S.rmM = rightMark(ctx, YT.M, YT.U, YT.H);
    S.fill = new PathMob([YT.H, YT.M, YT.U], { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: 0.14 } });
    await ctx.play(S.rmM.show());
    await ctx.play(FadeIn(S.fill, { runTime: 0.6 }));
    await ctx.play(Q.add(`${rm('HM')}^2 + ${rm('MU')}^2 = ${rm('HU')}^2`, { id: 'py' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('py', `3^2 + ${rm('MU')}^2 = ${gd('5')}^2`, { extra: [S.lab3, S.lab5], key: [[rm('HM'), null], [rm('HU'), null]], runTime: 1.3 }));
    await ctx.play(Q.note(`${rm('MU')}^2 = 25 - 9 = 16`, { id: 'sq', near: 'py' }).anim);
    await ctx.play(Q.add(`${rm('MU')} = 4`, { id: 'mu' }).anim);
  });

  beat('your-turn-double', {
    learn: 'M is the midpoint, so BU is twice MU: ${2 \\cdot 4 = 8}$. The answer 4 stops halfway across the chord.',
    teach: 'Watch 4 fly in from MU.',
    ask: 'Why is BU twice MU, and why is 4 the tempting wrong answer?',
    answer: 'M is the midpoint of BU, so BM = MU = 4 and BU = 2 · 4 = 8. The answer 4 is MU alone: it stops halfway across the chord.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    await ctx.play(AnimGroup([segFlash(YT.B, YT.M, K.pink, 1), segFlash(YT.M, YT.U, K.pink, 1), ...S.ytTicks.map((t) => Indicate(t.mob, { scale: 1.6, runTime: 0.9 }))]));
    await ctx.play(Q.add(`${rm('BU')} = 2\\,${rm('MU')}`, { id: 'bu' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('bu', `${rm('BU')} = 2 \\cdot 4 = 8`, { extra: ['mu'], key: [[rm('MU'), null]], runTime: 1.3 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Every point of a circle lies $r$ from its center, so all its radii are equal, and a diameter is $d = 2r$.',
    'A line through the center that is ⊥ to a chord halves it; one that halves a chord (not a diameter) is ⊥ to it.',
    'The perpendicular bisector of every chord passes through the center.',
  ];
  // the hook comes back: the ants' rings, each a circle fixed by its center and its radius
  beat('ants-return', {
    learn: 'Back to the ants: each ring was a circle, fixed by just its center and its radius. All four rings shared one center.',
    teach: 'Look back at the ants’ rings.',
    ask: 'What fixes each of the ants’ rings, and what do the four rings share?',
    answer: 'Each ring is a circle, fixed by its center and its radius. All four share one center: they are concentric.',
  }, async (ctx) => {
    ctx.tint([['HU', null], ['BU', null], ['MU', null], ['RA', null]]);
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, ANT_BOX);
    const a = (S.ants = FIG.ants(ctx));
    S.O = ptMob(ctx, O, 'O', { dir: 260 });
    S.ringRadii = WD.RINGS.map(([r], k) => segMob(O, polar(O, r, RING_RADII[k]), K.gold, 2.5, 6));
    await ctx.play(a.show());
    if (!ctx.rebuilding) a.spin();
    await ctx.play(AnimGroup([S.O.show(), LaggedStart(S.ringRadii.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 })]));
  });

  beat('takeaway', {
    learn: 'What to keep: all radii are equal, a diameter is two radii, and three facts about a line through the center and a chord.',
    teach: 'Read the three rows.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Every radius of a circle has the same length, and d = 2r; a line through the center is perpendicular to a chord exactly when it halves it (diameters aside); every chord’s perpendicular bisector passes through the center.',
  }, async (ctx) => {
    ctx.tint([['radius', null], ['radii', null], ['r', null], ['d', null]]);
    ctx.say();
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  beat('teaser', {
    learn: 'Next: a line that touches a circle at exactly one point. A weight whirled on a rope shows where such lines come from.',
    teach: 'Next: Tangents',
    ask: 'Can a line meet a circle at exactly one point?',
    answer: 'Yes: the next lesson calls such a line a tangent, starting from a weight whirled on a rope and let go.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, [-4.6, -3.8, 4.6, 4.8]);
    const circ = CH12.circle(ctx.scene, { r: 3, center: false, width: lw(ctx) });
    const Oc = ptMob(ctx, O, 'O', { dir: -135 });
    await ctx.play(AnimGroup([circ.show({ runTime: 0.9 }), Oc.show()]));
    S.ty = 4.4;
    const ln = new PathMob([[-4.6, 4.4], [4.6, 4.4]], { stroke: K.muted, width: 2, z: 8 });
    ln.addUpdater(() => { ln.pts = [[-4.6, S.ty], [4.6, S.ty]]; });
    const hit = (s) => { const d = new Dot([0, 0], { r: 5, style: { fill: K.text, stroke: 'none' }, z: 12 }); d.addUpdater(() => { const x = Math.sqrt(Math.max(0, 9 - S.ty * S.ty)); d.p = [s * x, S.ty]; d.style.opacity = Math.abs(S.ty) <= 3 + 1e-9 ? 1 : 0; }); return d; };
    const dots = [hit(-1), hit(1)];
    ctx.scene.add(...dots);
    await ctx.play(Create(ln, { runTime: 0.6 }));
    await ctx.play(tweenS('ty', 1.5, 1.6));
    await ctx.wait(0.4);
    await ctx.play(tweenS('ty', 3, 1.6));
    await ctx.play(Indicate(dots, { scale: 1.8, runTime: 0.9 }));
  });

  root.LESSON = { title: 'Circles, Radii, and Chords', beats };
})(window);
