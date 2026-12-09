// "Prisms": the opening quote, then the beats, written for someone meeting prisms for the first time: every object is on
// screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (postpile) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: teal the bases (R, a prism's bases, a base's area), periwinkle (called violet) the lateral faces, the
// label and the lateral area. Edges, points and ℓ white; planes and hidden edges gray. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate } = E;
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
  // the box of some 3D points as a view projects them (the space's view now, or another view vw)
  const boxOf = (sp, pts, p = 0.5, vw = null) => {
    const v = vw || sp.view();
    const q = pts.map((x) => v.project(P3(x)));
    return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
  };
  const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const viewAs = (sp, o) => { const v = sp.view(); return CH15.view({ yaw: o.yaw, pitch: o.pitch, scale: v.scale, at: v.at }); };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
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
  // a face of a solid lights up light gray for a moment, then takes back its own fill (restore { color, opacity }) or none
  const blink = (solid, k, opacity = 0.35, restore = null) => E.Succession([solid.fillFace(k, K.light, { opacity, runTime: 0.3 }), E.Wait(0.15),
    restore ? solid.fillFace(k, restore.color, { opacity: restore.opacity, runTime: 0.3 }) : solid.fillFace(k, null, { runTime: 0.3 })]);
  // a net's face (a fill mob) takes a color
  const paint = (m, color, opacity = 0.25, runTime = 0.6) => E.Succession([now(() => m.set({ fill: color, fillOpacity: 0 })), E.Transform(m, { fillOpacity: opacity }, { runTime })]);
  // a label drawn on a small black patch (it hides the lines it sits on)
  const backed = (lab) => {
    const mk = lab.createEl;
    lab.createEl = function () { const el = mk.call(this); el.style.background = '#000'; el.style.padding = '0 3px'; el.style.borderRadius = '3px'; return el; };
    return lab;
  };
  // a word at a 3D point (plain text, never tinted)
  const word = (sp, p3, s, o = {}) => Text(s, { at: () => sp.view().project(P3(p3)), size: o.size || 15, color: o.color || K.muted, z: 9, dx: o.dx || 0, dy: o.dy || 0 });
  // a gray number that counts up beside a solid
  const tally = (sp, p3) => sp.label(p3, '', { color: K.muted, size: 18, dir: -90, gap: 4 });
  // fills: each face's own fill, which it takes back after it blinks
  const countFaces = (solid, names, lab, word1, fills = {}) => E.Succession(names.map((k, i) => AnimGroup([blink(solid, k, 0.4, fills[k]), now(() => lab.setTex(`\\text{${i + 1} ${i ? word1 + 's' : word1}}`))])));
  const fillsOf = (base, lat, n, bo = 0.25, lo = 0.2) => {
    const f = { base: { color: K.teal, opacity: bo }, top: { color: K.teal, opacity: bo } };
    if (lat) for (let i = 0; i < n; i++) f['lat' + i] = { color: K.peri, opacity: lo };
    if (!base) { delete f.base; delete f.top; }
    return f;
  };
  const noteText = (ctx, what) => (ctx.narrow ? `Standing in for a photograph of ${what.short}` : `A drawing standing in for a photograph of ${what.long}`);
  const POSTPILE = { short: 'the Devils Postpile', long: 'the Devils Postpile, California' };
  const BOOTH_NOTE = { short: 'a full phone booth', long: 'a crammed telephone booth, 1959' };

  // ================================================================== the rock columns (hook)
  const COL = FIG.COL;
  const colPrism = (sp, c, o = {}) => sp.prism(CH15.ngon(6, c.r, c.rot, c.c), [0, 0, c.h], o);
  const colPts = (c) => [...CH15.ngon(6, c.r, c.rot, c.c), ...CH15.ngon(6, c.r, c.rot, [c.c[0], c.c[1], c.h])];
  const columnBox = (sp) => boxOf(sp, colPts(COL), 0.9);

  beat('postpile', {
    learn: 'In the Sierra Nevada of California stand the rock columns of the Devils Postpile, some of them 60 feet tall. Most have six sides.',
    teach: 'Rock columns, some of them 60 feet tall.',
    ask: 'What do the rock columns of the Devils Postpile look like?',
    answer: 'Tall columns of rock, some of them 60 feet high. Most have six sides, with a flat top and a flat bottom.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = newSpace(ctx, { pitch: 14 });
    S.cols = FIG.COLUMNS.map((c) => colPrism(sp, c, { hidden: 'hide' }));
    camNow(ctx, boxOf(sp, FIG.COLUMNS.flatMap(colPts), 0.9), topIns(ctx));
    S.note = T(noteText(ctx, POSTPILE), topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
    S.ft = sp.label([COL.c[0] + COL.r, COL.c[1], COL.h - 0.5], '60\\text{ ft}', { color: K.muted, size: 16, dir: 0, gap: 8 });
    await ctx.play(LaggedStart(S.cols.map((c) => c.sweep({ runTime: 1.3 })), { lagRatio: 0.45 }));
    await ctx.play(AnimGroup([S.ft.show({ runTime: 0.5 }), FadeIn(S.note, { runTime: 0.6 })]));
  });

  const EDGES_OPTS = [{ id: 'e18', text: '18' }, { id: 'e12', text: '12' }, { id: 'e6', text: '6' }, { id: 'e24', text: '24' }];
  beat('edges-q', {
    learn: 'Look at one column. How many edges does it have, counting the hidden ones too? Tap one of the four number boxes below.',
    teach: 'Tap one of the four number boxes below.',
    ask: 'How many edges does one six-sided column have?',
    answer: 'Held until the end: 18. Six around the bottom, six around the top, and six joining them.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.col = S.cols[1];
    await ctx.play(AnimGroup([S.cols[0].hide(), S.cols[2].hide(), S.ft.hide(), fadeOf(S.note, 0.5)]));
    S.col.set({ hidden: 'dash' });
    const w = (S.opts = options(ctx, EDGES_OPTS));
    await ctx.play(AnimGroup([sp.turnTo({ pitch: 20 }, { runTime: 1 }), cam(ctx, boxOf(sp, colPts(COL), 0.9, viewAs(sp, { yaw: -30, pitch: 20 })), { bottom: w.inset().bottom }, 1)]));
    await ctx.play(w.show());
    S.edgesGuess = await ctx.ask(w, { default: 'e18' });
    ctx.say('Your guess is saved. We come back to it at the end; first, let’s see what kind of solid a column is.', 'Guess saved; we return to it at the end.');
    // the boxes go and the column settles in the middle (long enough that a quick second tap is not read as a double tap)
    await ctx.play(AnimGroup([w.hide(), cam(ctx, columnBox(sp), null, 2.8)]));
    S.opts = null;
  });

  beat('column', {
    learn: 'Its top and bottom are hexagons, polygons with six sides. They lie in two parallel planes, drawn here in gray.',
    teach: 'Top and bottom: in parallel planes.',
    ask: 'How do the top and bottom of the column sit?',
    answer: 'They are hexagons, and they lie in two parallel planes: planes that never meet.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, c = COL.c;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    const pl = (z) => sp.plane({ origin: [c[0], c[1], z], u: [1, 0, 0], v: [0, 1, 0], a: [-2.5, 2.5], b: [-2.5, 2.5] });
    S.colPlanes = [pl(0), pl(COL.h)];
    await ctx.play(cam(ctx, boxOf(sp, [...colPts(COL), ...S.colPlanes.flatMap((p) => p.pts3())], 0.5), null, 0.8));
    await ctx.play(AnimGroup([S.col.fillFace('base', K.light, { opacity: 0.3 }), S.col.fillFace('top', K.light, { opacity: 0.3 })]));
    await ctx.play(LaggedStart(S.colPlanes.map((p) => p.show({ runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  beat('par-edges', {
    learn: 'The six edges joining the top’s corners to the bottom’s corners are all parallel to one another.',
    teach: 'The joining edges are all parallel.',
    ask: 'How do the edges joining the top of the column to its bottom sit?',
    answer: 'All six are parallel to one another: they run in the same direction from the bottom hexagon to the top one.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(E.Succession([0, 1, 2, 3, 4, 5].map((i) => S.col.flashEdge(i, 6 + i))));
    await ctx.play(AnimGroup([0, 1, 2, 3, 4, 5].map((i) => S.col.flashEdge(i, 6 + i))));
  });

  beat('need', {
    learn: 'Solids like this come with other polygons for top and bottom, upright or leaning. To describe them all at once, we say how one is made.',
    teach: 'Goal: one recipe for all such solids.',
    ask: 'Why describe how a solid like the column is made?',
    answer: 'Such solids come in many shapes, with other polygons for the top and bottom, upright or leaning. A recipe for making one describes them all at once.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([...S.colPlanes.map((p) => p.hide({ runTime: 0.6 })), S.col.fillFace('base', null), S.col.fillFace('top', null)]));
    S.col.set({ color: K.muted });
    await ctx.play(S.col.flash());
  });

  // ================================================================== the recipe: planes A and B, R, ℓ
  const RC = FIG.RC, H = RC.H, L0 = RC.L0;
  const R_MID = [0, 1, 2].map((j) => RC.R.reduce((a, p) => a + p[j], 0) / RC.R.length);
  const top3 = [L0[0], L0[1], H];
  const at3 = (ab) => [top3[0] + ab[0], top3[1] + ab[1], H];
  // on a narrow stage: the prism and ℓ at the leans the beats use (or every lean the drag allows), with the smaller plane
  // patches' names; the patches may run off the sides
  const patchOf = (ctx) => (ctx.narrow ? RC.patchNarrow : RC.patch);
  const LEANS = [[0, 0], RC.lean, RC.sway];
  const DISK = [...Array(16).keys()].map((k) => [RC.disk * Math.cos(k * Math.PI / 8), RC.disk * Math.sin(k * Math.PI / 8)]);
  const recipeBox = (ctx, sp, leans = LEANS) => {
    if (ctx.narrow) {
      const P = RC.patchNarrow, n = [P.a[0] + 0.1 * (P.a[1] - P.a[0]) - 0.3, P.b[0] + 0.12 * (P.b[1] - P.b[0])];
      const pts = [[n[0], n[1], 0], [n[0], n[1], H]];
      for (const ab of leans) {
        const vec = FIG.vecOf(ab);
        pts.push(...RC.R, ...RC.R.map((p) => v3.add(p, vec)), v3.add(L0, v3.scale(vec, -0.3)), v3.add(L0, v3.scale(vec, 1.3)));
      }
      return boxOf(sp, pts, 0.4);
    }
    const pts = [];
    for (const z of [0, H]) for (const a of RC.patch.a) for (const b of RC.patch.b) pts.push([a, b, z]);
    // ℓ reaches 0.3 of its rise below plane A and above plane B, at any lean the drag allows
    for (const s of [-1, 1]) for (const t of [-1, 1]) pts.push([L0[0] + 1.3 * s * RC.disk * 0.71, L0[1] + 1.3 * t * RC.disk * 0.71, 1.3 * H]);
    pts.push([L0[0], L0[1], -0.3 * H]);
    return boxOf(sp, pts, 0.4);
  };
  const recipeWorld = (ctx) => {
    const sp = newSpace(ctx, { pitch: 24 });
    const P = patchOf(ctx);
    const pl = (z, name) => sp.plane({ origin: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0], a: P.a, b: P.b }, { name });
    S.pA = pl(0, 'A'); S.pB = pl(H, 'B');
    S.R = sp.poly(RC.R, { color: K.teal, width: 2.5, fill: K.teal, fillOpacity: 0.25 });
    S.ab = [0, 0];
    return sp;
  };
  // the prism R swept along ℓ (its direction follows S.ab); made with the full rise so its faces face outward
  const makePrism = (sp) => sp.prism(RC.R, () => FIG.vecOf(S.ab), { hidden: 'dash' });
  const traceSegs = (sp) => FIG.TRACE_PTS.map((p) => sp.seg(p, () => v3.add(p, v3.sub(S.pr.vertex3(5), S.pr.vertex3(0))), { color: K.light, width: 1 }));
  const abTo = (ctx, ab, runTime = 1) => {
    let a0 = null;
    const an = new E.Anim({ runTime }, {
      begin: () => { a0 = S.ab.slice(); },
      update: (t) => { S.ab = [a0[0] + (ab[0] - a0[0]) * t, a0[1] + (ab[1] - a0[1]) * t]; ctx.scene.requestRender(); },
      finish: () => { S.ab = ab.slice(); ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  };

  beat('setup', {
    learn: 'Start with two parallel planes, plane A and plane B. In plane A lies a polygonal region R: a pentagon together with its inside.',
    teach: 'Planes A and B; the region R in plane A.',
    ask: 'What do we start from to make a solid like the column?',
    answer: 'Two parallel planes, A and B, and a polygonal region R in plane A (here a pentagon together with its inside).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = recipeWorld(ctx);
    camNow(ctx, recipeBox(ctx, sp));
    S.Rname = sp.label(R_MID, 'R', { color: K.teal, size: 20, gap: 0 });
    await ctx.play(LaggedStart([S.pA.show({ runTime: 0.8 }), S.pB.show({ runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(S.R.show({ runTime: 0.9 }));
    await ctx.play(S.Rname.show({ runTime: 0.4 }));
  });

  const SLIDE_OPTS = [{ id: 'solid', text: 'A solid like the column' }, { id: 'walls', text: 'Only the walls around it' }, { id: 'copy', text: 'Just a copy of R on top' }];
  const SLIDE_SAY = {
    solid: 'Yes. Every point of $R$ traces a segment on the way up, and all those segments together fill a solid.',
    walls: '$R$’s edge sweeps out the walls, but its inside points trace segments too, and those fill the solid between.',
    copy: '$R$ does arrive on top as a copy, but every point traces a segment on the way, and those segments fill a solid.',
  };
  beat('slide-q', {
    learn: 'Now slide $R$ straight up, from plane A to plane B. What does it sweep out on the way? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Slide R straight up from plane A to plane B. What does it sweep out on the way?',
    answer: 'A solid like the column: every point of R traces a segment on the way, and all those segments together fill the solid.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.copy = sp.poly(RC.R.map((p) => () => [p[0], p[1], S.lift]), { color: K.teal, width: 2, dash: '6 5' });
    S.lift = 0;
    S.q = sp.label([-1, 0, 2.6], '?', { color: K.muted, size: 30, gap: 0 });
    const w = (S.opts = options(ctx, SLIDE_OPTS));
    await ctx.play(cam(ctx, recipeBox(ctx, sp), { bottom: w.inset().bottom }, 0.6));
    S.copy.place();
    const rise = new E.Anim({ runTime: 1 }, { update: (t) => { S.lift = 1 * t; ctx.scene.requestRender(); }, finish: () => { S.lift = 1; ctx.scene.requestRender(); } });
    rise.scene = ctx.scene;
    await ctx.play(rise);
    await ctx.play(AnimGroup([S.q.show({ runTime: 0.4 }), w.show()]));
    const g = await ctx.ask(w, { default: 'solid' });
    ctx.say(SLIDE_SAY[g] || SLIDE_SAY.solid, 'The sliding region sweeps out a solid.');
    await ctx.play(w.reveal('solid'));
    await ctx.play(AnimGroup([S.copy.hide({ runTime: 0.3 }), S.q.hide({ runTime: 0.3 }), S.Rname.hide({ runTime: 0.3 })]));
    S.pr = makePrism(sp);
    S.traces = traceSegs(sp);
    await ctx.play(AnimGroup([now(() => S.traces.forEach((t) => t.place())), S.pr.sweep({ runTime: 1.8 })]));
  });

  beat('line-l', {
    learn: 'We don’t have to slide straight up. Draw a line $\\ell$ that crosses both planes but doesn’t touch $R$; it only sets the slide’s direction.',
    teach: 'A line ℓ crossing both planes, not R.',
    ask: 'What line do we slide R along?',
    answer: 'Any line ℓ that crosses both planes but doesn’t touch R (it does not go through the region). It only sets the direction of the slide.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.opts.hide(), S.pr.hide({ runTime: 0.6 }), ...S.traces.map((t) => t.hide({ runTime: 0.6 }))]));
    S.opts = null;
    S.ab = RC.lean.slice();
    S.ell = sp.line(L0, () => at3(S.ab), { from: -0.3, to: 1.3 });
    S.ellName = sp.label(() => v3.lerp(L0, at3(S.ab), 1.22), '\\ell', { size: 22, dir: 0, gap: 10 });
    S.dotA = sp.point(L0, { size: 4 });
    S.dotB = sp.point(() => at3(S.ab), { size: 4 });
    await ctx.play(cam(ctx, recipeBox(ctx, sp), null, 0.6));
    await ctx.play(S.ell.show({ runTime: 1 }));
    await ctx.play(AnimGroup([S.ellName.show({ runTime: 0.5 }), S.dotA.show({ runTime: 0.4 }), S.dotB.show({ runTime: 0.4 })]));
  });

  beat('recipe', {
    learn: 'Slide $R$ along $\\ell$. Each point of $R$ traces a segment parallel to $\\ell$, from plane A to plane B.',
    teach: 'Slide R along ℓ to plane B.',
    ask: 'What does each point of R trace as R slides along ℓ?',
    answer: 'A segment parallel to ℓ, from plane A to plane B.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([now(() => S.traces.forEach((t) => t.place())), S.pr.sweep({ runTime: 2 })]));
  });

  const PRISM_TEXT = 'Take two parallel planes, a polygonal region $R$ in one of them, and a line $\\ell$ that crosses both planes but doesn’t touch $R$. All the segments parallel to $\\ell$ from a point of $R$ to the other plane make up a prism.';
  beat('prism-def', {
    learn: 'All those segments together make up a prism. The rock column is one, slid straight up; this leaning solid is one too.',
    teach: 'Prism: R slid along ℓ.',
    ask: 'What is a prism?',
    answer: 'Take two parallel planes, a polygonal region R in one, and a line ℓ crossing both planes but not touching R. All the segments parallel to ℓ from a point of R to the other plane make up a prism. The column and the leaning solid are both prisms.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup(S.traces.map((t) => t.hide({ runTime: 0.5 }))));
    S.traces.forEach((t) => t.destroy());
    S.traces = [];
    const c = (S.card = cardOf(ctx, 'Prism (definition)', PRISM_TEXT));
    await ctx.play(cam(ctx, recipeBox(ctx, sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  // ================================================================== tilt: the top is always a copy of R
  const tiltText = (st) => `upright: ${st.up ? 'done' : 'not yet'} · leaning again: ${st.lean ? 'done' : 'not yet'}`;
  beat('tilt', {
    learn: 'Drag the white dot where $\\ell$ crosses plane B: stand $\\ell$ upright, then lean it again. Watch the top face and the areas above.',
    teach: 'Drag the white dot on plane B.',
    ask: 'As ℓ leans one way and another, what happens to the top face of the prism?',
    answer: 'It stays R slid along ℓ: the same shape as R and the same area, however ℓ leans.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    await ctx.play(S.card.hide());
    S.ro = CH10.readout(ctx.scene, [
      { id: 'R', tex: `\\text{area of } ${col(K.teal, 'R')}`, value: FIG.areaR, dp: 2 },
      { id: 'top', tex: '\\text{area of the top face}', value: () => CH15.polyArea(S.pr.V3().slice(5)), dp: 2 },
    ], { place: 'top', size: n ? 15 : 18 });
    const st = { up: !!ctx.store.up, lean: !!ctx.store.lean };
    S.counter = T(tiltText(st), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, recipeBox(ctx, sp, [...LEANS, ...DISK]), ins(S.ro.inset(), counterIns(ctx)), 0.8), S.ro.show(), FadeIn(S.counter, { runTime: 0.4 }), S.dotB.hide({ runTime: 0.3 })]));
    const proj = sp.onPlane(top3, [1, 0, 0], [0, 1, 0], { disk: RC.disk, snaps: [[0, 0]] });
    sp.spot('upright', at3(RC.spots.upright));
    sp.spot('lean', at3(RC.spots.lean));
    const fmt = (v) => (Math.round(v * 100) / 100).toString();
    const h = (S.handle = CH10.handle(ctx.scene, sp.view().project(at3(S.ab)), { id: 'top', project: proj,
      valueText: () => (Math.hypot(S.ab[0], S.ab[1]) < 1e-6 ? 'ℓ upright' : `ℓ leaning ${fmt(Math.hypot(S.ab[0], S.ab[1]))}`) }));
    h.on('change', (v) => { S.ab = proj.ab(v.p); ctx.scene.requestRender(); });
    const done = () => !!(ctx.store.up && ctx.store.lean);
    h.on('release', () => {
      const L = Math.hypot(S.ab[0], S.ab[1]);
      if (L < 1e-6) ctx.store.up = true;
      else if (L >= 1 - 1e-6 && ctx.store.up) ctx.store.lean = true;
      ctx.store.ab = S.ab.slice();
      S.counter.setContent(tiltText(ctx.store));
      if (done()) sayNow(ctx, 'However $\\ell$ leans, the top face is $R$ slid along $\\ell$: the same shape as $R$, and the same area.', 'The top face is always a copy of R.');
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.ab = (ctx.store.ab || RC.spots.lean).slice();
      h.setDraft(sp.view().project(at3(S.ab)));
      S.counter.setContent(tiltText({ up: true, lean: true }));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  beat('bases', {
    learn: 'The two faces in the parallel planes are the prism’s bases. A slide (a translation) keeps every distance, so the bases are congruent.',
    teach: 'Bases: congruent, in parallel planes.',
    ask: 'What are the bases of a prism, and why are they congruent?',
    answer: 'The two faces in the parallel planes. The top one is R slid along ℓ, and a slide (a translation) keeps every distance, so the two bases are congruent.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.ro.hide(), S.handle.hide(), fadeOf(S.counter, 0.4)]));
    await ctx.play(AnimGroup([abTo(ctx, RC.lean, 0.9), cam(ctx, recipeBox(ctx, sp), null, 0.8)]));
    // on a phone the plane names sit left of the prism, so the words go below the bottom base and above the top one
    const lowHigh = (k, sign) => () => {
      const P = S.pr.V3().slice(k, k + 5), v = sp.view();
      return P.reduce((a, q) => (sign * v.project(q)[1] > sign * v.project(a)[1] ? q : a));
    };
    S.baseWords = ctx.narrow
      ? [sp.label(lowHigh(0, -1), '\\text{base}', { color: K.teal, size: 18, dir: -90, gap: 8 }),
        sp.label(lowHigh(5, 1), '\\text{base}', { color: K.teal, size: 18, dir: 90, gap: 8 })]
      : [sp.label([-2.7, -0.6, 0], '\\text{base}', { color: K.teal, size: 18, dir: 180, gap: 8 }),
        sp.label(() => v3.add([-2.7, -0.6, 0], FIG.vecOf(S.ab)), '\\text{base}', { color: K.teal, size: 18, dir: 180, gap: 8 })];
    await ctx.play(AnimGroup([S.pr.fillFace('base', K.teal, { opacity: 0.25 }), S.pr.fillFace('top', K.teal, { opacity: 0.25 }), S.R.hide({ runTime: 0.4 })]));
    await ctx.play(LaggedStart(S.baseWords.map((l) => l.show({ runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  const LAT_OPTS = [{ id: 'para', text: 'A parallelogram' }, { id: 'rect', text: 'A rectangle' }, { id: 'trap', text: 'A trapezoid' }];
  const LAT_SAY = {
    para: 'Yes. Its slanted sides are both parallel to $\\ell$, and its top side is its bottom side slid along $\\ell$: a parallelogram.',
    rect: 'Upright, yes; leaning, its corners aren’t right angles. Its slanted sides are parallel, and so are its top and bottom: a parallelogram.',
    trap: 'Both pairs are parallel: the slanted sides run along $\\ell$, and the top side is the bottom side slid along $\\ell$. A parallelogram.',
  };
  beat('lateral-q', {
    learn: 'Now the other faces. When the prism leans, what shape is each one, like the face lit up here? Tap one of the three boxes below.',
    teach: 'Tap one of the three shape boxes below.',
    ask: 'When the prism leans, what shape is each of its other faces?',
    answer: 'A parallelogram: its slanted sides are both parallel to ℓ, and its top side is its bottom side slid along ℓ, so both pairs of opposite sides are parallel.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup(S.baseWords.map((l) => l.hide({ runTime: 0.4 }))));
    await ctx.play(S.pr.fillFace('lat2', K.light, { opacity: 0.35 }));
    const w = (S.opts = options(ctx, LAT_OPTS));
    await ctx.play(cam(ctx, recipeBox(ctx, sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'para' });
    ctx.say(LAT_SAY[g] || LAT_SAY.para, 'Each side face is a parallelogram.');
    await ctx.play(w.reveal('para'));
    await ctx.play(AnimGroup([S.pr.flashEdge(2, 7), S.pr.flashEdge(3, 8)]));
    await ctx.play(AnimGroup([S.pr.flashEdge(2, 3), S.pr.flashEdge(7, 8)]));
  });

  beat('lateral-faces', {
    learn: 'These are the lateral faces (lateral means at the side), joining the two bases. However $\\ell$ leans, each stays a parallelogram.',
    teach: 'Lateral faces: always parallelograms.',
    ask: 'What are the lateral faces of a prism?',
    answer: 'The faces other than the two bases (lateral means at the side). Each joins a side of one base to the matching side of the other, and each is a parallelogram, however ℓ leans.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), S.pr.fillFace('lat2', null, { runTime: 0.4 })]));
    S.opts = null;
    await ctx.play(LaggedStart([0, 1, 2, 3, 4].map((i) => S.pr.fillFace('lat' + i, K.peri, { opacity: 0.22, runTime: 0.5 })), { lagRatio: 0.35 }));
    // ℓ leans another way and back: the violet faces stay parallelograms all the way
    await ctx.play(E.Succession([abTo(ctx, RC.sway, 1.6), E.Wait(0.3), abTo(ctx, RC.lean, 1.6)]));
  });

  beat('lateral-edges', {
    learn: 'Where two lateral faces meet is a lateral edge. Each is the path a corner of $R$ traced, so all lateral edges are parallel to $\\ell$.',
    teach: 'Lateral edges: all parallel to ℓ.',
    ask: 'What are the lateral edges of a prism, and how do they sit?',
    answer: 'The edges where two lateral faces meet. Each is the segment a corner of R traced as it slid, so all of them are parallel to ℓ (and to one another).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.latSegs = [0, 1, 2, 3, 4].map((i) => {
      const hid = S.pr.isHiddenEdge(i, 5 + i);
      return sp.seg(() => S.pr.vertex3(i), () => S.pr.vertex3(5 + i), hid ? { color: K.muted, width: 2, behind: true } : { color: K.text, width: 4.5 });
    });
    await ctx.play(LaggedStart(S.latSegs.map((s) => s.show({ runTime: 0.6 })), { lagRatio: 0.45 }));
    await ctx.play(S.ell.flash());
  });

  // ================================================================== right or oblique; names
  const RO = FIG.RO;
  const roPts = () => [RO.upright, RO.oblique].flatMap((p) => { const b = CH15.ngon(5, RO.r, 90, p.c); return [...b, ...b.map((q) => v3.add(q, p.vec))]; });
  beat('right-oblique', {
    learn: 'When the lateral edges are perpendicular to the planes of the bases, the prism is a right prism. Otherwise it is an oblique prism.',
    teach: 'Right prism or oblique prism.',
    ask: 'What makes a prism right, and what makes it oblique?',
    answer: 'A right prism’s lateral edges are perpendicular to the planes of its bases; an oblique prism’s are not (they meet those planes but are not perpendicular to them).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    const fills = fillsOf(true, true, 5);
    S.up5 = sp.prism(CH15.ngon(5, RO.r, 90, RO.upright.c), RO.upright.vec, { faceFill: fills });
    S.ob5 = sp.prism(CH15.ngon(5, RO.r, 90, RO.oblique.c), RO.oblique.vec, { faceFill: fills });
    const v2 = S.up5.vertex3(2), v3p = S.up5.vertex3(3);
    S.upRight = sp.right(v2, [0, 0, 1], v3.sub(v3p, v2), { size: 0.45 });
    const under = (p) => [p.c[0] + p.vec[0] / 2, p.c[1] - RO.r, -0.5];
    S.roWords = [word(sp, under(RO.upright), 'right prism', { color: K.text, size: 16, dy: 14 }), word(sp, under(RO.oblique), 'oblique prism', { color: K.text, size: 16, dy: 14 })];
    camNow(ctx, boxOf(sp, [...roPts(), under(RO.upright), under(RO.oblique)], 0.9));
    await ctx.play(LaggedStart([S.up5.show({ runTime: 1 }), S.ob5.show({ runTime: 1 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.upRight.show({ runTime: 0.4 }), ...S.roWords.map((t) => FadeIn(t, { runTime: 0.5 }))]));
  });

  const NAME_OPTS = [{ id: 'obl5', text: 'An oblique pentagonal prism' }, { id: 'right5', text: 'A right pentagonal prism' }, { id: 'obl6', text: 'An oblique hexagonal prism' }];
  const NAME_SAY = {
    obl5: 'Yes. Its lateral edges lean, so it is oblique, and its bases have five sides, so it is pentagonal.',
    right5: 'Its bases are pentagons, yes, but its lateral edges lean instead of standing perpendicular: oblique, not right.',
    obl6: 'It leans, so it is oblique, but count a base’s sides: five, not six. An oblique pentagonal prism.',
  };
  const obBox = (sp) => { const b = CH15.ngon(5, RO.r, 90, RO.oblique.c); return boxOf(sp, [...b, ...b.map((q) => v3.add(q, RO.oblique.vec))], 1); };
  beat('name-q', {
    learn: 'A prism is also named by its bases: triangular, pentagonal, hexagonal and so on. What is this one’s full name? Tap one of the boxes below.',
    teach: 'Tap one of the three name boxes below.',
    ask: 'A prism is named by its lateral edges (right or oblique) and by its bases. What is the leaning prism’s full name?',
    answer: 'It is oblique, since its lateral edges lean, and pentagonal, since its bases are pentagons (five sides).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.up5.hide(), S.upRight.hide(), fadeOf(S.roWords, 0.5)]));
    S.up5.destroy(); S.upRight.destroy();
    const w = (S.opts = options(ctx, NAME_OPTS));
    await ctx.play(cam(ctx, obBox(sp), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'obl5' });
    ctx.say(NAME_SAY[g] || NAME_SAY.obl5, 'An oblique pentagonal prism.');
    await ctx.play(w.reveal('obl5'));
    // the base's five sides count 1 to 5, then a lateral edge flashes, leaning
    const B = CH15.ngon(5, RO.r, 90, RO.oblique.c), cc = RO.oblique.c;
    S.sideNums = B.map((p, i) => {
      const m = v3.mid(p, B[(i + 1) % 5]), out = v3.add(m, v3.scale(v3.norm(v3.sub(m, cc)), 0.75));
      const lab = sp.label(out, String(i + 1), { color: K.muted, size: 17, gap: 0 });
      backed(lab.label);
      return lab;
    });
    await ctx.play(LaggedStart(S.sideNums.map((l) => l.show({ runTime: 0.3 })), { lagRatio: 0.6 }));
    await ctx.play(S.ob5.flashEdge(2, 7));
  });

  beat('column-name', {
    learn: 'And the rock column? Its lateral edges are perpendicular to its bases, which are hexagons. It is a right hexagonal prism.',
    teach: 'The column: a right hexagonal prism.',
    ask: 'What is the full name of the rock column’s shape?',
    answer: 'A right hexagonal prism: its bases are hexagons, and its lateral edges are perpendicular to the planes of its bases.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.col = colPrism(sp, COL, { faceFill: fillsOf(true, true, 6) });
    const v = S.col.vertex3(3), w0 = S.col.vertex3(4);
    S.colRight = sp.right(v, [0, 0, 1], v3.sub(w0, v), { size: 0.4 });
    S.colWord = word(sp, [COL.c[0], COL.c[1] - COL.r, -0.4], 'right hexagonal prism', { color: K.text, size: 16, dy: 14 });
    camNow(ctx, boxOf(sp, [...colPts(COL), [COL.c[0] - 2, COL.c[1] - COL.r, -0.6], [COL.c[0] + 2, COL.c[1] - COL.r, -0.6]], 0.8));
    await ctx.play(S.col.sweep({ runTime: 1.4 }));
    await ctx.play(AnimGroup([S.colRight.show({ runTime: 0.4 }), FadeIn(S.colWord, { runTime: 0.5 })]));
  });

  // ================================================================== a cube is a prism
  const CU = FIG.CUBE;
  const CUBE_SETS = [['bottom', 'top'], ['front', 'back'], ['left', 'right']];
  const cubeFill = (cube, pair) => AnimGroup(['bottom', 'top', 'front', 'back', 'left', 'right'].map((k) => (pair.includes(k)
    ? cube.fillFace(k, K.teal, { opacity: 0.3, runTime: 0.5 }) : cube.fillFace(k, K.peri, { opacity: 0.15, runTime: 0.5 }))));
  beat('cube-prism', {
    learn: 'A cube is a prism too, in three ways: any two opposite faces can be its bases, and then the four faces around them are lateral.',
    teach: 'A cube is a prism three ways.',
    ask: 'Is a cube a prism? In how many ways?',
    answer: 'Yes, in three ways: any pair of opposite faces can be the bases (they are congruent and lie in parallel planes), and the four faces around them are the lateral faces.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.cube = sp.box(CU.corner, [CU.e, CU.e, CU.e]);
    camNow(ctx, boxOf(sp, S.cube.V3(), 1));
    await ctx.play(S.cube.show({ runTime: 1 }));
    await ctx.play(E.Succession(CUBE_SETS.map((pair) => E.Succession([cubeFill(S.cube, pair), E.Wait(0.9)]))));
  });

  // ================================================================== the match box and its label
  const BX = FIG.BOX;
  const LR = BX.r * 1.02;
  const LH = BX.label[1] - BX.label[0];
  const boxBase = CH15.ngon(6, BX.r, BX.rot), labBase = CH15.ngon(6, LR, BX.rot, [0, 0, BX.label[0]]);
  const LAB_HINGES = { lat4: ['lat3', 4, 10], lat5: ['lat4', 5, 11], lat0: ['lat5', 0, 6], lat1: ['lat0', 1, 7], lat2: ['lat1', 2, 8] };
  // the label slides off the box before it unwraps: to the right on a wide stage, below on a narrow one
  const labShift = (ctx) => {
    const u = v3.norm(v3.sub(labBase[4], labBase[3]));
    return ctx.narrow ? v3.add(v3.scale(u, -3), [0, 0, -(BX.label[1] + 1)]) : v3.scale(u, 2.8);
  };
  const matchesBox = (ctx, sp, opened) => {
    const pts = [...boxBase, ...boxBase.map((p) => [p[0], p[1], BX.h])];
    if (opened) {
      const sh = labShift(ctx), u = v3.norm(v3.sub(labBase[4], labBase[3]));
      const lo = labBase.map((p) => v3.add(p, sh)), hi = lo.map((p) => v3.add(p, [0, 0, LH]));
      const s0 = v3.add(labBase[3], sh), s1 = v3.add(s0, v3.scale(u, 6 * LR));
      pts.push(...lo, ...hi, s0, s1, v3.add(s0, [0, 0, LH]), v3.add(s1, [0, 0, LH]));
    }
    return boxOf(sp, pts, 0.7);
  };
  beat('matches', {
    learn: 'Long matches for a fireplace often come in a box shaped like a right hexagonal prism, with a label wrapped around its six lateral faces.',
    teach: 'A match box with a label around it.',
    ask: 'What shape is the box of long fireplace matches, and where is its label?',
    answer: 'A right hexagonal prism; the label is wrapped around its six lateral faces.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.mbox = sp.prism(boxBase, [0, 0, BX.h], { hidden: 'dash' });
    S.lab = sp.prism(labBase, [0, 0, LH], { color: K.peri, hidden: 'hide', faceFill: fillsOf(false, true, 6, 0, 0.35) });
    camNow(ctx, matchesBox(ctx, sp, false));
    await ctx.play(S.mbox.show({ runTime: 1.1 }));
    // the label wraps the lateral faces; the two hexagons it leaves bare are the bases
    await ctx.play(AnimGroup([S.lab.show({ runTime: 0.9 }), S.mbox.fillFace('base', K.teal, { opacity: 0.25 }), S.mbox.fillFace('top', K.teal, { opacity: 0.25 })]));
  });

  const LABEL_OPTS = [{ id: 'rect', text: 'One long rectangle' }, { id: 'hex', text: 'A hexagon' }, { id: 'six', text: 'Six separate pieces' }];
  const LABEL_SAY = {
    rect: 'Yes. It is the six lateral faces side by side, all with the same height: one long rectangle.',
    hex: 'The hexagons are the box’s bases, and the label doesn’t cover them. Laid flat, the six lateral faces make one long rectangle.',
    six: 'The label is one piece; its six panels stay joined at their edges. Laid flat, they make one long rectangle.',
  };
  beat('label-q', {
    learn: 'Cut the label along its seam, the edge lit up here, and lay it flat. What shape is it? Tap one of the three boxes below.',
    teach: 'Tap one of the three shape boxes below.',
    ask: 'Cut the label along its seam and lay it flat. What shape is it?',
    answer: 'One long rectangle: the six lateral faces side by side, all of the same height.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, LABEL_OPTS));
    await ctx.play(cam(ctx, matchesBox(ctx, sp, true), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(E.Succession([S.lab.flashEdge(3, 9), S.lab.flashEdge(3, 9)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'rect' });
    ctx.say(LABEL_SAY[g] || LABEL_SAY.rect, 'The label: the lateral faces laid flat.');
    await ctx.play(w.reveal('rect'));
    await ctx.play(S.lab.moveBy(labShift(ctx), { runTime: 1 }));
    S.labNet = sp.net(S.lab, { root: 'lat3', faces: ['lat0', 'lat1', 'lat2', 'lat3', 'lat4', 'lat5'], hinges: LAB_HINGES });
    await ctx.play(S.labNet.unfold({ runTime: 2.4, turnView: false }));
  });

  const LATDEF_TEXT = 'A prism’s lateral area is what the areas of its lateral faces add up to. Its total area adds the areas of its two bases to that.';
  beat('lateral-def', {
    learn: 'The label’s area is the box’s lateral area: the areas of its lateral faces added up. With both bases added too, it is the total area.',
    teach: 'Lateral area; total area adds the bases.',
    ask: 'What are the lateral area and the total area of a prism?',
    answer: 'The lateral area adds up the areas of the lateral faces (it is the label’s area). The total area adds the areas of the two bases to it.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const c = (S.card = cardOf(ctx, 'Lateral area, total area (definitions)', LATDEF_TEXT));
    await ctx.play(cam(ctx, matchesBox(ctx, sp, true), c.inset(), 0.8));
    await ctx.play(c.show());
    await ctx.play(AnimGroup([S.mbox.flashFace('base'), S.mbox.flashFace('top')]));
  });

  // ================================================================== the pattern of six squares and two regular hexagons
  const PAT = FIG.PAT;
  // the folded prism is seen across its axis (the axis runs along y, away from the viewer at yaw 0)
  const FOLD_VIEW = { yaw: -60, pitch: 25 };
  const eqsOf = (ctx) => CH10.eqs(ctx.scene, { size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 330, maxNarrow: 4 });
  // the flat pattern seen from above and the folded solid seen from the side, in one frame
  const patternBox = (sp) => {
    // the flat pattern's box, taken once while it lies flat (later beats frame it while it is folded)
    const flat = S.flatBox || (S.flatBox = boxOf(sp, S.patNet.pts3(), 0.5, viewAs(sp, { yaw: 0, pitch: 90 })));
    const folded = boxOf(sp, S.patPrism.V3(), 0.8, viewAs(sp, FOLD_VIEW));
    return union(flat, folded);
  };
  const squareSide = (k, i) => () => { const P = S.patNet.pts3s(k); return P[i]; };
  beat('pattern', {
    learn: 'This pattern has six squares, each with side $s$, and two regular hexagons. Cut out, it can be folded into a polyhedron.',
    teach: 'Six squares with side s, two hexagons.',
    ask: 'What is the pattern made of?',
    answer: 'Six squares in a row, each with side s, and two regular hexagons hanging from the third square. Cut out, it folds into a polyhedron.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { yaw: 0, pitch: 90 });
    S.patPrism = sp.prism(PAT.base, PAT.vec, { hidden: 'dash' });
    S.patNet = sp.net(S.patPrism, { root: 'lat4', hinges: PAT.hinges, view: { yaw: 0, pitch: 90 } });
    S.patNet.setT(1);
    const on = S.patNet.mobs.filter((m) => m.scene);
    if (on.length) ctx.scene.remove(...on);
    S.dimS = [sp.dim(squareSide('lat4', 0), squareSide('lat4', 1), 's'), sp.dim(squareSide('lat1', 1), squareSide('lat1', 2), 's')];
    camNow(ctx, patternBox(sp));
    await ctx.play(S.patNet.show({ runTime: 1.4, lag: 0.1 }));
    await ctx.play(AnimGroup(S.dimS.map((d) => d.show({ runTime: 0.5 }))));
  });

  const FOLD_OPTS = [{ id: 'rhex', text: 'A right hexagonal prism' }, { id: 'ohex', text: 'An oblique hexagonal prism' }, { id: 'cube', text: 'A cube' }];
  const FOLD_SAY = {
    rhex: 'Yes. The hexagons become the bases and the squares the lateral faces, which meet the bases at right angles: a right prism.',
    ohex: 'Square faces have right angles, so the lateral edges stand perpendicular to the bases: a right hexagonal prism.',
    cube: 'A cube has six square faces and nothing else. Here the hexagons become the bases: a right hexagonal prism.',
  };
  beat('fold-q', {
    learn: 'What polyhedron does the pattern fold into? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes naming a solid.',
    ask: 'What polyhedron does the pattern fold into?',
    answer: 'A right hexagonal prism: the hexagons become its bases and the six squares its lateral faces; square corners make the lateral edges perpendicular to the bases.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, FOLD_OPTS));
    await ctx.play(cam(ctx, patternBox(sp), { bottom: w.inset().bottom }, 0.6));
    const pulse = (m) => E.Succession([paint(m, K.light, 0.45, 0.4), E.Transform(m, { fillOpacity: 0 }, { runTime: 0.4 })]);
    await ctx.play(AnimGroup([pulse(S.patNet.face('base')), pulse(S.patNet.face('top'))]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'rhex' });
    ctx.say(FOLD_SAY[g] || FOLD_SAY.rhex, 'A right hexagonal prism.');
    await ctx.play(w.reveal('rhex'));
    // the hexagons turn teal (they become the bases) and the squares violet (the lateral faces), then it folds up
    await ctx.play(AnimGroup([...S.dimS.map((d) => d.hide({ runTime: 0.3 })), paint(S.patNet.face('base'), K.teal, 0.3, 0.5), paint(S.patNet.face('top'), K.teal, 0.3, 0.5),
      ...PAT.squares.map((k) => paint(S.patNet.face(k), K.peri, 0.25, 0.5))]));
    const folded = boxOf(sp, S.patPrism.V3(), 0.8, viewAs(sp, FOLD_VIEW));
    await ctx.play(AnimGroup([S.patNet.fold({ runTime: 2.4, view: FOLD_VIEW }), cam(ctx, folded, { bottom: w.inset().bottom }, 2.4)]));
  });

  const LAT_TEX = `\\text{lateral area} = ${col(K.peri, '6s^2')}`;
  beat('lat-area', {
    learn: 'Unfold it again. Its lateral faces are the six squares, each with area $s^2$, so its lateral area is $6s^2$.',
    teach: 'Lateral area: $6s^2$.',
    ask: 'What is the lateral area of the folded prism?',
    answer: '6s²: its lateral faces are the six squares, and each has area s² (a square with side s).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, patternBox(sp), q.inset(), 0.6));
    await ctx.play(S.patNet.unfold({ runTime: 2 }));
    await ctx.play(AnimGroup(S.dimS.map((d) => d.show({ runTime: 0.4 }))));
    await ctx.play(LaggedStart(PAT.squares.map((k) => paint(S.patNet.face(k), K.peri, 0.25, 0.4)), { lagRatio: 0.4 }));
    await ctx.play(q.add(LAT_TEX, { id: 'lat-line' }).anim);
  });

  const hexP = (i) => () => S.patNet.pts3s('base')[i];
  const hexC = () => { const Q = S.patNet.pts3s('base'); return [0, 1, 2].map((j) => Q.reduce((s, p) => s + p[j], 0) / Q.length); };
  beat('hex-how', {
    learn: 'Now one base. We know how to find a triangle’s area, but not a hexagon’s. How could we cut this hexagon into triangles?',
    teach: 'Ask: how to cut it into triangles?',
    ask: 'We can find the area of a triangle. How could a regular hexagon be cut into triangles?',
    answer: 'With lines through its center, joining opposite corners: they cut it into six triangles, one under each side.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(paint(S.patNet.face('base'), K.teal, 0.3));
    S.hexC = sp.point(hexC, { size: 4 });
    await ctx.play(S.hexC.show({ runTime: 0.4 }));
  });

  beat('hex-split', {
    learn: 'Lines through the center cut it into six equilateral triangles, as in the lesson on regular polygons. Their sides match the squares’: $s$.',
    teach: 'Six equilateral triangles, side s.',
    ask: 'What do lines through its center cut a regular hexagon into?',
    answer: 'Six equilateral triangles: as the lesson on regular polygons showed, each has a 60° angle between two equal radii, so it is equilateral. Its outer side is a side of the hexagon, which matches the squares’ side s.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const P = hexP, C = hexC;
    S.hexLines = [0, 1, 2].map((i) => sp.seg(P(i), P(i + 3), { color: K.muted, width: 1.5 }));
    await ctx.play(LaggedStart(S.hexLines.map((l) => l.show({ runTime: 0.5 })), { lagRatio: 0.5 }));
    const tris = [0, 1, 2, 3, 4, 5].map((i) => sp.poly([C, P(i), P((i + 1) % 6)], { color: K.muted, width: 1, fill: K.light, fillOpacity: 0.4 }));
    await ctx.play(E.Succession(tris.map((t) => E.Succession([t.show({ runTime: 0.2 }), E.Wait(0.1), t.hide({ runTime: 0.2 })]))));
    tris.forEach((t) => t.destroy());
  });

  const HEX0 = `\\text{one base} = ${col(K.teal, '6 \\cdot \\tfrac{s^2}{4}\\sqrt3')}`;
  const HEX1 = `\\text{one base} = ${col(K.teal, '\\tfrac{3s^2}{2}\\sqrt3')}`;
  beat('hex-area', {
    learn: 'Each triangle has area $\\tfrac{s^2}{4}\\sqrt3$, by the Equilateral Triangle Area Corollary. So one base has 6 times that.',
    teach: 'One base: $6 \\cdot \\tfrac{s^2}{4}\\sqrt3$.',
    ask: 'What is the area of one hexagonal base?',
    answer: 'Each equilateral triangle with side s has area (s²/4)√3 (the Equilateral Triangle Area Corollary), so the hexagon has 6 · (s²/4)√3.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.add(HEX0, { id: 'hex-line' }).anim);
  });

  beat('hex-simplify', {
    learn: 'Since $\\tfrac64 = \\tfrac32$, $6 \\cdot \\tfrac{s^2}{4}$ is $\\tfrac{3s^2}{2}$. So the area of one base is $\\tfrac{3s^2}{2}\\sqrt3$.',
    teach: 'One base: $\\tfrac{3s^2}{2}\\sqrt3$.',
    ask: 'How does 6 · (s²/4)√3 simplify?',
    answer: '6/4 = 3/2, so 6 · (s²/4)√3 = (3s²/2)√3.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.replace('hex-line', HEX1, { runTime: 1.2 }));
  });

  const TOT0 = '\\text{total area} = \\phantom{0}';
  const TOT1 = `\\text{total area} = ${col(K.peri, '6s^2')} + 2 \\cdot ${col(K.teal, '\\tfrac{3s^2}{2}\\sqrt3')}`;
  const TOT2 = `\\text{total area} = ${col(K.peri, '6s^2')} + ${col(K.teal, '3s^2\\sqrt3')}`;
  beat('total', {
    learn: 'For the total area, add the two hexagons to the six squares: $6s^2 + 2 \\cdot \\tfrac{3s^2}{2}\\sqrt3$.',
    teach: 'Total area: the squares plus two hexagons.',
    ask: 'How is the total area of the folded prism made up?',
    answer: 'The lateral area plus the two bases: 6s² + 2 · (3s²/2)√3.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(paint(S.patNet.face('top'), K.teal, 0.3));
    await ctx.play(q.add(TOT0, { id: 'tot' }).anim);
    await ctx.play(q.replace('tot', TOT1, { extra: ['lat-line', 'hex-line'], runTime: 1.4 }));
  });

  beat('total-sum', {
    learn: '$2 \\cdot \\tfrac32$ is 3, so the total area is $6s^2 + 3s^2\\sqrt3$: about 11.2 times the area $s^2$ of one square.',
    teach: 'Total area: $6s^2 + 3s^2\\sqrt3$.',
    ask: 'What is the total area of the folded prism?',
    answer: '6s² + 3s²√3 (since 2 · 3/2 = 3), about 11.2 s².',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('tot', TOT2, { runTime: 1.2 }));
    await ctx.play(q.note('\\approx 11.2\\,s^2', { id: 'tot-n', near: 'tot' }).anim);
  });

  // ================================================================== your turn: the fewest faces
  const YT = FIG.YT;
  const ytPts = () => [...YT.prism.base, ...YT.prism.base.map((p) => v3.add(p, YT.prism.vec)), ...YT.pyramid.base, YT.pyramid.apex,
    [-YT.gap / 2, -YT.r, -1.2], [YT.pyramid.apex[0], -YT.r, -1.2]];
  const TAGS = {
    wide: ['Ollie: a polygon has at least 3 sides, so a prism has at least 4 faces.', 'Alice: four walls don’t make a prism.'],
    narrow: ['Ollie: a polygon has at least 3 sides,', 'so a prism has at least 4 faces.', 'Alice: four walls don’t make a prism.'],
  };
  const TRI_FILL = fillsOf(true, true, 3);
  const PYR_FILL = { base: { color: K.light, opacity: 0.12 }, lat0: { color: K.light, opacity: 0.12 }, lat1: { color: K.light, opacity: 0.12 }, lat2: { color: K.light, opacity: 0.12 } };
  const YT_OPTS = [{ id: 'f5', text: '5' }, { id: 'f4', text: '4' }, { id: 'f6', text: '6' }];
  const YT_SAY = {
    f5: 'Yes, 5. The fewest sides a base can have is 3, so there are 3 lateral faces, plus the 2 bases: 5. Alice is right.',
    f4: 'That’s Ollie’s answer. A prism needs 2 bases, and triangle bases give 3 lateral faces: 2 + 3 = 5. Alice is right.',
    f6: '6 is a cube’s count. With triangles for bases, a prism has 3 lateral faces and 2 bases: 5.',
  };
  beat('your-turn', {
    learn: 'Your turn. Ollie and Alice disagree. What is the least number of faces a prism can have? Tap one of the three number boxes below.',
    teach: 'Tap one of the three number boxes below.',
    ask: 'Ollie says that since a polygon has at least 3 sides, a prism has at least 4 faces; Alice says four walls don’t make a prism. What is the least number of faces a prism can have?',
    answer: '5: a triangular prism, with 2 triangular bases and 3 lateral faces. Alice is right.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx, { pitch: YT.pitch });
    const tags = ctx.narrow ? TAGS.narrow : TAGS.wide;
    S.tags = tags.map((s, i) => T(s, topAt(ctx, i), { size: ctx.narrow ? 16 : 17, color: K.text }));
    S.tri = sp.prism(YT.prism.base, YT.prism.vec, { faceFill: TRI_FILL });
    S.triCount = tally(sp, [-YT.gap / 2, -YT.r, -0.3]);
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, boxOf(sp, ytPts(), 0.6), ins(topIns(ctx, tags.length), { bottom: w.inset().bottom }));
    await ctx.play(LaggedStart(S.tags.map((t) => FadeIn(t, { runTime: 0.5 })), { lagRatio: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'f5' });
    ctx.say(YT_SAY[g] || YT_SAY.f5, 'At least 5 faces.');
    await ctx.play(w.reveal('f5'));
    await ctx.play(S.tri.show({ runTime: 1 }));
    S.triCount.place();
    await ctx.play(countFaces(S.tri, ['base', 'top', 'lat0', 'lat1', 'lat2'], S.triCount, 'face', TRI_FILL));
  });

  beat('your-turn-why', {
    learn: 'Ollie’s 4 counts only one base. Four triangles can close a solid, but its edges meet at a point: it has no second base, so it isn’t a prism.',
    teach: 'Four faces can close a solid, not a prism.',
    ask: 'Why is Ollie’s 4 wrong, even though four triangles can close up a solid?',
    answer: 'A prism has two bases plus at least 3 lateral faces. A solid of four triangles has its slanted edges meeting at one point, not running parallel to a second base, so it is not a prism.',
  }, async (ctx) => {
    // the solid of four triangles has no teal base, so "base" is not tinted here (the column's bases bring it back)
    ctx.tint([['base', null]]);
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.opts.hide());
    S.opts = null;
    S.pyr = sp.pyramid(YT.pyramid.base, YT.pyramid.apex, { faceFill: PYR_FILL });
    S.pyrCount = tally(sp, [YT.pyramid.apex[0], -YT.r, -0.3]);
    await ctx.play(S.pyr.show({ runTime: 1 }));
    S.pyrCount.place();
    await ctx.play(countFaces(S.pyr, ['base', 'lat0', 'lat1', 'lat2'], S.pyrCount, 'face', PYR_FILL));
    await ctx.play(AnimGroup([0, 1, 2].map((i) => S.pyr.flashEdge(i, 3))));
  });

  // ================================================================== back to the column (hook resolved)
  const RESOLVE_SAY = {
    e18: 'You said 18, and it is 18. The column is a right hexagonal prism: 6 edges around each base and 6 lateral edges.',
    other: 'It has 18. The column is a right hexagonal prism: 6 edges around each base, and 6 lateral edges joining them.',
  };
  beat('resolve', {
    learn: RESOLVE_SAY.other,
    teach: '6 + 6 + 6 = 18 edges.',
    ask: 'Back to the rock column: how many edges does it have?',
    answer: '18: it is a right hexagonal prism, with 6 edges around each base and 6 lateral edges joining them.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.tint([['base', K.teal, 'text']]);
    const g = S.edgesGuess;
    ctx.say(g === 'e18' ? RESOLVE_SAY.e18 : RESOLVE_SAY.other, '6 + 6 + 6 = 18 edges.');
    const sp = newSpace(ctx);
    S.col = colPrism(sp, COL, { faceFill: fillsOf(true, false, 6, 0.2) });
    const w = (S.opts = options(ctx, EDGES_OPTS));
    w.setDraft(g); w.lock();
    const b = columnBox(sp);
    camNow(ctx, [b[0] - 2.2, b[1], b[2] + 2.2, b[3]], { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([S.col.show({ runTime: 1 }), w.show()]));
    S.col.set({ color: K.muted });
    // count in three groups of six: around the bottom, around the top, the lateral edges
    const V = (i) => () => S.col.V3()[i];
    const side = (idx, sign, up = 0) => () => {
      const P = S.col.V3(), v = sp.view();
      const p = idx.map((i) => P[i]).reduce((a, q) => (sign * v.project(q)[0] > sign * v.project(a)[0] ? q : a));
      return [p[0], p[1], p[2] + up];
    };
    const groups = [
      { edges: FIG.COL_EDGES.slice(0, 6), at: side([0, 1, 2, 3, 4, 5], 1), dir: 0, word: '6' },
      { edges: FIG.COL_EDGES.slice(6, 12), at: side([6, 7, 8, 9, 10, 11], 1), dir: 0, word: '6' },
      { edges: FIG.COL_EDGES.slice(12), at: side([0, 1, 2, 3, 4, 5], -1, COL.h / 2), dir: 180, word: '6' },
    ];
    S.counted = [];
    for (const gr of groups) {
      // a hidden edge lights in the hidden style, gray and dashed, so all 18 can be read
      const lit = gr.edges.map(([i, j]) => sp.seg(V(i), V(j), S.col.isHiddenEdge(i, j) ? { color: K.muted, width: 2, behind: true } : { color: K.text, width: 3.5 }));
      const lab = sp.label(gr.at, `\\text{${gr.word}}`, { color: K.muted, size: 20, dir: gr.dir, gap: 12 });
      S.counted.push(...lit, lab);
      await ctx.play(LaggedStart(lit.map((l) => l.show({ runTime: 0.35 })), { lagRatio: 0.6 }));
      await ctx.play(lab.show({ runTime: 0.4 }));
    }
    await ctx.play(w.reveal('e18'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A prism is a polygonal region slid along a line $\\ell$ from one plane to a parallel plane.',
    'Its bases are congruent and its lateral faces are parallelograms. It is right or oblique, and named by its bases.',
    'Lateral area: the areas of the lateral faces added up. Total area: the lateral area plus both bases.',
  ];
  beat('takeaway', {
    learn: 'Keep these: how a prism is made, what its parts are and how it is named, and its lateral area and total area.',
    teach: 'Takeaway: prisms and their areas.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A prism is a polygonal region slid along a line from one plane to a parallel plane. Its bases are congruent and its lateral faces are parallelograms; it is right or oblique and named by its bases. Lateral area adds the lateral faces; total area adds both bases too.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  const BO = FIG.BOOTH;
  beat('teaser', {
    learn: 'Next: college students once squeezed 22 people into a telephone booth. How much space did each one get?',
    teach: 'Next: the volume of a prism.',
    ask: 'Twenty-two people squeezed into a telephone booth. How much space did each one get?',
    answer: 'The next lesson measures the space inside a prism: its volume.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.booth = sp.box(BO.corner, BO.dims);
    // beside the booth's right-most edge, as the view draws it
    const right = S.booth.V3().slice(0, 4).reduce((a, q) => (sp.view().project(q)[0] > sp.view().project(a)[0] ? q : a));
    const side = [right[0], right[1], BO.dims[2] * 0.6];
    // the words' left end sits 10 px right of the edge, whatever the camera's scale
    const u = ctx.uiScale;
    S.ppl = word(sp, side, '22 people?', { size: 16, dx: W.measure('22 people?', { size: 16 * u }).w / 2 + 10 * u });
    camNow(ctx, boxOf(sp, [...S.booth.V3(), v3.add(side, [ctx.narrow ? 2.4 : 2.8, 0, 0])], 0.8), topIns(ctx));
    S.note = T(noteText(ctx, BOOTH_NOTE), topAt(ctx), { size: ctx.narrow ? 12 : 14, color: K.muted });
    await ctx.play(S.booth.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([FadeIn(S.ppl, { runTime: 0.5 }), FadeIn(S.note, { runTime: 0.6 })]));
  });

  root.LESSON = {
    title: 'Prisms', beats,
    tint: [['R', K.teal], ['bases', K.teal, 'text'], ['base', K.teal, 'text'], ['lateral faces', K.peri, 'text'], ['lateral area', K.peri, 'text'],
      ['6s^2', K.peri, 'tex'], ['\\tfrac{3s^2}{2}\\sqrt3', K.teal, 'tex'], ['3s^2\\sqrt3', K.teal, 'tex']],
  };
})(window);
