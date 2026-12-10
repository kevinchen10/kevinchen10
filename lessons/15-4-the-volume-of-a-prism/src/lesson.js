// "The Volume of a Prism": the opening quote, then the beats, written for someone meeting volume for the first time: every
// object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the
// first real beat (booth) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: pink the volume (unit cubes, filled solids, cards, V), teal a base and its area B and every cross
// section, gold the altitude and its length h. Edges, points and lengths white; planes and hidden edges gray. The learner's
// guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Text, FadeIn, FadeOut, LaggedStart, AnimGroup } = E;
  const FIG = root.FIG, K = FIG.K, v3 = CH15.v3;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    if (S.sp) { S.sp.destroy(); S.sp = null; }
  }
  const newSpace = (ctx, o = {}) => { if (S.sp) S.sp.destroy(); S.sp = CH15.space(ctx.scene, o); return S.sp; };
  const P3 = (p) => (typeof p === 'function' ? p() : p);
  // the box of some 3D points as the space's view projects them
  const boxOf = (sp, pts, p = 0.5) => {
    const v = sp.view();
    const q = pts.map((x) => v.project(P3(x)));
    return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
  };
  const boxPts = (c, d) => [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => [c[0] + i * d[0], c[1] + j * d[1], c[2] + k * d[2]])));
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const eqsOf = (ctx) => CH10.eqs(ctx.scene, { size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 });
  // a gray counter just above the caption band, and lines at the top of the stage
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 24 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 24 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  // an instant step inside a Succession (it also runs when the Anim is only finished, in a replay)
  const now = (fn) => new E.Anim({ runTime: 0.01 }, { begin: fn });
  // a value that eases from its current number to `to` (S[key]), redrawing as it goes
  const ease = (ctx, key, to, runTime = 1) => {
    let a0 = null;
    const an = new E.Anim({ runTime }, {
      begin: () => { a0 = Array.isArray(S[key]) ? S[key].slice() : S[key]; },
      update: (t) => { S[key] = Array.isArray(to) ? to.map((x, i) => a0[i] + (x - a0[i]) * t) : a0 + (to - a0) * t; ctx.scene.requestRender(); },
      finish: () => { S[key] = Array.isArray(to) ? to.slice() : to; ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  };
  // a word at a 3D point (plain text, never tinted)
  const word = (sp, p3, s, o = {}) => Text(s, { at: () => sp.view().project(P3(p3)), size: o.size || 15, color: o.color || K.muted, z: 9, dx: o.dx || 0, dy: o.dy || 0 });
  const noteText = (ctx) => (ctx.narrow ? 'Standing in for a photo of a crammed phone booth' : 'A drawing standing in for a photograph of 22 students in a telephone booth, 1959');
  // a gray line at the top of the stage, its font made smaller until it fits the stage's width
  const noteAt = (ctx, s) => {
    const u = ctx.uiScale, room = ctx.size.w - 16 * u;
    let size = ctx.narrow ? 12 : 14;
    while (size > 9 && W.measure(s, { size: size * u }).w > room) size -= 0.5;
    return T(s, topAt(ctx), { size, color: K.muted });
  };
  const num = (v) => CH10.num(v, { dp: 2 });
  // a pick item for CH7.pick from a CH15 segment: the segment's mob, a transparent hit band along it, a mark beside its
  // lower end
  const segItem = (ctx, sp, id, seg, label, side) => {
    const pts = () => seg.ends3().map((p) => sp.view().project(p));
    // the band bends by a hair at its middle so a level segment's box is not zero-high (a zero-high box counts as hidden)
    const band = () => { const [a, c] = pts(); return [a, [(a[0] + c[0]) / 2 + 0.004, (a[1] + c[1]) / 2 + 0.004], c]; };
    const hit = new E.PathMob(band(), { stroke: '#000000', strokeOpacity: 0, width: 18 * ctx.uiScale, cap: 'butt', z: 7.5 });
    hit.addUpdater(() => { hit.pts = band(); });
    return {
      id, mob: seg.mob, hit, hitMode: 'stroke', label,
      markAt: () => { const [, c] = pts(), k = 22 * ctx.uiScale / ctx.scene.cam.s; return [c[0] + side * k, c[1] - 0.6 * k]; },
    };
  };

  // ================================================================== the telephone booth (hook)
  const BO = FIG.BOOTH;
  const boothPts = () => boxPts(BO.corner, BO.dims);
  const ABOVE = [1.5, 1.5, 7.8]; // above the top face's far corner, for labels over the booth
  const unitPts = () => boxPts(BO.unit, [1, 1, 1]);
  const boothBox = (sp, withUnit = true) => boxOf(sp, [...boothPts(), ...(withUnit ? unitPts() : []), [-1, 0, 0], [3.6, 0, 0], [1.5, 1.5, 9]], 0.6);
  const boothWorld = (ctx) => {
    const sp = newSpace(ctx);
    S.booth = sp.box(BO.corner, BO.dims, { names: false });
    S.boothDims = [
      sp.dim([0, 0, 0], [3, 0, 0], '3\\text{ ft}'),
      sp.dim([3, 0, 0], [3, 3, 0], '3\\text{ ft}'),
      sp.dim([0, 0, 0], [0, 0, 7], '7\\text{ ft}'),
    ];
    // beside the booth's right-most vertical edge, as the view draws it
    S.ppl = sp.label(ABOVE, `\\text{${BO.people} people}`, { color: K.muted, size: 17, dir: 90, gap: 6 });
    return sp;
  };
  // the booth's 63 cubes, as a CH15.cubes over the booth (made empty)
  const boothCubes = (sp) => sp.cubes({ origin: BO.corner, n: BO.dims, gridOpacity: 0.35 });
  // a gray count below the booth
  const tallyAt = (sp, p3, fn) => {
    const lab = sp.label(p3, '', { color: K.muted, size: 17, dir: 90, gap: 6 });
    let last = null;
    lab.label.addUpdater(() => { const s = fn(); if (s !== last) { last = s; lab.setTex(s); } });
    return lab;
  };

  beat('booth', {
    learn: 'In the late 1950s, cramming was a fad: 22 college students once squeezed into a telephone booth 3 feet square and 7 feet high.',
    teach: '22 students in one telephone booth.',
    ask: 'What did the college students of the late 1950s cram into a telephone booth?',
    answer: 'Themselves: 22 of them squeezed into one booth with a floor 3 feet square and a height of 7 feet.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = boothWorld(ctx);
    camNow(ctx, boothBox(sp), topIns(ctx));
    S.note = noteAt(ctx, noteText(ctx));
    await ctx.play(S.booth.show({ runTime: 1.2 }));
    await ctx.play(LaggedStart(S.boothDims.map((d) => d.show({ runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.ppl.show({ runTime: 0.5 }), FadeIn(S.note, { runTime: 0.6 })]));
  });

  beat('unit-cube', {
    learn: 'We measured area by counting unit squares. To measure space, we count cubes: this one is 1 foot on every edge, a cubic foot (ft³).',
    teach: 'A cubic foot: 1 foot on each edge.',
    ask: 'What unit do we use to measure the space inside the booth?',
    answer: 'A cube 1 foot on every edge, called a cubic foot and written ft³, just as area was measured in unit squares.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.unit = sp.box(BO.unit, [1, 1, 1], { names: false, color: K.pink, fill: K.pink, fillOpacity: 0.3 });
    const u = BO.unit;
    S.unitDims = [
      sp.dim(u, [u[0] + 1, u[1], u[2]], '1\\text{ ft}', { gap: 8, side: -1 }),
      sp.dim([u[0] + 1, u[1], u[2]], [u[0] + 1, u[1], u[2] + 1], '1\\text{ ft}', { gap: 8, side: -1 }),
    ];
    S.unitName = sp.label([u[0] + 0.5, u[1] + 0.5, u[2] + 1], '1\\text{ ft}^3', { color: K.pink, size: 18, dir: 90, gap: 12 });
    await ctx.play(S.unit.show({ runTime: 0.9 }));
    await ctx.play(LaggedStart([...S.unitDims.map((d) => d.show({ runTime: 0.4 })), S.unitName.show({ runTime: 0.5 })], { lagRatio: 0.4 }));
  });

  beat('volume', {
    learn: 'The number of cubic feet a solid holds is its volume. Like an area, a volume is always a positive number.',
    teach: 'Volume: how many unit cubes it holds.',
    ask: 'What is the volume of a solid?',
    answer: 'The number of unit cubes (here cubic feet) it holds: the measure of the space it fills. Like an area, it is a positive number.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.q = sp.label([1.5, 1.5, 3.5], '?\\text{ ft}^3', { color: K.muted, size: 28, gap: 0 });
    // the unit first, then the thing it measures
    await ctx.play(S.unit.flash());
    await ctx.play(AnimGroup([S.booth.flash(), S.q.show({ runTime: 1 })]));
    await ctx.wait(1);
  });

  const SHARE_OPTS = [{ id: 'lt3', text: 'Fewer than 3 cubic feet' }, { id: 'nine', text: 'About 9 cubic feet' }, { id: 'twenty', text: 'About 20 cubic feet' }];
  beat('share-q', {
    learn: 'On average, how many cubic feet of the booth did each of the 22 get? Tap one of the three boxes below. We’ll return to it at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'On average, how many cubic feet of the booth did each of the 22 students get?',
    answer: 'Held until the end: fewer than 3. The booth holds 63 cubic feet, and 63 ÷ 22 is about 2.86.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, SHARE_OPTS));
    await ctx.play(cam(ctx, boothBox(sp), ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.shareGuess = await ctx.ask(w, { default: 'lt3' });
    ctx.say('Your guess is saved. First we need the booth’s volume: how many cubic feet it holds.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([w.hide(), cam(ctx, boothBox(sp), topIns(ctx), 2.4)]));
    S.opts = null;
  });

  const FILL_OPTS = [{ id: 'c63', text: '63' }, { id: 'c21', text: '21' }, { id: 'c13', text: '13' }];
  const FILL_SAY = {
    c63: 'Yes. The floor takes 3 · 3 = 9 cubes, and 7 such layers reach the ceiling: 63 cubes.',
    c21: '3 · 7 = 21 is only one slice, a row of cubes up the wall. The floor takes 3 · 3 = 9 cubes, and 7 layers of 9 make 63.',
    c13: '3 + 3 + 7 adds up the edges. The floor takes 3 · 3 = 9 cubes, and 7 layers of 9 make 63.',
  };
  beat('fill-q', {
    learn: 'How many of these 1-foot cubes would it take to fill the booth? Tap one of the three number boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'How many cubes 1 foot on each edge would it take to fill the booth, 3 by 3 feet and 7 feet high?',
    answer: '63: the floor takes 3 · 3 = 9 cubes, and 7 such layers reach the ceiling.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([fadeOf([S.note, S.q.mobs, S.ppl.mobs, ...S.unitDims.map((d) => d.mobs), S.unitName.mobs], 0.4)]));
    // the cube slides into the booth's front corner, where the counting starts
    await ctx.play(S.unit.moveBy(v3.sub(BO.corner, BO.unit), { runTime: 1.2 }));
    const w = (S.opts = options(ctx, FILL_OPTS));
    await ctx.play(cam(ctx, boothBox(sp, false), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c63' });
    ctx.say(FILL_SAY[g] || FILL_SAY.c63, '9 cubes a layer, 7 layers: 63.');
    await ctx.play(w.reveal('c63'));
    S.cb = boothCubes(sp);
    S.count = tallyAt(sp, ABOVE, () => `\\text{${S.cb.count()} cubes}`);
    S.count.place();
    await ctx.play(S.unit.hide({ runTime: 0.3 }));
    await ctx.play(S.cb.fill({ by: 'layer', runTime: 3.2 }));
  });

  beat('layers', {
    learn: 'Write $V$ for the volume. The floor holds $3 \\cdot 3$ cubes and there are 7 layers, so $V = 3 \\cdot 3 \\cdot 7 = 63$ cubic feet.',
    teach: '$V = 3 \\cdot 3 \\cdot 7 = 63$ cubic feet.',
    ask: 'How do we write the booth’s volume as a product?',
    answer: 'V = 3 · 3 · 7 = 63 cubic feet: the floor’s 3 · 3 = 9 cubes, times 7 layers.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boothBox(sp, false), q.inset(), 0.6));
    await ctx.play(q.add('V = \\phantom{0}', { id: 'v', runTime: 0.4 }).anim);
    // the 3, the 3 and the 7 fly in from the booth's labels
    await ctx.play(q.replace('v', 'V = 3 \\cdot 3 \\cdot 7 = 63', { extra: S.boothDims.map((d) => d.label), runTime: 1.4 }));
  });

  // ================================================================== a box that does not split into whole cubes
  const PA = FIG.PART;
  const partPts = () => boxPts([0, 0, 0], PA.dims);
  const partBox = (sp) => boxOf(sp, [...partPts(), [-0.5, 0, 0], [PA.dims[0] + 0.6, 0, 0]], 0.7);
  beat('not-whole', {
    learn: 'Not every box splits into whole cubes. This rectangular solid is 2.5 by 2 by 1.5 feet: 4 whole cubes fit, and the rest are parts of cubes.',
    teach: 'Not every box holds whole cubes.',
    ask: 'Does every rectangular solid split into whole unit cubes?',
    answer: 'No. A box 2.5 by 2 by 1.5 feet holds 4 whole cubes; the rest of it is made of parts of cubes.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.part = sp.cubes({ origin: [0, 0, 0], n: PA.dims, partial: true, gridOpacity: 0.35 });
    S.partDims = [
      sp.dim([0, 0, 0], [PA.dims[0], 0, 0], '2.5\\text{ ft}'),
      sp.dim([PA.dims[0], 0, 0], [PA.dims[0], PA.dims[1], 0], '2\\text{ ft}'),
      sp.dim([0, 0, 0], [0, 0, PA.dims[2]], '1.5\\text{ ft}'),
    ];
    camNow(ctx, partBox(sp));
    await ctx.play(S.part.show({ runTime: 1 }));
    await ctx.play(LaggedStart(S.partDims.map((d) => d.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(S.part.fill({ by: 'cell', runTime: 1.6 }));
  });

  const BOXPOST_TEXT = 'We assume: a rectangular solid with dimensions $l$, $w$ and $h$ has volume $V = l w h$.';
  beat('box-post', {
    learn: 'For whole cubes, multiplying the edges counted them. So we assume it works for every rectangular solid: the Box Volume Postulate.',
    teach: 'Assume: $V = l w h$.',
    ask: 'What do we assume about the volume of every rectangular solid?',
    answer: 'The Box Volume Postulate: a rectangular solid with dimensions l, w and h has volume V = lwh, even when it does not split into whole cubes.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    // the height is the gold quantity from here on
    S.partDims[2].set({ color: K.gold });
    const c = (S.card = cardOf(ctx, 'Box Volume Postulate', BOXPOST_TEXT));
    const q = (S.eq = eqsOf(ctx));
    const line = q.add('V = l w h', { id: 'post' });
    await ctx.play(cam(ctx, partBox(sp), ins(c.inset(), q.inset()), 0.8));
    await ctx.play(c.show());
    await ctx.play(line.anim);
  });

  beat('box-calc', {
    learn: 'For this box, $V = 2.5 \\cdot 2 \\cdot 1.5 = 7.5$ cubic feet: the 4 whole cubes, plus parts that add up to 3.5 more.',
    teach: '$V = 2.5 \\cdot 2 \\cdot 1.5 = 7.5$ cubic feet.',
    ask: 'What is the volume of the box 2.5 by 2 by 1.5 feet?',
    answer: 'V = 2.5 · 2 · 1.5 = 7.5 cubic feet: the 4 whole cubes plus parts of cubes worth 3.5 more.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    await ctx.play(S.card.hide());
    await ctx.play(cam(ctx, partBox(sp), q.inset(), 0.6));
    await ctx.play(q.add('\\phantom{V}', { id: 'calc', runTime: 0.2 }).anim);
    // V and = come down from the line above; 2.5, 2 and 1.5 fly in from the box's labels
    await ctx.play(q.replace('calc', 'V = 2.5 \\cdot 2 \\cdot 1.5 = 7.5', { extra: ['post', ...S.partDims.map((d) => d.label)], runTime: 1.4 }));
  });

  beat('bh', {
    learn: 'The base is a rectangle with area $l w$, by the Rectangle Area Postulate. Call that area $B$; then $V = l w h$ becomes $V = B h$.',
    teach: '$l w$ is $B$, so $V = B h$.',
    ask: 'Why can the volume of a rectangular solid also be written V = Bh?',
    answer: 'Its base is a rectangle with area lw (the Rectangle Area Postulate). Calling that area B turns V = lwh into V = Bh: the base’s area times the height.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    // the cubes give way to the plain box, so its floor can show
    S.pbox = sp.box([0, 0, 0], PA.dims, { names: false });
    S.pbox.place();
    S.Blab = sp.label([PA.dims[0] / 2, PA.dims[1] / 2, 0], 'B', { color: K.teal, size: 22, gap: 0 });
    await ctx.play(AnimGroup([S.part.hide({ runTime: 0.6 }), q.remove('calc')]));
    await ctx.play(AnimGroup([S.pbox.fillFace('bottom', K.teal, { opacity: 0.35 }), S.Blab.show({ runTime: 0.5 })]));
    await ctx.play(q.add('B = l w', { id: 'b' }).anim);
    // lw gives way to B, which flies down from the line above
    await ctx.play(q.replace('post', 'V = B h', { extra: ['b'], runTime: 1.2 }));
  });

  // ================================================================== a prism that leans; its altitude
  const OB = FIG.OBL;
  const oblPts = (lean = true) => [...OB.base, ...OB.base.map((p) => v3.add(p, lean ? OB.vec : [0, 0, OB.h])), ...(lean ? OB.base.map((p) => v3.add(p, [0, 0, OB.h])) : [])];
  const oblBox = (sp, extra = []) => boxOf(sp, [...oblPts(), ...extra], 0.7);
  const oblWorld = (ctx) => {
    const sp = newSpace(ctx);
    S.vec = [0, 0, OB.h];
    S.ob = sp.prism(OB.base, () => S.vec, { hidden: 'dash', faceFill: { base: { color: K.teal, opacity: 0.3 } } });
    return sp;
  };
  beat('oblique-need', {
    learn: 'A rectangular solid is a right prism with rectangles for bases, so $V = B h$ gives its volume. But what about a prism that leans?',
    teach: 'Goal: the volume of a leaning prism.',
    ask: 'For which prisms do we know the volume so far, and which do we not?',
    answer: 'We know V = Bh for a rectangular solid, a right prism with rectangular bases. We don’t yet know the volume of a prism that leans.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = oblWorld(ctx);
    camNow(ctx, oblBox(sp));
    await ctx.play(S.ob.show({ runTime: 1.1 }));
    await ctx.play(ease(ctx, 'vec', OB.vec, 1.6));
  });

  const ALT_SAY = {
    alt: 'Yes. It stands straight up from the base’s plane to the top’s plane, perpendicular to both. It is 5 long.',
    edge: 'That lateral edge leans, so it is longer than the height: about 5.59. The height stands straight up, perpendicular to both bases: 5.',
    diag: 'That segment leans the other way: about 5.22. The height stands straight up, perpendicular to both bases: 5.',
  };
  beat('alt-q', {
    learn: 'First, its height. Which of these three white segments measures how high the prism stands? Tap one of the three segments.',
    teach: 'Tap one of the three white segments.',
    ask: 'Three segments run from a top corner of the leaning prism down to its base’s edge. Which one measures how high the prism stands?',
    answer: 'The one that stands straight up, perpendicular to the planes of both bases: it is 5 long. The lateral edge (about 5.59) and the diagonal (about 5.22) lean, so they are longer.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.items = {};
    for (const k of ['edge', 'alt', 'diag']) S.items[k] = sp.seg(OB.items[k][0], OB.items[k][1], { color: K.text, width: 2.5 });
    S.cornerDot = sp.point(OB.items.alt[0], { size: 4.5 });
    await ctx.play(LaggedStart(['edge', 'alt', 'diag'].map((k) => S.items[k].show({ runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(S.cornerDot.show({ runTime: 0.3 }));
    const items = [segItem(ctx, sp, 'edge', S.items.edge, 'the lateral edge', -1), segItem(ctx, sp, 'alt', S.items.alt, 'the vertical segment', 0), segItem(ctx, sp, 'diag', S.items.diag, 'the diagonal', 1)];
    const w = (S.pick = CH7.pick(ctx.scene, items));
    const g = await ctx.ask(w, { default: 'alt' });
    ctx.say(ALT_SAY[g] || ALT_SAY.alt, 'Height: perpendicular to both bases.');
    await ctx.play(w.reveal('alt'));
    const [top, foot] = OB.items.alt;
    S.altMarks = [sp.right(foot, [0, 0, 1], [1, 0, 0], { size: 0.4, color: K.gold }), sp.right(top, [0, 0, -1], [1, 0, 0], { size: 0.4, color: K.gold })];
    S.lens = [
      sp.label(v3.lerp(top, foot, 0.5), '5', { color: K.gold, size: 19, dir: 0, gap: 10 }),
      sp.label(v3.mid(...OB.items.edge), `\\approx ${num(OB.lengths.edge)}`, { color: K.muted, size: 17, dir: 180, gap: 14 }),
      sp.label(v3.mid(...OB.items.diag), `\\approx ${num(OB.lengths.diag)}`, { color: K.muted, size: 17, dir: 0, gap: 14 }),
    ];
    // the altitude's right angles and length first, then the two longer, leaning segments
    await ctx.play(AnimGroup([...S.altMarks.map((m) => m.show({ runTime: 0.5 })), S.lens[0].show({ runTime: 0.6 })]));
    await ctx.play(LaggedStart(S.lens.slice(1).map((l) => l.show({ runTime: 0.6 })), { lagRatio: 0.7 }));
  });

  const ALT_TEXT = 'A segment from the plane of one base of a prism to the plane of the other, perpendicular to both planes, is an altitude of the prism.';
  beat('alt-def', {
    learn: 'A segment from one base’s plane to the other’s, perpendicular to both, is an altitude of the prism. Every altitude has the same length, $h$.',
    teach: 'Every altitude has length $h$.',
    ask: 'What is an altitude of a prism, and what is its length called?',
    answer: 'A segment from the plane of one base to the plane of the other, perpendicular to both. All of a prism’s altitudes have the same length, the height h (here 5). It may lie outside the prism.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.pick) { await ctx.play(S.pick.hide()); S.pick.destroy(); S.pick = null; }
    // the altitude takes its own color now that the pick is put away
    S.items.alt.set({ color: K.gold });
    await ctx.play(AnimGroup([S.items.edge.hide({ runTime: 0.4 }), S.items.diag.hide({ runTime: 0.4 }), S.lens[1].hide({ runTime: 0.4 }), S.lens[2].hide({ runTime: 0.4 })]));
    const pl = (z) => sp.plane({ origin: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0], a: OB.patch.a, b: OB.patch.b });
    S.oPlanes = [pl(0), pl(OB.h)];
    S.alt2 = sp.seg(OB.alt2[0], OB.alt2[1], { color: K.gold, width: 2.5 });
    S.alt2Mark = sp.right(OB.alt2[1], [0, 0, 1], [1, 0, 0], { size: 0.4, color: K.gold });
    S.alt2Dots = OB.alt2.map((p) => sp.point(p, { size: 3.5, color: K.gold }));
    const c = (S.card = cardOf(ctx, 'Altitude of a prism (definition)', ALT_TEXT));
    const planeCorners = [0, OB.h].flatMap((z) => OB.patch.a.flatMap((a) => OB.patch.b.map((b) => [a, b, z])));
    await ctx.play(cam(ctx, oblBox(sp, planeCorners), c.inset(), 0.8));
    await ctx.play(LaggedStart(S.oPlanes.map((p) => p.show({ runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.alt2.show({ runTime: 0.8 }), ...S.alt2Dots.map((d) => d.show({ runTime: 0.4 })), S.alt2Mark.show({ runTime: 0.4 })]));
    await ctx.play(c.show());
  });

  // ================================================================== the deck of cards
  const DK = FIG.DECK;
  const deckPts = () => [...OB.base, ...OB.base.map((p) => v3.add(p, [DK.lean, 0, DK.h])), ...OB.base.map((p) => v3.add(p, [0, 0, DK.h])), [-2.4, 0, 2.5]];
  const deckBox = (sp) => boxOf(sp, deckPts(), 0.7);
  beat('deck', {
    learn: 'Here is an idea. Picture the leaning prism as a deck of 20 playing cards, each slid a little. Its volume is the sum of the cards’ volumes.',
    teach: 'The prism as a deck of 20 cards.',
    ask: 'How can a deck of cards stand for the leaning prism?',
    answer: 'Stack 20 thin cards, each slid a little farther than the one below: the deck fills the leaning prism, and its volume is the sum of the cards’ volumes.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    await ctx.play(AnimGroup([fadeOf([S.cornerDot.mobs, S.items.alt.mobs, S.lens[0].mobs, ...S.altMarks.map((m) => m.mobs), S.alt2.mobs, S.alt2Mark.mobs, ...S.alt2Dots.map((d) => d.mobs), ...S.oPlanes.map((p) => p.mobs)], 0.5), cam(ctx, deckBox(sp), null, 0.8)]));
    S.deck = sp.stack({ base: OB.base, h: DK.h, count: DK.n, shear: [DK.lean, 0, 0] });
    await ctx.play(S.ob.hide({ runTime: 0.6 }));
    await ctx.play(S.deck.show({ runTime: 1.6, lag: 0.04 }));
  });

  const PUSH_OPTS = [{ id: 'same', text: 'It stays the same' }, { id: 'less', text: 'It gets smaller' }, { id: 'more', text: 'It gets bigger' }];
  const PUSH_SAY = {
    same: 'Yes. Each card keeps its own volume, so their sum stays the same. Straight, the deck is a box with base $B$ and height $h$: $V = B h$.',
    less: 'It may look smaller, but no card shrinks; we only slid them. Straight, the same cards make a box with base $B$ and height $h$: $V = B h$.',
    more: 'No card grows; we only slid them. Straight, the same cards make a box with base $B$ and height $h$: $V = B h$.',
  };
  beat('push-q', {
    learn: 'Push the cards back into a straight stack. What happens to the deck’s volume? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Push the leaning deck of cards back into a straight stack. What happens to its volume?',
    answer: 'It stays the same: every card keeps its volume. Straight, the deck is a box with the same base B = 12 and the same height h = 5, so V = Bh = 60 for the leaning deck too.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, PUSH_OPTS));
    S.arrow = sp.seg([DK.lean + 4.4, 0, DK.h + 0.35], [4.6, 0, DK.h + 0.35], { color: K.muted, width: 2 });
    S.arrowHead = sp.poly([[4.6, 0, DK.h + 0.35], [4.95, 0, DK.h + 0.55], [4.95, 0, DK.h + 0.15]], { color: K.muted, width: 2, fill: K.muted, fillOpacity: 1 });
    await ctx.play(cam(ctx, boxOf(sp, [...deckPts(), [DK.lean + 4.5, 0, DK.h + 0.8]], 0.7), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([S.arrow.show({ runTime: 0.5 }), S.arrowHead.show({ runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    ctx.say(PUSH_SAY[g] || PUSH_SAY.same, 'Same cards, same volume: $V = B h$.');
    await ctx.play(w.reveal('same'));
    await ctx.play(AnimGroup([S.arrow.hide({ runTime: 0.3 }), S.arrowHead.hide({ runTime: 0.3 })]));
    await ctx.play(S.deck.toShear([0, 0, 0], { runTime: 1.6 }));
    // the base and the height, labeled
    S.dB = sp.poly(OB.base, { color: K.teal, width: 2, fill: K.teal, fillOpacity: 0.35 });
    S.dBlab = sp.label([2, -0.2, 0], 'B = 12', { color: K.teal, size: 18, dir: -90, gap: 12 });
    S.dh = sp.seg([-0.8, 0, 0], [-0.8, 0, DK.h], { color: K.gold, width: 2.5 });
    S.dhlab = sp.label([-0.8, 0, DK.h / 2], 'h = 5', { color: K.gold, size: 18, dir: 180, gap: 10 });
    await ctx.play(AnimGroup([S.dB.show({ runTime: 0.6 }), S.dBlab.show({ runTime: 0.5 }), S.dh.show({ runTime: 0.6 }), S.dhlab.show({ runTime: 0.5 })]));
  });

  const pushText = (st) => `lean: ${st.lean ? 'done' : 'not yet'} · straight: ${st.back ? 'done' : 'not yet'}`;
  beat('push', {
    learn: 'Drag the white dot on the top card to lean the deck, then stand it straight again. Watch $B$, $h$ and $V$ at the top.',
    teach: 'Drag the white dot on the top card.',
    ask: 'As the deck leans one way and the other, what happens to its base, its height and its volume?',
    answer: 'Nothing: the base stays 12, the height 5 and the volume 60, because the same cards only slide. Leaning doesn’t change V = Bh.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const slid = () => S.deck.shear()[0];
    S.ro = CH10.readout(ctx.scene, [
      { id: 'B', tex: 'B', value: 12, dp: 0 },
      { id: 'h', tex: 'h', value: 5, dp: 0 },
      { id: 'V', tex: 'V', value: 60, dp: 0 },
      { id: 's', tex: '\\text{top card slid}', value: slid, dp: 2 },
    ], { place: 'top', size: n ? 15 : 18 });
    const st = { lean: !!ctx.store.lean, back: !!ctx.store.back };
    S.counter = T(pushText(st), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, deckBox(sp), ins(S.ro.inset(), counterIns(ctx)), 0.8), S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const corner = (s) => [4 + s, 0, DK.h];
    const proj = sp.track.segment(corner(0), corner(DK.lean), { snaps: [0], snapTol: 0.04 });
    sp.spot('lean', corner(DK.spots.lean));
    sp.spot('straight', corner(DK.spots.straight));
    const h = (S.handle = CH10.handle(ctx.scene, proj.at(slid() / DK.lean), { id: 'shear', project: proj,
      valueText: () => (slid() < 1e-6 ? 'deck straight' : `top card slid ${num(slid())}`) }));
    h.on('change', (v) => { S.deck.setShear([DK.lean * proj.param(v.p), 0, 0]); ctx.scene.requestRender(); });
    const done = () => !!(ctx.store.lean && ctx.store.back);
    h.on('release', () => {
      const s = slid();
      if (s >= DK.leanAt) ctx.store.lean = true;
      else if (s <= DK.straightAt && ctx.store.lean) ctx.store.back = true;
      ctx.store.s = s;
      S.counter.setContent(pushText(ctx.store));
      if (done()) sayNow(ctx, 'Leaning or straight, the deck has the same cards, the same base and the same height. Its volume is $B h = 60$ every time.', 'Leaning doesn’t change $V = B h$.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      const s = ctx.store.s ?? 0;
      S.deck.setShear([s, 0, 0]);
      h.setDraft(proj.at(s / DK.lean));
      S.counter.setContent(pushText({ lean: true, back: true }));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== two prisms, one cutting plane: Cavalieri's Principle
  const TW = FIG.TWO;
  const twoPts = () => [...TW.square, ...TW.square.map((p) => v3.add(p, TW.squareVec)), ...TW.tri, ...TW.tri.map((p) => v3.add(p, TW.triVec))];
  const patchPts = () => [0, TW.h].flatMap((z) => TW.patch.x.flatMap((x) => TW.patch.y.map((y) => [x, y, z])));
  const twoBox = (sp, withPlane = false) => boxOf(sp, [...twoPts(), ...(withPlane ? patchPts() : [])], 0.5);
  const twoWorld = (ctx) => {
    const sp = newSpace(ctx);
    const fill = { base: { color: K.teal, opacity: 0.3 } };
    S.sq = sp.prism(TW.square, TW.squareVec, { hidden: 'dash', faceFill: fill });
    S.tri = sp.prism(TW.tri, TW.triVec, { hidden: 'dash', faceFill: fill });
    return sp;
  };
  beat('cav-need', {
    learn: 'Pushing works for a deck. These two prisms have bases of different shapes, so no push turns one into the other. How can we compare them?',
    teach: 'Goal: compare two different solids.',
    ask: 'Why can’t we compare the two prisms the way we compared the deck with a straight stack?',
    answer: 'Their bases have different shapes (a square and a right triangle), so no pushing turns one into the other. We need the deck’s idea in a form that works for any two solids.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = twoWorld(ctx);
    camNow(ctx, twoBox(sp, true));
    S.baseLabs = [
      // under the front edge of each base, clear of the edges
      sp.label([1.5, 0, 0], 'B = 9', { color: K.teal, size: 17, dir: -90, gap: 10 }),
      sp.label([7, 0, 0], 'B = 9', { color: K.teal, size: 17, dir: -90, gap: 10 }),
    ];
    await ctx.play(LaggedStart([S.sq.show({ runTime: 1 }), S.tri.show({ runTime: 1 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(S.baseLabs.map((l) => l.show({ runTime: 0.4 })), { lagRatio: 0.5 }));
  });

  beat('cross-section', {
    learn: 'A plane cuts a solid in a cross section, like one card of the deck. This gray plane cuts both prisms, each in a cross section of area 9.',
    teach: 'Cross section: where a plane cuts.',
    ask: 'What is a cross section of a solid?',
    answer: 'The region where a plane cuts the solid, like one card of a deck. Here one plane, parallel to the bases, cuts both prisms in cross sections of area 9.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup(S.baseLabs.map((l) => l.hide({ runTime: 0.4 }))));
    S.sl = sp.slicer({ solids: [S.sq, S.tri], z: TW.cut.min, patch: TW.patch });
    S.secLabs = [
      sp.label(() => TW.sqCenter(S.sl.z()), '9', { color: K.teal, size: 19, gap: 0 }),
      sp.label(() => TW.triCenter(S.sl.z()), '9', { color: K.teal, size: 19, gap: 0 }),
    ];
    await ctx.play(S.sl.show({ runTime: 0.8 }));
    await ctx.play(S.sl.toZ(TW.cut.start, { runTime: 1.4 }));
    await ctx.play(LaggedStart(S.secLabs.map((l) => l.show({ runTime: 0.4 })), { lagRatio: 0.5 }));
  });

  const cutText = (st) => `low: ${st.low ? 'done' : 'not yet'} · high: ${st.high ? 'done' : 'not yet'}`;
  beat('slide-plane', {
    learn: 'Drag the white dot on the gray plane’s corner up and down. Compare the two cross sections’ areas at every height, above.',
    teach: 'Drag the white dot on the gray plane.',
    ask: 'As the cutting plane moves up and down, how do the areas of the two cross sections compare?',
    answer: 'They stay equal, 9 and 9, at every height, though one is a square and the other a triangle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    S.ro = CH10.readout(ctx.scene, [
      { id: 'L', tex: '\\text{left cross section}', value: () => S.sl.areas()[0], dp: 2 },
      { id: 'R', tex: '\\text{right cross section}', value: () => S.sl.areas()[1], dp: 2 },
    ], { place: 'top', size: n ? 14 : 18 });
    const st = { low: !!ctx.store.low, high: !!ctx.store.high };
    S.counter = T(cutText(st), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, twoBox(sp, true), ins(S.ro.inset(), counterIns(ctx)), 0.8), S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const X = TW.patch.x[1], Y = TW.patch.y[0];
    const proj = sp.track.segment([X, Y, TW.cut.min], [X, Y, TW.cut.max]);
    const zOf = (p) => TW.cut.min + (TW.cut.max - TW.cut.min) * proj.param(p);
    sp.spot('low', [X, Y, TW.cut.low]);
    sp.spot('high', [X, Y, TW.cut.high]);
    const tOf = (z) => (z - TW.cut.min) / (TW.cut.max - TW.cut.min);
    const h = (S.handle = CH10.handle(ctx.scene, proj.at(tOf(S.sl.z())), { id: 'cut', project: proj,
      valueText: () => `plane at height ${num(S.sl.z())}` }));
    h.on('change', (v) => { S.sl.setZ(zOf(v.p)); });
    const done = () => !!(ctx.store.low && ctx.store.high);
    h.on('release', () => {
      const z = S.sl.z();
      if (z <= TW.cut.lowAt) ctx.store.low = true;
      if (z >= TW.cut.highAt) ctx.store.high = true;
      ctx.store.z = z;
      S.counter.setContent(cutText(ctx.store));
      if (done()) sayNow(ctx, 'At every height the two cross sections have the same area, 9, though one is a square and the other a triangle.', 'Equal areas at every height.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      const z = ctx.store.z ?? TW.cut.high;
      S.sl.setZ(z);
      h.setDraft(proj.at(tOf(z)));
      S.counter.setContent(cutText({ low: true, high: true }));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  const CAV_OPTS = [{ id: 'equal', text: 'Their volumes are equal' }, { id: 'upright', text: 'The upright one holds more' }, { id: 'cant', text: 'We can’t compare them' }];
  const CAV_SAY = {
    equal: 'Yes. Slice both into thin cards at the same heights. Each pair of cards has the same area and thickness, so the totals match.',
    upright: 'It may look fuller, but slice both into thin cards at the same heights: each pair matches in area and thickness, so the totals match.',
    cant: 'We can, with the deck’s idea. Slice both into thin cards at the same heights: each pair matches, so the totals match too.',
  };
  beat('cav-q', {
    learn: 'At every height, the two cross sections have equal areas. What about the two volumes? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Every plane parallel to their bases cuts the two prisms in cross sections of equal area. What can we say about their volumes?',
    answer: 'They are equal. Slice both into thin cards at the same heights: each pair of cards matches in area and thickness, so the totals match.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.ro.hide(), S.handle.hide(), fadeOf(S.counter, 0.4)]));
    const w = (S.opts = options(ctx, CAV_OPTS));
    await ctx.play(AnimGroup([cam(ctx, twoBox(sp, true), { bottom: w.inset().bottom }, 0.6), S.sl.toZ(TW.cut.start, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'equal' });
    ctx.say(CAV_SAY[g] || CAV_SAY.equal, 'Equal slices, equal volumes.');
    await ctx.play(w.reveal('equal'));
    await ctx.play(AnimGroup([S.sl.plane().hide({ runTime: 0.4 }), fadeOf([S.sl.section(0), S.sl.section(1), ...S.secLabs.map((l) => l.mobs)], 0.4)]));
    await ctx.play(S.sl.slabs(10, { runTime: 1.2 }));
  });

  const CAV_TEXT = 'We assume: if every plane parallel to a fixed plane meets two solids in cross sections of equal area, then the two solids have equal volumes.';
  beat('cav-card', {
    learn: 'We assume this as a postulate, Cavalieri’s Principle: cross sections of equal area at every height mean equal volumes.',
    teach: 'Cavalieri’s Principle.',
    ask: 'What does Cavalieri’s Principle say?',
    answer: 'If every plane parallel to a fixed plane meets two solids in cross sections of equal area, then the two solids have equal volumes. We assume it, as a postulate.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(S.sl.unslab({ runTime: 0.8 }));
    const c = (S.card = cardOf(ctx, 'Cavalieri’s Principle', CAV_TEXT));
    await ctx.play(cam(ctx, twoBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  beat('every-prism', {
    learn: 'In any prism, every cross section parallel to the bases is a base slid along, so it has the base’s area $B$ at every height.',
    teach: 'Every cross section has area $B$.',
    ask: 'Why does every cross section of a prism, parallel to its bases, have the same area as a base?',
    answer: 'Each one is a copy of the base slid along the lateral edges, and a slide keeps every distance, so it has the base’s area B at every height.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    // copies of the two bases ride up with the plane, dashed: each cross section is a base slid along
    const ride = (base, vec) => sp.poly(base.map((p) => () => v3.add(p, v3.scale(vec, S.sl.z() / TW.h))), { color: K.teal, width: 2.5, dash: '6 5' });
    S.ghosts = [ride(TW.square, TW.squareVec), ride(TW.tri, TW.triVec)];
    S.sl.setZ(TW.cut.min);
    await ctx.play(cam(ctx, twoBox(sp, true), null, 0.8));
    await ctx.play(AnimGroup([S.sl.show({ runTime: 0.5 }), ...S.ghosts.map((g) => g.show({ runTime: 0.5 }))]));
    await ctx.play(S.sl.toZ(TW.cut.max, { runTime: 2.6 }));
    await ctx.play(S.sl.toZ(TW.cut.start, { runTime: 1.2 }));
  });

  const PRISM_TEXT = 'We assume: every prism has volume $V = B h$, the area $B$ of a base times the length $h$ of an altitude.';
  beat('prism-card', {
    learn: 'So any prism holds as much as a box with the same $B$ and $h$. We take this as the Prism Volume Postulate: every prism has $V = B h$.',
    teach: '$V = B h$ for every prism.',
    ask: 'What is the volume of any prism, and why?',
    answer: 'V = Bh. Its cross sections all have the base’s area B, so by Cavalieri’s Principle it holds as much as a box with the same B and h. We take V = Bh for every prism as the Prism Volume Postulate.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup(S.ghosts.map((g) => g.hide({ runTime: 0.4 }))));
    const c = (S.card = cardOf(ctx, 'Prism Volume Postulate', PRISM_TEXT));
    await ctx.play(cam(ctx, twoBox(sp, true), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== the cube
  const CU = FIG.CUBE;
  const CUBE_TEXT = 'A cube with edges of length $e$ has volume $V = e^3$.';
  beat('cube-vol', {
    learn: 'A cube is a rectangular solid whose three dimensions are all $e$. So $V = l w h$ becomes $e \\cdot e \\cdot e = e^3$: the Cube Volume Corollary.',
    teach: 'A cube: $V = e^3$.',
    ask: 'What is the volume of a cube with edge e?',
    answer: 'V = e³: a cube is a rectangular solid whose length, width and height are all e, so V = lwh = e · e · e. This is the Cube Volume Corollary.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.cube = sp.box(CU.corner, [CU.e, CU.e, CU.e], { names: false, color: K.text, fill: K.pink, fillOpacity: 0.18 });
    S.cubeDims = [sp.dim([0, 0, 0], [CU.e, 0, 0], 'e'), sp.dim([CU.e, 0, 0], [CU.e, CU.e, 0], 'e'), sp.dim([0, 0, 0], [0, 0, CU.e], 'e')];
    const q = (S.eq = eqsOf(ctx));
    const c = (S.card = cardOf(ctx, 'Cube Volume Corollary', CUBE_TEXT));
    camNow(ctx, boxOf(sp, [...boxPts(CU.corner, [CU.e, CU.e, CU.e]), [-0.6, 0, 0]], 0.7), ins(q.inset(), c.inset()));
    await ctx.play(S.cube.show({ runTime: 1 }));
    await ctx.play(LaggedStart(S.cubeDims.map((d) => d.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(q.add('V = l w h', { id: 'c' }).anim);
    // l, w and h each turn into e
    await ctx.play(q.replace('c', 'V = e \\cdot e \\cdot e = e^3', { key: [['l', 'e'], ['w', 'e'], ['h', 'e']], runTime: 1.4 }));
    await ctx.play(c.show());
  });

  // ================================================================== your turn: cubic inches in a cubic foot
  const FT = FIG.FOOT;
  const footPts = () => [...boxPts([0, 0, 0], [1, 1, 1]), [-0.3, 0, 0]];
  const YT_OPTS = [{ id: 'i1728', text: '1,728' }, { id: 'i144', text: '144' }, { id: 'i12', text: '12' }];
  const YT_SAY = {
    i1728: 'Yes. 12 · 12 = 144 small cubes cover the bottom, and 12 such layers fill the cube: 144 · 12 = 1,728 cubic inches.',
    i144: '144 counts the squares on one face: square inches. The cube holds 12 layers of 144 small cubes: 1,728 cubic inches.',
    i12: '12 is the inches along one edge. The cube is 12 along, 12 across and 12 up: 12 · 12 · 12 = 1,728 cubic inches.',
  };
  beat('your-turn', {
    learn: 'Your turn. A foot is 12 inches. How many cubic inches are in one cubic foot? Tap one of the three number boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'A foot is 12 inches. How many cubic inches are in one cubic foot?',
    answer: '1,728: 12 · 12 = 144 cubes of 1 inch cover the bottom, and 12 such layers fill the cube, 144 · 12 = 1,728.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    const c = 1 / FT.inches;
    S.ft = sp.cubes({ origin: [0, 0, 0], cell: [c, c, c], n: [FT.inches, FT.inches, FT.inches], grid: K.muted, gridOpacity: 0.7 });
    S.ftDims = [sp.dim([0, 0, 0], [1, 0, 0], '1\\text{ ft}'), sp.dim([1, 0, 0], [1, 1, 0], '1\\text{ ft}'), sp.dim([0, 0, 0], [0, 0, 1], '1\\text{ ft}')];
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, boxOf(sp, footPts(), 0.3), { bottom: w.inset().bottom });
    await ctx.play(S.ft.show({ runTime: 1 }));
    await ctx.play(LaggedStart(S.ftDims.map((d) => d.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'i1728' });
    ctx.say(YT_SAY[g] || YT_SAY.i1728, 'A cubic foot: 1,728 cubic inches.');
    await ctx.play(w.reveal('i1728'));
    // each 1-foot edge is 12 inches: the labels change one at a time
    for (const d of S.ftDims) {
      await ctx.play(FadeOut(d.label, { runTime: 0.35 }));
      d.setTex('12\\text{ in}');
      await ctx.play(FadeIn(d.label, { runTime: 0.55 }));
    }
  });

  beat('your-turn-why', {
    learn: '144 is tempting because a square foot holds 144 square inches. But volume has a third dimension: 12 layers of 144 cubes make 1,728.',
    teach: 'Three dimensions: 12 layers of 144.',
    ask: 'Why is 144 a tempting answer, and why is it wrong?',
    answer: '144 is right for square inches in a square foot (12 · 12). Volume has a third dimension: the cubic foot holds 12 layers of 144 small cubes, 144 · 12 = 1,728 cubic inches.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    S.layerLab = sp.label([1, 0.5, 1 / FT.inches], '144', { color: K.muted, size: 18, dir: 0, gap: 12 });
    await ctx.play(cam(ctx, boxOf(sp, [...footPts(), [1.5, 0.5, 0]], 0.3), q.inset(), 0.8));
    // one layer: 144 small cubes on the bottom
    await ctx.play(AnimGroup([now(() => S.ft.setFilled(FT.square)), S.layerLab.show({ runTime: 0.5 })]));
    await ctx.play(q.add('12 \\cdot 12 = 144', { id: 'l1' }).anim);
    await ctx.play(AnimGroup([S.layerLab.hide({ runTime: 0.4 }), S.ft.fill({ by: 'layer', runTime: 2.4 })]));
    await ctx.play(q.add('\\phantom{V}', { id: 'l2', runTime: 0.2 }).anim);
    // the 144 flies down from the line above
    await ctx.play(q.replace('l2', 'V = 144 \\cdot 12 = 1{,}728', { extra: ['l1'], runTime: 1.4 }));
  });

  // ================================================================== back to the booth (hook resolved)
  const RESOLVE_SAY = {
    lt3: 'You said fewer than 3, and that’s right. The booth holds 63 cubic feet, and 63 ÷ 22 is about 2.86 cubic feet each.',
    other: 'The booth holds 63 cubic feet, and 63 ÷ 22 is about 2.86: each of the 22 got fewer than 3 cubic feet.',
  };
  beat('resolve', {
    learn: RESOLVE_SAY.other,
    teach: '63 ÷ 22 ≈ 2.86 cubic feet each.',
    ask: 'Back to the booth: how many cubic feet did each of the 22 students get, on average?',
    answer: 'Fewer than 3: the booth holds 3 · 3 · 7 = 63 cubic feet, and 63 ÷ 22 ≈ 2.86.',
  }, async (ctx) => {
    await wipe(ctx);
    const g = S.shareGuess;
    ctx.say(g === 'lt3' ? RESOLVE_SAY.lt3 : RESOLVE_SAY.other, '63 ÷ 22 ≈ 2.86 cubic feet each.');
    const sp = boothWorld(ctx);
    S.cb = boothCubes(sp);
    S.cb.setFilled(BO.V);
    S.vlab = sp.label(ABOVE, 'V = 63\\text{ ft}^3', { color: K.pink, size: 19, dir: 90, gap: 6 });
    const w = (S.opts = options(ctx, SHARE_OPTS));
    w.setDraft(g); w.lock();
    const q = (S.eq = eqsOf(ctx));
    camNow(ctx, boxOf(sp, [...boothPts(), [-1, 0, 0], [5.6, 0, 7], [1.5, 1.5, 9], [1.5, 0, -1.2], [3, 1.5, -1.2]], 0.6), ins(q.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.booth.show({ runTime: 1 }), S.cb.show({ runTime: 1 }), w.show()]));
    await ctx.play(AnimGroup([...S.boothDims.map((d) => d.show({ runTime: 0.4 })), S.vlab.show({ runTime: 0.5 })]));
    await ctx.play(q.add('\\phantom{0}', { id: 's', runTime: 0.2 }).anim);
    // the 63 flies over from the booth's volume
    await ctx.play(q.replace('s', '63 \\div 22 \\approx 2.86', { extra: [S.vlab.label], runTime: 1.4 }));
    await ctx.play(w.reveal('lt3'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Volume counts unit cubes. A rectangular solid holds $V = l w h$; a cube holds $V = e^3$.',
    'Cavalieri’s Principle: cross sections of equal area at every height mean equal volumes.',
    'Every prism, upright or leaning: $V = B h$, the area of a base times the length of an altitude.',
  ];
  beat('takeaway', {
    learn: 'Keep these: volume counted in cubes, Cavalieri’s Principle, and $V = B h$ for every prism, upright or leaning.',
    teach: 'Takeaway: $V = B h$ for every prism.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'Volume counts unit cubes; a rectangular solid holds lwh and a cube e³. Cavalieri’s Principle: equal cross sections at every height mean equal volumes. Every prism, upright or leaning, has V = Bh.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.9 }));
  });

  const PY = FIG.PYR;
  beat('teaser', {
    learn: 'Next: the Great Pyramid in Egypt, built from more than 2 million stone blocks. How do we find the volume of a pyramid?',
    teach: 'Next: pyramids and their volume.',
    ask: 'The Great Pyramid is made of over two million stone blocks. How could we find the volume of a pyramid?',
    answer: 'The next lesson defines a pyramid and finds its volume by comparing it with a prism.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 16 });
    S.pyr = sp.pyramid(PY.base, PY.apex, { hidden: 'hide' });
    camNow(ctx, boxOf(sp, [...PY.base, PY.apex], 0.9), topIns(ctx));
    S.note = noteAt(ctx, ctx.narrow ? 'Standing in for a photo of the Great Pyramid' : 'A drawing standing in for a photograph of the Great Pyramid, Egypt');
    await ctx.play(S.pyr.sweep({ runTime: 1.6 }));
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  root.LESSON = {
    title: 'The Volume of a Prism', beats,
    tint: [['V', K.pink, 'tex'], ['B', K.teal, 'tex'], ['h', K.gold, 'tex'], ['volume', K.pink, 'text'], ['volumes', K.pink, 'text'],
      ['cross section', K.teal, 'text'], ['cross sections', K.teal, 'text'], ['altitude', K.gold, 'text']],
  };
})(window);
