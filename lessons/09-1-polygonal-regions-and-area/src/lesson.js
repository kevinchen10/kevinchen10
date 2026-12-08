// "Polygonal Regions and Area": the opening quote, then 39 beats, written for someone meeting the topic for the first time:
// every shape is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (map) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: teal the region whose area is being found (the first triangle, triangle ABC, triangle SHK, Utah);
// lavender a second piece (triangle ADC, the copy); gold triangle SHE and pink triangle SHI in the your-turn; white outlines,
// letters, ABCD and SHEI; gray cut lines and diagonals. The learner's guess yellow, the truth blue; green and red only mean
// right and wrong. No area carries a number in this lesson: the bars have no scale.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim } = E;
  const SH = root.SHAPES;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', lav: '#C08CE8', gold: '#F0AC5F', pink: '#EE8FC6' };
  // Colors in the words: each region named in a caption or direction takes the color it has on screen (inside $...$ TeX).
  // Letters, ABCD and SHEI are white on screen, so they stay white in the words.
  const TINT = [
    ['\\triangle ABC', K.teal, 'tex'], ['\\alpha\\triangle ABC', K.teal, 'tex'],
    ['\\triangle ADC', K.lav, 'tex'], ['\\alpha\\triangle ADC', K.lav, 'tex'],
    ['\\triangle SHK', K.teal, 'tex'], ['\\alpha\\triangle SHK', K.teal, 'tex'],
    ['\\triangle SHE', K.gold, 'tex'], ['\\alpha\\triangle SHE', K.gold, 'tex'],
    ['\\triangle SHI', K.pink, 'tex'], ['\\alpha\\triangle SHI', K.pink, 'tex'],
    ['Utah', K.teal, 'text'], ['Tennessee', K.lav, 'text'],
  ];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const boxOf = (pts, p = 0.5) => SH.box(pts, p);
  const join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = [...new Set(mobs.flat(Infinity).filter(hasKid))];
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const outline = (pts, o = {}) => Poly(pts, Object.assign({ closed: true, stroke: K.text, width: 2, z: 10, join: 'round' }, o));
  // a fill-only triangular piece with gray cut lines, for the shapes cut into triangles
  const piece = (ctx, pts, o = {}) => CH9.region(ctx.scene, pts, Object.assign({ color: K.muted, width: 1.5, fill: K.teal, fillOpacity: 0.3, z: 5 }, o));
  const letterSize = (ctx) => (ctx.narrow ? 16 : 18);
  // a point's name, `deg` the direction (screen-independent, world y up) it sits in from the point
  const letter = (ctx, name, p, deg, o = {}) => {
    const g = (o.gap ?? 15) * ctx.uiScale, t = deg * Math.PI / 180;
    return new Label(`\\mathrm{${name}}`, { at: p, dx: Math.cos(t) * g, dy: -Math.sin(t) * g, size: o.size || letterSize(ctx), color: o.color || K.text, z: 26 });
  };
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 2 : undefined }, o));
  // TeX for the areas in equation lines, colored like their regions
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const aABC = col(K.teal, '\\alpha\\triangle ABC'), aADC = col(K.lav, '\\alpha\\triangle ADC'), aSHK = col(K.teal, '\\alpha\\triangle SHK');
  // where the explore counter sits: just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // a guess beat's reveal caption: the learn text, and the teach line that follows a reveal
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);

  // ================================================================== the map (hook)
  function buildMap(ctx) {
    const m = (S.mapData = SH.map(ctx.narrow));
    const lower = outline(m.lower48, { z: 8 });
    const alaska = outline(m.alaska, { z: 8 });
    const hawaii = m.hawaii.map((isl) => outline(isl, { z: 8, width: 1.5 }));
    S.map = { m, lower, alaska, hawaii };
    return S.map;
  }
  beat('map', {
    learn: 'Some years ago, someone proposed redrawing the United States, shown here, as 38 states with brand-new borders.',
    teach: 'Watch the map draw on.',
    ask: 'What was the proposal about the map of the United States?',
    answer: 'To redraw the country as 38 states, with new borders between them.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const mp = buildMap(ctx);
    camNow(ctx, mp.m.frame);
    await ctx.play(Create(mp.lower, { runTime: 2 }));
    await ctx.play(LaggedStart([FadeIn(mp.alaska, { runTime: 0.8 }), ...mp.hawaii.map((h) => FadeIn(h, { runTime: 0.5 }))], { lagRatio: 0.2 }));
  });

  beat('map-plan', {
    learn: 'Hawaii would stay as it is. Alaska would be split into two states. Everything else would be cut into 35 new states.',
    teach: 'Watch the count add up to 38.',
    ask: 'How does 1 + 2 + 35 make the 38 states of the proposal?',
    answer: 'Hawaii stays 1 state, Alaska becomes 2, and the rest of the country becomes 35: 1 + 2 + 35 = 38.',
  }, async (ctx) => {
    ctx.say();
    const mp = S.map, m = mp.m, sz = ctx.narrow ? 20 : 26;
    const eq = (S.mapEqs = CH9.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 20 : 24, reserve: 1 }));
    await ctx.play(cam(ctx, m.frame, { top: eq.inset().top }, 0.8));
    const split = Line(m.split[0], m.split[1], { stroke: K.muted, width: 2, dash: '6 5', z: 9 });
    const n1 = new Label('1', { at: m.at1, size: sz, z: 20 }), n2 = new Label('2', { at: m.at2, size: sz, z: 20 }), n35 = new Label('35', { at: m.at35, size: sz + 4, z: 20 });
    S.mapNums = [split, n1, n2, n35];
    await ctx.play(AnimGroup([Indicate(mp.hawaii, { scale: 1.4, runTime: 1 }), Write(n1, { runTime: 0.6 })]));
    await ctx.play(Create(split, { runTime: 0.8 }));
    await ctx.play(Write(n2, { runTime: 0.5 }));
    await ctx.play(AnimGroup([Indicate(mp.lower, { scale: 1.03, runTime: 1 }), Write(n35, { runTime: 0.7 })]));
    await ctx.play(eq.add('1 + 2 + 35 = 38').anim);
  });

  beat('map-size', {
    learn: 'The aim: states closer in population and in size. People can be counted, but what number tells how big Utah or Tennessee is?',
    teach: 'Keep this question for the end.',
    ask: 'What number could measure the size of a state?',
    answer: 'Not answered yet: the lesson builds that number, called area, and comes back to the states at the end.',
  }, async (ctx) => {
    ctx.say();
    const m = S.map.m;
    await ctx.play(AnimGroup([S.mapEqs.clear(), FadeOut(S.mapNums.filter(hasKid), { runTime: 0.5 })]));
    await ctx.play(cam(ctx, m.frame, null, 0.6));
    const ut = (S.utahMap = CH9.region(ctx.scene, m.utah, { color: K.teal, fill: K.teal, fillOpacity: 0.35, width: 2, z: 12 }));
    const tn = (S.tennMap = CH9.region(ctx.scene, m.tenn, { color: K.lav, fill: K.lav, fillOpacity: 0.35, width: 2, z: 12 }));
    const cu = ut.centroid(), cn = tn.centroid();
    S.q = new Label('?', { at: [(cu[0] + cn[0]) / 2, (cu[1] + cn[1]) / 2 + 0.4], size: ctx.narrow ? 24 : 30, color: K.muted, z: 20 });
    await ctx.play(LaggedStart([ut.show(), tn.show()], { lagRatio: 0.5 }));
    await ctx.play(Write(S.q, { runTime: 0.6 }));
  });

  // ================================================================== triangles and regions
  const TRI_BOX = boxOf(SH.TRI, 0.7);
  beat('triangle', {
    learn: 'Start far simpler than a state: a triangle. The triangle itself is only its three sides, a thin outline with nothing inside.',
    teach: 'Watch a triangle draw on.',
    ask: 'What does a triangle consist of?',
    answer: 'Only its three sides: the segments joining its three corners. Its inside is not part of the triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, TRI_BOX);
    S.tri = CH9.region(ctx.scene, SH.TRI, { color: K.text, fill: K.teal, fillOpacity: 0, width: 2.5, z: 10 });
    await ctx.play(Create(S.tri.line, { runTime: 1.4 }));
    ctx.scene.add(S.tri.fillMob);
  });

  beat('region', {
    learn: 'A triangle together with every point inside it is a *triangular region*. Area will measure regions: an outline alone has no inside to measure.',
    teach: 'Watch the inside fill teal.',
    ask: 'What is a triangular region, and why does area belong to it rather than to the triangle?',
    answer: 'The triangle together with its inside. The triangle is just three segments; only the region has an inside whose size we can measure.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.tri.fill(null, { opacity: 0.35, runTime: 1.2 }));
    await ctx.play(S.tri.flash());
  });

  // the three shapes, in their boxes
  function shapeSet(ctx) {
    const c = SH.shapeCenters(ctx.narrow);
    // the four-sided shape: the lesson's ABCD at 0.6 scale, moved so its box is centered in its slot
    const k0 = SH.kite(), kq = [k0.A, k0.B, k0.C, k0.D], kb = SH.box(kq), kc = [(kb[0] + kb[2]) / 2, (kb[1] + kb[3]) / 2];
    const place = (P) => SH.shift(SH.scale(P, SH.SHAPE_KITE_K, kc), [c[0][0] - kc[0], c[0][1] - kc[1]]);
    const kite = { outline: place(kq), pieces: [place([k0.A, k0.B, k0.C]), place([k0.A, k0.C, k0.D])] };
    const hex = { outline: SH.hexagon(2, c[1]), pieces: SH.hexCenterCut(2, c[1]) };
    const st = SH.star(1.4, c[2]);
    const star = { outline: st.outline, pieces: st.pieces, inner: st.inner, points: st.points };
    return { kite, hex, star, box: join(...[kite, hex, star].map((s) => boxOf(s.outline, 0.4))) };
  }
  beat('regions', {
    learn: 'Many shapes can be cut into triangular regions: a four-sided shape into 2, a hexagon into 6 equilateral ones, a six-pointed star into 12.',
    teach: 'Watch each shape split into triangles.',
    ask: 'How many triangular regions is each shape cut into?',
    answer: 'The four-sided shape into 2, the hexagon into 6 equilateral triangles (from its center), the star into 12.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const set = (S.shapes = shapeSet(ctx));
    camNow(ctx, set.box);
    const draw = (sh) => {
      sh.line = outline(sh.outline, { z: 12 });
      sh.regions = sh.pieces.map((p) => piece(ctx, p));
      return sh;
    };
    const all = [draw(set.kite), draw(set.hex), draw(set.star)];
    await ctx.play(LaggedStart(all.map((sh) => Create(sh.line, { runTime: 1 })), { lagRatio: 0.3 }));
    for (const sh of all) {
      await ctx.play(LaggedStart(sh.regions.map((r) => r.show({ runTime: 0.6 })), { lagRatio: sh.regions.length > 6 ? 0.25 : 0.45 }));
    }
  });

  beat('polygonal', {
    learn: 'A *polygonal region* is made of a *finite* number of triangular regions (few enough to count) that don\'t overlap, sharing only edges or corners.',
    teach: 'Watch two neighbors share an edge.',
    ask: 'What is a polygonal region?',
    answer: 'A region made of a finite number of triangular regions that do not overlap; neighboring pieces share only edges or corners.',
  }, async (ctx) => {
    ctx.say();
    const st = S.shapes.star;
    await fadeAway(ctx, [S.shapes.kite.line, S.shapes.kite.regions.map((r) => r.mobs), S.shapes.hex.line, S.shapes.hex.regions.map((r) => r.mobs)]);
    await ctx.play(cam(ctx, boxOf(st.outline, 0.5), null, 1));
    const a = st.regions[0], b = st.regions[6], e = st.inner[0];
    const edge = Line(e[1], e[2], { stroke: K.text, width: 3, z: 14 });
    await ctx.play(AnimGroup([a.flash(), b.flash()]));
    await ctx.play(ShowPassingFlash(edge, { color: K.text, strokeWidth: 6, runTime: 1 }));
    await ctx.play(AnimGroup([a.flash(), b.flash()]));
  });

  // ================================================================== the fewest triangles (need, idea, do)
  const HEX = SH.hexagon(2);
  const HEX_BOX = boxOf(HEX, 0.6);
  const FEW = [{ id: 'three', text: '3' }, { id: 'four', text: '4' }, { id: 'six', text: '6' }];
  beat('fewest-guess', {
    learn: 'Cut from its center, the hexagon made 6 triangles. Could fewer do? What is the fewest triangular regions it can be cut into?',
    teach: 'Tap 3, 4 or 6 in the boxes below.',
    ask: 'What is the fewest triangular regions a hexagon can be cut into?',
    answer: 'Four: three diagonals from one corner do it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.hexLine = outline(HEX, { z: 12 });
    S.hexCuts = SH.hexCenterCut(2).map((t) => Line(t[0], t[1], { stroke: K.muted, width: 1.5, dash: '5 5', z: 6 }));
    const w = (S.opts = options(ctx, FEW));
    camNow(ctx, HEX_BOX, { bottom: w.inset().bottom });
    await ctx.play(Create(S.hexLine, { runTime: 1 }));
    await ctx.play(LaggedStart(S.hexCuts.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.2 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'four' });
    if (g === 'four') tell(ctx, 'Four is right. Cutting from one corner instead of the center does it, as the next picture shows.', 'The fewest: 4.');
    else if (g === 'six') tell(ctx, 'Six works, cutting from the center, but it isn\'t the fewest. Cutting from one corner needs only 4.', 'The fewest: 4.');
    else tell(ctx, 'Three is too few: three triangles don\'t have enough degrees in their corners for a hexagon, as you\'ll see. The fewest is 4.', 'The fewest: 4.');
    await ctx.play(w.reveal('four'));
    await ctx.wait(2);
  });

  beat('fewest-why', {
    learn: 'From one corner, three diagonals reach the three corners that aren\'t its neighbors. They cut the hexagon into 4 triangles.',
    teach: 'Watch the diagonals from one corner.',
    ask: 'How do three diagonals from one corner cut the hexagon?',
    answer: 'Into 4 triangular regions: each diagonal goes to a corner that is not next to the starting corner.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(S.hexCuts.filter(hasKid), { runTime: 0.5 }), cam(ctx, HEX_BOX, null, 0.8)]));
    const V = HEX[3];
    S.diags = [HEX[1], HEX[0], HEX[5]].map((q) => Line(V, q, { stroke: K.muted, width: 2, z: 7 }));
    S.hexPieces = SH.hexCornerCut(2).map((t) => piece(ctx, t, { color: K.muted, width: 0 }));
    S.corner = new Dot(V, { r: 5, style: { fill: K.text, stroke: 'none' }, z: 14 });
    await ctx.play(FadeIn(S.corner, { runTime: 0.4 }));
    await ctx.play(LaggedStart(S.diags.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(S.hexPieces.map((r) => r.show({ runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  beat('corners', {
    learn: 'Why not 3? Each corner of this hexagon is two 60° angles of equilateral triangles: 120°. All six corners: ${6 \\cdot 120^{\\circ} = 720^{\\circ}}$.',
    teach: 'Watch each corner\'s 120° add up.',
    ask: 'How many degrees do the hexagon\'s six corners hold in all?',
    answer: 'Each corner is 60° + 60° = 120° (two angles of equilateral triangles), so 6 · 120° = 720°.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.hexEqs = eqsOf(ctx));
    await ctx.play(AnimGroup([cam(ctx, HEX_BOX, eq.inset(), 0.8), FadeOut([S.corner, ...S.diags].filter(hasKid), { runTime: 0.4 }), ...S.hexPieces.map((r) => r.hide())]));
    S.hexCuts = SH.hexCenterCut(2).map((t) => Line(t[0], t[1], { stroke: K.muted, width: 1.5, dash: '5 5', z: 6 }));
    await ctx.play(LaggedStart(S.hexCuts.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.15 }));
    S.hexArcs = HEX.map((v, i) => AN.arc(ctx.scene, v, HEX[(i + 5) % 6], HEX[(i + 1) % 6], { rpx: ctx.narrow ? 16 : 20, color: K.text, width: 2, fill: 0.12, label: '', right: false, z: 12 }));
    await ctx.play(LaggedStart(S.hexArcs.map((a) => a.show()), { lagRatio: 0.2 }));
    // the left corner's two 60° angles, one inside each equilateral triangle that meets there
    const V = HEX[3], r60 = 0.95, sz60 = ctx.narrow ? 13 : 15;
    S.sixties = [30, -30].map((d) => new Label('60^{\\circ}', { at: [V[0] + r60 * Math.cos(d * Math.PI / 180), V[1] + r60 * Math.sin(d * Math.PI / 180)], size: sz60, color: K.text, z: 20 }));
    await ctx.play(LaggedStart(S.sixties.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(eq.add('6 \\cdot 120^{\\circ} = 720^{\\circ}').anim);
  });

  beat('too-few', {
    learn: 'Triangle corners must fill every corner of the hexagon. 3 triangles hold only ${3 \\cdot 180^{\\circ} = 540^{\\circ}}$, short of 720°; 4 hold 720°.',
    teach: 'Compare the sums with 720°.',
    ask: 'Why can\'t three triangles make the hexagon?',
    answer: 'The triangles\' corners must fill every corner of the hexagon, 720° in all. Three triangles hold only 3 · 180° = 540°; four hold 4 · 180° = 720°.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.hexEqs;
    await ctx.play(eq.add('3 \\cdot 180^{\\circ} = 540^{\\circ} < 720^{\\circ}').anim);
    await ctx.play(eq.add('4 \\cdot 180^{\\circ} = 720^{\\circ}').anim);
  });

  // ================================================================== what area must do
  beat('area-idea', {
    learn: 'Area is a positive number that goes with every polygonal region. Before any formula, we first agree on what area must do.',
    teach: 'Watch the region get its label.',
    ask: 'What kind of thing is the area of a polygonal region?',
    answer: 'A positive number that goes with the region. Before computing any, we agree on rules it must follow.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const narrow = ctx.narrow;
    const at = narrow ? [0, -2.9] : [3.0, 0];
    const box = narrow ? [-2.5, -3.6, 2.5, 2.4] : [-2.5, -2.3, 6.8, 2.3];
    camNow(ctx, box);
    S.hexReg = CH9.region(ctx.scene, HEX, { color: K.text, fill: K.teal, fillOpacity: 0.35, width: 2, z: 8 });
    S.areaQ = new Label('\\text{area} = \\,?', { at, dx: narrow ? 0 : 60 * ctx.uiScale, size: narrow ? 20 : 24, color: K.text, z: 20 });
    await ctx.play(S.hexReg.show({ runTime: 1.2 }));
    await ctx.play(Write(S.areaQ, { runTime: 0.8 }));
  });

  beat('same-shape', {
    learn: 'First agreement. These two triangles are congruent, so an isometry (slide, turn, flip) carries a copy of one exactly onto the other.',
    teach: 'Watch the copy slide, flip and turn.',
    ask: 'How can one of two congruent triangles be moved onto the other?',
    answer: 'By an isometry: a slide, a turn and a flip carry a copy of one exactly onto the other.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const pr = (S.pair = SH.pair(ctx.narrow));
    camNow(ctx, boxOf([...pr.left, ...pr.right], 0.8));
    S.pL = CH9.region(ctx.scene, pr.left, { color: K.text, fill: K.teal, fillOpacity: 0.35, z: 8 });
    S.pR = CH9.region(ctx.scene, pr.right, { color: K.text, fill: K.text, fillOpacity: 0, z: 8 });
    await ctx.play(AnimGroup([S.pL.show(), Create(S.pR.line, { runTime: 1 })]));
    ctx.scene.add(S.pR.fillMob);
    S.pC = S.pL.copy({ color: K.lav, fill: K.lav, fillOpacity: 0.35, z: 9 });
    await ctx.play(S.pC.show({ runTime: 0.6 }));
    await ctx.play(S.pC.isometry(pr.move, { runTime: 2.4 }));
  });

  beat('same-area', {
    learn: 'The copy covers the other triangle exactly, with nothing left over and nothing hanging out. So the two should have the same area.',
    teach: 'Watch both triangles flash.',
    ask: 'Why should congruent triangles have equal areas?',
    answer: 'A copy of one covers the other exactly, so they take up the same amount of flat space.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.pL.flash(), S.pC.flash()]));
    await ctx.play(AnimGroup([S.pL.flash(), S.pC.flash()]));
  });

  // the four-sided shape's two halves, as loose pieces (the lettered, live ABCD comes later)
  const K0 = SH.kite();
  const LO = [K0.A, K0.B, K0.C], UP = [K0.A, K0.D, K0.C];
  const KITE_BOX = [-4.2, -3.2, 3.8, 3.2];
  const BAR_MAX = 15;
  function halvesReadout(ctx) {
    const lo = S.lo, up = S.up;
    return CH9.readout(ctx.scene, [
      { id: 'lo', tex: '\\blacktriangledown', color: K.teal, text: false, value: () => lo.area(), bar: { max: BAR_MAX } },
      { id: 'up', tex: '\\blacktriangle', color: K.lav, text: false, value: () => up.area(), bar: { max: BAR_MAX } },
      { id: 'w1', tex: '\\blacktriangledown', color: K.teal, text: false, value: () => lo.area(), bar: { max: BAR_MAX }, name: '\\text{whole}' },
      { id: 'w2', tex: '\\blacktriangle', color: K.lav, text: false, value: () => up.area(), bar: true, stack: 'w1' },
    ], {});
  }
  beat('adds-up', {
    learn: 'Second agreement. A region made of pieces should have the sum of their areas. Each bar\'s length shows a size, with no numbers yet.',
    teach: 'Watch the pieces and their bars.',
    ask: 'If a region is made of two pieces, how does its area compare with theirs?',
    answer: 'It is the sum of their areas: the whole\'s bar is the two pieces\' bars end to end.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.lo = CH9.region(ctx.scene, LO, { color: K.text, fill: K.teal, fillOpacity: 0.35, z: 8 });
    S.up = CH9.region(ctx.scene, UP, { color: K.text, fill: K.lav, fillOpacity: 0.35, z: 8 });
    const ro = (S.ro = halvesReadout(ctx));
    camNow(ctx, [KITE_BOX[0], KITE_BOX[1] - 0.9, KITE_BOX[2], KITE_BOX[3] + 0.9], ro.inset());
    await ctx.play(LaggedStart([S.lo.show(), S.up.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.lo.moveTo(SH.shift(LO, [0, -0.9]), { runTime: 1 }), S.up.moveTo(SH.shift(UP, [0, 0.9]), { runTime: 1 })]));
    await ctx.play(ro.show());
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([S.lo.moveTo(LO, { runTime: 1.2 }), S.up.moveTo(UP, { runTime: 1.2 })]));
    await ctx.play(ro.flash('w1'));
  });

  beat('overlap', {
    learn: 'The pieces mustn\'t overlap: slide one onto the other, and the shared part is counted twice. Pieces may share only edges and corners.',
    teach: 'Watch the shared part flash.',
    ask: 'Why must the pieces not overlap?',
    answer: 'An overlapping part would be counted in both pieces\' areas, so the sum would be more than the area of what they cover.',
  }, async (ctx) => {
    ctx.say();
    const d = 1.4, upDown = SH.shift(UP, [0, -d]);
    await ctx.play(S.up.moveTo(upDown, { runTime: 1.2 }));
    S.both = CH9.region(ctx.scene, SH.clip(upDown, LO), { color: K.muted, fill: K.muted, fillOpacity: 0.6, width: 2, z: 11 });
    await ctx.play(S.both.show({ runTime: 0.6 }));
    await ctx.play(S.both.flash());
    await ctx.play(S.both.flash());
    await ctx.play(S.both.hide());
    await ctx.play(S.up.moveTo(UP, { runTime: 1.2 }));
  });

  const POSTULATE = {
    name: 'The Area Postulate',
    text: 'Every polygonal region has an area, a positive number, such that (a) if two triangles are congruent, their triangular regions have equal areas; (b) if a region is cut into pieces that don\'t overlap, its area is the sum of theirs.',
  };
  beat('postulate', {
    learn: 'Together these two agreements are the *Area Postulate*, a rule we accept without proof. The rest of this chapter is built on it.',
    teach: 'Read parts (a) and (b) on the card.',
    ask: 'What does the Area Postulate say?',
    answer: 'Every polygonal region has a positive area; (a) congruent triangles have triangular regions of equal area; (b) the area of a region made of non-overlapping pieces is the sum of their areas.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const card = (S.card = CH9.card(ctx.scene, POSTULATE, Object.assign({ place: 'top', size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right } : {})));
    // two small reminders under the card: (a) the congruent pair, (b) the two pieces
    const n = ctx.narrow;
    const tA = SH.scale(SH.TRI, 0.42), cA = SH.centroid(tA);
    const left = SH.shift(tA, [(n ? -1.6 : -6.6) - cA[0], (n ? 1.6 : 0) - cA[1]]);
    const right = SH.isometry(left, { flip: [SH.centroid(left), [SH.centroid(left)[0], SH.centroid(left)[1] + 1]], turn: 125, shift: [n ? 3.2 : 3.4, 0] });
    const kk = 0.5, kc = [-0.25, 0], kAt = n ? [0, -2.1] : [4.4, 0];
    const lo = SH.shift(SH.scale(LO, kk, kc), [kAt[0] - kc[0], kAt[1]]), up = SH.shift(SH.scale(UP, kk, kc), [kAt[0] - kc[0], kAt[1]]);
    const regs = [
      CH9.region(ctx.scene, left, { color: K.text, fill: K.teal, fillOpacity: 0.35 }), CH9.region(ctx.scene, right, { color: K.text, fill: K.lav, fillOpacity: 0.35 }),
      CH9.region(ctx.scene, lo, { color: K.text, fill: K.teal, fillOpacity: 0.35 }), CH9.region(ctx.scene, up, { color: K.text, fill: K.lav, fillOpacity: 0.35 }),
    ];
    const bA = boxOf([...left, ...right], 0), bB = boxOf([...lo, ...up], 0);
    const tagA = new Label('\\text{(a)}', { at: [(bA[0] + bA[2]) / 2, bA[1]], dy: 20 * ctx.uiScale, size: n ? 15 : 17, color: K.text, z: 20 });
    const tagB = new Label('\\text{(b)}', { at: [(bB[0] + bB[2]) / 2, bB[1]], dy: 20 * ctx.uiScale, size: n ? 15 : 17, color: K.text, z: 20 });
    S.post = { regs, tags: [tagA, tagB] };
    camNow(ctx, join(bA, bB, [bA[0], bA[1] - 1, bA[2], bA[3]]).map((v, i) => v + (i < 2 ? -0.4 : 0.4)), card.inset());
    await ctx.play(card.show());
    await ctx.play(LaggedStart([AnimGroup([regs[0].show(), regs[1].show(), Write(tagA, { runTime: 0.5 })]), AnimGroup([regs[2].show(), regs[3].show(), Write(tagB, { runTime: 0.5 })])], { lagRatio: 0.6 }));
    await ctx.play(card.flash());
  });

  // ================================================================== α, and the lettered ABCD (live: B can move, D mirrors it)
  function buildKite(ctx) {
    const k = (S.k = { B: SH.B0.slice() });
    const B = () => k.B, D = () => SH.mirrorD(k.B), A = SH.A, C = SH.C;
    k.pts = { A, B, C, D };
    k.quad = CH9.region(ctx.scene, () => [A, B(), C, D()], { color: K.text, fill: K.text, fillOpacity: 0.1, width: 2.5, z: 10 });
    k.abc = CH9.region(ctx.scene, () => [A, B(), C], { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.35, z: 6 });
    k.adc = CH9.region(ctx.scene, () => [A, C, D()], { color: K.lav, width: 0, fill: K.lav, fillOpacity: 0.35, z: 6 });
    k.ac = Line(A, C, { stroke: K.muted, width: 2, z: 9 });
    k.letters = [letter(ctx, 'A', A, 180), letter(ctx, 'B', B, -90), letter(ctx, 'C', C, 0), letter(ctx, 'D', D, 90)];
    k.ticks = [
      CH5.ticks(ctx.scene, A, B, 1, { color: K.text }), CH5.ticks(ctx.scene, A, D, 1, { color: K.text }),
      CH5.ticks(ctx.scene, C, B, 2, { color: K.text }), CH5.ticks(ctx.scene, C, D, 2, { color: K.text }),
    ];
    return k;
  }
  beat('alpha', {
    learn: 'As ρ meant perimeter, α (alpha) means area. $\\alpha ABCD$ is the area of the region bounded by ABCD: the region with ABCD as its border.',
    teach: 'Read α as "the area of".',
    ask: 'What does αABCD mean?',
    answer: 'The area of the region bounded by quadrilateral ABCD.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const k = buildKite(ctx);
    camNow(ctx, KITE_BOX);
    const sz = ctx.narrow ? 18 : 22;
    S.aQuad = new Label('\\alpha ABCD', { at: [2.0, 2.1], size: sz, color: K.text, z: 20 });
    await ctx.play(k.quad.show({ runTime: 1.2 }));
    await ctx.play(LaggedStart(k.letters.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.25 }));
    await ctx.play(Write(S.aQuad, { runTime: 0.8 }));
  });

  beat('alpha-tri', {
    learn: 'In the same way, $\\alpha\\triangle ABC$ is the area of the region bounded by $\\triangle ABC$, the part of ABCD below the diagonal AC.',
    teach: 'Watch the region below diagonal AC.',
    ask: 'What does α△ABC mean here?',
    answer: 'The area of the triangular region bounded by △ABC, the part of ABCD on B\'s side of diagonal AC.',
  }, async (ctx) => {
    ctx.say();
    const k = S.k, sz = ctx.narrow ? 18 : 22;
    S.aTri = new Label('\\alpha\\triangle ABC', { at: [2.1, -2.1], size: sz, color: K.teal, z: 20 });
    await ctx.play(Create(k.ac, { runTime: 0.8 }));
    await ctx.play(k.abc.show({ runTime: 1 }));
    await ctx.play(Write(S.aTri, { runTime: 0.8 }));
  });

  beat('kite', {
    learn: 'In ABCD, AB = AD and CB = CD. Diagonal AC cuts it into $\\triangle ABC$ and $\\triangle ADC$. How does each compare with the whole?',
    teach: 'Watch the equal sides get their marks.',
    ask: 'Which sides of ABCD are equal, and what does diagonal AC do?',
    answer: 'AB = AD (one mark) and CB = CD (two marks). AC cuts ABCD into △ABC and △ADC.',
  }, async (ctx) => {
    ctx.say();
    const k = S.k;
    await fadeAway(ctx, [S.aQuad, S.aTri], 0.5);
    await ctx.play(LaggedStart(k.ticks.map((t) => t.show()), { lagRatio: 0.4 }));
    await ctx.play(k.adc.show({ runTime: 1 }));
  });

  const KITE_ITEMS = [{ id: 'sss', text: 'S.S.S.' }, { id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }];
  beat('kite-guess', {
    learn: 'If $\\triangle ABC$ and $\\triangle ADC$ are congruent, part (a) makes their areas equal. Which reason proves they\'re congruent?',
    teach: 'Tap S.S.S., S.A.S. or A.S.A. below.',
    ask: 'Why are △ABC and △ADC congruent?',
    answer: 'S.S.S.: AB = AD, CB = CD, and AC = AC (a side of both).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, KITE_ITEMS));
    await ctx.play(cam(ctx, KITE_BOX, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sss' });
    if (g === 'sss') tell(ctx, 'S.S.S.: AB = AD, CB = CD, and AC is a side of both. Three pairs of equal sides make the triangles congruent.', 'Congruent by S.S.S.');
    else if (g === 'sas') tell(ctx, 'S.A.S. needs a pair of equal angles, and none is known. But all three sides pair up: AB = AD, CB = CD, $\\text{AC = AC}$. So S.S.S.', 'Congruent by S.S.S.');
    else tell(ctx, 'A.S.A. needs two pairs of equal angles, and none is known. But all three sides pair up: AB = AD, CB = CD, $\\text{AC = AC}$. So S.S.S.', 'Congruent by S.S.S.');
    await ctx.play(w.reveal('sss'));
    const ac = Line(SH.A, SH.C, { stroke: K.text, width: 3, z: 9 });
    await ctx.play(AnimGroup([...S.k.ticks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.8 })), ShowPassingFlash(ac, { color: K.text, strokeWidth: 5, runTime: 1 })]));
    await ctx.wait(1.2);
  });

  beat('kite-equal', {
    learn: 'Part (a) of the Area Postulate: congruent triangles have regions of equal area. So $\\alpha\\triangle ABC = \\alpha\\triangle ADC$.',
    teach: 'Watch the first line appear.',
    ask: 'What does part (a) of the Area Postulate give here?',
    answer: 'α△ABC = α△ADC, because △ABC ≅ △ADC.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, KITE_BOX, eq.inset(), 0.8)]));
    await ctx.play(eq.add(`${aABC} = ${aADC}`, { id: 'l1' }).anim);
    await ctx.play(AnimGroup([S.k.abc.flash(), S.k.adc.flash()]));
  });

  beat('kite-sum', {
    learn: 'They don\'t overlap, and together they make ABCD. So part (b) gives $\\alpha ABCD = \\alpha\\triangle ABC + \\alpha\\triangle ADC$.',
    teach: 'Watch the second line appear.',
    ask: 'What does part (b) of the Area Postulate give here?',
    answer: 'αABCD = α△ABC + α△ADC: the two triangles do not overlap and together make ABCD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.add(`\\alpha ABCD = ${aABC} + ${aADC}`, { id: 'l2' }).anim);
    await ctx.play(S.k.abc.flash());
    await ctx.play(S.k.adc.flash());
  });

  beat('kite-sub', {
    learn: 'The first line says $\\alpha\\triangle ADC$ equals $\\alpha\\triangle ABC$, so we may put $\\alpha\\triangle ABC$ in its place in the second line.',
    teach: 'Watch $\\alpha\\triangle ABC$ replace $\\alpha\\triangle ADC$.',
    ask: 'What changes when α△ABC is substituted for α△ADC?',
    answer: 'The second line becomes αABCD = α△ABC + α△ABC (substitution, using the first line).',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.replace('l2', `\\alpha ABCD = ${aABC} + ${aABC}`, { extra: [eq.line('l1')], key: [['\\alpha\\triangle ADC', null]], runTime: 1.4 }));
  });

  beat('kite-double', {
    learn: 'Two of the same area is twice that area: $\\alpha ABCD = 2 \\cdot \\alpha\\triangle ABC$. So each triangle is exactly half of ABCD.',
    teach: 'Watch the sum become a double.',
    ask: 'How does α△ABC compare with αABCD?',
    answer: 'αABCD = 2 · α△ABC, so each of the two triangles is half of ABCD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('l2', `\\alpha ABCD = 2 \\cdot ${aABC}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([S.k.abc.flash(), S.k.adc.flash()]));
  });

  const KB = SH.KITE_BOX;
  const B_BOUNDS = [KB.x0, KB.y0, KB.x1, KB.y1];
  const SHAPES_NEEDED = 2;
  beat('kite-drag', {
    learn: 'Does this hold for every shape with AB = AD and CB = CD? Drag the white dot at B; D mirrors it across AC. Watch the bars.',
    teach: 'Drag the white dot at B to 2 new spots.',
    ask: 'As B moves (and D mirrors it), what happens to the two halves and the whole?',
    answer: 'The teal and lavender bars stay equal, and the whole\'s bar is always the two end to end: each half stays half of ABCD.',
  }, async (ctx) => {
    ctx.say();
    const k = S.k, eq = S.eqs;
    const ro = (S.kro = CH9.readout(ctx.scene, [
      { id: 'abc', tex: '\\alpha\\triangle ABC', color: K.teal, text: false, value: () => k.abc.area(), bar: { max: 18.2 } },
      { id: 'adc', tex: '\\alpha\\triangle ADC', color: K.lav, text: false, value: () => k.adc.area(), bar: { max: 18.2 } },
      { id: 'w1', tex: '\\alpha\\triangle ABC', color: K.teal, text: false, value: () => k.abc.area(), bar: { max: 18.2 }, name: '\\alpha ABCD' },
      { id: 'w2', tex: '\\alpha\\triangle ADC', color: K.lav, text: false, value: () => k.adc.area(), bar: true, stack: 'w1' },
    ], ctx.narrow ? { place: 'top', offset: eq.inset().top - 4 } : { place: 'right', offset: eq.box().h + 18 }));
    const side = ctx.narrow ? ro.inset() : { right: Math.max(eq.inset().right, ro.inset().right) };
    S.counter = T(`shapes tried: 0 of ${SHAPES_NEEDED}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, KITE_BOX, ins(side, counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const start = SH.B0.slice(), tried = [];
    const h = (S.handle = CH9.handle(ctx.scene, k.B, {
      id: 'B', label: 'The white dot at B: drag it to reshape ABCD', bounds: B_BOUNDS, keyStep: 0.25,
      onRelease: (v) => {
        if (SH.dist(v, start) >= 0.8 && tried.every((q) => SH.dist(v, q) >= 0.8)) tried.push(v.slice());
        ctx.store.B = v.slice(); ctx.store.n = tried.length;
        S.counter.setContent(`shapes tried: ${Math.min(tried.length, SHAPES_NEEDED)} of ${SHAPES_NEEDED}`);
        if (tried.length === SHAPES_NEEDED) { try { tell(ctx, 'However B moves, the teal and lavender bars stay equal and together make the whole: each triangle is always half of ABCD.', 'The halves stay equal.'); } catch (e) { /* the beat has moved on */ } }
        ctx.poke();
      },
    }));
    h.on((v) => { k.B = v.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.B) h.setDraft(ctx.store.B);
      S.counter.setContent(`shapes tried: ${Math.min(ctx.store.n || 0, SHAPES_NEEDED)} of ${SHAPES_NEEDED}`);
      h.lock();
      return;
    }
    await ctx.explore({ done: () => tried.length >= SHAPES_NEEDED, progress: () => tried.length });
    h.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the rhombus SHEI
  const R = SH.RH;
  const RH_BOX = [-3.8, -2.6, 3.8, 2.6];
  beat('rhombus', {
    learn: 'SHEI is a rhombus: four equal sides. Its diagonals cross at K and, as in any rhombus, are perpendicular and halve each other.',
    teach: 'Watch the diagonals cross at K.',
    ask: 'What do the diagonals of a rhombus do to each other?',
    answer: 'They are perpendicular and bisect each other: SK = KE, HK = KI, and the angles at K are right angles.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, RH_BOX);
    const rh = (S.rh = {});
    rh.line = outline([R.S, R.H, R.E, R.I], { z: 12, width: 2.5 });
    rh.se = Line(R.S, R.E, { stroke: K.muted, width: 2, z: 9 });
    rh.hi = Line(R.H, R.I, { stroke: K.muted, width: 2, z: 9 });
    rh.letters = [letter(ctx, 'S', R.S, 180), letter(ctx, 'H', R.H, 90), letter(ctx, 'E', R.E, 0), letter(ctx, 'I', R.I, -90)];
    rh.k = letter(ctx, 'K', R.K, -35, { gap: 18 });
    rh.dot = new Dot(R.K, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 14 });
    rh.right = AN.arc(ctx.scene, R.K, R.E, R.H, { rpx: ctx.narrow ? 12 : 14, color: K.text, width: 2, right: true, fill: 0, label: '', z: 13 });
    rh.ticks = [
      CH5.ticks(ctx.scene, R.S, R.K, 1, { color: K.text, at: 0.5 }), CH5.ticks(ctx.scene, R.K, R.E, 1, { color: K.text, at: 0.5 }),
      CH5.ticks(ctx.scene, R.H, R.K, 2, { color: K.text, at: 0.45 }), CH5.ticks(ctx.scene, R.K, R.I, 2, { color: K.text, at: 0.55 }),
    ];
    await ctx.play(Create(rh.line, { runTime: 1.2 }));
    await ctx.play(LaggedStart(rh.letters.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.25 }));
    await ctx.play(LaggedStart([Create(rh.se, { runTime: 0.8 }), Create(rh.hi, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(rh.dot, { runTime: 0.4 }), Write(rh.k, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([rh.right.show(), LaggedStart(rh.ticks.map((t) => t.show()), { lagRatio: 0.3 })]));
  });

  const FRAC = [{ id: 'half', text: '\\dfrac{1}{2}', tex: true }, { id: 'third', text: '\\dfrac{1}{3}', tex: true }, { id: 'quarter', text: '\\dfrac{1}{4}', tex: true }];
  beat('rhombus-guess', {
    learn: 'How big is one piece? What fraction of $\\alpha SHEI$ is $\\alpha\\triangle SHK$, the teal triangle?',
    teach: 'Tap ½, ⅓ or ¼ in the boxes below.',
    ask: 'What fraction of αSHEI is α△SHK?',
    answer: 'One fourth: the diagonals cut SHEI into four congruent triangles.',
  }, async (ctx) => {
    ctx.say();
    const Q = SH.quarters();
    S.q4 = {
      SHK: CH9.region(ctx.scene, Q.SHK, { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.4, z: 6 }),
      HEK: CH9.region(ctx.scene, Q.HEK, { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.18, z: 6 }),
      EIK: CH9.region(ctx.scene, Q.EIK, { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.18, z: 6 }),
      ISK: CH9.region(ctx.scene, Q.ISK, { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.18, z: 6 }),
    };
    // the fractions are the whole choice, so they get a larger size and one row of keys on every screen
    const w = (S.opts = options(ctx, FRAC, { size: ctx.narrow ? 22 : 24, layout: 'row' }));
    await ctx.play(AnimGroup([cam(ctx, RH_BOX, { bottom: w.inset().bottom }, 0.8), S.q4.SHK.show({ runTime: 0.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'quarter' });
    if (g === 'quarter') tell(ctx, 'One fourth. The diagonals cut SHEI into four triangles, and the next beats show that all four have the same area.', 'One fourth.');
    else if (g === 'half') tell(ctx, '$\\triangle SHK$ is half of △SHE, the top half of SHEI. So it is half of a half: one fourth of SHEI, not one half.', 'One fourth.');
    else tell(ctx, 'The diagonals make four pieces, not three: $\\triangle SHK$, △HEK, △EIK and △ISK. They turn out to be equal, so each is one fourth.', 'One fourth.');
    await ctx.play(w.reveal('quarter'));
    await ctx.wait(2);
  });

  beat('rhombus-why', {
    learn: 'SK = KE, HK = KI, and all four angles at K are right angles. So by S.A.S. the four triangles around K are congruent.',
    teach: 'Watch the four triangles fill.',
    ask: 'Why are the four triangles around K congruent?',
    answer: 'Each has two sides equal to SK (= KE) and HK (= KI) with a right angle between them: S.A.S.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q4;
    await ctx.play(S.opts.hide());
    await ctx.play(LaggedStart([q.HEK.show({ runTime: 0.6 }), q.EIK.show({ runTime: 0.6 }), q.ISK.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([...S.rh.ticks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.9 })), S.rh.right.flash()]));
  });

  beat('rhombus-sum', {
    learn: 'The four triangles don\'t overlap and together make SHEI. So part (b) of the Area Postulate gives $\\alpha SHEI$ as the sum of their four areas.',
    teach: 'Watch the sum of the four areas appear.',
    ask: 'What does part (b) of the Area Postulate give for the rhombus?',
    answer: 'αSHEI = α△SHK + α△HEK + α△EIK + α△ISK: the four triangles do not overlap and together make SHEI.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, RH_BOX, eq.inset(), 0.8));
    // on a phone the four-term sum takes two lines, so it is not shrunk to fit the width
    const sum = ctx.narrow
      ? `\\begin{aligned} \\alpha SHEI &= ${aSHK} + \\alpha\\triangle HEK \\\\ &\\quad + \\alpha\\triangle EIK + \\alpha\\triangle ISK \\end{aligned}`
      : `\\alpha SHEI = ${aSHK} + \\alpha\\triangle HEK + \\alpha\\triangle EIK + \\alpha\\triangle ISK`;
    await ctx.play(eq.add(sum, { id: 'r1' }).anim);
    await ctx.play(LaggedStart(Object.values(S.q4).map((r) => r.flash()), { lagRatio: 0.3 }));
  });

  beat('rhombus-four', {
    learn: 'Part (a): the four triangles are congruent, so their areas are equal. Four equal areas make ${\\alpha SHEI = 4 \\cdot \\alpha\\triangle SHK}$.',
    teach: 'Watch the sum become 4 times one.',
    ask: 'How does part (a) turn the sum into αSHEI = 4 · α△SHK?',
    answer: 'Part (a): the four congruent triangles have equal areas, so the sum of the four is 4 · α△SHK.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('r1', `\\alpha SHEI = 4 \\cdot ${aSHK}`, { key: [['\\alpha\\triangle SHK', '\\alpha\\triangle SHK']], runTime: 1.4 }));
    await ctx.play(LaggedStart(Object.values(S.q4).map((r) => r.flash()), { lagRatio: 0.3 }));
  });

  beat('rhombus-quarter', {
    learn: 'Divide both sides by 4 (the division property): $\\alpha\\triangle SHK = \\tfrac14 \\cdot \\alpha SHEI$. Each triangle is a quarter of the rhombus.',
    teach: 'Watch the equation solve for $\\alpha\\triangle SHK$.',
    ask: 'What is α△SHK in terms of αSHEI?',
    answer: 'α△SHK = ¼ · αSHEI, dividing both sides of αSHEI = 4 · α△SHK by 4.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('r1', `${aSHK} = \\tfrac{1}{4} \\cdot \\alpha SHEI`, { key: [['\\alpha SHEI', '\\alpha SHEI'], ['\\alpha\\triangle SHK', '\\alpha\\triangle SHK']], runTime: 1.4 }));
    await ctx.play(S.q4.SHK.flash());
  });

  // ================================================================== your turn: △SHE and △SHI
  const SHE = [R.S, R.H, R.E], SHI = [R.S, R.H, R.I];
  const yourShift = (narrow) => (narrow ? { she: [0, -6.0], shi: [1.6, -10.2] } : { she: [-4.5, -4.6], shi: [5.5, -4] });
  const yourBox = (narrow) => { const d = yourShift(narrow); return join(RH_BOX, boxOf([...SH.shift(SHE, d.she), ...SH.shift(SHI, d.shi)], 0.6)); };
  beat('your-turn-setup', {
    learn: 'Now look at $\\triangle SHE$ and $\\triangle SHI$, cut from the same rhombus, one along each diagonal. SE is 6 units long; HI is 3.6.',
    teach: 'Watch the two triangles slide out.',
    ask: 'How are △SHE and △SHI cut from the rhombus?',
    answer: '△SHE is cut off by diagonal SE (the part above it); △SHI is cut off by diagonal HI (the part to its left).',
  }, async (ctx) => {
    ctx.say();
    const d = yourShift(ctx.narrow);
    await ctx.play(AnimGroup([S.eqs.clear(), ...Object.values(S.q4).map((r) => r.hide()), cam(ctx, yourBox(ctx.narrow), null, 1)]));
    const g = (S.gold = CH9.region(ctx.scene, SHE, { color: K.gold, fill: K.gold, fillOpacity: 0.3, width: 2.5, z: 15 }));
    const p = (S.pinkT = CH9.region(ctx.scene, SHI, { color: K.pink, fill: K.pink, fillOpacity: 0.3, width: 2.5, z: 15 }));
    await ctx.play(LaggedStart([g.show({ runTime: 0.7 }), p.show({ runTime: 0.7 })], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([g.moveTo(SH.shift(SHE, d.she), { runTime: 1.4 }), p.moveTo(SH.shift(SHI, d.shi), { runTime: 1.4 })]));
    const ls = ctx.narrow ? 15 : 16;
    const gp = () => g.pts(), pp = () => p.pts();
    S.copyLetters = [
      letter(ctx, 'S', () => gp()[0], 180, { size: ls }), letter(ctx, 'H', () => gp()[1], 90, { size: ls }), letter(ctx, 'E', () => gp()[2], 0, { size: ls }),
      letter(ctx, 'S', () => pp()[0], 180, { size: ls }), letter(ctx, 'H', () => pp()[1], 90, { size: ls }), letter(ctx, 'I', () => pp()[2], -90, { size: ls }),
    ];
    const ui = ctx.uiScale, se = (S.seBase = SH.shift(SHE, d.she)), hi = SH.shift(SHI, d.shi);
    S.len6 = new Label('6', { at: [(se[0][0] + se[2][0]) / 2, se[0][1]], dy: 16 * ui, size: ctx.narrow ? 16 : 18, color: K.text, z: 20 });
    S.len36 = new Label('3.6', { at: [hi[1][0], (hi[1][1] + hi[2][1]) / 2], dx: 22 * ui, size: ctx.narrow ? 16 : 18, color: K.text, z: 20 });
    await ctx.play(LaggedStart(S.copyLetters.map((l) => Write(l, { runTime: 0.3 })), { lagRatio: 0.15 }));
    await ctx.play(AnimGroup([Write(S.len6, { runTime: 0.6 }), Write(S.len36, { runTime: 0.6 })]));
  });

  const YOUR = [{ id: 'eq-cong', text: 'Equal areas, congruent' }, { id: 'eq-not', text: 'Equal areas, not congruent' }, { id: 'diff', text: 'Different areas' }];
  const YOUR_SAY = {
    'eq-not': 'Yes: equal areas, since each holds two of the four equal quarters. But not congruent: their third sides are $\\text{SE = 6}$ and $\\text{HI = 3.6}$.',
    'eq-cong': 'Equal areas, yes: two quarters each. But not congruent: the third sides differ, $\\text{SE = 6}$ and $\\text{HI = 3.6}$. Next: why that\'s allowed.',
    diff: 'The areas match: each triangle holds two of the four equal quarters. And they aren\'t congruent, since $\\text{SE = 6}$ but $\\text{HI = 3.6}$.',
  };
  beat('your-turn', {
    learn: 'Your turn. Do $\\triangle SHE$ and $\\triangle SHI$ have equal areas? Are they congruent?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Do △SHE and △SHI have equal areas? Are they congruent?',
    answer: 'Equal areas (each is two of the four equal quarters, half of SHEI), but not congruent (SE = 6, HI = 3.6).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, YOUR, { markWrong: true }));
    await ctx.play(cam(ctx, yourBox(ctx.narrow), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq-not' });
    tell(ctx, YOUR_SAY[g] || YOUR_SAY['eq-not'], 'Equal areas, not congruent.');
    await ctx.play(w.reveal('eq-not'));
    await ctx.wait(2);
  });

  beat('your-turn-why', {
    learn: 'A copy of $\\triangle SHI$ can\'t cover $\\triangle SHE$. So part (a) runs one way only: its converse is false, as equal areas don\'t make triangles congruent.',
    teach: 'Watch the copy of $\\triangle SHI$ fail to fit.',
    ask: 'Does "equal areas" imply "congruent"?',
    answer: 'No. Part (a)\'s converse is false: △SHE and △SHI have equal areas but are not congruent.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, yourBox(ctx.narrow), null, 0.8)]));
    // a copy of △SHI tries to land on △SHE: its S on E's apex H, its side SH along HS; the third side falls short; then a flip
    const G = S.gold.pts(), P = S.pinkT.pts();
    const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    const turn = ang(G[1], G[0]) - ang(P[0], P[1]);
    const tryC = (S.tryCopy = S.pinkT.copy({ fillOpacity: 0.25, z: 16 }));
    await ctx.play(tryC.show({ runTime: 0.4 }));
    await ctx.play(tryC.isometry({ about: P[0], turn, shift: [G[1][0] - P[0][0], G[1][1] - P[0][1]] }, { runTime: 2 }));
    await ctx.play(AnimGroup([Indicate(S.len6, { scale: 1.4, runTime: 0.8 }), Indicate(S.len36, { scale: 1.4, runTime: 0.8 })]));
    await ctx.play(tryC.isometry({ flip: [G[1], G[0]] }, { runTime: 1.4 }));
    await ctx.play(tryC.flash());
    // it still does not fit: the copy fades to a dashed outline, so the lengths under it stay readable
    // the 6 steps along its side SE, out from under the copy's last position
    const se = S.seBase, to6 = [se[0][0] + 0.8 * (se[2][0] - se[0][0]), se[0][1]];
    let from6 = null;
    const slide6 = new Anim({ runTime: 0.6 }, { begin: () => { from6 = S.len6.at.slice(); }, update: (a) => { S.len6.at = [from6[0] + (to6[0] - from6[0]) * a, from6[1] + (to6[1] - from6[1]) * a]; }, finish: () => { S.len6.at = to6.slice(); } });
    tryC.set({ dash: '6 5' });
    await ctx.play(AnimGroup([tryC.fill(null, { opacity: 0, runTime: 0.6 }), slide6]));
  });

  // ================================================================== confession and resolve
  beat('confess', {
    learn: 'I have to confess: my map cheated. Coasts and many borders curve, so most real states aren\'t polygonal regions at all.',
    teach: 'Compare the curved coast and ours.',
    ask: 'Why aren\'t most real states polygonal regions?',
    answer: 'Its coasts and some borders curve; a polygonal region has only straight sides.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const mp = buildMap(ctx), m = mp.m;
    camNow(ctx, m.frame);
    await ctx.play(LaggedStart([Create(mp.lower, { runTime: 1.2 }), FadeIn([mp.alaska, ...mp.hawaii], { runTime: 0.6 })], { lagRatio: 0.5 }));
    const curve = SH.smooth(m.floridaFine, 8);
    const fb = boxOf([...m.floridaFine, ...m.lower48.slice(SH.FLORIDA_RANGE[0], SH.FLORIDA_RANGE[1] + 1)], 0.5);
    const asp = ctx.narrow ? 0.9 : 1.6, cx = (fb[0] + fb[2]) / 2, cy = (fb[1] + fb[3]) / 2, hh = Math.max(fb[3] - fb[1], (fb[2] - fb[0]) / asp) / 2;
    S.flBox = [cx - hh * asp, cy - hh, cx + hh * asp, cy + hh];
    S.curve = Poly(curve, { stroke: K.text, width: 2.5, z: 12, join: 'round' });
    // Alaska and Hawaii step aside so nothing else sits in the zoomed view
    await ctx.play(AnimGroup([cam(ctx, S.flBox, null, 1.6), FadeOut([mp.alaska, ...mp.hawaii], { runTime: 0.6 })]));
    // our straight-sided coast turns gray and dashed; the curved coast draws on in white beside it
    await ctx.play(new Anim({ runTime: 0.6 }, { update: (a) => { mp.lower.style.stroke = E.lerpColor(K.text, K.muted, a); }, finish: () => { mp.lower.style.stroke = K.muted; mp.lower.style.dash = '6 5'; } }));
    await ctx.play(Create(S.curve, { runTime: 1.8 }));
  });

  beat('resolve', {
    learn: 'Still, a state\'s size is its area: trace it with short straight sides, cut it into triangles and add. The sum comes very close to its area.',
    teach: 'Watch Utah split into triangles.',
    ask: 'How can we find the area of a state?',
    answer: 'Trace it with short straight sides, cut that polygon into triangular regions, and add their areas: the sum comes very close to the state\'s area. Utah, with straight borders, is the easy case.',
  }, async (ctx) => {
    ctx.say();
    const m = S.map.m;
    const ut = (S.utah = CH9.region(ctx.scene, m.utah, { color: K.text, fill: K.teal, fillOpacity: 0.35, width: 2, z: 14 }));
    await ctx.play(AnimGroup([cam(ctx, m.frame, null, 1.2), FadeOut(S.curve, { runTime: 0.6 }), FadeIn([S.map.alaska, ...S.map.hawaii], { runTime: 0.8 })]));
    await ctx.play(ut.show({ runTime: 0.8 }));
    const tris = SH.fan(SH.UTAH, 0);
    S.utahFill = tris.map(() => 0);
    const ro = (S.uro = CH9.readout(ctx.scene, [
      { id: 'u0', tex: '', color: K.teal, text: false, value: () => SH.area(tris[0]) * S.utahFill[0], bar: { max: 27 }, name: '\\alpha\\,\\text{Utah}' },
      { id: 'u1', tex: '', color: K.lav, text: false, value: () => SH.area(tris[1]) * S.utahFill[1], bar: true, stack: 'u0' },
      { id: 'u2', tex: '', color: K.teal, text: false, value: () => SH.area(tris[2]) * S.utahFill[2], bar: true, stack: 'u0' },
      { id: 'u3', tex: '', color: K.lav, text: false, value: () => SH.area(tris[3]) * S.utahFill[3], bar: true, stack: 'u0' },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    const big = boxOf(SH.UTAH, 0.6);
    await ctx.play(AnimGroup([
      FadeOut([S.map.lower, S.map.alaska, ...S.map.hawaii].filter(hasKid), { runTime: 1 }),
      ut.moveTo(SH.UTAH, { runTime: 1.8 }), ut.fill(null, { opacity: 0, runTime: 1.8 }),
      cam(ctx, big, ro.inset(), 1.8),
    ]));
    await ctx.play(ro.show());
    S.utahCuts = [2, 3, 4].map((i) => Line(SH.UTAH[0], SH.UTAH[i], { stroke: K.muted, width: 2, z: 9 }));
    await ctx.play(LaggedStart(S.utahCuts.map((l) => Create(l, { runTime: 0.6 })), { lagRatio: 0.5 }));
    S.utahTris = tris.map((t, i) => CH9.region(ctx.scene, t, { color: K.muted, width: 0, fill: i % 2 ? K.lav : K.teal, fillOpacity: 0.4, z: 6 }));
    for (let i = 0; i < tris.length; i++) {
      const grow = new Anim({ runTime: 0.7 }, { update: (a) => { S.utahFill[i] = a; }, finish: () => { S.utahFill[i] = 1; } });
      await ctx.play(AnimGroup([S.utahTris[i].show({ runTime: 0.7 }), grow]));
    }
    await ctx.play(ro.flash('u0'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A polygonal region is made of a finite number of triangular regions that don\'t overlap.',
    'The Area Postulate: (a) congruent triangles have triangular regions of equal area; (b) the area of a whole is the sum of the areas of its pieces.',
    'Part (a) runs one way only: equal areas don\'t make two triangles congruent.',
  ];
  beat('takeaway', {
    learn: 'Keep these three: regions are built from triangles, area obeys the two parts of the Area Postulate, and part (a) runs one way only.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'What a polygonal region is; the Area Postulate, parts (a) and (b); and that equal areas do not make triangles congruent.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = 14 * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: how the area of a rectangle comes from two lengths, and how many squares it takes to cover a basketball court.',
    teach: 'Next: Squares and Rectangles',
    ask: 'How might two lengths give the area of a rectangle?',
    answer: 'The next lesson counts the squares that cover a rectangle and takes base times altitude as its area.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const u = 0.3, W0 = 28 * u, H0 = 15 * u, x0 = -W0 / 2, y0 = -H0 / 2;
    camNow(ctx, [x0 - 0.5, y0 - 0.5, x0 + W0 + 0.5, y0 + H0 + 0.5]);
    const court = [
      outline([[x0, y0], [x0 + W0, y0], [x0 + W0, y0 + H0], [x0, y0 + H0]], { stroke: K.text, z: 12 }),
      Line([0, y0], [0, y0 + H0], { stroke: K.text, width: 2, z: 12 }),
      Poly(Array.from({ length: 41 }, (_, i) => [2 * u * Math.cos(i * Math.PI / 20), 2 * u * Math.sin(i * Math.PI / 20)]), { stroke: K.text, width: 2, z: 12 }),
      outline([[x0, -2 * u], [x0 + 6.3 * u, -2 * u], [x0 + 6.3 * u, 2 * u], [x0, 2 * u]], { stroke: K.text, z: 12 }),
      outline([[x0 + W0, -2 * u], [x0 + W0 - 6.3 * u, -2 * u], [x0 + W0 - 6.3 * u, 2 * u], [x0 + W0, 2 * u]], { stroke: K.text, z: 12 }),
    ];
    const g = (S.grid = CH9.grid(ctx.scene, [x0, y0], [u, 0], [0, u], 28, 15, { color: K.muted, width: 0.8, z: 3 }));
    await ctx.play(LaggedStart(court.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }));
    await ctx.play(g.showLines({ runTime: 1.5 }));
  });

  root.LESSON = { title: 'Polygonal Regions and Area', beats, tint: TINT };
})(window);
