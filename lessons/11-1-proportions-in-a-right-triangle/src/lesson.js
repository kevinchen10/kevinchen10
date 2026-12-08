// "Proportions in a Right Triangle": the opening quote, then the beats, written for someone meeting the topic for the first
// time: every triangle, side and angle is on screen before it is named or asked about, one idea per beat, and a reason after
// each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds
// what later beats reuse; the first real beat (square-tool) resets it, so replaying the beats up to any step rebuilds the
// same picture.
// Colors (one per length, for the whole lesson): leg a gold, leg b lavender, hypotenuse c periwinkle ("violet"), piece x
// teal, piece y pink; the altitude h, corner letters, angle arcs and right-angle squares white; sight lines, light rays,
// hatching and notes gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Captions take the colors of the lengths they name (tint), never more than three in one caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6, CH11 = root.CH11;
  const HOOK = FIG.HOOK, GEN = FIG.GEN, YT = FIG.YT;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const onStage = (m) => m && m.scene;
  const flat = (ms) => [...new Set([ms].flat(Infinity).filter(onStage))];
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  // insets from several HUD pieces: the larger of each side wins
  const ins = (...xs) => { const o = {}; for (const x of xs) if (x) for (const k of Object.keys(x)) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 1) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const flashSeg = (p, q, color = K.white) => E.ShowPassingFlash(E.Line(pt(p), pt(q), { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1 });
  const midX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const La = col(K.gold, 'a'), Lb = col(K.lav, 'b'), Lc = col(K.peri, 'c'), Lx = col(K.teal, 'x'), Ly = col(K.pink, 'y');
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // a filled triangle (no outline) whose corners follow ps, on stage at once and clear until it is faded in
  const fillTri = (ctx, ps, color = K.white) => {
    const m = new PathMob(ps.map(pt), { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: color, fillOpacity: 0 } });
    m.addUpdater((mm) => { mm.pts = ps.map(pt); });
    ctx.scene.add(m);
    return m;
  };
  // a fill that glows and goes clear again (back on stage first if a fade took it off)
  const pulseFill = (m, to = 0.28) => new E.Anim({ runTime: 1.1, rateFunc: E.rate.thereAndBack }, {
    begin: (sc) => { if (!m.scene) sc.add(m); },
    update: (a) => { m.style.fillOpacity = to * a; },
    finish: () => { m.style.fillOpacity = 0; },
  });
  // an instant step inside a Succession: fn runs when the Succession reaches it (and on an instant replay, in order)
  const step = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  const hideArcs = (list) => AnimGroup(flat(list).map((a) => a.hide()).concat([Wait(0.01)]));
  // a corner's name, px screen pixels out from corner V along the outer bisector (away from corners P and Q)
  function vname(ctx, s, V, P, Q, px = 14) {
    const lab = tex(`\\mathrm{${s}}`, () => pt(V), { size: ctx.narrow ? 17 : 19, z: 16 });
    lab.addUpdater((m, sc) => {
      const v = pt(V), a = pt(P), b = pt(Q);
      const ua = FIG.unit(FIG.sub(a, v)), ub = FIG.unit(FIG.sub(b, v));
      let d = [-(ua[0] + ub[0]), -(ua[1] + ub[1])];
      const L = Math.hypot(d[0], d[1]);
      d = L < 1e-6 ? [-ua[1], ua[0]] : [d[0] / L, d[1] / L];
      const k = px * (sc.uiScale || 1);
      m.dx = d[0] * k; m.dy = -d[1] * k;
    });
    return lab;
  }
  // an angle arc at V from the direction of P to the direction of Q (white; nested arcs 5 px apart)
  const arc = (ctx, V, P, Q, rpx) => AN.arc(ctx.scene, V, P, Q, { dir: 'short', color: K.white, rpx, width: 2, label: '', right: false, z: 12 });
  const rightMark = (ctx, V, P, Q) => AN.arc(ctx.scene, V, P, Q, { dir: 'short', right: 'auto', color: K.white, width: 2, rpx: 18, label: '', z: 12 });
  const eqsOf = (ctx, o = {}) => CH11.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 330 }, o));
  const card = (ctx, spec) => CH6.card(ctx, spec, { place: 'bottom' });
  // a gray counter for an explore, just above the subtitle band
  const counterAt = (ctx) => [midX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the hook's words in color: the near piece teal, the far mark pink (only while the square is on stage)
  const hookTint = (ctx, on) => ctx.tint([['2 feet', on ? K.teal : null, 'text'], ['far mark', on ? K.pink : null, 'text']]);

  // ================================================================== the hook: the carpenter's square
  const H = HOOK;
    // the hook's camera: on a phone it keeps less of the ground to the left, so the square and post are bigger
  const hookBox = (ctx) => (ctx.narrow ? [-7.5, -1, 3.5, 10] : H.box);
function hookLabels(ctx) {
    const ui = ctx.uiScale, sz = ctx.narrow ? 16 : 18;
    return {
      post: tex('8\\text{ ft}', FIG.mid(H.D, H.C), { dx: -30 * ui, size: sz }),
      near: tex('2\\text{ ft}', FIG.mid(H.D, H.B), { dy: 22 * ui, size: sz, color: K.teal }),
      far: tex('?', [-5, 0], { dy: 22 * ui, size: sz + 2, color: K.pink }),
    };
  }
  const sight = (p, q) => new PathMob([p, q], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
  const piece = (p, q, color) => new PathMob([p, q], { stroke: color, width: 4, z: 6, cap: 'butt' });

  beat('square-tool', {
    learn: 'A carpenter’s square is two arms joined at a right angle. A geometry book printed in 1556 shows how to measure distances with one.',
    teach: 'Watch the carpenter’s square draw on.',
    ask: 'What is a carpenter’s square, and what will it be used for here?',
    answer: 'Two straight arms joined at a right angle (here one arm is twice as long as the other). A geometry book printed in 1556 shows how to measure a distance on the ground with one.',
  }, async (ctx) => {
    reset();
    S.narrow = ctx.narrow;
    hookTint(ctx, true);
    ctx.say();
    frameNow(ctx, hookBox(ctx));
    S.pose = Object.assign({}, FIG.SQ_POSES.start);
    S.sq = FIG.square(S);
    await ctx.play(Create(S.sq.outline, { runTime: 1.4 }));
    await ctx.play(LaggedStart(S.sq.grain.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(E.tween(S.pose, FIG.SQ_POSES.tipped, { runTime: 1.6 }));
  });

  beat('old-book', {
    learn: 'Set the square’s corner on top of a post 8 feet tall, on level ground, and tip it so both arms point down toward the ground.',
    teach: 'Watch the post rise and the square tip.',
    ask: 'Where does the square sit, and which way do its arms point?',
    answer: 'Its corner rests on top of a post 8 feet above level ground; both arms point down toward the ground.',
  }, async (ctx) => {
    ctx.say();
    const g = (S.ground = FIG.ground(H.groundTo[0], H.groundTo[1]));
    S.labels = hookLabels(ctx);
    await ctx.play(AnimGroup([Create(g.line, { runTime: 1.2 }), LaggedStart(g.hatch.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.02 })]));
    S.post = new PathMob([H.D, H.C], { stroke: K.muted, width: 6, z: 4, cap: 'butt' });
    await ctx.play(Create(S.post, { runTime: 1 }));
    await ctx.play(Write(S.labels.post, { runTime: 0.5 }));
    await ctx.play(E.tween(S.pose, FIG.SQ_POSES.post, { runTime: 1.4 }));
  });

  beat('near-mark', {
    learn: 'Look along the short arm: your line of sight meets the ground at a mark 2 feet from the foot of the post.',
    teach: 'Watch the short sight line.',
    ask: 'Where does the short arm point?',
    answer: 'At a mark on the ground 2 feet from the foot of the post.',
  }, async (ctx) => {
    ctx.say();
    S.nearSight = sight(H.shortTip, H.B);
    await ctx.play(Create(S.nearSight, { runTime: 1 }));
    S.nearDot = new Dot(H.B, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 9 });
    await ctx.play(FadeIn(S.nearDot, { runTime: 0.4 }));
    S.nearPiece = piece(H.D, H.B, K.teal);
    await ctx.play(Create(S.nearPiece, { runTime: 0.6 }));
    await ctx.play(Write(S.labels.near, { runTime: 0.5 }));
  });

  beat('far-mark', {
    learn: 'The long arm points at a far mark, way off to the left. How far is the far mark from the post?',
    teach: 'Follow the long sight line to the left.',
    ask: 'How far is the far mark from the post?',
    answer: 'We can’t tell yet: the far mark is off the picture. The lesson finds it at the end (32 feet).',
  }, async (ctx) => {
    ctx.say();
    S.farSight = sight(H.longTip, H.A);
    await ctx.play(Create(S.farSight, { runTime: 2 }));
    S.farPiece = piece(H.D, H.A, K.pink);
    await ctx.play(Create(S.farPiece, { runTime: 1.4 }));
    await ctx.play(Write(S.labels.far, { runTime: 0.5 }));
  });

  const FAR_OPTS = [{ id: 'f10', text: '10 ft' }, { id: 'f16', text: '16 ft' }, { id: 'f32', text: '32 ft' }];
  beat('far-guess', {
    learn: 'Guess now: how far is the far mark from the post? Hold on to your guess; we’ll check it at the end.',
    teach: 'Tap 10 ft, 16 ft or 32 ft below.',
    ask: 'Guess: how far is the far mark from the post?',
    answer: 'Held until the end: 32 feet. The post is the altitude to the hypotenuse, so 8 · 8 = 2 · 32.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FAR_OPTS, { layout: 'row' }));
    await ctx.play(AnimGroup([frame(ctx, hookBox(ctx), { bottom: w.inset().bottom }, 0.6), w.show()]));
    S.farGuess = await ctx.ask(w, { default: 'f32' });
    ctx.say('Saved. Your guess waits in its box until the end of the lesson.', 'Guess saved for the end.');
    await ctx.play(Indicate(S.labels.far, { scale: 1.4, runTime: 1.2 }));
    await ctx.wait(1);
  });

  beat('big-triangle', {
    learn: 'The sight lines and ground form a triangle, right-angled at the corner. The post stands straight up from the ground to it.',
    teach: 'Watch the triangle fill.',
    ask: 'What shape do the two sight lines and the ground make?',
    answer: 'A right triangle with its right angle at the square’s corner. The post stands straight up from the ground (the side opposite that corner) to the corner: it is perpendicular to the ground.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll(S.sq.all, 0.6), frame(ctx, hookBox(ctx), {}, 0.6)]));
    S.opts = null; S.sq = null;
    S.sides = [seg(H.C, H.B, { z: 5 }), seg(H.C, H.A, { z: 5 })];
    await ctx.play(AnimGroup([LaggedStart(S.sides.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }), fadeAll([S.nearSight, S.farSight], 0.8)]));
    S.nearSight = S.farSight = null;
    S.hookFill = fillTri(ctx, [H.A, H.B, H.C]);
    S.hookSq = rightMark(ctx, H.C, H.B, H.A);
    await ctx.play(AnimGroup([E.Transform(S.hookFill, { fillOpacity: 0.14 }, { runTime: 0.8 }), S.hookSq.show()]));
    await ctx.play(E.Transform(S.post, { stroke: K.white, width: 2 }, { runTime: 0.6 }));
    await ctx.play(flashSeg(H.C, H.D));
  });

  // ================================================================== the general figure
  // the big triangle △ABC: while S.m < 1 it is the hook's triangle on its way to the general one; then C rides the half circle
  const big = () => (S.m < 1 ? FIG.morph(S.m) : FIG.gen(S.theta));
  const Ap = () => big().A, Bp = () => big().B, Cp = () => big().C;
  const Dp = () => FIG.foot(Cp(), Ap(), Bp());
  function buildBig(ctx) {
    S.m = 0; S.theta = GEN.theta;
    const T = (S.T = CH11.right(ctx.scene, { A: Ap, B: Bp, C: Cp }, { names: false, size: ctx.narrow ? 17 : 19 }));
    S.alt = T.altitude({ name: 'D', h: {}, x: { color: K.teal }, y: { color: K.pink } });
    S.bigNames = { A: vname(ctx, 'A', Ap, Bp, Cp), B: vname(ctx, 'B', Bp, Ap, Cp), C: vname(ctx, 'C', Cp, Ap, Bp) };
    S.altOn = false;
  }
  // a figure measured with C at home (the general triangle, ∡A = 35°), whatever the morph or a drag has done
  const home = (fn) => { const m = S.m, th = S.theta; S.m = 1; S.theta = GEN.theta; try { return fn(); } finally { S.m = m; S.theta = th; } };
  const cutRegion = (ctx, i) => home(() => FIG.union(GEN.box, S.T.region(0.5, { insets: i })));
  const DRAG_BOX = [-4.9, -2.3, 4.9, 3.4];

  beat('general', {
    learn: 'Now take any right triangle. CD, like the post, runs from the right angle C perpendicular to AB: the *altitude to the hypotenuse*.',
    teach: 'Watch the triangle reshape.',
    ask: 'What is the altitude to the hypotenuse?',
    answer: 'The segment from the right angle C perpendicular to the hypotenuse AB, like the post to the ground: here CD.',
  }, async (ctx) => {
    hookTint(ctx, false);
    ctx.say();
    // the hook's triangle becomes a live right triangle in place, then reshapes
    buildBig(ctx);
    S.T.show().finish();
    S.alt.show().finish();
    S.altOn = true;
    ctx.scene.remove(...flat([S.sides, S.post, S.nearPiece, S.farPiece, S.hookSq]));
    await ctx.play(fadeAll([S.ground.line, S.ground.hatch, Object.values(S.labels), S.nearDot, S.hookFill], 0.6));
    S.sides = S.post = S.nearPiece = S.farPiece = S.hookSq = S.ground = S.labels = S.nearDot = S.hookFill = null;
    await ctx.play(AnimGroup([E.tween(S, { m: 1 }, { runTime: 2.4 }), frame(ctx, cutRegion(ctx), {}, 2.4)]));
    await ctx.play(AnimGroup([E.Transform([S.alt.x.line, S.alt.y.line], { stroke: K.white }, { runTime: 0.6 }), LaggedStart(Object.values(S.bigNames).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(flashSeg(Cp, Dp));
  });

  // color a side of a figure and write its label: seg is a CH5.seg
  function paint(segm, color, label) {
    return Succession([
      E.Transform(segm.line, { stroke: color }, { runTime: 0.5 }),
      step(() => segm.set({ color, label, labelColor: color })),
      Write(segm.label, { runTime: 0.5 }),
    ]);
  }
  beat('letters', {
    learn: 'Give each length a letter: the legs are $a$ and $b$, the hypotenuse is $c$, and the altitude is $h$.',
    teach: 'Watch each side get its letter.',
    ask: 'Which letters name the three sides and the altitude?',
    answer: 'The legs are a = BC and b = AC, the hypotenuse is c = AB, and the altitude is h = CD.',
  }, async (ctx) => {
    ctx.say();
    const T = S.T;
    await ctx.play(paint(T.side('BC'), K.gold, 'a'));
    await ctx.play(paint(T.side('CA'), K.lav, 'b'));
    await ctx.play(AnimGroup([paint(T.side('AB'), K.peri, 'c'), E.Transform([S.alt.x.line, S.alt.y.line], { stroke: K.peri }, { runTime: 0.5 })]));
    await ctx.play(paint(S.alt.h, K.white, 'h'));
  });

  beat('need', {
    learn: 'The altitude cuts the hypotenuse into pieces $x$ and $y$. On the square, $h$ was 8 and $x$ was 2. To find $y$, we need a link between them.',
    teach: 'Look at h and the two pieces x and y.',
    ask: 'What do we need in order to find y from h and x?',
    answer: 'A rule that links the altitude h to the two pieces x and y of the hypotenuse.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(paint(S.alt.x, K.teal, 'x'));
    await ctx.play(paint(S.alt.y, K.pink, 'y'));
    const q = (S.eq = eqsOf(ctx));
    const l = q.add(`h \\;\\overset{?}{\\longleftrightarrow}\\; ${Lx},\\ ${Ly}`, { id: 'q' });
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, q.inset()), q.inset(), 0.8), l.anim]));
    await ctx.play(AnimGroup([Indicate(S.alt.h.label, { scale: 1.5, runTime: 1 }), flashSeg(Cp, Dp)]));
  });

  beat('pieces', {
    learn: 'The altitude also cuts △ABC into two smaller right triangles, △ACD and △CBD. That’s three right triangles in one picture.',
    teach: 'Watch the two smaller triangles flash.',
    ask: 'Which triangles does the altitude make?',
    answer: 'Two smaller right triangles, △ACD and △CBD (right angles at D), besides △ABC itself.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.eq.clear(), frame(ctx, cutRegion(ctx), {}, 0.8)]));
    S.eq = null;
    S.dMark2 = rightMark(ctx, Dp, Cp, Bp);
    await ctx.play(S.dMark2.show());
    S.fACD = fillTri(ctx, [Ap, Cp, Dp]); S.fCBD = fillTri(ctx, [Cp, Bp, Dp]); S.fABC = fillTri(ctx, [Ap, Bp, Cp]);
    await ctx.play(AnimGroup([pulseFill(S.fACD), S.alt.mark.flash()]));
    await ctx.play(AnimGroup([pulseFill(S.fCBD), S.dMark2.flash()]));
  });

  const SHAPE_OPTS = [{ id: 'both', text: 'Both of them' }, { id: 'one', text: 'Only △ACD' }, { id: 'neither', text: 'Neither' }];
  const SHAPE_SAY = {
    both: 'Both do. Pull them apart and turn them, and you can see it.',
    one: '△CBD matches too. Pull them apart and turn them, and you can see it.',
    neither: 'Both match, though they’re flipped over. Pull them apart and see.',
  };
  beat('shape-guess', {
    learn: 'Do the two smaller triangles have the same shape as △ABC?',
    teach: 'Tap Both, Only △ACD or Neither.',
    ask: 'Do △ACD and △CBD have the same shape as △ABC?',
    answer: 'Both do: flipped over and turned, each lines up with △ABC, angle for angle.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SHAPE_OPTS));
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, { bottom: w.inset().bottom }), { bottom: w.inset().bottom }, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'both' });
    ctx.say(SHAPE_SAY[g] || SHAPE_SAY.both, 'Both have the shape of △ABC.');
    await ctx.play(w.reveal('both'));
    await ctx.play(LaggedStart([pulseFill(S.fACD), pulseFill(S.fCBD)], { lagRatio: 0.6 }));
  });

  // ================================================================== the two small triangles pulled apart
  // copy 1 is △ACD, copy 2 is △CBD, each written with △ABC's roles: role A its one-arc corner, B its two-arc corner, C its right angle
  const COPY = {
    1: { names: ['A', 'C', 'D'], sides: { BC: K.white, CA: K.pink, AB: K.lav }, labels: { BC: 'h', CA: 'y', AB: 'b' } },
    2: { names: ['C', 'B', 'D'], sides: { BC: K.teal, CA: K.white, AB: K.gold }, labels: { BC: 'x', CA: 'h', AB: 'a' } },
  };
  const cp = (k) => () => FIG.pullAt(S.keys[k], S.pull[k]);
  function makeCopies(ctx) {
    const P = FIG.gen(GEN.theta);
    S.keys = { 1: FIG.pullKeys(P, 1, S.narrow), 2: FIG.pullKeys(P, 2, S.narrow) };
    S.pull = { 1: 0, 2: 0 };
    S.cp = {}; S.cpNames = {};
    for (const k of [1, 2]) {
      const q = cp(k), A = () => q().A, B = () => q().B, C = () => q().C;
      const sides = {};
      for (const s of ['BC', 'CA', 'AB']) sides[s] = { color: COPY[k].sides[s] };
      const T = (S.cp[k] = CH11.right(ctx.scene, { A, B, C }, { names: false, sides, size: ctx.narrow ? 17 : 19 }));
      T.mark('A', { arcs: 1 }); T.mark('B', { arcs: 2 });
      const [na, nb, nc] = COPY[k].names;
      S.cpNames[k] = [vname(ctx, na, A, B, C), vname(ctx, nb, B, A, C), vname(ctx, nc, C, A, B)];
    }
    S.cpOn = false;
  }
  // the equation column's place for a row, with `other` (a card's or the options' bottom band): on a wide stage the long, low
  // row either runs full width under the column (its lines take the top band, at least `min` lines' worth) or sits beside it,
  // whichever draws it bigger; on a phone the column is already above the figure
  const rowEq = (ctx, other = {}, min = 1) => {
    const q = S.eq;
    if (!q) return ins(other);
    if (ctx.narrow) return ins(q.inset(), other);
    const u = ctx.uiScale, b0 = ctx.insets || {};
    let b = 0;
    for (const id of q.rows()) { const r = q.rect(id); if (r.h) b = Math.max(b, r.y + r.h); }
    const top = { top: Math.max(b - (b0.top || 0), min * 44 * u) + 16 * u }, side = q.inset();
    const [x0, y0, x1, y1] = rowBox(), p = 2 * pad(ctx);
    const scale = (i) => {
      const w = ctx.size.w - (b0.left || 0) - (b0.right || 0) - (i.left || 0) - (i.right || 0) - p;
      const h = ctx.size.h - (b0.top || 0) - (b0.bottom || 0) - (i.top || 0) - (i.bottom || 0) - p;
      return Math.min(w / (x1 - x0), h / (y1 - y0));
    };
    const a = ins(top, other), c = ins(side, other);
    return scale(a) >= scale(c) ? a : c;
  };
  const rowBox = () => (S.narrow ? FIG.ROW.narrow.box : FIG.ROW.wide.box);
  const copyRegion = (ctx, i) => home(() => FIG.union(S.cp[1].region(0.5, { insets: i }), S.cp[2].region(0.5, { insets: i })));
  const rowRegion = (ctx, i) => home(() => FIG.union(rowBox(), S.T.region(0.5, { insets: i }), S.cp[1].region(0.5, { insets: i }), S.cp[2].region(0.5, { insets: i })));
  function showCopies() {
    if (S.cpOn) return Wait(0.01);
    S.cpOn = true;
    return AnimGroup([1, 2].map((k) => Succession([S.cp[k].show({ runTime: 0.6 }), AnimGroup([S.cp[k].mark('A').show(), S.cp[k].mark('B').show(), ...S.cpNames[k].map((m) => Write(m, { runTime: 0.4 }))])])));
  }
  function hideCopies() {
    if (!S.cpOn) return Wait(0.01);
    S.cpOn = false;
    return AnimGroup([S.cp[1].hide(), S.cp[2].hide(), fadeAll([S.cpNames[1], S.cpNames[2]], 0.5)]);
  }
  const showAlt = () => { if (S.altOn) return Wait(0.01); S.altOn = true; return AnimGroup([S.alt.show({ runTime: 0.6 }), S.dMark2 ? S.dMark2.show() : Wait(0.01)]); };
  const hideAlt = () => { if (!S.altOn) return Wait(0.01); S.altOn = false; return AnimGroup([S.alt.hide(), hideArcs([S.dMark2, S.cArcs])]); };
  // the arcs at C: one arc for ∠BCD, two for ∠ACD (34 and 29 px, outside the right-angle square)
  function cArcs(ctx) {
    if (!S.cArcs) S.cArcs = [arc(ctx, Cp, Bp, Dp, 36), arc(ctx, Cp, Ap, Dp, 36), arc(ctx, Cp, Ap, Dp, 31)];
    return AnimGroup(S.cArcs.map((a) => a.show()));
  }
  const thetaHome = () => (Math.abs(S.theta - GEN.theta) < 1e-9 ? Wait(0.01) : E.tween(S, { theta: GEN.theta }, { runTime: 0.8 }));
  // the pulled-apart row (the altitude leaves △ABC) and the cut figure (the copies leave), with the camera
  const toRow = (ctx, i) => { const a = AnimGroup([hideAlt(), showCopies()]); return AnimGroup([frame(ctx, rowRegion(ctx, i), i, 1), a]); };
  const toCut = (ctx, i, withArcs = false) => AnimGroup([frame(ctx, cutRegion(ctx, i), i, 1), hideCopies(), showAlt(), withArcs ? cArcs(ctx) : Wait(0.01)]);

  beat('pull-apart', {
    learn: 'Lifted, flipped over and turned, the three line up. Each has a right angle, a one-arc angle like ∠A and a two-arc angle like ∠B.',
    teach: 'Watch the small triangles flip.',
    ask: 'How can the two small triangles be moved to line up with △ABC, and what does each one have?',
    answer: 'Each is lifted off, flipped over its own hypotenuse and turned. Then each has a right angle, an angle equal to ∠A (one arc) and an angle equal to ∠B (two arcs).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.fACD, S.fCBD], 0.3)]));
    S.opts = null;
    makeCopies(ctx);
    for (const k of [1, 2]) S.cp[k].show().finish();
    S.cpOn = true;
    await ctx.play(AnimGroup([frame(ctx, FIG.union(FIG.pullBox(big(), S.narrow), rowBox()), {}, 1), hideAlt()]));
    await ctx.play(LaggedStart([E.tween(S.pull, { 1: 3 }, { runTime: 2.6, rateFunc: E.rate.linear }), E.tween(S.pull, { 2: 3 }, { runTime: 2.6, rateFunc: E.rate.linear })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([frame(ctx, rowRegion(ctx), {}, 0.8), LaggedStart([1, 2].map((k) => LaggedStart(S.cpNames[k].map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 })), { lagRatio: 0.5 })]));
    // one arc at each one-arc corner, two at each two-arc corner
    const T = S.T;
    T.mark('A', { arcs: 1 }); T.mark('B', { arcs: 2 });
    await ctx.play(LaggedStart([T.mark('A').show(), S.cp[1].mark('A').show(), S.cp[2].mark('A').show()], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([T.mark('B').show(), S.cp[1].mark('B').show(), S.cp[2].mark('B').show()], { lagRatio: 0.3 }));
  });

  // ================================================================== drag C: the angles always match
  const angBCD = () => FIG.angle(Cp(), Bp(), Dp());
  const angACD = () => FIG.angle(Cp(), Ap(), Dp());
  const track = () => CH11.onCircle(GEN.O, GEN.R, GEN.track);
  // a drag explore on C: n different shapes (∡A other than 35°) unlock Continue
  async function dragC(ctx, n, rows, afterSay) {
    const ro = (S.ro = CH11.readout(ctx.scene, rows, { size: ctx.narrow ? 17 : 20 }));
    const count = (seen) => `shapes: ${Math.min(n, seen.length)} of ${n}`;
    const seen = (ctx.store.seen = ctx.store.seen || []);
    S.counter = Text(count(seen), { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    const i = ins(ro.inset(), counterIns(ctx));
    await ctx.play(AnimGroup([frame(ctx, FIG.union(DRAG_BOX, S.T.region(0.4, { insets: i })), i, 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const tr = track();
    const h = (S.handle = CH11.handle(ctx.scene, Cp(), { id: 'C', label: '', project: tr, value: (p) => tr.deg(p), valueText: (p) => `angle A is ${Math.round(tr.deg(p) / 2)} degrees` }));
    h.on('change', (e) => { S.theta = e.value; ctx.scene.requestRender(); });
    h.on('release', (e) => {
      const a = Math.round(e.value / 2);
      if (a !== 35 && !seen.includes(a)) seen.push(a);
      ctx.store.theta = e.value;
      S.counter.setContent(count(seen));
      if (seen.length >= n) say(ctx, afterSay[0], afterSay[1]);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.theta !== undefined) { S.theta = ctx.store.theta; h.setDraft(Cp()); }
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => seen.length >= n });
    h.lock();
    await moveOn(ctx);
  }
  // the readout, counter and handle of an explore leave; C goes home to ∡A = 35°
  function endDrag() {
    const a = AnimGroup([S.ro ? S.ro.hide() : Wait(0.01), fadeAll([S.counter], 0.4), S.handle ? S.handle.hide() : Wait(0.01), thetaHome()]);
    S.ro = null; S.counter = null; S.handle = null;
    return a;
  }

  const DRAG_ANGLES_DONE = ['∡BCD always equals ∡A, and ∡ACD always equals ∡B, whatever the shape.', '∡BCD = ∡A and ∡ACD = ∡B every time.'];
  beat('drag-angles', {
    learn: 'Do the arcs tell the truth? Drag C to reshape the triangle and watch the four angles. Which pairs stay equal?',
    teach: 'Drag dot C to three new shapes.',
    ask: 'As C moves, which of the four angles ∡A, ∡BCD, ∡B, ∡ACD stay equal?',
    answer: '∡BCD always equals ∡A, and ∡ACD always equals ∡B, whatever the shape of the triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(toCut(ctx, {}, true));
    const deg = { dp: 0, unit: '°', color: K.white };
    await dragC(ctx, 3, [
      Object.assign({ id: 'A', tex: '\\measuredangle A', value: () => S.T.angle('A') }, deg),
      Object.assign({ id: 'BCD', tex: '\\measuredangle BCD', value: angBCD }, deg),
      Object.assign({ id: 'B', tex: '\\measuredangle B', value: () => S.T.angle('B') }, deg),
      Object.assign({ id: 'ACD', tex: '\\measuredangle ACD', value: angACD }, deg),
    ], DRAG_ANGLES_DONE);
  });

  beat('angles-why', {
    learn: 'Why? A right triangle’s two acute angles add to 90°. In △ACD those are ∠A and ∠ACD; in △ABC they’re ∠A and ∠B.',
    teach: 'Watch both sums of 90° appear.',
    ask: 'Which pairs of angles add to 90°, and why?',
    answer: 'In right △ACD, ∡A + ∡ACD = 90°; in right △ABC, ∡A + ∡B = 90°: the acute angles of a right triangle add to 90°.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([endDrag(), frame(ctx, cutRegion(ctx, q.inset()), q.inset(), 0.8)]));
    const T = S.T;
    await ctx.play(AnimGroup([pulseFill(S.fACD), T.mark('A').flash(), S.cArcs[1].flash(), S.cArcs[2].flash()]));
    await ctx.play(q.add('\\measuredangle A + \\measuredangle ACD = 90^{\\circ}', { id: 'l1' }).anim);
    await ctx.play(AnimGroup([pulseFill(S.fABC), T.mark('A').flash(), T.mark('B').flash()]));
    await ctx.play(q.add('\\measuredangle A + \\measuredangle B = 90^{\\circ}', { id: 'l2' }).anim);
  });

  beat('angles-equal', {
    learn: 'Both sums are 90°, so ${\\measuredangle A + \\measuredangle ACD} = {\\measuredangle A + \\measuredangle B}$. Take ∡A away from both sides: $\\measuredangle ACD = \\measuredangle B$.',
    teach: 'Watch 90° become ∡A + ∡B.',
    ask: 'Why is ∡ACD = ∡B?',
    answer: 'Both ∡A + ∡ACD and ∡A + ∡B equal 90°, so they are equal; subtracting ∡A from both sides gives ∡ACD = ∡B.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('l1', '\\measuredangle A + \\measuredangle ACD = \\measuredangle A + \\measuredangle B', { extra: ['l2'], runTime: 1.4 }));
    await ctx.play(q.add('\\measuredangle ACD = \\measuredangle B', { id: 'l3' }).anim);
    await ctx.play(AnimGroup([S.cArcs[1].flash(), S.cArcs[2].flash(), S.T.mark('B').flash()]));
  });

  beat('angles-bcd', {
    learn: 'In △CBD, ${\\measuredangle BCD + \\measuredangle B} = 90^\\circ$ too, and 90° is ${\\measuredangle A + \\measuredangle B}$. Take ∡B away from both: $\\measuredangle BCD = \\measuredangle A$.',
    teach: 'Watch 90° become ∡A + ∡B again.',
    ask: 'Why is ∡BCD = ∡A?',
    answer: 'In right △CBD the acute angles add to 90°: ∡BCD + ∡B = 90° = ∡A + ∡B. Subtracting ∡B from both sides gives ∡BCD = ∡A.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.remove('l1'));
    await ctx.play(AnimGroup([pulseFill(S.fCBD), S.cArcs[0].flash(), S.T.mark('B').flash()]));
    await ctx.play(q.add('\\measuredangle BCD + \\measuredangle B = 90^{\\circ}', { id: 'l4' }).anim);
    await ctx.play(q.replace('l4', '\\measuredangle BCD + \\measuredangle B = \\measuredangle A + \\measuredangle B', { extra: ['l2'], runTime: 1.4 }));
    await ctx.play(q.add('\\measuredangle BCD = \\measuredangle A', { id: 'l5' }).anim);
    await ctx.play(AnimGroup([S.cArcs[0].flash(), S.T.mark('A').flash()]));
  });

  // ================================================================== A.A. and the theorem
  beat('aa', {
    learn: 'Each small triangle has a right angle and shares ∠A or ∠B with △ABC. By the A.A. Similarity Theorem, each is similar to △ABC.',
    teach: 'Read the two similarities.',
    ask: 'Why is △ACD similar to △ABC, and why is △CBD?',
    answer: '△ACD and △ABC both have a right angle and share ∠A; △CBD and △ABC both have a right angle and share ∠B. Two equal pairs of angles: A.A.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.clear());
    await ctx.play(AnimGroup([pulseFill(S.fACD), S.T.mark('A').flash(), S.alt.mark.flash()]));
    await ctx.play(q.add('\\triangle ABC \\sim \\triangle ACD', { id: 's1' }).anim);
    await ctx.play(q.note('\\text{A.A.: right angles, shared } \\angle A', { id: 'n1', near: 's1' }).anim);
    await ctx.play(AnimGroup([pulseFill(S.fCBD), S.T.mark('B').flash(), S.dMark2.flash()]));
    await ctx.play(q.add('\\triangle ABC \\sim \\triangle CBD', { id: 's2' }).anim);
    await ctx.play(q.note('\\text{A.A.: right angles, shared } \\angle B', { id: 'n2', near: 's2' }).anim);
  });

  const SIM = [['A', 'B', 'C'], ['A', 'C', 'D'], ['C', 'B', 'D']];
  const simTex = (k) => SIM.map((t) => `\\triangle ${t.map((L, i) => (k == null || i === k ? L : col(K.muted, L))).join('')}`).join(' \\sim ');
  const HAT = { name: 'Hypotenuse Altitude Theorem', text: 'Drawing the altitude from a right triangle’s right angle to its hypotenuse makes two smaller triangles; all three triangles are similar.' };
  beat('theorem', {
    learn: '△ACD and △CBD are each similar to △ABC, so they’re similar to each other (Third Triangle Similarity Corollary). All three match.',
    teach: 'Read the new theorem’s card.',
    ask: 'State the Hypotenuse Altitude Theorem.',
    answer: 'The altitude from the right angle to the hypotenuse makes two smaller triangles, and all three triangles are similar: △ABC ∼ △ACD ∼ △CBD. (△ACD ∼ △CBD because both are similar to △ABC: the Third Triangle Similarity Corollary.)',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([q.remove('n1'), q.remove('n2')]));
    await ctx.play(q.merge(['s1', 's2'], simTex(null), { id: 'sim', runTime: 1.4 }));
    S.card = card(ctx, HAT);
    const i = ins(q.inset(), S.card.inset());
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.8), S.card.show()]));
    await ctx.play(S.card.flash());
  });

  beat('order', {
    learn: 'The letters are in matching order: first the one-arc corners, then the two-arc corners, and last the right angles.',
    teach: 'Watch matching corners pulse.',
    ask: 'In △ABC ∼ △ACD ∼ △CBD, which corners match?',
    answer: 'Letter by letter: A, A, C are the one-arc corners; B, C, B the two-arc corners; C, D, D the right angles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.card.mobs, 0.4));
    S.card = null;
    await ctx.play(toRow(ctx, rowEq(ctx)));
    const line = S.eq.line('sim');
    const names = [[S.bigNames.A, S.bigNames.B, S.bigNames.C], S.cpNames[1], S.cpNames[2]];
    const marks = [[S.T.mark('A'), S.cp[1].mark('A'), S.cp[2].mark('A')], [S.T.mark('B'), S.cp[1].mark('B'), S.cp[2].mark('B')], null];
    for (let k = 0; k < 3; k++) {
      line.setContent(simTex(k));
      await ctx.play(AnimGroup([...names.map((n) => Indicate(n[k], { scale: 1.6, runTime: 1 })), ...(marks[k] ? marks[k].map((m) => m.flash()) : [])]));
      await ctx.wait(0.3);
    }
    line.setContent(simTex(null));
  });

  // ================================================================== the altitude as a mean
  function labelCopies() {
    const steps = [];
    for (const k of [2, 1]) {
      for (const s of ['BC', 'CA', 'AB']) {
        const segm = S.cp[k].side(s), c = COPY[k].sides[s];
        steps.push(Succession([step(() => segm.set({ label: COPY[k].labels[s], labelColor: c })), Write(segm.label, { runTime: 0.4 })]));
      }
    }
    return LaggedStart(steps, { lagRatio: 0.35 });
  }
  beat('name-pieces', {
    learn: 'Label every side. △CBD has legs $x$ and $h$; △ACD has legs $h$ and $y$. Each one’s hypotenuse is a leg of △ABC.',
    teach: 'Watch the labels land on each triangle.',
    ask: 'What are the sides of △CBD and △ACD called?',
    answer: '△CBD has legs x and h and hypotenuse a; △ACD has legs h and y and hypotenuse b.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(labelCopies());
    const i = rowEq(ctx);
    await ctx.play(frame(ctx, rowRegion(ctx, i), i, 0.6));
  });

  // dim or restore a whole figure (a CH11.right) and its names
  const dimT = (T, names, to) => { const l = flat([T.mobs, names]); return l.length ? E.Transform(l, { opacity: to }, { runTime: 0.5 }) : Wait(0.01); };
  const bigNamesL = () => Object.values(S.bigNames);
  beat('small-pair', {
    learn: 'Pair the sides across from equal angles. Across from one arc: $x$ and $h$. Across from two arcs: $h$ and $y$.',
    teach: 'Watch the matching sides pulse.',
    ask: 'Which sides of △CBD and △ACD match?',
    answer: 'Across from the one-arc angles, x (in △CBD) and h (in △ACD); across from the two-arc angles, h (in △CBD) and y (in △ACD).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(dimT(S.T, bigNamesL(), 0.3));
    const c1 = S.cp[1], c2 = S.cp[2], P1 = cp(1), P2 = cp(2);
    // x = BD of △CBD (role BC) with h = CD of △ACD (role BC); then h = DC of △CBD (role CA) with y = DA of △ACD (role CA)
    await ctx.play(AnimGroup([c2.mark('A').flash(), c1.mark('A').flash()]));
    await ctx.play(AnimGroup([flashSeg(() => P2().B, () => P2().C, K.teal), flashSeg(() => P1().B, () => P1().C, K.white), Indicate([c2.side('BC').label, c1.side('BC').label], { scale: 1.5, runTime: 1 })]));
    await ctx.play(AnimGroup([c2.mark('B').flash(), c1.mark('B').flash()]));
    await ctx.play(AnimGroup([flashSeg(() => P2().C, () => P2().A, K.white), flashSeg(() => P1().C, () => P1().A, K.pink), Indicate([c2.side('CA').label, c1.side('CA').label], { scale: 1.5, runTime: 1 })]));
  });

  const RATIO_OPTS = [{ id: 'hy', text: '\\dfrac{h}{y}', tex: true }, { id: 'yh', text: '\\dfrac{y}{h}', tex: true }, { id: 'xy', text: '\\dfrac{x}{y}', tex: true }];
  const RATIO_SAY = {
    hy: '$\\tfrac{x}{h} = \\tfrac{h}{y}$: each side of △CBD over its match in △ACD gives the same ratio.',
    yh: 'That turns one ratio upside down. Keep △CBD on top in both: $x$ over its match $h$, then $h$ over its match $y$.',
    xy: '$x$ and $y$ aren’t a matching pair. Pair $x$ with $h$, and $h$ with $y$: the sides across from equal angles.',
  };
  beat('ratio-guess', {
    learn: 'Similar triangles have proportional sides: matching sides make equal ratios. So $\\tfrac{x}{h}$ equals which ratio?',
    teach: 'Tap h/y, y/h or x/y below.',
    ask: 'Since △CBD ∼ △ACD, x/h equals which ratio?',
    answer: 'h/y: x matches h and h matches y, so x/h = h/y (each side of △CBD over its match in △ACD).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, RATIO_OPTS, { layout: 'row' }));
    const i = rowEq(ctx, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, rowRegion(ctx, i), i, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'hy' });
    ctx.say(RATIO_SAY[g] || RATIO_SAY.hy, 'x/h = h/y.');
    await ctx.play(w.reveal('hy'));
    // the two matching pairs, in the ratio's order: x with h, then h with y
    await ctx.play(Succession([Indicate([S.cp[2].side('BC').label, S.cp[1].side('BC').label], { scale: 1.5, runTime: 1 }),
      Indicate([S.cp[2].side('CA').label, S.cp[1].side('CA').label], { scale: 1.5, runTime: 1 })]));
  });

  const fracXH = `\\dfrac{${Lx}}{h} = \\dfrac{h}{${Ly}}`;
  const AMC = { name: 'Altitude Mean Corollary', text: `In a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse’s two pieces: $\\frac{${Lx}}{h} = \\frac{h}{${Ly}}$.` };
  beat('mean', {
    learn: 'Both means of $\\tfrac{x}{h} = \\tfrac{h}{y}$ are $h$, so $h$ is the geometric mean between $x$ and $y$: the *Altitude Mean Corollary*.',
    teach: 'Read the Altitude Mean Corollary card.',
    ask: 'State the Altitude Mean Corollary.',
    answer: 'In a right triangle, the altitude to the hypotenuse is the geometric mean of the two pieces of the hypotenuse: x/h = h/y.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([S.opts.hide(), dimT(S.T, bigNamesL(), 1), q.remove('sim')]));
    S.opts = null;
    await ctx.play(q.add(fracXH, { id: 'm' }).anim);
    await ctx.play(AnimGroup([Indicate(q.line('m'), { scale: 1.15, runTime: 1 }), Indicate([S.cp[2].side('CA').label, S.cp[1].side('BC').label], { scale: 1.6, runTime: 1 })]));
    S.card = card(ctx, AMC);
    const i = rowEq(ctx, S.card.inset());
    // on a phone the stacked row, the column and the card crowd the stage: △ABC (not used by this proportion) steps out
    // while the card shows, and the two copies get the room
    if (S.narrow) await ctx.play(AnimGroup([dimT(S.T, bigNamesL(), 0), frame(ctx, copyRegion(ctx, i), i, 0.8), S.card.show()]));
    else await ctx.play(AnimGroup([frame(ctx, rowRegion(ctx, i), i, 0.8), S.card.show()]));
  });

  beat('h-squared', {
    learn: 'By the Means-Extremes Property, $h \\cdot h = x \\cdot y.$ So $h^2 = x\\,y$: the altitude squared equals the product of the two pieces.',
    teach: 'Watch x/h = h/y become h² = xy.',
    ask: 'What does the Means-Extremes Property turn x/h = h/y into?',
    answer: 'The product of the means equals the product of the extremes: h · h = x · y, so h² = xy.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([fadeAll(S.card.mobs, 0.4), S.narrow ? dimT(S.T, bigNamesL(), 1) : Wait(0.01)]));
    S.card = null;
    await ctx.play(q.note('\\text{means: } h,\\ h \\quad \\text{extremes: } ' + `${Lx},\\ ${Ly}`, { id: 'me', near: 'm' }).anim);
    await ctx.play(q.replace('m', `h^2 = ${Lx}\\,${Ly}`, { runTime: 1.4 }));
    await ctx.play(Indicate(q.line('m'), { scale: 1.2, runTime: 1 }));
    const i = rowEq(ctx);
    await ctx.play(frame(ctx, rowRegion(ctx, i), i, 0.8));
  });

  const DRAG_MEAN_DONE = ['Always equal: wherever C goes, $h^2$ matches the product of the two pieces.', 'h² = xy for every shape.'];
  beat('drag-mean', {
    learn: 'Drag C to test it on other shapes. The readout shows $h^2$ and the product $x \\cdot y$.',
    teach: 'Drag dot C to two new shapes.',
    ask: 'As C moves, how do h² and x · y compare?',
    answer: 'They stay equal for every shape: h² = xy.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.eq.clear(), toCut(ctx, {})]));
    S.eq = null;
    const cut = () => FIG.cut(Ap(), Bp(), Cp());
    await dragC(ctx, 2, [
      { id: 'h2', tex: 'h^2', value: () => cut().h ** 2, dp: 2, color: K.white },
      { id: 'xy', tex: `${Lx} \\cdot ${Ly}`, value: () => cut().x * cut().y, dp: 2, color: K.white },
    ], DRAG_MEAN_DONE);
  });

  // ================================================================== the legs: projections
  beat('name-legs', {
    learn: 'Now the legs. Leg $a$ is a leg of △ABC but the hypotenuse of △CBD. Can we link $a$ to the big hypotenuse $c$?',
    teach: 'Watch leg a pulse in both triangles.',
    ask: 'What is leg a in △ABC, and what is it in △CBD?',
    answer: 'A leg of △ABC, but the hypotenuse of △CBD. The question is how a is linked to c.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(endDrag());
    await ctx.play(toRow(ctx, {}));
    const P2 = cp(2);
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), Indicate(S.T.side('BC').label, { scale: 1.6, runTime: 1 })]));
    await ctx.play(AnimGroup([flashSeg(() => P2().A, () => P2().B, K.gold), Indicate(S.cp[2].side('AB').label, { scale: 1.6, runTime: 1 })]));
    await ctx.play(AnimGroup([flashSeg(Ap, Bp, K.peri), Indicate(S.T.side('AB').label, { scale: 1.6, runTime: 1 })]));
  });

  // gray light rays falling straight down onto AB over the stretch from x0 to x1, each stopping where it meets the leg from p to q
  function rays(x0, x1, p, q, n = 5) {
    const top = Cp()[1] + 0.9, out = [];
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * (i - 0.5) / n, t = (x - p[0]) / (q[0] - p[0]), y = p[1] + t * (q[1] - p[1]);
      out.push(new PathMob([[x, top], [x, y]], { stroke: K.muted, width: 1.5, z: 3 }));
      out.push(new PathMob([[x, y], [x - 0.09, y + 0.16], [x + 0.09, y + 0.16], [x, y]], { stroke: K.muted, width: 1.5, z: 3, closed: true, style: { fill: K.muted, fillOpacity: 1 } }));
    }
    return out;
  }
  beat('shadow-light', {
    learn: 'Leg $a$ sits over which piece of the hypotenuse? Shine light straight down onto AB: $a$’s shadow is $x$, and the other leg’s is $y$.',
    teach: 'Watch each leg cast its shadow on AB.',
    ask: 'With light falling straight down onto the hypotenuse, what shadow does each leg cast?',
    answer: 'Leg a’s shadow is the piece x = BD; leg b’s shadow is the piece y = DA.',
  }, async (ctx) => {
    ctx.say();
    const top = Cp()[1] + 1.1;
    await ctx.play(toCut(ctx, {}));
    await ctx.play(frame(ctx, FIG.union(cutRegion(ctx), [-4.6, -2.2, 4.6, top + 0.3]), {}, 0.6));
    const C = Cp(), D = Dp(), A = Ap(), B = Bp();
    S.raysA = rays(D[0], B[0], C, B);
    await ctx.play(LaggedStart(S.raysA.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.15 }));
    S.shadeX = fillTri(ctx, [C, B, D], K.muted);
    await ctx.play(AnimGroup([E.Transform(S.shadeX, { fillOpacity: 0.3 }, { runTime: 0.6 }), flashSeg(B, D, K.teal), Indicate(S.alt.x.label, { scale: 1.6, runTime: 1 })]));
    S.raysB = rays(A[0], D[0], A, C);
    await ctx.play(LaggedStart(S.raysB.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.15 }));
    S.shadeY = fillTri(ctx, [A, C, D], K.muted);
    await ctx.play(AnimGroup([E.Transform(S.shadeY, { fillOpacity: 0.3 }, { runTime: 0.6 }), flashSeg(D, A, K.pink), Indicate(S.alt.y.label, { scale: 1.6, runTime: 1 })]));
  });

  const PROJ = { name: 'Projection', text: 'The projection of a leg on the hypotenuse is the piece of the hypotenuse between the leg’s end and the altitude’s foot.' };
  beat('projection', {
    learn: 'That shadow has a name: $x$ is the *projection* of leg $a$ on the hypotenuse, the piece of the hypotenuse right under that leg.',
    teach: 'Read the projection card.',
    ask: 'What is the projection of a leg on the hypotenuse?',
    answer: 'The piece of the hypotenuse between the leg’s end and the foot of the altitude: x = BD for leg a, y = DA for leg b.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.raysA, S.raysB, S.shadeY], 0.5));
    S.raysA = S.raysB = S.shadeY = null;
    S.card = card(ctx, PROJ);
    const i = S.card.inset();
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.8), S.card.show()]));
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), flashSeg(Bp, Dp, K.teal), Indicate([S.T.side('BC').label, S.alt.x.label], { scale: 1.6, runTime: 1 })]));
  });

  const fracCA = `\\dfrac{${Lc}}{${La}} = \\dfrac{${La}}{${Lx}}`;
  beat('big-pair', {
    learn: 'Compare △ABC with △CBD. Hypotenuse $c$ matches $a$, and $a$ matches $x$ (one arc). So $\\tfrac{c}{a} = \\tfrac{a}{x}.$',
    teach: 'Watch the matching sides pulse.',
    ask: 'Which sides of △ABC and △CBD match, and what proportion do they give?',
    answer: 'The hypotenuses c and a match, and a and x (across from the one-arc angles) match, so c/a = a/x.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.card.mobs, S.shadeX], 0.4));
    S.card = null; S.shadeX = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(toRow(ctx, rowEq(ctx, {}, 1.6)));
    await ctx.play(dimT(S.cp[1], S.cpNames[1], 0.25));
    const P2 = cp(2);
    await ctx.play(AnimGroup([flashSeg(Ap, Bp, K.peri), flashSeg(() => P2().A, () => P2().B, K.gold), Indicate([S.T.side('AB').label, S.cp[2].side('AB').label], { scale: 1.6, runTime: 1 })]));
    await ctx.play(AnimGroup([S.T.mark('A').flash(), S.cp[2].mark('A').flash()]));
    await ctx.play(AnimGroup([flashSeg(Bp, Cp, K.gold), flashSeg(() => P2().B, () => P2().C, K.teal), Indicate([S.T.side('BC').label, S.cp[2].side('BC').label], { scale: 1.6, runTime: 1 })]));
    await ctx.play(q.add(fracCA, { id: 'p' }).anim);
  });

  const LEG_OPTS = [{ id: 'by', text: '\\dfrac{c}{b} = \\dfrac{b}{y}', tex: true }, { id: 'bx', text: '\\dfrac{c}{b} = \\dfrac{b}{x}', tex: true }, { id: 'bh', text: '\\dfrac{c}{b} = \\dfrac{b}{h}', tex: true }];
  const LEG_SAY = {
    by: '$\\tfrac{c}{b} = \\tfrac{b}{y}$: the hypotenuses $c$ and $b$ match, and $b$ matches $y$, across from two arcs.',
    bx: '$x$ lies under the other leg. Leg $b$’s own projection, the piece right under it, is $y$: $\\tfrac{c}{b} = \\tfrac{b}{y}.$',
    bh: '$h$ sits across from one arc in △ACD, so it matches the other leg. Leg $b$’s match is $y$: $\\tfrac{c}{b} = \\tfrac{b}{y}.$',
  };
  beat('leg-guess', {
    learn: 'Now compare △ABC with △ACD. Which proportion is true for leg $b$?',
    teach: 'Tap one of the three proportions below.',
    ask: 'Since △ABC ∼ △ACD, which proportion holds for leg b?',
    answer: 'c/b = b/y: the hypotenuses c and b match, and b and y sit across from the two-arc angles.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([dimT(S.cp[2], S.cpNames[2], 0.25), dimT(S.cp[1], S.cpNames[1], 1)]));
    const w = (S.opts = options(ctx, LEG_OPTS, { layout: 'row' }));
    const i = rowEq(ctx, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([frame(ctx, rowRegion(ctx, i), i, 0.6), w.show()]));
    const g = await ctx.ask(w, { default: 'by' });
    ctx.say(LEG_SAY[g] || LEG_SAY.by, 'c/b = b/y.');
    await ctx.play(w.reveal('by'));
    // leg b's match: y, across from the two arcs in △ACD
    await ctx.play(AnimGroup([S.cp[1].mark('B').flash(), Indicate([S.cp[1].side('CA').label], { scale: 1.6, runTime: 1.4 })]));
  });

  const LMC = { name: 'Leg Mean Corollary', text: `In a right triangle, a leg’s length is the geometric mean of the hypotenuse and that leg’s projection: $\\frac{${Lc}}{${La}} = \\frac{${La}}{${Lx}}$ and $\\frac{${Lc}}{${Lb}} = \\frac{${Lb}}{${Ly}}$.` };
  beat('leg-mean', {
    learn: '$\\tfrac{c}{a} = \\tfrac{a}{x}$ gives $a^2 = c\\,x$: each leg is the geometric mean of the hypotenuse and its own projection. The *Leg Mean Corollary*.',
    teach: 'Watch a² = cx appear, then hold as C moves.',
    ask: 'State the Leg Mean Corollary, and what it gives for legs a and b.',
    answer: 'Each leg is the geometric mean of the hypotenuse and its own projection: c/a = a/x and c/b = b/y, so a² = cx and b² = cy.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), dimT(S.cp[2], S.cpNames[2], 1)]));
    S.opts = null;
    const q = S.eq;
    await ctx.play(q.replace('p', `${La}^2 = ${Lc}\\,${Lx}`, { runTime: 1.4 }));
    // for every shape: back on the cut figure, C swings along its path while a² and c · x stay equal
    const cut = () => FIG.cut(Ap(), Bp(), Cp());
    const ro = (S.ro = CH11.readout(ctx.scene, [
      { id: 'a2', tex: `${La}^2`, value: () => cut().a ** 2, dp: 2, color: K.white },
      { id: 'cx', tex: `${Lc} \\cdot ${Lx}`, value: () => cut().c * cut().x, dp: 2, color: K.white },
    ], { place: 'bottom', size: ctx.narrow ? 17 : 20 }));
    const i0 = ins(q.inset(), ro.inset());
    await ctx.play(AnimGroup([frame(ctx, FIG.union(DRAG_BOX, home(() => S.T.region(0.4, { insets: i0 }))), i0, 1), hideCopies(), showAlt(), ro.show()]));
    await ctx.play(Succession([E.tween(S, { theta: 45 }, { runTime: 1.4 }), E.tween(S, { theta: 115 }, { runTime: 2 }), E.tween(S, { theta: GEN.theta }, { runTime: 1.2 })]));
    await ctx.play(ro.hide());
    S.ro = null;
    await ctx.play(q.add(`${Lb}^2 = ${Lc}\\,${Ly}`, { id: 'p2' }).anim);
    S.card = card(ctx, LMC);
    const i = ins(q.inset(), S.card.inset());
    await ctx.play(AnimGroup([frame(ctx, cutRegion(ctx, i), i, 0.8), S.card.show()]));
  });

  // ================================================================== your turn: the 3-4-5 triangle
  function buildYT(ctx) {
    const sz = ctx.narrow ? 17 : 19;
    const T = (S.yt = CH11.right(ctx.scene, { A: YT.A, B: YT.B, C: YT.C }, {
      names: false, size: sz,
      sides: { BC: { color: K.gold, label: '3\\text{ cm}' }, CA: { color: K.lav, label: '4\\text{ cm}' }, AB: { color: K.peri, label: '5\\text{ cm}' } },
    }));
    S.ytAlt = T.altitude({ name: 'D', h: {}, x: { color: K.teal, label: `${Lx} = \\,?` }, y: { color: K.pink } });
    S.ytNames = [vname(ctx, 'A', YT.A, YT.B, YT.C), vname(ctx, 'B', YT.B, YT.A, YT.C), vname(ctx, 'C', YT.C, YT.A, YT.B)];
  }
  const ytRegion = (ctx, i) => FIG.union(YT.box, S.yt.region(0.5, { insets: i }));
  const YT_OPTS = [{ id: 'x18', text: '1.8 cm' }, { id: 'x25', text: '2.5 cm' }, { id: 'x32', text: '3.2 cm' }];
  const YT_SAY = {
    x18: '1.8 cm. The 3-cm leg is the mean of the hypotenuse and its projection: $3^2 = 5\\,x$, so $x$ = 9 ÷ 5 = 1.8.',
    x25: '2.5 cm would put D in the middle of AB. It isn’t there: $3^2 = 5\\,x$, so $x$ = 1.8. The next step shows why.',
    x32: '3.2 cm is the other piece, the projection of the 4-cm leg. For the 3-cm leg, $3^2 = 5\\,x$ gives $x$ = 1.8.',
  };
  beat('your-turn', {
    learn: 'Your turn. A right triangle’s legs are 3 cm and 4 cm, and its hypotenuse is 5 cm. How long is $x$, the projection of the 3-cm leg?',
    teach: 'Tap 1.8 cm, 2.5 cm or 3.2 cm below.',
    ask: 'Legs 3 cm and 4 cm, hypotenuse 5 cm: how long is x, the projection of the 3-cm leg?',
    answer: '1.8 cm: by the Leg Mean Corollary, 3² = 5x, so x = 9 ÷ 5 = 1.8.',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.eq = null; S.card = null; S.T = null; S.alt = null; S.cp = null; S.cArcs = null; S.dMark2 = null;
    ctx.say();
    buildYT(ctx);
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true, layout: 'row' }));
    const i = { bottom: w.inset().bottom };
    frameNow(ctx, ytRegion(ctx, i), i);
    await ctx.play(S.yt.show());
    await ctx.play(AnimGroup([S.ytAlt.show(), LaggedStart(S.ytNames.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x18' });
    ctx.say(YT_SAY[g] || YT_SAY.x18, 'x = 1.8 cm.');
    await ctx.play(w.reveal('x18'));
    // x is the piece under the 3-cm leg
    await ctx.play(Succession([flashSeg(FIG.YT.B, FIG.YT.D, K.teal), flashSeg(FIG.YT.B, FIG.YT.D, K.teal)]));
  });

  beat('your-turn-why', {
    learn: 'Why not 2.5? By $a^2 = c\\,x$, each piece is its leg² ÷ 5: 9 ÷ 5 and 16 ÷ 5. Equal only if the legs are equal, so D sits nearer B.',
    teach: 'Watch 3 and 5 fly into a² = cx.',
    ask: 'Why isn’t x half the hypotenuse, 2.5 cm?',
    answer: 'By the Leg Mean Corollary each piece is its own leg squared ÷ the hypotenuse: x = 9 ÷ 5 = 1.8 and y = 16 ÷ 5 = 3.2. The pieces are equal (D in the middle) only when the legs are equal; here the 3-cm leg is shorter, so D sits nearer B.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(frame(ctx, ytRegion(ctx, q.inset()), q.inset(), 0.8));
    // the midpoint of AB, a gray tick: D is clearly to its right
    const ui = ctx.uiScale;
    S.midTick = new PathMob([YT.M, YT.M], { stroke: K.muted, width: 2, z: 9 });
    S.midTick.addUpdater((m, sc) => { const k = 9 * ui / sc.cam.s; m.pts = [[YT.M[0], YT.M[1] - k], [YT.M[0], YT.M[1] + k]]; });
    S.midLab = tex('\\text{middle}', YT.M, { dx: -26 * ui, dy: -20 * ui, size: ctx.narrow ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([Create(S.midTick, { runTime: 0.4 }), FadeIn(S.midLab, { runTime: 0.4 })]));
    await ctx.play(q.add(`${La}^2 = ${Lc}\\,${Lx}`, { id: 'r1' }).anim);
    await ctx.play(q.replace('r1', `${col(K.gold, '3')}^2 = ${col(K.peri, '5')}\\,${Lx}`, { extra: [S.yt.side('BC').label, S.yt.side('AB').label], runTime: 1.4 }));
    await ctx.play(q.add(`${Lx} = 9 \\div 5 = 1.8`, { id: 'r2' }).anim);
    const xs = S.ytAlt.x;
    await ctx.play(FadeOut(xs.label, { runTime: 0.3 }));
    xs.set({ label: '1.8\\text{ cm}', labelColor: K.teal });
    await ctx.play(Write(xs.label, { runTime: 0.5 }));
  });

  beat('your-turn-h', {
    learn: 'Then $y$ = 5 − 1.8 = 3.2, and $h^2 = x\\,y$ = 1.8 · 3.2 = 5.76. So the altitude is √5.76 = 2.4 cm.',
    teach: 'Watch 1.8 and 3.2 fly into h² = xy.',
    ask: 'How long are y and the altitude h in the 3-4-5 triangle?',
    answer: 'y = 5 − 1.8 = 3.2 cm, and h² = xy = 1.8 · 3.2 = 5.76, so h = 2.4 cm.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, ys = S.ytAlt.y, hs = S.ytAlt.h;
    ys.set({ label: '3.2\\text{ cm}', labelColor: K.pink });
    await ctx.play(fadeAll([S.midTick, S.midLab], 0.3));
    S.midTick = S.midLab = null;
    await ctx.play(AnimGroup([Write(ys.label, { runTime: 0.5 }), q.note(`${Ly} = 5 - 1.8 = 3.2`, { id: 'yn', near: 'r2' }).anim]));
    await ctx.play(q.add(`h^2 = ${Lx}\\,${Ly}`, { id: 'r3' }).anim);
    await ctx.play(q.replace('r3', 'h^2 = 1.8 \\cdot 3.2', { extra: ['r2', 'yn'], runTime: 1.4 }));
    await ctx.play(q.add('h = \\sqrt{5.76} = 2.4', { id: 'r4' }).anim);
    hs.set({ label: '2.4\\text{ cm}' });
    await ctx.play(AnimGroup([Write(hs.label, { runTime: 0.5 }), flashSeg(YT.C, YT.D)]));
  });

  // ================================================================== the hook resolved
  function buildHook(ctx) {
    S.ground = FIG.ground(H.groundTo[0], H.groundTo[1]);
    S.labels = hookLabels(ctx);
    S.pose = Object.assign({}, FIG.SQ_POSES.post);
    S.sq = FIG.square(S);
    S.post = new PathMob([H.D, H.C], { stroke: K.white, width: 2, z: 4 });
    S.nearSight = sight(H.shortTip, H.B); S.farSight = sight(H.longTip, H.A);
    S.nearPiece = piece(H.D, H.B, K.teal); S.farPiece = piece(H.D, H.A, K.pink);
    S.nearDot = new Dot(H.B, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 9 });
    return [S.ground.line, ...S.ground.hatch, S.post, S.nearSight, S.farSight, S.nearPiece, S.farPiece, S.nearDot, ...S.sq.all, ...Object.values(S.labels)];
  }
  beat('resolve', {
    learn: 'Back to the square: the post is the altitude to the hypotenuse, so $h^2 = x\\,y$ gives $8^2 = 2\\,y$, and $y = 32$.',
    teach: 'Watch 8 and 2 fly into h² = xy.',
    ask: 'How does h² = xy find the far mark?',
    answer: 'The square’s corner is the right angle and the post is the altitude: h = 8 and x = 2, so 8² = 2y and y = 32 feet.',
  }, async (ctx) => {
    hookTint(ctx, true);
    await wipe(ctx, 0.6);
    S.eq = null; S.yt = null; S.ytAlt = null; S.ytNames = null; S.midTick = null; S.midLab = null;
    ctx.say();
    const q = (S.eq = eqsOf(ctx));
    frameNow(ctx, hookBox(ctx), q.inset());
    const ms = buildHook(ctx);
    await ctx.play(LaggedStart(ms.map((m) => (m instanceof Label ? Write(m, { runTime: 0.4 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.03 }));
    const ui = ctx.uiScale, sz = ctx.narrow ? 16 : 18;
    S.hookNames = [tex('\\mathrm{C}', H.C, { dy: -18 * ui, size: sz }), tex('\\mathrm{D}', H.D, { dx: -14 * ui, dy: 16 * ui, size: sz }), tex('\\mathrm{B}', H.B, { dx: 12 * ui, dy: -14 * ui, size: sz })];
    await ctx.play(LaggedStart(S.hookNames.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(flashSeg(H.C, H.D));
    await ctx.play(q.add(`h^2 = ${Lx}\\,${Ly}`, { id: 'k1' }).anim);
    await ctx.play(q.replace('k1', `8^2 = ${col(K.teal, '2')}\\,${Ly}`, { extra: [S.labels.post, S.labels.near], runTime: 1.4 }));
    await ctx.play(q.add(`${Ly} = 64 \\div 2 = 32`, { id: 'k2' }).anim);
  });

  const BACK_SAY = {
    f32: '32 feet: you had it. The square’s corner is the right angle and the post is the altitude: $8 \\cdot 8 = 2 \\cdot 32.$',
    f10: '10 feet adds the post to the near piece. The rule multiplies: $8 \\cdot 8 = 2 \\cdot 32$, so the far mark is 32 feet away.',
    f16: '16 = 8 × 2 multiplies the two lengths we know. The rule is $8 \\cdot 8 = 2 \\cdot y$, so the far mark is 32 feet away.',
  };
  beat('guess-back', {
    learn: 'Drawn to scale, the far mark is 32 feet from the post. Here is the guess you saved at the start.',
    teach: 'Compare your saved guess with 32 ft.',
    ask: 'How did your guess for the far mark compare with 32 feet?',
    answer: '32 feet. 10 feet adds the two lengths; 16 feet multiplies the two given lengths. The rule is 8 · 8 = 2 · 32.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FAR_OPTS, { layout: 'row' }));
    w.setDraft(S.farGuess); w.lock();
    const i = ins(S.eq.inset(), { bottom: w.inset().bottom });
    await ctx.play(frame(ctx, H.wideBox, i, 1.6));
    const ui = ctx.uiScale;
    S.farDot = new Dot(H.A, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 9 });
    S.aName = tex('\\mathrm{A}', H.A, { dx: -6 * ui, dy: -16 * ui, size: ctx.narrow ? 16 : 18 });
    await ctx.play(AnimGroup([FadeIn(S.farDot, { runTime: 0.4 }), Write(S.aName, { runTime: 0.4 })]));
    await ctx.play(FadeOut(S.labels.far, { runTime: 0.3 }));
    S.labels.far = tex('32\\text{ ft}', FIG.mid(H.D, H.A), { dy: 22 * ui, size: ctx.narrow ? 16 : 18, color: K.pink });
    await ctx.play(Write(S.labels.far, { runTime: 0.5 }));
    await ctx.play(w.show());
    ctx.say(BACK_SAY[S.farGuess] || BACK_SAY.f32, 'The far mark is 32 ft from the post.');
    await ctx.play(w.reveal('f32'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'The altitude to the hypotenuse cuts a right triangle into two smaller ones, and all three are similar.',
    `Altitude Mean Corollary: $h^2 = ${Lx}\\,${Ly}$. The altitude is the geometric mean of the two pieces.`,
    `Leg Mean Corollary: $${La}^2 = ${Lc}\\,${Lx}$ and $${Lb}^2 = ${Lc}\\,${Ly}$. Each leg is the geometric mean of $${Lc}$ and its projection.`,
  ];
  beat('takeaway', {
    learn: 'Keep this: the altitude to the hypotenuse makes three similar triangles, and three geometric means hide in them.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'The altitude to the hypotenuse makes three similar right triangles; h² = xy (Altitude Mean Corollary); a² = cx and b² = cy (Leg Mean Corollary).',
  }, async (ctx) => {
    hookTint(ctx, false);
    await wipe(ctx, 0.6);
    for (const k of Object.keys(S)) if (k !== 'farGuess' && k !== 'narrow') delete S[k];
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.7 }));
  });

  beat('teaser', {
    learn: 'Next: what happens if we add $a^2 = c\\,x$ to the same fact for the other leg? The two pieces of the hypotenuse have a surprise.',
    teach: 'Next: Pythagorean Theorem Revisited.',
    ask: 'What could adding a² = cx and b² = cy give?',
    answer: 'a² + b² = c(x + y) = c · c = c²: the Pythagorean Theorem, proved a new way (next lesson).',
  }, async (ctx) => {
    await wipe(ctx, 0.6);
    S.keep = null;
    ctx.say();
    buildBig(ctx);
    S.m = 1;
    const T = S.T;
    T.setSide('BC', { color: K.gold, label: 'a' }); T.setSide('CA', { color: K.lav, label: 'b' }); T.setSide('AB', { color: K.peri, label: 'c' });
    S.alt.h.set({ label: 'h' }); S.alt.x.set({ label: 'x', labelColor: K.teal }); S.alt.y.set({ label: 'y', labelColor: K.pink });
    const q = (S.eq = eqsOf(ctx, { align: 'right', width: ctx.narrow ? 160 : 200 }));
    frameNow(ctx, cutRegion(ctx, q.inset()), q.inset());
    await ctx.play(T.show());
    await ctx.play(AnimGroup([S.alt.show(), LaggedStart(Object.values(S.bigNames).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    // the labels set before show() have no content yet, so show() leaves them out: write them now
    await ctx.play(LaggedStart([Write(S.alt.h.label, { runTime: 0.4 }), Write(S.alt.x.label, { runTime: 0.4 }), Write(S.alt.y.label, { runTime: 0.4 })], { lagRatio: 0.3 }));
    S.altOn = true;
    // stacked like column addition: the two facts, a gray + before the second, a gray ? under them
    await ctx.play(q.add(`${La}^2 = ${Lc}\\,${Lx}`, { id: 't1' }).anim);
    await ctx.play(q.add(`${col(K.muted, '+')}\\;\\; ${Lb}^2 = ${Lc}\\,${Ly}`, { id: 't2' }).anim);
    await ctx.play(q.add(col(K.muted, '?'), { id: 't3' }).anim);
  });

  root.LESSON = {
    title: 'Proportions in a Right Triangle', beats,
    tint: [['a', K.gold, 'tex'], ['b', K.lav, 'tex'], ['c', K.peri, 'tex'], ['x', K.teal, 'tex'], ['y', K.pink, 'tex']],
  };
})(window);
