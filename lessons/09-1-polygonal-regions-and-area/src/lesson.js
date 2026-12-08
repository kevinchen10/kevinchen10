// "Polygonal Regions and Area": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every shape is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (map) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: teal the region whose area is being found (the first triangle, triangle ABC, Hawaii);
// lavender a second piece (triangle ADC, the copy, Alaska); gold triangle SUL and pink triangle TAN in the your-turn; white
// outlines, letters and ABCD; gray cut lines and diagonals. The learner's guess yellow, the truth blue; green and red only mean
// right and wrong. No area carries a number in this lesson: the bars have no scale.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim } = E;
  const SH = root.SHAPES;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', lav: '#C08CE8', gold: '#F0AC5F', pink: '#EE8FC6' };
  // Colors in the words: each region named in a caption or direction takes the color it has on screen (inside $...$ TeX).
  // Letters and ABCD are white on screen, so they stay white in the words.
  const TINT = [
    ['\\triangle ABC', K.teal, 'tex'], ['\\alpha\\triangle ABC', K.teal, 'tex'],
    ['\\triangle ADC', K.lav, 'tex'], ['\\alpha\\triangle ADC', K.lav, 'tex'],
    ['\\triangle SUL', K.gold, 'tex'], ['\\alpha\\triangle SUL', K.gold, 'tex'],
    ['\\triangle TAN', K.pink, 'tex'], ['\\alpha\\triangle TAN', K.pink, 'tex'],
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
  const aABC = col(K.teal, '\\alpha\\triangle ABC'), aADC = col(K.lav, '\\alpha\\triangle ADC');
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
    learn: 'The aim: states closer in population and in size. People can be counted, but what number tells how big a state like Alaska or Hawaii is?',
    teach: 'Keep this question for the end.',
    ask: 'What number could measure the size of a state?',
    answer: 'Not answered yet: the lesson builds that number, called area, and comes back to the states at the end.',
  }, async (ctx) => {
    ctx.tint([['Alaska', K.lav, 'text'], ['Hawaii', K.teal, 'text']]);
    ctx.say();
    const m = S.map.m;
    await ctx.play(AnimGroup([S.mapEqs.clear(), FadeOut(S.mapNums.filter(hasKid), { runTime: 0.5 })]));
    await ctx.play(cam(ctx, m.frame, null, 0.6));
    const ak = (S.akMap = CH9.region(ctx.scene, m.alaska, { color: K.lav, fill: K.lav, fillOpacity: 0.35, width: 2, z: 12 }));
    const hi = (S.hiMap = m.hawaii.map((isl) => CH9.region(ctx.scene, isl, { color: K.teal, fill: K.teal, fillOpacity: 0.35, width: 1.5, z: 12 })));
    const ca = ak.centroid(), ch = SH.centroid(m.hawaii.flat());
    S.q = new Label('?', { at: [(ca[0] + ch[0]) / 2, (ca[1] + ch[1]) / 2 + 0.4], size: ctx.narrow ? 24 : 30, color: K.muted, z: 20 });
    await ctx.play(LaggedStart([ak.show(), AnimGroup(hi.map((r) => r.show()))], { lagRatio: 0.5 }));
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

  // ================================================================== what area must do
  const HEX = SH.hexagon(2);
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
    learn: 'In ABCD, AB = AD and CB = CD, and AC is a side of both halves. So diagonal AC cuts it into congruent $\\triangle ABC$ and $\\triangle ADC$ (S.S.S.).',
    teach: 'Watch the equal sides get their marks.',
    ask: 'Why does diagonal AC cut ABCD into two congruent triangles?',
    answer: 'AB = AD (one mark), CB = CD (two marks), and AC is a side of both: △ABC ≅ △ADC by S.S.S.',
  }, async (ctx) => {
    ctx.say();
    const k = S.k;
    await fadeAway(ctx, [S.aQuad, S.aTri], 0.5);
    await ctx.play(LaggedStart(k.ticks.map((t) => t.show()), { lagRatio: 0.4 }));
    await ctx.play(k.adc.show({ runTime: 1 }));
  });

  beat('kite-equal', {
    learn: 'Part (a) of the Area Postulate: congruent triangles have regions of equal area. So $\\alpha\\triangle ABC = \\alpha\\triangle ADC$.',
    teach: 'Watch the first line appear.',
    ask: 'What does part (a) of the Area Postulate give here?',
    answer: 'α△ABC = α△ADC, because △ABC ≅ △ADC.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, KITE_BOX, eq.inset(), 0.8));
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

  // ================================================================== your turn: △SUL and △TAN (equal areas)
  const YT_K = (narrow) => (narrow ? SH.SUL_TAN.narrow : SH.SUL_TAN.wide);
  const ytBox = (narrow) => { const y = YT_K(narrow); return boxOf([y.S, y.U, y.L, y.T, y.A, y.N], 0.9); };
  const YOUR = [{ id: 'yes', text: 'Yes: equal areas make them congruent' }, { id: 'no', text: 'No, they are not congruent' }, { id: 'angles', text: 'Can\'t tell without the angles' }];
  const YOUR_SAY = {
    no: 'Right: not congruent. $\\text{TN = 8}$ is longer than every side of $\\triangle SUL$, so no copy of $\\triangle SUL$ can cover $\\triangle TAN$.',
    yes: 'Tempting, but part (a) says only that congruent triangles have equal areas, not the reverse. And $\\text{TN = 8}$ is longer than every side of $\\triangle SUL$.',
    angles: 'No angles needed: $\\text{TN = 8}$ is longer than every side of $\\triangle SUL$, so the two triangles can\'t be congruent.',
  };
  beat('your-turn', {
    learn: 'Your turn. $\\triangle SUL$ and $\\triangle TAN$ have equal areas, as the bars show. Are they congruent? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: '△SUL and △TAN have equal areas. Are they congruent?',
    answer: 'No: TN = 8 is longer than every side of △SUL (5, 4.3 and 5.3), so they are not congruent, although their areas are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const y = YT_K(ctx.narrow), sul = [y.S, y.U, y.L], tan = [y.T, y.A, y.N];
    const g = (S.sul = CH9.region(ctx.scene, sul, { color: K.gold, fill: K.gold, fillOpacity: 0.3, width: 2.5, z: 15 }));
    const p = (S.tan = CH9.region(ctx.scene, tan, { color: K.pink, fill: K.pink, fillOpacity: 0.3, width: 2.5, z: 15 }));
    const ro = (S.yro = CH9.readout(ctx.scene, [
      { id: 'sul', tex: '\\alpha\\triangle SUL', color: K.gold, text: false, value: () => SH.area(sul), bar: { max: 12 } },
      { id: 'tan', tex: '\\alpha\\triangle TAN', color: K.pink, text: false, value: () => SH.area(tan), bar: { max: 12 } },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    const w = (S.opts = options(ctx, YOUR, { markWrong: true }));
    camNow(ctx, ytBox(ctx.narrow), ins(ro.inset(), { bottom: w.inset().bottom }));
    const ls = ctx.narrow ? 15 : 17;
    S.ytLetters = [
      letter(ctx, 'S', y.S, 210, { size: ls }), letter(ctx, 'U', y.U, 90, { size: ls }), letter(ctx, 'L', y.L, -30, { size: ls }),
      letter(ctx, 'T', y.T, 210, { size: ls }), letter(ctx, 'A', y.A, 90, { size: ls }), letter(ctx, 'N', y.N, -30, { size: ls }),
    ];
    // the side lengths (our measurements): all three of △SUL, and the long side TN of △TAN
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ui = ctx.uiScale, lz = ctx.narrow ? 14 : 16;
    S.ytLens = [
      new Label('5', { at: mid(y.S, y.L), dy: 16 * ui, size: lz, color: K.text, z: 20 }),
      new Label('4.3', { at: mid(y.S, y.U), dx: -20 * ui, size: lz, color: K.text, z: 20 }),
      new Label('5.3', { at: mid(y.U, y.L), dx: 22 * ui, dy: -6 * ui, size: lz, color: K.text, z: 20 }),
      new Label('8', { at: mid(y.T, y.N), dy: 16 * ui, size: lz, color: K.text, z: 20 }),
    ];
    await ctx.play(LaggedStart([g.show({ runTime: 0.7 }), p.show({ runTime: 0.7 })], { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(S.ytLetters.map((l) => Write(l, { runTime: 0.3 })), { lagRatio: 0.15 }));
    await ctx.play(AnimGroup(S.ytLens.map((l) => Write(l, { runTime: 0.6 }))));
    await ctx.play(ro.show());
    await ctx.play(w.show());
    const ans = await ctx.ask(w, { default: 'no' });
    tell(ctx, YOUR_SAY[ans] || YOUR_SAY.no, 'Equal areas, not congruent.');
    await ctx.play(w.reveal('no'));
    await ctx.wait(2);
  });

  beat('your-turn-why', {
    learn: 'A copy of $\\triangle SUL$ slid onto $\\triangle TAN$ can\'t cover it. Equal areas don\'t make triangles congruent: part (a) runs one way only.',
    teach: 'Watch the copy of $\\triangle SUL$ fail to fit.',
    ask: 'If two triangular regions have equal areas, must the triangles be congruent?',
    answer: 'No. △SUL and △TAN have equal areas but are not congruent: part (a) of the Area Postulate has a false converse.',
  }, async (ctx) => {
    ctx.say();
    const y = YT_K(ctx.narrow);
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, ytBox(ctx.narrow), S.yro.inset(), 0.8)]));
    S.opts = null;
    // a copy of △SUL slides so that S lands on T, SL along TN: L falls 3 short of N, and U pokes out above
    const tryC = (S.tryCopy = S.sul.copy({ fillOpacity: 0.25, z: 16 }));
    await ctx.play(tryC.show({ runTime: 0.4 }));
    await ctx.play(tryC.moveTo(SH.shift([y.S, y.U, y.L], [y.T[0] - y.S[0], y.T[1] - y.S[1]]), { runTime: 2 }));
    await ctx.play(AnimGroup([tryC.flash(), Indicate(S.ytLens[3], { scale: 1.4, runTime: 0.8 })]));
    tryC.set({ dash: '6 5' });
    await ctx.play(tryC.fill(null, { opacity: 0, runTime: 0.6 }));
  });

  // ================================================================== resolve: back to the states
  beat('resolve', {
    learn: 'Back to the states: a state\'s size is its area. Traced with straight sides, Hawaii\'s islands cut into triangles, and their areas add up.',
    teach: 'Watch Hawaii split into triangles.',
    ask: 'How can we find the area of a state?',
    answer: 'Trace it with short straight sides, cut that polygonal region into triangular regions, and add their areas (part (b)): the sum comes very close to the state\'s area. Hawaii, the one state the plan keeps, is five islands, each cut here into two triangles.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const mp = buildMap(ctx), m = mp.m;
    camNow(ctx, m.frame);
    await ctx.play(LaggedStart([Create(mp.lower, { runTime: 1.2 }), FadeIn([mp.alaska, ...mp.hawaii], { runTime: 0.6 })], { lagRatio: 0.5 }));
    const isl = (S.islands = m.hawaii.map((p) => CH9.region(ctx.scene, p, { color: K.text, fill: K.teal, fillOpacity: 0.35, width: 2, z: 14 })));
    await ctx.play(AnimGroup(isl.map((r) => r.show({ runTime: 0.8 }))));
    const big = SH.hawaiiBig(ctx.narrow);
    const tris = big.flatMap((p) => SH.fan(p, 0));
    const total = tris.reduce((a, t) => a + SH.area(t), 0);
    S.hiFill = tris.map(() => 0);
    const ro = (S.hro = CH9.readout(ctx.scene, tris.map((t, i) => Object.assign(
      { id: `h${i}`, tex: '', color: i % 2 ? K.lav : K.teal, text: false, value: () => SH.area(t) * S.hiFill[i] },
      i === 0 ? { bar: { max: total * 1.15 }, name: '\\alpha\\,\\text{Hawaii}' } : { bar: true, stack: 'h0' },
    )), ctx.narrow ? { place: 'top' } : { place: 'right' }));
    await ctx.play(AnimGroup([
      FadeOut([mp.lower, mp.alaska, ...mp.hawaii].filter(hasKid), { runTime: 1 }),
      ...isl.map((r, i) => r.moveTo(big[i], { runTime: 1.8 })), ...isl.map((r) => r.fill(null, { opacity: 0, runTime: 1.8 })),
      cam(ctx, boxOf(big.flat(), 0.6), ro.inset(), 1.8),
    ]));
    await ctx.play(ro.show());
    S.hiCuts = big.map((p) => Line(p[0], p[2], { stroke: K.muted, width: 2, z: 9 }));
    await ctx.play(LaggedStart(S.hiCuts.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.3 }));
    S.hiTris = tris.map((t, i) => CH9.region(ctx.scene, t, { color: K.muted, width: 0, fill: i % 2 ? K.lav : K.teal, fillOpacity: 0.4, z: 6 }));
    for (let i = 0; i < tris.length; i++) {
      const grow = new Anim({ runTime: 0.35 }, { update: (a) => { S.hiFill[i] = a; }, finish: () => { S.hiFill[i] = 1; } });
      await ctx.play(AnimGroup([S.hiTris[i].show({ runTime: 0.35 }), grow]));
    }
    await ctx.play(ro.flash('h0'));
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
