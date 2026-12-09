// "Rays and Angles": the opening quote, then 34 beats, written for someone meeting rays and angles for the first time:
// every object is drawn before it is named or asked about, each new word gets its own beat after the picture, and a
// takeaway lists what to keep. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built
// from them. S holds what later beats reuse; the first real beat (earth-moon) resets it, so replaying the beats up to any
// step always rebuilds the same picture.
// Colors: ray AB gold, ray BA pink, angle CAT and its vertical partner EAR teal, angle TAE and RAC periwinkle,
// the new words lavender; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a name is tinted only while its figure is drawn in
// that color, and never more than three tinted words in one caption.
// Before a figure gets an extra piece, a beat poses the need as a question: which points belong to a ray (then the test
// points P, Q, R), and how the white beam could become a ray too (then it runs on past C). The learner drags a point X
// along line AB and watches which betweenness holds and whether X is on the ray, before the definition is stated.
// Names that are rewritten move their letters (TransformMatchingTex): BAC becomes CAB with the vertex still in the middle,
// CAB shrinks to A, and the question mark over "=" gives way to "≠" between rays AB and BA.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, MoveAlong, ShowPassingFlash, TransformMatchingTex, tween } = E;
  const { K } = FIG;
  const { A, C, TAN } = RAYS;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    B: [['B', K.ab, 'text']],
    ab: [['AB', K.ab]],
    ba: [['BA', K.ba]],
    ray: [['ray', K.word, 'text']],
    angle: [['angle', K.word, 'text']],
    parts: [['sides', K.word, 'text'], ['vertex', K.word, 'text']],
    straight: [['straight angle', K.word, 'text']],
    opp: [['opposite rays', K.word, 'text']],
    cat: [['CAT', K.cat]],
    ear: [['EAR', K.cat]],
    tae: [['TAE', K.tae], ['RAC', K.tae]],
    lin: [['linear pair', K.word, 'text']],
    vert: [['vertical angles', K.word, 'text']],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([q]) => q));
    ctx.tint([...ALLT.filter(([q]) => !keep.has(q)).map(([q]) => [q, null]), ...on]);
  }

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; S.off = { v: 0 }; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const hasKid = (m) => m && m.scene;
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const topY = (ctx, k = 0) => ctx.insets.top + (18 + k) * ctx.uiScale;
  const view = (ctx, box, ins, now, o = {}) => {
    const opts = Object.assign({ insets: ins || undefined, pad: ctx.narrow ? 12 : 18 }, o);
    return now ? ctx.frameNow(box, opts) : ctx.frame(box, opts);
  };

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function clearDyn(ctx, runTime = 0.5, extra = []) {
    const list = [...S.dyn.splice(0).filter(hasKid), ...extra.filter(hasKid)];
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a row of KaTeX labels centered on the stage, wrapped into lines when too wide; returns the labels and the row's height in px
  function row(ctx, texts, y, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? (ctx.narrow ? 18 : 22), gap = (o.gap ?? 24) * ui, maxW = stageW(ctx), cx = centerX(ctx);
    const colors = o.colors || [];
    const ws = texts.map((t) => W.measure(t, { tex: true, size: size * ui }).w);
    const lines = [];
    let cur = [], cw = 0;
    texts.forEach((t, i) => {
      if (cur.length && cw + gap + ws[i] > maxW) { lines.push(cur); cur = []; cw = 0; }
      cw += (cur.length ? gap : 0) + ws[i];
      cur.push(i);
    });
    lines.push(cur);
    const lh = size * ui * 1.45, labels = [];
    lines.forEach((ln, li) => {
      const total = ln.reduce((s, i) => s + ws[i], 0) + gap * (ln.length - 1);
      let x = cx - total / 2;
      for (const i of ln) { labels[i] = M(texts[i], [x + ws[i] / 2, y + li * lh], { size, color: colors[i] || K.text }); x += ws[i] + gap; }
    });
    return { labels, height: lines.length * lh };
  }
  const MOONBOX = [-9.5, -3, 11, 4.5];
  // on a phone the Earth and the Moon fill the width, so the letters and the distance have room
  const moonBox = (ctx) => (ctx.narrow ? [-9.3, -2.4, 5.3, 2.6] : MOONBOX);
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const along = (p, deg, d) => AN.polar(p, d, deg);
  // distance along heading h from A to where the beam meets the Moon, or undefined when it misses
  const hitDist = (h) => {
    const t = h * Math.PI / 180, d = RAYS.MOON.c[0] - A[0], perp = d * Math.sin(t), proj = d * Math.cos(t);
    return Math.abs(perp) >= RAYS.MOON.r ? undefined : proj - Math.sqrt(RAYS.MOON.r * RAYS.MOON.r - perp * perp);
  };

  // The Earth and the Moon, the laser A and the mirror C, with their letters. Everything fades in.
  async function moonScene(ctx, { names = true, words = false } = {}) {
    view(ctx, moonBox(ctx), null, true);
    const art = (S.art = FIG.moonArt());
    S.dA = FIG.dot(A); S.dC = FIG.dot(C);
    S.nA = FIG.tag(ctx, A, 'A', { dx: 16, dy: -22 });
    S.nC = FIG.tag(ctx, C, 'C', { dx: -16, dy: 24 });
    const wsz = ctx.narrow ? 13 : 15, wdy = 20 * ctx.uiScale;
    S.wEarth = Text('Earth', { at: [-7, -2], dx: (ctx.narrow ? -10 : 0) * ctx.uiScale, dy: wdy, size: wsz, color: K.muted, z: 5 });
    S.wMoon = Text('Moon', { at: [3, -2], dx: (ctx.narrow ? 10 : 0) * ctx.uiScale, dy: wdy, size: wsz, color: K.muted, z: 5 });
    if (words) {
      S.wLaser = Text('laser', { at: A, dx: (ctx.narrow ? 8 : -32) * ctx.uiScale, dy: (ctx.narrow ? 30 : -24) * ctx.uiScale, size: wsz, color: K.muted, z: 5 });
      S.wMirror = Text('mirror', { at: C, dx: (ctx.narrow ? -26 : -34) * ctx.uiScale, dy: -24 * ctx.uiScale, size: wsz, color: K.muted, z: 5 });
    }
    // on a phone the note sits under the distance, clear of the Moon
    S.note = ctx.narrow ? Text('not to scale', { at: mid(A, C), dy: 86 * ctx.uiScale, size: 12, color: K.muted, z: 5 })
      : Text('not to scale', { at: [0.5, -2.7], size: 13, color: K.muted, z: 5 });
    await ctx.play(LaggedStart([
      AnimGroup([Create(art.earth, { runTime: 1.1 }), ...art.coast.map((m) => Create(m, { runTime: 1.1 }))]),
      AnimGroup([Create(art.moon, { runTime: 1.1 }), ...art.craters.map((m) => Create(m, { runTime: 1.1 }))]),
      AnimGroup([Create(art.mirror, { runTime: 0.6 }), Create(art.tube, { runTime: 0.6 })]),
    ], { lagRatio: 0.35 }));
    await ctx.play(AnimGroup([FadeIn(S.dA, { runTime: 0.4 }), FadeIn(S.dC, { runTime: 0.4 }), Write(S.note, { runTime: 0.8 }), Write(S.wEarth, { runTime: 0.6 }), Write(S.wMoon, { runTime: 0.6 }), ...(words ? [Write(S.wLaser, { runTime: 0.6 }), Write(S.wMirror, { runTime: 0.6 })] : []), ...(names ? [Write(S.nA, { runTime: 0.5 }), Write(S.nC, { runTime: 0.5 })] : [])]));
  }

  // ================================================================== earth-moon
  beat('earth-moon', {
    learn: 'Astronauts left a mirror on the Moon in 1969. We bounce a laser off it and time the round trip. That gives the distance.',
    teach: 'A laser from the Earth to the Moon.',
    ask: 'Why does the beam come back to the Earth?',
    answer: 'It bounces off the mirror the astronauts left on the Moon. Timing the trip there and back gives the distance.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    await moonScene(ctx, { names: false, words: true });
    const pulse = new Dot(A, { r: 5, style: { fill: K.text, stroke: 'none' }, z: 20 });
    await ctx.play(MoveAlong(pulse, [A, C, A, C, A], { runTime: 2.8 }));
    S.seg = Line(A, C, { stroke: K.text, width: 3, z: 12 });
    S.miles = Text('about 240,000 miles', { at: mid(A, C), dy: (ctx.narrow ? 62 : 38) * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 25 });
    await ctx.play(AnimGroup([Create(S.seg, { runTime: 0.7 }), FadeOut(pulse, { runTime: 0.4 })]));
    await ctx.play(Write(S.miles, { runTime: 1 }));
  });

  // ================================================================== segment
  beat('segment', {
    learn: 'Call the laser A and the mirror C. The beam between them is a *segment*: two endpoints, A and C, and every point between.',
    teach: 'The beam to the mirror: segment AC.',
    ask: 'The beam runs from the laser to the mirror. What figure from the last chapter is it?',
    answer: 'A line segment, segment AC, with its endpoints at the laser A and the mirror C.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(AnimGroup([Write(S.nA, { runTime: 0.6 }), Indicate(S.dA, { scale: 1.8, runTime: 0.8 })]));
    await ctx.play(AnimGroup([Write(S.nC, { runTime: 0.6 }), Indicate(S.dC, { scale: 1.8, runTime: 0.8 })]));
    await ctx.play(ShowPassingFlash(S.seg, { color: K.text, runTime: 1.2 }));
  });

  // ================================================================== swing
  beat('swing', {
    learn: 'What if a beam misses the mirror? A second beam turns up from the laser until it just touches the Moon’s edge. Call that point B.',
    teach: 'A second beam just grazes the Moon at B.',
    ask: 'Where does the turned beam touch the Moon?',
    answer: 'Only at B, on the Moon’s top edge. A little more turn and it would miss the Moon altogether.',
  }, async (ctx) => {
    tints(ctx, TT.B);
    ctx.say();
    // A and C have named the laser and the mirror since the segment step; the gold beam would cut through "mirror"
    await ctx.play(FadeOut([S.wLaser, S.wMirror].filter(hasKid), { runTime: 0.5 }));
    S.h = { deg: 0 };
    S.ext = TAN.len;
    S.ab = FIG.ray(ctx.scene, A, () => S.h.deg, { color: K.ab, width: 3, z: 11, reach: () => (S.h.deg < TAN.deg - 1e-6 ? hitDist(S.h.deg) : S.ext) });
    ctx.scene.add(S.ab.line);
    await ctx.play(tween(S.h, { deg: TAN.deg }, { runTime: 3 }));
    S.dB = FIG.dot(TAN.point, { color: K.ab });
    S.nB = FIG.tag(ctx, TAN.point, 'B', { dy: -22, dx: -8, color: K.ab });
    await ctx.play(AnimGroup([FadeIn(S.dB, { runTime: 0.4 }), Write(S.nB, { runTime: 0.4 }), Indicate(S.dB, { scale: 1.8, runTime: 0.8 })]));
  });

  // ================================================================== miss
  const MISS = [{ id: 'moon', text: 'At the Moon' }, { id: 'far', text: 'Somewhere far beyond' }, { id: 'never', text: 'It never ends' }];
  beat('miss', {
    learn: 'Past B, the gold beam runs off the screen. In our picture, where does it end? Tap one of the three answers, then the right arrow.',
    teach: 'Tap where the beam ends, then the arrow.',
    ask: 'How is the beam that misses different from the beam that hits the mirror?',
    answer: 'The beam to the mirror is a segment, with two endpoints. The beam that misses has one endpoint and goes on forever in one direction: a ray.',
  }, async (ctx) => {
    tints(ctx, TT.B);
    ctx.say();
    const w = (S.opts = options(ctx, MISS.map((m) => Object.assign({}, m)), { markWrong: true }));
    const ins = w.inset();
    // on a phone the tip is just past the Moon, so the "?" goes above the beam, off the craters
    S.q = new Label('?', { at: () => S.ab.tip(), dx: (ctx.narrow ? -8 : -16) * ctx.uiScale, dy: (ctx.narrow ? -20 : 22) * ctx.uiScale, size: 22, color: K.muted, z: 25 });
    await ctx.play(AnimGroup([view(ctx, moonBox(ctx), ins), w.show(), tween(S, { ext: 80 }, { runTime: 1.4 })]));
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
    const g = await ctx.ask(w, { default: 'never' });
    ctx.say(g === 'never' ? 'Right: in our picture it starts at the laser and goes on forever in one direction. Nothing stops it.'
      : 'Not quite. In our picture nothing stops it: it starts at the laser and goes on past the Moon forever, in one direction.', 'The beam that missed never ends.');
    await ctx.play(w.reveal('never'));
    const mb = moonBox(ctx), c0 = mid([mb[0], mb[1]], [mb[2], mb[3]]), hw = (mb[2] - mb[0]) / 2, hh = (mb[3] - mb[1]) / 2;
    const box = (f) => [c0[0] - hw * f, c0[1] - hh * f, c0[0] + hw * f, c0[1] + hh * f];
    S.ins = ins; S.box = box;
    await ctx.play(AnimGroup([FadeOut([S.q, S.miles, S.note, S.nC, S.nA, S.wEarth, S.wMoon, S.wLaser, S.wMirror].filter(hasKid), { runTime: 0.6 }), view(ctx, box(2), ins, false, { runTime: 1.5 })]));
    await ctx.play(view(ctx, box(3.5), ins, false, { runTime: 1 }));
    await ctx.play(view(ctx, box(ctx.narrow ? 4.5 : 6), ins, false, { runTime: 0.6 }));
  });

  // ================================================================== ray
  beat('ray', {
    learn: 'A beam like this is a *ray*: one endpoint, here A, then on forever one way. The arrowhead shows the way it keeps going.',
    teach: 'The beam that missed is a ray.',
    ask: 'How many endpoints does a segment have? A ray? A line?',
    answer: 'A segment has two, a ray one, a line none. The arrowhead on a ray marks the end that goes on forever.',
  }, async (ctx) => {
    tints(ctx, TT.ray);
    ctx.say();
    S.word = Text('ray', { at: () => { const t = S.ab.tip(); return [A[0] + (t[0] - A[0]) * 0.55, A[1] + (t[1] - A[1]) * 0.55]; }, dy: -28 * ctx.uiScale, size: ctx.narrow ? 20 : 24, color: K.word, z: 25 });
    // the letter A faded with the zoom; the caption names it, so it comes back above the tiny Earth
    S.nA2 = FIG.tag(ctx, A, 'A', { dx: -10, dy: -24 });
    await ctx.play(AnimGroup([S.opts.hide(), FadeIn(S.ab.head, { runTime: 0.8 }), Write(S.word, { runTime: 0.8 }), Write(S.nA2, { runTime: 0.6 }), Indicate(S.dA, { scale: 1.8, runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(Indicate(S.ab.head, { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== flat: the whole line through A and B
  const LINEBOX = [-9, -1.6, 9, 1.6];
  const lineBox = (ctx) => (ctx.narrow ? [-9.9, -1.6, 7.4, 1.6] : LINEBOX);
  const PTS = { P: [-7, 0], A: [-4, 0], Q: [-1, 0], B: [2, 0], R: [5, 0] };
  beat('flat', {
    learn: 'Which points are on the ray from A through B? No picture shows them all. Here is its line, laid flat: where can a point sit?',
    teach: 'Where else can a point of line AB sit?',
    ask: 'Compared with A and B, where can another point of line AB sit?',
    answer: 'In one of three places: on the far side of A, between A and B, or beyond B. (A line has no endpoint, so it has arrows at both ends.)',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    view(ctx, lineBox(ctx), null, true);
    S.ln = FIG.line(ctx.scene, 0);
    S.D = {}; S.N = {};
    for (const id of Object.keys(PTS)) {
      const idle = id === 'P' || id === 'Q' || id === 'R';
      // B is white like A: on this picture gold belongs to ray AB alone
      const col = idle ? K.muted : K.text;
      S.D[id] = FIG.dot(PTS[id], { color: col });
      S.N[id] = FIG.tag(ctx, PTS[id], id, { dy: -24, color: col });
    }
    await ctx.play(Create(S.ln.line, { runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(S.ln.heads, { runTime: 0.6 }), LaggedStart(['A', 'B'].map((id) => AnimGroup([FadeIn(S.D[id], { runTime: 0.4 }), Write(S.N[id], { runTime: 0.4 })])), { lagRatio: 0.4 })]));
    // the pause: the line runs off both ways, past A and past B, with room for points everywhere
    await ctx.play(AnimGroup(S.ln.heads.map((h) => Indicate(h, { scale: 1.6, runTime: 0.9 }))));
  });

  // ================================================================== test-points: one point in each of the three places
  beat('test-points', {
    learn: 'Three places: on the far side of A, between A and B, or beyond B. Here is a test point in each: P, Q and R.',
    teach: 'Test points P, Q and R: one in each place.',
    ask: 'Where do P, Q and R sit compared with A and B?',
    answer: 'P is on the far side of A, away from B. Q is between A and B. R is beyond B.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    for (const id of ['P', 'Q', 'R']) {
      await ctx.play(AnimGroup([FadeIn(S.D[id], { runTime: 0.4 }), Write(S.N[id], { runTime: 0.4 })]));
      await ctx.play(Indicate(S.D[id], { scale: 1.8, runTime: 0.6 }));
    }
  });

  // ================================================================== off-ray
  beat('off-ray', {
    learn: 'Ray AB is only part of this line: it starts at A and passes through B. Which gray point is not on it? Tap P, Q or R, then the arrow.',
    teach: 'Tap P, Q or R: the point not on ray AB.',
    ask: 'Which of P, Q and R lie on ray AB?',
    answer: 'Q (between A and B) and R (beyond B). P is on line AB but on the far side of A, so it is not on the ray.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    const ui = ctx.uiScale;
    // the ray AB of this picture starts at its point A, (-4, 0)
    S.rayAB = FIG.ray(ctx.scene, PTS.A, 0, { color: K.ab, width: 3.5, z: 9, off: () => S.off.v });
    const rings = S.rings = ['P', 'Q', 'R'].map((id) => new Dot(PTS[id], { r: 11, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 14 }));
    const hits = ['P', 'Q', 'R'].map((id) => new Dot(PTS[id], { r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, z: 30 }));
    const w = (S.pick = W.choice(ctx.scene, ['P', 'Q', 'R'].map((id, k) => ({ id, mob: rings[k], hit: hits[k], label: `Point ${id}` }))));
    await ctx.play(FadeIn(rings, { runTime: 0.4 }));
    const g = await ctx.ask(w, { default: 'P' });
    ctx.say(g === 'P' ? 'Yes: P is on the far side of A, away from B. The ray holds A, B, points between them like Q, and every point beyond B, like R.'
      : g === 'Q' ? 'Q is between A and B, so it is on the ray. Only P, on the far side of A, is off it.'
        : 'R is past B, so it is on the ray: the ray runs past B forever. Only P, on the far side of A, is off it.', 'Ray AB and the three points.');
    await ctx.play(Create(S.rayAB.line, { runTime: 1.4 }));
    S.frame = new Dot(PTS.P, { r: 18, style: { fill: 'none', stroke: K.truth, width: 2.5 }, z: 13 });
    dyn(S.frame);
    const extra = [];
    S.check = W.mark(PTS[g], g === 'P', { dx: 0, dy: -50 * ui }); dyn(S.check); extra.push(Create(S.check, { runTime: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(S.rayAB.head, { runTime: 0.5 }), Transform(S.D.Q, { fill: K.ab }, { runTime: 0.8 }), Transform(S.D.R, { fill: K.ab }, { runTime: 0.8 }), FadeIn(S.frame, { runTime: 0.6 }), ...extra]));
  });

  // ================================================================== between
  const defH = (ctx) => (ctx.narrow ? 124 : 104) * ctx.uiScale;
  beat('between', {
    learn: 'Recall: A‑Q‑B means Q is between A and B. A‑B‑R puts B between A and R, so R is past B. P‑A‑B puts A between P and B.',
    teach: 'A‑Q‑B, A‑B‑R and P‑A‑B.',
    ask: 'What does A‑B‑R mean?',
    answer: 'The three points lie on one line and B is between A and R: R is past B, on the far side of B from A.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const under = (id, txt, color) => Text(txt, { at: PTS[id], dy: 36 * ui, size: ctx.narrow ? 13 : 15, color, z: 25 });
    const u = (S.under = [under('Q', 'A‑Q‑B', K.text), under('R', 'A‑B‑R', K.text), under('P', 'P‑A‑B', K.muted)]);
    dyn(u);
    // the rings the learner tapped have done their job: no wrong pick stays highlighted
    if (S.rings && S.rings.length) { await ctx.play(FadeOut(S.rings, { runTime: 0.4 })); S.rings = []; }
    await ctx.play(view(ctx, lineBox(ctx), { bottom: defH(ctx) }, false, { runTime: 1 }));
    for (const m of u) await ctx.play(Write(m, { runTime: 0.8 }));
  });

  // ================================================================== any-x: a point X that can be anywhere on the line
  // X starts between A and B; the readout and the handle's color follow it every frame. Continue opens once X has been
  // let go in all three places: the far side of A, between A and B, and beyond B.
  const XRANGE = (ctx) => (ctx.narrow ? [-8.6, 6.4] : [-8.2, 8.2]);
  const XSTART = -2.5;
  const XSAYS = {
    before: 'X‑A‑B: X is not on ray AB', A: 'X is at A, the endpoint: on ray AB', between: 'A‑X‑B: X is on ray AB',
    B: 'X is at B: on ray AB', beyond: 'A‑B‑X: X is on ray AB',
  };
  beat('any-x', {
    learn: 'Now a point X that can be anywhere on the line. Drag the dot X to the far side of A, between A and B, and beyond B.',
    teach: 'Drag the dot X to three places.',
    ask: 'Where on the line can X be and still be on ray AB?',
    answer: 'At A, at B, between A and B (A‑X‑B) or beyond B (A‑B‑X). On the far side of A (X‑A‑B) it is not on the ray.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    const ui = ctx.uiScale, [lo, hi] = XRANGE(ctx);
    const st = (S.x = { x: XSTART, seen: new Set() });
    const where = () => RAYS.place(st.x, PTS.A[0], PTS.B[0], 0.12);
    // the betweenness notes under the points give way to X's name, which rides under the line; the tapped point's ring and
    // mark have done their job, so they go too
    const old = [...(S.under || []), S.frame, S.check].filter(hasKid);
    S.dyn = S.dyn.filter((m) => !old.includes(m)); S.under = null;
    if (old.length) await ctx.play(FadeOut(old, { runTime: 0.4 }));
    const name = FIG.tag(ctx, () => [st.x, 0], 'X', { dy: 28 });
    const read = T(XSAYS[where()], [centerX(ctx), topY(ctx, 4)], { size: ctx.narrow ? 16 : 20, color: K.ab });
    const count = () => `places tried: ${st.seen.size} of 3`;
    const counter = T(count(), [centerX(ctx), topY(ctx, 4) + (ctx.narrow ? 28 : 32) * ui], { size: ctx.narrow ? 14 : 16, color: K.muted });
    // a place counts where the learner lets go of X (a drag from between A and B to beyond B counts only beyond B)
    let told = false;
    const place = () => {
      const k = where();
      if (k === 'before' || k === 'between' || k === 'beyond') st.seen.add(k);
      counter.setContent(count());
      if (!told && st.seen.size >= 3) {
        told = true;
        try { ctx.say('Between A and B, or beyond B, X is on the ray. On the far side of A it is not: there A is between X and B.', 'On the ray: A‑X‑B or A‑B‑X. Off it: X‑A‑B.'); } catch (e) { /* the beat changed */ }
      }
      ctx.poke();
    };
    const w = (S.drag = W.dragPoint(ctx.scene, [st.x, 0], { bounds: [lo, 0, hi, 0], label: 'The dot X: drag it along the line', onRelease: () => place() }));
    S.xMobs = [name, read, counter, ...w.mobs];
    dyn(S.xMobs);
    const paint = () => {
      const k = where(), on = RAYS.onRay(k);
      read.setContent(XSAYS[k]);
      read.color = on ? K.ab : K.muted;
      w.mobs[1].style.fill = on ? K.ab : K.text;
    };
    paint();
    await ctx.play(AnimGroup([Write(name, { runTime: 0.5 }), Write(read, { runTime: 0.8 }), FadeIn(counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    w.on((v) => {
      st.x = v[0];
      paint();
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => st.seen.size >= 3, progress: () => st.seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== definition
  beat('definition', {
    learn: 'The definition of a ray: ray AB is A, B, and every point X with A‑X‑B or A‑B‑X, just as you saw. P fits neither.',
    teach: 'The definition of a ray.',
    ask: 'Which points make up ray AB?',
    answer: 'A, B, every point X with A‑X‑B (between A and B) and every point X with A‑B‑X (beyond B).',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    // the drag is over: X, its readout and the handle give way to the definition
    if (S.drag) S.drag.lock();
    if (S.xMobs) { const gone = S.xMobs.filter(hasKid); S.dyn = S.dyn.filter((m) => !S.xMobs.includes(m)); S.xMobs = null; S.drag = null; if (gone.length) await ctx.play(FadeOut(gone, { runTime: 0.5 })); }
    const ui = ctx.uiScale;
    const base = ctx.size.h - ctx.insets.bottom - defH(ctx);
    const def = T('ray AB: A, B, and every point X with A‑X‑B or A‑B‑X', [centerX(ctx), base + 6 * ui], { valign: 'top', width: stageW(ctx), size: ctx.narrow ? 16 : 18 });
    dyn(def);
    await ctx.play(Write(def, { runTime: 2 }));
    await ctx.play(AnimGroup([Indicate(S.D.Q, { scale: 1.8, runTime: 0.8 }), Indicate(S.D.R, { scale: 1.8, runTime: 0.8 })]));
  });

  // ================================================================== symbol
  beat('symbol', {
    learn: 'We write ray AB as $\\overrightarrow{AB}$, endpoint first. The arrow only says “ray”: it points right even when the ray runs left.',
    teach: 'The symbol for ray AB: endpoint first.',
    ask: 'Why does the endpoint come first in the name of a ray?',
    answer: 'The name has to say where the ray starts. The second letter is any other point on it, which shows the direction. The arrow over the letters only says “ray” and always points right.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    const ui = ctx.uiScale;
    const base = ctx.size.h - ctx.insets.bottom - defH(ctx);
    const sym = M('\\overrightarrow{AB}', [centerX(ctx), base + (ctx.narrow ? 60 : 38) * ui], { valign: 'top', size: 34, color: K.ab });
    dyn(sym);
    await ctx.play(AnimGroup([Write(sym, { runTime: 1.2 }), Indicate(S.D.A, { scale: 2, runTime: 1 })]));
  });

  // ================================================================== ba
  const SAME = [{ id: 'same', text: 'The same ray' }, { id: 'different', text: 'Different rays' }];
  const ABBA = (right) => `${tc(K.ab, '\\overrightarrow{AB}')}\\ ${right ? '=' : tc(K.muted, '\\overset{?}{=}')}\\ ${right ? tc(K.ba, '\\overrightarrow{BA}') : '\\overrightarrow{BA}'}`;
  beat('ba', {
    learn: 'Swap the letters: ray BA starts at B. Is ray AB = ray BA (“=” means the same ray)? Tap one of the two answers, then the arrow.',
    teach: 'Tap same or different, then the arrow.',
    ask: 'Are ray AB and ray BA the same? Name a point on one but not the other.',
    answer: 'No. P is on ray BA but not ray AB; R is on ray AB but not ray BA.',
  }, async (ctx) => {
    // BA is white until its pink ray is drawn, so only AB is tinted in the question
    tints(ctx, TT.ab);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, SAME.map((m) => Object.assign({}, m)), { markWrong: true }));
    const ins = { bottom: w.inset().bottom, top: 46 * ui };
    S.eq = M(ABBA(false), [centerX(ctx), topY(ctx, 12)], { size: ctx.narrow ? 24 : 28 });
    await ctx.play(AnimGroup([FadeOut([...S.dyn.splice(0).filter(hasKid), S.rings].flat().filter(hasKid), { runTime: 0.6 }), view(ctx, lineBox(ctx), ins, false, { runTime: 1 })]));
    await ctx.play(AnimGroup([Write(S.eq, { runTime: 1.2 }), w.show()]));
    const g = await ctx.ask(w, { default: 'different' });
    ctx.tint(TT.ba);
    ctx.say(g === 'different' ? 'Different, so we write ≠ (“is not the same as”). Ray BA starts at B and runs left, through A and P. P is on it; R isn’t.'
      : 'Not the same, so we write ≠ (“is not the same as”). Both hold A and B, but ray BA runs left forever, through P.', 'Ray AB and ray BA.');
    await ctx.play(w.reveal('different'));
    S.rayBA = FIG.ray(ctx.scene, PTS.B, 180, { color: K.ba, width: 3.5, z: 9, off: () => S.off.v });
    await ctx.play(AnimGroup([Create(S.rayBA.line, { runTime: 1.4 }), tween(S.off, { v: 2.6 }, { runTime: 1.2 })]));
    // the question mark lifts off and the equals sign is struck through; BA takes the pink of its ray
    const ne = M(ABBA(true).replace('=', '\\ne'), [centerX(ctx), topY(ctx, 12)], { size: ctx.narrow ? 24 : 28 });
    await ctx.play(AnimGroup([FadeIn(S.rayBA.head, { runTime: 0.5 }), Transform(S.D.P, { fill: K.ba }, { runTime: 0.8 }), TransformMatchingTex(S.eq, ne, { runTime: 1.2 })]));
    S.eq = ne;
    await ctx.play(Indicate(ne, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== two-beams
  // on a phone the box reaches further left, so the Earth clears the back arrow
  const NEARA = (ctx) => (ctx.narrow ? [-7.2, -1.6, 4.6, 2.8] : [-6.4, -2, 1.6, 2.9]);
  beat('two-beams', {
    learn: 'Back to the laser: two beams leave A. The gold one is ray AB, but the white one stops at the mirror C. How could it be a ray too?',
    teach: 'Could the white beam be a ray too?',
    ask: 'Two beams leave the laser. Which is a ray, and which is not? What would make the other one a ray?',
    answer: 'The gold beam is ray AB. The white beam stops at the mirror, so it is segment AC. If it went on past C forever, it would be a ray too.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    await wipe(ctx);
    ctx.say();
    await moonScene(ctx);
    S.seg = Line(A, C, { stroke: K.text, width: 3, z: 12 });
    // ray AC goes on past the mirror, dashed: the dashes mark the imagined part
    S.acFar = FIG.ray(ctx.scene, C, 0, { color: K.text, width: 2, z: 8, dash: '7 6' });
    S.ab = FIG.ray(ctx.scene, A, TAN.deg, { color: K.ab, width: 3, z: 11 });
    S.dB = FIG.dot(TAN.point, { color: K.ab });
    S.nB = FIG.tag(ctx, TAN.point, 'B', { dy: -22, dx: -8, color: K.ab });
    await ctx.play(AnimGroup([Create(S.seg, { runTime: 0.8 }), Create(S.ab.line, { runTime: 1.2 })]));
    await ctx.play(AnimGroup([FadeIn(S.ab.head, { runTime: 0.4 }), FadeIn(S.dB, { runTime: 0.4 }), Write(S.nB, { runTime: 0.4 })]));
    // the pause: the white beam ends at the mirror
    await ctx.play(AnimGroup([Indicate(S.dC, { scale: 2, runTime: 0.9 }), ShowPassingFlash(S.seg, { color: K.text, runTime: 1 })]));
  });

  // ================================================================== extend: the white beam goes on past C
  beat('extend', {
    learn: 'Imagine the beam going on through the mirror, past C, forever: the dashes mark the imagined part. Now it is ray AC.',
    teach: 'Run the white beam on past C: ray AC.',
    ask: 'Name the two rays that start at the laser.',
    answer: 'Ray AB, the beam that misses the Moon, and ray AC, the beam to the mirror imagined as going on past C.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    await ctx.play(Create(S.acFar.line, { runTime: 1.4 }));
    await ctx.play(FadeIn(S.acFar.head, { runTime: 0.4 }));
    await ctx.play(AnimGroup([ShowPassingFlash(S.ab.line, { color: K.ab, runTime: 1.1 }), ShowPassingFlash(S.acFar.line, { color: K.text, runTime: 1.1 }), Indicate(S.dA, { scale: 1.8, runTime: 0.9 })]));
  });

  // ================================================================== angle
  beat('angle', {
    learn: 'An *angle* is two rays that share an endpoint. Rays AB and AC both start at A. The small arc marks their angle.',
    teach: 'Two rays, one endpoint: an angle.',
    ask: 'Why do the two beams form an angle?',
    answer: 'They are two rays with the same endpoint, A, and that is what an angle is.',
  }, async (ctx) => {
    tints(ctx, TT.ab, TT.angle);
    ctx.say();
    const ui = ctx.uiScale;
    // ease in on the laser; the Earth, Moon and note words fade (the last step redraws them)
    await ctx.play(AnimGroup([view(ctx, NEARA(ctx), { top: 50 * ui }, false, { runTime: 2 }), FadeOut([S.wEarth, S.wMoon, S.note].filter(hasKid), { runTime: 1 })]));
    // the wedge is thin, so on a laptop the arc sits well out from A, where it is long enough to see
    S.arc1 = AN.arc(ctx.scene, A, C, TAN.point, { rpx: ctx.narrow ? 38 : 120, color: K.text, label: '', labelGap: ctx.narrow ? 6 : 14 });
    await ctx.play(AnimGroup([S.arc1.show(), Indicate(S.dA, { scale: 1.8, runTime: 0.8 })]));
    // on a phone the word sits nearer A, clear of the Moon's outline
    S.wA = Text('angle', { at: along(A, TAN.deg / 2, ctx.narrow ? 3.4 : 4.3), size: ctx.narrow ? 16 : 20, color: K.word, z: 28 });
    await ctx.play(Write(S.wA, { runTime: 0.7 }));
  });

  // ================================================================== parts
  beat('parts', {
    learn: 'The two rays are the angle’s *sides*. The endpoint they share, A, is its *vertex*, a word you met with the corners of a polygon.',
    teach: 'The sides and the vertex.',
    ask: 'What are the sides of the angle at the laser? What is its vertex?',
    answer: 'The sides are rays AB and AC; the vertex is A, the laser.',
  }, async (ctx) => {
    tints(ctx, TT.parts);
    ctx.say();
    const ui = ctx.uiScale;
    const word = (txt, p, o = {}) => Text(txt, Object.assign({ at: p, size: ctx.narrow ? 18 : 22, color: K.word, z: 28 }, o));
    S.wS1 = word('side', along(A, TAN.deg, 2.8), { dy: -22 * ui });
    S.wS2 = word('side', [ctx.narrow ? (A[0] + C[0]) / 2 : A[0] + 2.8, 0], { dy: 24 * ui }); // on a phone: mid-segment, so it never reads as "side C"
    S.wV = word('vertex', A, { dx: (ctx.narrow ? -4 : 40) * ui, dy: (ctx.narrow ? 56 : 38) * ui }); // on a phone: straight under A, below the Earth
    dyn(S.wV, S.wS1, S.wS2);
    await ctx.play(AnimGroup([Write(S.wS1, { runTime: 0.7 }), ShowPassingFlash(S.ab.line, { color: K.ab, runTime: 1 })]));
    await ctx.play(AnimGroup([Write(S.wS2, { runTime: 0.7 }), ShowPassingFlash(S.seg, { color: K.text, runTime: 1 })]));
    await ctx.play(AnimGroup([Write(S.wV, { runTime: 0.7 }), Indicate(S.dA, { scale: 2, runTime: 0.9 })]));
  });

  // ================================================================== names
  beat('names', {
    learn: 'The sign ∠ means “angle”. Name it ∠BAC or ∠CAB: a point on each side, vertex in the middle. ∠ABC would put the vertex at B.',
    teach: 'Naming an angle: the vertex in the middle.',
    ask: 'Name the angle between the two beams with three letters, in two ways. With no figure at all: what is the vertex of ∠TUB, and what are its sides?',
    answer: '∠BAC and ∠CAB: the vertex, A, is always the middle letter. ∠TUB has its vertex at U, the middle letter, and its sides are rays UT and UB.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    S.names = row(ctx, ['\\angle BAC', '\\angle CAB', '\\angle A', '\\angle 1'], topY(ctx, 10));
    dyn(S.names.labels);
    await ctx.play(Write(S.names.labels[0], { runTime: 0.8 }));
    // the other way round: B and C swap ends, and A stays in the middle (the letters fly from the first name). Extra labels
    // donate glyphs in order, one pass each, so the first name is offered three times: B and C cross, out of order
    const n0 = S.names.labels[0];
    await ctx.play(TransformMatchingTex(M('\\angle CAB', [0, 0]), S.names.labels[1], { extra: [n0, n0, n0], runTime: 1.3 }));
    await ctx.play(AnimGroup([Indicate(S.dA, { scale: 1.8, runTime: 0.8 }), ...S.names.labels.slice(0, 2).map((m) => Indicate(m, { scale: 1.12, runTime: 0.8 }))]));
  });

  // ================================================================== short-names
  beat('short-names', {
    learn: 'If A is the vertex of only one angle, ∠A can mean nothing else: call it ∠A. Or put a number in the angle: ∠1.',
    teach: 'Shorter names: angle A and angle 1.',
    ask: 'Name the angle between the two beams in four ways.',
    answer: '∠BAC, ∠CAB, ∠A, ∠1.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the short name keeps only the vertex: the angle sign and A fly down from the name before it
    await ctx.play(TransformMatchingTex(M('\\angle A', [0, 0]), S.names.labels[2], { extra: [S.names.labels[1]], runTime: 1.2 }));
    // on a phone the wedge is too thin for a number near the vertex: the word "angle" has done its job, so it gives way
    // and the 1 sits further out, where the wedge is tall enough to hold it
    if (ctx.narrow) await ctx.play(FadeOut(S.wA, { runTime: 0.4 }));
    S.arc1.set(ctx.narrow ? { label: '1', labelGap: 36 } : { label: '1' });
    await ctx.play(Write(S.arc1.parts.label, { runTime: 0.5 }));
    await ctx.play(Write(S.names.labels[3], { runTime: 0.8 }));
  });

  // ================================================================== urn-line
  const YESNO = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }];
  const URNBOX = [-5.5, -1.5, 5.5, 2.5];
  beat('urn-line', {
    learn: 'New letters, new picture: R is between U and N (U‑R‑N). Two rays start at R: ray RU runs left, ray RN runs right.',
    teach: 'U‑R‑N, and rays RU and RN.',
    ask: 'Where do rays RU and RN start, and which way does each run?',
    answer: 'Both start at R. Ray RU runs through U, to the left; ray RN runs through N, to the right.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    view(ctx, URNBOX, { top: 40 * ctx.uiScale }, true);
    S.fan = AN.fan(ctx.scene, { at: [0, 0], name: 'R', nameDeg: 270, len: 5, rays: [{ id: 'u', deg: 180, name: 'U', at: 4 }, { id: 'n', deg: 0, name: 'N', at: 4 }] });
    S.dR = FIG.dot([0, 0]);
    const rl = (txt, x) => Text(txt, { at: [x, 0], dy: -28 * ctx.uiScale, size: ctx.narrow ? 15 : 18, color: K.text, z: 28 });
    S.rlU = rl('ray RU', ctx.narrow ? -2.3 : -2.2); S.rlN = rl('ray RN', ctx.narrow ? 2.3 : 2.2);
    await ctx.play(AnimGroup([FadeIn(S.dR, { runTime: 0.4 }), S.fan.show()]));
    await ctx.play(Indicate(S.dR, { scale: 1.8, runTime: 0.8 }));
    await ctx.play(AnimGroup([Write(S.rlU, { runTime: 0.7 }), ShowPassingFlash(S.fan.ray('u').mobs[0], { color: K.word, runTime: 1 })]));
    await ctx.play(AnimGroup([Write(S.rlN, { runTime: 0.7 }), ShowPassingFlash(S.fan.ray('n').mobs[0], { color: K.word, runTime: 1 })]));
  });

  // ================================================================== urn
  beat('urn', {
    learn: 'Do rays RU and RN form an angle? Think of the definition, then tap Yes or No below, then the arrow.',
    teach: 'Tap Yes or No: is this an angle?',
    ask: 'Do rays RU and RN form an angle? Use the definition.',
    answer: 'Yes. An angle is any two rays that share an endpoint, and RU and RN both start at R. Their angle is a straight angle, measured in the next lesson.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, YESNO.map((m) => Object.assign({}, m)), { markWrong: true }));
    const ins = { bottom: w.inset().bottom, top: 40 * ui };
    await ctx.play(AnimGroup([view(ctx, URNBOX, ins, false, { runTime: 0.8 }), w.show()]));
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(g === 'yes' ? 'Yes. They’re two rays with the same endpoint, R, so by our definition they form an angle, a flat one.'
      : 'They do. It looks like a line, not a corner, but they are two rays with one endpoint: by our definition, an angle.', 'Two rays from R make an angle too.');
    await ctx.play(w.reveal('yes'));
    S.def = T('an angle: two rays with the same endpoint', [centerX(ctx), topY(ctx, 4)], { size: ctx.narrow ? 15 : 17, width: stageW(ctx) });
    await ctx.play(AnimGroup([Write(S.def, { runTime: 1.6 }), Indicate(S.dR, { scale: 2, runTime: 1 })]));
  });

  // ================================================================== straight: the flat angle gets its name
  beat('straight', {
    learn: 'Every angle so far looked like a corner. This flat one is a *straight angle*. Our definition allows it; Euclid’s quote did not.',
    teach: 'The flat angle at R: a straight angle.',
    ask: 'What is this flat angle called, and does it fit the definition?',
    answer: 'A straight angle. It fits: two rays with the same endpoint, R. (Euclid’s wording, two lines not in a straight line, would leave it out.)',
  }, async (ctx) => {
    tints(ctx, TT.straight);
    ctx.say();
    S.arc = AN.arc(ctx.scene, [0, 0], [1, 0], [-1, 0], { dir: 'ccw', rpx: ctx.narrow ? 28 : 46, color: K.text, label: '' });
    S.sword = Text('straight angle', { at: [0, 0], dy: -((ctx.narrow ? 28 : 46) + 24) * ctx.uiScale, size: ctx.narrow ? 16 : 20, color: K.word, z: 28 });
    await ctx.play(AnimGroup([S.arc.show(), ...(S.opts ? [S.opts.hide()] : [])]));
    S.opts = null;
    await ctx.play(AnimGroup([S.arc.flash(), Write(S.sword, { runTime: 0.8 })]));
  });

  // ================================================================== opposite
  beat('opposite', {
    learn: 'Rays RU and RN are *opposite rays*: same endpoint R, opposite directions, because R is between U and N.',
    teach: 'Opposite rays.',
    ask: 'When are rays RU and RN opposite rays?',
    answer: 'When U‑R‑N: R is between U and N. In general, two rays AB and AC are opposite exactly when B‑A‑C.',
  }, async (ctx) => {
    tints(ctx, TT.opp);
    ctx.say();
    const ui = ctx.uiScale;
    S.opp = Text('opposite rays', { at: [0, 0], dy: 56 * ui, size: ctx.narrow ? 18 : 22, color: K.word, z: 28 });
    await ctx.play(AnimGroup([FadeOut(S.sword, { runTime: 0.5 }), Write(S.opp, { runTime: 0.9 })]));
    await ctx.play(AnimGroup([ShowPassingFlash(S.fan.ray('u').mobs[0], { color: K.word, runTime: 1 }), ShowPassingFlash(S.fan.ray('n').mobs[0], { color: K.word, runTime: 1 })]));
  });

  // ================================================================== crossing
  const CROSSBOX = [-5, -5, 5, 5];
  const WEDGES = { TAE: ['t', 'e'], EAR: ['e', 'r'], RAC: ['r', 'c'] };
  const flashRays = (ids, color, runTime = 1) => AnimGroup(ids.map((id) => ShowPassingFlash(S.fan.ray(id).mobs[0], { color, runTime })));
  beat('crossing', {
    learn: 'New letters again: two lines, line CE and line RT (each named by two of its points), cross at the point A.',
    teach: 'Lines CE and RT cross at A.',
    ask: 'Where do the two lines cross, and what are they called?',
    answer: 'They cross at A. One is line CE, the other line RT: each is named by two of its points.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    view(ctx, CROSSBOX, null, true);
    S.fan = FIG.crossing(ctx.scene);
    await ctx.play(S.fan.show());
    // the fan keeps its vertex name close to the crossing, inside the arcs drawn later: swap it for a tag inside the EAR
    // wedge (heading 300 deg), clear of point E's letter and of the arcs, and mark the crossing with a dot
    const vName = S.fan.mobs[S.fan.mobs.length - 1];
    S.tA = FIG.tag(ctx, [0, 0], 'A', { dx: 58 * Math.cos(300 * Math.PI / 180), dy: -58 * Math.sin(300 * Math.PI / 180) });
    S.dA2 = FIG.dot([0, 0]);
    await ctx.play(AnimGroup([FadeOut(vName, { runTime: 0.4 }), FadeIn(S.tA, { runTime: 0.4 }), FadeIn(S.dA2, { runTime: 0.4 }), Indicate(S.dA2, { scale: 1.8, runTime: 0.8 })]));
  });

  beat('crossing-rays', {
    learn: 'Four rays run out from A. C‑A‑E puts A between C and E, so rays AC and AE are opposite rays. So are AT and AR (T‑A‑R).',
    teach: 'Four rays from A: two pairs of opposite rays.',
    ask: 'Name the two pairs of opposite rays at A.',
    answer: 'AC and AE (C‑A‑E), and AT and AR (T‑A‑R).',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(flashRays(['c', 'e'], K.text));
    await ctx.play(flashRays(['t', 'r'], K.text));
  });

  // ================================================================== cat
  beat('cat', {
    learn: 'Which gray angle beside ∠CAT (teal) has outer sides that make one straight line with it? Tap its gray arc, then the arrow.',
    teach: 'Tap a gray angle by CAT, then the arrow.',
    ask: 'Which angles sit next to ∠CAT so that their outer sides make one straight line? Name one.',
    answer: '∠TAE (common side AT; AC and AE are opposite rays) or ∠RAC (common side AC; AT and AR are opposite rays).',
  }, async (ctx) => {
    tints(ctx, TT.cat);
    ctx.say();
    const fan = S.fan;
    const arcR = ctx.narrow ? 38 : 46;
    S.arcs = { CAT: fan.arc('c', 't', { rpx: arcR, color: K.cat, label: '' }) };
    for (const id of Object.keys(WEDGES)) S.arcs[id] = fan.arc(WEDGES[id][0], WEDGES[id][1], { rpx: arcR, color: K.muted, width: 2, label: '' });
    await ctx.play(LaggedStart(Object.values(S.arcs).map((m) => m.show()), { lagRatio: 0.3 }));
    const w = (S.pick = W.choice(ctx.scene, Object.keys(WEDGES).map((id) => ({ id, mob: S.arcs[id], hit: fan.sector(WEDGES[id][0], WEDGES[id][1]), label: `Angle ${id.split('').join('')}` }))));
    const g = await ctx.ask(w, { default: 'TAE' });
    // TAE and RAC turn periwinkle with their arcs below, so the caption names them in periwinkle
    ctx.tint(TT.tae);
    const sideOf = { TAE: ['t', 'c', 'e'], RAC: ['c', 't', 'r'] };
    const first = g === 'RAC' ? 'RAC' : 'TAE', second = first === 'TAE' ? 'RAC' : 'TAE';
    ctx.say(g === 'TAE' ? 'Yes. They share side AT, and their other sides, AC and AE, are opposite rays: together they make line CE.'
      : g === 'RAC' ? 'Yes. They share side AC, and their other sides, AT and AR, are opposite rays: together they make line RT.'
        : '∠EAR is across from ∠CAT and shares no side. ∠TAE shares side AT, and AC, AE are opposite rays: they make a line.', 'Two angles that pair with angle CAT.');
    // the learner's pick stays on screen as a thin yellow arc just inside its wedge's arc, which goes back to gray, so the
    // periwinkle answer and the blue frames (further out) never paint over the guess
    const guess = fan.arc(...WEDGES[g], { rpx: arcR - 8, color: K.guess, width: 2, label: '' });
    S.frames = [guess];
    await ctx.play(AnimGroup([Transform(S.arcs[g], { stroke: K.muted, width: 2 }, { runTime: 0.4 }), guess.show({ runTime: 0.5 })]));
    const light = async (id) => {
      const [side, o1, o2] = sideOf[id];
      await ctx.play(AnimGroup([Transform(S.arcs[id], { stroke: K.tae, width: 2.5 }, { runTime: 0.6 }), flashRays([side], K.tae)]));
      await ctx.play(flashRays([o1, o2], K.tae));
      const fr = fan.arc(WEDGES[id][0], WEDGES[id][1], { rpx: arcR + 16, color: K.truth, label: '' });
      S.frames.push(fr);
      await ctx.play(fr.show());
    };
    await light(first);
    S.check = W.mark(fan.sectorPoint(...WEDGES[g], 0.62), g !== 'EAR', { dx: 0 }); await ctx.play(Create(S.check, { runTime: 0.5 }));
    await light(second);
  });

  // ================================================================== linear
  beat('linear', {
    learn: 'Two angles with a common side, whose other sides are opposite rays, are a *linear pair*. “Linear”: the outer sides make a line.',
    teach: 'A linear pair.',
    ask: 'Name both angles that form a linear pair with ∠CAT.',
    answer: '∠TAE and ∠RAC: each shares a side with ∠CAT, and the two sides not shared point opposite ways.',
  }, async (ctx) => {
    tints(ctx, TT.cat, TT.tae, TT.lin);
    ctx.say();
    S.words = Text('linear pair', { space: 'hud', at: [centerX(ctx), topY(ctx, 6)], size: ctx.narrow ? 20 : 24, color: K.word, z: 30 });
    await ctx.play(Write(S.words, { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.arcs.CAT.flash(), S.arcs.TAE.flash()]));
    await ctx.play(AnimGroup([S.arcs.CAT.flash(), S.arcs.RAC.flash()]));
  });

  // ================================================================== ear
  beat('ear', {
    learn: 'Now ∠EAR, across from ∠CAT. Its side AE is opposite to AC, and its side AR is opposite to AT.',
    teach: 'Angle EAR, across from angle CAT.',
    ask: 'Which side of ∠CAT is each side of ∠EAR opposite to?',
    answer: 'AE is opposite AC, and AR is opposite AT.',
  }, async (ctx) => {
    tints(ctx, TT.cat, TT.ear);
    ctx.say();
    await ctx.play(AnimGroup([FadeOut([S.words, S.check, ...S.frames].filter(hasKid), { runTime: 0.5 }), Transform(S.arcs.EAR, { stroke: K.cat, width: 2.5 }, { runTime: 0.8 })]));
    await ctx.play(flashRays(['c', 'e'], K.cat));
    await ctx.play(flashRays(['t', 'r'], K.cat));
  });

  // ================================================================== vertical
  beat('vertical', {
    learn: 'Such angles are *vertical angles* (from vertex, not up and down): each side of one points exactly opposite a side of the other.',
    teach: 'Vertical angles.',
    ask: 'Are ∠CAT and ∠EAR vertical angles? Use the definition.',
    answer: 'Yes: AC is opposite AE, and AT is opposite AR. So each side of ∠CAT has its opposite ray among the sides of ∠EAR.',
  }, async (ctx) => {
    tints(ctx, TT.cat, TT.ear, TT.vert);
    ctx.say();
    S.vert = Text('vertical angles', { space: 'hud', at: [centerX(ctx), topY(ctx, 6)], size: ctx.narrow ? 20 : 24, color: K.word, z: 30 });
    await ctx.play(Write(S.vert, { runTime: 0.9 }));
    await ctx.play(AnimGroup([S.arcs.CAT.flash(), S.arcs.EAR.flash()]));
  });

  // ================================================================== vertical-two
  beat('vertical-two', {
    learn: '∠TAE and ∠RAC are vertical angles too: side AT is opposite AR, and side AE is opposite AC.',
    teach: 'The second pair: angles TAE and RAC.',
    ask: 'Why are ∠TAE and ∠RAC vertical angles?',
    answer: 'AT and AR are opposite rays, and so are AE and AC: each side of one angle is the opposite ray of a side of the other.',
  }, async (ctx) => {
    tints(ctx, TT.tae);
    ctx.say();
    await ctx.play(AnimGroup([S.arcs.TAE.flash(), S.arcs.RAC.flash()]));
    await ctx.play(flashRays(['t', 'r'], K.tae));
    await ctx.play(flashRays(['e', 'c'], K.tae));
  });

  // ================================================================== your-turn
  const COUNT = [{ id: 'n2', text: '2' }, { id: 'n4', text: '4' }, { id: 'n6', text: '6' }, { id: 'n8', text: '8' }];
  beat('your-turn', {
    learn: 'Your turn: four rays run out from A. By our definition, how many angles do they make? Tap 2, 4, 6 or 8, then the arrow.',
    teach: 'Tap 2, 4, 6 or 8: how many angles?',
    ask: 'How many angles do the four rays at A determine? Name them.',
    answer: 'Six: ∠CAT, ∠TAE, ∠EAR, ∠RAC, and the straight angles ∠CAE and ∠TAR. Each pair of the 4 rays makes one angle: 4 × 3 ÷ 2 = 6.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, COUNT.map((m) => Object.assign({}, m)), { markWrong: true }));
    // the six names come with the arc numbers they belong to; the row is measured now so the picture leaves room for it
    const NAMES = ['CAT', 'TAE', 'EAR', 'RAC', 'CAE', 'TAR'];
    const list = row(ctx, NAMES.map((nm, k) => `${k + 1}{:}\\ \\angle ${nm}`), topY(ctx, 10), { size: ctx.narrow ? 16 : 20, gap: ctx.narrow ? 16 : 22 });
    const gone = [S.vert, S.check].filter(hasKid);
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), ...[...Object.values(S.arcs), ...S.frames].map((m) => m.hide()), view(ctx, CROSSBOX, { bottom: w.inset().bottom, top: Math.ceil(list.height + 36 * ui) }, false, { runTime: 1.2 })]));
    await ctx.play(AnimGroup([LaggedStart(['c', 'e', 't', 'r'].map((id) => ShowPassingFlash(S.fan.ray(id).mobs[0], { color: K.text, runTime: 1 })), { lagRatio: 0.2 }), w.show()]));
    const g = await ctx.ask(w, { default: 'n6' });
    ctx.say(g === 'n6' ? 'Six. Every pair of rays is one angle: C with T, E, R; T with E, R; E with R. ∠TAC is just ∠CAT again.'
      : g === 'n4' ? 'Four is what you see as corners. But opposite rays make angles too: ∠CAE and ∠TAR. Every pair counts: six.'
        : g === 'n8' ? 'Eight counts the straight angles twice. A pair of rays makes one angle, so ∠CAE and ∠EAC are the same one. Six.'
          : 'Every pair of the four rays makes an angle: the four corners, plus the straight angles ∠CAE and ∠TAR. Six.', 'Every pair of rays at A.');
    const fan = S.fan;
    // the vertex letter moves from the EAR wedge, where half-circle 6 will pass, into the RAC wedge, which neither half-circle
    // crosses, out past the corner number 4
    const tagAt = (deg, r) => ({ dx: r * Math.cos(deg * Math.PI / 180) * ui, dy: -r * Math.sin(deg * Math.PI / 180) * ui });
    await ctx.play(tween(S.tA, tagAt(228, ctx.narrow ? 62 : 70), { runTime: 0.6 }));
    // the corners get small arcs close to A; the two half-circles run inside the point letters, 5 over the top and 6 round
    // the right, each with room between them
    const corners = [['c', 't'], ['t', 'e'], ['e', 'r'], ['r', 'c']];
    S.nums = [];
    for (let i = 0; i < 4; i++) {
      const m = fan.arc(corners[i][0], corners[i][1], { rpx: 18, color: K.text, label: String(i + 1), labelColor: K.text, labelGap: 5, size: 15 });
      S.nums.push(m);
      await ctx.play(AnimGroup([m.show({ runTime: 0.5 }), Write(list.labels[i], { runTime: 0.6 })]));
    }
    const straight = [fan.arc('c', 'e', { dir: 'cw', rpx: 40, color: K.text, label: '5', labelColor: K.text, labelGap: 6, size: 16 }), fan.arc('t', 'r', { dir: 'cw', rpx: 54, color: K.text, label: '6', labelColor: K.text, labelGap: 6, size: 16 })];
    for (let i = 0; i < 2; i++) { S.nums.push(straight[i]); await ctx.play(AnimGroup([straight[i].show({ runTime: 0.8 }), Write(list.labels[4 + i], { runTime: 0.6 })])); }
    S.list = list.labels;
    await ctx.play(w.reveal('n6'));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back at the laser. Rays AB and AC both start at A, so they form ∠BAC. Segment AC is just the part of ray AC up to the mirror.',
    teach: 'Rays AB and AC make ∠BAC.',
    ask: 'Which figures from this lesson does the laser scene show?',
    answer: 'Ray AB (the beam that misses), ray AC (the beam to the mirror, imagined going on), and ∠BAC between them, with its vertex at the laser. Segment AC is the part of ray AC from A to the mirror.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    await moonScene(ctx);
    S.seg = Line(A, C, { stroke: K.text, width: 3, z: 12 });
    S.acFar = FIG.ray(ctx.scene, C, 0, { color: K.text, width: 2, z: 8, dash: '7 6' });
    S.ab = FIG.ray(ctx.scene, A, TAN.deg, { color: K.ab, width: 3, z: 11 });
    S.dB = FIG.dot(TAN.point, { color: K.ab });
    S.nB = FIG.tag(ctx, TAN.point, 'B', { dy: -22, dx: -8, color: K.ab });
    await ctx.play(AnimGroup([Create(S.seg, { runTime: 0.8 }), Create(S.ab.line, { runTime: 1.2 }), Create(S.acFar.line, { runTime: 1.2 })]));
    S.arc1 = AN.arc(ctx.scene, A, C, TAN.point, { rpx: ctx.narrow ? 70 : 100, color: K.text, fill: 0.15, label: '' });
    await ctx.play(AnimGroup([FadeIn(S.ab.head, { runTime: 0.4 }), FadeIn(S.acFar.head, { runTime: 0.4 }), FadeIn(S.dB, { runTime: 0.4 }), Write(S.nB, { runTime: 0.4 }), S.arc1.show()]));
    const names = row(ctx, ['\\text{ray }AB', '\\text{ray }AC', '\\angle BAC'], topY(ctx, 10), { colors: [K.ab, K.text, K.text], size: ctx.narrow ? 17 : 22 });
    await ctx.play(AnimGroup([view(ctx, moonBox(ctx), { top: Math.ceil(names.height + 30 * ui) }, false, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Write(names.labels[0], { runTime: 0.9 }), ShowPassingFlash(S.ab.line, { color: K.ab, runTime: 1.2 })]));
    await ctx.play(AnimGroup([Write(names.labels[1], { runTime: 0.9 }), ShowPassingFlash(S.seg, { color: K.text, runTime: 1 }), ShowPassingFlash(S.acFar.line, { color: K.text, runTime: 1.2 })]));
    await ctx.play(AnimGroup([Write(names.labels[2], { runTime: 0.9 }), S.arc1.flash()]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'A ray has one endpoint and goes on forever one way. Ray AB starts at A: the endpoint is named first.',
    'An angle is two rays with the same endpoint, its vertex. The rays are its sides. In ∠BAC the vertex is the middle letter.',
    'Opposite rays share an endpoint and point opposite ways, like rays RU and RN when R is between U and N. Together they form a straight angle.',
    'A linear pair: two angles with a common side whose other sides are opposite rays.',
    'Vertical angles: each side of one is the opposite ray of a side of the other.',
  ];
  beat('takeaway', {
    learn: 'Five things to keep: what a ray is, what an angle is and how to name it, opposite rays, linear pairs and vertical angles.',
    teach: 'What to keep from this lesson.',
    ask: 'What is a ray, and what is an angle?',
    answer: 'A ray AB is A, B and every point X with A‑X‑B or A‑B‑X: one endpoint, A, and no end. An angle is two rays that share an endpoint.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = `${size * ui}px ${getComputedStyle(document.documentElement).getPropertyValue('--text-serif').trim() || getComputedStyle(document.body).fontFamily}`;
    const linesOf = (s) => {
      let lines = 1, cur = '';
      for (const w of s.split(' ')) {
        const t = cur ? `${cur} ${w}` : w;
        if (meas.measureText(t).width > textW * 0.97 && cur) { lines++; cur = w; } else cur = t;
      }
      return lines;
    };
    const hs = KEEP.map((s) => linesOf(s) * lh), gap = (n ? 14 : 12) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.word }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: how big is an angle? Over 4,000 years ago the Babylonians split a full turn, once around, into 360 equal parts.',
    teach: 'Next: The Protractor Postulate.',
    ask: 'Why might a full turn have been split into 360 parts?',
    answer: 'Open for discussion (360 divides evenly by many numbers, and it is close to the number of days in a year). The next lesson measures angles in these degrees.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale;
    view(ctx, [-4.4, -4.4, 4.4, 4.4], { top: 60 * ui }, true);
    const rays = Array.from({ length: 36 }, (_, k) => Line([0, 0], AN.polar([0, 0], 4, k * 10), { stroke: K.muted, width: 1.6, z: 5 }));
    const n360 = M('360', [centerX(ctx), topY(ctx, 20)], { size: ctx.narrow ? 40 : 48 });
    await ctx.play(LaggedStart(rays.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.14 }));
    await ctx.play(Write(n360, { runTime: 1 }));
  });

  root.LESSON = { title: 'Rays and Angles', beats, tint: [] };
})(window);
