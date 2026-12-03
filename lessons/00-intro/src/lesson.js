// "Euclid, the Surfer, and the Spotter": the 15 beats of the Introduction lesson (the opening quote, then 14).
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (euclid, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, VGroup, Create, Write, FadeIn, FadeOut, Transform, Indicate,
    LaggedStart, Anim } = E;
  const I = ISLAND;
  const { FIG, contour, rightMark, HeatMob, SweepIn, tapPoint, housePoint } = root.FIG;
  const K = { text: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255', spot: '#5cd0b3', surf: '#f0ac5f' };
  const S = {};
  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const EU = { A: [0, 0], B: [4, 0], C: [2, 2 * Math.sqrt(3)] };       // Euclid's segment, before it grows into the island
  const REG = { seg: [-1.2, -1.4, 5.2, 1.4], eu: [-4.3, -4.3, 8.3, 4.3], island: [-1.4, -1.5, 13.4, 12.2] };
  const NEED = 3;
  const PANEL_W = 300;

  const vlabel = (name, p, dx, dy) => new Label(`\\mathit{${name}}`, { at: p, dx, dy, size: 22, z: 30 });
  const note = (s, at, o = {}) => Text(s, Object.assign({ at, size: 16, color: K.text, z: 30 }, o));
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms; };
  async function clearDyn(ctx, runTime = 0.6) {
    const list = S.dyn.splice(0);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out some of the registered mobs (the rest stay on the stage)
  async function retire(ctx, list, runTime = 0.5) {
    const gone = (list || []).filter(Boolean);
    S.dyn = S.dyn.filter((m) => !gone.includes(m));
    if (gone.length) await ctx.play(FadeOut(gone, { runTime }));
  }
  const near = (p, q, r) => I.dist(p, q) <= r;
  const sideMid = (side) => { const [u, v] = I.sideEnds(side); return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; };
  const heatSpot = () => (S.hs = S.hs || I.heat(I.spotterTotal, 2000));
  const heatSurf = () => (S.hf = S.hf || I.heat(I.surferTotal, 2000));

  // A readout panel: on a wide stage a column at the left, on a narrow one a block at the top. Returns row anchors and camera insets.
  function layout(ctx, rows) {
    const ui = ctx.uiScale, narrow = ctx.narrow, ins = ctx.insets;
    const lh = (narrow ? 21 : 27) * ui, fs = narrow ? 14 : 19;
    const x = ins.left + (narrow ? 6 : 14), y0 = ins.top + (narrow ? 8 : 14);
    return {
      lh, fs, x, narrow, y: (i) => y0 + lh * (i + 0.5),
      insets: narrow ? { top: Math.ceil(rows * lh + 14) } : { left: Math.ceil(PANEL_W * ui) },
    };
  }
  const row = (L, i, tex, color) => new Label(tex, { at: [L.x, L.y(i)], space: 'hud', align: 'left', size: L.fs, color, z: 30 });
  const textRow = (L, i, s, color) => Text(s, { at: [L.x, L.y(i)], space: 'hud', align: 'left', size: L.fs, color: color || K.text, z: 30 });
  // Score rows: one line on a wide stage, one short line per figure on a narrow one.
  const scoreRows = (L, wide, narrow) => (L.narrow ? narrow : wide).map(([s, color], i) => textRow(L, i, s, color));
  const frameIsland = (ctx, L, o = {}) => ctx.frame(REG.island, Object.assign({ pad: 14, insets: L ? L.insets : undefined, runTime: 1 }, o));
  const sumTex = (parts, total, L, name) => `\\mathit{${name}}\\;\\;${parts.map(fmt1).join('+')}=${fmt1(total)}${L.narrow ? '' : '\\text{ km}'}`;

  // ---------------------------------------------------------------- what is measured
  const KIND = {
    spotter: {
      color: K.spot,
      parts: (p) => [I.dist(p, I.A), I.dist(p, I.B), I.dist(p, I.C)],
      total: I.spotterTotal,
      legs: (p) => [[p, I.A], [p, I.B], [p, I.C]],
      pins: [['D', I.D], ['E', I.E]],
    },
    surfer: {
      color: K.surf,
      parts: (p) => [I.distToSide(p, 'CA'), I.distToSide(p, 'AB'), I.distToSide(p, 'BC')],
      total: I.surferTotal,
      legs: (p) => [[p, I.perpFoot(p, 'CA')], [p, I.perpFoot(p, 'AB')], [p, I.perpFoot(p, 'BC')]],
      pins: [['D', I.D]],
    },
  };
  const SIDES = ['CA', 'AB', 'BC'];

  function pinMobs(p, label, color, dy = -13, dx = 0) {
    const dot = new Dot(p, { r: 5, style: { fill: color, stroke: 'none' }, z: 32 });
    const lab = Text(label, { at: p, dx, dy, size: 14, color, z: 33 });
    return [dot, lab];
  }

  // The explore beat shared by the spotter and the surfer: the two measured spots first, then the learner's own pins.
  async function measureBeat(ctx, kind) {
    const k = KIND[kind], st = ctx.store, scene = ctx.scene;
    st.pins = st.pins || [];
    S.pins = S.pins || {}; S.pins[kind] = st.pins;
    S.pinMobs = [];
    const rows = k.pins.length + 2, L = layout(ctx, rows);
    ctx.say();
    await ctx.play(frameIsland(ctx, L));
    // The two measured spots: thin paths, a pin and a sum for each
    const jac = [], temp = [];
    k.pins.forEach(([name, p], n) => {
      const legs = k.legs(p).map(([a, b]) => Line(a, b, { stroke: k.color, width: 1.6, opacity: 0.5, z: 20 }));
      const pm = name === 'E' ? pinMobs(p, `${name} ${fmt1(k.total(p))}`, k.color, 0, -34) : pinMobs(p, `${name} ${fmt1(k.total(p))}`, k.color);
      const r = row(L, n, sumTex(k.parts(p), k.total(p), L, name), k.color);
      jac.push(...legs, ...pm, r); S.pinMobs.push(...pm);
      temp.push(...legs, r);
    });
    dyn(jac);
    await ctx.play(LaggedStart(jac.map((m) => FadeIn(m, { runTime: 0.7 })), { lagRatio: 0.12 }));
    // the learner's pins from earlier in this beat (a resize or a rebuild keeps them)
    const pinList = [];
    const addPinMobs = (pin) => { const ms = pinMobs(pin.p, fmt1(pin.total), k.color, 19); scene.add(...ms); dyn(ms); pinList.push(...ms); S.pinMobs.push(...ms); };
    st.pins.forEach(addPinMobs);
    // the live house, its paths and lengths, and the readouts
    const start = st.house || [8.8, 2.2];
    const legMobs = [0, 1, 2].map(() => Line(start, start, { stroke: k.color, width: 3, z: 25 }));
    const lens = [0, 1, 2].map(() => Text('0.0', { at: start, dy: -11, size: 15, color: k.color, z: 31 }));
    const marks = kind === 'surfer' ? [0, 1, 2].map(() => Poly([start, start, start], { stroke: k.color, width: 1.6, z: 26 })) : [];
    const live = row(L, rows - 2, sumTex([0, 0, 0], 0, L, 'you'), K.text);
    const count = textRow(L, rows - 1, `pins ${st.pins.length} of ${NEED}`, K.text);
    const house = housePoint(scene, start, { color: k.color, onRelease: (p) => drop(p) });
    dyn(legMobs, lens, marks, live, count, house.mobs);
    temp.push(...legMobs, ...lens, ...marks, live, count, ...house.mobs);
    S.temp = temp;
    const refresh = (p) => {
      st.house = p.slice();
      const legs = k.legs(p), parts = k.parts(p);
      legs.forEach(([a, b], n) => {
        legMobs[n].pts = [a, b];
        lens[n].at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; lens[n].setContent(fmt1(parts[n]));
        if (marks[n]) marks[n].pts = rightMark(b, SIDES[n], a, 0.45);
      });
      live.setContent(sumTex(parts, k.total(p), L, 'you'));
      scene.requestRender();
    };
    house.on(refresh);
    refresh(start);
    await ctx.play(FadeIn([...legMobs, ...lens, ...marks, live, count, ...house.mobs], { runTime: 0.8 }));
    if (ctx.rebuilding) { house.lock(); return; }

    const tell = () => {
      const n = st.pins.length, left = NEED - n;
      count.setContent(n >= NEED ? `pins ${n >= NEED + 1 ? `${n} (${NEED} needed)` : `${n} of ${NEED}`}: ${L.narrow ? 'ready' : 'ready, tap the arrow'}` : `pins ${n} of ${NEED}`);
      if (n === 0) return;
      const t = fmt1(k.total(st.pins[n - 1].p));
      try {
        if (n > NEED) ctx.say(`Pin ${n}: ${t} km. You have enough pins. Tap the arrow to continue.`, 'Enough pins. Continue.');
        else if (n >= NEED) ctx.say(`Pin ${n}: ${t} km. That's three pins. Tap the arrow to continue.`, 'Three pins. Continue.');
        else ctx.say(`Pin ${n}: ${t} km. ${left} more to go. Try a very different spot.`, left === 1 ? 'Drop one more pin.' : `Drop ${left} more pins.`);
      } catch (e) { /* the beat changed */ }
    };
    function drop(p) {
      if (st.pins.length >= NEED && ctx.rebuilding) return;
      const fresh = st.pins.every((q) => I.dist(q.p, p) >= 0.6) && k.pins.every(([, q]) => I.dist(q, p) >= 0.6);
      if (!fresh) { try { ctx.say('That is too close to another pin. Try a different spot.', 'Try a different spot.'); } catch (e) { /* ignore */ } return; }
      const pin = { p: p.slice(), total: k.total(p) };
      st.pins.push(pin);
      addPinMobs(pin);
      tell();
      ctx.poke();
    }
    tell();
    await ctx.explore({
      done: () => st.pins.length >= NEED,
      progress: () => st.pins.length,
      autoComplete: () => { for (const q of [[3, 2], [8.5, 1.5], [6, 7]]) { house.set(q); drop(q); } },
    });
    house.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // The heat map for a whole-island measurement, with the score line style.
  const spotHeat = () => new HeatMob(heatSpot(), { dark: '#0b3a32', vivid: K.spot, z: 2, alpha: 0.92 });
  const surfHeat = () => new HeatMob(heatSurf(), { dark: '#9a6a28', vivid: K.surf, z: 2, alpha: 0.5, lo: 10.39, hi: 10.39 });

  // ---------------------------------------------------------------- the beats
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // 2 ------------------------------------------------------------------
  beat('euclid', {
    learn: 'About 2,300 years ago, Euclid’s *Elements* began with one task: build a triangle with equal sides, using only a straightedge and a compass.',
    teach: 'Euclid’s first construction.',
    ask: 'What shape do you think Euclid will build from one segment?',
    answer: 'A triangle whose three sides are equal, an equilateral triangle. Only a straightedge and a compass are allowed (Elements, Book I, Proposition 1).',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    S.dyn = [];
    ctx.say();
    ctx.frameNow(REG.seg);
    S.pA = vlabel('A', EU.A, -16, 16); S.pB = vlabel('B', EU.B, 16, 16);
    S.ab = Line(EU.A, EU.B, { stroke: K.text, width: 3, z: 5 });
    await ctx.play(Create(S.ab, { runTime: 1.3 }));
    await ctx.play(LaggedStart([Write(S.pA), Write(S.pB)], { lagRatio: 0.4 }));
  });

  // 3 ------------------------------------------------------------------
  beat('where-circles', {
    learn: 'Set the compass to the length of AB and circle around A, then around B. Where will the circles cross? Tap your guess.',
    teach: 'Tap where the circles will cross.',
    ask: 'The circles are about to be drawn around A and B. Where will they cross above AB?',
    answer: 'At C, exactly as far from A as from B, and that far is also the length of AB. So CA, CB and AB are all equal: an equilateral triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(ctx.frame(REG.eu, { runTime: 1 })); // zoom out so both circles will fit
    const w = tapPoint(ctx.scene, { bounds: REG.eu, label: 'Tap where the circles will cross' });
    const g = await ctx.ask(w, { default: [2.5, 3.2] });
    dyn(w.mobs);
    const ok = I.dist(g, EU.C) <= 0.7;
    ctx.say('The circles cross at C. All three sides are the same length: an *equilateral* triangle.', 'The circles meet at C.');
    const swing = (c, r) => {
      const arc = new Arc(c, r, 0, 360, { stroke: K.muted, width: 2, n: 160, z: 3 });
      const rad = Line(c, [c[0] + r, c[1]], { stroke: K.muted, width: 1.5, dash: '5 5', z: 3 });
      dyn(arc);
      return new Anim({ runTime: 2, rateFunc: E.rate.smooth }, {
        begin: (sc) => { arc.partial = [0, 0]; sc.add(arc, rad); },
        update: (a) => { arc.partial = [0, a]; const t = a * 2 * Math.PI; rad.pts = [c, [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]]; },
        finish: () => { arc.partial = [0, 1]; if (rad.scene) rad.scene.remove(rad); },
      });
    };
    await ctx.play(swing(EU.A, 4));
    await ctx.play(swing(EU.B, 4));
    S.cDot = new Dot(EU.C, { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 40 });
    S.pC = vlabel('C', EU.C, 0, -18);
    S.ca = Line(EU.C, EU.A, { stroke: K.truth, width: 3, z: 5 });
    S.cb = Line(EU.C, EU.B, { stroke: K.truth, width: 3, z: 5 });
    dyn(S.cDot);
    await ctx.play(FadeIn(S.cDot, { runTime: 0.5 }), Write(S.pC));
    await ctx.play(LaggedStart([Create(S.ca, { runTime: 0.9 }), Create(S.cb, { runTime: 0.9 })], { lagRatio: 0.4 }));
    S.word = Text('equilateral', { at: ctx.size.w < 600 ? EU.C : [2, 0.8], dy: ctx.size.w < 600 ? -72 : 0, size: 22, color: K.text, z: 30 });
    dyn(S.word);
    const extra = [S.word];
    if (ok) { const m = W.mark(g, true, { dx: 22, dy: -22, mobOpts: { z: 53 } }); dyn(m); extra.push(m); }
    await ctx.play(LaggedStart(extra.map((m) => (m === S.word ? Write(m) : FadeIn(m, { runTime: 0.5 }))), { lagRatio: 0.3 }));
  });

  // 4 ------------------------------------------------------------------
  beat('island', {
    learn: 'Make it an island, 12 km on each side. One stormy night a ship sinks, and two sailors swim ashore.',
    teach: 'An island, 12 km on each side.',
    ask: 'If the segment AB is 12 km long, how long is each of the other two sides?',
    answer: '12 km: the triangle keeps three equal sides, so the island is an equilateral triangle, 12 km on each side.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    const side = (p, q, dx, dy) => Text('12 km', { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx, dy, size: 18, color: K.text, z: 30 });
    S.sideLabs = [side(I.A, I.B, 0, 24), side(I.B, I.C, 36, -6), side(I.C, I.A, -36, -6)];
    S.contours = [[0.8, 0, '#555555'], [1.8, 1.3, '#444444'], [3.0, 2.6, '#333333']].map(([d, ph, c]) => Poly(contour(d, ph), { closed: true, stroke: c, width: 1.3, z: 0 }));
    await ctx.play(
      Transform(S.ab, { pts: [I.A, I.B], stroke: K.text }),
      Transform(S.ca, { pts: [I.C, I.A], stroke: K.text }),
      Transform(S.cb, { pts: [I.C, I.B], stroke: K.text }),
      Transform(S.pA, { at: I.A }), Transform(S.pB, { at: I.B }), Transform(S.pC, { at: I.C }),
      ctx.frame(REG.island, { pad: 14, runTime: 1.6 }),
    );
    await ctx.play(LaggedStart(S.contours.map((c) => Create(c, { runTime: 1.2 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.sideLabs.map((t) => Write(t)), { lagRatio: 0.3 }));
  });

  // 5 ------------------------------------------------------------------
  beat('spotter', {
    learn: 'One sailor wants rescuing. He’ll watch from a different corner each day, so he needs a path to every corner, as short as possible.',
    teach: 'The spotter: a path to every corner.',
    ask: 'The spotter will watch from a different corner each day. What does he need from his house to each corner?',
    answer: 'A path from the house to each of the three corners. He wants the paths to add up to as little clearing as possible.',
  }, async (ctx) => {
    ctx.say();
    S.spot = new Glyph(FIG.spotter, { at: I.A, size: 58, dy: -30, style: { stroke: K.text, width: 2 }, z: 35 });
    await ctx.play(FadeIn(S.spot, { runTime: 0.8 }));
    for (const c of [I.B, I.C]) {
      await ctx.play(Indicate(S.spot, { scale: 1.15, runTime: 0.5 }));
      await ctx.play(Transform(S.spot, c === I.C ? { at: c, dx: 40 } : { at: c }, { runTime: 1.1 }));
    }
    await ctx.play(Indicate(S.spot, { scale: 1.15, runTime: 0.5 }));
  });

  // 6 ------------------------------------------------------------------
  beat('spotter-guess', {
    learn: 'Where should he build his house? Tap your guess.',
    teach: 'Tap the best place for the spotter’s house.',
    ask: 'Where on the island should the spotter build, to clear as little path as possible?',
    answer: 'Guesses vary: many say the middle. The next steps measure it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.spot, { runTime: 0.5 }));
    const w = tapPoint(ctx.scene, { bounds: REG.island, clamp: I.clampInside, label: 'Tap the best place for the spotter’s house' });
    const g = await ctx.ask(w, { default: [4.5, 3] });
    S.spotGuess = g;
    dyn(w.mobs);
    ctx.say('Your guess is the yellow dot. Now let’s measure some real spots.', 'Your guess: the yellow dot.');
  });

  // 7 ------------------------------------------------------------------
  beat('spotter-measure', {
    learn: 'Two spots are already measured: D needs 21.5 km of path, E needs 22.5. Drag the house and drop three pins.',
    teach: 'Drag the house. Drop three pins.',
    ask: 'Which of the two measured spots is better, D or E? Where do you think the best spot is?',
    answer: 'D: 4.4 + 9.1 + 8.0 = 21.5 km beats E: 10.5 + 5.0 + 7.0 = 22.5 km. Pins elsewhere show totals between about 21 and 24 km.',
  }, (ctx) => measureBeat(ctx, 'spotter'));

  // 8 ------------------------------------------------------------------
  beat('spotter-reveal', {
    learn: 'Measured at 2,000 spots, the least path is about 20.8 km, near the center.',
    teach: 'Every spot, measured.',
    ask: 'Where on the island do you think the total is smallest? Where is it largest?',
    answer: 'The total is smallest near the center, about 20.8 km, and grows toward the corners. The learner’s own guess is shown next to the lowest measured spot.',
  }, async (ctx) => {
    const L = layout(ctx, 4);
    const low = I.lowest(heatSpot());
    const you = I.spotterTotal(S.spotGuess);
    ctx.say(`Measured at 2,000 spots, the least path is about ${fmt1(low.v)} km, near the center. Your guess needs ${fmt1(you)} km.`, 'Every spot, measured.');
    S.heat = spotHeat();
    const dots = [
      new Dot(S.spotGuess, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 }),
      new Dot(low.p, { r: 7, style: { fill: K.truth, stroke: '#000000', width: 1 }, z: 51 }),
    ];
    const tags = [
      Text('you', { at: S.spotGuess, dx: -18, dy: 16, size: 15, color: K.guess, z: 52 }),
      Text('lowest', { at: low.p, dx: 28, dy: -14, size: 15, color: K.truth, z: 52 }),
    ];
    const hit = I.dist(S.spotGuess, I.center) <= 1.5 ? W.mark(S.spotGuess, true, { dx: 24, dy: -22, mobOpts: { z: 53 } }) : null;
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · lowest measured: ${fmt1(low.v)} km`]], [[`you: ${fmt1(you)} km`], [`lowest: ${fmt1(low.v)} km`]]);
    dyn(S.heat, dots, tags, hit, score);
    await retire(ctx, [...(S.temp || []), ...(S.pinMobs || [])]);
    await ctx.play(SweepIn(S.heat, { runTime: 2.2 }));
    await ctx.play(LaggedStart([FadeIn(dots[0], { runTime: 0.5 }), FadeIn(tags[0], { runTime: 0.5 }), FadeIn(dots[1], { runTime: 0.5 }), FadeIn(tags[1], { runTime: 0.5 }), hit && FadeIn(hit, { runTime: 0.5 }), FadeIn(score, { runTime: 0.6 })].filter(Boolean), { lagRatio: 0.4 }));
  });

  // 9 ------------------------------------------------------------------
  beat('surfer', {
    learn: 'The other sailor wants to surf and loves all three beaches. His paths go straight out and meet each beach square: the shortest way.',
    teach: 'The surfer: a path to every beach.',
    ask: 'What is special about the way each path meets its beach?',
    answer: 'Each path meets the beach at a right angle. A path that does is called perpendicular to the beach, and it is the shortest way from the house to that beach.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    await ctx.play(frameIsland(ctx, null));
    S.surfG = new Glyph(FIG.surfer, { at: [10.4, 9.3], size: 62, dy: 0, style: { stroke: K.text, width: 2 }, z: 35 });
    const house = new Glyph(GLYPH.house, { at: I.D, size: 34, dy: -20, style: { stroke: K.surf, width: 2.2 }, z: 44 });
    const hdot = new Dot(I.D, { r: 5, style: { fill: K.surf, stroke: 'none' }, z: 45 });
    const feet = SIDES.map((s) => I.perpFoot(I.D, s));
    const paths = feet.map((f) => Line(I.D, f, { stroke: K.surf, width: 3, z: 25 }));
    const marks = feet.map((f, n) => Poly(rightMark(f, SIDES[n], I.D, 0.5), { stroke: K.text, width: 1.6, z: 26 }));
    S.perp = Text('perpendicular', { at: [I.D[0] + 0.3, 1.3], align: 'left', size: ctx.narrow ? 15 : 22, color: K.text, z: 30 });
    dyn(S.surfG, house, hdot, paths, marks, S.perp);
    await ctx.play(FadeIn(S.surfG, { runTime: 0.8 }));
    await ctx.play(FadeIn([house, hdot], { runTime: 0.6 }));
    await ctx.play(LaggedStart(paths.map((p) => Create(p, { runTime: 1 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(marks.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.wait(0.4);
    await ctx.play(Write(S.perp));
  });

  // 10 ------------------------------------------------------------------
  beat('surfer-guess', {
    learn: 'Where should the surfer build to clear the least path? Tap your guess.',
    teach: 'Tap the best place for the surfer’s house.',
    ask: 'Where should the surfer build, to clear as little path as possible?',
    answer: 'Any spot gives the same total. Guesses are all right, which is the surprise of the next steps.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.6);
    const w = tapPoint(ctx.scene, { bounds: REG.island, clamp: I.clampInside, label: 'Tap the best place for the surfer’s house' });
    const g = await ctx.ask(w, { default: [4.5, 3] });
    S.surfGuess = g;
    dyn(w.mobs);
    ctx.say('Your guess is the yellow dot. Let’s measure some real spots.', 'Your guess: the yellow dot.');
  });

  // 11 -----------------------------------------------------------------
  beat('surfer-measure', {
    learn: 'Spot D needs 1.5 + 2.8 + 6.1 = 10.4 km. Drag the house and drop three pins.',
    teach: 'Drag the house. Drop three pins.',
    ask: 'Before you drag: do you expect the total to change from spot to spot?',
    answer: 'It never changes: every pin reads 10.4 km, though the three distances trade off against each other.',
  }, async (ctx) => {
    // the surfer's guess stays on the stage as a quiet yellow dot
    await measureBeat(ctx, 'surfer');
  });

  // 12 -----------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: there is no best spot. Center, edge, anywhere, every spot gives 10.4 km.',
    teach: 'Every spot, measured.',
    ask: 'What do you notice about the totals on all the pins?',
    answer: 'They all read 10.4 km. The total is the same at every spot we measure, so the surfer has no best place to build.',
  }, async (ctx) => {
    const L = layout(ctx, 3);
    ctx.say();
    S.heat = surfHeat();
    const you = I.surferTotal(S.surfGuess);
    const yd = new Dot(S.surfGuess, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 });
    const yt = Text('you', { at: S.surfGuess, dx: -18, dy: 16, size: 15, color: K.guess, z: 52 });
    const ok = W.mark(S.surfGuess, true, { dx: 24, dy: -22, mobOpts: { z: 53 } });
    const every = fmt1(I.surferTotal(I.center));
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · every spot: ${every} km`]], [[`you: ${fmt1(you)} km`], [`every spot: ${every} km`]]);
    dyn(S.heat, yd, yt, ok, score);
    await retire(ctx, S.temp);
    await ctx.play(SweepIn(S.heat, { runTime: 2 }));
    await ctx.play(LaggedStart([FadeIn(yd, { runTime: 0.5 }), FadeIn(yt, { runTime: 0.5 }), FadeIn(ok, { runTime: 0.5 }), FadeIn(score, { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  // 13 -----------------------------------------------------------------
  beat('not-proof', {
    learn: 'We measured a few thousand spots. But is it 10.4 at all of the infinitely many? Measuring can’t say. Only reasoning can.',
    teach: 'Measured spots vs. all spots.',
    ask: 'We measured thousands of spots. Does that prove the total is 10.4 everywhere?',
    answer: 'No. Measuring only suggests; it cannot cover infinitely many spots, and it is only accurate to a tenth of a kilometer. To be sure we need reasoning, which Chapter 1 begins.',
  }, async (ctx) => {
    ctx.say();
    const taken = [S.surfGuess, I.D, ...((S.pins && S.pins.surfer) || []).map((q) => q.p)];
    let best = [7.0, 4.2], bd = -1;
    for (const c of [[7.0, 4.2], [4.6, 5.0], [8.2, 2.4], [3.6, 1.2], [6, 5.6], [5.2, 2.6], [9.0, 1.8], [6, 4.4]]) {
      const d = Math.min(...taken.map((q) => I.dist(q, c)), 99);
      if (d > bd) { bd = d; best = c; }
    }
    const dot = new Dot(best, { r: 8, style: { fill: K.text, stroke: '#000000', width: 1 }, z: 50 });
    const q = Text('?', { at: best, dx: 24, dy: 0, size: 40, color: K.text, z: 52 });
    dyn(dot, q);
    await ctx.play(Transform(S.heat, { opacity: 0.35 }, { runTime: 0.8 }));
    await ctx.play(FadeIn(dot, { runTime: 0.6 }), Write(q));
    await ctx.play(Indicate(dot, { scale: 1.6, runTime: 0.8 }));
  });

  // 14 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. Where is the *worst* place for the spotter to build? Tap your guess.',
    teach: 'Tap the worst place for the spotter.',
    ask: 'Back to the spotter. Where is the worst place to build?',
    answer: 'At a corner: 24 km. Many pick the middle of a beach, but the total there is only 22.4 km. At a corner one path is zero, yet the other two are a full 12 km each. (For the surfer there is no worst spot either: still 10.4 km.)',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    const L = layout(ctx, 3);
    await ctx.play(frameIsland(ctx, L));
    const w = tapPoint(ctx.scene, { bounds: REG.island, clamp: I.clampInside, label: 'Tap the worst place for the spotter' });
    const g = await ctx.ask(w, { default: [6, 0.4] });
    dyn(w.mobs);
    const corner = [I.A, I.B, I.C].find((c) => near(g, c, 1));
    const midSide = ['AB', 'BC', 'CA'].find((s) => near(g, sideMid(s), 1));
    const mid = near(g, I.center, 2);
    const you = I.spotterTotal(g);
    let learn;
    if (corner) learn = 'Right: a corner. One path is zero, but the other two are a full 12 km each, so 24 km. A beach’s middle is only 22.4 km.';
    else if (midSide) learn = `You picked a beach’s middle: ${fmt1(you)} km. A corner is worse: one path is zero, but the other two are 12 km each, 24 km.`;
    else if (mid) learn = 'That is actually the best spot, 20.8 km. The worst are the corners, 24 km. A beach’s middle is 22.4 km.';
    else learn = 'Not quite. The worst are the corners: one path is zero, but two are 12 km each, 24 km. A beach’s middle is only 22.4 km.';
    ctx.say(learn, 'Worst places: the three corners.');
    S.heat = spotHeat();
    const corners = [I.A, I.B, I.C];
    const cd = corners.map((c) => new Dot(c, { r: 8, style: { fill: K.truth, stroke: '#000000', width: 1 }, z: 51 }));
    const ct = corners.map((c, n) => Text('24 km', { at: c, dx: n === 0 ? -46 : n === 1 ? 46 : 54, dy: n === 2 ? 2 : -12, size: 16, color: K.truth, z: 52 }));
    const yd = new Dot(g, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 });
    const yt = Text('you', { at: g, dx: -16, dy: -16, size: 15, color: K.guess, z: 52 });
    const verdict = W.mark(g, !!corner, { dx: 24, dy: -24, mobOpts: { z: 53 } });
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · worst: 24 km`], ['surfer: no worst spot, every spot 10.4 km', K.surf]],
      [[`you: ${fmt1(you)} km`], ['worst: 24 km'], ['surfer: every spot 10.4 km', K.surf]]);
    S.dyn = S.dyn.filter((m) => !w.mobs.includes(m));
    dyn(S.heat, cd, ct, yd, yt, verdict, score, w.mobs);
    S.heat.style.opacity = 1;
    await ctx.play(SweepIn(S.heat, { runTime: 2 }));
    await ctx.play(LaggedStart([...cd.map((d) => FadeIn(d, { runTime: 0.5 })), ...ct.map((t) => Write(t))], { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([FadeIn(yd, { runTime: 0.4 }), FadeIn(yt, { runTime: 0.4 }), FadeIn(verdict, { runTime: 0.4 }), FadeIn(score, { runTime: 0.5 })], { lagRatio: 0.3 }));
  });

  // 15 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'That’s why the course starts with reasoning itself. Next: Chapter 1, how to tell when a conclusion really follows.',
    teach: 'Next: Chapter 1, Drawing Conclusions.',
    ask: 'What would we need, besides measuring, to be sure the surfer’s total is always the same?',
    answer: 'A reason that covers every spot at once: an argument. Chapter 1, Drawing Conclusions, begins on how to build one.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.8);
    const gone = [S.ab, S.ca, S.cb, S.pA, S.pB, S.pC, ...S.contours, ...S.sideLabs];
    const t1 = Text('Chapter 1 · Lesson 1', { at: [ctx.size.w / 2, ctx.size.h / 2 - 28], space: 'hud', size: ctx.narrow ? 22 : 30, color: K.muted });
    const t2 = Text('Drawing Conclusions', { at: [ctx.size.w / 2, ctx.size.h / 2 + 14], space: 'hud', size: ctx.narrow ? 24 : 46, color: K.text });
    await ctx.play(FadeOut(gone, { runTime: 0.9 }));
    await ctx.play(LaggedStart([Write(t1), Write(t2)], { lagRatio: 0.6 }));
  });

  root.LESSON = { title: 'Euclid, the Surfer, and the Spotter', beats };
})(window);
