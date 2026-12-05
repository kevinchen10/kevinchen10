// "Euclid, the Surfer, and the Spotter": the opening quote, then 32 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. Written for a first-time learner: each object is on screen before a caption names it or asks
// about it, each beat carries one idea, and every new word is explained where it first appears.
// S holds what later beats reuse; the first real beat (euclid, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, Create, Write, FadeIn, FadeOut, Transform, Indicate,
    LaggedStart, Anim } = E;
  const I = ISLAND;
  const { FIG, contour, rightMark, HeatMob, SweepIn, tapPoint, housePoint } = root.FIG;
  const K = { text: '#ffffff', muted: '#888888', tool: '#bbbbbb', plant: '#5a5a5a', guess: '#ffff00', truth: '#58c4dd', right: '#83c167', wrong: '#fc6255', spot: '#5cd0b3', surf: '#f0ac5f' };
  const S = {};
  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const EU = { A: [0, 0], B: [4, 0], C: [2, 2 * Math.sqrt(3)] };       // Euclid's segment, before it grows into the island
  const REG = { book: [-1.2, -1.6, 5.2, 2.4], tools: [-1.2, -1.7, 5.2, 2.4], seg: [-1.2, -1.4, 5.2, 1.4], eu: [-4.3, -4.3, 8.3, 4.3], island: [-1.4, -1.5, 13.4, 12.2] };
  const NEED = 3;
  const PANEL_W = 300;

  const vlabel = (name, p, dx, dy) => new Label(`\\mathit{${name}}`, { at: p, dx, dy, size: 22, z: 30 });
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms; };
  async function clearDyn(ctx, runTime = 0.6) {
    const list = S.dyn.splice(0);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out some of the registered mobs (the rest stay on the stage)
  async function retire(ctx, list, runTime = 0.5) {
    const gone = (list || []).flat(Infinity).filter(Boolean);
    S.dyn = S.dyn.filter((m) => !gone.includes(m));
    if (gone.length) await ctx.play(FadeOut(gone, { runTime }));
  }
  const near = (p, q, r) => I.dist(p, q) <= r;
  const sideMid = (side) => { const [u, v] = I.sideEnds(side); return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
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
  const scoreRows = (L, wide, narrow, from = 0) => (L.narrow ? narrow : wide).map(([s, color], i) => textRow(L, from + i, s, color));
  const frameIsland = (ctx, L, o = {}) => ctx.frame(REG.island, Object.assign({ pad: 14, insets: L ? L.insets : undefined, runTime: 1 }, o));
  const sumTex = (parts, total, L, name) => `\\mathit{${name}}\\;\\;${parts.map(fmt1).join('+')}=${fmt1(total)}${L.narrow ? '' : '\\text{ km}'}`;
  const plainSum = (parts, total, L) => `${parts.map(fmt1).join('+')}=${fmt1(total)}${L.narrow ? '' : '\\text{ km}'}`;

  // ---------------------------------------------------------------- the drawing tools
  // A compass seen from above: a metal tip, a pencil, and two legs hinged at the top. set(tip, pen) moves it.
  function compass(tip, pen) {
    const st = { stroke: K.tool, width: 3, z: 36 };
    const legA = Line(tip, tip, st), legB = Line(tip, tip, st);
    const handle = Line(tip, tip, { stroke: K.tool, width: 5, z: 36 });
    const hinge = new Dot(tip, { r: 5, style: { fill: '#000000', stroke: K.tool, width: 2 }, z: 37 });
    const point = new Dot(tip, { r: 3.5, style: { fill: K.tool, stroke: 'none' }, z: 37 });
    const lead = new Dot(pen, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 37 });
    const c = { mobs: [legA, legB, handle, hinge, point, lead] };
    c.set = (t, p) => {
      const d = [p[0] - t[0], p[1] - t[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L, d[0] / L];
      const h = Math.max(0.9, L * 0.42), m = mid(t, p), apex = [m[0] + n[0] * h, m[1] + n[1] * h];
      legA.pts = [t, apex]; legB.pts = [apex, p];
      handle.pts = [apex, [apex[0] + n[0] * 0.45, apex[1] + n[1] * 0.45]];
      hinge.p = apex; point.p = t; lead.p = p;
      if (legA.scene) legA.scene.requestRender();
    };
    c.set(tip, pen);
    return c;
  }
  // The straightedge: a long, thin bar with no marks on it.
  const straightedge = (x0, x1, y0, y1) => Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.tool, width: 2, fill: '#1a1a1a', fillOpacity: 1, z: 4 });
  // Swing a circle of radius r around c with the compass, starting at angle deg0 (degrees).
  function swing(c, r, deg0, comp) {
    const arc = new Arc(c, r, deg0, deg0 + 360, { stroke: K.muted, width: 2, n: 160, z: 3 });
    dyn(arc);
    return { arc, anim: new Anim({ runTime: 2, rateFunc: E.rate.smooth }, {
      begin: (sc) => { arc.partial = [0, 0]; sc.add(arc); },
      update: (a) => { arc.partial = [0, a]; const t = (deg0 + 360 * a) * Math.PI / 180; comp.set(c, [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); },
      finish: () => { arc.partial = [0, 1]; },
    }) };
  }
  // Plants all over the island: small gray tufts, which is why every path must be cut by hand.
  function tufts() {
    const out = [];
    for (let j = 0; j < 7; j++) {
      const y = 1.0 + j * 1.25;
      for (let i = 0; i < 9; i++) {
        const x = 1.0 + i * 1.35 + (j % 2 ? 0.65 : 0) + 0.18 * Math.sin(i * 3.1 + j * 1.7);
        const p = [x, y + 0.15 * Math.cos(i * 2.3 + j)];
        if (!I.inside(p, -0.9)) continue;
        // three blades fanning out of the ground, the outer two bent outward
        const blade = (dx, h) => [p, [p[0] + dx * 0.35, p[1] + h * 0.6], [p[0] + dx, p[1] + h]];
        const [l, m, r] = [blade(-0.3, 0.22), blade(0.02, 0.36), blade(0.28, 0.26)];
        out.push(Poly([...l.slice().reverse(), ...m.slice(1), ...m.slice(0, 2).reverse(), ...r.slice(1)], { stroke: K.plant, width: 1.5, z: 1 }));
      }
    }
    return out;
  }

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
  const panelFor = (ctx, kind) => layout(ctx, KIND[kind].pins.length + 2);

  function pinMobs(p, label, color, dy = -13, dx = 0) {
    const dot = new Dot(p, { r: 5, style: { fill: color, stroke: 'none' }, z: 32 });
    const lab = Text(label, { at: p, dx, dy, size: 14, color, z: 33 });
    return [dot, lab];
  }

  // A house with three live paths (and their lengths): the spotter's to the corners, the surfer's straight to the beaches.
  function liveHouse(kind, p0, o = {}) {
    const k = KIND[kind];
    const house = new Glyph(GLYPH.house, { at: p0, size: 34, dy: -20, style: { stroke: k.color, width: 2.2 }, z: 44 });
    const hdot = new Dot(p0, { r: 5, style: { fill: k.color, stroke: 'none' }, z: 45 });
    const legs = [0, 1, 2].map(() => Line(p0, p0, { stroke: k.color, width: 3, z: 25 }));
    const lens = o.lengths ? [0, 1, 2].map(() => Text('0.0', { at: p0, dy: -11, size: 15, color: k.color, z: 31 })) : [];
    const marks = o.marks ? [0, 1, 2].map(() => Poly([p0, p0, p0], { stroke: K.text, width: 1.6, z: 26 })) : [];
    const h = { mobs: [...legs, ...lens, ...marks, house, hdot], p: p0.slice(), onMove: null };
    h.set = (p) => {
      h.p = p.slice(); house.at = p; hdot.p = p;
      const ls = k.legs(p), parts = k.parts(p);
      ls.forEach(([a, b], n) => {
        legs[n].pts = [a, b];
        if (lens[n]) { lens[n].at = mid(a, b); lens[n].setContent(fmt1(parts[n])); }
        if (marks[n]) marks[n].pts = rightMark(b, SIDES[n], a, 0.45);
      });
      if (h.onMove) h.onMove(p, parts);
      if (house.scene) house.scene.requestRender();
    };
    h.set(p0);
    h.glide = (pts, runTime) => {
      const seg = pts.slice(1).map((q, i) => I.dist(pts[i], q)), total = seg.reduce((a, b) => a + b, 0);
      const at = (u) => { let d = u * total; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return lerp2(pts[i], pts[i + 1], Math.min(1, d / (seg[i] || 1))); d -= seg[i]; } return pts[pts.length - 1]; };
      return new Anim({ runTime, rateFunc: E.rate.smooth }, { update: (a) => h.set(at(a)), finish: () => h.set(pts[pts.length - 1]) });
    };
    return h;
  }

  // One of the measured spots (D or E): its thin paths, a pin with its total, and its sum in the panel.
  function knownPin(ctx, kind, n, L) {
    const k = KIND[kind], [name, p] = k.pins[n];
    const legs = k.legs(p).map(([a, b]) => Line(a, b, { stroke: k.color, width: 1.6, opacity: 0.5, z: 20 }));
    const lab = `${name} ${fmt1(k.total(p))}`;
    const pm = name === 'E' ? pinMobs(p, lab, k.color, 0, -34) : kind === 'surfer' ? pinMobs(p, lab, k.color, 16, 36) : pinMobs(p, lab, k.color);
    const r = row(L, n, sumTex(k.parts(p), k.total(p), L, name), k.color);
    const parts = k.parts(p);
    const nums = k.legs(p).map(([a, b], i) => Text(fmt1(parts[i]), { at: name === 'E' && kind === 'spotter' && i === 0 ? lerp2(a, b, 0.35) : mid(a, b), dy: -9, size: 13, color: k.color, z: 31 }));
    dyn(legs, pm, r, nums);
    S.pinMobs.push(...pm);
    S.temp.push(...legs, r, ...nums);
    S.knownPaths.push(...legs, ...nums);
    return [...legs, ...nums, ...pm, r];
  }
  async function showKnown(ctx, kind, n, first) {
    const L = panelFor(ctx, kind);
    if (first) { S.pinMobs = []; S.temp = []; S.knownPaths = []; await ctx.play(frameIsland(ctx, L)); }
    const ms = knownPin(ctx, kind, n, L);
    await ctx.play(LaggedStart(ms.map((m) => FadeIn(m, { runTime: 0.7 })), { lagRatio: 0.12 }));
  }

  // The explore beat shared by the spotter and the surfer: the measured spots are already on the stage; now the learner's own pins.
  async function measureBeat(ctx, kind) {
    const k = KIND[kind], st = ctx.store, scene = ctx.scene;
    st.pins = st.pins || [];
    S.pins = S.pins || {}; S.pins[kind] = st.pins;
    const rows = k.pins.length + 2, L = panelFor(ctx, kind);
    const temp = S.temp;
    ctx.say();
    await retire(ctx, S.knownPaths, 0.4);
    S.knownPaths = [];
    // the learner's pins from earlier in this beat (a resize or a rebuild keeps them)
    const addPinMobs = (pin) => { const ms = pinMobs(pin.p, fmt1(pin.total), k.color, 19); scene.add(...ms); dyn(ms); S.pinMobs.push(...ms); };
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
    const refresh = (p) => {
      st.house = p.slice();
      const legs = k.legs(p), parts = k.parts(p);
      legs.forEach(([a, b], n) => {
        legMobs[n].pts = [a, b];
        lens[n].at = mid(a, b); lens[n].setContent(fmt1(parts[n]));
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
        if (n > NEED) ctx.say(`Pin ${n}: ${t} km. You have enough pins. Tap the arrow at the right to continue.`, 'Enough pins. Continue.');
        else if (n >= NEED) ctx.say(`Pin ${n}: ${t} km. That's three pins. Tap the arrow at the right to continue.`, 'Three pins. Continue.');
        else ctx.say(`Pin ${n}: ${t} km. ${left} more to go. Drag the house to a very different spot.`, left === 1 ? 'Drop one more pin.' : `Drop ${left} more pins.`);
      } catch (e) { /* the beat changed */ }
    };
    function drop(p) {
      if (st.pins.length >= NEED && ctx.rebuilding) return;
      const fresh = st.pins.every((q) => I.dist(q.p, p) >= 0.6) && k.pins.every(([, q]) => I.dist(q, p) >= 0.6);
      if (!fresh) { try { ctx.say('That is too close to another pin. Drag the house to a different spot.', 'Try a different spot.'); } catch (e) { /* ignore */ } return; }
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
  const surfHeat = () => new HeatMob(heatSurf(), { dark: '#9a6a28', vivid: K.surf, z: 2, alpha: 0.5, lo: 9.4, hi: 11.4 }); // the same kind of scale as the spotter's map, so a difference would show

  // ---------------------------------------------------------------- the beats
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ================================================================== Euclid's book
  beat('euclid', {
    learn: 'About 2,300 years ago, Euclid wrote the *Elements*, a famous book of *geometry*: the math of shapes and their drawings, called *figures*.',
    teach: 'Euclid’s book, the Elements.',
    ask: 'What is geometry, and what is a figure?',
    answer: 'Geometry is the math of shapes, and a figure is a drawing of one.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    S.dyn = [];
    ctx.say();
    ctx.frameNow(REG.book);
    const bs = ctx.narrow ? 96 : 120;
    S.book = new Glyph(FIG.book, { at: [2, 0.4], size: bs, style: { stroke: K.text, width: 2 }, z: 10 });
    S.bookT = Text('Euclid · Elements · about 300 B.C.', { at: [2, 0.4], dy: bs * 0.5 * ctx.uiScale + 26, size: ctx.narrow ? 15 : 19, color: K.muted, z: 30 });
    await ctx.play(Create(S.book, { runTime: 1.4 }));
    await ctx.play(Write(S.bookT, { runTime: 0.9 }));
  });

  beat('first-job', {
    learn: 'Its very first job is to build a triangle with three equal sides, using only two simple tools.',
    teach: 'The book’s first job: a triangle.',
    ask: 'What do you think the first thing in a famous geometry book might be?',
    answer: 'A construction: building a triangle whose three sides are equal, with only two simple tools.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.book, { scale: 1.08, runTime: 0.9 }));
  });

  // ================================================================== the two tools
  beat('tools', {
    learn: 'He uses just two tools: a *straightedge*, a ruler with no marks (it draws lines but cannot measure), and a drawing *compass*, for circles.',
    teach: 'Straightedge and compass.',
    ask: 'Why might Euclid leave the marks off the ruler?',
    answer: 'The straightedge only draws straight lines; it cannot measure. Every length has to come from the drawing itself, which the compass copies.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut([S.book, S.bookT], { runTime: 0.6 }));
    await ctx.play(ctx.frame(REG.tools, { runTime: 0.6 }));
    S.edge = straightedge(-0.5, 4.5, 1.45, 1.8);
    S.comp = compass([0.9, -1.0], [3.1, -1.0]);
    const n = ctx.narrow ? 15 : 18;
    S.toolT = [Text('straightedge', { at: [2, 1.45], dy: 16, size: n, color: K.text, z: 30 }), Text('compass', { at: [2, -1.0], dy: 20, size: n, color: K.text, z: 30 })];
    await ctx.play(Create(S.edge, { runTime: 1 }), Write(S.toolT[0], { runTime: 0.8 }));
    await ctx.play(FadeIn(S.comp.mobs, { runTime: 0.8 }), Write(S.toolT[1], { runTime: 0.8 }));
  });

  // ================================================================== a segment and its points
  beat('segment', {
    learn: 'The straightedge draws a straight piece of line: a *segment*. Its two ends are *points*, exact spots, named with capital letters: $A$ and $B$.',
    teach: 'Segment AB.',
    ask: 'What are the two ends of a segment called, and how do we name each one?',
    answer: 'Points. Points are named with capital letters: A and B.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut([...S.comp.mobs, ...S.toolT], { runTime: 0.5 }));
    await ctx.play(Transform(S.edge, { pts: [[-0.5, -0.42], [4.5, -0.42], [4.5, -0.07], [-0.5, -0.07]] }, { runTime: 0.9 }), ctx.frame(REG.seg, { runTime: 0.9 }));
    S.pA = vlabel('A', EU.A, -16, 16); S.pB = vlabel('B', EU.B, 16, 16);
    S.ab = Line(EU.A, EU.B, { stroke: K.text, width: 3, z: 5 });
    await ctx.play(Create(S.ab, { runTime: 1.3 }));
    await ctx.play(FadeOut(S.edge, { runTime: 0.5 }));
    await ctx.play(LaggedStart([Write(S.pA), Write(S.pB)], { lagRatio: 0.4 }));
  });

  beat('segment-name', {
    learn: 'We name a segment by its two ends, so this one is segment $AB$.',
    teach: 'Segment AB.',
    ask: 'How do we name a segment?',
    answer: 'By its two end points: this segment is AB.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.ab, { scale: 1.06, runTime: 0.9 }));
  });

  // ================================================================== the first circle
  beat('compass', {
    learn: 'Put the compass’s metal tip on $A$ and its pencil on $B$, then swing. Every point of this circle is exactly as far from $A$ as $B$ is.',
    teach: 'A circle around A, through B.',
    ask: 'Why is every point of the circle the same distance from A?',
    answer: 'The compass keeps its opening while it swings, so the pencil stays exactly as far from A as it was at the start, at B.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(ctx.frame(REG.eu, { runTime: 1 })); // zoom out so both circles will fit
    const comp = compass(EU.A, EU.B);
    const n = ctx.narrow ? 13 : 16;
    const tags = [Text('metal tip', { at: EU.A, dx: -10, dy: 20, size: n, color: K.tool, z: 38 }), Text('pencil', { at: EU.B, dx: 10, dy: 20, size: n, color: K.tool, z: 38 })];
    await ctx.play(FadeIn(comp.mobs, { runTime: 0.7 }), FadeIn(tags, { runTime: 0.7 }));
    await ctx.wait(0.6);
    await ctx.play(FadeOut(tags, { runTime: 0.4 }));
    const sw = swing(EU.A, 4, 0, comp);
    S.circA = sw.arc;
    await ctx.play(sw.anim);
    await ctx.play(FadeOut(comp.mobs, { runTime: 0.5 }));
  });

  // ================================================================== the compass moves to B
  beat('second-circle', {
    learn: 'Now the metal tip goes to $B$ and the pencil to $A$. The *opening*, the gap from tip to pencil, has not changed, so this circle is the same size.',
    teach: 'The compass moves to B, same opening.',
    ask: 'The compass moves to B with the same opening. How big will its circle be?',
    answer: 'The same size as the first circle: the opening has not changed, so it is again the length of AB.',
  }, async (ctx) => {
    ctx.say();
    const comp = compass(EU.A, EU.B);
    S.comp2 = comp;
    await ctx.play(FadeIn(comp.mobs, { runTime: 0.6 }));
    await ctx.play(new Anim({ runTime: 1.6, rateFunc: E.rate.smooth }, {
      update: (a) => comp.set(lerp2(EU.A, EU.B, a), lerp2(EU.B, EU.A, a)),
      finish: () => comp.set(EU.B, EU.A),
    }));
    const n = ctx.narrow ? 13 : 16;
    const tags = [Text('metal tip', { at: EU.B, dx: 10, dy: 20, size: n, color: K.tool, z: 38 }), Text('pencil', { at: EU.A, dx: -10, dy: 20, size: n, color: K.tool, z: 38 })];
    await ctx.play(FadeIn(tags, { runTime: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(FadeOut(tags, { runTime: 0.4 }));
  });

  // ================================================================== guess: where will the circles cross?
  beat('where-circles', {
    learn: 'Where will the new circle cross the first one, above segment $AB$? Tap that spot on the screen, then press the arrow marked check.',
    teach: 'Tap the crossing, then press check.',
    ask: 'The compass is about to swing around B with the same opening. Where will its circle cross the first one, above AB?',
    answer: 'At C, exactly as far from A as from B, and that far is also the length of AB. Joining C to A and to B finishes the triangle.',
  }, async (ctx) => {
    ctx.say();
    const w = tapPoint(ctx.scene, { bounds: REG.eu, label: 'Tap where the circles will cross' });
    const g = await ctx.ask(w, { default: [2.5, 3.2] });
    dyn(w.mobs);
    const ok = I.dist(g, EU.C) <= 0.7;
    if (ok) ctx.say('The circles cross at $C$, right where your yellow dot was. The straightedge joins $C$ to $A$ and $B$.', 'The circles meet at C, at your dot.');
    else ctx.say('The circles cross at $C$, not at your yellow dot. The straightedge joins $C$ to $A$ and $B$.', 'The circles meet at C, not at your dot.');
    const comp = S.comp2;
    const sw = swing(EU.B, 4, 180, comp);
    S.circB = sw.arc;
    await ctx.play(sw.anim);
    await ctx.play(FadeOut(comp.mobs, { runTime: 0.4 }));
    S.cDot = new Dot(EU.C, { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 40 });
    S.pC = vlabel('C', EU.C, 0, -18);
    S.ca = Line(EU.C, EU.A, { stroke: K.truth, width: 3, z: 5 });
    S.cb = Line(EU.C, EU.B, { stroke: K.truth, width: 3, z: 5 });
    dyn(S.cDot);
    await ctx.play(FadeIn(S.cDot, { runTime: 0.5 }), Write(S.pC));
    const extra = [];
    if (ok) { const m = W.mark(g, true, { dx: 22, dy: -22, mobOpts: { z: 53 } }); dyn(m); extra.push(FadeIn(m, { runTime: 0.5 })); }
    await ctx.play(LaggedStart([Create(S.ca, { runTime: 0.9 }), Create(S.cb, { runTime: 0.9 }), ...extra], { lagRatio: 0.4 }));
  });

  // ================================================================== why the sides are equal
  beat('why-equal', {
    learn: 'Why are the sides equal? $C$ is on the circle around $A$, so $CA$ is as long as $AB$. $C$ is on $B$’s circle too, so $CB$ is as well.',
    teach: 'Each new side is one compass opening.',
    ask: 'How do we know CA and CB are each as long as AB?',
    answer: 'C lies on the circle around A, whose every point is as far from A as B is, so CA = AB. C also lies on the circle around B, so CB = AB.',
  }, async (ctx) => {
    ctx.say();
    for (const [circ, side] of [[S.circA, S.ca], [S.circB, S.cb]]) {
      await ctx.play(Transform(circ, { stroke: K.text }, { runTime: 0.5 }));
      await ctx.play(Indicate(side, { scale: 1.08, runTime: 0.8 }), Indicate(S.ab, { scale: 1.08, runTime: 0.8 }));
      await ctx.play(Transform(circ, { stroke: K.muted }, { runTime: 0.5 }));
    }
  });

  // ================================================================== the name
  beat('equilateral', {
    learn: 'Three equal sides give the triangle its name: *equilateral*. “Equi-” means equal, and “lateral” means side.',
    teach: 'An equilateral triangle.',
    ask: 'What does “equilateral” mean?',
    answer: 'Equal-sided: all three sides of the triangle have the same length.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Transform([S.ca, S.cb], { stroke: K.text }, { runTime: 0.5 }));
    S.word = Text('equilateral', { at: ctx.size.w < 600 ? EU.C : [2, 0.8], dy: ctx.size.w < 600 ? -72 : 0, size: 22, color: K.text, z: 30 });
    dyn(S.word);
    await ctx.play(Write(S.word));
    await ctx.play(Indicate([S.ab, S.ca, S.cb], { scale: 1.05, runTime: 0.8 }));
  });

  // ================================================================== the island
  beat('island', {
    learn: 'Now picture the triangle as an island, 12 kilometers (km) on each side, about 7.5 miles. The gray rings around it are the sea.',
    teach: 'An island, 12 km on each side.',
    ask: 'If the side AB is 12 km long, how long is each of the other two sides?',
    answer: '12 km: the triangle keeps three equal sides, so the island is an equilateral triangle, 12 km on each side.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    const side = (p, q, dx, dy) => Text('12 km', { at: mid(p, q), dx, dy, size: 18, color: K.text, z: 30 });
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

  // ================================================================== the shipwreck
  beat('shipwreck', {
    learn: 'One stormy night a ship sinks, and two sailors swim to the island. It is thick with plants, so every path there must be cut by hand.',
    teach: 'Two sailors reach the island.',
    ask: 'Why will the sailors care how long their paths are?',
    answer: 'The island is overgrown, so every meter of path must be cleared by hand. Less path means less work.',
  }, async (ctx) => {
    ctx.say();
    S.spot = new Glyph(FIG.spotter, { at: [4.2, 0.9], size: 58, dy: -30, style: { stroke: K.text, width: 2 }, z: 35 });
    S.sailor2 = new Glyph(FIG.surfer, { at: [7.8, 0.9], size: 58, dy: -30, style: { stroke: K.text, width: 2 }, z: 35 });
    await ctx.play(LaggedStart([FadeIn(S.spot, { runTime: 0.9, shift: [0, 40] }), FadeIn(S.sailor2, { runTime: 0.9, shift: [0, 40] })], { lagRatio: 0.4 }));
    S.tufts = tufts();
    dyn(S.tufts);
    await ctx.play(LaggedStart(S.tufts.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.04 }));
  });

  // ================================================================== the spotter
  beat('spotter', {
    learn: 'One sailor hopes a ship will rescue him. We call him the *spotter*.',
    teach: 'The spotter.',
    ask: 'What does the spotter hope for?',
    answer: 'That a ship will pass and rescue him.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.sailor2, { runTime: 0.5 }));
    await ctx.play(Indicate(S.spot, { scale: 1.15, runTime: 0.6 }));
  });

  beat('spotter-corners', {
    learn: 'A ship could pass any corner, so each day he will keep watch from a different one.',
    teach: 'He visits each corner, a day each.',
    ask: 'Why does the spotter visit every corner, not just one?',
    answer: 'A ship could pass any corner, so he takes turns keeping watch from each one, a day at each.',
  }, async (ctx) => {
    ctx.say();
    for (const c of [I.A, I.B, I.C]) {
      await ctx.play(Transform(S.spot, c === I.C ? { at: c, dx: 40 } : { at: c, dx: 0 }, { runTime: 1.1 }));
      await ctx.play(Indicate(S.spot, { scale: 1.15, runTime: 0.5 }));
    }
  });

  // ================================================================== the spotter's paths
  beat('spotter-paths', {
    learn: 'He will build one house and cut a path to each corner. He wants the three paths to add up to as little as possible.',
    teach: 'His house needs a path to each corner.',
    ask: 'What does the spotter want to keep as small as possible?',
    answer: 'The total length of his three paths, from the house to the three corners. Cutting through the plants is hard work, so less path is better.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.spot, { runTime: 0.5 }));
    const h = liveHouse('spotter', [4.5, 5.6]);
    S.demo = h.mobs;
    dyn(h.mobs);
    await ctx.play(FadeIn(h.mobs.slice(3), { runTime: 0.6 }));
    await ctx.play(LaggedStart(h.mobs.slice(0, 3).map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    await ctx.play(h.glide([[4.5, 5.6], [8.6, 2.4], [6.4, 1.4]], 2.6));
  });

  // ================================================================== guess: the spotter's best spot
  beat('spotter-guess', {
    learn: 'Where should he build, so his three paths add up to as little as possible? Tap a spot on the island, then press check.',
    teach: 'Tap his best spot, then press check.',
    ask: 'Where on the island should the spotter build, to cut as little path as possible?',
    answer: 'Guesses vary: many say the middle. The next steps measure it.',
  }, async (ctx) => {
    ctx.say();
    await retire(ctx, [S.demo, S.tufts]);
    const w = tapPoint(ctx.scene, { bounds: REG.island, clamp: I.clampInside, label: 'Tap the best place for the spotter’s house' });
    const g = await ctx.ask(w, { default: [4.5, 3] });
    S.spotGuess = g; S.spotTap = w.mobs;
    dyn(w.mobs);
    ctx.say('Your guess is the yellow dot. Next, let’s measure a few spots.', 'Your guess: the yellow dot.');
  });

  // ================================================================== two measured spots
  beat('spot-d', {
    learn: 'Try a spot named $D$. Its three paths measure 4.4, 9.1 and 8.0 km. Added up, $D$ needs 21.5 km of path.',
    teach: 'Spot D: 21.5 km of path.',
    ask: 'How do we find how much path spot D needs?',
    answer: 'Add its three paths: 4.4 + 9.1 + 8.0 = 21.5 km.',
  }, async (ctx) => {
    ctx.say();
    await showKnown(ctx, 'spotter', 0, true);
  });

  beat('spot-e', {
    learn: 'Spot $E$ needs 10.5 + 5.0 + 7.0 = 22.5 km. $D$ needs less path, so $D$ is better. But is $D$ the best spot of all?',
    teach: 'Spot E: 22.5 km. D is better.',
    ask: 'Which of the two spots is better for the spotter, D or E? Why?',
    answer: 'D: it needs 21.5 km of path, less than E’s 22.5 km.',
  }, async (ctx) => {
    ctx.say();
    await showKnown(ctx, 'spotter', 1, false);
  });

  // ================================================================== explore: the learner's own spots
  beat('spotter-measure', {
    learn: 'Now try your own spots. Drag the house; when you let go, a pin marks that spot with its total. Drop three pins.',
    teach: 'Drag the house; let go to drop a pin.',
    ask: 'Where do you think the best spot is? What totals do your pins show?',
    answer: 'D: 4.4 + 9.1 + 8.0 = 21.5 km beats E: 10.5 + 5.0 + 7.0 = 22.5 km. Pins elsewhere show totals between about 21 and 24 km.',
  }, (ctx) => measureBeat(ctx, 'spotter'));

  // ================================================================== the map of every spot
  beat('spotter-map', {
    learn: 'Now we measure about 2,000 spots and color each one by its total. The darker the color, the less path that spot needs.',
    teach: 'Every spot, measured.',
    ask: 'On this map, what does a darker spot mean?',
    answer: 'A spot that needs less path in all. The lighter the color, the more path.',
  }, async (ctx) => {
    ctx.say();
    const L = panelFor(ctx, 'spotter');
    S.heat = spotHeat();
    S.legend = textRow(L, 0, 'darker: less path', K.spot);
    dyn(S.heat, S.legend);
    await retire(ctx, [...(S.temp || []), ...(S.pinMobs || [])]);
    await ctx.play(SweepIn(S.heat, { runTime: 2.2 }));
    await ctx.play(FadeIn(S.legend, { runTime: 0.6 }));
  });

  // ================================================================== reveal: the least path
  beat('spotter-reveal', {
    learn: 'The smallest total we measured, about 20.8 km, is at the center, the spot equally far from all three corners.',
    teach: 'The least path: at the center.',
    ask: 'Where on the island do you think the total is smallest? Where is it largest?',
    answer: 'The smallest total we measured is at the center, about 20.8 km, and grows toward the corners. The learner’s own guess is shown next to the lowest measured spot.',
  }, async (ctx) => {
    const L = panelFor(ctx, 'spotter');
    const low = I.lowest(heatSpot());
    const you = I.spotterTotal(S.spotGuess);
    const gap = you - low.v;
    const close = gap < 0.3;
    const verdict = close ? 'very close' : `${fmt1(gap)} km more`;
    ctx.say(`The smallest total we measured, about ${fmt1(low.v)} km, is at the center, the spot equally far from all three corners. Your guess: ${fmt1(you)} km, ${verdict}.`, 'The least path: at the center.');
    const dots = [
      new Dot(S.spotGuess, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 }),
      new Dot(low.p, { r: 7, style: { fill: K.truth, stroke: '#000000', width: 1 }, z: 51 }),
    ];
    const tags = [
      Text('you', { at: S.spotGuess, dx: -18, dy: 16, size: 15, color: K.guess, z: 52 }),
      Text('lowest', { at: low.p, dx: 28, dy: -14, size: 15, color: K.truth, z: 52 }),
    ];
    const hit = close ? W.mark(S.spotGuess, true, { dx: 24, dy: -22, mobOpts: { z: 53 } }) : null;
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · lowest measured: ${fmt1(low.v)} km`]], [[`you: ${fmt1(you)} km`], [`lowest: ${fmt1(low.v)} km`]], 1);
    S.reveal = [dots, tags, hit, score];
    dyn(dots, tags, hit, score);
    await ctx.play(LaggedStart([FadeIn(dots[0], { runTime: 0.5 }), FadeIn(tags[0], { runTime: 0.5 }), FadeIn(dots[1], { runTime: 0.5 }), FadeIn(tags[1], { runTime: 0.5 }), hit && FadeIn(hit, { runTime: 0.5 }), FadeIn(score, { runTime: 0.6 })].filter(Boolean), { lagRatio: 0.4 }));
  });

  // ================================================================== why near the center
  beat('spotter-why', {
    learn: 'Why there? Move toward a corner: that path shrinks, but the other two paths together grow by more, so the total grows.',
    teach: 'Off center, the total grows.',
    ask: 'If the house moves toward one corner, what happens to each of the three paths?',
    answer: 'The path to that corner gets shorter, but the paths to the other two corners get longer, together by more (here about 3.7 km more against 3.0 km less): the total grows from 20.8 km to 21.5 km here.',
  }, async (ctx) => {
    ctx.say();
    const L = panelFor(ctx, 'spotter');
    const p0 = [6, 3.6], p1 = [3.5, 2.0];
    await retire(ctx, [S.reveal, S.spotTap]);
    await ctx.play(Transform(S.heat, { opacity: 0.3 }, { runTime: 0.6 }));
    const h = liveHouse('spotter', p0, { lengths: true });
    const sum = row(L, 1, plainSum(KIND.spotter.parts(p0), I.spotterTotal(p0), L), K.text);
    h.onMove = (p, parts) => sum.setContent(plainSum(parts, I.spotterTotal(p), L));
    dyn(h.mobs, sum);
    await ctx.play(FadeIn([...h.mobs, sum], { runTime: 0.7 }));
    await ctx.wait(0.6);
    await ctx.play(h.glide([p0, p1], 2.4));
  });

  // ================================================================== the surfer
  beat('surfer', {
    learn: 'The other sailor wants to surf. The island’s three sides are his three beaches, and he loves them all. We will call him the *surfer*.',
    teach: 'The surfer: three beaches.',
    ask: 'Where are the surfer’s beaches?',
    answer: 'Along the three sides of the island. He wants to surf all three.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    await ctx.play(frameIsland(ctx, null));
    S.surfG = new Glyph(FIG.surfer, { at: [10.4, 9.3], size: 62, dy: 0, style: { stroke: K.text, width: 2 }, z: 35 });
    dyn(S.surfG);
    await ctx.play(FadeIn(S.surfG, { runTime: 0.8 }));
    for (const s of [S.ab, S.cb, S.ca]) await ctx.play(Indicate(s, { scale: 1.06, runTime: 0.6 }));
  });

  // ================================================================== the surfer's house
  beat('surfer-house', {
    learn: 'Say he builds his house at spot $D$, the same spot as before. From it he would cut a path to each beach.',
    teach: 'The surfer’s house, say at spot D.',
    ask: 'Where does the surfer build his house?',
    answer: 'Suppose at spot D, the same spot we measured for the spotter.',
  }, async (ctx) => {
    ctx.say();
    await retire(ctx, [S.surfG]);
    const D = I.D;
    const house = new Glyph(GLYPH.house, { at: D, size: 34, dy: -20, style: { stroke: K.surf, width: 2.2 }, z: 44 });
    const hdot = new Dot(D, { r: 5, style: { fill: K.surf, stroke: 'none' }, z: 45 });
    const dl = vlabel('D', D, 16, 16);
    S.house = [house, hdot, dl];
    dyn(house, hdot, dl);
    await ctx.play(FadeIn([house, hdot], { runTime: 0.6 }), Write(dl, { runTime: 0.6 }));
  });

  // ================================================================== the shortest path to a beach
  beat('surfer-paths', {
    learn: 'Watch the end of one path slide along beach $AB$. The path is shortest when it heads straight at the beach.',
    teach: 'The shortest way to a beach.',
    ask: 'A path runs from the house to beach AB. Where on the beach should it end to be as short as possible?',
    answer: 'Straight across from the house: here 2.8 km. Ending farther along the beach, either way, makes it longer.',
  }, async (ctx) => {
    ctx.say();
    const D = I.D, foot = I.perpFoot(D, 'AB');
    const end0 = [7, 0];
    const path = Line(D, end0, { stroke: K.surf, width: 3, z: 25 });
    const len = Text(fmt1(I.dist(D, end0)), { at: mid(D, end0), dx: -18, dy: -8, size: 16, color: K.surf, z: 31 });
    S.path0 = path; S.len0 = len;
    dyn(path, len);
    await ctx.play(Create(path, { runTime: 0.8 }), FadeIn(len, { runTime: 0.8 }));
    const slide = (a, b, runTime) => new Anim({ runTime, rateFunc: E.rate.smooth }, {
      update: (t) => { const e = lerp2(a, b, t); path.pts = [D, e]; len.at = mid(D, e); len.setContent(fmt1(I.dist(D, e))); path.scene && path.scene.requestRender(); },
      finish: () => { path.pts = [D, b]; len.at = mid(D, b); len.setContent(fmt1(I.dist(D, b))); },
    });
    await ctx.play(slide(end0, [1, 0], 2.4));
    await ctx.play(slide([1, 0], foot, 1.2));
  });

  // ================================================================== the right angle
  beat('right-angle', {
    learn: 'Where the path meets the beach it makes a square corner, like the corner of a page. That is a *right angle*, marked by the small square.',
    teach: 'The small square marks a right angle.',
    ask: 'What is a right angle?',
    answer: 'A square corner, like the corner of a page.',
  }, async (ctx) => {
    ctx.say();
    const foot = I.perpFoot(I.D, 'AB');
    const mk = Poly(rightMark(foot, 'AB', I.D, 0.5), { stroke: K.text, width: 1.6, z: 26 });
    S.mark0 = mk;
    dyn(mk);
    await ctx.play(Create(mk, { runTime: 0.6 }));
    await ctx.play(Indicate(mk, { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== the name: perpendicular
  beat('perpendicular', {
    learn: 'A path that meets a beach at a right angle is *perpendicular* to the beach. Straight across is always the shortest way.',
    teach: 'Perpendicular: it meets at a right angle.',
    ask: 'What does it mean for a path to be perpendicular to a beach?',
    answer: 'It meets the beach at a right angle, a square corner like the corner of a page. It is also the shortest way from the house to that beach.',
  }, async (ctx) => {
    ctx.say();
    const mk = S.mark0;
    S.perp = Text('perpendicular', { at: ctx.narrow ? [I.D[0] + 0.5, 0.55] : [I.D[0] + 0.3, 1.3], align: 'left', size: ctx.narrow ? 15 : 22, color: K.text, z: 30 });
    dyn(S.perp);
    await ctx.play(Indicate(mk, { scale: 1.4, runTime: 0.6 }));
    await ctx.play(Write(S.perp));
  });

  // ================================================================== three perpendicular paths
  beat('surfer-three', {
    learn: 'So each of his three paths goes straight across to its beach. Like the spotter, he wants the three to add up to as little as possible.',
    teach: 'Three perpendicular paths.',
    ask: 'Why does each of the surfer’s paths meet its beach at a right angle?',
    answer: 'A perpendicular path is the shortest way from the house to that beach, and he wants as little path as possible.',
  }, async (ctx) => {
    ctx.say();
    await retire(ctx, [S.perp]);
    const D = I.D;
    const others = ['CA', 'BC'].map((s) => {
      const f = I.perpFoot(D, s);
      return [Line(D, f, { stroke: K.surf, width: 3, z: 25 }), Poly(rightMark(f, s, D, 0.5), { stroke: K.text, width: 1.6, z: 26 })];
    });
    dyn(others);
    await retire(ctx, [S.len0], 0.4);
    await ctx.play(LaggedStart(others.map(([p]) => Create(p, { runTime: 1 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(others.map(([, m]) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== guess: the surfer's best spot
  beat('surfer-guess', {
    learn: 'Where is the surfer’s best spot, the one whose three paths add up to the least? Tap a spot on the island, then press check.',
    teach: 'Tap his best spot, then press check.',
    ask: 'Where should the surfer build, to cut as little path as possible?',
    answer: 'Every spot we measure gives the same total, so no guess is better than another. That is the surprise of the next steps.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.6);
    const w = tapPoint(ctx.scene, { bounds: REG.island, clamp: I.clampInside, label: 'Tap the best place for the surfer’s house' });
    const g = await ctx.ask(w, { default: [4.5, 3] });
    S.surfGuess = g; S.surfTap = w.mobs;
    dyn(w.mobs);
    ctx.say('Your guess is the yellow dot. Let’s measure again.', 'Your guess: the yellow dot.');
  });

  // ================================================================== spot D, for the surfer
  beat('surfer-d', {
    learn: 'Back at spot $D$, his three paths measure 1.5, 2.8 and 6.1 km. Added up, that is 10.4 km of path.',
    teach: 'Spot D: 10.4 km of path.',
    ask: 'How much path does the surfer need at D?',
    answer: '1.5 + 2.8 + 6.1 = 10.4 km.',
  }, async (ctx) => {
    ctx.say();
    await showKnown(ctx, 'surfer', 0, true);
  });

  // ================================================================== explore: the surfer's own spots
  beat('surfer-measure', {
    learn: 'Now try your own spots for the surfer. Drag the house; when you let go, a pin marks that spot with its total. Drop three pins.',
    teach: 'Drag the house; let go to drop a pin.',
    ask: 'Before you drag: do you expect the total to change from spot to spot?',
    answer: 'In everything we measure it does not change: every pin reads 10.4 km, though the three distances trade off against each other.',
  }, async (ctx) => {
    // the surfer's guess stays on the stage as a quiet yellow dot
    await measureBeat(ctx, 'surfer');
  });

  // ================================================================== I have to confess
  beat('confess', {
    learn: 'I have to confess: I asked for the surfer’s best spot, but every spot we measured needs 10.4 km. The map is one color.',
    teach: 'Every measured spot: 10.4 km.',
    ask: 'What do you notice about the totals on all the pins, and on the map?',
    answer: 'They all read 10.4 km. The total is the same at every spot we measured, so we found no best place for the surfer.',
  }, async (ctx) => {
    const L = panelFor(ctx, 'surfer');
    ctx.say();
    S.heat = surfHeat();
    const you = I.surferTotal(S.surfGuess);
    const yd = new Dot(S.surfGuess, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 });
    const yt = Text('you', { at: S.surfGuess, dx: -18, dy: 16, size: 15, color: K.guess, z: 52 });
    const every = fmt1(I.surferTotal(I.center));
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · measured: all ${every} km`]], [[`you: ${fmt1(you)} km`], [`measured: all ${every} km`]]);
    S.score = score; S.youMobs = [yd, yt];
    dyn(S.heat, yd, yt, score);
    await retire(ctx, [S.temp, S.surfTap]);
    await ctx.play(SweepIn(S.heat, { runTime: 2 }));
    await ctx.play(LaggedStart([FadeIn(yd, { runTime: 0.5 }), FadeIn(yt, { runTime: 0.5 }), FadeIn(score, { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  // ================================================================== how the paths trade off
  beat('trade', {
    learn: 'How can the totals match? Watch the house move: whatever some paths gain, the others lose, and the total stays 10.4 km.',
    teach: 'One path grows, the others shrink.',
    ask: 'As the house moves, what happens to the three paths, and to their total?',
    answer: 'The three lengths change, but whatever some paths gain, the others lose, so the total stays 10.4 km. Seeing this is not yet knowing why.',
  }, async (ctx) => {
    ctx.say();
    const L = panelFor(ctx, 'surfer');
    // the pins and the guess step back, so the moving house and its lengths stay readable
    await ctx.play(Transform(S.heat, { opacity: 0.35 }, { runTime: 0.6 }), Transform([...S.pinMobs, ...S.youMobs], { opacity: 0.2 }, { runTime: 0.6 }));
    const D = I.D, h = liveHouse('surfer', D, { lengths: true, marks: true });
    const sum = row(L, L.narrow ? 2 : 1, plainSum(KIND.surfer.parts(D), I.surferTotal(D), L), K.text);
    h.onMove = (p, parts) => sum.setContent(plainSum(parts, I.surferTotal(p), L));
    S.trade = [h.mobs, sum];
    dyn(h.mobs, sum);
    await ctx.play(FadeIn([...h.mobs, sum], { runTime: 0.7 }));
    await ctx.play(h.glide([D, [8.5, 1.5]], 2.0));
    await ctx.play(h.glide([[8.5, 1.5], [5, 5]], 2.0));
  });

  // ================================================================== measuring is not proving
  beat('not-proof', {
    learn: 'We measured only some spots. Between any two there are always more: *infinitely many*. Is the spot marked ? also 10.4 km?',
    teach: 'Measured spots vs. all spots.',
    ask: 'We measured thousands of spots. Does that prove the total is 10.4 everywhere?',
    answer: 'No. Measuring only suggests; it cannot cover infinitely many spots, and it is only accurate to a tenth of a kilometer. To be sure we need reasoning, which Chapter 1 begins.',
  }, async (ctx) => {
    ctx.say();
    await retire(ctx, [S.trade]);
    await ctx.play(Transform([...S.pinMobs, ...S.youMobs].filter((m) => m.scene), { opacity: 1 }, { runTime: 0.5 }));
    const taken = [S.surfGuess, I.D, ...((S.pins && S.pins.surfer) || []).map((q) => q.p)];
    let best = [7.0, 4.2], bd = -1;
    for (const c of [[7.0, 4.2], [4.6, 5.0], [8.2, 2.4], [3.6, 1.2], [6, 5.6], [5.2, 2.6], [9.0, 1.8], [6, 4.4]]) {
      const d = Math.min(...taken.map((q) => I.dist(q, c)), 99);
      if (d > bd) { bd = d; best = c; }
    }
    const dot = new Dot(best, { r: 8, style: { fill: K.text, stroke: '#000000', width: 1 }, z: 50 });
    const q = Text('?', { at: best, dx: 24, dy: 0, size: 40, color: K.text, z: 52 });
    dyn(dot, q);
    await ctx.play(FadeIn(dot, { runTime: 0.6 }), Write(q));
    await ctx.play(Indicate(dot, { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== reasoning
  beat('reasoning', {
    learn: 'Measuring can only suggest. To be sure of every spot at once, we need *reasoning*: steps that show why it must be true.',
    teach: 'Measuring suggests; reasoning makes sure.',
    ask: 'What is the difference between measuring and reasoning?',
    answer: 'Measuring checks some spots and suggests a pattern. Reasoning explains why the pattern must hold, so it covers every spot at once.',
  }, async (ctx) => {
    ctx.say();
    const L = panelFor(ctx, 'surfer');
    await retire(ctx, [S.score]);
    const rows = [textRow(L, 0, 'measuring: suggests', K.muted), textRow(L, 1, 'reasoning: makes sure', K.text)];
    dyn(rows);
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.6 }));
  });

  beat('reasoning-seen', {
    learn: 'You have already seen reasoning once: the steps that showed the triangle’s three sides are equal.',
    teach: 'Reasoning, seen earlier.',
    ask: 'Where in this lesson did we already use reasoning, not measuring?',
    answer: 'When we showed that C is on both circles, so CA and CB each equal AB. No ruler was needed, and it works for any size of triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate([S.ab, S.ca, S.cb], { scale: 1.04, runTime: 1 }));
  });

  // ================================================================== your turn
  beat('your-turn', {
    learn: 'Your turn. Where is the spotter’s *worst* spot, where his three paths add up to the most? Tap a spot on the island, then press check.',
    teach: 'Tap his worst spot, then press check.',
    ask: 'Back to the spotter. Where is the worst place to build?',
    answer: 'At a corner: 24 km. Many pick the middle of a beach, but the total there is only 6 + 6 + 10.4 = 22.4 km. At a corner one path is zero, yet the other two are a full 12 km each. (For the surfer we found no worst spot either: still 10.4 km.)',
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
    const ctr = near(g, I.center, 2);
    const you = I.spotterTotal(g);
    let learn;
    if (corner) learn = 'Right: a corner. The house stands on one corner, so that path is zero, but the other two are 12 km each: 24 km.';
    else if (midSide) learn = `You picked near a beach’s middle: ${fmt1(you)} km. At a corner the house stands on it, so that path is zero, but the other two are 12 km each: 24 km.`;
    else if (ctr) learn = 'That is actually the best spot, 20.8 km. The worst are the corners: one path is zero, but the other two are 12 km each, 24 km.';
    else learn = 'Not quite. At a corner the house stands on it, so that path is zero, but the other two are 12 km each: 24 km.';
    ctx.say(learn, 'Worst places: the three corners.');
    S.heat = spotHeat();
    const corners = [I.A, I.B, I.C];
    const cd = corners.map((c) => new Dot(c, { r: 8, style: { fill: K.truth, stroke: '#000000', width: 1 }, z: 51 }));
    const ct = corners.map((c, n) => Text('24 km', { at: c, dx: n === 0 ? -46 : n === 1 ? 46 : 54, dy: n === 2 ? 2 : -12, size: 16, color: K.truth, z: 52 }));
    const yd = new Dot(g, { r: 7, style: { fill: K.guess, stroke: '#000000', width: 1 }, z: 50 });
    const yt = Text('you', { at: g, dx: -16, dy: -16, size: 15, color: K.guess, z: 52 });
    const verdict = W.mark(g, !!corner, { dx: 24, dy: -24, mobOpts: { z: 53 } });
    const score = scoreRows(L, [[`you: ${fmt1(you)} km · worst: 24 km`], ['surfer: every measured spot 10.4 km', K.surf]],
      [[`you: ${fmt1(you)} km`], ['worst: 24 km'], ['surfer: all measured 10.4 km', K.surf]]);
    S.dyn = S.dyn.filter((m) => !w.mobs.includes(m));
    dyn(S.heat, cd, ct, yd, yt, verdict, score, w.mobs);
    S.heat.style.opacity = 1;
    await ctx.play(SweepIn(S.heat, { runTime: 2 }));
    await ctx.play(LaggedStart([...cd.map((d) => FadeIn(d, { runTime: 0.5 })), ...ct.map((t) => Write(t))], { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([FadeIn(yd, { runTime: 0.4 }), FadeIn(yt, { runTime: 0.4 }), FadeIn(verdict, { runTime: 0.4 }), FadeIn(score, { runTime: 0.5 })], { lagRatio: 0.3 }));
  });

  // ================================================================== what to take away
  beat('takeaway', {
    learn: 'Four things to keep. Measuring showed us patterns, but only reasoning can show that a pattern holds at every spot.',
    teach: 'What to keep.',
    ask: 'What are the four things to remember from this lesson?',
    answer: 'A compass and straightedge build an equilateral triangle. The least path we measured is at the center, the most at the corners. Every spot we measured gave the surfer 10.4 km. Measuring suggests; only reasoning makes sure.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.7);
    await ctx.play(FadeOut([S.ab, S.ca, S.cb, S.pA, S.pB, S.pC, ...S.contours, ...S.sideLabs], { runTime: 0.8 }));
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 4 : 40) * ui, width = ctx.size.w - i.right - left - 8;
    const items = [
      'A compass and a straightedge build an equilateral triangle: three equal sides.',
      'The least path we measured is at the center; the most is at the corners.',
      'Every spot we measured gave the surfer the same total, 10.4 km.',
      'Measuring suggests. Only reasoning makes sure.',
    ];
    const fs = (n ? 17 : 21) * ui, tw = width - (n ? 24 : 36) * ui, gap = 14 * ui;
    // stack the rows by their measured height, so a wrapped item never runs into the next one
    const hs = items.map((s) => {
      const el = document.createElement('div');
      el.className = 'lbl text';
      el.style.cssText = `position:absolute;visibility:hidden;white-space:normal;line-height:1.25;text-align:left;width:${tw}px;font-size:${fs}px`;
      el.textContent = s;
      (document.getElementById('labels') || document.body).appendChild(el);
      const h = el.getBoundingClientRect().height;
      el.remove();
      return h || fs * 1.25;
    });
    const total = hs.reduce((a, h) => a + h, 0) + gap * (items.length - 1);
    let y = Math.max(i.top + 18 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = items.map((s, k) => {
      const r = [
        Text(`${k + 1}`, { space: 'hud', at: [left, y], valign: 'top', align: 'left', size: n ? 20 : 24, color: K.muted, z: 30 }),
        Text(s, { space: 'hud', at: [left + (n ? 24 : 36) * ui, y], valign: 'top', align: 'left', width: tw, size: n ? 17 : 21, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    dyn(rows);
    await ctx.play(LaggedStart(rows.map((r) => LaggedStart([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })], { lagRatio: 0.2 })), { lagRatio: 0.6 }));
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'That is why the course starts with reasoning. Next, Chapter 1: drawing conclusions, deciding what really follows from what you are told.',
    teach: 'Next: Chapter 1, Drawing Conclusions.',
    ask: 'What would we need, besides measuring, to be sure the surfer’s total is always the same?',
    answer: 'A reason that covers every spot at once: an argument. Chapter 1, Drawing Conclusions, begins on how to build one.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.8);
    const ui = ctx.uiScale; // teaching mode draws the words larger, so the two lines move apart with them
    const t1 = Text('Chapter 1 · Lesson 1', { at: [ctx.size.w / 2, ctx.size.h / 2 - 30 * ui], space: 'hud', size: ctx.narrow ? 22 : 30, color: K.muted });
    const t2 = Text('Drawing Conclusions', { at: [ctx.size.w / 2, ctx.size.h / 2 + 18 * ui], space: 'hud', size: ctx.narrow ? 24 : 46, color: K.text });
    await ctx.play(LaggedStart([Write(t1), Write(t2)], { lagRatio: 0.6 }));
  });

  root.LESSON = { title: 'Euclid, the Surfer, and the Spotter', beats };
})(window);
