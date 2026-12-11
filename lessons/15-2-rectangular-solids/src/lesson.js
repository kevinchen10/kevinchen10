// "Rectangular Solids": the opening quote, then the beats, written for someone meeting solids for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (skis) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: lavender the length l, pink the width w, gold the height h, teal a face's diagonal (the bottom's diagonal
// y = AC; CH in the your turn), periwinkle (called violet) a diagonal of the solid (x, AG, BH, CE, DF, the closet's diagonal).
// Edges, points, the closet and the skis white; hidden edges gray and dashed. The learner's guess yellow, the truth blue;
// green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate } = E;
  const FIG = root.FIG, K = FIG.K;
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
  // the box of some 3D points as the space projects them now (pts may hold functions)
  const P3 = (p) => (typeof p === 'function' ? p() : p);
  const boxOf = (sp, pts, p = 0.5) => {
    const q = pts.map((x) => sp.view().project(P3(x)));
    return [Math.min(...q.map((v) => v[0])) - p, Math.min(...q.map((v) => v[1])) - p, Math.max(...q.map((v) => v[0])) + p, Math.max(...q.map((v) => v[1])) + p];
  };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const Ll = col(K.lav, 'l'), Lw = col(K.pink, 'w'), Lh = col(K.gold, 'h'), Lx = col(K.peri, 'x'), Ly = col(K.teal, 'y');
  const ROOT_TEX = `${Lx} = \\sqrt{${Ll}^2 + ${Lw}^2 + ${Lh}^2}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  // a gray counter just above the caption band, and a line at the top of the stage
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 26 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 26 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // a face of a solid lights up light gray for a moment
  const blink = (solid, k, opacity = 0.3) => E.Succession([solid.fillFace(k, K.muted, { opacity, runTime: 0.35 }), E.Wait(0.2), solid.fillFace(k, null, { runTime: 0.35 })]);
  // a label that should not appear with its object's show(): take it out now, and get an Anim that writes it later
  const later = (ob) => {
    const labs = ob.labels.splice(0);
    return () => { ob.labels.push(...labs); return AnimGroup(labs.map((l) => Write(l, { runTime: 0.5 }))); };
  };
  // a label drawn on a small black patch (it hides the lines it sits on)
  const backed = (lab) => {
    const mk = lab.createEl;
    lab.backed = true;
    lab.createEl = function () { const el = mk.call(this); el.style.background = '#000'; el.style.padding = '0 3px'; el.style.borderRadius = '3px'; return el; };
    return lab;
  };
  // a gray word at a 3D point (plain text, never tinted)
  const word = (sp, p3, s, o = {}) => Text(s, { at: () => sp.view().project(P3(p3)), size: o.size || 15, color: o.color || K.muted, z: 9, dx: o.dx || 0, dy: o.dy || 0 });

  // ================================================================== the closet and the skis (hook)
  const CL = FIG.CLOSET;
  const closetWorld = (ctx) => {
    const sp = newSpace(ctx);
    S.closet = sp.box(CL.corner, CL.dims);
    // the edges' lengths: 2 ft across the doorway, 3 ft deep, 6 ft high
    S.dimW = sp.dim([0, 0, 0], [2, 0, 0], '2\\text{ ft}', { side: -1 });
    S.dimL = sp.dim([2, 0, 0], [2, 3, 0], '3\\text{ ft}', { side: -1 });
    S.dimH = sp.dim([2, 0, 0], [2, 0, 6], '6\\text{ ft}', { side: -1 });
    S.ski = { a: FIG.SKI_AT.stand[0].slice(), b: FIG.SKI_AT.stand[1].slice(), cut: false };
    // the part of the skis past the wall's top back corner, gray and dashed while they jam
    S.skiSeg = sp.seg(() => S.ski.a, () => (S.ski.cut ? FIG.WALL_TOP : S.ski.b), { color: K.text, width: 4 });
    S.skiOver = sp.seg(() => FIG.WALL_TOP, () => S.ski.b, { color: K.muted, width: 2, dash: '5 4' });
    S.skiOver.mob.addUpdater(() => { S.skiOver.mob.style.strokeOpacity = S.ski.cut ? 1 : 0; });
    return sp;
  };
  const skiTo = (ctx, name, runTime = 1.4) => {
    let a0, b0;
    const [a1, b1] = FIG.SKI_AT[name];
    const an = new E.Anim({ runTime }, {
      begin: () => { a0 = S.ski.a.slice(); b0 = S.ski.b.slice(); },
      update: (t) => { S.ski.a = lerp3(a0, a1, t); S.ski.b = lerp3(b0, b1, t); ctx.scene.requestRender(); },
      finish: () => { S.ski.a = a1.slice(); S.ski.b = b1.slice(); ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  };
  const CLOSET_PTS = [[0, 0, 0], [2, 0, 0], [2, 3, 0], [0, 3, 0], [0, 0, 6], [2, 0, 6], [2, 3, 6], [0, 3, 6]];
  const closetBox = (sp, extra = []) => boxOf(sp, [...CLOSET_PTS, ...extra], 0.9);

  beat('skis', {
    learn: 'Dilcue bought skis 6 feet 10 inches long. He wants to keep them in a broom closet 6 feet high, 3 feet deep and 2 feet wide.',
    teach: 'Skis 6 ft 10 in long; a closet 2 by 3 by 6 ft.',
    ask: 'What does Dilcue want to do with his new skis?',
    answer: 'Keep them in a broom closet 6 feet high, 3 feet deep and 2 feet wide. The skis are 6 feet 10 inches long: longer than the closet is high.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = closetWorld(ctx);
    camNow(ctx, closetBox(sp, [FIG.SKI_AT.stand[1], [ctx.narrow ? 4.4 : 3.6, 1.5, 0]]));
    S.skiName = word(sp, [3.1, 1.5, FIG.SKI / 2], '6 ft 10 in', { color: K.text, size: 15, dx: 44 });
    await ctx.play(S.closet.show({ runTime: 1.2 }));
    await ctx.play(LaggedStart([S.dimW, S.dimL, S.dimH].map((d) => d.show({ runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.skiSeg.show({ runTime: 0.9 }), FadeIn(S.skiName, { runTime: 0.6 })]));
  });

  const WALL_OPTS = [{ id: 'r45', text: '√45 ft, about 6.71 ft' }, { id: 'nine', text: '9 ft' }, { id: 'six', text: '6 ft' }];
  const WALL_SAY = {
    r45: 'Yes. By the Pythagorean Theorem the diagonal is √(3² + 6²) = √45, about 6.71 feet, or 6 feet 8½ inches: 1½ inches too short.',
    nine: '3 + 6 adds the two sides, but the diagonal is a shortcut. By the Pythagorean Theorem it is √(3² + 6²) = √45, about 6.71 feet.',
    six: '6 feet is the height alone; the diagonal is longer. By the Pythagorean Theorem it is √(3² + 6²) = √45, about 6.71 feet.',
  };
  beat('wall-q', {
    learn: 'Leaned corner to corner across the 3-foot by 6-foot side wall, they jam. How long is that wall’s diagonal? Tap one of the boxes below.',
    teach: 'Tap one of the three length boxes below.',
    ask: 'Leaned corner to corner across the 3-foot by 6-foot side wall, the skis jam. How long is that wall’s diagonal?',
    answer: 'By the Pythagorean Theorem, √(3² + 6²) = √45, about 6.71 feet (6 feet 8½ inches): 1½ inches shorter than the skis.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(FadeOut(S.skiName, { runTime: 0.4 }));
    await ctx.play(skiTo(ctx, 'wall', 1.6));
    await ctx.play(S.closet.fillFace('left', K.muted, { opacity: 0.18, runTime: 0.6 }));
    const w = (S.opts = options(ctx, WALL_OPTS));
    await ctx.play(cam(ctx, closetBox(sp), { bottom: w.inset().bottom, left: ctx.narrow ? 76 : 0 }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r45' });
    ctx.say(WALL_SAY[g] || WALL_SAY.r45, '√45 ≈ 6.71 ft: the skis are too long.');
    await ctx.play(w.reveal('r45'));
    // the wall's right triangle: legs 3 (along the floor) and 6 (up the back corner)
    S.wallRight = sp.right([0, 3, 0], [0, -1, 0], [0, 0, 1], { size: 0.45 });
    S.wallLegs = [sp.seg([0, 0, 0], [0, 3, 0], { color: K.text, width: 2.5 }), sp.seg([0, 3, 0], [0, 3, 6], { color: K.text, width: 2.5 })];
    S.wallHyp = word(sp, [0.1, 1.5, 3], '√45 ≈ 6.71 ft', { color: K.text, size: 15, dx: ctx.narrow ? -86 : -82, dy: 4 });
    S.over = word(sp, FIG.WALL_TOP, '1½ in too long', { size: 14, dy: -16 });
    await ctx.play(LaggedStart([...S.wallLegs.map((m) => m.show({ runTime: 0.5 })), S.wallRight.show({ runTime: 0.4 })], { lagRatio: 0.5 }));
    await ctx.play(FadeIn(S.wallHyp, { runTime: 0.5 }));
    S.ski.cut = true;
    ctx.scene.requestRender();
    await ctx.play(FadeIn(S.over, { runTime: 0.5 }));
  });

  const SKIS_OPTS = [{ id: 'yes', text: 'Yes, placed the right way' }, { id: 'no', text: 'No, the closet is too small' }];
  beat('skis-q', {
    learn: 'Is there any way to fit the skis inside the closet with the door shut? Tap one of the two boxes below; we come back to it at the end.',
    teach: 'Tap one of the two boxes below.',
    ask: 'Is there any way to fit the skis inside the closet with the door shut?',
    answer: 'Held until the end: yes. Along the closet’s own diagonal, from a bottom front corner to the opposite top back corner, there are 7 feet of room.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.wallHyp, S.over, ...S.wallLegs.map((m) => m.mobs), S.wallRight.mobs], 0.5), S.closet.fillFace('left', null, { runTime: 0.5 })]));
    S.ski.cut = false;
    await ctx.play(skiTo(ctx, 'stand', 1.2));
    const w = (S.opts = options(ctx, SKIS_OPTS));
    await ctx.play(cam(ctx, closetBox(sp, [FIG.SKI_AT.stand[1], [3.6, 1.5, 0]]), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.skisGuess = await ctx.ask(w, { default: 'yes' });
    ctx.say('Your guess is saved. The closet is a solid, a shape that fills a piece of space; to answer, we need to know solids like it.', 'Guess saved; we return to it at the end.');
    // the boxes go and the closet settles back to the middle (long enough that a quick second tap is not read as a double tap)
    await ctx.play(AnimGroup([w.hide(), cam(ctx, closetBox(sp, [FIG.SKI_AT.stand[1], [3.6, 1.5, 0]]), null, 2.8)]));
    S.opts = null;
  });

  beat('informal', {
    learn: 'To cover more of solids, we now reason informally: we take what some words mean for granted and make results believable.',
    teach: 'From here on: informal reasons.',
    ask: 'How will the reasoning in this chapter differ from earlier chapters?',
    answer: 'It is informal, so that we can see more of solids: the meanings of some words are taken for granted, and results are made believable by reasons rather than proved step by step.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) await ctx.play(S.opts.hide());
    S.closet.set({ color: K.muted });
    S.skiSeg.set({ color: K.muted });
    const b = closetBox(sp, [FIG.SKI_AT.stand[1]]), wd = b[2] - b[0], ht = b[3] - b[1];
    // the closet's sizes go with it: the picture stays only as a reminder
    await ctx.play(AnimGroup([fadeOf([S.dimW.mobs, S.dimL.mobs, S.dimH.mobs], 0.6), cam(ctx, [b[0] - 0.2 * wd, b[1] - 0.2 * ht, b[2] + 2.2 * wd, b[3] + 1.2 * ht], null, 1.4)]));
  });

  // ================================================================== a brick, a polyhedron
  const BR = FIG.BRICK, BX = FIG.BOX;
  const brickBox = (sp) => boxOf(sp, FIG.boxVerts(BR.corner, BR.dims), 0.8);
  beat('brick', {
    learn: 'Take a brick. It is a solid too. Every face of it is flat, and every face is a polygon.',
    teach: 'A brick: flat faces, each a polygon.',
    ask: 'What do the faces of a brick have in common?',
    answer: 'Each is flat, and each is a polygon (here every one is a rectangle).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.boxC = BR.corner.slice();
    S.box = sp.box(() => S.boxC, BR.dims, { names: true });
    // the vertex names and dots wait for the beat that names them
    S.boxLabels = S.box.labels.splice(0);
    S.boxDots = S.box.dots.splice(0);
    camNow(ctx, brickBox(sp));
    await ctx.play(S.box.show({ runTime: 1.2 }));
    await ctx.play(E.Succession(['front', 'right', 'top', 'back', 'left', 'bottom'].map((k) => blink(S.box, k, 0.3))));
  });

  beat('polyhedron', {
    learn: 'A solid whose whole surface is made of flat polygons is called a polyhedron. A brick is one.',
    teach: 'Polyhedron: a solid with flat faces.',
    ask: 'What is a polyhedron?',
    answer: 'A solid whose whole surface is made of flat polygons, pieces of planes that meet. A brick is one.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const c = (S.card = cardOf(ctx, 'Polyhedron (definition)', 'A polyhedron is a solid whose whole surface is made of flat polygons, pieces of planes. The pieces are its faces; their sides are its edges and their corners its vertices.'));
    await ctx.play(cam(ctx, brickBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  beat('parts', {
    learn: 'Its flat pieces are its faces. Two faces meet along an edge, and edges meet at a corner, a vertex (plural: vertices).',
    teach: 'Faces, edges, vertices.',
    ask: 'What are the faces, edges and vertices of a polyhedron?',
    answer: 'The faces are its flat polygon pieces; an edge is where two faces meet; a vertex is a corner, where edges meet.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, c0 = BR.corner, [l, w, h] = BR.dims;
    await ctx.play(S.card.hide());
    await ctx.play(cam(ctx, brickBox(sp), null, 0.6));
    const fc = [c0[0] + l * 0.35, c0[1], c0[2] + h * 0.3];
    const e0 = [c0[0] + l, c0[1], c0[2]], e1 = [c0[0] + l, c0[1], c0[2] + h];
    const v = [c0[0], c0[1], c0[2] + h];
    S.partEdge = sp.seg(e0, e1, { color: K.text, width: 5 });
    S.partDot = sp.point(v, { size: 6 });
    S.partWords = [word(sp, fc, 'face', { color: K.text, size: 17 }), word(sp, [e0[0], e0[1], c0[2] + h * 0.72], 'edge', { color: K.text, size: 17, dx: -30 }),
      word(sp, v, 'vertex', { color: K.text, size: 17, dx: ctx.narrow ? 0 : -28, dy: ctx.narrow ? -20 : -16 })];
    await ctx.play(AnimGroup([S.box.fillFace('front', K.muted, { opacity: 0.3, runTime: 0.6 }), FadeIn(S.partWords[0], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.partEdge.show({ runTime: 0.6 }), FadeIn(S.partWords[1], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.partDot.show({ runTime: 0.5 }), FadeIn(S.partWords[2], { runTime: 0.6 })]));
  });

  // the box world: the brick becomes the box ABCDEFGH (A at the corner, l = 4, w = 3, h = 2)
  const V = (n) => () => S.box.vertex3(n);
  const boxPts = () => FIG.NAMES.map((n) => S.box.vertex3(n));
  const boxFrame = (sp, extra = []) => boxOf(sp, [...boxPts(), ...extra], 0.9);
  beat('rect-solid', {
    learn: 'Each of a brick’s six faces is a rectangle. A polyhedron like that is a rectangular solid. Here is a smaller one to study.',
    teach: 'Rectangular solid: six rectangle faces.',
    ask: 'What is a rectangular solid?',
    answer: 'A polyhedron whose six faces are all rectangles, like a brick or a box.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([fadeOf([S.partWords, S.partEdge.mobs, S.partDot.mobs], 0.5), S.box.fillFace('front', null, { runTime: 0.5 })]));
    // the marks leave the space for good: the turning view later frames the box alone
    S.partEdge.destroy(); S.partDot.destroy();
    // the brick shrinks into the box: its corner and its dimensions move together
    const end = FIG.boxVerts(BX.corner, BX.dims);
    const c0 = S.boxC.slice(), d0 = S.box.dims();
    const morph = new E.Anim({ runTime: 1.4 }, {
      update: (t) => { S.boxC = lerp3(c0, BX.corner, t); S.box.setDims(lerp3(d0, BX.dims, t)); },
      finish: () => { S.boxC = BX.corner.slice(); S.box.setDims(BX.dims); },
    });
    morph.scene = ctx.scene;
    const c = (S.card = cardOf(ctx, 'Rectangular solid (definition)', 'A rectangular solid is a polyhedron with six faces, all rectangles.'));
    await ctx.play(AnimGroup([morph, cam(ctx, boxOf(sp, end, 0.9), c.inset(), 1.4)]));
    await ctx.play(c.show());
  });

  // ================================================================== turning the box
  const TURN_NEED = 90;
  const turnText = (d) => `turned: ${Math.min(TURN_NEED, Math.round(d))}° of ${TURN_NEED}°`;
  beat('turn', {
    learn: 'Drag across the picture to turn the box. Edges hidden behind it are drawn gray and dashed. Watch them change as it turns.',
    teach: 'Drag the picture to turn the box.',
    ask: 'As the box turns, what happens to its hidden edges?',
    answer: 'They change: which edges hide depends on where you stand. From most spots you see three faces, and the other three hide behind.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(S.card.hide());
    S.counter = T(turnText(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, sp.region(0.12, { anyView: true }), counterIns(ctx), 0.8), FadeIn(S.counter, { runTime: 0.4 })]));
    const ob = (S.orbit = sp.orbit({ id: 'box', yaw: [-120, 60], pitch: [5, 45] }));
    ob.on('change', () => S.counter.setContent(turnText(ob.turned())));
    ob.on('release', () => {
      ctx.store.view = ob.draft(); ctx.store.turned = ob.turned();
      if (Math.round(ob.turned()) >= TURN_NEED) sayNow(ctx, 'Which edges hide depends on where you stand. From most spots you see three faces; the other three hide behind.', 'Hidden edges depend on the view.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      if (ctx.store.view) ob.setDraft(ctx.store.view);
      S.counter.setContent(turnText(ctx.store.turned || TURN_NEED));
      ob.lock();
      return;
    }
    await ctx.explore({ done: () => Math.round(ob.turned()) >= TURN_NEED });
    ob.lock();
    await moveOn(ctx);
  });

  beat('faces-planes', {
    learn: 'Opposite faces, like front and back, lie in parallel planes. Faces that meet, like front and side, lie in perpendicular planes.',
    teach: 'Opposite faces ∥; faces that meet ⊥.',
    ask: 'How do the planes of two faces of a rectangular solid sit?',
    answer: 'Opposite faces (front and back) lie in parallel planes, which never meet; faces that meet (front and right side) lie in perpendicular planes.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.orbit) { S.orbit.destroy(); S.orbit = null; }
    await ctx.play(AnimGroup([fadeOf(S.counter, 0.4), sp.turnTo({ yaw: -30, pitch: 20 }, { runTime: 1.2 })]));
    await ctx.play(cam(ctx, boxFrame(sp), null, 0.6));
    const pair = (a, b) => AnimGroup([S.box.fillFace(a, K.muted, { opacity: 0.3, runTime: 0.5 }), S.box.fillFace(b, K.muted, { opacity: 0.3, runTime: 0.5 })]);
    const off = (a, b) => AnimGroup([S.box.fillFace(a, null, { runTime: 0.5 }), S.box.fillFace(b, null, { runTime: 0.5 })]);
    await ctx.play(pair('front', 'back'));
    await ctx.wait(0.8);
    await ctx.play(off('front', 'back'));
    const [x0, y0, z0] = BX.corner, [l, , h] = BX.dims;
    S.facesRight = sp.right([x0 + l, y0, z0 + h / 2], [-1, 0, 0], [0, 1, 0], { size: 0.9 });
    await ctx.play(pair('front', 'right'));
    await ctx.play(S.facesRight.show({ runTime: 0.4 }));
  });

  // ================================================================== counting: edges, vertices
  const EDGES_OPTS = [{ id: 'e12', text: '12' }, { id: 'e8', text: '8' }, { id: 'e6', text: '6' }, { id: 'e24', text: '24' }];
  const EDGES_SAY = {
    e12: 'Yes, 12: four around the bottom, four around the top, and four standing up between them.',
    e8: '8 is the number of corners. Count the edges: four around the bottom, four around the top, four standing up. That is 12.',
    e6: '6 is the number of faces. Count the edges: four around the bottom, four around the top, four standing up. That is 12.',
    e24: 'Each face has 4 edges, but each edge is shared by two faces, so 6 · 4 = 24 counts every edge twice. 24 ÷ 2 = 12.',
  };
  beat('edges-q', {
    learn: 'How many edges does a rectangular solid have? Count the hidden ones too. Tap one of the four number boxes below.',
    teach: 'Tap one of the four number boxes below.',
    ask: 'How many edges does a rectangular solid have?',
    answer: '12: four around the bottom, four around the top, and four standing up between them. (It also has 8 vertices and 6 faces.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([fadeOf(S.facesRight.mobs, 0.4), S.box.fillFace('front', null, { runTime: 0.4 }), S.box.fillFace('right', null, { runTime: 0.4 })]));
    S.box.set({ color: K.muted });
    const w = (S.opts = options(ctx, EDGES_OPTS));
    await ctx.play(cam(ctx, boxFrame(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'e12' });
    ctx.say(EDGES_SAY[g] || EDGES_SAY.e12, '12 edges, 8 vertices, 6 faces.');
    await ctx.play(w.reveal('e12'));
    const counting = S.box.countEdges(FIG.EDGE_ORDER, { runTime: 4 });
    // where edges cross in the drawing, each number sits on a small black patch so it stays readable
    for (const m of S.box.extra) if (m instanceof E.Label && !m.backed) backed(m);
    await ctx.play(counting);
  });

  beat('vertices', {
    learn: 'We name the 8 vertices: A, B, C and D around the bottom, and E, F, G and H right above them. D hides, so it is gray.',
    teach: 'Vertices A to H.',
    ask: 'How are the vertices of the rectangular solid named?',
    answer: 'A, B, C and D around the bottom; E, F, G and H right above them (E over A, F over B, and so on). D is hidden at the back.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), S.box.uncount()]));
    S.box.set({ color: K.text });
    S.box.labels.push(...S.boxLabels);
    S.box.dots.push(...S.boxDots);
    S.boxLabels[3].color = K.muted;
    await ctx.play(cam(ctx, boxFrame(sp), null, 0.6));
    const order = [0, 1, 2, 3, 4, 5, 6, 7];
    await ctx.play(LaggedStart(order.map((i) => AnimGroup([FadeIn(S.boxDots[i], { runTime: 0.3 }), Write(S.boxLabels[i], { runTime: 0.4 })])), { lagRatio: 0.45 }));
  });

  const OPP_SAY = {
    G: 'Yes, G. Each of the three faces through A misses G, so A and G share no face.',
    edge: 'A and that vertex share an edge, so they lie on a face together. The vertex that shares no face with A is G.',
    C: 'A and C both lie on the bottom face, ABCD. The vertex that shares no face with A is G.',
    F: 'A and F both lie on the front face, ABFE. The vertex that shares no face with A is G.',
    H: 'A and H both lie on the left face, ADHE. The vertex that shares no face with A is G.',
  };
  beat('opposite-q', {
    learn: 'Two vertices that share no face are called opposite vertices. Tap the vertex opposite A in the picture.',
    teach: 'Tap the vertex opposite A.',
    ask: 'Two vertices that share no face are called opposite vertices. Which vertex is opposite A?',
    answer: 'G: each of the three faces through A (bottom, front, left) misses G, so A and G share no face.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate([S.box.dot('A'), S.boxLabels[0]], { scale: 1.6, runTime: 0.9 }));
    const items = S.box.items({ vertices: ['B', 'C', 'D', 'E', 'F', 'G', 'H'] });
    const w = (S.pick = CH7.pick(ctx.scene, items));
    const g = await ctx.ask(w, { default: 'G' });
    ctx.say(OPP_SAY[g] || OPP_SAY.edge, 'A and G are opposite.');
    await ctx.play(w.reveal('G'));
    await ctx.play(E.Succession(FIG.facesAt('A').map((k) => blink(S.box, k, 0.3))));
  });

  beat('diagonal', {
    learn: 'A segment joining opposite vertices is a diagonal of the solid. AG is one. It runs through the inside, not along a face.',
    teach: 'AG: a diagonal of the solid.',
    ask: 'What is a diagonal of a rectangular solid?',
    answer: 'A segment joining two opposite vertices, like AG. It runs through the inside of the solid, not along a face.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    // the blue ring, the mark and the yellow of the guess go; the dots stay white
    if (S.pick) { await ctx.play(S.pick.hide()); S.pick.destroy(); S.pick = null; }
    S.AG = sp.seg(V('A'), V('G'), { color: K.peri, width: 2.5 });
    await ctx.play(S.AG.show({ runTime: 1 }));
  });

  const FOUR_OPTS = [{ id: 'd4', text: '4' }, { id: 'd8', text: '8' }, { id: 'd12', text: '12' }];
  const FOUR_SAY = {
    d4: 'Yes, 4: AG, BH, CE and DF. Each vertex has one opposite vertex, and each diagonal joins two of them.',
    d8: 'Each of the 8 vertices has one opposite, but each diagonal uses two of them: 8 ÷ 2 = 4. They are AG, BH, CE and DF.',
    d12: '12 is the number of edges. Each diagonal joins a pair of opposite vertices, and there are 4 such pairs: AG, BH, CE and DF.',
  };
  beat('four-q', {
    learn: 'How many diagonals does a rectangular solid have? Tap one of the three number boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'How many diagonals does a rectangular solid have?',
    answer: '4: AG, BH, CE and DF. Each of the 8 vertices has one opposite vertex, and each diagonal joins two of them.',
  }, async (ctx) => {
    ctx.tint([['AG', null], ['BH', null]]); // the reason names all four diagonals: none tinted rather than two of four
    ctx.say();
    const sp = S.sp;
    await ctx.play(LaggedStart(FIG.NAMES.filter((n) => n !== 'A' && n !== 'G').map((n) => Indicate(S.box.dot(n), { scale: 1.8, runTime: 0.5 })), { lagRatio: 0.2 }));
    const w = (S.opts = options(ctx, FOUR_OPTS));
    await ctx.play(cam(ctx, boxFrame(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd4' });
    ctx.say(FOUR_SAY[g] || FOUR_SAY.d4, '4 diagonals: AG, BH, CE, DF.');
    await ctx.play(w.reveal('d4'));
    S.others = FIG.DIAGS.slice(1).map(([a, b]) => sp.seg(V(a), V(b), { color: K.peri, width: 2.5 }));
    await ctx.play(LaggedStart(S.others.map((s) => s.show({ runTime: 0.7 })), { lagRatio: 0.7 }));
  });

  // the three edges at B, in their colors
  const makeDims = (sp) => {
    S.eL = sp.seg(V('B'), V('A'), { color: K.lav, width: 3.5, label: 'l' });
    S.eW = sp.seg(V('B'), V('C'), { color: K.pink, width: 3.5, label: 'w' });
    S.eH = sp.seg(V('B'), V('F'), { color: K.gold, width: 3.5 });
    // BF's h sits high on the edge, clear of the point where AC (drawn later) crosses BF in the picture
    const hLab = sp.label(() => CH15.v3.lerp(S.box.vertex3('B'), S.box.vertex3('F'), 0.82), 'h', { color: K.gold, size: 20, dir: 0, gap: 8 });
    S.eH.labels.push(hLab.label);
    S.eH.label = hLab.label;
  };
  beat('dims', {
    learn: 'The three edges at one vertex give the solid’s dimensions: its length $l$, width $w$ and height $h$.',
    teach: 'Dimensions: length $l$, width $w$, height $h$.',
    ask: 'What are the dimensions of a rectangular solid?',
    answer: 'The lengths of the three edges that meet at one vertex: its length l, width w and height h (here BA, BC and BF).',
  }, async (ctx) => {
    ctx.tint([['AG', K.peri], ['BH', K.peri]]); // four-q left them white; from here on they match the drawing again
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), ...S.others.map((s) => s.hide())]));
    makeDims(sp);
    await ctx.play(LaggedStart([S.eL, S.eW, S.eH].map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  // ================================================================== the diagonal's length
  beat('need', {
    learn: 'How long is AG? Call its length $x$. On a face we’d use a right triangle, but AG lies on no face. Could one stand up inside the box?',
    teach: 'Goal: the length $x$ of AG.',
    ask: 'Why can’t we find AG with a right triangle drawn on one face of the box?',
    answer: 'AG lies on no face: it cuts through the inside. We need a right triangle standing up inside the box, with AG as its longest side.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.AG.flash());
    await ctx.play(E.Succession(['front', 'right', 'top'].map((k) => blink(S.box, k, 0.25))));
  });

  const IDEA_OPTS = [{ id: 'yes', text: 'Yes: CG ⊥ the bottom’s plane' }, { id: 'no', text: 'No, it only looks like one' }, { id: 'cant', text: 'Can’t tell: AC is not an edge' }];
  const IDEA_SAY = {
    yes: 'Yes. CG stands straight up from the bottom, like every upright edge, so it is ⊥ the bottom and every line in it through C.',
    no: 'It is one; drawings distort angles. CG stands straight up from the bottom, so it is ⊥ the bottom and every line in it through C.',
    cant: 'AC needn’t be an edge. CG stands straight up from the bottom, so it is ⊥ the bottom and every line in it through C, AC too.',
  };
  beat('idea', {
    learn: 'Try C, the corner right under G. Draw AC across the bottom. Is ∠ACG a right angle? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'With AC drawn across the bottom face, is ∠ACG a right angle?',
    answer: 'Yes. CG is an upright edge, standing straight up from the bottom face, so it is perpendicular to that face’s plane and makes a right angle with every line of the plane through C, including AC.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.AC = sp.seg(V('A'), V('C'), { color: K.teal, width: 2.5, label: 'y' });
    S.yName = later(S.AC);
    S.triACG = sp.poly([V('A'), V('C'), V('G')], { color: K.muted, width: 1.5, dash: '6 5' });
    // the question mark sits inside the angle at C, between CA and CG, clear of the letter C
    S.qC = sp.label(() => { const c = V('C')(); return CH15.v3.add(c, CH15.v3.add(CH15.v3.scale(CH15.v3.sub(V('A')(), c), 0.16), CH15.v3.scale(CH15.v3.sub(V('G')(), c), 0.16))); }, '?', { color: K.muted, size: 22, gap: 0 });
    await ctx.play(S.AC.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.triACG.show({ runTime: 0.8 }), S.qC.show({ runTime: 0.5 })]));
    const w = (S.opts = options(ctx, IDEA_OPTS));
    await ctx.play(cam(ctx, boxFrame(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.tint([['CG', K.gold]]); // CG turns gold with its h as the answer is revealed
    ctx.say(IDEA_SAY[g] || IDEA_SAY.yes, '∠ACG is a right angle.');
    await ctx.play(w.reveal('yes'));
    S.eCG = sp.seg(V('C'), V('G'), { color: K.gold, width: 3.5, label: 'h' });
    S.rC = sp.right(V('C'), () => [0, 0, 1], () => CH15.v3.sub(S.box.vertex3('A'), S.box.vertex3('C')), { size: 0.35 });
    await ctx.play(AnimGroup([S.qC.hide({ runTime: 0.3 }), S.eCG.show({ runTime: 0.7 })]));
    await ctx.play(S.rC.show({ runTime: 0.4 }));
  });

  const eqsOf = (ctx) => CH10.eqs(ctx.scene, { size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 2 });
  beat('floor-diag', {
    learn: 'Call the bottom’s diagonal $y$. The bottom is a rectangle, so △ABC is right at B. By the Pythagorean Theorem, $y^2 = l^2 + w^2$.',
    teach: 'On the bottom face: $y^2 = l^2 + w^2$.',
    ask: 'How long is y, the diagonal AC of the bottom face?',
    answer: 'The bottom face is a rectangle, so △ABC has a right angle at B, with legs l and w. By the Pythagorean Theorem y² = l² + w².',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boxFrame(sp), q.inset(), 0.8));
    await ctx.play(S.yName());
    S.rB = sp.right(V('B'), () => CH15.v3.sub(S.box.vertex3('A'), S.box.vertex3('B')), () => CH15.v3.sub(S.box.vertex3('C'), S.box.vertex3('B')), { size: 0.35 });
    S.triABC = sp.poly([V('A'), V('B'), V('C')], { color: K.text, width: 1, fill: K.muted, fillOpacity: 0.3 });
    await ctx.play(AnimGroup([S.triABC.show({ runTime: 0.6 }), S.rB.show({ runTime: 0.4 })]));
    await ctx.play(q.add(`${Ly}^2 = ${Ll}^2 + ${Lw}^2`, { id: 'y-line' }).anim);
  });

  beat('up', {
    learn: 'Like every upright edge, the one at C is $h$ long. △ACG stands inside, right at C, with legs $y$ and $h$: $x^2 = y^2 + h^2$.',
    teach: 'Standing inside: $x^2 = y^2 + h^2$.',
    ask: 'What does the Pythagorean Theorem say in △ACG?',
    answer: 'CG is an upright edge, as long as BF, so it is h long. △ACG has its right angle at C and legs y (AC) and h (CG), so x² = y² + h², where x is AG.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    await ctx.play(AnimGroup([S.triABC.hide({ runTime: 0.5 }), S.rB.hide({ runTime: 0.5 })]));
    S.triACGf = sp.poly([V('A'), V('C'), V('G')], { color: K.text, width: 1, fill: K.muted, fillOpacity: 0.3 });
    await ctx.play(AnimGroup([S.triACG.hide({ runTime: 0.4 }), S.triACGf.show({ runTime: 0.7 })]));
    // AG gets the name x that the goal gave it; it sits just below AG, clear of the edges that cross AG in the picture
    S.xLab = sp.label(() => CH15.v3.lerp(S.box.vertex3('A'), S.box.vertex3('G'), 0.42), 'x', { color: K.peri, size: 20, dir: -70, gap: 6 });
    await ctx.play(S.xLab.show({ runTime: 0.5 }));
    await ctx.play(q.add(`${Lx}^2 = ${Ly}^2 + ${Lh}^2`, { id: 'x-line' }).anim);
  });

  beat('substitute', {
    learn: 'By the first line, $y^2$ is the same as $l^2 + w^2$. So put that in its place.',
    teach: 'Substitute $l^2 + w^2$ for $y^2$.',
    ask: 'How do we get rid of y in x² = y² + h²?',
    answer: 'y² = l² + w² (the first line), so substitute l² + w² for y²: x² = l² + w² + h².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('x-line', `${Lx}^2 = ${Ll}^2 + ${Lw}^2 + ${Lh}^2`, { extra: ['y-line'], key: [['y^2', null]], runTime: 1.3 }));
  });

  beat('root', {
    learn: '$x$ is a length, so it is the square root that isn’t negative, by the square roots property.',
    teach: 'Take the square root.',
    ask: 'How do we get x from x² = l² + w² + h²?',
    answer: 'x is a length, so it is the square root that isn’t negative (the square roots property): x = √(l² + w² + h²).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('x-line', ROOT_TEX, { runTime: 1.2 }));
  });

  const THEOREM_TEXT = `A rectangular solid with dimensions $${Ll}$, $${Lw}$ and $${Lh}$ has diagonals of length $\\sqrt{${Ll}^2 + ${Lw}^2 + ${Lh}^2}$.`;
  beat('theorem', {
    learn: 'That is the Box Diagonal Theorem. The letters stand for any dimensions, so it holds for every rectangular solid.',
    teach: 'Diagonal: $\\sqrt{l^2 + w^2 + h^2}$.',
    ask: 'What does the Box Diagonal Theorem say?',
    answer: 'A rectangular solid with dimensions l, w and h has diagonals of length √(l² + w² + h²). It holds for every rectangular solid, since the letters stand for any dimensions.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    const c = (S.card = cardOf(ctx, 'Box Diagonal Theorem', THEOREM_TEXT));
    await ctx.play(cam(ctx, boxFrame(sp), ins(q.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
    await ctx.play(Indicate(q.line('x-line'), { scale: 1.12, runTime: 0.9 }));
  });

  // ================================================================== stretch: every box, four equal diagonals
  const ST = FIG.STRETCH;
  const C0 = BX.corner;
  const dist = (a, b) => CH15.v3.dist(S.box.vertex3(a), S.box.vertex3(b));
  const formula = () => { const [l, w, h] = S.box.dims(); return FIG.diag(l, w, h); };
  const stretchFrame = (sp) => boxOf(sp, FIG.boxVerts(C0, [ST.l[1], ST.w, ST.h[1]]), 0.9);
  beat('stretch', {
    learn: 'Drag the white dot at B to change the length, and the one at E to change the height. Watch all four diagonals at the top.',
    teach: 'Drag the white dots at B and at E.',
    ask: 'As the box is stretched, how do its four diagonals compare, and how do they compare with √(l² + w² + h²)?',
    answer: 'They stay equal to one another, and each equals √(l² + w² + h²) for the box’s current dimensions.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow, q = S.eq;
    const gone = [S.AC, S.triACGf, S.eCG, S.rC].map((o) => o.hide({ runTime: 0.5 }));
    // the equations rest while the live lengths fill the top of the stage (the formula comes back in the next beat)
    await ctx.play(AnimGroup([S.card.hide(), ...gone, fadeOf(q.mobs, 0.4)]));
    S.others = FIG.DIAGS.slice(1).map(([a, b]) => sp.seg(V(a), V(b), { color: K.peri, width: 2.5 }));
    const row = (a, b) => ({ id: a + b, tex: col(K.peri, `${a}${b}`), value: () => dist(a, b), dp: 2 });
    S.ro = CH10.readout(ctx.scene, [row('A', 'G'), row('B', 'H'), row('C', 'E'), row('D', 'F'),
      { id: 'f', tex: `\\sqrt{${Ll}^2 + ${Lw}^2 + ${Lh}^2}`, value: formula, dp: 2 }], { place: 'top', size: n ? 15 : 18 });
    // the box first grows to height 2.5, the drag's lowest: no box it can reach has the closet's sizes 6, 3 and 2
    const grow = S.box.toDims([BX.dims[0], ST.w, ST.h0], { runTime: 0.8 });
    await ctx.play(AnimGroup([cam(ctx, stretchFrame(sp), S.ro.inset(), 0.8), grow, S.ro.show(), LaggedStart(S.others.map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.4 })]));
    // B rides the x-axis (l from 3 to 7), E rides the z-axis (h from 2.5 to 5); w stays 3
    const tl = sp.track.segment([C0[0] + ST.l[0], C0[1], C0[2]], [C0[0] + ST.l[1], C0[1], C0[2]]);
    const th = sp.track.segment([C0[0], C0[1], C0[2] + ST.h[0]], [C0[0], C0[1], C0[2] + ST.h[1]]);
    const lOf = (t) => ST.l[0] + (ST.l[1] - ST.l[0]) * t, hOf = (t) => ST.h[0] + (ST.h[1] - ST.h[0]) * t;
    const tOfL = (l) => (l - ST.l[0]) / (ST.l[1] - ST.l[0]), tOfH = (h) => (h - ST.h[0]) / (ST.h[1] - ST.h[0]);
    sp.spot('l6', [C0[0] + ST.spots.l6, C0[1], C0[2]]);
    sp.spot('h4', [C0[0], C0[1], C0[2] + ST.spots.h4]);
    const d0 = S.box.dims();
    S.dl = d0[0]; S.dh = d0[2];
    const set = () => { S.box.setDims([S.dl, ST.w, S.dh]); ctx.scene.requestRender(); };
    const fmt = (v) => (Math.round(v * 100) / 100).toString();
    const hL = (S.hL = CH10.handle(ctx.scene, tl.at(tOfL(S.dl)), { id: 'l', project: tl, valueText: () => `length ${fmt(S.dl)}` }));
    const hH = (S.hH = CH10.handle(ctx.scene, th.at(tOfH(S.dh)), { id: 'h', project: th, valueText: () => `height ${fmt(S.dh)}` }));
    hL.on('change', (v) => { S.dl = lOf(tl.param(v.p)); set(); });
    hH.on('change', (v) => { S.dh = hOf(th.param(v.p)); set(); });
    const done = () => !!(ctx.store.movedL && ctx.store.movedH);
    const rel = () => {
      if (Math.abs(S.dl - BX.dims[0]) >= 1 - 1e-6) ctx.store.movedL = true;
      if (Math.abs(S.dh - ST.h0) >= 1 - 1e-6) ctx.store.movedH = true;
      ctx.store.dl = S.dl; ctx.store.dh = S.dh;
      if (done()) sayNow(ctx, 'However the box is stretched, the four diagonals stay equal: each joins opposite corners, so the theorem gives each $\\sqrt{l^2 + w^2 + h^2}$.', 'All four diagonals are equal.');
      ctx.poke();
    };
    hL.on('release', rel); hH.on('release', rel);
    if (ctx.rebuilding) {
      S.dl = ctx.store.dl ?? ST.spots.l6; S.dh = ctx.store.dh ?? ST.spots.h4;
      hL.setDraft(tl.at(tOfL(S.dl))); hH.setDraft(th.at(tOfH(S.dh)));
      set();
      hL.lock(); hH.lock();
      return;
    }
    await ctx.play(AnimGroup([hL.show(), hH.show()]));
    await ctx.explore({ done });
    hL.lock(); hH.lock();
    await moveOn(ctx);
  });

  // ================================================================== the cube
  const CU = FIG.CUBE;
  const cubeFrame = (sp) => boxOf(sp, FIG.boxVerts(C0, [CU, CU, CU]), 0.9);
  beat('cube', {
    learn: 'When all three dimensions are equal, the rectangular solid is a cube. Call its edge $e$; each of $l$, $w$ and $h$ is $e$ now.',
    teach: 'A cube: $l$, $w$ and $h$ are all $e$.',
    ask: 'What is a cube, and what becomes of the diagonal’s formula for a cube with edge e?',
    answer: 'A rectangular solid whose three dimensions are equal. With l = w = h = e, x = √(l² + w² + h²) becomes x = √(e² + e² + e²).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    await ctx.play(AnimGroup([S.ro.hide(), S.hL.hide(), S.hH.hide(), ...S.others.map((s) => s.hide({ runTime: 0.5 }))]));
    // the line y² = l² + w² is done with; only the formula stays
    await ctx.play(q.remove('y-line'));
    await ctx.play(FadeIn(q.line('x-line'), { runTime: 0.4 }));
    await ctx.play(AnimGroup([S.box.toDims([CU, CU, CU], { runTime: 1.2 }), cam(ctx, cubeFrame(sp), q.inset(), 1.2)]));
    await ctx.play(AnimGroup([S.eL.hide({ runTime: 0.4 }), S.eW.hide({ runTime: 0.4 }), S.eH.hide({ runTime: 0.4 })]));
    S.eDims = [['B', 'A'], ['B', 'C'], ['B', 'F']].map(([a, b]) => sp.seg(V(a), V(b), { color: K.text, width: 3, label: 'e' }));
    await ctx.play(LaggedStart(S.eDims.map((s) => s.show({ runTime: 0.5 })), { lagRatio: 0.4 }));
    await ctx.play(q.replace('x-line', `${Lx} = \\sqrt{e^2 + e^2 + e^2}`, { extra: S.eDims.map((s) => s.label), key: [['l', null], ['w', null], ['h', null]], runTime: 1.4 }));
  });

  beat('cube-three', {
    learn: 'Three copies of $e^2$ add up to $3e^2$, so $x = \\sqrt{3e^2}$.',
    teach: 'Add: $e^2 + e^2 + e^2 = 3e^2$.',
    ask: 'What is e² + e² + e²?',
    answer: '3e², so x = √(3e²).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('x-line', `${Lx} = \\sqrt{3e^2}`, { runTime: 1.2 }));
  });

  beat('cube-cor', {
    learn: 'The root of a product is the product of the roots, and $\\sqrt{e^2} = e$. So a cube’s diagonal is $e\\sqrt3$ long. This is the Cube Diagonal Corollary.',
    teach: 'A cube’s diagonal: $e\\sqrt3$.',
    ask: 'How long is the diagonal of a cube with edge e?',
    answer: 'x = √(3e²) = √3 · √(e²) = e√3, since the root of a product is the product of the roots and √(e²) = e. That is the Cube Diagonal Corollary.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    await ctx.play(q.replace('x-line', `${Lx} = e\\sqrt{3}`, { runTime: 1.2 }));
    const c = (S.card = cardOf(ctx, 'Cube Diagonal Corollary', 'A cube with edge $e$ has diagonals of length $e\\sqrt{3}$.'));
    await ctx.play(cam(ctx, cubeFrame(sp), ins(q.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== your turn: the cube with edge 5
  const YT = FIG.YT;
  const YT_OPTS = [{ id: 'r3', text: '5√3, about 8.66' }, { id: 'r2', text: '5√2, about 7.07' }, { id: 'f15', text: '15' }];
  const YT_SAY = {
    r3: 'Yes. By the Cube Diagonal Corollary, BH = e√3 = 5√3, about 8.66.',
    r2: '5√2 is the diagonal of one face, like C to H across the back. BH cuts through the inside, so it is longer: 5√3, about 8.66.',
    f15: '15 walks along three edges, from B to C to D to H, say. The diagonal is a shortcut: 5√3, about 8.66.',
  };
  const ytFrame = (sp) => boxOf(sp, FIG.boxVerts(YT.corner, [YT.e, YT.e, YT.e]), 1);
  beat('your-turn', {
    learn: 'Your turn. Every edge of this cube is 5 long. How long is its diagonal BH? Tap one of the three boxes below.',
    teach: 'Tap one of the three length boxes below.',
    ask: 'Every edge of a cube is 5 long. How long is its diagonal BH?',
    answer: 'By the Cube Diagonal Corollary, BH = 5√3, about 8.66.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.yc = sp.box(YT.corner, [YT.e, YT.e, YT.e], { names: true });
    S.yc.labels[3].color = K.muted;
    S.ydim = sp.dim(() => S.yc.vertex3('A'), () => S.yc.vertex3('B'), '5', { side: -1 });
    S.BH = sp.seg(() => S.yc.vertex3('B'), () => S.yc.vertex3('H'), { color: K.peri, width: 2.5 });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, ytFrame(sp), { bottom: w.inset().bottom });
    await ctx.play(S.yc.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.ydim.show({ runTime: 0.5 }), S.BH.show({ runTime: 0.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r3' });
    ctx.say(YT_SAY[g] || YT_SAY.r3, 'BH = 5√3.');
    await ctx.play(w.reveal('r3'));
    await ctx.play(Indicate(S.BH.mob, { runTime: 1.8 }));
  });

  const BHt = col(K.peri, '\\mathrm{BH}'), CHt = col(K.teal, '5\\sqrt{2}');
  beat('your-turn-why', {
    learn: 'CH crosses the back face, a square with side 5: CH = 5√2 (Square Diagonal Corollary). BC ⊥ that face, so △BCH is right at C.',
    teach: 'CH = 5√2, and △BCH is right at C.',
    ask: 'Why is CH = 5√2, and why does △BCH have a right angle at C?',
    answer: 'CH is the diagonal of the back face, a square with side 5, so CH = 5√2 (Square Diagonal Corollary). BC is perpendicular to the back face, so △BCH is right at C, and BH² = 5² + (5√2)² = 25 + 50 = 75.',
  }, async (ctx) => {
    ctx.tint([['CH', K.teal], ['5√2', K.teal]]);
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    const P = (nm) => () => S.yc.vertex3(nm);
    S.CH = sp.seg(P('C'), P('H'), { color: K.teal, width: 2.5, behind: true });
    // the length sits on the lower part of CH, nearer C: its middle is drawn right beside F
    S.CHlen = sp.label(() => CH15.v3.lerp(S.yc.vertex3('C'), S.yc.vertex3('H'), 0.3), '5\\sqrt{2}', { color: K.teal, size: 20, dir: 15, gap: 16 });
    S.triBCH = sp.poly([P('B'), P('C'), P('H')], { color: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.2 });
    S.rC2 = sp.right(P('C'), () => CH15.v3.sub(S.yc.vertex3('B'), S.yc.vertex3('C')), () => CH15.v3.sub(S.yc.vertex3('H'), S.yc.vertex3('C')), { size: 0.55 });
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, ytFrame(sp), q.inset(), 0.8));
    await ctx.play(S.CH.show({ runTime: 0.8 }));
    await ctx.play(S.CHlen.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([S.triBCH.show({ runTime: 0.6 }), S.rC2.show({ runTime: 0.4 })]));
    await ctx.play(q.add(`${BHt}^2 = 5^2 + (${CHt})^2`, { id: 'bh' }).anim);
    await ctx.play(q.replace('bh', `${BHt}^2 = 25 + 50 = 75`, { runTime: 1.3 }));
  });

  beat('your-turn-root', {
    learn: 'BH is a length, so $\\mathrm{BH} = \\sqrt{75} = \\sqrt{25}\\cdot\\sqrt{3} = 5\\sqrt{3}$, about 8.66. 5√2 was only a face’s diagonal, shorter.',
    teach: 'BH = √75 = 5√3, longer than CH.',
    ask: 'How long is BH, and why is the tempting 5√2 wrong?',
    answer: 'BH = √75 = √25 · √3 = 5√3, about 8.66. 5√2 is only CH, a diagonal of one face; BH is the hypotenuse of right △BCH, which has CH as a leg, so BH is longer.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('bh', `${BHt} = \\sqrt{75} = 5\\sqrt{3}`, { runTime: 1.3 }));
    await ctx.play(Indicate(S.BH.mob, { runTime: 1.2 }));
  });

  // ================================================================== the closet again (hook resolved)
  // the 2, 3 and 6 in the colors of the closet's edges, as in the line on screen (the exponents stay white)
  const CLOSET_ROOT = `\\sqrt{${col(K.pink, '2')}^2 + ${col(K.lav, '3')}^2 + ${col(K.gold, '6')}^2}`;
  const RESOLVE_SAY = {
    yes: `You said yes. Try the closet’s own diagonal, corner to opposite corner. The Box Diagonal Theorem gives $${CLOSET_ROOT}$ feet.`,
    no: `Try the closet’s own diagonal, from a bottom corner to the opposite top corner. The Box Diagonal Theorem gives $${CLOSET_ROOT}$ feet.`,
  };
  beat('resolve', {
    learn: RESOLVE_SAY.no,
    teach: 'Try the closet’s own diagonal.',
    ask: 'Back to the skis: which line through the closet is the longest, and how long is it?',
    answer: 'The closet’s own diagonal, from a bottom front corner to the opposite top back corner: by the Box Diagonal Theorem it is √(2² + 3² + 6²) feet.',
  }, async (ctx) => {
    await wipe(ctx);
    const g = S.skisGuess;
    ctx.say(g === 'yes' ? RESOLVE_SAY.yes : RESOLVE_SAY.no, 'Try the closet’s own diagonal.');
    const sp = closetWorld(ctx);
    S.ski.a = FIG.SKI_AT.wall[0].slice(); S.ski.b = FIG.SKI_AT.wall[1].slice(); S.ski.cut = true;
    const w = (S.opts = options(ctx, SKIS_OPTS));
    w.setDraft(g); w.lock();
    const q = (S.eq = eqsOf(ctx));
    camNow(ctx, closetBox(sp), ins(q.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.closet.show({ runTime: 1 }), w.show()]));
    await ctx.play(AnimGroup([S.skiSeg.show({ runTime: 0.6 }), S.skiOver.show({ runTime: 0.6 })]));
    // the closet's edges in their colors: 3 ft its length, 2 ft its width, 6 ft its height
    S.cL = sp.seg([2, 0, 0], [2, 3, 0], { color: K.lav, width: 3.5 });
    S.cW = sp.seg([0, 0, 0], [2, 0, 0], { color: K.pink, width: 3.5 });
    S.cH = sp.seg([2, 0, 0], [2, 0, 6], { color: K.gold, width: 3.5 });
    S.dimL.set({ color: K.lav }); S.dimW.set({ color: K.pink }); S.dimH.set({ color: K.gold });
    await ctx.play(AnimGroup([S.cL.show({ runTime: 0.5 }), S.cW.show({ runTime: 0.5 }), S.cH.show({ runTime: 0.5 }), ...[S.dimW, S.dimL, S.dimH].map((d) => d.show({ runTime: 0.5 }))]));
    S.room = sp.seg([0, 0, 0], [2, 3, 6], { color: K.peri, width: 2.5 });
    await ctx.play(S.room.show({ runTime: 1 }));
    await ctx.play(q.add(`${Lx} = \\sqrt{\\phantom{0}}`, { id: 'c' }).anim);
    const fill = `${Lx} = \\sqrt{${col(K.pink, '2')}^2 + ${col(K.lav, '3')}^2 + ${col(K.gold, '6')}^2}`;
    await ctx.play(q.replace('c', fill, { extra: [S.dimW.label, S.dimL.label, S.dimH.label], runTime: 1.4 }));
  });

  beat('resolve-fit', {
    learn: '$\\sqrt{4 + 9 + 36} = \\sqrt{49} = 7$ feet, and the skis are 6 feet 10 inches. Corner to corner through the middle, they fit with 2 inches to spare.',
    teach: '7 ft > 6 ft 10 in: the skis fit.',
    ask: 'Do the skis fit along the closet’s diagonal?',
    answer: 'Yes: √(4 + 9 + 36) = √49 = 7 feet, longer than the skis’ 6 feet 10 inches, with 2 inches to spare.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq, w = S.opts;
    await ctx.play(q.replace('c', `${Lx} = \\sqrt{49} = 7`, { runTime: 1.3 }));
    S.ski.cut = false;
    ctx.scene.requestRender();
    await ctx.play(skiTo(ctx, 'diag', 1.6));
    S.spare = word(sp, [2, 3, 6], '2 in to spare', { size: 14, dx: ctx.narrow ? 0 : 52, dy: ctx.narrow ? -18 : -8 });
    await ctx.play(FadeIn(S.spare, { runTime: 0.5 }));
    await ctx.play(w.reveal('yes'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A polyhedron has flat polygon faces. A rectangular solid has six, all rectangles.',
    'A diagonal of the solid joins opposite vertices. There are four, all equal.',
    `Box Diagonal Theorem: the diagonal is $\\sqrt{${Ll}^2 + ${Lw}^2 + ${Lh}^2}$. A cube’s is $e\\sqrt{3}$.`,
  ];
  beat('takeaway', {
    learn: 'Keep these: the parts of a rectangular solid, its four equal diagonals, and their length, found with the Pythagorean Theorem twice.',
    teach: 'Takeaway: parts and diagonals.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A polyhedron has flat polygon faces; a rectangular solid has six rectangles. A diagonal joins opposite vertices; there are four, all equal. Their length is √(l² + w² + h²); a cube’s is e√3.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const noteText = (ctx) => (ctx.narrow ? 'Standing in for a photograph of the Devils Postpile' : 'A drawing standing in for a photograph of the Devils Postpile, California');
  beat('teaser', {
    learn: 'Next: in the Sierra Nevada stand columns of rock, some 60 feet tall, most with six sides. What kind of solid is each one?',
    teach: 'Next: Prisms.',
    ask: 'What kind of solid is each six-sided column of rock?',
    answer: 'The next lesson names it: a prism.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 14 });
    const cols = FIG.COLUMNS.map((c) => sp.prism(CH15.ngon(6, c.r, 90, c.c), [0, 0, c.h], { hidden: 'hide' }));
    const pts = FIG.COLUMNS.flatMap((c) => [[c.c[0] - c.r, c.c[1], 0], [c.c[0] + c.r, c.c[1], 0], [c.c[0], c.c[1], c.h]]);
    camNow(ctx, boxOf(sp, pts, 0.8), topIns(ctx));
    S.note = T(noteText(ctx), topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
    await ctx.play(LaggedStart(cols.map((c) => c.show({ runTime: 1 })), { lagRatio: 0.4 }));
    await ctx.play(FadeIn(S.note, { runTime: 0.6 }));
  });

  root.LESSON = {
    title: 'Rectangular Solids', beats,
    tint: [['l', K.lav, 'tex'], ['w', K.pink, 'tex'], ['h', K.gold, 'tex'], ['y', K.teal, 'tex'], ['x', K.peri, 'tex'],
      ['AC', K.teal], ['AG', K.peri], ['BH', K.peri]],
  };
})(window);
