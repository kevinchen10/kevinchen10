// "Cylinders and Cones": the opening quote, then the beats, written for someone meeting cones and cylinders for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its
// own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (magritte) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal a base, its area B, R and every cross section; gold the altitude and its length h; lavender a radius and r;
// violet the lateral surface and the lateral area; pink the volume V. Edges, points and the axis white; planes and hidden edges gray.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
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
  // the box of some 3D points as the space's view projects them
  const boxOf = (sp, pts, p = 0.5) => {
    const v = sp.view();
    const q = pts.map((x) => v.project(P3(x)));
    return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
  };
  // the box as it will be once the view has turned to `view`
  const boxAt = (sp, view, pts, p = 0.5) => {
    const v0 = sp.view(), keep = { yaw: v0.yaw, pitch: v0.pitch };
    sp.setView(view);
    const b = boxOf(sp, pts, p);
    sp.setView(keep);
    return b;
  };
  const ring = (c, r, n = 12) => [...Array(n).keys()].map((i) => [c[0] + r * Math.cos(2 * Math.PI * i / n), c[1] + r * Math.sin(2 * Math.PI * i / n), c[2]]);
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const cV = col(K.pink, 'V'), cB = col(K.teal, 'B'), cH = col(K.gold, 'h'), cR = col(K.lav, 'r');
  const PIR2 = `\\pi ${cR}^2`;
  const CYL_V = `${cV} = \\pi ${cR}^2 ${cH}`, CONE_V = `${cV} = \\tfrac13 \\pi ${cR}^2 ${cH}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  // a gray counter just above the caption band (or above a HUD row at the bottom), and lines at the top of the stage
  const counterAt = (ctx, above = 0) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale - above];
  const counterIns = (ctx, above = 0) => ({ bottom: Math.round(30 * ctx.uiScale + above) });
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 24 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 24 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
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
  // a gray line at the top of the stage, its font made smaller until it fits the stage's width
  const noteAt = (ctx, s, k = 0) => {
    const u = ctx.uiScale, room = ctx.size.w - 16 * u;
    let size = ctx.narrow ? 12 : 14;
    while (size > 9 && W.measure(s, { size: size * u }).w > room) size -= 0.5;
    return T(s, topAt(ctx, k), { size, color: K.muted });
  };
  const num = (v) => CH10.num(v, { dp: 2 });
  // a dark halo around a label's text, so an edge or a fill behind it does not cross it
  const halo = (lab) => {
    const L = lab.label, set = (el) => { el.style.textShadow = '0 0 5px #000, 0 0 3px #000, 0 0 1px #000'; return el; };
    if (L.el) set(L.el);
    const make = L.createEl.bind(L);
    L.createEl = () => set(make());
    return lab;
  };
  // several pieces in one SVG path (world units): the flattened sheet's edge, the gaps between a polygon and its circle
  class Multi extends E.PathMob {
    constructor(opts = {}) { super([], opts); this.subs = []; this.closedSubs = !!opts.closedSubs; this.evenodd = !!opts.evenodd; }
    worldPts() { return this.subs.flat(); }
    draw() {
      let d = '';
      for (const s of this.subs) {
        s.forEach((p, i) => { const q = this.toScreen(p); d += (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); });
        if (this.closedSubs && s.length) d += 'Z';
      }
      this.el.setAttribute('d', d || 'M0 0');
      this.applyStyle(this.el);
      if (this.evenodd) this.el.setAttribute('fill-rule', 'evenodd');
      if (!d) this.el.setAttribute('opacity', 0);
    }
  }
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ================================================================== the painting (a stand-in), the hook
  const PT = FIG.PAINT;
  const paintL = (ctx) => (ctx.narrow ? PT.narrow : PT.wide);
  const ellArc = (f, a0, a1, n = 24) => [...Array(n + 1).keys()].map((i) => { const a = (a0 + (a1 - a0) * i / n) * FIG.RAD; return [f.c[0] + f.rx * Math.cos(a), f.c[1] + f.ry * Math.sin(a)]; });
  // the tower (its two sides and a gray arc at its round foot), its roof, the horizon and the street. The street is drawn from its
  // far point down its left edge, across and back up its right edge; S.strip (0 to 1) opens its far point into a strip of one width
  function paintOf(ctx) {
    const L = paintL(ctx), line = { stroke: K.text, width: 2, z: 6 };
    const P = { L };
    if (S.strip == null) S.strip = 0;
    P.tower = [E.Line(L.tower[0], L.tower[1], line), E.Line(L.tower[3], L.tower[2], line)];
    P.foot = E.Poly(ellArc(L.foot, 180, 360), { stroke: K.muted, width: 1.5, z: 5 });
    P.roof = E.Poly(L.roof, { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.08, z: 6 });
    P.horizon = E.Line(L.horizon[0], L.horizon[1], { stroke: K.muted, width: 1.5, z: 4 });
    const st = L.street, sr = L.strip;
    P.street = E.Poly([st[2], st[0], st[1], st[2]], { stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.08, z: 6 });
    P.street.addUpdater((m) => { const u = S.strip; m.pts = [lerp2(st[2], sr[3], u), st[0], st[1], lerp2(st[2], sr[2], u)]; });
    P.tall = [...P.tower, P.foot, P.roof, P.horizon];
    P.all = [...P.tall, P.street];
    return P;
  }
  const standIn = (ctx) => noteAt(ctx, ctx.narrow ? 'Standing in for René Magritte’s painting Euclidean Walks' : 'A drawing standing in for René Magritte’s painting Euclidean Walks');
  // the sides that seem to meet: the street's two edges and the roof's two sides
  const edgesOf = (L) => [[L.street[0], L.street[2]], [L.street[1], L.street[2]], [L.roof[0], L.roof[2]], [L.roof[1], L.roof[2]]];
  const flashEdges = (L, which = [0, 1, 2, 3]) => AnimGroup(which.map((i) => E.ShowPassingFlash(E.Line(...edgesOf(L)[i], { stroke: K.text, width: 2 }), { color: K.text, strokeWidth: 5, runTime: 1.1 })));

  beat('magritte', {
    learn: 'In a painting by René Magritte, a tower’s pointed roof and a street running off to the horizon look almost exactly alike.',
    teach: 'A tower and a street, after a painting.',
    ask: 'What do the tower’s roof and the street in the painting have in common?',
    answer: 'On the canvas they look almost the same: two triangles of the same shape, one pointing up to the roof’s tip, the other narrowing to the horizon.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const P = (S.paint = paintOf(ctx));
    camNow(ctx, P.L.box, topIns(ctx));
    S.note = standIn(ctx);
    await ctx.play(LaggedStart(P.all.map((m) => E.Create(m, { runTime: 0.9 })), { lagRatio: 0.35 }));
    await ctx.play(FadeIn(S.note, { runTime: 0.5 }));
    await ctx.play(E.Indicate([P.roof, P.street], { scale: 1.08, runTime: 1 }));
  });

  const STREET_OPTS = [{ id: 'never', text: 'No, they never meet' }, { id: 'far', text: 'Yes, far away at the horizon' }, { id: 'roof', text: 'Yes, just like the roof’s sides' }];
  beat('street-q', {
    learn: 'The street’s edges seem to meet at the horizon, as the roof’s sides meet at its tip. Do they really meet? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'The street’s two edges seem to meet at the horizon, just as the roof’s two sides meet at its tip. Do the street’s edges really meet?',
    answer: 'Held until the end: no. The street is a flat strip between parallel lines, the same width all along; its edges only look as if they meet because far things look small.',
  }, async (ctx) => {
    ctx.say();
    const P = S.paint;
    const w = (S.opts = options(ctx, STREET_OPTS));
    await ctx.play(cam(ctx, P.L.box, ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(flashEdges(P.L, [0, 1]));
    await ctx.play(flashEdges(P.L, [2, 3]));
    await ctx.play(w.show());
    S.streetGuess = await ctx.ask(w, { default: 'never' });
    ctx.say('Your guess is saved; we’ll return to it at the end. First, the roof: it is shaped like a new kind of solid.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([w.hide(), cam(ctx, P.L.box, topIns(ctx), 0.8)]));
    S.opts = null;
    await ctx.play(E.Indicate(P.roof, { scale: 1.1, runTime: 1.2 }));
  });

  // ================================================================== the cone: plane A, a circular region R, a point P
  const CN = FIG.CONE;
  const coneBox = (sp) => boxOf(sp, [...[CN.patch.a[0], CN.patch.a[1]].flatMap((a) => [CN.patch.b[0], CN.patch.b[1]].map((b) => [a, b, 0])), [0, 0, CN.h + 0.7], [CN.Pob[0], CN.Pob[1], CN.h + 0.7]], 0.3);
  beat('circle-region', {
    learn: 'In plane A, draw a circle with center O. The circle together with its inside is a circular region: call it $R$.',
    teach: 'A circular region R: a circle and its inside.',
    ask: 'What is a circular region?',
    answer: 'A circle together with its inside. It plays the part that a polygonal region played for prisms and pyramids.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.pA = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: CN.patch.a, b: CN.patch.b }, { name: 'A' });
    S.R = sp.circle3([0, 0, 0], [0, 0, 1], CN.r, { color: K.text, fill: K.teal, fillOpacity: 0.3 });
    S.O = sp.point(CN.O, { name: 'O', dir: -60, size: 4 });
    S.Rname = halo(sp.label([-0.9, -0.5, 0], 'R', { color: K.teal, size: 20, gap: 0 }));
    camNow(ctx, coneBox(sp));
    await ctx.play(S.pA.show({ runTime: 0.8 }));
    await ctx.play(S.O.show({ runTime: 0.4 }));
    await ctx.play(S.R.show({ runTime: 1 }));
    await ctx.play(S.Rname.show({ runTime: 0.4 }));
  });

  beat('cone-recipe', {
    learn: 'Now use the pyramid recipe with $R$ in place of a polygon: take a point P off the plane and join it to every point of $R$.',
    teach: 'Join P to every point of R.',
    ask: 'How is a cone made from a circular region R and a point P?',
    answer: 'Take a point P that is not in the plane of R and join it with a segment to every point of R, exactly as a pyramid joins its vertex to every point of a polygonal region.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.apex = CN.P.slice();
    S.P = sp.point(() => S.apex, { name: 'P', dir: 0 });
    await ctx.play(S.P.show({ runTime: 0.5 }));
    await ctx.play(S.Rname.hide({ runTime: 0.3 }));
    S.cone = sp.cone({ c: [0, 0, 0], r: CN.r, apex: () => S.apex, baseFill: K.teal, fillOpacity: 0.3 });
    await ctx.play(S.cone.sweep({ runTime: 2.2 }));
    await ctx.play(S.R.hide({ runTime: 0.4 }));
  });

  const cRt = col(K.teal, 'R');
  const CONE_TEXT = `Take a plane, a circular region $${cRt}$ in it, and a point $P$ not in that plane. All the segments joining $P$ to a point of $${cRt}$ make up a cone.`;
  beat('cone-def', {
    learn: 'All those segments together make up a cone: built like a pyramid, but on a round base instead of a polygon.',
    teach: 'Cone: like a pyramid, on a round base.',
    ask: 'What is a cone?',
    answer: 'All the segments joining a point P to the points of a circular region R in a plane that does not contain P: the recipe of a pyramid with a circular region in place of the polygonal one.',
  }, async (ctx) => {
    ctx.say();
    const c = (S.card = cardOf(ctx, 'Cone (definition)', CONE_TEXT));
    await ctx.play(cam(ctx, coneBox(S.sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  beat('cone-parts', {
    learn: '$R$ is the cone’s base and P its vertex, as for a pyramid. In place of flat triangles, a cone has one curved side: its lateral surface.',
    teach: 'Base, vertex and lateral surface.',
    ask: 'What are the base, the vertex and the lateral surface of a cone?',
    answer: 'The base is the circular region R, the vertex is the point P, as for a pyramid; the lateral surface is the single curved surface that takes the place of a pyramid’s triangular faces.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    S.card = null;
    await ctx.play(cam(ctx, coneBox(sp), null, 0.8));
    S.baseWord = halo(sp.label([0.4, -CN.r, 0], '\\text{base}', { color: K.teal, size: 18, dir: -80, gap: 12 }));
    S.vWord = sp.label(CN.P, '\\text{vertex}', { color: K.muted, size: 16, dir: 180, gap: 14 });
    // on a phone the word sits beside the curved side's left slant, in the empty space above the plane, away from Back and Continue
    S.latWord = halo(ctx.narrow ? sp.label([-1, 0, 2], '\\text{lateral surface}', { color: K.peri, size: 16, dir: 160, gap: 12 }) : sp.label([1.3, -0.5, 1.6], '\\text{lateral surface}', { color: K.peri, size: 17, dir: 0, gap: 30 }));
    await ctx.play(AnimGroup([S.baseWord.show({ runTime: 0.5 }), E.Indicate(S.cone.base(), { scale: 1.06, runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.vWord.show({ runTime: 0.5 }), S.P.flash()]));
    await ctx.play(AnimGroup([E.Transform(S.cone.lateral(), { fill: K.peri, fillOpacity: 0.3 }, { runTime: 0.8 }), S.latWord.show({ runTime: 0.6 })]));
  });

  beat('cone-axis', {
    learn: 'The segment PO, from the vertex to the base’s center O, is the cone’s axis.',
    teach: 'The axis PO, to the center of the base.',
    ask: 'What is the axis of a cone?',
    answer: 'The segment PO from the vertex P to the center O of the base.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.baseWord.hide({ runTime: 0.3 }), S.vWord.hide({ runTime: 0.3 }), S.latWord.hide({ runTime: 0.3 })]));
    S.axis = sp.seg(() => S.apex, CN.O, { color: K.text, width: 2.5 });
    S.axWord = halo(sp.label(() => v3.lerp(S.apex, CN.O, 0.45), '\\text{axis}', { color: K.text, size: 16, dir: 180, gap: 12 }));
    await ctx.play(S.O.flash());
    await ctx.play(S.axis.show({ runTime: 0.9 }));
    await ctx.play(S.axWord.show({ runTime: 0.4 }));
  });

  beat('oblique-cone', {
    learn: 'Lean P to one side and the axis leans with it. A cone whose axis is not perpendicular to its base is oblique.',
    teach: 'Oblique cone: the axis leans.',
    ask: 'What is an oblique cone?',
    answer: 'A cone whose axis is not perpendicular to its base: P is off to one side, and the axis PO leans.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(cam(ctx, coneBox(sp), null, 0.6));
    await ctx.play(leanTo(ctx, CN.Pob, 1.6));
    await ctx.play(S.axis.flash());
  });

  beat('cone-alt', {
    learn: 'As for a pyramid, the altitude drops from P straight down to the base’s plane: the shortest way down, so shorter than the axis.',
    teach: 'The altitude: straight down from P.',
    ask: 'What is the altitude of a cone, and how does it compare with the axis of an oblique cone?',
    answer: 'As for a pyramid, the segment from P perpendicular to the plane of the base; its length is the cone’s height h. In an oblique cone it and the axis PO are different segments, and the altitude is the shorter, since straight down is the shortest way to the plane.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.alt = sp.seg(() => S.apex, () => [S.apex[0], S.apex[1], 0], { color: K.gold, width: 3 });
    S.altMark = sp.right(() => [S.apex[0], S.apex[1], 0], [0, 0, 1], [-1, 0, 0], { size: 0.32, color: K.gold });
    S.foot = sp.point(() => [S.apex[0], S.apex[1], 0], { size: 3.5, color: K.gold });
    await ctx.play(S.alt.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.foot.show({ runTime: 0.3 }), S.altMark.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.axis.flash(), S.alt.flash()]));
  });

  const RIGHT_OPTS = [{ id: 'same', text: 'They are the same segment' }, { id: 'longer', text: 'The axis is longer' }, { id: 'radius', text: 'The axis equals the radius' }];
  const RIGHT_SAY = {
    same: 'Yes. Standing up, the axis runs from P to O perpendicular to the base, just as the altitude does: they are one segment.',
    longer: 'That was the leaning cone. Standing up, the axis is perpendicular to the base, so it is the altitude itself.',
    radius: 'The axis is as long as the cone is tall, which needn’t match the radius. Standing up, the axis is the altitude itself.',
  };
  beat('right-q', {
    learn: 'Stand the cone back up, its axis perpendicular to the base: a right cone. How will the axis and the altitude compare? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'A cone is right when its axis is perpendicular to its base. If this leaning cone stands back up into a right cone, how will its axis and altitude compare?',
    answer: 'They become the same segment: the axis PO is then perpendicular to the base, which is exactly what the altitude is. (In the leaning cone the axis was longer.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, RIGHT_OPTS));
    await ctx.play(cam(ctx, coneBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    ctx.say(RIGHT_SAY[g] || RIGHT_SAY.same, 'Right cone: the axis is the altitude.');
    await ctx.play(w.reveal('same'));
    // P eases back over O: the gold altitude slides onto the axis and merges with it
    await ctx.play(leanTo(ctx, CN.P, 1.8));
    await ctx.play(S.foot.hide({ runTime: 0.3 }));
    await ctx.play(AnimGroup([S.axis.flash(), S.alt.flash()]));
  });
  // the vertex slides to `to`, the cone, its axis and its altitude following
  function leanTo(ctx, to, runTime) {
    let from = null;
    const an = new E.Anim({ runTime }, {
      begin: () => { from = S.apex.slice(); },
      update: (t) => { S.apex = v3.lerp(from, to, t); ctx.scene.requestRender(); },
      finish: () => { S.apex = to.slice(); ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  }

  // ================================================================== the cylinder: slide R along a line l
  const CY = FIG.CYL;
  const cylPts = () => [...[CN.patch.a[0], CN.patch.a[1]].flatMap((a) => [CN.patch.b[0], CN.patch.b[1]].flatMap((b) => [[a, b, 0], [a, b, CY.h]])), [0, 0, CY.h + 0.6]];
  const cylBox = (sp) => boxOf(sp, cylPts(), 0.3);
  beat('cyl-recipe', {
    learn: 'For a prism we slid a region along a line. Slide $R$ the same way: along a line $\\ell$ that crosses plane A and a parallel plane B but misses $R$.',
    teach: 'Slide R along ℓ up to plane B.',
    ask: 'How is a cylinder made from a circular region R?',
    answer: 'As a prism is made: take a plane B parallel to plane A and a line ℓ that crosses both planes but misses R, and slide R along ℓ to plane B. Every point of R traces a segment parallel to ℓ.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(AnimGroup([S.cone.hide(), S.P.hide(), S.axis.hide(), S.axWord.hide(), S.alt.hide(), S.altMark.hide(), S.O.hide()]));
    S.R2 = sp.circle3([0, 0, 0], [0, 0, 1], CY.r, { color: K.text, fill: K.teal, fillOpacity: 0.3 });
    // the plane's name stays white: in this lesson a teal B is a base's area (the author's own color keeps the tint off)
    S.pB = sp.plane({ origin: [0, 0, CY.h], u: [1, 0, 0], v: [0, 1, 0], a: CN.patch.a, b: CN.patch.b }, { name: '\\textcolor{#FFFFFF}{\\mathrm{B}}' });
    S.ell = sp.line(CY.ellA, CY.ellB, { from: -0.2, to: 1.25 });
    S.ellName = halo(sp.label(v3.lerp(CY.ellA, CY.ellB, 1.18), '\\ell', { color: K.text, size: 20, dir: 0, gap: 10 }));
    await ctx.play(cam(ctx, cylBox(sp), null, 0.8));
    await ctx.play(S.R2.show({ runTime: 0.6 }));
    await ctx.play(S.pB.show({ runTime: 0.7 }));
    await ctx.play(AnimGroup([S.ell.show({ runTime: 0.7 }), S.ellName.show({ runTime: 0.5 })]));
    S.cyl = sp.cylinder({ c: [0, 0, 0], r: CY.r, top: () => [CY.lean[0] * (S.lean || 0), 0, CY.h], baseFill: K.teal, fillOpacity: 0.3 });
    S.lean = 0;
    await ctx.play(S.cyl.sweep({ runTime: 2.2 }));
    await ctx.play(S.R2.hide({ runTime: 0.3 }));
  });

  const CYL_TEXT = `Take two parallel planes, a circular region $${cRt}$ in one of them, and a line $\\ell$ that crosses both planes but misses $${cRt}$. All the segments parallel to $\\ell$ from a point of $${cRt}$ to the other plane make up a cylinder.`;
  beat('cyl-def', {
    learn: 'The segments it sweeps out make up a cylinder: to prisms what cones are to pyramids, the same recipe on a circular region.',
    teach: 'Cylinder: like a prism, round bases.',
    ask: 'What is a cylinder, and how is it related to a prism?',
    answer: 'All the segments parallel to ℓ from the points of a circular region R to the other plane: the recipe of a prism with a circular region in place of the polygonal one, just as a cone is a pyramid’s recipe on a circular region.',
  }, async (ctx) => {
    ctx.say();
    const c = (S.card = cardOf(ctx, 'Cylinder (definition)', CYL_TEXT));
    await ctx.play(cam(ctx, cylBox(S.sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  const cylBox2 = (sp) => boxOf(sp, [...ring([0, 0, 0], CY.r), ...ring([CY.lean[0], 0, CY.h], CY.r), ...ring([0, 0, CY.h], CY.r), [0, 0, CY.h + 0.5]], 0.6);
  beat('cyl-parts', {
    learn: 'A cylinder has two flat bases and one curved lateral surface. Its axis joins the centers of its bases; like a cone, it is right or oblique.',
    teach: 'Two bases, a lateral surface and an axis.',
    ask: 'What are the parts of a cylinder, and when is it right or oblique?',
    answer: 'Two flat bases (congruent circular regions in the two planes) and one curved lateral surface; the axis joins the centers of the bases. It is right when the axis is perpendicular to the bases, oblique when it leans.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    S.card = null;
    await ctx.play(AnimGroup([S.pA.hide(), S.pB.hide(), S.ell.hide(), S.ellName.hide(), cam(ctx, cylBox2(sp), null, 0.8)]));
    S.baseWord2 = halo(sp.label([0.6, -CY.r, 0], '\\text{bases}', { color: K.teal, size: 18, dir: -80, gap: 12 }));
    const lat = S.cyl.lateral();
    lat.set({ fill: K.peri, fillOpacity: 0 });
    S.latWord2 = halo(sp.label([CY.r, -0.4, CY.h * 0.55], '\\text{lateral surface}', { color: K.peri, size: 17, dir: 0, gap: 16 }));
    await ctx.play(AnimGroup([S.baseWord2.show({ runTime: 0.5 }), ...S.cyl.bases().map((b) => E.Indicate(b, { scale: 1.06, runTime: 0.8 }))]));
    await ctx.play(AnimGroup([E.Transform(lat, { fillOpacity: 0.28 }, { runTime: 0.8 }), S.latWord2.show({ runTime: 0.6 })]));
    S.cAxis = S.cyl.axis({ width: 2.5 });
    S.c0 = sp.point(S.cyl.c0, { size: 4 });
    S.c1 = sp.point(S.cyl.c1, { size: 4 });
    await ctx.play(AnimGroup([S.c0.show({ runTime: 0.3 }), S.c1.show({ runTime: 0.3 })]));
    await ctx.play(S.cAxis.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.latWord2.hide({ runTime: 0.3 }), S.baseWord2.hide({ runTime: 0.3 })]));
    await ctx.play(ease(ctx, 'lean', 1, 1.3));
    await ctx.wait(0.5);
    await ctx.play(ease(ctx, 'lean', 0, 1.1));
  });

  // ================================================================== the volume: prisms and pyramids with more and more sides
  const SD = FIG.SIDES;
  // the rim points that carry the radius: back right on the cylinder's top (its label above the rim), front right on the cone's base (below it)
  const RIM_TOP = [SD.r * Math.cos(60 * FIG.RAD), SD.r * Math.sin(60 * FIG.RAD), SD.h], RIM_BASE = [SD.r * Math.cos(-30 * FIG.RAD), SD.r * Math.sin(-30 * FIG.RAD), 0];
  const sidesPts = (h = SD.h) => [...ring([0, 0, 0], SD.r), ...ring([0, 0, h], SD.r), [0, 0, h + 0.4], v3.scale(RIM_TOP, 1.35), [RIM_BASE[0] * 1.3, RIM_BASE[1] * 1.3, -0.5]];
  // a lavender radius labeled 2 and a gold height labeled 5 up the axis, so the readout's πr² and πr²h can be checked on the picture
  function dimsOf(sp, c, rim, labDir) {
    const d = {};
    d.rad = sp.seg(c, rim, { color: K.lav, width: 2.5 });
    d.radLab = halo(sp.label(rim, String(SD.r), { color: K.lav, size: 19, dir: labDir, gap: 10 }));
    d.alt = sp.seg([0, 0, 0], [0, 0, SD.h], { color: K.gold, width: 2.5 });
    d.altLab = halo(sp.label([0, 0, SD.h * 0.3], String(SD.h), { color: K.gold, size: 19, dir: 180, gap: 8 }));
    d.show = () => [AnimGroup([d.rad.show({ runTime: 0.5 }), d.radLab.show({ runTime: 0.5 })]), AnimGroup([d.alt.show({ runTime: 0.6 }), d.altLab.show({ runTime: 0.5 })])];
    return d;
  }
  const sidesBox = (sp) => boxOf(sp, sidesPts(), 0.5);
  const polyN = (n) => CH15.ngon(n, SD.r, 90, [0, 0, 0]);
  beat('vol-need', {
    learn: 'How much does a cylinder hold? Our formulas ${V = B h}$ and ${V = \\tfrac13 B h}$ were for prisms and pyramids, whose bases are polygons.',
    teach: 'Goal: a cylinder’s volume.',
    ask: 'Why can’t we simply use the formulas we have for a cylinder’s volume?',
    answer: 'V = Bh (prisms) and V = ⅓Bh (pyramids) were found for solids whose bases are polygons. A cylinder’s base is a circle, so we need a way to carry them over.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.cyl = sp.cylinder({ c: [0, 0, 0], r: SD.r, h: SD.h });
    S.dims = dimsOf(sp, [0, 0, SD.h], RIM_TOP, 30);
    S.vq = halo(sp.label([SD.r, 0, SD.h * 0.55], `${cV} = \\,?`, { color: K.muted, size: 22, dir: 0, gap: 24 }));
    camNow(ctx, boxOf(sp, [...sidesPts(), [SD.r + 2.2, 0, SD.h * 0.55]], 0.5));
    await ctx.play(S.cyl.show({ runTime: 1 }));
    for (const a of S.dims.show()) await ctx.play(a);
    await ctx.play(S.vq.show({ runTime: 0.5 }));
  });

  const SIDES_OPTS = [{ id: 'fills', text: 'It fills the cylinder more and more' }, { id: 'same', text: 'It fills the same share' }, { id: 'over', text: 'It grows past the cylinder' }];
  const SIDES_SAY = {
    fills: 'Yes. More sides leave smaller gaps, so the prism closes in on the cylinder, just as polygons closed in on a circle.',
    same: 'More sides leave smaller gaps, so the share grows. The prism closes in on the cylinder, as polygons closed in on a circle.',
    over: 'Its corners stay on the cylinder’s round edges, so it stays inside. More sides just leave smaller gaps.',
  };
  // the gaps between the polygon base and its circle, top and bottom, as the space projects them now
  const gapsOf = (sp, n) => [0, SD.h].map((z) => {
    const m = new Multi({ closedSubs: true, evenodd: true, stroke: 'none', width: 0, fill: K.pink, fillOpacity: 0.55, z: 4.6 });
    m.addUpdater(() => { const v = sp.view(); m.subs = [ring([0, 0, z], SD.r, 72).map((p) => v.project(p)), CH15.ngon(n, SD.r, 90, [0, 0, z]).map((p) => v.project(p))]; });
    return m;
  });
  beat('sides-q', {
    learn: 'Fit a prism inside: its base a regular polygon, every corner on the circle. Give it more sides. What happens? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'A prism whose base is a regular polygon fits inside the cylinder, its corners on the round edges. As the polygon gets more and more sides, what happens to the prism?',
    answer: 'It fills the cylinder more and more: more sides leave smaller gaps, so the prism closes in on the cylinder, just as regular polygons close in on a circle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.n = SD.start;
    S.base = sp.poly(polyN(S.n), { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.35 });
    const w = (S.opts = options(ctx, SIDES_OPTS));
    await ctx.play(AnimGroup([S.vq.hide({ runTime: 0.3 }), cam(ctx, sidesBox(sp), { bottom: w.inset().bottom }, 0.6)]));
    await ctx.play(S.cyl.setSides(S.n, { runTime: 1 }));
    await ctx.play(S.base.show({ runTime: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'fills' });
    ctx.say(SIDES_SAY[g] || SIDES_SAY.fills, 'The prisms close in on the cylinder.');
    await ctx.play(w.reveal('fills'));
    const gaps = gapsOf(sp, S.n);
    await ctx.play(FadeIn(gaps, { runTime: 0.5 }));
    await ctx.wait(0.6);
    await ctx.play(FadeOut(gaps, { runTime: 0.6 }));
  });

  // the stepper sits under the figure; its counter just above it
  const stepAbove = (ctx) => (S.step ? ctx.size.h - ctx.insets.bottom - S.step.rect().y + 6 * ctx.uiScale : 0);
  const sidesText = (n) => (n >= 48 ? 'up to 48 sides: done' : `up to 48 sides: now ${n}`);
  beat('many-sides', {
    learn: 'The arrows below set $n$, the number of sides. Tap the right arrow to give the prism more sides, and watch $B$ and $B h$ at the top.',
    teach: 'Tap the right arrow below the picture.',
    ask: 'As the prism inside the cylinder gets 4, 6, 8, 12, 24 and 48 sides, what happens to its base area B and its volume Bh?',
    answer: 'B climbs 8, 10.39, 11.31, 12, 12.42, 12.53 toward the circle’s area πr² ≈ 12.57, and Bh climbs 40, 51.96, … 62.65 toward πr²h ≈ 62.83.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const n0 = ctx.narrow;
    S.ro = CH10.readout(ctx.scene, [
      { id: 'B', tex: cB, value: () => SD.B(S.n), dp: 2 },
      { id: 'circle', tex: PIR2, value: SD.circle, dp: 2 },
      { id: 'Bh', tex: `${cB} ${cH}`, value: () => SD.prism(S.n), dp: 2 },
      { id: 'cyl', tex: `\\pi ${cR}^2 ${cH}`, value: SD.cyl, dp: 2 },
    ], { place: 'top', size: n0 ? 15 : 18 });
    const st = (S.step = CH15.stepper(ctx.scene, { id: 'n', values: SD.values, start: S.n, label: 'n' }));
    S.counter = T(sidesText(S.n), counterAt(ctx, stepAbove(ctx)), { size: n0 ? 13 : 15, color: K.muted });
    camNow(ctx, sidesBox(sp), ins(S.ro.inset(), { bottom: st.inset().bottom + Math.round(22 * ctx.uiScale) }));
    const apply = (n) => { S.n = n; S.cyl.placeSides(n); S.base.setPts(polyN(n)); S.counter.setContent(sidesText(n)); ctx.scene.requestRender(); };
    const done = () => S.n >= 48;
    const DONE_SAY = ['The prism’s base closes in on the circle’s area $\\pi r^2$, so its volume $B h$ closes in on $\\pi r^2 h$.', '${B \\to \\pi r^2}$, so ${B h \\to \\pi r^2 h}$.'];
    if (ctx.rebuilding) {
      st.place(); st.setDraft(48); st.lock();
      apply(48);
      S.ro.show().finish();
      ctx.say(...DONE_SAY);
      return;
    }
    await ctx.play(AnimGroup([S.ro.show(), st.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    st.on((e) => { apply(e.value); if (done()) sayNow(ctx, ...DONE_SAY); ctx.poke(); });
    await ctx.explore({ done });
    st.lock();
    await moveOn(ctx);
  });

  const CYL_THM = `A cylinder has volume \${${CYL_V}\\text{,}}$ where $${cR}$ is the radius of each base and $${cH}$ is the cylinder’s height.`;
  beat('cyl-thm', {
    learn: 'So a cylinder’s volume is the circle’s area times the height: $V = \\pi r^2 h$. We state it without proof as the Cylinder Volume Theorem.',
    teach: 'Cylinder Volume Theorem: ${V = \\pi r^2 h}$.',
    ask: 'What does the Cylinder Volume Theorem say, and where does it come from?',
    answer: 'A cylinder with base radius r and altitude h has volume V = πr²h. Prisms inside it with more and more sides have volumes Bh that close in on πr²h; the lesson states the theorem without a proof.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.step.hide(), fadeOf(S.counter, 0.4)]));
    S.step = null;
    const q = (S.eq = eqsOf(ctx, ctx.narrow ? { place: 'top', offset: { top: () => (S.ro ? S.ro.inset().top : 0) } } : {}));
    await ctx.play(cam(ctx, sidesBox(sp), ctx.narrow ? q.inset() : ins(S.ro.inset(), q.inset()), 0.8));
    await ctx.play(q.add(`${cV} = ${cB} ${cH}`, { id: 'v' }).anim);
    // the circle's area flies in from the line at the top, taking the place of B
    await ctx.play(AnimGroup([q.replace('v', CYL_V, { extra: [S.ro.mobs[1]], key: [[cB, null]], runTime: 1.3 }), S.cyl.setSides(0, { runTime: 1 }), S.base.hide({ runTime: 0.8 }),
      E.Transform(S.cyl.bases(), { fill: K.teal, fillOpacity: 0.3 }, { runTime: 0.8 })]));
    await ctx.play(S.ro.hide());
    S.ro = null;
    const c = (S.card = cardOf(ctx, 'Cylinder Volume Theorem', CYL_THM));
    await ctx.play(cam(ctx, sidesBox(sp), ins(c.inset(), q.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== the leaning cylinder: equal cross sections, equal volumes
  const PR = FIG.PAIR;
  const pairPts = () => [...[PR.patch.x[0], PR.patch.x[1]].flatMap((x) => [PR.patch.y[0], PR.patch.y[1]].map((y) => [x, y, 0])), ...ring([PR.upright[0], 0, PR.h], PR.r), ...ring([PR.lean[0] + PR.shear[0], 0, PR.h], PR.r), [PR.upright[0], 0, PR.h + 1]];
  const pairBox = (sp) => boxOf(sp, pairPts(), 0.3);
  const OBL_OPTS = [{ id: 'v63', text: '63π' }, { id: 'v21', text: '21π' }, { id: 'cant', text: 'Can’t tell: it leans' }];
  const OBL_SAY = {
    v63: 'Yes. By Cavalieri’s Principle the two have equal volumes, and the upright one holds $\\pi \\cdot 3^2 \\cdot 7 = 63\\pi$.',
    v21: '21π is a third of the cylinder’s 63π. The cross sections match at every height, so by Cavalieri’s Principle both hold 63π.',
    cant: 'Leaning doesn’t matter: equal cross sections at every height mean equal volumes, by Cavalieri’s Principle. So 63π.',
  };
  beat('oblique-q', {
    learn: 'Every plane parallel to the floor cuts these two solids in cross sections of equal area. What is the leaning one’s volume? Tap a box below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'An upright cylinder with radius 3 and altitude 7 stands beside a leaning solid; every plane parallel to the floor cuts the two in cross sections of equal area. What is the leaning solid’s volume?',
    answer: '63π: by Cavalieri’s Principle the two solids have equal volumes, and the upright cylinder holds π · 3² · 7 = 63π.',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.cz = PR.cut;
    S.floor = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: PR.patch.x, b: PR.patch.y }, { fillOpacity: 0.06 });
    S.up = sp.cylinder({ c: PR.upright, r: PR.r, h: PR.h, lateralFill: K.pink, fillOpacity: 0.15 });
    S.stack = sp.stack({ base: { circle: PR.r, c: PR.lean }, h: PR.h, count: PR.disks, shear: PR.shear, fillOpacity: 0.12 });
    S.rad = sp.seg([PR.upright[0], 0, PR.h], [PR.upright[0] + PR.r, 0, PR.h], { color: K.lav, width: 2.5 });
    S.radLab = halo(sp.label([PR.upright[0] + PR.r / 2, 0, PR.h], '3', { color: K.lav, size: 19, dir: 90, gap: 8 }));
    // on a phone the pair is small: the altitude stands just outside the cylinder's left side, its 7 to the left of it, clear of the teal sections
    const ax = ctx.narrow ? [PR.upright[0] + (PR.r + 0.7) * Math.cos(210 * FIG.RAD), (PR.r + 0.7) * Math.sin(210 * FIG.RAD)] : [PR.upright[0], 0];
    S.upAlt = sp.seg([ax[0], ax[1], 0], [ax[0], ax[1], PR.h], { color: K.gold, width: 2.5 });
    S.upAltLab = halo(sp.label([ax[0], ax[1], ctx.narrow ? PR.h / 2 : PR.h * 0.22], '7', { color: K.gold, size: 19, dir: 180, gap: 8 }));
    S.cut = sp.plane({ origin: () => [0, 0, S.cz], u: [1, 0, 0], v: [0, 1, 0], a: PR.patch.x, b: PR.patch.y }, { fillOpacity: 0.08 });
    S.secs = [() => [PR.upright[0], 0, S.cz], () => [PR.lean[0] + PR.shear[0] * S.cz / PR.h, 0, S.cz]].map((c) => sp.circle3(c, [0, 0, 1], PR.r, { color: K.teal, width: 2.5, fill: K.teal, fillOpacity: 0.45 }));
    const w = (S.opts = options(ctx, OBL_OPTS));
    camNow(ctx, pairBox(sp), { bottom: w.inset().bottom });
    await ctx.play(S.floor.show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.up.show({ runTime: 1 }), S.stack.show({ runTime: 1.2 })]));
    await ctx.play(AnimGroup([S.rad.show({ runTime: 0.5 }), S.radLab.show({ runTime: 0.5 }), S.upAlt.show({ runTime: 0.6 }), S.upAltLab.show({ runTime: 0.5 })]));
    await ctx.play(S.cut.show({ runTime: 0.6 }));
    await ctx.play(LaggedStart(S.secs.map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'v63' });
    ctx.say(OBL_SAY[g] || OBL_SAY.v63, 'Equal cross sections: both hold 63π.');
    await ctx.play(w.reveal('v63'));
    // other heights: the two cross sections stay equal all the way up
    for (const z of PR.sweep) await ctx.play(ease(ctx, 'cz', z, 0.9));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, pairBox(sp), ins(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add(`${cV} = \\pi \\cdot ${col(K.lav, '3')}^2 \\cdot ${col(K.gold, '7')}`, { id: 'v' }).anim);
    await ctx.play(q.replace('v', `${cV} = 63\\pi`, { runTime: 1.2 }));
  });

  // ================================================================== the cone: pyramids with more and more sides
  beat('cone-sides', {
    learn: 'The same works for cones. Pyramids with more and more sides close in on the cone, so $\\tfrac13 B h$ closes in on $\\tfrac13 \\pi r^2 h$.',
    teach: 'More sides: the pyramids fill the cone.',
    ask: 'How do pyramids inside a cone, with more and more sides, help find the cone’s volume?',
    answer: 'Their bases close in on the circle, so their volumes ⅓Bh close in on ⅓πr²h: 17.32, 18.86, 20, 20.71, 20.88 for 6, 8, 12, 24 and 48 sides, against ⅓πr²h ≈ 20.94.',
  }, async (ctx) => {
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.n = SD.auto[0];
    S.cone = sp.cone({ c: [0, 0, 0], r: SD.r, apex: [0, 0, SD.h], sides: S.n });
    S.base = sp.poly(polyN(S.n), { color: K.teal, width: 0, fill: K.teal, fillOpacity: 0.35 });
    S.dims = dimsOf(sp, [0, 0, 0], RIM_BASE, -60);
    S.ro = CH10.readout(ctx.scene, [
      { id: 'pyr', tex: `\\tfrac13 ${cB} ${cH}`, value: () => SD.pyr(S.n), dp: 2 },
      { id: 'cone', tex: `\\tfrac13 \\pi ${cR}^2 ${cH}`, value: SD.cone, dp: 2 },
    ], { place: 'top', size: ctx.narrow ? 15 : 18 });
    const st = (S.step = CH15.stepper(ctx.scene, { id: 'n', values: SD.values, start: S.n, label: 'n' }));
    st.lock();
    camNow(ctx, sidesBox(sp), ins(S.ro.inset(), st.inset()));
    await ctx.play(AnimGroup([S.cone.show({ runTime: 1.1 }), S.base.show({ runTime: 0.8 })]));
    for (const a of S.dims.show()) await ctx.play(a);
    await ctx.play(AnimGroup([S.ro.show(), st.show()]));
    for (const n of SD.auto.slice(1)) {
      await ctx.wait(0.4);
      S.n = n; st.setDraft(n);
      S.base.setPts(polyN(n));
      await ctx.play(S.cone.setSides(n, { runTime: 0.6 }));
    }
  });

  const CONE_THM = `A cone has volume \${${CONE_V}\\text{,}}$ where $${cR}$ is its base’s radius and $${cH}$ is the cone’s height.`;
  beat('cone-thm', {
    learn: 'So a cone holds ${V = \\tfrac13 \\pi r^2 h}$, a third of the cylinder with its radius and height. We state it without proof: the Cone Volume Theorem.',
    teach: 'Cone volume: ${V = \\tfrac13 \\pi r^2 h}$.',
    ask: 'What does the Cone Volume Theorem say, and how does a cone compare with a cylinder?',
    answer: 'A cone with base radius r and altitude h has volume V = ⅓πr²h: one third of the cylinder with the same radius and height (πr²h). Like the cylinder’s, it is stated without proof.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.step.hide());
    S.step = null;
    const q = (S.eq = eqsOf(ctx, ctx.narrow ? { place: 'top', offset: { top: () => (S.ro ? S.ro.inset().top : 0) } } : {}));
    await ctx.play(cam(ctx, sidesBox(sp), ctx.narrow ? q.inset() : ins(S.ro.inset(), q.inset()), 0.8));
    await ctx.play(q.add(`${cV} = \\tfrac13 ${cB} ${cH}`, { id: 'v' }).anim);
    await ctx.play(AnimGroup([q.replace('v', CONE_V, { extra: [S.ro.mobs[1]], key: [[cB, null]], runTime: 1.3 }), S.cone.setSides(0, { runTime: 1 }), S.base.hide({ runTime: 0.8 }),
      E.Transform(S.cone.base(), { fill: K.teal, fillOpacity: 0.3 }, { runTime: 0.8 })]));
    await ctx.play(S.ro.hide());
    S.ro = null;
    const c = (S.card = cardOf(ctx, 'Cone Volume Theorem', CONE_THM));
    await ctx.play(cam(ctx, sidesBox(sp), ins(c.inset(), q.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== doubling a cone's radius, its height, or both
  const DB = FIG.DBL;
  // the last point leaves room for the radius label below the rim's right end
  const dblPts = () => [...ring([0, 0, 0], DB.r[1]), [0, 0, DB.h[1] + 0.4], [DB.r[1] + 0.6, 0, 0], [DB.r[1] + 0.6, 0, -0.9]];
  const dblBox = (sp) => boxOf(sp, dblPts(), 0.4);
  const timesNow = () => DB.times(S.r, S.h);
  const dblRows = () => [
    { id: 'r', tex: cR, value: () => S.r, dp: 2 },
    { id: 'h', tex: cH, value: () => S.h, dp: 2 },
    { id: 'V', tex: CONE_V, value: () => `${num(DB.V(S.r, S.h))}\\pi` },
    { id: 'x', tex: `${cV} \\div \\text{starting } ${cV}`, value: () => timesNow(), dp: 2 },
  ];
  const DBL_OPTS = [{ id: 'x4', text: 'It becomes 4 times as big' }, { id: 'x2', text: 'It doubles' }, { id: 'x8', text: 'It becomes 8 times as big' }];
  const DBL_SAY = {
    x4: 'Yes. The radius is squared in ${\\tfrac13 \\pi r^2 h}$, so twice the radius gives $2^2 = 4$ times the volume.',
    x2: 'If the radius appeared once, yes. But $r$ is squared in ${\\tfrac13 \\pi r^2 h}$, so twice the radius gives $2^2 = 4$ times the volume.',
    x8: 'Only the radius doubles here, and $r$ is squared in ${\\tfrac13 \\pi r^2 h}$: $2^2 = 4$ times the volume, not 8.',
  };
  beat('double-q', {
    learn: 'This cone has radius $r$ and height $h$. Double its radius and keep its height. What happens to its volume? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Double the radius of a cone’s base and keep its height. What happens to its volume?',
    answer: 'It becomes 4 times as big: r is squared in V = ⅓πr²h, so 2r gives 2² = 4 times the volume (here 2.25π becomes 9π).',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.r = DB.r0; S.h = DB.h0;
    S.dcone = sp.cone({ c: [0, 0, 0], r: () => S.r, apex: () => [0, 0, S.h], baseFill: K.teal, fillOpacity: 0.25 });
    S.dO = sp.point([0, 0, 0], { size: 3.5 });
    S.dRad = sp.seg([0, 0, 0], () => [S.r, 0, 0], { color: K.lav, width: 2.5 });
    // the label sits just outside the rim at the radius's end, along the rim's outward normal there, so no edge crosses it at any width
    S.dRadLab = halo(sp.label(() => [S.r, 0, 0], 'r', { color: K.lav, size: 20, dir: -55, gap: 14 }));
    S.dAlt = sp.seg(() => [0, 0, S.h], [0, 0, 0], { color: K.gold, width: 2.5 });
    S.dAltLab = halo(sp.label(() => [0, 0, S.h * 0.55], 'h', { color: K.gold, size: 20, dir: 180, gap: 10 }));
    const w = (S.opts = options(ctx, DBL_OPTS));
    camNow(ctx, dblBox(sp), { bottom: w.inset().bottom });
    await ctx.play(S.dcone.show({ runTime: 1 }));
    await ctx.play(AnimGroup([S.dO.show({ runTime: 0.3 }), S.dRad.show({ runTime: 0.6 }), S.dRadLab.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.dAlt.show({ runTime: 0.6 }), S.dAltLab.show({ runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x4' });
    ctx.say(DBL_SAY[g] || DBL_SAY.x4, 'Twice the radius: 4 times the volume.');
    await ctx.play(w.reveal('x4'));
    S.ro = CH10.readout(ctx.scene, dblRows(), { place: 'top', size: ctx.narrow ? 15 : 18 });
    await ctx.play(AnimGroup([S.ro.show(), cam(ctx, dblBox(sp), ins(S.ro.inset(), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(ease(ctx, 'r', 2 * DB.r0, 1.4));
    S.dRadLab.setTex('2r');
    await ctx.play(AnimGroup([S.ro.flash('x'), S.dRadLab.flash()]));
    // the new radius 2r goes into the formula; squaring it, its 2 comes out in front as 2² = 4
    const n = ctx.narrow;
    // stacked under the readout at the top (a column on the right on a laptop, a line on a phone)
    const q = (S.eq = eqsOf(ctx, Object.assign({ offset: { top: () => (S.ro ? S.ro.inset().top : 0) } }, n ? { place: 'top', maxNarrow: 1 } : { place: 'right' })));
    await ctx.play(cam(ctx, dblBox(sp), n ? ins(q.inset(), { bottom: w.inset().bottom }) : ins(S.ro.inset(), q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add(`${cV} = \\tfrac13 \\pi (2 ${cR})^2 ${cH}`, { id: 'd' }).anim);
    await ctx.play(q.replace('d', `${cV} = 4 \\cdot \\tfrac13 \\pi ${cR}^2 ${cH}`, { key: [['2', '4']], runTime: 1.3 }));
  });

  // the two cases the caption asks for: the height alone (×2) and both (×8); the radius alone (×4) was the question before
  const foundText = (f) => `height alone: ${f.includes(2) ? '×2' : '?'},  both: ${f.includes(8) ? '×8' : '?'}`;
  beat('double', {
    learn: 'Drag the white dot on the rim to change $r$ and the one at the top to change $h$. Find what doubling the height does, and doubling both.',
    teach: 'Drag the white dots at the rim and at the top.',
    ask: 'What happens to a cone’s volume when its height is doubled, and when both its radius and its height are doubled?',
    answer: 'Twice the height: 2 times the volume (h appears once). Twice the radius: 4 times (r is squared). Both: 2 · 4 = 8 times.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    const n = ctx.narrow;
    if (!S.ro) S.ro = CH10.readout(ctx.scene, dblRows(), { place: 'top', size: n ? 15 : 18 });
    const found = (ctx.store.found || []).slice();
    S.counter = T(foundText(found), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    camNow(ctx, dblBox(sp), ins(S.ro.inset(), counterIns(ctx)));
    S.dRadLab.setTex('r');
    if (!ctx.rebuilding) await ctx.play(ease(ctx, 'r', DB.r0, 0.9));
    const trR = sp.track.segment([DB.r[0], 0, 0], [DB.r[1], 0, 0], { snaps: DB.snapR.map(DB.tR), snapTol: DB.tol / (DB.r[1] - DB.r[0]) });
    const trH = sp.track.segment([0, 0, DB.h[0]], [0, 0, DB.h[1]], { snaps: DB.snapH.map(DB.tH), snapTol: DB.tol / (DB.h[1] - DB.h[0]) });
    sp.spot('r3', [3, 0, 0]); sp.spot('r15', [1.5, 0, 0]); sp.spot('h6', [0, 0, 6]); sp.spot('h3', [0, 0, 3]);
    const hr = (S.hr = CH10.handle(ctx.scene, sp.view().project([S.r, 0, 0]), { id: 'r', label: '', project: trR, valueText: () => `radius ${num(S.r)}` }));
    const hh = (S.hh = CH10.handle(ctx.scene, sp.view().project([0, 0, S.h]), { id: 'h', label: '', project: trH, valueText: () => `height ${num(S.h)}` }));
    hr.on('change', (v) => { S.r = DB.r[0] + (DB.r[1] - DB.r[0]) * trR.param(v.p); ctx.scene.requestRender(); });
    hh.on('change', (v) => { S.h = DB.h[0] + (DB.h[1] - DB.h[0]) * trH.param(v.p); ctx.scene.requestRender(); });
    const DONE_SAY = ['Twice the height: 2 times the volume. Twice the radius: 4 times. Both: $2 \\cdot 4 = 8$ times, since $r$ is squared and $h$ is not.', 'Height: ×2; radius: ×4; both: ×8.'];
    const done = () => { const f = ctx.store.found || []; return f.includes(2) && f.includes(8); };
    const release = () => {
      const x = timesNow(), f = ctx.store.found || [];
      for (const k of [2, 8]) if (Math.abs(x - k) < 1e-6 && !f.includes(k)) f.push(k);
      ctx.store.found = f;
      ctx.store.rh = [S.r, S.h];
      S.counter.setContent(foundText(f));
      if (done()) sayNow(ctx, ...DONE_SAY);
      ctx.poke();
    };
    hr.on('release', release); hh.on('release', release);
    if (ctx.rebuilding) {
      const rh = ctx.store.rh || [2 * DB.r0, 2 * DB.h0];
      S.r = rh[0]; S.h = rh[1];
      hr.setDraft(sp.view().project([S.r, 0, 0])); hh.setDraft(sp.view().project([0, 0, S.h]));
      S.r = rh[0]; S.h = rh[1];
      S.counter.setContent(foundText(ctx.store.found && ctx.store.found.length ? ctx.store.found : [2, 8]));
      if (!S.ro.mobs[0].scene) S.ro.show().finish();
      hr.lock(); hh.lock();
      ctx.say(...DONE_SAY);
      return;
    }
    await ctx.play(AnimGroup([hr.show(), hh.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.explore({ done });
    hr.lock(); hh.lock();
    await moveOn(ctx);
  });

  // ================================================================== the lateral surface cut and flattened
  const UN = FIG.UNR;
  const FLAT_VIEW = { yaw: 0, pitch: 0 };
  const unPts = () => [...ring([0, 0, 0], UN.r), ...ring([0, 0, UN.h], UN.r), [0, 0, UN.h + 0.4]];
  const flatPts = () => [[-UN.width / 2, UN.r, -2 * UN.r], [UN.width / 2, UN.r, UN.h + 2 * UN.r], [-UN.width / 2, UN.r, -0.6]];
  // the flattened sheet: its fill, its top edge, its two cut edges and its bottom edge, solid where seen and dashed gray where the sheet hides it
  function sheetOf(sp) {
    const L = Math.PI * UN.r, N = 72;
    const sAt = (i) => -L + 2 * L * i / N;
    const pr = (p) => sp.view().project(p);
    const fill = new E.PathMob([], { closed: true, stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.25, z: 2 });
    fill.addUpdater((m) => {
      const t = S.ut, bot = [], top = [];
      for (let i = 0; i <= N; i++) { bot.push(pr(UN.pt(sAt(i), 0, t))); top.push(pr(UN.pt(sAt(N - i), UN.h, t))); }
      m.pts = [...bot, ...top];
    });
    const topEdge = new E.PathMob([], { stroke: K.text, width: 2, z: 6 });
    topEdge.addUpdater((m) => { m.pts = [...Array(N + 1).keys()].map((i) => pr(UN.pt(sAt(i), UN.h, S.ut))); });
    const cuts = [-L, L].map((s) => { const m = new E.PathMob([], { stroke: K.text, width: 2, z: 6 }); m.addUpdater(() => { m.pts = [pr(UN.pt(s, 0, S.ut)), pr(UN.pt(s, UN.h, S.ut))]; }); return m; });
    const seen = new Multi({ stroke: K.text, width: 2, z: 6 }), hid = new Multi({ stroke: K.muted, width: 1.5, dash: '6 5', z: 3 });
    seen.addUpdater(() => {
      const w = sp.view().toViewer(), a = [], b = [];
      let cur = null, curH = null;
      for (let i = 0; i <= N; i++) {
        const s = sAt(i), h = UN.hidden(s, S.ut, w), p = pr(UN.pt(s, 0, S.ut));
        if (h !== curH) { if (cur && cur.length) { cur.push(p); (curH ? b : a).push(cur); } cur = [p]; curH = h; } else cur.push(p);
      }
      if (cur && cur.length > 1) (curH ? b : a).push(cur);
      seen.subs = a; hid.subs = b;
    });
    return { mobs: [fill, topEdge, ...cuts, seen, hid], fill, topEdge, cuts, seen, hid };
  }
  // the two lids: circles that swing from the cylinder's ends into the plane of the sheet
  function lidsOf(sp) {
    const at = (k, a, b) => () => v3.lerp(a, b, S[k]);
    const nrm = (k) => () => v3.norm(v3.lerp([0, 0, 1], [0, -1, 0], S[k] < 1 ? Math.max(S[k], 1e-3) : 1));
    const mk = (a, b) => sp.circle3(at('lid', a, b), nrm('lid'), UN.r, { color: K.text, fill: K.teal, fillOpacity: 0 });
    return [mk([0, 0, UN.h], UN.lidTop), mk([0, 0, 0], UN.lidBot)];
  }
  const UNROLL_OPTS = [{ id: 'rect', text: 'A rectangle' }, { id: 'circle', text: 'A circle' }, { id: 'para', text: 'A slanted parallelogram' }];
  const UNROLL_SAY = {
    rect: 'Yes. It is $h$ tall all the way across, and as long as the way around the base: the circumference $2\\pi r$.',
    circle: 'The circles are the bases. The curved surface opens into a rectangle: $h$ tall, and as long as the circumference $2\\pi r$.',
    para: 'A right cylinder’s cut runs straight up, perpendicular to the bases, so the corners are right angles: a rectangle.',
  };
  beat('wrap-need', {
    learn: 'How much material wraps a cylinder’s lateral surface? Our area formulas are for flat shapes, and this surface is curved.',
    teach: 'Goal: the area of the curved side.',
    ask: 'Why can’t our area formulas measure a cylinder’s lateral surface directly?',
    answer: 'They are for flat shapes such as rectangles, triangles and circles, and the lateral surface of a cylinder is curved.',
  }, async (ctx) => {
    if (S.ro) { await ctx.play(S.ro.hide()); S.ro = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.ut = 0; S.lid = 0;
    S.ucyl = sp.cylinder({ c: [0, 0, 0], r: UN.r, h: UN.h, lateralFill: K.peri, fillOpacity: 0.25 });
    camNow(ctx, boxOf(sp, unPts(), 0.6));
    await ctx.play(S.ucyl.show({ runTime: 1 }));
    await ctx.play(E.Indicate(S.ucyl.lateral(), { scale: 1.04, runTime: 0.9 }));
  });

  beat('unroll-q', {
    learn: 'Cut this right cylinder’s lateral surface along the gray line and flatten it out. What shape do you get? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Cut the lateral surface of a right cylinder straight down and flatten it out. What shape is it?',
    answer: 'A rectangle: h tall all the way across, and as long as the way around the base, the circumference 2πr.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.cutLine = sp.seg([0, -UN.r, 0], [0, -UN.r, UN.h], { color: K.muted, width: 2.5 });
    const w = (S.opts = options(ctx, UNROLL_OPTS));
    await ctx.play(cam(ctx, boxOf(sp, unPts(), 0.6), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(S.cutLine.show({ runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'rect' });
    ctx.say(UNROLL_SAY[g] || UNROLL_SAY.rect, 'A rectangle, 2πr long and h tall.');
    await ctx.play(w.reveal('rect'));
    // the cylinder gives way to its pieces: the sheet (still rolled up) and two lids
    const sh = (S.sheet = sheetOf(sp));
    S.lids = lidsOf(sp);
    S.ucyl.destroy(); S.cutLine.destroy();
    ctx.scene.add(...sh.mobs);
    for (const l of S.lids) l.place();
    const fb = boxAt(sp, FLAT_VIEW, [...flatPts(), ...unPts()], 0.4);
    await ctx.play(AnimGroup([ease(ctx, 'ut', 1, 2.4), sp.turnTo(FLAT_VIEW, { runTime: 2.4 }), cam(ctx, fb, { bottom: w.inset().bottom }, 2.4)]));
    await ctx.play(AnimGroup([ease(ctx, 'lid', 1, 1.2), cam(ctx, boxAt(sp, FLAT_VIEW, flatPts(), 0.4), { bottom: w.inset().bottom }, 1.2)]));
    S.lab2pir = halo(sp.label([-UN.width / 4, UN.r, 0], '2\\pi r', { color: K.text, size: 20, dir: -90, gap: 10 }));
    // the h edge on the right, or on the left on a phone, where the right edge runs close to the Continue zone; its label on its right
    const hx = ctx.narrow ? -UN.width / 2 : UN.width / 2;
    S.hEdge = sp.seg([hx, UN.r, 0], [hx, UN.r, UN.h], { color: K.gold, width: 3 });
    S.labH = halo(sp.label([hx, UN.r, UN.h / 2], 'h', { color: K.gold, size: 20, dir: 0, gap: 10 }));
    await ctx.play(AnimGroup([S.lab2pir.show({ runTime: 0.5 }), S.hEdge.show({ runTime: 0.5 }), S.labH.show({ runTime: 0.5 })]));
  });

  const flatBox = (sp) => boxOf(sp, flatPts(), 0.4);
  beat('lat-area', {
    learn: 'As for prisms, the area of the curved side is the cylinder’s lateral area. Here it is the rectangle’s area: ${2\\pi r \\cdot h = 2\\pi r h}$.',
    teach: 'Lateral area: ${2\\pi r h}$.',
    ask: 'What is the lateral area of a right cylinder with radius r and height h?',
    answer: '2πrh: the lateral surface flattens into a rectangle 2πr long (the circumference of a base) and h tall.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, flatBox(sp), q.inset(), 0.7));
    await ctx.play(E.Indicate(S.sheet.fill, { scale: 1.04, runTime: 0.8 }));
    await ctx.play(q.add('\\phantom{x}', { id: 'la', runTime: 0.2 }).anim);
    // 2 pi r flies in from the long side's label, h from the short side's
    await ctx.play(q.replace('la', `${col(K.peri, '\\text{lateral area}')} = 2\\pi ${cR} \\, ${cH}`, { extra: [S.lab2pir.label, S.labH.label], runTime: 1.4 }));
  });

  beat('total-area', {
    learn: 'Add the two round bases, each with area $\\pi r^2$, and you get the cylinder’s total area: ${2\\pi r h + 2\\pi r^2}$.',
    teach: 'Total area: ${2\\pi r h + 2\\pi r^2}$.',
    ask: 'What is the total area of a right cylinder with radius r and height h?',
    answer: '2πrh + 2πr²: the lateral area 2πrh plus the two bases, each a circle of area πr².',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    S.lidLabs = [UN.lidTop, UN.lidBot].map((c) => halo(sp.label(c, PIR2, { color: K.text, size: 18, gap: 0 })));
    await ctx.play(AnimGroup([...S.lids.map((l) => E.Transform(l.fillMob, { fillOpacity: 0.35 }, { runTime: 0.7 })), ...S.lidLabs.map((l) => l.show({ runTime: 0.6 }))]));
    await ctx.play(q.add(`\\text{total area} = 2\\pi ${cR} \\, ${cH} + 2 \\cdot ${PIR2}`, { id: 'ta' }).anim);
    await ctx.play(q.replace('ta', `\\text{total area} = 2\\pi ${cR} \\, ${cH} + 2\\pi ${cR}^2`, { runTime: 1.2 }));
  });

  // ================================================================== your turn: the hourglass
  const YT = FIG.YT;
  // the radius runs to the back right of the top rim, so its label sits outside the rim, above the picture, where no edge crosses it
  const YT_RIM = [YT.r * Math.cos(60 * FIG.RAD), YT.r * Math.sin(60 * FIG.RAD), YT.h];
  const ytPts = () => [...ring([0, 0, 0], YT.r), ...ring([0, 0, YT.h], YT.r), [YT.r + 1.4, 0, YT.h / 2], [0, 0, YT.h + 0.5], [YT_RIM[0] * 1.6, YT_RIM[1] * 1.6, YT.h + 0.3]];
  const YT_OPTS = [{ id: 'v16', text: '16π cubic inches' }, { id: 'v8', text: '8π cubic inches' }, { id: 'v20', text: '20π cubic inches' }];
  const YT_SAY = {
    v16: 'Yes. The cylinder holds ${\\pi \\cdot 2^2 \\cdot 6 = 24\\pi}$. Each cone is 3 tall: ${\\tfrac13 \\pi \\cdot 2^2 \\cdot 3 = 4\\pi}$. So ${24\\pi - 8\\pi = 16\\pi}$.',
    v8: 'Each cone is only 3 tall, half the cylinder, so each holds $4\\pi$, not $8\\pi$. The space: ${24\\pi - 2 \\cdot 4\\pi = 16\\pi}$.',
    v20: 'That takes away just one cone. There are two, each $4\\pi$: ${24\\pi - 8\\pi = 16\\pi}$.',
  };
  beat('your-turn', {
    learn: 'Your turn. An hourglass: two identical cones in a right cylinder 6 inches tall, radius 2 inches. How much space is around the cones?',
    teach: 'Tap one of the three volume boxes below.',
    ask: 'An hourglass is two identical cones inside a right cylinder 6 inches tall with base radius 2 inches; the cones’ vertices meet at the center. How much space is left in the cylinder around the cones?',
    answer: '16π cubic inches: the cylinder holds π · 2² · 6 = 24π; each cone is 3 inches tall and holds ⅓π · 2² · 3 = 4π; 24π − 2 · 4π = 16π. (8π comes from making each cone 6 tall.)',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.hg = sp.carve({ c: [0, 0, 0], r: YT.r, h: YT.h, solidOpacity: 0.12, coneFill: K.pink, coneOpacity: 0.4 });
    S.yRad = sp.seg([0, 0, YT.h], YT_RIM, { color: K.lav, width: 2.5 });
    S.yRadLab = halo(sp.label(YT_RIM, '2\\text{ in}', { color: K.lav, size: 18, dir: 40, gap: 14 }));
    const hx = YT.r + 0.7;
    S.yH = sp.seg([hx, 0, 0], [hx, 0, YT.h], { color: K.gold, width: 2.5 });
    S.yHLab = halo(sp.label([hx, 0, YT.h / 2], '6\\text{ in}', { color: K.gold, size: 18, dir: 0, gap: 10 }));
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, boxOf(sp, ytPts(), 0.5), { bottom: w.inset().bottom });
    await ctx.play(S.hg.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.yRad.show({ runTime: 0.5 }), S.yRadLab.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.yH.show({ runTime: 0.6 }), S.yHLab.show({ runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'v16' });
    ctx.say(YT_SAY[g] || YT_SAY.v16, 'The space between: 16π cubic inches.');
    await ctx.play(w.reveal('v16'));
    await ctx.play(S.hg.flash());
  });

  beat('your-turn-why', {
    learn: 'The trap is the cones’ height: they meet in the middle, so each is 3 inches tall, not 6. Each holds $4\\pi$, and the space between holds $16\\pi$.',
    teach: 'Each cone is 3 tall, not 6.',
    ask: 'Why is 8π a tempting answer, and why is it wrong?',
    answer: '8π comes from giving each cone the cylinder’s full height 6 (⅓π · 4 · 6 = 8π each, 24π − 16π = 8π). The vertices meet at the center, so each cone is only 3 tall and holds 4π: 24π − 8π = 16π.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boxOf(sp, ytPts(), 0.5), q.inset(), 0.6));
    S.cAlt = sp.seg([0, 0, YT.h / 2], [0, 0, 0], { color: K.gold, width: 3 });
    S.cAltMark = sp.right([0, 0, 0], [0, 0, 1], [1, 0, 0], { size: 0.3, color: K.gold });
    S.cAltLab = halo(sp.label([0, 0, YT.h / 4], '3', { color: K.gold, size: 19, dir: 180, gap: 10 }));
    await ctx.play(AnimGroup([S.cAlt.show({ runTime: 0.8 }), S.cAltMark.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.cAltLab.show({ runTime: 0.4 }), S.yH.flash(), E.Indicate(S.yHLab.label, { scale: 1.3, runTime: 0.8 })]));
    await ctx.play(q.add(`\\text{cylinder: } \\pi \\cdot ${col(K.lav, '2')}^2 \\cdot ${col(K.gold, '6')} = 24\\pi`, { id: 'cy' }).anim);
    await ctx.play(q.add(`\\text{each cone: } \\tfrac13 \\pi \\cdot ${col(K.lav, '2')}^2 \\cdot ${col(K.gold, '3')} = 4\\pi`, { id: 'co' }).anim);
    await ctx.play(q.add(`\\text{space} = 24\\pi - 2 \\cdot 4\\pi`, { id: 'sp' }).anim);
    await ctx.play(q.replace('sp', `\\text{space} = 16\\pi`, { runTime: 1.2 }));
  });

  // ================================================================== back to the painting (hook resolved)
  const RESOLVE_SAY = {
    never: 'You said never, and that’s right. Seen from above, the street is a flat strip between parallel lines, the same width all along.',
    other: 'They never meet. Seen from above, the street is a flat strip between parallel lines, the same width all along.',
  };
  // three gray arrows across the strip, each showing the same width
  const widthArrows = (L, ctx) => {
    const s = L.strip, xs = [s[0][0], s[1][0]], y0 = s[0][1], y1 = s[2][1];
    const hk = 0.28;
    return [0.2, 0.5, 0.8].map((f) => {
      const y = y0 + (y1 - y0) * f, a = [xs[0] + 0.12, y], b = [xs[1] - 0.12, y];
      return E.Poly([[a[0] + hk, y + hk * 0.7], a, [a[0] + hk, y - hk * 0.7], a, b, [b[0] - hk, y + hk * 0.7], b, [b[0] - hk, y - hk * 0.7]], { stroke: K.muted, width: 1.5, z: 7 });
    });
  };
  beat('resolve', {
    learn: RESOLVE_SAY.other,
    teach: 'The street’s edges are parallel.',
    ask: 'Back to the painting: do the street’s edges really meet at the horizon?',
    answer: 'No. Seen from straight above, the street is a flat strip between parallel lines, the same width all along; they only look as if they meet.',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    const g = S.streetGuess;
    ctx.say(g === 'never' ? RESOLVE_SAY.never : RESOLVE_SAY.other, 'The street’s edges are parallel.');
    S.strip = 0;
    const P = (S.paint = paintOf(ctx));
    const w = (S.opts = options(ctx, STREET_OPTS));
    w.setDraft(g); w.lock();
    S.note = standIn(ctx);
    camNow(ctx, P.L.box, ins(topIns(ctx), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([LaggedStart(P.all.map((m) => E.Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), w.show(), FadeIn(S.note, { runTime: 0.4 })]));
    // from above there is no tower and no horizon: only the street, opening into a strip
    await ctx.play(fadeOf(P.tall, 0.6));
    await ctx.play(ease(ctx, 'strip', 1, 1.6));
    S.arrows = widthArrows(P.L, ctx);
    await ctx.play(LaggedStart(S.arrows.map((m) => E.Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(w.reveal('never'));
  });

  const RC = PT.roofCone;
  beat('resolve-roof', {
    learn: 'The edges only seem to meet, because far things look small. The roof is truly a cone: every segment from its rim runs to one vertex.',
    teach: 'The roof is a cone; the street is flat.',
    ask: 'Why do the street’s edges seem to meet, and what is the roof really?',
    answer: 'Far things look small, so the parallel edges seem to close in toward the horizon. The roof is a solid, a cone: every segment from its circular rim runs to one vertex.',
  }, async (ctx) => {
    ctx.say();
    const P = S.paint;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(AnimGroup([fadeOf(S.arrows, 0.4), cam(ctx, P.L.box, topIns(ctx), 0.6)]));
    await ctx.play(ease(ctx, 'strip', 0, 1.3));
    await ctx.play(FadeIn(P.tall, { runTime: 0.6 }));
    // the roof's triangle becomes a cone seen almost edge-on, then turns a little to show it is a solid
    const L = P.L, at = [(L.roof[0][0] + L.roof[1][0]) / 2, L.roof[0][1]];
    const sp = newSpace(ctx, { yaw: -30, pitch: 2, at });
    S.roof = sp.cone({ c: [0, 0, 0], r: RC.r, apex: [0, 0, RC.h] });
    await ctx.play(AnimGroup([FadeOut(P.roof, { runTime: 0.6 }), S.roof.sweep({ runTime: 2 })]));
    await ctx.play(sp.turnTo({ yaw: -10, pitch: 26 }, { runTime: 1.4 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A cone is built like a pyramid, and a cylinder like a prism, on circular regions. Each is right when its axis is perpendicular to its base.',
    `Cylinder Volume Theorem: \${${CYL_V}}$. Cone Volume Theorem: \${${CONE_V}}$, one third of the cylinder.`,
    `A right cylinder’s lateral surface flattens into a rectangle: lateral area $2\\pi ${cR} ${cH}$, total area \${2\\pi ${cR} ${cH} + 2\\pi ${cR}^2}$.`,
  ];
  beat('takeaway', {
    learn: 'Keep these: cones and cylinders as round pyramids and prisms, their volumes, and a cylinder’s lateral and total areas.',
    teach: 'Takeaway: ${V = \\pi r^2 h}$ and ${V = \\tfrac13 \\pi r^2 h}$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A cone is built like a pyramid, and a cylinder like a prism, on circular regions; each is right when its axis is perpendicular to its base. A cylinder holds V = πr²h and a cone V = ⅓πr²h, one third of the cylinder. A right cylinder’s lateral area is 2πrh and its total area 2πrh + 2πr².',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.9 }));
  });

  const BL = FIG.BALL;
  beat('teaser', {
    learn: 'Next: at 81, Luke Roberts began collecting string and wound it into a ball 3 feet across. How heavy would such a ball be?',
    teach: 'Next: spheres.',
    ask: 'A ball of string is 3 feet across. What would we need to know to find how heavy it is?',
    answer: 'Its volume: the next lesson finds the volume (and the surface area) of a sphere.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 16 });
    S.ball = sp.sphere({ c: [0, 0, 0], r: BL.r });
    S.diam = sp.seg([-BL.r, 0, 0], [BL.r, 0, 0], { color: K.text, width: 2 });
    S.diamLab = halo(sp.label([0, 0, 0], '3\\text{ ft}', { color: K.text, size: 19, dir: 90, gap: 20 }));
    S.note = noteAt(ctx, ctx.narrow ? 'Standing in for a photo of Luke Roberts and his ball' : 'Standing in for a photograph of Luke Roberts and his ball of string');
    camNow(ctx, boxOf(sp, [[-BL.r, 0, 0], [BL.r, 0, 0], [0, 0, BL.r], [0, 0, -BL.r]], 1.2), topIns(ctx));
    await ctx.play(S.ball.show({ runTime: 1.1 }));
    await ctx.play(AnimGroup([S.diam.show({ runTime: 0.5 }), S.diamLab.show({ runTime: 0.5 }), FadeIn(S.note, { runTime: 0.5 })]));
  });

  root.LESSON = {
    title: 'Cylinders and Cones', beats,
    tint: [['V', K.pink, 'tex'], ['B', K.teal, 'tex'], ['h', K.gold, 'tex'], ['r', K.lav, 'tex'], ['R', K.teal, 'tex'],
      ['base', K.teal, 'text'], ['bases', K.teal, 'text'], ['altitude', K.gold, 'text'], ['lateral surface', K.peri, 'text'], ['lateral area', K.peri, 'text'],
      ['cross section', K.teal, 'text'], ['cross sections', K.teal, 'text']],
  };
})(window);
