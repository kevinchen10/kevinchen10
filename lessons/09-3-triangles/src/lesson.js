// "Triangles": the opening quote, then the beats, written for someone meeting triangle areas for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (yacht) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold a base (and its numbers), pink an altitude (and every segment shown equal to it), teal the
// area being found and α, lavender a second piece (and LU, the second base of LOU), violet OS (LOU's second altitude);
// white outlines and letters, gray construction lines. The learner's guess yellow, the truth blue; green and red only mean
// right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, tween } = E;
  const TR = root.TRI;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5', truth: '#58C4DD' };
  // Colors in the words: α teal everywhere; each section adds its own segments with ctx.tint (inside $...$ only).
  const TINT = [['\\alpha', K.teal, 'tex']];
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
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set(mobs.flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  const outline = (pts, o = {}) => Poly(pts, Object.assign({ closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' }, o));
  const seg = (p, q, color, o = {}) => Line(p, q, Object.assign({ stroke: color, width: 4, z: 14 }, o));
  const labSize = (ctx) => (ctx.narrow ? 16 : 18);
  const nameSize = (ctx) => (ctx.narrow ? 17 : 19);
  // a label beside a world point: below, above, left or right of it, or at a heading in degrees, a few px away
  const lab = (ctx, tex, at, where, o = {}) => {
    const g = (o.gap ?? 10) * ctx.uiScale;
    const op = { at, size: o.size || labSize(ctx), color: o.color || K.text, z: o.z || 26 };
    if (where === 'below') Object.assign(op, { valign: 'top', dy: g });
    else if (where === 'above') Object.assign(op, { valign: 'bottom', dy: -g });
    else if (where === 'left') Object.assign(op, { align: 'right', dx: -g });
    else if (where === 'right') Object.assign(op, { align: 'left', dx: g });
    else if (typeof where === 'number') { const a = where * Math.PI / 180, k = g * 1.6; Object.assign(op, { dx: Math.cos(a) * k, dy: -Math.sin(a) * k }); }
    return new Label(tex, op);
  };
  // a vertex name (an upright capital) at a heading from its point
  const vname = (ctx, letter, at, deg, o = {}) => lab(ctx, `\\mathrm{${letter}}`, at, deg, Object.assign({ size: nameSize(ctx), gap: 9 }, o));
  const names = (ctx, list) => list.map(([l, p, d]) => vname(ctx, l, p, d));
  const rightMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 12 : 15, color: K.text, width: 2, right: true, fill: 0, label: '', z: 15 }, o));
  const mid = TR.mid;
  const along = (p, q, t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), lav = (s) => col(K.lav, s), violet = (s) => col(K.violet, s);
  const A_ = teal('\\alpha');
  const half = '\\tfrac{1}{2}';
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 2 : undefined }, o));
  const cardOf = (ctx, content, place) => CH9.card(ctx.scene, content, Object.assign({ place, size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right - 8 } : {}));
  // where the explore counter sits: just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);
  const padBox = (b, p = {}) => [b[0] - (p.l ?? 0), b[1] - (p.b ?? 0), b[2] + (p.r ?? 0), b[3] + (p.t ?? 0)];
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a copy of line `fromId` slides down into a new line `id` and turns into `tex` (TransformMatchingTex): what stays the same
  // keeps its place, what changes fades or flies in from `extra`
  function morphDown(ctx, eq, fromId, id, tex, o = {}) {
    const src = eq.line(fromId), at = typeof src.at === 'function' ? src.at() : src.at;
    const copy = new Label(src.content, { space: 'hud', at: at.slice(), align: src.align, valign: src.valign, size: src.size, color: src.color, z: 30 });
    ctx.scene.add(copy);
    const { label } = eq.add(tex, { id });
    return E.TransformMatchingTex(copy, label, Object.assign({ runTime: 1.3 }, o));
  }
  const region = (ctx, pts, o = {}) => CH9.region(ctx.scene, pts, Object.assign({ color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0, z: 10 }, o));
  const addRegion = (ctx, r) => ctx.scene.add(...r.mobs.filter((m) => m !== r.label));

  // ================================================================== the yacht (hook)
  const Y = TR.YACHT;
  // the yacht's parts follow S.yx, its offset along the water
  function buildYacht(ctx, x0, seaHalf = Y.sea[2]) {
    S.yx = x0;
    const sh = (p) => [p[0] + S.yx, p[1]];
    const live = (pts, o) => { const m = Poly(pts.map(sh), o); m.addUpdater(() => { m.pts = pts.map(sh); }); return m; };
    const y = (S.yacht = {});
    y.hull = live(Y.hull, { closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    y.keel = live(Y.keel, { closed: false, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    y.mast = live(Y.mast, { stroke: K.text, width: 3.5, z: 13 });
    y.boom = live(Y.boom, { stroke: K.text, width: 3.5, z: 13 });
    y.jib = region(ctx, () => Y.jib.map(sh), { width: 2, fill: K.text, z: 9 });
    y.sail = region(ctx, () => Y.sail.map(sh), { width: 2.5, z: 10 });
    y.sea = Line([-seaHalf, Y.sea[1]], [seaHalf, Y.sea[1]], { stroke: K.muted, width: 1.5, z: 8 });
    return y;
  }
  const yachtMobs = (y) => [y.hull, y.keel, y.mast, y.boom, y.jib.line, y.jib.fillMob, y.sail.line, y.sail.fillMob];
  beat('yacht', {
    learn: 'The Crossbow II, one of the fastest racing yachts ever, is said to have reached more than 50 miles per hour.',
    teach: 'Watch the yacht sail in from the right.',
    ask: 'How fast is the Crossbow II said to have sailed?',
    answer: 'More than 50 miles per hour: it is one of the fastest racing yachts ever.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const y = buildYacht(ctx, Y.from);
    camNow(ctx, Y.box);
    await ctx.play(Create(y.sea, { runTime: 0.8 }));
    ctx.scene.add(...yachtMobs(y));
    // the wake: two gray strokes trailing from the stern, drawn once the yacht has arrived
    y.wake = [Poly([[4.2, -3.05], [5.2, -2.95], [6.4, -3.0]], { stroke: K.muted, width: 1.5, z: 8 }), Poly([[3.9, -3.3], [5.0, -3.4], [6.2, -3.35]], { stroke: K.muted, width: 1.5, z: 8 })];
    await ctx.play(tween(S, { yx: 0 }, { runTime: 2.4 }));
    await ctx.play(LaggedStart(y.wake.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
  });

  beat('classes', {
    learn: 'Racing yachts are sorted into classes by what affects their speed. One of those things is the area of their sails.',
    teach: 'Watch the two sails pulse.',
    ask: 'What is one of the things that sorts racing yachts into classes?',
    answer: 'The area of their sails (it affects how fast they go).',
  }, async (ctx) => {
    ctx.say();
    const y = S.yacht;
    for (let k = 0; k < 2; k++) {
      await ctx.play(AnimGroup([y.sail.fill(K.text, { opacity: 0.35, runTime: 0.45 }), y.jib.fill(K.text, { opacity: 0.35, runTime: 0.45 })]));
      await ctx.play(AnimGroup([y.sail.fill(K.text, { opacity: 0, runTime: 0.45 }), y.jib.fill(K.text, { opacity: 0, runTime: 0.45 })]));
    }
  });

  beat('mainsail', {
    learn: 'Since 1920 most sails have been triangles. The big *mainsail* hangs on the upright *mast*, and its bottom edge runs along a pole, the *boom*.',
    teach: 'Watch the mast and boom light up.',
    ask: 'Which sail is the mainsail, and what holds it?',
    answer: 'The big triangle behind the mast. It hangs on the upright mast, and its bottom edge runs along the boom.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yacht, sz = ctx.narrow ? 14 : 16;
    // world-anchored words: "mast" above the mast's top, "boom" past the boom's end
    y.words = [
      new Label('\\text{mast}', { at: [-1, 3.6], valign: 'bottom', dy: -6 * ctx.uiScale, size: sz, color: K.muted, z: 26 }),
      new Label('\\text{boom}', { at: [3.05, -2.2], align: 'left', dx: 10 * ctx.uiScale, size: sz, color: K.muted, z: 26 }),
    ];
    await ctx.play(y.sail.fill(K.teal, { opacity: 0.3, runTime: 0.8 }));
    await ctx.play(AnimGroup([ShowPassingFlash(y.mast, { color: K.text, strokeWidth: 6, runTime: 0.9 }), Write(y.words[0], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([ShowPassingFlash(y.boom, { color: K.text, strokeWidth: 6, runTime: 0.9 }), Write(y.words[1], { runTime: 0.6 })]));
  });

  beat('right-angle', {
    learn: 'The mast stands straight up from the boom: they meet at a right angle. So the mainsail is a *right triangle*.',
    teach: 'Watch the right angle appear.',
    ask: 'Why is the mainsail a right triangle?',
    answer: 'Its mast edge and its boom edge meet at a right angle.',
  }, async (ctx) => {
    ctx.say();
    const s = Y.sail;
    S.yacht.right = rightMark(ctx, s[1], s[2], s[0]);
    await ctx.play(S.yacht.right.show());
    await ctx.play(Indicate(S.yacht.right, { scale: 1.3, runTime: 0.8 }));
  });

  const SAIL_OPTS = [{ id: 'one', text: '1 edge' }, { id: 'two', text: '2 edges' }, { id: 'three', text: 'All 3 edges' }];
  beat('sail-guess', {
    learn: 'To find the mainsail\'s area, how few of its edges must we measure? Guess now; we\'ll check at the end.',
    teach: 'Tap 1 edge, 2 edges or all 3 edges below.',
    ask: 'How few of the mainsail\'s edges must be measured to find its area?',
    answer: 'Held until the end of the lesson. (Two: the legs, along the mast and the boom.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SAIL_OPTS));
    await ctx.play(cam(ctx, Y.box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    S.sailGuess = await ctx.ask(w, { default: 'two' });
    tell(ctx, 'Your guess is kept. Once we can find a triangle\'s area, we\'ll come back to the sail and check it.', 'Your guess is kept for the end.');
    await ctx.wait(1.5);
  });

  // ================================================================== the right triangle: half a rectangle
  const RT = TR.RT;
  const rtBox = (ctx) => padBox(RT.box, { r: ctx.narrow ? 0.2 : 0 });
  beat('right-tri', {
    learn: 'Here is the sail on its own as right △ABC, with its right angle at B. Its *legs*, the sides that form the right angle, are $\\overline{AB}$ and $\\overline{BC}$.',
    teach: 'Watch the sail become △ABC.',
    ask: 'What are the legs of right triangle ABC?',
    answer: 'AB and BC, the two sides that form the right angle at B.',
  }, async (ctx) => {
    ctx.tint([['AB', K.pink, 'tex'], ['BC', K.gold, 'tex']]);
    ctx.say();
    const y = S.yacht;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([y.hull, y.keel, y.mast, y.boom, y.jib.mobs, y.sea, y.wake, y.words, y.right], 0.6)]));
    const t = (S.rt = {});
    t.reg = y.sail;
    await ctx.play(AnimGroup([t.reg.moveTo([RT.A, RT.B, RT.C], { runTime: 1.4 }), cam(ctx, rtBox(ctx), null, 1.4)]));
    t.names = names(ctx, [['A', RT.A, 120], ['B', RT.B, 225], ['C', RT.C, -45]]);
    t.right = rightMark(ctx, RT.B, RT.C, RT.A);
    t.ab = seg(RT.A, RT.B, K.pink);
    t.bc = seg(RT.B, RT.C, K.gold);
    await ctx.play(AnimGroup([LaggedStart(t.names.map((n) => Write(n, { runTime: 0.5 })), { lagRatio: 0.3 }), t.right.show()]));
    await ctx.play(Create(t.ab, { runTime: 0.7 }));
    await ctx.play(Create(t.bc, { runTime: 0.7 }));
  });

  // the unit squares under the slanted side: whole ones inside, cut ones gray
  function sailCells() {
    const A = RT.A, C = RT.C, side = (p) => (C[0] - A[0]) * (p[1] - A[1]) - (C[1] - A[1]) * (p[0] - A[0]);
    const sB = Math.sign(side(RT.B)), whole = [], cut = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const x0 = RT.B[0] + i, y0 = RT.B[1] + j, y1 = Math.min(y0 + 1, RT.A[1]);
      if (y0 >= RT.A[1]) continue;
      const pts = [[x0, y0], [x0 + 1, y0], [x0 + 1, y1], [x0, y1]];
      const s = pts.map((p) => Math.sign(side(p)) * sB);
      if (s.every((v) => v >= 0)) whole.push(pts);
      else if (s.some((v) => v > 0)) cut.push(pts);
    }
    return { whole, cut };
  }
  beat('need', {
    learn: 'Counting unit squares won\'t work: the slanted side $\\overline{AC}$ cuts many of them into odd pieces. So far, only rectangles have an area rule.',
    teach: 'Watch AC cut the unit squares.',
    ask: 'Why can\'t we find the triangle\'s area by counting unit squares?',
    answer: 'The slanted side AC cuts many squares into odd pieces that don\'t count up neatly. Our only area rule so far is for rectangles.',
  }, async (ctx) => {
    ctx.say();
    const t = S.rt, c = sailCells();
    t.grid = CH9.grid(ctx.scene, RT.B, [1, 0], [0, 1], 5, 4.5, { color: K.muted, width: 1, z: 3 });
    t.whole = c.whole.map((p) => CH9.region(ctx.scene, p, { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.3, z: 4 }));
    t.cut = c.cut.map((p) => CH9.region(ctx.scene, p, { color: K.muted, width: 0, fill: K.muted, fillOpacity: 0.55, z: 4 }));
    await ctx.play(AnimGroup([t.reg.fill(K.teal, { opacity: 0, runTime: 0.5 }), t.grid.showLines({ runTime: 0.9 })]));
    await ctx.play(LaggedStart(t.whole.map((r) => FadeIn(r.fillMob, { runTime: 0.3 })), { lagRatio: 0.15 }));
    await ctx.play(LaggedStart(t.cut.map((r) => FadeIn(r.fillMob, { runTime: 0.3 })), { lagRatio: 0.2 }));
    await ctx.play(ShowPassingFlash(t.reg.line, { color: K.text, strokeWidth: 5, runTime: 1 }));
  });

  const IDEA_OPTS = [{ id: 'rect', text: 'A rectangle' }, { id: 'bigger', text: 'A bigger triangle' }, { id: 'trap', text: 'A trapezoid' }];
  const IDEA_SAY = {
    rect: 'A rectangle. The copy fills the empty corner across from B, and the two triangles share the side $\\overline{AC}$.',
    bigger: 'Laid along $\\overline{AC}$, the copy doesn\'t stretch a side; it fills the empty corner across from B and makes four sides: a rectangle.',
    trap: 'A trapezoid has only one pair of parallel sides. Here both pairs are parallel and the corners are right angles: a rectangle.',
  };
  // the copy waits beside the triangle (below it on a phone), then turns halfway around into the corner across from B
  const copyOff = (ctx) => (ctx.narrow ? [0, -5.6] : [6.4, 0]);
  const ideaBox = (ctx) => { const o = copyOff(ctx); return TR.join(rtBox(ctx), [RT.box[0] + o[0], RT.box[1] + o[1], RT.box[2] + o[0], RT.box[3] + o[1]]); };
  beat('idea-guess', {
    learn: 'Here is a lavender copy of △ABC. Turn it halfway around and lay it along $\\overline{AC}$. What shape do the two triangles make together?',
    teach: 'Tap one of the three shapes below.',
    ask: 'A copy of △ABC is turned halfway around and laid along AC. What shape do the two make?',
    answer: 'A rectangle: the copy fills the corner across from B.',
  }, async (ctx) => {
    ctx.say();
    const t = S.rt, o = copyOff(ctx);
    await ctx.play(AnimGroup([fadeOf([t.grid.mobs, t.whole.map((r) => r.mobs), t.cut.map((r) => r.mobs)], 0.5), t.reg.fill(K.teal, { opacity: 0.3, runTime: 0.6 })]));
    const w = (S.opts = options(ctx, IDEA_OPTS));
    t.copy = region(ctx, TR.place([RT.A, RT.B, RT.C], 1, o), { color: K.text, fill: K.lav, fillOpacity: 0.35, z: 9 });
    await ctx.play(cam(ctx, ideaBox(ctx), { bottom: w.inset().bottom }, 1));
    await ctx.play(t.copy.show({ runTime: 1 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'rect' });
    tell(ctx, IDEA_SAY[g] || IDEA_SAY.rect, 'The two make a rectangle.');
    await ctx.play(w.reveal('rect'));
    const M = mid(RT.A, RT.C);
    await ctx.play(t.copy.isometry({ turn: 180, about: [M[0] + o[0], M[1] + o[1]], shift: [-o[0], -o[1]] }, { runTime: 1.6 }));
    await ctx.play(cam(ctx, rtBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.wait(1);
  });

  beat('construct', {
    learn: 'To be sure, build it. A rectangle\'s opposite sides are parallel, so draw parallels to $\\overline{BC}$ through A and to $\\overline{AB}$ through C. They meet at D.',
    teach: 'Watch two parallels meet at D.',
    ask: 'How is the fourth corner D found exactly?',
    answer: 'A rectangle\'s opposite sides are parallel, so D is where two lines cross: the one through A parallel to BC, and the one through C parallel to AB.',
  }, async (ctx) => {
    ctx.say();
    const t = S.rt;
    await ctx.play(AnimGroup([S.opts.hide(), t.copy.hide(), cam(ctx, rtBox(ctx), null, 0.8)]));
    t.par = [Line([RT.A[0] - 0.8, RT.A[1]], [RT.D[0] + 0.9, RT.D[1]], { stroke: K.muted, width: 1.5, z: 9 }), Line([RT.C[0], RT.C[1] - 0.8], [RT.D[0], RT.D[1] + 0.9], { stroke: K.muted, width: 1.5, z: 9 })];
    await ctx.play(Create(t.par[0], { runTime: 0.9 }));
    await ctx.play(Create(t.par[1], { runTime: 0.9 }));
    t.dot = new Dot(RT.D, { r: 4, z: 16 });
    t.dname = vname(ctx, 'D', RT.D, 45);
    await ctx.play(AnimGroup([FadeIn(t.dot, { runTime: 0.4 }), Write(t.dname, { runTime: 0.5 })]));
  });

  beat('rectangle', {
    learn: 'ABCD\'s opposite sides are parallel: it\'s a parallelogram. Consecutive angles add to 180°, so with B at 90°, all four are 90°: a rectangle.',
    teach: 'Watch right angles at A, C, D.',
    ask: 'Why is ABCD a rectangle?',
    answer: 'Its opposite sides are parallel, so it is a parallelogram; by the Parallelogram Angles Property consecutive angles add to 180°, so with B = 90° every angle is 90°: a rectangle.',
  }, async (ctx) => {
    ctx.say();
    const t = S.rt;
    t.ad = Line(RT.A, RT.D, { stroke: K.text, width: 2.5, z: 11 });
    t.dc = Line(RT.D, RT.C, { stroke: K.text, width: 2.5, z: 11 });
    await ctx.play(AnimGroup([Create(t.ad, { runTime: 0.7 }), Create(t.dc, { runTime: 0.7 }), FadeOut(t.par, { runTime: 0.7 })]));
    t.marks = [rightMark(ctx, RT.A, RT.B, RT.D), rightMark(ctx, RT.C, RT.D, RT.B), rightMark(ctx, RT.D, RT.A, RT.C)];
    await ctx.play(LaggedStart(t.marks.map((m) => m.show()), { lagRatio: 0.5 }));
  });

  beat('halves', {
    learn: 'Opposite sides of a parallelogram are equal, and $\\overline{AC}$ is shared, so △ABC ≅ △CDA by S.S.S. By the Area Postulate, their areas are equal.',
    teach: 'Watch the matching sides get their marks.',
    ask: 'Why do the two triangles have equal areas?',
    answer: 'AB = CD and BC = DA (opposite sides of a parallelogram), and AC is shared, so △ABC ≅ △CDA by S.S.S.; part (a) of the Area Postulate gives them equal areas.',
  }, async (ctx) => {
    ctx.tint([['CD', K.pink, 'tex'], ['DA', K.gold, 'tex']]);
    ctx.say();
    const t = S.rt;
    t.cda = region(ctx, [RT.C, RT.D, RT.A], { color: K.text, width: 0, fill: K.lav, fillOpacity: 0.35, z: 9 });
    t.cd = seg(RT.C, RT.D, K.pink); t.da = seg(RT.D, RT.A, K.gold);
    t.ticks = [CH5.ticks(ctx.scene, RT.A, RT.B, 1, { color: K.text }), CH5.ticks(ctx.scene, RT.C, RT.D, 1, { color: K.text }),
      CH5.ticks(ctx.scene, RT.B, RT.C, 2, { color: K.text }), CH5.ticks(ctx.scene, RT.D, RT.A, 2, { color: K.text })];
    t.ac = Line(RT.A, RT.C, { stroke: K.text, width: 2.5, z: 13 });
    await ctx.play(FadeIn(t.cda.fillMob, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Create(t.cd, { runTime: 0.6 }), t.ticks[0].show(), t.ticks[1].show()]));
    await ctx.play(AnimGroup([Create(t.da, { runTime: 0.6 }), t.ticks[2].show(), t.ticks[3].show()]));
    ctx.scene.add(t.ac);
    await ctx.play(ShowPassingFlash(t.ac, { color: K.text, strokeWidth: 6, runTime: 1 }));
  });

  const RECT_EQ = `${A_} ABCD = ${pink('AB')} \\cdot ${gold('BC')}`;
  beat('half', {
    learn: 'By the Rectangle Area Postulate, $\\alpha ABCD = AB \\cdot BC$. The two equal halves fill it, so $2 \\cdot \\alpha\\triangle ABC = AB \\cdot BC$.',
    teach: 'Watch αABCD turn into 2 · α△ABC.',
    ask: 'What equation do the rectangle and its two halves give?',
    answer: 'αABCD = AB · BC (base times altitude), and αABCD is twice α△ABC, so 2 · α△ABC = AB · BC.',
  }, async (ctx) => {
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, rtBox(ctx), eq.inset(), 0.8));
    await ctx.play(eq.add(RECT_EQ, { id: 'r' }).anim);
    await ctx.wait(0.3);
    // the rectangle's area is two triangles' areas: αABCD becomes 2 · α△ABC, the right side stays
    await ctx.play(morphDown(ctx, eq, 'r', 'h', `2 \\cdot ${A_}\\triangle ABC = ${pink('AB')} \\cdot ${gold('BC')}`));
  });

  beat('halve', {
    learn: 'Halve both sides: $\\alpha\\triangle ABC = \\tfrac12 \\cdot AB \\cdot BC$. A right triangle is half of the rectangle built on its legs.',
    teach: 'Watch the 2 move across and become ½.',
    ask: 'What is α△ABC?',
    answer: 'Dividing both sides by 2: α△ABC = ½ · AB · BC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('h', `${A_}\\triangle ABC = ${half} \\cdot ${pink('AB')} \\cdot ${gold('BC')}`, { runTime: 1.3 }));
    await ctx.play(S.rt.reg.flash());
  });

  const RIGHT_THM = { name: 'Right Triangle Area Theorem', text: 'Every right triangle\'s area equals half of its two legs\' lengths multiplied together.' };
  beat('right-thm', {
    learn: 'That\'s the *Right Triangle Area Theorem*: a right triangle\'s area is half of its two legs\' lengths multiplied together.',
    teach: 'Read the theorem on the card.',
    ask: 'What does the Right Triangle Area Theorem say?',
    answer: 'Every right triangle\'s area equals half of its two legs\' lengths multiplied together: α = ½ · AB · BC here.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, RIGHT_THM, 'bottom'));
    await ctx.play(cam(ctx, rtBox(ctx), ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // ================================================================== any triangle: the altitude
  const GT = TR.GT;
  const gtNames = (ctx) => names(ctx, [['A', GT.A, 210], ['B', GT.B, 90], ['C', GT.C, -30]]);
  beat('not-right', {
    learn: 'Most triangles have no right angle, so no side stands straight up from another. Which segment would stand straight up from a side?',
    teach: 'Look for a right angle in the new triangle.',
    ask: 'Why can\'t the Right Triangle Area Theorem be used on this triangle directly?',
    answer: 'It has no right angle, so it has no legs: no side stands straight up from another.',
  }, async (ctx) => {
    ctx.tint([['AB', null], ['BC', null], ['CD', null], ['DA', null]]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, GT.box);
    const g = (S.gt = {});
    g.reg = region(ctx, [GT.A, GT.B, GT.C], { fillOpacity: 0 });
    g.names = gtNames(ctx);
    await ctx.play(Create(g.reg.line, { runTime: 1.2 }));
    addRegion(ctx, g.reg);
    await ctx.play(LaggedStart(g.names.map((n) => Write(n, { runTime: 0.5 })), { lagRatio: 0.3 }));
    g.q = [lab(ctx, '?', GT.A, 30, { color: K.muted, gap: 18 }), lab(ctx, '?', GT.B, -90, { color: K.muted, gap: 22 }), lab(ctx, '?', GT.C, 150, { color: K.muted, gap: 18 })];
    await ctx.play(LaggedStart(g.q.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  beat('altitude', {
    learn: 'As in a rectangle, a triangle\'s *altitude* meets its *base* at a right angle. It runs from a vertex to the line through the opposite side, the base.',
    teach: 'Watch BD drop from B onto AC.',
    ask: 'What is an altitude of a triangle, and what is its base?',
    answer: 'A segment from a vertex that meets the line through the opposite side at a right angle; that side is its base. Here BD is the altitude to base AC.',
  }, async (ctx) => {
    ctx.tint([['AC', K.gold, 'tex'], ['BD', K.pink, 'tex'], ['base', K.gold, 'text'], ['altitude', K.pink, 'text']]);
    ctx.say();
    const g = S.gt;
    await ctx.play(fadeOf(g.q, 0.4));
    g.ac = seg(GT.A, GT.C, K.gold);
    await ctx.play(Create(g.ac, { runTime: 0.8 }));
    g.alt = CH9.altitude(ctx.scene, GT.B, GT.A, GT.C, { color: K.pink, width: 4, foot: { name: 'D', size: nameSize(ctx) } });
    await ctx.play(g.alt.show({ runTime: 1.2 }));
  });

  const OT = TR.OT;
  const OUT_OPTS = [{ id: 'inside', text: 'Inside AC' }, { id: 'outside', text: 'Past C, on line AC' }, { id: 'at-c', text: 'Exactly at C' }];
  const OUT_SAY = {
    outside: 'Right: the angle at C is obtuse, so B hangs out past C. The perpendicular from B lands on line $\\overline{AC}$ extended, outside the triangle.',
    inside: 'B hangs out past C, because the angle at C is obtuse. So the perpendicular from B lands past C, outside the triangle.',
    'at-c': 'Only if the angle at C were a right angle. It is obtuse, so the perpendicular from B lands past C.',
  };
  beat('outside-guess', {
    learn: 'This triangle leans far over. Where does the altitude from B meet the line of its base $\\overline{AC}$?',
    teach: 'Tap inside AC, past C or exactly at C below.',
    ask: 'In the leaning triangle, where does the altitude from B meet the line of AC?',
    answer: 'Past C, on line AC extended: the angle at C is obtuse, so the altitude lies outside the triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const o = (S.ot = {});
    o.reg = region(ctx, [OT.A, OT.B, OT.C]);
    o.ac = seg(OT.A, OT.C, K.gold);
    o.names = names(ctx, [['A', OT.A, 200], ['B', OT.B, 60], ['C', OT.C, -110]]);
    const w = (S.opts = options(ctx, OUT_OPTS));
    camNow(ctx, OT.box, { bottom: w.inset().bottom });
    await ctx.play(Create(o.reg.line, { runTime: 1.1 }));
    addRegion(ctx, o.reg);
    await ctx.play(AnimGroup([Create(o.ac, { runTime: 0.7 }), LaggedStart(o.names.map((n) => Write(n, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'outside' });
    tell(ctx, OUT_SAY[g] || OUT_SAY.outside, 'The altitude lands past C.');
    await ctx.play(w.reveal('outside'));
    o.alt = CH9.altitude(ctx.scene, OT.B, OT.A, OT.C, { color: K.pink, width: 4, foot: { name: 'E', size: nameSize(ctx) } });
    await ctx.play(o.alt.show({ runTime: 1.4 }));
    await ctx.wait(1.5);
  });

  beat('three-cases', {
    learn: 'So an altitude can lie inside the triangle, be a side (a right triangle\'s leg), or lie outside. We want one rule for all three.',
    teach: 'Compare the three altitudes.',
    ask: 'Where can an altitude of a triangle lie?',
    answer: 'Inside the triangle, along one of its sides (in a right triangle), or outside it (when the angle at the base is obtuse).',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx, 0.5);
    ctx.say();
    const cs = TR.CASES(ctx.narrow), sz = ctx.narrow ? 14 : 16;
    const words = ['inside', 'a side', 'outside'];
    S.cases = cs.map((c, i) => {
      const reg = region(ctx, c.pts, { width: 2 });
      const base = seg(c.a, c.b, K.gold, { width: 3.5 });
      // a right triangle's leg is its altitude: it gets the same right-angle mark as the other two
      const leg = i === 1 ? seg(c.apex, c.a, K.pink, { width: 3.5 }) : null, mark = i === 1 ? rightMark(ctx, c.a, c.b, c.apex, { rpx: 16, color: K.pink }) : null;
      const alt = i === 1 ? { show: () => AnimGroup([Create(leg, { runTime: 0.6 }), mark.show()]) } : CH9.altitude(ctx.scene, c.apex, c.a, c.b, { color: K.pink, width: 3.5 });
      const low = Math.min(...c.pts.map((p) => p[1]));
      const word = new Label(`\\text{${words[i]}}`, { at: [(Math.min(...c.pts.map((p) => p[0])) + Math.max(...c.pts.map((p) => p[0]))) / 2, low], valign: 'top', dy: 12 * ctx.uiScale, size: sz, color: K.muted, z: 26 });
      return { reg, base, alt, word };
    });
    const all = cs.flatMap((c) => c.pts);
    const b = TR.box(all);
    camNow(ctx, [b[0] - 0.4, b[1] - (ctx.narrow ? 1.0 : 0.9), b[2] + 0.4, b[3] + 0.4]);
    for (const c of S.cases) {
      await ctx.play(AnimGroup([Create(c.reg.line, { runTime: 0.6 }), Create(c.base, { runTime: 0.6 })]));
      await ctx.play(AnimGroup([c.alt.show({ runTime: 0.7 }), Write(c.word, { runTime: 0.5 })]));
    }
  });

  // ================================================================== the general formula (inside case)
  function buildGT(ctx) {
    const g = (S.gt = {});
    g.reg = region(ctx, [GT.A, GT.B, GT.C]);
    g.ac = seg(GT.A, GT.C, K.gold);
    g.names = gtNames(ctx);
    g.alt = CH9.altitude(ctx.scene, GT.B, GT.A, GT.C, { color: K.pink, width: 4, foot: { name: 'D', size: nameSize(ctx) } });
    return g;
  }
  beat('split', {
    learn: 'Back to △ABC, whose altitude $\\overline{BD}$ lies inside. It splits the triangle into two right triangles, △ADB and △BDC. Those we can do.',
    teach: 'Watch BD split the triangle in two.',
    ask: 'How does the altitude BD help?',
    answer: 'It splits △ABC into two right triangles, △ADB and △BDC, whose areas the Right Triangle Area Theorem gives.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const g = buildGT(ctx);
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    camNow(ctx, GT.box, eq.inset());
    await ctx.play(Create(g.reg.line, { runTime: 0.9 }));
    addRegion(ctx, g.reg);
    await ctx.play(AnimGroup([Create(g.ac, { runTime: 0.6 }), LaggedStart(g.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(g.alt.show({ runTime: 0.9 }));
    g.adb = region(ctx, [GT.A, GT.D, GT.B], { width: 0, fill: K.teal, fillOpacity: 0.35, z: 8 });
    g.bdc = region(ctx, [GT.B, GT.D, GT.C], { width: 0, fill: K.lav, fillOpacity: 0.35, z: 8 });
    await ctx.play(FadeIn(g.adb.fillMob, { runTime: 0.7 }));
    await ctx.play(FadeIn(g.bdc.fillMob, { runTime: 0.7 }));
    g.rights = [rightMark(ctx, GT.D, GT.A, GT.B, { color: K.pink }), rightMark(ctx, GT.D, GT.C, GT.B, { color: K.pink })];
    await ctx.play(AnimGroup(g.rights.map((m) => Indicate(m, { scale: 1.3, runTime: 0.7 }))));
  });

  const BD = pink('BD'), AC = gold('AC');
  beat('sum', {
    learn: 'By the Area Postulate the two pieces add up. Each piece is a right triangle, so each area is half of its two legs\' lengths multiplied together.',
    teach: 'Watch each piece become ½ · leg · leg.',
    ask: 'What are the areas of the two pieces?',
    answer: 'α△ADB = ½ · AD · BD and α△BDC = ½ · DC · BD (each a right triangle with legs along BD and AC), and α△ABC is their sum.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.add(`${A_}\\triangle ABC = ${teal('\\alpha\\triangle ADB')} + ${lav('\\alpha\\triangle BDC')}`, { id: 's' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('s', `${A_}\\triangle ABC = ${half} \\cdot AD \\cdot ${BD} + ${half} \\cdot DC \\cdot ${BD}`, { runTime: 1.5 }));
  });

  beat('factor', {
    learn: 'Both terms share $\\tfrac12 \\cdot BD$. Take it out front, the distributive property used backward: $\\alpha\\triangle ABC = \\tfrac12 \\cdot BD\\,(AD + DC)$.',
    teach: 'Watch ½ · BD come out front.',
    ask: 'How do the two terms combine?',
    answer: 'Both have the factor ½ · BD, so by the distributive property α△ABC = ½ · BD(AD + DC).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('s', `${A_}\\triangle ABC = ${half} \\cdot ${BD}\\,(AD + DC)`, { runTime: 1.4 }));
  });

  beat('betweenness', {
    learn: 'D is between A and C, so $AD + DC = AC$ by the Betweenness of Points Theorem. That makes $\\alpha\\triangle ABC = \\tfrac12 \\cdot BD \\cdot AC$.',
    teach: 'Watch AD + DC become AC.',
    ask: 'Why is AD + DC equal to AC?',
    answer: 'D lies between A and C, so by the Betweenness of Points Theorem AD + DC = AC; then α△ABC = ½ · BD · AC.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([ShowPassingFlash(S.gt.ac, { color: K.gold, strokeWidth: 7, runTime: 1 }), S.eqs.replace('s', `${A_}\\triangle ABC = ${half} \\cdot ${BD} \\cdot ${AC}`, { runTime: 1.3 })]));
  });

  const AREA_THM = { name: 'Triangle Area Theorem', text: `Every triangle\'s area equals half of a base\'s length multiplied by the length of the altitude drawn to that base: $${A_} = \\tfrac12\\,${gold('b')}\\,${pink('h')}$. Any side may be the base.` };
  beat('area-thm', {
    learn: 'That\'s the *Triangle Area Theorem*: half of any base times its altitude. Any side can be the base, with the altitude drawn to it.',
    teach: 'Read the theorem on the card.',
    ask: 'What does the Triangle Area Theorem say?',
    answer: 'Every triangle\'s area is half of a base\'s length times the length of the altitude to that base, α = ½ b h, and any side may be the base.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, AREA_THM, 'bottom'));
    await ctx.play(cam(ctx, GT.box, ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // ================================================================== the confession: only the inside case was proved
  beat('confess', {
    learn: 'I have to confess: we proved this only when the altitude falls inside. When it falls outside, a similar proof subtracts areas instead.',
    teach: 'Look at the outside altitude again.',
    ask: 'Which case did the proof cover, and which did it leave out?',
    answer: 'Only the case with the altitude inside. When it falls outside, the triangle is a big right triangle minus a small one, and a similar proof subtracts their areas.',
  }, async (ctx) => {
    ctx.tint([['base', null], ['altitude', null]]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, OT.box);
    const o = (S.ot = {});
    o.reg = region(ctx, [OT.A, OT.B, OT.C]);
    o.ac = seg(OT.A, OT.C, K.gold);
    o.names = names(ctx, [['A', OT.A, 200], ['B', OT.B, 60], ['C', OT.C, -110]]);
    o.alt = CH9.altitude(ctx.scene, OT.B, OT.A, OT.C, { color: K.pink, width: 4, foot: { name: 'E', size: nameSize(ctx) } });
    await ctx.play(Create(o.reg.line, { runTime: 0.9 }));
    addRegion(ctx, o.reg);
    await ctx.play(AnimGroup([Create(o.ac, { runTime: 0.6 }), LaggedStart(o.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(o.alt.show({ runTime: 1 }));
    o.big = region(ctx, [OT.A, OT.B, OT.E], { width: 0, fill: K.teal, fillOpacity: 0.25, z: 7 });
    o.small = region(ctx, [OT.C, OT.B, OT.E], { width: 0, fill: K.lav, fillOpacity: 0.5, z: 8 });
    await ctx.play(FadeIn(o.big.fillMob, { runTime: 0.7 }));
    await ctx.play(FadeIn(o.small.fillMob, { runTime: 0.7 }));
    await ctx.play(o.small.flash());
  });

  // ================================================================== slide B along a parallel (live): same base, same altitude, same area
  const LV = TR.LIVE;
  const SPOTS = 3;
  beat('live-base', {
    learn: 'Slide B along the dashed line, which is parallel to $\\overline{AC}$. Watch the altitude and the area, even when the altitude falls outside.',
    teach: 'Drag the white dot B to 3 spots.',
    ask: 'As B slides along a line parallel to AC, what happens to the base, the altitude and the area?',
    answer: 'Nothing: the base stays 7, the altitude stays 4.5 (the distance between the parallel lines), so the area stays 15.75, even when the altitude falls outside.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const d = (S.lv = { B: GT.B.slice() });
    const B = () => d.B;
    d.track = Line([LV.x0, LV.y], [LV.x1, LV.y], { stroke: K.muted, width: 1.5, dash: '6 5', z: 6 });
    d.reg = region(ctx, () => [GT.A, B(), GT.C], { fillOpacity: 0.25 });
    d.ac = seg(GT.A, GT.C, K.gold);
    d.names = [vname(ctx, 'A', GT.A, 210), vname(ctx, 'C', GT.C, -30)];
    d.bname = new Label('\\mathrm{B}', { at: B, dy: -22 * ctx.uiScale, size: nameSize(ctx), color: K.text, z: 26 });
    d.alt = CH9.altitude(ctx.scene, B, GT.A, GT.C, { color: K.pink, width: 4, foot: { name: 'D', size: nameSize(ctx) } });
    const ro = (S.lro = CH9.readout(ctx.scene, [
      { id: 'b', tex: 'AC', color: K.gold, dp: 2, value: () => GT.AC, max: 10 },
      { id: 'h', tex: 'BD', color: K.pink, dp: 2, value: () => d.alt.len(), max: 10 },
      { id: 'a', tex: '\\alpha\\triangle ABC', color: K.teal, dp: 2, value: () => CH9.area([GT.A, B(), GT.C]), max: 99.99 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    S.counter = T(`spots tried: 0 of ${SPOTS}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camNow(ctx, LV.box, ins(ro.inset(), counterIns(ctx)));
    ctx.scene.add(d.reg.fillMob, d.reg.line, d.ac, ...d.names, d.bname);
    await ctx.play(AnimGroup([Create(d.track, { runTime: 0.8 }), d.alt.show({ runTime: 0.8 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const spots = [];
    let outside = false;
    const doneNow = () => spots.length >= SPOTS && outside;
    const h = (S.handle = CH9.handle(ctx.scene, GT.B, {
      id: 'B', label: 'The white dot at B: drag it along the dashed line', project: (q) => [q[0], LV.y], bounds: [LV.x0, LV.y, LV.x1, LV.y], keyStep: 0.5,
      onRelease: (v) => {
        if (spots.every((x) => Math.abs(x - v[0]) > 0.4) && Math.abs(v[0] - GT.B[0]) > 0.4) spots.push(v[0]);
        if (v[0] < GT.A[0] || v[0] > GT.C[0]) outside = true;
        ctx.store.B = v.slice(); ctx.store.n = spots.length; ctx.store.out = outside;
        S.counter.setContent(`spots tried: ${Math.min(spots.length, SPOTS)} of ${SPOTS}`);
        try {
          if (doneNow()) tell(ctx, 'At every spot the base stayed 7 and the altitude 4.5, so the area stayed 15.75, inside or outside.', 'The area never changed.');
          else if (spots.length >= SPOTS) tell(ctx, 'Now try a spot past A or past C, so the altitude falls outside the triangle.', 'Now drag B past A or past C.');
        } catch (e) { /* the beat has moved on */ }
        ctx.poke();
      },
    }));
    h.on((v) => { d.B = v.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.B) h.setDraft(ctx.store.B);
      S.counter.setContent(`spots tried: ${Math.min(ctx.store.n || 0, SPOTS)} of ${SPOTS}`);
      h.lock();
      return;
    }
    await ctx.explore({ done: doneNow, progress: () => spots.length });
    h.lock();
    await moveOn(ctx);
  });

  const COROLLARY = { name: 'Equal Areas Corollary', text: 'Two triangles whose bases are equal and whose altitudes are equal have the same area.' };
  beat('corollary', {
    learn: 'B stayed on a line parallel to $\\overline{AC}$, so the altitude stayed 4.5. Same base, same altitude, same area: the *Equal Areas Corollary*.',
    teach: 'Read the corollary on the card.',
    ask: 'What does the Equal Areas Corollary say, and why is it true?',
    answer: 'Two triangles whose bases are equal and whose altitudes are equal have the same area, since each area is ½ · base · altitude.',
  }, async (ctx) => {
    ctx.say();
    const d = S.lv;
    // the learner's last triangle goes too, so the three copies below stand apart
    await ctx.play(AnimGroup([S.lro.hide(), FadeOut(S.counter, { runTime: 0.4 }), S.handle.hide(), d.alt.hide(), FadeOut(d.bname, { runTime: 0.4 }), fadeOf([d.reg.line, d.reg.fillMob], 0.5)]));
    const xs = [-5, -0.8, 4.8];
    d.ghosts = xs.map((x) => region(ctx, [GT.A, [x, LV.y], GT.C], { width: 1.5, fill: K.teal, fillOpacity: 0.15, z: 9 }));
    const card = (S.card = cardOf(ctx, COROLLARY, 'bottom'));
    await ctx.play(cam(ctx, LV.box, card.inset(), 0.8));
    await ctx.play(LaggedStart(d.ghosts.map((g) => g.show({ runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // ================================================================== triangle LOU: two bases, two altitudes, one area
  const LO = TR.LOU;
  function buildLOU(ctx) {
    const l = (S.lou = {});
    l.reg = region(ctx, [LO.L, LO.O, LO.U]);
    l.ou = seg(LO.O, LO.U, K.gold);
    l.names = names(ctx, [['L', LO.L, 90], ['O', LO.O, 200], ['U', LO.U, -20]]);
    l.alt = CH9.altitude(ctx.scene, LO.L, LO.O, LO.U, { color: K.pink, width: 4, foot: { name: 'T', size: nameSize(ctx), nameDeg: -90 } });
    l.l7 = lab(ctx, gold('7'), mid(LO.O, LO.T), 'below', { gap: 30 });
    l.l18 = lab(ctx, gold('18'), mid(LO.T, LO.U), 'below', { gap: 12 });
    l.l24 = lab(ctx, pink('24'), along(LO.T, LO.L, 0.3), 'left', { gap: 7 });
    return l;
  }
  const louBox = (ctx) => LO.box;
  beat('lou', {
    learn: 'In △LOU, the segment $\\overline{LT}$ is an altitude to the base $\\overline{OU}$. Since OT = 7 and TU = 18, the base is $OU = 7 + 18 = 25$.',
    teach: 'Watch 7 and 18 add up to the base OU.',
    ask: 'How long is the base OU?',
    answer: 'T is between O and U, so OU = OT + TU = 7 + 18 = 25.',
  }, async (ctx) => {
    ctx.tint([['AC', null], ['BD', null], ['OU', K.gold, 'tex'], ['LT', K.pink, 'tex']]);
    await wipe(ctx);
    ctx.say();
    const l = buildLOU(ctx);
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    camNow(ctx, louBox(ctx), eq.inset());
    await ctx.play(Create(l.reg.line, { runTime: 1 }));
    addRegion(ctx, l.reg);
    await ctx.play(AnimGroup([Create(l.ou, { runTime: 0.6 }), LaggedStart(l.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(l.alt.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([Write(l.l7, { runTime: 0.5 }), Write(l.l18, { runTime: 0.5 }), Write(l.l24, { runTime: 0.5 })]));
    await ctx.play(eq.add(`${gold('OU')} = ${gold('7')} + ${gold('18')}`, { id: 'ou' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('ou', `${gold('OU')} = ${gold('25')}`, { runTime: 1.2 }));
  });

  beat('lou-area', {
    learn: 'Its altitude is $LT = 24$, so by the Triangle Area Theorem, $\\alpha\\triangle LOU = \\tfrac12 \\cdot 25 \\cdot 24 = 300$.',
    teach: 'Watch 25 and 24 fly into the formula.',
    ask: 'What is the area of △LOU?',
    answer: '½ · OU · LT = ½ · 25 · 24 = 300.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, l = S.lou;
    await ctx.play(eq.add(`${A_}\\triangle LOU = ${half} \\cdot ${gold('OU')} \\cdot ${pink('LT')}`, { id: 'a' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('a', `${A_}\\triangle LOU = ${half} \\cdot ${gold('25')} \\cdot ${pink('24')}`, { extra: [eq.line('ou'), l.l24], key: [['OU', null], ['LT', null]], runTime: 1.4 }));
    await ctx.play(AnimGroup([eq.add(`${A_}\\triangle LOU = ${teal('300')}`, { id: 'a3' }).anim, l.reg.fill(K.teal, { opacity: 0.25, runTime: 0.8 })]));
  });

  const LOU_OPTS = [{ id: 'n10', text: '10' }, { id: 'n20', text: '20' }, { id: 'n24', text: '24' }];
  const LOU_SAY = {
    n20: '20. It\'s the same triangle, so its area is still 300: $\\tfrac12 \\cdot 30 \\cdot OS = 300$, which gives $OS = 20$.',
    n10: '10 forgets the ½: $30 \\cdot 10 = 300$ is a rectangle\'s area. With the half, $\\tfrac12 \\cdot 30 \\cdot OS = 300$ gives $OS = 20$.',
    n24: '24 is $LT$, the altitude to a different base. A longer base needs a shorter altitude for the same area: $OS = 20$.',
  };
  beat('lou-guess', {
    learn: 'Now take $\\overline{LU}$, 30 long, as the base instead. Its altitude is $\\overline{OS}$, from O. How long is $\\overline{OS}$?',
    teach: 'Tap 10, 20 or 24 in the boxes below.',
    ask: 'With base LU = 30, how long is the altitude OS?',
    answer: '20: the area is still 300, and ½ · 30 · OS = 300 gives OS = 20.',
  }, async (ctx) => {
    ctx.tint([['LU', K.lav, 'tex'], ['OS', K.violet, 'tex']]);
    ctx.say();
    const l = S.lou, eq = S.eqs;
    await ctx.play(AnimGroup([eq.remove('ou'), eq.remove('a'), fadeOf([l.l7, l.l18], 0.4)]));
    const w = (S.opts = options(ctx, LOU_OPTS));
    l.lu = seg(LO.L, LO.U, K.lav);
    l.l30 = lab(ctx, lav('30'), [LO.L[0] + 0.72 * (LO.U[0] - LO.L[0]), LO.L[1] + 0.72 * (LO.U[1] - LO.L[1])], 35); // clear of S, the midpoint of LU
    l.os = Line(LO.O, LO.S, { stroke: K.violet, width: 3, dash: '7 6', z: 14 });
    l.sname = vname(ctx, 'S', LO.S, 60);
    l.sq = rightMark(ctx, LO.S, LO.U, LO.O);
    l.osq = lab(ctx, violet('?'), along(LO.O, LO.S, 0.74), 125, { size: ctx.narrow ? 18 : 20 });
    await ctx.play(cam(ctx, louBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(AnimGroup([Create(l.lu, { runTime: 0.7 }), Write(l.l30, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(l.os, { runTime: 0.8 }), Write(l.sname, { runTime: 0.5 }), l.sq.show(), Write(l.osq, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n20' });
    tell(ctx, LOU_SAY[g] || LOU_SAY.n20, 'OS is 20.');
    await ctx.play(w.reveal('n20'));
    await ctx.wait(1.5);
  });

  beat('lou-why', {
    learn: 'One triangle has one area, whichever base we pick: $\\tfrac12 \\cdot 30 \\cdot OS = 300$, so $15 \\cdot OS = 300$ and $OS = 20$.',
    teach: 'Watch ½ · 30 become 15.',
    ask: 'Why must OS be 20?',
    answer: 'The area is 300 with either base, so ½ · 30 · OS = 300; ½ · 30 = 15, and 15 · OS = 300 gives OS = 20.',
  }, async (ctx) => {
    ctx.say();
    const l = S.lou, eq = S.eqs;
    await ctx.play(S.opts.hide());
    l.os2 = Line(LO.O, LO.S, { stroke: K.violet, width: 4, z: 14 });
    l.l20 = lab(ctx, violet('20'), along(LO.O, LO.S, 0.74), 125, { size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([Create(l.os2, { runTime: 0.7 }), FadeOut([l.os, l.osq], { runTime: 0.5 })]));
    await ctx.play(eq.add(`${half} \\cdot ${lav('30')} \\cdot ${violet('OS')} = ${teal('300')}`, { id: 'w' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('w', `15 \\cdot ${violet('OS')} = ${teal('300')}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([eq.add(`${violet('OS')} = ${violet('20')}`, { id: 'w2' }).anim, Write(l.l20, { runTime: 0.6 })]));
  });

  // ================================================================== the rhombus
  const RH = TR.RH;
  beat('rhombus', {
    learn: 'Rhombus GERA has four equal sides. Its diagonals $\\overline{EA}$ and $\\overline{GR}$ cross at N at a right angle, by the Rhombus Diagonals Theorem.',
    teach: 'Watch the diagonals cross at a right angle.',
    ask: 'How do the diagonals of a rhombus meet?',
    answer: 'At right angles: by the Rhombus Diagonals Theorem, the diagonals EA and GR are perpendicular, crossing at N.',
  }, async (ctx) => {
    ctx.tint([['OU', null], ['LT', null], ['LU', null], ['OS', null], ['EA', K.gold, 'tex'], ['GR', K.pink, 'tex']]);
    await wipe(ctx);
    ctx.say();
    const r = (S.rh = {});
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 3 : undefined }));
    camNow(ctx, RH.box, eq.inset());
    r.line = outline([RH.G, RH.E, RH.R, RH.A]);
    r.names = names(ctx, [['G', RH.G, 180], ['E', RH.E, 90], ['R', RH.R, 0], ['A', RH.A, -90]]);
    r.ticks = [[RH.G, RH.E], [RH.E, RH.R], [RH.R, RH.A], [RH.A, RH.G]].map(([p, q]) => CH5.ticks(ctx.scene, p, q, 1, { color: K.text }));
    r.ea = seg(RH.E, RH.A, K.gold);
    r.gr = seg(RH.G, RH.R, K.pink);
    r.nname = vname(ctx, 'N', RH.N, -135, { size: ctx.narrow ? 15 : 17 });
    r.sq = rightMark(ctx, RH.N, RH.R, RH.E);
    await ctx.play(Create(r.line, { runTime: 1.1 }));
    await ctx.play(AnimGroup([LaggedStart(r.names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 }), ...r.ticks.map((t) => t.show())]));
    await ctx.play(Create(r.ea, { runTime: 0.7 }));
    await ctx.play(Create(r.gr, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Write(r.nname, { runTime: 0.4 }), r.sq.show()]));
  });

  beat('rhombus-split', {
    learn: 'Can triangles help? $\\overline{EA}$ cuts it into two, on that base. The diagonals are perpendicular, so their altitudes are $\\overline{GN}$ and $\\overline{NR}$.',
    teach: 'Watch EA cut the rhombus in two.',
    ask: 'How does diagonal EA turn the rhombus into triangles we can handle?',
    answer: 'It cuts GERA into △GEA and △REA, both on base EA; since GR is perpendicular to EA, GN and NR are their altitudes.',
  }, async (ctx) => {
    ctx.tint([['GN', K.pink, 'tex'], ['NR', K.pink, 'tex']]);
    ctx.say();
    const r = S.rh;
    r.gea = region(ctx, [RH.G, RH.E, RH.A], { width: 0, fill: K.teal, fillOpacity: 0.3, z: 8 });
    r.rea = region(ctx, [RH.R, RH.E, RH.A], { width: 0, fill: K.lav, fillOpacity: 0.3, z: 8 });
    await ctx.play(ShowPassingFlash(r.ea, { color: K.gold, strokeWidth: 8, runTime: 0.9 }));
    await ctx.play(FadeIn(r.gea.fillMob, { runTime: 0.6 }));
    await ctx.play(FadeIn(r.rea.fillMob, { runTime: 0.6 }));
    r.gn = seg(RH.G, RH.N, K.pink, { width: 6 }); r.nr = seg(RH.N, RH.R, K.pink, { width: 6 });
    await ctx.play(ShowPassingFlash(r.gn, { color: K.pink, strokeWidth: 8, runTime: 0.8 }));
    await ctx.play(ShowPassingFlash(r.nr, { color: K.pink, strokeWidth: 8, runTime: 0.8 }));
  });

  const EA = gold('EA'), GN = pink('GN'), NR = pink('NR'), GR = pink('GR');
  beat('rhombus-sum', {
    learn: 'Each triangle\'s area is ½ · base · altitude: $\\tfrac12 \\cdot EA \\cdot GN$ and $\\tfrac12 \\cdot EA \\cdot NR$. Both share $\\tfrac12 \\cdot EA,$ so take it out front, as before.',
    teach: 'Watch ½ · EA come out front.',
    ask: 'How do the two triangles\' areas combine?',
    answer: 'αGERA = ½ · EA · GN + ½ · EA · NR = ½ · EA(GN + NR), by the distributive property.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.add(`${A_} GERA = ${half} \\cdot ${EA} \\cdot ${GN} + ${half} \\cdot ${EA} \\cdot ${NR}`, { id: 'g' }).anim);
    await ctx.wait(0.4);
    await ctx.play(eq.replace('g', `${A_} GERA = ${half} \\cdot ${EA}\\,(${GN} + ${NR})`, { runTime: 1.4 }));
  });

  beat('rhombus-end', {
    learn: 'N is between G and R, so $GN + NR = GR$ by the Betweenness of Points Theorem. That leaves $\\alpha GERA = \\tfrac12 \\cdot EA \\cdot GR$.',
    teach: 'Watch GN + NR become GR.',
    ask: 'Why does GN + NR become GR, and what does that leave?',
    answer: 'N lies between G and R, so GN + NR = GR by the Betweenness of Points Theorem; that leaves αGERA = ½ · EA · GR.',
  }, async (ctx) => {
    ctx.tint([['GN', null], ['NR', null]]); // at most three colors in the words: GR, α and EA
    ctx.say();
    const eq = S.eqs, r = S.rh;
    await ctx.play(AnimGroup([ShowPassingFlash(r.gr, { color: K.pink, strokeWidth: 8, runTime: 1 }), eq.replace('g', `${A_} GERA = ${half} \\cdot ${EA} \\cdot ${GR}`, { runTime: 1.3 })]));
  });

  beat('rhombus-num', {
    learn: 'Here the diagonals measure $EA = 4$ and $GR = 7$. Put them in: $\\alpha GERA = \\tfrac12 \\cdot 4 \\cdot 7 = 14$ square units.',
    teach: 'Watch 4 and 7 fly into the formula.',
    ask: 'What is the area of rhombus GERA?',
    answer: 'EA = 4 and GR = 7, so αGERA = ½ · EA · GR = ½ · 4 · 7 = 14 square units.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, r = S.rh;
    // the two lengths go in the equation column, each beside its whole diagonal's name, so neither is read as a half
    const len = eq.add(`${EA} = ${gold('4')},\\; ${GR} = ${pink('7')}`, { id: 'len' });
    await ctx.play(AnimGroup([len.anim, ShowPassingFlash(r.ea, { color: K.gold, strokeWidth: 8, runTime: 1 }), ShowPassingFlash(r.gr, { color: K.pink, strokeWidth: 8, runTime: 1 })]));
    await ctx.wait(0.3);
    await ctx.play(morphDown(ctx, eq, 'g', 'g2', `${A_} GERA = ${half} \\cdot ${gold('4')} \\cdot ${pink('7')} = ${teal('14')}`, { extra: [len.label], key: [['EA', null], ['GR', null]] }));
    await ctx.play(AnimGroup([r.gea.fill(K.teal, { opacity: 0.3, runTime: 0.6 }), r.rea.fill(K.teal, { opacity: 0.3, runTime: 0.6 })]));
  });

  const RHOMBUS_THM = { name: 'Rhombus Area Theorem', text: 'Every rhombus\'s area equals half of its two diagonals\' lengths multiplied together.' };
  beat('rhombus-thm', {
    learn: 'That\'s the *Rhombus Area Theorem*: a rhombus\'s area is half of its two diagonals\' lengths multiplied together.',
    teach: 'Read the theorem on the card.',
    ask: 'What does the Rhombus Area Theorem say?',
    answer: 'Every rhombus\'s area equals half of its two diagonals\' lengths multiplied together: here ½ · EA · GR.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, RHOMBUS_THM, 'bottom'));
    await ctx.play(cam(ctx, RH.box, ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // ================================================================== your turn: 5, 5, 6; 5, 5, 8; 5, 5, 10
  const TRIO_OPTS = [{ id: 't6', text: '5, 5, 6' }, { id: 't8', text: '5, 5, 8' }, { id: 't10', text: '5, 5, 10' }, { id: 'tie', text: 'Two of them tie' }];
  const TRIO_SAY = {
    tie: 'Right: two of them tie, and the third has no area at all. Let\'s build all three to see why.',
    t10: 'The longest base is tempting, but it doesn\'t win. Watch what happens when we try to build that one.',
    t8: 'The 5, 5, 8 doesn\'t win alone: another one ties with it. Let\'s build all three to see.',
    t6: 'The 5, 5, 6 doesn\'t win alone: another one ties with it. Let\'s build all three to see.',
  };
  beat('your-turn', {
    learn: 'Your turn. Three "triangles" have sides 5, 5 and 6 cm; 5, 5 and 8 cm; and 5, 5 and 10 cm. Which has the largest area?',
    teach: 'Tap a set of lengths, or Two of them tie.',
    ask: 'Which of the "triangles" 5, 5, 6; 5, 5, 8; 5, 5, 10 cm has the largest area?',
    answer: 'Two of them tie: 5, 5, 6 and 5, 5, 8 both have area 12 square centimeters; 5, 5, 10 lies flat, with area 0.',
  }, async (ctx) => {
    ctx.tint([['EA', null], ['GR', null], ['GN', null], ['NR', null]]);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, TRIO_OPTS, { markWrong: true }));
    const i = ctx.insets, ui = ctx.uiScale, cx = centerX(ctx), sz = ctx.narrow ? 19 : 22, gapY = (ctx.narrow ? 40 : 46) * ui;
    const midY = (i.top + ctx.size.h - i.bottom - w.inset().bottom) / 2;
    S.trioLines = TR.TRIO.map((b, k) => new Label(`5,\\ 5,\\ ${b}\\ \\text{cm}`, { space: 'hud', at: [cx, midY + (k - 1) * gapY], size: sz, color: K.text, z: 30 }));
    await ctx.play(LaggedStart(S.trioLines.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tie' });
    tell(ctx, TRIO_SAY[g] || TRIO_SAY.tie, 'Two tie; build them to see why.');
    await ctx.play(w.reveal('tie'));
    await ctx.wait(2);
  });

  // the three constructions; the names are blank spaces (the problem names none), distinct so the builder can tell them apart
  const BLANK = [['\\,', '\\;', '\\:'], ['\\,\\,', '\\;\\;', '\\:\\:'], ['\\,\\,\\,', '\\;\\;\\;', '\\:\\:\\:']];
  const trioBox = (ctx) => (ctx.narrow ? [-6.2, -3.1, 6.2, 18] : [-15.4, -2.2, 18.2, 5.6]);
  beat('your-turn-why', {
    learn: 'The 10 was tempting, but 5 + 5 = 10 isn\'t more than 10, so the Triangle Inequality Theorem rules out 5, 5, 10: it lies flat, area 0.',
    teach: 'Watch the three constructions.',
    ask: 'What goes wrong with 5, 5 and 10 cm?',
    answer: 'Any two sides must be longer together than the third (the Triangle Inequality Theorem), and 5 + 5 = 10 is not: the 5 cm arcs meet on the 10 cm base itself, so the "triangle" is flat and its area is 0.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf(S.trioLines, 0.5)]));
    const sz = ctx.narrow ? 15 : 17;
    S.builds = TR.trio(ctx.narrow).map((d, k) => CH5.build(ctx.scene, d.P, d.Q, 5, 5, {
      names: { P: BLANK[k][0], Q: BLANK[k][1], X: BLANK[k][2] }, unit: 'cm', size: sz, sweep: 26, colors: [K.gold, K.text, K.text],
    }));
    await ctx.play(cam(ctx, trioBox(ctx), null, 0.6));
    await ctx.play(LaggedStart(S.builds.map((B) => B.show()), { lagRatio: 0.35 }));
    const flat = S.builds[2], d = TR.trio(ctx.narrow)[2];
    S.zero = lab(ctx, `${A_} = ${teal('0')}`, along(d.P, d.Q, 0.75), 'below', { gap: 16, size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([Indicate(flat.base().line, { scale: 1.06, runTime: 0.8 }), Write(S.zero, { runTime: 0.6 })]));
  });

  beat('your-turn-tie', {
    learn: 'Measure the other two altitudes: 4 cm and 3 cm. Then $\\tfrac12 \\cdot 6 \\cdot 4 = 12$ and $\\tfrac12 \\cdot 8 \\cdot 3 = 12$: they tie at 12 square centimeters.',
    teach: 'Watch the altitudes get measured.',
    ask: 'What are the areas of the 5, 5, 6 and 5, 5, 8 triangles?',
    answer: 'Their altitudes measure 4 cm and 3 cm, so ½ · 6 · 4 = 12 and ½ · 8 · 3 = 12 square centimeters: a tie.',
  }, async (ctx) => {
    ctx.say();
    const ds = TR.trio(ctx.narrow), sz = ctx.narrow ? 15 : 17;
    S.tieAlts = [0, 1].map((k) => CH9.altitude(ctx.scene, S.builds[k].apex, ds[k].P, ds[k].Q, { color: K.pink, width: 3.5, label: `${TR.isoAlt(5, ds[k].base)}`, size: sz, side: 1 }));
    // the construction arcs have done their job; clear them so the altitudes can be read
    await ctx.play(fadeOf([0, 1].map((k) => S.builds[k].arcs()), 0.5));
    for (const a of S.tieAlts) await ctx.play(a.show({ runTime: 0.8 }));
    S.tieLabs = [0, 1].map((k) => lab(ctx, `${half} \\cdot ${gold(String(ds[k].base))} \\cdot ${pink(String(TR.isoAlt(5, ds[k].base)))} = ${teal('12')}`, mid(ds[k].P, ds[k].Q), 'below', { gap: 34, size: ctx.narrow ? 16 : 18 }));
    await ctx.play(LaggedStart(S.tieLabs.map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.5 }));
  });

  // ================================================================== the hinge (live): two 5 cm sides opening
  const HG = TR.HINGE;
  beat('hinge', {
    learn: 'Drag the big white dot at the right end to open the hinged 5 cm sides. Watch the area as the base grows toward 10.',
    teach: 'Drag the big white dot at the right end.',
    ask: 'As two 5 cm sides open, what happens to the base, the altitude and the area?',
    answer: 'The base grows and the altitude shrinks; the area rises to its most (about 12.5, at a right angle), passes 12 at bases 6 and 8, and falls toward 0 as the base nears 10.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const d = (S.hg = { th: HG.th0 });
    const P = () => TR.hingePts(d.th).P, Q = () => TR.hingePts(d.th).Q, V = HG.V;
    d.reg = region(ctx, () => [V, P(), Q()], { fillOpacity: 0.25, width: 0, z: 8 });
    d.sides = [Line(V, P(), { stroke: K.text, width: 2.5, z: 12 }), Line(V, Q(), { stroke: K.text, width: 2.5, z: 12 })];
    d.sides[0].addUpdater(() => { d.sides[0].pts = [V, P()]; });
    d.sides[1].addUpdater(() => { d.sides[1].pts = [V, Q()]; });
    d.base = Line(P(), Q(), { stroke: K.gold, width: 4, z: 13 });
    d.base.addUpdater(() => { d.base.pts = [P(), Q()]; });
    const sz = ctx.narrow ? 14 : 16;
    const sideLab = (F, deg) => { const L = new Label('5\\text{ cm}', { at: () => { const p = F(); return [V[0] + 0.68 * (p[0] - V[0]), V[1] + 0.68 * (p[1] - V[1])]; }, size: sz, color: K.text, z: 26 }); L.addUpdater(() => { const p = F(), u = [p[0] - V[0], p[1] - V[1]], n = Math.hypot(u[0], u[1]), k = 26 * ctx.uiScale; L.dx = deg * (-u[1] / n) * k; L.dy = -deg * (u[0] / n) * k; }); return L; };
    d.labs = [sideLab(P, -1), sideLab(Q, 1)];
    d.hdot = new Dot(V, { r: 5, z: 16 });
    d.alt = CH9.altitude(ctx.scene, V, P, Q, { color: K.pink, width: 3.5 });
    const ro = (S.hro = CH9.readout(ctx.scene, [
      { id: 'b', tex: '\\text{base}', color: K.gold, dp: 1, unit: 'cm', value: () => TR.hingeBase(d.th), max: 10 },
      { id: 'h', tex: '\\text{altitude}', color: K.pink, dp: 1, unit: 'cm', value: () => TR.hingeAlt(d.th), max: 10 },
      { id: 'a', tex: '\\alpha', color: K.teal, dp: 1, value: () => TR.hingeArea(d.th), bar: { max: 12.5 }, max: 12.5 },
    ], ctx.narrow ? { place: 'top' } : { place: 'right' }));
    let widest = TR.hingeBase(HG.th0);
    const cnt = () => `widest base so far: ${CH9.num(widest)} cm${widest >= 9.5 ? '' : ' (open it to almost 10)'}`;
    S.counter = T(cnt(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camNow(ctx, HG.box, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(AnimGroup([FadeIn(d.reg.fillMob, { runTime: 0.6 }), Create(d.sides[0], { runTime: 0.7 }), Create(d.sides[1], { runTime: 0.7 }), FadeIn(d.hdot, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([Create(d.base, { runTime: 0.6 }), d.alt.show({ runTime: 0.8 }), FadeIn(d.labs, { runTime: 0.5 }), ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const done = () => widest >= 9.5;
    const h = (S.handle = CH9.handle(ctx.scene, Q(), {
      id: 'Q', label: 'The white dot at the end of the right side: drag it to open the hinge', keyStep: 0.3,
      project: CH9.onCircle(V, HG.s, { from: HG.thMin - 90, to: HG.thMax - 90 }),
      onRelease: (v) => {
        widest = Math.max(widest, TR.hingeBase(TR.hingeOf(v)));
        ctx.store.Q = v.slice(); ctx.store.widest = widest;
        S.counter.setContent(cnt());
        if (done()) { try { tell(ctx, 'The area rose past 12 at base 6, fell back to 12 at base 8, and wide open, almost flat along 10 cm, it\'s nearly 0.', 'Wide open, the area is nearly 0.'); } catch (e) { /* the beat has moved on */ } }
        ctx.poke();
      },
    }));
    h.on((v) => { d.th = TR.hingeOf(v); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.Q) h.setDraft(ctx.store.Q);
      widest = ctx.store.widest || widest;
      S.counter.setContent(cnt());
      h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => widest });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the sail again (hook resolved)
  const RESOLVE_SAY = {
    two: 'Your 2 was right: the two legs, along the mast and the boom, are all the Right Triangle Area Theorem needs.',
    one: 'One edge isn\'t enough: the same mast can carry a longer or a shorter boom, and the area changes. Two are needed.',
    three: 'All 3 would do, but the third edge is extra: the two legs, along the mast and the boom, already give the area.',
  };
  beat('resolve', {
    learn: 'Back to the sail. It\'s a right triangle, so two edges are enough, the legs along the mast and the boom: $\\alpha = \\tfrac12 \\cdot$ mast $\\cdot$ boom.',
    teach: 'Watch the mast edge and the boom edge light up.',
    ask: 'How few of the mainsail\'s edges must be measured to find its area?',
    answer: 'Two: its legs, the edges along the mast and the boom; α = ½ · mast · boom. One edge is not enough, and the third edge is not needed.',
  }, async (ctx) => {
    ctx.tint([['mast', K.pink, 'text'], ['boom', K.gold, 'text']]);
    await wipe(ctx);
    ctx.say();
    const y = buildYacht(ctx, 0, 5.5); // a shorter sea, clear of the player's arrows on a phone
    const w = (S.opts = options(ctx, SAIL_OPTS));
    w.setDraft(S.sailGuess || 'two');
    w.lock();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, Y.box, ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([Create(y.sea, { runTime: 0.8 }), ...[y.hull, y.keel, y.mast, y.boom].map((m) => Create(m, { runTime: 1 })), y.jib.show({ runTime: 1 }), y.sail.show({ runTime: 1 })]));
    await ctx.play(y.sail.fill(K.teal, { opacity: 0.3, runTime: 0.6 }));
    const s = Y.sail;
    y.legM = seg(s[1], s[0], K.pink, { width: 5, z: 15 });
    y.legB = seg(s[1], s[2], K.gold, { width: 5, z: 15 });
    y.right = rightMark(ctx, s[1], s[2], s[0]);
    await ctx.play(AnimGroup([w.show(), y.right.show()]));
    await ctx.play(Create(y.legM, { runTime: 0.7 }));
    await ctx.play(Create(y.legB, { runTime: 0.7 }));
    await ctx.play(eq.add(`${A_} = ${half} \\cdot ${pink('\\text{mast}')} \\cdot ${gold('\\text{boom}')}`, { id: 'm' }).anim);
    await ctx.play(w.reveal('two'));
    const g = S.sailGuess || 'two';
    if (!ctx.rebuilding) { await ctx.wait(1.2); tell(ctx, RESOLVE_SAY[g] || RESOLVE_SAY.two, 'Two edges: the legs.'); }
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Right Triangle Area Theorem: a right triangle\'s area is half of its two legs\' lengths multiplied together.',
    'Triangle Area Theorem: α\u00a0=\u00a0½\u00a0·\u00a0base\u00a0·\u00a0altitude, for any base, whether the altitude falls inside, along a side or outside.',
    'Equal Areas Corollary: equal bases and equal altitudes give equal areas.',
    'Rhombus Area Theorem: a rhombus\'s area is half of its two diagonals\' lengths multiplied together.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a triangle\'s area is ½ · base · altitude, for any base. A rhombus\'s is half of its two diagonals\' lengths multiplied together.',
    teach: 'Read the four lines on screen.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'The Right Triangle Area Theorem, the Triangle Area Theorem (½ · base · altitude, for any base, the altitude inside, a side or outside), the Equal Areas Corollary and the Rhombus Area Theorem.',
  }, async (ctx) => {
    ctx.tint([['mast', null], ['boom', null]]);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 10 : 12) * ui;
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

  const FI = TR.FISH;
  beat('teaser', {
    learn: 'Next: a fish drawn on a grid, and the same fish on a slanted grid. Is the slanted fish any bigger?',
    teach: 'Next: Parallelograms and Trapezoids',
    ask: 'When a grid is slanted, does a figure drawn on it change its area?',
    answer: 'The next lesson finds the area of a parallelogram (each slanted cell) and answers the question.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, FI.box);
    const g = (S.fish = {});
    g.grid = CH9.grid(ctx.scene, FI.origin, [1, 0], [0, 1], FI.nu, FI.nv, { color: K.muted, width: 1, z: 3 });
    g.body = region(ctx, () => FI.body.map(([s, t]) => g.grid.at(s, t)), { color: K.text, width: 2.5, fill: K.teal, fillOpacity: 0.25, z: 10 });
    g.eye = new Dot(g.grid.at(FI.eye[0], FI.eye[1]), { r: 4, z: 12 });
    g.eye.addUpdater(() => { g.eye.p = g.grid.at(FI.eye[0], FI.eye[1]); });
    await ctx.play(g.grid.showLines({ runTime: 1 }));
    await ctx.play(g.body.show({ runTime: 1.2 }));
    await ctx.play(FadeIn(g.eye, { runTime: 0.4 }));
    await ctx.play(g.grid.morph({ v: [FI.lean, 1] }, { runTime: 2 }));
  });

  root.LESSON = { title: 'Triangles', beats, tint: TINT };
})(window);
