// "Similar Solids": the opening quote, then the beats, written for someone meeting similar solids for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (gulliver) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal the ratio k of corresponding dimensions (and a bone's cross section); pink volume V (copies of box A,
// food); violet surface area (faces, cloth); lavender a radius r; gold a height h. Edges, points and names white; the ground and
// hidden edges gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { FadeIn, FadeOut, LaggedStart, AnimGroup } = E;
  const FIG = root.FIG, K = FIG.K, v3 = CH15.v3;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => E.Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  // on a phone the Back and Continue zones sit at the sides of the stage: keep side labels clear of them
  const navIns = (ctx, extra) => ins(extra, ctx.narrow ? { left: Math.round(40 * ctx.uiScale), right: Math.round(40 * ctx.uiScale) } : {});
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    if (S.sp) { S.sp.destroy(); S.sp = null; }
    S.eq = null; S.opts = null; S.card = null; S.ro = null; S.step = null;
  }
  const newSpace = (ctx, o = {}) => { if (S.sp) S.sp.destroy(); S.sp = CH15.space(ctx.scene, o); return S.sp; };
  const P3 = (p) => (typeof p === 'function' ? p() : p);
  // the box of some 3D points as a view projects them (the space's own view unless another is given)
  const boxOf = (sp, pts, p = 0.5, view) => {
    const v = view || sp.view();
    const q = pts.map((x) => v.project(P3(x)));
    return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
  };
  const viewAs = (sp, o) => { const v = sp.view(); return CH15.view({ yaw: o.yaw, pitch: o.pitch, scale: v.scale, at: v.at }); };
  const corners = (c, d) => [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => [c[0] + i * d[0], c[1] + j * d[1], c[2] + k * d[2]])));
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const cK = col(K.teal, 'k'), cV = col(K.pink, 'V');
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  // a gray counter just above the caption band (or above a stepper), and lines at the top of the stage
  const counterAt = (ctx, above = 0) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale - above];
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 24 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 24 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  // a gray line at the top of the stage, its font made smaller until it fits the stage's width
  const noteAt = (ctx, s, k = 0, color = K.muted) => {
    const u = ctx.uiScale, room = ctx.size.w - 16 * u;
    let size = ctx.narrow ? 12 : 14;
    while (size > 9 && W.measure(s, { size: size * u }).w > room) size -= 0.5;
    return T(s, topAt(ctx, k), { size, color });
  };
  // a dark halo around a label's text, so an edge or a fill behind it does not cross it
  const halo = (lab) => {
    const L = lab.label, set = (el) => { el.style.textShadow = '0 0 5px #000, 0 0 3px #000, 0 0 1px #000'; return el; };
    if (L.el) set(L.el);
    const make = L.createEl.bind(L);
    L.createEl = () => set(make());
    return lab;
  };
  const lab2 = (tex, at, color = K.text, size = 20) => new E.Label(tex, { at, size, color, z: 12 });
  const FACES = ['bottom', 'top', 'front', 'back', 'left', 'right'];
  // every face of a box filled with one color (null clears them)
  const paintBox = (ph, color, opacity = 0.25, runTime = 0.6) => AnimGroup(FACES.map((f) => ph.fillFace(f, color, { opacity, runTime })));
  // a value that eases from its current number to `to` (S[key]), redrawing as it goes
  const ease = (ctx, key, to, runTime = 1) => {
    let a0 = null;
    const an = new E.Anim({ runTime }, {
      begin: () => { a0 = S[key]; },
      update: (t) => { S[key] = a0 + (to - a0) * t; ctx.scene.requestRender(); },
      finish: () => { S[key] = to; ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  };
  const lerp3 = (a, b, t) => v3.lerp(a, b, t);

  // ================================================================== Gulliver and a Lilliputian (the hook)
  const GL = FIG.GUL;
  const GROUND = { a: [-2.4, 4.2], b: [-1.2, 1.2] };
  const gulPts = () => [...corners([GROUND.a[0], GROUND.b[0], 0], [GROUND.a[1] - GROUND.a[0], GROUND.b[1] - GROUND.b[0], 0]), [0, 0, GL.H + 0.2], [-1.9, 0, GL.H + 0.2]];
  const gulBox = (sp) => boxOf(sp, gulPts(), 0.3);
  const STAND_IN = 'Plain block figures: Gulliver and a Lilliputian';
  // the ground, the two block figures and the gold heights: twelve Lilliputian heights stacked beside Gulliver
  function gulWorld(ctx) {
    const sp = newSpace(ctx, { yaw: 0, pitch: 12 });
    S.ground = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: GROUND.a, b: GROUND.b }, { fillOpacity: 0.06 });
    S.gul = GL.blocks(GL.x, GL.H).map(([c, d]) => sp.box(c, d, { hidden: 'hide' }));
    S.lil = GL.blocks(GL.lx, GL.H / GL.k).map(([c, d]) => sp.box(c, d, { hidden: 'hide', width: 1.2 }));
    const step = GL.H / GL.k, hx = -1.6;
    S.stack = [...Array(GL.k).keys()].map((i) => sp.seg([hx, 0, i * step + 0.05], [hx, 0, (i + 1) * step - 0.05], { color: K.gold, width: 3 }));
    S.lilH = sp.seg([GL.lx + 0.25, 0, 0.03], [GL.lx + 0.25, 0, step - 0.03], { color: K.gold, width: 3 });
    S.stackLab = halo(sp.label([hx, 0, GL.H / 2], '12', { color: K.text, size: 19, dir: 180, gap: 10 }));
    return sp;
  }
  const gulShow = (runTime = 1) => E.Succession([
    S.ground.show({ runTime: 0.4 }),
    LaggedStart(S.gul.map((b) => b.show({ runTime })), { lagRatio: 0.25 }),
    AnimGroup(S.lil.map((b) => b.show({ runTime: 0.5 }))),
  ]);
  const gulPlace = () => { S.ground.place(); for (const b of [...S.gul, ...S.lil]) b.place(); };

  beat('gulliver', {
    learn: 'In *Gulliver’s Travels*, Gulliver lands in Lilliput. Its people, Lilliputians, are under six inches tall; he is 12 times as tall.',
    teach: 'Gulliver, 12 times as tall as a Lilliputian.',
    ask: 'In the story, how does Gulliver’s height compare with a Lilliputian’s?',
    answer: 'He is 12 times as tall: twelve Lilliputian heights stacked up reach his height. (The Lilliputians are under six inches tall.)',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = gulWorld(ctx);
    S.note = noteAt(ctx, STAND_IN);
    camNow(ctx, gulBox(sp), topIns(ctx, 1));
    await ctx.play(AnimGroup([gulShow(0.8), FadeIn(S.note, { runTime: 0.5 })]));
    await ctx.play(S.lilH.show({ runTime: 0.4 }));
    await ctx.play(LaggedStart(S.stack.map((s) => s.show({ runTime: 0.25 })), { lagRatio: 0.5 }));
    await ctx.play(S.stackLab.show({ runTime: 0.4 }));
  });

  const FOOD_OPTS = [{ id: 'f12', text: '12 Lilliputians' }, { id: 'f144', text: '144 Lilliputians' }, { id: 'f1728', text: '1,728 Lilliputians' }];
  beat('food-q', {
    learn: 'Lilliput’s emperor ordered food for Gulliver. Enough to feed how many Lilliputians? Tap 12, 144 or 1,728 below.',
    teach: 'Tap 12, 144 or 1,728 Lilliputians below.',
    ask: 'Gulliver is 12 times as tall as a Lilliputian. The emperor gave him enough food for how many Lilliputians: 12, 144 or 1,728?',
    answer: 'Held until the end: 1,728 = 12³. His mathematicians reasoned that a body of the same shape, 12 times as tall, holds 12³ = 1,728 times as much.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FOOD_OPTS));
    await ctx.play(cam(ctx, gulBox(S.sp), ins(topIns(ctx, 1), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.foodGuess = await ctx.ask(w, { default: 'f1728' });
    ctx.say('Your guess is saved; we’ll come back to it at the end. The emperor’s mathematicians worked it out from the shape of the bodies.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([w.hide(), cam(ctx, gulBox(S.sp), topIns(ctx, 1), 1)]));
    S.opts = null;
    // the clue they used: twelve Lilliputian heights make one Gulliver
    await ctx.play(E.Indicate(S.stackLab.label, { scale: 1.25, runTime: 1.2 }));
  });

  // ================================================================== the same shape: spheres yes, cylinders not always
  const SP2 = FIG.SPH;
  const sphPts = () => [SP2.c1, SP2.c2].flatMap((c, i) => { const r = i ? SP2.r2 : SP2.r1; return [[c[0] - r, c[1], c[2]], [c[0] + r, c[1], c[2]], [c[0], c[1], c[2] - r], [c[0], c[1], c[2] + r]]; });
  beat('same-shape', {
    learn: 'Grown, the small sphere fits the big one exactly. Solids of the same shape, of any size, are called similar, like similar polygons.',
    teach: 'Same shape, any size: similar solids.',
    ask: 'When are two solids similar? Why are two spheres similar?',
    answer: 'Solids are similar when they have the same shape, whatever their sizes, as similar polygons do. Any sphere enlarged or shrunk fits any other sphere exactly, so all spheres are similar.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.s1 = sp.sphere({ c: SP2.c1, r: SP2.r1 });
    S.s2 = sp.sphere({ c: SP2.c2, r: SP2.r2 });
    camNow(ctx, boxOf(sp, sphPts(), 0.6));
    await ctx.play(AnimGroup([S.s1.show({ runTime: 0.9 }), S.s2.show({ runTime: 0.9 })]));
    // a light copy of the small sphere slides over and grows onto the big one
    S.g = { c: SP2.c1.slice(), r: SP2.r1 };
    const ghost = (S.ghost = sp.sphere({ c: () => S.g.c, r: () => S.g.r, color: K.light, equator: false }));
    ghost.place();
    const grow = new E.Anim({ runTime: 1.6 }, {
      update: (t) => { S.g.c = lerp3(SP2.c1, SP2.c2, t); S.g.r = SP2.r1 + (SP2.r2 - SP2.r1) * t; ctx.scene.requestRender(); },
      finish: () => { S.g.c = SP2.c2.slice(); S.g.r = SP2.r2; ctx.scene.requestRender(); },
    });
    grow.scene = ctx.scene;
    await ctx.play(grow);
    await ctx.play(S.s2.flash());
  });

  const CY = FIG.CYL;
  const cylPts = () => [...corners([CY.thin.c[0] - CY.thin.r, -CY.thin.r, 0], [2 * CY.thin.r, 2 * CY.thin.r, CY.thin.h]),
    ...corners([CY.wide.c[0] - CY.wide.r, -CY.wide.r, 0], [2 * CY.wide.r, 2 * CY.wide.r, CY.wide.h])];
  const CYL_OPTS = [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No, not always' }];
  const CYL_SAY = {
    no: 'Right. Shrink the wide one to the thin one’s radius and it is far too short: these two don’t have the same shape.',
    yes: 'Shrink the wide one to the thin one’s radius and it is far too short. These two don’t have the same shape, so not all are similar.',
  };
  beat('cyl-q', {
    learn: 'A sphere has only its radius to set, so any two are similar. Are any two cylinders similar, like these two? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'A sphere has only its radius to set, so any two spheres are similar. Are any two cylinders similar?',
    answer: 'No. Shrink the wide cylinder (radius 2, height 1.5) to the thin one’s radius 0.8 and its height becomes 0.6, far shorter than the thin one’s 4: different shapes.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const sp = newSpace(ctx);
    S.thin = sp.cylinder({ c: CY.thin.c, r: CY.thin.r, h: CY.thin.h });
    S.wide = sp.cylinder({ c: CY.wide.c, r: CY.wide.r, h: CY.wide.h });
    const w = (S.opts = options(ctx, CYL_OPTS));
    camNow(ctx, boxOf(sp, cylPts(), 0.5), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([S.thin.show({ runTime: 0.9 }), S.wide.show({ runTime: 0.9 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(CYL_SAY[g] || CYL_SAY.no, 'Not all cylinders are similar.');
    await ctx.play(w.reveal('no'));
    // a light copy of the wide cylinder shrinks by one ratio until its radius is the thin one's, between the two
    S.cg = { c: CY.wide.c.slice(), k: 1 };
    const copy = (S.cCopy = sp.cylinder({ c: () => S.cg.c, r: () => CY.wide.r * S.cg.k, h: () => CY.wide.h * S.cg.k, color: K.light }));
    copy.place();
    const shrink = new E.Anim({ runTime: 1.6 }, {
      update: (t) => { S.cg.c = lerp3(CY.wide.c, CY.to, t); S.cg.k = 1 + (CY.k - 1) * t; ctx.scene.requestRender(); },
      finish: () => { S.cg.c = CY.to.slice(); S.cg.k = CY.k; ctx.scene.requestRender(); },
    });
    shrink.scene = ctx.scene;
    await ctx.play(shrink);
    await ctx.play(AnimGroup([S.thin.flash(), copy.flash()]));
  });

  // ================================================================== boxes A and B: every dimension times k
  const BX = FIG.BOX;
  const fmt = (x) => CH10.num(x, { dp: 2 });
  const boxPts = (shift = 0) => [...corners(BX.a, BX.A), ...corners([BX.b[0] + shift, BX.b[1], BX.b[2]], BX.B)];
  const boxesBox = (sp, shift = 0) => boxOf(sp, boxPts(shift), 0.9);
  // the middle of the top face's back edge (largest y), so a name above it clears the box
  const topMid = (ph) => () => { const t = [4, 5, 6, 7].map((i) => ph.vertex3(i)).sort((p, q) => q[1] - p[1]); return v3.mid(t[0], t[1]); };
  // the two boxes, their names, and their dimensions as labels that can change (numbers, then letters)
  function boxesOf(sp, o = {}) {
    S.aBox = sp.box(BX.a, BX.A, o);
    S.bBox = sp.box(BX.b, BX.B, o);
    S.aName = halo(sp.label(topMid(S.aBox), 'A', { color: K.text, size: 20, dir: 90, gap: 12 }));
    S.bName = halo(sp.label(topMid(S.bBox), 'B', { color: K.text, size: 20, dir: 90, gap: 12 }));
    // explicit sides: 'auto' measures from the centroid of the whole space, which puts the small box's labels inside it.
    // The heights sit on the outer edges (A's left, B's right), so no label stands in the gap between the boxes.
    const dims = (ph, d, left) => [
      sp.dim(() => ph.vertex3(0), () => ph.vertex3(1), fmt(d[0])),
      sp.dim(() => ph.vertex3(1), () => ph.vertex3(2), fmt(d[1]), { side: -1 }),
      left ? sp.dim(() => ph.vertex3(0), () => ph.vertex3(4), fmt(d[2]), { side: 1 }) : sp.dim(() => ph.vertex3(2), () => ph.vertex3(6), fmt(d[2]), { side: -1 }),
    ];
    S.aDims = dims(S.aBox, BX.A, true);
    S.bDims = dims(S.bBox, BX.B, false);
  }
  const boxesShow = () => E.Succession([
    AnimGroup([S.aBox.show({ runTime: 0.9 }), S.bBox.show({ runTime: 0.9 })]),
    AnimGroup([S.aName.show({ runTime: 0.4 }), S.bName.show({ runTime: 0.4 })]),
    LaggedStart([...S.aDims, ...S.bDims].map((d) => d.show({ runTime: 0.4 })), { lagRatio: 0.3 }),
  ]);
  const dimsTo = (list, texs) => list.forEach((d, i) => d.setTex(texs[i]));

  beat('similar-def', {
    learn: 'Box A is 2 by 1 by 1.5; box B is 4 by 2 by 3. For boxes, the same shape means B’s dimensions are A’s, each times the same number.',
    teach: 'Box A: 2 by 1 by 1.5. Box B: 4 by 2 by 3.',
    ask: 'What does “the same shape” mean for two boxes?',
    answer: 'Every dimension of one is the matching dimension of the other times one and the same number. Box A is 2 by 1 by 1.5 and box B is 4 by 2 by 3.',
  }, async (ctx) => {
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    boxesOf(sp);
    camNow(ctx, boxesBox(sp), navIns(ctx, {}));
    await ctx.play(boxesShow());
  });

  beat('ratio-k', {
    learn: 'Divide each of B’s dimensions by A’s corresponding (matching) one: always 2. Call this common ratio $k$. Here ${k = 2}$.',
    teach: 'One ratio for every dimension: ${k = 2}$.',
    ask: 'Divide each of box B’s dimensions by box A’s matching one. What do you get each time?',
    answer: '4 ÷ 2 = 2 ÷ 1 = 3 ÷ 1.5 = 2. Every pair of corresponding dimensions has the same ratio, called k; here k = 2.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boxesBox(sp), navIns(ctx, q.inset()), 0.7));
    for (let i = 0; i < 3; i++) await ctx.play(AnimGroup([S.aDims[i].flash(), S.bDims[i].flash()]));
    await ctx.play(q.add(`\\tfrac{4}{2} = \\tfrac{2}{1} = \\tfrac{3}{1.5} = ${col(K.teal, '2')}`, { id: 'r' }).anim);
    await ctx.play(q.add(`${cK} = 2`, { id: 'k' }).anim);
  });

  beat('faces-sim', {
    learn: 'So each face of B is A’s corresponding face with both sides doubled: corresponding faces of similar boxes are similar rectangles.',
    teach: 'Corresponding faces are similar.',
    ask: 'How do the corresponding faces of two similar boxes compare?',
    answer: 'They are similar rectangles: each face of B has both sides k = 2 times as long as A’s matching face.',
  }, async (ctx) => {
    ctx.say();
    for (const f of ['front', 'top', 'right']) {
      await ctx.play(AnimGroup([S.aBox.fillFace(f, K.peri, { opacity: 0.35, runTime: 0.5 }), S.bBox.fillFace(f, K.peri, { opacity: 0.35, runTime: 0.5 })]));
      await ctx.play(AnimGroup([S.aBox.fillFace(f, null, { runTime: 0.4 }), S.bBox.fillFace(f, null, { runTime: 0.4 })]));
    }
  });

  // ================================================================== cones: height and radius in one ratio
  const CN = FIG.CONE;
  const coneU = [Math.cos(30 * FIG.RAD), Math.sin(30 * FIG.RAD), 0]; // the floor direction the default view shows straight to the right
  const backU = [-Math.sin(30 * FIG.RAD), Math.cos(30 * FIG.RAD), 0]; // the floor direction straight away from the viewer
  const conePts = () => CN.list.flatMap((c) => [[c.x - c.r, 0, 0], [c.x + c.r, 0, 0], [c.x, -c.r, 0], [c.x, c.r, 0], [c.x, 0, c.h]]);
  function coneOf(sp, i, o = {}) {
    const c = CN.list[i], base = [c.x, 0, 0], color = o.color || K.text;
    const g = {};
    g.cone = sp.cone({ c: base, r: c.r, apex: [c.x, 0, c.h], color });
    g.r = sp.seg(base, v3.add(base, v3.scale(coneU, c.r)), { color: o.color || K.lav, width: 2.5 });
    // the radius label below the front of the base, the height label left of the cone's outline, so neither crosses an edge
    g.rLab = halo(sp.label(v3.add(base, v3.scale(coneU, c.r / 2)), fmt(c.r), { color: o.color || K.lav, size: 18, dir: -90, gap: 14 }));
    g.h = sp.seg(base, [c.x, 0, c.h], { color: o.color || K.gold, width: 2.5 });
    g.hLab = halo(sp.label(v3.add([c.x, 0, c.h * 0.45], v3.scale(coneU, -c.r * 0.6)), fmt(c.h), { color: o.color || K.gold, size: 18, dir: 180, gap: 8 }));
    g.show = () => E.Succession([g.cone.show({ runTime: 0.8 }), AnimGroup([g.r.show({ runTime: 0.5 }), g.rLab.show({ runTime: 0.4 }), g.h.show({ runTime: 0.5 }), g.hLab.show({ runTime: 0.4 })])]);
    return g;
  }
  beat('cones-sim', {
    learn: 'Right cones, like right cylinders, are similar when height and radius share one ratio: ${' + col(K.gold, '3 \\div 2') + ' = ' + col(K.lav, '1.5 \\div 1') + '}$. So here ${k = 1.5}$.',
    teach: 'Similar cones: $h$ and $r$ share one ratio $k$.',
    ask: 'When are two right cones (or two right cylinders) similar?',
    answer: 'When their heights have the same ratio as their radii. Cones with (r, h) = (1, 2) and (1.5, 3): 3 ÷ 2 = 1.5 ÷ 1 = 1.5, so they are similar with k = 1.5.',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.tint([['r', K.lav, 'tex'], ['h', K.gold, 'tex']]);
    ctx.say();
    const sp = newSpace(ctx);
    S.cones = [coneOf(sp, 0), coneOf(sp, 1)];
    const q = (S.eq = eqsOf(ctx));
    camNow(ctx, boxOf(sp, conePts(), 0.6), q.inset());
    await ctx.play(S.cones[0].show());
    await ctx.play(S.cones[1].show());
    await ctx.play(q.add(`${col(K.gold, '\\tfrac{3}{2}')} = ${col(K.lav, '\\tfrac{1.5}{1}')} = ${cK} = 1.5`, { id: 'c' }).anim);
  });

  beat('cones-not', {
    learn: 'This gray cone has the big one’s radius but the small one’s height. Its ratios to the small cone, 1.5 and 1, differ: not similar.',
    teach: 'Different ratios: not similar.',
    ask: 'A third cone has radius 1.5 and height 2. Is it similar to the cone with radius 1 and height 2?',
    answer: 'No: its radius is 1.5 times the small cone’s but its height only 1 times. The ratios differ, so the shapes differ. (It isn’t similar to the cone 1.5 by 3 either.)',
  }, async (ctx) => {
    ctx.say();
    const g = (S.cone3 = coneOf(S.sp, 2, { color: K.muted }));
    await ctx.play(g.show());
    await ctx.play(S.eq.add(`${col(K.gold, '\\tfrac{2}{2} = 1')} \\ne ${col(K.lav, '\\tfrac{1.5}{1}')}`, { id: 'n' }).anim);
  });

  // ================================================================== volumes: copies of A inside B
  beat('double-need', {
    learn: 'Similar solids, different sizes: how do their volumes compare? Start simply, with boxes A and B, where ${k = 2}$.',
    teach: 'Goal: compare the volumes.',
    ask: 'Box B is similar to box A with k = 2. What do we want to find out about them?',
    answer: 'How their volumes compare: how many times A’s volume B’s volume is.',
  }, async (ctx) => {
    ctx.tint([['r', null], ['h', null]]);
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    boxesOf(sp);
    S.kLab = noteAt(ctx, 'k = 2', 0, K.teal);
    camNow(ctx, boxesBox(sp), navIns(ctx, topIns(ctx, 1)));
    await ctx.play(AnimGroup([boxesShow(), FadeIn(S.kLab, { runTime: 0.5 })]));
    S.vq = halo(sp.label(() => v3.mid(S.bBox.vertex3(0), S.bBox.vertex3(1)), `${cV} = \\,?`, { color: K.muted, size: 22, dir: -90, gap: 34 }));
    await ctx.play(S.vq.show({ runTime: 0.5 }));
  });

  const COPY_OPTS = [{ id: 'c2', text: '2 copies' }, { id: 'c4', text: '4 copies' }, { id: 'c8', text: '8 copies' }];
  const COPY_SAY = {
    c8: 'Yes, 8: two copies along B’s length, two across its width, and two layers up.',
    c2: 'Twice as long fits 2 copies along, but B is also twice as wide and twice as tall: ${2 \\cdot 2 \\cdot 2 = 8}$.',
    c4: '4 copies cover B’s floor, two by two, but B is twice as tall too: two layers of 4 make 8.',
  };
  beat('double-q', {
    learn: 'A pink copy of box A slides into B’s corner. How many copies of A fill box B exactly? Tap 2, 4 or 8 copies below.',
    teach: 'Tap 2, 4 or 8 copies below.',
    ask: 'How many copies of box A fit exactly inside box B, whose dimensions are twice A’s?',
    answer: '8: two along the length, two across the width, two layers up, 2 · 2 · 2 = 8. (2 counts only the length; 4 only the floor.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.copy = sp.box(BX.a, BX.A, { fill: K.pink, fillOpacity: 0.35, color: K.pink, hidden: 'hide' });
    const w = (S.opts = options(ctx, COPY_OPTS));
    await ctx.play(AnimGroup([S.vq.hide({ runTime: 0.4 }), cam(ctx, boxesBox(sp), navIns(ctx, ins(topIns(ctx, 1), { bottom: w.inset().bottom })), 0.6)]));
    await ctx.play(S.copy.show({ runTime: 0.6 }));
    await ctx.play(S.copy.moveBy(v3.sub(BX.b, BX.a), { runTime: 1.2 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c8' });
    ctx.say(COPY_SAY[g] || COPY_SAY.c8, '${2 \\cdot 2 \\cdot 2 = 8}$ copies.');
    await ctx.play(w.reveal('c8'));
    // B fills with copies of A, one at a time
    S.cubes = sp.cubes({ origin: BX.b, cell: BX.A, n: [2, 2, 2], gridOpacity: 0.45 });
    await ctx.play(AnimGroup([S.copy.hide({ runTime: 0.4 }), S.cubes.fill({ by: 'cell', runTime: 2.4 })]));
  });

  const L3 = ['l', 'w', 'h'], L3B = ['2l', '2w', '2h'];
  beat('double', {
    learn: 'Name A’s dimensions $l$, $w$, $h$; then B’s are $2l$, $2w$, $2h$. By the Box Volume Postulate, A’s volume is ${V = lwh}$.',
    teach: 'Box Volume Postulate: ${V = lwh}$.',
    ask: 'Box A is l by w by h. What are box B’s dimensions, and what is A’s volume?',
    answer: 'B is 2l by 2w by 2h. By the Box Volume Postulate, A’s volume is V = lwh.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    dimsTo(S.aDims, L3); dimsTo(S.bDims, L3B);
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([fadeOf(S.kLab, 0.3), cam(ctx, boxesBox(sp), navIns(ctx, q.inset()), 0.7)]));
    await ctx.play(LaggedStart([...S.aDims, ...S.bDims].map((d) => E.Indicate(d.label, { scale: 1.25, runTime: 0.6 })), { lagRatio: 0.2 }));
    await ctx.play(q.add(`\\text{A: } ${cV} = lwh`, { id: 'a' }).anim);
  });

  beat('double-b', {
    learn: 'B’s volume is ${(2l)(2w)(2h)}$. The three 2’s multiply to 8 in front: ${8lwh}$, 8 times A’s volume, and 8 is ${2^3}$.',
    teach: '${2^3 = 8}$ times the volume.',
    ask: 'Box B is 2l by 2w by 2h. How does its volume compare with A’s, lwh?',
    answer: 'B’s volume is (2l)(2w)(2h) = 8lwh, 8 = 2³ times A’s.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.add(`\\text{B: } ${cV} = (2l)(2w)(2h)`, { id: 'b' }).anim);
    // the three 2's gather into one 8 in front
    await ctx.play(q.replace('b', `\\text{B: } ${cV} = 8lwh`, { runTime: 1.3 }));
    await ctx.play(q.note('8 = 2^3', { id: 'n', near: 'b' }).anim);
  });

  // ================================================================== grow: k = 1 to 4
  const GW = FIG.GROW;
  const growPts = () => [...corners(BX.a, BX.A), ...corners(GW.at, GW.dims(4))];
  const growBox = (sp) => boxOf(sp, growPts(), 0.6);
  const kText = (s) => `k = 3: ${s.k3 ? 'seen' : 'not yet'}  ·  k = 4: ${s.k4 ? 'seen' : 'not yet'}`;
  const stepAbove = (ctx) => (S.step ? ctx.size.h - ctx.insets.bottom - S.step.rect().y + 6 * ctx.uiScale : 0);
  beat('grow', {
    learn: 'The arrows below set $k$. Tap the right arrow to make B 3, then 4 times as long, wide and tall as A, and count the copies of A.',
    teach: 'Tap the right arrow below the picture.',
    ask: 'Box B is box A with every dimension multiplied by k. How many copies of A fill it for k = 1, 2, 3 and 4?',
    answer: '1, 8, 27 and 64: k layers, each k rows of k copies, so k · k · k = k³ copies, and k³ times A’s volume.',
  }, async (ctx) => {
    ctx.tint([['copies of A', K.pink, 'text']]);
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    // B's own outline and labels leave: the filled box of copies stands in for it
    await ctx.play(fadeOf([S.bBox.mobs, S.bName.mobs, ...S.aDims.map((d) => d.mobs), ...S.bDims.map((d) => d.mobs)], 0.4));
    S.k = GW.start;
    const copiesTex = () => `${S.k} \\cdot ${S.k} \\cdot ${S.k} = ${GW.copies(S.k)}`;
    S.ro = CH10.readout(ctx.scene, [
      { id: 'k', tex: cK, value: () => String(S.k) },
      { id: 'c', tex: col(K.pink, '\\text{copies of A}'), value: copiesTex },
    ], { place: 'top', size: n ? 15 : 18 });
    const st = (S.step = CH15.stepper(ctx.scene, { id: 'k', values: GW.values, start: GW.start, label: 'k' }));
    S.counter = T(kText(ctx.store), counterAt(ctx, stepAbove(ctx)), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(cam(ctx, growBox(sp), ins(S.ro.inset(), { bottom: st.inset().bottom + Math.round(22 * ctx.uiScale) }), 0.8));
    const apply = (k) => { S.k = k; S.cubes.setN([k, k, k]); S.cubes.setFilled(GW.copies(k)); ctx.scene.requestRender(); };
    const done = () => !!(ctx.store.k3 && ctx.store.k4);
    const DONE_SAY = ['With ${k = 3}$, B holds 27 copies of A; with ${k = 4}$, 64. Always ${k^3}$, so B has ${k^3}$ times A’s volume.', '${k^3}$ copies of A.'];
    if (ctx.rebuilding) {
      st.place(); st.setDraft(4); st.lock();
      apply(4);
      S.counter.setContent(kText({ k3: true, k4: true }));
      S.ro.show().finish();
      ctx.say(...DONE_SAY);
      return;
    }
    await ctx.play(AnimGroup([S.ro.show(), st.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    st.on((e) => {
      apply(e.value);
      if (e.value === 3) ctx.store.k3 = true;
      if (e.value === 4) ctx.store.k4 = true;
      S.counter.setContent(kText(ctx.store));
      if (done()) sayNow(ctx, ...DONE_SAY);
      ctx.poke();
    });
    await ctx.explore({ done });
    st.lock();
    await moveOn(ctx);
  });

  const VOL_TEXT = `If $${cK}$ is the ratio of two corresponding dimensions of two similar solids, then their volumes are in the ratio $${cK}^3$.`;
  beat('vol-thm', {
    learn: 'The same holds for all similar solids: their volumes are in the ratio ${k^3}$. This is the Similar Solids Volume Theorem.',
    teach: 'Similar Solids Volume Theorem: ratio ${k^3}$.',
    ask: 'What does the Similar Solids Volume Theorem say?',
    answer: 'If k is the ratio of two corresponding dimensions of two similar solids, their volumes are in the ratio k³, the cube of k.',
  }, async (ctx) => {
    ctx.tint([['copies of A', null]]);
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.step.hide(), fadeOf(S.counter, 0.4), S.ro.hide()]));
    S.step = null; S.ro = null;
    const c = (S.card = cardOf(ctx, 'Similar Solids Volume Theorem', VOL_TEXT));
    await ctx.play(cam(ctx, growBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== surface areas: the tailors, and the nets
  const AREA_TINT = [['surface area', K.peri, 'text'], ['surface areas', K.peri, 'text']];
  beat('suit-need', {
    learn: 'The emperor’s tailors also made Gulliver a suit. Cloth covers the outside of a body, so now compare the solids’ surface areas.',
    teach: 'Goal: compare the surface areas.',
    ask: 'Why do the tailors need to compare surface areas rather than volumes?',
    answer: 'Cloth covers the outside of a body, its surface, so the cloth needed goes with surface area.',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.tint(AREA_TINT);
    ctx.say();
    const sp = newSpace(ctx);
    boxesOf(sp);
    dimsTo(S.aDims, L3); dimsTo(S.bDims, L3B);
    S.kLab = noteAt(ctx, 'k = 2', 0, K.teal);
    camNow(ctx, boxesBox(sp), navIns(ctx, topIns(ctx, 1)));
    await ctx.play(AnimGroup([boxesShow(), FadeIn(S.kLab, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([paintBox(S.aBox, K.peri, 0.25, 0.8), paintBox(S.bBox, K.peri, 0.25, 0.8)]));
  });

  // the nets, seen from straight above: A's around its bottom at the left, B's (slid right first) at the right
  const NET_VIEW = { yaw: 0, pitch: 90 };
  const netPts = () => {
    const [l, w, h] = BX.A, [L, Wd, H] = BX.B, bx = BX.b[0] + BX.netShift;
    return [[-h, -(h + w), 0], [l + h, w + h, 0], [bx - H, -(H + Wd), 0], [bx + L + H, Wd + H, 0], [bx + L / 2, -(H + Wd) - 0.9, 0]];
  };
  // where the names A and B go once the boxes lie flat: under each net
  const netNameAt = () => { const [l, w, h] = BX.A, [L, Wd, H] = BX.B, bx = BX.b[0] + BX.netShift; return [[l / 2, -(h + w), 0], [bx + L / 2, -(H + Wd), 0]]; };
  const netsBox = (sp) => boxOf(sp, netPts(), 0.5, viewAs(sp, NET_VIEW));
  const AREA_OPTS = [{ id: 'a2', text: '2 times' }, { id: 'a4', text: '4 times' }, { id: 'a8', text: '8 times' }];
  const AREA_SAY = {
    a4: 'Yes. Each face of B is twice as long and twice as wide as A’s matching face, so it covers 4 of them.',
    a8: '8 is for volume, with three dimensions. A face has only two: twice as long and twice as wide, ${2 \\cdot 2 = 4}$ times.',
    a2: 'Each face is twice as long and also twice as wide, so it covers ${2 \\cdot 2 = 4}$ of A’s matching faces.',
  };
  beat('area-q', {
    learn: 'B’s dimensions are twice A’s. How many times A’s surface area is B’s surface area? Tap 2, 4 or 8 times below.',
    teach: 'Tap 2, 4 or 8 times below.',
    ask: 'Box B’s dimensions are twice box A’s. How many times A’s surface area is B’s?',
    answer: '4 times: each face of B is twice as long and twice as wide as A’s matching face, so it covers 2 · 2 = 4 of them. (8 is the volume ratio.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, AREA_OPTS));
    await ctx.play(cam(ctx, boxesBox(sp), navIns(ctx, ins(topIns(ctx, 1), { bottom: w.inset().bottom })), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a4' });
    ctx.say(AREA_SAY[g] || AREA_SAY.a4, '${2 \\cdot 2 = 4}$ times the surface area.');
    await ctx.play(w.reveal('a4'));
    // B slides right; both boxes open into flat nets, seen from above; each of B's faces is ruled into 4 of A's
    await ctx.play(AnimGroup([fadeOf([S.aName.mobs, S.bName.mobs, ...S.aDims.map((d) => d.mobs), ...S.bDims.map((d) => d.mobs)], 0.4),
      S.bBox.moveBy([BX.netShift, 0, 0], { runTime: 0.8 }), cam(ctx, boxesBox(sp, BX.netShift), ins(topIns(ctx, 1), { bottom: w.inset().bottom }), 0.8)]));
    S.netA = sp.net(S.aBox, { root: 'bottom', view: NET_VIEW });
    S.netB = sp.net(S.bBox, { root: 'bottom', view: NET_VIEW });
    await ctx.play(AnimGroup([S.netA.unfold({ runTime: 2.4 }), S.netB.unfold({ runTime: 2.4, turnView: false }),
      cam(ctx, netsBox(sp), ins(topIns(ctx, 1), { bottom: w.inset().bottom }), 2.4)]));
    // the names come back, under the nets
    const [pa, pb] = netNameAt();
    S.netNames = [pa, pb].map((p, i) => halo(sp.label(p, i ? 'B' : 'A', { color: K.text, size: 20, dir: -90, gap: 12 })));
    await ctx.play(AnimGroup(S.netNames.map((x) => x.show({ runTime: 0.4 }))));
    await ctx.play(AnimGroup(FACES.map((f) => S.netB.rule(f, 2, 2, { runTime: 0.8 }))));
  });

  const AREA_A = '2lw + 2wh + 2lh';
  beat('area-net', {
    learn: 'Laid flat, all six faces show at once. A’s surface area is ${2lw + 2wh + 2lh}$: two faces of each size.',
    teach: 'A’s surface area: ${2lw + 2wh + 2lh}$.',
    ask: 'Why lay the boxes flat? What is the surface area of A, which is l by w by h?',
    answer: 'Laid flat, every face shows at once. A: 2lw + 2wh + 2lh, two faces of each size.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(AnimGroup([fadeOf(S.kLab, 0.3), cam(ctx, netsBox(sp), q.inset(), 0.7)]));
    await ctx.play(q.add(`\\text{A: } ${AREA_A}`, { id: 'a' }).anim);
  });

  beat('area-b', {
    learn: 'Each of B’s faces has both sides doubled, so it has 4 times the area of its match in A: ${(2l)(2w) = 4lw}$, and so on.',
    teach: 'Each face of B: 4 times the area.',
    ask: 'What is the surface area of B, which is 2l by 2w by 2h?',
    answer: 'B: 2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h) = 2 · 4lw + 2 · 4wh + 2 · 4lh, each face 4 times as big as its match in A.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.add('\\text{B: } 2(2l)(2w) + 2(2w)(2h) + 2(2l)(2h)', { id: 'b' }).anim);
    // each (2l)(2w) gathers into 4lw
    await ctx.play(q.replace('b', '\\text{B: } 2 \\cdot 4lw + 2 \\cdot 4wh + 2 \\cdot 4lh', { runTime: 1.4 }));
  });

  beat('area-factor', {
    learn: 'By the distributive property, read backward, the 4 comes out: B’s surface area is ${4(2lw + 2wh + 2lh)}$, 4 times A’s, and 4 is ${2^2}$.',
    teach: '${2^2 = 4}$ times the surface area.',
    ask: 'How many times A’s surface area is B’s?',
    answer: '2 · 4lw + 2 · 4wh + 2 · 4lh = 4(2lw + 2wh + 2lh), 4 = 2² times A’s surface area.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('b', `\\text{B: } 4(${AREA_A})`, { runTime: 1.3 }));
    await ctx.play(q.note('4 = 2^2', { id: 'n', near: 'b' }).anim);
  });

  // ================================================================== grow again: every face of B ruled into copies of A's face
  const faceText = (s) => `k = 3: ${s.f3 ? 'seen' : 'not yet'}  ·  k = 4: ${s.f4 ? 'seen' : 'not yet'}`;
  beat('area-grow', {
    learn: 'The nets fold back into boxes. Tap the right arrow below the picture to grow B, and count A’s faces on each face of B.',
    teach: 'Tap the right arrow below the picture.',
    ask: 'Box B is box A with every dimension multiplied by k. How many copies of A’s matching face cover each face of B?',
    answer: 'k · k = k²: 4, 9 and 16 for k = 2, 3 and 4. So B’s surface area is k² times A’s.',
  }, async (ctx) => {
    ctx.tint([['A’s faces', K.peri, 'text']]);
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    if (S.netNames) { await ctx.play(fadeOf(S.netNames.map((x) => x.mobs), 0.3)); S.netNames = null; }
    // the nets fold back into boxes and B returns to its place
    const back = { yaw: -30, pitch: 20 };
    await ctx.play(AnimGroup([S.netA.fold({ runTime: 2, view: back }), S.netB.fold({ runTime: 2, turnView: false }), cam(ctx, boxesBox(sp, BX.netShift), topIns(ctx, 1), 2)]));
    ctx.scene.remove(...[...S.netA.mobs, ...S.netB.mobs].filter((m) => m.scene));
    S.aBox.place(); S.bBox.place();
    await ctx.play(S.bBox.moveBy([-BX.netShift, 0, 0], { runTime: 0.7 }));
    // B becomes a box of k by k by k cells the size of A, its faces violet and ruled
    S.k = GW.start;
    S.fcells = sp.cubes({ origin: GW.at, cell: BX.A, n: [S.k, S.k, S.k], gridOpacity: 0.55 });
    S.fbox = sp.box(GW.at, GW.dims(S.k), { fill: K.peri, fillOpacity: 0.25 });
    ctx.scene.remove(...S.bBox.mobs.filter((m) => m.scene));
    S.fcells.place(); S.fbox.place();
    const facesTex = () => `${S.k} \\cdot ${S.k} = ${GW.faces(S.k)}`;
    S.ro = CH10.readout(ctx.scene, [
      { id: 'k', tex: cK, value: () => String(S.k) },
      { id: 'f', tex: col(K.peri, '\\text{A’s faces on each face}'), value: facesTex },
    ], { place: 'top', size: n ? 15 : 18 });
    const st = (S.step = CH15.stepper(ctx.scene, { id: 'k', values: GW.values, start: GW.start, label: 'k' }));
    S.counter = T(faceText(ctx.store), counterAt(ctx, stepAbove(ctx)), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([fadeOf(S.kLab, 0.3), cam(ctx, growBox(sp), ins(S.ro.inset(), { bottom: st.inset().bottom + Math.round(22 * ctx.uiScale) }), 0.8)]));
    const apply = (k) => { S.k = k; S.fcells.setN([k, k, k]); S.fbox.setDims(GW.dims(k)); ctx.scene.requestRender(); };
    const done = () => !!(ctx.store.f3 && ctx.store.f4);
    const DONE_SAY = ['With ${k = 3}$, each face of B holds 9 of A’s faces; with ${k = 4}$, 16. Always ${k^2}$, so B has ${k^2}$ times A’s surface area.', '${k^2}$ times the surface area.'];
    if (ctx.rebuilding) {
      st.place(); st.setDraft(4); st.lock();
      apply(4);
      S.counter.setContent(faceText({ f3: true, f4: true }));
      S.ro.show().finish();
      ctx.say(...DONE_SAY);
      return;
    }
    await ctx.play(AnimGroup([S.ro.show(), st.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    st.on((e) => {
      apply(e.value);
      if (e.value === 3) ctx.store.f3 = true;
      if (e.value === 4) ctx.store.f4 = true;
      S.counter.setContent(faceText(ctx.store));
      if (done()) sayNow(ctx, ...DONE_SAY);
      ctx.poke();
    });
    await ctx.explore({ done });
    st.lock();
    await moveOn(ctx);
  });

  const AREA_TEXT = `If $${cK}$ is the ratio of two corresponding dimensions of two similar solids, then their surface areas are in the ratio $${cK}^2$.`;
  beat('area-thm', {
    learn: 'For all similar solids, the surface areas are in the ratio ${k^2}$, just as similar polygons’ areas were: the Similar Solids Area Theorem.',
    teach: 'Similar Solids Area Theorem: ratio ${k^2}$.',
    ask: 'What does the Similar Solids Area Theorem say, and what earlier result does it echo?',
    answer: 'If k is the ratio of two corresponding dimensions of two similar solids, their surface areas are in the ratio k², just as the Area Ratio Theorem says for the areas of similar polygons.',
  }, async (ctx) => {
    ctx.tint([['A’s faces', null]]);
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.step.hide(), fadeOf(S.counter, 0.4), S.ro.hide()]));
    S.step = null; S.ro = null;
    const c = (S.card = cardOf(ctx, 'Similar Solids Area Theorem', AREA_TEXT));
    await ctx.play(cam(ctx, growBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== the suit
  const CLOTH_OPTS = [{ id: 'c12', text: '12 times' }, { id: 'c144', text: '144 times' }, { id: 'c1728', text: '1,728 times' }];
  const CLOTH_SAY = {
    c144: 'Yes. Cloth covers surface area, which is multiplied by ${k^2 = 12^2 = 144}$.',
    c12: '12 compares heights. Cloth covers surface area, which is multiplied by the square: ${k^2 = 12^2 = 144}$.',
    c1728: '1,728 is ${12^3}$, for volume. Cloth covers surface area, which is multiplied by ${k^2 = 12^2 = 144}$.',
  };
  beat('suit-q', {
    learn: 'Back to the tailors, with ${k = 12}$. How many times a Lilliputian’s cloth does Gulliver’s suit take? Tap 12, 144 or 1,728 below.',
    teach: 'Tap 12, 144 or 1,728 times below.',
    ask: 'Gulliver is 12 times as tall as a Lilliputian and the same shape. How many times as much cloth does his suit take?',
    answer: '144 times: cloth covers surface area, which is multiplied by k² = 12² = 144. (12 compares heights; 1,728 = 12³ is for volume.)',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.say();
    const sp = gulWorld(ctx);
    S.kLab = noteAt(ctx, 'k = 12', 0, K.teal);
    const w = (S.opts = options(ctx, CLOTH_OPTS));
    camNow(ctx, gulBox(sp), ins(topIns(ctx, 1), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([gulShow(0.6), FadeIn(S.kLab, { runTime: 0.5 })]));
    await ctx.play(AnimGroup(S.lil.map((b) => paintBox(b, K.peri, 0.5, 0.6))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c144' });
    ctx.say(CLOTH_SAY[g] || CLOTH_SAY.c144, 'Cloth: ${12^2 = 144}$ times.');
    await ctx.play(w.reveal('c144'));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, gulBox(sp), ins(topIns(ctx, 1), q.inset(), { bottom: w.inset().bottom }), 0.6));
    // on a phone the equation takes the top row: the k = 12 note above it leaves
    await ctx.play(AnimGroup([q.add(`${cK}^2 = 12^2`, { id: 'c' }).anim, ...S.gul.map((b) => paintBox(b, K.peri, 0.25, 0.8)), ctx.narrow ? fadeOf(S.kLab, 0.3) : E.Wait(0.01)]));
    await ctx.play(q.replace('c', `${cK}^2 = 144`, { runTime: 1.2 }));
  });

  // ================================================================== the bones (worked example): strength by area, weight by volume
  const BN = FIG.BONE;
  const boneBox = () => {
    const s1 = BN.size(1), s3 = BN.size(BN.k);
    return [-s3.w / 2 - 0.3, BN.big[1] - s3.h / 2 - 0.9, s3.w / 2 + 0.3, BN.small[1] + s1.h / 2 + 0.9];
  };
  function bonesOf() {
    const g = {};
    g.small = E.Poly(BN.outline(BN.small, 1), { closed: true, stroke: K.text, width: 2, z: 6 });
    g.big = E.Poly(BN.outline(BN.big, BN.k), { closed: true, stroke: K.text, width: 2, z: 6 });
    const sec = (c, s) => E.Poly(BN.section(c, s), { closed: true, stroke: K.teal, width: 2, fill: K.teal, fillOpacity: 0.45, z: 7 });
    g.secS = sec(BN.small, 1); g.secB = sec(BN.big, BN.k);
    g.k = lab2(`${cK} = 3`, [BN.size(1).w / 2 + 1.2, BN.small[1]], K.text, 20);
    return g;
  }
  beat('bones', {
    learn: 'Two similar bones, the second 3 times as long. A bone’s strength is proportional to the area of its cross section, the teal slice.',
    teach: 'Two similar bones, ${k = 3}$.',
    ask: 'Two similar bones, the second 3 times as long. What is a bone’s strength proportional to?',
    answer: 'To the area of its cross section, the slice straight across the bone.',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.tint(AREA_TINT.map(([p]) => [p, null]));
    ctx.say();
    const g = (S.bones = bonesOf());
    camNow(ctx, boneBox());
    await ctx.play(E.Create(g.small, { runTime: 0.9 }));
    await ctx.play(AnimGroup([E.Create(g.big, { runTime: 1.2 }), E.Write(g.k, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([FadeIn(g.secS, { runTime: 0.5 }), FadeIn(g.secB, { runTime: 0.5 })]));
  });

  beat('bones-strength', {
    learn: 'The slices are similar shapes, every length 3 times as long, so the big one has ${k^2 = 3^2 = 9}$ times the area: 9 times the strength.',
    teach: 'Strength: ${3^2 = 9}$ times.',
    ask: 'How many times as strong as the small bone is the big one?',
    answer: '9 times: the two cross sections are similar shapes with every length 3 times as long, so, as for similar polygons, the big one’s area is k² = 3² = 9 times the small one’s, and strength is proportional to that area.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsOf(ctx, { maxNarrow: 2 }));
    await ctx.play(cam(ctx, boneBox(), q.inset(), 0.6));
    await ctx.play(AnimGroup([E.Indicate(S.bones.secS, { scale: 1.3, runTime: 0.8 }), E.Indicate(S.bones.secB, { scale: 1.1, runTime: 0.8 })]));
    await ctx.play(q.add(`\\text{strength: } ${cK}^2 = 3^2`, { id: 's' }).anim);
    await ctx.play(q.replace('s', `\\text{strength: } ${cK}^2 = 9`, { runTime: 1.2 }));
  });

  beat('heavy', {
    learn: 'The bones’ two animals have the same shape, and weight is proportional to volume: the big one is ${k^3 = 3^3 = 27}$ times as heavy.',
    teach: 'Weight: ${3^3 = 27}$ times.',
    ask: 'The animals are similar too, and weight is proportional to volume. How many times as heavy is the big animal?',
    answer: '27 times: the volumes of similar solids are in the ratio k³ = 3³ = 27.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.add(`\\text{weight: } ${cK}^3 = 3^3`, { id: 'w' }).anim);
    await ctx.play(q.replace('w', `\\text{weight: } ${cK}^3 = 27`, { runTime: 1.2 }));
  });

  const HEAVY_OPTS = [{ id: 'small', text: 'The small animal’s' }, { id: 'big', text: 'The big animal’s' }, { id: 'same', text: 'Both equally well' }];
  const HEAVY_SAY = {
    small: 'Yes. The big bones are 9 times as strong but carry 27 times the weight: only a third as much strength for each pound.',
    big: 'Its bones are stronger, 9 times, but they carry 27 times the weight. For each pound, the small one’s are 3 times as strong.',
    same: 'Strength grows 9 times, but weight 27 times. The bigger skeleton has only a third as much strength for each pound.',
  };
  beat('heavy-q', {
    learn: '9 times the strength, 27 times the weight. Which skeleton better supports its animal’s weight? Tap the small, the big or both below.',
    teach: 'Tap the small, the big or both below.',
    ask: 'The big bone is 9 times as strong, but its animal is 27 times as heavy. Which skeleton better supports its own weight?',
    answer: 'The small animal’s: the big bones carry 27 times the weight with 9 times the strength, a third as much strength per pound. That is why big animals need much thicker bones.',
  }, async (ctx) => {
    ctx.say();
    const g = S.bones;
    const w = (S.opts = options(ctx, HEAVY_OPTS));
    await ctx.play(cam(ctx, boneBox(), ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'small' });
    ctx.say(HEAVY_SAY[pick] || HEAVY_SAY.small, 'Weight outgrows strength: 27 against 9.');
    await ctx.play(w.reveal('small'));
    const s1 = BN.size(1), s3 = BN.size(BN.k);
    g.tagS = lab2('\\text{strength 1, weight 1}', [0, BN.small[1] + s1.h / 2 + 0.45], K.muted, 16);
    g.tagB = lab2('\\text{strength 9, weight 27}', [0, BN.big[1] - s3.h / 2 - 0.45], K.muted, 16);
    await ctx.play(AnimGroup([E.Write(g.tagS, { runTime: 0.5 }), E.Write(g.tagB, { runTime: 0.5 })]));
    await ctx.play(E.Indicate(g.tagB, { scale: 1.2, runTime: 1 }));
  });

  // ================================================================== your turn: the two cans of dog food
  const CN2 = FIG.CAN;
  const canC = (c) => [c.x, 0, 0];
  const cansPts = () => [CN2.large, CN2.colossal].flatMap((c) => [...corners([c.x - c.r, -c.r, 0], [2 * c.r, 2 * c.r, c.h]), v3.add([c.x, 0, c.h / 2], v3.scale(coneU, (c === CN2.large ? -1 : 1) * (c.r + 3.2)))]);
  const cansBox = (sp) => boxOf(sp, cansPts(), 0.8);
  function cansOf(sp) {
    const g = {};
    for (const [key, c] of [['large', CN2.large], ['colossal', CN2.colossal]]) {
      const sgn = key === 'large' ? -1 : 1, base = canC(c), side = v3.add(base, v3.scale(coneU, sgn * (c.r + 1)));
      g[key] = sp.cylinder({ c: base, r: c.r, h: c.h });
      g[key + 'H'] = sp.seg(side, v3.add(side, [0, 0, c.h]), { color: K.gold, width: 2.5 });
      g[key + 'HLab'] = halo(sp.label(v3.add(side, [0, 0, c.h / 2]), `${c.h}\\text{ in}`, { color: K.gold, size: 18, dir: sgn < 0 ? 180 : 0, gap: 8 }));
      g[key + 'Price'] = halo(sp.label([c.x, -c.r, 0], `${c.price}¢`, { color: K.text, size: 20, dir: -90, gap: 14 }));
      g[key + 'Name'] = halo(sp.label(v3.add([c.x, 0, c.h], v3.scale(backU, c.r)), `\\text{${key}}`, { color: K.text, size: 17, dir: 90, gap: 10 })); // above the back of the top rim
    }
    g.all = () => ['large', 'colossal'].flatMap((k) => [g[k], g[k + 'H'], g[k + 'HLab'], g[k + 'Price'], g[k + 'Name']]);
    return g;
  }
  beat('cans', {
    learn: 'Two similar cans of dog food: a large can, 8 inches tall, sells for 24¢; a colossal can, 12 inches tall, sells for 72¢.',
    teach: 'Similar cans: 8 in for 24¢, 12 in for 72¢.',
    ask: 'What do we know about the two cans of dog food?',
    answer: 'They are similar. The large can is 8 inches tall and sells for 24¢; the colossal can is 12 inches tall and sells for 72¢.',
  }, async (ctx) => {
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 16 });
    const g = (S.cans = cansOf(sp));
    camNow(ctx, cansBox(sp), navIns(ctx, {}));
    await ctx.play(AnimGroup([g.large.show({ runTime: 1 }), g.colossal.show({ runTime: 1 })]));
    await ctx.play(AnimGroup([g.largeName.show({ runTime: 0.4 }), g.colossalName.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([g.largeH.show({ runTime: 0.5 }), g.largeHLab.show({ runTime: 0.4 }), g.colossalH.show({ runTime: 0.5 }), g.colossalHLab.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([g.largePrice.show({ runTime: 0.4 }), g.colossalPrice.show({ runTime: 0.4 })]));
  });

  const YT_OPTS = [{ id: 'large', text: 'The large can' }, { id: 'colossal', text: 'The colossal can' }, { id: 'same', text: 'Equally good buys' }];
  const YT_SAY = {
    colossal: 'Yes. ${k = 12 \\div 8 = 1.5}$, so the colossal can holds ${1.5^3 = 3.375}$ times the food, for only 3 times the price.',
    large: 'The price triples while the height grows only 1.5 times. But food fills a volume: ${1.5^3 = 3.375}$ times as much, for 3 times the price.',
    same: 'The price grows 3 times, but the food ${1.5^3 = 3.375}$ times: the colossal can gives more food for each cent.',
  };
  beat('your-turn', {
    learn: 'Your turn: which can is the better buy, giving more food for each cent? Tap one of the three can answers below.',
    teach: 'Tap one of the three can answers below.',
    ask: 'Two similar cans of dog food are 8 and 12 inches tall and sell for 24¢ and 72¢. Which is the better buy?',
    answer: 'The colossal can: k = 12 ÷ 8 = 1.5, so it holds 1.5³ = 3.375 times the food for 3 times the price. (Comparing heights, 1.5, makes the large can look better.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, cansBox(sp), navIns(ctx, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'colossal' });
    ctx.say(YT_SAY[g] || YT_SAY.colossal, '3.375 times the food for 3 times the price.');
    await ctx.play(w.reveal('colossal'));
    // point at the better buy: the colossal can and its price
    await ctx.play(AnimGroup([E.Indicate(S.cans.colossalName.label, { scale: 1.25, runTime: 1.2 }), E.Indicate(S.cans.colossalPrice.label, { scale: 1.25, runTime: 1.2 })]));
  });

  beat('your-turn-why', {
    learn: 'The trap: the height grows only 1.5 times, so 72¢ looks steep. But food fills a volume, which is multiplied by ${k^3}$: 3.375 times.',
    teach: 'Volume: times ${k^3}$, not times $k$.',
    ask: 'Why is “the large can” a tempting answer, and why is it wrong?',
    answer: 'The height grows only 1.5 times while the price triples, so the colossal can looks overpriced. But the food fills a volume, which is multiplied by k³ = 1.5³ = 3.375: more than 3 large cans’ worth for the price of 3 (about 21.3¢ per large can’s worth instead of 24¢).',
  }, async (ctx) => {
    ctx.tint([['volume', K.pink, 'text']]);
    ctx.say();
    const sp = S.sp, g = S.cans;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx, { maxNarrow: 3 }));
    await ctx.play(cam(ctx, cansBox(sp), navIns(ctx, q.inset()), 0.7));
    await ctx.play(AnimGroup([E.Transform(g.large.parts.latFill, { fill: K.pink, fillOpacity: 0.3 }, { runTime: 0.6 }), E.Transform(g.colossal.parts.latFill, { fill: K.pink, fillOpacity: 0.3 }, { runTime: 0.6 })]));
    await ctx.play(q.add(`${cK} = 12 \\div 8 = 1.5`, { id: 'k' }).anim);
    await ctx.play(q.add(`\\text{food: } ${cK}^3 = 1.5^3`, { id: 'f' }).anim);
    await ctx.play(q.replace('f', `\\text{food: } ${cK}^3 = 3.375`, { runTime: 1.2 }));
    await ctx.play(q.add('\\text{price: } 72 \\div 24 = 3', { id: 'p' }).anim);
  });

  // ================================================================== back to Gulliver's food (hook resolved)
  const RESOLVE_SAY = {
    f1728: 'You picked 1,728, the emperor’s number. Food fills a body’s volume, and volumes are multiplied by ${k^3 = 12^3 = 1{,}728}$.',
    other: 'The emperor ordered food for 1,728. Food fills a body’s volume, and volumes are multiplied by ${k^3 = 12^3 = 1{,}728}$.',
  };
  beat('resolve', {
    learn: RESOLVE_SAY.other,
    teach: '${12^3 = 1{,}728}$ Lilliputians’ food.',
    ask: 'How many Lilliputians’ food did the emperor give Gulliver, and why that number?',
    answer: '1,728: Gulliver is 12 times as tall and the same shape, so his volume, which the food must fill, is 12³ = 1,728 times a Lilliputian’s.',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.tint([['volume', null]]);
    ctx.say(S.foodGuess === 'f1728' ? RESOLVE_SAY.f1728 : RESOLVE_SAY.other, '${12^3 = 1{,}728}$ Lilliputians’ food.');
    const sp = gulWorld(ctx);
    S.kLab = noteAt(ctx, 'k = 12', 0, K.teal);
    const w = (S.opts = options(ctx, FOOD_OPTS));
    w.setDraft(S.foodGuess || 'f1728'); w.lock();
    const q = (S.eq = eqsOf(ctx));
    camNow(ctx, gulBox(sp), ins(topIns(ctx, 1), q.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([gulShow(0.6), FadeIn(S.kLab, { runTime: 0.5 }), w.show()]));
    // on a phone the equation takes the top row: the k = 12 note above it leaves
    await ctx.play(AnimGroup([q.add(`${cK}^3 = 12^3`, { id: 'v' }).anim, ctx.narrow ? fadeOf(S.kLab, 0.3) : E.Wait(0.01)]));
    await ctx.play(q.replace('v', `${cK}^3 = 1{,}728`, { runTime: 1.2 }));
  });

  // Gulliver's body block, filled with 12 by 12 by 12 copies of the Lilliputian's
  const BODY = GL.blocks(GL.x, GL.H)[GL.BODY];
  const bodyView = { yaw: -28, pitch: 18 };
  const bodyBox = (sp, low = 0.6) => boxOf(sp, [...corners(BODY[0], BODY[1]), [GL.x, 0, GL.H], [GL.x, 0, low]], 0.4, viewAs(sp, bodyView));
  beat('resolve-fill', {
    learn: 'His body block holds 12 along, 12 across and 12 up: 1,728 copies of the Lilliputian’s, as the emperor’s mathematicians reasoned.',
    teach: '${12 \\cdot 12 \\cdot 12 = 1{,}728}$ body blocks.',
    ask: 'How many copies of a Lilliputian’s body block fit in Gulliver’s?',
    answer: '12 along, 12 across and 12 up: 12 · 12 · 12 = 1,728, each a copy of the Lilliputian’s body block, which is Gulliver’s shrunk 12 times.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, w = S.opts, q = S.eq;
    if (q) { await ctx.play(q.clear()); S.eq = null; }
    // the camera turns and closes in on Gulliver's body; his other blocks turn gray
    for (const b of S.gul) if (b !== S.gul[GL.BODY]) b.set({ color: K.muted });
    // the ground and the Lilliputian leave (they would run into the answer boxes); the frame keeps his feet in view, clear of the boxes
    await ctx.play(AnimGroup([sp.turnTo(bodyView, { runTime: 1.4 }), fadeOf([S.ground.mobs, S.lil.map((x) => x.mobs)], 0.6),
      cam(ctx, bodyBox(sp, 0), ins(topIns(ctx, 1), { bottom: w.inset().bottom + Math.round(16 * ctx.uiScale) }), 1.4)]));
    const [c, d] = BODY;
    S.fill = sp.cubes({ origin: c, cell: d.map((x) => x / GL.k), n: [GL.k, GL.k, GL.k], gridOpacity: 0.35 });
    await ctx.play(S.fill.fill({ by: 'layer', runTime: 3 }));
    await ctx.play(w.reveal('f1728'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `Similar solids have the same shape: every dimension of one is $${cK}$ times the corresponding dimension of the other.`,
    `Similar Solids Area Theorem: their surface areas are in the ratio $${cK}^2$.`,
    `Similar Solids Volume Theorem: their volumes are in the ratio $${cK}^3$.`,
  ];
  beat('takeaway', {
    learn: 'Keep these: similar solids share one ratio $k$ for all corresponding dimensions; surface areas are in the ratio ${k^2}$, volumes ${k^3}$.',
    teach: 'Takeaway: lengths $k$, areas ${k^2}$, volumes ${k^3}$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'Similar solids have the same shape: all corresponding dimensions in one ratio k. Their surface areas are in the ratio k² (Similar Solids Area Theorem) and their volumes in the ratio k³ (Similar Solids Volume Theorem).',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.9 }));
  });

  const TZ = FIG.TEASE;
  beat('teaser', {
    learn: 'Next: a sphere’s straightest paths are great circles, its biggest circles, and any two of them meet. What becomes of parallel lines?',
    teach: 'Next: geometry on a sphere.',
    ask: 'On a sphere, the straightest paths run along great circles, and any two great circles meet. What could parallel lines be there?',
    answer: 'The next lesson takes this up: if great circles play the part of lines, no two “lines” on a sphere are parallel.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.ts = sp.sphere({ c: [0, 0, 0], r: TZ.r });
    S.tilt = sp.circle3([0, 0, 0], TZ.normal, TZ.r, { sphere: { c: [0, 0, 0], r: TZ.r } });
    S.meet = TZ.meet.map((p) => sp.point(p, { size: 5 }));
    camNow(ctx, boxOf(sp, [[-TZ.r, 0, 0], [TZ.r, 0, 0], [0, 0, -TZ.r], [0, 0, TZ.r], [0, -TZ.r, 0], [0, TZ.r, 0]], 0.8));
    await ctx.play(S.ts.show({ runTime: 1 }));
    await ctx.play(S.tilt.show({ runTime: 1 }));
    await ctx.play(AnimGroup(S.meet.map((m) => m.show({ runTime: 0.4 }))));
    await ctx.play(AnimGroup(S.meet.map((m) => m.flash())));
  });

  root.LESSON = { title: 'Similar Solids', beats, tint: [['k', K.teal, 'tex'], ['V', K.pink, 'tex']] };
})(window);
