// "Pyramids": the opening quote, then the beats, written for someone meeting pyramids for the first time: every object is
// on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (pyramid) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal a base, its area B, R and every cross section; gold the altitude and its length h; violet the
// lateral faces and the lateral area; pink the volume V. Edges, points and lengths white; planes and hidden edges gray. The
// learner's guess yellow, the truth blue; green and red only mean right and wrong.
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
    S.eq = null; S.opts = null; S.card = null;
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
  const cV = col(K.pink, 'V'), cB = col(K.teal, 'B'), cH = col(K.gold, 'h');
  const THIRD = `${cV} = \\tfrac13 ${cB} ${cH}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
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
  const standIn = (ctx) => noteAt(ctx, ctx.narrow ? 'Standing in for a photo of the Great Pyramid' : 'A drawing standing in for a photograph of the Great Pyramid, Egypt');
  const num = (v) => CH10.num(v, { dp: 2 });
  // a dark halo around a label's text, so an edge or a fill behind it does not cross it
  const halo = (lab) => {
    const L = lab.label, set = (el) => { el.style.textShadow = '0 0 5px #000, 0 0 3px #000, 0 0 1px #000'; return el; };
    if (L.el) set(L.el);
    const make = L.createEl.bind(L);
    L.createEl = () => set(make());
    return lab;
  };
  // short tick marks across a segment's middle, as equal-length marks (horizontal, across the segment's own direction)
  const tick = (sp, a, b, o = {}) => {
    const m = v3.mid(a, b), d = v3.sub(b, a);
    let c = v3.cross(d, [0, 0, 1]);
    if (v3.len(c) < 1e-9) c = [1, 0, 0];
    c = v3.scale(v3.norm(c), o.len || 0.16);
    return sp.seg(v3.sub(m, c), v3.add(m, c), { color: o.color || K.text, width: 2 });
  };

  // the edges lit one by one, each numbered in gray with a dark halo. Each number takes the spot, along its edge and on either
  // side of it, that stays farthest from every edge on screen, from the corners and the name P beside the last point, and from
  // the numbers already placed; a spot over the base (where its back edges show through) counts as more crowded.
  // `off` is how far (in world units) a number's middle sits from its edge: its gap and half its size, from the camera's scale
  const countEdges = (sp, pts, order, runTime = 3, off = 0.3) => {
    const each = runTime / order.length, v = sp.view(), q = pts.map((p) => v.project(p));
    const base = q.slice(0, -1), top = q[q.length - 1];
    const inBase = (c) => {
      let inside = false;
      for (let i = 0, j = base.length - 1; i < base.length; j = i++) {
        const a = base[i], b = base[j];
        if ((a[1] > c[1]) !== (b[1] > c[1]) && c[0] < ((b[0] - a[0]) * (c[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    };
    const marks = [...q, [top[0] + 0.35, top[1]]];
    const segDist = (c, a, b) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      const t = L < 1e-12 ? 0 : Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L));
      return Math.hypot(c[0] - a[0] - t * dx, c[1] - a[1] - t * dy);
    };
    const placed = [];
    const items = order.map(([i, j], n) => {
      const a = q[i], b = q[j], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nrm = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
      let best = null;
      // a lateral edge's number stays off the crowded end at P
      for (const t of (j === pts.length - 1 ? [0.45, 0.3, 0.6, 0.2] : [0.5, 0.35, 0.65, 0.22, 0.78])) for (const sg of [1, -1]) {
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], c = [m[0] + sg * nrm[0] * off, m[1] + sg * nrm[1] * off];
        const score = Math.min(...order.map(([x, y]) => segDist(c, q[x], q[y])), ...marks.map((pp) => Math.hypot(c[0] - pp[0], c[1] - pp[1]) * 0.7),
          ...placed.map((pp) => Math.hypot(c[0] - pp[0], c[1] - pp[1]) * 0.6)) * (inBase(c) ? 0.6 : 1);
        if (!best || score > best.score + 1e-9) best = { score, t, c, dir: Math.atan2(sg * nrm[1], sg * nrm[0]) / FIG.RAD };
      }
      placed.push(best.c);
      const at = v3.lerp(pts[i], pts[j], best.t);
      return { lit: sp.seg(pts[i], pts[j], { color: K.text, width: 3.5 }), lab: halo(sp.label(at, String(n + 1), { color: K.light, size: 15, dir: best.dir, gap: 7 })) };
    });
    return { mobs: items, show: () => E.Succession(items.map((it) => AnimGroup([it.lit.show({ runTime: each }), it.lab.show({ runTime: each })]))),
      hide: () => AnimGroup(items.flatMap((it) => [it.lit.hide({ runTime: 0.4 }), it.lab.hide({ runTime: 0.4 })])) };
  };

  // ================================================================== the Great Pyramid (hook)
  const GP = FIG.GREAT;
  const greatWorld = (ctx) => {
    const sp = newSpace(ctx);
    S.gp = sp.pyramid(GP.base, GP.apex, { hidden: 'dash', fill: K.text, fillOpacity: 0.1 });
    return sp;
  };
  const greatBox = (sp, extra = []) => boxOf(sp, [...GP.base, GP.apex, ...boxPts(GP.box.corner, GP.box.dims), ...extra], 0.6);
  // the gray notes: a column right of the pyramid on a wide stage, rows under the stand-in line on a narrow one
  const notesOf = (ctx) => {
    const u = ctx.uiScale, n = ctx.narrow, size = n ? 13 : 15;
    if (n) return { mobs: GP.notes.map((s, k) => T(s, topAt(ctx, k + 1), { size, color: K.muted })), inset: topIns(ctx, GP.notes.length + 1) };
    const wMax = Math.max(...GP.notes.map((s) => W.measure(s, { size: size * u }).w));
    const x = ctx.size.w - ctx.insets.right - wMax - 18 * u;
    const mid = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2, row = 26 * u;
    const mobs = GP.notes.map((s, k) => T(s, [x, mid + (k - (GP.notes.length - 1) / 2) * row], { size, color: K.muted, align: 'left' }));
    return { mobs, inset: ins(topIns(ctx), { right: Math.round(wMax + 36 * u) }) };
  };

  beat('pyramid', {
    learn: 'The Great Pyramid in Egypt, over 4,000 years old and built of over 2 million stone blocks, is the largest geometric solid people have made.',
    teach: 'The Great Pyramid in Egypt.',
    ask: 'What is the Great Pyramid, and how big is it?',
    answer: 'The largest geometric solid people have ever built, in Egypt, over 4,000 years old: as tall as a 40-story building, covering over 13 acres, made of over 2 million stone blocks of 2 to 150 tons each.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = greatWorld(ctx);
    const nt = (S.notes = notesOf(ctx));
    camNow(ctx, greatBox(sp), nt.inset);
    S.note = standIn(ctx);
    await ctx.play(S.gp.show({ runTime: 1.4, lag: 0.12 }));
    await ctx.play(FadeIn(S.note, { runTime: 0.5 }));
    await ctx.play(LaggedStart(nt.mobs.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.6 }));
  });

  const BOX_OPTS = [{ id: 'third', text: 'One third' }, { id: 'half', text: 'One half' }, { id: 'twothirds', text: 'Two thirds' }];
  beat('box-q', {
    learn: 'Put it in a box with the same floor and height. What part of the box does the pyramid fill? Tap one of the three fractions below.',
    teach: 'Tap one of the three fractions below.',
    ask: 'Put the pyramid in a box with the same square floor and the same height. What fraction of the box does the pyramid fill?',
    answer: 'Held until the end: one third. The box holds Bh and the pyramid ⅓Bh (the Pyramid Volume Theorem), so the space around it holds twice the pyramid.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(fadeOf(S.notes.mobs, 0.4));
    S.box = sp.box(GP.box.corner, GP.box.dims, { names: false, color: K.muted, width: 1.5, hidden: 'dash' });
    const w = (S.opts = options(ctx, BOX_OPTS));
    await ctx.play(cam(ctx, greatBox(sp), ins(topIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(S.box.show({ runTime: 1 }));
    await ctx.play(w.show());
    S.boxGuess = await ctx.ask(w, { default: 'third' });
    ctx.say('Your guess is saved; we’ll return to it at the end. To answer it, we first need to get to know pyramids.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([w.hide(), cam(ctx, greatBox(sp), topIns(ctx), 2)]));
    S.opts = null;
  });

  // ================================================================== pyramids on different bases
  const SH = FIG.SHAPES;
  beat('shapes', {
    learn: 'The Egyptians always built on squares, but a pyramid can stand on any polygon: a triangle, a square, a pentagon and more.',
    teach: 'Pyramids on three kinds of base.',
    ask: 'Must a pyramid stand on a square?',
    answer: 'No. The Egyptians always used squares, but a pyramid can stand on any polygon: a triangle, a square, a pentagon and so on.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    const fill = { base: { color: K.teal, opacity: 0.35 } };
    S.shapes = SH.list.map((s) => sp.pyramid(FIG.ngon(s.n, s.r, s.rot, s.c), [s.c[0], s.c[1], SH.h], { hidden: 'dash', faceFill: fill }));
    S.words = SH.list.map((s) => sp.label([s.c[0], s.c[1] - s.r, 0], `\\text{${s.word}}`, { color: K.muted, size: 16, dir: -90, gap: 12 }));
    const pts = SH.list.flatMap((s) => [...FIG.ngon(s.n, s.r, s.rot, s.c), [s.c[0], s.c[1], SH.h], [s.c[0], s.c[1] - s.r - 0.9, 0]]);
    camNow(ctx, boxOf(sp, pts, 0.5));
    await ctx.play(LaggedStart(S.shapes.map((p) => p.show({ runTime: 1 })), { lagRatio: 0.45 }));
    await ctx.play(LaggedStart(S.words.map((l) => l.show({ runTime: 0.4 })), { lagRatio: 0.4 }));
  });

  // ================================================================== the recipe: plane A, R, P
  const RC = FIG.REC;
  // a phone frames a smaller patch of plane A, so the pyramid itself fills the stage's width
  const recPatch = () => S.recPatch || RC.patch;
  const recPts = () => { const pa = recPatch(); return [...pa.a.flatMap((a) => pa.b.map((b) => [a, b, 0])), RC.P, v3.add(RC.P, [0, 0, 0.5])]; };
  const recBox = (sp) => boxOf(sp, recPts(), S.recPatch === RC.patchN ? 0.1 : 0.3);
  const R_MID = [0, 0, 0];
  beat('setup', {
    learn: 'Here is how a pyramid is made. Start with plane A, a polygonal region R in it (a pentagon with its inside), and a point P not in plane A.',
    teach: 'Plane A, a region R in it, a point P off it.',
    ask: 'What do we start from to make a pyramid?',
    answer: 'A plane (plane A), a polygonal region R in it (here a pentagon together with its inside), and a point P that is not in the plane.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, RC.view);
    S.recPatch = ctx.narrow ? RC.patchN : RC.patch;
    S.pA = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: S.recPatch.a, b: S.recPatch.b }, { name: 'A' });
    S.R = sp.poly(RC.R, { color: K.teal, width: 2.5, fill: K.teal, fillOpacity: 0.3 });
    S.Rname = sp.label(R_MID, 'R', { color: K.teal, size: 20, gap: 0 });
    S.P = sp.point(RC.P, { name: 'P', dir: 0 });
    camNow(ctx, recBox(sp));
    await ctx.play(S.pA.show({ runTime: 0.8 }));
    await ctx.play(S.R.show({ runTime: 0.9 }));
    await ctx.play(S.Rname.show({ runTime: 0.4 }));
    await ctx.play(S.P.show({ runTime: 0.5 }));
  });

  beat('recipe', {
    learn: 'Now join P to every point of R with a segment: to each corner, to every point on the edges and to every point inside.',
    teach: 'Join P to every point of R.',
    ask: 'How do we build the pyramid from R and P?',
    answer: 'Join P to every point of R with a segment: the corners, the points on the edges and the points inside.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.Rname.hide({ runTime: 0.3 }));
    S.pyr = sp.pyramid(RC.R, RC.P, { hidden: 'dash' });
    await ctx.play(S.pyr.sweep({ runTime: 2.2 }));
    await ctx.play(AnimGroup([S.R.hide({ runTime: 0.5 }), S.pyr.fillFace('base', K.teal, { opacity: 0.3 })]));
  });

  const cR = col(K.teal, 'R');
  const PYR_TEXT = `Take a plane, a polygonal region $${cR}$ in it, and a point $P$ not in that plane. All the segments joining $P$ to a point of $${cR}$ make up a pyramid.`;
  beat('pyr-def', {
    learn: 'All those segments together make up a pyramid. A prism slides R to another plane; a pyramid gathers R to a single point.',
    teach: 'Pyramid: every point of R joined to P.',
    ask: 'What is a pyramid, and how does it differ from a prism?',
    answer: 'All the segments joining a point P to the points of a polygonal region R in a plane that does not contain P. A prism slides R to a parallel plane; a pyramid gathers R to one point.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const c = (S.card = cardOf(ctx, 'Pyramid (definition)', PYR_TEXT));
    await ctx.play(cam(ctx, recBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  const LATS = [0, 1, 2, 3, 4].map((i) => 'lat' + i);
  beat('base', {
    learn: 'R becomes the pyramid’s base. Its other faces are its lateral faces, as on a prism: lateral means at the side.',
    teach: 'The base and the lateral faces.',
    ask: 'Which face of a pyramid is its base, and what are the others called?',
    answer: 'The base is R, the face in the plane. The other faces are the lateral faces (lateral means at the side), as on a prism.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    S.card = null;
    await ctx.play(cam(ctx, recBox(sp), null, 0.8));
    S.baseWord = sp.label([0, -1.6, 0], '\\text{base}', { color: K.teal, size: 18, dir: -90, gap: 10 });
    await ctx.play(AnimGroup([S.pyr.flashFace('base'), S.baseWord.show({ runTime: 0.5 })]));
    await ctx.play(LaggedStart(LATS.map((f) => S.pyr.fillFace(f, K.peri, { opacity: 0.3, runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  beat('lat-edges', {
    learn: 'Where two lateral faces meet is a lateral edge. All the lateral edges meet at one point, P, the vertex of the pyramid.',
    teach: 'Lateral edges meet at the vertex P.',
    ask: 'What are the lateral edges of a pyramid, and where do they meet?',
    answer: 'The edges where two lateral faces meet. They all meet at P, the vertex of the pyramid.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(LaggedStart([0, 1, 2, 3, 4].map((i) => S.pyr.flashEdge(i, 5)), { lagRatio: 0.35 }));
    S.vWord = sp.label(RC.P, '\\text{vertex}', { color: K.muted, size: 16, dir: 180, gap: 14 });
    await ctx.play(AnimGroup([S.P.flash(), S.vWord.show({ runTime: 0.5 })]));
  });

  const FACE_OPTS = [{ id: 'tri', text: 'Always a triangle' }, { id: 'para', text: 'A parallelogram' }, { id: 'depends', text: 'It depends on the base' }];
  const FACE_SAY = {
    tri: 'Yes. Each lateral face is one side of the base joined to the single point P: a triangle, whatever the base.',
    para: 'That’s a prism’s lateral face. Here each one is a side of the base joined to the single point P: a triangle.',
    depends: 'The base decides how many lateral faces there are, not their shape. Each is one side joined to P: a triangle.',
  };
  beat('faces-q', {
    learn: 'The base can be any polygon. What shape is each lateral face, like the one lit up here? Tap one of the three boxes below.',
    teach: 'Tap one of the three shape boxes below.',
    ask: 'A pyramid can stand on any polygon. What shape is each lateral face?',
    answer: 'Always a triangle: one side of the base joined to the single point P. The base decides how many lateral faces there are, not their shape.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.vWord.hide({ runTime: 0.3 }), S.baseWord.hide({ runTime: 0.3 }), ...LATS.map((f) => S.pyr.fillFace(f, null, { runTime: 0.4 }))]));
    await ctx.play(S.pyr.fillFace('lat2', K.light, { opacity: 0.3 }));
    const w = (S.opts = options(ctx, FACE_OPTS));
    await ctx.play(cam(ctx, recBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'tri' });
    ctx.say(FACE_SAY[g] || FACE_SAY.tri, 'Lateral faces: always triangles.');
    await ctx.play(w.reveal('tri'));
    // the lit face: one side of the base, then the two segments from its ends up to P
    await ctx.play(S.pyr.flashEdge(2, 3));
    await ctx.play(AnimGroup([S.pyr.flashEdge(2, 5), S.pyr.flashEdge(3, 5)]));
  });

  const EDGE_OPTS = [{ id: 'e10', text: '10' }, { id: 'e15', text: '15' }, { id: 'e6', text: '6' }];
  const EDGE_SAY = {
    e10: 'Yes. 5 edges around the base and 5 lateral edges up to P: 10.',
    e15: '15 belongs to a pentagonal prism, which has a top base too. This pyramid has 5 around its base and 5 up to P: 10.',
    e6: '6 counts the corners: 5 on the base and P. The edges: 5 around the base and 5 up to P, 10 in all.',
  };
  beat('edges-q', {
    learn: 'This pyramid stands on a pentagon. How many edges does it have, hidden ones included? Tap one of the three boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'A pyramid stands on a pentagon. How many edges does it have, hidden ones included?',
    answer: '10: 5 edges around the base and 5 lateral edges up to P. (It has 6 vertices and 6 faces.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(S.pyr.fillFace('lat2', null, { runTime: 0.4 }));
    S.pyr.set({ color: K.muted });
    const w = (S.opts = options(ctx, EDGE_OPTS));
    await ctx.play(cam(ctx, recBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'e10' });
    ctx.say(EDGE_SAY[g] || EDGE_SAY.e10, '5 around the base + 5 up to P = 10 edges.');
    await ctx.play(w.reveal('e10'));
    S.count = countEdges(sp, [...RC.R, RC.P], FIG.EDGES5, 3, 14 * ctx.uiScale / ctx.scene.cam.s);
    await ctx.play(S.count.show());
  });

  // ================================================================== the altitude
  const ALT_TEXT = 'A pyramid’s altitude is the segment that drops from the vertex at right angles to the base’s plane and ends in that plane.';
  beat('alt-def', {
    learn: 'A pyramid’s height is measured by its altitude: the segment from the vertex perpendicular to the base’s plane. Its length is $h$.',
    teach: 'Altitude: perpendicular from P.',
    ask: 'What is the altitude of a pyramid, and what is its length called?',
    answer: 'The segment that drops from the vertex at right angles to the base’s plane, ending in it. Its length is the pyramid’s height, h.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    if (S.count) { await ctx.play(S.count.hide()); S.count = null; }
    S.pyr.set({ color: K.text });
    S.alt = sp.seg(RC.P, RC.foot, { color: K.gold, width: 2.5 });
    S.altMark = sp.right(RC.foot, [0, 0, 1], [1, 0, 0], { size: 0.3, color: K.gold });
    S.footDot = sp.point(RC.foot, { size: 3.5, color: K.gold });
    S.hLab = halo(sp.label(v3.lerp(RC.P, RC.foot, 0.45), 'h', { color: K.gold, size: 20, dir: 0, gap: 8 }));
    const c = (S.card = cardOf(ctx, 'Altitude of a pyramid (definition)', ALT_TEXT));
    await ctx.play(cam(ctx, recBox(sp), c.inset(), 0.8));
    await ctx.play(S.alt.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.altMark.show({ runTime: 0.4 }), S.footDot.show({ runTime: 0.3 }), S.hLab.show({ runTime: 0.5 })]));
    await ctx.play(c.show());
  });

  const OB = FIG.OBL;
  beat('oblique-alt', {
    learn: 'When a pyramid leans far, its altitude can land outside the base. It still gives the height: how far P is from the base’s plane.',
    teach: 'The altitude can land outside the base.',
    ask: 'Must the altitude of a pyramid meet its base?',
    answer: 'No. When the pyramid leans far, the altitude lands on the base’s plane outside the base. It still measures the height: the distance from P to that plane.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 22 });
    S.oPlane = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: OB.patch.a, b: OB.patch.b });
    S.ob = sp.pyramid(OB.base, OB.P, { hidden: 'dash', faceFill: { base: { color: K.teal, opacity: 0.35 } } });
    S.oP = sp.point(OB.P, { name: 'P', dir: 45 });
    S.oAlt = sp.seg(OB.P, OB.foot, { color: K.gold, width: 2.5 });
    S.oMark = sp.right(OB.foot, [0, 0, 1], [-1, 0, 0], { size: 0.3, color: K.gold });
    S.oFoot = sp.point(OB.foot, { size: 3.5, color: K.gold });
    S.oh = halo(sp.label(v3.lerp(OB.P, OB.foot, 0.5), 'h', { color: K.gold, size: 20, dir: 0, gap: 10 }));
    const pts = [...[OB.patch.a[0], OB.patch.a[1]].flatMap((a) => [OB.patch.b[0], OB.patch.b[1]].map((b) => [a, b, 0])), OB.P, v3.add(OB.P, [0.6, 0, 0.4])];
    camNow(ctx, boxOf(sp, pts, 0.3));
    await ctx.play(S.oPlane.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.ob.show({ runTime: 1 }), S.oP.show({ runTime: 0.5 })]));
    await ctx.play(S.oAlt.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([S.oMark.show({ runTime: 0.4 }), S.oFoot.show({ runTime: 0.3 }), S.oh.show({ runTime: 0.5 })]));
    await ctx.play(S.oFoot.flash());
  });

  // ================================================================== the regular pyramid
  const RG = FIG.REG;
  const regBox = (sp) => boxOf(sp, [...RG.R, RG.P, v3.add(RG.P, [0, 0, 0.4]), [0, -2.4, 0]], 0.5);
  const REG_TEXT = 'A regular pyramid has a regular polygon for its base, and its lateral edges all have the same length.';
  beat('regular', {
    learn: 'If a pyramid’s base is a regular polygon and its lateral edges are all equal, it is a regular pyramid. The Great Pyramid is one.',
    teach: 'Regular: regular base, equal lateral edges.',
    ask: 'What is a regular pyramid?',
    answer: 'One with a regular polygon for its base and lateral edges all of the same length. The Great Pyramid is one: its base is a square.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 22 });
    S.rg = sp.pyramid(RG.R, RG.P, { hidden: 'dash', faceFill: { base: { color: K.teal, opacity: 0.35 } } });
    S.rP = sp.point(RG.P, { name: 'P', dir: 90 });
    S.ticks = RG.R.map((p) => tick(sp, p, RG.P));
    const c = (S.card = cardOf(ctx, 'Regular pyramid (definition)', REG_TEXT));
    camNow(ctx, regBox(sp), c.inset());
    await ctx.play(AnimGroup([S.rg.show({ runTime: 1.1 }), S.rP.show({ runTime: 0.5 })]));
    await ctx.play(LaggedStart(S.ticks.map((t) => t.show({ runTime: 0.3 })), { lagRatio: 0.4 }));
    await ctx.play(c.show());
  });

  const CENTER_OPTS = [{ id: 'center', text: 'At the center of the base' }, { id: 'corner', text: 'At a corner of the base' }, { id: 'side', text: 'At the middle of one side' }];
  const CENTER_SAY = {
    center: 'Yes, at its center O. That follows from the equal lateral edges, but we won’t prove it here.',
    corner: 'Then one lateral edge would stand straight up, shorter than the others. With all of them equal, it lands at the center O.',
    side: 'Then the lateral edges near that side would be shorter than the rest. With all of them equal, it lands at the center O.',
  };
  beat('center-q', {
    learn: 'Where does the altitude of a regular pyramid meet its base? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Where does the altitude of a regular pyramid meet its base?',
    answer: 'At the center O of the base. That follows from the equal lateral edges, but the lesson does not prove it.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.card.hide());
    S.card = null;
    const w = (S.opts = options(ctx, CENTER_OPTS));
    await ctx.play(cam(ctx, regBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'center' });
    ctx.say(CENTER_SAY[g] || CENTER_SAY.center, 'It meets the base at its center O.');
    await ctx.play(w.reveal('center'));
    S.rAlt = sp.seg(RG.P, RG.O, { color: K.gold, width: 2.5 });
    S.rO = sp.point(RG.O, { name: 'O', dir: -40, size: 4 });
    S.radii = RG.R.map((p) => sp.seg(RG.O, p, { color: K.muted, width: 1.5 }));
    await ctx.play(S.rAlt.show({ runTime: 0.9 }));
    await ctx.play(S.rO.show({ runTime: 0.4 }));
    await ctx.play(LaggedStart(S.radii.map((r) => r.show({ runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(S.radii.map((r) => r.flash())));
  });

  // ================================================================== the volume: need, idea, the prism, three pieces
  beat('vol-need', {
    learn: 'The Great Pyramid holds over 91 million cubic feet of rock. How could anyone know that? We need a formula for a pyramid’s volume.',
    teach: 'Goal: a formula for a pyramid’s volume.',
    ask: 'The Great Pyramid holds over 91 million cubic feet of rock. What do we need in order to find such a volume?',
    answer: 'A formula for a pyramid’s volume in terms of measurements we can take, as V = Bh is for a prism.',
  }, async (ctx) => {
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await wipe(ctx);
    ctx.say();
    const sp = greatWorld(ctx);
    S.rock = sp.label(GP.apex, '\\text{over } 91{,}000{,}000\\text{ ft}^3\\text{ of rock}', { color: K.muted, size: 17, dir: 90, gap: 12 });
    camNow(ctx, greatBox(sp, [v3.add(GP.apex, [0, 0, 1.6])]), topIns(ctx));
    S.note = standIn(ctx);
    await ctx.play(S.gp.show({ runTime: 1.1 }));
    await ctx.play(AnimGroup([FadeIn(S.note, { runTime: 0.4 }), S.rock.show({ runTime: 0.6 })]));
  });

  const DS = FIG.DIS;
  const disPts = (extra = []) => [DS.J, DS.K, DS.L, DS.P, DS.M, DS.N, ...extra];
  const disBox = (sp) => boxOf(sp, [...disPts(), ...DS.pieces.flatMap((pc) => [...pc.base, pc.apex].map((k) => v3.add(DS[k], pc.off))), [-1, 0, 3.6], [4, 0, 3.6]], 0.6);
  beat('pjkl', {
    learn: 'Take this pyramid, named P‑JKL: its vertex P first, then its base JKL. P stands straight above J, so JP is its altitude.',
    teach: 'Pyramid P‑JKL: vertex P, base JKL.',
    ask: 'How is pyramid P-JKL named, and what is its altitude?',
    answer: 'By its vertex first, then its base: vertex P, base the triangle JKL. P stands straight above J, so JP is perpendicular to the base’s plane: JP is the altitude.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.p1 = sp.pyramid([DS.J, DS.K, DS.L], DS.P, { hidden: 'dash', faceFill: { base: { color: K.teal, opacity: 0.35 } } });
    S.pts = {};
    const dirs = { J: 180, K: -30, L: 60, P: 135, M: 30, N: 60 };
    for (const k of ['J', 'K', 'L', 'P']) S.pts[k] = sp.point(DS[k], { name: k, dir: dirs[k], size: 4 });
    S.jp = sp.seg(DS.J, DS.P, { color: K.gold, width: 3 });
    S.jpMark = sp.right(DS.J, [0, 0, 1], [1, 0, 0], { size: 0.3, color: K.gold });
    camNow(ctx, disBox(sp));
    await ctx.play(S.p1.show({ runTime: 1.1 }));
    await ctx.play(LaggedStart(['J', 'K', 'L', 'P'].map((k) => S.pts[k].show({ runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([S.jp.show({ runTime: 0.7 }), S.jpMark.show({ runTime: 0.4 })]));
  });

  beat('idea', {
    learn: 'We already know every prism’s volume: ${V = B h}$. Could a prism with P‑JKL’s base area $B$ and height $h$ tell us its volume?',
    teach: 'Idea: compare it with a prism.',
    ask: 'Which solid’s volume do we already know, and how might it help with the pyramid?',
    answer: 'A prism’s: V = Bh. A prism with the same base and the same height as the pyramid might hold a simple multiple of the pyramid’s volume.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const q = (S.eq = eqsOf(ctx));
    S.q = halo(sp.label([4.4, 1.2, 1.5], '?', { color: K.muted, size: 34, gap: 0 }));
    await ctx.play(cam(ctx, disBox(sp), q.inset(), 0.8));
    await ctx.play(q.add(`\\text{prism: } ${cV} = ${cB} ${cH}`, { id: 'prism' }).anim);
    await ctx.play(S.q.show({ runTime: 0.5 }));
    await ctx.wait(1.2);
  });

  beat('prism-idea', {
    learn: 'Watch the base JKL slide straight up along JP: K lands on M and L on N. That makes a prism with the pyramid’s base and height.',
    teach: 'JKL slides up along JP: a prism.',
    ask: 'How do we build a prism with the same base and height as pyramid P-JKL?',
    answer: 'Slide the base JKL up along JP until J reaches P: K lands on M and L on N, so KM and LN are parallel to JP and just as long. The prism JKL-PMN has the pyramid’s base and height.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.q.hide({ runTime: 0.3 }));
    S.lift = 0;
    const up = (p) => () => v3.add(p, [0, 0, S.lift]);
    S.ghost = sp.poly([up(DS.J), up(DS.K), up(DS.L)], { color: K.teal, width: 2, dash: '6 5' });
    S.km = sp.seg(DS.K, up(DS.K), { color: K.text, width: 2 });
    S.ln = sp.seg(DS.L, up(DS.L), { color: K.text, width: 2 });
    await ctx.play(AnimGroup([S.ghost.show({ runTime: 0.4 }), S.km.show({ runTime: 0.2 }), S.ln.show({ runTime: 0.2 })]));
    await ctx.play(ease(ctx, 'lift', DS.h, 1.8));
    S.pts.M = sp.point(DS.M, { name: 'M', dir: 30, size: 4 });
    S.pts.N = sp.point(DS.N, { name: 'N', dir: 60, size: 4 });
    // the prism itself takes over from the sliding copy
    S.prism = sp.prism([DS.J, DS.K, DS.L], [0, 0, DS.h], { hidden: 'dash' });
    await ctx.play(AnimGroup([S.pts.M.show({ runTime: 0.4 }), S.pts.N.show({ runTime: 0.4 }), S.prism.show({ runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.ghost.hide({ runTime: 0.4 }), S.km.hide({ runTime: 0.4 }), S.ln.hide({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([S.prism.flashEdge(1, 4), S.prism.flashEdge(2, 5)]));
  });

  const CUT_OPTS = [{ id: 'p3', text: '3' }, { id: 'p2', text: '2' }, { id: 'p4', text: '4' }];
  const CUT_SAY = {
    p3: 'Yes, three: the original P‑JKL, then P‑KLM, then L‑PMN, whose base is the prism’s top.',
    p2: 'Cut off P‑JKL and the rest is a pyramid on the four-sided face KLNM. The plane through P, L and M splits it into P‑KLM and L‑PMN: three.',
    p4: 'Three are enough: P‑JKL, P‑KLM and L‑PMN fill the prism exactly, with nothing left over.',
  };
  // the three pieces, each a pyramid of its own (P-JKL is the one already drawn)
  const makePieces = (sp) => {
    S.pieces = [S.p1, ...DS.pieces.slice(1).map((pc) => sp.pyramid(pc.base.map((k) => DS[k]), DS[pc.apex], { hidden: 'dash', fill: K.pink, fillOpacity: pc.opacity }))];
    // P-JKL carries its corner letters, so its name sits below its edge JK; the other two names sit in their middles
    S.pieceLabs = S.pieces.map((ph, i) => halo(i === 0
      ? sp.label(() => v3.mid(ph.vertex3(0), ph.vertex3(1)), DS.pieces[i].tex, { color: K.text, size: 17, dir: -90, gap: 14 })
      : sp.label(() => ph.center3(), DS.pieces[i].tex, { color: K.text, size: 17, gap: 0 })));
  };
  beat('cut-q', {
    learn: 'The prism can be cut into pyramids on triangles, like P‑JKL. How many does it take? Tap one of the three boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'The prism JKL-PMN can be cut into pyramids on triangular bases, one of them the original P-JKL. How many does it take?',
    answer: 'Three: P-JKL, P-KLM and L-PMN (named vertex first). Cutting off P-JKL leaves a pyramid on the four-sided face KLNM, which the plane through P, L and M splits into the other two.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.eq.clear(), S.jp.hide({ runTime: 0.4 }), S.jpMark.hide({ runTime: 0.4 })]));
    S.eq = null;
    S.prism.set({ fill: K.text, fillOpacity: 0.06 });
    S.p1.set({ fill: K.pink, fillOpacity: DS.pieces[0].opacity });
    await ctx.play(S.p1.flash());
    const w = (S.opts = options(ctx, CUT_OPTS));
    await ctx.play(cam(ctx, disBox(sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p3' });
    ctx.say(CUT_SAY[g] || CUT_SAY.p3, 'Three pyramids fill the prism.');
    await ctx.play(w.reveal('p3'));
    makePieces(sp);
    // P-JKL carries its own letters J, K, L and P as it moves away; the prism's letters leave
    const dirs = { J: 180, K: -30, L: 60, P: 135 };
    S.p1Pts = ['J', 'K', 'L', 'P'].map((k, i) => sp.point(() => S.p1.vertex3(i), { name: k, dir: dirs[k], size: 4 }));
    await ctx.play(AnimGroup([S.prism.hide({ runTime: 0.5 }), ...Object.values(S.pts).map((p) => p.hide({ runTime: 0.5 })), ...S.pieces.slice(1).map((ph) => ph.show({ runTime: 0.6 }))]));
    await ctx.play(AnimGroup([...S.pieces.map((ph, i) => ph.moveBy(DS.pieces[i].off, { runTime: 1.4 })), ...S.p1Pts.map((p) => p.show({ runTime: 1 }))]));
    await ctx.play(LaggedStart(S.pieceLabs.map((l) => l.show({ runTime: 0.4 })), { lagRatio: 0.5 }));
  });

  beat('equal', {
    learn: 'It can be shown that these three pyramids have equal volumes; we won’t prove it here. So each one holds a third of the prism.',
    teach: 'The three have equal volumes.',
    ask: 'How do the volumes of the three pyramids compare, and what does that tell us?',
    answer: 'They are equal (this can be shown, but the lesson does not prove it). So each holds one third of the prism’s volume.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const q = (S.eq = eqsOf(ctx));
    const note = q.add('\\text{3 equal pyramids}', { id: 'three', color: K.muted });
    await ctx.play(cam(ctx, disBox(sp), q.inset(), 0.8));
    await ctx.play(note.anim);
    for (const ph of S.pieces) await ctx.play(ph.flash());
  });

  beat('third', {
    learn: 'The prism holds ${V = B h}$. The pyramid P‑JKL is one of its three equal parts, so it holds ${V = \\tfrac13 B h}$.',
    teach: 'Pyramid: ${V = \\tfrac13 B h}$.',
    ask: 'What is the volume of the pyramid P-JKL, in terms of B and h?',
    answer: 'V = ⅓Bh: the prism with the same base and height holds Bh, and P-JKL is one of its three equal parts.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup(S.pieceLabs.map((l) => l.hide({ runTime: 0.3 }))));
    await ctx.play(AnimGroup(S.pieces.map((ph, i) => ph.moveBy(v3.scale(DS.pieces[i].off, -1), { runTime: 1.2 }))));
    await ctx.play(q.add(`${cV} = ${cB} ${cH}`, { id: 'v' }).anim);
    // the other two pieces leave, so P-JKL stands alone with its letters
    await ctx.play(AnimGroup(S.pieces.slice(1).map((ph) => ph.hide({ runTime: 0.6 }))));
    // the 3 of "3 equal pyramids" flies down into the third, as the base B turns teal again and the altitude JP gold
    await ctx.play(AnimGroup([q.replace('v', THIRD, { extra: ['three'], runTime: 1.3 }), S.p1.fillFace('base', K.teal, { opacity: 0.45 }),
      S.jp.show({ runTime: 0.8 }), S.jpMark.show({ runTime: 0.5 })]));
    await ctx.play(S.p1.flash());
  });

  const THM_TEXT = `Every pyramid has volume \${${THIRD}}$, with $${cB}$ the area of the base and $${cH}$ the length of the altitude.`;
  beat('thm', {
    learn: 'This holds for every pyramid, whatever its base. We call it the Pyramid Volume Theorem, though we haven’t proved it.',
    teach: 'Pyramid Volume Theorem: ${V = \\tfrac13 B h}$.',
    ask: 'What does the Pyramid Volume Theorem say?',
    answer: 'Every pyramid has volume V = ⅓Bh, with B the area of the base and h the length of the altitude. It is stated here without a full proof.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const c = (S.card = cardOf(ctx, 'Pyramid Volume Theorem', THM_TEXT));
    await ctx.play(cam(ctx, disBox(sp), ins(c.inset(), S.eq.inset()), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== lean it: the cross sections keep their areas
  const LN = FIG.LEAN;
  const apexOf = () => [S.ab[0], S.ab[1], LN.h];
  const ring = () => [0, 45, 90, 135, 180, 225, 270, 315].map((d) => [LN.disk * Math.cos(d * FIG.RAD), LN.disk * Math.sin(d * FIG.RAD), LN.h]);
  const leanBox = (sp) => boxOf(sp, [...LN.base, ...ring(), [0, 0, LN.h + 0.6], ...[LN.patch.x[0], LN.patch.x[1]].flatMap((x) => [LN.patch.y[0], LN.patch.y[1]].map((y) => [x, y, LN.cut]))], 0.4);
  const leanText = (st) => `lean it far: ${st.far ? 'done' : 'not yet'}`;
  beat('lean', {
    learn: 'A gray plane cuts this pyramid at half its height. Drag the white dot at P sideways and watch the cross section’s area at the top.',
    teach: 'Drag the white dot at the vertex P.',
    ask: 'Slide the vertex of a pyramid sideways, keeping its height. What happens to its cross sections and its volume?',
    answer: 'Each cross section slides sideways but keeps its area (here 2.25 at half height), so by Cavalieri’s Principle the volume stays ⅓Bh = ⅓ · 9 · 4 = 12.',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 24 });
    const n = ctx.narrow;
    S.ab = [0, 0];
    S.lBase = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: LN.patch.x, b: LN.patch.y }, { fillOpacity: 0.05 });
    S.lp = sp.pyramid(LN.base, apexOf, { hidden: 'dash', faceFill: { base: { color: K.teal, opacity: 0.3 } } });
    S.lAlt = sp.seg(apexOf, () => [S.ab[0], S.ab[1], 0], { color: K.gold, width: 2.5 });
    S.sl = sp.slicer({ solids: [S.lp], z: LN.cut, patch: LN.patch });
    S.ro = CH10.readout(ctx.scene, [
      { id: 'B', tex: cB, value: LN.B, dp: 0 },
      { id: 'h', tex: cH, value: LN.h, dp: 0 },
      { id: 'x', tex: `\\text{cross section's area}`, value: () => S.sl.areas()[0], dp: 2 },
    ], { place: 'top', size: n ? 14 : 18 });
    const st = { far: !!ctx.store.far };
    S.counter = T(leanText(st), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    camNow(ctx, leanBox(sp), ins(S.ro.inset(), counterIns(ctx)));
    await ctx.play(AnimGroup([S.lBase.show({ runTime: 0.6 }), S.lp.show({ runTime: 1 })]));
    await ctx.play(AnimGroup([S.lAlt.show({ runTime: 0.6 }), S.sl.show({ runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const proj = sp.onPlane([0, 0, LN.h], [1, 0, 0], [0, 1, 0], { disk: LN.disk, snaps: [[0, 0]] });
    sp.spot('center', [...LN.spots.center, LN.h]);
    sp.spot('far', [...LN.spots.far, LN.h]);
    const h = (S.handle = CH10.handle(ctx.scene, sp.view().project(apexOf()), { id: 'P', label: 'P', project: proj,
      valueText: () => (Math.hypot(S.ab[0], S.ab[1]) < 1e-6 ? 'P above the center' : `P moved ${num(Math.hypot(S.ab[0], S.ab[1]))}`) }));
    h.on('change', (v) => { S.ab = proj.ab(v.p); ctx.scene.requestRender(); });
    const done = () => !!ctx.store.far;
    h.on('release', () => {
      if (Math.hypot(S.ab[0], S.ab[1]) >= LN.need - 1e-6) ctx.store.far = true;
      ctx.store.ab = S.ab.slice();
      S.counter.setContent(leanText(ctx.store));
      if (done()) sayNow(ctx, 'Leaning slides each cross section sideways but keeps its area. By Cavalieri’s Principle, the volume stays ${\\tfrac13 B h = 12}$.', 'Leaning keeps ${V = \\tfrac13 B h}$.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.ab = (ctx.store.ab || LN.spots.far).slice();
      h.setDraft(sp.view().project(apexOf()));
      S.counter.setContent(leanText({ far: true }));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the regular pyramid on a square of side 16
  const EX = FIG.EX;
  // on a phone the left corner's name D needs room beside the Back zone
  const exBox = (sp, extra = [], narrow = false) => boxOf(sp, [...EX.base, EX.P, v3.add(EX.P, [0, 0, 1.5]), [9.5, 0, 0], [0, -10, 0], ...extra], narrow ? 2.4 : 0.8);
  const LATS4 = [0, 1, 2, 3].map((i) => 'lat' + i);
  const EX_OPTS = [{ id: 'v1280', text: '1,280' }, { id: 'v3840', text: '3,840' }, { id: 'v80', text: '80' }];
  const EX_SAY = {
    v1280: 'Yes. $B = 16^2 = 256$, so ${V = \\tfrac13 \\cdot 256 \\cdot 15 = 1{,}280}$.',
    v3840: '$256 \\cdot 15 = 3{,}840$ is the box with the same base and height. The pyramid holds a third of it: 1,280.',
    v80: '$\\tfrac13 \\cdot 16 \\cdot 15$ uses a side, not the base’s area. $B = 16^2 = 256$, so ${V = \\tfrac13 \\cdot 256 \\cdot 15 = 1{,}280}$.',
  };
  beat('example', {
    learn: 'A regular pyramid on a square with sides 16, with altitude $PO = 15$. What is its volume? Tap one of the three boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'A regular pyramid stands on a square with sides 16, and its altitude PO is 15. What is its volume?',
    answer: '1,280: B = 16² = 256, so V = ⅓ · 256 · 15 = 1,280. (256 · 15 = 3,840 would be the box with the same base and height.)',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 16 });
    const turned = () => sp.view().yaw < -45;
    S.ex = sp.pyramid(EX.base, EX.P, { hidden: 'dash' });
    S.exP = sp.point(EX.P, { name: 'P', dir: 90, size: 4 });
    S.exD = sp.point(EX.D, { name: 'D', dir: 200, size: 4 });
    S.exC = sp.point(EX.C, { name: 'C', dir: -60, size: 4 });
    S.exO = sp.point(EX.O, { name: 'O', dir: () => (turned() ? -30 : 150), size: 3.5, color: K.gold });
    S.po = sp.seg(EX.P, EX.O, { color: K.gold, width: 2.5 });
    S.poLab = halo(sp.label(v3.lerp(EX.P, EX.O, 0.55), '15', { color: K.gold, size: 19, dir: () => (turned() ? 0 : 180), gap: 8 }));
    S.side = sp.dim(EX.C, EX.base[2], '16', { side: -1 });
    const w = (S.opts = options(ctx, EX_OPTS));
    camNow(ctx, exBox(sp, [], ctx.narrow), { bottom: w.inset().bottom });
    await ctx.play(S.ex.show({ runTime: 1.1 }));
    await ctx.play(LaggedStart([S.exP, S.exD, S.exC].map((p) => p.show({ runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(S.side.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([S.po.show({ runTime: 0.8 }), S.exO.show({ runTime: 0.4 })]));
    await ctx.play(S.poLab.show({ runTime: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'v1280' });
    ctx.say(EX_SAY[g] || EX_SAY.v1280, '$V = \\tfrac13 \\cdot 256 \\cdot 15 = 1{,}280$.');
    await ctx.play(w.reveal('v1280'));
    S.exB = halo(sp.label([-5, -6, 0], 'B = 256', { color: K.teal, size: ctx.narrow ? 15 : 18, gap: 0 }));
    await ctx.play(AnimGroup([S.ex.fillFace('base', K.teal, { opacity: 0.3 }), S.exB.show({ runTime: 0.5 })]));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, exBox(sp, [], ctx.narrow), ins(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add(THIRD, { id: 'v' }).anim);
    // 256 flies in from the base's label, 15 from the altitude's
    await ctx.play(q.replace('v', `${cV} = \\tfrac13 \\cdot ${col(K.teal, '256')} \\cdot ${col(K.gold, '15')} = 1{,}280`, { extra: [S.exB.label, S.poLab.label], runTime: 1.3 }));
  });

  beat('face-height', {
    learn: 'A face’s area needs its height. PD = PC (equal lateral edges), so face PDC’s line of symmetry PE, to the midpoint E of DC, is ⊥ DC.',
    teach: 'PE: the height of face PDC.',
    ask: 'To find the area of the face PDC we need its height. Why is PE, from P to the midpoint E of DC, that height?',
    answer: 'The lateral edges PD and PC are equal, so the face PDC is symmetric about its line of symmetry PE, from P to the midpoint E of DC. So PE ⊥ DC: PE is the height of that triangle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(AnimGroup([S.eq.clear(), S.exB.hide({ runTime: 0.4 }), S.ex.fillFace('base', null, { runTime: 0.4 })]));
    S.eq = null;
    await ctx.play(cam(ctx, exBox(sp, [], ctx.narrow), null, 0.6));
    S.exE = sp.point(EX.E, { name: 'E', dir: -90, size: 4 });
    S.pe = sp.seg(EX.P, EX.E, { color: K.text, width: 2.5 });
    S.peMark = sp.right(EX.E, [1, 0, 0], v3.sub(EX.P, EX.E), { size: 1.1, color: K.text });
    S.faceTicks = [tick(sp, EX.P, EX.D, { len: 0.7 }), tick(sp, EX.P, EX.C, { len: 0.7 })];
    await ctx.play(S.ex.fillFace('lat0', K.light, { opacity: 0.2 }));
    await ctx.play(LaggedStart(S.faceTicks.map((t) => t.show({ runTime: 0.4 })), { lagRatio: 0.5 }));
    await ctx.play(S.exE.show({ runTime: 0.4 }));
    await ctx.play(S.pe.show({ runTime: 0.8 }));
    await ctx.play(S.peMark.show({ runTime: 0.4 }));
  });

  const SLANT_OPTS = [{ id: 's17', text: '17' }, { id: 's23', text: '23' }, { id: 's15', text: '15' }];
  const SLANT_SAY = {
    s17: 'Yes. By the Pythagorean Theorem, ${PE^2 = 15^2 + 8^2 = 289}$, so PE = 17.',
    s23: '15 + 8 adds the legs. △POE is a right triangle, so ${PE^2 = 15^2 + 8^2 = 289}$ and PE = 17.',
    s15: '15 is $PO$, which stands straight up. PE slants, so it is longer: ${PE^2 = 15^2 + 8^2 = 289}$, so PE = 17.',
  };
  beat('slant-q', {
    learn: '△POE is right-angled at O, as $PO$ is an altitude; OE is half a side: 8. How long is PE? Tap one of the three boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'In the regular pyramid, PO = 15 and OE = 8, with a right angle at O. How long is PE?',
    answer: '17: by the Pythagorean Theorem, PE² = 15² + 8² = 289, so PE = 17. (15 + 8 = 23 adds the legs; 15 is PO itself.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup(S.faceTicks.map((t) => t.hide({ runTime: 0.3 }))));
    S.oe = sp.seg(EX.O, EX.E, { color: K.text, width: 2.5 });
    S.oeLab = halo(sp.label(v3.lerp(EX.O, EX.E, 0.62), '8', { color: K.text, size: 19, dir: 80, gap: 7 }));
    S.oMark = sp.right(EX.O, [0, 0, 1], [0, -1, 0], { size: 1.1, color: K.gold });
    const w = (S.opts = options(ctx, SLANT_OPTS));
    // turn the pyramid until the triangle POE, standing in the plane through P, O and E, faces us
    const v0 = sp.view();
    sp.setView(EX.viewPOE);
    const box = exBox(sp, [], ctx.narrow);
    sp.setView({ yaw: v0.yaw, pitch: v0.pitch });
    S.poe = sp.poly([EX.P, EX.O, EX.E], { color: K.text, width: 0, fill: K.light, fillOpacity: 0.16 });
    await ctx.play(AnimGroup([sp.turnTo(EX.viewPOE, { runTime: 1.4 }), cam(ctx, box, { bottom: w.inset().bottom }, 1.4), S.ex.fillFace('lat0', null, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.oe.show({ runTime: 0.6 }), S.poe.show({ runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.oeLab.show({ runTime: 0.4 }), S.oMark.show({ runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's17' });
    ctx.say(SLANT_SAY[g] || SLANT_SAY.s17, 'PE = 17.');
    await ctx.play(w.reveal('s17'));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, exBox(sp, [], ctx.narrow), ins(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add('\\phantom{P}', { id: 'pe', runTime: 0.2 }).anim);
    // the 15 and the 8 fly in from the figure's labels
    await ctx.play(q.replace('pe', `PE^2 = ${col(K.gold, '15')}^2 + 8^2 = 289`, { extra: [S.poLab.label, S.oeLab.label], runTime: 1.3 }));
    await ctx.play(q.add('PE = 17', { id: 'pe2' }).anim);
    // inside △POE, beside its slanted side PE: on the outer side it would sit between PE and PD and read as PD's length
    S.peLab = halo(sp.label(v3.lerp(EX.P, EX.E, 0.58), '17', { color: K.text, size: 19, dir: 0, gap: 12 }));
    await ctx.play(S.peLab.show({ runTime: 0.4 }));
  });

  beat('lateral-area', {
    learn: 'The four lateral faces are alike: each is a triangle 16 wide and 17 high, so each has area ½ · 16 · 17.',
    teach: 'Four faces, each ½ · 16 · 17.',
    ask: 'What are the base and the height of each lateral face of the regular pyramid?',
    answer: 'Each lateral face is a triangle with base 16 (a side of the square) and height PE = 17, so its area is ½ · 16 · 17. The four faces are alike.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(AnimGroup([S.eq.clear(), S.poe.hide({ runTime: 0.3 })]));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, exBox(sp, [], ctx.narrow), q.inset(), 0.6));
    await ctx.play(LaggedStart(LATS4.map((f) => S.ex.fillFace(f, K.peri, { opacity: 0.3, runTime: 0.5 })), { lagRatio: 0.6 }));
    await ctx.play(q.add('\\phantom{4}', { id: 'la', runTime: 0.2 }).anim);
    // the 16 and the 17 fly in from the figure's labels
    await ctx.play(q.replace('la', '4 \\cdot \\tfrac12 \\cdot 16 \\cdot 17', { extra: [S.side.label, S.peLab.label], runTime: 1.3 }));
  });

  beat('lateral-total', {
    learn: 'One face has area ½ · 16 · 17 = 136, so the four together make 4 · 136 = 544: the lateral area of the pyramid.',
    teach: 'Lateral area: 4 · 136 = 544.',
    ask: 'What is the lateral area of the regular pyramid?',
    answer: '544: each of the four lateral faces has area ½ · 16 · 17 = 136, and 4 · 136 = 544.',
  }, async (ctx) => {
    ctx.say();
    // ½ · 16 · 17 becomes 136; the 4 stays where it is
    await ctx.play(S.eq.replace('la', '4 \\cdot 136 = 544', { runTime: 1.2 }));
    await ctx.play(AnimGroup(LATS4.map((f) => S.ex.flashFace(f))));
  });

  // ================================================================== your turn: six pyramids in a cube
  const YT = FIG.YT;
  const ytPts = () => [...boxPts([0, 0, 0], [YT.e, YT.e, YT.e]), [YT.e / 2, -1.2, 0]];
  const YT_OPTS = [{ id: 'v36', text: '36' }, { id: 'v72', text: '72' }, { id: 'v216', text: '216' }];
  const YT_SAY = {
    v36: 'Yes. The cube holds $6^3 = 216$, shared by six pyramids: 36. Or: $B = 36$ and $h = 3$, so ${\\tfrac13 \\cdot 36 \\cdot 3 = 36}$.',
    v72: '$\\tfrac13 \\cdot 36 \\cdot 6$ takes the cube’s edge as the height. The pyramids’ vertices meet at the center, only 3 above each base: 36.',
    v216: '216 is the whole cube. Six identical pyramids share it: $216 \\div 6 = 36$.',
  };
  beat('your-turn', {
    learn: 'Your turn. Six identical pyramids, one per face, fill this cube of edge 6. What is one pyramid’s volume? Tap one of the three boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'A cube with edges 6 is made of six identical pyramids, each with a face of the cube as its base. What is the volume of one pyramid?',
    answer: '36. The cube holds 6³ = 216, shared by six: 216 ÷ 6 = 36. Or by the formula: B = 36, and the vertices meet at the center, so h = 3: ⅓ · 36 · 3 = 36. (72 takes the edge 6 as the height.)',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.cube = sp.box([0, 0, 0], [YT.e, YT.e, YT.e], { names: false, hidden: 'dash' });
    S.cDot = sp.point(YT.c, { size: 4 });
    S.spokes = YT.top.map((p) => sp.seg(YT.c, p, { color: K.muted, width: 1.5 }));
    S.bot = sp.pyramid(YT.bottom, YT.c, { hidden: 'dash', fill: K.pink, fillOpacity: 0.3 });
    S.edge6 = sp.dim([0, 0, 0], [YT.e, 0, 0], '6', { side: -1 });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, boxOf(sp, ytPts(), 0.5), { bottom: w.inset().bottom });
    await ctx.play(S.cube.show({ runTime: 1 }));
    await ctx.play(S.edge6.show({ runTime: 0.4 }));
    await ctx.play(S.cDot.show({ runTime: 0.3 }));
    await ctx.play(AnimGroup([S.bot.show({ runTime: 0.8 }), ...S.spokes.map((s) => s.show({ runTime: 0.8 }))]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'v36' });
    ctx.say(YT_SAY[g] || YT_SAY.v36, 'One pyramid: 36.');
    await ctx.play(w.reveal('v36'));
    // one face of the cube is this pyramid's base (teal, as every base), and its vertex is the cube's center
    S.botRim = sp.poly(YT.bottom, { color: K.teal, width: 3, fill: null });
    await ctx.play(AnimGroup([S.bot.flashFace('base'), S.bot.fillFace('base', K.teal, { opacity: 0.45 }), S.botRim.show({ runTime: 0.6 })]));
    await ctx.play(E.Indicate(S.cDot.dot));
  });

  beat('your-turn-why', {
    learn: '72 is tempting: the cube is 6 tall. But the pyramids’ vertices meet at the cube’s center, halfway up, so $h = 3$. Both ways give 36.',
    teach: 'Height 3, not 6: both ways give 36.',
    ask: 'Why is 72 a tempting answer, and why is it wrong?',
    answer: '72 is ⅓ · 36 · 6, taking the cube’s edge as the height. The vertices of the six pyramids meet at the cube’s center, halfway up, so each height is 3: ⅓ · 36 · 3 = 36, the same as 216 ÷ 6.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const foot = [YT.c[0], YT.c[1], 0];
    S.yAlt = sp.seg(YT.c, foot, { color: K.gold, width: 2.5 });
    S.yMark = sp.right(foot, [0, 0, 1], [1, 0, 0], { size: 0.4, color: K.gold });
    S.yh = halo(sp.label(v3.lerp(YT.c, foot, 0.5), '3', { color: K.gold, size: 19, dir: 0, gap: 14 }));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boxOf(sp, ytPts(), 0.5), q.inset(), 0.6));
    await ctx.play(S.yAlt.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.yMark.show({ runTime: 0.4 }), S.yh.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([q.add(`${cB} = 6^2 = 36`, { id: 'b' }).anim, S.bot.flashFace('base')]));
    await ctx.play(q.add(THIRD, { id: 'v' }).anim);
    // 36 flies down from the line above, 3 from the altitude's label
    await ctx.play(q.replace('v', `${cV} = \\tfrac13 \\cdot ${col(K.teal, '36')} \\cdot ${col(K.gold, '3')} = 36`, { extra: ['b', S.yh.label], runTime: 1.3 }));
    await ctx.play(q.add('216 \\div 6 = 36', { id: 'cube', color: K.muted }).anim);
  });

  // ================================================================== back to the Great Pyramid (hook resolved)
  const RESOLVE_SAY = {
    third: 'You said one third, and it is. The box holds $B h$, and by the Pyramid Volume Theorem the pyramid holds ${\\tfrac13 B h}$.',
    other: 'The pyramid fills one third of the box. The box holds $B h$, and by the Pyramid Volume Theorem the pyramid holds ${\\tfrac13 B h}$.',
  };
  beat('resolve', {
    learn: RESOLVE_SAY.other,
    teach: 'The pyramid fills one third of the box.',
    ask: 'Back to the Great Pyramid in its box: what fraction of the box does it fill?',
    answer: 'One third: the box, with the same base B and height h, holds Bh; the pyramid holds ⅓Bh by the Pyramid Volume Theorem.',
  }, async (ctx) => {
    await wipe(ctx);
    const g = S.boxGuess;
    ctx.say(g === 'third' ? RESOLVE_SAY.third : RESOLVE_SAY.other, 'The pyramid fills one third of the box.');
    const sp = greatWorld(ctx);
    S.box = sp.box(GP.box.corner, GP.box.dims, { names: false, color: K.muted, width: 1.5, hidden: 'dash' });
    const w = (S.opts = options(ctx, BOX_OPTS));
    w.setDraft(g); w.lock();
    // the lines start below the stand-in note, which runs across the top of the stage
    const q = (S.eq = eqsOf(ctx, { offset: { top: topIns(ctx).top } }));
    S.note = standIn(ctx);
    camNow(ctx, greatBox(sp), ins(q.inset(), topIns(ctx), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.gp.show({ runTime: 1 }), S.box.show({ runTime: 1 }), w.show(), FadeIn(S.note, { runTime: 0.4 })]));
    S.bh = sp.seg(GP.box.corner, [GP.box.corner[0], GP.box.corner[1], GP.h], { color: K.gold, width: 3 });
    S.bhLab = sp.label([GP.box.corner[0], GP.box.corner[1], GP.h / 2], 'h', { color: K.gold, size: 20, dir: 180, gap: 10 });
    S.bBLab = sp.label([0, -3, 0], 'B', { color: K.teal, size: 20, dir: -90, gap: 10 });
    await ctx.play(AnimGroup([S.box.fillFace('bottom', K.teal, { opacity: 0.3 }), S.bh.show({ runTime: 0.6 }), S.bhLab.show({ runTime: 0.5 }), S.bBLab.show({ runTime: 0.5 })]));
    await ctx.play(q.add(`\\text{box: } ${cV} = ${cB} ${cH}`, { id: 'box' }).anim);
    S.gp.set({ fill: K.pink, fillOpacity: 0.35 });
    // the pyramid's floor is the box's floor: it stays teal under the pink walls
    S.floorRim = sp.poly(GP.base, { color: K.teal, width: 3, fill: null });
    await ctx.play(AnimGroup([S.gp.flash(), S.gp.fillFace('base', K.teal, { opacity: 0.4 }), S.floorRim.show({ runTime: 0.6 }), q.add(`\\text{pyramid: } ${THIRD}`, { id: 'pyr' }).anim]));
    await ctx.play(w.reveal('third'));
  });

  beat('resolve-space', {
    learn: 'So the space between the pyramid’s walls and the box holds ${\\tfrac23 B h}$: twice as much as the pyramid itself.',
    teach: 'The space around it: twice the pyramid.',
    ask: 'How does the space between the pyramid and the box compare with the pyramid?',
    answer: 'The space holds Bh − ⅓Bh = ⅔Bh, twice the pyramid’s ⅓Bh.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    S.box.set({ fill: K.pink, fillOpacity: 0.1 });
    await ctx.play(S.box.flash());
    await ctx.play(q.add(`\\text{space} = ${cB} ${cH} - \\tfrac13 ${cB} ${cH}`, { id: 'sp' }).anim);
    await ctx.play(q.replace('sp', `\\text{space} = \\tfrac23 ${cB} ${cH}`, { runTime: 1.3 }));
    await ctx.play(S.gp.flash());
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A pyramid: every point of a polygonal region joined to one point off its plane. Its lateral faces are triangles.',
    'A regular pyramid has a regular polygon for its base and equal lateral edges; its altitude meets the base at its center.',
    `Pyramid Volume Theorem: \${${THIRD}}$, one third of the prism with the same base and height.`,
  ];
  beat('takeaway', {
    learn: 'Keep these: what a pyramid is, its parts, regular pyramids, and that a pyramid holds a third of the prism with its base and height.',
    teach: 'Takeaway: pyramids and ${V = \\tfrac13 B h}$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A pyramid joins every point of a polygonal region to one point off its plane, and its lateral faces are triangles. A regular pyramid has a regular base and equal lateral edges, and its altitude meets the base’s center. Every pyramid has V = ⅓Bh, one third of the prism with the same base and height.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.9 }));
  });

  const TZ = FIG.TEASE;
  beat('teaser', {
    learn: 'Give a pyramid more and more sides and it looks like a cone. Next: cones, and a painting by René Magritte with a cone-shaped roof.',
    teach: 'Next: cylinders and cones.',
    ask: 'What happens to a pyramid whose base has more and more sides?',
    answer: 'It looks more and more like a cone. The next lesson defines cylinders and cones and finds their volumes.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: 18 });
    const apex = [0, 0, TZ.h];
    const pts = [...FIG.ngon(16, TZ.r), apex, [0, 0, TZ.h + 0.4]];
    camNow(ctx, boxOf(sp, pts, 0.8));
    let prev = null;
    for (const n of TZ.sides) {
      const p = sp.pyramid(FIG.ngon(n, TZ.r, 90), apex, { hidden: 'hide', faceFill: { base: { color: K.teal, opacity: 0.3 } } });
      await ctx.play(AnimGroup([prev ? prev.hide({ runTime: 0.4 }) : E.Wait(0.01), p.show({ runTime: 0.7, lag: 0.02 })]));
      prev = p;
      await ctx.wait(0.3);
    }
    S.cone = sp.cone({ c: [0, 0, 0], r: TZ.r, apex, baseFill: K.teal });
    await ctx.play(AnimGroup([prev.hide({ runTime: 0.6 }), S.cone.show({ runTime: 0.8 })]));
  });

  root.LESSON = {
    title: 'Pyramids', beats,
    tint: [['V', K.pink, 'tex'], ['B', K.teal, 'tex'], ['h', K.gold, 'tex'], ['PO', K.gold, 'tex'], ['R', K.teal],
      ['base', K.teal, 'text'], ['altitude', K.gold, 'text'], ['lateral faces', K.peri, 'text'], ['lateral area', K.peri, 'text'],
      ['cross section', K.teal, 'text']],
  };
})(window);
